const key = 'cip.etch.2'
let snapshot = null,
  validStorage = true
function fresh() {
  return {
    parts: [],
    items: [],
    foes: [],
    stories: [],
    status: [],
    reactions: [],
    runs: 0,
    kills: 0,
    wins: 0,
    level: 0,
    music: 0.55,
    sfx: 0.65,
    intro: false,
    deaths: 0,
  }
}
function valid(x) {
  const r = x?.run,
    m = x?.meta
  return (
    x?.v === 2 &&
    m &&
    ['items', 'parts', 'stories', 'foes', 'reactions', 'status'].every(
      (k) => Array.isArray(m[k]) && m[k].every(Number.isInteger),
    ) &&
    Number.isFinite(m.runs) &&
    (!r ||
      ([r.s, r.step, r.seed, r.coins, r.type].every(Number.isInteger) &&
        r.s >= 0 &&
        r.s < 6 &&
        r.step >= 0 &&
        r.step < 8 &&
        r.hp > 0 &&
        Number.isFinite(r.hp) &&
        (r.hearts === undefined ||
          (Array.isArray(r.hearts) &&
            r.hearts.every((q) => q && Number.isFinite(q.x) && Number.isFinite(q.y)))) &&
        (r.coinFraction === undefined ||
          (Number.isInteger(r.coinFraction) && r.coinFraction >= 0 && r.coinFraction < 100)) &&
        r.waves >= 1 &&
        r.waves <= 4 &&
        Number.isInteger(r.waves) &&
        Number.isInteger(r.variant) &&
        r.variant >= 0 &&
        r.variant <= 2 &&
        Number.isInteger(r.event) &&
        events[r.event] &&
        (!r.puz ||
          (Number.isInteger(r.puz.n) &&
            r.puz.n >= 3 &&
            r.puz.n <= 5 &&
            Array.isArray(r.puz.seq) &&
            r.puz.seq.length === r.puz.n &&
            Array.isArray(r.puz.angles) &&
            r.puz.angles.length === r.puz.n &&
            r.puz.angles.every((x) => Number.isInteger(x) && x >= 0 && x <= 3))) &&
        r.dice &&
        typeof r.dice === 'object' &&
        r.body?.length === 4 &&
        r.body.every((id, k) => id === -1 || (id >= 0 && id < 48 && id % 4 === k)) &&
        (r.body[1] >= 0 || r.body[2] >= 0) &&
        r.links?.length === 4 &&
        r.links.every(
          (x, k) =>
            Array.isArray(x) &&
            x.length <= 2 &&
            x.every((i) => i >= 65 && i < 95 && items[i]?.fit.includes(k) && r.body[k] >= 0),
        ) &&
        (r.routeSeed === undefined || Number.isInteger(r.routeSeed)) &&
        r.map?.length === 8 &&
        [1, 2, 3, 3, 2, 2, 3, 1].every((n, k) => r.map[k]?.length === n) &&
        r.map.every(
          (row) => Array.isArray(row) && row.length && row.every((t) => Number.isInteger(t) && rooms[t]),
        ) &&
        ['items', 'bag', 'stash', 'path', 'drops'].every((k) => Array.isArray(r[k])) &&
        r.path.length === r.step + 1 &&
        r.path.every((val, k) => Number.isInteger(val) && val >= 0 && val < r.map[k].length) &&
        r.shape >= 0 &&
        r.shape <= 3 &&
        r.type >= 0 &&
        r.type <= 9 &&
        r.boss >= 0 &&
        r.boss < 10 &&
        r.items.every((i) => Number.isInteger(i) && i >= 0 && i < 65) &&
        r.stash.every((i) => Number.isInteger(i) && i >= 65 && i < 95) &&
        r.bag.every((i) => parts[i]) &&
        r.drops.every(
          (d) =>
            d &&
            Number.isFinite(d.x) &&
            Number.isFinite(d.y) &&
            Number.isFinite(d.cost) &&
            d.cost >= 0 &&
            (d.kind === 'part' ? parts[d.id] : items[d.id]),
        )))
  )
}
function load() {
  M = fresh()
  R = null
  snapshot = null
  for (let k of [key, key + '.backup']) {
    try {
      let s = localStorage.getItem(k)
      if (!s) continue
      let x = JSON.parse(s)
      if (valid(x)) {
        M = { ...M, ...x.meta }
        R = x.run
        snapshot = R ? JSON.stringify(R) : null
        if (k !== key) tell('보조 저장본을 복원했습니다')
        return
      }
    } catch {}
  }
}
function save(checkpoint = true) {
  if (checkpoint) snapshot = R ? JSON.stringify(R) : null
  try {
    let s = JSON.stringify({ v: 2, meta: M, run: snapshot ? JSON.parse(snapshot) : null })
    if (!valid(JSON.parse(s))) throw Error('invalid')
    localStorage.setItem(key, s)
    localStorage.setItem(key + '.backup', s)
    validStorage = true
  } catch {
    validStorage = false
    tell('기기에 진행을 저장할 수 없습니다')
  }
}
function startRun() {
  let first = !M.runs
  M.runs++
  R = {
    seed: Math.floor(Math.random() * 4294967296),
    body: [-1, -1, -1, -1],
    links: [[], [], [], []],
    items: [],
    stash: [],
    bag: [],
    coins: 0,
    s: 0,
    hp: 50,
    dice: {},
    drops: [],
  }
  let pool = F.map((a, i) => (a[0] <= M.level || i === 6 ? i : -1)).filter((x) => x >= 0)
  let arm = first ? 1 : pick([1, 2]),
    other = first ? 0 : pick([0, 1, 2, 3].filter((x) => x !== arm))
  for (let k of [arm, other]) {
    R.body[k] = pick(pool) * 4 + k
    log('parts', R.body[k])
  }
  R.hp = stats().max
  stage(0)
}
function stage(s) {
  R.s = s
  M.level = Math.max(M.level, s + 1)
  R.map = [[0], [0, 1], [2, 6, 7], [3, 5, 8], [0, 1], [0, pick([6, 7, 8])], [4, 2, 1], [9]]
  R.routeSeed = R.seed
  R.path = []
  R.boss = s < 4 ? s * 2 + int(0, 1) : s + 4
  enter(0)
}
function enter(index) {
  let step = R.path.length,
    type = R.map[step][index]
  R.path.push(index)
  sound('close')
  if (type === 8) type = pick([0, 1, 3, 4, 5, 6, 7])
  Object.assign(R, {
    step,
    type,
    hearts: [],
    puz: null,
    clear: false,
    used: false,
    drops: [],
    dice: {},
    variant: int(0, 2),
    event: R.s * 5 + int(0, 4),
    waves: type === 9 ? 1 : int(2, 3) + (type === 1 ? 1 : 0),
    shop: [],
    shape: type === 9 ? 0 : int(0, 3),
  })
  for (let j = 0; j < count(63); j++) {
    let k = pick(['power', 'speed'])
    R.dice[k] = (R.dice[k] || 0) + 0.25
  }
  if (type === 3) shopStock()
  if (type === 5) {
    reward()
    R.coins += int(15, 40)
    R.clear = true
  }
  save()
  resumeRoom(true)
}
function resumeRoom(newRoom = false) {
  resetBoard()
  if (!R.clear && [0, 1, 9].includes(R.type)) {
    if (newRoom && R.s === 0 && !R.step) {
      B.assemble = 1.65
      sound('rise')
    }
    wave()
  } else if (!R.clear) specialRoom()
  music(
    R.type === 9
      ? R.s === 5
        ? 'venacha'
        : R.s === 4
          ? 'rudolf'
          : 'bossmusic'
      : [2, 4].includes(R.type)
        ? 'rest'
        : tracks[R.s],
  )
}
function passDoor(i) {
  sound('door')
  if (R.step < 7) return enter(i)
  log('stories', R.s)
  R.memory = true
  save()
  chapterEnd()
}
function chapterEnd() {
  screen(
    'memory',
    panel(
      '제 ' + (R.s + 1) + ' 장 · ' + chapters[R.s],
      '<blockquote>' +
        memories[R.s] +
        '</blockquote>' +
        btn('nextStage', R.s === 5 ? '마지막 장을 펼친다' : '다음 장'),
    ),
  )
}
function nextStage() {
  R.memory = false
  if (R.s === 5) {
    M.wins++
    R = null
    save()
    story('ending')
  } else stage(R.s + 1)
}
function die() {
  M.deaths++
  R.dead = true
  snapshot = null
  save(false)
  B.dead = 1.25
  B.shots = []
  sound('death')
  sound('break')
}
