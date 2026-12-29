// Values are fractions of the ink bounds returned by tile(). Neck and hip
// positions follow the actual illustrations, including the eleven large figures.
const monsterRig = [
  ['crawl', .46, .64], ['skull', .47], ['limp', .43, .7], ['wing', .37], ['float', .34], ['root', .52],
  ['spider', .28], ['root', .35], ['walk', .49, .72], ['walk', .31, .65], ['wing', .35], ['walk', .26, .67],
  ['walk', .34, .59], ['rock', .35], ['walk', .37, .66], ['walk', .25, .74], ['walk', .38, .66], ['walk', .32, .7],
  ['walk', .34, .62], ['march', .41, .62], ['march', .29, .64], ['roll', .35], ['march', .35, .65], ['march', .26, .65],
  ['beast', .44, .65], ['walk', .32, .64], ['beast', .4, .67], ['float', .29], ['walk', .28, .64], ['walk', .32, .68],
  ['walk', .4, .65], ['beast', .4, .63], ['float', .32], ['root', .48], ['float', .43], ['beast', .43, .67],
  ['walk', .38, .76], ['walk', .28, .73], ['walk', .35, .63], ['spider', .26], ['rock', .32], ['rock', .33],
  ['walk', .31, .64], ['march', .38, .72], ['beast', .5, .68], ['float', .31], ['walk', .29, .72],
]
function animateMonster(e, width, ground) {
  const a = tile('foes', e.art, e.sack)
  if (!a) return
  if (a[0] === images['actors-ink'] || a[0] === images['ink-foes'] || a[0] === images['ink-stag'])
    return animateInkMonster(e, a, width, ground)
  // A profile briefly narrows and turns through both views. The frontal
  // illustrations keep their orientation when crossing the player's axis.
  const yaw = e.yaw ?? e.facing
  const profile = [0, 1, 2, 3, 4, 9, 15, 16, 21, 24, 26, 29, 31, 35, 36, 38, 42, 44].includes(e.art)
  const native = [21, 24, 26, 31, 35].includes(e.art) ? -1 : 1
  const mix = profile ? ease((yaw + .6) / 1.2) : 1
  const breadth = profile ? .78 + .22 * yaw ** 2 : 1
  if (mix < 1) monsterPose(e, a, width, ground, yaw, -native, breadth, 1 - mix ** 2)
  if (mix > 0) monsterPose(e, a, width, ground, yaw, native, breadth, mix)
}
function monsterPose(e, a, width, ground, yaw, facing, breadth, opacity) {
  const [im, x, y, sw, sh] = a
  const scale = width / Math.max(sw, sh), w = sw * scale, h = sh * scale
  const [style, neck, hip] = monsterRig[e.art]
  const bird = style === 'wing', ghost = style === 'float', spider = style === 'spider'
  const beast = style === 'beast', march = style === 'march'
  const root = style === 'root', skull = style === 'skull', limp = style === 'limp'
  const beat = e.motionTime * (e.big ? 2.55 : 3.55) * (.91 + (e.art % 7) * .03) + e.seq
  const breath = Math.sin(beat)
  const phase = e.stride * (root ? .76 : beast ? 1.21 : 1) + e.seq
  const cycle = limp ? phase + .46 * Math.sin(phase) : phase
  const stride = Math.sin(cycle), pace = e.pace
  const swing = (march ? 1.2 - .2 * stride ** 2 : 1) * stride * pace
  const weight = stride * stride * pace
  // The attack starts in the same pose where anticipation left off.
  const elapsed = .36 - e.swing
  const prep = e.swing > 0 ? 1 - ease(elapsed / .105) : e.st[5] ? 0 : ease(1 - e.cd / .55)
  const strike = ease(elapsed / .115) * ease(e.swing / .245)
  const rush = e.rush || 0, flinch = e.recoil || 0
  const tilt = prep * .105 - strike * .16 + flinch * .16 - rush * .14
  const flap = Math.sin(e.motionTime * (e.art === 10 ? 14 : 10) + e.seq)
  const float = bird ? 12 + 3 * breath - 2.4 * flap : ghost ? 10 + 6 * breath :
    skull ? 13 + 5 * breath + 3 * Math.sin(beat * 1.63) + 6 * prep - 7 * strike : 0
  const lean = tilt * yaw * facing
  const bob = hip ? h * weight * (beast ? .051 : march ? .04 : .031) : 0
  const fall = e.gone ? ease((B.time - e.fellAt) / .26) : 0
  c.save()
  c.translate(e.x, ground - float + fall * float)
  c.scale(facing * breadth, 1 - .33 * fall)
  c.rotate(fall * .32 * yaw)
  c.globalAlpha *= (1 - .22 * flinch) * opacity
  // Rotate around the joints of each illustration, with narrow overlaps.
  function piece(l, t, r, b, px, py, rotation, rise = 0) {
    c.save()
    c.translate((px - .5) * w, (py - 1) * h - rise)
    c.rotate(rotation)
    c.drawImage(im, x + l * sw, y + t * sh, (r-l)*sw, (b-t)*sh,
      (l-px)*w, (t-py)*h, (r-l)*w, (b-t)*h)
    c.restore()
  }
  if (style === 'crawl' || root) {
    // Alternate planted claws/roots. The top follows a fraction of a
    // stride later, so the fingers reach before the skull comes forward.
    const split = root ? .71 : hip
    for (const side of [-1, 1]) {
      const bend = side * swing * (root ? .18 : .31)
      const lift = Math.max(0, side * Math.cos(cycle)) ** 2 * pace
      piece(side < 0 ? 0 : .49, split - .045, side < 0 ? .51 : 1, 1,
        .5 + side * .16, split, bend, h * lift * (root ? .083 : .117))
    }
    const roll = Math.sin(cycle - .45) * pace
    const heave = h * (.026 * breath + .03 * weight - .043 * prep + .04 * strike)
    c.translate(.028 * w * roll, 0)
    piece(0, neck - .028, 1, split + .05, .5, split, lean + .06 * roll, heave * .41)
    piece(0, 0, 1, neck + .036, .5, neck,
      lean * 1.1 + .061 * Math.sin(beat - .57) + .08 * Math.sin(cycle - .83) * pace, heave)
  } else if (skull) {
    // Tip the antlers back during anticipation and dive into the shot.
    c.translate(3 * Math.sin(beat * 1.5), -.52 * h)
    c.rotate(.077 * breath - .28 * prep + .37 * strike + .12 * flinch)
    c.drawImage(im, x, y, sw, sh, -w / 2, -.48 * h, w, h)
  } else if (ghost) {
    // The head leads, the three sections of the shroud follow in sequence.
    c.rotate(lean + .065 * breath)
    for (let i = 3; i >= 1; i--) {
      const from = neck + (1 - neck) * (i - 1) / 3
      const to = neck + (1 - neck) * i / 3
      const wave = Math.sin(beat - i * .74)
      c.save()
      c.globalAlpha *= 1 - .044 * i * (1 + wave)
      c.translate(.013 * i * w * wave, 0)
      piece(0, from - .027, 1, Math.min(1, to + .022), .5, from, .025 * i * wave)
      c.restore()
    }
    piece(0, 0, 1, neck + .028, .5, neck, .055 * breath, -h * .025 * prep)
  } else if (bird || spider) {
    c.rotate(lean * .64 + .024 * breath + .029 * swing)
    for (const side of [-1, 1]) {
      const joint = .5 + side * (.5 - neck)
      const bend = bird ? side * (.39 * flap - .16 * prep + .21 * strike)
        : .105 * swing + side * (.025 * breath - .075 * prep + .11 * strike)
      const lift = spider ? h * .052 * pace * Math.max(0, side * Math.cos(cycle)) ** 2 : 0
      piece(side < 0 ? 0 : joint - .023, 0, side < 0 ? joint + .023 : 1, 1,
        joint, bird ? .46 : .53, bend, lift)
    }
    piece(neck - .022, 0, 1 - neck + .022, 1, .5, .55, .032 * breath, bird ? flap : breath)
  } else {
    if (hip) {
      // The planted foot carries the body while the other clears the ground.
      for (const side of [-1, 1]) {
        const lift = Math.max(0, side * Math.cos(cycle)) ** 2 * pace
        const drag = limp && side < 0
        const bend = side * swing * (drag ? .055 : beast ? .26 : march ? .21 : .17)
        piece(side < 0 ? 0 : .5, hip - .03, side < 0 ? .5 : 1, 1,
          .5 + side * .18, hip, bend, lift * h * (drag ? .012 : march ? .103 : .071))
      }
    }
    const sway = style === 'rock' ? .063 : limp ? .068 : .027
    const pivot = hip || 1
    const wheel = style === 'roll' ? Math.sin(cycle * 2) * pace : 0
    const shift = hip ? swing * w * (limp ? .038 : .021) : 0
    const rise = bob + h * (.013 * breath - .038 * prep + .022 * strike + .012 * wheel)
    c.translate(shift, (pivot - 1) * h)
    c.rotate(sway * breath - (limp ? .102 : .034) * swing + lean)
    c.translate(0, (1 - pivot) * h)
    piece(0, neck - .024, 1, hip ? hip + .041 : 1, .5, pivot, 0, hip ? rise * .55 : 0)
    const nod = .043 * Math.sin(beat - .55) + .036 * swing + .28 * lean
    piece(0, 0, 1, neck + .035, .5, neck, nod, rise)
  }
  c.restore()
}

// These drawings are single pieces of ink art. Pivot the complete figure
// so a stride never stretches an outline or tears it at the old pixel rig's joints.
const leftFacingInk = new Set([4, 20, 22, 24, 34])
function animateInkMonster(e, art, size, ground) {
  const [, , , sw, sh] = art
  const scale = size / Math.max(sw, sh)
  const width = sw * scale, height = sh * scale
  const style = monsterRig[e.art][0]
  const floating = ['wing', 'skull', 'float'].includes(style)
  const step = Math.sin(e.stride + e.seq) * e.pace
  const beat = Math.sin(e.motionTime * (e.big ? 2.8 : 4.1) + e.seq)
  const elapsed = .36 - e.swing
  const prep = e.swing > 0 ? 1 - ease(elapsed / .105) : e.st[5] ? 0 : ease(1 - e.cd / .55)
  const strike = ease(elapsed / .115) * ease(e.swing / .245)
  const turn = e.facing > 0 ? -1 : 1
  const native = art[0] === images['actors-ink'] &&
    leftFacingInk.has(artCell('foes', e.art, e.sack)[1]) ? -1 : 1
  const fall = e.gone ? ease((B.time - e.fellAt) / .26) : 0
  const lift = floating ? 11 + 4 * beat : height * (.009 * (1 + beat) + .052 * step ** 2)
  c.save()
  c.imageSmoothingEnabled = true
  c.translate(e.x + turn * (strike * 5 - prep * 3), ground - lift * (1 - fall))
  c.rotate(-turn * (.026 * beat + .065 * step + .08 * prep - .16 * strike +
    .14 * (e.recoil || 0) - .13 * (e.rush || 0)) + fall * .58 * turn)
  c.scale(turn * native, 1)
  c.globalAlpha *= 1 - .20 * (e.recoil || 0)
  c.drawImage(...art, -width / 2, -height, width, height)
  c.restore()
}
