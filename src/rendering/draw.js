function ink(text, x, y, size = 16, color = '#ffedc8', align = 'center') {
  c.font = 'bold ' + size + 'px "Noto Sans Mono CJK KR",monospace'
  c.textAlign = align
  c.textBaseline = 'middle'
  c.strokeStyle = '#100d0c'
  c.lineWidth = 3.6
  c.lineJoin = 'round'
  c.strokeText(text, x, y)
  c.fillStyle = color
  c.fillText(text, x, y)
}
function soft(p, r = 21) {
  c.fillStyle = '#0d071eb5'
  c.beginPath()
  c.ellipse(p.x, p.y, r, r * 0.34, 0, 0, tau)
  c.fill()
}
function circ(x, y, r, col, fill = false) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  if (fill) {
    c.fillStyle = col
    c.fill()
  } else {
    c.strokeStyle = col
    c.lineWidth = 2
    c.stroke()
  }
}
function snow(n, rain = false) {
  c.save()
  c.fillStyle = '#fff5de'
  for (let i = 0; i < n; i++) {
    let y = (i * 157 + clock * (rain ? 430 : 18 + (i % 23))) % 553
    c.globalAlpha = 0.22 + 0.12 * (i % 5)
    c.fillRect(
      (i * 233 % 960) * screenWidth / 960 + Math.sin(clock * 0.64 + i) * 13,
      y,
      1 + (i % 2),
      rain ? 11 : 1 + (i % 2),
    )
  }
  c.restore()
}
function scenery() {
  const scene = roomBackdrop(), special = scene === 'special', a = img(scene)
  if (a.naturalWidth) drawGround(a, special, R.type === 9 ? 0 : R.variant)
  if (R.type === 9) {
    c.globalAlpha = 0.16
    stamp(c, 'fx', 26, 480, 295, 371, 371, clock * 0.04)
    c.globalAlpha = 1
  }
  drawExits()
  groundMist()
  floorLights()
  drawStains()
  if (B.emergence) drawEmergenceGround(B.emergence)
}
function followImpact(p) {
  const offset = pushWeight(p)
  if (offset) c.translate(p.push.x * offset, p.push.y * offset)
  const kick = recoilOffset(p)
  if (kick) c.translate(Math.cos(p.impact.a) * kick, Math.sin(p.impact.a) * groundScale * kick)
}
function enemySize(e) {
  let w = e.boss
    ? [153, 179, 162, 185, 148, 158, 151, 177, 172, 185][R.boss]
    : e.big
      ? 114
      : [67, 64, 65, 49, 77, 92][e.kind]
  return w * (e.big ? 1.28 : 1.47)
}
function monster(e) {
  const w = enemySize(e)
  if (e.wind > 0) {
    c.save()
    c.globalAlpha *= ease(e.wind / .42)
    stamp(c, 'fx', 26, e.x, e.y, w, w, B.time * .8)
    mark(marks.smoke, e.x, e.y - 18 * (1 - e.wind), .72 * w, -.2 * e.wind, .57)
    c.restore()
    if (e.wind > 0.48) return
    c.globalAlpha = ease(1 - e.wind * 2)
  }
  let y = e.y + e.r
  c.save()
  followImpact(e)
  if (e.gone) c.globalAlpha *= 1 - ease((B.time - e.fellAt) / .26)
  const floats = ['skull', 'float', 'wing'].includes(monsterRig[e.art][0])
  soft({ x: e.x, y }, w * (floats ? .27 - .031 * Math.sin(e.motionTime * 3.55 + e.seq) : .35))
  if (e.rush > .05 && !e.gone) {
    c.save()
    c.translate(e.x, e.y)
    c.rotate(e.a)
    c.globalAlpha *= e.rush * .7
    stamp(c, 'strikes', marks.streak, -w * .52, 0, w * .85, 18, 0, true)
    c.restore()
  }
  animateMonster(e, w, y)
  if (!e.gone && e.cd < 0.55 && !e.st[1] && !e.st[5]) ink('!', e.x, y - w * 0.88, 22, '#ff7057')
  if (!e.gone && !e.boss && e.hp < e.max) bar(e.x - 19, y + 4, 38, 4, e.hp / e.max)
  let j = 0
  for (let i = 0; i < 8; i++) if (e.st[i]) stamp(c, 'ui', 17 + i, e.x - 11 + j++ * 13, y - w * 0.84, 19)
  c.restore()
  c.globalAlpha = 1
}
function bar(x, y, w, h, t) {
  const rim = h > 5 ? 3 : 1
  const filled = Math.round(w * clamp(t, 0, 1))
  c.fillStyle = '#140b1e'
  c.fillRect(x - 2 * rim, y - 2 * rim, w + 4 * rim, h + 4 * rim)
  c.fillStyle = '#e5b572'
  c.fillRect(x - rim, y - rim, w + 2 * rim, h + 2 * rim)
  c.fillStyle = '#2a1726'
  c.fillRect(x, y, w, h)
  c.fillStyle = '#943038'
  c.fillRect(x, y, filled, h)
  c.fillStyle = '#c43b3a'
  c.fillRect(x, y, filled, Math.ceil(h * .63))
  c.fillStyle = '#f67856'
  c.fillRect(x, y, filled, rim)
}
function hud(view = roomView()) {
  const center = screenWidth / 2
  c.save()
  c.translate(safe.left, safe.top)
  bar(33, 20, 171, 23, R.hp / stats().max)
  stamp(c, 'props', 8, 30, 31, 51)
  ink(Math.ceil(R.hp) + ' / ' + stats().max, 128, 32, 19)
  stamp(c, 'props', 9, 30, 74, 29)
  ink(R.coins + '', 53, 75, 19, '#ffe7b3', 'left')
  if (B.coinUntil > B.time) {
    const remaining = B.coinUntil - B.time
    c.globalAlpha = Math.min(1, remaining * 4)
    ink('+' + B.coinGain, 74 + String(R.coins).length * 11, 59 + remaining * 9, 17, '#ffda74', 'left')
  }
  c.restore()
  let boss = B.en.find((e) => e.boss)
  if (boss) {
    if (boss.wind > .5) ink(bosses[R.boss], center, 350, 28)
    const line = B.route.exits[0].dir === 2 ? safe.top + 69 : 509 - safe.bottom
    bar(center - 184, line, 368, 13, boss.hp / boss.max)
    ink(bosses[R.boss], center, line - 19, 18)
  } else if (B.wave && !R.clear && [0, 1].includes(R.type))
    ink(B.wave + ' / ' + R.waves, center, safe.top + 49, 15)
  miniMap(view)
  if (pointer) {
    let { x, y, u, v } = pointer
    circ(x, y, 50, '#100d0b65', true)
    circ(x, y, 48, '#eedab39a')
    circ(x + u * 32, y + v * 32, 20, '#f7dcb5b0', true)
  }
  if (R.clear && !B.near && R.drops.some((d) => d.choice))
    ink('보상 옆에서 획득을 누르세요', center, safe.top + 49, 16)
}
function drawBattle() {
  const view = roomView()
  c.save()
  c.scale(screenWidth / view.w, 540 / view.h)
  c.translate(-view.x, -view.y)
  scenery()
  let p = B.p
  for (const trap of B.traps) drawTrap(trap, B.time)
  for (const w of B.warn) drawWarning(w)
  if (R.type === 5) upright(205, () => stamp(c, 'objects', 16, 480, 205, 65))
  for (let d of B.loot) upright(d.y, () => stamp(c, 'ui', 0, d.x, d.y, 28))
  for (let d of R.drops) {
    upright(d.y, () => drawDrop(d))
  }
  drawSceneDepth(view)
  drawCombatEffects(p)
  c.restore()
  darkenCorners()
  wind(view)
  if (emerging()) {
    c.save()
    const age = B.emergence.age
    if (!reducedMotion.matches && age < .19) {
      c.globalAlpha = 1 - ease(age / .19)
      c.fillStyle = '#090713'
      c.fillRect(0, 0, screenWidth, 540)
    }
    c.globalAlpha = ease((age - emergenceTiming.impact) / .65)
    if (c.globalAlpha > 0) hud(view)
    c.restore()
  } else {
    edgeHints(view)
    hud(view)
  }
  if (!emerging() && B.titleIntro && mode === 'play') chapterTitle()
}
function drawDrop(d) {
  let tint = d.kind === 'part' ? '#ebcd8f' : dyes[items[d.id].g]
  soft({ x: d.x, y: d.y + 23 }, 34)
  c.save()
  c.shadowColor = tint
  c.shadowBlur = B.near === d ? 24 : 11
  stamp(c, d.kind, d.id, d.x, d.y - 5 + Math.sin(clock * 3) * 3, 58)
  c.restore()
  if (d.kind === 'item') {
    for (let a = 0; a <= items[d.id].g; a++)
      stamp(c, 'ui', 35, d.x + (a - items[d.id].g / 2) * 11, d.y + 25, 12)
  }
  if (d.cost) {
    ink(d.cost + '', d.x + 5, d.y + 44, 16, tint)
    stamp(c, 'ui', 1, d.x - 22, d.y + 44, 20)
  }
}
function drawSanta() {
  if (emerging()) return drawEmergingHead(B.emergence)
  const p = B.p
  const face = B.dead ? 7 : p.inv > .44 ? 6 : 0
  c.save()
  followImpact(p)
  if (B.shield > 0) drawWard(p.x, p.y - 10, B.time)
  if (p.inv > 0 && !B.dead) c.globalAlpha = 1 - .46 * Math.sin(p.inv * 18) ** 2
  if (headOnly()) drawHead(p, face)
  else {
    const mode = locomotionMode(R.body)
    const { hop } = bouncePose(B.hop, B.landing)
    soft({ x: p.x, y: p.y + 23 }, mode === 'bounce' ? 30 - 12 * hop : 27)
    puppet(
      c,
      R.body,
      p.x,
      p.y + 24,
      R.body[3] < 0 || R.body[0] < 0 ? 1.82 : 1.66,
      B.time,
      p.pace,
      B.attack,
      face,
      B.dead ? ease(1 - B.dead / 1.25) : 0,
      p.lean,
    )
  }
  c.restore()
}
function drawCombatEffects(p) {
  if (family(0) === 6)
    for (let j = 0; j < 3; j++) {
      let q = vec(p, B.time * 2.2 + (tau * j) / 3, 58)
      stamp(c, 'fx', 6, q.x, q.y, 28, 28, B.time * 4)
    }
  for (const [i, q] of B.pets.entries()) {
    const phase = B.time * 4 + tau * i / B.pets.length
    const bob = Math.sin(phase) * 3
    const orbit = ease(B.time / .32)
    const x = p.x + (q.x - p.x) * orbit, y = p.y + (q.y - p.y) * orbit + bob
    upright(y, () => {
      if (q.f === 1 || q.f === 2) {
        animateMonster({ art: q.f === 1 ? 13 : 20, x, st: [], cd: 1, swing: 0,
          stride: B.time * 8, pace: .45 + .5 * p.pace, motionTime: B.time, seq: i, facing: 1 }, 32, y + 16)
      } else stamp(c, 'fx', q.f, x, y, 32, 32, .11 * Math.cos(phase))
    })
  }
  for (let q of B.queue)
    if (q.bomb) {
      let t = 1 - q.delay
      stamp(
        c,
        'fx',
        5,
        q.origin.x * (1 - t) + q.bomb.x * t,
        q.origin.y * (1 - t) + q.bomb.y * t - 65 * Math.sin(t * 3.14),
        32,
        32,
        t * 7,
      )
    }
  for (const q of B.shots) if (!q.enemy) drawProjectile(q, B.time)
  for (const f of B.fx) {
    if (f.kind === 'fall') upright(f.y, () => drawEffect(f))
    else drawEffect(f)
  }
  for (const f of B.fx) {
    if (!f.text) continue
    const t = 1 - f.life / f.ttl
    c.globalAlpha = ease((1 - t) / .36)
    ink(f.text, f.x, f.y - 56 - 21 * ease(t), 17)
  }
  c.globalAlpha = 1
  // Hostile shots remain readable through explosions and reaction labels.
  for (const q of B.shots) if (q.enemy) drawProjectile(q, B.time)
}
function chapterTitle() {
  if (B.titleAt === undefined) B.titleAt = B.time
  const elapsed = B.time - B.titleAt
  // Input is live from the first frame. Leave the centre before enemies act.
  const still = reducedMotion.matches
  const lift = still ? 0 : ease((elapsed - .08) / .45)
  const opacity = 1 - (still ? ease(elapsed / .55) : ease((elapsed - .43) / 1.1))
  if (opacity > 0) {
    c.save()
    c.globalAlpha = opacity
    const x = screenWidth / 2, y = Math.round(251 - 124 * lift)
    const wash = c.createRadialGradient(x, 0, 0, x, 0, 264)
    wash.addColorStop(0, '#100b19c9')
    wash.addColorStop(.56, '#100b1991')
    wash.addColorStop(1, '#100b1900')
    c.save()
    c.translate(0, y)
    c.scale(1, .21)
    c.fillStyle = wash
    c.fillRect(x - 264, -264, 528, 528)
    c.restore()
    ink('1장 이름 없는 묘지', x, y, Math.round(33 - 5 * lift))
    c.restore()
  } else B.titleIntro = false
}
function drawStory() {
  if (film.kind === 'opening') return drawOpening()
  let f = film,
    [name, i] = f.scenes[f.index],
    im = img(name)
  if (!im.naturalWidth) return
  let w = im.width / 3,
    h = im.height / 2,
    t = clock - f.at,
    size = 515 + Math.min(t * 5, 20)
  c.globalAlpha = clamp(t * 3.5, 0, 1)
  c.drawImage(
    im,
    w * (i % 3) + 4,
    h * (i >> 1) + 4,
    w - 8,
    h - 8,
    screenWidth / 2 - size / 2,
    270 - size / 2,
    size,
    size,
  )
  let gradient = c.createRadialGradient(screenWidth / 2, 270, 180, screenWidth / 2, 270, 269)
  gradient.addColorStop(0, '#0000')
  gradient.addColorStop(1, '#000')
  c.fillStyle = gradient
  c.fillRect(0, 0, screenWidth, 540)
  if (name === 'graveyard') {
    snow(55, true)
    if (t < 0.12 && i === 5) {
      c.fillStyle = '#fffff570'
      c.fillRect(0, 0, screenWidth, 540)
    }
  }
  c.globalAlpha = 1
}
function render() {
  c.setTransform(cv.width / screenWidth, 0, 0, cv.height / 540, 0, 0)
  c.fillStyle = '#000'
  c.fillRect(0, 0, screenWidth, 540)
  if (mode === 'play' && waitingForArt) {
    ink('삽화를 불러오는 중', screenWidth / 2, 260, 19)
    ink(roomArt.filter((n) => images[n]?.naturalWidth).length + ' / ' + roomArt.length, screenWidth / 2, 296, 15)
  } else if (mode === 'story') drawStory()
  else if (R && B && ['play', 'tailor', 'rest', 'pause', 'puzzle', 'event', 'memory'].includes(mode))
    drawBattle()
  else {
    let a = img('cover')
    if (a.naturalWidth) {
      const scale = Math.max(screenWidth / a.width, 540 / a.height)
      const w = a.width * scale, h = a.height * scale
      c.save()
      c.imageSmoothingEnabled = true
      c.drawImage(a, (screenWidth - w) / 2, (540 - h) / 2, w, h)
      c.restore()
    }
    snow(86)
  }
  let doll = document.getElementById('doll')
  if (doll) {
    let dc = doll.getContext('2d')
    dc.clearRect(0, 0, 260, 250)
    dc.imageSmoothingEnabled = false
    puppet(dc, R.body, 130, 222, 2.55, clock)
  }
  let t = clock < until && mode !== 'story' ? notice : ''
  if (toast.textContent !== t) toast.textContent = t
}
