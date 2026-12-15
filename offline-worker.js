'use strict';
const tag='sky-post-v2-'+ 'a9e6eebedfd4fc';
const manifest=["index.html","mobile/index.html","desktop/index.html","style.css","game.webmanifest","core.js","course.js","paint.js","music.js","paper.js","flight.js","art/cat.webp","art/logo.svg","art/mist.webp","art/night.webp","art/phone.svg","art/seal0.svg","art/seal1.svg","art/seal2.svg","art/seal3.svg","art/seal4.svg","art/seal5.svg","art/seal6.svg","art/seal7.svg","art/seal8.svg","art/sky.webp","art/storm.webp","art/sunset.webp","art/whale.webp","app/apple-touch-icon.png","app/icon-192.png","app/icon-512.png"];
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
});
