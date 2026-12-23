// ===== 파이브 앤 하프 배우기 · 5단계: 실전 배치 =====
// 적구가 있는 배치를 읽기(어디에 떨어뜨릴까) → 선(1쿠션) → 당점 순서로 풀고, 고른 값 그대로 물리 엔진으로 친다.
// 배치는 시스템대로 치면 득점하는 것만 미리 골라 두었다(만들기·검사: /mnt/project-files/five-and-half/makereal.js).
(()=>{
const ID='fh-real',N=10,PASS=7,TOL=1.5;
const{G,say,inv,el,PRI,aimPt,read,side,TIPS,by,off}=FHU;
// 종류: v = 세기(SPEEDS 번호), four = 4쿠션 라인 문제, ob = 빨간 공을 먼저 맞히는 문제(−1 뒤돌리기, 1 옆돌리기)
const KIND=[{t:'빈쿠션',v:2},{t:'빈쿠션 4쿠션',v:2,four:true},{t:'옆돌리기',v:3,ob:1},{t:'뒤돌리기',v:1,ob:-1}];
// [종류, 수구x,y, 빨간 공x,y, 노란 공x,y, 정답(3쿠션수 또는 4쿠션 라인), 보기]
const SET=[
[0,222,609,2223,1373,2392,1304,10,[5,10,20,25]],
[0,193,697,2253,1307,2331,1256,10,[5,10,20,25]],
[0,110,818,2431,1237,2426,1374,10,[10,20,25,30]],
[0,199,746,2259,1199,2126,1249,10,[5,10,15,30]],
[0,421,1225,2207,1363,2196,1268,15,[15,20,25,35]],
[0,613,1137,2022,1243,1994,1145,15,[5,10,15,20]],
[0,712,1338,1938,1085,1944,1180,15,[5,15,20,35]],
[0,415,1066,2009,1310,1908,1331,20,[20,25,30,35]],
[0,1588,829,2045,1235,2051,1355,20,[10,15,20,25]],
[0,851,1233,1956,1218,1869,1264,20,[15,20,25,35]],
[0,788,1164,2079,1257,2057,1361,20,[10,20,30,35]],
[0,1052,1120,1586,1188,1712,1167,25,[5,20,25,45]],
[0,541,1009,1595,1221,1700,1185,25,[5,10,15,25]],
[0,711,1023,1550,1368,1513,1193,35,[25,35,40,45]],
[0,1078,874,1393,1225,1438,1328,35,[25,30,35,40]],
[0,678,969,1254,1180,1153,1208,35,[25,30,35,45]],
[0,110,1036,1541,1359,1354,1071,35,[15,25,35,45]],
[0,534,946,1139,1164,1195,1283,40,[30,35,40,45]],
[0,679,874,1001,1219,1096,1166,40,[20,25,35,40]],
[0,189,1096,1190,1173,1254,1309,40,[20,35,40,45]],
[0,163,982,884,1250,1098,1164,40,[30,35,40,45]],
[1,631,1073,65,382,178,413,30,[20,30,40,50]],
[1,1010,955,177,546,161,346,30,[20,30,40,50]],
[1,884,1186,80,388,198,397,30,[20,30,40,50]],
[1,416,1297,44,659,71,561,40,[20,30,40,50]],
[1,714,1152,203,443,197,345,40,[20,30,40,50]],
[1,536,1268,308,623,361,779,40,[20,30,40,50]],
[1,526,643,148,729,78,796,50,[20,30,40,50]],
[1,535,704,287,907,424,898,50,[20,30,40,50]],
[2,1567,1160,1390,355,2302,1200,10,[10,15,20,30]],
[2,1647,988,1485,403,2268,1171,10,[5,10,15,25]],
[2,1674,1283,1574,695,1927,1126,15,[10,15,30,35]],
[2,1781,947,1704,410,2207,1279,15,[15,20,25,30]],
[2,1120,1219,1234,373,1925,1212,20,[10,20,25,40]],
[2,1544,1019,1550,452,1960,1232,20,[5,10,20,30]],
[2,588,966,693,530,1661,1173,25,[5,10,25,45]],
[2,1311,1344,1387,937,1558,1077,25,[15,20,25,40]],
[2,84,1208,326,792,1401,1261,35,[20,25,30,35]],
[2,886,1137,975,831,1122,1114,35,[20,25,35,45]],
[2,1059,1029,1315,518,1205,1211,40,[20,25,30,40]],
[2,966,1111,1325,504,1328,1290,40,[20,25,30,40]],
[3,934,1332,1454,1089,1770,1159,20,[5,20,35,40]],
[3,898,1255,1603,888,1734,1136,20,[20,30,35,40]],
[3,565,1357,1357,1107,1680,1191,25,[10,15,25,40]],
[3,807,1045,1778,644,1648,1201,25,[5,25,40,45]],
[3,1083,1040,1537,915,1704,1236,25,[5,15,25,45]],
[3,1110,855,1691,720,1284,1199,35,[20,25,35,40]],
[3,109,802,1257,726,1429,1312,35,[25,30,35,45]],
[3,354,1143,1273,970,1296,1193,35,[20,25,35,45]],
[3,132,952,1294,787,1337,1293,40,[20,25,30,40]],
[3,88,678,1153,623,1270,1308,40,[20,25,30,40]],
[3,497,860,1573,688,1334,1314,40,[20,25,30,40]],
];
const pick=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},r1=n=>Math.round(n),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const unpack=(a,i)=>({i,k:a[0],K:KIND[a[0]],w:{x:a[1],y:a[2]},r:{x:a[3],y:a[4]},y:{x:a[5],y:a[6]},T:a[7],o:a[8]});
const ruleTip=(q,s,T)=>q.K.four?FHR.tip4():FHR.tip(s,T);
const need=(q,s,T)=>q.K.four?FHR.aim4(s,T):FHR.aim3(s,T); // 출발 s에서 T로 보내는 1쿠션수
// 선이 지나는 점 b에서 T로 가는 1쿠션수
function solve(q,b,T){let lo=q.K.four?5:0,hi=85;const v=f=>{const r=read(b,f);return r?need(q,r.s,T)-f:NaN};if(!(v(lo)>=0&&v(hi)<=0))return null;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(v(m)>0)lo=m;else hi=m}return(lo+hi)/2}
// 빨간 공을 맞은 뒤의 길: want(맞는 순간의 수구 자리) = 가야 할 1쿠션수. 두께(3/4보다 얇게)를 훑어 그 선으로 나가는 겨냥각을 찾는다
function viaBall(q,want,tip){const[sd,vn]=off(by(tip)),o=q.r,p=q.w,a=Math.atan2(o.y-p.y,o.x-p.x),d=Math.hypot(o.x-p.x,o.y-p.y);
 const at=c=>{const ang=a+Math.asin(c*2*R/d),r=fast(p,ang,SPEEDS[q.K.v],sd,3-vn,[o],130,true,true);if(!r||r.first!==0||r.info.cushBefore||r.rails[0]!==0)return null;
  const g={x:r.info.ghost[0],y:r.info.ghost[1]};if((g.y-o.y)*q.K.ob<=0)return null;const f=want(g);if(f==null)return null;let hit=null,on=false;
  for(const[x,y]of r.path){if(!on){on=Math.hypot(x-g.x,y-g.y)<1;continue}if(y<R+1.5){hit=x;break}}if(hit==null)return null;
  const m=aimPt(f);return{e:hit-(g.x+(m.x-g.x)*(g.y-R)/(g.y-m.y)),ang,g,f}};
 let pr=null;for(let c=-.9;c<=.901;c+=.02){const z=Math.abs(c)<.2?null:at(c);if(z&&pr&&pr.e*z.e<=0&&Math.abs(pr.e-z.e)<250){let A=pr,ca=c-.02,cb=c,best=null;for(let i=0;i<8;i++){const m=(ca+cb)/2,M=at(m);if(!M)break;best=M;if(A.e*M.e<=0)cb=m;else{ca=m;A=M}}if(best&&Math.abs(best.e)<12)return best}pr=z}return null}
// 1쿠션 f로 가는 겨냥: ang = 큐 방향, g = 선이 지나는 점(빈쿠션은 수구, 적구 먼저면 맞는 순간의 수구 자리)
function line1(q,f,tip){if(q.K.ob)return viaBall(q,()=>f,tip);const a=aimPt(f);return{ang:Math.atan2(a.y-q.w.y,a.x-q.w.x),g:q.w,f}}
// T로 보내는 시스템 정답
function plan(q,T){if(!q.K.ob){const f=solve(q,q.w,T);if(f==null)return null;const s=read(q.w,f).s;return{f,s,g:q.w,tip:ruleTip(q,s,T),ang:line1(q,f).ang}}
 for(const tip of[...new Set([FHR.tip(50,T),'1:30','3:00'])]){const z=viaBall(q,g=>solve(q,g,T),tip);if(!z)continue;const s=read(z.g,z.f).s;if(ruleTip(q,s,T)===tip)return{f:z.f,s,g:z.g,tip,ang:z.ang}}return null}
const hitAll=(q,ang,tip)=>{const[sd,vn]=off(by(tip));return full({w:q.w,r:q.r,y:q.y},'w',ang,SPEEDS[q.K.v],sd,3-vn,130)};
const score=r=>r.ok&&r.second;
// 화면에 적는 숫자: 출발은 1, 보정은 0.5 단위로 반올림해 식이 딱 맞게
const show=(q,s,T)=>{const S=r1(s),c=q.K.four?r1(FHR.fix4(S)*2)/2:0;return{S,c,F:S-T+c}};
const eq=(q,s,T)=>{const{S,c,F}=show(q,s,T);return`출발 ${S} − ${q.K.four?'라인':'3쿠션'} ${T}${c?` ${c<0?'−':'+'} 보정 ${Math.abs(c)}`:''} = 1쿠션 ${F}`};
const spotName=(q,T)=>q.K.four?`4쿠션 ${T} 라인`:`3쿠션 ${T}`;
// 빈쿠션 4, 4쿠션 2, 옆돌리기 2, 뒤돌리기 2. 전에 틀린 배치를 먼저 넣는다
function deal(miss=[]){const out=[];[4,2,2,2].forEach((n,k)=>{const all=shuf(SET.map((a,i)=>i).filter(i=>SET[i][0]===k)),old=all.filter(i=>miss.includes(i)).slice(0,Math.ceil(n/2));out.push(...[...old,...all.filter(i=>!old.includes(i))].slice(0,n))});return out.map(i=>{const q=unpack(SET[i],i);q.A=plan(q,q.T);return q})}
const PART=[['read','읽기'],['line','선'],['tip','당점']],BACK={read:['fh-learn','1단계 숫자 자리'],line:['fh-line','2단계 선 찾기'],tip:['fh-tip','3단계 당점']};
registerSystem({
 id:ID,group:'파이브 앤 하프 배우기',name:'5단계 · 실전 배치',
 mount(strip,body,api){this.api=api;const d=api.data(ID);this.d=d;d.miss=d.miss||[];d.err=d.err||{read:0,line:0,tip:0};this.q=null;this.stop();this.demo(d.k||0);
  strip.innerHTML='<div class="box grow" id="fhBox"></div>';this.body=body;this.guide();FHU.noTip();
  strip.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset;
   if(a.kind){d.k=+a.kind;this.stop();this.demo(d.k);api.save();this.show()}
   else if(a.t)this.setT(+a.t);else if(a.df)this.move(+a.df);else if(a.k)this.shoot(a.k);
   else if(a.go==='fresh'){this.stop();this.demo(d.k||0);this.show()}
   else if(a.go==='demo'){const q=this.ex;this.roll(q,q.A.ang,q.A.tip,()=>{this.shown=true;this.show()});this.show()}
   else if(a.go==='quiz'){this.stop();this.q={list:deal(d.miss),i:0,ok:0,end:false,err:{read:0,line:0,tip:0}};this.begin();this.show()}
   else if(a.go==='learn'){this.stop();this.q=null;this.show()}
   else if(a.go==='line')this.lineOk();
   else if(a.go==='right'){const q=this.cur(),z=this.q;this.roll(q,q.A.ang,q.A.tip,()=>{z.right=true;this.show()});this.show()}
   else if(a.go==='next')this.next();
   else if(a.go&&a.go.startsWith('fh-'))FHU.go(a.go)};
  this.show()},
 stop(){if(this.play)cancelAnimationFrame(this.play.raf);this.play=null;this.trail=null},
 demo(k){const l=SET.map((a,i)=>i).filter(i=>SET[i][0]===k&&(!this.ex||this.ex.i!==i)),i=pick(l);this.ex=unpack(SET[i],i);this.ex.A=plan(this.ex,this.ex.T);this.shown=false},
 cur(){const z=this.q;return z?z.list[z.i]:this.ex},
 begin(){const z=this.q;Object.assign(z,{step:'read',T:null,f:null,L:null,tip:null,res:null,right:false,note:''})},
 // 세 공이 모두 움직이는 길을 그대로 재생한다
 roll(q,ang,tip,done){this.stop();const r=hitAll(q,ang,tip),n=r.frames.length,t0=performance.now(),me=this.play={r,i:0};let e=0;
  let end=n-1;{const w=r.frames;for(let i=n-1;i>0;i--)if(Math.hypot(w[i][0][0]-w[i-1][0][0],w[i][0][1]-w[i-1][0][1])>2.5){end=i;break}}
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){this.play=null;this.trail={r,i:end};done(r);return}
  GAME.snd('q',.5);const go=t=>{if(this.play!==me||curSys()!==this)return;me.i=clamp(Math.floor((t-t0)/16.5),0,end);for(;e<r.ev.length&&r.ev[e].f<=me.i;e++)GAME.snd(r.ev[e].k,r.ev[e].v);
   this.api.render();if(me.i<end)me.raf=requestAnimationFrame(go);else{this.play=null;this.trail={r,i:end};done(r)}};me.raf=requestAnimationFrame(go)},
 setT(T){const z=this.q;if(!z||z.step!=='read')return;z.T=T;z.step='line';const q=this.cur();z.my=plan(q,T);const f=(z.my||q.A).f;
  z.f=null;for(const v of shuf([14,-14]).concat(shuf([10,-10]),[7,-7,4,-4,0]))if(f+v>=2&&f+v<=80){const L=line1(q,Math.round((f+v)*2)/2,'2:30');if(L){z.f=L.f;z.L=L;break}}this.show()},
 setF(f){const z=this.q,q=this.cur();f=clamp(Math.round(f*2)/2,0,80);const L=line1(q,f,z.my?z.my.tip:'2:30');z.note=L?'':'빨간 공을 맞고 그 선으로는 나갈 수 없습니다.';if(L){z.f=f;z.L=L}},
 move(v){const z=this.q;if(!z||z.step!=='line')return;this.setF(z.f+v);this.show()},
 lineOk(){const z=this.q;if(!z||z.step!=='line')return;z.step='tip';z.note='';this.show()},
 shoot(tip){const z=this.q;if(!z||z.step!=='tip')return;const q=this.cur();z.tip=tip;z.step='roll';const L=line1(q,z.f,tip)||z.L,s=read(L.g,z.f).s;
  z.part={read:z.T===q.T,line:Math.abs(z.f-(z.my||q.A).f)<=TOL,tip:tip===ruleTip(q,s,z.T)};
  this.roll(q,L.ang,tip,r=>{z.res={ok:score(r)};z.step='done';const d=this.d;if(z.res.ok){z.ok++;d.miss=d.miss.filter(i=>i!==q.i)}else if(!d.miss.includes(q.i))d.miss.push(q.i);
   for(const[p]of PART)if(!z.part[p]){z.err[p]++;d.err[p]++}this.api.save();this.show()});this.show()},
 next(){const z=this.q,d=this.d;if(!z||z.step!=='done')return;this.stop();if(z.i+1>=z.list.length){z.end=true;d.tries=(d.tries||0)+1;d.best=Math.max(d.best||0,z.ok);if(z.ok>=PASS)d.passed=true;this.api.save()}else{z.i++;this.begin()}this.show()},
 tap(p){const z=this.q;if(!z||z.end||z.step!=='line'||p.y>D*1.1)return false;this.setF(FHR.first(clamp((W-p.x)/D,0,8)));this.show();return true},
 drag:{get(){return null},set(p){const s=curSys(),z=s.q;if(!z||z.step!=='line')return;s.setF(FHR.first(clamp((W-p.x)/D,0,8)));s.show()},done(){curSys().show()}},
 guide(){this.rot=!!geo.rot;this.body.innerHTML=`
   <div class="box"><h3>실전에서 푸는 순서</h3><ol>
    <li><b class="c-cyan">읽기</b>: 두 번째로 맞힐 공을 보고, 3쿠션 몇(또는 4쿠션 몇 라인)에 떨어뜨릴지 정합니다.</li>
    <li><b class="c-red">선</b>: 그 숫자가 나오는 선을 찾아 1쿠션을 정합니다.</li>
    <li><b class="c-gold">당점</b>: 3쿠션은 1시 반, 2시 반, 3시 가운데 고르고, 4쿠션은 2시 반으로 칩니다.</li></ol></div>
   <div class="box"><h3>적구를 먼저 맞힐 때</h3><ul><li>빨간 공에 맞는 순간의 수구 자리를 새 출발점으로 봅니다. 그 자리와 1쿠션을 잇는 선을 뒤로 늘려 출발수를 읽습니다.</li><li>두께는 고른 선에 맞춰 앱이 정합니다.</li></ul></div>
   <div class="box"><h3>내 기록</h3><div id="fhRec"></div></div>
   ${FHU.steps(ID)}
   <div class="box"><p style="font-size:13px;color:var(--mute);margin:0">시스템대로 치면 물리 엔진에서 득점하는 배치만 골랐습니다(테이블 보통). 세기는 빈쿠션 중간, 옆돌리기는 세게, 뒤돌리기는 조금 약하게 맞춰 두었습니다. 실제 당구대와는 조금 다를 수 있습니다.</p></div>`},
 show(){const d=this.d,z=this.q,box=el('fhBox');if(!box)return;const q=this.cur();
  this.api.setHead('파이브 앤 하프 <b>5단계</b>','읽고, 선을 찾고, 당점을 골라 칩니다.');
  const top=(ask,sub)=>`<div style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;font-size:13px;color:var(--mute)"><span>${z.i+1} / ${N}</span><div class="res" style="color:var(--ink)"><b>${ask}</b>${sub||''}</div><span>득점 ${z.ok}</span></div>`;
  const quit='<button class="sbtn" data-go="learn" style="width:100%">그만하기</button>';
  if(!z){const A=q.A,t=by(A.tip).t;
   box.innerHTML=`<div class="seg" role="group" aria-label="배치 종류">${KIND.map((k,i)=>`<button data-kind="${i}" aria-pressed="${q.k===i}" style="padding-left:2px;padding-right:2px">${k.four?'4쿠션':k.t}</button>`).join('')}</div>
    <div class="res" aria-live="polite" style="margin:8px 0;min-height:44px"><b>${eq(q,A.s,q.T)}</b>${q.K.ob?'빨간 공을 먼저 맞히고 ':''}${spotName(q,q.T)}${q.K.four?'으로':q.T%10?'로':'으로'} 보냅니다. 당점은 ${t} 3팁입니다.</div>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px"><button class="sbtn" data-go="fresh">다른 배치</button><button class="sbtn" data-go="demo">시범 치기</button><button class="sbtn" data-go="quiz" ${PRI}>${N}배치 풀기</button></div>`}
  else if(z.end){const ok=z.ok>=PASS,w=PART.map(([p,n])=>[z.err[p],p,n]).sort((a,b)=>b[0]-a[0])[0];
   box.innerHTML=`<div class="res" aria-live="polite"><b class="big ${ok?'c-gold':''}">${N}배치 중 ${z.ok}개 득점</b>${ok?'5단계를 통과했습니다.':`${PASS}개부터 통과입니다.`} 놓친 배치는 다음에 먼저 나옵니다.</div>
    <div class="stat" style="margin:8px 0">${PART.map(([p,n])=>`<div><b>${z.err[p]}</b><span>${n} 틀림</span></div>`).join('')}</div>
    ${w[0]>=2?`<button class="sbtn" data-go="${z.err.line===w[0]&&z.list.some(x=>x.K.four)&&w[1]==='line'?'fh-line':BACK[w[1]][0]}" style="width:100%;margin-bottom:6px">${BACK[w[1]][1]} 다시 연습하기</button>`:''}
    <div class="g2" style="margin-top:0"><button class="sbtn" data-go="learn">배치 보기</button><button class="sbtn" data-go="quiz" ${PRI}>다시 풀기</button></div>`}
  else if(z.step==='read')box.innerHTML=top(q.K.four?'4쿠션 몇 라인으로 보낼까요?':'3쿠션 몇에 떨어뜨릴까요?',q.K.ob?`${q.K.t}: 빨간 공을 먼저 맞히고 노란 공으로`:`${q.K.t}: 쿠션을 먼저 ${q.K.four?'네':'세'} 번 맞히고 두 공으로`)+`
    <div style="display:grid;grid-template-columns:repeat(${q.o.length},minmax(0,1fr));gap:6px;margin:8px 0">${q.o.map(v=>`<button class="sbtn" data-t="${v}" style="font-size:18px;font-weight:700;min-height:48px">${v}</button>`).join('')}</div>${quit}`;
  else if(z.step==='line'){const[L,Rr]=geo.rot?['▲','▼']:['◀','▶'];
   box.innerHTML=top(`${spotName(q,z.T)}${q.K.four?'으로':z.T%10?'로':'으로'} 가는 선을 맞추세요`,z.note||(q.K.four?'출발에 따른 보정까지 넣습니다':'출발수에서 1쿠션수를 뺀 값이 3쿠션수입니다'))+`
    <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:8px 0">${[[5,L+' 5'],[1,L+' 1'],[-1,'1 '+Rr],[-5,'5 '+Rr]].map(([v,t])=>`<button class="sbtn" data-df="${v}" aria-label="1쿠션수 ${v>0?'+':'−'}${Math.abs(v)}">${t}</button>`).join('')}</div>
    <div class="g2" style="margin-top:0">${quit}<button class="sbtn" data-go="line" ${PRI}>이 선으로</button></div>`}
  else if(z.step==='tip'||z.step==='roll')box.innerHTML=top(z.step==='roll'?'공이 구르는 중입니다':'당점을 고르면 바로 칩니다','모두 3팁')+`
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0">${TIPS.map(t=>`<button class="sbtn" data-k="${t.k}" ${z.step==='roll'?'disabled':''} aria-pressed="${z.tip===t.k}" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 8px;padding:4px;opacity:1"><canvas width="112" height="112" data-c="${t.k}" style="width:48px;height:48px;flex:none" aria-hidden="true"></canvas><b style="font-size:16px;white-space:nowrap">${t.t}</b></button>`).join('')}</div>${quit}`;
  else{const A=q.A,P=z.part,all=P.read&&P.line&&P.tip,said={read:[P.read,spotName(q,q.T)],line:[P.line,P.read?eq(q,A.s,q.T):P.line?'고른 자리로는 맞는 선':'고른 자리와 맞지 않는 선'],tip:[P.tip,P.read?`${by(A.tip).t}`:P.tip?'고른 자리로는 맞는 당점':'고른 자리와 맞지 않는 당점']};
   box.innerHTML=top(`<span class="${z.res.ok?'c-gold':'c-red'}">${z.res.ok?'득점':'빗나감'}</span>`,z.res.ok&&!all?'맞았지만 시스템과 다른 부분이 있습니다.':'')+`
    <div style="font-size:14px;line-height:1.5;margin:4px 0">${PART.map(([p,n])=>`<div><b class="${said[p][0]?'c-gold':'c-red'}">${said[p][0]?'✓':'✗'} ${n}</b> ${said[p][1]}</div>`).join('')}</div>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${quit}<button class="sbtn" data-go="right" ${this.play?'disabled':''}>정답대로 치기</button><button class="sbtn" data-go="next" ${PRI}>${z.i+1<N?'다음':'결과 보기'}</button></div>`}
  box.querySelectorAll('canvas[data-c]').forEach(c=>drawTipBall(c,COL.w,...off(by(c.dataset.c))));
  el('fhRec').innerHTML=d.tries?`<div class="stat"><div><b>${d.tries}</b><span>푼 횟수</span></div><div><b>${d.best}/${N}</b><span>최고</span></div><div><b>${d.passed?'통과':'아직'}</b><span>5단계</span></div></div><p style="margin:6px 0 0">지금까지 틀린 것: ${PART.map(([p,n])=>`${n} ${d.err[p]}`).join(', ')}</p>`:`<p>아직 푼 배치가 없습니다. ${N}배치 중 ${PASS}개를 득점하면 통과합니다.</p>`;
  this.api.render()},
 draw(g,h){if(!this.d||!this.ex)return;if(this.rot!==!!geo.rot){this.rot=!!geo.rot;setTimeout(()=>{if(curSys()===this&&el('fhBox')){this.guide();this.show()}})}
  const{X,Y,k}=h,z=this.q;if(z&&z.end)return;const q=this.cur(),A=q.A,{pill,nose,line,startBand,startTag}=FHU.paint(g,h),pl=this.play;
  const goal=(T,bg,fg)=>{const c=q.K.four?G.l:G.t,t=q.K.four?{g:'l',p:FHR.line4[T],out:true}:{g:'t',p:inv.third(T),out:true},a=c.at(t.p);g.strokeStyle=c.col;g.lineWidth=3;g.beginPath();g.arc(X(a.x),Y(a.y),9,0,7);g.stroke();nose(t);pill(t,String(T),bg||c.col,fg||'#15171a',true)};
  const num=(s,f,bg,fg)=>{const v=show(q,s,q.T);pill(inv.start(s),String(v.S),bg||G.sl.col,fg||'#15171a',true);pill({g:'f',p:inv.first(f)},String(v.F),bg||G.f.col,fg||'#15171a',true)};
  const aimLine=(L,f,col)=>{const m=read(L.g,f);if(!m)return null;line([m.q,L.g],'rgba(255,255,255,.4)',1.6,[6,6]);line([L.g,m.a],col,2.6);if(q.K.ob){line([q.w,L.g],col,2.6);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.5;g.beginPath();g.arc(X(L.g.x),Y(L.g.y),R*k,0,7);g.stroke()}startTag(m,L.g,[q.w,q.r,q.y]);return m};
  const handle=(f,col)=>{const x=X(W-inv.first(f)*D),y=Y(0);g.fillStyle=col;g.beginPath();g.moveTo(x,y+1);g.lineTo(x-8,y+15);g.lineTo(x+8,y+15);g.fill()};
  const way=(r,to,col)=>line(r.frames.slice(0,to+1).map(f=>({x:f[0][0],y:f[0][1]})),col,2.4);
  this.avoid=q.K.four?Object.values(FHR.line4).map(p=>({x:X(0)+20,y:Y(p*D)})):[];
  startBand(true);if(!pl&&this.trail)way(this.trail.r,this.trail.i,'rgba(255,255,255,.4)');
  if(pl)way(pl.r,pl.i,'rgba(255,255,255,.75)');
  else if(!z){aimLine(A,A.f,'#fff');num(A.s,A.f);goal(q.T)}
  else if(z.step==='line'||z.step==='tip'){aimLine(z.L,z.f,'#fff');handle(z.f,G.f.col);goal(z.T)}
  else if(z.step==='done'){if(!(z.part.read&&z.part.line)){const L=line1(q,z.f,z.tip)||z.L,m=read(L.g,z.f);line([L.g,m.a],'#ff6a5c',2.2,[9,6])}aimLine(A,A.f,'#5fe08a');if(z.T!==q.T)goal(z.T,'#d42a20','#fff');num(A.s,A.f,'#1f8a4c','#fff');goal(q.T,'#1f8a4c','#fff')}
  const at=pl?pl.r.frames[pl.i].map(([x,y])=>({x,y})):[q.w,q.r,q.y],ids=pl?pl.r.ids:['w','r','y'];
  ids.forEach((c,i)=>drawBall(g,X(at[i].x),Y(at[i].y),Math.max(R*k,7),COL[c]))},
 _t:{SET,KIND,unpack,plan,line1,hitAll,score,deal,ruleTip}
});
})();
