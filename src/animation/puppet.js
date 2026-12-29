// These are illustration cells. Combat IDs and the bestiary retain their own order.
const inkFoes = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 33,
  12, 13, 14, 15, 16, null, 17, 18, 19, 20, 21, null,
  22, 23, 24, 25, 26, null, 27, 28, 29, 6, null, null,
  30, 31, 32, 7, 14, 16, 17, 18, 34, 35, null,
]
const inkScenery = {
  props: ['ink-landmarks', { 11: 9, 12: 0, 13: 1, 14: 2, 15: 3 }],
  objects: ['ink-landmarks', { 2: 4, 3: 5, 9: 6, 10: 7, 16: 8 }],
}
const inkCombatSheets = new Set(['strikes', 'fx', 'reactions', 'ui', 'runes'])
const inkRemains = [9, 12, 13, 14, 11, 15]
const newInkFoes = [17, 23, 29, 33, 34, 46]
function artCell(name, i, sack = false) {
  if (name === 'props' && i < 8) return ['ink-props', i]
  if (name === 'props' && i >= 8 && i <= 10) return ['ink-accent', i - 5]
  if (name === 'winter') {
    if (i < 8) return ['ink-props', i + 8]
    if (i < 10) return ['ink-landmarks', i + 2]
    return ['ink-accent', inkRemains[i - 10]]
  }
  if (name === 'traces' && i < 2) return ['ink-accent', i]
  if (inkCombatSheets.has(name)) return ['ink-' + name, i]
  const scenery = inkScenery[name]
  if (scenery?.[1][i] != null) return [scenery[0], scenery[1][i]]
  const ink = name === 'foes' ? (sack && i === 15 ? 36 : inkFoes[i]) : name === 'heads' && i === 0 ? 0 : null
  if (ink != null) return ['actors-ink', ink]
  if (name === 'foes') {
    if (i === 35) return ['ink-stag', 0]
    const newer = newInkFoes.indexOf(i)
    if (newer >= 0) return ['ink-foes', newer]
    if (i >= 36) return ['boss', i - 36]
  }
  if (name === 'part' || name === 'item') {
    const count = name === 'part' ? 12 : 25
    const prefix = name === 'item' ? 'ink-items' : 'parts'
    return [prefix + Math.floor(i / count), i % count]
  }
  return [name, i]
}
function tile(name, i, sack) {
  const [sheet, cell] = artCell(name, i, sack)
  const a = atlas[sheet], img = images[sheet]
  const data = a?.metadata[cell]
  if (!data || !img?.naturalWidth) return
  if (data.rect) return [img, ...data.rect]
  const s = a.size, b = data.box
  i = cell
  const f = (s - 6) / Math.max(b.width, b.height)
  const w = Math.round(b.width * f), h = Math.round(b.height * f)
  return [img, (i % a.cols) * s + Math.floor((s - w) / 2),
    Math.floor(i / a.cols) * s + Math.floor((s - h) / 2), w, h]
}
function stamp(c, name, i, x, y, w, h = w, rot = 0, stretch = false) {
  let a = tile(name, i)
  if (!a) return
  if (!stretch) {
    let z = Math.min(w / a[3], h / a[4])
    w = a[3] * z
    h = a[4] * z
  }
  c.save()
  c.translate(x, y)
  if (rot) c.rotate(rot)
  if (artCell(name, i)[0].startsWith('ink-')) c.imageSmoothingEnabled = true
  c.drawImage(...a, -w / 2, -h / 2, w, h)
  c.restore()
}
// Articulation is hierarchical. Every crop rotates in the local space of its parent.
function limb(c, id, side, turn, bend, wrist) {
  let a = tile('part', id)
  if (!a) return
  let [img, x, y, w, h] = a,
    m = rig[id],
    leg = id % 4 === 3
  if (leg) {
    w *= 0.5
    if (side > 0) x += w
  }
  let [W, H] = m.render,
    prev = 0,
    px = m.pivot[0]
  c.rotate(turn)
  c.translate(-W * px, -H * m.pivot[1])
  for (let i = 0; i < 3; i++) {
    let end = m.cut[i],
      over = i ? 0.038 : 0
    if (i) {
      let p = W * m.axis[i - 1]
      c.translate(p, prev * H)
      c.rotate(i === 1 ? bend : wrist)
      c.translate(-p, -prev * H)
    }
    c.drawImage(
      img,
      x,
      y + h * (prev - over),
      w,
      h * (end - prev + over),
      0,
      H * (prev - over),
      W,
      H * (end - prev + over),
    )
    prev = end
  }
}
function bouncePose(phase, landing) {
  const air = clamp((phase - .2) / .8, 0, 1)
  const contact = .18 - landing
  return {
    hop: 4 * air * (1 - air),
    squash: ease(contact / .065) * ease(landing / .115),
  }
}
// Register each cel at the nose instead of its bounding box. The raised hat
// and the spreading beard change the box, but never the attack origin.
const nosePins = [
  [.665, .485], [.69, .55], [.63, .53], [.665, .48], [.67, .49],
  [.665, .5], [.66, .49], [.65, .495], [.655, .49],
]
function santaFace(ctx, face, squash = 0, time = 0, swing = 0, lift = 0) {
  const ink = tile('actors-ink', 0)
  if (ink) return inkSantaFace(ctx, ink, face, squash, time, swing, lift)
  const bottom = 42 - 21 * squash
  const blink = face ? 0 : ease(1 - Math.abs(time % 3.85 - 2.64) / .116)
  const lag = Math.sin(time * 3.1 - .8)
  function draw(id) {
    const source = tile('heads', id)
    if (!source) return
    const [im, x, y, w, h] = source
    const [u, v] = nosePins[id]
    const width = id === 1 ? 79 : id === 2 ? 85 : 76 * w / h
    // Keep the upper face at a constant size. Only the beard below the
    // moustache gives way on impact, even during bites and eye attacks.
    const chin = id === 4 ? 18 : 10
    const split = Math.round(h * v * (1 + chin / 34))
    // Slightly offset the nose toward the facing side of the three-quarter face.
    const left = 7.6 - u * width
    if (!id) {
      // The hat folds above the ear. The landing cels already contain
      // their own fold, so articulate only the tail on the resting cel.
      const dy = (34 + chin) / split
      const fold = 11, cut = left + width * fold / w
      ctx.save()
      ctx.translate(cut, -34 + 13 * dy)
      ctx.rotate(.085 * lag + .19 * swing + .24 * lift)
      ctx.drawImage(im, x, y, fold + 1, 29, left - cut, -13 * dy,
        width * (fold + 1) / w, 29 * dy)
      ctx.restore()
      // The smiling eyelids briefly close without shifting the nose.
      const lid = blink * 2.6, span = width + left - cut
      ctx.drawImage(im, x + fold, y, w - fold, 16, cut, -34, span, 16 * dy + lid)
      ctx.drawImage(im, x + fold, y + 16, w - fold, 5, cut, -34 + 16 * dy + lid - .2,
        span, 5 * dy - lid + .4)
      ctx.drawImage(im, x + fold, y + 21, w - fold, split - 21, cut,
        -34 + 21 * dy, span, (split - 21) * dy)
    } else ctx.drawImage(im, x, y, w, split, left, -34, width, 34 + chin)
    ctx.save()
    ctx.translate(0, chin - .75)
    ctx.transform(1, 0, (.045 * lag - swing * .12) * (1 - squash), 1, 0, 0)
    ctx.drawImage(im, x, y + split, w, h - split, left, 0, width, bottom - chin + .75)
    ctx.restore()
  }
  if (face || !squash) return draw(face)
  const frame = squash < .42 ? 0 : 1
  const mix = frame ? ease((squash - .42) / .48) : ease(squash / .42)
  const opacity = ctx.globalAlpha
  if (mix < 1) {
    ctx.globalAlpha = opacity * (1 - mix * mix)
    draw(frame)
  }
  ctx.globalAlpha = opacity * mix
  draw(frame + 1)
  ctx.globalAlpha = opacity
}
// Coordinates are registered on the original 320 px Santa cell. The
// forehead and nose hold position while the cap tip and beard follow the hop.
const inkSantaLandmarks = {
  nose: [149, 132], mouth: [141, 163], eyes: [[122, 106], [160, 103]],
}
function inkSantaFace(ctx, [image, x, y, width, height], face, squash, time, swing, lift) {
  const [noseX, noseY] = inkSantaLandmarks.nose
  const bottom = 42 - 21 * squash
  const yHat = -15, yEyeTop = -11, yEyeBottom = -2, yBeard = 10
  const blink = face === 7 ? .82 : face === 6 ? .48 : face === 5 ? .22 :
    face ? 0 : .75 * ease(1 - Math.abs(time % 3.85 - 2.64) / .116)
  const eyeBase = yEyeTop + (yEyeBottom - yEyeTop) * (1 - blink)
  const scale = 76 / height, left = 7.6 - (noseX - x) * scale
  const w = width * scale
  const sway = (.028 * Math.sin(time * 3.1 - .8) + .064 * swing) * (1 - squash)
  const cap = .045 * Math.sin(time * 4 - .6) + .11 * swing + .19 * lift
  function band(from, to, at, end) {
    ctx.drawImage(image, x, from, width, to - from, left, at, w, end - at)
  }
  ctx.save()
  ctx.imageSmoothingEnabled = true
  ctx.save()
  ctx.transform(1, 0, cap, 1, -cap * yHat, 0)
  band(y, 85, -34, yHat + .18)
  ctx.restore()
  band(85, 91, yHat, yEyeTop + .12)
  band(91, 119, yEyeTop, eyeBase + .12)
  band(119, noseY, eyeBase, .12)
  band(noseY, 168, 0, yBeard + .14)
  ctx.save()
  ctx.transform(1, 0, sway, 1, -sway * yBeard, 0)
  band(168, y + height, yBeard, bottom)
  ctx.restore()
  ctx.restore()
}
function puppet(
  c,
  body,
  x,
  y,
  scale,
  t,
  walk = 0,
  attacks = [0, 0, 0],
  face = 0,
  breakup = 0,
  lean = 0,
) {
  const [chest, , , legs] = body, bare = chest < 0
  const mode = locomotionMode(body), crawl = mode === 'crawl'
  const active = attacks === B?.attack
  const cycle = active ? B.p.stride : t * (crawl ? 7 : 10)
  const single = crawl && (body[1] < 0 || body[2] < 0)
  const stride = cycle + (single ? .32 * Math.sin(cycle) : 0)
  const step = Math.sin(stride) * walk
  const support = single ? (body[1] < 0 ? 1 : -1) : 0
  const gait = legs >> 2
  const highStep = gait === 2 || gait === 4
  const stiff = gait === 6 || gait === 7
  const breath = Math.sin(t * 3)
  const phase = active ? B.hop : (t / .9) % 1
  const { hop, squash } = mode === 'bounce'
    ? bouncePose(phase, active ? B.landing : Math.max(0, .18 - .9 * phase))
    : { hop: 0, squash: 0 }
  const lift = Math.cos(stride) ** 2 * walk
  const haul = single ? .5 * (1 + Math.cos(stride)) * walk : lift
  const bodyLift = mode === 'walk' ? (highStep ? 3.1 : 2.2) * lift
    : crawl ? (single ? 3.4 * (walk - haul) : 2.8 * haul) : 17 * hop
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  if (legs >= 0) {
    for (const side of [-1, 1]) {
      // Flex the knee during the returning half of a step. Keep the
      // supporting ankle level while the shoulders move above the pelvis.
      const reach = step * side
      const up = Math.max(0, side * Math.cos(cycle)) ** 2 * walk
      const turn = (highStep ? .49 : .36) * reach + breakup * side
      const bend = -(stiff ? .16 : .42) * up - .09 * reach
      c.save()
      c.translate(side * (7 + breakup * 43) - 1.6 * step,
        -27 + breakup * 16 - (highStep ? 5.1 : 3.6) * up + 1.1 * reach ** 2)
      limb(c, legs, side, turn, bend, -.68 * (turn + bend))
      c.restore()
    }
  }
  const sway = single ? 2.8 * step * lean + support * 1.8 * haul : step * (crawl ? 2.6 : 1.4)
  c.translate(sway, (legs < 0 ? -4 : -22) - bodyLift)
  c.rotate(.019 * breath + (single ? support * (.08 - .17 * haul) : step * (crawl ? .105 : .048)) + lean * .065)
  if (!bare) {
    const height = 32 + .55 * breath - 4.5 * squash
    stamp(c, 'part', chest, 0, 5 - height / 2 + breakup * 17, 32 + 3 * squash, height, breakup * 2, true)
  }
  function drawArms() {
    for (const k of [1, 2]) {
      const side = k === 1 ? -1 : 1, id = body[k]
      if (id < 0) continue
      const duration = attacks['duration' + k] || .42
      const elapsed = (1 - (attacks[k] || 0)) * duration
      const aim = attacks['a' + k] ?? (side > 0 ? 0 : Math.PI)
      const target = Math.atan2(-Math.cos(aim), Math.sin(aim))
      const shoulderX = crawl ? (bare ? 11 : 13) : bare ? 12 : 13
      const shoulderY = crawl ? (bare ? -17 : -19) : bare ? -8 : -22
      // One arm plants and hauls once per cycle. Two hands alternate.
      const phase = stride + (!single && side < 0 ? Math.PI : 0)
      const reach = Math.sin(phase) * walk
      const catching = Math.max(0, Math.cos(phase)) ** 2 * walk
      let rest = side * (-.06 + .035 * breath - .21 * step)
      let elbow = side * (.1 + .14 * step), wrist = side * .09 * Math.sin(t * 3 - .45)
      if (crawl) {
        // Solve the shoulder and elbow from the desired palm position.
        // Plant at floor height through the pulling half of each cycle.
        const m = rig[id], length = m.render[1]
        const upper = length * (m.cut[0] - m.pivot[1])
        const lower = length * (.92 - m.cut[0])
        const dx = side * (bare ? 13 : 10) + (single ? 6.5 : 5) * reach * (active ? B.p.facing : 1)
        const dy = 3 - shoulderY + .26 * bodyLift - (single ? 7 : 5) * catching
        const cosine = (dx * dx + dy * dy - upper * upper - lower * lower) / (2 * upper * lower)
        elbow = side * Math.acos(clamp(cosine, -.92, .985))
        rest = -Math.atan2(dx, dy) - Math.atan2(lower * Math.sin(elbow), upper + lower * Math.cos(elbow))
        wrist = -.85 * (rest + elbow) + side * .21 * catching
      }
      rest += side * breakup * 4
      const ready = .044
      const drawBack = .24 * ease(elapsed / ready) * (1 - ease((elapsed - ready) / (armRelease - ready)))
      const release = ease((elapsed - ready) / (armRelease - ready))
      const settle = ease((duration - elapsed) / (duration - armRelease))
      const swing = release * settle
      const followThrough = ease((elapsed - armRelease) / .047) * settle * .24
      const arc = Math.atan2(Math.sin(target - rest), Math.cos(target - rest))
      const turn = rest + arc * swing + (Math.sign(arc) || side) * (followThrough - drawBack)
      c.save()
      c.translate(side * (shoulderX + breakup * 65) - (crawl ? .48 * sway : 0),
        shoulderY + breakup * 6 + (crawl ? .74 * bodyLift : 0))
      limb(
        c, id, side,
        turn,
        elbow * (1 - swing) + side * (.54 * drawBack + .24 * swing + .3 * followThrough),
        wrist * (1 - swing) - side * (.34 * swing - followThrough),
      )
      c.restore()
    }
  }
  drawArms()
  c.save()
  c.translate(lean * 1.15, (bare ? -19 : -39) - Math.sin(t * 3 - .42) * .86 - breakup * 36
    + squash * (bare ? 11 : 4) + step * .8)
  c.rotate(.032 * Math.sin(t * 3.5) - Math.sin(cycle - .46) * walk * .076 + breakup * 3)
  const direction = active ? faceDirection(B.p) : 1
  c.scale(direction * 49 / 76, 49 / 76)
  santaFace(c, active ? combatFace(face) : face, bare ? squash : 0, t,
    direction * (lean + .38 * step), mode === 'bounce' ? Math.sin(tau * phase) : .32 * step)
  c.translate(7.6, 0)
  c.scale(direction, 1)
  const transform = active && B.tongue ? c.getTransform() : null
  c.restore()
  c.restore()
  if (transform) {
    const local = c.getTransform().inverse().multiply(transform)
    drawHeadStrike(local.e, local.f, 49 * scale, Math.atan2(local.b, local.a))
  }
}
