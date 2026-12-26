function chooseItem(kind, tiers, exclude = []) {
  let p = rng() * 100,
    g = tiers.findIndex((x) => (p -= x) < 0)
  let allowed = items.filter(
    (i) => i.stage <= M.level && !exclude.includes(i.id) && (!kind || i.type === kind),
  )
  let list = allowed.filter((i) => i.g === g)
  if (!list.length) list = allowed.filter((i) => tiers[i.g] > 0)
  return pick(list.length ? list : allowed)?.id
}
function choosePart(exclude = []) {
  let available = parts
    .map((p, i) => (p.stage <= M.level && ![...R.body, ...R.bag, ...exclude].includes(i) ? i : -1))
    .filter((i) => i >= 0)
  let missing = available.filter((i) => family(i % 4) < 0)
  return pick(missing.length && rng() < 0.85 ? missing : available)
}
function itemDrop(id, x, kind = 'item', cost = 0, y = 278) {
  return { id, kind, x, y, cost }
}
function reward() {
  let type = R.type,
    n = [1, 5, 9].includes(type) ? 3 : 1
  let weights = { 1: [0, 65, 28, 7], 5: [30, 45, 20, 5], 6: [0, 65, 30, 5], 9: [0, 0, 85, 15] }[
    type
  ] || [55, 30, 12, 3]
  // The tutorial parts are earned in play instead of being present at spawn.
  if (R.s === 0 && R.step === 0 && type === 0 && headOnly()) {
    const arm = M.runs === 1 ? 25 : pick(parts.flatMap((p, i) =>
      p.stage <= M.level && [1, 2].includes(i % 4) && !R.bag.includes(i) ? [i] : []))
    R.drops.push({ ...itemDrop(arm, 480, 'part'), choice: true })
    return
  }
  let chosen = []
  for (let i = 0; i < n; i++) {
    let part =
      type !== 9 && type !== 6 && i === 0 && (rng() < 0.33 || (!R.step && R.body.includes(-1)))
        ? choosePart()
        : undefined
    if (R.s === 0 && R.step === 1 && i === 0 && R.body[0] < 0) {
      part = M.runs === 1 ? 24 : pick(parts.flatMap((p, j) =>
        p.stage <= M.level && j % 4 === 0 && !R.bag.includes(j) ? [j] : []))
    }
    let id = part ?? chooseItem(null, weights, chosen)
    if (part === undefined) chosen.push(id)
    if (type === 9 && i === 0) {
      let pool = items.filter(
        (o) => o.stage <= M.level && o.g === items[id].g && o.id % 3 === R.boss % 3,
      )
      if (pool.length) {
        id = pick(pool).id
        chosen[0] = id
      }
    }
    R.drops.push({
      ...itemDrop(id, 480 + (i - (n - 1) / 2) * 156, part === undefined ? 'item' : 'part'),
      choice: true,
    })
  }
}
function shopStock() {
  let ids = []
  for (let [i, kind] of ['유물', '유물', '부착물', 'part', 'heal'].entries()) {
    let id =
      kind === 'part'
        ? choosePart()
        : kind === 'heal'
          ? pick([96, 97])
          : chooseItem(kind, [55, 30, 12, 3], ids)
    if (id === undefined) continue
    let price = kind === 'part' ? 60 : kind === 'heal' ? (id === 96 ? 25 : 45) : prices[items[id].g]
    R.drops.push(itemDrop(id, 208 + i * 136, kind === 'part' ? 'part' : 'item', price))
    if (kind !== 'part') ids.push(id)
  }
  R.clear = true
}
function receive(d) {
  if (d.kind === 'part') {
    let k = d.id % 4
    if (R.body.includes(d.id) || R.bag.includes(d.id)) return
    if (R.body[k] === -1) {
      let hp = R.hp / stats().max
      R.body[k] = d.id
      R.hp = stats().max * hp
      sound('snap')
    } else R.bag.push(d.id)
    log('parts', d.id)
  } else {
    let id = d.id
    log('items', id)
    if (id < 65) {
      let old = stats().max
      R.items.push(id)
      R.hp += stats().max - old
    } else if (id < 95) R.stash.push(id)
    else if (id < 98) heal(stats().max * [0.1, 0.25, 0.5][id - 95])
    else R.coins += id === 98 ? 30 : 60
  }
  sound('loot')
}
function buy() {
  let d = B.near
  if (!d || !R.drops.includes(d) || dist(B.p, d) > 63 || !R.clear || mode !== 'play') return
  if (d.cost > R.coins) return tell('단추가 부족합니다')
  R.coins -= d.cost
  let spare = d.kind === 'part' && family(d.id % 4) >= 0
  receive(d)
  R.drops = R.drops.filter((x) => x !== d && !(d.choice && x.choice))
  B.near = null
  promptDrop()
  tell(
    (d.kind === 'part' ? parts : items)[d.id].name +
      (spare || (d.kind === 'item' && d.id >= 65 && d.id < 95) ? ' · 보관함에 넣었습니다' : ' · 획득'),
  )
  save()
}
function travel() {
  let d = R.drops.find((d) => dist(B.p, d) < 63)
  if (B.near !== d) {
    B.near = d
    promptDrop()
  }
  if (B.time > B.opened + 0.55)
    for (let g of gates())
      if (dist(B.p, g) < 37 && B.p.walk) {
        if (R.drops.some((d) => d.choice)) return tell('먼저 바닥의 보상을 골라 주세요')
        passDoor(g.i)
        break
      }
}
function specialRoom() {
  if (R.type === 2) return tailor(0)
  if (R.type === 4)
    return screen(
      'rest',
      panel(
        '벽난로 곁',
        '<p>따뜻한 우유가 아직 식지 않았다.</p>' +
          btn('rest', '체력 40% 회복') +
          btn('leave', '지나간다'),
      ),
    )
  if (R.type === 7) {
    let [name, desc, danger, safe] = events[R.event],
      i = R.event % 3
    return screen(
      'event',
      panel(
        name,
        '<div class="cols">' +
          illustration('events' + ((R.event / 15) | 0), R.event % 15, 5, 3) +
          '<div><blockquote>' +
          desc +
          '</blockquote>' +
          btn('risk', danger + ' · 체력 −' + [8, 12, 15][i] + '%') +
          btn('safe', safe + (i === 1 ? ' · 체력 +12%' : ' · 단추 +18')) +
          '</div></div>',
      ),
    )
  }
  if (R.type === 6) puzzle()
}
function finishRoom(prize = false) {
  if (R.clear) return
  if (prize) reward()
  R.clear = true
  R.used = true
  sound('stamp')
  save()
  play()
  B.opened = B.time
}
function eventChoice(risk) {
  let i = R.event % 3
  if (risk) {
    R.hp = Math.max(1, R.hp - stats().max * [0.08, 0.12, 0.15][i])
    if (i === 0) R.coins += int(35, 50)
    if (i === 1) {
      let id = choosePart()
      if (id !== undefined) R.drops.push(itemDrop(id, 480, 'part'))
      else R.coins += 60
    }
  } else if (i === 1) heal(stats().max * 0.12)
  else R.coins += 18
  finishRoom(risk && i === 2)
}
function clearBattle() {
  if (R.type === 9 && R.s < 5 && M.level <= R.s + 1) sound('unlock')
  R.hearts = B.loot.map(({ x, y }) => ({ x, y }))
  heal(count(41) * 3 + (R.type === 9 ? stats().max * 0.2 : 0))
  if (R.type === 9) {
    sound('win')
    B.win = 1.1
    log('stories', R.s)
  }
  B.shots = []
  B.warn = []
  B.traps = []
  B.queue = []
  finishRoom(true)
}
function tailor(k) {
  let name = (i) => (i < 0 ? '빈 자리' : parts[i].name)
  let b = R.body[k],
    s = stats()
  let left = slots
    .map((x, j) =>
      btn('slot-' + j, icon('ui', 2 + j) + x + ' · ' + name(R.body[j]), j === k ? 'sel' : ''),
    )
    .join('')
  let opts = R.bag
    .filter((i) => i % 4 === k)
    .map((i) => btn('equip-' + i, icon('part', i) + name(i) + '<small>' + parts[i].desc + '</small>'))
    .join('')
  let pins = R.links[k]
    .map((i, j) => btn('unpin-' + j, icon('item', i) + items[i].name + ' · 떼기'))
    .join('')
  let avail = R.stash
    .map((id, j) => [items[id], j])
    .filter(([it]) => it.fit.includes(k))
    .map(([it, j]) => btn('pin-' + j, icon('item', it.id) + it.name + '<small>' + it.desc + '</small>'))
    .join('')
  B.slot = k
  screen(
    'tailor',
    panel(
      '봉합실',
      '<div class="tailor"><div>' +
        left +
        '</div><div><canvas id="doll" width="260" height="250"></canvas><small>체력 ' +
        s.max +
        ' · 속도 ' +
        s.speed.toFixed(0) +
        '<br>공속 ×' +
        s.haste.toFixed(2) +
        '</small></div><div class="options">' +
        (b >= 0 ? parts[b].desc + btn('strip', '부위 분리') : '') +
        opts +
        '<h4>' +
        icon('ui', 6) +
        '부착물  ' +
        R.links[k].length +
        ' / 2</h4>' +
        pins +
        (b < 0 ? '신체를 먼저 붙이세요' : avail || '사용 가능한 부착물 없음') +
        '</div></div>' +
        btn('leave', '봉합 마치기'),
    ),
  )
}
function modify(action, j) {
  let k = B.slot,
    l = R.links[k]
  if (action === 'slot') return tailor(j)
  if (action === 'equip' || action === 'strip') swap(k, action === 'strip' ? -1 : j)
  if (action === 'pin' && family(k) >= 0 && l.length < 2 && items[R.stash[j]]?.fit.includes(k))
    l.push(...R.stash.splice(j, 1))
  if (action === 'unpin' && l[j] !== undefined) R.stash.push(...l.splice(j, 1))
  sound('stitch')
  save()
  tailor(k)
}
