// Each fixture starts with a neutral body, no active drops or gear, and one reachable target.
// Controlled rolls only affect the one event under examination.
require('./engine.cjs')(() => {
  const real = rng
  const approx = (v, expected) => assert(Math.abs(v - expected) < 0.0001, v + ' != ' + expected)
  const cases = []
  function test(id, k) {
    init()
    R.body = [0, 9, 10, 15]
    R.shape = 0
    R.hp = 60
    if (id === 92) R.body[3] = 7
    if (id === 89) R.items.push(58)
    receive(itemDrop(id, 0))
    if (k >= 0) {
      B.slot = k
      modify('pin', 0)
    }
    resetBoard()
    B.time = 10
    B.cd = [0, 0, 0]
    const p = B.p
    enemy(0, false, false, { x: p.x + 55, y: p.y })
    const e = B.en[0]
    e.wind = 0
    e.hp = 1000
    e.speed = 0
    e.cd = 10
    rng = () => 0.9
    function second() {
      enemy(0, false, false, { x: p.x + 85, y: p.y })
      let q = B.en[1]
      q.wind = 0
      q.hp = 1000
      return q
    }
    function fire() {
      attack(k > 0 ? k : 1, 0.01)
      for (let q of B.queue) q.run()
      return B.shots[0]
    }
    function contact() {
      p.walk = 1
      e.x = p.x + 22
      foes(0.01)
    }
    function struck() {
      hit(e, 10, k, 2, 0)
    }
    function aura() {
      passive(0.01)
    }
    function trail() {
      e.x = p.x + 110
      p.walk = 1
      aura()
      return B.traps[0]
    }
    function kill() {
      e.hp = 0
      kills()
    }
    function speed() {
      let x = p.x
      move(0.1, 1, 0)
      return p.x - x
    }
    if (id >= 65 && id < 95) {
      if (k === 0)
        switch (id) {
          case 65:
          case 75:
            aura()
            assert(e.st[0] > 0)
            break
          case 66:
            aura()
            assert(e.st[3] > 0)
            break
          case 67:
            aura()
            assert(e.st[2] > 0)
            break
          case 68:
            aura()
            assert(e.st[6] > 0)
            break
          case 69:
            take(10, e)
            approx(e.hp, 984)
            break
          case 70:
            approx(stats().gear, 0.82)
            break
          case 71:
            aura()
            assert(dist(e, p) < 55)
            break
          case 72:
            aura()
            assert(e.st[5] > 0)
            break
          case 73:
            rng = () => 0.09
            take(10, e)
            approx(R.hp, 60)
            break
          case 74:
            assert.equal(B.pets[0].f, 20)
            break
          case 76:
            heal(10)
            approx(R.hp, 72.5)
            break
          case 85:
            take(10, e)
            approx(R.hp, 51.5)
            break
          case 86:
            approx(stats().max, 145)
            break
          case 87:
            rng = () => 0.19
            kill()
            approx(R.hp, 62)
            break
          case 88:
            assert.equal(B.shield, 2)
            break
          case 89:
            aura()
            approx(B.shots[0].d, 4.8)
            break
          default:
            assert.fail('unverified torso')
        }
      else if (k === 3)
        switch (id) {
          case 65:
          case 75:
            assert.equal(trail().state, 0)
            break
          case 66:
            assert.equal(trail().state, 3)
            break
          case 67:
            assert.equal(trail().state, 2)
            break
          case 68:
            assert.equal(trail().id, 5)
            break
          case 69:
            contact()
            approx(e.hp, 991)
            break
          case 70:
            approx(stats().speed, 143.75)
            break
          case 71:
            assert.equal(trail().state, 4)
            break
          case 72:
            assert.equal(trail().state, 5)
            break
          case 73:
            assert.equal(B.shield, 1)
            break
          case 74:
            B.time = 8.2
            approx(speed(), 125 * 0.2025 * 1.5)
            break
          case 76:
            trail()
            approx(R.hp, 61)
            break
          case 90:
            approx(stats().speed, 150)
            break
          case 91:
            contact()
            approx(e.hp, 988)
            break
          case 92:
            approx(trail().time, 7.99)
            break
          case 93:
            p.run = 2
            approx(speed(), 125 * 0.2025 * 1.13)
            break
          case 94:
            p.slow = 1
            approx(speed(), 125 * 0.2025 * 0.916)
            break
          default:
            assert.fail('unverified legs')
        }
      else
        switch (id) {
          case 65:
          case 75:
            struck()
            assert(e.st[0] > 0)
            break
          case 66:
            struck()
            assert(e.st[3] > 0)
            break
          case 67:
            struck()
            assert(e.st[2] > 0)
            break
          case 68:
            struck()
            assert(dist(e, p) > 55)
            break
          case 69:
            approx(fire().d, 12.5)
            break
          case 70:
            fire()
            approx(B.cd[k], 0.63 / 1.25)
            break
          case 71:
            struck()
            assert(dist(e, p) < 55)
            break
          case 72:
            struck()
            assert(e.st[5] > 0)
            break
          case 73:
            approx(fire().d, 13)
            break
          case 74:
            struck()
            approx(e.hp, 983)
            break
          case 76:
            struck()
            approx(R.hp, 60.55)
            break
          case 77:
            fire()
            assert.equal(B.shots.length, 2)
            break
          case 78:
            assert.equal(fire().pierce, 2)
            break
          case 79:
            struck()
            approx(e.hp, 986.5)
            break
          case 80:
            fire()
            approx(Math.abs(B.shots[1].a - B.shots[0].a), Math.PI)
            break
          case 81:
            assert.equal(fire().bounce, 2)
            break
          case 82:
            assert.equal(fire().home, 1)
            break
          case 83:
            approx(fire().d, 13.5)
            break
          case 84:
            e.x += 560
            assert(fire())
            break
          default:
            assert.fail('unverified arm')
        }
    } else
      switch (id) {
        case 0:
          approx(stats().max, 135)
          break
        case 1:
          approx(fire().d, 11)
          break
        case 2:
          fire()
          approx(B.cd[1], 0.63 / 1.1)
          break
        case 3:
          approx(stats().speed, 135)
          break
        case 4:
          e.x += 510
          assert(fire())
          break
        case 5:
          take(10, e)
          approx(R.hp, 50.5)
          break
        case 6:
          approx(fire().speed, 598)
          break
        case 7:
          status(e, 6, 10)
          approx(dist(e, p), 55 + 43 * 1.2)
          break
        case 8:
          status(e, 2, 10)
          approx(e.st[2], 3.45)
          break
        case 9:
        case 62:
          for (let j = 0; j < 10; j++) {
            e.gone = false
            B.en = [e]
            kill()
          }
          approx(R.coins, id === 9 ? 23 : 26)
          break
        case 10:
          heal(10)
          approx(R.hp, 72)
          break
        case 11:
          approx(stats().gear, 0.9)
          break
        case 12:
          status(e, 2, 10)
          tickStatus(e, 1)
          approx(e.hp, 997.6)
          break
        case 13:
          approx(fire().r, 10)
          break
        case 14:
          R.body[0] = 24
          rng = () => 0.05
          kill()
          assert.equal(B.loot.length, 1)
          break
        case 15:
          e.boss = true
          wound(e, 10)
          approx(e.hp, 988)
          break
        case 16:
          take(10, e, true)
          approx(R.hp, 52)
          break
        case 17:
          e.x += 540
          assert(fire())
          approx(stats().speed, 118.75)
          break
        case 18:
          fire()
          approx(B.cd[1], 0.63 / 1.25)
          break
        case 19:
          approx(stats().max, 160)
          break
        case 20:
          aura()
          approx(e.hp, 979)
          break
        case 21: {
          let o = second()
          rng = () => 0.14
          struck()
          approx(o.hp, 992.5)
          break
        }
        case 22:
          approx(fire().d, 7.7)
          assert.equal(B.shots.length, 2)
          break
        case 23:
          assert.equal(fire().pierce, 1)
          break
        case 24:
          aura()
          approx(B.shots[0].d, 16)
          break
        case 25:
          assert.equal(fire().home, 1)
          break
        case 26: {
          let o = second()
          rng = () => 0.19
          kill()
          approx(o.hp, 982)
          break
        }
        case 27:
          assert.equal(fire().bounce, 1)
          break
        case 28:
          rng = () => 0.24
          fire()
          assert.equal(B.shots.length, 2)
          break
        case 29:
          fire()
          assert.equal(B.shots.length, 2)
          break
        case 30:
        case 31:
          rng = () => 0.14
          struck()
          assert(e.st[id - 28] > 0)
          break
        case 32:
          e.st[0] = 1
          struck()
          approx(e.hp, 988)
          break
        case 33: {
          let o = second()
          e.st[1] = 1
          kill()
          assert(o.st[0] > 0)
          break
        }
        case 34:
          e.st[3] = 1
          kill()
          assert.equal(B.traps[0].state, 3)
          break
        case 35:
          status(e, 2, 10)
          tickStatus(e, 1)
          approx(e.hp, 997.2)
          break
        case 36:
          status(e, 5, 0)
          approx(e.hp, 992)
          break
        case 37:
          e.st[4] = 1
          struck()
          approx(e.hp, 987)
          break
        case 38:
          e.st[4] = 1
          e.st[0] = 1
          struck()
          approx(e.hp, 988)
          break
        case 39: {
          let o = second()
          e.st[4] = 1
          kill()
          assert(o.st[4] > 0)
          break
        }
        case 40:
          rng = () => 0.02
          kill()
          approx(R.hp, 62)
          break
        case 41:
          clearBattle()
          approx(R.hp, 63)
          break
        case 42:
          take(10, e)
          assert.equal(B.ravens, 1)
          break
        case 43:
          take(10, e, true)
          approx(e.hp, 985)
          break
        case 44:
          take(10, e)
          approx(e.hp, 984)
          break
        case 45:
          take(10, e)
          approx(R.hp, 60)
          assert.equal(B.shield, 0)
          break
        case 46:
          R.hp = 24
          take(10, e)
          approx(R.hp, 16.5)
          break
        case 47:
          take(100, e)
          approx(R.hp, 36)
          assert.equal(count(47), 0)
          break
        case 48:
          p.run = 2
          approx(speed(), 125 * 0.2025 * 1.13)
          break
        case 49:
          assert.equal(trail().id, 5)
          break
        case 50:
          take(10, e, false, true)
          approx(R.hp, 53)
          break
        case 51:
          e.x = p.x + 22
          foes(0.01)
          assert(!e.st[6])
          e.touch = 0
          contact()
          assert(e.st[6])
          break
        case 52:
          aura()
          approx(e.hp, 984)
          break
        case 53:
          approx(trail().d, 4)
          break
        case 54:
          aura()
          assert(dist(e, p) < 55)
          break
        case 55:
          aura()
          assert(e.st[7] && B.shots.length)
          break
        case 56:
        case 57:
        case 58:
          aura()
          assert.equal(B.shots[0].f, [20, 1, 2][id - 56])
          break
        case 59:
          assert.equal(B.pets.length, 2)
          break
        case 60:
          approx(power(), 1.5)
          break
        case 61:
          e.big = true
          wound(e, 10)
          approx(e.hp, 987.5)
          break
        case 63:
          enter(0)
          approx(R.dice.speed, 0.25)
          break
        case 64:
          R.coins = 50
          approx(power(), 1.1)
          R.coins = 500
          approx(power(), 1.6)
          break
        case 95:
        case 96:
        case 97:
          approx(R.hp, [72, 90, 120][id - 95])
          break
        case 98:
        case 99:
          approx(R.coins, id === 98 ? 30 : 60)
          break
        default:
          assert.fail('unverified')
      }
    rng = real
    cases.push([id, items[id].name, slots[k] || '즉시 적용', '통과'])
  }
  for (let o of items)
    for (let k of o.type === '부착물' ? o.fit : [-1]) {
      try {
        test(o.id, k)
      } catch (err) {
        console.error(o.name, k)
        throw err
      }
    }
  init()
  R.body = [24, 25, -1, -1]
  R.hp = 50
  B.loot = [{ x: 410, y: 290 }]
  clearBattle()
  load()
  resumeRoom()
  assert.equal(B.loot.length, 1)
  Object.assign(B.p, { x: 410, y: 290 })
  move(0.01, 0, 0)
  load()
  resumeRoom()
  assert.equal(B.loot.length, 0)
  assert.equal(R.hp, 55)
  console.log(cases.length, 'effect checks and post-battle healing save passed')
  process
    .getBuiltinModule('fs')
    .writeFileSync(
      'docs/item-tests.csv',
      '\uFEFFID,아이템,장착 위치,효과 시험\n' + cases.map((x) => x.join(',')).join('\n') + '\n',
    )
})
