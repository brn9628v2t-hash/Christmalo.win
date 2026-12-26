// Merge the inner edge of each path into the room floor once, not every frame.
let roadInk
function pathTexture() {
  if (roadInk) return roadInk
  const a = tile('traces', 2)
  if (!a) return
  const surface = document.createElement('canvas')
  surface.width = 400
  surface.height = 168
  const pen = surface.getContext('2d')
  pen.drawImage(...a, 0, 0, 400, 168)
  pen.globalCompositeOperation = 'destination-in'
  const fade = pen.createLinearGradient(0, 0, 186, 0)
  fade.addColorStop(0, '#0000')
  fade.addColorStop(1, '#000')
  pen.fillStyle = fade
  pen.fillRect(0, 0, 400, 168)
  const edge = pen.createLinearGradient(0, 0, 0, 168)
  edge.addColorStop(0, '#0000')
  edge.addColorStop(.17, '#000')
  edge.addColorStop(.83, '#000')
  edge.addColorStop(1, '#0000')
  pen.fillStyle = edge
  pen.fillRect(0, 0, 400, 168)
  roadInk = surface
  return surface
}
function drawExits() {
  const road = pathTexture()
  if (!road) return
  const lit = R.clear ? clamp((B.time - B.opened) / .52, 0, 1) : 0
  for (const g of B.route.exits) {
    const { dx, dy } = cardinal[g.dir]
    const turn = Math.atan2(dy, dx)
    const pulse = .5 + .5 * Math.sin(B.time * 3.4 + g.dir)
    const width = dx ? 97 : 114
    c.save()
    c.translate(g.x, g.y)
    c.rotate(turn)
    c.globalAlpha = .28 + lit * .65
    c.drawImage(road, -66, -width / 2, 204, width)
    if (lit > 0) {
      c.globalCompositeOperation = 'lighter'
      c.globalAlpha = lit * (.34 + .12 * pulse)
      const light = c.createRadialGradient(8, 0, 3, 8, 0, 88)
      light.addColorStop(0, '#ffd27d')
      light.addColorStop(1, '#ff9a3500')
      c.fillStyle = light
      c.fillRect(-80, -88, 176, 176)
      for (let i = 0; i < 16; i++) {
        const t = (B.time * .62 + i * .382) % 1
        c.globalAlpha = lit * Math.sin(t * Math.PI)
        const offset = (i % 2 ? 1 : -1) * (24 + 11 * Math.sin(7 * t + i))
        stamp(c, 'ui', 35, 129 * t - 45, offset, i % 3 ? 5 : 9)
      }
    }
    c.restore()
    if (!lit) continue
    c.save()
    c.globalAlpha = lit
    const lift = 3 * pulse
    c.shadowColor = '#271305'
    c.shadowBlur = 6
    stamp(c, 'ui', R.step === 7 ? 35 : 7 + g.type, g.x, g.y - 10 - lift, 36)
    ink(R.step === 7 ? '기억' : rooms[g.type], g.x, g.y + 22, 17, '#fff2c5')
    c.restore()
  }
}

function miniMap() {
  const { trail, exits } = B.route
  const current = trail.at(-1)
  const cells = trail.concat(exits)
  const cols = cells.map((g) => g.col), rows = cells.map((g) => g.row)
  const left = Math.min(...cols), top = Math.min(...rows)
  const width = Math.max(...cols) - left, height = Math.max(...rows) - top
  // Equal scale on both axes keeps a turn on the map aligned with a door in the room.
  const unit = Math.min(31, 160 / (width || 1), 110 / (height || 1))
  const x = (g) => 782 - safe.right + (g.col - left - width / 2) * unit
  const y = (g) => Math.max(39, 20 + height * unit / 2) + (g.row - top - height / 2) * unit
  const r = Math.min(12, unit * 0.44)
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
  for (const g of exits) link(current, g, R.clear ? '#ffd283' : '#c1ac88', !R.clear)
  function node(g, size, outline, bg, icon) {
    circ(x(g), y(g), size + 1, '#100a08', true)
    circ(x(g), y(g), size, bg, true)
    if (icon !== undefined) stamp(c, 'ui', icon, x(g), y(g), size * 1.72)
    c.lineWidth = 1.4
    circ(x(g), y(g), size, outline)
  }
  for (const g of trail) {
    if (g !== current) node(g, r * 0.56, '#b6a374', '#584531')
  }
  for (const g of exits) {
    if (R.clear) node(g, r, '#ffc467', '#2b1811', R.step === 7 ? 35 : 7 + g.type)
    else node(g, r * 0.5, '#998368', '#211b15')
  }
  node(current, r, '#fff2c9', '#9e3022', 7 + R.type)
  circ(x(current), y(current), r + 2.7, '#fff1c3')
  c.restore()
}
