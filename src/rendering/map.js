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
  const width = Math.max(...cols) - left, height = Math.max(...rows) - top
  // Equal scale on both axes keeps a turn on the map aligned with a door in the room.
  const unit = Math.min(36, 160 / (width || 1), 110 / (height || 1))
  const x = (g) => 782 - safe.right + (g.col - left - width / 2) * unit
  const y = (g) => Math.max(39, 20 + height * unit / 2) + (g.row - top - height / 2) * unit
  const r = Math.min(14, unit * 0.44)
  c.save()
  c.lineCap = 'round'
  function link(a, b, color, dashed) {
    c.beginPath()
    c.moveTo(x(a), y(a))
    c.lineTo(x(b), y(b))
    c.lineWidth = 4
    c.strokeStyle = '#130d09b0'
    c.stroke()
    if (dashed) c.setLineDash([3, 4])
    c.lineWidth = 2
    c.strokeStyle = color
    c.stroke()
    c.setLineDash([])
  }
  for (let i = 1; i < trail.length; i++) link(trail[i - 1], trail[i], '#b19a70')
  for (const g of exits) link(current, g, revealed ? '#ffd283' : '#c1ac88', !revealed)
  function node(g, size, outline, bg, icon) {
    circ(x(g), y(g), size + 1, '#100a08', true)
    circ(x(g), y(g), size, bg, true)
    if (icon !== undefined) stamp(c, 'ui', icon, x(g), y(g), size * 1.82)
    c.lineWidth = 1.4
    circ(x(g), y(g), size, outline)
  }
  for (const g of trail) {
    if (g !== current) node(g, r * 0.56, '#b6a374', '#584531')
  }
  for (const g of exits) {
    if (revealed) node(g, r, '#ffc467', '#2b1811', R.step === 7 ? 35 : 7 + g.type)
    else node(g, r * 0.5, '#998368', '#211b15')
  }
  node(current, r, '#fff2c9', '#9e3022', 7 + R.type)
  circ(x(current), y(current), r + 2.7, '#fff1c3')
  c.restore()
}
