function shot(p, a, d, f, k = -1, seen = [], enemy = null) {
  if (B.shots.length >= 190) return
  let mod = (i) => (k >= 0 ? bolt(k, i) : 0)
  B.shots.push({
    x: p.x,
    y: p.y,
    a,
    d,
    f,
    k,
    seen,
    enemy,
    life: enemy ? 6 : 3.4,
    speed: enemy ? 111 + R.s * 9 : (f === 2 ? 440 : 310) * (1 + 0.15 * count(6)),
    r: enemy ? 7 : 8 * (1 + count(13) * 0.25),
    bounce: (f === 6 ? 1 : 0) + count(27) + mod(81) * 2,
    pierce: (f === 9 ? 30 : 0) + count(23) + mod(78) * 2,
    home: count(25) + mod(82),
  })
}
function shots(h) {
  const bounds = roomBounds()
  for (let q of B.shots) {
    let { enemy, k, f, d } = q
    if (!enemy && q.home) {
      let e = nearest(q, 420, q.seen)
      if (e) {
        let a = angle(q, e) - q.a
        q.a += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, h * 5 * q.home)
      }
    }
    q.life -= h
    let steps = Math.max(1, Math.ceil((h * q.speed) / 14))
    for (let j = 0; j < steps && q.life > 0; j++) {
      Object.assign(q, vec(q, q.a, (h * q.speed) / steps))
      if (q.x < bounds.left || q.y < bounds.top || q.x > bounds.right || q.y > bounds.bottom) {
        q.life = 0
        break
      }
      if (enemy) {
        if (dist(q, B.p) < 20) {
          take(d, enemy, true)
          q.life = 0
        }
        continue
      }
      let e = nearest(q, q.r, q.seen)
      if (!e) continue
      q.seen.push(e)
      hit(e, d, k, f, q.a)
      if (f === 0) {
        fx(q, 12, 130)
        for (let other of B.en)
          if (other !== e && dist(q, other) < 76 + other.r) hit(other, d, k, f, q.a)
      }
      if (q.bounce > 0) {
        let next = nearest(q, 265, q.seen)
        if (next) {
          q.a = angle(q, next)
          q.bounce--
          continue
        }
      }
      if (q.pierce-- <= 0) q.life = 0
    }
  }
  B.shots = B.shots.filter((x) => x.life > 0)
}
function power() {
  return (
    1 +
    0.1 * count(1) +
    (R.hp <= stats().max * 0.5 ? 0.5 * count(60) : 0) +
    (R.dice.power || 0) +
    Math.min(0.6, 0.02 * Math.floor(R.coins / 10) * count(64))
  )
}
function attack(k, h) {
  let f = family(k),
    p = B.p
  if (f < 0) return
  let at = (i) => bolt(k, i),
    close = [4, 7, 8, 10].includes(f)
  B.attack[k] = Math.max(0, B.attack[k] - h * 2.4)
  if ((B.cd[k] -= h) > 0) return
  let multi = 1 + count(22) + at(77)
  let range =
    (close ? ([8, 10].includes(f) ? 114 : 82) : 510) *
    (1 +
      0.15 * count(4) +
      0.25 * count(17) +
      0.35 * at(84) +
      (close ? 0.23 * at(78) + 0.32 * at(82) : 0))
  let hand = { x: p.x + (k === 1 ? -15 : 15), y: p.y },
    e = nearest(hand, range)
  if (!e) return
  let d = F[f][2] * power() * (1 + 0.25 * at(69) + 0.3 * at(73) + 0.35 * at(83)) * (count(22) ? 0.77 : 1)
  let a = angle(hand, e)
  B.attack[k] = 1
  B.attack['a' + k] = a
  B.cd[k] = Math.max(0.18, F[f][3] / (stats().haste + 0.25 * at(70)))
  let repeats = Math.min(6, 1 + count(29)),
    n = f === 3 ? 3 : 1
  for (let t = 0; t < repeats; t++)
    for (let u = 0; u < n; u++) {
      B.queue.push({
        delay: 0.075 + t * 0.23 + u * 0.12,
        run() {
          let target = e.hp > 0 ? e : nearest(p, range)
          if (!target) return
          let origin = { x: p.x + (k === 1 ? -13 : 13), y: p.y - 3 }
          let direction = angle(origin, target)
          sound('a' + f)
          if (f === 2) fx(origin, 15)
          const fire = (a, back = false) => {
            if (close) {
              fx(vec(p, a, range * 0.42), f, range * 1.5, 0.32, '', a)
              for (let o of B.en)
                if (
                  dist(p, o) < range + o.r + 12 &&
                  Math.cos(angle(p, o) - a) >= -0.08 &&
                  (f !== 4 || o === target || back)
                ) {
                  hit(o, d * multi, k, f, a)
                  if (f === 4) break
                }
            } else if (f === 5) {
              let pos = back ? vec(origin, a, 90) : { x: target.x, y: target.y }
              B.queue.push({
                delay: 1,
                bomb: pos,
                origin,
                run() {
                  fx(pos, 17, 166)
                  for (let o of B.en) if (dist(o, pos) < 102 + o.r) hit(o, d * multi, k, f, a)
                },
              })
            } else
              for (let j = 0; j < Math.min(7, multi); j++)
                shot(origin, a + (j - (multi - 1) / 2) * 0.105, d, f, k)
          }
          fire(direction)
          if (at(80) || rng() < 0.25 * count(28)) fire(direction + Math.PI, true)
        },
      })
    }
}
function pulse(name, period, fn) {
  if (B.next[name] > B.time) return
  B.next[name] = B.time + period * stats().gear
  fn()
}
function passive(h) {
  let p = B.p,
    b = family(0),
    l = family(3),
    body = (i) => bolt(0, i),
    leg = (i) => bolt(3, i)
  if (b === 5) pulse('regen', 5, () => heal(stats().max * 0.02))
  if (b === 8 || body(72))
    pulse('terror', 8, () => {
      fx(p, 23, 134)
      area(p, 130, 0, 5)
    })
  if (count(20))
    pulse('bell', 6, () => {
      fx(p, 16, 192)
      area(p, 118, 21 * count(20), 6)
    })
  if (count(24))
    pulse('gun', 4, () => {
      let e = nearest(p)
      if (e) shot(p, angle(p, e), 16 * count(24), 2)
    })
  if (count(54) || body(71))
    pulse('magnet', 4, () => {
      for (let e of B.en) place(e, angle(e, p), Math.min(dist(e, p), 58 * (count(54) + body(71))))
    })
  if (!p.walk && count(52))
    pulse('still', 2.3, () => {
      area(p, 105, 16 * count(52), 6)
      fx(p, 16, 155)
    })
  if (b === 6)
    for (let j = 0; j < 3; j++) {
      let q = vec(p, B.time * 2.2 + (tau * j) / 3, 58),
        e = nearest(q, 12)
      if (e && e.orbit < B.time) {
        e.orbit = B.time + 0.45
        wound(e, 6)
      }
    }
  pulse('aura', 1, () => {
    if (b === 11 || body(66)) {
      area(p, 91, 4, 3)
      fx(p, 18, 115)
    }
    if (body(65) || body(75)) area(p, 100, 0, 0)
    if (body(67)) {
      area(p, 86, 6, 2)
      fx(p, 22, 98)
    }
  })
  if (body(68))
    pulse('ring', 3, () => {
      area(p, 83, 10, 6)
      fx(p, 16, 155)
    })
  if (p.walk) {
    if (l === 5) pulse('treat', 3, () => trap(p, 5, -1, 9, 39, 26))
    if (l === 8)
      pulse('rumble', 4, () => {
        area(p, 112, 15, 6)
        fx(p, 16, 162)
      })
    if (l === 10) pulse('bait', 10, () => trap(p, 21, 7, 5, 172, 0))
    if (leg(76)) pulse('mend', 4, () => heal(leg(76)))
    if (count(49) || leg(68)) pulse('mine', 2, () => trap(p, 5, 6, 8, 45, 15 * (count(49) + leg(68))))
    pulse('trails', 0.35, () => {
      let add = (id, state, t, d = 1) => trap(p, id, state, t * (leg(92) ? 2 : 1), 26, d)
      if (l === 1 || leg(65) || leg(75)) add(14, 0, 4)
      if (l === 7 || leg(66)) add(19, 3, 4, 3)
      if (l === 11 || leg(71)) add(11, 4, 5)
      if (leg(67)) add(22, 2, 3, 4)
      if (leg(72)) add(23, 5, 3)
      if (count(53)) add(7, -1, 2, count(53) * 4)
    })
  }
  for (let t of B.traps) {
    t.time -= h
    t.tick -= h
    if (t.tick > 0) continue
    t.tick = 0.65
    for (let e of B.en)
      if (dist(t, e) < t.r + e.r) {
        if (t.id === 5) {
          area(t, 65, t.d, t.state)
          fx(t, 17, 105)
          t.time = 0
          break
        }
        if (t.state === 7) e.lure = t
        if (e.trail > B.time && t.state !== 7) continue
        e.trail = B.time + 0.38
        wound(e, t.d)
        if (t.state >= 0) status(e, t.state, 9)
      }
  }
  B.traps = B.traps.filter((t) => t.time > 0)
  B.pets.forEach((pet, i) => {
    Object.assign(pet, vec(p, B.time * 1.3 + (tau * i) / B.pets.length, 48))
    let target = nearest(p)
    if (!target) return
    if (pet.f === 21)
      for (let e of B.en)
        if (dist(e, pet) < 146) {
          e.lure = pet
          e.st[7] = 0.2
          log('status', 7)
        }
    pulse('pet' + i, pet.f === 2 ? 0.55 : 1.85, () =>
      shot(pet, angle(pet, target), (pet.f === 2 ? 3 : 6) * (1 + 0.6 * body(89)), pet.f),
    )
  })
  if (B.ravens)
    pulse('flock', 1.5, () => {
      let e = nearest(p)
      if (e) {
        fx(e, 20)
        wound(e, B.ravens * 6)
      }
    })
}

// One face, one attack at a time. Equipped arms keep their own timers.
function tongueAttack(h) {
  const p = B.p
  B.cd[0] -= h
  if (!B.tongue && !R.clear && B.cd[0] <= 0) {
    const target = nearest(p, 470)
    if (!target) return
    const gap = dist(p, target) - target.r
    const type = gap < 36 ? 'bite' : gap < 230 ? 'lash' : 'beam'
    const armed = family(1) >= 0 || family(2) >= 0
    B.tongue = { target, type, t: 0, x: target.x, y: target.y, strength: armed ? .45 : 1 }
    B.cd[0] = (type === 'beam' ? 1.35 : .8) * (armed ? 2 : 1)
    sound(type === 'beam' ? 'a9' : 'a8')
  }
  const move = B.tongue
  if (!move) return
  move.t += h
  const { target, type } = move
  if (target) {
    const a = angle(p, target)
    const reach = dist(p, target)
    const range = type === 'beam' ? 510 : type === 'bite' ? 53 : 250
    Object.assign(move, vec(p, a, Math.min(range + target.r, reach)))
    move.y -= 18
    if (move.t >= (type === 'beam' ? .24 : .15)) {
      move.target = null
      const damage = power() * move.strength
      if (type === 'beam') {
        Object.assign(move, vec(p, a, range))
        move.y -= 18
      }
      for (const e of B.en) {
        if (R.clear || e.wind > 0 || e.hp <= 0) continue
        const d = dist(p, e), delta = angle(p, e) - a
        if (type === 'beam') {
          const along = d * Math.cos(delta)
          if (along > 0 && along <= range + e.r && Math.abs(d * Math.sin(delta)) <= e.r + 8)
            hit(e, 14 * damage, -1, -1, a)
        } else if (type === 'bite') {
          if (e === target && d <= range + e.r) {
            hit(e, 23 * damage, -1, -1, a)
            heal(move.strength)
          }
        } else if (d <= Math.min(range, reach + 22) + e.r && Math.cos(delta) >= .82) {
          hit(e, 17 * damage, -1, -1, a)
          if (!e.boss) {
            place(e, angle(p, e), 18)
            constrain(e)
          }
        }
      }
    }
  }
  if (move.t >= .4) B.tongue = null
}
