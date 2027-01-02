// ===== 구멍 넣어치기 더하기: 2적구 위치별 당점, 단쿠션 넣어치기 세 가지 (v2.44) =====
// 2027-01-02 추가(사용자: 2적구 위치에 따라 당점을 주는 시스템과 단쿠션 쪽 무회전·회전 시스템을 넣어 달라). 화면 틀은 dh.js의 LINEKIT
//  clk  2적구 위치별 당점(장 → 공 → 장 → 단 → 장): 강상구 프로 jf4lXqH2JmM 2:09~11:34. 1적구가 3칸 앞일 때 빨간 공 세 자리의 당점. 한 사람의 강의. 방향은 양빵당구 -eohd5DllF0와 같지만 폭은 강의가 더 크다
//  smul 단쿠션 곱하기(장 → 단 → 공 → 단, 무회전): 양빵당구 rozFw-YlJRY 7:00~, 당구왕 김빠따 vHmQPr3o_YY 1:20~, 강상구 프로 jf4lXqH2JmM 12:51~
//  half 단쿠션 수구 위치별 당점(장 → 단 → 공 → 단): 당구왕 김빠따 vHmQPr3o_YY(출발 1~3칸), 4ytpA1kLW4E(4칸~코너). 엔진의 2쿠션이 대개 4분의 1칸 안
//  turn 단쿠션 기울기(단 → 공 → 단 → 장 → 장, 회전): 방수좋아 5fL4mgjA4R8, 뽠주TV -srL1HvnGu4. 1적구 한 칸에서 두 강의의 숫자가 같고, 엔진도 5분의 1칸 안
// 비교: /mnt/project-files/bank-short/sweep1.js, sweep2.js, clock.js. 배치는 gen.js가 찾아 bank2-data.js에 적는다
const BN2=(()=>{
 const C6=BNK.C6,bot=k=>({x:W-k*D,y:H+DF}),top=k=>({x:W-k*D,y:-DF}),rt=k=>({x:W+DF,y:k*D}),L4=k=>({x:-DF,y:k*D});
 const S={
  clk:{RL:[0,0,1],pre:1,S:[2,2.5],V:[4,6,8],ST:s=>L4(s===2?3:2),VT:bot,tips:{2:{4:3,6:1,8:0},2.5:{4:2,6:0,8:-1}},f:(s,v)=>S.clk.tips[s][v],tip:z=>C6(z.f,3),o:()=>({x:W-3*D,y:3*R}),far:z=>z.v},
  smul:{RL:[0,1,1],pre:2,S:[1,2,3,4],V:[2,2.5,3,4],K:{2:1,2.5:1.5,3:2,4:3},ST:bot,VT:v=>rt(S.smul.K[v]),f:(s,v)=>s*v,tip:()=>[0,2],first:f=>top(f/10),hole:z=>S.smul.K[z.v],edge:()=>true},
  half:{RL:[0,1,1],pre:2,S:[1,2,3,4,5,6,7,8],V:[10,15,20,25,30],ST:bot,VT:v=>rt(v/10),f:(s,v)=>s<4?v/2:v,tips:{1:[3,0],2:[2,0],3:[0,2],4:[3,0],5:[2,0],6:[1,0],7:[0,2],8:[0,-2]},tip:z=>S.half.tips[z.s],first:f=>top(f/10),hole:z=>z.v/10,edge:z=>z.s===3},
  turn:{RL:[1,1,0,2],pre:1,S:[0,1,2,3,4],V:[1,2],ST:s=>bot(s||.2),VT:rt,f:s=>s>=3?3:3+(3-s)/2,tips:{11:C6(11,1),10.5:C6(10.5,2),9:C6(9,3)},tip:z=>S.turn.tips[z.t||10.5],o:z=>({x:W-3*R,y:z.v*D}),far:z=>z.f+S.turn.add(z,z.t||10.5),
   // 당점으로 옮기는 폭: 3시(9시) 3팁이면 반 칸 멀리, 1팁이면 반 칸 가까이(방수좋아 9:46~). 기울기가 한 칸보다 작으면 회전을 줄이지 않는다
   add:(z,t)=>t===9?.5:t===11?(z.s>=1&&z.s<=3?-.5:null):0}};
 // z: {s, v, f, t}, w: {b, a, v, o}. 강의의 자리에 닿도록 구멍으로 들어가는 선이나 마지막 선을 조금 옮긴 길
 function way(id,z,w){const Q=S[id],t=Q.tip(z),r=fast(w.b,w.a,w.v,t[0],3-t[1],[w.o],130,true,true);if(!r||!r.path||r.first!==0||r.info.cushBefore!==Q.pre||r.rails.slice(0,Q.RL.length).join()!==Q.RL.join())return null;const m=BNK.marks(r,Q.RL);if(!m||m.g<0)return null;
  const P=r.path.map(p=>p.slice()),c=m.c,o={...w.o};let gap=0,pts,red,hole=P[c[0]];
  if(Q.hole){const i0=c[0],i1=c[1],a=P[i1],u=P[i1-1],sl=Q.edge(z)?0:(a[1]-u[1])/(a[0]-u[0]||1),dy=Q.hole(z)*D-sl*(DF+R)-a[1],f=[0];for(let i=i0+1;i<=i1;i++)f.push(f[f.length-1]+Math.hypot(r.path[i][0]-r.path[i-1][0],r.path[i][1]-r.path[i-1][1]));for(let i=i0;i<P.length;i++)P[i][1]+=dy*(i>=i1?1:f[i-i0]/f[f.length-1]);o.y+=dy;gap=dy/D;hole=P[i1];
   const e=c[2];let j=e+1;while(j<P.length-1&&Math.hypot(P[j][0]-P[e][0],P[j][1]-P[e][1])<90)j++;if(!P[j])return null;const l=Math.hypot(P[j][0]-P[e][0],P[j][1]-P[e][1]);if(l<20)return null;const d=[(P[j][0]-P[e][0])/l,(P[j][1]-P[e][1])/l],q=[P[e][0]+d[0]*330,P[e][1]+d[1]*330];red={x:q[0]+d[0]*2*R,y:q[1]+d[1]*2*R};pts=[...P.slice(0,e+1),q]}
  else{const a=P[c[2]],T=bot(Q.far(z)),x=T.x-a[0],y=T.y-a[1],l=Math.hypot(x,y),k=(H-R-25-a[1])/y;red={x:Math.max(R+12,a[0]+x*k),y:a[1]+y*k};const g=Math.hypot(red.x-a[0],red.y-a[1]);pts=[...P.slice(0,c[2]+1),[red.x-(red.x-a[0])/g*2*R,red.y-(red.y-a[1])/g*2*R]];if(c[3]!=null){const q=P[c[3]],u=P[c[3]-1];gap=(W-q[0]-(q[0]-u[0])/(q[1]-u[1]||1)*(DF+R))/D-Q.far(z)}}
  if(red.x<R||red.x>W-R||red.y<R||red.y>H-R)return null;
  return{pts,b:w.b,o,red,g:{x:P[m.g][0],y:P[m.g][1]},one:P[c[0]],hole,c,gi:m.g,gap,th:8*(1-Math.abs(r.info.cut)),dir:[w.b,{x:P[c[0]][0],y:P[c[0]][1]}]}}
 return{S,way,bot,top,rt}})();
if(typeof module!=='undefined')module.exports=BN2;
if(typeof registerSystem==='function')(()=>{
const{screen,pick,shuf,tipBox}=LINEKIT,say=FHU.say,{S:QS,way,bot,top,rt}=BN2;
const YEL='#ffd84d',PNK='#ff9d94',GRN='#5fe08a',SKY='#9be7ff',DARK='rgba(12,16,24,.86)',INK='#15171a',BLU='color:light-dark(#0b6a8f,#9be7ff)',GLD='color:light-dark(#8a6200,#ffd84d)',RED='color:light-dark(#b3362b,#ff9d94)',GRI='color:light-dark(#1f7a44,#5fe08a)';
const n1=v=>String(Math.round(v*100)/100),kan=v=>v===0?'코너':FHU.kan2(v),far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),jo=(v,a,b)=>FHU.jo(v,a,b),b_=(c,t)=>`<b style="${c}">${t}</b>`;
const at=(q,p)=>[p.x<=0&&p.x!==0?q.X(0)-q.o:p.x>W?q.X(W)+q.o:q.X(p.x),p.y<0?q.Y(0)-q.o:p.y>H?q.Y(H)+q.o:q.Y(p.y)],tag=(q,p,t,bg,fg,big)=>q.tag(...at(q,p),t,bg,fg,big);
const ghost=(q,p)=>q.line([...Array(25)].map((_,i)=>({x:p.x+R*Math.cos(i*Math.PI/12),y:p.y+R*Math.sin(i*Math.PI/12)})),'rgba(255,255,255,.9)',1.5,[3,3]),ring=(q,e)=>q.line([...Array(13)].map((_,i)=>({x:e.x+18*Math.cos(i*Math.PI/6),y:e.y+18*Math.sin(i*Math.PI/6)})),'#fff',2);
const res=(a,b)=>`<div class="res" aria-live="polite" style="margin-top:4px;min-height:44px"><b class="big">${a}</b>${b}</div>`,box=(t,h)=>`<div class="box"><h3>${t}</h3>${h}</div>`,par=t=>`<p style="margin:0">${t}</p>`;
const half=`<svg viewBox="0 0 88 44" role="img" aria-label="두께 절반" style="width:88px;display:block;margin:6px 0"><circle cx="23" cy="22" r="20" fill="${COL.y}"/><circle cx="43" cy="22" r="20" fill="#fff" fill-opacity=".82" stroke="#15171a" stroke-width="1.2"/></svg>`;
const THICK=['절반쯤',half+'쿠션을 먼저 맞고 들어가 노란 공의 뒤쪽 절반쯤을 맞힙니다. 공부터 맞으면 안 됩니다.'];
const table=(h,rows)=>`<table style="width:100%;border-collapse:collapse;font-size:14px;text-align:center"><tr>${h.map(x=>`<th style="padding:4px 2px;border-bottom:1px solid var(--line)">${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td style="padding:4px 2px;border-bottom:1px solid var(--line)">${x}</td>`).join('')}</tr>`).join('')}</table>`;
const LONG=[['bq-mul','곱하기','3쿠션 계산'],['bq-pyo','더하기','4쿠션 계산'],['bq-sid','시드','단쿠션 먼저'],['bq-tok','도쿄','장쿠션 먼저'],['bq-clk','당점','빨간 공 위치']],SHORT=[['bq-smul','곱하기','무회전'],['bq-half','당점','수구 위치'],['bq-turn','기울기','회전']];
const memo=new Map(),near=(l,e)=>l.reduce((x,y)=>e(y)<e(x)?y:x);
// 보기: 눈금 l에서 정답 a와 가까운 것 n개
const sets=(l,a,n=4)=>{const i=l.indexOf(a),o=[a];for(let d=1;o.length<n&&d<l.length;d++)for(const j of shuf([i-d,i+d]))if(l[j]!=null&&o.length<n)o.push(l[j]);return o.sort((x,y)=>x-y)},near4=(a,l,g=0)=>{const o=[a];for(const v of shuf(l))if(o.length<4&&v>0&&o.every(x=>Math.abs(x-v)>g))o.push(v);return o.sort((x,y)=>x-y)};
// c.rails(q, 켤 숫자 on{s,k,f}, 눈금 nums, 배치 z, 당점 t), c.aim(q,z), c.Qz 문제, c.hide(문제) 풀기 전에 감출 것
function make(c){const Q=QS[c.k],hole=!!Q.hole,L=BANK2[c.k].map(([s,k,x,y,a,v,ox,oy,alt],i)=>({i,s,k,v:k,f:Q.f(s,k),alt:alt||{},w:{b:{x,y},a,v,o:{x:ox,y:oy}}})),KS=Q.V,row=(s,k)=>L.find(z=>z.s===s&&z.k===k),now=d=>row(d.s,d.v)||L[0];
 const run=(z,t)=>{const n=c.k+z.i+'_'+(t||'');if(!memo.has(n)){const g=t&&z.alt[t];memo.set(n,way(c.k,{...z,t},g?{...z.w,a:g[0],v:g[1]}:z.w))}return memo.get(n)},tOf=d=>c.ts&&d.t!=null&&(d.t===c.base||now(d).alt[d.t])?d.t:null,go=(d,z)=>{d.s=z.s;d.v=z.k};
 const X={Q,L,KS,run,row,TS:z=>c.ts.filter(t=>t===c.base||z.alt[t])},Qz=c.Qz(X);
 const build=(plan,adv)=>{const out=[],bag=shuf([...L]);for(const kind of plan){const M=Qz[kind],same=out.filter(q=>q.kind===kind),can=z=>!M.can||M.can(z),used=(z,a)=>a.some(q=>q.i===z.i),val=z=>M.val?M.val(z):null;
   const z=bag.find(z=>can(z)&&!used(z,out)&&!same.some(q=>val(z)!=null&&val(q)===val(z)))||bag.find(z=>can(z)&&!used(z,out))||bag.find(z=>can(z)&&!used(z,same))||bag.find(can);bag.push(bag.splice(bag.indexOf(z),1)[0]);
   const q={...z,kind,...M.q(z,same)};if(adv)q.show=0;q.path=run(q,q.t).pts;out.push(q)}return out};
 const calc=(z0,quiz)=>{const z=quiz?z0:now(z0),t=quiz?z0.t:tOf(z0);return c.calc(z,t===c.base?null:t,X)};
 screen({id:c.id,name:c.name,tag:c.tag,head:c.head,sub:c.sub,group:c.long?'구멍 넣어치기 · 장쿠션':'구멍 넣어치기 · 단쿠션',navName:'구멍 넣어치기 종류',tabs:c.long?LONG:SHORT,tipText:c.tipT,clk:c.clk,up:c.up,src:c.src,srcNote:c.note,
  tipOf:(d,it,r)=>it&&!r&&c.noTip(it)?{clk:0,text:'당점은?'}:(z=>({dot:Q.tip({...z,t:it?it.t:tOf(d)}),text:c.tip({...z,t:it?it.t:tOf(d)})}))(it||now(d)),
  init(d){if(!row(d.s,d.v))go(d,row(...c.z0))},path:d=>run(now(d),tOf(d)).pts,act:(d,a)=>{if(a.t==null||!c.ts)return false;d.t=tOf(d)===+a.t?null:+a.t;return true},base:run(L[0]).dir,
  learn:d=>{const z=now(d),t=tOf(d);return c.say(z,t,res)+(c.ts?`<p style="margin:8px 0 4px;font-size:13px;color:var(--mute);text-align:center">같은 배치에서 당점만 바꾸면</p><div class="seg" role="group" aria-label="당점 바꾸기">${c.ts.map(x=>{const y=x===c.base||z.alt[x];return`<button data-t="${x}" aria-pressed="${t===x}" ${y?'':'disabled'} style="padding-left:1px;padding-right:1px;line-height:1.25;font-size:13px">${c.tn[x]}<br>${y?kan(Q.far({...z,t:x})):'안 씀'}</button>`}).join('')}</div>`:'')+`<p style="margin:4px 0 0;font-size:13px;color:var(--mute);text-align:center">${c.dragT}</p>`},
  grab(m,p){if(!m.d)return null;const r=run(now(m.d),tOf(m.d)),b=[['s',r.b],...c.still?[]:[['k',r.o]],...hole?[]:[['f',r.red]]].map(([k,b])=>[k,far(b,p)]).sort((a,b)=>a[1]-b[1])[0];return b[1]<D*.75?{k:b[0]}:null},
  drag(h,p,d){const z=now(d);if(h.k==='s')go(d,near(L,x=>far(run(x).b,p)+(x.k!==z.k)*(hole?60:220)));else if(h.k==='k'){const v=near(L,x=>Math.abs(run(x).o.y-p.y)*10+(x.s!==z.s)).k;go(d,near(L.filter(x=>x.k===v),x=>Math.abs(x.s-z.s)))}else if(tOf(d)!=null)d.t=near(X.TS(z),t=>far(run(z,t).red,p));else go(d,near(L.filter(x=>c.still?x.s===z.s:x.k===z.k),x=>far(run(x).red,p)+Math.abs(x.s-z.s)))},
  move:()=>null,face:z=>[run(z).b,run(z).o],dir:(d,it)=>run(d?now(d):it).dir,
  drawLearn(q,d,me){const z=now(d),t=tOf(d),r=run(z,t);c.aim(q,z,r);c.rails(q,z,true,z,t);if(me.shown)q.way(r.pts,GRN);q.ball(r.o,COL.y);q.red([r.red.x,r.red.y]);ghost(q,r.g);return{b:r.b,key:c.id+z.i+(t??''),soon:[r.pts],balls:[r.o,r.red]}},
  drawQuiz(q,it,f,r,me){const w=run(it,it.t),no=!r&&it.no||'';if(r||it.show)c.aim(q,it,w);c.rails(q,r?it:it.adv?{}:{s:it.on&&it.on.includes('s')?it.s:null,k:it.on&&it.on.includes('k')?it.k:null,f:it.on&&it.on.includes('f')?it.f:null},!!r||!it.adv&&!it.bare,it,r?it.t:null,!r);if(!r&&it.hole)q.grip(W,Q.hole(it)*D,-1,0,YEL);if(r&&me.shown)q.way(it.path,GRN);
   if(!no.includes('o'))q.ball(w.o,COL.y);if(!no.includes('r'))q.red([w.red.x,w.red.y]);if(r)ghost(q,w.g);return{b:w.b,key:c.id+'q'+me.q.i,soon:[it.path],balls:[...no.includes('o')?[]:[w.o],...no.includes('r')?[]:[w.red]]}},
  deal:()=>build(c.basic),hard:()=>shuf(build(c.adv,1)),calc,guide:c.guide});
 const me=SYSTEMS.find(x=>x.id===c.id);if(me)me._t.list=()=>L.map(z=>({...z,r:run(z)}))}
const NB='초록 길은 앱의 물리 계산으로 굴린 길입니다. 실제 당구대에서는 천과 쿠션에 따라 반 칸쯤 다를 수 있으니 몇 번 쳐 보고 맞추세요.';
const band=(q,l,f,col)=>q.band(l.map(v=>at(q,f(v))),col);
// 구멍으로 들어가는 두 화면의 숫자판: 출발(아래), 구멍(오른쪽), 1쿠션(위)
const holeRails=(Q,ks,fs,clear)=>(q,on,nums)=>{const kt=(v,...a)=>{const t=n1(v);q.tag(q.X(W)+q.o*(t.length>2?1.2:1),q.Y(Q.VT(v).y),t,...a)};/* 긴 숫자는 노란 공을 가리지 않게 조금 바깥으로 */ band(q,Q.S,Q.ST,'rgba(155,231,255,.3)');band(q,ks,Q.VT,'rgba(255,216,77,.28)');band(q,fs,Q.first,'rgba(255,157,148,.3)');
 if(nums){for(const s of Q.S)if(s!==on.s)tag(q,Q.ST(s),n1(s),DARK,SKY);for(const v of ks)if(v!==on.k)kt(v,DARK,YEL);for(const f of fs)if(on.f==null||Math.abs(f-on.f)>clear)tag(q,Q.first(f),n1(f),DARK,PNK)}
 if(on.s!=null)tag(q,Q.ST(on.s),n1(on.s),SKY,INK,true);if(on.k!=null)kt(on.k,YEL,INK,n1(on.k).length<2);if(on.f!=null)tag(q,Q.first(on.f),n1(on.f),PNK,INK,true)};
const holeAim=Q=>(q,z)=>q.line([Q.ST(z.s),Q.first(z.f)],SKY,2,[7,6]);
const shape=(w)=>box('어떤 모양인가요',par(`노란 공이 ${say('오른쪽 단쿠션')} 가까이에 공 하나 들어갈 틈을 두고 있을 때 씁니다. 내 공은 ${w} 노란 공의 뒤를 맞힙니다.`));
// ----- 단쿠션 곱하기(무회전) -----
{const Q=QS.smul,eqn=z=>`${z.s} × ${n1(z.k)} = ${n1(z.f)}`;
make({k:'smul',id:'bq-smul',name:'단쿠션 구멍 넣어치기 · 무회전 곱하기',tag:'단쿠션 곱하기',head:'단쿠션 넣어치기 <b>곱하기</b>',sub:'출발과 구멍을 곱하면 1쿠션입니다.',up:2,tipT:'12시 2팁',tip:()=>'12시 2팁',noTip:()=>false,z0:[2,3],dragT:'수구와 노란 공을 손으로 끌어 옮깁니다.',
 rails:holeRails(Q,Q.V,[5,10],2.6),aim:holeAim(Q),say:(z,t,res)=>res(eqn(z),`${say('위 장쿠션')} ${n1(z.f)}을 향해 칩니다.`),
 Qz:({KS})=>({s:{val:z=>z.s,q:z=>({show:1,bare:1,on:'',o:[...Q.S],ans:z.s,ask:'출발 숫자는?',why:`점선을 수구 뒤로 따라가면 ${say('오른쪽 아래 코너')}에서 ${z.s}칸입니다.`})},
  k:{val:z=>z.k,q:z=>({hole:1,bare:1,o:[...KS],lab:n1,ans:z.k,ask:'노란 세모 자리의 구멍 숫자는?',why:`${say('오른쪽 위 코너')}에서 ${kan(Q.K[z.k])} 자리라 ${n1(z.k)}입니다.`})},
  sum:{val:z=>z.f,q:z=>({on:'sk',hole:1,o:near4(z.f,[z.s+z.k,z.s*(z.k+1),z.f+2,z.f-2,z.f+3],.9),lab:n1,ans:z.f,ask:`출발 ${z.s}에서 이 구멍에 넣으려면 1쿠션은?`,why:`${eqn(z)}입니다.`})},
  need:{val:z=>z.k,q:z=>({on:'sf',no:'or',o:[...KS],lab:n1,ans:z.k,ask:`출발 ${z.s}에서 1쿠션 ${jo(n1(z.f),'을','를')} 치면 구멍 몇?`,why:`${eqn(z)}입니다.`})}}),
 basic:['s','k','s','k','sum','sum','need','sum','need','sum'],adv:['sum','sum','sum','sum','sum','sum','need','need','need','need'],
 calc:z=>({read:[`출발 ${z.s}, 구멍 ${n1(z.k)}`,`${b_(BLU,'출발')}은 ${say('아래 장쿠션')}에서 ${say('오른쪽 아래 코너')}부터 센 칸 수입니다.<br>${b_(GLD,'구멍')}은 내 공이 단쿠션에 닿아야 하는 자리입니다. ${say('오른쪽 위 코너')}에서 ${kan(Q.K[z.k])}이라 ${n1(z.k)}입니다.`],calc:[FHU.eq(`1쿠션 ${n1(z.f)}`,`출발 ${z.s}`,`× 구멍 ${n1(z.k)}`),'두 숫자를 곱하면 처음 맞힐 자리입니다.'],thick:THICK,tip:['12시 2팁','옆 회전 없이 공의 위쪽을 부드럽게 칩니다.'],first:[`${say('위 장쿠션')} ${n1(z.f)}`,`${say('오른쪽 위 코너')}가 0이고 한 칸이 10입니다.`],land:[`구멍 ${n1(z.k)}`,`${say('오른쪽 단쿠션')}에 닿고 노란 공의 뒤를 맞힌 다음, 다시 그 단쿠션을 맞고 나옵니다. 세 번째 쿠션 다음에 빨간 공을 맞힙니다.`]}),
 guide:()=>shape(`${say('위 장쿠션')}, ${say('오른쪽 단쿠션')}을 차례로 맞고 들어가`)+box('치는 순서',`<ol><li>노란 공 뒤로 들어갈 ${b_(GLD,'구멍')} 숫자를 읽습니다.</li><li>수구가 나가는 ${b_(BLU,'출발')} 숫자를 읽습니다. 코너에서 센 칸 수 그대로입니다.</li><li>둘을 <b>곱하면</b> ${b_(RED,'1쿠션')} 숫자입니다. 출발 2, 구멍 3이면 6입니다.</li><li>그 1쿠션을 보고, 점선이 수구를 지나는지 확인합니다. 안 지나면 출발을 바꿔 다시 곱합니다.</li></ol>`)
  +box('구멍 숫자',table(['단쿠션 자리','1칸','1칸 반','2칸','3칸'],[['숫자','2','2.5','3','4']])+`<p style="margin:6px 0 0;font-size:13px">${say('오른쪽 위 코너')}에서 셉니다.</p>`)
  +tipBox('12시 2팁',['공의 <b>위쪽 가운데</b>입니다. 옆 회전은 주지 않습니다.','두께는 <b>절반</b>쯤입니다.','<b>부드럽게</b> 칩니다. 옆 회전이 섞이면 들어가는 자리가 달라집니다.'])
  +box('알아 둘 점',`<ul><li>앱에서 공을 굴려 보니 들어간 자리가 계산과 <b>4분의 1칸 안팎</b>으로 맞았습니다.</li><li>구멍 자리는 내 공이 <b>쿠션 날에 닿는 자리</b>로 봅니다. 바깥 틀의 점을 보고 겨냥하면 반 칸쯤 더 깊이 들어갑니다.</li><li>출발 3과 4에서 구멍 4는 노란 공의 뒤로 돌아 들어갈 길이 나오지 않아 뺐습니다.</li></ul>`),
 note:'숫자는 강의 두 곳 이상에서 같은 것을 확인했습니다. '+NB,src:[['양빵당구','rozFw-YlJRY','7분부터. 출발 × 2쿠션 = 1쿠션'],['당구왕 김빠따','vHmQPr3o_YY','1분 11초부터. 구멍 숫자와 곱하기'],['빌리존, 강상구 프로','jf4lXqH2JmM','12분 37초부터. 단쿠션 쪽 무회전']]})}
// ----- 단쿠션 수구 위치별 당점 -----
{const Q=QS.half,TN={1:'3시 3팁',2:'3시 2팁',3:'12시 2팁',4:'3시 3팁',5:'3시 2팁',6:'3시 1팁',7:'12시 2팁',8:'6시 2팁'},eqn=z=>z.s<4?`${z.k} ÷ 2 = ${n1(z.f)}`:`${z.k} 그대로`,rule=z=>z.s<4?'출발이 1~3칸이라 구멍 숫자의 <b>절반</b>을 봅니다.':'출발이 4칸부터 코너까지라 구멍 숫자를 <b>그대로</b> 봅니다.',sk=s=>s===8?'8칸(코너)':s+'칸';
make({k:'half',id:'bq-half',name:'단쿠션 구멍 넣어치기 · 수구 위치별 당점',tag:'단쿠션 당점',head:'단쿠션 넣어치기 <b>당점</b>',sub:'수구가 있는 칸마다 당점이 정해집니다.',clk:3,tipT:'3시 2팁',tip:z=>TN[z.s],noTip:it=>it.kind==='tip'||it.adv,z0:[5,20],dragT:'수구와 노란 공을 손으로 끌어 옮깁니다.',
 rails:holeRails(Q,Q.V,[5,10,15,20,25,30],2.6),aim:holeAim(Q),say:(z,t,res)=>res(`${TN[z.s]}, 1쿠션 ${n1(z.f)}`,`출발 ${sk(z.s)}, 구멍 ${z.k}${z.s<4?'의 절반':' 그대로'}입니다.`),
 Qz:({KS})=>({s:{val:z=>z.s,q:z=>({show:1,bare:1,o:sets(Q.S,z.s),ans:z.s,ask:'수구의 출발은 몇 칸?',why:`점선을 수구 뒤로 따라가면 ${say('오른쪽 아래 코너')}에서 ${sk(z.s)}입니다.`})},
  tip:{val:z=>z.s,q:z=>({show:1,on:'s',no:'or',o:near4(z.s,[1,2,3,6,8],0).filter((v,i,a)=>a.findIndex(x=>TN[x]===TN[v])===i||v===z.s).filter(v=>v===z.s||TN[v]!==TN[z.s]),lab:v=>TN[v],ans:z.s,ask:z.adv?'이 출발에서 쓰는 당점은?':`출발 ${sk(z.s)}에서 쓰는 당점은?`,why:`출발 ${sk(z.s)}은 ${TN[z.s]}입니다.`})},
  sum:{val:z=>z.f,q:z=>({on:'sk',hole:1,o:near4(z.f,[z.k,z.k/2,z.f+5,z.f-5,z.f+10],2),lab:n1,ans:z.f,ask:`출발 ${sk(z.s)}에서 이 구멍에 넣으려면 1쿠션은?`,why:`구멍 ${jo(z.k,'은','는')} ${z.s<4?`절반인 ${n1(z.f)}`:`그대로 ${n1(z.f)}`}입니다.`})},
  need:{val:z=>z.k,q:z=>({on:'sf',no:'or',o:sets(KS,z.k),ans:z.k,ask:`출발 ${sk(z.s)}에서 1쿠션 ${jo(n1(z.f),'을','를')} 치면 구멍 몇?`,why:z.s<4?`1쿠션의 두 배라 ${z.k}입니다.`:`1쿠션과 같은 ${z.k}입니다.`})}}),
 basic:['s','tip','s','tip','sum','tip','sum','need','sum','tip'],adv:['tip','tip','tip','tip','sum','sum','sum','need','need','sum'],
 calc:z=>({read:[`출발 ${sk(z.s)}, 구멍 ${z.k}`,`${b_(BLU,'출발')}은 ${say('아래 장쿠션')}에서 ${say('오른쪽 아래 코너')}부터 센 칸 수입니다.<br>${b_(GLD,'구멍')}은 ${say('오른쪽 단쿠션')}에서 한 칸이 10입니다.`],calc:[z.s<4?FHU.eq(`1쿠션 ${n1(z.f)}`,`구멍 ${z.k}`,'÷ 2'):`1쿠션 ${z.k}`,rule(z)],thick:THICK,tip:[TN[z.s],`출발 ${sk(z.s)}에서 쓰는 당점입니다.${z.s>3?' 1~3칸에서 칠 때보다 조금 빠르게 칩니다.':''}`],first:[`${say('위 장쿠션')} ${n1(z.f)}`,`${say('오른쪽 위 코너')}가 0이고 한 칸이 10입니다.`],land:[`구멍 ${z.k}`,`${say('오른쪽 단쿠션')}에 닿고 노란 공의 뒤를 맞힌 다음, 다시 그 단쿠션을 맞고 나옵니다.`]}),
 guide:()=>shape(`${say('위 장쿠션')}, ${say('오른쪽 단쿠션')}을 차례로 맞고 들어가`)+box('수구 위치마다 쓰는 당점',table(['출발','당점','1쿠션'],Q.S.map(s=>[s===8?'8칸(코너)':s+'칸',TN[s],s<4?'구멍의 절반':'구멍 그대로']))+`<p style="margin:6px 0 0;font-size:13px">1칸은 3시 3팁이고 한 칸 멀어질 때마다 회전을 줄입니다. 4칸에서 다시 3시 3팁으로 시작합니다.</p>`)
  +box('치는 순서',`<ol><li>수구의 ${b_(BLU,'출발')} 칸을 셉니다. 여기서 <b>당점이 정해집니다.</b></li><li>노란 공 뒤로 들어갈 ${b_(GLD,'구멍')} 숫자를 읽습니다. 단쿠션 한 칸이 10입니다.</li><li>1~3칸이면 <b>절반</b>, 4칸부터는 <b>그대로</b>가 ${b_(RED,'1쿠션')}입니다.</li></ol>`)
  +tipBox('3시 2팁',['그림은 2칸과 5칸에서 쓰는 3시 2팁입니다.','두께는 <b>절반</b>쯤입니다.','4칸부터는 조금 더 빠르게 칩니다.'])
  +box('알아 둘 점',`<ul><li>당점과 숫자는 <b>당구왕 김빠따 한 사람의 강의</b>입니다. 3칸(무회전)은 곱하기 시스템과 거의 같은 자리가 나옵니다.</li><li>앱에서 굴려 보니 대개 <b>4분의 1칸 안</b>으로 맞았습니다. 구멍 30과 코너 출발은 반 칸까지 달랐습니다.</li><li>출발 1칸과 3칸의 구멍 30은 차이가 커서, 7칸의 구멍 10은 길이 없어 뺐습니다.</li></ul>`),
 note:'당점표는 한 사람의 강의에서 가져왔고, 앱의 물리 계산으로 배치마다 확인했습니다. '+NB,src:[['당구왕 김빠따','vHmQPr3o_YY','출발 1~3칸의 당점과 절반 계산'],['당구왕 김빠따','4ytpA1kLW4E','출발 4칸부터 코너까지의 당점']]})}
// ----- 단쿠션 기울기(회전) -----
{const Q=QS.turn,TX={11:'11시 1팁',10.5:'10시 반 2팁',9:'9시 3팁'},why=z=>z.s>=3?`기울기가 3칸 이상이면 모두 3칸입니다.`:`3에 모자란 ${3-z.s}칸의 절반을 더해 ${kan(z.f)}입니다.`,st=s=>s?s+'칸':'0칸';
make({k:'turn',id:'bq-turn',name:'단쿠션 구멍 넣어치기 · 회전 기울기',tag:'단쿠션 기울기',head:'단쿠션 넣어치기 <b>기울기</b>',sub:'점선이 기운 만큼 4쿠션이 달라집니다.',clk:10.5,tipT:'10시 반 2팁',tip:z=>TX[z.t||10.5],noTip:it=>it.kind==='tip',ts:[11,10.5,9],base:10.5,tn:TX,z0:[1,1],dragT:'세 공을 손으로 끌어 옮깁니다.',
 rails(q,on,nums,z,t,ask){const f=on.f==null?null:Q.far({...z,t}),T=[1,2,3,4,5];band(q,[0,5],bot,'rgba(155,231,255,.3)');if(nums)for(const v of T)if((on.s==null||Math.abs(v-on.s)>.6)&&(f==null||Math.abs(v-f)>.6))tag(q,bot(v),n1(v),DARK,'#fff');
  if(on.s!=null&&on.s!==f)tag(q,bot(on.s),n1(on.s),SKY,INK,true);if(f!=null)tag(q,bot(f),n1(f),GRN,INK,true)},
 aim(q,z,r){const e={x:W,y:r.o.y};q.line([bot(z.s),e],SKY,2,[7,6]);q.line([e,{x:W,y:H}],'rgba(255,255,255,.6)',1.5,[3,5]);ring(q,e)},
 say:(z,t,res)=>t==null||t===10.5?res(`4쿠션 ${kan(z.f)}`,`기울기 ${st(z.s)}이면 ${say('아래 장쿠션')} 코너에서 ${kan(z.f)}입니다.`):res(`4쿠션 ${kan(Q.far({...z,t}))}`,`${TX[t]}이면 기본보다 반 칸 ${t===9?'멀리':'코너 쪽으로'} 갑니다.`),
 Qz:({TS})=>({s:{val:z=>z.s,q:z=>({show:1,bare:1,o:sets(Q.S,z.s),lab:st,ans:z.s,ask:'점선의 기울기는 몇 칸?',why:`점선이 ${say('아래 장쿠션')}에 닿는 자리가 ${say('오른쪽 아래 코너')}에서 ${st(z.s)}입니다.`})},
  sum:{val:z=>z.f,q:z=>({show:1,on:'s',no:'r',o:near4(z.f,[3,3.5,4,4.5,5,2.5],.1),lab:kan,ans:z.f,ask:z.adv?'내 공의 4쿠션은 코너에서 몇 칸?':`기울기 ${st(z.s)}입니다. 4쿠션은 코너에서 몇 칸?`,why:why(z)})},
  need:{val:z=>z.s,can:z=>z.s<4,q:z=>({on:'f',o:[0,1,2,3],lab:st,ans:z.s,ask:`빨간 공(코너에서 ${kan(z.f)})에 보내는 기울기는?`,why:why(z)})},
  tip:{val:z=>z.t,can:z=>TS(z).length>1,q:(z,same)=>{const l=TS(z).filter(t=>t!==10.5),t=pick(l.filter(t=>!same.some(q=>q.t===t)))??pick(l);return{t,show:1,on:'s',o:[11,10.5,9],lab:v=>TX[v],ans:t,ask:`기본은 코너에서 ${kan(z.f)}입니다. 빨간 공(${kan(Q.far({...z,t}))})을 맞히는 당점은?`,why:`기본보다 반 칸 ${t===9?'멀리':'코너 쪽'}이라 ${TX[t]}입니다.`}}}}),
 basic:['s','s','sum','s','sum','need','tip','sum','need','tip'],adv:['sum','sum','sum','need','need','need','need','tip','tip','tip'],
 calc(z,t){const F=Q.far({...z,t});return{read:[`기울기 ${st(z.s)}`,`노란 공 옆 쿠션 날에서 수구를 지나는 점선을 그어, ${say('아래 장쿠션')}에 닿는 자리를 읽습니다. ${say('오른쪽 아래 코너')}에서 ${st(z.s)}입니다.`],calc:[z.s>=3?'4쿠션 3칸':FHU.eq(`4쿠션 ${kan(z.f)}`,'3칸',`+ (3 − ${z.s}) ÷ 2`),why(z)],thick:THICK,tip:[TX[t||10.5],t?`기본(10시 반 2팁)보다 회전이 ${t===9?'많아 반 칸 멀리':'적어 반 칸 코너 쪽으로'} 갑니다.`:'왼쪽 위로 2팁입니다. 내 공이 단쿠션을 맞고 왼쪽으로 휘어 나갑니다.'],first:['노란 공 바로 옆 쿠션 날',`큐를 흰 동그라미 자리에 맞춥니다. 내 공은 굵기가 있어 그보다 조금 앞에서 쿠션에 먼저 닿습니다.`],land:[`4쿠션 ${kan(F)}`,`단쿠션을 두 번, ${say('위 장쿠션')}을 한 번 맞고 ${say('아래 장쿠션')}으로 갑니다. ${say('오른쪽 아래 코너')}에서 ${kan(F)} 자리입니다.`]}},
 guide:()=>shape(`${say('오른쪽 단쿠션')}을 먼저 맞고 들어가`)+box('기울기 읽는 법',`<ol><li>노란 공 <b>바로 옆 쿠션 날</b>을 봅니다. 흰 동그라미 자리입니다.</li><li>거기서 수구를 지나는 점선을 ${say('아래 장쿠션')}까지 잇습니다.</li><li>닿은 자리가 코너에서 몇 칸인지가 ${b_(BLU,'기울기')}입니다.</li></ol>`)
  +box('기울기와 4쿠션',table(['기울기','0','1','2','3','4'],[['4쿠션','4칸 반','4칸','3칸 반','3칸','3칸']])+`<p style="margin:6px 0 0;font-size:13px">기울기 3이 기준입니다. 한 칸 줄 때마다 4쿠션이 반 칸씩 멀어집니다.</p>`)
  +tipBox('10시 반 2팁',['시계로 <b>10시 반</b>, 가운데에서 2팁입니다.','두께는 <b>절반</b>쯤입니다.','너무 약하면 네 번째 쿠션까지 못 가니 보통보다 조금 빠르게 칩니다.'])
  +box('당점을 바꿔 다른 자리로',`<ul><li><b>9시 3팁</b>: 반 칸 더 멀리 갑니다.</li><li><b>11시 1팁</b>: 반 칸 코너 쪽으로 갑니다. 기울기가 거의 없으면 쓰지 않습니다.</li></ul><p style="margin:6px 0 0;font-size:13px">「치기」 위의 단추로 바꿔 볼 수 있습니다.</p>`)
  +box('알아 둘 점',`<ul><li>앱에서 굴려 보니 노란 공이 단쿠션 한 칸 자리일 때 기본 당점은 <b>5분의 1칸 안</b>으로 맞았습니다.</li><li>11시 1팁은 강의보다 <b>조금 덜</b> 짧아졌습니다. 길은 강의의 숫자에 맞춰 그렸습니다.</li><li>노란 공이 두 칸 자리일 때는 강의 두 곳이 같은 말을 하는 기울기 1과 3만 넣었습니다.</li></ul>`),
 note:'숫자는 강의 두 곳 이상에서 같은 것을 확인했습니다. '+NB,src:[['방수좋아 당구TV','5fL4mgjA4R8','기울기에 따른 4쿠션과 당점으로 반 칸 옮기기'],['뽠주TV','-srL1HvnGu4','기울기 3이 30, 한 칸에 5씩'],['초이스 당구','ANczGHRv7fc','30, 35, 40으로 나누는 같은 방법']]})}
// ----- 2적구 위치별 당점(장쿠션 쪽) -----
{const Q=QS.clk,NM={3:'3시',2:'2시',1:'1시',0:'12시','-1':'11시'},st=s=>s===2?'1칸':'2칸',rk=v=>v===8?'반대편 코너':`${v}칸`,LN={4:'가운데',6:'6칸',8:'반대편 코너'};
make({k:'clk',long:1,still:1,id:'bq-clk',name:'구멍 넣어치기 당점 · 빨간 공 위치',tag:'넣어치기 당점',head:'넣어치기 <b>당점</b>',sub:'빨간 공의 위치가 당점을 정합니다.',clk:3,tipT:'3시 3팁',tip:z=>NM[z.f]+' 3팁',noTip:it=>it.kind!=='s',z0:[2,4],dragT:'수구와 빨간 공을 손으로 끌어 옮깁니다.',
 rails(q,on,nums,z,t,ask){band(q,[2,2.5],Q.ST,'rgba(155,231,255,.3)');band(q,[4,8],bot,'rgba(95,232,138,.3)');for(const s of Q.S)if(on.s===s)tag(q,Q.ST(s),st(s),SKY,INK,true);else if(nums)tag(q,Q.ST(s),st(s),DARK,SKY);
  for(const v of Q.V)if(on.k===v)tag(q,bot(v),ask?rk(v).replace('반대편 ',''):NM[Q.f(z.s,v)],GRN,INK,true);else if(nums&&!ask)tag(q,bot(v),NM[Q.f(z.s,v)],DARK,GRN)},
 aim(q,z,r){const e={x:r.o.x,y:0};q.line([Q.ST(z.s),e],SKY,2,[7,6]);ring(q,e)},say:(z,t,res)=>res(`${NM[z.f]} 3팁`,`출발 ${st(z.s)}, 빨간 공 ${rk(z.k)} 자리입니다.`),
 Qz:()=>({s:{val:z=>z.s,q:z=>({show:1,bare:1,o:[2,2.5,3],lab:s=>s===3?'3칸':st(s),ans:z.s,ask:'수구의 출발은 몇 칸?',why:`점선을 수구 뒤로 따라가면 ${say('왼쪽 단쿠션')} 아래 코너에서 ${st(z.s)}입니다.`})},
  tip:{val:z=>z.i,q:z=>({show:1,on:'sk',o:[3,2,1,0,-1],lab:v=>NM[v],ans:z.f,ask:z.adv?'이 빨간 공을 맞히는 당점은?':`출발 ${st(z.s)}, 빨간 공 ${rk(z.k)}입니다. 당점은?`,why:`출발 ${st(z.s)}에서 ${rk(z.k)} 자리는 ${NM[z.f]} 3팁입니다.`})},
  need:{val:z=>z.i,q:z=>({show:1,on:'s',no:'r',o:[4,6,8],lab:v=>LN[v],ans:z.k,ask:`출발 ${st(z.s)}에서 ${NM[z.f]} 3팁으로 치면 어디로?`,why:`출발 ${st(z.s)}에서 ${NM[z.f]} 3팁은 ${rk(z.k)} 자리입니다.`})}}),
 basic:['s','s','tip','tip','need','tip','need','tip','need','tip'],adv:['tip','tip','tip','tip','tip','tip','need','need','need','need'],
 calc:z=>({read:[`출발 ${st(z.s)}, 빨간 공 ${rk(z.k)}`,`${b_(BLU,'출발')}은 ${say('왼쪽 단쿠션')}에서 ${say('왼쪽 아래 코너')}부터 센 칸 수입니다.<br>${b_(GRI,'빨간 공')}은 ${say('아래 장쿠션')}에서 ${say('오른쪽 아래 코너')}부터 셉니다.`],calc:[`${NM[z.f]} 3팁`,`출발 ${st(z.s)}에서는 4칸 ${NM[Q.f(z.s,4)]}, 6칸 ${NM[Q.f(z.s,6)]}, 반대편 코너 ${NM[Q.f(z.s,8)]}입니다.`],thick:['두껍게, 늘 같게',half+'겨냥과 두께는 바꾸지 않습니다. 절반보다 조금 두껍게 맞힌다고 보고 당점만 바꿉니다.'],tip:[`${NM[z.f]} 3팁`,z.f>1?'옆으로 회전을 많이 주면 내 공이 많이 꺾여 코너 쪽으로 짧게 옵니다.':z.f<0?'반대쪽 회전을 아주 조금 줍니다. 가장 멀리 갑니다.':'위쪽을 쳐 회전을 줄이면 내 공이 덜 꺾여 멀리 갑니다.'],first:['노란 공 바로 옆 쿠션 날','큐를 흰 동그라미 자리에 맞춥니다.'],land:[`4쿠션 ${rk(z.k)}`,`${say('오른쪽 단쿠션')}을 맞고 ${say('아래 장쿠션')}의 빨간 공으로 갑니다.`]}),
 guide:()=>box('어떤 모양인가요',par(`노란 공이 ${say('위 장쿠션')} 3칸 앞에 공 하나 틈을 두고 있습니다. 겨냥과 두께는 그대로 두고, <b>빨간 공이 있는 자리에 따라 당점만</b> 바꿉니다.`))
  +box('빨간 공 위치마다 쓰는 당점',table(['빨간 공','출발 1칸','출발 2칸'],Q.V.map(v=>[v===4?'4칸(가운데)':v===8?'8칸(반대편 코너)':'6칸',NM[Q.f(2,v)],NM[Q.f(2.5,v)]]))+`<p style="margin:6px 0 0;font-size:13px">모두 3팁입니다. 빨간 공은 ${say('오른쪽 아래 코너')}에서 셉니다. 출발이 코너에서 한 칸 더 멀어지면 회전을 한 시간쯤 더 줄입니다.</p>`)
  +tipBox('3시 3팁',['그림은 가운데로 보내는 3시 3팁입니다.','두께는 <b>조금 두껍게</b>, 늘 같게 맞힙니다.','세기도 늘 같게 칩니다.'])
  +box('알아 둘 점',`<ul><li>이 표는 <b>강상구 프로 한 사람의 강의</b>입니다.</li><li>앱에서 굴려 보니 방향은 같지만 <b>옮겨 가는 폭은 더 작았습니다.</b> 3시는 거의 맞고, 12시는 반대편 코너까지 못 가고 5칸쯤에 떨어졌습니다. 양빵당구의 강의도 12시를 6칸쯤으로 봅니다. 그래서 반대편 코너로 보낼 때는 먼저 쳐 보고, 모자라면 당점을 11시 쪽으로 조금 더 옮기세요.</li><li>당구대에는 강의의 자리에 맞춰 길을 그렸습니다.</li></ul>`),
 note:'당점표는 한 사람의 강의에서 가져왔습니다. 마지막 쿠션에서 빨간 공으로 가는 길은 강의의 자리에 맞춰 그렸고, 앱의 물리 계산보다 멀리 갑니다.',src:[['빌리존, 강상구 프로','jf4lXqH2JmM','2분 9초부터 출발 1칸, 9분 10초부터 출발 2칸'],['양빵당구','-eohd5DllF0','9분 22초부터. 당점을 올리면 멀리 가는 폭']]})}
// 메뉴 차례: 구멍 넣어치기 장쿠션, 단쿠션, 걸어치기(2027-01-02 사용자)
const hk=SYSTEMS.filter(x=>x.group==='걸어치기');for(const x of hk)SYSTEMS.splice(SYSTEMS.indexOf(x),1);SYSTEMS.push(...hk);
})();
