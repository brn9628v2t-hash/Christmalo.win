function tile(name, i) {
  if (name === 'part' || name === 'item') {
    let n = name === 'part' ? 12 : 25
    name += 's' + Math.floor(i / n)
    i %= n
  }
  if (name === 'foes' && i >= 36) {
    name = 'boss'
    i -= 36
  }
  const a = atlas[name],
    img = images[name]
  if (!a || !img?.naturalWidth) return
  let s = a.size,
    b = a.metadata[i]?.box
  if (!b) return
  let f = (s - 6) / Math.max(b.width, b.height),
    w = b.width * f,
    h = b.height * f
  return [img, ((i % a.cols) + 0.5) * s - w / 2, (Math.floor(i / a.cols) + 0.5) * s - h / 2, w, h]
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
  look = 1,
) {
  const [chest, , , legs] = body,
    bare = chest < 0,
    mode = locomotionMode(body),
    step = Math.sin(t * (mode === 'crawl' ? 7 : 11)) * walk,
    active = attacks === B?.attack,
    phase = active ? B.hop : (t / .9) % 1,
    flight = Math.max(0, Math.min(1, (phase - .2) / .8)),
    hop = 4 * flight * (1 - flight),
    bounce = mode === 'bounce' ? 19 * hop : mode === 'walk' ? Math.abs(step) * 2 : 0
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.translate(0, -bounce + (mode === 'crawl' ? 1.4 * Math.abs(step) : 0))
  if (legs >= 0)
    for (let side of [-1, 1]) {
      c.save()
      c.translate(side * (7 + breakup * 43), -26 + breakup * 16)
      limb(c, legs, side, side * (step * 0.4 + breakup), Math.max(0, side * step) * 0.6, -step * 0.18)
      c.restore()
    }
  c.translate(0, legs < 0 ? -4 : -22)
  c.rotate(0.04 * Math.sin(t * 3) + step * (mode === 'crawl' ? .12 : .06))
  if (!bare) stamp(c, 'part', chest, 0, -11 + breakup * 17, 32, 32, breakup * 2, true)
  function drawArms() {
    for (let k of [1, 2]) {
      const side = k === 1 ? -1 : 1,
        id = body[k]
      if (id < 0) continue
      const p = attacks[k] || 0,
        swing = p > 0.8 ? -(1 - p) * 1.35 : Math.sin(p * 3.92) * 1.24,
        aim = attacks['a' + k] ?? (side > 0 ? 0 : Math.PI),
        target = Math.atan2(-Math.cos(aim), Math.sin(aim)),
        shoulderX = mode === 'crawl' ? (bare ? 16 : 15) : bare ? 12 : 13,
        shoulderY = mode === 'crawl' ? (bare ? -26 : -24) : bare ? -8 : -22
      c.save()
      c.translate(side * (shoulderX + breakup * 65), shoulderY + breakup * 6)
      limb(
        c,
        id,
        side,
        side * (0.16 + 0.07 * Math.sin(t * 3) + breakup * 4) +
          (mode === 'crawl' ? look * (.35 - .48 * step * side) : step * .21) + target * swing,
        side * (0.1 + step * (mode === 'crawl' ? .35 : .19) + swing * 0.34),
        side * (0.12 * Math.sin(t * 3) - swing * 0.3),
      )
      c.restore()
    }
  }
  if (mode !== 'crawl') drawArms()
  c.save()
  c.translate(0, (bare ? -17 : -37) - Math.sin(t * 3) * 1.25 - breakup * 36)
  c.scale(look, 1)
  const tilt = .045 * Math.sin(t * 3.5) - step * .09 + breakup * 3
  stamp(c, 'heads', active ? combatFace(face) : face, 0, 0, 42, 42, tilt)
  const transform = active && B.tongue ? c.getTransform() : null
  c.restore()
  if (mode === 'crawl') drawArms()
  c.restore()
  if (transform) {
    const local = c.getTransform().inverse().multiply(transform)
    drawHeadStrike(local.e,local.f,42*scale,Math.atan2(local.b*look,local.a*look)+tilt*look)
  }
}
