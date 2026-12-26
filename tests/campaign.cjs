require('./engine.cjs')(() => {
  let records = [],
    wins = 0,
    peak = 0,
    N = Number(process.env.RUNS || 100)
  for (let j = 0; j < N; j++) {
    init()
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
      while (!B.dead && !R.clear && B.time < 210) auto(2)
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
        Object.assign(B.p, { x: d.x, y: d.y })
        B.near = d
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
      B.time += 1
      Object.assign(B.p, { x: gate.x, y: gate.y, walk: 1 })
      travel()
      if (mode === 'memory') nextStage()
      if (mode === 'ending') {
        wins++
        break
      }
    }
    records.push({ rooms: record.length, spent, t, last: record.at(-1), won: mode === 'ending' })
    if (mode === 'ending' && wins === 1)
      process.getBuiltinModule('fs').writeFileSync('docs/campaign.json', JSON.stringify(record))
  }
  process.getBuiltinModule('fs').writeFileSync('docs/runs.json', JSON.stringify(records))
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
