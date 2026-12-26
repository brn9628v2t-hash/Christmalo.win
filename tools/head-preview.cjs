// Visual regression at 60 simulation ticks/sec. Choose a reproducible seed with
// left and right paths, play the full first fight and omit its middle in the clip.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
;(async () => {
  const browser = await chromium.launch({executablePath: '/usr/bin/chromium', args:['--no-sandbox']})
  const page = await browser.newPage({viewport:{width:1280,height:720}})
  await page.addInitScript(() => { window.requestAnimationFrame = () => 1 })
  await page.goto(process.env.BASE || 'http://127.0.0.1:3000/')
  await page.evaluate(async () => {
    const seed = Number(location.hash.slice(1)) || 42
    Math.random = () => seed / 4294967296
    startRun()
    await Promise.all(roomArt.map((n) => img(n).decode()))
    roomReady()
    while (B.assemble > 0) stepBoard(1 / 60, 0, 0)
    render()
  })
  const dir = process.argv[2]
  if(dir) fs.mkdirSync(dir, {recursive:true})
  const snap = (name) => page.screenshot({ path:'docs/screens/'+name+'.png' })
  const total = await page.evaluate(() => [R.shape, R.waves, ...gates().map(g => g.dir)])
  console.log('shape waves paths', total)
  let frame = 0
  async function take(n) {
    const shot = await page.evaluate(({n, capture}) => {
      const advance = () => {
        if (B.dead) throw Error('test player died')
        const e = nearest(B.p)
        let a = e ? angle(B.p, e) : 0
        let d = e ? dist(e, B.p) - e.r : 150
        let drift = clamp((d - 155) / 55, -1.3, 1)
        let x = Math.cos(a) * drift - Math.sin(a) * .96
        let y = Math.sin(a) * drift + Math.cos(a) * .96
        if (B.p.x < 118) x += 1.2
        if (B.p.x > 842) x -= 1.2
        if (B.p.y < 140) y += 1.2
        if (B.p.y > 430) y -= 1.2
        if (B.time < .93) { x = -1; y = 0 }
        if (R.clear) { x = 0; y = 0 }
        clock += 1/60
        stepBoard(1/60, x, y)
      }
      if (n === -1) {
        for(let i=0; i<6000 && !R.clear; i++) advance()
        if(!R.clear) throw Error('timeout')
      } else for(let i=0;i<n;i++) advance()
      render()
      return {
        lash:B.tongue?.t || 0, length:B.tongue ? dist(B.p,B.tongue) : 0,
        stains:B.stains.length, coins:R.coins, hp:R.hp, time:B.time,
        picture:capture && cv.toDataURL('image/jpeg',.95).split(',')[1]
      }
    },{n,capture:!!dir})
    if(dir) fs.writeFileSync(dir + '/' + frame++ + '.jpg', Buffer.from(shot.picture,'base64'))
    delete shot.picture
    return shot
  }
  let found = false
  for (let i = 0; i < 128; i++) {
    const shot = await take(3)
    if(!found && shot.lash > .13 && shot.lash < .22 && shot.length > 117 && shot.stains >= 3) {
      await snap('tongue')
      found = true
      console.log('tongue', shot)
    }
    if(i === 17) await snap('head-start')
  }
  assert(found)
  console.log('cleared',await take(-1))
  for(let i=0; i<61; i++) await take(3)
  await snap('active-paths')
  await browser.close()
})().catch(e => {console.error(e);process.exit(1)})
