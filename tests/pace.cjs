const engine = require('./engine.cjs')

engine(() => {
  for (const hz of [30, 60, 120]) {
    init()
    const h = 1 / hz, p = B.p, start = p.x
    const near = (a, b) => assert(Math.abs(a - b) < 1e-6, a + ' vs ' + b)
    advancePlay(h, 1, 0)
    near(p.x - start, 141.75 * h)
    near(B.time, h)
    B.obs = []
    for (let i = 1; i < hz / 2; i++) advancePlay(h, 1, 0)
    near(p.x - start, 141.75 / 2)
    assert(!B.tongue)
    R.clear = true
    const mid = p.x
    advancePlay(h, 1, 0)
    near(p.x - mid, 141.75 * 1.3 * h)
    const full = p.x
    advancePlay(h, .5, 0)
    near(p.x - full, 141.75 * .5 * h)
    const released = p.x
    advancePlay(h, 0, 0)
    near(p.x, released)
    near(p.run, 0)
  }
  init()
  B.en = []
  R.waves = 2
  stepBoard(1 / 60, 0, 0)
  assert.equal(B.gap, .48)
  for (let i = 0; i < 29; i++) stepBoard(1 / 60, 0, 0)
  assert.equal(B.wave, 2)
  assert(B.en.length && B.en.every(e => e.wind === .62))
  assert.equal(beamInterval, 1.08)
  assert.equal(lashInterval, .64)
  assert.equal(armInterval(6), 1.17)
  assert(parts[25].desc.endsWith('1.17초'))
  assert.equal(warningDuration, 1.18)
  console.log('Immediate input, full and partial stick travel, next wave and attack timing OK')
})

// Same 60 room seeds each run. Include the hit pause, as in a live 60 Hz frame.
engine(() => {
  let attacks = 0, seconds = 0, clears = 0
  const trials = 60
  for (let i = 0; i < trials; i++) {
    init()
    let first = 0, frames = 0
    while (!R.clear && !B.dead && frames < 90 * 60) {
      auto(2, 1 / 60, advancePlay)
      frames++
      if (!first && B.tongue) first = frames
    }
    assert(first > 0 && first <= 45, 'first attack should start within 0.75s')
    attacks += first / 60
    seconds += frames / 60
    if (R.clear) clears++
  }
  console.log({ trials, clears, firstAttack: attacks / trials, firstRoom: seconds / trials })
})

engine(() => {
  for (const reduced of [false, true]) {
    init()
    startRun(true)
    const { x, duration } = B.emergence
    const realDuration = duration / (reduced ? 3 : 1)
    advancePlay(realDuration - .1, 1, 0, reduced)
    assert(emerging())
    assert.equal(B.p.x, x)
    assert.equal(B.time, 0)
    assert.equal(B.en.length, 0)
    advancePlay(.125, 1, 0, reduced)
    assert(!emerging())
    assert.equal(B.wave, 1)
    assert(B.p.x > x + 61)
    assert(Math.abs(B.time - .025) < 1e-8)
    resumeRoom()
    assert(!B.emergence)
  }
  console.log('First-entry emergence locks combat, respects reduced motion and does not replay on resume')
})
