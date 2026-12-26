// ===== 앱 설치 안내 (v2.04, 12-26 사용자 요청: 처음 쓰는 사람에게 설치 방법을, 이미 설치한 사람에게는 단추를 숨김) =====
// 첫 화면(새 화면) 「앱 소개」 옆의 「앱 설치 안내」가 연다. 주소 끝에 #install 을 붙여 열어도 나온다(카카오톡에서 다른 브라우저로 넘어올 때 씀).
window.INSTALL=(()=>{
const ink='#10205e',URL0='https://wanderer3166.github.io/3cushion-app/',KEY='cushion3-installed',DAY=864e5,UA=navigator.userAgent;
const web=!!document.querySelector('link[rel=manifest]'); // Claude 아티팩트 안에서는 설치할 수 없으므로 단추도 없다
// 설치한 앱으로 연 것인지는 처음 열릴 때 한 번만 본다. 브라우저에서도 전체 화면으로 바꾸면 display-mode 가 fullscreen 이 되어 나중에 보면 헷갈린다
const app=navigator.standalone===true||!document.fullscreenElement&&matchMedia('(display-mode:standalone),(display-mode:fullscreen),(display-mode:minimal-ui)').matches;
const mem={get(){try{return+localStorage.getItem(KEY)||0}catch(_){return 0}},set(v){try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch(_){}}};
// 안드로이드에서는 설치한 앱과 브라우저가 저장 공간을 함께 쓴다. 앱을 연 날을 적어 두면 브라우저로 열어도 숨길 수 있다. 앱을 지웠을 때를 생각해 60일만 믿는다
if(app&&web)mem.set(Date.now());
let has=app||Date.now()-mem.get()<60*DAY,ask=null,el=null,back=null;
const ios=/iPhone|iPad|iPod/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1,droid=/Android/.test(UA),kakao=/KAKAOTALK/i.test(UA),
 inapp=kakao||/NAVER\(inapp|Instagram|FBAN|FBAV|Line\/|; wv\)/.test(UA),kind=ios?'ios':droid?(/SamsungBrowser/.test(UA)?'ss':'cr'):'pc';
const show=()=>web&&!has;
const upd=()=>{const b=document.getElementById('u2in');if(b)b.hidden=!show();if(el){el.querySelector('#insNow').hidden=!ask||has;el.querySelector('#insOk').hidden=!has}};
// 브라우저가 이 신호를 보내면 아직 설치하지 않은 것이다(지웠으면 다시 온다)
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;if(!app){has=false;mem.set(0)}upd()});
addEventListener('appinstalled',()=>{ask=null;has=true;mem.set(Date.now());upd()});
if(web&&!app&&navigator.getInstalledRelatedApps)navigator.getInstalledRelatedApps().then(a=>{if(a.length&&!ask){has=true;upd()}}).catch(()=>{});
const css=`
#ins{position:fixed;inset:0;z-index:61;background:#f3f6fc;color:${ink};font:400 17px/1.65 "IBM Plex Sans KR","Noto Sans KR",system-ui,sans-serif;display:flex;flex-direction:column;word-break:keep-all;overflow-wrap:anywhere}
#ins *{box-sizing:border-box}#ins [hidden]{display:none!important}
#ins .bar{flex:none;display:flex;align-items:center;min-height:52px;padding-left:20px;background:#123c9e;color:#fff;font-weight:700;font-size:18px;letter-spacing:-.02em}#ins .bar h2{all:unset;flex:1}
#ins .x{all:unset;flex:none;width:56px;height:52px;display:grid;place-items:center;color:#fff;background:#14171a;cursor:pointer}
#ins .sc{flex:1 1 0;min-height:0;overflow-y:auto;overscroll-behavior:contain;outline:0}#ins .w{width:min(640px,100% - 40px);margin:0 auto;padding:24px 0 48px}
#ins p{margin:0 0 14px}#ins h3{margin:28px 0 4px;font-weight:700;font-size:21px;line-height:1.35;letter-spacing:-.03em}
#ins ol{list-style:none;counter-reset:n;margin:8px 0 18px;padding:0}#ins li{counter-increment:n;display:flex;gap:14px;padding:12px 0;border-bottom:1px solid #d3dcf0}
#ins li::before{content:counter(n);flex:none;width:34px;height:34px;border-radius:50%;background:#123c9e;color:#fff;font-weight:700;line-height:1;display:grid;place-items:center}#ins li b{display:block}
#ins .ic{width:1.6em;height:1.6em;padding:.2em;vertical-align:middle;border:1px solid #aebbdc;border-radius:6px;background:#fff;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#ins .go{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;padding:8px 18px;margin:4px 0 14px;border-radius:99px;background:#c9281f;color:#fff;font-weight:700;font-size:18px;line-height:1.3;text-align:center;cursor:pointer}#ins .go.ln{background:#fff;color:${ink};border:2px solid ${ink}}
#ins button:focus-visible,#ins a:focus-visible,#ins summary:focus-visible{outline:3px solid #e0a000;outline-offset:2px}
#ins details,#ins summary,#ins details p,#ins details li{color:${ink};font-size:17px}#ins details{border-top:1px solid #aebbdc;margin-top:24px}#ins details+details{margin-top:0}#ins details:last-of-type{border-bottom:1px solid #aebbdc}#ins summary{display:flex;justify-content:space-between;gap:12px;padding:14px 4px 14px 0;font-weight:700;cursor:pointer}#ins summary::-webkit-details-marker{display:none}#ins summary::after{content:"+";font-size:22px;line-height:1.2}#ins details[open] summary::after{content:"−"}
#ins .sm{font-size:15px;color:#3d4a7c}#ins #insOk{padding:14px 18px;border-radius:14px;background:#fff;border:2px solid #12806a;font-weight:700}`;
const ic=d=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="2" fill="currentColor" stroke="none"/>`;
const SH=ic('<path d="M12 15V3M8 6.5 12 3l4 3.5M8 10H5v11h14V10h-3"/>'),MO=ic(dot(5,12)+dot(12,12)+dot(19,12)),DT=ic(dot(12,5)+dot(12,12)+dot(12,19)),MN=ic('<path d="M4 6h16M4 12h16M4 18h16"/>');
const ol=l=>`<ol>${l.map(([a,b])=>`<li><div><b>${a}</b>${b||''}</div></li>`).join('')}</ol>`;
const HOW={
 ios:['아이폰·아이패드 「사파리」',ol([[`공유 단추 ${SH} 를 누릅니다.`,`화면 아래쪽에 있습니다. 안 보이면 주소 옆의 점 세 개 ${MO} 를 누른 뒤 「공유」를 고릅니다.`],['「홈 화면에 추가」를 누릅니다.','목록을 위로 밀어 올리면 나옵니다.'],['오른쪽 위 「추가」를 누릅니다.','「웹 앱으로 열기」가 보이면 켜 둔 채로 누릅니다.']])],
 ss:['갤럭시 「삼성 인터넷」',ol([[`아래쪽 줄 세 개 ${MN} 를 누릅니다.`],['「현재 페이지 추가」를 누릅니다.'],['「홈 화면」을 고르고 「추가」를 누릅니다.','「앱 설치」라고 나오면 「설치」를 누릅니다.']])],
 cr:['안드로이드폰 「크롬」',ol([[`오른쪽 위 점 세 개 ${DT} 를 누릅니다.`],['「홈 화면에 추가」를 누릅니다.','「앱 설치」라고 나오기도 합니다.'],['「설치」를 누릅니다.']])],
 pc:['컴퓨터','<p><b>크롬·엣지</b><br>주소창 오른쪽 끝의 설치 단추를 누릅니다. 안 보이면 브라우저 메뉴에서 「설치」가 들어간 항목을 찾습니다.</p><p><b>맥 사파리</b><br>「파일」 메뉴에서 「Dock에 추가」를 누릅니다.</p>']};
function close(){if(!el)return;removeEventListener('keydown',key);el.remove();el=null;if(back&&back.isConnected&&!back.hidden)back.focus({preventScroll:true})}
const key=e=>{if(e.key==='Escape')close()};
async function now(){const a=ask;if(!a)return;ask=null;try{a.prompt();await a.userChoice}catch(_){}upd()}
async function copy(){const o=el.querySelector('#insCp');let ok=false;try{await navigator.clipboard.writeText(URL0);ok=true}catch(_){const t=document.createElement('textarea');t.value=URL0;t.style.cssText='position:fixed;opacity:0';el.append(t);t.select();try{ok=document.execCommand('copy')}catch(_){}t.remove()}o.textContent=ok?'주소를 복사했습니다. 크롬이나 사파리의 주소창에 붙여 넣으세요.':'복사하지 못했습니다. 이 주소를 직접 입력해 주세요: '+URL0}
function open(){if(el)return;back=document.activeElement;
 // 전체 화면에서는 안내에 나오는 브라우저 메뉴가 보이지 않으므로 먼저 빠져나온다
 if(!app&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 if(!document.getElementById('inscss')){const s=document.createElement('style');s.id='inscss';s.textContent=css;document.head.append(s)}
 const rest=Object.keys(HOW).filter(k=>k!==kind);
 el=document.createElement('div');el.id='ins';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','앱 설치 안내');
 el.innerHTML=`<div class="bar"><h2>앱 설치 안내</h2><button class="x" aria-label="닫기"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
<div class="sc" tabindex="-1"><div class="w"><p id="insOk" role="status" hidden>설치되었습니다. 홈 화면의 「3쿠션」 그림을 눌러 여세요.</p><p>한 번만 설치해 두면 홈 화면에서 바로 열 수 있고, 주소창이 없어 당구대가 더 크게 보입니다. 무료이고 가입도 필요 없습니다.</p>
<button class="go" id="insNow" hidden>지금 바로 설치하기</button>
${inapp?`<h3>먼저 다른 브라우저로 여세요</h3><p>${kakao?'지금은 카카오톡 안에서 열린 화면이라':'지금은 다른 앱 안에서 열린 화면이라'} 설치할 수 없습니다.</p>${kakao?`<a class="go" href="kakaotalk://web/openExternal?url=${encodeURIComponent(URL0+'#install')}">다른 브라우저로 열기</a><p class="sm">눌러도 바뀌지 않으면 화면의 메뉴나 공유 단추에서 「다른 브라우저로 열기」를 고르세요.</p>`:'<p>화면의 메뉴에서 「다른 브라우저로 열기」를 고르세요.</p>'}<p>그다음 아래 차례대로 하시면 됩니다.</p>`:''}
<h3>${HOW[kind][0]}</h3>${HOW[kind][1]}
${kind==='ios'||kind==='pc'?'':'<p class="sm">홈 화면에 그림이 없으면 전체 앱 목록에서 「3쿠션」을 찾아 길게 눌러 옮기세요.</p>'}
<button class="go ln" id="insCopy">앱 주소 복사</button><p class="sm" id="insCp" role="status"></p>
${rest.map(k=>`<details${inapp&&droid&&k==='ss'?' open':''}><summary>${HOW[k][0]}에서는</summary>${HOW[k][1]}</details>`).join('')}
<p class="sm" style="margin-top:24px">설치한 뒤에는 인터넷이 없어도 열립니다. 지금 저장해 둔 게임은 설치한 앱으로 옮겨지지 않을 수 있습니다.</p></div></div>`;
 document.body.append(el);el.querySelector('.x').onclick=close;el.querySelector('#insNow').onclick=now;el.querySelector('#insCopy').onclick=copy;addEventListener('keydown',key);upd();el.querySelector('.sc').focus({preventScroll:true})}
if(location.hash==='#install'){try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}if(show())open()}
return{open,close,show,upd,get on(){return!!el}}})();
