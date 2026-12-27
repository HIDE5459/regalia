// オフラインでも遊べるように保存。つながる時は常に最新を取りに行く
const N='regalia-1',F=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png','js/core.js','js/audio.js','js/hero.js','js/art.js','js/monsters.js','js/data.js','js/maps.js','js/field.js','js/battle.js','js/menu.js','js/touch.js','js/main.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('regalia-')&&n!==N).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const put=async(q,r)=>{if(r.ok||r.type==='opaque'){const c=await caches.open(N);await c.put(q,r.clone());}return r;};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.host)){e.respondWith(caches.match(q).then(r=>r||fetch(q).then(r=>put(q,r))));return;}
  if(u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{const old=await caches.match(q,{ignoreSearch:true}),net=fetch(q,{cache:'no-cache'}).then(r=>put(q,r));if(!old)return net;const good=net.then(r=>r.ok?r:old,()=>old);return Promise.race([good,new Promise(r=>setTimeout(()=>r(old),2500))]);})());});
