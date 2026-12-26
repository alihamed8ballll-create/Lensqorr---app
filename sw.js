/* الشبكة أولاً ليصل التحديث فوراً، والنسخة المحفوظة عند انقطاع الإنترنت */
const C='saif-1';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&!x.startsWith('saif-att-')).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
/* إشعارات الجوال: تصل من server/Code.gs حتى والتطبيق مغلق */
self.addEventListener('push',e=>{let d={};try{d=e.data.json().data||{}}catch(x){}
 e.waitUntil(self.registration.showNotification(d.title||'خدمات سيف',{body:d.body||'لديك تنبيه جديد',icon:'icon-192.png',badge:'icon-192.png',dir:'rtl',lang:'ar',vibrate:[80,60,80],data:{go:d.go==='sup'?'sup':'req'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const go=(e.notification.data||{}).go||'req';
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l[0];if(c){c.postMessage({go});return c.focus()}return clients.openWindow('./#'+go)}))});
