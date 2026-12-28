// The animation review shares the game's rigs, cells and effect timing.
// Fixed poses and local time keep the preview independent of game saves.
const motionBodies = [
  [-1,-1,-1,-1], [0,-1,-1,-1], [-1,25,-1,-1],
  [-1,25,26,-1], [-1,-1,-1,3], [8,9,10,11],
]
const motionNames = ['머리', '몸통', '한 팔', '양팔', '다리', '전신']
const motionFoes = [0, 5, 12, 20, 25, 4]
function soft(p, r) {
  c.fillStyle = '#0d071eb5'
  c.beginPath()
  c.ellipse(p.x, p.y, r, r * .31, 0, 0, tau)
  c.fill()
}
function motionSample(index, t) {
  const p = { x: 100, y: 133, stride: t * 7.5, lean: .26, facing: 1 }
  const hop = t / (index === 1 ? 1.05 : .9) % 1
  B = { p, time: t, hop, landing: Math.max(0, .18 - .9 * hop), attack: [0, 0, 0] }
  if (index === 0) drawHead(p, 0)
  else if (index < 6) {
    soft({x:100,y:156}, 32)
    puppet(c, motionBodies[index], 100, 156, index === 5 ? 1.66 : 1.82, t, 1, B.attack, 0, 0, p.lean)
  } else {
    const art = motionFoes[index - 6]
    const age = (t + index * .36) % 2.9
    const death = age - 2.25
    const alpha = ease(age / .18) * (1 - ease(death / .26))
    if (alpha) {
      c.save()
      c.globalAlpha = alpha
      soft({x:100,y:145}, 35)
      animateMonster({art,x:100,st:[],facing:1,seq:0,cd:2,stride:t * 5,pace:1,
        motionTime:t,swing:0,gone:death>0,fellAt:t-death}, 112, 145)
      c.restore()
    }
    if (death >= 0 && death < .65) drawEffect({x:100,y:128,id:25,size:98,ttl:.65,
      life:.65-death,a:-.45,kind:'fall',art})
  }
}
function showMotion(t) {
  const cols = innerWidth < 620 ? 2 : 3
  const w = 360, h = 324, cv = c.canvas
  if (cv.width !== w * cols || cv.height !== h * 12 / cols) {
    cv.width = w * cols
    cv.height = h * 12 / cols
  }
  c.imageSmoothingEnabled = false
  c.fillStyle = '#160f21'
  c.fillRect(0, 0, cv.width, cv.height)
  const board = B
  for (let i = 0; i < 12; i++) {
    c.save()
    c.translate(i % cols * w, Math.floor(i / cols) * h)
    c.beginPath()
    c.rect(4, 4, w - 8, h - 8)
    c.clip()
    c.drawImage(images.field0, 207, 65, 196, 176, 4, 4, w - 8, h - 8)
    c.fillStyle = '#150e23aa'
    c.fillRect(0,0,w,h)
    c.scale(1.76, 1.76)
    motionSample(i, t)
    c.fillStyle = '#ffe0ae'
    c.font = 'bold 16px sans-serif'
    c.textAlign = 'center'
    c.fillText(i < 6 ? motionNames[i] : foeNames[motionFoes[i - 6]], 102, 176)
    c.restore()
  }
  B = board
}
