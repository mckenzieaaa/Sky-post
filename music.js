'use strict';
// One clock schedules the accompaniment; the collected stars supply a second voice.
const sound=(()=>{
 let ctx,out,bus,tap,noise,airTone,air,step=0,next=0,theme=0,lastChime=0,running=false;
 const hz=n=>440*2**((n-69)/12);
 const parts=[
  [[50,57,62,66,69],[45,52,61,64,69],[47,54,59,62,66],[43,50,59,62,67],[50,57,62,66,69],[45,52,61,64,69],[43,50,59,62,67],[45,52,57,64,69]],
  [[47,54,59,62,66],[43,50,59,62,66],[50,57,62,66,69],[45,52,57,61,64],[47,54,59,62,66],[42,49,57,61,66],[43,50,59,62,67],[45,52,59,64,69]],
  [[43,50,54,59,62],[45,52,57,61,64],[42,49,54,57,61],[47,54,59,62,66],[40,47,55,59,64],[45,52,57,61,64],[50,57,62,66,69],[50,57,61,64,69]]
 ];
 const melody=[
  [78,0,76,74,0,69,73,0,76,0,81,0,78,0,74,73,71,0,69,0,74,0,71,0,69,0,66,0,69,73,76,0,78,0,81,0,85,83,81,0,76,0,73,0,76,0,71,69,71,0,74,0,78,76,74,0,76,0,73,0,69,0,0,0],
  [71,0,74,0,78,0,81,78,79,0,78,0,74,0,71,0,69,0,74,78,81,0,83,0,76,0,73,0,69,0,0,0,71,0,74,0,78,0,86,0,85,0,81,0,78,0,76,0,74,0,71,0,67,0,71,0,69,0,73,0,76,0,0,0],
  [83,0,0,81,79,0,74,0,76,0,0,0,73,0,69,0,73,0,74,0,78,0,76,0,74,0,0,71,0,0,0,0,67,0,71,0,74,0,79,0,76,0,73,0,69,0,73,0,74,0,78,0,81,0,78,0,76,0,0,0,74,0,0,0]
 ];
 function unlock(){
   if(!save.sound)return;
   try{
    if(!ctx){
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      ctx=new AC();let compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-18;compressor.ratio.value=5;compressor.connect(ctx.destination);
      out=ctx.createGain();out.gain.value=.66;out.connect(compressor);
      tap=ctx.createDelay(1);tap.delayTime.value=.286;
      let feed=ctx.createGain();feed.gain.value=.17;tap.connect(feed);feed.connect(out);feed.connect(tap);
      bus=ctx.createGain();bus.gain.value=.68;bus.connect(out);bus.connect(tap);
      noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
      const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      const src=ctx.createBufferSource();src.buffer=noise;src.loop=true;airTone=ctx.createBiquadFilter();airTone.type='bandpass';airTone.frequency.value=690;airTone.Q.value=.66;air=ctx.createGain();air.gain.value=0;
      src.connect(airTone);airTone.connect(air);air.connect(out);src.start();
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   }catch{}
 }
 function tone(f,time,span,vol,type='sine',to=0,attack=.012,channel=bus){
   if(!ctx||!save.sound)return;
   let a=ctx.createOscillator(),v=ctx.createGain();
   a.type=type;a.frequency.setValueAtTime(f,time);
   if(to)a.frequency.exponentialRampToValueAtTime(to,time+span*.84);
   v.gain.setValueAtTime(.00001,time);v.gain.exponentialRampToValueAtTime(vol,time+attack);
   v.gain.exponentialRampToValueAtTime(.00001,time+span);
   a.connect(v);v.connect(channel);a.start(time);a.stop(time+span+.01);
 }
 function note(n,t,len,v,attack=.012){
   let f=hz(n);tone(f,t,len,v,'sine',0,attack);tone(f*2.001,t,len*.64,v*.21,'sine',0,attack*.7);
   tone(f*3.003,t,len*.33,v*.072,'sine',0,attack*.8);
 }
 function swish(f,end,len,volume){
  if(!ctx||!save.sound)return;
  const t=ctx.currentTime,src=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),v=ctx.createGain();src.buffer=noise;
  bp.type='bandpass';bp.Q.value=.92;bp.frequency.setValueAtTime(f,t);bp.frequency.exponentialRampToValueAtTime(end,t+len);
  v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(volume,t+len*.16);v.gain.exponentialRampToValueAtTime(.00001,t+len);
  src.connect(bp);bp.connect(v);v.connect(out);src.start(t);src.stop(t+len);
 }
 function tick(){
  if(!running||!ctx||!save.sound||document.hidden)return;
  const now=ctx.currentTime;if(next<now-.15)next=now+.02;
  while(next<now+.13){
    const t=next,i=step%8,ch=parts[theme][Math.floor(step/8)%8],m=melody[theme][step%64];
    if(i===0){note(ch[0]-12,t,2.8,.138,.04);note(ch[2],t,2.45,.055,.21);note(ch[3],t,2.4,.045,.22)}
    if(i===4)note(ch[1]-12,t,1.45,.078,.04);
    const pattern=theme===0?[0,1,2,4,3,1,2,3]:theme===1?[0,1,2,1,3,2,4,1]:[0,2,4,3,1,2,3,4];
    if(i!==0&&!(theme===2&&i%4===3))note(ch[pattern[i]],t,1.22,.047,.018);
    if(m){note(m,t,1.89,.057,.066);tone(hz(m)*.998,t+.018,1.54,.018,'triangle',0,.09)}
    step++;next+=[.244,.222,.27][theme];
  }
 }
 setInterval(tick,65);
 function play(l,reset=true){
  theme=l;running=true;if(reset)step=0;
  if(ctx){next=ctx.currentTime+.06;bus.gain.setTargetAtTime(.68,ctx.currentTime,.1)}
  tick();
 }
 function stop(){
  running=false;if(ctx){bus.gain.setTargetAtTime(.4,ctx.currentTime,.32);air.gain.setTargetAtTime(.0001,ctx.currentTime,.16)}
 }
 function wind(up,boost){
   if(!ctx||!save.sound||!running)return;
   const t=ctx.currentTime;
   air.gain.setTargetAtTime(boost?.047:up?.024:.014,t,.16);
   airTone.frequency.setTargetAtTime(boost?1240:up?790:510,t,.23);
 }
 function fx(event,n=0){
   if(!ctx||!save.sound)return;
   const t=ctx.currentTime;
   function arpeggio(notes,gap=.08,vol=.14,len=1.1){notes.forEach((p,i)=>note(p,t+i*gap,len,vol))}
   switch(event){
    case 'click':tone(510,t,.147,.105,'sine',820);break;
    case 'start':arpeggio([62,69,74,78],.064,.145);swish(530,2020,.75,.079);break;
    case 'star':
      if(t-lastChime<.082)break;lastChime=t;
      note([74,76,78,81,83,86,88,90][(n-1)%8],t,.53,.085);break;
    case 'stamp':arpeggio([78,83,86,90,95],.063,.133);break;
    case 'ring':swish(480,2560,.87,.15);arpeggio([62,69,74,78,81],.054,.115);break;
    case 'burst':tone(276,t,.34,.11,'sine',990);swish(220,1470,.36,.085);break;
    case 'hurt':tone(194,t,.57,.208,'triangle',46);swish(1230,80,.79,.28);break;
    case 'fail':arpeggio([69,66,62,57],.17,.14,1.43);break;
    case 'whale':tone(145,t,2.95,.22,'sine',345,.52);tone(213,t+.33,2.58,.105,'sine',520,.6);break;
    case 'letter':arpeggio([62,66,69,74,78,81,86],.114,.15,2.3);break;
    case 'land':arpeggio([81,78,74],.14,.14,2.1);break;
   }
 }
 function volume(){if(ctx){out.gain.setTargetAtTime(save.sound&&!document.hidden?.66:0,ctx.currentTime,.04)}}
 return {unlock,play,stop,wind,fx,volume};
})();
