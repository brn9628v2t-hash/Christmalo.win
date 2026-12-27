const { chromium } = require('playwright')
const fs = require('node:fs')

;(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  await page.addInitScript(() => { window.requestAnimationFrame = () => 1 })
  await page.goto(process.env.BASE || 'http://127.0.0.1:3081/')
  await page.evaluate(async () => {
    startRun()
    B.assemble = 0
    await Promise.all(roomArt.map((name) => img(name).decode()))
    roomReady()
  })
  const dir = process.argv[2] || '/tmp/christmas-room-preview'
  fs.mkdirSync(dir, { recursive: true })
  for (const shape of [0, 1, 2, 3]) {
    const data = await page.evaluate((value) => {
      R.shape = value
      R.clear = false
      resetBoard()
      B.en = []
      B.obs = []
      render()
      return cv.toDataURL('image/png').split(',')[1]
    }, shape)
    fs.writeFileSync(`${dir}/room-${shape}.png`, Buffer.from(data, 'base64'))
  }
  await browser.close()
})().catch((error) => { console.error(error); process.exitCode = 1 })
