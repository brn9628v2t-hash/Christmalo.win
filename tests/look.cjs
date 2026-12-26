const pw = require('playwright'),
  fs = require('fs')
;(async () => {
  const w = process.argv[2] === 'wk'
  const browser = await (w ? pw.webkit : pw.chromium).launch({
    executablePath: w
      ? process.env.PLAYWRIGHT_BROWSERS_PATH + '/webkit-2336/pw_run.sh'
      : '/usr/bin/chromium',
    args: w ? [] : ['--no-sandbox'],
  })
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  })
  page.on('pageerror', (e) => console.log('ERROR', e.stack))
  page.on('console', (m) => {
    if (m.type() === 'error') console.log('console', m.text().slice(0, 120))
  })
  page.setDefaultTimeout(6000)
  await page.goto('http://127.0.0.1:3000/')
  const shot = async (s) => {
    await page.waitForTimeout(410)
    await page.screenshot({ path: '../scratch/' + s + (w ? 'wk' : '') + '.png' })
  }
  await shot('cover')
  await page.tap('[data-do=new]')
  await shot('intro')
  for (let i = 0; i < 10; i++) await page.touchscreen.tap(390, 130)
  await page.waitForTimeout(2900)
  await shot('field')
  console.log(await page.evaluate(() => [mode, R?.hp, ctx.state, !!source, B?.time]))
  await page.tap('#pause')
  await shot('pause')
  await browser.close()
})().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
