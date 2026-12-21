// 오프라인용 캐시: 새 버전이 있으면 네트워크 우선, 없으면 저장본으로 실행
const C='keep-cushion3-v1.25'; // 보관본: 다른 버전의 저장본은 지우지 않음
const FILES=['./','index.html','engine.js','modes/game.js','systems/five-and-half.js','systems/plus.js','systems/plus-two.js','systems/no-english.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('keep-cushion3-v1.25')&&k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
