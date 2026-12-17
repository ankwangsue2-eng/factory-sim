// a19 매장 정면 방향 검사 (Duet3, 12/16 — 할일 5번). a19 코드는 안 고침, 읽기만.
// 쓰는 법: node lab/gpt/duet3/a19_매장정면.js [--md lab/gpt/duet3/a19_매장정면검사.md] [--json 파일] [--png 폴더]
// 광수 원칙(12/16 08:28): 매장 정면 = 손님이 걷는 가운데 복도(기둥 줄). EV·짜투리 쪽은 보조 문·보조 간판만.
// 가운데 복도 정하기(a19 자료에 기둥 줄이 없어서 모양으로 정함):
//  - 가운데 뚫림(바닥판 구멍·void 칸)이 있는 층: 복도 중 뚫림 가장자리에서 7 m 안 = 가운데 복도
//  - 뚫림이 없는 층: 복도 중 양옆이 1.5 m 넘게 트인 넓은 길(폭 3 m↑)과 그 둘레 1.5 m = 가운데 복도
//  - 나머지 복도: 승강기·에스컬레이터에서 3 m 안 = 승강기 쪽, 그 밖 = 짜투리
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..','..');
const {convert}=require('./a19_도면검사.js');
const pip=(x,z,r)=>{let on=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[u,v]=r[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)on=!on}return on};
const inPoly=(x,z,P)=>P.some(p=>pip(x,z,p.outer)&&!(p.holes||[]).some(h=>pip(x,z,h)));
const ringArea=r=>{let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[j][0]+r[i][0])*(r[j][1]-r[i][1]);return Math.abs(a)/2};
const GUEST=new Set(['shop','fnb','culture','service']);
const CUST_DOOR=new Set(['open','auto','slide']);
const KLABEL={main:'가운데 복도',ev:'승강기·에스컬 쪽',scrap:'짜투리 복도',shop:'다른 매장',back:'뒤쪽(창고·직원·화장실·계단)',outside:'건물 밖',void:'뚫림'};
const CS=.5;

function loadEdges(){global.window=global.window||{};if(window.sectionFloors12&&window.sectionFloors12.length)return window.sectionFloors12;window.sectionFloors12=[];for(let f=1;f<=17;f++){const p=path.join(ROOT,'lab','gpt','a19','packs',`floor-${f}F.js`);if(fs.existsSync(p))require(p)}return window.sectionFloors12}

function floorCheck(F,D){
 // 칸 찾기(작은 칸부터 — 변환기와 같은 순서)
 const cells=[...F.rooms.map(r=>({id:r.id,kind:r.cat,room:r,poly:r.poly,area:r.area})),...F.cores.flatMap(c=>c.parts.map(p=>({id:c.id+'.'+p.name,kind:'core-'+p.kind,poly:p.poly,area:p.area})))].sort((a,b)=>a.area-b.area);
 const plate=F.plate||[];
 const at=(x,z)=>{for(const c of cells)if(inPoly(x,z,c.poly))return c;return plate.length&&inPoly(x,z,plate)?{id:'corridor',kind:'corridor'}:{id:'outside',kind:'outside'}};
 // 격자
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of plate)for(const [x,z] of p.outer){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
 x0-=2;z0-=2;x1+=2;z1+=2;const W=Math.ceil((x1-x0)/CS),H=Math.ceil((z1-z0)/CS);const cx=i=>x0+(i+.5)*CS,cz=j=>z0+(j+.5)*CS;
 const K=new Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const c=at(cx(i),cz(j));K[j*W+i]=c}
 // 가운데 뚫림 = 바닥판 구멍 안 + void 칸
 // 바닥판 구멍 안에 떠 있는 섬(본판 바닥판의 중정 위 판)도 뚫림 쪽으로 셈 — 복도 아님
 const holes=plate.flatMap(p=>p.holes||[]);const island=plate.filter(p=>holes.some(h=>p.outer.every(q=>pip(q[0],q[1],h))));
 // 본판 바닥판 구멍은 ㄷ자(가운데 중정 카페 자리 판이 북쪽에 붙어 있음) → 가장 큰 구멍의 네모 범위 전체를 뚫림 쪽으로 셈
 const big=holes.map(h=>({h,a:ringArea(h)})).sort((a,b)=>b.a-a.a)[0];let bb=null;if(big&&big.a>40){const xs=big.h.map(q=>q[0]),zs=big.h.map(q=>q[1]);bb=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]}
 const inHole=(x,z)=>holes.some(h=>pip(x,z,h))||(bb&&x>bb[0]&&x<bb[1]&&z>bb[2]&&z<bb[3]);
 const isAtr=k=>{const c=K[k];if(c.kind==='void')return true;if(c.kind!=='outside'&&c.kind!=='corridor')return false;const x=cx(k%W),z=cz(Math.floor(k/W));return inHole(x,z)};
 const dist=(seed,limit)=>{const d=new Float32Array(W*H).fill(1e9);const q=[];for(let k=0;k<W*H;k++)if(seed(k)){d[k]=0;q.push(k)}
  for(let h=0;h<q.length;h++){const k=q[h];if(d[k]>=limit)continue;const i=k%W,j=(k-i)/W;for(const [di,dj,w] of [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=W||b>=H)continue;const n=b*W+a;if(d[n]>d[k]+CS*w+1e-6){d[n]=d[k]+CS*w;q.push(n)}}}return d};
 const corr=k=>K[k].kind==='corridor'&&!isAtr(k);
 let atriumCells=0;for(let k=0;k<W*H;k++)if(isAtr(k))atriumCells++;
 const atrium=atriumCells*CS*CS>40;
 let mainMask=new Uint8Array(W*H);let rule;
 if(atrium){const d=dist(isAtr,7.5);for(let k=0;k<W*H;k++)if(corr(k)&&d[k]<=7)mainMask[k]=1;rule='가운데 뚫림 가장자리에서 7 m 안 복도'}
 else{const clr=dist(k=>!corr(k),3);const wide=k=>corr(k)&&clr[k]>=1.5;const d=dist(wide,2);for(let k=0;k<W*H;k++)if(corr(k)&&d[k]<=1.5)mainMask[k]=1;rule='폭 3 m 넘는 넓은 복도와 그 둘레 1.5 m'}
 const nearEv=dist(k=>/core-(ev|esc)/.test(K[k].kind),3);
 const cls=(x,z)=>{const i=Math.floor((x-x0)/CS),j=Math.floor((z-z0)/CS);if(i<0||j<0||i>=W||j>=H)return 'outside';const k=j*W+i;const c=K[k];
  if(c.kind==='corridor'&&isAtr(k))return 'void';if(c.kind==='corridor')return mainMask[k]?'main':nearEv[k]<=3?'ev':'scrap';
  if(/core-(ev|esc)/.test(c.kind))return 'ev';if(c.kind==='outside')return isAtr(k)?'void':'outside';if(c.kind==='void')return 'void';
  if(GUEST.has(c.kind))return 'shop';return 'back'};
 // 벽 조각
 const segs=(D.edges||[]).map(([X,Z,A,L,T])=>{const c=Math.cos(A),s=Math.sin(A);return{a:[X-c*L/2,Z+s*L/2],b:[X+c*L/2,Z-s*L/2],glass:T<0}});
 const segD=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],LL=dx*dx+dz*dz;let t=LL?((p[0]-a[0])*dx+(p[1]-a[1])*dz)/LL:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz)};
 const wallAt=p=>{let best=null;for(const s of segs){if(segD(p,s.a,s.b)<.3){if(!s.glass)return 'wall';best='glass'}}return best||'open'};
 const out=[];
 for(const r of F.rooms){if(!GUEST.has(r.cat)||/직원/.test(r.name))continue;
  const sides={};const mainPts=[];const add=(k,w,L)=>{sides[k]=sides[k]||{len:0,open:0,glass:0,wall:0};sides[k].len+=L;sides[k][w]+=L};
  for(const P of r.poly){const ring=P.outer;for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
   for(let t=.25;t<L;t+=.5){const p=[a[0]+ux*t,a[1]+uz*t];const q1=[p[0]-uz*.6,p[1]+ux*.6],q2=[p[0]+uz*.6,p[1]-ux*.6];
    const in1=inPoly(q1[0],q1[1],r.poly),in2=inPoly(q2[0],q2[1],r.poly);const q=in1&&!in2?q2:!in1&&in2?q1:null;if(!q)continue;
    {const k=cls(q[0],q[1]);add(k,wallAt(p),.5);if(k==='main')mainPts.push(p)}}}}
  // 문
  const ds=F.doors.filter(d=>d.a===r.id||d.b===r.id);const doors=[];
  for(const d of ds){const other=d.a===r.id?d.b:d.a;let k;if(other==='corridor'){const cnt={};for(const [u,v] of [[.8,0],[-.8,0],[0,.8],[0,-.8],[1.2,0],[-1.2,0],[0,1.2],[0,-1.2]]){const c=cls(d.pos[0]+u,d.pos[1]+v);if(['main','ev','scrap'].includes(c))cnt[c]=(cnt[c]||0)+1}k=cnt.main?'main':(Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0]||'scrap')}
   else if(/\.(고객 EV|비상용 EV|화물 EV|직원 EV|에스컬)/.test(other))k='ev';else if(other==='outside')k='outside';else{const o=F.rooms.find(x=>x.id===other);k=o&&GUEST.has(o.cat)?'shop':'back'}
   doors.push({to:k,type:d.type,w:d.w,pos:d.pos.map(v=>+v.toFixed(2)),cust:CUST_DOOR.has(d.type)})}
  // 주 입구: 손님 문 중 가장 넓은 쪽 / 손님 문이 없으면 트인(벽 없는) 길이가 가장 긴 쪽(복도류만)
  let mainIn=null,how='';
  const cd=doors.filter(d=>d.cust);if(cd.length){const w={};for(const d of cd)w[d.to]=(w[d.to]||0)+d.w;mainIn=Object.keys(w).sort((a,b)=>w[b]-w[a])[0];how='손님 문'}
  if(!mainIn){const c=['main','ev','scrap'].filter(k=>sides[k]&&sides[k].open>=1.5).sort((a,b)=>sides[b].open-sides[a].open)[0];if(c){mainIn=c;how='트인 면'}}
  if(!mainIn){const c=doors.filter(d=>d.to!=='back')[0];if(c){mainIn=c.to;how=`${c.type} 문만`}}
  const m=sides.main||{len:0,open:0,glass:0,wall:0};
  const fix=[];
  if(m.len<1)fix.push('가운데 복도에 닿는 면이 없음 → 자리 바꾸기(창고·직원 칸) 또는 복도 쪽으로 넓히기');
  else if(m.open+m.glass<1.5)fix.push(`가운데 복도 면 ${m.len.toFixed(1)} m가 막힌 벽 → 입구·쇼윈도로 트기`);
  else if(m.open<1.2&&!doors.some(d=>d.cust&&d.to==='main'))fix.push(`가운데 복도 면이 유리(쇼윈도)뿐 ${m.glass.toFixed(1)} m → 복도 쪽에 입구 내기`);
  if(m.len>=1&&mainIn&&mainIn!=='main'){const dd=doors.filter(d=>d.cust&&d.to===mainIn);let mv='';if(dd.length&&mainPts.length){const v=Math.min(...dd.map(d=>Math.min(...mainPts.map(p=>Math.hypot(p[0]-d.pos[0],p[1]-d.pos[1])))));mv=` (문을 같은 면에서 약 ${Math.ceil(v)} m 가운데 쪽으로)`}fix.push(`주 입구가 ${KLABEL[mainIn]} → 복도 쪽으로 옮기고 그 쪽은 보조 문${mv}`)}
  if(!mainIn)fix.push('들어갈 입구 없음');
  const otherOpen=['ev','scrap'].filter(k=>sides[k]&&sides[k].open>=3&&m.len>=1).map(k=>`${KLABEL[k]} 면 ${sides[k].open.toFixed(1)} m 트임`);
  out.push({id:r.id,name:r.name,cat:r.cat,area:r.area,sides,doors,mainIn,how,fix,note:otherOpen,ok:!fix.length})}
 return{rule,rooms:out,draw:{K,W,H,x0,z0,mainMask,cls}}}

// 8~10층 간판 자리(a19 retail-upper.js 'entrances' 표: [브랜드, x, y, 방향]) — 지역 좌표 → 게임 좌표
function upperSigns(){const t=fs.readFileSync(path.join(ROOT,'lab','gpt','a19','packs','retail-upper.js'),'utf8');const m=t.match(/const entrances=\{([\s\S]*?)\n \}/);if(!m)return[];
 const out=[];const re=/'([^']+)':\['([^']+)',([\d.]+),([\d.]+),([NSEW])\]/g;let a;while((a=re.exec(m[1])))out.push({room:a[1],brand:a[2],x:+a[3]+260,z:18-(+a[4]),face:a[5]});return out}

function run(){const J=convert();const S=loadEdges();const res=[];
 for(const F of J.floors){const D=S[parseInt(F.name)-1];res.push({floor:F.name,label:F.label,...floorCheck(F,D)})}
 return{J,res,signs:upperSigns()}}

function toMd({res,signs}){const L=[];const p=s=>L.push(s);
 const all=res.flatMap(f=>f.rooms.map(r=>({...r,floor:f.floor})));const bad=all.filter(r=>!r.ok);
 const why=r=>r.fix.join(' · ');
 const sev=r=>r.ok?'-':r.fix.some(f=>f.startsWith('가운데 복도에 닿는 면이 없음'))?'큼':r.fix.every(f=>/약 [1-3] m 가운데 쪽으로/.test(f))?'작음':'중간';
 p('# a19 매장 정면 방향 검사 — 매장 앞이 가운데 복도를 보나');p('');
 p('만든 날: 2026-12-16 · 만든 이: Duet3 · a19(19.6) 평면 자료(lab/gpt/a19/packs/floor-*.js)로 검사 · a19 코드는 안 고침');p('');
 p('## 결론');p('');
 p(`1~17층 손님 매장 ${all.length}곳 중 **${bad.length}곳을 고쳐야 해요.** 가운데 복도를 제대로 보는 곳은 ${all.length-bad.length}곳이에요.`);p('');
 const k1=bad.filter(r=>r.fix.some(f=>f.startsWith('가운데 복도에 닿는 면이 없음'))).length,k2=bad.filter(r=>r.fix.some(f=>f.includes('막힌 벽'))).length,k3=bad.filter(r=>r.fix.some(f=>f.startsWith('주 입구가'))).length,k4=bad.filter(r=>r.fix.some(f=>f.includes('유리(쇼윈도)뿐'))).length,k5=bad.filter(r=>r.fix.some(f=>f==='들어갈 입구 없음')).length;
 {const c=k=>bad.filter(r=>sev(r)===k).length;p('| 공사 크기 | 매장 수 | 뜻 |');p('|---|---|---|');p(`| 큼 | ${c('큼')} | 가운데 복도에 아예 안 닿음 → 자리를 창고·직원 칸으로 바꾸거나 복도까지 넓힘 |`);p(`| 중간 | ${c('중간')} | 복도 면을 트거나, 입구를 새로 내거나, 멀리 옮김 |`);p(`| 작음 | ${c('작음')} | 같은 면에서 문만 1~3 m 가운데 쪽으로 밀면 됨 |`);p('');p('고칠 거리별로 나누면(한 매장이 두 가지에 걸리기도 함):');p('')}
 p('| 고칠 거리 | 매장 수 | 고치는 법 |');p('|---|---|---|');
 p(`| 가운데 복도에 아예 안 닿음 | ${k1} | 이 자리는 매장 말고 창고·직원 칸으로 바꾸거나, 복도까지 넓힘 |`);
 p(`| 복도에 닿긴 하는데 그 면이 막힌 벽 | ${k2} | 복도 면을 입구·쇼윈도로 틈 |`);
 p(`| 복도 면이 유리뿐(들어가는 입구는 딴 데) | ${k4} | 복도 쪽에 입구를 냄 |`);
 p(`| 주 입구가 승강기·짜투리·다른 매장 쪽 | ${k3} | 주 입구를 복도 쪽으로, 원래 쪽은 보조 문만 |`);
 p(`| 들어갈 입구가 아예 없음 | ${k5} | 복도 쪽에 입구부터 |`);
 p('');p('간판·마네킹·매대 방향은 a19 평면 자료에 없고 화면을 그릴 때 계산해서 정해요(8~10층 간판 10곳만 자리·방향이 적혀 있음, 아래 3장).');p('');
 p('## 1. 층마다 고쳐야 할 매장 수');p('');p('| 층 | 손님 매장 | 고쳐야 함 | 큼/중간/작음 | 그 매장들 | 가운데 복도 정한 방법 |');p('|---|---|---|---|---|---|');
 for(const f of res){const b=f.rooms.filter(r=>!r.ok);p(`| ${f.floor} | ${f.rooms.length} | ${b.length?'**'+b.length+'**':'0'} | ${['큼','중간','작음'].map(k=>b.filter(r=>sev(r)===k).length).join('/')} | ${b.map(r=>r.name).join(', ')||'-'} | ${f.rule} |`)}
 p('');p('## 2. 매장별 표');p('');
 p('- 복도 면 = 가운데 복도에 닿는 둘레 길이(트임 / 유리 / 벽, m). 주 입구 = 손님 문(트인 문·자동문·미닫이) 중 가장 넓은 쪽, 손님 문이 없으면 가장 길게 트인 쪽.');p('');
 for(const f of res){if(!f.rooms.length)continue;p(`### ${f.floor} ${f.label||''}`);p('');p('| 칸 | 매장 | 가운데 복도 면 (트임/유리/벽 m) | 주 입구 | 다른 쪽 트임 | 공사 | 판정 |');p('|---|---|---|---|---|---|---|');
  for(const r of f.rooms){const m=r.sides.main;const ms=m?`${m.len.toFixed(1)} (${m.open.toFixed(1)}/${m.glass.toFixed(1)}/${m.wall.toFixed(1)})`:'안 닿음';
   const mi=r.mainIn?`${KLABEL[r.mainIn]}(${r.how})`:'없음';
   p(`| ${r.id} | ${r.name} | ${ms} | ${mi} | ${r.note.join(', ')||'-'} | ${sev(r)} | ${r.ok?'복도 중심 OK':'**고쳐야 함** — '+why(r)} |`)}
  p('')}
 p('## 3. 간판 방향(자료 있는 곳만)');p('');
 if(signs.length){p('a19 retail-upper.js 의 8~10층 입구 간판 표(위치·방향). 다른 층 간판·마네킹·매대는 화면 그릴 때 매장 모양에서 계산 → **자료 없음**(19.7 화면에서 눈으로 확인).');p('');
  p('| 매장 | 간판 위치(x, z) | 간판 자리 바로 앞 | 판정 |');p('|---|---|---|---|');
  for(const s of signs){const fl=res.find(f=>f.rooms.some(r=>r.name===s.room));const c=fl?fl.draw.cls:null;let k='-';
   if(c){const cnt={};for(const [u,v] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]]){const q=c(s.x+u,s.z+v);cnt[q]=(cnt[q]||0)+1}k=['main','ev','scrap'].filter(q=>cnt[q]).sort((a,b)=>cnt[b]-cnt[a])[0]||Object.keys(cnt)[0]}
   p(`| ${fl?fl.floor+' ':''}${s.room} | ${s.x.toFixed(1)}, ${s.z.toFixed(1)} | ${KLABEL[k]||k} | ${k==='main'?'OK':'**복도 쪽으로 옮길 것**'} |`)}}
 else p('간판 자료 못 찾음.');
 p('');p('## 4. 읽는 법·한계');p('');
 p('- a19 평면 자료에는 **기둥 줄이 없어요.** 그래서 "가운데 복도"는 모양으로 정했어요: 가운데 뚫림이 있는 층은 뚫림 가장자리에서 7 m 안 복도, 없는 층은 폭 3 m 넘는 넓은 길. 층마다 쓴 방법은 1장 표 맨 끝 칸.');
 p('- 승강기·에스컬레이터에서 3 m 안의 복도 = 승강기 쪽, 나머지 좁은 복도 = 짜투리.');
 p('- 벽: 두께 0.08 m 넘는 벽 조각 = 막힌 벽, 두께가 마이너스인 조각 = 유리(쇼윈도). 벽 조각이 없는 경계 = 트임.');
 p('- 1~7층 바닥판은 a19에 없어 본판(docs/dept/floors.json) 것을 빌림(바깥선·뚫림이 같음).');
 p('- 다시 돌리기: `node lab/gpt/duet3/a19_매장정면.js --md lab/gpt/duet3/a19_매장정면검사.md`');
 return L.join('\n')+'\n'}

if(require.main===module){const a=process.argv.slice(2);const opt=k=>{const i=a.indexOf(k);return i<0?null:a[i+1]};
 const R=run();const md=opt('--md'),js=opt('--json'),png=opt('--png');
 if(md)fs.writeFileSync(md,toMd(R));
 if(js)fs.writeFileSync(js,JSON.stringify(R.res.map(f=>({floor:f.floor,rule:f.rule,rooms:f.rooms})),null,1));
 if(png){fs.mkdirSync(png,{recursive:true});for(const f of R.res){const {K,W,H,x0,z0,mainMask,cls}=f.draw;const rows=[];for(let j=0;j<H;j++){let s='';for(let i=0;i<W;i++){const c=cls(x0+(i+.5)*CS,z0+(j+.5)*CS);s+={main:'M',ev:'E',scrap:'s',shop:'#',back:'b',outside:' ',void:'.'}[c]}rows.push(s)}fs.writeFileSync(path.join(png,f.floor+'.txt'),rows.join('\n'))}}
 for(const f of R.res)console.log(f.floor,f.rule.slice(0,8),'매장',f.rooms.length,'고칠',f.rooms.filter(r=>!r.ok).length)}
module.exports={run,toMd};
