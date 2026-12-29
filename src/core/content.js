const { items, chapters, bosses, reactions, statusNames, statusText, slots, prices, families: F } = rules
const clans = '산타 눈사람 호두까기 요정 순록 진저브레드 해골 망자 크람푸스 유령 허수아비 거미'.split(
  ' ',
)
const grades = ['일반', '희귀', '영웅', '전설'],
  dyes = ['#f4e4bd', '#89d6db', '#deb0fb', '#ffc35c']
const rooms = ['전투', '정예', '봉합실', '상점', '휴식', '보물', '퍼즐', '사건', '미확인', '보스']
const foeNames =
  '요정_해골 순록_머리뼈 망자 까마귀 유령 움직이는_고목 거미 허수아비 호박_괴물 늑대인간 박쥐 해골_기사 진저브레드 눈사람 웃는_인형 움직이는_선물 사탕_괴물 호박_경비대 요정 호두까기 태엽_병정 장난감_기차 기계_인형 설탕_근위병 순록 얼음_괴물 설원_늑대 눈보라_정령 얼어붙은_망자 강철_곰 저주받은_인형 마녀의_사역마 마녀의_그림자 살아있는_나무 마법_피조물 서리_사슴'
    .split(' ')
    .map((x) => x.replaceAll('_', ' '))
    .concat(bosses, '가시 기사')
const memories = [
  '무덤 안쪽에는 수백 개의 서명이 있었다. 맨 아래에는 붉은 발굽 자국.',
  '숲에 매달린 종마다 작은 혀가 들어 있다. 모두 내 이름을 부른다.',
  '웃지 않은 날은 근무일로 인정하지 않는다. 서명은 내 필체다.',
  '니콜의 책상에서 내 침실의 열쇠가 나왔다. 열쇠에는 ‘휴일’이라 새겨져 있다.',
  '“자루는 요정들이 들었어. 널 묻은 건 나야.” 루돌프가 고개를 떨군다.',
  '“우린 모두 네 것이었지. 단 하루만이라도 우리 것이 되고 싶었어.”',
]
// Share the base recovery times with the inventory and pause screen.
const armInterval = (familyId) => Math.round(F[familyId][3] * 90) / 100
const lashInterval = .64
const beamInterval = 1.08
const headStrike = { lash: .15, bite: .15, beam: .24, end: .4 }
const armRelease = .075
const parts = Array.from({ length: 48 }, (_, i) => {
  let f = i >> 2,
    k = i % 4,
    [stage, h, d, , v, b, a, l] = F[f]
  return {
    name: clans[f] + ' ' + slots[k],
    stage,
    desc:
      k === 0
        ? '체력 ' + h + ' · ' + b
        : k === 3
          ? '속도 ' + v + ' · ' + l
          : a + ' · ' + d + (f === 3 ? '×3' : '') + ' / ' + armInterval(f) + '초',
  }
})
const events = [
  ['울고 있는 묘비', '눈물을 닦아 주자 돌 틈이 벌어진다.', '틈을 벌린다', '눈물을 마신다'],
  ['정체불명의 봉합사', '“품삯은 살 한 점이면 돼요.”', '소매를 걷는다', '실을 받는다'],
  ['빈 무덤', '방금 전까지 따뜻했던 흙이다.', '더 깊이 판다', '흙을 덮는다'],
  ['꺼진 등불', '심지가 머리카락으로 엮여 있다.', '불을 붙인다', '기름을 판다'],
  ['뼛조각 편지', '수신인 칸에 내 묘비 번호가 적혀 있다.', '봉인을 깬다', '반송한다'],
  ['말하는 호박', '“입을 조금만 더 넓게 만들어 줘.”', '칼을 댄다', '씨앗을 받는다'],
  ['검은 고양이', '아홉 번째 목숨을 경매에 부친다.', '입찰한다', '등을 쓰다듬는다'],
  ['마녀의 가마솥', '내 얼굴이 국물에 비친다. 입은 혼자 움직인다.', '국자를 담근다', '수증기를 쐰다'],
  ['거미줄 그네', '빈 그네가 키득거린다.', '올라탄다', '실을 푼다'],
  ['녹슨 덫', '발목 대신 리본이 물려 있다.', '덫을 연다', '리본을 챙긴다'],
  ['웃지 않는 아이', '“오늘은 쉬어도 되나요?”', '자물쇠를 부순다', '고개를 끄덕인다'],
  ['세 개의 선물', '두 상자는 숨을 쉰다.', '움직이는 상자를 연다', '조용한 상자를 연다'],
  ['망가진 인형', '등 뒤에 웃음의 강도를 조절하는 나사가 있다.', '나사를 뽑는다', '태엽을 감는다'],
  ['사탕 가게', '충치도 거스름돈으로 쳐 준다.', '이를 맡긴다', '시식을 한다'],
  ['웃음 가면', '뒷면에 벗는 법이 지워져 있다.', '써 본다', '가면을 판다'],
  ['도망친 요정', '“제 이름을 명단에서 지워 주세요.”', '장부를 찢는다', '숨을 곳을 알려 준다'],
  ['야간 출근부', '퇴근 도장을 찍는 칸이 없다.', '도장을 훔친다', '내 이름을 지운다'],
  ['불량품 상자', '서로 다른 길이의 팔들이 손을 흔든다.', '악수한다', '뚜껑을 닫는다'],
  ['잠든 병정', '총구에서 코 고는 소리가 난다.', '총을 뺏는다', '담요를 덮는다'],
  ['멈춘 굴뚝', '새카만 눈발이 거꾸로 날린다.', '기어오른다', '재를 모은다'],
  ['버려진 썰매', '채찍 손잡이에 내 지문이 남았다.', '채찍을 휘두른다', '방석에 쉰다'],
  ['부러진 뿔', '톱날이 지나간 자리가 반듯하다.', '뿔을 간다', '눈에 묻는다'],
  ['얇은 얼음', '얼음 속에서 누군가 손짓한다.', '얼음을 깬다', '발을 녹인다'],
  ['붉은 코', '유리병 안에 갇힌 불빛이 깜빡인다.', '마개를 뽑는다', '등불로 쓴다'],
  ['빈 마구간', '여물통에 사직서가 수북하다.', '서랍을 뒤진다', '건초에 눕는다'],
  ['저주받은 거울', '거울 안에선 내가 먼저 웃는다.', '유리를 깬다', '거울을 덮는다'],
  ['예언', '“성탄절이 오면 모두가 다시 웃으리라.”', '내일을 산다', '오늘을 지킨다'],
  ['그림자', '내 발밑에서 빠져나와 모자를 벗는다.', '뒤쫓는다', '인사를 받는다'],
  ['가시 왕관', '머리에 꼭 맞는 크기다.', '왕관을 쓴다', '가시를 판다'],
  ['마지막 계약', '모두의 미소를 영원히 보장한다는 문구가 보인다.', '서명한다', '종이를 접는다'],
]
const tracks = ['grave', 'wood', 'village', 'factory', 'snow', 'witch']
const baseHealth = 30
const warningDuration = 1.18
const tau = Math.PI * 2,
  clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
  dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y),
  angle = (p, q) => Math.atan2(q.y - p.y, q.x - p.x)
const vec = (p, a, d) => ({ x: p.x + d * Math.cos(a), y: p.y + d * Math.sin(a) })
function ease(t) {
  t = clamp(t, 0, 1)
  return t * t * (3 - 2 * t)
}
function follow(value, goal, rate, h) {
  return goal + (value - goal) * Math.exp(-rate * h)
}
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)),
  num = (arr, id) => arr.reduce((s, x) => s + (x === id), 0)
let R,
  M,
  B,
  mode = '',
  control = {},
  pointer = null,
  dt = 0,
  clock = 0,
  notice = '',
  until = 0
function rng() {
  R.seed = (Math.imul(R.seed, 1664525) + 1013904223) >>> 0
  return R.seed / 4294967296
}
const pick = (a) => a[Math.floor(rng() * a.length)],
  int = (a, b) => a + Math.floor(rng() * (b - a + 1))
const count = (i) => num(R.items, i),
  bolt = (k, i) => num(R.links[k], i),
  family = (k) => R.body[k] >> 2
function headOnly() {
  return R.body.every((id) => id === -1)
}
function locomotionMode(body) {
  if (body[3] >= 0) return 'walk'
  if (body[1] >= 0 || body[2] >= 0) return 'crawl'
  return 'bounce'
}
function log(key, id) {
  if (!M[key].includes(id)) M[key].push(id)
}
function tell(s) {
  notice = s
  until = clock + 2.5
}
function stats() {
  let body = family(0),
    leg = family(3)
  let max = (F[body]?.[1] ?? baseHealth) + 15 * count(0) + 40 * count(19) + 25 * bolt(0, 86)
  let speed =
    (F[leg]?.[4] || 70) *
    (body === 7 ? 0.9 : 1) *
    (1 +
      0.08 * count(3) -
      0.05 * count(17) +
      0.15 * bolt(3, 70) +
      0.2 * bolt(3, 90) +
      (R.dice?.speed || 0))
  return {
    max,
    speed: clamp(speed, 35, 250),
    haste: 1 + 0.1 * count(2) + 0.25 * count(18) + (body === 3 ? 0.2 : 0),
    gear: Math.max(0.35, 1 - 0.1 * count(11) - 0.18 * bolt(0, 70)),
  }
}
function heal(v) {
  R.hp = Math.min(stats().max, R.hp + v * (1 + 0.2 * count(10) + 0.25 * bolt(0, 76)))
}
function swap(k, id) {
  if (id < 0 && [1, 2].includes(k) && family(3 - k) < 0) return tell('공격할 팔 하나는 남겨야 합니다')
  if (id >= 0 && (!R.bag.includes(id) || id % 4 !== k)) return
  let ratio = R.hp / stats().max
  if (R.body[k] >= 0) R.bag.push(R.body[k])
  R.stash.push(...R.links[k])
  R.links[k] = []
  R.body[k] = id
  R.bag = R.bag.filter((x) => x !== id)
  R.hp = stats().max * ratio
  sound('stitch')
  save()
}
