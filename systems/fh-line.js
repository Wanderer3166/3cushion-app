// ===== 파이브 앤 하프 배우기 · 2단계: 빼기와 선 찾기 =====
// 심화: 딱 떨어지지 않는 출발과 3쿠션, 당구대의 숫자와 목표 표시 없이, 오차 1.5 이내. 오차를 넘어도 공이 맞을 선이면 맞힘(v2.32).
// 출발수 − 1쿠션수 = 3쿠션수가 되는 선이 수구를 지나도록 1쿠션 겨냥을 옮긴다. 10문제 중 8개(1쿠션수 오차 2 이내)면 통과.
(()=>{
const ID='fh-line',N=10,PASS=8,TOL=2,ATOL=1.5,TS=[10,20,30,40];
const{G,say,inv,el,PRI,aimPt,startPt,read,side,firstNum,startNum,onFirst,onStart,aimFrom,grab}=FHU;
const r1=n=>Math.round(n),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.floor(Math.random()*a.length)];
// 3쿠션 T가 나오는 1쿠션수 (f가 커지면 t는 줄기만 하므로 이분법)
function solve(b,T){let lo=0,hi=90;const v=f=>{const r=read(b,f);return r?r.t-T:null},l=v(lo),h=v(hi);if(l==null||h==null||l<0||h>0)return null;
 for(let i=0;i<40;i++){const m=(lo+hi)/2;if(v(m)>0)lo=m;else hi=m}return(lo+hi)/2}
// 출발 s, 목표 T인 선 위에 수구 놓기. u = 출발 쪽 날에서 1쿠션 쪽으로 간 비율
function place(s,T,u){const f=s-T;if(f<8||f>55)return null;const q=startPt(s),a=aimPt(f),b={x:q.x+(a.x-q.x)*u,y:q.y+(a.y-q.y)*u};
 if(b.x<R+4||b.x>W-R-4||b.y<R+4||b.y>H-R-4)return null;const F=solve(b,T);return F!=null&&Math.abs(F-f)<.6?{b,T,s,f:F}:null}
// 앞의 3문제는 출발수를 알려 주고(50부터), 그다음은 떠 있는 수구에서 직접 찾는다
function deal(){const out=[],used=new Set();
 for(let i=0;i<N;i++){for(let k=0;k<400;k++){const known=i<3,s=i===0?50:known?pick([40,45,60]):pick([32,35,38,42,44,46,48,50,52,54,56,58,62,65]),T=pick(TS);
   if(used.has(s+'/'+T)||(out[i-1]&&out[i-1].T===T&&k<200))continue;
   const q=place(s,T,known?(s>50?.09:.13)+Math.random()*.03:.25+Math.random()*.4);if(!q)continue;used.add(s+'/'+T);out.push({...q,known,f0:r1(q.f)+(q.f<28?1:pick([-1,1]))*(12+Math.floor(Math.random()*8))});break}}
 return out}
const ODD=[31,68].flatMap((a,i,l)=>i?[]:Array.from({length:l[1]-a+1},(_,k)=>a+k)).filter(n=>n%5),AT=[12,13,17,18,22,23,27,28,32,33,37,38];
// 심화 문제
function hard(){const out=[],used=new Set();for(let k=0;k<4000&&out.length<N;k++){const s=pick(ODD),T=pick(AT);if(used.has(T)&&k<2000||used.has(s))continue;const q=place(s,T,.22+Math.random()*.42);if(!q||Math.abs(q.f-(s-T))>.4)continue;used.add(T).add(s);out.push({...q,adv:true,f0:r1(q.f)+(q.f<28?1:pick([-1,1]))*(12+Math.floor(Math.random()*8))})}return out}
// 고른 1쿠션 f로 쳤을 때, 3쿠션 T의 포인트 앞에 공이 있다면 맞는지(v2.32). 2쿠션에서 틀의 포인트를 향해 들어와 튀어나온다
const hits=(q,f)=>{const o=[clamp(W-inv.third(q.T)*D,R,W-R),H-DF-2*R],go=f=>{const r=read(q.b,f);return r&&r.t>-1?FHU.ray([W-R,clamp(.1+r.f*.0098,.1,.7)*H],[W-inv.third(clamp(r.t,0,80))*D,H+DF],o):null},r=go(f),a=go(q.f);return!!(r&&r.pts.hit&&(r.d.length>1||a&&a.d.length<2))};
const to=t=>t<0?'3쿠션 0보다 짧게':`3쿠션 ${t}${FHU.ro(t)}`;
const eq=r=>`출발 ${r1(r.s)} − 1쿠션 ${r1(r.f)} = 3쿠션 ${r1(r.s)-r1(r.f)}`;
registerSystem({
 id:ID,group:'파이브 앤 하프 배우기',name:'2단계 · 빼기와 선 찾기',short:'2. 선 찾기',tag:'파이브앤하프 2',
 mount(strip,body,api){this.api=api;const d=api.data(ID);this.d=d;this.q=null;d.T=d.T||20;if(!d.b||solve(d.b,d.T)==null)this.fresh();if(d.f==null)d.f=30;d.guide=d.guide!==false;
  strip.innerHTML=FHU.BOX;this.body=body;this.guide();FHU.noTip();
  strip.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset;
   if(a.t){d.T=+a.t;api.save();this.show()}
   else if(a.go==='lines'){d.guide=!d.guide;api.save();this.show()}
   else if(a.go==='fresh'){this.fresh();api.save();this.show()}
   else if(a.go==='quiz'||a.go==='adv'){const adv=a.go==='adv';this.q={adv,list:adv?hard():deal(),i:0,ok:0,res:null,wrong:[],end:false};this.q.f=this.q.list[0].f0;this.show()}
   else if(a.go==='learn'){this.q=null;this.show()}
   else if(a.go==='step3')FHU.go('fh-tip');
   else if(a.go==='check')this.check();else if(a.go==='next')this.next()};
  this.show()},
 fresh(){const d=this.d;for(let k=0;k<300;k++){const q=place(pick([38,42,44,46,48,52,54,56,58,62]),d.T,.25+Math.random()*.35);if(q){d.b=q.b;d.f=clamp(r1(q.f)+pick([-12,12]),2,65);return}}d.b={x:700,y:1000};d.f=30},
 guide(){this.rot=FHU.pose();this.body.innerHTML=`
   <div class="box"><h3>선 찾는 순서</h3><ol>
    <li><b class="c-cyan">3쿠션수</b>를 먼저 정합니다. 공을 보낼 자리입니다.</li>
    <li>그 숫자가 나오는 선을 두 개 떠올립니다. 3쿠션 20이면 50에서 30, 45에서 25입니다.</li>
    <li>수구가 두 선 사이 어디에 걸리는지 보고, 그만큼 옮긴 선을 찾습니다.</li>
    <li>선을 뒤로 이어 <b class="c-gold">노란 띠</b>와 만나는 곳이 출발수입니다. ${say('왼쪽 아래 코너')}가 50이고, 50보다 작으면 ${say('아래 장쿠션')}, 크면 ${say('왼쪽 단쿠션')}에서 읽습니다.</li>
    <li><b class="c-gold">출발수</b>에서 3쿠션수를 뺀 값이 <b class="c-red">1쿠션수</b>인지 확인합니다.</li></ol><p style="margin:6px 0 0">숫자는 모두 틀의 포인트에서 읽습니다. 공은 그 포인트에 닿기 전에 쿠션 날에 먼저 닿으므로 실제로 떨어지는 날은 몇 숫자 다를 수 있고, 그 차이는 3단계에서 익힙니다.</p></div>
   ${FHU.tipBox()}
   <div class="box"><h3>내 기록</h3><div id="fhRec"></div></div>`;FHU.drawTip()},
 cur(){const z=this.q,d=this.d;return z?{b:z.list[z.i].b,T:z.list[z.i].T,f:z.f}:{b:d.b,T:d.T,f:d.f}},
 setF(f){f=clamp(Math.round(f*2)/2,0,80);if(this.q)this.q.f=f;else this.d.f=f},
 // 출발을 옮기면 수구를 지나는 선이 돌아 1쿠션도 함께 바뀐다
 setS(s){const f=aimFrom(this.cur().b,s);if(f==null)return;const v=clamp(f,0,80);if(this.q)this.q.f=v;else this.d.f=v},
 pull(p){const o=this.hold;if(o.k==='b')this.d.b={x:p.x,y:Math.max(D*.6,p.y)};else if(o.k==='s')this.setS(clamp(startNum(p)+o.off,15,90));else this.setF(firstNum(p)+o.off);this.show()},
 check(){const z=this.q;if(!z||z.res||z.end)return;const q=z.list[z.i],off=Math.abs(z.f-q.f),hit=hits(q,z.f),ok=off<=(z.adv?ATOL:TOL)||hit;FHU.solved(this.d);z.res={ok,hit,near:ok&&off>=.75};if(ok)z.ok++;else z.wrong.push(q);this.api.save();this.show()},
 next(){const z=this.q,d=this.d;if(!z||!z.res)return;z.res=null;z.i++;
  if(z.i>=z.list.length){z.i--;z.end=true;FHU.finish(d,z,PASS);this.api.save()}else z.f=z.list[z.i].f0;this.show()},
 // 위 장쿠션 근처를 누르거나 끌면 1쿠션, 노란 띠 근처는 출발, 보기에서는 수구도 끌 수 있다
 tap(p){const z=this.q;if(z&&(z.res||z.end))return false;const b=this.d.b;
  if(!z&&Math.hypot(p.x-b.x,p.y-b.y)<R*4){this.hold={k:'b'};return true}
  const c=this.cur(),r=read(c.b,c.f);if(onStart(p))this.hold=grab('s',r&&r.s,startNum(p));else if(onFirst(p))this.hold=grab('f',c.f,firstNum(p));else return false;this.pull(p);return true},
 drag:{get(){return null},
  set(p){curSys().pull(p)},
  done(){curSys().show()}},
 show(){const d=this.d,z=this.q,box=el('fhBox');if(!box)return;
  this.api.setHead('파이브 앤 하프 <b>2단계</b>','출발수에서 1쿠션수를 빼면 3쿠션수입니다.');
  if(!z){const r=read(d.b,d.f),F=solve(d.b,d.T),t=r?r1(r.s)-r1(r.f):null,df=F==null?null:F-d.f,ok=df!=null&&Math.abs(df)<=.75;
   box.innerHTML=`<div class="seg" role="group" aria-label="3쿠션 목표">${TS.map(t=>`<button data-t="${t}" aria-pressed="${d.T===t}">3쿠션 ${t}</button>`).join('')}</div>
    <div class="res" aria-live="polite" style="margin-top:8px;min-height:48px">${!r?'':`<b class="big">${eq(r)}</b>출발수는 ${side(r1(r.s))}에서 읽습니다. ${F==null?'이 자리에서는 목표 3쿠션으로 가는 선이 없습니다. 수구를 옮겨 보세요.':ok?`<span class="c-gold" style="font-weight:700">목표 ${d.T}에 맞는 선입니다.</span>`:`목표는 ${d.T}입니다. 1쿠션을 ${say(df>0?'왼쪽':'오른쪽')}으로 옮겨 보세요.`}`}</div><p style="margin:6px 0 0;font-size:13px;color:var(--mute);text-align:center">출발과 1쿠션의 세모나 수구를 손으로 끌어 옮깁니다.</p>
    <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:8px"><button class="sbtn" data-go="lines" aria-pressed="${d.guide}">기준 선 ${d.guide?'켜짐':'꺼짐'}</button><button class="sbtn" data-go="fresh">다른 배치</button>${FHU.starts()}</div>`}
  else if(z.end){
   box.innerHTML=`<div class="res" aria-live="polite">${FHU.endText(z,d,2,N,PASS)}</div>
    ${z.wrong.length?`<ul style="margin:8px 0">${z.wrong.map(q=>`<li>${eq({s:q.s,f:q.f})}</li>`).join('')}</ul>`:''}
    ${FHU.endBtns(z,'선 보기',PASS,['step3','3단계 계산값'])}`}
  else{const q=z.list[z.i],r=z.res,me=read(q.b,z.f),off=z.f-q.f;
   box.innerHTML=`<div style="display:flex;justify-content:space-between;font-size:13px;color:var(--mute)">${FHU.pos(z,N)}<span>맞힘 ${z.ok}</span></div>
    <div class="res" style="margin-top:4px"><b>${q.known?`${side(q.s)}의 출발 ${q.s}에서 3쿠션 ${q.T}으로 보내는 1쿠션을 겨냥하세요`:`이 수구를 3쿠션 ${q.T}${FHU.ro(q.T)} 보내는 선을 찾으세요`}</b></div>
    ${r?`<div class="res" aria-live="polite" style="margin:8px 0;min-height:44px">${r.near?FHU.nearly(`1쿠션 ${r1(q.f)}`,r.hit)+eq({s:q.s,f:q.f})+'입니다.':`<b class="${r.ok?'c-gold':'c-red'}">${r.ok?'맞았습니다':'가장 정확한 선'}: ${eq({s:q.s,f:q.f})}</b>`}${r.near?'':r.ok?'정확합니다.':`내 선은 ${to(r1(me.s)-r1(me.f))} 갑니다. 1쿠션을 ${say(off<0?'왼쪽':'오른쪽')}으로 ${r1(Math.abs(off))}만큼 옮겨야 합니다.`}</div>`:'<p style="margin:6px 0 8px;font-size:13px;color:var(--mute);text-align:center">출발이나 1쿠션의 세모를 손으로 끌어 선을 맞춥니다.'+(z.adv?' 심화에는 당구대에 숫자가 나오지 않습니다.':'')+'</p>'}
    <div class="g2"><button class="sbtn" data-go="learn">그만하기</button><button class="sbtn" data-go="${r?'next':'check'}" ${PRI}>${r?'다음':'확인'}</button></div>`}
  {const it=z?z.list[z.i]:d,F=z?it.f:solve(d.b,d.T),a=F!=null&&read(it.b,F),s=a?r1(a.s):0,f=s-it.T;FHU.calc(this.body,z&&z.end||!z&&!a?false:z&&!z.res?null:{title:'목표에 맞는 선의 계산 과정',read:[`출발 ${s}, 보낼 3쿠션 ${it.T}`,`${FHU.atStart(s)} 선을 돌리면 출발도 함께 바뀌므로, 뺀 값이 1쿠션과 맞을 때까지 돌립니다.`],calc:[FHU.eq(`1쿠션 ${f}`,`출발 ${s}`,`− 3쿠션 ${it.T}`),'1쿠션 = 출발 − 3쿠션입니다.'],thick:FHU.NOTHICK,tip:FHU.tip5(f),first:FHU.atFirst(f),land:[`3쿠션 ${it.T}`,`실제로 떨어지는 날은 ${r1(FHR.land(it.T))}쯤입니다. 이 차이는 3단계에서 익힙니다.`]})}
  FHU.nav(ID);el('fhRec').innerHTML=FHU.rec(d,N,PASS,'문제',`1쿠션수 차이가 기본은 ${TOL}, 심화는 ${ATOL} 이내이거나, 공의 크기가 있어 그 선으로도 맞으면 맞은 것으로 봅니다.`);
  this.api.render()},
 dir(){const c=this.d&&this.d.b&&this.cur(),m=c&&c.b&&read(c.b,c.f);return m&&[m.q,m.a]},
 draw(g,h){const d=this.d;if(!d||!d.b)return;if(this.rot!==FHU.pose()){this.rot=FHU.pose();setTimeout(()=>{if(curSys()===this&&el('fhBox')){this.guide();this.show()}})}
  const{X,Y,k}=h,z=this.q,{grip,pill,board,line,startBand,startTag,late,tipBall}=FHU.paint(g,h),c=this.cur(),tq={g:'t',p:inv.third(c.T)};
  const sq=s=>s<=50?{g:'sl',p:inv.start(s).p}:inv.start(s),fq=f=>({g:'f',p:inv.first(f)});
  const shot=(r,col,dash)=>{line([r.q,r.a],col,3,dash)};
  // 1쿠션 뒤의 길(설명용): 2쿠션 자리는 대략의 위치
  const after=(r,col)=>{const T=clamp(r.t,0,80),y2=clamp(.1+r.f*.0098,.1,.7)*H;line([{x:W-inv.first(r.f)*D,y:0},{x:W,y:y2},{x:W-inv.third(T)*D,y:H+DF}],col,1.8,[7,6])};
  const ball=()=>late(()=>drawBall(g,X(c.b.x),Y(c.b.y),Math.max(R*k,7),COL.w));
  const goal=()=>{const a={x:G.t.at(tq.p).x,y:H+DF}; /* 계산은 틀의 포인트로 한다. 떨어지는 날은 3단계 */g.strokeStyle=G.t.col;g.lineWidth=3;g.beginPath();g.arc(X(a.x),Y(a.y),9,0,7);g.stroke();pill(tq,String(c.T),G.t.col,'#15171a',true)};
  const me=read(c.b,c.f);this.avoid=[];
  // 겨냥을 움직이는 동안 자리가 바뀌지 않게, 정답 선까지 미리 피한다
  const tip=(key,F)=>{const an=F==null?null:read(c.b,F);this.avoid=tipBall(this,key,{clk:FHR.clock(c.f),balls:[c.b],soon:[an&&[an.q,an.a]]})};
  if(!z){ // 보기: 숫자판과 기준 선
   if(d.guide)for(const s of[40,45,50,60])if(s-c.T>=3){const a=aimPt(s-c.T);line([startPt(s),a],'rgba(255,255,255,.38)',1.6)}
   startBand();board(['sl','ss','f']);if(me){after(me,'rgba(255,255,255,.55)');shot(me,'#fff');startTag(me,c.b);pill(sq(me.s),String(r1(me.s)),G.sl.col,'#15171a',true);pill(fq(me.f),String(r1(me.f)),G.f.col,'#15171a',true);grip(fq(me.f));grip(sq(me.s))}
   goal();ball();tip('see'+[c.T,Math.round(c.b.x/40),Math.round(c.b.y/40),d.guide,Math.round(c.f/6)],null);return}
  if(z.end){return}
  const q=z.list[z.i],bare=z.adv&&!z.res;startBand(!bare);
  if(!z.res){if(me){shot(me,'#fff');startTag(me,c.b);grip(fq(me.f));grip(sq(me.s))}if(q.known)pill(sq(q.s),String(q.s),G.sl.col,'#15171a',true);if(!bare)goal();ball();tip('q'+z.i+[Math.round(c.f/6)],q.f);return}
  const an=read(q.b,q.f);
  if(z.res.near&&me)line([me.q,me.a],'rgba(255,216,77,.95)',3,[9,6]);
  if(!z.res.ok&&me){shot(me,'#ff6a5c',[9,6]);if(Math.abs(me.s-an.s)>=4)pill(sq(me.s),String(r1(me.s)),'#d42a20','#fff');pill(fq(me.f),String(r1(me.f)),'#d42a20','#fff')}
  after(an,'rgba(160,255,190,.8)');shot(an,'#5fe08a');startTag(an,c.b);pill(sq(an.s),String(r1(an.s)),'#1f8a4c','#fff',true);pill(fq(an.f),String(r1(an.f)),'#1f8a4c','#fff',true);goal();ball();tip('r'+z.i,q.f)},
 _t:{read,solve,deal,hard,aimPt,hits}
});
})();
