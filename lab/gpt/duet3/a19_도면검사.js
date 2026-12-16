// ChatGPT 판(lab/gpt/a19) 평면으로 도면 검사 4가지(tools/dept_check2.js 6개 검사)를 돌림 — a19 코드는 안 고침, 읽기만.
// 쓰는 법: node lab/gpt/duet3/a19_도면검사.js [--md lab/gpt/duet3/a19_도면검사.md] [--json 파일]
// 자료: lab/gpt/a19/packs/floor-1F.js … floor-17F.js (window.sectionFloors12[층-1] = {name, zones, cores, doors, plate?})
//  - zones·cores·plate = a19 평면 좌표(x, y) → 게임 좌표(x+260, 18-y) (확인: 16층 바닥판 4~76 × 57.75~78 → 264~336 × -60~-39.75, 2층 해외 명품 A 꼭짓점이 floors.json 2F-01과 같음)
//  - doors = 이미 게임 좌표 [x, z, 방향(rad), 폭, 종류]. 양쪽 방 이름이 없어서, 문 양옆 0.3~1.2 m 점이 어느 방에 드는지로 짝을 붙임.
//  - 1~7층은 a19 자료에 바닥판(plate)이 없음(건물 바깥선을 코드가 따로 그림) → 같은 층 docs/dept/floors.json 바닥판을 빌려 씀(건물 바깥선은 본판과 같음).
//  - 방화구획(fire_zones)·방화셔터 선(features) 자료는 a19 층 자료에 없음 → 5번은 "자료 없음"으로 나옴.
//  - 지하층(B1~B5)·옥상은 a19가 다른 꼴(levels/·B1/·B5/)이라 이번엔 1~17층만.
// 검사 자체는 tools/dept_check2.js 를 그대로 씀(읽는 파일만 바꿔 끼움). 결과는 경고만.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..','..');
const A19=path.join(ROOT,'lab','gpt','a19','packs');
const MAIN=path.join(ROOT,'docs','dept','floors.json');
const T=([x,y])=>[+(x+260).toFixed(4),+(18-y).toFixed(4)];
const ringArea=r=>{let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[j][0]+r[i][0])*(r[j][1]-r[i][1]);return Math.abs(a)/2};
const pip=(x,z,r)=>{let on=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[u,v]=r[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)on=!on}return on};
const inPoly=(x,z,P)=>P.some(p=>pip(x,z,p.outer)&&!(p.holes||[]).some(h=>pip(x,z,h)));
const polyArea=ps=>ps.reduce((s,p)=>s+ringArea(p.outer)-(p.holes||[]).reduce((t,h)=>t+ringArea(h),0),0);

function loadA19(){global.window=global.window||{};window.sectionFloors12=[];
 for(let f=1;f<=17;f++){const p=path.join(A19,`floor-${f}F.js`);if(fs.existsSync(p))require(p)}
 return window.sectionFloors12}

// 바닥판 고리 여러 개 → 안에 든 고리는 구멍으로
function platePolys(rings){const W=rings.map(r=>r.map(T));const out=[];
 W.forEach((r,i)=>{const inside=W.some((o,j)=>j!==i&&ringArea(o)>ringArea(r)&&r.every(q=>pip(q[0],q[1],o)));if(!inside)out.push({outer:r,holes:[]})});
 W.forEach((r,i)=>{const host=out.find(o=>o.outer!==r&&ringArea(o.outer)>ringArea(r)&&r.every(q=>pip(q[0],q[1],o.outer)));if(host)host.holes.push(r)});return out}

const CAT={lux:'shop',cos:'shop',jew:'shop',shop:'shop',fnb:'fnb',culture:'culture',service:'service',lobby:'service',queue:'lobby',wc:'wc',void:'void',mech:'mech',shaft:'mech',outdoor:'outdoor',staff:'staff',store:'store',dock:'dock'};

function convert(){const S=loadA19();const M=JSON.parse(fs.readFileSync(MAIN,'utf8'));const mainBy=new Map(M.floors.map(f=>[f.name,f]));
 const floors=[];const notes=[];
 for(let f=1;f<=17;f++){const D=S[f-1];if(!D||!D.zones)continue;const name=f+'F';
  const plate=D.plate?platePolys(D.plate):(mainBy.get(name)||{}).plate;if(!D.plate)notes.push(`${name} 바닥판 = 본판 floors.json 것 빌림`);
  let cin=0;
  const rooms=D.zones.map(([k,nm,rings],i)=>{const poly=[{outer:rings[0].map(T),holes:rings.slice(1).map(r=>r.map(T))}];const cat=CAT[k]||k;
   const label=nm||(k==='culture'?`영화관 관 ${++cin}(이름 없음)`:k==='void'?'뚫림(이름 없음)':`(이름 없음 ${k})`);
   return{id:`${name}-${String(i+1).padStart(2,'0')}`,name:label,use:label,cat,nowalk:false,outdoor:k==='outdoor',void:k==='void',queue:k==='queue',area:+polyArea(poly).toFixed(1),poly,a19cat:k}});
  const cm=new Map();for(const [kind,cid,nm,ring] of D.cores){if(!cm.has(cid))cm.set(cid,{id:cid,parts:[]});const poly=[{outer:ring.map(T),holes:[]}];cm.get(cid).parts.push({name:nm,kind,poly,area:+polyArea(poly).toFixed(1),service:'',stops_here:true})}
  const cores=[...cm.values()];
  // 문 짝 붙이기: 작은 칸부터(겹치면 작은 쪽이 이김 — a19 section12 cells18과 같은 순서)
  const cells=[...rooms.map(r=>({id:r.id,poly:r.poly,area:r.area,walk:!r.void})),...cores.flatMap(c=>c.parts.map(p=>({id:c.id+'.'+p.name,poly:p.poly,area:p.area,walk:true})))].sort((a,b)=>a.area-b.area);
  const regionAt=(x,z)=>{for(const c of cells)if(inPoly(x,z,c.poly))return c.id;return plate&&inPoly(x,z,plate)?'corridor':'outside'};
  const doors=[];let lost=0;
  for(const [x,z,rot,w,type] of D.doors){const nx=-Math.sin(rot),nz=Math.cos(rot);/* a19 section12 at(x,y,a,0,v) 과 같은 옆 방향 */const side=s=>{let first=null;for(const d of [.3,.5,.8]){const r=regionAt(x+s*nx*d,z+s*nz*d);if(!first)first=r;if(r!=='corridor')return r}return first||'outside'};/* 벽 두께 틈에 걸린 '복도'보다 안쪽 방을 먼저 */
   const a=side(1),b=side(-1);if(a===b){lost++;continue}doors.push({a,b,pos:[x,z],w,node:null,type})}
  // 트인 매장 = 손님 방 둘레 중 벽(edges, 유리 포함)이 없고 바로 밖이 복도인 길이가 1.5 m 이상
  // a19 벽 조각 = [가운데 x, z, 방향 a, 길이 L, 두께] — 끝점 = 가운데 ± L/2·(cos a, -sin a) (a19 src/access18.py 와 같은 꼴)
  const segs=D.edges.map(([X,Z,A,L])=>{const c=Math.cos(A),s=Math.sin(A);return[[X-c*L/2,Z+s*L/2],[X+c*L/2,Z-s*L/2]]});
  const segD=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],LL=dx*dx+dz*dz;let t=LL?((p[0]-a[0])*dx+(p[1]-a[1])*dz)/LL:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz)};
  const walled=p=>segs.some(([a,b])=>segD(p,a,b)<.3);
  for(const r of rooms){if(!['shop','fnb','culture','service'].includes(r.cat))continue;let free=0;const ring=r.poly[0].outer;
   for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
    for(let t=.25;t<L;t+=.5){const p=[a[0]+ux*t,a[1]+uz*t];if(walled(p))continue;
     const o1=regionAt(p[0]-uz*.6,p[1]+ux*.6),o2=regionAt(p[0]+uz*.6,p[1]-ux*.6);if(o1==='corridor'||o2==='corridor')free+=.5}}
   r.open=free>=1.5;r.openLen=free}
  if(lost)notes.push(`${name} 문 ${D.doors.length}개 중 ${lost}개는 양쪽이 같은 칸으로 읽혀 뺌`);
  floors.push({name,label:D.name,title:D.name,y:D.h,h:D.rise,plate,rooms,doors,cores,fire_zones:[],corridors:[],graph:{edges:[]},bridges:[],features:[],keep_clear:[]})}
 return{version:'a19',note:'lab/gpt/a19 packs/floor-*.js에서 만든 검사용 자료(Duet3)',floors,notes}}

if(require.main===module){const a=process.argv.slice(2);const opt=k=>{const i=a.indexOf(k);if(i<0)return null;const v=a[i+1];a.splice(i,2);return v};
 const md=opt('--md'),js=opt('--json');
 const J=convert();const rf0=fs.readFileSync.bind(fs);
 // 비교용: 본판 결과 먼저(바꿔 끼우기 전)
 let main=null;if(md){/* 본판은 따로 돌림(검사 도구가 샤프트 줄기를 한 번만 계산해 둬서 같은 프로세스면 섞임) */const tmp=path.join(require('os').tmpdir(),'duet3_main_check.json');require('child_process').execFileSync(process.execPath,[path.join(ROOT,'tools','dept_check2.js'),'--json',tmp],{stdio:'ignore'});main=JSON.parse(rf0(tmp,'utf8'));main=main.res||main}
 // dept_check2.js 가 읽는 파일만 바꿔 끼움(그 파일은 안 고침): floors.json → a19 자료, 3D 보정 문(dept/<층>.js)은 본판 것이라 안 씀
 const SRC=path.join(ROOT,'docs','dept','floors.json');const rf=fs.readFileSync,ex=fs.existsSync;
 fs.readFileSync=function(p,...r){if(path.resolve(String(p))===SRC)return JSON.stringify(J);return rf.call(fs,p,...r)};
 fs.existsSync=function(p){if(/[\\/]dept[\\/][^\\/]+\.js$/.test(String(p)))return false;return ex.call(fs,p)};
 const C=require(path.join(ROOT,'tools','dept_check2.js'));
 const t0=Date.now();const cl2=console.log;console.log=()=>{};const res=C.runAll([],null);console.log=cl2;fs.readFileSync=rf;fs.existsSync=ex;
 for(const n of J.notes)console.log('참고: '+n);
 if(js)fs.writeFileSync(js,JSON.stringify({res,notes:J.notes},null,1));
 if(md)fs.writeFileSync(md,require('./a19_표.js').toMd(res,J,C.CHECKS,main));
 console.log(`(a19 ${res.length}개 층, ${((Date.now()-t0)/1000).toFixed(1)} 초 — 경고만)`)}
module.exports={convert};
