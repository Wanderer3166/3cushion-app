// ===== 플러스 · 플러스 2 · 15시스템 (단쿠션 → 장쿠션 → 장쿠션) =====
// 2026-12-26 새로 만듦. 화면 틀은 dh.js의 LINEKIT을 함께 쓴다.
// 자리: 출발과 도착은 아래 장쿠션, 왼쪽 아래 코너가 0이고 한 칸에 10. 1쿠션은 왼쪽 단쿠션, 왼쪽 위 코너에서 내려온 칸 수 p.
// 숫자는 모두 틀의 포인트에서 읽는다. 3쿠션도 공이 그 포인트를 향해 들어오는 것으로 본다.
// 근거(레슨 영상의 말과 화면을 직접 확인, 2026-12-26)
//  이름의 구분(출발 20 이상 = 플러스, 20 안쪽 = 20을 더하는 플러스 2): 뽠주TV 185화 xQfUe3_3iK4
//  플러스 1쿠션 20·30·50 자리: 뽠주TV 176화 C0TPTStL64M, 양빵당구 Ke5GAlUJuRk
//  코너를 쳤을 때(출발 30 이상은 60과의 한가운데): 쫑프로 8FYMo5XUTvw, 양빵당구 코너값 표와 같음. 출발 20은 양빵당구 37.5
//  출발 5·10·15의 한 칸 값 5·7.5·10: 양빵당구 표, 뽠주TV 185화의 15 출발과 같음
// 15시스템(2026-12-28 추가): 같은 자리, 같은 숫자에 당점만 3시(반대편은 9시) 3팁. 도착 = 출발 + 1쿠션 + 15, 1쿠션은 코너 0에서 한 칸에 10
//  네 강의의 식이 같음: 양빵당구 0xxgGMLneM4, 쫑프로 pml5pZqRa0Y, 방수좋아 fjuuTZ2lxtQ, 김빠따 yjgjOKNq2Ts
//  쓰는 범위: 출발 30·도착 50 안쪽(쫑프로), 출발 25·도착 50 안쪽(방수좋아), 출발 30·도착 40 안쪽(김빠따), 도착 가운데 포인트 안쪽(양빵당구)
const PSR=(()=>({
 f15:{first:(s,p)=>10*p,land:(s,p)=>s+10*p+15,corner:s=>s+15,ok:(s,T)=>s<=30&&T<=50},
 rate:s=>2.5+s/2,                                            // 플러스 2: 1쿠션이 한 칸 내려올 때 늘어나는 값
 two:s=>s<20,                                                // 플러스 2로 계산하는 출발
 first(s,p){return PSR.two(s)?PSR.rate(s)*p:p>=.5?10+20*p:PSR.corner(s)-s+(20-(PSR.corner(s)-s))*p/.5}, // 1쿠션수. 플러스에서 코너 쪽은 출발마다 달라 코너값과 20 사이를 잇는다
 corner:s=>PSR.two(s)?s+20:s<30?37.5+(s-20)*.75:(s+60)/2,    // 코너를 쳤을 때의 도착
 land:(s,p)=>s+PSR.first(s,p)+(PSR.two(s)?20:0)              // 도착수
}))();
if(typeof module!=='undefined')module.exports=PSR;
if(typeof registerSystem==='function')(()=>{
const{GOLD,screen,kit,place,inside,near,pick,shuf,clamp,tipBox}=LINEKIT,{TIP}=FHU,say=FHU.say,POW=SPEEDS[1];
const YEL='#ffd84d',PNK='#ff9d94',PUR='#e3b8ff',GRN='#5fe08a',DARK='rgba(12,16,24,.86)',INK='#15171a';
// r0: 화면에 적는 1쿠션수와 도착수는 정수로(12-31 사용자: 38.75처럼 엄격할 필요 없이 39면 된다). 출발이 정수라 도착과 1쿠션을 따로 반올림해도 식이 맞는다. 길과 채점은 원래 값 그대로. n1은 한 칸의 값(9.5 등)에만 쓴다
const r0=v=>String(Math.round(v)),n1=v=>String(Math.round(v*100)/100),kan=p=>p===0?'코너':p===.5?'반 칸':p%1?Math.floor(p)+'칸 반':p+'칸';
// 화면마다 쓰는 규칙. add: 한 번 더 더하는 값, zero: 코너를 0으로 더하는지, pos: 고를 수 있는 1쿠션 자리, max: 도착의 끝
const PLUS={...PSR,clk:1.5,tip:'1시 반 3팁',max:80,add:s=>PSR.two(s)?20:0,zero:PSR.two,pos:(s,p)=>PSR.two(s)?s!==10||p%1===0:p>0},
 F15={...PSR.f15,clk:3,tip:'3시 3팁',max:50,add:()=>15,zero:()=>true,pos:()=>true};
const S0=s=>({x:s/10*D,y:H+DF}),A0=p=>({x:-DF,y:p*D});
const onS=(s,p,u)=>{const q=S0(s),a=A0(p);return{x:q.x+(a.x-q.x)*u,y:q.y+(a.y-q.y)*u}};
const startOf=(b,p)=>{const a=A0(p),dy=b.y-a.y;return dy<=1?null:(a.x+(b.x-a.x)*(H+DF-a.y)/dy)/D*10}; // 1쿠션 p와 수구를 잇는 선의 출발수
const ballAt=(s,p)=>place(u=>onS(s,p,u),.06);
// 도착 T: 2쿠션에서 틀의 T 포인트를 향해 들어와 날에 닿고, 튀어나와 T 포인트 앞에 있는 빨간 공(redAt)을 맞힌다
const redAt=T=>({x:clamp(T/10*D,R,W-R),y:H-R-(DF+R)});
const endOf=(q,T)=>{const x=T/10*D,t=(H-R-q[1])/(H+DF-q[1]),n=[clamp(q[0]+(x-q[0])*t,R,W-R),H-R],r=redAt(T),dx=r.x-n[0],dy=r.y-n[1],k=1-2*R/Math.hypot(dx,dy);return[n,[n[0]+dx*k,n[1]+dy*k]]};
// 2쿠션까지는 엔진, 도착은 자료의 숫자. 코너 가까이에서는 두 쿠션을 어느 쪽부터 맞아도 된다
function track(M,b,s,p){const h=head(M,b,p);return h&&[...h,...endOf(h[h.length-1],M.land(s,p))]}
function head(M,b,p){const a=A0(p),t=TIP(M.clk),r=fast(b,Math.atan2(a.y-b.y,a.x-b.x),POW,t[0],3-t[1],[],130,true,true);if(!r||!r.path)return null;
 const out=[r.path[0]];let l=false,u=false;for(const q of r.path.slice(1)){out.push(q);if(q[0]<R+1.5)l=true;if(q[1]<R+1.5)u=true;if(l&&u)break}
 return u?out:null}
// 고른 선 p로 쳤을 때 빨간 공이 맞는지(v2.32). 도착은 문제와 같은 식으로 계산한다(출발 20을 살짝 넘나들 때 식이 바뀌어 값이 튀지 않게)
const landAs=(M,s0,s,p)=>M===F15?M.land(s,p):PSR.two(s0)?s+PSR.rate(s)*p+20:s+(p>=.5?10+20*p:M.first(Math.max(20,s),p));
const hit=M=>(it,p)=>{const s=startOf(it.b,p),h=s!=null&&head(M,it.b,p);if(!h)return{ok:false};const o=redAt(it.T),c=[o.x,o.y],go=(h,T)=>FHU.ray(h[h.length-1],[T/10*D,H+DF],c),A=head(M,it.b,it.p),r=go(h,landAs(M,it.s,s,p)),early=r.pts.hit&&r.d.length===1&&go(A,it.T).d.length>1;return{ok:!!r.pts.hit&&!early&&(r.d.length<2||r.pts[1][1]>H-R-1),path:[...h.slice(0,-1),...r.pts]}};
const sum=(M,s,p)=>{const T=r0(M.land(s,p)),f=r0(M.first(s,p)),v=M.add(s);return v?`출발 ${s} + 1쿠션 ${f} + ${v} = 도착 ${T}`:p===0?`출발 ${s}에서 코너 = 도착 ${T}`:`출발 ${s} + 1쿠션 ${f} = 도착 ${T}`};
const cornerWhy=(M,s)=>M.add(s)?`출발 ${s}에 ${M.add(s)}${M.add(s)===15?'를':'을'} 더해 ${s+M.add(s)}입니다.`:s===20?'출발 20에서 코너를 치면 38입니다.':`출발 ${s}${s===60?'이면 그대로 60':`${FHU.jo(s,'과','와').slice(-1)} 60의 한가운데, ${PSR.corner(s)%1?'약 ':''}${r0(PSR.corner(s))}`}입니다.`;
LINEKIT.px.plus={track,startOf,onS,PLUS,F15};
const drawDeal=(M,z,s,p)=>{z.s=s;z.p=p;z.T=M.land(s,p);z.b=z.b||ballAt(s,p);z.path=z.b&&track(M,z.b,s,p);return z};
// ----- 그리기: 틀의 숫자. 출발과 도착은 같은 줄의 같은 숫자다 -----
function rail(q,s,T,ps,showS,bare){const{X,Y,o}=q,bot=(v,bg,fg,big)=>q.tag(X(v/10*D),Y(H)+o,r0(v),bg,fg,big),hide=v=>showS&&Math.abs(v-s)<4||T!=null&&Math.abs(v-T)<4;
 q.band([[X(0),Y(H)+o],[X(W),Y(H)+o]],'rgba(255,216,77,.28)');
 if(!bare)for(let v=0;v<=80;v+=10)if(!hide(v))bot(v,DARK,YEL);
 if(showS&&T!=null&&Math.abs(s-T)<4)q.tag(X(s/10*D),Y(H)+o,r0(s)===r0(T)?'출발 = 도착 '+r0(T):`출발 ${r0(s)} · 도착 ${r0(T)}`,PUR,INK,true);
 else{if(showS)bot(s,YEL,INK,true);if(T!=null)bot(T,PUR,INK,true)}
 // 단쿠션 숫자는 포인트(흰 점) 바로 안쪽에서 시작한다. 돌려주는 값은 고른 숫자의 오른쪽 끝(세모를 그 옆에 그린다)
 let end=0;for(const[p,t,on]of ps){const e=q.tag(0,Y(p*D),t,on===2?'#1f8a4c':on?PNK:DARK,on===2?'#fff':on?INK:PNK,!!on,X(0)-o*1.1);if(on)end=(e-X(0))/q.k}return end}
// 단쿠션에 적는 것(12-31 사용자: 2.75 같은 값은 뜻을 알 수 없음, 포인트의 값을 적고 칠 숫자만 그대로): 플러스 2는 한 칸의 값이 출발마다 달라 포인트에는 칸 수를 적는다. 플러스와 15시스템은 자리마다 값이 하나라 그 숫자를 적는다
const POS=[0,.5,1,1.5,2],labels=(M,s,hot,mark=1)=>{const two=M!==F15&&PSR.two(s);return[...new Set([...POS,...(hot!=null?[hot]:[])])].filter(p=>p===hot||hot==null||Math.abs(p-hot)>.3).filter(p=>p===0||p===hot||(two?p%1===0:M.pos(s,p))).map(p=>[p,p===0&&!M.zero(s)?'코너':two&&p!==hot&&p?kan(p):r0(M.first(s,p)),p===hot?mark:0])};
const line=(q,s,p,c,w=2,dash)=>q.line([S0(s),A0(p)],c,w,dash);
const grips=(q,s,p,end=0)=>{q.grip(clamp(s/10*D,R,W-R),H,0,-1,YEL);q.grip(end,Math.max(R,p*D),1,0,PNK)};
const TABS=[['ps-plus','플러스','출발 20 이상'],['ps-two','플러스 2','출발 20 안쪽'],['ps-15','15시스템','3팁, 도착 50 안쪽']];
const DIFF=`<div class="box"><h3>플러스와 플러스 2의 차이</h3><ul><li>둘 다 <b>단쿠션 → 장쿠션 → 장쿠션</b>으로 돌아오는 길이고, 숫자를 <b>더해서</b> 도착을 구합니다.</li><li><b>플러스</b>: 출발이 20 이상일 때. 출발 + 1쿠션 = 도착.</li><li><b>플러스 2</b>: 출발이 20 안쪽일 때. 한 번 더 <b>20</b>을 더합니다. 이름의 2가 이 20입니다.</li><li>이름은 사람마다 다르게 씁니다. 두 구간을 묶어 모두 플러스 투라고 부르는 강의도 많습니다. 부르는 이름이 달라도 숫자는 같습니다.</li><li>수구와 도착이 모두 가까우면 당점을 옆으로 내려 <b>15시스템</b>으로도 칠 수 있습니다.</li></ul></div>`;
const TIPS=tipBox('1시 반 3팁',['두 시스템 모두 <b>1시 반 3팁</b>입니다.','강의에서 「2팁」이라고 하는 당점이 이 자리입니다.','연습: 출발 60에서 코너를 쳐서 60으로 돌아오면 당점과 세기가 맞는 것입니다.']);
const SRC=[['뽠주TV 185화','xQfUe3_3iK4','플러스와 플러스 2의 구분, 20 안쪽의 숫자'],['뽠주TV 176화','C0TPTStL64M','플러스의 숫자, 공을 먼저 맞힐 때'],['야매당구쫑프로','8FYMo5XUTvw','코너를 치면 60과의 한가운데'],['양빵당구 통합편','Ke5GAlUJuRk','좁은 구간 표, 코너값, 1쿠션 자리']];
// 두 화면은 출발 구간만 다르다. o: 출발들, 문제 만들기, 설명
function make(o){const M=o.M||PLUS,lim=(s,p)=>{while(p>0&&M.land(s,p)>M.max)p-=.5;return p};
screen({id:o.id,name:o.name,head:o.head,sub:o.sub,group:'플러스 시스템',navName:'플러스 종류',tabs:TABS,clk:M.clk,tipText:M.tip,src:o.src||SRC,
 init(d){d.s=o.S.includes(d.s)?d.s:o.s0;d.p=lim(d.s,POS.includes(d.p)?d.p:1)},
 path:d=>{const b=ballAt(d.s,d.p);return b&&track(M,b,d.s,d.p)},
 act:()=>false,hit:hit(M),best:q=>`1쿠션 ${FHU.kan2(q.ans)}`,base:[S0(o.s0),A0(1)],
 learn:d=>`<div class="res" aria-live="polite" style="margin-top:4px;min-height:44px"><b class="big">${sum(M,d.s,d.p)}</b>${d.p===0?cornerWhy(M,d.s):`1쿠션은 ${say('왼쪽 위 코너')}에서 ${kan(d.p)}입니다.`}</div><p style="margin:4px 0 0;font-size:13px;color:var(--mute);text-align:center">출발과 1쿠션의 세모를 손으로 끌어 옮깁니다.</p>`,
 grab(m,p){const f=p.x<D*.8&&p.y<H-D*.7,s=p.y>H-D*.7;if(m.d)return f?{k:'p'}:s?{k:'s'}:null;const now=startOf(m.q.b,m.f),x=p.x/D*10,y=p.y/D;
  return f?{k:'p',off:Math.abs(m.f-y)<.4?m.f-y:0}:s?{k:'s',off:now!=null&&Math.abs(now-x)<6?now-x:0}:null},
 drag(h,p,d){if(h.k==='s')d.s=near(o.S,p.x/D*10);else d.p=near(POS,p.y/D);d.p=lim(d.s,d.p)},
 move(h,p,q){let v;if(h.k==='p')v=p.y/D+h.off;else{const s=S0(p.x/D*10+h.off),dx=s.x-q.b.x;if(dx<=1)return null;v=(q.b.y-(s.y-q.b.y)*(q.b.x+DF)/dx)/D}return clamp(Math.round(v*20)/20,0,2.6)},
 dir(d,it,f){if(f!=null)return[it.b,A0(f)];const z=d||it;return[S0(z.s),A0(z.p)]},
 drawLearn(q,d,me){const b=ballAt(d.s,d.p),T=M.land(d.s,d.p),p=track(M,b,d.s,d.p),end=rail(q,d.s,T,labels(M,d.s,d.p),true);line(q,d.s,d.p,'rgba(255,255,255,.75)');if(me.shown)q.way(p,GRN);{const e=redAt(T);q.red([e.x,e.y])}grips(q,d.s,d.p,end);return{b,key:o.id+[d.s,d.p],soon:[p],balls:[redAt(T)]}},
 drawQuiz(q,it,f,r,me){const ln=it.kind==='line',end=redAt(it.T),s=ln&&!r?startOf(it.b,f):it.s,seen=!['corner','back'].includes(it.kind)||r,bare=it.adv&&!r,from=it.kind==='from'&&!r;
  if(ln&&!r){const near5=s!=null?clamp(Math.round(s),0,80):0,end=rail(q,0,null,bare?[]:[...labels(M,o.two?near(o.S,near5):30,null).filter(([p])=>Math.abs(p-f)>.3),[f,M===PLUS&&!o.two&&f<.45?'코너 쪽':r0(M.first(clamp(o.two?Math.min(s==null?0:s,19):Math.max(s==null?20:s,20),0,80),f)),1]],false,bare);
   if(s!=null){q.line([{x:s/10*D,y:H+DF},A0(f)],'#fff',2.5);if(s<80)grips(q,s,f,end)}}
  else if(from){rail(q,0,it.T,[[0,'코너',1]],false,true)}
  else if(bare){rail(q,it.s,null,it.kind==='corner'?[[0,'코너',1]]:[],true,true);if(it.kind!=='pos')line(q,it.s,it.p,'rgba(255,255,255,.75)')}
  else{rail(q,it.s,r?it.T:null,it.kind==='corner'?[[0,'코너',1]]:labels(M,it.s,r?it.p:null,2),true);if(r||it.kind==='corner')line(q,it.s,it.p,'rgba(255,255,255,.75)');
   if(r&&ln&&(!r.ok||r.near)){const s2=startOf(it.b,f);if(s2!=null)q.line([S0(s2),A0(f)],r.ok?GOLD:'#ff6a5c',2.5,[9,6])}
   if(r&&me.shown)q.way(it.path,GRN)}
  if(seen)q.red([end.x,end.y]);return{b:from?null:it.b,key:o.id+'q'+me.q.i,soon:[it.path],balls:seen?[end]:[]}},
 calc:d=>{const s=d.s,p=d.p,T=r0(M.land(s,p)),f=r0(M.first(s,p)),ab=M.first(s,p)%1?'약 ':'',v=M.add(s),c0=p===0&&!M.zero(s),two=M!==F15&&PSR.two(s),rt=n1(PSR.rate(s));return{read:[`출발 ${s}, 도착 ${T}`,`${say('왼쪽 아래 코너')}가 0이고 한 칸에 10입니다. 출발과 도착을 같은 ${say('아래 장쿠션')}에서 읽습니다.`],
   calc:c0?[`출발 ${s}에서 코너 → ${T}`,(s===20?'':`(${s} + 60) ÷ 2 = ${T}. `)+cornerWhy(M,s)+' 코너는 0으로 더하지 않습니다.']:[FHU.eq(`1쿠션 ${f}`,`도착 ${T}`,v&&`− 보정 ${v}`,`− 출발 ${s}`),`1쿠션 = 도착${v?` − ${v}`:''} − 출발입니다.${v?` ${v}${/[05]$/.test(v)&&v%10?'는':'은'} ${M===F15?'옆 회전만 줄 때':'출발이 20 안쪽일 때'} 도착이 그만큼 늘어나 미리 빼는 값입니다.`:''}`],
   thick:FHU.NOTHICK,tip:M===F15?['3시 3팁','위아래 없이 옆 회전만 다 줍니다. 1시 반으로 치면 15가 맞지 않습니다.']:['1시 반 3팁','출발과 도착에 상관없이 하나입니다.'],
   first:[p===0?say('왼쪽 위 코너'):`${say('왼쪽 단쿠션')} ${kan(p)}`,p===0?'코너의 포인트를 겨냥합니다.':`${say('왼쪽 위 코너')}에서 셉니다. ${M===F15?`한 칸에 10이므로 ${FHU.kan2(p)}의 값은 ${ab}${f}입니다.`:two?`출발 ${s}에서는 한 칸에 ${rt}이므로 ${FHU.kan2(p)}의 값은 ${ab}${f}입니다.`:'반 칸이 20이고 거기서 반 칸마다 10씩 늡니다.'}`],land:[`3쿠션 ${T}`,'공은 이 포인트를 향해 들어옵니다.']}},
 deal:o.deal,hard:o.hard,guide:()=>o.guide()+(o.diff||DIFF)+(o.tips||TIPS)+o.note})}
// 문제 섞기: 코너 cn개, 계산 5개까지, 나머지는 손으로 선 찾기
const deal=(M,cs,cn,aims,lines)=>()=>{const out=[];
 for(const s of shuf([...cs]).slice(0,cn)){const a=Math.round(M.corner(s)),op=new Set([a]);for(const v of shuf([a-5,a+5,a+10,a-10]))if(op.size<4&&v>s-15)op.add(v);out.push(drawDeal(M,{kind:'corner',o:[...op].sort((x,y)=>x-y),ans:a,ask:`출발 ${s}에서 코너를 치면 도착은?`,why:cornerWhy(M,s)},s,0))}
 for(const[s,p]of shuf([...aims]).slice(0,5-cn)){const f=Math.round(M.first(s,p)),op=[...new Set([f,...POS.filter(v=>M.pos(s,v)).map(v=>Math.round(M.first(s,v)))])].sort((a,b)=>a-b);out.push(drawDeal(M,{kind:'aim',o:op,ans:f,ask:`출발 ${s}에서 빨간 공을 맞히는 1쿠션수는?`,why:sum(M,s,p)},s,p))}
 for(const[s,p]of shuf([...lines])){if(out.length>=10)break;const b=onS(s,p,.2+Math.random()*.3);if(!inside(b)||b.x<R+60)continue;
  out.push(drawDeal(M,{kind:'line',b,ans:p,tol:.15,f0:clamp(p+(p<.9?1:p>1.6?-1:pick([-1,1]))*(.6+Math.random()*.4),0,2.6),ask:'이 수구로 빨간 공을 맞히는 선을 찾으세요',why:sum(M,s,p)},s,p))}
 return out};
// 심화: 5로 떨어지지 않는 출발, 당구대에 숫자 없이. 1쿠션을 칸으로 3, 거꾸로 도착 2, 코너 1, 코너로 보내는 출발 1, 선 찾기 3(허용 0.1칸)
// S: 출발들, ok(s,p): 낼 수 있는 조합, P: 선 찾기의 1쿠션 자리, cs: 코너를 칠 출발들
const hard=(M,S,ok,P,cs)=>()=>{const out=[],used=new Set(),W4=[.5,1,1.5,2],ops=(a,l)=>{const o=[a];for(const v of l)if(o.length<4&&v>0&&o.every(x=>Math.abs(x-v)>=2))o.push(v);return o.sort((x,y)=>x-y)};
 const get=l=>{for(let i=0;i<400;i++){const s=pick(S),p=pick(l);if(ok(s,p)&&!used.has(s)){used.add(s);return[s,p]}}for(;;){const s=pick(S),p=pick(l);if(ok(s,p))return[s,p]}};
 const add=(z,s,p)=>out.push(drawDeal(M,z,s,p)),v=M.add,rest=(s,p)=>`${sum(M,s,p)}. 1쿠션 ${r0(M.first(s,p))}${FHU.jo(r0(M.first(s,p))).slice(-1)} ${kan(p)}입니다.`;
 for(let i=0;i<3;i++){const[s,p]=get(W4);add({kind:'pos',o:W4,lab:kan,ans:p,ask:`출발 ${s}, 도착 ${r0(M.land(s,p))}. 1쿠션은 몇 칸?`,why:rest(s,p)},s,p)}
 for(let i=0;i<2;i++){const[s,p]=get(W4),a=Math.round(M.land(s,p));add({kind:'back',o:ops(a,shuf([a-(v(s)||10),a+5,a-5,a+10])),lab:n1,ans:a,ask:`출발 ${s}에서 1쿠션 ${kan(p)}을 치면 도착은?`,why:rest(s,p)},s,p)}
 const[c1,c2]=shuf([...cs]),a=Math.round(M.corner(c1));
 add({kind:'corner',o:ops(a,shuf([a-4,a+4,a+8,a-8])),lab:n1,ans:a,ask:`출발 ${c1}에서 코너를 치면 도착은?`,why:cornerWhy(M,c1)},c1,0);
 add({kind:'from',o:ops(c2,shuf([c2-4,c2+4,c2+8,c2-8,c2+12])),ans:c2,ask:`코너를 쳐서 도착 ${r0(M.corner(c2))}에 보내는 출발은?`,why:cornerWhy(M,c2)},c2,0);
 for(let i=0;out.length<10&&i<900;i++){const[s,p]=i<300?get(P):[pick(S),pick(P)];if(!ok(s,p))continue;const b=onS(s,p,.2+Math.random()*.3);if(!inside(b)||b.x<R+60)continue;const z=drawDeal(M,{kind:'line',b,ans:p,tol:.1,f0:clamp(p+(p<.9?1:p>1.6?-1:pick([-1,1]))*(.6+Math.random()*.4),0,2.6),ask:'이 수구로 빨간 공을 맞히는 선을 찾으세요',why:`${sum(M,s,p)}. 1쿠션은 ${FHU.kan2(p)}입니다.`},s,p);if(z.path)out.push(z)}
 return shuf(out)};
const range=(a,b,ok)=>Array.from({length:b-a+1},(_,i)=>a+i).filter(ok);
const grid=(S,P,ok)=>S.flatMap(s=>P.filter(p=>ok(s,p)).map(p=>[s,p]));
const plusOk=(s,p)=>PSR.land(s,p)<=80&&(s>20||p<=1); // 출발 20에서 멀리 보내는 길은 강의에 예가 적고 엔진과도 5 넘게 달라 문제에서 뺌
make({id:'ps-plus',name:'플러스 · 출발 20 이상',head:'<b>플러스</b> 시스템',sub:'출발수와 1쿠션수를 더하면 도착입니다.',S:[20,30,40,50,60,70,80],s0:30,
 deal:deal(PLUS,[30,40,50,60,70,80],2,grid([20,30,40,50],[.5,1,1.5,2],plusOk),grid([25,30,35,40,45,50],[.5,1,1.5,2],plusOk)),
 hard:hard(PLUS,range(22,49,s=>s%5),(s,p)=>PSR.land(s,p)<=80,[.5,.6,.75,.9,1,1.2,1.25,1.4,1.5,1.75,1.9,2],range(32,78,s=>s%2===0&&s%10)),
 guide:()=>`<div class="box"><h3>1쿠션을 정하는 순서</h3><ol><li>맞힐 공이 있는 <b style="color:light-dark(#7a3fb0,#e3b8ff)">도착수</b>를 ${say('아래 장쿠션')}에서 읽습니다. ${say('왼쪽 아래 코너')}가 0이고 한 칸마다 10입니다. 공은 그 포인트를 향해 들어와 쿠션을 맞고 튀어나옵니다.</li><li><b class="c-gold">출발수</b>도 같은 쿠션, 같은 숫자입니다. 수구와 1쿠션을 잇는 선을 뒤로 늘여 틀의 포인트에서 읽습니다.</li><li>도착에서 출발을 뺀 값이 <b class="c-red">1쿠션수</b>입니다. 도착 60, 출발 30이면 30을 칩니다.</li></ol><p style="margin:6px 0 0">1쿠션수는 ${say('왼쪽 위 코너')}에서 반 칸이 20, 1칸이 30, 1칸 반이 40, 2칸이 50입니다.</p></div>
  <div class="box"><h3>코너를 칠 때</h3><p>코너는 0으로 더하지 않습니다. 출발 30부터는 출발과 <b>60의 한가운데</b>로 갑니다.</p><div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));text-align:center;font-size:13px;margin-top:6px">${[30,40,50,60,70,80].map(s=>`<div>${s}<br><b style="font-size:16px">${PSR.corner(s)}</b></div>`).join('')}</div></div>`,
 note:`<div class="box"><h3>공을 먼저 맞힐 때</h3><ul><li>수구 자리가 아니라, 제1적구를 맞고 나가는 선을 뒤로 늘여 출발수를 읽습니다.</li><li>많이 꺾여 나가면 회전이 늘어 짧아지고, 거의 곧게 밀고 나가면 휘어서 달라집니다. 빈쿠션으로 숫자를 익힌 뒤에 맞춰 보세요.</li><li>새 천에서는 미끄러져 조금 길어집니다.</li></ul></div>`});
make({id:'ps-two',two:true,name:'플러스 2 · 출발 20 안쪽',head:'<b>플러스 2</b> 시스템',sub:'출발수와 1쿠션수를 더하고 20을 더 더합니다.',S:[5,10,15],s0:15,
 deal:deal(PLUS,[5,10,15],1,grid([5,10,15],POS,(s,p)=>p>0&&(s!==10||p%1===0)),[...grid([5,10,15],[0,1,2],()=>true),[15,.5],[15,1.5]]),
 hard:hard(PLUS,range(5,15,s=>s!==10),(s,p)=>!(s>7&&s<13&&p>1.2&&p<1.8),[.5,.75,1,1.25,1.5,1.75,2],range(5,15,s=>s%5)), // 출발 10의 1칸 반은 자료끼리 달라 그 둘레는 뺌
 guide:()=>`<div class="box"><h3>1쿠션을 정하는 순서</h3><ol><li><b style="color:light-dark(#7a3fb0,#e3b8ff)">도착수</b>에서 먼저 <b>20을 뺍니다.</b></li><li>거기서 <b class="c-gold">출발수</b>를 빼면 <b class="c-red">1쿠션수</b>입니다. 도착 45, 출발 15이면 45 − 20 − 15 = 10입니다.</li></ol><p style="margin:6px 0 0">출발이 코너에 가까울수록 1쿠션 한 칸의 값이 작아집니다. 코너는 늘 0입니다.</p>
  <table style="width:100%;text-align:center;border-collapse:collapse;margin-top:8px;font-size:14px"><tr><th>출발</th><th>코너</th><th>1칸</th><th>2칸</th></tr>${[5,10,15].map(s=>`<tr><td>${s}</td>${[0,1,2].map(p=>`<td style="padding:3px 0"><b>${r0(PSR.first(s,p))}</b> → ${r0(PSR.land(s,p))}</td>`).join('')}</tr>`).join('')}</table><p style="margin:4px 0 0;font-size:13px;color:var(--mute)">굵은 글씨가 1쿠션수, 화살표 뒤가 도착수입니다.</p></div>`,
 note:`<div class="box"><h3>언제 쓰나요</h3><ul><li>수구가 단쿠션에 가까워 좁게 돌아 나오는 앞돌리기, 짧은 비껴치기, 3뱅크에 씁니다.</li><li>공이 가파르게 들어오므로 도착 40 안쪽에서는 조금 짧게 떨어질 수 있습니다.</li></ul></div>`});
// 15시스템. 문제는 도착 30~50만: 30 안쪽은 엔진과 5 넘게 다르고 자료끼리도 달라 뺌
const ok15=(s,p)=>{const T=F15.land(s,p);return T>=30&&F15.ok(s,T)};
make({id:'ps-15',M:F15,name:'15시스템 · 3시 3팁',head:'<b>15시스템</b>',sub:'도착에서 15를 빼고, 출발수를 빼면 1쿠션수입니다.',S:[10,15,20,25,30],s0:20,
 deal:deal(F15,[15,20,25,30],2,grid([10,15,20,25,30],[.5,1,1.5,2],ok15),grid([10,15,20,25,30],POS,ok15)),
 hard:hard(F15,range(11,29,s=>s%5),ok15,[.25,.4,.5,.75,.9,1,1.25,1.5,1.75,2],range(16,29,s=>s%5)),
 guide:()=>`<div class="box"><h3>1쿠션을 정하는 순서</h3><ol><li><b style="color:light-dark(#7a3fb0,#e3b8ff)">도착수</b>에서 먼저 <b>15를 뺍니다.</b></li><li>거기서 <b class="c-gold">출발수</b>를 빼면 <b class="c-red">1쿠션수</b>입니다. 도착 40, 출발 20이면 40 − 15 − 20 = 5입니다.</li></ol><p style="margin:6px 0 0">1쿠션수는 ${say('왼쪽 위 코너')}가 0이고 한 칸마다 10입니다. 출발이 어디든 같습니다.</p></div>
  <div class="box"><h3>빠르게 보는 법</h3><ul><li>코너를 치면 출발에서 <b>한 칸 반</b> 뒤에 도착합니다. 한 칸 반이 15입니다.</li><li>더 멀리 보내야 하면 모자란 만큼 1쿠션을 코너에서 내려 칩니다. 반 칸이 모자라면 반 칸입니다.</li></ul></div>`,
 diff:`<div class="box"><h3>언제 쓰나요</h3><ul><li><b>출발 30 안쪽, 도착 50 안쪽</b>에서 씁니다. 수구가 단쿠션 쪽에 있는 3뱅크, 앞돌리기, 비껴치기입니다.</li><li>출발이 40이나 50이면 15만큼 늘어나지 않고 짧게 떨어집니다. 그때는 <b>플러스</b>로 칩니다.</li><li>길은 플러스 2와 같습니다. 플러스 2는 1시 반 3팁에 20을 더하고, 15시스템은 옆 3팁에 15를 더합니다.</li></ul></div>`,
 tips:tipBox('3시 3팁',['<b>3시 3팁</b>입니다. 반대쪽으로 돌릴 때는 <b>9시 3팁</b>입니다.','위아래 없이 옆 회전만 다 줍니다.','3레일쯤 가는 세기로 가볍게 밀어 칩니다.']),
 note:`<div class="box"><h3>알아 둘 점</h3><ul><li>수구가 1쿠션 바로 앞에 있으면 세게 칠 때 튕겨서 달라집니다. 부드럽게 칩니다.</li><li>도착이 30보다 가까우면 계산보다 길게 떨어지기 쉬워 문제에서 뺐습니다.</li><li>공을 먼저 맞힐 때는 얇게 맞혀야 숫자대로 갑니다. 두껍게 맞으면 달라집니다. 앞돌리기는 조금 길어지는 편입니다.</li></ul></div>`,
 src:[['양빵당구','0xxgGMLneM4','도착 − 15 계산, 3시 3팁, 쓰는 범위'],['야매당구쫑프로','pml5pZqRa0Y','출발 30·도착 50 안쪽, 공을 먼저 맞힐 때'],['방수좋아 당구TV','fjuuTZ2lxtQ','코너를 치면 한 칸 반, 빠르게 보는 법'],['당구왕김빠따','yjgjOKNq2Ts','앞돌리기와 비껴치기에 쓰기']]});
})();
