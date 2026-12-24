// ===== 새 화면(v1.79, 개발자 모드에서만) =====
// 목표(12-24 사용자): 일반 휴대폰에서도 당구대가 화면의 가로나 세로를 꽉 채우게. 당구대 위에는 아무 단추도 두지 않는다.
// 당구대를 먼저 가장 크게 놓고, 남는 띠(아래 또는 오른쪽) 하나에 조작을 모두 모은다. 띠가 넓으면 조절 단추까지 펼치고, 좁으면 눌러서 여는 작은 판을 쓴다.
// 개발자 모드가 꺼져 있으면 on()이 false라 지금 화면(index.html의 size, game.js의 배치)이 그대로 쓰인다.
window.U2=(()=>{
const IC={home:'M4 11 12 4l8 7v9h-5v-6H9v6H4z',menu:'M4 7h16M4 12h16M4 17h16',undo:'M9 6 4 11l5 5M4 11h10a5 5 0 0 1 0 9h-3',l:'M15 5 8 12l7 7',r:'M9 5l7 7-7 7',mix:'M4 7h4l8 10h4M4 17h4l8-10h4',x:'M6 6l12 12M18 6 6 18'};
const ic=n=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const css=`
:root.u2.u2{color-scheme:dark}html.u2,body.u2{height:100%;overflow:hidden;background:#14171a}
body.u2{padding:0!important}
body.u2 .app,body.u2 .app.game{position:fixed;left:0;top:0;width:100%;height:calc(var(--vh,100dvh) - var(--pb,0px));display:block;padding:0;overflow:hidden;background:#14171a}
body.u2 #colA,body.u2 .app.game>#colA{position:absolute;inset:0;width:auto;height:auto!important;padding:0!important;margin:0;display:block;background:none;box-shadow:none}
body.u2 #tbl{position:absolute;border-radius:6px}
body.u2 .fl,body.u2 .sndp,body.u2 #gUI .bar,body.u2 #gUI .pop,body.u2 #gUI .mini,body.u2 #gUI .bmini,body.u2 #gUI .msg,body.u2 #sPos,body.u2 #sOld,body.u2 .tabs>.seg{display:none!important}
body.u2 #gUI{z-index:30}
#u2d{position:absolute;z-index:10;display:grid;gap:5px;padding:4px 6px;box-sizing:border-box;color:#f5f6f3;font:600 14px/1.2 "Noto Sans KR",system-ui,sans-serif;touch-action:manipulation}
#u2d>*{min-width:0;min-height:0}
#u2d>button,#u2d>:not(.bx) button,#u2p button,#u2m button{font:inherit;color:#f5f6f3;background:#262c32;border:0;border-radius:9px;padding:0 4px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:4px;min-width:0;touch-action:manipulation}
#u2d button:disabled,#u2p button:disabled{opacity:.4}
#u2d button:focus-visible,#u2p button:focus-visible,#u2m button:focus-visible{outline:3px solid #ffd84d;outline-offset:1px}
#u2d>:not(.bx) [aria-pressed=true],#u2p [aria-pressed=true],#u2m [aria-pressed=true]{background:#f5f6f3;color:#14171a}
#u2d .r1{grid-area:r1;display:flex;gap:5px;align-items:stretch}#u2d .nav{grid-area:nav;display:flex;gap:5px}#u2d .nav button{width:42px;flex:none}
#u2d .wg{grid-area:wg;display:flex;gap:5px}#u2d .wg>*{flex:1 1 0}#u2d .go{grid-area:go;background:#cf2e26;color:#fff;font-size:19px;font-weight:800;white-space:nowrap}
#u2d .w{background:#262c32;border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;overflow:hidden}
#u2d .w>.o{flex-direction:column;gap:2px;background:none;width:100%;flex:1 1 auto;min-height:0;padding:0}#u2d .w canvas{display:block;flex:none}
#u2d .t{font-size:12px;font-weight:700;white-space:nowrap}#u2d .n{font-size:20px;font-weight:800;color:#ffd84d;line-height:1.1}
#u2d .st{display:none;gap:5px;width:100%;padding:0 5px 5px;box-sizing:border-box}#u2d .st button{flex:1 1 0;height:42px;background:#39424a}#u2d.big .st{display:flex}
#u2d input[type=range],#u2p input[type=range],#u2m input[type=range]{accent-color:#ffd84d;width:100%;min-height:40px;margin:0;touch-action:none}
#u2d .w input{display:none}#u2d.big .w input{display:block;width:calc(100% - 16px)}
#u2d .sc{display:flex;align-items:center;gap:6px;font-size:18px;font-weight:800;white-space:nowrap}#u2d .sc small{font-size:12px;font-weight:600;opacity:.8}#u2d .sc .pl{opacity:.55}#u2d .sc .pl.on{opacity:1;color:#ffd84d}#u2d .sc .dot{display:inline-block;width:10px;height:10px;border-radius:5px;margin-right:3px}#u2d .sc .sep{display:none}
#u2d .ms{flex:1 1 0;min-width:0;align-self:center;font-size:12px;font-weight:500;line-height:1.25;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;color:#cdd4da}#u2d .ms b{color:#ffd84d}
#u2d .r1 button{min-width:44px;font-size:13px}#u2d .sm{flex:1 1 0;flex-direction:column;gap:0!important;line-height:1.2;white-space:nowrap;overflow:hidden}#u2d .sm b{font-size:15px}#u2d .sm span{font-size:11px;font-weight:500;color:#cdd4da}
#u2d .ch{display:none;flex:1 1 0;gap:5px;flex-wrap:nowrap}#u2d .ch button{flex:1 1 0;flex-direction:column;gap:0;font-size:13px;line-height:1.25;word-break:keep-all;min-width:0}#u2d.chips .ch{display:flex}#u2d.chips .one{display:none!important}
#u2d .bx{grid-area:bx;overflow:auto;overscroll-behavior:contain}#u2d .bx #sysS{zoom:var(--sz,1);display:flex;flex-direction:row;flex-wrap:wrap;gap:5px}#u2d .bx #sysS .box{flex:1 1 100%;border:0;background:#20262b;padding:8px}#u2d:not(.tall) #fhNav{display:none!important}
/* 아래 띠: 좁을 때 두 줄, 넓을 때 큰 조절 단추 */
#u2d.b{grid-template:"r1 r1 r1" 34px "nav wg go" minmax(0,1fr) / auto minmax(0,1fr) minmax(76px,24%)}
#u2d.b.big{grid-template:"r1 r1 r1" 40px "nav wg go" minmax(0,1fr) / auto minmax(0,1fr) 132px}#u2d.b.big .nav{flex-direction:column}#u2d.b.big .nav button{flex:1 1 0;width:50px}
#u2d.b.big.chips{grid-template-rows:50px minmax(0,1fr)}
#u2d.b.tall{grid-template:"r1 r1" 42px "wg wg" minmax(0,1fr) "nav go" 58px / auto minmax(0,1fr)}#u2d.b.tall .nav{flex-direction:row}#u2d.b.tall .nav button{width:52px;flex:none}
#u2d.b.tall.chips{grid-template-rows:auto minmax(0,1fr) 58px}#u2d.b.tall .ch{flex-wrap:wrap}#u2d.b.tall .ch button{flex:1 1 30%;min-height:54px}
/* 오른쪽 띠 */
#u2d.r{grid-template:"r1" auto "nav" 42px "wg" minmax(0,1fr) "go" 54px / minmax(0,1fr)}#u2d.r .r1{flex-wrap:wrap;justify-content:center}#u2d.r .nav button,#u2d.r .r1 button{min-width:0;flex:1 1 40%;height:40px;width:auto}
#u2d.r .wg{flex-direction:column}#u2d.r .ms{display:none}#u2d.r .sc{flex:1 1 100%;flex-direction:column;gap:0;line-height:1.15}#u2d.r .sm{order:-1;flex:1 1 100%!important;height:54px!important;white-space:normal}#u2d.r .nav button{height:42px}
#u2d.r [data-a=mix],#u2d.r .o>.t2,#u2d.r .sm span{display:none}#u2d.r .sm b{font-size:14px;word-break:keep-all}#u2d .sm i{font-style:normal;display:inline-block;white-space:nowrap}#u2d.r.short .sm b{font-size:13px}#u2d.b:not(.big) .o>.t2{display:none}#u2d.r .go{font-size:17px;padding:0 2px}
/* 가로로 든 휴대폰처럼 낮은 오른쪽 띠: 그림을 빼고 글자만 두어 폭과 높이를 아낀다 */
#u2d.r.short{gap:4px;padding:4px}#u2d.r.short:not(.sys){grid-template:"r1" auto "nav" 36px "wg" minmax(0,1fr) "go" 46px / minmax(0,1fr)}#u2d.r.short .r1,#u2d.r.short .nav,#u2d.r.short .wg{gap:4px}#u2d.r.short .r1 button,#u2d.r.short .nav button{height:36px}#u2d.r.short .sm{height:42px!important}#u2d.r.short .go{font-size:16px}
#u2d.r.short .w canvas{display:none}#u2d.r.short .w>.o{flex-direction:row;gap:5px}#u2d.r.short .t{font-size:13px}#u2d.r.short .n{font-size:17px}#u2d.r.short .sc{font-size:16px}
/* 시스템 연습: 문제 칸을 띠 안에 */
#u2d.sys.b,#u2d.sys.b.big,#u2d.sys.b.tall{grid-template:"bx bx bx" minmax(0,1fr) "nav wg go" 46px / auto minmax(0,1fr) auto}#u2d.sys .nav{flex-direction:row!important}#u2d.sys.b .nav button{width:50px!important;flex:none!important}
#u2d.sys.r{grid-template:"bx bx" minmax(0,1fr) "nav wg" 42px "go go" auto / 5fr 6fr}#u2d.sys.r .wg button{font-size:12px;line-height:1.15}#u2d.sys.r .wg{flex-direction:row}
#u2d.sys.full.b{grid-template:"nav wg go" minmax(0,1fr) / auto minmax(0,1fr) auto!important}#u2d.sys.full.r{grid-template:"nav" 42px "wg" minmax(0,1fr) "go" 54px / minmax(0,1fr)!important}#u2d.sys.full.r .wg{flex-direction:column}
#u2d.sys.full .bx{display:none}#u2d.sys .wg button{font-size:13px;word-break:keep-all}#u2d.sys .go{padding:0 12px}#u2d.sys.full.r .go{font-size:14px;white-space:normal}
#u2d.sys.b.big:not(.tall):not(.full){grid-template:"bx nav" 46px "bx wg" minmax(0,1fr) / minmax(0,1fr) 190px}#u2d.sys.b.big:not(.tall) .nav button{flex:1 1 0!important}
/* 시스템 연습, 가로로 든 휴대폰: 좁은 띠에 식·보기·단추만 남기고 긴 설명은 「설명」 판에서 본다 */
#u2d.sys.r.slim{grid-template:"bx bx" minmax(0,1fr) "nav wg" 36px / 2fr minmax(0,1fr);gap:4px;padding:4px}#u2d.slim .nav{gap:4px}#u2d.slim .nav button{height:auto}#u2d.slim [data-a=full],#u2d.slim .go{display:none!important}#u2d.sys.r.slim .wg button{font-size:13px}
#u2d.slim .bx #sysS{gap:4px}#u2d.slim .bx #sysS>*{flex:1 1 100%;min-width:0}#u2d.slim .bx #sysS .box{background:none;padding:0;border-radius:0}#u2d.slim #dhNav,#u2d.slim .bx p,#u2d.slim .bx ul,#u2d.slim .bx .stat{display:none!important}
#u2d.slim .bx .res{font-size:0;margin:4px 0!important;min-height:0!important;line-height:1.25;cursor:pointer}#u2d.slim .bx .res b,#u2d.slim .bx .res b.big{font-size:14px;font-weight:800;line-height:1.25}#u2d.slim .bx .res b span{display:inline-block;white-space:nowrap}#u2d.slim .bx .res>span{font-size:12px}#u2d.slim .bx .big{font-size:20px}#u2d.slim .bx h4{font-size:12px;margin:0;text-align:center}
#u2d.slim .bx [style*="space-between"],#u2d.slim .bx [style*="auto minmax(0,1fr) auto"]{display:flex!important;flex-wrap:wrap;justify-content:space-between;gap:0 6px!important;font-size:12px!important}#u2d.slim .bx [style*="auto minmax(0,1fr) auto"]>.res{order:3;flex:1 1 100%}
#u2d.slim .bx [style*="px minmax(0,1fr)"]{display:block!important;font-size:12px!important;text-align:center}#u2d.slim .bx [style*="line-height:1.5"]{font-size:0!important;text-align:center}#u2d.slim .bx [style*="line-height:1.5"] b{font-size:13px}
#u2d.slim .bx .seg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}#u2d.slim .bx .seg:has(>:nth-child(5)){grid-template-columns:repeat(3,minmax(0,1fr))}#u2d.slim .bx .seg button{min-height:30px;padding:0!important;font-size:12px;letter-spacing:-.05em;line-height:1.15;word-break:keep-all}#u2d.slim .bx .seg:has(>:nth-child(5)) button{font-size:14px}#u2d.slim .bx [style*="repeat("]:has(>:nth-child(5)){grid-template-columns:repeat(3,minmax(0,1fr))!important}
/* 답을 고른 뒤에는 정답과 고른 답만 남기고, 나가기·다음은 늘 보이게 바닥에 붙인다 */
#u2d.slim .bx .sbtn:disabled:is([data-v],[data-a]):not([style*=background]){display:none}#u2d.slim .bx .g2{position:sticky;bottom:0;background:#14171a;padding-top:3px}
#u2d.slim .bx .g2,#u2d.slim .bx [style*="repeat("]{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px!important;margin:4px 0 0!important}#u2d.slim .bx .sbtn{min-height:36px!important;padding:0 1px;font-size:12px!important;letter-spacing:-.05em;margin-top:0!important}#u2d.slim .bx .sbtn[data-v],#u2d.slim .bx .sbtn[data-a],#u2d.slim .bx .sbtn[data-c],#u2d.slim .bx [style*="repeat("] .sbtn[data-t]{font-size:16px!important}
#u2d.slim .bx .box>.sbtn{width:100%;margin-top:4px!important}#u2d.slim .bx [style*="repeat("]:not(:has(>:nth-child(5)))>.sbtn:last-child:nth-child(odd){grid-column:1/-1}#u2d.slim .bx .sbtn[data-go=learn]{font-size:0!important}#u2d.slim .bx .sbtn[data-go=learn]::after{content:"나가기";font-size:12px}
#u2d.slim .bx:not(:has(#fhBox,#dhBox)) #sysS .box:has(.big){display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:0 6px}#u2d.slim .bx:not(:has(#fhBox,#dhBox)) .g2{flex:1 1 100%}#u2d.slim .bx .box.res:not(:has(b)),#u2d.slim .bx .box>.res:not(:has(b)){display:none}#u2d.slim .bx #sysS>.sbtn:not(.pri){flex:1 1 40%;order:2}#u2d.slim .bx #sysS>.box.res{order:3}#u2d.slim .bx #sysS>.sbtn{margin:0!important}
#u2d.slim.tight .bx [style*="px minmax(0,1fr)"]>span:first-child{display:none}#u2d.slim.tight .bx .seg button{min-height:28px}#u2d.slim.tight .bx .sbtn{min-height:32px!important}#u2d.slim.tight .bx .res{margin:2px 0!important}#u2d.slim.tight .bx .res b,#u2d.slim.tight .bx .res b.big{font-size:13px}
/* 시스템 연습, 아래 띠: 낱낱의 칸을 낮게 붙여 스크롤 없이 한눈에. 문제를 풀 때는 단계 줄을 접는다 */
#u2d.snug .bx #sysS .box{padding:6px 8px}#u2d.snug .bx #sysS p{display:none!important}#u2d.snug .bx #sysS:not(:has(.seg))>nav{display:none!important}#u2d.snug .bx .seg button{min-height:38px}#u2d.snug .bx .sbtn{min-height:42px!important}
#u2d.snug .bx .res{min-height:0!important;margin:4px 0!important;line-height:1.3}#u2d.snug .bx .res b{line-height:1.25}#u2d.snug .bx [style*="repeat("]{margin-top:4px!important}
#u2d.snug .bx .sbtn:disabled:is([data-v],[data-a]):not([style*=background]){display:none}#u2d.snug .bx .g2{position:sticky;bottom:0;background:#20262b;margin-top:4px!important}
#u2d.snug .bx:not(:has(#fhBox,#dhBox)) #sysS .box:has(.big){flex:1 1 90px;text-align:center}#u2d.snug .bx:not(:has(#fhBox,#dhBox)) #sysS h4{margin:0;font-size:13px}#u2d.snug .bx .box:has(.g2)>.big{font-size:28px}
#u2d.snug .bx:not(:has(#fhBox,#dhBox)) #sysS .box:has(.g2){flex:3 1 240px;display:grid;grid-template-columns:minmax(84px,1fr) 2fr;align-content:center;column-gap:8px}#u2d.snug .bx:not(:has(#fhBox,#dhBox)) .g2{grid-column:2;grid-row:1/4;margin:0!important;position:static}
#u2d.snug .bx #sysS>.sbtn{flex:1 1 28%;order:2}#u2d.snug .bx #sysS>.box.res{order:3;margin:0!important}#u2d .u2cal{display:none}#u2d.snug .u2cal{display:block;margin-top:5px;padding:6px 10px;background:#20262b;border-radius:9px;font-size:13px;font-weight:500;line-height:1.45;text-align:center;word-break:keep-all}#u2d.snug .u2cal:empty,#u2d.snug .u2cal[hidden]{display:none}
/* 작은 조절 판 */
#u2p{position:absolute;z-index:12;box-sizing:border-box;padding:8px;background:rgba(20,23,26,.95);border:1px solid #4a545d;border-radius:12px;color:#f5f6f3;font:700 15px/1.2 "Noto Sans KR",system-ui,sans-serif;display:grid;gap:7px;justify-items:center}
#u2p[hidden]{display:none}#u2p canvas{touch-action:none;display:block}#u2p .k{display:flex;gap:6px;width:100%}#u2p .k button{flex:1 1 0;min-height:44px;background:#39424a}#u2p .v{color:#ffd84d;font-size:17px;font-weight:800}#u2p .hd{display:flex;width:100%;align-items:center;justify-content:space-between}#u2p .hd button{width:44px;height:36px}
/* 설명 판, 메뉴 */
#u2s,#u2m{position:absolute;z-index:20;box-sizing:border-box;background:#14171a;color:#f5f6f3;border:1px solid #4a545d;overflow:auto;overscroll-behavior:contain;padding:0 10px 14px;border-radius:14px 14px 0 0;left:0;right:0;bottom:0;max-height:72%;font:500 15px/1.5 "Noto Sans KR",system-ui,sans-serif}
#u2s.side,#u2m.side{left:auto;top:0;width:min(400px,60%);max-height:none;border-radius:14px 0 0 14px}
#u2s[hidden],#u2m[hidden]{display:none}#u2s .hdr,#u2m .hdr{position:sticky;top:0;z-index:2;background:#14171a;display:flex;align-items:center;justify-content:space-between;padding:8px 0;font-size:17px;font-weight:800}
#u2s .hdr button,#u2m .hdr button{width:48px;height:40px;border:0;border-radius:9px;background:#262c32;color:#f5f6f3;display:flex;align-items:center;justify-content:center;cursor:pointer}
#u2s .strip,#u2s #colC{padding:0 0 10px}#u2s .strip{display:flex!important;flex-direction:row;flex-wrap:wrap}body.u2 #u2s #solve{display:none}#u2s .seg button{white-space:normal!important;word-break:keep-all;font-size:14px;line-height:1.2;padding:2px!important}
#u2m .g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:10px}#u2m .g3{grid-template-columns:repeat(3,minmax(0,1fr))}#u2m .g button{min-height:46px;font-weight:700;font-size:14px;line-height:1.25;word-break:keep-all}#u2m label{display:block;margin-bottom:8px}#u2m .lb{font-size:13px;color:#b4bcc3;margin:2px 0 5px}
#u2m select{width:100%;min-height:44px;font:inherit;font-size:16px;color:#f5f6f3;background:#262c32;border:0;border-radius:9px;padding:0 8px}
/* 첫 화면 */
body.u2 #home{background:#14171a}body.u2 #home h1{text-shadow:none;font-size:30px;color:#fff}body.u2 #home p{color:#fff}
body.u2 #home .hb button,body.u2 #home .hb button.c1,body.u2 #home .hb button.c2,body.u2 #home .hb button.c3{border:0;box-shadow:none;background:#14171a;min-width:200px}
body.u2 #home .hb button b{color:#fff!important}body.u2 #home .hb button b::before{content:"";display:inline-block;width:16px;height:16px;border-radius:8px;background:#fff;margin-right:8px;vertical-align:-1px}body.u2 #home .hb .c2 b::before{background:#f0493d}body.u2 #home .hb .c3 b::before{background:#ffd83d}
body.u2 #home .cred{text-shadow:none;color:#fff}
`;
let live=false,d,p,s,m,pad=null,vis='',fsTried=false;
const app=document.querySelector('.app'),q=i=>document.getElementById(i),mk=(id,h,o={})=>{const e=document.createElement('div');e.id=id;e.innerHTML=h;Object.assign(e,o);app.appendChild(e);return e};
const on=()=>DEV()&&st.ui2!==0,U=()=>GAME.u;
const hdr=t=>`<div class="hdr"><span>${t}</span><button data-x aria-label="닫기">${ic('x')}</button></div>`;
// 「지금 앱 화면으로 보기」를 고른 뒤 돌아오는 단추: 개발자 모드일 때만 첫 화면에 나온다
function backBtn(){let b=q('u2back');const need=DEV()&&st.ui2===0;if(!need){if(b)b.remove();return}if(b)return;b=document.createElement('button');b.id='u2back';b.textContent='새 화면 시험하기';b.style.cssText='display:block;margin:10px auto 0;padding:10px 18px;min-height:44px;border:1px solid #fff;border-radius:10px;background:#14171a;color:#fff;font:700 15px/1.2 "Noto Sans KR",system-ui,sans-serif;cursor:pointer';
 b.onclick=()=>setUI(1);document.querySelector('#home .hm').append(b)}
// 켜고 끄기: 원래 요소를 옮겨 쓰고, 끄면 제자리로 돌려놓는다
function sync(){const want=on();backBtn();if(want===live)return live;live=want;const strip=document.querySelector('.strip'),C=q('colC');
 document.documentElement.classList.toggle('u2',live);document.body.classList.toggle('u2',live);
 if(live){if(!q('u2css')){const e=document.createElement('style');e.id='u2css';e.textContent=css.replace(/#u2d[^{}]*\{[^{}]*\}/g,r=>r.replace(/(font-size:|font:600 )(\d+)px/g,'$1calc($2px*var(--fz,1))'));document.head.appendChild(e)}
  q('colA').classList.remove('stk','flat');d=mk('u2d','');p=mk('u2p','',{hidden:true});s=mk('u2s',hdr('자세히'),{hidden:true});m=mk('u2m','',{hidden:true});s.append(strip,C);
  s.addEventListener('click',e=>{if(e.target.closest('[data-x]'))s.hidden=true});wire()}
 else{pad=null;vis='';strip.append(q('sysGrp'),q('sysS'));app.append(strip,C);for(const e of[d,p,s,m])e.remove();for(const k of['position','left','top'])cv.style[k]=''}
 return live}
// 휴대폰 글자 크기 설정이 화면 글자를 몇 배로 키우는지 (캔버스 글자는 커지지 않으므로 견주어 잰다)
function textZoom(){const e=document.createElement('span'),t='가나다라마바사아자차';e.textContent=t;e.style.cssText='position:absolute;visibility:hidden;white-space:nowrap;font:400 20px sans-serif';document.body.append(e);const w=e.getBoundingClientRect().width;e.remove();const g=document.createElement('canvas').getContext('2d');g.font='400 20px sans-serif';const v=w/g.measureText(t).width;return v>.5&&v<4?v:1}
// 아래 여백: 직접 고른 값이 없으면 비우지 않는다. 다른 앱 안에서 열려 아래가 실제로 잘릴 때만 잘린 만큼 비운다
let cut=0;function pad0(){const v=(st.game||{}).padB;return v!=null?v:cut}
new IntersectionObserver(es=>{const e=es[es.length-1],a=e.boundingClientRect,b=e.intersectionRect;if(!b.height)return;const c=Math.max(0,Math.round(a.bottom-b.bottom)),n=c>4&&c<a.height*.4?c:0;if(n!==cut){cut=n;if(live)window.size()}},{threshold:[...Array(41)].map((_,i)=>i/40)}).observe(app);
// ----- 배치: 띠를 아래에 둘 때와 오른쪽에 둘 때 중 당구대가 더 큰 쪽 -----
const BM=92,RM=88;
function size(){
 const AW=app.clientWidth,AH=app.clientHeight,mode=st.mode,port=AH>AW,dir=st.u2dir||'auto',low=mode==='sys'&&!port&&AH<460;
 // 세로 화면에서 당구대를 세울지: 게임은 큰 쪽, 연습은 폴드 접은 화면처럼 넓적하면 눕히고(12-24 사용자 요청 유지) 일반 휴대폰이면 세운다
 const rots=!port?[false]:dir==='v'?[true]:dir==='h'?[false]:mode==='game'?[true,false]:AH/AW<1.75?[false]:[true];
 const sys=mode==='sys',flat=port&&!rots[0],full=!!st.u2full&&!low&&!flat, /* 눕힌 당구대는 이미 폭을 꽉 채워 「크게」가 소용없다 */
  narrow=sys&&!full&&(low||port),bm=sys?(full?54:Math.round(Math.max(190,Math.min(250,AH*.29)))):BM,rm=narrow?112:sys&&!full?Math.max(172,Math.min(250,AW*.28)):RM;
 let best=null;for(const rot of rots)for(const side of['b','r']){const aw=AW-(side==='r'?rm:0),ah=AH-(side==='b'?bm:0),lw=rot?ah:aw,sh=rot?aw:ah,f=Math.max(sys?17:12,Math.min(sh,lw/2)*.03),k=Math.min((lw-2*f)/W,(sh-2*f)/H);
  if(k>0&&(!best||k>best.k*1.01))best={rot,side,f,k}}
 const{rot,side,f:fr,k}=best,slim=narrow&&side==='r',w=W*k+2*fr,h=H*k+2*fr,sw=rot?h:w,sh=rot?w:h,dpr=window.devicePixelRatio||1;
 const L=side==='b'?(AW-sw)/2:0,T=side==='r'?Math.max(0,(AH-sh)/2):0;
 cv.width=Math.round(sw*dpr);cv.height=Math.round(sh*dpr);Object.assign(cv.style,{width:sw+'px',height:sh+'px',position:'absolute',left:L+'px',top:T+'px'});
 geo={w,h,fr,k,rot,sw,sh,dpr};
 const dk=side==='b'?{l:0,t:sh,w:AW,h:AH-sh}:{l:sw,t:0,w:AW-sw,h:AH};
 Object.assign(d.style,{left:dk.l+'px',top:dk.t+'px',width:dk.w+'px',height:dk.h+'px'});
 const tall=side==='b'&&dk.h>=260,big=side==='b'?dk.h>=150&&(dk.w>=600||tall):dk.h>=600;
 d.className=[side,mode,big&&'big',tall&&'tall',mode==='free'&&side==='b'&&(tall||dk.w>=600)&&'chips',sys&&full&&'full',slim&&'slim',sys&&!slim&&side==='b'&&'snug',flat&&'flat',slim&&dk.h<275&&'tight',side==='r'&&dk.h<340&&'short'].filter(Boolean).join(' ');

 // 휴대폰의 글자 크기 설정이 크면 좁은 띠에서 글자가 잘리므로, 띠 안에서는 조금만 커지게 한다
 const z=textZoom();d.style.setProperty('--fz',Math.min(1,1.12/z));d.style.setProperty('--sz',slim?1:side==='r'?Math.min(1,Math.max(.72,dk.w/(215*z))):Math.min(1,1.15/z));
 d.slim=slim;d.flat=flat&&sys;d.snug=sys&&!slim&&side==='b';d.big=big;d.tall=tall;d.side=side;d.dh=dk.h;d.dw=dk.w;
 s.classList.toggle('side',!port);m.classList.toggle('side',!port);
 build();placePad();render(lastFrame);up()}
// ----- 띠 내용 -----
const NAV=`<div class="nav"><button data-a="home" aria-label="처음 화면">${ic('home')}</button><button data-a="menu" aria-label="메뉴">${ic('menu')}</button></div>`;
const wid=(k,lab,st)=>`<div class="w"><button class="o" data-a="${k}" aria-label="${lab}"><canvas></canvas><span class="t"></span></button>${st}</div>`;
const step=(a,b,la,lb)=>`<div class="st"><button data-a="${a}" aria-label="${la}">${ic('l')}</button><button data-a="${b}" aria-label="${lb}">${ic('r')}</button></div>`;
function build(){const mode=st.mode;if(vis===mode)return;vis=mode;closePad();s.hidden=true;m.hidden=true;
 const strip=s.querySelector('.strip');strip.append(q('sysGrp'),q('sysS'));
 if(mode==='game')d.innerHTML=`<div class="r1"><div class="sc"></div><div class="ms" aria-live="polite"></div><button data-a="shot" class="shb" aria-label="샷 종류"></button><button data-a="undo" aria-label="되돌리기">${ic('undo')}</button></div>${NAV}
  <div class="wg">${wid('th','두께 조절',step('th-','th+','두께 왼쪽으로','두께 오른쪽으로'))}${wid('tp','당점 조절',step('tp-','tp+','당점 시계 반대 방향','당점 시계 방향'))}<div class="w"><button class="o" data-a="pw" aria-label="세기 조절"><span class="t">세기</span><span class="n"></span></button><input type="range" min="1" max="10" step="1" aria-label="세기"></div></div><button class="go" data-a="go"></button>`;
 else if(mode==='free')d.innerHTML=`<div class="r1"><button class="one" data-a="prev" aria-label="앞 해법">${ic('l')}</button><button class="sm one" data-a="more"></button><button class="one" data-a="next" aria-label="다음 해법">${ic('r')}</button><div class="ch"></div><button data-a="mix" aria-label="새 배치">${ic('mix')}</button></div>${NAV}
  <div class="wg">${wid('more','두께 자세히','')}${wid('more','당점 자세히','')}<div class="w"><button class="o" data-a="more" aria-label="세기 자세히"><span class="t">세기</span><span class="n"></span><span class="t t2"></span></button></div></div><button class="go" data-a="go"></button>`;
 else{d.innerHTML=`<div class="bx"><div class="u2cal"></div></div>${NAV}<div class="wg"><button data-a="more">단계·설명</button><button data-a="full"></button></div><button class="go" data-a="go" hidden></button>`;d.querySelector('.bx').prepend(q('sysS'))}
}
let raf=0;const up=()=>{if(live&&!raf)raf=requestAnimationFrame(()=>{raf=0;if(live)paint()})};
const fitC=(c,w,h)=>{const r=devicePixelRatio||1;c.style.width=w+'px';c.style.height=h+'px';if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}return c.getContext('2d')};
// 그림 크기: 띠에 남는 높이에 맞춘다
const cvH=()=>{const c=d.querySelector('.wg .w');if(!c)return 30;const x=c.clientHeight-(d.big&&st.mode==='game'?50:0)-20,y=d.side==='r'?96:c.clientWidth;return Math.max(22,Math.min(110,x,y*.62))};
const sysPri=()=>[...q('sysS').querySelectorAll('button')].find(b=>!b.disabled&&(b.classList.contains('pri')||/background:\s*var\(--acc\)/.test(b.getAttribute('style')||'')));
function paint(){const mode=st.mode;if(vis!==mode||!d.firstChild)return;const go=d.querySelector('.go'),W2=d.querySelectorAll('.w');
 if(mode==='game'){const u=U(),i=u&&u.info();if(!i)return;d.querySelector('.sc').innerHTML=i.score;d.querySelector('.ms').innerHTML=i.msg;const b=d.querySelector('.shb');b.textContent=i.shot;b.setAttribute('aria-pressed',i.special);d.querySelector('[data-a=undo]').disabled=!i.undo;
  const h=cvH(),c=W2[0].querySelector('canvas'),t=W2[1].querySelector('canvas');fitC(c,Math.min(h*1.8,W2[0].clientWidth-4),h);u.paintTh(c);fitC(t,h,h);u.paintTp(t);
  W2[0].querySelector('.t').textContent=i.th;W2[1].querySelector('.t').textContent=i.tip;W2[2].querySelector('.n').textContent=i.pw;W2[2].querySelector('input').value=i.pw;go.textContent=i.done?'새 게임':'치기';go.disabled=i.busy;if(pad)paintPad()}
 else if(mode==='free'){const k=sols[sel],h=cvH(),n=sols.length;d.querySelector('.sm').innerHTML=k?`<b>${d.side==='r'?`<i>${k.name}</i> <i>${sel+1}/${n}${k.pr!=null?' · '+k.pr+'%':''}</i>`:`${sel+1}/${n} ${k.name} ${k.pr!=null?k.pr+'%':''}`}</b><span>${shotKind(k)==='일반'?'눌러서 자세히':shotKind(k)+' · 눌러서 자세히'}</span>`:`<b>${busy?'해법 찾는 중':n?'해법 고르기':'공을 끌어 놓으세요'}</b><span>${busy?(/\d+%|\d+\/\d+/.exec(q('msg').textContent)||[''])[0]:'눌러서 설정 보기'}</span>`;
  d.querySelectorAll('[data-a=prev],[data-a=next]').forEach(b=>b.disabled=n<2);const ch=d.querySelector('.ch');ch.innerHTML=n?sols.map((x,i)=>`<button data-i="${i}" aria-pressed="${i===sel}">${x.name}<b>${x.pr!=null?x.pr+'%':''}</b></button>`).join(''):`<button data-a="more">${busy?q('msg').textContent:'공을 끌어 놓고 해법 찾기를 누르세요'}</button>`;
  for(const[i,id,r]of[[0,'thk',1.44],[1,'tipc',1]]){const src=q(id),c=W2[i].querySelector('canvas'),w=Math.min(h*r,W2[i].clientWidth-4),g=fitC(c,w,w/r);g.clearRect(0,0,c.width,c.height);g.drawImage(src,0,0,c.width,c.height)}
  W2[0].querySelector('.t').textContent=k?(k.f.info.cushBefore?'빈쿠션':q('thkTxt').textContent):'두께';W2[1].querySelector('.t').textContent=k?clockTip(k.sd,VN(k.vt)).replace(' 방향',''):'당점';W2[2].querySelector('.n').textContent=k?k.sp+1+'/4':'–';W2[2].querySelector('.t2').textContent=k?SPN[k.sp]:'';
  go.textContent=busy?'계산 중':n?'공 굴리기':'해법 찾기';go.disabled=busy}
 else{const b=sysPri(),cal=d.querySelector('.u2cal'),src=q('fhBox')||q('dhBox')?null:q('colC').querySelector('[id$=Calc]'),li=src&&d.snug?[...src.querySelectorAll('li')].pop():null,ht=li?li.innerHTML:'',bx=cal.parentElement;
  if(cal.was!==ht){cal.was=ht;cal.innerHTML=ht}cal.hidden=false;if(bx.scrollHeight>bx.clientHeight+2)cal.hidden=true; // 남는 자리가 있을 때만 지금 문제의 계산을 한 줄 보여 준다
  d.querySelector('[data-a=full]').textContent=d.flat?'당구대 세우기':st.u2full?'문제 보기':'당구대 크게';d.querySelector('.wg [data-a=more]').textContent=d.slim?'설명':'단계·설명';go.hidden=!st.u2full||!b;if(b)go.textContent=b.textContent}}
// ----- 작은 조절 판(게임, 좁은 띠) -----
function closePad(){pad=null;if(p)p.hidden=true;d&&d.querySelectorAll('.o').forEach(b=>b.removeAttribute('aria-expanded'))}
function openPad(k){if(pad===k){closePad();return}pad=k;p.hidden=false;const H1=t=>`<div class="hd"><span>${t}</span><span class="v"></span><button data-a="padx" aria-label="닫기">${ic('x')}</button></div>`;
 p.innerHTML=k==='th'?H1('두께')+`<canvas data-c="th" role="img" aria-label="점선 공을 좌우로 끌기"></canvas><div class="k"><button data-a="th-" aria-label="두께 왼쪽으로">${ic('l')}</button><button data-a="fn-" aria-label="겨냥 미세 −0.2도">−0.2°</button><button data-a="fn+" aria-label="겨냥 미세 +0.2도">+0.2°</button><button data-a="th+" aria-label="두께 오른쪽으로">${ic('r')}</button></div>`
  :k==='tp'?H1('당점')+`<canvas data-c="tp" role="img" aria-label="공을 눌러 당점 정하기"></canvas><div class="k"><button data-a="tp-" aria-label="당점 시계 반대 방향">${ic('l')}</button><button data-a="tm-">팁−</button><button data-a="tm+">팁+</button><button data-a="tp+" aria-label="당점 시계 방향">${ic('r')}</button></div>`
  :k==='pw'?H1('세기')+'<input type="range" min="1" max="10" step="1" aria-label="세기">'
  :H1('샷 종류')+`<div class="k" style="flex-wrap:wrap">${U().shots().map(([id,n,o])=>`<button data-s="${id}" aria-pressed="${o}" style="flex:1 1 30%">${n}</button>`).join('')}</div>`;
 placePad();paintPad()}
function placePad(){if(!pad||!p||!d)return;const r=d.side==='r',w=Math.min(330,app.clientWidth-(r?d.dw:0)-12);p.style.width=w+'px';
 // 당구대 위에 잠깐 뜨므로 겨냥하는 길을 덜 가리게, 아래 띠면 띠 바로 위, 오른쪽 띠면 아래 구석
 p.style.left=(r?app.clientWidth-d.dw-w-6:(app.clientWidth-w)/2)+'px';p.style.bottom=(r?6:d.dh+4)+'px'}
function paintPad(){const u=U(),i=u&&u.info();if(!pad||!i)return;const v=p.querySelector('.v');if(v)v.textContent=pad==='th'?i.thL:pad==='tp'?i.tip:pad==='pw'?i.pw:'';const c=p.querySelector('canvas');
 if(c){if(pad==='th'){fitC(c,198,110);u.paintTh(c)}else{fitC(c,130,130);u.paintTp(c)}}const r=p.querySelector('input');if(r)r.value=i.pw}
// ----- 메뉴 -----
function openMenu(){const g=st.game||{},o=(a,t,on)=>`<button data-a="${a}"${on==null?'':` aria-pressed="${on}"`}>${t}</button>`,port=app.clientHeight>app.clientWidth,dir=st.u2dir||'auto';s.hidden=true;closePad();m.hidden=false;
 m.innerHTML=hdr(`메뉴 <small style="font-size:12px;font-weight:500">v${GAME.ver} · 새 화면 시험 중</small>`)+`<div class="g g3">${o('m-free','자유 해법',st.mode==='free')}${o('m-game','실전 게임',st.mode==='game')}${o('m-sys','시스템 연습',st.mode==='sys')}</div>
 ${port?`<div class="lb">세로 화면에서 당구대 방향</div><div class="g g3">${o('d-auto','알아서',dir==='auto')}${o('d-v','세우기',dir==='v')}${o('d-h','눕히기',dir==='h')}</div>`:''}
 <label>공·쿠션 소리<input type="range" id="u2vol" min="0" max="100" step="5" value="${g.vol!=null?g.vol:70}"></label><label>배경 음악<select id="u2bgm">${['끔','조용히','보통'].map((t,i)=>`<option value="${i}"${i===(g.bgm||0)?' selected':''}>${t}</option>`).join('')}</select></label>
 <label>화면 아래 여백 <small>(아래 단추가 잘릴 때)</small><select id="u2pad">${[[-1,'자동'],[0,'없음'],[24,'조금'],[56,'보통'],[90,'많이']].map(([v,t])=>`<option value="${v}"${v===(g.padB==null?-1:g.padB)?' selected':''}>${t}</option>`).join('')}</select></label>
 <div class="g">${st.mode==='game'?o('path','예상 경로',!!g.preview)+o('gset','핸디·저장·새 게임'):st.mode==='free'?o('line','경로 선',showLine)+o('more','해법 자세히·수구')+o('mix','새 배치'):o('more','단계·설명')}${document.documentElement.requestFullscreen?o('fs','전체 화면',!!document.fullscreenElement):''}${o('old','지금 앱 화면으로 보기')}</div>`;
 m.querySelector('#u2vol').oninput=e=>{st.game=st.game||{};st.game.vol=+e.target.value;save()};m.querySelector('#u2vol').onchange=()=>GAME.snd('b',2600);
 m.querySelector('#u2pad').onchange=e=>{const v=+e.target.value;st.game=st.game||{};st.game.padB=v<0?undefined:v;save();window.size()};
 m.querySelector('#u2bgm').onchange=e=>{st.game=st.game||{};st.game.bgm=+e.target.value;GAME.bgm();save()}}
// 좁은 띠에서 뺀 설명을 「설명」 판 맨 위에 그대로 보여 준다
function explain(){let x=s.querySelector('#u2ex');if(x)x.remove();if(!d.slim&&!d.snug)return;x=document.createElement('div');x.id='u2ex';x.className='box';
 for(const e of q('sysS').querySelectorAll('.res,p,ul,.stat,[style*="line-height:1.5"]'))if(e.textContent.trim()&&!e.parentElement.closest('.res,ul,[style*="line-height:1.5"]')){const c=e.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(i=>i.removeAttribute('id'));x.append(c)}
 if(x.childNodes.length)s.querySelector('.hdr').after(x)}
const fs=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{})};
function act(a){const u=U(),n=sols.length;
 if(a==='home'){if(busy||GAME.busy)return;closePad();showHome()}
 else if(a==='menu')m.hidden?openMenu():m.hidden=true;
 else if(a==='go'){closePad();if(st.mode==='game')u.shoot();else if(st.mode==='free')q('solve').click();else{const b=sysPri();b&&b.click()}}
 else if(a==='undo')u.undo();else if(a==='th'||a==='tp'||a==='pw'||a==='shot')openPad(a);else if(a==='padx')closePad();
 else if(a==='th-'||a==='th+')u.th16(a==='th+'?1:-1);else if(a==='tp-'||a==='tp+')u.tipStep(a==='tp+'?.5:-.5,0);else if(a==='tm-'||a==='tm+')u.tipStep(0,a==='tm+'?.5:-.5);else if(a==='fn-'||a==='fn+')u.fine(a==='fn+'?.2:-.2);
 else if(a==='prev'||a==='next'){if(n&&!busy)pick((Math.max(0,sel)+(a==='next'?1:n-1))%n,false)}
 else if(a==='mix'){m.hidden=true;q('rand').click()}else if(a==='more'){m.hidden=true;explain();s.hidden=false;s.scrollTop=0}
 else if(a==='full'&&d.flat)act('d-v0');else if(a==='full'){st.u2full=!st.u2full;save();window.size()}
 else if(a.startsWith('m-')){m.hidden=true;setMode(a.slice(2))}
 else if(a==='d-v0'){st.u2dir='v';st.u2full=false;save();window.size()} // 접은 폴드처럼 눕힌 화면에서 세우면 메뉴가 옆으로 가고 당구대가 커진다
 else if(a.startsWith('d-')){st.u2dir=a.slice(2);save();window.size();openMenu()}
 else if(a==='path'){st.game.preview=!st.game.preview;save();render();openMenu()}
 else if(a==='line'){q('line').click();openMenu()}
 else if(a==='gset'){m.hidden=true;u.openSheet(true)}
 else if(a==='fs'){m.hidden=true;fs()}
 else if(a==='old'){m.hidden=true;setUI(0)}}
// 새 화면과 지금 화면 바꾸기(개발자 모드 안에서)
function setUI(v){if(busy||GAME.busy)return;st.ui2=v;save();GAME.unmount();window.size();setMode(st.mode)}
function wire(){const h=e=>{const b=e.target.closest('button');if(!b&&d.slim&&e.target.closest('.bx .res')){act('more');return}if(!b||b.disabled)return;if(b.dataset.x!=null){m.hidden=true;return}if(b.dataset.i!=null){pick(+b.dataset.i,false);return}if(b.dataset.s){U().setShot(b.dataset.s);closePad();return}if(b.dataset.a)act(b.dataset.a)};
 for(const e of[d,p,m])e.addEventListener('click',h);
 for(const e of[d,p])e.addEventListener('input',x=>{if(x.target.type==='range')U().setPw(+x.target.value)});
 const drag=e=>{const c=e.target.closest('canvas[data-c]');if(!c||e.type==='pointermove'&&!e.buttons)return;if(e.type==='pointerdown')c.setPointerCapture(e.pointerId);U()[c.dataset.c==='th'?'thAt':'tipAt']({currentTarget:c,offsetX:e.offsetX,offsetY:e.offsetY})};p.addEventListener('pointerdown',drag);p.addEventListener('pointermove',drag)}
// 판이 열려 있을 때 당구대를 누르면 판만 닫고 겨냥은 그대로 둔다
q('colA').addEventListener('pointerdown',e=>{if(!live||e.target!==cv)return;if(pad||!s.hidden||!m.hidden){closePad();s.hidden=true;m.hidden=true;e.stopPropagation();e.preventDefault()}},true);
// 브라우저 주소창만큼 당구대가 작아지지 않게, 휴대폰에서는 처음 누를 때 전체 화면을 한 번 시도(설치형은 이미 전체 화면)
document.addEventListener('pointerup',()=>{if(!on()||fsTried||document.fullscreenElement||!matchMedia('(pointer:coarse)').matches||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||(st.game||{}).autoFs===false||!document.documentElement.requestFullscreen)return;fsTried=true;document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{})},true);
{const mo=new MutationObserver(up);for(const i of['solve','msg','pick','sysS'])mo.observe(q(i),{childList:true,subtree:true,characterData:true})}
return{on,sync,size,up,pad:pad0,setUI,tapCue(){if(live&&!d.big)openPad('tp')},get live(){return live}}})();
