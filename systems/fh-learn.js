// ===== 파이브 앤 하프 배우기 · 1단계: 숫자 자리 익히기 =====
// 심화: 포인트 사이의 자리(반 포인트, 80 넘어서는 4분의 1)를 읽는다.
// 보기: 포인트를 누르면 숫자와 세는 법. 맞히기: 10문제(보기 고르기 / 자리 누르기) 중 9개면 통과.
(()=>{
const ID='fh-learn',N=10,PASS=9;
const{G,say,el,PRI:pri}=FHU;
const WD=['','한','두','세','네','다섯','여섯','일곱'];
const cnt=p=>p===0?'코너':p%.5?`${WD[Math.floor(p)]} 포인트와 4분의 ${p%1<.5?1:3}`:p===0.5?'반 포인트':Math.abs(p-4/3)<.01?'1과 3분의 1포인트':p%1?`${WD[Math.floor(p)]} 포인트 반`:`${WD[p]} 포인트`;
const ALL=Object.keys(G).flatMap(g=>G[g].ps.map(p=>({g,p})));
// 심화에 나오는 자리: 이웃한 두 숫자의 한가운데
const MID={sl:[.5,1.5,2.5,3.5,4.5,5.5],ss:[.5,1.5,2.25,2.75],f:[.5,1.5,2.5,3.5,4.5,5.25,5.75],t:[.5,1.5,2.5,3.5,4.25]},MIDS=Object.keys(MID).flatMap(g=>MID[g].map(p=>({g,p,mid:true})));
const key=q=>q.g+q.p,num=q=>G[q.g].num(q.p);
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const explain=q=>{const c=G[q.g];return q.p===0?`${say(c.from)}가 ${c.base}입니다.`:`${say(c.from)}(${c.base})에서 ${cnt(q.p)} 떨어진 자리입니다.${q.mid?` ${between(q)}`:''}`};
const between=q=>{const c=G[q.g],l=[0,...c.ps],i=l.findIndex(p=>p>q.p),[a,b]=[l[i-1],l[i]].map(c.num);return`${a}${a%10?'와':'과'} ${b}의 한가운데라 ${num(q)}입니다.`};
// 10문제: 네 줄을 고루 섞고, 전에 틀린 자리를 먼저 낸다. 절반은 보기 고르기, 절반은 자리 누르기
function deal(miss,adv){
 const out=[];for(const[g,n]of[['sl',3],['ss',2],['f',3],['t',2]]){
  const a=shuf((adv?MIDS:ALL).filter(q=>q.g===g)).sort((x,y)=>(miss[key(y)]||0)-(miss[key(x)]||0));out.push(...a.slice(0,n))}
 const kinds=shuf(out.map((_,i)=>i%2?'tap':'pick'));
 return shuf(out).map((q,i)=>({...q,kind:q.p%.5?'pick':kinds[i],opts:options(q)}))}
function options(q){const v=num(q),c=G[q.g],all=[...new Set((q.mid?[0,...c.ps,...MID[q.g]]:c.ps).map(c.num))].filter(n=>n!==v);
 all.sort((a,b)=>Math.abs(a-v)-Math.abs(b-v)||a-b);return shuf(all.slice(0,3)).concat(v).sort((a,b)=>a-b)}
// 누른 곳에서 가장 가까운 숫자 자리 (sets: 찾을 줄)
function near(p,gs,mid){let best=null,bd=D*0.6;for(const g of gs){const c=G[g];for(const s of[0,...c.ps,...(mid&&MID[g]||[])]){const a=c.at(s),d=Math.hypot(a.x-p.x,(a.y-p.y)*0.8);
  if(d<bd){bd=d;best={g,p:s}}}}return best}
registerSystem({
 id:ID,group:'파이브 앤 하프 배우기',name:'1단계 · 숫자 자리 익히기',short:'1. 숫자 자리',tag:'파이브앤하프 1',
 mount(strip,body,api){
  this.api=api;const d=api.data(ID);this.d=d;d.miss=d.miss||{};d.set=d.set||'all';this.q=null;this.sel=null;clearTimeout(this.tm);
  strip.innerHTML=FHU.BOX;
  this.body=body;this.guide();
  FHU.noTip();
  strip.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset;
   if(a.set){d.set=a.set;this.sel=null;api.save();this.show()}
   else if(a.go==='quiz'||a.go==='adv')this.start(a.go==='adv');else if(a.go==='learn'){clearTimeout(this.tm);this.q=null;this.show()}
   else if(a.go==='step2')FHU.go('fh-line');
   else if(a.go==='next')this.next();else if(a.v)this.answer({v:+a.v})};
  this.show()},
 guide(){this.rot=FHU.pose();this.body.innerHTML=`
   <div class="box"><h3>외우는 요령</h3><ul>
    <li><b class="c-gold">출발수</b>: ${say('왼쪽 아래 코너')}가 50. 장쿠션은 한 포인트에 5씩 줄고, 단쿠션은 60, 70까지 한 포인트, 80부터는 반 포인트에 10씩 늘어납니다.</li>
    <li><b class="c-red">1쿠션수</b>: ${say('오른쪽 위 코너')}가 0. 50까지 한 포인트에 10, 그 뒤는 반 포인트에 10입니다.</li>
    <li><b class="c-cyan">3쿠션수</b>: ${say('오른쪽 아래 코너')}가 0. 40까지 한 포인트에 10, 그 뒤는 반 포인트에 10입니다.</li>
    <li>출발수와 1쿠션수는 <b>나무 틀의 포인트</b>에서, 3쿠션수는 <b>쿠션 날</b>에서 읽습니다.</li></ul></div>
   ${FHU.tipBox()}
   <div class="box"><h3>내 기록</h3><div id="fhRec"></div></div>`;FHU.drawTip()},
 start(adv){clearTimeout(this.tm);this.q={adv,list:deal(this.d.miss,adv),i:0,ok:0,res:null,wrong:[],end:false};this.show()},
 next(){const z=this.q;if(!z)return;clearTimeout(this.tm);z.res=null;z.i++;if(z.i>=z.list.length)this.finish();this.show()},
 answer(a){const z=this.q;if(!z||z.res||z.end)return;const q=z.list[z.i],k=key(q),m=this.d.miss;
  const ok=q.kind==='pick'?a.v===num(q):!!a.at&&G[a.at.g].num(a.at.p)===num(q)&&G[a.at.g].set===G[q.g].set;
  FHU.solved(this.d);z.res={ok,a};if(ok){z.ok++;if(m[k]&&--m[k]<=0)delete m[k];this.tm=setTimeout(()=>this.next(),1100)}else{m[k]=Math.min(3,(m[k]||0)+2);z.wrong.push(q)}
  this.api.save();this.show()},
 finish(){const z=this.q;z.end=true;FHU.finish(this.d,z,PASS);this.api.save()},
 press:true, // 3D에서는 손을 뗄 때 누른 것으로 본다(돌리려고 끌다가 답이 찍히지 않게)
 tap(p){const z=this.q;
  if(z){const q=z.list[z.i];if(z.end||z.res||q.kind!=='tap')return;const gs=q.g==='sl'||q.g==='ss'?['sl','ss']:[q.g];
   const at=near(p,gs,z.adv);if(at)this.answer({at});return}
  const set=this.d.set,gs=Object.keys(G).filter(g=>set==='all'||G[g].set===set);
  // 아래 장쿠션에는 출발수(틀)와 3쿠션수(날)가 함께 있어, 틀 쪽을 누르면 출발수로 본다
  let c=gs;if(set==='all'&&p.y>H-D*0.8&&p.x>D*0.3)c=p.y>H?['sl']:['t'];
  this.sel=near(p,c)||near(p,gs);this.show()},
 show(){const d=this.d,z=this.q,box=el('fhBox');if(!box)return;
  this.api.setHead('파이브 앤 하프 <b>1단계</b>','숫자가 적힌 자리를 먼저 익힙니다.');
  if(!z){const s=this.sel;
   box.innerHTML=`<div class="seg" role="group" aria-label="볼 숫자">${[['all','모두'],['s','출발'],['f','1쿠션'],['t','3쿠션']].map(([k,t])=>`<button data-set="${k}" aria-pressed="${d.set===k}">${t}</button>`).join('')}</div>
    <div class="res" aria-live="polite" style="margin:8px 0;min-height:66px">${s?`<b class="big">${G[s.g].name} ${num(s)}</b>${explain(s)}<br>${G[s.g].tip}`:'<b>포인트를 눌러 보세요</b>숫자와 세는 법이 나옵니다.'}</div>
    <div class="g2">${FHU.starts()}</div>`}
  else if(z.end){
   box.innerHTML=`<div class="res" aria-live="polite">${FHU.endText(z,d,1,N,PASS)}${z.wrong.length?' 틀린 자리는 다음에 먼저 나옵니다.':''}</div>
    ${z.wrong.length?`<ul style="margin:8px 0">${z.wrong.map(q=>`<li><b>${G[q.g].name} ${num(q)}</b>: ${explain(q)}</li>`).join('')}</ul>`:''}
    ${FHU.endBtns(z,'숫자판 보기',PASS,['step2','2단계 선 찾기'])}`}
  else{const q=z.list[z.i],c=G[q.g],v=num(q),r=z.res;
   const ask=q.kind==='pick'?`${say(c.where)}의 <span style="white-space:nowrap">“?”</span> 자리는 ${c.name} 몇일까요?`:`${c.name} ${v} 자리를 당구대에서 누르세요`;
   box.innerHTML=`<div style="display:flex;justify-content:space-between;font-size:13px;color:var(--mute)">${FHU.pos(z,N)}<span>맞힘 ${z.ok}</span></div>
    <div class="res" style="margin:4px 0 8px"><b>${ask}</b></div>
    ${q.kind==='pick'?`<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px">${q.opts.map(o=>`<button class="sbtn" data-v="${o}" ${r?'disabled':''} style="font-size:20px;min-height:52px;${r&&o===v?'opacity:1;background:#1f8a4c;color:#fff':r&&o===r.a.v?'opacity:1;background:var(--acc);color:#fff':''}">${o}</button>`).join('')}</div>`:''}
    <div class="res" aria-live="polite" style="min-height:44px;margin-top:8px">${!r?'':r.ok?`<b class="c-gold">맞았습니다</b>${explain(q)}`:`<b class="c-red">정답은 ${q.kind==='pick'?v:'초록색 자리'}입니다</b>${explain(q)} ${c.tip}`}</div>
    <div class="g2"><button class="sbtn" data-go="learn">그만하기</button><button class="sbtn" data-go="next" ${r?pri:'disabled'}>다음</button></div>`}
  const ws=Object.keys(d.miss).map(k=>[...ALL,...MIDS].find(q=>key(q)===k)).filter(Boolean);
  FHU.calc(this.body,z?false:{title:'이 숫자로 이렇게 계산합니다',read:['출발 50, 보낼 3쿠션 20',FHU.atStart(50)+' 3쿠션 20은 '+say('오른쪽 아래 코너')+'에서 2칸입니다.'],calc:[FHU.eq('1쿠션 30','출발 50','− 3쿠션 20'),'1쿠션 = 출발 − 3쿠션입니다.'],thick:FHU.NOTHICK,tip:FHU.tip5(30),first:FHU.atFirst(30),land:['3쿠션 20','공은 포인트 앞의 날에 먼저 닿습니다. 실제로 떨어지는 날은 3단계에서 익힙니다.']});
  FHU.nav(ID);el('fhRec').innerHTML=FHU.rec(d,N,PASS)+(ws.length?`<p style="margin-top:6px">다시 볼 자리: ${ws.map(q=>`${G[q.g].name} ${num(q)}`).join(', ')}</p>`:'');
  this.api.render()},
 draw(g,h){const d=this.d;if(!d)return;if(this.rot!==FHU.pose()){this.rot=FHU.pose();setTimeout(()=>{if(curSys()===this&&el('fhBox')){this.guide();this.show()}})}const{X,Y,text}=h,z=this.q,{fs,pill,nose,board,tipBall,flush}=FHU.paint(g,h);this.avoid=[];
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
   board(gs);if(!s)this.avoid=tipBall(this,'board',{clk:2.5,soon:[[[W*.012,H*.985],[W-3*D,0],[W,H*.4],[W-2*D,H]]]});
   if(s){count(s);pill(s,String(num(s)),G[s.g].col,'#15171a',true);flush({})}return}
  if(z.end)return;
  const q=z.list[z.i],r=z.res;
  if(q.kind==='pick'&&!r){nose(q);pill(q,'?',G[q.g].col,'#15171a',true)}
  if(r){count(q);nose(q);pill(q,String(num(q)),'#1f8a4c','#fff',true);
   if(!r.ok&&r.a.at)pill(r.a.at,String(num(r.a.at)),'#d42a20','#fff',true)}
  flush({})}
});
})();
