#!/usr/bin/env node
// 주차장 하루(D46) 층 자료 뽑기: lab/gpt/a26/packs 의 지하 2~5층 → lab/people/data/cars_floor.json
// 쓰는 법: node tools/cars_floor.cjs            (자료를 다시 만든다)
//          node tools/cars_floor.cjs --out 다른파일.json
// 하는 일: ① 주차 칸·차로·램프·보행로·횡단보도·로비 문을 추리고 ② 칸마다 들어가고 나오는 곡선을
//          기둥·벽·옆 칸과 안 닿는지 0.1 m 바둑판으로 재서 고른다. 바깥 부품은 쓰지 않는다.
const fs=require('fs'),path=require('path'),vm=require('vm')
const ROOT=path.join(__dirname,'..'),PACK=path.join(ROOT,'lab/gpt/a26/packs/')
const at=process.argv.indexOf('--out'),OUT=at>0?process.argv[at+1]:path.join(ROOT,'lab/people/data/cars_floor.json')
const PK=new Function(fs.readFileSync(path.join(ROOT,'lab/people/src/cars.js'),'utf8')+'\nreturn PARKING')()
// 층마다 따로 돌려 합친다(네 층 같이, 약 30초)
if(require.main===module&&!process.env.FLOOR){
 const os=require('os'),{spawn}=require('child_process'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'cars-'))
 const run=f=>new Promise((ok,no)=>{const c=spawn(process.execPath,[__filename],{env:{...process.env,FLOOR:f,PART:path.join(dir,f+'.json')},stdio:'inherit'});c.on('close',v=>v?no(Error(f+' 실패')):ok())})
 Promise.all(['B2','B3','B4','B5'].map(run)).then(()=>{let all=null
  for(const f of ['B2','B3','B4','B5']){const d=JSON.parse(fs.readFileSync(path.join(dir,f+'.json')));all??={...d,floors:{}};all.floors[f]=d.floors[f]}
  fs.writeFileSync(OUT,JSON.stringify(all));console.log('저장:',path.relative(ROOT,OUT),(fs.statSync(OUT).size/1024).toFixed(0)+' KB')
 }).catch(e=>{console.error(e.message);process.exit(1)})
 return
}
const {KINDS,span,trim90,CORNER,trace,manoeuvre,stallPose}=PK
const w={console};w.window=w;const ctx=vm.createContext(w)
for(const f of ['parking.js','B2.js','B3.js','B4.js','B5.js'])vm.runInContext(fs.readFileSync(PACK+f,'utf8'),ctx,{filename:f})
w.rampFit26(w.DEPT_FLOORS)
const FL=['B2','B3','B4','B5'],SRC=JSON.parse(JSON.stringify(Object.fromEntries(FL.map(k=>[k,w.DEPT_FLOORS[k]]))))
const r3=v=>Math.round(v*1000)/1000,ring=p=>typeof p[0][0]==='number'?p:ring(p[0])
const box=q=>{const x=q.map(a=>a[0]),z=q.map(a=>a[1]);return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]}

// ── 램프 ──
const ramps={}
for(const k of FL)for(const r of SRC[k].park.rampList)ramps[r.id]??={id:r.id,way:r.way,lo:r.lo,hi:r.hi,pts:r.pts.map(p=>p.map(r3))}
const CHAIN={down:['IN','D23','D34','D45'],up:['U54','U43','U32','OUT']}

// ── 0.1 m 바둑판 ──
const G=.1,GX=238,GZ=-94,NX=1400,NZ=1700
const gi=(x,z)=>Math.floor((x-GX)/G)+NX*Math.floor((z-GZ)/G)
function fill(g,poly,v){
 const [x0,z0,x1,z1]=box(poly)
 for(let j=Math.max(0,Math.floor((z0-GZ)/G));j<Math.min(NZ,Math.ceil((z1-GZ)/G));j++){
  const z=GZ+(j+.5)*G,xs=[]
  for(let i=0,k=poly.length-1;i<poly.length;k=i++){const a=poly[i],b=poly[k];if((a[1]>z)!==(b[1]>z))xs.push(a[0]+(z-a[1])*(b[0]-a[0])/(b[1]-a[1]))}
  xs.sort((a,b)=>a-b)
  for(let q=0;q+1<xs.length;q+=2)for(let i=Math.max(0,Math.ceil((xs[q]-GX)/G-.5));i<Math.min(NX,Math.ceil((xs[q+1]-GX)/G-.5));i++)g[i+NX*j]=v
 }
}
const quad=(a,b,h)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/L*h,v=(b[1]-a[1])/L*h;return [[a[0]-v,a[1]+u],[b[0]-v,b[1]+u],[b[0]+v,b[1]-u],[a[0]+v,a[1]-u]]}
// 램프 끝에서 30 m까지를 그 층에 붙여 그린다
function rampNear(r,floor){
 const p=r.lo===floor&&r.hi===floor?r.pts:((r.way==='down')===(r.lo===floor))?[...r.pts].reverse():r.pts
 const out=[p[0]];let s=0
 for(let i=1;i<p.length&&s<30;i++){s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);out.push(p[i])}
 return out
}

const data={v:1,floors:{},ramps:Object.values(ramps),chain:CHAIN},report=[]
for(const key of FL){if(process.env.FLOOR&&process.env.FLOOR!==key)continue
 const f=SRC[key],p=f.park,out=data.floors[key]={y:f.y}
 // 차가 못 가는 것: 방·코어·섬·기둥
 const solid=[]
 for(const r of f.rooms)if(r.c!=='parking')for(const q of r.p)solid.push(ring(q))
 for(const c of f.cores)for(const t of c.parts)for(const q of t.p)solid.push(ring(q))
 for(const q of p.islands)solid.push(ring(q))
 const cols=p.cols.map(ring).map(box)
 const near=p.rampList.filter(r=>r.lo===key||r.hi===key).map(r=>rampNear(ramps[r.id],key))
 const g=new Uint8Array(NX*NZ).fill(1)
 for(const q of p.floor)fill(g,ring(q),0)
 for(const q of near)for(let i=1;i<q.length;i++){fill(g,quad(q[i-1],q[i],5.3),0);const c=q[i];fill(g,Array.from({length:24},(_,k)=>[c[0]+5.3*Math.cos(k*Math.PI/12),c[1]+5.3*Math.sin(k*Math.PI/12)]).map(a=>a),0)}
 // 램프 끝 바깥으로 번진 둥근 부분은 바닥이 아니면 다시 막는다
 for(const q of near){const a=q[0],b=q[1],L=Math.hypot(a[0]-b[0],a[1]-b[1]),u=[(a[0]-b[0])/L,(a[1]-b[1])/L]
  const cap=quad([a[0],a[1]],[a[0]+u[0]*6,a[1]+u[1]*6],6),t=new Uint8Array(NX*NZ);for(const s of p.floor)fill(t,ring(s),1)
  const m=new Uint8Array(NX*NZ);fill(m,cap,1);for(let i=0;i<g.length;i++)if(m[i]&&!t[i]&&!near.some(o=>o!==q&&o.some((c,k)=>k&&Math.hypot(c[0]-(GX+(i%NX+.5)*G),c[1]-(GZ+(Math.floor(i/NX)+.5)*G))<5.2)))g[i]=1}
 // 램프 옆벽(문처럼 트인 2.3 m 는 뺀다)
 for(const q of near)for(const side of [-5.4,5.4]){
  let s=0;for(let i=1;i<q.length;i++){const L=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]),u=[(q[i][0]-q[i-1][0])/L,(q[i][1]-q[i-1][1])/L];s+=L;if(s<2.3+L*.5)continue
   const o=a=>[a[0]-u[1]*side,a[1]+u[0]*side];fill(g,quad(o(q[i-1]),o(q[i]),.1),1)}}
 for(const q of solid)fill(g,q,1)
 for(const b of cols)fill(g,[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]],1)
 out.grid=g

 // 차로: 같은 줄 위 일방통행 한 가닥 = line
 const lines=out.lines=p.oneway.filter(l=>!(key==='B2'&&(l[0][1]<-75||l[1][1]<-75||l[0][0]===305.11))).map(l=>{
  const [a,b]=l,L=Math.hypot(b[0]-a[0],b[1]-a[1]);return {x:a[0],z:a[1],ux:Math.round((b[0]-a[0])/L),uz:Math.round((b[1]-a[1])/L),L:r3(L)}})
 if(key!=='B2')for(const l of [...lines]){
  if(l.x===340.4&&!l.ux)l.x=340.2                                    // 남쪽 끝 좁은 곳(차로 337.75~341.2)에서 보행로를 안 밟게 0.2 m
  if(l.x===282.3&&!l.ux){l.L=r3(5.5-l.z);lines.push({x:279.3,z:5.5,ux:0,uz:1,L:43.7})}   // z 5.5 아래 차로는 276.4~282.2 라 가운데가 279.3
 }

 // 칸
 const raw=p.stalls.map(s=>{const b=box(ring(s.p)),fx=s.face[0],fz=s.face[1],dx=b[2]-b[0],dz=b[3]-b[1]
  return {id:s.posted,t:s.t||'',x:r3((b[0]+b[2])/2),z:r3((b[1]+b[3])/2),w:r3(fx?dz:dx),d:r3(fx?dx:dz),fx,fz,b}})
 if(key==='B2')for(const v of p.dropoff1910){const b=v.bb
  if(+v.id.slice(1)>=5)raw.push({id:v.id,t:'승차',x:r3((b[0]+b[2])/2),z:r3((b[1]+b[3])/2),w:2.5,d:5.5,fx:-1,fz:0,b})}
 const occ=new Int16Array(NX*NZ)
 raw.forEach((s,i)=>{s.sx=s.fz;s.sz=-s.fx;const h=Math.min(s.w/2-.05,.82+(s.t==='경차'?0:.17)),a=s.d/2-.1
  fill(occ,[[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>[s.x+s.fx*a*u+s.sx*h*v,s.z+s.fz*a*u+s.sz*h*v]),i+1)})
 // 옆 자리: 이웃 칸 번호 또는 벽까지 빈 거리
 raw.forEach((s,i)=>{s.side=[1,-1].map(q=>{
  const px=s.x+s.sx*q*(s.w/2+.9),pz=s.z+s.sz*q*(s.w/2+.9),n=occ[gi(px,pz)]-1
  if(n>=0&&n!==i&&raw[n].fx===s.fx&&raw[n].fz===s.fz)return {n}
  let free=1.5
  for(let e=-1.5;e<=2.4;e+=.3)for(let r=0;r<1.5;r+=.1){const k=gi(s.x+s.fx*e+s.sx*q*(s.w/2+r+.05),s.z+s.fz*e+s.sz*q*(s.w/2+r+.05));if(g[k]||(occ[k]&&occ[k]!==i+1)){free=Math.min(free,r);break}}
  return {free:r3(free)}})})
 // 한쪽이 벽이면 문 열 자리를 위해 벽에서 조금 떨어져 세운다(이웃 칸을 잴 때도 그 자리로)
 for(const s of raw){const wall=s.side.map(q=>q.n===undefined&&q.free<.35);s.lat=r3(wall[0]===wall[1]?0:(wall[0]?-.12:.12)*(s.w>2.6?1:.6))}
 occ.fill(0)
 raw.forEach((s,i)=>{const h=Math.min(s.w/2-.03,s.t==='경차'?.84:.99),a=s.d/2-.1
  fill(occ,[[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>[s.x+s.fx*a*u+s.sx*(h*v+s.lat),s.z+s.fz*a*u+s.sz*(h*v+s.lat)]),i+1)})
 // 네모가 막힌 곳에 닿는가
 function hits(x,z,h,kind,mg,own){
  const k=KINDS[kind],a=k.w/2+mg,f=k.l-k.ro+mg,b=k.ro+mg,s=Math.sin(h),c=Math.cos(h)
  const test=(u,v)=>{const q=gi(x+c*u+s*v,z-s*u+c*v);return g[q]||(occ[q]&&occ[q]!==own)}
  const nl=Math.ceil((f+b)/.14),nw=Math.ceil(2*a/.14)
  for(let i=0;i<=nl;i++){const v=-b+(f+b)*i/nl;if(test(a,v)||test(-a,v))return true}
  for(let i=1;i<nw;i++){const u=-a+2*a*i/nw;if(test(u,f)||test(u,-b))return true}
  return false
 }
 out.hits=hits
 let dead=[0,0,0,0];if(process.env.FAST)raw.length=0
 const deg=Math.PI/180
 raw.forEach((s,i)=>{
  s.gapF=.12;s.way=[]   // 이웃 칸은 가장 넓은 차(1.9 m)가 서 있다고 보고 잰다
  const lat=s.lat
  const cand=lines.map((l,j)=>({l,j,q:(l.x-s.x)*s.fx+(l.z-s.z)*s.fz-s.d/2,a:(s.x-l.x)*l.ux+(s.z-l.z)*l.uz}))
   .filter(c=>Math.abs(c.l.ux*s.fx+c.l.uz*s.fz)<.1&&c.q>1.2&&c.q<8.5&&c.a>-9&&c.a<c.l.L+9).sort((a,b)=>a.q-b.q).slice(0,2)
  for(let kind=0;kind<4;kind++){
   if(s.t==='경차'&&kind)continue
   let any=false
   for(const c of cand)for(const m of [0,1]){
    let best=null
    for(const mg of [.32,.22,.15,.1]){
     if(best)break
     const [px,pz,ph]=stallPose(s,kind,m,lat);if(hits(px,pz,ph,kind,Math.min(mg,.1),i+1))break
     for(let t=0;t<=48;t+=6)for(const a of t?[.3,1.2,2.4,4]:[0])for(const dr of [0,.35,.9,1.8]){
      const q={t:t*deg,a,r:KINDS[kind].r0+dr,lat},v=manoeuvre(s,kind,m,q,c.l);if(!v)continue
      if(!m&&v.len>17.5)continue
      const score=v.len+t*.06-dr*.4;if(best&&score>=best.score)continue
      let ok=true
      for(let e=0;e<v.n&&ok;e++){if(v.S[e]<.7&&mg>.1&&hits(v.X[e],v.Z[e],v.H[e]+(m?0:Math.PI),kind,.1,i+1))ok=false
       else if(v.S[e]>=.7&&hits(v.X[e],v.Z[e],v.H[e]+(m?0:Math.PI),kind,mg,i+1))ok=false}
      if(ok)best={score,mg,q,a:v.a}
     }
    }
    if(best){any=true;s.way.push([kind,m,c.j,Math.round(best.q.t/deg),best.q.a,r3(best.q.r),r3(best.a),best.mg])}
   }
   if(!any)dead[kind]++
  }
 })
 out.stalls=raw.map(({b,gapF,...s})=>s)
 report.push(`${key}: 칸 ${raw.length} · 못 쓰는 칸(경차·준중형·중형·SUV) ${dead.join('·')} · 앞/뒤 주차 되는 칸(중형) ${raw.filter(s=>s.way.some(q=>q[0]===2&&!q[1])).length}/${raw.filter(s=>s.way.some(q=>q[0]===2&&q[1])).length}`)

 // ── 땅 위 입구에서 이 층까지(in), 이 층에서 땅 위 출구까지(out) ──
 const E=Math.PI/2,S=0,N=Math.PI,W=-Math.PI/2,Q=Math.PI/2,big=[12,4]
 function pen(x,z,h){
  const o={x,z,h,ops:[],start:[x,z,h]},v=()=>[Math.round(Math.sin(o.h)),Math.round(Math.cos(o.h))]
  o.go=(x,z)=>{const [a,b]=v(),d=(x-o.x)*a+(z-o.z)*b;if(d<-1e-6)throw Error(key+' 길 순서 틀림 '+d);o.ops.push(['L',d]);o.x+=a*d;o.z+=b*d;return o}
  o.turn=(ang,R,Lc)=>{o.ops.push(['T',ang,R,Lc]);const e=trace([o.x,o.z,o.h],[['T',ang,R,Lc]]).end;[o.x,o.z,o.h]=e;return o}
  o.corner=(x,z,h,R=CORNER)=>{const ang=PK.wrap(h-o.h),T=PK.trimOf(ang,...R),[a,b]=v();o.go(x-a*T,z-b*T);o.turn(ang,...R);return o}
  return o
 }
 const solve=(want,fn,lo,hi)=>{for(let i=0;i<60;i++){const m=(lo+hi)/2;fn(m)<want?lo=m:hi=m}return (lo+hi)/2}
 const line=(x,z)=>{const i=lines.findIndex(l=>(x!==null?l.x===x&&l.ux===0:l.z===z&&l.uz===0));if(i<0)throw Error(key+' 줄 없음 '+x+','+z);return i}
 const add=(x,z,ux,uz,L)=>lines.push({x,z,ux,uz,L,extra:1})-1
 let P=pen(240.5,-85.9,E).corner(356.8,-85.9,S,big),li
 if(key==='B2'){P.corner(356.8,-38.6,W);const t=18*Math.PI/180,q=span(t,7,1.6),d=(2.15-2*q.g)/Math.sin(t);P.go(349.6,0).turn(-t,7,1.6);P.ops.push(['L',d]);P.x+=Math.sin(P.h)*d;P.z+=Math.cos(P.h)*d;P.turn(t,7,1.6);li=line(null,-40.75)}
 else{
  P.corner(356.8,65,W,key==='B3'?[11,4]:big)
  if(key==='B3'){P.corner(337.9,65,N,[4.9,1.8]);li=add(337.9,65,0,-1,15.8)}
  else{P.corner(247.95,65,N,big)
   if(key==='B4'){
    const t=74*Math.PI/180,R=[4.7,1.5],q=span(t,...R),lat=q.f*0+q.g,d=(9.8-2*lat)/Math.sin(t),half=q.f+d/2*Math.cos(t)
    if(d<0)throw Error('B4 들어오는 길');P.go(0,37.1+half);P.turn(-t,...R);P.ops.push(['L',d]);P.x+=Math.sin(P.h)*d;P.z+=Math.cos(P.h)*d;P.turn(t,...R);li=line(257.75)
   }else{
    const R=solve(15.75,r=>span(Math.PI,r,4).g,5,9);P.go(0,-77.8).turn(-Math.PI,R,4);li=add(263.7,-77.8,0,1,8.3)
   }}
 }
 const l0=lines[li];out.in={start:P.start,ops:P.ops,line:li,a:r3((P.x-l0.x)*l0.ux+(P.z-l0.z)*l0.uz),ramps:CHAIN.down.slice(0,FL.indexOf(key)+1)}
 const offIn=(P.x-l0.x)*l0.uz-(P.z-l0.z)*l0.ux
 let e
 if(key==='B2'){e=line(299.1);P=pen(299.1,-85.9+PK.trimOf(Q,...CORNER)+.001,N).corner(299.1,-85.9,W)}
 else{
  if(key==='B3'){e=line(null,-69.5);const t=22*Math.PI/180,q=span(t,7,1.6),d=(4.25-2*q.g)/Math.sin(t);P=pen(344.6,-69.5,E).turn(-t,7,1.6);P.ops.push(['L',d]);P.x+=Math.sin(P.h)*d;P.z+=Math.cos(P.h)*d;P.turn(t,7,1.6).corner(368.8,-65.25,N)}
  else{
   if(key==='B4'){e=line(340.2);P=pen(340.2,65-PK.trimOf(Q,...CORNER)-.001,S).corner(340.2,65,E)}
   else{e=line(257.75);const R=solve(9.8,r=>span(Math.PI,r,1.3).g,4,6);P=pen(257.75,41.2,N).turn(Math.PI,R,1.3);P.corner(247.95,65,E,big)}
   P.corner(368.8,65,N,big)}
  P.corner(368.8,-85.9,W,big)}
 P.corner(247.95,-85.9,S,big).go(247.95,73)
 const l1=lines[e];out.out={start:P.start,ops:P.ops,line:e,a:r3((P.start[0]-l1.x)*l1.ux+(P.start[1]-l1.z)*l1.uz),ramps:CHAIN.up.slice(3-FL.indexOf(key))}
 // 가장 큰 차로 지나가 보며 벽에 닿는지 잰다(이 층에서 28 m 안)
 const worst=(c,head)=>{let m=9;for(const kind of [2,3]){for(const mg of [.05,.15,.25,.35,.45,.55])for(let i=0;i<c.n;i++){const d=head?c.len-c.S[i]:c.S[i];if(d<27&&hits(c.X[i],c.Z[i],c.H[i],kind,mg,0)){m=Math.min(m,mg-.1);if(mg<.2&&process.env.DBG)console.log(key,head?'in':'out','닿음',KINDS[kind].n,mg,c.X[i].toFixed(2),c.Z[i].toFixed(2),(c.H[i]*57.3).toFixed(0));break}}}return m}
 report.push(`${key}: 들어오는 길 벽과 틈 ${worst(trace(out.in.start,out.in.ops),1).toFixed(2)} m(치우침 ${offIn.toFixed(3)}), 나가는 길 ${worst(trace(out.out.start,out.out.ops),0).toFixed(2)} m`)
 // ── 차로에서 차로로 꺾는 법: [어느 줄, 어느 줄, 시작 자리, 끝 자리, 굽은 길] ──
 out.moves=[]
 const clear=c=>{for(const mg of [0,.1,.2,.3,.4])for(let q=0;q<c.n;q++)if(hits(c.X[q],c.Z[q],c.H[q],2,mg,0))return mg-.1;return .4}
 for(let i=0;i<lines.length;i++)for(let j=0;j<lines.length;j++){const A=lines[i],B=lines[j];if(!A.ux===!B.ux)continue
  const x=A.ux?B.x:A.x,z=A.ux?A.z:B.z,a=(x-A.x)*A.ux+(z-A.z)*A.uz,b=(x-B.x)*B.ux+(z-B.z)*B.uz
  if(a<5||b<-.01||a>A.L+.01||b>B.L-5)continue
  const ang=PK.wrap(Math.atan2(B.ux,B.uz)-Math.atan2(A.ux,A.uz));let best=null
  for(const R of [CORNER,[4.9,1.8],[4.5,1.5],[5.8,2.2],[6.5,2.4]]){const T=PK.trimOf(ang,...R),m=clear(trace([x-A.ux*T,z-A.uz*T,Math.atan2(A.ux,A.uz)],[['T',ang,...R]]));if(!best||m>best.m+.05)best={m,T,R}}
  if(best.m<.1){report.push(`${key}: 꺾을 수 없는 모서리 (${x},${z}) ${A.ux},${A.uz}→${B.ux},${B.uz} 틈 ${best.m.toFixed(1)}`);continue}
  out.moves.push([i,j,r3(a-best.T),r3(b+best.T),[['T',ang,...best.R]]])
 }
 if(key!=='B2'){const i=line(282.3),j=line(279.3),t=26*Math.PI/180,q=span(t,7,1.6),d=(3-2*q.g)/Math.sin(t),f=2*q.f+d*Math.cos(t),z0=-1.2
  const c=trace([282.3,z0,0],[['T',-t,7,1.6],['L',d],['T',t,7,1.6]])
  report.push(`${key}: 옆으로 옮기는 길 틈 ${clear(c).toFixed(1)} 끝 ${c.end.map(v=>v.toFixed(2))}`)
  out.moves.push([i,j,r3(z0-lines[i].z),r3(z0+f-lines[j].z),[['T',-t,7,1.6],['L',d],['T',t,7,1.6]]])}
 report.push(`${key}: 줄 ${lines.length} · 꺾는 길 ${out.moves.length}`)
}

// ── 사람이 걷는 곳: 0.25 m 바둑판. 1 보행로 2 횡단보도 3 칸 앞 여유 띠(칠은 없지만 차로 5.4 m 바깥) 4 로비·승강기 홀 5 문 ──
const WG=.25,WNX=560,WNZ=680
for(const key of Object.keys(data.floors)){
 const f=SRC[key],p=f.park,out=data.floors[key],m=new Uint8Array(WNX*WNZ),g=out.grid
 const put=(x0,z0,x1,z1,v,over)=>{for(let j=Math.max(0,Math.round((z0-GZ)/WG));j<Math.min(WNZ,Math.round((z1-GZ)/WG));j++)for(let i=Math.max(0,Math.round((x0-GX)/WG));i<Math.min(WNX,Math.round((x1-GX)/WG));i++)if(over||!m[i+WNX*j])m[i+WNX*j]=v}
 const lob=/^(lobby)$/,rooms=[]
 for(const r of f.rooms)if(lob.test(r.c)||r.id==='발렛데스크')rooms.push([r.id,box(ring(r.p))])
 for(const c of f.cores)for(const t of c.parts)if(/EV홀|EV 홀/.test(t.n))rooms.push([c.id+'.'+t.n,box(ring(t.p))])
 out.rooms=rooms.map(([n,b])=>[n,...b.map(r3)])
 for(const [,b]of rooms)put(b[0]+.25,b[1]+.25,b[2]-.25,b[3]-.25,4)
 const inRoom=(x,z)=>rooms.some(([,b])=>x>b[0]-.01&&x<b[2]+.01&&z>b[1]-.01&&z<b[3]+.01)
 out.doors=[]
 for(const d of f.doors){const [x,z]=d.p,o=d.w/2-.25
  // 문이 가로 벽에 있나 세로 벽에 있나: 걷는 방의 어느 변에 붙었는지로 정한다
  let hit=null,both=0
  for(const [n,b]of rooms){const nx=Math.min(Math.abs(x-b[0]),Math.abs(x-b[2])),nz=Math.min(Math.abs(z-b[1]),Math.abs(z-b[3]))
   if(x<b[0]-.3||x>b[2]+.3||z<b[1]-.3||z>b[3]+.3||Math.min(nx,nz)>.3)continue;both++;hit??=nx<nz?'v':'h'}
  if(!hit)continue
  const ev=/EV/.test(d.a)&&!/홀|점검|전실/.test(d.a)&&!/화물|비상/.test(d.a),pass=both>1||d.b==='corridor'
  if(pass&&!ev){hit==='v'?put(x-.5,z-o,x+.5,z+o,5,1):put(x-o,z-.5,x+o,z+.5,5,1)}
  if(pass||ev)out.doors.push({n:d.a,to:d.b,x:r3(x),z:r3(z),w:d.w,v:hit==='v'?1:0,ev:ev?1:0})
 }
 out.bands=p.links20.bands;out.cross=p.links20.cross.map(c=>({x:c.x,z:c.z,ux:c.ux,uz:c.uz,L:c.L,W:c.W}))
 const zones=[...out.cross.map(c=>{const a=c.ux?c.L/2:c.W/2,b=c.ux?c.W/2:c.L/2;return [c.x-a,c.z-b,c.x+a,c.z+b,2]}),...out.bands.map(b=>[...b,1])]
 // 칸 앞 여유 띠: 앞에 칠한 보행로가 없는 칸만
 let bare=0;const painted=(x,z)=>zones.some(b=>b[4]<3&&x>b[0]-.01&&x<b[2]+.01&&z>b[1]-.01&&z<b[3]+.01)
 for(const s of out.stalls){if(s.t==='승차')continue
  let miss=0;for(const e of [-.4,0,.4])for(const q of [.4,.9])if(!painted(s.x+s.fx*(s.d/2+q)+s.sx*e*s.w,s.z+s.fz*(s.d/2+q)+s.sz*e*s.w))miss++
  if(miss<3)continue
  const near=out.lines.filter(l=>Math.abs(l.ux*s.fx+l.uz*s.fz)<.1&&!l.extra).map(l=>((l.x-s.x)*s.fx+(l.z-s.z)*s.fz)-s.d/2).filter(q=>q>2).sort((a,b)=>a-b)[0]
  const dep=Math.min(1.8,(near??4.5)-2.7);if(dep<1.2)continue
  bare++;s.bare=1
  const c=[s.x+s.fx*(s.d/2+dep/2),s.z+s.fz*(s.d/2+dep/2)],a=s.fx?dep/2:s.w/2+.3,b=s.fx?s.w/2+.3:dep/2
  zones.push([c[0]-a,c[1]-b,c[0]+a,c[1]+b,3])
 }
 // 네모들을 합친 안에 다섯 점이 다 들어가는 칸만 걷는 곳으로 친다(차로로 한 뼘도 안 나가게)
 for(let j=0;j<WNZ;j++)for(let i=0;i<WNX;i++){const k=i+WNX*j;if(m[k])continue
  const x=GX+i*WG,z=GZ+j*WG,near=zones.filter(b=>x+WG>b[0]&&x<b[2]&&z+WG>b[1]&&z<b[3]);if(!near.length)continue
  // 칠한 보행로가 주차 칸과 겹치는 자리는 칸이 먼저다(차가 서 있으니 사람은 못 지나간다)
  if(out.stalls.some(s=>s.t!=='승차'&&Math.abs((x+WG/2-s.x)*s.fx+(z+WG/2-s.z)*s.fz)<s.d/2+WG/2-.03&&Math.abs((x+WG/2-s.x)*s.sx+(z+WG/2-s.z)*s.sz)<s.w/2+WG/2-.03))continue
  const at=(u,v)=>near.find(b=>u>=b[0]-.002&&u<=b[2]+.002&&v>=b[1]-.002&&v<=b[3]+.002)
  const c=at(x+WG/2,z+WG/2);if(c&&at(x+.01,z+.01)&&at(x+WG-.01,z+.01)&&at(x+.01,z+WG-.01)&&at(x+WG-.01,z+WG-.01))m[k]=near.some(b=>b[4]===2&&Math.min(x+WG,b[2])-Math.max(x,b[0])>.01&&Math.min(z+WG,b[3])-Math.max(z,b[1])>.01)?2:c[4]}
 // 막힌 곳(방·기둥·벽)은 지운다(문과 로비는 뺀다)
 for(let j=0;j<WNZ;j++)for(let i=0;i<WNX;i++){const v=m[i+WNX*j];if(v&&v<4&&g[gi(GX+(i+.5)*WG,GZ+(j+.5)*WG)])m[i+WNX*j]=0}
 // 줄여 적기(값,길이 …)
 const rle=[];for(let i=0,c=-1,n=0;i<=m.length;i++){if(i<m.length&&m[i]===c){n++;continue}if(n)rle.push(c,n);c=m[i];n=1}
 out.walk=rle.map(v=>v.toString(36)).join(' ');out.walkRaw=m
 // 정산기(levels/*_signs_objects.json 의 자리)와 사람이 드나드는 승강기 문
 out.pay=key==='B2'?[[319.6,-5.6,-1,0]]:[[268.26,-34.45,1,0],[268.26,-33.7,1,0],[331.74,-36.4,-1,0],[331.74,-37.65,-1,0],[294.3,13.95,-1,0]]
 // 겹침 검사에 쓰는 딱딱한 것
 const q=v=>v.map(a=>a.map(r3))
 out.solid=[...f.rooms.filter(r=>r.c!=='parking').flatMap(r=>r.p.map(ring)),...f.cores.flatMap(c=>c.parts.flatMap(t=>t.p.map(ring))),...p.islands.map(ring)].map(q)
 out.cols=p.cols.map(ring).map(box).map(b=>b.map(r3));out.floor=p.floor.map(ring).map(q)
 if(key==='B2')out.drop=p.dropoff1910.filter(v=>+v.id.slice(1)<5).map(v=>({id:v.id,bb:v.bb})).sort((a,b)=>a.bb[0]-b.bb[0])
 for(const l of out.lines)for(const k of ['x','z','L'])l[k]=r3(l[k])
 for(const s of out.stalls)delete s.gapF
 out.in.ops=out.in.ops.map(o=>[o[0],...o.slice(1).map(v=>+v.toFixed(6))]);out.out.ops=out.out.ops.map(o=>[o[0],...o.slice(1).map(v=>+v.toFixed(6))])
 report.push(`${key}: 앞에 칠한 보행로가 없는 칸 ${bare} · 걷는 문 ${out.doors.length}`)
}
module.exports={data,report,SRC,G,GX,GZ,NX,NZ,gi,fill,ring,box,PK,ramps,r3,quad}
if(require.main===module){
 const strip=(k,v)=>['grid','hits','walkRaw'].includes(k)?undefined:v
 if(process.env.FLOOR){console.log(report.join('\n'));if(process.env.PART)fs.writeFileSync(process.env.PART,JSON.stringify(data,strip))}
}
