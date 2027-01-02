// ===== 더블쿠션 (장쿠션 → 마주 보는 장쿠션 → 단쿠션) =====
// 2026-12-29 추가. 화면 틀은 dh.js의 LINEKIT을 함께 쓴다. 근거는 레슨 영상의 말을 직접 읽고 서로 맞춰 본 것(2026-12-29)
//  하프 방식(빈쿠션, 무회전): 1쿠션 = (출발 + 2쿠션) ÷ 2, 1팁마다 1쿠션 2.5. 오른쪽 코너가 0, 세 자리 모두 한 칸 10
//   양빵당구 T0Kmw30DgZw가 식과 팁 보정. 뽠주TV F3Y_ZExCEEU(8칸 24, 7칸 22…)와 tOXDB2HnfD0·wY9ZRgTxoek(80→44·48·52, 70→38·41·44…)의 숫자가 이 식과 같은 자리
//  파이브 앤 하프 방식(빈쿠션, 회전): 1쿠션 = 출발 + 2쿠션값. 코너 0, 한 칸 5. 팁 = 4 − 기울기 칸, 2팁 아래로는 안 내려감
//   양빵당구 gAOwsRg6Rd0, 초이스연구소 MX9zp0Zpgas, 필승당구레슨 Vhz0C5Jwixs(반 칸 3, 한 칸 7). 출발 60부터는 한 칸을 5·7·10으로 다르게 가르쳐 뺐다
//  기울기 방식(1적구 먼저): 1적구 맞은편에서 무회전으로 가는 칸 + 팁마다 늘어나는 칸
//   필승당구레슨 b17E32pEx80(표 전체), 양빵당구 Xn9iZH83Usc(2칸→0, 4칸→1이 같음)
//  1적구가 쿠션에서 떨어진 배치(v2.15): 필승당구레슨 lctxir_-gEY·7w8EZlHHBT4. 공 맞은편부터 3팁이 기울기 칸, 1팁에 한 칸
//  v2.16: 붙은 공의 표를 그대로 쓰던 것을 위 규칙으로 바꿈(12-29 사용자 지적: 무회전·1팁이 너무 멀리 감). 엔진과 차이 평균이 줄어듦
//  v2.46: 떨어진 공의 3칸(0·1·2·3)은 강의 값이 아니라 위 규칙에서 짐작한 것이었고, 같은 두께에서는 엔진도 붙은 공과 떨어진 공이 같아 한 표로 합침(2027-01-02 사용자 지적과 선택)
//  v2.17: 두께를 (기울기 − 1)/8로 바꿈(12-29 사용자 지적: 기울기 2칸을 곧게 보내려면 1/8, 3팁이 2칸이니 2팁은 1.4칸). 양빵당구 Xn9iZH83Usc가 2·3·4칸에 1·2·3/8로 같고,
//   엔진에서 수구가 1쿠션에 수직으로 들어가는 두께도 0.8~1.0, 1.5~2.0, 2.3~3.1(/8). 앞의 2/8·2.5/8·3/8은 필승당구레슨 b17E32pEx80의 두께
// 엔진과 비교(세기 3300, 무회전 하프): 2쿠션 차이 평균 1 남짓, 3쿠션은 강의 표와 0.4칸 안
const DCR=(()=>{const MOVE={2:[0,.7,1.4,2],3:[.5,1.3,2.2,3],4:[1,2,3,4]};return{
 half:(s,c,t=0)=>(s+c)/2+2.5*t,
 five:(s,k)=>s+k,                         // k: 2쿠션값(코너 0, 한 칸 5)
 slope:(s,k)=>s/5-2-(s+k)/10,             // 출발~1쿠션이 옆으로 간 칸
 tip:n=>Math.max(2,Math.min(3,Math.round((4-n)*2)/2)), // 이 앱은 3팁이 미스큐 한계
 move:(n,t)=>MOVE[n][t], // 무회전 (기울기 − 2)/2칸, 3팁 기울기 칸, 그 사이를 팁으로 고르게. 붙은 공과 떨어진 공이 같다(엔진도 같음, v2.46)
 thick:{2:'1/8',3:'2/8',4:'3/8'}}})();
if(typeof module!=='undefined')module.exports=DCR;
if(typeof registerSystem==='function')(()=>{
const{GOLD,screen,ops,place,inside,near,pick,shuf,clamp,tipBox}=LINEKIT,say=FHU.say,POW=SPEEDS[1],{TIP}=FHU;
const YEL='#ffd84d',PNK='#ff9d94',PUR='#e3b8ff',GRN='#5fe08a',SKY='#9be7ff',DARK='rgba(12,16,24,.86)',INK='#15171a',NOSE=R+1.5;
const n1=v=>String(Math.round(v*10)/10),tn=t=>t===0?'무회전':t%1?Math.floor(t)+'팁 반':t+'팁',kan=v=>v===0?'0칸':Math.abs(v-.5)<.01?'반 칸':n1(v)+'칸';
const far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),TXT=t=>t===0?'12시 무회전':`${tn(t)} · ${Math.floor(t)}시${t%1?' 반':''}`,CLK=t=>({clk:t,up:t?0:3,text:TXT(t)});
// ----- 공의 길: 엔진으로 굴리되, 2쿠션이 강의의 자리(x)에 닿도록 회전만 조금 맞춘다. 위 장 → 아래 장 → 오른쪽 단이 아니면 null -----
function touches(r){const o=[];let i=0;for(const L of r.rails.slice(0,3)){for(;i<r.path.length;i++){const[x,y]=r.path[i];if([y<NOSE,x>W-NOSE,y>H-NOSE,x<NOSE][L]){o.push(i++);break}}}return o}
const memo=new Map();
function track(key,b,ang,t,want,obs=[],pow=POW){key=key+[Math.round(b.x),Math.round(b.y)];if(memo.has(key))return memo.get(key);
 const run=sd=>{const r=fast(b,ang,pow,sd,3-Math.sqrt(9-sd*sd),obs,130,true,true);if(!r||!r.path||obs.length&&(r.first!==0||r.info.cushBefore!==0)||r.rails.slice(0,2).join('')!=='02')return null;const c=touches(r);return c.length<2?null:{r,c,sd,d:r.path[c[1]][0]-want}};
 const s0=t?TIP(t)[0]:0;let out=null,z=run(s0);const ok=z=>z&&Math.abs(z.d)<10;
 if(!ok(z)){let lo=null,hi=null;for(let k=0;k<=30&&!(lo&&hi);k++)for(const g of k?[1,-1]:[1]){const sd=s0+g*k*.06;if(Math.abs(sd)>3)continue;const v=run(sd);if(!v)continue;if(v.d<0){if(!lo||Math.abs(sd-s0)<Math.abs(lo.s-s0))lo={s:sd}}else if(!hi||Math.abs(sd-s0)<Math.abs(hi.s-s0))hi={s:sd}}
  z=null;if(lo&&hi)for(let k=0;k<14;k++){const m=(lo.s+hi.s)/2,v=run(m);if(!v)break;z=v;if(ok(v))break;v.d<0?lo.s=m:hi.s=m}}
 if(ok(z)&&z.r.rails[2]===1&&z.c.length===3){const p=z.r.path,[,i2,i3]=z.c,a=p[i2],n=p[i3],seg=(q,u,v)=>{const x=v[0]-u[0],y=v[1]-u[1],k=clamp(((q[0]-u[0])*x+(q[1]-u[1])*y)/(x*x+y*y),0,1);return Math.hypot(q[0]-u[0]-x*k,q[1]-u[1]-y*k)};
  // 3쿠션 뒤에 빨간 공을 놓는다: 앞에서 지나간 길에 닿지 않는 가장 가까운 자리
  let w=null;for(let j=i3+1;j<p.length&&!w;j++){const u=p[j-1],v=p[j],L=Math.hypot(v[0]-u[0],v[1]-u[1]);if(L<1)continue;const dx=(v[0]-u[0])/L,dy=(v[1]-u[1])/L;
   for(let s=0;s<L;s+=8){const q=[u[0]+dx*s,u[1]+dy*s],e=[q[0]+dx*2*R,q[1]+dy*2*R];if(Math.hypot(q[0]-n[0],q[1]-n[1])>5*D)break;if(e[0]<R+4||e[0]>W-R-4||e[1]<R+4||e[1]>H-R-4)continue;
    if(seg(e,a,n)>2*R+14&&seg(e,p[z.c[0]],a)>2*R+14&&obs.every(o=>Math.hypot(o.x-e[0],o.y-e[1])>3*R)){w={q,e,j};break}}if(v[1]<NOSE||v[1]>H-NOSE)break}
  const up=(H-n[1])/D;if(w&&up<=3.75)out={path:[...p.slice(0,w.j),w.q],red:{x:w.e[0],y:w.e[1]},up,used:s0,sd:z.sd}}
 if(!out&&obs.length&&ok(z))out={path:z.r.path.slice(0,z.c[1]+1),red:null}; // 기울기 방식: 단쿠션까지 못 가면 2쿠션까지만 보여 준다
 memo.set(key,out);return out}
// ----- 그리기 -----
const at=(q,p)=>[p.x<0?q.X(0)-q.o:p.x>W?q.X(W)+q.o:q.X(p.x),p.y<0?q.Y(0)-q.o:p.y>H?q.Y(H)+q.o:q.Y(p.y)],tag=(q,p,t,bg,fg,big)=>q.tag(...at(q,p),t,bg,fg,big);
LINEKIT.px.dc={track};
const foot=x=>({x,y:H+DF}),head=x=>({x,y:-DF});
const TABS=[['dc-half','하프','빈쿠션'],['dc-five','5½','빈쿠션'],['dc-tilt','기울기','붙은 공'],['dc-off','떨어진 공','기울기']];
const nearN=(A,v,f)=>A.length?A.reduce((a,z)=>f(z)<f(a)?z:a):null;
// ----- 빈쿠션 두 화면. s 출발, c 2쿠션값, t 팁 -----
const HALF={id:'dc-half',S:[80,70,60,50,40,30,20],C:[5,10,15,20,25],T:[0,1,2],SX:s=>W-s/10*D,CX:c=>W-c/10*D,first:(s,c,t)=>DCR.half(s,c,t),
 eq:(s,c,t)=>FHU.eq(`1쿠션 ${n1(DCR.half(s,c,t))}`,`(출발 ${n1(s)}`,`+ 2쿠션 ${c})`,`÷ 2`,t&&`+ ${t}팁 × 2.5`),atS:p=>(W-p.x)/D*10,atC:p=>(W-p.x)/D*10,smin:15,smax:84};
const FIVE={id:'dc-five',S:[30,35,40,45,50],C:[5,10,15],T:null,SX:s=>(50-s)/5*D,CX:c=>W-c/5*D,first:(s,c)=>DCR.five(s,c),
 eq:(s,c)=>FHU.eq(`1쿠션 ${n1(s+c)}`,`출발 ${n1(s)}`,`+ 2쿠션값 ${c}`),atS:p=>50-p.x/D*5,atC:p=>(W-p.x)/D*5,smin:24,smax:50};
const FX=f=>W-f/10*D,atF=p=>(W-p.x)/D*10;
function bank(o){const M=o.M,tipOfS=(s,c,t)=>M.T?t||0:DCR.tip(DCR.slope(s,c));
 const onL=(s,f,u)=>({x:M.SX(s)+(FX(f)-M.SX(s))*u,y:H+DF-(H+2*DF)*u}),ballAt=(s,f)=>place(u=>onL(s,f,u),.06);
 const start=(b,f)=>{const a=FX(f),dy=b.y+DF;return M.atS({x:a+(b.x-a)*(H+2*DF)/dy})};            // 수구와 1쿠션을 이은 선의 출발수
 const aim=(b,s)=>{const x=M.SX(s),dy=H+DF-b.y;return atF({x:x+(b.x-x)*(H+2*DF)/dy})};              // 출발 s와 수구를 이은 선의 1쿠션수
 const need=(b,c)=>{let a=0,z=80,g=f=>f-M.first(start(b,f),c,0);if(g(a)*g(z)>0)return null;for(let i=0;i<40;i++){const m=(a+z)/2;g(a)*g(m)<=0?z=m:a=m}return(a+z)/2};
 const go=(s,c,t,b)=>{const f=M.first(s,c,t);b=b||ballAt(s,f);if(!b)return null;const q=tipOfS(s,c,t),r=track(M.id+[s,c,q],b,Math.atan2(-DF-b.y,FX(f)-b.x),q,clamp(M.CX(c),R,W-R));return r&&{...r,b,f,t:q}};
 const whole=z=>M.first(z.s,z.c,z.t)%1===0; // 문제는 1쿠션이 정수로 떨어지는 조합만(12-31 사용자: 소수까지 엄격할 필요 없음)
 const all=[];for(const s of M.S)for(const c of M.C)for(const t of M.T||[0])if(c<s)all.push({s,c,t});let good=null;const list=()=>good||(good=all.filter(z=>go(z.s,z.c,z.t)));
 const set=(d,w)=>{const z=nearN(list(),0,a=>Object.keys(w).reduce((n,k)=>n+Math.abs(a[k]-w[k])*1000,0)+Math.abs(a.s-d.s)*(w.c!=null||w.t!=null?4:1)+Math.abs(a.c-d.c)*2+Math.abs(a.t-d.t)*8);if(z)Object.assign(d,z)};
 const rail=(q,s,f,c,bare)=>{q.band([at(q,foot(M.SX(M.S[0]))),at(q,foot(M.SX(M.S[M.S.length-1])))],'rgba(255,216,77,.28)');
  const no=M===HALF?c:null;if(!bare){for(const v of M.S)if((s==null||Math.abs(v-s)>4)&&(no==null||Math.abs(v-no)>5.5))tag(q,foot(M.SX(v)),String(v),DARK,YEL);
  if(M===FIVE)for(const v of[0,...M.C])if(v!==c)tag(q,foot(M.CX(v)),String(v),DARK,PUR);
  for(let v=10;v<=70;v+=10)if(f==null||Math.abs(v-f)>4.5)tag(q,head(FX(v)),String(v),DARK,PNK)}
  if(s!=null)tag(q,foot(M.SX(s)),n1(s),YEL,INK,true);if(c!=null)tag(q,foot(M.CX(c)),n1(c),PUR,INK,true);if(f!=null)tag(q,head(FX(f)),n1(f),PNK,INK,true)};
 const grips=(q,s,f,c)=>{if(M.SX(s)>R&&M.SX(s)<W-R)q.grip(M.SX(s),H,0,-1,YEL);if(c!=null)q.grip(clamp(M.CX(c),R,W-R),H,0,-1,PUR);q.grip(clamp(FX(f),R,W-R),0,0,1,PNK)};
 const guess=(q,s,f)=>q.line([foot(M.SX(s)),head(FX(f))],'rgba(255,255,255,.75)',2);
 screen({id:o.id,name:o.name,tag:o.tag,head:o.head,sub:o.sub,group:'더블쿠션',navName:'더블쿠션 방식',tabs:TABS,up:M.T?3:0,clk:2,tipText:TXT(0),src:o.src,
  tipOf:(d,it,r)=>it&&it.kind==='tip'&&!r?{text:'몇 팁?'}:it&&!r&&!M.T&&it.kind!=='two'?{...CLK(it.tp)}:CLK(it?it.tp:tipOfS(d.s,d.c,d.t)),
  init(d){if(!list().some(a=>a.s===d.s&&a.c===d.c&&a.t===(d.t||0)))Object.assign(d,o.z0)},
  path:d=>go(d.s,d.c,d.t).path,act(d,a){if(a.t==null)return false;set(d,{t:+a.t});return true},best:q=>`1쿠션 ${n1(q.ans)}`,
  // 고른 선으로 쳤을 때 빨간 공이 맞는지(v2.32): 정답 선과 똑같은 당점으로 엔진에서 굴려 본다. 세기는 1할쯤 달라도 되는 것으로 본다
  hit(it,f){const g=go(it.s,it.c,it.t,it.b),b=it.b;if(!g)return{ok:false};for(const k of[1,.95,1.05,.9,1.1]){const r=fast(b,Math.atan2(-DF-b.y,FX(f)-b.x),POW*k,g.sd,3-Math.sqrt(9-g.sd*g.sd),[it.red],130,true,true),i=r&&r.info;if(!i||r.first!==0||i.cushBefore<3)continue;
   const n=r.path.findIndex(p=>Math.hypot(p[0]-i.ghost[0],p[1]-i.ghost[1])<1);return{ok:true,path:r.path.slice(0,n+1)}}return{ok:false}},
  base:[foot(M.SX(o.z0.s)),head(FX(M.first(o.z0.s,o.z0.c,0)))],
  learn:d=>{const g=go(d.s,d.c,d.t);return`${M.T?`<div class="seg" role="group" aria-label="당점" style="grid-template-columns:repeat(3,minmax(0,1fr))">${M.T.map(t=>`<button data-t="${t}" aria-pressed="${t===d.t}">${tn(t)}</button>`).join('')}</div>`:''}<div class="res" aria-live="polite" style="margin-top:8px;min-height:44px"><b class="big">${M.eq(d.s,d.c,d.t)}</b>${o.say(d,g)}</div><p style="margin:4px 0 0;font-size:13px;color:var(--mute);text-align:center">출발, 1쿠션, 2쿠션의 세모를 손으로 끌어 옮깁니다.</p>`},
  grab(m,p){const f=p.y<D*.85,l=p.y>H-D*.75;if(!f&&!l)return null;if(m.d){if(f)return{k:'f'};return{k:Math.abs(p.x-M.SX(m.d.s))<=Math.abs(p.x-M.CX(m.d.c))?'s':'c'}}
   const now=start(m.q.b,m.f),a=atF(p),c=M.atS(p);return f?{k:'f',off:Math.abs(m.f-a)<4?m.f-a:0}:{k:'s',off:Math.abs(now-c)<6?now-c:0}},
  drag(h,p,d){if(h.k==='c')set(d,{c:near(M.C,M.atC(p))});else if(h.k==='s')set(d,{s:near(M.S,M.atS(p))});
   else{const v=atF(p),z=nearN(list().filter(a=>a.t===d.t),0,a=>Math.abs(M.first(a.s,a.c,a.t)-v)*20+Math.abs(a.c-d.c)*3+Math.abs(a.s-d.s)*.1);if(z)Object.assign(d,z)}},
  move(h,p,q){const v=h.k==='f'?atF(p)+h.off:aim(q.b,M.atS(p)+h.off);return clamp(Math.round(v*2)/2,0,75)},
  dir(d,it,f){const z=d||it;return f!=null?[it.b,head(FX(f))]:[foot(M.SX(z.s)),head(FX(M.first(z.s,z.c,z.t)))]},
  drawLearn(q,d,me){const g=go(d.s,d.c,d.t);guess(q,d.s,g.f);if(me.shown)q.way(g.path,GRN);rail(q,d.s,g.f,d.c);q.red([g.red.x,g.red.y]);grips(q,d.s,g.f,d.c);return{b:g.b,key:o.id+[d.s,d.c,d.t],soon:[g.path],balls:[g.red]}},
  drawQuiz(q,it,f,r,me){const ln=it.kind==='line',from=it.kind==='from'&&!r;
   if(it.adv&&!r){const k=it.kind;if(ln){const s=start(it.b,f);q.line([foot(M.SX(s)),head(FX(f))],'#fff',2.5);rail(q,null,null,it.c,true);if(s>M.smin-8&&s<M.smax+4)grips(q,s,f)}
    else{if(k==='tip'||k==='cback')guess(q,it.s,it.f);rail(q,from?null:it.s,k==='aim'||k==='turn'?null:it.f,k==='cback'?null:it.c,true)}}
   else if(ln&&!r){const s=start(it.b,f);q.line([foot(M.SX(s)),head(FX(f))],'#fff',2.5);const on=s>M.smin-8&&s<M.smax+4;rail(q,on?Math.round(s):null,Math.round(f),it.c);if(on)grips(q,s,f)}
   else{if(it.kind==='tip'||r)guess(q,it.s,it.f);if(r&&ln&&(!r.ok||r.near)){const s=start(it.b,f);q.line([foot(M.SX(s)),head(FX(f))],r.ok?GOLD:'#ff6a5c',2.5,[9,6])}
    if(r&&me.shown)q.way(it.path,GRN);rail(q,it.s,r||it.kind==='tip'&&!M.T?it.f:null,it.kind==='two'&&!r?null:it.c)}
   q.red([it.red.x,it.red.y]);return{b:from?null:it.b,key:o.id+'q'+me.q.i,soon:[it.path],balls:[it.red]}},
  deal(){const out=[],bag=shuf([...list()]),take=f=>{const i=bag.findIndex(f);return bag.splice(i<0?0:i,1)[0]};
   const add=(z,x)=>{const g=go(z.s,z.c,z.t,x.b);if(!g)return false;out.push({...z,...x,b:g.b,f:g.f,tp:g.t,path:g.path,red:g.red});return true},opt=(a,A)=>[...new Set([a,...shuf(A).filter(v=>v>0)])].slice(0,4).sort((x,y)=>x-y);
   for(let i=0;i<2;i++){const z=take(a=>!a.t&&!out.some(b=>b.c===a.c));add(z,{kind:'two',o:M===HALF?[...new Set([z.c,z.c+8,z.c>8?z.c-8:z.c+16])].sort((a,b)=>a-b):[5,10,15],ans:z.c,ask:'빨간 공을 맞히려면 2쿠션값은?',why:`${say('아래 장쿠션')} ${z.c}에 닿으면 단쿠션을 맞고 빨간 공으로 갑니다.`})}
   for(let i=0;i<3;i++){const z=take(a=>!a.t&&whole(a)),f=M.first(z.s,z.c,0);add(z,{kind:'aim',o:opt(f,M===HALF?[f-5,f+5,f+10,f-10,z.s/2]:[f+5,f+10,f-10,z.s-z.c]),ans:f,ask:`출발 ${z.s}, 2쿠션값 ${z.c}. 1쿠션은?`,why:M.eq(z.s,z.c,0)+'입니다.'})}
   for(let i=0;i<2;i++)o.tipQ(take,add,opt,tipOfS);
   for(let k=0;out.length<10&&k<400;k++){const s=M.smin+4+Math.floor(Math.random()*(M.smax-M.smin-8)),c=pick(M.C);if(c>=s||!whole({s,c,t:0})||out.some(z=>z.kind==='line'&&Math.abs(z.s-s)<3))continue;const f=M.first(s,c,0),b=onL(s,f,.2+Math.random()*.35);if(!inside(b)||b.x<R+40)continue;const F=need(b,c);if(F==null||Math.abs(F-f)>.6)continue;
    add({s,c,t:0},{kind:'line',b,ans:f,tol:1.5,f0:clamp(Math.round(f+pick([-1,1])*(6+Math.random()*4)),2,72),ask:`2쿠션값 ${c}에 보내는 선을 찾으세요`,why:M.eq(s,c,0)+'입니다.'})}
   return out},
  // 심화: 숫자 없이 끝자리가 있는 출발. o.mix = [계산, 거꾸로 2쿠션, 회전, 거꾸로 출발] 개수, 나머지는 선 찾기(허용 1)
  hard(){const out=[],used=new Set(),A=M.smin+7,B=M.smax-(M===HALF?6:1),D5=M===HALF?5:2.5;
   const add=(x,s,c,t,b)=>{const g=go(s,c,t,b);if(!g||!g.red)return false;used.add(s);out.push({s,c,t,...x,b:g.b,f:g.f,tp:g.t,path:g.path,red:g.red});return true};
   const fill=(n,mk,any)=>{for(let to=out.length+n,k=0;out.length<to&&k<600;k++){const s=A+Math.floor(Math.random()*(B-A+1)),c=pick(M.C);if(s%5&&c<s-8&&!used.has(s)&&(any||whole({s,c,t:0})))mk(s,c)}},[a,b,c3,d]=o.mix;
   fill(a,(s,c)=>{const f=M.first(s,c,0);add({kind:'aim',o:ops(f,shuf([f-5,f+5,f+10,f-10])),lab:n1,ans:f,ask:`출발 ${s}, 2쿠션값 ${c}. 1쿠션은?`,why:M.eq(s,c,0)+'입니다.'},s,c,0)});
   fill(b,(s,c)=>{const f=M.first(s,c,0);add({kind:'cback',o:ops(c,shuf([c-D5,c+D5,c+2*D5,c-2*D5,c+3*D5])),lab:n1,ans:c,ask:`출발 ${s}에서 1쿠션 ${FHU.jo(n1(f),'을','를')} 치면 2쿠션값은?`,why:M===HALF?`${n1(f)} × 2 − ${s} = ${c}입니다.`:`${f} − ${s} = ${c}입니다.`},s,c,0)});
   fill(c3,(s,c)=>{if(M===HALF){const t=(s+c)%2?1:2,f=M.first(s,c,t);add({kind:'turn',o:ops(f,shuf([f-3,f+3,f+5,f-5])),lab:n1,ans:f,ask:`출발 ${s}, 2쿠션값 ${c}. ${tn(t)}을 줄 때 1쿠션은?`,why:`${M.eq(s,c,t)}입니다.`},s,c,t)}
    else{const n=DCR.slope(s,c),t=DCR.tip(n),e=4-n;if(e>=2&&e<=3&&Math.abs(e-t)>.15||out.some(q=>q.kind==='tip'&&q.ans===t))return;const m=n1(Math.max(0,n));add({kind:'tip',o:[2,2.5,3],lab:tn,ans:t,ask:`출발 ${s}, 1쿠션 ${s+c}. 회전은?`,why:n<1?'기울기가 1칸보다 작아 최대인 3팁입니다.':`기울기 ${m}칸, 4에서 빼면 ${n1(e)}${e<2?'이지만 2팁 아래로는 줄이지 않습니다.':`이므로 ${tn(t)}입니다.`}`},s,c,0)}},true);
   fill(d,(s,c)=>{const f=M.first(s,c,0);add({kind:'from',o:ops(s,shuf([s-5,s+5,s+10,s-10])),ans:s,ask:`1쿠션 ${n1(f)}${FHU.ro(+n1(f))} 2쿠션값 ${c}에 보내는 출발은?`,why:M===HALF?`${n1(f)} × 2 − ${c} = ${s}입니다.`:`${f} − ${c} = ${s}입니다.`},s,c,0)});
   for(let k=0;out.length<10&&k<20;k++)fill(1,(s,c)=>{const f=M.first(s,c,0),b=onL(s,f,.2+Math.random()*.35);if(!inside(b)||b.x<R+40)return;const F=need(b,c);if(F==null||Math.abs(F-f)>.4)return;
    add({kind:'line',ans:f,tol:1,f0:clamp(Math.round(f+pick([-1,1])*(6+Math.random()*4)),2,72),ask:`2쿠션값 ${c}에 보내는 선을 찾으세요`,why:M.eq(s,c,0)+'입니다.'},s,c,0,b)});
   return shuf(out)},
  calc:d=>{const t=d.t||0,g=go(d.s,d.c,t,d.b)||go(d.s,d.c,t),f=g.f,sl=DCR.slope(d.s,d.c),h=M===HALF;return{read:[`출발 ${n1(d.s)}, 2쿠션값 ${d.c}`,h?`${say('오른쪽')} 코너가 0이고 한 칸에 10입니다. 출발과 2쿠션을 모두 ${say('아래 장쿠션')}에서 읽습니다.`:`${FHU.atStart(d.s)} 2쿠션값은 ${say('오른쪽 아래 코너')}가 0이고 한 칸에 5입니다.`],calc:[M.eq(d.s,d.c,t),h?`1쿠션 = (출발 + 2쿠션) ÷ 2${t?' + 팁마다 2.5':''}입니다.`:'1쿠션 = 출발 + 2쿠션값입니다.'],thick:FHU.NOTHICK,
    tip:[TXT(g.t),h?(t?`회전을 ${t}팁 주는 만큼 1쿠션에 2.5 × ${t} = ${n1(2.5*t)}를 더했습니다.`:'들어간 만큼 나오게 좌우 회전을 주지 않습니다.'):`출발에서 1쿠션까지 옆으로 ${kan(Math.round(sl*10)/10)} 갑니다. 4 − ${n1(sl)} = ${n1(4-sl)}${4-sl>3?'이지만 최대인 3팁으로 칩니다':4-sl<2?'이지만 2팁 아래로는 줄이지 않습니다':`이므로 ${tn(g.t)}입니다`}.`],
    first:[`${n1(f)} = ${say('위 장쿠션')} ${FHU.kan2(f/10)}`,`${say('오른쪽 위 코너')}가 0이고 한 칸에 10입니다. 틀의 포인트를 겨냥합니다.`],land:[`2쿠션 ${FHU.kan2(d.c/(h?10:5))}, 3쿠션 ${kan(Math.round(g.up*2)/2)}쯤`,`둘 다 ${say('오른쪽 아래 코너')}에서 셉니다. 3쿠션은 ${say('오른쪽 단쿠션')}입니다.`]}},
  guide:()=>o.guide()+o.tip()+o.note()})}
const cols=(A,n)=>`<div style="display:grid;grid-template-columns:repeat(${n},minmax(0,1fr));text-align:center;font-size:13px;margin-top:6px;gap:4px 0">${A.map(([a,b])=>`<div>${a}<br><b style="font-size:16px">${b}</b></div>`).join('')}</div>`;
const PICKBOX=()=>`<div class="box"><h3>어떤 방식을 고를까</h3><ul><li><b>하프</b>: 회전 없이 치는 기본입니다. 수구가 멀고 앞이 비어 있을 때 가장 정확합니다.</li><li><b>파이브 앤 하프</b>: 수구가 ${say('왼쪽')} 멀리 있어 회전을 주고 가볍게 칠 때 씁니다. 익숙한 숫자를 그대로 씁니다.</li><li><b>기울기</b>: 1적구를 먼저 맞히고 더블쿠션으로 갈 때 씁니다. 1쿠션 숫자 대신 회전만 고릅니다.</li></ul></div>`;
const TWO=()=>`<div class="box"><h3>2쿠션 자리 정하기</h3><ol><li>1쿠션에 닿을 자리를 먼저 어림합니다.</li><li>단쿠션이 없다고 보고 공이 계속 간다면 ${say('위 장쿠션')}의 어디로 갈지 떠올립니다.</li><li>그 두 자리의 <b>한가운데</b>와 마주 보는 곳이 2쿠션입니다. 마주 보는 두 장쿠션에서는 들어간 만큼 나오기 때문입니다.</li></ol></div>`;
bank({mix:[2,2,2,1],M:HALF,id:'dc-half',tag:'더블 하프',name:'더블쿠션 · 하프 방식',head:'<b>더블쿠션</b> 하프 방식',sub:'출발과 2쿠션을 더해 반으로 나누면 1쿠션입니다.',z0:{s:60,c:10,t:0},
 say:(d,g)=>`3쿠션은 ${say('오른쪽 아래 코너')}에서 ${kan(Math.round(g.up*2)/2)}쯤입니다.`,
 tipQ(take,add,opt){const z=take(a=>a.t>0&&DCR.half(a.s,a.c,a.t)%1===0),f=DCR.half(z.s,z.c,z.t);add(z,{kind:'turn',o:opt(f,[f-3,f+3,f+5,f-5]),lab:n1,ans:f,ask:`출발 ${z.s}, 2쿠션값 ${z.c}. ${tn(z.t)}을 줄 때 1쿠션은?`,why:`${HALF.eq(z.s,z.c,z.t)}입니다.`})},
 guide:()=>`<div class="box"><h3>1쿠션을 정하는 순서</h3><ol><li>${say('오른쪽')} 코너를 0으로 놓고 두 장쿠션을 한 칸에 10씩 셉니다.</li><li>수구의 <b class="c-gold">출발수</b>와 보내려는 <b style="color:light-dark(#7a3fb0,#e3b8ff)">2쿠션값</b>을 더합니다.</li><li>합의 <b>절반</b>이 <b class="c-red">1쿠션수</b>입니다. (60 + 10) ÷ 2 = 35입니다.</li></ol><p style="margin:6px 0 0">2쿠션이 0이면 코너로 가는 보통 하프입니다. 거기서 2쿠션을 당겨 코너를 돌지 않게 만든 것이 더블쿠션입니다.</p></div>${TWO()}
  <div class="box"><h3>멀리 도착할수록 이렇게 바뀝니다</h3><p>출발수에 따라 1쿠션을 이만큼 더하면 3쿠션이 ${say('오른쪽 단쿠션')}에서 <b>한 칸씩</b> 짧아집니다. 하프값(출발의 절반)에서 시작합니다.</p>${cols([[80,'4'],[70,'3'],[60,'3'],[50,'2']],4)}<p style="margin:6px 0 0">출발 80이면 코너 40, 한 칸 44, 두 칸 48입니다. 출발 40부터는 1만 옮겨도 반 칸씩 달라지니 위의 식으로 정합니다.</p></div>`,
 tip:()=>tipBox('12시 3팁',['기본은 <b>12시 무회전</b>입니다.','앞에 공이 걸려 1쿠션을 옮겨야 하면 회전을 줍니다. 1팁마다 1쿠션을 <b>2.5</b>씩 늘립니다.','1팁은 1시, 2팁은 2시입니다.','2~3레일 가는 세기로 가볍게 칩니다.']),
 note:()=>PICKBOX()+`<div class="box"><h3>알아 둘 점</h3><ul><li>세게 칠수록 코너에서 멀어지며 <b>짧아집니다</b>. 세게 쳐야 하면 1쿠션을 1~2 덜 봅니다.</li><li>빨간 공이 ${say('위 장쿠션')} 쪽 코너에 가까울수록 들어오는 길이 넓어 확률이 높습니다. ${say('아래쪽')} 코너에 붙어 있으면 2쿠션에서 먼저 맞기 쉽습니다.</li><li>출발 10 안쪽은 1만 달라도 크게 벗어나 뺐습니다.</li></ul></div>`,
 src:[['양빵당구 183 더블쿠션 3뱅크','T0Kmw30DgZw','더해서 반으로 나누는 식, 1팁에 2.5, 2쿠션 자리'],['뽠주TV 104화','F3Y_ZExCEEU','출발 10~80에서 반대쪽 코너로 가는 자리'],['뽠주TV 272화','tOXDB2HnfD0','한 칸마다 더하는 수 4·3·2·1'],['뽠주TV 277화','wY9ZRgTxoek','먼 출발의 실전 배치'],['뽠주TV 159화','vohanqguLsI','같은 원리를 기울기로 보는 법']]});
bank({mix:[1,2,2,2],M:FIVE,id:'dc-five',tag:'더블 5½',name:'더블쿠션 · 파이브 앤 하프 방식',head:'더블쿠션 <b>5½</b> 방식',sub:'출발수에 2쿠션값을 더하면 1쿠션입니다.',z0:{s:45,c:5,t:0},
 say:d=>{const n=DCR.slope(d.s,d.c);return`기울기 ${kan(Math.round(n*10)/10)}이라 <b style="display:inline">${tn(DCR.tip(n))}</b>입니다.`},
 tipQ(take,add,opt,tipOfS){const z=take(()=>true),t=tipOfS(z.s,z.c),n=DCR.slope(z.s,z.c);add(z,{kind:'tip',o:[2,2.5,3],lab:tn,ans:t,ask:`출발 ${z.s}, 1쿠션 ${z.s+z.c}. 회전은?`,why:n<1?`기울기가 1칸보다 작아 최대인 3팁입니다.`:`기울기 ${kan(n)}, 4에서 빼면 ${tn(t)}입니다.`})},
 guide:()=>`<div class="box"><h3>1쿠션을 정하는 순서</h3><ol><li><b class="c-gold">출발수</b>는 파이브 앤 하프 그대로입니다. ${say('왼쪽 아래 코너')}가 50, 두 칸마다 10씩 줄어듭니다.</li><li><b style="color:light-dark(#7a3fb0,#e3b8ff)">2쿠션값</b>은 ${say('오른쪽 아래 코너')}가 0이고 한 칸마다 5입니다.</li><li>두 값을 <b>더하면</b> <b class="c-red">1쿠션수</b>입니다. 45 + 5 = 50입니다.</li></ol><p style="margin:6px 0 0">보통은 1쿠션을 출발보다 작게 쳐서 코너를 돌립니다. 여기서는 더 크게 쳐서 돌지 않게 합니다.</p></div>
  <div class="box"><h3>회전은 기울기로 정합니다</h3><p>출발에서 1쿠션까지 옆으로 간 칸 수를 <b>4에서 뺍니다</b>. 칸은 틀의 포인트 기준으로 잽니다.</p>${cols([['1칸까지','3팁'],['1칸 반','2팁 반'],['2칸부터','2팁']],3)}<p style="margin:6px 0 0">곧게 들어갈수록 회전이 많아야 옆으로 가기 때문입니다.</p></div>${TWO()}`,
 tip:()=>tipBox('2시 자리',['2팁은 <b>2시</b>, 3팁은 <b>3시</b>, 2팁 반은 그 가운데입니다.','얇게 맞힐 때는 표대로 3팁까지 줍니다. 두껍게 맞는 배치는 회전이 저절로 더 생겨 1팁을 줄입니다.','길게 밀지 말고 가볍게 툭 칩니다.']),
 note:()=>PICKBOX()+`<div class="box"><h3>알아 둘 점</h3><ul><li>출발이 <b>50보다 크면</b>(단쿠션 쪽) 강의마다 한 칸을 5, 7, 10으로 다르게 봅니다. 그래서 뺐습니다. 그때는 하프 방식이 안전합니다.</li><li>치는 당구대에서 먼저 45 + 5 = 50을 쳐 보고, 한 칸에 닿지 않으면 회전으로 맞추세요. 회전이 많으면 코너 쪽으로 갑니다.</li><li>세게 치면 2쿠션이 코너에서 멀어집니다.</li></ul></div>`,
 src:[['양빵당구 190','gAOwsRg6Rd0','2쿠션 한 칸에 5, 기울기로 회전 정하기'],['초이스연구소 정당법 85','MX9zp0Zpgas','출발에 더하는 식, 한 칸에 5'],['필승당구레슨','Vhz0C5Jwixs','반 칸에 3, 한 칸에 7로 보는 법'],['군호TV','W8Y1rEOqMts','출발과 1쿠션이 같을 때 회전별 도착']]});
// ----- 기울기 방식: 1적구를 먼저 맞힌다. n 기울기 칸, t 팁, c 2쿠션 자리(오른쪽 코너에서 칸) -----
const N=[2,3,4],T=[0,1,2,3],C=[.5,1,1.5],GAP=R+34,GS=[.5,1,1.5,2],LEN=H+2*DF,TH={2:1,3:2,4:3};
const lblT=z=>{const l=lineT(z);return{x:(l.x(H)+l.x(0))/2+D*.3,y:H-D*(geo.rot?.85:.36)}}; // 기울기 글자는 칸을 재는 선 위에
const qOf=z=>z.c+DCR.move(z.n,z.t,z.g),obAt=z=>({x:W-qOf(z)*D,y:z.g?z.g*D:GAP}); // g: 1적구가 위 장쿠션에서 떨어진 칸. 0이면 쿠션 근처
const lineT=z=>{const o=obAt(z),m=Math.hypot(z.n*D,LEN),u=[z.n*D/m,-LEN/m],e={x:o.x+u[1]*R,y:o.y-u[0]*R};return{o,u,e,x:y=>e.x+(e.y-y)*z.n*D/LEN}}; // 수구 중심과 1적구의 맞힐 쪽 끝을 지나는 선
const cueT=z=>{const l=lineT(z),y=H*(z.g>1?.82:.74);return{x:l.x(y),y}};
function goT(z){const l=lineT(z),b=cueT(z);if(!inside(b)||l.x(H+DF)<-DF)return null;const o=l.o,d=far(o,b),k=2*R*(1-TH[z.n]/8),a=Math.atan2(o.y-b.y,o.x-b.x)-Math.asin(k/d),j=Math.sqrt(d*d-k*k)-Math.sqrt(4*R*R-k*k);
 const go=k=>track('t'+[z.n,z.t,z.c,z.g,k],b,a,z.t,clamp(W-z.c*D,R,W-R),[o],SPEEDS[2]*k);let r=go(1);if(z.g&&z.t===3)for(const k of[.93,.86,.8])if(!r||!r.red)r=go(k)||r; // 3팁은 회전을 더 줄 수 없어, 모자라면 조금 느리게 친다(느리면 더 간다)
 if(r&&z.g&&Math.abs(r.used-(z.t?TIP(z.t)[0]:0))>.75)return null; // 떨어진 공: 강의 자리에 보내려고 회전을 많이 고쳐야 하는 배치는 쓰지 않는다
 return r&&{...r,b,o,g:{x:b.x+Math.cos(a)*j,y:b.y+Math.sin(a)*j}}}
let goodT=null;const allT=()=>goodT||(goodT=[0,...GS].flatMap(g=>N.flatMap(n=>T.flatMap(t=>C.map(c=>({n,t,c,g}))))).filter(z=>DCR.move(z.n,z.t,z.g)>=0&&goT(z)));
const hasRed=z=>!!goT(z).red;
const landT=(q,z,on)=>{for(const t of T){const x=W-(qOf(z)-DCR.move(z.n,t,z.g))*D;if(x<W&&t!==on)tag(q,foot(x),String(t),DARK,PUR)}if(on!=null)tag(q,foot(W-z.c*D),on?on+'팁':'무회전',PUR,INK,true)};
// 칸은 틀의 포인트에서 센다. 선과 막대를 포인트 줄(DF)까지 그려야 눈으로 센 칸이 숫자와 같다(12-29 사용자 지적: 날까지만 그려 4칸이 3.5칸으로 보였음)
function drawT(q,z,lab,ref){const l=lineT(z),p=[{x:l.x(H+DF),y:H+DF},{x:l.x(-DF),y:-DF}];q.line(p,SKY,2,[7,6]);if(ref){q.line([{x:l.o.x,y:l.o.y+R},{x:l.o.x,y:H+DF}],'rgba(255,216,77,.75)',2,[3,6])}
 if(lab){q.line(p.map(a=>({x:a.x,y:H-45})),SKY,4);for(const a of p)q.line([{x:a.x,y:H-75},{x:a.x,y:H-15}],SKY,3);q.line([{x:p[1].x,y:-DF},{x:p[1].x,y:H+DF}],'rgba(155,231,255,.35)',1.5,[3,6]);q.float(...at(q,lblT(z)),`기울기 ${z.n}칸`,SKY,INK)}}
const ghost=(q,p)=>q.line([...Array(25)].map((_,i)=>({x:p.x+R*Math.cos(i*Math.PI/12),y:p.y+R*Math.sin(i*Math.PI/12)})),'rgba(255,255,255,.9)',1.5,[3,3]);
const thkAt=z=>{const o=obAt(z);return{x:o.x-D*.95,y:Math.max(o.y,D*(geo.rot?.62:.3))}},thkTag=(q,z)=>q.float(...at(q,thkAt(z)),`두께 ${DCR.thick[z.n]}`,DARK,YEL);
const whyT=z=>{const a=DCR.move(z.n,0),b=DCR.move(z.n,z.t,z.g);return`기울기 ${z.n}칸은 무회전 ${a?kan(a):'제자리'}, ${z.t?`${tn(z.t)}이면 ${kan(b)}`:'그대로 무회전'}입니다.`};
function tilt(o){const off=o.off,listT=()=>o.L||(o.L=allT().filter(z=>!z.g===!off));const setT=(d,cost,free)=>{const z=nearN(listT(),0,z=>cost(z)+(free?0:Math.abs(z.g-(d.g||0))*400));if(z)Object.assign(d,{n:z.n,t:z.t,c:z.c,g:z.g})};
screen({id:o.id,tag:o.tag,name:o.name,head:o.head,sub:o.sub,group:'더블쿠션',navName:'더블쿠션 방식',tabs:TABS,up:3,tipText:TXT(0),
 tipOf:(d,it,r)=>it&&!r&&it.kind!=='c2'?{text:'몇 팁?'}:CLK((it||d).t),
 init(d){if(!listT().some(a=>a.n===d.n&&a.t===d.t&&a.c===d.c&&a.g===d.g))Object.assign(d,listT().find(a=>a.n===3&&a.t===2&&a.c===1&&a.g===(off?1:0)))},
 path:d=>goT(d).path,act(d,a){if(a.t==null)return false;const t=+a.t;setT(d,z=>Math.abs(z.t-t)*100+Math.abs(z.n-d.n)*10+Math.abs(z.c-d.c));return true},base:null,
 learn:d=>`<div class="seg" role="group" aria-label="당점">${T.map(t=>`<button data-t="${t}" aria-pressed="${t===d.t}" ${listT().some(z=>z.n===d.n&&z.t===t&&z.g===d.g)?'':'disabled'} style="padding-left:2px;padding-right:2px">${tn(t)}</button>`).join('')}</div><div class="res" aria-live="polite" style="margin-top:8px;min-height:44px"><b class="big">기울기 ${d.n}칸, ${tn(d.t)} = ${kan(DCR.move(d.n,d.t,d.g))}</b>${off?`노란 공이 ${kan(d.g)} 떨어져 있어도 맞은편부터 셉니다.`:'노란 공 맞은편에서 옮겨 간 칸입니다.'} 두께는 ${DCR.thick[d.n]}, 1쿠션에 곧게 들어갑니다.${hasRed(d)?'':' 단쿠션까지는 닿지 않아 2쿠션까지만 보입니다.'}</div><p style="margin:4px 0 0;font-size:13px;color:var(--mute);text-align:center">보라색 숫자는 팁마다 닿는 자리입니다. 수구, 노란 공, 2쿠션을 끌어 옮깁니다.</p>`,
 grab(m,p){if(!m.d)return null;const d=m.d;const c=[['n',cueT(d)],['q',obAt(d)],['c',{x:W-d.c*D,y:H}]].map(([k,b])=>[k,far(b,p)]).sort((a,b)=>a[1]-b[1])[0];return c[1]<D*.8?{k:c[0],q:qOf(d),o:obAt(d)}:p.y>H-D*.6?{k:'c',q:qOf(d)}:null},
 drag(h,p,d){const q=(W-p.x)/D;if(h.k==='n'){const o=h.o,n=(o.x-p.x)/(p.y-o.y||1)*LEN/D;if(p.y-o.y>D)setT(d,z=>Math.abs(z.n-n)*100+Math.abs(qOf(z)-h.q)*10+Math.abs(z.c-d.c))}
  else if(h.k==='q')setT(d,z=>Math.abs(z.n-d.n)*1000+Math.abs(qOf(z)-q)*20+Math.abs(z.c-d.c)+Math.abs(z.g-p.y/D)*30,off);
  else setT(d,z=>Math.abs(z.n-d.n)*1000+Math.abs(qOf(z)-h.q)*20+Math.abs(z.c-q)*30)}, // 노란 공은 되도록 그대로 두고 회전을 바꾼다
 move:()=>null,
 dir(d,it){const g=goT(d||it);return[g.b,g.g]},
 drawLearn(q,d,me){const g=goT(d);drawT(q,d,true,true);if(me.shown)q.way(g.path,GRN);landT(q,d,d.t);thkTag(q,d);q.ball(g.o,COL.y);g.red&&q.red([g.red.x,g.red.y]);ghost(q,g.g);q.grip(W-d.c*D,H,0,-1,PUR);return{b:g.b,key:'tilt'+[d.n,d.t,d.c,d.g],soon:[g.path],balls:[g.o,...g.red?[g.red]:[]]}},
 drawQuiz(q,it,f,r,me){const g=goT(it),seen=g.red&&(r||it.kind!=='z'&&it.kind!=='c2');if(!it.adv||r)drawT(q,it,r||it.kind!=='n',r||it.kind!=='n');if(r&&me.shown)q.way(g.path,GRN);if(r){landT(q,it,it.t);thkTag(q,it)}else if(it.kind==='t')q.grip(W-it.c*D,H,0,-1,PUR);q.ball(g.o,COL.y);if(seen)q.red([g.red.x,g.red.y]);if(r)ghost(q,g.g);return{b:g.b,key:'tiltq'+me.q.i,soon:[g.path],balls:[g.o,...seen?[g.red]:[]]}},
 deal(){const out=[],bag=shuf([...listT()]),take=f=>{const i=bag.findIndex(f);return bag.splice(i<0?0:i,1)[0]},add=(z,x)=>out.push({...z,...x,path:goT(z).path});
  add(take(()=>true),{kind:'h',o:[1,2,3,4],lab:v=>v+'/8',ans:0});{const z=out[0];z.ans=TH[z.n];z.ask=`기울기 ${z.n}칸. 1쿠션에 곧게 보내는 두께는?`;z.why=`기울기에서 1을 뺀 ${z.ans}/8입니다.`}
  for(const n of shuf([...N]))add(take(z=>z.n===n),{kind:'n',o:N,lab:v=>v+'칸',ans:n,ask:off?'선을 틀까지 늘리면 기울기는?':'수구와 노란 공의 기울기는?',why:`선이 두 장쿠션 사이에서 옆으로 ${n}칸 갑니다.`});
  if(off){for(const n of[2,4,3]){const z=take(z=>z.n===n&&z.t<3&&!out.some(b=>b.kind==='z'&&b.t===z.t)),a=DCR.move(z.n,z.t,z.g);add(z,{kind:'z',o:n===4?[0,1,2,3]:T.map(t=>DCR.move(n,t)),lab:v=>v?kan(v):'제자리',ans:a,ask:`기울기 ${z.n}칸, ${tn(z.t)}이면 몇 칸 옮겨 갈까요?`,why:whyT(z)})}out.push(...shuf(out.splice(-3)))}
  else for(const n of shuf([...N])){const a=DCR.move(n,0);add(take(z=>z.n===n&&z.t===0),{kind:'z',o:[0,.5,1,2],lab:v=>v?kan(v):'제자리',ans:a,ask:`기울기 ${n}칸, 무회전이면 몇 칸 옮겨 갈까요?`,why:a?`노란 공 맞은편에서 ${kan(a)} 갑니다.`:'노란 공 맞은편에 그대로 닿습니다.'})}
  while(out.length<10){const z=take(z=>hasRed(z)&&!out.some(a=>a.kind==='t'&&(a.t===z.t&&(z.t!==1&&z.t!==2)||a.t===z.t&&a.n===z.n)));add(z,{kind:'t',o:T,lab:tn,ans:z.t,ask:`기울기 ${z.n}칸, ${kan(DCR.move(z.n,z.t,z.g))} 옮겨야 합니다. 회전은?`,why:whyT(z)})}
  return out},
 // 심화: 기울기를 알려 주지 않고 선도 그리지 않는다. 두께 3, 회전을 보고 2쿠션 자리 3, 2쿠션을 보고 회전 4
 hard(){const out=[],bag=shuf([...listT()]),take=f=>{const i=bag.findIndex(f);return bag.splice(i<0?0:i,1)[0]},add=(z,x)=>out.push({...z,...x,path:goT(z).path}),has=(k,f)=>out.some(a=>a.kind===k&&f(a));
  for(const n of shuf([...N]))add(take(z=>z.n===n),{kind:'h',o:[1,2,3,4],lab:v=>v+'/8',ans:TH[n],ask:'기울기를 읽고, 1쿠션에 곧게 보내는 두께는?',why:`기울기가 ${n}칸이므로 1을 뺀 ${TH[n]}/8입니다.`});
  const w=z=>`기울기 ${z.n}칸, ${z.t?tn(z.t)+'은':'무회전은'} ${DCR.move(z.n,z.t,z.g)?kan(DCR.move(z.n,z.t,z.g))+' 옮겨 갑니다':'제자리입니다'}. 노란 공 ${n1(qOf(z))}칸 − ${n1(DCR.move(z.n,z.t,z.g))}칸 = ${kan(z.c)}입니다.`;
  for(let i=0;i<3;i++){const z=take(z=>z.t>0&&!has('c2',a=>a.n===z.n));add(z,{kind:'c2',o:[.5,1,1.5,2],lab:kan,ans:z.c,ask:`${tn(z.t)}으로 곧게 치면 2쿠션은 코너에서 몇 칸?`,why:w(z)})}
  while(out.length<10){const z=take(z=>hasRed(z)&&!has('t',a=>a.t===z.t));add(z,{kind:'t',o:T,lab:tn,ans:z.t,ask:'보라색 세모로 보내는 회전은?',why:w(z)})}
  return shuf(out)},
 calc:d=>{const g=goT(d),q=qOf(d),m=DCR.move(d.n,d.t,d.g),e=touches({path:g.path,rails:[0]})[0],x=e!=null&&(W-g.path[e][0])/D;return{read:[`기울기 ${d.n}칸, 노란 공 ${n1(q)}칸, 2쿠션 ${kan(d.c)}`,`기울기는 겨냥선이 두 장쿠션 사이에서 옆으로 간 칸입니다. 노란 공과 2쿠션은 ${say('오른쪽')} 코너에서 셉니다.`],calc:[FHU.eq(`옮겨 갈 ${n1(m)}칸`,`1적구 ${n1(q)}칸`,`− 2쿠션 ${n1(d.c)}칸`),'노란 공 맞은편에서 2쿠션까지 옮겨 가야 하는 칸입니다.'],
   thick:[`${DCR.thick[d.n]}`,`기울기 ${d.n}에서 1을 뺀 ${FHU.jo(d.n-1,'이','가')} 8분의 몇입니다. 1쿠션에 곧게 들어가는 두께입니다.`],tip:[TXT(d.t),`기울기 ${d.n}칸에서는 ${T.map(t=>`${tn(t)} ${n1(DCR.move(d.n,t,d.g))}칸`).join(', ')}을 갑니다. ${n1(m)}칸이 필요하므로 ${tn(d.t)}입니다.`],
   first:x!==false&&[`${say('위 장쿠션')} ${n1(x)}칸쯤`,`곧게 들어가므로 노란 공과 거의 같은 칸입니다. 앱이 굴려서 구한 자리입니다.`],land:[`2쿠션 ${kan(d.c)}`,`${say('아래 장쿠션')}, ${say('오른쪽 아래 코너')}에서 셉니다. ${g.red?'단쿠션을 맞고 빨간 공으로 갑니다.':'이 배치는 단쿠션까지 닿지 않습니다.'}`]}},
 guide:o.guide,src:o.src})}
// 두께 설명: 겹친 공 그림 셋과, 같은 배치에서 두께만 바꾼 무회전 길 셋(엔진)
const thickPic=()=>N.map(n=>{const f=TH[n]/8,x=34+2*18*(1-f);return`<div><svg viewBox="0 0 92 44" style="width:100%;max-width:110px" aria-hidden="true"><circle cx="34" cy="22" r="18" fill="#f2c230"/><circle cx="${x}" cy="22" r="18" fill="#fff" fill-opacity=".82" stroke="#555" stroke-width="1.2"/></svg><br>${n}칸<br><b style="font-size:16px">${n-1}/8</b></div>`}).join('');
let cmpSvg=null;const thickCmp=()=>{if(cmpSvg!=null)return cmpSvg;const o={x:W*.5,y:D},n=2,l=Math.hypot(n*D,LEN),u=[n*D/l,-LEN/l],e={x:o.x+u[1]*R,y:o.y-u[0]*R},b={x:e.x-(H*.72-e.y)*n*D/LEN,y:H*.72},d=far(o,b);
 const P=[[.3,'#ff9d94'],[1,GRN],[2.5,SKY]].map(([t,c])=>{const k=2*R*(1-t/8),a=Math.atan2(o.y-b.y,o.x-b.x)-Math.asin(k/d),r=fast(b,a,SPEEDS[2],0,0,[o],130,true,true);if(!r||!r.path)return'';const i=touches(r)[1];if(i==null)return'';const p=r.path.slice(0,i+1);return`<polyline points="${p.map(q=>q.map(v=>Math.round(v)).join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="13" stroke-linejoin="round"/>`}).join('');
 const x0=o.x-2*D,w=4*D;return cmpSvg=`<svg viewBox="${x0} -40 ${w} ${H+80}" style="display:block;width:100%;max-width:300px;margin:8px auto 0;border-radius:8px" role="img" aria-label="기울기 2칸 무회전에서 두께만 바꾼 세 길"><rect x="${x0}" y="-40" width="${w}" height="${H+80}" fill="#7a4d2b"/><rect x="${x0}" y="0" width="${w}" height="${H}" fill="#2f5fc4"/><line x1="${o.x}" y1="${o.y}" x2="${o.x}" y2="${H}" stroke="#ffd84d" stroke-width="7" stroke-dasharray="10 24"/>${P}<circle cx="${o.x}" cy="${o.y}" r="${R*1.15}" fill="#f2c230"/><circle cx="${b.x}" cy="${b.y}" r="${R*1.15}" fill="#fff"/></svg>`};
const THICK=g=>`<div class="box"><h3>두께는 이렇게 정합니다</h3><p><b>기울기에서 1을 뺀 수가 8분의 몇</b>입니다. 수구가 노란 공을 맞고 1쿠션에 <b>곧게</b> 들어가는 두께입니다.</p><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));text-align:center;font-size:13px;margin-top:6px">${thickPic()}</div><p style="margin:8px 0 0">기울기가 크면 수구가 비스듬히 들어오니, 곧게 세우려면 더 두껍게 맞혀야 합니다.</p>${thickCmp()}<p style="margin:6px 0 0">기울기 2칸을 무회전으로 친 세 길입니다. <b class="c-red">얇으면</b> 가던 쪽으로 더 가고, <b>1/8이면</b>(초록) 노란 공 맞은편에 닿고, <b>두꺼우면</b>(하늘색) 뒤로 나와 덜 갑니다. 기울기 2칸에서는 1/8만 두꺼워져도 반 칸 넘게 덜 갑니다.</p>${g?'':'<p style="margin:6px 0 0">필승당구레슨은 이보다 조금 두꺼운 2/8, 2/8에서 3/8, 3/8을 권합니다. 두껍게 칠 때는 회전을 반 팁쯤 더 봅니다.</p>'}</div>`;
const TABLE=g=>`<div class="box"><h3>옮겨 가는 칸</h3><div style="display:grid;grid-template-columns:1.2fr repeat(4,minmax(0,1fr));text-align:center;font-size:14px;gap:6px 0"><b>기울기</b>${T.map(t=>`<b>${tn(t)}</b>`).join('')}${N.map(n=>`<span>${n}칸</span>`+T.map(t=>`<span>${DCR.move(n,t,g)<0?'뒤로':DCR.move(n,t,g)?kan(DCR.move(n,t,g)):'제자리'}</span>`).join('')).join('')}</div><p style="margin:8px 0 0">3팁이면 <b>기울기와 같은 칸</b>을 갑니다. 무회전은 2, 3, 4칸에서 <b>0, 0.5, 1칸</b>입니다. 그 사이를 팁 수로 고르게 나누면 1팁에 약 0.7, 0.8, 1칸입니다. 쿠션에 붙은 공과 떨어진 공이 같습니다.</p></div>`;
tilt({id:'dc-tilt',tag:'더블 기울기',name:'더블쿠션 · 기울기 방식',head:'더블쿠션 <b>기울기</b> 방식',sub:'기울기로 무회전 자리를 알고 회전으로 옮깁니다.',
 guide:()=>`<div class="box"><h3>회전을 정하는 순서</h3><ol><li><b>기울기</b>를 봅니다. 수구 가운데와 노란 공의 <b>맞힐 쪽 끝</b>을 이은 선이 두 장쿠션 사이에서 옆으로 간 칸 수입니다. 칸은 쿠션 날이 아니라 틀의 <b>포인트 기준으로 잽니다</b>.</li><li>무회전으로 치면 노란 공 <b class="c-gold">맞은편</b>에서 얼마나 가는지 떠올립니다. 2칸은 제자리, 3칸은 반 칸, 4칸은 한 칸입니다.</li><li>보내려는 <b style="color:light-dark(#7a3fb0,#e3b8ff)">2쿠션</b>까지 모자란 만큼 회전을 줍니다.</li></ol></div>
  ${TABLE()}
  ${THICK(0)}${TWO()}`+
  tipBox('12시 3팁',['무회전은 <b>12시</b>, 1팁은 1시, 2팁은 2시, 3팁은 3시입니다.','뱅크샷을 칠 때처럼 가볍고 일정한 세기로 칩니다.','세게 치면 덜 옮겨 갑니다.'])+PICKBOX()+
  `<div class="box"><h3>다른 방법도 있습니다</h3><ul><li><b>321 법칙</b>: 두께 절반, 1팁, 대회전처럼 빠르게 칩니다. 기울기 3칸이면 2칸, 2칸이면 2칸 반, 1칸이면 3칸을 갑니다. 기울기가 작은데 멀리 보낼 때 좋습니다.</li><li><b>빈쿠션에서 기울기 쓰기</b>: 무회전이면 들어간 칸만큼 더 가고, 1팁을 줄 때마다 반 칸 늡니다. 하프 방식과 같은 원리입니다.</li></ul></div>
  <div class="box"><h3>알아 둘 점</h3><ul><li>노란 공이 쿠션에서 떨어져 있어도 숫자는 같습니다. 기울기 재는 법은 <b>「떨어진 공」</b>을 보세요.</li><li>기울기 2칸이면 제자리, 4칸이면 한 칸이라는 무회전 자리는 여러 강의가 같습니다. 1팁에 가는 거리는 반 칸부터 한 칸까지 강의마다 다릅니다.</li><li>기울기 1칸 아래와 5칸 위는 강의마다 두께 기준이 달라 뺐습니다.</li><li>회전마다 옮겨 가는 칸은 사람과 당구대에 따라 다릅니다. 기울기 3칸에서 무회전과 3팁을 먼저 쳐 보고 자기 값을 잡으세요.</li></ul></div>`,
 src:[['필승당구레슨 57화','b17E32pEx80','기울기 2·3·4칸의 무회전 자리와 회전표'],['양빵당구 2468','Xn9iZH83Usc','무회전 자리 확인, 일자로 보내는 두께'],['양빵당구 321','adVPglUEsVs','절반 두께로 빠르게 치는 법'],['뽠주TV 133화','8pYwOi2aAsg','두꺼울 때 달라지는 자리'],['양빵당구 2쿠션 찾기','GAwdj1UPOr8','2쿠션은 한가운데']]});
// ----- 1적구가 위 장쿠션에서 떨어진 배치 -----
tilt({id:'dc-off',off:true,tag:'더블 떨어진 공',name:'더블쿠션 · 1적구가 쿠션에서 떨어진 배치',head:'더블쿠션 <b>떨어진 공</b>',sub:'기울기에서 1을 뺀 두께로 곧게 보내고, 회전으로 옮깁니다.',
 guide:()=>`<div class="box"><h3>노란 공이 쿠션에서 떨어져 있을 때</h3><ol><li>수구 가운데와 노란 공의 <b>맞힐 쪽 끝</b>을 이은 선을 <b>양쪽 틀까지 늘립니다</b>. 두 포인트가 옆으로 벌어진 칸이 기울기입니다.</li><li>노란 공을 쿠션으로 <b>똑바로</b> 붙였다고 보고, 그 <b class="c-gold">맞은편</b>부터 칸을 셉니다. 늘린 선이 닿는 곳부터 세지 않습니다.</li><li><b>두께</b>는 기울기에서 1을 뺀 만큼(8분의 몇)입니다. 그러면 수구가 1쿠션에 곧게 들어갑니다.</li><li>보내려는 칸에 맞춰 회전을 고릅니다. 무회전은 기울기 2, 3, 4칸에서 0, 0.5, 1칸이고 3팁이면 기울기와 같은 칸입니다.</li></ol><p style="margin:6px 0 0">수구부터 노란 공까지만 재면 기울기가 실제보다 작게 나옵니다. 떨어진 공에서는 이 점을 조심하세요.</p></div>
  ${THICK(1)}
  ${TABLE(1)}
  <div class="box"><h3>곧게 들어갔는데 왜 옆으로 가나</h3><p>빈쿠션에 수직으로 치면 무회전은 그대로 돌아오고, 1팁은 반 칸쯤 갑니다. 노란 공을 맞힌 수구는 <b>처음 가던 쪽으로 구르던 힘</b>이 남아 있어서 그보다 조금 더 갑니다. 기울기가 클수록 이 힘이 커서, 4칸이면 무회전도 한 칸쯤 갑니다.</p></div>
  ${TWO()}`+
  tipBox('12시 3팁',['무회전은 <b>12시</b>, 1팁은 1시, 2팁은 2시, 3팁은 3시입니다.','가볍고 일정한 세기로 칩니다. 느리면 더 가고 빠르면 덜 갑니다.'])+
  `<div class="box"><h3>강의마다 다르게 세는 곳</h3><ul><li>3팁으로 돌릴 때 떨어진 거리의 <b>절반</b>을 더 간다고 보는 강의가 있습니다(언니당구).</li><li>절반 두께로 쳐서 <b>1쿠션에 닿을 자리</b>부터 세는 강의도 있습니다(수호신당구레슨). 두께가 다르니 섞어 쓰지 마세요.</li><li>필승당구레슨은 <b>3팁일 때</b> 기울기와 같은 수의 두께(2칸이면 2/8)로 칩니다. 조금 두꺼운 만큼 회전으로 채우는 방법입니다.</li><li>여기서는 물리 계산과 가장 잘 맞은 양빵당구의 두께를 따릅니다. 치는 당구대에서 기울기 3칸, 한 칸 떨어진 공을 무회전으로 먼저 쳐 보고 자기 값을 잡으세요.</li></ul></div>`,
 src:[['필승당구레슨 89화','7w8EZlHHBT4','떨어진 공의 기울기 재는 법, 맞은편부터 세기'],['필승당구레슨 17화','lctxir_-gEY','떨어진 공의 두께와 더블쿠션 예'],['언니당구 103화','Ne47rwRC0p4','떨어진 거리의 절반을 더하는 법'],['수호신당구레슨','mUEllzls8yM','1쿠션에 닿을 자리부터 세는 법'],['웰컴투빌리어즈 61편','doSIKKcsYOI','떨어진 칸만큼 숫자를 빼는 법']]});
})();
