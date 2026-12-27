// Clockwise from north. Arena and grid coordinates share the same direction index.
const cardinal = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
]
// Rooms remain rectangular. The scenery and physical edges use this one layout.
function roomBounds(run = R) {
  const shape = [0, 1, 2, 3].includes(run.shape) ? run.shape : 0
  return [
    { left: 48, right: 912, top: 84, bottom: 500 },
    { left: 42, right: 918, top: 146, bottom: 438 },
    { left: 190, right: 770, top: 84, bottom: 500 },
    { left: 90, right: 870, top: 106, bottom: 478 },
  ][shape]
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
function chartRoute(run) {
  // Use a separate stream. Opening the map or loading a save must never reroll a fight.
  let seed = run.routeSeed ?? (run.s * 101 + run.boss + 1)
  function random() {
    seed = (seed + 0x6d2b79f5) >>> 0
    let v = Math.imul(seed ^ (seed >>> 15), seed | 1)
    v ^= v + Math.imul(v ^ (v >>> 7), v | 61)
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296
  }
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
  if (p.x > 130 && p.x < 830 && p.y > 165 && p.y < 420) return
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
