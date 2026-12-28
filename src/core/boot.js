// The canvas can change size without a window resize (notably 100dvh in
// mobile web views). Use its CSS box for the camera, HUD and touch coordinates.
// The height is always 540 logical units. The width follows the visible area.
let screenWidth = 960
const safe = { left: 0, right: 0, top: 0, bottom: 0, pause: 0 }
function resize() {
  const box = cv.getBoundingClientRect()
  if (!box.width || !box.height) return
  const units = 540 / box.height
  screenWidth = box.width * units
  const rect = ui.getBoundingClientRect()
  safe.left = Math.max(0, rect.left - box.left) * units
  safe.right = Math.max(0, box.right - rect.right) * units
  safe.top = Math.max(0, rect.top - box.top) * units
  safe.bottom = Math.max(0, box.bottom - rect.bottom) * units
  // Reserve the pause button's minimum touch area even on short screens.
  safe.pause = Math.max(59, 50 * units + screenWidth * .01)
  const scale = Math.min(2, devicePixelRatio, 1800 / box.width)
  const width = Math.round(box.width * scale), height = Math.round(box.height * scale)
  const changed = cv.width !== width || cv.height !== height
  if (cv.width !== width) cv.width = width
  if (cv.height !== height) cv.height = height
  c.imageSmoothingEnabled = false
  // Keep the stick centred on the original contact while the toolbar moves.
  if (pointer) Object.assign(pointer, coords(pointer))
  if (box.height > box.width && mode === 'play') pause()
  // ResizeObserver runs after animation frames. Redraw the cleared buffer
  // before paint instead of flashing an empty frame during toolbar motion.
  if (changed && prev) render()
}
function background() {
  resetInput()
  if (mode === 'play') pause()
  if (mode === 'tailor' || mode === 'event' || mode === 'puzzle' || mode === 'rest') save()
  else save(false)
  if (ctx) ctx.suspend().catch(() => {})
}
window.addEventListener('resize', resize)
window.visualViewport?.addEventListener('resize', resize)
window.addEventListener('pageshow', resize)
if (typeof ResizeObserver !== 'undefined') {
  const observer = new ResizeObserver(resize)
  observer.observe(cv)
  observer.observe(ui)
}
window.addEventListener('orientationchange', () => {
  resetInput()
  if (mode === 'play') pause()
})
window.addEventListener('blur', background)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) background()
})
window.addEventListener('pagehide', background)
document.addEventListener('contextmenu', (e) => e.preventDefault())
function coords(e) {
  const rect = cv.getBoundingClientRect()
  const units = 540 / rect.height
  return {
    x: (e.clientX - rect.left) * units,
    y: (e.clientY - rect.top) * units,
  }
}
document.addEventListener('pointerdown', (e) => {
  enable()
  if (e.target.closest('button,input,.panel')) return
  if (mode === 'story') {
    if (film.kind === 'death' && M.deaths > 1) film.index = film.scenes.length
    return turn()
  }
  let p = coords(e)
  if (mode === 'play' && p.x <= screenWidth * 13 / 24 && !pointer) {
    pointer = { ...p, id: e.pointerId, clientX: e.clientX, clientY: e.clientY, u: 0, v: 0 }
    if (e.isTrusted) cv.setPointerCapture(e.pointerId)
  }
})
document.addEventListener('pointermove', (e) => {
  if (pointer?.id !== e.pointerId) return
  const q = coords(e)
  const dx = q.x - pointer.x
  const dy = q.y - pointer.y
  const n = Math.max(38, Math.hypot(dx, dy))
  pointer.u = dx / n
  pointer.v = dy / n
})
for (let event of ['pointercancel', 'pointerup', 'lostpointercapture'])
  document.addEventListener(event, (e) => {
    if (pointer?.id === e.pointerId) pointer = null
  })
ui.addEventListener('click', (e) => {
  let button = e.target.closest('button')
  if (!button || button.disabled) return
  enable()
  sound('tap')
  act(button.dataset.do)
})
ui.addEventListener('input', (e) => {
  if (e.target.dataset.vol) {
    M[e.target.dataset.vol] = +e.target.value
    volume()
    save(false)
  }
})
window.addEventListener('keydown', (e) => {
  enable()
  if (e.repeat) return
  let key = e.code
  if (mode === 'story' && ['Space', 'Enter', 'ArrowRight', 'Escape'].includes(key)) {
    e.preventDefault()
    if (key === 'Escape' && (M.intro || film.kind === 'death')) film.index = film.scenes.length
    return turn()
  }
  if (key === 'Escape') {
    if (mode === 'pause') play()
    else if (mode === 'play') pause()
    else if (mode === 'settings') act('back')
    else if (['book', 'records'].includes(mode)) home()
    return
  }
  if (mode === 'play' && ['Space', 'Enter', 'KeyE'].includes(key)) {
    e.preventDefault()
    return buy()
  }
  control[key] = 1
})
window.addEventListener('keyup', (e) => delete control[e.code])
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
let prev = 0
function frame(now) {
  dt = Math.min(0.075, Math.max(0, (now - prev) / 1000))
  clock += dt
  prev = now
  if (mode === 'play' && roomReady()) {
    let held = (a, b) => control[a] || control[b] || 0
    let x = pointer?.u ?? held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
      y = pointer?.v ?? held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp')
    // Undo the floor projection for input. Keep the original stick strength.
    if (x && y) {
      const gain = Math.hypot(x, y) / Math.hypot(x, y / groundScale)
      x *= gain
      y *= gain / groundScale
    }
    advancePlay(dt, x, y, reducedMotion.matches)
  } else if (mode === 'story' && film.kind === 'opening') advanceOpening(dt)
  render()
  requestAnimationFrame(frame)
}
resize()
home()
requestAnimationFrame(frame)
