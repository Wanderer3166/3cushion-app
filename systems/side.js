// ===== 옆돌리기 시스템 (장쿠션 → 단쿠션 → 장쿠션, 공을 먼저 맞힘): 볼 시스템 · 제자리 · 2대 1 =====
// 2026-12-30 추가. 화면 틀은 dh.js의 LINEKIT을 함께 쓴다.
// 자리: 1적구(노란 공)의 오른쪽 면을 맞고 위 장쿠션 → 오른쪽 단쿠션 → 아래 장쿠션. 칸은 모두 오른쪽 코너에서 센다. 수구가 1적구보다 오른쪽(2쿠션 쪽)이면 엇각 +, 왼쪽이면 빗각 −
//  볼: 1적구 위치값 v(한 칸 1, 5½의 10 라인) + 도착값 T(아래 장쿠션 반 칸 1) + 기울기 × 1.5 = 두께(8등분) + 회전(팁)
//  제자리: 1적구가 0.75·1·1.25·1.5칸이면 무회전 1·2·3·4두께, 2·2.5·3칸이면 절반 두께 1·2·3팁일 때 수구가 출발선으로 돌아온다. 도착 반 칸에 1
//  2대 1 출발(v2.22): 두께·팁으로 2쿠션을 같은 자리에 맞춰도 3쿠션은 기울기의 절반만큼 옮겨 간다(빗각 길게, 엇각 짧게). 절반은 앱 엔진으로 잰 값, 방향은 표은호 5aohJ5PcAXI와 뽠주TV lmTemUFtAxI(같은 샷이면 기울기 칸만큼)
//  2대 1: 1적구가 쿠션 근처이고 겨냥선이 직각이면 절반 두께 3팁으로 2쿠션이 1적구 칸의 절반. 2쿠션 반 칸에 1팁, 기울기 반 칸도 1
// 근거(레슨 영상의 말과 화면을 직접 확인, 2026-12-30)
//  볼: 양빵당구 2uLblJJ6cfQ(기울기 × 1.5), 달달한 30점 lQ8Bysw8AYQ(엇각 × 1, 빗각 × 2). 1적구·도착 숫자와 팁의 시각은 같음
//  제자리: 양빵당구 2uLblJJ6cfQ, 방수좋아 7k-WFXGIQg0(1.5·2·2.5·3칸 = 0·1·2·3팁이 같음)
//  2대 1: 야매당구쫑프로 8Omwjvh2u7A, 달달한 30점 K9EW0-J4Dg0가 같음
const SDR=(()=>{const HX=[.75,1,1.25,1.5,2,2.5,3];return{
 HX,
 slope:s=>1.5*s,
 ball:(v,T,s)=>v+T+1.5*s,
 home:x=>HX.indexOf(x)+1,            // 제자리 값: 4까지는 두께, 그 위는 절반 두께에 팁
 homeSum:(x,k)=>HX.indexOf(x)+1+k,   // k: 도착이 제자리보다 긴 반 칸 수
 second:x=>x/2,                      // 절반 두께 3팁의 2쿠션, 위 코너에서 센 칸
 third:x=>(7-x)/2,                   // 그때의 3쿠션 칸(볼 시스템으로 합 7)
 start:s=>-s/2,                      // 같은 2쿠션에서 3쿠션이 직각일 때보다 길어지는 칸
 two:(j,s)=>({th:4+2*Math.min(0,s),t:3+j+2*Math.max(0,s)}), // j: 2쿠션을 위로 올린 반 칸 수, s: 기울기 칸(반 칸씩)
 homeAt:x=>{const i=Math.max(1,HX.findIndex(a=>a>=x-1e-6));return i+(x-HX[i-1])/(HX[i]-HX[i-1])}, // 표 사이의 제자리 값
 // 같은 배치를 볼 시스템과 제자리로 읽은 값의 차이(볼 − 제자리)를 둘로 나눈다. x 1적구 칸, v 위치값, s 기울기, h 겨냥선이 아래 날과 만나는 칸, e 공 반지름(칸)
 //  볼 = v + 2T + 1.5s, 제자리 = 표(x) + 2(T − h)이므로 도착 T는 지워진다. seat 1적구 자리 눈금의 몫, tilt 기울기를 세는 법의 몫
 gap:(x,v,s,h,e)=>({seat:v+2*(x-e)-SDR.homeAt(x),tilt:1.5*s-2*(x-e-h)}),
 clock:t=>{const C=[0,.75,1.5,3,4],i=Math.min(3,Math.floor(t));return C[i]+(C[i+1]-C[i])*(t-i)}
}})();
if(typeof module!=='undefined')module.exports=SDR;
if(typeof registerSystem==='function')(()=>{
const{screen,ops,near,pick,shuf,clamp,tipBox}=LINEKIT,say=FHU.say,POW=[SPEEDS[1],SPEEDS[2],5000]; // 앞의 세기로 2쿠션까지 못 가면 다음 세기
const YEL='#ffd84d',PNK='#ff9d94',PUR='#e3b8ff',GRN='#5fe08a',SKY='#9be7ff',DARK='rgba(12,16,24,.86)',INK='#15171a',NOSE=R+1.5,LEN=H+2*DF,VIO='color:light-dark(#7a3fb0,#e3b8ff)';
const n1=v=>String(Math.round(v*100)/100),sg=s=>s>0?'+'+n1(s):s<0?'−'+n1(-s):'0',tn=t=>t===0?'무회전':t===.5?'반 팁':t%1?Math.floor(t)+'팁 반':t+'팁';
const kan=v=>{const i=Math.floor(v);return v===0?'코너':v%1===.5?(i?i+'칸 반':'반 칸'):n1(v)+'칸'};
const code=(th,t)=>th*10+t,uncode=c=>[Math.floor(c/10),c%10],lab=c=>{const[th,t]=uncode(c);return`${th}/8 ${tn(t)}`},mix2=(th,t)=>`두께 ${th}/8, ${tn(t)}`;
const TXT=t=>{const m=Math.round(SDR.clock(t)*60)||720;return t===0?'12시 무회전':t%1?tn(t):`${tn(t)} · ${Math.floor(m/60)||12}시${m%60?' '+m%60+'분':''}`};
const far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// ----- 자리 -----
// g: {o 1적구, s 기울기 칸, T 3쿠션 칸, u 2쿠션 칸(있으면 강의 자리), up 무회전의 상단 팁}
const upOf=s=>{const n=Math.hypot(LEN,s*D);return[-s*D/n,-LEN/n]}; // 겨냥선의 방향(위로)
const edge=g=>{const u=upOf(g.s);return{x:g.o.x-u[1]*R,y:g.o.y+u[0]*R}}; // 1적구에서 맞힐 쪽(오른쪽) 끝
const lineX=(g,y)=>{const e=edge(g);return e.x+(y-e.y)*g.s*D/LEN};
const thirdAt=T=>[clamp(W-T*D,R,W-R),H-R],redAt=T=>{const n=thirdAt(T);return{x:n[0]-85,y:n[1]-85}};
const cueAt=g=>{const r=redAt(g.T),e=edge(g);for(let k=2;k>=.8;k-=.1){const y=e.y+k*D,b={x:lineX(g,y),y};if(b.x>R+20&&b.x<W-R-20&&b.y<H-R-25&&far(b,r)>3.6*R)return b}return null};
const hitAt=(g,th)=>{const o=g.o,b=cueAt(g);if(!b)return null;const d=far(o,b),c=2*R*(1-th/8),a=Math.atan2(o.y-b.y,o.x-b.x)+Math.asin(c/d),k=Math.sqrt(d*d-c*c)-Math.sqrt(4*R*R-c*c);return{b,o,a,g:{x:b.x+Math.cos(a)*k,y:b.y+Math.sin(a)*k}}};
// 2쿠션까지는 엔진, 도착은 강의의 자리. 1적구를 맞고 위 장쿠션 → 오른쪽 단쿠션 순서가 아니면 null
const memo=new Map();
function track(g,th,t){const key=[g.o.x,g.o.y,g.s,g.T,g.u,th,t].join();if(memo.has(key))return memo.get(key);let out=null;const h=t>=0&&t<=4&&th>=1?hitAt(g,th):null;
 if(h){const a=SDR.clock(t)/6*Math.PI,n=t?3:g.up||3;for(const v of POW){const r=fast(h.b,h.a,v,n*Math.sin(a),3-n*Math.cos(a),[h.o],130,true,true);
  if(!out&&r&&r.path&&r.first===0&&r.info.cushBefore===0&&r.rails.slice(0,2).join('')==='01'){const p=[r.path[0]];let one=false;for(const q of r.path.slice(1)){p.push(q);if(q[1]<NOSE)one=true;else if(one&&q[0]>W-NOSE)break}
   const e2=p[p.length-1];if(g.u!=null)p[p.length-1]=[W-R,clamp(g.u*D,R,H-R)];
   const m=thirdAt(g.T),e=redAt(g.T),dx=e.x-m[0],dy=e.y-m[1],k=1-2*R/Math.hypot(dx,dy);if(e2[1]<H-1.2*R)out=[...p,m,[m[0]+dx*k,m[1]+dy*k]]}}}
 memo.set(key,out);return out}
// 그리는 길(v2.19, 12-30 사용자: 당점과 두께에 따른 진로가 일관성이 있는가). track은 2쿠션까지만 엔진이고 거기서 강의 자리로 꺾어, 나누는 방법마다 2쿠션과 꺾이는 각이 달랐다.
// 엔진은 강의보다 반 칸쯤 길게 구르므로, 옆 회전만 고쳐 도착(2대 1은 2쿠션)이 강의 자리에 닿는 진짜 길을 찾는다. 두께와 겨냥은 그대로. 부드러운 세기부터 쓴다
// 2쿠션 뒤의 선을 고르게 옮겨 끝이 m에 닿게 한다
const bend=(p,m)=>{let j=p.length-1;const e=p[j],f=[];while(j>0&&p[j][0]<=W-NOSE)j--;let L=0;for(let i=j;i<p.length;i++){if(i>j)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);f.push(L)}return p.map((q,i)=>i<=j?q:[q[0]+(m[0]-e[0])*f[i-j]/L,q[1]+(m[1]-e[1])*f[i-j]/L])};
const memo2=new Map();
function real(g,th,t){const key=[g.o.x,g.o.y,g.s,g.T,g.u,th,t].join();if(memo2.has(key))return memo2.get(key);const old=track(g,th,t);let best=null;
 if(old){const h=hitAt(g,th),a=SDR.clock(t)/6*Math.PI,n=t?3:g.up||3,s0=n*Math.sin(a),lo0=n*Math.cos(a)<-.01,two=g.u!=null,want=two?clamp(g.u*D,R,H-R):thirdAt(g.T)[0];
  for(const v of POW){const run=sd=>{const up=Math.min(t?3:n,Math.sqrt(Math.max(0,9-sd*sd))),r=fast(h.b,h.a,v,sd,3-(lo0?-up:up),[h.o],130,true,true);if(!r||!r.path||r.first!==0||r.info.cushBefore||r.rails.slice(0,two?2:3).join('')!==(two?'01':'012'))return null;
    let k=0;for(let i=1;i<r.path.length;i++){const[x,y]=r.path[i];if(k===0&&y<NOSE)k=1;else if(k===1&&x>W-NOSE){if(two)return{sd,p:r.path.slice(0,i+1),d:y-want};k=2}else if(k===2&&y>H-NOSE)return{sd,p:r.path.slice(0,i+1),d:x-want}}return null};
   const see=z=>{if(z&&(!best||Math.abs(z.d)<Math.abs(best.d)-1))best=z;return z};let pr=see(run(s0));
   for(let dir of[-1,1]){let q=pr;for(let i=1;i<=30&&Math.abs(best?best.d:9e9)>12;i++){const sd=s0+dir*i*.12;if(sd<-1.2||sd>3)break;const z=see(run(sd));if(z&&q&&z.d*q.d<0){let A=q,B=z;for(let j=0;j<8;j++){const m=see(run((A.sd+B.sd)/2));if(!m)break;m.d*A.d<0?B=m:A=m}break}q=z}}
   if(best&&Math.abs(best.d)<=12)break}}
 const m=thirdAt(g.T),e=redAt(g.T),dx=e.x-m[0],dy=e.y-m[1],k=1-2*R/Math.hypot(dx,dy),ok=best&&Math.abs(best.d)<=.2*D;
 // 회전만으로 다 못 맞춘 배치는 가장 가까운 길에서 마지막 선만 강의 자리로 옮긴다
 const out=best&&(ok||g.u==null)?[...g.u!=null?[...best.p.slice(0,-1),[W-R,clamp(g.u*D,R,H-R)],m]:bend(best.p,m),[m[0]+dx*k,m[1]+dy*k]]:old;if(out){out.real=!!ok;out.gap=best?best.d/D:null}memo2.set(key,out);return out}
// ----- 그리기 -----
const at=(q,p)=>[p.x<0?q.X(0)-q.o:p.x>W?q.X(W)+q.o:q.X(p.x),p.y<0?q.Y(0)-q.o:p.y>H?q.Y(H)+q.o:q.Y(p.y)];
const tag=(q,p,t,bg,fg,big)=>q.tag(...at(q,p),t,bg,fg,big);
const topAt=x=>({x:W-x*D,y:-DF}),botAt=x=>({x:W-x*D,y:H+DF}),sideAt=u=>({x:W+DF,y:u*D});
const ghost=(q,p)=>q.line([...Array(25)].map((_,i)=>({x:p.x+R*Math.cos(i*Math.PI/12),y:p.y+R*Math.sin(i*Math.PI/12)})),'rgba(255,255,255,.9)',1.5,[3,3]); // 맞는 순간의 수구 자리
const clip=P=>{const o=[];for(let i=0;i<=240;i++){const x=P[0].x+(P[1].x-P[0].x)*i/240,y=P[0].y+(P[1].y-P[0].y)*i/240;if(x>=-DF&&x<=W+DF&&y>=-DF&&y<=H+DF)o.push({x,y})}return o.length>1?[o[0],o[o.length-1]]:null};
const seen=g=>[-DF,H+DF].every(y=>lineX(g,y)>=0&&lineX(g,y)<=W);
const tagSpot=g=>{const b=cueAt(g),y=Math.min(b.y+D*.55,H-D*(geo.rot?.8:.45)),x=lineX(g,y),r=redAt(g.T),d=D*(geo.rot?.55:.95);return{x:clamp(x+d<W-D*.6&&!(Math.abs(x+d-r.x)<D*.8&&r.y-y<D*.6)?x+d:x-d,D*.7,W-D*.7),y}};
const BAR=H-45; // 기울기 막대는 틀의 도착 숫자와 겹치지 않게 천 위에
// 겨냥선. 칸은 틀의 포인트에서 세므로 포인트 줄까지 긋고, 옮겨 간 칸을 아래 틀에 막대로 보인다
function slopeDraw(q,g,text,bar=true){const P=clip([{x:lineX(g,-DF),y:-DF},{x:lineX(g,H+DF),y:H+DF}]);if(P)q.line(P,SKY,2,[7,6]);if(!text)return;
 if(bar&&g.s&&seen(g)){const a=lineX(g,-DF),b=lineX(g,H+DF);q.line([{x:a,y:-DF},{x:a,y:H+DF}],'rgba(155,231,255,.4)',1.5,[3,6]);q.line([{x:a,y:BAR},{x:b,y:BAR}],SKY,4);for(const x of[a,b])q.line([{x,y:BAR-30},{x,y:BAR+30}],SKY,3)}
 q.float(...at(q,tagSpot(g)),text,SKY,INK)}
const thick=th=>{const r=20,o=2*r*(1-th/8);return`<svg viewBox="0 0 88 44" role="img" aria-label="두께 8분의 ${th}" style="width:100%;max-width:88px"><circle cx="23" cy="22" r="${r}" fill="${COL.y}"/>${[1,2,3,4,5,6,7].map(i=>{const x=3+i*5,h=Math.sqrt(r*r-(x-23)**2);return`<path d="M${x} ${22-h}V${22+h}" stroke="#15171a" stroke-opacity=".35"/>`}).join('')}<circle cx="${23+o}" cy="22" r="${r}" fill="#fff" fill-opacity=".82" stroke="#15171a" stroke-width="1.2"/></svg>`};
const thicks=A=>`<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;text-align:center;font-size:13px;margin-bottom:6px">${A.map(th=>`<div>${thick(th)}<br><b>${th}/8</b></div>`).join('')}</div>`;
const res=(a,b)=>`<div class="res" aria-live="polite" style="margin-top:4px;min-height:44px"><b class="big">${a}</b>${b}</div>`,HINT='<p style="margin:4px 0 0;font-size:13px;color:var(--mute);text-align:center">세 공을 손으로 끌어 옮깁니다.</p>';
const TABS=[['sd-ball','볼 시스템','두루'],['sd-home','제자리','좁은 각'],['sd-two','2대 1','쿠션 근처']];
const V_YB='2uLblJJ6cfQ';
const tipWhy=(th,t,S)=>`${n1(S)} − ${th} = ${n1(t)}이므로 ${tn(t)}입니다.${t===0?' 회전 없이 상단만 칩니다.':t%1?' 앞뒤 팁의 가운데를 칩니다.':''}`;
const thickWhy=(th,S)=>S<=4&&th===Math.floor(S)?'합이 4까지면 두께로 다 씁니다.':th===5?'합이 8을 넘으면 회전이 모자라 두께를 5/8로 늘립니다.':th===4?'합이 4를 넘으면 절반 두께에 나머지를 회전으로 줍니다.':`합 ${n1(S)} 가운데 ${th}만큼을 두께로, 나머지를 회전으로 줍니다.`;
// 다른 시스템으로 다시 읽기: 1적구 자리의 위치값과 제자리 값
const vAt=o=>{let a=0,b=8;for(let i=0;i<30;i++){const c=(a+b)/2;vx(c,o.y)>o.x?a=c:b=c}return a},homeAt=SDR.homeAt;
const gapWhy=(a,b)=>{const d=Math.abs(a-b);return d<.35?'같은 답입니다.':d<.8?`차이 ${n1(Math.round(d*10)/10)}은 도착으로 반 칸이 안 됩니다.`:`${n1(Math.round(d*10)/10)} 차이가 나는 자리입니다. 앱의 물리 계산에는 작은 쪽이 더 가깝습니다. 까닭은 아래 「숫자가 다른 까닭」에 있습니다.`};
const byBall=(g,S)=>{const v=vAt(g.o),T=g.T*2,B=v+T+SDR.slope(g.s),f=x=>n1(Math.round(x*10)/10);return[`볼 시스템으로 읽으면 ${f(B)}`,`1적구 ${f(v)} + 도착 ${f(T)}${g.s?` ${g.s<0?'−':'+'} 기울기 ${n1(Math.abs(SDR.slope(g.s)))}`:''} = ${f(B)}입니다. ${gapWhy(B,S)}`]};
const SAME=()=>`<div class="box"><h3>두께와 회전을 바꿔도 같은 곳에 가나</h3><ul><li>합이 같으면 <b>얇게 + 회전 많이</b>로 쳐도, <b>두껍게 + 회전 적게</b>로 쳐도 거의 같은 곳에 갑니다. 물리 계산으로 부드럽게 굴리면 도착 차이가 평균 4분의 1칸입니다.</li><li><b>세게 치면</b> 이 차이가 반 칸 가까이로 벌어집니다. 그래서 부드럽게 칩니다.</li><li>두께 1/8과 1팁은 모두 도착 <b>반 칸</b>만큼입니다. 다만 3/8에서 4/8로 갈 때와 3팁에서 4팁으로 갈 때는 그 절반쯤만 늘어납니다. 고를 수 있으면 두께 1/8~3/8에 3팁 안쪽이 고릅니다.</li><li>세 시스템의 답도 대부분 반 칸 안에서 같습니다. 제자리의 0.75칸과 3칸에서는 볼 시스템이 1쯤 크게 나옵니다.</li></ul></div>`;
// 두 시스템의 숫자가 다른 까닭(v2.29, 12-31 사용자 요청). 숫자는 두 규칙과 앱의 물리 계산으로 잰 값: /mnt/project-files/mix/why.js
const WHYGAP=()=>`<div class="box" id="whyGap"><h3>볼 시스템과 제자리, 숫자가 다른 까닭</h3><p>차이는 <b>치는 세기가 아니라 자리를 읽는 눈금</b>에서 생깁니다. 두 식 모두 세기를 넣는 칸이 없습니다.</p><ul><li><b>1적구 자리의 눈금</b>: 볼 시스템은 한 칸에 1씩 고르게 셉니다. 제자리는 1칸 반까지는 4분의 1칸마다 1, 그 뒤로는 반 칸마다 1입니다. 그래서 1칸 반에서는 두 답이 같고, 볼 시스템이 0.75칸에서 0.9, 2칸에서 0.4, 3칸에서 1.2쯤 큽니다.</li><li><b>1적구의 높이</b>: 볼 시스템은 비스듬한 라인으로 읽어 높이에 따라 값이 바뀌고, 제자리는 코너에서 몇 칸인지만 봅니다.</li><li><b>기울기</b>: 볼 시스템은 한 칸에 늘 1.5입니다. 제자리는 겨냥선이 ${say('아래 장쿠션')}과 만나는 칸으로 셉니다. 1적구가 ${say('위 장쿠션')}에서 한 칸 떨어지면 기울기 한 칸에 0.2쯤, 두 칸 떨어지면 0.6쯤 벌어집니다.</li></ul>
<p style="margin:8px 0 0"><b>세기와 당점은 친 뒤의 도착을 바꿉니다.</b></p><ul><li>두 시스템 모두 부드럽게 치는 것을 기준으로 합니다. 앱의 물리 계산에서 초속 3.3m 대신 5.5m로 세게 치면 두께 1/8은 0.2칸, 2/8은 0.4칸, 3/8은 0.7칸쯤 길어집니다. 계산값으로 0.4에서 1.3이라 두 시스템의 차이만큼 큽니다.</li><li>제자리의 무회전은 12시 2팁, 볼 시스템은 12시 3팁이지만, 물리 계산에서는 도착이 0.05칸도 다르지 않았습니다.</li><li>차이가 클 때는 <b>작은 쪽</b>이 물리 계산에 더 가까웠습니다.</li></ul>
<p style="margin:8px 0 0">눈금이 왜 서로 다르게 정해졌는지는 강의에서 확인하지 못했습니다. 강사마다 자기 스트로크와 당구대에 맞춰 잡은 어림값이기 때문이라고 <b>짐작</b>합니다.</p></div>`;
if(typeof LINEKIT!=='undefined')LINEKIT.px.side={WHYGAP};
// o: id,name,tag,head,sub,keys{키:값들},z0,geoOf(z),sumOf(z)(없으면 답이 하나),oneOf(z),learn,drag(k,p,d,shift),rail(q,z,on),deal(H),guide,src
const TOLD=['half','land','third','u2']; // 당점을 알려 주고 도착을 묻는 문제(빨간 공은 감춘다)
function make(o){const ks=Object.keys(o.keys),id=z=>ks.map(k=>z[k]).join('/'),G=z=>o.geoOf(z);
 const TH=[1,2,3,4,5],ways=z=>{const g=G(z);if(!o.sumOf){const w=o.oneOf(z);return track(g,w.th,w.t)?[w.th]:[]}const S=o.sumOf(z);return TH.filter(th=>(th<5||S>8)&&track(g,th,S-th))};
 const tipFor=(z,th)=>o.sumOf?o.sumOf(z)-th:o.oneOf(z).t;
 const bestOf=z=>{const w=ways(z);if(!o.sumOf)return w[0];const S=o.sumOf(z),b=S>8?5:o.thin&&o.thin(z)?3:Math.min(4,Math.floor(S));return w.includes(b)?b:w[w.length-1]};
 const use=z=>z.th||bestOf(z); // 문제에서 칠 두께. 심화는 두께를 정해 주기도 한다
 const all=ks.reduce((A,k)=>A.flatMap(z=>o.keys[k].map(v=>({...z,[k]:v}))),[{}]);let good=null;
 const list=()=>good||(good=all.filter(z=>(!o.ok||o.ok(z))&&ways(z).length)),has=z=>list().some(a=>id(a)===id(z));
 const shift=(d,k,v)=>{if(k==='s'){const A=o.keys.s.filter(a=>has({...d,s:a}));if(A.length)d.s=near(A,v);return}
  // 옮기려는 자리로 갈 수 없는 기울기면 수구도 가까운 기울기로 함께 옮긴다
  const A=list().filter(a=>ks.every(n=>n===k||n==='s'||a[n]===d[n])),e=a=>Math.abs(a[k]-v)*10+Math.abs(a.s-d.s);if(A.length){const b=A.reduce((x,y)=>e(y)<e(x)?y:x);d[k]=b[k];d.s=b.s}};
 const fix=d=>{const w=ways(d);if(!w.includes(d.th))d.th=bestOf(d)},pathOf=(z,th)=>real(G(z),th,tipFor(z,th));
 const calc=z=>{const g=G(z),th=z.o?use(z):z.th,t=tipFor(z,th),p=pathOf(z,th)||[],i=p.findIndex((q,i)=>i&&q[1]<NOSE),e=p[i],u=p.slice(i+1).find(q=>q[0]>W-NOSE),c=o.calc(z,th,t);
  if(!e)return c;return{...c,tip:[TXT(t),c.tip||tipWhy(th,t,o.sumOf(z))],first:[`${say('위 장쿠션')} ${n1(Math.round((W-e[0])/D*10)/10)}칸쯤`,`${say('오른쪽 위 코너')}에서 셉니다. ${mix2(th,t)}으로 맞으면 가는 자리를 앱이 굴려서 구했습니다. 겨냥은 두께로 하고, 1쿠션은 맞게 맞았는지 볼 때 씁니다.${o.sumOf&&u?` 2쿠션은 ${say('오른쪽 단쿠션')} ${n1(Math.round(u[1]/D*10)/10)}칸쯤입니다.`:''}`]}};
 const spots=z=>{const g=G(z);return[['b',cueAt(g)],['o',g.o],['r',redAt(g.T)]]};
 screen({id:o.id,name:o.name,tag:o.tag,head:o.head,sub:o.sub,group:'옆돌리기 시스템',navName:'옆돌리기 종류',tabs:TABS,up:o.clk?0:o.up||3,clk:o.clk,tipText:TXT(0),src:o.src,srcNote:o.srcNote,
 tipOf:(d,it,r)=>{if(it&&!r&&!TOLD.includes(it.kind))return{text:'몇 팁?'};const z=it||d,t=it&&it.kind==='half'?3:tipFor(z,it?use(it):d.th);return{clk:t&&SDR.clock(t),up:t?0:o.up||3,text:TXT(t)}}, // 문제에서는 답이 되는 당점을 감춘다
 init(d){if(!has(d))Object.assign(d,o.z0,{th:0});fix(d)},
 path:d=>pathOf(d,d.th),
 act(d,a){if(a.th==null)return false;d.th=+a.th;return true},base:[cueAt(G(o.z0)),G(o.z0).o],
 learn:d=>{const w=ways(d);return o.learn(d,tipFor(d,d.th))+(w.length>1?`<div class="seg" role="group" aria-label="두께와 회전으로 나누는 방법" style="margin-top:6px">${w.map(th=>`<button data-th="${th}" aria-pressed="${th===d.th}" style="padding-left:2px;padding-right:2px;line-height:1.25">${th}/8<br>${tn(tipFor(d,th))}</button>`).join('')}</div>`:'')+HINT},
 grab(m,p){if(!m.d)return null;const c=spots(m.d).map(([k,b])=>[k,far(b,p)]).sort((a,b)=>a[1]-b[1])[0];return c[1]<D*.75?{k:c[0]}:null},
 drag(h,p,d){if(h.k==='b'){const e=edge(G(d));if(p.y-e.y>D*.4)shift(d,'s',(p.x-e.x)/(p.y-e.y)*LEN/D)}else o.drag(h.k,p,d,(k,v)=>shift(d,k,v));fix(d)},
 move:()=>null,
 face:z=>[cueAt(G(z)),G(z).o],dir(d,it){const z=d||it,h=hitAt(G(z),d?d.th:use(it));return[h.b,h.g]},
 drawLearn(q,d,me){const g=G(d),h=hitAt(g,d.th),p=pathOf(d,d.th),r=redAt(g.T);slopeDraw(q,g,o.slopeText(d),o.bar);o.rail(q,d,{all:true});if(me.shown)q.way(p,GRN);
  q.ball(h.o,COL.y);q.red([r.x,r.y]);ghost(q,h.g);return{b:h.b,key:o.id+id(d),soon:[p],balls:[h.o,r]}},
 drawQuiz(q,it,f,r,me){const g=G(it),h=hitAt(g,use(it)),e=redAt(g.T),hid=it.kind==='start'||TOLD.includes(it.kind);if(r||it.line)slopeDraw(q,g,r||it.lean?o.slopeText(it):'',o.bar);o.rail(q,it,{all:!!r,kind:it.kind,bare:it.adv&&!r});
  if(r&&me.shown)q.way(it.path,GRN);q.ball(h.o,COL.y);if(!hid||r)q.red([e.x,e.y]);if(r)ghost(q,h.g);return{b:h.b,key:o.id+'q'+me.q.i,soon:[it.path],balls:[h.o,...!hid||r?[e]:[]]}},
 deal(){return this.mix(o.deal)},hard:o.hard&&function(){return shuf(this.mix(o.hard))},
 mix(kinds){const out=[],bag=shuf([...list()]),take=f=>{const i=bag.findIndex(f);return bag.splice(i<0?0:i,1)[0]};
  const add=(z,x)=>{z={...z,...x};z.path=pathOf(z,use(z));out.push(z)},four=(a,c)=>[...new Set([a,...shuf(c)])].slice(0,4).sort((x,y)=>x-y);
  const shot=(f,say2,adv)=>{const z=take(f),S=o.sumOf(z),th=bestOf(z),t=S-th,bad=[];for(const h of[1,2,3,4])for(const u of[0,.5,1,1.5,2,2.5,3,4])if((t%1?true:u%1===0)&&Math.abs(h+u-S)>=1&&Math.abs(h+u-S)<=2)bad.push(code(h,u));
   add(z,{kind:'shot',line:!adv,o:four(code(th,t),bad),lab,ans:code(th,t),ask:adv?'값을 직접 읽고, 두께와 회전은?':'이 배치를 치는 두께와 회전은?',why:`${say2(z)}이므로 ${mix2(th,t)}입니다.`})};
  // 정해 준 두께로 칠 때의 회전
  const split=say2=>{const z=take(a=>ways(a).length>1&&!out.some(b=>b.kind==='split'&&o.sumOf(b)===o.sumOf(a))),S=o.sumOf(z),th=pick(ways(z).filter(h=>h!==bestOf(z))),t=S-th;add(z,{kind:'split',th,o:ops(t,shuf([t+1,t-1,t+2,t-2,t+.5,t-.5].filter(v=>v<=4)),.5,0),lab:tn,ans:t,ask:`두께를 ${th}/8로 치려면 회전은?`,why:`${say2(z)}, ${n1(S)} − ${th} = ${n1(t)}이므로 ${tn(t)}입니다.`})};
  kinds({add,take,four,shot,split,ways,tipFor,out});return out},
 calc,guide:o.guide});const me=SYSTEMS.find(x=>x.id===o.id);if(me)me._t.list=()=>[all.filter(z=>!o.ok||o.ok(z)).length,"안 되는 배치",...all.filter(z=>(!o.ok||o.ok(z))&&!has(z)).map(id)]}
const SPLIT=`<li>합이 <b>4까지</b>는 무회전으로 두께만 씁니다. 합 3이면 두께 3/8입니다.</li><li>4를 넘으면 두께 <b>4/8</b>(절반)에 남는 만큼 회전을 줍니다. 합 6이면 4/8에 2팁입니다.</li><li>합만 같으면 나누는 방법은 자유입니다. 5는 4/8에 1팁도, 3/8에 2팁도 됩니다.</li>`;
const CLK=['1팁은 <b>12시 45분</b>, 2팁은 <b>1시 30분</b>입니다.','3팁은 <b>3시</b>, 4팁은 <b>4시</b>입니다.','반대쪽으로 돌릴 때는 거울처럼 바꿉니다. 2팁은 10시 30분, 3팁은 9시, 4팁은 8시입니다.'];
// ===== 볼 시스템 =====
const vx=(v,y)=>{const a=topAt(v),b=v<=4?botAt(2*v):{x:-DF,y:(8-v)*D};return a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y)}; // 위치값 v의 라인
const ballNum=z=>`${z.v} + ${z.T} ${z.s<0?'−':'+'} ${n1(Math.abs(SDR.slope(z.s)))} = ${n1(SDR.ball(z.v,z.T,z.s))}`,ballCalc=z=>FHU.eq(n1(SDR.ball(z.v,z.T,z.s)),`1적구 ${z.v}`,`+ 도착 ${z.T}`,z.s&&`${z.s<0?'−':'+'} 기울기 ${n1(Math.abs(z.s))} × 1.5`);
make({id:'sd-ball',tag:'옆돌리기 볼 시스템',name:'옆돌리기 볼 시스템',head:'<b>옆돌리기</b> 볼 시스템',sub:'세 값을 더한 만큼 두께와 회전을 줍니다.',
 keys:{v:[1,2,3,4,5,6],T:[0,1,2,3,4,5],s:[-2,-1,0,1,2]},z0:{v:3,T:2,s:-1},
 ok:z=>{const S=SDR.ball(z.v,z.T,z.s);return S>=1&&S<=9},thin:z=>z.s<0&&SDR.ball(z.v,z.T,z.s)>=4&&SDR.ball(z.v,z.T,z.s)<=6, // 빗각에서 절반 두께는 옆으로 퍼지기 쉬워 얇게
 geoOf:z=>({o:{x:vx(z.v,D),y:D},s:z.s,T:z.T/2}),sumOf:z=>SDR.ball(z.v,z.T,z.s),slopeText:z=>'기울기 '+sg(z.s)+'칸',
 learn:z=>res(ballNum(z),`1적구 ${z.v}, 도착 ${z.T}, 기울기 ${z.s?`${sg(z.s)}칸 × 1.5`:'0'}`),
 calc:(z,th)=>{const S=SDR.ball(z.v,z.T,z.s),g={o:{x:vx(z.v,D),y:D},s:z.s,T:z.T/2},x=(W-g.o.x)/D,hm=z.s<=0&&x>=.75&&x<=3?homeAt(x)+2*(g.T-(W-lineX(g,H))/D):null;return{read:[`1적구 ${z.v}, 도착 ${z.T}, 기울기 ${sg(z.s)}칸`,`노란 공은 ${say('위 장쿠션')} ${z.v}에서 내려오는 라인에 있습니다. 도착은 ${say('오른쪽 아래 코너')}에서 ${kan(z.T/2)}이고 반 칸에 1이라 ${z.T}입니다. 기울기는 ${z.s?`${z.s>0?'엇각이라 더하고':'빗각이라 빼고'}, ${Math.abs(z.s)} × 1.5 = ${n1(Math.abs(SDR.slope(z.s)))}입니다`:'없습니다'}.`],calc:[ballCalc(z),`${z.s?`기울기는 한 칸을 1.5로 셉니다. ${n1(Math.abs(z.s))} × 1.5 = ${n1(Math.abs(SDR.slope(z.s)))}. `:''}세 값을 더한 만큼을 두께와 회전으로 나눠 줍니다.`],thick:[`${th}/8`,thickWhy(th,S)+(z.s<0&&th<4&&S>4?' 빗각에서 절반 두께는 옆으로 퍼지기 쉽습니다.':'')],land:[`3쿠션 ${kan(z.T/2)} (도착값 ${z.T})`],check:hm!=null&&hm>0&&[`제자리로 읽으면 ${n1(Math.round(hm*10)/10)}`,`노란 공이 ${n1(Math.round(x*10)/10)}칸이라 제자리 ${n1(Math.round(homeAt(x)*10)/10)}, 거기에 도착과의 거리를 반 칸에 1씩 더하거나 뺀 값입니다. ${gapWhy(hm,S)}`]}},
 drag(k,p,d,shift){if(k==='o')shift('v',[1,2,3,4,5,6].reduce((a,v)=>Math.abs(vx(v,p.y)-p.x)<Math.abs(vx(a,p.y)-p.x)?v:a));else shift('T',(W-85-p.x)/D*2)},
 rail(q,z,on){q.band([[q.X(W-6*D),q.Y(0)-q.o],[q.X(W-D),q.Y(0)-q.o]],'rgba(255,216,77,.28)');q.band([[q.X(W-2.5*D),q.Y(H)+q.o],[q.X(W),q.Y(H)+q.o]],'rgba(227,184,255,.28)');
  if(on.bare)return;if(on.all){const P=clip([topAt(z.v),z.v<=4?botAt(2*z.v):{x:-DF,y:(8-z.v)*D}]);q.line(P,'rgba(255,216,77,.55)',5)}
  for(let v=1;v<=6;v++)if(!(on.all&&v===z.v))tag(q,topAt(v),String(v),DARK,YEL);for(let T=0;T<=5;T++)if(!(on.all&&T===z.T))tag(q,botAt(T/2),String(T),DARK,PUR);
  if(on.all){tag(q,topAt(z.v),String(z.v),YEL,INK,true);tag(q,botAt(z.T/2),String(z.T),PUR,INK,true)}},
 deal({add,take,four,shot}){const S=z=>SDR.ball(z.v,z.T,z.s);
  for(const v of shuf([1,2,3,4,5,6]).slice(0,2))add(take(a=>a.v===v),{kind:'v',o:[...new Set([clamp(v-1,1,4),clamp(v-1,1,4)+1,clamp(v-1,1,4)+2])],ans:v,ask:'노란 공의 위치값은?',why:`${v}에서 내려오는 라인에 있습니다.`});
  for(const s of shuf([-2,-1,1,2]).slice(0,2))add(take(a=>a.s===s&&seen({o:{x:vx(a.v,D),y:D},s:a.s})),{kind:'s',line:true,o:[-3,-1.5,0,1.5,3],lab:sg,ans:1.5*s,ask:'기울기로 더하거나 뺄 값은?',why:`${Math.abs(s)}칸 기울었고 ${s>0?'엇각이라 더합니다':'빗각이라 뺍니다'}. ${Math.abs(s)} × 1.5 = ${n1(1.5*Math.abs(s))}입니다.`});
  {const z=take(a=>a.T>0);add(z,{kind:'T',o:[z.T-1,z.T,z.T+1],ans:z.T,ask:'빨간 공을 맞히는 도착값은?',why:`${say('오른쪽 아래 코너')}에서 ${kan(z.T/2)}이므로 ${z.T}입니다.`})}
  for(let i=0;i<2;i++){const z=take(a=>a.s),n=S(z);add(z,{kind:'sum',line:true,o:four(n,[n+1.5,n-1.5,n+3,n-3,n+1].filter(v=>v>0)),lab:n1,ans:n,ask:'세 값을 더하면?',why:ballCalc(z)+'입니다.'})}
  for(let i=0;i<3;i++)shot(a=>S(a)>=2&&S(a)<=8,ballCalc)},
 // 심화: 숫자와 겨냥선 없이. 합 3, 두께와 회전 3, 정해 준 두께의 회전 2, 거꾸로 도착 2
 hard({add,take,shot,split,ways,tipFor,out}){const S=z=>SDR.ball(z.v,z.T,z.s);
  for(let i=0;i<3;i++){const z=take(a=>a.s&&!out.some(b=>S(b)===S(a)||b.v===a.v)),n=S(z);add(z,{kind:'sum',o:ops(n,shuf([n+1.5,n-1.5,n+1,n-1,n+3]),.5,.5),lab:n1,ans:n,ask:'세 값을 직접 읽어 더하면?',why:ballCalc(z)+'입니다.'})}
  for(let i=0;i<3;i++)shot(a=>S(a)>=2&&S(a)<=8,ballCalc,1);for(let i=0;i<2;i++)split(ballCalc);
  for(let i=0;i<2;i++){const z=take(a=>!out.some(b=>b.kind==='land'&&b.T===a.T)),th=pick(ways(z)),t=tipFor(z,th);add(z,{kind:'land',th,o:ops(z.T,shuf([z.T-1,z.T+1,z.T+2,z.T-2,z.T-3].filter(v=>v<=5)),1,0),ans:z.T,ask:`${mix2(th,t)}이면 도착값은?`,why:`${n1(th+t)} − 1적구 ${z.v} ${z.s<0?'+':'−'} 기울기 ${n1(Math.abs(SDR.slope(z.s)))} = ${z.T}입니다.`})}},
 guide:()=>`<div class="box"><h3>치는 순서</h3><ol><li>노란 공의 <b class="c-gold">위치값</b>, 빨간 공을 맞히는 <b style="${VIO}">도착값</b>, 수구의 <b>기울기</b>를 읽습니다.</li><li>세 값을 더합니다. 3 + 2 − 1.5 = 3.5입니다.</li><li>합을 <b class="c-red">두께와 회전</b>으로 나눕니다. 3.5면 두께 3/8에 반 팁입니다.</li></ol><p style="margin:6px 0 0">1쿠션 자리를 따로 겨냥하지 않고, 두께와 당점만 정해서 칩니다.</p></div>
 <div class="box"><h3>세 값을 읽는 자리</h3><ul><li><b class="c-gold">1적구 위치값</b>: ${say('위 장쿠션')}에서 한 칸에 1입니다. 노란 공이 쿠션에서 떨어져 있으면 비스듬한 라인을 따라 읽습니다. 4 라인은 ${say('왼쪽 아래 코너')}로 가고, 그보다 작으면 두 배 되는 칸으로 내려갑니다.</li><li><b style="${VIO}">도착값</b>: ${say('오른쪽 아래 코너')}가 0이고 <b>반 칸</b>마다 1입니다.</li><li><b>기울기</b>: 수구의 가운데와 노란 공의 <b>맞힐 쪽 끝</b>을 이은 선이 ${say('위 장쿠션')}에서 ${say('아래 장쿠션')}까지 가는 동안 옮겨 간 칸입니다. 칸은 틀의 포인트로 셉니다. 한 칸에 <b>1.5</b>입니다.</li><li>수구가 노란 공보다 ${say('오른쪽')}(2쿠션 쪽)에 있어 엇각이면 더하고, 반대쪽이라 빗각이면 뺍니다.</li></ul></div>
 <div class="box"><h3>합을 두께와 회전으로 나누기</h3>${thicks([1,2,3,4])}<ul>${SPLIT}<li>빗각에서 절반 두께를 치면 옆으로 퍼지기 쉽습니다. 3/8로 줄이고 1팁을 더합니다.</li><li>합 9는 두께 5/8에 4팁입니다.</li></ul></div>
 ${tipBox('12시 3팁',['무회전은 <b>12시</b>입니다.',...CLK])}
 ${SAME()}
 ${WHYGAP()}
 <div class="box"><h3>알아 둘 점</h3><ul><li>노란 공이 쿠션에 붙어 있으면 4/8은 위험합니다. 3/8이나 2/8로 줄이고 회전을 늘립니다.</li><li>기울기는 강의마다 조금 다릅니다. 양빵당구는 양쪽 모두 1.5배, 달달한 30점은 엇각 1배, 빗각 2배입니다. 이 앱은 1.5배로 셉니다. 물리 계산으로는 엇각은 1.5배, <b>빗각은 2배</b>에 가까웠습니다. 특히 <b>빗각 2칸을 무회전</b>으로 치면 도착이 한 칸 넘게 길어지니, 그때는 2배로 빼 보세요.</li><li>이 앱의 자유 해법과 실전 게임에서는 이 숫자보다 <b>반 칸쯤 길게</b> 떨어집니다. 거기서는 <b>1팁쯤 덜</b> 주면 맞습니다. 이 화면의 길도 그만큼 회전을 줄여 강의의 도착에 맞춰 그렸습니다.</li><li>노란 공을 맞고 1쿠션까지 가는 선이 잘 보이면 <b>파이브 앤 하프</b>로 1쿠션을 겨냥하는 편이 쉽습니다.</li></ul></div>`,
 src:[['양빵당구 옆돌리기 BEST4',V_YB,'세 값의 자리, 기울기 1.5배, 예제 네 개'],['달달한 30점 83강','lQ8Bysw8AYQ','같은 자리와 숫자, 팁의 시각, 붙은 공과 빗각에서 주의할 점'],['필승당구레슨 95화','HSniKtkmrlE','절반 두께 3팁으로 떨어지는 자리']]});
// ===== 제자리 =====
const hx=z=>{const g={o:{x:W-z.x*D,y:1.1*D},s:z.s,T:9};return(W-lineX(g,H))/D}; // 겨냥선이 아래 날과 만나는 칸
const hT=z=>hx(z)+z.k/2,hv=v=>v<=4?`두께 ${v}/8 무회전`:`두께 4/8 ${v-4}팁`;
const homeNum=z=>`${SDR.home(z.x)} ${z.k<0?'−':'+'} ${Math.abs(z.k)} = ${SDR.homeSum(z.x,z.k)}`,homeCalc=z=>FHU.eq(SDR.homeSum(z.x,z.k),`제자리 ${SDR.home(z.x)}`,`${z.k<0?'−':'+'} 더 ${z.k<0?'짧은':'긴'} ${kan(Math.abs(z.k)/2)} × 2`);
make({id:'sd-home',tag:'옆돌리기 제자리',name:'옆돌리기 제자리 시스템',head:'옆돌리기 <b>제자리</b>',sub:'출발한 자리로 돌아오는 두께와 팁이 기준입니다.',up:2,
 keys:{x:SDR.HX,k:[-2,-1,0,1,2,3],s:[-1,-.5,0]},z0:{x:1.5,k:0,s:-.5},
 ok:z=>{const S=SDR.homeSum(z.x,z.k),T=hT(z);return S>=1&&S<=8&&T>=0&&T<=4.2},
 geoOf:z=>({o:{x:W-z.x*D,y:1.1*D},s:z.s,T:hT(z),up:2}),sumOf:z=>SDR.homeSum(z.x,z.k),bar:false,slopeText:z=>'제자리 '+SDR.home(z.x),
 learn:z=>res(z.k?homeNum(z):`제자리 ${SDR.home(z.x)}`,`노란 공 ${n1(z.x)}칸, 빨간 공은 ${z.k?`제자리보다 ${kan(Math.abs(z.k)/2)} ${z.k>0?'길게':'짧게'}`:'제자리'}`),
 calc:(z,th)=>{const S=SDR.homeSum(z.x,z.k),v=SDR.home(z.x),h=hx(z);return{read:[`노란 공 ${n1(z.x)}칸, 빨간 공은 ${z.k?`제자리보다 ${kan(Math.abs(z.k)/2)} ${z.k>0?'길게':'짧게'}`:'제자리'}`,`노란 공은 ${say('오른쪽 위 코너')}에서 셉니다. ${n1(z.x)}칸의 값은 ${v}입니다. 제자리는 겨냥선을 뒤로 늘여 ${say('아래 장쿠션')}과 만나는 ${n1(Math.round(h*10)/10)}칸입니다.`],calc:[z.k?homeCalc(z):`제자리 ${v}`,z.k?`제자리 값에 반 칸마다 1을 ${z.k>0?'더합니다':'뺍니다'}. 한 칸이면 2입니다.`:'출발한 자리로 돌아오면 되므로 제자리 값 그대로입니다.'],thick:[`${th}/8`,thickWhy(th,S)],land:[`3쿠션 ${n1(Math.round(hT(z)*10)/10)}칸`,`${say('오른쪽 아래 코너')}에서 셉니다.`],check:byBall({o:{x:W-z.x*D,y:1.1*D},s:z.s,T:hT(z)},S)}},
 drag(k,p,d,shift){if(k==='o')shift('x',(W-p.x)/D);else shift('k',((W-85-p.x)/D-hx(d))*2)},
 rail(q,z,on){const ask=on.kind==='x';q.band([[q.X(W-3*D),q.Y(0)-q.o],[q.X(W-.75*D),q.Y(0)-q.o]],'rgba(255,216,77,.28)');
  if(on.bare)return;if(on.all)q.line([topAt(z.x),{x:W-z.x*D,y:H}],'rgba(255,216,77,.55)',4);
  if(!ask)for(const x of[1,1.5,2,2.5,3])if(!(on.all&&Math.abs(x-z.x)<.4))tag(q,topAt(x),String(SDR.home(x)),DARK,YEL);
  if(on.all)tag(q,topAt(z.x),String(SDR.home(z.x)),YEL,INK,true);
  const h=hx(z);if(on.all){if(z.k)tag(q,botAt(h),String(SDR.home(z.x)),SKY,INK);tag(q,botAt(hT(z)),String(SDR.homeSum(z.x,z.k)),PUR,INK,true)}},
 deal({add,take,shot}){const H7=[1,2,3,4,5,6,7];
  for(const x of shuf([...SDR.HX]).slice(0,4)){const v=SDR.home(x),a=clamp(v-1,1,5);add(take(a=>a.x===x&&!a.k),{kind:'x',line:true,k:0,o:[a,a+1,a+2],lab:v=>v<=4?`${v}/8 무회전`:`4/8 ${v-4}팁`,ans:v,ask:'출발한 자리로 돌아오려면?',why:`노란 공이 ${n1(x)}칸이므로 ${hv(v)}입니다.`})}
  for(let i=0;i<3;i++){const z=take(a=>a.k),v=SDR.homeSum(z.x,z.k),c=shuf([-2,-1,1,2].map(d=>v+d).filter(n=>n>0)).slice(0,3);add(z,{kind:'sum',line:true,o:[v,...c].sort((a,b)=>a-b),ans:v,ask:'빨간 공으로 보내는 값은?',why:`제자리 ${SDR.home(z.x)}에서 ${kan(Math.abs(z.k)/2)} ${z.k>0?'길게':'짧게'} 가므로 ${homeCalc(z)}입니다.`})}
  for(let i=0;i<3;i++)shot(a=>a.k&&SDR.homeSum(a.x,a.k)>=2,homeCalc)},
 // 심화: 숫자와 겨냥선 없이. 값 3, 두께와 회전 3, 정해 준 두께의 회전 2, 거꾸로 도착 2
 hard({add,take,shot,split,ways,tipFor,out}){const S=z=>SDR.homeSum(z.x,z.k),kl=k=>k?`${kan(Math.abs(k)/2)} ${k>0?'길게':'짧게'}`:'제자리';
  for(let i=0;i<3;i++){const z=take(a=>a.k&&!out.some(b=>S(b)===S(a)||b.x===a.x)),v=S(z);add(z,{kind:'sum',o:ops(v,shuf([v-2,v-1,v+1,v+2]),1,1),ans:v,ask:'직접 읽어, 빨간 공으로 보내는 값은?',why:`제자리 ${SDR.home(z.x)}에서 ${kl(z.k)} 가므로 ${homeCalc(z)}입니다.`})}
  for(let i=0;i<3;i++)shot(a=>a.k&&S(a)>=2,homeCalc,1);for(let i=0;i<2;i++)split(z=>z.k?homeCalc(z):`제자리 ${SDR.home(z.x)}`);
  for(let i=0;i<2;i++){const z=take(a=>!out.some(b=>b.kind==='land'&&(b.k===a.k||b.x===a.x))),th=pick(ways(z)),t=tipFor(z,th);add(z,{kind:'land',th,wd:1,o:ops(z.k,shuf([z.k-1,z.k+1,z.k+2,z.k-2]),1,-4),lab:kl,ans:z.k,ask:`${mix2(th,t)}이면 제자리보다?`,why:`합 ${n1(th+t)}에서 제자리 ${FHU.jo(SDR.home(z.x),'을','를')} 빼면 ${z.k<0?'−':''}${Math.abs(z.k)}, ${z.k?kl(z.k)+' 갑니다':'제자리입니다'}.`})}},
 guide:()=>`<div class="box"><h3>치는 순서</h3><ol><li>노란 공이 ${say('오른쪽')} 코너에서 몇 칸인지 봅니다. 그 자리의 <b class="c-gold">값</b>대로 치면 수구가 <b>출발한 자리로 돌아옵니다</b>.</li><li>출발한 자리는 겨냥선을 뒤로 늘여 ${say('아래 장쿠션')} 날과 만나는 곳입니다.</li><li>빨간 공이 제자리보다 길면 <b>반 칸마다 1을 더하고</b>, 짧으면 뺍니다.</li><li>나온 값을 두께와 회전으로 나눕니다.</li></ol></div>
 <div class="box"><h3>노란 공의 자리와 값</h3><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px 4px;text-align:center;font-size:13px">${SDR.HX.map(x=>{const v=SDR.home(x);return`<div><b style="font-size:16px">${v}</b><br>${n1(x)}칸<br>${v<=4?v+'/8 무회전':'4/8 '+(v-4)+'팁'}</div>`}).join('')}</div><p style="margin:6px 0 0">1칸 반까지는 4분의 1칸마다 두께가 하나씩, 그 뒤로는 절반 두께에 반 칸마다 1팁씩 늘어납니다. 높이는 상관없고 코너에서 몇 칸인지만 봅니다.</p></div>
 <div class="box"><h3>두께와 회전으로 나누기</h3>${thicks([1,2,3,4])}<ul>${SPLIT}</ul></div>
 ${tipBox('12시 2팁',['좁은 각의 무회전은 <b>12시 2팁</b>이 좋습니다. 더 높으면 길게 빠지기 쉽습니다.',...CLK])}
 ${SAME()}
 ${WHYGAP()}
 <div class="box"><h3>알아 둘 점</h3><ul><li>노란 공이 1쿠션에서 반 칸 안쪽이면 두께를 <b>2/8 아래</b>로 줄이고 나머지를 회전으로 채웁니다. 두꺼우면 휘어서 길게 빠집니다.</li><li>수구가 ${say('오른쪽 단쿠션')} 쪽에서 출발하는 심한 엇각이면, 겨냥선이 ${say('오른쪽 단쿠션')}과 만나는 칸 수(${say('아래쪽')} 코너가 0)를 팁에 더하면 코너로 갑니다. 이때 두께는 40%쯤으로 조금 줄입니다. 합이 5를 넘으면 쓰지 않습니다.</li><li>부드럽게 칩니다. 세게 치면 얇은 두께일수록 길게 빠집니다.</li></ul></div>`,
 src:[['양빵당구 옆돌리기 BEST4',V_YB,'0.75칸부터 1칸 반까지의 두께, 반 칸에 1, 12시 2팁'],['방수좋아 당구TV','7k-WFXGIQg0','1칸 반부터 3칸까지의 팁, 단쿠션 쪽에서 출발하는 엇각']]});
// ===== 2대 1 =====
const twoU=z=>SDR.second(z.x)-z.j/2,two90=z=>SDR.third(z.x)+z.j/2,twoT=z=>two90(z)+SDR.start(z.s),sN=z=>(z.s>0?'엇각 ':'빗각 ')+(Math.abs(z.s)===1?'한 칸':'반 칸'),sK=z=>Math.abs(z.s)*2,q4=v=>v===.25?'4분의 1칸':kan(v);
const twoWhy=z=>`기준은 ${kan(SDR.second(z.x))}, 두께 4/8 3팁`+(z.j?`. 2쿠션을 반 칸 ${say(z.j>0?'위쪽':'아래쪽')}으로 옮기니 1팁 ${z.j>0?'더하고':'빼고'}`:'')+(z.s?`${z.j?', ':'. '}${sN(z)}이라 ${z.s>0?sK(z)+'팁 더해':`두께를 ${sK(z)} 줄여`}`:'');
make({id:'sd-two',tag:'옆돌리기 2대 1',name:'옆돌리기 2대 1 · 2쿠션',head:'옆돌리기 <b>2대 1</b>',sub:'절반 두께 3팁이면 2쿠션은 노란 공 칸의 절반입니다.',clk:3,
 keys:{x:[1,2,3,4,5,6,7],j:[-1,0,1],s:[-1,-.5,0,.5,1]},z0:{x:4,j:0,s:0},
 ok:z=>SDR.two(z.j,z.s).t<=4&&twoU(z)>=.5&&twoU(z)<=3.5&&twoT(z)>=0,
 geoOf:z=>({o:{x:W-z.x*D-R,y:.42*D},s:z.s,T:twoT(z),u:twoU(z)}),oneOf:z=>SDR.two(z.j,z.s),slopeText:z=>z.s?sN(z):'직각',
 learn:z=>{const w=SDR.two(z.j,z.s);return res(`2쿠션 ${n1(twoU(z))} → 3쿠션 ${n1(twoT(z))}칸`,`${mix2(w.th,w.t)}. ${z.s?`${sN(z)}이라 직각보다 ${q4(sK(z)/4)} ${z.s<0?'깁니다':'짧습니다'}`:'수구를 옆으로 끌면 3쿠션이 달라집니다'}`)},
 calc:(z,th,t)=>{const h=SDR.second(z.x),u=twoU(z);return{read:[`노란 공 ${z.x}칸, 보낼 2쿠션 ${kan(u)}, ${z.s?sN(z):'직각'}`,`노란 공은 ${say('위 장쿠션')}, 2쿠션은 ${say('오른쪽 단쿠션')}에서 세고, 둘 다 ${say('오른쪽 위 코너')}에서 시작합니다.`],calc:[`${FHU.eq(`2쿠션 ${kan(h)}`,`1적구 ${z.x}칸 ÷ 2`)}${z.j?`, ${kan(u)}까지 반 칸 차이`:''}`,`절반 두께 3팁이면 2쿠션은 노란 공 칸의 절반입니다.${z.j?` 보낼 자리는 그보다 ${say(z.j>0?'위쪽':'아래쪽')}으로 반 칸입니다.`:' 보낼 자리와 같아 고칠 것이 없습니다.'}`],thick:[`${th}/8`,z.s<0?`기준 4/8에서, ${sN(z)}이라 ${sK(z)}을 줄입니다.`.replace('2을','2를'):'기준인 절반 두께 그대로입니다.'],tip:z.j||z.s>0?`기준 3팁에서 ${[z.j&&`2쿠션을 반 칸 ${say(z.j>0?'위쪽':'아래쪽')}으로 옮기려고 1팁 ${z.j>0?'더하고':'빼고'}`,z.s>0&&`${sN(z)}이라 ${sK(z)}팁 더해`].filter(Boolean).join(', ').replace(/더하고$/,'더해').replace(/빼고$/,'빼')} ${t}팁입니다.`:'기준 3팁 그대로입니다.',land:[`2쿠션 ${kan(u)}, 3쿠션 ${kan(twoT(z))}`,`직각이면 (7 − ${z.x}) ÷ 2 = ${n1(SDR.third(z.x))}${z.j?`, 2쿠션을 반 칸 옮겨 ${n1(two90(z))}`:''}칸입니다. ${z.s?`${sN(z)} 출발은 같은 2쿠션에 맞아도 기울기의 절반인 ${n1(Math.abs(z.s/2))}칸만큼 ${z.s<0?'길어져':'짧아져'} ${n1(two90(z))} ${z.s<0?'+':'−'} ${n1(Math.abs(z.s/2))} = ${n1(twoT(z))}입니다.`:'출발이 직각이라 고칠 것이 없습니다.'} ${say('오른쪽 아래 코너')}에서 셉니다.`],check:!z.s&&byBall({o:{x:W-z.x*D-R,y:.42*D},s:z.s,T:twoT(z)},th+t)}},
 drag(k,p,d,shift){if(k==='o')shift('x',(W-R-p.x)/D);else shift('j',((W-85-p.x)/D-SDR.third(d.x)-SDR.start(d.s))*2)},
 rail(q,z,on){const u=twoU(z),half=SDR.second(z.x);q.band([[q.X(W-7*D),q.Y(0)-q.o],[q.X(W-D),q.Y(0)-q.o]],'rgba(255,216,77,.28)');q.band([[q.X(W)+q.o,q.Y(.5*D)],[q.X(W)+q.o,q.Y(3.5*D)]],'rgba(255,157,148,.28)');
  if(on.all){q.line([topAt(z.x),{x:W+DF,y:-DF},sideAt(half)],'rgba(255,216,77,.8)',4);q.line([topAt(z.x),sideAt(half)],'rgba(255,216,77,.5)',2,[4,6])}
  if(!on.bare)for(let x=1;x<=7;x++)if(!(on.all&&x===z.x))tag(q,topAt(x),String(x),DARK,YEL);
  if(!on.bare)for(const v of[1,2,3])if(!(on.all&&(Math.abs(v-u)<.4||Math.abs(v-half)<.4))&&!(on.kind==='shot'&&Math.abs(v-u)<.4))tag(q,sideAt(v),String(v),DARK,PNK);
  if(on.all){tag(q,topAt(z.x),String(z.x),YEL,INK,true);if(z.j)tag(q,sideAt(half),n1(half),DARK,YEL)}
  const mum=on.kind==='half'||on.kind==='u2';if(on.all||!mum)tag(q,sideAt(u),n1(u),PNK,INK,true);
  // 3쿠션 자리와, 같은 2쿠션에서 직각일 때 가는 선(비교)
  const T=twoT(z),B=two90(z),open=on.all||on.kind==='shot';if(mum&&!on.all)return;
  q.band([[q.X(W-3*D),q.Y(H)+q.o],[q.X(W),q.Y(H)+q.o]],'rgba(227,184,255,.28)');
  if(!on.bare)for(const v of[0,1,2,3])if(!((open||on.kind==='start')&&z.s&&Math.abs(v-B)<.45)&&!(open&&Math.abs(v-T)<.45))tag(q,botAt(v),String(v),DARK,PUR);
  if(z.s&&(on.all||on.kind==='start')){const m=thirdAt(B);q.line([{x:W-R,y:u*D},{x:m[0],y:m[1]}],'rgba(255,255,255,.75)',2,[4,7]);const k=open?.5:.55;q.float(...at(q,{x:W-R+(m[0]-W+R)*k,y:u*D+(m[1]-u*D)*k}),'직각이면',DARK,'#fff');if(!open)tag(q,botAt(B),n1(B),DARK,'#fff')}
  if(open)tag(q,botAt(T),n1(T),PUR,INK,true)},
 deal({add,take}){
  for(const x of shuf([2,3,4,5,6,7]).slice(0,3)){const a=x/2;add(take(z=>z.x===x&&!z.j&&!z.s),{kind:'half',x,j:0,s:0,line:true,o:[a,a-.5,a+.5,a+1,a-1].filter(v=>v>0&&v<4).slice(0,4).sort((x,y)=>x-y),lab:kan,ans:a,ask:'절반 두께 3팁이면 2쿠션은 몇 칸?',why:`노란 공이 ${x}칸이므로 절반인 ${kan(a)}입니다.`})}
  {const pre=shuf([z=>z.s<0&&!z.j,z=>z.s>0]),a=take(pre[0]),b=take(pre[1]);
   add(a,{kind:'start',line:true,wd:1,o:[-1,0,1],lab:v=>v<0?'짧게':v?'길게':'같게',ans:a.s<0?1:-1,ask:'같은 2쿠션이면 3쿠션은 직각보다?',why:`${sN(a)} 출발이라 ${q4(sK(a)/4)} ${a.s<0?'길어집니다':'짧아집니다'}.`});
   const T=twoT(b),B=two90(b);add(b,{kind:'start',line:true,lean:1,o:[...new Set([T,B,B*2-T,T<B?T-.5:T+.5,T<B?B*2-T+.5:B*2-T-.5])].filter(v=>v>=0).slice(0,3).sort((x,y)=>x-y),lab:v=>v?n1(v)+'칸':'코너',ans:T,ask:`직각이면 ${n1(B)}칸. 이 출발의 3쿠션은?`,why:`${sN(b)}의 절반만큼 ${b.s<0?'길어져':'짧아져'} ${n1(B)} ${b.s<0?'+':'−'} ${n1(Math.abs(b.s/2))} = ${n1(T)}칸입니다.`})}
  const A=[code(3,3),code(4,2),code(4,3),code(4,4)];
  const F=[z=>z.j===1&&!z.s,z=>z.j===-1&&!z.s,z=>z.s===.5&&!z.j,z=>z.s===-.5&&!z.j,z=>z.s===-1&&!z.j];
  for(const f of F){const z=take(f),w=SDR.two(z.j,z.s),c=code(w.th,w.t);add(z,{kind:'shot',line:true,o:c===code(2,3)?[c,...A.filter(a=>a!==code(4,2))]:A,lab,ans:c,ask:'분홍 자리로 보내는 두께와 회전은?',why:twoWhy(z)+(z.j||z.s?' ':'이므로 ')+mix2(w.th,w.t)+'입니다.'})}},
 // 심화: 숫자와 겨냥선 없이. 두께와 회전 5(2쿠션과 기울기를 함께 고치는 배치 포함), 3쿠션 3, 거꾸로 2쿠션 2
 hard({add,take,out}){const A=[[2,2],[2,3],[2,4],[3,2],[3,3],[3,4],[4,2],[4,3],[4,4]].map(a=>code(...a)),near1=(a,c)=>Math.abs(uncode(a)[0]-uncode(c)[0])+Math.abs(uncode(a)[1]-uncode(c)[1])<=2;
  for(let i=0;i<5;i++){const z=take(a=>(i<3?a.j&&a.s:a.j||a.s)&&!out.some(b=>b.j===a.j&&b.s===a.s)),w=SDR.two(z.j,z.s),c=code(w.th,w.t);add(z,{kind:'shot',o:[c,...shuf(A.filter(a=>a!==c&&near1(a,c))).slice(0,3)].sort((a,b)=>a-b),lab,ans:c,ask:'분홍 자리로 보내는 두께와 회전은?',why:twoWhy(z)+' '+mix2(w.th,w.t)+'입니다.'})}
  for(let i=0;i<3;i++){const z=take(a=>a.s&&!out.some(b=>b.kind==='third'&&(b.s===a.s||b.x===a.x))),T=twoT(z),B=two90(z);add(z,{kind:'third',o:ops(T,[B,2*B-T,...shuf([T+.5,T-.5,T+1])],.25,0),lab:v=>v?n1(v)+'칸':'코너',ans:T,ask:'분홍 자리에 맞으면 3쿠션은 몇 칸?',why:`직각이면 ${n1(B)}칸, ${sN(z)}이라 ${n1(Math.abs(z.s/2))}칸 ${z.s<0?'길어져':'짧아져'} ${n1(T)}칸입니다.`})}
  for(let i=0;i<2;i++){const z=take(a=>a.s&&(i?a.j:!a.j)&&!out.some(b=>b.kind==='u2'&&b.x===a.x)),w=SDR.two(z.j,z.s),u=twoU(z);add(z,{kind:'u2',o:ops(u,shuf([u+.5,u-.5,u+1,u-1]),.5,.5),lab:kan,ans:u,ask:`${mix2(w.th,w.t)}이면 2쿠션은 몇 칸?`,why:`${sN(z)}의 기준은 ${mix2(SDR.two(0,z.s).th,SDR.two(0,z.s).t)}이고 그때 ${kan(SDR.second(z.x))}입니다.${z.j?` 1팁 ${z.j>0?'더 주니':'덜 주니'} 반 칸 옮겨 ${kan(u)}입니다.`:''}`})}},
 guide:()=>`<div class="box"><h3>치는 순서</h3><ol><li>노란 공이 <b>1쿠션 가까이</b> 있고 겨냥선이 ${say('위 장쿠션')}과 <b>직각</b>일 때가 기준입니다.</li><li><b class="c-red">절반 두께 3팁</b>으로 부드럽게 치면, 2쿠션은 노란 공이 있는 <b class="c-gold">칸 수의 절반</b>에 맞습니다. 6칸이면 3칸, 4칸이면 2칸입니다.</li><li>거기서 빨간 공으로 이어지면 그대로 치고, 아니면 아래처럼 고칩니다.</li></ol><p style="margin:6px 0 0">노란 공이 쿠션에 가까우면 1쿠션까지의 선이 너무 짧아 보이지 않습니다. 그래서 2쿠션을 봅니다. 칸은 모두 ${say('오른쪽 위 코너')}에서 셉니다.</p></div>
 <div class="box"><h3>기준에서 고치기</h3><ul><li><b>2쿠션을 반 칸 ${say('위쪽')}으로</b>(도착이 길어짐): 1팁을 더해 4팁.</li><li><b>2쿠션을 반 칸 ${say('아래쪽')}으로</b>(도착이 짧아짐): 1팁을 빼 2팁.</li><li><b>엇각 반 칸</b>(수구가 ${say('오른쪽')}): 1팁을 더해 4팁.</li><li><b>빗각 반 칸</b>(수구가 ${say('왼쪽')}): 두께를 줄여 3/8. 한 칸이면 2/8.</li></ul></div>
 <div class="box"><h3>출발 위치에 따라 달라지는 3쿠션</h3><p style="margin:0 0 6px">같은 2쿠션에 맞아도, 수구가 어디서 출발했는지에 따라 3쿠션이 달라집니다. 1쿠션과 2쿠션에 들어가는 각이 다르기 때문입니다.</p><ul><li><b>직각</b>: 3쿠션은 (7 − 노란 공 칸) ÷ 2입니다. 4칸이면 1.5칸입니다.</li><li><b>빗각</b>(수구가 ${say('왼쪽')}): <b>기울기의 절반만큼 길어집니다.</b> 한 칸이면 반 칸입니다.</li><li><b>엇각</b>(수구가 ${say('오른쪽')}): <b>기울기의 절반만큼 짧아집니다.</b></li></ul><p style="margin:6px 0 0">두께와 팁을 고쳐 2쿠션을 맞춘 뒤의 이야기입니다. <b>고치지 않고 기준 샷 그대로</b> 치면 더 많이 움직입니다. 뽠주TV는 빗각에서 기울기 칸 수만큼 길어진다고 가르치고, 앱의 물리 계산으로는 한 칸에 0.6~0.7칸입니다.</p><p style="margin:6px 0 0">「절반」은 앱의 물리 계산으로 잰 값입니다. 노란 공이 6칸, 7칸으로 멀면 이보다 덜 달라집니다. 수구와 노란 공 사이의 거리는 거의 영향이 없습니다.</p></div>
 ${tipBox('3시 3팁',['기준은 <b>3시 3팁</b>, 반대쪽은 9시입니다.','2팁은 <b>1시 30분</b>, 4팁은 <b>4시</b>입니다.','힘으로 밀지 말고 가볍게 굴립니다.'])}
 ${SAME()}
 <div class="box"><h3>알아 둘 점</h3><ul><li>노란 공이 1쿠션에서 <b>반 칸 안쪽</b>에 있고, 딱 붙지는 않은 배치가 좋습니다.</li><li>노란 공이 ${say('오른쪽')} 코너에 가까우면 1팁에 반 칸보다 덜 움직이고, 멀면 더 움직입니다.</li><li>4팁으로도 모자라면 두께를 절반보다 두껍게 하고 3팁으로 조금 빠르게 칩니다. 스핀샷처럼 길게 갑니다.</li><li>직각일 때의 3쿠션은 볼 시스템과 답이 같습니다. 뽠주TV는 노란 공을 ${say('왼쪽')} 코너에서 세어 절반이라 하는데, 공 반 개만큼의 차이로 반 칸 길게 봅니다.</li></ul></div>`,
 src:[['표은호 당구강좌 4구 & 3쿠션','5aohJ5PcAXI','2쿠션 지점이 같아도 치는 자리에 따라 3쿠션이 달라짐'],['뽠주TV 253화','lmTemUFtAxI','빗각 기울기 칸 수만큼 3쿠션이 길어짐(기준 샷 그대로)'],['야매당구쫑프로','8Omwjvh2u7A','1칸부터 7칸까지 2대 1, 반 칸에 1팁'],['달달한 30점 59강','K9EW0-J4Dg0','같은 2대 1, 엇각은 1팁 더하고 빗각은 두께를 1 줄이기'],['양빵당구 옆돌리기 BEST4',V_YB,'1적구가 쿠션에 가까울 때 2쿠션을 보고 치는 까닭']]});
})();
