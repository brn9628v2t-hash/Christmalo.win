// Capture the real canvas at deterministic timestamps with a staged first wave.
// The jump to the cleared state is for comparing the sealed and open passages.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
;(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  await page.addInitScript(() => { window.requestAnimationFrame = () => 1 })
  await page.goto(process.env.BASE || 'http://127.0.0.1:3000/')
  await page.evaluate(async () => {
    startRun()
    R.seed = 7018
    R.body = [24, 25, 6, 15]
    R.path = [0]
    enter(0)
    R.routeSeed = 0
    while (chartRoute(R).entry !== 0) R.routeSeed++
    R.shape = 0
    resetBoard()
    B.wave = 1
    B.p.x = 480
    B.p.y = 315
    const spawn = [[215, 280],[615, 169],[720, 287],[305, 417],[568, 413],[400, 175]]
    spawn.forEach(([x, y], i) => {
      enemy(i, false, false, { x, y })
      B.en.at(-1).wind = 0
    })
    await Promise.all(roomArt.map((n) => img(n).decode()))
    roomReady()
    render()
  })
  const snap = (name) => page.screenshot({ path: 'docs/screens/' + name + '.png' })
  await snap('passage-closed')
  const dir = process.argv[2]
  if (dir) fs.mkdirSync(dir, { recursive: true })
  async function record(frames, walking) {
    for (let i = 0; i < frames; i++) {
      const img = await page.evaluate(({walking, i, capture}) => {
        if (mode !== 'play') return
        for (let s = 0; s < 3; s++) {
          clock += 1 / 60
          let moving = walking && R.step === 1 && i > 46
          let angleToDoor = moving ? angle(B.p, gates().find((g) => g.dir === 3)) : 0
          stepBoard(1 / 60, moving ? Math.cos(angleToDoor) : 0, moving ? Math.sin(angleToDoor) : 0)
          if (mode !== 'play') break
        }
        render()
        if (capture && mode === 'play') return cv.toDataURL('image/jpeg', .96).split(',')[1]
      }, {walking, i, capture: !!dir})
      if (walking && i === 7) await snap('passage-mid')
      if (walking && i === 32) await snap('passage-open')
      if (dir) {
        const dest = dir + '/' + (i + (walking ? 78 : 0)) + '.jpg'
        if (img) fs.writeFileSync(dest, Buffer.from(img, 'base64'))
        else await page.screenshot({path:dest,quality:96})
      }
    }
  }
  await record(78, false)
  await page.evaluate(() => {
    B.en = []
    B.p.x = 480
    B.p.y = 303
    B.p.inv = 0
    B.attack = [0,0,0]
    B.shots = B.warn = B.fx = B.loot = []
    R.drops = []
    finishRoom()
    until = 0
    roomReady()
    render()
  })
  const route = await page.evaluate(() => B.route)
  console.log('Directions', route.exits.map((g) => [g.dir, g.type]))
  const target = route.exits.find((g) => g.dir === 3)
  await record(136, true)
  const outcome = await page.evaluate(() => [R.step, R.type, B.route.entry])
  assert.deepEqual(outcome, [2, target.type, 1])
  await browser.close()
})().catch((e) => { console.error(e); process.exit(1) })
