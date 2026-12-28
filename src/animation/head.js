function faceDirection(p) {
  const dx = B.tongue ? B.tongue.x - p.x : 0
  return Math.abs(dx) > 12 ? Math.sign(dx) : p.facing || 1
}
function combatFace(face) {
  const m = B.tongue
  if (!m || B.dead || B.assemble > 0) return face
  if (m.type === 'beam') return m.t > .09 ? 5 : 0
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
  const size = 109
  const scale = size / 76
  const floor = p.y + 23 - hop * 27 - 48 * Math.sin(Math.PI * rising)
  const bite = move?.type === 'bite' ? Math.sin(Math.PI * clamp(move.t / .3, 0, 1)) ** 2 : 0
  const lunge = bite ? vec(p, angle(p, move), 16 * bite) : p
  const x = lunge.x + 2 * p.lean * hop, nose = floor - (42 - 21 * squash) * scale + lunge.y - p.y
  const dir = faceDirection(p)
  soft({ x: p.x, y: p.y + 23 }, 42 - 15 * hop + 5 * squash)
  c.save()
  c.translate(x, nose)
  c.rotate(tilt)
  c.scale(dir * scale, scale)
  santaFace(c, pose, squash, B.time, dir * p.lean, Math.sin(B.hop * tau))
  c.restore()
  drawHeadStrike(x + dir * .1 * size * Math.cos(tilt), nose + dir * .1 * size * Math.sin(tilt), size, tilt)
}
function drawHeadStrike(x,y,size,tilt) {
  const m = B.tongue
  if (!m || B.dead || B.assemble > 0) return
  const ground = B.p.y + 23
  // The face is upright but targets are on the floor. Convert the visual
  // end point into the same space as the nose without moving the hitbox.
  paintHeadAttack({ ...m, facing: faceDirection(B.p), y: ground + (m.y - ground) * groundScale }, x, y, size, tilt)
}
function paintHeadAttack(m, x, y, size, tilt) {
  const anchor = (u,v) => ({
    x:x+size*(u*Math.cos(tilt)-v*Math.sin(tilt)),
    y:y+size*(u*Math.sin(tilt)+v*Math.cos(tilt))
  })
  if (m.type === 'lash') {
    const sweep = m.t < .15 ? -.60 * (1 - ease(m.t / .15)) : .48 * ease((m.t - .18) / .2)
    const mouth = anchor(0,.13)
    drawTongue(mouth,{...vec(mouth,angle(mouth,m)+sweep,dist(mouth,m)),t:m.t})
    return
  }
  if (m.type === 'bite') {
    const jaws = tile('strikes', marks.teeth)
    if (!jaws || m.t > .29) return
    const [im, sx, sy, sw, sh] = jaws
    const snap = ease(m.t / .15)
    c.save()
    c.translate(m.x, m.y)
    c.globalAlpha *= ease(m.t / .09) * (1 - ease((m.t - .15) / .14))
    for (let i = 0; i < 2; i++) {
      const y = (2 * i - 1) * (18 - 11 * snap)
      c.drawImage(im, sx, sy + sh * .5 * i, sw, sh * .5, -21, y - 10, 42, 20)
    }
    c.restore()
    return
  }
  // Both eyes charge before the piercing hit, even when running away.
  const charge = ease(m.t / .24), fade = ease((.4 - m.t) / .11)
  for (const side of [-1, 1]) {
    const eye = anchor((side * .126 - .019) * (m.facing || 1), -.07)
    const heat = charge * fade
    if (heat > 0) {
      c.save()
      c.globalCompositeOperation = 'lighter'
      const r = size * (.08 + .16 * heat)
      const light = c.createRadialGradient(eye.x, eye.y, 0, eye.x, eye.y, r)
      light.addColorStop(0, '#ffb45c')
      light.addColorStop(.28, '#fb2a16cd')
      light.addColorStop(1, '#d8171000')
      c.globalAlpha *= heat
      c.fillStyle = light
      c.fillRect(eye.x - r, eye.y - r, r * 2, r * 2)
      c.restore()
    }
    if (m.t >= .24) {
      const length = dist(eye, m)
      c.save()
      c.translate(eye.x, eye.y)
      c.rotate(angle(eye, m))
      c.globalAlpha *= fade
      stamp(c, 'strikes', marks.ray, length / 2, 0, length, 5 + 8 * fade, 0, true)
      c.restore()
    }
    mark(marks.star, eye.x, eye.y, size * .21 * charge, side * charge * .6, fade)
  }
  if (m.t >= .24) mark(marks.flash, m.x, m.y, 23 * fade)
}
function drawTongue(mouth, lash) {
  const t = lash.t
  const extension = ease(t / .15) * ease((.4 - t) / .21)
  const length = dist(mouth, lash) * extension
  const a = tile('traces', 0)
  if (!a || length < 2) return
  const [im, sx, sy, sw, sh] = a
  const segments = Math.max(2, Math.ceil(length / 12))
  const bend = Math.min(length * .12, 14) * Math.cos(13 * t)
    + Math.max(0, -Math.sin(angle(mouth, lash) * 2)) * Math.min(18, length * .14)
  // A travelling kink runs back to the mouth once the tip makes contact.
  const recoil = ease((t - .14) / .06) * ease((.36 - t) / .13)
  function arc(u) {
    return Math.sin(Math.PI * u) * (bend + recoil * Math.min(18, .14 * length)
      * Math.sin(tau * (u + (t - .15) * 4)))
  }
  const thickness = 9 + 3 * extension + 2 * recoil
  c.save()
  c.translate(mouth.x, mouth.y)
  c.rotate(angle(mouth, lash))
  // Short dry brush accents at the whip tip follow the forward stroke.
  if (t < .21) {
    c.save()
    c.globalAlpha *= .67 * extension * ease((.21 - t) / .07)
    stamp(c, 'strikes', marks.streak, length * .85, -12, length * .27, 8, .09, true)
    stamp(c, 'strikes', marks.streak, length * .77, -17, length * .15, 4, .08, true)
    c.restore()
  }
  // Arc endpoints remain pinned to the mouth and contact point.
  for (let j = 0; j < segments; j++) {
    const u = j / segments, v = (j + 1) / segments
    const start = arc(u)
    const dy = arc(v) - start, dx = length / segments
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
