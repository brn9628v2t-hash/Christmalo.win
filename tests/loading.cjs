const pw = require('playwright'),
  assert = require('assert/strict')
;(async () => {
  const browser = await pw.chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--no-sandbox'],
  })
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    })
    let failed = false
    await page.route(/\/foes\.webp(?:\?.*)?$/, async (route) => {
      if (failed) return route.continue()
      failed = true
      await route.abort()
    })
    let errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(process.env.BASE || 'http://127.0.0.1:3000/')
    await page.tap('[data-do=new]')
    for (let i = 0; i < 10; i++) await page.touchscreen.tap(380, 140)
    await page.waitForFunction(() => mode === 'missing')
    await page.waitForTimeout(400)
    assert.deepEqual(await page.evaluate(() => [R.hp, B.time]), [30, 0])
    await page.tap('[data-do=retry]')
    await page.waitForFunction(() => mode === 'play' && !waitingForArt && B.time > 0)
    assert.equal(await page.evaluate(() => images.foes.naturalWidth > 0), true)
    assert.deepEqual(errors, [])
    console.log('Missing enemy art stops combat, retry resumes the same room')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
