function combatFace(face) {
  const m = B.tongue
  if (!m || B.dead || B.assemble > 0) return face
  if (m.type === 'beam') return 5
  if (m.type === 'bite') return m.t < .15 ? 4 : 0
  return 3
}
function drawHead(p, face) {
  const rising = Math.max(0, B.assemble || 0) / 1.65
  const { hop, squash } = bouncePose(B.hop, B.landing)
  const move = !B.dead && B.tongue
  const death = B.dead ? ease(1 - B.dead / 1.25) : 0
  const tilt = (.031 * Math.sin(B.time * 4.2) + .12 * hop * p.lean) * (1 - squash) + death * .94
  const pose = combatFace(face)
  const size = 76
  const floor = p.y + 23 - hop * 27 - 48 * Math.sin(Math.PI * rising)
  const bite = move?.type === 'bite' ? Math.sin(Math.PI * clamp(move.t / .3, 0, 1)) ** 2 : 0
  const lunge = bite ? vec(p, angle(p, move), 16 * bite) : p
  const x = lunge.x + 2 * p.lean * hop, nose = floor - 42 + 21 * squash + lunge.y - p.y
  soft({ x: p.x, y: p.y + 23 }, 30 - 12 * hop + 5 * squash)
  c.save()
  c.translate(x, nose)
  c.rotate(tilt)
  santaFace(c, pose, squash)
  c.restore()
  drawHeadStrike(x, nose, size, tilt)
}
function drawHeadStrike(x,y,size,tilt) {
  const m = B.tongue
  if (!m || B.dead || B.assemble > 0 || m.type === 'bite') return
  const anchor = (u,v) => ({
    x:x+size*(u*Math.cos(tilt)-v*Math.sin(tilt)),
    y:y+size*(u*Math.sin(tilt)+v*Math.cos(tilt))
  })
  if (m.type === 'lash') {
    const sweep = clamp((m.t-.15)*6,-1,1)*.65
    const mouth = anchor(0,.112)
    drawTongue(mouth,{...vec(mouth,angle(mouth,m)+sweep,dist(mouth,m)),t:m.t})
    return
  }
  if (m.t < .24) return
  c.save()
  c.globalAlpha *= clamp((.4-m.t)/.08,0,1)
  c.shadowColor = '#ff2010'
  c.shadowBlur = 9
  for (const side of [-1,1]) {
    const eye = anchor(side*.09,-.06)
    c.beginPath()
    c.moveTo(eye.x,eye.y)
    c.lineTo(m.x,m.y)
    c.strokeStyle = '#c91c15'
    c.lineWidth = 5
    c.stroke()
    c.strokeStyle = '#fff1ba'
    c.lineWidth = 1.6
    c.stroke()
  }
  c.restore()
}
function drawTongue(mouth, lash) {
  const t = lash.t
  const extension = ease(t / .15) * ease((.4 - t) / .2)
  const length = dist(mouth, lash) * extension
  const a = tile('traces', 0)
  if (!a || length < 2) return
  const [im, sx, sy, sw, sh] = a
  const segments = Math.max(2, Math.ceil(length / 12))
  const bend = Math.min(length * .12, 14) * Math.cos(13 * t)
    + Math.max(0, -Math.sin(angle(mouth, lash) * 2)) * Math.min(18, length * .14)
  const thickness = 9 + 3 * extension
  c.save()
  c.translate(mouth.x, mouth.y)
  c.rotate(angle(mouth, lash))
  // Arc endpoints remain pinned to the mouth and contact point.
  for (let j = 0; j < segments; j++) {
    const u = j / segments, v = (j + 1) / segments
    const start = bend * Math.sin(Math.PI * u)
    const dy = bend * Math.sin(Math.PI * v) - start, dx = length / segments
    c.save()
    c.translate(length * u, start)
    c.rotate(Math.atan2(dy, dx))
    c.drawImage(im, sx + u * sw, sy, sw / segments, sh,
      0, -thickness / 2, Math.hypot(dx, dy) + .75, thickness)
    c.restore()
  }
  c.restore()
}
function drawStains() {
  c.save()
  for (const mark of B.stains) {
    const age = B.time - mark.at
    const skitter = Math.sin(mark.at * 17)
    const width = 46 + 10 * Math.sin(mark.at * 7) - 14 * Math.max(0, 1 - 9 * age)
    const angle = mark.rot + (skitter > 0 ? Math.PI : 0)
    c.globalAlpha = (.84 + .09 * skitter) * clamp((12 - age) / 6, 0, 1)
    stamp(c, 'traces', 1, mark.x, mark.y + 23, width, 17 + skitter * 4, angle, true)
    if (skitter > -.3)
      stamp(c, 'traces', 1, mark.x + skitter * 17, mark.y + 14, 12, 6, angle + .6, true)
  }
  c.restore()
}
