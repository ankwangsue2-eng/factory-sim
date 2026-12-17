// a19 매장 시야·입구·카운터 표 (Duet3, 12/16 — 할일 7번 (나)). a19 코드는 안 고침, 읽기만.
// 쓰는 법: node lab/gpt/duet3/a19_매장시야.js [--md lab/gpt/duet3/a19_매장시야표.md] [--json 파일]
// 자료:
//  - 매장·문·벽: 5번 도구 a19_매장정면.js run() (층 자료 packs/floor-*.js, 문 짝·면 분류 그대로)
//  - 진열대·계산대: lab/gpt/a19/checks/snapshot1971.json.gz (19.7.1이 저장한 물건 목록, 2·4~11층만) [x, y, 방향 a, 폭 w, 깊이 d, 이름]
//    방향: 앞 = (sin a, −cos a) (평면, y 북쪽). 확인: 10층 서점 서쪽 벽 책장 x 8.25 a=π/2 → 동쪽(매장 안)을 봄, 북쪽 벽 y 59.36 a=0 → 남쪽을 봄
//  - 높이(1.5 m 넘는 한쪽 진열대만, a19 코드에서 읽음):
//    wallBook 1.8 (retail/upper.js:1302) · wallHooks/wallPaper 1.8 (upper.js:1422) · show-wall 2.155 (fashion19.js:1091 cabinet 뒤판)
//    textiles 1.864 (upper.js sx) · corner 9층 서쪽 2.08 (upper.js sx) · 곤돌라 bay195 kitchen/china/decor/tech/appliance/pet 5단 = 0.117+0.348×5 = 1.857 (upper.js:1920)
//    linen 4단 = 1.589 (upper.js:1669~1670)
//    1.5 m 안 되는 것(뺌): islandBook 1.49·doublePaper 1.482(양면) · sideboard 1.49 · end shelves 1.46 · TV 1.462 · samples 1.2 · IT cases 1.19 · 옷걸이·접이대·낮은 벽
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const ROOT=path.join(__dirname,'..','..','..');
const {run}=require('./a19_매장정면.js');

const A19=path.join(ROOT,'lab','gpt','a19');
const SNAP=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(A19,'checks','snapshot1971.json.gz'))));
const TALL=[[/^wallBook/,1.8],[/^wallHooks/,1.8],[/^wallPaper/,1.8],[/^show-wall/,2.155],[/^textiles/,1.864],[/^corner/,null],[/^kitchen$/,1.857],[/^china$/,1.857],[/^decor$/,1.857],[/^tech$/,1.857],[/^appliance$/,1.857],[/^pet$/,1.857],[/^linen$/,1.589]];
const CHECK=/^(checkout|register|계산대)/;
const pip=(x,z,r)=>{let on=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[u,v]=r[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)on=!on}return on};
const inPoly=(x,z,P)=>P.some(p=>pip(x,z,p.outer)&&!(p.holes||[]).some(h=>pip(x,z,h)));
const cross=(p,q,a,b)=>{const d=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]);const d1=d(a,b,p),d2=d(a,b,q),d3=d(p,q,a),d4=d(p,q,b);return d1*d2<0&&d3*d4<0};
const G=(x,y)=>[x+260,18-y];

function loadS(){global.window=global.window||{};if(window.sectionFloors12&&window.sectionFloors12.length)return window.sectionFloors12;window.sectionFloors12=[];for(let f=1;f<=17;f++){const p=path.join(A19,'packs',`floor-${f}F.js`);if(fs.existsSync(p))require(p)}return window.sectionFloors12}

function main(){
 const {J,res:R}=run(),S=loadS();const out=[];
 for(const fr of R){const fn=parseInt(fr.floor),D=S[fn-1],F=J.floors.find(q=>q.name===fr.floor);
  const segs=(D.edges||[]).map(([X,Z,A,L,T])=>{const c=Math.cos(A),s=Math.sin(A);return{a:[X-c*L/2,Z+s*L/2],b:[X+c*L/2,Z-s*L/2],glass:T<0}});
  const rooms=F.rooms;const cores=F.cores.flatMap(c=>c.parts.map(p=>({kind:p.kind,name:p.name,poly:p.poly})));
  const region=(x,z,self)=>{const r=rooms.filter(q=>q.id!==self&&inPoly(x,z,q.poly)).sort((a,b)=>a.area-b.area)[0];if(r)return r.void?'뚫림':r.cat==='wc'||r.cat==='mech'||r.cat==='staff'?'뒤쪽':'다른 칸';const c=cores.find(q=>inPoly(x,z,q.poly));if(c)return /ev|lift|esc/.test(c.kind)?'엘베':'코어';return F.plate&&inPoly(x,z,F.plate)?'복도':'밖'};
  const objs=(SNAP[String(fn)]||[]).map(([x,y,a,w,d,name])=>{const [X,Z]=G(x,y);const fx=Math.sin(a),fz=Math.cos(a);// 게임 좌표 앞 방향
   const t=TALL.find(([re])=>re.test(name));let H=t?t[1]:null;if(t&&H===null)H=(fn===9&&x<40)?2.08:1.43;
   const ux=fz,uz=-fx;const corners=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>[X+ux*i*w/2+fx*j*d/2,Z+uz*i*w/2+fz*j*d/2]);
   return{X,Z,a,w,d,name,H,tall:H!==null&&H>1.5,check:CHECK.test(name),fx,fz,corners}});
  const hasFixtures=(SNAP[String(fn)]||[]).length>0;
  for(const room of fr.rooms){const P=F.rooms.find(q=>q.id===room.id);if(!P)continue;
   const mine=objs.filter(o=>inPoly(o.X,o.Z,P.poly));
   // ① 빈 뒷면
   const backs={복도:0,엘베:0,매장안:0,유리너머:0};const backList=[];
   for(const o of mine.filter(q=>q.tall)){const c=[o.X-o.fx*o.d/2,o.Z-o.fz*o.d/2];const p=[c[0]-o.fx*.45,c[1]-o.fz*.45];
    const hitWall=segs.find(s=>cross([o.X,o.Z],p,s.a,s.b)||Math.hypot(c[0]-(s.a[0]+s.b[0])/2,c[1]-(s.a[1]+s.b[1])/2)<.01);
    let wallKind=null;for(const s of segs)if(cross([o.X,o.Z],[c[0]-o.fx*.35,c[1]-o.fz*.35],s.a,s.b)){wallKind=s.glass?'glass':'wall';if(!s.glass)break}
    if(wallKind==='wall')continue;
    const twin=mine.some(q=>q!==o&&q.tall&&pip(p[0],p[1],q.corners));if(twin)continue;
    let k;if(inPoly(p[0],p[1],P.poly)&&!wallKind)k='매장안';else{const r=region(p[0],p[1],P.id);if(wallKind==='glass'){if(r==='복도'||r==='엘베')k='유리너머';else continue}else if(r==='엘베')k='엘베';else if(r==='복도')k='복도';else continue}
    backs[k]++;backList.push(`${o.name}(${(o.X-260).toFixed(1)},${(18-o.Z).toFixed(1)})`)}
   // ② 입구
   const m=room.sides.main||{open:0,glass:0,wall:0,len:0};const cust=room.doors.filter(d=>d.cust),leaf=room.doors.filter(d=>!d.cust&&['main','ev','scrap'].includes(d.to)&&['card','fire'].includes(d.type));
   const custTypes=[...new Set(cust.map(d=>d.type))];
   // 손님 문 앞 4 m 안에 있는 문짝 달린 직원·방화문(복도끼리 사이 문 포함) — 10층 소담필결 앞 검은 양문 같은 경우
   const near=[];for(const cd of cust)for(const [x,z,r,w,t] of D.doors){if(!['card','fire'].includes(t))continue;const dd=Math.hypot(x-cd.pos[0],z-cd.pos[1]);if(dd<.05||dd>4)continue;if(!near.some(q=>q.x===x&&q.z===z))near.push({x,z,w,t,dd:+dd.toFixed(1),two:w>1.5})}
   let entry;if(m.open>=1.5)entry=`트인 입구(가운데 복도 면 ${m.open.toFixed(1)} m 트임)`;else if(cust.some(d=>d.type==='open'))entry='문틀만(문짝 없음)';else if(cust.some(d=>d.type==='auto'||d.type==='slide'))entry='문짝 있는 문(자동·미닫이)';else if(Object.values(room.sides).some(s=>s.open>=1.5))entry='트인 면(가운데 복도 아닌 쪽)';else entry='입구 없음';
   // ③ 계산대
   const ck=mine.filter(o=>o.check);let ckVis=null;
   if(ck.length){ckVis=false;const ring=P.poly[0].outer;
    for(const o of ck){for(let i=0;i<ring.length&&!ckVis;i++){const a=ring[i],b=ring[(i+1)%ring.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let t=.25;t<L&&!ckVis;t+=.5){const q=[a[0]+(b[0]-a[0])*t/L,a[1]+(b[1]-a[1])*t/L];
      const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;const o1=[q[0]+nx*.6,q[1]+nz*.6],o2=[q[0]-nx*.6,q[1]-nz*.6];const outP=inPoly(o1[0],o1[1],P.poly)?o2:o1;
      if(region(outP[0],outP[1],P.id)!=='복도')continue;
      if(segs.some(s=>!s.glass&&cross([o.X,o.Z],outP,s.a,s.b)))continue;
      if(mine.some(z=>z.tall&&z!==o&&z.corners.some((_,k)=>cross([o.X,o.Z],outP,z.corners[k],z.corners[(k+1)%4]))))continue;
      ckVis=true}}}}
   // ④ 앞 띠·짜투리 문
   const scrap=room.sides.scrap||{len:0,open:0,glass:0};const extra=cust.filter(d=>d.to!==room.mainIn&&d.to!=='main').length+(cust.filter(d=>d.to==='main').length>1?cust.filter(d=>d.to==='main').length-1:0);
   out.push({floor:fr.floor,id:room.id,name:room.name,cat:room.cat,area:room.area,data:hasFixtures,tall:mine.filter(q=>q.tall).length,backs,backList,entry,custTypes,near,leaf:leaf.map(d=>`${d.type} ${d.w} m(${d.to==='main'?'가운데 복도':d.to==='ev'?'엘베 쪽':'짜투리'})`),checkout:ck.length,ckVis,scrapLen:+(scrap.open+scrap.glass).toFixed(1),scrapWall:+(scrap.len-scrap.open-scrap.glass).toFixed(1),extra,mainIn:room.mainIn})}}
 return out}

function toMd(rows){const L=[],p=s=>L.push(s);const sum=(f)=>rows.reduce((s,r)=>s+f(r),0);const dat=rows.filter(r=>r.data);
 const back=r=>r.backs.복도+r.backs.엘베+r.backs.유리너머,inside=r=>r.backs.매장안;
 p('# a19 매장 시야·입구·카운터 표 (19.8용)');p('');
 p('만든 날: 2026-12-16 · 만든 이: Duet3 · 기준: 지금 main(19.7.1, 커밋 93d2ebd)의 lab/gpt/a19 · a19 코드는 안 고침');
 p('평면 자료로 센 숫자표예요. 팀장 쪽 3D 조사와 맞대 보는 용도예요. 도구: lab/gpt/duet3/a19_매장시야.js (5번 a19_매장정면.js·2번 변환기를 그대로 씀)');p('');
 p('## 0. 결론 먼저');p('');
 p('| 셀 것 | 수 | 메모 |');p('|---|---|---|');
 p(`| 손님 매장 | ${rows.length}곳 (진열 자료 있는 층 2·4~11F: ${dat.length}곳) | 진열·계산대 자료(snapshot)가 1·3·12~17층엔 없음 → ①③은 그 층 "자료 없음" |`);
 p(`| ① 1.5 m 넘는 한쪽 진열대 | ${sum(r=>r.tall)}개 | 벽·다른 진열대에 등을 댄 것 빼고 **빈 뒷면이 보이는 것 ${sum(r=>back(r)+inside(r))}개** |`);
 p(`| ①-가 빈 뒷면이 복도·엘베 쪽 | **${sum(back)}개 (${rows.filter(r=>back(r)).length}곳)** | 복도 ${sum(r=>r.backs.복도)} · 엘베 ${sum(r=>r.backs.엘베)} · 유리 너머 복도 ${sum(r=>r.backs.유리너머)} |`);
 p(`| ①-나 빈 뒷면이 매장 안 통로 쪽 | **${sum(inside)}개 (${rows.filter(r=>inside(r)).length}곳)** | 10층 서점 사진 ① 같은 경우(복도 쪽 벽 없이 세운 한쪽 책장) |`);
 const cnt=k=>rows.filter(r=>r.entry.startsWith(k)).length;
 p(`| ② 입구 | 트인 입구 ${cnt('트인 입구')} · 문틀만 ${cnt('문틀만')} · 문짝 문 ${cnt('문짝')} · 가운데 복도 아닌 쪽만 트임 ${cnt('트인 면')} · 입구 없음 ${cnt('입구 없음')} | 손님 복도로 난 **문짝 달린 직원·방화문**(검은 양문처럼 보임): ${rows.filter(r=>r.leaf.length).length}곳 ${sum(r=>r.leaf.length)}개 · **손님 문 앞 4 m 안 문짝 문**(복도 사이 방화문 등): ${rows.filter(r=>r.near.length).length}곳 ${sum(r=>r.near.length)}개(양문 ${sum(r=>r.near.filter(q=>q.two).length)}) |`);
 p(`| ③ 계산대 | 있음 ${dat.filter(r=>r.checkout).length}곳 / 없음 ${dat.filter(r=>!r.checkout).length}곳 (자료 있는 층) | 있는 곳 중 복도에서 안 보임 ${dat.filter(r=>r.checkout&&!r.ckVis).length}곳 |`);
 p(`| ④ 매장 앞 짜투리 복도 띠 | ${rows.filter(r=>r.scrapLen>0).length}곳 (트임·유리 면 합 ${sum(r=>r.scrapLen).toFixed(1)} m) | 짜투리 문(주 출입구 말고 더 난 손님 문) ${rows.filter(r=>r.extra).length}곳 ${sum(r=>r.extra)}개 |`);
 p('');p('판정 기준:');
 p('- ① 진열대 높이는 a19 코드에서 읽은 값으로, 1.5 m 넘는 한쪽 진열대만 셌어요. 뒤 0.45 m에 막힌 벽이 있거나 다른 큰 진열대와 등을 맞댄 건 뺐어요. 뒤가 유리면 "유리 너머"(복도에서 보임), 매장 칸 안이면 "매장 안"이에요.');
 p('- ② "트인 입구" = 가운데 복도 면에 벽·유리 없이 1.5 m 넘게 트인 곳 (5번 기준). "문틀만" = 문 기록이 open(문짝 없음, section12.js:1547). "문짝 문" = auto·slide. 직원·방화문(card·fire)은 문짝이 있어서 손님 복도 쪽에 있으면 따로 셌어요.');
 p('- ③ 계산대 = 이름이 checkout·register·계산대인 물건. "보임" = 계산대에서 매장 둘레 밖 복도 한 점까지 막힌 벽·큰 진열대를 안 지나는 곧은 줄이 있음.');
 p('- ④ "짜투리 복도 띠" = 5번이 가운데 복도도 엘베 쪽도 아니라고 본 복도에 매장이 트임·유리로 면한 길이. "짜투리 문" = 주 출입구 말고 다른 복도로 더 난 손님 문.');p('');
 // 층별 요약
 p('## 1. 층마다 요약');p('');p('| 층 | 매장 | ①-가 복도·엘베 쪽 빈 뒷면 | ①-나 매장 안 빈 뒷면 | ② 트인/문틀/문짝/없음 | 손님 복도 쪽 직원·방화문 · 문 앞 4 m 문짝 문 | ③ 계산대 있음(안 보임) | ④ 짜투리 띠 곳 · 짜투리 문 |');p('|---|---|---|---|---|---|---|---|');
 for(const fl of [...new Set(rows.map(r=>r.floor))]){const R=rows.filter(r=>r.floor===fl),d=R.some(r=>r.data);const c=k=>R.filter(r=>r.entry.startsWith(k)).length;
  p(`| ${fl} | ${R.length} | ${d?R.reduce((s,r)=>s+back(r),0):'자료 없음'} | ${d?R.reduce((s,r)=>s+inside(r),0):'자료 없음'} | ${c('트인 입구')}/${c('문틀만')}/${c('문짝')}/${c('입구 없음')+c('트인 면')} | ${R.reduce((s,r)=>s+r.leaf.length,0)} · ${R.reduce((s,r)=>s+r.near.length,0)} | ${d?`${R.filter(r=>r.checkout).length}(${R.filter(r=>r.checkout&&!r.ckVis).length})`:'자료 없음'} | ${R.filter(r=>r.scrapLen>0).length} · ${R.reduce((s,r)=>s+r.extra,0)} |`)}
 p('');p('## 2. 매장마다');p('');
 for(const fl of [...new Set(rows.map(r=>r.floor))]){const R=rows.filter(r=>r.floor===fl);p(`### ${fl}`);p('');
  p('| 매장 | ㎡ | ① 큰 진열대 / 빈 뒷면(복도·엘베·유리 / 매장 안) | ② 입구 | 직원·방화문(손님 쪽) · 문 앞 4 m 문짝 문 | ③ 계산대 | ④ 짜투리 띠 m · 짜투리 문 |');p('|---|---|---|---|---|---|---|');
  for(const r of R){const one=r.data?`${r.tall} / ${back(r)} · ${inside(r)}${r.backList.length?' — '+r.backList.slice(0,3).join(', ')+(r.backList.length>3?` 외 ${r.backList.length-3}`:''):''}`:'자료 없음';
   const ck=r.data?(r.checkout?(r.ckVis?'있음 · 보임':'있음 · **안 보임**'):'**없음**'):'자료 없음';
   p(`| ${r.name} | ${Math.round(r.area)} | ${one} | ${r.entry} | ${r.leaf.join(', ')||'—'}${r.near.length?' · 앞 '+r.near.map(q=>`${q.t==='fire'?'방화문':'직원문'} ${q.w} m${q.two?' 양문':''}(${q.dd} m)`).join(', '):''} | ${ck} | ${r.scrapLen||0} · ${r.extra} |`)}
  p('')}
 p('## 3. 한계');
 p('- 진열 자료(snapshot1971)는 19.7.1이 저장한 물건 위치·크기·이름만 있어요. 높이는 이름별로 a19 코드에서 읽은 값을 붙였어요(파일 머리 주석). 이름이 같아도 단 수가 다른 곤돌라(linen 3단 1.22 m 등)는 많은 쪽 값으로 셌어요.');
 p('- 1·3·12~17층은 진열 자료가 없어 ①③을 못 셌어요(②④는 셈).');
 p('- 높이를 모르는 이름은 뺐어요: wallShelf(층 자료에만 있음, 높이 기록 없음) · unit(9층, 1 m와 1.847 m가 섞임) · 옷걸이·접이대. 완구 진열대(toy)는 1.25 m라 뺐어요.');
 p('- 계산대 이름이 없는 곳(7층 식당 등)은 "없음"으로 나와요. 식당은 주방 카운터로 주문을 받아서 실제로는 있을 수 있어요.');
 p('- 매장 이름 ↔ 간판: 10층 서점 = 페이지뜰, 10층 문구 = 소담필결(packs/commons.js 간판 표). 페이지뜰은 평면에서 짜투리 띠·짜투리 문이 0으로 나와요. 사진의 짜투리 문은 3D에만 있는 것일 수 있어 팀장 쪽 3D 조사와 맞대 봐야 해요.');
 p('- 화면은 못 봤어요(브라우저 없음). "소담필결 검은 양문"은 평면 자료에서 손님 문이 open(문짝 없음)으로 되어 있어서, 3D에서 보이는 검은 문은 같은 매장 둘레의 직원·방화문(card·fire, 문짝 있음)으로 보여요(추정). 10층 문구(소담필결) 손님 문(문틀만) 2~3 m 앞 뒤 복도에 폭 1.8 m 방화문 2개가 있고(두 짝으로 그려짐), 손님이 이 문 옆을 지나 매장에 들어가요(추정). 표의 "문 앞 4 m 문짝 문" 칸이 이 경우예요.');
 return L.join('\n')+'\n'}

if(require.main===module){const rows=main();const opt=k=>{const i=process.argv.indexOf(k);return i>0?process.argv[i+1]:null};
 if(opt('--json'))fs.writeFileSync(opt('--json'),JSON.stringify(rows,null,1));
 const md=toMd(rows);if(opt('--md'))fs.writeFileSync(opt('--md'),md);else process.stdout.write(md)}
module.exports={main,toMd};
