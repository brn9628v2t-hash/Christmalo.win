const ui = document.querySelector('#ui'),
  cv = document.querySelector('#view'),
  c = cv.getContext('2d'),
  toast = document.querySelector('#toast')
const localURLs = {}
function url(n) {
  if (!media[n]?.startsWith('data:')) return media[n]
  if (!localURLs[n]) {
    const [prefix, raw] = media[n].split(','),
      bin = atob(raw),
      bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    localURLs[n] = URL.createObjectURL(new Blob([bytes], { type: prefix.slice(5, -7) }))
  }
  return localURLs[n]
}
const images = {}
function img(n) {
  if (!images[n]) {
    let a = new Image()
    a.src = url(n)
    images[n] = a
  }
  return images[n]
}
function loadArt() {
  for (let k in atlas) img(k)
}
function illustration(n, i, cols, rows) {
  return (
    '<div class="ill" style="background-image:url(' +
    url(n) +
    ');background-size:' +
    cols * 100 +
    '% ' +
    rows * 100 +
    '%;background-position:' +
    ((i % cols) / (cols - 1)) * 100 +
    '% ' +
    (((i / cols) | 0) / (rows - 1)) * 100 +
    '%"></div>'
  )
}
function icon(n, i) {
  const [sheet, cell] = artCell(n, i)
  const { rows, cols } = atlas[sheet]
  n = sheet
  i = cell
  return (
    '<span class="ico' + (n === 'actors-ink' || n.startsWith('ink-') ? ' ink-ico' : '') + '" style="background-image:url(' +
    url(n) +
    ');background-size:' +
    cols * 100 +
    '% ' +
    rows * 100 +
    '%;background-position:' +
    ((i % cols) / Math.max(1, cols - 1)) * 100 +
    '% ' +
    (((i / cols) | 0) / Math.max(1, rows - 1)) * 100 +
    '%"></span>'
  )
}
const btn = (id, label, cls = '') =>
  '<button data-do="' +
  id +
  '" class="' +
  cls +
  '" ' +
  (id ? '' : 'disabled') +
  '>' +
  label +
  '</button>'
const panel = (title, html) => '<section class="panel"><h1>' + title + '</h1>' + html + '</section>'
function resetInput() {
  control = {}
  pointer = null
}
function screen(s, html) {
  mode = s
  resetInput()
  ui.innerHTML = html
}
function home() {
  load()
  music('theme')
  img('cover')
  img('ink-ui')
  img('opening-ink')
  let fresh = btn('new', '새 게임'),
    resume = btn(R ? 'continue' : '', '이어하기')
  screen(
    'home',
    '<div id="home"><img id="logo" alt="Christmas in Pieces" src="' +
      url('logo') +
      '">' +
      (R ? resume + fresh : fresh + resume) +
      '<div class="links">' +
      btn('book', icon('ui', 27) + '도감') +
      btn('records', icon('ui', 31) + '기록') +
      btn('settings', icon('ui', 25) + '설정') +
      '</div></div><button id="sound" data-do="mute" aria-label="소리 켜기 또는 끄기" style="opacity:' +
      (M.music || M.sfx ? 1 : 0.5) +
      '">' +
      icon('ui', 30) +
      '</button>',
  )
}
let roomArt = [],
  waitingForArt = false
function roomReady() {
  if (!waitingForArt) return true
  const broken = roomArt.find((n) => images[n].complete && !images[n].naturalWidth)
  if (broken) {
    screen(
      'missing',
      panel(
        '그림을 불러오지 못했습니다',
        '<p>연결 상태를 확인한 뒤 다시 시도하세요.</p>' +
          btn('retry', '다시 시도') +
          btn('home', '첫 화면'),
      ),
    )
    return false
  }
  waitingForArt = !roomArt.every((n) => images[n].complete && images[n].naturalWidth)
  return !waitingForArt
}
function play() {
  if (!B) return
  screen(
    'play',
    '<button id="pause" aria-label="일시정지" data-do="pause">' +
      icon('props', 10) +
      '</button><div id="prompt"></div>',
  )
  loadArt()
  const scene = roomBackdrop()
  // Hold the combat clock until monsters, warnings and player sprites are visible.
  roomArt = [scene, ...Object.keys(atlas)]
  if (B.emergence) roomArt.push('spawnsoil', 'spawncrack')
  roomArt.forEach(img)
  waitingForArt = !roomArt.every((n) => images[n].complete && images[n].naturalWidth)
  for (const n of Object.keys(images)) {
    if (/^(field|lair)/.test(n) && n !== scene && n !== 'field' + R.s) delete images[n]
  }
  if (B.near) promptDrop()
}
function promptDrop() {
  let d = B.near
  if (!document.querySelector('#prompt')) return
  let item = d && (d.kind === 'part' ? parts : items)[d.id]
  document.querySelector('#prompt').innerHTML = !d
    ? ''
    : btn(
        'buy',
        icon(d.kind, d.id) +
          item.name +
          ' · ' +
          (d.cost ? d.cost + ' 단추로 구매' : '획득') +
          '<small>' +
          (d.kind === 'item' ? grades[item.g] + ' ' + item.type + ' · ' : '') +
          item.desc +
          '</small>',
      )
}
function pause() {
  if (!R || B.dead || !['play', 'pause', 'settings', 'book'].includes(mode)) return
  let s = stats()
  screen(
    'pause',
    panel(
      '잠시 멈춤',
      '<div class="cols"><canvas id="doll" width="260" height="250"></canvas><div>' +
        R.body
          .map(
            (i, k) =>
              (i >= 0 ? icon('part', i) + parts[i].name : slots[k] + ' 없음') +
              R.links[k].map((x) => icon('item', x)).join(''),
          )
          .join('<br>') +
        '<br>체력 ' +
        Math.ceil(R.hp) +
        ' / ' +
        s.max +
        ' · 속도 ' +
        Math.round(s.speed) +
        (headOnly() ? '<br>혀 공격 · 피해 17 · ' + lashInterval + '초 간격' : '') +
        '<br>공격력 ×' +
        power().toFixed(2) +
        ' · 공속 ×' +
        s.haste.toFixed(2) +
        '</div></div><small>' +
        R.items
          .concat(R.stash)
          .map((id) => items[id].name)
          .join(' · ') +
        '</small><p>전투 중 나가면 이 방 입구부터 다시 시작합니다.</p>' +
        btn('play', '계속하기', 'sel') +
        btn('settings', '설정') +
        btn('home', '첫 화면'),
    ),
  )
}
let backTo = 'home',
  bookTab = 0,
  bookID = -1
function book(tab = 0, active = -1) {
  bookTab = tab
  bookID = active
  let list = [
    parts,
    items,
    foeNames.slice(0, 36).concat(foeNames[46]),
    bosses,
    statusNames,
    reactions,
    memories,
  ][tab]
  let grid = list
    .map((o, i) => {
      let id = tab === 2 && i === 36 ? 46 : tab === 3 ? 36 + i : i
      let known =
        M[['parts', 'items', 'foes', 'foes', 'status', 'reactions', 'stories'][tab]].includes(id)
      let n = ['part', 'item', 'foes', 'foes', 'ui', 'reactions', 'ui'][tab],
        j = tab === 4 ? 17 + i : tab === 6 ? 27 : id
      let name = tab === 6 ? chapters[i] : tab === 5 ? o[0] : o.name || o
      let desc =
        tab === 4
          ? statusText[i]
          : tab === 5
            ? o.slice(1).join(' · ')
            : tab === 6
              ? o
              : tab === 1
                ? grades[o.g] + ' · ' + o.type + ' · ' + o.desc + ' · ' + o.stage + '장 해금'
                : o.desc ||
                  '제 ' +
                    (tab === 3
                      ? Math.min(6, 1 + ((i / 2) | 0) + Number(i === 9))
                      : Math.min(6, 1 + ((i / 6) | 0))) +
                    ' 장'
      const extra = tab === 2 && id === 15 && active === i
        ? icon('actors-ink', 36) + '살아 있는 선물 자루' : ''
      return btn(
        'entry-' + i,
        known
          ? icon(n, j) + name + (active === i ? '<small>' + desc + '</small>' + extra : '')
          : icon('ui', 28) + '미확인',
        active === i && known ? 'active' : '',
      )
    })
    .join('')
  screen(
    'book',
    panel(
      '겨울 도감',
      '<div class="tabs">' +
        ['신체', '아이템', '괴물', '보스', '상태', '반응', '기억']
          .map((x, i) => btn('tab-' + i, x, i === tab ? 'sel' : ''))
          .join('') +
        '</div><div class="scroll">' +
        grid +
        '</div>' +
        btn('home', '돌아가기'),
    ),
  )
}
function settings() {
  screen(
    'settings',
    panel(
      '설정',
      ['music', 'sfx']
        .map(
          (k, i) =>
            '<label>' +
            (i ? '효과음' : '배경 음악') +
            '<input type="range" min="0" max="1" step=".05" data-vol="' +
            k +
            '" value="' +
            M[k] +
            '"></label>',
        )
        .join('') +
        '<p>이동 · 왼쪽 화면을 끌거나 WASD, 방향키<br>공격은 자동입니다. 보상 근처에서 획득을 누르세요.</p>' +
        btn('back', '돌아가기') +
        (backTo === 'home'
          ? btn('reset', '저장 초기화') +
            btn('replay', '오프닝 보기') +
            (M.wins ? btn('end', '엔딩 보기') : '')
          : ''),
    ),
  )
}
let film = null
function story(kind, watch = false) {
  notice = ''
  until = 0
  toast.textContent = ''
  // The new-run emergence plays in the first room.
  const scenes =
    kind === 'opening'
      ? openingShots
      : kind === 'death'
        ? [4, 5, 1, 0, 2].map((i) => ['graveyard', i])
        : times(6, (i) => ['finale', i])
  film = { kind, scenes, index: 0, at: clock, elapsed: 0, watch }
  if (kind === 'opening') {
    for (const shot of scenes) shot.art.forEach(img)
    if (ctx) buffer('opening-cut').catch(() => {})
  } else scenes.forEach(([name]) => img(name))
  if (kind === 'opening' && !watch) {
    // Start loading the first room while the player reads the opening.
    img('field0')
    img('spawnsoil')
    img('spawncrack')
    loadArt()
  }
  music(kind === 'ending' ? 'ending' : kind === 'death' ? 'grave' : 'opening')
  screen('story', '')
}
function turn() {
  if (mode !== 'story') return
  let f = film
  f.at = clock
  f.elapsed = 0
  if (++f.index >= f.scenes.length) {
    if (f.kind === 'opening') {
      M.intro = true
      save(false)
    }
    if (f.watch) return home()
    if (f.kind === 'ending')
      return screen(
        'credits',
        panel(
          '모두가 웃는 크리스마스',
          '<blockquote>내년에도, 그다음 해에도.<br>미소는 의무입니다.</blockquote>' +
            btn('home', '책 덮기'),
        ),
      )
    return startRun(f.kind === 'opening')
  }
  if (f.kind === 'opening') volume()
  else sound(f.kind === 'death' && f.scenes[f.index][1] === 2 ? 'rise' : 'page')
}
function act(id) {
  let [a, b] = id.split('-'),
    i = Number(b)
  if (a === 'new' && R)
    return screen(
      'confirm',
      panel(
        '새 여정',
        '<p>현재 여정의 신체와 아이템을 잃습니다. 도감과 기록은 남습니다.</p>' +
          btn('begin', '새로 시작') +
          btn('home', '취소'),
      ),
    )
  // A prior viewing enables manual skipping, never automatic skipping.
  if (a === 'new' || a === 'begin') return story('opening')
  if (a === 'retry') {
    for (const n of roomArt) if (!images[n]?.naturalWidth) delete images[n]
    return play()
  }
  if (a === 'continue') return R.memory ? chapterEnd() : resumeRoom()
  if (a === 'home') return home()
  if (a === 'play') return play()
  if (a === 'pause') return pause()
  if (a === 'book') return book()
  if (a === 'tab') return book(i)
  if (a === 'entry') {
    let pos = document.querySelector('.scroll').scrollTop
    book(bookTab, i)
    document.querySelector('.scroll').scrollTop = pos
    return
  }
  if (a === 'settings') {
    backTo = mode
    return settings()
  }
  if (a === 'replay' || a === 'end') return story(a === 'end' ? 'ending' : 'opening', true)
  if (a === 'mute') {
    let on = M.music || M.sfx
    M.music = on ? 0 : 0.55
    M.sfx = on ? 0 : 0.65
    volume()
    save(false)
    return home()
  }
  if (a === 'back') return backTo === 'pause' ? pause() : home()
  if (a === 'records')
    return screen(
      'records',
      panel(
        '플레이 기록',
        '<blockquote>시도 ' +
          M.runs +
          '회　사망 ' +
          M.deaths +
          '회　엔딩 ' +
          M.wins +
          '회<br>처치 ' +
          M.kills +
          '　최고 기록 ' +
          M.level +
          '장<br>신체 ' +
          M.parts.length +
          ' / 48　아이템 ' +
          M.items.length +
          ' / 100</blockquote>' +
          btn('home', '돌아가기'),
      ),
    )
  if (a === 'reset')
    return screen(
      'reset',
      panel('저장 기록을 모두 지울까요?', btn('erase', '삭제') + btn('home', '취소')),
    )
  if (a === 'erase') {
    M = fresh()
    R = null
    save()
    return home()
  }
  if (a === 'nextStage') return nextStage()
  if (a === 'buy') return buy()
  if (a === 'rest') {
    heal(stats().max * 0.4)
    sound('heal')
    return finishRoom()
  }
  if (a === 'leave') return finishRoom()
  if (a === 'safe' || a === 'risk') return eventChoice(a === 'risk')
  if (a === 'rune') return rune(i)
  if (mode === 'tailor') modify(a, i)
}
