// ===== 종합 연습: 이 배치에는 어떤 시스템을 쓸까 =====
// 2026-12-30 추가(v2.28). 숫자와 자리는 새로 만들지 않고 각 시스템 화면의 규칙(FHR·DHR·HFR·PSR·DCR·FTR·SDR)과 길을 그대로 쓴다.
// 배치는 mix-data.js에 미리 골라 두었다. 만들기와 검사: /mnt/project-files/mix/make.js
//  모든 배치를 열 가지 시스템 × 당구대 네 방향으로 풀어 셋으로 나눈다.
//   맞음: 그 시스템의 계산대로 보낸 길이 두 공을 맞히고, 도착이 양쪽으로 8분의 1칸 어긋나도 맞는다
//   안 됨: 쓸 수 있는 범위 안의 어떤 길도 공에서 3분의 1칸 넘게 떨어져 지나가고, 물리 엔진으로 훑어도 그 쿠션 순서로는 득점이 없다
//          (두 공이 멀면 공 하나만 맞는 길은 많다. 이때는 16분의 1칸만 어긋나도 빠지는 길뿐이면 안 됨으로 본다)
//   애매함: 그 사이. 보기에 내지 않는다
// 맞는 시스템이 여럿이면 어느 것을 골라도 정답이다.
const MXK=(()=>{
const PX=LINEKIT.px,TIP=FHU.TIP,NOSE=R+1.5,LEN=H+2*DF,LENW=W+2*DF,hyp=Math.hypot,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),far=(a,b)=>hyp(a.x-b.x,a.y-b.y);
const FAM={five:'파이브 앤 하프',plus:'플러스 계열',half:'하프',dbl:'더블쿠션',dh:'대회전',front:'앞돌리기 볼',side:'옆돌리기',bias:'비껴치기',hole:'구멍 넣어치기',hook:'걸어치기'};
// 당구대 뒤집기: m의 1 = 좌우, 2 = 위아래
const mir=(p,m)=>Array.isArray(p)?[m&1?W-p[0]:p[0],m&2?H-p[1]:p[1]]:{x:m&1?W-p.x:p.x,y:m&2?H-p.y:p.y};
const seg=(q,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],L=x*x+y*y,k=L?clamp(((q.x-a[0])*x+(q.y-a[1])*y)/L,0,1):0;return hyp(q.x-a[0]-x*k,q.y-a[1]-y*k)};
// 엔진 길에서 쿠션에 닿은 점의 번호들
const RAIL=[(x,y)=>y<NOSE,x=>x>W-NOSE,(x,y)=>y>H-NOSE,x=>x<NOSE];
function touches(r,n=9){const o=[];let i=0;for(const L of r.rails.slice(0,n)){for(;i<r.path.length;i++)if(RAIL[L](...r.path[i])){o.push(i);if(!(r.rails.length>o.length&&r.path[i+1]&&hyp(r.path[i+1][0]-r.path[i][0],r.path[i+1][1]-r.path[i][1])<1))i++;break}}return o}
// 마지막 쿠션 a에서 나가는 방향: 들어온 각에 엔진의 (나간 각 ÷ 들어온 각)을 곱한다. k: 그 쿠션의 차례
function leave(from,a,r,k){const lr=a[1]<NOSE||a[1]>H-NOSE,tb=a[0]<NOSE||a[0]>W-NOSE,dx=a[0]-from[0],dy=a[1]-from[1];if(lr&&tb)return[-dx,-dy];
 let q=.9;if(r){const c=touches(r),i=c[k];if(i>0&&r.path[i+1]&&RAIL.findIndex(f=>f(...a))===r.rails[k]){const p=r.path[i],u=r.path[i-1];let j=i+1;while(j<r.path.length-1&&hyp(r.path[j][0]-p[0],r.path[j][1]-p[1])<80)j++;const v=r.path[j],s=(x,y)=>lr?x/Math.abs(y||1):y/Math.abs(x||1),A=s(p[0]-u[0],p[1]-u[1]),B=s(v[0]-p[0],v[1]-p[1]);if(Math.abs(A)>.05)q=clamp(B/A,-.3,1.8)}}
 return lr?[dx*q,-dy]:[-dx,dy*q]}
const ray=(a,d,len=9e3)=>{const L=hyp(...d)||1,u=[d[0]/L,d[1]/L];let t=len;if(u[0]>1e-6)t=Math.min(t,(W-R-a[0])/u[0]);if(u[0]<-1e-6)t=Math.min(t,(R-a[0])/u[0]);if(u[1]>1e-6)t=Math.min(t,(H-R-a[1])/u[1]);if(u[1]<-1e-6)t=Math.min(t,(R-a[1])/u[1]);t=Math.max(0,t);return[a[0]+u[0]*t,a[1]+u[1]*t]};
// ----- 시스템마다의 길. run(w, p) → {pts, k3, max, v}: pts 꺾이는 점까지의 길, k3 세 번째 쿠션의 점 번호, max 마지막 쿠션 뒤로 믿을 수 있는 거리, v 숫자들 -----
const range=(a,b,s)=>Array.from({length:Math.round((b-a)/s)+1},(_,i)=>a+i*s);
const eng=(w,a,v,t)=>fast(w,Math.atan2(a.y-w.y,a.x-w.x),v,t[0],3-t[1],[],130,true,true);
const S={};
// 파이브 앤 하프: 3쿠션(날)과 4쿠션(라인)을 한 번에 본다
S.five={fam:'five',grid:range(0,60,.5),run(w,f){if(f>0&&f<3)return null;const r=FHU.read(w,f);if(!r||r.s<30||r.s>80)return null;const c=r.s-f;if(c<8||c>50)return null;const P=FHU.sysPath(w,r.s,f);if(!P||P.path.length<=P.low)return null;const L=FHR.lineOf(r.s,f);
 const pts=P.path.slice(),e=pts[pts.length-1],b=P.path[P.low-1];const four=L>=18&&L<=52&&e[0]<NOSE;if(four)pts.push(ray(e,leave(b,e),.9*D));return{pts,k3:P.low-1,max:four?null:1.7*D,v:{s:r.s,f,c,L,four}}}};
const plus=(id,M)=>({fam:'plus',grid:range(0,2.2,.05),run(w,p){const s=PX.plus.startOf(w,p);if(s==null||s<5||s>80)return null;const T=M.land(s,p);if(id==='15'?s>30||T>50||T<28:id==='two'?s>=20:s<20)return null;if(T>80||T<20||id==='two'&&s>7&&s<13&&p>1.2&&p<1.8||id==='plus'&&s<22&&p>1)return null;const P=PX.plus.track(M,w,s,p);if(!P)return null;
 const pts=P.slice(0,-1),k=pts.length-1,A={x:-DF,y:p*D};pts.push(ray(pts[k],leave(pts[k-1],pts[k],eng(w,A,SPEEDS[1],TIP(M.clk)),2)));return{pts,k3:k,max:1.5*D,v:{s,p,f:M.first(s,p),T}}}});
S.plus=plus('plus',PX.plus.PLUS);S.two=plus('two',PX.plus.PLUS);S.f15=plus('15',PX.plus.F15);
const halfS=(M,w)=>{let a=2,b=M.max-2;const g=f=>{const s=M.start(w,f);return s==null?null:s/2-f};if(!(g(a)*g(b)<=0))return null;for(let i=0;i<40;i++){const m=(a+b)/2;g(a)*g(m)<=0?b=m:a=m}return a+b};
const half=(M,long)=>({fam:'half',grid:[0,1,2,3],run(w,t){const s=halfS(M,w);if(s==null||s<18||s>(long?80:70))return null;const v={s,f:s/2,t};if(long){if(HFR.four(s,t)==null)return null;const P=PX.half.track(M,w,s,t,true);if(!P)return null;const n=M.third(t),k=P.findIndex(q=>q[0]===n[0]&&q[1]===n[1]);if(k<0)return null;const pts=P.slice(0,k+1);if(!t)pts.push([...n]);const x=[W-HFR.four(s,t)*D/10,s<=40?R:-DF];pts.push(ray(n,[x[0]-n[0],x[1]-n[1]]));return{pts,k3:pts.length-2,max:9e3,v:{...v,four:HFR.four(s,t)}}}
 const P=PX.half.track(M,w,s,t);if(!P)return null;const n=M.third(t),e=P[P.length-2],pts=[...P.slice(0,-1),n];const k=pts.length-1;pts.push(ray(n,leave(e,n,eng(w,M.A0(s/2),SPEEDS[2],t?[-TIP(t)[0],TIP(t)[1]]:[0,3]),2)));return{pts,k3:k,max:1.5*D,v}}});
S.hl=half(PX.half.LONG,true);S.hs={...half(PX.half.SHORT,false),edge:.0625}; // 단쿠션에서 얕게 나와 같은 어긋남도 공에서는 두 배쯤 커지므로 허용 폭을 반으로
// 더블쿠션 빈쿠션. 2쿠션까지 강의 자리, 그 뒤는 엔진
const dcRun=(w,key,ang,t,x,obs,pw)=>{const r=PX.dc.track('mx'+[key,ang.toFixed(5),t,Math.round(x),...obs.flatMap(o=>[Math.round(o.x),Math.round(o.y)])],w,ang,t,x,obs,pw);if(!r||!r.red)return null;const P=r.path;let k=-1;for(let i=1;i<P.length;i++)if(P[i][0]>W-NOSE){k=i;break}if(k<0||k>=P.length-1)return null;const e=P[P.length-1];return{pts:[...P.slice(0,k+1),ray(P[k],[e[0]-P[k][0],e[1]-P[k][1]])],k3:k,max:1.7*D,up:r.up}};
const FX=f=>W-f/10*D;
S.dh2={fam:'dbl',grid:range(4,26,1),run(w,c){const st=f=>(W-(FX(f)+(w.x-FX(f))*LEN/(w.y+DF)))/D*10,g=f=>f-(st(f)+c)/2;let a=0,b=75;if(g(a)*g(b)>0)return null;for(let i=0;i<40;i++){const m=(a+b)/2;g(a)*g(m)<=0?b=m:a=m}const f=(a+b)/2,s=st(f);if(s<19||s>80||c>=s)return null;const r=dcRun(w,'h',Math.atan2(-DF-w.y,FX(f)-w.x),0,W-c/10*D,[]);return r&&{...r,v:{s,f,c,t:0}}}};
S.d5={fam:'dbl',grid:range(3,16,.5),run(w,c){const st=f=>(FX(f)+(w.x-FX(f))*LEN/(w.y+DF))/D,g=f=>f-(50-st(f)*5)-c;let a=0,b=75;if(g(a)*g(b)>0)return null;for(let i=0;i<40;i++){const m=(a+b)/2;g(a)*g(m)<=0?b=m:a=m}const f=(a+b)/2,s=50-st(f)*5;if(s<28||s>50)return null;const t=DCR.tip(DCR.slope(s,c)),r=dcRun(w,'5',Math.atan2(-DF-w.y,FX(f)-w.x),t,W-c/5*D,[]);return r&&{...r,v:{s,f,c,t}}}};
// 대회전: 5쿠션 뒤부터 센다
S.dh={fam:'dh',grid:range(0,50,.5),run(w,f){const r=FHU.read(w,f);if(!r||r.s<38||r.s>92)return null;const L=r.s-f;if(L<18||L>72)return null;const P=PX.dh.spinPath(w,r.s,f,clamp(L,20,70));if(!P)return null;const k=P.length-1;return{pts:[...P,ray(P[k],leave(P[k-1],P[k]))],k3:k-3,from:k-1,max:1.2*D,v:{s:r.s,f,L}}}};
S.dp={fam:'dh',only:'?',grid:[0,1],run(w,i){let P,s;if(i){const k=PX.dh.pSolve(w);if(!k)return null;P=PX.dh.shortPath(w,k)}else{const r=FHU.read(w,0);if(!r||r.s<39||r.s>61)return null;s=r.s;P=PX.dh.longPath(w,s)}if(!P)return null;const k=P.length-1;return{pts:[...P,ray(P[k],leave(P[k-1],P[k]))],k3:k-(i?2:3),from:k-1,max:1.2*D,v:{s}}}};
// ----- 공을 먼저 맞히는 시스템. run(w, p, o) -----
// 두께 th/8, 방향 z(±)로 맞힌 엔진 길에서 1적구를 맞은 자리와 쿠션들
const hit=(w,o,th,z,v,t,want)=>{const d=far(w,o),c=2*R*(1-th/8);if(d<2.6*R)return null;const a=Math.atan2(o.y-w.y,o.x-w.x)+z*Math.asin(c/d),r=fast(w,a,v,t[0],3-t[1],[o],130,true,true);if(!r||!r.path||r.first!==0||r.info.cushBefore||r.rails.slice(0,want.length).join('')!==want)return null;const g=r.info.ghost,i=r.path.findIndex(p=>hyp(p[0]-g[0],p[1]-g[1])<1.5),R2={...r,path:r.path.slice(i)},C=touches(R2);return C.length<want.length?null:{r:R2,C,pre:r.path.slice(0,i),g:{x:g[0],y:g[1]},a}};
const second=(h,n)=>{const p=h.r.path.slice(0,h.C[1]+1),k=h.pre.length+p.length;return{pts:[...h.pre,...p,n,ray(n,leave(p[p.length-1],n,h.r,2))],k3:k,hit:h.pre.length,max:1.5*D,g:h.g}};
// 5½로 1쿠션을 정하고 1적구를 먼저 맞힘(파이브 앤 하프 5단계와 같은 방식). p: 겹치지 않은 정도, 부호는 맞히는 쪽
S.v5={fam:'five',ball:1,grid:[...range(-.85,-.25,.025),...range(.25,.85,.025)],run(w,p,o){const t=TIP(),z=Math.sign(p),h0=(hit(w,o,8*(1-Math.abs(p)),z,SPEEDS[3],t,'012'));if(!h0)return null;const ob=h0.g.y>o.y?1:-1,h=ob>0?h0:hit(w,o,8*(1-Math.abs(p)),z,SPEEDS[1],t,'012');if(!h)return null;const x=h.r.path[h.C[0]][0],g=h.g;
 let a=1,b=62;const e=f=>{const m=FHU.aimPt(f);return g.x+(m.x-g.x)*(g.y-R)/(g.y-m.y)-x};if(g.y<R+200||e(a)*e(b)>0)return null;for(let i=0;i<30;i++){const m=(a+b)/2;e(a)*e(m)<=0?b=m:a=m}const f=(a+b)/2,q=FHU.read(g,f);if(!q||q.s<33||q.s>70||f<5)return null;const c=q.s-f;if(c<12||c>46)return null;return{...second(h,[W-FHU.inv.third(FHR.land(c))*D,H-R]),max:1.4*D,v:{s:q.s,f,c,th:8*(1-Math.abs(p)),ob}}}};
const slope=(w,o,F)=>{let s=0,e;for(let i=0;i<8;i++){e=F.edge(o,s);s=F.s(w,e)}return s};
S.ft={fam:'front',ball:1,grid:[...range(1,3,.1),...range(5,7,.1)],run(w,T,o){const x=(W-o.x)/D;if(x<.45||x>2||o.x-w.x<.85*D||o.x-w.x>4*D)return null;let a=.4,b=1.6;const y=v=>{const p=v<=1?{x:-DF,y:4*v*D}:{x:(4*v-4)*2*D,y:H+DF},q={x:W+DF,y:2*v*D};return p.y+(q.y-p.y)*(o.x-p.x)/(q.x-p.x)-o.y};if(y(a)*y(b)>0)return null;for(let i=0;i<30;i++){const m=(a+b)/2;y(a)*y(m)<=0?b=m:a=m}const v=(a+b)/2,
 s=slope(w,o,{edge:(o,s)=>{const n=hyp(LENW,s*D);return{x:o.x+s*D/n*R,y:o.y-LENW/n*R}},s:(w,e)=>(w.y-e.y)/(w.x-e.x)*LENW/D}),lg=T<4;if(s<(lg?-1.1:-3.1)||s>(lg?2.1:.1))return null;const Z=v+T+s;if(Z<1||Z>7)return null;
 const b0=Math.min(4,Math.floor(Z+1e-6));for(const th of[b0,...[4,3,2,1].filter(h=>h!==b0)]){const t=Z-th;if(t<-1e-6||t>3)continue;const h=hit(w,o,th,-1,SPEEDS[2],TIP(12-.75*t),'10');if(h)return{...second(h,lg?[R,T*D]:[(T-4)*D,H-R]),v:{v,T,s,Z,th,t}}}return null}};
const vAt=o=>{const x=v=>{const a={x:W-v*D,y:-DF},b=v<=4?{x:W-2*v*D,y:H+DF}:{x:-DF,y:(8-v)*D};return a.x+(b.x-a.x)*(o.y-a.y)/(b.y-a.y)};let a=.5,b=6.5;if(x(a)<o.x||x(b)>o.x)return null;for(let i=0;i<30;i++){const c=(a+b)/2;x(c)>o.x?a=c:b=c}return b};
S.sd={fam:'side',ball:1,grid:range(0,5,.1),run(w,T,o){if(o.y<.28*D||o.y>1.8*D||w.y-o.y<.75*D)return null;const v=vAt(o);if(v==null||v<.8)return null;const s=slope(w,o,{edge:(o,s)=>{const n=hyp(LEN,s*D);return{x:o.x+LEN/n*R,y:o.y-s*D/n*R}},s:(w,e)=>(w.x-e.x)/(w.y-e.y)*LEN/D});if(Math.abs(s)>2.1)return null;const Z=v+T+1.5*s;if(Z<1||Z>9)return null;
 const b0=Z>8?5:s<0&&Z>=4&&Z<=6?3:Math.min(4,Math.floor(Z+1e-6));for(const th of[b0,...[4,3,2,1].filter(h=>h!==b0)]){const t=Z-th;if(t<-1e-6||t>4)continue;const c=SDR.clock(t)/6*Math.PI;for(const pw of[SPEEDS[1],SPEEDS[2]]){const h=hit(w,o,th,1,pw,[3*Math.sin(c),3*Math.cos(c)],'01');if(h&&h.r.path[h.C[1]][1]<H-1.2*R)return{...second(h,[clamp(W-T/2*D,R,W-R),H-R]),v:{v,T,s,Z,th,t}}}}return null}};
// 옆돌리기의 다른 두 방식(v2.29, 12-31 사용자: 같은 배치를 제자리로도 풀 수 있는데 고를 수 없음). 규칙은 side.js와 같다. 볼 시스템의 합과 1.5 넘게 벌어지는 자리에서는 쓰지 않는다
const sSlope=(w,o)=>slope(w,o,{edge:(o,s)=>{const n=hyp(LEN,s*D);return{x:o.x+LEN/n*R,y:o.y-s*D/n*R}},s:(w,e)=>(w.x-e.x)/(w.y-e.y)*LEN/D}),SUMGAP=1.5;
// 1적구를 옆돌리기로 읽은 값들: v 위치값, s 기울기, x 코너에서 몇 칸, h 겨냥선이 아래 날과 만나는 칸
const readSide=(w,o)=>{const v=vAt(o);if(v==null||o.y<.28*D||o.y>1.8*D||w.y-o.y<.75*D)return null;const s=sSlope(w,o),n=hyp(LEN,s*D),ex=o.x+LEN/n*R,ey=o.y-s*D/n*R,x=(W-o.x)/D,h=(W-ex-(H-ey)*s*D/LEN)/D;return{v,s,x,h,home:x>=.75&&x<=3&&h>=0&&h<=4.2&&Math.abs(s)<=2.1}};
const sideHit=(w,o,th,t)=>{const c=SDR.clock(t)/6*Math.PI;for(const pw of[SPEEDS[1],SPEEDS[2]]){const h=hit(w,o,th,1,pw,[3*Math.sin(c),3*Math.cos(c)],'01');if(h&&h.r.path[h.C[1]][1]<H-1.2*R)return h}return null};
const sideEnd=T=>[clamp(W-T*D,R,W-R),H-R];
// 제자리: 표의 값 + 도착이 겨냥선이 아래 날과 만나는 자리(제자리)보다 긴 반 칸마다 1
S.sh={fam:'side',ball:1,grid:range(0,3.5,.05),run(w,T,o){const b=readSide(w,o);if(!b||!b.home)return null;const hv=SDR.homeAt(b.x),Z=hv+2*(T-b.h);if(Z<1||Z>8.5||Math.abs(Z-b.v-2*T-1.5*b.s)>SUMGAP)return null;
 const b0=Z>8?5:Math.min(4,Math.floor(Z+1e-6));for(const th of[b0,...[4,3,2,1].filter(h=>h!==b0)]){const t=Z-th;if(t<-1e-6||t>4)continue;const h=sideHit(w,o,th,t);if(h)return{...second(h,sideEnd(T)),v:{...b,hv,T,Z,th,t}}}return null}};
// 2대 1: 1적구가 장쿠션 근처(0.7칸 안). 절반 두께 3팁이면 2쿠션 = 칸의 절반. u: 보낼 2쿠션
S.s2={fam:'side',ball:1,grid:range(0,3.5,.05),run(w,T,o){const b=readSide(w,o),x=(W-R-o.x)/D;if(!b||x<.9||x>7.1||o.y>.7*D||Math.abs(b.s)>1.1)return null;const j=2*T-(7-x)+b.s,u=(x-j)/2,cut=Math.round(-2*Math.min(0,b.s)),th=4-cut,t=3+j+2*Math.max(0,b.s);if(b.s<0&&Math.abs(-2*b.s-cut)>.3||Math.abs(j)>1.1||u<.4||u>3.6||t>4||t<1||Math.abs(th+t-b.v-2*T-1.5*b.s)>SUMGAP)return null;
 const h=sideHit(w,o,th,t);return h&&{...second(h,sideEnd(T)),v:{...b,x,j,u,T,th,t,Z:th+t}}}};
// 비껴치기(v2.36, 2027-01-01 사용자: 종합 연습에 비껴치기가 빠졌다). 규칙은 bias.js의 BKR. 값은 그 화면과 같은 자리에서 읽고, 눈금 사이는 고르게 나눈다
// 엔진으로 굴린 3쿠션이 강의의 도착에서 한 칸 넘게 벌어지면 쓰지 않는다(bias.js에서 뺀 배치와 같은 기준)
const biHit=(w,o,th,z,t,want,off)=>{for(const pw of[SPEEDS[1],SPEEDS[2],SPEEDS[3]]){const h=hit(w,o,th,z,pw,t,want);if(h)return Math.abs(off(h.r.path[h.C[2]]))<=D?h:null}return null},spinN=(n,z)=>{const a=BKR.clock(n)/6*Math.PI;return[z*3*Math.sin(a),3*Math.cos(a)]};
// 첫 칸은 코너의 포인트(-DF)에서 시작한다
const cell=x=>x>=D?x/D:(x+DF)/(D+DF);
S.bs={fam:'bias',ball:1,grid:range(0,4,.1),run(w,T,o){const g=Math.max(0,(o.y-R-4)/D),dx=o.x-w.x,dy=w.y-o.y;if(g>1.15||dx<=0||dy<=.3*D||T<0||T>4)return null;const x=o.x-dx/dy*(H+DF-o.y);let s;if(x>=-DF)s=cell(x);else{const y=o.y+dy/dx*(o.x+DF);s=-cell(H-y)}
 const v=((W-o.x)/D-2)*2,n=s+v+T-g;if(s>4.2||s<-2.05||v<-2.2||v>3.2||n<-1.05||n>4.05)return null;const th=BKR.along(dx,dy),e=[clamp(W-T/2*D,R,W-R),H-R],h=biHit(w,o,th,-1,spinN(n,1),'012',q=>q[0]-e[0]);return h&&{...second(h,e),v:{s,v,T,g,n,th}}}};
S.bo={fam:'bias',ball:1,grid:range(0,3,.05),run(w,T,o){const g=Math.max(0,(W-R-4-o.x)/D),dx=o.x-w.x,dy=w.y-o.y;if(g>1.15||dx<=.3*D||dy<=0||T<0||T>3)return null;const x=o.x-dx/dy*(H+DF-o.y);if(x<-DF)return null;
 const s=3-cell(x),v=(o.y/D-1)*2,n=s+v+T-g/2;if(s<-4.1||v<-1.2||v>4.2||n<-1.05||n>4.05)return null;const th=BKR.along(dy,dx,4),e=[R,clamp(T*D,R,H-R)],h=biHit(w,o,th,1,spinN(n,-1),'103',q=>q[1]-e[1]);return h&&{...second(h,e),v:{s,v,T,g,n,th}}}};
S.bb={fam:'bias',ball:1,grid:range(0,10,.25),run(w,T,o){const dy=w.y-o.y;if(o.y>R+.12*D||dy<.7*D||T<0||T>10)return null;const s=4*(o.x-w.x)/dy,v=(W-o.x)/D*10,S0=Math.round(s);if(S0<1||S0>6||Math.abs(s-S0)>.3||v<4||v>21)return null;const Z=BKR.tip(v,T);
 for(const[th,t]of BKR.cuts(S0,Z)){if(t>3.05)continue;const e=[clamp(W-T/10*D,R,W-R),H-R],h=biHit(w,o,th,-1,[t,0],'012',q=>q[0]-e[0]);if(h)return{...second(h,e),v:{s,S:S0,v,T,Z,th,t}}}return null}};
// 구멍 넣어치기와 걸어치기(v2.37). 쿠션을 먼저 맞히고 1적구를 맞힌다. 규칙과 풀이는 bank.js의 BNK
const bank=(k,fam,grid)=>({fam,ball:1,bank:k,grid,run(w,f,o){const m=BNK.solve(k,w,o,f);if(!m)return null;const{P,e,d}=m;return{pts:[...P.slice(0,e+1).map(p=>p.slice()),ray(P[e],d)],k3:e,hit:m.gi,g:m.g,max:k==='sid'?4*D:1.5*D,pw:m.pw,c:m.c,v:m.v}}});
S.km=bank('mul','hole',[0]);
// 넣어치기 더하기(표은호, v2.42): 3쿠션에서 4쿠션 숫자를 보고 가는 길까지 믿는다. to(q, f) = 4쿠션을 f로 바꾼 길
const to4=(q,f)=>{const e=q.pts[q.k3],F=[W-BNK.CN(f)*D,H+DF];return{...q,pts:[...q.pts.slice(0,-1),ray(e,[F[0]-e[0],F[1]-e[1]])]}};
S.kp={fam:'hole',ball:1,bank:'pyo',grid:[0],to:to4,run(w,f,o){const m=BNK.solve('pyo',w,o,f);if(!m)return null;const e=m.c[2];return to4({pts:[...m.P.slice(0,e+1).map(p=>p.slice()),null],k3:e,hit:m.gi,g:m.g,max:null,pw:m.pw,c:m.c,v:m.v},m.v.f)}};
S.ks=bank('sid','hole',range(2,16,.5));S.kt=bank('tok','hole',range(12,42,1));S.kw=bank('wall','hook',[0]);S.kh=bank('short','hook',[0]);
S.tl={fam:'dbl',ball:1,grid:range(0,3,.25),run(w,t,o){const g=o.y/D;if(g>2.1||w.y-o.y<D)return null;const n=slope(w,o,{edge:(o,n)=>{const m=hyp(n*D,LEN);return{x:o.x-LEN/m*R,y:o.y-n*D/m*R}},s:(w,e)=>(e.x-w.x)/(w.y-e.y)*LEN/D});if(n<1.9||n>4.1)return null;const off=g>.35,k=clamp(Math.floor(n),2,3),t0=Math.min(2,Math.floor(t)),mv=(n,t)=>DCR.move(n,t,off),at=n=>mv(n,t0)+(mv(n,t0+1)-mv(n,t0))*(t-t0),q=clamp(n,2,4),m=at(k)+(at(k+1)-at(k))*(q-k),x=(W-o.x)/D,c=x-m;if(c<.4||c>1.7)return null;
 const th=q-1,d=far(w,o),a=Math.atan2(o.y-w.y,o.x-w.x)-Math.asin(2*R*(1-th/8)/d);let r=null;for(const pw of[1,.93,.86,.8])if(!r)r=dcRun(w,'t',a,t,W-c*D,[o],SPEEDS[2]*pw);if(!r)return null;const j=Math.sqrt(d*d-(2*R*(1-th/8))**2)-Math.sqrt(4*R*R-(2*R*(1-th/8))**2);return{...r,g:{x:w.x+Math.cos(a)*j,y:w.y+Math.sin(a)*j},v:{n,t,c,x,m,th,off}}}};
// ----- 맞는지 보기 -----
// r의 길이 두 공을 맞히는가. o: 먼저 맞힌 공(없으면 빈쿠션), e: 도착을 옮긴 칸. 맞으면 {j, pts}(공까지의 길), 아니면 null
function score(r,A,B,o,e=0){const P=r.pts,B1=(o?[A,B].filter(b=>b!==o):[A,B]),n=P.length-1;
 for(let j=r.hit||0;j<r.k3;j++)for(const b of B1)if(seg(b,P[j],P[j+1])<2*R+5)return null;
 // 도착을 e칸 옮기면 그 뒤의 길도 나란히 옮겨 간다(다음 쿠션에서는 그 쿠션을 따라)
 const Q=P.slice();if(e){const c=P[r.k3],lr=c[1]<NOSE||c[1]>H-NOSE;let q=[lr?clamp(c[0]+e*D,R,W-R):c[0],lr?c[1]:clamp(c[1]+e*D,R,H-R)];Q[r.k3]=q;for(let j=r.k3;j<n;j++){const b=P[j+1],d=[b[0]-P[j][0],b[1]-P[j][1]];q=RAIL.some(f=>f(...b))?ray(q,d):[q[0]+d[0],q[1]+d[1]];Q[j+1]=q}}
 for(let j=r.k3;j<n;j++){const a=Q[j],z=Q[j+1];
  const L=hyp(z[0]-a[0],z[1]-a[1]);if(L<1)continue;const u=[(z[0]-a[0])/L,(z[1]-a[1])/L];let f=null;for(const b of B1){const x=b.x-a[0],y=b.y-a[1],t=x*u[0]+y*u[1],h=Math.abs(x*u[1]-y*u[0]);if(h>=2*R||t<0)continue;const k=t-Math.sqrt(4*R*R-h*h);if(k<=L&&(!f||k<f.k))f={b,k,h}}
  if(!f)continue;if(r.max!=null&&j===n-1&&f.k>r.max||j<(r.from||0))return null; // from: 대회전은 다섯 쿠션 뒤부터만 그 시스템으로 맞힌 것으로 친다
  const c=[a[0]+u[0]*f.k,a[1]+u[1]*f.k],head=[...P.slice(0,r.k3),...Q.slice(r.k3,j),a,c];if(o)return f.h<2*R*.9?{j,pts:head}:null;
  // 빈쿠션: 첫 공을 맞고 다음 공까지 가는지 엔진으로(부드럽게 구르는 공)
  const k=Math.max(0,f.k-200),q=fast({x:a[0]+u[0]*k,y:a[1]+u[1]*k},Math.atan2(u[1],u[0]),1800,0,.6,[f.b,B1.find(b=>b!==f.b)],130,true,true);if(!q||q.reason!=='early'||q.first!==0||q.info.cushBefore||q.cush>1)return null;const i=q.path.findIndex(p=>hyp(p[0]-c[0],p[1]-c[1])<2);return{j,pts:[...head,...q.path.slice(i+1)]}}
 return null}
// 가장 가까이 지나가도 공에서 얼마나 떨어지는지(공 표면끼리, mm)
function gap(r,A,B,o){let m=9e9;const P=r.pts;for(let j=r.k3;j<P.length-1;j++)for(const b of[A,B])if(b!==o){const a=P[j],z=r.max!=null&&j===P.length-2?ray(a,[P[j+1][0]-a[0],P[j+1][1]-a[1]],r.max+2*R):P[j+1];m=Math.min(m,seg(b,a,z)-2*R)}return Math.max(0,m)}
const EDGE=.125,GAP=D/3,WIDE=350; // WIDE: 두 공이 이보다 멀면 공 하나 옆을 지나는 것만으로는 가깝다고 보지 않고, 16분의 1칸 어긋나도 득점하는 길이 있을 때만 애매함으로 본다
// 시스템 하나를 한 방향에서 풀기. L = {w,r,y}
function solve(id,L,m){const s=S[id],w=mir(L.w,m),out={ok:null,gap:9e9,near:null,soft:false},wide=far(L.r,L.y)>WIDE;for(const k of s.ball?['r','y']:[null]){const r=mir(L.r,m),y=mir(L.y,m),o=k&&(k==='r'?r:y);let run=[];const end=()=>{if(run.length&&(!out.ok||run.length>out.ok.n))out.ok={p:run[run.length>>1],n:run.length,o:k};run=[]};
  for(const p of s.grid){const q=s.run(w,p,o);if(!q){end();continue}if(score(q,r,y,o)){if(out.gap){out.gap=0;out.near={p,o:k}}if(!wide||[-EDGE/2,EDGE/2].every(e=>score(q,r,y,o,e)))out.soft=true;if([-1,1].every(e=>score(q,r,y,o,e*(s.edge||EDGE))))run.push(p);else end()}else{end();const g=gap(q,r,y,o);if(g<out.gap){out.gap=g;out.near={p,o:k}}}}end()}return out}
// 저장한 답 {id,m,p,o}를 다시 굴려 당구대 좌표로
function play(L,a){const w=mir(L.w,a.m),r=mir(L.r,a.m),y=mir(L.y,a.m),o=a.o&&(a.o==='r'?r:y),q=S[a.id].run(w,a.p,o);if(!q)return null;const z=score(q,r,y,o),P=z?z.pts:q.pts;return{...q,ok:!!z,j:z&&z.j,four:!!(z&&a.id==='five'&&q.v.four&&z.j===q.pts.length-2),path:P.map(p=>mir(p,a.m)),w,m:a.m,id:a.id,fam:S[a.id].fam,o:o}}
return{S,FAM,mir,seg,solve,score,gap,play,ray,touches,far,readSide,EDGE,GAP,WIDE,hit}})();
// ----- 두 번째 물음: 그 시스템의 값. 보기와 계산 과정 -----
const MXA=(()=>{
const{S,mir,score,play}=MXK,num=v=>String(Math.round(v)),n1=v=>String(Math.round(v*10)/10),tn=t=>t===0?'무회전':t===.5?'반 팁':t%1?Math.floor(t)+'팁 반':t+'팁';
const code=(th,t)=>Math.round(th*10)+t,mixT=(c)=>{const th=Math.floor(c/10),t=c%10;return`${th}/8 ${tn(t)}`};
// 1쿠션수가 f인 길을 격자에서 찾아 그 사이를 잇는다
function atF(id,w,o,f){const s=S[id];let a=null;for(const p of s.grid){const r=s.run(w,p,o);if(!r){a=null;continue}if(a&&(a.f-f)*(r.v.f-f)<=0&&Math.abs(a.f-r.v.f)<6){const q=a.p+(p-a.p)*(f-a.f)/((r.v.f-a.f)||1);return s.run(w,q,o)}a={p,f:r.v.f}}return null}
// 화면에 적는 숫자로 다시 셈한 값. 읽는 수는 소수 한 자리로 적고, 합과 팁은 적힌 수로 계산해 식이 눈으로 맞아떨어지게 한다
const BK=id=>!!S[id].bank,TW=id=>id==='ks'||id==='kt',SGN={km:'×',kp:'+',ks:'×',kt:'×',kw:'−',kh:'+'},BI=id=>id==='bs'||id==='bo',TH=id=>['ft','sd','sh','s2','bb'].includes(id),q1=v=>Math.round(v*10)/10,q2=v=>Math.round(v*100)/100,s2=v=>String(q2(v));
function shown(id,v){if(BK(id)){const q=id==='kh'?Math.round:q1,s=q(v.s),o=q(v.k);return{s,o,T:q1(BNK.S[S[id].bank].f(s,o))}}if(BI(id)){const s=q1(v.s),o=q1(v.v),T=q1(v.T),g=q1(v.g)<.15?0:q1(v.g),k=q2(id==='bo'?g/2:g);return{s,o,T,g,k,n:q2(s+o+T-k)}}if(id==='bb'){const o=q1(v.v),T=q1(v.T),Z=q2((o+T)/5),cut=v.S-v.th;return{o,T,Z,cut,t:Math.max(0,q2(Z-cut))}}const s=q1(v.s),T=id==='sh'||id==='s2'?q2(v.T):q1(v.T);let z;
 if(id==='sh'){const hv=q1(v.hv),h=q1(v.h),k=q2(T-h);z={hv,h,k,Z:q2(hv+2*k)}}
 else if(id==='s2'){const x=q1(v.x),u=q1(v.u),k=q2(x/2-u),e=Math.max(0,s);z={x,u,k,e,Z:q2(v.th+3+2*k+2*e)}}
 else{const o=q1(v.v),sl=q2(id==='ft'?s:1.5*s);z={o,sl,Z:q2(o+T+sl)}}
 return{s,T,...z,t:Math.max(0,q2(z.Z-v.th))}}
const tipOf=(id,v)=>Math.min(4,Math.round(shown(id,v).t*2)/2);
const numOf=(id,v)=>Math.max(-1,Math.min(4,Math.round(shown(id,v).n*2)/2)); // 일출일몰·사우스의 당점 번호
const setup=(L,a)=>{const w=mir(L.w,a.m),r=mir(L.r,a.m),y=mir(L.y,a.m);return{w,r,y,o:a.o&&(a.o==='r'?r:y)}};
// 정답 값. five·dh·두 공 먼저는 1쿠션수, 플러스는 1쿠션 칸, 앞·옆돌리기는 두께와 팁
const val=(a,v)=>BK(a.id)?a.id==='kw'||a.id==='kp'?Math.round(shown(a.id,v).T*2)/2:shown(a.id,v).T%1===.5?shown(a.id,v).T:Math.round(shown(a.id,v).T):a.id==='five'||a.id==='dh'?Math.round(a.p):['plus','two','f15'].includes(a.id)?a.p:a.id==='tl'?a.p:BI(a.id)?numOf(a.id,v):TH(a.id)?code(v.th,tipOf(a.id,v)):Math.round(v.f);
const lab=(a,v)=>BK(a.id)?n1(v):['plus','two','f15'].includes(a.id)?(v===0?'코너':FHU.kan2(v)):a.id==='tl'?tn(v):BI(a.id)?n1(v).replace('-','−')+'번':TH(a.id)?mixT(v):v===0?'코너':String(v);
// 보기의 값 x로 치면 득점하는가(그 시스템의 길로)
function hits(L,a,x){const{w,r,y,o}=setup(L,a),id=a.id;let q;if(BK(id)){q=S[id].run(w,a.p,o);if(!q)return false;if(TW(id)){const F=BNK.S[S[id].bank],A=F.first(x),e=fast(w,Math.atan2(A.y-w.y,A.x-w.x),q.pw,F.tip[0],3-F.tip[1],[r,y],130,true,true);return!!(e&&e.ok&&e.rails.slice(0,3).join('')===F.RL.join(''))}if(id==='kp')return!!score(S.kp.to(q,x),r,y,o);const d=x-q.v.f;return!!score(q,r,y,o,id==='km'?d/10:id==='kw'?-d/2:d/10)}
 if(id==='hl'||id==='hs'){const M=LINEKIT.px.half[id==='hl'?'LONG':'SHORT'],A=M.A0(x),t=a.p?FHU.TIP(a.p):[0,3],e=fast(w,Math.atan2(A.y-w.y,A.x-w.x),SPEEDS[2],M.sg*t[0],3-t[1],[r,y],130,true,true);return!!(e&&e.ok&&e.rails.slice(0,3).join('')===(id==='hl'?'012':'103'))}
 if(BI(id)){const v=S[id].run(w,a.p,o).v;q=S[id].run(w,a.p+x-v.n,o)}else if(id==='bb'){const v=S[id].run(w,a.p,o).v;q=S[id].run(w,a.p+5*(x%10+v.S-Math.floor(x/10)-v.Z),o)}else if(TH(id)){const v=S[id].run(w,a.p,o).v,d=Math.floor(x/10)+x%10-v.Z;q=S[id].run(w,a.p+(id==='sh'||id==='s2'?d/2:d),o)}else q=['five','dh','plus','two','f15','tl'].includes(id)?S[id].run(w,x,o):atF(id,w,o,x);return!!(q&&score(q,r,y,o))}
function opts(L,a,adv){const v=play(L,a).v,x=val(a,v),id=a.id,out=[x],put=(l,ok=()=>true)=>{for(const c of l)if(out.length<4&&ok(c)&&!out.includes(c)&&!hits(L,a,c))out.push(c)};
 if(id==='kp')put(LINEKIT.shuf([x+1,x-1,x+2,x-2]).concat([x+3,x-3,x+4,x+5]),c=>c>=1&&c<=12);
 else if(BK(id))put(id==='kw'?LINEKIT.shuf([x+1,x-1,x+.5,x-.5]).concat([x+1.5,x+2,x-1.5]):LINEKIT.shuf((id==='kh'?[5,-5,10,-10]:id==='kt'?[4,-4,6,-6]:[2,-2,3,-3]).map(d=>x+d)).concat((id==='kh'?[15,20]:[8,10,12]).map(d=>x+d)),c=>c>=0&&(id!=='kw'||c<=4));
 else if(['plus','two','f15'].includes(id))put(LINEKIT.shuf([x+.5,x-.5,x+1,x-1]).concat([x+1.5,x+2]),c=>c>=0&&c<=3.2);
 else if(id==='tl')put(LINEKIT.shuf(x%1?[x+1,x-1,x+2,x-2,x+1.5]:[0,1,2,3]).concat([0,1,2,3]),c=>c>=0&&c<=3&&Math.abs(c-x)>=.75);
 else if(BI(id))put(LINEKIT.shuf([x+1,x-1]).concat(LINEKIT.shuf([x+2,x-2]),[x+3,x-3]),c=>c>=-2&&c<=5);
 else if(id==='bb'){const th=Math.floor(x/10),t=x%10,l=[];for(const h of[1,2,3])for(let k=t%1;k<=3;k++)if(h!==th||k!==t)l.push(code(h,k));put(LINEKIT.shuf(l).sort((p,q)=>(Math.abs(Math.floor(p/10)-th)+Math.abs(p%10-t)>2)-(Math.abs(Math.floor(q/10)-th)+Math.abs(q%10-t)>2)))}
 else if(TH(id)){const th=Math.floor(x/10),t=x%10,l=[];for(let h=1;h<=5;h++)for(let k=t%1;k<=(id==='ft'?3:4);k++)if((h>=3||!k)&&Math.abs(h+k-th-t)>=1&&Math.abs(h+k-th-t)<=3)l.push(code(h,k));if(l.length<3)for(let h=1;h<=4;h++)for(const k of[0,1,2,3])if(Math.abs(h+k-th-t)>=1)l.push(code(h,k));put(LINEKIT.shuf(l))}
 else put(LINEKIT.shuf(adv?[x+5,x-5,x+8,x-8,x+10]:[x+5,x-5,x+10,x-10]).concat([x+15,x-15,x+20]),c=>c>=0&&c<=60);
 return out.sort((p,q)=>p-q)}
// ----- 말: 뒤집힌 방향이면 왼쪽과 오른쪽, 위와 아래를 바꾼 뒤 화면 방향으로 -----
const sayer=m=>t=>{let u=t;if(m&1)u=u.replace(/왼쪽|오른쪽/g,c=>c==='왼쪽'?'오른쪽':'왼쪽');if(m&2)u=u.replace(/위쪽|아래쪽|위|아래/g,c=>({위:'아래',아래:'위',위쪽:'아래쪽',아래쪽:'위쪽'})[c]);return FHU.say(u)};
const clockT=c=>{const m=Math.round(((c%12)+12)%12*12)*5,h=Math.floor(m/60)||12,k=m%60;return`${h}시${k===30?' 반':k?' '+k+'분':''}`};
// 당점: 그 시스템 방향의 시각을 한 축만 뒤집으면 12시에서 거울처럼 옮긴다. at 그림용, text 이름
function tip(a,v){const id=a.id,one=a.m===1||a.m===2,t=v.t||0;let c=3,n=3;
 if(BK(id)){const F=BNK.S[S[id].bank],lo=id==='kp'&&shown(id,v).T<=4,C={km:1.5,kp:lo?3:.75,ks:0,kt:2.5,kw:3,kh:10}[id],k=one?(12-C)%12:C;if(!C)return{up:3,text:'12시 3팁',n:3};const d=F.tipOf?F.tipOf({f:lo?4:5}):F.tip;return{dot:[one?-d[0]:d[0],d[1]],text:`${clockT(k)} ${lo?1:id==='kh'?2:3}팁`,n:3}}
 if(BI(id)){const n=numOf(id,v),left=(id==='bo')!==one,g=BKR.clock(n)/6*Math.PI;return{...n?{dot:[(left?-3:3)*Math.sin(g),3*Math.cos(g)]}:{up:3},text:`${n1(n).replace('-','−')}번 · ${BKR.hm(n,left)} 3팁`,n}}
 if(id==='bb'){const n=tipOf(id,v);return{dot:[one?-n:n,0],text:n?`${one?9:3}시 ${tn(n)}`:'한가운데',n}}
 if(id==='five'||id==='v5')c=FHR.clock(Math.round(v.f));else if(id==='dh')c=2.5;else if(id==='plus'||id==='two')c=1.5;else if(id==='f15')c=3;else{n=TH(id)?tipOf(id,v):Math.round(t*2)/2;c=!n?0:id==='hs'?12-n:id==='ft'?FTR.clock(n):TH(id)?SDR.clock(n):n}
 if(!c)return{up:3,text:'12시 무회전',n:0};const k=one?12-c:c;return{clk:k===9.5?-2.3:k,text:`${clockT(k)} ${['hl','hs','d5','tl'].includes(id)||TH(id)?tn(Math.round(n*2)/2):'3팁'}`,n}}
const kan=FHU.kan2,jo=FHU.jo;
// 길 r({v, pts, ...})의 계산 과정
function calc(a,r){const y=sayer(a.m),v=r.v,id=a.id,s=Math.round(v.s),f=Math.round(v.f),T=tip(a,v),z={thick:FHU.NOTHICK},eq=FHU.eq,zero=`${y('오른쪽 위 코너')}가 0입니다.`;
 const st5=`출발 ${s}은 ${s===50?y('왼쪽 아래 코너'):s<50?`${y('아래 장쿠션')}, ${y('왼쪽 아래 코너')}에서 ${kan((50-s)/5)}`:`${y('왼쪽 단쿠션')}, ${y('왼쪽 아래 코너')}에서 ${kan(FHU.inv.start(s).p)}`}입니다.`,at5=[f===0?`0 (코너)`:`${f} = ${y('위 장쿠션')} ${kan(FHU.inv.first(f))}`,`${zero} 한 칸에 10입니다. 틀의 포인트를 겨냥합니다.`];
 if(id==='five'||id==='v5'){const c=s-f,L=Math.round(v.L||0),four=r.four;z.read=[four?`출발 ${s}, 4쿠션 라인 ${L}`:`출발 ${s}, 도착 날 ${n1(FHR.land(c))}`,`${id==='v5'?'1적구에 맞는 순간의 수구와 1쿠션을 잇는 선에서 출발을 읽습니다. ':''}${st5}`];
  const x=f-(s-L);z.calc=four?[eq(`1쿠션 ${f}`,`출발 ${s}`,`− 라인 ${L}`,x&&`${x>0?'+':'−'} 보정 ${Math.abs(x)}`),x?`보정은 출발이 50에서 벗어난 만큼의 4분의 1입니다. (${s} − 50) ÷ 4 = ${n1((s-50)/4).replace('-','−')}${Math.abs((s-50)/4-x)>.05?`, 반올림을 맞춰 ${String(x).replace('-','−')}`:''}입니다.`:'1쿠션 = 출발 − 라인입니다.'+(s===50?' 출발 50은 기준이라 보정이 없습니다.':'')]:[eq(`1쿠션 ${f}`,`출발 ${s}`,`− 계산값 ${c}`),`날 ${n1(FHR.land(c))}에 떨어지는 계산값이 ${c}입니다. 1쿠션 = 출발 − 계산값입니다.`];
  z.first=at5;z.land=[four?`4쿠션 라인 ${L}`:`3쿠션 날 ${n1(FHR.land(c))}`,four?`${y('왼쪽 위 코너')}가 20입니다.`:`${y('아래 장쿠션')}의 날에서 ${y('오른쪽 아래 코너')}부터 셉니다.`];z.tip=[T.text,f<1?'코너를 칠 때만 1시 반 높이로 올립니다.':'출발과 도착에 상관없이 하나입니다.'];
  if(id==='v5')z.thick=[`${n1(v.th)}/8`,'맞고 나가는 선이 이 1쿠션을 향하게 되는 두께입니다.']}
 else if(BK(id)){const Z=shown(id,v),F=S[id].bank,two=TW(id),x=val(a,v),ob=S[id].fam==='hook'?'1적구':'구멍',T3=two?'1쿠션':id==='kp'?'4쿠션':'도착';z.read=[`출발 ${n1(Z.s)}, ${ob} ${n1(Z.o)}`,`출발은 ${two?'수구와 1쿠션을 잇는 선':'1적구 바로 옆 쿠션 날과 수구를 잇는 선'}을 뒤로 이어 닿는 하늘색 숫자, ${ob}${two?'은 들어갈 틈 옆 쿠션의':ob==='구멍'?'은 1적구 바로 옆 쿠션의':'는 바로 옆 쿠션의'} 노란색 숫자입니다.`];
  z.calc=[eq(`${T3} ${n1(Z.T)}`,`출발 ${n1(Z.s)}`,`${SGN[id]} ${ob} ${n1(Z.o)}`),`두 숫자를 ${{'×':'곱하면','−':'빼면','+':'더하면'}[SGN[id]]} ${T3}입니다.${Math.abs(x-Z.T)>.04?` 반올림해 ${n1(x)}입니다.`:''}`];z.thick=['절반쯤','쿠션을 먼저 맞고 1적구를 절반쯤 맞힙니다.'];z.tip=[T.text,id==='ks'?'옆 회전을 주지 않습니다.':id==='kp'?(Z.T<=4?'합이 4 이하라 가운데 높이입니다.':'합이 4보다 커서 공의 위쪽을 칩니다.'):id==='kh'?'가운데보다 조금 위입니다.':'가장 먼 자리입니다. 부드럽게 칩니다.'];
  z.first=two?[`${y(id==='ks'?'오른쪽 단쿠션':'위 장쿠션')} ${n1(x)}`,`${zero} 한 칸에 10입니다.`]:['1적구 바로 옆 쿠션 날','내 공은 굵기가 있어서 그보다 앞에서 쿠션에 먼저 닿습니다.'];
  z.land=two?[`구멍 ${n1(Z.o)}`,'그 틈으로 들어가 1적구를 맞고, 쿠션을 한 번 더 맞습니다.']:[`${y(id==='km'?'오른쪽 단쿠션':'아래 장쿠션')} ${n1(x)}`,id==='km'?`${zero} 한 칸에 10입니다.`:id==='kp'?`네 번째 쿠션입니다. ${y('오른쪽 아래 코너')}에서 ${kan(BNK.CN(x))} 자리입니다.`:id==='kw'?`${y('오른쪽 아래 코너')}가 0이고 반 칸에 1입니다.`:`${y('왼쪽 아래 코너')}가 0이고 한 칸에 10입니다.`]}
 else if(id==='dh'){const L=s-f;z.read=[`출발 ${s}, 라인 ${L}`,st5];z.calc=[eq(`1쿠션 ${f}`,`출발 ${s}`,`− 라인 ${L}`),'1쿠션 = 출발 − 라인입니다.'];z.first=at5;z.land=[`6쿠션 라인 ${L}`,`${y('오른쪽 아래 코너')}가 50입니다. 코너보다 짧으면 장쿠션, 길면 단쿠션입니다.`];z.tip=[T.text,'여섯 쿠션을 돌 때까지 회전이 남도록 밀어 줍니다.']}
 else if(id==='plus'||id==='two'||id==='f15'){const M=id==='f15'?LINEKIT.px.plus.F15:LINEKIT.px.plus.PLUS,G=Math.round(v.T),ad=M.add(v.s),c0=a.p===0&&!M.zero(v.s),F=c0?Math.round(M.first(v.s,a.p)):G-ad-s; /* 위 식의 1쿠션과 같은 수 */z.read=[`출발 ${s}, 도착 ${G}`,`${y('왼쪽 아래 코너')}가 0이고 한 칸에 10입니다. 출발과 도착을 모두 ${y('아래 장쿠션')}에서 읽습니다.`];
  z.calc=c0?[`출발 ${s}에서 코너로 가면 ${G}`,'코너는 0으로 더하지 않고, 출발마다 정해진 도착을 씁니다.']:[eq(`1쿠션 ${G-ad-s}`,`도착 ${G}`,ad&&`− 보정 ${ad}`,`− 출발 ${s}`),`1쿠션 = 도착${ad?` − ${ad}`:''} − 출발입니다.${id==='f15'?' 15는 옆 회전만 줄 때 도착이 그만큼 늘어나 미리 빼는 값입니다.':ad?` ${ad}은 출발이 20 안쪽일 때 도착이 그만큼 늘어나 미리 빼는 값입니다.`:''}`];
  z.first=[a.p?`${y('왼쪽 단쿠션')} ${kan(a.p)}`:y('왼쪽 위 코너'),`${y('왼쪽 위 코너')}에서 셉니다. 1쿠션수로는 ${F}입니다.`];z.land=[`3쿠션 ${G}`,'공은 이 포인트를 향해 들어옵니다.'];z.tip=[T.text,id==='f15'?'위아래 없이 옆 회전만 줍니다.':'출발과 도착에 상관없이 하나입니다.']}
 else if(id==='hl'||id==='hs'){const l=id==='hl',h=v.s/2;z.read=[`출발 ${s}`,l?`${y('오른쪽 아래 코너')}가 0이고 한 칸에 10입니다.`:`${y('왼쪽 위 코너')}가 0입니다. ${y('왼쪽 단쿠션')}은 한 칸에 10, ${y('아래 장쿠션')}은 두 칸에 10입니다.`];z.calc=[eq(`1쿠션 ${n1(s/2)}`,`출발 ${s} ÷ 2`),'1쿠션 = 출발의 절반입니다.'];z.first=[`${n1(h)} = ${y(l?'위 장쿠션':'오른쪽 단쿠션')} ${kan(Math.round(h)/10)}`,zero];
  z.land=[v.t?`3쿠션 코너에서 ${kan(l?v.t/2:v.t)}${l?`, 4쿠션 ${Math.round(v.four)}`:''}`:`3쿠션 코너${l?`, 4쿠션 ${Math.round(v.four)}`:''}`,l?`4쿠션은 ${y('위 장쿠션')}에서 ${y('오른쪽 위 코너')}부터 셉니다.`:`${y('왼쪽 위 코너')}에서 셉니다.`];z.tip=[T.text,v.t?`1팁마다 3쿠션이 ${l?'반 칸':'한 칸'}씩 옮겨 갑니다.`:'회전을 주지 않으면 코너로 갑니다.']}
 else if(id==='dh2'||id==='d5'){const h=id==='dh2',c=h?2*f-s:f-s;z.read=[`출발 ${s}, 2쿠션값 ${c}`,h?`${y('오른쪽 아래 코너')}가 0이고 한 칸에 10입니다.`:`${st5} 2쿠션값은 ${y('오른쪽 아래 코너')}가 0이고 한 칸에 5입니다.`];z.calc=[h?eq(`1쿠션 ${f}`,`(출발 ${s}`,`+ 2쿠션 ${c})`,'÷ 2'):eq(`1쿠션 ${f}`,`출발 ${s}`,`+ 2쿠션값 ${c}`),h?'1쿠션 = (출발 + 2쿠션) ÷ 2입니다.':'1쿠션 = 출발 + 2쿠션값입니다.'];z.first=at5;z.land=[`2쿠션 ${kan(Math.round(c/(h?1:.5))/10)}, 이어서 ${y('오른쪽 단쿠션')}`,`2쿠션은 ${y('아래 장쿠션')}에서 셉니다.`];z.tip=[T.text,h?'회전 없이 부드럽게 칩니다.':'4에서 기울기 칸을 뺀 팁입니다. 2팁 아래로는 줄이지 않습니다.']}
 else if(BI(id)||id==='bb'){const S=shown(id,v),so=id==='bo',m=x=>n1(x).replace('-','−'),rail=y(so?'오른쪽 단쿠션':'위 장쿠션'),e=r.pts.slice(r.hit).find((q,i)=>i&&(so?q[0]>W-R-1.5:q[1]<R+1.5)),side='1적구가 쿠션을 따라 옆으로 비켜나서 내 공과 다시 부딪치지 않습니다.';
  if(id==='bb'){const n=tipOf(id,v);z.read=[`옆으로 ${v.S}칸, 1적구 ${m(S.o)}, 도착 ${m(S.T)}`,`1적구에서 맞은편 쿠션으로 곧게 건너간 자리부터, 1적구와 수구를 이은 선이 닿는 자리까지 ${v.S}칸입니다. 1적구와 도착은 ${y('오른쪽')} 코너에서 세고 한 칸이 10입니다.`];
   z.calc=[eq(`${s2(S.Z)}팁`,`(1적구 ${m(S.o)}`,`+ 도착 ${m(S.T)})`,'÷ 5'),'두 숫자를 더해 5로 나누면 팁입니다.'];z.thick=[`${v.th}/8`,S.cut?`${v.S}칸이면 ${v.S}/8인데, 이렇게 두꺼우면 내 공이 휘어 멀리 빠집니다. ${S.cut}만큼 얇게 칩니다.`:'옆으로 센 칸이 그대로 두께입니다.'];
   z.tip=[T.text,`${S.cut?`두께를 ${S.cut}만큼 줄였으니 팁도 줄입니다. ${s2(S.Z)} − ${S.cut} = ${s2(S.t)}입니다.`:'공의 가운데 높이를 칩니다.'}${Math.abs(S.t-n)>.004?` 반 팁 단위로 ${tn(n)}입니다.`:''}`];z.land=[`3쿠션 ${s2(q2(v.T/10))}칸`,`${y('오른쪽 아래 코너')}에서 셉니다.`]}
  else{const n=numOf(id,v);z.read=[`출발 ${m(S.s)}, 1적구 ${m(S.o)}, 도착 ${m(S.T)}`,`출발은 1적구에서 수구를 지나 뒤로 그은 선이 닿는 하늘색 숫자, 1적구는 바로 옆 쿠션의 노란색 숫자, 도착은 2적구를 맞히기 직전에 닿는 쿠션의 보라색 숫자입니다.`];
   z.calc=[eq(`당점 ${m(S.n)}번`,`출발 ${m(S.s)}`,`${S.o<0?'−':'+'} 1적구 ${m(Math.abs(S.o))}`,`+ 도착 ${m(S.T)}`,S.g&&`− 떨어진 ${m(S.g)}칸${so?' × 0.5':''}`),`세 숫자를 더하면 당점 번호입니다.${S.g?' 1적구가 쿠션에서 떨어진 만큼 뺍니다.':''}${Math.abs(S.n-n)>.004?` 반 번 단위로 ${m(n)}번입니다.`:''}`];
   z.thick=[`${v.th}/8`,`1적구와 수구를 이은 선이 ${rail}에 ${BKR.LIE[v.th]} 들어가니 ${BKR.HOW[v.th]} 맞힙니다. ${side}`];z.tip=[T.text,`0번이 12시이고, 1번마다 시계로 45분만큼 옆으로 옮깁니다.${n<0?' 0보다 작으면 역회전입니다.':''}`];
   z.land=[`3쿠션 ${s2(q2(so?v.T:v.T/2))}칸`,`${y(so?'왼쪽 위 코너':'오른쪽 아래 코너')}에서 셉니다.`]}
  z.first=e?[`${rail} ${n1(so?e[1]/D:(W-e[0])/D)}칸쯤`,`${y('오른쪽 위 코너')}에서 셉니다. 겨냥은 두께로 하고, 1쿠션은 맞게 맞았는지 볼 때 씁니다.`]:['공을 맞고 정해집니다','겨냥은 두께로 합니다.']}
 else{const g=r.pts.slice(r.hit||0).find((q,i)=>i&&(id==='ft'?q[0]>W-R-1.5:q[1]<R+1.5)),e=g||r.pts.find(q=>q[1]<R+1.5&&id==='tl')||null;
  if(id==='tl'){z.read=[`기울기 ${n1(v.n)}칸, 1적구 ${n1(v.x)}칸, 2쿠션 ${n1(v.c)}칸`,`기울기는 겨냥선이 두 장쿠션 사이에서 옆으로 간 칸입니다. 1적구와 2쿠션은 ${y('오른쪽 아래 코너')} 쪽에서 셉니다.`];z.calc=[eq(`옮겨 갈 ${n1(q1(v.x)-q1(v.c))}칸`,`1적구 ${n1(v.x)}칸`,`− 2쿠션 ${n1(v.c)}칸`),`1적구 맞은편에서 옮겨 갈 칸입니다. 기울기 ${n1(v.n)}칸에서 이만큼 가는 회전이 ${tn(a.p)}입니다.`];z.thick=[`${n1(v.th)}/8`,'기울기에서 1을 뺀 만큼입니다. 수구가 1쿠션에 곧게 들어갑니다.'];z.tip=[T.text,'팁이 늘수록 2쿠션이 더 멀리 갑니다.'];z.land=[`2쿠션 ${n1(v.c)}칸, 이어서 ${y('오른쪽 단쿠션')}`,`2쿠션은 ${y('아래 장쿠션')}입니다.`]}
  else{const S=shown(id,v),q=id==='ft',a1=Math.abs(S.s),sg=S.s>0?'엇각이라 더합니다':'빗각이라 뺍니다',nt=tipOf(id,v),lean=`기울기는 겨냥선이 ${q?'두 단쿠션':'두 장쿠션'} 사이에서 옆으로 간 칸입니다.`;
   if(id==='sh'){const L=S.k>=0;z.read=[`1적구 ${s2(v.x)}칸, 제자리 ${n1(S.h)}칸, 도착 ${s2(S.T)}칸`,`1적구는 ${y('오른쪽 위 코너')}에서 셉니다. 제자리는 겨냥선을 뒤로 늘여 ${y('아래 장쿠션')}과 만나는 자리이고, 도착과 함께 ${y('오른쪽 아래 코너')}에서 셉니다.`];
    z.calc=[Math.abs(S.k)<=.004?`제자리 값 ${n1(S.hv)} 그대로`:eq(`합 ${s2(S.Z)}`,`제자리 값 ${n1(S.hv)}`,`${L?'+ 더 긴':'− 더 짧은'} ${s2(Math.abs(S.k))}칸 × 2`),`제자리 값 ${n1(S.hv)}: 1적구가 ${s2(v.x)}칸일 때 출발한 자리로 돌아오는 값입니다.${Math.abs(S.k)>.004?`<br>더 ${L?'긴':'짧은'} ${s2(Math.abs(S.k))}칸: 도착 ${s2(S.T)} − 제자리 ${n1(S.h)}입니다. 반 칸에 1이라 2를 곱합니다.`:''}`]}
   else if(id==='s2'){z.read=[`1적구 ${n1(S.x)}칸, 보낼 2쿠션 ${n1(S.u)}칸, 기울기 ${S.s<0?'−':''}${n1(a1)}칸`,`1적구와 2쿠션은 ${y('오른쪽 위 코너')}에서 셉니다. ${lean}`];
    z.calc=[eq(`${s2(3+2*S.k+2*S.e)}팁`,'기준 3팁',Math.abs(S.k)>.004&&`${S.k>0?'+':'−'} 2쿠션 ${s2(Math.abs(S.k))} × 2`,S.e&&`+ 기울기 ${n1(S.e)} × 2`),`절반 두께 3팁이면 2쿠션은 1적구 칸의 절반, ${n1(S.x)} ÷ 2 = ${s2(S.x/2)}칸입니다.${Math.abs(S.k)>.004?` 보낼 ${n1(S.u)}칸과의 차이는 반 칸에 1팁입니다.`:''}${S.e?' 엇각은 반 칸에 1팁을 더합니다.':''}`]}
   else{z.read=[`1적구 ${n1(S.o)}, 도착 ${n1(S.T)}, 기울기 ${S.s<0?'−':''}${n1(a1)}칸`,q?`도착은 ${y('왼쪽 위 코너')}가 0이고 한 칸에 1입니다. ${lean}`:`1적구는 ${y('위 장쿠션')} 한 칸에 1, 도착은 ${y('오른쪽 아래 코너')}에서 반 칸에 1입니다. ${lean}`];
    z.calc=[eq(`합 ${s2(S.Z)}`,`1적구 ${n1(S.o)}`,`+ 도착 ${n1(S.T)}`,S.s&&`${S.s>0?'+':'−'} 기울기 ${n1(a1)}${q?'':' × 1.5'}`),S.s?q?`기울기는 칸 수 그대로 세고, ${sg}.`:`기울기 ${n1(a1)}칸 × 1.5 = ${s2(Math.abs(S.sl))}. 볼 시스템은 기울기 한 칸을 1.5로 세고, ${sg}.`:'기울기가 없어 더할 것이 없습니다.']}
   const Z=S.Z,th=v.th,big=!q&&th===5;
   z.thick=[`${th}/8`,id==='s2'?th<4?`기준은 절반 두께 4/8이고, 빗각 반 칸마다 1을 줄입니다.`:'기준인 절반 두께 그대로입니다.':big?(Z>8?'합이 8을 넘으면':'합이 8쯤이면')+' 절반 두께에 4팁으로도 모자라 두께를 5/8로 늘립니다.':Z<=4.01?S.t?`합 ${s2(Z)} 가운데 ${th}만큼을 두께로, 나머지를 회전으로 줍니다.`:'합이 4까지면 두께로 다 씁니다.':th===4?`합이 4를 넘으면 절반 두께에 나머지를 회전으로 줍니다.`:`합 ${s2(Z)} 가운데 ${th}만큼을 두께로, 나머지를 회전으로 줍니다.`];
   const raw=id==='s2'?s2(S.t):`${s2(Z)} − ${th} = ${s2(q2(Z-th)).replace('-','−')}`;z.tip=[T.text,id==='s2'?`계산한 ${raw}팁을 반 팁 단위로 맞춥니다.`:`합 ${s2(Z)}에서 두께 ${th}를 뺍니다. ${raw}${Math.abs(S.t-nt)>.004?`, 반 팁 단위로 ${tn(nt)}`:''}입니다.`.replace(/두께 ([13])를/,'두께 $1을')];
   z.land=[q?(v.T<=4?`${y('왼쪽 단쿠션')} ${n1(v.T)}칸`:`${y('아래 장쿠션')}, ${y('왼쪽 아래 코너')}에서 ${n1((v.T-4))}칸`):`3쿠션 ${s2(id==='sd'?S.T/2:S.T)}칸`,q?'3쿠션 자리입니다.':`${y('오른쪽 아래 코너')}에서 셉니다.`];
   if(!q){const c=gapNote(id,r);if(c)z.check=c}}
  z.first=e?[id==='ft'?`${y('오른쪽 단쿠션')} ${n1(e[1]/D)}칸쯤`:`${y('위 장쿠션')} ${n1((W-e[0])/D)}칸쯤`,`${y('오른쪽 위 코너')}에서 셉니다. 겨냥은 두께로 하고, 1쿠션은 맞게 맞았는지 볼 때 씁니다.`]:['공을 맞고 정해집니다','겨냥은 두께로 합니다.']}
 return z}
// 볼 시스템과 제자리(또는 2대 1)의 답이 얼마나, 왜 다른지(v2.29, 12-31 사용자). 같은 도착을 두 규칙으로 읽는다
function gapNote(id,r){const b=MXK.readSide(r.w,r.o);if(!b)return null;const T=id==='sd'?r.v.T/2:r.v.T,B=shown('sd',{...b,T:2*T,th:0}).Z,sg=v=>`${v<0?'−':'+'}${n1(Math.abs(v))}`;
 if(id==='s2'){const A=shown('s2',r.v).Z,d=q1(B-A);return[`볼 시스템으로는 ${n1(B)}, 두께와 팁의 합은 ${n1(A)}`,`${Math.abs(d)<.15?'같은 답입니다.':`${n1(Math.abs(d))} 차이는 2쿠션을 보고 세느냐, 3쿠션을 보고 세느냐의 차이입니다.`} 치는 세기는 두 식 어디에도 들어가지 않습니다.`]}
 if(!b.home)return null;const h=SDR.homeAt(b.x),A=shown('sh',{...b,hv:h,T,th:0}).Z,a=n1(A),c=n1(B),d=q1(q1(B)-q1(A)),g=SDR.gap(b.x,b.v,b.s,b.h,R/D);let t=q1(g.tilt),e=q1(d-t);
 return[`볼 시스템 ${c}, 제자리 ${a}, 차이 ${n1(Math.abs(d))}`,`볼 − 제자리 ${sg(d)} 가운데 1적구 자리의 눈금이 달라 ${sg(e)}, 기울기를 세는 법이 달라 ${sg(t)}입니다. ${Math.abs(d)<=.5?'도착으로는 4분의 1칸 안쪽이라 거의 같은 공입니다.':Math.abs(d)<1?'도착으로는 반 칸이 안 되는 차이입니다.':'도착으로 반 칸이 넘는 차이라, 물리 계산에 더 가까운 작은 쪽을 권합니다.'}<br>치는 세기는 두 식 어디에도 들어가지 않습니다. 세기는 친 뒤의 도착을 바꿉니다. 「숫자가 다른 까닭」을 아래에서 볼 수 있습니다.`]}
// 물음: 굵은 글자 한 줄
const ASK=(a,v)=>TW(a.id)?`출발 ${v?n1(shown(a.id,v).s):''}에서 1쿠션은?`:a.id==='kp'?'4쿠션 숫자는?':BK(a.id)?'도착하는 숫자는?':BI(a.id)?'몇 번 당점?':TH(a.id)?'두께와 회전은?':a.id==='tl'?'회전은 몇 팁?':['plus','two','f15'].includes(a.id)?'1쿠션은 코너에서 몇 칸?':a.id==='hl'||a.id==='hs'?`1쿠션수는?${a.p?` (${a.p}팁)`:''}`:'1쿠션수는?';
const B1='쿠션을 맞고 1적구를 맞힙니다',SUB={km:B1,kp:B1,ks:B1,kt:B1,kw:B1,kh:B1,v5:'1적구를 먼저 맞힙니다',tl:'1적구를 먼저 맞힙니다',ft:'1적구를 먼저 맞힙니다',sd:'1적구를 먼저 맞힙니다',sh:'1적구를 먼저 맞힙니다',s2:'1적구를 먼저 맞힙니다',bs:'1적구를 먼저 맞힙니다',bo:'1적구를 먼저 맞힙니다',bb:'1적구를 먼저 맞힙니다'};
const NAME=a=>({km:'넣어치기 곱하기',kp:'넣어치기 더하기',ks:'넣어치기 시드',kt:'넣어치기 도쿄',kw:'걸어치기 장쿠션',kh:'걸어치기 단쿠션',five:'파이브 앤 하프',v5:'파이브 앤 하프',plus:'플러스',two:'플러스\u00a02',f15:'15\u00a0시스템',hl:'하프',hs:'하프',dh2:'더블쿠션 하프 방식',d5:'더블쿠션 5½ 방식',tl:'더블쿠션 기울기 방식',dh:'회전 대회전',ft:'앞돌리기 볼',sd:'옆돌리기 볼',sh:'옆돌리기 제자리',s2:'옆돌리기 2대\u00a01',bs:'비껴치기 일출일몰',bo:'비껴치기 사우스',bb:'비껴치기 볼'})[a.id];
// 같은 갈래 안의 방식 이름(단추용)
const HOW=a=>({km:'곱하기',kp:'더하기',ks:'시드',kt:'도쿄',kw:'장쿠션',kh:'단쿠션',five:'쿠션 먼저',v5:'공 먼저',plus:'플러스',two:'플러스 2',f15:'15',hl:'긴 각',hs:'짧은 각',dh2:'하프식',d5:'5½식',tl:'기울기',dh:'회전',ft:'볼',sd:'볼',sh:'제자리',s2:'2대 1',bs:'일출일몰',bo:'사우스',bb:'볼'})[a.id];
const WHY={km:'장쿠션을 먼저 맞고 1적구 뒤의 틈으로 들어가는 길입니다.',kp:'장쿠션을 먼저 맞고 틈으로 들어간 뒤, 네 번째 쿠션 쪽에서 맞는 길입니다.',ks:'단쿠션을 먼저 맞고 장쿠션 쪽 틈으로 들어가는 길입니다.',kt:'장쿠션과 단쿠션을 맞고 떠 있는 1적구 뒤로 들어가는 길입니다.',kw:'장쿠션에 붙은 1적구 바로 앞 쿠션을 먼저 맞는 길입니다.',kh:'단쿠션에 붙은 1적구 바로 앞 쿠션을 먼저 맞는 길입니다.',five:'장쿠션부터 세 쿠션을 돌아 들어오는 길에 공이 있습니다.',v5:'1적구를 맞고 장쿠션부터 세 쿠션을 도는 길입니다.',plus:'단쿠션부터 맞고 두 장쿠션을 거쳐 들어오는 길입니다.',two:'단쿠션부터 맞고 두 장쿠션을 거치며, 출발이 20 안쪽입니다.',f15:'단쿠션부터 맞고, 옆 회전으로 조금 짧게 들어오는 길입니다.',hl:'회전 없이 코너를 돌아 나오는 길에 공이 있습니다.',hs:'단쿠션, 장쿠션을 지나 건너편 단쿠션으로 돌아오는 길입니다.',dh2:'두 장쿠션을 오간 뒤 단쿠션으로 들어가는 길입니다.',d5:'두 장쿠션을 오간 뒤 단쿠션으로 들어가는 길입니다.',tl:'1적구를 얇게 맞고 두 장쿠션을 오가는 길입니다.',dh:'한 바퀴를 크게 돌아 다섯 쿠션 뒤에 맞는 길입니다.',ft:'단쿠션 쪽 1적구를 맞고 단쿠션부터 크게 도는 길입니다.',sd:'장쿠션 쪽 1적구를 맞고 장, 단, 장쿠션으로 도는 길입니다.',sh:'겨냥선이 출발한 자리로 돌아오는 값을 기준으로 셉니다.',s2:'절반 두께 3팁이면 2쿠션이 1적구 칸의 절반인 것을 기준으로 셉니다.',bs:'장쿠션 가까운 1적구를 비껴 맞고 장, 단, 장쿠션으로 도는 길입니다.',bo:'단쿠션 가까운 1적구를 비껴 맞고 단, 장, 단쿠션으로 도는 길입니다.',bb:'장쿠션에 붙은 1적구를 좁은 각으로 비껴 맞는 길입니다.'};
return{BI,BK,TW,shown,tipOf,HOW,TH,val,lab,hits,opts,sayer,tip,calc,ASK,SUB,NAME,WHY,setup,atF}})();
if(typeof registerSystem==='function')(()=>{
const N=10,PASS=7,{el,PRI,say}=FHU,{kit,shuf,pick}=LINEKIT,FAM=MXK.FAM,KEYS=Object.keys(FAM),SH={five:'5½',plus:'플러스',half:'하프',dbl:'더블쿠션',dh:'대회전',front:'앞돌리기',side:'옆돌리기',bias:'비껴치기',hole:'넣어치기',hook:'걸어치기'};
const YEL='#ffd84d',PNK='#ff9d94',GRN='#5fe08a',SKY='#9be7ff',RED='#ff6a5c',DARK='rgba(12,16,24,.86)',INK='#15171a',ADVI=1000;
const at=i=>i<ADVI?MXD.b[i]:MXD.a[i-ADVI];
// 배치 하나 풀어 놓기. 길은 처음 볼 때 굴려서 기억한다
const memo=new Map();
function get(i){if(memo.has(i))return memo.get(i);const[b,k,yes,no,alt={}]=at(i),L={w:{x:b[0],y:b[1]},r:{x:b[2],y:b[3]},y:{x:b[4],y:b[5]}},A=([id,m,p,o])=>({id,m,p,o:o||null}),z={i,L,k,yes:{},no:{}};
 for(const f in yes)z.yes[f]=A(yes[f]);for(const f in no)z.no[f]=no[f]?{...A(no[f]),g:no[f][4]}:null;for(const f in z.yes)z.ms=Object.assign(z.ms||{},{[f]:[z.yes[f],...(alt[f]||[]).map(A)]}); // ms: 같은 갈래에서 고를 수 있는 방식들
 z.of=(f,i=0)=>z.ms[f][i]||z.ms[f][0];z.way=(f,i=0)=>{z.w=z.w||{};const n=f+i;return z.w[n]||(z.w[n]=MXK.play(L,z.yes[f]?z.of(f,i):z.no[f]))};memo.set(i,z);return z}
const bro=n=>{const c=n.charCodeAt(n.length-1)-0xAC00,j=c%28;return n+(c>=0&&j&&j!==8?'으로':'로')}; // 이름 뒤의 로/으로
const WIDE=q=>MXK.far(q.L.r,q.L.y)>MXK.WIDE;
const nope=(q,f)=>{const n=q.no[f];return!n?({front:'단쿠션 쪽 1적구를 맞혀 돌리는 배치가 아닙니다.',side:'장쿠션 쪽 1적구를 맞혀 돌리는 배치가 아닙니다.',bias:'쿠션 가까운 1적구를 비껴 맞힐 수 있는 배치가 아닙니다.',hole:'쿠션과 1적구 사이 틈으로 들어갈 수 있는 배치가 아닙니다.',hook:'쿠션에 붙은 1적구를 걸어 칠 수 있는 배치가 아닙니다.'})[f]||'이 수구 자리에서는 이 시스템의 숫자를 읽을 수 없습니다.':n.g>0?`가장 가까운 길도 공에서 ${FHU.kan2(n.g)} 떨어집니다.`:WIDE(q)?'공 하나만 맞거나, 조금만 어긋나도 빠집니다.':'공 옆을 지나갈 뿐 둘을 다 맞히지 못합니다.'};
// 답을 본 뒤 돌려 볼 길: 내가 푼 것, 같은 갈래의 다른 방식, 다른 갈래
const ring=z=>{const q=z.list[z.i].q;return[[z.f,z.how],...q.ms[z.f].map((_,i)=>[z.f,i]).filter(x=>x[1]!==z.how),...others(q,z.f).flatMap(f=>q.ms[f].map((_,i)=>[f,i]))]},turn=z=>{const l=ring(z);return l[(l.findIndex(x=>x[0]===z.see&&x[1]===z.si)+1)%l.length]};
const others=(q,f)=>KEYS.filter(k=>q.yes[k]&&k!==f);
// 10문제: 열 가지가 한 번씩 정답이 되고 나머지는 무작위. 놓친 배치 두 개까지, 그다음은 아직 안 푼 것부터
function deal(d,adv){const P=(adv?MXD.a:MXD.b).map((_,i)=>i+(adv?ADVI:0)),out=[];d.seen=d.seen||[];d.miss=d.miss||[];let again=2;
 for(const k of shuf([...KEYS,...shuf([...KEYS]).slice(0,N-KEYS.length)])){const l=shuf(P.filter(i=>at(i)[1]===k&&!out.includes(i)));if(l.every(i=>d.seen.includes(i)))d.seen=d.seen.filter(i=>!l.includes(i));const old=again?l.find(i=>d.miss.includes(i)):undefined;if(old!==undefined)again--;out.push(old!==undefined?old:l.find(i=>!d.seen.includes(i)))}
 return shuf(out).map(i=>{const q=get(i),Y=shuf(others(q,q.k)),X=shuf(Object.keys(q.no)).sort((a,b)=>!!q.no[b]-!!q.no[a]);let o=[...Y,...X.slice(0,6-Y.length),q.k]; // 심화도 일곱 개까지. 단추 줄이 늘지 않게
  if(!adv){const y=Y.length&&Math.random()<.5?1:0,x=X.slice(0,3-y);o=[q.k,...Y.slice(0,Math.max(y,3-x.length)),...x]}return{q,i,adv,o:o.sort((a,b)=>KEYS.indexOf(a)-KEYS.indexOf(b))}})}
const mp=(m,p)=>MXK.mir(p,m);
// 그 시스템의 숫자 자리: 출발(노랑), 1쿠션(분홍). 공을 먼저 맞히는 시스템은 겨냥선만
const long=(k,sg,o)=>v=>({x:sg>0?v/k*D:W-v/k*D,y:o?H+DF:-DF}),T5=long(10,-1,0);
const NUM={five:{s:[40,45,50,60,70],S:FHU.startPt,f:[0,10,20,30,40,50],F:FHU.aimPt},plus:{s:[10,20,30,40,50],S:long(10,1,1),f:[0,1,2],F:p=>({x:-DF,y:p*D}),u:'칸'},hl:{s:[20,30,40,50,60,70],S:v=>LINEKIT.px.half.LONG.S0(v),f:[0,10,20,30],F:v=>LINEKIT.px.half.LONG.A0(v)},hs:{s:[10,20,30,40,50,60],S:v=>LINEKIT.px.half.SHORT.S0(v),f:[0,10,20,30],F:v=>LINEKIT.px.half.SHORT.A0(v)},dh2:{s:[20,30,40,50,60,70,80],S:long(10,-1,1),f:[0,10,20,30,40,50],F:T5},d5:{s:[30,35,40,45,50],S:v=>({x:(50-v)/5*D,y:H+DF}),f:[20,30,40,50,60],F:T5}};
NUM.dh=NUM.five;NUM.two=NUM.f15=NUM.plus;NUM.v5={...NUM.five,s:[]};
// 비껴치기의 세 숫자 자리: 출발(하늘), 1적구(노랑), 도착(보라). 볼은 1적구와 도착
const cellX=k=>k>=1?k*D:k*(D+DF)-DF,topR=k=>({x:W-k*D,y:-DF}),botR=k=>({x:W-k*D,y:H+DF}),PUR='#e3b8ff';
const BNUM={bs:[[[-2,-1,0,1,2,3,4],s=>s>=0?{x:cellX(s),y:H+DF}:{x:-DF,y:H-cellX(-s)},SKY,'s'],[[-2,-1,0,1,2,3],v=>topR(2+v/2),YEL,'o'],[[0,1,2,3,4],T=>botR(T/2),PUR,'T']],
 bo:[[[-4,-3,-2,-1,0,1,2,3],s=>({x:cellX(3-s),y:H+DF}),SKY,'s'],[[-1,0,1,2,3,4],v=>({x:W+DF,y:(1+v/2)*D}),YEL,'o'],[[0,1,2,3],T=>({x:-DF,y:T*D}),PUR,'T']],
 bb:[[[5,10,15,20],v=>topR(v/10),YEL,'o'],[[0,5,10],T=>botR(T/10),PUR,'T']]};
for(const[id,l]of[['km',[5,10,15,20]],['kp',[1,2,3,4,5,6,7,8,9,10]],['ks',[5,10,15]],['kt',[10,20,30,40]],['kw',[0,1,2,3]],['kh',[10,20,30,40]]]){const Q=BNK.S[MXK.S[id].bank],two=!!Q.first,ip=(P,v)=>{let i=P.findIndex(p=>p[0]>=v);i=i<0?P.length-1:Math.max(1,i);const a=P[i-1],b=P[i],k=(v-a[0])/(b[0]-a[0]),g=j=>a[1][j]+(b[1][j]-a[1][j])*k;return{x:g('x'),y:g('y')}},KS=Object.keys(Q.K).map(Number).sort((a,b)=>a-b),PS=Q.S.map(s=>[s,Q.ST(s)]),PK=KS.map(k=>[k,Q.kAt(Q.K[k])]);BNUM[id]=[[Q.S,s=>id==='kt'&&s<6&&s>5?{x:-DF,y:H+DF-(s-5)*(D+DF)}:ip(PS,s),SKY,'s'],[KS,k=>ip(PK,k),YEL,'o'],[l,two?Q.first:Q.land,two?PNK:id==='kp'?'#5fe08a':PUR,'T']]}
const put=(q,p)=>[p.x<0?q.X(0)-q.o:p.x>W?q.X(W)+q.o:q.X(p.x),p.y<0?q.Y(0)-q.o:p.y>H?q.Y(H)+q.o:q.Y(p.y)];
const ends=(a,v)=>{const n=NUM[a.id],f=['plus','two','f15'].includes(a.id)?a.p:v.f;return n&&n.s.length?[mp(a.m,n.S(v.s)),mp(a.m,n.F(f))]:null};
// 숫자판. nums: 눈금 숫자까지, v: 지금 값(있으면 켠다)
function rails(q,a,nums,v,bs=[]){const B=BNUM[a.id];if(B){const Z=v&&MXA.shown(a.id,v);for(const[l,at,c,k]of B)for(const x of l)if(nums&&(!v||Math.abs(x-Z[k])>=(k==='T'&&{km:3,kp:.9,ks:3,kt:6,kh:6}[a.id]||(a.id==='bb'?4:a.id==='kh'?4:MXA.BK(a.id)?.35:.7))))q.tag(...put(q,mp(a.m,at(x))),String(x).replace('-','−'),DARK,c);
  if(v)for(const[,at,c,k]of B){const m=a.m,P=put(q,mp(m,at(Z[k]))),t=String(Z[k]).replace('-','−'),hw=q.fs*Math.max(.87,.4+.37*t.length),hh=q.fs*.78,[w,e]=geo.rot?[hh,hw]:[hw,hh],hit=bs.some(b=>Math.hypot(Math.max(0,Math.abs(q.X(b.x)-P[0])-w),Math.max(0,Math.abs(q.Y(b.y)-P[1])-e))<Math.abs(q.X(R)-q.X(0)));if(hit){const p=mp(m,at(Z[k]));P[0]+=p.x<0?-q.o:p.x>W?q.o:0;P[1]+=p.y<0?-q.o:p.y>H?q.o:0}q.tag(...P,t,c,INK,hit?.85:true)}return} // 이름표가 쿠션에 붙은 공을 덮으면 작게, 틀 바깥쪽으로
 const n=NUM[a.id];if(!n)return;const f=v&&(n.u?a.p:Math.round(v.f)),s=v&&n.s.length&&Math.round(v.s),band=(l,at,c)=>{if(l.length>1)q.band(l.map(x=>put(q,mp(a.m,at(x)))),c)};
 band(n.s,n.S,'rgba(255,216,77,.4)');band(n.f,n.F,'rgba(255,157,148,.45)');const T=(at,x,t,c,on)=>q.tag(...put(q,mp(a.m,at(x))),t,on?c:DARK,on?INK:c,on);
 if(nums){for(const x of n.s)if(!v||Math.abs(x-s)>4)T(n.S,x,String(x),YEL);for(const x of n.f)if(!v||Math.abs(x-f)>(n.u?.45:5))T(n.F,x,x?x+(n.u||''):n.u?'코너':'0',PNK)}
 if(v){if(n.s.length)T(n.S,v.s,String(s),YEL,true);T(n.F,n.u?a.p:v.f,f||!n.u?FHU.num2(f)+(n.u||''):'코너',PNK,true)}}
const hows=(ms,i,st='')=>`<div class="seg" role="group" aria-label="계산 방식" style="${st}">${ms.map((a,k)=>`<button data-how="${k}" aria-pressed="${k===(i||0)}" style="padding:0 2px;white-space:nowrap;min-height:36px;letter-spacing:-.05em">${MXA.HOW(a)}</button>`).join('')}</div>`;
const btn='font-size:15px;font-weight:700;min-height:46px;padding:0 2px;';
registerSystem({
 id:'mx-pick',group:'종합 연습',name:'종합 연습 · 어떤 시스템을 쓸까',short:'시스템 고르기',tag:'종합 연습',note:'배치 보고 정하기',
 mount(strip,body,api){this.api=api;const d=api.data('mx-pick');this.d=d;d.at=d.at!=null&&MXD.b[d.at]?d.at:0;this.q=null;this.run=(this.run||0)+1;this.shown=false;this.fam=get(d.at).k;
  strip.innerHTML='<div class="box grow" id="dhBox"></div>';this.body=body;this.guide();FHU.noTip();
  strip.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset,z=this.q;
   if(a.f){if(z)return;this.stop();this.fam=a.f;this.how=0;this.show();this.play(a.f)}
   else if(a.how!=null){this.stop();if(!z)this.how=+a.how;else if(z.step===2)this.setHow(+a.how);this.show();if(!z)this.play(this.fam)}
   else if(a.a!=null)this.answer(+a.a);
   else if(a.go==='roll')this.play(this.fam);
   else if(a.go==='deal'){this.stop();let n;do n=Math.floor(Math.random()*MXD.b.length);while(n===d.at);d.at=n;this.fam=get(n).k;this.how=0;api.save();this.show()}
   else if(a.go==='alt'){[z.see,z.si]=turn(z);this.stop();this.show();this.play(z.see)}
   else if(a.go==='quiz'||a.go==='adv'){this.stop();this.q={adv:a.go==='adv',list:deal(d,a.go==='adv'),i:0,ok:0,n1:0,n2:0,wrong:[],end:false,step:1};this.show()}
   else if(a.go==='learn'){this.stop();this.q=null;this.show()}
   else if(a.go==='next')this.next()};
  this.show()},
 stop(){this.run++;this.shown=false;this.rolling=false;this.api.stopAnim()},
 play(f){const q=this.q?this.q.list[this.q.i].q:get(this.d.at);if(!q.yes[f])return;const p=q.way(f,this.q?this.q.si:this.how);if(!p)return;const me=++this.run;this.shown=false;this.rolling=true;this.api.stopAnim();this.api.animPath(p.path,()=>{this.rolling=false;if(me===this.run&&curSys()===this){this.shown=true;this.show()}})},
 // 같은 갈래 안의 방식 고르기. 방식마다 보기와 정답이 따로 있다
 setHow(i){const z=this.q,q=z.list[z.i].q;z.how=i;z.a=q.of(z.f,i);z.v=q.way(z.f,i).v;z.o=MXA.opts(q.L,z.a,z.adv);z.ans=MXA.val(z.a,z.v)},
 answer(a){const z=this.q;if(!z||z.end)return;const it=z.list[z.i],q=it.q;
  if(z.step===1){const f=KEYS[a];z.pick=f;z.p1=!!q.yes[f];if(z.p1)z.n1++;z.f=z.p1?f:q.k;this.setHow(0);z.step=2;this.show();return}
  if(z.step!==2)return;z.got=a;z.p2=a===z.ans;if(z.p2)z.n2++;z.good=z.p1&&z.p2;z.step=3;z.see=z.f;z.si=z.how;const d=this.d;FHU.solved(d);d.seen=[...new Set([...(d.seen||[]),it.i])];d.miss=(d.miss||[]).filter(i=>i!==it.i);if(z.good)z.ok++;else{d.miss.push(it.i);z.wrong.push([q,z.f,z.p1,z.pick,z.how])}
  d.t1=(d.t1||0)+(z.p1?1:0);d.t2=(d.t2||0)+(z.p2?1:0);this.api.save();this.show();this.play(z.f)},
 next(){const z=this.q;if(!z||z.step!==3)return;this.stop();if(++z.i>=z.list.length){z.i--;z.end=true;FHU.finish(this.d,z,PASS);this.api.save()}else{z.step=1;z.see=null}this.show()},
 tap(){return false},
 guide(){this.rot=FHU.pose();this.body.innerHTML=GUIDE1()+LINEKIT.px.side.WHYGAP()+'<div class="box"><h3>내 기록</h3><div id="dhRec"></div></div>'+SRC},
 // 왜 이 시스템인지 한 줄
 why(q,f,i){return MXA.WHY[q.of(f,i).id]},
 show(){const d=this.d,z=this.q,box=el('dhBox');if(!box)return;this.api.setHead('<b>종합</b> 연습','이 배치에 맞는 시스템부터 고릅니다.');
  if(!z){const q=get(d.at),f=this.fam,yes=q.yes[f]&&q.of(f,this.how),ms=yes?q.ms[f]:[],c=k=>q.yes[k]?`<i style="position:absolute;left:3px;top:1px;font:800 12px/1 sans-serif;color:${k===f?'#1f8a4c':'#5fe08a'}">✓</i>`:'';
   box.innerHTML=`<div class="seg sg2 sgk" role="group" aria-label="시스템" style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr))">${KEYS.map(k=>`<button data-f="${k}" aria-pressed="${k===f}" style="position:relative;padding:0 1px;font-size:13px;letter-spacing:-.05em;white-space:nowrap;min-height:36px">${c(k)}${SH[k]}</button>`).join('')}</div>
    <div class="mxr" style="display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;margin-top:4px"><div class="res" aria-live="polite" style="flex:1 1 150px;min-width:0;min-height:30px"><b class="${yes?'c-gold':'c-red'}">${yes?`${bro(MXA.NAME(yes))} 됩니다`:q.no[f]===undefined?`${bro(FAM[f])} 아슬아슬합니다`:`${bro(FAM[f])} 안 됩니다`}</b>${yes?this.why(q,f,this.how):q.no[f]===undefined?'맞을 수도 있지만 여유가 적어 권하지 않습니다.':nope(q,f)}</div>${ms.length>1?`<button class="sbtn" data-how="${((this.how||0)+1)%ms.length}" style="flex:0 1 auto;padding:0 10px;min-height:32px;white-space:nowrap">${MXA.HOW(ms[((this.how||0)+1)%ms.length])} 보기</button>`:''}</div>
    <div style="display:grid;grid-template-columns:repeat(${yes?4:3},minmax(0,1fr));gap:6px;margin-top:8px">${yes?'<button class="sbtn" data-go="roll">치기</button>':''}<button class="sbtn" data-go="deal" style="padding:0 2px">새 배치</button>${FHU.starts()}</div>`}
  else if(z.end)box.innerHTML=`<div class="res" aria-live="polite">${FHU.endText(z,d,0,N,PASS)} 시스템 고르기 ${z.n1}개, 계산 ${z.n2}개를 맞혔습니다.</div>${z.wrong.length?`<ul style="margin:8px 0">${z.wrong.map(([q,f,p1,pk,h])=>`<li>${p1?`${MXA.NAME(q.of(f,h))}: ${MXA.calc(q.of(f,h),q.way(f,h)).calc[0]}`:`${FAM[pk]} 대신 ${MXA.NAME(q.of(f,h))}: ${this.why(q,f,h)}`}</li>`).join('')}</ul>`:''}${FHU.endBtns(z,'배치 보기',PASS,null)}`;
  else{const it=z.list[z.i],q=it.q,s=z.step,ot=s===3?others(q,z.f):[],ms=s>1?q.ms[z.f]:[],nx=s===3&&ot.length+ms.length>1?turn(z):null,mine=z.see===z.f&&z.si===z.how,opt=(v,t,on,ok,bad)=>`<button class="sbtn" data-a="${v}" ${on?'':'disabled'} style="${btn}${s===1&&it.o.length>4?'min-height:38px;font-size:14px;':''}${ok?'opacity:1;background:#1f8a4c;color:#fff':bad?'opacity:1;background:var(--acc);color:#fff':''}">${t}</button>`,n=it.o.length,cell=s===1&&n>4,quit=x=>`<button class="sbtn" data-go="learn" ${x||''}>그만하기</button>`;
   const nm=z.a&&MXA.NAME(z.a),ask=s===1?'어떤 시스템으로 칠까요?':s===2?`${z.p1?'맞았습니다.':`${bro(SH[z.pick])} 안 됩니다.`} ${nm}, ${MXA.ASK(z.a,z.v)}`:!mine?`${MXA.NAME(q.of(z.see,z.si))}, ${MXA.lab(q.of(z.see,z.si),MXA.val(q.of(z.see,z.si),q.way(z.see,z.si).v))}: ${MXA.calc(q.of(z.see,z.si),q.way(z.see,z.si)).calc[0]}`:`${z.good?'맞았습니다.':z.p1?'계산이 틀렸습니다.':z.p2?'시스템이 틀렸습니다.':'틀렸습니다.'} ${MXA.calc(z.a,q.way(z.f,z.how)).calc[0]}`;
   box.innerHTML=`<div style="display:flex;justify-content:space-between;font-size:13px;color:var(--mute)">${FHU.pos(z,N)}<span>맞힘 ${z.ok}</span></div><div class="res" aria-live="polite" style="margin-top:4px"><b class="${s===2?z.p1?'c-gold':'c-red':s===3&&mine?z.good?'c-gold':'c-red':''}">${ask}</b>${s===2?z.p1?ms.length>1?'계산하는 방식을 아래에서 바꿀 수 있습니다.':this.why(q,z.f,z.how):nope(q,z.pick):s===3?!mine?this.why(q,z.see,z.si):`${nm}${z.p1?'':'의 길'}입니다.${ms.length>1?` ${bro(ms.filter((_,i)=>i!==z.how).map(MXA.HOW).join(', '))}도 풀 수 있습니다.`:''}${ot.length?` 이 배치는 ${bro(ot.map(k=>FAM[k]).join(', '))}도 됩니다.`:''}`:''}</div>
    <div class="opts lw" style="display:grid;grid-template-columns:repeat(${s===1?cell&&box.clientWidth>=540?n+1:4:z.o.length},minmax(0,1fr));gap:6px;margin-top:8px">${s===1?it.o.map(k=>opt(KEYS.indexOf(k),SH[k],true)).join('')+(cell?quit(`style="font-size:14px;min-height:38px;padding:0 2px"`):''):z.o.map(v=>opt(v,MXA.lab(z.a,v),s===2,s===3&&v===z.ans,s===3&&v===z.got)).join('')}</div>
    ${s===2&&ms.length>1?`<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${hows(ms,z.how,`flex:${ms.length} 1 ${ms.length*70}px;min-width:0`)}${quit('style="flex:1 1 84px;padding:0 2px;min-height:36px"')}</div>`:cell?'':`<div class="g2" style="margin-top:6px${nx?';grid-template-columns:repeat(3,minmax(0,1fr))':''}">${quit()}${nx?`<button class="sbtn" data-go="alt" style="padding:0 2px">${nx[0]===z.f&&ms.length>1?MXA.HOW(q.of(...nx))+' 보기':'다른 길'}</button>`:''}<button class="sbtn" data-go="next" ${s===3?PRI:'disabled'}>다음</button></div>`}`}
  {const f=z?z.see:this.fam,q=z?z.end?null:z.list[z.i].q:get(d.at),ok=q&&f&&q.yes[f],on=ok&&(!z||z.step===3);let c=null;if(on){const h=z?z.si:this.how,a=q.of(f,h);c=MXA.calc(a,q.way(f,h));c.title=`${MXA.NAME(a)} 계산 과정`}FHU.calc(this.body,on?c:z&&!z.end?null:false)}
  el('dhRec').innerHTML=FHU.rec(d,N,PASS,'문제',d.cnt?`시스템 고르기는 ${d.t1||0}번, 계산은 ${d.t2||0}번 맞혔습니다.`:'',true,true);this.api.render()},
 // 당구대가 돌 방향(v2.30, 12-31 사용자: 자동인데 돌지 않는 배치가 있음). 시스템을 고르기 전에는 답이 드러나지 않게 수구가 앞에 오도록만 하고,
 // 시스템이 정해지면 그 길로 맞춘다. 값을 고르기 전에는 1적구나 1쿠션 숫자판의 가운데를 보아 겨냥이 드러나지 않는다
 dir(){const z=this.q,d=this.d;if(!d)return null;if(z&&z.end)return this.to||null;const q=z?z.list[z.i].q:get(d.at),w=q.L.w;if(z&&z.step===1)return this.to=[w,{x:W/2,y:H/2}];
  const s2=z&&z.step===2,f=z?s2?z.f:z.see:this.fam,h=z?s2?z.how:z.si:this.how,a=q.yes[f]&&q.of(f,h);
  if(s2){const n=NUM[a.id];return this.to=[w,a.o?q.L[a.o]:mp(a.m,n.F((n.f[0]+n.f[n.f.length-1])/2))]}
  const p=((a||q.no[f])&&q.way(f,h)||q.way(q.k)).path;return this.to=p.slice(0,2).map(([x,y])=>({x,y}))},
 draw(g,h){const d=this.d;if(!d)return;if(this.rot!==FHU.pose()){this.rot=FHU.pose();setTimeout(()=>{if(curSys()===this&&el('dhBox')){this.guide();this.show()}})}
  const z=this.q;this.avoid=[];if(z&&z.end)return;const u=kit(g,h),q=z?z.list[z.i].q:get(d.at),s=z?z.step:3,f=z?s===1?null:s===2?z.f:z.see:this.fam,hw=z?s===2?z.how:z.si:this.how,a=f&&q.yes[f]&&q.of(f,hw),bad=z?s===2&&!z.p1?z.pick:null:a?null:f,soon=[];let tip=null;
  if(bad&&q.no[bad]){const w=q.way(bad);if(w){u.line(w.path.map(([x,y])=>({x,y})),RED,2.5,[9,6]);soon.push(w.path)}}
  if(a){const w=q.way(f,hw),v=w.v,e=ends(a,v),o=a.o&&q.L[a.o],done=s===3;
   if(done&&e)u.line(e,'rgba(255,255,255,.7)',2);if(done&&this.shown)u.way(w.path,GRN);if(done)soon.push(w.path);
   rails(u,a,!z||!z.adv,done?v:null,[q.L.r,q.L.y]);if(o){if(MXA.BK(a.id)){const Q=BNK.S[MXK.S[a.id].bank],w0=mp(a.m,q.L.w),O=mp(a.m,o),E=Q.first?Q.first(v.f):a.id==='kh'?{x:W,y:O.y}:{x:O.x,y:0},S0=BNUM[a.id][0][1](v.s);if(Q.first?done:done||!z.adv)u.line([mp(a.m,S0),mp(a.m,E)],SKY,2,[7,6]);if(Q.first&&!done){const K=mp(a.m,a.id==='ks'?{x:W-v.kk*D,y:0}:{x:W,y:v.kk*D});u.grip(K.x,K.y,K.x<=0?1:K.x>=W?-1:0,K.y<=0&&a.id==='ks'?1:K.y>=H&&a.id==='ks'?-1:0,YEL)}}else if(BNUM[a.id]&&(done||!z.adv)){const W0=mp(a.m,q.L.w),O=mp(a.m,o),dx=O.x-W0.x,dy=W0.y-O.y,k=Math.min((H+DF-O.y)/dy,(O.x+DF)/dx),F={x:O.x-dx*k,y:O.y+dy*k},A=mp(a.m,F);u.line([o,A],SKY,2,[7,6]);if(a.id==='bb'){const C=mp(a.m,{x:O.x,y:F.y});u.line([o,C],'rgba(255,255,255,.75)',1.5,[4,5]);u.band([put(u,C),put(u,A)],'rgba(155,231,255,.8)')}}else if(!done)u.line([q.L.w,o],'rgba(255,255,255,.7)',2,[4,6]);u.float(u.X(o.x),u.Y(o.y)-u.fs*2.2,'1적구','rgba(255,255,255,.92)',INK)}
   tip=MXA.tip(a,v);if(!done&&MXA.BI(a.id))tip={text:'몇 번?'};else if(!done&&(a.id==='tl'||MXA.TH(a.id)))tip={text:'몇 팁?'}}
  u.ball(q.L.r,COL.r);u.ball(q.L.y,COL.y);const c=h.anim||q.L.w;u.ball(c);
  this.avoid=u.obs.map(b=>({x:u.X(b.x),y:u.Y(b.y)}));const key='mx'+[q.i,s,f,hw,bad],bs=[q.L.w,q.L.r,q.L.y];
  if(tip)this.avoid.push(...u.tipBall(this,key,{...tip,balls:bs,soon}));else{u.flush({balls:bs,soon});for(const b of bs)this.avoid.push({x:u.X(b.x),y:u.Y(b.y)})}},
 _t:{deal:(adv)=>deal({},adv),get,nope}
});
const GUIDE1=()=>`<div class="box"><h3>시스템을 고르는 순서</h3><ol><li><b>공을 먼저 맞힐 수 있는지</b> 봅니다. 1적구가 단쿠션 가까이면 앞돌리기, 장쿠션 가까이면 옆돌리기나 더블쿠션 기울기부터 살핍니다. 1적구를 맞고 옆돌리기와 반대쪽으로 도는 비껴치기도 봅니다.</li><li>1적구가 쿠션에 <b>붙어 있으면 걸어치기</b>, 쿠션과의 사이에 <b>공 하나 틈</b>이 있으면 넣어치기를 봅니다.</li><li><b>두 공이 모여 있으면</b> 쿠션을 먼저 치는 길을 봅니다. 두 공 사이로 들어오는 길이 어느 쪽에서 오는지 거꾸로 따라갑니다.</li><li><b>1쿠션까지 가는 선</b>이 다른 공에 막히지 않는지 봅니다.</li><li>되는 길이 여럿이면 <b>짧은 길, 읽기 쉬운 숫자</b>를 고릅니다.</li></ol></div>
<div class="box"><h3>열 가지의 길</h3><ul>${[['five','장쿠션, 단쿠션, 장쿠션을 돌아 들어옵니다. 1쿠션까지 선이 잘 보이고 회전을 다 줄 수 있을 때 먼저 봅니다.'],['plus','단쿠션부터 치고 두 장쿠션을 거칩니다. 출발이 20 안쪽이면 플러스 2, 조금 짧게 보낼 때는 15 시스템입니다.'],['half','회전 없이 코너로 보내는 길입니다. 코너를 돌아 나온 뒤에 공이 있을 때도 씁니다.'],['dbl','마주 보는 장쿠션을 오간 뒤 단쿠션으로 갑니다. 공이 단쿠션 가까이 있을 때 봅니다.'],['dh','한 바퀴를 크게 돕니다. 짧은 길이 막혔고 공이 코너 가까이 있을 때 봅니다.'],['front','단쿠션 쪽 1적구를 맞고 단쿠션부터 돕니다. 두께와 회전으로 도착을 고릅니다.'],['side','장쿠션 쪽 1적구를 맞고 장쿠션부터 돕니다. 볼, 제자리, 2대 1 가운데 읽기 쉬운 것으로 두께와 회전을 정합니다.'],['bias','쿠션 가까운 1적구를 비껴 맞고 그 쿠션부터 돕니다. 장쿠션 쪽이면 일출일몰이나 볼, 단쿠션 쪽이면 사우스입니다.'],['hole','쿠션을 먼저 맞고 쿠션과 1적구 사이 틈으로 들어가 공의 뒤를 맞힙니다. 장쿠션 먼저면 곱하기(3쿠션 계산)나 더하기(4쿠션 계산), 단쿠션 먼저면 시드, 단쿠션 쪽에 떠 있는 공이면 도쿄입니다.'],['hook','쿠션에 붙은 1적구의 바로 앞 쿠션을 먼저 맞히고 공을 맞힙니다.']].map(([k,t])=>`<li><b>${FAM[k]}</b>: ${t}</li>`).join('')}</ul></div>
<div class="box"><h3>정답을 정한 방법</h3><ul><li>배치마다 열 가지 시스템을 당구대 네 방향으로 모두 계산해 보았습니다.</li><li>계산대로 보낸 길이 두 공을 맞히고, 도착이 양쪽으로 8분의 1칸쯤 어긋나도 맞으면 <b>되는 시스템</b>입니다. 단쿠션을 먼저 치는 하프는 허용을 16분의 1칸으로 보았습니다.</li><li>되는 시스템이 여럿이면 <b>어느 것을 골라도 정답</b>입니다. 답을 고른 뒤 「다른 길」에서 나머지를 볼 수 있습니다.</li><li>같은 길을 <b>여러 방식으로 계산</b>할 수 있으면 두 번째 물음에서 방식을 고릅니다. 옆돌리기의 볼과 제자리, 비껴치기의 일출일몰과 볼, 더블쿠션의 하프식과 5½식 같은 것입니다. 방식마다 답이 조금 다를 수 있고, 고른 방식의 답이면 정답입니다.</li><li>맞을 듯 말 듯한 시스템은 문제의 보기에 내지 않습니다.</li><li>시스템과 계산을 둘 다 맞혀야 한 문제를 맞힌 것으로 셉니다.</li></ul></div>`;
const SRC=`<div class="box"><h3>자료</h3><p>숫자와 규칙은 각 시스템 화면과 같습니다. 근거가 된 강의는 그 화면의 자료 칸에 있습니다. 배치는 이 앱에서 계산해 골랐고, 공을 맞힌 뒤의 길은 물리 엔진으로 굴렸습니다. 실제 당구대에서는 천과 쿠션에 따라 반 칸쯤 다를 수 있습니다.</p></div>`;
})();
