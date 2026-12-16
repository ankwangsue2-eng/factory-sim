// a19 도면 검사 결과 → 쉬운 한국어 표(md). a19_도면검사.js 가 부름. (Duet3, 12/15)
const SHORT={1:'장애인 화장실',2:'화장실까지 거리',3:'설비 샤프트',4:'EV 머리 자리',5:'에스컬 방화셔터',6:'식당 주방·뒷문'};
const mark=i=>!i?'·':i.skip?'-':i.ok?'O':'X';
const cnt=(s,re)=>(String(s).match(re)||[]).length;
function cell(i){if(!i||i.skip)return '-';const d=String(i.detail||'');
 switch(i.no){
  case 1:return i.ok?(d.includes('참고')?'-':'있음'):'**없음**';
  case 2:{if(i.ok)return `모두 60 m 안(가장 먼 곳 ${Math.round(i.max||0)} m)`;const lost=cnt(d,/못 감/g);const more=(d.match(/외 (\d+)/)||[])[1];
   return `**${i.far}/${i.n}곳 걸림**`+(lost?` · 못 감 ${lost}곳${more?' 이상':''}`:'')+(i.max&&isFinite(i.max)?` · 가장 먼 곳 ${Math.round(i.max)} m`:'')}
  case 3:return i.ok?'이어짐':`**경고 ${cnt(d,/안 올라옴|차 \d+%/g)}곳**`;
  case 4:return i.ok?'비었음':`**방과 겹침 ${cnt(d,/머리 3×3/g)}곳**`;
  case 5:return i.ok?'괜찮음':(d.includes('자료 없음')?'**셔터 자료 없음**':'**경고**');
  case 6:{if(i.ok)return '괜찮음';const m=d.match(/식당 (\d+)곳 중 문제 (\d+)곳/);return m?`**${m[2]}/${m[1]}곳 걸림**`:'**경고**'}}
 return i.ok?'O':'X'}

function toMd(res,J,CHECKS,main){
 const by=n=>res.find(f=>f.floor===n);const it=(f,no)=>f&&f.items.find(x=>x.no===no);
 const warnFloors=res.filter(f=>f.items.some(i=>!i.ok));
 const sum=no=>res.filter(f=>{const i=it(f,no);return i&&!i.ok}).map(f=>f.floor);
 const lostAll=[];const farAll=[];
 for(const f of res){const i=it(f,2);if(!i||i.ok)continue;for(const s of String(i.detail).split(' / ')){const m=s.match(/(\d+F-\d+) (.+?) 못 감/);if(m)lostAll.push(`${f.floor} ${m[2]}`);const k=s.match(/(\d+F-\d+) (.+?) ([\d.]+) m/);if(k)farAll.push([f.floor+' '+k[2],+k[3]])}
  // 검사 도구는 6곳까지만 적음 → 더 있는 층은 a19 자료에서 직접(문 0개·트인 면 없음) 채움
  if(i.far>6&&J){const F=J.floors.find(x=>x.name===f.floor);for(const r of F.rooms){if(!['shop','food','fnb','culture','service'].includes(r.cat)||r.open)continue;if((F.doors||[]).some(d=>d.a===r.id||d.b===r.id))continue;const nm=`${f.floor} ${r.name}`;if(!lostAll.includes(nm))lostAll.push(nm)}}}
 farAll.sort((a,b)=>b[1]-a[1]);
 const kit=sum(6).map(n=>{const d=String(it(by(n),6).detail);const m=d.match(/식당 (\d+)곳/);return `${n} ${m?m[1]+'곳':''}`.trim()});
 const L=[];const p=s=>L.push(s);
 p('# a19(광수가 보는 판) 도면 검사 — 층마다 걸린 곳');p('');
 p(`만든 날: 2026-12-15 · 만든 이: Duet3 · 검사 도구: 어제 만든 도면 검사 4단계(tools/dept_check2.js)를 a19 평면 자료로 돌림 · a19 코드는 하나도 안 고침`);p('');
 p('## 결론');p('');
 p(`a19 1~17층 중 **${warnFloors.length}개 층에 경고**가 있어요(12층 기계실 층만 깨끗). 경고는 막는 게 아니라 "고칠 거리" 알림이에요.`);p('');
 p('| 무엇 | 어디 | 한 줄 설명 |');p('|---|---|---|');
 p(`| 장애인 화장실 없음 | ${sum(1).join(' ')} | 2~16층 손님 화장실에 남·여 칸뿐. 17층만 장애인 칸 2개 있음 |`);
 p(`| 손님이 못 들어가는 매장 | ${lostAll.length}곳 | 문도, 트인 면도 없는 매장. 대부분 계단·에스컬레이터 옆 자리(본판은 12/14에 이 자리를 창고로 바꿨는데 a19는 아직 매장) |`);
 p(`| 화장실까지 60 m 넘음 | ${farAll.length}곳 | 가장 먼 곳 ${farAll.slice(0,3).map(([n,m])=>`${n} ${Math.round(m)} m`).join(', ')} |`);
 p(`| 승강기 머리 자리에 방 | ${sum(4).join(' ')} | 승강기가 끝나는 층 바로 위층, 승강기 꼭대기 자리(3×3 m)에 매장·화장실·영화관이 놓임 |`);
 p(`| 에스컬레이터 방화셔터 | ${sum(5).join(' ')} | a19 자료에 방화셔터·방화구획 자체가 없음 → 확인 불가로 경고 |`);
 p(`| 식당 주방·뒷문 없음 | ${kit.join(', ')} | 주방 칸도 뒷문도 없어서 식자재가 손님 길로 다니게 됨 |`);
 p(`| 설비 샤프트 끊김 | ${sum(3).join(' ')} | a19는 1~12층에 설비 샤프트 칸이 아예 없어서, 13층 샤프트 4줄이 아래에서 안 올라옴(12층 그 자리는 복도·뚫림). 17층은 배관 샤프트 넓이 22% 차이·배관실 1곳이 17층에서만 시작 |`);
 p('');
 p('## 층마다 표');p('');
 p('O·괜찮음 = 통과, **굵은 글씨** = 경고, - = 그 층엔 해당 없음');p('');
 p('| 층 | '+[1,2,3,4,5,6].map(n=>SHORT[n]).join(' | ')+' |');p('|---|'+'---|'.repeat(6));
 for(const f of res)p(`| ${f.floor} | `+[1,2,3,4,5,6].map(n=>cell(it(f,n))).join(' | ')+' |');
 p('');
 if(lostAll.length){p('### 손님이 못 들어가는 매장(문·트인 면 없음)');p('');p(lostAll.join(' · '));p('');}
 if(main&&main.length){
  p('## 본판과 비교');p('');p('같은 검사를 본판(docs/dept/floors.json)에 돌린 결과와 나란히 놓았어요. 칸 안 글자 = 검사 ①~⑥ 결과(O 통과, X 경고, - 해당 없음).');p('');
  p('| 층 | 본판 | a19 | 다른 곳 |');p('|---|---|---|---|');
  for(const f of res){const m=main.find(x=>x.floor===f.floor);const a=[1,2,3,4,5,6].map(n=>mark(it(f,n))).join('');const b=m?[1,2,3,4,5,6].map(n=>mark(it(m,n))).join(''):'(없음)';
   const diff=m?[1,2,3,4,5,6].filter(n=>mark(it(f,n))!==mark(it(m,n))).map(n=>`${SHORT[n]}(본판 ${mark(it(m,n))} → a19 ${mark(it(f,n))})`).join(', '):'';p(`| ${f.floor} | ${b} | ${a} | ${diff||'같음'} |`)}
  p('');p('본판에만 있는 지하 B1~B5층·옥상(RF)은 a19 자료에 없어 빠졌어요.');p('');}
 p('## 층마다 자세히(검사 도구가 쓴 말 그대로)');p('');
 for(const f of res){const bad=f.items.filter(i=>!i.ok);if(!bad.length)continue;p(`**${f.floor} ${f.label||''}**`);p('');for(const i of bad)p(`- ${SHORT[i.no]}: ${String(i.detail).replace(/\(길 그래프 [\d.]+ m\)/g,'').replace(/\|/g,'/')}`);p('')}
 p('## 읽는 법·한계');p('');
 p('- a19 자료 = lab/gpt/a19/packs/floor-*.js 의 층 평면(칸·벽선·문·승강기). a19 코드와 그림은 안 고쳤어요.');
 p('- 1~7층은 a19 자료에 바닥판이 따로 없어서, 바깥선이 같은 본판 바닥판을 빌려 썼어요.');
 p('- 방화셔터·방화구획은 a19 층 자료에 없어요(영화관 서비스 그림에 셔터 몇 개만 있음). 그래서 에스컬레이터 있는 층은 모두 "자료 없음" 경고예요.');
 p('- 매장 출입: 문이 있거나, 벽선 없는 경계가 1.5 m 넘게 복도와 맞닿으면 "트인 매장"으로 봤어요. "못 감"은 그 둘 다 없는 매장이에요. 화면에선 들어가는 길이 보일 수도 있어 눈으로 한 번 확인이 필요해요(이 컴퓨터는 브라우저를 못 켜서 사진은 못 찍음).');
 if(J&&J.notes){const drop=J.notes.filter(n=>n.includes('같은 칸'));if(drop.length)p(`- 양쪽이 같은 칸(복도↔복도)으로 읽힌 문은 뺐어요(층마다 4~11개, 승강기 홀·화장실 앞 통로라 결과엔 영향 없음).`)}
 p('- 다시 돌리기: `node lab/gpt/duet3/a19_도면검사.js --md lab/gpt/duet3/a19_도면검사.md`');
 return L.join('\n')+'\n'}
module.exports={toMd};
