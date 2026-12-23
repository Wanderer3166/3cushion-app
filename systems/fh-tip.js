// ===== 파이브 앤 하프 배우기 · 3단계: 당점으로 날 맞추기 =====
// 숫자(출발 − 1쿠션 = 3쿠션)는 그대로 두고 당점만 바꿔 3쿠션 날에 맞춘다. 기준 당점은 FHR.tip(자료), 공의 길은 물리 엔진(테이블 보통, 중간 세기).
(()=>{
const ID='fh-tip',N=10,PASS=8,TOL=2;
const{G,inv,el,PRI,aimPt,read,side}=FHU;
const TIPS=[{h:1.5,k:'1:30',t:'1시 반',col:'#ffb347'},{h:2.5,k:'2:30',t:'2시 반',col:'#ffffff'},{h:3,k:'3:00',t:'3시',col:'#7dffa8'}];
const by=k=>TIPS.find(t=>t.k===k),off=t=>[3*Math.sin(t.h/6*Math.PI),3*Math.cos(t.h/6*Math.PI)];
const r1=n=>Math.round(n),pick=a=>a[Math.floor(Math.random()*a.length)],rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const V=SPEEDS[2],A0=130;
// 출발 s, 1쿠션 s−T 선 위에 수구 (u = 출발 쪽에서 간 비율)
const ballAt=(s,T,u)=>FHU.ballOn(s,s-T,u);
// 그 당점으로 친 길을 3쿠션까지 (path: 공 중심, n: 떨어진 3쿠션수). 1·2·3쿠션 순서로 못 가면 null
function shoot(b,f,t){const a=aimPt(f),[sd,vn]=off(t),r=fast(b,Math.atan2(a.y-b.y,a.x-b.x),V,sd,3-vn,[],A0,true,true),e=1.5;
 if(!r||!r.path||r.rails.slice(0,3).join('')!=='012')return null;
 for(let i=1;i<r.path.length;i++){const[x,y]=r.path[i];if(y>H-R-e&&x<W-R-e*4)return{path:r.path.slice(0,i+1),n:FHR.third((W-x)/D),x}}return null}
const all=(b,f)=>Object.fromEntries(TIPS.map(t=>[t.k,shoot(b,f,t)]));
function item(kind,T,k){for(let i=0;i<60;i++){const s=rnd(40,65),b=s-T>=8&&ballAt(s,T,.12+Math.random()*.25);if(!b)continue;const L=all(b,s-T),rule=FHR.tip(s,T);
  if(TIPS.some(t=>!L[t.k])||Math.abs(L[rule].n-T)>1.4)continue;const q={kind,s,T,b,L,rule};
  if(kind==='pick')return q;const d=L[k].n-T,ans=Math.abs(d)<=1.2?'fit':d>=3?'long':d<=-3?'short':null;if(ans)return{...q,k,ans}}return null}
// 당점 고르기 6문제(1시 반·2시 반·3시 2개씩), 떨어질 자리 짐작 4문제. 자료가 갈리는 30과 70 이상 출발은 문제에 넣지 않는다
function deal(){const want=[...[0,1].flatMap(()=>[['pick',()=>pick([10,15,20,25])],['pick',()=>35],['pick',()=>40]]),['where',()=>pick([10,15,20]),()=>'2:30'],['where',()=>pick([15,20,25]),()=>'3:00'],['where',()=>40,()=>'1:30'],['where',()=>pick([15,20,35]),T=>FHR.tip(50,T)]];
 const out=[];for(const[k,t,h]of want){let q=null;for(let i=0;i<8&&!q;i++){const T=t();q=item(k,T,h&&h(T))}if(q)out.push(q)}return shuf(out)}
const WH=[['short','짧다'],['fit','맞다'],['long','길다']];
registerSystem({
 id:ID,group:'파이브 앤 하프 배우기',name:'3단계 · 당점으로 날 맞추기',
 mount(strip,body,api){this.api=api;const d=api.data(ID);this.d=d;d.s=d.s||50;d.T=d.T||20;this.q=null;this.seen={};this.run=(this.run||0)+1;this.setup();
  strip.innerHTML='<div class="box grow" id="fhBox"></div>';this.body=body;this.guide();FHU.noTip();
  strip.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset,z=this.q;
   if(a.s||a.t){if(a.s)d.s=+a.s;if(a.t)d.T=+a.t;this.stop();this.seen={};this.setup();api.save();this.show()}
   else if(a.k)z?this.answer(a.k):this.play(a.k);
   else if(a.w)this.answer(a.w);
   else if(a.go==='all'){this.stop();for(const t of TIPS)if(this.L[t.k])this.seen[t.k]=1;this.last=null;this.show()}
   else if(a.go==='quiz'){this.stop();this.q={list:deal(),i:0,ok:0,res:null,wrong:[],end:false};this.show()}
   else if(a.go==='learn'){this.stop();this.q=null;this.show()}
   else if(a.go==='step4')FHU.go('fh-four');
   else if(a.go==='next')this.next()};
  this.show()},
 stop(){this.run++;this.api.stopAnim()},
 setup(){const d=this.d;this.b=ballAt(d.s,d.T,.16)||ballAt(d.s,d.T,.25);this.L=all(this.b,d.s-d.T);this.last=null},
 roll(path,done){const me=++this.run;this.api.stopAnim();this.api.animPath(path,()=>{if(me===this.run&&curSys()===this)done()})},
 play(k){const p=this.L[k];if(!p)return;this.last=k;this.roll(p.path,()=>{this.seen[k]=1;this.show()});this.show()},
 answer(a){const z=this.q;if(!z||z.res||z.end)return;const q=z.list[z.i],k=q.kind==='pick'?a:q.k,ok=q.kind==='pick'?Math.abs(q.L[a].n-q.T)<=TOL:a===q.ans;
  z.res={a,k,ok,roll:true};this.roll(q.L[k].path,()=>{z.res.roll=false;if(ok)z.ok++;else z.wrong.push(q);this.show()});if(z.res.roll)this.show()},
 next(){const z=this.q,d=this.d;if(!z||!z.res||z.res.roll)return;z.res=null;
  if(++z.i>=z.list.length){z.i--;z.end=true;d.tries=(d.tries||0)+1;d.best=Math.max(d.best||0,z.ok);if(z.ok>=PASS)d.passed=true;this.api.save()}this.show()},
 guide(){this.body.innerHTML=`
   <div class="box"><h3>기준 당점 (모두 3팁)</h3><ul>
    <li><b class="c-cyan">3쿠션 30 이하</b>: 1시 반</li><li><b class="c-cyan">3쿠션 35 근처</b>: 2시 반</li><li><b class="c-cyan">3쿠션 40 이상</b>: 3시</li>
    <li>3시 쪽으로 갈수록 옆 회전이 많아져 길게 떨어집니다.</li>
    <li>30은 2시 반을 권하는 자료도 있고, 출발 70 이상은 기준이 달라 문제에 넣지 않았습니다.</li></ul></div>
   <div class="box"><h3>내 기록</h3><div id="fhRec"></div></div>
   ${FHU.steps(ID)}
   <div class="box"><p style="font-size:13px;color:var(--mute);margin:0">공의 길은 물리 엔진으로 계산한 값입니다(테이블 보통, 중간 세기). 실제 당구대에서는 천과 쿠션에 따라 조금씩 다릅니다.</p></div>`},
 show(){const d=this.d,z=this.q,box=el('fhBox');if(!box)return;
  this.api.setHead('파이브 앤 하프 <b>3단계</b>','겨냥은 그대로 두고 당점으로 날에 맞춥니다.');
  const seg=(at,vs,now,pre)=>`<div class="seg" role="group" aria-label="${pre}">${vs.map(v=>`<button data-${at}="${v}" aria-pressed="${v===now}">${v}</button>`).join('')}</div>`;
  const tips=(sub,on,dis)=>`<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px">${TIPS.map(t=>`<button class="sbtn" data-k="${t.k}" ${dis?'disabled':''} aria-pressed="${on===t.k}" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 8px;padding:4px;opacity:1;border-bottom:4px solid ${t.col==='#ffffff'?'#9aa3ad':t.col}"><canvas width="112" height="112" data-c="${t.k}" style="width:48px;height:48px;flex:none" aria-hidden="true"></canvas><span style="white-space:nowrap"><b style="font-size:16px">${t.t}</b>${sub(t.k)}</span></button>`).join('')}</div>`;
  const gap=(n,T)=>{const e=r1(n)-T;return Math.abs(e)<=1?'목표에 맞습니다':`목표보다 ${Math.abs(e)} ${e>0?'깁니다':'짧습니다'}`};
  if(!z){const f=d.s-d.T,L=this.L,rule=FHR.tip(d.s,d.T),l=this.last;
   box.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:6px 14px;font-size:14px;font-weight:700">${[['c-gold','출발',seg('s',[40,50,60],d.s,'출발수')],['c-cyan','3쿠션',seg('t',[10,20,30,35,40].filter(t=>d.s-t>=5),d.T,'3쿠션 목표')]].map(([c,t,h])=>`<div style="display:grid;grid-template-columns:44px minmax(0,1fr);align-items:center"><span class="${c}">${t}</span>${h}</div>`).join('')}</div>
    ${tips(k=>this.seen[k]&&L[k]?`<br><span style="font-size:13px">${r1(L[k].n)} 도착</span>`:'',l)}
    <div class="res" aria-live="polite" style="margin:8px 0;min-height:44px"><b>출발 ${d.s} − 1쿠션 ${f} = 3쿠션 ${d.T}</b>${l&&this.seen[l]?`${by(l).t} 3팁은 ${r1(L[l].n)}에 떨어져 ${gap(L[l].n,d.T)}. ${l===rule?'이 자리의 기준 당점입니다.':`기준 당점은 ${by(rule).t}입니다.`}`:'당점을 누르면 공이 구릅니다.'}</div>
    <div class="g2" style="margin-top:0"><button class="sbtn" data-go="all">세 당점 모두 보기</button><button class="sbtn" data-go="quiz" ${PRI}>${N}문제 풀기</button></div>`}
  else if(z.end){const ok=z.ok>=PASS;
   box.innerHTML=`<div class="res" aria-live="polite"><b class="big ${ok?'c-gold':''}">${z.list.length}문제 중 ${z.ok}개</b>${ok?'3단계를 통과했습니다.':`${PASS}개부터 통과입니다.`}</div>
    ${z.wrong.length?`<ul style="margin:8px 0">${z.wrong.map(q=>`<li>출발 ${q.s}, 3쿠션 ${q.T}: 기준 당점 <b>${by(q.rule).t}</b>${q.kind==='where'&&q.k!==q.rule?`, ${by(q.k).t}${q.k==='3:00'?'로':'으로'} 치면 ${r1(q.L[q.k].n)}`:''}</li>`).join('')}</ul>`:''}
    <div class="g2"><button class="sbtn" data-go="learn">당점 비교</button><button class="sbtn" data-go="quiz" ${ok?'':PRI}>다시 풀기</button></div>${ok?`<button class="sbtn" data-go="step4" ${PRI.replace('style="','style="margin-top:6px;')}>4단계 4쿠션 라인과 보정</button>`:''}`}
  else{const q=z.list[z.i],r=z.res,done=r&&!r.roll,n=done?q.L[r.k].n:0;
   const ask=q.kind==='pick'?`3쿠션 ${q.T}에 떨어뜨릴 당점은?`:`${by(q.k).t} 3팁으로 치면 3쿠션 ${q.T}보다?`;
   box.innerHTML=`<div style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;font-size:13px;color:var(--mute)"><span>${z.i+1} / ${z.list.length}</span><div class="res" style="color:var(--ink,inherit)"><b>${ask}</b>${side(q.s)}의 출발 ${q.s}, 1쿠션 ${q.s-q.T}</div><span>맞힘 ${z.ok}</span></div>
    ${q.kind==='pick'?tips(k=>done?`<br><span style="font-size:13px">${r1(q.L[k].n)} 도착</span>`:'',r&&r.a,!!r):`<div style="display:grid;grid-template-columns:auto repeat(3,minmax(0,1fr));gap:6px;margin-top:8px;align-items:center"><canvas width="112" height="112" data-c="${q.k}" style="width:48px;height:48px" aria-hidden="true"></canvas>${WH.map(([w,t])=>`<button class="sbtn" data-w="${w}" ${r?'disabled':''} style="font-size:17px;min-height:48px;${done&&w===q.ans?'opacity:1;background:#1f8a4c;color:#fff':done&&w===r.a?'opacity:1;background:var(--acc);color:#fff':''}">${t}</button>`).join('')}</div>`}
    <div class="res" aria-live="polite" style="margin:4px 0;min-height:${r?44:0}px">${!r?'':r.roll?'공이 구르는 중입니다.':`<b class="${r.ok?'c-gold':'c-red'}">${r.ok?'맞았습니다':q.kind==='pick'?`기준은 ${by(q.rule).t}입니다`:`정답은 「${WH.find(w=>w[0]===q.ans)[1]}」입니다`}</b>${by(r.k).t}${r.k==='3:00'?'로':'으로'} 치면 ${r1(n)}에 떨어져 ${gap(n,q.T)}.${r.k!==q.rule?` 기준 당점 ${by(q.rule).t}${q.rule==='3:00'?'는':'은'} ${r1(q.L[q.rule].n)}에 떨어집니다.`:''}`}</div>
    <div class="g2" style="margin-top:0"><button class="sbtn" data-go="learn">그만하기</button><button class="sbtn" data-go="next" ${done?PRI:'disabled'}>다음</button></div>`}
  box.querySelectorAll('canvas[data-c]').forEach(c=>drawTipBall(c,COL.w,...off(by(c.dataset.c))));
  el('fhRec').innerHTML=d.tries?`<div class="stat"><div><b>${d.tries}</b><span>푼 횟수</span></div><div><b>${d.best}/${N}</b><span>최고</span></div><div><b>${d.passed?'통과':'아직'}</b><span>3단계</span></div></div>`:`<p>아직 푼 문제가 없습니다. ${N}문제 중 ${PASS}개를 맞히면 통과합니다. 목표와 ${TOL} 이내로 떨어지면 맞은 것으로 봅니다.</p>`;
  this.api.render()},
 draw(g,h){if(!this.d)return;const{X,Y,k}=h,z=this.q;if(z&&z.end)return;
  const q=z?z.list[z.i]:{s:this.d.s,T:this.d.T,b:this.b,L:this.L},{pill,nose,line,startBand,startTag}=FHU.paint(g,h),f=q.s-q.T,me=read(q.b,f),r=z&&z.res;
  startBand(true);line([me.q,me.a],'rgba(255,255,255,.3)',1.6,[6,6]);startTag(me,q.b);
  pill(inv.start(q.s),String(q.s),G.sl.col,'#15171a',true);pill({g:'f',p:inv.first(f)},String(f),G.f.col,'#15171a',true);
  const tq={g:'t',p:inv.third(q.T)};nose(tq);
  const show=z?(r&&!r.roll?[...new Set([q.rule,r.k])]:[]):TIPS.map(t=>t.k).filter(k=>this.seen[k]&&(!h.anim||k!==this.last));
  for(const kk of show){const p=q.L[kk],c=by(kk).col;line(p.path.map(([x,y])=>({x,y})),c,kk===(z?r.k:this.last)?3:1.8)}
  for(const kk of show){const p=q.L[kk];g.fillStyle=by(kk).col;g.strokeStyle='#15171a';g.lineWidth=1.5;g.beginPath();g.arc(X(p.x),Y(H),6,0,7);g.fill();g.stroke()}
  pill(tq,String(q.T),G.t.col,'#15171a',true);
  const b=h.anim||q.b;drawBall(g,X(b.x),Y(b.y),Math.max(R*k,7),COL.w)},
 _t:{deal,all,ballAt}
});
})();
