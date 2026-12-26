'use strict';
const $=id=>document.getElementById(id),canvas=$('arena'),ctx=canvas.getContext('2d'),atlas=new Image(),field=new Image(),worlds=new Image(),itemAtlas=new Image(),sprites=[];
const ink='#211813',ivory='#fff2ce',scarlet='#a41d17',colors=['#1e758e','#409abb','#c13710','#65802a','#743f27','#734684','#70481d','#955e22'];
const pigment=['#a82319','#eee7d3','#bf7123','#4c7152','#996e3b','#bb7c48','#e7dbb9','#839267','#552e27','#bfd6d5','#b89446','#57525e'];
atlas.onload=()=>{
 for(let n=0;n<36;n++){
  let c=document.createElement('canvas');c.width=c.height=209;
  let g=c.getContext('2d');g.drawImage(atlas,n%6*209,Math.floor(n/6)*209,209,209,0,0,209,209);
  try{
   const im=g.getImageData(0,0,209,209),d=im.data,stack=[];
   function flood(i){if(i<0||i>=43681||d[i*4]<192||!d[i*4+3])return;d[i*4+3]=0;stack.push(i)}
   for(let i=0;i<209;i++){flood(i);flood(43472+i);flood(i*209);flood(i*209+208)}
   while(stack.length){let i=stack.pop();flood(i+1);flood(i-1);flood(i+209);flood(i-209)}
   for(let i=0;i<d.length;i+=4){
    let v=d[i];d[i+1]=v*.926;d[i+2]=v*.81;
    if(n===0&&i<209*65*4&&v<234){d[i]=Math.min(224,v*1.5);d[i+1]=v*.23;d[i+2]=v*.24}
   }
   g.putImageData(im,0,0)
  }catch{}
  sprites.push(c)
 }
};
atlas.src='assets/art/actors.webp';field.src='assets/art/field.webp';worlds.src='assets/art/worlds.webp';itemAtlas.src='assets/art/items.webp';
function disk(g,x,y,r,c,b=null,w=2,ry=r){
 g.beginPath();g.ellipse(x,y,r,ry,0,0,PI*2);if(c){g.fillStyle=c;g.fill()}if(b){g.lineWidth=w;g.strokeStyle=b;g.stroke()}
}
function line(g,x,y,X,Y,c,w=2){g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function sprite(g,i,x,y,w,a=0,f=1){
 if(!sprites[i])return;
 g.save();g.translate(x,y);g.rotate(a);g.scale(f,1);g.drawImage(sprites[i],-w/2,-w/2,w,w);g.restore()
}
function strip(g,w,h,f){
 const c=pigment[f];g.beginPath();g.moveTo(-w,0);g.lineTo(-w*.68,h);g.lineTo(w,h);g.lineTo(w*.86,0);g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=ink;g.lineWidth=2.5;g.stroke();
 g.save();g.beginPath();g.moveTo(-w,0);g.lineTo(-w*.68,h);g.lineTo(w,h);g.lineTo(w*.86,0);g.closePath();g.clip();
 for(let i=-h;i<h*2;i+=3){line(g,-w*2,i,w*2,i-h*.42,'#241b1688',.8)}
 for(let i=-h;i<h*2;i+=9)line(g,-w*2,i,w*2,i+h*.3,'#f1dfbb72',.7);g.restore();
 line(g,-w*.63,h-4,w*.85,h-4,ivory,1.5);disk(g,0,1,4,'#bd9853',ink,1.8)
}
function drawMini(g){
 const x=1066,y=72,w=280,h=91,dx=34, glyph={fight:'×',elite:'!',puzzle:'?',event:'◆',stitch:'+',shop:'$',gift:'★',rest:'○',mystery:'?',boss:'♛'};
 const cells=routePattern.map((row,i)=>row.map((kind,j)=>({x:x+19+i*dx,y:y+30+(j-(row.length-1)/2)*25,kind,j})));
 const choices=r.routeChoices||r.history.map((t,i)=>Math.max(0,routePattern[i].indexOf(t)));
 g.fillStyle='#1b1512ed';g.fillRect(x-7,y-5,w+14,h+7);g.strokeStyle='#d8bb88';g.lineWidth=1.5;g.strokeRect(x-7,y-5,w+14,h+7);
 for(let i=0;i<7;i++)for(let a of cells[i])for(let b of cells[i+1])line(g,a.x,a.y,b.x,b.y,i<r.n-1&&choices[i]===a.j&&choices[i+1]===b.j?'#c3a36c':'#594b3c',1.1);
 for(let i=0;i<8;i++)for(let a of cells[i]){
  const chosen=i<r.n&&choices[i]===a.j,active=i===r.n-1&&chosen,next=i===r.n&&r.exitReady;
  g.fillStyle=active?'#a92b24':chosen?'#9d8155':next?'#73572d':'#312922';g.fillRect(a.x-10,a.y-10,20,20);
  g.strokeStyle=active?'#ffce98':next?'#ffda8a':'#978166';g.lineWidth=active?2.5:1;g.strokeRect(a.x-10,a.y-10,20,20);
  g.font='bold 14px system-ui';g.textAlign='center';g.fillStyle=chosen||next?'#fff2ce':'#ae9a7c';g.fillText(glyph[a.kind],a.x,a.y+5);
 }
 g.font='16px serif';g.fillStyle='#f2d7aa';g.textAlign='left';g.fillText('0'+(r.s+1)+'  '+chapters[r.s]+'  '+r.n+'/8',x+9,y+82)
}
function drawDoor(g,d,i){
 const x=d.x,y=d.y;g.fillStyle='#160d0b';g.beginPath();g.moveTo(x-48,y+54);g.lineTo(x-48,y-18);g.quadraticCurveTo(x,y-93,x+48,y-18);g.lineTo(x+48,y+54);g.closePath();g.fill();g.strokeStyle='#c29b61';g.lineWidth=5;g.stroke();
 g.strokeStyle='#e9ca8a';g.lineWidth=2;g.strokeRect(x-36,y-17,72,68);line(g,x,y-50,x,y+50,'#997249',2);
 disk(g,x,y+12,5,'#d7a958');letters(g,r.options[i]?types[r.options[i].t]:'다음 장',x,y+87,20,'#54271b')
}
function drawDrop(g,d,t){
 disk(g,d.x,d.y+33,52,'#2f1b1155',null,0,14);disk(g,d.x,d.y,51,'#f6ead5aa','#b68b46',3);
 const o=d.o,j=o.p!=null?parts[o.p].art:o.c?15:null;
 if(j!=null)sprite(g,j,d.x,d.y+Math.sin(t*3)*5,72);
 else if(items[o.i]&&itemAtlas.naturalWidth){const {x,y,size:cell}=itemCrop(o.i);g.save();g.globalCompositeOperation='multiply';g.drawImage(itemAtlas,x-cell/2,y-cell/2,cell,cell,d.x-39,d.y-39+Math.sin(t*3)*5,78,78);g.restore()}
 let label=o.p!=null?parts[o.p].name:o.c?'단추 '+o.c:items[o.i].name;
 letters(g,label,d.x,d.y+79,20,'#651913')
}
function puppet(g,eq,x,y,scale,t,p={},fall=0){
 const [b,left,right,l]=eq,swing=p.move?Math.sin(t*12):.12*Math.sin(t*4),h=b<0?6:30,step=Math.abs(swing)*4;
 g.save();g.translate(x,y-step);g.scale(scale,scale);
 for(let side of [-1,1]){
  if(l>=0){
   g.save();g.translate(side*(10+fall*24),h+fall*55);g.rotate(side*(.24+swing*.57+fall));strip(g,6,15,l);g.translate(0,15);g.rotate(-side*(.32+.4*swing));strip(g,6,13,l);disk(g,2,15,10,ink,ink,1,5);g.restore()
  }
 }
 if(b>=0){g.save();g.translate(0,-12+fall*43);g.rotate(-swing*.1+fall*.5);strip(g,21,46,b);disk(g,4,24,3,ink);disk(g,4,33,3,ink);g.restore()}
 for(let k of [1,2]){
  let f=eq[k];if(f<0)continue;
  let side=k===1?-1:1;g.save();g.translate(side*(18+fall*53),fall*50);g.rotate(side*(-.56-.22*Math.sin(t*4)-swing*.3*side-4*Math.max(0,p['swing'+k]||0)-fall*2));strip(g,6,19,f);g.translate(0,19);g.rotate(-side*.67);strip(g,6,14,f);
  let art=[15,13,18,17,2,16,1,3,32,5,8,7][f];
  disk(g,0,19,10,pigment[f],ink);sprite(g,art,0,19,19);g.restore()
 }
 sprite(g,0,0,-16+Math.sin(t*3)*2+fall*36,58,-.08+swing*.08+fall*2,p.face||1);g.restore()
}
function letters(g,s,x,y,size,c){
 g.font='bold '+size+'px system-ui';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#fff2d7';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)
}
function draw(){
 const g=ctx,p=B.p,t=B.tm;
 g.fillStyle='#e8d5af';g.fillRect(0,0,1440,720);
 if(r.s&&worlds.naturalWidth){
  const i=(r.s-1)%4,w=worlds.naturalWidth/2,h=worlds.naturalHeight/2;
  if(r.s===5){g.save();g.translate(1440,0);g.scale(-1,1)}
  g.drawImage(worlds,i%2*w+4,Math.floor(i/2)*h+4,w-8,h-8,0,0,1440,720);
  if(r.s===5){g.restore();g.save();g.globalAlpha=.3;disk(g,720,360,208,null,'#683558',3);for(let i=0;i<5;i++){
   let a=vec({x:720,y:360},i*2*PI/5-PI/2,208),b=vec({x:720,y:360},(i+2)*2*PI/5-PI/2,208);line(g,a.x,a.y,b.x,b.y,'#683558',2)
  }g.restore()}
 }else if(field.naturalWidth)g.drawImage(field,0,0,1440,720);
 g.fillStyle=['#492e170a','#9c480c29','#b10e0e1c','#46341d25','#256c9e2e','#6138672a'][r.s];g.fillRect(0,0,1440,720);
 for(let q of B.rocks){disk(g,q.x,q.y+12,41,'#23130540',null,0,11);if(r.s===0){
  g.save();g.translate(q.x,q.y);g.rotate(-.12);g.fillStyle='#a89578';g.fillRect(-22,-33,44,48);g.strokeStyle=ink;g.lineWidth=3;g.strokeRect(-22,-33,44,48);disk(g,0,-33,22,'#a89578',ink,3,10);
  line(g,0,-23,0,1,ink,4);line(g,-10,-16,10,-16,ink,3);for(let i=0;i<5;i++)line(g,-20,i*6-19,-14,i*6-23,ink,1);g.restore()
 }else sprite(g,[2,9,15,20,23,28][r.s],q.x,q.y-11,65)}
 for(let h of B.haz){
  let c=h.bad?'#af120e':colors[h.st]||'#563320';
  disk(g,h.x,h.y,h.rad,c+(h.delay>0?'20':'49'),c,3);
  if(h.delay>0){disk(g,h.x,h.y,h.rad*(1-Math.min(1,h.delay)),null,c,3);if(h.bad)letters(g,'!',h.x,h.y+10,34,scarlet)}
  if(h.art){let f=h.origin?cap(1-h.delay/h.flight,0,1):1;let ox=h.origin?h.origin.x:h.x,oy=h.origin?h.origin.y:h.y;sprite(g,h.art,ox+(h.x-ox)*f,oy+(h.y-oy)*f-Math.sin(f*PI)*100,54,f*PI*2);}
  if(h.kind==='trap')sprite(g,16,h.x,h.y,40)
 }
 if(B.decoy?.end>t)sprite(g,8,B.decoy.x,B.decoy.y,58);
 for(let e of B.en){
  const w=e.rad*3.8,x=e.x,y=e.y,bob=Math.sin(t*8+e.id);
  if(e.wait>0){let q=vec(e,e.line,440);line(g,x,y,q.x,q.y,'#a5101044',39);line(g,x,y,q.x,q.y,scarlet,3)}
  disk(g,x,y+e.rad*.86,e.rad*1.15,'#35170250',null,0,e.rad*.38);
  if(e.wind>0)g.globalAlpha=.6;
  if(e.st[1])disk(g,x,y,e.rad*1.5,'#579cb98a','#326078',3);
  sprite(g,e.art,x,y-w*.15+3*bob,w,bob*.108,x<p.x?1:-1);g.globalAlpha=1;
  if(e.flash>0)disk(g,x,y,e.rad,'#d8342844');
  if(e.elite||e.hp<e.max&&e.boss<0){g.fillStyle=ink;g.fillRect(x-w/2,y-w*.81,w,6);g.fillStyle=e.elite?'#c48321':scarlet;g.fillRect(x-w/2,y-w*.81,e.hp/e.max*w,5)}
  Object.keys(e.st).forEach((i,j)=>disk(g,x-9+j*13,y-w*.85-6,6,colors[i],ivory))
 }
 for(let q of B.pets)sprite(g,[14,4,13,19][q.id-55],q.x,q.y,43,Math.sin(t*8)*.2);
 disk(g,p.x,p.y+22,36,'#31160f50',null,0,11);disk(g,p.x,p.y+17,40,null,scarlet,3,17);
 if(B.shield)disk(g,p.x,p.y,58,'#b2913340','#8d6a22',3);
 if(p.inv>0&&Math.sin(t*39)<0)g.globalAlpha=.6;
 puppet(g,r.eq,p.x,p.y,1.12,t,p);g.globalAlpha=1;
 if(r.eq[0]===6)for(let i=0;i<3;i++){let q=vec(p,t*3+i*PI*2/3,91);sprite(g,2,q.x,q.y,30,t*5)}
 for(let b of B.bul){
  const q=vec(b,b.a+PI,Math.min(38,b.v*.075));line(g,q.x,q.y,b.x,b.y,b.bad?'#8a23118c':'#b3893fbb',Math.max(3,b.rad*.65));
  disk(g,b.x,b.y,b.rad+5,b.bad?'#a51e1340':'#ebca7a57');disk(g,b.x,b.y,b.rad,b.bad?scarlet:'#fff8e9',b.bad?ivory:'#342416',3);
  if(b.bad)disk(g,b.x,b.y,5,ink);else if(b.art)sprite(g,b.art,b.x,b.y,b.rad*2.4,b.a+t*4)
 }
 if(B.cleared){
  if(r.phase==='ground')for(const d of B.drops)if(!d.taken)drawDrop(g,d,t);
  if(r.phase==='exit'){
   if(r.n===8)drawDoor(g,{x:720,y:119},0);
   else doorPlaces(r.options.length).forEach((d,i)=>drawDoor(g,d,i))
  }
 }
 for(let f of B.fx){
  g.globalAlpha=Math.min(1,3*f.left/f.dur);
  if(f.arc){let q=1-f.left/f.dur;g.beginPath();g.arc(f.x,f.y,f.size*(.7+.3*q),f.a-(f.back?PI:1.74),f.a+(f.back?PI:1.74));g.strokeStyle='#fbe6ba';g.lineWidth=12*(1-q)+2;g.stroke();g.strokeStyle=f.color;g.lineWidth=3;g.stroke()}else if(f.size)disk(g,f.x,f.y,f.size*(1-.8*f.left/f.dur),f.color+'20',f.color,3);
  if(f.label)letters(g,f.label,f.x,f.y-25-63*(1-f.left/f.dur),typeof f.label==='number'?21:27,f.color)
 }
 g.globalAlpha=1;
 drawMini(g);
 if(joy.id!=null){
  const box=canvas.getBoundingClientRect(),sx=1440/box.width,sy=720/box.height,x=(joy.x-box.left)*sx,y=(joy.y-box.top)*sy;
  disk(g,x,y,43*sx,'#2015083b','#fff2dacc',2);disk(g,x+joy.dx*38*sx,y+joy.dy*38*sy,19*sx,'#3d1918cc',ivory)
 }
 updateHud()
}
let last=0;
function loop(ts){
 let dt=Math.min(.09,(ts-last)/1000);last=ts;
 if(mode==='battle'){
  while(dt>0&&mode==='battle'){let step=Math.min(.0167,dt);tick(step);dt-=step}
  if(mode==='battle')draw()
 }else if($('doll')){
  let g=$('doll').getContext('2d');g.clearRect(0,0,340,310);
  puppet(g,r.eq||r.fallen,170,125,1.78,ts/1000,{},mode==='dead'?Math.min(1,(ts-deathTime)/1000):0)
 }
 requestAnimationFrame(loop)
}
