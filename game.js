'use strict';
const $=id=>document.getElementById(id), canvas=document.querySelector('canvas'), c=canvas.getContext('2d');
const W=960,H=600, tau=Math.PI*2, rand=n=>Math.random()*n, clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const ink='#12192f', aqua='#62f4e1', gold='#ffc65b';
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function line(x,y,u,v,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function label(s,x,y,size,color='#fff0c8',align='center'){c.fillStyle=color;c.font='900 '+size+'px monospace';c.textAlign=align;c.fillText(s,x,y)}
function tile(x,y){
 c.save();c.translate(x,y);c.rotate(Math.PI/4);rect(-10,-10,20,20,'#daf5e8');rect(-8,-8,16,16,'#1554ac');
 for(let i=0;i<4;i++){dot(0,5,3,aqua);c.rotate(Math.PI/2)}dot(0,0,2,gold);c.restore();
}
function scenery(){
 let sky=c.createLinearGradient(0,0,0,210);sky.addColorStop(0,'#803867');sky.addColorStop(.65,'#fe8559');sky.addColorStop(1,'#ffd288');rect(0,0,W,220,sky);
 dot(785,117,54,'#ffde87');
 for(let x=0;x<W;x+=32){let y=120+rand(55);rect(x,y,34,90,'#984360');if(rand(1)<.25){dot(x+16,y,16,'#984360');line(x+16,y,x+16,y-28,'#984360')}}
 for(let x=0;x<W;x+=120){
 rect(x,166,120,50,'#482749');dot(x+60,184,22,ink);rect(x+38,184,44,32,ink);
 for(let i=0;i<8;i++){let color=i%2?'#ee6244':'#ffb85f';rect(x+i*15,155,15,14,color);dot(x+i*15+7.5,169,7.5,color)}
 rect(x+8,177,6,36,'#aa5060');rect(x+24,185,7,12,gold)
 }
 for(let x=0;x<W;x+=16){let y=74+43*Math.abs(Math.sin(x*Math.PI/320));line(x,y,x+16,74+43*Math.abs(Math.sin((x+16)*Math.PI/320)),ink);dot(x,y+3,3,x%32?gold:aqua)}
 c.save();c.translate(146,0);rect(-36,113,72,105,'#693451');rect(-28,96,56,120,'#d2654b');
 dot(0,89,24,'#24516a');line(0,57,0,72,gold,3);
 for(let y of [87,143,153,209])rect(-36,y,72,6,'#ffb667');
 dot(0,118,22,ink);dot(0,118,18,'#ffe295');line(0,118,0,104,ink,3);line(0,118,10,122,ink,3);
 dot(0,183,15,ink);rect(-15,183,30,27,ink);c.restore();
 rect(675,151,257,31,ink);label('HUSSAIN AGAHI BAZAAR',804,173,18,gold);
 rect(0,215,W,385,'#263655');
 for(let y=216;y<600;y+=46)for(let x=-46;x<W;x+=92){
 let a=x+(y%92===216%92?0:46);rect(a,y,90,44,['#354563','#384661','#394865'][Math.floor(rand(3))]);rect(a,y,90,2,'#495573')
 }
 for(let i=0;i<900;i++)rect(rand(W),215+rand(385),rand(5),2,'#19263c44');
 for(let x=0;x<W;x+=32){tile(x+16,215);tile(x+16,588)}
}
scenery();
const bg=document.createElement('canvas');bg.width=W;bg.height=H;bg.getContext('2d').drawImage(canvas,0,0);
let audio,volume,muted=false;
function unlock(){
 if(!window.AudioContext)return;
 if(!audio){
 audio=new AudioContext();volume=audio.createGain();volume.connect(audio.destination);
 const buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),data=buffer.getChannelData(0);
 let wind=0;for(let i=0;i<data.length;i++)data[i]=wind=.98*wind+.012*(rand(2)-1);
 const src=audio.createBufferSource();src.buffer=buffer;src.loop=true;src.connect(volume);src.start()
 }
 audio.resume();mix()
}
function mix(){if(volume)volume.gain.value=muted||state!=='play'?0:.32}
function tone(hz,end,duration,type='square'){
 if(!audio||muted)return;
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 o.type=type;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,t+duration);
 g.gain.value=.18;g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(volume);o.start();o.stop(t+duration)
}
let state='menu',best=0,p,score,wave,left,delay,clock,shots,enemies,items,sparks,kills,notice,ttl,aim,touch,held;
const keys=new Set();
try{best=Number(localStorage.getItem('multan.best'))||0}catch{}
function reset(){
 p={x:480,y:410,hp:100,shield:0,speed:0,hurt:0,cool:0,angle:0};
 score=wave=clock=kills=ttl=0;left=0;delay=.3;shots=[];enemies=[];items=[];sparks=[];aim=null
}
reset();
function mode(next){
 state=next;keys.clear();held=false;touch=null;mix();
 $('cover').hidden=next==='play';$('pause').disabled=!['play','paused'].includes(next);
 $('pause').textContent=next==='paused'?'Resume [P]':'Pause [P]';
 if(next==='over'||next==='paused'){
 $('message').textContent=(next==='over'?'Game over':'Paused')+' • Wave '+wave+' • Score '+score;
 $('start').textContent=next==='over'?'Play again ▸':'Resume ▸'
 }
}
function begin(){reset();mode('play');unlock();canvas.focus({preventScroll:true})}
function pause(){if(state==='play')mode('paused');else if(state==='paused')mode('play')}
function toggleFull(){
 const el=$('stage');
 if(!document.fullscreenElement){el.requestFullscreen?.().catch(()=>{})}
 else{document.exitFullscreen?.().catch(()=>{})}
}
$('start').onclick=()=>state==='paused'?pause():begin();$('reset').onclick=begin;$('pause').onclick=pause;
$('full').onclick=toggleFull;
document.onfullscreenchange=()=>{$('full').textContent=document.fullscreenElement?'Exit Full [F]':'Fullscreen [F]'};
$('sound').onclick=()=>{muted=!muted;unlock();$('sound').textContent=muted?'Sound off':'Sound on'};
window.onblur=()=>{if(state==='play')pause()};
window.onkeydown=e=>{
 if(state==='play'&&(e.code==='Space'||e.code.startsWith('Arrow')))e.preventDefault();
 if(e.repeat)return;
 if(e.code==='KeyP'||e.code==='Escape')pause();
 if(e.code==='KeyF')toggleFull();
 if(e.code==='KeyR'||(e.code==='Space'&&['menu','over'].includes(state))){e.preventDefault();begin()}
 keys.add(e.code)
};
window.onkeyup=e=>keys.delete(e.code);
function point(e){let r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
canvas.onpointerdown=e=>{canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);if(e.pointerType==='touch')touch=point(e);else{held=true;aim=point(e)}};
canvas.onpointermove=e=>{if(e.pointerType!=='touch')aim=point(e);else if(touch)touch=point(e)};
canvas.onpointerup=canvas.onpointercancel=()=>{held=false;touch=null};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function burst(a,color){for(let i=0;i<10;i++)sparks.push({x:a.x,y:a.y,vx:rand(240)-120,vy:rand(240)-120,t:.3,color})}
function announce(s){notice=s;ttl=1.6}
function spawn(){
 let k=(wave+left)%3,side=p.x<240?1:p.x>720?0:rand(1)>.5;
 enemies.push({x:side?985:-25,y:250+rand(300),k,r:[16,19,25][k],hp:[1,2,5][k]+Math.floor(wave/5),speed:[94,70,44][k]+Math.min(95,wave*5),phase:rand(tau),flash:0});
 tone(105,40,.28,'sawtooth')
}
function step(dt){
 clock+=dt;ttl-=dt;delay-=dt;
 for(let k of ['cool','hurt','shield','speed'])p[k]=Math.max(0,p[k]-dt);
 if(delay<=0){
 if(left){spawn();left--;delay=Math.max(.31,1.12-wave*.065)}
 else if(!enemies.length){wave++;left=5+wave*2;announce('WAVE '+wave);delay=1}
 }
 const key=(a,b)=>+(keys.has(a)||keys.has(b));
 let x=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),y=key('KeyS','ArrowDown')-key('KeyW','ArrowUp');
 if(touch){x=touch.x-p.x;y=clamp(touch.y,249,557)-p.y}
 let d=Math.hypot(x,y),move=Math.min(d,dt*(p.speed?335:210))/(d||1);
 p.x=clamp(p.x+x*move,20,940);p.y=clamp(p.y+y*move,249,557);
 let auto=touch||keys.has('Space'),target=auto?enemies.reduce((a,b)=>!a||dist(p,b)<dist(p,a)?b:a,null):aim;
 if(target)p.angle=Math.atan2(target.y-p.y,target.x-p.x);
 if((auto||held)&&target&&!p.cool){
 shots.push({x:p.x,y:p.y,vx:Math.cos(p.angle)*610,vy:Math.sin(p.angle)*610,t:1.7});p.cool=.145;tone(360,65,.09)
 }
 for(let b of shots){
 b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt;
 let e=enemies.find(e=>e.hp>0&&dist(e,b)<e.r+5);
 if(!e)continue;
 b.t=0;e.flash=.08;burst(e,gold);
 if(--e.hp===0){
 score+=[100,150,300][e.k];kills++;tone(135,30,.13,'triangle');
 if(score>best){best=score;try{localStorage.setItem('multan.best',best)}catch{}}
 if(kills%3===0)items.push({x:clamp(e.x,28,932),y:e.y,k:(kills/3-1)%3,t:14})
 }
 }
 shots=shots.filter(b=>b.t>0);enemies=enemies.filter(e=>e.hp);
 for(let e of enemies){
 e.flash-=dt;let a=Math.atan2(p.y-e.y,p.x-e.x)+(e.k===1?.93*Math.sin(clock*5+e.phase):0);
 e.x+=Math.cos(a)*dt*e.speed;e.y=clamp(e.y+Math.sin(a)*dt*e.speed,250,555);
 if(dist(e,p)<e.r+15&&!p.hurt){
 if(!p.shield){p.hp=Math.max(0,p.hp-(e.k===2?30:15));tone(155,35,.25,'sawtooth')}
 p.hurt=.75;e.x+=e.x<p.x?-65:65;burst(p,aqua);
 if(!p.hp){mode('over');return}
 }
 }
 for(let a of items){
 a.t-=dt;if(dist(p,a)>34)continue;
 if(!a.k)p.hp=Math.min(100,p.hp+35);else if(a.k===1)p.speed=8;else p.shield=7;
 announce(['SOHAN HALWA  +35 HP','MANGO LASSI  •  SPEED','BLUE TILE  •  SHIELD'][a.k]);a.t=0;tone(440,990,.32,'sine');burst(a,aqua)
 }
 items=items.filter(a=>a.t>0);
 for(let a of sparks){a.x+=a.vx*dt;a.y+=a.vy*dt;a.t-=dt}
 sparks=sparks.filter(a=>a.t>0)
}
function draw(){
 c.drawImage(bg,0,0);
 const bob=Math.sin(clock*5)*3;
 for(let a of items){
  c.save();c.translate(a.x,a.y+bob);
  dot(0,0,15,'#12192f99');
  if(!a.k){dot(0,0,12,'#c85a17');dot(0,-2,8,'#ffb84d');dot(-3,-3,2,'#fff3ce');dot(3,1,2,'#daf5e8')}
  else if(a.k===1){rect(-7,-10,14,18,'#ffcf40');rect(-7,-10,14,4,'#fff3ce');line(2,-10,6,-17,'#ff6b6b',3)}
  else{tile(0,0)}
  c.restore();
 }
 for(let e of enemies){
  c.save();c.translate(e.x,e.y);
  dot(0,e.r*.7,e.r*.85,'#090e1e66');
  const hit=e.flash>0;
  if(e.k===0){
   dot(0,0,e.r,hit?'#fff':'#d9532f');dot(0,-3,e.r*.65,hit?'#fff':'#ff9f43');
   dot(-5,-3,3,ink);dot(5,-3,3,ink);dot(-5,-3,1.2,'#ffdf75');dot(5,-3,1.2,'#ffdf75');
  }else if(e.k===1){
   rect(-16,-11,32,22,hit?'#fff':'#1f8a5b');rect(-12,-15,24,7,hit?'#fff':'#ffcf40');
   dot(-9,12,5,ink);dot(9,12,5,ink);dot(0,-2,6,'#92e64b');
  }else{
   rect(-20,-22,40,42,hit?'#fff':'#5a3b69');dot(0,-14,16,hit?'#fff':'#7d538f');
   dot(-6,-14,3.5,'#ff5252');dot(6,-14,3.5,'#ff5252');
   if(e.hp>0){rect(-20,-32,40,5,ink);rect(-20,-32,40*(e.hp/(5+Math.floor(wave/5))),5,'#ff6b6b')}
  }
  c.restore();
 }
 for(let b of shots){dot(b.x,b.y,6,'#ffb13e88');dot(b.x,b.y,3.5,'#fff3ce')}
 c.save();c.translate(p.x,p.y);
 dot(0,14,14,'#090e1e66');
 if(p.shield>0){c.strokeStyle=aqua;c.lineWidth=3;c.beginPath();c.arc(0,0,24+Math.sin(clock*10)*2,0,tau);c.stroke()}
 if(p.speed>0){c.strokeStyle=gold;c.lineWidth=2;c.beginPath();c.arc(0,0,20,0,tau);c.stroke()}
 c.rotate(p.angle);
 rect(6,-4,18,8,gold);dot(22,0,4,aqua);
 dot(0,0,15,p.hurt>0&&Math.floor(clock*20)%2?'#ff6b6b':'#45c7b8');
 dot(4,-5,3,ink);dot(4,5,3,ink);
 c.restore();
 for(let a of sparks)dot(a.x,a.y,3*(a.t/.3),a.color);
 rect(16,14,220,26,'#12192fcc');rect(20,18,212*(p.hp/100),18,p.hp>35?'#62f4e1':'#ff5e57');
 label('HP '+p.hp,126,32,13,'#fff3ce');
 if(p.shield>0)label('SHIELD '+p.shield.toFixed(1)+'s',255,32,13,aqua,'left');
 if(p.speed>0)label('SPEED '+p.speed.toFixed(1)+'s',395,32,13,gold,'left');
 label('WAVE '+wave+'  •  SCORE '+score+'  •  BEST '+best,W-18,32,15,'#fff3ce','right');
 if(ttl>0&&notice){
  c.save();c.globalAlpha=clamp(ttl,0,1);
  rect(W/2-180,68,360,36,'#12192fdd');label(notice,W/2,92,16,gold);
  c.restore();
 }
}
let last=performance.now();
function loop(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(state==='play')step(dt);
 draw();
 requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
