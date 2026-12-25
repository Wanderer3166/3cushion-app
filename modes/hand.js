// ===== 자유 해법에서 직접 치기 (v1.85, 12-24 사용자 요청: 공을 놓고 두께·당점·세기를 골라 쳐 보기) =====
// 새 화면(ui2.js)에서만 쓴다. 고른 해법이 없으면 내 샷(st.hand), 해법을 고르면 그 값에서 시작해 바꿔 볼 수 있다.
// 치고 나면 공은 놓았던 자리로 돌아오고 지나간 길만 남는다(같은 배치를 다시 쳐 보기 위해).
window.HAND=(()=>{
let run=null,trail=null,src=null;
const K=GAME.k; // 세기·샷·두께 이름은 실전 게임과 같은 값
// ob·cut: 적구와 두께(cut<0 = 적구 왼쪽, 0 = 정면, ±1 = 스침), ang: 공을 먼저 맞히지 않는 겨냥(빈쿠션)일 때만, v: 해법에서 가져온 정확한 속도
const S=()=>{const h=st.hand||(st.hand={ob:'r',cut:-.5,ang:null,sd:1.41,vn:1.41,pw:5,preview:false});if(h.ob===st.cue)h.ob=st.cue==='w'?'y':'w';return h};
const obs=()=>['w','y','r'].filter(k=>k!==st.cue);
function ghost(a){const c=st.balls[st.cue],dx=Math.cos(a),dy=Math.sin(a);let best=null;
 for(const k of obs()){const o=st.balls[k],ox=o.x-c.x,oy=o.y-c.y,t=ox*dx+oy*dy,pd=ox*dy-oy*dx;if(t<=0||Math.abs(pd)>=2*R)continue;
  const u=t-Math.sqrt(4*R*R-pd*pd);if(!best||u<best.u)best={u,k,x:c.x+dx*u,y:c.y+dy*u,cut:pd/(2*R)}}return best}
const angOf=(ob,cut)=>{const c=st.balls[st.cue],o=st.balls[ob],dx=o.x-c.x,dy=o.y-c.y;return Math.atan2(dy,dx)+Math.asin(Math.max(-1,Math.min(1,cut*2*R/Math.hypot(dx,dy))))};
const ang=()=>{const h=S();return h.ang!=null?h.ang:angOf(h.ob,h.cut)};
function setAng(a){const h=S(),g=ghost(a);if(g){h.ang=null;h.ob=g.k;h.cut=g.cut}else h.ang=a}
// 고른 해법이 있으면 그 샷의 값을 그대로 가져온다
function load(){const k=sols[sel];if(!k||src===k)return;src=k;const h=S();setAng(k.ang);h.sd=k.sd;h.vn=VN(k.vt);h.v=SPEEDS[k.sp];h.pw=Math.max(1,Math.min(10,Math.round(1+9*Math.log(h.v/1600)/Math.log(6))))}
// 값을 바꾸면 해법 대신 내 샷이 된다(찾아 둔 해법 목록은 남는다)
function edit(f){if(busy)return;load();stopAnim();f(S());HAND.clear();if(sel>=0){sel=-1;show()}else render();save();U2.up()}
const n16=()=>Math.max(-15,Math.min(15,Math.round(S().cut*16)));
const clock=()=>{const h=S(),t=Math.min(3,Math.round(Math.hypot(h.sd,h.vn)*2)/2);return{t,c:t?((Math.round(Math.atan2(h.sd,h.vn)*12/Math.PI)/2)%12+12)%12:h.clk||0}};
const setClock=(h,c,t)=>{h.clk=c;const a=c*Math.PI/6;h.sd=Math.round(t*Math.sin(a)*100)/100;h.vn=Math.round(t*Math.cos(a)*100)/100};
const thTxt=()=>{const n=16-Math.abs(n16());return n===16?'정면':`${n16()<0?'왼쪽':'오른쪽'} ${K.thName(n)}`};
function stop(){if(run){cancelAnimationFrame(run.raf);clearTimeout(run.tm);run=null}}
function shoot(){if(busy||run)return;load();stopAnim();src=null;if(sel>=0){sel=-1;show()}
 const h=S(),r=full(st.balls,st.cue,ang(),h.v||K.pwV(h.pw),h.sd,3-h.vn,st.A),fr=r.frames,ids=r.ids,evs=r.ev||[],tr={w:[],y:[],r:[]};trail=tr;GAME.snd('q',(h.pw-1)/9);
 const add=f=>ids.forEach((k,i)=>tr[k].push(f[i])),nm=i=>NM[ids[i]];
 const end=()=>{U2.toast(r.ok?`<b>득점!</b> ${nm(r.first)} → ${r.cush2}쿠션 → ${nm(r.first===1?2:1)}`:r.first<0?'<b>실패</b> 공을 못 맞힘':r.second?`<b>실패</b> ${r.cush2}쿠션 만에 두 번째 공`:`<b>실패</b> ${nm(r.first)}만 맞힘 · 쿠션 ${r.cush}번`)};
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){fr.forEach(add);end();render();U2.up();return}
 let n=0,ei=0,t0=null;const go=t=>{if(t0===null)t0=t;const to=Math.min(fr.length,Math.floor((t-t0)/16.5*1.2)+1);for(;n<to;n++)add(fr[n]);for(;ei<evs.length&&evs[ei].f<=n;ei++)GAME.snd(evs[ei].k,evs[ei].v);
  run.f=fr[n-1];render();if(n<fr.length){run.raf=requestAnimationFrame(go);return}end();run.tm=setTimeout(()=>{run=null;render();U2.up()},1400)};
 run={f:fr[0],ids};run.raf=requestAnimationFrame(go);U2.up()}
function draw(){const h=S(),c=st.balls[st.cue],k=geo.k,line=(p,col,w,dash)=>{if(p.length<2)return;ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineJoin='round';ctx.setLineDash(dash||[]);ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y)));ctx.stroke();ctx.setLineDash([])};
 if(trail){if(showLine)for(const[id,col]of[['y','rgba(246,194,27,.8)'],['r','rgba(216,38,29,.85)'],['w','rgba(255,255,255,.9)']])line(trail[id],col,id===st.cue?2:1.6)}
 else{const a=ang(),g=ghost(a),dx=Math.cos(a),dy=Math.sin(a);
  if(h.preview){const f=fast(c,a,h.v||K.pwV(h.pw),h.sd,3-h.vn,obsNow(),st.A,true,true);if(f&&f.path)line(f.path,'rgba(95,216,238,.75)',1.4,[6,4])}
  const L=g?g.u:Math.min(...[[dx,c.x,W],[dy,c.y,H]].map(([d,p,m])=>d>1e-9?(m-R-p)/d:d<-1e-9?(R-p)/d:1e9));line([[c.x,c.y],[c.x+dx*L,c.y+dy*L]],'rgba(255,255,255,.85)',1.3);
  if(g){ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(X(g.x),Y(g.y),R*k,0,7);ctx.stroke();ctx.setLineDash([])}}
 for(const id of['y','r','w']){const i=run?run.ids.indexOf(id):-1,b=run?{x:run.f[i][0],y:run.f[i][1]}:st.balls[id];if(id===st.cue){ctx.strokeStyle='rgba(255,106,92,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(X(b.x),Y(b.y),R*k+4,0,7);ctx.stroke()}drawBall(ctx,X(b.x),Y(b.y),R*k,COL[id])}}
function paintTh(c){load();const g=c.getContext('2d'),d=window.devicePixelRatio||1,w=c.width,hh=c.height,r=Math.min(hh*.42,w/4.2),x=w/2,y=hh/2,h=S();g.clearRect(0,0,w,hh);
 if(h.ang!=null){drawBall(g,x,y,r,'#888888',{alpha:.35,shadow:false});return}
 const o=h.cut*r;drawBall(g,x-o,y,r,COL[h.ob],{shadow:false});drawBall(g,x+o,y,r,COL[st.cue],{alpha:.6,shadow:false});g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=1.5*d;g.setLineDash([4*d,3*d]);g.beginPath();g.arc(x+o,y,r,0,7);g.stroke();g.setLineDash([])}
// 치는 시선(modes/view.js)이 쓰는 지금 장면. 고른 해법이 있으면 그 샷과 경로
function scene(){if(run||!st.balls[st.cue])return null;const h=S(),k=sols[sel],c=st.balls[st.cue],a=k?k.ang:ang(),g=ghost(a),dx=Math.cos(a),dy=Math.sin(a),L=g?g.u:Math.min(...[[dx,c.x,W],[dy,c.y,H]].map(([d,p,m])=>d>1e-9?(m-R-p)/d:d<-1e-9?(R-p)/d:1e9));
 const f=k?showLine&&k.f:h.preview&&!trail&&fast(c,a,h.v||K.pwV(h.pw),h.sd,3-h.vn,obsNow(),st.A,true,true);return{balls:st.balls,cue:st.cue,a,gh:g,L,path:f&&f.path||null,dash:!k,trail:k?null:trail}}
return{draw,scene,aimTo(a){edit(()=>setAng(a))},pickBall(k){if(k===st.cue)U2.tapCue();else HAND.target(k)},clearTrail(){trail=null},shoot,stop,paintTh,on:()=>!!(window.U2&&U2.live)&&sel<0&&!busy,get busy(){return!!run},
 clear(){trail=null;src=null;const t=$('u2t');if(t)t.hidden=true},points(){load();const g=ghost(ang());return[st.balls[st.cue],g?st.balls[g.k]:st.balls[st.cue]]},get preview(){return S().preview},setPreview(v){edit(h=>h.preview=v)},
 paintTp(c){load();drawTipBall(c,COL[st.cue],S().sd,S().vn)},
 thAt(e){const w=e.currentTarget.offsetWidth,r=Math.min(e.currentTarget.offsetHeight*.42,w/4.2);edit(h=>{h.ang=null;h.cut=Math.max(-15,Math.min(15,Math.round((e.offsetX-w/2)/r*16)))/16})},
 th16(d){edit(h=>{if(h.ang!=null)setAng(h.ang+d*Math.PI/360);else h.cut=Math.max(-15,Math.min(15,n16()+d))/16})}, // 빈쿠션이면 반 도씩 돌린다
 fine(d){edit(()=>setAng(ang()+d*Math.PI/180))},
 tipStep(dc,dt){edit(h=>{const{c,t}=clock();setClock(h,((c+dc)%12+12)%12,dc&&!t?1:Math.max(0,Math.min(3,t+dt)))})},
 tipAt(e){const w=e.currentTarget.offsetWidth,u=w*.42*TIPVIS/R,x=(e.offsetX-w/2)/u,y=-(e.offsetY-w/2)/u;edit(h=>setClock(h,((Math.round(Math.atan2(x,y)*12/Math.PI)/2)%12+12)%12,Math.min(3,Math.round(Math.hypot(x,y)*2)/2)))},
 setPw(v){edit(h=>{h.pw=v;h.v=null})},
 target(id){edit(h=>{h.ob=id;if(h.ang!=null){h.ang=null;h.cut=-.5}})},
 aimAt(p){const c=st.balls[st.cue];if(Math.hypot(p.x-c.x,p.y-c.y)>R)edit(()=>setAng(Math.atan2(p.y-c.y,p.x-c.x)))},
 info(){load();const h=S(),bank=h.ang!=null,{c,t}=clock(),L=thTxt(),df=bank?0:Math.round((angOf(h.ob,h.cut)-angOf(h.ob,n16()/16))*1800/Math.PI)/10;
  return{th:bank?'빈쿠션':L,thL:bank?'빈쿠션':L+(Math.abs(df)>=.1?` ${df>0?'+':''}${df}°`:''),tip:t?`${Math.floor(c)||12}시${c%1?' 반':''} ${t}팁`:'정중앙',pw:h.pw,busy:!!run}}}})();
