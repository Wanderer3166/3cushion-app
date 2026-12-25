// ===== 당구대 그림 (v1.87, 12-24 사용자 요청: 테두리를 실제 대대 비율로, 나무 질감과 입체감) =====
// 대대 바깥 크기 3100×1680mm, 경기 면 2844×1422mm → 테두리 한쪽 약 128mm(규정: 12.5cm ±1cm). 이 가운데 날 쪽 약 50mm는 천을 씌운 쿠션이다.
// 그림은 크기가 바뀔 때 한 번만 만들어 두고 그대로 찍는다. 빛은 늘 화면 위 왼쪽에서 온다.
window.TBL=(()=>{
const RIM=128,CUSH=50;
const rnd=s=>()=>(s=s*16807%2147483647)/2147483647;
// 네 변을 45도로 맞댄 사다리꼴로 나눠 차례로 그린다. f(길이 방향 L, 폭 방향 t=0 바깥 → 1 안쪽)는 가로로 누운 변 기준. lit: 그 변이 빛을 받는 정도
function sides(g,x,y,w,h,t,rot,f){const L=rot?[.35,.1,-.3,-.1]:[.1,-.3,-.1,.35]; if(turn)L.push(...L.splice(0,2)); // 위, 오른쪽, 아래, 왼쪽(눕힌 당구대 기준)
 const T=rot?[-.1,.1,.35,-.3]:[.35,-.3,-.1,.1];if(turn)T.push(...T.splice(0,2));
 [[x,y,0,w],[x+w,y,Math.PI/2,h],[x+w,y+h,Math.PI,w],[x,y+h,-Math.PI/2,h]].forEach(([a,b,r,len],i)=>{g.save();g.translate(a,b);g.rotate(r);g.beginPath();g.moveTo(0,0);g.lineTo(len,0);g.lineTo(len-t,t);g.lineTo(t,t);g.closePath();g.clip();f(len,T[i],i);g.restore()})}
const grad=(g,t,cs)=>{const a=g.createLinearGradient(0,0,0,t);for(const[p,c]of cs)a.addColorStop(p,c);return a};
const tone=(g,len,t,v)=>{g.fillStyle=v>0?`rgba(255,214,160,${v*.45})`:`rgba(18,6,2,${-v*.9})`;g.fillRect(0,0,len,t)};
function wood(g,x,y,w,h,t,rot){const R0=rnd(4711);sides(g,x,y,w,h,t,rot,(len,lit)=>{
  g.fillStyle=grad(g,t,[[0,'#6d3a1c'],[.3,'#96582c'],[.65,'#874c25'],[1,'#64341a']]);g.fillRect(0,0,len,t);
  // 넓은 결: 짙고 옅은 띠가 길이 방향으로 물결친다
  const wave=(y0,a,col,lw)=>{const p1=R0()*6.3,p2=R0()*6.3,l1=60+R0()*120,l2=170+R0()*260;g.strokeStyle=col;g.lineWidth=lw;g.beginPath();for(let q=-4;q<=len+8;q+=8){const v=y0+a*(Math.sin(q/l1+p1)+.7*Math.sin(q/l2+p2));q<0?g.moveTo(q,v):g.lineTo(q,v)}g.stroke()};
  for(let i=0;i<7;i++)wave(R0()*t,t*.09,R0()<.5?'rgba(58,24,8,.16)':'rgba(214,146,86,.13)',t*(.08+R0()*.14));
  const n=Math.round(Math.max(16,t*1.5));for(let i=0;i<n;i++)wave((i+R0())/n*t,t*.05,R0()<.68?`rgba(46,17,5,${.12+R0()*.26})`:`rgba(232,170,108,${.08+R0()*.16})`,.4+R0()*.7);
  // 눈금 같은 짧은 물관
  g.lineWidth=.6;for(let i=0;i<len*t/75;i++){const a=R0()*len,b=R0()*t,l=3+R0()*11;g.strokeStyle=`rgba(36,12,3,${.15+R0()*.25})`;g.beginPath();g.moveTo(a,b);g.lineTo(a+l,b+(R0()-.5)*.8);g.stroke()}
  tone(g,len,t,lit*.8);
  // 둥글게 깎은 바깥 모서리, 윤기, 쿠션 쪽 모서리
  g.fillStyle=grad(g,t,[[0,'rgba(10,3,0,.72)'],[.07,'rgba(30,10,2,.3)'],[.17,'rgba(255,222,176,.05)'],[.27,`rgba(255,226,184,${.22+Math.max(0,lit)*.5})`],[.42,'rgba(255,222,176,.04)'],[.8,'rgba(20,6,0,.08)'],[1,'rgba(12,3,0,.5)']]);g.fillRect(0,0,len,t)});
 // 45도 이음매
 g.lineWidth=1;for(const[a,b,sx,sy]of[[x,y,1,1],[x+w,y,-1,1],[x+w,y+h,-1,-1],[x,y+h,1,-1]]){g.strokeStyle='rgba(20,6,0,.6)';g.beginPath();g.moveTo(a,b);g.lineTo(a+sx*t,b+sy*t);g.stroke();g.strokeStyle='rgba(255,214,160,.18)';g.beginPath();g.moveTo(a+1.2*sx,b);g.lineTo(a+sx*t+1.2*sx,b+sy*t);g.stroke()}}
const pearl=(g,x,y,r)=>{g.fillStyle='rgba(20,7,1,.6)';g.beginPath();g.arc(x,y,r*1.28,0,7);g.fill();const a=g.createRadialGradient(x-r*.3,y-r*.35,0,x,y,r);a.addColorStop(0,'#fffdf6');a.addColorStop(.7,'#efe4cb');a.addColorStop(1,'#c9b891');g.fillStyle=a;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
let key='',cv0=null,turn=false; // turn: 반 바퀴 돌린 당구대(빛을 받는 변이 맞은편으로)
// w·h·fr: 눕힌 당구대 기준 크기(px), rot: 화면에서 세웠는지(빛 방향만 바뀐다)
function make(w,h,fr,dpr,rot){const c=document.createElement('canvas');c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);const g=c.getContext('2d');g.scale(dpr,dpr);const cu=fr*CUSH/RIM,wd=fr-cu;
 g.beginPath();g.roundRect?g.roundRect(0,0,w,h,fr*.42):g.rect(0,0,w,h);g.clip();
 const cl=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.6);cl.addColorStop(0,'#3474e0');cl.addColorStop(1,'#2156ba');g.fillStyle=cl;g.fillRect(0,0,w,h);
 {const R1=rnd(99),n=document.createElement('canvas');n.width=n.height=96;const q=n.getContext('2d');for(let i=0;i<1500;i++){q.fillStyle=R1()<.5?'rgba(255,255,255,.05)':'rgba(0,10,50,.06)';q.fillRect(R1()*96,R1()*96,1,1)}g.fillStyle=g.createPattern(n,'repeat');g.fillRect(fr,fr,w-2*fr,h-2*fr)}
 // 쿠션이 천에 드리우는 그늘(빛을 등진 쪽이 짙다)
 const sh=Math.max(3,fr*.3);sides(g,fr,fr,w-2*fr,h-2*fr,sh,rot,(len,lit)=>{g.fillStyle=grad(g,sh,[[0,`rgba(3,12,54,${.34+lit*.7})`],[1,'rgba(3,12,54,0)']]);g.fillRect(0,0,len,sh)});
 // 쿠션: 나무 쪽이 높고 날 쪽으로 기운다
 sides(g,wd,wd,w-2*wd,h-2*wd,cu,rot,(len,lit)=>{g.fillStyle=grad(g,cu,[[0,'#12367f'],[.14,'#2a62c6'],[.5,'#3b7be6'],[.82,'#2c65cb'],[1,'#173f91']]);g.fillRect(0,0,len,cu);g.fillStyle=lit>0?`rgba(3,12,54,${lit*.55})`:`rgba(170,205,255,${-lit*.45})`;g.fillRect(0,0,len,cu);g.fillStyle='rgba(205,226,255,.35)';g.fillRect(0,cu-Math.max(1.4,cu*.16),len,.7)});
 g.strokeStyle='rgba(6,20,66,.55)';g.lineWidth=1;for(const[a,b,sx,sy]of[[wd,wd,1,1],[w-wd,wd,-1,1],[w-wd,h-wd,-1,-1],[wd,h-wd,1,-1]]){g.beginPath();g.moveTo(a,b);g.lineTo(a+sx*cu,b+sy*cu);g.stroke()}
 wood(g,0,0,w,h,wd,rot);
 g.strokeStyle='rgba(8,2,0,.75)';g.lineWidth=Math.max(1,fr*.03);g.strokeRect(wd,wd,w-2*wd,h-2*wd);
 g.strokeStyle='rgba(255,224,180,.22)';g.lineWidth=1;g.beginPath();g.roundRect?g.roundRect(.8,.8,w-1.6,h-1.6,fr*.4):g.rect(.8,.8,w-1.6,h-1.6);g.stroke();
 const o=fr*(1-DF/RIM),r=Math.max(1.7,fr*.066);for(let i=0;i<=8;i++)for(const y of[o,h-o])pearl(g,fr+(w-2*fr)*i/8,y,r);for(let i=0;i<=4;i++)for(const x of[o,w-o])pearl(g,x,fr+(h-2*fr)*i/4,r);
 return c}
return{RIM,wood,pearl,base(g,G){const k=[G.w,G.h,G.fr,G.dpr,G.rot,!!G.flip].join();if(k!==key){key=k;turn=!!G.flip;cv0=make(G.w,G.h,G.fr,G.dpr,G.rot);turn=false}g.drawImage(cv0,0,0,G.w,G.h)}}})();
