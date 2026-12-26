// Values are fractions of the ink bounds returned by tile(). Neck and hip
// positions follow the actual illustrations, including the eleven large figures.
const monsterRig = [
  ['walk', .32, .61], ['float', .52], ['walk', .26, .61], ['wing', .39], ['float', .36], ['root', .55],
  ['spider', .28], ['root', .35], ['walk', .49, .72], ['walk', .31, .65], ['wing', .35], ['walk', .26, .67],
  ['walk', .34, .59], ['rock', .35], ['walk', .37, .66], ['walk', .25, .74], ['walk', .38, .66], ['walk', .32, .7],
  ['walk', .34, .62], ['march', .41, .62], ['march', .29, .64], ['roll', .35], ['march', .35, .65], ['march', .26, .65],
  ['beast', .44, .65], ['walk', .32, .64], ['beast', .4, .67], ['float', .29], ['walk', .28, .64], ['walk', .32, .68],
  ['walk', .4, .65], ['beast', .4, .63], ['float', .32], ['root', .48], ['float', .43], ['beast', .43, .67],
  ['walk', .38, .76], ['walk', .28, .73], ['walk', .35, .63], ['spider', .26], ['rock', .32], ['rock', .33],
  ['walk', .31, .64], ['march', .38, .72], ['beast', .5, .68], ['float', .31], ['walk', .29, .72],
]
function animateMonster(e, width, ground) {
  const a = tile('foes', e.art)
  if (!a) return
  const [im, x, y, sw, sh] = a
  const scale = width / Math.max(sw, sh), w = sw * scale, h = sh * scale
  const [style, neck, hip] = monsterRig[e.art]
  const bird = style === 'wing', ghost = style === 'float', spider = style === 'spider'
  const beat = e.motionTime * (e.big ? 2.7 : 4.3) + e.seq
  const breath = Math.sin(beat), stride = Math.sin(e.stride + e.seq) * e.pace
  const planted = style === 'march' ? Math.sign(stride) * Math.sqrt(Math.abs(stride)) : stride
  const prep = e.st[5] ? 0 : clamp(1 - e.cd / .55, 0, 1)
  const strike = Math.sin(Math.PI * Math.sqrt(e.swing / .36))
  const flinch = e.flash / .105
  const float = bird || ghost ? 9 + 5 * breath : 0
  const lift = Math.abs(planted) * (style === 'roll' ? 1 : e.big ? 3.6 : 2.5)
  const tilt = prep * .12 - strike * .19 + flinch * .13 - (e.dash > 0 ? .18 : 0)
  c.save()
  c.translate(e.x, ground - float - lift)
  c.scale(e.facing, 1)
  c.rotate(tilt * .64 + planted * .05 + breath * (ghost ? .07 : .018))
  if (e.flash > 0) c.globalAlpha *= .82

  // Each paper segment pivots around its attachment. A small overlap at
  // connected edges keeps the paper continuous even at the ends of a stride.
  function piece(l, t, r, b, px = 0, py = 0, rotation = 0, rise = 0) {
    c.save()
    c.translate((px - .5) * w, (py - 1) * h - rise)
    if (rotation) c.rotate(rotation)
    c.drawImage(im, x + l * sw, y + t * sh, (r-l)*sw, (b-t)*sh,
      (l-px)*w, (t-py)*h, (r-l)*w, (b-t)*h)
    c.restore()
  }
  if (bird || spider) {
    // Symmetric wing beats, alternating planted outer legs on spiders.
    const flap = Math.sin(e.motionTime * (e.art === 10 ? 17 : 12) + e.seq)
    for (const side of [-1, 1]) {
      const joint = .5 + side * (.5 - neck)
      const bend = bird ? side * (.41 * flap - .19 * prep + .24 * strike)
        : .12 * stride + side * (.03 * breath - .08 * prep + .12 * strike)
      piece(side < 0 ? 0 : joint - .025, 0, side < 0 ? joint + .025 : 1, 1,
        joint, bird ? .46 : .53, bend, spider ? Math.max(0, stride * side) * 3 : 0)
    }
    piece(neck - .025, 0, 1 - neck + .025, 1, .5, .55, .05 * breath,
      bird ? 1.5 * flap : breath)
  } else {
    if (hip) {
      for (const side of [-1, 1]) {
        const step = side * planted
        piece(side < 0 ? 0 : .5, hip - .025, side < 0 ? .5 : 1, 1,
          .5 + side * .18, hip, step * (style === 'beast' ? .23 : .16),
          Math.max(0, step) * h * .067)
      }
    }
    const sway = style === 'root' ? .09 : style === 'rock' ? .074 : .033
    const join = hip || 1
    c.translate(0, (join - 1) * h)
    c.rotate(sway * breath - planted * .04 + tilt * .36)
    c.translate(0, (1 - join) * h)
    const rise = h * (.013 * breath - .052 * prep + .028 * strike)
    piece(0, neck - .027, 1, hip ? hip + .035 : 1, .5, join, 0, hip ? rise * .42 : 0)
    const nod = .063 * Math.sin(beat + .8) + .048 * planted + tilt * .42
    piece(0, 0, 1, neck + .04, .5, neck, nod, rise)
  }
  c.restore()
}
