function resetBoard(emergence = false) {
  let b = family(0),
    pets = [
      ...times((b === 10 ? 2 : 0) + count(56) + bolt(0, 74), () => 20),
      ...times(count(55), () => 21),
      ...times(count(57), () => 1),
      ...times(count(58), () => 2),
      ...times(2 * count(59), () => pick([20, 1, 2, 21])),
    ]
  const obs = roomObstacles(R)
  const route = chartRoute(R)
  const entry = cardinal[route.entry]
  const entryGate = entry ? roomGate(route.entry) : null
  const x = entry ? entryGate.x - entry.dx * 70 : 480
  const y = entry ? entryGate.y - entry.dy * 70 : R.clear || ![0, 1, 9].includes(R.type) ? 405 : 324
  B = {
    route,
    emergence: emergence ? { x, y: y + 23, age: 0, duration: emergenceTiming.end } : null,
    focus: { x, y },
    time: 0,
    en: [],
    fallen: [],
    shots: [],
    next: { regen: 5, terror: 8, bell: 6, gun: 4, rumble: 4, treat: 3, bait: 10, mend: 4 },
    fx: [],
    queue: [],
    warn: [],
    traps: [],
    loot: R.clear ? (R.hearts || []).map((h) => ({ ...h })) : [],
    coinGain: 0,
    coinUntil: 0,
    tongue: null,
    stains: [],
    hop: 0,
    landing: 0,
    wave: 0,
    hitAt: 0,
    opened: R.clear ? -passageTime : 0,
    p: {
      x,
      y,
      walk: 0,
      pace: 0,
      stride: 0,
      lean: 0,
      facing: 1,
      run: 0,
      inv: 0,
      slow: 0,
    },
    attack: [0, 0, 0],
    cd: [0, 0, 0.2],
    pets: pets.slice(0, 12).map((f) => ({ f, x, y })),
    ravens: 0,
    shield: count(45) + 2 * bolt(0, 88) + bolt(3, 73),
    obs,
  }
  play()
}
function enemy(kind, boss = false, elite = false, point) {
  let art = boss ? 36 + R.boss : elite ? [11, 17, 23, 29, 35, 46][R.s] : R.s * 6 + kind
  let v = point
  if (!v) {
    const b = roomBounds()
    let best = -1
    for (let i = 0; i < 32; i++) {
      const spot = vec(B.p, rng() * tau, int(200, 360))
      spot.x = clamp(spot.x, b.left + 32, b.right - 32)
      spot.y = clamp(spot.y, b.top + 52, b.bottom - 32)
      let room = dist(spot, B.p) * .4
      for (const o of B.obs) room = Math.min(room, dist(spot, o))
      for (const e of B.en) room = Math.min(room, dist(spot, e))
      if (room > best) { best = room; v = spot }
      if (room >= 64) break
    }
  }
  let hp =
    (boss ? 360 + 34 * R.s : elite ? 148 : [28, 26, 35, 19, 41, 42][kind]) *
    [1, 1.35, 1.8, 2.4, 3.2, 4.2][R.s]
  let damage = (boss ? 9 : elite ? 6 : kind === 4 ? 5 : 3) * [1, 1.2, 1.45, 1.75, 2.1, 2.5][R.s]
  B.en.push({
    ...v,
    art,
    kind,
    // The sack is another illustration of the same foe. Keep its ID and RNG.
    sack: art === 15 && B.wave % 2 === 0,
    big: boss || elite,
    boss,
    hp,
    max: hp,
    damage,
    r: boss ? 48 : elite ? 32 : kind === 3 ? 13 : 17,
    speed: (boss ? 38 : elite ? 53 : [43, 38, 35, 71, 39, 27][kind]) + R.s * 3,
    cd: boss ? 1 : 1 + rng() * 2,
    wind: boss ? 1.65 : .62,
    st: Array(8).fill(0),
    immune: Array(8).fill(0),
    stacks: [],
    dot: [],
    cool: [],
    turn: 0,
    chill: 0,
    flash: 0,
    dash: 0,
    path: 0,
    orbit: 0,
    touch: 0,
    trail: 0,
    motionTime: 0,
    stride: 0,
    pace: 0,
    swing: 0,
    rush: 0,
    recoil: 0,
    yaw: v.x > B.p.x ? 1 : -1,
    facing: v.x > B.p.x ? 1 : -1,
    seq: rng() * tau,
  })
  log('foes', art)
}
function wave() {
  B.wave++
  if (R.type === 9) {
    enemy(0, true, false, { x: 480, y: B.route.entry === 0 ? 366 : 213 })
    sound('roar')
    return
  }
  for (let i = 0; i < (R.type === 1 ? 10 : 6) + Math.floor(R.s * 1.05); i++) enemy(int(0, R.s ? 4 : 5))
  if (R.type === 1 && B.wave === R.waves) enemy(0, false, true)
  sound('spawn')
}
function enemyAction(e) {
  let p = B.p,
    aim = e.st[7] && e.lure ? e.lure : p
  let a = angle(e, aim),
    d = e.damage,
    phase = e.big && e.hp < e.max * 0.5
  e.cd = (e.boss ? 2.45 : e.big ? 2.85 : 3.6 + rng()) * (phase ? 0.69 : 1)
  e.turn++
  e.swing = 0.36
  const ring = (n, center = a, width = tau) => {
    for (let j = 0; j < n; j++) shot(e, center + ((j - (n - 1) / 2) * width) / n, d, 27, -1, [], e)
  }
  const warn = (v, r = 52) => B.warn.push({ x: v.x, y: v.y, r, t: warningDuration, e })
  const rush = () => {
    e.dash = 0.55
    e.a = a
  }
  const summon = () => {
    if (B.en.length < 7) enemy(int(0, 4))
  }
  if (e.boss) {
    let cycle = e.turn % 3
    if (!cycle) rush()
    switch (R.boss) {
      case 0:
        warn(aim, 72)
        if (cycle === 2) summon()
        else ring(3, a, 1)
        break
      case 1:
        ring(phase ? 14 : 9, a + e.turn)
        if (!cycle) warn(aim)
        break
      case 2:
        rush()
        ring(5, a, 1.55)
        break
      case 3:
        summon()
        warn(aim, 85)
        ring(2, a, 0.6)
        break
      case 4:
        for (let i = -1; i <= 1; i++) warn({ x: p.x + i * 110, y: p.y })
        ring(4, a, 1.3)
        break
      case 5:
        for (let j = 0; j < 6; j++) warn(vec(p, (j * tau) / 6, 94), 38)
        ring(7)
        break
      case 6:
        if (cycle === 2) summon()
        ring(phase ? 7 : 4, a, 1)
        break
      case 7:
        ring(10, B.time)
        ring(3, a, 0.5)
        if (phase) rush()
        break
      case 8:
        rush()
        warn(p, 68)
        ring(phase ? 10 : 6, a, 2.5)
        break
      case 9:
        ring(phase ? 15 : 10, B.time)
        warn(aim, 65)
        if (cycle === 1) summon()
        if (phase) ring(4, a, 0.8)
        break
    }
  } else if (e.big) {
    ring(5 + R.s)
    if (e.turn % 2) rush()
    else warn(p)
  } else if (e.kind === 1) ring(R.s > 2 ? 3 : 1, a, 0.52)
  else if (e.kind === 2 || e.kind === 5) warn(aim, 41)
  else if (e.kind === 3 || e.kind === 4) rush()
  else if (R.s > 0) ring(1)
}
// The field boundary is shared by locomotion, knockback and spawning.
function constrain(p) {
  const b = roomBounds()
  if (p.x >= b.left && p.x <= b.right && p.y >= b.top && p.y <= b.bottom) return
  confinePassages(p)
  let left = b.left, right = b.right, top = b.top, bottom = b.bottom
  const opening = passageProgress()
  if (opening) for (const g of B.route.exits) {
    const { dx, dy } = cardinal[g.dir]
    const lateral = Math.abs((p.x - g.x) * dy - (p.y - g.y) * dx)
    if (lateral >= passageRadius * opening) continue
    if (g.dir === 0) top -= 48 * opening
    if (g.dir === 1) right += 48 * opening
    if (g.dir === 2) bottom += 48 * opening
    if (g.dir === 3) left -= 48 * opening
  }
  p.x = clamp(p.x, left, right)
  p.y = clamp(p.y, top, bottom)
}
function obstacles(p, r) {
  for (let o of B.obs) {
    let d = dist(o, p)
    if (d < r + o.r) place(p, angle(o, p), o.r + r - d)
  }
}
function foes(h) {
  let p = B.p
  for (let [j, e] of B.en.entries()) {
    e.flash = Math.max(0, e.flash - h)
    if (e.wind > 0) {
      e.wind -= h
      continue
    }
    tickStatus(e, h)
    if (e.st[1] || e.hp <= 0) continue
    let target = e.st[7] && e.lure ? e.lure : p,
      a = angle(e, target),
      d = dist(e, target)
    const oldX = e.x, oldY = e.y
    e.motionTime += h * (e.st[0] ? 1 - e.cold : 1)
    e.swing = Math.max(0, e.swing - h)
    if (e.dash <= 0 && Math.abs(target.x - e.x) > 14) e.facing = e.x > target.x ? 1 : -1
    e.yaw = follow(e.yaw, e.facing, 12, h)
    e.rush = follow(e.rush, e.dash > 0 ? 1 : 0, 16, h)
    e.recoil = follow(e.recoil, e.flash / .105, 23, h)
    let v = e.speed * (e.st[0] ? 1 - e.cold : 1) * (family(0) === 1 && d < 115 ? 0.75 : 1)
    if (e.dash > 0) {
      e.dash -= h
      a = e.a
      v = 320
    } else {
      // Close empty space more quickly without speeding up close-range
      // dodges, boss patterns or dashes.
      if (!e.big && !e.st[5]) v *= 1 + .2 * ease((d - 125) / 100)
      if (e.st[5]) a += Math.PI
      else if (e.kind === 1 && !e.big && d < 187) a += d < 140 ? Math.PI : 1.56
      else if (e.kind === 3 || e.art === 38) a += 0.65 * Math.sin(B.time * 4 + e.seq)
      else if (e.big && d < 136) a += Math.sin(e.seq) * 0.8
      if ((e.cd -= h) <= 0 && !e.st[5]) enemyAction(e)
    }
    if (!e.st[4]) place(e, a, v * h)
    for (let i = 0; i < j; i++) {
      let other = B.en[i],
        d = dist(e, other)
      if (d < e.r + other.r) place(e, angle(other, e), Math.min(3, (e.r + other.r - d) * 0.5))
    }
    if (!e.boss && e.kind !== 3) {
      obstacles(e, e.r * 0.6)
      if (d > 75 && B.obs.some((o) => dist(e, o) < o.r + e.r * 0.6 + 2)) place(e, a + 1.45, v * h)
    }
    constrain(e)
    const stride = e.st[4] ? 0 : Math.min(100 * h, Math.hypot(e.x - oldX, e.y - oldY))
    e.stride += Math.min(stride * (e.big ? .101 : .153), h * (e.big ? 8 : 12))
    e.pace = follow(e.pace, Math.min(1, stride / (h * 27 || 1)), 12, h)
    if (dist(e, p) < e.r + 14) {
      if (e.touch < B.time) {
        e.touch = B.time + 0.55
        if ((family(3) === 4 && p.run >= 2) || bolt(3, 91) || bolt(3, 69) || (p.walk && count(51))) {
          wound(e, (family(3) === 4 ? 14 : 0) + bolt(3, 91) * 12 + bolt(3, 69) * 9)
          status(e, 6, 12)
        }
      }
      if (e.hp > 0 && dist(e, p) < e.r + 14) take(e.damage, e)
    }
  }
  for (let w of B.warn)
    if ((w.t -= h) <= 0) {
      fx(w, 26, w.r * 2)
      if (dist(p, w) < w.r) take(w.e.damage, w.e, false, true)
    }
  B.warn = B.warn.filter((w) => w.t > 0)
}
function move(h, x, y) {
  let p = B.p,
    n = Math.hypot(x, y),
    l = family(3)
  const oldX = p.x, oldY = p.y
  p.walk = n > 0.1 ? 1 : 0
  if (Math.abs(x) > .12) p.facing = Math.sign(x)
  p.run = p.walk ? p.run + h : 0
  p.inv = Math.max(0, p.inv - h)
  p.slow -= h
  if (p.walk) {
    let boost =
      (p.run > 2 ? 0.13 * (count(48) + bolt(3, 93)) + (l === 4 ? 0.42 : 0) : 0) +
      (l === 6 && B.time % 5 < 1 ? 0.36 : 0) +
      (bolt(3, 74) && B.time % 4 < 1 ? 0.5 : 0)
    // Only boost sustained movement at full tilt after combat. Short drags
    // remain precise when choosing adjacent rewards or crossing a shop.
    const travelBoost = R.clear ? .3 * ease((p.run - .15) / .35) * ease((n - .6) / .4) : 0
    place(
      p,
      Math.atan2(y, x),
      h *
        stats().speed *
        2.025 * (1 + travelBoost) *
        (1 + boost) *
        Math.min(1, n) *
        (p.slow > 0 ? 1 - 0.42 * (bolt(3, 94) ? 0.2 : 1) : 1),
    )
    if (l !== 9) obstacles(p, 12)
    constrain(p)
  }
  // Use travel after collision. A blocked stick should not keep the feet moving.
  const distance = Math.min(180 * h, Math.hypot(p.x - oldX, p.y - oldY))
  p.stride += distance * (locomotionMode(R.body) === 'crawl' ? .065 : .086)
  p.pace = follow(p.pace, Math.min(1, distance / (h * 86 || 1)), 15, h)
  p.lean = follow(p.lean, clamp((p.x - oldX) / (h * 104 || 1), -1, 1), 13, h)
  hopHead(h)
  for (let q of B.loot)
    if (dist(p, q) < 29) {
      heal(stats().max * 0.05)
      sound('heal')
      fx(p, 24)
      q.taken = true
    }
  if (B.loot.some((x) => x.taken)) {
    B.loot = B.loot.filter((x) => !x.taken)
    if (R.clear) {
      R.hearts = B.loot.map(({ x, y }) => ({ x, y }))
      save()
    }
  }
}
// Complete the current arc even if the player releases the stick in mid-air.
function hopHead(h) {
  B.landing = Math.max(0, B.landing - h)
  while (B.stains.length && B.time - B.stains[0].at > 12) B.stains.shift()
  if (locomotionMode(R.body) !== 'bounce') {
    B.hop = 0
    B.landing = 0
    return
  }
  if (B.dead) return
  B.hop += h / (headOnly() ? .9 : 1.05)
  if (B.hop < 1) return
  B.hop -= 1
  B.landing = Math.max(0, .18 - .9 * B.hop)
  if (!headOnly()) return
  const previous = B.stains.at(-1)
  if (!previous || dist(previous, B.p) > 8 || B.time - previous.at > .8) {
    B.stains.push({ x: B.p.x, y: B.p.y, at: B.time, rot: .24 * Math.sin(13 * B.time) })
    if (B.stains.length > 24) B.stains.shift()
  }
}
function stepBoard(h, x, y) {
  if (B.dead) {
    if ((B.dead -= h) <= 0) {
      R = null
      story('death')
    }
    return
  }
  B.time += h
  if (B.fallen.length) B.fallen = B.fallen.filter((e) => B.time - e.fellAt < .26)
  // Let the arm return to rest even after the final hit of a wave.
  for (let k = 1; k <= 2; k++)
    B.attack[k] = Math.max(0, B.attack[k] - h / (B.attack['duration' + k] || .42))
  for (let f of B.fx) f.life -= h
  B.fx = B.fx.filter((f) => f.life > 0)
  move(h, x, y)
  B.focus.x = follow(B.focus.x, B.p.x, 8, h)
  B.focus.y = follow(B.focus.y, B.p.y, 8, h)
  for (const [i, pet] of B.pets.entries()) {
    const phase = B.time * 1.3 + tau * i / B.pets.length
    Object.assign(pet, vec(B.p, phase, 48))
  }
  tongueAttack(h)
  if (R.clear) return travel()
  if (B.gap > 0) {
    if ((B.gap -= h) <= 0) wave()
    return
  }
  attack(1, h)
  attack(2, h)
  for (let j of [...B.queue]) if ((j.delay -= h) <= 0) j.run()
  B.queue = B.queue.filter((j) => j.delay > 0)
  passive(h)
  foes(h)
  shots(h)
  if (B.dead) return
  kills()
  if (!B.en.length) {
    if (B.wave < R.waves) B.gap = .48
    else clearBattle()
  }
}
