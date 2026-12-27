require('./engine.cjs')(() => {
  init()
  assert(headOnly())
  assert.equal(R.hp, 30)
  assert(B.titleIntro)
  load()
  resumeRoom()
  assert(headOnly())
  const p = B.p, dt = 1 / 60
  B.en = []
  enemy(2, false, false, {x:p.x+162, y:p.y})
  const e = B.en[0]
  e.wind = 0
  e.speed = 0
  e.cd = 10
  for (let i=0;i<8;i++) stepBoard(dt, 0, 0)
  assert.equal(B.tongue.target, e)
  assert.equal(e.hp, e.max)
  for (let i=0;i<20;i++) stepBoard(dt, 0, 0)
  assert.equal(B.tongue, null)
  assert.equal(e.hp, e.max - 17)
  assert.equal(B.stains.length, 0)
  // Idle bouncing continues after release.
  for(let i=0;i<10;i++) stepBoard(dt, -1, 0)
  assert(B.hop > 0)
  for(let i=0;i<45;i++) stepBoard(dt, 0, 0)
  assert.equal(B.stains.length, 1)
  assert(B.hop > 0)
  assert(B.stains[0].x >= p.x)
  e.hp = 0
  assert(dist(p,e) > 90)
  kills()
  const earned = R.coins
  assert(earned > 0)
  assert.equal(B.coinGain,earned)
  assert(!B.loot.some((q) => q.coin))
  kills()
  clearBattle()
  assert.equal(R.coins,earned)
  assert.equal(R.drops.length,1)
  assert.equal(R.drops[0].id,25)
  load()
  resumeRoom()
  assert.equal(R.coins,earned)
  assert(headOnly())
  const part = R.drops[0]
  Object.assign(B.p, {x:part.x, y:part.y})
  B.near = part
  buy()
  load()
  resumeRoom()
  assert.deepEqual(R.body, [-1,25,-1,-1])
  assert.equal(R.coins,earned)
  assert.equal(R.drops.length,0)
  passDoor(0)
  clearBattle()
  assert.equal(R.drops[0].id, 24)
  receive(R.drops[0])
  save()
  load()
  assert.deepEqual(R.body,[24,25,-1,-1])
  startRun()
  assert(headOnly())
  assert.equal(R.coins,0)
  console.log('Head-only start/revival, tongue timing, landing, instant coins, arm & torso, reload OK')
})

require('./engine.cjs')(() => {
  init()
  B.en = []
  for (let i = 0; i < 55; i++) hopHead(1/60)
  assert.equal(B.stains.length, 1)
  assert(B.landing > 0)
  function dummy(dx,dy=0) {
    enemy(2,false,false,{x:B.p.x+dx,y:B.p.y+dy})
    const e = B.en.at(-1)
    Object.assign(e,{wind:0,hp:100})
    return e
  }
  const front = dummy(300), back = dummy(380), side = dummy(320,90)
  tongueAttack(.22)
  assert.equal(B.tongue.type,'beam')
  assert.equal(front.hp,100)
  tongueAttack(.04)
  tongueAttack(.16)
  assert.deepEqual(B.en.map(e=>e.hp),[86,86,100])
  B.cd[0] = 0
  const close = dummy(25)
  R.hp = 30
  tongueAttack(.16)
  assert.equal(B.tongue.type,'bite')
  assert.equal(close.hp,77)
  assert.equal(R.hp,31)
  tongueAttack(.25)
  B.cd[0] = 0
  B.en = []
  R.body[1] = 1
  const left = dummy(110), right = dummy(115,25), behind = dummy(-150)
  tongueAttack(.16)
  assert.equal(B.tongue.type,'lash')
  assert(left.hp < 100 && left.hp > 83 && right.hp === left.hp)
  assert.equal(behind.hp,100)
  assert(left.x > B.p.x+110)
  console.log('Idle bounce, piercing beam, bite recovery and armed cone lash OK')
})

require('./engine.cjs')(() => {
  init()
  const dt = 1 / 60
  assert.equal(locomotionMode(R.body), 'bounce')
  for (let i = 0; i < 55; i++) hopHead(dt)
  assert(B.landing > 0)
  R.body = [0, -1, -1, -1]
  assert.equal(locomotionMode(R.body), 'bounce')
  const old = B.hop
  hopHead(dt)
  assert(B.hop > old)
  assert.equal(B.stains.length, 1)
  R.body = [-1, 1, -1, -1]
  assert.equal(locomotionMode(R.body), 'crawl')
  hopHead(dt)
  assert.equal(B.hop, 0)
  assert.equal(B.landing, 0)
  R.body = [-1, 1, -1, 3]
  assert.equal(locomotionMode(R.body), 'walk')
  console.log('Bounce, arm crawl and leg walk modes OK')
})
