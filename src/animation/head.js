// Ground contact, shadow and the mouth origin use the same hop phase.
function drawHead(p, face) {
  const rising = Math.max(0, B.assemble || 0) / 1.65
  const hop = 4 * B.hop * (1 - B.hop)
  const squash = B.landing / .085
  const lash = !B.dead && B.tongue
  const look = lash ? (lash.x < p.x ? -1 : 1) : p.look
  const tilt = .035 * Math.sin(B.time * 5) + .19 * hop * look + (B.dead ? 1 - B.dead / 1.25 : 0)
  const y = p.y - 6 - hop * 21 - 48 * Math.sin(Math.PI * rising) + 3 * squash
  soft({ x: p.x, y: p.y + 23 }, 25 - 8 * hop)
  c.save()
  c.translate(p.x, y)
  c.rotate(tilt)
  c.scale(look * (1 + .1 * squash), 1 - .12 * squash)
  stamp(c, 'heads', lash ? 2 : face, 0, 0, 64)
  c.restore()
  if (!lash) return
  const mouth = { x: p.x - Math.sin(tilt) * 5, y: y + Math.cos(tilt) * 5 }
  drawTongue(mouth, lash)
}
function drawTongue(mouth, lash) {
  const t = lash.t
  const extension = Math.sin(Math.PI * .5 * clamp(Math.min(t / .15, (.4 - t) / .2), 0, 1))
  const length = dist(mouth, lash) * extension
  const a = tile('traces', 0)
  if (!a || length < 2) return
  const [im, sx, sy, sw, sh] = a
  const segments = Math.max(2, Math.ceil(length / 12))
  const bend = Math.min(length * .12, 14) * Math.cos(13 * t)
    + (lash.y < mouth.y ? Math.sign(lash.x - mouth.x) * Math.min(18, length * .14) : 0)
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
