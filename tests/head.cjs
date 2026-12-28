require('./engine.cjs')(() => {
  init()
  for (const hp of [21, 50]) {
    R.hp = hp
    save()
    load()
    assert.equal(R.hp, Math.min(hp, 30))
    assert.equal(stats().max, 30)
  }
  receive({ kind: 'item', id: 0 })
  save()
  load()
  assert.equal(stats().max, 45)
  assert.equal(R.hp, 45)
  receive({ kind: 'part', id: 25 })
  receive({ kind: 'part', id: 24 })
  const equipped = stats().max
  assert(equipped > 45)
  save()
  assert(validStorage)
  load()
  assert.equal(R.hp, equipped)
})
require('./engine.cjs')(() => {
  init()
  assert(headOnly())
  assert.equal(R.hp, 30)
  assert.equal(stats().max, 30)
  heal(20)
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
  R.hp = 27
  tongueAttack(.16)
  assert.equal(B.tongue.type,'bite')
  assert.equal(close.hp,77)
  assert.equal(R.hp,28)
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

require('./engine.cjs')(() => {
  let reference
  for (const hz of [30, 60, 120]) {
    init()
    R.body = [0, 1, 2, 3]
    B.obs = []
    const p = B.p, h = 1 / hz
    for (let i = 0; i < hz / 2; i++) move(h, .65, 0)
    const sample = [p.x, p.stride, p.pace, p.lean]
    reference ??= sample
    sample.forEach((v, i) => assert(Math.abs(v - reference[i]) < 1e-7))
    assert(p.stride > 0 && p.pace > .5 && p.lean > .5)
    p.x = roomBounds().right
    const stride = p.stride, pace = p.pace
    move(h, 1, 0)
    assert(p.pace > 0 && p.pace < pace)
    for (let i = 0; i < hz / 2; i++) move(h, 1, 0)
    assert.equal(p.stride, stride)
    assert(p.lean < .002 && p.pace < .002)
  }
  init()
  R.body[1] = 1
  B.en = []
  enemy(0, false, false, { x: B.p.x + 75, y: B.p.y })
  const e = B.en[0]
  e.wind = 0
  attack(1, 1 / 60)
  const origin = e.x
  knockback(e, 0, 18)
  B.time += .04
  const shown = e.x + e.push.x * pushWeight(e)
  assert(shown > origin && shown < e.x)
  knockback(e, Math.PI, 12)
  assert.equal(e.x + e.push.x * pushWeight(e), shown)
  e.hp = 0
  kills()
  clearBattle()
  assert.equal(B.en.length, 0)
  assert.equal(B.fallen.length, 1)
  assert.equal(B.attack[1], 1)
  for (let i = 0; i < 30; i++) stepBoard(1 / 60, 0, 0)
  assert.equal(B.fallen.length, 0)
  assert.equal(B.attack[1], 0)
  console.log('Stride at 30/60/120 Hz, wall stop, chained impacts and post-battle recovery OK')
  for (const hz of [30, 60, 120]) {
    init()
    B.gap = 5
    B.en = []
    accent(0, false)
    assert.equal(B.hold, .025)
    accent(Math.PI, true)
    assert.equal(B.hold, .045)
    advancePlay(.04, 0, 0)
    assert.equal(B.time, 0)
    assert.equal(B.gap, 5)
    for (let i = 0; i < hz / 2; i++) {
      if (i === 3) accent(0, false)
      advancePlay(1 / hz, 0, 0)
    }
    assert(Math.abs(B.time - .495) < 1e-7)
    accent(0, true)
    advancePlay(.03, 0, 0, true)
    assert(Math.abs(B.time - .525) < 1e-7)
  }
  init()
  B.en = []
  enemy(5, false, false, { x: B.p.x + 120, y: B.p.y })
  const tree = B.en[0]
  tree.wind = 0
  hit(tree, 1, -1, -1, Math.PI)
  B.time += .055
  assert(recoilOffset(tree) > 0 && tree.impact.a === Math.PI)
  B.time += .2
  assert.equal(recoilOffset(tree), 0)
  tree.hp = 0
  kills()
  assert(B.fx.some(f => f.kind === 'fall' && f.art === 5))
  console.log('Hit pause timing, reduced motion, recoil and enemy-specific debris OK')
})
