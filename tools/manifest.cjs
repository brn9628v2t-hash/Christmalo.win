const fs = require('fs'),
  rules = require('../src/data/rules.json'),
  media = require('../out/files.json'),
  rig = require('../art_source/metadata/rig.json')
let { parts, foeNames, events } = new Function(
  'rules',
  fs.readFileSync('src/core/content.js', 'utf8') + ';return {parts,foeNames,events}',
)(rules)
let text =
  '# 에셋 목록\n\n픽셀 원화는 art_source/originals/pixel, 신체 검수본은 art_source/pending에 있다. 일부 효과와 소품, 아이템, 사건 및 퍼즐 그림은 art_source/originals의 기존 원화를 픽셀 팔레트로 변환했다. 생성 지시와 제작 요약은 art_source/prompts/pixel에 있다. 셀 번호는 0부터 행 우선으로 읽는다. 신체 48종은 승인 대기 중이다.\n\n| ID | 파일 및 셀 | 용도 | 상태 |\n|---|---|---|---|\n'
function add(id, name, kind, cell = '', state = '생성 · 빌드 연결') {
  if (!media[name]) throw Error(name)
  text +=
    '| ' +
    id +
    ' | ' +
    media[name] +
    (cell !== '' ? ' #' + cell : '') +
    ' | ' +
    kind +
    ' | ' +
    state +
    ' |\n'
}
const namedSheets = {
  winter: '사선 돌담과 계단, 전경, 낙엽 및 재질별 파편 16종',
  props: '픽셀 지형 장식, 등불 및 화면 표시 16종',
  lodge: '휴식 공간',
  heads: '산타 표정 9종 · 열매, 잎과 금색 방울 제거',
  strikes: '전투 효과 16종',
  reactions: '특수 반응 8종 · 전투와 도감 공용',
}
Object.keys(media).forEach((n) =>
  add(
    n,
    n,
    namedSheets[n] || (media[n].endsWith('mp3') ? 'BGM 또는 효과음 뱅크' : '배경 또는 스프라이트 시트'),
    '',
    n.startsWith('parts') ? '시안 · 검수 빌드' : n === 'heads' ? '원본 및 셀 좌표 교체 · 빌드 연결' : '생성 · 빌드 연결',
  ),
)
parts.forEach(({ name }, i) =>
  add('P' + i, 'parts' + ((i / 12) | 0), name, i % 12, '검수 대기 · 시안 표시'),
)
rules.items.forEach(({ name }, i) => add('I' + i, 'items' + ((i / 25) | 0), name, i % 25))
foeNames.forEach((n, i) => add('E' + i, i < 36 ? 'foes' : 'boss', n, i < 36 ? i : i - 36))
events.forEach(([n], i) => add('V' + i, 'events' + ((i / 15) | 0), n, i % 15))
for (let [sheet, list] of Object.entries({
  winter: '눈덮인돌담 석조계단 철책 양초 무성한가지 묘비무리 관목 매달린등불 단풍잎 참나무잎 뼈 나무조각 과자조각 톱니바퀴 얼음조각 천조각',
  props: '눈덮인묘비 붉은관 등불기둥 가로등 철책 고목 가시덤불 십자가 심장 단추 일시정지 등불 호박 선물 전나무 수정',
  traces: '늘어나는혀 착지핏자국 구형돌길',
  passages: '묘지계단 가시덤불 설원계단 뿌리계단',
  cuts: '묘지가로길 숲가로길 설원가로길 하단계단',
  heads: '미소 착지 압축 채찍 물기 광선 피격 사망 부활',
  strikes: '타격광 잉크방울 리본 포장지 속도선 베기 발톱자국 눈광선 가시고리 적탄 보호막 별빛 눈결정 깃털 연기 물기',
  reactions: rules.reactions.map(([name]) => name.replaceAll(' ', '')).join(' '),
  ui: '체력 단추 몸통 왼팔 오른팔 다리 부착물 전투 정예 봉합실 상점 휴식 보물 퍼즐 사건 미확인 보스 둔화 빙결 화상 중독 속박 공포 밀치기 유인 설정 정지 도감 잠금 방향 음향 나침반 열린문 닫힌문 장식 별',
  objects:
    '묘비 호박 과자집 톱니 얼음 나무 관 고목 사탕가게 장난감 썰매 제단 양초 장작 재봉틀 표지판 보물함 베개 문 바늘',
  fx: '선물 눈덩이 총알 단검 뿔 사탕폭탄 뼈 발톱 쇠사슬 영혼 낫 거미줄 선물폭발 얼음파편 빙결 섬광 충격파 사탕폭발 독안개 웅덩이 까마귀 미끼 불꽃 공포 회복 타격 예고 적탄 열충격 독성폭발 산산조각 파열 역병의공포 냉독 화형 악몽의충격',
  prologue: '작업장 노동 잠 방문 습격 폭우',
  graveyard: '투척 구덩이 출토 묘지 그림자 회수',
  finale: '복귀 고정된미소 복종 벽장식 왕좌 노동재개',
  puzzles: '묘비 호박 과자 기계 얼음 마법진',
  special: '봉합실 상점 휴식 보물',
})) {
  list
    .split(' ')
    .forEach((n, i) =>
      add(
        sheet + '-' + i,
        sheet,
        sheet === 'heads' && i === 1 ? '착지와 수염 복원 사이의 중간 자세' : n,
        i,
        sheet === 'graveyard' ? ['오프닝 · 사망', '오프닝 마지막 · 사망', '사망 후 부활 전용', '시트 수록 · 예비', '사망 전용', '사망 전용'][i] :
        sheet === 'heads' && i === 8 ? '시트 수록 · 예비' :
        (sheet === 'fx' && (i === 25 || i >= 27)) || (sheet === 'traces' && i === 2) || (sheet === 'objects' && i >= 12) || (sheet === 'ui' && [2, 3, 4, 5, 6, 28, 29, 32, 33, 34].includes(i))
          ? '시트 수록 · 일부 예비'
          : '생성 · 연결',
      ),
    )
}
if (media.runes) for (let j = 0; j < 30; j++) add('rune' + j, 'runes', '퍼즐 조작물', j)
// Preserve the hand-written art notes below the generated table.
if (fs.existsSync('docs/ASSET_MANIFEST.md')) {
  const previous = fs.readFileSync('docs/ASSET_MANIFEST.md', 'utf8')
  const notes = previous.indexOf('\n## ')
  if (notes >= 0) text += previous.slice(notes)
}
fs.writeFileSync('docs/ASSET_MANIFEST.md', text)
