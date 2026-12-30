// ===== 파이브 앤 하프 배우기 · 3단계: 계산값과 떨어지는 날 =====
// 당점은 2시 반 3팁 하나로 두고(코너만 1시 반), 계산값(출발 − 1쿠션)과 실제로 떨어지는 날의 차이(FHR.land, 자료)를 익힌다. 길은 물리 엔진의 모양을 자료의 날에 맞춘 것(FHU.sysPath).
(()=>{
const ID='fh-tip',N=10,PASS=8,SS=[40,50,60,70],CS=[10,20,30,35,40,45],COLS=['#ffb347','#ffffff','#7dffa8','#ff9de0'];
const{G,inv,el,PRI,read,side,ballOn,TIP,tipName,clockName,startNum,onStart}=FHU;
const r1=n=>Math.round(n),pick=a=>a[Math.floor(Math.random()*a.length)],rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ro=FHU.ro;
const place=(s,f)=>ballOn(s,f,.16)||ballOn(s,f,.25)||ballOn(s,f,.35);
// 출발 s에서 1쿠션 f로 n팁을 주고 친 길을 3쿠션까지 (n: 떨어진 날). 1·2·3쿠션 순서로 못 가면 null
function shoot(s,f,clk=FHR.clock(f)){const b=f>=0&&place(s,f),r=b&&FHU.sysPath(b,s,f,clk);return r?{...r,path:r.path.slice(0,r.low)}:null}
const opts=(ans,more)=>{const o=[ans];for(const v of more)if(o.length<4&&v>=0&&!o.includes(v))o.push(v);return o.sort((a,b)=>a-b)};
// 문제: 떨어지는 날 3, 계산값 3, 1쿠션 3, 코너의 당점 1.
function item(kind,v){for(let i=0;i<40;i++){const s=kind==='clock'?v:rnd(40,62),c=kind==='land'||kind==='clock'?v:FHR.calc(v),n=kind==='land'||kind==='clock'?r1(FHR.land(v)):v,f=s-c;
  if(kind!=='clock'&&f<4)continue;const ok=shoot(s,f);if(!ok)continue;const q={kind,s,c,n,f,ok};
  if(kind==='land')return{...q,ans:n,o:opts(n,[c,2*c-n,n+4,n-4,n+8])};
  if(kind==='calc')return{...q,ans:c,o:opts(c,[n,2*n-c,c-4,c+4,c+8])};
  if(kind==='first')return{...q,ans:f,o:opts(f,[s-n,s-2*n+c,f+5,f-5,f+10,f+15,f+8])};
  return{...q,ans:1.5,o:[.5,1.5,2.5]}}return null}
function deal(){const some=(k,l)=>shuf([...l]).map(v=>()=>item(k,v)),take=(l,n)=>{const o=[];for(const g of l){if(o.length>=n)break;const q=g();if(q)o.push(q)}return o};
 return[...take(some('land',CS),3),...take(some('calc',[10,20,30,35,40]),3),...shuf([...take(some('first',[10,15,20,25,35,40]),3),...take(some('clock',[30,35,40]),1)])]}
// 심화: 표에 없는 사이 숫자. 계산값은 스스로 빼서 구하고, 당점은 1쿠션을 구해야 알 수 있다. 보기는 3 넘게 떨어뜨려 표 사이를 어림해도 가릴 수 있게 한다
const HC=[11,12,13,17,18,19,21,22,23,27,28,29,32,33,37,38,42,43],HN=[16,17,18,19,21,22,25,26,27,28,29],HF=[15,16,18,20,22,25,27,28,30,40];
const wide=(ans,more)=>{const o=[ans];for(const v of more)if(o.length<4&&v>=0&&o.every(x=>Math.abs(x-v)>=3))o.push(v);return o.sort((a,b)=>a-b)};
function hardItem(kind,v,corner){for(let i=0;i<60;i++){const c=kind==='land'?v:FHR.calc(v),n=kind==='land'?r1(FHR.land(v)):v,s=kind==='clock'?c+(corner?0:rnd(4,9)):rnd(36,68),f=s-c;
  if(kind!=='clock'&&(f<4||s%5===0))continue;const ok=shoot(s,f);if(!ok)continue;const q={kind,adv:true,s,c,n,f,ok};
  if(kind==='land')return{...q,ans:n,o:wide(n,[c,2*c-n,...shuf([n+4,n-4]),n+8,n-8])};
  if(kind==='calc')return{...q,ans:c,o:wide(c,[n,2*n-c,...shuf([c-4,c+4]),c+8,c-8])};
  if(kind==='first')return{...q,ans:f,o:wide(f,[s-n,s-2*n+c,...shuf([f+4,f-4]),f+8,f-8,f+12])};
  return{...q,ans:FHR.clock(f),o:[.5,1.5,2.5]}}return null}
function hard(){const take=(k,l,n,e)=>{const o=[];for(const v of shuf([...l])){if(o.length>=n)break;const q=hardItem(k,v,e);if(q)o.push(q)}return o};
 return shuf([...take('land',HC,3),...take('calc',HN,2),...take('first',HF,3),...take('clock',[32,35,38],1,true),...take('clock',[23,32,35],1,false)])}
const ASK={land:q=>q.adv?`1쿠션 ${q.f}${ro(q.f)} 치면 어느 날에 떨어질까요?`:`계산값 ${q.c}${ro(q.c)} 치면 어느 날에 떨어질까요?`,calc:q=>`날 ${q.n}에 떨어뜨리려면 계산값은?`,first:q=>`날 ${q.n}에 떨어뜨릴 1쿠션은?`,clock:q=>q.adv?`날 ${q.n}에 떨어뜨릴 당점은 몇 시?`:'1쿠션이 0(코너)입니다. 당점은 몇 시 방향일까요?'};
const SUB={land:q=>q.adv?`${side(q.s)}의 출발 ${q.s}. 계산값부터 구합니다`:`${side(q.s)}의 출발 ${q.s}, 1쿠션 ${q.f}`,calc:()=>'계산값은 출발수에서 1쿠션수를 뺀 값입니다',first:q=>`${side(q.s)}의 출발 ${q.s}`,clock:q=>q.adv?`${side(q.s)}의 출발 ${q.s}. 1쿠션수부터 구합니다`:`출발 ${q.s}, 계산값 ${q.c}, 3팁`};
const way=c=>c<35?'35보다 작으면 계산보다 길게 떨어집니다.':c>35?'35보다 크면 계산보다 짧게 떨어집니다.':'35는 계산한 그대로 떨어집니다.';
const WHY={land:q=>`${q.adv?`${q.s} − ${q.f} = ${q.c}. `:''}${way(q.c)} 계산값 ${q.c}의 날은 ${q.n}입니다.`,calc:q=>`${way(q.c)} 날 ${q.n}의 계산값은 ${q.c}입니다.`,first:q=>`날 ${q.n}의 계산값은 ${q.c}, 그래서 ${q.s} − ${q.c} = ${q.f}입니다.`,clock:q=>(q.adv?`날 ${q.n}의 계산값은 ${q.c}, 1쿠션은 ${q.s} − ${q.c} = ${q.f}입니다. `:'')+(q.f?'코너(0)가 아니므로 2시 반 그대로 칩니다.':'코너에서는 두 쿠션을 잇달아 맞아 회전이 늘어납니다. 3팁은 그대로 두고 2시 반에서 1시 반으로 올리면 같은 날에 떨어집니다.')};
const mine=(q,a)=>q.kind==='land'?q.ok:q.kind==='calc'?shoot(q.s,q.s-a):q.kind==='first'?shoot(q.s,a):shoot(q.s,q.f,a);
registerSystem({
 id:ID,group:'파이브 앤 하프 배우기',name:'3단계 · 계산값과 떨어지는 날',short:'3. 계산값',tag:'파이브앤하프 3',
 mount(strip,body,api){this.api=api;const d=api.data(ID);this.d=d;if(d.v!==2){for(const k of Object.keys(d))delete d[k];d.v=2}d.s=d.s||50;d.c=d.c||20;this.q=null;this.run=(this.run||0)+1;this.setup();
  strip.innerHTML=FHU.BOX;this.body=body;this.guide();FHU.noTip();
  strip.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset;
   if(a.c){this.stop();d.c=+a.c;this.setup();api.save();this.show()}
   else if(a.a)this.answer(+a.a);
   else if(a.go==='hit'){const p=this.L[d.s];if(p){this.roll(p.path,()=>{this.seen[d.s]=1;this.show()});this.show()}}
   else if(a.go==='all'){this.stop();for(const s of SS)if(this.L[s])this.seen[s]=1;this.show()}
   else if(a.go==='quiz'||a.go==='adv'){const adv=a.go==='adv';this.stop();this.q={adv,list:adv?hard():deal(),i:0,ok:0,res:null,wrong:[],end:false};this.show()}
   else if(a.go==='learn'){this.stop();this.q=null;this.show()}
   else if(a.go==='step4')FHU.go('fh-four');
   else if(a.go==='next')this.next()};
  this.show()},
 // 출발은 당구대의 노란 숫자를 끌거나 눌러 고른다(가까운 숫자에 붙는다). 수구를 잡고 끌어도 된다
 starts(){return SS.filter(s=>s>=this.d.c)},
 tap(p){const b=this.at0,on=b&&Math.hypot(p.x-b.x,p.y-b.y)<R*3;if(this.q||!on&&!onStart(p))return false;this.off=on?this.d.s-startNum(p):0;this.pull(p);return true},
 pull(p){const n=startNum(p)+this.off,d=this.d,s=this.starts().reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a);if(s===d.s)return;d.s=s;this.stop();this.setup(true);this.show()},
 drag:{get(){return null},set(p){const s=curSys();if(!s.q)s.pull(p)},done(){}},
 stop(){this.run++;this.api.stopAnim()},
 // 같은 계산값을 여러 출발에서 친 길. 출발만 바꾸면 이미 친 길은 남겨 견주어 본다
 setup(keep){const d=this.d;if(d.c>d.s)d.s=50;if(!keep){this.L=Object.fromEntries(SS.map(s=>[s,shoot(s,s-d.c)]));this.seen={}}},
 roll(path,done){const me=++this.run;this.api.stopAnim();this.api.animPath(path,()=>{if(me===this.run&&curSys()===this)done()})},
 answer(a){const z=this.q;if(!z||z.res||z.end)return;const q=z.list[z.i],ok=a===q.ans,shot=mine(q,a);FHU.solved(this.d);this.api.save();if(ok)z.ok++;else z.wrong.push(q);
  z.res={a,ok,shot,roll:!!shot};if(shot)this.roll(shot.path,()=>{z.res.roll=false;this.show()});this.show()},
 next(){const z=this.q,d=this.d;if(!z||!z.res||z.res.roll)return;z.res=null;
  if(++z.i>=z.list.length){z.i--;z.end=true;FHU.finish(d,z,PASS);this.api.save()}this.show()},
 guide(){this.body.innerHTML=`
   ${FHU.tipBox()}
   <div class="box"><h3>계산값과 떨어지는 날</h3>
    <div style="display:grid;grid-template-columns:auto repeat(${FHR.LAND.length},minmax(0,1fr));gap:4px 2px;text-align:center;font-size:15px"><span>계산</span>${FHR.LAND.map(p=>`<span>${p[0]}</span>`).join('')}<b class="c-cyan">날</b>${FHR.LAND.map(p=>`<b class="c-cyan">${p[1]}</b>`).join('')}</div>
    <ul style="margin:8px 0 0"><li>계산은 포인트 숫자로 하고, 떨어지는 자리는 그 포인트 바로 앞의 날에서 봅니다.</li><li>35가 기준입니다. 35보다 작으면 길게, 크면 짧게 떨어집니다.</li><li>이 차이는 출발이 바뀌어도 거의 같습니다.</li><li>날 20에 맞추려면 17, 날 10은 6, 날 40은 45로 계산합니다.</li></ul></div>
   <div class="box"><h3>내 기록</h3><div id="fhRec"></div></div>
   <div class="box"><p style="font-size:13px;color:var(--mute);margin:0">기준은 야매당구쫑프로의 「쫑프로식 파이브앤하프시스템 통합본」입니다. 영상에서 「2팁 반」은 2시 반 자리, 「2팁」은 1시 반 자리를 뜻합니다. 두 자리 모두 가장자리 가까운 같은 원 위에 있어서, 앱에서는 시각으로 적고 팁 수는 3팁으로 통일했습니다. 공의 길은 이 기준의 날에 맞춰 그렸고, 휘는 모양만 물리 엔진을 따랐습니다. 치시는 당구대가 길면 당점을 조금 안쪽으로, 짧으면 바깥쪽으로 옮겨 맞춥니다.</p></div>`;
  FHU.drawTip()},
 show(){const d=this.d,z=this.q,box=el('fhBox');if(!box)return;
  this.api.setHead('파이브 앤 하프 <b>3단계</b>','당점은 하나, 떨어지는 날을 외웁니다.');
  const seg=(at,vs,now,pre)=>`<div class="seg" role="group" aria-label="${pre}">${vs.map(v=>`<button data-${at}="${v}" aria-pressed="${v===now}" style="padding-left:2px;padding-right:2px">${v}</button>`).join('')}</div>`;
  if(!z){const f=d.s-d.c,p=this.L[d.s],n=r1(FHR.land(d.c)),got=SS.filter(s=>this.seen[s]&&this.L[s]);
   box.innerHTML=`<div style="display:grid;grid-template-columns:48px minmax(0,1fr);align-items:center;font-size:14px;font-weight:700"><span>계산값</span>${seg('c',CS,d.c,'계산값')}</div>
    <div class="res" aria-live="polite" style="margin:8px 0;min-height:44px"><b>출발 ${d.s} − 1쿠션 ${f} = 계산값 ${d.c}, <span class="c-cyan">날 ${n}</span></b>${tipName(FHR.clock(f))}. ${got.length>1?`출발 ${got.join(', ')}에서 쳐도 모두 날 ${n}에 떨어집니다.`:this.seen[d.s]&&p?`이 공은 날 ${r1(p.n)}에 떨어졌습니다.`:way(d.c)+' 출발은 당구대의 노란 숫자를 끌어 바꿉니다.'}</div>
    <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px"><button class="sbtn" data-go="hit" ${p?'':'disabled'}>치기</button><button class="sbtn" data-go="all">모두 비교</button>${FHU.starts()}</div>`}
  else if(z.end){
   box.innerHTML=`<div class="res" aria-live="polite">${FHU.endText(z,d,3,z.list.length,PASS)}</div>
    ${z.wrong.length?`<ul style="margin:8px 0">${z.wrong.map(q=>`<li>${WHY[q.kind](q)}</li>`).join('')}</ul>`:''}
    ${FHU.endBtns(z,'길 비교',PASS,['step4','4단계 4쿠션'])}`}
  else{const q=z.list[z.i],r=z.res,done=r&&!r.roll,lab=v=>q.kind==='clock'?clockName(v):v;
   box.innerHTML=`<div style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;font-size:13px;color:var(--mute)">${FHU.pos(z,z.list.length)}<div class="res" style="color:var(--ink)"><b>${ASK[q.kind](q)}</b>${SUB[q.kind](q)}</div><span>맞힘 ${z.ok}</span></div>
    <div style="display:grid;grid-template-columns:repeat(${q.o.length},minmax(0,1fr));gap:6px;margin-top:8px">${q.o.map(v=>`<button class="sbtn" data-a="${v}" ${r?'disabled':''} style="font-size:18px;font-weight:700;min-height:48px;${r&&v===q.ans?'opacity:1;background:#1f8a4c;color:#fff':r&&v===r.a?'opacity:1;background:var(--acc);color:#fff':''}">${lab(v)}</button>`).join('')}</div>
    <div class="res" aria-live="polite" style="margin:4px 0;min-height:${r?44:0}px">${!r?'':`<b class="${r.ok?'c-gold':'c-red'}">${r.ok?'맞았습니다':`정답은 ${lab(q.ans)}입니다`}</b>${WHY[q.kind](q)}${done&&!r.ok&&q.kind!=='land'&&r.shot?` ${lab(r.a)}${q.kind==='clock'?'으로':ro(r.a)} 치면 날 ${r1(r.shot.n)}에 떨어집니다.`:''}`}</div>
    <div class="g2" style="margin-top:0"><button class="sbtn" data-go="learn">그만하기</button><button class="sbtn" data-go="next" ${done?PRI:'disabled'}>다음</button></div>`}
  {const it=z?z.list[z.i]:d,s=it.s,c=it.c,f=s-c,n=r1(FHR.land(c));FHU.calc(this.body,z&&z.end?false:z&&!z.res?null:{read:[`출발 ${s}, 떨어뜨릴 날 ${n}`,FHU.atStart(s)],calc:[FHU.eq(`1쿠션 ${f}`,`출발 ${s}`,`− 계산값 ${c}`),`날 ${n}에 떨어지는 계산값이 ${c}입니다. ${way(c)} 먼저 날을 계산값으로 바꾸고, 1쿠션 = 출발 − 계산값으로 구합니다.`],thick:FHU.NOTHICK,tip:FHU.tip5(f),first:FHU.atFirst(f),land:[`3쿠션 날 ${n}`,'나무 틀의 포인트가 아니라 쿠션 날에서 봅니다.']})}
  FHU.nav(ID);el('fhRec').innerHTML=FHU.rec(d,N,PASS);
  this.api.render()},
 dir(){const z=this.q,d=this.d;if(!d||!this.L||z&&z.end)return null;let b,f;if(!z){f=d.s-d.c;b=(this.L[d.s]||{}).b||place(d.s,f)}else{const q=z.list[z.i],r=z.res;if(q.kind!=='land'&&(q.kind!=='clock'||q.adv)&&!r)return null;b=q.ok.b;f=q.f}const m=b&&read(b,f);return m&&[m.q,m.a]},
 draw(g,h){if(!this.d||!this.L)return;const{X,Y,k}=h,z=this.q;if(z&&z.end)return;const{grip,pill,nose,line,startBand,startTag,late,tipBall}=FHU.paint(g,h);this.avoid=[];
  const dot=(p,c)=>{g.fillStyle=c;g.strokeStyle='#15171a';g.lineWidth=1.5;g.beginPath();g.arc(X(p.x),Y(H),6,0,7);g.fill();g.stroke()};
  const path=(p,c,w,dash)=>{line(p.path.map(([x,y])=>({x,y})),c,w,dash);dot(p,c);for(let i=0;i<p.path.length;i+=6)this.avoid.push({x:X(p.path[i][0]),y:Y(p.path[i][1])})};
  const goal=n=>{const t={g:'t',p:inv.third(n),out:true},a=G.t.at(t.p);nose(t);g.strokeStyle=G.t.col;g.lineWidth=3;g.beginPath();g.arc(X(a.x),Y(a.y),9,0,7);g.stroke();pill(t,String(n),G.t.col,'#15171a',true)};
  const nums=(s,f,bg,fg)=>{pill(inv.start(s),String(s),G.sl.col,'#15171a',true);if(f!=null)pill({g:'f',p:inv.first(f)},String(f),bg||G.f.col,fg||'#15171a',true)};
  const aim=(b,s,f)=>{const me=read(b,f);if(me){line([me.q,me.a],'rgba(255,255,255,.35)',1.6,[6,6]);startTag(me,b)}};
  startBand(true);let b,tip;
  if(!z){const d=this.d,p=this.L[d.s],f=d.s-d.c;b=this.at0=p?p.b:place(d.s,f);for(const s of this.starts())if(s!==d.s&&s!==50)pill(inv.start(s),String(s),'rgba(12,16,24,.86)',G.sl.col);aim(b,d.s,f);
   SS.forEach((s,i)=>{if(this.seen[s]&&this.L[s]&&!(h.anim&&s===d.s))path(this.L[s],COLS[i],s===d.s?3:1.8)});nums(d.s,f);grip(inv.start(d.s));goal(r1(FHR.land(d.c)));tip=['see'+[d.s,d.c],{clk:FHR.clock(f),soon:SS.map(s=>this.L[s]&&this.L[s].path)}]}
  else{const q=z.list[z.i],r=z.res,done=r&&!r.roll;b=r&&r.shot?r.shot.b:q.ok.b;
   const open=q.kind==='land'||q.kind==='clock'&&!q.adv||r;if(open)aim(b,q.s,r&&r.shot?r.shot.f:q.f);
   if(done){if(!r.ok&&r.shot&&q.kind!=='land')path(r.shot,'#ff6a5c',2,[9,6]);path(q.ok,'#5fe08a',3)}
   if(r&&!r.ok&&r.shot&&r.shot.f!==q.f)pill({g:'f',p:inv.first(r.shot.f)},String(r.shot.f),'#d42a20','#fff',true);
   nums(q.s,open?q.f:null,r&&'#1f8a4c',r&&'#fff');if(q.kind!=='land'&&!q.adv||r)goal(q.n);
   tip=['q'+z.i,q.kind==='clock'&&!r?{text:'몇 시?'}:{clk:q.kind==='clock'?q.ans:FHR.clock(q.f)}];tip[1].soon=[q.ok.path,...q.o.map(a=>(mine(q,a)||{}).path)]}
  const at=h.anim||b;if(at)late(()=>drawBall(g,X(at.x),Y(at.y),Math.max(R*k,7),COL.w));this.avoid.push(...tipBall(this,tip[0],{...tip[1],balls:[b]}))},
 _t:{deal,hard,shoot,SS,CS}
});
})();
