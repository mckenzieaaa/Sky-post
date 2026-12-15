'use strict';
function at(x,y,angle=0,size=1){g.save();g.translate(x,y);if(angle)g.rotate(angle);if(size!==1)g.scale(size,size)}
function draw(im,x,y,width,height=width*im.naturalHeight/im.naturalWidth,alpha=1){
  if(!im.naturalWidth||!im.complete||!width)return;
  const a=g.globalAlpha;if(alpha<1)g.globalAlpha=a*alpha;
  g.drawImage(im,x-width/2,y-height/2,width,height);
  if(alpha<1)g.globalAlpha=a;
}
function fill(col){g.fillStyle=col;g.fill()}
function line(col,width){g.strokeStyle=col;g.lineWidth=width;g.stroke()}
function path(d,f,s,t=1){let p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=t;g.stroke(p)}}
function glow(x,y,r,color,a=1){
  let grd=g.createRadialGradient(x,y,0,x,y,r);grd.addColorStop(0,color);grd.addColorStop(1,color+(color.length===4?'0':'00'));
  g.save();g.globalAlpha*=clamp(a);g.fillStyle=grd;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
}
function twinkle(x,y,r,color='#fffbd1',a=1){
 if(r<.2||a<=.01)return;
 g.save();g.globalAlpha*=clamp(a);g.beginPath();g.moveTo(x,y-r);
 g.quadraticCurveTo(x+.08*r,y-.12*r,x+.76*r,y);g.quadraticCurveTo(x+.08*r,y+.12*r,x,y+r);
 g.quadraticCurveTo(x-.08*r,y+.12*r,x-.76*r,y);g.quadraticCurveTo(x-.08*r,y-.12*r,x,y-r);fill(color);g.restore();
}
const tintCache={};
function cloudsImage(l){
  if(!l||!art.mist.naturalWidth)return art.mist;
  if(tintCache[l])return tintCache[l];
  const c=document.createElement('canvas');c.width=art.mist.naturalWidth;c.height=art.mist.naturalHeight;
  const p=c.getContext('2d');p.drawImage(art.mist,0,0);p.globalCompositeOperation='source-atop';
  let grd=p.createLinearGradient(0,0,0,c.height);
  grd.addColorStop(0,l===1?'#ffc57590':'#3d6dc6bc');grd.addColorStop(1,l===1?'#d76d89aa':'#162d77de');
  p.fillStyle=grd;p.fillRect(0,0,c.width,c.height);tintCache[l]=c;return c;
}
function mist(img,x,y,size,alpha,flip=false){
  if(!img.width||x+size*.5<0||x-size*.5>w)return;
  at(x,y);if(flip)g.scale(-1,1);g.globalAlpha*=alpha;g.drawImage(img,-size/2,-size/6,size,size/3);g.restore();
}
function sky(l,t,distance=0,home=false,altitude=360){
  const bg=art[stages[l].sky],wide=w/h>1.92;
  const ratio=wide?min(2.55,w/h):1.778;
  const bw=max(w,h*ratio)*(home?1.04:1.08),bh=max(h,bw/ratio);
  let ax=(bw-w)*.5,ay=(bh-h)*.5;
  let fx=home?parX*.012*w+sin(t*.103)*w*.006:cos(distance/5900)*min(ax*.9,w*.087),
      fy=home?parY*.012*h:clamp((360-altitude)/280,-1,1)*ay*.78;
  if(!home&&l!==0&&w/h<1.6){
    // Retain the moon or setting sun when the image must be cropped on a phone.
    fx=clamp(.29*w-(l===1?.341:.369)*bw+sin(distance/4900)*.027*w,-ax,ax);
  }
  if(!bg.naturalWidth){g.fillStyle='#097fdc';g.fillRect(0,0,w,h)}
  else draw(bg,w/2+fx,h/2+fy,bw,bh);
  const cl=cloudsImage(l);
  if(home){
    const drift=reduced?0:sin(t*.11)*.019*w;
    mist(cl,.015*w+drift+parX*10,.47*h+parY*7,.38*w,.38,true);
    mist(cl,.86*w-drift,.58*h+parY*7,.46*w,.44,false);
    mist(cl,.555*w-drift+parX*6,.59*h+parY*6,.30*w,.21,true);
  }else{
    // Depth is fixed to the travelled distance, so drifting banks accelerate with the plane.
    for(let i=0;i<(lightMode?7:13);i++){
      let layer=i%3,ww=(310+pr(i+7)*400)*u*(1+layer*.13);
      let x=(1-fr(pr(i+5)+(distance*(.026+layer*.048)*sx+t*3)/(w+ww)))*(w+ww)-ww*.5;
      let y=(layer===0?.10+pr(i)*.43:.52+pr(i+12)*.52)*h+(360-altitude)*sy*(layer+1)*.028;
      mist(cl,x,y,ww,(layer===0?.11:.24)+pr(i+43)*.105,i%2);
    }
  }
  // Fine reflections and high altitude glints
  const n=port?24:lightMode?33:53;
  for(let i=0;i<n;i++){
    const r=pr(i+64),x=w*fr(pr(i+28)-t*(.003+.004*r)-distance*(.000015+.000015*r)),y=h*(.025+.93*pr(i*7+12)) + sin(t*.54+i)*6;
    const a=.5+.5*sin(t*(.6+r)+i*5);
    if(home&&x<.49*w&&y<.7*h&&y>.1*h)continue;
    twinkle(x,y,(1.8+pow(r,3)*6.2)*min(u,1.65)*(.45+.7*a),l===1?'#fff1b8':'#fffde7',a*.8);
  }
  if(l===2){
    for(let i=0;i<3;i++){
      let r=fr(t*.085+i*.37);if(r>.14)continue;
      let x=(.32+.35*pr(i+2)-r*2)*w,y=(.08+i*.08+r*1.5)*h;
      g.save();g.globalAlpha=sin(r/.14*Math.PI)*.75;
      let grad=g.createLinearGradient(x,y,x+w*.10,y-h*.08);grad.addColorStop(0,'#fff');grad.addColorStop(1,'#cbe1ff00');
      g.beginPath();g.moveTo(x,y);g.lineTo(x+w*.10,y-h*.08);line(grad,1.5*u);twinkle(x,y,4*u);g.restore();
    }
  }
}
function foreground(l,t,distance,home=false){
  const im=cloudsImage(l);
  if(home){
    const shift=sin(t*.09)*.033*w+parX*.024*w;
    mist(im,.06*w+shift,h*(1.025+parY*.01),max(w*.54,h*.44),.98);
    mist(im,w*.93-shift,h*(.983+parY*.011),max(w*.46,h*.35),.96,true);
    return;
  }
  for(let i=0;i<4;i++){
    let ww=(460+pr(i+97)*400)*u;
    let x=(1-fr(i*.25+(distance*sx*.51+t*6)/(w*1.28+ww)))*(w*1.28+ww)-ww*.52;
    mist(im,x,h+(i%2?.03:.068)*h,ww,.87,i%2);
  }
}
function birds(x,y,size,n,t,a=1,flip=false){
  at(x,y);g.globalAlpha*=a;if(flip)g.scale(-1,1);
  for(let i=0;i<n;i++){
    let phase=t*(2.2+pr(i)*.93)+i*3.77,flap=sin(phase)*.65;
    at(-size*(i*1.16),size*((i%2?-1:1)*(.44+.23*i)+sin(phase*.41)*.45),sin(phase*.48)*.16,size*(.47+pr(i+45)*.56));
    g.beginPath();g.moveTo(0,.09);
    for(let k of [-1,1]){
      g.quadraticCurveTo(k*.21,-.36+flap*.43,k*.68,flap*.74-.16);
      g.quadraticCurveTo(k*.32,flap*.57-.34,0,.16);
    }
    fill('#fffce8');line('#2c6b9c70',.027);g.restore();
  }
  g.restore();
}
function whale(x,y,ww,t,tilt=0,pulse=0){
  at(x,y,tilt,ww/720);
  draw(art.whale,0,0,720,480);
  let lx=-93,ly=-181,b=sin(t*1.55);
  g.save();g.globalCompositeOperation='lighter';
  glow(lx,ly,38+7*b,'#ffad2a',.63);
  glow(lx,ly,17,'#fff78f',.57);
  if(pulse>0){
    let c=g.createLinearGradient(lx,ly,lx-800,ly);
    c.addColorStop(0,'#fff3a7ae');c.addColorStop(1,'#ffe19b00');
    g.beginPath();g.moveTo(lx,ly);g.lineTo(lx-800,ly+190);g.lineTo(lx-800,ly+394);g.closePath();g.globalAlpha*=pulse;fill(c);
    glow(lx,ly,130,'#ffd558',1);
  }
  g.restore();
  for(const [i,[a,b]] of [[91,218],[198,216],[402,336],[549,143],[678,231],[558,93],[310,264],[469,417],[46,225]].entries()){
    const flash=pow(max(0,cos(t*1.55+3.7*i)),6);twinkle(a-360,b-240,11*flash,'#fff2aa',.96);
  }g.restore();
}
function ribbons(t,tilt,boost){
  // Two ribbons reacting to roll, with separate leading edge and hem.
  for(let j=0;j<2;j++){
    let len=(j===1?.96:.81),N=36,points=[];
    for(let k=0;k<=N;k++){
      let f=k/N,phase=f*7.45-t*5.45-j*1.1,r=.024*(1-f*.63)*(1+.17*cos(phase));
      let x=-.064-f*len,y=-.057-sin(f*2.65)*.067+j*.019+f*(tilt*.42+.02+j*.052)+sin(phase)*(.021+f*.04);
      points.push([x,y,r]);
    }
    function curve(a,b,c){
      g.beginPath();
      for(let k=0;k<=N;k++){let [x,y,r]=points[k];g.lineTo(x,y+a*r)}
      for(let k=N;k>=0;k--){let [x,y,r]=points[k];g.lineTo(x,y+b*r)}
      g.closePath();fill(c);
    }
    curve(-1.12,1.13,'#691e31');curve(-1,.97,boost?'#ff9f25':j?'#ef3024':'#c21f21');curve(-.97,-.56,'#ff8152');
    let [x,y,r]=points[N];twinkle(x,y,.019,'#ffe483',.8);
  }
}
function courier(x,y,ww,tilt,t,boost=false,damage=0){
  at(x,y,tilt,ww);
  g.lineJoin='round';g.lineCap='round';
  if(damage>0&&sin(t*30)<-.08)g.globalAlpha*=.38;
  ribbons(t,tilt,boost);
  draw(art.cat,0,0,1,2/3);
  let glint=pow(max(0,cos(t*1.7)),9);
  twinkle(.12,-.20,.046*glint,'#ffffeb',.95);
  g.restore();
}
function slipstream(x,y,size,tilt,t){
  at(x,y,tilt,size);
  for(let i=0;i<3;i++){
    let offset=.17+i*.068,phase=sin(t*1.4+i)*.04;
    let grad=g.createLinearGradient(-2.3,0,-.2,0);
    grad.addColorStop(0,'#ffffed00');grad.addColorStop(.7,'#ffffff8d');grad.addColorStop(1,'#fffbead9');
    g.beginPath();g.moveTo(-.27,offset);g.bezierCurveTo(-.73,offset+.16,-1.38,offset+.32+phase,-2.21,offset+.16+phase);
    line(grad,i===1?.009:.004);
  }g.restore();
}
function menu(){
  const t=menuT,r=w/h,mid=r<=1.3,unit=min(w/1440,h/820);
  sky(0,t,0,true);
  const ww=port?min(w*.807,h*.53):min(w*(mid?.483:.474),h*.86);
  const wx=(port?.555:mid?.746:.737)*w+(sin(t*.427)*8+parX*12)*unit;
  const wy=(port?.466:mid?.433:.417)*h+(sin(t*.71)*12+parY*10)*unit;
  const cw=port?min(w*.365,h*.237):min(w*(mid?.212:.191),h*.365);
  const cx=w*(port?.291:mid?.43:r>1.66?.483:.471)+unit*(cos(t*.882)*7+parX*23),cy=h*(port?.664:mid?.744:r>1.66?.755:.705)+unit*(sin(t*1.5)*12+parY*18);
  if(!port)birds((.49+.058*sin(t*.185))*w,h*.132+8*cos(t*.41),21*unit,5,t,1);
  birds(w*(.87+.04*sin(t*.23)),h*.776+cos(t*.57)*10,unit*24,6,t,.91);
  whale(wx,wy,ww,t,.021*sin(t*.74+.85)+.014);
  foreground(0,t,0,true);
  let angle=-.077+sin(t*1.53+1.66)*.041;
  slipstream(cx,cy,cw,angle,t);
  courier(cx,cy,cw,angle,t);
  for(let i=0;i<19;i++){
    let f=fr(.24*t+i*.6148),x=cx-cw*(.29+f*1.28),y=cy+cw*(.20+f*.29+sin(i*34+f*3)*.056);
    twinkle(x,y,(1+pr(i)*6)*unit,'#fffccc',sin(f*Math.PI));
  }
}
const particles=[],track=[],popups=[];
let bump=0,flash=0;
function spark(x,y,n,kind){
 for(let i=0;i<((reduced||lightMode)?Math.ceil(n/2):n);i++){
   let a=Math.random()*TAU,v=(kind==='star'?65:195)*(.5+Math.random());
   particles.push({x,y,vx:cos(a)*v,vy:sin(a)*v,kind,sz:2+Math.random()*(n>10?10:5),max:.36+Math.random()*.38,age:0});
 }
}
function updatePaint(dt){
  flash=max(0,flash-dt*3.6);bump=max(0,bump-dt*4.1);
  for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*116;p.age+=dt;if(p.age>=p.max)particles.splice(i,1)}
  for(let i=popups.length-1;i>=0;i--){let p=popups[i];p.age+=dt;if(p.age>p.max)popups.splice(i,1)}
  if(screenMode==='fly'){
    if(!track.length||track[track.length-1].x<run.x-4)track.push({x:run.x,y:run.y});
    while(track.length&&track[0].x<run.x-570)track.shift();
  }
}
function drawFx(){
  for(let p of particles){
    let a=1-p.age/p.max,x=px+(p.x-run.x)*sx,y=coursePixel(p.y);
    const color=p.kind==='hurt'?'#ffa2a1':p.kind==='stamp'?'#fffbdb':p.kind==='ring'?'#bdffff':'#ffeb72';
    twinkle(x,y,p.sz*u*(.21+a),color,a*1.5);
  }
  for(let p of popups){
    let a=p.age/p.max;let x=px+max(-58,(p.x-run.x)*.15)*sx,y=clamp(coursePixel(p.y)-(46+48*a)*u,coursePixel(88),coursePixel(644));
    if(port)x=max(x,w*.22);
    at(x,y,0,clamp(u,.73,1.72)*(.86+.21*sin(min(1,a*4)*Math.PI)));
    g.globalAlpha=clamp((1-a)*4.8);g.font='bold 21px sans-serif';g.textAlign='center';g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#113864cf';g.strokeText(p.txt,0,0);g.fillStyle=p.color;g.fillText(p.txt,0,0);g.restore();
  }
}
function trail(){
  let n=track.length;if(n<3)return;
  let fast=run.boost>0;
  g.save();g.lineCap='round';g.lineJoin='round';
  for(let i=-1;i<=1;i++){
    let gradient=g.createLinearGradient(px-390*sx,0,px,0);
    gradient.addColorStop(0,'#ffffdb00');gradient.addColorStop(1,fast?['#d0fffc','#fff9bc','#65ffed'][i+1]:i===0?'#fffdeabe':'#fffde675');
    g.beginPath();
    for(let j=0;j<n;j++){
      const o=track[j],d=run.x-o.x;
      g.lineTo(px-d*sx-4*u,coursePixel(o.y)+u*(12+i*(fast?14:7)+sin(d*.036-run.t*6)*i*(fast?8:3)));
    }
    line(gradient,(fast?i===0?12:4:i===0?3.5:1.45)*u);
  }
  g.restore();
}
function star(x,y,size,t){
  at(x,y,.17*sin(t),size);
  glow(0,0,2.4,'#ffe486',.58);
  g.lineJoin='round';
  let grad=g.createLinearGradient(0,-1,0,1);grad.addColorStop(0,'#ffffa0');grad.addColorStop(.43,'#ffcf37');grad.addColorStop(1,'#ff8814');
  g.beginPath();
  for(let i=0;i<10;i++){
    const a=i*TAU/10-Math.PI/2,r=i%2?.57:1;
    g.lineTo(r*cos(a),r*sin(a));
  }
  g.closePath();line('#9a530b88',.36);line('#fffcea',.25);fill(grad);
  path('M0 -.87 L0 -.04 L-.85 -.26 L-.31 -.34Z','#fff59e');
  twinkle(-.26,-.31,.21,'#fffefa');g.restore();
}
function ring(x,y,t,front){
  at(x,y);g.scale(min(u*1.55,(u+sy)*.5),sy);g.lineCap='round';
  const a=front?-Math.PI/2:Math.PI/2,b=a+Math.PI;
  if(!front){
    g.save();g.scale(1,1.72);glow(0,0,74,'#fffaa5',.48);g.restore();
    g.beginPath();g.ellipse(0,0,32,83,0,0,TAU);fill('#fff6a533');
    for(let k=0;k<3;k++){
      let f=fr(k/3+t*.77);g.globalAlpha=sin(f*Math.PI);
      g.beginPath();g.moveTo(-24+f*36,-15);g.lineTo(-10+f*36,0);g.lineTo(-24+f*36,15);line('#f39722',7);line('#fffedb',4);
    }g.globalAlpha=1;
  }
  g.beginPath();g.ellipse(0,0,33,83,0,a,b);
  line('#ffd74841',23);line('#fff1889e',15);line('#b3661c',9.5);line('#ffbf2c',7);line('#fffed2',3.8);
  g.beginPath();g.ellipse(0,0,39,92,0,a,b);g.setLineDash([5,13]);g.lineDashOffset=t*-30;line('#fffbd7',2);g.setLineDash([]);
  if(front){
    for(let k of [-1,1]){
      at(0,82*k,0);path('M0 -15L11 0 0 15 -11 0Z','#ffc338','#fff5c7',2.5);twinkle(0,0,9);g.restore();
    }
    for(let i=0;i<6;i++){let f=fr(t*.46+i/6),a=f*TAU;twinkle(38*cos(a),88*sin(a),2+sin(t*4+i)*2.4+4,'#fffdef')}
  }
  g.restore();
}
function stamp(o,x,y,t){
  at(x,y+.004*h*sin(t*3),.18*sin(t*2)-.09,u);
  glow(0,0,79,'#ffee8c',.96);glow(0,0,48,'#fff',.82);
  for(let i=0;i<5;i++){let a=t*2+i*TAU/5;twinkle(41*cos(a),47*sin(a),7+3*sin(a*3),'#fffec2')}
  g.shadowColor='#703421aa';g.shadowBlur=8;g.shadowOffsetY=3;
  draw(seals[level*3+o.index],0,0,port?62:53,port?74.4:63.6);g.restore();
}
function drawCourse(t,front=false){
 for(let k=run.head;k<run.items.length;k++){
  let o=run.items[k],dx=o.x-run.x,x=px+dx*sx,y=coursePixel(o.y);
  if(x>w+160*u)break;
  if(o.hit||x<-150*u)continue;
  if(o.type==='ring'){ring(x,y,t,front);continue}
  if(front)continue;
  if(o.type==='star'){
    let reach=run.boost?216:96;
    let f=smooth(1-Math.hypot(dx,o.y-run.y)/reach);
    x=lerp(x,px,f*.82);y=lerp(y,coursePixel(run.y),f*.82);
    star(x,y+2.6*u*sin(t*3.5+o.x*.009),(o.side?12:14.5)*u*(1+.08*sin(t*4+o.x)),t*2+o.x*.007);
  }else if(o.type==='stamp'){
    stamp(o,x,y,t);
  }else{
    y=coursePixel(stormY(o,run.t));
    at(x,y,.07*sin(t*1.84+o.phase));
    let size=o.r*2.52*u;
    if(run.boost>0&&dx<350)glow(0,0,size*.66,'#84faff',.66);
    draw(art.storm,0,size*.042,size,size*2/3);g.restore();
  }
 }
}
function drawFlight(){
  const ready=screenMode==='ready',ending=screenMode==='arriving';
  let t=clock,finish=ending?smooth(outT/2.05):0,d=run.x+(ending?outT*58:0);
  sky(level,t,d,false,lerp(run.y,360,finish));
  if(level!==2){
    let f=fr(t*.059+.165);
    birds(w*(1.3-f*1.8),h*(.28+.082*sin(t*.52)),17*u,6,t,.73,true);
  }
  const near=smooth(1-(run.end-run.x)/1500);
  if(near>0){
    const factor=lerp(.17,.98,finish);
    const ww=factor*min(w*.561,h*.95),wx=lerp(w*(1.2-near*.33),.67*w,finish),wy=lerp(h*.39,h*.456,finish);
    const lamp=level===2?(outT>1.96&&outT<3.94?pow(max(0,cos((outT-2.25)*TAU/.68)),3):0):.34;
    g.save();g.globalAlpha=clamp(near*.65+finish);
    whale(wx,wy+u*7*sin(t),ww,t,.016*sin(t),ending?lamp:0);g.restore();
  }
  foreground(level,t,d);
  if(bump>0&&!reduced){g.save();g.translate(bump*sin(t*97)*6*u,bump*cos(t*81)*8*u)}
  if(!ending){trail();drawCourse(t)}
  const x=lerp(px,port?.245*w:.265*w,finish),y=lerp(coursePixel(run.y),h*.58,finish)+(ready||ending?sin(t*2.15)*6*u:0);
  const ww=lerp(ready?113*u:99*u,min(h*.28,w*.24),finish);
  if(run.boost>0&&!ending){
    g.save();g.globalCompositeOperation='lighter';
    glow(x,y,109*u,'#82f3d8',.52);
    for(let i=0;i<(lightMode?9:17);i++){
      let f=fr(t*.85+pr(i+14)),xx=fr(pr(i)-t*1.37)*w,yy=h*pr(4*i);
      g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+clamp(f*90,18,92)*u,yy);line('#ffface7c',1.5*u*sin(Math.PI*f));
    }
    g.restore();
    g.beginPath();g.arc(x,y,58*u,0,TAU);line('#fffaba69',6*u);line('#fffde7',1.6*u);
    g.beginPath();g.arc(x,y,62*u,-Math.PI/2,-Math.PI/2+TAU*(run.boost/1.95));line('#ffcb45',4*u);
  }
  if(ready||ending)slipstream(x,y,ww,-.045,t);
  courier(x,y,lerp(ww,ww*1.14,(screenMode==='fly'?1-smooth(run.t*3.5):0)),lerp(run.roll,-.074,finish),t,run.boost>0&&!ending,ending?0:run.grace);
  if(!ending){drawCourse(t,true);drawFx()}
  if(bump>0&&!reduced)g.restore();
  if(flash>0&&!reduced){
    let v=g.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)*.52);
    v.addColorStop(0,'#ff896100');v.addColorStop(1,'#ed254cb3');
    g.globalAlpha=flash;g.fillStyle=v;g.fillRect(0,0,w,h);g.globalAlpha=1;
  }
  if(ending&&outT>1.17){
    let a=clamp((outT-1.18)/1.5),destX=w*.67-min(w*.561,h*.95)*.13,destY=h*.456-min(w*.561,h*.95)*.237;
    const loc=f=>[lerp(x,destX,f),lerp(y,destY,f)-sin(Math.PI*f)*.16*h];
    let [ex,ey]=loc(a);
    if(a<1){
      g.beginPath();for(let j=0;j<=40;j++)g.lineTo(...loc(a*j/40));
      g.setLineDash([4*u,9*u]);line('#fffbe1',2*u);g.setLineDash([]);
      at(ex,ey,-.18+sin(a*7)*.33,u*(.45+sin(Math.PI*a)*.85));glow(0,0,74,'#ffffbb',.8);
      path('M-27 -17h54v34h-54Z','#fffae1','#cc821b',2);path('M-27 -17L0 4 27 -17',null,'#cc821b',2);g.beginPath();g.arc(0,3,5,0,TAU);fill('#dd3e2c');g.restore();
    }else{
      let f=clamp((outT-2.68)/1.23);glow(ex,ey,124*u,'#ffdd8d',1-f);
      for(let i=0;i<30;i++){let a=i*2.4,d=f*(70+pr(i)*120)*u;twinkle(ex+d*cos(a),ey+d*sin(a)+f*f*36*u,12*(1-f)*u,'#fffcb3')}
    }
  }
}
