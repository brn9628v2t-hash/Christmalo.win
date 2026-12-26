'use strict';
const key='cip.winter.1',pick=a=>a[Math.floor(Math.random()*a.length)],roll=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),cap=(n,a,b)=>Math.min(b,Math.max(a,n)),copy=o=>JSON.parse(JSON.stringify(o));
let meta={level:1,deaths:0,wins:0,kills:0,parts:[],items:[],boss:[],rx:[],sound:true},r=null,storageOK=true,mode='home',B=null;
function loadGame(){
 try{let d=JSON.parse(localStorage.getItem(key));if(d&&d.v===1&&d.meta){meta=d.meta;r=d.run;}}catch{storageOK=false}
}
function save(){
 try{localStorage.setItem(key,JSON.stringify({v:1,meta,run:r}));storageOK=true}catch{storageOK=false}
}
function seen(list,id){if(!meta[list].includes(id))meta[list].push(id)}
function go(m){mode=m;resetControls();render()}
function phase(m){r.phase=m;save();go(m)}
const count=(a,id)=>a.filter(x=>x===id).length,N=id=>r.bag[id]||0,A=(slot,id)=>count(r.sockets[slot],id),T=id=>A(0,id),L=id=>A(3,id);
function maxLife(){return (r.eq[0]<0?50:families[r.eq[0]][2])+N(0)*15+N(19)*40+T(86)*25}
function heal(n){r.hp=Math.min(maxLife(),r.hp+Math.ceil(n*(1+.2*N(10)+.25*T(76))))}
function money(n){r.coins+=Math.round(n*(1+N(9)*.15+N(62)*.3))}
function own(id){return r.eq[id%4]===Math.floor(id/4)||r.spare.includes(id)}
function begin(){
 r={s:0,n:0,eq:[-1,-1,-1,-1],spare:[],bag:{},loose:[],sockets:[[],[],[],[]],hp:50,coins:0,kills:0,history:[],boss:-1};
 let side=roll(1,2),available=parts.filter(p=>p.stage<=meta.level);
 for(const k of [side,pick([0,3,3-side])])acquire({p:pick(available.filter(p=>p.k===k)).id});
 r.hp=maxLife();phase('birth')
}
function acquire(o){
 let old=maxLife();
 if(o.p!=null){
  const p=parts[o.p];if(own(p.id))return;
  if(r.eq[p.k]<0)r.eq[p.k]=p.f;else r.spare.push(p.id);
  seen('parts',p.id)
 }else{
  const i=o.i;seen('items',i);
  if(i<65)r.bag[i]=N(i)+1;
  else if(i<95)r.loose.push(i);
  else if(i<98)heal(maxLife()*[.1,.25,.5][i-95]);
  else money(i===98?30:60);
 }
 r.hp=Math.min(maxLife(),r.hp+Math.max(0,maxLife()-old));
}
function sewing(k,id,what){
 if(!r||r.phase!=='stitch'||mode!=='stitch')return;
 let before=r.hp/maxLife(),f=r.eq[k],s=r.sockets[k];
 if(what==='part'){
  if(id<0&&[1,2].includes(k)&&r.eq[3-k]<0)return toast('팔 하나는 남겨 두세요');
  if(id>=0&&(!r.spare.includes(id)||parts[id].k!==k))return;
  if(f>=0)r.spare.push(f*4+k);
  if(id>=0)r.spare.splice(r.spare.indexOf(id),1);
  r.eq[k]=id<0?-1:parts[id].f;r.loose.push(...s.splice(0))
 }else if(what==='add'){
  if(s.length>=2||!r.loose.includes(id)||f<0||!items[id].fit.includes(k))return;
  s.push(id);r.loose.splice(r.loose.indexOf(id),1);
 }else if(s.includes(id)){s.splice(s.indexOf(id),1);r.loose.push(id)}
 r.hp=before*maxLife();save();render()
}
function loot(kind,rank=0,avoid=[]){
 if(kind==='신체'){
  let pool=parts.filter(p=>p.stage<=meta.level&&!own(p.id)&&!avoid.some(o=>o.p===p.id));
  let empty=pool.filter(p=>r.eq[p.k]<0);
  if(pool.length)return {p:pick(empty.length&&r.n===1?empty:pool).id};
 }
 if(kind==='단추')return {c:roll(30,50)};
 let n=roll(1,100),g=[[55,85,97,100],[0,65,93,100],[0,0,85,100]][rank].findIndex(v=>v>=n);
 let all=items.filter(x=>x.stage<=meta.level&&x.type===(kind==='부착물'?'부착물':'유물')&&!avoid.some(o=>o.i===x.id)),pool=all.filter(x=>x.g===g);
 return {i:pick(pool.length?pool:all).id}
}
function route(){
 if(r.n===8){r.page=0;phase('memory');return}
 const pattern=[['fight'],['fight','puzzle','event'],['stitch','fight'],['elite','fight','mystery'],['shop','event','fight'],['fight','gift','puzzle'],['rest','stitch','elite'],['boss']];
 r.options=pattern[r.n].map((t,j)=>({t,kind:t==='fight'?(r.n===0?'신체':pick(['신체','유물','부착물','단추'])):t==='puzzle'?'부착물':'',j}));
 phase('route')
}
function openExit(){
 if(!r.options||!r.options.length)route();
 r.exitReady=true;r.phase='exit';save();go('battle')
}
function restoreClearRoom(){
 B={start:copy(r),seed:r.seed||1,p:{x:720,y:455,face:1,move:0,inv:0,slow:0},tm:0,wave:1,waves:1,spawn:0,en:[],bul:[],haz:[],fx:[],pets:[],cd:{},kills:0,rx:[],shield:0,rocks:[],seq:0,cleared:true,drops:r.phase==='ground'?(r.offers||[]).map((o,j)=>({o,x:720+(j-(r.offers.length-1)/2)*160,y:310,taken:false})):[]};
 go('battle')
}
function enterExit(idx){
 if(!B||!B.cleared||!r.exitReady||!r.options[idx])return;
 B=null;r.exitReady=false;r.phase='route';enter(idx)
}
function enter(idx){
 if(!r||!['route','birth'].includes(r.phase))return;
 let o=r.phase==='birth'?{t:'fight',kind:'신체'}:r.options[idx];if(!o)return;
 let t=o.t==='mystery'?pick(['event','gift','puzzle','fight','shop']):o.t;
 r.n++;r.history.push(t);r.room=t;r.kind=o.kind||'유물';r.boss=t==='boss'?(r.s<4?r.s*2+roll(0,1):r.s+4):-1;
 if(['fight','elite','boss'].includes(t)){r.seed=roll(1,2147483646);r.phase='battle';save();battle();return}
 if(t==='shop'){
  r.shop=[];for(const kind of ['유물','유물','부착물','신체']){
   let v=loot(kind,0,r.shop);v.price=v.p!=null?60:prices[items[v.i].g];r.shop.push(v)
  }
  r.shop.push(Math.random()<.5?{i:96,price:25}:{i:97,price:45})
 }
 if(t==='puzzle'){
  const code=Array.from({length:3+Math.floor(r.s/2)},()=>roll(0,3));
  r.puzzle={code,input:[],tries:2,step:0}
 }
 if(t==='gift'){reward(1);return}
 phase(t)
}
function buy(i){
 if(r.phase!=='shop')return;
 let o=r.shop[i];if(!o||o.sold||o.price>r.coins)return;
 r.coins-=o.price;acquire(o);o.sold=true;save();render()
}
function reward(rank){
 r.offers=[];
 for(let j=0;j<(rank?3:1);j++)r.offers.push(loot(rank?['신체','유물',rank===2?'유물':'부착물'][j]:r.kind,rank,r.offers));
 if(B){B.cleared=true;B.bul=[];B.haz=[];B.en=[];B.drops=r.offers.map((o,j)=>({o,x:720+(j-(r.offers.length-1)/2)*160,y:310,taken:false}));r.phase='ground';save();go('battle')}
 else phase('reward')
}
function collectDrop(i){
 if(!B||!B.cleared||r.phase!=='ground')return;
 let d=B.drops[i];if(!d||d.taken)return;
 if(d.o.c)money(d.o.c);else acquire(d.o);
 for(let q of B.drops)q.taken=true;
 r.offers=[];r.phase='exit';r.exitReady=true;
 const pattern=[['fight'],['fight','puzzle','event'],['stitch','fight'],['elite','fight','mystery'],['shop','event','fight'],['fight','gift','puzzle'],['rest','stitch','elite'],['boss']];
 r.options=r.n===8?[]:pattern[r.n].map((t,j)=>({t,kind:t==='fight'?pick(['신체','유물','부착물','단추']):t==='puzzle'?'부착물':'',j}));
 save();toast('문이 열렸습니다');render()
}
function take(i){
 if(r.phase!=='reward')return;
 let o=r.offers[i];if(!o)return;
 if(o.c)money(o.c);else acquire(o);
 r.offers=[];route()
}
function nextChapter(){
 if(r.s===5){meta.wins++;r.page=3;phase('ending');return}
 meta.level=Math.max(meta.level,r.s+2);r.s++;r.n=0;r.history=[];r.boss=-1;route();toast('새로운 신체와 아이템 해금')
}
function finishBattle(){
 if(!B||mode!=='battle')return;
 meta.kills+=B.kills;r.kills+=B.kills;
 for(let i of B.rx)seen('rx',i);
 if(r.boss>=0){seen('boss',r.boss);heal(maxLife()*.2)}
 heal(3*N(41));reward(r.room==='boss'?2:r.room==='elite'?1:0)
}
function die(){
 if(!B||mode!=='battle')return;
 meta.deaths++;meta.kills+=B.kills;
 for(let i of B.rx)seen('rx',i);
 r={s:r.s,n:r.n,kills:r.kills+B.kills,fallen:r.eq.slice()};B=null;phase('dead')
}
function puzzlePress(n){
 let p=r.puzzle;if(r.phase!=='puzzle'||p.step!==1)return;
 const target=p.code.map(v=>(v+[0,0,1,2,3,1][r.s])%4);if([1,4,5].includes(r.s))target.reverse();
 if(n===target[p.input.length]){
  p.input.push(n);if(p.input.length===target.length){r.kind='부착물';return reward(0)}
 }else{
  p.input=[];p.tries--;p.step=0;if(!p.tries){route();toast('봉인이 잠겼습니다');return}toast('한 번 더 기억하세요')
 }
 save();render()
}
loadGame();
