// ===== 비껴치기 시스템 (공을 먼저 맞힘): 일출일몰 · 사우스 · 볼 시스템 =====
// 2026-12-31 추가. 화면 틀은 dh.js의 LINEKIT을 함께 쓴다.
// 자리: 비껴치기는 1적구를 맞고 도는 방향의 반대쪽을 맞힌다. 이 그림에서 일출일몰·볼은 위 장쿠션 → 오른쪽 단쿠션 → 아래 장쿠션, 사우스는 오른쪽 단쿠션 → 위 장쿠션 → 왼쪽 단쿠션
//  일출일몰(장-단-장): 출발값 + 1적구값 + 도착값 − 떨어진 칸 = 당점 번호. 출발은 왼쪽 아래 코너 0, 아래 장쿠션 한 칸 +1, 왼쪽 단쿠션 1·2·2.5·3칸 −1·−2·−3·−4.
//    1적구는 오른쪽 코너에서 2칸이 0, 수구 쪽으로 반 칸 +1. 도착은 오른쪽 아래 코너 0, 반 칸 +1
//  사우스(단-장-단): 출발은 1쿠션에서 5칸(왼쪽 코너에서 3칸)이 0, 왼쪽으로 한 칸 +1, 오른쪽으로 −1. 1적구는 오른쪽 위 코너에서 1칸이 0, 아래로 반 칸 +1. 도착은 왼쪽 위 코너 0, 한 칸 +1. 떨어진 한 칸에 −0.5
//  당점 번호: 12시 3팁이 0, 3시까지를 넷으로 나눠 한 칸에 1(시계 45분). 음수는 역회전 쪽
//  두께: 1적구가 1쿠션과 나란히 가는 두께(기울기로 정함). 식의 +0.7은 강의에서 말한 두께에 맞춘 값(앱이 정함)
//  볼에서 노란 공이 떨어져 있을 때(v2.43, 2027-01-02 사용자 요청): 노란 공에서 곧게 올라간 쿠션 숫자를 읽고, 선은 쿠션까지 늘려 센다. 강의에는 없고 엔진으로 확인한 것(/mnt/project-files/bias-off)
//  볼(좁은 장-단-장): 기울기 칸 수 = 두께(8등분), (1쿠션 자리 + 도착 자리) ÷ 5 = 팁. 한 칸이 10. 4/8부터는 두께와 팁을 같이 줄여 3/8 아래로
// 근거: 일출일몰 = 양빵당구 xjjzt9Kasso, -EPuP90hegs / 3c-master.com/systems/sunrise-sunset / manualfactory.net/15674 가 같음
//  사우스 = 양빵당구 MgGnayMbF-4(24:40부터) / 3c-master.com/systems/south 가 같음.  볼 = 양빵당구 wGO0y0-HkYg, -EPuP90hegs
const BKR=(()=>{
 const from=s=>s>=0?s:({'-1':-1,'-2':-2,'-3':-2.5,'-4':-3})[s];
 return{
 sun:z=>z.s+z.v+z.T-z.g, south:z=>z.s+z.v+z.T-z.g/2,
 from,                                   // 일출일몰 출발값 → 코너에서 센 칸(음수는 단쿠션)
 sunOb:v=>2+v/2, southOb:v=>1+v/2,       // 1적구값 → 코너에서 센 칸
 // 1적구를 1쿠션과 나란히 보내는 두께(8등분). a 쿠션을 따라가는 거리, b 쿠션으로 들어가는 거리
 along:(a,b,hi=6)=>Math.max(1,Math.min(hi,Math.round(8*(1-b/Math.hypot(a,b))+.7))),
 // 당점 번호의 시각. left: 왼쪽으로 돌리는 화면
 hm:(n,left)=>{let m=n%1?Math.round(n*4.5)*10:n*45;if(left)m=-m;m=(m+720)%720;const h=Math.floor(m/60)||12;return`${h}시${m%60?' '+m%60+'분':''}`},
 LIE:['','거의 똑바로','조금 비스듬히','45도쯤으로','많이 비스듬히','꽤 누워서','거의 쿠션을 따라 누워서'],HOW:['','살짝 스치듯','얇게','절반보다 조금 얇게','딱 절반을','절반보다 조금 두껍게','두껍게'],
 clock:n=>.75*n, tip:(v,T)=>(v+T)/5,
 cuts:(S,t)=>[3,2,1].map(th=>[th,t-(S-th)]).filter(([th,u])=>th<=S&&u>=0&&u<=3&&(S<=3?th===S:true))
}})();
if(typeof module!=='undefined')module.exports=BKR;
if(typeof registerSystem==='function')(()=>{
const{screen,ops,near,pick,shuf,clamp,tipBox}=LINEKIT,say=FHU.say,POW=[SPEEDS[1],SPEEDS[2],SPEEDS[3]]; // 앞의 세기로 못 가면 다음 세기
const YEL='#ffd84d',PNK='#ff9d94',PUR='#e3b8ff',GRN='#5fe08a',SKY='#9be7ff',DARK='rgba(12,16,24,.86)',INK='#15171a',NOSE=R+1.5,VIO='color:light-dark(#7a3fb0,#e3b8ff)',BLU='color:light-dark(#0b6a8f,#9be7ff)';
const n1=v=>(v<0?'−':'')+String(Math.round(Math.abs(v)*10)/10),pm=(v,w)=>`${v<0?'−':'+'} ${w} ${n1(Math.abs(v))}`,kan=v=>v===0?'코너':FHU.kan2(v),tn=t=>t===0?'무회전':t+'팁';
// 쉬운 말(12-31 사용자: 두께 설명을 도저히 이해할 수 없다): 셈하는 각도 대신 점선이 쿠션에 들어가는 모양과 그림으로 말한다
const{LIE,HOW}=BKR;
const far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const hm=BKR.hm,NUM=(n,left)=>n===0?'0번 · 12시 3팁':`${n1(n)}번 · ${hm(n,left)} 3팁`;
// ----- 자리와 길 -----
// g: {o 1적구, from 두 공을 이은 선이 틀과 만나는 점, S 사우스 여부, T 도착 칸}
const endAt=g=>g.S?[R,clamp(g.T*D,R,H-R)]:[clamp(W-g.T*D,R,W-R),H-R],redAt=g=>{const m=endAt(g);return g.S?{x:m[0]+85,y:m[1]+85}:{x:m[0]-85,y:m[1]-85}};
const cueAt=g=>{const o=g.o,l=far(o,g.from),u=[(g.from.x-o.x)/l,(g.from.y-o.y)/l],r=redAt(g);let best=null;for(let k=g.near||2.4;k>=.9;k-=.1){const b={x:o.x+u[0]*k*D,y:o.y+u[1]*k*D};if(b.x<R+15||b.x>W-R-15||b.y<R+15||b.y>H-R-15)continue;const t=clamp(((r.x-o.x)*u[0]+(r.y-o.y)*u[1]),0,k*D+3*R);if(Math.hypot(o.x+u[0]*t-r.x,o.y+u[1]*t-r.y)<2.6*R)continue;best=b;break}return best};
const hitAt=(g,th)=>{const o=g.o,b=cueAt(g);if(!b)return null;const d=far(o,b),c=2*R*(1-th/8),a=Math.atan2(o.y-b.y,o.x-b.x)+(g.S?1:-1)*Math.asin(c/d),k=Math.sqrt(d*d-c*c)-Math.sqrt(4*R*R-c*c);return{b,o,a,g:{x:b.x+Math.cos(a)*k,y:b.y+Math.sin(a)*k}}};
const cushOf=(q,r)=>r===0?q[1]<NOSE:r===1?q[0]>W-NOSE:r===2?q[1]>H-NOSE:q[0]<NOSE;
// 한 번 굴려 세 쿠션 자리까지 자른다. 앞의 두 쿠션이 순서대로가 아니면 null
function run(g,h,v,sd,vn){const RL=g.S?[1,0,3]:[0,1,2],r=fast(h.b,h.a,v,sd,3-vn,[h.o],130,true,true);if(!r||!r.path||r.first!==0||r.info.cushBefore||r.rails[0]!==RL[0]||r.rails[1]!==RL[1])return null;
 const m=endAt(g),c=[];let k=0,i=1;for(;i<r.path.length&&k<3;i++)if(cushOf(r.path[i],RL[k])){c.push(i);k++}
 const full=k===3&&r.rails[2]===RL[2];return{sd,v,full,c,p:r.path.slice(0,(full?c[2]:c[1])+1),d:full?(g.S?r.path[c[2]][1]-m[1]:m[0]-r.path[c[2]][0]):null}}
const spin=(g,t)=>{if(g.mid)return[t,0];const a=BKR.clock(t)/6*Math.PI;return[(g.S?-3:3)*Math.sin(a),3*Math.cos(a)]};
const key=(g,th,t)=>[g.o.x,g.o.y,g.from.x,g.from.y,g.T,g.S,th,t].map(v=>Math.round(v*100)).join();
const memoA=new Map(),memoB=new Map();
// 칠 수 있는 배치인가: 보통 세기부터 두 쿠션을 순서대로 돌아야 한다
function can(g,th,t){const k=key(g,th,t);if(memoA.has(k))return memoA.get(k);const h=hitAt(g,th),[sd,vn]=spin(g,t),ok=!!h&&POW.some(v=>run(g,h,v,sd,vn));memoA.set(k,ok);return ok}
// 그리는 길: 강의의 도착 자리에 닿도록 옆 회전만 조금 고친 엔진 길. 못 맞추면 마지막 선만 옮긴다(옆돌리기와 같은 방법)
function real(g,th,t){const k=key(g,th,t);if(memoB.has(k))return memoB.get(k);let best=null,two=null;const h=hitAt(g,th);if(!h){memoB.set(k,null);return null}
 const[s0,v0]=spin(g,t),see=z=>{if(!z)return z;if(!z.full){two=two||z;return null}if(!best||Math.abs(z.d)<Math.abs(best.d)-1)best=z;return z},go=(v,sd)=>see(run(g,h,v,sd,Math.min(v0,Math.sqrt(Math.max(0,9-sd*sd)))));
 for(const v of POW){const z0=go(v,s0);if(z0&&z0.v===v&&best===z0)best.raw=z0.d/D;for(const dir of[-1,1]){let q=z0;for(let i=1;i<=22&&!(best&&Math.abs(best.d)<=12);i++){const sd=s0+dir*i*.15;if(Math.abs(sd)>3)break;const z=go(v,sd);if(z&&q&&z.d*q.d<0){let A=q,B=z;for(let j=0;j<8;j++){const m=go(v,(A.sd+B.sd)/2);if(!m)break;m.d*A.d<0?B=m:A=m}break}q=z}}if(best&&Math.abs(best.d)<=12)break}
 const z=best||two;let out=null;if(z){const m=endAt(g),e=redAt(g),dx=e.x-m[0],dy=e.y-m[1],w=1-2*R/Math.hypot(dx,dy);let p=z.p;
  if(best){const j=z.c[1],a=p[p.length-1],f=[0];for(let i=j+1;i<p.length;i++)f.push(f[f.length-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const L=f[f.length-1]||1;p=p.map((q,i)=>i<=j?q:[q[0]+(m[0]-a[0])*f[i-j]/L,q[1]+(m[1]-a[1])*f[i-j]/L])}else p=[...p,m];
  out=[...p,[m[0]+dx*w,m[1]+dy*w]];out.gap=best?best.d/D:null;out.shot=[z.v,z.sd,Math.min(v0,Math.sqrt(Math.max(0,9-z.sd*z.sd)))];out.dsd=best?best.sd-s0:null;out.one=z.p[z.c[0]];out.two=z.p[z.c[1]]}
 memoB.set(k,out);return out}
// 키스(볼 시스템, v2.43): 세 번째 쿠션 전에 노란 공과 다시 부딪치는가. lv 2 = 그린 길 그대로 쳐서 부딪침, 1 = 두께 4분의 1/8이나 세기가 조금만 달라도 부딪침, 0 = 없음
const memoK=new Map();
function kissOf(g,th,t){const k=key(g,th,t);if(memoK.has(k))return memoK.get(k);const p=real(g,th,t);let out={lv:0};if(p){const[v,sd,vn]=p.shot,go=(dt,m)=>{const h=hitAt(g,th+dt),F=full({w:h.b,y:h.o,r:redAt(g)},'w',h.a,v*m,sd,3-vn,130,'kiss');return F.kiss?F:null},F=go(0,1);
 if(F){const c=F.ev[F.ev.length-1].p,e=F.frames.map(f=>f[1]);out={lv:2,at:c,way:e}}else if([[.25,1],[-.25,1],[0,1.12],[0,.88]].some(a=>go(...a)))out={lv:1}}
 memoK.set(k,out);return out}
// ----- 그리기 -----
const at=(q,p)=>[p.x<0?q.X(0)-q.o:p.x>W?q.X(W)+q.o:q.X(p.x),p.y<0?q.Y(0)-q.o:p.y>H?q.Y(H)+q.o:q.Y(p.y)];
const tag=(q,p,t,bg,fg,big)=>q.tag(...at(q,p),t,bg,fg,big);
const topR=x=>({x:W-x*D,y:-DF}),botR=x=>({x:W-x*D,y:H+DF}),botL=x=>({x:x*D,y:H+DF}),leftB=y=>({x:-DF,y:H-y*D}),leftT=y=>({x:-DF,y:y*D}),rightT=y=>({x:W+DF,y:y*D}),CBL={x:-DF,y:H+DF};
const ghost=(q,p)=>q.line([...Array(25)].map((_,i)=>({x:p.x+R*Math.cos(i*Math.PI/12),y:p.y+R*Math.sin(i*Math.PI/12)})),'rgba(255,255,255,.9)',1.5,[3,3]); // 맞는 순간의 수구 자리
const lineDraw=(q,g,text)=>{q.line([g.o,g.from],SKY,2,[7,6]);if(!text)return;const b=cueAt(g),l=far(b,g.from),k=Math.min(1,D*.75/l);q.float(...at(q,{x:clamp(b.x+(g.from.x-b.x)*k,D*.5,W-D*.5),y:clamp(b.y+(g.from.y-b.y)*k,D*.35,H-D*.35)}),text,SKY,INK)};
const thick=(th,S)=>{const r=20,o=2*r*(1-th/8),cx=S?65:23,wx=S?65-o:23+o;return`<svg viewBox="0 0 88 44" role="img" aria-label="두께 8분의 ${th}" style="width:100%;max-width:88px"><circle cx="${cx}" cy="22" r="${r}" fill="${COL.y}"/>${[1,2,3,4,5,6,7].map(i=>{const x=cx-20+i*5,h=Math.sqrt(r*r-(x-cx)**2);return`<path d="M${x} ${22-h}V${22+h}" stroke="#15171a" stroke-opacity=".35"/>`}).join('')}<circle cx="${wx}" cy="22" r="${r}" fill="#fff" fill-opacity=".82" stroke="#15171a" stroke-width="1.2"/></svg>`};
const enter=(th,S)=>{const a=[0,74,58,45,35,26,17][th]/180*Math.PI,x=S?18:70,k=S?1:-1,p=l=>`${x+k*Math.cos(a)*l} ${15+Math.sin(a)*l}`,[bx,by]=p(34).split(' ');return`<svg viewBox="0 0 88 60" role="img" aria-label="점선이 쿠션에 ${LIE[th]} 들어가는 모양" style="width:100%;max-width:88px"><rect width="88" height="60" rx="4" fill="#1f56c4"/><rect width="88" height="8" fill="#7a4a24"/><path d="M${p(8)}L${p(46)}" stroke="${SKY}" stroke-width="2" stroke-dasharray="4 3"/><circle cx="${x}" cy="15" r="7" fill="${COL.y}"/><circle cx="${bx}" cy="${by}" r="7" fill="#fff"/></svg>`};
const pair=(th,S)=>`<span style="display:flex;gap:12px;margin:6px 0"><span style="width:88px">${enter(th,S)}</span><span style="width:88px">${thick(th,S)}</span></span>`;
const dots=(...A)=>A.map(([c,t,w])=>`<b style="${c}">${t}</b>: ${w}`).join('<br>'),GLD='color:light-dark(#8a6200,#ffd84d)';
const readRow=z=>dots([BLU,`출발 ${n1(z.s)}`,'점선을 수구 뒤로 끝까지 따라가면 닿는 하늘색 숫자입니다.'],[GLD,`노란 공 ${n1(z.v)}`,'노란 공 바로 옆 쿠션의 노란색 숫자입니다.'],[VIO,`도착 ${z.T}`,'내 공이 빨간 공을 맞히기 직전에 닿는 쿠션의 보라색 숫자입니다.']);
const tipRow=(n,left)=>(n===0?'0번은 공의 맨 위쪽, 12시입니다.':`12시에서 시작해 1번마다 시계로 45분만큼 ${(n<0)!==!!left?'왼쪽':'오른쪽'}으로 옮깁니다.`)+(n%1?' 반 번은 20분쯤입니다.':'')+(n<0?' 0보다 작으면 평소와 반대쪽(역회전)입니다.':'')+' 3팁은 가운데에서 가장 멀리 치는 자리입니다.';
const thickTable=(A,S)=>`<div style="display:grid;gap:8px">${A.map(th=>`<div style="display:grid;grid-template-columns:72px 72px minmax(0,1fr);gap:10px;align-items:center">${enter(th,S)}${thick(th,S)}<div><b>${th}/8</b><br>${LIE[th]} 들어가면 ${HOW[th]} 맞힙니다.</div></div>`).join('')}</div>`;
const thicks=(A,S)=>`<div style="display:grid;grid-template-columns:repeat(${A.length},minmax(0,1fr));gap:4px;text-align:center;font-size:13px;margin-bottom:6px">${A.map(([th,t])=>`<div>${thick(th,S)}<br><b>${th}/8</b><br>${t}</div>`).join('')}</div>`;
const res=(a,b)=>`<div class="res" aria-live="polite" style="margin-top:4px;min-height:44px"><b class="big">${a}</b>${b}</div>`,HINT='<p style="margin:4px 0 0;font-size:13px;color:var(--mute);text-align:center">세 공을 손으로 끌어 옮깁니다.</p>';
const TABS=[['bk-sun','일출일몰','장-단-장'],['bk-south','사우스','단-장-단'],['bk-ball','볼 시스템','좁은 각']];
const GAPS=[[0,'붙음'],[.25,'¼칸'],[.5,'반 칸'],[1,'한 칸']];
// 누를 때마다 다음 거리로. 당점 단추와 한 줄에 둔다(작은 화면에는 줄을 하나 더 둘 자리가 없음)
const gapBtn=g=>{const i=GAPS.findIndex(a=>a[0]===g),n=GAPS[(i+1)%GAPS.length];return`<button data-g="${n[0]}" aria-label="노란 공이 쿠션에서 떨어진 거리 ${GAPS[i][1]}. 누르면 ${n[1]}" style="padding-left:1px;padding-right:1px;line-height:1.25;font-size:13px;background:light-dark(#ffe9a3,#4d4318);color:light-dark(#15171a,#ffe28a)">노란 공<br>${GAPS[i][1]} ›</button>`};
const KISS=['✓ 키스 없음','△ 키스 조심: 조금만 두껍거나 세도 다시 부딪칩니다.','⚠ 키스: 노란 공이 튀어나와 내 공과 다시 부딪칩니다.'];
// 키스가 나는 배치: 노란 공이 가는 길(빨간 점선)과 부딪치는 자리
const kissDraw=(q,K,way,o)=>{if(!K.lv)return;if(K.lv===1){if(!way)tag(q,{x:clamp(o.x-D*.8,D*.5,W-D*.5),y:o.y+D*.25},'△ 키스 조심',DARK,'#ffc46b');return}if(way){q.line(K.way.map(([x,y])=>({x,y})),'#ff6a5c',2.5,[7,5]);return}const[x,y]=K.at,a=R*1.1;q.line([{x:x-a,y:y-a},{x:x+a,y:y+a}],'#ff6a5c',4);q.line([{x:x-a,y:y+a},{x:x+a,y:y-a}],'#ff6a5c',4);tag(q,{x:clamp(x-D*.55,D*.4,W-D*.4),y:clamp(y+D*.12,D*.3,H-D*.3)},'키스','#d42a20','#fff',true)};
// o: id,name,tag,head,sub,keys,z0,ok,geoOf(z),ways(z)→[[두께,팁]…],tipShow(t),learn,line(z),rail(q,z,on),drag,deal,hard,calc,guide,src
function make(o){const ks=Object.keys(o.keys),id=z=>ks.map(k=>z[k]).join('/'),G=o.geoOf;
 const ways=z=>o.ways(z).filter(([th,t])=>can(G(z),th,t)),use=z=>z.w||ways(z)[0]||o.ways(z)[0],now=d=>ways(d)[d.i]||ways(d)[0]; // d.i: 두께와 팁을 나누는 방법
 const all=ks.reduce((A,k)=>A.flatMap(z=>o.keys[k].map(v=>({...z,[k]:v}))),[{}]).filter(o.ok),skip=new Set((o.skip||'').split(' '));let good=null; // skip: 엔진 길이 강의의 도착과 한 칸 넘게 어긋나는 배치(/mnt/project-files/bias/engine.js로 다시 뽑는다)
 const list=()=>good||(good=all.filter(z=>!skip.has(id(z))&&cueAt(G(z))&&ways(z).length)),has=z=>list().some(a=>id(a)===id(z));
 // 옮기려는 자리로 갈 수 없으면 나머지 값이 가장 가까운 배치로
 const kiss=(z,w)=>o.kiss&&z.g?kissOf(G(z),w[0],w[1]):{lv:0};
 const shift=(d,k,v)=>{const e=a=>Math.abs(a[k]-v)*10+ks.reduce((s,n)=>s+(n===k?0:Math.abs(a[n]-d[n])*(n===o.near?1:3)),0),b=list().reduce((x,y)=>e(y)<e(x)?y:x);for(const n of ks)d[n]=b[n]};
 // 당점 응용(v2.39): 수구·노란 공·두께는 그대로 두고 도착만 바꾼 배치들. 식을 거꾸로 읽은 것
 const alts=z=>o.keys.T.map(T=>({...z,T})).filter(has).map(a=>[a.T,ways(a)[z.i]||ways(a)[0]]);
 const altRow=z=>{const A=alts(z);const one=A.length<2;return one&&!o.kiss?'':`<p style="margin:8px 0 4px;font-size:13px;color:var(--mute);text-align:center">${o.kiss?'노란 공을 떼어 놓거나, ':''}같은 배치에서 당점만 바꾸면</p><div class="seg" role="group" aria-label="${o.kiss?'노란 공 거리와 ':''}당점을 바꾼 도착">${o.kiss?gapBtn(z.g):''}${A.map(([T,w])=>`<button data-t="${T}" aria-pressed="${T===z.T}" style="padding-left:1px;padding-right:1px;line-height:1.25;font-size:13px">${o.altTip(w[1])}<br>${kan(T/o.per)}</button>`).join('')}</div>`};
 const pathOf=(z,w)=>real(G(z),w[0],w[1]),spots=z=>{const g=G(z);return[['b',cueAt(g)],['o',g.o],['r',redAt(g)]]};
 const calc=z=>{const w=z.o?use(z):now(z),p=pathOf(z,w),c=o.calc(z,w);if(!p)return c;const g=G(z),a=g.S?p.one[1]/D:(W-p.one[0])/D,b=g.S?(W-p.two[0])/D:p.two[1]/D,r=v=>FHU.num2(Math.round(v*10)/10);
  return{...c,first:[`${say(g.S?'오른쪽 단쿠션':'위 장쿠션')} ${r(a)}칸쯤`,`내 공이 처음 닿는 쿠션 자리입니다. ${say('오른쪽 위 코너')}에서 셉니다. 여기를 겨냥하는 것이 아니라, 친 뒤에 두께를 맞게 맞혔는지 확인하는 자리입니다. 그다음에는 ${say(g.S?'위 장쿠션':'오른쪽 단쿠션')} ${r(b)}칸쯤에 닿습니다.`]}};
 screen({id:o.id,name:o.name,tag:o.tag,head:o.head,sub:o.sub,group:'비껴치기 시스템',navName:'비껴치기 종류',tabs:TABS,...o.tipBase,tipText:'12시 3팁',src:o.src,srcNote:o.srcNote,
 tipOf:(d,it,r)=>{if(it&&!r&&it.kind!=='land')return{text:o.askTip};return o.tipShow((it?use(it):now(d))[1])}, // 문제에서는 답이 되는 당점을 감춘다
 init(d){for(const k of ks)if(d[k]==null)d[k]=o.z0[k];if(!has(d))Object.assign(d,o.z0);d.i=d.i||0},
 path:d=>pathOf(d,now(d)),
 act(d,a){if(a.g!=null){const g=+a.g,i=d.i;if(g===d.g)return false;shift(d,'g',g);d.i=i<ways(d).length?i:0;return true}if(a.t!=null){const T=+a.t;if(!has({...d,T})||T===d.T)return false;d.T=T;return true}if(a.w==null)return false;d.i=+a.w;return true},base:[cueAt(G(o.z0)),G(o.z0).o],
 learn:d=>{const w=ways(d),n=now(d);return o.learn(d,n,kiss(d,n).lv)+(w.length>1?`<div class="seg" role="group" aria-label="두께와 회전으로 나누는 방법" style="margin-top:6px">${w.map((a,i)=>`<button data-w="${i}" aria-pressed="${a===n||id(a)===id(n)&&a[0]===n[0]}" style="padding-left:2px;padding-right:2px;line-height:1.25">${a[0]}/8${kiss(d,a).lv>1?' ⚠':''}<br>${tn(a[1])}</button>`).join('')}</div>`:'')+altRow(d)+HINT},
 grab(m,p){if(!m.d)return null;const c=spots(m.d).map(([k,b])=>[k,far(b,p)]).sort((a,b)=>a[1]-b[1])[0];return c[1]<D*.75?{k:c[0]}:null},
 drag(h,p,d){const i=d.i;o.drag(h.k,p,d,(k,v)=>shift(d,k,v));d.i=i<ways(d).length?i:0},
 move:()=>null,
 face:z=>[cueAt(G(z)),G(z).o],dir(d,it){const z=d||it,h=hitAt(G(z),(d?now(d):use(it))[0]);return[h.b,h.g]},
 drawLearn(q,d,me){const g=G(d),w=now(d),h=hitAt(g,w[0]),p=pathOf(d,w),r=redAt(g);lineDraw(q,g,o.line(d));if(o.count)o.count(q,g);o.rail(q,d,{all:true});if(me.shown)q.way(p,GRN);const K=kiss(d,w);kissDraw(q,K,1);
  q.ball(h.o,COL.y);q.red([r.x,r.y]);ghost(q,h.g);kissDraw(q,K,0,h.o);return{b:h.b,key:o.id+id(d),soon:[p],balls:[h.o,r]}},
 drawQuiz(q,it,f,r,me){const g=G(it),h=hitAt(g,use(it)[0]),e=redAt(g),hid=it.kind==='land'&&!r;if(r||it.show){lineDraw(q,g,r?o.line(it):'');if(o.count)o.count(q,g)}o.rail(q,it,{all:!!r,bare:it.adv&&!r});
  if(r&&me.shown)q.way(it.path,GRN);const K=r?kiss(it,use(it)):{lv:0};kissDraw(q,K,1);q.ball(h.o,COL.y);if(!hid)q.red([e.x,e.y]);if(r)ghost(q,h.g);kissDraw(q,K,0,h.o);return{b:h.b,key:o.id+'q'+me.q.i,soon:[it.path],balls:[h.o,...hid?[]:[e]]}},
 deal(){return mixed(o.deal)},hard(){return shuf(mixed(o.hard))},
 calc,guide:o.guide});
 function mixed(kinds){const out=[],bag=shuf([...list()]);
  const take=(f,soft)=>{let i=soft?bag.findIndex(a=>f(a)&&soft(a)):-1;if(i<0)i=bag.findIndex(f);if(i<0)i=0;return bag.splice(i,1)[0]},add=(z,x)=>{z={...z,...x};z.path=pathOf(z,use(z));out.push(z)};kinds({add,take,out,ways,kiss});return out}
 const me=SYSTEMS.find(x=>x.id===o.id);if(me)me._t.list=()=>[list(),all.length,z=>pathOf(z,use(z)),ways,kiss]}
const V1='xjjzt9Kasso',V2='-EPuP90hegs',V3='MgGnayMbF-4',V4='wGO0y0-HkYg';
const NOTE='숫자의 자리는 강의와 글에서 확인했습니다. 일출일몰과 사우스의 두께는 점선의 각도를 재서 앱이 계산한 값입니다. 당구대에 그린 초록 길은 앱의 물리 계산을 도착 자리에 맞춘 것입니다. 실제 당구대에서는 반 칸쯤 다를 수 있으니 몇 번 쳐 보고 맞추세요.';
// ===== 일출일몰·사우스가 함께 쓰는 문제 =====
const near4=(a,step,lo,hi)=>ops(a,shuf([a+step,a-step,a+2*step,a-2*step]).filter(v=>v<=hi),step,lo);
const three=(a,lo,hi)=>{const s=clamp(a-1,lo,hi-2);return[s,s+1,s+2]};
function numQuiz(c){const S=c.sum,no=n=>NUM(n,c.left),why=z=>`${c.eq(z)}, ${no(S(z))}입니다.`,thWhy=z=>`점선이 쿠션에 ${LIE[c.th(z)]} 들어가니 ${HOW[c.th(z)]} 맞힙니다.`,thq=(z,adv)=>({kind:'th',show:!adv,o:near4(c.th(z),1,1,6),lab:v=>v+'/8',ans:c.th(z),ask:'노란 공을 얼마나 두껍게 맞힐까요?',why:thWhy(z)});
 return{
 deal({add,take,out}){
  for(let i=0;i<2;i++){const z=take(a=>a.s&&!out.some(b=>b.s===a.s));add(z,{kind:'s',show:1,o:three(z.s,c.lo,c.hi),lab:n1,ans:z.s,ask:'출발 숫자는?',why:`점선을 수구 뒤로 따라가면 ${n1(z.s)}에 닿습니다.`})}
  {const z=take(a=>a.v&&!a.g);add(z,{kind:'v',o:three(z.v,c.vlo,c.vhi),lab:n1,ans:z.v,ask:'노란 공의 숫자는?',why:`${c.obWhere(z)}므로 ${n1(z.v)}입니다.`})}
  {const z=take(a=>a.T);add(z,{kind:'T',o:three(z.T,0,4),ans:z.T,ask:'빨간 공을 맞히는 도착 숫자는?',why:`${c.landWhere(z)}이므로 ${z.T}입니다.`})}
  for(let i=0;i<2;i++){const z=take(a=>!out.some(b=>b.kind==='th'&&c.th(b)===c.th(a)));add(z,thq(z))}
  for(let i=0;i<4;i++){const z=take(a=>!!a.g===(i===3)&&!out.some(b=>b.kind==='sum'&&S(b)===S(a)));add(z,{kind:'sum',show:1,o:near4(S(z),1,-2,5),lab:n1,ans:S(z),ask:z.g?'떨어진 칸까지 빼면 몇 번 당점?':'세 숫자를 더하면 몇 번 당점?',why:why(z)})}},
 // 심화: 숫자 없이. 당점 5, 두께 2, 거꾸로 도착 3
 hard({add,take,out}){
  for(let i=0;i<5;i++){const z=take(a=>!!a.g===i>2&&!out.some(b=>b.kind==='sum'&&(S(b)===S(a)||b.s===a.s)));add(z,{kind:'sum',o:near4(S(z),i%2?.5:1,-2,5),lab:n1,ans:S(z),ask:'숫자를 직접 읽어, 몇 번 당점?',why:why(z)})}
  for(let i=0;i<2;i++){const z=take(a=>!out.some(b=>b.kind==='th'&&c.th(b)===c.th(a)));add(z,thq(z,1))}
  for(let i=0;i<3;i++){const z=take(a=>!out.some(b=>b.kind==='land'&&b.T===a.T));add(z,{kind:'land',o:near4(z.T,1,0,4),lab:v=>c.landLab(v),ans:z.T,ask:`${n1(S(z))}번 당점이면 빨간 공은 어디서 맞나요?`,why:`${c.back(z)}, ${c.landLab(z.T)}입니다.`})}}}}
const tipNum=left=>t=>t===0?{up:3,text:NUM(0)}:{dot:[(left?-3:3)*Math.sin(BKR.clock(t)/6*Math.PI),3*Math.cos(BKR.clock(t)/6*Math.PI)],text:NUM(t,left)};
const dial=left=>`<div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;text-align:center;font-size:12.5px">${[-1,0,1,2,3,4].map(n=>`<div><b style="font-size:16px">${n1(n)}</b><br>${hm(n,left).replace(' ','<br>')}</div>`).join('')}</div>`;
// ===== 일출일몰 =====
const sunFrom=s=>{const k=BKR.from(s);return k>=0?(k===0?CBL:botL(k)):leftB(-k)};
const sunG=z=>({o:{x:W-BKR.sunOb(z.v)*D,y:R+4+z.g*D},from:sunFrom(z.s),T:z.T/2,near:3});
const sunTh=z=>{const g=sunG(z);return BKR.along(g.o.x-g.from.x,g.from.y-g.o.y)};
const sunEq=z=>FHU.eq(`당점 ${n1(BKR.sun(z))}번`,`출발 ${n1(z.s)}`,pm(z.v,'노란 공'),`+ 도착 ${z.T}`,z.g&&`− 떨어진 ${z.g}칸 × 1`);
const nums=(z,sum)=>`${n1(z.s)} ${z.v<0?'−':'+'} ${n1(Math.abs(z.v))} + ${z.T}${z.g?` − ${n1(z.s+z.v+z.T-sum)}`:''} = ${n1(sum)}`;
const thickRow=(th,where,S)=>[`${th}/8`,`${pair(th,S)}하늘색 점선이 ${where}에 ${LIE[th]} 들어갑니다. 이럴 때는 노란 공을 ${HOW[th]} 맞힙니다. 그러면 노란 공이 쿠션을 따라 옆으로 비켜나서 내 공과 다시 부딪치지 않습니다.`];
make({id:'bk-sun',per:2,altTip:n=>n1(n)+'번',skip:'-2/-2/3/0 -2/-2/4/1 -2/-1/2/0 -2/-1/3/1 -2/-1/4/1 -2/0/1/0 -2/0/2/1 -2/0/3/1 -2/1/0/0 -2/1/1/0 -2/1/1/1 -2/1/2/0 -2/1/2/1 -2/1/3/1 -2/2/0/0 -2/2/0/1 -2/2/1/0 -2/2/1/1 -2/2/2/1 -2/3/0/0 -2/3/0/1 -2/3/1/1 -1/-2/2/0 -1/-2/3/0 -1/-2/3/1 -1/-1/1/0 -1/-1/2/0 -1/-1/2/1 -1/0/1/1 -1/0/2/1 -1/1/0/1 -1/1/1/1 -1/2/0/1 -1/2/1/1 -1/2/4/1 -1/3/3/1 0/-2/2/1',tag:'비껴치기 일출일몰',name:'비껴치기 일출일몰 시스템',head:'<b>비껴치기</b> 일출일몰',sub:'숫자 세 개를 더하면 당점이 나옵니다.',near:'s',
 keys:{s:[-2,-1,0,1,2,3,4],v:[-2,-1,0,1,2,3],T:[0,1,2,3,4],g:[0,1]},z0:{s:0,v:0,T:1,g:0},ok:z=>{const n=BKR.sun(z);return n>=-1&&n<=4},
 geoOf:sunG,ways:z=>[[sunTh(z),BKR.sun(z)]],line:z=>`두께 ${sunTh(z)}/8`,askTip:'몇 번?',tipBase:{up:3},tipShow:tipNum(),
 learn:(z,w)=>res(nums(z,w[1]),`${NUM(w[1])}, 두께 ${w[0]}/8`),
 calc:(z,[th,n])=>({read:[`출발 ${n1(z.s)}, 노란 공 ${n1(z.v)}, 도착 ${z.T}`,readRow(z)],calc:[sunEq(z),`세 숫자를 더하면 당점 번호입니다.${z.g?' 노란 공이 쿠션에서 한 칸 떨어져 있어 1을 뺐습니다.':''}`],thick:thickRow(th,say('위 장쿠션')),tip:[NUM(n),tipRow(n)],land:[`3쿠션 ${kan(z.T/2)} (숫자 ${z.T})`]}),
 drag(k,p,d,shift){const g=sunG(d);if(k==='o'){const g2=p.y>R+D*.6?1:0;if(g2!==d.g)shift('g',g2);shift('v',((W-p.x)/D-2)*2)}else if(k==='r')shift('T',(W-85-p.x)/D*2);
  else{const S=[-2,-1,0,1,2,3,4],a=Math.atan2(p.y-g.o.y,p.x-g.o.x);if(far(p,g.o)>D*.4)shift('s',S.reduce((x,y)=>{const e=s=>{const f=sunFrom(s);return Math.abs(Math.atan2(f.y-g.o.y,f.x-g.o.x)-a)};return e(y)<e(x)?y:x}))}},
 rail(q,z,on){q.band([[q.X(0)-q.o,q.Y(H-2*D)],[q.X(0)-q.o,q.Y(H)+q.o],[q.X(4*D),q.Y(H)+q.o]],'rgba(155,231,255,.3)');q.band([[q.X(W-3.5*D),q.Y(0)-q.o],[q.X(W-D),q.Y(0)-q.o]],'rgba(255,216,77,.28)');q.band([[q.X(W-2*D),q.Y(H)+q.o],[q.X(W),q.Y(H)+q.o]],'rgba(227,184,255,.28)');
  if(on.bare)return;const a=on.all;for(const s of[-2,-1,0,1,2,3,4])if(!(a&&s===z.s))tag(q,sunFrom(s),n1(s),DARK,SKY);for(const v of[-2,-1,0,1,2,3])if(!(a&&v===z.v))tag(q,topR(BKR.sunOb(v)),n1(v),DARK,YEL);for(let T=0;T<=4;T++)if(!(a&&T===z.T))tag(q,botR(T/2),String(T),DARK,PUR);
  if(a){tag(q,sunFrom(z.s),n1(z.s),SKY,INK,true);tag(q,topR(BKR.sunOb(z.v)),n1(z.v),YEL,INK,true);tag(q,botR(z.T/2),String(z.T),PUR,INK,true)}},
 ...numQuiz({sum:BKR.sun,eq:sunEq,th:sunTh,lo:-2,hi:4,vlo:-2,vhi:3,obWhere:z=>`숫자 0 자리(2칸)에서 ${kan(Math.abs(z.v)/2)} ${z.v>0?'수구':'코너'} 쪽에 있으`,landWhere:z=>`${say('오른쪽 아래 코너')}${z.T?'에서 '+kan(z.T/2):''}`,landLab:T=>kan(T/2),back:z=>`${n1(BKR.sun(z))}에서 출발 ${n1(z.s)}, 노란 공 ${n1(z.v)}${z.g?', 떨어진 칸':''}을 빼면 도착 ${z.T}`}),
 guide:()=>`<div class="box"><h3>치는 순서</h3><ol><li>노란 공이 ${say('위 장쿠션')} 가까이 있을 때 씁니다.</li><li><b style="${BLU}">출발</b>, <b style="${GLD}">노란 공</b>, <b style="${VIO}">도착</b> 숫자 세 개를 읽어 더합니다.</li><li>더한 수가 <b class="c-red">당점 번호</b>입니다. 0 + 0 + 1이면 1번입니다.</li><li>점선이 쿠션에 들어가는 모양을 보고 <b>두께</b>를 정합니다.</li></ol></div>
 <div class="box"><h3>숫자 세 개 읽기</h3><ul><li><b style="${BLU}">출발(하늘색)</b>: 노란 공에서 수구를 지나 뒤로 쭉 그은 점선이 닿는 숫자입니다. ${say('왼쪽 아래 코너')}가 0입니다.</li><li><b style="${GLD}">노란 공(노란색)</b>: 노란 공 바로 옆 쿠션의 숫자입니다. ${say('오른쪽 위 코너')}에서 2칸 되는 자리가 0입니다.</li><li><b style="${VIO}">도착(보라색)</b>: 내 공이 빨간 공을 맞히기 직전에 닿는 쿠션의 숫자입니다. ${say('오른쪽 아래 코너')}가 0이고 반 칸마다 1씩 커집니다.</li><li>노란 공이 쿠션에서 <b>한 칸 떨어져 있으면 1</b>을 뺍니다. 반 칸이면 0.5를 뺍니다.</li></ul></div>
 <div class="box"><h3>두께 정하기</h3><p style="margin:0 0 8px">하늘색 점선이 노란 공 옆 쿠션에 <b>어떤 각도로 들어가는지</b>만 보세요. 똑바로 들어갈수록 얇게, 누워서 들어갈수록 두껍게 맞힙니다.</p>${thickTable([2,3,4,5,6])}<p style="margin:8px 0 0">왜 이렇게 하나요? 노란 공이 쿠션을 따라 옆으로 비켜나야, 돌아 나오는 내 공과 다시 부딪치지 않습니다.</p></div>
 <div class="box"><h3>당점 번호</h3>${dial()}<p style="margin:6px 0 0">0번은 12시이고, 번호가 1 커질 때마다 시계로 45분만큼 옆으로 갑니다. 반대쪽으로 돌릴 때는 거울처럼 뒤집습니다. 1번은 11시 15분이 됩니다.</p></div>
 ${tipBox('12시 3팁',['번호가 달라도 늘 <b>3팁</b>, 가운데에서 가장 먼 자리입니다.','<b>부드럽게</b> 칩니다. 당구대를 두 번 남짓 지나는 세기입니다.'])}
 <div class="box"><h3>당점을 바꿔 다른 자리로 보내기</h3><ul><li>같은 배치라도 당점은 하나가 아닙니다. <b>두께는 그대로</b> 두고 당점만 바꾸면 세 번째로 맞는 자리가 옮겨 갑니다.</li><li>당점 <b>1번에 반 칸</b>입니다. 번호를 올리면 코너에서 멀어지고, 내리면 코너에 가까워집니다.</li><li>거꾸로 읽으면 쉽습니다. <b>도착 = 당점 번호 − 출발 − 노란 공</b>입니다. 출발 0, 노란 공 0이면 0번은 코너, 1번은 반 칸, 2번은 1칸입니다.</li><li>−1번(11시 15분)에서 4번(3시)까지만 씁니다. 그 밖의 자리는 이 배치로 보낼 수 없습니다.</li></ul></div>
 <div class="box"><h3>알아 둘 점</h3><ul><li>수구와 노란 공 사이가 좁고 ${say('오른쪽')} 코너에 가까우면 <b>볼 시스템</b>이 더 쉽습니다.</li><li>이 앱에서 공을 굴려 보면 계산보다 <b>반 칸쯤 길게</b> 갑니다. 출발이 −1, −2이면 더 길게 갑니다. 많이 어긋나는 배치는 이 화면에서 뺐습니다.</li></ul></div>`,
 src:[['양빵당구 21강',V1,'세 값의 자리, 당점 네 개, 기울기와 두께, 떨어진 공'],['양빵당구 짧은 비껴치기 BEST3',V2,'같은 숫자와 예제, 볼 시스템과 나눠 쓰는 구역'],['3C-Master','https://3c-master.com/systems/sunrise-sunset','같은 식과 자리, 나란히 보내는 두께, 세기'],['manualfactory','https://www.manualfactory.net/15674','같은 식과 예제 네 개']],srcNote:NOTE});
// ===== 사우스 =====
const soFrom=s=>{const k=3-s;return k===0?CBL:botL(k)},soG=z=>({o:{x:W-R-4-z.g*D,y:BKR.southOb(z.v)*D},from:soFrom(z.s),T:z.T,S:1,near:3});
const soTh=z=>{const g=soG(z);return BKR.along(g.from.y-g.o.y,g.o.x-g.from.x,4)};
const soEq=z=>FHU.eq(`당점 ${n1(BKR.south(z))}번`,`출발 ${n1(z.s)}`,pm(z.v,'노란 공'),`+ 도착 ${z.T}`,z.g&&`− 떨어진 ${z.g}칸 × 0.5`);
make({id:'bk-south',per:1,altTip:n=>n1(n)+'번',skip:'-4/1/3/1 -4/2/2/1 -4/2/3/1 -4/3/1/1 -4/3/2/1 -4/3/3/1 -3/4/3/0 -3/4/3/1 -2/3/3/0 -1/2/3/0 0/1/3/0',tag:'비껴치기 사우스',name:'비껴치기 사우스 시스템',head:'비껴치기 <b>사우스</b>',sub:'노란 공이 단쿠션 가까이 있을 때, 숫자 세 개를 더합니다.',near:'s',
 keys:{s:[-4,-3,-2,-1,0,1,2,3],v:[-1,0,1,2,3,4],T:[0,1,2,3],g:[0,1]},z0:{s:0,v:0,T:1,g:0},ok:z=>{const n=BKR.south(z);return n>=-1&&n<=4},
 geoOf:soG,ways:z=>[[soTh(z),BKR.south(z)]],line:z=>`두께 ${soTh(z)}/8`,askTip:'몇 번?',tipBase:{up:3},tipShow:tipNum(1),
 learn:(z,w)=>res(nums(z,w[1]),`${NUM(w[1],1)}, 두께 ${w[0]}/8`),
 calc:(z,[th,n])=>({read:[`출발 ${n1(z.s)}, 노란 공 ${n1(z.v)}, 도착 ${z.T}`,readRow(z)],calc:[soEq(z),`세 숫자를 더하면 당점 번호입니다.${z.g?' 노란 공이 쿠션에서 한 칸 떨어져 있어 0.5를 뺐습니다.':''}`],thick:thickRow(th,say('오른쪽 단쿠션'),1),tip:[NUM(n,1),tipRow(n,1)],land:[`3쿠션 ${kan(z.T)} (숫자 ${z.T})`]}),
 drag(k,p,d,shift){const g=soG(d);if(k==='o'){const g2=p.x<W-R-D*.6?1:0;if(g2!==d.g)shift('g',g2);shift('v',(p.y/D-1)*2)}else if(k==='r')shift('T',(p.y-85)/D);
  else if(p.y>g.o.y+D*.3){const x=g.o.x+(p.x-g.o.x)*(H+DF-g.o.y)/(p.y-g.o.y);shift('s',3-x/D)}else if(p.x<g.o.x-D*.4)shift('s',3)},
 rail(q,z,on){q.band([[q.X(0),q.Y(H)+q.o],[q.X(7*D),q.Y(H)+q.o]],'rgba(155,231,255,.3)');q.band([[q.X(W)+q.o,q.Y(.5*D)],[q.X(W)+q.o,q.Y(3*D)]],'rgba(255,216,77,.28)');q.band([[q.X(0)-q.o,q.Y(0)],[q.X(0)-q.o,q.Y(3*D)]],'rgba(227,184,255,.28)');
  if(on.bare)return;const a=on.all;for(let s=-4;s<=3;s++)if(!(a&&s===z.s))tag(q,soFrom(s),n1(s),DARK,SKY);for(let v=-1;v<=4;v++)if(!(a&&v===z.v))tag(q,rightT(BKR.southOb(v)),n1(v),DARK,YEL);for(let T=0;T<=3;T++)if(!(a&&T===z.T))tag(q,leftT(T),String(T),DARK,PUR);
  if(a){tag(q,soFrom(z.s),n1(z.s),SKY,INK,true);tag(q,rightT(BKR.southOb(z.v)),n1(z.v),YEL,INK,true);tag(q,leftT(z.T),String(z.T),PUR,INK,true)}},
 ...numQuiz({left:1,sum:BKR.south,eq:soEq,th:soTh,lo:-4,hi:3,vlo:-1,vhi:4,obWhere:z=>`숫자 0 자리(1칸)에서 ${kan(Math.abs(z.v)/2)} ${z.v>0?'수구':'코너'} 쪽에 있으`,landWhere:z=>`${say('왼쪽 위 코너')}${z.T?'에서 '+kan(z.T):''}`,landLab:T=>kan(T),back:z=>`${n1(BKR.south(z))}에서 출발 ${n1(z.s)}, 노란 공 ${n1(z.v)}${z.g?', 떨어진 0.5':''}을 빼면 도착 ${z.T}`}),
 guide:()=>`<div class="box"><h3>치는 순서</h3><ol><li>노란 공이 ${say('오른쪽 단쿠션')} 가까이 있을 때 씁니다.</li><li><b style="${BLU}">출발</b>, <b style="${GLD}">노란 공</b>, <b style="${VIO}">도착</b> 숫자 세 개를 읽어 더합니다.</li><li>더한 수가 <b class="c-red">당점 번호</b>입니다. 일출일몰과 같은 번호입니다.</li><li>점선이 쿠션에 들어가는 모양을 보고 <b>두께</b>를 정합니다.</li></ol></div>
 <div class="box"><h3>숫자 세 개 읽기</h3><ul><li><b style="${BLU}">출발(하늘색)</b>: 노란 공에서 수구를 지나 뒤로 쭉 그은 점선이 닿는 숫자입니다. ${say('왼쪽 아래 코너')}에서 3칸 되는 자리가 0입니다. 노란 공에서 멀어질수록 커집니다.</li><li><b style="${GLD}">노란 공(노란색)</b>: 노란 공 바로 옆 쿠션의 숫자입니다. ${say('오른쪽 위 코너')}에서 1칸 되는 자리가 0입니다.</li><li><b style="${VIO}">도착(보라색)</b>: 내 공이 빨간 공을 맞히기 직전에 닿는 쿠션의 숫자입니다. ${say('왼쪽 위 코너')}가 0이고 한 칸마다 1씩 커집니다.</li><li>노란 공이 쿠션에서 <b>한 칸 떨어져 있으면 0.5</b>를 뺍니다. 두 칸 넘게 떨어지면 쓰지 않습니다.</li></ul></div>
 <div class="box"><h3>두께 정하기</h3><p style="margin:0 0 8px">하늘색 점선이 노란 공 옆 쿠션에 <b>어떤 각도로 들어가는지</b>만 보세요. 똑바로 들어갈수록 얇게, 누워서 들어갈수록 두껍게 맞힙니다.</p>${thickTable([1,2,3,4],1)}<p style="margin:8px 0 0">더 누워 있어도 절반(4/8)을 넘기지 않습니다.</p><p style="margin:8px 0 0">왜 이렇게 하나요? 노란 공이 쿠션을 따라 옆으로 비켜나야, 돌아 나오는 내 공과 다시 부딪치지 않습니다.</p></div>
 <div class="box"><h3>당점 번호</h3>${dial(1)}<p style="margin:6px 0 0">0번은 12시이고, 번호가 1 커질 때마다 시계로 45분만큼 옆으로 갑니다. 더한 수가 0보다 작으면 반대쪽(역회전)입니다.</p></div>
 ${tipBox('12시 3팁',['번호가 달라도 늘 <b>3팁</b>, 가운데에서 가장 먼 자리입니다.','<b>부드럽게</b> 칩니다. 당구대를 두 번 반에서 세 번 지나는 세기입니다.'])}
 <div class="box"><h3>당점을 바꿔 다른 자리로 보내기</h3><ul><li>같은 배치라도 당점은 하나가 아닙니다. <b>두께는 그대로</b> 두고 당점만 바꾸면 세 번째로 맞는 자리가 옮겨 갑니다.</li><li>당점 <b>1번에 한 칸</b>입니다. 번호를 올리면 코너에서 멀어지고, 내리면 코너에 가까워집니다.</li><li>거꾸로 읽으면 쉽습니다. <b>도착 = 당점 번호 − 출발 − 노란 공</b>입니다. 출발 0, 노란 공 0이면 0번은 코너, 1번은 한 칸, 2번은 두 칸입니다.</li><li>−1번에서 4번까지만 씁니다. 그 밖의 자리는 이 배치로 보낼 수 없습니다.</li></ul></div>
 <div class="box"><h3>알아 둘 점</h3><ul><li>노란 공이 당구대 가운데에 있으면 맞지 않습니다. 그때는 <b>하프</b>나 <b>파이브 앤 하프</b>를 쓰세요.</li><li>이 앱에서 공을 굴려 보면 계산보다 <b>반 칸쯤 길게</b> 갑니다. 출발이 2, 3이면 더 길게 갑니다. 많이 어긋나는 배치는 이 화면에서 뺐습니다.</li></ul></div>`,
 src:[['양빵당구 긴 비껴치기 BEST5',V3,'24분 40초부터. 세 값의 자리, 두께, 떨어진 공, 예제'],['3C-Master','https://3c-master.com/systems/south','같은 식과 자리, 떨어진 한 칸에 −0.5, 세기']],srcNote:NOTE});
// ===== 볼 시스템 =====
const baG=z=>{const o={x:W-z.v/10*D,y:R+4+z.g*D};return{o,from:{x:o.x-z.s/4*(H+DF-o.y),y:H+DF},T:z.T/10,mid:1,near:2.2}};
// 점선을 노란 공 너머 쿠션까지 늘린 자리. 옆으로 센 칸은 여기서부터
const baTop=g=>({x:g.o.x+(g.o.x-g.from.x)*(g.o.y-R-4)/(g.from.y-g.o.y),y:R+4});
const baT=z=>BKR.tip(z.v,z.T),baEq=z=>FHU.eq(`${baT(z)}팁`,`(노란 공 ${z.v}`,`+ 도착 ${z.T})`,'÷ 5'),baCut=(z,[th,t])=>z.s===th?`두께 ${th}/8, ${tn(t)}`:`두께 ${z.s} − ${z.s-th} = ${th}/8, 팁 ${baT(z)} − ${z.s-th} = ${tn(t)}`;
const code=(th,t)=>th*10+t,lab=c=>`${Math.floor(c/10)}/8 ${tn(c%10)}`;
make({id:'bk-ball',per:10,altTip:tn,tag:'비껴치기 볼 시스템',name:'비껴치기 볼 시스템',head:'비껴치기 <b>볼 시스템</b>',sub:'옆으로 센 칸이 두께, 두 숫자의 합이 팁입니다.',near:'s',
 kiss:1,keys:{v:[5,10,15,20],T:[0,5,10],s:[1,2,3,4,5,6],g:[0,.25,.5,1]},z0:{v:10,T:0,s:2,g:0},ok:z=>BKR.cuts(z.s,baT(z)).length>0,
 geoOf:baG,ways:z=>BKR.cuts(z.s,baT(z)),line:z=>`옆으로 ${z.s}칸`,count:(q,g)=>{const t=baTop(g);if(g.o.y>R+5){q.line([g.o,t],SKY,2,[7,6]);q.line([g.o,{x:g.o.x,y:0}],YEL,2,[3,4])}q.line([t,{x:t.x,y:g.from.y}],'rgba(255,255,255,.75)',1.5,[4,5]);q.band([at(q,{x:t.x,y:g.from.y}),at(q,g.from)],'rgba(155,231,255,.8)')},askTip:'몇 팁?',tipBase:{clk:3},tipShow:t=>({dot:[t,0],text:t?`3시 ${t}팁`:'한가운데'}),
 learn:(z,w,lv)=>res(`(${z.v} + ${z.T}) ÷ 5 = ${baT(z)}팁`,z.s===w[0]?`옆으로 ${z.s}칸이라 두께 ${w[0]}/8`:`${z.s}칸 ${baT(z)}팁에서 ${z.s-w[0]}씩 줄여 ${w[0]}/8, ${tn(w[1])}`).replace('</div>',lv?` · ${KISS[lv].split(':')[0]}</div>`:'</div>'),
 calc:(z,[th,t])=>({read:[`옆으로 ${z.s}칸, 노란 공 ${z.v}, 도착 ${z.T}`,dots([BLU,`옆으로 ${z.s}칸`,(z.g?'점선을 노란 공 너머 쿠션까지 늘립니다. 그 자리에서':'노란 공에서')+' 맞은편 쿠션으로 곧게 건너간 자리부터, 점선이 닿는 자리까지 센 칸입니다. 하늘색 띠의 길이입니다.'],[GLD,`노란 공 ${z.v}`,z.g?'노란 공에서 쿠션으로 곧게 올라간 자리의 노란색 숫자입니다. 떨어진 거리는 더하거나 빼지 않습니다.':'노란 공 바로 옆 쿠션의 노란색 숫자입니다.'],[VIO,`도착 ${z.T}`,'내 공이 빨간 공을 맞히기 직전에 닿는 쿠션의 보라색 숫자입니다.'])],calc:[baEq(z),'노란색과 보라색 숫자를 더해 5로 나누면 팁입니다.'],thick:[`${th}/8`,`<span style="display:block;width:88px;margin:6px 0">${thick(th)}</span>`+(z.s===th?`옆으로 센 칸이 그대로 두께입니다. ${z.s}칸이라 ${th}/8, ${HOW[th]} 맞힙니다.`:`${z.s}칸이면 ${z.s}/8인데, 이렇게 두꺼우면 내 공이 휘어 멀리 빠집니다. 그래서 ${z.s-th}만큼 얇게 해서 ${th}/8로 칩니다.`)+(z.g?`<br>${KISS[kissOf(baG(z),th,t).lv]}`:'')],tip:[t?`3시 ${t}팁`:'무회전',z.s===th?(t?`공의 가운데 높이에서 오른쪽으로 ${t}팁 옮깁니다.`:'공의 한가운데를 칩니다.'):`두께를 ${z.s-th}만큼 줄였으니 팁도 ${z.s-th}만큼 줄입니다. ${baT(z)} − ${z.s-th} = ${t}입니다.`],land:[`3쿠션 ${kan(z.T/10)} (숫자 ${z.T})`]}),
 drag(k,p,d,shift){const g=baG(d);if(k==='o'){const y=(p.y-R-4)/D,g2=GAPS.map(a=>a[0]).reduce((a,b)=>Math.abs(b-y)<Math.abs(a-y)?b:a);if(g2!==d.g)shift('g',g2);shift('v',(W-p.x)/D*10)}else if(k==='r')shift('T',(W-85-p.x)/D*10);else if(p.y-g.o.y>D*.4)shift('s',4*(g.o.x-p.x)/(p.y-g.o.y))},
 rail(q,z,on){q.band([[q.X(W-2*D),q.Y(0)-q.o],[q.X(W-.5*D),q.Y(0)-q.o]],'rgba(255,216,77,.28)');q.band([[q.X(W-D),q.Y(H)+q.o],[q.X(W),q.Y(H)+q.o]],'rgba(227,184,255,.28)');if(on.bare)return;
  const a=on.all;for(const v of[5,10,15,20])if(!(a&&v===z.v))tag(q,topR(v/10),String(v),DARK,YEL);for(const T of[0,5,10])if(!(a&&T===z.T))tag(q,botR(T/10),String(T),DARK,PUR);
  if(a){tag(q,topR(z.v/10),String(z.v),YEL,INK,true);tag(q,botR(z.T/10),String(z.T),PUR,INK,true)}},
 deal(C){const{add,out,ways}=C,take=mixGap(C);const sums=[5,10,15].map(v=>take(a=>a.v===v&&a.s<=3&&baT(a)<=3)); // 3팁 안에서 풀리는 배치를 먼저 챙긴다
  for(let i=0;i<2;i++){const z=take(a=>a.s<=3&&!out.some(b=>b.s===a.s));add(z,{kind:'s',show:1,o:[1,2,3,4],lab:v=>v+'/8',ans:z.s,ask:'옆으로 센 칸이 두께입니다. 두께는?',why:`${z.g?'선을 쿠션까지 늘려서 세면 ':'흰 점선에서 하늘색 점선까지 '}${z.s}칸이므로 ${z.s}/8입니다.`})}
  {const z=take(()=>true);add(z,{kind:'v',o:ops(z.v,shuf([5,10,15,20]),5,5),ans:z.v,ask:'노란 공의 숫자는?',why:`${z.g?'곧게 올라간 쿠션 자리가 ':''}코너에서 ${kan(z.v/10)}이고 한 칸이 10이므로 ${z.v}입니다.`})}
  {const z=take(()=>true);add(z,{kind:'T',o:[0,5,10],ans:z.T,ask:'빨간 공을 맞히는 도착 숫자는?',why:`${say('오른쪽 아래 코너')}${z.T?`에서 ${kan(z.T/10)}`:''}이므로 ${z.T}입니다.`})}
  for(const z of shuf(sums))add(z,{kind:'sum',o:[0,1,2,3],lab:tn,ans:baT(z),ask:'몇 팁을 주나요?',why:baEq(z)+'입니다.'});
  for(let i=0;i<3;i++)shotQ({add,take,out,ways},i>0)},
 hard(C){const{add,out,ways}=C,take=mixGap(C);for(let i=0;i<2;i++){const z=take(a=>a.s>3&&ways(a).length>1&&!out.some(b=>b.kind==='split'&&b.v===a.v)),w=ways(z)[1];add(z,{kind:'split',w,o:[0,1,2,3],lab:tn,ans:w[1],ask:`두께를 ${w[0]}/8로 줄이면 회전은?`,why:`두께 ${z.s}에서 ${z.s-w[0]}을 뺐으니 ${baT(z)}팁에서도 ${z.s-w[0]} 빼서 ${tn(w[1])}입니다.`})} // 나눌 수 있는 배치가 적어 먼저 고른다
  for(let i=0;i<6;i++)shotQ({add,take,out,ways},i>1,1);
  for(let i=0;i<2;i++){const z=take(a=>!out.some(b=>b.kind==='land'&&b.T===a.T)),w=ways(z)[0];add(z,{kind:'land',o:[0,5,10],lab:v=>kan(v/10),ans:z.T,ask:`두께 ${w[0]}/8, ${tn(w[1])}이면 도착은?`,why:`${z.s===w[0]?'':`옆으로 ${z.s}칸이라 줄이기 전은 ${baT(z)}팁입니다. `}${baT(z)} × 5 − 노란 공 ${z.v} = 도착 ${z.T}입니다.`})}},
 guide:()=>`<div class="box"><h3>치는 순서</h3><ol><li>노란 공이 ${say('위 장쿠션')}에 붙어 있거나 <b>한 칸 안</b>에 있고, 수구가 <b>거의 맞은편</b>에 있을 때 씁니다.</li><li><b style="${BLU}">옆으로 몇 칸</b>인지 셉니다. 그 수가 <b class="c-red">두께</b>입니다. 2칸이면 2/8입니다.</li><li><b style="${GLD}">노란 공</b> 숫자와 <b style="${VIO}">도착</b> 숫자를 더해 <b>5로 나누면 팁</b>입니다. 10 + 0이면 2팁입니다.</li></ol></div>
 <div class="box"><h3>옆으로 몇 칸 세기</h3><ul><li>노란 공에서 맞은편 쿠션으로 <b>곧게</b> 건너갑니다. 당구대의 흰 점선입니다.</li><li>거기서 하늘색 점선이 닿는 자리까지 몇 칸인지 셉니다. <b style="${BLU}">하늘색 띠</b>의 길이입니다.</li></ul>${thicks([[1,'1칸'],[2,'2칸'],[3,'3칸']])}</div>
 <div class="box"><h3>숫자 두 개 읽기</h3><ul><li><b style="${GLD}">노란 공(노란색)</b>: 노란 공 바로 옆 쿠션의 숫자입니다.</li><li><b style="${VIO}">도착(보라색)</b>: 내 공이 빨간 공을 맞히기 직전에 닿는 쿠션의 숫자입니다.</li><li>둘 다 ${say('오른쪽')} 코너가 0이고 한 칸이 10입니다.</li></ul></div>
 <div class="box"><h3>노란 공이 쿠션에서 떨어져 있으면</h3><ul><li><b>두께와 팁은 그대로</b>입니다. 떨어진 거리를 더하거나 빼지 않습니다.</li><li><b style="${GLD}">노란 공</b> 숫자는 노란 공에서 쿠션으로 <b>곧게 올라간 자리</b>에서 읽습니다.</li><li><b style="${BLU}">옆으로 몇 칸</b>은 점선을 노란 공 너머 <b>쿠션까지 늘려서</b> 셉니다. 노란 공에서부터 세면 작게 나옵니다.</li><li><b>키스</b>를 조심합니다. 노란 공이 쿠션을 맞고 나와 내 공과 다시 부딪칠 수 있습니다. 키스가 나는 배치에는 ⚠ 표시와 노란 공이 가는 빨간 점선이 나옵니다.</li><li>4칸부터는 두께를 더 얇게 바꿔 키스를 피할 수 있는지 ⚠ 표시로 비교해 보세요.</li><li>이 부분은 강의에 없고, 앱의 물리 계산으로 확인한 것입니다. 실제 당구대에서는 키스가 나는 자리가 조금 다를 수 있습니다.</li></ul></div>
 <div class="box"><h3>4칸부터는 조금 얇게</h3><ul><li>절반(4/8)부터는 내 공이 휘어 멀리 빠집니다. 그래서 <b>3/8 아래로</b> 얇게 칩니다.</li><li>두께를 줄인 만큼 <b>팁도 똑같이</b> 줄입니다. 4/8 3팁이면 3/8 2팁입니다.</li></ul></div>
 ${tipBox('3시 3팁',['공의 <b>가운데 높이</b>에서 옆으로 1, 2, 3팁입니다. 반대쪽으로 돌릴 때는 9시입니다.','부드럽고 짧게 칩니다.'])}
 <div class="box"><h3>당점을 바꿔 다른 자리로 보내기</h3><ul><li>같은 배치라도 당점은 하나가 아닙니다. <b>두께는 그대로</b> 두고 당점만 바꾸면 세 번째로 맞는 자리가 옮겨 갑니다.</li><li><b>1팁에 반 칸</b>입니다. 팁을 늘리면 코너에서 멀어지고, 줄이면 코너에 가까워집니다.</li><li>거꾸로 읽으면 쉽습니다. <b>도착 = 팁 × 5 − 노란 공</b>입니다. 노란 공이 10이면 2팁은 코너, 3팁은 반 칸입니다.</li><li>무회전에서 3팁까지만 씁니다.</li></ul></div>
 <div class="box"><h3>알아 둘 점</h3><ul><li>세 시스템 가운데 앱에서 굴려 본 결과와 <b>가장 잘 맞습니다</b>. 차이는 평균 4분의 1칸 안팎입니다.</li><li>수구가 옆으로 멀리 있으면 <b>일출일몰</b>을 쓰세요.</li></ul></div>`,
 src:[['양빵당구 19강',V4,'기울기와 두께, 합을 5로 나누기, 두께와 팁을 같이 줄이는 까닭'],['양빵당구 짧은 비껴치기 BEST3',V2,'같은 숫자, 다른 시스템과 나눠 쓰는 구역']],srcNote:NOTE});
// 열 문제 가운데 넷은 떨어진 공. 키스가 나는 배치는 되도록 내지 않는다
function mixGap({take,ways,kiss}){let n=0;const t=f=>{const off=[1,2,4,2][n%4]%2===0;n++;return take(f,a=>(a.g>0)===off&&ways(a).every(w=>kiss(a,w).lv<2))};return t}
function shotQ({add,take,out,ways},big,adv){const z=take(a=>(big?a.s>3:a.s<=3)&&!out.some(b=>b.kind==='shot'&&b.s===a.s&&b.v===a.v)),w=ways(z)[0],a=code(...w),ok=ways(z).map(x=>code(...x)),bad=[];
 for(const h of[1,2,3])for(let t=0;t<=3;t++)if(!ok.includes(code(h,t))&&Math.abs(h-w[0])+Math.abs(t-w[1])<=2)bad.push(code(h,t));
 add(z,{kind:'shot',show:!adv,o:[a,...shuf(bad).slice(0,3)].sort((x,y)=>x-y),lab,ans:a,ask:adv?'숫자를 직접 읽고, 두께와 회전은?':'이 배치를 치는 두께와 회전은?',why:`옆으로 ${z.s}칸, ${baEq(z)}. ${baCut(z,w)}입니다.`})}
})();
