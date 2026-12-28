import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const scripts=['data','core','combat','draw','ui'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
let state=new Map(),nodes={},seed=27;
const dom=id=>nodes[id]??={id,style:{},events:{},innerHTML:'',getContext(){return {}},addEventListener(n,f){this.events[n]=f},setPointerCapture(i){this.captured=i},insertAdjacentHTML(){},pause(){}};
let c=vm.createContext({assert,console,performance,document:Object.assign(dom('document'),{getElementById:dom}),window:dom('window'),Math:Object.assign(Object.create(Math),{random:()=>((seed=seed*16807%2147483647)/2147483647)}),localStorage:{setItem:(k,v)=>state.set(k,v),getItem:k=>state.get(k)},Image:class{},setTimeout(){},clearTimeout(){},requestAnimationFrame(){},innerWidth:852,innerHeight:393});
vm.runInContext(scripts,c);
vm.runInContext(`
assert.equal(parts.length,48);assert.equal(items.length,100);assert.equal(statusNames.length,8);assert.equal(reactions.length,8);assert.equal(chapters.length,6);assert.equal(bosses.length,10);
for(let pool of [parts,items])assert.equal(new Set(pool.map(o=>o.name)).size,pool.length);
assert.equal(items.filter(i=>i.stage===1).length,55);
action('play');assert.equal(mode,'opening');for(let j=0;j<3;j++)action('page');
assert.equal(mode,'birth');assert.equal(r.eq.filter(v=>v>=0).length,2);
action('first');assert.equal(mode,'battle');
const pointer=(n,x,y,id=1)=>canvas.events[n]({pointerType:'touch',pointerId:id,clientX:x,clientY:y});
pointer('pointerdown',170,270);pointer('pointermove',240,270);pointer('pointermove',50,20,2);
for(let j=0;j<15;j++)tick(1/60);assert(B.p.x>750&&B.p.y===360);
pointer('pointerup',240,270);assert.equal(movement().x,0);
pointer('pointerdown',90,300);pointer('pointermove',25,240);assert(movement().x<0&&movement().y<0);pointer('pointercancel',25,240);assert.equal(movement().y,0);
let seed0=r.seed;r.coins+=12;window.events.blur();assert.equal(mode,'pause');action('home');action('play');assert.equal(seed0,r.seed);assert.equal(r.coins,0);
console.log('PASS counts, opening, pointer capture/move/up/cancel, pause, checkpoint');
function grabDrop(i){B.p.x=B.drops[i].x;B.p.y=B.drops[i].y;tick(.016);assert.equal(r.phase,'exit')}
function leaveDoor(i){let q=doorPlaces(r.n===8?1:r.options.length)[i];B.p.x=q.x;B.p.y=q.y;tick(.016)}
function runFor(seconds,move=true){
 for(let i=0;i<60*seconds&&mode==='battle'&&!B.cleared;i++){
  if(move){
   let a=B.tm*.73,t=nearest(B.p),q=vec({x:720,y:360},a,390);q.y=360+193*Math.sin(a);
   if(t&&[4,7,8,10].includes(r.eq[1])&&dist(t,B.p)>180)q=t;
   let alpha=angle(B.p,q);joy={id:1,dx:Math.cos(alpha),dy:Math.sin(alpha)}
  }
  tick(1/60);if(B){assert(Number.isFinite(B.p.x)&&Number.isFinite(r.hp));for(let e of B.en)assert(Number.isFinite(e.hp))}
 }
}
r.eq=[-1,6,9,-1];r.hp=maxLife();runFor(80);assert.equal(r.phase,'ground');assert.equal(r.kills,9);
const offer1=JSON.stringify(r.offers);loadGame();assert.equal(JSON.stringify(r.offers),offer1);
restoreClearRoom();assert.equal(r.phase,'ground');B.p.x=B.drops[0].x;B.p.y=B.drops[0].y;tick(.016);assert.equal(r.phase,'exit');assert.equal(r.options.length,3);B.p.x=doorPlaces(3)[1].x;B.p.y=doorPlaces(3)[1].y;tick(.016);assert.equal(mode,'puzzle');action('memorize');for(let i of [...r.puzzle.code])action('key',i);assert.equal(r.phase,'ground');grabDrop(0);leaveDoor(0);assert.equal(mode,'stitch');
r.spare=[5];r.loose=[65,66,67];sewing(1,5,'part');sewing(1,65,'add');sewing(1,66,'add');sewing(1,67,'add');assert.equal(r.sockets[1].length,2);loadGame();assert.deepEqual(r.sockets[1],[65,66]);sewing(1,25,'part');assert.equal(r.loose.length,3);r.n=4;r.routeChoices=[0,1,0,0];route();r.coins=500;leaveDoor(0);buy(0);let after=r.coins;buy(0);assert.equal(r.coins,after);loadGame();assert(r.shop[0].sold);assert.equal(r.coins,after);assert.equal(r.shop.length,5);
console.log('PASS automatic wave clear, reward restore, puzzle, stitching, shop persistence and double-purchase guard');
r.boss=-1;r.room='fight';battle();spawn(0);let enemy=B.en[0];enemy.hp=2000;
for(let [i,pair] of [[1,2],[3,2],[1,8],[4,6],[5,3],[0,3],[4,2],[5,6]].entries()){
 enemy.st={};enemy.immune={};for(let k of pair)apply(enemy,k,10);assert(B.rx.includes(i),'reaction '+i)
}
enemy.st={};enemy.immune={};apply(enemy,0,10,true);apply(enemy,0,10,true);assert(enemy.st[1]);
r.hp=1;B.p.inv=0;r.bag={};damage(50);tick(.016);assert.equal(mode,'dead');loadGame();assert.equal(meta.deaths,1);action('revive');assert.equal(r.coins,0);assert.equal(r.n,0);
console.log('PASS all reactions, frost synergy, death, revive and meta save');
for(let f=0;f<12;f++){
 begin();r.eq=[f,f,f,f];r.hp=maxLife();r.boss=-1;r.room='fight';r.seed=f+1;battle();runFor(12);assert(['battle','dead'].includes(mode))
}
for(let i=0;i<100;i++){begin();acquire({i});assert(meta.items.includes(i))}
for(let i=0;i<10;i++){
 begin();r.s=i<8?Math.floor(i/2):i-4;r.room='boss';r.boss=i;r.n=8;r.eq=[7,2,2,3];r.bag={19:4,1:8,2:10,15:2,5:6};r.hp=maxLife();r.seed=800+i;battle();runFor(100);assert.equal(r.phase,'ground','boss '+i);assert(meta.boss.includes(i))
}
console.log('PASS all families, 100 acquisition paths, 10 boss clears with fixed test equipment');
meta.level=1;begin();r.eq=[7,6,9,6];r.bag={19:4,1:10,2:10,5:10,29:1,25:1,41:6};r.hp=maxLife();let steps=0;
while(mode!=='ending'&&steps++<220){
 switch(mode){
 case 'birth':enter(0);break;
 case 'route':enter([0,2,0,0,0,1,0,0][r.n]);break;
 case 'event':action('risk');break;
 case 'puzzle':action('memorize');{let a=r.puzzle.code.map(v=>(v+[0,0,1,2,3,1][r.s])%4);if([1,4,5].includes(r.s))a.reverse();for(let i of a)action('key',i)}break;
 case 'shop':buy(4);route();break;
 case 'stitch':route();break;
 case 'battle':if(B.cleared){if(r.phase==='ground')grabDrop(0);else leaveDoor(r.n===8?0:[0,2,0,0,0,1,0,0][r.n])}else runFor(120);break;
 case 'reward':take(0);break;
 case 'rest':action('rest');break;
 case 'memory':assert.equal(r.history.length,8);nextChapter();break;
 default:throw Error(mode)
 }
}
assert.equal(mode,'ending');assert.equal(meta.level,6);assert.equal(meta.wins,1);for(let i=0;i<3;i++)action('page');assert(!r);assert.equal(mode,'home');
console.log('PASS six chapters, 48 rooms, unlocks, ending and title with fixed test equipment');
`,c);
if(process.argv.includes("--campaign")) vm.runInContext(`
let levels=[0,0,0,0,0,0,0],best=0;
meta.level=1;
for(let seq=0;seq<15;seq++){
 begin();let rooms=0;
 while(!['dead','ending'].includes(mode)&&rooms++<220){
  switch(mode){
  case 'birth':enter(0);break;
  case 'route':enter([0,2,0,1,0,1,0,0][r.n]);break;
  case 'event':action('risk');break;
 case 'puzzle':action('memorize');{let a=r.puzzle.code.map(v=>(v+[0,0,1,2,3,1][r.s])%4);if([1,4,5].includes(r.s))a.reverse();for(let i of a)action('key',i)}break;
  case 'shop':for(let j of [4,0,1,2])buy(j);route();break;
  case 'stitch':for(let i of r.loose.slice()){for(let k of [1,2,0,3])sewing(k,i,'add')}route();break;
  case 'battle':if(B.cleared){if(r.phase==='ground')grabDrop(r.offers.length===1||r.eq.includes(-1)?0:1);else leaveDoor(r.n===8?0:[0,2,0,1,0,1,0,0][r.n])}else {runFor(140);if(mode==='battle'&&!B.cleared)throw Error('time limit stage '+r.s+' '+r.n+' '+r.eq)}break;
  case 'reward':take(r.offers.length===1?0:r.eq.includes(-1)?0:1);break;
  case 'rest':action('rest');break;
  case 'memory':nextChapter();break;
  default:throw Error(mode)
  }
 }
 levels[mode==='ending'?6:r.s]++;best=Math.max(best,r.s*8+r.n);
 console.log('run',seq,mode,r.s+1,r.n,r.kills)
}
console.log('distribution',levels,best)
`,c)
if(process.argv.includes("--opening")) vm.runInContext(`
for(let f of [6,7,9]){
 for(let load of [0,1,2]){
 let sum=0,win=0,elapsed=0;
 for(let i=0;i<18;i++){
  begin();r.eq=[load===0?7:-1,f,load===2?f:-1,load===1?6:-1];r.hp=maxLife();r.room='fight';r.seed=roll(1,223322);battle();runFor(70);
  if(r.phase==='ground'){sum+=r.hp;win++}
 }
 console.log("opening",f,load,win,Math.round(sum/Math.max(win,1)))
 }
}
`,c)

// Verify the same image and cells are used in the battle canvas and the UI.
const sheet=fs.readFileSync(vm.runInContext('atlas.src',c));
assert.equal(sheet.toString('ascii',8,16),'WEBPVP8X');
assert.ok(sheet[20]&0x10,'character sheet requires alpha');
c.sheetW=1+sheet.readUIntLE(24,3);
c.sheetH=1+sheet.readUIntLE(27,3);
vm.runInContext(`
{
 assert.deepEqual(actorGrid,{columns:6,rows:7,count:37});
 atlas.naturalWidth=sheetW;atlas.naturalHeight=sheetH;atlas.onload();
 assert.equal(sprites.length,actorGrid.count);
 assert.deepEqual(sprites[0],{x:0,y:0,size:320});
 assert.deepEqual(sprites[35],{x:1600,y:1600,size:320});
 assert.deepEqual(sprites[36],{x:0,y:1920,size:320});
 assert(stamp(0).includes('background-size:600% 700%;background-position:0% 0%'));
 assert(stamp(36).includes('background-position:0% 100%'));
 assert.deepEqual(bossArt,[30,31,32,7,14,16,17,18,34,35]);
 const seen=new Set([0,...bossArt]);
 for(let s=0;s<chapters.length;s++){
  begin();r.s=s;r.room='elite';r.boss=-1;r.seed=27;battle();
  for(let w=1;w<=B.waves;w++){
   const start=B.en.length;
   wave();
   if(s===2){
    const gifts=B.en.slice(start).filter(e=>e.kind===3);
    assert(gifts.length>0 && gifts.every(e=>e.art===(w%2?15:36)));
   }
  }
  for(const e of B.en)seen.add(e.art);
  if(s===2){
   const gifts=B.en.filter(e=>e.kind===3);
   for(const key of ['hp','spd','rad'])assert(gifts.every(e=>e[key]===gifts[0][key]));
  }
 }
 assert.deepEqual([...seen].sort((a,b)=>a-b),Array.from({length:37},(_,i)=>i));
 console.log('PASS transparent sheet, 37 reachable cells, boss portraits and gift variants');
}
`,c)
