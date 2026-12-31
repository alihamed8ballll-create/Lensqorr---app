/* الصفحات والبرامج: الشبكة أولاً ليصل التحديث فوراً، وإذا تأخرت 6 ثوانٍ تُفتح النسخة المحفوظة ويكمل التحديث في الخلفية.
   الصور والخطوط ومكتبة الخريطة: من المحفوظ أولاً. عند تغيير ملف في media أو leaflet غيّر رقم C ليصل الجديد،
   وفي assets ضع الملف الجديد باسم جديد (الاسم فيه بصمة المحتوى). */
const C='saif-2',CORE=['media/hero.jpg','leaflet/leaflet.js','leaflet/leaflet.css'],FIX=/\/(media|leaflet|assets)\//,WAIT=6000;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&!x.startsWith('saif-att-')).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||e.request.headers.has('range')||u.pathname.endsWith('.mp4'))return;
 const net=fetchSave(e),hit=()=>caches.match(e.request,{ignoreSearch:true});
 if(FIX.test(u.pathname)){e.respondWith(hit().then(h=>h||net()));return}
 e.respondWith((async()=>{const n=net(),h=await hit();if(!h)return n;let t;const slow=new Promise(r=>{t=setTimeout(()=>r(h),WAIT)});try{return await Promise.race([n,slow])}catch(x){return h}finally{clearTimeout(t)}})())});
function fetchSave(e){return ()=>{const p=fetch(e.request).then(r=>{if(r.status===200){const c=r.clone();e.waitUntil(caches.open(C).then(k=>k.put(e.request,c)).catch(()=>{}))}return r});e.waitUntil(p.catch(()=>{}));return p}}
/* إشعارات الجوال: تصل من server/Code.gs حتى والتطبيق مغلق */
self.addEventListener('push',e=>{let d={};try{d=e.data.json().data||{}}catch(x){}
 e.waitUntil(self.registration.showNotification(d.title||'خدمات سيف',{body:d.body||'لديك تنبيه جديد',icon:'icon-192.png',badge:'icon-192.png',dir:'rtl',lang:'ar',vibrate:[80,60,80],data:{go:d.go==='sup'?'sup':'req'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const go=(e.notification.data||{}).go||'req';
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l[0];if(c){c.postMessage({go});return c.focus()}return clients.openWindow('./#'+go)}))});
