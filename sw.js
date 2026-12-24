// Mein Touran: zuerst die frische Fassung aus dem Netz, ohne Netz die zuletzt gespeicherte.
const LAGER="touran-1";
const DATEIEN=["./","index.html","teile.js","foto.js","kompass-start.js","kompass-farben.js","manifest.webmanifest","ganz.jpg","heck.jpg","motor.jpg","cockpit.jpg","offen.jpg","zerlegt.jpg"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(LAGER).then(c=>Promise.all(DATEIEN.map(d=>c.add(d).catch(()=>{})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(n=>Promise.all(n.filter(x=>x!==LAGER).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r,{cache:"no-cache"}).then(a=>{if(a.ok){const k=a.clone();caches.open(LAGER).then(c=>c.put(r,k))}return a}).catch(()=>caches.match(r,{ignoreSearch:true})))});
