require('./engine.cjs')(() => {
  const dirs = new Set()
  let completed = 0
  init()
  const newLayouts = new Set()
  for (let i = 0; i < 16; i++) {
    startRun()
    assert.equal(R.hp, 30)
    newLayouts.add(B.route.exits.map((g) => g.dir).join(','))
  }
  assert(newLayouts.size > 1, 'a new run should generate a different map layout')
  for (const type of [0, 1]) for (const shape of [0, 1, 2, 3]) {
    const count = shape === 0 ? 2 : 4
    const positions = Array.from({ length: count }, () => new Set())
    for (let seed = 0; seed < 32; seed++) {
      const run = { ...R, shape, type, routeSeed: seed }
      const b = roomBounds(run), objects = roomObstacles(run)
      assert(b.right - b.left > 960 && b.bottom - b.top > 540)
      assert.equal(objects.length, count)
      assert.deepEqual(roomObstacles({ ...run, seed: 888, clear: true }), objects)
      assert.notDeepEqual(roomObstacles({ ...run, path: [0, 0] }), objects)
      for (const [i, o] of objects.entries()) {
        positions[i].add(o.x + ',' + o.y)
        assert(o.x > b.left + 70 && o.x < b.right - 70)
        assert(o.y > b.top + 70 && o.y < b.bottom - 70)
        assert(Math.abs(o.x - 480) >= 58 && Math.abs(o.y - 292) >= 69)
        assert(dist(o, { x: 480, y: 324 }) >= 135 && dist(o, { x: 480, y: 405 }) >= 105)
        for (const other of objects.slice(0, i)) assert(dist(o, other) >= 146)
      }
    }
    assert(positions.every(set => set.size > 30), 'each obstacle must vary across runs')
  }
  const original = B.obs
  save()
  load()
  resumeRoom()
  assert.deepEqual(B.obs, original)
  const before = R.seed
  function inspect(path, parent, chosen) {
    const step = path.length - 1
    const state = { ...R, step, path, type: R.map[step][path[step]] }
    const { trail, exits, entry } = chartRoute(state)
    const cell = (g) => g.col + ',' + g.row
    const here = trail.at(-1)
    if (parent) {
      assert.equal(cell(here), cell(chosen))
      assert.equal(entry, (chosen.dir + 2) % 4)
      assert.equal(cell(trail.at(-2)), cell(parent))
    }
    assert.equal(new Set([...trail, ...exits].map(cell)).size, trail.length + exits.length)
    assert.deepEqual(exits.map((g) => g.type), R.map[step + 1] || [9])
    for (const g of exits) {
      dirs.add(g.dir)
      assert.notEqual(g.dir, entry)
      assert.equal(g.col - here.col, Math.sign(g.x - 480))
      assert.equal(g.row - here.row, Math.sign(g.y - 292))
      if (step < 7) inspect([...path, g.i], here, g)
      else completed++
    }
  }
  const first = new Set()
  for (let seed = 0; seed < 32; seed++) {
    R.routeSeed = seed
    first.add(chartRoute(R).exits.map((g) => g.dir).join())
    inspect([0])
  }
  assert.equal(dirs.size, 4)
  assert.equal(completed, 32 * 216)
  assert(first.size >= 8)
  assert.equal(R.seed, before)
  // Old review saves have no separate map seed.
  delete R.routeSeed
  R.path = [0, 1, 2]
  R.step = 2
  R.type = 7
  save()
  const route = chartRoute(R)
  load()
  assert.deepEqual(chartRoute(R), route)
  assert.deepEqual(chartRoute({ ...R, seed: 444 }), route)
  let transitions = 0
  for (const shape of [0, 1, 2, 3]) {
    for (const [dir, { dx, dy }] of cardinal.entries()) {
      init()
      R.shape = shape
      R.routeSeed = 0
      while (chartRoute(R).exits[0].dir !== dir) R.routeSeed++
      resetBoard()
      B.time = 2
      const room = B
      const door = gates()[0]
      const start = { x: door.x - 100 * dx, y: door.y - 100 * dy }
      Object.assign(B.p, start)
      for (let n = 0; n < 110; n++) move(1 / 60, dx, dy)
      const depth = () => (B.p.x - door.x) * dx + (B.p.y - door.y) * dy
      assert.equal(depth(), -22, 'solid thorn bank during battle')
      assert.equal(passageProgress(), 0)
      assert(!R.clear)
      assert.equal(R.step, 0)
      finishRoom()
      assert.equal(passageProgress(), 0)
      for (let n = 0; n < 15; n++) stepBoard(1 / 60, dx, dy)
      assert(passageProgress() > 0 && passageProgress() < 1)
      assert.equal(R.step, 0, 'not yet open')
      R.drops = [{ ...itemDrop(0, 480), choice: true }]
      for (let n = 0; n < 100; n++) stepBoard(1 / 60, dx, dy)
      assert.equal(R.step, 0, 'uncollected choice must block exit')
      assert.equal(passageProgress(), 1)
      assert(depth() > 0, 'physical opening is passable')
      const shoulder = { x: door.x + 52 * dy, y: door.y - 52 * dx }
      constrain(shoulder)
      assert(crossedPassage(door))
      assert.equal((shoulder.x - door.x) * dx + (shoulder.y - door.y) * dy, -22)
      Object.assign(B.p, start)
      R.drops = []
      for (let n = 0; n < 100 && B === room; n++) stepBoard(1 / 60, dx, dy)
      assert.equal(R.step, 1)
      assert.equal(B.route.entry, (dir + 2) % 4)
      assert.equal(Math.sign(B.p.x - 480) || 0, -dx || 0)
      assert.equal(Math.sign(B.p.y - 292) || 0, -dy || 0)
      const old = B.route
      load()
      resumeRoom()
      assert.deepEqual(B.route, old)
      transitions++
    }
  }
  const wide = roomBounds({ shape: 1 }), tall = roomBounds({ shape: 2 })
  assert((wide.right - wide.left) / (wide.bottom - wide.top) > 2.8)
  assert((tall.right - tall.left) / (tall.bottom - tall.top) < 1.5)
  for (const shape of [0, 1, 2, 3]) {
    init()
    R.shape = shape
    resetBoard()
    const b = roomBounds()
    for (const corner of [
      { x: b.left - 40, y: b.top - 40 },
      { x: b.right + 40, y: b.bottom + 40 },
    ]) {
      constrain(corner)
      assert(corner.x >= b.left && corner.x <= b.right)
      assert(corner.y >= b.top && corner.y <= b.bottom)
    }
    for (const g of gates()) assert.deepEqual({x:g.x,y:g.y}, roomGate(g.dir))
  }
  init()
  const e = B.en[0]
  e.wind = e.cd = 0
  foes(1 / 60)
  assert(e.swing > 0 && e.stride > 0)
  const frozen = [e.swing, e.stride, e.motionTime]
  e.st[1] = 2
  foes(1 / 60)
  assert.deepEqual([e.swing, e.stride, e.motionTime], frozen)
  console.log(completed, 'branch paths,', transitions, 'physical exits, reload and animation states OK')
})
