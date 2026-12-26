require('./engine.cjs')(() => {
  let groups = {},
    N = +(process.env.N || 10000)
  function add(k) {
    let s = (groups[k] ||= [0, 0, 0, 0, 0, 0])
    s[0]++
    s[1] += +R.clear
    s[2] += B.time
    s[3] += R.hp / stats().max
    s[4] += R.coins
    s[5] += +!!B.dead
  }
  for (let i = 0; i < N; i++) {
    init()
    let s = Math.floor(Math.random() * 6),
      policy = i % 3,
      type = i % 5 === 0 ? 9 : i % 4 === 0 ? 1 : 0
    R.seed = Math.floor(Math.random() * 4294967296)
    R.body = times(4, (k) => int(0, 11) * 4 + k)
    R.items = times(2 + s * 3, () => int(0, 64))
    if (i % 2)
      R.links = R.body.map((_, k) => [
        pick(items.filter((o) => o.id >= 65 && o.id < 95 && o.fit.includes(k))).id,
      ])
    R.hp = stats().max
    direct(s, type, s < 4 ? s * 2 + int(0, 1) : s + 4, true)
    let initialItems = [...R.items, ...R.links.flat()]
    while (!B.dead && !R.clear && B.time < 125) auto(policy)
    add('장 ' + (s + 1))
    add('전략 ' + policy)
    add('구역 ' + rooms[type])
    if (type === 9) add('보스 ' + bosses[R.boss])
    for (let k = 0; k < 4; k++) add(slots[k] + ' ' + clans[family(k)])
    add('양팔 ' + family(1) + '+' + family(2))
    for (let id of new Set(initialItems)) add('아이템 ' + items[id].name)
    for (let id of M.status) add('상태 ' + statusNames[id])
    for (let id of M.reactions) add('반응 ' + reactions[id][0])
  }
  let out = '표본,전투,승리,승률(%),평균시간(초),평균잔여체력(%),평균단추,사망,시간초과\n'
  for (let [key, [n, w, t, h, g, d]] of Object.entries(groups).sort())
    out +=
      [
        key,
        n,
        w,
        ((w / n) * 100).toFixed(1),
        (t / n).toFixed(2),
        ((h / n) * 100).toFixed(1),
        (g / n).toFixed(1),
        d,
        n - d - w,
      ].join(',') + '\n'
  process.getBuiltinModule('fs').writeFileSync('docs/simulation.csv', '\ufeff' + out)
})
