// 파이브 앤 하프 규칙 (근거 문서와 1:1). 숫자를 바꾸면 /mnt/project-files/five-and-half/check.js 로 정답 예제를 다시 확인할 것.
// 위치 단위: 포인트 칸 수. 왼쪽 아래 출발 → 1쿠션 위 장쿠션 → 2쿠션 오른쪽 단쿠션 → 3쿠션 아래 장쿠션 → 4쿠션 왼쪽 단쿠션
const FHR=(()=>{
 const half=(v,k,base)=>v<=k?v*10:base+(v-k)*20; // k칸까지는 한 칸에 10, 그 뒤 반 칸에 10
 return{
  startLong:p=>50-5*p,                       // 왼쪽 아래 코너에서 장쿠션 p칸, 프레임
  startShort:p=>p<=2?50+10*p:70+(p-2)*20,    // 왼쪽 아래 코너에서 단쿠션 p칸, 프레임
  first:p=>half(p,5,50),                     // 오른쪽 위 코너에서 p칸, 프레임
  third:p=>half(p,4,40),                     // 오른쪽 아래 코너에서 p칸, 쿠션 날
  // 3쿠션: 계산값(출발 − 1쿠션)과 실제로 떨어지는 날의 차이. 출발과 상관없이 같다 (쫑프로 통합본 3편)
  LAND:[[10,14],[20,23],[30,32],[35,35],[40,38],[45,40],[50,45]],
  seg:(k,v)=>{const L=FHR.LAND,i=L.findIndex(p=>p[k]>=v),j=i<0?L.length-1:Math.max(1,i);return[L[j-1],L[j]]},
  land:c=>{const[a,b]=FHR.seg(0,c);return a[1]+(c-a[0])*(b[1]-a[1])/(b[0]-a[0])},
  calc:n=>{const[a,b]=FHR.seg(1,n);return Math.round(a[0]+(n-a[1])*(b[0]-a[0])/(b[1]-a[1]))}, // 날 n에 떨어뜨릴 계산값
  aim3:(s,n)=>s-FHR.calc(n),                 // 날 n에 떨어뜨리는 1쿠션수
  aim4:(s,line)=>{const c=s-line;return c<=0?c:c+FHR.fix4(s)}, // 4쿠션 라인: 60은 2.5, 70은 5, 80은 7.5, 90은 10. 코너(0)는 보정 없음
  line4:{20:0,30:1,40:4/3,50:2},             // 4쿠션 라인 자리: 왼쪽 위 코너에서 단쿠션으로 내려온 칸 수 (쫑프로 통합본 4편)
  // 출발 s에서 1쿠션 f로 치면 가는 4쿠션 라인과 그 자리(칸, 음수면 위 장쿠션 쪽). aim4를 거꾸로 푼 것이고 표 사이와 바깥은 직선으로 잇는다
  lineOf:(s,f)=>f===0?s:s-f+FHR.fix4(s),
  spot4:L=>{const T=[[20,0],[30,1],[40,4/3],[50,2],[80,3]];let i=T.findIndex(p=>p[0]>=L);i=i<0?T.length-1:Math.max(1,i);const a=T[i-1],b=T[i];return a[1]+(L-a[0])*(b[1]-a[1])/(b[0]-a[0])},
  fix4:s=>(s-50)/4,                          // 4쿠션 보정량
  clock:f=>f<1?1.5:2.5                       // 당점의 시각. 팁 수는 언제나 3팁(사용자 결정). 1쿠션이 0(코너)일 때만 2시 반에서 1시 반으로 올린다(쫑프로 통합본 1:15:58, 영상의 '2팁'은 같은 원 위의 1시 반 자리)
 }})();
if(typeof module!=='undefined')module.exports=FHR;
