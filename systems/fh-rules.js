// 파이브 앤 하프 규칙 (근거 문서와 1:1). 숫자를 바꾸면 /mnt/project-files/five-and-half/check.js 로 정답 예제 47개를 다시 확인할 것.
// 위치 단위: 포인트 칸 수. 왼쪽 아래 출발 → 1쿠션 위 장쿠션 → 2쿠션 오른쪽 단쿠션 → 3쿠션 아래 장쿠션 → 4쿠션 왼쪽 단쿠션
const FHR=(()=>{
 const half=(v,k,base)=>v<=k?v*10:base+(v-k)*20; // k칸까지는 한 칸에 10, 그 뒤 반 칸에 10
 return{
  startLong:p=>50-5*p,                       // 왼쪽 아래 코너에서 장쿠션 p칸, 프레임
  startShort:p=>p<=2?50+10*p:70+(p-2)*20,    // 왼쪽 아래 코너에서 단쿠션 p칸, 프레임
  first:p=>half(p,5,50),                     // 오른쪽 위 코너에서 p칸, 프레임
  third:p=>half(p,4,40),                     // 오른쪽 아래 코너에서 p칸, 쿠션 날
  aim3:(s,t)=>s-t,                           // 3쿠션 목표: 숫자 보정 없음
  aim4:(s,line)=>{const c=s-line;return c<=0?c:c+FHR.fix4(s)}, // 4쿠션 라인: 60은 2.5, 70은 5, 80은 7.5, 90은 10. 코너(0)는 보정 없음
  line4:{20:0,30:1,40:5/3,50:2},             // 4쿠션 라인 자리: 왼쪽 위 코너에서 단쿠션으로 내려온 칸 수 (INPROD 3편)
  fix4:s=>(s-50)/4,                          // 4쿠션 보정량
  tip:(s,t)=>s>=70?(t<=20?'1:30':'3:00'):t<=30?'1:30':t<40?'2:30':'3:00',
  tip4:()=>'2:30'
 }})();
if(typeof module!=='undefined')module.exports=FHR;
