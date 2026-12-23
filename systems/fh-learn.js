// ===== 파이브 앤 하프 배우기 · 1단계: 숫자 자리 익히기 =====
// 보기: 포인트를 누르면 숫자와 세는 법. 맞히기: 10문제(보기 고르기 / 자리 누르기) 중 9개면 통과.
(()=>{
const ID='fh-learn',N=10,PASS=9;
const S=()=>SYSTEMS.find(x=>x.id===ID),el=i=>document.getElementById(i);
const WD=['','한','두','세','네','다섯','여섯','일곱'];
// 좁은 화면에서는 당구대가 세로로 돌아가므로(왼쪽이 위로) 방향 말도 보이는 대로 바꾼다
const DIR={'왼쪽 아래 코너':'왼쪽 위 코너','오른쪽 위 코너':'오른쪽 아래 코너','오른쪽 아래 코너':'왼쪽 아래 코너','아래 장쿠션':'왼쪽 장쿠션','위 장쿠션':'오른쪽 장쿠션','왼쪽 단쿠션':'위 단쿠션'};
const say=t=>geo.rot?DIR[t]:t;
const cnt=p=>p===0?'코너':p===0.5?'반 포인트':p%1?`${WD[Math.floor(p)]} 포인트 반`:`${WD[p]} 포인트`;
// 숫자가 있는 네 줄. at(p) = 당구대 좌표(쿠션 날 위), edge = 어느 쿠션, frame = 프레임 포인트에서 읽는지
const G={
 sl:{name:'출발수',set:'s',where:'아래 장쿠션',from:'왼쪽 아래 코너',base:50,col:'#ffd84d',edge:'b',frame:true,num:FHR.startLong,ps:[1,2,3,4,5,6,7],at:p=>({x:p*D,y:H}),pos:q=>q.x/D,
  tip:'코너가 50이고, 코너에서 한 포인트 멀어질 때마다 5씩 줄어듭니다.'},
 ss:{name:'출발수',set:'s',where:'왼쪽 단쿠션',from:'왼쪽 아래 코너',base:50,col:'#ffd84d',edge:'l',frame:true,num:FHR.startShort,ps:[1,2,2.5,3],at:p=>({x:0,y:H-p*D}),pos:q=>(H-q.y)/D,
  tip:'60과 70은 한 포인트마다, 80부터는 반 포인트마다 10씩 늘어납니다.'},
 f:{name:'1쿠션수',set:'f',where:'위 장쿠션',from:'오른쪽 위 코너',base:0,col:'#ff9d94',edge:'t',frame:true,num:FHR.first,ps:[1,2,3,4,5,5.5,6],at:p=>({x:W-p*D,y:0}),pos:q=>(W-q.x)/D,
  tip:'50까지는 한 포인트마다, 그 뒤로는 반 포인트마다 10씩 늘어납니다.'},
 t:{name:'3쿠션수',set:'t',where:'아래 장쿠션',from:'오른쪽 아래 코너',base:0,col:'#8be9ff',edge:'b',frame:false,num:FHR.third,ps:[1,2,3,4,4.5,5],at:p=>({x:W-p*D,y:H}),pos:q=>(W-q.x)/D,
  tip:'40까지는 한 포인트마다, 그 뒤로는 반 포인트마다 10씩 늘어납니다.'}};
const ALL=Object.keys(G).flatMap(g=>G[g].ps.map(p=>({g,p})));
const key=q=>q.g+q.p,num=q=>G[q.g].num(q.p);
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const explain=q=>{const c=G[q.g];return q.p===0?`${say(c.from)}가 ${c.base}입니다.`:`${say(c.from)}(${c.base})에서 ${cnt(q.p)} 떨어진 자리입니다.`};
// 10문제: 네 줄을 고루 섞고, 전에 틀린 자리를 먼저 낸다. 절반은 보기 고르기, 절반은 자리 누르기
function deal(miss){
 const out=[];for(const[g,n]of[['sl',3],['ss',2],['f',3],['t',2]]){
  const a=shuf(ALL.filter(q=>q.g===g)).sort((x,y)=>(miss[key(y)]||0)-(miss[key(x)]||0));out.push(...a.slice(0,n))}
 const kinds=shuf(out.map((_,i)=>i%2?'tap':'pick'));
 return shuf(out).map((q,i)=>({...q,kind:kinds[i],opts:options(q)}))}
function options(q){const v=num(q),all=[...new Set(G[q.g].ps.map(G[q.g].num))].filter(n=>n!==v);
 all.sort((a,b)=>Math.abs(a-v)-Math.abs(b-v)||a-b);return shuf(all.slice(0,3)).concat(v).sort((a,b)=>a-b)}
// 누른 곳에서 가장 가까운 숫자 자리 (sets: 찾을 줄)
function near(p,gs){let best=null,bd=D*0.6;for(const g of gs){const c=G[g];for(const s of[0,...c.ps]){const a=c.at(s),d=Math.hypot(a.x-p.x,(a.y-p.y)*0.8);
  if(d<bd){bd=d;best={g,p:s}}}}return best}
registerSystem({
 id:ID,group:'파이브 앤 하프 배우기',name:'1단계 · 숫자 자리 익히기',
 mount(strip,body,api){
  this.api=api;const d=api.data(ID);this.d=d;d.miss=d.miss||{};d.set=d.set||'all';this.q=null;this.sel=null;clearTimeout(this.tm);
  strip.innerHTML='<div class="box grow" id="fhBox"></div>';
  this.body=body;this.guide();
  document.querySelector('.box.tipw').style.display='none'; // 1단계에는 당점이 없다
  strip.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset;
   if(a.set){d.set=a.set;this.sel=null;api.save();this.show()}
   else if(a.go==='quiz')this.start();else if(a.go==='learn'){clearTimeout(this.tm);this.q=null;this.show()}
   else if(a.go==='next')this.next();else if(a.v)this.answer({v:+a.v})};
  this.show()},
 guide(){this.rot=!!geo.rot;this.body.innerHTML=`
   <div class="box"><h3>외우는 요령</h3><ul>
    <li><b class="c-gold">출발수</b>: ${say('왼쪽 아래 코너')}가 50. 장쿠션은 한 포인트에 5씩 줄고, 단쿠션은 60, 70까지 한 포인트, 80부터는 반 포인트에 10씩 늘어납니다.</li>
    <li><b class="c-red">1쿠션수</b>: ${say('오른쪽 위 코너')}가 0. 50까지 한 포인트에 10, 그 뒤는 반 포인트에 10입니다.</li>
    <li><b class="c-cyan">3쿠션수</b>: ${say('오른쪽 아래 코너')}가 0. 40까지 한 포인트에 10, 그 뒤는 반 포인트에 10입니다.</li>
    <li>출발수와 1쿠션수는 <b>나무 틀의 포인트</b>에서, 3쿠션수는 <b>쿠션 날</b>에서 읽습니다.</li></ul></div>
   <div class="box"><h3>내 기록</h3><div id="fhRec"></div></div>
   <div class="box"><h3>배우는 순서</h3><ol>
    <li><b>숫자 자리 익히기</b></li><li>빼기와 선 찾기 (준비 중)</li><li>당점으로 날 맞추기 (준비 중)</li><li>4쿠션 라인과 보정 (준비 중)</li><li>실전 배치 (준비 중)</li></ol></div>`;},
 start(){clearTimeout(this.tm);this.q={list:deal(this.d.miss),i:0,ok:0,res:null,wrong:[],end:false};this.show()},
 next(){const z=this.q;if(!z)return;clearTimeout(this.tm);z.res=null;z.i++;if(z.i>=z.list.length)this.finish();this.show()},
 answer(a){const z=this.q;if(!z||z.res||z.end)return;const q=z.list[z.i],k=key(q),m=this.d.miss;
  const ok=q.kind==='pick'?a.v===num(q):!!a.at&&G[a.at.g].num(a.at.p)===num(q)&&G[a.at.g].set===G[q.g].set;
  z.res={ok,a};if(ok){z.ok++;if(m[k]&&--m[k]<=0)delete m[k];this.tm=setTimeout(()=>this.next(),1100)}else{m[k]=Math.min(3,(m[k]||0)+2);z.wrong.push(q)}
  this.api.save();this.show()},
 finish(){const z=this.q,d=this.d;z.end=true;d.tries=(d.tries||0)+1;d.best=Math.max(d.best||0,z.ok);d.last=[...(d.last||[]).slice(-4),z.ok];if(z.ok>=PASS)d.passed=true;this.api.save()},
 tap(p){const z=this.q;
  if(z){const q=z.list[z.i];if(z.end||z.res||q.kind!=='tap')return;const gs=q.g==='sl'||q.g==='ss'?['sl','ss']:[q.g];
   const at=near(p,gs);if(at)this.answer({at});return}
  const set=this.d.set,gs=Object.keys(G).filter(g=>set==='all'||G[g].set===set);
  // 아래 장쿠션에는 출발수(틀)와 3쿠션수(날)가 함께 있어, 틀 쪽을 누르면 출발수로 본다
  let c=gs;if(set==='all'&&p.y>H-D*0.8&&p.x>D*0.3)c=p.y>H?['sl']:['t'];
  this.sel=near(p,c)||near(p,gs);this.show()},
 show(){const d=this.d,z=this.q,box=el('fhBox');if(!box)return;
  this.api.setHead('파이브 앤 하프 <b>1단계</b>','숫자가 적힌 자리를 먼저 익힙니다.');
  const pri='style="background:var(--acc);border-color:var(--acc);color:#fff;font-size:15px;width:100%"';
  if(!z){const s=this.sel;
   box.innerHTML=`<div class="seg" role="group" aria-label="볼 숫자">${[['all','모두'],['s','출발'],['f','1쿠션'],['t','3쿠션']].map(([k,t])=>`<button data-set="${k}" aria-pressed="${d.set===k}">${t}</button>`).join('')}</div>
    <div class="res" aria-live="polite" style="margin:8px 0;min-height:66px">${s?`<b class="big">${G[s.g].name} ${num(s)}</b>${explain(s)}<br>${G[s.g].tip}`:'<b>포인트를 눌러 보세요</b>숫자와 세는 법이 나옵니다.'}</div>
    <button class="sbtn" data-go="quiz" ${pri}>맞히기 ${N}문제</button>`}
  else if(z.end){const ok=z.ok>=PASS;
   box.innerHTML=`<div class="res" aria-live="polite"><b class="big ${ok?'c-gold':''}">${N}문제 중 ${z.ok}개</b>${ok?'1단계를 통과했습니다.':`${PASS}개부터 통과입니다. 틀린 자리는 다음에 먼저 나옵니다.`}</div>
    ${z.wrong.length?`<ul style="margin:8px 0">${z.wrong.map(q=>`<li><b>${G[q.g].name} ${num(q)}</b>: ${explain(q)}</li>`).join('')}</ul>`:''}
    <div class="g2"><button class="sbtn" data-go="learn">숫자판 보기</button><button class="sbtn" data-go="quiz" ${pri}>다시 풀기</button></div>`}
  else{const q=z.list[z.i],c=G[q.g],v=num(q),r=z.res;
   const ask=q.kind==='pick'?`${say(c.where)}의 <span style="white-space:nowrap">“?”</span> 자리는 ${c.name} 몇일까요?`:`${c.name} ${v} 자리를 당구대에서 누르세요`;
   box.innerHTML=`<div style="display:flex;justify-content:space-between;font-size:13px;color:var(--mute)"><span>${z.i+1} / ${N}</span><span>맞힘 ${z.ok}</span></div>
    <div class="res" style="margin:4px 0 8px"><b>${ask}</b></div>
    ${q.kind==='pick'?`<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px">${q.opts.map(o=>`<button class="sbtn" data-v="${o}" ${r?'disabled':''} style="font-size:20px;min-height:52px;${r&&o===v?'opacity:1;background:#1f8a4c;color:#fff':r&&o===r.a.v?'opacity:1;background:var(--acc);color:#fff':''}">${o}</button>`).join('')}</div>`:''}
    <div class="res" aria-live="polite" style="min-height:44px;margin-top:8px">${!r?'':r.ok?`<b class="c-gold">맞았습니다</b>${explain(q)}`:`<b class="c-red">정답은 ${q.kind==='pick'?v:'초록색 자리'}입니다</b>${explain(q)} ${c.tip}`}</div>
    <div class="g2"><button class="sbtn" data-go="learn">그만하기</button><button class="sbtn" data-go="next" ${r?pri:'disabled'}>다음</button></div>`}
  const ws=Object.keys(d.miss).map(k=>ALL.find(q=>key(q)===k)).filter(Boolean);
  el('fhRec').innerHTML=d.tries?`<div class="stat"><div><b>${d.tries}</b><span>푼 횟수</span></div><div><b>${d.best}/${N}</b><span>최고</span></div><div><b>${d.passed?'통과':'아직'}</b><span>1단계</span></div></div>${ws.length?`<p style="margin-top:6px">다시 볼 자리: ${ws.map(q=>`${G[q.g].name} ${num(q)}`).join(', ')}</p>`:''}`:`<p>아직 푼 문제가 없습니다. ${N}문제 중 ${PASS}개를 맞히면 통과합니다.</p>`;
  this.api.render()},
 draw(g,h){const d=this.d;if(!d)return;if(this.rot!==!!geo.rot){this.rot=!!geo.rot;setTimeout(()=>{if(curSys()===this&&el('fhBox')){this.guide();this.show()}})}const{X,Y,text,fr,k}=h,z=this.q,fs=Math.max(12,Math.min(17,fr*.62));
  g.textAlign='center';g.textBaseline='middle';
  // 틀에서 읽는 숫자는 틀 위에, 날에서 읽는 숫자는 쿠션 날 안쪽에
  const spot=(q,ext)=>{const c=G[q.g],a=c.at(q.p),fo=Math.min(fr*.5,fr-ext-2),o=c.frame?-fo:Math.max(ext+6,3*ext+6-fr);let x=X(a.x),y=Y(a.y);
   if(c.edge==='b')y-=o;else if(c.edge==='t')y+=o;else x+=o;
   if(q.p===0&&c.edge==='b'&&c.frame)x-=fr*.5;if(q.p===0&&!c.frame)x-=fs*.8;return{x,y}};
  const pill=(q,t,bg,fg,big)=>{const f=big?fs*1.2:fs;g.font=`800 ${f}px "Noto Sans KR",sans-serif`;const w=Math.max(f*1.5,g.measureText(t).width+f*.6),hh=f*1.35,s=spot(q,(G[q.g].edge==='l')!==!!geo.rot?w/2:hh/2);
   g.save();g.translate(s.x,s.y);if(geo.rot)g.rotate(-Math.PI/2);g.fillStyle=bg;g.beginPath();g.roundRect?g.roundRect(-w/2,-hh/2,w,hh,hh*.4):g.rect(-w/2,-hh/2,w,hh);g.fill();g.fillStyle=fg;g.fillText(t,0,f*.04);g.restore()};
  const nose=q=>{const c=G[q.g];if(c.frame)return;const a=c.at(q.p);g.strokeStyle=c.col;g.lineWidth=2.5;g.beginPath();g.moveTo(X(a.x),Y(a.y)-fs*.45);g.lineTo(X(a.x),Y(a.y)+2);g.stroke()};
  // 기준 코너에서 그 자리까지 세는 선
  const count=q=>{if(!q.p)return;const c=G[q.g],a=c.at(0),b=c.at(q.p),i=geo.rot?fs*4.6:fs*3.2,off=c.edge==='b'?[0,-i]:c.edge==='t'?[0,i]:[i,0];
   const P=t=>{const m=c.at(t);return[X(m.x)+off[0],Y(m.y)+off[1]]},[x0,y0]=P(0),[x1,y1]=P(q.p);
   g.strokeStyle=c.col;g.lineWidth=3;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
   g.fillStyle=c.col;for(let t=0;t<=q.p;t++){const[x,y]=P(t);g.beginPath();g.arc(x,y,4,0,7);g.fill()}
   const an=Math.atan2(y1-y0,x1-x0),s=9;g.beginPath();g.moveTo(x1+Math.cos(an)*s,y1+Math.sin(an)*s);g.lineTo(x1+Math.cos(an+2.4)*s,y1+Math.sin(an+2.4)*s);g.lineTo(x1+Math.cos(an-2.4)*s,y1+Math.sin(an-2.4)*s);g.fill()};
  // 공이 도는 순서(설명용): 50에서 1쿠션 30, 3쿠션 20
  const track=()=>{const P=[[W*.012,H*.985],[W-3*D,0],[W,H*.4],[W-2*D,H]];g.save();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=2;g.setLineDash([7,6]);g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke();g.setLineDash([]);
   g.fillStyle='rgba(255,255,255,.75)';g.font=`700 ${fs}px "Noto Sans KR",sans-serif`;
   [['출발',.2,0,fs*3.2,0],['1쿠션',1,1,0,fs*2],['2쿠션',1,2,-fs*2.6,0],['3쿠션',1,3,0,-fs*4.2]].forEach(([t,u,i,dx,dy])=>{const a=P[i],b=i?P[i]:P[1],m=i?a:[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];text(t,X(m[0])+dx,Y(m[1])+dy)});g.restore()};
  if(!z){const gs=Object.keys(G).filter(n=>d.set==='all'||G[n].set===d.set),s=this.sel;if(!s)track();
   for(const n of gs)for(const p of[0,...G[n].ps])nose({g:n,p}); // 날 표시를 먼저 그려 틀 숫자를 가리지 않게
   for(const n of gs)for(const p of[0,...G[n].ps]){if(n==='ss'&&p===0&&gs.includes('sl'))continue;const q={g:n,p};
    pill(q,String(num(q)),'rgba(12,16,24,.86)',G[n].col)}
   if(s){count(s);pill(s,String(num(s)),G[s.g].col,'#15171a',true)}return}
  if(z.end)return;
  const q=z.list[z.i],r=z.res;
  if(q.kind==='pick'&&!r){nose(q);pill(q,'?',G[q.g].col,'#15171a',true)}
  if(r){count(q);nose(q);pill(q,String(num(q)),'#1f8a4c','#fff',true);
   if(!r.ok&&r.a.at)pill(r.a.at,String(num(r.a.at)),'#d42a20','#fff',true)}}
});
})();
