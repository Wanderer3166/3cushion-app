// ===== 파이브 앤 하프 배우기: 단계들이 함께 쓰는 자리·그리기 도구 =====
const FHU=(()=>{
const el=i=>document.getElementById(i);
// 당구대가 세로로 서거나(왼쪽이 위로) 반 바퀴 돌면(modes/view.js) 방향 말도 보이는 대로 바꾼다
const DS='왼위오아',DN={왼:'왼쪽',오:'오른쪽',위:'위',아:'아래'};
const say=t=>{const n=pose();if(!n)return t;const w=t.split(' '),v=w.filter(x=>/^(왼쪽|오른쪽|위쪽?|아래쪽?)$/.test(x)).map(x=>DS[(DS.indexOf(x[0])+n)%4]),z=w[w.length-1];
 if(z==='코너')return`${DN[v.find(x=>'왼오'.includes(x))]} ${DN[v.find(x=>'위아'.includes(x))]} 코너`;const d=DN[v[0]];return z.endsWith('쿠션')?d+' '+z:d.length===1||d==='아래'?d+'쪽':d};
const pose=()=>VIEW.pose(); // 지금 당구대가 놓인 방향
// 글자를 늘 바로 세운다. 3D에서는 그 자리에 세운 팻말로 바꾼다
const turn=g=>{if(g.stand)g.stand();else{if(geo.rot)g.rotate(-Math.PI/2);if(geo.flip)g.rotate(Math.PI)}};
// 숫자가 있는 네 줄. at(p) = 당구대 좌표(쿠션 날 위), edge = 어느 쿠션, frame = 프레임 포인트에서 읽는지
const G={
 sl:{name:'출발수',set:'s',where:'아래 장쿠션',from:'왼쪽 아래 코너',base:50,col:'#ffd84d',edge:'b',frame:true,num:FHR.startLong,ps:[1,2,3,4,5,6,7],at:p=>({x:p*D,y:H}),
  tip:'코너가 50이고, 코너에서 한 포인트 멀어질 때마다 5씩 줄어듭니다.'},
 ss:{name:'출발수',set:'s',where:'왼쪽 단쿠션',from:'왼쪽 아래 코너',base:50,col:'#ffd84d',edge:'l',frame:true,num:FHR.startShort,ps:[1,2,2.5,3],at:p=>({x:0,y:H-p*D}),
  tip:'60과 70은 한 포인트마다, 80부터는 반 포인트마다 10씩 늘어납니다.'},
 f:{name:'1쿠션수',set:'f',where:'위 장쿠션',from:'오른쪽 위 코너',base:0,col:'#ff9d94',edge:'t',frame:true,num:FHR.first,ps:[1,2,3,4,5,5.5,6],at:p=>({x:W-p*D,y:0}),
  tip:'50까지는 한 포인트마다, 그 뒤로는 반 포인트마다 10씩 늘어납니다.'},
 t:{name:'3쿠션수',set:'t',where:'아래 장쿠션',from:'오른쪽 아래 코너',base:0,col:'#8be9ff',edge:'b',frame:false,num:FHR.third,ps:[1,2,3,4,4.5,5],at:p=>({x:W-p*D,y:H}),
  tip:'40까지는 한 포인트마다, 그 뒤로는 반 포인트마다 10씩 늘어납니다.'},
 l:{name:'4쿠션 라인',where:'왼쪽 단쿠션',from:'왼쪽 위 코너',base:20,tip:'30은 1포인트, 40은 1과 3분의 1포인트, 50은 2포인트입니다. 쿠션 날에서 봅니다.',col:'#e3b8ff',edge:'l',frame:false,ps:Object.values(FHR.line4).filter(p=>p>0),num:p=>+Object.keys(FHR.line4).find(n=>Math.abs(FHR.line4[n]-p)<.01),at:p=>({x:0,y:p*D})}};
// 숫자 → 칸 수 (FHR의 반대 방향)
const inv={first:f=>f<=50?f/10:5+(f-50)/20,third:t=>t<=40?t/10:4+(t-40)/20,start:s=>s<=50?{g:'sl',p:(50-s)/5}:{g:'ss',p:s<=70?(s-50)/10:2+(s-70)/20}};
// 출발수와 1쿠션수는 날에서 DF 바깥인 프레임 포인트 줄에서 읽는다
const aimPt=f=>({x:W-inv.first(f)*D,y:-DF});
const startPt=s=>s===50?{x:-DF/2,y:H+DF/2}:s<50?{x:inv.start(s).p*D,y:H+DF}:{x:-DF,y:H-inv.start(s).p*D};
// 1쿠션 겨냥 f에서 수구를 지나 뒤로 그은 선이 만나는 출발 자리와 숫자 (코너 구간은 50)
function read(b,f){const a=aimPt(f),dx=b.x-a.x,dy=b.y-a.y;if(dy<=0)return null;let u=(H+DF-a.y)/dy,q={x:a.x+dx*u,y:H+DF},s;
 if(q.x<-DF){u=(-DF-a.x)/dx;q={x:-DF,y:a.y+dy*u};s=FHR.startShort(Math.max(0,(H-q.y)/D))}else s=FHR.startLong(Math.max(0,q.x/D));
 return{a,q,s,f,t:s-f}}
// 출발 s에서 1쿠션 f로 가는 선 위의 수구 (u = 출발 쪽에서 간 비율). 당구대 안이 아니면 null
const ballOn=(s,f,u)=>{const q=startPt(s),a=aimPt(f),b={x:q.x+(a.x-q.x)*u,y:q.y+(a.y-q.y)*u};return b.x>R+6&&b.x<W-R-6&&b.y>R+6&&b.y<H-R-6?b:null};
// ----- 손으로 끌기: 1쿠션(위 장쿠션)과 출발(노란 띠)을 같은 방식으로 옮긴다 -----
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const firstNum=p=>FHR.first(lim((W-p.x)/D,0,8)); // 손가락 자리의 1쿠션수
const startNum=p=>H-p.y>p.x?FHR.startShort(lim((H-p.y)/D,0,3)):FHR.startLong(lim(p.x/D,0,7)); // 손가락 자리의 출발수
const onFirst=p=>p.y<D*1.1,onStart=p=>p.y>H-D*.6&&p.x<D*7.4||p.x<D*.6&&p.y>H-D*3.4;
// 출발 s에서 수구 자리 b를 지나는 선의 1쿠션수. 위 장쿠션으로 갈 수 없으면 null
const aimFrom=(b,s)=>{const q=startPt(s),dy=q.y-b.y;if(dy<=1)return null;return FHR.first(lim((W-(q.x+(b.x-q.x)*(q.y+DF)/dy))/D,0,8))};
// 잡은 자리와 지금 숫자가 가까우면 그 차이를 지켜, 손가락을 대는 순간 튀지 않게 한다
const grab=(k,now,at)=>({k,off:now!=null&&Math.abs(now-at)<=2.5?now-at:0});
const side=s=>say(s>50?'왼쪽 단쿠션':'아래 장쿠션'); // 출발수를 읽는 쿠션
// 당점은 언제나 3팁. c = 시각(2.5 = 2시 반), 돌려주는 값 = 좌우·상하 팁 수
const TIP=(c=2.5)=>[3*Math.sin(c/6*Math.PI),3*Math.cos(c/6*Math.PI)],clockName=c=>`${Math.floor(c)||12}시${c%1?' 반':''}`,tipName=c=>clockName(c)+' 3팁';
// 수구 b에서 출발 s, 1쿠션 f로 친 길. 모양(휘는 정도, 2쿠션)은 물리 엔진이고, 3쿠션과 4쿠션에 닿는 자리는 자료 값(FHR.land, FHR.spot4)에 맞춘다.
// 엔진만으로는 4쿠션이 자료보다 최대 0.8칸 길게 나와 라인과 어긋나기 때문. n: 떨어진 날, p: 4쿠션 자리(칸), low: 3쿠션까지의 점 수
const engine=(b,f,clk)=>{const a=aimPt(f),[sd,vn]=TIP(clk),r=fast(b,Math.atan2(a.y-b.y,a.x-b.x),SPEEDS[2],sd,3-vn,[],130,true,true),e=1.5;
 if(!r||!r.path||r.rails.slice(0,3).join('')!=='012')return null;const P=r.path,at=(from,ok)=>{for(let i=from;i<P.length;i++)if(ok(P[i][0],P[i][1]))return i;return-1};
 const i2=at(1,x=>x>W-R-e),i3=i2<0?-1:at(i2+1,(x,y)=>y>H-R-e),i4=i3<0?-1:at(i3+1,(x,y)=>x<R+e||y<R+e);return i3<0?null:{P,i2,i3,i4,n:FHR.third((W-P[i3][0])/D)}};
function sysPath(b,s,f,clk=FHR.clock(f)){const E=engine(b,f,clk);if(!E)return null;const{P,i2,i3,i4}=E;let n=FHR.land(s-f);
 if(clk!==FHR.clock(f)){const o=engine(b,f,FHR.clock(f));if(o)n+=E.n-o.n} // 시각을 달리 친 만큼은 엔진의 차이로
 const keep=v=>Math.max(R,v),low=[W-inv.third(n)*D,P[i3][1]],p=i4<0?null:FHR.spot4(FHR.lineOf(s,f)),end=p==null?null:p>=0?[R,keep(p*D)]:[keep(-p*D),R];
 const leg=(i,j,d0,d1)=>{const l=[0];for(let k=i+1;k<=j;k++)l.push(l[k-i-1]+Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]));const T=l[j-i]||1;
  return P.slice(i,j+1).map(([x,y],k)=>{const t=l[k]/T;return[x+d0[0]*(1-t)+d1[0]*t,y+d0[1]*(1-t)+d1[1]*t]})};
 const d3=[low[0]-P[i3][0],0],path=[...P.slice(0,i2),...leg(i2,i3,[0,0],d3)],cut=path.length;
 if(end)path.push(...leg(i3,i4,d3,[end[0]-P[i4][0],end[1]-P[i4][1]]).slice(1));return{b,s,f,n,p,path,low:cut}}
const STEPS=[['fh-learn','숫자 자리'],['fh-line','선 찾기'],['fh-tip','계산값'],['fh-four','4쿠션'],['fh-real','실전 배치']];
const go=id=>{const s=el('sysSel');s.value=id;s.dispatchEvent(new Event('change'))};
// 배우는 순서: 당구대 바로 아래에 늘 보이는 줄. 지금 단계는 네모 테두리, 통과한 단계는 ✓
const BOX='<nav id="fhNav" aria-label="배우는 순서" style="flex:1 1 100%;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px"></nav><div class="box grow" id="fhBox"></div>';
const nav=now=>{const e=el('fhNav');if(!e)return;const one=innerWidth>=600&&!document.body.classList.contains('wide'),t=STEPS.map(([id,n],i)=>{const on=id===now,ok=(st.sd[id]||{}).passed?' ✓':'';if(on)e.dataset.now=n;return`<button ${on?'aria-current="step"':''} data-n="${i+1}${ok&&'✓'}" data-name="${n}" onclick="FHU.go('${id}')" style="min-height:${one?32:44}px;padding:0;border-radius:8px;border:${on?'3px solid var(--acc)':'1px solid transparent'};background:${on?'var(--card,transparent)':'transparent'};color:${on?'var(--ink)':'var(--mute)'};font-size:13px;line-height:1.3;letter-spacing:-.03em;font-weight:${on?800:600};white-space:nowrap;cursor:pointer">${one?`${i+1}단계 ${n}${ok}`:`<span style="display:block;font-size:12px">${i+1}단계${ok}</span>${n}`}</button>`}).join('');if(e.was!==t){e.was=t;e.innerHTML=t}};
const PRI='style="background:var(--acc);border-color:var(--acc);color:#fff;font-size:15px;width:100%"';
const noTip=()=>{document.querySelector('.box.tipw').style.display='none'}; // 당점이 없는 단계
// 설명 칸: 모든 단계에 같은 당점 설명을 넣고, 넣은 뒤 drawTip으로 공을 그린다
const tipBox=(more='')=>`<div class="box"><h3>당점</h3><div style="display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center"><canvas width="216" height="216" id="fhTip" style="width:108px;height:108px" role="img" aria-label="수구의 2시 반 3팁 자리"></canvas><ul style="margin:0"><li>출발이 어디든 수구의 <b>2시 반 3팁</b>을 칩니다.</li><li>2시 반은 공을 시계로 볼 때 3시보다 조금 위입니다.</li><li>3팁은 가운데에서 바깥으로 셋째 원, 칠 수 있는 거의 끝입니다.</li><li>1쿠션이 0, 곧 코너일 때만 <b>1시 반 3팁</b>을 칩니다. 셋째 원은 그대로 두고, 자리만 2시 반에서 1시 반으로 올립니다. 위로 올라간 만큼 옆 회전이 줄어듭니다.</li>${more}</ul></div><p style="margin:6px 0 0">당구대를 반대 방향으로 돌릴 때는 거울처럼 9시 반 3팁, 코너는 10시 반 3팁입니다.</p></div>`;
// 당점 표시(그림만, v1.70 사용자 요청): 시침 각도 15도로 찍으면 2시 45분처럼 낮아 보여 21도로 올리고, 점은 큐팁보다 작게 가운데만 찍는다.
// 길 계산에 쓰는 당점은 TIP 그대로다. (x,y) 공 가운데, r 공 반지름, clk 시각
const TIPUP=21*Math.PI/180;
const tipDot=(g,x,y,r,clk=2.5)=>{const d=3*r*TIPVIS/R,up=clk===2.5?TIPUP:(3-clk)*Math.PI/6;g.fillStyle='#d8261d';g.strokeStyle='#fff';g.lineWidth=Math.max(1,r*.035);g.beginPath();g.arc(x+d*Math.cos(up),y-d*Math.sin(up),Math.max(2.8,r*.13),0,7);g.fill();g.stroke()};
const plainDot=(g,x,y,r,n)=>{g.fillStyle='#d8261d';g.strokeStyle='#fff';g.lineWidth=Math.max(1,r*.035);g.beginPath();g.arc(x,y-n*r*TIPVIS/R,Math.max(2.8,r*.13),0,7);g.fill();g.stroke()}; // 12시 n팁(무회전)
const drawTip=()=>{const c=el('fhTip');if(c){drawTipBall(c,COL.w);tipDot(c.getContext('2d'),c.width/2,c.height/2,c.width*.42)}};
// h = draw(g,h)에서 받은 것
const ball0=drawBall; // 그리는 동안 바뀌는 window.drawBall 대신 원래 것(단추가 피할 공으로 적히지 않게)
function paint(g,h){const{X,Y,fr}=h,obs=[],fs=Math.max(12,Math.min(17,fr*.62));g.textAlign='center';g.textBaseline='middle';
 // 그린 것의 자리를 적어 둔다: 글자 칸은 네모(화면 방향으로 돌아간 것까지), 길은 촘촘한 점
 const note=(x,y,w,hh)=>{if(geo.rot)[w,hh]=[hh,w];for(const a of[-.5,0,.5])for(const b of[-.5,0,.5])obs.push([x+w*a,y+hh*b])};
 const trail=P=>{for(let i=1;i<P.length;i++){const x0=X(P[i-1].x),y0=Y(P[i-1].y),dx=X(P[i].x)-x0,dy=Y(P[i].y)-y0,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/8));for(let j=0;j<=n;j++)obs.push([x0+dx*j/n,y0+dy*j/n])}};
 // 글자는 선과 공을 다 그린 뒤 맨 위에 그린다(v2.20, 12-30 사용자: 글자가 겹치는 부분이 많음). tipBall이 시작할 때 한꺼번에 나온다
 const BALL='b',TOP='t',late=[],loose=[],say1=[],pen=(f,b)=>{late.push([f,b])}; // b: [x,y,w,h,늘 보이는 숫자판이면 1]. 숫자판의 작은 숫자는 나중에 그리는 숫자와 겹치면 뺀다
 // 당구대 안의 이름표: 먼저 정한 자리에 선·공·숫자가 있으면 가장 가까운 빈 자리로 옮긴다
 const read1=()=>{const e=el('u2s');return!!e&&!e.hidden}; // 설명 창이 열려 있으면 이름표와 당점 그림은 뺀다(반투명 창의 글자와 겹치고, 같은 값이 설명에 있다)
 const float=(x,y,t,bg,fg)=>{if(!read1())loose.push([x,y,t,bg,fg])};
 const flush=o=>{for(const P of o.soon||[])if(P)trail(P.map(p=>Array.isArray(p)?{x:p[0],y:p[1]}:p));for(const b of o.balls||[])if(b)for(let i=0;i<3;i++)note(X(b.x),Y(b.y),R*h.k*2+6,R*h.k*2+6);
  for(const[x0,y0,t,bg,fg]of loose.splice(0)){g.font=`800 ${fs}px "Noto Sans KR",sans-serif`;const w=g.measureText(t).width+fs*.6,hh=fs*1.35,[a,b]=geo.rot?[hh/2,w/2]:[w/2,hh/2],cl=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));let best=null;
   for(let r=0;r<=9;r++)for(let i=0;i<(r?12:1);i++){const x=cl(x0+Math.cos(i*Math.PI/6)*r*fs*.8,X(0)+a+fs*.5,X(W)-a-fs*.5),y=cl(y0+Math.sin(i*Math.PI/6)*r*fs*.8,Y(0)+b+fs*.5,Y(H)-b-fs*.5);let n=0;for(const[u,v]of obs)if(Math.abs(u-x)<a+3&&Math.abs(v-y)<b+3)n++;const c=n*fs*.8+Math.hypot(x-x0,y-y0);if(!best||c<best.c)best={c,x,y}}
   const{x,y}=best;note(x,y,w,hh);for(let i=0;i<=6;i++)say1.push({x:x+a*(i/3-1),y});pen(()=>{g.save();g.translate(x,y);turn(g);g.font=`800 ${fs}px "Noto Sans KR",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=bg;g.beginPath();g.roundRect?g.roundRect(-w/2,-hh/2,w,hh,hh*.4):g.rect(-w/2,-hh/2,w,hh);g.fill();g.fillStyle=fg;g.fillText(t,0,fs*.04);g.restore()})}
  const Q=late.splice(0),rank=b=>b===BALL?1:b===TOP?3:b&&b[4]?0:2,/* 숫자판, 적구, 이름표와 고른 숫자, 수구 순서로 쌓는다 */hit=(a,b)=>{const s=geo.rot?[3,2]:[2,3];return Math.abs(a[0]-b[0])<(a[s[0]]+b[s[0]])/2-1&&Math.abs(a[1]-b[1])<(a[s[1]]+b[s[1]])/2-1};Q.map((q,i)=>[q,i]).sort(([a],[b])=>rank(a[1])-rank(b[1])).forEach(([[f,b],i])=>{if(!(b&&b[4]&&Q.some(([,c],j)=>c&&c!==BALL&&c!==TOP&&(j>i||!c[4])&&hit(b,c))))f()})};
 // 당점을 찍은 수구 그림. 공·길·숫자에서 떨어진 빈 자리에 놓고, 같은 장면(key)에서는 움직이지 않는다.
 // o: clk 당점의 시각(없으면 점을 찍지 않음), dot [좌우, 상하] 팁 수, text 설명, balls 공들(당구대 좌표), soon 곧 그려질 길들. 돌려주는 값은 떠 있는 단추가 피할 점들
 const tipBall=(sys,key,o,z=1)=>{if(!o.done){flush(o);if(read1())return[];o={...o,done:1}}const r=z*Math.max(19,Math.min(38,(Y(H)-Y(0))*.105)),f=Math.max(z<1?10.5:12,Math.min(16,r*.52)),t=o.text||tipName(o.clk);g.font=`800 ${f}px "Noto Sans KR",sans-serif`;
  const w0=Math.max(2*r,g.measureText(t).width+f*.9)+4,h0=2*r+f*1.6+6,[w,hh]=geo.rot?[h0,w0]:[w0,h0],k2=[key,say1.length,pose(),!!g.stand,Math.round(h.w)].join();
  let at=sys.tipAt;if(z===1&&at&&at.z<1&&(at.key===k2||h.anim))return tipBall(sys,key,o,at.z);if(!at||at.key!==k2&&!h.anim){
   const m=6,x0=X(0)+m+w/2,x1=X(W)-m-w/2,y0=Y(0)+m+hh/2,y1=Y(H)-m-hh/2,ps=[pose(),!!g.stand,Math.round(h.w),z].join();let best=null;
   const room=(x,y)=>{let c=99;for(const[a,b]of obs){const d=Math.hypot(Math.max(Math.abs(a-x)-w/2,0),Math.max(Math.abs(b-y)-hh/2,0));if(d<c){c=d;if(c===0)break}}return c};
   if(at&&at.pose===ps){const c=room(at.x,at.y);if(c>=9)best={v:0,x:at.x,y:at.y,c}} // 끌 때 옮겨 다니지 않게, 지금 자리가 비어 있으면 그대로
   if(!best)
   for(let x=x0;x<=x1;x+=7)for(let y=y0;y<=y1;y+=7){const c=room(x,y);
    // 9px 넘게 떨어지면 충분하다. 그다음은 당구대 가운데에 가까운 쪽(구석은 떠 있는 단추 자리)
    const v=Math.min(c,9)*1e4-Math.hypot(x-X(W/2),y-Y(H/2));if(!best||v>best.v)best={v,x,y,c}}
   if(best.c<4&&z>.75)return tipBall(sys,key,o,z-.14); // 길이 촘촘하면 조금 작게 해서 빈 자리를 찾는다
   at=sys.tipAt={...best,key:k2,z,pose:ps}}
  const{x,y}=at;g.save();g.translate(x,y);turn(g);g.translate(0,-h0/2+r+2);
  ball0(g,0,0,r,COL.w,{up:true});const u=r*TIPVIS/R;g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=1;for(const i of[1,2,3]){g.beginPath();g.arc(0,0,u*i,0,7);g.stroke()}g.beginPath();g.moveTo(-r,0);g.lineTo(r,0);g.moveTo(0,-r);g.lineTo(0,r);g.stroke();
  if(o.dot)plainDot(g,o.dot[0]*r*TIPVIS/R,0,r,o.dot[1]);else if(o.up)plainDot(g,0,0,r,o.up);else if(o.clk)tipDot(g,0,0,r,o.clk);
  g.font=`800 ${f}px "Noto Sans KR",sans-serif`;const tw=g.measureText(t).width+f*.9;g.fillStyle='rgba(12,16,24,.8)';g.beginPath();g.roundRect?g.roundRect(-tw/2,r+4,tw,f*1.5,f*.45):g.rect(-tw/2,r+4,tw,f*1.5);g.fill();g.fillStyle='#fff';g.fillText(t,0,r+4+f*.78);g.restore();
  const A=[];for(let a=-w/2;a<=w/2+1;a+=w/3)for(let b=-hh/2;b<=hh/2+1;b+=hh/3)A.push({x:x+a,y:y+b});return[...A,...say1]};
 // 틀에서 읽는 숫자는 틀 위에, 날에서 읽는 숫자는 쿠션 날 안쪽에
 // (out: 날에서 읽는 숫자도 공을 가리지 않게 틀 위에)
 const spot=(q,ext)=>{const c=G[q.g],a=c.at(q.p);if(q.g==='l'&&q.p===0)q={...q,out:true}; /* 코너로 들어오는 길의 끝을 가리지 않게 틀 위에 */
  const fo=Math.min(fr*.5,fr-ext-2),o=c.frame||q.out?-fo:Math.max(ext+6,3*ext+6-fr);let x=X(a.x),y=Y(a.y);
  if(c.edge==='b')y-=o;else if(c.edge==='t')y+=o;else x+=o;
  if(q.p===0&&c.edge==='b'&&c.frame)x-=fr*.5;if(q.p===0&&!c.frame&&!q.out){if(c.edge==='b')x-=fs*.8;else y+=fs*.9}return{x,y}};
 const pill=(q,t,bg,fg,big)=>{const f=big?fs*1.2:fs;g.font=`800 ${f}px "Noto Sans KR",sans-serif`;const w=Math.max(f*1.5,g.measureText(t).width+f*.6),hh=f*1.35,s=spot(q,(G[q.g].edge==='l')!==!!geo.rot?w/2:hh/2);note(s.x,s.y,w,hh);
  pen(()=>{g.save();g.translate(s.x,s.y);turn(g);g.font=`800 ${f}px "Noto Sans KR",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=bg;g.beginPath();g.roundRect?g.roundRect(-w/2,-hh/2,w,hh,hh*.4):g.rect(-w/2,-hh/2,w,hh);g.fill();g.fillStyle=fg;g.fillText(t,0,f*.04);g.restore()},[s.x,s.y,w,hh,/^rgba\(12/.test(bg)?1:0])};
 const nose=q=>{const c=G[q.g];if(c.frame)return;const a=c.at(q.p);g.strokeStyle=c.col;g.lineWidth=2.5;g.beginPath();if(c.edge==='l'){g.moveTo(X(a.x)-2,Y(a.y));g.lineTo(X(a.x)+fs*.45,Y(a.y))}else{g.moveTo(X(a.x),Y(a.y)-fs*.45);g.lineTo(X(a.x),Y(a.y)+2)}g.stroke()};
 const board=(gs,skip)=>{for(const n of gs)for(const p of[0,...G[n].ps])nose({g:n,p}); // 날 표시를 먼저 그려 틀 숫자를 가리지 않게
  for(const n of gs)for(const p of[0,...G[n].ps])if(G[n].num(p)!==skip&&!(n==='ss'&&p===0&&gs.includes('sl')))pill({g:n,p},String(G[n].num(p)),'rgba(12,16,24,.86)',G[n].col)};
 const line=(P,col,w,dash)=>{trail(P);g.save();g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round';if(dash)g.setLineDash(dash);g.beginPath();P.forEach((a,i)=>i?g.lineTo(X(a.x),Y(a.y)):g.moveTo(X(a.x),Y(a.y)));g.stroke();g.restore()};
 // 출발수를 읽는 쪽: 왼쪽 아래 코너(50)에서 장쿠션과 단쿠션으로 이어지는 노란 띠, 선이 시작되는 자리에는 「출발」과 진행 방향
 const startBand=mark=>{const o=h.fr*.5,x0=X(0)-o,y0=Y(H)+o;g.save();g.strokeStyle='rgba(255,216,77,.62)';g.lineWidth=h.fr*.5;g.lineCap='round';g.lineJoin='round';
  g.beginPath();g.moveTo(x0,Y(H-3*D));g.lineTo(x0,y0);g.lineTo(X(7*D),y0);g.stroke();g.restore();if(mark)pill({g:'sl',p:0},'50','rgba(12,16,24,.86)',G.sl.col)};
 const startTag=(r,ball,more=[])=>{const x0=X(r.q.x),y0=Y(r.q.y),x1=X(r.a.x),y1=Y(r.a.y),L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L,s=fs*.75;
  const bd=Math.hypot(X(ball.x)-x0,Y(ball.y)-y0),m=bd>h.fr+fs*5?(bd+h.fr)*.55:bd+fs*2.4,ax=x0+ux*m,ay=y0+uy*m; // 화살촉은 공과 겹치지 않게
  g.fillStyle=G.sl.col;g.beginPath();g.moveTo(ax+ux*s,ay+uy*s);g.lineTo(ax-ux*s-uy*s*.8,ay-uy*s+ux*s*.8);g.lineTo(ax-ux*s+uy*s*.8,ay-uy*s-ux*s*.8);g.fill();
  // 글자는 선의 오른쪽(1쿠션을 볼 때)에 붙인다
  const at=(e,o)=>[Math.max(x0+ux*e-uy*o,X(0)+fs*(geo.rot?.9:2.4)),Math.min(y0+uy*e+ux*o,Y(H)-fs*(geo.rot?1.7:.9))],e=h.fr+fs*2.2,all=[ball,...more];
  const room=([x,y])=>Math.min(...all.map(b=>Math.hypot(Math.max(0,Math.abs(x-X(b.x))-(geo.rot?.8:1.3)*fs),Math.max(0,Math.abs(y-Y(b.y))-(geo.rot?1.3:.8)*fs))));
  const c=[at(e,fs*2.3),at(e,-fs*2.3),at(e+fs*2.5,fs*2.3),at(e+fs*2.5,-fs*2.3),at(e+fs*5,fs*2.3)],l=c.find(p=>room(p)>fs*.9)||c.reduce((a,b)=>room(b)>room(a)?b:a);const[lx,ly]=l; // 공을 가리면 선의 반대쪽
  float(lx,ly,'출발',G.sl.col,'#15171a')};
 // 끌어 옮길 수 있는 자리 표시: 쿠션 날 바로 안쪽의 세모
 const grip=(q,col)=>{const c=G[q.g],a=c.at(q.p),x=X(a.x),y=Y(a.y),[dx,dy]=c.edge==='t'?[0,1]:c.edge==='b'?[0,-1]:[1,0],e=Math.max(1,((c.edge==='l')!==!!geo.rot?fs*1.15:fs*.85)-fr*.5+2)/* 숫자 칸을 덮지 않게 */;g.fillStyle=col||c.col;g.beginPath();g.moveTo(x+dx*e,y+dy*e);g.lineTo(x+dx*(e+14)-dy*8,y+dy*(e+14)-dx*8);g.lineTo(x+dx*(e+14)+dy*8,y+dy*(e+14)+dx*8);g.fill()};
 return{fs,note,pen,late:(f,low)=>pen(f,low?BALL:TOP),float,flush,grip,pill,nose,board,line,startBand,startTag,tipBall}}
// ----- 설명 맨 위의 「이 배치의 계산 과정」 (v2.19, 12-30 사용자 요청: 시스템마다 설명이 달라 두께·당점·1쿠션을 구하는 과정을 같은 형식으로) -----
// z: {read, calc, thick, tip, first, land, check}. 값마다 [굵은 결과, 왜 그런지]. 차례와 이름은 모든 화면이 같다. null이면 아직 풀지 않은 문제, false면 감춘다
const STEP=[['read','읽기'],['calc','계산'],['thick','두께'],['tip','당점'],['first','1쿠션'],['land','도착'],['check','맞춰 보기']];
const calc=(body,z)=>{if(!body)return;let e=body.querySelector('#sysCalc');if(!e){e=document.createElement('div');e.className='box';e.id='sysCalc';body.prepend(e)}e.hidden=z===false;
 e.innerHTML=!z?'<h3>계산 과정</h3><p>답을 고르면 이 문제를 푸는 과정이 여기에 나옵니다.</p>':`<h3>${z.title||'이 배치의 계산 과정'}</h3>`+STEP.filter(([k])=>z[k]).map(([k,n])=>`<div style="display:grid;grid-template-columns:4.2em minmax(0,1fr);gap:2px 8px;padding:7px 0;border-top:1px solid var(--line,rgba(128,128,128,.35))"><span style="color:var(--mute);font-size:14px;line-height:1.5">${n}</span><div><b style="font-size:16px;line-height:1.4">${z[k][0]}</b>${z[k][1]?`<div style="font-size:14px;line-height:1.5">${z[k][1]}</div>`:''}</div></div>`).join('')};
const jo=(v,a='은',b='는')=>{const t=typeof v==='number'?String(Math.round(v*100)/100):String(v);return t+(/[013678]$/.test(t)?a:b)};// 숫자 뒤의 은/는, 이/가
const num2=v=>String(Math.round(v*100)/100),kan2=p=>{const i=Math.floor(p+.001),r=p-i;return Math.abs(p)<.02?'0칸':Math.abs(r-.5)<.02?(i?i+'칸 반':'반 칸'):num2(p)+'칸'};
// 계산식(v2.29, 12-31 사용자: 식이 암호 같고 숫자가 어디서 왔는지 안 보임): 숫자마다 이름을 붙인다. eq(결과, 첫 항, '+ 둘째 항', ...). 이름과 숫자, 부호와 다음 말은 줄이 갈리지 않는다
const nb=s=>String(s).replace(/([+−÷×=]) /g,'$1\u00a0').replace(/ (?=[\d(])/g,'\u00a0'),eq=(r,...t)=>[...t.filter(Boolean),'= '+r].map(nb).join(' ');
// 빈쿠션 화면에는 1적구가 없다
const NOTHICK=['정할 것이 없습니다','쿠션을 먼저 맞히는 길이라 두께가 없습니다. 공을 먼저 맞힐 때는, 맞고 나가는 선이 아래의 1쿠션을 향하게 되는 두께로 칩니다.'];
// 파이브 앤 하프의 자리와 당점
const atStart=s=>Math.abs(s-50)<.5?`출발 ${jo(s)} ${say('왼쪽 아래 코너')}입니다.`:s<50?`출발 ${jo(s)} ${say('아래 장쿠션')}, ${say('왼쪽 아래 코너')}(50)에서 ${kan2((50-s)/5)}입니다. 한 칸에 5씩 줍니다.`:`출발 ${jo(s)} ${say('왼쪽 단쿠션')}, ${say('왼쪽 아래 코너')}(50)에서 ${kan2(Math.round(inv.start(s).p*10)/10)}입니다. 70까지 한 칸에 10, 그 뒤는 반 칸에 10씩 늡니다.`;
const atFirst=f=>[`${num2(f)}`+(f<1?' (코너)':` = ${say('위 장쿠션')} ${kan2(inv.first(f))}`),f<1?`${say('오른쪽 위 코너')}를 겨냥합니다.`:`${say('오른쪽 위 코너')}가 0이고 한 칸에 10${f>50?', 50부터는 반 칸에 10':''}입니다. 틀의 포인트를 겨냥합니다.`];
const tip5=f=>f<1?['1시 반 3팁','1쿠션이 코너(0)라 두 쿠션을 잇달아 맞아 회전이 늘어납니다. 그만큼 2시 반에서 1시 반으로 올립니다.']:['2시 반 3팁','출발과 도착에 상관없이 하나입니다. 코너를 칠 때만 1시 반으로 올립니다.'];
// ----- 고른 선으로 쳤을 때 공이 맞는지 (v2.32, 12-31 사용자: 공의 크기가 있어 맞는 선을 틀렸다고 하지 말 것) -----
// a에서 t를 향해 곧게 가다가 쿠션에 한 번 튕긴 길. d[0] 튕기기 전, d[1] 튕긴 뒤에 빨간 공 중심과 가장 가까워지는 거리, pts = 맞는 데까지의 길
// NEAR: 공 중심끼리 이 거리 안이면 맞는 것으로 본다. 2R(61.5mm)에 2할(12mm)을 더했다: 세기를 한 단계만 바꿔도 엔진의 도착이 20~50mm 움직여, 그 안의 차이는 맞고 안 맞고를 가를 수 없다
const NEAR=2*R*1.2;
const ray=(a,t,o)=>{let p=a,x=t[0]-a[0],y=t[1]-a[1];const pts=[a],d=[];for(let n=0;n<2;n++){const l=Math.hypot(x,y)||1;x/=l;y/=l;const tx=x>0?(W-R-p[0])/x:x<0?(R-p[0])/x:1e9,ty=y>0?(H-R-p[1])/y:y<0?(R-p[1])/y:1e9,L=Math.max(0,Math.min(tx,ty)),u=Math.max(0,Math.min(L,(o[0]-p[0])*x+(o[1]-p[1])*y)),m=Math.hypot(p[0]+x*u-o[0],p[1]+y*u-o[1]);d.push(m);
  if(m<NEAR&&d.length===pts.length){const k=Math.max(0,u-Math.sqrt(Math.max(0,4*R*R-m*m)));pts.push([p[0]+x*k,p[1]+y*k]);pts.hit=true;break}p=[p[0]+x*L,p[1]+y*L];pts.push(p);if(tx<ty)x=-x;else y=-y}return{d,pts}};
// nearly: 맞았지만 가장 정확한 선은 아닐 때의 말. 굵은 글자만 보이는 좁은 화면에서도 뜻이 통하게 한다
// hit가 아니면 공 크기보다 더 벗어났지만 연습의 허용 폭 안인 것이다
const nearly=(t,hit=true)=>`<b class="c-gold">${hit?'맞았습니다. 더':'거의 맞았습니다. 더'} 정확한 선은 ${t}</b>${hit?'공의 크기가 있어 이만큼 차이가 나도 맞습니다.':'공이 스칠 듯 지나가는 차이라 맞힌 것으로 셉니다.'} `;
// ----- 기본·심화 10문제 (v2.24, 12-30 사용자: 문제 수가 적다는 의견, 다시 풀면 새 문제가 나오는 줄 몰랐음) -----
// d.cnt = 푼 문제 수(v2.24의 5½ 기록은 d.n. 다른 화면의 d.n은 기울기 같은 배치 값이라 쓰지 않는다. 없던 때의 기록은 푼 횟수 × 10), 심화 기록은 d.adv = {tries, best, passed}
const APASS=7,ro=n=>/[036]$/.test(String(n))?'으로':'로';
const count=d=>d.cnt!=null?d.cnt:d.n!=null&&STEPS.some(([i])=>st.sd[i]===d)?d.n:(d.tries||0)*10,solved=d=>{d.cnt=count(d)+1},total=()=>STEPS.reduce((n,[id])=>n+count(st.sd[id]||{}),0);
const finish=(d,z,pass)=>{const o=z.adv?d.adv=d.adv||{}:d;o.tries=(o.tries||0)+1;o.best=Math.max(o.best||0,z.ok);if(z.ok>=(z.adv?APASS:pass))o.passed=true};
const pos=(z,n)=>`<span style="white-space:nowrap">${z.adv?'심화 ':''}${z.i+1}/${n}</span>`;
const starts=(w='문제')=>`<button class="sbtn" data-go="quiz" ${PRI}>기본 10${w}</button><button class="sbtn" data-go="adv">심화 10${w}</button>`;
// 끝 화면: 결과 한 줄과 단추. learn = 보기 화면 이름, next = [data-go, 다음 단계 이름]
const endText=(z,d,step,n,pass,w='문제')=>{const p=z.adv?APASS:pass,ok=z.ok>=p;return`<b class="big ${ok?'c-gold':''}">${n}${w} 중 ${z.ok}개 <i style="font-style:normal;font-size:14px">(지금까지 ${count(d)}${w})</i></b>${ok?`${step?`${step}단계${z.adv?' 심화':''}를 `:z.adv?'심화를 ':''}통과했습니다.`:`${p}개부터 통과입니다.`}`};
const endBtns=(z,learn,pass,next,w='문제',adv=true)=>{const go=!z.adv&&next&&z.ok>=pass,wide=go?'':'style="grid-column:1/-1"';return`<div class="g2"><button class="sbtn" data-go="learn">${learn}</button><button class="sbtn" data-go="${z.adv?'adv':'quiz'}" ${go?'':PRI}>새 ${w} 10개 더</button>${adv?`<button class="sbtn" data-go="${z.adv?'quiz':'adv'}" ${wide}>${z.adv?'기본':'심화'} 10${w}</button>`:''}${go?`<button class="sbtn" data-go="${next[0]}" ${PRI}>${next[1]}</button>`:''}</div>`};
// one: 단계가 없는 화면. hard: 심화가 있는지
const rec=(d,n,pass,w='문제',adv='',one=false,hard=true)=>{const a=d.adv||{},c=(o,t)=>`<div><b>${o.tries?`${o.best}/${n}`:'–'}</b><span>${t} 최고${o.passed?' · 통과':''}</span></div>`;return`<div class="stat"><div><b>${count(d)}</b><span>푼 ${w}</span></div>${c(d,'기본')}${hard?c(a,'심화'):''}</div><p style="margin-top:6px">풀 때마다 새 ${w}를 냅니다. ${hard?`기본은 ${pass}개, 심화는 ${APASS}개부터 통과이고, 심화는 언제든 먼저 풀어도 됩니다.`:`${pass}개부터 통과입니다.`}${adv?' '+adv:''}${!one&&total()?` 파이브 앤 하프 전체에서 지금까지 ${total()}문제를 풀었습니다.`:''}</p>`};
return{ray,nearly,nb,eq,APASS,ro,solved,total,finish,pos,starts,endText,endBtns,rec,calc,jo,num2,kan2,NOTHICK,atStart,atFirst,tip5,pose,turn,tipDot,plainDot,firstNum,startNum,onFirst,onStart,aimFrom,grab,G,say,inv,go,BOX,nav,PRI,noTip,paint,el,aimPt,startPt,read,side,ballOn,TIP,tipName,clockName,sysPath,tipBox,drawTip}})();
