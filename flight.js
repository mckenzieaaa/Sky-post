'use strict';
let last=0,lag=0,keys=new Set(),touching=new Set(),tapUntil=0;
let cueEnd=0,oldHP=-1,oldStamp=-1,oldScore=-1,oldCombo=-1,boostTip=false,ringTip=false,heartTip=false,cloudTip=false,stampsTip=false;
const flyKeys=['Space','KeyW','ArrowUp'];
function toolsState(){
 const home=screenMode==='menu';
 $('hud').hidden=home||screenMode==='arriving';
 $('guide').hidden=!home;
 $('handoff').hidden=!home||mobile;
 $('touchpad').hidden=!mobile||screenMode!=='fly';
 $('full').hidden=!home||!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
 $('pause').hidden=home||screenMode==='arriving';
 $('tools').hidden=screenMode==='arriving';
 $('home').classList.toggle('off',!home);$('home').inert=!home;
 $('playtxt').textContent=save.open>0&&save.open<3?'继续投递':'开始投递';
 $('sound').innerHTML=ico(save.sound?'volume':'mute');
 $('sound').setAttribute('aria-label',save.sound?'关闭声音':'开启声音');
 for(let b of $('tools').querySelectorAll('button'))b.title=b.getAttribute('aria-label');
}
function refresh(){
 if(run.hp!==oldHP){
   oldHP=run.hp;$('life').innerHTML=Array.from({length:3},(_,i)=>'<i class="'+(i>=oldHP?'empty':'')+'">'+icon('heart')+'</i>').join('');
   $('life').setAttribute('aria-label','剩余爱心 '+oldHP);
 }
 if(oldStamp!==run.stamps){
   oldStamp=run.stamps;$('marks').innerHTML=stages[level].names.map((_,i)=>hasStamp(level,i)?imageSeal(level,i,(run.stamps&(1<<i))?'got':'kept'):ico('stamp')).join('');
 }
 if(oldScore!==run.score){oldScore=run.score;$('score').textContent=oldScore.toLocaleString()}
 if(oldCombo!==run.combo){
   oldCombo=run.combo;$('combo').hidden=oldCombo<4;
   if(oldCombo>=4)$('combo').textContent=oldCombo+' 连击'+(oldCombo>8?'　×'+min(4,1+Math.floor((oldCombo-1)/8)):'');
 }
 $('progress').style.width=(run.x/run.end*100).toFixed(2)+'%';
}
function cue(msg,ttl=2,glyph=''){
 $('cue').innerHTML=(glyph?ico(glyph):'')+msg;$('cue').hidden=false;cueEnd=clock+ttl;
}
function touchState(){
 if(!mobile)return;
 const down=keys.size>0||touching.size>0;
 $('touchpad').classList.toggle('held',down);
 $('touchword').textContent=down?'松开滑翔':'按住上升';
}
function resetInput(){touching.clear();keys.clear();tapUntil=0;touchState()}
function scene(fn){
 if(transition)return;
 transition=true;resetInput();sound.stop();
 $('fade').style.transitionDuration=reduced?'0s':'.17s';$('fade').style.opacity='1';
 Promise.all([Promise.all(loads),new Promise(resolve=>setTimeout(resolve,reduced?10:180))]).then(()=>{
   $('cue').hidden=true;$('lesson').hidden=true;$('request').hidden=true;
   clearPage();fn();toolsState();
   $('fade').style.transitionDuration=reduced?'0s':'.42s';$('fade').style.opacity='0';
   transition=false;
 });
}
function home(){
 scene(()=>{screenMode='menu';level=0;run=null;fromResult=false;})
}
function start(l){
 if(l>save.open||l>2||l<0)return;
 sound.fx('start');
 scene(()=>{
   screenMode='ready';level=l;run=new Flight(level);lag=0;clock=0;outT=0;
   particles.length=popups.length=track.length=0;bump=flash=0;fromResult=false;
   oldHP=oldStamp=oldCombo=oldScore=-1;boostTip=cloudTip=stampsTip=ringTip=heartTip=false;
   $('where').textContent=positionText(l)+' · '+stages[l].title;
   $('request').innerHTML=ico('mail')+'<span>'+requests[l]+'<b>—— 小满</b></span>';$('request').hidden=false;
   $('lesson').innerHTML=mobile
     ? '<strong>'+ico('hand')+'按住上升，松开滑翔</strong><small>按住屏幕任意空白处起飞</small>'
     : '<strong><kbd>空格</kbd><span>或</span>'+ico('mouse')+'按住上升，松开滑翔</strong><small>跟着星星飞 · Esc 暂停</small>';
   $('lesson').hidden=false;refresh();sound.play(l);
 })
}
function lift(){
 if(page||transition||!run)return;
 sound.unlock();
 if(screenMode==='ready'){
   screenMode='fly';$('touchpad').hidden=!mobile;$('lesson').hidden=true;$('request').hidden=true;sound.fx('start');
 }
 if(screenMode==='fly'){tapUntil=run.t+(mobile?.108:.092);touchState()}
}
function pause(){
 if(page||!['fly','ready'].includes(screenMode)||transition)return;
 resetInput();sound.stop();paused();
}
function resume(){
 if(page!=='paused')return;
 clearPage();resetInput();last=0;sound.play(level,false);
 if(screenMode==='fly'){run.grace=max(run.grace,.85);cue('按住上升，松开滑翔',1.28,'hand')}
}
function back(){
 if(page==='guide'||page==='book'||page==='phone'){clearPage();if(screenMode!=='menu')home()}
 else if(page==='paused')resume();
 else if(page==='letter'&&!fromResult||page==='secret'){fromResult=false;album(browse)}
 else if(page==='letter'||page==='lost')home();
 else if(!page)pause();
}
function feedback(ev){
 const {object:o,points,type}=ev;
 const pop=(txt,color='#ffeb86',x=run.x,y=run.y)=>popups.push({x,y,age:0,max:.89,txt,color});
 sound.fx(type,ev.combo);
 if(type==='star'){
   spark(o.x,o.y,6,'star');
   if(ev.combo%8===0&&ev.combo<=24)pop('星光 ×'+(1+ev.combo/8));
 }else if(type==='stamp'){
   const fresh=!hasStamp(level,o.index);save.stamps[level]|=1<<o.index;persist();
   spark(o.x,o.y,32,'stamp');pop('+200','#fffae3');
   cue((fresh?'新邮票 · ':'邮票 · ')+stages[level].names[o.index],1.6,'stamp');
 }else if(type==='hurt'){
   spark(run.x,run.y,28,'hurt');flash=.86;bump=1;
   pop('−1','#ffac9e');
   if(run.hp>0)cue('避开雷云，穿圈可以撞散它',1.85,'heart');
 }else if(type==='burst'){
   spark(o.x,o.y,21,'star');pop('+'+points,'#fff7a0',o.x,o.y);
 }else if(type==='ring'){
   spark(run.x,o.y,34,'ring');
   if(!boostTip||!level&&run.rings===2){cue('顺风加速！现在可以撞散雷云',1.8,'plane');boostTip=true}
   if(heartTip){cue('穿过三个风圈，补回一颗心',1.6,'heart');heartTip=false}
 }else if(type==='heart'){heartTip=true;pop('+1','#ffbbad')}
}
function finish(){
 resetInput();sound.stop();$('cue').hidden=true;$('touchpad').hidden=true;
 if(run.done==='lost'){screenMode='lost';sound.fx('fail');loss();return}
 high=run.score>save.scores[level];
 save.scores[level]=max(save.scores[level],run.score);
 save.open=max(save.open,level+1);persist();screenMode='arriving';outT=0;toolsState();sound.fx('whale');
}
function outro(dt){
 const prev=outT;outT+=dt;
 if(prev<2.68&&outT>=2.68)sound.fx('letter');
 if(outT>=4.13){browse=level;letter(level,true)}
}
function update(dt){
 if(page||transition)return;
 clock+=dt;
 if(screenMode==='ready')return;
 if(screenMode==='arriving'){outro(dt);return}
 if(screenMode!=='fly')return;
 lag+=dt;
 // Fixed simulation step keeps short taps, hit windows and boosts identical at 30, 60 or 120 Hz.
 while(lag>=1/120&&!run.done){
   run.step(1/120,!!(touching.size||keys.size||tapUntil>run.t));
   for(let ev of run.events)feedback(ev);
   run.events.length=0;lag-=1/120;
 }
 sound.wind(run.pressing,run.boost>0);
 updatePaint(dt);refresh();
 if(!$('cue').hidden&&clock>cueEnd)$('cue').hidden=true;
 if(!ringTip&&run.t>.42){ringTip=true;cue('飞进金色风圈，借风加速',2.32,'plane')}
 if(!cloudTip&&run.x>1370){cloudTip=true;if(!level&&run.hp===3)cue('避开紫色雷云',2.02,'heart')}
 if(!stampsTip&&run.x>run.data.stamps[0]*BEAT-760){
   stampsTip=true;if(!level)cue('星路分岔了，试试收集邮票',2.27,'stamp')
 }
 if(run.done)finish();
}
let slowFor=0;
Promise.all(loads).then(()=>{paintAgain=3});
function frame(now){
 const elapsed=last?(now-last)*.001:0,dt=min(.108,elapsed);last=now;
 if(!document.hidden&&(!page||paintAgain>0)){
  if(paintAgain>0)paintAgain--;
  if(!lightMode&&!transition&&!page){
    slowFor=elapsed>.041?slowFor+min(.2,elapsed):max(0,slowFor-.1);
    if(slowFor>1.9){lightMode=true;resize()}
  }
  parX=lerp(parX,aimX,.043);parY=lerp(parY,aimY,.043);
  if(screenMode==='menu'){
    menuT+=dt*(reduced?.1:page?.45:1);menu();
  }else{update(dt*(mobile&&screenMode==='fly'?.94:1));drawFlight()}
 }
 requestAnimationFrame(frame);
}
function fullscreen(){
 try{
  const p=(document.fullscreenElement||document.webkitFullscreenElement)?
    (document.exitFullscreen||document.webkitExitFullscreen).call(document):
    (document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement);
  if(p?.catch)p.catch(()=>{$('full').hidden=true});
 }catch{$('full').hidden=true}
}
function onFull(){
 const f=!!(document.fullscreenElement||document.webkitFullscreenElement);
 $('full').innerHTML=ico(f?'shrink':'expand');$('full').setAttribute('aria-label',f?'退出全屏':'全屏');
 $('full').title=$('full').getAttribute('aria-label');resize();
}
for(let name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,onFull);
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(transition)return;
 if(e.target===$('shade')&&(page==='guide'||page==='book'||page==='phone')){back();return}
 if(!b||b.disabled)return;
 const action=b.dataset.do;
 if(action==='sound'){save.sound=!save.sound;persist();sound.unlock();sound.volume();sound.fx('click');toolsState();b.blur();return}
 sound.unlock();if(!['start','retry','routeplay','next'].includes(action))sound.fx('click');
 b.blur();
 switch(action){
   case 'full':fullscreen();break;
   case 'phone':phoneLink();break;
   case 'copy':copyLink(b);break;
   case 'start':start(save.open<3?save.open:0);break;
   case 'home':home();break;
   case 'retry':start(level);break;
   case 'next':start(level+1);break;
   case 'pause':pause();break;
   case 'guide':how();break;
   case 'close':back();break;
   case 'resume':resume();break;
   case 'book':album(screenMode==='menu'?min(2,save.open):level);break;
   case 'route':album(+b.dataset.level);break;
   case 'routeplay':start(browse);break;
   case 'read':letter(browse);break;
   case 'bookback':album(browse);break;
   case 'secret':sound.fx('letter');secretNote();break;
 }
});
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&!reduced){aimX=(e.clientX/w-.5)*1.8;aimY=e.clientY/h-.5}
});
C.addEventListener('contextmenu',e=>e.preventDefault());
C.addEventListener('pointerdown',e=>{
 if(e.button!==0||page||transition)return;
 if(screenMode==='arriving'&&outT>1.3){outT=4.11;return}
 if(!['fly','ready'].includes(screenMode))return;
 e.preventDefault();touching.add(e.pointerId);try{C.setPointerCapture(e.pointerId)}catch{}lift();
});
function dropPointer(e){
 if(!touching.delete(e.pointerId))return;
 touchState();
 if(e.type==='pointercancel'&&mobile&&screenMode==='fly'&&!touching.size)pause();
}
for(let name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,dropPointer);
let lastPort=port;
addEventListener('resize',()=>{
 if(mobile&&lastPort!==port&&screenMode==='fly')pause();
 lastPort=port;
});
window.addEventListener('pagehide',()=>{resetInput();if(screenMode==='fly')pause()});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||transition)return;
 if(e.code==='Tab'&&page){
  let list=Array.from($('card').querySelectorAll('button:not(:disabled),a[href]')),n=list.indexOf(document.activeElement);
  if(list.length){e.preventDefault();list[(n+(e.shiftKey?-1:1)+list.length)%list.length].focus()}return;
 }
 if(e.code==='Escape'||e.code==='KeyP'){
  e.preventDefault();if(!e.repeat)back();return;
 }
 if(!page&&e.code==='KeyM'){$('sound').click();return}
 if(page)return;
 if(!e.repeat&&e.code==='KeyF'&&(document.fullscreenEnabled||document.webkitFullscreenEnabled)){
   e.preventDefault();fullscreen();return;
 }
 if(screenMode==='menu'&&['Enter','Space'].includes(e.code)&&document.activeElement.tagName!=='BUTTON'){
   e.preventDefault();if(!e.repeat)$('play').click();return;
 }
 if(screenMode==='arriving'&&['Enter','Space'].includes(e.code)&&outT>1.3){e.preventDefault();outT=4.11;return}
 if(flyKeys.includes(e.code)&&['fly','ready'].includes(screenMode)){
    if(e.code==='Space'&&e.target.closest('button'))return;
    e.preventDefault();if(e.repeat)return;keys.add(e.code);lift()
 }
});
document.addEventListener('keyup',e=>{if(keys.delete(e.code))touchState()});
window.addEventListener('blur',()=>{resetInput();if(screenMode==='fly')pause()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){resetInput();if(screenMode==='fly')pause()}
 last=0;sound.volume();
});
toolsState();requestAnimationFrame(frame);
// Cache only this public Pages project. An embedded copy or a private deployment never installs a worker.
if(!globalThis.skyPostAssets&&location.hostname==='mckenzieaaa.github.io'&&location.pathname.startsWith('/Sky-post/')&&'serviceWorker' in navigator){
 addEventListener('load',()=>{navigator.serviceWorker.register(new URL('offline-worker.js',document.baseURI),{updateViaCache:'none'}).catch(()=>{})});
}
