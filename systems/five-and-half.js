// ===== 시스템: 파이브 앤 하프 (돌리기 계열) =====
// 좌표 약속: 1쿠션 = 위 장쿠션(y=0), 2쿠션 = 오른쪽 단쿠션(x=W), 3쿠션 = 아래 장쿠션(y=H).
// 수구수: 왼쪽 아래 코너 50, 아래 장쿠션을 따라 오른쪽으로 포인트마다 −5(10까지), 왼쪽 단쿠션을 따라 위로 +10(80까지), 그 뒤 반 포인트마다 +10.
// 1쿠션수: 오른쪽 위 코너 0, 위 장쿠션을 따라 왼쪽으로 포인트마다 +10(50까지), 그 뒤 반 포인트마다 +10.
// 3쿠션수: 오른쪽 아래 코너 0, 아래 장쿠션을 따라 왼쪽으로 포인트마다 +10(40까지), 그 뒤 반 포인트마다 +10.
(()=>{ // 함수 이름이 index.html 전역(solve 등)을 덮어쓰지 않도록 감쌈
const SD=3,VN=0,VT=VLV.indexOf(VN),V0=SPEEDS[2];
const cuePos=c=>c<=50?{x:(50-c)/5*D,y:H}:{x:0,y:H-(c<=80?(c-50)/10:3+(c-80)/20)*D};
const firstPos=f=>({x:W-(f<=50?f/10:5+(f-50)/20)*D,y:0});
const thirdNum=x=>{const d=(W-x)/D;return d<=4?d*10:40+(d-4)*20};
function cueNumAt(p){ // 레일 위 점 → 수구수
 if(Math.abs(p.y-H)<1)return 50-p.x/D*5;
 const d=(H-p.y)/D;return d<=3?50+d*10:80+(d-3)*20;
}
// 1쿠션 겨냥점에서 수구를 지나 뒤쪽 레일까지 연장한 점
function backHit(f,p){
 const a=firstPos(f),dx=p.x-a.x,dy=p.y-a.y;
 let t=1e9,q=null;
 if(dy>1e-6){const u=(H-a.y)/dy;if(u<t){t=u;q={x:a.x+dx*u,y:H}}}
 if(dx<-1e-6){const u=(0-a.x)/dx;if(u<t){t=u;q={x:0,y:a.y+dy*u}}}
 return q&&q.x>=-1&&q.y<=H+1?q:null;
}
// 정답: 수구수 − 1쿠션수 = 3쿠션 목표 가 되는 1쿠션수
function solveF(p,T){
 let prev=null;
 for(let f=0;f<=90;f+=0.5){const q=backHit(f,p);if(!q){prev=null;continue}
  const c=cueNumAt(q),g=c-f-T;
  if(prev&&prev.g*g<=0){const fr=prev.g/(prev.g-g),F=prev.f+(f-prev.f)*fr;const q2=backHit(F,p);return{F,C:cueNumAt(q2),q:q2}}
  prev={f,g};
 }
 return null;
}
function shoot(p,f,A){
 const a=firstPos(f),ang=Math.atan2(a.y-p.y,a.x-p.x);
 const r=fast(p,ang,V0,SD,VT,[],A,true,true);
 const path=r.path,rails=r.rails||[];
 const hp=path.filter(([x,y])=>x<=R+1||x>=W-R-1||y<=R+1||y>=H-R-1); // 쿠션 접점만(쿠션 뒤 휘는 구간 점은 뺌)
 let land=null;if(rails[2]===2&&hp[2])land={x:hp[2][0],y:hp[2][1],n:thirdNum(hp[2][0])};
 return{path,rails,land};
}
const f1=n=>(Math.round(n*10)/10).toString();
const r5=n=>Math.round(n*2)/2;

registerSystem({
 id:'five-and-half',group:'돌리기 계열',name:'파이브 앤 하프',
 mount(strip,body,api){
  this.api=api;const d=api.data(this.id);this.d=d;
  d.show=d.show||{c:true,f:true,t:true};d.stats=d.stats||{n:0,ok:0,last:[]};
  if(!d.cb)this.newProblem();
  strip.innerHTML=`
   <div class="box"><h4>목표 3쿠션</h4><div class="big c-cyan" id="fhT">–</div></div>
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
    <li>당점: 진행 방향 3팁(9시·3시), 중단. 세기: 중간, 일정하게</li>
    <li>수구수는 수구가 놓인 자리가 아니라, 겨냥선을 뒤로 연장해 닿는 쿠션의 숫자입니다.</li></ul></div>
   <div class="box"><h3><i>②</i>숫자 표시</h3>
    <div class="lg"><button id="fhLc" class="c-red">수구수</button><button id="fhLf" class="c-gold">1쿠션수</button><button id="fhLt" class="c-cyan">3쿠션수</button></div>
    <p style="font-size:13px;color:var(--mute);margin-top:6px">수구수는 코너 50에서 장쿠션 쪽으로 포인트당 5씩 줄고, 단쿠션 쪽으로 10씩 늘어 80 뒤로는 반 포인트마다 10씩. 1쿠션수는 50, 3쿠션수는 40을 지나면 반 포인트마다 10씩 늘어납니다.</p></div>
   <div class="box"><h3><i>③</i>계산</h3><div id="fhCalc"></div></div>
   <div class="box"><h3><i>④</i>연습 기록</h3><div class="stat" id="fhStat"></div>
    <p style="font-size:13px;color:var(--mute);margin-top:6px">정답 기준: 계산한 1쿠션수가 시스템 값과 ±2 이내. 수구를 끌어 옮기면 같은 목표로 다시 계산합니다.</p></div>
   <div class="box"><h3><i>⑤</i>보정 메모</h3><ul>
    <li><b>수구수 50보다 작을 때</b>: 공이 짧게 떨어집니다. 50에서 1포인트 멀어질 때마다 약 5×0.7만큼 1쿠션수를 줄이세요. 예: 40 − 20 = 20 → 1쿠션 16.5</li>
    <li><b>수구수 50보다 클 때</b>: 공이 길게 빠집니다. 같은 비율로 1쿠션수를 늘립니다. 예: 60 − 20 = 40 → 1쿠션 43.5</li>
    <li><b>3쿠션 40 이후</b>: 3쿠션 숫자 간격이 반으로 줄어듭니다. 실제 도착은 30→약 29, 40→약 37, 50→약 44.</li>
    <li><b>얇은 두께로 회전이 풀릴 때</b>: 3쿠션이 약 5 길어집니다.</li>
    <li><b>테이블 상태</b>: 무거운 테이블은 짧게, 빠른 테이블은 길게 갑니다.</li>
    <li><b>이 앱의 ‘치기’</b>: 간이 물리 엔진 결과입니다. 코너 50 출발에는 잘 맞지만, 수구수가 50에서 멀어지면 실제 테이블과 보정 방향이 다를 수 있으니 위 보정을 기준으로 삼으세요.</li>
    </ul>
    <p style="font-size:13px;color:var(--mute);margin-top:6px">참고: <a href="https://m.cafe.daum.net/billiusclub/SzaS/1">3C 69 CLUB 파이브 앤 하프 개요</a>, <a href="https://windcjg.blogspot.com/2017/04/3.html">파이브 앤 하프 큐볼수·수구수 정리</a></p></div>`;
  const $=i=>document.getElementById(i);
  strip.querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>{d.F=Math.max(0,Math.min(90,(d.F??30)+ +b.dataset.df));d.shot=null;this.show()});
  $('fhShoot').onclick=()=>this.shoot();
  $('fhAns').onclick=()=>{d.reveal=true;this.show();if(d.ans){const s=shoot(d.cb,d.ans.F,api.st.A);d.ansShot=s;api.animPath(s.path,()=>this.show())}};
  $('fhNew').onclick=()=>{api.stopAnim();this.newProblem();this.show()};
  [['fhLc','c'],['fhLf','f'],['fhLt','t']].forEach(([id,k])=>$(id).onclick=()=>{d.show[k]=!d.show[k];this.show()});
  this.show();
 },
 newProblem(){
  const d=this.d;
  for(let t=0;t<300;t++){
   const C=20+5*Math.floor(Math.random()*15),T=10+5*Math.floor(Math.random()*7),F=C-T;
   if(F<0||F>80)continue;
   const o=cuePos(C),a=firstPos(F);if(a.x<o.x+D*0.8)continue;
   const u=0.1+Math.random()*0.3,p={x:o.x+(a.x-o.x)*u,y:o.y+(a.y-o.y)*u};
   if(p.x<R+8||p.y>H-R-8||p.y<R+8)continue;
   const s=shoot(p,F,this.api.st.A);if(s.rails[0]!==0||s.rails[1]!==1||s.rails[2]!==2)continue;
   d.cb=p;d.T=T;break;
  }
  d.shot=null;d.ansShot=null;d.reveal=false;d.scored=false;this.solve();d.F=d.ans&&Math.abs(d.ans.F-30)<8?60:30;this.api.save();
 },
 solve(){const d=this.d;d.ans=solveF(d.cb,d.T)},
 shoot(){
  const d=this.d,api=this.api;if(api.animating)return;
  const s=shoot(d.cb,d.F,api.st.A);d.shot=s;
  if(!d.scored&&d.ans){d.scored=true;const ok=Math.abs(d.F-d.ans.F)<=2;d.stats.n++;if(ok)d.stats.ok++;d.stats.last=[...d.stats.last.slice(-9),ok?1:0]}
  api.animPath(s.path,()=>this.show());this.show();api.save();
 },
 show(){
  const d=this.d,api=this.api,$=i=>document.getElementById(i);
  api.setHead('파이브 앤 하프','돌리기 계열 · 수구수 − 3쿠션수 = 1쿠션수');
  api.setTip(SD,VN);
  $('fhT').textContent=d.T;$('fhF').textContent=d.F;
  [['fhLc','c'],['fhLf','f'],['fhLt','t']].forEach(([id,k])=>$(id).setAttribute('aria-pressed',d.show[k]));
  const s=d.shot,a=d.ans;
  $('fhRes').innerHTML=!s?'겨냥값을 정하고 ‘치기’':s.land?`<b class="c-cyan">3쿠션 ${f1(r5(s.land.n))}</b>목표 ${d.T} · 차이 ${f1(s.land.n-d.T)}`+(a?`<br>${Math.abs(d.F-a.F)<=2?'<span class="c-gold">계산 정답</span>':'계산 다시 확인'}`:''):`<b>경로 이탈</b>${s.rails.length}쿠션: ${s.rails.map(r=>RS[r]).join('→')}`;
  const st=d.stats,rate=st.n?Math.round(st.ok/st.n*100):0;
  $('fhStat').innerHTML=`<div><b>${st.n}</b><span>푼 문제</span></div><div><b>${st.ok}</b><span>계산 정답</span></div><div><b>${rate}%</b><span>정답률</span></div><div><b>${st.last.length?st.last.map(v=>v?'●':'○').join(''):'–'}</b><span>최근</span></div>`;
  if(!a){$('fhCalc').innerHTML='<p>이 위치에서는 시스템 경로가 나오지 않습니다. 수구를 옮기거나 새 문제를 누르세요.</p>'}
  else if(!d.reveal){$('fhCalc').innerHTML=`<ol><li>목표 3쿠션수: <b class="c-cyan">${d.T}</b></li><li>수구를 지나는 겨냥선을 뒤로 연장해 수구수를 읽습니다.</li><li>수구수 − ${d.T} = 1쿠션수. 겨냥선이 같은 쿠션 숫자를 지나도록 맞추세요.</li></ol><p style="font-size:13px;color:var(--mute)">‘정답 보기’를 누르면 단계별 값이 나옵니다.</p>`}
  else{$('fhCalc').innerHTML=`<ol><li>목표 3쿠션수: <b class="c-cyan">${d.T}</b></li><li>겨냥선 연장 → 수구수 <b class="c-red">${f1(a.C)}</b></li><li>${f1(a.C)} − ${d.T} = 1쿠션수 <b class="c-gold">${f1(a.F)}</b></li>${d.ansShot&&d.ansShot.land?`<li>이 앱 물리 엔진의 도착: 3쿠션 ${f1(r5(d.ansShot.land.n))}</li>`:''}</ol>`}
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
  // 목표 표시
  if(d.T!=null){const x=X(W-(d.T<=40?d.T/10:4+(d.T-40)/20)*D),y=Y(H);
   g.fillStyle='rgba(95,216,238,.35)';g.strokeStyle='#7fe6f7';g.lineWidth=2;g.beginPath();g.arc(x,y-R*k,R*k*1.6,0,7);g.fill();g.stroke()}
  // 정답 겨냥선
  const a=d.ans;
  if(d.reveal&&a){const o=a.q,f=firstPos(a.F);g.strokeStyle='rgba(255,216,77,.9)';g.lineWidth=1.5;g.setLineDash([6,4]);
   g.beginPath();g.moveTo(X(o.x),Y(o.y));g.lineTo(X(f.x),Y(f.y));g.stroke();g.setLineDash([])}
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
