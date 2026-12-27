// ===== 시스템: 무회전 (반사각 원리) =====
// 회전이 없으면 쿠션에서 입사각 ≈ 반사각. 목표 공을 쿠션 너머로 대칭(거울상)시키는 것을 3번 반복해
// 그 점을 겨냥하면 장-단-장 경로로 목표에 닿는다. 공의 중심은 쿠션에서 반지름만큼 떨어진 선에서 반사된다.
// 경로: 1쿠션 위 장쿠션(y=0) → 2쿠션 오른쪽 단쿠션(x=W) → 3쿠션 아래 장쿠션(y=H) → 목표.
(()=>{ // 함수 이름이 index.html 전역(solve 등)을 덮어쓰지 않도록 감쌈
const ID='no-english',LT=R,RT=W-R,BT=H-R;
const f1=n=>(Math.round(n*10)/10).toString();
const S=()=>SYSTEMS.find(x=>x.id===ID);
const mirror=q=>{const q1={x:q.x,y:2*BT-q.y},q2={x:2*RT-q1.x,y:q1.y};return{x:q2.x,y:2*LT-q2.y}};
// 1쿠션 겨냥 포인트(위 장쿠션, 왼쪽 코너 0 → 오른쪽 8)에서 시작한 반사 경로
function geoPath(p,fp,n){
 let x=p.x,y=p.y;const tx=fp*D,ty=LT;let dx=tx-x,dy=ty-y;const L=Math.hypot(dx,dy);if(dy>=0)return null;dx/=L;dy/=L;
 const out=[[x,y]],rails=[];
 for(let i=0;i<n;i++){let t=1e12,r=-1,u;
  if(dx>1e-9){u=(RT-x)/dx;if(u<t){t=u;r=1}}else if(dx<-1e-9){u=(LT-x)/dx;if(u<t){t=u;r=3}}
  if(dy>1e-9){u=(BT-y)/dy;if(u<t){t=u;r=2}}else if(dy<-1e-9){u=(LT-y)/dy;if(u<t){t=u;r=0}}
  x+=dx*t;y+=dy*t;out.push([x,y]);rails.push(r);if(r%2)dx=-dx;else dy=-dy}
 return{path:out,rails,dir:[dx,dy]}}
function solve(p,q){const m=mirror(q),dx=m.x-p.x,dy=m.y-p.y;if(dy>=0)return null;const u=(LT-p.y)/dy,x=p.x+dx*u;
 if(x<0||x>W)return null;const g=geoPath(p,x/D,3);if(!g||g.rails.join('')!=='012')return null;return{F:x/D,g}}
function hits(g,q){ // 3쿠션 뒤 구간이 목표 공을 지나는지
 const[a,b]=[g.path[3],g.path[4]||g.path[3]];const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy;if(!L2)return false;
 const t=Math.max(0,Math.min(1,((q.x-a[0])*dx+(q.y-a[1])*dy)/L2));return Math.hypot(a[0]+dx*t-q.x,a[1]+dy*t-q.y)<2*R}
registerSystem({
 id:ID,group:'무회전 계열',name:'무회전 (반사각 원리)',short:'반사각 원리',tag:'무회전 반사각',
 mount(strip,body,api){
  this.api=api;const d=api.data(ID);this.d=d;d.stats=d.stats||{n:0,ok:0,last:[]};
  if(!d.cb)this.newProblem();
  strip.innerHTML=`
   <div class="box"><h4>내 1쿠션 겨냥</h4><div class="big c-gold" id="neF">–</div><div class="res" style="font-size:13px">위 장쿠션 포인트</div>
    <div class="g2"><button class="sbtn" data-df="-0.5">−0.5</button><button class="sbtn" data-df="0.5">+0.5</button><button class="sbtn" data-df="-0.1">−0.1</button><button class="sbtn" data-df="0.1">+0.1</button></div></div>
   <button class="sbtn pri" id="neShoot">치기</button>
   <div class="box res" id="neRes" aria-live="polite">겨냥점을 정하고 ‘치기’</div>
   <button class="sbtn" id="neAns">정답 보기</button>
   <button class="sbtn" id="neNew">새 문제</button>`;
  body.innerHTML=`
   <div class="box"><h3><i>①</i>원리</h3>
    <div class="f">입사각 = 반사각 → 목표를 쿠션 너머로 3번 접은 점을 겨냥</div>
    <ul><li>경로: 1쿠션 장쿠션 → 2쿠션 단쿠션 → 3쿠션 장쿠션 → 목표 공(빨간공)</li>
    <li>당점: 정중앙, 회전 없음. 세기: 중간, 끊지 말고 부드럽게</li>
    <li>목표 공을 3쿠션(아래 장쿠션) 너머로 대칭 → 그 점을 2쿠션(단쿠션) 너머로 대칭 → 다시 1쿠션(위 장쿠션) 너머로 대칭. 수구에서 마지막 점을 잇는 선이 1쿠션과 만나는 곳이 겨냥점입니다.</li></ul></div>
   <div class="box"><h3><i>②</i>숫자 표시</h3>
    <p style="font-size:14px">위 장쿠션에 왼쪽 코너 0부터 0~8포인트를 표시합니다. 공의 중심은 쿠션 면에서 반지름만큼 떨어진 선에서 반사되므로, 겨냥점도 그 선 기준입니다.</p></div>
   <div class="box"><h3><i>③</i>계산</h3><div id="neCalc"></div></div>
   <div class="box"><h3><i>④</i>연습 기록</h3><div class="stat" id="neStat"></div>
    <p style="font-size:13px;color:var(--mute);margin-top:6px">정답 기준: 겨냥점이 정답과 ±0.15포인트 이내. 수구나 빨간공을 끌어 옮기면 다시 계산합니다.</p></div>
   <div class="box"><h3><i>⑤</i>보정 메모</h3><ul>
    <li><b>실제 공은 짧아집니다</b>: 쿠션이 공을 완전히 튕겨 내지 못해(반발 계수 1 미만) 반사각이 입사각보다 조금 작아지고, 공이 쿠션을 따라 눕듯이 나옵니다. 흰 선(반사각)과 하늘색 선(이 앱의 물리 엔진)의 차이가 그 양입니다.</li>
    <li><b>세게 칠수록</b> 쿠션이 더 눌려 각이 더 좁아집니다.</li>
    <li><b>밀거나 끌면</b> 쿠션을 맞은 뒤 휘어서 반사각이 달라지니, 정중앙을 지키세요.</li>
    <li>짧아지는 만큼 1쿠션 겨냥을 조금 길게(목표 쪽에서 먼 쪽으로) 잡아 보정합니다.</li></ul></div>`;
  const $=i=>document.getElementById(i);
  strip.querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>{d.F=Math.round(Math.max(0.5,Math.min(7.5,(d.F??4)+ +b.dataset.df))*10)/10;d.shot=null;this.show()});
  $('neShoot').onclick=()=>this.shoot();
  $('neAns').onclick=()=>{d.reveal=true;this.show();if(d.ans){const g=geoPath(d.cb,d.ans.F,4);api.animPath(g.path.slice(0,4).concat([[d.q.x,d.q.y]]),()=>this.show())}};
  $('neNew').onclick=()=>{api.stopAnim();this.newProblem();this.show()};
  this.show();
 },
 newProblem(){const d=this.d;
  for(let t=0;t<500;t++){
   const p={x:D*(0.5+Math.random()*3.5),y:D*(1.5+Math.random()*2.3)};if(p.y>BT-10)continue;
   const F=Math.round((p.x/D+1.5+Math.random()*4)*10)/10;if(F>7.6)continue;
   const g=geoPath(p,F,4);if(!g||g.rails.slice(0,3).join('')!=='012')continue;
   const a=g.path[3],b=g.path[4],u=0.3+Math.random()*0.4,q={x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u};
   if(q.x<R*2||q.x>W-R*2||q.y<R*2||q.y>H-R*2||Math.hypot(q.x-p.x,q.y-p.y)<R*6)continue;
   d.cb=p;d.q=q;break}
  d.shot=null;d.reveal=false;d.scored=false;this.solve();d.F=d.ans?Math.round((d.ans.F+(Math.random()<.5?-1:1)*(1+Math.random()))*10)/10:4;d.F=Math.max(0.5,Math.min(7.5,d.F));this.api.save()},
 solve(){const d=this.d;d.ans=solve(d.cb,d.q)},
 shoot(){const d=this.d,api=this.api;if(api.animating)return;const g=geoPath(d.cb,d.F,4);if(!g)return;
  const ang=Math.atan2(LT-d.cb.y,d.F*D-d.cb.x),ph=fast(d.cb,ang,SPEEDS[2],0,VLV.indexOf(0),[],api.st.A,true,true);
  // 쿠션 뒤 휘는 점이 path에 끼어들므로, 레일 위 점을 세어 4번째 쿠션까지만 남긴다
  const onRail=([x,y])=>x<=LT+1||x>=RT-1||y<=LT+1||y>=BT-1;let nr=0,cut=ph.path.length;for(let i=1;i<ph.path.length;i++)if(onRail(ph.path[i])&&++nr===4){cut=i+1;break}
  d.shot={g,ph:ph.path.slice(0,cut),hit:g.rails.slice(0,3).join('')==='012'&&hits(g,d.q)};
  if(!d.scored&&d.ans){d.scored=true;const ok=Math.abs(d.F-d.ans.F)<=0.15+1e-9;d.stats.n++;if(ok)d.stats.ok++;d.stats.last=[...d.stats.last.slice(-9),ok?1:0]}
  api.animPath(g.path,()=>this.show());this.show();api.save()},
 show(){const d=this.d,api=this.api,$=i=>document.getElementById(i);
  api.setHead('무회전 (반사각 원리)','무회전 계열 · 대칭점을 3번 접어 겨냥');api.setTip(0,0);
  $('neF').textContent=f1(d.F);const s=d.shot,a=d.ans;
  $('neRes').innerHTML=!s?'겨냥점을 정하고 ‘치기’':`<b class="${s.hit?'c-gold':''}">${s.hit?'반사각으로 적중':'빗나감'}</b>`+(a?`정답과 차이 ${f1(d.F-a.F)}포인트`:'');
  const st=d.stats,rate=st.n?Math.round(st.ok/st.n*100):0;
  $('neStat').innerHTML=`<div><b>${st.n}</b><span>푼 문제</span></div><div><b>${st.ok}</b><span>정답</span></div><div><b>${rate}%</b><span>정답률</span></div><div><b>${st.last.length?st.last.map(v=>v?'●':'○').join(''):'–'}</b><span>최근</span></div>`;
  $('neCalc').innerHTML=!a?'<p>이 배치에서는 장-단-장 반사 경로가 나오지 않습니다. 공을 옮기거나 새 문제를 누르세요.</p>':!d.reveal?'<ol><li>빨간공을 아래 장쿠션 너머로 대칭시킵니다.</li><li>그 점을 오른쪽 단쿠션 너머로, 다시 위 장쿠션 너머로 대칭시킵니다.</li><li>수구에서 마지막 점을 잇는 선이 위 장쿠션과 만나는 포인트가 겨냥점입니다.</li></ol><p style="font-size:13px;color:var(--mute)">‘정답 보기’를 누르면 값과 경로가 나옵니다.</p>':`<ol><li>세 번 대칭시킨 점을 향한 선</li><li>1쿠션 겨냥: 위 장쿠션 <b class="c-gold">${f1(a.F)}포인트</b></li><li>2쿠션: 오른쪽 단쿠션 ${f1(a.g.path[2][1]/D)}포인트 → 3쿠션: 아래 장쿠션 ${f1(a.g.path[3][0]/D)}포인트</li></ol>`;
  api.render()},
 drag:{get(){return S().d.cb},set(p){const s=S();s.d.cb=p;s.d.shot=null},done(){const s=S();s.d.scored=false;s.d.reveal=false;s.solve();s.show()}},
 draw(g,h){const d=this.d;if(!d)return;const{X,Y,text,fr,k}=h;
  const fs=Math.max(10,fr*.46);g.font=`700 ${fs}px "Noto Sans KR",sans-serif`;g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#ffd84d';for(let i=0;i<=8;i++)text(i,X(i*D),fr*.58);
  const a=d.ans;
  if(d.reveal&&a&&!h.anim){g.strokeStyle='rgba(255,216,77,.9)';g.lineWidth=1.5;g.setLineDash([6,4]);g.beginPath();a.g.path.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.lineTo(X(d.q.x),Y(d.q.y));g.stroke();g.setLineDash([])}
  if(!h.anim){const fx=X(d.F*D);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.2;g.beginPath();g.moveTo(X(d.cb.x),Y(d.cb.y));g.lineTo(fx,Y(LT));g.stroke()}
  const s=d.shot;
  if(s&&!h.anim){g.lineWidth=1.4;g.strokeStyle='rgba(255,255,255,.9)';g.beginPath();s.g.path.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke();
   g.strokeStyle='rgba(95,216,238,.85)';g.setLineDash([3,3]);g.beginPath();s.ph.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke();g.setLineDash([])}
  drawBall(g,X(d.q.x),Y(d.q.y),R*k,COL.r);
  const b=h.anim||d.cb;g.strokeStyle='rgba(255,106,92,.9)';g.lineWidth=2;g.beginPath();g.arc(X(b.x),Y(b.y),R*k+4,0,7);g.stroke();drawBall(g,X(b.x),Y(b.y),R*k,COL.w)}
});
})();
