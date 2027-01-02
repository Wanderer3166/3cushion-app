// ===== 구멍 넣어치기 · 걸어치기 (쿠션을 먼저 맞히고 1적구를 맞힘) =====
// 2027-01-01 추가. 화면 틀은 dh.js의 LINEKIT을 함께 쓴다.
// 서로 다른 자료 두 곳 이상이 같은 숫자를 말하는 것만 골랐다(강의의 말과 화면, 글의 그림을 직접 확인).
//  mul  넣어치기 곱하기(장 → 공 → 장 → 단): 출발 × 구멍 = 도착. 야매당구쫑프로 HNZb5ySM2eQ, 양빵당구 -eohd5DllF0(18:46~)
//  pyo  넣어치기 더하기(장 → 공 → 장 → 단 → 장): 출발 + 노란 공 = 4쿠션. 표은호 선수 Bwk0dljqrqU(숫자 자리는 1:20~3:07 화면, 당점은 5:55~6:36). 한 사람의 강의지만 사용자가 쳐 보고 맞는다고 확인했고, 엔진도 강의의 당점에서 대개 한 칸 안으로 맞는다(/mnt/project-files/pyo/sweep.js)
//  sid  넣어치기 시드(단 → 장 → 공 → 장): 출발 × 구멍 = 1쿠션. 3c-master.com/systems/sid, 당구왕 김빠따 sVv3Xi4d0qc
//  tok  넣어치기 도쿄(장 → 단 → 공 → 장): 출발 × 구멍 = 1쿠션. 양빵당구 M_JZ_BxzPhI, 방수좋아 3aalT_iX0lQ(1쿠션 30이면 출발 칸의 절반)
//  wall 걸어치기 장쿠션(장 → 공 → 단 → 장): 출발 − 노란 공 = 도착. 뽠주TV SyY0D838DoY, 야매당구쫑프로 IR4GPYwsjmA(3:20~, 2쿠션으로 말하지만 셈하면 같다)
//  short 걸어치기 단쿠션(단 → 공 → 장 → 단 → 장): 출발 + 노란 공 = 도착. 야매당구쫑프로 IR4GPYwsjmA(12:00~), 빌리웨이 1hdFnyH4tNc
// 배치(수구 자리, 겨냥, 세기)는 물리 엔진으로 규칙에 맞는 것을 찾아 BANKD에 적어 두었다: /mnt/project-files/bank/gen.js
const BNK=(()=>{
 const C6=(h,t)=>[t*Math.sin(h*Math.PI/6),t*Math.cos(h*Math.PI/6)],L4=y=>y>=4?{x:-DF,y:H+DF}:{x:-DF,y:y*D},top=k=>({x:W-k*D,y:-DF}),bot=k=>({x:W-k*D,y:H+DF}),rt=k=>({x:W+DF,y:k*D}),DN=DF+R;
 // RL 쿠션 순서, pre 공을 맞기 전 쿠션 수, K 공 숫자 → 코너에서 센 칸, land 도착 숫자 → 틀의 포인트, spot 공이 쿠션에 닿는 자리
 const CN=n=>n<=4?n:4+(n-4)/2,NC=c=>c<=4?c:4+(c-4)*2; // 4쿠션 숫자 ↔ 코너에서 칸 수
 const S={
  mul:{RL:[0,0,1],pre:1,tip:C6(1.5,3),S:[1,2,2.5,3,3.5],ST:s=>L4({1:4,2:3,2.5:2,3:1.5,3.5:1}[s]),K:{1:1,2:2,3:3,4:4,5:5},kAt:top,f:(s,k)=>s*k,land:T=>rt(T/10),spot:z=>[W-R,z.f/10*D],red:110},
  // 4쿠션 숫자: 먼 쪽 코너에서 4칸까지는 한 칸에 1, 그다음은 반 칸에 1(파이브 앤 하프의 3쿠션 숫자에서 0을 뺀 것). 당점은 합이 4 이하면 3시 1팁, 넘으면 12시 45분 3팁(강의 화면의 「상단 1팁」 점 자리)
  pyo:{RL:[0,0,1,2],pre:1,tip:C6(.75,3),tipOf:z=>z.f<=4?[1,0]:C6(.75,3),S:[1,2,3,5,7],ST:s=>L4((s+1)/2),K:{3:1,2.5:2,2:3,1.5:4,1:5},kAt:top,f:(s,k)=>s+k,land:T=>bot(CN(T)),spot:(z,q,u)=>[W-CN(z.f)*D-(q[0]-u[0])/((q[1]-u[1])||1)*(DF+R),H-R],red:110},
  sid:{RL:[1,0,0],pre:2,tip:[0,3],S:[1,2,3,4],ST:s=>L4(s),K:{1:1,2:2,2.5:3,3:4,3.5:5,4:6},kAt:top,f:(s,k)=>s*k,first:f=>rt(f/10),red:330},
  tok:{RL:[0,1,2],pre:2,tip:C6(2.5,3),S:[4,5,6,7],ST:s=>s<5?{x:(5-s)*D,y:H+DF}:L4(9-s),K:{3:.5,4:1,5:1.5,6:2},kAt:rt,f:(s,k)=>s*k,first:f=>top(f/10),red:110},
  wall:{RL:[0,1,2],pre:1,tip:[3,0],S:[2,2.5,3,4],ST:s=>L4({2:4,2.5:3,3:2,4:1}[s]),K:{1:1,2:2,2.5:2.5,3:3,4:4},kAt:top,f:(s,k)=>s-k,land:T=>bot(T/2),spot:z=>[Math.min(W-R,W-z.f/2*D),H-R],red:110},
  short:{RL:[1,0,3,2],pre:1,tip:C6(10,2).map((v,i)=>i?v:-Math.abs(v)),S:[10,20,30],ST:s=>bot(s/10),K:{0:.5,5:1,10:1.5,15:2},kAt:rt,f:(s,k)=>s+k,land:T=>({x:T/10*D,y:H+DF}),spot:z=>[z.f/10*D,H-R],red:110}};
 const ON=[p=>p[1]<R+1.5,p=>p[0]>W-R-1.5,p=>p[1]>H-R-1.5,p=>p[0]<R+1.5];
 // 엔진 길에서 RL 차례로 닿는 점 번호. g 공을 맞는 점 번호
 function marks(r,RL){const P=r.path,c=[];let i=1,last=-1;for(const L of RL){if(L===last)while(i<P.length&&ON[L](P[i]))i++;while(i<P.length&&!ON[L](P[i]))i++;if(i>=P.length)return null;c.push(i);last=L}const q=r.info.ghost,g=P.findIndex(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<1.5);return{c,g}}
 const sim=(id,b,a,v,o,tp)=>{const t=tp||S[id].tip,r=fast(b,a,v,t[0],3-t[1],o?[o]:[],130,true,true);return r&&r.path?r:null};
 // 강의의 자리에 닿도록 마지막으로 가는 선(두 번 먼저 맞히는 화면은 구멍으로 들어가는 선)만 조금 옮긴 길. gap 옮긴 칸
 // z: {s, k, f, kk 구멍 칸}
 function core(id,z,w){const Q=S[id],r=sim(id,w.b,w.a,w.v,w.o,w.tip||Q.tipOf&&Q.tipOf(z));if(!r||r.first!==0||r.info.cushBefore!==Q.pre||r.rails.slice(0,Q.RL.length).join()!==Q.RL.join())return null;const m=marks(r,Q.RL);if(!m||m.g<0)return null;
  const P=r.path.map(p=>p.slice()),c=m.c,e=c[c.length-1];let dx=0,dy=0,o={...w.o},i0,i1,end=e;
  const bend=(i0,i1)=>{const f=[0];for(let i=i0+1;i<=i1;i++)f.push(f[f.length-1]+Math.hypot(r.path[i][0]-r.path[i-1][0],r.path[i][1]-r.path[i-1][1]));const L=f[f.length-1]||1;for(let i=i0;i<P.length;i++){const k=i>=i1?1:f[i-i0]/L;P[i][0]+=dx*k;P[i][1]+=dy*k}};
  if(Q.spot){const a=P[e],t=Q.spot(z,a,P[e-1]);dx=t[0]-a[0];dy=t[1]-a[1];if(id==='mul')dx=0;else dy=0;bend(Math.max(c[c.length-2],m.g),e)}
  else{const a=P[c[1]],u=P[c[1]-1],k=(z.kk!=null?z.kk:Q.K[z.k])*D;if(id==='sid')dx=(W-k+(k>2.5*D?DN*Math.abs((a[0]-u[0])/(a[1]-u[1]||1)):0))-a[0];else dy=k-DN*Math.abs((a[1]-u[1])/(a[0]-u[0]||1))-a[1];bend(c[0],c[1]);o.x+=dx;o.y+=dy}
  let j=e+1;while(j<P.length-1&&Math.hypot(P[j][0]-P[e][0],P[j][1]-P[e][1])<90)j++;if(!P[j])return null;const l=Math.hypot(P[j][0]-P[e][0],P[j][1]-P[e][1])||1,d=[(P[j][0]-P[e][0])/l,(P[j][1]-P[e][1])/l];if(j===e||l<20)return null;
  return{P,c,e,d,o,g:{x:P[m.g][0],y:P[m.g][1]},gi:m.g,gap:(dx+dy)/D,th:8*(1-Math.abs(r.info.cut))}}
 // 더하기: 3쿠션 점 a에서 틀의 4쿠션 숫자 f를 보고 가는 길. 빨간 공은 아래 장쿠션 바로 앞
 const four=(a,f)=>{const x=W-CN(f)*D-a[0],y=H+DF-a[1],l=Math.hypot(x,y),k=(H-R-25-a[1])/y;return{red:{x:a[0]+x*k,y:a[1]+y*k},q:[a[0]+x*k-x/l*2*R,a[1]+y*k-y/l*2*R]}};
 function way(id,z,w){const Q=S[id],m=core(id,z,w);if(!m)return null;const{P,c,e,d,o}=m,q=[P[e][0]+d[0]*Q.red,P[e][1]+d[1]*Q.red],f4=id==='pyo'&&four(P[c[2]],z.f),red=f4?f4.red:{x:q[0]+d[0]*2*R,y:q[1]+d[1]*2*R};if(red.x<R||red.x>W-R||red.y<R||red.y>H-R)return null;
  const pts=f4?[...P.slice(0,c[2]+1),f4.q]:[...P.slice(0,e+1),q];pts.gap=m.gap;return{pts,b:w.b,o,red,g:m.g,one:P[c[0]],hole:P[c[Q.pre-1]],c,gi:m.gi,th:m.th,dir:[w.b,{x:P[c[0]][0],y:P[c[0]][1]}]}}
 // ----- 아무 자리의 공 풀기(종합 연습). 눈금 사이는 고르게 나눈다 -----
 const mid=(T,x)=>{for(let i=1;i<T.length;i++){const a=T[i-1],b=T[i];if((x-a[0])*(x-b[0])<=1e-9)return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return null};
 const CELL=(H+DF)/D; // 왼쪽 아래 코너는 틀의 모서리에서 읽는다
 const SY={pyo:[[CELL,7],[3,5],[2,3],[1,1]],mul:[[CELL,1],[3,2],[2,2.5],[1.5,3],[1,3.5]],wall:[[CELL,2],[3,2.5],[2,3],[1,4]],sid:[[1,1],[2,2],[3,3],[CELL,4]],tok:[[2,7],[3,6],[CELL,5]]},
 KX={pyo:[[1,3],[5,1]],mul:[[1,1],[5,5]],wall:[[1,1],[4,4]],short:[[.5,0],[2,15]],sid:[[1,1],[2,2],[6,4]],tok:[[.5,3],[2,6]]};
 // 수구 w와 점 e를 잇는 선의 출발 숫자
 function start(id,w,e){const dx=e.x-w.x,dy=e.y-w.y;if(id==='short'){if(dy>=0)return null;const c=(W-(w.x+dx/dy*(H+DF-w.y)))/D;return c>=.95&&c<=3.05?c*10:null}if(dx<=0)return null;const y=w.y+dy/dx*(-DF-w.x);if(y>H+DF+(id==='tok'?-1:12)){if(id!=='tok')return null;const x=w.x+(H+DF-w.y)*dx/dy;return dy<0&&x<=D&&x>=-DF?5-(x+DF)/(D+DF):null}return mid(SY[id],Math.min(y/D,CELL))}
 const inv=(T,v)=>mid(T.map(([a,b])=>[b,a]),v),near=(o,id)=>id==='mul'||id==='pyo'||id==='sid'?Math.abs(o.y-3*R)<9:id==='wall'?o.y<R+9:id==='short'?o.x>W-R-9:o.x<W-4.8*R&&o.x>W-10.2*R;
 const memo=new Map();
 // 한 번 맞히고 공: 겨냥을 훑어 두께가 알맞고 도착이 규칙에 가장 가까운 길. 규칙의 자리로 마지막 선을 옮긴다
 function solve(id,w,o,f1){const Q=S[id];if(!near(o,id)||w.y-o.y<2.5*R&&id!=='short')return null;const key=[id,w.x,w.y,o.x,o.y,f1].join();if(memo.has(key))return memo.get(key);if(memo.size>4000)memo.clear();let out=null;
  if(Q.spot){const e=id==='short'?{x:W,y:o.y}:{x:o.x,y:0},s=start(id,w,e),kk=id==='short'?o.y/D:(W-o.x)/D,k=mid(KX[id],kk);if(s!=null&&k!=null){const z={s,k,kk,f:Q.f(s,k)};if(z.f>=(id==='mul'?3.5:id==='pyo'?2:0)&&z.f<=(id==='mul'?20:id==='pyo'?10.2:id==='wall'?3.2:42)){const a0=Math.atan2((id==='short'?e.y:R)-w.y,(id==='short'?W-R:e.x)-w.x);let b=null;
    for(const v of[4300,3300,5500])for(let i=-12;i<=60;i++){const a=a0+(id==='short'?1:-1)*i*.0035,m=core(id,z,{b:w,a,v,o});if(!m||m.th<2.5||m.th>6.2||Math.abs(m.gap)>(id==='pyo'?.8:.4))continue;const sc=Math.abs(m.gap)+.06*Math.abs(m.th-4.3);if(!b||sc<b.sc)b={sc,...m,v:{...z,th:m.th},pw:v}}out=b}}}
  else{const a=Q.first(f1),s=start(id,w,a);if(s!=null){const k=f1/s,kk=inv(KX[id],k);if(kk!=null){const z={s,k,kk,f:f1},an=Math.atan2(a.y-w.y,a.x-w.x);let b=null;for(const v of[4300,3300,5500]){const r=sim(id,w,an,v),q=r&&marks({...r,info:{ghost:[-9,-9]}},Q.RL.slice(0,2));if(!q)continue;
    // 구멍으로 들어가는 선을 옮긴 만큼 공을 거꾸로 옮겨서 굴린다
    const c=r.path[q.c[1]],u=r.path[q.c[1]-1],dx=id==='sid'?(W-kk*D+(kk>2.5?DN*Math.abs((c[0]-u[0])/(c[1]-u[1]||1)):0))-c[0]:0,dy=id==='sid'?0:kk*D-DN*Math.abs((c[1]-u[1])/(c[0]-u[0]||1))-c[1];if(Math.abs(dx+dy)>.62*D)continue;
    const m=core(id,z,{b:w,a:an,v,o:{x:o.x-dx,y:o.y-dy}});if(!m||m.th<2.5||m.th>6.2)continue;const sc=Math.abs(m.gap)+.06*Math.abs(m.th-4.3);if(!b||sc<b.sc)b={sc,...m,v:{...z,th:m.th},pw:v}}out=b}}}
  memo.set(key,out);return out}
 // 곱하기의 당점 응용(v2.39). 단계 t: 0 = 12시, 1 = 12시 45분, 2 = 1시 반(기본), 3 = 3시, 모두 3팁 거리.
 // 4쿠션(아래 장쿠션) 자리 = 오른쪽 코너에서 칸 수. 기본은 출발 2.5일 때 4칸, 수구가 단쿠션에서 한 칸 움직이면 반 칸(출발 3은 반 칸 단위로 맞춰 4). 당점 한 단계에 한 칸(양빵당구 -eohd5DllF0 9:22~15:40, 2.5 × 4 배치)
 // 3쿠션이 옮겨 가는 값은 같은 영상의 네 번 친 장면에서 수구가 단쿠션에 닿는 자리를 잰 것: 9, 10, 10, 12
 // 쓰지 않는 곳: 출발 3.5(기울기 한 칸 안)에서 회전을 줄이면 오히려 반대로 간다(방수좋아 5fL4mgjA4R8 10:36~, 엔진도 같음). 출발 1에서 12시는 엔진에서 구멍으로 들어가지 못한다
 const ALT={clk:[0,.75,1.5,3],name:['12시','12시 45분','1시 반','3시'],third:[-1,0,0,2],
  far:(s,t)=>({1:5,2:4.5,2.5:4,3:4,3.5:3.5})[s]+2-t,ok:(s,t)=>s===3.5?t>=2:s===1?t>=1:true,
  path(r,z,t){const P=r.pts.slice(0,-1).map(p=>p.slice()),e=P.length-1,f=[0];for(let i=r.gi+1;i<=e;i++)f.push(f[f.length-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=f[f.length-1]||1,dy=ALT.third[t]/10*D;for(let i=r.gi;i<=e;i++)P[i][1]+=dy*f[i-r.gi]/L;
   const m=[W-ALT.far(z.s,t)*D,H-R-25],a=P[e],l=Math.hypot(m[0]-a[0],m[1]-a[1]),u=[(m[0]-a[0])/l,(m[1]-a[1])/l];return{pts:[...P,[m[0]-u[0]*2*R,m[1]-u[1]*2*R]],red:{x:m[0],y:m[1]},third:a}}};
 // 걸어치기의 당점 응용(v2.40). 단추 차례 ts, 기본 base, add(출발, 도착, t) 도착 숫자가 바뀌는 값(null이면 쓰지 않음)
 // 장쿠션(도착 반 칸에 1): 12시로 올리면 길어짐 = 뽠주TV SyY0D838DoY 10:47~13:00(한 칸까지, 코너로 가는 공은 거의 그대로), 야매당구쫑프로 IR4GPYwsjmA 8:49~9:29.
 //  4시로 내리면 반 칸 짧아짐 = 방수좋아 zHBajfwiAVo 7:52~9:20·10:05(1적구 한 칸 차이를 4시로 맞춤), 쫑프로 9:37~9:58. 출발마다 다른 값은 엔진에서 얻음(/mnt/project-files/tip-apply/hook.js)
 // 단쿠션(도착 한 칸 10): 올리면 짧아지고 내리면 길어짐 = 빌리웨이 1hdFnyH4tNc 3:05~5:10(위아래로 5씩), 쫑프로 IR4GPYwsjmA 16:50~17:50(11시 쪽 −10, 9시 +10)
 const HK={wall:{ts:[12,3,4],base:3,name:{12:'12시',3:'3시',4:'4시'},tx:{12:'12시 3팁',3:'3시 3팁',4:'4시 3팁'},tip:{12:[0,3],3:[3,0],4:C6(4,3)},
   add:(s,f,t)=>{const v=t===3?0:f<=0||s<2.5?null:t===12?{2.5:.5,3:1,4:1.5}[s]:{2.5:-.5,3:-1,4:-1}[s];return v==null||f+v<0?null:v}},
  short:{ts:[11,10,9.5,9],base:10,name:{11:'11시',10:'10시',9.5:'9시 반',9:'9시'},tx:{11:'11시 3팁',10:'10시 2팁',9.5:'9시 반 2팁',9:'9시 2팁'},tip:{11:C6(11,3),10:C6(10,2),9.5:C6(9.5,2),9:C6(9,2)},
   add:(s,f,t)=>t===10?0:t===11?(s<20||s===20&&f<=25?-5:null):s===10&&f===10||f>=40?null:t===9?(s===20&&f===35?null:10):5}};
 // 더하기(표은호)의 당점 응용: 옆으로 다 주면(3시 3팁) 한 칸 짧게(같은 강의 11:20~12:17, 13:47~14:09), 회전을 아예 빼면(12시) 더 길게(12:26~13:18. 출발 7처럼 크게 누운 길만. aJrfhmba0m4 1:08~4:47도 다섯 칸 기운 길에서 1팁에 한 칸). 단추 1 = 기본
 HK.pyo={ts:[12,1,3],base:1,name:{12:'12시',1:'기본',3:'3시'},tx:{12:'12시 3팁',1:'기본 당점',3:'3시 3팁'},tip:{12:[0,3],3:[3,0]},
  add:(s,f,t)=>t===1?0:f<=4?null:t===3?NC(CN(f)-1)-f:s===7?2:null,
  // 기본 길에서 4쿠션 자리만 옮긴다(3쿠션은 거의 그대로)
  path(r,z,f){const P=r.pts.slice(0,-1),n=four(P[P.length-1],f);return{pts:[...P,n.q],red:n.red}}};
 // 같은 자리의 이름: 곱하기의 출발 ↔ 더하기의 출발
 const TW={m2p:{1:7,2:5,2.5:3,3:2,3.5:1},p2m:{7:1,5:2,3:2.5,2:3,1:3.5}};
 return{S,CN,NC,TW,way,core,solve,sim,marks,C6,ALT,HK}})();
if(typeof module!=='undefined')module.exports=BNK;
if(typeof registerSystem==='function')(()=>{
const{screen,ops,pick,shuf,clamp,tipBox}=LINEKIT,say=FHU.say,{S:QS,way,ALT,HK,CN,TW}=BNK;
const YEL='#ffd84d',PNK='#ff9d94',PUR='#e3b8ff',GRN='#5fe08a',SKY='#9be7ff',DARK='rgba(12,16,24,.86)',INK='#15171a',VIO='color:light-dark(#7a3fb0,#e3b8ff)',BLU='color:light-dark(#0b6a8f,#9be7ff)',GLD='color:light-dark(#8a6200,#ffd84d)',RED='color:light-dark(#b3362b,#ff9d94)',GRI='color:light-dark(#1f7a44,#5fe08a)';
const n1=v=>String(Math.round(v*10)/10),kan=v=>v===0?'코너':FHU.kan2(v),far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),jo=(v,a,b)=>FHU.jo(v,a,b);
const at=(q,p)=>[p.x<0?q.X(0)-q.o:p.x>W?q.X(W)+q.o:q.X(p.x),p.y<0?q.Y(0)-q.o:p.y>H?q.Y(H)+q.o:q.Y(p.y)],tag=(q,p,t,bg,fg,big)=>q.tag(...at(q,p),t,bg,fg,big);
const ghost=(q,p)=>q.line([...Array(25)].map((_,i)=>({x:p.x+R*Math.cos(i*Math.PI/12),y:p.y+R*Math.sin(i*Math.PI/12)})),'rgba(255,255,255,.9)',1.5,[3,3]);
const dots=(...A)=>A.map(([c,t,w])=>`<b style="${c}">${t}</b>: ${w}`).join('<br>');
const res=(a,b)=>`<div class="res" aria-live="polite" style="margin-top:4px;min-height:44px"><b class="big">${a}</b>${b}</div>`;
// 그림: 쿠션을 먼저 맞고 공을 맞히는 모양. gap 쿠션과 공 사이(공 지름의 배수). 0이면 붙은 공
const hook=(gap,w=150)=>{const r=15,y0=12,oy=y0+r+gap*2*r,ox=gap?80:104,hx=gap?ox-30:ox-2*r-7,t=hx-34-gap*6,ax=gap?ox-25:hx+5,ay=gap?oy-17:y0+r+1;return`<svg viewBox="0 0 150 ${gap?96:72}" role="img" aria-label="${gap?'쿠션을 먼저 맞고 공 뒤로 들어가 맞히는 모양':'공 바로 앞 쿠션을 먼저 맞고 공을 거는 모양'}" style="width:100%;max-width:${w}px;display:block"><rect width="150" height="${gap?96:72}" rx="4" fill="#1f56c4"/><rect width="150" height="${y0}" fill="#7a4a24"/><circle cx="${ox}" cy="${oy}" r="${r}" fill="${COL.y}"/><path d="M${t} ${gap?94:70}L${hx} ${y0+r}" stroke="${SKY}" stroke-width="2.5" stroke-dasharray="5 4"/><circle cx="${hx}" cy="${y0+r}" r="${r}" fill="#fff" fill-opacity=".9"/><circle cx="${ax}" cy="${ay}" r="${r}" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 3"/></svg>`};
const half=()=>`<svg viewBox="0 0 88 44" role="img" aria-label="두께 절반" style="width:88px;display:block;margin:6px 0"><circle cx="23" cy="22" r="20" fill="${COL.y}"/><circle cx="43" cy="22" r="20" fill="#fff" fill-opacity=".82" stroke="#15171a" stroke-width="1.2"/></svg>`;
const HOLE=[['bq-mul','곱하기','3쿠션 계산'],['bq-pyo','더하기','4쿠션 계산'],['bq-sid','시드','단쿠션 먼저'],['bq-tok','도쿄','장쿠션 먼저'],['bq-clk','당점','빨간 공 위치']],HOOK=[['bq-wall','장쿠션 공','빼기'],['bq-short','단쿠션 공','더하기']];
const memo=new Map(),bot4=x=>({x:W-x*D,y:H+DF});
// c: k 규칙 이름, two 두 번 맞히고 구멍으로 들어가는 화면(답이 1쿠션), 글과 자료
function make(c){const Q=QS[c.k],L=BANKD[c.k].map(([s,k,x,y,a,v,ox,oy],i)=>({i,s,k,f:Q.f(s,k),w:{b:{x,y},a,v,o:{x:ox,y:oy}}})),two=!!Q.first,pyo=c.k==='pyo',ob=two||pyo||c.k==='mul'?'구멍':'노란 공',res3=two?'1쿠션':pyo?'4쿠션':'도착',RC=two?PNK:pyo?GRN:PUR,RS=two?RED:pyo?GRI:VIO,sg={mul:'×',pyo:'+',sid:'×',tok:'×',wall:'−',short:'+'}[c.k];
 const run=z=>{const n=c.k+z.i;if(!memo.has(n))memo.set(n,way(c.k,z,z.w));return memo.get(n)},fAt=f=>two?Q.first(f):Q.land(f),KS=Object.keys(Q.K).map(Number).sort((a,b)=>a-b),FS=[...new Set(L.map(z=>z.f))].sort((a,b)=>a-b);
 const row=(s,k)=>L.find(z=>z.s===s&&z.k===k),now=d=>row(d.s,d.v)||L[0],eqn=z=>`${n1(z.s)} ${sg} ${n1(z.k)} = ${n1(z.f)}`,EQ=z=>FHU.eq(`${res3} ${n1(z.f)}`,`출발 ${n1(z.s)}`,`${sg} ${ob} ${n1(z.k)}`);
 // 당점 응용: d.t가 있으면 기본 계산 대신 그 당점으로 가는 길을 보인다. 빨간 공은 4쿠션 자리
 const hk=HK[c.k],alt=c.k==='mul'||!!hk,base=hk?hk.base:2,ok=(z,t)=>hk?hk.add(z.s,z.f,t)!=null:ALT.ok(z.s,t),nf=(z,t)=>z.f+hk.add(z.s,z.f,t),nm=(t,z)=>pyo&&t===base?bt(z).text:hk?hk.tx[t]:ALT.name[t]+' 3팁',
  // 더하기의 기본 당점은 합에 따라 둘로 나뉜다
  bt=z=>({dot:Q.tipOf(z),text:z.f<=4?'3시 1팁':'12:45 3팁'}),p3=z=>TW.p2m[z.s]*Q.K[z.k];
 // 걸어치기는 그 당점으로 굴린 길(겨냥은 BANKT)을 바뀐 도착 숫자에 맞춘다
 const AT=(z,t)=>{if(hk&&t===base)return run(z);const n=c.k+'t'+t+'_'+z.i;if(!memo.has(n)){const w=z.w,g=hk&&!pyo&&BANKT[c.k][z.i+'_'+t];memo.set(n,pyo?hk.path(run(z),z,nf(z,t)):hk?way(c.k,{...z,f:nf(z,t)},{...w,a:g[0],v:g[1],tip:hk.tip[t]}):ALT.path(run(z),z,t))}return memo.get(n)},tOf=d=>alt&&d.t!=null&&ok(now(d),d.t)?d.t:null,TS=z=>(hk?hk.ts:[0,1,2,3]).filter(t=>ok(z,t)),
  ch=(z,t)=>{const a=hk.add(z.s,z.f,t);return a>0?`${n1(a)} 커집니다`:`${n1(-a)} 작아집니다`},mv=t=>t===2?'':`${kan(Math.abs(2-t))} ${t>2?'코너 쪽':'더 멀리'}`;
 const altTip=(t,z)=>pyo&&t===base?bt(z):hk?{dot:hk.tip[t],text:hk.tx[t]}:t?{clk:ALT.clk[t],text:ALT.name[t]+' 3팁'}:{up:3,text:'12시 3팁'};
 const altRow=(d,z)=>`<p style="margin:8px 0 4px;font-size:13px;color:var(--mute);text-align:center">${hk&&TS(z).length<2?'이 배치에서는 당점을 바꿔 쓰지 않습니다':'같은 배치에서 당점만 바꾸면'}</p><div class="seg" role="group" aria-label="당점 바꾸기">${hk?hk.ts.map(t=>`<button data-t="${t}" aria-pressed="${tOf(d)===t}" ${ok(z,t)?'':'disabled'} style="padding-left:1px;padding-right:1px;line-height:1.25;font-size:13px">${hk.name[t]}<br>${ok(z,t)?res3+' '+n1(nf(z,t)):'안 씀'}</button>`).join(''):[3,2,1,0].map(t=>`<button data-t="${t}" aria-pressed="${tOf(d)===t}" ${ALT.ok(z.s,t)?'':'disabled'} style="padding-left:1px;padding-right:1px;line-height:1.25;font-size:13px">${ALT.name[t].replace('12시 45분','12:45')}<br>${ALT.ok(z.s,t)?kan(ALT.far(z.s,t)):'안 씀'}</button>`).join('')}</div>`;
 // 곱하기(3쿠션)와 더하기(4쿠션)를 같은 배치로 오간다
 const has=z=>c.k==='mul'||pyo&&BANKD.mul.some(r=>r[0]===TW.p2m[z.s]&&r[1]===Q.K[z.k]),link=(h,z)=>c.k==='mul'||pyo?`<div style="display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center"><div style="flex:99 1 160px;min-width:0">${h}</div><button class="sbtn" data-x="${pyo?'bq-mul':'bq-pyo'}" ${has(z)?'':'disabled'} style="flex:1 0 76px;padding:0 8px;font-size:13px;line-height:1.25;min-height:36px"><span style="display:inline-block">${pyo?'3쿠션':'4쿠션'}</span> <span style="display:inline-block">계산 보기</span></button></div>`:h;
 // 아래 장쿠션에 당점마다 4쿠션 자리를 적는다
 const farTags=(q,z,on,L)=>{q.band([at(q,bot4(ALT.far(z.s,Math.max(...L)))),at(q,bot4(ALT.far(z.s,Math.min(...L))))],'rgba(95,232,138,.3)');for(const t of L)if(t!==on)tag(q,bot4(ALT.far(z.s,t)),ALT.name[t].replace('12시 45분','12:45'),DARK,GRN);if(on!=null)tag(q,bot4(ALT.far(z.s,on)),ALT.name[on].replace('12시 45분','12:45'),GRN,INK,true)};
 const go=(d,z)=>{d.s=z.s;d.v=z.k},near=(l,e)=>l.reduce((x,y)=>e(y)<e(x)?y:x);
 const gapOf=z=>{const r=run(z);return Math.hypot(r.hole[0]-r.o.x,r.hole[1]-r.o.y)};
 // 숫자판. on: {s,k,f} 켤 숫자, nums 눈금
 function rails(q,on,nums){const B=(l,at0,col)=>{if(l.length>1)q.band(l.map(v=>at(q,at0(v))),col)};B(Q.S,Q.ST,'rgba(155,231,255,.3)');B(KS,v=>Q.kAt(Q.K[v]),'rgba(255,216,77,.28)');
  const shown=c.nums;B(shown,fAt,two?'rgba(255,157,148,.3)':'rgba(227,184,255,.28)');
  if(nums){for(const s of Q.S)if(s!==on.s)tag(q,Q.ST(s),n1(s),DARK,SKY);for(const v of KS)if(v!==on.k)tag(q,Q.kAt(Q.K[v]),n1(v),DARK,YEL);for(const f of shown)if(on.f==null||Math.abs(f-on.f)>c.clear)tag(q,fAt(f),n1(f),DARK,RC)}
  if(on.s!=null)tag(q,Q.ST(on.s),n1(on.s),SKY,INK,true);if(on.k!=null)tag(q,Q.kAt(Q.K[on.k]),n1(on.k),YEL,INK,true);if(on.f!=null)tag(q,fAt(on.f),n1(on.f),RC,INK,true)}
 // 겨냥선: 두 번 맞히는 화면은 출발 숫자와 1쿠션 숫자를 잇고, 나머지는 출발 숫자와 노란 공 바로 옆 쿠션 날을 잇는다(엔진 길 45개의 겨냥선이 모두 그 날에서 −13~39mm 안을 지난다: bank/aim.js). 노란 점선은 구멍으로 들어간 길을 틀의 포인트까지 이은 것
 const aim=(q,z,full=true)=>{const r=run(z),e=two?Q.first(z.f):c.k==='short'?{x:W,y:r.o.y}:{x:r.o.x,y:0};q.line([Q.ST(z.s),e],SKY,2,[7,6]);if(!two)q.line([...Array(13)].map((_,i)=>({x:e.x+18*Math.cos(i*Math.PI/6),y:e.y+18*Math.sin(i*Math.PI/6)})),'#fff',2);else if(full)q.line([{x:r.hole[0],y:r.hole[1]},Q.kAt(Q.K[z.k])],YEL,2,[4,4])};
 // 구멍으로 들어가는 자리의 표시
 const mark=(q,z)=>{const k=Q.K[z.k]*D;c.k==='tok'?q.grip(W,k,-1,0,YEL):q.grip(W-k,0,0,1,YEL)};
 const readRow=z=>dots([BLU,`출발 ${n1(z.s)}`,c.rs],[GLD,`${ob} ${n1(z.k)}`,c.rk]);
 const calc=z0=>{const z=z0.w?z0:now(z0),r=run(z),balls=gapOf(z)/(2*R),front=Math.round(balls*2)/2;
  const T=z0.w?z0.t:tOf(z0),o={read:[`출발 ${n1(z.s)}, ${ob} ${n1(z.k)}`,readRow(z)],calc:[EQ(z),c.how],
   thick:['절반쯤',`${half()}${two||pyo||c.k==='mul'?'쿠션을 맞고 나온 내 공이 노란 공의 뒤쪽 절반쯤을 맞힙니다. 조금 두껍거나 얇아도 됩니다.':'쿠션을 먼저 맞고 노란 공을 절반쯤 맞힙니다. 공부터 맞으면 안 됩니다.'}`],tip:pyo?[bt(z).text,z.f<=4?`합이 <b>4 이하</b>라 공의 가운데 높이에서 옆으로 1팁만 줍니다. 위를 치면 너무 길어집니다.`:`합이 <b>4보다 커서</b> 공의 위쪽을 칩니다. 옆으로는 1팁쯤만 줍니다.`]:[c.tipT,c.tipW],
   first:two?[`${say(c.k==='sid'?'오른쪽 단쿠션':'위 장쿠션')} ${n1(z.f)}`,`${say('오른쪽 위 코너')}가 0이고 한 칸이 10입니다. ${FHU.kan2(z.f/10)} 되는 자리입니다. 그러면 내 공이 <b style="${GLD}">구멍 ${n1(z.k)}</b> 쪽으로 들어갑니다.`]:['노란 공 바로 옆 쿠션 날',`큐를 흰 동그라미 자리에 맞춥니다. 내 공은 굵기가 있어서 그보다 공 ${n1(Math.max(.5,front))}개쯤 앞에서 쿠션에 먼저 닿고, 그다음에 노란 공을 맞힙니다.${balls>3?' 비스듬히 들어갈수록 더 앞에서 닿습니다.':''}`],
   land:two||pyo?c.landOf(z):[`${say(c.landR)} ${n1(z.f)}`,c.landW]};
  if(T!=null&&hk){const F=nf(z,T),kF=F/(c.k==='wall'?2:10),a=hk.add(z.s,z.f,T);if(pyo&&T===base)return o;o.tip=[nm(T,z),T===base?'기본 당점입니다.':c.tipAlt[T]];o.land=pyo?[`4쿠션 ${n1(F)}`,`기본은 ${n1(z.f)}인데, 이 당점이면 숫자가 <b>${ch(z,T)}</b>. ${say('오른쪽 아래 코너')}에서 ${kan(CN(F))} 자리입니다.`]:[`${say(c.landR)} ${n1(F)}`,T===base?c.landW:`기본은 ${n1(z.f)}인데, 이 당점이면 숫자가 <b>${ch(z,T)}</b>. ${say(c.k==='wall'?'오른쪽 아래 코너':'왼쪽 아래 코너')}${a>0?'에서 더 멀리':' 쪽으로 더 가까이'} 갑니다.`]}
  else if(T!=null){const F=ALT.far(z.s,T),B=ALT.far(z.s,2);o.tip=[ALT.name[T]+' 3팁',T===2?'기본 당점입니다.':T>2?'기본(1시 반)보다 옆으로 내린 자리입니다. 회전이 늘어 내 공이 더 꺾입니다.':`기본(1시 반)보다 위로 올린 자리입니다. 회전이 줄어 내 공이 덜 꺾입니다. ${T?'':'옆 회전은 없습니다. '}너무 느리면 구르다가 회전이 저절로 생기니, 기본보다 조금 빠르게 칩니다.`];o.land=[`4쿠션 ${kan(F)}`,`3쿠션은 ${say('오른쪽 단쿠션')} ${n1(z.f+ALT.third[T])}쯤으로 거의 그대로이고, 거기서 나오는 각도가 바뀝니다. ${say('아래 장쿠션')}에서 코너부터 세어 기본은 ${kan(B)}, 이 당점은 ${kan(F)}입니다.`]}
  return o};
 const spots=(z,t)=>{const r=run(z);return[['s',r.b],['k',r.o],...two?[]:[['f',t==null?r.red:AT(z,t).red]]]};
 const sets=(l,a,n=4)=>{const i=l.indexOf(a),o=[a];for(let d=1;o.length<n&&d<l.length;d++)for(const j of shuf([i-d,i+d]))if(l[j]!=null&&o.length<n)o.push(l[j]);return o.sort((x,y)=>x-y)};
 // 보기로 내는 답. 헷갈리기 쉬운 다른 셈의 값도 섞는다
 const sumOps=z=>{const w=pyo?[z.f+1,z.f-1,z.f+2,z.f-2,z.s*z.k,z.f+1.5]:c.k==='wall'?[z.f+1,z.f-1,z.f+.5,z.f-.5,z.f+1.5]:c.k==='short'?[z.f+5,z.f-5,z.f+10,z.f-10]:[z.s+z.k,z.s*(z.k+1),z.s*Math.max(1,z.k-1),z.f+4,z.f-3,z.f+6];return ops(z.f,shuf(w.filter(v=>v>=0&&(c.k!=='wall'||v<=4))).map(v=>Math.round(v*10)/10),c.gapO,0)};
 const Qz={s:z=>({kind:'s',show:1,o:sets(Q.S,z.s),lab:n1,ans:z.s,ask:'출발 숫자는?',why:`점선을 수구 뒤로 끝까지 따라가면 ${n1(z.s)}에 닿습니다.`}),
  k:z=>({kind:'k',o:sets(KS,z.k),lab:n1,ans:z.k,ask:`${ob}의 숫자는?`,why:`${say('오른쪽 위 코너')}에서 ${kan(Q.K[z.k])} 자리라 ${n1(z.k)}입니다.`}),
  sum:z=>({kind:'sum',show:two?0:1,o:sumOps(z),lab:n1,ans:z.f,ask:two?`출발 ${n1(z.s)}에서 이 구멍에 넣으려면 1쿠션은?`:'내 공이 도착하는 숫자는?',why:`${eqn(z)}입니다.`}),
  tip:z=>({kind:'tip',show:1,o:pyo?hk.ts:TS(z),lab:t=>pyo?{12:'회전 빼기',1:'기본',3:'옆으로 다'}[t]:hk?hk.tx[t]:ALT.name[t],ans:z.t,...hk?{ask:`기본${pyo?'':`(${hk.tx[base]})`}은 ${res3} ${n1(z.f)}입니다. 빨간 공(${pyo?'':'도착 '}${n1(nf(z,z.t))})을 맞히는 당점은?`,why:`${hk.tx[z.t]}이면 ${res3} 숫자가 ${n1(Math.abs(hk.add(z.s,z.f,z.t)))} ${hk.add(z.s,z.f,z.t)>0?'커져':'작아져'} ${jo(nf(z,z.t),'이','가')} 됩니다.`}:{ask:`기본(1시 반)은 ${kan(ALT.far(z.s,2))}입니다. 빨간 공을 맞히는 당점은?`,why:`빨간 공은 코너에서 ${kan(ALT.far(z.s,z.t))}, 기본보다 ${mv(z.t)}이므로 ${ALT.name[z.t]} 3팁입니다.`}}),
  which:z=>({kind:'which',show:1,o:[0,1,2],lab:i=>['3시 1팁','12:45 3팁','3시 3팁'][i],ans:z.f<=4?0:1,ask:`출발 ${n1(z.s)}, 구멍 ${n1(z.k)}입니다. 기본 당점은?`,why:`합이 ${n1(z.f)}이라 ${z.f<=4?'가운데 높이 3시 1팁':'위쪽 12시 45분 3팁'}입니다. 4 이하와 그 위로 나눕니다.`}),
  need:z=>{const o=two?sets(KS,z.k):sets(Q.S,z.s),fit=v=>two?Q.f(z.s,v)===z.f:Q.f(v,z.k)===z.f;return{kind:'need',o:o.filter(v=>v===(two?z.k:z.s)||!fit(v)),lab:n1,ans:two?z.k:z.s,ask:two?`출발 ${n1(z.s)}에서 1쿠션 ${jo(z.f,'을','를')} 치면 구멍 몇?`:`빨간 공(${pyo?'4쿠션':'도착'} ${n1(z.f)})에 보내는 출발은?`,why:`${eqn(z)}입니다.`}}};
 const build=(plan,adv)=>{const out=[],bag=shuf([...L]),used=new Set();for(const kind of plan){const val=z=>({s:z.s,k:z.k,sum:z.f,need:two?z.k:z.s,tip:-1,which:z.f<=4?0:1})[kind],same=out.filter(q=>q.kind===kind);const can=z=>kind!=='tip'||TS(z).length>(pyo?1:2),fits=z=>kind!=='tip'||can(z)&&!same.some(q=>q.s===z.s);let i=bag.findIndex(z=>!used.has(z.i)&&fits(z)&&!same.some(q=>q.ans===val(z)));if(i<0)i=bag.findIndex(z=>!used.has(z.i)&&can(z));if(i<0){used.clear();i=bag.findIndex(can)}const z=bag[i];used.add(z.i);bag.push(bag.splice(i,1)[0]);const w=kind==='tip'?{...z,t:(l=>pick(l.filter(t=>!(same.length&&same[same.length-1].t===t)))??l[0])(TS(z).filter(t=>t!==base))}:z,q={...w,...Qz[kind](w)};if(adv)q.show=0;q.path=w.t!=null?AT(z,w.t).pts:run(z).pts;out.push(q)}return out};
 // 당점 문제: 기본(1시 반)의 길을 흰 점선으로 보이고, 빨간 공은 다른 당점의 자리에 둔다
 // 기본 당점으로 가는 길의 뒷부분
 const old=(q,z)=>{const B=run(z);q.line([...B.pts.slice(B.gi,-1).map(([x,y])=>({x,y})),B.red],'rgba(255,255,255,.6)',1.5,[5,5])};
 const drawTip=(q,it,r,me)=>{const w=run(it),A=AT(it,it.t),B=AT(it,base);if(r||it.show)aim(q,it);rails(q,{s:r?it.s:null,k:r?it.k:null,f:r&&hk?nf(it,it.t):null},!!hk);if(!hk)farTags(q,it,r?it.t:null,r?TS(it):[2]);if(hk)old(q,it);else q.line([w.g,...B.pts.slice(w.gi+1,-1).map(([x,y])=>({x,y})),B.red],'rgba(255,255,255,.6)',1.5,[5,5]);if(r&&me.shown)q.way(it.path,GRN);q.ball(w.o,COL.y);q.red([A.red.x,A.red.y]);if(r)ghost(q,w.g);return{b:w.b,key:c.id+'q'+me.q.i,soon:[it.path],balls:[w.o,A.red]}};
 screen({id:c.id,name:c.name,tag:c.tag,head:c.head,sub:c.sub,group:c.hook?'걸어치기':'구멍 넣어치기 · 장쿠션',navName:c.hook?'걸어치기 종류':'구멍 넣어치기 종류',tabs:c.hook?HOOK:HOLE,clk:c.clk,up:c.up,tipText:c.tipT,src:c.src,srcNote:c.note||NOTE,
  tipOf:(d,it,res)=>it&&it.kind==='tip'?(res?altTip(it.t,it):{clk:0,text:'당점은?'}):!it&&tOf(d)!=null?altTip(tOf(d),now(d)):pyo?it&&!res?{clk:0,text:'당점은?'}:bt(it||now(d)):c.k==='short'?{dot:Q.tip,text:c.tipT}:{clk:c.clk,up:c.up,text:c.tipT},
  init(d){if(!row(d.s,d.v))go(d,row(...c.z0)||L[0])},path:d=>tOf(d)!=null?AT(now(d),tOf(d)).pts:run(now(d)).pts,act:(d,a)=>{if(a.x){const z=now(d),o=sysData(a.x);if(pyo){o.s=TW.p2m[z.s];o.v=Q.K[z.k]}else{o.s=TW.m2p[z.s];o.v=3-(z.k-1)/2}o.t=null;FHU.go(a.x);return false}if(a.t==null||!alt)return false;d.t=tOf(d)===+a.t?null:+a.t;return true},base:run(L[0]).dir,
  learn:d=>{const z=now(d),t=tOf(d);return link(t==null?res(eqn(z),c.say(z)):hk?res(`${res3} ${n1(nf(z,t))}`,t===base?`기본 당점(${nm(t,z)})입니다.`:`${hk.tx[t]}이면 기본보다 ${ch(z,t)}.`):res(`4쿠션 ${kan(ALT.far(z.s,t))}`,t===2?`${say('아래 장쿠션')} 코너에서 센 기본 자리입니다.`:`${ALT.name[t]} 3팁이면 기본보다 ${mv(t)} 갑니다.`),z)+(alt?altRow(d,z):'')+`<p style="margin:4px 0 0;font-size:13px;color:var(--mute);text-align:center">${two?'수구와 노란 공을':'세 공을'} 손으로 끌어 옮깁니다.</p>`},
  grab(m,p){if(!m.d)return null;const b=spots(now(m.d),tOf(m.d)).map(([k,b])=>[k,far(b,p)]).sort((a,b)=>a[1]-b[1])[0];return b[1]<D*.75?{k:b[0]}:null},
  drag(h,p,d){const z=now(d),r=run(z);if(h.k==='s'){go(d,near(L,x=>far(run(x).b,p)+Math.abs(Q.K[x.k]-Q.K[z.k])*220))}
   else if(h.k==='k'){const u=x=>{const o=run(x).o;return Math.abs(c.k==='short'||c.k==='tok'?o.y-p.y:o.x-p.x)},v=near(L,x=>u(x)*10+(x.s===z.s?0:1)*.1).k;go(d,near(L.filter(x=>x.k===v),x=>Math.abs(x.s-z.s)))}
   else if(tOf(d)!=null)d.t=near(TS(z),t=>far(AT(z,t).red,p));
   else go(d,near(L.filter(x=>x.k===z.k),x=>far(run(x).red,p)))},
  move:()=>null,face:z=>[run(z).b,run(z).o],dir:(d,it)=>run(d?now(d):it).dir,
  drawLearn(q,d,me){const z=now(d),r=run(z),t=tOf(d),A=t==null?r:AT(z,t);aim(q,z);if(pyo)tag(q,QS.mul.land(p3(z)),n1(p3(z)),DARK,PUR);rails(q,hk&&t!=null?{s:z.s,k:z.k,f:nf(z,t)}:z,t==null||!!hk);if(t!=null&&hk){if(t!==base)old(q,z)}else if(t!=null){farTags(q,z,t,TS(z));if(t!==2){const B=AT(z,2);q.line([{x:B.third[0],y:B.third[1]},B.red],'rgba(255,255,255,.6)',1.5,[5,5])}}if(me.shown)q.way(A.pts,GRN);q.ball(r.o,COL.y);q.red([A.red.x,A.red.y]);ghost(q,r.g);return{b:r.b,key:c.id+z.i+(t??''),soon:[A.pts],balls:[r.o,A.red]}},
  drawQuiz(q,it,f,r,me){if(it.kind==='tip')return drawTip(q,it,r,me);const w=run(it),hid=it.kind==='sum'&&!two&&!r,on=r?{s:it.s,k:it.k,f:it.f}:{s:it.kind!=='s'&&!it.adv&&(it.kind!=='need'||two)?it.s:null,k:!it.adv&&it.kind!=='k'&&!(it.kind==='need'&&two)?it.k:null,f:it.kind==='need'&&!it.adv?it.f:null};if(!r&&(it.kind==='s'||it.kind==='k'))on.s=on.k=on.f=null;
   if(r||it.show||it.adv&&!two&&it.kind==='sum')aim(q,it);else if(it.kind==='need'&&two)aim(q,it,false);
   rails(q,r?it:on,r||it.kind==='s'||it.kind==='k'||it.kind==='need'&&!it.adv);if(two&&!r&&it.kind!=='need')mark(q,it);if(r&&me.shown)q.way(it.path,GRN);
   const noBall=it.kind==='need'&&two&&!r;if(!noBall)q.ball(w.o,COL.y);if(!hid&&!noBall)q.red([w.red.x,w.red.y]);if(r)ghost(q,w.g);return{b:w.b,key:c.id+'q'+me.q.i,soon:[it.path],balls:noBall?[]:[w.o,...hid?[]:[w.red]]}},
  deal:()=>build(pyo?['s','k','s','k','sum','sum','which','need','sum','tip']:alt?['s','k','s','k','sum','sum','need','sum','tip','tip']:['s','k','s','k','sum','sum','need','sum','need','sum']),hard:()=>shuf(build(pyo?['which','which','tip','tip','sum','sum','sum','need','need','need']:alt?['tip','tip','tip','sum','sum','sum','sum','need','need','need']:['sum','sum','sum','sum','sum','need','need','need','need','need'],1)),calc,
  guide:()=>c.guide(Q)});
 const me=SYSTEMS.find(x=>x.id===c.id);if(me)me._t.list=()=>L.map(z=>({...z,r:run(z)}))}
const NOTE='숫자의 자리와 식은 강의와 글에서 확인했고, 서로 다른 자료 두 곳 이상이 같은 숫자를 말하는 것만 골랐습니다. 당구대에 그린 초록 길은 앱의 물리 계산을 그 자리에 맞춘 것입니다. 실제 당구대에서는 반 칸쯤 다를 수 있으니 몇 번 쳐 보고 맞추세요.';
const CUT=`<div class="box"><h3>어떤 모양인가요</h3>`,JP='야매당구쫑프로',YB='양빵당구';
const AIMGAP=`<div class="box"><h3>틈에 따라 겨냥하기</h3><ul><li><b>공 하나</b> 들어갈 틈: 노란 공 <b>바로 옆 쿠션 날</b>입니다. 당구대에 흰 동그라미로 표시했습니다.</li><li><b>공 두 개</b> 틈: 쿠션 바깥 틀의 흰 점까지 더 멀리 봅니다.</li><li>틈이 공 하나보다 좁으면 쓰지 않습니다.</li></ul><p style="margin:6px 0 0;font-size:13px">틈이 넓을수록 내 공이 더 깊이 들어갔다가 나와야 노란 공을 맞힙니다. 이 화면의 배치는 모두 공 하나 틈입니다.</p></div>`;
make({k:'mul',id:'bq-mul',name:'구멍 넣어치기 곱하기',tag:'넣어치기 곱하기',head:'넣어치기 <b>곱하기</b>',sub:'출발과 구멍을 곱하면 도착입니다.',clk:1.5,tipT:'1시 반 3팁',z0:[2.5,4],nums:[5,10,15,20],clear:2.6,gapO:1.5,
 rs:'점선을 수구 뒤로 끝까지 따라가면 닿는 하늘색 숫자입니다.',rk:'노란 공 바로 옆 쿠션의 노란색 숫자입니다.',how:'두 숫자를 곱하면 내 공이 도착하는 보라색 숫자입니다.',tipW:'오른쪽 위 대각선으로 가장 먼 자리입니다. 부드럽게 밀어 칩니다. 세게 치면 짧아집니다.',
 landR:'오른쪽 단쿠션',get landW(){return`${say('오른쪽 위 코너')}가 0이고 한 칸이 10입니다. 이 자리를 맞고 빨간 공으로 갑니다.`},say:z=>`도착은 ${say('오른쪽 단쿠션')} ${n1(z.f)}입니다.`,
 guide:()=>`${CUT}${hook(1)}<p style="margin:8px 0 0">노란 공과 쿠션 사이에 공 하나 들어갈 틈이 있을 때, <b>쿠션을 먼저 맞고</b> 그 틈으로 들어가 노란 공의 뒤를 맞힙니다. 내 공은 다시 ${say('위 장쿠션')}을 맞고 ${say('오른쪽 단쿠션')}으로 갑니다.</p></div>
  <div class="box"><h3>치는 순서</h3><ol><li>노란 공 옆 쿠션의 <b style="${GLD}">구멍</b> 숫자를 읽습니다. ${say('오른쪽 위 코너')}에서 센 칸 수입니다.</li><li>점선을 수구 뒤로 이어 <b style="${BLU}">출발</b> 숫자를 읽습니다.</li><li>둘을 <b>곱하면</b> <b style="${VIO}">도착</b> 숫자입니다. 2.5 × 4 = 10이면 코너에서 한 칸입니다.</li><li>빨간 공이 그 자리에 있으면 그대로 치고, 아니면 다른 길을 찾습니다.</li></ol></div>
  <div class="box"><h3>4쿠션까지 계산하려면</h3><p style="margin:0">곱하기는 세 번째 쿠션까지만 셉니다. 네 번째 쿠션 자리를 바로 계산하는 방법은 <b>더하기</b>(표은호 선수의 강의)입니다. <b>「4쿠션 계산 보기」</b> 단추를 누르면 같은 배치를 더하기로 볼 수 있습니다. 더하기는 당점이 달라, 이 화면의 4쿠션 자리와 조금 다를 수 있습니다.</p></div>
  <div class="box"><h3>출발 숫자</h3><p style="margin:0">${say('왼쪽 단쿠션')}에서 읽습니다. ${say('왼쪽 아래 코너')}가 1이고, 거기서 1칸은 2, 2칸은 2.5, 2칸 반은 3, 3칸은 3.5입니다.</p></div>${AIMGAP}
  ${tipBox('1시 반 3팁',['시계로 <b>1시 반</b>, 가장 먼 자리입니다. 반대쪽으로 돌릴 때는 10시 반입니다.','두께는 <b>절반</b>쯤입니다.','<b>부드럽게</b> 칩니다. 회전이 먹을 시간이 있어야 합니다.'])}
  <div class="box"><h3>당점을 바꿔 다른 자리로 보내기</h3><p style="margin:0 0 8px">빨간 공이 계산한 길에 없을 때, 겨냥과 두께는 그대로 두고 <b>당점만</b> 바꿉니다. 늘 공의 가운데에서 가장 먼 자리(3팁 거리)에서 시계 방향만 옮깁니다. 이 설명을 닫으면 <b>「치기」 단추 바로 위</b>에 <b>3시, 1시 반, 12:45, 12시</b>라고 적힌 단추 네 개가 있습니다. 하나를 누르면 그 당점으로 칠 때 공이 가는 길이 당구대에 그려집니다.</p><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;text-align:center;font-size:13px">${[3,2,1,0].map(t=>`<div><b style="font-size:15px">${BNK.ALT.name[t].replace(' 45','<br>45')}</b><br>${['두 칸<br>더 멀리','한 칸<br>더 멀리','기본','한 칸<br>코너 쪽'][t]}</div>`).join('')}</div><ul style="margin-top:8px"><li>세 번째로 맞는 ${say('오른쪽 단쿠션')} 자리는 조금만 바뀝니다. 거기서 <b>나오는 각도</b>가 크게 바뀌어, 그다음에 닿는 ${say('아래 장쿠션')} 자리가 한 단계에 한 칸씩 옮겨 갑니다.</li><li>기본 자리는 출발 2.5일 때 코너에서 <b>4칸</b>입니다. 수구가 단쿠션에서 한 칸 내려오면 반 칸 멀어지고, 한 칸 올라가면 반 칸 가까워집니다.</li><li>12시 쪽으로 올릴 때는 <b>조금 빠르게</b> 칩니다. 느리면 구르면서 회전이 저절로 생겨 기본과 비슷해집니다.</li><li>출발 3.5처럼 <b>거의 쿠션을 따라 들어갈 때</b>는 회전을 줄이지 않습니다. 오히려 반대로 갑니다. 이때는 두께로 맞춥니다.</li><li>강의마다 한 단계를 반 칸으로도, 한 칸으로도 말합니다. 반 칸에서 한 칸으로 보고 몇 번 쳐서 맞추세요. 출발 2.5와 3에서 회전을 줄이는 경우는 강의와 앱의 물리 계산이 다르게 나와, 강의를 따랐습니다.</li></ul></div>
  <div class="box"><h3>알아 둘 점</h3><ul><li>세게 치거나 얇은 당점이면 도착이 짧아지고, 얇게 맞으면 길어집니다.</li><li>이 앱에서 공을 굴려 본 도착은 계산과 <b>5분의 1칸 안</b>에서 맞습니다.</li></ul></div>`,
 src:[[JP,'HNZb5ySM2eQ','출발과 구멍의 자리, 곱하기 예제'],[YB,'-eohd5DllF0','18분 46초부터. 기울기 × 1쿠션 = 도착, 틈에 따른 조정. 9분 22초부터 당점을 바꿀 때의 4쿠션 자리'],['방수좋아 당구TV','5fL4mgjA4R8','9분 46초부터. 당점을 한 단계 바꿀 때 반 칸, 거의 나란히 들어갈 때의 예외'],[YB+' 겨냥 편','dpTWtb48pqs','틈의 크기에 따라 겨냥하는 자리']]});
make({k:'pyo',id:'bq-pyo',name:'구멍 넣어치기 더하기 · 표은호 4쿠션 계산',tag:'넣어치기 더하기',head:'넣어치기 <b>더하기</b>',sub:'출발과 구멍을 더하면 4쿠션입니다.',clk:.75,tipT:'12:45 3팁',z0:[3,2],nums:[1,2,3,4,5,6,7,8,9,10],clear:.9,gapO:.5,
 rs:'점선을 수구 뒤로 끝까지 따라가면 닿는 하늘색 숫자입니다.',rk:'노란 공 바로 옆 쿠션의 노란색 숫자입니다.',how:'두 숫자를 더하면 내 공이 네 번째로 닿는 초록색 숫자입니다.',
 tipAlt:{12:'회전을 빼고 공의 맨 위를 칩니다. 내 공이 덜 꺾여 코너 쪽으로 더 길게 갑니다.',3:'가운데 높이에서 옆으로 가장 먼 자리입니다. 단쿠션에서 더 꺾여 짧아집니다. 너무 세게 치면 회전이 먹을 시간이 없습니다.'},
 landOf:z=>{const m=TW.p2m[z.s]*QS.pyo.K[z.k];return[`4쿠션 ${n1(z.f)}`,`${say('오른쪽 아래 코너')}에서 ${kan(CN(z.f))} 자리입니다. 그 앞에 맞는 3쿠션은 <b>곱하기</b>로 셉니다. ${n1(TW.p2m[z.s])} × ${n1(QS.pyo.K[z.k])} = ${n1(m)}이니 ${say('오른쪽 단쿠션')} ${n1(m)}쯤입니다. 빨간 공이 그 두 자리를 잇는 길에 있으면 맞습니다.`]},
 say:z=>`${say('아래 장쿠션')} 코너에서 ${kan(CN(z.f))}입니다.`,
 guide:()=>`${CUT}${hook(1)}<p style="margin:8px 0 0">치는 모양은 <b>곱하기</b>와 같습니다. 쿠션을 먼저 맞고 틈으로 들어가 노란 공의 뒤를 맞힙니다. 다른 점은 <b>무엇을 계산하느냐</b>입니다.</p></div>
  <div class="box"><h3>곱하기와 더하기</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:14px"><div><b style="${VIO}">곱하기</b><br>세 번째로 닿는 ${say('오른쪽 단쿠션')} 자리를 셉니다. 그다음 길은 눈으로 봅니다.</div><div><b style="${GRI}">더하기</b><br>네 번째로 닿는 ${say('아래 장쿠션')} 자리를 바로 셉니다.</div></div><ul style="margin-top:8px"><li>빨간 공이 ${say('오른쪽 단쿠션')} 가까이 있으면 <b>곱하기</b>, ${say('아래 장쿠션')} 쪽이면 <b>더하기</b>가 편합니다.</li><li>둘 다 세면 3쿠션과 4쿠션이 모두 나와, 그 두 자리를 이은 길 전체를 알 수 있습니다.</li><li>읽는 자리는 같고 숫자만 다릅니다. <b>「3쿠션 계산 보기」</b> 단추를 누르면 같은 배치를 곱하기로 볼 수 있습니다. 당구대 ${say('오른쪽 단쿠션')}의 보라색 숫자도 곱하기로 센 3쿠션입니다.</li></ul></div>
  <div class="box"><h3>치는 순서</h3><ol><li>노란 공 옆 쿠션의 <b style="${GLD}">구멍</b> 숫자를 읽습니다.</li><li>점선을 수구 뒤로 이어 <b style="${BLU}">출발</b> 숫자를 읽습니다.</li><li>둘을 <b>더하면</b> <b style="${GRI}">4쿠션</b> 숫자입니다. 3 + 2 = 5입니다.</li><li>합이 4 이하인지 보고 <b>당점</b>을 정합니다.</li></ol></div>
  <div class="box"><h3>숫자 자리</h3><ul><li><b style="${BLU}">출발</b>: ${say('왼쪽 단쿠션')}에서 ${say('왼쪽 위 코너')}부터 1칸이 1, 2칸이 3, 3칸이 5, ${say('왼쪽 아래 코너')}가 7입니다.</li><li><b style="${GLD}">구멍</b>: ${say('오른쪽 위 코너')}에서 1칸이 3, 3칸이 2, 5칸이 1입니다. 사이는 반으로 나눕니다.</li><li><b style="${GRI}">4쿠션</b>: ${say('오른쪽 아래 코너')}에서 4칸까지는 한 칸에 1, 그다음부터는 <b>반 칸에 1</b>입니다. 5칸이 6, 6칸이 8, 7칸이 10입니다. 파이브 앤 하프의 3쿠션 숫자에서 0을 뺀 것과 같습니다.</li></ul></div>
  <div class="box"><h3>당점</h3><ul><li>합이 <b>4보다 크면</b> 공의 위쪽, <b>12시 45분 3팁</b>입니다. 옆으로는 1팁쯤입니다. 강의에서는 「상단 1팁」이라고 합니다.</li><li>합이 <b>4 이하면</b> 가운데 높이, <b>3시 1팁</b>입니다. 강의에서는 「중단 1팁」이라고 합니다. 크게 꺾여 들어갈 때 위를 치면 공이 계속 앞으로 가려 해서 너무 길어집니다.</li><li>두께는 <b>절반</b>쯤입니다. 두꺼우면 짧아지고 얇으면 길어집니다.</li></ul></div>${AIMGAP}
  <div class="box"><h3>당점을 바꿔 다른 자리로 보내기</h3><p style="margin:0">합이 4보다 클 때 씁니다. 겨냥과 두께는 그대로 둡니다.</p><ul style="margin-top:8px"><li><b>3시 3팁</b>(옆으로 다 주기): 4쿠션이 <b>한 칸</b> 짧아집니다. 숫자로는 5보다 위에서 2쯤 작아집니다.</li><li><b>12시 3팁</b>(회전 빼기): 코너 쪽으로 <b>한 칸쯤</b> 길어집니다. 출발 7처럼 비스듬히 누운 길에서만 씁니다.</li><li>회전을 뺄 때의 폭은 강의에서 정확히 말하지 않습니다. 한 칸은 강의의 다른 영상(다섯 칸 기운 길에서 1팁에 한 칸)에 맞춘 것이고, 앱의 물리 계산에서는 그보다 적게 길어집니다.</li></ul></div>
  <div class="box"><h3>알아 둘 점</h3><ul><li>앱에서 두께를 절반 안팎으로 맞춰 굴려 본 4쿠션은 계산과 대부분 <b>반 칸 안</b>에서 맞습니다. 합이 7.5 이상이면 <b>최대 한 칸</b>쯤 짧게 나오기도 했습니다.</li><li>출발 7에 구멍 1은 크게 누워 계산대로 나오지 않아 뺐습니다. 강의에서도 회전을 빼고 감각으로 친다고 합니다.</li><li>4쿠션 숫자는 쿠션 바깥 틀의 흰 점 자리입니다. 공은 그 점을 보고 가다가 조금 앞에서 쿠션에 닿습니다.</li></ul></div>`,
 src:[['표은호 당구강좌','Bwk0dljqrqU','출발·구멍·4쿠션의 자리, 더하기 예제, 합에 따른 당점, 옆으로 다 줄 때'],['표은호 기울기 편','aJrfhmba0m4','다섯 칸 기운 길에서 회전을 뺄 때와 팁을 줄 때의 4쿠션'],['표은호 3쿠션 편','hYydUENFfU0','같은 모양의 3쿠션을 곱하기로 세는 법']],note:'더하기는 표은호 선수 한 사람의 강의에서 가져왔습니다. 숫자의 자리와 당점은 강의 화면에서 확인했고, 앱의 물리 계산으로 배치마다 굴려 비교했습니다. 당구대에 그린 초록 길은 계산한 자리에 맞춘 것이라, 실제 당구대에서는 반 칸쯤 다를 수 있습니다.'});
make({k:'sid',two:1,id:'bq-sid',name:'구멍 넣어치기 시드 시스템',tag:'넣어치기 시드',head:'넣어치기 <b>시드</b>',sub:'출발과 구멍을 곱하면 1쿠션입니다.',up:3,tipT:'12시 3팁',z0:[4,2],nums:[5,10,15],clear:2.6,gapO:1.5,
 rs:'점선이 시작하는 하늘색 숫자입니다. 수구가 있는 쪽 단쿠션에서 한 칸에 1입니다.',rk:'내 공이 들어갈 틈 옆 쿠션의 노란색 숫자입니다.',how:'두 숫자를 곱하면 겨냥할 1쿠션 숫자입니다.',tipW:'옆 회전 없이 공의 맨 위쪽을 칩니다.',
 say:z=>`${say('오른쪽 단쿠션')} ${jo(z.f,'을','를')} 겨냥합니다.`,landOf:z=>[`구멍 ${n1(z.k)}, 이어서 ${say('위 장쿠션')} 한 번 더`,'노란 공을 맞고 같은 장쿠션을 한 번 더 맞으면 세 쿠션입니다. 그다음에 빨간 공으로 갑니다.'],
 guide:()=>`${CUT}${hook(1)}<p style="margin:8px 0 0">단쿠션을 먼저 맞고 장쿠션 쪽 <b>틈</b>으로 들어가 노란 공의 뒤를 맞힙니다. 수구와 노란 공이 둘 다 같은 장쿠션 쪽에 있어 바로 들어갈 수 없을 때 씁니다.</p></div>
  <div class="box"><h3>치는 순서</h3><ol><li>내 공이 들어갈 틈 옆 쿠션의 <b style="${GLD}">구멍</b> 숫자를 읽습니다.</li><li>수구 쪽 단쿠션에서 <b style="${BLU}">출발</b> 숫자를 읽습니다. ${say('위 장쿠션')} 쪽 코너에서 센 칸 수입니다.</li><li>둘을 <b>곱하면</b> 겨냥할 <b style="${RED}">1쿠션</b> 숫자입니다. 4 × 2.5 = 10이면 한 칸 자리입니다.</li><li>출발은 점선에서 읽으므로, 겨냥을 바꾸면 출발도 조금 바뀝니다. 한두 번 다시 맞춰 봅니다.</li></ol></div>
  <div class="box"><h3>구멍 숫자</h3><p style="margin:0">들어가는 길을 그대로 쿠션 밖까지 이어(노란 점선) 흰 점에서 읽습니다. ${say('오른쪽 위 코너')}에서 1칸은 1, 2칸은 2이고, 그다음부터는 한 칸에 반씩 늘어 3칸 2.5, 4칸 3, 5칸 3.5, 6칸 4입니다.</p></div>
  ${tipBox('12시 3팁',['<b>12시</b>, 옆 회전은 주지 않습니다.','두께는 <b>절반</b>쯤입니다.','당구대를 두 번 반에서 세 번 지나는 세기입니다.'])}
  <div class="box"><h3>다른 자리로 보내려면</h3><ul><li>당점은 <b>바꾸지 않습니다</b>. 이 공은 쿠션을 먼저 맞고 구멍에 들어가기 때문에, 당점을 바꾸면 구멍에 닿는 자리부터 달라져 곱하기가 맞지 않습니다.</li><li>세 번째 쿠션은 노란 공 바로 옆이라, 두께를 바꿔도 거의 같은 자리입니다.</li><li>당점으로 자리를 바꾸는 방법은 쿠션을 한 번만 맞고 들어가는 <b>곱하기</b> 화면에 있습니다.</li></ul></div>
  <div class="box"><h3>알아 둘 점</h3><ul><li>틈은 공 하나에서 하나 반이 기준입니다. 더 넓으면 구멍을 조금 앞쪽으로 봅니다.</li><li>출발이 1이면 1쿠션이 코너에 너무 가까워, 이 화면에는 한 배치만 넣었습니다.</li><li>이 앱에서 굴려 보면 들어가는 자리가 계산과 <b>반 칸 안팎</b>에서 맞습니다. 출발이 2이고 구멍이 멀면 차이가 가장 큽니다.</li></ul></div>`,
 src:[['3C-Master','https://3c-master.com/systems/sid','출발·구멍·1쿠션의 자리와 그림 예제 아홉 개, 당점, 세기'],['당구왕 김빠따','sVv3Xi4d0qc','같은 곱하기와 예제, 틈이 넓을 때']]});
make({k:'tok',two:1,id:'bq-tok',name:'구멍 넣어치기 도쿄 시스템',tag:'넣어치기 도쿄',head:'넣어치기 <b>도쿄</b>',sub:'출발과 구멍을 곱하면 1쿠션입니다.',clk:2.5,tipT:'2시 반 3팁',z0:[5,4],nums:[10,20,30,40],clear:5,gapO:3,
 rs:'점선이 시작하는 하늘색 숫자입니다. 파이브 앤 하프의 출발수에서 0을 뺀 것과 같습니다.',rk:'내 공이 들어갈 단쿠션 자리의 노란색 숫자입니다.',how:'두 숫자를 곱하면 겨냥할 1쿠션 숫자입니다.',tipW:'파이브 앤 하프와 같은 자리입니다. 부드럽게 툭 칩니다.',
 say:z=>`${say('위 장쿠션')} ${jo(z.f,'을','를')} 겨냥합니다.`,landOf:z=>[`구멍 ${n1(z.k)}, 이어서 ${say('아래 장쿠션')}`,'노란 공을 맞고 아래로 내려가 세 번째 쿠션을 맞고 빨간 공으로 갑니다.'.replace('아래로 내려가','건너편 장쿠션으로 가')],
 guide:()=>`<div class="box"><h3>어떤 때 쓰나요</h3><p style="margin:0">노란 공이 ${say('오른쪽 단쿠션')} 쪽에 <b>떠 있을 때</b> 씁니다. 장쿠션과 단쿠션을 차례로 맞고, 단쿠션과 노란 공 <b>사이 틈</b>으로 들어가 공의 뒤를 맞힙니다.</p></div>
  <div class="box"><h3>치는 순서</h3><ol><li>내 공이 맞아야 할 단쿠션 자리의 <b style="${GLD}">구멍</b> 숫자를 읽습니다.</li><li>점선을 수구 뒤로 이어 <b style="${BLU}">출발</b> 숫자를 읽습니다. ${say('왼쪽 아래 코너')}가 5입니다.</li><li>둘을 <b>곱하면</b> 겨냥할 <b style="${RED}">1쿠션</b> 숫자입니다. 5 × 4 = 20이면 두 칸 자리입니다.</li></ol></div>
  <div class="box"><h3>구멍 숫자</h3><p style="margin:0">${say('오른쪽 위 코너')}에서 반 칸이 3, 1칸이 4, 1칸 반이 5, 2칸이 6입니다. 반 칸에 1씩 늘어납니다.</p></div>
  ${tipBox('2시 반 3팁',['<b>2시 반</b>, 가장 먼 자리입니다. 반대쪽으로 돌릴 때는 9시 반입니다.','두께는 <b>절반</b>쯤입니다.','<b>부드럽게</b> 툭 칩니다.'])}
  <div class="box"><h3>다른 자리로 보내려면</h3><ul><li>당점은 <b>바꾸지 않습니다</b>. 이 공은 쿠션을 두 번 맞고 구멍에 들어가기 때문에, 당점을 바꾸면 구멍에 닿는 자리부터 달라져 곱하기가 맞지 않습니다.</li><li>대신 <b>두께</b>를 바꿉니다. 앱에서 굴려 보면 조금 얇게(3/8) 맞을 때 네 번째로 닿는 자리가 반 칸에서 한 칸쯤 더 멀어지고, 조금 두껍게(5/8) 맞으면 조금 가까워집니다. 강의에서 확인한 숫자는 아닙니다.</li><li>당점으로 자리를 바꾸는 방법은 쿠션을 한 번만 맞고 들어가는 <b>곱하기</b> 화면에 있습니다.</li></ul></div>
  <div class="box"><h3>알아 둘 점</h3><ul><li>외우기 쉬운 기준: 코너(5)에서 1쿠션 30을 치면 단쿠션 <b>2칸</b>으로 갑니다.</li><li>이 앱에서 굴려 보면 구멍 3은 조금 길게, 6은 조금 짧게 들어가며 차이는 <b>반 칸 안</b>입니다.</li><li>출발 3처럼 짧은 자리는 자료마다 숫자가 달라 넣지 않았습니다.</li></ul></div>`,
 src:[[YB+' 도쿄 시스템','M_JZ_BxzPhI','곱하기 식, 출발과 구멍의 자리, 예제'],['방수좋아 당구TV','3aalT_iX0lQ','1쿠션 30을 칠 때 들어가는 단쿠션 자리, 떠 있는 공에 쓰는 법']]});
make({k:'wall',hook:1,id:'bq-wall',name:'걸어치기 · 장쿠션에 붙은 공',tag:'걸어치기 장쿠션',head:'걸어치기 <b>장쿠션</b>',sub:'출발에서 노란 공을 빼면 도착입니다.',clk:3,tipT:'3시 3팁',z0:[4,2],nums:[0,1,2,3],clear:.9,gapO:.5,
 rs:'점선을 수구 뒤로 끝까지 따라가면 닿는 하늘색 숫자입니다.',rk:'노란 공 바로 옆 쿠션의 노란색 숫자입니다. 코너에서 센 칸 수입니다.',how:'출발에서 노란 공을 빼면 내 공이 도착하는 보라색 숫자입니다.',tipW:'공의 가운데 높이에서 오른쪽으로 가장 먼 자리입니다.',
 tipAlt:{12:'공의 맨 위입니다. 옆 회전이 없어 단쿠션에서 덜 꺾이고, 코너에서 더 멀리 갑니다.',4:'기본(3시)보다 아래로 내린 자리입니다. 노란 공을 맞고 더 꺾여 코너 쪽으로 갑니다. 너무 약하게 치면 효과가 없습니다.'},
 landR:'아래 장쿠션',get landW(){return`${say('오른쪽 아래 코너')}가 0이고 <b>반 칸</b>에 1입니다. 이 자리를 맞고 빨간 공으로 갑니다.`},say:z=>`도착은 ${say('아래 장쿠션')}, ${z.f?`코너에서 ${kan(z.f/2)}`:'코너'}입니다.`,
 guide:()=>`${CUT}${hook(0)}<p style="margin:8px 0 0">노란 공이 ${say('위 장쿠션')}에 <b>붙어 있을 때</b>, 공 바로 앞 쿠션을 먼저 맞고 노란 공을 맞힙니다. 그러면 첫 쿠션이 하나 세어져 단쿠션, 장쿠션만 더 맞으면 됩니다.</p></div>
  <div class="box"><h3>치는 순서</h3><ol><li>노란 공 옆 쿠션의 <b style="${GLD}">노란 공</b> 숫자를 읽습니다. ${say('오른쪽 위 코너')}에서 센 칸 수입니다.</li><li>점선을 수구 뒤로 이어 <b style="${BLU}">출발</b> 숫자를 읽습니다.</li><li>출발에서 노란 공을 <b>빼면</b> <b style="${VIO}">도착</b> 숫자입니다. 4 − 2 = 2이면 코너에서 한 칸입니다.</li></ol></div>
  <div class="box"><h3>숫자 자리</h3><ul><li><b style="${BLU}">출발</b>: ${say('왼쪽 아래 코너')}가 2, 거기서 1칸은 2.5, 2칸은 3, 3칸은 4입니다.</li><li><b style="${VIO}">도착</b>: ${say('오른쪽 아래 코너')}가 0이고 <b>반 칸마다 1</b>입니다.</li></ul></div>
  <div class="box"><h3>어디를 겨냥하나요</h3><p style="margin:0">노란 공 <b>바로 옆 쿠션 날</b>입니다. 당구대에 흰 동그라미로 표시했습니다. 내 공은 굵기가 있어서 그보다 앞에서 쿠션에 먼저 닿습니다. 공부터 맞으면 쿠션 하나가 모자라 점수가 되지 않습니다.</p></div>
  ${tipBox('3시 3팁',['공의 <b>가운데 높이</b>, 옆으로 가장 먼 자리입니다. 반대쪽으로 돌릴 때는 9시입니다.','두께는 <b>절반이나 그보다 조금 두껍게</b>입니다.','머뭇거리지 말고 <b>경쾌하게</b> 칩니다.'])}
  <div class="box"><h3>당점을 바꿔 다른 자리로 보내기</h3><p style="margin:0 0 8px">빨간 공이 계산한 자리에 없을 때, 겨냥과 두께는 그대로 두고 <b>당점만</b> 바꿉니다. 이 설명을 닫으면 <b>「치기」 단추 바로 위</b>에 <b>12시, 3시, 4시</b>라고 적힌 단추 세 개가 있습니다. 하나를 누르면 그 당점으로 칠 때 공이 가는 길이 당구대에 그려집니다.</p><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;text-align:center;font-size:13px"><div><b style="font-size:15px">12시</b><br>코너에서<br>더 멀리</div><div><b style="font-size:15px">3시</b><br>기본</div><div><b style="font-size:15px">4시</b><br>코너 쪽으로<br>가까이</div></div><ul style="margin-top:8px"><li><b>12시 3팁</b>: 도착 숫자가 출발 4에서 1.5, 출발 3에서 1, 출발 2.5에서 0.5쯤 커집니다.</li><li><b>4시 3팁</b>: 도착 숫자가 1쯤 작아집니다. 출발 2.5에서는 0.5쯤입니다. 너무 약하게 치면 효과가 없습니다.</li><li>회전을 줄일 때는 당점을 <b>가운데로 옮기지 말고 위로</b> 올립니다. 앱에서 굴려 보면 가운데로 옮길 때는 오히려 코너 쪽으로 짧아집니다. 1시 반까지만 올리면 기본과 거의 같습니다.</li><li><b>출발 2</b>이거나 <b>코너(도착 0)로 가는 공</b>은 당점을 바꿔도 거의 그대로라, 단추에 「안 씀」이라고 적고 눌리지 않게 했습니다.</li><li>방향은 강의 세 곳에서 확인했습니다. 강의도 정확한 폭은 정해 말하지 않아, 출발마다 다른 숫자는 앱의 물리 계산으로 정했습니다.</li></ul></div>
  <div class="box"><h3>알아 둘 점</h3><ul><li>이 앱에서 굴려 보면 계산보다 <b>최대 3분의 1칸</b>쯤 길게 갑니다.</li></ul></div>`,
 src:[['뽠주TV','SyY0D838DoY','출발·노란 공·도착의 자리, 빼기 예제 여덟 개, 겨냥하는 법, 무회전으로 늘리기(10분 47초부터)'],[JP,'IR4GPYwsjmA','3분 20초부터. 단쿠션 자리로 세는 다른 말, 셈하면 같은 도착. 8분 49초부터 당점으로 길고 짧게'],['방수좋아 당구TV','zHBajfwiAVo','당점을 4시, 5시로 내려 코너로 보내기']]});
make({k:'short',hook:1,id:'bq-short',name:'걸어치기 · 단쿠션에 붙은 공',tag:'걸어치기 단쿠션',head:'걸어치기 <b>단쿠션</b>',sub:'출발과 노란 공을 더하면 도착입니다.',clk:10,tipT:'10시 2팁',z0:[20,5],nums:[10,20,30,40],clear:4,gapO:5,
 rs:'점선을 수구 뒤로 끝까지 따라가면 닿는 하늘색 숫자입니다.',rk:'노란 공 바로 옆 쿠션의 노란색 숫자입니다.',how:'두 숫자를 더하면 내 공이 도착하는 보라색 숫자입니다.',tipW:'가운데보다 조금 위, 왼쪽으로 2팁입니다.',
 tipAlt:{11:'기본(10시)보다 위로 올린 자리입니다. 가운데에서 가장 먼 곳(3팁 거리)을 칩니다.',9.5:'기본(10시)보다 조금 내린 자리입니다.',9:'기본(10시)보다 내려 가운데 높이를 칩니다.'},
 landR:'아래 장쿠션',get landW(){return`${say('왼쪽 아래 코너')}가 0이고 한 칸이 10입니다. 이 자리를 맞고 빨간 공으로 갑니다.`},say:z=>`도착은 ${say('아래 장쿠션')}, ${say('왼쪽 아래 코너')}에서 ${kan(z.f/10)}입니다.`,
 guide:()=>`${CUT}${hook(0)}<p style="margin:8px 0 0">노란 공이 ${say('오른쪽 단쿠션')}에 <b>붙어 있을 때</b>, 공 바로 앞 쿠션을 먼저 맞고 노란 공을 맞힙니다. 내 공은 ${say('위 장쿠션')}, ${say('왼쪽 단쿠션')}을 돌아 ${say('아래 장쿠션')}으로 옵니다.</p></div>
  <div class="box"><h3>치는 순서</h3><ol><li>노란 공 옆 쿠션의 <b style="${GLD}">노란 공</b> 숫자를 읽습니다.</li><li>점선을 수구 뒤로 이어 <b style="${BLU}">출발</b> 숫자를 읽습니다. ${say('오른쪽 아래 코너')}에서 한 칸에 10입니다.</li><li>둘을 <b>더하면</b> <b style="${VIO}">도착</b> 숫자입니다. ${say('왼쪽 아래 코너')}에서 한 칸에 10으로 셉니다.</li></ol></div>
  <div class="box"><h3>노란 공 숫자</h3><p style="margin:0">${say('오른쪽 위 코너')}에서 <b>반 칸이 0</b>이고, 반 칸마다 5씩 늘어납니다. 1칸은 5, 1칸 반은 10, 2칸은 15입니다.</p></div>
  <div class="box"><h3>어디를 겨냥하나요</h3><p style="margin:0">노란 공 <b>바로 옆 쿠션 날</b>입니다. 당구대에 흰 동그라미로 표시했습니다. 내 공은 굵기가 있어서 그보다 앞에서 쿠션에 먼저 닿습니다.</p></div>
  <div class="box"><h3>당점</h3><ul><li><b>10시 2팁</b>입니다. 반대쪽으로 돌릴 때는 2시입니다.</li><li>자료 하나는 9시, 다른 하나는 10시 반을 말해, 앱에서 굴렸을 때 가장 잘 맞는 그 사이를 골랐습니다.</li><li>두께는 <b>절반</b>쯤, 세기는 당구대를 두 번에서 두 번 반 지나는 정도입니다.</li></ul></div>
  <div class="box"><h3>당점을 바꿔 다른 자리로 보내기</h3><p style="margin:0 0 8px">단쿠션 걸어치기는 장쿠션보다 <b>당점에 더 민감</b>합니다. 겨냥과 두께는 그대로 두고 당점만 바꿉니다. 이 설명을 닫으면 <b>「치기」 단추 바로 위</b>에 <b>11시, 10시, 9시 반, 9시</b>라고 적힌 단추 네 개가 있습니다. 하나를 누르면 그 당점으로 칠 때 공이 가는 길이 당구대에 그려집니다.</p><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;text-align:center;font-size:13px"><div><b style="font-size:15px">11시<br>3팁</b><br>반 칸<br>코너 쪽</div><div><b style="font-size:15px">10시<br>2팁</b><br>기본</div><div><b style="font-size:15px">9시 반<br>2팁</b><br>반 칸<br>더 멀리</div><div><b style="font-size:15px">9시<br>2팁</b><br>한 칸<br>더 멀리</div></div><ul style="margin-top:8px"><li><b>위로 올리면</b> ${say('왼쪽 아래 코너')} 쪽으로, <b>아래로 내리면</b> 코너에서 멀리 갑니다.</li><li>출발 20에서 11시로 올리는 효과는 강의에서는 한 칸까지 말하지만, 앱에서 굴려 보면 반 칸보다 작습니다. 도착이 30 이상인 배치에서는 거의 없어, 11시 단추에 「안 씀」이라고 적고 눌리지 않게 했습니다.</li><li>출발 10에 노란 공 0이면 코너에 너무 가까워, 내려도 거의 그대로입니다.</li><li>방향은 강의 두 곳에서 확인했습니다. 한 단계의 폭은 강의마다 반 칸에서 한 칸으로 달라, 앱에서 굴린 값에 맞췄습니다.</li></ul></div>
  <div class="box"><h3>알아 둘 점</h3><ul><li>이 앱에서 굴려 본 도착은 계산과 <b>5분의 1칸 안</b>에서 맞습니다.</li><li>출발 30에 노란 공 15처럼 옆으로 너무 누운 배치는 절반 두께로 맞힐 수 없어 뺐습니다.</li></ul></div>`,
 src:[[JP,'IR4GPYwsjmA','12분부터. 더하기 식과 예제, 1팁의 차이'],['빌리웨이','1hdFnyH4tNc','같은 숫자와 식, 두께, 당점을 올리고 내릴 때(3분 5초부터)']]});
})();
