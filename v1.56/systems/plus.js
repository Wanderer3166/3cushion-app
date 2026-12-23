// ===== 시스템: 플러스 (단-장-장, 수구수 + 1쿠션수 = 3쿠션수) =====
// 좌표 약속: 수구수·3쿠션수 = 위 장쿠션(y=0), 왼쪽 코너에서 포인트마다 10.
// 1쿠션 = 왼쪽 단쿠션, 아래 코너에서 위로: 반 포인트 20, 1포인트 30, 1.5포인트 40, 2포인트 50.
// 2쿠션 = 아래 장쿠션. 화면의 경로는 시스템이 예측하는 이상적인 경로(물리 계산 아님).
// 근거: INPROD「3쿠션 당구 플러스 시스템」, japong.com 플러스 시스템.
(()=>{ // 함수 이름이 index.html 전역(solve 등)을 덮어쓰지 않도록 감쌈
const ID='plus';
/* v1.55: 수구수·1쿠션수는 프레임 포인트 줄(쿠션 날에서 DF 바깥)에서 읽음 */
const cuePos=c=>({x:c/10*D,y:-DF});
const firstPos=f=>({x:-DF,y:H-(0.5+(f-20)/20)*D});
const firstNum=y=>20+((H-y)/D-0.5)*20;
const topNum=x=>x/D*10;
function backHit(f,p){const a=firstPos(f),dx=p.x-a.x,dy=p.y-a.y;if(dy>=-1e-6||dx<=0)return null;const u=(-DF-a.y)/dy,x=a.x+dx*u;return x>=0&&x<=W?{x,y:-DF}:null}
function solveF(p,T){let prev=null;
 for(let f=15;f<=60;f+=0.25){const q=backHit(f,p);if(!q){prev=null;continue}const g=topNum(q.x)+f-T;
  if(prev&&prev.g*g<=0){const F=prev.f+(f-prev.f)*prev.g/(prev.g-g),q2=backHit(F,p);return{F,C:topNum(q2.x),q:q2}}prev={f,g}}
 return null}
// 시스템 예측 경로: 수구 → 1쿠션 → 2쿠션(아래) → 3쿠션 도착(위)
function track(p,f){const q=backHit(f,p);if(!q)return null;const C=topNum(q.x),T=C+f,a=firstPos(f),xt=T/10*D;
 /* 공 중심 경로: 겨냥선이 쿠션 날(x=R)에 닿는 곳 → 아래 장쿠션(거울) → 3쿠션 날 */const t1=(R-p.x)/(a.x-p.x),P1=[R,p.y+(a.y-p.y)*t1],P3=[Math.max(R,Math.min(W-R,xt)),R],my=2*(H-R)-R,u=(H-R-P1[1])/(my-P1[1]),P2=[P1[0]+(P3[0]-P1[0])*u,H-R];
 return{C,T,path:[[p.x,p.y],P1,P2,P3]}}
const f1=n=>(Math.round(n*10)/10).toString();
const S=()=>SYSTEMS.find(x=>x.id===ID);
registerSystem({
 id:ID,group:'돌리기 계열',name:'플러스 시스템',
 mount(strip,body,api){
  this.api=api;const d=api.data(ID);this.d=d;d.show=d.show||{c:true,f:true};d.stats=d.stats||{n:0,ok:0,last:[]};
  if(!d.cb)this.newProblem();
  strip.innerHTML=`
   <div class="box"><h4>목표 3쿠션</h4><div class="big c-cyan" id="plT">–</div></div>
   <div class="box"><h4>내 1쿠션 겨냥</h4><div class="big c-gold" id="plF">–</div>
    <div class="g2"><button class="sbtn" data-df="-5">−5</button><button class="sbtn" data-df="5">+5</button><button class="sbtn" data-df="-1">−1</button><button class="sbtn" data-df="1">+1</button></div></div>
   <button class="sbtn pri" id="plShoot">치기</button>
   <div class="box res" id="plRes" aria-live="polite">겨냥값을 정하고 ‘치기’</div>
   <button class="sbtn" id="plAns">정답 보기</button>
   <button class="sbtn" id="plNew">새 문제</button>`;
  body.innerHTML=`
   <div class="box"><h3><i>①</i>원리</h3>
    <div class="f">수구수 + 1쿠션수 = 3쿠션수</div>
    <ul><li>경로: 1쿠션 단쿠션 → 2쿠션 장쿠션 → 3쿠션 장쿠션(수구수와 같은 쿠션)</li>
    <li>당점: 상단 2팁이 기본입니다. 좌우 회전량은 참고 자료에 따로 나와 있지 않습니다.</li>
    <li>수구수는 겨냥선을 뒤로 연장해 닿는 장쿠션의 숫자입니다. 적구를 먼저 맞히는 경우에는 적구를 맞힌 뒤 수구가 나가는 방향을 뒤로 연장해 읽습니다.</li></ul></div>
   <div class="box"><h3><i>②</i>숫자 표시</h3>
    <div class="lg"><button id="plLc" class="c-red">수구수·3쿠션수</button><button id="plLf" class="c-gold">1쿠션수</button></div>
    <p style="font-size:13px;color:var(--mute);margin-top:6px">수구수와 3쿠션수는 같은 장쿠션을 쓰며 코너 0에서 포인트마다 10씩 늘어납니다. 1쿠션수는 단쿠션 코너에서 반 포인트가 20, 1포인트가 30, 그 뒤 반 포인트마다 10씩 늘어납니다. 1쿠션 20보다 코너 쪽은 0으로 계산하지 않습니다.</p></div>
   <div class="box"><h3><i>③</i>계산</h3><div id="plCalc"></div></div>
   <div class="box"><h3><i>④</i>연습 기록</h3><div class="stat" id="plStat"></div>
    <p style="font-size:13px;color:var(--mute);margin-top:6px">정답 기준: 1쿠션수가 시스템 값과 ±2 이내. 수구를 끌어 옮기면 같은 목표로 다시 계산합니다.</p></div>
   <div class="box"><h3><i>⑤</i>보정 메모</h3><ul>
    <li><b>수구수 10~30</b>: 계산보다 길어집니다. 수구가 0~30에서 출발하면 공식을 그대로 쓰지 않습니다.</li>
    <li><b>수구수 50~80</b>: 계산보다 짧아집니다.</li>
    <li><b>1쿠션이 코너 쪽(10 방향)</b>: 회전이 배로 걸려 짧아지므로 회전을 빼거나 보정합니다.</li>
    <li><b>화면의 경로</b>는 시스템이 예측하는 이상적인 선입니다. 실제 공은 위 보정만큼 달라집니다.</li></ul>
    <p style="font-size:13px;color:var(--mute);margin-top:6px">참고: <a href="https://inprod.co.kr/3%EC%BF%A0%EC%85%98-%EB%8B%B9%EA%B5%AC-%ED%94%8C%EB%9F%AC%EC%8A%A4-%EC%8B%9C%EC%8A%A4%ED%85%9C/">INPROD 플러스 시스템</a>, <a href="https://japong.com/billiards/3cushion/system_plus/plus_system.html">japong 플러스 시스템</a></p></div>`;
  const $=i=>document.getElementById(i);
  strip.querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>{d.F=Math.max(20,Math.min(60,(d.F??30)+ +b.dataset.df));d.shot=null;this.show()});
  $('plShoot').onclick=()=>this.shoot();
  $('plAns').onclick=()=>{d.reveal=true;this.show();if(d.ans){const t=track(d.cb,d.ans.F);if(t)api.animPath(t.path,()=>this.show())}};
  $('plNew').onclick=()=>{api.stopAnim();this.newProblem();this.show()};
  [['plLc','c'],['plLf','f']].forEach(([id,k])=>$(id).onclick=()=>{d.show[k]=!d.show[k];this.show()});
  this.show();
 },
 newProblem(){const d=this.d;
  for(let t=0;t<300;t++){const C=30+5*Math.floor(Math.random()*7),F=20+5*Math.floor(Math.random()*7),T=C+F;if(T>80)continue;
   const o=cuePos(C),a=firstPos(F),u=0.2+Math.random()*0.4,p={x:o.x+(a.x-o.x)*u,y:o.y+(a.y-o.y)*u};
   if(p.x<R+8||p.y<R+8||p.y>H-R-8)continue;d.cb=p;d.T=T;break}
  d.shot=null;d.reveal=false;d.scored=false;this.solve();d.F=d.ans&&Math.abs(d.ans.F-30)<8?50:30;this.api.save()},
 solve(){this.d.ans=solveF(this.d.cb,this.d.T)},
 shoot(){const d=this.d,api=this.api;if(api.animating)return;const t=track(d.cb,d.F);d.shot=t;
  if(t&&!d.scored&&d.ans){d.scored=true;const ok=Math.abs(d.F-d.ans.F)<=2;d.stats.n++;if(ok)d.stats.ok++;d.stats.last=[...d.stats.last.slice(-9),ok?1:0]}
  if(t)api.animPath(t.path,()=>this.show());this.show();api.save()},
 show(){const d=this.d,api=this.api,$=i=>document.getElementById(i);
  api.setHead('플러스 시스템','돌리기 계열 · 수구수 + 1쿠션수 = 3쿠션수');api.setTip(0,2);
  $('plT').textContent=d.T;$('plF').textContent=d.F;
  [['plLc','c'],['plLf','f']].forEach(([id,k])=>$(id).setAttribute('aria-pressed',d.show[k]));
  const s=d.shot,a=d.ans;
  $('plRes').innerHTML=!s?'겨냥값을 정하고 ‘치기’':`<b class="c-cyan">예측 3쿠션 ${f1(s.T)}</b>수구수 ${f1(s.C)} + ${d.F}`+(a?`<br>${Math.abs(d.F-a.F)<=2?'<span class="c-gold">계산 정답</span>':'계산 다시 확인'}`:'');
  const st=d.stats,rate=st.n?Math.round(st.ok/st.n*100):0;
  $('plStat').innerHTML=`<div><b>${st.n}</b><span>푼 문제</span></div><div><b>${st.ok}</b><span>계산 정답</span></div><div><b>${rate}%</b><span>정답률</span></div><div><b>${st.last.length?st.last.map(v=>v?'●':'○').join(''):'–'}</b><span>최근</span></div>`;
  $('plCalc').innerHTML=!a?'<p>이 위치에서는 시스템 경로가 나오지 않습니다. 수구를 옮기거나 새 문제를 누르세요.</p>':!d.reveal?`<ol><li>목표 3쿠션수: <b class="c-cyan">${d.T}</b></li><li>수구를 지나는 겨냥선을 뒤로 연장해 위 장쿠션에서 수구수를 읽습니다.</li><li>${d.T} − 수구수 = 1쿠션수. 겨냥선이 그 숫자를 지나도록 맞추세요.</li></ol><p style="font-size:13px;color:var(--mute)">‘정답 보기’를 누르면 단계별 값이 나옵니다.</p>`:`<ol><li>목표 3쿠션수: <b class="c-cyan">${d.T}</b></li><li>겨냥선 연장 → 수구수 <b class="c-red">${f1(a.C)}</b></li><li>${d.T} − ${f1(a.C)} = 1쿠션수 <b class="c-gold">${f1(a.F)}</b></li></ol>`;
  api.render()},
 drag:{get(){return S().d.cb},set(p){const s=S();s.d.cb=p;s.d.shot=null},done(){const s=S();s.d.scored=false;s.d.reveal=false;s.solve();s.show()}},
 draw(g,h){const d=this.d;if(!d)return;const{X,Y,text,fr,k}=h;
  const fs=Math.max(10,fr*.46);g.font=`700 ${fs}px "Noto Sans KR",sans-serif`;g.textAlign='center';g.textBaseline='middle';
  if(d.show.c){g.fillStyle='#ff8a7a';for(let i=0;i<=8;i++)text(i*10,X(i*D),fr*.58)}
  if(d.show.f){g.fillStyle='#ffd84d';[[0.5,20],[1,30],[1.5,40],[2,50],[2.5,60]].forEach(([dd,v])=>text(v,fr*.5,Y(H-dd*D)))}
  if(d.T!=null){const x=X(d.T/10*D);g.fillStyle='rgba(95,216,238,.35)';g.strokeStyle='#7fe6f7';g.lineWidth=2;g.beginPath();g.arc(x,Y(0)+R*k,R*k*1.6,0,7);g.fill();g.stroke()}
  const a=d.ans;
  if(d.reveal&&a){const f=firstPos(a.F);g.strokeStyle='rgba(255,216,77,.9)';g.lineWidth=1.5;g.setLineDash([6,4]);g.beginPath();g.moveTo(X(a.q.x),Y(a.q.y));g.lineTo(X(f.x),Y(f.y));g.stroke();g.setLineDash([])}
  if(!h.anim){const f=firstPos(d.F);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.2;g.beginPath();g.moveTo(X(d.cb.x),Y(d.cb.y));g.lineTo(X(f.x),Y(f.y));g.stroke()}
  const s=h.anim?null:(d.reveal&&a?track(d.cb,a.F):d.shot);
  if(s){g.strokeStyle=d.reveal?'rgba(255,216,77,.85)':'rgba(255,255,255,.85)';g.lineWidth=1.4;g.beginPath();s.path.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke()}
  const b=h.anim||d.cb;g.strokeStyle='rgba(255,106,92,.9)';g.lineWidth=2;g.beginPath();g.arc(X(b.x),Y(b.y),R*k+4,0,7);g.stroke();drawBall(g,X(b.x),Y(b.y),R*k,COL.w)}
});
})();
