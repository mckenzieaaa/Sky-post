'use strict';
// Coordinates are measured in paper-plane lengths, independent of display pixels.
// Beats mark the bends in the star trail. The half-beats are safe places for a second lane.
const BEAT=500;
const ROUTES=[
 {speed:286,
  heights:[367,295,334,438,314,236,333,401,359,220,233,382,512,435,298,355,478,510,343,220,284,425,485,342,261,383,303,366,366],
  rings:[2,5,10,13,18,21,25], stamps:[7,15,23]},
 {speed:319,
  heights:[367,252,307,457,550,386,214,295,412,435,266,209,401,532,359,244,330,493,435,281,377,530,402,227,303,507,482,315,234,402,541,432,280,366,366],
  rings:[2,5,10,14,16,21,24,27,31],stamps:[8,18,29]},
 {speed:346,
  heights:[367,257,372,539,392,240,311,490,424,278,196,357,523,408,234,330,527,457,279,218,380,532,361,210,329,506,395,271,354,538,436,245,301,484,514,328,207,302,476,366,366],
  rings:[2,5,9,12,15,18,23,26,29,33,37],stamps:[7,21,31]}
];
function courseY(level,b){
 const list=ROUTES[level].heights;
 let i=Math.floor(b),t=b-i;
 if(i<0)return list[0];
 if(i>=list.length-1)return list[list.length-1];
 let a=list[Math.max(i-1,0)],c=list[i],d=list[i+1],e=list[Math.min(i+2,list.length-1)];
 return c+.5*t*((d-a)+t*((2*a-5*c+4*d-e)+t*(3*(c-d)+e-a)));
}
function makeCourse(level){
 const a=ROUTES[level],end=a.heights.length-1,items=[];
 let add=(type,b,y,opt={})=>items.push({type,x:b*BEAT,y,...opt});
 for(let i=0;i<a.stamps.length;i++){
   let b=a.stamps[i],y=courseY(level,b),sign=y<=358?1:-1;
   let target=y+sign*(124+level*14);
   add('stamp',b,target,{index:i});
   for(let s of [-1,1])for(let j=1;j<=2;j++){
     const p=b+s*j*.215;
     add('star',p,(j===1?.84:.53)*(target-courseY(level,p))+courseY(level,p),{side:true});
   }
 }
 for(let b of a.rings)add('ring',b,courseY(level,b));
 for(let k=1;k<5*(end-1);k++){
   const b=k/5;
   if(a.rings.some(r=>Math.abs(b-r)<.3))continue;
   add('star',b,courseY(level,b));
 }
 function storm(b,y,r=69,motion=0,phase=b){
   let lo=Infinity,hi=-Infinity;
   for(let m=-2;m<=2;m++){let yc=courseY(level,b+.092*m);lo=Math.min(lo,yc);hi=Math.max(hi,yc)}
   const buffer=(r*.56+42+motion+(level===0?22:level===1?9:0));
   if(y>lo-buffer&&y<hi+buffer)return;
   if(items.some(o=>Math.abs(o.x-b*BEAT)<130&&((o.type==='stamp'&&Math.abs(o.y-y)<128+motion)||(o.type==='storm'&&Math.abs(o.y-y)<107+motion)||(o.side&&Math.abs(o.y-y)<78+motion))))return;
   add('storm',b,y,{r,motion,phase});
 }
 for(let i=3;i<end-1;i++){
    const y=a.heights[i],dir=y>363?-1:1;
    const b=i+((i%3)-1)*.052;
    const swing=level===0?5:level===1?14:24;
    if(!a.stamps.includes(i)){
      storm(b,y+dir*(level===0?181:155),i%5===3?83:70,swing,i*5.1);
      let q=y>363?142:623;
      if(i%3!==2||level>0)storm(b+.14,q,76,8,i*.9);
      if(i>5&&(i%3===1||level===2&&i%4!==2)){
        const other=y-dir*(level===0?177:level===1?152:135);
        if(other>121&&other<652)storm(b-.055,other,67,8,i*1.7);
      }
    }else{
      // A billow separates the stamp detour from the opposite edge.
      storm(i,y-dir*159,68,6);
    }
    if((level>0&&i%3!==1)||i%4===0||level===2){
      let mid=i+.48,cy=courseY(level,mid);
      let sign=(i%2===0?-1:1);
      let z=cy+sign*(level===2?162:202);
      if(z>118&&z<652)storm(mid,z,level===2?67:71,swing,2*i);
    }
    // Riders who take the wind ring may burst the clouds beside its exit.
    if(a.rings.includes(i)&&i!==end-2){
      let n=i+.54,cy=courseY(level,n);
      storm(n,cy+(cy>372?-147:147),72,6);
    }
 }
 return items.sort((p,q)=>p.x-q.x);
}
function stormY(o,t){return o.y+(o.motion||0)*Math.sin(t*1.85+o.phase)}
class Flight {
  constructor(level){
    this.level=level;this.data=ROUTES[level];this.end=(this.data.heights.length-1)*BEAT;
    this.items=makeCourse(level);this.events=[];this.x=0;this.t=0;
    this.y=367;this.v=0;this.roll=0;this.hp=3;this.grace=0;this.boost=0;
    this.pressing=false;this.combo=0;this.bestCombo=0;this.comboTime=0;this.rings=0;
    this.speed=this.data.speed;this.score=0;this.stamps=0;this.stars=0;this.done='';this.head=0;
  }
  emit(type,object={},points=0){this.events.push({type,object,points,combo:this.combo})}
  step(dt,up){
    if(this.done)return;
    this.t+=dt;
    this.boost=Math.max(0,this.boost-dt);this.grace=Math.max(0,this.grace-dt);
    this.comboTime-=dt;if(this.comboTime<=0)this.combo=0;
    let target=this.data.speed*(1+.08*this.x/this.end)*(this.boost>0?1.38:1);
    this.speed+=(target-this.speed)*(1-Math.exp(-6*dt));this.x+=this.speed*dt;
    // A small tuck on the first press shortens the turn without losing all inertia.
    if(up&&!this.pressing)this.v=Math.min(this.v*.72,62)-53;
    this.pressing=up;
    let targetV=up?-333:285;
    this.v+=(targetV-this.v)*(1-Math.exp(-(up?5.7:4.95)*dt));
    this.y+=this.v*dt;
    if(this.y<121){this.y=121;this.v=Math.max(0,this.v)}
    if(this.y>647){this.y=647;this.v=Math.min(0,this.v)}
    this.roll+=(this.v/850-this.roll)*(1-Math.exp(-10*dt));
    while(this.head<this.items.length&&this.items[this.head].x<this.x-320)this.head++;
    for(let k=this.head;k<this.items.length;k++){
      const o=this.items[k],dx=o.x-this.x;
      if(dx>165)break;
      if(o.hit||dx< -155)continue;
      let points=0;let dy=(o.type==='storm'?stormY(o,this.t):o.y)-this.y;
      switch(o.type){
        case 'star':{
          let span=this.boost?138:66;
          if((dx/(span*.98))**2+(dy/span)**2>1)continue;
          this.stars++;this.combo++;this.comboTime=1.32;
          this.bestCombo=Math.max(this.bestCombo,this.combo);
          points=10*Math.min(4,1+Math.floor((this.combo-1)/8));break;
        }
        case 'stamp':
          if((dx/58)**2+(dy/62)**2>1)continue;
          this.stamps|=1<<o.index;points=200;break;
        case 'ring':
          if(dx>12||dx< -17||Math.abs(dy)>84)continue;
          this.boost=1.95;this.rings++;points=100;
          if(this.rings%3===0&&this.hp<3){this.hp++;this.emit('heart',o)}break;
        case 'storm':
          if((dx/(o.r*.86+18))**2+(dy/(o.r*.5+15))**2>1)continue;
          if(this.boost>0){points=80;this.score+=points;this.emit('burst',o,points);o.hit=true;continue}
          if(this.grace>0)continue;
          this.hp--;this.combo=0;this.grace=2.05;
          this.emit('hurt',o);o.hit=true;
          if(!this.hp){this.done='lost';return}
          continue;
      }
      o.hit=true;this.score+=points;this.emit(o.type,o,points);
    }
    if(this.x>=this.end){
      this.score+=100*this.hp;this.done='sent';this.x=this.end;
    }
  }
}
if(typeof module!=='undefined')module.exports={Flight,makeCourse,courseY,BEAT,ROUTES};
