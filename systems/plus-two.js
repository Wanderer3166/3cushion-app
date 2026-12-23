// ===== 시스템: 플러스투 (코너 겨냥, 절반 법칙) =====
// 수구가 코너를 겨냥해 투팁으로 치면 코너(2쿠션)를 맞고 출발한 쪽 쿠션으로 돌아온다(3쿠션).
// 기준점 = 장쿠션 2포인트: 여기서 출발하면 자기 자리로 돌아온다.
// 도착 = 기준점과 출발 위치의 절반(가운데). 출발은 장쿠션 3포인트~코너~단쿠션 3포인트.
// 좌표 약속: 출발·도착 쿠션 = 아래 장쿠션(왼쪽 코너 0, 오른쪽으로 +) + 왼쪽 단쿠션(코너 0, 위로 −로 펼쳐 셈).
// 겨냥 코너 = 오른쪽 위 코너. 화면 경로는 시스템 예측선(물리 계산 아님).
// 근거: 「플러스투 시스템 완벽 정리」(6age.active9989.com, 방수좋아 당구TV 정리). 숫자 체계는 자료가 적어 사용자 확인이 필요함.
(()=>{ // 함수 이름이 index.html 전역(solve 등)을 덮어쓰지 않도록 감쌈
const ID='plus-two',REF=2,CORNER={x:W+DF,y:-DF}; /* v1.55: 겨냥 코너·출발 포인트는 프레임 포인트 줄(쿠션 날에서 DF 바깥) */
const sPos=s=>s>=0?{x:s*D,y:H}:{x:0,y:H+s*D};
const sPosF=s=>s>=0?{x:s*D,y:H+DF}:{x:-DF,y:H+s*D};
function startOf(p){ // 코너에서 수구를 지나 뒤로 연장한 점의 펼친 좌표
 const dx=p.x-CORNER.x,dy=p.y-CORNER.y;let best=null;
 if(dy>1e-6){const u=(H+DF-CORNER.y)/dy,x=CORNER.x+dx*u;if(x>=0&&x<=W)best={s:x/D}}
 if(!best&&dx<-1e-6){const u=(-DF-CORNER.x)/dx,y=CORNER.y+dy*u;if(y>=0&&y<=H)best={s:-(H-y)/D}}
 return best?best.s:null}
const arrive=s=>(s+REF)/2;
const sTxt=s=>s>=0?`장쿠션 ${f1(s)}포인트`:`단쿠션 ${f1(-s)}포인트`;
const f1=n=>(Math.round(n*10)/10).toString();
const S=()=>SYSTEMS.find(x=>x.id===ID);
registerSystem({
 id:ID,group:'돌리기 계열',name:'플러스투',
 mount(strip,body,api){
  this.api=api;const d=api.data(ID);this.d=d;d.stats=d.stats||{n:0,ok:0,last:[]};
  if(!d.cb)this.newProblem();
  strip.innerHTML=`
   <div class="box"><h4>내 예상 도착</h4><div class="big c-gold" id="p2A">–</div><div class="res" id="p2Au" style="font-size:13px"></div>
    <div class="g2"><button class="sbtn" data-da="-0.5">−0.5</button><button class="sbtn" data-da="0.5">+0.5</button><button class="sbtn" data-da="-0.1">−0.1</button><button class="sbtn" data-da="0.1">+0.1</button></div></div>
   <button class="sbtn pri" id="p2Go">확인</button>
   <div class="box res" id="p2Res" aria-live="polite">도착 지점을 예상하고 ‘확인’</div>
   <button class="sbtn" id="p2New">새 문제</button>`;
  body.innerHTML=`
   <div class="box"><h3><i>①</i>원리</h3>
    <div class="f">도착 = (출발 + 기준점 2) ÷ 2</div>
    <ul><li>수구로 반대편 코너를 겨냥해 투팁 회전으로 칩니다. 코너가 1·2쿠션, 출발한 쪽 쿠션이 3쿠션입니다.</li>
    <li>기준점은 장쿠션 2포인트입니다. 여기서 출발하면 자기 자리로 돌아옵니다.</li>
    <li>출발 위치는 수구와 코너를 잇는 선을 뒤로 연장해 쿠션에서 읽습니다. 장쿠션 3포인트부터 코너를 돌아 단쿠션 3포인트까지 씁니다.</li></ul></div>
   <div class="box"><h3><i>②</i>숫자 표시</h3>
    <p style="font-size:14px">아래 장쿠션은 코너 0에서 오른쪽으로 1·2·3포인트, 왼쪽 단쿠션은 코너 0에서 위로 1·2·3포인트입니다. 단쿠션 쪽은 기준점과의 거리를 코너를 돌아 이어서 셉니다. 금색 별이 기준점입니다.</p></div>
   <div class="box"><h3><i>③</i>계산</h3><div id="p2Calc"></div></div>
   <div class="box"><h3><i>④</i>연습 기록</h3><div class="stat" id="p2Stat"></div>
    <p style="font-size:13px;color:var(--mute);margin-top:6px">정답 기준: 예상 도착이 시스템 값과 ±0.2포인트 이내. 수구를 끌어 옮기면 다시 계산합니다.</p></div>
   <div class="box"><h3><i>⑤</i>보정 메모</h3><ul>
    <li><b>목적구 위치</b>: 목적구가 예상 도착에서 벗어나 있으면, 벗어난 거리의 절반만큼 도착 목표를 옮겨 계산합니다.</li>
    <li><b>평행 이동</b>: 수구가 기준선에서 벗어나 있으면 큐 라인을 유지한 채 평행 이동해 생각합니다.</li>
    <li><b>회전</b>: 기본은 투팁. 진행 각이 완만하거나 첫 쿠션 반응이 약하면 조금 더 줍니다.</li>
    <li><b>테이블</b>: 쿠션 길이·습도·탄성에 따라 코너 반응이 달라지니, 자주 가는 구장의 보정값을 따로 익히세요.</li>
    <li>이 시스템은 자료가 적어 숫자 체계를 제가 해석한 부분이 있습니다. 알고 계신 방식과 다르면 알려 주세요.</li></ul>
    <p style="font-size:13px;color:var(--mute);margin-top:6px">참고: <a href="https://6age.active9989.com/2026/07/learning-billiard_01247743813.html">플러스투 시스템 정리</a></p></div>`;
  const $=i=>document.getElementById(i);
  strip.querySelectorAll('[data-da]').forEach(b=>b.onclick=()=>{d.A=Math.round(Math.max(-2,Math.min(3,(d.A??1)+ +b.dataset.da))*10)/10;d.done=false;this.show()});
  $('p2Go').onclick=()=>this.go();
  $('p2New').onclick=()=>{api.stopAnim();this.newProblem();this.show()};
  this.show();
 },
 newProblem(){const d=this.d;
  for(let t=0;t<300;t++){const s=Math.round((-3+Math.random()*6)*2)/2;if(s===REF)continue;
   const o=sPosF(s),u=0.08+Math.random()*0.3,p={x:o.x+(CORNER.x-o.x)*u,y:o.y+(CORNER.y-o.y)*u};
   if(p.x<R+8||p.y<R+8||p.y>H-R-8)continue;d.cb=p;break}
  d.done=false;d.scored=false;const s0=startOf(d.cb);d.A=s0!=null&&Math.abs(arrive(s0)-1)<0.6?-1:1;this.api.save()},
 go(){const d=this.d,api=this.api;if(api.animating)return;const s=startOf(d.cb);if(s==null)return;const a=arrive(s);d.done=true;
  if(!d.scored){d.scored=true;const ok=Math.abs(d.A-a)<=0.2+1e-9;d.stats.n++;if(ok)d.stats.ok++;d.stats.last=[...d.stats.last.slice(-9),ok?1:0]}
  const e=sPos(a);api.animPath([[d.cb.x,d.cb.y],[W-R,R],[e.x+(a>=0?0:R),e.y-(a>=0?R:0)]],()=>this.show());this.show();api.save()},
 show(){const d=this.d,api=this.api,$=i=>document.getElementById(i);
  api.setHead('플러스투','돌리기 계열 · 코너 겨냥, 도착 = (출발 + 2) ÷ 2');api.setTip(2,0);
  const s=startOf(d.cb),a=s==null?null:arrive(s);
  $('p2A').textContent=f1(d.A);$('p2Au').textContent=sTxt(d.A);
  $('p2Res').innerHTML=!d.done||a==null?'도착 지점을 예상하고 ‘확인’':`<b class="c-cyan">${sTxt(a)}</b>${Math.abs(d.A-a)<=0.2+1e-9?'<span class="c-gold">정답</span>':`차이 ${f1(d.A-a)}포인트`}`;
  const st=d.stats,rate=st.n?Math.round(st.ok/st.n*100):0;
  $('p2Stat').innerHTML=`<div><b>${st.n}</b><span>푼 문제</span></div><div><b>${st.ok}</b><span>정답</span></div><div><b>${rate}%</b><span>정답률</span></div><div><b>${st.last.length?st.last.map(v=>v?'●':'○').join(''):'–'}</b><span>최근</span></div>`;
  $('p2Calc').innerHTML=a==null?'<p>코너 겨냥선이 출발 쿠션에 닿지 않습니다. 수구를 옮기거나 새 문제를 누르세요.</p>':!d.done?`<ol><li>수구와 오른쪽 위 코너를 잇는 선을 뒤로 연장해 출발 위치를 읽습니다.</li><li>기준점 2와의 가운데가 도착입니다.</li></ol>`:`<ol><li>출발: <b class="c-red">${sTxt(s)}</b> (펼친 값 ${f1(s)})</li><li>(${f1(s)} + 2) ÷ 2 = <b class="c-cyan">${f1(a)}</b></li><li>도착: ${sTxt(a)}</li></ol>`;
  api.render()},
 drag:{get(){return S().d.cb},set(p){const s=S();s.d.cb=p;s.d.done=false},done(){const s=S();s.d.scored=false;s.show()}},
 draw(g,h){const d=this.d;if(!d)return;const{X,Y,text,fr,k}=h;
  const fs=Math.max(10,fr*.46);g.font=`700 ${fs}px "Noto Sans KR",sans-serif`;g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#ff8a7a';[0,1,2,3].forEach(i=>text(i,X(i*D),h.h-fr*.58));[1,2,3].forEach(i=>text(i,fr*.5,Y(H-i*D)));
  g.fillStyle='#ffd84d';text('★',X(REF*D),Y(H)-fs);
  g.strokeStyle='rgba(255,216,77,.8)';g.lineWidth=2;g.beginPath();g.arc(X(W),Y(0),R*k*1.8,0,7);g.stroke();
  const s=startOf(d.cb);
  if(s!=null&&!h.anim){const o=sPosF(s);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.2;g.setLineDash(d.done?[]:[5,4]);g.beginPath();g.moveTo(X(o.x),Y(o.y));g.lineTo(X(CORNER.x),Y(CORNER.y));g.stroke();g.setLineDash([])}
  if(s!=null&&d.done&&!h.anim){const a=arrive(s),e=sPos(a);g.strokeStyle='rgba(255,216,77,.85)';g.lineWidth=1.4;g.beginPath();g.moveTo(X(W-R),Y(R));g.lineTo(X(e.x),Y(e.y));g.stroke();
   g.fillStyle='rgba(95,216,238,.35)';g.strokeStyle='#7fe6f7';g.lineWidth=2;g.beginPath();g.arc(X(e.x),Y(e.y),R*k*1.6,0,7);g.fill();g.stroke()}
  const m=sPos(d.A);g.fillStyle='rgba(255,216,77,.9)';g.beginPath();g.arc(X(m.x),Y(m.y),5,0,7);g.fill();
  const b=h.anim||d.cb;g.strokeStyle='rgba(255,106,92,.9)';g.lineWidth=2;g.beginPath();g.arc(X(b.x),Y(b.y),R*k+4,0,7);g.stroke();drawBall(g,X(b.x),Y(b.y),R*k,COL.w)}
});
})();
