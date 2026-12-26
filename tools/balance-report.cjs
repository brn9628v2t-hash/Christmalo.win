const fs = require('fs'),
  p = 'docs/',
  data = fs
    .readFileSync(p + 'simulation.csv', 'utf8')
    .trim()
    .split('\n')
    .slice(1)
    .map((x) => x.split(',')),
  runs = JSON.parse(fs.readFileSync('docs/runs.json')),
  s = runs.filter((r) => r.won)
let out = fs.readFileSync(p + 'BALANCE.md', 'utf8').split('## 실제 전투 코드로 측정한 결과')[0]
out +=
  '## 실제 전투 코드로 측정한 결과\n\n독립 전투 10,000건. 사람이 플레이한 기록은 포함하지 않았다. 표의 평균 시간은 사망과 시간 제한 표본도 포함한다. 결과가 125초를 넘으면 시간 초과로 구분했다. 전투당 0.08초 단위로 계산했다. 기본 스테이지 배율과 신체 표는 유지했다. 2~3웨이브의 일반전은 6~11기, 3~4웨이브의 정예전은 10~15기와 마지막 정예 한 기를 사용한다. 진행 단계와 무관하게 모든 신체 계열에서 각 슬롯을 뽑고 2~17개 유물을 부여했다. 격회로 각 부위에 호환 부착물을 하나씩 추가했다.\n\n| 구분 | 전투 수 | 승률 | 평균 시간 | 평균 단추 | 시간 초과 |\n|---|---:|---:|---:|---:|---:|\n'
for (let x of data.filter((x) => /^(구역|장 |전략|보스 )/.test(x[0])))
  out +=
    '| ' +
    x[0].replace('전략 0', '정지').replace('전략 1', '거리 유지').replace('전략 2', '탄과 장판 회피') +
    ' | ' +
    x[1] +
    ' | ' +
    x[3] +
    '% | ' +
    x[4] +
    '초 | ' +
    x[6] +
    ' | ' +
    x[8] +
    ' |\n'
out +=
  '\n전체 시간 초과 ' +
  data.filter((x) => x[0].startsWith('전략')).reduce((n, x) => n + Number(x[8]), 0) +
  '건이다. 정지 근접 조합과 원거리 적이 서로 접근하지 못하는 경우를 포함한다. simulation.csv에는 부위, 양팔 조합, 아이템, 반응 및 상태 발생별 집계가 있다. 아이템과 반응 발생 집단은 중복되며 각각의 인과 효과를 분리하는 실험은 아니다.\n\n'
for (let category of ['왼팔 ', '몸통 ', '다리 ', '반응 ', '아이템 ']) {
  let a = data.filter((x) => x[0].startsWith(category) && +x[1] >= 100).sort((a, b) => b[3] - a[3])
  if (a.length)
    out +=
      '- ' +
      a[0][0] +
      ' 사용 표본의 승률은 ' +
      a[0][3] +
      '%였고 ' +
      a.at(-1)[0] +
      ' 사용 표본은 ' +
      a.at(-1)[3] +
      '%였다.\n'
}
out +=
  '\n## 별도 캠페인 100회\n\n매번 초기 해금으로 시작해 ' +
  s.length +
  '회 완주했다. 여정당 평균 소비는 ' +
  (runs.reduce((a, x) => a + x.spent, 0) / runs.length).toFixed(1) +
  '단추였다. 완주한 시도의 전투 시계 합은 평균 ' +
  (s.reduce((a, x) => a + x.t, 0) / s.length / 60).toFixed(1) +
  '분이다. 전투 AI는 거리와 탄을 피하고, 상점·휴식·퍼즐을 선호하며 드롭과 문 좌표로 이동한 것으로 처리한다. 퍼즐 풀이 시간과 삽화, 보상 검토, 방 사이의 수동 이동은 측정하지 않았다. 실제 40~50분 목표는 검증 전이다. 정예전 평균도 목표보다 짧다.\n\n캠페인 요약은 runs.json, 첫 완주 상세 기록은 campaign.json이다. 각 행의 값은 장, 방, 구역, 부위 ID, 전투 전 체력, 방 종료 체력, 단추, 유물 수, 누적 전투 초다.\n'
fs.writeFileSync(p + 'BALANCE.md', out)
