// ===== 시스템: 파이브 앤 하프 (돌리기 계열) =====
// 좌표 약속: 1쿠션 = 위 장쿠션(y=0), 2쿠션 = 오른쪽 단쿠션(x=W), 3쿠션 = 아래 장쿠션(y=H).
// 수구수: 왼쪽 아래 코너 50, 아래 장쿠션을 따라 오른쪽으로 포인트마다 −5(10까지), 왼쪽 단쿠션을 따라 위로 +10(80까지), 그 뒤 반 포인트마다 +10.
// 1쿠션수: 오른쪽 위 코너 0, 위 장쿠션을 따라 왼쪽으로 포인트마다 +10(50까지), 그 뒤 반 포인트마다 +10.
// 3쿠션수: 오른쪽 아래 코너 0, 아래 장쿠션을 따라 왼쪽으로 포인트마다 +10(40까지), 그 뒤 반 포인트마다 +10.
(()=>{ // 함수 이름이 index.html 전역(solve 등)을 덮어쓰지 않도록 감쌈
const SD=3,VN=0,VT=VLV.indexOf(VN),V0=SPEEDS[2];
// 기준 당점(사용자 기준 12-21): 2시 반 3팁 → 물리 엔진 비교용
const CK=2.5/12*2*Math.PI,SD2=3*Math.sin(CK),VN2=3*Math.cos(CK);
/* v1.51까지 3쿠션에 쓰던 보정(지금은 안 씀): 수구수 50 기준 위 +5/10, 아래 −2.5/10 */
// 보정율: 수구가 1쿠션 진로의 앞쪽(쿠션 가까이)일수록 100%, 뒤로 갈수록 90·80·70%
const corrRaw=C=>C>=50?0.5*(C-50):-0.25*(50-C);
const corrRate=u=>u<0.25?1:u<0.5?0.9:u<0.75?0.8:0.7;
/* v1.55: 수구수·1쿠션수는 프레임 포인트 줄(날에서 DF 바깥), 3쿠션수만 쿠션 날 */
const cuePos=c=>c<=50?{x:(50-c)/5*D,y:H+DF}:{x:-DF,y:H-(c<=80?(c-50)/10:3+(c-80)/20)*D};
const firstPos=f=>({x:W-(f<=50?f/10:5+(f-50)/20)*D,y:-DF});
const thirdNum=x=>{const d=(W-x)/D;return d<=4?d*10:40+(d-4)*20};
function cueNumAt(p){ // 레일 위 점 → 수구수
 if(Math.abs(p.y-H-DF)<1)return 50-Math.max(0,p.x)/D*5;
 const d=Math.max(0,(H-p.y)/D);return d<=3?50+d*10:80+(d-3)*20;
}
// 1쿠션 겨냥점에서 수구를 지나 뒤쪽 레일까지 연장한 점
function backHit(f,p){
 const a=firstPos(f),dx=p.x-a.x,dy=p.y-a.y;
 let t=1e9,q=null;
 if(dy>1e-6){const u=(H+DF-a.y)/dy;if(u<t){t=u;q={x:a.x+dx*u,y:H+DF}}}
 if(dx<-1e-6){const u=(-DF-a.x)/dx;if(u<t){t=u;q={x:-DF,y:a.y+dy*u}}}
 return q&&q.x>=-DF-1&&q.y<=H+DF+1?q:null;
}
// 정답: 수구수 − 1쿠션수 = 3쿠션 목표 가 되는 1쿠션수
// 수구가 겨냥선(뒤 레일 q → 1쿠션 a) 위 어디쯤인지(0=뒤 레일, 1=1쿠션)
const along=(q,a,p)=>Math.hypot(p.x-q.x,p.y-q.y)/Math.max(1,Math.hypot(a.x-q.x,a.y-q.y));
// 실제 도착(보정 반영) = 수구수 − 1쿠션수 + 보정
/* v1.51: OPT.off = 3시 하나로 칠 때 1쿠션에 더하는 값(5), OPT.m4 = 4쿠션(포인트 기준) — 3쿠션 보정 대신 (출발−50)÷OPT.div */
const OPT={off:0,m4:false,div:4};
function arrive(p,f){const q=backHit(f,p);if(!q)return null;const c=cueNumAt(q);if(OPT.m4){const k=(c-50)/OPT.div;return{C:c,q,k,n:c-f+k}}/* v1.52: 날 기준 3쿠션은 보정 없이 당점으로 조절(3c-master·inprod: 출발별 보정은 4쿠션 기준선용) */const k=0;return{C:c,q,k,n:c-(f-OPT.off)}}
function solveF(p,T){
 if(OPT.m4)return solveF4(p,T);
 let prev=null;
 for(let f=0;f<=90;f+=0.5){const r=arrive(p,f);if(!r){prev=null;continue}
  const c=r.C,g=r.n-T;
  if(prev&&prev.g*g<=0){const fr=prev.g/(prev.g-g),F=prev.f+(f-prev.f)*fr;const r2=arrive(p,F);return{F,C:r2.C,q:r2.q,k:r2.k}}
  prev={f,g};
 }
 return null;
}
// 4쿠션수(포인트 기준): 왼쪽 단쿠션, 왼쪽 아래 코너 0에서 위로 포인트마다 10 (0~40)
const fourthY=n=>H-n/10*D,fourthNum=y=>(H-y)/D*10;
function land4(p,f){const g=geo(p,f);if(!g||!g.P4)return null;return{n4:fourthNum(g.P4[1]),ar:g.ar}}
function solveF4(p,T){let prev=null;
 for(let f=0;f<=90;f+=0.5){const r=land4(p,f);if(!r){prev=null;continue}const g=r.n4-T;
  if(prev&&prev.g*g<=0){const F=prev.f+(f-prev.f)*prev.g/(prev.g-g),r2=land4(p,F);if(r2)return{F,C:r2.ar.C,q:r2.ar.q,k:r2.ar.k,n3:r2.ar.n}}
  prev={f,g}}
 return null}
// 3쿠션수 → 아래 장쿠션 x
const thirdX=n=>W-(n<=40?n/10:4+(n-40)/20)*D;
// 시스템(보정 포함) 경로: 1쿠션 접점 → 2쿠션(거울 반사로 이음) → 3쿠션 도착
function geo(p,f){
 const a=firstPos(f),dx=a.x-p.x,dy=a.y-p.y,t1=(R-p.y)/dy,P1=[p.x+dx*t1,R],ar=arrive(p,f);
 if(!ar||!(t1>0)||P1[0]>W-R)return{P1,ar:null};
 const n=Math.max(0,ar.n),P3=[Math.max(R,Math.min(W-R,thirdX(n))),H-R],xr=W-R,m=[2*xr-P3[0],P3[1]];
 const y2=P1[1]+(m[1]-P1[1])*(xr-P1[0])/Math.max(1e-6,m[0]-P1[0]),P2=[xr,Math.max(R,Math.min(H-R,y2))];
 /* 4쿠션: 3쿠션에서 거울 반사로 왼쪽 단쿠션까지 */let P4=null;{const ux=P3[0]-P2[0],uy=-(P3[1]-P2[1]);if(ux<-1e-6){const t=(R-P3[0])/ux,y4=P3[1]+uy*t;if(y4>=R&&y4<=H-R)P4=[R,y4]}}
 return{P1,P2,P3,P4,n,ar};
}
function shoot(p,f,A){
 const g=geo(p,f),phys=physShot(p,f,A);
 if(!g.ar)return{path:[[p.x,p.y],g.P1],rails:[0],land:null,phys};
 const{P1,P2,P3,P4,n,ar}=g;
 if(OPT.m4&&P4)return{path:[[p.x,p.y],P1,P2,P3,P4],rails:[0,1,2,3],land:{x:P3[0],y:P3[1],n,k:ar.k,C:ar.C},land4:{y:P4[1],n4:fourthNum(P4[1])},phys};
 return{path:[[p.x,p.y],P1,P2,P3],rails:[0,1,2],land:{x:P3[0],y:P3[1],n,k:ar.k,C:ar.C},phys};
}
/* v1.51 출발 구역별 당점(자료: windcjg 「파이브 앤 하프 큐볼수·수구수」, 3팁, 왼쪽에서 칠 때 9시 계열 = 오른쪽 거울) — 경계값은 ⑥에서 바꿀 수 있음 */
const ZD={lo:30,hi:70,t0:3,t1:10,t2:20};
const HN={1.5:'1시 반',2:'2시',2.25:'2시 15분',2.5:'2시 반',3:'3시'};
/* v1.53 당점 구역 = 3C-Master 파이브앤하프 표(오른쪽 출발 기준을 좌우 뒤집음: 10시 반→1시 반, 10시→2시, 9시 반→2시 반, 9시→3시).
   출발 ≤lo: 1시 반, 도착 ≤t1이면 2시, 0에 가까우면(≤t0, 자료에 수치 없음·앱이 정함) 3시.
   lo~hi: 2시 반, 도착 ≤t2면 1시 반.  ≥hi: 3시, 도착 ≤t2면 1시 반(자료가 구역마다 도착 조건을 따로 적음 → 도착 조건이 우선). 70은 '70 이상' 쪽. */
function zoneTip(d,p,a){const z=Object.assign({},ZD,d.z||{});if(!a)return{h:2.5,why:'기준 당점'};
 const n=a.n3!=null?a.n3:a.C-a.F,c=f1(a.C),m=f1(r5(n));
 if(d.fix3)return{h:3,why:'당점 하나로 치기: 3시, 1쿠션 +5'};
 if(a.C<=z.lo){if(n<=z.t0)return{h:3,why:`출발 ${c} ≤ ${z.lo}, 도착 ${m} ≤ ${z.t0} (0 가까움)`};if(n<=z.t1)return{h:2,why:`출발 ${c} ≤ ${z.lo}, 도착 ${m} ≤ ${z.t1}`};return{h:1.5,why:`출발 ${c} ≤ ${z.lo}`}}
 if(a.C<z.hi){if(n<=z.t2)return{h:1.5,why:`출발 ${z.lo}~${z.hi}, 도착 ${m} ≤ ${z.t2}`};return{h:2.5,why:`출발 ${c} (${z.lo}~${z.hi})`}}
 if(n<=z.t2)return{h:1.5,why:`출발 ${c} ≥ ${z.hi}이지만 도착 ${m} ≤ ${z.t2}`};return{h:3,why:`출발 ${c} ≥ ${z.hi}`}}
let TIPH=2.5;
// 같은 겨냥으로 물리 엔진(2시 반 3팁)이 보낸 도착값: 비교용
function physShot(p,f,A){
 const a=firstPos(f),ang=Math.atan2(a.y-p.y,a.x-p.x),cka=TIPH/12*2*Math.PI;
 const r=fast(p,ang,V0,3*Math.sin(cka),3-3*Math.cos(cka),[],A,true,true);
 const path=r.path,rails=r.rails||[];
 const hp=path.filter(([x,y])=>x<=R+1||x>=W-R-1||y<=R+1||y>=H-R-1); // 쿠션 접점만(쿠션 뒤 휘는 구간 점은 뺌)
 let land=null,land4=null;if(rails[2]===2&&hp[2])land={x:hp[2][0],y:hp[2][1],n:thirdNum(hp[2][0])};if(rails[3]===3&&hp[3])land4={n4:fourthNum(hp[3][1])};
 return{path,rails,land,land4};
}
const f1=n=>(Math.round(n*10)/10).toString();
const r5=n=>Math.round(n*2)/2;

registerSystem({
 id:'five-and-half',group:'돌리기 계열',name:'파이브 앤 하프',
 mount(strip,body,api){
  this.api=api;const d=api.data(this.id);this.d=d;
  d.show=d.show||{c:true,f:true,t:true};d.stats=d.stats||{n:0,ok:0,last:[]};
  if(!d.cb)this.newProblem();
  d.mode=d.mode||'3';d.z=d.z||{};if('lo1' in d.z||'a1' in d.z||'f' in d.z)d.z={}; /* v1.53 이전 구역값 지움 */
  strip.innerHTML=`
   <div class="box"><div class="g2" style="margin:0 0 4px"><button class="sbtn" id="fhM3">3쿠션 · 날 기준</button><button class="sbtn" id="fhM4">4쿠션 · 포인트 기준</button></div><h4 id="fhTH">목표 3쿠션</h4><div class="big c-cyan" id="fhT">–</div></div>
   <div class="box"><h4>내 1쿠션 겨냥</h4><div class="big c-gold" id="fhF">–</div>
    <div class="g2"><button class="sbtn" data-df="-5">−5</button><button class="sbtn" data-df="5">+5</button><button class="sbtn" data-df="-1">−1</button><button class="sbtn" data-df="1">+1</button></div></div>
   <button class="sbtn pri" id="fhShoot">치기</button>
   <div class="box res" id="fhRes" aria-live="polite">겨냥값을 정하고 ‘치기’</div>
   <button class="sbtn" id="fhAns">정답 보기</button>
   <button class="sbtn" id="fhNew">새 문제</button>`;
  body.innerHTML=`
   <div class="box"><h3><i>①</i>원리</h3>
    <div class="f">수구수 − 3쿠션수 = 1쿠션 겨냥수</div>
    <ul><li>경로: 1쿠션 장쿠션 → 2쿠션 단쿠션 → 3쿠션 장쿠션. 적구 없이 수구가 도는 기준 트랙이며, 실전에서는 주로 뒤돌리기·옆돌리기 계열과 빈쿠션에 응용합니다.</li>
    <li>당점: 진행 방향 3팁(이 앱 기준 2시 반·9시 반 3팁). 세기: 중간, 일정하게</li>
    <li><b>3쿠션 · 날 기준</b>: 수구수·1쿠션수는 프레임 포인트, 3쿠션수만 쿠션 날 숫자로 읽습니다(날 20을 프레임 16으로 읽으면 크게 틀림). 당점은 출발 구역에 따라 1시 반·2시 15분·2시 반·3시(⑥). <b>4쿠션 · 포인트 기준</b>: 왼쪽 단쿠션 포인트(아래 코너 0, 위로 10씩)를 목표로, 1쿠션 = 수구수 − 3쿠션수 + (수구수−50)÷4.</li>
    <li>수구수는 수구가 놓인 자리가 아니라, 겨냥선을 뒤로 연장해 닿는 쿠션의 숫자입니다.</li></ul></div>
   <div class="box"><h3><i>②</i>숫자 표시</h3>
    <div class="lg"><button id="fhLc" class="c-red">수구수</button><button id="fhLf" class="c-gold">1쿠션수</button><button id="fhLt" class="c-cyan">3쿠션수(날)</button></div>
    <p style="font-size:13px;color:var(--mute);margin-top:6px">수구수는 코너 50에서 장쿠션 쪽으로 포인트당 5씩 줄고, 단쿠션 쪽으로 10씩 늘어 80 뒤로는 반 포인트마다 10씩. 1쿠션수는 50, 3쿠션수는 40을 지나면 반 포인트마다 10씩 늘어납니다.</p></div>
   <div class="box"><h3><i>③</i>계산</h3><div id="fhCalc"></div></div>
   <div class="box"><h3><i>④</i>연습 기록</h3><div class="stat" id="fhStat"></div>
    <p style="font-size:13px;color:var(--mute);margin-top:6px">정답 기준: 계산한 1쿠션수가 시스템 값과 ±2 이내. 수구를 끌어 옮기면 같은 목표로 다시 계산합니다.</p></div>
   <div class="box"><h3><i>⑥</i>당점 구역 · 4쿠션 설정</h3>
    <p style="font-size:13px;color:var(--mute);margin:0 0 6px">출발 구역에 따라 당점을 자동으로 고릅니다(3팁, 왼쪽에서 칠 때 기준. 반대쪽은 거울: 1시 반 ↔ 10시 반). 기본값은 3C-Master 표입니다. 겹칠 때는 자료대로 도착 조건이 먼저이고, 70은 「70 이상」 쪽, 「0에 가까우면 3시」의 3은 자료에 수치가 없어 앱이 정한 값입니다.</p>
    <div class="fhz" style="display:grid;grid-template-columns:auto auto;gap:4px 8px;font-size:14px;align-items:center">
     <span>출발 <input id="zlo" type="number" style="width:48px"> 이하</span><span>1시 반 · 도착 <input id="zt1" type="number" style="width:44px"> 이하 2시 · <input id="zt0" type="number" style="width:44px"> 이하 3시</span>
     <span>그 사이</span><span>2시 반 · 도착 <input id="zt2" type="number" style="width:44px"> 이하면 1시 반</span>
     <span>출발 <input id="zhi" type="number" style="width:48px"> 이상</span><span>3시 · 도착이 위 값 이하면 1시 반</span>
     <span>4쿠션 보정</span><span>(출발 − 50) ÷ <input id="zdiv" type="number" step="0.5" style="width:52px"></span>
    </div>
    <label style="display:flex;gap:6px;align-items:center;margin-top:6px;font-size:14px"><input type="checkbox" id="zfix"> 당점 하나로 치기 — 늘 3시, 1쿠션 +5</label>
    <button class="sbtn" id="zreset" style="margin-top:6px">자료값으로 되돌리기</button>
    <p style="font-size:12px;color:var(--mute);margin-top:6px">근거: <a href="https://3c-master.com/systems/five-and-half">3C-Master 파이브앤하프(당점 구역·4쿠션 기준선)</a>, <a href="https://windcjg.blogspot.com/2017/04/3.html">파이브 앤 하프 큐볼수·수구수(3쿠션 날 기준)</a>, <a href="https://www.manualfactory.net/14039">파이브 앤 하프 시스템(4쿠션 보정 (50−출발)÷4)</a></p></div>
   <div class="box"><h3><i>⑤</i>보정 메모</h3><ul>
    <li><b>3쿠션(날 기준)</b>: 보정 없이 수구수 − 1쿠션수 = 3쿠션수. 출발 위치에 따른 차이는 당점(③ 구역 규칙)으로 맞춥니다.</li>
    <li><b>4쿠션(포인트 기준)</b>: 출발 50을 기준선으로, 50보다 크면 길어지고 작으면 짧아집니다. 보정 = (출발 − 50) ÷ 4 (예: 70 → +5, 80 → +7.5, 30 → −5).</li>
    <li><b>3쿠션 40 이후</b>: 3쿠션 숫자 간격이 반으로 줄어듭니다. 실제 도착은 30→약 29, 40→약 37, 50→약 44.</li>
    <li><b>얇은 두께로 회전이 풀릴 때</b>: 3쿠션이 약 5 길어집니다.</li>
    <li><b>테이블 상태</b>: 무거운 테이블은 짧게, 빠른 테이블은 길게 갑니다.</li>
    <li><b>이 화면의 ‘치기’ 경로</b>: 시스템 계산 경로입니다. 결과 칸의 ‘물리 엔진’ 값은 같은 겨냥을 실전 게임의 물리 엔진(Mathavan 쿠션 모델, 2시 반 3팁)으로 친 결과로, 참고용입니다. 엔진은 출발 위치에 따른 길어짐·짧아짐을 아직 다 담지 못합니다.</li>
    </ul>
    <p style="font-size:13px;color:var(--mute);margin-top:6px">참고: <a href="https://m.cafe.daum.net/billiusclub/SzaS/1">3C 69 CLUB 파이브 앤 하프 개요</a>, <a href="https://3c-master.com/systems/five-and-half">3C-Master 파이브앤하프</a>, <a href="https://inprod.co.kr/%EA%B5%AD%EC%A0%9C%EC%8B%9D%EB%8C%80%EB%8C%80-3%EC%BF%A0%EC%85%98-%EB%8B%B9%EA%B5%AC-%ED%8C%8C%EC%9D%B4%EB%B8%8C%EC%95%A4%ED%95%98%ED%94%84-%EC%8B%9C%EC%8A%A4%ED%85%9C-4/">INPROD 파이브앤하프 (4)</a>, <a href="https://windcjg.blogspot.com/2017/04/3.html">파이브 앤 하프 큐볼수·수구수 정리</a></p></div>`;
  const $=i=>document.getElementById(i);
  strip.querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>{d.F=Math.max(0,Math.min(90,(d.F??30)+ +b.dataset.df));d.shot=null;this.show()});
  $('fhShoot').onclick=()=>this.shoot();
  $('fhM3').onclick=()=>{if(d.mode!=='3'){d.mode='3';api.stopAnim();this.newProblem();this.show()}};$('fhM4').onclick=()=>{if(d.mode!=='4'){d.mode='4';api.stopAnim();this.newProblem();this.show()}};
  {const zi={zlo:'lo',zhi:'hi',zt0:'t0',zt1:'t1',zt2:'t2'};Object.entries(zi).forEach(([id,k])=>{const el=$(id);el.value=d.z[k]??ZD[k];el.onchange=()=>{d.z[k]=+el.value;this.solve();this.show();api.save()}});
   $('zdiv').value=d.div||4;$('zdiv').onchange=e=>{d.div=Math.max(1,+e.target.value||4);this.solve();d.shot=null;this.show();api.save()};
   $('zfix').checked=!!d.fix3;$('zfix').onchange=e=>{d.fix3=e.target.checked;d.shot=null;this.solve();this.show();api.save()};
   $('zreset').onclick=()=>{d.z={};d.div=4;d.fix3=false;Object.entries(zi).forEach(([id,k])=>$(id).value=ZD[k]);$('zdiv').value=4;$('zfix').checked=false;this.solve();d.shot=null;this.show();api.save()}}
  $('fhAns').onclick=()=>{d.reveal=true;this.opt();this.show();if(d.ans){const s=shoot(d.cb,d.ans.F,api.st.A);d.ansShot=s;api.animPath(s.path,()=>this.show())}};
  $('fhNew').onclick=()=>{api.stopAnim();this.newProblem();this.show()};
  [['fhLc','c'],['fhLf','f'],['fhLt','t']].forEach(([id,k])=>$(id).onclick=()=>{d.show[k]=!d.show[k];this.show()});
  this.show();
 },
 opt(){const d=this.d;OPT.m4=d.mode==='4';OPT.div=d.div||4;OPT.off=!OPT.m4&&d.fix3?5:0},
 newProblem(){
  const d=this.d;this.opt();
  for(let t=0;t<300;t++){
   const C=20+5*Math.floor(Math.random()*15),T=10+5*Math.floor(Math.random()*7),F=C-T;
   if(F<0||F>80)continue;
   const o=cuePos(C),a=firstPos(F);if(a.x<o.x+D*0.8)continue;
   const u=0.1+Math.random()*0.3,p={x:o.x+(a.x-o.x)*u,y:o.y+(a.y-o.y)*u};
   if(p.x<R+8||p.y>H-R-8||p.y<R+8)continue;
   const s=shoot(p,F,this.api.st.A);if(s.rails[0]!==0||s.rails[1]!==1||s.rails[2]!==2)continue;
   if(OPT.m4){if(!s.land4)continue;const t4=Math.round(s.land4.n4/5)*5;if(t4<5||t4>35)continue;d.cb=p;d.T4=t4;d.T=T;break}
   d.cb=p;d.T=T;break;
  }
  d.shot=null;d.ansShot=null;d.reveal=false;d.scored=false;this.solve();d.F=d.ans&&Math.abs(d.ans.F-30)<8?60:30;this.api.save();
 },
 solve(){const d=this.d;this.opt();d.ans=solveF(d.cb,OPT.m4?d.T4:d.T)},
 shoot(){
  const d=this.d,api=this.api;if(api.animating)return;this.opt();
  const s=shoot(d.cb,d.F,api.st.A);d.shot=s;
  if(!d.scored&&d.ans){d.scored=true;const ok=Math.abs(d.F-d.ans.F)<=2;d.stats.n++;if(ok)d.stats.ok++;d.stats.last=[...d.stats.last.slice(-9),ok?1:0]}
  api.animPath(s.path,()=>this.show());this.show();api.save();
 },
 show(){
  const d=this.d,api=this.api,$=i=>document.getElementById(i);
  this.opt();const m4=OPT.m4;
  api.setHead('파이브 앤 하프',m4?'4쿠션 · 포인트 기준 · 수구수 − 1쿠션수 + (수구수−50)÷'+OPT.div+' → 4쿠션':'3쿠션 · 날 기준 · 수구수 − 3쿠션수 = 1쿠션수');
  $('fhM3').setAttribute('aria-pressed',!m4);$('fhM4').setAttribute('aria-pressed',m4);[['fhM3',!m4],['fhM4',m4]].forEach(([id,on])=>{const e=$(id);e.style.background=on?'var(--acc)':'';e.style.color=on?'#fff':'';e.style.borderColor=on?'var(--acc)':''});
  const zt=zoneTip(d,d.cb,d.ans);TIPH=zt.h;{const ca=zt.h/12*2*Math.PI;$('tipT')&&api.setTip(3*Math.sin(ca),3*Math.cos(ca));$('tipT')&&($('tipT').innerHTML=`${HN[zt.h]} 3팁<br><small style="font-weight:400;font-size:12px;color:var(--mute)">${zt.why}</small>`)}
  $('fhTH').textContent=m4?'목표 4쿠션 (포인트)':'목표 3쿠션 (날)';
  $('fhT').textContent=m4?d.T4:d.T;$('fhF').textContent=d.F;
  [['fhLc','c'],['fhLf','f'],['fhLt','t']].forEach(([id,k])=>$(id).setAttribute('aria-pressed',d.show[k]));
  const s=d.shot,a=d.ans;
  $('fhRes').innerHTML=!s?'겨냥값을 정하고 ‘치기’':m4?(s.land4?`<b class="c-cyan">4쿠션 ${f1(r5(s.land4.n4))}</b>목표 ${d.T4} · 차이 ${f1(s.land4.n4-d.T4)}<br><small>3쿠션 ${f1(r5(s.land.n))} 거침 · 보정 ${s.land.k>=0?'+':''}${f1(s.land.k)}${s.phys&&s.phys.land4?` · 물리 엔진 ${f1(r5(s.phys.land4.n4))}`:''}</small>`+(a?`<br>${Math.abs(d.F-a.F)<=2?'<span class="c-gold">계산 정답</span>':'계산 다시 확인'}`:''):'<b>4쿠션까지 못 감</b><br><small>3쿠션 뒤 위 장쿠션으로 감</small>'):s.land?`<b class="c-cyan">3쿠션 ${f1(r5(s.land.n))}</b>목표 ${d.T} · 차이 ${f1(s.land.n-d.T)}<br><small>출발 ${f1(s.land.C)} − 1쿠션 ${f1(d.F-OPT.off)} = ${f1(s.land.n)} (보정 없음, 당점으로 조절)${s.phys&&s.phys.land?` · 물리 엔진 ${f1(r5(s.phys.land.n))}`:''}</small>`+(a?`<br>${Math.abs(d.F-a.F)<=2?'<span class="c-gold">계산 정답</span>':'계산 다시 확인'}`:''):`<b>경로 이탈</b>${s.rails.length}쿠션: ${s.rails.map(r=>RS[r]).join('→')}`;
  const st=d.stats,rate=st.n?Math.round(st.ok/st.n*100):0;
  $('fhStat').innerHTML=`<div><b>${st.n}</b><span>푼 문제</span></div><div><b>${st.ok}</b><span>계산 정답</span></div><div><b>${rate}%</b><span>정답률</span></div><div><b>${st.last.length?st.last.map(v=>v?'●':'○').join(''):'–'}</b><span>최근</span></div>`;
  if(!a){$('fhCalc').innerHTML='<p>이 위치에서는 시스템 경로가 나오지 않습니다. 수구를 옮기거나 새 문제를 누르세요.</p>'}
  else if(m4&&!d.reveal){$('fhCalc').innerHTML=`<ol><li>목표 4쿠션수(왼쪽 단쿠션 포인트, 아래 코너 0): <b class="c-cyan">${d.T4}</b></li><li>4쿠션에 닿는 3쿠션 지점을 트랙선으로 찾고, 수구수를 읽습니다.</li><li>1쿠션 = 수구수 − 3쿠션수 + (수구수 − 50) ÷ ${OPT.div}. 3쿠션 보정은 섞지 않습니다.</li></ol><p style="font-size:13px;color:var(--mute)">‘정답 보기’를 누르면 단계별 값이 나옵니다.</p>`}
  else if(m4){$('fhCalc').innerHTML=`<ol><li>목표 4쿠션수: <b class="c-cyan">${d.T4}</b></li><li>트랙선 → 거쳐 갈 3쿠션 약 <b>${f1(r5(a.n3))}</b></li><li>겨냥선 연장 → 수구수 <b class="c-red">${f1(a.C)}</b></li><li>4쿠션 보정 (${f1(a.C)} − 50) ÷ ${OPT.div} = ${a.k>=0?'+':''}${f1(a.k)}</li><li>${f1(a.C)} − ${f1(r5(a.n3))} ${a.k>=0?'+':'−'} ${f1(Math.abs(a.k))} = 1쿠션수 <b class="c-gold">${f1(a.F)}</b></li>${d.ansShot&&d.ansShot.phys&&d.ansShot.phys.land4?`<li>같은 겨냥을 물리 엔진(${HN[TIPH]} 3팁)으로 치면: 4쿠션 ${f1(r5(d.ansShot.phys.land4.n4))}</li>`:''}</ol>`}
  else if(!d.reveal){$('fhCalc').innerHTML=`<ol><li>목표 3쿠션수: <b class="c-cyan">${d.T}</b></li><li>수구를 지나는 겨냥선을 뒤로 연장해 수구수를 읽습니다.</li><li>수구수 − ${d.T} = 1쿠션수. 겨냥선이 같은 쿠션 숫자를 지나도록 맞추세요.</li></ol><p style="font-size:13px;color:var(--mute)">‘정답 보기’를 누르면 단계별 값이 나옵니다.</p>`}
  else{$('fhCalc').innerHTML=`<ol><li>목표 3쿠션수: <b class="c-cyan">${d.T}</b></li><li>겨냥선 연장 → 수구수 <b class="c-red">${f1(a.C)}</b></li><li>${f1(a.C)} − ${d.T} = 1쿠션수 ${OPT.off?`${f1(a.F-OPT.off)} → 3시 하나로 치기 +${OPT.off} = `:''}<b class="c-gold">${f1(a.F)}</b></li><li>당점: <b>${HN[TIPH]} 3팁</b> — ${zoneTip(d,d.cb,a).why}</li>${d.ansShot&&d.ansShot.phys&&d.ansShot.phys.land?`<li>같은 겨냥을 물리 엔진(${HN[TIPH]} 3팁)으로 치면: 3쿠션 ${f1(r5(d.ansShot.phys.land.n))}</li>`:''}</ol>`}
  api.render();
 },
 drag:{
  get(){const s=SYSTEMS.find(x=>x.id==='five-and-half');return s.d.cb},
  set(p){const s=SYSTEMS.find(x=>x.id==='five-and-half');s.d.cb=p;s.d.shot=null;s.d.ansShot=null},
  done(){const s=SYSTEMS.find(x=>x.id==='five-and-half');s.d.scored=false;s.d.reveal=false;s.solve();s.show()}
 },
 draw(g,h){
  const d=this.d;if(!d)return;const{X,Y,text,fr,w,hh=h.h,k}=h;
  const fs=Math.max(10,fr*.46);g.font=`700 ${fs}px "Noto Sans KR",sans-serif`;g.textAlign='center';g.textBaseline='middle';
  if(d.show.c){g.fillStyle='#ff8a7a';
   for(let i=0;i<=8;i++)text(50-i*5,X(i*D),hh-fr*.58);
   [[1,60],[2,70],[3,80],[3.5,90]].forEach(([dd,v])=>text(v,fr*.5,Y(H-dd*D)))}
  if(d.show.f){g.fillStyle='#ffd84d';
   [[0,0],[1,10],[2,20],[3,30],[4,40],[5,50],[5.5,60],[6,70],[6.5,80],[7,90]].forEach(([dd,v])=>text(v,X(W-dd*D),fr*.58))}
  if(d.show.t){g.fillStyle='#7fe6f7';
   [[1,10],[2,20],[3,30],[4,40],[4.5,50],[5,60],[5.5,70],[6,80]].forEach(([dd,v])=>text(v,X(W-dd*D),Y(H)-fs*.9))}
  if(d.mode==='4'){g.fillStyle='#b9f59a';for(let i=0;i<=4;i++)text(i*10,X(0)+fs*.9,Y(H-i*D));
   if(d.T4!=null){const y=Y(fourthY(d.T4));g.fillStyle='rgba(150,240,120,.35)';g.strokeStyle='#b9f59a';g.lineWidth=2;g.beginPath();g.arc(X(0)+R*k,y,R*k*1.6,0,7);g.fill();g.stroke()}}
  // 목표 표시
  if(d.mode!=='4'&&d.T!=null){const x=X(W-(d.T<=40?d.T/10:4+(d.T-40)/20)*D),y=Y(H);
   g.fillStyle='rgba(95,216,238,.35)';g.strokeStyle='#7fe6f7';g.lineWidth=2;g.beginPath();g.arc(x,y-R*k,R*k*1.6,0,7);g.fill();g.stroke()}
  // 정답 겨냥선
  const a=d.ans;
  if(d.reveal&&a){const o=a.q,f=firstPos(a.F);g.strokeStyle='rgba(255,216,77,.9)';g.lineWidth=1.5;g.setLineDash([6,4]);
   g.beginPath();g.moveTo(X(o.x),Y(o.y));g.lineTo(X(f.x),Y(f.y));g.stroke();g.setLineDash([])}
  // v1.52: 앱이 읽은 출발수(수구수)를 보이게 — 겨냥선을 뒤로 연장한 점선 + 숫자
  if(!h.anim){const ar=arrive(d.cb,d.F);if(ar&&ar.q){g.strokeStyle='rgba(255,138,122,.85)';g.lineWidth=1.3;g.setLineDash([4,4]);g.beginPath();g.moveTo(X(d.cb.x),Y(d.cb.y));g.lineTo(X(ar.q.x),Y(ar.q.y));g.stroke();g.setLineDash([]);
   const lx=X(ar.q.x)+(ar.q.x<1?fs*2.4:0),ly=Y(ar.q.y)-(ar.q.x<1?0:fs*1.6);g.fillStyle='rgba(20,10,10,.75)';const tw=fs*3.6;g.fillRect(lx-tw/2,ly-fs*.7,tw,fs*1.4);g.fillStyle='#ff8a7a';text('출발 '+f1(r5(ar.C)),lx,ly)}}
  // 내 겨냥선
  if(!h.anim){const f=firstPos(d.F);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.2;g.beginPath();g.moveTo(X(d.cb.x),Y(d.cb.y));g.lineTo(X(f.x),Y(f.y));g.stroke()}
  // 친 경로
  const s=h.anim?null:(d.reveal&&d.ansShot)||d.shot;
  if(s){g.strokeStyle=s===d.ansShot?'rgba(255,216,77,.85)':'rgba(255,255,255,.85)';g.lineWidth=1.4;g.beginPath();s.path.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke()}
  const b=h.anim||d.cb;
  g.strokeStyle='rgba(255,106,92,.9)';g.lineWidth=2;g.beginPath();g.arc(X(b.x),Y(b.y),R*k+4,0,7);g.stroke();
  drawBall(g,X(b.x),Y(b.y),R*k,COL.w);
 }
});
})();
