function fx(p, id, size = 38, life = 0.36, text = '', a = 0, kind = '') {
  if (B.fx.length < 96)
    B.fx.push({ x: p.x, y: p.y, id, size, life, ttl: life, text, a, kind,
      art: kind === 'fall' ? p.art : undefined, light: B.fx.length >= 12 })
}
// Many pellets can land on a single tick. Accentuate just one contact,
// and allow a heavy strike on that tick to supersede a light one.
function accent(a, heavy) {
  if (B.contact && B.time - B.contact.at < .34) {
    if (!heavy || B.contact.heavy || B.time !== B.contact.at) return
  }
  B.contact = { at: B.time, a, heavy }
  B.hold = heavy ? .045 : .025
}
function recoilOffset(e) {
  if (!e.impact) return 0
  const age = B.time - e.impact.at
  return e.impact.distance * ease(age / .055) * (1 - ease((age - .055) / .16))
}
// Consume the pause in real time. No simulation time, attack cooldowns or
// hazards pass during it. A low-refresh frame can span both sides of a hit.
const emergenceTiming = { crack: .23, burst: .53, impact: 1.17, end: 1.82 }
function emerging() {
  return B.emergence && B.emergence.age < B.emergence.duration
}
function advancePlay(seconds, x, y, reduced = false) {
  if (emerging()) {
    const opening = B.emergence
    const rate = reduced ? 3 : 1
    const spent = Math.min(seconds, (opening.duration - opening.age) / rate)
    const before = opening.age
    opening.age = Math.min(opening.duration, before + spent * rate)
    if (before < emergenceTiming.crack && opening.age >= emergenceTiming.crack) sound('snap')
    if (before < emergenceTiming.burst && opening.age >= emergenceTiming.burst) sound('rise')
    if (before < emergenceTiming.impact && opening.age >= emergenceTiming.impact) sound('hit')
    if (opening.age >= opening.duration) {
      B.p.x = opening.x + 61
      wave()
    }
    seconds -= spent
  }
  while (seconds > 1e-8 && mode === 'play') {
    if (reduced) B.hold = 0
    if (B.hold > 0) {
      const held = Math.min(seconds, B.hold)
      B.hold -= held
      seconds -= held
    } else {
      const h = Math.min(1 / 60, seconds)
      stepBoard(h, x, y)
      seconds -= h
    }
  }
}
function nearest(p, range = 999, omit = []) {
  let winner = null
  for (let e of B.en) {
    if (e.hp <= 0 || e.wind > 0 || omit.includes(e)) continue
    let d = dist(e, p) - e.r
    if (d < range) {
      winner = e
      range = d
    }
  }
  return winner
}
function wound(e, d) {
  if (!e || e.hp <= 0 || e.wind > 0 || !Number.isFinite(d)) return
  e.hp -= d * (1 + (e.boss ? 0.2 * count(15) : 0) + (e.big ? 0.25 * count(61) : 0))
  e.flash = 0.105
  if (B.time > B.hitAt) {
    B.hitAt = B.time + 0.15
    sound('hit')
  }
}
function area(p, r, d, state = -1) {
  for (let e of B.en)
    if (e.hp > 0 && dist(p, e) < r + e.r) {
      wound(e, d)
      if (state >= 0) status(e, state, d)
    }
}
function place(p, a, d) {
  p.x += Math.cos(a) * d
  p.y += Math.sin(a) * d
}
// Resolve the hit immediately, retaining a short visual follow-through.
function pushWeight(p) {
  return p.push ? clamp(1 - (B.time - p.push.at) / .115, 0, 1) ** 2 : 0
}
function knockback(p, direction, distance) {
  const residual = pushWeight(p)
  const x = p.x + (residual ? residual * p.push.x : 0)
  const y = p.y + (residual ? residual * p.push.y : 0)
  place(p, direction, distance)
  if (p === B.p && family(3) !== 9) obstacles(p, 12)
  constrain(p)
  p.push = { x: x - p.x, y: y - p.y, at: B.time }
}
function trap(p, id, state, time, r, d) {
  if (B.traps.length < 96) B.traps.push({ x: p.x, y: p.y, id, state, time, r, d, tick: 0 })
}
function react(e, i, d) {
  if (e.cool[i] > B.time) return
  e.cool[i] = B.time + 0.5
  log('reactions', i)
  sound('r' + i)
  fx(e, 28 + i, 76, 0.78, reactions[i][0])
  if (i === 0 || i === 2) {
    e.st[1] = 0
    e.immune[1] = 2
    wound(e, i ? 8 + 0.7 * d : 10 + d)
  }
  if (i === 1) {
    if (--e.stacks[3] <= 0) e.st[3] = 0
    area(e, 78, 5 + 0.6 * d)
  }
  if (i === 2) for (let j = 0; j < 4; j++) shot(e, (tau * j) / 4, 6, 13, -1, [e])
  if (i === 3) wound(e, 5 + 0.3 * d)
  if (i === 4) e.plague = 2
  if (i === 7) e.st[5] += 1
}
function status(e, i, d, strong = false) {
  if (!e || e.wind > 0 || e.immune[i] > 0) return
  let s = e.st
  if (i === 8) {
    if (s[1] > 0) react(e, 2, d)
    return
  }
  if (!s[i]) {
    sound('state')
    fx(e, [1, 14, 22, 18, 11, 23, 16, 21][i], 34)
  }
  log('status', i)
  let dur = [2, 1.5, 3, 4, 1.5, 2, 0.15, 2][i] * (1 + 0.15 * count(8))
  if (e.big && [1, 4, 5, 7].includes(i)) dur *= e.boss ? 0.38 + 0.04 * (e.art % 4) : 0.75
  if (i === 0) {
    e.cold = strong ? 0.6 : 0.4
    if (strong) dur *= 1.5
    if (++e.chill >= (strong ? 2 : 3)) {
      e.chill = 0
      status(e, 1, d)
    }
  }
  if (i === 2 || i === 3) {
    e.stacks[i] = Math.min(i === 2 ? 3 : 5, (e.stacks[i] || 0) + 1)
    e.dot[i] = Math.max(d, e.dot[i] || 0)
  }
  if (i === 5 && !s[5] && count(36)) area(e, 95, Math.max(8, d) * count(36))
  if (i === 6) {
    if (s[4]) react(e, 3, d)
    if (s[5]) react(e, 7, d)
    knockback(e, angle(B.p, e), 43 * (s[5] ? 1.5 : 1) * (1 + 0.2 * count(7)) * (e.big ? 0.32 : 1))
  }
  s[i] = Math.max(s[i], dur)
  if (s[1] && s[2]) react(e, 0, d)
  if (s[3] && s[2]) react(e, 1, d)
  if (s[5] && s[3]) react(e, 4, d)
  if (s[0] && s[3]) react(e, 5, d)
  if (s[4] && s[2]) react(e, 6, d)
}
function tickStatus(e, h) {
  for (let i = 0; i < 8; i++) {
    e.immune[i] = Math.max(0, e.immune[i] - h)
    if (!e.st[i]) continue
    if (i === 2 || i === 3)
      wound(
        e,
        h *
          e.dot[i] *
          e.stacks[i] *
          (1 + 0.2 * count(12)) *
          (i === 2 ? 0.2 * (1 + 0.4 * count(35)) * (e.st[4] ? 1.5 : 1) : 0.15 * (e.st[0] ? 1.3 : 1)),
      )
    e.st[i] = Math.max(0, e.st[i] - h)
    if (!e.st[i]) {
      e.stacks[i] = e.dot[i] = 0
      if (!i) e.chill = 0
      if (i === 1 || i === 5) e.immune[i] = i === 1 ? 2 : 1
    }
  }
  if (e.plague > 0) {
    e.plague -= h
    if (B.time >= e.path) {
      e.path = B.time + 0.5
      trap(e, 18, 3, 2, 32, 2)
    }
  }
}
function hit(e, d, k, f, a) {
  if (e.wind > 0 || e.hp <= 0) return
  let at = (i) => (k >= 0 ? bolt(k, i) : 0)
  d *=
    1 +
    (e.st[0] ? 0.2 * count(32) : 0) +
    (e.st[4] ? 0.3 * count(37) : 0) +
    0.1 * count(38) * e.st.filter(Boolean).length
  wound(e, d)
  const kind = k === -1 && f === -1 ? B.tongue?.type : ''
  const heavy = d >= 22 || kind === 'bite' || [4, 5, 8].includes(f) || (e.big && e.hp <= 0)
  e.impact = { at: B.time, a, distance: (heavy ? 12 : 7) * (e.big ? .52 : 1) }
  accent(a, heavy)
  fx(e, 25, heavy ? 54 : 42, .23, '', a, kind)
  if (f === 1 || at(65) || at(75)) status(e, 0, d, f === 1 && !!at(65))
  if (f === 7 || at(66) || rng() < 0.15 * count(31)) status(e, 3, d)
  if (at(67) || rng() < 0.15 * count(30)) status(e, 2, d)
  if (f === 11) status(e, 4, d)
  if (at(72)) status(e, 5, d)
  if ([4, 8, 10].includes(f) || at(68)) status(e, 6, d)
  if ([4, 5, 8].includes(f)) status(e, 8, d)
  if (at(71)) knockback(e, angle(e, B.p), 46)
  if (at(74)) {
    wound(e, 7 * at(74))
    fx(e, 20)
  }
  if (at(76)) heal(0.55 * at(76))
  if (at(79)) {
    area(e, 52, d * 0.35 * at(79))
    fx(e, 12, 86)
  }
  if (rng() < 0.15 * count(21) || ([4, 7, 8, 10].includes(f) && at(81)))
    wound(nearest(e, 145, [e]), d * 0.75)
}
function take(d, e, ranged = false, hazard = false) {
  let p = B.p,
    b = family(0)
  if (p.inv > 0 || B.dead || R.clear) return
  if (B.shield > 0) {
    B.shield--
    p.inv = 0.7
    fx(p, 14, 85, .34, '', 0, 'block')
    return
  }
  if (rng() < Math.min(0.65, (b === 9 ? 0.15 : 0) + 0.1 * bolt(0, 73))) {
    p.inv = 0.4
    return
  }
  let reduce =
    (b === 2 ? 0.2 : 0) +
    (b === 4 && p.walk ? 0.25 : 0) +
    0.05 * count(5) +
    0.15 * bolt(0, 85) +
    (ranged ? 0.2 * count(16) : 0) +
    (hazard ? 0.3 * count(50) : 0) +
    (R.hp <= stats().max * 0.2 ? 0.25 * count(46) : 0)
  R.hp -= d * (1 - Math.min(0.8, reduce))
  p.inv = 0.7
  sound('hurt')
  accent(e ? angle(e, p) : 0, d >= 6)
  fx(p, 25, 54, .32, '', e ? angle(e, p) : 0, 'hurt')
  if (e && family(3) !== 2) knockback(p, angle(e, p), 16)
  if (e && e.art % 5 === 1 && family(3) !== 0) p.slow = 1.6
  if (ranged) wound(e, 15 * count(43))
  if (count(44) || bolt(0, 69)) area(p, 93, 16 * (count(44) + bolt(0, 69)))
  if (count(42)) B.ravens = Math.min(6, B.ravens + count(42))
  if (R.hp <= 0) {
    if (count(47)) {
      R.items.splice(R.items.indexOf(47), 1)
      R.hp = stats().max * 0.3
      fx(p, 24)
    } else die()
  }
}
function kills() {
  for (let e of B.en)
    if (e.hp <= 0 && !e.gone) {
      e.gone = true
      e.fellAt = B.time
      B.fallen.push(e)
      M.kills++
      sound('kill')
      const direction = e.impact?.a ?? angle(B.p, e)
      if (e.boss) accent(direction, true)
      fx(e, 25, e.boss ? 172 : e.big ? 119 : 72, e.big ? .84 : .65, '', direction, 'fall')
      // Carry fractional bonuses as hundredths between kills and rooms.
      const base = e.boss ? int(40, 60) : e.big ? int(15, 25) : e.kind === 4 ? int(3, 5) : int(1, 2)
      const bonus = (R.coinFraction || 0) + base * (15 * count(9) + 30 * count(62))
      const coins = base + Math.floor(bonus / 100)
      R.coinFraction = bonus % 100
      R.coins += coins
      B.coinGain = (B.coinUntil > B.time ? B.coinGain : 0) + coins
      B.coinUntil = B.time + 0.85
      sound('coin')
      if (rng() < 0.035 + (family(0) === 0 ? 0.08 : 0) + 0.03 * count(14))
        B.loot.push({ x: e.x + 12, y: e.y })
      if (rng() < 0.03 * count(40) + 0.2 * bolt(0, 87)) heal(2)
      if (rng() < 0.2 * count(26)) {
        area(e, 76, 18)
        fx(e, 12, 114)
      }
      if (e.st[1] && count(33)) {
        fx(e, 14, 110)
        area(e, 88, 9 * count(33), 0)
      }
      if (e.st[3] && count(34)) trap(e, 18, 3, 4, 46, count(34) * 3)
      if (count(39))
        for (let a of B.en)
          if (a !== e && a.hp > 0 && dist(e, a) < 100 * count(39))
            e.st.forEach((v, i) => {
              if (v && i !== 6) status(a, i, 8)
            })
    }
  B.en = B.en.filter((e) => !e.gone)
}
