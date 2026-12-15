'use strict';
const $=id=>document.getElementById(id), C=$('sky'), g=C.getContext('2d',{alpha:false});
const TAU=Math.PI*2,{sin,cos,min,max,abs,round,sqrt,pow}=Math;
const clamp=(v,a=0,b=1)=>min(b,max(a,v)), lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>(t=clamp(t),t*t*(3-2*t));
const fr=t=>t-Math.floor(t), pr=i=>fr(sin(71.912*i+33.51)*47431.5453);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const edition=document.documentElement.dataset.edition;
const mobile=edition==='mobile'||(edition==='auto'&&(matchMedia('(pointer: coarse)').matches||innerWidth<=640||navigator.maxTouchPoints>0&&Math.min(screen.width,screen.height)<=900));
document.documentElement.classList.add(mobile?'mobile':'desktop');
const mobileURL='https://mckenzieaaa.github.io/Sky-post/mobile/';
const icons={
  phone:'<rect x="5.8" y="2.25" width="12.4" height="19.5" rx="2.45"/><path d="M10 5h4m-2 13.7h.01" stroke-width="2.3"/>',
  lift:'<path d="m5 12 7-7 7 7m-14 7 7-7 7 7" stroke-width="2.7"/>',
  mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 2v9M5 11h14"/><path d="M11 4a5.5 5.5 0 0 0-4.5 5.5H11Z" fill="currentColor" stroke="none"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4v13h1"/>',
  plane:'<path d="M2 10.6 22 3 15.7 21l-5.1-6.2-3 3.6-.1-5.5L2 10.6Z" fill="currentColor" stroke="none"/><path d="m7.5 12.9 11-7.2-8.2 9.2-.2 2.8-2-.5Z" fill="#bd452e" stroke="none"/><path d="m3 15-2 2m5 1-3 3" stroke-width="1.5"/>',
  book:'<path d="M12 6c-2.9-2-5.8-2.6-10-1.6V19c3.7-.8 6.9-.3 10 1.6 3-1.9 6.3-2.4 10-1.6V4.4C18 3.5 15 4 12 6Zm0 0v14.3"/><path d="M5 8.5c1-.2 2.5.1 4 .7M5 12c1-.2 2.5.1 4 .7" stroke-width="1.55"/><path d="M16 3.4v9l1.9-1.7 1.9 1.6V3Z" fill="#e9563f" stroke="none"/>',
  volume:'<path d="M3 9h4l5-4.2v14.4L7 15H3Z" fill="currentColor"/><path d="M15.8 8.1a5.6 5.6 0 0 1 0 7.8m3-10.8a10 10 0 0 1 0 13.8"/>',
  mute:'<path d="M2 9h4l5-4.2v14.4L6 15H2Z" fill="currentColor"/><path d="m16 9 6 6m-6 0 6-6"/>',
  expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" stroke-width="2.4"/>',
  shrink:'<path d="M9 4v5H4m11-5v5h5m0 6h-5v5m-6 0v-5H4" stroke-width="2.4"/>',
  question:'<path d="M7.8 8.2C8 3 16.7 3.1 16.5 8c0 3.1-4.3 3.3-4.3 6.4" stroke-width="2.8"/><circle cx="12.2" cy="19" r="1.6" fill="currentColor" stroke="none"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4.4"/>',
  close:'<path d="M6 6l12 12m0-12L6 18" stroke-width="2.6"/>',
  replay:'<path d="M3 5v6h6"/><path d="M3.4 11a8.8 8.8 0 1 1 1.3 6"/>',
  home:'<path d="m2 11 10-8 10 8m-17-2v11h5v-6h4v6h5V9"/>',
  heart:'<path d="M12 21C9 18.8 1.8 14 1.8 8.3a5.5 5.5 0 0 1 10.2-3 5.5 5.5 0 0 1 10.2 3C22.2 14 15 19 12 21Z" fill="currentColor" stroke="#fff9e1" stroke-width="1.5"/><path d="M5 9Q5 6.5 7 6.3" stroke="#fff6d1" stroke-width="1.5"/>',
  star:'<path d="m12 1.7 3.2 6.6 7.3 1-5.3 5.1 1.3 7.3-6.5-3.5-6.5 3.5 1.3-7.3-5.3-5.1 7.3-1Z" stroke="#fff6c7" stroke-width="1.8" fill="#ffbd26"/>',
  tower:'<path d="M7 22 9 9h6l2 13M6 22h12M7 9h10M9 9V5h6v4M7 5l5-4 5 4" fill="#ffefdb" stroke-width="1.6"/><path d="m9.5 14 5-2M9 19l6-2" stroke="#d94e43" stroke-width="2.5"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
  mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  stamp:'<path d="M3 2h3a2 2 0 0 0 3 0h6a2 2 0 0 0 3 0h3v4a2 2 0 0 0 0 3v6a2 2 0 0 0 0 3v4h-3a2 2 0 0 0-3 0H9a2 2 0 0 0-3 0H3v-4a2 2 0 0 0 0-3V9a2 2 0 0 0 0-3Z" stroke-width="1.5" fill="currentColor"/><path d="m12 7 1.5 3.5L17 12l-3.5 1.5L12 17l-1.5-3.5L7 12l3.5-1.5Z" stroke="none" fill="#fffbe6"/>',
  hand:'<path d="M8.5 12.6v-8a2 2 0 1 1 4 0v6m0-2q3-1 3 2v.7q3-1.3 3 1v.2q2-.5 2 2.2c0 4-1 7.3-6.2 7.3-3.6 0-5.1-1.2-7.5-4.1l-3.4-4.3c-1-1.6 1.2-3.4 2.8-1.9l2.3 1.9Z" stroke-width="1.8"/>',
  check:'<path d="m4 13 5 5L20 6" stroke-width="3"/>'
};
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'}
function ico(name){return '<i>'+icon(name)+'</i>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const stages=[
  {title:'晴风群岛',short:'晴风',sky:'sky',color:'#1777ad',names:['第一阵风','白帆远行','浮岛来信'],letter:'小满，你那封画着家的信，我收到啦。鲸鱼记不住门牌号，我就把你画的那扇黄窗，贴在了舵盘旁边。'},
  {title:'晚霞风谷',short:'晚霞',sky:'sunset',color:'#c95648',names:['余晖','风车小镇','暮色飞鸟'],letter:'今天的信封怎么鼓鼓的？一拆开，掉出来一只小风铃。挂到船头一响，鲸鱼就掉了个头。原来，它还记得咱们家门口的声音。'},
  {title:'月眠海湾',short:'月眠',sky:'night',color:'#4d539c',names:['新月','守夜灯塔','鲸之歌'],letter:'小满，快到窗边来。看见月亮底下那颗星星了吗？一下，两下，三下。是爸爸在给你打灯。开门吧，我们到家了。'}
];
const asset=path=>globalThis.skyPostAssets?.[path]||path;
const art={};
const loads=['cat','whale','sky','mist','sunset','night','storm'].map(k=>{
  let im=art[k]=new Image();im.src=asset('art/'+k+'.webp');return im.decode().catch(()=>{});
});
let lightMode=false,paintAgain=3,laneOffset=0;
const coursePixel=y=>laneOffset+sy*y;
let w,h,dpr,sx,sy,u,port,px,menuT=0,clock=0,parX=0,parY=0,aimX=0,aimY=0;
let screenMode='menu',level=0,run=null,page='',transition=false,outT=0;
function resize(){
  w=max(1,C.clientWidth);h=max(1,C.clientHeight);port=w/h<=.9;
  const edges=getComputedStyle($('insets'));
  const topInset=parseFloat(edges.paddingTop)||0,bottomInset=parseFloat(edges.paddingBottom)||0;
  paintAgain=3;dpr=min(lightMode?1.3:mobile?1.9:2.15,devicePixelRatio||1,sqrt((lightMode?1900000:mobile?2600000:4050000)/(w*h)));
  C.width=round(w*dpr);C.height=round(h*dpr);
  g.setTransform(C.width/w,0,0,C.height/h,0,0);
  sx=min(h/720,w/1010);sy=h/720;laneOffset=0;
  if(mobile&&port){
    // Map the same course between the flight instruments and the thumb area.
    const start=max(topInset+102,min(123,h*.14));
    const end=h-bottomInset-clamp(h*.145,90,150);
    sy=max(.3,(end-start)/596);laneOffset=start-90*sy;
    sx=w/954;
  }else if(mobile&&h<570){
    const top=max(49,topInset+36);
    const bottom=h-max(16,bottomInset);
    sy=max(.24,(bottom-top)/612);laneOffset=top-86*sy;
  }
  u=min(sy,w/(mobile?593:672));
  px=port?.206*w:max(w*.21,min(.235*w,300*u));
}
resize();addEventListener('resize',resize);
if(mobile&&window.visualViewport)visualViewport.addEventListener('resize',resize);

const storage='sky-post-save-1';
let save={stamps:[0,0,0],scores:[0,0,0],open:0,sound:true};
try{let f=JSON.parse(localStorage.getItem(storage));if(f?.scores?.length===3&&f?.stamps?.length===3)Object.assign(save,f)}catch{}
function persist(){try{localStorage.setItem(storage,JSON.stringify(save))}catch{}}
function hasStamp(i,n){return (save.stamps[i]&(1<<n))!==0}
function count(bits){return (bits&1)+((bits>>1)&1)+((bits>>2)&1)}
function totalStamps(){return save.stamps.reduce((s,b)=>s+count(b),0)}
const requests=['爸爸，我把家的样子画给你看。','爸爸，信封里的风铃，你听见了吗？','爸爸，今晚我会留一盏灯。'];
function positionText(n){return ['第一封信','第二封信','第三封信'][n]}
const seals=Array.from({length:9},(_,i)=>{const im=new Image();im.src=asset('art/seal'+i+'.svg');return im});
