require('./engine.cjs')(() => {
  const walk = process.argv.includes('--walk')
  const h = 1 / 60
  let traveled = 0,
    awards = 0,
    exits = 0
  function walkTo(goal, door) {
    // Select a route through the banks only once they have retracted.
    if (door) {
      for (let n = 0; n < 60 && passageProgress() < 1; n++) {
        stepBoard(h, 0, 0)
        traveled++
      }
      assert.equal(passageProgress(), 1)
    }
    // Breadth-first search for a corridor, then send only movement vectors.
    const room = B,
      bounds = roomBounds(),
      queue = [{ x: B.p.x, y: B.p.y }],
      checked = new Set()
    let target
    for (let i = 0; i < queue.length; i++) {
      const at = queue[i]
      if (dist(at, goal) < (door ? 28 : 48)) {
        target = at
        break
      }
      for (let j = 0; j < 8; j++) {
        const q = vec(at, (j * tau) / 8, j % 2 ? Math.SQRT2 * 12 : 12)
        const index = Math.round(q.x / 12) * 80 + Math.round(q.y / 12)
        if (checked.has(index)) continue
        checked.add(index)
        if (q.x < Math.max(12, bounds.left - 48) || q.y < Math.max(42, bounds.top - 48) ||
            q.x > Math.min(948, bounds.right + 48) || q.y > Math.min(528, bounds.bottom + 48)) continue
        let next = { ...q }
        constrain(next)
        if (dist(q, next) > 1) continue
        if (family(3) !== 9 && B.obs.some((o) => dist(o, q) < o.r + 14)) continue
        if (gates().some((g) => (!door || g.i !== goal.i) && dist(g, q) < 45 && dist(g, q) < dist(g, at)))
          continue
        queue.push({ ...q, prev: at })
      }
    }
    assert(
      target,
      'missing navigable route to ' +
        JSON.stringify({ goal, p: B.p, g: gates(), n: queue.length, obs: B.obs, shape: R.shape }),
    )
    let path = []
    while (target.prev) {
      path.unshift(target)
      target = target.prev
    }
    let budget = 1300
    for (let q of path) {
      while (B === room && mode === 'play' && dist(B.p, q) > 5) {
        assert(budget-- > 0, 'movement stuck')
        let a = angle(B.p, q)
        stepBoard(h, Math.cos(a), Math.sin(a))
        traveled++
      }
    }
    for (let j = 0; j < 60 && B === room && mode === 'play' && (!door ? B.near !== goal : true); j++) {
      let a = angle(B.p, goal)
      stepBoard(h, Math.cos(a), Math.sin(a))
      traveled++
    }
    if (door) {
      assert(B !== room || mode === 'memory', 'missed door')
      exits++
    } else {
      assert(B.near === goal, 'missed object ' + JSON.stringify({goal, p: B.p, near: B.near, exits: room.route, mode, step:R.step, roomChanged: room!==B}))
      awards++
    }
  }
  let records = [],
    wins = 0,
    peak = 0,
    N = Number(process.env.RUNS || (walk ? 5 : 100))
  for (let j = 0; j < N; j++) {
    if (walk) {
      M = fresh()
      R = null
      startRun()
      traveled = awards = exits = 0
    } else init()
    let record = [],
      t = 0,
      spent = 0
    for (let n = 0; n < 48; n++) {
      let s = R.s,
        step = R.step,
        room = R.type
      if (mode === 'puzzle') {
        while (!R.clear) {
          let q = R.puz
          if ([0, 1, 4].includes(s)) rune(q.seq[q.index] % (s === 4 ? 3 : 6))
          else rune(q.angles.findIndex((a) => a))
        }
      }
      if (mode === 'event') eventChoice(false)
      if (mode === 'rest') {
        heal(stats().max * 0.4)
        finishRoom()
      }
      if (mode === 'tailor') {
        for (let i = R.stash.length - 1; i >= 0; i--) {
          let it = items[R.stash[i]],
            k = [1, 2, 0, 3].find((k) => it.fit.includes(k) && family(k) >= 0 && R.links[k].length < 2)
          if (k !== undefined) {
            B.slot = k
            modify('pin', i)
          }
        }
        finishRoom()
      }
      let before = R.hp
      while (!B.dead && !R.clear && B.time < 210) auto(2, walk ? h : 0.08)
      if (B.dead || !R.clear) break
      t += B.time
      peak = Math.max(n + 1, peak)
      function score(d) {
        if (d.kind === 'part') return family(d.id % 4) < 0 ? 26 : -1
        if (d.id >= 95) return R.hp < stats().max * 0.72 ? 21 : 0
        if ([29, 22, 18, 1, 2, 21, 19, 0, 45, 60, 15, 47, 64, 55].includes(d.id)) return 22
        return 3 + items[d.id].g + (d.id < 65 ? 3 : 0)
      }
      for (let d of [...R.drops].sort((a, b) => score(b) - score(a))) {
        if (!R.drops.includes(d) || d.cost > R.coins || (d.cost && score(d) <= 0)) continue
        if (walk) walkTo(d, false)
        else {
          Object.assign(B.p, { x: d.x, y: d.y })
          B.near = d
        }
        spent += d.cost
        buy()
      }
      record.push([
        s + 1,
        step + 1,
        rooms[room],
        R.body.join('/'),
        Math.ceil(before),
        Math.ceil(R.hp),
        R.coins,
        R.items.length,
        Math.round(t),
      ])
      let choices = gates(),
        weights = [1, -3, R.stash.length ? 12 : 2, R.coins >= 70 ? 12 : 7, 6, 8, 10, 3, 0, 1]
      let gate = choices.sort((a, b) => weights[b.type] - weights[a.type])[0]
      if (walk) walkTo(gate, true)
      else {
        B.time += 1
        Object.assign(B.p, { x: gate.x, y: gate.y, walk: 1 })
        travel()
      }
      if (mode === 'memory') nextStage()
      if (mode === 'ending') {
        wins++
        break
      }
    }
    if (walk)
      console.log({
        exits,
        awards,
        walkSeconds: traveled / 60,
        combatSeconds: t,
        won: mode === 'ending',
      })
    records.push({
      exits,
      awards,
      walkSeconds: traveled / 60,
      rooms: record.length,
      spent,
      t,
      last: record.at(-1),
      won: mode === 'ending',
    })
    if (mode === 'ending' && wins === 1)
      process
        .getBuiltinModule('fs')
        .writeFileSync(walk ? 'docs/walk-complete.json' : 'docs/campaign.json', JSON.stringify(record))
  }
  process
    .getBuiltinModule('fs')
    .writeFileSync(walk ? 'docs/walk-trials.json' : 'docs/runs.json', JSON.stringify(records))
  if (walk) assert(wins > 0)
  console.log({
    N,
    wins,
    peak,
    average: records.reduce((n, r) => n + r.rooms, 0) / N,
    spend: records.reduce((n, r) => n + r.spent, 0) / N,
  })
  console.log(
    'clear seconds',
    records.filter((a) => a.won).map((a) => Math.round(a.t)),
  )
})
