// ===== 새 화면(v1.79, 개발자 모드에서만) =====
// 목표(12-24 사용자): 일반 휴대폰에서도 당구대가 화면의 가로나 세로를 꽉 채우게. 당구대 위에는 아무 단추도 두지 않는다.
// 당구대를 먼저 가장 크게 놓고, 남는 띠(아래 또는 오른쪽) 하나에 조작을 모두 모은다. 띠가 넓으면 조절 단추까지 펼치고, 좁으면 눌러서 여는 작은 판을 쓴다.
// 개발자 모드가 꺼져 있으면 on()이 false라 지금 화면(index.html의 size, game.js의 배치)이 그대로 쓰인다.
window.U2=(()=>{
const IC={eye:'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',home:'M4 11 12 4l8 7v9h-5v-6H9v6H4z',menu:'M4 7h16M4 12h16M4 17h16',undo:'M9 6 4 11l5 5M4 11h10a5 5 0 0 1 0 9h-3',l:'M15 5 8 12l7 7',r:'M9 5l7 7-7 7',mix:'M4 7h4l8 10h4M4 17h4l8-10h4',x:'M6 6l12 12M18 6 6 18'};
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
#u2d .t{font-size:12px;font-weight:700;white-space:nowrap}#u2d .n{font-size:20px;font-weight:800;color:#fff;line-height:1.1}
#u2d .st{display:none;gap:5px;width:100%;padding:0 5px 5px;box-sizing:border-box}#u2d .st button{flex:1 1 0;height:42px;background:#39424a}#u2d.big .st{display:flex}
#u2m input[type=range]{accent-color:#ffd84d;width:100%;min-height:40px;margin:0;touch-action:none}
#u2d .sc{display:flex;align-items:center;gap:6px;font-size:18px;font-weight:800;white-space:nowrap}#u2d .sc small{font-size:12px;font-weight:600;opacity:.8}#u2d .sc .pl{opacity:.55}#u2d .sc .pl.on{opacity:1;color:#ffd84d}#u2d .sc .dot{display:inline-block;width:10px;height:10px;border-radius:5px;margin-right:3px}#u2d .sc .sep{display:none}
#u2d .ms{flex:1 1 0;min-width:0;align-self:center;font-size:12px;font-weight:500;line-height:1.25;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;color:#cdd4da}#u2d .ms b{color:#ffd84d}
#u2d .r1 button{min-width:44px;font-size:13px}#u2d .sm{flex:1 1 0;flex-direction:column;gap:0!important;line-height:1.2;white-space:nowrap;overflow:hidden}#u2d .sm b{font-size:15px}#u2d .sm span{font-size:11px;font-weight:500;color:#cdd4da}
#u2d .ch{display:none;flex:1 1 0;gap:5px;flex-wrap:nowrap}#u2d .ch button{flex:1 1 0;flex-direction:column;gap:0;font-size:13px;line-height:1.25;word-break:keep-all;min-width:0}#u2d.chips .ch{display:flex}#u2d.chips .one{display:none!important}
#u2d .bx{grid-area:bx;overflow:auto;overscroll-behavior:contain}#u2d .bx #sysS{zoom:var(--sz,1);display:flex;flex-direction:row;flex-wrap:wrap;gap:5px}#u2d .bx #sysS .box{flex:1 1 100%;border:0;background:#20262b;padding:8px}
/* 아래 띠: 좁을 때 두 줄, 넓을 때 큰 조절 단추 */
#u2d.b{grid-template:"r1 r1 r1" 34px "nav wg go" minmax(0,1fr) / auto minmax(0,1fr) minmax(76px,24%)}
#u2d.b.big{grid-template:"r1 r1 r1" 40px "nav wg go" minmax(0,1fr) / auto minmax(0,1fr) 132px}#u2d.b.big .nav{flex-direction:column}#u2d.b.big .nav button{flex:1 1 0;width:50px}
#u2d.b.big.chips{grid-template-rows:50px minmax(0,1fr)}
#u2d.b.tall{grid-template:"r1 r1" 42px "wg wg" minmax(0,1fr) "nav go" 58px / auto minmax(0,1fr)}#u2d.b.tall .nav{flex-direction:row}#u2d.b.tall .nav button{width:52px;flex:none}
#u2d.b.tall.chips{grid-template-rows:auto minmax(0,1fr) 58px}#u2d.b.tall .ch{flex-wrap:wrap}#u2d.b.tall .ch button{flex:1 1 30%;min-height:54px}
/* 오른쪽 띠 */
#u2d.r{grid-template:"r1" auto "nav" 42px "wg" minmax(0,1fr) "go" 54px / minmax(0,1fr)}#u2d.r .r1{flex-wrap:wrap;justify-content:center}#u2d.r .nav button,#u2d.r .r1 button{min-width:0;flex:1 1 40%;height:40px;width:auto}
#u2d.r .wg{flex-direction:column}#u2d.r .ms{display:none}#u2d.r .sc{flex:1 1 100%;flex-direction:column;gap:0;line-height:1.15}#u2d.r .sm{order:-1;flex:1 1 100%!important;height:54px!important;white-space:normal}#u2d.r .nav button{height:42px}
#u2d .r1 .shb.why{background:#cf2e26;color:#fff;font-weight:800}
#u2d.r [data-a=mix],#u2d.r .o>.t2,#u2d.r .sm span{display:none}#u2d.r .sm b{font-size:14px;word-break:keep-all}#u2d .sm i{font-style:normal;display:inline-block;white-space:nowrap}#u2d.r.short .sm b{font-size:13px}#u2d.b:not(.big) .o>.t2{display:none}#u2d.r .go{font-size:17px;padding:0 2px}
/* 가로로 든 휴대폰처럼 낮은 오른쪽 띠: 그림을 빼고 글자만 두어 폭과 높이를 아낀다 */
#u2d.r.short{gap:4px;padding:4px}#u2d.r.short:not(.sys){grid-template:"r1" auto "nav" 36px "wg" minmax(0,1fr) "go" 46px / minmax(0,1fr)}#u2d.r.short .r1,#u2d.r.short .nav,#u2d.r.short .wg{gap:4px}#u2d.r.short .r1 button,#u2d.r.short .nav button{height:36px}#u2d.r.short .sm{height:42px!important}#u2d.r.short .go{font-size:16px}
#u2d.r.short .w canvas{display:none}#u2d.r.short .w>.o{flex-direction:row;gap:5px}#u2d.r.short .t{font-size:13px}#u2d.r.short .n{font-size:17px}#u2d.r.short .sc{font-size:16px}
/* 시스템 연습: 문제 칸을 띠 안에 */
#u2d.sys.b,#u2d.sys.b.big,#u2d.sys.b.tall{grid-template:"ti ti ti" 32px "bx bx bx" minmax(0,1fr) "nav wg go" 46px / auto minmax(0,1fr) auto}#u2d.sys .nav{flex-direction:row!important}#u2d.sys.b .nav button{width:50px!important;flex:none!important}
#u2d.sys.r{grid-template:"ti ti" auto "bx bx" minmax(0,1fr) "nav wg" 42px "go go" auto / 5fr 6fr}#u2d.sys.r .wg button{font-size:12px;line-height:1.15}#u2d.sys.r .wg{flex-direction:row}
#u2d.sys.full.b{grid-template:"ti ti ti" 26px "nav wg go" minmax(0,1fr) / auto minmax(0,1fr) auto!important}#u2d.sys.full.r .nav{flex-wrap:wrap}#u2d.sys.full.r{grid-template:"ti" auto "nav" auto "wg" minmax(0,1fr) "go" 54px / minmax(0,1fr)!important}#u2d.sys.full.r .wg{flex-direction:column}
#u2d.sys.full .bx{display:none}#u2d.sys.full.b.xs .nav button{width:42px!important}#u2d.sys.full.b.xs .go{font-size:15px;white-space:normal;width:76px;word-break:keep-all}#u2d.sys .wg button{font-size:13px;word-break:keep-all}#u2d.sys .go{padding:0 12px}#u2d.sys.full.r .go{font-size:14px;white-space:normal}
#u2d.sys.b.big:not(.tall):not(.full){grid-template:"ti nav" 46px "bx wg" minmax(0,1fr) / minmax(0,1fr) 190px}#u2d.sys.b.big:not(.tall) .nav button{flex:1 1 0!important}
/* 시스템 연습, 가로로 든 휴대폰: 좁은 띠에 식·보기·단추만 남기고 긴 설명은 「설명」 판에서 본다 */
#u2d.sys.r.slim{grid-template:"ti ti" auto "bx bx" minmax(0,1fr) "nav wg" 36px / 2fr minmax(0,1fr);gap:4px;padding:4px}#u2d.slim .nav{gap:4px}#u2d.slim .nav button{height:auto}#u2d.sys.r.slim.sp{grid-template:"ti ti" auto "bx bx" minmax(0,1fr) ". ." 42px ". ." 42px / minmax(0,1fr) minmax(0,1fr)}#u2d.sp :is(.nav,.wg){display:contents}#u2d.sys.sp .wg button{font-size:12px;padding:0 1px;line-height:1.2}#u2d.xs .wg .t{font-size:calc(11px/var(--tz,1));letter-spacing:-.08em}#u2d.slim [data-a=full],#u2d.slim .go{display:none!important}#u2d.sys.r.slim .wg button{font-size:13px}
#u2d.slim .bx #sysS{gap:4px}#u2d.slim .bx #sysS>*{flex:1 1 100%;min-width:0}#u2d.slim .bx #sysS .box{background:none;padding:0;border-radius:0}#u2d.slim .bx p,#u2d.slim .bx ul,#u2d.slim .bx .stat{display:none!important}
#u2d.slim .bx .res{font-size:0;margin:4px 0!important;min-height:0!important;line-height:1.25;cursor:pointer}#u2d.slim .bx .res b,#u2d.slim .bx .res b.big{font-size:14px;font-weight:800;line-height:1.25}#u2d.slim .bx .res b span{display:inline-block;white-space:nowrap}#u2d.slim .bx .res>span{font-size:12px}#u2d.slim .bx .big{font-size:20px}#u2d.slim .bx h4{font-size:12px;margin:0;text-align:center}
#u2d.slim .bx [style*="space-between"],#u2d.slim .bx [style*="auto minmax(0,1fr) auto"]{display:flex!important;flex-wrap:wrap;justify-content:space-between;gap:0 6px!important;font-size:12px!important}#u2d.slim .bx [style*="auto minmax(0,1fr) auto"]>.res{order:3;flex:1 1 100%}
#u2d.slim .bx [style*="px minmax(0,1fr)"]{display:block!important;font-size:12px!important;text-align:center}#u2d.slim .bx [style*="line-height:1.5"]{font-size:0!important;text-align:center}#u2d.slim .bx [style*="line-height:1.5"] b{font-size:13px}
#u2d.slim .bx .seg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}#u2d.slim .bx .seg:has(>:nth-child(5)){grid-template-columns:repeat(3,minmax(0,1fr))}#u2d.slim .bx .seg:not(.sg2):not(:has(>:nth-child(4)))>:nth-child(3){grid-column:1/-1}#u2d.slim .bx .seg button{min-height:30px;padding:0!important;font-size:12px;letter-spacing:-.05em;line-height:1.15;word-break:keep-all}#u2d.slim .bx .seg:has(>:nth-child(5)) button{font-size:14px}#u2d.slim .bx [style*="repeat("]:has(>:nth-child(5)){grid-template-columns:repeat(3,minmax(0,1fr))!important}
/* 답 글자가 길거나(−1.5, 3/8 1팁) 답을 고른 뒤에는 두 칸씩: 세 칸으로 나누면 글자가 단추 밖으로 넘친다(v2.20) */
#u2d.slim.slim.slim .bx .lw{grid-template-columns:repeat(2,minmax(0,1fr))!important}#u2d.slim.slim.slim .bx [style*="repeat("]:has(>.sbtn:disabled){display:flex!important}#u2d.slim.slim.slim .bx [style*="repeat("]>.sbtn:disabled{flex:1 1 0;min-width:0}#u2d.slim.slim.slim .bx .lw:not(:has(>.sbtn:disabled))>.sbtn:last-child:nth-child(odd){grid-column:1/-1}
/* 답을 고른 뒤에는 정답과 고른 답만 남기고, 나가기·다음은 늘 보이게 바닥에 붙인다 */
#u2d.slim .bx .sbtn:disabled:is([data-v],[data-a]):not([style*=background]){display:none}#u2d.slim .bx .g2{position:sticky;bottom:0;background:#14171a;padding-top:3px}
#u2d.slim .bx .g2,#u2d.slim .bx [style*="repeat("]{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px!important;margin:4px 0 0!important}#u2d.slim .bx .sbtn{min-height:36px!important;padding:0 1px;font-size:12px!important;letter-spacing:-.05em;margin-top:0!important}#u2d.slim .bx .sbtn[data-v],#u2d.slim .bx .sbtn[data-a],#u2d.slim .bx .sbtn[data-c],#u2d.slim .bx [style*="repeat("] .sbtn[data-t]{font-size:16px!important}
#u2d.slim .bx .box>.sbtn{width:100%;margin-top:4px!important}#u2d.slim .bx [style*="repeat("]:not(:has(>:nth-child(5)))>.sbtn:last-child:nth-child(odd){grid-column:1/-1}#u2d.slim .bx .sbtn[data-go=learn]{font-size:0!important}#u2d.slim .bx .sbtn[data-go=learn]::after{content:"나가기";font-size:12px}
#u2d.slim .bx:not(:has(#fhBox,#dhBox)) #sysS .box:has(.big){display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:0 6px}#u2d.slim .bx:not(:has(#fhBox,#dhBox)) .g2{flex:1 1 100%}#u2d.slim .bx .box.res:not(:has(b)),#u2d.slim .bx .box>.res:not(:has(b)){display:none}#u2d.slim .bx #sysS>.sbtn:not(.pri){flex:1 1 40%;order:2}#u2d.slim .bx #sysS>.box.res{order:3}#u2d.slim .bx #sysS>.sbtn{margin:0!important}
#u2d.slim.tight .bx [style*="px minmax(0,1fr)"]>span:first-child{display:none}#u2d.slim.tight .bx .seg button{min-height:28px}#u2d.slim.tight .bx .sbtn{min-height:32px!important}#u2d.slim.tight .bx .res{margin:2px 0!important}#u2d.slim.tight .bx .res b,#u2d.slim.tight .bx .res b.big{font-size:13px}
/* 세로 화면의 긴 오른쪽 띠(v2.01, 12-25 사용자: 메뉴가 위로 치우침): 고르기는 위, 식·질문은 가운데, 답과 단추는 손이 닿는 아래로 나누고 키운다. 자리가 남으면 숨겼던 설명도 보인다(txt). 넘치면 room()이 끈다 */
#u2d.slim.room .bx{display:flex;flex-direction:column;box-sizing:border-box;padding-top:var(--pt,0px)}#u2d.slim.room .bx :is(#fhBox,#dhBox):has(.seg)>:first-child{margin-top:auto!important}#u2d.slim.room .bx #sysS{flex:1 1 auto;display:flex;flex-flow:column nowrap}#u2d.slim.room .bx #sysS>*{flex:none}#u2d.slim.room .bx #sysS>:is(#fhBox,#dhBox){flex:1 1 auto;display:flex;flex-direction:column}
#u2d.slim.room .bx :is(#fhBox,#dhBox)>*{flex:none}#u2d.slim.room .bx :is(#fhBox,#dhBox)>.res:not(.res~.res){margin:auto 0!important}#u2d.slim.room .bx .res b,#u2d.slim.room .bx .res b.big{font-size:15px;line-height:1.35}#u2d.slim.room .bx .seg button{min-height:clamp(38px,calc(var(--dh,0)*.075px),50px)}#u2d.slim.room .bx .seg:has(>:nth-child(5)) button{font-size:16px}
#u2d.slim.room .bx .g2,#u2d.slim.room .bx [style*="repeat("]{gap:6px!important;margin-top:6px!important}#u2d.slim.room .bx .sbtn{min-height:50px!important}#u2d.slim.room .bx .sbtn[data-go=learn]::after{font-size:13px}#u2d.slim.room .bx .sbtn:is([data-v],[data-a],[data-c]):not([data-go]),#u2d.slim.room .bx [style*="repeat("] .sbtn[data-t]{font-size:18px!important}#u2d.slim.room .bx .box>.sbtn{margin-top:6px!important}
#u2d.slim.room .bx [style*="auto minmax(0,1fr) auto"]{display:grid!important;flex:1 1 auto!important;grid-template:auto minmax(0,auto)/1fr auto!important;align-content:stretch}#u2d.slim.room .bx [style*="auto minmax(0,1fr) auto"]>:not(.res){text-align:left;justify-self:start}#u2d.slim.room .bx [style*="auto minmax(0,1fr) auto"]>.res{grid-column:1/-1;align-self:center}#u2d.slim.room .bx .res{text-align:center}#u2d.slim.room .bx .g2{position:static}#u2d.slim.room.txt .bx .res{font-size:13px;font-weight:500;line-height:1.5;word-break:keep-all}#u2d.slim.room.txt .bx .res b{display:block;margin-bottom:6px}#u2d.slim.room.txt .bx .res b.big~b{display:inline;font-size:13px;margin:0}
/* 지금 고른 시스템 이름표(v2.07, 12-27 사용자: 고르는 과정이 복잡함). 띠 맨 위에 늘 보이고 누르면 모든 시스템이 있는 메뉴가 열린다. 단계 줄과 종류 줄은 메뉴로 옮겼다 */
body.u2 :is(#u2d,#u2s) :is(#fhNav,#dhNav,#sysGrp,#sysSel){display:none!important}
#u2d>.ti{grid-area:ti;flex-wrap:wrap;gap:0 8px;padding:3px 6px;line-height:1.2;background:#262c32;border-left:4px solid #ffc62e;border-radius:6px;overflow:hidden}#u2d .ti span{font-size:12px;font-weight:500;color:#cdd4da;white-space:nowrap}#u2d .ti b{font-size:15px;font-weight:800;white-space:nowrap}
#u2d.r .ti{flex-direction:column;flex-wrap:nowrap}#u2d.slim .ti{padding:3px 2px}#u2d.slim:not(.wide) .ti b{font-size:14px;letter-spacing:-.03em}#u2d.slim:not(.wide) .ti span{letter-spacing:-.05em}#u2d.slim.tight .ti{padding:1px 2px}#u2d.slim.tight .ti b{font-size:13px}#u2d.slim.tight .ti span{font-size:11px}
/* 낮은 가로 화면에서 넘칠 때: 이름표를 한 줄로, 단추도 조금 낮게 */
#u2d .ti em{display:none;font-style:normal;font-size:13px;font-weight:800;white-space:nowrap}#u2d.ti1 .ti :is(span,b){display:none}#u2d.ti1 .ti em{display:block}#u2d.slim.ti1 .bx .sbtn{min-height:30px!important}#u2d.slim.ti1 .bx .seg button{min-height:26px}#u2d.slim.ti1 .bx .res{margin:1px 0!important}#u2d.slim.ti1 .bx .g2,#u2d.slim.ti1 .bx [style*="repeat("]{margin-top:2px!important}#u2d.sys.r.slim.ti1{gap:3px;padding:3px 4px}
#u2d.sys .ti{background:#ffc62e;border-left-color:#ffc62e}#u2d.sys .ti :is(b,em){color:#15171a}#u2d.sys .ti span{color:#3a2f05;font-weight:700}#u2d.sys .wg>[data-a=more]{background:#3fb8e8;color:#10161a;font-weight:800}
#u2d .bx .seg.sg2 button{padding:0 2px;white-space:nowrap;letter-spacing:-.05em;font-size:14px}#u2d .bx .seg.sg2 .x:not([aria-pressed=true]){background:#33404a}#u2d.slim .bx .seg.sg2{grid-template-columns:repeat(2,minmax(0,1fr))!important}#u2d.slim .bx .seg.sg2 button{font-size:calc(13px/var(--tz,1))!important;letter-spacing:-.07em}#u2d .bx .sbtn.wd{letter-spacing:-.06em;white-space:nowrap}#u2d.slim:not(.wide) .bx #sysS .sbtn.wd[data-a]:not([data-go]){font-size:calc(12px/var(--tz,1))!important;padding:0;letter-spacing:-.08em}#u2d.slim.sp:not(.wide) .bx #sysS [style*="repeat("]:has(>.sbtn.wd){grid-template-columns:minmax(0,1fr)!important}#u2d.slim.sp:not(.wide) .bx #sysS .sbtn.wd[data-a]:not([data-go]){font-size:calc(15px/var(--tz,1))!important;min-height:42px!important;letter-spacing:-.04em}#u2d.snug.lean .bx #sysS .sbtn.wd{min-height:34px!important}#u2d.snug.lean .bx .seg.sg2 button{min-height:31px}#u2d.slim.sp:not(.wide) .bx .seg.sg2 button{min-height:36px}#u2d.slim:not(.sp) .bx .seg.sg2 button{min-height:25px}#u2d.big.snug .bx .seg.sg2:not(.flat *){grid-template-columns:repeat(8,minmax(0,1fr))!important}
#u2d.snug.lean .bx .sbtn{min-height:40px!important}#u2d.snug.lean .bx .res{font-size:0}#u2d.snug.lean .bx .res b{font-size:15px}#u2d.big.snug .bx .seg.sgk:not(.flat *){grid-template-columns:repeat(10,minmax(0,1fr))!important}#u2d.big.snug .bx .seg.sgk button{font-size:12.5px!important}@media(max-height:330px){#u2d.slim .bx .seg.sgk button{min-height:29px!important}}@media(min-width:800px) and (max-height:720px){#u2d #dhBox:has(>.opts) .sbtn{min-height:33px!important;padding-top:0!important;padding-bottom:0!important}}
/* 삼성 인터넷의 어두운 모드에서는 고른 단추의 흰 바탕이 어두워져 구별되지 않으므로 테두리로도 알린다 */
html.sbr #u2d [aria-pressed=true],html.sbr #u2p [aria-pressed=true],html.sbr #u2m [aria-pressed=true]{box-shadow:inset 0 0 0 3px #ff6a5c}
/* 시스템 연습, 아래 띠: 낱낱의 칸을 낮게 붙여 스크롤 없이 한눈에. 문제를 풀 때는 단계 줄을 접는다 */
#u2d.snug .bx #sysS .box{padding:6px 8px}#u2d.snug .bx #sysS p{display:none!important}#u2d.snug .bx .seg button{min-height:38px}#u2d.snug .bx .sbtn{min-height:42px!important}
#u2d.snug .bx .res{min-height:0!important;margin:4px 0!important;line-height:1.3}#u2d.snug .bx .res b{line-height:1.25}#u2d.snug .bx [style*="repeat("]{margin-top:4px!important}
#u2d.snug .bx .sbtn:disabled:is([data-v],[data-a]):not([style*=background]){display:none}#u2d.snug .bx .g2{position:sticky;bottom:0;background:#20262b;margin-top:4px!important}
#u2d.snug .bx:not(:has(#fhBox,#dhBox)) #sysS .box:has(.big){flex:1 1 90px;text-align:center}#u2d.snug .bx:not(:has(#fhBox,#dhBox)) #sysS h4{margin:0;font-size:13px}#u2d.snug .bx .box:has(.g2)>.big{font-size:28px}
#u2d.snug .bx:not(:has(#fhBox,#dhBox)) #sysS .box:has(.g2){flex:3 1 240px;display:grid;grid-template-columns:minmax(84px,1fr) 2fr;align-content:center;column-gap:8px}#u2d.snug .bx:not(:has(#fhBox,#dhBox)) .g2{grid-column:2;grid-row:1/4;margin:0!important;position:static}
#u2d.snug .bx #sysS>.sbtn{flex:1 1 28%;order:2}#u2d.snug .bx #sysS>.box.res{order:3;margin:0!important}#u2d .u2cal{display:none}#u2d.snug .u2cal{display:block;margin-top:5px;padding:6px 10px;background:#20262b;border-radius:9px;font-size:13px;font-weight:500;line-height:1.45;text-align:center;word-break:keep-all}#u2d.snug .u2cal:empty,#u2d.snug .u2cal[hidden]{display:none}
/* 작은 조절 판 */
/* 조절 판: 띠 안에서 누른 단추 둘레로 펼친다. col 좁은 오른쪽 띠, row 아래 띠 */
#u2p{position:absolute;z-index:12;box-sizing:border-box;padding:4px;background:#1b2025;border:1px solid #6b7680;border-radius:12px;box-shadow:0 6px 18px rgba(0,0,0,.55);color:#f5f6f3;font:700 14px/1.15 "Noto Sans KR",system-ui,sans-serif;display:flex;align-items:center;justify-content:space-between;gap:4px;overflow:hidden}#u2p[hidden]{display:none}
@keyframes u2pop{from{transform:scale(.35);opacity:0}}#u2p.pop{animation:u2pop .16s ease-out}@media (prefers-reduced-motion:reduce){#u2p.pop{animation:none}}
#u2p.col{flex-direction:column}#u2p.row{padding:5px 6px;gap:6px}#u2p canvas{touch-action:none;display:block;flex:none}#u2p .hd{display:flex;align-items:center;flex:none}#u2p .hd button{height:32px;background:#39424a}#u2p .v{color:#fff;font-weight:800}
#u2p .hd{display:grid;gap:3px;text-align:center}#u2p .hd button{height:30px;padding:0;font-size:12px;width:100%}#u2p .tb{letter-spacing:-.05em}
#u2p .tb[aria-pressed=true]{background:#ffd84d;color:#14171a}
#u2p.col{padding:3px 2px}#u2p.col .hd{width:100%;grid-template-columns:repeat(2,minmax(0,1fr))}#u2p.col .hd>[data-a=padx]{order:1}#u2p.col .v{order:2;grid-column:1/3;font-size:13px;white-space:nowrap;letter-spacing:-.05em;line-height:1.15}#u2p.col .k button{letter-spacing:-.05em;font-size:13px;padding:0}#u2p.col.low:not([data-k=shot]) .hd{grid-template-columns:repeat(3,minmax(0,1fr));align-items:center}#u2p.col.low .hd>[data-a=padx]{order:3}#u2p.col.low .hd button{height:30px}#u2p.col.low .k button{min-height:30px}#u2p.col.low{gap:2px}
#u2p.row .hd{width:88px;grid-template-columns:repeat(2,minmax(0,1fr));align-content:center}#u2p.row .hd>[data-a=padx]{order:1}#u2p.row .v{order:2;grid-column:1/3;font-size:13px;white-space:nowrap;letter-spacing:-.04em}#u2p.row[data-k=shot] .hd{grid-template-columns:minmax(0,1fr);width:62px}
#u2p .k{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;flex:none}#u2p.col .k{width:100%}#u2p.row .k{width:112px;grid-auto-rows:minmax(36px,56px);align-content:center;align-self:stretch}#u2p.row.nar{gap:5px}#u2p.row.nar .k{width:78px}#u2p.row.nar .hd{width:74px}#u2p.row.nar .k button{padding:0;font-size:13px;letter-spacing:-.05em}#u2p .k button{min-height:36px;background:linear-gradient(#4a555f,#343d45);font-size:14px}#u2p[data-k=pw] .k button{font-size:22px}
#u2p.row[data-k=shot] .k{flex:1 1 0;width:auto;grid-template-columns:repeat(3,minmax(0,1fr))}#u2p.col[data-k=shot] .k{flex:1 1 0;min-height:0;grid-template-columns:minmax(0,1fr)}#u2p.col[data-k=shot] .k button{min-height:0}#u2p.row[data-k=shot] .k.v4{grid-template-columns:repeat(3,minmax(0,1fr))}#u2p .k.v4 button{white-space:nowrap;padding-left:2px;padding-right:2px}#u2p .k button[aria-pressed=true]{background:#ffd84d;color:#14171a}/* 낮은 오른쪽 띠: 자리가 없어 처음 화면 단추 대신 보는 방향을 두고, 처음 화면은 메뉴에서 연다 */#u2d .nav .ey{display:none}#u2d.sys .nav .ey:not([hidden]){display:flex}#u2d.sys.r:not(.sp):not(.full) .nav:has(.ey:not([hidden])) [data-a=home]{display:none}#u2d .nav .ey[aria-pressed=true]{background:#ffd84d;color:#14171a}#u2d.short:not(.sys) .r1 .ey,#u2d.short:not(.sys) .nav [data-a=home]{display:none}#u2d.short:not(.sys) .nav .ey{display:flex}#u2d .r1 .ey[aria-pressed=true]{background:#ffd84d}
/* 세기 막대 10개. 삼성 인터넷의 어두운 모드는 웹 화면의 색을 바꿔, 켜진 칸은 어둡고 꺼진 칸은 밝게 보였다(12-26 사용자 사진). 캔버스는 바꾸지 않으므로 막대를 캔버스에 그리고, 숫자는 색이 남는 흰색으로 쓴다 */
.pwb{position:relative;box-sizing:border-box;width:calc(100% - 10px);height:20px;flex:none}#u2d .pwb canvas,#u2p .pwb canvas,.pwb canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
.pwb input[type=range]{position:absolute;inset:0;width:100%!important;height:100%;min-height:0!important;margin:0;opacity:0;-webkit-appearance:none;appearance:none;background:none;cursor:pointer;display:block!important}.pwb input::-webkit-slider-runnable-track{height:100%}.pwb input::-webkit-slider-thumb{-webkit-appearance:none;width:var(--tw,10px);height:100%}.pwb input::-moz-range-thumb{width:var(--tw,10px);height:100%;border:0}.pwb:has(input:focus-visible){outline:3px solid #ffd84d;outline-offset:2px;border-radius:4px}
#u2d .w .pwb{pointer-events:none;margin-bottom:4px}#u2d.big .w .pwb{pointer-events:auto;flex:1 1 50px;max-height:84px;min-height:36px;margin-bottom:8px;width:calc(100% - 18px)}#u2d .w .o[data-a=pw]{flex:0 0 auto;flex-direction:row;gap:6px;align-items:baseline}#u2d.short .w .pwb{display:none}#u2d.short .w .o[data-a=pw]{flex:1 1 auto;align-items:center}#u2d.big .w .o[data-a=pw]{padding-top:8px}#u2d .o[data-a=pw]>span{line-height:1.3}
#u2p .pwb{flex:1 1 0;align-self:stretch;height:auto}#u2p.col .pwb{width:100%;min-height:60px;max-height:120px}#u2p.row .pwb{min-width:90px}
/* 「치기」: 볼록한 단추, 누르면 들어간다 */
#u2d>.go,#u2d.sys>.go{position:relative;border-radius:12px;background:linear-gradient(180deg,#ff7a64 0,#ea4334 14%,#cf281f 52%,#a81812 100%);box-shadow:inset 0 1.5px 0 rgba(255,235,225,.75),inset 0 -2px 3px rgba(80,0,0,.45),0 4px 0 #6d0d09,0 7px 10px rgba(0,0,0,.55);margin-bottom:5px;text-shadow:0 1.5px 1px rgba(80,0,0,.65);transition:transform .07s,box-shadow .07s}
#u2d>.go::before{content:"";position:absolute;left:5%;right:5%;top:4px;height:38%;border-radius:9px 9px 50% 50%/9px 9px 100% 100%;background:linear-gradient(rgba(255,255,255,.42),rgba(255,255,255,.04));pointer-events:none}
#u2d>.go:active:not(:disabled){transform:translateY(4px);box-shadow:inset 0 2px 5px rgba(70,0,0,.6),0 0 0 #6d0d09,0 1px 3px rgba(0,0,0,.6)}#u2d>.go:disabled{opacity:1;filter:grayscale(.55) brightness(.7)}
/* 설명 판은 뒤의 당구대가 비쳐 보인다(v2.20, 12-30 사용자: 까만 화면이 당구대를 가려 답답함. v2.23에서 0.5→0.3). 글자는 밝게, 그림자를 둘러 어디서나 읽힌다 */
body.u2 #u2s{--mute:#d6dce1;--ink:#fff;--line:rgba(255,255,255,.3);background:rgba(10,13,16,.3);color:#fff;border-color:rgba(255,255,255,.35);text-shadow:0 0 2px #000,0 0 3px #000,0 1px 5px rgba(0,0,0,.9)}
body.u2:has(#u2s:not([hidden])) :is(#u2d,#u2p,#u2t){visibility:hidden}/* 뒤의 단추 글자까지 비치면 겹쳐 읽기 어렵다. 당구대만 비치게 */
body.u2 #u2s .box{background:rgba(10,13,16,.05);border-color:rgba(255,255,255,.22)}body.u2 #u2s :is(h1 b,h2 b,.c-red,.box h3 i){color:#ffb3a8}/* 옅은 판에서도 읽히게 밝은 붉은색(v2.23) *//* 제목 줄은 따로 진하게 하지 않는다. 글은 그 아래 칸에서만 움직여 제목과 겹치지 않는다(v2.21) */body.u2 #u2s{overflow:hidden;padding:0}body.u2 #u2s:not([hidden]){display:flex;flex-direction:column}body.u2 #u2s .hdr{position:static;flex:none;background:none;padding:6px 10px;border-bottom:1px solid rgba(255,255,255,.22)}body.u2 #u2s .hdr button{background:rgba(38,44,50,.6)}body.u2 #u2s .sb{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;padding:8px 10px 14px}body.u2 #u2s :is(button,select){text-shadow:none}
/* 설명 판, 메뉴 */
#u2s,#u2m{position:absolute;z-index:20;box-sizing:border-box;background:#14171a;color:#f5f6f3;border:1px solid #4a545d;overflow:auto;overscroll-behavior:contain;padding:0 10px 14px;border-radius:14px 14px 0 0;left:0;right:0;bottom:0;max-height:72%;font:500 15px/1.5 "Noto Sans KR",system-ui,sans-serif}
#u2s.side,#u2m.side{left:auto;top:0;width:min(400px,60%);max-height:none;border-radius:14px 0 0 14px}
#u2s[hidden],#u2m[hidden]{display:none}#u2s .hdr,#u2m .hdr{position:sticky;top:0;z-index:2;background:#14171a;display:flex;align-items:center;justify-content:space-between;padding:8px 0;font-size:17px;font-weight:800}
#u2s .hdr button,#u2m .hdr button{width:48px;height:40px;border:0;border-radius:9px;background:#262c32;color:#f5f6f3;display:flex;align-items:center;justify-content:center;cursor:pointer}
#u2s .strip,#u2s #colC{padding:0 0 10px}#u2s .strip{display:flex!important;flex-direction:row;flex-wrap:wrap}body.u2 #u2s #solve{display:none}#u2s .seg button{white-space:normal!important;word-break:keep-all;font-size:14px;line-height:1.2;padding:2px!important}
#u2m .g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:10px}#u2m .g3{grid-template-columns:repeat(3,minmax(0,1fr))}#u2m .g button{min-height:46px;font-weight:700;font-size:14px;line-height:1.25;word-break:keep-all}#u2m .ys{margin-bottom:12px;padding:8px 8px 2px;background:#20262b;border-radius:11px}#u2m .bs{margin-bottom:8px}#u2m .bs .yt{color:#7fe3a4}#u2m .yt{font-size:14px;font-weight:800;color:#ffd84d;margin:0 2px 5px}#u2m .ys small{display:block;font-size:12px;font-weight:500;opacity:.8}#u2m .ys button{background:#39424a}#u2m .ys [aria-pressed=true]{background:#f5f6f3}
#u2m .ys.lo{padding:6px 6px 1px}#u2m .lo .yg{display:grid;grid-template-columns:68px minmax(0,1fr);gap:6px;align-items:center}#u2m .lo .yt{font-size:13px;line-height:1.2;margin:0;word-break:keep-all}#u2m .lo .g{gap:5px;margin-bottom:5px}#u2m .lo .g button{min-height:36px;font-size:13px}#u2m .lo small{display:none}#u2m .md .yg{margin-bottom:9px}#u2m label{display:block;margin-bottom:8px}#u2m .lb{font-size:13px;color:#b4bcc3;margin:2px 0 5px}
#u2m select{width:100%;min-height:44px;font:inherit;font-size:16px;color:#f5f6f3;background:#262c32;border:0;border-radius:9px;padding:0 8px}
#u2t{position:absolute;z-index:9;transform:translateX(-50%);width:max-content;padding:6px 14px;border-radius:99px;background:rgba(12,16,20,.88);color:#fff;font:500 14px/1.3 "Noto Sans KR",system-ui,sans-serif;text-align:center;pointer-events:none}#u2t b{color:#ffd84d}body.u2 #u2s.nosol .strip{display:none}
#u2d .r1 .find{background:#f5f6f3;color:#14171a;font-size:16px;font-weight:800}#u2d.r .r1 .find b{font-size:15px}
#u2d.r.short.low.free{gap:3px;grid-template-rows:auto 32px minmax(0,1fr) 40px}#u2d.r.short.low.free .r1,#u2d.r.short.low.free .wg{gap:3px}#u2d.r.short.low.free .r1 button,#u2d.r.short.low.free .nav button{height:32px}#u2d.r.short.low.free .sm{height:34px!important}#u2d.r.short.low.free .sm b{font-size:12px;line-height:1.15}#u2d.r.short.low.free .find b{font-size:15px}
#u2d:not(.chips) .dt{display:none}#u2d.free .r1 .dt,#u2d.free .r1 .sm[data-a=more]{background:#cf2e26;color:#fff}#u2d.free .r1 .dt{min-width:52px;font-size:16px;font-weight:800}#u2d.free .r1 .sm[data-a=more] span{color:#fff}
/* 첫 화면(v1.83): 화면 전체가 당구대. 공이 굴러온 자취가 그대로 단추가 된다 */
body.u2 #home{display:block;padding:0;background:#17349c;--e:cubic-bezier(.2,.8,.2,1)}body.u2 #home[hidden]{display:none}body.u2 #homeTbl{animation:none!important;inset:0;margin:0}
body.u2 #home .hm{position:absolute;inset:0 0 var(--pb,0px);max-height:none;padding:calc(var(--rail)*1px + 20px) calc(var(--rail)*1px + 18px) calc(var(--rail)*1px + 6px);overflow:hidden;display:flex;flex-direction:column;align-items:stretch;text-align:left;font-family:"IBM Plex Sans KR","Noto Sans KR",system-ui,sans-serif}
body.u2 #home h1{margin:0;color:#fff;text-shadow:none;font-weight:700;letter-spacing:-.045em;line-height:1.02;font-size:calc(var(--t)*1px)}body.u2 #home h1 span{display:flex;overflow:hidden;padding-bottom:.08em;white-space:pre}body.u2 #home h1 span+span{font-weight:300;font-size:.62em;letter-spacing:-.02em}body.u2 #home h1 i{font-style:normal;display:block}
body.u2 #home p{display:none}body.u2 #home .hb{margin-top:auto;display:grid;grid-template-columns:minmax(0,1fr);gap:calc(var(--b)*.16px)}
body.u2 #home .hb button{all:unset;box-sizing:border-box;position:relative;display:grid;align-content:center;height:calc(var(--b)*1px);min-height:0!important;width:100%;padding:0 calc(var(--b)*1px + 8px) 0 calc(var(--b)*.42px);cursor:pointer;color:#10205e;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .18s var(--e)}
/* 단추의 바탕·공·글자는 캔버스(paintBtns)에 그린다: 삼성 인터넷의 어두운 모드는 CSS 색을 뒤집지만 캔버스는 그대로 둔다 */
body.u2 #home button>canvas{position:absolute;pointer-events:none;display:block}body.u2 #home button>.sl{z-index:-1}body.u2 #home .hb button>.bl{transition:transform .35s var(--e)}body.u2 #home .hb button>b,body.u2 #home .hb button>span,body.u2 #home #u2hb button>span{opacity:0!important;animation:none!important}
body.u2 #home .hb{position:relative;z-index:0}body.u2 #home .hb button b{color:inherit;font-weight:700;font-size:calc(var(--b)*.31px*var(--hz));line-height:1.2;letter-spacing:-.03em}body.u2 #home .hb button span{font-size:calc(var(--s)*1px*var(--hz));font-weight:500;line-height:1.3;opacity:.86;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.u2 #home .hb button:focus-visible{outline:3px solid #fff;outline-offset:3px;border-radius:99px}body.u2 #home .hb button:active{transform:scale(.97)}body.u2 #home .hb button:active>.bl{transform:translateX(-14px)}@media(hover:hover){body.u2 #home .hb button:hover>.bl{transform:translateX(-10px)}}
body.u2 #home .cred{margin:4px 0 0 auto;padding:10px 6px 10px 24px;text-shadow:none;color:#fff;opacity:.78;font-size:calc(11px*var(--hz));font-weight:500;letter-spacing:.3em;text-indent:.3em;white-space:nowrap}
body.u2 #home.side .hm{display:grid;grid-template:"t b" auto "a b" 1fr "c b" auto / minmax(0,1fr) minmax(0,1.02fr);column-gap:24px;padding-bottom:calc(var(--rail)*1px + 16px)}body.u2 #home.side h1{grid-area:t}body.u2 #home.side .hb{grid-area:b;margin:auto 0;width:100%;max-width:560px;justify-self:end}body.u2 #home.side .cred{grid-area:c;margin:0;padding:12px 12px 0 0;text-indent:0;justify-self:start}
body.u2 #home #u2hb{display:flex;flex-wrap:wrap;gap:8px;align-self:flex-start;margin-top:calc(var(--t)*.16px)}body.u2 #home #u2hb button{all:unset;box-sizing:border-box;position:relative;display:inline-flex;align-items:center;justify-content:center;padding:0 18px;height:44px;line-height:1;border-radius:99px;z-index:0;color:#fff;font-weight:700;font-size:calc(16px*var(--hz));letter-spacing:-.02em;white-space:nowrap;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}body.u2 #home #u2hb button[hidden]{display:none}body.u2 #home #u2hb button:active{opacity:.75}body.u2 #home #u2hb button:focus-visible{outline:3px solid #fff;outline-offset:3px}body.u2 #home.u2in #u2hb{animation:u2fade .5s ease-out .9s both}body.u2 #home.side #u2hb{grid-area:a;align-self:start;justify-self:start}
@keyframes u2up{from{transform:translateY(110%) rotate(5deg)}to{transform:none}}@keyframes u2slab{from{clip-path:inset(0 100% 0 0 round 99px)}to{clip-path:inset(0 0 0 0 round 0)}}@keyframes u2ball{from{left:calc(var(--b)*-1.5px)}}@keyframes u2fade{from{opacity:0}}@keyframes u2trk{from{letter-spacing:.9em;opacity:0}}
body.u2 #home.intro h1,body.u2 #home.intro .hb button,body.u2 #home.intro .cred{animation:none}
body.u2 #home.u2in h1 i{animation:u2up .75s var(--e) calc(.1s + var(--i)*.055s) both}body.u2 #home.u2in .hb button{animation:none}body.u2 #home.u2in .hb button>.sl{animation:u2slab .85s var(--e) var(--d) both}body.u2 #home.u2in .hb button>.bl{animation:u2ball .85s var(--e) var(--d) both}body.u2 #home.u2in .hb button>.tx{animation:u2fade .4s ease-out calc(var(--d) + .4s) both}body.u2 #home.u2in .cred{animation:u2trk 1.1s var(--e) 1.1s both}
body.u2 #home .c1{--d:.4s}body.u2 #home .c2{--d:.54s}body.u2 #home .c3{--d:.68s}
@media (prefers-reduced-motion:reduce){body.u2 #home *,body.u2 #home *::before,body.u2 #home *::after{animation:none!important;transition:none!important}}
`;
let live=false,d,p,s,m,pad=null,vis='',fsTried=false;
const app=document.querySelector('.app'),q=i=>document.getElementById(i),mk=(id,h,o={})=>{const e=document.createElement('div');e.id=id;e.innerHTML=h;Object.assign(e,o);app.appendChild(e);return e};
const on=()=>st.ui2!==0,U=()=>st.mode==='free'?HAND:GAME.u;
const hdr=t=>`<div class="hdr"><span>${t}</span><button data-x aria-label="닫기">${ic('x')}</button></div>`;
// 「예전 화면으로 보기」를 고른 뒤 돌아오는 단추: 첫 화면에 나온다
function backBtn(){let b=q('u2back');const need=st.ui2===0;if(!need){if(b)b.remove();return}if(b)return;b=document.createElement('button');b.id='u2back';b.textContent='새 화면으로 보기';b.style.cssText='display:block;margin:10px auto 0;padding:10px 18px;min-height:44px;border:1px solid #fff;border-radius:10px;background:#14171a;color:#fff;font:700 15px/1.2 "Noto Sans KR",system-ui,sans-serif;cursor:pointer';
 b.onclick=()=>setUI(1);document.querySelector('#home .hm').append(b)}
// 켜고 끄기: 원래 요소를 옮겨 쓰고, 끄면 제자리로 돌려놓는다
function sync(){const want=on();backBtn();if(want===live)return live;live=want;const strip=document.querySelector('.strip'),C=q('colC');
 document.documentElement.classList.toggle('u2',live);document.documentElement.classList.toggle('sbr',/SamsungBrowser/.test(navigator.userAgent));document.body.classList.toggle('u2',live);
 if(live){if(!q('u2css')){const e=document.createElement('style');e.id='u2css';e.textContent=css.replace(/#u2[dp][^{}]*\{[^{}]*\}/g,r=>r.replace(/(font-size:|font:600 )(\d+)px/g,'$1calc($2px*var(--fz,1))'));document.head.appendChild(e)}
  q('colA').classList.remove('stk','flat');d=mk('u2d','');p=mk('u2p','',{hidden:true});s=mk('u2s',hdr('자세히'),{hidden:true});m=mk('u2m','',{hidden:true});{const b=document.createElement('div');b.className='sb';b.append(strip,C);s.append(b)}new MutationObserver(()=>{if(st.mode==='sys')render()}).observe(s,{attributes:true,attributeFilter:['hidden']});homeOn();
  s.addEventListener('click',e=>{if(e.target.closest('[data-x]'))s.hidden=true});wire()}
 else{homeOff();pad=null;vis='';strip.append(q('sysGrp'),q('sysS'));app.append(strip,C);for(const e of[d,p,s,m])e.remove();for(const k of['position','left','top'])cv.style[k]=''}
 return live}
// 휴대폰 글자 크기 설정이 화면 글자를 몇 배로 키우는지 (캔버스 글자는 커지지 않으므로 견주어 잰다)
function textZoom(){const e=document.createElement('span'),t='가나다라마바사아자차';e.textContent=t;e.style.cssText='position:absolute;visibility:hidden;white-space:nowrap;font:400 20px sans-serif';document.body.append(e);const w=e.getBoundingClientRect().width;e.remove();const g=document.createElement('canvas').getContext('2d');g.font='400 20px sans-serif';const v=w/g.measureText(t).width;return v>.5&&v<4?v:1}
// 아래 여백: 직접 고른 값이 없으면 비우지 않는다. 다른 앱 안에서 열려 아래가 실제로 잘릴 때만 잘린 만큼 비운다
let cut=0;function pad0(){const v=(st.game||{}).padB;return v!=null?v:cut}
new IntersectionObserver(es=>{const e=es[es.length-1],a=e.boundingClientRect,b=e.intersectionRect;if(!b.height)return;const c=Math.max(0,Math.round(a.bottom-b.bottom)),n=c>4&&c<a.height*.4?c:0;if(n!==cut){cut=n;if(live)window.size()}},{threshold:[...Array(41)].map((_,i)=>i/40)}).observe(app);
// ----- 첫 화면: 세 번 쿠션을 돌아 두 공을 맞히는 샷을 되풀이해 보여 준다 -----
const CRED='LEE CHEOL SEONG',TITLE='<span>3쿠션</span><span>해법 연습</span>';
let hv=null,hraf=0,shown=false;
function homeOn(){const h=q('home').querySelector('h1');if(!q('u2font')){const l=document.createElement('link');l.id='u2font';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@300;500;700&display=swap';document.head.append(l)}
 h.setAttribute('aria-label','3쿠션 해법 연습');let n=0;h.innerHTML=TITLE.replace(/>([^<]+)</g,(_,t)=>'>'+[...t].map(c=>`<i aria-hidden="true" style="--i:${n++}">${c}</i>`).join('')+'<');q('home').querySelector('.cred').textContent=CRED;if(!q('u2ab')){const b=document.createElement('button');b.id='u2ab';b.innerHTML='<span>앱 소개</span>';b.onclick=()=>ABOUT.open();const n=document.createElement('button');n.id='u2in';n.innerHTML='<span>앱 설치 안내</span>';n.hidden=!INSTALL.show();n.onclick=()=>INSTALL.open();const r=document.createElement('div');r.id='u2hb';r.append(b,n);q('home').querySelector('.hb').before(r)}for(const b of q('home').querySelectorAll('.hb button,#u2hb button'))btnRO.observe(b);document.fonts?.addEventListener?.('loadingdone',paintBtns)}
function homeOff(){cancelAnimationFrame(hraf);hraf=0;hv=null;shown=false;const e=q('home'),h=e.querySelector('h1');h.removeAttribute('aria-label');h.textContent='3쿠션 해법 연습';e.querySelector('.cred').textContent='제작 : 이철성';e.classList.remove('u2in','side');btnRO.disconnect();document.fonts?.removeEventListener?.('loadingdone',paintBtns);for(const x of e.querySelectorAll('button>canvas'))x.remove();const b=q('u2hb');if(b)b.remove()}
// 첫 화면 단추 그리기. 글자 요소는 자리와 읽어 주기용으로 남겨 두고(투명), 같은 자리에 캔버스로 다시 그린다
const BTN={free:['#fbf6ea','#10205e','#fff','#f1e9d6','#a99c82'],game:['#e23a2e','#fff','#ff8d78','#e02a22','#7d0d12'],sys:['#ffc62e','#10205e','#ffe98f','#ffbd12','#a86300'],u2ab:['rgba(16,42,120,.72)','#fff'],u2in:['#fff','#10205e']};
const btnRO=new ResizeObserver(()=>paintBtns());
function paintBtns(){if(!live||q('home').hidden)return;const r=Math.min(3,devicePixelRatio||1),z=textZoom();
 for(const e of q('home').querySelectorAll('.hb button,#u2hb button')){const w=e.offsetWidth,h=e.offsetHeight,big=e.dataset.m,[bg,ink,l,m,k]=BTN[big||e.id];if(!w||!h)continue;
  const lay=(c,x,y,W,H)=>{let v=e.querySelector('.'+c);if(!v){v=document.createElement('canvas');v.className=c;v.setAttribute('aria-hidden','true');e.append(v)}v.style.left=x<0||c!=='bl'?x+'px':`calc(100% - ${w-x}px)`;v.style.top=y+'px';v.style.width=W+'px';v.style.height=H+'px';v.width=Math.round(W*r);v.height=Math.round(H*r);const g=v.getContext('2d');g.scale(r,r);g.translate(-x,-y);return g};
  const sh=(g,c,x,y,b)=>{g.shadowColor=c;g.shadowOffsetX=x*r;g.shadowOffsetY=y*r;g.shadowBlur=b*r},pill=(g,o)=>{const R=h/2-o;g.beginPath();g.arc(h/2,h/2,R,Math.PI/2,Math.PI*1.5);g.arc(w-h/2,h/2,R,-Math.PI/2,Math.PI/2);g.closePath()};
  {const g=lay('sl',-24,-14,w+48,h+50);if(big)sh(g,'rgba(5,12,60,.34)',0,10,22);g.fillStyle=bg;pill(g,0);g.fill();if(!big){g.lineWidth=1.5;g.strokeStyle=e.id==='u2in'?'#fff':'rgba(255,255,255,.8)';pill(g,.75);g.stroke()}}
  {const g=lay('tx',0,0,w,h);g.fillStyle=ink;g.textBaseline='alphabetic';for(const t of e.querySelectorAll('b,span')){const s=getComputedStyle(t),px=parseFloat(t.tagName==='B'?h*.31:big?q('home').style.getPropertyValue('--s'):16)*parseFloat(q('home').style.getPropertyValue('--hz'))*z;
    g.font=`${s.fontWeight} ${px}px ${s.fontFamily}`;if('letterSpacing'in g)g.letterSpacing=(t.tagName==='B'?-.03:big?0:-.02)*px+'px';g.globalAlpha=big&&t.tagName==='SPAN'?.86:1;
    let x=t.textContent,f=g.measureText(x),room=t.offsetWidth+1;if(f.width>room&&big){while(x&&g.measureText(x+'…').width>room)x=x.slice(0,-1);x+='…'}
    const a=f.fontBoundingBoxAscent??px*.9,d=f.fontBoundingBoxDescent??px*.25;g.fillText(x,t.offsetLeft,t.offsetTop+(t.offsetHeight+a-d)/2)}}
  if(big){const D=h*.82,X=w-h*.91,Y=h*.09,o=h*.3,cx=X+D/2,cy=Y+D/2,g=lay('bl',X-o,Y-o,D+2*o,D+2*o),c=()=>{g.beginPath();g.arc(cx,cy,D/2,0,7);g.fill()},G=(u,v,...st)=>{const a=g.createRadialGradient(X+u*D,Y+v*D,0,X+u*D,Y+v*D,Math.hypot(1-u,1-v)*D);for(const[p,x]of st)a.addColorStop(p,x);return a};
   sh(g,'rgba(20,10,30,.42)',-h*.05,h*.07,h*.14);g.fillStyle=G(.38,.32,[0,l],[.52,m],[1,k]);c();g.shadowColor='transparent';g.fillStyle=G(.34,.28,[0,'#fff'],[.05,'#fff'],[.24,'rgba(255,255,255,0)']);c()}}}
function home(c){const el=q('home'),w=innerWidth,h=parseFloat(document.documentElement.style.getPropertyValue('--vh'))||innerHeight,side=w>h*1.05,r=Math.min(2,devicePixelRatio||1),m=Math.min(w,h),rail=Math.round(Math.max(12,Math.min(26,m*.036))),z=textZoom();
 q('homeS').textContent='샷의 기본 · 파이브 앤 하프 등';el.classList.toggle('side',side);
 const b=side?Math.max(46,Math.min(112,h*.17)):Math.max(54,Math.min(84,h*.098)),V={rail,b,t:side?Math.min(w*.118,h*.24,160):Math.min(w*.21,h*.15,120),s:Math.max(12,Math.min(16,b*.2)),hz:Math.min(1,1.1/z)};V.t*=Math.min(1,1/z);for(const k in V)el.style.setProperty('--'+k,V[k]);
 if(!shown){shown=true;el.classList.remove('u2in');void el.offsetWidth;el.classList.add('u2in');hv=null}
 const key=[w,h,r].join();if(!hv||hv.key!==key){c.width=Math.round(w*r);c.height=Math.round(h*r);c.style.width=w+'px';c.style.height=h+'px';hv={...scene(w,h,r,rail,side),key,t0:hv?hv.t0:performance.now()+500}}
 paintBtns();if(!hraf)hraf=requestAnimationFrame(tick)}
// 움직이지 않는 바탕(나무 틀·포인트·천·조명)은 한 번만 그려 두고, 매번 공과 자취만 얹는다
function scene(w,h,r,rail,side){const bg=document.createElement('canvas');bg.width=Math.round(w*r);bg.height=Math.round(h*r);const g=bg.getContext('2d');g.scale(r,r);
 const G=(x0,y0,x1,y1,...cs)=>{const a=g.createLinearGradient(x0,y0,x1,y1);cs.forEach((c,i)=>a.addColorStop(i/(cs.length-1),c));return a},cu=rail*.62,e=rail+cu;
 g.fillStyle=G(0,0,w,h,'#0a7f93','#123c9e','#2a1a72');g.fillRect(rail,rail,w-2*rail,h-2*rail);
 g.fillStyle=G(0,0,w,h,'#12a5ad','#2060d6','#3a2ba6');g.fillRect(e,e,w-2*e,h-2*e);
 const L=g.createRadialGradient(w*.3,h*.24,0,w*.3,h*.24,Math.max(w,h)*.7);L.addColorStop(0,'rgba(190,255,240,.34)');L.addColorStop(.45,'rgba(120,200,255,.1)');L.addColorStop(1,'rgba(10,6,60,.3)');g.fillStyle=L;g.fillRect(e,e,w-2*e,h-2*e);
 g.fillStyle='rgba(4,10,50,.28)';g.fillRect(e,e,w-2*e,rail*.3);g.fillRect(e,e,rail*.3,h-2*e);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(rail,rail,w-2*rail,1);g.fillRect(rail,rail,1,h-2*rail);
 TBL.wood(g,0,0,w,h,rail,false);const dia=(x,y)=>TBL.pearl(g,x,y,Math.max(1.6,rail*.12)),nx=w>h?8:4,ny=w>h?4:8;for(let i=1;i<nx;i++)for(const y of[rail/2,h-rail/2])dia(rail+(w-2*rail)*i/nx,y);for(let i=1;i<ny;i++)for(const x of[rail/2,w-rail/2])dia(x,rail+(h-2*rail)*i/ny);
 // 길: 빨간 공을 맞고 긴 쿠션 → 짧은 쿠션 → 긴 쿠션 → 노란 공. 거울에 비춘 노란 공으로 곧은 선을 그어 접는다. (s 짧은 쪽, l 긴 쪽 비율)
 const br=Math.max(9,Math.min(22,Math.min(w,h)*.032)),x0=e+br,y0=e+br,iw=w-2*x0,ih=h-2*y0,pt=side?(s,l)=>[x0+l*iw,y0+s*ih]:(s,l)=>[x0+s*iw,y0+l*ih];
 const[q0,p,y]=side?[[.6,.02],[.82,.2],[.84,.36]]:[[.04,.51],[.4,.425],[.86,.45]],dx=2+y[0]-p[0],dy=2-y[1]-p[1];
 const at=t=>[p[0]+dx*t,p[1]+dy*t],fold=([a,b])=>pt(a>2?a-2:a>1?2-a:a,b>1?2-b:b),ts=[(1-p[0])/dx,(1-p[1])/dy,(2-p[0])/dx];
 const P=[pt(...q0),pt(...p),...ts.map(t=>fold(at(t)))],Y=pt(...y),u=(a,b)=>{const X=b[0]-a[0],Z=b[1]-a[1],n=Math.hypot(X,Z);return[X/n,Z/n]},v=u(P[4],Y);P.push([Y[0]-v[0]*2*br,Y[1]-v[1]*2*br]);
 const i1=u(P[0],P[1]),o1=u(P[1],P[2]),n=u([0,0],[i1[0]-o1[0],i1[1]-o1[1]]),red=[P[1][0]+n[0]*2*br,P[1][1]+n[1]*2*br],len=[0];for(let i=1;i<P.length;i++)len.push(len[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
 return{bg,r,w,h,br,P,Y,red,n,v,len,x0,y0,iw,ih}}
const clampBall=(S,p)=>[Math.max(S.x0,Math.min(S.x0+S.iw,p[0])),Math.max(S.y0,Math.min(S.y0+S.ih,p[1]))];
const T1=3.9,T2=6.2,T3=7.4; // 구르기 끝, 자취 사라지기 시작, 다음 샷
function drawHome(t){const S=hv,g=q('homeTbl').getContext('2d'),{P,len,br}=S,all=len[len.length-1];g.setTransform(1,0,0,1,0,0);g.drawImage(S.bg,0,0);g.setTransform(S.r,0,0,S.r,0,0);
 const go=x=>all*(1-Math.pow(1-Math.min(1,Math.max(0,x)/T1),1.75)),when=d=>T1*(1-Math.pow(1-d/all,1/1.75)),d=go(t),ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
 let k=1;while(k<len.length-1&&len[k]<d)k++;const f=(d-len[k-1])/(len[k]-len[k-1]),cue=[P[k-1][0]+(P[k][0]-P[k-1][0])*f,P[k-1][1]+(P[k][1]-P[k-1][1])*f];
 const back=ease((t-T2)/(T3-T2)),mv=(a,b)=>[a[0]+(b[0]-a[0])*back,a[1]+(b[1]-a[1])*back],push=(o,dir,t0,dist)=>{const m=dist*ease((t-t0)/1.3);return clampBall(S,[o[0]+dir[0]*m,o[1]+dir[1]*m])};
 const fade=t>T2?1-Math.min(1,(t-T2)/.7):1;
 if(t>0&&fade>0){g.lineCap=g.lineJoin='round';for(const[wd,c]of[[br*1.5,'rgba(255,255,255,.1)'],[Math.max(1.5,br*.16),'rgba(255,250,232,.85)']]){g.globalAlpha=fade;g.lineWidth=wd;g.strokeStyle=c;g.beginPath();g.moveTo(...P[0]);for(let i=1;i<k;i++)g.lineTo(...P[i]);g.lineTo(...cue);g.stroke()}
  [['#ff7d68',1],['#ffd34d',2],['#ffd34d',3],['#ffd34d',4],['#ffffff',5]].forEach(([c,i])=>{const a=(t-when(len[i]))/.9;if(a<0)return;g.fillStyle=c;if(i>1&&i<5){g.globalAlpha=fade;g.beginPath();g.arc(...P[i],br*.32,0,7);g.fill()}if(a<1){g.globalAlpha=(1-a)*.9;g.strokeStyle=c;g.lineWidth=br*.28*(1-a)+.5;g.beginPath();g.arc(...P[i],br*(1+ease(a)*(i===5?5:2.6)),0,7);g.stroke()}})}
 g.globalAlpha=1;drawBall(g,...mv(push(S.red,S.n,when(len[1]),br*1.7),S.red),br,COL.r);drawBall(g,...mv(push(S.Y,S.v,T1,br*1.6),S.Y),br,COL.y);drawBall(g,...mv(cue,P[0]),br,COL.w)}
function tick(now){hraf=0;if(!live||q('home').hidden){shown=false;return}if(!hv)return;if(matchMedia('(prefers-reduced-motion:reduce)').matches){drawHome(T1+1);return}
 let t=(now-hv.t0)/1e3;if(t>T3+.5){hv.t0=now;t=0}drawHome(Math.min(t,T3));hraf=requestAnimationFrame(tick)}
// ----- 배치: 띠를 아래에 둘 때와 오른쪽에 둘 때 중 당구대가 더 큰 쪽 -----
const BM=92,RM=88;
function size(){
 const AW=app.clientWidth,AH=app.clientHeight,mode=st.mode,port=AH>AW,dir=st.u2dir||'auto',low=mode==='sys'&&!port&&AH<460;
 // 세로 화면에서 당구대를 세울지: 게임은 큰 쪽, 연습은 폴드 접은 화면(폭 416, 비율 1.26~1.58)처럼 넓적하면 눕히고(12-24 사용자 요청 유지) 일반 휴대폰이면 세운다. 주소창이 보이는 브라우저는 360x620, 393x660쯤이라 1.75로 나누면 휴대폰도 눕혀져 당구대가 작아졌다(v1.92)
 const rots=!port?[false]:dir==='v'?[true]:dir==='h'?[false]:mode==='game'?[true,false]:AH/AW<(AW<400?1.3:1.6)?[false]:[true];
 const sys=mode==='sys',flat=port&&!rots[0],full=!!st.u2full&&!low&&!flat, /* 눕힌 당구대는 이미 폭을 꽉 채워 「크게」가 소용없다 */
  narrow=sys&&!full&&(low||port),bm=sys?(full?84:Math.round(Math.max(190,Math.min(250,AH*.29)))):BM,rm=narrow?112:sys&&!full?Math.max(172,Math.min(250,AW*.28)):RM;
 let best=null;for(const rot of rots)for(const side of['b','r']){const aw=AW-(side==='r'?rm:0),ah=AH-(side==='b'?bm:0),lw=rot?ah:aw,sh=rot?aw:ah,k=Math.min(lw/(W+2*TBL.RIM),sh/(H+2*TBL.RIM)),f=TBL.RIM*k; // 테두리도 실제 대대 비율

  if(k>0&&(!best||k>best.k*1.01))best={rot,side,f,k}}
 const{rot,side,f:fr,k}=best,slim=sys&&!full&&side==='r',w=W*k+2*fr,h=H*k+2*fr,sw=rot?h:w,sh=rot?w:h,dpr=window.devicePixelRatio||1;
 const L=side==='b'?(AW-sw)/2:0,T=side==='r'?Math.max(0,(AH-sh)/2):0;
 cv.width=Math.round(sw*dpr);cv.height=Math.round(sh*dpr);Object.assign(cv.style,{width:sw+'px',height:sh+'px',position:'absolute',left:L+'px',top:T+'px'});
 geo={w,h,fr,k,rot,sw,sh,dpr,flip:VIEW.flip(rot),box:{top:[L,T,sw,sh],eye:side==='b'?[0,0,AW,sh]:[0,0,sw,AH]}};
 const dk=side==='b'?{l:0,t:sh,w:AW,h:AH-sh}:{l:sw,t:0,w:AW-sw,h:AH};
 Object.assign(d.style,{left:dk.l+'px',top:dk.t+'px',width:dk.w+'px',height:dk.h+'px'});
 const tall=side==='b'&&dk.h>=260,big=side==='b'?dk.h>=150&&(dk.w>=600||tall):dk.h>=600;
 d.className=[side,mode,big&&'big',tall&&'tall',mode==='free'&&side==='b'&&(tall||dk.w>=600)&&'chips',sys&&full&&'full',slim&&'slim',slim&&(port||dk.h>=380)&&'sp',AW<380&&side==='b'&&'xs',sys&&!slim&&side==='b'&&'snug',flat&&'flat',slim&&dk.h<275&&'tight',side==='r'&&dk.h<(sys?340:400)&&'short',side==='r'&&mode==='free'&&dk.h<290&&'low'].filter(Boolean).join(' ');

 // 휴대폰의 글자 크기 설정이 크면 좁은 띠에서 글자가 잘리므로, 띠 안에서는 조금만 커지게 한다
 const z=textZoom();d.style.setProperty('--tz',z);d.style.setProperty('--dh',dk.h);d.style.setProperty('--pt',Math.round(Math.min(28,Math.max(0,dk.h-380)*.13))+'px');d.style.setProperty('--fz',Math.min(1,1.12/z));d.style.setProperty('--sz',slim?1:side==='r'?Math.min(1,Math.max(.72,dk.w/(215*z))):Math.min(1,1.15/z));
 d.slim=slim;d.flat=flat&&sys;d.wider=slim&&!low&&sh<AH-6; /* 폭 때문에 당구대가 더 못 커진 때만 「크게」가 소용 있다 */d.snug=sys&&!slim&&side==='b';d.big=big;d.tall=tall;d.side=side;d.dh=dk.h;d.dw=dk.w;
 s.classList.toggle('side',!port);m.classList.toggle('side',!port);
 build();placePad();render(lastFrame);up()}
// ----- 띠 내용 -----
const NAV=`<div class="nav"><button data-a="home" aria-label="처음 화면">${ic('home')}</button><button data-a="menu" aria-label="메뉴">${ic('menu')}</button></div>`;
const EYE=`<button data-a="view" class="ey" aria-label="당구대 보는 방향">${ic('eye')}</button>`;
const wid=(k,lab,st)=>`<div class="w"><button class="o" data-a="${k}" aria-label="${lab}"><canvas></canvas><span class="t"></span></button>${st}</div>`;
const step=(a,b,la,lb)=>`<div class="st"><button data-a="${a}" aria-label="${la}">${ic('l')}</button><button data-a="${b}" aria-label="${lb}">${ic('r')}</button></div>`;
// 세기 막대: 한 칸이 한 단계이고 갈수록 높아진다. 위에 투명한 슬라이더를 겹쳐 누르기·끌기·키보드가 모두 된다
const PWB=`<div class="pwb"><canvas aria-hidden="true"></canvas><input type="range" min="1" max="10" step="1" aria-label="세기"></div>`;
const bars=(e,v)=>{const b=e.querySelector('.pwb');if(!b)return;b.style.setProperty('--tw',b.clientWidth/10+'px');b.querySelector('input').value=v;
 const c=b.querySelector('canvas'),r=devicePixelRatio||1,w=Math.round(b.clientWidth*r),h=Math.round(b.clientHeight*r);if(!w||!h)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 const g=c.getContext('2d'),s=w/10,m=Math.max(1,s*.09);g.clearRect(0,0,w,h);for(let i=0;i<10;i++){const y=h*(.81-.09*i),x=i*s+m,W1=s-2*m,on=i<v;g.beginPath();g.roundRect?g.roundRect(x,y,W1,h-y,Math.min(3*r,W1/3)):g.rect(x,y,W1,h-y);g.fillStyle=on?`hsl(${54-5.5*i} 100% ${62-i*.6}%)`:'#3d4750';g.fill()}};
const KNOB=wid('th','두께 조절',step('th-','th+','두께 왼쪽으로','두께 오른쪽으로'))+wid('tp','당점 조절',step('tp-','tp+','당점 시계 반대 방향','당점 시계 방향'))+`<div class="w"><button class="o" data-a="pw" aria-label="세기 조절"><span class="t">세기</span><span class="n"></span></button>${PWB}</div>`;
function build(){const mode=st.mode;if(vis===mode)return;vis=mode;closePad();s.hidden=true;m.hidden=true;
 const strip=s.querySelector('.strip');strip.append(q('sysGrp'),q('sysS'));
 if(mode==='game')d.innerHTML=`<div class="r1"><div class="sc"></div><div class="ms" aria-live="polite"></div><button data-a="shot" class="shb" aria-label="샷 종류"></button><button data-a="undo" aria-label="되돌리기">${ic('undo')}</button>${EYE}</div>${NAV.replace('</div>',EYE+'</div>')}
  <div class="wg">${KNOB}</div><button class="go" data-a="go"></button>`;
 else if(mode==='free')d.innerHTML=`<div class="r1"><button class="one" data-a="prev" aria-label="앞 해법">${ic('l')}</button><button class="sm one"></button><button class="one" data-a="next" aria-label="다음 해법">${ic('r')}</button><div class="ch"></div><button data-a="more" class="dt" aria-label="해법 설명 보기">해법</button>${EYE}<button data-a="mix" aria-label="새 배치">${ic('mix')}</button></div>${NAV.replace('</div>',EYE+'</div>')}
  <div class="wg">${KNOB}</div><button class="go" data-a="go"></button>`;
 else{d.innerHTML=`<button class="ti" data-a="menu"></button><div class="bx"><div class="u2cal"></div></div>${NAV.replace('</div>',EYE+'</div>')}<div class="wg"><button data-a="more">설명</button><button data-a="full"></button></div><button class="go" data-a="go" hidden></button>`;d.querySelector('.bx').prepend(q('sysS'))}
}
// 글자 맞춤(v1.96, 12-25 사용자: 다른 휴대폰에서 해법 이름과 두께 글자가 잘림): 휴대폰의 글자 크기 설정, 브라우저의 글자 크기, 글꼴에 따라 폭이 달라지므로 실제로 재어 단추보다 넓을 때만 줄인다
const fits=new Map();let fnt=0;if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',()=>{fnt++;up()});
function fitT(root,sel){const z=d.style.getPropertyValue('--tz');for(const e of root.querySelectorAll(sel)){if(!e.offsetParent||!e.textContent)continue;const b=e.closest('button')||e,bw=b.clientWidth,key=[sel,z,fnt,d.className,p.className,bw,e.className,e.textContent].join('|');if(e.fitK===key)continue;e.fitK=key;let v=fits.get(key);
  if(v==null){const g=getComputedStyle(b),av=bw-(b.classList.contains('go')?6:Math.max(3,Math.min(8,parseFloat(g.paddingLeft))))*2,R1=document.createRange(),wd=()=>{R1.selectNodeContents(e);const q=R1.getBoundingClientRect().width,k=b.getBoundingClientRect().width/b.offsetWidth||1;return q/k};e.style.fontSize='';v='';
   if(wd()>av+.5){let x=parseFloat(getComputedStyle(e).fontSize);for(let i=0;i<4;i++){e.style.setProperty('font-size',x+'px','important');const w=wd();if(w<=av+.5)break;x*=Math.min(.98,av/w)}v=x+'px'}
   if(fits.size>400)fits.clear();fits.set(key,v)}
  v?e.style.setProperty('font-size',v,'important'):e.style.fontSize=v}}
// 긴 오른쪽 띠에서 칸을 넉넉히 쓴다. 설명까지 넣어 보고, 넘치면 설명을 빼고, 그래도 넘치면 예전처럼 좁게
function room(){const bx=d.querySelector('.bx'),box=q('fhBox')||q('dhBox'),C=['room','txt','wide','lean','ti1'];if(!bx)return;const sp=d.classList.contains('sp');if(!box||!d.slim&&!d.snug){d.classList.remove(...C);return}
 const key=[bx.clientWidth,bx.clientHeight,d.style.getPropertyValue('--tz'),fnt,q('sysS').textContent].join('|');if(d.roomK===key&&d.roomC===d.className)return;
 // 넉넉한 순서로 해 보고 처음으로 넘치지 않는 것을 쓴다.
 const wide=bx.clientWidth>=170,L=!d.slim?['','lean']:['room txt','room','','ti1'];
 for(const v of L){d.classList.remove(...C);if(v)d.classList.add(...v.split(' '));if(sp&&wide)d.classList.add('wide');if(bx.scrollHeight<=bx.clientHeight+1)break}
 d.roomK=key;d.roomC=d.className}
let raf=0;const up=()=>{if(live&&!raf)raf=requestAnimationFrame(()=>{raf=0;if(live){paint();fitT(d,'.ti b,.ti span,.ti em,.sm b,.sm span,.w .t,.go,.shb,.dt,.ch button,.wg>button,.bx .sbtn')}})};
const fitC=(c,w,h)=>{const r=devicePixelRatio||1;c.style.width=w+'px';c.style.height=h+'px';if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}return c.getContext('2d')};
// 그림 크기: 띠에 남는 높이에 맞춘다
const cvH=()=>{const c=d.querySelector('.wg .w');if(!c)return 30;const x=c.clientHeight-(d.big?50:0)-20,y=d.side==='r'?96:c.clientWidth;return Math.max(22,Math.min(110,x,y*.62))};
const sysPri=()=>[...q('sysS').querySelectorAll('button')].find(b=>!b.disabled&&(b.classList.contains('pri')||/background:\s*var\(--acc\)/.test(b.getAttribute('style')||'')));
// 두께·당점 그림과 세기: 실전 게임과 자유 해법이 같이 쓴다
function knobs(u,i,W2){const h=cvH(),c=W2[0].querySelector('canvas'),t=W2[1].querySelector('canvas');fitC(c,Math.min(h*1.8,W2[0].clientWidth-4),h);u.paintTh(c);fitC(t,h,h);u.paintTp(t);
 W2[0].querySelector('.t').textContent=i.th;W2[1].querySelector('.t').textContent=i.tip;W2[2].querySelector('.n').textContent=i.pw;bars(W2[2],i.pw)}
function paint(){const mode=st.mode;if(vis!==mode||!d.firstChild)return;for(const e of d.querySelectorAll('.ey')){e.setAttribute('aria-pressed',VIEW.eye);e.hidden=!VIEW.can}const go=d.querySelector('.go'),W2=d.querySelectorAll('.w');
 if(mode==='game'){const u=U(),i=u&&u.info();if(!i)return;d.querySelector('.sc').innerHTML=i.score;d.querySelector('.ms').innerHTML=i.msg;const b=d.querySelector('.shb');b.textContent=i.miss?'실패 원인':i.shot;b.classList.toggle('why',i.miss);b.setAttribute('aria-label',i.miss?'실패 원인과 해법 보기':'샷 종류');b.setAttribute('aria-pressed',!i.miss&&i.special);d.querySelector('[data-a=undo]').disabled=!i.undo;
  knobs(u,i,W2);go.textContent=i.done?'새 게임':'치기';go.disabled=i.busy;if(pad)paintPad()}
 else if(mode==='free'){const k=sols[sel],n=sols.length,u=U(),i=u.info(),sm=d.querySelector('.sm'),pc=(/\d+%/.exec(q('msg').textContent)||[''])[0];
  sm.dataset.a=n?'more':'find';sm.classList.toggle('find',!n&&!busy);sm.disabled=busy;
  sm.innerHTML=busy?`<b><i>해법 찾는 중</i> <i>${pc}</i></b>`:k?`<b>${d.side==='r'?`<i>${k.name}</i> <i>${sel+1}/${n}${k.pr!=null?' · '+k.pr+'%':''}</i>`:`${sel+1}/${n} ${k.name} ${k.pr!=null?k.pr+'%':''}`}</b><span>${shotKind(k)==='일반'?'눌러서 해법 보기':shotKind(k)+' · 눌러서 해법 보기'}</span>`:n?`<b><i>내 샷</i> <i>해법 ${n}개</i></b><span>화살표로 해법 다시 보기</span>`:'<b>해법 찾기</b>';
  d.querySelectorAll('[data-a=prev],[data-a=next]').forEach(b=>{b.hidden=!n;b.disabled=n<2&&sel>=0});d.querySelector('.dt').hidden=!n;const ch=d.querySelector('.ch');ch.innerHTML=n?sols.map((x,i)=>`<button data-i="${i}" aria-pressed="${i===sel}">${x.name}<b>${x.pr!=null?x.pr+'%':''}</b></button>`).join(''):busy?`<button disabled>해법 찾는 중 ${pc}</button>`:'<button class="find" data-a="find">해법 찾기</button>';
  knobs(u,i,W2);go.textContent=k?'공 굴리기':'치기';go.disabled=busy||i.busy;if(pad)paintPad()}
 else{const y=curSys(),ti=d.querySelector('.ti'),tx=`<span>${GRPN[y.group]||y.group}</span><b>${y.short||y.name}</b><em>${y.tag||y.short||y.name}</em>`;if(ti.was!==tx){ti.was=tx;ti.innerHTML=tx;ti.setAttribute('aria-label',`지금 연습: ${GRPN[y.group]||y.group}, ${y.short||y.name}. 다른 연습 고르기`)}
  room();const b=sysPri(),cal=d.querySelector('.u2cal'),src=q('fhBox')||q('dhBox')?null:q('colC').querySelector('[id$=Calc]'),li=src&&d.snug?[...src.querySelectorAll('li')].pop():null,ht=li?li.innerHTML:'',bx=cal.parentElement;
  if(cal.was!==ht){cal.was=ht;cal.innerHTML=ht}cal.hidden=false;if(bx.scrollHeight>bx.clientHeight+2)cal.hidden=true; // 남는 자리가 있을 때만 지금 문제의 계산을 한 줄 보여 준다
  d.querySelector('[data-a=full]').textContent=d.flat?'당구대 세우기':st.u2full?'문제 보기':'당구대 크게';go.hidden=!st.u2full||!b;if(b)go.textContent=b.textContent}}
// ----- 작은 조절 판(게임, 좁은 띠) -----
function closePad(){pad=null;if(p)p.hidden=true;d&&d.querySelectorAll('.o').forEach(b=>b.removeAttribute('aria-expanded'))}
const btn=k=>[...d.querySelectorAll(`[data-a=${k}]`)].find(e=>e.offsetParent);
const isL=k=>k==='shot'||k==='view'; // 단추 목록만 있는 판
function openPad(k){if(pad===k){closePad();return}pad=k;p.hidden=false;const X1=`<button data-a="padx" aria-label="닫기">${ic('x')}</button>`,H1=t=>`<div class="hd">${isL(k)?`<span>${t}</span>`:[['th','두께'],['tp','당점'],['pw','세기']].map(([a,n])=>`<button class="tb" data-a="${a}" aria-pressed="${a===k}">${n}</button>`).join('')}<span class="v"></span>${X1}</div>`;
 p.dataset.k=isL(k)?'shot':k;p.innerHTML=k==='th'?H1('두께')+`<canvas data-c="th" role="img" aria-label="점선 공을 좌우로 끌기"></canvas><div class="k"><button data-a="th-" aria-label="두께 왼쪽으로">${ic('l')}</button><button data-a="th+" aria-label="두께 오른쪽으로">${ic('r')}</button><button data-a="fn-" aria-label="겨냥 미세 −0.2도">−0.2°</button><button data-a="fn+" aria-label="겨냥 미세 +0.2도">+0.2°</button></div>`
  :k==='tp'?H1('당점')+`<canvas data-c="tp" role="img" aria-label="공을 눌러 당점 정하기"></canvas><div class="k"><button data-a="tp-" aria-label="당점 시계 반대 방향">${ic('l')}</button><button data-a="tp+" aria-label="당점 시계 방향">${ic('r')}</button><button data-a="tm-">팁−</button><button data-a="tm+">팁+</button></div>`
  :k==='pw'?H1('세기')+PWB+`<div class="k"><button data-a="pw-" aria-label="세기 줄이기">−</button><button data-a="pw+" aria-label="세기 늘리기">+</button></div>`
  :k==='view'?H1('방향')+`<div class="k v4">${VIEW.opts().map(([id,n,o])=>`<button data-w="${id}"${o==null?'':` aria-pressed="${o}"`}>${n.replace(' 돌리기','')}</button>`).join('')}</div>`
  :H1('샷 종류')+`<div class="k">${U().shots().map(([id,n,o])=>`<button data-s="${id}" aria-pressed="${o}">${n}</button>`).join('')}</div>`;
 placePad();const b=btn(k);if(b){const a=b.getBoundingClientRect(),c=p.getBoundingClientRect();p.style.transformOrigin=`${a.left+a.width/2-c.left}px ${a.top+a.height/2-c.top}px`;p.classList.remove('pop');void p.offsetWidth;p.classList.add('pop')}}
// 판은 띠 안에서만, 누른 단추 둘레로 펼친다. 당구대와 「치기」는 가리지 않아 조절하면서 겨냥선을 보고 바로 칠 수 있다
function placePad(){if(!pad||!p||!d)return;const go=d.querySelector('.go'),g=go.offsetParent?go:{offsetLeft:d.dw,offsetTop:d.dh},b=btn(pad),low=d.side==='r'||d.tall,x0=d.offsetLeft+(low&&d.side==='r'?1:3),y0=d.offsetTop+3,rw=(low?d.dw:g.offsetLeft)-(low&&d.side==='r'?2:6),rh=(low?g.offsetTop:d.dh)-6,col=rw<200||d.side==='r'&&rw<300, /* 펼친 폴드를 세로로 들면 띠가 200을 조금 넘어, 가로 판은 + 단추가 잘렸다 */w=Math.min(rw,col?rw:isL(pad)?380:pad==='th'?390:350),h=Math.min(rh,col?(isL(pad)?300:250):200);
 const a=b?b.getBoundingClientRect():null,o=app.getBoundingClientRect(),cx=a?a.left-o.left+a.width/2:x0+rw/2,cy=a?a.top-o.top+a.height/2:y0+rh/2,mid=(c,s,l,r)=>Math.max(l,Math.min(l+r-s,c-s/2));
 p.className=(col?'col':'row')+(col&&h<225&&w>108?' low':'')+(!col&&w<310?' nar':'')+(p.classList.contains('pop')?' pop':'');Object.assign(p.style,{width:w+'px',height:h+'px',left:mid(cx,w,x0,rw)+'px',top:mid(cy,h,y0,rh)+'px'});p.style.setProperty('--fz',Math.min(1,1.12/textZoom()));paintPad()}
function paintPad(){if(pad==='view'){fitT(p,'.tb,.k button');return}const u=U(),i=u&&u.info();if(!pad||!i)return;const v=p.querySelector('.v');if(v)v.textContent=pad==='th'?i.thL:pad==='tp'?i.tip:pad==='pw'?i.pw:'';bars(p,i.pw);fitT(p,'.tb,.k button');const c=p.querySelector('canvas[data-c]');
 if(c){const col=p.className.includes('col'),K=p.querySelector('.k'),hd=p.querySelector('.hd'),aw=col?p.clientWidth-6:p.clientWidth-hd.offsetWidth-K.offsetWidth-24,ah=col?p.clientHeight-hd.offsetHeight-K.offsetHeight-14:p.clientHeight-10;
  // 공 그림은 캔버스의 84%라 가장자리 빈 곳만큼 키워 자리를 다 쓴다
  if(pad==='th'){const w=Math.max(60,Math.min(aw,ah*2.3,230));fitC(c,w,w/2.05);u.paintTh(c)}else{const S=Math.max(50,Math.min(aw,ah,150))/.86;fitC(c,S,S);c.style.margin=-S*.07+'px';u.paintTp(c)}}}
// ----- 메뉴 -----
// 모든 시스템을 종류별로 묶어 한눈에(v2.07). 새 시스템은 registerSystem의 group으로 저절로 제자리에 들어간다
// 기본기(basic)는 시스템과 다른 칸에 모아 맨 위에 둔다(v2.12)
function sysList(){const A=SYSTEMS.filter(sysOpen),now=curSys().id;return[A.filter(y=>y.basic),A.filter(y=>!y.basic)].filter(L=>L.length).map((L,k,a)=>{const B=L[0].basic;return`<div class="ys${B?' bs':''}${app.clientHeight<460?' lo':app.clientHeight<800&&app.clientWidth<600?' lo md':''}">${(B?['기본기']:[...new Set(L.map(y=>y.group))]).map(g=>{const I=B?L:L.filter(y=>y.group===g),t=GRPN[g]||g;return`<div class="yg" role="group" aria-label="${t}"><div class="yt">${t}</div><div class="g${I.length>2?' g3':''}">${I.map(y=>`<button data-y="${y.id}" aria-pressed="${y.id===now}"><span>${B?y.tag:y.short||y.name}${(st.sd[y.id]||{}).passed?' ✓':''}${y.note?`<small>${y.note}</small>`:''}</span></button>`).join('')}</div></div>`}).join('')}</div>`}).join('')}
function openMenu(){const g=st.game||{},o=(a,t,on)=>`<button data-a="${a}"${on==null?'':` aria-pressed="${on}"`}>${t}</button>`,port=app.clientHeight>app.clientWidth,dir=st.u2dir||'auto';s.hidden=true;closePad();m.hidden=false;
 m.innerHTML=hdr(`메뉴 <small style="font-size:12px;font-weight:500">v${GAME.ver}</small>`)+`<div class="g g3">${o('m-free','자유 해법',st.mode==='free')}${o('m-game','실전 게임',st.mode==='game')}${o('m-sys','기본·시스템',st.mode==='sys')}</div>${st.mode==='sys'?sysList():''}
 ${!VIEW.can?'':`<div class="lb">당구대 보는 방향</div><div class="g">${VIEW.opts().map(([k,n,on])=>`<button data-w="${k}"${on==null?'':` aria-pressed="${on}"`}>${n}</button>`).join('')}</div>`}
 ${port?`<div class="lb">세로 화면에서 당구대 방향</div><div class="g g3">${o('d-auto','알아서',dir==='auto')}${o('d-v','세우기',dir==='v')}${o('d-h','눕히기',dir==='h')}</div>`:''}
 <label>공·쿠션 소리<input type="range" id="u2vol" min="0" max="100" step="5" value="${g.vol!=null?g.vol:70}"></label><label>배경 음악<select id="u2bgm">${['끔','조용히','보통'].map((t,i)=>`<option value="${i}"${i===(g.bgm||0)?' selected':''}>${t}</option>`).join('')}</select></label>
 <label>화면 아래 여백 <small>(아래 단추가 잘릴 때)</small><select id="u2pad">${[[-1,'자동'],[0,'없음'],[24,'조금'],[56,'보통'],[90,'많이']].map(([v,t])=>`<option value="${v}"${v===(g.padB==null?-1:g.padB)?' selected':''}>${t}</option>`).join('')}</select></label>
 <div class="g">${st.mode==='game'?(GAME.u.miss()?o('why','방금 실패한 원인'):'')+o('path','예상 경로',!!g.preview)+o('gset','핸디·저장·새 게임'):st.mode==='free'?o('hpath','예상 경로',HAND.preview)+o('line','경로 선',showLine)+o('more','해법·수구')+o('mix','새 배치'):o('more','설명')+(d.wider?o('full','당구대 크게'):'')}${document.documentElement.requestFullscreen?o('fs','전체 화면',!!document.fullscreenElement):''}${o('home','처음 화면')}${o('guide','사용 안내')}${o('old','예전 화면으로 보기')}</div>`;
 m.querySelector('#u2vol').oninput=e=>{st.game=st.game||{};st.game.vol=+e.target.value;save()};m.querySelector('#u2vol').onchange=()=>GAME.snd('b',2600);
 m.querySelector('#u2pad').onchange=e=>{const v=+e.target.value;st.game=st.game||{};st.game.padB=v<0?undefined:v;save();window.size()};
 m.querySelector('#u2bgm').onchange=e=>{st.game=st.game||{};st.game.bgm=+e.target.value;GAME.bgm();save()}}
// 좁은 띠에서 뺀 설명을 「설명」 판 맨 위에 그대로 보여 준다
function explain(){let x=s.querySelector('#u2ex');if(x)x.remove();if(!d.slim&&!d.snug)return;x=document.createElement('div');x.id='u2ex';x.className='box';
 for(const e of q('sysS').querySelectorAll('.res,p,ul,.stat,[style*="line-height:1.5"]'))if(e.textContent.trim()&&!e.parentElement.closest('.res,ul,[style*="line-height:1.5"]')){const c=e.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(i=>i.removeAttribute('id'));x.append(c)}
 if(x.childNodes.length)s.lastChild.prepend(x)}
const fs=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{})};
function act(a){const u=U(),n=sols.length;
 if(a==='home'){if(busy||GAME.busy)return;m.hidden=true;if(st.mode==='free')stopAnim();closePad();showHome()}
 else if(a==='why'||a==='shot'&&st.mode==='game'&&u.info().miss){m.hidden=true;closePad();WHY.open()} // 방금 실패했으면 다음 샷을 겨냥하기 전까지 샷 종류 자리에 「실패 원인」
 else if(a==='menu')m.hidden?openMenu():m.hidden=true;
 else if(a==='find'){closePad();if(!busy)solve()}
 else if(a==='go'){closePad();if(st.mode==='game')u.shoot();else if(st.mode==='free'){if(sel>=0)pick(sel);else u.shoot()}else{const b=sysPri();b&&b.click()}}
 else if(a==='undo')u.undo();else if(a==='th'||a==='tp'||a==='pw'||isL(a))openPad(a);else if(a==='padx')closePad();
 else if(a==='th-'||a==='th+')u.th16(a==='th+'?1:-1);else if(a==='tp-'||a==='tp+')u.tipStep(a==='tp+'?.5:-.5,0);else if(a==='tm-'||a==='tm+')u.tipStep(0,a==='tm+'?.5:-.5);else if(a==='pw-'||a==='pw+')u.setPw(Math.max(1,Math.min(10,u.info().pw+(a==='pw+'?1:-1))));else if(a==='fn-'||a==='fn+')u.fine(a==='fn+'?.2:-.2);
 else if(a==='prev'||a==='next'){if(n&&!busy)pick(sel<0?(a==='next'?0:n-1):(sel+(a==='next'?1:n-1))%n,false)}
 else if(a==='mix'){m.hidden=true;q('rand').click()}else if(a==='more'){m.hidden=true;explain();s.querySelector('.hdr span').textContent=st.mode==='free'?'해법':'자세히';s.classList.toggle('nosol',!sols.length);s.hidden=false;s.lastChild.scrollTop=0}
 else if(a==='full'&&d.flat)act('d-v0');else if(a==='full'){m.hidden=true;st.u2full=!st.u2full;save();window.size()}
 else if(a.startsWith('m-')){const w=st.mode;m.hidden=true;setMode(a.slice(2));if(a==='m-sys'&&w!=='sys'&&st.mode==='sys'&&(st.guide||{}).sys)openMenu()} // 시스템 연습으로 바꾸면 바로 고를 수 있게 목록을 이어 보인다. 처음 쓰는 안내가 뜰 때는 빼고
 else if(a==='d-v0'){st.u2dir='v';st.u2full=false;save();window.size()} // 접은 폴드처럼 눕힌 화면에서 세우면 메뉴가 옆으로 가고 당구대가 커진다
 else if(a.startsWith('d-')){st.u2dir=a.slice(2);save();window.size();openMenu()}
 else if(a==='path'){st.game.preview=!st.game.preview;save();render();openMenu()}
 else if(a==='hpath'){u.setPreview(!u.preview);openMenu()}
 else if(a==='line'){q('line').click();openMenu()}
 else if(a==='gset'){m.hidden=true;u.openSheet(true)}
 else if(a==='fs'){m.hidden=true;fs()}
 else if(a==='guide'){m.hidden=true;s.hidden=true;closePad();GUIDE.open()}
 else if(a==='old'){m.hidden=true;setUI(0)}}
// 새 화면과 지금 화면 바꾸기(개발자 모드 안에서)
function setUI(v){if(busy||GAME.busy)return;st.ui2=v;save();GAME.unmount();window.size();setMode(st.mode)}
function wire(){const h=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.x!=null){m.hidden=true;return}if(b.dataset.y){m.hidden=true;if(b.dataset.y!==curSys().id)FHU.go(b.dataset.y);return}if(b.dataset.i!=null){pick(+b.dataset.i,false);return}if(b.dataset.w){m.hidden=true;closePad();VIEW.set(b.dataset.w);up();return}if(b.dataset.s){U().setShot(b.dataset.s);closePad();return}if(b.dataset.a)act(b.dataset.a)};
 for(const e of[d,p,m])e.addEventListener('click',h);
 for(const e of[d,p])e.addEventListener('input',x=>{if(x.target.type==='range')U().setPw(+x.target.value)});
 const drag=e=>{const c=e.target.closest('canvas[data-c]');if(!c||e.type==='pointermove'&&!e.buttons)return;if(e.type==='pointerdown')c.setPointerCapture(e.pointerId);U()[c.dataset.c==='th'?'thAt':'tipAt']({currentTarget:c,offsetX:e.offsetX,offsetY:e.offsetY})};p.addEventListener('pointerdown',drag);p.addEventListener('pointermove',drag)}
// 메뉴나 설명이 열려 있을 때 당구대를 누르면 그것만 닫는다. 조절 판은 당구대를 가리지 않으므로 연 채로 겨냥할 수 있다
q('colA').addEventListener('pointerdown',e=>{if(!live||e.target!==cv)return;if(!s.hidden||!m.hidden){s.hidden=true;m.hidden=true;e.stopPropagation();e.preventDefault()}},true);
// 브라우저 주소창만큼 당구대가 작아지지 않게, 휴대폰에서는 처음 누를 때 전체 화면을 한 번 시도(설치형은 이미 전체 화면)
document.addEventListener('pointerup',e=>{if(!on()||fsTried||e.target.closest?.('#u2in,#ins')/* 설치 안내는 브라우저 메뉴가 보여야 따라 할 수 있다 */||document.fullscreenElement||!matchMedia('(pointer:coarse)').matches||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||(st.game||{}).autoFs===false||!document.documentElement.requestFullscreen)return;fsTried=true;document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{})},true);
{const mo=new MutationObserver(up);for(const i of['solve','msg','pick','sysS'])mo.observe(q(i),{childList:true,subtree:true,characterData:true})}
// 친 결과를 당구대 위에 잠깐 보여 준다(누르기를 막지 않음)
let tt=0;function toast(h){let e=q('u2t');if(!e){e=mk('u2t','');e.setAttribute('role','status')}e.innerHTML=h;e.style.left=cv.offsetLeft+geo.sw/2+'px';e.style.top=cv.offsetTop+geo.fr*1.6+'px';e.style.maxWidth=geo.sw-3*geo.fr+'px';e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,3200)}
return{on,sync,size,toast,home,textZoom,cred:()=>live?CRED:'제작 : 이철성',up,pad:pad0,setUI,tapCue(){if(live&&!d.big)openPad('tp')},get live(){return live}}})();
