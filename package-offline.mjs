import {readFileSync,writeFileSync,readdirSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const root=existsSync(join(here,'dist/index.html'))?join(here,'dist'):here;
const text=p=>readFileSync(join(root,p),'utf8');
const entry=text('index.html');
for (const [id,name] of [['mobile','手机版'],['desktop','电脑版']]) {
  mkdirSync(join(root,id),{recursive:true});
  const html=entry.replace('data-edition="auto"','data-edition="'+id+'"')
    .replace('<head>','<head>\n<base href="../">')
    .replace('<title>云海邮差 · Sky Post</title>','<title>云海邮差 · Sky Post '+name+'</title>');
  writeFileSync(join(root,id,'index.html'),html);
}
const packed={};
for (const name of readdirSync(join(root,'art'))){
  const path='art/'+name;
  packed[path]='data:image/'+(name.endsWith('svg')?'svg+xml':'webp')+';base64,'+readFileSync(join(root,path)).toString('base64');
}
const script='window.skyPostAssets='+JSON.stringify(packed)+';';
let html=entry.replaceAll(/\s*<link rel="(?:preload|icon|manifest|apple-touch-icon)"[^>]*>/g,'')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+text('style.css')+'</style>')
 .replace('<img id="logo" alt="云海邮差 · Sky Post" src="art/logo.svg">','<img id="logo" alt="云海邮差 · Sky Post">')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>\n'+(file==='core.js'?script+'\ndocument.getElementById("logo").src=skyPostAssets["art/logo.svg"];\n':'')+text(file)+'\n</script>');
if(/<script src=|id="perf"|<link rel=|src="art\//.test(html))throw Error('Offline check failed');
writeFileSync(join(root,'Sky-Post.html'),html);
const names=['index.html','mobile/index.html','desktop/index.html','style.css','game.webmanifest',
  ...Array.from(entry.matchAll(/<script src="([^"]+)"/g),m=>m[1]),...Object.keys(packed),...readdirSync(join(root,'app')).map(n=>'app/'+n)];
const hash=createHash('sha256');
for(const name of names)hash.update(name).update(readFileSync(join(root,name)));
const code=`'use strict';
const tag='sky-post-v2-'+ '${hash.digest('hex').slice(0,14)}';
const manifest=${JSON.stringify(names)};
const base=self.registration.scope;
const urls=manifest.map(name=>new URL(name,base).href);
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(tag).then(cache=>cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))));
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('sky-post-v2-')&&k!==tag)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(base))return;
 const url=new URL(event.request.url);
 url.search='';url.hash='';
 if(url.pathname.endsWith('/'))url.pathname+='index.html';
 if(!urls.includes(url.href))return;
 event.respondWith(caches.open(tag).then(c=>c.match(url.href)).then(r=>r||fetch(event.request)));
});\n`;
writeFileSync(join(root,'offline-worker.js'),code);
