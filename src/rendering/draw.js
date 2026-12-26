function ink(text, x, y, size = 16, color = '#ffedc8', align = 'center') {
  c.font = 'bold ' + size + 'px "Noto Serif CJK KR",serif'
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
  c.fillStyle = '#140d0b64'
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
      (i * 233 + Math.sin(clock * 0.64 + i) * 13) % 960,
      y,
      1 + (i % 2),
      rain ? 11 : 1 + (i % 2),
    )
  }
  c.restore()
}
function scenery() {
  let special = [2, 3, 4, 5].includes(R.type),
    a = img(special ? 'special' : R.type === 9 ? 'lair' + R.s : 'field' + R.s)
  if (a.naturalWidth) {
    if (special) {
      let j = R.type - 2,
        w = a.width / 2,
        h = a.height / 2
      c.drawImage(a, (j % 2) * w + 2, (j >> 1) * h + 2, w - 4, h - 4, 0, 0, 960, 540)
    } else {
      let v = R.type === 9 ? 0 : R.variant
      c.save()
      if (v === 1) {
        c.translate(960, 0)
        c.scale(-1, 1)
      }
      c.drawImage(a, 0, 0, 960, 540)
      c.restore()
      c.fillStyle = R.type === 9 ? '#4d020327' : v === 2 ? '#0c24322e' : '#110d0a10'
      c.fillRect(0, 0, 960, 540)
    }
  }
  let g = c.createLinearGradient(0, 0, 0, 86)
  g.addColorStop(0, '#0d0b09f5')
  g.addColorStop(1, '#0e080500')
  c.fillStyle = g
  c.fillRect(0, 0, 960, 86)
  if (R.type === 9) {
    c.globalAlpha = 0.16
    stamp(c, 'fx', 26, 480, 295, 371, 371, clock * 0.04)
    c.globalAlpha = 1
  }
  if ([0, 1].includes(R.type) && [1, 2].includes(R.shape)) {
    c.save()
    c.fillStyle = '#100d0bc7'
    c.beginPath()
    c.rect(0, 0, 960, 540)
    if (R.shape === 1) {
      c.moveTo(957, 292)
      c.ellipse(480, 292, 477, 246, 0, 0, tau)
    } else {
      let pts = [
        [0, 173],
        [182, 173],
        [182, 0],
        [778, 0],
        [778, 173],
        [960, 173],
        [960, 413],
        [778, 413],
        [778, 540],
        [182, 540],
        [182, 413],
        [0, 413],
      ]
      c.moveTo(...pts[0])
      for (let p of pts) c.lineTo(...p)
      c.closePath()
    }
    c.fill('evenodd')
    c.restore()
  }
  for (let o of B.obs) {
    soft({ x: o.x, y: o.y + 19 }, 35)
    stamp(c, 'objects', o.id, o.x, o.y - 5, 76)
  }
  for (let g of gates()) {
    let open = R.clear
    stamp(c, 'ui', open ? 32 : 33, g.x, 87, 70, 76)
    stamp(c, 'ui', 7 + g.type, g.x, 86, 34)
    if (open) ink(R.step === 7 ? '기억' : rooms[g.type], g.x, 129, 15)
  }
}
function monster(e) {
  let w = e.boss
    ? [153, 179, 162, 185, 148, 158, 151, 177, 172, 185][R.boss]
    : e.big
      ? 114
      : [67, 64, 65, 49, 77, 92][e.kind]
  if (e.boss && e.wind > 0.5) ink(bosses[R.boss], 480, 350, 28)
  if (e.wind > 0) {
    stamp(c, 'fx', 26, e.x, e.y, w, w, clock * 1.6)
    if (e.wind > 0.48) return
    c.globalAlpha = 1 - e.wind * 2
  }
  let y = e.y + e.r
  soft({ x: e.x, y }, w * 0.35)
  c.save()
  let phase = clock * (e.boss ? 4 : 7) + e.seq,
    leap = Math.sin(phase),
    prep = e.cd < 0.55
  c.translate(e.x, y - (e.kind === 3 ? 10 + 7 * leap : Math.abs(leap) * 3))
  c.scale(e.x > B.p.x ? 1 : -1, 1)
  c.rotate((e.flash ? 0.14 : 0) + (e.dash > 0 ? -0.29 : prep ? 0.13 : leap * 0.055))
  if (e.flash > 0) c.globalAlpha = 0.83
  let a = tile('foes', e.art)
  if (a) {
    let [im, x, v, sw, sh] = a,
      k = w / Math.max(sw, sh),
      W = sw * k,
      H = sh * k
    let split = e.boss ? [0.41, 0.28, 0.35, 0.58, 0.32, 0.33, 0.31, 0.38, 0.5, 0.31][R.boss] : 0.42
    c.drawImage(
      im,
      x,
      v + sh * split,
      sw,
      sh * (1 - split),
      -W / 2,
      -H * (1 - split),
      W,
      H * (1 - split),
    )
    c.translate(0, -H * (1 - split))
    c.rotate((prep ? -0.13 : leap * 0.055) * (e.art % 2 ? 1 : -1))
    c.drawImage(im, x, v, sw, sh * (split + 0.035), -W / 2, -H * split, W, H * (split + 0.035))
  }
  c.restore()
  c.globalAlpha = 1
  if (prep) ink('!', e.x, y - w * 0.88, 22, '#ff7057')
  if (!e.boss && e.hp < e.max) bar(e.x - 19, y + 4, 38, 4, e.hp / e.max)
  let j = 0
  for (let i = 0; i < 8; i++) if (e.st[i]) stamp(c, 'ui', 17 + i, e.x - 11 + j++ * 13, y - w * 0.84, 19)
}
function bar(x, y, w, h, t) {
  c.fillStyle = '#140c0a'
  c.fillRect(x - 2, y - 2, w + 4, h + 4)
  c.fillStyle = '#b83224'
  c.fillRect(x, y, w * clamp(t, 0, 1), h)
  c.strokeStyle = '#bb985a'
  c.lineWidth = 1
  c.strokeRect(x, y, w, h)
}
function hud() {
  c.save()
  c.translate(safe.left, 0)
  bar(61, 22, 154, 17, R.hp / stats().max)
  stamp(c, 'ui', 0, 49, 31, 44)
  ink(Math.ceil(R.hp) + ' / ' + stats().max, 139, 31, 15)
  stamp(c, 'ui', 1, 49, 65, 26)
  ink(R.coins + '', 68, 66, 16, '#f2d28b', 'left')
  c.restore()
  ink(R.s + 1 + '장   ' + chapters[R.s] + '   ·   ' + (R.step + 1) + ' / 8', 480, 24, 20)
  let boss = B.en.find((e) => e.boss)
  if (boss) {
    bar(296, 509 - safe.bottom, 368, 13, boss.hp / boss.max)
    ink(bosses[R.boss], 480, 490 - safe.bottom, 18)
  } else if (!R.clear && [0, 1].includes(R.type))
    ink(rooms[R.type] + '   ' + B.wave + ' / ' + R.waves, 480, 49, 14)
  let X = (i) => 696 - safe.right + i * 27,
    Y = (i, j) => 37 + (j - (R.map[i].length - 1) / 2) * 22
  c.lineWidth = 1
  c.strokeStyle = '#d5c59b8a'
  c.beginPath()
  for (let i = 0; i < 7; i++)
    R.map[i].forEach((_, j) =>
      R.map[i + 1].forEach((_, k) => {
        c.moveTo(X(i), Y(i, j))
        c.lineTo(X(i + 1), Y(i + 1, k))
      }),
    )
  c.stroke()
  R.map.forEach((row, i) =>
    row.forEach((type, j) => {
      let x = X(i),
        y = Y(i, j),
        known = i === 7 || i === R.step + 1 || R.path[i] === j
      circ(x, y, known ? 10 : 4, known ? '#231711' : '#a7997d', true)
      if (known) {
        stamp(c, 'ui', 7 + type, x, y, 18)
        circ(x, y, 10, i === R.step ? '#fff4a9' : i < R.step ? '#a78b4b' : '#ce704f')
      }
    }),
  )
  if (pointer) {
    let { x, y, u, v } = pointer
    circ(x, y, 50, '#100d0b65', true)
    circ(x, y, 48, '#eedab39a')
    circ(x + u * 32, y + v * 32, 20, '#f7dcb5b0', true)
  }
  if (R.clear && !B.near)
    ink(
      R.type === 3
        ? '상품 가까이에서 구매하세요   ·   위쪽 문으로 이동'
        : R.drops.some((d) => d.choice)
          ? '보상 옆에서 획득을 누르세요'
          : '위쪽 문으로 걸어가세요',
      480,
      507,
      16,
    )
  if (!R.s && !R.step && !R.clear && B.time < 6)
    ink('왼쪽 화면을 끌거나 방향키로 이동하세요   ·   공격은 자동입니다', 480, 509, 16)
}
function drawBattle() {
  scenery()
  let p = B.p
  for (let w of B.warn) {
    circ(w.x, w.y, w.r, '#a8000044', true)
    stamp(c, 'fx', 26, w.x, w.y, 2 * w.r, 2 * w.r, w.t)
    circ(w.x, w.y, w.r * (1 - w.t / 1.2), '#e58263')
  }
  c.globalAlpha = 0.56
  for (let t of B.traps) stamp(c, 'fx', t.id, t.x, t.y, t.id === 21 ? 56 : t.r * 1.8)
  c.globalAlpha = 1
  if (R.type === 5) stamp(c, 'objects', 16, 480, 174, 82)
  for (let d of B.loot) stamp(c, 'ui', d.coin ? 1 : 0, d.x, d.y, d.coin ? 21 : 28)
  for (let d of R.drops) {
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
  for (let e of B.en) monster(e)
  soft({ x: p.x, y: p.y + 19 }, 24)
  let face = B.dead
    ? B.dead < 0.38
      ? 6
      : 5
    : B.assemble > 1
      ? 8
      : B.assemble > 0
        ? 7
        : p.inv > 0.44
          ? 3
          : R.hp < stats().max * 0.2
            ? 4
            : Math.max(...B.attack) > 0.3
              ? 2
              : p.walk
                ? 1
                : 0
  if (p.inv > 0 && Math.sin(clock * 46) < 0) c.globalAlpha = 0.38
  puppet(
    c,
    R.body,
    p.x,
    p.y + 20,
    R.body[3] < 0 || R.body[0] < 0 ? 1.23 : 1.1,
    clock,
    p.walk,
    B.attack,
    face,
    B.dead ? 1 - B.dead / 1.25 : B.assemble > 0 ? B.assemble / 1.65 : 0,
    p.look,
  )
  c.globalAlpha = 1
  if (B.shield > 0) circ(p.x, p.y, 35, '#fce294a1')
  if (family(0) === 6)
    for (let j = 0; j < 3; j++) {
      let q = vec(p, B.time * 2.2 + (tau * j) / 3, 58)
      stamp(c, 'fx', 6, q.x, q.y, 28, 28, clock * 4)
    }
  for (let q of B.pets)
    stamp(c, q.f === 1 || q.f === 2 ? 'foes' : 'fx', q.f === 1 ? 13 : q.f === 2 ? 20 : q.f, q.x, q.y, 32)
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
  for (let q of B.shots) {
    if (q.enemy) circ(q.x, q.y, 9, '#ff3825a5', true)
    stamp(c, 'fx', q.f, q.x, q.y, q.r * 3.6, q.r * 3.6, q.f === 6 ? clock * 9 : q.a + 1.57)
  }
  for (let f of B.fx) {
    let t = 1 - f.life / f.ttl
    c.globalAlpha = 1 - t
    stamp(c, 'fx', f.id, f.x, f.y, f.size * (0.55 + t), f.size * (0.55 + t), f.a + t * 0.4)
    if (f.text) ink(f.text, f.x, f.y - 37 - t * 25, 18)
  }
  c.globalAlpha = 1
  if (!R.s) snow(46, true)
  else if ([2, 4].includes(R.s)) snow(60)
  hud()
}
function drawStory() {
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
    480 - size / 2,
    270 - size / 2,
    size,
    size,
  )
  let gradient = c.createRadialGradient(480, 270, 180, 480, 270, 269)
  gradient.addColorStop(0, '#0000')
  gradient.addColorStop(1, '#000')
  c.fillStyle = gradient
  c.fillRect(0, 0, 960, 540)
  if (name === 'graveyard' || (name === 'prologue' && i === 5)) {
    snow(55, true)
    if (t < 0.12 && i === 5) {
      c.fillStyle = '#fffff570'
      c.fillRect(0, 0, 960, 540)
    }
  }
  c.globalAlpha = 1
}
function render() {
  c.setTransform(cv.width / 960, 0, 0, cv.height / 540, 0, 0)
  c.fillStyle = '#000'
  c.fillRect(0, 0, 960, 540)
  if (mode === 'play' && waitingForArt) {
    ink('삽화를 불러오는 중', 480, 260, 19)
    ink(roomArt.filter((n) => images[n]?.naturalWidth).length + ' / ' + roomArt.length, 480, 296, 15)
  } else if (mode === 'story') drawStory()
  else if (R && B && ['play', 'tailor', 'rest', 'pause', 'puzzle', 'event', 'memory'].includes(mode))
    drawBattle()
  else {
    let a = img('cover')
    if (a.naturalWidth) c.drawImage(a, 0, 0, 960, 540)
    snow(86)
  }
  let doll = document.getElementById('doll')
  if (doll) {
    let dc = doll.getContext('2d')
    dc.clearRect(0, 0, 260, 250)
    puppet(dc, R.body, 130, 222, 2.55, clock)
  }
  let t = clock < until && mode !== 'story' ? notice : ''
  if (toast.textContent !== t) toast.textContent = t
}
