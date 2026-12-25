// ===== 실패 원인 보기 (v2.00, 12-25 사용자 요청: 실전 게임에서 내가 정한 두께·당점·속도로 쳐서 실패하면 원인을 찾아 해법을 제시) =====
// 게임의 샷은 고른 값 그대로 나가므로 실패의 원인은 언제나 고른 값이다. 그래서 짐작하지 않고 같은 배치를 엔진으로 다시 쳐 본다.
//  ① 있었던 일: full()의 충돌 기록에서 쿠션 수, 두 번째 공과의 거리, 키스를 읽는다.
//  ② 원인: 두께·당점·세기 가운데 하나만 바꿔 득점하는 값을 모두 찾고, 사람이 내는 오차(ERR)로 나눈 거리가 가장 가까운 것을 원인으로 본다.
//  ③ 해법: 그 고친 값들과, 두 공을 모두 넓게 훑어 찾은 성공률 높은 길. 성공률은 자유 해법과 같은 방법(succRate)과 같은 오차로 잰다.
window.WHY=(()=>{
const css=`
#why{position:fixed;inset:0;z-index:50;box-sizing:border-box;padding:0 0 var(--pb,0px);background:#14171a;color:#f5f6f3;font:500 15px/1.5 "Noto Sans KR",system-ui,sans-serif;display:flex;flex-direction:column;word-break:keep-all;overflow-wrap:anywhere}#why *{box-sizing:border-box}
#why button{font:inherit;color:#f5f6f3;background:#262c32;border:0;border-radius:10px;cursor:pointer;touch-action:manipulation}#why button:focus-visible{outline:3px solid #ffd84d;outline-offset:1px}
#why .hd{flex:none;display:flex;align-items:center;justify-content:space-between;padding:6px 8px 6px 14px;font-size:17px;font-weight:800}#why .hd button{width:48px;height:40px;font-size:18px}
#why .bd{flex:1 1 0;min-height:0;overflow:auto;overscroll-behavior:contain;padding:0 12px 10px;display:grid;grid-template:"c s" auto "l l" 1fr / auto minmax(0,1fr);gap:10px 12px;align-items:start}
#why.wide .bd{grid-template:"c s" auto "c l" 1fr / auto minmax(0,1fr)}#why .pic{grid-area:c}#why.wide .pic{position:sticky;top:0}#why canvas{display:block}
#why .lg{display:flex;flex-wrap:wrap;gap:0 12px;font-size:12px;margin-top:4px}#why .lg i{display:inline-block;width:20px;border-top:2px dashed #fff;vertical-align:middle;margin-right:5px}#why .lg .f i{border-top:3px solid #ffe066}
#why .cs{grid-area:s}#why .cs h3{margin:0 0 6px;font-size:20px;line-height:1.3;font-weight:800;color:#ffd84d}#why p{margin:0 0 6px}#why .ls{grid-area:l;display:grid;gap:7px}#why .ls h4{margin:0;font-size:15px}
#why .cd{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 10px;align-items:center;text-align:left;padding:8px 12px;border:2px solid transparent;width:100%}#why .cd[aria-checked=true]{border-color:#ffe066;background:#343b42}
#why .cd b{font-size:16px;line-height:1.35}#why .cd span{grid-column:1;font-size:14px;line-height:1.4;color:#d5dbe0}#why .cd em{grid-area:1/2/3/3;font-style:normal;text-align:right;font-size:12px;line-height:1.3}#why .cd em strong{display:block;font-size:19px;color:#ffd84d}
/* 가로로 든 휴대폰처럼 낮은 화면: 제목 줄을 없애 그 높이를 내용에 쓴다 */#why.low .hd{position:absolute;right:0;top:0;z-index:2;padding:6px}#why.low .hd span{display:none}#why.low .bd{padding-top:8px}#why.low .cs{padding-right:52px}#why.low .cs h3{font-size:18px}#why.low p{font-size:14px;line-height:1.4;margin-bottom:3px}#why.low .ft{padding:5px 12px 6px}#why.low .ft button{min-height:40px}
#why .nt{font-size:12.5px;line-height:1.45;color:#b4bcc3}
#why .ft{flex:none;display:flex;gap:8px;padding:8px 12px 10px;border-top:1px solid #343b42}#why .ft button{flex:1 1 0;min-height:48px;padding:4px 8px;font-weight:700;line-height:1.25}#why .ft .go{flex:1.5 1 0;background:#cf2e26;font-size:17px;font-weight:800}#why .ft button:disabled{opacity:.45}
`;
const K=()=>GAME.k,PT=W/8,DEG=Math.PI/180;
let el=null,job=0,memo=null,pick=0;
// ----- 계산 -----
const others=q=>['w','y','r'].filter(k=>k!==q);
function angOf(s,ob,n){const c=s.balls[s.cue],o=s.balls[ob],dx=o.x-c.x,dy=o.y-c.y;return Math.atan2(dy,dx)+Math.asin(Math.max(-1,Math.min(1,n/16*2*R/Math.hypot(dx,dy))))}
const run=(s,v,quick)=>full(s.balls,s.cue,v.ang,K().pwV(v.pw),v.sd,3-v.vn,s.A,quick);
const thin=(s,v,keep)=>fast(s.balls[s.cue],v.ang,K().pwV(v.pw),v.sd,3-v.vn,s.obs,s.A,!!keep,false);
function mine(s){const c=s.balls[s.cue],dx=Math.cos(s.ang),dy=Math.sin(s.ang);let g=null;
 for(const k of others(s.cue)){const o=s.balls[k],ox=o.x-c.x,oy=o.y-c.y,t=ox*dx+oy*dy,pd=ox*dy-oy*dx;if(t<=0||Math.abs(pd)>=2*R)continue;const u=t-Math.sqrt(4*R*R-pd*pd);if(!g||u<g.u)g={u,ob:k,cut:pd/(2*R)}}
 const v={ang:s.ang,sd:s.sd,vn:s.vn,pw:s.pw};return g?{...v,ob:g.ob,cut:g.cut,n:Math.max(-15,Math.min(15,Math.round(g.cut*16)))}:v}
// 수구가 지나간 길: 쿠션과 공에 닿은 자리를 끼워 넣어 모서리가 잘리지 않게 한다
function trace(r,end=1e9){const p=[],e=r.ev.filter(x=>x.i===0);let j=0;r.frames.forEach((f,i)=>{for(;j<e.length&&e[j].f<=i;j++)if(e[j].f<=end)p.push(e[j].p);if(i<=end)p.push(f[0])});return p}
const cushions=(r,end=1e9)=>r.ev.filter(e=>e.k==='c'&&e.i===0&&e.f<=end);
const secondHit=r=>r.first<0?null:r.ev.find(e=>e.k==='b'&&e.i===0&&e.j===3-r.first)||null;
function facts(s){const r=run(s,s.me),hit=r.ev.find(e=>e.k==='b'&&e.i===0),h2=secondHit(r),cu=cushions(r),o={r,cu,h2,first:r.first<0?null:r.ids[r.first],second:r.first<0?null:r.ids[3-r.first]};
 // 첫 공이 두 번째 공을 먼저 밀어냈는지, 수구가 첫 공과 다시 부딪혔는지
 const t2=h2?h2.f:1e9;o.pushed=r.ev.some(e=>e.k==='b'&&e.i===1&&e.f<=t2);o.again=r.ev.filter(e=>e.k==='b'&&e.i===0&&e.j===r.first&&e.f<=t2).some(e=>e.f>hit.f+3);
 if(!h2&&r.first>0&&cu.length>=3){const j=3-r.first,f0=Math.max(cu[2].f,hit.f);let best={d:1e9,f:f0};
  for(let f=f0;f<r.frames.length-1;f++){const a=r.frames[f],b=r.frames[f+1],x=a[0][0]-a[j][0],y=a[0][1]-a[j][1],ux=b[0][0]-b[j][0]-x,uy=b[0][1]-b[j][1]-y,L=ux*ux+uy*uy,t=L?Math.max(0,Math.min(1,-(x*ux+y*uy)/L)):0,d=Math.hypot(x+ux*t,y+uy*t);if(d<best.d-.01)best={d,f}}
  o.gap=Math.max(0,best.d-2*R);o.near=best.f;const e=r.frames[best.f+1]||r.frames[best.f],z=r.frames[r.frames.length-1];o.stopped=Math.hypot(e[0][0]-z[0][0],e[0][1]-z[0][1])<R}
 return o}
// 고른 값에서 얼마나 멀리 바꿔야 하는지: 사람이 내는 오차의 몇 배인가
const far=(a,b)=>Math.hypot(Math.abs(Math.atan2(Math.sin(a.ang-b.ang),Math.cos(a.ang-b.ang)))/DEG/ERR.ang,Math.hypot(a.sd-b.sd,a.vn-b.vn)/ERR.tip,Math.log(K().pwV(a.pw)/K().pwV(b.pw))/ERR.spd);
function rate(s,v,n){let a=(Math.round(v.ang*1e4)+v.pw*977+Math.round(v.sd*100)*31+Math.round(v.vn*100)*7)>>>0||1;const rnd=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296},gs=()=>Math.sqrt(-2*Math.log(rnd()+1e-12))*Math.cos(2*Math.PI*rnd());let ok=0;
 for(let i=0;i<n;i++){let sd=v.sd+gs()*ERR.tip,vn=v.vn+gs()*ERR.tip;const m=Math.hypot(sd,vn);if(m>3){sd*=3/m;vn*=3/m}if(full(s.balls,s.cue,v.ang+gs()*ERR.ang*DEG,K().pwV(v.pw)*(1+gs()*ERR.spd),sd,3-vn,s.A,true).ok)ok++}return Math.round(ok/n*100)}
const tips=step=>{const o=[{sd:0,vn:0}];for(let t=step;t<=3;t+=step)for(let c=0;c<12;c+=step){const a=c*Math.PI/6;o.push({sd:Math.round(t*Math.sin(a)*100)/100,vn:Math.round(t*Math.cos(a)*100)/100})}return o};
const same=(s,v,f)=>f&&(!v.ob||s.obs[f.first].id===v.ob&&!f.info.cushBefore);
// 휴대폰이 멈추지 않게 30ms씩 나눠 계산한다
async function each(id,list,fn,say){let t=performance.now();for(let i=0;i<list.length;i++){fn(list[i],i);if(performance.now()-t>30){if(say)say((i+1)/list.length);await new Promise(r=>setTimeout(r));if(id!==job)throw 0;t=performance.now()}}}
// 득점하는 후보 가운데 가깝고, 둘레 값도 득점해 여유가 있는 것부터 확인해서 하나를 고른다
async function best(id,s,list,near){const ok=[];await each(id,list,v=>{if(same(s,v,thin(s,v)))ok.push(v)});
 for(const v of ok){v.far=far(v,s.me);v.room=ok.filter(o=>o!==v&&near(o,v)).length/Math.max(1,list.filter(o=>o!==v&&near(o,v)).length)}
 ok.sort((a,b)=>a.far-3*a.room-b.far+3*b.room);const top=[];await each(id,ok.slice(0,24),v=>{if(top.length<5&&run(s,v,true).ok)top.push(v)});
 await each(id,top,v=>v.pr=rate(s,v,16));top.sort((a,b)=>b.pr-4*b.far-a.pr+4*a.far);const v=top[0];if(!v)return null;await each(id,[v],v=>v.pr=rate(s,v,MCN));return v.pr>=4?v:null}
async function analyse(id,s,say){
 const m=s.me=mine(s);s.obs=others(s.cue).map(k=>({id:k,...s.balls[k]}));const F=facts(s),out={s,F,fix:[],no:[]};
 out.kiss=(F.again||F.pushed)&&!!thin(s,m);say(out,.02);
 const base={ob:m.ob,n:m.n,ang:m.ang,sd:m.sd,vn:m.vn,pw:m.pw},add=(k,v)=>{if(v)out.fix.push({k,v});else out.no.push(k)};
 // ② 하나씩만 바꾸기
 const th=m.ob?[...Array(31)].map((_,i)=>({...base,n:i-15,ang:angOf(s,m.ob,i-15)})):[...Array(101)].map((_,i)=>({...base,ang:m.ang+(i-50)*.2*DEG})).filter((_,i)=>i!==50);
 add('th',await best(id,s,th,m.ob?(a,b)=>Math.abs(a.n-b.n)<3:(a,b)=>Math.abs(a.ang-b.ang)<.5*DEG));say(out,.12);
 add('tp',await best(id,s,tips(.5).map(t=>({...base,...t})),(a,b)=>Math.hypot(a.sd-b.sd,a.vn-b.vn)<.8));say(out,.24);
 add('pw',await best(id,s,[...Array(10)].map((_,i)=>({...base,pw:i+1})).filter(v=>v.pw!==m.pw),(a,b)=>Math.abs(a.pw-b.pw)<2));say(out,.32);
 {const mx=Math.max(0,...out.fix.map(f=>f.v.pr));out.fix.sort((a,b)=>(b.v.pr>=mx*.6)-(a.v.pr>=mx*.6)||a.v.far-b.v.far)}
 // 하나만 고쳐서는 안 되거나 아주 아슬아슬하면 두 가지를 함께 바꿔 본다
 const top1=Math.max(0,...out.fix.map(f=>f.v.pr));
 if(top1<15){const T=tips(1),P=[2,3,4,5,6,7,8,9].filter(x=>x!==m.pw),two=tips(.5).flatMap(t=>P.map(pw=>({...base,...t,pw})));if(m.ob)for(const v of th){for(const t of T)two.push({...v,...t});for(const pw of P)two.push({...v,pw})}
  const v=await best(id,s,two,(a,b)=>far(a,b)<4);if(v&&v.pr>=top1+8)out.fix.push({k:'mix',v})}
 // 쿠션이 모자랐다면 세기만 올려서 3쿠션이 되는지
 if(F.first&&!F.h2&&F.cu.length<3){const c=s.balls[s.cue];for(let pw=m.pw+1;pw<=10&&!out.reach;pw++){const f=fast(c,m.ang,K().pwV(pw),m.sd,3-m.vn,s.obs,s.A,false,true);if(f.ok||f.cush>=3)out.reach=pw}}
 say(out,.36);
 // ③ 넓게 훑기: 두 공, 두께 31가지, 당점 37가지, 세기 2~8
 const sets=[],hits=[],T=tips(1);for(const ob of others(s.cue))for(const t of T)for(let pw=2;pw<=8;pw++)sets.push({ob,...t,pw});
 await each(id,sets,q=>{let g=[];for(let n=-15;n<=16;n++){const v=n<16&&{...q,n,ang:angOf(s,q.ob,n)},f=v&&thin(s,v);if(same(s,v,f)){v.f=f;g.push(v);continue}if(g.length){for(const x of g){x.w=(g[g.length-1].ang-g[0].ang)/DEG;hits.push(x)}hits[hits.length-g.length+(g.length>>1)].mid=1;g=[]}}},p=>say(out,.36+p*.4));
 say(out,.78);
 const seen=new Set(),tried={},c=[];hits.forEach(v=>{v.f2=v.w*(Math.abs(v.sd)>2.9||Math.abs(v.vn)>2.9?.85:1)*(v.pw>7?.85:1)*(Math.abs(v.n)>14?.6:1)*(v.f.vHit<250?.5:1)});
 for(const v of hits.filter(v=>v.mid).sort((a,b)=>b.f2-a.f2)){const k=v.ob+shotName(v.f,s.obs)+v.f.rails.slice(0,3).join('');if(seen.has(k))continue;if((tried[k]=(tried[k]||0)+1)>4){seen.add(k);continue}if(!run(s,v,true).ok)continue;seen.add(k);c.push(v);if(c.length>=8)break}
 await each(id,c,v=>v.pr=rate(s,v,16),p=>say(out,.8+p*.15));c.sort((a,b)=>b.pr-a.pr);const c2=c.slice(0,3);await each(id,c2,v=>v.pr=rate(s,v,MCN));c2.sort((a,b)=>b.pr-a.pr);
 const e=c2[0],mx=Math.max(0,...out.fix.map(f=>f.v.pr));if(e&&e.pr>=4&&e.pr>=mx+8)out.fix.push({k:'easy',v:e,name:shotName(e.f,s.obs)});
 for(const f of out.fix){const r=run(s,f.v),h=secondHit(r);f.path=trace(r,h?h.f:1e9);f.cu=cushions(r,h?h.f:1e9);f.hit=r.ev.find(e=>e.k==='b'&&e.i===0)}
 out.done=true;return out}
// ----- 말 -----
const thN=n=>n===0?'정면':`${n<0?'왼쪽':'오른쪽'} ${K().thName(16-Math.abs(n))}`,tpN=v=>clockTip(v.sd,v.vn).replace(' 방향','');
const NMK={th:'두께',tp:'당점',pw:'세기'};
const dA=(a,b)=>Math.round(Math.atan2(Math.sin(b-a),Math.cos(b-a))/DEG*10)/10;
function change(o,f){const m=o.s.me,v=f.v,p=[];
 if(f.k==='easy')return`${NM[v.ob]} ${thN(v.n)} · ${tpN(v)} · 세기 ${v.pw}`;
 if(v.ob?v.n!==m.n||f.k==='th':f.k==='th')p.push(v.ob?(v.n===m.n?`${thN(v.n)} 그대로, 겨냥만 ${Math.abs(dA(m.ang,v.ang))}° ${dA(m.ang,v.ang)>0?'시계 방향':'시계 반대 방향'}`:`두께 ${thN(m.n)} → ${thN(v.n)}`):`겨냥을 ${Math.abs(dA(m.ang,v.ang))}° ${dA(m.ang,v.ang)>0?'시계 방향':'시계 반대 방향'}으로`);
 if(tpN(v)!==tpN(m))p.push(`당점 ${tpN(m)} → ${tpN(v)}`);if(v.pw!==m.pw)p.push(`세기 ${m.pw} → ${v.pw}`);return p.join(', ')}
const how=x=>x<=1?'아주 조금 ':x<=3?'조금 ':x<=7?'':'많이 ';
function headline(o){const{F,s}=o,m=s.me,f=o.fix.find(x=>x.k!=='easy');
 if(o.kiss)return F.again?`키스가 났습니다`:`${NM[F.first]}이 ${NM[F.second]}을 먼저 밀어냈습니다`;
 if(!f)return o.done?'이 길로는 득점하기 어려운 배치였습니다':'원인을 찾는 중입니다';const v=f.v;
 if(f.k==='mix'){const a=[f.v.ang!==m.ang&&'두께',(f.v.sd!==m.sd||f.v.vn!==m.vn)&&'당점',f.v.pw!==m.pw&&'세기'].filter(Boolean);return a.length>1?`${a[0]==='세기'?'세기와':a[0]==='두께'?'두께와':'당점과'} ${a[1]}${a[1]==='세기'?'가':'이'} 함께 안 맞았습니다`:'겨냥이 조금 벗어났습니다'}
 if(f.k==='pw')return v.pw>m.pw?`힘이 ${how((v.pw-m.pw)*2-1)}모자랐습니다`:`힘이 ${how((m.pw-v.pw)*2-1)}셌습니다`;
 if(f.k==='th'){if(!m.ob)return`겨냥이 ${Math.abs(dA(m.ang,v.ang))}° 벗어났습니다`;if(v.n===m.n)return'겨냥이 아주 조금 벗어났습니다';if(v.n*m.n<0)return`${NM[m.ob]}의 반대쪽을 맞히면 득점하는 배치였습니다`;const d=Math.abs(v.n)-Math.abs(m.n);return`두께가 ${how(Math.abs(d))}${d<0?'얇았습니다':'두꺼웠습니다'}`}
 const a=Math.abs(m.sd),b=Math.abs(v.sd),q=how(Math.hypot(v.sd-m.sd,v.vn-m.vn)*3);if(m.sd*v.sd<0&&a>=.5&&b>=.5)return'옆 회전 방향이 반대였습니다';
 return Math.abs(v.sd-m.sd)>=Math.abs(v.vn-m.vn)?`옆 회전이 ${q}${b>a?'모자랐습니다':'많았습니다'}`:`당점이 ${q}${v.vn>m.vn?'낮았습니다':'높았습니다'}`}
function story(o){const{F}=o,n=F.cu.length,cm=Math.max(1,Math.round((F.gap||0)/10)),L=[];
 if(!F.first)L.push(n?`수구가 쿠션을 ${n}번 맞았지만 공을 하나도 맞히지 못했습니다.`:'수구가 공을 하나도 맞히지 못했습니다.');
 else if(F.h2){const c=F.r.cush2;L.push(`${NM[F.first]}을 맞힌 뒤 ${NM[F.second]}까지 맞혔지만, 그때까지 쿠션이 ${c?c+'번뿐이라':'한 번도 없어'} 득점이 아닙니다.`)}
 else if(n<3)L.push(`${NM[F.first]}을 맞혔지만 쿠션을 ${n?n+'번만 맞고':'맞히지 못하고'} 멈췄습니다.`);
 else L.push(F.stopped?`쿠션 ${n}번을 맞고 ${NM[F.second]}에 약 ${cm}cm 못 미쳐 멈췄습니다.`:`쿠션 3번은 채웠지만 ${NM[F.second]}에서 약 ${cm}cm 떨어져 지나갔습니다.`);
 if(F.first&&!F.h2&&n<3&&o.done&&!o.kiss)L.push(o.reach?`같은 두께와 당점이면 세기를 ${o.reach}까지 올려야 쿠션 3번을 채웁니다.`:'이 두께와 당점으로는 세기를 끝까지 올려도 쿠션 3번을 채우지 못합니다.');
 if(o.kiss)L.push(F.again?`수구가 ${NM[F.first]}과 다시 부딪혀 길이 바뀌었습니다. 부딪히지 않았다면 득점하는 길이었습니다.`:`${NM[F.second]}이 제자리에 있었다면 득점하는 길이었습니다.`);
 const f=o.fix.find(x=>x.k!=='easy');if(f&&f.cu&&!F.h2&&n>=3&&f.cu.length>=3&&!o.kiss&&[0,1,2].every(i=>F.cu[i].r===f.cu[i].r)){const a=F.cu[2],b=f.cu[2],d=Math.abs(a.r%2?a.p[1]-b.p[1]:a.p[0]-b.p[0])/PT;if(d>=.1)L.push(`세 번째 쿠션 자리가 고친 길보다 ${d.toFixed(1)}포인트 어긋났습니다.`)}
 return L}
// ----- 화면 -----
function draw(){const c=el&&el.querySelector('canvas'),o=memo;if(!c||!o||!o.s.me)return;const wide=el.clientWidth>el.clientHeight*1.05,bd=el.querySelector('.bd');el.classList.toggle('wide',wide);el.classList.toggle('low',wide&&el.clientHeight<420);{const z=String(Math.min(1,1.15/U2.textZoom()));for(const q of['.cs','.ls'])el.querySelector(q).style.zoom=z}
 const rot=!!geo.rot,flip=!!geo.flip,ratio=(W+2*TBL.RIM)/(H+2*TBL.RIM),AW=el.clientWidth-24,AH=bd.clientHeight-34;let aw,ah;
 if(rot){aw=Math.min(AW*(wide?.4:.44),220);ah=Math.min(wide?AH:AH*.62,aw*ratio);aw=ah/ratio}else{aw=Math.min(AW*(wide?.5:1),Math.max(120,(wide?AH:AH*.45)*ratio));ah=aw/ratio}bd.style.gridTemplate=!wide&&!rot?'"c" auto "s" auto "l" 1fr / minmax(0,1fr)':'';
 const dpr=devicePixelRatio||1,w=rot?ah:aw,h=rot?aw:ah,k=w/(W+2*TBL.RIM),fr=TBL.RIM*k,g=c.getContext('2d');c.width=Math.round(aw*dpr);c.height=Math.round(ah*dpr);c.style.width=aw+'px';c.style.height=ah+'px';el.querySelector('.lg').style.maxWidth=aw+'px';
 g.setTransform(dpr,0,0,dpr,0,0);if(rot){g.translate(aw,0);g.rotate(Math.PI/2)}if(flip){g.translate(w,h);g.rotate(Math.PI)}TBL.base(g,{w,h,fr,dpr,rot,flip});
 const X=x=>fr+x*k,Y=y=>fr+y*k,line=(p,col,lw,dash)=>{g.strokeStyle=col;g.lineWidth=lw;g.lineJoin='round';g.setLineDash(dash||[]);g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke();g.setLineDash([])};
 const F=o.F,stop=F.h2?F.h2.f:F.near!=null?F.near+4:1e9;line(trace(F.r,stop),'rgba(255,255,255,.95)',1.4,[4,3]);
 const f=o.fix[pick];if(f&&f.path){line(f.path,'#ffe066',2.2);g.fillStyle='#ffe066';for(const e of f.cu.slice(0,3)){g.beginPath();g.arc(X(e.p[0]),Y(e.p[1]),3,0,7);g.fill()}}
 for(const id of['y','r','w']){const b=o.s.balls[id];drawBall(g,X(b.x),Y(b.y),Math.max(4.5,R*k),COL[id])}
 c.setAttribute('aria-label',`흰 점선은 내가 친 길${f?', 노란 선은 고른 해법의 길':''}`)}
const TT={th:'두께만 고치기',tp:'당점만 고치기',pw:'세기만 고치기',mix:'함께 고치기',easy:'더 쉬운 길'};
function paint(o,p){if(!el)return;memo=o;const cs=el.querySelector('.cs'),ls=el.querySelector('.ls'),F=o.F,on=o.done&&o.fix.length;
 cs.innerHTML=`<h3>${o.done||o.kiss?headline(o):'원인을 찾는 중입니다'}</h3>`+story(o).map(t=>`<p>${t}</p>`).join('');
 el.querySelector('.f').hidden=!on;
 if(!o.done)ls.innerHTML=`<p role="status">같은 배치를 두께·당점·세기를 바꿔 가며 다시 쳐 보고 있습니다. ${Math.round(p*100)}%</p>`;
 else{const no=o.no.map(k=>k==='th'&&!o.s.me.ob?'겨냥':NMK[k]);
  ls.innerHTML=(on?`<h4 id="whyH">해법 고르기</h4><div role="radiogroup" aria-labelledby="whyH" style="display:grid;gap:7px">${o.fix.map((f,i)=>`<button class="cd" role="radio" data-i="${i}" aria-checked="${i===pick}"><b>${f.k==='th'&&!f.v.ob?'겨냥만 고치기':TT[f.k]}${f.name?`: ${f.name}`:''}</b><span>${change(o,f)}</span><em>성공률<strong>${f.v.pr}%</strong>${prLv(f.v.pr)}</em></button>`).join('')}</div>`:'<p>가까운 값에서는 득점하는 길을 찾지 못했습니다. 아래 「다른 해법 찾기」는 빈쿠션까지 넓게 찾습니다.</p>')
   +`<p class="nt">${no.length&&no.length<3?`${no.join('나 ').replace('당점나','당점이나')}만 바꿔서는 득점하기 어려웠습니다. `:''}성공률은 두께·당점·세기가 조금씩 어긋날 때 득점하는 비율입니다. 앱의 물리 계산이라 실제 당구대와 다를 수 있습니다.</p>`}
 el.querySelector('.go').disabled=!on;draw()}
function close(){if(!el)return;job++;ro.disconnect();removeEventListener('keydown',key);el.remove();el=null;GAME.u.seen();render()}
const key=e=>{if(e.key==='Escape')close()};let ro=null;
function open(){const s=GAME.u.miss();if(el||!s)return;
 if(!document.getElementById('whycss')){const c=document.createElement('style');c.id='whycss';c.textContent=css;document.head.append(c)}
 el=document.createElement('div');el.id='why';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','실패 원인과 해법');
 el.innerHTML=`<div class="hd"><span>실패 원인과 해법</span><button class="x" aria-label="닫기">✕</button></div><div class="bd"><div class="pic"><canvas role="img"></canvas><div class="lg"><span><i></i>내가 친 길</span><span class="f" hidden><i></i>고른 해법</span></div></div><div class="cs" aria-live="polite"></div><div class="ls"></div></div><div class="ft"><button class="ot">다른 해법 찾기</button><button class="go" disabled>이 값으로 다시 치기</button></div>`;
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i!=null){pick=+b.dataset.i;el.querySelectorAll('.cd').forEach((c,i)=>c.setAttribute('aria-checked',i===pick));draw()}
  else if(b.classList.contains('x'))close();else if(b.classList.contains('go')){const v=memo.fix[pick].v;close();GAME.u.retry(v)}else if(b.classList.contains('ot')){close();GAME.u.hint(s.balls,s.cue)}});
 document.querySelector('.app').append(el);addEventListener('keydown',key);ro=new ResizeObserver(()=>draw());ro.observe(el);el.querySelector('.x').focus({preventScroll:true});
 if(memo&&memo.done&&memo.s.key===s.key){paint(memo,1);return}
 memo=null;pick=0;const id=++job;setTimeout(()=>analyse(id,s,(o,p)=>{if(id===job)paint(o,p)}).then(o=>{if(id===job)paint(o,1)}).catch(e=>{if(e!==0)throw e}),30)}
return{open,close,analyse(s){return analyse(++job,s,()=>{})},headline,story,change,get on(){return!!el}}})();
