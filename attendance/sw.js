/* الشبكة أولاً ليصل التحديث فوراً، والنسخة المحفوظة عند انقطاع الإنترنت (مع مكتبة Firebase) */
const C='saif-att-7',CORE=['./','app.js','store.js','eagle.js','eagle.svg','tahakom.png','fonts/plex-400-0.woff2','fonts/plex-500-0.woff2','fonts/plex-600-0.woff2','fonts/plex-700-0.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('saif-att-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),lib=u.host==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/');if(e.request.method!=='GET'||!(lib||u.origin===location.origin))return;
 const net=()=>fetch(e.request).then(r=>{if(r.ok){const x=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,x)))}return r}),hit=()=>caches.match(e.request,{ignoreSearch:!lib,cacheName:C});
 e.respondWith(lib?hit().then(r=>r||net()):net().catch(()=>hit().then(r=>r||Response.error())))});
