// ===== 파이브 앤 하프 배우기: 단계들이 함께 쓰는 자리·그리기 도구 =====
const FHU=(()=>{
const el=i=>document.getElementById(i);
// 좁은 화면에서는 당구대가 세로로 돌아가므로(왼쪽이 위로) 방향 말도 보이는 대로 바꾼다
const DIR={'왼쪽 아래 코너':'왼쪽 위 코너','오른쪽 위 코너':'오른쪽 아래 코너','오른쪽 아래 코너':'왼쪽 아래 코너','아래 장쿠션':'왼쪽 장쿠션','위 장쿠션':'오른쪽 장쿠션','왼쪽 단쿠션':'위 단쿠션','왼쪽':'위쪽','오른쪽':'아래쪽'};
const say=t=>geo.rot?DIR[t]:t;
// 숫자가 있는 네 줄. at(p) = 당구대 좌표(쿠션 날 위), edge = 어느 쿠션, frame = 프레임 포인트에서 읽는지
const G={
 sl:{name:'출발수',set:'s',where:'아래 장쿠션',from:'왼쪽 아래 코너',base:50,col:'#ffd84d',edge:'b',frame:true,num:FHR.startLong,ps:[1,2,3,4,5,6,7],at:p=>({x:p*D,y:H}),
  tip:'코너가 50이고, 코너에서 한 포인트 멀어질 때마다 5씩 줄어듭니다.'},
 ss:{name:'출발수',set:'s',where:'왼쪽 단쿠션',from:'왼쪽 아래 코너',base:50,col:'#ffd84d',edge:'l',frame:true,num:FHR.startShort,ps:[1,2,2.5,3],at:p=>({x:0,y:H-p*D}),
  tip:'60과 70은 한 포인트마다, 80부터는 반 포인트마다 10씩 늘어납니다.'},
 f:{name:'1쿠션수',set:'f',where:'위 장쿠션',from:'오른쪽 위 코너',base:0,col:'#ff9d94',edge:'t',frame:true,num:FHR.first,ps:[1,2,3,4,5,5.5,6],at:p=>({x:W-p*D,y:0}),
  tip:'50까지는 한 포인트마다, 그 뒤로는 반 포인트마다 10씩 늘어납니다.'},
 t:{name:'3쿠션수',set:'t',where:'아래 장쿠션',from:'오른쪽 아래 코너',base:0,col:'#8be9ff',edge:'b',frame:false,num:FHR.third,ps:[1,2,3,4,4.5,5],at:p=>({x:W-p*D,y:H}),
  tip:'40까지는 한 포인트마다, 그 뒤로는 반 포인트마다 10씩 늘어납니다.'}};
// 숫자 → 칸 수 (FHR의 반대 방향)
const inv={first:f=>f<=50?f/10:5+(f-50)/20,third:t=>t<=40?t/10:4+(t-40)/20,start:s=>s<=50?{g:'sl',p:(50-s)/5}:{g:'ss',p:s<=70?(s-50)/10:2+(s-70)/20}};
const STEPS=[['fh-learn','숫자 자리 익히기'],['fh-line','빼기와 선 찾기'],[null,'당점으로 날 맞추기'],[null,'4쿠션 라인과 보정'],[null,'실전 배치']];
const go=id=>{const s=el('sysSel');s.value=id;s.dispatchEvent(new Event('change'))};
const steps=now=>`<div class="box"><h3>배우는 순서</h3><ol>${STEPS.map(([id,t])=>`<li>${id===now?`<b>${t}</b>`:id?`<button class="sbtn" style="min-height:34px;padding:2px 10px" onclick="FHU.go('${id}')">${t}</button>`:`${t} (준비 중)`}${id&&(st.sd[id]||{}).passed?' ✓':''}</li>`).join('')}</ol></div>`;
const PRI='style="background:var(--acc);border-color:var(--acc);color:#fff;font-size:15px;width:100%"';
const noTip=()=>{document.querySelector('.box.tipw').style.display='none'}; // 당점이 없는 단계
// h = draw(g,h)에서 받은 것
function paint(g,h){const{X,Y,fr}=h,fs=Math.max(12,Math.min(17,fr*.62));g.textAlign='center';g.textBaseline='middle';
 // 틀에서 읽는 숫자는 틀 위에, 날에서 읽는 숫자는 쿠션 날 안쪽에
 const spot=(q,ext)=>{const c=G[q.g],a=c.at(q.p),fo=Math.min(fr*.5,fr-ext-2),o=c.frame?-fo:Math.max(ext+6,3*ext+6-fr);let x=X(a.x),y=Y(a.y);
  if(c.edge==='b')y-=o;else if(c.edge==='t')y+=o;else x+=o;
  if(q.p===0&&c.edge==='b'&&c.frame)x-=fr*.5;if(q.p===0&&!c.frame)x-=fs*.8;return{x,y}};
 const pill=(q,t,bg,fg,big)=>{const f=big?fs*1.2:fs;g.font=`800 ${f}px "Noto Sans KR",sans-serif`;const w=Math.max(f*1.5,g.measureText(t).width+f*.6),hh=f*1.35,s=spot(q,(G[q.g].edge==='l')!==!!geo.rot?w/2:hh/2);
  g.save();g.translate(s.x,s.y);if(geo.rot)g.rotate(-Math.PI/2);g.fillStyle=bg;g.beginPath();g.roundRect?g.roundRect(-w/2,-hh/2,w,hh,hh*.4):g.rect(-w/2,-hh/2,w,hh);g.fill();g.fillStyle=fg;g.fillText(t,0,f*.04);g.restore()};
 const nose=q=>{const c=G[q.g];if(c.frame)return;const a=c.at(q.p);g.strokeStyle=c.col;g.lineWidth=2.5;g.beginPath();g.moveTo(X(a.x),Y(a.y)-fs*.45);g.lineTo(X(a.x),Y(a.y)+2);g.stroke()};
 const board=gs=>{for(const n of gs)for(const p of[0,...G[n].ps])nose({g:n,p}); // 날 표시를 먼저 그려 틀 숫자를 가리지 않게
  for(const n of gs)for(const p of[0,...G[n].ps])if(!(n==='ss'&&p===0&&gs.includes('sl')))pill({g:n,p},String(G[n].num(p)),'rgba(12,16,24,.86)',G[n].col)};
 const line=(P,col,w,dash)=>{g.save();g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round';if(dash)g.setLineDash(dash);g.beginPath();P.forEach((a,i)=>i?g.lineTo(X(a.x),Y(a.y)):g.moveTo(X(a.x),Y(a.y)));g.stroke();g.restore()};
 return{fs,pill,nose,board,line}}
return{G,say,inv,go,steps,PRI,noTip,paint,el}})();
