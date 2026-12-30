// ===== 파이브 앤 하프 배우기 · 4단계: 4쿠션 라인과 보정 =====
// 1쿠션수 = 출발 − 4쿠션 라인 + 보정(FHR.aim4, 자료). 공의 길은 자료의 3쿠션 날과 4쿠션 라인 자리에 맞춘 것(FHU.sysPath)이고, 출발 50의 길을 기준으로 비교한다.
(()=>{
const ID='fh-four',N=10,PASS=8,SS=[30,40,50,60,70,80,90],LS=[20,30,40,50];
const{G,say,inv,el,PRI,read,side,ballOn,startNum,onStart}=FHU;
const pick=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const raw=(s,L)=>s-L,aim=(s,L)=>FHR.aim4(s,L),fix=FHR.fix4,sg=n=>n>0?'+'+n:n<0?'−'+-n:'0';
const eq=(s,L)=>`출발 ${s} − 라인 ${L}${raw(s,L)===0||s===50?'':` ${fix(s)>0?'+':'−'} 보정 ${Math.abs(fix(s))}`} = 1쿠션 ${aim(s,L)}`;
const has=(s,L)=>raw(s,L)>=0&&aim(s,L)>=0;
// 수구는 출발 쿠션 바로 앞에 놓는다(출발마다 조건이 같아야 비교가 된다)
const US=Array.from({length:40},(_,i)=>.04+i*.01);
const place=(s,f)=>{for(const u of US){const b=ballOn(s,f,u);if(b)return b}return null};
// 같은 출발 자리에서 겨냥만 바꾼 길: 보정한 길(ok), 보정하지 않은 길(no), 출발 50의 기준 길(ref)
const refs={},ref=L=>refs[L]||(refs[L]=from(50,50-L));
const from=(s,f)=>{const b=place(s,f),r=b&&FHU.sysPath(b,s,f);return b&&{b,...(r&&r.p!=null?r:{})}};
const calc=(s,L)=>({ok:from(s,aim(s,L)),no:from(s,raw(s,L)),ref:ref(L)});
const opts=(right,wrong)=>{const o=[right];for(const w of wrong)if(o.length<4&&w>=0&&!o.includes(w))o.push(w);return o.sort((a,b)=>a-b)};
// 라인 자리 2, 보정량 2, 1쿠션수 6 (기준 1, 코너 1, 보정 4)
function deal(){const l=shuf([...LS]).slice(0,2).map(L=>({kind:'line',s:50,L,ans:L,o:LS}));
 const f=[pick([60,70]),pick([30,40])].map(s=>({kind:'fix',s,L:pick(LS.filter(L=>raw(s,L)>0)),ans:fix(s),o:[-5,-2.5,2.5,5]}));
 const n=(s,L)=>{const c=aim(s,L),r=raw(s,L),k=Math.abs(fix(s))||2.5;return{kind:'aim',s,L,ans:c,o:opts(c,r===0?[k,2*k,10,15]:s===50?[c+5,c-5,c+2.5,c+10]:[r,r-fix(s),r+2*fix(s),c+10,c+5])}};
 const c=pick([[30,30],[40,40]]);
 return[...l,...f,...shuf([n(50,pick([20,30,40])),n(...c),n(60,pick(LS)),n(70,pick(LS)),n(40,pick([20,30])),n(80,pick(LS))])]}
// 심화: 10으로 떨어지지 않는 출발(보정이 0.5 단위), 라인 숫자는 감추고 자리만. 1쿠션 6(코너 1), 거꾸로 라인 구하기 3, 보정량 1
const HS=[34,36,38,42,44,56,58,62,64,66,68,72,74,76,78,82,84],hok=(s,L)=>raw(s,L)>0&&aim(s,L)>=3;
function hard(){const used=new Set(),get=()=>{for(let k=0;k<500;k++){const s=pick(HS),L=pick(LS);if(!used.has(s)&&hok(s,L)){used.add(s);return{adv:true,s,L}}}};
 const n=()=>{const q=get(),c=aim(q.s,q.L),r=raw(q.s,q.L),x=fix(q.s);return{...q,kind:'aim',ans:c,o:opts(c,[r,r-x,r+2*x,c+10,c+5])}};
 const back=()=>{const q=get();return{...q,kind:'back',f:aim(q.s,q.L),ans:q.L,o:LS}},z=get(),x=fix(z.s),e=pick([30,40]);
 return shuf([n(),n(),n(),n(),n(),{adv:true,kind:'aim',s:e,L:e,ans:0,o:opts(0,[2.5,5,10])},back(),back(),back(),{...z,kind:'fix',ans:x,o:[x,-x,2*x,z.s-50].sort((a,b)=>a-b)}])}
const WHY=q=>q.kind==='back'?`출발 ${q.s} − 1쿠션 ${q.f} ${fix(q.s)>0?'+':'−'} 보정 ${Math.abs(fix(q.s))} = 라인 ${q.L}입니다.`:q.kind==='fix'&&q.adv?`(${q.s} − 50) ÷ 4 = ${sg(q.ans)}입니다.`:q.kind==='line'?`${q.L===20?`${say('왼쪽 위 코너')}가 20 라인입니다.`:`코너에서 ${{30:'1포인트',40:'1과 3분의 1포인트쯤',50:'2포인트'}[q.L]} 떨어진 자리가 ${q.L} 라인입니다.`} 출발 50에서는 1쿠션 ${50-q.L}입니다.`
 :q.kind==='fix'?`50에서 ${Math.abs(q.s-50)} 떨어져 있으니 2.5씩 ${Math.abs(q.s-50)/10}번, ${q.s>50?'더합니다':'뺍니다'}.`
 :raw(q.s,q.L)===0?'1쿠션이 코너(0)일 때는 보정하지 않고 1시 반 3팁으로 칩니다.':q.s===50?'출발 50은 기준이라 보정이 없습니다.':`출발이 50보다 ${q.s>50?'크면 길어지므로 더합니다':'작으면 짧아지므로 뺍니다'}.`;
// 기준 길과의 차이를 말로
const gap=(r,o)=>{if(!r||r.p==null||!o)return'';const d=r.p-o.p;return Math.abs(d)<.15?'기준과 같은 자리에 닿습니다':`기준보다 ${Math.abs(d).toFixed(1)}칸 ${d>0?'길게':'짧게'} 닿습니다`};
registerSystem({
 id:ID,group:'파이브 앤 하프 배우기',name:'4단계 · 4쿠션 라인과 보정',short:'4. 4쿠션',tag:'파이브앤하프 4',
 mount(strip,body,api){this.api=api;const d=api.data(ID);this.d=d;d.s=d.s||70;d.L=d.L||30;this.q=null;this.run=(this.run||0)+1;this.setup();
  strip.innerHTML=FHU.BOX;this.body=body;this.guide();FHU.noTip();
  strip.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset;
   if(a.l){d.L=+a.l;this.stop();this.setup();api.save();this.show()}
   else if(a.k)this.play(a.k);
   else if(a.a)this.answer(+a.a);
   else if(a.go==='quiz'||a.go==='adv'){const adv=a.go==='adv';this.stop();this.q={adv,list:adv?hard():deal(),i:0,ok:0,res:null,wrong:[],end:false};this.show()}
   else if(a.go==='learn'){this.stop();this.q=null;this.show()}
   else if(a.go==='step5')FHU.go('fh-real');
   else if(a.go==='next')this.next()};
  this.show()},
 // 출발은 당구대의 노란 숫자를 끌거나 눌러 고른다(가까운 숫자에 붙는다). 수구를 잡고 끌어도 된다
 starts(){return SS.filter(s=>has(s,this.d.L))},
 tap(p){const b=this.at0,on=b&&Math.hypot(p.x-b.x,p.y-b.y)<R*3;if(this.q||!on&&!onStart(p))return false;this.off=on?this.d.s-startNum(p):0;this.pull(p);return true},
 pull(p){const n=startNum(p)+this.off,d=this.d,s=this.starts().reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a);if(s===d.s)return;d.s=s;this.stop();this.setup();this.show()},
 drag:{get(){return null},set(p){const s=curSys();if(!s.q)s.pull(p)},done(){}},
 stop(){this.run++;this.api.stopAnim()},
 setup(){this.C=calc(this.d.s,this.d.L);this.seen={};this.last=null},
 roll(path,done){const me=++this.run;this.api.stopAnim();this.api.animPath(path,()=>{if(me===this.run&&curSys()===this)done()})},
 play(k){const r=this.C[k];if(!r||!r.path)return;this.last=k;this.seen[k]=0;this.roll(r.path,()=>{this.seen[k]=1;this.show()});this.show()},
 answer(a){const z=this.q;if(!z||z.res||z.end)return;const q=z.list[z.i],ok=a===q.ans;FHU.solved(this.d);this.api.save();z.res={a,ok};if(ok)z.ok++;else z.wrong.push(q);
  const r=q.kind==='aim'?from(q.s,a):from(q.s,aim(q.s,q.L));z.res.shot=r&&r.path?r:null;if(z.res.shot){z.res.roll=true;this.roll(r.path,()=>{z.res.roll=false;this.show()})}this.show()},
 next(){const z=this.q,d=this.d;if(!z||!z.res)return;this.stop();z.res=null;
  if(++z.i>=z.list.length){z.i--;z.end=true;FHU.finish(d,z,PASS);this.api.save()}this.show()},
 guide(){this.rot=FHU.pose();this.body.innerHTML=`
   <div class="box"><h3>1쿠션을 정하는 순서</h3><ol>
    <li><b style="color:light-dark(#7a3fb0,#e3b8ff)">4쿠션 라인</b>을 읽습니다. ${say('왼쪽 위 코너')}가 20, 1포인트가 30, 2포인트가 50입니다. 40은 그 사이, 1포인트에 가까운 쪽입니다.</li>
    <li><b class="c-gold">출발수</b>에서 라인을 뺍니다.</li>
    <li>출발이 50에서 10 멀어질 때마다 2.5씩 보정합니다. 50보다 크면 더하고, 작으면 뺍니다.</li>
    <li>뺀 값이 0이면 코너를 치는 것입니다. 보정하지 않고 당점을 2시 반에서 <b>1시 반</b>으로 올립니다. 팁 수는 그대로 3팁입니다.</li></ol>
    <div style="display:grid;grid-template-columns:repeat(${SS.length},minmax(0,1fr));text-align:center;font-size:14px;margin-top:6px">${SS.map(s=>`<div><b class="c-gold">${s}</b><br>${sg(fix(s))}</div>`).join('')}</div></div>
   ${FHU.tipBox()}
   <div class="box"><h3>3쿠션과 다른 점</h3><ul><li>당점은 3쿠션과 같이 <b>2시 반 3팁</b>입니다.</li><li>출발 보정은 4쿠션 가까이 있는 공을 맞힐 때 씁니다. 3쿠션 가까이면 보정하지 않고, 그 중간이면 1에서 2만 보정합니다.</li><li>출발 80 이상은 자료마다 보정이 조금씩 다릅니다(80은 7~10).</li></ul></div>
   <div class="box"><h3>내 기록</h3><div id="fhRec"></div></div>
   <div class="box"><p style="font-size:13px;color:var(--mute);margin:0">공의 길은 자료의 라인 자리에 맞춰 그렸고, 휘는 모양만 물리 엔진을 따랐습니다. 실제 당구대와는 조금 다를 수 있습니다.</p></div>`;FHU.drawTip()},
 show(){const d=this.d,z=this.q,box=el('fhBox');if(!box)return;
  this.api.setHead('파이브 앤 하프 <b>4단계</b>','라인을 빼고, 출발에 따라 보정합니다.');
  const seg=(at,vs,now,name)=>`<div class="seg" role="group" aria-label="${name}">${vs.map(v=>`<button data-${at}="${v}" aria-pressed="${v===now}" style="padding-left:2px;padding-right:2px">${v}</button>`).join('')}</div>`;
  if(!z){const{s,L}=d,C=this.C,same=aim(s,L)===raw(s,L),l=this.last,t=l&&this.seen[l]?C[l]:null;
   box.innerHTML=`<div style="display:grid;grid-template-columns:40px minmax(0,1fr);align-items:center;font-size:14px;font-weight:700"><span>라인</span>${seg('l',LS.filter(v=>has(s,v)),L,'4쿠션 라인')}</div>
    <div class="res" aria-live="polite" style="margin:8px 0;min-height:44px"><b>${eq(s,L)}</b>${t?(s===50?'이 길이 기준입니다.':`${l==='ok'?(same?'이 겨냥은':'보정하면'):'보정하지 않으면'} ${gap(t,C.ref)}.`):(s===50?'출발 50의 길이 기준입니다.':same?'1쿠션이 코너(0)라서 보정하지 않고 1시 반 3팁으로 칩니다.':'보정이 있을 때와 없을 때를 쳐서 비교해 보세요.')+' 출발은 당구대의 노란 숫자를 끌어 바꿉니다.'}</div>
    <div style="display:grid;grid-template-columns:repeat(${same?3:4},minmax(0,1fr));gap:6px">${same?`<button class="sbtn" data-k="ok">1쿠션 ${aim(s,L)} 치기</button>`:`<button class="sbtn" data-k="no" style="border-bottom:4px solid #ffb347">보정 없이 ${raw(s,L)}</button><button class="sbtn" data-k="ok" style="border-bottom:4px solid #5fe08a">보정해서 ${aim(s,L)}</button>`}${FHU.starts()}</div>`}
  else if(z.end){
   box.innerHTML=`<div class="res" aria-live="polite">${FHU.endText(z,d,4,N,PASS)}</div>
    ${z.wrong.length?`<ul style="margin:8px 0">${z.wrong.map(q=>`<li>${q.kind==='line'?WHY(q):q.kind==='fix'?`출발 ${q.s}의 보정은 ${sg(q.ans)}`:eq(q.s,q.L)}</li>`).join('')}</ul>`:''}
    ${FHU.endBtns(z,'길 비교',PASS,['step5','5단계 실전'])}`}
  else{const q=z.list[z.i],r=z.res,ask=q.kind==='line'?'표시한 4쿠션 자리는 몇 라인인가요?':q.kind==='fix'?`출발 ${q.s}의 보정은 얼마인가요?`:q.kind==='back'?`1쿠션 ${q.f}${FHU.ro(q.f)} 치면 4쿠션 몇 라인?`:q.adv?'표시한 자리로 보내는 1쿠션수는?':`4쿠션 라인 ${q.L}으로 보내는 1쿠션수는?`;
   const sub=q.kind==='line'?`${say('왼쪽 단쿠션')}에서 읽습니다`:q.kind==='fix'?'4쿠션을 볼 때 1쿠션수에 더하거나 빼는 값':q.kind==='back'?`${side(q.s)}의 출발 ${q.s}. 보정까지 거꾸로 풉니다`:q.adv?`${side(q.s)}의 출발 ${q.s}. 라인은 자리를 보고 읽습니다`:`${side(q.s)}의 출발 ${q.s}, 2시 반`;
   box.innerHTML=`<div style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;font-size:13px;color:var(--mute)">${FHU.pos(z,N)}<div class="res" style="color:var(--ink)"><b>${ask}</b>${sub}</div><span>맞힘 ${z.ok}</span></div>
    <div style="display:grid;grid-template-columns:repeat(${q.o.length},minmax(0,1fr));gap:6px;margin-top:8px">${q.o.map(v=>`<button class="sbtn" data-a="${v}" ${r?'disabled':''} style="font-size:18px;font-weight:700;min-height:48px;${r&&v===q.ans?'opacity:1;background:#1f8a4c;color:#fff':r&&v===r.a?'opacity:1;background:var(--acc);color:#fff':''}">${q.kind==='fix'?sg(v):v}</button>`).join('')}</div>
    <div class="res" aria-live="polite" style="margin:4px 0;min-height:${r?44:0}px">${!r?'':`<b class="${r.ok?'c-gold':'c-red'}">${r.ok?'맞았습니다':q.kind==='aim'?'정답':'틀렸습니다'}${q.kind==='aim'?`: ${eq(q.s,q.L)}`:''}</b>${WHY(q)}${!r.ok&&q.kind==='aim'&&!r.roll&&r.shot&&Math.abs(r.shot.p-ref(q.L).p)>=.15?` 1쿠션 ${r.a}${FHU.ro(r.a)} 치면 ${gap(r.shot,ref(q.L))}.`:''}`}</div>
    <div class="g2" style="margin-top:0"><button class="sbtn" data-go="learn">그만하기</button><button class="sbtn" data-go="next" ${r?PRI:'disabled'}>다음</button></div>`}
  {const it=z?z.list[z.i]:d,s=it.s,L=it.L,r0=raw(s,L),f=aim(s,L),x=fix(s);FHU.calc(this.body,z&&z.end?false:z&&!z.res?null:{read:[`출발 ${s}, 4쿠션 라인 ${L}`,`${FHU.atStart(s)} 라인 ${L}은 ${L===20?say('왼쪽 위 코너'):`${say('왼쪽 위 코너')}에서 ${{30:'1칸',40:'1과 3분의 1칸',50:'2칸'}[L]}`}입니다.`],calc:[FHU.eq(`1쿠션 ${f}`,`출발 ${s}`,`− 라인 ${L}`,f!==r0&&`${x>0?'+':'−'} 보정 ${Math.abs(x)}`),r0===0?'1쿠션 = 출발 − 라인입니다. 코너를 칠 때는 보정하지 않습니다.':s===50?'1쿠션 = 출발 − 라인입니다. 출발 50은 기준이라 보정이 없습니다.':`1쿠션 = 출발 − 라인 + 보정입니다. 보정은 (출발 − 50) ÷ 4 = ${sg(x)}입니다.`],thick:FHU.NOTHICK,tip:FHU.tip5(f),first:FHU.atFirst(f),land:[`4쿠션 라인 ${L}`,`${say('왼쪽 단쿠션')}의 날에서 봅니다.`]})}
  FHU.nav(ID);el('fhRec').innerHTML=FHU.rec(d,N,PASS);
  this.api.render()},
 dir(){const z=this.q,C=this.C;if(!C||z&&z.end)return null;let b,f;if(!z){const no=this.last==='no';b=(no?C.no:C.ok).b;f=no?raw(this.d.s,this.d.L):aim(this.d.s,this.d.L)}else{if(!z.res)return null;const q=z.list[z.i];f=aim(q.s,q.L);b=from(q.s,f).b}const m=b&&read(b,f);return m&&[m.q,m.a]},
 draw(g,h){if(!this.d||!this.C)return;if(this.rot!==FHU.pose()){this.rot=FHU.pose();setTimeout(()=>{if(curSys()===this&&el('fhBox')){this.guide();this.show()}})}
  const{X,Y,k}=h,z=this.q;this.avoid=z&&z.end?[]:LS.map(n=>({x:X(0)+20,y:Y(FHR.line4[n]*D)}));if(z&&z.end)return;
  const q=z?z.list[z.i]:{s:this.d.s,L:this.d.L,kind:'learn'},{grip,pill,nose,board,line,startBand,startTag,late,tipBall}=FHU.paint(g,h),r=z&&z.res;
  const P=p=>p.map(([x,y])=>({x,y})),lq={g:'l',p:FHR.line4[q.L]},sq=inv.start(q.s),fp=(f,bg,fg)=>pill({g:'f',p:inv.first(f)},String(f),bg,fg,true);
  const end=(t,c)=>{g.fillStyle=c;g.strokeStyle='#15171a';g.lineWidth=1.5;g.beginPath();g.arc(X(t.x),Y(t.y),6,0,7);g.fill();g.stroke()};
  const way=(t,c,w,dash)=>{if(t&&t.path){line(P(t.path),c,w,dash);end(t,c)}};
  startBand(true);
  const hideLine=(q.kind==='line'||q.adv)&&!r; // 라인 문제에서는 숫자를 숨기고 자리만 보인다
  const goal=()=>{const a=G.l.at(lq.p);g.strokeStyle=G.l.col;g.lineWidth=3;g.beginPath();g.arc(X(a.x),Y(a.y),9,0,7);g.stroke();if(!hideLine)pill(lq,String(q.L),G.l.col,'#15171a',true)};
  // 단쿠션 출발은 수구와 라인 숫자가 겹치므로 고른 라인만 적고 나머지는 눈금만
  if(!hideLine){if(q.s<=50)board(['l'],q.L);else for(const n of LS)nose({g:'l',p:FHR.line4[n]})}
  let b=null;
  if(q.kind==='learn'){const C=this.C,l=this.last;b=this.at0=(l==='no'?C.no:C.ok).b;
   if(q.s!==50)way(C.ref,'rgba(255,255,255,.5)',1.6,[7,6]);
   for(const[n,c]of[['no','#ffb347'],['ok','#5fe08a']])if(this.seen[n])way(C[n],c,n===l?3:1.8);
   const f=l==='no'?raw(q.s,q.L):aim(q.s,q.L),me=read(b,f);if(me){line([me.q,me.a],'rgba(255,255,255,.3)',1.6,[6,6]);startTag({...me},b)}
   pill(sq,String(q.s),G.sl.col,'#15171a',true);grip(sq);if(aim(q.s,q.L)!==raw(q.s,q.L)&&l==='no')fp(raw(q.s,q.L),'#ffb347','#15171a');else fp(aim(q.s,q.L),G.f.col,'#15171a')}
  else{const good=from(q.s,aim(q.s,q.L)),mine=r&&r.shot;
   if(q.kind!=='line'||r){b=mine?mine.b:good.b;const me=read(b,mine&&q.kind==='aim'?r.a:aim(q.s,q.L));if(me&&(q.kind==='aim'||r)){if(r)line([me.q,me.a],'rgba(255,255,255,.3)',1.6,[6,6]);if(r)startTag(me,b)}
    pill(sq,String(q.s),G.sl.col,'#15171a',true)}
   if(r&&!r.roll){if(q.s!==50)way(ref(q.L),'rgba(255,255,255,.5)',1.6,[7,6]);if(!r.ok&&q.kind==='aim')way(mine,'#ff6a5c',2,[9,6]);way(good,'#5fe08a',3)}
   if(r){if(!r.ok&&q.kind==='aim')fp(r.a,'#d42a20','#fff');fp(aim(q.s,q.L),'#1f8a4c','#fff')}}
  if(q.kind==='back'&&!r)fp(q.f,G.f.col,'#15171a');else goal();if(q.kind==='learn')for(const s of this.starts())if(s!==q.s&&s!==50)pill(inv.start(s),String(s),'rgba(12,16,24,.86)',G.sl.col);
  const at=h.anim||b;if(at)late(()=>drawBall(g,X(at.x),Y(at.y),Math.max(R*k,7),COL.w));
  // 문제에서는 코너(1시 반)인지가 답의 실마리라, 풀기 전에는 당점을 찍지 않는다
  const C=this.C,F=aim(q.s,q.L),ask=q.kind==='aim'&&!r,way0=q.kind==='learn'?[C.ok.path,C.no.path,C.ref&&C.ref.path]:[from(q.s,F).path,(ref(q.L)||{}).path,...(q.kind==='aim'?q.o.map(f=>(from(q.s,f)||{}).path):[])];
  this.avoid.push(...tipBall(this,q.kind==='learn'?'see'+[q.s,q.L]:'q'+z.i,{clk:ask?0:q.kind==='fix'||hideLine?2.5:FHR.clock(q.kind==='learn'&&this.last==='no'?raw(q.s,q.L):F),text:ask?'당점은?':'',balls:[b||place(q.s,F)],soon:way0}))},
 _t:{deal,hard,from,calc,aim,raw,has}
});
})();
