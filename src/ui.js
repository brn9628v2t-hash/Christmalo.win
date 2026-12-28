'use strict';
const screenEl=$('screen'),hud=$('hud'),music=$('music');
let joy={id:null},keys={},tab=0,back='home',slot=0,ac,timer,deathTime=0,lastShot=0;
function audioStart(){
 if(!meta.sound||document.hidden)return;
 try{if(music.paused)music.play().catch(()=>{});if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
}
function sound(kind){
 if(!meta.sound||!ac)return;
 let t=ac.currentTime;if(kind==='shot'&&t-lastShot<.115)return;
 if(kind==='shot')lastShot=t;
 const [f,end,d,v]={hurt:[143,37,.24,.09],shot:[400,112,.07,.025],tap:[930,490,.09,.034],chime:[830,1318,.38,.035],storm:[95,22,.85,.16]}[kind];
 let o=ac.createOscillator(),gain=ac.createGain();o.type=kind==='storm'?'sawtooth':'triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);gain.gain.setValueAtTime(v,t);gain.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(gain);gain.connect(ac.destination);o.start(t);o.stop(t+d+.01)
}
function resetControls(){joy={id:null};keys={}}
function movement(){
 let x=joy.id!=null?joy.dx:(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),y=joy.id!=null?joy.dy:(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0),d=Math.max(1,Math.hypot(x,y));
 return {x:x/d,y:y/d}
}
canvas.addEventListener('pointerdown',e=>{
 if(mode!=='battle'||joy.id!=null)return;
 joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};canvas.setPointerCapture(e.pointerId);audioStart()
});
canvas.addEventListener('pointermove',e=>{
 if(joy.id!==e.pointerId)return;
 let x=e.clientX-joy.x,y=e.clientY-joy.y,d=Math.max(38,Math.hypot(x,y));joy.dx=x/d;joy.dy=y/d
});
for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(joy.id===e.pointerId)resetControls()});
function autoPause(){if(mode==='battle')go('pause');resetControls()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.repeat){if(mode==='pause')go('battle');else autoPause()}else keys[e.code]=true});
document.addEventListener('keyup',e=>delete keys[e.code]);
window.addEventListener('blur',autoPause);
window.addEventListener('resize',()=>{if(innerHeight>innerWidth)autoPause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){autoPause();music.pause()}});
function toast(s){clearTimeout(timer);$('toast').textContent=s;timer=setTimeout(()=>$('toast').textContent='',2150)}
const icons={sound:'M3 9h4l5-5v16l-5-5H3z M15 8q4 4 0 8 M18 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6 M22 9l-6 6',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14 M5 9l4 1 M15 10l4-1',gear:'M9 4l1-2h4l1 2 2 1 2-.3 2.2 3.6L20 10v4l1.2 1.7L19 19.3 17 19l-2 1-1 2h-4l-1-2-2-1-2 .3-2.2-3.6L4 14v-4L2.8 8.3 5 4.7 7 5z M15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0',pause:'M7 5h3v14H7zM14 5h3v14h-3z',close:'M5 5l14 14M19 5L5 19',coin:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M9 9h.5m5 0h.5M9 15h.5m5 0h.5'};
function icon(id){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>'}
function btn(act,s,c='btn',disabled=false,aria=''){return '<button data-do="'+act+'" class="'+c+'" '+(disabled?'disabled':'')+(aria?' aria-label="'+aria+'"':'')+'>'+s+'</button>'}
const row=s=>'<div class="row">'+s+'</div>',tag=s=>'<div class="tag">'+s+'</div>',box=s=>'<div class="wrap">'+s+'</div>',panel=s=>'<div class="panel">'+s+'</div>',title=s=>'<h2>'+s+'</h2>',doll=(c='')=>'<div class="dollbox '+c+'"><canvas id="doll" width="340" height="310"></canvas>'+(c?stamp(29):'')+'</div>';
function stamp(a){
 const {columns,rows}=actorGrid;
 const x=a%columns*100/(columns-1),y=Math.floor(a/columns)*100/(rows-1);
 return '<span class="stamp" style="background-size:'+columns*100+'% '+rows*100+'%;background-position:'+x+'% '+y+'%"></span>'
}
const seal=a=>'<span class="seal">'+(a>=100?itemStamp(a-100):stamp(a))+'</span>';
function itemCrop(id){
 const x=[69,196,319,441,565,687,808,935,1061,1186][id%10],y=[78,214,351,482,615,745,874,993,1104,1205][Math.floor(id/10)],size=id<60?122:id<90?113:98;
 return {x,y,size}
}
function itemStamp(id){
 const {x,y,size}=itemCrop(id);
 return '<span class="stamp item" style="background-size:'+125400/size+'%;background-position:'+(x-size/2)*100/(1254-size)+'% '+(y-size/2)*100/(1254-size)+'%"></span>'
}
const stats=()=>'<div class="stats"><span>♥ '+Math.ceil(r.hp)+' / '+maxLife()+'</span><span>'+icon('coin')+' '+r.coins+'</span></div>';
const closeBtn=(a='back')=>btn(a,icon('close'),'round',false,'닫기');
function home(){
 const corner='<svg viewBox="0 0 100 100"><path stroke-width="1" d="M2 90V2h88M8 78V8h70M2 55Q29 34 11 14Q31 30 51 2 M6 5Q26 36 37 12Q38 6 32 8T33 13M5 6Q36 26 12 37Q6 38 8 32T13 33 M27 27L42 30 30 42Z"/><path fill="currentColor" stroke="none" d="M8 74l-4 8 4 9 4-9zM74 8l8 4 9-4-9-4zM3 3l14 5-8 9z"/></svg>';
 const mark='<svg class="mark" viewBox="0 0 240 46"><g stroke-width="1"><path d="M2 24H94M146 24H238M42 20l9 4-9 4M198 20l-9 4 9 4M88 24l7-4 7 4-7 4zM138 24l7-4 7 4-7 4z"/>'+Array.from({length:8},(_,i)=>'<path transform="rotate('+i*45+' 120 23)" d="M120 1v22m-5-16 5 5 5-5m-9 6 4 4 4-4"/>').join('')+'</g></svg>';
 let snow='<div class="snow">'+Array.from({length:64},(_,i)=>'<i style="left:'+i*37%111+'%;opacity:'+(i%7+1)*.1+';animation-duration:'+(9+i%12)+'s;animation-delay:-'+i*1.7+'s"></i>').join('')+'</div>';
 return snow+'<div class="border">'+corner.repeat(4)+'</div><div class="title">'+mark+'<h1>CHRISTMAS<em>in</em><span>PIECES</span></h1><div class="kicker">산산조각 난 크리스마스</div>'+btn('play','<span class="star">✦</span>'+(r?'이어하기':'게임 시작')+'<span class="star">✦</span>','primary start')+'<div class="links">'+btn('book',icon('book')+'도감','')+'<i></i>'+btn('settings',icon('gear')+'설정','')+'</div></div>'+btn('sound',icon(meta.sound?'sound':'mute'),'round sound',false,meta.sound?'소리 끄기':'소리 켜기')
}
const tales=[
['크리스마스 이브','올해도 공장에는 웃음이 가득했어요. 모든 선물에 빨간 도장을 찍은 산타가 말했지요. “내일도 이렇게 웃는 거야.”'],
['한밤의 손님','산타가 잠들자 문이 살며시 열렸어요. 그림자가 침대에 닿았을 때, 문틈으로 붉은 물이 스며 나왔지요.'],
['이름 없는 묘지','번개가 하늘을 찢었어요. 누군가 마지막 자루를 구덩이에 던졌지요. 그런데 흙 아래서, 툭. 툭.'],
['다시 웃는 공장','산타가 돌아오자 요정들은 다시 웃었어요. 눈이 빨갛게 충혈돼도, 입꼬리와 눈꺼풀에 걸린 쇠고리는 풀리지 않았지요.'],
['쉬지 않는 썰매','루돌프는 이제 숨을 쉬지 않았어요. 그래도 빨간 코는 꺼지지 않았고, 썰매는 밤새 하늘을 달렸지요.'],
['메리 크리스마스','산타는 벽난로 위에 걸린 베나차의 머리에 인사를 건넸어요. “거봐. 모두 행복하잖아.”']];
function tale(){
 let i=r.page;
 if(mode==='opening')return '<button class="opening-frame" data-do="page" aria-label="다음 장면" style="--scene-x:'+i*50+'%"><span class="opening-picture '+(i===1?'bleed':i===2?'storm flash':'')+'"></span></button>';
 let [a,b]=tales[i];return '<div class="story"><figure style="background-position:'+i%3*50+'% 100%"></figure><article>'+tag('EPILOGUE　0'+(1+i%3)+' / 03')+title(a)+'<p>'+b+'</p>'+btn('page',i===5?'책 덮기':'다음 장　›','primary')+'</article></div>'
}
function equipment(){
 return r.eq.map((f,k)=>f<0?'':entry(parts[f*4+k].name,parts[f*4+k].desc+(r.sockets[k].length?' · '+r.sockets[k].map(i=>items[i].name).join(' / '):''),families[f][1])).join('')
}
function entry(n,d,a,action=''){return '<div class="entry">'+(a==null?'':seal(a))+'<div><b>'+n+'</b><small>'+d+'</small></div>'+action+'</div>'}
const artFor=i=>100+i;
function roomHeader(s,a='bag'){return '<div class="top">'+title(s)+stats()+btn(a,'신체 수첩','thin')+'</div>'}
function routeUI(){
 const art={fight:1,elite:33,puzzle:27,event:28,rest:12,shop:17,stitch:8,gift:15,mystery:29,boss:35};
 let s=roomHeader(chapters[r.s])+tag('CHAPTER　0'+(r.s+1)+'　 /　구역 '+(r.n+1)+' · 8');
 s+='<div class="road">'+Array.from({length:8},(_,i)=>'<span class="'+(i<r.n?'done':i===r.n?'now':'')+'">'+(i<r.n?'✓':i+1)+'</span>').join('<i></i>')+'</div>';
 s+='<div class="paths">'+r.options.map((o,i)=>btn('door '+i,seal(o.t==='fight'?foeArt[r.s][0]:o.t==='boss'?bossArt[r.s<4?r.s*2:r.s+4]:art[o.t])+'<b>'+types[o.t]+'</b><small>'+(o.kind?o.kind+' 보상':({elite:'강적 · 보상 셋 중 하나',event:'선택의 대가',rest:'최대 체력 40% 회복',shop:'단추로 물건 구입',stitch:'신체 교체와 부착',gift:'보상 셋 중 하나',mystery:'알 수 없는 방',boss:'수문장 · 체력 20% 회복'})[o.t])+'</small>','card')).join('')+'</div>';
 return box(s+row(btn('home','표지로','thin')+'<small>한 곳을 골라 나아가세요. 돌아갈 수 없습니다.</small>'+btn('book','도감','thin')))
}
function offer(o,j,shop){
 let a=o.p!=null?parts[o.p]:o.c?{name:'단추 '+o.c+'개',desc:'상점에서 사용할 수 있습니다',art:15}:items[o.i];
 let type=o.p!=null?(r.eq[a.k]===-1?'즉시 봉합':'여분 보관'):o.c?'재화':a.type==='즉시 사용'?a.type:grades[a.g]+' · '+a.type;
 return btn((shop?'buy ':'take ')+j,seal(a.art??artFor(o.i))+tag(type)+'<b>'+a.name+'</b><small>'+a.desc+'</small>'+(shop?'<span class="price">'+(o.sold?'품절':icon('coin')+' '+o.price)+'</span>':''),'card',shop&&(o.sold||r.coins<o.price))
}
function bookUI(){
 let s='',names=['신체','아이템','상태이상','특수 반응','보스','기억'];
 if(tab<=1)(tab?items:parts).forEach(x=>{
  let found=meta[tab?'items':'parts'].includes(x.id);
  s+=entry((found?'◆ ':'')+x.name,x.stage>meta.level?'제'+x.stage+'장에 도달하면 해금':(tab?x.type+' · ':'')+x.desc,x.art??artFor(x.id))
 });
 if(tab===2)statusNames.forEach((n,i)=>s+=entry(n,statusText[i]));
 if(tab===3)reactions.forEach(([n,a,b],i)=>s+=entry((meta.rx.includes(i)?'◆ ':'')+n+' · '+a,b));
 if(tab===4)bosses.forEach((n,i)=>s+=entry(meta.boss.includes(i)?'◆ '+n:'???','제'+(i<8?1+Math.floor(i/2):i-3)+'장 수문장',meta.boss.includes(i)?bossArt[i]:29));
 if(tab===5)memories.forEach((n,i)=>s+=entry(chapters[i],meta.level>i+1||meta.wins?n:'수문장을 지나면 기억이 돌아옵니다.'));
 return '<div class="panel book"><div class="top">'+title('도감')+'<small>◆ 발견　신체 '+meta.parts.length+'/48　아이템 '+meta.items.length+'/100　사망 '+meta.deaths+'　결말 '+meta.wins+'</small>'+closeBtn()+'</div><div class="tabs">'+names.map((n,i)=>btn('tab '+i,n,tab===i?'active':'')).join('')+'</div><div class="list scroller">'+s+'</div></div>'
}
function wardrobe(){
 let stitch=mode==='stitch',k=slot,f=r.eq[k],s=r.sockets[k],main='';
 if(stitch){
  let a=f<0?null:parts[f*4+k];
  main+=a?entry(a.name,a.desc,a.art,btn('detach','떼기','thin')):entry('빈 '+slots[k],'보관 중인 신체를 붙여 보세요.');
  main+='<h3>부착물　'+s.length+' / 2</h3>'+s.map(i=>entry(items[i].name,items[i].desc,artFor(i),btn('off '+i,'회수','thin'))).join('');
  main+=r.loose.map((i,j)=>items[i].fit.includes(k)?entry(items[i].name,items[i].desc,artFor(i),btn('on '+i,'부착','thin',f<0||s.length>=2)):'').join('');
  main+='<h3>여분 신체</h3>'+(r.spare.filter(i=>i%4===k).map(i=>entry(parts[i].name,parts[i].desc,parts[i].art,btn('wear '+i,'봉합','thin'))).join('')||'<small>이 부위의 여분이 없습니다.</small>');
 }else{
  main=equipment()+'<h3>여분 신체와 부착물</h3>'+(r.spare.map(i=>entry(parts[i].name,parts[i].desc)).join('')+r.loose.map(i=>entry(items[i].name,items[i].desc,artFor(i))).join('')||'없음')+'<h3>유물</h3>'+(Object.keys(r.bag).filter(i=>N(i)>0).map(i=>entry(items[i].name+' × '+N(i),items[i].desc,artFor(+i))).join('')||'없음')
 }
 return '<div class="panel book"><div class="top">'+title(stitch?'봉합실':'신체 수첩')+stats()+(stitch?btn('leave','봉합 완료','primary'):closeBtn())+'</div>'+(stitch?'<div class="tabs">'+slots.map((x,i)=>btn('slot '+i,x+' '+(r.spare.filter(v=>v%4===i).length||''),i===k?'active':'')).join('')+'</div>':'')+'<div class="stitchbox"><section>'+doll()+'<small>'+(stitch?'교체 시 부착물을 돌려받습니다. 체력 비율은 유지됩니다.':'여분 신체와 부착물은 봉합실에서 사용할 수 있습니다.')+'</small></section><section class="scroller">'+main+'</section></div></div>'
}
function puzzleUI(){
 let p=r.puzzle,g=['✦','☽','♠','♣'];
 return box(panel(tag('기회 '+p.tries+'회')+title(['묘비의 기호','거꾸로 읽는 숲','웃는 인형의 단추','엇갈린 태엽','거울에 비친 얼음','마녀의 봉인'][r.s])+'<p>'+['순서대로','역순으로','순서대로 한 칸 오른쪽을','순서대로 두 칸 오른쪽을','역순으로 한 칸 왼쪽을','역순으로 한 칸 오른쪽을'][r.s]+' 기억해 눌러 주세요. 양 끝은 이어집니다.</p><div class="combo">'+p.code.map((v,i)=>'<span>'+(p.step?(i<p.input.length?g[p.input[i]]:'◇'):g[v])+'</span>').join('')+'</div>'+row(g.map((v,i)=>btn('key '+i,v,'symbol',!p.step)).join(''))+'<p>'+(p.step?'기호를 눌러 봉인을 푸세요.':btn('memorize','기억했어요','primary'))+'</p>')+btn('leave','지나가기','thin'))
}
function scene(){
 switch(mode){
 case 'home':return home();
 case 'opening':case 'ending':return tale();
 case 'birth':return box(panel('<div class="flexbox">'+doll()+'<section>'+tag('CHAPTER　01')+title('다시, 묘지에서')+'<p>흙 속에서 두 조각이 머리에 달라붙었다.</p>'+equipment()+'</section></div><p>화면을 누른 채 끌어 이동하세요. 가까운 적은 자동으로 공격합니다.</p>'+btn('first','묘지로 들어가기','primary')));
 case 'dead':return box(panel('<div class="flexbox">'+doll('grave')+'<section>'+tag('제'+(r.s+1)+'장　구역 '+r.n+'　·　처치 '+r.kills)+title('또다시, 흙 속으로')+'<p>검은 그림자가 흩어진 조각을 주워<br>차가운 구덩이로 던졌습니다.</p><p>발견과 해금 기록은 남습니다.</p>'+row(btn('revive','다시 깨어나기','primary')+btn('home','표지로'))+'</section></div>'));
 case 'memory':return box(panel(tag('CHAPTER　0'+(r.s+1)+'　·　'+bosses[r.boss])+title(chapters[r.s])+'<p class="serif">'+memories[r.s]+'</p>'+btn('chapter',r.s===5?'마지막 장':'다음 장으로','primary')));
 case 'route':return routeUI();
 case 'book':return bookUI();
 case 'bag':case 'stitch':return wardrobe();
 case 'reward':case 'shop':{
  let shop=mode==='shop',list=shop?r.shop:r.offers;
  return box(roomHeader(shop?'단추 상점':r.room==='boss'?'수문장 격파':'획득한 보상')+tag(shop?'가격은 단추 수량입니다':list.length===1?'눌러서 받으세요':'하나만 고르세요')+'<div class="paths">'+list.map((o,i)=>offer(o,i,shop)).join('')+'</div>'+(shop?btn('leave','상점 나가기','primary'):'<small>부착물과 여분 신체는 봉합실에서 장착합니다.</small>'))
 }
 case 'rest':return box(panel(title('꺼져 가는 모닥불')+'<p>불가에 앉아 최대 체력의 40%를 회복합니다.</p>'+row(stats()+btn('rest','몸을 녹인다','primary'))));
 case 'event':return box(panel(tag('사건실')+title(events[r.s][0])+'<p>'+events[r.s][1]+'</p>'+row(stats())+'<p>무리해서 뒤지면 최대 체력의 10%를 잃습니다.</p>'+row(btn('risk','뒤진다 · 유물 획득','primary',r.hp<=maxLife()*.1)+btn('coins','주변만 살핀다 · 단추 20개'))));
 case 'puzzle':return puzzleUI();
 case 'settings':return box(panel(title('설정과 조작법')+'<p>화면을 누르고 끌거나 방향키 · WASD로 움직이세요.<br>가장 가까운 적을 자동으로 공격합니다. 붉은 예고 범위를 피하세요.</p><p>신체는 빈자리에 바로 붙습니다. 교체와 부착은 봉합실에서 가능합니다.<br>진행은 이 브라우저에 저장됩니다. 전투 중 닫으면 해당 방부터 재시작합니다.</p>'+row(btn('sound','소리 '+(meta.sound?'켜짐':'꺼짐'))+(r?btn('prompt','이번 여정 포기','thin'):'')+btn('home','돌아가기','primary'))));
 case 'confirm':return box(panel(title('이번 여정을 포기할까요?')+'<p>신체와 단추를 잃습니다. 해금 기록은 유지됩니다.</p>'+row(btn('settings','취소','primary')+btn('abandon','포기'))));
 case 'pause':return box(panel(tag(chapters[r.s]+'　·　'+r.n+'/8')+title('잠시 멈춤')+'<p>표지로 돌아가면 '+(r.phase==='battle'?'이 구역 처음부터':'바닥의 보상 또는 열린 문부터')+' 이어집니다.</p>'+row(btn('resume','계속하기','primary')+btn('bag','신체 수첩')+btn('book','도감')+btn('sound','소리 '+(meta.sound?'켜짐':'꺼짐'))+btn('home','표지로'))));
 default:return ''
 }
}
let hudTime=-1;
function updateHud(){
 if(B.tm>=hudTime&&B.tm-hudTime<.07)return;
 hudTime=B.tm;
 $('health').style.width=Math.max(0,100*r.hp/maxLife())+'%';$('healthNum').textContent=Math.ceil(r.hp)+' / '+maxLife();
 $('cash').textContent=r.coins;$('wave').textContent=B.cleared?(r.phase==='ground'?'보상':'문 개방'):r.boss>=0?bosses[r.boss]:'무리 '+Math.max(1,B.wave)+' / '+B.waves;
 if($('hint')&&(B.p.move||B.tm>5))$('hint').hidden=true;
 let e=B.en.find(v=>v.boss>=0);if(e&&$('bossHP'))$('bossHP').style.width=100*e.hp/e.max+'%'
}
function render(){
 $('game').className=mode==='battle'?'fighting':B?'paused':'';
 hud.hidden=mode!=='battle';screenEl.className=mode;screenEl.innerHTML=scene();screenEl.scrollTop=0;
 if(!storageOK)screenEl.insertAdjacentHTML('beforeend','<div id="savewarn">기기 저장 불가</div>');
 if(mode==='battle'){
  hudTime=-1;hud.innerHTML='<div class="top"><div class="hudbox hp"><span id="healthNum"></span><div class="bar"><i id="health"></i></div></div><div class="hudbox">'+chapters[r.s]+'　'+r.n+'/8　·　<span id="wave"></span></div>'+row('<div class="hudbox">'+icon('coin')+' <span id="cash"></span></div>'+btn('pause',icon('pause'),'round',false,'일시정지'))+'</div>'+(r.boss>=0&&!B.cleared?'<div class="hudbox bossBar"><div class="bar"><i id="bossHP"></i></div></div>':'')+(B.cleared?'<div class="hudbox" id="clearHint">'+(r.phase==='ground'?'바닥의 아이템으로 이동해 주우세요':'위쪽 문으로 이동해 다음 구역을 고르세요')+'</div>':r.n===1?'<div class="hudbox" id="hint">드래그로 이동　·　자동 공격</div>':'');updateHud()
 }
 if(mode==='dead'){deathTime=performance.now();sound('storm')}
}
function action(a,n){
 switch(a){
 case 'sound':meta.sound=!meta.sound;if(meta.sound)audioStart();else music.pause();
  if(B){try{let prev=JSON.parse(localStorage.getItem(key));prev.meta.sound=meta.sound;localStorage.setItem(key,JSON.stringify(prev))}catch{storageOK=false}}else save();render();break;
 case 'play':if(!r){r={page:0};phase('opening')}else if(r.phase==='battle')battle();else if(['ground','exit'].includes(r.phase))restoreClearRoom();else if(r.phase==='route'){r.phase='exit';r.exitReady=true;save();restoreClearRoom()}else if(r.phase==='reward'){r.phase='ground';save();restoreClearRoom()}else go(r.phase);break;
 case 'page':if(r.page===2)begin();else if(r.page===5){r=null;save();go('home')}else{r.page++;if(r.page===2)sound('storm');save();render()}break;
 case 'skip':case 'revive':begin();break;
 case 'first':enter(0);break;
 case 'door':slot=0;enter(n);if(mode==='stitch'){slot=r.spare.length?r.spare[0]%4:r.eq.findIndex(f=>f>=0);render()}break;
 case 'take':take(n);break;
 case 'buy':buy(n);break;
 case 'leave':route();break;
 case 'chapter':nextChapter();break;
 case 'home':if(B){if(!B.cleared)r=B.start;B=null;save()}go('home');break;
 case 'rest':heal(maxLife()*.4);route();break;
 case 'risk':r.hp-=maxLife()*.1;r.kind='유물';reward(0);break;
 case 'coins':money(20);route();break;
 case 'memorize':r.puzzle.step=1;save();render();break;
 case 'key':puzzlePress(n);break;
 case 'wear':sewing(slot,n,'part');break;
 case 'detach':sewing(slot,-1,'part');break;
 case 'on':sewing(slot,n,'add');break;
 case 'off':sewing(slot,n,'remove');break;
 case 'slot':slot=n;render();break;
 case 'book':case 'bag':back=mode;tab=0;go(a);break;
 case 'tab':tab=n;render();break;
 case 'back':go(back);break;
 case 'pause':autoPause();break;
 case 'resume':go('battle');break;
 case 'settings':go(a);break;
 case 'prompt':go('confirm');break;
 case 'abandon':r=null;save();go('home');break
 }
}
$('game').addEventListener('click',e=>{
 let el=e.target.closest('button[data-do]');if(!el||el.disabled)return;
 let [a,n]=el.dataset.do.split(' ');if(a!=='sound')audioStart();sound('tap');action(a,+n)
});
render();requestAnimationFrame(loop);
