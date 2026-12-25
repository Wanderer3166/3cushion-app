// ===== 실전 게임 모드 =====
// 초구 배치에서 시작해 내가 정한 당점·두께·세기로 치고, 공이 멈춘 자리에서 이어 친다.
// 득점하면 같은 이닝을 계속, 실패하면 다음 이닝. 핸디(목표 점수)에 닿으면 이닝 수와 에버리지를 기록한다.
// 화면: 당구대를 화면 가득 그리고, 조작판은 공이 없는 쪽에 반투명으로 띄운다(끌어서 옮기기 가능).
// index.html 의 전역(st, render, drawBase, X, Y, ctx, geo, cv, save, $, setMode …)을 쓴다.
(()=>{
// 앱 버전: GitHub에 올릴 때마다 올림(12-21 사용자 요청). sw.js 캐시 이름·README 버전 기록·git 태그와 맞춤
const APP_VER='2.03',APP_DATE='2026-12-25';
const TH=[16,14,12,10,8,6,4,2,1]; // 두께 16분의 n (16=정면)
const thName=n=>({16:'정면',14:'7/8',12:'3/4',10:'5/8',8:'1/2',6:'3/8',4:'1/4',2:'1/8',1:'1/16'}[n]||`${n}/16`);
// 세기 1~10 → 초속(mm/s). 1=1m/s(아주 약하게) … 10=7m/s(강타). (12-21 재조정: 쿠션 에너지 손실을 실제에 가깝게 키움)
// 테이블 보통에서 대각선 샷 기준 쿠션 수: 세기 1≈1~2, 5≈3~4, 7≈5, 10≈7
const pwV=p=>Math.round(1600*Math.pow(6,(p-1)/9)); // v1.17 새 물리(쿠션에서 실제만큼 힘을 잃음)에 맞춰 1.6~9.6 m/s: 대각선 기준 세기5≈4쿠션, 7≈5, 10≈7(이전 체감 유지)
const f3=n=>(Math.round(n*1000)/1000).toFixed(3);
const g0=()=>({balls:null,target:20,side:1,score:0,inning:1,run:0,high:0,log:[],done:false,
 aim:{ob:'r',th:8,dir:-1,fine:0},sd:2,vn:1,pw:5,preview:false,hist:[],vol:70,mini:false,pos:null});
// 샷 종류(v1.29, 사용자 승인 "전부 물리로"): 공은 맞는 순간의 당점과 큐 속도만 안다(접촉 약 0.001초, 팔로우 스루는 영향 없음).
// 그래서 샷 = 「상단 당점 높이 + 세기」 묶음. 고르면 그 값으로 바꾸고(옆 당점 방향은 유지), 그 뒤 경로는 물리 엔진이 계산.
// 묶음 값은 일반적인 스트로크 습관을 옮긴 시작값 — 사용자가 정하면 바꿀 것.
const SHOTS={n:{nm:'일반'},pu:{nm:'밀어치기',vn:3,pw:4,why:'최대 상단·부드럽게 → 일찍 앞으로 꺾임'},lf:{nm:'롱 팔로우',vn:2,pw:7,why:'상단·강하게 → 늦게 꺾이며 길게'},
 sf:{nm:'숏 팔로우',vn:1,pw:4,why:'약한 상단·부드럽게'},sp:{nm:'스핀샷',vn:-1.5,sd:2.6,pw:5,why:'절반 이상 두께 + 4시·8시 하단 옆 당점'},dr:{nm:'끌어치기',vn:-2,pw:5,why:'하단·중간 세기 → 맞은 뒤 뒤로 끌려옴'}};
const shotSig=()=>[G.sd,G.vn,G.pw].map(x=>Math.round(x*100)).join(',');
const SHOT=()=>{const k=G&&G.shot,s=SHOTS[k];return s&&G.shotSig===shotSig()?s:SHOTS.n};
function applyShot(k){const s=SHOTS[k];if(!s||k==='n'){G.shot=undefined;return}
 const sg=G.sd<0?-1:1,vn=s.vn,sd=s.sd!=null?sg*s.sd:sg*Math.min(Math.abs(G.sd||0),Math.sqrt(Math.max(0,9-vn*vn)));
 G.sd=sd;G.vn=vn;clockFromTip();tipFromClock();G.pw=s.pw;G.shot=k;G.shotSig=shotSig()}
const CW=124; // 고정 조작판 기둥 안쪽 폭(배율 1 기준, v1.23)
let missSig='',popPinch=false,lastPt=null,stW=0,mounted=false,G=null,anim=null,trail=null,ui=null,toastT=0;
const UNDO_MAX=10; // 되돌리기: 최근 10샷까지(사용자 요청: 두세 번 이상)
const stk=()=>G.undo||(G.undo=[]);
// 번갈아 치기(2인): 내 공 = 흰공, 상대 공 = 노란공. 차례인 사람의 점수는 G.score 등에, 기다리는 사람 것은 G.p[공]에 둔다.
const CUE=()=>(G&&G.two&&G.turn)||'w';
const OTH=()=>CUE()==='w'?'y':'w'; // 상대 수구(적구 1)
const OBS=()=>['w','y','r'].filter(k=>k!==CUE());
const PN=k=>k==='w'?'나':'상대';
const PF=['score','inning','run','high','target'];
const pStats=()=>Object.fromEntries(PF.map(f=>[f,G[f]]));
function switchTurn(){const a=CUE(),b=a==='w'?'y':'w';G.p=G.p||{};G.p[a]=pStats();
 const n=G.p[b]||{score:0,inning:1,run:0,high:0,target:G.target};PF.forEach(f=>G[f]=n[f]);G.turn=b}
const meStats=()=>CUE()==='w'?pStats():G.p.w, opStats=()=>CUE()==='y'?pStats():G.p.y;
// 판 저장 칸에 넣을 내용(설정 제외)
const SNAP=['balls','score','inning','run','high','target','log','done','aim','sd','vn','pw','two','turn','p','opT'];
const snap=()=>JSON.parse(JSON.stringify(Object.fromEntries(SNAP.map(k=>[k,G[k]]))));

function breakPos(side){return{w:{x:W/4,y:H/2+side*152.4},y:{x:W/4,y:H/2},r:{x:3*W/4,y:H/2}}}
function newGame(keep=true){
 const o=G;G=g0();
 if(o&&keep)['target','side','hist','preview','vol','vol0','barPos','lock','lockAng','autoFs','resume','slot','two','opT','popTap','popSc','popPos','oldBars','popHide','dkSc','bpSc','ballPos','bpTab','bpHide','miniPos','padB','bgm','shot','shotSig','cueSq'].forEach(k=>G[k]=o[k]);
 if(G.two){const me=o&&o.two?(o.turn==='y'&&o.p&&o.p.w?o.p.w.target:o.target):G.target;G.target=me||G.target;G.turn='w';G.p={y:{score:0,inning:1,run:0,high:0,target:G.opT||G.target}}}
 G.balls=breakPos(G.side);G.aim={ob:'r',th:8,dir:G.side>0?-1:1,fine:0};
 trail=null;G.undo=[];st.game=G;save();
}
// 두께 → 겨냥 각도. dir −1 = 적구 왼쪽, +1 = 오른쪽 (수구에서 바라본 기준)
function aimAngle(s=G,q=CUE()){
 const c=s.balls[q],o=s.balls[s.aim.ob],dx=o.x-c.x,dy=o.y-c.y,d=Math.hypot(dx,dy);
 const a=Math.asin(Math.min(1,(1-s.aim.th/16)*2*R/d));
 return Math.atan2(dy,dx)+(s.aim.th===16?0:s.aim.dir<0?-a:a)+s.aim.fine*Math.PI/180;
}
const curAng=()=>G.free!=null?G.free:aimAngle();
// 겨냥선이 처음 닿는 공(가상 공 위치). cut<0 = 적구 왼쪽
function ghost(ang){
 const c=G.balls[CUE()],dx=Math.cos(ang),dy=Math.sin(ang);let best=null;
 for(const k of OBS()){const o=G.balls[k],ox=o.x-c.x,oy=o.y-c.y,t=ox*dx+oy*dy;if(t<=0)continue;
  const pd=Math.abs(ox*dy-oy*dx);if(pd>=2*R)continue;const u=t-Math.sqrt(4*R*R-pd*pd);
  if(!best||u<best.u)best={u,k,x:c.x+dx*u,y:c.y+dy*u,cut:(ox*dy-oy*dx)/(2*R)}}
 return best;
}
const vt=()=>3-G.vn; // 소수 팁 허용(engine S0v)
// 당점: 시계 방향(0~11.5시, 반 시 단위)과 팁 수(0~3, 반 팁 단위) → 좌우 sd·상하 vn
function tipFromClock(){const a=G.clk*Math.PI/6;G.sd=Math.round(G.tip*Math.sin(a)*100)/100;G.vn=Math.round(G.tip*Math.cos(a)*100)/100}
function clockFromTip(){G.tip=Math.min(3,Math.round(Math.hypot(G.sd,G.vn)*2)/2);let h=Math.atan2(G.sd,G.vn)*6/Math.PI;G.clk=((Math.round(h*2)/2)%12+12)%12}
function tipStep(dc,dt){if(G.clk==null)clockFromTip();if(dc){if(!G.tip)G.tip=1;G.clk=((G.clk+dc)%12+12)%12}if(dt)G.tip=Math.max(0,Math.min(3,G.tip+dt));tipFromClock();refresh();render();save()}
function tipTxt(){if(G.clk==null)clockFromTip();const t=G.tip,h=G.clk;if(!t)return'정중앙';return`${Math.floor(h)||12}시${h%1?' 반':''} ${t}팁`}
function thFromCut(cut){const n=Math.max(1,Math.min(16,Math.round((1-Math.abs(cut))*16)));return n===16?'정면':`${cut<0?'왼쪽':'오른쪽'} ${thName(n)}`}

// ===== 소리 (Web Audio 합성). v1.34(사용자: 공 소리가 둔탁함 → 실제 당구장 소리에 가깝게)
// 페놀 수지 공끼리 부딪는 소리는 아주 짧고(약 10~30ms) 밝은 '딱': 공의 고유 진동이 수 kHz(지름 61.5mm 공 첫 모드 ≈ 5~9kHz).
// 그래서 높은 대역의 짧은 잡음 + 감쇠하는 고음 몇 개 + 낮은 몸통 소리를 조금, 세게 칠수록 더 밝게. 당구장 울림은 짧은 잔향으로.
let AC=null,NB=null,BUS=null,MUS=null;const lastSnd={};
function ac(){
 if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();
  NB=AC.createBuffer(1,Math.floor(AC.sampleRate*0.3),AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // 잔향(넓은 실내): 0.9초 지수 감쇠 잡음, 높은 소리는 더 빨리 사라지게
  const L=Math.floor(AC.sampleRate*1.3),ir=AC.createBuffer(2,L,AC.sampleRate);for(let c=0;c<2;c++){const x=ir.getChannelData(c);let lp=0;for(let i=0;i<L;i++){const e=Math.exp(-i/(AC.sampleRate*0.26));lp+=(Math.random()*2-1-lp)*(0.5-0.4*i/L);x[i]=lp*e}}
  const cv2=AC.createConvolver();cv2.buffer=ir;const wet=AC.createGain();wet.gain.value=0.42;BUS=AC.createGain();BUS.connect(AC.destination);BUS.connect(cv2).connect(wet).connect(AC.destination);
  document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()})}
 if(AC.state==='suspended'&&!document.hidden)AC.resume();return AC;
}
function env(a,t,amp,dec,atk=0.0006){const g=a.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,amp),t+atk);g.gain.exponentialRampToValueAtTime(0.0001,t+dec);return g}
function burst(a,t,amp,type,freq,q,dec,to){
 const s=a.createBufferSource();s.buffer=NB;const f=a.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;
 s.connect(f).connect(env(a,t,amp,dec)).connect(to||BUS);s.start(t,Math.random()*0.2);s.stop(t+dec+0.02);
}
function tone(a,t,amp,freq,dec,wave='sine',drop=0.82,to){
 const o=a.createOscillator();o.type=wave;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*drop,t+dec);
 o.connect(env(a,t,amp,dec)).connect(to||BUS);o.start(t);o.stop(t+dec+0.02);
}
function snd(k,v){
 const GG=G||st.game||{},vol=(GG.vol!=null?GG.vol:70)/100;if(vol<=0)return;const a=ac();if(!a)return;const t=a.currentTime;
 if(lastSnd[k]&&t-lastSnd[k]<0.012)return;lastSnd[k]=t;const rnd=x=>x*(0.94+Math.random()*0.12);
 if(k==='b'){const s=Math.max(0.04,Math.min(1,v/3200)),amp=s**0.6*vol;          // 공끼리: 밝고 짧은 '딱'
  // v1.35 사용자: 너무 날카로움 → 4kHz 이상은 줄이고 2~3kHz '딱' + 1kHz대 몸통을 키움
  burst(a,t,amp*0.75,'bandpass',rnd(2200+900*s),1.2,0.014+0.008*s);              // 딱 하는 순간
  tone(a,t,amp*0.26,rnd(2900),0.03,'sine',0.98);tone(a,t,amp*0.08,rnd(4700),0.016,'sine',0.98);
  tone(a,t,amp*0.3,rnd(1450),0.028,'triangle',0.93);tone(a,t,amp*0.16,rnd(820),0.03,'sine',0.9)} // 몸통
 else if(k==='c'){const s=Math.max(0.03,Math.min(1,v/3000)),amp=s**0.75*vol*0.6;  // 쿠션: 고무에 먹히는 '퉁' + 레일 나무 울림 조금
  burst(a,t,amp,'lowpass',380+300*s,0.8,0.09);tone(a,t,amp*0.7,rnd(120),0.12,'sine',0.8);burst(a,t,amp*0.25,'bandpass',rnd(1600),3,0.035)}
 else if(k==='q'){const amp=(0.25+v*0.6)*vol*0.7;                                  // 큐 가죽 팁이 공을 칠 때 '톡'
  burst(a,t,amp*0.8,'bandpass',rnd(2200),1.6,0.018);tone(a,t,amp*0.3,rnd(3400),0.02,'sine',0.97);burst(a,t,amp*0.35,'lowpass',500,0.7,0.04)}
}
// ===== 배경 음악(v1.34 사용자 요청, 은은하게; v1.35 피아노만): 합성 피아노로 느린 코드 진행을 계속 만들어 냄. 메뉴에서 끔/조용히/보통
const BGM={on:false,t:0,i:0,tm:0};
const CH=[[57,60,64,67],[53,57,60,64],[55,59,62,65],[52,55,59,62],[50,53,57,60],[55,59,62,67]]; // Am7 Fmaj7 G7 Em7 Dm7 G
const mf=n=>440*2**((n-69)/12);
function bgmOn(){const GG=G||st.game||{},lv=GG.bgm||0;if(!lv){bgmOff();return}const a=ac();if(!a)return;
 if(!MUS){MUS=a.createGain();const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;MUS.connect(lp).connect(BUS)}
 MUS.gain.setTargetAtTime([0,0.05,0.1][lv]*((GG.vol!=null?GG.vol:70)/70),a.currentTime,0.5);
 if(BGM.on)return;BGM.on=true;BGM.t=a.currentTime+0.2;BGM.i=0;const step=()=>{if(!BGM.on)return;const a2=AC;while(BGM.t<a2.currentTime+1.5){bgmBar(a2,BGM.t,BGM.i++);BGM.t+=4.8}BGM.tm=setTimeout(step,700)};step()}
function bgmOff(){BGM.on=false;clearTimeout(BGM.tm);if(MUS&&AC)MUS.gain.setTargetAtTime(0,AC.currentTime,0.3)}
function bgmBar(a,t,i){const c=CH[i%CH.length];
 const pat=[[0,c[0]],[0.02,c[1]],[0.6,c[2]],[1.2,c[3]+12],[2.4,c[1]+12],[3.0,c[2]],[3.6,c[3]+12]];pat.forEach(([dt,n0],j)=>{if(j>2&&Math.random()<0.3)return;const n=n0+(j>2&&Math.random()<0.25?12:0);const tt=t+dt+Math.random()*0.05;
  [1,2,3].forEach((h,k)=>{const o=a.createOscillator();o.type='sine';o.frequency.value=mf(n)*h;const g=a.createGain();g.gain.setValueAtTime(0.0001,tt);g.gain.exponentialRampToValueAtTime([0.2,0.05,0.02][k]*(n<55?0.8:1),tt+0.006);g.gain.exponentialRampToValueAtTime(0.0001,tt+2.6/h);o.connect(g).connect(MUS);o.start(tt);o.stop(tt+2.7)})})} // 피아노 비슷한 소리

// ===== 조작 막대 (당구대 밖 여백에 나눠 배치, 손잡이로 끌어 옮기기) =====
// 막대 3개: 상태(점수·전체화면·회전고정·되돌리기·메뉴) / 겨냥(먼저 맞힐 공·두께·미세) / 치기(당점·세기·치기)
// size()가 GAME.layout(가로,세로)을 불러 막대 자리를 정하고, 남은 공간에 당구대를 최대 크기로 그린다.
const css=`
#gUI{position:absolute;inset:0;pointer-events:none;font:13px/1.25 "Noto Sans KR",system-ui,sans-serif;color:#fff}
#gUI .bar{position:absolute;pointer-events:auto;display:flex;align-items:center;gap:4px;padding:4px;background:rgba(20,24,30,.42);border:1px solid rgba(255,255,255,.2);border-radius:12px;text-shadow:0 1px 2px rgba(0,0,0,.9)}
#gUI .bar{flex-wrap:wrap;justify-content:center}
/* 좁은 화면(접은 폰 세로): 버튼을 조금 작게 해서 막대가 한 줄에 들어가게 */
#gUI.cmp button{min-width:32px;min-height:34px;padding:0 3px}
#gUI.cmp .grip{min-width:16px;width:16px}
#gUI.cmp .thk{min-width:44px;font-size:12px}
#gUI.cmp .thc{width:46px;height:29px}
#gUI.cmp .tipc{width:44px;height:44px}
#gUI.cmp .tipk button{min-width:32px;min-height:30px}
#gUI.cmp input[type=range]{width:72px}
#gUI.cmp .shoot{min-width:58px;font-size:16px}
#gUI.cmp .bar{gap:3px;padding:3px}
#gUI .bar.v{flex-direction:column;flex-wrap:nowrap}
#gUI .box2{flex-wrap:wrap;justify-content:center}
#gUI button{font:inherit;color:#fff;background:rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.32);border-radius:9px;min-height:38px;min-width:38px;cursor:pointer;padding:0 5px;flex:none}
#gUI button[aria-pressed=true]{background:rgba(255,255,255,.85);color:#111;text-shadow:none}
#gUI button:disabled{opacity:.4}
#gUI button:focus-visible{outline:3px solid #ffd84d;outline-offset:1px}
#gUI .grip{min-width:22px;width:22px;padding:0;border:0;background:none;color:rgba(255,255,255,.6);font-size:16px;cursor:grab;touch-action:none;align-self:stretch}
#gUI .v .grip{width:auto;min-height:22px;height:22px}
#gUI .sc{font-weight:800;font-size:15px;white-space:nowrap;text-align:center;padding:0 3px}
#gUI .sc .pl{opacity:.55}#gUI .sc .pl.on{opacity:1;color:#ffd84d}#gUI .sc .dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:2px;vertical-align:middle}
#gUI .sc small{display:block;font-weight:400;font-size:11px;opacity:.9}
#gUI .val{font-weight:800;color:#ffd84d;white-space:nowrap;text-align:center}
#gUI .thk{min-width:64px;font-size:13px}
#gUI .v .thk{min-width:0}
#gUI .dot{display:inline-block;width:16px;height:16px;border-radius:50%;vertical-align:-3px;box-shadow:inset -2px -2px 3px rgba(0,0,0,.35)}
#gUI .tipw{display:flex;flex-direction:column;align-items:center;gap:1px}
#gUI .tipc{width:52px;height:52px;cursor:pointer;touch-action:none}
#gUI .tipw .val{font-size:11px}
#gUI .thc{width:60px;height:38px;flex:none}
#gUI .g2 .thc{grid-column:1/-1;justify-self:center;order:0;width:76px;height:48px}
#gUI .tipk{display:grid;grid-template-columns:1fr 1fr;gap:3px}
#gUI .tipk button{min-width:38px;min-height:34px;font-size:15px}
#gUI .tipk button[id^=gTp]{font-size:12px}
#gUI .pw{display:flex;align-items:center;gap:4px}
#gUI .v .pw{flex-direction:column}
#gUI input[type=range]{width:110px;min-height:36px;accent-color:#ffd84d;touch-action:none}
#gUI .v input[type=range]{writing-mode:vertical-lr;direction:rtl;width:36px;height:96px;min-height:0}
#gUI .shoot{background:rgba(224,56,44,.8);border-color:rgba(255,130,120,.85);font-weight:800;font-size:17px;min-height:48px;min-width:76px}
#gUI .sr{display:flex;align-items:center;gap:4px}
#gUI .v .sr{align-items:stretch}
#gUI .v .shoot{min-width:0;width:48px;writing-mode:vertical-rl;letter-spacing:4px}
#gUI .v .pw .val{font-size:11px}
#gUI .box2{display:flex;align-items:center;gap:4px}
#gUI .g2 #gL{order:1}#gUI .g2 #gR{order:2}#gUI .g2 #gTh{order:3}#gUI .g2 #gFm{order:4}#gUI .g2 #gFp{order:5}
#gUI .box2.g2{display:grid;grid-template-columns:1fr 1fr;gap:4px}
#gUI .g2 .full{grid-column:1/-1}
#gUI .toast{position:absolute;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.62);padding:8px 18px;border-radius:12px;font-weight:800;font-size:22px;pointer-events:none;transition:opacity .3s;white-space:nowrap;color:#ffd84d}
#gUI .msg{position:absolute;font-size:12px;background:rgba(0,0,0,.45);padding:2px 10px;border-radius:8px;pointer-events:none;white-space:nowrap;max-width:96%;overflow:hidden;text-overflow:ellipsis}
#gUI .msg b{color:#ffd84d}
/* 공 누르면 뜨는 큰 두께·당점 팝업 (12-21 지인 의견: 폰에서 두께·당점 고르기 어려움) */
#gUI .pop{position:absolute;pointer-events:auto;background:rgba(16,18,22,.14);text-shadow:0 1px 3px #000,0 0 3px #000,0 0 1px #000;transform-origin:0 0;border:1px solid rgba(255,255,255,.28);border-radius:16px;padding:8px;display:flex;flex-direction:column;gap:6px;width:max-content;box-shadow:0 6px 24px rgba(0,0,0,.5);max-width:calc(100% - 8px)}
#gUI .pop .sec{display:flex;flex-direction:column;align-items:center;gap:6px}
#gUI .pop h4{margin:0;font-size:17px;font-weight:700;opacity:.95}
#gUI .pop .big{font-size:25px;font-weight:800;color:#ffd84d;min-height:24px;text-align:center}
#gUI .pop canvas{touch-action:none;cursor:pointer;border-radius:12px;background:transparent}
#gUI .pop button{background:rgba(30,34,40,.35)}#gUI .pop .shoot{background:rgba(192,40,32,.75)}#gUI .pop input[type=range]{opacity:.95}
#gUI .pop .k{display:flex;gap:5px;justify-content:center}
#gUI .pop .obs{display:flex;align-items:center;gap:6px}#gUI .pop .obs button{min-width:40px;min-height:36px}
#gUI .pop .sc{font-weight:800;font-size:22px;white-space:nowrap;padding:0 2px}#gUI .pop .sc small{font-weight:600;font-size:14px;opacity:.9;margin-left:4px}
#gUI .pop .pm2{font-size:15px;font-weight:600;opacity:1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;min-height:15px}
#gUI.pm #b_st,#gUI.pm #gMsg{display:none!important}
#gUI .pop.port .pb{gap:4px}#gUI .pop.port .k{display:grid;grid-template-columns:repeat(2,auto)}#gUI .pop.sm .k button{min-width:48px;padding:0 4px}
#gUI .pop.port .ss{flex-direction:row;flex-basis:100%;justify-content:center}
#gUI .pop.sm button{min-width:48px;min-height:46px;font-size:21px}#gUI .pop.sm .big{font-size:21px;min-height:21px}#gUI .pop.sm h4{font-size:15px}#gUI .pop.sm{padding:5px;gap:3px}#gUI .pop.sm .sec{gap:3px}#gUI .pop.sm .pb{gap:6px}#gUI .pop.sm .ph button{min-height:46px;min-width:50px;font-size:23px}#gUI .pop.sm .sc{font-size:20px}#gUI .pop.sm .pm2{font-size:15px;min-height:0}#gUI .pop.sm .obs button{min-height:40px;min-width:46px}#gUI .pop.sm .dot{width:20px;height:20px}#gUI .pop.sm .shoot{min-width:92px;font-size:24px}#gUI .pop.sm .pm2.hint{display:none}
@media (pointer:coarse){#gUI .pop #pSm,#gUI .pop #pLg{display:none}}
#gUI .pop button{min-width:50px;min-height:48px;font-size:20px;border-radius:12px}
#gUI .pop .pb{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:stretch}
#gUI .pop .ph{display:flex;gap:6px;align-items:center}#gUI .pop .ph{flex-wrap:wrap}#gUI .pop .ph button{min-height:48px;min-width:52px;font-size:24px;font-weight:800;padding:0 8px}#gUI .pop .pg{font-size:18px;opacity:.7;padding:0 4px}
#gUI .pop{touch-action:none;cursor:grab}#gUI .pop .dot{display:inline-block;width:20px;height:20px;border-radius:50%}
#gUI .pop .ph button[aria-pressed=true]{background:rgba(255,216,77,.35);border-color:#ffd84d}
#gUI .pop .rz{position:absolute;right:-6px;bottom:-6px;width:58px;height:58px;transform-origin:100% 100%;display:flex;align-items:flex-end;justify-content:flex-end;padding:6px;font-size:30px;line-height:1;color:#ffd84d;opacity:.85;touch-action:none;cursor:nwse-resize;border-bottom-right-radius:16px}
#gUI .mini{position:absolute;pointer-events:auto;display:flex;align-items:center;gap:4px;padding:2px;background:rgba(12,16,22,.42);border:1px solid rgba(255,255,255,.16);border-radius:12px;white-space:nowrap}
#gUI .mini button{min-height:26px;min-width:0;padding:0 6px;font-size:12px;font-weight:500;line-height:1.1;background:transparent;border:0;color:rgba(255,255,255,.88);box-shadow:none}
#gUI .mini .mu{font-size:14px;font-weight:700;padding:0 7px;background:rgba(255,255,255,.12);border-radius:10px}#gUI .mini .mu:disabled{opacity:.35}#gUI .mini .shoot{min-height:26px;padding:0 10px;font-size:13px;font-weight:700;background:rgba(232,180,60,.85);color:#1a1206;border-radius:10px}
#gUI.pm #b_aim,#gUI.pm #b_shot{display:none!important}
#gUI .pop .shoot{min-width:104px;font-size:26px;font-weight:800}
#gUI .pop .k button{font-size:23px;font-weight:800}#gUI .pop input[type=range]+button{margin-left:4px}
#gUI .pop .ss h4{font-size:19px}
#gUI .pop input[type=range]{width:150px;min-height:40px;accent-color:#ffd84d}
#gUI.pm .pop{max-width:none;cursor:default}#gUI.pm .pop .pg{display:none}
#gUI .pop .hd{flex-basis:100%;gap:4px}#gUI .pop .hd .ph{justify-content:center;width:100%}#gUI .pop .hd .pm2{max-width:100%}
#gUI.pm .pop .obs,#gUI.pm #sTp>h4,#gUI.pm #pL,#gUI.pm #pR,#gUI.pm [id="pCk-"],#gUI.pm [id="pCk+"]{display:none}
#gUI .pop.row .pb{flex-wrap:nowrap;align-items:center;gap:14px}#gUI .pop.row .hd{flex-basis:auto;width:170px}#gUI .pop.row .hd .ph>span[style]{flex-basis:100%!important;height:0}#gUI .pop.row .hd .pm2{white-space:normal;max-width:170px}

/* v1.24: 두께·당점은 당구대 위 한 공 창으로, 기둥·아래 줄은 얇게 */
#gUI.pm #sTh,#gUI.pm #pTip,#gUI.pm #pTipT,#gUI.pm .pop .pm2{display:none!important}
#gUI .pop.col .ph{flex-direction:column;flex-wrap:nowrap;gap:6px}#gUI .pop.col .ph>span[style]{display:none}#gUI .pop.col .ph button{min-width:56px;padding:0 4px}
#gUI .pop.col .sc{text-align:center;white-space:normal;font-size:21px;line-height:1.1}#gUI .pop.col .sc small{display:block;margin:0}#gUI .pop.col .sc .pl{display:block;white-space:nowrap;font-size:19px}#gUI .pop.col .sc small{white-space:normal;max-width:64px;font-size:13px;line-height:1.2;margin:2px auto 0}#gUI .pop.col .hd{max-width:72px}#gUI .pop.col .sc .sep{display:none}#gUI .pop.col .sc .tn{display:block}
#gUI .pop.col .k{flex-direction:column-reverse;gap:6px}#gUI .pop.col .k button{min-width:56px;padding:0 4px}
#gUI .pop.col .ss{flex-direction:column;gap:6px}#gUI .pop.col #pPwT{font-size:24px;font-weight:800;color:#ffd84d}
#gUI .pop.col input[type=range]{writing-mode:vertical-lr;direction:rtl;width:40px;height:150px;min-height:0}
#gUI .pop.col .shoot{min-width:56px;padding:0 6px;font-size:22px}
#gUI .pop.row .hd{flex-direction:row;width:auto!important;align-items:center}#gUI .pop.row .hd .ph{flex-wrap:nowrap}#gUI .pop.row .hd .ph>span[style]{display:none}
#gUI .pop.row .ss{flex-direction:row;align-items:center;gap:10px}#gUI .pop.row .pb{gap:16px}
#gUI .bpop{padding:6px 8px 8px;gap:2px;align-items:center;z-index:2}#gUI .bpop .bt{font-size:16px;font-weight:800;color:#ffd84d;text-align:center;white-space:normal;max-width:100%;line-height:1.3}#gUI .bpop .bt span{white-space:nowrap}
#gUI .bpop .bm{font-size:12px;font-weight:600;text-align:center;max-width:100%;line-height:1.25}#gUI .bpop .bm:empty{display:none}
#gUI .bpop .bg{align-self:stretch;height:30px;margin:-2px -4px 2px;border-radius:10px;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;font-size:20px;letter-spacing:6px;color:rgba(255,255,255,.85);cursor:grab;touch-action:none;user-select:none}
#gUI .bpop .bt span{opacity:.6}#gUI .bpop .bt span.on{opacity:1;text-decoration:underline;text-underline-offset:4px}
#gUI .bpop .bsw{display:flex;gap:0;margin-top:3px}#gUI .bpop .bsw button{min-width:62px;min-height:34px;font-size:16px;font-weight:700;border-radius:0;padding:0 10px}#gUI .bpop .bsw button:first-child{border-radius:10px 0 0 10px}#gUI .bpop .bsw button:last-child{border-radius:0 10px 10px 0}
#gUI .bpop .bsw button[aria-pressed=true]{background:rgba(255,216,77,.85);color:#1a1206;border-color:#ffd84d;text-shadow:none}
#gUI .pop .shb{min-height:40px;font-size:16px;font-weight:700;padding:0 8px;line-height:1.1;background:rgba(255,255,255,.1)}#gUI .pop .shb.on{background:rgba(95,216,238,.3);border-color:#5fd8ee;color:#bff3fb}
#gUI .pop.col .shb{min-width:56px;max-width:66px;white-space:normal;font-size:15px}
#gUI .shsel{position:absolute;z-index:6;pointer-events:auto;display:flex;flex-direction:column;gap:4px;padding:6px;background:rgba(14,16,20,.94);border:1px solid rgba(255,255,255,.25);border-radius:12px}
#gUI .shsel[hidden]{display:none}#gUI .shsel button{min-height:44px;min-width:120px;font-size:18px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4px 10px;line-height:1.2}#gUI .shsel button small{font-size:12px;font-weight:500;opacity:.85}#gUI .shsel button[aria-checked=true]{background:rgba(95,216,238,.35);border-color:#5fd8ee}
#gUI .bpop .bh{font-size:13px;font-weight:700;color:#9fe8f5;text-align:center}#gUI .bpop .bh:empty{display:none}
#gUI .bpop .rz.bz{width:22px;height:22px;font-size:13px;padding:2px;opacity:.7;transform:none!important}
#gUI .bmini{position:absolute;z-index:3;pointer-events:auto;min-height:30px;padding:0 10px;font-size:13px;font-weight:700;border-radius:15px;background:rgba(20,24,32,.72);border:1px solid rgba(255,216,77,.7);color:#ffd84d}#gUI .bmini[hidden]{display:none}
/* v1.31 사용자 요청: 두께 공·당점 공 따로, 전환 단추 대신 작은 삼각형, 창 닫기 ✕ */
#gUI .bpop .bg{position:relative}#gUI .bpop .bx{position:absolute;right:2px;top:50%;transform:translateY(-50%);min-width:26px;min-height:22px;height:22px;padding:0 6px;font-size:13px;line-height:1;letter-spacing:0;border-radius:8px;background:rgba(0,0,0,.25)}
#gUI .bpop .bt{display:flex;justify-content:space-between;align-self:stretch;gap:4px}#gUI .bpop .bc{display:flex;align-items:center;justify-content:center;gap:2px}#gUI .bpop .bct,#gUI .bpop .bcp{flex:0 1 auto}
#gUI .bpop .bt span{opacity:1!important;text-decoration:none!important}#gUI .bpop .bc>span{min-width:0;white-space:normal!important;text-align:center;word-break:keep-all}#gUI .bpop .bt{font-size:11px!important;letter-spacing:-.3px;gap:2px!important}#gUI .bpop .bc{gap:1px!important}#gUI .bpop .tri{min-width:28px;width:28px;flex:none;min-height:28px;height:28px;padding:0;font-size:14px;line-height:1;border-radius:7px;background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.25);color:#ffd84d}
/* v1.28 사용자 요청: 공 창 글자·단추 작게, 안내 글은 왼쪽 기둥, 기둥 간격 넓게, 세기 막대 길게, 크기 손잡이 작게 */
#gUI .bpop .bt{font-size:12px;line-height:1.25}#gUI .bpop .bg{height:20px;font-size:14px;margin:-3px -5px 1px}
#gUI .bpop .bsw button{min-width:40px;min-height:24px;font-size:12px;padding:0 7px}#gUI .bpop .bm{display:none}#gUI .bpop .bh{font-size:11px}
#gUI.pm .pop.col .pm2{display:block!important;white-space:normal;max-width:70px;font-size:12px;line-height:1.3;font-weight:600;text-align:center;overflow:visible;word-break:keep-all;overflow-wrap:anywhere}
#gUI.pm .pop.col .pm2.hint{display:none!important}
#gUI .pop.col .hd{gap:14px}#gUI .pop.col .ph{gap:14px}
#gUI .pop.col .rz{width:24px!important;height:24px!important;font-size:14px!important;padding:2px!important;transform:none!important;right:-2px;bottom:-2px;opacity:.6}#gUI .pop.col .rz{width:44px;height:44px;font-size:24px;padding:4px}
#gUI.pm .pop .pm2.hint{display:none}#gUI .pop.row .hd{width:176px}#gUI .pop.row .hd .pm2{max-width:176px}
#gUI .pop.col{box-sizing:border-box;align-items:center}#gUI .pop.col .ph{justify-content:center;width:100%}#gUI .pop.col .ph>span[style]{flex-basis:100%!important;height:0}
#gUI .pop.col .pm2{white-space:normal;max-width:${CW}px}#gUI .pop.col .pb{flex-direction:column;align-items:center;gap:8px}
#gUI .pop.col .ss{flex-direction:column}
#gUI .sheet{z-index:5;position:absolute;inset:3%;pointer-events:auto;background:rgba(14,16,20,.95);border:1px solid rgba(255,255,255,.2);border-radius:16px;padding:12px;overflow:auto;display:flex;flex-direction:column;gap:10px}
#gUI .sheet[hidden]{display:none}
#gUI .sheet h3{margin:0;font-size:16px}
#gUI .sheet .row{display:flex;align-items:center;gap:6px}
#gUI .sheet .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
#gUI .sheet label{display:flex;flex-direction:column;gap:3px;font-size:12px}
#gUI .sheet select{font:inherit;color:#fff;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.3);border-radius:9px;min-height:40px}
#gUI .sheet select option{color:#111}
#gUI .sheet .stat{display:flex;gap:14px;justify-content:space-around;text-align:center;font-size:12px}
#gUI .sheet .stat b{display:block;font-size:20px;color:#ffd84d}
#gUI .sheet p{margin:0;font-size:12px;opacity:.85}
`;
const BARS={
 st:`<button class="grip" aria-label="상태 막대 옮기기">⠿</button><div class="sc" id="gSc"></div>
  <button id="gFs" aria-label="전체 화면">⛶</button><button id="gLock" aria-label="화면 회전 고정">🔓</button>
  <button id="gUndo" aria-label="되돌리기">↶</button><button id="gMenu" aria-label="메뉴 (공·쿠션 소리·핸디·새 게임)">≡</button>`,
 aim:`<button class="grip" aria-label="겨냥 막대 옮기기">⠿</button><div class="box2">
  <button id="gOy" aria-label="노란공 먼저"><span class="dot" style="background:#f6c21b"></span></button><button id="gOr" aria-label="빨간공 먼저"><span class="dot" style="background:#d8261d"></span></button>
  <canvas class="thc" id="gThc" width="120" height="76" role="img" aria-label="두께 그림"></canvas>
  <button id="gL" aria-label="두께 왼쪽으로">◀</button><div class="val thk" id="gTh"></div><button id="gR" aria-label="두께 오른쪽으로">▶</button>
  <button id="gFm" aria-label="겨냥 미세 −0.2도">−</button><button id="gFp" aria-label="겨냥 미세 +0.2도">+</button></div>`,
 shot:`<button class="grip" aria-label="치기 막대 옮기기">⠿</button>
  <div class="tipw"><canvas class="tipc" id="gTipc" width="120" height="120" role="img" aria-label="당점 — 눌러서 정하기"></canvas><div class="val" id="gTipT"></div></div>
  <div class="tipk"><button id="gCk-" aria-label="당점 시계 반대 방향으로 반 시">↺</button><button id="gCk+" aria-label="당점 시계 방향으로 반 시">↻</button>
   <button id="gTp-" aria-label="당점 반 팁 안쪽으로">팁−</button><button id="gTp+" aria-label="당점 반 팁 바깥으로">팁+</button></div>
  <div class="sr"><div class="pw"><input type="range" id="gPw" min="1" max="10" step="1" aria-label="세기"><span class="val" id="gPwT"></span></div>
  <button class="shoot" id="gShoot">치기</button></div>`
};
function mount(){document.addEventListener('pointerdown',()=>{if(G&&G.bgm)bgmOn()},{once:true,capture:true});
 G=st.game&&st.game.balls?st.game:null;if(!G)newGame(false);
 else if(!mounted&&G.resume===false)newGame(true); // '이어하기' 끔: 앱을 열 때마다 새 게임
 mounted=true;
 if(G.vol==null)G.vol=70;if(G.cueSq!=null)CUE.sq=G.cueSq;G.barPos=G.barPos||{};
 if(!$('gCss')){const s=document.createElement('style');s.id='gCss';s.textContent=css;document.head.appendChild(s)}
 const old=$('gUI');if(old)old.remove();
 ui=document.createElement('div');ui.id='gUI';$('colA').appendChild(ui);
 ui.innerHTML=Object.entries(BARS).map(([id,h])=>`<div class="bar" id="b_${id}" data-bar="${id}">${h}</div>`).join('')+
  `<div class="msg" id="gMsg" aria-live="polite">공을 누르면 그 공 겨냥 · 빈 곳을 누르면 그 방향 겨냥</div><div class="toast" id="gToast" style="opacity:0"></div><div class="mini" id="gPill" hidden><button id="mUndo" class="mu" aria-label="되돌리기" title="한 샷 되돌리기">↶</button><button id="mOpen" aria-label="조작판 열기" title="누르면 조작판 열기"></button><button class="shoot" id="mShoot">치기</button></div><div class="sheet" id="gSheet" hidden></div><div class="shsel" id="gShotSel" hidden role="menu" aria-label="샷 종류"></div>`+
  `<div class="pop" id="gPop" hidden role="dialog" aria-label="두께·당점 정하기"><div class="pb" id="pBody"><div class="sec hd" id="sHd">
   <div class="ph"><span class="pg" aria-hidden="true">⠿</span><div class="sc" id="pSc"></div><span style="flex:1"></span><button id="pUndo" aria-label="되돌리기">↶</button><button id="pBO" aria-label="두께·당점 창 열기" hidden>◐</button><button id="pMenu" aria-label="메뉴">≡</button><button id="pSm" aria-label="조작판 작게">작게</button><button id="pLg" aria-label="조작판 크게">크게</button><button id="pX" aria-label="조작판 접기">✕</button></div><div class="pm2" id="pMsg" aria-live="polite"></div></div>
   <div class="sec" id="sTh"><div class="obs"><button id="pOy" aria-label="노란공 먼저"><span class="dot" style="background:#f6c21b"></span></button><h4 title="점선 공을 좌우로 끌기">두께</h4><button id="pOr" aria-label="빨간공 먼저"><span class="dot" style="background:#d8261d"></span></button></div><canvas id="pTh" role="img" aria-label="두께 그림"></canvas><div class="big" id="pThT"></div>
    <div class="k"><button id="pL" aria-label="두께 1/16 왼쪽으로">◀</button><button id="pR" aria-label="두께 1/16 오른쪽으로">▶</button><button id="pFm" aria-label="겨냥 미세 −0.2도">−</button><button id="pFp" aria-label="겨냥 미세 +0.2도">+</button></div></div>
   <div class="sec" id="sTp"><h4 title="공 그림을 누르거나 끌기">당점</h4><canvas id="pTip" role="img" aria-label="당점 그림"></canvas><div class="big" id="pTipT"></div>
    <div class="k"><button id="pCk-" aria-label="당점 시계 반대 방향으로 반 시">↺</button><button id="pCk+" aria-label="당점 시계 방향으로 반 시">↻</button><button id="pTp-" aria-label="당점 반 팁 안쪽으로">팁−</button><button id="pTp+" aria-label="당점 반 팁 바깥으로">팁+</button></div></div>
   <div class="sec ss" id="sPw" style="justify-content:center"><h4 id="pPwT">세기</h4><input type="range" id="pPw" min="1" max="10" step="1" aria-label="세기"><button class="shb" id="pShot" aria-haspopup="true" aria-label="샷 종류 고르기">일반</button><button class="shoot" id="pShoot">치기</button></div>
  </div><span class="rz" id="pRz" role="button" aria-label="모서리를 끌어 크기 바꾸기">◢</span></div><div class="pop" id="gPop2" hidden role="group" aria-label="당점·세기"><div class="pb" id="pBody2"></div></div><div class="pop bpop" id="gBall" hidden role="group" aria-label="두께·당점"><div class="bg" id="bGrip" role="button" aria-label="끌어서 창 옮기기">⠿<button class="bx" id="bX" aria-label="두께·당점 창 닫기">✕</button></div><canvas id="pBall" role="img" aria-label="왼쪽 두께 공, 오른쪽 당점 공"></canvas><div class="bt" id="pBallT"><span class="bc bct"><button class="tri" id="bThL" aria-label="두께 왼쪽으로 1/16">◀</button><span id="pBallT1"></span><button class="tri" id="bThR" aria-label="두께 오른쪽으로 1/16">▶</button></span><span class="bc bcp"><button class="tri" id="bTpL" aria-label="당점 시계 반대 방향 반 시">◀</button><span id="pBallT2"></span><button class="tri" id="bTpR" aria-label="당점 시계 방향 반 시">▶</button></span></div><div class="bm" id="pBallM" aria-live="polite"></div><div class="bh" id="pBallH"></div><span class="rz bz" id="bRz" role="button" aria-label="끌어서 크기 바꾸기">◢</span></div><button class="bmini" id="bMini" hidden aria-label="두께·당점 창 다시 열기">◎ 두께·당점</button>`;
 const q=i=>ui.querySelector('#'+i);
 q('gShoot').onclick=shoot;q('gUndo').onclick=undo;q('gLock').onclick=toggleLock;q('gFs').onclick=toggleFs;
 q('gMenu').onclick=()=>openSheet(true);
 q('gOy').onclick=()=>{G.aim.ob=OTH();G.aim.fine=0;aimSet()};q('gOr').onclick=()=>{G.aim.ob='r';G.aim.fine=0;aimSet()};
 q('gL').onclick=()=>{stepTh(-1);aimSet()};q('gR').onclick=()=>{stepTh(1);aimSet()};
 q('gFm').onclick=()=>fine(-0.2);q('gFp').onclick=()=>fine(0.2);
 ui.querySelector('[id="gCk-"]').onclick=()=>tipStep(-0.5,0);ui.querySelector('[id="gCk+"]').onclick=()=>tipStep(0.5,0);
 ui.querySelector('[id="gTp-"]').onclick=()=>tipStep(0,-0.5);ui.querySelector('[id="gTp+"]').onclick=()=>tipStep(0,0.5);
 q('gPw').oninput=e=>{G.pw=+e.target.value;refresh();render();save()};
 q('pX').onclick=closePop;q('pSm').onclick=()=>popScale(-0.15);q('pLg').onclick=()=>popScale(0.15);
 {const pop=q('gPop');let dg=null; // 조작판의 빈 곳(버튼·그림·막대 밖)을 누른 채 끌면 옮겨짐
  pop.addEventListener('pointerdown',e=>{if(PM()||e.target.closest('button,canvas,input,.rz'))return;const c=toApp(e);dg={x:c.x-pop.offsetLeft,y:c.y-pop.offsetTop};pop.setPointerCapture(e.pointerId);e.preventDefault()});
  pop.addEventListener('pointermove',e=>{if(!dg||popPinch)return;const c=toApp(e);popPlace(c.x-dg.x,c.y-dg.y)});
  const end=()=>{if(!dg)return;dg=null;G.popPos=G.popPos||{};G.popPos[LK]={x:pop.offsetLeft,y:pop.offsetTop};save()};
  pop.addEventListener('pointerup',end);pop.addEventListener('pointercancel',end)}
 q('pShoot').onclick=()=>{if(!PM())closePop();shoot()};
 q('pOy').onclick=()=>{G.aim.ob=OTH();G.aim.fine=0;aimSet()};q('pOr').onclick=()=>{G.aim.ob='r';G.aim.fine=0;aimSet()};
 {const z=q('pRz'),pop=q('gPop');let rs=null; // 오른쪽 아래 ◢를 끌면 크기 자유 조절
  z.addEventListener('pointerdown',e=>{const c=toApp(e),hp=z.parentElement,x0=hp.offsetLeft,y0=hp.offsetTop;rs={x0,y0,k0:G.dkSc||1,d0:Math.max(30,Math.hypot(c.x-x0,c.y-y0)),s0:G.popSc||1,fit:popS/(G.popSc||1)};z.setPointerCapture(e.pointerId);e.preventDefault();e.stopPropagation()});
  z.addEventListener('pointermove',e=>{if(!rs)return;const c=toApp(e),d=Math.hypot(c.x-rs.x0,c.y-rs.y0);
   if(PM()){dkSet(rs.k0*d/rs.d0);return}
   G.popSc=Math.max(0.4,Math.min(3,rs.s0*d/rs.d0));popS=rs.fit*G.popSc;setPopS(popS)});
  const end=()=>{if(!rs)return;rs=null;if(PM()){dkSet(G.dkSc,true);return}G.popSc=Math.round(G.popSc*100)/100;popPlace(pop.offsetLeft,pop.offsetTop);G.popPos=G.popPos||{};G.popPos[LK]={x:pop.offsetLeft,y:pop.offsetTop};save()};
  z.addEventListener('pointerup',end);z.addEventListener('pointercancel',end)}
 for(const pop of [q('gPop'),q('gPop2')]){const pts=new Map();let pz=null; // 두 손가락 벌리기/오므리기 = 확대/축소(12-21 사용자 요청)
  const dist=()=>{const[a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  pop.addEventListener('pointerdown',e=>{pts.set(e.pointerId,toApp(e));if(pts.size===2){pz={d0:Math.max(20,dist()),s0:G.popSc||1,k0:G.dkSc||1,fit:popS/(G.popSc||1)};popPinch=true}},true);
  pop.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,toApp(e));if(pz&&pts.size===2&&PM()){dkSet(pz.k0*dist()/pz.d0);e.stopPropagation();e.preventDefault();return}if(pz&&pts.size===2){G.popSc=Math.max(0.4,Math.min(3,pz.s0*dist()/pz.d0));popS=pz.fit*G.popSc;setPopS(popS);e.stopPropagation();e.preventDefault()}},true);
  const up=e=>{pts.delete(e.pointerId);if(pz&&pts.size<2&&PM()){pz=null;dkSet(G.dkSc,true);setTimeout(()=>popPinch=false,300);return}if(pz&&pts.size<2){pz=null;G.popSc=Math.round(G.popSc*100)/100;popPlace(pop.offsetLeft,pop.offsetTop);G.popPos=G.popPos||{};G.popPos[LK]={x:pop.offsetLeft,y:pop.offsetTop};save();setTimeout(()=>popPinch=false,300)}};
  ['pointerup','pointercancel','lostpointercapture'].forEach(k=>pop.addEventListener(k,up,true))}
 {const el=q('gBall'),c=q('pBall'),pts=new Map();let dg=null,pz=null,rs=null; // 두께·당점 한 공 창
  const geom=()=>bpG(c.offsetWidth,c.offsetHeight);
  const act=e=>{const g=geom();if(bpMode==='tip'){const u=g.rp*TIPVIS/R;tipSet((e.offsetX-g.px)/u,-(e.offsetY-g.cy)/u)}else if(bpMode==='th'){setCut((e.offsetX-g.tx)/g.rt)}};
  c.addEventListener('pointerdown',e=>{if(pz)return;const g=geom();
   bpMode=e.offsetX<g.split?'th':'tip';c.setPointerCapture(e.pointerId);act(e)}); // v1.31: 왼쪽 두께 공, 오른쪽 당점 공 — 누른 공만 바뀜(사용자 요청)
  q('bThL').onclick=()=>th16(-1);q('bThR').onclick=()=>th16(1);
  const clk=d=>{if(!G.tip)return;G.clk=((G.clk+d)%12+12)%12;tipFromClock();G.shot=undefined;refresh();render();save()};q('bTpL').onclick=()=>clk(-0.5);q('bTpR').onclick=()=>clk(0.5);
  q('bX').onclick=e=>{e.stopPropagation();G.bpHide=true;G.miniPos={x:el.offsetLeft,y:el.offsetTop};el.hidden=true;refresh();{const m=q('bMini');m.hidden=false;m.style.left=Math.round(Math.max(0,Math.min(ui.clientWidth-m.offsetWidth,G.miniPos.x)))+'px';m.style.top=Math.round(Math.max(0,G.miniPos.y))+'px'}save()};q('bX').addEventListener('pointerdown',e=>e.stopPropagation(),true);
  const reopen=()=>{G.bpHide=false;el.hidden=false;q('bMini').hidden=true;sizeBP();bpKey='';refresh();render();save()};q('pBO').onclick=reopen;q('bMini').onclick=e=>{e.stopPropagation();reopen()};q('bMini').addEventListener('pointerdown',e=>e.stopPropagation(),true);
  c.addEventListener('pointermove',e=>{if(e.buttons&&bpMode&&!pz)act(e)});
  const cend=()=>{if(bpMode){bpMode=null;save()}};c.addEventListener('pointerup',cend);c.addEventListener('pointercancel',cend);
  el.addEventListener('pointerdown',e=>{pts.set(e.pointerId,toApp(e));if(pts.size===2){const[a,b]=[...pts.values()];pz={d0:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),s0:G.bpSc||1};bpMode=null;dg=null;popPinch=true;return}
   if(!e.target.closest('.bg')||e.target.closest('.bx'))return;const p=toApp(e);dg={x:p.x-el.offsetLeft,y:p.y-el.offsetTop};el.setPointerCapture(e.pointerId);e.preventDefault()},true);
  el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p=toApp(e);pts.set(e.pointerId,p);
   if(pz&&pts.size===2){const[a,b]=[...pts.values()];G.bpSc=Math.max(0.6,Math.min(2.5,pz.s0*Math.hypot(a.x-b.x,a.y-b.y)/pz.d0));sizeBP();placeBP();drawBP();e.preventDefault();return}
   if(dg){el.style.left=Math.round(Math.max(0,Math.min(ui.clientWidth-el.offsetWidth,p.x-dg.x)))+'px';el.style.top=Math.round(Math.max(0,Math.min(ui.clientHeight-el.offsetHeight,p.y-dg.y)))+'px'}},true);
  const up=e=>{pts.delete(e.pointerId);if(pz&&pts.size<2){pz=null;G.bpSc=Math.round(G.bpSc*100)/100;save();setTimeout(()=>popPinch=false,300)}
   if(dg){dg=null;G.ballPos=G.ballPos||{};G.ballPos[LK]={x:el.offsetLeft,y:el.offsetTop};save()}};
  ['pointerup','pointercancel'].forEach(k=>el.addEventListener(k,up,true));
  const z=q('bRz');z.addEventListener('pointerdown',e=>{const p=toApp(e);rs={x:p.x,y:p.y,s0:G.bpSc||1};z.setPointerCapture(e.pointerId);e.preventDefault();e.stopPropagation()});
  z.addEventListener('pointermove',e=>{if(!rs)return;const p=toApp(e);G.bpSc=Math.max(0.6,Math.min(2.5,rs.s0*(1+(p.x-rs.x+p.y-rs.y)/220)));sizeBP();drawBP();
   const AW=ui.clientWidth,AH=ui.clientHeight;el.style.left=Math.min(el.offsetLeft,AW-el.offsetWidth)+'px';el.style.top=Math.min(el.offsetTop,AH-el.offsetHeight)+'px'});
  const zend=()=>{if(!rs)return;rs=null;G.bpSc=Math.round(G.bpSc*100)/100;if(G.ballPos&&G.ballPos[LK])G.ballPos[LK]={x:el.offsetLeft,y:el.offsetTop};save()};z.addEventListener('pointerup',zend);z.addEventListener('pointercancel',zend)}
 {const sel=q('gShotSel'),btn=q('pShot');
  sel.innerHTML=Object.entries(SHOTS).map(([k,v])=>`<button data-k="${k}" role="menuitemradio">${v.nm}${v.why?`<small>${v.why}</small>`:''}</button>`).join('');
  btn.onclick=e=>{e.stopPropagation();if(!sel.hidden){sel.hidden=true;return}sel.hidden=false;
   {const cur=Object.keys(SHOTS).find(k=>SHOTS[k]===SHOT());sel.querySelectorAll('button').forEach(b=>b.setAttribute('aria-checked',b.dataset.k===cur))}
   const r=btn.getBoundingClientRect(),u=ui.getBoundingClientRect(),sw=sel.offsetWidth,sh=sel.offsetHeight,AW=ui.clientWidth,AH=ui.clientHeight;
   let x=r.left-u.left+r.width/2-sw/2,y=r.top-u.top-sh-6;if(y<2)y=r.bottom-u.top+6;if(r.left-u.left>AW*0.6){x=r.left-u.left-sw-6;y=r.top-u.top+r.height/2-sh/2}
   sel.style.left=Math.round(Math.max(2,Math.min(AW-sw-2,x)))+'px';sel.style.top=Math.round(Math.max(2,Math.min(AH-sh-2,y)))+'px'};
  sel.onclick=e=>{const b=e.target.closest('button');if(!b)return;applyShot(b.dataset.k);sel.hidden=true;trail=null;refresh();render();save()};
  document.addEventListener('pointerdown',e=>{if(!sel.hidden&&!e.target.closest('#gShotSel,#pShot'))sel.hidden=true},true)}
 q('pUndo').onclick=undo;q('pMenu').onclick=()=>openSheet(true);
 new MutationObserver(()=>{const m=q('pMsg');m.innerHTML=q('gMsg').innerHTML;m.classList.toggle('hint',/^공을 누르면/.test(m.textContent));drawBP();if(dock&&dock.mode==='side'&&PM()&&!G.popHide){const p1=q('gPop');p1.style.top=Math.round(Math.max(0,(ui.clientHeight-p1.offsetHeight*popS)/2))+'px'}}).observe(q('gMsg'),{childList:true,subtree:true,characterData:true});q('pMsg').innerHTML=q('gMsg').innerHTML;q('pMsg').classList.toggle('hint',/^공을 누르면/.test(q('pMsg').textContent));
 q('mOpen').onclick=()=>{G.popHide=false;showPanel(false);save()};q('mShoot').onclick=()=>shoot();q('mUndo').onclick=()=>{undo();if(PM()&&G.popHide)pillPlace()};
 ui.classList.toggle('pm',PM());
 q('pL').onclick=()=>th16(-1);q('pR').onclick=()=>th16(1);q('pFm').onclick=()=>fine(-0.2);q('pFp').onclick=()=>fine(0.2);
 ui.querySelector('[id="pCk-"]').onclick=()=>tipStep(-0.5,0);ui.querySelector('[id="pCk+"]').onclick=()=>tipStep(0.5,0);
 ui.querySelector('[id="pTp-"]').onclick=()=>tipStep(0,-0.5);ui.querySelector('[id="pTp+"]').onclick=()=>tipStep(0,0.5);
 q('pPw').oninput=e=>{G.pw=+e.target.value;refresh();render();save()};
 {const c=q('pTip');c.addEventListener('pointerdown',e=>{tipAt(e);c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{if(e.buttons)tipAt(e)})}
 {const c=q('pTh');c.addEventListener('pointerdown',e=>{thAt(e);c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{if(e.buttons)thAt(e)});c.addEventListener('pointerup',()=>save())}
 const tc=q('gTipc');tc.addEventListener('pointerdown',e=>{tipAt(e);tc.setPointerCapture(e.pointerId)});tc.addEventListener('pointermove',e=>{if(e.buttons)tipAt(e)});
 // 손잡이(⠿)로 막대 끌어 옮기기
 ui.querySelectorAll('.grip').forEach(g=>{let dg=null;const b=g.parentElement;
  g.addEventListener('pointerdown',e=>{const c=toApp(e);dg={x:c.x-b.offsetLeft,y:c.y-b.offsetTop};g.setPointerCapture(e.pointerId);e.preventDefault()});
  g.addEventListener('pointermove',e=>{if(!dg)return;const c=toApp(e),x=Math.max(0,Math.min(ui.clientWidth-b.offsetWidth,c.x-dg.x)),y=Math.max(0,Math.min(ui.clientHeight-b.offsetHeight,c.y-dg.y));
   b.style.left=x+'px';b.style.top=y+'px';(G.barPos[LK]=G.barPos[LK]||{})[b.dataset.bar]={x:x/ui.clientWidth,y:y/ui.clientHeight}});
  const end=()=>{if(dg){dg=null;save()}};g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end)});
 refresh();applyLock();
}
function unmount(){bgmOff();stop();popOn=false;const o=$('gUI');if(o)o.remove();ui=null;applyLock()}
// 두께 띠: 왼쪽 1/16 … 정면 … 오른쪽 1/16
function stepTh(d){
 const seq=[...TH.slice().reverse().map(n=>[-1,n]),...TH.slice(1).map(n=>[1,n])];
 if(G.free!=null){const gh=ghost(G.free);if(gh){G.aim.ob=gh.k;const n=Math.max(1,Math.min(16,Math.round((1-Math.abs(gh.cut))*16)));G.aim.th=TH.reduce((b,x)=>Math.abs(x-n)<Math.abs(b-n)?x:b);G.aim.dir=gh.cut<0?-1:1}G.free=null}
 let i=seq.findIndex(([s,n])=>n===G.aim.th&&(n===16||s===G.aim.dir));if(i<0)i=TH.length-1;
 i=Math.max(0,Math.min(seq.length-1,i+d));G.aim.dir=seq[i][0];G.aim.th=seq[i][1];G.aim.fine=0;
}
function fine(d){if(G.free!=null)G.free+=d*Math.PI/180;else G.aim.fine=Math.round((G.aim.fine+d)*10)/10;trail=null;refresh();render();save()}
// ===== 큰 팝업 / 조작판 =====
let popOn=false,popS=1;
const PM=()=>G&&!G.oldBars; // 조작판 방식(12-21 사용자 요청: 아래 막대 없애고 떠 있는 조작판 하나). 메뉴에서 예전 막대 방식으로 바꿀 수 있음

const curCut=()=>G.aim.th>=16?0:G.aim.dir*(1-G.aim.th/16); // cut<0 = 적구 왼쪽
function setCut(c){c=Math.max(-15/16,Math.min(15/16,c));const n=Math.max(1,Math.min(16,Math.round((1-Math.abs(c))*16)));
 G.aim.th=n;if(n<16)G.aim.dir=c<0?-1:1;G.aim.fine=0;G.free=null;trail=null;refresh();render()}
function th16(d){if(G.free!=null)stepTh(0);const c=Math.round(curCut()*16)+d;setCut(c/16);save()} // 1/16씩
function thAt(e){const S=e.currentTarget.offsetWidth,r=Math.min(e.currentTarget.offsetHeight*0.4,S/4.5);setCut((e.offsetX-S/2)/r)} // 끈 위치 = 수구(점선) 중심
// 표 위 좌표(mm) → #colA 안 화면 좌표(px)
function scr(b){if(geo.flip)b={x:W-b.x,y:H-b.y};const u=geo.rot?geo.sw-Y(b.y):X(b.x),v=geo.rot?X(b.x):Y(b.y);return{x:cv.offsetLeft+u,y:cv.offsetTop+v}}
function openPop(k){
 if(k&&k!==CUE()){G.aim.ob=k}if(G.free!=null)stepTh(0);G.free=null;G.aim.fine=0;trail=null;
 if(window.U2&&U2.live){refresh();render();save();if(!k)U2.tapCue();return} // 새 화면: 조작은 당구대 밖 띠에서
 if(PM()){if(G.popHide||!popOn){G.popHide=false;showPanel(false)}refresh();render();save();return}
 showPanel(true);
}
// 조작판(또는 예전 방식의 팝업) 보이기. nearBall: 누른 공 옆에 놓기(예전 방식)
// 조작판 배율 적용: 크기 손잡이(◢)는 화면에서 늘 같은 크기(손가락 크기)로 보이게 거꾸로 배율
function setPopS(sc){if(!ui)return;const pop=ui.querySelector('#gPop');pop.style.transform=`scale(${sc})`;ui.querySelector('#gPop2').style.transform=`scale(${sc})`;ui.querySelector('#pRz').style.transform=`scale(${1/Math.max(0.2,sc)})`}
function showPanel(nearBall){
 if(!ui)return;
 if(PM()){G.popHide=false;ui.querySelector('#gPill').hidden=true;size();save();return} // 고정 조작판: 다시 배치(v1.23)
 const pop=ui.querySelector('#gPop');pop.hidden=false;popOn=true;ui.querySelector('#gPill').hidden=true;
 const AW=ui.clientWidth,AH=ui.clientHeight,port=AW<AH,small=Math.min(AW,AH)<560;arrange('bot',port);pop.classList.toggle('port',port);pop.classList.toggle('sm',small);
 // 두께 그림의 공 = 당점 그림의 공과 같은 크기(v1.21 사용자 요청). 당점 공 반지름 = 0.42×ts, 두께 그림은 폭 4.5r·높이 2.5r
 let ts=Math.round(port?Math.min(small?160:190,(AW-40)/2):Math.max(100,Math.min(180,AH*(small?0.28:0.33))));
 if(port&&ts*(1+4.5*0.42)+30>AW-12)ts=Math.round((AW-42)/(1+4.5*0.42)); // 세로 좁은 화면: 두 그림이 나란히 들어가도록 함께 조금 줄임
 const rB=0.42*ts,tw=Math.round(4.5*rB),th=Math.round(2.5*rB);
 const a=ui.querySelector('#pTh'),b=ui.querySelector('#pTip'),dpr=window.devicePixelRatio||1;
 a.style.width=tw+'px';a.style.height=th+'px';a.width=tw*dpr;a.height=th*dpr;b.style.width=ts+'px';b.style.height=ts+'px';b.width=ts*dpr;b.height=ts*dpr;
 ui.querySelector('#pBody').style.maxWidth=port?(Math.max(tw,100)+Math.max(ts,100)+24)+'px':''; // 세로 화면: 두께·당점 나란히, 세기·치기는 아랫줄
 refresh();render();
 // 누른 공 옆(공이 가려지지 않는 쪽)에 놓기
 pop.style.transform='';const fitS=PM()?Math.min(1,(AW-8)/pop.offsetWidth,(AH-8)/pop.offsetHeight):1; /* 처음엔 화면 폭에만 맞춤(12-21: 높이에 맞춰 줄이니 너무 작음) */
 const sc=fitS*(G.popSc||1);setPopS(sc);popS=sc;
 const o=scr(G.balls[G.aim.ob]),w=pop.offsetWidth*sc,h=pop.offsetHeight*sc,g=R*geo.k*1.8+8;
 const cand=[[o.x+g,o.y-h/2],[o.x-g-w,o.y-h/2],[o.x-w/2,o.y+g],[o.x-w/2,o.y-g-h],[(AW-w)/2,AH-h-4],[(AW-w)/2,4],[4,(AH-h)/2],[AW-w-4,(AH-h)/2]];
 const rb=R*geo.k+6,fit=([x,y])=>{const cx=Math.max(4,Math.min(AW-w-4,x)),cy=Math.max(4,Math.min(AH-h-4,y));
  const cover=o.x>cx-rb&&o.x<cx+w+rb&&o.y>cy-rb&&o.y<cy+h+rb; // 누른 공을 가리면 감점
  const dx=Math.max(cx-o.x,0,o.x-cx-w),dy=Math.max(cy-o.y,0,o.y-cy-h);return{x:cx,y:cy,m:(cover?1e6:0)+Math.hypot(dx,dy)}};
 const best=nearBall?cand.map(fit).reduce((p,c)=>c.m<p.m?c:p):{x:(AW-w)/2,y:AH-h-2}; // 조작판 기본 자리 = 아래쪽 가운데
 const mine=G.popPos&&G.popPos[LK]; // 사용자가 옮겨 둔 자리가 있으면 그곳
 if(mine)popPlace(mine.x,mine.y);else popPlace(best.x,best.y);
 save();
}
function popPlace(x,y){const pop=ui.querySelector('#gPop'),sc=popS,w=pop.offsetWidth*sc,h=pop.offsetHeight*sc,AW=ui.clientWidth,AH=ui.clientHeight;
 pop.style.left=Math.max(0,Math.min(AW-Math.min(w,AW),x))+'px';pop.style.top=Math.max(0,Math.min(AH-Math.min(h,AH),y))+'px'}
function popScale(d){if(PM()){dkSet((G.dkSc||1)+d,true);return}const pop=ui.querySelector('#gPop'),fit=popS/(G.popSc||1);G.popSc=Math.round(Math.max(0.4,Math.min(3,(G.popSc||1)+d))*100)/100;popS=fit*G.popSc;
 setPopS(popS);popPlace(pop.offsetLeft,pop.offsetTop);save()}
function closePop(){popOn=false;if(ui){ui.querySelector('#gPop').hidden=true;ui.querySelector('#gPop2').hidden=true;ui.querySelector('#gBall').hidden=true;if(PM()){const was=!G.popHide;G.popHide=true;const pl=ui.querySelector('#gPill');pl.hidden=false;refresh();
  if(was)size();else pillPlace();save()}}render()}
// 접힌 작은 막대: 당구대 오른쪽 아래. 아래 여백이 있으면 당구대 밖, 없으면 아래 나무 테두리 오른쪽 끝에 붙임(12-21 사용자 요청)
function pillPlace(){const pl=ui&&ui.querySelector('#gPill');if(!pl||pl.hidden)return;const w=pl.offsetWidth,h=pl.offsetHeight,AW=ui.clientWidth,AH=ui.clientHeight;
 const R=cv.offsetLeft+geo.sw,B=cv.offsetTop+geo.sh,below=AH-B;
 const x=Math.max(2,Math.min(AW-w-2,R-w-(below>=h+4?2:geo.fr*0.5))),y=below>=h+4?B+2:Math.max(2,B-h-Math.max(1,(geo.fr-h)/2));
 pl.style.left=Math.round(x)+'px';pl.style.top=Math.round(y)+'px'}
// 조작판 가장자리 36px 안을 누른 것은 조작판을 노린 것으로 보고 닫지 않음(12-21: 크기 손잡이 근처를 잘못 눌러 닫히는 일)
function nearPop(){if(!lastPt||!ui)return false;const pop=ui.querySelector('#gPop'),m=36,w=pop.offsetWidth*popS,h=pop.offsetHeight*popS,x=pop.offsetLeft,y=pop.offsetTop;
 return lastPt.x>x-m&&lastPt.x<x+w+m&&lastPt.y>y-m&&lastPt.y<y+h+m}
// 화면 크기·배치가 바뀌면 조작판을 다시 놓기
function panelSync(){if(!ui||!G)return;ui.classList.toggle('pm',PM());
 if(PM()){if(G.popHide){popOn=false;ui.querySelector('#gPop').hidden=true;ui.querySelector('#gPop2').hidden=true;ui.querySelector('#gBall').hidden=true;ui.querySelector('#gPill').hidden=false;refresh();pillPlace()}else dockPlace()}else if(popOn)closePop()}
// ===== 고정 조작판(v1.23 사용자 요청): 당구대 위에 띄우지 않고 여백에 붙임 =====
// 가로로 넓은 화면(폴드 접은 화면 가로) = 좌우 기둥 두 개(왼쪽 점수·두께, 오른쪽 당점·세기·치기)
// 세로·정사각 화면(폴드 펼친 화면) = 당구대를 맨 위에 붙이고 아래 여백에 한 판

let dock=null,dkT=0;
function arrange(mode,port){const q=i=>ui.querySelector('#'+i),p1=q('gPop'),p2=q('gPop2'),b1=q('pBody'),b2=q('pBody2'),side=mode==='side',dk=PM();
 p1.classList.toggle('col',side);p2.classList.toggle('col',side);p1.classList.toggle('port',!side&&!!port);p1.classList.toggle('row',dk&&!side);p1.classList.remove('sm');
 b1.appendChild(q('sHd'));b1.appendChild(q('sTh'));
 if(side){b2.appendChild(q('sTp'));b2.appendChild(q('sPw'));p2.appendChild(q('pRz'))}else{b1.appendChild(q('sTp'));b1.appendChild(q('sPw'));p1.appendChild(q('pRz'))}
 let ts,tw,th;if(side){ts=CW;tw=CW;th=Math.round(CW*0.6)}else{ts=dk?130:port?150:170;const rB=0.42*ts;tw=Math.round(4.5*rB);th=Math.round(2.5*rB)}
 for(const[c,w,h]of[[q('pTh'),tw,th],[q('pTip'),ts,ts]]){c.style.width=w+'px';c.style.height=h+'px';c.dataset.w=w;c.dataset.h=h}
 b1.style.maxWidth=!side&&port&&!dk?(tw+ts+24)+'px':''}
// 남은 자리(aw×ah)에 들어가는 당구대 크기 (index.html size()와 같은 식)
function tdim(aw,ah,norot){const fit=(lw,s2)=>{const f=Math.max(12,Math.min(lw,s2)*0.03);return{f,k:Math.min((lw-2*f)/W,(s2-2*f)/H)}};
 const a=fit(aw,ah),b=fit(ah,aw),rot=!norot&&b.k>a.k*1.02,c=rot?b:a,w=W*c.k+2*c.f,h=H*c.k+2*c.f;return{k:c.k,sw:rot?h:w,sh:rot?w:h}}
function dockPlan(AW,AH){const q=i=>ui.querySelector('#'+i),p1=q('gPop'),p2=q('gPop2'),PS=G.dkSc||1;p1.hidden=false;
 if(AW<AH){ // 세로(폴드 접은 화면): 세운 당구대 좌우에 기둥
  arrange('side');q('pPw').style.height=Math.round(Math.max(150,Math.min(320,AH-360)))+'px';/* 세기 막대: 남는 높이만큼 길게(v1.28) */p2.hidden=false;const w1=p1.offsetWidth,w2=p2.offsetWidth,hm=Math.max(p1.offsetHeight,p2.offsetHeight),fh=(AH-6)/hm,full=tdim(AW,AH,false),spare=AW-full.sw-8;
  const sc=Math.max(0.4,Math.min(fh,Math.min(fh,1.2,Math.max(0.8,spare/(w1+w2)))*PS)),l=Math.ceil(w1*sc)+4,r=Math.ceil(w2*sc)+4;
  return{mode:'side',sc,ins:{l,t:0,r,b:0}}}
 q('pPw').style.height='';arrange('bot');p2.hidden=true; // 가로(폴드 펼친 화면): 당구대를 맨 위에, 아래 여백에 한 줄
 const w=p1.offsetWidth,h=p1.offsetHeight,full=tdim(AW,AH,true),spare=AH-full.sh,fw=(AW-6)/w;
 const base=Math.min(fw,Math.max(spare/h,Math.min(1,fw)*0.9)),sc=Math.max(0.4,Math.min(fw,AH*0.7/h,base*PS)),hb=Math.ceil(h*sc)+4;
 return{mode:'bot',sc,ins:{l:0,t:0,r:0,b:hb,norot:true}}}
function dockPlace(){if(!ui||!dock||!PM()||G.popHide)return;const q=i=>ui.querySelector('#'+i),p1=q('gPop'),p2=q('gPop2'),sc=dock.sc,AW=ui.clientWidth,AH=ui.clientHeight;
 popOn=true;p1.hidden=false;p2.hidden=dock.mode!=='side';q('gPill').hidden=true;popS=sc;setPopS(sc);
 p1.style.paddingBottom='';p1.style.paddingRight=dock.mode==='bot'?Math.round(30/sc)+'px':'';p2.style.paddingBottom=dock.mode==='side'?'24px':''; // 좁은 기둥: 크기 손잡이(◢)가 치기 단추를 덮지 않게 아래를 비움
 const f=(window.devicePixelRatio||1)*Math.max(1,sc);for(const c of[q('pTh'),q('pTip')]){c.width=Math.round(+c.dataset.w*f);c.height=Math.round(+c.dataset.h*f)}
 const L=cv.offsetLeft,T=cv.offsetTop,Rt=L+geo.sw,B=T+geo.sh,w1=p1.offsetWidth*sc,h1=p1.offsetHeight*sc;
 if(dock.mode==='bot'){p1.style.left=Math.round((AW-w1)/2)+'px';p1.style.top=Math.round(Math.min(AH-h1,B+Math.max(2,(AH-B-h1)/2)))+'px'}
 else{const w2=p2.offsetWidth*sc,h2=p2.offsetHeight*sc;p1.style.left=Math.round(Math.max(0,(L-w1)/2))+'px';p1.style.top=Math.round((AH-h1)/2)+'px';
  p2.style.left=Math.round(Math.min(AW-w2,Rt+(AW-Rt-w2)/2))+'px';p2.style.top=Math.round((AH-h2)/2)+'px'}

 q('gBall').hidden=!!G.bpHide;sizeBP();bpKey='';refresh();render()}
// ===== 두께·당점 한 공(v1.24 사용자 요청): 당구대 위 반투명 창. 수구(점선 공) 안을 누르면 당점, 밖을 끌면 두께 =====
let bpKey='',bpMode=null,bpX=0;
const bpR=()=>Math.round(Math.max(22,Math.min(44,0.12*Math.min(geo.sw,geo.sh)))*(G.bpSc||1));
// 두께 공(왼쪽, 두 공 겹침)과 당점 공(오른쪽) 자리
const bpG=(S,H2)=>{const r=Math.min(H2/2.3,S/5.6),cy=H2*0.5,rt=r*0.72,tx=r*1.75,px=S-r*1.12,rp=r*1.02;return{r,cy,rt,tx,px,rp,split:r*3.45}};
function sizeBP(){const c=ui.querySelector('#pBall'),r=bpR(),w=Math.round(5.6*r),h=Math.round(2.3*r),d=window.devicePixelRatio||1;
 c.style.width=w+'px';c.style.height=h+'px';c.width=Math.round(w*d);c.height=Math.round(h*d);ui.querySelector('#gBall').style.width=w+16+'px'}
const thTxt=()=>G.free!=null?'직접 겨냥':(G.aim.th===16?'정면':`${G.aim.dir<0?'왼쪽':'오른쪽'} ${thName(G.aim.th)}`)+(G.aim.fine?` ${G.aim.fine>0?'+':''}${G.aim.fine}°`:'');
function drawBP(){const el=ui&&ui.querySelector('#gBall');if(!el||el.hidden)return;const c=ui.querySelector('#pBall'),g=c.getContext('2d'),d=window.devicePixelRatio||1,W2=c.width,H2=c.height,{cy,rt,tx,px,rp,split}=bpG(W2,H2);
 g.clearRect(0,0,W2,H2);const cut=G.free!=null?(ghost(G.free)||{cut:0}).cut:curCut(),off=cut*rt,u=rp*TIPVIS/R;
 // 두께: 적구 + 반투명 수구(점선), 아래 눈금
 g.save();g.beginPath();g.rect(0,0,split,H2);g.clip();
 g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=d;for(let i=-4;i<=4;i++){const t=tx+i*rt/4;g.beginPath();g.moveTo(t,cy+rt+3*d);g.lineTo(t,cy+rt+(i%2?6:11)*d);g.stroke()}
 drawBall(g,tx-off,cy,rt,COL[G.aim.ob],{shadow:false});drawBall(g,tx+off,cy,rt,COL[CUE()],{alpha:.62,shadow:false});
 g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=2*d;g.setLineDash([5*d,4*d]);g.beginPath();g.arc(tx+off,cy,rt,0,7);g.stroke();g.setLineDash([]);
 g.fillStyle='#ffd84d';g.beginPath();g.moveTo(tx+off,cy+rt+2*d);g.lineTo(tx+off-4*d,cy+rt+9*d);g.lineTo(tx+off+4*d,cy+rt+9*d);g.fill();g.restore();
 g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=d;g.beginPath();g.moveTo(split,H2*0.12);g.lineTo(split,H2*0.88);g.stroke();
 // 당점: 수구 하나
 drawBall(g,px,cy,rp,COL[CUE()],{shadow:false});
 g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1.4*d;for(let i=1;i<=3;i++){g.beginPath();g.arc(px,cy,u*i,0,7);g.stroke()}
 g.beginPath();g.moveTo(px-rp,cy);g.lineTo(px+rp,cy);g.moveTo(px,cy-rp);g.lineTo(px,cy+rp);g.stroke();
 if(G.sd!=null){const tr=Math.max(4*d,rp*(TIPD/2)/R);g.fillStyle='rgba(216,38,29,.92)';g.beginPath();g.arc(px+G.sd*u,cy-G.vn*u,tr,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2*d;g.stroke()}
 {const sh=SHOT(),h=ui.querySelector('#pBallH');h.textContent=sh===SHOTS.n?'':sh.nm}
 ui.querySelector('#pBallT1').textContent=thTxt();ui.querySelector('#pBallT2').textContent=tipTxt();
 ui.querySelector('#bTpL').disabled=ui.querySelector('#bTpR').disabled=!G.tip;
 if(!anim){const k=['w','y','r'].map(i=>Math.round(G.balls[i].x)+','+Math.round(G.balls[i].y)).join(';')+LK+geo.sw;if(k!==bpKey){bpKey=k;placeBP()}}}
// 자리: 사용자가 옮긴 곳, 아니면 당구대 안쪽 구석 중 세 공에서 가장 먼 곳
/* v1.41: 공이 창 밑에 오면 공에서 먼 빈 자리로 잠깐 비켜남(치는 중에는 안 움직임, 저장한 자리는 그대로) */
function avoidB(x,y,w,h){if(!window.FL||!geo.k)return[x,y];const bs=['w','y','r'].map(i=>scr(G.balls[i])),L=cv.offsetLeft+geo.fr+3,T=cv.offsetTop+geo.fr+3;return FL.spot(x,y,w,h,bs,R*geo.k+4,{L,T,R:cv.offsetLeft+geo.sw-geo.fr-3,B:cv.offsetTop+geo.sh-geo.fr-3},[ui.querySelector('#bMini')])}
function placeBP(){const el=ui.querySelector('#gBall'),w=el.offsetWidth,h=el.offsetHeight,AW=ui.clientWidth,AH=ui.clientHeight,mine=G.ballPos&&G.ballPos[LK];let x,y;
 if(mine){[x,y]=avoidB(mine.x,mine.y,w,h)}else{const L=cv.offsetLeft+geo.fr+3,T=cv.offsetTop+geo.fr+3,Rr=cv.offsetLeft+geo.sw-geo.fr-3-w,B=cv.offsetTop+geo.sh-geo.fr-3-h,mx=(L+Rr)/2,my=(T+B)/2;
  const bs=['w','y','r'].map(i=>scr(G.balls[i])),gap=([px,py])=>Math.min(...bs.map(b=>Math.hypot(Math.max(px-b.x,0,b.x-px-w),Math.max(py-b.y,0,b.y-py-h))));
  [x,y]=[[L,T],[Rr,T],[L,B],[Rr,B],[mx,T],[mx,B],[L,my],[Rr,my]].reduce((a,b)=>gap(b)>gap(a)+1?b:a)}
 el.style.left=Math.round(Math.max(0,Math.min(AW-w,x)))+'px';el.style.top=Math.round(Math.max(0,Math.min(AH-h,y)))+'px'}
// 크기 조절(◢ 끌기·두 손가락·작게/크게): 배율을 바꾸고 당구대와 함께 다시 배치
function dkSet(v,done){G.dkSc=Math.round(Math.max(0.5,Math.min(2.5,v))*100)/100;if(done){size();save();return}
 if(!dkT)dkT=requestAnimationFrame(()=>{dkT=0;size()})}
function drawPop(){
 if(!popOn||!ui)return;const q=i=>ui.querySelector('#'+i);
 const c=q('pTh'),g=c.getContext('2d'),W2=c.width,H2=c.height,r=Math.min(H2*0.4,W2/4.5),cx=W2/2,cy=H2*0.46;g.clearRect(0,0,W2,H2);
 const cut=G.free!=null?(ghost(G.free)||{cut:0}).cut:curCut(),off=cut*r; // 두 공 중심 거리 = cut×지름 → 적구 cx−off, 수구 cx+off (얇을수록 조금만 겹침)
 g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1;for(let i=-4;i<=4;i++){const x=cx+i*r/4;g.beginPath();g.moveTo(x,cy+r+4);g.lineTo(x,cy+r+(i%2?8:14));g.stroke()}
 drawBall(g,cx-off,cy,r,COL[G.aim.ob],{shadow:false});drawBall(g,cx+off,cy,r,COL[CUE()],{alpha:.55,shadow:false});
 g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=2.5*(window.devicePixelRatio||1);g.setLineDash([6,5]);g.beginPath();g.arc(cx+off,cy,r,0,7);g.stroke();g.setLineDash([]);
 g.strokeStyle='#ffcf4a';g.beginPath();g.moveTo(cx+off,cy-r-6);g.lineTo(cx+off,cy+r+6);g.stroke();
 q('pThT').textContent=G.free!=null?'직접 겨냥':(G.aim.th===16?'정면':`${G.aim.dir<0?'왼쪽':'오른쪽'} ${thName(G.aim.th)}`)+(G.aim.fine?` ${G.aim.fine>0?'+':''}${G.aim.fine}°`:'');
 drawTipBall(q('pTip'),COL[CUE()],G.sd,G.vn);q('pTipT').textContent=tipTxt();
 q('pBO').hidden=!G.bpHide;{const m=ui.querySelector('#bMini');m.hidden=!G.bpHide||!!G.oldBars;if(!m.hidden&&!anim){const mp=G.miniPos||{x:cv.offsetLeft+geo.fr+6,y:cv.offsetTop+geo.fr+6};let mx=Math.round(Math.max(0,Math.min(ui.clientWidth-m.offsetWidth,mp.x))),my=Math.round(Math.max(0,Math.min(ui.clientHeight-m.offsetHeight,mp.y)));[mx,my]=avoidB(mx,my,m.offsetWidth,m.offsetHeight);m.style.left=mx+'px';m.style.top=my+'px'}}q('pPw').value=G.pw;q('pPwT').textContent=PM()&&dock&&dock.mode==='side'?`${G.pw}`:`세기 ${G.pw}`;drawBP();q('pSc').innerHTML=ui.querySelector('#gSc').innerHTML.replace(/<small>/,'<small>');{const u=ui.querySelector('#gUndo'),pu=q('pUndo');pu.disabled=u.disabled;pu.textContent=u.textContent}
 q('pShoot').disabled=!!anim;q('pShoot').textContent=G.done?'새 게임':'치기';{const sh=SHOT(),b=q('pShot');b.textContent=sh.nm;b.classList.toggle('on',sh!==SHOTS.n)}
 {const o=OTH();q('pOy').querySelector('.dot').style.background=o==='w'?'#fff':'#f6c21b';q('pOy').setAttribute('aria-pressed',G.free==null&&G.aim.ob===o);q('pOr').setAttribute('aria-pressed',G.free==null&&G.aim.ob==='r')}
}
function aimSet(){G.free=null;trail=null;refresh();render();save()}
function tipAt(e){ // 누른 곳을 반 시·반 팁 단위로 맞춤
 const S=e.currentTarget.offsetWidth,r=S*.42,u=r*TIPVIS/R; // offsetX: 화면 고정 회전 중에도 캔버스 안 좌표
 tipSet((e.offsetX-S/2)/u,-(e.offsetY-S/2)/u)}
function tipSet(x,y){const t=Math.min(3,Math.round(Math.hypot(x,y)*2)/2);
 let h=Math.atan2(x,y)*6/Math.PI;h=((Math.round(h*2)/2)%12+12)%12;
 if(t===G.tip&&(h===G.clk||!t))return;G.tip=t;if(t)G.clk=h;tipFromClock();refresh();render();save();
}
function refresh(){
 if(!ui||!G)return;if(window.U2)U2.up();const q=i=>ui.querySelector('#'+i);
 if(G.two){const m=meStats(),o=opStats(),t=CUE();
  q('gSc').innerHTML=`<span class="pl${t==='w'?' on':''}"><i class="dot" style="background:#fff"></i>${m.score}/${m.target}</span> <span class="pl${t==='y'?' on':''}"><i class="dot" style="background:#f6c21b"></i>${o.score}/${o.target}</span><small><span class="tn">${PN(t)} 차례</span><span class="sep"> · </span>${G.inning}이닝${G.run>1?` ${G.run}연속`:''}</small>`}
 else q('gSc').innerHTML=`${G.score}/${G.target}<small>${G.inning}이닝${G.run>1?` ${G.run}연속`:''}</small>`;
 {const w=q('b_st').offsetWidth;if(stW&&w&&Math.abs(w-stW)>2){stW=w;requestAnimationFrame(()=>size())}else if(w)stW=w} // 점수 글자 폭이 바뀌면 막대 다시 배치
 q('gUndo').disabled=!stk().length||!!anim;q('gUndo').textContent=stk().length?`↶${stk().length}`:'↶';q('gUndo').setAttribute('aria-label',`되돌리기 (${stk().length}번 가능)`);
 q('gLock').textContent=G.lock?'🔒':'🔓';q('gLock').setAttribute('aria-pressed',!!G.lock);q('gLock').setAttribute('aria-label',G.lock?'화면 회전 고정 해제':'화면 회전 고정');
 q('gFs').setAttribute('aria-pressed',!!document.fullscreenElement);
 q('gShoot').disabled=!!anim;q('gShoot').textContent=G.done?'새 게임':'치기';
 q('gPw').value=G.pw;q('gPwT').textContent=`세기 ${G.pw}`;
{const mu=ui.querySelector('#mUndo'),gu=ui.querySelector('#gUndo');mu.disabled=gu.disabled||!!anim;mu.textContent=gu.textContent;const m=ui.querySelector('#mShoot');m.disabled=!!anim;m.textContent=G.done?'새 게임':'치기';ui.querySelector('#mOpen').textContent=(G.free!=null?'직접 겨냥':G.aim.th===16?'정면':`${G.aim.dir<0?'왼':'오'} ${thName(G.aim.th)}`)+` · ${tipTxt()} · 세기 ${G.pw}`;if(PM()&&G.popHide)pillPlace()}
 drawPop();
 q('gTipT').textContent=tipTxt();drawTipBall(q('gTipc'),COL[CUE()],G.sd,G.vn);
 {const o=OTH(),b=q('gOy');b.querySelector('.dot').style.background=o==='w'?'#ffffff':'#f6c21b';b.setAttribute('aria-label',(o==='w'?'흰공':'노란공')+' 먼저')}
 const gh=ghost(curAng());
 q('gOy').setAttribute('aria-pressed',G.free==null&&G.aim.ob===OTH());q('gOr').setAttribute('aria-pressed',G.free==null&&G.aim.ob==='r');
 const th=G.free!=null?(gh?thFromCut(gh.cut).replace('왼쪽','왼').replace('오른쪽','오른'):'빈쿠션'):(G.aim.th===16?'정면':`${G.aim.dir<0?'왼':'오른'} ${thName(G.aim.th)}`);
 drawThc(q('gThc'),gh);q('gThc').setAttribute('aria-label','두께 그림: '+th);
 q('gTh').innerHTML=th+(G.free!=null?'<br><small style="font-weight:400">직접</small>':G.aim.fine?`<br><small style="font-weight:400">${G.aim.fine>0?'+':''}${G.aim.fine}°</small>`:'');
}
// 두께 그림: 수구 쪽에서 본 적구(색)와 맞는 순간의 수구(흰 점선) 두 공
function drawThc(c,gh){
 const g=c.getContext('2d'),W2=c.width,H2=c.height,r=H2*0.4,cx=W2/2,cy=H2/2;g.clearRect(0,0,W2,H2);
 if(!gh){drawBall(g,cx,cy,r,'#888888',{alpha:.35,shadow:false});return}
 const off=gh.cut*2*r; // cut<0 = 적구 왼쪽을 맞힘 → 수구가 왼쪽에 겹침
 drawBall(g,cx-off/2,cy,r,COL[gh.k],{shadow:false});drawBall(g,cx+off/2,cy,r,COL[CUE()],{alpha:.6,shadow:false});
 g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=2;g.setLineDash([4,3]);g.beginPath();g.arc(cx+off/2,cy,r,0,7);g.stroke();g.setLineDash([]);
 g.strokeStyle='#ffcf4a';g.lineWidth=2;g.beginPath();g.moveTo(cx+off/2,cy-r-3);g.lineTo(cx+off/2,cy+r+3);g.stroke();
}
function toast(t){const e=ui&&ui.querySelector('#gToast');if(!e)return;e.style.top=(cv.offsetTop+geo.sh*0.14)+'px';e.innerHTML=t;e.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>e.style.opacity=0,1600)}
async function toggleFs(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen({navigationUI:'hide'})}
 catch(_){if(ui)ui.querySelector('#gMsg').textContent='이 앱 화면에서는 전체 화면을 쓸 수 없습니다'}refresh()}
document.addEventListener('fullscreenchange',()=>refresh());
// 첫 터치 때 전체 화면(브라우저 주소창·메뉴 숨김). 메뉴에서 끌 수 있음. 거절되면 이번 실행에선 다시 시도 안 함.
let fsTried=false;
document.addEventListener('pointerdown',e=>{if(ui&&st.mode==='game'){try{lastPt=toApp(e)}catch(_){}}},true);
document.addEventListener('pointerdown',e=>{
 if(fsTried||st.mode!=='game'||!G||G.autoFs===false||document.fullscreenElement||!document.documentElement.requestFullscreen)return;
 if(e.target.closest&&e.target.closest('#gFs,#gSheet'))return;fsTried=true;
 document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{});
},true);

// ---- 배치 계산 ----
// 후보: ① 아래쪽 띠에 모두 ② 위(상태)+아래(겨냥·치기) ③ 왼쪽(상태·겨냥)+오른쪽(치기) 세로 기둥.
// 각 후보에서 남는 공간에 당구대가 가장 크게 들어가는 것을 고른다(같으면 ①: 엄지로 치기 편함).
let LK='',MAXW=9999;
const GAP=6;
function measure(b,v){b.classList.toggle('v',v);b.style.maxWidth=v?'':(MAXW-2*GAP)+'px';const bx=b.querySelector('.box2');if(bx)bx.className='box2'+(v?' g2':'');
 const th=b.querySelector('#gTh');if(th)th.classList.toggle('full',v);return{w:b.offsetWidth,h:b.offsetHeight}}
function flowRows(list,maxW){ // 가로 막대를 줄 바꿈하며 배치 → 줄 목록
 const rows=[];let cur=null;for(const it of list){if(!cur||cur.w+GAP+it.w>maxW){cur={items:[],w:-GAP,h:0};rows.push(cur)}cur.items.push(it);cur.w+=GAP+it.w;cur.h=Math.max(cur.h,it.h)}return rows}
function tableK(aw,ah){const fit=(lw,s2)=>{const f=Math.max(12,Math.min(lw,s2)*0.03);return Math.min((lw-2*f)/W,(s2-2*f)/H)};return Math.max(fit(aw,ah),fit(ah,aw))}
function layout(AW,AH){
 if(!ui||(window.U2&&U2.live))return{l:0,t:0,r:0,b:0};MAXW=AW;ui.classList.toggle('cmp',Math.min(AW,AH)<480);
 if(PM()){LK='pm'+(AW>AH?'L':'P');requestAnimationFrame(panelSync);
  /* 당구대 아래 여백이 작은 막대(약 32px)보다 좁으면 그만큼 비워 당구대와 겹치지 않게 함(12-21 사용자 요청) */
  if(!G.popHide){dock=dockPlan(AW,AH);return dock.ins} // 고정 조작판 자리를 비우고 남은 곳에 당구대(v1.23)
  dock=null;ui.querySelector('#gPop').hidden=true;ui.querySelector('#gPop2').hidden=true;ui.querySelector('#gBall').hidden=true;
  const fit=(lw,s2)=>{const f=Math.max(12,Math.min(lw,s2)*0.03);return{f,k:Math.min((lw-2*f)/W,(s2-2*f)/H)}};
  const a=fit(AW,AH),b2=fit(AH,AW),rt=b2.k>a.k*1.02,c=rt?b2:a,th=(rt?W:H)*c.k+2*c.f,NEED=36;
  return{l:0,t:0,r:0,b:AH-th>=NEED?0:NEED}} // 조작판 방식: 막대 없이 당구대를 가장 크게
 const bs=Object.fromEntries(['st','aim','shot'].map(id=>[id,ui.querySelector('#b_'+id)]));
 const H_={},V_={};for(const id in bs){const z=PM()&&id!=='st';V_[id]={id,...(z?{w:0,h:0}:measure(bs[id],true))};H_[id]={id,...(z?{w:0,h:0}:measure(bs[id],false))}}
 const LST=a=>a.filter(it=>it.w>0);
 const rowsH=rows=>rows.reduce((s,r)=>s+r.h+GAP,0)+GAP;
 const msg=ui.querySelector('#gMsg');Object.assign(msg.style,{left:'',top:'',bottom:'',transform:'',maxWidth:'',whiteSpace:''});
 msg.style.position='absolute';const mh=msg.offsetHeight||22,mw=()=>msg.offsetWidth;
 const putMsg=(x,y)=>{msg.style.left=Math.round(x)+'px';msg.style.top=Math.round(y)+'px'};
 const cand=[];
 {const rows=flowRows(LST([H_.st,H_.aim,H_.shot]),AW-2*GAP),hb=rowsH(rows)+mh+GAP;cand.push({key:'bottom',ins:{l:0,t:0,r:0,b:hb},k:tableK(AW,AH-hb)*1.04,place:()=>{putMsg((AW-mw())/2,AH-hb+GAP);let y=AH-hb+GAP+mh+GAP;rows.forEach(r=>{let x=(AW-r.w)/2;r.items.forEach(it=>{put(it.id,x,y+(r.h-it.h)/2,false);x+=it.w+GAP});y+=r.h+GAP})}})}
 {const top=flowRows([H_.st],AW-2*GAP),bot=flowRows(LST([H_.aim,H_.shot]),AW-2*GAP),ht=rowsH(top),hb=rowsH(bot)+mh+GAP;
  cand.push({key:'topbot',ins:{l:0,t:ht,r:0,b:hb},k:tableK(AW,AH-ht-hb),place:()=>{putMsg((AW-mw())/2,AH-hb+GAP);let y=GAP;top.forEach(r=>{let x=(AW-r.w)/2;r.items.forEach(it=>{put(it.id,x,y,false);x+=it.w+GAP});y+=r.h+GAP});
   y=AH-hb+GAP+mh+GAP;bot.forEach(r=>{let x=(AW-r.w)/2;r.items.forEach(it=>{put(it.id,x,y+(r.h-it.h)/2,false);x+=it.w+GAP});y+=r.h+GAP})}})}
 {const lh=V_.st.h+GAP+V_.aim.h,twoCol=lh+2*GAP>AH;const wl=(twoCol?V_.st.w+GAP+V_.aim.w:Math.max(V_.st.w,V_.aim.w))+2*GAP,wr=V_.shot.w+2*GAP;
  if(V_.shot.h+2*GAP<=AH&&Math.max(V_.st.h,V_.aim.h)+2*GAP<=AH)
  cand.push({key:'sides',ins:{l:wl,t:0,r:wr,b:0},k:tableK(AW-wl-wr,AH),place:()=>{
   if(twoCol){put('st',GAP,(AH-V_.st.h)/2,true);put('aim',GAP*2+V_.st.w,(AH-V_.aim.h)/2,true)}
   else{const y0=Math.max(GAP,(AH-lh-mh*3)/2);put('st',GAP+(wl-2*GAP-V_.st.w)/2,y0,true);put('aim',GAP+(wl-2*GAP-V_.aim.w)/2,y0+V_.st.h+GAP,true)}
   Object.assign(msg.style,{maxWidth:(wl-2*GAP)+'px',whiteSpace:'normal'});const ab=ui.querySelector('#b_aim');putMsg(GAP,Math.min(AH-msg.offsetHeight-GAP,ab.offsetTop+ab.offsetHeight+GAP));
   put('shot',AW-wr+GAP,(AH-V_.shot.h)/2,true)}})}
 const best=cand.reduce((a,b)=>b.k>a.k?b:a);
 LK=best.key+(AW>AH?'L':'P')+(PM()?'m':'');best.place();
 requestAnimationFrame(panelSync);
 // 사용자가 옮겨 둔 자리 적용
 const mp=G.barPos[LK]||{};for(const id in mp){const b=bs[id];if(!b)continue;b.style.left=Math.max(0,Math.min(AW-b.offsetWidth,mp[id].x*AW))+'px';b.style.top=Math.max(0,Math.min(AH-b.offsetHeight,mp[id].y*AH))+'px'}
 return best.ins;
}
function put(id,x,y,v){const b=ui.querySelector('#b_'+id);measure(b,v);b.style.left=Math.round(x)+'px';b.style.top=Math.round(y)+'px'}
function place(){}
// 아래 띠 배치일 때 당구대를 위에 붙이고 띠를 당구대 바로 밑으로 끌어올림(위쪽 빈 여백 없앰)
function shiftBand(dy){if(!ui||dy<=0)return;const mp=G.barPos[LK]||{};
 ui.querySelectorAll('.bar,#gMsg').forEach(b=>{if(b.dataset.bar&&mp[b.dataset.bar])return;b.style.top=(parseFloat(b.style.top)-dy)+'px'})}

// ===== 화면 회전 고정 =====
// 1) 가능하면 전체 화면 + 화면 방향 잠금(안드로이드 크롬). 2) 안 되면(앱 안 웹뷰 등) 폰이 돌아간 만큼 화면을 거꾸로 돌려서 그대로 보이게 한다.
let ROT=0,native=false,fsMine=false;
const angNow=()=>{const a=screen.orientation&&typeof screen.orientation.angle==='number'?screen.orientation.angle:typeof window.orientation==='number'?window.orientation:(innerWidth>innerHeight?90:0);return((a%360)+360)%360};
function toApp(e){const x=e.clientX,y=e.clientY,vw=innerWidth,vh=innerHeight;
 return ROT===90?{x:y,y:vw-x}:ROT===-90?{x:vh-y,y:x}:ROT===180?{x:vw-x,y:vh-y}:{x,y}}
function applyLock(){
 const app=document.querySelector('.app'),on=st.mode==='game'&&G&&G.lock&&!native&&!!$('gUI');
 let r=0;if(on){const d=((angNow()-G.lockAng)%360+360)%360;r=d===90?-90:d===270?90:d===180?180:0}
 if(r===ROT&&(r!==0||!app.style.transform))return;ROT=r;
 Object.assign(app.style,r===0?{position:'',left:'',top:'',width:'',height:'',transform:'',transformOrigin:''}:
  r===180?{position:'fixed',left:'0',top:'0',width:innerWidth+'px',height:innerHeight+'px',transform:'rotate(180deg)',transformOrigin:'50% 50%'}:
  {position:'fixed',left:'0',top:'0',width:innerHeight+'px',height:innerWidth+'px',transformOrigin:'0 0',transform:r===90?'rotate(90deg) translateY(-100%)':'rotate(-90deg) translateX(-100%)'});
 requestAnimationFrame(()=>size());
}
async function toggleLock(){
 G.lock=!G.lock;
 if(G.lock){G.lockAng=angNow();native=false;
  try{if(screen.orientation&&screen.orientation.lock){
    if(!document.fullscreenElement&&document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen({navigationUI:'hide'});fsMine=true}
    await screen.orientation.lock(screen.orientation.type);native=true}}catch(_){native=false}
 }else{native=false;try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch(_){}
  if(fsMine&&document.fullscreenElement){try{await document.exitFullscreen()}catch(_){}}fsMine=false}
 applyLock();refresh();save();
 if(ui)ui.querySelector('#gMsg').textContent=G.lock?'화면 회전 고정 — 폰을 돌려도 화면이 그대로입니다':'화면 회전 고정 해제';
}
addEventListener('resize',()=>{if(G&&G.lock)applyLock()});
screen.orientation&&screen.orientation.addEventListener&&screen.orientation.addEventListener('change',()=>{if(G&&G.lock)applyLock()});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&native){native=false;fsMine=false;applyLock()}});
// ===== 메뉴 =====
function openSheet(focus){
 const sh=ui.querySelector('#gSheet');sh.hidden=false;
 const hs=G.hist.slice(-8).reverse().map(h=>h.two?`${h.date||''} · 2인 ${h.me} 대 ${h.op} (${h.win==='w'?'승':'패'}) · ${h.inning}이닝`:`${h.date||''} · ${h.target}점 ${h.inning}이닝 (${f3(h.target/h.inning)}) · 하이런 ${h.high}`).join('<br>')||'아직 없음';
 const me=G.two?meStats():pStats(),op=G.two?opStats():null,sl=G.slot;
 const slT=sl?`${sl.at} · ${sl.two?`2인 ${sl.two&&sl.turn==='y'&&sl.p&&sl.p.w?sl.p.w.score:sl.score}점`:`${sl.score}/${sl.target}점`} ${sl.inning}이닝`:'비어 있음';
 const byInn={};G.log.forEach(l=>{byInn[l.inning]=(byInn[l.inning]||0)+(l.ok?1:0)});
 sh.innerHTML=`
  <div class="row"><h3 style="flex:1">실전 게임 메뉴 <small style="font-weight:400;opacity:.8;font-size:13px">v${APP_VER} · ${APP_DATE}</small></h3><button id="sClose">✕ 닫기</button></div>
  <div class="stat"><div><b>${me.score?f3(me.score/me.inning):'–'}</b>${G.two?'내 ':''}에버리지</div><div><b>${me.high}</b>${G.two?'내 ':''}하이런</div>${G.two?`<div><b>${op.score?f3(op.score/op.inning):'–'}</b>상대 에버리지</div>`:`<div><b>${G.log.length}</b>친 횟수</div>`}</div>
  <p>${Object.keys(byInn).length?'이닝별 득점: '+Object.entries(byInn).map(([i,n])=>`${i}회 ${n}`).join(' · '):''}</p>
  <div class="g">
   <label>공·쿠션 소리 <span id="sVolT">${G.vol}</span><input type="range" id="sVol" min="0" max="100" step="5" value="${G.vol}" style="width:100%;accent-color:#ffd84d;min-height:36px"></label><label>배경 음악<select id="sBgm">${[[0,'끔'],[1,'조용히'],[2,'보통']].map(([v,n])=>`<option value="${v}"${v===(G.bgm||0)?' selected':''}>${n}</option>`).join('')}</select></label>
   <label>${G.two?'내 핸디':'핸디(목표 점수)'}<select id="sTarget">${[5,10,15,18,20,22,25,28,30,35,40].map(n=>`<option${n===me.target?' selected':''}>${n}</option>`).join('')}</select></label>
   ${G.two?`<label>상대 핸디<select id="sOpT">${[5,10,15,18,20,22,25,28,30,35,40].map(n=>`<option${n===op.target?' selected':''}>${n}</option>`).join('')}</select></label>`:''}
   <label>초구 흰공 위치<select id="sSide"><option value="1"${G.side>0?' selected':''}>오른쪽</option><option value="-1"${G.side<0?' selected':''}>왼쪽</option></select></label>
   <label>테이블 상태<select id="sSpd"><option value="170">무거움</option><option value="130">보통</option><option value="95">빠름</option></select></label>
   <label>큐 종류(스쿼트)<select id="sCue">${[[0,'겨냥 자동 보정'],[20,'보정 없음 · 일반 큐'],[40,'보정 없음 · 저스쿼트 큐']].map(([v,n])=>`<option value="${v}"${v===CUE.sq?' selected':''}>${n}</option>`).join('')}</select></label><span style="font-size:12px;opacity:.75">1팁 = ${TIPMM.toFixed(1)}mm (3팁 = 미스큐 한계 0.5R). 당점 그림은 보기 쉽게 크게 그림</span><label>화면 아래 여백<select id="sPadB">${[[-1,'자동'],[0,'없음'],[28,'조금'],[56,'보통'],[84,'많이']].map(([v,n])=>`<option value="${v}"${v===(G.padB==null?-1:G.padB)?' selected':''}>${n}</option>`).join('')}</select></label>
  </div>
  <div class="g">
   <button id="sPrev" aria-pressed="${G.preview}">예상 경로 ${G.preview?'켜짐':'꺼짐'}</button>
   <button id="sPos">막대·창 원래 자리로</button>
 ${PM()?`<button id="sFs">전체 화면</button><button id="sLock" aria-pressed="${!!G.lock}">화면 회전 고정 ${G.lock?'켜짐':'꺼짐'}</button>`:''}
   <button id="sOld" aria-pressed="${!!G.oldBars}">예전 막대 방식 ${G.oldBars?'켜짐':'꺼짐'}</button>
   <button id="sAfs" aria-pressed="${G.autoFs!==false}">처음 누를 때 전체 화면 ${G.autoFs!==false?'켜짐':'꺼짐'}</button>
   ${miss()?'<button id="sWhy">방금 실패한 원인 보기</button>':''}
   <button id="sHint">이 배치 해법 보기</button>
   <button id="sNew">새 게임 (초구)</button>
  </div>
  <h3>게임 방식 · 저장</h3>
  <div class="g">
   <button id="sTwo" aria-pressed="${!!G.two}">번갈아 치기(2인) ${G.two?'켜짐':'꺼짐'}</button>
   <button id="sRes" aria-pressed="${G.resume!==false}">나갔다 와도 이어하기 ${G.resume!==false?'켜짐':'꺼짐'}</button>
   <button id="sSave">지금 판 저장</button>
   <button id="sLoad"${sl?'':' disabled'}>저장한 판 불러오기</button>
  </div>
  <p>저장 칸: ${slT}${G.two?'<br>번갈아 치기: 흰공 = 나, 노란공 = 상대. 실패하면 차례가 넘어가고, 각자 핸디에 먼저 닿는 쪽이 이깁니다.':''}</p>
  <div class="g"><button id="sFree">🏠 처음 화면 (세 가지 고르기)</button></div>
  <p>지난 게임<br>${hs}</p>
  <p>조작 막대는 왼쪽 ⠿ 손잡이를 끌어 옮길 수 있습니다(화면 방향별로 기억). ${G.two?'실패하면 공이 멈춘 자리에서 상대가 자기 공으로 칩니다.':'혼자 치는 연습이라 실패해도 공이 멈춘 자리에서 다음 이닝을 칩니다.'} 득점은 두 번째 적구를 맞히기 전에 수구가 쿠션 3번 이상. 간이 물리 모델이라 실제 테이블과 차이가 있습니다.</p>`;
 const q=i=>sh.querySelector('#'+i);q('sSpd').value=String(st.A);
 q('sClose').onclick=()=>{sh.hidden=true};
 q('sVol').oninput=e=>{G.vol=+e.target.value;q('sVolT').textContent=G.vol;if(G.bgm)bgmOn();save()};q('sBgm').onchange=e=>{G.bgm=+e.target.value;bgmOn();save()};
 q('sVol').onchange=()=>snd('b',2600);
 q('sTarget').onchange=e=>{const n=+e.target.value;if(G.two&&CUE()==='y')G.p.w.target=n;else G.target=n;refresh();save()};
 if(G.two)q('sOpT').onchange=e=>{const n=+e.target.value;G.opT=n;if(CUE()==='y')G.target=n;else G.p.y.target=n;refresh();save()};
 q('sTwo').onclick=()=>{stop();const me=G.two?meStats().target:G.target;G.two=!G.two;G.target=me;newGame();sh.hidden=true;refresh();render();place(true);
  toast(G.two?'번갈아 치기 시작<br><small>흰공 = 나 · 노란공 = 상대</small>':'혼자 치기');ui.querySelector('#gMsg').textContent=G.two?'새 게임 — 내 차례(흰공)부터. 실패하면 상대 차례(노란공)':'새 게임 — 혼자 치기'};
 q('sRes').onclick=()=>{G.resume=G.resume===false;q('sRes').setAttribute('aria-pressed',G.resume);q('sRes').textContent=`나갔다 와도 이어하기 ${G.resume?'켜짐':'꺼짐'}`;save()};
 q('sSave').onclick=()=>{if(anim)return;G.slot={...snap(),at:new Date().toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})};save();openSheet();toast('지금 판을 저장했습니다')};
 q('sLoad').onclick=()=>{if(anim||!G.slot)return;const d=JSON.parse(JSON.stringify(G.slot));delete d.at;Object.assign(G,d);G.free=null;G.undo=[];trail=null;sh.hidden=true;
  ui.querySelector('#gMsg').textContent=`저장한 판을 불러왔습니다 (${G.slot.at})`;refresh();render();place(true);save()};
 q('sSide').onchange=e=>{G.side=+e.target.value;save()};
 q('sSpd').onchange=e=>{st.A=+e.target.value;$('spd').value=e.target.value;render();save()};
 q('sPadB').onchange=e=>{const v=+e.target.value;G.padB=v<0?undefined:v;size();save()};q('sCue').onchange=e=>{G.cueSq=+e.target.value;CUE.sq=G.cueSq;trail=null;refresh();render();save()};
 q('sPrev').onclick=()=>{G.preview=!G.preview;q('sPrev').setAttribute('aria-pressed',G.preview);q('sPrev').textContent=`예상 경로 ${G.preview?'켜짐':'꺼짐'}`;render();save()};
 if(PM()){q('sFs').onclick=()=>{sh.hidden=true;toggleFs()};q('sLock').onclick=()=>{sh.hidden=true;toggleLock()}}
 q('sOld').onclick=()=>{G.oldBars=!G.oldBars;sh.hidden=true;popOn=false;ui.querySelector('#gPop').hidden=true;ui.querySelector('#gPop2').hidden=true;ui.querySelector('#gBall').hidden=true;ui.querySelector('#gPill').hidden=true;ui.classList.toggle('pm',PM());size();save()};
 q('sAfs').onclick=()=>{G.autoFs=G.autoFs===false;q('sAfs').setAttribute('aria-pressed',G.autoFs);q('sAfs').textContent=`처음 누를 때 전체 화면 ${G.autoFs?'켜짐':'꺼짐'}`;save()};
 q('sPos').onclick=()=>{G.barPos={};G.popPos={};G.ballPos={};sh.hidden=true;size();save()};
 if(q('sWhy'))q('sWhy').onclick=()=>{sh.hidden=true;WHY.open()};
 q('sHint').onclick=()=>{sh.hidden=true;hint()};
 q('sNew').onclick=()=>{sh.hidden=true;stop();newGame();refresh();render();place(true)};
 q('sFree').onclick=()=>{sh.hidden=true;showHome()};
 if(focus)q('sClose').focus();
}

// ===== 치기 =====
function shoot(){
 if(anim)return;if(popOn&&!PM())closePop();
 if(G.done){stop();newGame();refresh();render();place(true);return}
 ac(); // 첫 터치에서 소리 켜기(모바일 정책)
 const ang=curAng(),v0=pwV(G.pw),r=full(G.balls,CUE(),ang,v0,G.sd,vt(),st.A);
 stk().push({balls:JSON.parse(JSON.stringify(G.balls)),score:G.score,inning:G.inning,run:G.run,high:G.high,target:G.target,log:G.log.length,hist:G.hist.length,done:G.done,aim:{...G.aim},free:G.free,sd:G.sd,vn:G.vn,pw:G.pw,A:st.A,turn:G.turn,p:G.p?JSON.parse(JSON.stringify(G.p)):null});if(G.undo.length>UNDO_MAX)G.undo.shift();
 const fr=r.frames,ids=r.ids,tr={w:[],y:[],r:[],cue:CUE()},evs=r.ev||[];trail=tr;
 snd('q',(G.pw-1)/9);
 const fin=()=>{const last=fr[fr.length-1];ids.forEach((k,i)=>G.balls[k]={x:last[i][0],y:last[i][1]});settle();anim=null;result(r);render();place(false)};
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){fr.forEach(f=>ids.forEach((k,i)=>tr[k].push(f[i])));evs.slice(0,6).forEach(e=>snd(e.k,e.v));fin();return}
 let n=0,ei=0,t0=null;
 const go=t=>{if(t0===null)t0=t;const tgt=Math.min(fr.length,Math.floor((t-t0)/16.5*1.2)+1);
  for(;n<tgt;n++)ids.forEach((k,i)=>tr[k].push(fr[n][i]));
  for(;ei<evs.length&&evs[ei].f<=n;ei++)snd(evs[ei].k,evs[ei].v);
  if(n>=fr.length){fin();return}anim.f=fr[n-1];render();anim.raf=requestAnimationFrame(go)};
 anim={f:fr[0],ids};refresh();anim.raf=requestAnimationFrame(go);
}
function stop(){if(anim&&anim.raf)cancelAnimationFrame(anim.raf);anim=null}
function settle(){ // 멈춘 공이 겹치면 살짝 떼어 놓기
 const ks=['w','y','r'];for(let t=0;t<5;t++)for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const a=G.balls[ks[i]],b=G.balls[ks[j]],d=Math.hypot(b.x-a.x,b.y-a.y);
  if(d<2*R+0.5){const nx=(b.x-a.x)/(d||1),ny=(b.y-a.y)/(d||1),o=(2*R+0.5-d)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o}}
 ks.forEach(k=>{const b=G.balls[k];b.x=Math.min(W-R,Math.max(R,b.x));b.y=Math.min(H-R,Math.max(R,b.y))});
}
function result(r){
 const nm=i=>i<0?'':NM[r.ids[i]];let msg,big;
 if(r.ok){G.score++;G.run++;G.high=Math.max(G.high,G.run);big='득점!';msg=`<b>득점</b> ${nm(r.first)} → ${r.cush2}쿠션 → ${NM[r.ids[r.first===1?2:1]]}`}
 else{big='실패';
  msg=r.first<0?'<b>헛맞음</b> 적구를 못 맞힘':!r.second?`<b>실패</b> ${nm(r.first)}만 맞힘 · 쿠션 ${r.cush}번`:`<b>실패</b> ${r.cush2}쿠션 만에 두 번째 공`;
  if(r.kiss)msg+=' · 키스'}
 G.log.push({inning:G.inning,ok:r.ok,who:CUE()});
 let turned=false;
 if(G.score>=G.target){G.done=true;const d=new Date().toISOString().slice(0,10);
  if(G.two){const o=G.p[OTH()]||{score:0};G.hist.push({two:true,win:CUE(),target:G.target,inning:G.inning,high:G.high,me:CUE()==='w'?G.score:o.score,op:CUE()==='y'?G.score:o.score,date:d});
   big=CUE()==='w'?'승리! 🎉':'상대 승리';msg+=`<br><b>${PN(CUE())} ${G.target}점 먼저 달성 · ${G.inning}이닝 · ${G.score} 대 ${o.score}</b>`}
  else{G.hist.push({target:G.target,inning:G.inning,high:G.high,date:d});
   big=`핸디 ${G.target}점 달성!`;msg+=`<br><b>${G.inning}이닝 · 에버리지 ${f3(G.target/G.inning)}</b>`}}
 else if(!r.ok){G.inning++;G.run=0;
  if(G.two){switchTurn();turned=true;msg+=` → <b>${PN(CUE())} 차례</b> (${CUE()==='w'?'흰공':'노란공'})`;big='실패 · '+PN(CUE())+' 차례'}
  else msg+=` → ${G.inning}이닝`}
 toast(big);if(ui)ui.querySelector('#gMsg').innerHTML=msg;
 G.free=null;G.aim.fine=0;
 // 다음 샷 기본 겨냥: 가까운 공
 {const c=G.balls[CUE()],[a,b]=OBS(),da=Math.hypot(G.balls[a].x-c.x,G.balls[a].y-c.y),db=Math.hypot(G.balls[b].x-c.x,G.balls[b].y-c.y);G.aim.ob=da<db?a:b}
 missSig=r.ok?'':aimSig();st.game=G;save();refresh();
}
function undo(){if(!stk().length||anim)return;const p=G.undo.pop(); // 치기 전 배치·점수·겨냥까지 그대로 복원
 Object.assign(G,{balls:p.balls,score:p.score,inning:p.inning,run:p.run,high:p.high,target:p.target??G.target,turn:p.turn??G.turn,p:p.p??G.p,done:p.done,sd:p.sd??G.sd,vn:p.vn??G.vn,pw:p.pw??G.pw,free:p.free??null});if(p.aim)G.aim=p.aim;clockFromTip();
 G.log.length=p.log;G.hist.length=p.hist;trail=null;ui.querySelector('#gMsg').textContent=`한 샷 되돌림${G.undo.length?` · ${G.undo.length}번 더 가능`:''}`;refresh();render();save()}
// 실패 원인 보기(modes/why.js): 바로 앞 샷이 실패였으면 치기 전 장면과 그때 값. 되돌리기 기록에서 읽으므로 앱을 다시 열어도 볼 수 있다
const aimSig=()=>JSON.stringify([G.aim,G.free,G.sd,G.vn,G.pw]);
function miss(){if(!G||anim||G.done)return null;const p=stk()[G.undo.length-1],l=G.log[G.log.length-1];if(!p||!p.aim||!l||l.ok||G.log.length!==p.log+1)return null;
 const cue=l.who||'w';return{key:p,balls:p.balls,cue,ang:p.free!=null?p.free:aimAngle(p,cue),sd:p.sd,vn:p.vn,pw:p.pw,A:p.A||st.A}}
// 치기 전으로 되돌리고 고친 값을 넣는다. n: 두께(음수 = 적구 왼쪽, 16분의 n만큼 비낌), 빈쿠션이면 ang
function retry(v){if(!miss())return;undo();if(v.ob){G.aim={ob:v.ob,th:16-Math.abs(v.n),dir:v.n<0?-1:1,fine:0};G.free=null}else G.free=v.ang;
 G.sd=v.sd;G.vn=v.vn;G.pw=v.pw;G.shot=undefined;clockFromTip();ui.querySelector('#gMsg').innerHTML='고친 값을 넣었습니다. <b>치기</b>를 누르세요';refresh();render();save()}
function hint(b,q){if(anim)return;st.balls=JSON.parse(JSON.stringify(b||G.balls));setCue(q||CUE());setMode('free');clearSol();solve()}

// ===== 당구대 그리기 =====
function draw(){
 drawBase(true);if(!G||!G.balls)return; /* 마운트 전 첫 그리기 */
const k=geo.k,bs=anim?Object.fromEntries(anim.ids.map((id,i)=>[id,{x:anim.f[i][0],y:anim.f[i][1]}])):G.balls;
 if(trail){[['y','rgba(246,194,27,.8)'],['r','rgba(216,38,29,.85)'],['w','rgba(255,255,255,.9)']].forEach(([id,c])=>{const p=trail[id];if(p.length<2)return;
  ctx.strokeStyle=c;ctx.lineWidth=id===trail.cue?2:1.6;ctx.lineJoin='round';ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y)));ctx.stroke()})}
 if(!anim&&!G.done&&!trail){
  const a=curAng(),c=G.balls[CUE()],gh=ghost(a);
  if(G.preview){const f=fast(c,a,pwV(G.pw),G.sd,vt(),OBS().map(id=>({id,...G.balls[id]})),st.A,true,true);
   if(f&&f.path){ctx.strokeStyle='rgba(95,216,238,.75)';ctx.lineWidth=1.4;ctx.setLineDash([6,4]);ctx.beginPath();f.path.forEach(([x,y],i)=>i?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y)));ctx.stroke();ctx.setLineDash([])}}
  const dx=Math.cos(a),dy=Math.sin(a);let L=gh?gh.u:1e9;
  if(!gh){if(dx>1e-9)L=Math.min(L,(W-R-c.x)/dx);if(dx<-1e-9)L=Math.min(L,(R-c.x)/dx);if(dy>1e-9)L=Math.min(L,(H-R-c.y)/dy);if(dy<-1e-9)L=Math.min(L,(R-c.y)/dy)}
  ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(X(c.x),Y(c.y));ctx.lineTo(X(c.x+dx*L),Y(c.y+dy*L));ctx.stroke();
  if(gh){ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(X(gh.x),Y(gh.y),R*k,0,7);ctx.stroke();ctx.setLineDash([])}
 }
 ['y','r','w'].forEach(id=>{const b=bs[id];if(id===(anim&&trail?trail.cue:CUE())){ctx.strokeStyle='rgba(255,106,92,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(X(b.x),Y(b.y),R*k+4,0,7);ctx.stroke()}drawBall(ctx,X(b.x),Y(b.y),R*k,COL[id])});
}
// 당구대 누르기 → 그 방향으로 직접 겨냥 (끌면 따라감)
function down(p){if(anim||G.done)return false;const c=G.balls[CUE()];
 if(popOn&&!PM()){closePop();return false} // 예전 방식: 팝업 밖 당구대를 누르면 닫기
 if(PM()||G.popTap!==false){const hitR=Math.max(R*2.2,22/geo.k); // 손가락 크기만큼 넉넉히
  const k=OBS().find(k=>Math.hypot(p.x-G.balls[k].x,p.y-G.balls[k].y)<hitR);if(k){openPop(k);return false}
  if(Math.hypot(p.x-c.x,p.y-c.y)<hitR){openPop(null);return false}}
  if(Math.hypot(p.x-c.x,p.y-c.y)<R*2)return false;
 if(PM()&&popOn&&popPinch)return false; // v1.23: 조작판이 당구대 밖에 있으니 빈 곳을 누르면 바로 겨냥 // 빈 곳을 누르면 겨냥은 그대로 두고 조작판만 접음(v1.15 사용자 요청). 접힌 뒤에 누르면 직접 겨냥
 G.free=Math.atan2(p.y-c.y,p.x-c.x);trail=null;refresh();render();return true}
function move(p){if(G.free==null)return;const c=G.balls[CUE()];G.free=Math.atan2(p.y-c.y,p.x-c.x);refresh();render()}
function up(){save()}
// 새 화면(ui2.js)이 쓰는 조작: 규칙과 값은 모두 여기 것을 그대로 쓴다
function paintTh(c){const g=c.getContext('2d'),d=window.devicePixelRatio||1,W2=c.width,H2=c.height,r=Math.min(H2*0.42,W2/4.2),cx=W2/2,cy=H2/2;g.clearRect(0,0,W2,H2);
 const gh=G.free!=null?ghost(G.free):null,ob=gh?gh.k:G.aim.ob;if(G.free!=null&&!gh){drawBall(g,cx,cy,r,'#888888',{alpha:.35,shadow:false});return}
 const off=(gh?gh.cut:curCut())*r;drawBall(g,cx-off,cy,r,COL[ob],{shadow:false});drawBall(g,cx+off,cy,r,COL[CUE()],{alpha:.6,shadow:false});
 g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=1.5*d;g.setLineDash([4*d,3*d]);g.beginPath();g.arc(cx+off,cy,r,0,7);g.stroke();g.setLineDash([])}
const u={miss,retry,hint,seen(){missSig='';refresh();if(window.U2)U2.up()},shoot,undo,openSheet,fine,tipStep,tipAt,paintTh,paintTp:c=>drawTipBall(c,COL[CUE()],G.sd,G.vn),
 thAt:e=>{const S=e.currentTarget.offsetWidth,r=Math.min(e.currentTarget.offsetHeight*0.42,S/4.2);setCut((e.offsetX-S/2)/r);save()},th16(d){th16(d);render()},
 setPw(v){G.pw=v;refresh();render();save()},setShot(k){applyShot(k);trail=null;refresh();render();save()},shots:()=>{const n=SHOT();return Object.entries(SHOTS).map(([k,s])=>[k,s.nm,s===n])},
 info(){if(!ui||!G||!G.balls)return null;const sh=SHOT(),gh=G.free!=null?ghost(G.free):null,L=G.free!=null?(gh?thFromCut(gh.cut):'빈쿠션'):thTxt();
  return{score:ui.querySelector('#gSc').innerHTML,msg:ui.querySelector('#gMsg').innerHTML,miss:!!missSig&&missSig===aimSig()&&!!miss(),shot:sh.nm,special:sh!==SHOTS.n,undo:stk().length&&!anim,th:L.replace(/ [+-][\d.]+°$/,''),thL:L,tip:tipTxt(),pw:G.pw,done:G.done,busy:!!anim}}};
// 치는 시선(modes/view.js)이 쓰는 지금 장면: 공, 수구, 겨냥 각, 겨냥선 길이, 가상 공, 예상 경로
function scene(){if(!G||!G.balls||anim||G.done)return null;const a=curAng(),c=G.balls[CUE()],gh=ghost(a),dx=Math.cos(a),dy=Math.sin(a),L=gh?gh.u:Math.min(...[[dx,c.x,W],[dy,c.y,H]].map(([d,p,m])=>d>1e-9?(m-R-p)/d:d<-1e-9?(R-p)/d:1e9));
 const f=G.preview&&!trail&&fast(c,a,pwV(G.pw),G.sd,vt(),OBS().map(id=>({id,...G.balls[id]})),st.A,true,true);return{balls:G.balls,cue:CUE(),a,gh,L,path:f&&f.path||null,dash:true,trail}}
window.GAME={ver:APP_VER,scene,aimTo(a){if(anim||G.done)return;G.free=a;trail=null;refresh();render()},pickBall(k){if(!anim&&!G.done)openPop(k===CUE()?null:k)},clearTrail(){if(!anim)trail=null},u,k:{pwV,thName},snd:(k,v)=>snd(k,v),bgm:()=>bgmOn(),mount,unmount,draw,down,move,up,stop,refresh,place,layout,shiftBand,get busy(){return!!anim}};
})();
