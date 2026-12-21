// ===== 공용 물리 엔진 (모든 모드·시스템이 함께 씀) =====
// 대대 플레이 면 2844×1422mm, 공 지름 61.5mm. 좌표: x=장쿠션 방향, y=단쿠션 방향(아래로 +), y=0이 위 장쿠션.
const W=2844,H=1422,R=30.75,D=W/8;
// 쿠션 반발(E)·접선 보존(KT)·회전 반사(KS)·쿠션 1회당 회전 잔존(KDEC): 파이브 앤 하프 코너 50 기준 경로에 맞춰 보정
const E=0.8,KT=0.8,KS=0.2,KDEC=0.8;
const SPEEDS=[1700,2300,3000,3800],SPN=['약하게','중약','중간','강하게'];
// 당점: 큐 끝이 닿는 위치 기준. 큐팁 지름 12mm, 1팁 간격 TIPMM(기본 7mm, 화면에서 6~9mm 조절)
const TIPD=12;let TIPMM=7;
function setTipMM(v){TIPMM=v}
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
function spinAt(vert,v0,dist){const s0=S0v(vert),dR=12*v0*v0/(49*MU)*Math.max(.05,Math.abs(1-s0));return s0+(1-s0)*Math.min(1,dist/dR)}
// ===== 세기에 따라 달라지는 쿠션 반사 (12-21 사용자 요청: 같은 두께라도 세기가 다르면 진로가 달라져야 함)
// ① 굴러 들어온 공은 쿠션에 맞고 튀어나온 뒤에도 앞으로 구르던 회전(KR만큼 남음)이 남아, 처음엔 쿠션에서 더 수직으로 튀어나갔다가
//    천 마찰로 휘어 보정된 방향(E·KT·KS로 맞춘 '느린 공' 방향)으로 바뀐다. 휘는 거리는 속도²에 비례 → 세게 칠수록 각이 짧아짐.
// ② 옆회전이 쿠션에서 먹는 정도: 느리면 더 먹고(길어짐) 빠르면 덜 먹음(짧아짐). 기준 속도 VREF에서 1배.
const KR=0.12,VREF=3000,SPX=0.3;
// ③ 쿠션 에너지 손실: 세게 박을수록 쿠션이 더 많이 먹음(12-21 사용자: 세기 7에 공이 너무 오래 돌아다님). 맞기 전 속도에 곱함.
const CL=0.02,CLMIN=0.9,REV=0.3,SPMAX=1.8;
const cushLoss=vn=>Math.max(CLMIN,1-CL*Math.abs(vn)/1000);
// 쿠션 직후 값(물리): 반발 CE, 접선 CKT, 옆회전 CKS. 회전으로 휜 뒤 최종 방향이 예전 보정(E=KT=0.8, KS=0.2)과 같도록 고른 값
const CE=1.0,FIN=5/7*CE-2/7*KR,CKT=(FIN-2/7*KR)*7/5,CKS=0.5*FIN*7/5; // (v1.16 사용자: 왼쪽 3팁이면 첫 쿠션에서 훨씬 길게 → 옆회전 효과 2배) FIN≈0.69: 휜 뒤 수직·접선 잔존율, CKT≈0.92, CKS≈0.24
const spinTake=v=>Math.min(1.35,Math.max(0.7,Math.pow(VREF/Math.max(v,300),SPX)));
function cushionOut(vx,vy,nx,ny,s){
 {const L=cushLoss(vx*nx+vy*ny);vx*=L;vy*=L}
 const tx=ny,ty=-nx,vn=vx*nx+vy*ny,vt=vx*tx+vy*ty,v=Math.hypot(vx,vy);
 // 튀어나온 직후: 실제 반발(CE)로 수직 성분, 접선은 CKT + 옆회전
 const sp0=CKS*s*Math.abs(vn)*spinTake(v),nn=-vn*CE;
 // 역회전(회전이 진행 방향과 반대로 미는 쿠션)은 정회전보다 덜 먹음: REV배(v1.16, 사용자 선택). 회전으로 나가는 속도는 들어온 속도의 SPMAX배까지
 let nt=vt*CKT+(sp0*vt<0?REV:1)*sp0;{const m=Math.sqrt(Math.max(0,(SPMAX*v)**2-nn*nn));if(Math.abs(nt)>m)nt=Math.sign(nt)*m}
 const x1=nx*nn+tx*nt,y1=ny*nn+ty*nt;
 const rx=KR*vx,ry=KR*vy; // 남은 구름 회전에 해당하는 속도(쿠션 쪽을 향함) → 미끄러지며 경로가 쿠션 쪽으로 휨
 const ux=x1-rx,uy=y1-ry,u=Math.hypot(ux,uy);
 // 다 휜 뒤 = 5/7·직후 + 2/7·회전 → 수직·접선 모두 약 0.54배(=FIN), 방향은 예전 보정값(E=KT=0.8)과 같음
 return{vx:x1,vy:y1,slide:u>1?2*u/(7*MU):0,ux:u>1?ux/u:0,uy:u>1?uy/u:0};
}
function afterHit(vx,vy,nx,ny,sf){
 const v=Math.hypot(vx,vy),dx=vx/v,dy=vy/v,vn=vx*nx+vy*ny,tx=vx-vn*nx,ty=vy-vn*ny;
 const ux=tx-sf*v*dx,uy=ty-sf*v*dy,u=Math.hypot(ux,uy);
 return{vx:tx,vy:ty,slide:u>1?2*u/(7*MU):0,ux:u>1?ux/u:0,uy:u>1?uy/u:0,cut:dx*ny-dy*nx};
}
// 빠른 시뮬레이션: 수구만 이동, 적구 고정. obs가 빈 배열이면 쿠션 경로만 계산
function fast(p,ang,v0,side,vert,obs,A,keep,diag){
 const F=r=>diag?{ok:false,reason:r,cush,info,first,path,rails}:null;
 let x=p.x,y=p.y,vx=Math.cos(ang)*v0,vy=Math.sin(ang)*v0,s=side,dist=0,first=-1,cush=0,info=null,slide=0,ux=0,uy=0,Ts=0;
 const act=[1,1],rails=[],path=keep?[[x,y]]:null;
 for(let ev=0;ev<48;ev++){
  let v=Math.hypot(vx,vy);
  if(v<1){if(slide>0){vx=-ux;vy=-uy;v=1}else return F(first<0?'nofirst':'stop')}
  const dx=vx/v,dy=vy/v;
  let lim,h=0;
  if(slide>0){h=Math.min(slide,Ts/8);lim=v*h+0.5*MU*h*h}else lim=v*v/(2*A);
  let tc=1e12,rail=-1,tb=1e12,bi=-1,t;
  if(dx>1e-9){t=(W-R-x)/dx;if(t<tc){tc=t;rail=1}}else if(dx<-1e-9){t=(R-x)/dx;if(t<tc){tc=t;rail=3}}
  if(dy>1e-9){t=(H-R-y)/dy;if(t<tc){tc=t;rail=2}}else if(dy<-1e-9){t=(R-y)/dy;if(t<tc){tc=t;rail=0}}
  for(let i=0;i<obs.length;i++){if(!act[i])continue;const fx=x-obs[i].x,fy=y-obs[i].y,b=fx*dx+fy*dy,c=fx*fx+fy*fy-4*R*R,d=b*b-c;
   if(d>0){t=-b-Math.sqrt(d);if(t>1e-6&&t<tb){tb=t;bi=i}}}
  t=Math.min(tc,tb);
  if(t>lim){
   if(slide<=0){if(path)path.push([x+dx*lim,y+dy*lim]);return F(first<0?'nofirst':'stop')}
   x+=dx*lim;y+=dy*lim;dist+=lim;vx-=MU*ux*h;vy-=MU*uy*h;slide-=h;if(slide<1e-6)slide=0;
   if(path)path.push([x,y]);continue;
  }
  x+=dx*t;y+=dy*t;dist+=t;s*=Math.exp(-t/9000);
  if(slide>0){const dt=t/Math.max(v,1);vx-=MU*ux*dt;vy-=MU*uy*dt;slide=Math.max(0,slide-dt)}
  else{const k=Math.sqrt(Math.max(0,v*v-2*A*t))/v;vx*=k;vy*=k}
  if(path)path.push([x,y]);
  if(tb<tc){
   const o=obs[bi],nx=(o.x-x)/(2*R),ny=(o.y-y)/(2*R);
   if(first<0){
    first=bi;act[bi]=0;
    const sf=spinAt(vert,v0,dist),h2=afterHit(vx,vy,nx,ny,sf);
    info={cut:h2.cut,ghost:[x,y],dir0:[dx,dy],cushBefore:cush,sf};
    vx=h2.vx;vy=h2.vy;slide=Ts=h2.slide;ux=h2.ux;uy=h2.uy; /* 공끼리 맞아도 옆회전은 거의 그대로(v1.16) */
   }else{
    if(cush>=3)return{ok:true,first,info,rails,vHit:Math.hypot(vx,vy),path,dist};
    return F('early');
   }
  }else{
   cush++;rails.push(rail);
   const[nx,ny]=NRM[rail],c2=cushionOut(vx,vy,nx,ny,s);
   vx=c2.vx;vy=c2.vy;slide=Ts=c2.slide;ux=c2.ux;uy=c2.uy;s*=KDEC;
   x=Math.min(W-R-1e-6,Math.max(R+1e-6,x));y=Math.min(H-R-1e-6,Math.max(R+1e-6,y));
  }
 }
 return F('stop');
}
// 정밀 시뮬레이션: 세 공 모두 이동 (키스 확인용)
function full(balls,cueId,ang,v0,side,vert,A){
 const ids=[cueId,...['w','y','r'].filter(k=>k!==cueId)];
 const B=ids.map(k=>({id:k,x:balls[k].x,y:balls[k].y,vx:0,vy:0}));
 B[0].vx=Math.cos(ang)*v0;B[0].vy=Math.sin(ang)*v0;
 const ev=[];let s=side,dist=0,firstHit=-1,cush=0,cush2=-1,done=0,ok=false,kiss=false,frames=[],slide=0,ux=0,uy=0;
 const dt=0.0005;
 for(let step=0;step<50000;step++){
  let moving=0;
  B.forEach((b,i)=>{
   if(i===0&&slide>0){b.vx-=MU*ux*dt;b.vy-=MU*uy*dt;slide-=dt;moving=1}
   else{const sp=Math.hypot(b.vx,b.vy);if(sp<=0)return;const dec=A*dt;if(sp<=dec){b.vx=b.vy=0;return}
    const k=(sp-dec)/sp;b.vx*=k;b.vy*=k;moving=1}
   const sp=Math.hypot(b.vx,b.vy);b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(i===0){dist+=sp*dt;s*=Math.exp(-sp*dt/9000)}
  });
  B.forEach((b,i)=>{
   let rail=-1;
   if(b.x<R&&b.vx<0)rail=3;else if(b.x>W-R&&b.vx>0)rail=1;else if(b.y<R&&b.vy<0)rail=0;else if(b.y>H-R&&b.vy>0)rail=2;
   if(rail<0)return;
   const[nx,ny]=NRM[rail],tx=ny,ty=-nx,vn=b.vx*nx+b.vy*ny,vt=b.vx*tx+b.vy*ty;
   ev.push({f:frames.length,k:'c',v:Math.abs(vn)});
   if(i===0){const c2=cushionOut(b.vx,b.vy,nx,ny,s);b.vx=c2.vx;b.vy=c2.vy;slide=c2.slide;ux=c2.ux;uy=c2.uy;s*=KDEC;if(!done)cush++}
   else{const L=cushLoss(vn),nn=-vn*FIN*L,nt=vt*FIN*L;b.vx=nx*nn+tx*nt;b.vy=ny*nn+ty*nt} // 적구: 휜 뒤 최종값만
  });
  for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){
   const a=B[i],c=B[j],ex=c.x-a.x,ey=c.y-a.y,d=Math.hypot(ex,ey);
   if(d>=2*R||d===0)continue;
   const nx=ex/d,ny=ey/d,p=(a.vx-c.vx)*nx+(a.vy-c.vy)*ny;
   if(p<=0)continue;
   ev.push({f:frames.length,k:'b',v:p});
   if(i===0&&firstHit<0){
    firstHit=j;const vn=a.vx*nx+a.vy*ny,h2=afterHit(a.vx,a.vy,nx,ny,spinAt(vert,v0,dist));
    a.vx=h2.vx;a.vy=h2.vy;slide=h2.slide;ux=h2.ux;uy=h2.uy;c.vx+=0.95*vn*nx;c.vy+=0.95*vn*ny;
   }else{
    if(i===0&&!done){if(j!==firstHit){done=1;ok=cush>=3;cush2=cush}else kiss=true}
    if(i===0)slide=0;
    const q=p*0.975;a.vx-=nx*q;a.vy-=ny*q;c.vx+=nx*q;c.vy+=ny*q;
   }
   const ov=(2*R-d)/2;a.x-=nx*ov;a.y-=ny*ov;c.x+=nx*ov;c.y+=ny*ov;
  }
  if(step%33===0)frames.push(B.map(b=>[b.x,b.y]));
  if(!moving&&step>10)break;
 }
 frames.push(B.map(b=>[b.x,b.y]));
 // first: 수구가 처음 맞힌 공(ids 번호, 없으면 -1) · second: 두 번째 공을 맞혔는지 · cush2: 그때까지 쿠션 수 · cush: 수구 총 쿠션 수
 return{ok,kiss,frames,ids,first:firstHit,second:!!done,cush2,cush,ev}; // ev: 소리용 충돌 기록(f=프레임 번호, k=b 공/c 쿠션, v=충돌 속도)
}
// 실물 공 그리기
function mix(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`}
function drawBall(g,x,y,r,col,opt={}){
 g.save();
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
 const g=c.getContext('2d'),S=c.width,r=S*.42,cx=S/2,cy=S/2,u=r*TIPMM/R;g.clearRect(0,0,S,S);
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
