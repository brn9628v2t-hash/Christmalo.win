// Clockwise from north. Arena and grid coordinates share the same direction index.
const cardinal = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
]
// World coordinates keep the original centre for rewards and old saves.
// Even the short axis of a combat room extends past the old 960 x 540 frame.
function rectangle(width, height) {
  return { left: 480 - width / 2, right: 480 + width / 2,
    top: 292 - height / 2, bottom: 292 + height / 2 }
}
const arenas = [rectangle(1104, 640), rectangle(1728, 584),
  rectangle(1000, 1032), rectangle(1264, 704)]
const quietRoom = rectangle(960, 540)
function roomBounds(run = R) {
  if (run.type >= 2 && run.type < 9) return quietRoom
  return arenas[run.shape] || arenas[0]
}
function roomGate(dir, run = R) {
  const b = roomBounds(run), x = (b.left + b.right) / 2, y = (b.top + b.bottom) / 2
  return [
    { x, y: b.top - 22 },
    { x: b.right + 22, y },
    { x, y: b.bottom + 22 },
    { x: b.left - 22, y },
  ][dir]
}
const routeTrees = new Map()
function routeTree(map) {
  const widths = map.slice(1).map((r) => r.length).concat(1)
  const key = widths.join(',')
  if (routeTrees.has(key)) return routeTrees.get(key)
  // Keep a turn only if every later junction still has space for all its exits.
  const visited = new Set([0])
  function expand(cell, depth) {
    if (depth === widths.length) return []
    const ways = []
    for (const [dir, { dx, dy }] of cardinal.entries()) {
      const next = cell + dx + 32 * dy
      if (visited.has(next)) continue
      visited.add(next)
      const children = expand(next, depth + 1)
      visited.delete(next)
      if (children) ways.push({ dir, children })
    }
    return ways.length >= widths[depth] ? ways : null
  }
  const tree = expand(0, 0)
  routeTrees.set(key, tree)
  return tree
}
// Local streams do not advance combat, drops, or the chapter route.
function layoutRandom(seed) {
  return function random() {
    seed = (seed + 0x6d2b79f5) >>> 0
    let v = Math.imul(seed ^ (seed >>> 15), seed | 1)
    v ^= v + Math.imul(v ^ (v >>> 7), v | 61)
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296
  }
}
function chapterSeed(run) {
  return run.routeSeed ?? (run.s * 101 + run.boss + 1)
}
function roomObstacles(run) {
  if (run.type !== 0 && run.type !== 1) return []
  const b = roomBounds(run), obs = []
  let seed = chapterSeed(run) ^ Math.imul(run.s + 1, 0x9e3779b1)
  for (const branch of run.path) seed = Math.imul(seed ^ (branch + 1), 0x01000193)
  const random = layoutRandom(seed)
  const amount = run.shape === 0 ? 2 : 4
  // Leave the gate approaches, centre reward row and both first-room
  // spawn points clear. The layout is independent of clear/reload state.
  for (let i = 0; i < 200 && obs.length < amount; i++) {
    const x = Math.round(b.left + 82 + random() * (b.right - b.left - 164))
    const y = Math.round(b.top + 76 + random() * (b.bottom - b.top - 152))
    if (Math.abs(x - 480) < 58 || Math.abs(y - 292) < 69) continue
    if (Math.hypot(x - 480, y - 324) < 135 || Math.hypot(x - 480, y - 405) < 105) continue
    if (obs.some(o => Math.hypot(o.x - x, o.y - y) < 146)) continue
    obs.push({ x, y, r: 24, id: run.s + (obs.length % 2) * 6 })
  }
  return obs
}
function chartRoute(run) {
  const random = layoutRandom(chapterSeed(run))
  let branches = routeTree(run.map)
  const trail = [{ col: 0, row: 0, type: run.map[0][0] }]
  for (let step = 0; step <= run.step; step++) {
    const options = branches.slice()
    const exits = (run.map[step + 1] || [9]).map((type, i) => {
      const { dir } = options.splice(Math.floor(random() * options.length), 1)[0]
      const { dx, dy } = cardinal[dir]
      const { x, y } = roomGate(dir, run)
      return { dir, type, i, x, y, col: trail[step].col + dx, row: trail[step].row + dy }
    })
    if (step === run.step) {
      trail[step].type = run.type
      return { trail, exits, entry: step ? (trail[step].dir + 2) % 4 : -1 }
    }
    const selected = exits[run.path[step + 1]]
    trail.push(selected)
    branches = branches.find((b) => b.dir === selected.dir).children
  }
}
function gates() {
  return B.route.exits.slice()
}

// Gate-local depth increases toward the outside of the map. The same aperture
// controls the two thorn banks, body collision and passage to the next room.
const passageTime = 0.78
const passageRadius = 38
function passageProgress() {
  if (!R.clear) return 0
  const t = clamp((B.time - B.opened) / passageTime, 0, 1)
  return t * t * (3 - 2 * t)
}
function confinePassages(p) {
  const opening = passageProgress()
  for (const g of B.route.exits) {
    const { dx, dy } = cardinal[g.dir]
    const lateral = Math.abs((p.x - g.x) * dy - (p.y - g.y) * dx)
    if (lateral >= 90) continue
    const depth = (p.x - g.x) * dx + (p.y - g.y) * dy
    // Smooth outer slopes let a player slide along a bank without catching.
    let limit = -22 + Math.max(0, lateral - 57) * 1.8
    if (opening && lateral < passageRadius * opening)
      limit += Math.min(62, (passageRadius * opening - lateral) * 6)
    if (depth > limit) {
      p.x -= (depth - limit) * dx
      p.y -= (depth - limit) * dy
    }
  }
}
function crossedPassage(g) {
  const { dx, dy } = cardinal[g.dir]
  const x = B.p.x - g.x, y = B.p.y - g.y
  return x * dx + y * dy >= -3 && Math.abs(x * dy - y * dx) <= passageRadius
}
