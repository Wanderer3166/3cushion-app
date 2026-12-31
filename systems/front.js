// ===== 앞돌리기 볼 시스템 (단쿠션 → 장쿠션 → 3쿠션, 공을 먼저 맞힘) =====
// 2026-12-28 추가. 화면 틀은 dh.js의 LINEKIT을 함께 쓴다.
// 규칙: 1적구 위치값 + 도착값 + 기울기 = 두께(8등분) + 회전(팁)
//  자리: 수구는 왼쪽, 1적구(노란 공)는 오른쪽. 수구가 1적구의 위쪽 면을 맞고 오른쪽 단쿠션 → 위 장쿠션 → 왼쪽 단쿠션(길게) 또는 아래 장쿠션(짧게)
//  1적구 위치값 v: 하프 라인으로 읽는다. 1쿠션 10이면 0.5, 20이면 1, 30이면 1.5
//  도착값 T: 왼쪽 위 코너가 0, 왼쪽 단쿠션 한 칸에 1, 왼쪽 아래 코너가 4, 이어서 아래 장쿠션 한 칸에 1
//  기울기 s: 수구 중심과 1적구의 맞는 쪽 끝을 이은 선이 당구대 길이만큼 가는 동안 옮겨 간 칸. 엇각이면 +, 빗각이면 −
// 근거(레슨 영상의 말과 화면을 직접 확인, 2026-12-28)
//  양빵당구 SN5YW-URNwc·vovFsPN9QYk, 방수좋아 3ISFy3tBtlg: 식, 위치값 라인, 도착값 0~7, 기울기가 모두 같음
//  당구달인TV XgmJbTmQvaY: 짧게 치는 자리와 기울기가 같음(두 값을 합쳐 읽음). 1팁마다 시계에서 45분
//  도착 8·9는 강의마다 자리가 달라(양빵당구는 반 칸씩) 넣지 않음
const FTR=(()=>({
 sum:(v,T,s)=>v+T+s,
 tip:(sum,th)=>sum-th,               // 두께 th/8로 칠 때 필요한 팁
 best:sum=>Math.min(4,Math.floor(sum)), // 합 4까지는 두께로, 넘는 만큼은 회전으로
 clock:t=>12-.75*t                   // t팁의 시각(이 그림의 방향). 반대쪽은 12시에서 거울처럼
}))();
if(typeof module!=='undefined')module.exports=FTR;
if(typeof registerSystem==='function')(()=>{
const{screen,ops,near,pick,shuf,clamp,tipBox}=LINEKIT,{TIP}=FHU,say=FHU.say,POW=SPEEDS[2];
const YEL='#ffd84d',PNK='#ff9d94',PUR='#e3b8ff',GRN='#5fe08a',SKY='#9be7ff',DARK='rgba(12,16,24,.86)',INK='#15171a',NOSE=R+1.5,LEN=W+2*DF;
const n1=v=>String(Math.round(v*10)/10),sg=s=>s>0?'+'+n1(s):s<0?'−'+n1(-s):'0',tn=t=>t===0?'무회전':t===.5?'반 팁':t%1?Math.floor(t)+'팁 반':t+'팁';
const mix2=(th,t)=>`두께 ${th}/8, ${tn(t)}`,calc=z=>FHU.eq(n1(sumOf(z)),`1적구 ${n1(z.v)}`,`+ 도착 ${z.T}`,`${z.s<0?'−':'+'} 기울기 ${n1(Math.abs(z.s))}`),sumOf=z=>FTR.sum(z.v,z.T,z.s);
const V=[.5,1,1.5],TH=[1,2,3,4];
// ----- 자리 -----
const halfL=v=>[v<=1?{x:-DF,y:4*v*D}:{x:(4*v-4)*2*D,y:H+DF},{x:W+DF,y:2*v*D}]; // 위치값 v의 하프 라인
const lineY=(v,x)=>{const[a,b]=halfL(v);return a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x)};
const obAt=v=>{const x=W-(v===.5?.6:1.35)*D; // 0.5는 쿠션에 더 가까워야 단쿠션을 먼저 맞는다
 return{x,y:lineY(v,x)}};
const upOf=s=>{const n=Math.hypot(LEN,s*D);return[s*D/n,-LEN/n]}; // 기울기 선에서 1적구를 맞히는 쪽
const edge=z=>{const o=obAt(z.v),u=upOf(z.s);return{x:o.x+u[0]*R,y:o.y+u[1]*R}};
const slopeY=(z,x)=>{const e=edge(z);return e.y+(x-e.x)*z.s*D/LEN};
const thirdAt=T=>T<=4?[R,clamp(T*D,R,H-R)]:[(T-4)*D,H-R],redAt=T=>{const n=thirdAt(T);return T<=4?{x:n[0]+85,y:n[1]+85}:{x:n[0]-85,y:n[1]-85}};
const far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const cueAt=z=>{const e=edge(z),r=redAt(z.T);for(let k=3;k>=.9;k-=.1){const x=e.x-k*D,b={x,y:slopeY(z,x)};if(b.y>R+25&&b.y<H-R-25&&far(b,r)>4*R)return b}return null};
// 두께 th/8로 맞을 때 수구가 서는 자리와 겨냥각
const hitAt=(z,th)=>{const o=obAt(z.v),b=cueAt(z);if(!b)return null;const d=far(o,b),c=2*R*(1-th/8),a=Math.atan2(o.y-b.y,o.x-b.x)-Math.asin(c/d),k=Math.sqrt(d*d-c*c)-Math.sqrt(4*R*R-c*c);return{b,o,a,g:{x:b.x+Math.cos(a)*k,y:b.y+Math.sin(a)*k}}};
// 2쿠션까지는 엔진, 도착은 강의의 자리. 1적구를 맞고 단쿠션 → 위 장쿠션 순서가 아니면 null
const memo=new Map();
function track(z,th){const key=[z.v,z.T,z.s,th].join();if(memo.has(key))return memo.get(key);let out=null;const t=FTR.tip(sumOf(z),th),h=t>=0&&t<=3?hitAt(z,th):null;
 if(h){const c=TIP(FTR.clock(t)),r=fast(h.b,h.a,POW,c[0],3-c[1],[h.o],130,true,true);
  if(r&&r.path&&r.first===0&&r.info.cushBefore===0&&r.rails.slice(0,2).join('')==='10'){const p=[r.path[0]];let one=false;for(const q of r.path.slice(1)){p.push(q);if(q[0]>W-NOSE)one=true;else if(one&&q[1]<NOSE)break}
   const n=thirdAt(z.T),e=redAt(z.T),dx=e.x-n[0],dy=e.y-n[1],k=1-2*R/Math.hypot(dx,dy);out=[...p,n,[n[0]+dx*k,n[1]+dy*k]]}}
 memo.set(key,out);return out}
const ways=z=>TH.filter(th=>track(z,th)); // 이 배치를 칠 수 있는 두께들
const bestOf=z=>{const w=ways(z),b=FTR.best(sumOf(z));return w.includes(b)?b:w[w.length-1]},use=z=>z.th||bestOf(z); // use: 문제에서 칠 두께. 심화는 두께를 정해 주기도 한다
// ----- 그리기 -----
const at=(q,p)=>[p.x<0?q.X(0)-q.o:p.x>W?q.X(W)+q.o:q.X(p.x),p.y<0?q.Y(0)-q.o:p.y>H?q.Y(H)+q.o:q.Y(p.y)];
const tag=(q,p,t,bg,fg,big)=>q.tag(...at(q,p),t,bg,fg,big);
const spotT=T=>T<4?{x:-DF,y:T*D}:T===4?{x:-DF,y:H+DF}:{x:(T-4)*D,y:H+DF};
function rail(q,z,on){ // on: {v,T} 켤 숫자
 q.band([[q.X(0)-q.o,q.Y(0)],[q.X(0)-q.o,q.Y(H)+q.o],[q.X(3*D),q.Y(H)+q.o]],'rgba(227,184,255,.28)');if(on.bare)return;
 for(let T=0;T<=7;T++)if(!(on.T&&T===z.T))tag(q,spotT(T),String(T),DARK,PUR);
 for(const v of V)if(!(on.v&&v===z.v))tag(q,{x:W+DF,y:2*v*D},n1(v),DARK,YEL);
 if(on.T)tag(q,spotT(z.T),n1(z.T),PUR,INK,true);if(on.v)tag(q,{x:W+DF,y:2*z.v*D},n1(z.v),YEL,INK,true)}
const clipX=(f,x0,x1,m=0)=>{const P=[];for(let i=0;i<=320;i++){const x=x0+(x1-x0)*i/320,y=f(x);if(y>=-m&&y<=H+m)P.push({x,y})}return P.length>1?[P[0],P[P.length-1]]:null};
const halfDraw=(q,v,c,w)=>{const P=clipX(x=>lineY(v,x),0,W);if(P)q.line(P,c,w)};
const tagSpot=z=>{const x=clamp(cueAt(z).x+D*1.05,D,W-2.4*D);const y=slopeY(z,x),o=D*(geo.rot?.8:.42),up=z.s>0||y+o>H-D*.3;return{x,y:clamp(y+(up?-o:o),D*.3,H-D*.3)}};
// 칸은 틀의 포인트에서 센다. 선과 막대를 포인트 줄(DF)까지 그려야 눈으로 센 칸이 숫자와 같다(v2.14)
const slopeEnds=z=>[slopeY(z,W+DF),slopeY(z,-DF)],slopeSeen=z=>slopeEnds(z).every(y=>y>=-DF&&y<=H+DF);
function slopeDraw(q,z,lab){const P=clipX(x=>slopeY(z,x),-DF,W+DF,DF);if(P)q.line(P,SKY,2,[7,6]);if(!lab)return;
 const[y0,y1]=slopeEnds(z);if(z.s&&slopeSeen(z)){q.line([{x:W+DF,y:y0},{x:-DF,y:y0}],'rgba(155,231,255,.4)',1.5,[3,6]);q.line([{x:45,y:y0},{x:45,y:y1}],SKY,4);for(const y of[y0,y1])q.line([{x:15,y},{x:75,y}],SKY,3)}
 q.float(...at(q,tagSpot(z)),'기울기 '+sg(z.s),SKY,INK)}
const ghost=(q,p)=>q.line([...Array(25)].map((_,i)=>({x:p.x+R*Math.cos(i*Math.PI/12),y:p.y+R*Math.sin(i*Math.PI/12)})),'rgba(255,255,255,.9)',1.5,[3,3]); // 맞는 순간의 수구 자리
// 두께 그림: 노란 공을 8로 나누고 수구를 겹친다
const thick=th=>{const r=20,o=2*r*(1-th/8);return`<svg viewBox="0 0 88 44" role="img" aria-label="두께 8분의 ${th}" style="width:100%;max-width:88px"><circle cx="65" cy="22" r="${r}" fill="${COL.y}"/>${[1,2,3,4,5,6,7].map(i=>{const x=45+i*5,h=Math.sqrt(r*r-(x-65)**2);return`<path d="M${x} ${22-h}V${22+h}" stroke="#15171a" stroke-opacity=".35"/>`}).join('')}<circle cx="${65-o}" cy="22" r="${r}" fill="#fff" fill-opacity=".82" stroke="#15171a" stroke-width="1.2"/></svg>`};
const TXT=t=>{const m=Math.round(FTR.clock(t)*60);return t===0?'12시 무회전':t%1?tn(t):`${tn(t)} · ${Math.floor(m/60)}시 ${m%60}분`};
const TABS=[['ft-long','길게','도착 1~3'],['ft-short','짧게','도착 5~7']];
const SRC=[['양빵당구 앞돌리기 BEST5','SN5YW-URNwc','세 값의 자리, 합을 두께와 당점으로 나누기, 다른 시스템과 고르는 법'],['방수좋아 당구TV','3ISFy3tBtlg','위치값 라인, 기울기 재는 법, 짧은 스트로크'],['당구달인TV 25화','XgmJbTmQvaY','짧게 치는 자리, 45분마다 1팁'],['양빵당구 1:1 레슨','vovFsPN9QYk','쿠션에 붙은 공의 두께'],['양빵당구 제자리 시스템','IwJtf8vCWTw','기울기 없이 빠르게 보는 법']];
function make(o){const Ts=o.T,Ss=o.S,all=[];for(const v of V)for(const T of Ts)for(const s of Ss){const z={v,T,s};if(sumOf(z)>=1&&sumOf(z)<=7)all.push(z)}
 let good=null;const list=()=>good||(good=all.filter(z=>ways(z).length)),has=z=>list().some(a=>a.v===z.v&&a.T===z.T&&a.s===z.s);
 // 하나만 옮긴다. 갈 수 없는 자리면 갈 수 있는 가장 가까운 자리로
 const shift=(d,k,A,v)=>{const ok=A.filter(a=>has({...d,[k]:a}));if(ok.length)d[k]=near(ok,v)};
 const fix=d=>{const w=ways(d);if(!w.includes(d.th))d.th=bestOf(d)};
 screen({id:o.id,name:o.name,tag:o.tag,head:o.head,sub:o.sub,group:'앞돌리기 시스템',navName:'앞돌리기 종류',tabs:TABS,up:3,tipText:TXT(0),src:SRC,
 tipOf:(d,it,r)=>{if(it&&!r&&it.kind!=='land')return{text:'몇 팁?'};const z=it||d,t=FTR.tip(sumOf(z),it?use(it):d.th);return{clk:t&&FTR.clock(t),up:t?0:3,text:TXT(t)}}, // 문제에서는 답이 되는 당점을 감춘다
 init(d){if(!has(d))Object.assign(d,o.z0,{th:0});fix(d)},
 path:d=>track(d,d.th),
 act(d,a){if(a.th==null)return false;d.th=+a.th;return true},base:[cueAt(o.z0),obAt(o.z0.v)],
 learn:d=>{const S=sumOf(d),w=ways(d);return`<div class="res" aria-live="polite" style="margin-top:4px;min-height:44px"><b class="big">${n1(d.v)} + ${d.T} ${d.s<0?'−':'+'} ${n1(Math.abs(d.s))} = ${n1(sumOf(d))}</b>1적구 ${n1(d.v)}, 도착 ${d.T}, 기울기 ${sg(d.s)}</div>
  <div class="seg" role="group" aria-label="합 ${n1(S)}을 나누는 방법" style="margin-top:6px">${w.map(th=>`<button data-th="${th}" aria-pressed="${th===d.th}" style="padding-left:2px;padding-right:2px;line-height:1.25">${th}/8<br>${tn(FTR.tip(S,th))}</button>`).join('')}</div><p style="margin:4px 0 0;font-size:13px;color:var(--mute);text-align:center">세 공을 손으로 끌어 옮깁니다.</p>`},
 grab(m,p){if(!m.d)return null;const c=[['s',cueAt(m.d)],['v',obAt(m.d.v)],['T',redAt(m.d.T)]].map(([k,b])=>[k,far(b,p)]).sort((a,b)=>a[1]-b[1])[0];return c[1]<D*.75?{k:c[0]}:null},
 drag(h,p,d){if(h.k==='v')shift(d,'v',V,V.reduce((a,v)=>Math.abs(lineY(v,p.x)-p.y)<Math.abs(lineY(a,p.x)-p.y)?v:a));
  else if(h.k==='T')shift(d,'T',Ts,Ts[0]<4?(p.y-85)/D:4+(p.x+85)/D);
  else{const e=edge(d);if(e.x-p.x>D*.4)shift(d,'s',Ss,(e.y-p.y)/(e.x-p.x)*LEN/D)}fix(d)},
 move:()=>null,
 face:z=>[cueAt(z),obAt(z.v)],dir(d,it){const z=d||it,h=hitAt(z,d?d.th:use(it));return[h.b,h.g]},
 drawLearn(q,d,me){const h=hitAt(d,d.th),p=track(d,d.th),r=redAt(d.T);slopeDraw(q,d,true);rail(q,d,{v:1,T:1});halfDraw(q,d.v,'rgba(255,216,77,.55)',5);if(me.shown)q.way(p,GRN);
  q.ball(h.o,COL.y);q.red([r.x,r.y]);ghost(q,h.g);return{b:h.b,key:o.id+[d.v,d.T,d.s],soon:[p],balls:[h.o,r]}},
 drawQuiz(q,it,f,r,me){const h=hitAt(it,use(it)),e=redAt(it.T),k=it.kind,seen=r||k!=='land';if(r||k==='s')slopeDraw(q,it,!!r);rail(q,it,{v:r,T:r,bare:it.adv&&!r});if(r)halfDraw(q,it.v,'rgba(255,216,77,.55)',5);
  if(r&&me.shown)q.way(it.path,GRN);q.ball(h.o,COL.y);if(seen)q.red([e.x,e.y]);if(r)ghost(q,h.g);return{b:h.b,key:o.id+'q'+me.q.i,soon:[it.path],balls:seen?[h.o,e]:[h.o]}},
 deal(){const out=[],bag=shuf([...list()]),used=new Set(),take=f=>{const i=bag.findIndex(f);return bag.splice(i<0?0:i,1)[0]};
  const add=(z,x)=>{z={...z,...x};z.path=track(z,bestOf(z));out.push(z)},four=(a,c)=>[...new Set([a,...shuf(c)])].slice(0,4).sort((x,y)=>x-y);
  const code=(th,t)=>th*10+t,lab=c=>`${Math.floor(c/10)}/8 ${tn(c%10)}`;
  for(const v of shuf(V.filter(v=>list().some(a=>a.v===v))).slice(0,2)){const z=take(a=>a.v===v);add(z,{kind:'v',o:V,ans:v,ask:'노란 공의 위치값은?',why:`1쿠션 ${20*v}의 하프 라인에 있어 ${n1(v)}입니다.`})}
  for(const s of shuf([...Ss]).slice(0,2)){const z=take(a=>a.s===s&&slopeSeen(a));add(z,{kind:'s',o:Ss,lab:sg,ans:z.s,ask:'수구의 기울기는?',why:z.s?`선이 ${n1(Math.abs(z.s))}칸 옮겨 가고 ${z.s>0?'엇각이라 더합니다':'빗각이라 뺍니다'}.`:'선이 장쿠션과 나란해 0입니다.'})}
  {const z=take(()=>true);add(z,{kind:'T',o:[...new Set([z.T-1,z.T,z.T+1])],ans:z.T,ask:'빨간 공을 맞히는 도착값은?',why:`${say(z.T<4?'왼쪽 단쿠션':'아래 장쿠션')} ${z.T}에 닿아야 합니다.`})}
  for(let i=0;i<2;i++){const z=take(a=>a.s),S=sumOf(z);add(z,{kind:'sum',o:four(S,[S+1,S-1,S+.5,S-.5].filter(v=>v>0)),lab:n1,ans:S,ask:'세 값을 더하면?',why:calc(z)+'입니다.'})}
  for(let i=0;i<3;i++){const z=take(a=>sumOf(a)>=2),S=sumOf(z),th=bestOf(z),t=FTR.tip(S,th),bad=[];
   for(const h of[2,3,4])for(const u of[0,.5,1,1.5,2,2.5,3])if((t%1?true:u%1===0)&&Math.abs(h+u-S)>=1&&Math.abs(h+u-S)<=2)bad.push(code(h,u));
   add(z,{kind:'shot',o:four(code(th,t),bad),lab,ans:code(th,t),ask:'이 배치를 치는 두께와 회전은?',why:`${calc(z)}이므로 ${mix2(th,t)}입니다.`})}
  return out},
 // 심화: 숫자와 겨냥선 없이. 합 3, 두께와 회전 3, 정해 준 두께의 회전 2, 거꾸로 도착 2
 hard(){const out=[],bag=shuf([...list()]),take=f=>{const i=bag.findIndex(f);return bag.splice(i<0?0:i,1)[0]},add=(z,x)=>{z={...z,...x};z.path=track(z,use(z));out.push(z)};
  const code=(th,t)=>th*10+t,lab=c=>`${Math.floor(c/10)}/8 ${tn(c%10)}`,has=(k,f)=>out.some(a=>a.kind===k&&f(a));
  for(let i=0;i<3;i++){const z=take(a=>!has('sum',b=>sumOf(b)===sumOf(a)||b.v===a.v)),S=sumOf(z);add(z,{kind:'sum',o:ops(S,shuf([S+1,S-1,S+.5,S-.5,S+1.5]),.5,.5),lab:n1,ans:S,ask:'세 값을 직접 읽어 더하면?',why:calc(z)+'입니다.'})}
  for(let i=0;i<3;i++){const z=take(a=>sumOf(a)>=2&&!has('shot',b=>sumOf(b)===sumOf(a))),S=sumOf(z),th=bestOf(z),t=FTR.tip(S,th),bad=[];
   for(const h of[1,2,3,4])for(const u of[0,.5,1,1.5,2,2.5,3])if((t%1?true:u%1===0)&&Math.abs(h+u-S)>=1&&Math.abs(h+u-S)<=2)bad.push(code(h,u));
   add(z,{kind:'shot',o:[code(th,t),...shuf(bad).slice(0,3)].sort((a,b)=>a-b),lab,ans:code(th,t),ask:'세 값을 직접 읽고, 두께와 회전은?',why:`${calc(z)}이므로 ${mix2(th,t)}입니다.`})}
  for(let i=0;i<2;i++){const z=take(a=>ways(a).length>1&&!has('split',b=>sumOf(b)===sumOf(a))),S=sumOf(z),th=pick(ways(z).filter(h=>h!==bestOf(z))),t=FTR.tip(S,th);
   add(z,{kind:'split',th,o:ops(t,shuf([t+1,t-1,t+2,t-2,t+.5,t-.5].filter(v=>v<=4)),.5,0),lab:tn,ans:t,ask:`두께를 ${th}/8로 치려면 회전은?`,why:`${calc(z)}, ${n1(S)} − ${th} = ${n1(t)}이므로 ${tn(t)}입니다.`})}
  for(let i=0;i<2;i++){const z=take(a=>!has('land',b=>b.T===a.T)),S=sumOf(z),th=pick(ways(z)),t=FTR.tip(S,th);
   add(z,{kind:'land',th,o:ops(z.T,shuf([z.T-1,z.T+1,z.T+2,z.T-2,z.T-3,z.T+3].filter(v=>v<=7&&Math.abs(v-Ts[1])<3)),1,1),ans:z.T,ask:`${mix2(th,t)}이면 도착값은?`,why:`${n1(S)} − 1적구 ${n1(z.v)} ${z.s<0?'+':'−'} 기울기 ${n1(Math.abs(z.s))} = ${z.T}입니다.`})}
  return shuf(out)},
 calc:d=>{const S=sumOf(d),th=d.o?use(d):d.th,t=FTR.tip(S,th),p=track(d,th),e=p&&p.slice(1).find(q=>q[0]>W-NOSE);return{read:[`1적구 ${n1(d.v)}, 도착 ${d.T}, 기울기 ${sg(d.s)}`,`노란 공은 1쿠션 ${20*d.v}의 하프 라인에 있어 ${n1(d.v)}입니다. 빨간 공은 ${say(d.T<=4?'왼쪽 단쿠션':'아래 장쿠션')} ${d.T}에 닿아야 합니다. 기울기는 ${d.s?`${FHU.kan2(Math.abs(d.s))}이고 ${d.s>0?'엇각이라 더합니다':'빗각이라 뺍니다'}`:'없습니다'}.`],
   calc:[calc(d),'세 값을 더한 만큼을 두께와 회전으로 나눠 줍니다. 앞돌리기의 기울기는 칸 수 그대로 셉니다.'],thick:[`${th}/8`,S<=4&&th===FTR.best(S)?`합이 4까지면 두께로 다 씁니다.`:th===4?'합이 4를 넘으면 절반 두께 4/8에 나머지를 회전으로 줍니다.':`합 ${n1(S)} 가운데 ${th}만큼을 두께로 씁니다.`],tip:[TXT(t),`${n1(S)} − ${th} = ${n1(t)}이므로 ${tn(t)}입니다.${t?' 1팁마다 시계에서 45분씩 옮깁니다.':''}`],
   first:e&&[`${say('오른쪽 단쿠션')} ${FHU.num2(Math.round(e[1]/D*10)/10)}칸쯤`,`${say('오른쪽 위 코너')}에서 셉니다. 이 두께로 맞으면 가는 자리를 앱이 굴려서 구했습니다. 겨냥은 두께로 하고, 1쿠션은 맞게 맞았는지 볼 때 씁니다.`],land:[`3쿠션 도착 ${d.T}`,`${say('왼쪽 위 코너')}가 0, ${say('왼쪽 아래 코너')}가 4입니다. 쿠션 날에서 봅니다.`]}},
 guide:()=>o.guide()+GUIDE()+o.note()})}
const GUIDE=()=>`<div class="box"><h3>세 값을 읽는 자리</h3><ul><li><b class="c-gold">1적구 위치값</b>: 하프 라인으로 읽습니다. ${say('왼쪽 아래 코너')}에서 ${say('오른쪽 단쿠션')} 한가운데로 가는 선에 걸리면 1, 그보다 ${say('위쪽')} 라인(1쿠션 10)이면 0.5, ${say('아래쪽')} 라인(1쿠션 30)이면 1.5입니다. 근처에 있으면 가까운 값으로 읽습니다.</li><li><b style="color:light-dark(#7a3fb0,#e3b8ff)">도착값</b>: ${say('왼쪽 위 코너')}가 0이고 한 칸마다 1입니다. ${say('왼쪽 아래 코너')}가 4, 이어서 ${say('아래 장쿠션')}으로 5, 6, 7입니다. 쿠션 날에서 봅니다.</li><li><b>기울기</b>: 수구의 가운데와 노란 공의 <b>맞힐 쪽 끝</b>을 잇습니다. 그 선이 당구대 끝에서 끝까지 가는 동안 옮겨 간 칸 수입니다. 칸은 틀의 <b>포인트 기준으로 잽니다</b>. 공 가운데끼리 이으면 틀립니다.</li><li>수구가 노란 공보다 ${say('위 장쿠션')} 쪽에 있어 엇각이면 더하고, 반대쪽이라 빗각이면 뺍니다.</li></ul></div>
 <div class="box"><h3>합을 두께와 회전으로 나누기</h3><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;text-align:center;font-size:13px;margin-bottom:6px">${TH.map(th=>`<div>${thick(th)}<br><b>${th}/8</b></div>`).join('')}</div><ul><li>합이 <b>4까지</b>는 무회전으로 두께만 씁니다. 합 3이면 두께 3/8입니다.</li><li>4를 넘으면 두께 <b>4/8</b>(절반)에 남는 만큼 회전을 줍니다. 합 6이면 4/8에 2팁입니다.</li><li>합만 같으면 나누는 방법은 자유입니다. 5는 4/8에 1팁도, 3/8에 2팁도 됩니다. 노란 공이 돌아와 부딪칠 것 같으면 얇게, 회전을 더 줍니다.</li></ul></div>`+
 tipBox('12시 3팁',['무회전은 <b>12시</b>입니다.','1팁마다 시계에서 <b>45분</b>씩 옮깁니다. 이 그림에서는 11시 15분, 10시 30분, 9시 45분입니다.','반대쪽으로 돌릴 때는 12시 45분, 1시 30분, 2시 15분입니다.','길게 밀지 말고 <b>짧고 간결하게</b> 칩니다. 깊이 밀면 휘어서 도착이 달라집니다.']);
const NEAR=`<li>노란 공이 1쿠션에 붙어 있으면 두께를 <b>2/8 아래</b>로 줄이고 나머지를 회전으로 채웁니다. 두꺼우면 휘어서 짧아집니다.</li><li>이 앱의 자유 해법과 실전 게임은 물리 계산으로 구르므로, 이 시스템의 숫자보다 <b>한 칸쯤 길게</b> 떨어집니다. 실제 당구대에서도 먼저 1 + 3 + 0 = 4 배치로 맞춰 보세요.</li>`;
make({id:'ft-long',tag:'앞돌리기 길게',name:'앞돌리기 볼 시스템 · 길게',head:'<b>앞돌리기</b> 볼 시스템',sub:'세 값을 더한 만큼 두께와 회전을 줍니다.',T:[1,2,3],S:[-1,0,1,2],z0:{v:1,T:3,s:0},
 guide:()=>`<div class="box"><h3>치는 순서</h3><ol><li>노란 공의 <b class="c-gold">위치값</b>, 빨간 공을 맞히는 <b style="color:light-dark(#7a3fb0,#e3b8ff)">도착값</b>, 수구의 <b>기울기</b>를 읽습니다.</li><li>세 값을 더합니다. 1 + 3 + 0 = 4입니다.</li><li>합을 <b class="c-red">두께와 회전</b>으로 나눕니다. 4면 두께 4/8 무회전입니다.</li></ol><p style="margin:6px 0 0">1쿠션 자리를 따로 겨냥하지 않고, 두께와 당점만 정해서 칩니다.</p></div>`,
 note:()=>`<div class="box"><h3>빠르게 보는 법</h3><p>제자리 시스템이라고 부르는 방법입니다. 노란 공이 ${say('위 장쿠션')}에서 몇 칸 떨어져 있는지만 봅니다. 3칸이면 두께 3/8에 반 팁, 2칸이면 2/8에 반 팁을 주면 수구가 ${say('왼쪽 단쿠션')}의 <b>출발한 자리로 돌아옵니다.</b> 한 칸 더 보내려면 두께나 팁을 1 더하고, 덜 보내려면 1 뺍니다.</p></div>
 <div class="box"><h3>알아 둘 점</h3><ul>${NEAR}<li>수구와 노란 공이 적당히 떨어져 있고 기울기가 크지 않을 때 잘 맞습니다.</li><li>기울기가 크거나 노란 공이 1쿠션에 가까우면 <b>파이브 앤 하프</b>, 노란 공이 하프 라인에 걸리면 <b>하프 긴각</b>으로 1쿠션을 정하는 편이 쉽습니다.</li></ul></div>`});
make({id:'ft-short',tag:'앞돌리기 짧게',name:'앞돌리기 볼 시스템 · 짧게',head:'앞돌리기 <b>짧게</b>',sub:'도착값만 5, 6, 7로 커지고 계산은 같습니다.',T:[5,6,7],S:[-3,-2,-1,0],z0:{v:1,T:6,s:-2},
 guide:()=>`<div class="box"><h3>치는 순서</h3><ol><li>3쿠션이 ${say('아래 장쿠션')}이므로 <b style="color:light-dark(#7a3fb0,#e3b8ff)">도착값</b>은 5, 6, 7입니다.</li><li>이런 배치는 수구가 빗각일 때가 많습니다. <b>기울기를 뺍니다.</b> 1 + 6 − 2 = 5입니다.</li><li>합 5는 두께 4/8에 1팁, 또는 3/8에 2팁입니다.</li></ol></div>`,
 note:()=>`<div class="box"><h3>알아 둘 점</h3><ul><li>빗각은 눈으로 볼 때 실제보다 작아 보입니다. 조금 크게 읽습니다.</li><li>짧게 칠 때는 노란 공이 빨간 공 쪽으로 가 부딪치기 쉽습니다. 두께를 3/8이나 2/8로 줄이고 회전을 늘립니다.</li>${NEAR}<li>도착 7보다 먼 자리는 강의마다 숫자가 달라 뺐습니다. 그때는 <b>플러스</b>나 <b>15시스템</b>을 씁니다.</li></ul></div>`});
})();
