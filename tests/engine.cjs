const fs = require('fs')
const files = [
  'core/content',
  'save/state',
  'systems/routes',
  'systems/rooms',
  'systems/puzzle',
  'combat/impact',
  'combat/weapons',
  'combat/board',
]
module.exports = (fn) =>
  new Function(
    'rules',
    'assert',
    files.map((f) => fs.readFileSync('src/' + f + '.js', 'utf8')).join('\n') +
      `
 const audio={},localStorage={getItem:k=>audio[k],setItem:(k,v)=>audio[k]=v}
 function sound(){}function music(){}function screen(type){mode=type}function play(){mode='play'}function panel(){}function illustration(){}function btn(){}function icon(){}function promptDrop(){}function story(k){mode=k}function setTimeout(){}
 let seq=7;Math.random=()=>((seq=(Math.imul(1664525,seq)+1013904223)>>>0)/4294967296)
 M=fresh()
 function init(){R=null;M=fresh();startRun()}
 function direct(stage,type=0,boss=null,randomWaves=false){
 R.s=stage;R.type=type;R.clear=false;R.boss=boss??(stage<4?stage*2:stage+4);R.waves=type===9?1:(randomWaves?int(2,3):2)+(type===1?1:0);resetBoard();wave()
 }
 function auto(policy,h=.08,advance=stepBoard){
 let p=B.p,e=nearest(p),x=0,y=0
 if(policy&&e){
 let a=angle(p,e),d=dist(p,e)-e.r
 let melee=[1,2].every(k=>family(k)<0||[4,7,8,10].includes(family(k)))
 let desired=headOnly()?155:melee?50:policy===1?162:208
 let drift=clamp((d-desired)/55,-1.3,1)
 let factor=policy===2?.96:.52
 x=Math.cos(a)*drift-Math.sin(a)*factor;y=Math.sin(a)*drift+Math.cos(a)*factor
 if(policy===2){
 for(let q of B.shots)if(q.enemy&&dist(q,p)<57){let t=angle(q,p);x+=Math.cos(t)*2;y+=Math.sin(t)*2}
 for(let w of B.warn)if(dist(p,w)<w.r+24){let t=angle(w,p);x+=Math.cos(t)*2;y+=Math.sin(t)*2}
 }
 const bounds=roomBounds()
 if(p.x<bounds.left+70)x+=1.2;if(p.x>bounds.right-70)x-=1.2
 if(p.y<bounds.top+56)y+=1.2;if(p.y>bounds.bottom-70)y-=1.2
 }
 advance(h,x,y)
 }
 ;(` +
      fn.toString() +
      `)()`,
  )(require('../src/data/rules.json'), require('node:assert/strict'))
