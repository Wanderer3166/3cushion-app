// ===== 샷의 기본: 같은 두께와 당점에서 샷에 따라 달라지는 길 =====
// 2026-12-28 추가(v2.11). 화면 틀은 dh.js의 LINEKIT, 길은 모두 engine.js의 full()로 계산한다(손으로 그린 길 없음).
// 근거
//  레슨 영상(말을 직접 확인): 양빵당구 misYsQIMYjQ(숏·롱 팔로우), jnJfxzhAkjQ(굴리기와 때리기: 때리면 크게 갈라지고 부드러우면 덜 갈라짐), 용사부 2hGC-ONXMLE(때리는 샷과 굴리는 샷)
//  물리: Alciatore 콜로라도 주립대. 세게 치면 접선으로 더 오래 간 뒤 휜다(FAQ speed), 큐와 공은 약 0.001초만 닿고 그 뒤의 큐 동작은 공에 영향이 없다(p=2546)
// 그래서 샷 = 당점 높이 + 세기. 밀어치기·롱·숏·스핀·끌어치기의 당점은 modes/game.js의 SHOTS와 같고, 끌어치기와 스핀샷의 세기만 세 쿠션을 돌 수 있게 5 → 7로 올렸다
const SHK=(()=>{
 const pwV=p=>1600*Math.pow(6,(p-1)/9); // modes/game.js의 세기 눈금과 같다
 // vn 상하 팁, sd 옆 팁(있으면 그 샷의 고유 값), pw 세기, soft: 같은 당점으로 견줄 때 상대를 약하게
 const S={pu:{nm:'밀어치기',vn:3,pw:4},lf:{nm:'롱 팔로우',vn:2,pw:7},sf:{nm:'숏 팔로우',vn:1,pw:4},hit:{nm:'때리기',vn:1,pw:8},dr:{nm:'끌어치기',vn:-2,pw:7,soft:1},sp:{nm:'스핀샷',vn:-1.5,sd:2.6,pw:7,soft:1},n:{nm:'일반 샷',vn:0,pw:5.5}};
 const KS=['pu','lf','sf','hit','dr','sp'],side=(k,sd)=>{const s=S[k];return Math.sign(sd)*Math.min(s.sd||Math.abs(sd),Math.sqrt(9-s.vn*s.vn))};
 // 두께 th/8로 맞는 겨냥각. dir −1이면 1적구의 왼쪽 면(진행 방향에서)을 맞힌다
 const aim=(b,o,th,dir)=>Math.atan2(o.y-b.y,o.x-b.x)+dir*Math.asin(2*R*(1-th/8)/Math.hypot(o.x-b.x,o.y-b.y));
 // 예제와 문제 배치: 샷, 두께, 맞히는 쪽, 옆 당점 쪽, 수구, 1적구, 2적구, 틀린 보기로 낼 샷(KS 번호).
 // 엔진으로 찾아 작은 오차를 24번 넣어 본 것: 그 샷은 55% 이상, 틀린 보기는 10% 이하, 일반 샷은 5% 이하로 득점한다
 const L=[
 ['pu',3,-1,1,1472,717,1481,307,159,1338,'12345'], ['pu',3,-1,-1,1208,990,820,1205,141,122,'12345'], ['pu',3,1,-1,1248,616,1299,911,128,79,'2345'],
 ['pu',3,-1,-1,1191,385,1502,305,2660,1332,'12345'], ['lf',3,1,-1,1972,668,1142,666,2349,739,'0245'], ['lf',3,1,-1,2548,533,1642,712,2515,907,'0245'],
 ['lf',4,-1,-1,2533,941,2371,460,2230,664,'02345'], ['lf',4,-1,-1,666,284,661,970,1779,550,'02345'], ['lf',3,1,1,233,1175,595,549,769,1049,'02345'],
 ['lf',3,-1,-1,1825,1022,1846,466,672,1115,'045'], ['lf',3,1,1,524,767,597,1104,2299,1025,'025'], ['lf',3,-1,1,2376,708,2085,603,2236,291,'0245'],
 ['sf',3,-1,-1,1544,535,1499,1174,2255,178,'045'], ['sf',3,-1,1,1660,276,2269,330,1177,1242,'0345'], ['sf',3,-1,1,1024,445,1326,329,2391,1213,'0345'],
 ['sf',3,1,1,707,214,653,887,1124,125,'01345'], ['sf',3,-1,1,1477,911,988,911,1320,140,'0345'], ['sf',4,-1,-1,405,800,429,236,1042,1295,'01345'],
 ['sf',3,-1,-1,821,1122,904,666,727,1275,'0345'], ['sf',3,-1,-1,447,1215,471,332,1070,1162,'01345'], ['hit',4,1,1,509,801,517,1209,2274,493,'0245'],
 ['hit',6,-1,-1,1013,1018,1332,220,687,1209,'01245'], ['hit',4,1,-1,891,556,610,1157,2659,98,'0245'], ['hit',4,1,-1,960,217,666,922,2758,117,'0245'],
 ['hit',5,-1,-1,1642,179,1798,1106,505,632,'01245'], ['hit',5,-1,-1,2564,188,2121,1101,1742,476,'01245'], ['hit',4,1,-1,598,778,1276,802,413,1090,'01245'],
 ['hit',4,-1,-1,986,782,635,528,2494,116,'01245'], ['dr',4,-1,-1,2439,898,2272,1191,1163,601,'0123'], ['dr',3,-1,-1,1887,343,2414,638,192,1206,'012'],
 ['dr',4,1,1,2116,481,1864,239,1475,814,'0123'], ['dr',4,-1,-1,2357,701,1989,1164,1356,582,'0123'], ['dr',3,-1,-1,1584,803,1359,1110,1920,561,'0123'],
 ['dr',3,-1,-1,2028,831,2186,410,1102,895,'0123'], ['dr',3,-1,-1,869,698,1059,240,2364,95,'0123'], ['dr',5,1,1,2147,850,2407,1243,720,307,'0123'],
 ['sp',4,-1,-1,1360,405,1607,225,966,726,'0123'], ['sp',4,1,1,2402,507,2253,192,1068,681,'012'], ['sp',4,-1,-1,2556,678,2208,1052,1516,501,'0123'],
 ['sp',4,-1,-1,1506,330,1226,577,2127,120,'0123'], ['sp',4,-1,-1,2298,590,1874,1234,1328,768,'0123'], ['sp',4,-1,-1,2080,273,1917,1070,1588,95,'0123'],
 ['sp',4,1,1,829,1010,1222,1199,568,400,'0123'], ['sp',4,-1,-1,1850,646,1536,1104,1669,432,'0123']];
 return{pwV,S,KS,side,aim,L}})();
if(typeof module!=='undefined')module.exports=SHK;
if(typeof registerSystem==='function')(()=>{
const{screen,pick,shuf}=LINEKIT,{S,KS,side,aim,pwV}=SHK,GRN='#5fe08a',YEL='#ffd84d',WHT='rgba(255,255,255,.85)',INK='#15171a',AWAY={x:-9000,y:-9000};
const TABS=[['sh-see','궤적 비교','같은 두께·당점'],['sh-use','예제·연습','어느 샷일까']];
const f1=v=>String(Math.round(v*10)/10);
// 당점 이름: 가운데 줄은 상단·하단, 옆이 섞이면 시각
const tipT=(sd,vn)=>{const t=Math.round(Math.hypot(sd,vn)*2)/2;if(!t)return'정중앙';if(!sd)return vName(vn);let h=Math.round(Math.atan2(sd,vn)/Math.PI*12)/2;if(h<=0)h+=12;return`${Math.floor(h)}시${h%1?' 반':''} ${f1(t)}팁`};
// ----- 한 번 친 장면 -----
const memo=new Map();
function sim(B,th,dir,sd,vn,pw){const key=[B.w.x,B.w.y,B.y.x,B.y.y,B.r.x,B.r.y,th,dir,sd,vn,pw].join();let z=memo.get(key);if(z)return z;
 const f=full(B,'w',aim(B.w,B.y,th,dir),pwV(pw),sd,3-vn,130),F=f.frames,mine=f.ev.filter(e=>e.i===0),h=mine.find(e=>e.k==='b'),c=mine.filter(e=>e.k==='c'),hit=h?h.f:0;
 const two=mine.find(e=>e.k==='b'&&f.ids[e.j]==='r'),P=F.map(q=>q[0]);
 // 어디까지 보일지: 두 번째 공을 맞히면 거기까지, 아니면 네 번째 쿠션이나 거의 멈출 때까지
 let end=two?Math.min(P.length-1,two.f):c[3]?c[3].f:P.length-1;if(!two&&!c[3]){const e=P[end];while(end>hit+1&&Math.hypot(P[end-1][0]-e[0],P[end-1][1]-e[1])<25)end--}
 const id=k=>f.ids.indexOf(k);z={P,hit,end,two,ok:f.ok,ev:f.ev,c,at:(k,n)=>{const i=Math.max(0,Math.min(F.length-1,Math.floor(n))),j=Math.min(F.length-1,i+1),t=Math.max(0,Math.min(1,n-i)),a=F[i][id(k)],b=F[j][id(k)];return Math.hypot(a[0]-b[0],a[1]-b[1])>400?{x:a[0],y:a[1]}:{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t}}};
 if(memo.size>400)memo.clear();memo.set(key,z);return z}
// 맞은 자리에서 50cm(못 미치면 멈춘 곳까지) 간 쪽이 겨냥 방향과 이루는 각
const spread=(z,B,th,dir)=>{const h=z.P[z.hit],q=z.P.slice(z.hit,z.end+1),p=q.find(p=>Math.hypot(p[0]-h[0],p[1]-h[1])>=500)||q[q.length-1],a=aim(B.w,B.y,th,dir),d=Math.atan2(p[1]-h[1],p[0]-h[0])-a;return Math.abs(Math.round(Math.atan2(Math.sin(d),Math.cos(d))*180/Math.PI))};
const cut=(z,n)=>z.P.slice(0,Math.max(1,Math.min(z.end,Math.floor(n)))+1);
// 되돌려 보기: a가 주인공, b는 1적구를 맞는 순간을 a에 맞춘다. slow면 맞은 직후를 느리게
function play(a,b,slow){const p=cut(a,a.end),V={n0:0,n1:a.end,pw:.5,ev:a.ev.filter(e=>e.f<=a.end),at:n=>a.at('w',n),rate:n=>slow?(n<a.hit?.8:n<a.hit+30?.28:1.25):n<a.hit?1:1.35,a,b};if(b)V.n1=Math.max(a.end,a.hit+b.end-b.hit);V.n1=Math.min(V.n1,a.hit+330);p.live=V;return p}
// ----- 그리기 -----
const pts=P=>P.map(([x,y])=>({x,y}));
function lineOf(q,z,n,col,w,dash){const P=cut(z,n);if(P.length>1)q.line(pts(P),col,w,dash)}
const endTag=(q,z,t,bg,fg,off)=>{const p=z.P[z.end];if(z.two)off=p[1]>H/2?-150:150; /* 맞힌 공을 가리지 않게 */q.tag(q.X(p[0]),q.Y(Math.max(110,Math.min(H-110,p[1]+(off||0)))),t,bg,fg)};
const gball=(q,b,c,al)=>drawBall(q.g,q.X(b.x),q.Y(b.y),Math.max(R*(q.X(1)-q.X(0)),7),c,{alpha:al});
// me.live가 있으면 구르는 중. 뒤로 지나온 길을 남기고, 견줄 수구는 흐리게 함께 굴린다
function scene(q,B,a,b,me,o){const V=me.rolling&&me.live&&me.live.a===a?me.live:null,red=B.r.x>0;
 if(V){const n=V.n,m=b?b.hit+n-a.hit:0;if(V.b&&b)lineOf(q,b,m,o.cb,2,o.db);lineOf(q,a,n,o.ca,3);if(V.b&&b&&m>0)gball(q,b.at('w',m),COL.w,.5);gball(q,a.at('y',n),COL.y);if(red)gball(q,a.at('r',n),COL.r);return}
 if(o.lines){if(b)lineOf(q,b,b.end,o.cb,2,o.db);lineOf(q,a,a.end,o.ca,3);
  const e=a.P[a.end],f=b&&b.P[b.end],near=b&&Math.hypot(e[0]-f[0],e[1]-f[1])<330,u=near?(e[1]<=f[1]?-130:130):0;if(b&&o.nb)endTag(q,b,o.nb,o.cb,INK,-u);if(o.na)endTag(q,a,o.na,o.ca,INK,u)}
 gball(q,B.y,COL.y);if(red)gball(q,B.r,COL.r)}
// 고르는 단추 여섯 개와 조건 단추 두 개를 한 덩어리로(ui2.js의 .sg2: 좁은 띠는 두 칸씩, 넓은 띠는 한 줄)
const btn=(attr,on,t,lab,x)=>`<button ${attr}${on==null?'':` aria-pressed="${on}"`}${lab?` aria-label="${lab}"`:''}${x?' class="x"':''}>${t}</button>`,seg=(L,b)=>`<div class="seg sg2" role="group" aria-label="${L}" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr))">${b.join('')}</div>`;
const NOTE='당구대 위의 길은 이 앱의 물리 엔진이 계산한 것입니다. 실제 당구대에서는 천과 공의 상태에 따라 다를 수 있으니, 숫자보다 샷끼리 어떻게 다른지를 보세요.';
const DR='https://drdavepoolinfo.com/',SRC=[['양빵당구, 숏 팔로우','misYsQIMYjQ','숏 팔로우와 롱 팔로우를 나누어 쓰는 법'],['양빵당구 레슨 97편','jnJfxzhAkjQ','굴리는 스트로크와 때리는 스트로크, 갈라지는 각'],['용사부 레슨','2hGC-ONXMLE','같은 상단에서 때리는 샷과 굴리는 샷'],['Dr. Dave, 세기와 수구의 길',DR+'FAQ/cue-ball-control/speed/','세게 치면 더 늦게 휘는 까닭(영어)'],['Dr. Dave, 큐를 길게 내미는 동작',DR+'?p=2546','큐와 공이 닿는 시간 약 0.001초(영어)']];
// 만든 화면에 되돌려 보기를 잇는다
const wire=()=>{const s=SYSTEMS[SYSTEMS.length-1],roll=s.roll;s.roll=function(p){this.live=p&&p.live;roll.call(this,p)};const stop=s.stop;s.stop=function(){this.rolling=false;this.live=null;stop.call(this)}};
// ===== 궤적 비교 =====
const B0={w:{x:2*D,y:2.6*D},y:{x:3.6*D,y:2.6*D},r:AWAY},THS=[3,4,5,6];
const one=(k,th,vs)=>{const s=S[k];return vs?sim(B0,th,-1,0,0,5.5):sim(B0,th,-1,s.sd||0,s.vn,s.soft?3:5.5)},shot=(k,th)=>sim(B0,th,-1,S[k].sd||0,S[k].vn,S[k].pw);
const vsName=(k,vs)=>vs||!S[k].soft?'일반 샷':'약하게'; // 끌어치기와 스핀샷은 세기가 모자랄 때와 견준다
const SAY={pu:['같은 당점을 부드럽게 밀면 일찍 앞으로 휘어 덜 갈라집니다.','중단으로 친 일반 샷보다 앞으로 크게 휘어 들어갑니다.'],
 lf:['같은 당점을 세게 밀면 옆으로 더 뻗은 뒤 늦게 휩니다.','처음에는 일반 샷처럼 뻗다가 뒤늦게 앞으로 휩니다.'],
 sf:['가볍게 굴리면 덜 갈라지고 짧게 갑니다.','일반 샷보다 덜 갈라지고 짧게 갑니다.'],
 hit:['세게 때리면 앞으로 구를 새 없이 옆으로 크게 갈라집니다.','상단을 쳐도 세게 때리면 중단만큼 옆으로 갈라집니다.'],
 dr:['세게 쳐야 역회전이 남아 뒤로 끌립니다. 약하면 가는 동안 풀립니다.','일반 샷은 옆으로, 끌어치기는 뒤로 갑니다.'],
 sp:['세게 치면 역회전이 남아 더 벌어지고, 약하면 풀려 덜 벌어집니다.','더 크게 벌어지고, 쿠션에서는 옆 회전으로 꺾입니다.']};
const NM=['pu','lf','hit','dr'];
screen({id:'sh-see',name:'샷의 기본 · 궤적 비교',tag:'샷 궤적 비교',basic:1,group:'샷의 기본',navName:'샷의 기본',tabs:TABS,head:'샷의 <b>궤적 비교</b>',sub:'같은 두께와 당점에서 샷에 따라 길이 달라집니다.',src:SRC,srcNote:NOTE,
 init(d){if(!S[d.k]||d.k==='n')d.k='pu';if(!THS.includes(d.th))d.th=5;d.vs=d.vs?1:0},
 path:d=>play(shot(d.k,d.th),one(d.k,d.th,d.vs),true),
 act(d,a){if(a.k){d.k=a.k;if(S[a.k].soft&&d.th<4)d.th=4}else if(a.th){const L=S[d.k].soft?THS.slice(1):THS;d.th=L[(L.indexOf(d.th)+1)%L.length]}else if(a.vs)d.vs=1-d.vs;else return false;return true},
 learn(d){const a=shot(d.k,d.th),b=one(d.k,d.th,d.vs),A=spread(a,B0,d.th,-1),C=spread(b,B0,d.th,-1);
  return`${seg('샷과 견줄 조건',[...KS.map(k=>btn(`data-k="${k}"`,k===d.k,S[k].nm)),btn('data-th="1"',null,`두께 ${d.th}/8`,`두께 8분의 ${d.th}, 누르면 바뀝니다`,1),btn('data-vs="1"',null,d.vs?'중단 비교':'같은 당점',`견줄 샷: ${d.vs?'중단으로 친 일반 샷':'같은 당점'}, 누르면 바뀝니다`,1)])}
  <div class="res" aria-live="polite" style="margin-top:6px"><b class="big">${A}° · ${vsName(d.k,d.vs)} ${C}°</b>${SAY[d.k][d.vs]}</div>`},
 grab:()=>null,drag(){},move:()=>null,base:[B0.w,B0.y],dir:()=>[B0.w,B0.y],
 tipOf:(d,it,r)=>{if(it)return it.tip&&(r||it.show)?{dot:it.tip,text:tipT(...it.tip)}:{text:it.tip?'당점은?':'생각해 보기'};const s=S[d.k];return{dot:[s.sd||0,s.vn],text:tipT(s.sd||0,s.vn)}},
 drawLearn(q,d,me){const a=shot(d.k,d.th),b=one(d.k,d.th,d.vs);scene(q,B0,a,b,me,{lines:true,ca:GRN,cb:WHT,db:[7,6],na:S[d.k].nm,nb:vsName(d.k,d.vs)});return{b:B0.w,key:'see'+[d.k,d.th,d.vs],soon:[cut(a,a.end),cut(b,b.end)],balls:[B0.y]}},
 drawQuiz(q,it,f,r,me){if(it.a&&(it.kind!=='ang'||r))scene(q,B0,it.a,it.b,me,it.solo?{lines:true,ca:GRN,cb:WHT,na:r?S[it.k].nm:''}:it.kind==='path'?{lines:true,ca:GRN,cb:WHT,db:[7,6],nb:'일반 샷',na:r?S[it.k].nm:''}:{lines:true,ca:GRN,cb:YEL,na:r?it.na:'초록',nb:r?it.nb:'노랑'});else gball(q,B0.y,COL.y);
  return{b:B0.w,key:'sq'+me.q.i,soon:it.a?[it.a,it.b].filter(Boolean).map(z=>cut(z,z.end)):[],balls:[B0.y]}},
 deal(){const out=[];
  // 1) 초록 길은 어떤 샷인가 (롱 팔로우와 때리기는 비슷해 함께 내지 않는다)
  for(const k of shuf([...NM])){const th=pick([5,6]),O=['pu',k==='hit'?'hit':k==='lf'?'lf':pick(['lf','hit']),'dr'],a=shot(k,th),b=sim(B0,th,-1,0,0,5.5);
   out.push({kind:'path',k,a,b,tip:[0,S[k].vn],o:[0,1,2],wd:1,lab:i=>S[O[i]].nm,ans:O.indexOf(k),path:play(a,b,true),ask:`두께 ${th}/8, 초록 길은 어떤 샷?`,why:`${S[k].nm}: ${SAY[k][1]}`})}
  // 2) 당점과 두께가 같고 세기만 다른 두 길
  for(const vn of shuf([2,0,-2])){const th=5,x=sim(B0,th,-1,0,vn,vn<0?3:4),y=sim(B0,th,-1,0,vn,vn<0?7:8),h=Math.random()<.5,a=h?y:x,b=h?x:y;
   out.push({kind:'two',a,b,tip:[0,vn],show:1,na:h?'세게':'약하게',nb:h?'약하게':'세게',o:[0,1],lab:i=>['초록','노랑'][i],ans:h?0:1,path:play(a,b,true),ask:'두께와 당점이 같습니다. 세게 친 길은?',why:vn>0?'상단은 세게 칠수록 늦게 휘어 바깥으로 돕니다.':vn<0?'하단은 세게 쳐야 역회전이 남아 뒤로 끌립니다.':'중단은 세게 칠수록 구르기 전에 부딪혀 크게 갈라집니다.'})}
  // 3) 원리
  const F=[['중단에서 덜 갈라지게 하려면?',['부드럽게','세게'],0,'부드럽게 치면 구르면서 부딪혀 앞으로 더 갑니다.'],['상단 샷이 더 늦게 휘게 하려면?',['부드럽게','세게'],1,'세게 칠수록 옆으로 더 뻗은 뒤에 휩니다.'],['1적구가 멀 때 끌어치려면?',['더 약하게','더 세게'],1,'가는 동안 역회전이 풀리므로 멀수록 세게 칩니다.'],['1적구를 맞고 뒤로 오게 하는 당점은?',['상단','중단','하단'],2,'하단을 치면 역회전이 남아 뒤로 끌립니다.'],['큐가 수구에 닿아 있는 시간은?',['0.001초','0.1초','1초'],0,'약 0.001초입니다. 그 사이의 세기와 닿은 자리가 길을 정합니다.']];
  for(const[ask,o,ans,why]of shuf(F).slice(0,3))out.push({kind:'fact',o:o.map((_,i)=>i),wd:1,lab:i=>o[i],ans,ask,why});
  return shuf(out)},
 // 심화: 견줄 길 없이 샷 4, 길을 보고 두께 3, 어느 샷이 더 갈라지나 3. 보기끼리는 길이나 각이 눈에 띄게 다른 것만
 hard(){const out=[],pt=(z,L)=>{let i=z.hit,s=0;for(;i<z.end&&s<L;i++)s+=Math.hypot(z.P[i+1][0]-z.P[i][0],z.P[i+1][1]-z.P[i][1]);return z.P[i]},gap=(a,b)=>Math.max(...[300,600,900].map(L=>{const p=pt(a,L),q=pt(b,L);return Math.hypot(p[0]-q[0],p[1]-q[1])}));
  for(const k of shuf([...KS]).slice(0,4)){let z=null;for(let i=0;i<30&&!z;i++){const th=pick(THS.slice(1)),a=shot(k,th),O=[k];for(const j of shuf(KS.filter(j=>j!==k)))if(O.length<4&&O.every(m=>gap(shot(m,th),shot(j,th))>170))O.push(j);if(O.length>2)z={th,a,O:shuf(O)}}if(!z)continue;const{th,a,O}=z;
   out.push({kind:'path',solo:1,k,th,O,a,b:null,tip:[S[k].sd||0,S[k].vn],o:O.map((_,i)=>i),wd:1,lab:i=>S[O[i]].nm,ans:O.indexOf(k),path:play(a,null,true),ask:`두께 ${th}/8, 이 길은 어떤 샷?`,why:`${S[k].nm}: ${SAY[k][1]}`})}
  const deg=(k,th)=>spread(shot(k,th),B0,th,-1),T3=[];for(const k of KS)for(const th of S[k].soft?THS.slice(1):THS){const o=(S[k].soft?THS.slice(1):THS).filter(t=>t===th||gap(shot(k,t),shot(k,th))>90);if(o.length>2)T3.push({k,th,o})}
  for(const{k,th,o}of shuf(T3).filter((z,i,A)=>A.findIndex(a=>a.k===z.k)===i).slice(0,3)){const a=shot(k,th);
   out.push({kind:'thk',solo:1,k,th,a,b:null,tip:[S[k].sd||0,S[k].vn],show:1,o,lab:v=>v+'/8',ans:th,path:play(a,null,true),ask:`${S[k].nm}${S[k].nm.endsWith('샷')?'으로':'로'} 친 길입니다. 두께는?`,why:`${S[k].nm}${S[k].nm.endsWith('샷')?'은':'는'} ${o.map(t=>`${t}/8에 ${deg(k,t)}°`).join(', ')} 갈라집니다.`})}
  for(let n=0;out.length<10&&n<300;n++){const th=pick(THS.slice(1)),[x,y]=shuf([...KS]),A=deg(x,th),C=deg(y,th);if(Math.abs(A-C)<12||out.some(q=>q.kind==='ang'&&q.O.includes(x)&&q.O.includes(y)))continue;const w=A>C?x:y,l=w===x?y:x,O=shuf([w,l]),a=shot(w,th),b=shot(l,th);
   out.push({kind:'ang',k:w,th,O,a,b,na:S[w].nm,nb:S[l].nm,tip:[S[w].sd||0,S[w].vn],o:[0,1],wd:1,lab:i=>S[O[i]].nm,ans:O.indexOf(w),path:play(a,b,true),ask:`두께 ${th}/8, 더 크게 갈라지는 샷은?`,why:`${S[w].nm} ${Math.max(A,C)}°, ${S[l].nm} ${Math.min(A,C)}°입니다.`})}
  return shuf(out)},
 guide:()=>`<div class="box"><h3>길을 정하는 것</h3><p>큐가 공에 닿아 있는 시간은 약 <b>0.001초</b>입니다. 공은 그 순간의 <b class="c-red">세기, 닿은 자리, 겨냥 방향</b>만 받고 떠납니다. 밀어치기나 때리기 같은 이름은 그 값을 만들어 내는 팔의 동작입니다.</p><p>그래서 두께와 당점이 같아도 <b>세기가 다르면 길이 달라집니다.</b> 큐를 앞으로 길게 내밀 때 길이 바뀐다면, 세기가 달라졌거나 팔이 움직이며 실제로 닿은 자리가 바뀐 것입니다.</p></div>
 <div class="box"><h3>수구가 휘는 까닭</h3><ul><li>1적구를 맞은 수구는 먼저 옆으로 갈라지고, 남아 있던 <b>회전</b>이 천을 붙잡아 길을 휘게 합니다.</li><li>앞으로 구르던 공은 앞으로 휘고, 역회전이 남은 공은 뒤로 휩니다. 회전이 없으면 거의 곧게 갑니다.</li><li>세게 칠수록 옆으로 더 멀리 간 뒤에 휩니다.</li></ul></div>
 <div class="box"><h3>샷마다 다른 점</h3><ul><li><b>일반 샷</b>: 중단, 중간 세기. 견주는 기준입니다.</li><li><b>밀어치기</b>: 상단 3팁을 부드럽게. 맞자마자 앞으로 휘어 1적구를 따라 들어갑니다.</li><li><b>롱 팔로우</b>: 상단 2팁을 세게. 넓게 뻗은 뒤 늦게 휘고 멀리 갑니다.</li><li><b>숏 팔로우</b>: 상단 1팁을 짧고 가볍게. 처음부터 굴러가 덜 갈라집니다. 가까운 공에 편합니다.</li><li><b>때리기</b>: 상단 1팁을 빠르게 탁. 크게 갈라져야 할 때 씁니다. 끊어치기라고도 합니다.</li><li><b>끌어치기</b>: 하단 2팁. 역회전이 남아야 하므로 1적구가 멀수록 세게 칩니다.</li><li><b>스핀샷</b>: 절반 이상 두께에 4시(8시) 3팁. 옆으로 벌어진 뒤 쿠션에서 옆 회전으로 꺾입니다.</li></ul></div>
 <div class="box"><h3>화면 보는 법</h3><ul><li><b>초록 선</b>이 고른 샷, <b>하얀 점선</b>이 견주는 샷입니다.</li><li>큰 숫자는 1적구를 맞고 50cm 갔을 때 겨냥 방향에서 <b>갈라진 각도</b>입니다.</li><li>「같은 당점」은 두께와 당점을 똑같이 두고 세기만 바꿔 견줍니다. 한 번 누르면 중단으로 친 일반 샷과 견줍니다.</li><li>「치기」를 누르면 두 공이 맞는 순간을 맞춰 함께 구르고, 맞은 직후는 느리게 보입니다.</li></ul></div>`});
wire();
// ===== 예제와 연습 =====
const LAY=SHK.L.map(([k,th,dir,sg,a,b,c,d,e,f,no])=>({k,th,dir,sg,no:[...no].map(i=>KS[i]),B:{w:{x:a,y:b},y:{x:c,y:d},r:{x:e,y:f}}}));
const EX=KS.map(k=>LAY.find(z=>z.k===k));
const hitBy=(z,k)=>{const sd=side(k,z.sg*1.5);return sim(z.B,z.th,z.dir,sd,S[k].vn,S[k].pw)};
const mirror=(z,x,y)=>{const m=p=>({x:x?W-p.x:p.x,y:y?H-p.y:p.y}),t=x!==y?-1:1;return{...z,dir:z.dir*t,sg:z.sg*t,B:{w:m(z.B.w),y:m(z.B.y),r:m(z.B.r)}}};
const WHY={pu:'앞으로 일찍 휘어야 길이 맞습니다.',lf:'넓게 뻗은 뒤 늦게 휘어야 합니다.',sf:'덜 갈라지고 가볍게 굴러야 합니다.',hit:'옆으로 크게 갈라져야 합니다.',dr:'뒤로 끌려야 합니다.',sp:'옆으로 벌어져 쿠션에서 옆 회전을 받아야 합니다.'};
const result=(z,k)=>z.ok?`${S[k].nm}: 득점`:`${S[k].nm}: ${z.two?'쿠션 부족':'빗나감'}`;
screen({id:'sh-use',name:'샷의 기본 · 예제와 연습',tag:'샷 예제·연습',basic:1,group:'샷의 기본',navName:'샷의 기본',tabs:TABS,head:'샷의 <b>예제와 연습</b>',sub:'같은 배치, 같은 두께에서 샷만 바꿔 쳐 봅니다.',src:SRC,srcNote:NOTE,
 init(d){if(!(d.e>=0&&d.e<EX.length))d.e=0;if(!S[d.k])d.k=EX[d.e].k},
 path:d=>play(hitBy(EX[d.e],d.k),null,false),
 act(d,a){if(a.e!=null){d.e=+a.e;d.k=EX[d.e].k}else if(a.k)d.k=a.k;else return false;return true},
 learn(d){const z=EX[d.e],r=hitBy(z,d.k),me=curSys();
  return`${seg('예제와 칠 샷',[...EX.map((_,i)=>btn(`data-e="${i}"`,i===d.e,i+1,`예제 ${i+1}`)),...[z.k,'n'].map(k=>btn(`data-k="${k}"`,k===d.k,S[k].nm,'',1))])}
  <div class="res" aria-live="polite" style="margin-top:6px"><b class="big">${me.shown?result(r,d.k):`예제 ${d.e+1} · 두께 ${z.th}/8`}</b>${WHY[z.k]}</div>`},
 grab:()=>null,drag(){},move:()=>null,base:[EX[0].B.w,EX[0].B.y],dir(d,it){const z=it||EX[(d||curSys().d).e];return[z.B.w,z.B.y]},
 tipOf:(d,it,r)=>{const z=it||EX[d.e],k=it?it.k:d.k;if(it&&!r)return{text:'어느 샷?'};const sd=side(k,z.sg*1.5);return{dot:[sd,S[k].vn],text:tipT(sd,S[k].vn)}},
 drawLearn(q,d,me){const z=EX[d.e],a=hitBy(z,d.k),b=hitBy(z,d.k==='n'?z.k:'n');scene(q,z.B,a,me.shown?b:null,me,{lines:me.shown,ca:d.k==='n'?YEL:GRN,cb:WHT,db:[7,6],na:S[d.k].nm});return{b:z.B.w,key:'use'+[d.e,d.k],soon:[a,b].map(z=>cut(z,z.end)),balls:[z.B.y,z.B.r]}},
 drawQuiz(q,it,f,r,me){const mine=r&&!r.ok?hitBy(it,it.O[r.a]):null;scene(q,it.B,it.sim,mine,me,{lines:!!r&&me.shown,ca:GRN,cb:'#ff9d94',db:[7,6],na:S[it.k].nm,nb:mine?S[it.O[r.a]].nm:''});return{b:it.B.w,key:'uq'+me.q.i+!!r,soon:r?[it.sim,mine].filter(Boolean).map(z=>cut(z,z.end)):[],balls:[it.B.y,it.B.r]}},
 deal(){return this.mix(2)},hard(){return this.mix(3)}, // 심화는 보기 넷
 mix(nb){const out=[],ks=shuf([...KS,...shuf([...KS]).slice(0,4)]),used=new Set();
  for(const k of ks){const L=shuf(LAY.filter(z=>z.k===k&&!EX.includes(z)&&!used.has(z)));let done=false;for(const z0 of L){for(const[x,y]of shuf([[0,0],[1,0],[0,1],[1,1]])){const z=mirror(z0,!!x,!!y),a=hitBy(z,k);if(!a.ok)continue;const bad=shuf(z.no.filter(j=>!hitBy(z,j).ok));if(bad.length<nb)continue;
    const O=shuf([k,...bad.slice(0,nb)]);used.add(z0);out.push({...z,kind:'use',O,sim:a,o:O.map((_,i)=>i),wd:1,lab:i=>S[O[i]].nm,ans:O.indexOf(k),path:play(a,null,false),ask:`두께 ${z.th}/8로 득점하는 샷은?`,why:`${S[k].nm}: ${WHY[k]}`});done=true;break}if(done)break}}
  return out},
 guide:()=>`<div class="box"><h3>예제 여섯 개</h3><p>번호마다 배치와 두께가 정해져 있습니다. <b class="c-red">그 샷</b>과 <b>일반 샷</b>을 번갈아 쳐 보세요. 두께가 같아도 한쪽만 득점합니다.</p><ol>${EX.map(z=>`<li><b>${S[z.k].nm}</b>, 두께 ${z.th}/8: ${WHY[z.k]}</li>`).join('')}</ol></div>
 <div class="box"><h3>연습 문제</h3><ul><li>배치와 두께를 보고 득점하는 샷을 고릅니다. 세 샷 가운데 하나만 득점합니다.</li><li>수구가 1적구를 맞고 <b>덜 갈라져야</b> 하면 밀어치기나 숏 팔로우, <b>크게 갈라져야</b> 하면 때리기, <b>뒤로 와야</b> 하면 끌어치기를 먼저 떠올립니다.</li><li>틀리면 고른 샷의 길이 분홍 점선으로 함께 나옵니다.</li></ul></div>
 <div class="box"><h3>알아 둘 점</h3><ul><li>모든 샷에 옆 당점을 같은 쪽으로 1팁 반 줍니다. 밀어치기는 상단 끝을 치므로 옆 당점이 없고, 스핀샷은 4시(8시) 3팁입니다.</li><li>실제 경기에서는 두께도 함께 조절합니다. 여기서는 샷의 차이만 보려고 두께를 묶어 두었습니다.</li></ul></div>`});
wire();
})();
