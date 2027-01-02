// 오프라인용 캐시: 새 버전이 있으면 네트워크 우선, 없으면 저장본으로 실행
const C='cushion3-v2.45';
const FILES=['./','index.html','engine.js','modes/game.js','modes/hand.js','modes/why.js','modes/table.js','modes/view.js','modes/about.js','modes/guide.js','modes/install.js','ui2.js','systems/fh-rules.js','systems/fh-ui.js','systems/fh-learn.js','systems/fh-line.js','systems/fh-tip.js','systems/fh-four.js','systems/fh-real.js','systems/dh.js','systems/half.js','systems/front.js','systems/side.js','systems/bias.js','systems/bank-data.js','systems/bank.js','systems/bank2-data.js','systems/bank2.js','systems/double.js','systems/shot.js','systems/plus.js','systems/no-english.js','systems/mix-data.js','systems/mix.js','privacy.html','licenses.html','licenses/Apache-2.0.txt','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('cushion3-v')&&k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 const own=new URL(e.request.url).origin===location.origin; // v1.77: 브라우저가 잠시 갖고 있는 옛 파일 대신 서버에 새것이 있는지 늘 확인
 e.respondWith((own?fetch(e.request.url,{cache:'no-cache'}):fetch(e.request)).then(r=>{if(r.ok&&own){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
