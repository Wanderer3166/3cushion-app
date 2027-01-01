// ===== 당구대 보는 방향 (v1.93, 12-25 사용자 요청: 치는 사람 시선에서 판단할 수 있게 당구대를 돌리고, 그 시선에서는 3D로) =====
// 위에서 보기: 당구대 크기는 그대로 두고 반 바퀴만 돈다(geo.flip). 「자동」이면 치는 방향이 늘 화면 위쪽을 향하게 스스로 돈다.
// 치는 시선: 수구 뒤에 선 눈으로 본 3D 그림. 규칙·겨냥 값은 모두 연습(HAND, GAME)의 scene()에서 받고 여기서는 그리기와 누르기만 한다.
// 3D는 두 가지(v1.95): 「3D 전체」는 같은 방향에서 조금 높이 물러나 당구대 전체를 담고, 「3D 가까이」는 수구 바로 뒤에서 본다.
// 새 화면(ui2.js)에서만 쓴다. 시스템 연습(v1.98)의 설명에 나오는 방향 말은 FHU.say가 보이는 방향에 맞춰 바꾼다.
window.VIEW=(()=>{
// 자동 돌리기가 기본(v2.03, 12-26 사용자: 처음 쓰는 사람이 헷갈리지 않게). 예전에 저장된 설정도 한 번만 켜 주고, 그 뒤에 끄면 꺼진 채로 둔다
const S=()=>{const v=st.view||(st.view={eye:false,flip:false,auto:true,h:.9});if(!v.on2){v.on2=1;v.auto=true;if(v.sys)v.sys.auto=true}return v};
const whole=()=>sys()||S().far!==false; // 3D 전체(기본) / 가까이
// 시스템 연습(v1.98, 12-25 사용자): 숫자를 읽는 화면이라 치는 방향을 따라 돌지 않고, 당구대를 놓인 방향 그대로 뒤에서 본다(늘 전체). 손으로 끌어 돌린 각도 a와 눈높이 p(도)는 따로 기억한다(v1.99). 세로 화면의 3D는 1쿠션을 향해 올려 치는 쪽에서 본다
const sys=()=>st.mode==='sys',sysOk=()=>{const s=curSys();return!!s&&/^(fh|dh|ps|hf|ft|sh|dc|sd|bk|bq|mx)-/.test(s.id)};
const V=()=>sys()?S().sys||(S().sys={eye:false,flip:false,auto:true}):S();
const can=()=>!!(window.U2&&U2.live)&&(!sys()||sysOk());
const src=()=>st.mode==='game'?GAME:HAND;
const calm=matchMedia('(prefers-reduced-motion:reduce)');
let drag=null,ea=null,raf=0,cam=null,tm=0;
// ----- 위에서 보기: 반 바퀴 돌리기 -----
const flip=(rot=geo.rot)=>can()&&(sys()?!!V().flip!==(V().eye&&!!rot):!!S().flip);
function spin(v){if(!!V().flip===v)return;V().flip=v;save();geo.flip=flip();render(lastFrame);
 if(!cam&&cv.animate&&!calm.matches)cv.animate([{transform:'rotate(180deg)'},{transform:'rotate(90deg) scale(.56)'},{transform:'none'}],{duration:420,easing:'ease-in-out'})}
// 치는 방향이 화면 아래로 향하면 돌린다. 옆으로 칠 때는 그대로 두어 자꾸 돌지 않게 한다
const turns=()=>can()&&!V().eye&&V().auto;
const down0=()=>{const s=sys()?{a:heading()}:src().scene();if(!s)return null;const up=geo.rot?-Math.cos(s.a):-Math.sin(s.a);return Math.abs(up)>(sys()?.16:.12)?up<0:null};
let seen='';// 연습을 열거나 화면이 돌아간 때는 빙글 도는 모습 없이 처음부터 맞춰 둔다
function follow(){if(!turns())return;const key=st.mode+geo.rot;if(seen!==key&&!busy){seen=key;const v=down0();if(v!=null&&!!V().flip!==v){V().flip=v;geo.flip=flip();save()}return}
 clearTimeout(tm);tm=setTimeout(()=>{if(!turns()||busy||fingers||sys()&&sysAnim)return;const v=down0();if(v!=null)spin(v)},160)}
// 공을 굴리기 직전(v2.30): 돌려야 하면 먼저 돌리고, 도는 데 걸리는 시간을 돌려준다. 다 굴러간 뒤에야 도는 일이 없게 한다
function ready(){if(!sys()||!turns())return 0;const v=down0();if(v==null||!!V().flip===v)return 0;clearTimeout(tm);seen=st.mode+geo.rot;spin(v);return calm.matches?0:460}
let fingers=0;addEventListener('pointerdown',e=>{if(e.target===cv)fingers=1},true);for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{if(fingers){fingers=0;follow()}},true);
// ----- 치는 시선: 카메라 -----
// 표의 x·y(mm)와 천에서의 높이 z → 화면. 눈은 수구 뒤에 있고 f 앞, r 오른쪽, u 위
const NEAR=90,RAIL=TBL.RIM,CU=50,ZN=37,ZW=46;
// 3D일 때는 당구대 비율에 맞출 필요가 없으므로 캔버스를 띠를 뺀 자리 전체로 넓힌다(ui2.js size()의 geo.box)
let vw=0,vh=0;
function stage(on){const b=geo.box;if(!b)return;const[l,t,w,h]=on?b.eye:b.top,W2=Math.round(w*geo.dpr),H2=Math.round(h*geo.dpr);vw=w;vh=h;if(cv.width!==W2||cv.height!==H2){cv.width=W2;cv.height=H2}Object.assign(cv.style,{left:l+'px',top:t+'px',width:w+'px',height:h+'px'})}
// 3D 전체: 보는 방향은 치는 방향 그대로, 테두리의 네 모서리가 모두 화면에 꽉 차게 들어오도록 배율과 자리를 맞춘다
const FAR=4400,DEG=Math.PI/180;
function setAll(){const w=vw,h=vh,m=Math.min(w,h)*.025,d=[Math.cos(ea),Math.sin(ea)],r=[-d[1],d[0]],P=[];for(const x of[-RAIL,W+RAIL])for(const y of[-RAIL,H+RAIL])for(const z of[ZW,-60])P.push([x,y,z]);
 const at=p=>{cam={w,h,F:1,d,r,cp:Math.cos(p),sp:Math.sin(p),x:W/2-d[0]*FAR*Math.cos(p),y:H/2-d[1]*FAR*Math.cos(p),z:FAR*Math.sin(p)};let a=1e9,b=-1e9,e=1e9,g=-1e9;for(const q of P){const c=toCam(...q),u=c[0]/c[2],v=c[1]/c[2];a=Math.min(a,u);b=Math.max(b,u);e=Math.min(e,v);g=Math.max(g,v)}
  const F=Math.min((w-2*m)/(b-a),(h-2*m)/(g-e));cam.F=F;cam.ox=w/2-F*(a+b)/2;cam.oy=h/2+F*(e+g)/2;return F};
 // 눈높이: 당구대가 거의 가장 크게 보이는 각도 가운데 가장 높은 곳. 끌어서 더 높이거나 낮출 수 있다
 let mx=0;const T=[];for(let i=64;i>=26;i-=2){const F=at(i*DEG);T.push([i,F]);mx=Math.max(mx,F)}let p=26;for(let j=0;j<T.length;j++)if(T[j][1]>=mx*.92){const a=T[j-1];p=a?T[j][0]+2*(T[j][1]-mx*.92)/(T[j][1]-a[1]):T[j][0];break}
 if(sys()&&V().p!=null)p=V().p;else p=Math.max(16,Math.min(80,p+(sys()?0:28*(S().t||0))));at(p*DEG);cam.deg=p}
function setCam(s){if(whole()){setAll();return}const w=vw,h=vh,c=s.balls[s.cue],d=[Math.cos(ea),Math.sin(ea)],r=[-d[1],d[0]],B=900,low=.85;
 let far=1e9;for(const[v,p,m]of[[d[0],c.x,W],[d[1],c.y,H]])if(Math.abs(v)>1e-6)far=Math.min(far,(v>0?m-p:-p)/v);far+=RAIL;
 const pts=['w','y','r'].filter(i=>i!==s.cue).map(i=>{const b=s.balls[i],x=b.x-c.x,y=b.y-c.y;return[x*d[0]+y*d[1],x*r[0]+y*r[1]]}).filter(p=>p[0]>-150&&Math.abs(p[1])<1.35*(p[0]+B));
 const mk=(Z,F)=>{const pt=Math.atan(Z/B)-Math.atan((low-.5)*h/F);return{w,h,ox:w/2,oy:h/2,F,d,r,Z,cp:Math.cos(pt),sp:Math.sin(pt),x:c.x-d[0]*B,y:c.y-d[1]*B,z:Z+R}};
 const at=(q,f,o)=>{const x=f+B,z=-q.Z,dp=x*q.cp-z*q.sp;return[w/2+q.F*o/dp,h/2-q.F*(x*q.sp+z*q.cp)/dp]};
 // 눈높이마다: 앞에 있는 공이 되도록 모두 들어오고 수구는 아래쪽 가운데에 놓이는 가장 큰 배율. 다만 수구가 너무 작아질 만큼 멀어지지는 않는다(벗어난 공은 가장자리에 표시)
 const fit=Z=>{const lo=.62*w,hi=Math.max(lo,Math.min(2.6*w,2.4*h));let q;for(let i=0;i<=24;i++){q=mk(Z,hi*Math.pow(lo/hi,i/24));if(at(q,far,0)[1]>=.05*h&&pts.every(p=>{const v=at(q,p[0],p[1]);return Math.abs(v[0]-w/2)<w/2-14&&v[1]>8})||q.F*R/(B*q.cp+Z*q.sp)<Math.min(w*.034,h*.04))break}return q};
 // 맞은편 테두리가 화면의 어디쯤 오게 할지로 눈높이를 정한다. 세로 화면에서는 자연히 높은 곳에서 내려다보게 되어 빈 곳이 남지 않는다
 const top=(.56-.46*S().h)*h;let best=null;for(let i=0;i<=16;i++){const q=fit(330*Math.pow(9,i/16)),e=Math.abs(at(q,far,0)[1]-top);if(!best||e<best.e-1)best={q,e}}cam=best.q}
const toCam=(x,y,z)=>{const q=cam,X0=x-q.x,Y0=y-q.y,Z0=z-q.z,g=X0*q.d[0]+Y0*q.d[1];return[X0*q.r[0]+Y0*q.r[1],g*q.sp+Z0*q.cp,g*q.cp-Z0*q.sp]};
const scr=c=>[cam.ox+cam.F*c[0]/c[2],cam.oy-cam.F*c[1]/c[2]];
const mixC=(a,b)=>{const t=(NEAR-a[2])/(b[2]-a[2]);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,NEAR]};
// 눈 뒤로 넘어가는 부분은 잘라 낸다
function poly(P,fill){const C=P.map(p=>toCam(...p)),o=[];for(let i=0;i<C.length;i++){const a=C[i],b=C[(i+1)%C.length];if(a[2]>=NEAR)o.push(a);if((a[2]>=NEAR)!==(b[2]>=NEAR))o.push(mixC(a,b))}if(o.length<3)return;ctx.beginPath();o.forEach((c,i)=>{const[x,y]=scr(c);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
function line(P,col,w,dash){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineJoin='round';ctx.setLineDash(dash||[]);ctx.beginPath();let pen=false;for(let i=1;i<P.length;i++){let a=toCam(...P[i-1]),b=toCam(...P[i]);if(a[2]<NEAR&&b[2]<NEAR){pen=false;continue}if(a[2]<NEAR){a=mixC(a,b);pen=false}if(!pen)ctx.moveTo(...scr(a));if(b[2]<NEAR){ctx.lineTo(...scr(mixC(b,a)));pen=false}else{ctx.lineTo(...scr(b));pen=true}}ctx.stroke();ctx.setLineDash([])}
// 천이나 나무 위에 놓인 동그라미(눕혀 보여 납작하다)
function disc(x,y,z,rr,fill){const c=toCam(x,y,z);if(c[2]<NEAR)return;const[a,b]=scr(c),q=cam.F*rr/c[2],e=Math.min(1,Math.max(.12,(cam.z-z)/Math.hypot(x-cam.x,y-cam.y,cam.z-z)));ctx.beginPath();ctx.ellipse(a,b,q,q*e,0,0,7);ctx.fillStyle=fill;ctx.fill()}
// 네 변: 안쪽 날 기준 [시작, 끝, 바깥 방향]
const SIDES=[[[0,0],[W,0],[0,-1]],[[W,0],[W,H],[1,0]],[[W,H],[0,H],[0,1]],[[0,H],[0,0],[-1,0]]];
const GR=(()=>{let s=77;const r=()=>(s=s*16807%2147483647)/2147483647;return SIDES.map(()=>Array.from({length:11},()=>[r(),r()*.9+.05,r()]))})();
function rail([a,b,n],i){const t=[Math.sign(b[0]-a[0]),Math.sign(b[1]-a[1])],P=(e,o,z,s)=>{const c=s?b:a,m=s?1:-1;return[c[0]+n[0]*o+t[0]*o*m+(e||0)*t[0],c[1]+n[1]*o+t[1]*o*m+(e||0)*t[1],z]},Q=(o1,z1,o2,z2,f)=>poly([P(0,o1,z1,0),P(0,o1,z1,1),P(0,o2,z2,1),P(0,o2,z2,0)],f);
 const face=(cam.x-(a[0]+b[0])/2)*n[0]+(cam.y-(a[1]+b[1])/2)*n[1]; // 양수면 이 변의 바깥쪽에 서 있다
 const side=Math.abs(n[0]*cam.d[0]+n[1]*cam.d[1]),li=.5+.5*side; // 정면으로 보이는 변이 더 밝다
 if(face<0){Q(9,0,0,ZN,`rgb(${14+10*li},${44+18*li},${112+28*li})`)}
 Q(0,ZN,CU*.45,ZN+4,`rgb(${38+26*li},${96+34*li},${206+30*li})`);Q(CU*.45,ZN+4,CU,ZW,`rgb(${28+18*li},${78+26*li},${178+28*li})`);
 Q(CU,ZW,CU+7,ZW+3,'#3c1b0a');Q(CU+7,ZW+3,RAIL,ZW,`rgb(${118+34*li},${64+24*li},${30+14*li})`);
 for(const[u,v,w]of GR[i]){const o=CU+8+(RAIL-CU-10)*v,L=Math.hypot(b[0]-a[0],b[1]-a[1]),e0=u*L*.6-o*.5,l=L*(.25+w*.5);const at=e=>[a[0]+n[0]*o+t[0]*Math.max(-o,Math.min(L+o,e)),a[1]+n[1]*o+t[1]*Math.max(-o,Math.min(L+o,e)),ZW+2];line([at(e0),at(e0+l)],w>.6?'rgba(236,178,116,.22)':'rgba(48,18,5,.3)',1)}
 Q(RAIL-9,ZW+1,RAIL,ZW-4,'rgba(255,222,176,.2)');if(face>0)Q(RAIL,ZW,RAIL,-150,'#3a1c0c');
 const N=i%2?4:8;for(let j=0;j<=N;j++){const x=a[0]+(b[0]-a[0])*j/N+n[0]*DF,y=a[1]+(b[1]-a[1])*j/N+n[1]*DF;disc(x,y,ZW+3,12,'rgba(20,7,1,.6)');disc(x,y,ZW+3,9.5,'#f6ecd4')}}
const RGB={y:'246,194,27',r:'216,38,29',w:'255,255,255'};
function paint(s,after){stage(true);const w=vw,h=vh;ctx.setTransform(geo.dpr,0,0,geo.dpr,0,0);const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#0b0e11');bg.addColorStop(1,'#1c2126');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();if(drag&&drag.m==='b')cam=drag.cam;else setCam(s);
 const cl=ctx.createLinearGradient(0,h*.05,0,h);cl.addColorStop(0,'#1f55bd');cl.addColorStop(.45,'#2f6fdc');cl.addColorStop(1,'#2a63cb');
 poly([[-9,-9,0],[W+9,-9,0],[W+9,H+9,0],[-9,H+9,0]],cl);
 // 거리를 가늠하게 포인트를 잇는 옅은 줄
 for(let i=1;i<8;i++)line([[W*i/8,0,0],[W*i/8,H,0]],'rgba(255,255,255,.07)',1);for(let i=1;i<4;i++)line([[0,H*i/4,0],[W,H*i/4,0]],'rgba(255,255,255,.07)',1);
 for(const[p,q]of[[[0,0],[W,0]],[[W,0],[W,H]],[[W,H],[0,H]],[[0,H],[0,0]]]){const n=p[0]===q[0]?[p[0]?-1:1,0]:[0,p[1]?-1:1];poly([[p[0],p[1],0],[q[0],q[1],0],[q[0]+n[0]*34,q[1]+n[1]*34,0],[p[0]+n[0]*34,p[1]+n[1]*34,0]],'rgba(3,12,54,.22)')}
 const dep=([a,b])=>toCam((a[0]+b[0])/2,(a[1]+b[1])/2,0)[2];SIDES.map((x,i)=>[x,i]).sort((p,q)=>dep(q[0])-dep(p[0])).forEach(p=>rail(...p));
 if(after){after();ctx.restore();return}
 const z=R,up=p=>p.map(([x,y])=>[x,y,z]),c=s.balls[s.cue];
 if(s.trail)for(const i of['y','r','w'])if(s.trail[i].length>1)line(up(s.trail[i]),`rgba(${RGB[i]},.8)`,i===s.cue?2:1.6);
 if(s.path)line(up(s.path),s.dash?'rgba(95,216,238,.85)':'rgba(255,255,255,.85)',s.dash?1.6:1.4,s.dash?[6,4]:null);
 if(!s.trail)line([[c.x,c.y,z],[c.x+Math.cos(s.a)*s.L,c.y+Math.sin(s.a)*s.L,z]],'rgba(255,255,255,.9)',1.6);
 const B=['w','y','r'].map(i=>({i,x:s.balls[i].x,y:s.balls[i].y}));if(s.gh&&!s.trail)B.push({i:s.cue,x:s.gh.x,y:s.gh.y,g:1});else if(!s.trail)B.push({i:s.cue,x:c.x+Math.cos(s.a)*s.L,y:c.y+Math.sin(s.a)*s.L,g:1});
 for(const b of B){const q=toCam(b.x,b.y,z);b.d=q[2];[b.u,b.v]=scr(q);b.q=cam.F*R/q[2]}
 for(const b of B)if(b.d>NEAR&&!b.g){disc(b.x+R*.35,b.y+R*.25,0,R*1.12,'rgba(2,8,34,.24)');disc(b.x+R*.2,b.y+R*.15,0,R*.8,'rgba(2,8,34,.34)')}
 B.sort((a,b)=>b.d-a.d);for(const b of B){if(b.d<=NEAR)continue;if(b.g){drawBall(ctx,b.u,b.v,b.q,COL[b.i],{shadow:false,alpha:.42});ctx.setLineDash([3,3]);ctx.lineWidth=1.3;ctx.strokeStyle='#fff';ctx.beginPath();ctx.arc(b.u,b.v,b.q,0,7);ctx.stroke();ctx.setLineDash([])}else{if(b.i===s.cue){ctx.strokeStyle='rgba(255,106,92,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.u,b.v,b.q+3,0,7);ctx.stroke()}drawBall(ctx,b.u,b.v,b.q,COL[b.i],{shadow:false})}}
 // 화면 밖의 공은 그쪽 가장자리에 색 화살표로 알려 준다
 for(const b of B)if(!b.g&&b.i!==s.cue&&(b.d<=NEAR||b.u<-b.q||b.u>w+b.q||b.v>h+b.q)){const q=toCam(b.x,b.y,z),L=q[0]<0,y=b.d>NEAR?Math.max(24,Math.min(h-24,b.v)):h-30,x=L?6:w-6,m=L?1:-1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+m*15,y-10);ctx.lineTo(x+m*15,y+10);ctx.closePath();ctx.fillStyle=COL[b.i];ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(8,14,40,.75)';ctx.stroke()}
 cam.B=B;ctx.restore()}
// 연습 화면의 그리기 앞에서 부른다. 치는 시선으로 그렸으면 true. 공이 구르는 동안과 결과를 보는 동안은 전체가 보이게 위에서 본다
// ----- 시스템 연습의 3D -----
// 시스템 파일은 위에서 본 당구대에 그리는 코드 그대로 쓰고, 그리는 붓(g)만 바꾼다: 선과 도형은 점마다 3D로 옮기고, 글자 칸은 그 자리에 바로 선 팻말로 그린다(stand)
function brush(k,fr){const c=ctx;let ox=0,oy=0,B=false;const stk=[],
 tab=(x,y)=>{const a=(x+ox-fr)/k,b=(y+oy-fr)/k;return[a,b,a<0||b<0||a>W||b>H?ZW+4:R]},P=(x,y)=>B?[x,y]:scr(toCam(...tab(x,y))),
 pts=a=>a.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p)),
 box=(x,y,w,h)=>{pts([P(x,y),P(x+w,y),P(x+w,y+h),P(x,y+h)]);c.closePath()};
 const o={tab,get standing(){return B},save(){c.save();stk.push([ox,oy,B])},restore(){c.restore();[ox,oy,B]=stk.pop()},
  translate(x,y){if(B)c.translate(x,y);else{ox+=x;oy+=y}},rotate(a){if(B)c.rotate(a)},
  stand(){if(B)return;const p=P(0,0),z=Math.max(.8,Math.min(1.12,cam.F/toCam(...tab(0,0))[2]/k));c.translate(...p);c.scale(z,z);B=true},
  moveTo(x,y){c.moveTo(...P(x,y))},lineTo(x,y){c.lineTo(...P(x,y))},rect(...a){B?c.rect(...a):box(...a)},roundRect(...a){B?c.roundRect(...a):box(...a)},
  arc(x,y,r,a,b){if(B){c.arc(x,y,r,a,b);return}const q=[];for(let i=0;i<=36;i++)q.push(P(x+r*Math.cos(a+(Math.min(b,a+2*Math.PI)-a)*i/36),y+r*Math.sin(a+(Math.min(b,a+2*Math.PI)-a)*i/36)));pts(q)},
  fillText(t,x,y){const p=P(x,y);c.fillText(t,...p)}};
 return new Proxy(o,{get:(t,p)=>{if(p in t)return t[p];const v=c[p];return typeof v==='function'?v.bind(c):v},set:(t,p,v)=>{c[p]=v;return true}})}
// 시스템 연습의 치는 방향(v2.01, 12-25 사용자: 자동 돌리기를 시스템에도). 각 시스템의 dir()이 [수구 쪽, 겨냥 쪽] 두 점을 준다.
// 겨냥이 곧 답인 문제에서는 풀기 전에 dir()이 비어 있고, 그때는 출발에서 1쿠션으로 가는 보통 방향을 쓴다. 숫자를 끄는 동안은 멈춰 둔다
let hd=null;function heading(){if(hd!=null&&drag&&drag.m==='s')return hd;const s=curSys(),p=s.dir&&s.dir()||[{x:0,y:H},{x:W-3*D,y:0}];return hd=Math.atan2(p[1].y-p[0].y,p[1].x-p[0].x)}
const yaw=()=>(V().auto?heading():geo.rot?(geo.flip?0:Math.PI):geo.flip?Math.PI/2:-Math.PI/2)+(V().a||0);
// 지금 화면에서 당구대가 놓인 방향(geo.rot + geo.flip*2). 3D를 손으로 돌리면 가장 가까운 네 방향 가운데 하나로 보고, 경계에서 설명이 깜빡이지 않게 조금 더 넘어가야 바꾼다
const QUAR=[-Math.PI/2,Math.PI,Math.PI/2,0];let quar=null;
function pose(){const n=(geo.rot?1:0)+(geo.flip?2:0);if(!sys()||!can()||!V().eye||!V().a&&!V().auto){quar=null;return n}
 const y=yaw(),off=q=>Math.abs(Math.atan2(Math.sin(y-QUAR[q]),Math.cos(y-QUAR[q])));if(quar==null||off(quar)>Math.PI/4+.1)quar=[0,1,2,3].reduce((a,b)=>off(b)<off(a)?b:a);return quar}
// 처음 한 번 끌어 볼 때까지, 당구대 위나 아래의 빈 곳에 끌 수 있다고 적어 둔다
function hint(){if(S().dragged)return;let a=1e9,b=-1e9;for(const x of[-RAIL,W+RAIL])for(const y of[-RAIL,H+RAIL])for(const z of[ZW,-150]){const v=scr(toCam(x,y,z))[1];a=Math.min(a,v);b=Math.max(b,v)}const up=vh-b<30,gap=up?a:vh-b;if(gap<30)return;
 ctx.save();ctx.font='600 14px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='rgba(255,255,255,.72)';ctx.fillText('빈 곳을 끌면 보는 방향이 바뀝니다',vw/2,up?a-Math.min(24,gap/2):b+Math.min(24,gap/2),vw-16);ctx.restore()}
function drawSys(){geo.flip=flip();const s=curSys(),G0=geo,y=yaw(),n=pose();
 if(ea==null||calm.matches||drag&&drag.m==='h')ea=y;else{const d=Math.atan2(Math.sin(y-ea),Math.cos(y-ea));if(Math.abs(d)<.004)ea=y;else{ea+=d*.22;if(!raf)raf=requestAnimationFrame(()=>{raf=0;render(lastFrame)})}}
 paint(null,()=>{// 글자와 칸의 크기가 화면에 맞도록, 3D로 보이는 크기와 같은 배율의 위에서 본 당구대로 셈한다
  const k=cam.F/toCam(W/2,H/2,0)[2],fr=RAIL*k,g=brush(k,fr),dB=window.drawBall;geo={...G0,rot:!!(n&1),flip:n>1,k,fr,w:W*k+2*fr,h:H*k+2*fr};
  window.drawBall=(a,x,y,r,col,o={})=>{if(a!==g||g.standing)return dB(a,x,y,r,col,o);const[bx,by]=g.tab(x,y),q=toCam(bx,by,R),[u,v]=scr(q),rr=Math.max(5,cam.F*R/q[2]);disc(bx+R*.2,by+R*.15,0,Math.max(R,rr*q[2]/cam.F),'rgba(2,8,34,.4)');dB(ctx,u,v,rr,col,{...o,shadow:false})};
  try{s.draw(g,{X,Y,text:(t,x,y)=>{g.save();g.translate(x,y);g.stand();g.fillText(t,0,0);g.restore()},k,fr,w:geo.w,h:geo.h,anim:sysAnim&&sysAnim.pos})}finally{window.drawBall=dB;geo=G0}sysBalls=[];hint()});
 return true}
function draw(fp){cam=null;if(sys()&&can()&&V().eye)return drawSys();const s=!fp&&!sys()&&can()&&S().eye?src().scene():null;if(!s||s.trail){if(window.U2&&U2.live)stage(false);return false}
 if(drag&&drag.m==='b');else if(ea==null||calm.matches||drag&&drag.m)ea=s.a;else{const d=Math.atan2(Math.sin(s.a-ea),Math.cos(s.a-ea));if(Math.abs(d)<.004)ea=s.a;else{ea+=d*.22;if(!raf)raf=requestAnimationFrame(()=>{raf=0;render(lastFrame)})}}
 paint(s);return true}
// ----- 치는 시선: 누르기 -----
// 화면의 점을 공 중심 높이의 평면에 되비춘다(지평선 위면 null)
function ground(x,y,z=R){const q=cam,a=(x-q.ox)/q.F,b=(q.oy-y)/q.F,vz=b*q.cp-q.sp;if(vz>-.02)return null;const t=(z-q.z)/vz,g=q.cp+b*q.sp;return{x:q.x+t*(q.d[0]*g+q.r[0]*a),y:q.y+t*(q.d[1]*g+q.r[1]*a)}}
function ballAt(x,y,m){let hit=null,bd=1e9;for(const b of cam.B)if(!b.g&&b.d>NEAR){const d=Math.hypot(x-b.u,y-b.v);if(d<Math.max(m,b.q+8)&&d<bd){bd=d;hit=b}}return hit}
const loc=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
// 자유 해법에서는 공을 잡고 끌어 옮긴다(v1.98, 12-25 사용자). 옮기는 동안은 보는 자리를 멈춰 두어 공이 손끝을 따라오고, 놓으면 새 겨냥 방향으로 돌아간다
// 옆으로 끌면 천천히 겨냥을 돌리고, 위아래로 끌면 눈높이가 바뀐다. 공이나 천을 누르면 그쪽을 겨냥한다
// 시스템 연습에서는 누른 자리를 당구대 좌표로 바꿔 그대로 넘긴다. 잡을 것이 없는 곳이나 당구대 바깥을 끌면 옆으로는 당구대가 돌고 위아래로는 눈높이가 바뀐다(v1.99, 12-25 사용자)
// 당구대 밖으로 손가락 하나 넘게 벗어난 곳은 숫자를 잡은 것으로 보지 않는다
function spot(e){const p=loc(e),q=ground(...p);if(!q)return null;return q.x>=0&&q.x<=W&&q.y>=0&&q.y<=H?q:ground(...p,ZW)}
function onTable(e,q){const c=(v,m)=>Math.max(-RAIL,Math.min(m+RAIL,v)),a=scr(toCam(c(q.x,W),c(q.y,H),ZW)),p=loc(e);return Math.hypot(a[0]-p[0],a[1]-p[1])<20}
function down(e){if(sys()){if(!cam)return false;const s=curSys(),q=spot(e),p=q&&onTable(e,q)?q:null;drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:V().a||0,p:cam.deg,q:p,m:p&&s.tap&&!s.press&&s.tap(p)?'s':''};cv.setPointerCapture(e.pointerId);return true}
 if(!cam||!cam.B)return false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:src().scene().a,h:S().h,t:S().t||0,m:''};if(st.mode==='free'){const p=loc(e),b=ballAt(...p,22),g=b&&ground(...p);if(g){drag.b=b.i;drag.dx=b.x-g.x;drag.dy=b.y-g.y}}cv.setPointerCapture(e.pointerId);return true}
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const x=e.clientX-drag.x,y=e.clientY-drag.y;if(drag.m==='s'){const p=spot(e);if(p)curSys().drag.set(clampB(p));render();return}
 if(sys()){if(!drag.m){if(Math.hypot(x,y)<7)return;drag.m='h';drag.x=e.clientX;drag.y=e.clientY;S().dragged=true;return}const v=V(),a=drag.a+x/Math.min(vw,vh)*2.4;v.a=Math.atan2(Math.sin(a),Math.cos(a));v.p=Math.max(16,Math.min(86,drag.p+y/vh*70));render();return}
 if(!drag.m){if(Math.hypot(x,y)<7)return;if(drag.b){drag.m='b';drag.cam=cam;stopAnim();HAND.clear();sel=-1}else drag.m=Math.abs(x)>=Math.abs(y)?'a':'h';drag.x=e.clientX;drag.y=e.clientY;if(drag.m!=='b')return}
 if(drag.m==='b'){cam=drag.cam;const g=ground(...loc(e));if(g)moveBall(drag.b,{x:g.x+drag.dx,y:g.y+drag.dy})}else if(drag.m==='a')src().aimTo(drag.a-x/vw*.45);else{if(whole())S().t=Math.max(-1,Math.min(1,drag.t+y/vh*1.8));else S().h=Math.max(0,Math.min(1,drag.h+y/vh*1.4));render()}});
const end=e=>{if(!drag||e.pointerId!==drag.id)return;const g=drag;drag=null;if(g.m==='b'){clearSol();save();return}if(g.m==='s'){curSys().drag.done();save();render();return}if(sys()){const s=curSys();if(!g.m&&g.q&&s.press&&e.type!=='pointercancel')s.tap(g.q);save();return}if(e.type==='pointercancel'||g.m||!cam||!cam.B){save();return}
 const[x,y]=loc(e),hit=ballAt(x,y,24);if(hit){src().pickBall(hit.i);save();return}
 const p=ground(x,y),s=p&&src().scene();if(!s)return;const c=s.balls[s.cue];if(Math.hypot(p.x-c.x,p.y-c.y)>R*2)src().aimTo(Math.atan2(p.y-c.y,p.x-c.x));save()};
cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
// ----- 고르기 -----
// 자유 해법과 게임은 하나만 고른다: 자동(위에서 보며 치는 방향이 위로) / 위에서(그대로 둠) / 3D 둘. 시스템 연습의 자동은 위에서와 3D 모두에 더하는 스위치다
const opts=()=>{const v=V(),s=sys();return s?[['auto','자동 돌리기 '+(v.auto?'켜짐':'꺼짐'),!!v.auto],['top','위에서',!v.eye],['all','3D',v.eye],['turn','반 바퀴 돌리기',null]]
 :[['auto','자동 돌리기',v.auto&&!v.eye],['top','위에서',!v.eye&&!v.auto],['all','3D 전체',v.eye&&whole()],['eye','3D 가까이',v.eye&&!whole()],['turn','반 바퀴 돌리기',null]]};
function set(k){const v=V();
 if(sys()){if(k==='turn'){v.auto=false;spin(!v.flip);return}if(k==='auto'){v.auto=!v.auto;v.a=0;save();render();follow();return}if(k==='all'&&v.eye&&(v.a||v.p!=null)){v.a=0;v.p=null;save();render();return}v.eye=k!=='top';v.a=0;v.p=null;ea=null;geo.flip=flip();save();render();return}
 if(k==='eye'||k==='all'){v.far=k==='all';if(!v.eye)ea=null;v.eye=true;src().clearTrail()}else{v.eye=false;v.auto=k==='auto'}save();render();if(k==='turn')spin(!v.flip);else follow()}
return{flip,pose,draw,down,follow,ready,opts,set,get can(){return can()},get eye(){return can()&&V().eye},get shown(){return!!cam},balls:()=>cam.B,project:(x,y)=>scr(toCam(x,y,R))}})();
