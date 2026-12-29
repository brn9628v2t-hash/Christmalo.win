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
  const winter = (id, x, y, size, side) => placeArt(id, x, y, size, side, 'winter')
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
        if (side < 0) winter(2, far, rear + 104, 210, 1)
        else placeArt(4, far, rear + 104, 211, -side)
        winter(0, far - side * 151, rear - 4, 149, -side)
        placeArt(5, far + side * 101, rear + 89, 191, side)
        placeArt(6, far + side * 84, rear + 127, 87, -side)
        if (side > 0) placeArt(7, far - side * 55, rear + 54, 87, side)
        else lamp(2, far - side * 91, rear - 6, 117, side)
        winter(5, far + side * 27, bottom + 105, 158, side)
        winter(6, far - side * 52, bottom + 108, 109, side)
      } else {
        placeArt([7, 5, 14, 13, 14, 15][R.s], edge + side * 21, top + 43, 144, side)
        placeArt([0, 12, 13, 13, 14, 6][R.s], edge + side * 20, bottom + 72, 143, side)
      }
      for (const sign of [-1, 1]) {
        const n = sign < 0 ? top + 104 : bottom - 70
        placeArt([6, 6, 14, 13, 14, 15][R.s], edge + side * 32, n, 107, side)
      }
      if (R.s !== 3) {
        const near = Math.min((right - left) * .47, 532)
        const branch = winter(4, 480 + side * near, bottom + 155, 267, -side)
        branch.foreground = true
      }
    }
    if (indoors || R.s === 3 || R.type === 9) {
      const lampX = edge - side * 41
      const chain = winter(7, lampX, top + 67, 139, -side)
      chain.light = { x: lampX + side * 10, y: chain.y - 53, strength: .94 }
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
    else {
      const candles = winter(3, o.x + flip * 32, y + 4, 36, flip)
      candles.light = { x: candles.x, y: candles.y - 25, strength: .62 }
    }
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
  const t = B.time + x * .17
  return .94 + .066 * Math.sin(t * 4.1) + .04 * Math.sin(t * 8.3 + Math.sin(t * 2)) + .024 * Math.sin(t * 15.7)
}
// Cache a single ink silhouette per atlas cell. Projection changes with
// the nearby lamps, so only the unprojected sprite is cached.
const shadowTiles = new Map()
function castShadow(name, id, x, y, size, lights, air = 0, sack = false) {
  let dx = 0, dy = 0, total = 0
  for (const p of lights) {
    const u = x - p.light.x, v = y - p.y
    const d = Math.hypot(u, v)
    if (d > 310 || d < 2) continue
    const weight = (1 - ease(d / 310)) * p.light.strength * flicker(p.x)
    dx += u * weight / (d + 24)
    dy += v * weight / (d + 24)
    total += weight
  }
  if (total < .04) return
  const key = artCell(name, id, sack).join("/")
  if (!shadowTiles.has(key)) {
    const art = tile(name, id, sack)
    if (!art) return
    const buffer = document.createElement('canvas')
    buffer.width = art[3]
    buffer.height = art[4]
    const pen = buffer.getContext('2d')
    pen.drawImage(...art, 0, 0, art[3], art[4])
    pen.globalCompositeOperation = 'source-in'
    pen.fillStyle = '#0a061b'
    pen.fillRect(0, 0, art[3], art[4])
    shadowTiles.set(key, buffer)
  }
  const sprite = shadowTiles.get(key)
  const strength = Math.min(1, total)
  const k = .86 / Math.max(.7, total)
  const scale = size / Math.max(sprite.width, sprite.height)
  const width = sprite.width * scale, height = sprite.height * scale
  c.save()
  c.globalAlpha *= .41 * strength * (1 - .38 * air)
  c.translate(x + dx * air * 19, y + dy * air * 15)
  c.transform(.87, 0, -dx * k, -.14 - dy * k * .69, 0, 0)
  c.drawImage(sprite, -width / 2, -height, width, height)
  c.restore()
}
function floorLights() {
  const props = roomSetting(), lights = props.filter(p => p.light)
  for (const p of lights) {
    const strength = p.light.strength
    glow(p.light.x, p.y, 177 * strength, .48 * flicker(p.x), .62)
  }
  for (const o of props) if (o.obstacle) {
    castShadow(o.sheet, o.id, o.x, o.y, o.size, lights)
    soft(o, 39)
  }
  for (const e of B.en) if (e.wind <= .05) {
    castShadow('foes', e.art, e.x, e.y + e.r, enemySize(e), lights,
      ['skull', 'wing', 'float'].includes(monsterRig[e.art][0]) ? .48 : 0, e.sack)
  }
  const bob = bouncePose(B.hop, B.landing).hop
  if (!emerging()) castShadow('heads', 0, B.p.x, B.p.y + 23, headOnly() ? 102 : 87, lights, bob)
}

// Low mist stays behind combat cues. Leaves and flakes occupy two depth
// planes and use travel time only; pausing freezes the weather as well.
function groundMist() {
  if (R.type >= 2 && R.type <= 5 || R.s === 3) return
  const t = B.time
  const bounds = roomBounds()
  const width = bounds.right - bounds.left
  c.save()
  c.globalCompositeOperation = 'screen'
  for (let i = 0; i < 9; i++) {
    const u = (t * (.008 + (i % 4) * .003) + i * .382) % 1
    const x = bounds.left - 145 + u * (width + 290)
    const y = (i % 2 ? bounds.bottom : bounds.top) + (i % 2 ? -1 : 1) * (i % 5) * 30
    c.globalAlpha = .095 * Math.sin(Math.PI * u)
    stamp(c, 'strikes', marks.smoke, x, y + 13 * Math.sin(t * .7 + i), 351, 65, -.11, true)
  }
  c.restore()
}
function wind(view) {
  if (R.type >= 2 && R.type <= 5 || R.s === 3) return
  const t = B.time, snowy = R.s === 0 || R.s === 2 || R.s === 4
  const count = snowy ? 52 : 13
  const windX = (view.x + view.w * .5 - 480) * screenWidth / view.w
  const windY = (view.y + view.h * .55 - 292) * 540 / view.h
  c.save()
  c.fillStyle = '#fff4d9'
  for (let i = 0; i < count; i++) {
    const leaf = !snowy || (R.s === 0 && i % 13 === 0)
    const depth = .52 + (i % 5) * .19
    const drift = Math.sin(t * .85 + i)
    const x = ((i * 233 + t * 23 + 45 * drift - windX) * depth + 8 * screenWidth) % (screenWidth + 40) - 20
    const y = ((i * 157 + t * 42 - windY) * depth + 5800) % 580 - 20
    c.globalAlpha = (.19 + .17 * depth) * ease(Math.hypot(x - screenWidth / 2, y - 270) / 224)
    if (leaf) {
      const size = 17 * depth
      stamp(c, 'winter', 8 + i % 2, x, y, size, size * (.2 + .8 * Math.abs(drift)), t * 1.6 + i, true)
    } else c.fillRect(Math.round(x), Math.round(y), 1 + (i % 2), 1 + (i % 2))
  }
  c.restore()
}
function drawSetting(prop, view) {
  const { id, flip, sheet, size, light } = prop
  let { x, y } = prop
  if (prop.foreground && view) {
    x -= (view.x + view.w / 2 - 480) * .13
    y -= (view.y + view.h * .55 - 292) * .082
  }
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
  if (prop.foreground) c.rotate(.018 * Math.sin(B.time * 1.6 + flip))
  c.imageSmoothingEnabled = true
  c.drawImage(...a, -w / 2, -h, w, h)
  if (light) {
    const pulse = light.strength * flicker(x)
    glow((light.x - x) * flip, light.y - y, 68 * pulse, .76 * pulse)
    const flame = light.strength < .7 ? 6 : 9
    mark(marks.star, (light.x - x) * flip, light.y - y, flame * pulse, .08, .66)
  }
  c.restore()
}
function drawSceneDepth(view) {
  const layer = [{ x: B.p.x, foot: B.p.y + 23, render: drawSanta }]
  for (const prop of roomSetting()) {
    layer.push({ x: prop.x, foot: prop.y, render: () => drawSetting(prop, view) })
  }
  for (const group of [B.fallen, B.en]) for (const e of group) {
    layer.push({ x: e.x, foot: e.y + e.r, render: () => monster(e) })
  }
  layer.sort((a, b) => a.foot - b.foot)
  const sx = cv.width / view.w, sy = cv.height / view.h
  for (const item of layer) {
    // Snap the contact point once. Joint rotations and the arc of a jump
    // still use the continuous pose instead of rounding individual limbs.
    const x = (item.x - view.x) * sx, y = (item.foot - view.y) * sy
    c.save()
    c.translate((Math.round(x) - x) / sx, (Math.round(y) - y) / sy)
    upright(item.foot, item.render)
    c.restore()
  }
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
