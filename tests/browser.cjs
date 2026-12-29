const pw = require('playwright'),
  fs = require('fs'),
  assert = require('assert/strict')
;(async () => {
  const w = process.argv.includes('--webkit'),
    base = process.env.BASE || 'http://127.0.0.1:3000/'
  const executablePath = w
    ? process.env.PLAYWRIGHT_BROWSERS_PATH
      ? process.env.PLAYWRIGHT_BROWSERS_PATH + '/webkit-2336/pw_run.sh'
      : undefined
    : '/usr/bin/chromium'
  const browser = await (w ? pw.webkit : pw.chromium).launch({
    executablePath,
    args: w ? [] : ['--no-sandbox'],
  })
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  })
  let errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url().slice(0, 130))
  })
  page.setDefaultTimeout(15000)
  const Ev = (f) => page.evaluate(f),
    tap = (s) => page.tap('[data-do="' + s + '"]')
  const shot = async (name) => {
    if (!w && !process.env.BASE) {
      await page.waitForFunction(() => !waitingForArt || mode !== 'play')
      await page.waitForTimeout(260)
      await page.screenshot({ path: 'docs/screens/' + name + '.png' })
    }
  }
  fs.mkdirSync('docs/screens', { recursive: true })
  await page.goto(base)
  await page.waitForFunction(() => images.cover.complete && document.querySelector('#logo').complete)
  // A mobile toolbar can shrink the game's CSS height without resizing the
  // window. The title, controls and backing buffer should follow this change.
  const setHeight = async (height) => {
    await page.evaluate(h => { document.querySelector('#stage').style.height = h }, height)
    await page.waitForFunction(() => {
      const box = cv.getBoundingClientRect()
      const scale = Math.min(2, devicePixelRatio, 1800 / box.width)
      return cv.height === Math.round(box.height * scale) && cv.width === Math.round(box.width * scale)
    })
  }
  await setHeight('320px')
  assert(await Ev(() => {
    const box = cv.getBoundingClientRect()
    return document.querySelector('#logo').getBoundingClientRect().top >= box.top &&
      document.querySelector('#home .links').getBoundingClientRect().bottom <= box.bottom
  }))
  await setHeight('')
  await shot('title')
  await tap('new')
  const opening = ['home', 'workshop', 'sleep', 'door', 'blackout', 'blood', 'grave', 'fall']
  assert.deepEqual(await Ev(() => film.scenes.map(shot => shot.id)), opening)
  for (const frame of opening) {
    assert.equal(await Ev(() => film.scenes[film.index].id), frame)
    await page.touchscreen.tap(380, 150)
  }
  await page.waitForFunction(() => mode === 'play' && !waitingForArt && emerging())
  assert(await Ev(() => M.intro && headOnly() && B.time === 0 && B.en.length === 0))
  const emergenceX = await Ev(() => B.emergence.x)
  await page.waitForFunction(() => !emerging() && B.time > 0 && !!source)
  assert(await page.evaluate((x) => lastFX.rise && B.wave === 1 && B.emergence.x === x && B.p.x === x + 61, emergenceX))
  console.log('The revised opening leads to the first-room emergence, then the first wave starts')
  assert(await Ev(() => headOnly() && tile('traces', 0)[0] === images['ink-accent'] && R.coins === 0))
  assert.deepEqual(await Ev(() => [R.hp, stats().max]), [30, 30])
  const mapUi = await Ev(() => {
    const originalInk = ink, originalFill = c.fillRect
    const labels = [], squares = [], titles = []
    try {
      ink = (label, ...args) => {
        if (label === '1장 이름 없는 묘지') titles.push(args[1])
        labels.push(label)
        originalInk(label, ...args)
      }
      c.fillRect = (x, y, w, h) => {
        if (w === h && ['#050505', '#943b31', '#65503d'].includes(c.fillStyle))
          squares.push([c.fillStyle, w, h])
        return originalFill.call(c, x, y, w, h)
      }
      B.titleIntro = true
      B.titleAt = B.time
      drawBattle()
      const visible = labels.slice()
      const mapSquares = squares.slice()
      const time = B.time
      B.time += .62
      drawBattle()
      const centreClear = titles.length === 1 || titles[1] < 150
      B.time += 1
      labels.length = 0
      drawBattle()
      B.time = time
      return { labels: visible, centreClear, faded: !labels.includes('1장 이름 없는 묘지'), squares: mapSquares, exits: B.route.exits.length }
    } finally {
      ink = originalInk
      c.fillRect = originalFill
    }
  })
  assert(mapUi.labels.includes('1장 이름 없는 묘지'))
  assert(mapUi.centreClear)
  assert(mapUi.faded)
  assert(!mapUi.labels.some((s) => s.includes('1 / 8') || s.includes('방향키') || s.includes('공격')))
  assert.equal(mapUi.squares.filter(([color]) => color === '#050505').length, mapUi.exits)
  assert.equal(mapUi.squares.filter(([color]) => color === '#943b31').length, 1)
  assert(mapUi.squares.every(([, w, h]) => w === h))
  let start = await Ev(() => B.p.x)
  if (!w) {
    let cd = await page.context().newCDPSession(page)
    for (let [type, x] of [
      ['touchStart', 140],
      ['touchMove', 194],
      ['touchEnd', 0],
    ]) {
      await cd.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y: 210 }] : [] })
      await page.waitForTimeout(240)
    }
    assert((await Ev(() => B.p.x)) > start)
    assert.equal(await Ev(() => pointer), null)
  } else {
    await Ev(() => {
      cv.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 1,
          pointerType: 'touch',
          clientX: 120,
          clientY: 180,
          bubbles: true,
        }),
      )
      cv.dispatchEvent(
        new PointerEvent('pointermove', { pointerId: 1, clientX: 193, clientY: 180, bubbles: true }),
      )
    })
    await page.waitForTimeout(300)
    assert((await Ev(() => B.p.x)) > start)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForFunction(() => mode === 'pause')
  await page.setViewportSize({ width: 844, height: 390 })
  await tap('play')
  await Ev(() => window.dispatchEvent(new Event('blur')))
  assert.equal(await Ev(() => mode), 'pause')
  await tap('home')
  await page.reload()
  const saved = await Ev(() => snapshot)
  await tap('settings')
  await tap('replay')
  assert.deepEqual(await Ev(() => film.scenes.map(shot => shot.id)), opening)
  // Real clock on both engines: the house should advance without any input.
  await page.waitForFunction(() => film.index === 1)
  await page.waitForFunction(() => film.scenes.flatMap(shot => shot.art)
    .every(name => images[name].naturalWidth))
  const cut = await Ev(async () => {
    const pixel = () => [...c.getImageData(cv.width / 2, cv.height / 2, 1, 1).data.slice(0, 3)]
    // Sample the transition at full red and after the last drip leaves.
    film.index = 5
    film.elapsed = 1.94
    render()
    const fullRed = pixel()
    film.elapsed = 3.195
    render()
    const drained = pixel()
    advanceOpening(.02)
    const next = film.scenes[film.index].id
    render()
    const grave = [...c.getImageData(cv.width / 2 - 90, cv.height / 2 - 30, 180, 60).data]
    const graveHasColor = grave.some((value, i) => i % 4 === 0 && Math.abs(value - grave[i + 2]) > 9)
    return { fullRed, drained, graveHasColor, next, rain: !!lastFX.rain }
  })
  assert(cut.fullRed[0] > 25 && cut.fullRed[0] > cut.fullRed[1] * 2)
  assert.deepEqual(cut.drained, [0, 0, 0])
  assert.equal(cut.next, 'grave')
  assert(cut.graveHasColor)
  assert(!cut.rain)
  for (let i = 6; i < opening.length; i++) await page.touchscreen.tap(380, 150)
  assert.deepEqual(await Ev(() => [mode, snapshot, !!lastFX.rise]), ['home', saved, false])
  console.log('The opening advances on its own, cuts to black before the muted-color grave, and replays without changing the save')
  await tap('continue')
  assert.equal(await Ev(() => mode), 'play')
  assert.deepEqual(await Ev(() => [R.hp, stats().max, ...R.body]), [30, 30, -1, -1, -1, -1])
  // A returning player may have both a saved run and the intro flag.
  await page.reload()
  assert(await Ev(() => M.intro && !!R))
  await tap('new')
  assert.equal(await Ev(() => mode), 'confirm')
  await tap('begin')
  assert.deepEqual(await Ev(() => [mode, film.kind, film.watch, film.index, film.scenes.map(shot => shot.id)]),
    ['story', 'opening', false, 0, opening])
  await page.waitForFunction(() => images['opening-ink'].naturalWidth && film.elapsed > .3)
  assert(await Ev(() => {
    const pixels = c.getImageData(cv.width / 2 - 40, cv.height / 2 - 40, 80, 80).data
    return pixels.some((value, i) => i % 4 === 0 && value > 80)
  }))
  for (let i = 0; i < opening.length; i++) await page.touchscreen.tap(380, 150)
  await page.waitForFunction(() => mode === 'play' && !waitingForArt)
  assert(await Ev(() => headOnly() && R.hp === 30 && M.runs === 2 && !lastFX.rise))
  console.log('Returning player sees the revised house and all eight scenes on confirmed New Game')
  await page.setViewportSize({ width: 1280, height: 720 })
  await Ev(async () => {
    await Promise.all(
      Object.keys(media)
        .filter((n) => !media[n].endsWith('mp3'))
        .map((n) => img(n).decode()),
    )
  })
  const inkArt = await Ev(() => {
    const cells = new Set([artCell('heads', 0)[1], artCell('foes', 15, true)[1]])
    for (let id = 0; id < foeNames.length; id++) {
      const [sheet, cell] = artCell('foes', id)
      const sprite = tile('foes', id)
      if (!sprite || sprite[0] !== images[sheet]) throw Error('Wrong illustration for ' + id)
      if (!icon('foes', id).includes(url(sheet))) throw Error('Bestiary differs for ' + id)
      if (sheet === 'actors-ink') {
        cells.add(cell)
      } else if (sheet !== 'ink-foes' && sheet !== 'ink-stag') throw Error('Missing ink enemy ' + id)
    }
    return { cells: [...cells].sort((a, b) => a - b),
      box: artCell('foes', 15)[1], sack: artCell('foes', 15, true)[1] }
  })
  assert.deepEqual(inkArt, { cells: Array.from({ length: 37 }, (_, i) => i), box: 15, sack: 36 })
  console.log('All 37 original ink cells and seven new enemies render in battle and the bestiary')
  const inkWorld = await Ev(() => {
    for (const [name, cells] of [['ink-props', 16], ['ink-landmarks', 16], ['ink-routes', 8]]) {
      for (let i = 0; i < cells; i++) {
        const [, x, y, w, h] = tile(name, i)
        if (x + w > images[name].width || y + h > images[name].height || w < 6 || h < 6)
          throw Error('Bad map asset bounds: ' + name + '/' + i)
      }
    }
    const oldStage = R.s, oldType = R.type, backdrops = []
    for (const type of [0, 9, 2, 3, 4, 5]) {
      R.type = type
      for (R.s = 0; R.s < chapters.length; R.s++) backdrops.push(roomBackdrop())
    }
    R.type = oldType
    R.s = oldStage
    return new Set(backdrops).size
  })
  assert.equal(inkWorld, 14)
  const inkInventory = await Ev(() => {
    const cells = new Set()
    for (const { id } of items) {
      const [sheet, cell] = artCell('item', id)
      const [image, x, y, w, h] = tile('item', id)
      if (image !== images[sheet] || !icon('item', id).includes(url(sheet)) ||
          x + w > image.width || y + h > image.height || w < 8 || h < 8)
        throw Error('Wrong ink item bounds or icon for ' + id)
      cells.add(sheet + '/' + cell)
    }
    return cells.size
  })
  assert.equal(inkInventory, 100)
  console.log('All 100 ink items use the same sprite in rooms, inventory and the bestiary')
  const changed = await Ev(() => {
    c.save()
    c.resetTransform()
    let n = 0
    for (let art = 0; art < foeNames.length; art++) {
      function sample(t) {
        c.clearRect(0, 0, 200, 200)
        animateMonster({
          art, x: 100, st: [], cd: 1.2, seq: 0, stride: t * 7, pace: 1,
          motionTime: t, swing: 0, flash: 0, facing: 1,
        }, 136, 175)
        return c.getImageData(0, 0, 200, 200).data
      }
      let first = sample(0), second = sample(.21), diff = 0
      for (let i = 3; i < first.length; i += 4)
        if (Math.abs(first[i] - second[i]) > 10) diff++
      if (diff > 40) n++
    }
    c.restore()
    return n
  })
  assert.equal(changed, 47)
  const combatArt = await Ev(() => {
    const seed = R.seed, seen = new Set(), atlasTile = tile
    const before = c.getTransform().toString(), alpha = c.globalAlpha
    const radii = [], arc = c.arc
    try {
      tile = (name, id) => {
        const sprite = atlasTile(name, id)
        if (!sprite) throw Error('Missing combat art ' + name + '/' + id)
        if (['strikes', 'reactions', 'fx'].includes(name)) {
          if (sprite[0] !== images['ink-' + name]) throw Error('Wrong combat sheet ' + name)
          if (name !== 'fx') seen.add(name + '/' + id)
        }
        return sprite
      }
      c.arc = function(x, y, r, ...args) {
        radii.push(r)
        return arc.call(c, x, y, r, ...args)
      }
      for (const time of [.1, .3, .8]) {
        drawWarning({x:100, y:120, r:52, t:time})
        drawWard(128, 128, time)
        for (const type of ['beam','lash','bite'])
          paintHeadAttack({type, x:190, y:110, t:time}, 48, 110, 76, 0)
        for (const f of [0,1,2,3,6,9,11,13,20,27])
          drawProjectile({f, enemy:f===27, born:0, speed:110, a:.4, x:140, y:105, r:7}, time)
        for (const id of [4,7,8,10,12,14,15,16,17,18,20,22,23,24,25,26,28,29,30,31,32,33,34,35])
          drawEffect({x:120,y:120,id,size:90,life:1-time,ttl:1,a:.4})
      }
      return [seen.size, seed === R.seed, c.getTransform().toString() === before,
        c.globalAlpha === alpha, radii.length === 6 && radii.every(r => r === 52)]
    } finally {
      tile = atlasTile
      c.arc = arc
    }
  })
  assert.deepEqual(combatArt, [24, true, true, true, true])
  console.log('24 combat sprites, fixed warning radius, seed and drawing state OK')
  const cutRows = await Ev(() => {
    const previous = film, draw = c.drawImage
    const rows = []
    c.save()
    try {
      c.drawImage = (image, sx, sy) => rows.push(Math.round((sy - 4) / (image.height / 2)))
      for (const name of ['graveyard', 'finale']) {
        for (let i = 0; i < 6; i++) {
          film = { kind: name, index: 0, scenes: [[name, i]], at: clock }
          drawStory()
        }
      }
    } finally {
      c.drawImage = draw
      film = previous
      c.restore()
    }
    return rows
  })
  assert.deepEqual(cutRows, [0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1])
  const scrolling = await Ev(() => {
    const results = []
    for (const { dx, dy } of cardinal) {
      R.shape = dx ? 1 : 2
      R.clear = true
      resetBoard()
      Object.assign(B.p, { x: 480, y: 292 })
      Object.assign(B.focus, { x: 480, y: 292 })
      const room = B, before = roomView(), transform = c.getTransform().toString()
      // Measure a fixed distance inside the room. At running speed a fixed
      // frame count would cross the exit and reset the camera.
      const travel = () => (B.p.x - 480) * dx + (B.p.y - 292) * dy
      for (let n = 0; n < 360 && B === room && travel() < (dx ? 640 : 340); n++)
        stepBoard(1 / 60, dx, dy)
      const after = roomView()
      drawBattle()
      results.push(
        B === room && travel() >= (dx ? 640 : 340),
        dx ? B.p.x < 0 || B.p.x > 960 : B.p.y < 0 || B.p.y > 540,
        (after.x - before.x) * dx + (after.y - before.y) * dy > 120,
        B.p.x > after.x && B.p.x < after.x + after.w &&
          B.p.y > after.y && B.p.y < after.y + after.h,
        c.getTransform().toString() === transform,
      )
    }
    stage(0)
    return results
  })
  assert.deepEqual(scrolling, Array(20).fill(true))
  console.log('Travel beyond all four former limits, camera follow and fixed HUD transform OK')
  const perspective = await Ev(() => {
    const santa = drawSanta, prop = drawSetting, foe = monster, draw = c.drawImage
    const order = [], uprightRatios = [], alphas = []
    function inspect(y) {
      order.push(y)
      const m = c.getTransform()
      uprightRatios.push(Math.abs(m.d / m.a - 1))
    }
    try {
      R.shape = 3
      R.type = 0
      resetBoard()
      B.en = [{ y: 102, r: 19 }, { y: 432, r: 35 }]
      drawSanta = () => inspect(B.p.y + 23)
      drawSetting = o => inspect(o.y)
      monster = e => inspect(e.y + e.r)
      drawBattle()
      const stone = roomSetting().find(o => o.obstacle)
      B.en = []
      c.drawImage = function (image, ...args) {
        if (image === tile(stone.sheet, stone.id)[0]) alphas.push(c.globalAlpha)
        return draw.call(c, image, ...args)
      }
      B.p.x = stone.x
      B.p.y = stone.y - 35
      prop(stone)
      B.p.x += 300
      prop(stone)
      R.drops = [{ x: stone.x, y: stone.y - 20, cost: 10 }]
      prop(stone)
      return [
        !c.imageSmoothingEnabled,
        order.length === roomSetting().length + 3 && order.every((y, i) => !i || order[i - 1] <= y),
        uprightRatios.every(delta => delta < .001),
        alphas[0] < .5 && alphas[1] === 1 && alphas[2] < .5,
      ]
    } finally {
      drawSanta = santa
      drawSetting = prop
      monster = foe
      c.drawImage = draw
      stage(0)
    }
  })
  assert.deepEqual(perspective, [true, true, true, true])
  console.log('Nearest-neighbour pixels, depth order, aspect and foreground visibility OK')
  const accents = await Ev(() => {
    R.shape = 1
    R.type = 0
    resetBoard()
    B.p.x = B.focus.x = 480.295
    const plain = roomView(), px = plain.x * cv.width / plain.w
    B.contact = { at: B.time, a: 0, heavy: false }
    const light = roomView()
    B.contact.heavy = true
    const strong = roomView()
    B.time += .2
    const stable = roomView()
    const seed = R.seed, transform = c.getTransform().toString()
    for (let art = 0; art < 47; art++)
      drawEffect({ art, kind: 'fall', id: 25, size: 80, ttl: 1, life: .6, x: 120, y: 120, a: 0 })
    const result = [
      Math.abs(px - Math.round(px)) < 1e-6,
      plain.x === light.x && stable.x === plain.x,
      reducedMotion.matches ? strong.x === plain.x : strong.x < plain.x,
      remains.length === 47 && new Set(remains).size === 9,
      seed === R.seed && transform === c.getTransform().toString(),
    ]
    stage(0)
    return result
  })
  assert.deepEqual(accents, Array(5).fill(true))
  console.log('Pixel camera, heavy hits and all 47 death effects without changes to gameplay RNG OK')
  // Measure the actual display scale, including the browser's final stretch
  // of the backing buffer. Checking just the canvas matrix misses that step.
  for (const height of ['509px', '396px', '509px', '']) {
    await setHeight(height)
    const visible = await Ev(() => {
      const box = cv.getBoundingClientRect()
      const santa = drawSanta, prop = drawSetting, foe = monster, map = miniMap
      const results = {}
      function measure(name) {
        const m = c.getTransform()
        const x = m.a * box.width / cv.width
        const y = m.d * box.height / cv.height
        results[name] = Math.abs(x / y - 1) < .001
      }
      try {
        B.en = [{x: 320, y: 320, r: 18}]
        drawSanta = () => measure('santa')
        drawSetting = () => measure('props')
        monster = () => measure('foes')
        miniMap = () => measure('map')
        render()
        const from = coords({clientX: 100, clientY: 100})
        const to = coords({clientX: 130, clientY: 130})
        results.touch = Math.abs(to.x - from.x - to.y + from.y) < .001
        return results
      } finally {
        drawSanta = santa
        drawSetting = prop
        monster = foe
        miniMap = map
        stage(0)
      }
    })
    assert.deepEqual(visible, { santa: true, props: true, foes: true, map: true, touch: true })
  }
  console.log('CSS toolbar changes, wide screens, visible pixel aspect and touch alignment OK')
  const signs = await Ev(() => {
    const originalStamp = stamp, originalInk = ink
    const labels = [], markers = []
    try {
      stamp = (ctx, sheet, id, x, y, size, ...args) => {
        if (sheet === 'ui' && [28, 29, 32, 33].includes(id)) throw Error('old door/lock graphics')
        if (size >= 60 && ['ink-props', 'ink-landmarks', 'foes'].includes(sheet))
          markers.push(sheet + '/' + id)
        return originalStamp(ctx, sheet, id, x, y, size, ...args)
      }
      ink = (label, ...args) => {
        if (rooms.some((name) => label.startsWith(name))) labels.push(label)
        originalInk(label, ...args)
      }
      for (const type of [0, 1]) {
        R.type = type
        hud()
      }
      R.type = 0
      R.clear = true
      B.time = 2
      for (let type = 0; type < 10; type++) {
        B.route.exits = [{ ...cardinal[0], ...roomGate(0), dir: 0, type }]
        drawExits()
      }
      stage(0)
      return [labels, markers]
    } finally {
      stamp = originalStamp
      ink = originalInk
    }
  })
  assert.deepEqual(signs[0], [])
  assert.equal(signs[1].length, 10)
  assert.equal(new Set(signs[1]).size, 10)
  assert.match(signs[1][9], /^foes\/(36|37)$/)
  console.log('All ten destinations are image-only, without door or lock sprites')
  for (const [dir, key] of ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].entries()) {
    await page.evaluate((dir) => {
      stage(0)
      R.clear = true
      R.routeSeed = 0
      while (chartRoute(R).exits[0].dir !== dir) R.routeSeed++
      resetBoard()
      const {dx, dy} = cardinal[dir]
      const {x, y} = roomGate(dir)
      Object.assign(B.p, { x: x - dx * 80, y: y - dy * 80 })
      B.time = 1
    }, dir)
    await page.keyboard.down(key)
    await page.waitForFunction(() => R.step === 1)
    await page.keyboard.up(key)
    assert.equal(await Ev(() => B.route.entry), (dir + 2) % 4)
  }
  console.log('47 animated sprites and 4 keyboard exits OK')
  for (let i = 0; i < 6; i++) {
    await page.evaluate((s) => {
      R.body = [24, 25, 6, 15]
      R.hp = 100
      stage(s)
      B.en.forEach((e) => (e.wind = 0))
      B.p.walk = 1
    }, i)
    await shot('stage' + (i + 1))
  }
  await Ev(() => {
    R.path = [0, 0]
    enter(0)
  })
  await shot('tailor')
  await tap('leave')
  await Ev(() => {
    R.coins = 500
    enter(0)
  })
  await shot('shop')
  await Ev(() => {
    Object.assign(B.p, { x: R.drops[0].x, y: 278 })
  })
  await tap('buy')
  let coins = await Ev(() => R.coins)
  assert(coins < 500)
  await page.reload()
  await tap('continue')
  assert.deepEqual(await Ev(() => [R.coins, R.drops.length]), [coins, 4])
  await Ev(() => {
    R.path = [0, 0, 0, 0, 0, 0, 0]
    enter(0)
    B.en[0].wind = 0
  })
  await shot('boss')
  await Ev(() => {
    R.hp = 1
    take(999, B.en[0])
  })
  await page.waitForFunction(() => mode === 'story')
  for (let i = 0; i < 5; i++) await page.touchscreen.tap(460, 160)
  assert.equal(await Ev(() => M.deaths), 1)
  assert(await Ev(() => headOnly() && R.hp === 30 && stats().max === 30))
  let crossed = await Ev(() => {
    let rooms = 0
    while (mode !== 'story' && rooms < 49) {
      rooms++
      if (mode === 'puzzle' || mode === 'tailor' || mode === 'rest' || mode === 'event') finishRoom()
      while (!R.clear) {
        B.en.forEach((e) => {
          e.wind = 0
          e.hp = 0
        })
        stepBoard(0.016, 0, 0)
        if (B.gap > 0) {
          B.gap = 0
          wave()
        }
      }
      if (R.drops.some((d) => d.choice)) {
        let d = R.drops.find((x) => x.choice)
        Object.assign(B.p, { x: d.x, y: d.y })
        B.near = d
        buy()
      }
      let g = gates()[0]
      B.time += 1
      Object.assign(B.p, { x: g.x, y: g.y, walk: 1 })
      travel()
      if (mode === 'memory') nextStage()
    }
    return [rooms, mode, film.kind]
  })
  assert.deepEqual(crossed, [48, 'story', 'ending'])
  await shot('ending')
  for (let i = 0; i < 6; i++) await page.touchscreen.tap(465, 180)
  assert.equal(await Ev(() => mode), 'credits')
  await tap('home')
  assert(await Ev(() => M.intro && !R))
  await tap('new')
  assert.deepEqual(await Ev(() => [mode, film.kind, film.index, film.scenes[0].id]),
    ['story', 'opening', 0, 'home'])
  await page.keyboard.press('Escape')
  assert.equal(await Ev(() => mode), 'play')
  await page.reload()
  await tap('book')
  await shot('book')
  let clips = await Ev(async () => {
    let n = 0
    for (let k of Object.keys(media))
      if (media[k].endsWith('.mp3')) {
        let b = await buffer(k)
        if (b?.duration > 1) n++
      }
    return n
  })
  console.log(
    w ? 'WebKit' : 'Chromium',
    '48 rooms, touch, rotation, purchase, reload, death, ending OK, decoded',
    clips,
    'audio files',
    errors,
  )
  assert.equal(clips, 16)
  assert.deepEqual(errors, [])
  if (!process.env.BASE) {
    const html = fs.readFileSync('out/Christmas_in_Pieces.html', 'utf8')
    await page.goto('about:blank')
    await page.setContent(html)
    await page.waitForFunction(() => images.cover.naturalWidth > 0)
    await tap('new')
    for (let i = 0; i < opening.length; i++) await page.touchscreen.tap(360, 150)
    await page.waitForFunction(() => mode === 'play' && images.parts2.naturalWidth > 0 && source)
    assert.deepEqual(errors, [])
    console.log('inline build OK')
  }
  await browser.close()
})().catch((e) => {
  console.error(e.stack)
  process.exit(1)
})
