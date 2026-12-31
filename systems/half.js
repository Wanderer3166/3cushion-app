// ===== 하프 시스템 (무회전으로 코너 보내기) =====
// 2026-12-28 추가. 화면 틀은 dh.js의 LINEKIT을 함께 쓴다.
// 규칙: 1쿠션 = 출발 ÷ 2, 무회전이면 3쿠션이 코너. 출발과 1쿠션은 모두 틀의 포인트에서 읽는다.
//  장쿠션 출발(장-장): 오른쪽 코너가 0, 한 칸 10. 출발은 아래, 1쿠션은 위 장쿠션
//  긴각 출발(1쿠션이 단쿠션): 위쪽 코너가 0. 출발은 왼쪽 단쿠션 한 칸 10(코너 40), 이어서 아래 장쿠션 두 칸마다 10(50·60·70)
// 근거(레슨 영상의 말과 화면을 직접 확인, 2026-12-28)
//  절반 규칙: 쫑프로 KO-yp61_CKA, 방수좋아 -9mwK4-07hk, 필승당구레슨 dJNm-h2utQo, 양빵당구 CVs1GGROYgw (모두 같음)
//  4쿠션: 출발 40까지는 마주 보는 자리(쫑프로·필승·양빵 같음), 그 뒤는 마주 보는 자리와 가운데 포인트의 한가운데(양빵, 쫑프로의 「80은 두 칸 짧게」와 같음)
//  1팁마다: 3쿠션 반 칸(쫑프로·방수좋아·양빵), 4쿠션 한 칸은 출발 30~60에서만(양빵)
//  긴각의 자리와 1팁 한 칸: 방수좋아 rLNX-gIsvjM, 뽠주TV aE0rZ-K6Pb0 (같음)
const HFR=(()=>({
 first:s=>s/2,
 four:(s,t=0)=>t&&(s<30||s>60)?null:(s<=40?s:(s+40)/2)+10*t, // 코너를 돈 뒤 위 장쿠션 자리. 팁을 준 값은 출발 30~60만
 long:t=>t/2,                                                // t팁일 때 3쿠션 자리: 코너에서 칸 수
 short:t=>t
}))();
if(typeof module!=='undefined')module.exports=HFR;
if(typeof registerSystem==='function')(()=>{
const{GOLD,screen,place,inside,near,pick,shuf,clamp,tipBox}=LINEKIT,{TIP}=FHU,say=FHU.say,POW=SPEEDS[2];
const YEL='#ffd84d',PNK='#ff9d94',PUR='#e3b8ff',GRN='#5fe08a',DARK='rgba(12,16,24,.86)',INK='#15171a';
const n1=v=>String(Math.round(v*10)/10),tn=t=>t?t+'팁':'무회전',kan=p=>p===0?'코너':p===.5?'반 칸':p%1?Math.floor(p)+'칸 반':p+'칸';
const NOSE=R+1.5,cut=(a,b,d=2*R)=>{const x=b[0]-a[0],y=b[1]-a[1],k=1-d/Math.hypot(x,y);return[a[0]+x*k,a[1]+y*k]};
// 두 화면의 자리. S0 출발, A0 1쿠션, at 손가락 자리의 출발수, num 손가락 자리의 1쿠션수, start 뒤로 그은 선의 출발수, aim 출발 s와 수구를 잇는 선의 1쿠션수
const LONG={S:[20,30,40,50,60,70,80],sg:1,max:60,
 S0:s=>({x:W-s/10*D,y:H+DF}),A0:f=>({x:W-f/10*D,y:-DF}),
 at:p=>clamp((W-p.x)/D*10,2,86),num:p=>(W-p.x)/D*10,onS:p=>p.y>H-D*.75,onF:p=>p.y<D*.85,
 start(b,f){const a=LONG.A0(f),dy=b.y-a.y;return dy<=1?null:(W-(a.x+(b.x-a.x)*(H+DF-a.y)/dy))/D*10},
 aim(b,s){const q=LONG.S0(s),dy=q.y-b.y;return dy<=1?null:(W-(q.x+(b.x-q.x)*(q.y+DF)/dy))/D*10},
 third:t=>t?[W-HFR.long(t)*D,H-R]:[W-R,H-R]};
const SHORT={S:[10,20,30,40,50,60,70],sg:-1,max:40,
 S0:s=>s<=40?{x:-DF,y:s/10*D}:{x:(s-40)/5*D,y:H+DF},A0:f=>({x:W+DF,y:f/10*D}),
 at:p=>H-p.y>p.x?clamp(p.y/D*10,2,40):clamp(40+p.x/D*5,40,78),num:p=>p.y/D*10,onS:p=>p.x<D*.75||p.y>H-D*.6&&p.x<D*7,onF:p=>p.x>W-D*.85,
 start(b,f){const a=SHORT.A0(f),dx=a.x-b.x;if(dx<=1)return null;const m=(b.y-a.y)/dx,y=a.y+m*(W+2*DF);return y<=H?y/D*10:40+Math.max(0,a.x-(H+DF-a.y)/m)/D*5},
 aim(b,s){const q=SHORT.S0(s),dx=b.x-q.x;return dx<=1?null:(q.y+(b.y-q.y)*(W+DF-q.x)/dx)/D*10},
 third:t=>[R,Math.max(R,HFR.short(t)*D)]};
const onL=(M,s,u)=>{const q=M.S0(s),a=M.A0(s/2);return{x:q.x+(a.x-q.x)*u,y:q.y+(a.y-q.y)*u}},ballAt=(M,s)=>place(u=>onL(M,s,u),.06);
const spotOf=M=>t=>{const[x,y]=M.third(t);return{x,y}};
// 4쿠션의 빨간 공: 출발 40까지는 쿠션 날, 그 뒤는 틀의 포인트를 향해 들어온다
const fourAt=(s,t,n)=>{const x=W-HFR.four(s,t)*D/10;return[clamp(s<=40?x:n[0]+(x-n[0])*(n[1]-R)/(n[1]+DF),R,W-R),R]};
// 1쿠션(팁을 주면 2쿠션까지)은 엔진, 3쿠션과 4쿠션은 강의의 자리를 잇는다. on: 4쿠션까지 그릴지
function track(M,b,s,t=0,on=false){const a=M.A0(s/2),v=t?TIP(t):[0,3],r=fast(b,Math.atan2(a.y-b.y,a.x-b.x),POW,M.sg*v[0],3-v[1],[],130,true,true);if(!r||!r.path)return null;
 const one=M===LONG?p=>p[1]<NOSE:p=>p[0]>W-NOSE,two=M===LONG?p=>p[0]>W-NOSE:p=>p[1]<NOSE,out=[r.path[0]];let l=false,u=false;
 for(const p of r.path.slice(1)){out.push(p);if(one(p))l=true;else if(l&&t&&two(p)){u=true;break}if(l&&!t)break}
 if(!l||t&&!u)return null;const n=M.third(t),e=out[out.length-1];
 if(!on||M!==LONG||HFR.four(s,t)==null)return[...out,cut(e,n)];const z=fourAt(s,t,n);return[...out,n,cut(n,z)]}
// 고른 선으로 쳤을 때 코너의 공이 맞는지(v2.32). 무회전이라 1쿠션을 거울처럼 돌아 나온다: 정답 선보다 옮겨 간 만큼 도착도 옮긴다
const hit=M=>(it,f)=>{const L=M===LONG,b=it.b,back=f=>{const a=M.A0(f);return L?(W-(a.x+(b.x-a.x)*(H+DF-a.y)/(b.y-a.y)))/D*10:(a.y+(b.y-a.y)*(-DF-a.x)/(b.x-a.x))/D*10},p=track(M,b,2*f,0);if(!p)return{ok:false};
 const o=M.third(0),e=((2*f-back(f))-(2*it.ans-back(it.ans)))/10*D,r=FHU.ray(p[p.length-2],L?[o[0]-e,o[1]]:[o[0],o[1]+e],o);return{ok:!!r.pts.hit,path:[...p.slice(0,-2),...r.pts]}};
LINEKIT.px.half={track,onL,LONG,SHORT};
// ----- 그리기 -----
const START=(q,M)=>M===LONG?q.band([[q.X(0),q.Y(H)+q.o],[q.X(W),q.Y(H)+q.o]],'rgba(255,216,77,.28)'):q.band([[q.X(0)-q.o,q.Y(0)],[q.X(0)-q.o,q.Y(H)+q.o],[q.X(7*D),q.Y(H)+q.o]],'rgba(255,216,77,.28)');
const tagAt=(q,p,t,bg,fg,big)=>q.tag(p.x<0?q.X(0)-q.o:p.x>W?q.X(W)+q.o:q.X(p.x),p.y<0?q.Y(0)-q.o:p.y>H?q.Y(H)+q.o:q.Y(p.y),t,bg,fg,big);
// s 지금 출발, f 지금 1쿠션, hide: 답이라서 1쿠션 숫자를 켜지 않음
function rail(q,M,s,f,four,bare){START(q,M);if(!bare)for(const v of M.S)if(s==null||Math.abs(v-s)>4)tagAt(q,M.S0(v),String(v),DARK,YEL);
 if(!bare)for(let v=10;v<=(M===LONG?70:40);v+=10)if((f==null||Math.abs(v-f)>4.5)&&(four==null||Math.abs(v-four)>5.5))tagAt(q,M.A0(v),String(v),DARK,PNK);
 if(four!=null)tagAt(q,M.A0(four),n1(four),PUR,INK,true);
 if(s!=null)tagAt(q,M.S0(s),n1(s),YEL,INK,true);if(f!=null)tagAt(q,M.A0(f),n1(f),PNK,INK,true)}
const grips=(q,M,s,f)=>{if(M===LONG){if(s<80)q.grip(clamp(W-s/10*D,R,W-R),H,0,-1,YEL);q.grip(clamp(W-f/10*D,R,W-R),0,0,1,PNK)}
 else{s<=40?q.grip(0,clamp(s/10*D,R,H-R),1,0,YEL):q.grip(clamp((s-40)/5*D,R,W-R),H,0,-1,YEL);q.grip(W,clamp(f/10*D,R,H-R),-1,0,PNK)}};
const TABS=[['hf-long','장쿠션 출발','기본'],['hf-short','긴각 출발','단쿠션 먼저']],TXT=(t,c=t)=>t?`${t}팁 · ${c}시`:'12시 무회전';
const even=s=>s-s%2; // 문제의 출발은 짝수만: 절반이 25.5처럼 나오지 않게(12-31 사용자: 소수까지 엄격할 필요 없음)
const half=(s)=>`출발 ${n1(s)} ÷ 2 = 1쿠션 ${n1(s/2)}`;
function make(o){const M=o.M,L=M===LONG,red=spotOf(M);
screen({id:o.id,name:o.name,tag:o.tag,head:o.head,sub:o.sub,group:'하프 시스템',navName:'하프 시스템 종류',tabs:TABS,up:3,tipText:TXT(0),src:o.src,
 tipOf:(d,it,r)=>it&&(it.kind==='tip'||it.kind==='ftip')&&!r?{text:'몇 팁?'}:(t=>{const c=L?t:12-t;return{clk:t&&c,up:t?0:3,text:TXT(t,c)}})(it?it.t||0:d.t), // 답이 되는 당점은 감춘다. 긴각은 1쿠션에서 왼쪽으로 꺾이므로 순회전이 11·10·9시다
 init(d){d.s=M.S.includes(d.s)?d.s:40;d.t=[0,1,2,3].includes(d.t)?d.t:0},
 path:d=>track(M,ballAt(M,d.s),d.s,d.t,true),
 act(d,a){if(a.t==null)return false;d.t=+a.t;return true},hit:hit(M),best:q=>`1쿠션 ${n1(q.ans)}`,base:[M.S0(40),M.A0(20)],
 learn:d=>`<div class="seg" role="group" aria-label="당점">${[0,1,2,3].map(t=>`<button data-t="${t}" aria-pressed="${t===d.t}" style="padding-left:2px;padding-right:2px">${tn(t)}</button>`).join('')}</div><div class="res" aria-live="polite" style="margin-top:8px;min-height:44px"><b class="big">${half(d.s)}</b>${o.say(d)}</div><p style="margin:4px 0 0;font-size:13px;color:var(--mute);text-align:center">출발이나 1쿠션의 세모를 손으로 끌어 옮깁니다.</p>`,
 grab(m,p){const f=M.onF(p),s=M.onS(p);if(m.d)return f?{k:'f'}:s?{k:'s'}:null;const now=M.start(m.q.b,m.f),a=M.num(p),c=M.at(p);
  return f?{k:'f',off:Math.abs(m.f-a)<4?m.f-a:0}:s?{k:'s',off:now!=null&&Math.abs(now-c)<6?now-c:0}:null},
 drag(h,p,d){d.s=near(M.S,h.k==='s'?M.at(p):M.num(p)*2)},
 move(h,p,q){const v=h.k==='f'?M.num(p)+h.off:M.aim(q.b,M.at(p)+h.off);return v==null?null:clamp(Math.round(v*2)/2,0,M.max)},
 dir(d,it,f){const s=(d||it).s;return f!=null?[it.b,M.A0(f)]:[M.S0(s),M.A0(s/2)]},
 drawLearn(q,d,me){const b=ballAt(M,d.s),p=track(M,b,d.s,d.t,true),v=L?HFR.four(d.s,d.t):null,n=M.third(d.t),e=v==null?n:fourAt(d.s,d.t,n);
  q.line([M.S0(d.s),M.A0(d.s/2)],'rgba(255,255,255,.75)',2);if(me.shown)q.way(p,GRN);rail(q,M,d.s,d.s/2,v);q.red(e);grips(q,M,d.s,d.s/2);
  return{b,key:o.id+[d.s,d.t],soon:[p],balls:[{x:e[0],y:e[1]}]}},
 drawQuiz(q,it,f,r,me){const ln=it.kind==='line',on4=it.kind==='four'||it.kind==='ftip',seen=it.kind!=='four'||r,bare=it.adv&&!r,from=it.kind==='from'&&!r,e=on4?fourAt(it.s,it.t,M.third(it.t)):M.third(it.t||0);
  if(ln&&!r){const s=M.start(it.b,f);if(s!=null)q.line([M.S0(s),M.A0(f)],'#fff',2.5);rail(q,M,!bare&&s!=null&&s<=82?Math.round(s):null,bare?null:Math.round(f),null,bare);if(s!=null)grips(q,M,s,f)}
  else if(from)rail(q,M,null,it.s/2,null,true);
  else{if(it.kind!=='aim'||r)q.line([M.S0(it.s),M.A0(it.s/2)],'rgba(255,255,255,.75)',2);
   if(r&&ln&&(!r.ok||r.near)){const s=M.start(it.b,f);if(s!=null)q.line([M.S0(s),M.A0(f)],r.ok?GOLD:'#ff6a5c',2.5,[9,6])}
   if(r&&me.shown)q.way(it.path,GRN);rail(q,M,it.s,it.kind==='aim'&&!r?null:it.s/2,r&&on4?HFR.four(it.s,it.t):null,bare)}
  if(seen)q.red(e);return{b:from?null:it.b,key:o.id+'q'+me.q.i,soon:[it.path],balls:seen?[{x:e[0],y:e[1]}]:[]}},
 deal(){const out=[],add=z=>{z.b=z.b||ballAt(M,z.s);z.path=track(M,z.b,z.s,z.t||0,z.kind==='four');out.push(z)};
  for(const s of shuf([...M.S]).slice(0,L?2:3)){const a=s/2,op=[...new Set([a,...shuf([a-5,a+5,a+10,a-10]).filter(v=>v>0)])].slice(0,4);add({kind:'aim',s,o:op.sort((x,y)=>x-y),ans:a,ask:`무회전으로 코너를 돌리려면, 출발 ${s}의 1쿠션수는?`,why:half(s)+'입니다.'})}
  for(const t of shuf([0,1,2,3]).slice(0,L?2:3)){const s=pick(M.S.filter(v=>v>=20&&v<=60));add({kind:'tip',s,t,o:[0,1,2,3],lab:tn,ans:t,ask:'하프 라인 그대로 칠 때, 빨간 공을 맞히는 회전은?',why:t?`코너에서 ${kan(L?t/2:t)} 옮긴 자리라 ${t}팁입니다.`:'코너이므로 무회전입니다.'})}
  if(L)for(const[s,t]of[...shuf([20,30,40].map(s=>[s,0])).slice(0,1),...shuf([[50,0],[60,0],[70,0],[80,0],[40,1],[50,1],[60,1],[40,2]]).slice(0,1)]){const a=HFR.four(s,t),op=[...new Set([a,...shuf([a+10,a-10,a+5,a-5])])].slice(0,4).filter(v=>v>0&&v<=80);
   add({kind:'four',s,t,o:op.sort((x,y)=>x-y),ans:a,ask:`출발 ${s}, ${tn(t)}: 코너를 돌아 4쿠션은?`,why:fourWhy(s,t)})}
  while(out.length<10){const s=even(o.line()),b=onL(M,s,.2+Math.random()*.35);if(!inside(b)||out.some(z=>z.kind==='line'&&Math.abs(z.s-s)<3))continue;const a=s/2;
   add({kind:'line',s,b,ans:a,tol:1.5,f0:clamp(Math.round(a+(a<13?1:a>M.max-14?-1:pick([-1,1]))*(6+Math.random()*4)),0,M.max),ask:'이 수구를 무회전으로 코너에 보내는 선을 찾으세요',why:half(s)+'입니다.'})}
  return out},
 // 심화: 딱 떨어지지 않는 출발, 당구대에 숫자 없이. 장쿠션은 4쿠션을 보고 회전을 고르는 문제까지. 선 찾기는 1쿠션 1 이내
 hard(){const out=[],used=new Set(),add=z=>{z.b=z.b||ballAt(M,z.s);z.path=track(M,z.b,z.s,z.t||0,z.kind==='four'||z.kind==='ftip');if(z.path)out.push(z)},ops=(a,l)=>{const o=[a];for(const v of l)if(o.length<4&&v>0&&v<=(L?80:70)&&!o.includes(v))o.push(v);return o.sort((x,y)=>x-y)};
  const odd=(a,b)=>{for(;;){const s=a+Math.floor(Math.random()*(b-a+1));if(s%5&&s%2===0&&!used.has(s)){used.add(s);return s}}},top=L?79:69;
  {const s=odd(21,top),a=s/2;add({kind:'aim',s,o:ops(a,shuf([a-3,a+3,a+5,a-5])),ans:a,ask:`무회전으로 코너를 돌리려면, 출발 ${s}의 1쿠션수는?`,why:half(s)+'입니다.'})}
  for(let i=0;i<(L?1:2);i++){const s=odd(L?21:41,top);add({kind:'from',s,o:ops(s,shuf([s-5,s+5,s+10,s-10]).concat(s-15)),ans:s,ask:`1쿠션 ${n1(s/2)}${FHU.jo(s/2,'을','를').slice(-1)} 쳐서 코너로 가는 출발은?`,why:`1쿠션 ${n1(s/2)}의 두 배, 출발 ${s}입니다.`})}
  for(const t of shuf([1,2,3]).slice(0,L?1:3)){const s=odd(21,59);add({kind:'tip',s,t,o:[0,1,2,3],lab:tn,ans:t,ask:'하프 라인 그대로 칠 때, 빨간 공을 맞히는 회전은?',why:`코너에서 ${kan(L?t/2:t)} 옮긴 자리라 ${t}팁입니다.`})}
  if(L){for(const t of shuf([0,1,2]).slice(0,2)){let s;do s=odd(31,59);while(s>40&&s%2||HFR.four(s,t)>75);const a=HFR.four(s,t);add({kind:'four',s,t,o:ops(a,shuf([a-10,a+10,a-5,a+5])),ans:a,ask:`출발 ${s}, ${tn(t)}: 코너를 돌아 4쿠션은?`,why:fourWhy(s,t)})}
   for(const t of shuf([0,1,2,3]).slice(0,2)){let s;do s=odd(31,59);while(s>40&&s%2||HFR.four(s,t)>75);add({kind:'ftip',s,t,o:[0,1,2,3],lab:tn,ans:t,ask:`출발 ${s}에서 4쿠션 ${n1(HFR.four(s,t))}에 보내는 회전은?`,why:fourWhy(s,t)})}}
  for(let i=0;out.length<10&&i<2000;i++){const s=even(o.line());if(s%5===0||used.has(s))continue;const b=onL(M,s,.2+Math.random()*.35);if(!inside(b))continue;used.add(s);const a=s/2;
   add({kind:'line',s,b,ans:a,tol:1,f0:clamp(Math.round(a+(a<13?1:a>M.max-14?-1:pick([-1,1]))*(6+Math.random()*4)),0,M.max),ask:'이 수구를 무회전으로 코너에 보내는 선을 찾으세요',why:half(s)+'입니다.'})}
  return shuf(out)},
 calc:d=>{const s=d.s,t=d.t||0,f=s/2,c=L?t:12-t,v=L?HFR.four(s,t):null;return{read:[`출발 ${n1(s)}, 보낼 곳 ${t?`코너에서 ${kan(L?t/2:t)}`:'코너'}`,L?`${say('오른쪽 아래 코너')}가 0이고 ${say('아래 장쿠션')} 한 칸에 10입니다.`:`${say('왼쪽 위 코너')}가 0입니다. ${say('왼쪽 단쿠션')}은 한 칸에 10, 코너 40부터 ${say('아래 장쿠션')}은 두 칸에 10입니다.`],calc:[FHU.eq(`1쿠션 ${n1(f)}`,`출발 ${n1(s)} ÷ 2`),'1쿠션 = 출발의 절반입니다.'],thick:FHU.NOTHICK,
   tip:[TXT(t,c),t?`3쿠션이 코너에서 1팁마다 ${L?'반 칸':'한 칸'}씩 길어집니다. ${kan(L?t/2:t)} 보내야 하므로 ${t}팁입니다.`:'코너로 갈 때는 회전을 주지 않습니다.'],
   first:[`${say(L?'위 장쿠션':'오른쪽 단쿠션')} ${FHU.kan2(f/10)}`,`${say('오른쪽 위 코너')}가 0이고 한 칸에 10이므로 ${FHU.jo(f)} ${FHU.kan2(f/10)}입니다.`],
   land:[`3쿠션 ${t?`코너에서 ${kan(L?t/2:t)}`:'코너'}${v==null?'':`, 4쿠션 ${n1(v)}`}`,v==null?'':`4쿠션은 ${fourWhy(s,t)}`]}},
 guide:()=>o.guide()+tips(L)+o.note()})}
const fourWhy=(s,t)=>(s<=40?`출발 ${FHU.jo(s,'과','와')} 마주 보는 ${s}`:`${FHU.jo(s,'과','와')} 가운데 40의 한가운데 ${n1((s+40)/2)}`)+(t?`에서 ${t}칸 더 가 ${n1(HFR.four(s,t))}입니다.`:'입니다.');
const tips=L=>tipBox('12시 3팁',['기본은 좌우 회전이 없는 <b>12시</b>입니다. 역회전이 섞이면 코너를 돌지 못합니다.',`회전을 주면 1팁마다 3쿠션이 코너에서 <b>${L?'반 칸':'한 칸'}</b>씩 길어집니다. 1팁은 ${L?1:11}시, 2팁은 ${L?2:10}시, 3팁은 ${L?3:9}시입니다.`,`반대쪽으로 돌릴 때는 ${L?'11시, 10시, 9시':'1시, 2시, 3시'}입니다.`,'2~3레일 가는 세기로 가볍게 칩니다.']);
const find=(a,b,m)=>`<div class="box"><h3>허공에 뜬 수구의 라인 찾기</h3><ol><li>수구 양옆에 있는 하프 라인 두 개를 떠올립니다. 예: ${a}, ${b}.</li><li>수구가 어느 쪽에 더 가까운지 보고 그 비율만큼 옮깁니다. 한가운데면 ${m}입니다.</li><li>출발이 1 움직이면 1쿠션은 그 절반만 움직입니다.</li></ol></div>`;
make({id:'hf-long',M:LONG,tag:'하프 장쿠션',name:'하프 시스템 · 장쿠션 출발',head:'<b>하프</b> 시스템',sub:'출발수의 절반을 무회전으로 치면 코너로 갑니다.',line:()=>22+Math.floor(Math.random()*55),
 say:d=>{const v=HFR.four(d.s,d.t);return(d.t?`3쿠션은 코너에서 ${kan(d.t/2)}`:'코너를 돕니다')+(v==null?'입니다.':d.t?`, 4쿠션은 ${say('위 장쿠션')} ${n1(v)}입니다.`:`. 4쿠션은 ${say('위 장쿠션')} ${n1(v)}입니다.`)},
 guide:()=>`<div class="box"><h3>1쿠션을 정하는 순서</h3><ol><li>보내려는 코너를 0으로 놓고 한 칸에 10씩 셉니다. ${say('아래 장쿠션')}은 <b class="c-gold">출발수</b>, ${say('위 장쿠션')}은 <b class="c-red">1쿠션수</b>입니다.</li><li>출발수를 <b>반으로 나눈 값</b>이 1쿠션수입니다. 출발 60이면 30을 칩니다.</li><li>무회전으로 치면 들어간 각도대로 나와 ${say('오른쪽 아래 코너')}를 돕니다.</li></ol><p style="margin:6px 0 0">숫자는 모두 틀의 포인트에서 읽습니다. 파이브 앤 하프와 달리 출발수도 도착하는 코너에서 셉니다.</p></div>
  <div class="box"><h3>코너를 돈 뒤 4쿠션</h3><ul><li><b>출발 40까지</b>: 출발한 곳과 <b>마주 보는 자리</b>로 갑니다. 30에서 치면 ${say('위 장쿠션')} 30입니다.</li><li><b>출발 50부터</b>: 마주 보는 자리와 가운데(40)의 <b>한가운데</b>로 짧아집니다.</li></ul><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));text-align:center;font-size:13px;margin-top:6px">${LONG.S.map(s=>`<div>${s}<br><b style="font-size:16px">${n1(HFR.four(s))}</b></div>`).join('')}</div><p style="margin:6px 0 0">출발 30~60에서는 1팁을 줄 때마다 4쿠션이 한 칸씩 길어집니다.</p></div>`+find('60과 30','50과 25','55와 27.5'),
 note:()=>`<div class="box"><h3>알아 둘 점</h3><ul><li>코너를 너무 바짝 돌면 안으로 빠집니다. 1쿠션을 아주 조금 앞쪽으로 보거나 회전을 살짝 섞으면 안전합니다.</li><li>출발이 멀수록(70, 80) 기울기가 커서 코너보다 조금 넉넉하게 돕니다.</li><li>출발 20 안쪽과 70부터는 팁을 줬을 때 4쿠션이 한 칸씩 늘지 않습니다. 그때는 3쿠션 자리로 맞춥니다.</li><li>옆돌리기와 뒤돌리기는 1적구를 맞고 나가는 선으로 출발수를 읽습니다. 두껍게 맞아 공이 밀리면 라인대로 가지 않으니, 얇게 칠 수 있을 때 씁니다.</li></ul></div>`,
 src:[['야매당구쫑프로','KO-yp61_CKA','기본 라인, 대칭 자리, 1팁에 반 칸'],['방수좋아 당구TV','-9mwK4-07hk','10~80 라인, 허공에 뜬 수구'],['필승당구레슨 3화','dJNm-h2utQo','라인 빨리 찾기, 조금 앞쪽을 치는 이유'],['양빵당구','CVs1GGROYgw','4쿠션 자리, 팁이 통하는 범위']]});
make({id:'hf-short',M:SHORT,tag:'하프 긴각',name:'하프 시스템 · 긴각 출발',head:'하프 시스템 <b>긴각</b>',sub:'단쿠션을 먼저 맞힐 때도 출발수의 절반입니다.',line:()=>Math.random()<.45?14+Math.floor(Math.random()*25):43+Math.floor(Math.random()*26),
 say:d=>`3쿠션은 ${say('왼쪽 위 코너')}${d.t?`에서 ${kan(d.t)} 내려온 자리`:''}입니다.`.replace('내려온',FHU.pose()?'떨어진':'내려온'),
 guide:()=>`<div class="box"><h3>1쿠션을 정하는 순서</h3><ol><li>${say('위 장쿠션')} 쪽 코너가 0입니다. ${say('왼쪽 단쿠션')}의 <b class="c-gold">출발수</b>는 한 칸에 10이고 ${say('왼쪽 아래 코너')}가 40입니다.</li><li>장쿠션에서 출발하면 코너 40에서 <b>두 칸마다 10</b>씩 늘어납니다. 두 칸이 50, 네 칸이 60, 여섯 칸이 70입니다.</li><li>그 절반이 ${say('오른쪽 단쿠션')}의 <b class="c-red">1쿠션수</b>입니다. 출발 60이면 30을 칩니다.</li></ol></div>
  <div class="box"><h3>칸으로 세는 법</h3><ul><li>코너에서 출발하면 마주 보는 단쿠션의 <b>한가운데</b>를 칩니다.</li><li>출발이 장쿠션으로 두 칸 갈 때마다 1쿠션은 반 칸씩 옮깁니다.</li></ul></div>`+find('60과 30','70과 35','65와 32.5'),
 note:()=>`<div class="box"><h3>알아 둘 점</h3><ul><li>세워치기, 앞돌리기, 좁은 비껴치기에 씁니다. 1적구를 맞고 나가는 선으로 출발수를 읽습니다.</li><li>3팁은 천과 공을 많이 탑니다. 세 칸보다 길거나 짧을 수 있으니 치는 당구대에서 확인하세요.</li><li>출발 70처럼 1쿠션이 가까우면 부드럽게 칩니다. 세게 치거나 찍어 치면 짧아집니다.</li></ul></div>`,
 src:[['방수좋아 당구TV','rLNX-gIsvjM','10~70 라인, 1팁에 한 칸'],['뽠주TV 141화','aE0rZ-K6Pb0','라인 두 개로 찾기, 세워치기 응용'],['뽠주TV 256화','49OfO6LAwDM','코너에서 가운데를 치는 앞돌리기'],['양빵당구','CVs1GGROYgw','하프 라인의 기본']]});
})();
