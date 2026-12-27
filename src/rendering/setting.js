// The pavement is painted in oblique projection. World coordinates track
// contact with that floor, not the top of a sprite or the height of a jump.
const roomScenery = new WeakMap()
// Verticals stay at sprite scale while depth along the floor is foreshortened.
// Every pivot is the point of ground contact, including when Santa bounces.
function upright(foot, render) {
  c.save()
  c.translate(0, foot)
  c.scale(1, 1 / groundScale)
  c.translate(0, -foot)
  render()
  c.restore()
}
function roomSetting() {
  if (roomScenery.has(B)) return roomScenery.get(B)
  const bounds = roomBounds()
  const props = []
  const placeArt = (id, x, y, size, flip = 1, sheet = 'props') => {
    const prop = { id, x, y, size, flip, sheet }
    props.push(prop)
    return prop
  }
  function lamp(id, x, y, size, flip) {
    const p = placeArt(id, x, y, size, flip)
    p.light = {
      x: x + flip * size * (id === 2 ? -.11 : id === 3 ? .135 : 0),
      y: y - size * (id === 2 ? .43 : id === 3 ? .60 : .42),
      strength: id === 11 ? .72 : 1,
    }
  }
  // Scenery beyond the boundary and at the mouths of the exits is purely
  // visual. Only the central footprints in B.obs can obstruct movement.
  for (const gate of B.route.exits) {
    const { dx, dy } = cardinal[gate.dir]
    for (const side of [-1, 1]) {
      // Side posts must clear the destination symbol after projection.
      const x = gate.x + (dx ? 66 * dx : side * 80)
      const y = gate.y + (dy ? 14 + side * 6 : side * 76 + 12)
      lamp(R.s === 0 || R.s === 4 ? 2 : 3, x, y, 119, dy ? side : -dx)
    }
  }
  const indoors = R.type >= 2 && R.type < 6
  const { left, right, top, bottom } = bounds
  for (const side of [-1, 1]) {
    const edge = side < 0 ? left : right
    if (!indoors) {
      if (!R.s && R.type !== 9) {
        const reach = Math.min(454, (right - left) * .38)
        const rise = Math.min(264, (bottom - top) * .38)
        // Walls recede along the same diagonal as the flagstones. Keep
        // each pair of corners open toward its neighbouring gate.
        const far = 480 + side * reach
        const rear = 292 - rise
        placeArt(4, far, rear + 104, 211, -side)
        placeArt(5, far + side * 101, rear + 89, 191, side)
        placeArt(6, far + side * 84, rear + 127, 87, -side)
        if (side > 0) placeArt(7, far - side * 55, rear + 54, 87, side)
        else lamp(2, far - side * 91, rear - 6, 117, side)
        placeArt(side < 0 ? 7 : 0, far + side * 27, bottom + 95, 164, side)
        placeArt(6, far - side * 52, bottom + 106, 128, side)
        placeArt(5, edge + side * 40, bottom + 125, 255, -side)
      } else {
        placeArt([7, 5, 14, 13, 14, 15][R.s], edge + side * 21, top + 43, 144, side)
        placeArt([0, 12, 13, 13, 14, 6][R.s], edge + side * 20, bottom + 72, 143, side)
      }
      for (const sign of [-1, 1]) {
        const n = sign < 0 ? top + 104 : bottom - 70
        placeArt([6, 6, 14, 13, 14, 15][R.s], edge + side * 32, n, 107, side)
      }
    }
    lamp(3, edge + side * 28, 292 + side * 166, 134, -side)
    if (indoors || R.s || R.type === 9)
      lamp(indoors ? 11 : 3, 480 + side * 260, top + 24, indoors ? 51 : 130, side)
  }
  // Each light on the playable ground shares a footprint with a random
  // obstacle. It stays attached after a save/load and casts no extra collider.
  for (const [i, o] of B.obs.entries()) {
    const flip = o.x < 480 ? 1 : -1
    const y = o.y + 21
    const sprite = [0, 12, 2, 3, 14, 5, 1, 7, 13, 9, 10, 15][o.id]
    const sheet = [2, 3, 9, 10].includes(o.id) ? 'objects' : 'props'
    if (i % 2 === 0) lamp(3, o.x - flip * 25, y - 14, 135, flip)
    else if (i === 1) lamp(11, o.x + flip * 30, y + 3, 37, flip)
    const piece = placeArt(sprite, o.x, y, i % 2 ? 89 : 86, flip, sheet)
    piece.obstacle = true
  }
  roomScenery.set(B, props)
  return props
}

// Use concentric bands of colour on a small reusable light texture.
// The bright glass and its pool on the floor live on separate layers.
let firelight
function glow(x, y, radius, intensity, aspect = 1) {
  if (!firelight) {
    firelight = document.createElement('canvas')
    firelight.width = firelight.height = 64
    const pen = firelight.getContext('2d')
    const ramp = pen.createRadialGradient(32, 32, 0, 32, 32, 32)
    for (const [stop, colour] of [[0, '#ffe180'], [.12, '#ffb635bb'],
      [.28, '#ed752d73'], [.56, '#df642f35'], [1, '#dc421400']])
      ramp.addColorStop(stop, colour)
    pen.fillStyle = ramp
    pen.fillRect(0, 0, 64, 64)
  }
  c.save()
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha *= intensity
  c.drawImage(firelight, x - radius, y - radius * aspect, 2 * radius, 2 * radius * aspect)
  c.restore()
}
function flicker(x) {
  return .93 + .045 * Math.sin(x + B.time * 4.1) + .025 * Math.sin(x - B.time * 8.3)
}
function drawSetting(prop) {
  const { x, y, id, flip, sheet, size, light } = prop
  const a = tile(sheet, id)
  if (!a) return
  const h = size * a[4] / Math.max(a[3], a[4])
  const w = size * a[3] / Math.max(a[3], a[4])
  // Fade foreground art around actors and around rewards, including their
  // price. Ease back over a short distance after crossing the prop's base.
  const top = y - h / groundScale
  function gap(point, base) {
    return Math.max(Math.abs(point.x - x) - w * .5, top - base, (base - y) * 3)
  }
  let clearance = gap(B.p, B.p.y + 23)
  for (const e of B.en) clearance = Math.min(clearance, gap(e, e.y + e.r))
  for (const d of R.drops) {
    const bottom = d.y + (d.cost ? 54 : 34) / groundScale
    clearance = Math.min(clearance, Math.max(Math.abs(d.x - x) - w * .5, top - bottom, d.y - y))
  }
  c.save()
  c.globalAlpha *= .24 + .76 * ease(clearance / 46)
  c.translate(x, y)
  c.scale(flip, 1)
  c.drawImage(...a, -w / 2, -h, w, h)
  if (light) {
    const pulse = light.strength * flicker(x)
    glow((light.x - x) * flip, light.y - y, 68 * pulse, .76 * pulse)
  }
  c.restore()
}
function drawSceneDepth() {
  const layer = [{ foot: B.p.y + 23, render: drawSanta }]
  for (const prop of roomSetting()) {
    layer.push({ foot: prop.y, render: () => drawSetting(prop) })
  }
  for (const group of [B.fallen, B.en]) for (const e of group) {
    layer.push({ foot: e.y + e.r, render: () => monster(e) })
  }
  layer.sort((a, b) => a.foot - b.foot)
  for (const item of layer) upright(item.foot, item.render)
}
function darkenCorners() {
  c.save()
  c.translate(screenWidth / 2, 270)
  c.scale(screenWidth / 2, 270)
  const vignette = c.createRadialGradient(0, 0, .36, 0, 0, 1.41)
  vignette.addColorStop(0, '#0d071d00')
  vignette.addColorStop(.46, '#1007210e')
  vignette.addColorStop(.75, '#0b071e68')
  vignette.addColorStop(1, '#080518dc')
  c.fillStyle = vignette
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}
