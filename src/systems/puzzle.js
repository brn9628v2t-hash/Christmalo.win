function puzzle() {
  let s = R.s,
    v = R.variant
  if (!R.puz) {
    let n = v + 3,
      seq = times(n, (i) => i)
    for (let i = n - 1; i > 0; i--) {
      let j = int(0, i)
      ;[seq[i], seq[j]] = [seq[j], seq[i]]
    }
    R.puz = { n, seq, index: 0, angles: times(n, () => int(1, 3)), lane: 1 }
    save()
  }
  let q = R.puz,
    n = q.n,
    i = q.index,
    labels = [
      '비문을 따라 왼쪽부터 순서대로 누르세요',
      '호박이 속삭인 순서를 기억하세요',
      '조각을 눌러 모두 똑바로 세우세요',
      '맞물린 톱니를 모두 위로 맞추세요. 오른쪽 톱니도 함께 회전합니다.',
      '깨지지 않은 얼음 위로 한 칸씩 건너세요',
      '모든 문양을 위로 맞추세요. 다음 문양은 반대로 회전합니다.',
    ][s]
  let row = ''
  if (s < 2)
    row =
      '<div class="clue">' +
      q.seq
        .map((j, k) => '<b style="color:' + (k < i ? '#c3915b' : '#ffebbb') + '">' + (j + 1) + '</b>')
        .join(' · ') +
      '</div>'
  if (s === 4) row += '<p>호수 건너편까지 ' + (n - i) + ' 걸음</p>'
  row +=
    '<div class="row">' +
    times(s === 4 ? 3 : n, (j) => {
      let frozen = s === 4 && q.seq[i] % 3 !== j
      let deg = q.angles[j] * 90
      return btn(
        'rune-' + j,
        '<div style="transform:rotate(' +
          ([2, 3, 5].includes(s) ? deg : 0) +
          'deg);opacity:' +
          (frozen ? 0.32 : 1) +
          '">' +
          icon('runes', s * 5 + (s === 4 ? (q.index + j) % 5 : j)) +
          '</div>' +
          (s < 2 ? j + 1 : s === 4 ? (frozen ? '균열' : '얼음') : ['북', '동', '남', '서'][q.angles[j]]),
      )
    }).join('') +
    '</div>'
  screen(
    'puzzle',
    panel(
      ['묘비의 순서', '속삭이는 호박', '조각난 과자', '고장 난 태엽', '얼음 호수', '뒤틀린 마법진'][s],
      '<div class="cols">' +
        illustration('puzzles', s, 3, 2) +
        '<div>' +
        labels +
        row +
        '</div></div>' +
        btn('leave', '보상 없이 건너뛰기'),
    ),
  )
  if (s === 1)
    setTimeout(
      () => {
        if (mode === 'puzzle' && document.querySelector('.clue'))
          document.querySelector('.clue').textContent = '· '.repeat(n - i)
      },
      i ? 40 : 2000,
    )
}
function rune(j) {
  let q = R.puz,
    s = R.s,
    n = q.n
  if (s < 2 || s === 4) {
    if (j === q.seq[q.index] % (s === 4 ? 3 : n)) q.index++
    else {
      q.index = 0
      tell('처음부터 다시 시도하세요')
    }
    if (q.index === n) return finishRoom(true)
  } else {
    q.angles[j] = (q.angles[j] + 1) % 4
    if (s !== 2 && j + 1 < n) q.angles[j + 1] = (q.angles[j + 1] + (s === 5 ? 3 : 1)) % 4
    if (!q.angles.some(Boolean)) return finishRoom(true)
  }
  save()
  puzzle()
}
