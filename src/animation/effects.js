// Combat art is painted from simulation time only. Drawing an extra frame must
// never consume a roll from the room seed, or advance a paused warning.
const marks = {
  flash: 0, spatter: 1, ribbon: 2, paper: 3, streak: 4, sweep: 5, claw: 6, ray: 7,
  briars: 8, eye: 9, halo: 10, star: 11, frost: 12, feather: 13, smoke: 14, teeth: 15,
}
function mark(id, x, y, size, turn = 0, opacity = 1) {
  if (opacity <= 0 || size <= 0) return
  const alpha = c.globalAlpha
  c.globalAlpha *= opacity
  stamp(c, 'strikes', id, x, y, size, size, turn)
  c.globalAlpha = alpha
}
function drawWarning(w) {
  const t = clamp(1 - w.t / warningDuration, 0, 1)
  const heat = ease(t), d = w.r * 2
  c.save()
  c.translate(w.x, w.y)
  c.fillStyle = 'rgba(123, 50, 40,' + (.17 + heat * .23) + ')'
  c.beginPath()
  c.arc(0, 0, w.r, 0, tau)
  c.fill()
  c.globalAlpha = .36 + heat * .45
  stamp(c, 'fx', 26, 0, 0, d * .79, d * .79, .32 * t)
  c.globalAlpha = 1
  // The middle of the printed vine follows the damage boundary. A fuse
  // burns around its inside edge, never changing the apparent hit radius.
  mark(marks.briars, 0, 0, d * 1.18, 0, .84 + .16 * heat)
  const start = -tau / 4, end = start + tau * t
  c.beginPath()
  c.arc(0, 0, w.r, start, end)
  c.lineWidth = 1.1 + heat * 1.35
  c.strokeStyle = '#e4bb8e'
  c.stroke()
  mark(marks.star, Math.cos(end) * w.r, Math.sin(end) * w.r, 13 + heat * 9, end)
  c.restore()
}
function drawWard(x, y, time) {
  const d = 95 + 2.4 * Math.sin(3 * time)
  mark(marks.halo, x, y, d, .045 * Math.sin(2 * time), .8)
  const a = time * 1.65
  mark(marks.star, x + .437 * d * Math.cos(a), y + .437 * d * Math.sin(a), 12, a)
}
function drawTrap(q, time) {
  const tick = Math.sin(5 * time + q.x * .2)
  const size = q.id === 21 ? 54 : q.id === 5 ? 38 : q.r * 1.98
  c.save()
  c.globalAlpha *= (.7 + .08 * tick) * ease(q.time / .28)
  const fire = q.id === 22
  stamp(c, 'fx', q.id, q.x, q.y, size, fire ? size * (1 + tick * .13) : size, fire ? tick * .09 : 0, fire)
  if (q.id === 5) mark(marks.star, q.x + 12, q.y - 16, 10 + tick * 4, time)
  c.restore()
}
function drawProjectile(q, time) {
  const age = time - q.born
  const length = Math.min(q.speed * age, q.enemy ? 23 : 34)
  const d = q.r * 3.5
  c.save()
  c.translate(q.x, q.y)
  if (length > 1) {
    c.save()
    c.rotate(q.a)
    c.globalAlpha *= q.enemy ? .89 : .66
    stamp(c, 'strikes', q.enemy ? marks.ray : marks.streak,
      -.55 * length, 0, length, q.enemy ? 9 : q.f === 2 ? 5 : 8, 0, true)
    c.restore()
  }
  if (q.enemy) {
    mark(marks.eye, 0, 0, 19, .12 * Math.sin(age * 7))
  } else {
    let turn = .19 * Math.sin(age * 8)
    if (q.f === 2) turn = q.a + tau / 4
    if (q.f === 3) turn = q.a - tau / 4
    if (q.f === 9 || q.f === 13) turn = q.a + .67
    if (q.f === 6 || q.f === 1) turn = age * (q.f === 6 ? 10 : 4)
    if (q.f === 11) turn = age * 2.5
    if (q.f === 1 || q.f === 13)
      mark(marks.frost, -length * Math.cos(q.a), -length * Math.sin(q.a), 11, age * 6, .74)
    stamp(c, 'fx', q.f, 0, 0, d, d, turn)
  }
  c.restore()
}
// Open a fan of cut-paper pieces. A fixed launch angle and a parabolic fall
// give the same trajectory across frame rates without a particle update loop.
function scatter(f, t, image, count, radius, size, spread = tau, gravity = 0) {
  if (f.light || t >= 1) return
  const travel = 1 - (1 - t) ** 3
  for (let i = 0; i < count; i++) {
    const turn = i * 2.4 + f.x * .1 + f.y * .08
    const a = f.a + ((i + .5) / count - .5) * spread + Math.sin(turn) * .17
    const r = (.76 + .22 * Math.cos(turn)) * radius * travel
    mark(image, r * Math.cos(a), r * Math.sin(a) + gravity * t * t,
      size * (1 + .26 * Math.sin(turn)) * (1 - .42 * t), turn + t * (i % 2 ? 4 : -4), 1 - ease((t - .53) / .47))
  }
}
// One entry per bestiary ID. Bones, bark, cookie, brass, ice and cloth
// use winter cells 10–15. Wraiths dissolve, birds shed feathers.
const remains = [
  10, 10, 15, 'wing', 'mist', 11, 11, 11, 8, 10, 'wing', 10,
  12, 14, 15, 15, 12, 8, 15, 11, 13, 13, 13, 12,
  10, 14, 14, 'mist', 14, 13, 15, 'wing', 'mist', 11, 'mist', 14,
  10, 10, 10, 15, 15, 12, 15, 13, 14, 'mist', 13,
]
function drawRemains(f, t) {
  const material = remains[f.art] ?? 10
  const s = f.size
  const mist = material === 'mist', light = mist || material === 'wing' || material === 15 || material === 8
  const count = f.light ? 3 : s > 115 ? 12 : 7
  mark(marks.smoke, 0, -s * (.29 + .28 * t), s * (.62 + .78 * t), -.22 * t, (mist ? .9 : .43) * (1 - t))
  for (let j = 0; j < count; j++) {
    const spin = j % 2 ? 1 : -1
    const phase = j * 2.4 + f.art * .27
    const r = s * (.37 + .28 * Math.sin(phase * 2 + 1) ** 2)
    const u = Math.min(1, t * (1 + .1 * Math.cos(phase)))
    const spread = 1 - (1 - u) ** 2
    const x = (r * Math.cos(phase) + .29 * s * Math.cos(f.a)) * spread
    const y = (r * .49 * Math.sin(phase) + .21 * s * Math.sin(f.a)) * spread
    // The first arc lands at 70%. Hard material bounces once on the floor.
    const flight = u / .7, bounce = (u - .7) / .26
    const lift = light ? .23 + .22 * Math.sin(u * Math.PI) + (mist ? u : -.12 * u)
      : u < .7 ? (.18 + 1.32 * flight) * (1 - flight) : Math.max(0, .29 * bounce * (1 - bounce))
    const z = (.17 + .105 * (j % 3) / 2) * Math.min(s, 106)
    const turn = phase + spin * (light ? 3.1 : 5.5) * spread
    c.save()
    c.globalAlpha *= 1 - ease((u - .64) / .36)
    if (mist || material === 'wing') {
      mark(mist ? marks.smoke : marks.feather, x, y - s * lift, mist ? z * 2.3 : z, turn, .85)
    } else {
      stamp(c, 'winter', material, x, y - s * lift, z, z, turn)
    }
    c.restore()
  }
}
function drawImpact(f, t) {
  const hurt = f.kind === 'hurt'
  const s = f.size, kick = 1 - (1 - t) ** 4
  if (f.kind === 'lash' || f.kind === 'beam' || f.kind === 'bite') c.translate(0, -18)
  if (f.kind === 'fall') return drawRemains(f, t)
  if (f.kind !== 'beam') {
    const r = kick * s * .35
    mark(marks.spatter, r * Math.cos(f.a), r * Math.sin(f.a), s * (1.25 * kick),
      f.a + .82, .87 * (1 - ease(t)))
  }
  if (hurt) {
    mark(marks.claw, 0, -6, s * kick, 0, 1 - ease(t))
  } else {
    mark(marks.flash, 0, 0, s * (.65 + .44 * kick), f.a, 1 - ease(t / .63))
  }
  scatter(f, t, f.kind === 'lash' || hurt ? marks.spatter : marks.star, 4, s, 9, 3.4)
}
function drawSweep(f, t) {
  const reach = f.size
  const arc = (1 - (1 - t) ** 3) * 1.45 - .78
  c.rotate(f.a)
  if (Math.cos(f.a) < 0) c.scale(1, -1)
  c.globalAlpha *= 1 - ease((t - .26) / .74)
  if (f.id === 7) {
    // A poisoned slash leaves green cuts behind the red leading edge.
    stamp(c, 'fx', 7, reach * .69, 0, reach * .8, reach * .8)
    mark(marks.claw, reach * (.58 + .22 * t), -reach * .13 * arc, reach * .73, .05, 1 - t)
    return
  }
  c.rotate(arc)
  if (f.id === 8) {
    const r = reach * (.85 + .15 * Math.sin(Math.PI * t))
    stamp(c, 'fx', 8, .56 * r, 0, .86 * r, .42 * r, 0, true)
    mark(marks.star, r, 0, 18, arc)
  } else {
    const s = reach * (f.id === 4 ? .67 : .76)
    mark(marks.sweep, reach * .61, 0, reach * .88, -.12, .81)
    stamp(c, 'fx', f.id, .66 * reach, 0, s, s, f.id === 4 ? .66 : Math.PI)
  }
}
function drawExplosion(f, t) {
  const r = f.size * .54, burst = 1 - (1 - t) ** 4
  mark(marks.smoke, 0, -22 * t, r * (1 + burst), -.16 * t, .52 * (1 - t))
  c.save()
  c.globalAlpha *= 1 - ease((t - .15) / .7)
  const d = r * (.8 + .78 * burst)
  stamp(c, 'fx', f.id, 0, 0, d, d, .12 * t)
  c.restore()
  mark(marks.flash, 0, 0, r * .85, -.3, 1 - ease(t / .37))
  scatter(f, t, f.id === 12 ? marks.paper : marks.star, 6, r * 1.35, 16, tau, 26)
  scatter(f, t, marks.ribbon, 4, r * 1.1, 22, tau, 31)
}
const reactionDebris = [marks.frost, marks.smoke, marks.frost, marks.spatter,
  marks.feather, marks.frost, marks.star, marks.feather]
function drawReaction(f, t) {
  const id = f.id - 28
  const s = f.size * (.39 + .32 * ease(t / .21))
  const drift = id === 4 || id === 7
  scatter(f, t, reactionDebris[id], 5, f.size * .91, 16, tau, drift ? -24 : 18)
  c.save()
  c.globalAlpha *= .91 * (1 - ease((t - .26) / .62))
  stamp(c, 'reactions', id, 0, -14 - (drift ? 46 : 16) * t, s, s, id === 2 ? t * .65 : 0)
  c.restore()
}
function drawEffect(f) {
  const t = clamp(1 - f.life / f.ttl, 0, 1)
  const s = f.size
  c.save()
  c.translate(f.x, f.y)
  if (f.kind === 'block') {
    mark(marks.halo, 0, -8, s * (1 + .35 * ease(t)), 0, 1 - ease(t))
    scatter(f, t, marks.star, 7, s, 15)
  } else if (f.id === 25) drawImpact(f, t)
  else if (f.id === 4 || f.id === 7 || f.id === 8 || f.id === 10) drawSweep(f, t)
  else if (f.id === 12 || f.id === 17) drawExplosion(f, t)
  else if (f.id >= 28) drawReaction(f, t)
  else if (f.id === 26) {
    mark(marks.claw, 0, 0, s * (.48 + .39 * ease(t)), 0, 1 - ease(t))
    scatter(f, t, marks.spatter, 6, .67 * s, 19)
  } else if (f.id === 24) {
    const d = s * (.68 + .29 * Math.sin(t * Math.PI))
    c.translate(f.x > 875 ? -36 : 36, -10)
    c.globalAlpha *= 1 - ease((t - .45) / .55)
    stamp(c, 'fx', 24, 0, -18 - 33 * t, d, d)
    scatter(f, t, marks.star, 5, s, 12, tau, -35)
  } else if (f.id === 15) {
    c.rotate(f.a)
    c.globalAlpha *= 1 - ease(t)
    stamp(c, 'fx', 15, s * .43, 0, s, s, Math.PI)
  } else if (s > 80 && (f.id === 18 || f.id === 22 || f.id === 23)) {
    // Leave the caster's silhouette clear inside the aura.
    c.globalAlpha *= .8 * (1 - ease(t))
    for (let i = 0; i < 5; i++) {
      const a = tau * i / 5 + t * .5
      const r = s * (.34 + .42 * ease(t))
      stamp(c, 'fx', f.id, Math.cos(a) * r, Math.sin(a) * r - 13 * t, s * .32)
    }
  } else {
    const cold = f.id === 1 || f.id === 14
    const rising = f.id === 18 || f.id === 22 || f.id === 23
    const pulse = f.id === 16
    const d = s * (.45 + (pulse ? .75 : .58) * (1 - (1 - t) ** 3))
    if (cold) scatter(f, t, marks.frost, 4, s * .8, 15)
    if (f.id === 20) scatter(f, t, marks.feather, 4, s, 12)
    c.globalAlpha *= (s > 80 ? .65 : .93) * (1 - ease((t - .2) / .8))
    stamp(c, 'fx', f.id, 0, rising ? -24 * t : 0, d, d, pulse ? -.22 * t : 0)
  }
  c.restore()
}
