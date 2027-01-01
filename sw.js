const V='07ebfd2555',CORE='kn-core-'+V,BIG='kn-big-1';
const FILES=["index.html", "app.css", "app.js", "pwa.js", "manifest.webmanifest", "data/words.json", "data/kanji.json", "data/grammar-n5.json", "data/strokes-kana.json", "voice/index.json", "fonts/klee-400.woff2", "fonts/klee-600.woff2", "icons/192.png", "icons/180.png", "icons/512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CORE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kn-core-')&&n!==CORE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    if(e.request.mode==='navigate')return await caches.match('index.html',{cacheName:CORE})||fetch(e.request);
    const hit=await caches.match(e.request,{cacheName:CORE})||await caches.match(e.request,{cacheName:BIG});if(hit)return hit;
    const r=await fetch(e.request);if(r.status===200&&/\/(voice|data)\//.test(u.pathname)){const c=r.clone();e.waitUntil(caches.open(BIG).then(x=>x.put(e.request,c)).catch(()=>{}))}return r;
  })());
});
