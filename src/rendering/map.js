// World movement and the HUD use separate transforms. The camera stops in
// the painted border so Santa can approach an exit without leaving the view.
const groundScale = .78
const verge = { x: 112, top: 226, bottom: 132 }
function roomBackdrop() {
  if (R.type === 4) return 'lodge'
  if ([2, 3, 5].includes(R.type)) return 'special'
  return (R.type === 9 ? 'lair' : 'field') + R.s
}
function roomView() {
  const b = roomBounds()
  const ratio = screenWidth / 540
  const intro = B.emergence
  const animated = emerging() && !reducedMotion.matches
  const zoom = animated ? 1 + .17 * (1 - ease((intro.age - 1.14) / .68)) : 1
  const w = Math.min(560 * ratio, b.right - b.left + 2 * verge.x) / zoom
  const h = w / (ratio * groundScale)
  const x = clamp(B.focus.x, B.p.x - 40, B.p.x + 40)
  const y = clamp(B.focus.y, B.p.y - 40, B.p.y + 40)
  // Quantise only the rendered origin to a physical pixel. Fractional
  // motion is preserved in the simulation, including the smoothed focus.
  const sx = cv.width / w, sy = cv.height / h
  const strike = B.contact
  const age = strike?.heavy ? (B.time - strike.at) / .16 : 1
  const kick = age >= 1 || reducedMotion.matches ? 0 :
    3.5 * (1 - age) ** 2 * Math.cos(age * tau * 1.65)
  const shake = animated ? emergenceShake(intro.age) : 0
  const ox = x - w / 2 - (kick ? Math.cos(strike.a) * kick : 0) + shake
  const oy = y - h * .55 - (kick ? Math.sin(strike.a) * kick : 0) + shake * .48
  return {
    x: clamp(Math.round(ox * sx) / sx, b.left - verge.x, b.right + verge.x - w),
    y: clamp(Math.round(oy * sy) / sy, b.top - verge.top, b.bottom + verge.bottom - h),
    w, h,
  }
}
function drawGround(a, special, variant) {
  const b = roomBounds()
  const left = b.left - verge.x, right = b.right + verge.x
  const top = b.top - verge.top, bottom = b.bottom + verge.bottom
  const width = right - left, height = bottom - top
  const j = R.type - 2
  const sx = special ? (j % 2) * a.width / 2 + 2 : 0
  const sy = special ? (j >> 1) * a.height / 2 + 2 : 0
  const sw = special ? a.width / 2 - 4 : a.width
  const sh = special ? a.height / 2 - 4 : a.height
  c.save()
  c.translate(variant === 1 && !special ? right : left, top)
  if (variant === 1 && !special) c.scale(-1, 1)
  // Cover the room in projected space, cropping the illustration at the
  // edges without distorting the boards or stonework in long rooms.
  c.imageSmoothingEnabled = true
  const aspect = sw / sh * groundScale
  const w = Math.max(width, height * aspect)
  const h = w / aspect
  c.drawImage(a, sx, sy, sw, sh, Math.floor((width - w) / 2), Math.floor((height - h) / 2), w, h)
  c.fillStyle = R.type === 9 ? '#3408292e' : variant === 2 ? '#18193730' : '#23152b16'
  c.fillRect(0, 0, width, height)
  // The fade belongs to the actual field edge, not to the moving viewport.
  function shade(gradient, start, end, length) {
    gradient.addColorStop(0, '#090717ff')
    gradient.addColorStop(start / length, '#100a2396')
    gradient.addColorStop((start + 148) / length, '#170c2800')
    gradient.addColorStop(1 - (end + 148) / length, '#170c2800')
    gradient.addColorStop(1 - end / length, '#100a2396')
    gradient.addColorStop(1, '#090717ff')
    c.fillStyle = gradient
    c.fillRect(0, 0, width, height)
  }
  shade(c.createLinearGradient(0, 0, width, 0), verge.x, verge.x, width)
  shade(c.createLinearGradient(0, 0, 0, height), verge.top, verge.bottom, height)
  c.restore()
}

// Use the same destination artwork as the actual opening. The indicator
// disappears as soon as that opening comes into view.
const destinationArt = [
  ['ink-props', 1], ['ink-props', 5], ['ink-landmarks', 15], ['ink-landmarks', 6],
  ['ink-props', 11], ['ink-landmarks', 8], ['ink-landmarks', 5], ['ink-landmarks', 1],
  ['ink-landmarks', 3],
]
function destinationMarker(gate) {
  return R.step === 7 || gate.type === 9 ? ['foes', 36 + R.boss] : destinationArt[gate.type]
}
function edgeHints(view) {
  const shown = []
  function hint(target, name, id, size, opacity) {
    const x = (target.x - view.x) * screenWidth / view.w
    const y = (target.y - view.y) * 540 / view.h
    const distance = Math.max(-x, x - screenWidth, -y, y - 540)
    if (distance <= 0) return
    const left = 32 + safe.left, right = screenWidth - 32 - safe.right
    const top = safe.top + (x > right - safe.pause - 216 ? 146 : 95)
    const px = clamp(x, left, right), py = clamp(y, top, 505 - safe.bottom)
    if (shown.some(q => Math.hypot(px - q.x, py - q.y) < 46)) return
    shown.push({ x: px, y: py })
    c.save()
    c.globalAlpha = opacity * ease(distance / 36)
    c.translate(px, py)
    c.shadowColor = '#100905'
    c.shadowBlur = 6
    if (name) stamp(c, name, id, 0, 0, size)
    else ink('!', 0, 0, size, '#ed9873')
    c.rotate(Math.atan2(y - py, x - px))
    const tip = size / 2 + 7
    c.beginPath()
    c.moveTo(tip - 5, -6)
    c.lineTo(tip, 0)
    c.lineTo(tip - 5, 6)
    c.lineJoin = 'round'
    c.strokeStyle = name ? '#f9dea3' : '#ed9873'
    c.lineWidth = 2.5
    c.stroke()
    c.restore()
  }
  if (R.clear) {
    const reward = R.drops.find(d => d.choice)
    if (reward) hint(reward, reward.kind, reward.id, 38, 1)
    const open = ease((passageProgress() - .42) / .58)
    if (open) for (const g of B.route.exits)
      hint(g, ...destinationMarker(g), 36, open)
  } else {
    for (const e of B.en) {
      if (e.wind <= 0 && (e.boss || e.cd < .55 || e.dash > 0)) hint(e, null, 0, 19, .94)
    }
  }
}

// Each cut is part of the terrain. Its dark end bleeds off the outer edge,
// while the last few steps feather into the room's own floor texture.
const passageTextures = new Map()
function passageTexture(dir) {
  // The side banks and south stairs are drawn for that view so lamps stay upright.
  const theme = [0, 1, 2, 0, 2, 1][R.s]
  const id = dir === 0 ? [0, 3, 2][theme] : dir === 2 ? 7 : 4 + theme
  if (passageTextures.has(id)) return passageTextures.get(id)
  const a = tile('ink-routes', id)
  if (!a) return
  const surface = document.createElement('canvas')
  surface.width = surface.height = 384
  const pen = surface.getContext('2d')
  pen.imageSmoothingEnabled = true
  pen.save()
  pen.translate(192, 192)
  if (id >= 4) pen.rotate(id === 7 ? Math.PI : Math.PI / 2)
  pen.drawImage(...a, -192, -192, 384, 384)
  pen.restore()
  pen.globalCompositeOperation = 'destination-in'
  function mask(gradient, stops) {
    for (const [offset, color] of stops) gradient.addColorStop(offset, color)
    pen.fillStyle = gradient
    pen.fillRect(0, 0, 384, 384)
  }
  mask(pen.createLinearGradient(0, 274, 0, 384), [[0, '#000'], [1, '#0000']])
  mask(pen.createLinearGradient(0, 0, 384, 0), [
    [0, '#0000'], [.13, '#000'], [.87, '#000'], [1, '#0000'],
  ])
  passageTextures.set(id, surface)
  return surface
}

function drawExits() {
  const open = passageProgress()
  for (const g of B.route.exits) {
    const terrain = passageTexture(g.dir)
    if (!terrain) continue
    const depth = [124, 82, 76, 82][g.dir]
    const pulse = .5 + .5 * Math.sin(B.time * 3.4 + g.dir)
    c.save()
    c.translate(g.x, g.y)
    c.rotate(Math.PI * .5 * g.dir)
    if (g.dir === 1) c.scale(-1, 1)
    const width = g.dir === 2 ? 176 : 208
    c.imageSmoothingEnabled = true
    if (g.dir === 0 && (R.s === 0 || R.s === 4)) {
      // Snow-capped stone stairs are part of the north bank. Thorns
      // slide aside to reveal the steps as the actual exit opens.
      stamp(c, 'ink-routes', R.s === 4 ? 2 : 0, 0, -63, 163, 146)
    } else c.drawImage(terrain, -width / 2, -depth - 10, width, depth + 56)
    // Two interlocked tangles pull back into the banks, with a little recoil.
    const gap = (passageRadius + 7) * open
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      c.translate(18 + gap, -7 + side * 4)
      c.rotate(.09 * side + .13 * Math.sin(Math.PI * open))
      stamp(c, 'ink-routes', 1, 0, 0, 80 - 40 * open, 57 - 19 * open, 0, true)
      c.restore()
    }
    if (open > 0) {
      c.globalAlpha = open * (.52 + .15 * pulse)
      c.globalCompositeOperation = 'lighter'
      const glow = c.createRadialGradient(0, -2, 2, 0, -2, 66)
      glow.addColorStop(0, '#ffcb68')
      glow.addColorStop(1, '#e08c2a00')
      c.fillStyle = glow
      c.fillRect(-67, -69, 134, 134)
      for (let i = 0; i < 13; i++) {
        const t = (B.time * .55 + i * .382) % 1
        c.globalAlpha = open * Math.sin(t * Math.PI)
        const x = (i % 2 ? 1 : -1) * (28 + 9 * Math.sin(7 * t + i))
        stamp(c, 'ui', 35, x, 34 - t * (depth + 32), i % 3 ? 5 : 9)
      }
    }
    c.restore()
    const reveal = clamp((open - .42) / .58, 0, 1)
    if (!reveal) continue
    c.save()
    c.globalAlpha = reveal
    c.shadowColor = '#120903'
    c.shadowBlur = 8
    const size = (63 + 2 * pulse) * (.83 + .17 * reveal)
    upright(g.y, () => stamp(c, ...destinationMarker(g), g.x, g.y - pulse * 3, size))
    c.restore()
  }
}

function miniMap(view) {
  const { trail, exits } = B.route
  const current = trail.at(-1)
  const revealed = passageProgress() > .42
  const cells = trail.concat(exits)
  const cols = cells.map((g) => g.col), rows = cells.map((g) => g.row)
  const left = Math.min(...cols), top = Math.min(...rows)
  const countX = Math.max(...cols) - left + 1, countY = Math.max(...rows) - top + 1
  const unit = Math.min(30, Math.floor(190 / countX), Math.floor(106 / countY))
  const panel = {
    x: screenWidth - safe.pause - safe.right - countX * unit - 14,
    y: safe.top + 8,
    w: countX * unit + 14,
    h: countY * unit + 14,
  }
  const originX = panel.x + 7, originY = panel.y + 7
  const x = (g) => originX + (g.col - left) * unit
  const y = (g) => originY + (g.row - top) * unit
  const key = (a, b) => [a.col + ',' + a.row, b.col + ',' + b.row].sort().join('|')
  const open = new Set()
  for (let i = 1; i < trail.length; i++) open.add(key(trail[i - 1], trail[i]))
  if (revealed) for (const g of exits) open.add(key(current, g))
  const at = new Map(cells.map((g) => [g.col + ',' + g.row, g]))
  c.save()
  // Keep Santa visible when walking along the north-east edge of the field.
  const px = (B.p.x - view.x) * screenWidth / view.w
  const py = (B.p.y - view.y - 135 / groundScale) * 540 / view.h
  const gap = Math.max(panel.x - px, px - panel.x - panel.w, py - panel.y - panel.h)
  c.globalAlpha *= .25 + .75 * ease(gap / 36)
  c.fillStyle = '#100b1e'
  for (const g of cells) c.fillRect(x(g) - 3, y(g) - 3, unit + 6, unit + 6)
  for (const g of cells) {
    c.fillStyle = g === current ? '#943b31' : trail.includes(g) ? '#65503d' : '#050505'
    c.fillRect(x(g), y(g), unit, unit)
  }
  function edge(ax, ay, bx, by, passage) {
    const midX = (ax + bx) / 2, midY = (ay + by) / 2
    const gap = Math.min(8, unit * .31)
    c.beginPath()
    c.moveTo(ax, ay)
    if (passage) {
      c.lineTo(midX - (by === ay ? gap : 0), midY - (bx === ax ? gap : 0))
      c.moveTo(midX + (by === ay ? gap : 0), midY + (bx === ax ? gap : 0))
    }
    c.lineTo(bx, by)
    c.stroke()
  }
  c.strokeStyle = '#ffedce'
  c.lineWidth = 2.3
  for (const g of cells) {
    const px = x(g), py = y(g)
    for (const [dir, { dx, dy }] of cardinal.entries()) {
      const other = at.get(g.col + dx + ',' + (g.row + dy))
      const passage = other && open.has(key(g, other))
      if (dir === 0) edge(px, py, px + unit, py, passage)
      if (dir === 1) edge(px + unit, py, px + unit, py + unit, passage)
      if (dir === 2) edge(px, py + unit, px + unit, py + unit, passage)
      if (dir === 3) edge(px, py, px, py + unit, passage)
    }
  }
  for (const g of exits) ink('?', x(g) + unit / 2, y(g) + unit / 2, unit * .65, '#fff')
  stamp(c, 'heads', 0, x(current) + unit / 2, y(current) + unit / 2, unit * .79)
  c.restore()
}
