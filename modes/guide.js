// ===== 처음 쓰는 분을 위한 사용 안내 (v1.90, 12-25 사용자 승인) =====
// 연습마다 처음 한 번, 실제 단추를 하나씩 짚어 준다. 본 연습은 st.guide에 적고, 메뉴 「사용 안내」로 다시 본다.
window.GUIDE=(()=>{
const css=`
#gd{position:fixed;inset:0;z-index:55;font:500 15px/1.5 "Noto Sans KR",system-ui,sans-serif;word-break:keep-all;touch-action:none}
#gd .ring{position:absolute;border-radius:14px;box-shadow:0 0 0 3px #ffd84d,0 0 0 4000px rgba(6,10,26,.62);cursor:pointer;transition:left .28s,top .28s,width .28s,height .28s}
#gd .fg{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:rgba(255,255,255,.5);border:2px solid #fff;pointer-events:none}
#gd .card{position:absolute;box-sizing:border-box;width:min(330px,calc(100% - 20px));padding:12px 14px;border-radius:16px;background:#fff;color:#10205e;box-shadow:0 10px 26px rgba(0,0,0,.45)}
#gd h2{margin:0;font-size:18px;line-height:1.35;font-weight:800;letter-spacing:-.03em}#gd p{margin:4px 0 10px;line-height:1.5}
#gd .ft{display:flex;align-items:center;gap:8px}#gd .ft span{margin-right:auto;font-size:14px;color:#48568c;font-variant-numeric:tabular-nums;white-space:nowrap}
#gd button{font:inherit;font-weight:700;display:flex;align-items:center;justify-content:center;min-height:44px;line-height:1.1;padding:0 14px;border:0;border-radius:99px;background:#e4eaf8;color:#10205e;cursor:pointer;white-space:nowrap}#gd .nx{background:#cf2e26;color:#fff;padding:0 20px}#gd button:focus-visible{outline:3px solid #ffc62e;outline-offset:2px}
@media(prefers-reduced-motion:no-preference){#gd .fg{animation:gdt 1.5s ease-in-out infinite}#gd .fg.dr{animation:gdd 2s ease-in-out infinite}@keyframes gdt{0%,100%{transform:scale(1.25);opacity:.35}50%{transform:scale(.8);opacity:1}}@keyframes gdd{0%{transform:none;opacity:0}20%{opacity:1}75%{transform:translate(var(--dx),44px);opacity:1}100%{transform:translate(var(--dx),44px);opacity:0}}}
@media(prefers-reduced-motion:reduce){#gd .ring{transition:none}}`;
const D=a=>[...document.querySelectorAll('#u2d '+a)].filter(e=>{const r=e.getBoundingClientRect();return r.width>2&&r.height>2});
const box=es=>{if(!es.length)return null;const a=es.map(e=>e.getBoundingClientRect()),x=Math.min(...a.map(r=>r.left)),y=Math.min(...a.map(r=>r.top));return{x,y,w:Math.max(...a.map(r=>r.right))-x,h:Math.max(...a.map(r=>r.bottom))-y}};
// 공이 화면 어디에 있는지(세운 당구대는 돌아가 있다)
function ballAt(id){const b=(st.mode==='game'?st.game.balls:st.balls)[id],r=cv.getBoundingClientRect(),u=geo.fr+(geo.flip?W-b.x:b.x)*geo.k,v=geo.fr+(geo.flip?H-b.y:b.y)*geo.k,x=r.left+(geo.rot?geo.sw-v:u),y=r.top+(geo.rot?u:v),q=Math.max(30,R*geo.k*3);return{x:x-q,y:y-q,w:2*q,h:2*q,round:1}}
const table=()=>{const r=cv.getBoundingClientRect(),f=geo.fr*.4;return{x:r.left+f,y:r.top+f,w:r.width-2*f,h:r.height-2*f}};
const obj=()=>(st.cue==='y'?'w':'y'),gobj=()=>'r';
const knob=()=>box(D('.wg .w'));
const AIM='맞힐 공을 누르면 그 공을, 빈 곳을 누르면 그 방향을 겨냥합니다.',KN='그림을 누르면 크게 열려 자세히 고를 수 있습니다. 세기는 막대가 높을수록 셉니다.';
const STEPS={
 free:[[()=>ballAt(obj()),'공을 원하는 자리에 놓기','공을 손가락으로 끌면 옮겨집니다. 경기에서 어려웠던 배치를 그대로 놓아 보세요.','dr'],
  [()=>ballAt('r'),'겨냥하기',AIM,'tap'],
  [knob,'두께·당점·세기 고르기',KN],
  [()=>box(D('[data-a=view]')),'보는 방향 바꾸기','처음에는 치는 방향이 위로 오도록 당구대가 스스로 돕니다. 여기서 「위에서」를 고르면 멈추고, 3D로도 볼 수 있습니다. 3D에서 빈 곳을 끌면 겨냥과 눈높이가 바뀝니다.'],
  [()=>box(D('.go')),'쳐 보기','공이 실제처럼 굴러갑니다. 다 멈추면 처음 자리로 돌아와 같은 배치를 다시 칠 수 있습니다.'],
  [()=>box(D('.find')),'길을 모를 때는 해법 찾기','득점하는 길을 여러 개 찾아 성공률과 함께 보여 줍니다.']],
 game:[[()=>ballAt(gobj()),'겨냥하기',AIM,'tap'],
  [knob,'두께·당점·세기 고르기',KN],
  [()=>box(D('.go')),'치기','쿠션을 세 번 이상 맞히고 두 공을 모두 맞히면 득점입니다. 다음 공은 멈춘 자리에서 이어 칩니다. 실패하면 「실패 원인」 단추가 나와 무엇을 고칠지 알려 줍니다.'],
  [()=>box(D('[data-a=view]')),'보는 방향 바꾸기','처음에는 치는 방향이 위로 오도록 당구대가 스스로 돕니다. 여기서 「위에서」를 고르면 멈추고, 3D로도 볼 수 있습니다.'],
  [()=>box(D('[data-a=undo]')),'되돌리기','잘못 쳤으면 치기 전으로 돌아갑니다.'],
  [()=>box(D('[data-a=menu]')),'메뉴','핸디를 정하거나, 둘이 번갈아 치거나, 새 게임을 시작할 수 있습니다.']],
 sys:[[()=>box(D('.ti')),'다른 연습 고르기','지금 하는 연습의 이름입니다. 이름이나 메뉴(세 줄)를 누르면 샷의 기본과 모든 시스템이 종류별로 나옵니다.'],
  [()=>box(D('.bx')),'문제와 안내','지금 배우는 내용이 나옵니다. 숫자를 익힌 뒤 문제를 풀어 보세요.'],
  [table,'당구대에서 직접 하기','단계에 따라 포인트를 누르거나 선을 손가락으로 끌어 답합니다.','tap'],
  [()=>box(D('[data-a=view]')),'보는 방향 바꾸기','처음에는 치는 방향에 맞춰 당구대가 스스로 돕니다. 여기서 끄거나 3D로 바꿀 수 있습니다. 3D에서는 빈 곳을 끌어 조절합니다.'],
  [()=>box(D('.wg [data-a=more]')),'설명 보기','당점과 계산법 같은 자세한 설명과 내 기록이 있습니다.'],
  [()=>box(D('.wg [data-a=full]')),'당구대 넓게 보기',()=>/세우기/.test(D('.wg [data-a=full]')[0].textContent)?'당구대를 세로로 세워 더 크게 봅니다. 메뉴의 「눕히기」로 되돌립니다.':'당구대가 작게 느껴지면 누르세요. 다시 누르면 돌아옵니다.']]};
const LAST=' 이 안내는 메뉴의 「사용 안내」에서 다시 볼 수 있습니다.';
let el=null,i=0,L=[],tm=0,ro=null;
function place(){if(!el)return;const s=L[i],r=s[0]();if(!r)return;const W0=el.clientWidth,H0=el.clientHeight,pd=r.round?0:5,x=Math.max(3,r.x-pd),y=Math.max(3,r.y-pd),w=Math.min(W0-3,r.x+r.w+pd)-x,h=Math.min(H0-3,r.y+r.h+pd)-y,k=el.querySelector('.ring'),c=el.querySelector('.card'),f=el.querySelector('.fg');
 Object.assign(k.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',borderRadius:r.round?'50%':'14px'});
 f.hidden=!s[3];f.style.display=s[3]?'':'none';f.className='fg '+(s[3]||'');f.style.left=x+w/2+'px';f.style.top=y+h/2+'px';f.style.setProperty('--dx',(x+w/2>W0/2?-52:52)+'px');
 // 설명은 짚은 곳을 가리지 않는 자리 가운데 가장 가까운 곳. 당구대 전체를 짚을 때는 그 안 아래쪽
 c.style.width=H0<340?'min(400px,calc(100% - 20px))':'';const cw=c.offsetWidth,ch=c.offsetHeight,g=14,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mx=cl(x+w/2-cw/2,10,W0-cw-10),my=cl(y+h/2-ch/2,8,H0-ch-8),ex=s[3]==='dr'?50:0;
 const P=[[y-g-ch>=6,mx,y-g-ch],[y+h+g+ex+ch<=H0-6,mx,y+h+g+ex],[x-g-ex-cw>=6,x-g-ex-cw,my],[x+w+g+ex+cw<=W0-6,x+w+g+ex,my]];let o=P.find(p=>p[0]);
 // 넉넉한 자리가 없으면 옆에 맞게 폭을 줄이고, 그래도 없으면 가장 덜 가리는 끝에 붙인다
 if(!o&&w<W0*.5){const L=x-16,Q=W0-x-w-16,n=Math.max(L,Q);if(n>=230){c.style.width=Math.min(n,400)+'px';const H=c.offsetHeight,V=c.offsetWidth;if(H<=H0-8)o=[1,L>=Q?x-8-V:x+w+8,cl(y+h/2-H/2,4,H0-H-4)];else c.style.width=''}}
 if(!o&&h<H0*.5)o=[1,mx,y>H0-y-h?Math.max(4,Math.min(y-6-ch,H0-ch-4)):Math.min(H0-ch-4,y+h+6)];
 const[a,b]=o?[o[1],o[2]]:[mx,cl(y+h-ch-12,4,H0-ch-4)];c.style.left=a+'px';c.style.top=b+'px'}
function show(){const s=L[i],end=i===L.length-1;el.querySelector('.card').innerHTML=`<h2>${s[1]}</h2><p>${typeof s[2]==='function'?s[2]():s[2]}${end?LAST:''}</p><div class="ft"><span>${i+1} / ${L.length}</span>${end?'':'<button class="sk">그만 보기</button>'}<button class="nx">${end?'시작하기':'다음'}</button></div>`;place();el.querySelector('.nx').focus({preventScroll:true})}
function close(){if(!el)return;(st.guide=st.guide||{})[st.mode]=1;save();ro.disconnect();removeEventListener('keydown',key);el.remove();el=null}
const next=()=>{if(++i>=L.length)close();else show()},key=e=>{if(e.key==='Escape')close()};
function open(){if(el||!(window.U2&&U2.live)||!document.getElementById('home').hidden)return;L=(STEPS[st.mode]||[]).filter(s=>s[0]());if(!L.length)return;i=0;
 if(!document.getElementById('gdcss')){const s=document.createElement('style');s.id='gdcss';s.textContent=css;document.head.append(s)}
 el=document.createElement('div');el.id='gd';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','사용 안내');el.innerHTML='<div class="ring"></div><div class="fg"></div><div class="card" aria-live="polite"></div>';
 el.addEventListener('click',e=>{if(e.target.closest('.sk'))close();else if(e.target.closest('.nx,.ring'))next()});document.body.append(el);addEventListener('keydown',key);
 // 화면을 접고 펴거나 전체 화면이 되면 당구대가 다시 놓인 뒤에 맞춘다
 ro=new ResizeObserver(()=>{for(const t of[0,200,700])setTimeout(place,t)});ro.observe(cv);ro.observe(el);show()}
return{open,close,get on(){return!!el},
 auto(m){clearTimeout(tm);if((st.guide||{})[m])return;tm=setTimeout(()=>{if(st.mode===m&&!(st.guide||{})[m])open()},450)}}})();
