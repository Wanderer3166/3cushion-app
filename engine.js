// ===== 공용 물리 엔진 (모든 모드·시스템이 함께 씀) =====
// 대대 플레이 면 2844×1422mm, 공 지름 61.5mm. 좌표: x=장쿠션 방향, y=단쿠션 방향(아래로 +), y=0이 위 장쿠션.
const W=2844,H=1422,R=30.75,D=W/8;
/* v1.55: 포인트(다이아몬드) 줄이 쿠션 날에서 바깥으로 떨어진 거리(mm, 대대 추정값). 시스템의 수구수·1쿠션수는 이 줄에서 읽음 */
const DF=95;
// 쿠션 반발(E)·접선 보존(KT)·회전 반사(KS)·쿠션 1회당 회전 잔존(KDEC): 파이브 앤 하프 코너 50 기준 경로에 맞춰 보정
const E=0.8,KT=0.8,KS=0.2,KDEC=0.8;
const SPEEDS=[2400,3300,4300,5500],SPN=['약하게','중약','중간','강하게'];
// 당점: 큐 끝이 닿는 위치 기준. 큐팁 지름 12mm.
// v1.29(사용자 승인 "전부 물리로"): 3팁 = 미스큐 한계 0.5R(≈15.4mm) → 1팁 = 0.5R/3 ≈ 5.1mm. 이보다 바깥은 큐가 미끄러져 실제로 칠 수 없음.
//  근거: Alciatore TP A.30(최대 당점 0.5R = 미스큐 한계). 예전 1팁 6~9mm 설정은 물리 한계를 넘어 무시함.
const TIPD=12,MAXOFF=0.5*30.75;let TIPMM=MAXOFF/3;const TIPVIS=0.65*30.75/3; // 그림용: 3팁 원을 공 반지름의 0.65에 그림(12-24 사용자: 0.8은 너무 바깥, 모든 화면 같게). 물리는 TIPMM
function setTipMM(v){} // 예전 설정 호환용(무시)
// 큐-공 충돌(Alciatore TP A.30): 같은 큐 속도에서 당점이 바깥일수록 공이 느림. mb 공 0.21kg, ms 큐 0.51kg(18oz), e 팁 반발 0.73(중간 경도 팁 실측 0.71~0.75)
// 스쿼트(TP A.31): 옆 당점이면 수구가 반대쪽으로 비껴 출발. sq = 공 질량 / 큐 끝 유효 질량(일반 큐 약 20, 저스쿼트 약 40). 0이면 끔.
const CUE={mb:0.21,ms:0.51,e:0.73,sq:0}; // sq 0 = 겨냥 자동 보정(공이 겨냥선대로 출발). 20 일반 큐·40 저스쿼트 = 겨냥선이 큐 방향, 공은 스쿼트만큼 비껴감
function cueEff(x){const mr=CUE.mb/CUE.ms,e=CUE.e,k=2.5*x*x,A=1+mr+k,eta=(mr*(1+e)**2+(1-e*mr)**2)/(1+mr)**2;return(1+Math.sqrt(Math.max(0,1-A*(1-eta)/mr)))/A}
function squirtA(br){if(!CUE.sq||!br)return 0;const c=1-br*br;return Math.sign(br)*Math.atan(2.5*Math.abs(br)*Math.sqrt(c)/(1+CUE.sq+2.5*c))}
// 좌우 −3~+3팁, 상하 +3(상단)~−3(하단)팁
const VLV=[3,2,1,0,-1,-2,-3];
const vName=n=>n===0?'중단':(n>0?'상단 ':'하단 ')+Math.abs(n)+'팁';
// 타격 직후 회전비(1=자연 굴림) = 2.5 × 타점 높이/반지름
// vert는 VLV 번호(0=상단3팁 … 6=하단3팁). 실전 게임의 반 팁 단위 당점을 위해 소수 번호도 허용(VLV[i]=3−i)
const S0v=vert=>2.5*(3-vert)*TIPMM/R;
const RAIL=['위 장쿠션','오른쪽 단쿠션','아래 장쿠션','왼쪽 단쿠션'],RS=['위장','우단','아래장','좌단'];
const COL={w:'#f7f6f0',y:'#f6c21b',r:'#d8261d'},NM={w:'흰공',y:'노란공',r:'빨간공'};
const NRM=[[0,1],[-1,0],[0,-1],[1,0]];
const MU=1960;
// ===== 물리 엔진 v2 (v1.17, 사용자 요청: 손으로 맞춘 보정값 대신 과학적 근거가 있는 모델) =====
// 공 상태 = 위치·속도·회전(ωx,ωy,ωz) 전부. 당점은 큐가 준 회전으로만 반영되고, 이후 경로는 물리 법칙으로 계산한다.
//  · 천 위 움직임: 미끄럼(마찰 μs) → 자연 구름(구름 저항 A) → 정지. 옆회전(ωz)은 천과의 비틀림 마찰로 천천히 줄어듦.
//    (pooltool 의 sliding/rolling/spinning 해석해와 같은 식)
//  · 쿠션: Mathavan, Jackson & Parkin (2010) "A theoretical analysis of billiard ball dynamics under cushion impacts",
//    Proc. IMechE Part C 224(9). 쿠션이 공 중심보다 높은 곳(37mm)을 누르고, 쿠션·천 두 곳의 마찰과 반발을 충격량 단위로 적분.
//    pooltool(github.com/ekiefl/pooltool) 의 구현을 그대로 옮김.
//    Portions derived from pooltool, licensed under the Apache License 2.0 (licenses/Apache-2.0.txt). Ported from Python to JavaScript and modified.
//  · 공끼리: 마찰 없는 순간 충돌(반발 0.95), 회전은 그대로 → 밀어치기·끌어치기 곡선은 남은 회전이 천에서 만들어 냄.
// 값(3쿠션 공 210g, 지름 61.5mm, UMB 쿠션 높이 37mm): 천 미끄럼 마찰 0.2, 쿠션 마찰 0.25(사용자 실전 경로로 맞춘 유일한 값, pooltool 기본 0.15·Mathavan 실측 스누커 0.14), 쿠션 반발 0.85, 비틀림 마찰 → ωz 감속 10.9 rad/s²
const PHY={M:0.21,h:0.037,ec:0.85,fc:0.25,us:0.2,eb:0.95,ASP:5*(10*2/5/9)*9.81/2,NSTEP:60,eta:1};
// 엔진 좌표(y 아래로 +)를 물리 좌표(Y 위로 +, z 위로 +)로: Y=H−y. 회전 방향이 실제와 같게 하려고 바꿔서 계산한다.
// 큐 타격: 당점 좌우 side 팁(오른쪽 +), 상하 vert 번호(VLV) → ω = 5·v·오프셋/(2R²)
// v0 = 정중앙을 칠 때의 공 속도(세기 눈금). 실제 공 속도는 당점 거리에 따라 cueEff 비율로 줄어듦(같은 큐 속도).
function strike(x,y,ang,v0,side,vert){
 let a=side*TIPMM*PHY.eta,b=(3-vert)*TIPMM*PHY.eta;const off=Math.hypot(a,b);if(off>MAXOFF){a*=MAXOFF/off;b*=MAXOFF/off} // 미스큐 한계 안으로
 const v=v0*cueEff(Math.hypot(a,b)/R)/cueEff(0),sq=squirtA(a/R),an=ang-sq; // 오른쪽 당점(a>0) → 수구는 왼쪽으로 비껴 감
 const dx=Math.cos(an),dy=-Math.sin(an),k=5*v/(2*R*R);v0=v;
 // r̂ = d×ẑ = (dy,−dx): 오른쪽. 윗당점 회전축 = −r̂
 return{x,y:H-y,vx:dx*v0,vy:dy*v0,wx:-dy*k*b,wy:dx*k*b,wz:k*a};
}
function spinDecay(b,t){if(b.wz){const d=PHY.ASP*t;b.wz=Math.abs(b.wz)<=d?0:b.wz-Math.sign(b.wz)*d}}
// t초 동안 움직임(미끄럼→구름→정지 전환 포함). A = 구름 감속(mm/s²)
function evolve(b,t,A){
 let guard=0;
 while(t>1e-12&&guard++<4){
  const ux=b.vx-R*b.wy,uy=b.vy+R*b.wx,u=Math.hypot(ux,uy),v=Math.hypot(b.vx,b.vy);
  if(u>0.5){const ts=2*u/(7*MU),h=Math.min(t,ts),ex=ux/u,ey=uy/u,k=5*MU/(2*R);
   b.x+=b.vx*h-0.5*MU*h*h*ex;b.y+=b.vy*h-0.5*MU*h*h*ey;b.vx-=MU*h*ex;b.vy-=MU*h*ey;b.wx-=k*h*ey;b.wy+=k*h*ex;spinDecay(b,h);
   if(h>=ts-1e-12){b.wx=-b.vy/R;b.wy=b.vx/R}t-=h}
  else if(v>0.5){const tr=v/A,h=Math.min(t,tr),ex=b.vx/v,ey=b.vy/v;
   b.x+=b.vx*h-0.5*A*h*h*ex;b.y+=b.vy*h-0.5*A*h*h*ey;b.vx-=A*h*ex;b.vy-=A*h*ey;spinDecay(b,h);
   if(h>=tr-1e-12){b.vx=b.vy=0}b.wx=-b.vy/R;b.wy=b.vx/R;t-=h}
  else{b.vx=b.vy=b.wx=b.wy=0;spinDecay(b,t);t=0}
 }
}
// 지금 움직임 단계(미끄럼/구름)가 끝나기까지 시간과 그동안의 가속도
function phase(b,A){
 const ux=b.vx-R*b.wy,uy=b.vy+R*b.wx,u=Math.hypot(ux,uy),v=Math.hypot(b.vx,b.vy);
 if(u>0.5)return{T:2*u/(7*MU),ax:-MU*ux/u,ay:-MU*uy/u,slide:true};
 if(v>0.5)return{T:v/A,ax:-A*b.vx/v,ay:-A*b.vy/v,slide:false};
 return null;
}
// --- Mathavan(2010) 쿠션 충돌: 쿠션 좌표(공이 +y 방향으로 쿠션에 들어감), SI 단위 ---
// 쿠션 접점(I)·천 접점(C)의 미끄럼 방향(단위벡터). 원 코드의 atan2→sin/cos 와 같은 값
function mvStep(st,Rm,s,c,dp){
 const{M}=PHY,mus=PHY.us,muw=PHY.fc,vx=st[0],vy=st[1],wx=st[2],wy=st[3],wz=st[4];
 const xI=vx+wy*Rm*s-wz*Rm*c,yI=-vy*s+wx*Rm,xC=vx-wy*Rm,yC=vy+wx*Rm,nI=Math.hypot(xI,yI),nC=Math.hypot(xC,yC);
 const cI=nI>0?xI/nI:1,sI=nI>0?yI/nI:0,cC=nC>0?xC/nC:1,sC=nC>0?yC/nC:0,q=s+muw*sI*c,f=5/(2*M*Rm);
 st[0]-=(muw*cI+mus*cC*q)*dp/M;
 st[1]-=(c-muw*s*sI+mus*sC*q)*dp/M;
 st[2]+=-f*(muw*sI+mus*sC*q)*dp;
 st[3]+=-f*(muw*cI*s-mus*cC*q)*dp;
 st[4]+=f*(muw*cI*c)*dp;
}
// 충돌 식은 속도·회전을 k배 하면 결과도 k배(동차)라서, 비율로 기억해 두고 다시 씀(해법 찾기 속도)
const MVC=new Map(),MVQ=60;
function mathavan(vx,vy,wx,wy,wz){
 if(!(vy>1e-6))return[vx,vy,wx,wy,wz];
 const Rm=R/1000,q=x=>Math.round(x*MVQ),key=q(vx/vy)+','+q(wx*Rm/vy)+','+q(wy*Rm/vy)+','+q(wz*Rm/vy);
 let o=MVC.get(key);
 if(!o){if(MVC.size>300000)MVC.clear();const a=x=>q(x)/MVQ;o=mathavanRaw(a(vx/vy),1,a(wx*Rm/vy)/Rm,a(wy*Rm/vy)/Rm,a(wz*Rm/vy)/Rm);MVC.set(key,o)}
 return o.map(x=>x*vy);
}
function mathavanRaw(vx,vy,wx,wy,wz){
 const Rm=R/1000,s=(PHY.h-Rm)/Rm,c=Math.sqrt(1-s*s),N=PHY.NSTEP,M=PHY.M;
 let st=[vx,vy,wx,wy,wz],W=0;
 // 압축: 쿠션 쪽 속도(vy)가 0이 될 때까지
 let dp=Math.max(M*vy/N,1e-7),g=0;
 while(st[1]>0&&g++<20*N){const b0=st[0],b1=st[1],b2=st[2],b3=st[3],b4=st[4];mvStep(st,Rm,s,c,dp);
  if(st[1]<=0){st=[b0,b1,b2,b3,b4];let d=dp;for(let i=0;i<8;i++){d/=2;const t=st.slice();mvStep(t,Rm,s,c,d);if(t[1]>0){W+=d*Math.abs(t[1])*c;st=t}}break}
  W+=dp*Math.abs(st[1])*c}
 // 복원: 압축 때 일의 e² 만큼 되돌려 줌
 const T=PHY.ec*PHY.ec*W;let w=0;dp=Math.max(M*vy*PHY.ec/N,1e-7);g=0;
 while(w<T&&g++<20*N){const dw=dp*Math.abs(st[1])*c;
  if(w+dw>T){const d=(T-w)/Math.max(1e-9,Math.abs(st[1])*c);mvStep(st,Rm,s,c,d);break}
  mvStep(st,Rm,s,c,dp);w+=dp*Math.abs(st[1])*c}
 return st;
}
// 레일 번호(0 위 장, 1 오른쪽 단, 2 아래 장, 3 왼쪽 단) → 공에서 쿠션으로 향하는 법선(물리 좌표)
const PN=[[0,1],[1,0],[0,-1],[-1,0]];
function cushionHit(b,rail){
 const[nx,ny]=PN[rail],phi=Math.PI/2-Math.atan2(ny,nx),co=Math.cos(phi),si=Math.sin(phi);
 const rot=(x,y,c,s)=>[c*x-s*y,s*x+c*y];
 const[vx,vy]=rot(b.vx,b.vy,co,si),[wx,wy]=rot(b.wx,b.wy,co,si);
 const o=mathavan(vx/1000,vy/1000,wx,wy,b.wz);
 const[v2x,v2y]=rot(o[0]*1000,o[1]*1000,co,-si),[w2x,w2y]=rot(o[2],o[3],co,-si);
 b.vx=v2x;b.vy=v2y;b.wx=w2x;b.wy=w2y;b.wz=o[4];
 return Math.abs(vy); // 쿠션에 들어간 속도(소리용)
}
// 공끼리(마찰 없음): a가 c를 n 방향으로 맞힘
// 공끼리 충돌(v1.29): 반발 eb + 접점 마찰. 마찰계수 μ = 0.00995 + 0.108·e^(−1.088·v_rel[m/s]) (Alciatore 실측 맞춤식, pooltool 기본값)
// 접점 미끄럼을 줄이는 쪽으로 마찰 충격량(최대 μ·J, 미끄럼이 멈추면 거기까지) → 스로(적구 방향 틀어짐)와 회전 전달. pooltool frictional_inelastic 과 같은 방식
function ballHit(a,c,nx,ny){
 const p=(a.vx-c.vx)*nx+(a.vy-c.vy)*ny;if(p<=0)return 0;const q=(1+PHY.eb)/2*p;
 a.vx-=nx*q;a.vy-=ny*q;c.vx+=nx*q;c.vy+=ny*q;
 const aw=[a.wx||0,a.wy||0,a.wz||0],cw=[c.wx||0,c.wy||0,c.wz||0];
 // 접점 속도: v + ω×r (a는 r=+R·n, c는 r=−R·n)
 const ux=a.vx+(-aw[2]*ny*R)-(c.vx+(cw[2]*ny*R)),uy=a.vy+(aw[2]*nx*R)-(c.vy+(-cw[2]*nx*R)),uz=(aw[0]*ny-aw[1]*nx)*R-(-(cw[0]*ny-cw[1]*nx)*R);
 const un=ux*nx+uy*ny,tx=ux-un*nx,ty=uy-un*ny,us=Math.hypot(tx,ty,uz);
 if(us>1e-6&&PHY.mub!==0){const mu=PHY.mub??(0.00995+0.108*Math.exp(-1.088*us/1000)),P=Math.min(mu*q,us/7),fx=-tx/us*P,fy=-ty/us*P,fz=-uz/us*P;
  a.vx+=fx;a.vy+=fy;c.vx-=fx;c.vy-=fy; // 위아래 성분은 천이 받음
  const k=5/(2*R),tq=(r,f)=>[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],ta=tq([nx,ny,0],[fx,fy,fz]),tc=tq([-nx,-ny,0],[-fx,-fy,-fz]);
  a.wx=aw[0]+k*ta[0];a.wy=aw[1]+k*ta[1];a.wz=aw[2]+k*ta[2];c.wx=cw[0]+k*tc[0];c.wy=cw[1]+k*tc[1];c.wz=cw[2]+k*tc[2]}
 return p;
}
// 이 단계 안에서 쿠션에 닿는 시각
function railTime(b,ph,T){
 let tc=T,rail=-1;
 const lim=[[b.x,b.vx,ph.ax,R,3],[b.x,b.vx,ph.ax,W-R,1],[b.y,b.vy,ph.ay,R,2],[b.y,b.vy,ph.ay,H-R,0]];
 for(const[p,v,a,bd,r]of lim){
  if(r===3||r===2){if(v>=0&&a>=0)continue}else{if(v<=0&&a<=0)continue}
  // p+v t+½a t² = bd
  const A2=0.5*a,B=v,C=p-bd;let t=Infinity;
  if(Math.abs(A2)<1e-9){if(Math.abs(B)>1e-9)t=-C/B}
  else{const D=B*B-4*A2*C;if(D>=0){const s=Math.sqrt(D),t1=(-B-s)/(2*A2),t2=(-B+s)/(2*A2);t=Math.min(t1>1e-9?t1:Infinity,t2>1e-9?t2:Infinity)}}
  if(t>1e-9&&t<tc){tc=t;rail=r}
 }
 return{t:tc,rail};
}
// 이 단계 안에서 고정된 공 o 에 닿는 시각(없으면 Infinity)
function ballTime(b,ph,T,o){
 const dist=t=>{const x=b.x+b.vx*t+0.5*ph.ax*t*t-o.x,y=b.y+b.vy*t+0.5*ph.ay*t*t-o.y;return x*x+y*y-4*R*R};
 if(!ph.slide){ // 직선(감속): 광선-원
  const v=Math.hypot(b.vx,b.vy);if(v<1e-9)return Infinity;const dx=b.vx/v,dy=b.vy/v,fx=b.x-o.x,fy=b.y-o.y,bb=fx*dx+fy*dy,cc=fx*fx+fy*fy-4*R*R,d=bb*bb-cc;
  if(d<=0)return Infinity;const s=-bb-Math.sqrt(d);if(s<=1e-6)return Infinity;
  const L=v*T+0.5*(-Math.hypot(ph.ax,ph.ay))*T*T;if(s>L)return Infinity;
  const a=Math.hypot(ph.ax,ph.ay);return a<1e-9?s/v:(v-Math.sqrt(Math.max(0,v*v-2*a*s)))/a}
 // 미끄럼(포물선): 잘게 나눠 찾고 이분법
 const n=Math.max(8,Math.ceil((Math.hypot(b.vx,b.vy)*T)/(R*0.5)));let prev=0;
 if(dist(0)<=0)return Infinity;
 for(let i=1;i<=n;i++){const t=T*i/n;if(dist(t)<=0){let lo=prev,hi=t;for(let k=0;k<30;k++){const m=(lo+hi)/2;if(dist(m)<=0)hi=m;else lo=m}return hi}prev=t}
 return Infinity;
}
// 빠른 시뮬레이션: 수구만 이동, 적구 고정. obs가 빈 배열이면 쿠션 경로만 계산
function fast(p,ang,v0,side,vert,obs,A,keep,diag){
 const b=strike(p.x,p.y,ang,v0,side,vert),O=obs.map(o=>({x:o.x,y:H-o.y}));
 let first=-1,cush=0,info=null,dist=0;
 const act=O.map(()=>1),rails=[],path=keep?[[p.x,p.y]]:null,P=()=>[b.x,H-b.y];
 const F=r=>diag?{ok:false,reason:r,cush,info,first,path,rails}:null;
 for(let ev=0;ev<80;ev++){
  const ph=phase(b,A);if(!ph)return F(first<0?'nofirst':'stop');
  const rc=railTime(b,ph,ph.T);let tb=Infinity,bi=-1;
  for(let i=0;i<O.length;i++){if(!act[i])continue;const t=ballTime(b,ph,Math.min(ph.T,rc.t),O[i]);if(t<tb){tb=t;bi=i}}
  const t=Math.min(ph.T,rc.t,tb),v1=Math.hypot(b.vx,b.vy);
  if(keep&&ph.slide){const n=6;for(let i=1;i<n;i++){const s=t*i/n;path.push([b.x+b.vx*s+0.5*ph.ax*s*s,H-(b.y+b.vy*s+0.5*ph.ay*s*s)])}}
  evolve(b,t,A);dist+=(v1+Math.hypot(b.vx,b.vy))/2*t;
  if(t===tb){
   if(keep)path.push(P());
   const o=O[bi],nx=(o.x-b.x)/(2*R),ny=(o.y-b.y)/(2*R),v=Math.hypot(b.vx,b.vy);
   if(first<0){
    first=bi;act[bi]=0;const dx=b.vx/v,dy=b.vy/v;
    // 엔진 좌표로 두께 부호(cut) 계산: y 뒤집힘 반영
    info={cut:-(dx*ny-dy*nx),ghost:P(),dir0:[dx,-dy],cushBefore:cush};
    ballHit(b,{vx:0,vy:0},nx,ny);
   }else{
    if(cush>=3)return{ok:true,first,info,rails,vHit:v,path,dist};
    return F('early');
   }
  }else if(t===rc.t&&rc.rail>=0){
   if(keep)path.push(P());cush++;rails.push(rc.rail);cushionHit(b,rc.rail);
   b.x=Math.min(W-R-1e-6,Math.max(R+1e-6,b.x));b.y=Math.min(H-R-1e-6,Math.max(R+1e-6,b.y));
  }else if(keep&&!ph.slide)path.push(P());
 }
 return F('stop');
}
// 정밀 시뮬레이션: 세 공 모두 이동 (키스 확인용)
// quick 'kiss': 세 번째 쿠션 전에 첫 적구와 다시 부딪치는지만 본다(frames는 남김)
// quick: 득점 여부만 볼 때(modes/why.js) — 두 번째 공을 맞혔거나 수구가 멈추면 바로 끝낸다. ok 값은 끝까지 계산할 때와 같다
function full(balls,cueId,ang,v0,side,vert,A,quick){
 const ids=[cueId,...['w','y','r'].filter(k=>k!==cueId)];
 const B=ids.map((k,i)=>i===0?strike(balls[k].x,balls[k].y,ang,v0,side,vert):{x:balls[k].x,y:H-balls[k].y,vx:0,vy:0,wx:0,wy:0,wz:0});
 const ev=[];let firstHit=-1,cush=0,cush2=-1,done=0,ok=false,kiss=false,frames=[];
 const dt=0.0005,fr=()=>B.map(b=>[b.x,H-b.y]);
 for(let step=0;step<60000;step++){
  let moving=0;
  B.forEach(b=>{if(b.vx||b.vy||b.wx||b.wy){evolve(b,dt,A);moving=1}else if(b.wz)spinDecay(b,dt)});
  B.forEach((b,i)=>{
   let rail=-1;
   if(b.x<R&&b.vx<0)rail=3;else if(b.x>W-R&&b.vx>0)rail=1;else if(b.y<R&&b.vy<0)rail=2;else if(b.y>H-R&&b.vy>0)rail=0;
   if(rail<0)return;
   const v=cushionHit(b,rail);ev.push({f:frames.length,k:'c',v,i,r:rail,p:[b.x,H-b.y]});
   if(i===0&&!done)cush++;
  });
  for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){
   const a=B[i],c=B[j],ex=c.x-a.x,ey=c.y-a.y,d=Math.hypot(ex,ey);
   if(d>=2*R||d===0)continue;
   const nx=ex/d,ny=ey/d,p=ballHit(a,c,nx,ny);
   if(p>0){ev.push({f:frames.length,k:'b',v:p,i,j,p:[a.x,H-a.y]});
    if(i===0){if(firstHit<0)firstHit=j;else if(!done){if(j!==firstHit){done=1;ok=cush>=3;cush2=cush}else kiss=true}}}
   const ov=(2*R-d)/2;a.x-=nx*ov;a.y-=ny*ov;c.x+=nx*ov;c.y+=ny*ov;
  }
  if(quick==='kiss'){if(step%33===0)frames.push(fr());if(kiss||cush>=3||!moving&&step>10)break;continue}
  if(quick){if(done||(step>10&&!B[0].vx&&!B[0].vy&&!B[0].wx&&!B[0].wy&&!B.some(b=>b.vx||b.vy)))break;continue}
  if(step%33===0)frames.push(fr());
  if(!moving&&step>10)break;
 }
 frames.push(fr());
 // first: 수구가 처음 맞힌 공(ids 번호, 없으면 -1) · second: 두 번째 공을 맞혔는지 · cush2: 그때까지 쿠션 수 · cush: 수구 총 쿠션 수
 return{ok,kiss,frames,ids,first:firstHit,second:!!done,cush2,cush,ev}; // ev: 충돌 기록(f=프레임 번호, k=b 공/c 쿠션, v=충돌 속도, i·j=공 번호, r=쿠션 번호, p=i번 공 자리)
}
// 실물 공 그리기
function mix(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`}
function drawBall(g,x,y,r,col,opt={}){
 g.save();if(geo.flip&&g===ctx&&!opt.up&&!VIEW.shown){g.translate(x,y);g.rotate(Math.PI);x=y=0}/* 당구대를 반 바퀴 돌려도 빛은 같은 쪽에서 */
 if(opt.shadow!==false){g.fillStyle='rgba(0,0,0,.38)';g.beginPath();g.ellipse(x+r*.22,y+r*.3,r*1.02,r*.92,0,0,7);g.fill()}
 g.globalAlpha=opt.alpha??1;
 const base=g.createRadialGradient(x-r*.35,y-r*.4,r*.05,x,y,r*1.05);
 base.addColorStop(0,mix(col,'#ffffff',.55));base.addColorStop(.45,col);base.addColorStop(1,mix(col,'#000000',.5));
 g.fillStyle=base;g.beginPath();g.arc(x,y,r,0,7);g.fill();
 const rim=g.createRadialGradient(x,y,r*.75,x,y,r);rim.addColorStop(0,'rgba(0,0,0,0)');rim.addColorStop(1,'rgba(0,0,0,.25)');
 g.fillStyle=rim;g.beginPath();g.arc(x,y,r,0,7);g.fill();
 const hl=g.createRadialGradient(x-r*.38,y-r*.42,0,x-r*.38,y-r*.42,r*.38);hl.addColorStop(0,'rgba(255,255,255,.95)');hl.addColorStop(1,'rgba(255,255,255,0)');
 g.fillStyle=hl;g.beginPath();g.arc(x-r*.38,y-r*.42,r*.38,0,7);g.fill();
 g.restore();
}
// 당점 그림: 실제 공 크기 대비 큐팁 위치. 링 = 1·2·3팁(6·12·18mm), 빨간 점 = 큐팁(지름 12mm)
function drawTipBall(c,col,sd,vn){
 const g=c.getContext('2d'),S=c.width,r=S*.42,cx=S/2,cy=S/2,u=r*TIPVIS/R;g.clearRect(0,0,S,S);
 drawBall(g,cx,cy,r,col,{shadow:false});
 g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=2;
 for(let i=1;i<=3;i++){g.beginPath();g.arc(cx,cy,u*i,0,7);g.stroke()}
 g.beginPath();g.moveTo(cx-r,cy);g.lineTo(cx+r,cy);g.moveTo(cx,cy-r);g.lineTo(cx,cy+r);g.stroke();
 g.fillStyle='rgba(0,0,0,.6)';g.font=`600 ${S*.055}px "Noto Sans KR",sans-serif`;g.textAlign='center';g.textBaseline='middle';
 for(let i=1;i<=3;i++){g.fillText(i,cx+u*i-u*.35,cy-r*.07);g.fillText(i,cx+r*.07,cy-u*i+u*.35)}
 if(sd==null)return;
 const px=cx+sd*u,py=cy-vn*u,tr=r*(TIPD/2)/R;
 g.fillStyle='rgba(216,38,29,.85)';g.beginPath();g.arc(px,py,tr,0,7);g.fill();
 g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke();
}
const tipLabel=(sd,vn)=>(sd===0?'좌우 중앙':(sd>0?'우측 ':'좌측 ')+Math.abs(sd)+'팁')+' · '+vName(vn);
