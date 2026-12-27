const safe = { left: 0, right: 0, bottom: 0 }
function resize() {
  const rect = ui.getBoundingClientRect()
  safe.left = (960 * rect.left) / innerWidth
  safe.right = (960 * (innerWidth - rect.right)) / innerWidth
  safe.bottom = (540 * Math.max(0, innerHeight - rect.bottom)) / innerHeight
  let scale = Math.min(2, devicePixelRatio, 1800 / innerWidth)
  cv.width = Math.round(innerWidth * scale)
  cv.height = Math.round(innerHeight * scale)
  c.imageSmoothingEnabled = false
  resetInput()
  if (innerHeight > innerWidth && mode === 'play') pause()
}
function background() {
  resetInput()
  if (mode === 'play') pause()
  if (mode === 'tailor' || mode === 'event' || mode === 'puzzle' || mode === 'rest') save()
  else save(false)
  if (ctx) ctx.suspend().catch(() => {})
}
window.addEventListener('resize', resize)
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
  let rect = cv.getBoundingClientRect()
  return {
    x: ((e.clientX - rect.left) * 960) / rect.width,
    y: ((e.clientY - rect.top) * 540) / rect.height,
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
  if (mode === 'play' && p.x <= 520 && !pointer) {
    pointer = { ...p, id: e.pointerId, u: 0, v: 0 }
    if (e.isTrusted) cv.setPointerCapture(e.pointerId)
  }
})
document.addEventListener('pointermove', (e) => {
  if (pointer?.id !== e.pointerId) return
  const q = coords(e)
  // The stick is drawn in HUD units but points into a square-pixel world.
  const dx = (q.x - pointer.x) * (cv.width / 960) / (cv.height / 540)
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
    let slices = Math.ceil(dt * 60)
    for (let j = 0; j < slices && mode === 'play'; j++) stepBoard(dt / slices, x, y)
  }
  render()
  requestAnimationFrame(frame)
}
resize()
home()
requestAnimationFrame(frame)
