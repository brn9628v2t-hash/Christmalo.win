function drawExits() {
  const open = R.clear
  for (const g of B.route.exits) {
    const { dx, dy } = cardinal[g.dir]
    const x = g.x, y = g.y - 5
    c.save()
    if (open) {
      const glow = c.createRadialGradient(x, y, 6, x, y, 56)
      glow.addColorStop(0, '#ffcd79c0')
      glow.addColorStop(1, '#ffc46b00')
      c.fillStyle = glow
      c.fillRect(x - 56, y - 56, 112, 112)
    } else c.globalAlpha = 0.82
    stamp(c, 'ui', open ? 32 : 33, x, y, 72, 74)
    if (open) {
      stamp(c, 'ui', R.step === 7 ? 35 : 7 + g.type, x, y, 33)
      const distance = 46 + 2 * Math.sin(5 * B.time)
      stamp(c, 'ui', 29, x + dx * distance, y + dy * distance, 20, 20, Math.atan2(dy, dx))
      ink(R.step === 7 ? '기억' : rooms[g.type], x, y + (dy === 1 ? -46 : 46), 17, '#ffe3a2')
    }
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
    else node(g, r * 0.67, '#958672', '#201914', 28)
  }
  node(current, r, '#fff2c9', '#9e3022', 7 + R.type)
  circ(x(current), y(current), r + 2.7, '#fff1c3')
  c.restore()
}
