import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const sharp = require('sharp')
const { pixels } = require('../tools/pixel-art.cjs')
const sample = await pixels(sharp({ create: {
  width: 1, height: 1, channels: 3, background: '#c86432',
} }))
const rgb = await sharp(sample).raw().toBuffer()
assert(Math.abs(rgb[0] - rgb[2] - 150 * .82) <= 5)
const sheets = { heads: 9, foes: 36, boss: 12, props: 16, winter: 16, parts0: 12, parts1: 12, parts2: 12, parts3: 12 }
for (const [name, count] of Object.entries(sheets)) {
  const { metadata, size, cols, rows } = require('../art_source/metadata/' + name + '.json')
  assert.equal(metadata.length, count)
  const { data, info } = await sharp(require('../out/files.json')[name]).ensureAlpha()
    .raw().toBuffer({ resolveWithObject: true })
  assert.equal(info.width, cols * size)
  assert.equal(info.height, rows * size)
  const filled = Array(count).fill(0)
  for (let i = 0; i < info.width * info.height; i++) {
    const a = data[i * 4 + 3]
    assert(a === 0 || a === 255)
    if (a) filled[Math.floor(i / info.width / size) * cols + Math.floor(i % info.width / size)]++
  }
  assert(filled.every(n => n > 30 && n < size ** 2), name + ' sprite coverage')
}
console.log('Muted palette, pixel atlas dimensions, alpha and populated cells OK')
const rig = require('../art_source/metadata/rig.json')
assert.equal(rig.length, 48)
for (let id = 0; id < 48; id++) {
  let m = rig[id]
  assert.equal(m.slot, id % 4)
  assert(fs.existsSync(m.path))
  assert(m.cut[1] > m.cut[0] && m.cut[2] === 1)
}
for (let i = 0; i < 13 ** 4; i++)
  for (let k = 0; k < 4; k++) {
    let f = Math.floor(i / 13 ** k) % 13
    if (f < 12) assert.equal(rig[f * 4 + k].family, f)
  }
for (let path of Object.values(require('../out/files.json'))) {
  assert(fs.statSync(path).size > 2000)
  if (path.endsWith('webp')) await sharp(path).raw().toBuffer()
}
console.log('Atlas references, 28561 slot combinations, media files checked')
require('./engine.cjs')(() => {
  init()
  assert.equal(parts.length, 48)
  assert.equal(items.length, 100)
  assert.equal(items.filter((i) => i.stage === 1).length, 55)
  assert.deepEqual(R.body, [-1, -1, -1, -1])
  assert.equal(events.length, 30)
  assert.equal(foeNames.length, 47)
  direct(2, 0)
  const fighters = [1, 2].map(waveNumber => {
    B.wave = waveNumber
    enemy(3, false, false, { x: 620, y: 300 })
    return B.en.at(-1)
  })
  assert.deepEqual(fighters.map(foe => [foe.art, foe.sack]), [[15, false], [15, true]])
  for (const key of ['max', 'hp', 'damage', 'speed', 'r'])
    assert.equal(fighters[0][key], fighters[1][key])
  for (let i = 0; i < 100; i++) {
    init()
    startRun()
    assert(headOnly())
    reward()
    const d = R.drops[0]
    assert(d.kind === 'part' && [1, 2].includes(d.id % 4))
    assert(parts[d.id].stage <= M.level)
  }
  init()
  R.body = [24, 25, -1, -1]
  swap(0, -1)
  assert.equal(stats().max, 30)
  swap(1, -1)
  assert.equal(family(1), 6)
  let a = B.p.x
  stepBoard(0.02, 1, 0)
  assert(B.p.x > a)
  R.body[2] = 10
  B.en.forEach((e) => {
    e.wind = 0
    e.x = 500
    e.y = 290
  })
  B.cd = [0, 0, 0]
  attack(1, 0.01)
  attack(2, 0.01)
  assert(B.cd[1] > B.cd[2])
  assert(B.queue.length === 2)
  for (let i = 0; i < 8; i++) {
    init()
    let e = B.en[0]
    e.wind = 0
    e.hp = 500
    let ids = [
      [1, 2],
      [3, 2],
      [1, 8],
      [4, 6],
      [5, 3],
      [0, 3],
      [4, 2],
      [5, 6],
    ][i]
    ids.forEach((j) => status(e, j, 8))
    assert(M.reactions.includes(i))
    let n = B.fx.length
    react(e, i, 8)
    assert.equal(B.fx.length, n)
  }
  init()
  R.body[1] = 5
  R.links[1] = [65]
  let e = B.en[0]
  e.wind = 0
  e.hp = 500
  hit(e, 10, 1, 1, 0)
  assert.equal(e.cold, 0.6)
  assert.equal(e.st[0], 3)
  hit(e, 10, 1, 1, 0)
  assert(e.st[1] > 0)
  for (let s = 0; s < 6; s++)
    for (let v = 0; v < 3; v++) {
      init()
      Object.assign(R, { type: 6, s, variant: v })
      puzzle()
      for (let j = 0; !R.clear && j < 50; j++) {
        let q = R.puz
        rune([0, 1, 4].includes(s) ? q.seq[q.index] % (s === 4 ? 3 : 8) : q.angles.findIndex((a) => a))
      }
      assert(R.clear && R.drops.length === 1 && items[R.drops[0].id].g >= 1)
    }
  for (let i = 0; i < 30; i++)
    for (let choice of [false, true]) {
      init()
      R.hp = 1
      R.event = i
      R.type = 7
      eventChoice(choice)
      assert(R.clear && R.hp >= 1)
    }
  init()
  R.coins = 500
  R.type = 3
  shopStock()
  assert.equal(R.drops.length, 5)
  B.near = R.drops[0]
  let d = B.near
  Object.assign(B.p, { x: d.x, y: d.y })
  buy()
  B.near = d
  buy()
  load()
  assert.equal(R.drops.length, 4)
  assert.equal(R.coins, 500 - d.cost)
  localStorage.setItem(key, 'broken')
  load()
  assert.equal(R.drops.length, 4)
  init()
  R.type = 5
  R.clear = true
  reward()
  save()
  load()
  assert.equal(R.drops.length, 3)
  B.near = R.drops[2]
  Object.assign(B.p, { x: B.near.x, y: B.near.y })
  buy()
  load()
  assert.equal(R.drops.length, 0)
  init()
  R.hp = 5
  save(false)
  load()
  assert.equal(R.hp, 30)
  take(900, B.en[0])
  load()
  assert.equal(R, null)
  assert.equal(M.deaths, 1)
  startRun()
  for (let item of items) {
    for (let k of item.type === '부착물' ? item.fit : [0]) {
      init()
      R.hp = 32
      R.body = [4, 5, 30, 27]
      receive({ id: item.id, kind: 'item' })
      if (item.type === '부착물') {
        B.slot = k
        modify('pin', 0)
        assert(R.links[k].includes(item.id))
      }
      direct(0)
      for (let j = 0; j < 125 && !B.dead && !R.clear; j++) auto(2)
      assert(Number.isFinite(R.hp))
      assert(B.shots.length <= 190)
      if (item.type === '부착물') {
        R.bag = [k]
        swap(k, k)
        assert(R.stash.includes(item.id))
      }
    }
  }
  for (let i = 0; i < 10; i++) {
    init()
    direct(Math.min(5, (i >> 1) + (i === 9)), 9, i)
    let boss = B.en[0]
    assert.equal(boss.art, 36 + i)
    boss.hp *= 0.4
    for (let j = 0; j < 4; j++) enemyAction(boss)
    assert(B.shots.length > 0)
  }
  console.log(
    'Parts, items and legal mounts exercised, reactions, puzzles, events, saves, purchases and bosses OK',
  )
})
