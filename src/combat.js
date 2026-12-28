'use strict';
const PI=Math.PI,angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const vec=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});
function doorPlaces(n){return Array.from({length:n},(_,i)=>({x:720+(i-(n-1)/2)*230,y:119}))}
function clampPos(p){p.x=cap(p.x,85,1355);p.y=cap(p.y,102,630)}
function rand(){B.seed=B.seed*16807%2147483647;return B.seed/2147483647}
const chance=n=>n>0&&rand()<n;
function battle(){
 B={start:copy(r),seed:r.seed,p:{x:720,y:360,face:1,move:0,inv:1,slow:0},tm:0,wave:0,waves:r.boss>=0?1:2+(r.s>=2?1:0)+(r.room==='elite'?1:0),spawn:.6,en:[],bul:[],haz:[],fx:[],pets:[],cd:{},kills:0,rx:[],shield:N(45)+2*T(88)+L(73),rocks:[],seq:0,cleared:false,drops:[]};
 B.luck=chance(.5);B.range=Math.min(2.5,1+.15*N(4)+.25*N(17));
 for(let i=0;i<3;i++)B.rocks.push({x:220+i*456+rand()*75,y:i%2?530:170+rand()*80});
 for(let i=0;i<2*(r.eq[0]===10)+T(74);i++)pet(56);
 for(let i=55;i<=59;i++)for(let j=0;j<N(i)&&j<10;j++)if(i===59){pet(55+Math.floor(rand()*4));pet(55+Math.floor(rand()*4))}else pet(i);
 go('battle')
}
function pet(id,life=1e6){if(B.pets.length<10)B.pets.push({id,x:B.p.x,y:B.p.y,cd:.6,life})}
function ready(k,time){
 if(B.cd[k]>B.tm)return false;
 B.cd[k]=B.tm+time*Math.max(.4,1-.1*N(11)-.18*T(70));return true
}
function nearest(p,omit=[]){
 let v=null,min=1e9;for(let e of B.en)if(e.hp>0&&!omit.includes(e.id)){let d=dist(e,p);if(d<min){v=e;min=d}}return v
}
function fx(p,label='',color='#9b171b',size=0,dur=.52){
 if(B.fx.length<85)B.fx.push({x:p.x,y:p.y,label,color,size,dur,left:dur})
}
function spawn(kind,boss=-1,elite=false){
 const side=Math.floor(rand()*4),x=side<2?(side?1330:110):150+rand()*1130,y=side>=2?(side===2?120:610):115+rand()*490;
 let q={x,y};if(dist(q,B.p)<330){q.x=1440-B.p.x;q.y=B.p.y>365?110:610}
 const hp=boss>=0?[245,410,610,795,1050,1300][r.s]:elite?85+46*r.s:10+r.s*5+kind*1.35;
 // The sack alternates with the box in chapter 3, without consuming a random roll.
 const baseArt=boss>=0?bossArt[boss]:foeArt[r.s][kind];
 const art=baseArt===15 && boss<0 && B.wave%2===0 ? 36 : baseArt;
 B.en.push({...q,id:++B.seq,kind,boss,elite,art,hp,max:hp,rad:boss>=0?47:elite?32:21,spd:(boss>=0?49:elite?66:kind===3?109:kind===2?52:76)+r.s*7,cd:boss>=0?1.4:1+rand()*2,turn:0,st:{},immune:{},react:{},wind:.5,flash:0})
}
function wave(){
 B.wave++;if(r.boss>=0){spawn(5,r.boss);return}
 for(let i=0;i<4+r.s+Math.min(2,B.wave-1);i++)spawn((i+B.wave-1)%5);
 if(r.room==='elite'&&B.wave===B.waves)spawn(5,-1,true)
}
function zone(p,rad,delay,life,d,st=-1,bad=false,kind='pool'){
 if(B.haz.length>=105)B.haz.shift();B.haz.push({x:p.x,y:p.y,rad,delay,life,d,st,bad,kind,tick:0})
}
function area(p,rad,d,s=-1,strong=false){
 fx(p,'',s===0?'#266a78':s===3?'#546021':'#952323',rad,.32);
 for(let e of B.en)if(e.hp>0&&dist(p,e)<rad+e.rad){hurt(e,d);if(s>=0&&e.hp>0)apply(e,s,d,strong)}
}
function hurt(e,d){
 if(e.hp<=0||d<=0)return;
 let v=d*(1+(e.boss>=0?.2*N(15):0)+(e.elite||e.boss>=0?.25*N(61):0)+(e.st[0]?.2*N(32):0)+(e.st[4]?.3*N(37):0)+Object.keys(e.st).length*.1*N(38));
 e.hp-=v;e.flash=.09;fx(e,Math.max(1,Math.round(v)),e.boss>=0?'#5f0b06':'#27130c',0,.44)
}
function displace(e,a,d){if(e.boss<0){Object.assign(e,vec(e,a,d*(e.elite?.45:1)));clampPos(e)}}
function react(e,id,d){
 if(e.react[id]>B.tm)return;
 e.react[id]=B.tm+.5;if(!B.rx.includes(id))B.rx.push(id);fx(e,reactions[id][0],'#96221d',0,.78);sound('chime');
 switch(id){
 case 0:delete e.st[1];e.immune[1]=2;hurt(e,10+d);break;
 case 1:if(!--e.st[3].n)delete e.st[3];area(e,103,5+d*.6);break;
 case 2:delete e.st[1];e.immune[1]=2;hurt(e,8+d*.7);for(let j=0;j<4;j++)shoot(e,j*PI/2,6,-1,[],false,0,[e.id]);break;
 case 3:hurt(e,5+d*.3);break;
 case 4:e.plague=2;break;
 case 7:e.st[5].t+=1;break
 }
}
function apply(e,i,d,strong=false){
 const s=e.st;if(i===8){if(s[1])react(e,2,d);return}
 if(i===6){
  if(s[4])react(e,3,d);if(s[5])react(e,7,d);
  if(!s[4])displace(e,angle(B.p,e),63*(1+.2*N(7))*(s[5]?1.5:1));return
 }
 if(i<0||(e.immune[i]||0)>0)return;
 let old=s[i],dur=[strong?3:2,1.5,3,4,1.5,2,0,1][i]*(1+.15*N(8));
 if(![2,3].includes(i))dur*=e.boss>=0?.25:e.elite?.6:1;
 s[i]={t:dur,n:Math.min((old?.n||0)+1,[3,1,3,5,1,1,1,1][i]),d:Math.max(d,old?.d||0),tick:old?.tick||1,strong:strong||old?.strong};
 if(i===0&&s[0].n>=(s[0].strong?2:3)&&!e.immune[1]){delete s[0];apply(e,1,d)}
 if(i===5&&N(36))area(e,110,9*N(36));
 if(s[1]&&s[2])react(e,0,d);
 if(s[3]&&s[2])react(e,1,d);
 if(s[3]&&s[5])react(e,4,d);
 if(s[3]&&s[0])react(e,5,d);
 if(s[2]&&s[4])react(e,6,d)
}
function damage(d,src,type='touch'){
 let p=B.p;if(p.inv>0||r.hp<=0)return;
 p.inv=.72;
 if(B.shield>0){B.shield--;fx(p,'방어');return}
 if(chance(Math.min(.5,.15*(r.eq[0]===9)+.1*T(73)))){fx(p,'회피');return}
 let dr=.05*N(5)+.2*(r.eq[0]===2)+.25*(r.eq[0]===4&&p.move>0)+.15*T(85)+.25*(r.hp<=maxLife()*.2)*N(46)+(type==='shot'?.2*N(16):type==='land'?.3*N(50):0);
 let n=Math.ceil(d*(1-Math.min(.75,dr)));r.hp-=n;fx(p,'−'+n);sound('hurt');
 if(N(42))pet(56,6);
 if(type==='shot'&&src)hurt(src,15*N(43));
 if(N(44)||T(69))area(p,146,N(44)*15+T(69)*20);
 if(r.hp<=0&&N(47)){r.bag[47]--;r.hp=Math.ceil(maxLife()*.3);p.inv=2;fx(p,'부활')}
}
function shoot(p,a,d,k=-1,tags=[],bad=false,art=0,skip=[]){
 if(B.bul.length>=190)return;
 let f=k>=0?r.eq[k]:-1;
 B.bul.push({x:p.x,y:p.y,a,d,k,tags,bad,art,src:bad?p:null,hit:skip.slice(),life:bad?5:2.8,
  v:bad?175+12*r.s:(f===2?670:470)*(1+.15*N(6)),rad:bad?11:Math.min(43,(f===0?19:12)*(1+.25*N(13))),
  pierce:bad?0:Math.min(5,N(23)+(f===9?5:0)+(k>=0?2*A(k,78):0)),bounce:bad?0:Math.min(5,N(27)+(f===6?1:0)+(k>=0?2*A(k,81):0)),
  home:!bad&&(N(25)||k>=0&&A(k,82))})
}
function hit(e,d,k,tags){
 if(k>=0){
  if(A(k,71))displace(e,angle(e,B.p),65);
  if(A(k,76)&&chance(.12*A(k,76)))heal(1);
  if(A(k,79))area(e,85,d*.45);
  if(A(k,74))hurt(e,5*A(k,74))
 }
 for(let i of tags)apply(e,i,d,i===0&&k>=0&&r.eq[k]===1&&A(k,65));
 if(chance(.15*N(30)))apply(e,2,d);
 if(chance(.15*N(31)))apply(e,3,d);
 if(chance(.15*N(21))){let t=nearest(e,[e.id]);if(t)hurt(t,d*.75)}
 hurt(e,d)
}
function attack(k,f,target){
 let p=B.p,a=angle(p,target),u=families[f],melee=[4,7,8,10].includes(f);
 const R=B.range*(1+.35*A(k,84)+(melee?.28*(A(k,78)+A(k,82)):0)),reach=(f===10?245:f===7?151:200)*R;
 if(melee&&dist(p,target)>reach+target.rad)return;
 let rate=Math.min(4,1+.1*N(2)+.25*N(18)+.25*A(k,70)+.2*(r.eq[0]===3)+.25*N(63)*B.luck);
 B.cd['arm'+k]=B.tm+u[4]/rate;p['swing'+k]=.25;
 let count=Math.min(8,(f===3?3:1)+N(22)+A(k,77)),d=u[3]*(1+.1*N(1)+.25*A(k,69)+.3*A(k,73)+.35*A(k,83)+.5*(r.hp<=maxLife()/2)*N(60)+Math.min(.6,Math.floor(r.coins/10)*.02*N(64)))/(1+.23*N(22));
 let tags=new Set(f===1?[0]:f===7?[3]:f===11?[4]:melee?[8,6]:[]);
 for(let [id,i] of [[65,0],[66,3],[67,2],[68,6],[72,5],[75,0]])if(A(k,id))tags.add(i);
 let back=A(k,80)||chance(.25*N(28));
 for(let rep=0;rep<Math.min(3,1+N(29));rep++){
  if(melee){
   if(B.fx.length<85)B.fx.push({x:p.x,y:p.y,a,arc:true,back:!!back,color:'#772313',size:reach,dur:.22,left:.22});
   for(let e of B.en)if(e.hp>0&&dist(p,e)<reach+e.rad&&(back||Math.cos(angle(p,e)-a)>-.18)){
    hit(e,d*count,k,tags);if(A(k,81)){let t=nearest(e,[e.id]);if(t)hurt(t,d*.5)}
   }
  }else if(f===5||f===0){
   for(let i=0;i<count+(back?1:0);i++){
    let q=i===count?vec(p,a+PI,110):vec(target,i*PI,i*26);zone(q,117*R,f===5?1:.12,.08,d,-1,false,'bomb');Object.assign(B.haz.at(-1),{k,tags,art:f===5?16:15,origin:{x:p.x,y:p.y},flight:f===5?1:.12})
   }
  }else{
   for(let j=0;j<count;j++)shoot(p,a+.19*(j-(count-1)/2),d,k,tags,false,[0,13,18,17,0,0,1,0,0,5,0,7][f]);
   if(back)shoot(p,a+PI,d,k,tags)
  }
 }
 sound('shot')
}

function playerStep(dt){
 const p=B.p,b=r.eq[0],l=r.eq[3],m=movement(),v=Math.hypot(m.x,m.y);
 p.inv-=dt;p.slow-=dt;p.move=v>.05?p.move+dt:0;
 let fast=l===6&&B.tm%5<1||L(74)&&B.tm%4<1;
 let speed=(l<0?70:families[l][5])*2.32*cap(1+.08*N(3)-.05*N(17)-.1*(b===7)+.2*L(90)+.15*L(70)+Math.min(.4,.13*p.move*(N(48)+L(93)))+.25*N(63)*(!B.luck)+.55*fast,.5,2);
 if(p.slow>0&&l!==0)speed*=L(94)?.92:.6;
 p.x+=m.x*speed*dt;p.y+=m.y*speed*dt;if(m.x)p.face=Math.sign(m.x);
 if(l!==9)for(let q of B.rocks)if(dist(p,q)<37)Object.assign(p,vec(q,angle(q,p),37));clampPos(p);
 if(B.cleared){
  if(r.phase==='ground')for(let i=0;i<B.drops.length;i++)if(!B.drops[i].taken&&dist(p,B.drops[i])<68){collectDrop(i);break}
  if(r.phase==='exit'){
   if(r.n===8){if(dist(p,{x:720,y:119})<75){B=null;r.page=0;phase('memory')}return}
   const doors=doorPlaces(r.options.length);
   for(let i=0;i<doors.length;i++)if(dist(p,doors[i])<75){enterExit(i);return}
  }
  return
 }
 let target=nearest(p);
 for(let k of [1,2]){p['swing'+k]=(p['swing'+k]||0)-dt;if(r.eq[k]>=0&&target&&!(B.cd['arm'+k]>B.tm))attack(k,r.eq[k],target)}
 if(b===5&&ready('regen',5))heal(maxLife()*.02);
 if(b===6&&ready('bone',.3))for(let i=0;i<3;i++)area(vec(p,B.tm*3+i*PI*2/3,91),29,8);
 if(b===8&&ready('fear',8))area(p,245,7,5);
 if(b===11&&ready('fog',2.5))zone(p,125,0,2.5,5,3);
 if(l===5&&ready('gum',3))zone(p,67,0,5,16,-1,false,'trap');
 if(l===8&&ready('shock',4))area(p,165,15,6);
 if(l===10&&ready('lure',10))B.decoy={x:p.x,y:p.y,end:B.tm+4};
 if(N(20)&&ready('bell',6))area(p,210,19*N(20),6);
 if(N(24)&&target&&ready('gun',4))shoot(p,angle(p,target),20*N(24));
 if(!p.move&&N(52)&&ready('still',2))area(p,180,15*N(52),6);
 if(p.move&&L(76)&&ready('mend',4))heal(2*L(76));
 if(p.move&&(l===4&&p.move>2||L(69)||L(91)||N(51))&&ready('ram',.5))area(p,66,12*(L(91)+L(69)+(l===4)),N(51)?6:-1);
 if((T(71)||N(54))&&ready('pull',4))for(let e of B.en)displace(e,angle(e,p),Math.min(90,dist(p,e)*.4));
 for(let [id,s] of [[65,0],[66,3],[67,2],[68,6],[71,4],[72,5],[75,0]]){
  if(id!==71&&T(id)&&ready('aura'+id,2.1))area(p,165,8*T(id),s);
  if(p.move&&L(id)&&ready('trail'+id,.62))zone(p,49,0,L(92)?6:3,6*L(id),s)
 }
 if(p.move&&ready('prints',.48)){
  if([1,7,11].includes(l))zone(p,45,0,(l===11?5:4)*(L(92)?2:1),5,l===1?0:l===7?3:4);
  if(N(53))zone(p,35,0,3,6*N(53));
  if(N(49)&&ready('mine',1.5))zone(p,47,0,4,17*N(49),-1,false,'trap')
 }
 B.pets.forEach((q,i)=>{
  let t=vec(p,i*2*PI/B.pets.length+B.tm*1.6,83);q.x=t.x;q.y=t.y;q.life-=dt;q.cd-=dt;
  if(q.id===55)B.decoy={x:t.x,y:t.y,end:B.tm+.2};
  if(target&&q.cd<=0){q.cd=q.id===58?.65:1.45;shoot(q,angle(q,target),(q.id===58?6:10)*(1+.6*T(89)),-1,q.id===57?[0]:[])}
 });B.pets=B.pets.filter(q=>q.life>0)
}
function volley(e,n,arc=2*PI,offset=0){
 let a=angle(e,B.p);for(let j=0;j<n;j++)shoot(e,a+offset+(j-(n-1)/2)*arc/n,8+r.s*1.6,-1,[],true)
}
function warning(e,q,rad=86,kind='blast',delay=1){zone(q,rad,delay,kind==='ice'?3:.16,12+r.s*2,-1,true,kind)}
function rush(e){e.line=angle(e,B.p);e.wait=.86;e.dash=.55}
function pattern(e){
 let p=B.p,a=angle(e,p),j=e.turn++,hard=e.hp<e.max*.5;
 e.cd=hard?2.05:2.75;
 if(e.boss<0){
  if(e.elite){volley(e,7);warning(e,p)}
  else if(e.kind===2)volley(e,1);
  else if(e.kind===3&&r.s>0)rush(e);
  else if(e.kind===4)warning(e,p,66,r.s===4?'ice':'blast',1.15);
  return
 }
 switch(e.boss){
 case 0:warning(e,p,100);if(B.en.length<5)spawn(j%2);break;
 case 1:for(let i=-2;i<=2;i++)warning(e,vec(p,a+PI/2,i*120),66);volley(e,3,.9);break;
 case 2:rush(e);volley(e,8);break;
 case 3:for(let i=0;i<4;i++)warning(e,vec(p,PI*.5*i,105),85,'ice');if(B.en.length<6)spawn(0);break;
 case 4:volley(e,12,2*PI,j*.28);if(j%2)volley(e,5,1);break;
 case 5:for(let i=0;i<6;i++)warning(e,vec(p,i*2.4,i*62),77,'blast',.8+i*.19);break;
 case 6:volley(e,7,1.6);if(B.en.length<6){spawn(1);spawn(2)}break;
 case 7:for(let i=-2;i<=2;i++)for(let k=-1;k<=1;k++)warning(e,{x:p.x+i*205,y:p.y+k*205},70,'blast',1.35);break;
 case 8:rush(e);warning(e,p,109,'ice');volley(e,6,2);break;
 case 9:volley(e,14,2*PI,j*.4);if(j%2===0)rush(e);else for(let i=0;i<5;i++)warning(e,vec(p,i*1.25,125),85);break
 }
 if(hard)warning(e,p,75)
}
function enemyStep(e,dt){
 if(e.hp<=0)return;
 let p=B.p,s=e.st;e.flash-=dt;e.wind-=dt;
 for(let k in e.immune)e.immune[k]=Math.max(0,e.immune[k]-dt);
 for(let k in s){
  let q=s[k];q.t-=dt;q.tick-=dt;
  if(q.tick<.0001&&(k==='2'||k==='3')){
   q.tick+=1;hurt(e,q.n*q.d*(k==='2'?.2*(s[4]?1.5:1)*(1+.4*N(35)):.15*(s[0]?1.3:1))*(1+.2*N(12)))
  }
  if(q.t<.00001){delete s[k];if(k==='1'||k==='5')e.immune[k]=k==='1'?2:1}
 }
 if(e.hp<=0||e.wind>0||s[1]&&e.boss<0)return;
 if(e.plague>0){e.plague-=dt;if(ready('plague'+e.id,.5))zone(e,47,0,2,4,3)}
 let dec=B.decoy&&B.decoy.end>B.tm&&e.boss<0;if(dec&&!s[7])apply(e,7,0);
 let a=angle(e,dec?B.decoy:p),d=dist(e,p),speed=e.spd;
 if(s[0])speed*=s[0].strong?.4:.6;if(r.eq[0]===1&&d<170)speed*=.75;
 if(s[5]&&e.boss<0)a+=PI;
 if(e.kind===2&&d<270&&!s[5])speed*=.08;
 if(e.kind===3)a+=Math.sin(B.tm*4+e.id)*.53;
 if(e.wait>0){e.wait-=dt;speed=0}
 else if(e.dash>0){a=e.line;e.dash-=dt;speed=770}
 else if((e.cd-=dt)<=0)pattern(e);
 if(s[4]&&e.boss<0)speed=0;
 Object.assign(e,vec(e,a,speed*dt));clampPos(e);
 if(dist(p,e)<e.rad+15&&!dec&&p.inv<=0){
  damage((e.boss>=0?16:e.elite?12:7)+r.s*1.55,e);
  if(r.eq[3]!==2){Object.assign(p,vec(p,angle(e,p),34));clampPos(p)}
 }
}
function missiles(dt){
 for(let b of B.bul){
  b.life-=dt;
  if(b.home){let t=nearest(b,b.hit);if(t)b.a=angle(b,t)}
  Object.assign(b,vec(b,b.a,b.v*dt));
  if(b.x<0||b.x>1440||b.y<0||b.y>720)b.life=0;
  if(b.bad){if(dist(b,B.p)<b.rad+18){damage(b.d,b.src,'shot');b.life=0}continue}
  for(let e of B.en)if(e.hp>0&&!b.hit.includes(e.id)&&dist(e,b)<e.rad+b.rad){
   hit(e,b.d,b.k,b.tags);b.hit.push(e.id);
   if(b.pierce-->0)continue;
   let t=nearest(b,b.hit);
   if(b.bounce-->0&&t)b.a=angle(b,t);else b.life=0;break
  }
 }
 B.bul=B.bul.filter(q=>q.life>0);
 for(let h of B.haz){
  h.delay-=dt;if(h.delay>0)continue;
  h.life-=dt;h.tick-=dt;if(h.tick>0)continue;
  h.tick=.5;
  if(h.bad){
   if(dist(B.p,h)<h.rad+8){damage(h.d,null,'land');if(h.kind==='ice')B.p.slow=1}
  }else{
   if(h.kind==='bomb')fx(h,'','#992319',h.rad,.35);
   for(let e of B.en)if(e.hp>0&&dist(h,e)<h.rad+e.rad){
    if(h.kind==='bomb')hit(e,h.d,h.k,h.tags);else {hurt(e,h.d);if(e.hp>0)apply(e,h.st,h.d)}
    if(h.kind==='trap')h.life=0
   }
  }
 }
 B.haz=B.haz.filter(h=>h.life>0)
}
function reap(){
 for(let e of B.en)if(e.hp<=0&&!e.gone){
  e.gone=true;B.kills++;money(e.boss>=0?roll(40,60):e.elite?roll(15,25):roll(1,2));
  if(chance(.03*N(14)+.08*(r.eq[0]===0)+.2*T(87)))heal(4);
  if(chance(.03*N(40)))heal(2);
  if(chance(.2*N(26)))area(e,116,18);
  if(e.st[1]&&N(33))area(e,128,14,0);
  if(e.st[3]&&N(34))zone(e,97,0,4,7,3);
  if(N(39))for(let q of B.en)if(q.hp>0&&dist(q,e)<159)for(let i in e.st)apply(q,+i,e.st[i].d);
  fx(e,'','#681410',47,.27);
  if(e.boss>=0)B.won=true
 }
 B.en=B.en.filter(e=>!e.gone)
}
function tick(dt){
 B.tm+=dt;
 if(B.cleared){B.fx=B.fx.filter(q=>(q.left-=dt)>0);playerStep(dt);return}
 if(!B.en.length&&(B.spawn-=dt)<=0){if(B.wave<B.waves){wave();B.spawn=.94}else return finishBattle()}
 playerStep(dt);for(let e of B.en)enemyStep(e,dt);
 missiles(dt);reap();if(r.hp<=0)return die();if(B.won)return finishBattle();
 B.fx=B.fx.filter(q=>(q.left-=dt)>0)
}
