// ===== 대회전 라인: 회전(파이브 앤 하프)과 무회전 =====
// 자리 단위 p = 오른쪽 아래 코너에서의 칸 수. +는 오른쪽 단쿠션 위로, −는 아래 장쿠션 왼쪽으로.
// 근거(레슨 영상의 말과 화면을 직접 확인, 2026-12-24)
//  회전: 라인 = 출발 − 1쿠션, 6쿠션 자리 20·30·50 = 2칸·1칸·코너 (뽠주TV n1enVmHY2S4, 달달한 30점 kq9tWL33Wzk), 50부터 10에 반 칸 (김빠따 aWEvKcO8yhs, 70은 뽠주TV도 같음)
//  무회전 장쿠션 먼저: 코너 겨냥, 출발 40 = 코너, 5마다 반 칸 (쫑프로 T_x7Wkt2RCM)
//  무회전 단쿠션 먼저: 장쿠션 2 : 단쿠션 1 이면 코너 (양빵당구 vWL5QSzjm6c, 달달한 30점 6q68CPi9oZI, 표은호 ggaFKTppc6s)
const DHR=(()=>{
 const mix=(T,v)=>{let i=T.findIndex(t=>t[0]>=v);i=i<0?T.length-1:Math.max(1,i);const a=T[i-1],b=T[i];return a[1]+(v-a[0])*(b[1]-a[1])/(b[0]-a[0])};
 return{
  LS:[20,30,50,60,70],
  spot:L=>mix([[20,-2],[30,-1],[50,0],[60,.5],[70,1]],L),       // 회전 6쿠션 자리
  five:L=>mix([[20,0],[30,.9],[50,2.1],[70,2.7]],L),            // 회전 5쿠션 자리: 왼쪽 위 코너에서 위 장쿠션으로 (그림용)
  aim:(s,L)=>s-L,
  plain:s=>(s-40)/10,                                           // 무회전으로 코너를 칠 때의 6쿠션 자리, 출발 40~60
  half:p=>p/2                                                   // 무회전 단쿠션 먼저: 출발 p칸이면 1쿠션 p/2칸
 }})();
if(typeof module!=='undefined')module.exports=DHR;
if(typeof registerSystem==='function')(()=>{
const N=10,PASS=8,POW=7000; // POW: 여섯 쿠션까지 도는 세기(엔진 눈금)
const{el,PRI,aimPt,startPt,read,ballOn,firstNum,startNum,aimFrom,grab,inv,TIP}=FHU;
const say=FHU.say;
const pick=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),near=(a,v)=>a.reduce((x,y)=>Math.abs(y-v)<Math.abs(x-v)?y:x);
const kan=p=>{const n=Math.round(Math.abs(p)*10)/10,i=Math.floor(n);return n-i===.5?(i?i+'칸 반':'반 칸'):n+'칸'};
const where=p=>Math.abs(p)<.05?say('오른쪽 아래 코너'):`${say(p<0?'아래 장쿠션':'오른쪽 단쿠션')}, 코너에서 ${kan(p)}`;
// 6쿠션 자리의 공 중심
const land=p=>p<=0?[clamp(W+p*D,R,W-R),H-R]:[W-R,clamp(H-p*D,R,H-R)];
const ro=t=>{const c=t.charCodeAt(t.length-1)-0xAC00,j=c%28;return t+(c>=0&&j&&j!==8?'으로':'로')};
// 엔진 길에서 n번째 쿠션까지. 레일 순서가 다르면 null
function route(b,a,tip,order){const r=fast(b,Math.atan2(a.y-b.y,a.x-b.x),POW,tip[0],3-tip[1],[],130,true,true);if(!r||r.rails.slice(0,order.length).join('')!==order)return null;
 const e=1.5,out=[r.path[0]];let n=0,last=null;for(const p of r.path.slice(1)){out.push(p);if(p[0]<R+e||p[0]>W-R-e||p[1]<R+e||p[1]>H-R-e){if(!last||Math.hypot(last[0]-p[0],last[1]-p[1])>5)n++;last=p;if(n===order.length)return out}}return null}
// 회전: 2쿠션까지는 엔진, 3쿠션 날(FHR.land)·4쿠션(FHR.spot4)·5쿠션·6쿠션은 자료의 자리를 잇는다
const spinPath=(b,s,f,L=s-f,any)=>{const P=route(b,aimPt(f),TIP(),'01');if(!P||!any&&(L<20||L>70))return null;
 return[...P,[W-inv.third(FHR.land(L))*D,H-R],[R,clamp(FHR.spot4(L)*D,R,H-R)],[clamp(DHR.five(L)*D,R+2,W-R),R],land(DHR.spot(L))]};
const longPath=(b,s)=>{const P=route(b,aimPt(0),[0,3],'01230');return P&&[...P,land(DHR.plain(s))]};
// 단쿠션 먼저: 아래 장쿠션 출발 p칸(오른쪽 아래 코너에서), 오른쪽 단쿠션 1쿠션 k칸
const pStart=p=>({x:W-p*D,y:H+DF}),pAim=k=>({x:W+DF,y:H-k*D});
const shortPath=(b,k)=>{const P=route(b,pAim(k),[0,3],'1032');return P&&[...P,[W-R,R]]};
// 고른 선으로 쳤을 때(v2.32). 회전: 그 선의 라인으로 들어오는 마지막 길. 무회전: 엔진에서 정답 선과 비교해 4쿠션 뒤의 방향이 달라진 만큼 돌린다
const spinHit=(it,f)=>{const m=read(it.b,f),p=m&&spinPath(it.b,m.s,f,m.s-f,true);if(!p)return{ok:false};const r=FHU.ray(p[p.length-2],p[p.length-1],land(DHR.spot(it.L)));return{ok:!!r.pts.hit,path:[...p.slice(0,-2),...r.pts]}};
const tailP=(b,k)=>{const P=route(b,pAim(k),[0,3],'1032'),Q=P&&(route(b,pAim(k),[0,3],'10320')||route(b,pAim(k),[0,3],'10321'));if(!Q)return null;const a=P[P.length-1],z=Q[Q.length-1];return{P,a,t:Math.atan2(z[1]-a[1],z[0]-a[0])}};
const shortHit=(it,k)=>{const A=tailP(it.b,it.k),B=tailP(it.b,k),o=[W-R,R];if(!A||!B)return{ok:false};const t=Math.atan2(o[1]-A.a[1],o[0]-A.a[0])+B.t-A.t,r=FHU.ray(B.a,[B.a[0]+Math.cos(t)*D,B.a[1]+Math.sin(t)*D],o);return{ok:!!r.pts.hit,path:[...B.P.slice(0,-1),...r.pts]}};
const GOLD='rgba(255,216,77,.95)'; // 맞았지만 가장 정확한 선은 아닐 때 고른 선의 색
const onP=(p,k,u)=>{const q=pStart(p),a=pAim(k);return{x:q.x+(a.x-q.x)*u,y:q.y+(a.y-q.y)*u}};
const inside=b=>b.x>R+6&&b.x<W-R-6&&b.y>R+6&&b.y<H-R-6;
const place=(mk,from=.04)=>{for(let u=from;u<.6;u+=.01){const b=mk(u);if(b&&inside(b))return b}return null};
const pBack=(b,k)=>{const a=pAim(k),u=(H+DF-b.y)/(b.y-a.y);return u>0?(W-(b.x-(a.x-b.x)*u))/D:null}; // 1쿠션 k와 수구를 잇는 선의 출발 칸
const zero=(v,lo,hi)=>{const a=v(lo),b=v(hi);if(a==null||b==null||a*b>0)return null;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(v(m)*a>0)lo=m;else hi=m}return(lo+hi)/2};
const pSolve=b=>zero(k=>{const p=pBack(b,k);return p==null?-99:k-p/2},.3,3.9);
const sSolve=(b,L)=>zero(f=>{const r=read(b,f);return r?r.t-L:null},0,70);
const TABS=[['dh-spin','회전','파이브 앤 하프'],['dh-plain','무회전','코너 라인']];
const nav=(now,tabs)=>{const e=el('dhNav');if(e)e.innerHTML=tabs.map(([id,a,b])=>`<button ${id===now?'aria-current="page"':''} data-tab="${id}" style="min-height:40px;padding:0 4px;border-radius:8px;border:${id===now?'3px solid var(--acc)':'1px solid var(--line,rgba(128,128,128,.4))'};background:${id===now?'var(--card,transparent)':'transparent'};color:${id===now?'var(--ink)':'var(--mute)'};font-size:14px;font-weight:${id===now?800:600};cursor:pointer">${a}<span class="m"> · ${b}</span>${(st.sd[id]||{}).passed?' ✓':''}</button>`).join('')};
// ----- 그리기 -----
const DARK='rgba(12,16,24,.86)';
function kit(g,h){const u=FHU.paint(g,h),{X,Y,k,fr}=h,{fs}=u,obs=[];
 const tag=(x,y,t,bg,fg,big,x0)=>{const sm=big>0&&big<1,f=sm?fs*big:big?fs*1.15:fs,F=`800 ${f}px "Noto Sans KR",sans-serif`;g.font=F;const w=Math.max(f*(sm?1.2:1.5),g.measureText(t).width+f*(sm?.35:.6)),hh=f*1.35,a=geo.rot?hh/2:w/2,b=geo.rot?w/2:hh/2;if(x0!=null)x=x0+a;/* x0: 왼쪽 끝을 여기에 맞춘다(틀의 포인트를 가리지 않게) */x=clamp(x,X(0)-fr+a+1,X(W)+fr-a-1);y=clamp(y,Y(0)-fr+b+1,Y(H)+fr-b-1);/* 틀 밖으로 잘리지 않게 */
  u.note(x,y,w,hh);u.pen(()=>{g.save();g.font=F;g.textAlign='center';g.textBaseline='middle';g.translate(x,y);FHU.turn(g);g.fillStyle=bg;g.beginPath();g.roundRect?g.roundRect(-w/2,-hh/2,w,hh,hh*.4):g.rect(-w/2,-hh/2,w,hh);g.fill();g.fillStyle=fg;g.fillText(t,0,f*.04);g.restore()},[x,y,w,hh,bg===DARK?1:0]);obs.push({x:(x-X(0))/k,y:(y-Y(0))/k});return x+a};
 const o=fr*.5;
 // 틀 위의 숫자. e: b 아래, r 오른쪽 / p는 오른쪽 아래 코너에서의 칸 수
 const rim=(e,p,t,col,on)=>tag(e==='b'?X(W-p*D):X(W)+o,e==='b'?Y(H)+o:Y(H-p*D),t,on?col:DARK,on?'#15171a':col,on);
 const six=(L,on)=>{const p=DHR.spot(L);if(p===0)tag(X(W)+o*.7,Y(H)+o*.7,String(L),on?'#e3b8ff':DARK,on?'#15171a':'#e3b8ff',on);else rim(p<0?'b':'r',Math.abs(p),String(L),'#e3b8ff',on)};
 const band=(P,col)=>{g.save();g.strokeStyle=col;g.lineWidth=fr*.5;g.lineCap='round';g.lineJoin='round';g.beginPath();P.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke();g.restore()};
 const way=(p,c,w=3,dash)=>{if(!p)return;u.line(p.map(([x,y])=>({x,y})),c,w,dash);const t=p[p.length-1];g.fillStyle=c;g.strokeStyle='#15171a';g.lineWidth=1.5;g.beginPath();g.arc(X(t[0]),Y(t[1]),6,0,7);g.fill();g.stroke()};
 const ball=(b,c=COL.w)=>u.late(()=>drawBall(g,X(b.x),Y(b.y),Math.max(R*k,7),c),c!==COL.w),red=p=>{const[x,y]=Array.isArray(p)?p:land(p);ball({x,y},COL.r)};
 const grip=(x,y,dx,dy,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(X(x)+dx*3,Y(y)+dy*3);g.lineTo(X(x)+dx*17-dy*8,Y(y)+dy*17-dx*8);g.lineTo(X(x)+dx*17+dy*8,Y(y)+dy*17+dx*8);g.fill()};
 return{...u,g,X,Y,k,o,tag,rim,six,band,way,ball,red,grip,obs}}
const startSide=(q,top)=>q.band([[q.X(0)-q.o,q.Y(H-top*D)],[q.X(0)-q.o,q.Y(H)+q.o],[q.X(2*D),q.Y(H)+q.o]],'rgba(255,216,77,.62)');
const sNum=(q,s,on)=>q.pill(FHU.inv.start(s),String(Math.round(s)),on?'#ffd84d':'rgba(12,16,24,.86)',on?'#15171a':'#ffd84d',on);
const fNum=(q,f,bg='#ff9d94',fg='#15171a')=>q.pill({g:'f',p:inv.first(f)},String(Math.round(f)),bg,fg,true);
const tipBox=(t,li)=>`<div class="box"><h3>당점</h3><div style="display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center"><canvas width="216" height="216" id="dhTip" style="width:96px;height:96px" role="img" aria-label="수구의 ${t} 자리"></canvas><ul style="margin:0">${li.map(x=>`<li>${x}</li>`).join('')}</ul></div></div>`;
const src=(a,note)=>`<div class="box"><h3>자료</h3><ul>${a.map(([t,id,w])=>`<li><a href="${/^https/.test(id)?id:'https://youtu.be/'+id}" target="_blank" rel="noopener" style="color:inherit">${t}</a>: ${w}</li>`).join('')}</ul><p style="font-size:13px;color:var(--mute);margin:6px 0 0">${note||'당구대 위의 길은 자료에 나온 도착 자리에 맞춰 그렸습니다. 실제 당구대에서는 천과 쿠션에 따라 반 칸쯤 다를 수 있으니 몇 번 쳐 보고 맞추세요.'}</p></div>`;
// ----- 두 화면이 함께 쓰는 틀 -----
// 심화(v2.25): c.hard() = 심화 10문제, 없으면 기본만. 심화 문제는 it.adv, 풀기 전에는 당구대에 숫자를 적지 않는다
// c.hit(문제, 고른 1쿠션) = {ok 공이 맞는지, path 그 선으로 친 길}, c.best(문제) = 가장 정확한 1쿠션의 이름. 선 찾기의 판정(v2.32): 허용 폭 tol 안이거나, 그 선으로 쳐서 공이 맞으면 맞힘
// c: id,name,head,sub,tip,tipText,init(d),guide(),deal(),learn(d)→HTML,act(d,data)→바뀜?,tap(sc,p),pull(sc,p),drawLearn,drawQuiz,rollOf
function screen(c){const tabs=c.tabs||TABS;registerSystem({
 id:c.id,basic:c.basic,group:c.group||'대회전 라인',name:c.name,short:(tabs.find(t=>t[0]===c.id)||[])[1],tag:c.tag,note:(tabs.find(t=>t[0]===c.id)||[])[2],
 mount(strip,body,api){this.api=api;const d=api.data(c.id);this.d=d;c.init(d);this.q=null;this.run=(this.run||0)+1;this.shown=false;
  strip.innerHTML='<nav id="dhNav" aria-label="'+(c.navName||'대회전 종류')+'" style="flex:1 1 100%;display:grid;grid-template-columns:repeat('+tabs.length+',minmax(0,1fr));gap:4px"></nav><div class="box grow" id="dhBox"></div>';this.body=body;this.guide();FHU.noTip();
  strip.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset;
   if(a.tab){if(a.tab!==c.id)FHU.go(a.tab);return}
   if(a.a!=null)this.answer(+a.a);
   else if(a.go==='roll'){this.stop();this.roll(c.path(d))}
   else if(a.go==='quiz'||a.go==='adv'){const adv=a.go==='adv';this.stop();this.q={adv,list:adv?c.hard().map(q=>({...q,adv})):c.deal(),i:0,ok:0,res:null,wrong:[],end:false};this.begin()}
   else if(a.go==='learn'){this.stop();this.q=null;this.show()}
   else if(a.go==='check')this.answer(this.q.f);
   else if(a.go==='next')this.next();
   else if(c.act(d,a)){this.stop();api.save();this.show()}};
  this.show()},
 begin(){const q=this.q.list[this.q.i];this.q.f=q.f0;this.show()},
 stop(){this.run++;this.shown=false;this.api.stopAnim()},
 roll(p){if(!p)return;const me=++this.run;this.rolling=true;this.api.stopAnim();this.api.animPath(p,()=>{this.rolling=false;if(me===this.run&&curSys()===this){this.shown=true;this.show()}})},
 answer(a){const z=this.q;if(!z||z.res||z.end)return;const q=z.list[z.i],h=q.o?null:c.hit(q,a),off=q.o?0:Math.abs(a-q.ans),ok=q.o?a===q.ans:off<=q.tol||h.ok,near=ok&&off>q.tol*.3;z.res={a,ok,near,way:near&&h.ok?h.path:null};FHU.solved(this.d);this.api.save();if(ok)z.ok++;else z.wrong.push(q);this.roll(z.res.way||q.path);this.show()} /* near: 맞았지만 가장 정확한 선은 아님. 그때는 고른 선으로 굴려 맞는 것을 보여 준다 */,
 next(){const z=this.q,d=this.d;if(!z||!z.res)return;this.stop();z.res=null;
  if(++z.i>=z.list.length){z.i--;z.end=true;FHU.finish(d,z,PASS);this.api.save();this.show()}else this.begin()},
 guide(){this.rot=FHU.pose();this.body.innerHTML=c.guide()+'<div class="box"><h3>내 기록</h3><div id="dhRec"></div></div>'+src(c.src,c.srcNote);const t=el('dhTip');if(t){drawTipBall(t,COL.w);FHU[c.up?'plainDot':'tipDot'](t.getContext('2d'),t.width/2,t.height/2,t.width*.42,c.up||c.clk||2.5)}},
 tap(p){const z=this.q;if(z&&(z.res||z.end||z.list[z.i].o))return false;this.hold=c.grab(z?{q:z.list[z.i],f:z.f}:{d:this.d},p);if(!this.hold)return false;this.pull(p);return true},
 pull(p){const z=this.q;if(z){const v=c.move(this.hold,p,z.list[z.i]);if(v!=null)z.f=v}else{this.stop();c.drag(this.hold,p,this.d)}this.show()},
 drag:{get(){return null},set(p){curSys().pull(p)},done(){curSys().api.save()}},
 show(){const d=this.d,z=this.q,box=el('dhBox');if(!box)return;this.api.setHead(c.head,c.sub);
  if(!z)box.innerHTML=c.learn(d)+(c.hard?`<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px"><button class="sbtn" data-go="roll">치기</button>${FHU.starts()}</div>`:`<div class="g2" style="margin-top:8px"><button class="sbtn" data-go="roll">치기</button><button class="sbtn" data-go="quiz" ${PRI}>${N}문제 풀기</button></div>`);
  else if(z.end)box.innerHTML=`<div class="res" aria-live="polite">${FHU.endText(z,d,0,N,PASS)}</div>${z.wrong.length?`<ul style="margin:8px 0">${z.wrong.map(q=>`<li>${q.why}</li>`).join('')}</ul>`:''}${FHU.endBtns(z,'라인 보기',PASS,null,'문제',!!c.hard)}`
  else{const q=z.list[z.i],r=z.res;
   box.innerHTML=`<div style="display:flex;justify-content:space-between;font-size:13px;color:var(--mute)">${FHU.pos(z,N)}<span>맞힘 ${z.ok}</span></div><div class="res" style="margin-top:4px"><b>${q.ask}</b></div>
    ${q.o?`<div class="opts${q.o.some(v=>String(q.lab?q.lab(v):v).length>2)?' lw':''}" style="display:grid;grid-template-columns:repeat(${q.o.length},minmax(0,1fr));gap:6px;margin-top:8px">${q.o.map(v=>`<button class="sbtn${q.wd?' wd':''}" data-a="${v}" ${r?'disabled':''} style="font-size:17px;font-weight:700;min-height:48px;padding:0 2px;${q.lab?'font-size:15px;':''}${r&&v===q.ans?'opacity:1;background:#1f8a4c;color:#fff':r&&v===r.a?'opacity:1;background:var(--acc);color:#fff':''}">${q.lab?q.lab(v):v}</button>`).join('')}</div>`:r?'':`<p style="margin:6px 0 0;font-size:13px;color:var(--mute);text-align:center">출발이나 1쿠션의 세모를 손으로 끌어 선을 맞춥니다.${z.adv?' 심화에는 숫자가 나오지 않습니다.':''}</p>`}
    <div class="res" aria-live="polite" style="margin:6px 0;min-height:${r?40:0}px">${r?`${r.near?FHU.nearly(c.best(q),!!r.way):`<b class="${r.ok?'c-gold':'c-red'}">${r.ok?'맞았습니다':q.o?'틀렸습니다':'공이 빗나갑니다'}</b>`}${q.why}`:''}</div>
    <div class="g2" style="margin-top:0"><button class="sbtn" data-go="learn">그만하기</button><button class="sbtn" data-go="${q.o||r?'next':'check'}" ${q.o&&!r?'disabled':PRI}>${q.o||r?'다음':'확인'}</button></div>`}
  if(c.calc){const it=z&&z.list[z.i];FHU.calc(this.body,!z?c.calc(d):z.end?false:z.res?c.calc(it,true):null)}
  nav(c.id,tabs);el('dhRec').innerHTML=FHU.rec(d,N,PASS,'문제','',true,!!c.hard);
  this.api.render()},
 dir(){const z=this.q,d=this.d;if(!d||z&&z.end)return c.base||null;if(!z)return c.dir(d);const q=z.list[z.i];return z.res?c.dir(null,q):q.kind==='line'?c.dir(null,q,z.f):c.face?c.face(q):c.base||null}, // c.face(문제): 답을 감춘 동안에도 문제마다 다른 방향(수구에서 1적구, v2.30). c.base: 답을 감춘 동안 쓰는 보통 방향
 draw(g,h){const d=this.d;if(!d)return;if(this.rot!==FHU.pose()){this.rot=FHU.pose();setTimeout(()=>{if(curSys()===this&&el('dhBox')){this.guide();this.show()}})}
  const z=this.q;this.avoid=[];if(z&&z.end)return;const q=kit(g,h),it=z&&z.list[z.i],m=z?c.drawQuiz(q,it,z.f,z.res,this):c.drawLearn(q,d,this);
  const at=h.anim||m.b;if(at)q.ball(at);
  this.avoid=q.obs.map(b=>({x:q.X(b.x),y:q.Y(b.y)}));
  this.avoid.push(...q.tipBall(this,m.key,{...(c.tipOf?c.tipOf(d,it,z&&z.res):{clk:c.clk||2.5,up:c.up,text:c.tipText}),balls:[m.b,...(m.balls||[])],soon:m.soon||[]}))},
 _t:{hit:c.hit,deal:()=>c.deal(),hard:c.hard&&(()=>c.hard())}
})}
// 보기 만들기: 정답 a에 후보 l을 서로 gap 넘게 떨어진 것만 더해 넷까지
const ops=(a,l,gap=2,lo=1)=>{const o=[a];for(const v of l)if(o.length<4&&v>=lo&&o.every(x=>Math.abs(x-v)>=gap-1e-9))o.push(v);return o.sort((x,y)=>x-y)};
window.LINEKIT={GOLD,screen,ops,kit,place,inside,near,pick,shuf,clamp,tipBox}; // 플러스(plus.js), 하프(half.js), 앞돌리기(front.js), 샷의 기본(shot.js)도 같은 틀을 쓴다
LINEKIT.px={dh:{spinPath,longPath,shortPath,pSolve}}; // 종합 연습(mix.js)이 함께 쓰는 계산. 시스템 파일마다 자기 것을 더한다
// ===== 회전 =====
const S5=[40,45,50,55,60,65,70,80,90],sBall=(s,f)=>place(u=>ballOn(s,f,u));
const eq=(s,f)=>`출발 ${s} − 1쿠션 ${f} = 라인 ${s-f}`;
function spinDeal(){const out=[],L3=shuf([...DHR.LS]).slice(0,3);
 for(const L of L3)out.push({kind:'spot',L,o:DHR.LS,ans:L,ask:'빨간 공은 몇 라인에 있나요?',why:`${L} 라인은 ${where(DHR.spot(L))}입니다.`,s:Math.max(50,L),aimF:Math.max(50,L)-L});
 const used=new Set();while(out.length<6){const s=pick([40,50,60,70,80]),L=pick(DHR.LS),f=s-L;if(f<0||f>50||used.has(s+'/'+L))continue;used.add(s+'/'+L);
  const o=[f];for(const w of shuf([f+10,f-10,f+20,f+5,f-5]))if(o.length<4&&w>=0)o.push(w);
  out.push({kind:'aim',L,s,aimF:f,o:o.sort((a,b)=>a-b),ans:f,ask:`출발 ${s}에서 빨간 공을 맞히는 1쿠션수는?`,why:`빨간 공은 라인 ${L}, 1쿠션은 ${s} − ${L} = ${f}입니다.`})}
 while(out.length<N){const s=pick([44,46,48,52,54,56,58,62,65]),L=pick([20,30,50]),f=s-L;if(f<4||used.has(s+'/'+L))continue;const b=ballOn(s,f,.25+Math.random()*.35);if(!b)continue;const F=sSolve(b,L);if(F==null||Math.abs(F-f)>.6)continue;used.add(s+'/'+L);
  out.push({kind:'line',L,s,aimF:F,b,ans:F,tol:2,f0:clamp(Math.round(f)+(f<24?1:pick([-1,1]))*(12+Math.floor(Math.random()*8)),0,65),ask:'이 수구로 빨간 공을 맞히는 선을 찾으세요',why:`빨간 공은 라인 ${L}입니다. ${eq(s,Math.round(f))}`})}
 for(const q of out){q.b=q.b||sBall(q.s,q.aimF);q.path=spinPath(q.b,q.s,q.aimF,q.L)}return out}
// 심화: 10으로 떨어지지 않는 출발. 1쿠션 3, 1쿠션을 보고 6쿠션 자리 2, 거꾸로 출발 2, 선 찾기 3(다섯 라인, 허용 1)
const spotT=L=>{const p=DHR.spot(L);return p?(p<0?'장 ':'단 ')+kan(p):'코너'};
function spinHard(){const out=[],used=new Set(),get=(Ls=DHR.LS)=>{for(;;){const s=41+Math.floor(Math.random()*44),L=pick(Ls),f=s-L;if(s%5&&f>=3&&f<=52&&!used.has(s))return[s,L,f]}};
 const add=(z,s,L,f,b)=>{b=b||sBall(s,f);const path=b&&spinPath(b,s,f,L);if(!path)return false;used.add(s);out.push({s,L,aimF:f,b,path,...z});return true},fill=(n,mk)=>{for(const to=out.length+n;out.length<to;)mk()};
 fill(3,()=>{const[s,L,f]=get();add({kind:'aim',o:ops(f,shuf([f+10,f-10,f+5,f-5,f+20])),ans:f,ask:`출발 ${s}에서 빨간 공을 맞히는 1쿠션수는?`,why:`빨간 공은 라인 ${L}, 1쿠션은 ${s} − ${L} = ${f}입니다.`},s,L,f)});
 fill(2,()=>{const[s,L,f]=get();add({kind:'spotof',o:ops(L,shuf(DHR.LS.filter(v=>v!==L))),lab:spotT,ans:L,ask:`출발 ${s}에서 1쿠션 ${FHU.jo(f,'을','를')} 치면 6쿠션은 어디?`,why:`${s} − ${f} = 라인 ${L}, ${where(DHR.spot(L))}입니다.`},s,L,f)});
 fill(2,()=>{const[s,L,f]=get();add({kind:'from',o:ops(s,shuf([s-10,s+10,s-5,s+5]),2,30),ans:s,ask:`1쿠션 ${FHU.jo(f,'을','를')} 쳐서 빨간 공을 맞히는 출발은?`,why:`빨간 공은 라인 ${L}, 출발은 ${f} + ${L} = ${s}입니다.`},s,L,f)});
 fill(3,()=>{const[s,L,f]=get(DHR.LS.filter(v=>!out.some(q=>q.kind==='line'&&q.L===v))),b=ballOn(s,f,.25+Math.random()*.35);if(!b)return;const F=sSolve(b,L);if(F==null||Math.abs(F-f)>.6)return;
  add({kind:'line',aimF:F,ans:F,tol:1,f0:clamp(f+(f<24?1:pick([-1,1]))*(12+Math.floor(Math.random()*8)),0,65),ask:'이 수구로 빨간 공을 맞히는 선을 찾으세요',why:`빨간 공은 라인 ${L}입니다. ${eq(s,f)}`},s,L,f,b)});
 return shuf(out)}
screen({id:'dh-spin',tag:'회전 대회전',name:'회전 대회전 · 파이브 앤 하프',head:'대회전 <b>회전</b>',sub:'출발수에서 라인을 빼면 1쿠션수입니다.',tipText:'2시 반 3팁',
 hit:spinHit,best:q=>`1쿠션 ${Math.round(q.ans)}`,
 init(d){d.s=d.s||50;if(d.f==null)d.f=0},
 path:d=>{const b=sBall(d.s,d.f);return b&&spinPath(b,d.s,d.f)},
 act(d,a){if(!a.l)return false;const L=+a.l;if(d.s<L)d.s=near(S5.filter(s=>s>=L),L);d.f=d.s-L;return true},
 learn:d=>{const L=d.s-d.f;return`<div style="display:grid;grid-template-columns:40px minmax(0,1fr);align-items:center;font-size:14px;font-weight:700"><span>라인</span><div class="seg" role="group" aria-label="6쿠션 라인">${DHR.LS.map(v=>`<button data-l="${v}" aria-pressed="${v===L}" style="padding-left:2px;padding-right:2px">${v}</button>`).join('')}</div></div>
  <div class="res" aria-live="polite" style="margin-top:8px;min-height:44px"><b class="big">${eq(d.s,d.f)}</b>6쿠션은 ${where(DHR.spot(L))}입니다.</div><p style="margin:4px 0 0;font-size:13px;color:var(--mute);text-align:center">출발과 1쿠션의 세모를 손으로 끌어 옮깁니다.</p>`},
 grab:(m,p)=>{const f=p.y<D*1.1,s=p.x<D*.7&&p.y>H-D*3.4||p.y>H-D*.7&&p.x<D*2.6;if(m.d)return f?{k:'f'}:s?{k:'s'}:null;const r=read(m.q.b,m.f);return f?grab('f',m.f,firstNum(p)):s||p.y>H-D*.6&&p.x<D*7?grab('s',r&&r.s,startNum(p)):null},
 drag(h,p,d){const L=d.s-d.f;if(h.k==='s'){d.s=near(S5,startNum(p));d.f=d.s-clamp(L,20,Math.min(70,d.s))}else d.f=clamp(Math.round(firstNum(p)/5)*5,Math.max(0,d.s-70),d.s-20)},
 move(h,p,q){const f=h.k==='f'?firstNum(p)+h.off:aimFrom(q.b,clamp(startNum(p)+h.off,20,95));return f==null?null:clamp(Math.round(f*2)/2,0,70)},
 dir(d,it,f){if(f!=null){const m=read(it.b,f);return m&&[m.q,m.a]}return d?[startPt(d.s),aimPt(d.f)]:[startPt(it.s),aimPt(it.aimF)]},
 drawLearn(q,d,me){startSide(q,3);q.board(['f']);const L=d.s-d.f,b=sBall(d.s,d.f),p=me.shown?spinPath(b,d.s,d.f):null;for(const s of[40,50,60,70,80,90])if(Math.abs(s-d.s)>4)sNum(q,s);for(const v of DHR.LS)if(v!==L)q.six(v);
  q.line([startPt(d.s),aimPt(d.f)],'rgba(255,255,255,.75)',2);if(p)q.way(p,'#5fe08a');q.red(DHR.spot(L));
  sNum(q,d.s,true);fNum(q,d.f);if(DHR.LS.includes(L))q.six(L,true);const sp=startPt(d.s);d.s>50?q.grip(0,sp.y,1,0,'#ffd84d'):q.grip(Math.max(R,sp.x),H,0,-1,'#ffd84d');q.grip(clamp(aimPt(d.f).x,R,W-R),0,0,1,'#ff9d94');
  return{b,key:'s'+[d.s,d.f],soon:[spinPath(b,d.s,d.f)]}},
 drawQuiz(q,it,f,r,me){const seen=it.kind!=='spotof'||r,from=it.kind==='from'&&!r;startSide(q,3);if(seen)q.red(DHR.spot(it.L));if(!r&&(from||!seen))fNum(q,it.aimF);if(!seen)q.line([startPt(it.s),aimPt(it.aimF)],'rgba(255,255,255,.75)',2);
  if(it.kind==='line'){const a=read(it.b,f);if(a&&!(r&&r.ok&&!r.near)){q.line([a.q,a.a],r?r.ok?GOLD:'#ff6a5c':'#fff',2.5,r?[9,6]:null);if(!r&&!it.adv||r&&!r.ok)fNum(q,f,r?'#d42a20':undefined,r?'#fff':undefined);if(!r){q.grip(clamp(a.a.x,R,W-R),0,0,1,'#ff9d94');a.s>50?q.grip(0,a.q.y,1,0,'#ffd84d'):q.grip(clamp(a.q.x,R,W-R),H,0,-1,'#ffd84d');}}}
  else if(it.kind==='aim'||!seen||r)sNum(q,it.s,true);
  if(r){if(me.shown)q.way(it.path,'#5fe08a');if(it.kind==='line')sNum(q,it.s,true);fNum(q,it.aimF,'#1f8a4c','#fff');q.six(it.L,true)}
  return{b:(it.kind==='spot'||from)&&!r?null:it.b,key:'q'+me.q.i,soon:[it.path],balls:seen?[{x:land(DHR.spot(it.L))[0],y:land(DHR.spot(it.L))[1]}]:[]}},
 calc:d=>{const L=d.L==null?d.s-d.f:d.L,s=Math.round(d.s),f=s-L;return{read:[`출발 ${s}, 라인 ${L}`,`${FHU.atStart(s)} 빨간 공은 ${where(DHR.spot(L))}에 있어 ${L} 라인입니다.`],calc:[FHU.eq(`1쿠션 ${f}`,`출발 ${s}`,`− 라인 ${L}`),'1쿠션 = 출발 − 라인입니다.'],thick:FHU.NOTHICK,tip:['2시 반 3팁','여섯 쿠션을 돌 때까지 회전이 남아야 하므로, 코너를 칠 때도 2시 반 그대로입니다.'],first:FHU.atFirst(f),land:[`6쿠션 ${where(DHR.spot(L))}`,'라인 20·30·50이 2칸·1칸·코너입니다. 50부터는 10마다 단쿠션 위로 반 칸씩 갑니다.']}},
 deal:spinDeal,hard:spinHard,
 guide:()=>`<div class="box"><h3>1쿠션을 정하는 순서</h3><ol><li>맞힐 공이 걸리는 <b style="color:light-dark(#7a3fb0,#e3b8ff)">라인</b>을 읽습니다. ${say('오른쪽 아래 코너')}가 50입니다.</li><li><b class="c-gold">출발수</b>에서 라인을 뺀 값이 <b class="c-red">1쿠션수</b>입니다. 출발 50에서 코너(0)를 치면 한 바퀴 돌아 코너로 갑니다.</li><li>숫자는 3쿠션 때와 같은 자리, 같은 뺄셈입니다. 도착을 읽는 곳만 6쿠션으로 바뀝니다.</li></ol>
  <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));text-align:center;font-size:13px;margin-top:6px">${DHR.LS.map(L=>{const p=DHR.spot(L);return`<div><b style="font-size:16px">${L}</b><br>${p===0?'코너':(p<0?'장쿠션 ':'단쿠션 ')+kan(p)}</div>`}).join('')}</div></div>
  ${tipBox('2시 반 3팁',['출발이 어디든 <b>2시 반 3팁</b>입니다.','여섯 쿠션을 돌 때까지 회전이 남아야 하므로, 코너를 칠 때도 1시 반으로 올리지 않고 2시 반 그대로 칩니다.','급하게 때리지 말고 길게 밀어 한 바퀴를 돌립니다.'])}
  <div class="box"><h3>알아 둘 점</h3><ul><li>코너보다 짧은 라인(20~40)은 장쿠션에서, 긴 라인(60, 70)은 단쿠션에서 읽습니다.</li><li>40 라인은 자료마다 코너에서 3분의 1칸부터 1칸까지 달라 문제에 넣지 않았습니다.</li><li>70보다 긴 라인도 자료끼리 반 칸 넘게 달라 뺐습니다.</li><li>출발이 50보다 작으면 조금 짧게, 크면 조금 길게 들어오는 편입니다.</li></ul></div>`,
 src:[['뽠주TV 166화','n1enVmHY2S4','20, 30, 50, 70 라인'],['달달한 30점 14강','kq9tWL33Wzk','4~6쿠션 자리'],['달달한 30점 20강','Pjm7BgjM2Qs','50부터의 긴 라인'],['당구왕 김빠따','aWEvKcO8yhs','출발 − 도착 = 1쿠션'],['머머리 아저씨','ODDGPodJtZk','대회전은 3팁, 코너가 50']]});
// ===== 무회전 =====
const A5=[40,45,50,55,60],PS=[2,3,4,5,6,7],lBall=s=>place(u=>ballOn(s,0,u)),pBall=p=>place(u=>onP(p,p/2,u));
function plainDeal(){const out=[];
 for(const s of shuf([...A5]).slice(0,3))out.push({kind:'long',s,o:A5,ans:s,b:lBall(s),ask:'무회전으로 코너를 칠 때, 빨간 공을 맞히는 출발수는?',why:`출발 ${s}에서 코너를 치면 ${ro(where(DHR.plain(s)))} 갑니다.`});
 const p2=shuf([...PS]);
 for(const p of p2.slice(0,3)){const a=p/2;out.push({kind:'half',p,k:a,o:[...new Set([a-.5,a,a+.5,a+1])].filter(v=>v>0),ans:a,b:pBall(p),ask:`출발 ${p}칸에서 건너편 코너로 가는 1쿠션은 몇 칸?`,why:`2 대 1이므로 ${p}칸의 절반, ${kan(a)}입니다.`})}
 while(out.length<N){const p=pick([3,3.5,4,4.5,5,5.5,6,6.5]);if(out.some(q=>q.kind==='line'&&q.p===p))continue;const b=onP(p,p/2,.25+Math.random()*.4);if(!inside(b))continue;const k=pSolve(b);if(k==null||Math.abs(k-p/2)>.05)continue;
  out.push({kind:'line',p,k,b,ans:k,tol:.2,f0:clamp(k+(k<1.6?1:k>3?-1:pick([-1,1]))*(.6+Math.random()*.5),.3,3.9),ask:'이 수구로 건너편 코너에 보내는 2 대 1 선을 찾으세요',why:`출발 ${p}칸, 1쿠션 ${Math.round(k*100)/100}칸이 2 대 1입니다.`})}
 for(const q of out)q.path=q.kind==='long'?longPath(q.b,q.s):shortPath(q.b,q.k);return out}
// 심화: 코너를 칠 때의 도착 2, 반 칸짜리 출발의 1쿠션 2, 거꾸로 출발 2, 선 찾기 4(허용 0.1칸)
const isL=q=>q.kind==='long'||q.kind==='lland';
function plainHard(){const out=[],k2=v=>FHU.num2(v)+'칸';
 for(const s of shuf([...A5]).slice(0,2)){const a=DHR.plain(s);out.push({kind:'lland',s,o:ops(a,shuf([0,.5,1,1.5,2]),.5,0),lab:v=>v?'단 '+kan(v):'코너',ans:a,b:lBall(s),ask:`무회전으로 출발 ${s}에서 코너를 치면 6쿠션은 어디?`,why:`(${s} − 40) ÷ 10 = ${FHU.num2(a)}칸, ${where(a)}입니다.`})}
 for(const p of shuf([2.5,3.5,4.5,5.5,6.5]).slice(0,2)){const a=p/2;out.push({kind:'half',p,k:a,o:ops(a,shuf([a-.25,a+.25,a+.5,a-.5]),.25,.5),lab:k2,wd:1,ans:a,b:pBall(p),ask:`출발 ${kan(p)}에서 건너편 코너로 가는 1쿠션은?`,why:`${p}칸의 절반, ${k2(a)}입니다.`})}
 for(const k of shuf([1.25,1.5,1.75,2.25,2.5,2.75,3.25]).slice(0,2)){const p=k*2;out.push({kind:'pfrom',p,k,o:ops(p,shuf([p-1,p+1,p+.5,p-.5,Math.round(k*2+2)/2]),.5,1),lab:kan,ans:p,b:pBall(p),ask:`1쿠션 ${k2(k)}을 쳐서 건너편 코너로 보내는 출발은?`,why:`2 대 1이므로 ${k2(k)}의 두 배, ${kan(p)}입니다.`})}
 while(out.length<N){const p=Math.round((3+Math.random()*3.6)*5)/5;if(p%.5<.05||out.some(q=>q.kind==='line'&&Math.abs(q.p-p)<.4))continue;const b=onP(p,p/2,.25+Math.random()*.4);if(!inside(b))continue;const k=pSolve(b);if(k==null||Math.abs(k-p/2)>.05)continue;
  out.push({kind:'line',p,k,b,ans:k,tol:.1,f0:clamp(k+(k<1.6?1:k>3?-1:pick([-1,1]))*(.6+Math.random()*.5),.3,3.9),ask:'이 수구로 건너편 코너에 보내는 2 대 1 선을 찾으세요',why:`출발 ${p}칸, 1쿠션 ${Math.round(k*100)/100}칸이 2 대 1입니다.`})}
 for(const q of out)q.path=isL(q)?longPath(q.b,q.s):shortPath(q.b,q.k);return shuf(out)}
const GO='#9be7ff',OR='#ffb347';
const shortSide=(q,p,k,nums)=>{q.band([[q.X(W-7*D),q.Y(H)+q.o],[q.X(W-D),q.Y(H)+q.o]],'rgba(255,216,77,.5)');q.band([[q.X(W)+q.o,q.Y(H-.5*D)],[q.X(W)+q.o,q.Y(H-3.5*D)]],'rgba(255,157,148,.5)');
 if(nums){for(const v of PS)if(v!==p)q.rim('b',v,String(v),'#ffd84d');for(const v of[1,2,3])if(Math.abs(v-k)>.3)q.rim('r',v,String(v),'#ff9d94')}};
const r1=v=>String(Math.round(v*10)/10);
screen({id:'dh-plain',tag:'무회전 대회전',name:'무회전 대회전 · 코너 라인',head:'대회전 <b>무회전</b>',sub:'회전 없이 한 바퀴 돌리는 기준 라인입니다.',up:3,tipText:'12시 3팁',
 hit:shortHit,best:q=>`1쿠션 ${FHU.num2(q.ans)}칸`,
 init(d){d.m=d.m||'long';d.s=d.s||40;d.p=d.p||6},
 path:d=>d.m==='long'?longPath(lBall(d.s),d.s):shortPath(pBall(d.p),d.p/2),
 act(d,a){if(!a.m)return false;d.m=a.m;return true},
 learn:d=>`<div class="seg" role="group" aria-label="첫 쿠션">${[['long','장쿠션 먼저'],['short','단쿠션 먼저']].map(([v,t])=>`<button data-m="${v}" aria-pressed="${v===d.m}">${t}</button>`).join('')}</div>
  <div class="res" aria-live="polite" style="margin-top:8px;min-height:44px">${d.m==='long'?`<b class="big">출발 ${d.s}에서 코너 치기</b>6쿠션은 ${where(DHR.plain(d.s))}입니다.${d.s===60?' 회전을 아주 조금만 줍니다.':''}`:`<b class="big">출발 ${d.p}칸 → 1쿠션 ${r1(d.p/2)}칸</b>2 대 1이면 5쿠션이 ${say('오른쪽 위 코너')}입니다.`}</div><p style="margin:4px 0 0;font-size:13px;color:var(--mute);text-align:center">출발의 세모를 손으로 끌어 옮깁니다.</p>`,
 grab:(m,p)=>{if(m.d)return m.d.m==='long'?(p.x<D*.7&&p.y>H-D*2||p.y>H-D*.7&&p.x<D*2.6?{k:'s'}:null):p.x>W-D*.7&&p.y<H-D*.4?{k:'k'}:p.y>H-D*.7?{k:'p'}:null;
  const now=m.f,k=(H-p.y)/D,x=(W-p.x)/D;if(p.x>W-D*.8&&p.y<H-D*.2)return{k:'k',off:Math.abs(now-k)<.4?now-k:0};const b0=pBack(m.q.b,now);return p.y>H-D*.7?{k:'p',off:b0!=null&&Math.abs(b0-x)<.6?b0-x:0}:null},
 drag(h,p,d){if(h.k==='s')d.s=near(A5,startNum(p));else d.p=clamp(Math.round(h.k==='k'?(H-p.y)/D*2:(W-p.x)/D),2,7)},
 move(h,p,q){let k;if(h.k==='k')k=(H-p.y)/D+h.off;else{const x=W-((W-p.x)/D+h.off)*D,dx=q.b.x-x;if(dx<=1)return null;k=(H-(q.b.y-(H+DF-q.b.y)*(W+DF-q.b.x)/dx))/D}return clamp(Math.round(k*20)/20,.2,4)},
 dir(d,it,f){const long=d?d.m==='long':isL(it),p=d?d.p:it.p;return f!=null?[it.b,pAim(f)]:long?[startPt((d||it).s),aimPt(0)]:[pStart(p),pAim(d?p/2:it.k)]},
 drawLearn(q,d,me){if(d.m==='long'){startSide(q,1);const b=lBall(d.s),p=longPath(b,d.s);for(const s of A5)if(s!==d.s)sNum(q,s);q.line([startPt(d.s),aimPt(0)],'rgba(255,255,255,.75)',2);if(me.shown)q.way(p,GO);q.red(DHR.plain(d.s));sNum(q,d.s,true);fNum(q,0);
   const sp=startPt(d.s);d.s>50?q.grip(0,sp.y,1,0,'#ffd84d'):q.grip(Math.max(R,sp.x),H,0,-1,'#ffd84d');for(const v of A5){const a=DHR.plain(v);if(a>0)q.rim('r',a,kan(a),OR,v===d.s);else q.tag(q.X(W)+q.o*.7,q.Y(H)+q.o*.7,'코너',d.s===40?OR:'rgba(12,16,24,.86)',d.s===40?'#15171a':OR,d.s===40)}return{b,key:'l'+d.s,soon:[p]}}
  const k=d.p/2,b=pBall(d.p),p=shortPath(b,k);shortSide(q,d.p,k,true);q.line([pStart(d.p),pAim(k)],'rgba(255,255,255,.75)',2);if(me.shown)q.way(p,GO);q.red([W-R,R]);q.rim('b',d.p,String(d.p),'#ffd84d',true);q.rim('r',k,r1(k),'#ff9d94',true);
  q.grip(W-d.p*D,H,0,-1,'#ffd84d');q.grip(W,H-k*D,-1,0,'#ff9d94');return{b,key:'p'+d.p,soon:[p]}},
 drawQuiz(q,it,f,r,me){const rb=isL(it)?land(DHR.plain(it.s)):[W-R,R],seen=it.kind!=='lland'||r;
  if(isL(it)){startSide(q,1);if(!it.adv||r)for(const s of A5)if((!r&&!it.adv)||s!==it.s)sNum(q,s);fNum(q,0);if(r||it.adv)sNum(q,it.s,true);if(it.adv&&!r)q.line([startPt(it.s),aimPt(0)],'rgba(255,255,255,.75)',2)}
  else{shortSide(q,0,9,it.kind==='half'&&!it.adv);if(it.kind==='half'){q.rim('b',it.p,String(it.p),'#ffd84d',true)}
   else if(it.kind==='pfrom'){if(!r)q.rim('r',it.k,String(it.k),'#ff9d94',true)}
   else if(!(r&&r.ok)){const p=pBack(it.b,f);if(p!=null){q.line([pStart(p),pAim(f)],r?'#ff6a5c':'#fff',2.5,r?[9,6]:null);if(!r){q.grip(W,H-f*D,-1,0,'#ff9d94');if(p<8)q.grip(W-p*D,H,0,-1,'#ffd84d')}}}
   if(r){q.line([pStart(it.p),pAim(it.k)],'rgba(95,224,138,.8)',2);q.rim('b',it.p,r1(it.p),'#ffd84d',true);q.rim('r',it.k,String(Math.round(it.k*100)/100),'#5fe08a',true)}}
  if(r&&me.shown)q.way(it.path,GO);if(seen)q.red(rb);
  return{b:(it.kind==='long'||it.kind==='pfrom')&&!r?null:it.b,key:'q'+me.q.i,soon:[it.path],balls:seen?[{x:rb[0],y:rb[1]}]:[]}},
 calc:d=>{const long=d.m?d.m==='long':isL(d),tip=['12시 3팁 (무회전)','들어간 각도대로 나오게 좌우 회전을 주지 않습니다.'+(long&&d.s===60?' 출발 60은 너무 길어져 회전을 아주 조금만 줍니다.':'')];
  if(long){const p=DHR.plain(d.s);return{read:[`출발 ${d.s}`,FHU.atStart(d.s)],calc:[FHU.eq(`도착 ${FHU.num2(p)}칸`,`(출발 ${d.s}`,`− 기준 40)`,`÷ 10`),'코너를 치면 출발 40이 코너로 돌아오고, 출발이 5 늘 때마다 도착이 반 칸씩 길어집니다.'],thick:FHU.NOTHICK,tip,first:FHU.atFirst(0),land:[`6쿠션 ${where(p)}`]}}
  const k=d.p/2;return{read:[`출발 ${r1(d.p)}칸`,`${say('오른쪽 아래 코너')}에서 ${say('아래 장쿠션')}으로 센 칸입니다.`],calc:[FHU.eq(`1쿠션 ${FHU.num2(k)}칸`,`출발 ${r1(d.p)}칸 ÷ 2`),'장쿠션 2 대 단쿠션 1이면 한 바퀴 돌아 코너로 갑니다.'],thick:FHU.NOTHICK,tip,first:[`${say('오른쪽 단쿠션')} ${kan(k)}`,`${say('오른쪽 아래 코너')}에서 셉니다. 틀의 포인트를 겨냥합니다.`],land:[`5쿠션 ${say('오른쪽 위 코너')}`]}},
 deal:plainDeal,hard:plainHard,
 guide:()=>`<div class="box"><h3>장쿠션 먼저: 코너만 겨냥</h3><ol><li>겨냥은 늘 ${say('오른쪽 위 코너')}(1쿠션 0)입니다. 출발수는 파이브 앤 하프와 같습니다.</li><li>출발 40이면 ${say('오른쪽 아래 코너')}로 갑니다.</li><li>출발이 5 늘 때마다 도착이 ${say('오른쪽 단쿠션')} 위로 반 칸씩 길어집니다.</li><li>60에서는 회전 없이 치면 너무 길어지므로 아주 조금만 회전을 줍니다.</li></ol><p style="margin:6px 0 0">회전을 주면 짧게 떨어지는 출발에서도 길게 뽑을 때 씁니다.</p></div>
  <div class="box"><h3>단쿠션 먼저: 2 대 1</h3><ol><li>코너에서 장쿠션으로 센 칸의 <b>절반</b>을 단쿠션에서 겨냥합니다. 6칸이면 3칸, 4칸이면 2칸입니다.</li><li>한 바퀴 돌아 5쿠션에서 ${say('오른쪽 위 코너')}로 갑니다.</li><li>앞돌리기와 비껴치기 대회전에 그대로 씁니다. 공을 맞힌 뒤의 선이 2 대 1이 되게 합니다.</li><li>회전을 1팁 줄 때마다 1쿠션을 3분의 1칸에서 반 칸 옮깁니다. 돌아가는 방향의 회전이면 칸 수를 줄이고, 역회전이면 늘립니다.</li></ol></div>
  ${tipBox('12시 3팁',['좌우 회전 없이 <b>12시 3팁</b>입니다.','중단을 치면 각이 넓어져 짧게 떨어집니다.','세게 때리지 말고 부드럽게 끝까지 밀어 줍니다. 약해서 도중에 느려지면 회전이 생겨 짧아집니다.'])}`,
 src:[['야매당구쫑프로 246화','T_x7Wkt2RCM','출발 40~60에서 코너 치기'],['양빵당구 188','vWL5QSzjm6c','단쿠션 먼저, 라인과 팁 보정'],['달달한 30점 46강','6q68CPi9oZI','2 대 1 라인'],['당구강좌 표은호 선수','ggaFKTppc6s','절반에서 절반으로 치는 라인'],['머머리 아저씨','ODDGPodJtZk','상단 당점과 세기']]});
})();
