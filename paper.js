'use strict';
let browse=0,priorFocus,fromResult=false,high=false;
const btn=(action,label,glyph='',style='hot')=>'<button class="btn '+style+'" data-do="'+action+'">'+(glyph?ico(glyph):'')+label+'</button>';
const smaller=(action,label,glyph='',style='')=>'<button class="minor '+style+'" data-do="'+action+'">'+(glyph?ico(glyph):'')+label+'</button>';
const closeX='<button class="close" data-do="close" aria-label="关闭">'+ico('close')+'</button>';
const heading=(title,note='')=>(note?'<div class="kicker">'+note+'</div>':'')+'<h2 id="modal-title">'+title+'</h2>';
const imageSeal=(l,i,cls='')=>'<img class="'+cls+'" alt="'+stages[l].names[i]+'" src="'+asset('art/seal'+(l*3+i)+'.svg')+'">';
function show(type,inner){
 if(!page)priorFocus=document.activeElement;
 paintAgain=2;page=type;$('card').className=type;$('card').innerHTML=inner;$('shade').hidden=false;$('card').scrollTop=0;
 $('home').inert=true;$('tools').inert=true;
 const first=$('card').querySelector('.hot:not(:disabled)')||$('card').querySelector('button');
 if(first)first.focus({preventScroll:true});
}
function clearPage(){
 page='';$('shade').hidden=true;$('card').innerHTML='';$('tools').inert=false;$('home').inert=screenMode!=='menu';
 if(screenMode==='menu'&&priorFocus?.isConnected&&priorFocus!==document.body)priorFocus.focus({preventScroll:true});
}
function phoneLink(){
 show('phone',closeX+heading('扫码在手机上玩','云海邮差')+
   '<div class="phone-inner"><img class="qr" alt="云海邮差手机版二维码" src="'+asset('art/phone.svg')+'">'+
   '<div class="phone-notes"><p class="note">用手机相机扫码，横竖屏都能飞。<br>进度保存在各自的浏览器里。</p>'+
   '<a href="'+mobileURL+'" class="direct">'+mobileURL+'</a>'+
   '<div class="row foot">'+btn('copy','复制手机链接','copy')+'</div></div></div>');
}
async function copyLink(b){
 try{
  await navigator.clipboard.writeText(mobileURL);
  b.innerHTML=ico('check')+'已复制';
 }catch{
  const a=$('card').querySelector('.direct');if(!a)return;
  const range=document.createRange();range.selectNodeContents(a);
  const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
  b.textContent='选中上方链接复制';
 }
}
function how(){
 const download=globalThis.skyPostAssets?'':'<a id="offline" href="Sky-Post.html" download="云海邮差.html">下载离线版</a>';
 const tips=mobile?'按住屏幕任意空白处。飞行中转动手机，游戏会自动暂停。':'按住空格、鼠标左键或 ↑ 键。Esc 暂停，M 切换声音，F 切换全屏。';
 const switcher=globalThis.skyPostAssets?'':'<a class="edition-link" href="'+(mobile?'desktop/':'mobile/')+'">切换到'+(mobile?'电脑':'手机')+'版</a>';
 const steps=[
  ['<img src="'+art.cat.src+'" alt="">','按住上升，松开滑翔',tips],
  ['<img src="'+art.storm.src+'" alt="">','避开雷云','碰到雷云会掉一颗心。爱心用完，这封信就得重新投递。'],
  ['<span class="miniring"></span>','穿过金色风圈','加速时能撞散雷云、吸引星星。每穿过三个圈，补一颗心。'],
  [imageSeal(0,0,'mini'),'收集九枚邮票','每段航线藏着三枚。收齐后，集邮册里会多一封写给你的信。']
 ];
 show('guide',closeX+heading('飞行指南')+'<div class="how">'+steps.map(([im,s,p])=>'<div class="step"><div>'+im+'</div><div><b>'+s+'</b><p>'+p+'</p></div></div>').join('')+'</div><div class="row foot">'+btn('close','知道了','check')+'</div><div class="row links">'+switcher+download+'</div>');
}
function album(l){
 browse=l;
 const locked=save.open<l,completed=save.open>l,all=totalStamps()===9;
 let routes=stages.map((s,j)=>'<button aria-pressed="'+(j===l)+'" data-do="route" data-level="'+j+'" style="background-image:url('+art[s.sky].src+')" class="route '+(j===l?'selected ':'')+(j>save.open?'locked':'')+'">'+(j>save.open?ico('lock'):'')+'<span>'+s.title+'</span></button>').join('');
 let collection=stages[l].names.map((name,i)=>'<figure class="'+(hasStamp(l,i)?'':'missing')+'">'+imageSeal(l,i)+'<figcaption>'+name+'</figcaption></figure>').join('');
 let note=locked?'送达上一封信后开放这段航线':completed?'最高得分　'+save.scores[l].toLocaleString():'跟着星星飞，把小满的信送到灯塔';
 let bottom=all?smaller('secret','拆开给小猫的信','mail','bonus'):'<p class="note" style="margin-top:1.25em">再收集 '+(9-totalStamps())+' 枚邮票，拆开给小猫的信</p>';
 show('book',closeX+heading('集邮册','已收集 '+totalStamps()+' / 9')+
 '<div class="airlines">'+routes+'</div><div class="stamps">'+collection+'</div><p class="note">'+note+'</p>'+
 (locked?'':'<div class="foot row">'+(completed?btn('read','看回信','mail','soft'):'')+btn('routeplay',completed?'再飞一次':'开始投递','plane')+'</div>')+bottom);
}
function summary(){
 return '<div class="summary"><span>'+ico('star')+run.score.toLocaleString()+'</span><span>最长连击 '+run.bestCombo+'</span></div>';
}
function paused(){
 show('paused',closeX+heading('暂歇片刻',stages[level].title+' · '+Math.floor(run.x/run.end*100)+'%')+
 '<img class="pause-cat" src="'+art.cat.src+'" alt="">'+summary()+
 '<div class="row foot">'+btn('resume','继续飞行','plane')+'</div><div class="row">'+smaller('retry','重新出发','replay')+smaller('home','返回首页','home')+'</div>');
}
function loss(){
 const pct=Math.floor(run.x/run.end*100);
 show('lost',heading('被雷云拦住了',stages[level].title+' · 已飞过 '+pct+'%')+'<img class="pause-cat" src="'+art.storm.src+'" alt="">'+
 '<p class="note">贴着星星飞，穿过风圈就能撞散雷云。<br>这一趟捡到的邮票已经收好啦。</p>'+summary()+
 '<div class="foot row">'+btn('home','回首页','home','soft')+btn('retry','再试一次','replay')+'</div>');
}
function letter(i,result=false){
 const st=stages[i];
 let seal=st.names.map((_,j)=>imageSeal(i,j,(run?.stamps&(1<<j))?'':'faint')).join('');
 const score=result?'<div class="summary"><span class="'+(high?'new':'')+'">'+ico('star')+(high?'新纪录 ':'')+run.score.toLocaleString()+'</span><span class="sealset">'+seal+'</span><span>连击 '+run.bestCombo+'</span></div>':'';
 const controls=result?'<div class="row foot">'+btn('retry','再飞一次','replay','soft')+
 (i<2?btn('next','下一封信','plane'):btn('book','集邮册','book'))+'</div>'+
 '<div class="row">'+smaller('home','回首页','home')+(totalStamps()===9?smaller('secret','给小猫的信','mail','bonus'):i<2?smaller('book','集邮册','book'):'')+'</div>':'<div class="row foot">'+btn('bookback','回集邮册','book')+'</div>';
 let title=result?(i===2?'三封信都送到了':'信送到了'):'灯塔的回信';
 show('letter','<div class="letterhead"><div>'+heading(title,st.title+' · '+positionText(i))+'</div>'+imageSeal(i,2)+'</div><div class="bodytext"><p>'+st.letter+'</p><p class="sign">灯塔上的爸爸</p></div>'+score+controls);
 fromResult=result;
}
function secretNote(){
 show('secret',heading('给小猫邮差','九枚邮票 · 一封藏起来的信')+
 '<img class="pause-cat" src="'+art.cat.src+'" alt="">'+
 '<div class="bodytext"><p>每次你送完信就飞走了，我总来不及说谢谢。今天我在门口多画了一扇小黄窗，刚好够一架纸飞机飞进来。</p><p>桌上有牛奶和小鱼干。今晚，你也在这里过夜吧。</p><p class="sign">小满</p></div><div class="row foot">'+btn('bookback','收好这封信','mail')+'</div>');
}
