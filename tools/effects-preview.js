// Staged, slowed examples for the illustrated review page. Draw with the
// game's actual sprite, shot and effect routines without starting a run.
const examples = ['혀 채찍', '눈 광선', '물어뜯기', '근접 공격', '선물 폭발', '적의 공격 예고']
function effectExample(i, now) {
  const t = i < 3 ? (now + .3 * i) % .9 : (now + .13 * i) % 1.35
  const contact = [.15, .24, .15, .1, .58, warningDuration][i]
  const age = t - contact
  const hand = [4, 7, 8, 10][Math.floor((now + .13 * i) / 1.35) % 4]
  const x = [66, 52, 113, 99, 64, 78][i]
  const target = [241, 228, 164, 177, 226, 223][i]
  const kind = ['lash', 'beam', 'bite'][i]
  const active = kind && t < .4
  const face = active ? i === 0 ? 3 : i === 1 ? 5 : t < .15 ? 4 : 0 : 0
  const bob = 5 * Math.sin(now * 6)
  if (i === 5 && t < warningDuration) drawWarning({x, y: 90, r: 38, t: -age})
  animateMonster({art:[0,5,2,12,19,1][i], x:target, st:[], cd:1.5, seq:i, stride:now * 6,
    pace:.2, motionTime:now, swing:0, recoil:age > 0 ? 1 - ease(age / .21) : 0, facing:1}, 74, 119)
  if (i === 3 || i === 4) {
    const arm = i === 3 ? hand * 4 + 2 : 2
    const atk = [0, 0, Math.max(0, 1 - t / .42)]
    puppet(c, [0, -1, arm, 3], x, 120, 1.21, now, 0, atk)
  } else {
    const nose = 77 + bob
    c.save()
    c.translate(x, nose)
    santaFace(c, face)
    c.restore()
    if (active) paintHeadAttack({type:kind, t, x:i === 1 ? 331 : target, y:79}, x, nose, 76, 0)
  }
  if (i === 4 && age < 0) {
    drawProjectile({f:0, born:0, speed:260, r:7, x:x + (target - x) * t / contact, y:92, a:0}, t)
  }
  if (i === 5 && t < .96) {
    drawProjectile({enemy:true, born:0, speed:165, x:target - t * 165, y:96, a:Math.PI}, t)
  }
  function sample(id, x, size, life, elapsed, kind = '') {
    if (elapsed >= 0 && elapsed < life)
      drawEffect({x, y:97, a:0, size, id, kind, ttl:life, life:life - elapsed})
  }
  if (i === 3) sample(hand, x, 93, .32, t)
  if (i === 4) sample(12, target, 128, .36, age)
  if (i === 5) sample(26, x, 86, .36, age)
  if (i < 4) sample(25, target, 36, .23, age, kind)
}
function showEffects(time) {
  const narrow = innerWidth < 620
  const cols = narrow ? 2 : 3
  const width = cols * 480, height = 80 + (6 / cols) * 276
  const totalHeight = height + 74 + (narrow ? 4 : 2) * 204
  const cv = c.canvas
  if (cv.width !== width || cv.height !== totalHeight) {
    cv.width = width
    cv.height = totalHeight
  }
  c.imageSmoothingEnabled = false
  c.fillStyle = '#191324'
  c.fillRect(0, 0, width, totalHeight)
  function title(label, y) {
    c.font = 'bold 32px serif'
    c.textAlign = 'center'
    c.fillStyle = '#f0deba'
    c.fillText(label, width / 2, y)
  }
  title('전투 효과   ·   느린 화면', 51)
  title('상태이상 특수 반응', height + 47)
  for (let i = 0; i < 6; i++) {
    const x = i % cols * 480, y = 80 + Math.floor(i / cols) * 276
    c.save()
    c.translate(x + 4, y)
    c.beginPath()
    c.rect(0, 0, 472, 221)
    c.clip()
    c.drawImage(images.field0, 141, 90, 336, 157, 0, 0, 472, 221)
    c.scale(1.58, 1.58)
    effectExample(i, time * .52)
    c.restore()
    c.font = narrow ? 'bold 31px serif' : 'bold 25px serif'
    c.fillStyle = '#ead9b6'
    c.fillText(examples[i], x + 240, y + 255)
  }
  const perRow = narrow ? 2 : 4, w = width / perRow
  for (let i = 0; i < 8; i++) {
    const x = (i % perRow + .5) * w, y = height + 74 + Math.floor(i / perRow) * 204
    const t = (time * .52 + i * .18) % 1.36
    c.fillStyle = '#393730'
    c.fillRect(x - w / 2 + 4, y, w - 8, 196)
    c.save()
    c.translate(x, y + 85)
    if (t < .78) drawEffect({x:0, y:16, id:28+i, size:136, ttl:.78, life:.78-t, a:0})
    c.globalAlpha = t < .78 ? 1 - ease(t / .12) + ease((t - .5) / .28) : 1
    stamp(c, 'reactions', i, 0, 0, 100)
    c.restore()
    c.font = narrow ? 'bold 31px serif' : 'bold 25px serif'
    c.fillStyle = '#ead9b6'
    c.fillText(reactions[i][0], x, y + 173)
  }
}
