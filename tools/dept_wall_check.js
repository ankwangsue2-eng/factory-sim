// 벽 검사(광수 12/12 21:49 '왜 이런 문제가 있었는지 앞으로 매크로 통해서 제대로 해', 21:51 '벽이 문을 막고 있어 · 벽 라인이 이상해')
// 눈검사 직원 wcheck.js(저장소 밖)를 들여옴. dept_build 결과(nav.wseg = 벽 조각 [mx,mz,dx,dz,L,t], nav.doors)만 봄.
//  66 문 앞 벽 막음 0: 문 폭 × 양쪽 1.2 m 안으로 벽 몸통이 들어옴(문 줄 위 자기 양옆 벽은 문 폭 밖이라 안 걸림)
//  67 혼자 선 문틀 0: 문 양 끝(문 줄 따라 0.15 m 밖)에 벽이 없음
//  68 둥근 벽 이음 어긋남 0: 끝끼리 맞닿은 두 벽(사이 각 3~60°)의 이음 모서리가 맞지 않음(꺾임 홈·튀어나옴·틈)
//  69 문 앞 비움: 문 가운데 60% × 0.35~1.2 m(방 쪽)이 물건·설비로 35% 넘게 막힘 0
// 쓰기: node tools/dept_wall_check.js <층…> [--json] [--out 폴더]   · dept_geom_check.js가 check(nav)를 부름
const path=require('path');
function check(nav){
 const W=nav.wseg||[];const REG=nav.REG||[];
 const nm=id=>{if(id==='corridor')return '복도';const o=REG.find(o=>o.id===id);return o?(o.n||id):id};
 const regAt=(x,z)=>{const i=Math.floor((x-nav.x0)/nav.cs),j=Math.floor((z-nav.z0)/nav.cs);if(i<0||j<0||i>=nav.W||j>=nav.H)return -2;return nav.reg[j*nav.W+i]};
 const rn=ix=>ix>=0&&REG[ix]?(REG[ix].n||REG[ix].id):ix===-2?'밖':'?';
 const segs=W.map(([mx,mz,dx,dz,L,t],i)=>({i,mx,mz,dx,dz,L,t,a:[mx-dx*L/2,mz-dz*L/2],b:[mx+dx*L/2,mz+dz*L/2]}));
 const inRect=(p,w,ex=0,et=0)=>{const vx=p[0]-w.mx,vz=p[1]-w.mz;return Math.abs(vx*w.dx+vz*w.dz)<=w.L/2+ex&&Math.abs(-vx*w.dz+vz*w.dx)<=w.t/2+et};
 const grid=new Map();for(const w of segs){const x0=Math.min(w.a[0],w.b[0])-1,x1=Math.max(w.a[0],w.b[0])+1,z0=Math.min(w.a[1],w.b[1])-1,z1=Math.max(w.a[1],w.b[1])+1;for(let x=Math.floor(x0/2);x<=Math.floor(x1/2);x++)for(let z=Math.floor(z0/2);z<=Math.floor(z1/2);z++){const k=x+','+z;(grid.get(k)||grid.set(k,[]).get(k)).push(w)}}
 const near=(x,z)=>{const s=new Set();for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=grid.get((Math.floor(x/2)+a)+','+(Math.floor(z/2)+b));if(l)for(const w of l)s.add(w)}return[...s]};
 const doors=(nav.doors||[]).filter(d=>!d.skip&&d.dir);
 const out={walls:segs.length,doors:doors.length,A:[],B:[],F:[],J:[],bends:0};
 // 66(트인 입구 ow 뺌 — 문 물체 없음)
 for(const d of doors){if(d.ow)continue;const [dx,dz]=d.dir,nx=-dz,nz=dx;const hits=new Map();
  for(let s=-1;s<=1;s+=2)for(let v=.15;v<=1.2;v+=.1)for(let u=-d.w/2+.08;u<=d.w/2-.08;u+=.1){const p=[d.p[0]+dx*u+nx*v*s,d.p[1]+dz*u+nz*v*s];for(const w of near(p[0],p[1]))if(inRect(p,w)){const h=hits.get(w.i)||{w,min:9,cnt:0};h.min=Math.min(h.min,v);h.cnt++;hits.set(w.i,h)}}
  for(const h of hits.values())if(h.cnt>=2)out.A.push({names:nm(d.a)+' ↔ '+nm(d.b),p:d.p.map(v=>+(+v).toFixed(2)),w:d.w,wall:[+h.w.mx.toFixed(2),+h.w.mz.toFixed(2)],wallLen:+h.w.L.toFixed(2),dist:+h.min.toFixed(2)})}
 // 69
 {const {x0,z0,cs,W:GW,H:GH,code}=nav;for(const d of doors){const [dx,dz]=d.dir,nx=-dz,nz=dx;for(const s of [1,-1]){let tot=0,bl=0;for(let v=.35;v<=1.2;v+=.125)for(let u=-d.w*.3;u<=d.w*.3;u+=.125){const px=d.p[0]+dx*u+nx*v*s,pz=d.p[1]+dz*u+nz*v*s;const i=Math.floor((px-x0)/cs),j=Math.floor((pz-z0)/cs);if(i<0||j<0||i>=GW||j>=GH)continue;tot++;if(code[j*GW+i]===1)bl++}
  const side=rn(regAt(d.p[0]+nx*.6*s,d.p[1]+nz*.6*s));if(tot&&bl/tot>.35&&side!=='밖'&&!/막음/.test(side))out.B.push({names:nm(d.a)+' ↔ '+nm(d.b),p:d.p.map(v=>+(+v).toFixed(2)),w:d.w,sideRoom:side,blocked:+(bl/tot).toFixed(2)})}}}
 // 67(트인 입구 ow = 벽 없는 경계라 뺌)
 for(const d of doors){if(d.ow)continue;const [dx,dz]=d.dir;for(const s of [-1,1]){const p=[d.p[0]+dx*(d.w/2+.15)*s,d.p[1]+dz*(d.w/2+.15)*s];let ok=false;for(const w of near(p[0],p[1]))if(inRect(p,w,.05,.1)){ok=true;break}
  if(!ok)out.F.push({names:nm(d.a)+' ↔ '+nm(d.b),p:d.p.map(v=>+(+v).toFixed(2)),w:d.w,end:s,jamb:p.map(v=>+v.toFixed(2))})}}
 // 68 이음: 가운데 줄 끝끼리 맞닿은 두 벽(사이 각 3~60° = 둥근 벽 조각) — 끝면 모서리 둘이 서로 맞거나(0.03 m) 상대 벽 몸통 안에 묻혀야 함(꺾임 홈·턱·튀어나옴·틈 0). 꺾음 맞춤(nav.wseg 7~10번째 = 끝 모서리 밀기)까지 셈
 const mt=i=>{const r=W[i];return r.length>=10?[r[6],r[7],r[8],r[9]]:[0,0,0,0]};
 const endFace=(w,end)=>{const m=mt(w.i),nx=-w.dz,nz=w.dx,k=w.t/2,h=w.L/2;const r_=end?m[2]:m[0],l_=end?m[3]:m[1],u=end?h:-h;return[[w.mx+w.dx*(u+r_)-nx*k,w.mz+w.dz*(u+r_)-nz*k],[w.mx+w.dx*(u+l_)+nx*k,w.mz+w.dz*(u+l_)+nz*k]]};
 const inQ=(p,w)=>{/* 꺾음 맞춘 사다리꼴 안 */const m=mt(w.i),vx=p[0]-w.mx,vz=p[1]-w.mz,u=vx*w.dx+vz*w.dz,v=-vx*w.dz+vz*w.dx,k=w.t/2,h=w.L/2;if(Math.abs(v)>k+.01)return false;const f=(v+k)/(2*k);const lo=-h+m[0]+(m[1]-m[0])*f,hi=h+m[2]+(m[3]-m[2])*f;return u>=lo-.01&&u<=hi+.01};
 const sd=(a,b,c,d)=>{const ds=(p,q,r)=>{const vx=r[0]-q[0],vz=r[1]-q[1],L=vx*vx+vz*vz||1e-9;let t=((p[0]-q[0])*vx+(p[1]-q[1])*vz)/L;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-q[0]-vx*t,p[1]-q[1]-vz*t)};return Math.min(ds(a,c,d),ds(b,c,d),ds(c,a,b),ds(d,a,b))};
 const seen=new Set();
 for(const w of segs)for(const end of [0,1]){const P=endFace(w,end);const e=end?w.b:w.a;for(const o of near(e[0],e[1])){if(o===w)continue;const c=Math.abs(w.dx*o.dx+w.dz*o.dz);const ang=Math.acos(Math.min(1,c))*180/Math.PI;if(ang>=60)continue;
   for(const f of [0,1]){const Q=endFace(o,f);const fo=f?o.b:o.a;if(Math.hypot(fo[0]-e[0],fo[1]-e[1])>=.08||ang<=3)continue;/* 가운데 줄 끝끼리 맞닿은 꺾임 이음(둥근 벽 조각) */
    const key=Math.min(w.i,o.i)+'_'+Math.max(w.i,o.i);if(seen.has(key))continue;seen.add(key);out.bends++;
    const okP=p=>Q.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.03)||inQ(p,o);const okQ=q=>P.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<.03)||inQ(q,w);
    if(!(P.every(okP)&&Q.every(okQ))){let gap=0;for(const p of [...P])gap=Math.max(gap,Math.min(...Q.map(q=>Math.hypot(p[0]-q[0],p[1]-q[1]))));out.J.push({p:e.map(v=>+v.toFixed(2)),ang:+ang.toFixed(1),gap:+gap.toFixed(3),t:[w.t,o.t]})}}}}
 return out}
function rows(r){const S=k=>r[k].length,ex=(k,f)=>r[k].slice(0,5).map(f).join(' / ');return[
 ['66','문 앞 벽 막음 0(문 폭 × 양쪽 1.2 m 안 벽 몸통)',!S('A'),S('A')?S('A')+'곳 — '+ex('A',x=>`${x.names}(${x.p}) 벽 ${x.wallLen} m가 ${x.dist} m 앞`):`문 ${r.doors}개 모두 앞 비움`],
 ['67','혼자 선 문틀 0(문 양 끝에 벽 붙음)',!S('F'),S('F')?S('F')+'곳 — '+ex('F',x=>`${x.names}(${x.p}) ${x.end<0?'앞':'뒤'} 끝`):'문틀 모두 양옆 벽'],
 ['68','둥근 벽 이음 어긋남 0(조각 끝 모서리 맞음)',!S('J'),S('J')?S('J')+'곳/이음 '+r.bends+' — '+ex('J',x=>`(${x.p}) ${x.ang}° 틈 ${x.gap} m`):`둥근 이음 ${r.bends}곳 모두 맞음`],
 ['69','문 앞 비움(문 앞 0.35~1.2 m 물건·설비 막힘 35% 넘는 문 0)',!S('B'),S('B')?S('B')+'곳 — '+ex('B',x=>`${x.names}(${x.p}) ${x.sideRoom} 쪽 ${Math.round(x.blocked*100)}%`):'문 앞 모두 비움']]}
/* 평면 확인 목록(tools/dept_wall_plan.json) — 적힌 것은 X 대신 '평면 확인' */
function planRows(n,r){let P=[];try{P=(JSON.parse(require('fs').readFileSync(path.join(__dirname,'dept_wall_plan.json'),'utf8'))[n])||[]}catch(e){}
 const hit=(code,x)=>P.find(e=>e.검사.includes(code)&&(!e.문||e.문===x.names)&&Math.hypot(e.p[0]-x.p[0],e.p[1]-x.p[1])<1.6);
 const map={'66':'A','67':'F','68':'J','69':'B'};const known={};const left={};for(const [c,k] of Object.entries(map)){known[c]=r[k].filter(x=>hit(c,x));left[c]=r[k].filter(x=>!hit(c,x))}
 const r2=Object.assign({},r);for(const [c,k] of Object.entries(map))r2[k]=left[c];const R=rows(r2);
 for(const x of R){const k=known[x[0]].length;if(k)x[3]+=` · 평면 확인 ${k}곳(tools/dept_wall_plan.json)`}return R}
module.exports={check,rows,planRows};
if(require.main===module){const fs=require('fs');global.window=global;const ROOT=path.join(__dirname,'..');const T=require(path.join(ROOT,'vendor','three.min.js'));
 for(const f of ['dept_park.js','dept_food.js','dept_1f.js','dept_b1back.js','dept_b1fire.js','dept_b1staff.js','dept_b1store.js'])try{require(path.join(ROOT,f))}catch(e){}
 const DB=require(path.join(ROOT,'dept_build.js'));const a=process.argv.slice(2);const js=a.includes('--json');const oi=a.indexOf('--out');const od=oi>=0?a[oi+1]:null;const names=a.filter((x,i)=>x!=='--json'&&x!=='--out'&&a[i-1]!=='--out');let fail=0;const all={};
 for(const n of names){eval(fs.readFileSync(path.join(ROOT,'dept',n+'.js'),'utf8'));const F=window.DEPT_FLOORS[n];const r=check(DB.build(T,F,{}).nav);const R=planRows(n,r);all[n]={counts:{A:r.A.length,F:r.F.length,J:r.J.length,B:r.B.length,bends:r.bends},rows:R};if(R.some(x=>!x[2]))fail++;
  if(od)fs.writeFileSync(path.join(od,n+'_wall.json'),JSON.stringify(r,null,1));
  if(!js){console.log(`== ${n} 벽 검사 (벽 ${r.walls} · 문 ${r.doors})`);for(const x of R)console.log(`  ${x[2]?'O':'X'} ${x[0]} ${x[1]} — ${x[3]}`)}}
 if(js)process.stdout.write(JSON.stringify(all));process.exit(fail?1:0)}
