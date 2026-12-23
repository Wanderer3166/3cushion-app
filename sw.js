// 오프라인용 캐시: 새 버전이 있으면 네트워크 우선, 없으면 저장본으로 실행
const C='cushion3-v1.71';
const FILES=['./','index.html','engine.js','modes/game.js','systems/fh-rules.js','systems/fh-ui.js','systems/fh-learn.js','systems/fh-line.js','systems/fh-tip.js','systems/fh-four.js','systems/fh-real.js','systems/dh.js','systems/plus.js','systems/plus-two.js','systems/no-english.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('cushion3-v')&&k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
