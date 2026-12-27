const { chromium } = require('playwright')
const fs = require('node:fs')

;(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  await page.addInitScript(() => { window.requestAnimationFrame = () => 1 })
  await page.goto(process.env.BASE || 'http://127.0.0.1:3078/')
  await page.evaluate(async () => {
    startRun()
    B.assemble = 0
    B.titleIntro = false
    B.en = []
    B.p.x = 480
    B.p.y = 310
    await Promise.all(roomArt.map((name) => img(name).decode()))
    roomReady()
  })
  const dir = process.argv[2] || '/tmp/locomotion-preview'
  fs.mkdirSync(dir, { recursive: true })
  for (const [name, body] of [
    ['head', [-1, -1, -1, -1]],
    ['torso', [0, -1, -1, -1]],
    ['arm', [-1, 1, -1, -1]],
    ['legs', [-1, 1, -1, 3]],
  ]) {
    await page.evaluate((parts) => {
      R.body = parts
      B.hop = 0
      B.landing = 0
      B.stains = []
      Object.assign(B.p, { walk: 0, stride: 0, lean: 0, pace: 0 })
    }, body)
    for (let j = 0; j < 72; j++) {
      const png = await page.evaluate((i) => {
        clock += 1 / 60
        B.time += 1 / 60
        move(1 / 60, 1, 0)
        B.p.x = 480
        render()
        if (![5, 20, 30, 41, 54, 58, 62, 68].includes(i)) return null
        const frame = document.createElement('canvas')
        frame.width = 260
        frame.height = 185
        frame.getContext('2d').drawImage(cv, 350, 213, 260, 185, 0, 0, 260, 185)
        return frame.toDataURL('image/png').split(',')[1]
      }, j)
      if (png) fs.writeFileSync(`${dir}/${name}-${j}.png`, Buffer.from(png, 'base64'))
    }
  }
  await browser.close()
})().catch((error) => { console.error(error); process.exitCode = 1 })
