function faceDirection(p) {
  const dx = B.tongue ? B.tongue.x - p.x : 0
  return Math.abs(dx) > 12 ? Math.sign(dx) : p.facing || 1
}
function combatFace(face) {
  const m = B.tongue
  if (!m || B.dead) return face
  if (m.type === 'beam') return m.t > .07 && m.t < .34 ? 5 : face
  if (m.type === 'bite') return m.t < headStrike.bite ? 4 : face
  return m.t < .3 ? 3 : face
}
function drawHead(p, face) {
  const { hop, squash } = bouncePose(B.hop, B.landing)
  const move = !B.dead && B.tongue
  const death = B.dead ? ease(1 - B.dead / 1.25) : 0
  const dir = faceDirection(p)
  const strike = move ? headStrike[move.type] : 0
  const age = move?.t || 0
  const brace = move ? Math.sin(Math.PI * clamp(age / strike, 0, 1)) : 0
  const release = move ? ease((age - strike + .034) / .048) *
    (1 - ease((age - strike - .014) / (headStrike.end - strike - .014))) : 0
  const tilt = (.031 * Math.sin(B.time * 4.2) + .12 * hop * p.lean) * (1 - squash) + death * .94
    + dir * (.14 * release - .09 * brace)
  const pose = combatFace(face)
  const size = 109
  const scale = size / 76
  const floor = p.y + 23 - hop * 27
  const reach = move?.type === 'bite' ? 15 : move?.type === 'lash' ? 7 : 4
  const lunge = move ? vec(p, angle(p, move), reach * release - 4 * brace) : p
  const x = lunge.x + 2 * p.lean * hop, nose = floor - (42 - 21 * squash) * scale + lunge.y - p.y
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
  if (!m || B.dead) return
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
  const ink = tile('actors-ink', 0)
  const facing = m.facing || 1
  if (m.type === 'lash') {
    const hit = headStrike.lash
    const sweep = m.t < hit ? -.53 * (1 - ease((m.t - .048) / (hit - .048))) :
      .31 * ease((m.t - hit) / .14)
    const mouth = ink ? anchor((inkSantaLandmarks.mouth[0] - inkSantaLandmarks.nose[0]) / ink[4] * facing, .118)
      : anchor(0, .13)
    drawTongue(mouth,{...vec(mouth,angle(mouth,m)+sweep,dist(mouth,m)),t:m.t})
    return
  }
  if (m.type === 'bite') {
    const jaws = tile('strikes', marks.teeth)
    if (!jaws || m.t >= .32) return
    const [im, sx, sy, sw, sh] = jaws
    const snap = ease((m.t - .092) / (headStrike.bite - .092))
    const hold = 1 - ease((m.t - headStrike.bite) / .17)
    c.save()
    c.translate(m.x, m.y)
    c.globalAlpha *= ease((m.t - .042) / .06) * hold
    c.imageSmoothingEnabled = true
    for (let i = 0; i < 2; i++) {
      const y = (2 * i - 1) * (15 - 9 * snap + 4 * (1 - hold))
      const w = 37 + 6 * snap
      const h = w * sh / (2 * sw)
      c.drawImage(im, sx, sy + sh * .5 * i, sw, sh * .5, -w / 2, y - h / 2, w, h)
    }
    c.restore()
    return
  }
  // Both eyes charge before the piercing hit, even when running away.
  const hit = headStrike.beam
  const charge = ease((m.t - .028) / (hit - .028)), fade = ease((headStrike.end - m.t) / .15)
  for (const side of [-1, 1]) {
    const [eyeX, eyeY] = inkSantaLandmarks.eyes[(side + 1) / 2]
    const eye = ink ? anchor((eyeX - inkSantaLandmarks.nose[0]) / ink[4] * facing,
      (-11 + (eyeY - 91) / 28 * 9) / 76) : anchor((side * .126 - .019) * facing, -.07)
    if (m.t >= hit) {
      const length = dist(eye, m)
      c.save()
      c.translate(eye.x, eye.y)
      c.rotate(angle(eye, m))
      c.globalAlpha *= fade
      stamp(c, 'strikes', marks.ray, length / 2, 0, length, 3.5 + 7.5 * fade, 0, true)
      c.restore()
    }
    mark(marks.star, eye.x, eye.y, size * (.06 + .085 * charge), side * charge * .52, charge * fade)
  }
  if (m.t >= hit) mark(marks.flash, m.x, m.y, 23 * fade, 0, fade)
}
function drawTongue(mouth, lash) {
  const t = lash.t
  const hit = headStrike.lash
  const extension = ease((t - .046) / (hit - .046)) *
    (1 - ease((t - hit - .023) / (headStrike.end - hit - .023)))
  const length = dist(mouth, lash) * extension
  const a = tile('traces', 0)
  if (!a || length < 2) return
  const [im, sx, sy, sw, sh] = a
  const segments = Math.max(2, Math.ceil(length / 10))
  const bend = Math.min(length * .12, 14) * Math.cos(13 * t)
    + Math.max(0, -Math.sin(angle(mouth, lash) * 2)) * Math.min(18, length * .14)
  // A travelling kink runs back to the mouth once the tip makes contact.
  const recoil = ease((t - hit) / .045) * ease((headStrike.end - t) / .18)
  function arc(u) {
    return Math.sin(Math.PI * u) * (bend + recoil * Math.min(18, .14 * length)
      * Math.sin(tau * (u + (t - hit) * 4)))
  }
  const thickness = 9 + 3 * extension + 2 * recoil
  c.save()
  c.translate(mouth.x, mouth.y)
  c.rotate(angle(mouth, lash))
  c.imageSmoothingEnabled = true
  // Short dry brush accents at the whip tip follow the forward stroke.
  if (t < .21) {
    c.save()
    c.globalAlpha *= .67 * extension * ease((.21 - t) / .07)
    stamp(c, 'ink-accent', 2, length * .83, -12, length * .35, 12, .09, true)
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

function emergenceShake(age) {
  const tremor = ease((age - .17) / .21) * (1 - ease((age - .39) / .19))
  const contact = ease((age - 1.14) / .04) * (1 - ease((age - 1.18) / .14))
  return Math.sin(age * 96) * (2 * tremor + 2.8 * contact)
}

function drawEmergenceGround({ x, y, age }) {
  const { crack, burst } = emergenceTiming
  const open = ease((age - burst) / .15)
  if (age >= crack && open < 1) {
    const growth = ease((age - crack) / (burst - crack))
    c.save()
    c.globalAlpha = growth * (1 - open)
    c.drawImage(img('spawncrack'), x - 38, y - 20, 76, 41)
    c.restore()
  }
  if (open > 0) {
    const w = 52 + 24 * open, h = w * .53
    c.save()
    c.globalAlpha = open
    c.drawImage(img('spawnsoil'), x - w / 2, y - h / 2, w, h)
    c.restore()
  }
}

function drawEmergingHead({ x, y, age }) {
  const { burst, impact } = emergenceTiming
  if (age < burst) return
  const air = clamp((age - burst) / (impact - burst), 0, 1)
  const height = -54 + 431 * air - 377 * air * air
  const land = age - impact
  const squash = ease(land / .052) * (1 - ease((land - .052) / .145))
  const rebound = 6 * Math.sin(Math.PI * clamp((land - .15) / .25, 0, 1))
  const headX = x + 61 * ease(air)
  const scale = 109 / 76
  const tilt = Math.sin(Math.PI * air) * (.12 - .32 * air)
  const face = air > .24 && air < .89 ? 4 : 0

  if (air > .1) {
    c.save()
    c.globalAlpha *= ease((air - .1) / .22) * (1 - .6 * clamp(height / 70, 0, 1))
    soft({ x: headX, y }, 42 - Math.max(0, height) * .21)
    c.restore()
  }

  c.save()
  if (height < 0) {
    // Hide the part of the beard still below the lip of the opening.
    c.beginPath()
    c.rect(x - 125, y - 190, 250, 190)
    c.clip()
  }
  c.translate(headX, y - height - rebound - (42 - 21 * squash) * scale)
  c.rotate(tilt)
  c.scale(scale, scale)
  santaFace(c, face, squash, 2.64 + land - .31, tilt, Math.sin(tau * air))
  c.restore()

  if (!reducedMotion.matches) {
    scatterEmergence(x, y, age - burst, 20, false)
    scatterEmergence(x + 61, y, land, 10, true)
  }
}

function scatterEmergence(x, y, age, count, snow) {
  if (age < 0 || age > .78) return
  c.save()
  for (let i = 0; i < count; i++) {
    const life = .27 + (i * 13 % 43) / 100
    const t = age / life
    if (t >= 1) continue
    const a = i * 2.399963
    const reach = (13 + (i * 37 % 53)) * t
    const h = (snow ? 12 : 32 + i % 5 * 8) * 4 * t * (1 - t)
    const px = x + reach * Math.cos(a)
    const py = y + reach * Math.sin(a) * .38 - h
    const size = 4 + i % 4 * 1.5
    c.globalAlpha = 1 - ease((t - .68) / .32)
    stamp(c, 'ink-accent', snow ? 11 : 12, px, py, size, size, a + t * 3)
  }
  c.restore()
}
