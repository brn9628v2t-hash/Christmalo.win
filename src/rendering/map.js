// Each cut is part of the terrain. Its dark end bleeds off the outer edge,
// while the last few steps feather into the room's own floor texture.
const passageTextures = new Map()
function passageTexture(dir) {
  // The side banks and south stairs are drawn for that view so lamps stay upright.
  const theme = [0, 1, 2, 0, 2, 1][R.s]
  const id = dir === 0 ? [0, 3, 2][theme] : dir === 2 ? 7 : 4 + theme
  if (passageTextures.has(id)) return passageTextures.get(id)
  const a = id < 4 ? tile('passages', id) : tile('cuts', id - 4)
  if (!a) return
  const surface = document.createElement('canvas')
  surface.width = surface.height = 384
  const pen = surface.getContext('2d')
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
    c.drawImage(terrain, -width / 2, -depth - 10, width, depth + 56)
    // Two interlocked tangles pull back into the banks, with a little recoil.
    const gap = (passageRadius + 7) * open
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      c.translate(18 + gap, -7 + side * 4)
      c.rotate(.09 * side + .13 * Math.sin(Math.PI * open))
      stamp(c, 'passages', 1, 0, 0, 80 - 40 * open, 57 - 19 * open, 0, true)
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
    stamp(c, 'ui', R.step === 7 ? 35 : 7 + g.type, g.x, g.y - pulse * 3, size)
    c.restore()
  }
}

function miniMap() {
  const { trail, exits } = B.route
  const current = trail.at(-1)
  const revealed = passageProgress() > .42
  const cells = trail.concat(exits)
  const cols = cells.map((g) => g.col), rows = cells.map((g) => g.row)
  const left = Math.min(...cols), top = Math.min(...rows)
  const countX = Math.max(...cols) - left + 1, countY = Math.max(...rows) - top + 1
  const unit = Math.min(30, Math.floor(190 / countX), Math.floor(106 / countY))
  const panel = {
    x: 901 - safe.right - countX * unit - 14,
    y: 8,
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
  c.fillStyle = '#100c0bd9'
  c.fillRect(panel.x, panel.y, panel.w, panel.h)
  c.strokeStyle = '#a68e67'
  c.lineWidth = 1
  c.strokeRect(panel.x + .5, panel.y + .5, panel.w - 1, panel.h - 1)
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
  c.strokeStyle = '#e6d5b8'
  c.lineWidth = 1.6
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
