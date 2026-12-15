const assert=require('node:assert/strict');
const {readFileSync,readdirSync}=require('node:fs');
const root=require('node:fs').existsSync(__dirname+'/dist/index.html')?__dirname+'/dist':__dirname;
process.chdir(root);
const {Flight,BEAT,courseY}=require(root+'/course.js');
const {Script}=require('node:vm');
for (const file of readdirSync('.').filter(f=>f.endsWith('.js'))) {
  new Script(readFileSync(''+file,'utf8'),{filename:file});
}
for (const lvl of [0,1,2]){
  const run=new Flight(lvl);
  const stamps=run.items.filter(o=>o.type==='stamp');
  assert.equal(stamps.length,3);
  while(!run.done&&run.t<100){
    const x=run.x+.15*run.speed;
    let target=courseY(lvl,x/BEAT);
    for(const stamp of stamps){
      const d=Math.abs(stamp.x-x);
      if(d<320)target+=(stamp.y-target)*Math.cos(d/320*Math.PI*.5);
    }
    run.step(1/120,run.y+run.v*.13>target);
  }
  assert.equal(run.done,'sent');
  assert.equal(run.stamps,7);
  assert.equal(run.hp,3);
  assert.equal(run.rings,run.data.rings.length);
  assert.equal(run.events.filter(e=>e.type==='hurt').length,0);
  assert.equal(run.score,run.events.reduce((s,e)=>s+e.points,0)+300);
  const prev=run.score;
  run.step(1/120,false);
  assert.equal(prev,run.score);
  console.log('Delivery',lvl+1,'passed in',run.t.toFixed(2),'s with all stamps and rings, score',run.score);
  for(const pressed of [false,true]){
    const still=new Flight(lvl);
    while(!still.done&&still.t<90)still.step(1/120,pressed);
    assert.equal(still.done,'lost');
    assert.equal(still.events.filter(e=>e.type==='hurt').length,3);
  }
}
const home=readFileSync('index.html','utf8'),offline=readFileSync('Sky-Post.html','utf8');
assert(!offline.includes('<script src=')&&!offline.includes('id="perf"'));
assert(!home.includes('id="perf"'));
const pack=JSON.parse(offline.match(/window.skyPostAssets=(\{[^\n]+?\});/)[1]);
for(const name of readdirSync('art')){
  const local=readFileSync('art/'+name);
  const embedded=Buffer.from(pack['art/'+name].split(',')[1],'base64');
  assert(local.equals(embedded));
}
assert.equal(Object.keys(pack).length,18);
console.log('Verified all embedded assets');
for(const edition of ['mobile','desktop']){
 const html=readFileSync(edition+'/index.html','utf8');
 assert(html.includes('data-edition="'+edition+'"')&&html.includes('<base href="../">'));
 assert(html.includes('id="touchpad"')&&html.includes('id="handoff"'));
 assert.equal(html.replace('<base href="../">\n','').replace('data-edition="'+edition+'"','data-edition="auto"').replace(/Sky Post [手电][机脑]版/,'Sky Post'),home);
}
const worker=readFileSync('offline-worker.js','utf8');
const listing=JSON.parse(worker.match(/const manifest=(.*);/)[1]);
for(const file of listing)assert(readFileSync(file).length);
assert(!listing.some(x=>x.includes('..')||x.startsWith('/')));
assert(readFileSync('art/phone.svg','utf8').includes('https://mckenzieaaa.github.io/Sky-post/mobile/'));
console.log('Verified both entry points and '+listing.length+' offline cache files.');
