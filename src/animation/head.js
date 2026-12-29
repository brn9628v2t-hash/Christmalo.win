function faceDirection(p) {
  const dx = B.tongue ? B.tongue.x - p.x : 0
  return Math.abs(dx) > 12 ? Math.sign(dx) : p.facing || 1
}
function combatFace(face) {
  const m = B.tongue
  if (!m || B.dead) return face
  if (m.type === 'beam') return m.t > .09 ? 5 : 0
  if (m.type === 'bite') return m.t < .15 ? 4 : 0
  return 3
}
function drawHead(p, face) {
  const { hop, squash } = bouncePose(B.hop, B.landing)
  const move = !B.dead && B.tongue
  const death = B.dead ? ease(1 - B.dead / 1.25) : 0
  const tilt = (.031 * Math.sin(B.time * 4.2) + .12 * hop * p.lean) * (1 - squash) + death * .94
  const pose = combatFace(face)
  const size = 109
  const scale = size / 76
  const floor = p.y + 23 - hop * 27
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
    const sweep = m.t < .15 ? -.60 * (1 - ease(m.t / .15)) : .48 * ease((m.t - .18) / .2)
    const mouth = ink ? anchor((inkSantaLandmarks.mouth[0] - inkSantaLandmarks.nose[0]) / ink[4] * facing, .118)
      : anchor(0, .13)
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
    const [eyeX, eyeY] = inkSantaLandmarks.eyes[(side + 1) / 2]
    const eye = ink ? anchor((eyeX - inkSantaLandmarks.nose[0]) / ink[4] * facing,
      (-11 + (eyeY - 91) / 28 * 9) / 76) : anchor((side * .126 - .019) * facing, -.07)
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
    const px = Math.round(x + reach * Math.cos(a))
    const py = Math.round(y + reach * Math.sin(a) * .38 - h)
    const size = 2 + i % 4
    c.globalAlpha = 1 - ease((t - .68) / .32)
    c.fillStyle = snow ? '#cdbec1' : '#362830'
    c.fillRect(px, py + 1, size, size)
    c.fillStyle = snow ? '#e4dbd1' : ['#785444', '#8c6554', '#a87356'][i % 3]
    c.fillRect(px, py, size - 1, Math.max(1, size - 2))
  }
  c.restore()
}
