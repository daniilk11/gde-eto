// Офлайн-режим: всё, что уже открыто, работает без интернета. После правок увеличь номер версии.
const V='gde-eto-2',CORE=['./','index.html','art.js','globe.js','history.js','game.js','countries.json','places.json','flags.json','maps/paper.jpg','lib/d3-array.min.js','lib/d3-geo.min.js','lib/topojson-client.min.js','fonts/shantell-sans-cyrillic-800-normal.woff2','fonts/shantell-sans-latin-800-normal.woff2','fonts/golos-text-cyrillic-400-normal.woff2','fonts/golos-text-cyrillic-600-normal.woff2','fonts/golos-text-latin-400-normal.woff2','fonts/golos-text-latin-600-normal.woff2','icons/icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// код берём из сети, чтобы обновления приходили сразу; карты и шрифты из кеша
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const put=n=>{if(n.ok){const c=n.clone();caches.open(V).then(k=>k.put(e.request,c))}return n},old=()=>caches.match(e.request,{ignoreSearch:true});
 e.respondWith(e.request.mode==='navigate'||/\.(js|html)$/.test(u.pathname)?fetch(e.request,{cache:'no-cache'}).then(put).catch(()=>old().then(r=>r||caches.match('./'))):old().then(r=>r||fetch(e.request).then(put)))});
