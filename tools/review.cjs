const fs = require('fs'),
  pw = require('playwright')
const read = (f) => fs.readFileSync(f, 'utf8'),
  art = 'art_source/',
  dest = art + 'review_sheets/'
let atlas = {},
  files = {}
for (let f of fs.readdirSync(art + 'metadata'))
  if (f !== 'rig.json') {
    let n = f.split('.')[0]
    atlas[n] = JSON.parse(read(art + 'metadata/' + f))
    let path = ['pending/', '../assets/characters/', '../assets/items/', '../assets/ui/']
      .map((dir) => art + dir + n + '.webp')
      .find((x) => fs.existsSync(x))
    files[n] = 'data:image/webp;base64,' + fs.readFileSync(path).toString('base64')
  }
files.field0 = 'data:image/webp;base64,' + fs.readFileSync('assets/backgrounds/field0.webp').toString('base64')
// Horizontal alpha centroids of the upper fifth of each sleeve. Arm pairs
// are drawn individually and can have slightly different attachment points.
const shoulderPins = [
  [.67, .34], [.72, .28], [.63, .43], [.67, .34], [.59, .46], [.52, .50],
  [.71, .29], [.71, .27], [.64, .35], [.72, .26], [.52, .48], [.69, .31],
]
let rig = Array.from({ length: 48 }, (_, id) => {
  let k = id % 4,
    f = id >> 2,
    src = atlas['parts' + ((id / 12) | 0)].metadata[id % 12].box
  const px = shoulderPins[f][k - 1]
  let w = Math.round(Math.max(10, Math.min(26, (src.width / src.height) * 35)))
  let leg = k === 3
  return {
    id,
    family: f,
    slot: k,
    path: 'art_source/pending/parts' + ((id / 12) | 0) + '.webp',
    cell: id % 12,
    source: src,
    canvas: [512, 512],
    render: leg ? [15, 30] : k ? [w, 34] : [32, 32],
    pivot: leg ? [0.5, 0.1] : k ? [px, 0.09] : [0.5, 0.5],
    axis: leg ? [0.5, 0.5] : [0.5, k === 1 ? 0.43 : 0.57],
    cut: leg ? [0.47, 0.81, 1] : [0.4, 0.66, 1],
    neck: [0, -23],
    shoulders: [
      [-13, -22],
      [13, -22],
    ],
    elbow: [0.5, 0.4],
    wrist: [0.5, 0.66],
    pelvis: [
      [-7, -4],
      [7, -4],
    ],
    knee: [0.5, 0.47],
    foot: [0.5, 0.81],
    muzzle: [0.5, 0.88],
    layer: [1, 2, 3, 0][k],
  }
})
fs.writeFileSync(art + 'metadata/rig.json', JSON.stringify(rig, null, 1))
let script =
  'const atlas=' +
  JSON.stringify(atlas) +
  ',rig=' +
  JSON.stringify(rig) +
  ',rules=' +
  read('src/data/rules.json') +
  ',files=' +
  JSON.stringify(files) +
  ',images={};\n' +
  read('src/core/content.js') +
  '\n' +
  read('src/animation/puppet.js') +
  '\n' +
  read('src/animation/monsters.js') + '\n' +
  read('src/animation/effects.js') + '\n' +
  read('src/animation/head.js') + '\n' +
  read('tools/effects-preview.js') + '\n' + read('tools/motion-preview.js')
let layout = `
const c=document.querySelector('canvas').getContext('2d')
const pages=[
 ['신체 원화  ·  48',4,48,360,212],['동일 계열 조립',4,12,360,340],['교차 조립',4,12,360,340],['부분 조립',4,4,360,340],['전투 크기  ·  화면 높이 540',6,24,240,146],['몬스터와 보스',6,47,240,210],['아이템 원화',10,100,175,162]]
pages.push(['전투 효과'], ['동작 비교'])
function combo(i){
 let base=i%12*4
 return i>=24?[[ -1,25,14,7],[-1,17,34,-1],[-1,-1,-1,43],[-1,-1,-1,-1]][i-24]:[base,(base+(i>=12?5:1))%48,(base+(i>=12?18:2))%48,(base+(i>=12?31:3))%48]
}
function show(p,t){
 if(p===7)return showEffects(t)
 if(p===8)return showMotion(t)
 let [title,cols,n,w,h]=pages[p]
 let cv=c.canvas
 if(cv.width!==cols*w||cv.height!==Math.ceil(n/cols)*h+106){cv.width=cols*w;cv.height=Math.ceil(n/cols)*h+106}
 c.imageSmoothingEnabled=false
 c.fillStyle='#241f32';c.fillRect(0,0,cv.width,cv.height);c.fillStyle='#e9dabe';c.font='bold 32px serif';c.textAlign='center';c.fillText('Christmas in Pieces   /   '+title,cv.width/2,49)
 c.font='17px serif';c.fillText('픽셀아트     ◆     '+(p===0?'신체 48종   ·   작업용 512px 확대본 별도':'머리와 사지의 연결, 외곽선, 축소 가독성을 확인해 주세요'),cv.width/2,83)
 for(let i=0;i<n;i++){
 let x=(i%cols+.5)*w,y=106+(i/cols|0)*h,label=''
 c.fillStyle=(i+(i/cols|0))%2?'#d5c4a6':'#e7dabe';c.fillRect(x-w/2,y,w,h)
 if(p===0||p>=5){
 let kind=p===0?'part':p===5?'foes':'item'
 if(p===5){
   const time=t+i*.27, strike=time%3
   animateMonster({art:i,x,big:i>=36,st:[],cd:3-strike,seq:i,stride:time*(i>=36?4:6),
     pace:.82,motionTime:time,swing:Math.max(0,.36-strike),facing:1},h*.69,y+h*.765)
 }else stamp(c,kind,i,x,y+h*.408,w-20,h*.72)
 label=String(i).padStart(2,'0')+'  '+(p===0?parts[i].name:p===5?foeNames[i]:items[i].name)
 }else{
 let j=i+[0,0,12,24,0][p],b=combo(j)
 let pulse=t%2
 puppet(c,b,x,y+h*.80,p===4?1:2.82,t,1,[0,Math.max(0,1-pulse*2),Math.max(0,1-Math.abs(pulse-1)*2)],0)
 label=(j<12?clans[j]:j>=24?['몸통 없음','팔만','다리만','머리만'][j-24]:'조합 '+(j-11))+'   '+b.map(x=>x<0?'–':x).join(' / ')
 }
 c.font='bold '+(p===6||p===4?15:20)+'px serif';c.fillStyle='#291e19';c.fillText(label,x,y+h-16,w-8)
 }
}
const sections=['parts','families','mixed','santa','scale','monsters','items','effects','motion']
let page=1
function selectSection() {
  const index=sections.indexOf(location.hash.slice(1))
  page=index<0?1:index
  const buttons=document.querySelectorAll('nav button')
  buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(page===i)))
  buttons[page].scrollIntoView({block:'nearest',inline:'center'})
}
window.addEventListener('hashchange',selectSection)
window.addEventListener('resize',selectSection)
pages.forEach(([label],i)=>{
  const el=document.createElement('button')
  el.textContent=label
  el.onclick=()=>{location.hash=sections[i]}
  document.querySelector('nav').append(el)
})
selectSection()
Promise.all(Object.entries(files).map(([n,src])=>{let a=images[n]=new Image;a.src=src;return a.decode()})).then(()=>{
 window.ready=true
 let previous=-1
 function frame(now) {
   if(previous!==page || (page>0 && page<6) || page>=7) show(page,now/1000)
   previous=page
   requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
})
`
let html =
  '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Christmas in Pieces · 원화 검수</title><style>body{background:#151410;color:wheat;margin:auto;max-width:1440px;text-align:center}nav{position:sticky;top:0;background:#151410;white-space:nowrap;overflow-x:auto}button{font:16px serif;padding:12px;background:#362724;color:wheat;border:1px solid #876}button[aria-pressed=true]{background:#77392c;color:#fff5d9}canvas{width:100%;image-rendering:pixelated}@media(max-width:950px){button{font-size:14px;padding:10px}}</style><nav></nav><canvas></canvas><script>' +
  script +
  '\n' +
  layout +
  '</script>'
fs.writeFileSync(dest + 'review.html', html)
;(async () => {
  let browser = await pw.chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
  let tab = await browser.newPage()
  tab.on('pageerror', console.error)
  await tab.setContent(html)
  await tab.waitForFunction(() => window.ready)
  for (let [i, n] of ['parts', 'families', 'mixed', 'partial', 'scale', 'monsters', 'items'].entries()) {
    let data = await tab.evaluate((i) => {
      show(i, 1.65)
      return c.canvas.toDataURL()
    }, i)
    fs.writeFileSync(dest + n + '.png', Buffer.from(data.split(',')[1], 'base64'))
  }
  await browser.close()
})()
