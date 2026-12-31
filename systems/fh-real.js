// ===== 파이브 앤 하프 배우기 · 5단계: 실전 배치 =====
// 적구가 있는 배치를 읽기(어느 날에 떨어뜨릴까) → 계산값 → 선(1쿠션) 순서로 풀고, 고른 값 그대로 물리 엔진으로 친다. 당점은 언제나 2시 반 3팁(코너만 1시 반). 4쿠션 라인 문제는 계산값 대신 출발 보정을 선에 넣는다.
// 배치는 시스템대로 치면 득점하는 것만 미리 골라 두었다(만들기·검사: /mnt/project-files/five-and-half/makereal.js).
(()=>{
const ID='fh-real',N=10,PASS=7,TOL=1.5;
const{G,say,inv,el,PRI,aimPt,read,TIP,firstNum,startNum,onFirst,onStart,aimFrom,grab}=FHU;
// 종류: v = 세기(SPEEDS 번호), sp = 세기(mm/s, 4쿠션에서 엔진의 길이 자료의 라인에 가장 가까운 값), four = 4쿠션 라인 문제, ob = 빨간 공을 먼저 맞히는 문제(−1 뒤돌리기, 1 옆돌리기)
const KIND=[{t:'빈쿠션',v:2},{t:'빈쿠션 4쿠션',sp:3800,four:true},{t:'옆돌리기',v:3,ob:1},{t:'뒤돌리기',v:1,ob:-1}];
// [종류, 수구x,y, 빨간 공x,y, 노란 공x,y, 정답(떨어뜨릴 날 또는 4쿠션 라인), 보기]
const SET=[
[0,662,1237,2298,1217,2268,1303,10,[5,10,25,30]],
[0,1017,1314,2381,1361,2405,1251,10,[10,15,20,25]],
[0,1265,1153,2213,1356,2227,1265,15,[5,10,15,30]],
[0,815,1148,1945,1251,1801,1271,20,[10,20,25,40]],
[0,744,1351,1790,1228,1745,1017,20,[15,20,25,30]],
[0,1069,1327,1662,1022,1706,1158,20,[5,15,20,25]],
[0,673,1117,1595,1141,1403,1174,25,[5,15,25,35]],
[0,717,1320,1862,1292,1720,1387,25,[5,25,35,40]],
[0,1192,1240,1920,1260,1880,1361,25,[5,25,35,45]],
[0,477,1278,1729,1154,1757,1308,25,[10,15,20,25]],
[0,1130,1338,1731,1272,1731,1366,30,[15,20,30,40]],
[0,272,1199,1285,1211,1350,1144,30,[10,25,30,40]],
[0,259,971,1481,1200,1381,1233,30,[10,15,30,40]],
[0,988,541,1693,1254,1661,1357,30,[15,20,30,40]],
[0,1205,1223,1581,1295,1556,1164,30,[30,35,40,45]],
[0,457,710,1190,1137,964,1168,35,[25,35,40,45]],
[0,305,1127,1257,1095,1244,1238,35,[15,20,30,35]],
[0,192,1079,1412,1344,1502,1318,35,[20,25,35,40]],
[0,1036,727,1177,1205,1203,1061,35,[15,20,35,45]],
[0,803,949,1421,1341,1478,1265,35,[15,20,25,35]],
[1,796,1326,104,392,146,504,30,[20,30,40,50]],
[1,1414,822,392,573,254,598,30,[20,30,40,50]],
[1,1006,965,256,588,243,490,30,[20,30,40,50]],
[1,335,1252,374,626,462,599,30,[20,30,40,50]],
[1,122,634,385,583,330,679,30,[20,30,40,50]],
[1,1089,1233,48,438,126,343,30,[20,30,40,50]],
[1,770,1029,315,662,123,733,40,[20,30,40,50]],
[1,353,1305,74,619,81,501,40,[20,30,40,50]],
[1,1665,444,241,698,208,609,40,[20,30,40,50]],
[1,601,1241,304,621,331,730,40,[20,30,40,50]],
[1,745,1131,283,603,228,678,40,[20,30,40,50]],
[1,493,650,176,822,232,744,50,[20,30,40,50]],
[1,909,411,214,786,125,858,50,[20,30,40,50]],
[1,1328,515,309,889,254,743,50,[20,30,40,50]],
[1,1748,303,216,758,193,847,50,[20,30,40,50]],
[1,72,1011,170,717,198,814,50,[20,30,40,50]],
[1,652,810,383,919,310,747,50,[20,30,40,50]],
[2,363,727,447,358,2263,1329,15,[5,10,15,35]],
[2,409,877,560,295,2255,1303,15,[15,20,25,35]],
[2,938,1345,1055,698,1682,1103,20,[5,20,30,35]],
[2,1310,818,1341,459,1875,1210,20,[15,20,25,30]],
[2,310,1261,1437,918,1543,1151,25,[5,10,25,35]],
[2,1647,1319,1687,724,1847,1324,25,[5,10,25,30]],
[2,799,1290,1041,625,1435,1126,30,[15,30,35,45]],
[2,161,1076,349,666,1643,1261,30,[15,30,40,45]],
[2,438,1315,732,665,1547,1254,30,[10,30,35,40]],
[2,1716,1217,1878,558,1330,1101,30,[10,25,30,40]],
[2,335,1135,904,305,1431,1259,35,[25,30,35,45]],
[2,648,1159,1128,400,1143,1131,35,[15,25,30,35]],
[2,280,1098,657,533,1446,1299,35,[30,35,40,45]],
[2,829,1277,1264,499,1199,1192,35,[20,25,35,45]],
[2,411,1290,1165,373,982,1196,40,[20,25,30,40]],
[2,851,1246,1591,262,1195,1275,40,[20,25,35,40]],
[2,746,935,1254,262,1048,1206,40,[20,25,35,40]],
[3,473,1330,1506,842,1494,1115,25,[25,35,40,45]],
[3,409,1202,1386,886,1365,1093,30,[15,20,25,30]],
[3,647,971,1650,632,1495,1212,30,[10,30,35,45]],
[3,827,937,1816,579,1475,1195,30,[10,15,20,30]],
[3,375,1140,1409,792,1351,1134,30,[30,35,40,45]],
[3,329,1342,1501,891,1361,1134,30,[10,25,30,45]],
[3,152,984,1178,770,1412,1263,35,[25,35,40,45]],
[3,1066,494,1734,421,1227,1195,35,[25,30,35,45]],
[3,146,1209,662,1178,1433,1320,35,[15,20,35,40]],
[3,848,972,1570,818,1412,1264,35,[15,20,35,40]],
[3,1034,1019,1337,982,1233,1163,35,[20,25,35,45]],
[0,998,999,1348,1264,1404,1189,35,[15,35,40,45]],
[0,1219,1359,1705,1363,1720,1271,30,[10,20,30,45]],
[0,507,1094,1506,998,1545,1187,25,[5,20,25,35]],
[0,936,465,1429,1254,1350,1299,35,[20,25,35,45]],
[0,749,619,1004,1179,1116,1113,35,[15,25,30,35]],
[0,1145,1191,1726,1376,1743,1281,30,[10,20,30,40]],
[0,733,619,1412,1251,1330,1291,35,[15,25,35,45]],
[0,366,1206,1601,1318,1552,1192,30,[20,25,30,45]],
[0,434,1187,1470,1224,1574,1213,30,[25,30,40,45]],
[0,864,1157,1689,1277,1803,1258,25,[10,15,20,25]],
[0,409,532,2191,1278,2106,1315,15,[15,20,30,35]],
[0,1021,1014,1730,1190,1746,1302,25,[5,10,15,25]],
[0,649,528,1856,1363,1840,1273,25,[10,25,30,35]],
[0,765,1294,2076,1323,2185,1275,15,[15,25,30,35]],
[0,845,1202,2022,1294,1908,1329,20,[15,20,30,40]],
[0,126,717,1891,1053,1857,1177,15,[5,15,20,30]],
[0,1045,1146,1974,1210,2001,1357,20,[20,30,35,40]],
[0,1209,1205,2417,1250,2409,1356,10,[5,10,15,20]],
[1,1214,516,340,893,277,747,50,[20,30,40,50]],
[1,908,434,54,702,73,794,50,[20,30,40,50]],
[1,424,670,191,696,81,631,50,[20,30,40,50]],
[1,823,440,464,901,369,912,50,[20,30,40,50]],
[1,363,529,68,704,45,797,50,[20,30,40,50]],
[1,1238,284,198,532,290,567,50,[20,30,40,50]],
[1,665,1171,353,614,324,474,30,[20,30,40,50]],
[1,499,1278,170,541,145,637,40,[20,30,40,50]],
[1,366,1290,250,699,345,694,40,[20,30,40,50]],
[1,462,1305,257,696,399,690,40,[20,30,40,50]],
[1,704,1053,52,491,172,529,40,[20,30,40,50]],
[1,804,975,135,443,193,682,40,[20,30,40,50]],
[1,628,988,248,507,158,543,30,[20,30,40,50]],
[1,692,1202,104,481,97,363,30,[20,30,40,50]],
[2,128,1338,510,694,1286,1218,35,[15,30,35,45]],
[2,891,1297,1248,470,1713,1297,30,[10,15,25,30]],
[2,1548,614,1684,286,1297,1331,40,[20,25,30,40]],
[2,714,882,1040,344,1302,1327,40,[20,25,30,40]],
[2,377,1009,729,485,1100,1239,40,[20,25,35,40]],
[2,213,1344,672,623,1170,1141,35,[15,25,30,35]],
[2,513,1271,1158,280,1299,1179,35,[25,30,35,40]],
[2,1160,1335,1150,983,2163,1266,15,[15,20,25,35]],
[2,1196,724,1404,262,1283,1184,35,[25,35,40,45]],
[2,359,1124,486,510,2018,1204,15,[5,15,20,25]],
[2,545,1356,938,551,1451,1223,30,[15,25,30,35]],
[2,272,959,375,483,2006,1176,15,[5,10,15,35]],
[2,329,851,441,496,1572,1132,25,[10,20,25,45]],
[2,1536,947,1583,619,1348,1109,30,[10,15,30,45]],
[2,1534,930,1527,559,1744,1127,20,[5,10,15,20]],
[2,1487,1308,1737,415,1728,1299,30,[15,20,25,30]],
[3,856,802,1488,726,1482,1305,35,[20,25,35,40]],
[3,320,1080,1262,787,1477,1180,30,[20,30,35,45]],
[3,553,1011,1229,863,1300,1192,35,[25,30,35,40]],
[3,664,1038,1502,791,1302,1095,30,[10,15,30,45]],
[3,724,955,1405,795,1194,1139,35,[20,25,30,35]],
[3,669,889,1667,737,1471,1313,35,[25,30,35,45]],
[3,483,1322,1073,1144,1338,1091,30,[20,25,30,45]],
[3,273,1172,1374,844,1580,1277,30,[10,20,30,45]],
[3,920,1212,1322,1059,1559,1120,25,[15,20,25,45]],
[3,672,1226,1754,689,1637,1179,25,[15,25,30,45]],
[3,1076,1269,1606,1009,1750,1250,25,[15,25,30,40]],
[3,244,1260,1274,845,1542,1124,25,[10,15,25,40]],
];
// 심화 배치: 표 사이의 날에도 떨어뜨리고, 맞는 폭이 좁다(정답 1쿠션 ±0.75 안에서는 득점, 3.5 넘게 벗어나면 빗나감). 읽기와 계산값을 묻지 않고 바로 선을 맞춘다
const SET2=[
[0,229,1316,1379,975,1524,1330,33],
[0,488,303,1764,1044,1798,1171,18],
[0,1771,771,1676,995,1732,1196,22],
[0,602,835,1188,1174,1114,940,34],
[0,1485,807,1631,1167,1659,1263,27],
[0,186,609,1486,1301,1528,1215,31],
[0,295,675,2015,1323,2196,1248,13],
[0,368,752,1418,1193,1266,1251,31],
[0,1364,1110,1751,1104,1770,1236,22],
[0,875,395,1189,1099,1210,1280,38],
[0,760,671,1467,1232,1611,1377,33],
[0,1016,418,1121,1192,1314,1143,32],
[0,523,687,1112,1175,893,1214,38],
[0,1720,773,1957,1373,1946,1167,22],
[0,1095,555,1144,1304,1313,1254,37],
[0,111,1035,1646,1261,1540,1381,28],
[0,571,1239,1167,1227,1145,1089,38],
[0,812,1025,2273,1354,2267,1231,13],
[1,741,1111,150,445,219,704,40],
[1,1084,910,130,531,229,481,30],
[1,1321,677,106,514,161,679,40],
[1,811,1212,124,425,214,438,30],
[1,776,977,402,660,364,557,30],
[1,1539,727,220,477,93,504,30],
[1,647,983,253,538,294,624,30],
[1,1369,846,319,536,193,562,30],
[1,918,292,241,613,137,609,50],
[1,862,677,273,795,288,890,50],
[1,1319,359,302,894,263,808,50],
[1,1283,460,125,600,114,781,50],
[1,1029,899,84,516,72,619,40],
[1,943,592,223,582,138,542,50],
[2,1070,1069,1461,344,1412,1338,38],
[2,366,836,597,280,1883,1333,26],
[2,628,871,826,322,1970,1338,23],
[2,1633,799,1577,338,2133,1152,13],
[2,1443,631,1599,261,1437,1324,38],
[2,1813,1233,1838,749,1403,1132,28],
[2,1347,1296,1529,382,1792,1168,22],
[2,873,1247,1089,451,2072,1291,18],
[2,319,1319,795,567,1556,1329,33],
[2,1261,1205,1306,252,2085,1102,12],
[2,1917,753,1896,408,1885,1248,23],
[2,157,1347,902,355,1198,1180,36],
[2,1311,1161,1396,735,1516,1294,33],
[2,708,1314,636,844,2223,1364,13],
[2,769,1307,950,740,1383,1152,31],
[2,1138,1311,1545,509,1537,1293,34],
[3,1327,563,1721,550,1189,1167,37],
[3,188,1041,855,1002,1263,1272,38],
[3,721,998,1450,820,1352,1126,32],
[3,691,658,1320,692,1376,1313,38],
[3,211,880,1434,664,1117,1115,37],
[3,409,762,1512,579,1128,1106,36],
[3,949,810,1626,668,1482,1292,34],
[3,722,1029,1312,938,1306,1152,34],
[3,633,505,1512,420,1263,1301,38],
[3,1040,623,1789,410,1570,1286,31],
[3,765,977,1835,698,1427,1176,32],
[3,175,972,1182,739,1364,1155,31],
[3,110,1170,1371,863,1165,1106,36],
[3,844,745,1397,657,1288,1135,32],
[3,373,846,1392,721,1223,1180,37],
[3,754,765,1508,674,1236,1146,34],
];
const speed=q=>q.K.sp||SPEEDS[q.K.v];
const pick=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},r1=n=>Math.round(n),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const unpack=(a,i)=>({i,k:a[0],K:KIND[a[0]],w:{x:a[1],y:a[2]},r:{x:a[3],y:a[4]},y:{x:a[5],y:a[6]},T:a[7],o:a[8]});
const need=(q,s,c)=>q.K.four?FHR.aim4(s,c):s-c; // 출발 s에서 계산값(4쿠션은 라인) c로 치는 1쿠션수
// 선이 지나는 점 b에서 계산값 c로 가는 1쿠션수
function solve(q,b,c){let lo=q.K.four?5:0,hi=85;const v=f=>{const r=read(b,f);return r?need(q,r.s,c)-f:NaN};if(!(v(lo)>=0&&v(hi)<=0))return null;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(v(m)>0)lo=m;else hi=m}return(lo+hi)/2}
// 빨간 공을 맞은 뒤의 길: want(맞는 순간의 수구 자리) = 가야 할 1쿠션수. 두께(3/4보다 얇게)를 훑어 그 선으로 나가는 겨냥각을 찾는다
function viaBall(q,want){const[sd,vn]=TIP(),o=q.r,p=q.w,a=Math.atan2(o.y-p.y,o.x-p.x),d=Math.hypot(o.x-p.x,o.y-p.y);
 const at=c=>{const ang=a+Math.asin(c*2*R/d),r=fast(p,ang,speed(q),sd,3-vn,[o],130,true,true);if(!r||r.first!==0||r.info.cushBefore||r.rails[0]!==0)return null;
  const g={x:r.info.ghost[0],y:r.info.ghost[1]};if((g.y-o.y)*q.K.ob<=0)return null;const f=want(g);if(f==null)return null;let hit=null,on=false;
  for(const[x,y]of r.path){if(!on){on=Math.hypot(x-g.x,y-g.y)<1;continue}if(y<R+1.5){hit=x;break}}if(hit==null)return null;
  const m=aimPt(f);return{e:hit-(g.x+(m.x-g.x)*(g.y-R)/(g.y-m.y)),ang,g,f}};
 let pr=null;for(let c=-.9;c<=.901;c+=.02){const z=Math.abs(c)<.2?null:at(c);if(z&&pr&&pr.e*z.e<=0&&Math.abs(pr.e-z.e)<250){let A=pr,ca=c-.02,cb=c,best=null;for(let i=0;i<8;i++){const m=(ca+cb)/2,M=at(m);if(!M)break;best=M;if(A.e*M.e<=0)cb=m;else{ca=m;A=M}}if(best&&Math.abs(best.e)<12)return best}pr=z}return null}
// 1쿠션 f로 가는 겨냥: ang = 큐 방향, g = 선이 지나는 점(빈쿠션은 수구, 적구 먼저면 맞는 순간의 수구 자리)
function line1(q,f){if(q.K.ob)return viaBall(q,()=>f);const a=aimPt(f);return{ang:Math.atan2(a.y-q.w.y,a.x-q.w.x),g:q.w,f}}
// 계산값(4쿠션은 라인) c로 치는 시스템의 선
function planC(q,c){const want=b=>solve(q,b,c);if(q.K.ob){const z=viaBall(q,want);return z&&{f:z.f,s:read(z.g,z.f).s,g:z.g,ang:z.ang}}
 const f=want(q.w);return f==null?null:{f,s:read(q.w,f).s,g:q.w,ang:line1(q,f).ang}}
const toC=(q,T)=>q.K.four?T:FHR.calc(T),plan=(q,T)=>planC(q,toC(q,T)); // T(떨어뜨릴 날)로 보내는 시스템 정답
const hitAll=(q,ang,f)=>{const[sd,vn]=TIP(FHR.clock(f));return full({w:q.w,r:q.r,y:q.y},'w',ang,speed(q),sd,3-vn,130)};
const score=r=>r.ok&&r.second;
// 화면에 적는 숫자: 출발은 1, 보정은 0.5 단위로 반올림해 식이 딱 맞게
const show=(q,s,C)=>{const S=r1(s),c=q.K.four?r1(FHR.fix4(S)*2)/2:0;return{S,c,F:S-C+c}};
const eq=(q,s,C)=>{const{S,c,F}=show(q,s,C);return`출발 ${S} − ${q.K.four?'라인':'계산값'} ${C}${c?` ${c<0?'−':'+'} 보정 ${Math.abs(c)}`:''} = 1쿠션 ${F}`};
const spotName=(q,T)=>q.K.four?`4쿠션 ${T} 라인`:`날 ${T}`;
const opts=T=>{const c=FHR.calc(T),o=[c];for(const v of[T,2*T-c,c-5,c+5,c+9])if(o.length<4&&v>=0&&!o.includes(v))o.push(v);return o.sort((a,b)=>a-b)}; // 계산값 보기
// 아직 안 푼 배치를 먼저 내고, 전에 틀린 배치는 두 개까지만 섞는다. 심화 배치의 번호는 1000부터.
// 빈쿠션 4, 4쿠션 2, 옆돌리기 2, 뒤돌리기 2, 떨어뜨릴 자리는 되도록 서로 다르게. 전에 틀린 배치를 먼저 넣는다
const ADVI=1000,at=i=>i<ADVI?SET[i]:SET2[i-ADVI];
function deal(d,adv){const out=[],P=adv?SET2.map((a,i)=>i+ADVI):SET.map((a,i)=>i);d.seen=d.seen||[];let again=2;
 [4,2,2,2].forEach((n,k)=>{const l=shuf(P.filter(i=>at(i)[0]===k)),used=new Set(),put=i=>{out.push(i);used.add(at(i)[7]);l.splice(l.indexOf(i),1)};
  const old=again?l.find(i=>d.miss.includes(i)):undefined;if(old!==undefined){again--;put(old);n--}
  if(l.filter(i=>!d.seen.includes(i)).length<n)d.seen=d.seen.filter(i=>!l.includes(i)); // 이 종류를 다 풀었으면 처음부터
  while(n--){const c=i=>(d.seen.includes(i)?2:0)+(used.has(at(i)[7])?1:0);put(l.reduce((a,b)=>c(b)<c(a)?b:a))}});
 return out.map(i=>{const q=unpack(at(i),i);q.A=plan(q,q.T);return q})}
const NOLINE='고른 값으로 가는 선이 없는 배치입니다. 알맞은 선을 골라 치세요.';
const PART=[['read','읽기'],['calc','계산값'],['line','선']],BACK={read:['fh-learn','1단계 숫자 자리'],calc:['fh-tip','3단계 떨어지는 날'],line:['fh-line','2단계 선 찾기']},parts=q=>PART.filter(([p])=>p!=='calc'||!q.K.four);
registerSystem({
 id:ID,group:'파이브 앤 하프 배우기',name:'5단계 · 실전 배치',short:'5. 실전 배치',tag:'파이브앤하프 5',
 mount(strip,body,api){this.api=api;const d=api.data(ID);this.d=d;if(d.v!==2){for(const k of Object.keys(d))delete d[k];d.v=2}d.miss=d.miss||[];d.err=d.err||{read:0,calc:0,line:0};this.q=null;this.stop();this.demo(d.k||0);
  strip.innerHTML=FHU.BOX;this.body=body;this.guide();FHU.noTip();
  strip.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset;
   if(a.kind){d.k=+a.kind;this.stop();this.demo(d.k);api.save();this.show()}
   else if(a.t)this.setT(+a.t);else if(a.c)this.setC(+a.c);
   else if(a.go==='fresh'){this.stop();this.demo(d.k||0);this.show()}
   else if(a.go==='demo'){const q=this.ex;this.roll(q,q.A.ang,q.A.f,()=>{this.shown=true;this.show()});this.show()}
   else if(a.go==='quiz'||a.go==='adv'){const adv=a.go==='adv';this.stop();this.q={adv,list:deal(d,adv),i:0,ok:0,end:false,err:{read:0,calc:0,line:0}};this.begin();this.show()}
   else if(a.go==='learn'){this.stop();this.q=null;this.show()}
   else if(a.go==='line')this.shoot();
   else if(a.go==='right'){const q=this.cur(),z=this.q;this.roll(q,q.A.ang,q.A.f,()=>{z.right=true;this.show()});this.show()}
   else if(a.go==='next')this.next();
   else if(a.go&&a.go.startsWith('fh-'))FHU.go(a.go)};
  this.show()},
 stop(){if(this.play)cancelAnimationFrame(this.play.raf);this.play=null;this.trail=null},
 demo(k){const l=SET.map((a,i)=>i).filter(i=>SET[i][0]===k&&(!this.ex||this.ex.i!==i)),i=pick(l);this.ex=unpack(SET[i],i);this.ex.A=plan(this.ex,this.ex.T);this.shown=false},
 cur(){const z=this.q;return z?z.list[z.i]:this.ex},
 begin(){const z=this.q;Object.assign(z,{step:'read',T:null,c:null,f:null,L:null,res:null,right:false,note:''});if(z.adv){z.step='line';z.my=this.cur().A;this.off(z.my.f)}},
 // 선 맞추기를 시작할 자리: 정답에서 떨어진 1쿠션
 off(f){const z=this.q,q=this.cur();z.f=q.A.f;z.L=q.A;for(const v of shuf([14,-14]).concat(shuf([10,-10]),[7,-7,4,-4,0]))if(f+v>=2&&f+v<=80){const L=line1(q,Math.round((f+v)*2)/2);if(L){z.f=L.f;z.L=L;break}}},
 // 세 공이 모두 움직이는 길을 그대로 재생한다
 roll(q,ang,f,done){this.stop();const r=hitAll(q,ang,f),n=r.frames.length,t0=performance.now(),me=this.play={r,i:0};let e=0;
  let end=n-1;{const w=r.frames;for(let i=n-1;i>0;i--)if(Math.hypot(w[i][0][0]-w[i-1][0][0],w[i][0][1]-w[i-1][0][1])>2.5){end=i;break}}
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){this.play=null;this.trail={r,i:end};done(r);return}
  GAME.snd('q',.5);const go=t=>{if(this.play!==me||curSys()!==this)return;me.i=clamp(Math.floor((t-t0)/16.5),0,end);for(;e<r.ev.length&&r.ev[e].f<=me.i;e++)GAME.snd(r.ev[e].k,r.ev[e].v);
   this.api.render();if(me.i<end)me.raf=requestAnimationFrame(go);else{this.play=null;this.trail={r,i:end};done(r)}};me.raf=requestAnimationFrame(go)},
 setT(T){const z=this.q;if(!z||z.step!=='read')return;z.T=T;if(this.cur().K.four)this.setC(T);else{z.step='calc';this.show()}},
 setC(c){const z=this.q,q=this.cur();if(!z||(z.step!=='calc'&&!q.K.four))return;z.c=c;z.step='line';z.my=planC(q,c);z.note=z.my?'':NOLINE;this.off((z.my||q.A).f);this.show()},
 setF(f){const z=this.q,q=this.cur();f=clamp(Math.round(f*2)/2,0,80);const L=line1(q,f);z.note=L?(z.my?'':NOLINE):'빨간 공을 맞고 그 선으로는 나갈 수 없습니다.';if(L){z.f=f;z.L=L}},
 // 출발을 옮기면 그 자리에서 수구(적구 먼저면 맞는 자리)를 지나는 선으로 바꾼다
 setS(s){const z=this.q,q=this.cur(),f=q.K.ob?null:aimFrom(q.w,s),L=q.K.ob?viaBall(q,g=>aimFrom(g,s)):f!=null&&f<=80?line1(q,f):null;if(L&&L.f<=80){z.f=L.f;z.L=L;z.note=z.my?'':NOLINE}else z.note=q.K.ob?'빨간 공을 맞고 그 선으로는 나갈 수 없습니다.':'그 출발에서는 이 수구를 지나 1쿠션으로 갈 수 없습니다.'},
 pull(p){const o=this.hold;if(o.k==='s')this.setS(clamp(startNum(p)+o.off,15,90));else this.setF(firstNum(p)+o.off);this.show()},
 shoot(){const z=this.q;if(!z||z.step!=='line')return;const q=this.cur();z.step='roll';z.note='';
  z.part={read:z.adv||z.T===q.T,calc:z.adv||q.K.four||z.c===FHR.calc(z.T),line:!z.my||Math.abs(z.f-z.my.f)<=TOL} /* 고른 값으로 가는 선이 없으면 선은 따지지 않는다 */;
  this.roll(q,z.L.ang,z.f,r=>{z.res={ok:score(r)};z.step='done';const d=this.d;FHU.solved(d);if(!d.seen.includes(q.i))d.seen.push(q.i);if(z.res.ok){z.ok++;d.miss=d.miss.filter(i=>i!==q.i)}else if(!d.miss.includes(q.i))d.miss.push(q.i);
   if(!z.res.ok)for(const[p]of PART)if(!z.part[p]){z.err[p]++;d.err[p]++} /* 득점했으면 공 크기 안의 차이이므로 틀린 것으로 세지 않는다(v2.32) */ this.api.save();this.show()});this.show()},
 next(){const z=this.q,d=this.d;if(!z||z.step!=='done')return;this.stop();if(z.i+1>=z.list.length){z.end=true;FHU.finish(d,z,PASS);this.api.save()}else{z.i++;this.begin()}this.show()},
 tap(p){const z=this.q;if(!z||z.end||z.step!=='line')return false;const m=read(z.L.g,z.f);if(onStart(p))this.hold=grab('s',m&&m.s,startNum(p));else if(onFirst(p))this.hold=grab('f',z.f,firstNum(p));else return false;this.pull(p);return true},
 drag:{get(){return null},set(p){const s=curSys(),z=s.q;if(!z||z.step!=='line')return;s.pull(p)},done(){curSys().show()}},
 guide(){this.rot=FHU.pose();this.body.innerHTML=`
   <div class="box"><h3>실전에서 푸는 순서</h3><ol>
    <li><b class="c-cyan">읽기</b>: 두 번째로 맞힐 공을 보고, 3쿠션 어느 날(또는 4쿠션 몇 라인)에 떨어뜨릴지 정합니다.</li>
    <li><b class="c-gold">계산값</b>: 그 날에 떨어지는 계산값으로 바꿉니다. 날 20은 17, 35는 그대로, 40은 45입니다. 4쿠션은 라인을 그대로 씁니다.</li>
    <li><b class="c-red">선</b>: 출발에서 1쿠션을 빼 계산값이 나오는 선을 찾습니다. 4쿠션은 출발 보정까지 넣습니다.</li></ol>
    </div>
   ${FHU.tipBox()}
   <div class="box"><h3>적구를 먼저 맞힐 때</h3><ul><li>빨간 공에 맞는 순간의 수구 자리를 새 출발점으로 봅니다. 그 자리와 1쿠션을 잇는 선을 뒤로 늘려 출발수를 읽습니다.</li><li>두께는 고른 선에 맞춰 앱이 정합니다.</li></ul></div>
   <div class="box"><h3>내 기록</h3><div id="fhRec"></div></div>
   <div class="box"><p style="font-size:13px;color:var(--mute);margin:0">시스템대로 치면 물리 엔진에서 득점하는 배치만 골랐습니다(테이블 보통). 세기는 빈쿠션 중간, 옆돌리기는 세게, 뒤돌리기는 조금 약하게 맞춰 두었습니다. 실제 당구대와는 조금 다를 수 있습니다.</p></div>`;FHU.drawTip()},
 show(){const d=this.d,z=this.q,box=el('fhBox');if(!box)return;const q=this.cur();
  this.api.setHead('파이브 앤 하프 <b>5단계</b>','읽고, 계산값으로 바꾸고, 선을 찾아 칩니다.');
  const top=(ask,sub)=>`<div style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;font-size:13px;color:var(--mute)">${FHU.pos(z,N)}<div class="res" style="color:var(--ink)"><b>${ask}</b>${sub||''}</div><span>득점 ${z.ok}</span></div>`;
  const quit='<button class="sbtn" data-go="learn" style="width:100%">그만하기</button>';
  if(!z){const A=q.A,C=toC(q,q.T);
   box.innerHTML=`<div class="seg" role="group" aria-label="배치 종류">${KIND.map((k,i)=>`<button data-kind="${i}" aria-pressed="${q.k===i}" style="padding-left:2px;padding-right:2px">${k.four?'4쿠션':k.t}</button>`).join('')}</div>
    <div class="res" aria-live="polite" style="margin:8px 0;min-height:44px"><b>${eq(q,A.s,C)}</b>${q.K.ob?'빨간 공을 먼저 맞히고 ':''}${q.K.four?`${spotName(q,q.T)}으로 보냅니다.`:`${spotName(q,q.T)}에 떨어뜨립니다.${C===q.T?'':` 그래서 ${C}${FHU.ro(C)} 계산합니다.`}`}</div>
    <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px"><button class="sbtn" data-go="fresh">다른 배치</button><button class="sbtn" data-go="demo">시범 치기</button>${FHU.starts('배치')}</div>`}
  else if(z.end){const w=PART.map(([p,n])=>[z.err[p],p,n]).sort((a,b)=>b[0]-a[0])[0];
   box.innerHTML=`<div class="res" aria-live="polite">${FHU.endText(z,d,5,N,PASS,'배치')}${d.miss.length?' 놓친 배치는 두 개까지 다시 섞여 나옵니다.':''}</div>
    ${z.adv?'':`<div class="stat" style="margin:8px 0">${PART.map(([p,n])=>`<div><b>${z.err[p]}</b><span>${n} 틀림</span></div>`).join('')}</div>`}
    ${!z.adv&&w[0]>=2?`<button class="sbtn" data-go="${z.err.line===w[0]&&z.list.some(x=>x.K.four)&&w[1]==='line'?'fh-line':BACK[w[1]][0]}" style="width:100%;margin-bottom:6px">${BACK[w[1]][1]} 다시 연습하기</button>`:''}
    ${FHU.endBtns(z,'배치 보기',PASS,null,'배치')}`}
  else if(z.step==='read')box.innerHTML=top(q.K.four?'4쿠션 몇 라인으로 보낼까요?':'3쿠션 어느 날에 떨어뜨릴까요?',q.K.ob?`${q.K.t}: 빨간 공을 먼저 맞히고 노란 공으로`:`${q.K.t}: 쿠션을 먼저 ${q.K.four?'네':'세'} 번 맞히고 두 공으로`)+`
    <div style="display:grid;grid-template-columns:repeat(${q.o.length},minmax(0,1fr));gap:6px;margin:8px 0">${q.o.map(v=>`<button class="sbtn" data-t="${v}" style="font-size:18px;font-weight:700;min-height:48px">${v}</button>`).join('')}</div>${quit}`;
  else if(z.step==='calc')box.innerHTML=top(`날 ${z.T}에 떨어지는 계산값은?`,'출발수에서 1쿠션수를 뺀 값입니다')+`
    <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:8px 0">${opts(z.T).map(v=>`<button class="sbtn" data-c="${v}" style="font-size:18px;font-weight:700;min-height:48px">${v}</button>`).join('')}</div>${quit}`;
  else if(z.step==='line'&&z.adv)box.innerHTML=top(`${q.K.t}: 읽고 선 맞추기`,z.note||`${q.K.ob?'빨간 공 먼저, 그다음 노란 공':`쿠션 ${q.K.four?'네':'세'} 번 먼저, 그다음 두 공`}. 세모를 끌어 맞춥니다.`)+`
    <div class="g2" style="margin-top:8px">${quit}<button class="sbtn" data-go="line" ${PRI}>이 선으로 치기</button></div>`;
  else if(z.step==='line'){
   box.innerHTML=top(q.K.four?`4쿠션 ${z.T} 라인으로 가는 선을 맞추세요`:`계산값 ${z.c}이 나오는 선을 맞추세요`,z.note||(q.K.four?'출발에 따른 보정까지 넣습니다.':'출발수에서 1쿠션수를 뺀 값입니다.')+' 출발이나 1쿠션의 세모를 끌어 옮깁니다.')+`
    <div class="g2" style="margin-top:8px">${quit}<button class="sbtn" data-go="line" ${PRI}>이 선으로 치기</button></div>`}
  else if(z.step==='roll')box.innerHTML=top('공이 구르는 중입니다',FHU.tipName(FHR.clock(z.f)))+`<div style="margin-top:8px">${quit}</div>`;
  else{const A=q.A,P=z.part,all=PART.every(([p])=>P[p]),C=toC(q,q.T),said={read:[P.read,spotName(q,q.T)],calc:[P.calc,P.read||z.res.ok?`날 ${q.T}의 계산값은 ${C}`:P.calc?'고른 날로는 맞는 계산값':'고른 날과 맞지 않는 계산값'],line:[P.line,!z.my?'고른 값으로 가는 선이 없는 배치':P.read&&P.calc||z.res.ok?eq(q,A.s,C):P.line?'고른 값으로는 맞는 선':'고른 값과 맞지 않는 선']};
   box.innerHTML=top(`<span class="${z.res.ok?'c-gold':'c-red'}">${z.res.ok?'득점':'빗나감'}</span>`,z.res.ok&&!all?'공의 크기가 있어 이 선으로도 맞습니다. 가장 정확한 값은 아래입니다.':'')+`
    <div style="font-size:14px;line-height:1.5;margin:4px 0">${z.adv?`<div><b>목표 ${spotName(q,q.T)}</b>${q.K.four?'':`, 계산값 ${C}`}</div>`:''}${parts(q).filter(([p])=>!z.adv||p==='line').map(([p,n])=>`<div><b class="${said[p][0]||z.res.ok?'c-gold':'c-red'}">${p==='line'&&!z.my?'–':said[p][0]?'✓':z.res.ok?'≈':'✗'} ${n}</b> ${said[p][1]}</div>`).join('')}</div>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${quit}<button class="sbtn" data-go="right" ${this.play?'disabled':''}>정답대로 치기</button><button class="sbtn" data-go="next" ${PRI}>${z.i+1<N?'다음':'결과 보기'}</button></div>`}
  {const A=q.A,C=toC(q,q.T),v=show(q,A.s,C),four=q.K.four,o=q.r,p=q.w,off=Math.abs(Math.cos(A.ang)*(o.y-p.y)-Math.sin(A.ang)*(o.x-p.x)),th=Math.round(8*(1-off/2/R)*2)/2;FHU.calc(this.body,z&&z.end?false:z&&z.step!=='done'?null:{read:[`출발 ${v.S}, ${spotName(q,q.T)}`,`${q.K.ob?'빨간 공에 맞는 순간의 수구 자리와 1쿠션을 잇는 선을 뒤로 늘여 읽습니다. ':''}${FHU.atStart(v.S)}`],calc:[FHU.eq(`1쿠션 ${v.F}`,`출발 ${v.S}`,`− ${four?'라인':'계산값'} ${C}`,v.c&&`${v.c<0?'−':'+'} 보정 ${Math.abs(v.c)}`),four?`1쿠션 = 출발 − 라인${v.c?` + 보정, 보정은 (출발 − 50) ÷ 4 = ${v.c<0?'−':''}${Math.abs(v.c)}`:''}입니다.`:`${C===q.T?`날 ${FHU.jo(q.T)} 계산값도 ${C}입니다.`:`날 ${q.T}에 떨어지는 계산값은 ${C}입니다.`} 1쿠션 = 출발 − 계산값입니다.`],
   thick:q.K.ob?[`약 ${FHU.num2(th)}/8`,'수구가 빨간 공을 맞고 아래의 1쿠션을 향해 나가는 두께입니다. 앱이 굴려서 찾았습니다.']:FHU.NOTHICK,tip:FHU.tip5(A.f),first:FHU.atFirst(v.F),land:[spotName(q,q.T),four?`${say('왼쪽 단쿠션')}에서 봅니다.`:'쿠션 날에서 봅니다.']})}
  FHU.nav(ID);el('fhRec').innerHTML=FHU.rec(d,N,PASS,'배치')+(d.tries?`<p style="margin:6px 0 0">지금까지 틀린 것: ${PART.map(([p,n])=>`${n} ${d.err[p]}`).join(', ')}</p>`:'');
  this.api.render()},
 dir(){const z=this.q;if(!this.ex||z&&z.end||z&&z.step==='calc')return null;const q=this.cur(),on=z&&z.step==='line',L=on?z.L:q.A;return q.K.ob?[q.w,L.g]:[L.g,aimPt(on?z.f:q.A.f)]},
 draw(g,h){if(!this.d||!this.ex)return;if(this.rot!==FHU.pose()){this.rot=FHU.pose();setTimeout(()=>{if(curSys()===this&&el('fhBox')){this.guide();this.show()}})}
  const{X,Y,k}=h,z=this.q;if(z&&z.end)return;const q=this.cur(),A=q.A,{grip,pill,nose,line,startBand,startTag,late,tipBall}=FHU.paint(g,h),pl=this.play;
  const goal=(T,bg,fg)=>{const c=q.K.four?G.l:G.t,t=q.K.four?{g:'l',p:FHR.line4[T],out:true}:{g:'t',p:inv.third(T),out:true},a=c.at(t.p);g.strokeStyle=c.col;g.lineWidth=3;g.beginPath();g.arc(X(a.x),Y(a.y),9,0,7);g.stroke();nose(t);pill(t,String(T),bg||c.col,fg||'#15171a',true)};
  const num=(s,f,bg,fg)=>{const v=show(q,s,toC(q,q.T));pill(inv.start(s),String(v.S),bg||G.sl.col,fg||'#15171a',true);pill({g:'f',p:inv.first(f)},String(v.F),bg||G.f.col,fg||'#15171a',true)};
  const aimLine=(L,f,col)=>{const m=read(L.g,f);if(!m)return null;line([m.q,L.g],'rgba(255,255,255,.4)',1.6,[6,6]);line([L.g,m.a],col,2.6);if(q.K.ob){line([q.w,L.g],col,2.6);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.5;g.beginPath();g.arc(X(L.g.x),Y(L.g.y),R*k,0,7);g.stroke()}startTag(m,L.g,[q.w,q.r,q.y]);return m};
  const way=(r,to,col)=>line(r.frames.slice(0,to+1).map(f=>({x:f[0][0],y:f[0][1]})),col,2.4);
  this.avoid=q.K.four?Object.values(FHR.line4).map(p=>({x:X(0)+20,y:Y(p*D)})):[];
  startBand(!(z&&z.adv&&z.step==='line'));if(!pl&&this.trail)way(this.trail.r,this.trail.i,'rgba(255,255,255,.4)');
  if(pl)way(pl.r,pl.i,'rgba(255,255,255,.75)');
  else if(!z){aimLine(A,A.f,'#fff');num(A.s,A.f);goal(q.T)}
  else if(z.step==='calc')goal(z.T);
  else if(z.step==='line'){const m=aimLine(z.L,z.f,'#fff');grip({g:'f',p:inv.first(z.f)});if(m)grip(inv.start(m.s));if(!z.adv)goal(z.T)}
  else if(z.step==='done'){if(!PART.every(([p])=>z.part[p])){const L=z.L,m=read(L.g,z.f);line([L.g,m.a],z.res.ok?'rgba(255,216,77,.95)':'#ff6a5c',2.2,[9,6])}aimLine(A,A.f,'#5fe08a');if(!z.adv&&z.T!==q.T)z.res.ok?goal(z.T,'#ffd84d','#15171a'):goal(z.T,'#d42a20','#fff');num(A.s,A.f,'#1f8a4c','#fff');goal(q.T,'#1f8a4c','#fff')}
  const at=pl?pl.r.frames[pl.i].map(([x,y])=>({x,y})):[q.w,q.r,q.y],ids=pl?pl.r.ids:['w','r','y'];
  ids.forEach((c,i)=>late(()=>drawBall(g,X(at[i].x),Y(at[i].y),Math.max(R*k,7),COL[c])));
  // 자리는 배치마다 한 번 정한다: 세 공과 정답대로 굴러가는 길을 피한다
  if(!q.way)q.way=hitAll(q,A.ang,A.f).frames.map(f=>f[0]);
  this.avoid.push(...tipBall(this,'b'+[q.i,z?1:0],{clk:FHR.clock(z&&z.f!=null?z.f:A.f),balls:[q.w,q.r,q.y],soon:[q.way,[A.g,aimPt(A.f)],[q.w,A.g]]}))},
 _t:{speed,SET,SET2,KIND,unpack,plan,line1,hitAll,score,deal,planC}
});
})();
