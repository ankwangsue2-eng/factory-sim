// 계단참 검사(광수 12/25 00:41): node tools/landing_check.js [a26 폴더] [-v]
// 화면에 그리는 상자 그대로 재서, 꺾이는 계단참마다 ① 올라온 단과 다음 단이 같은 줄에서 시작하는지 ② 윗면이 반듯한 네모인지
// ③ 깊이 1.2 m 이상인지, 층 바닥에서 위·아래 계단 첫 단이 같은 줄인지, 단 높이 합이 층 높이와 같은지 본다.
const fs=require('fs'),path=require('path')
const root=path.resolve(process.argv.slice(2).find(a=>a!=='-v')||path.join(__dirname,'../lab/gpt/a26')),verbose=process.argv.includes('-v')
global.window=global;global.sectionFloors12=[]
const html=fs.readFileSync(root+'/index.html','utf8'),at=html.indexOf(";(()=>{'use strict'\nconst LEVELS=")
;(0,eval)(html.slice(at,html.indexOf('})()',html.indexOf('window.Stair1910={',at))+4))
const S=window.Stair1910,pack=f=>fs.readFileSync(`${root}/packs/${f}.js`,'utf8')
const bounds=pts=>{const x=pts.map(p=>260+p[0]),z=pts.map(p=>18-p[1]);return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]}
const all=[]
for(let f=1;f<=17;f++){(0,eval)(pack(`floor-${f}F`).split('\n')[0]);const c=sectionFloors12[f-1].cores;all.push(...S.retail(f+'F',Array.isArray(c)?c:sectionFloors12[c].cores))}
{const line=pack('market').split('\n').find(l=>l.startsWith('const deck={"key"')),D=JSON.parse(line.slice(11).replace(/;.*$/,''))
 for(const [k,p,n] of D.core)if(k==='stair'&&!/영화관/.test(n))all.push(Object.assign(S.plan({level:'B1',id:n.replace('계단','').replace(/[ .]/g,''),box:bounds(p),north:/^S/.test(n)}),{raw:bounds(p)}))}
for(const b of ['B2','B3','B4','B5'])for(const m of pack(b).matchAll(/\["([^"]+)",(?:"[^"]*"|[^,]*),"stair",(?:"[^"]*"|[^,]*),(\[[^\]]*\])/g)){
 const id=m[1].split('.')[0];all.push(S.plan({level:b,id,box:JSON.parse(m[2]),north:id==='S'||id==='S동',below:b!=='B5'}))}
for(const id of ['A','B'])all.push(S.roofPlan(id))
if(S.shaft)for(const [k,name,legs] of [['cinema','영화관·중정',[['3·4관','4F',10,8],['4F','5F',4.5,4],['5F','6F',4.5,4],['6F','7F',4.5,4]]],['west','서쪽 카페',[['4F','5F',4.5,4],['5F','6F',4.5,4],['6F','7F',4.5,4]]]])
 for(const [from,to,rise,flights] of legs)all.push(Object.assign(S.shaft({...S.wells[k],down:{rise,flights,from,to}}),{title:name}))
const near=(a,b,e=.004)=>Math.abs(a-b)<e,rows=[],stairs=new Set()
let landings=0,floors=0
for(const P of all){
 const id=P.title||P.id,q=P.down;stairs.add(id.replace('외곽','외곽 ').replace(/^S동$/,'SE').replace(/^S서$/,'S'))
 if(P.up&&q){floors++;const d=Math.abs(P.up.first-q.first);if(d>.004)rows.push([P.level,id,'층 바닥',`위·아래 첫 단 줄 ${d.toFixed(2)} m 어긋남`])}
 if(!q)continue
 const boxes=[],say=t=>rows.push([q.fromLevel+'→'+q.toLevel,id,...t])
 S.draw(P,{box(x,z,y,w,d,h,c){if(c==='#DCD3C4')boxes.push({y:y+h,x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2})},rod(){},overhead(){}})
 const ax=P.horizontal?'x':'z',lat=ax==='x'?'z':'x',[ox,oz]=P.point(0,0),[ux,uz]=P.point(1,0),o=ax==='x'?ox:oz,sg=ax==='x'?ux-ox:uz-oz
 const span=b=>{const u=(b[ax+0]-o)*sg,v=(b[ax+1]-o)*sg;return [Math.min(u,v),Math.max(u,v)]}
 if(!near(q.dy*q.steps*q.flights,q.rise,.001))say(['단 높이',`합 ${(q.dy*q.steps*q.flights).toFixed(3)} ≠ 층 높이 ${q.rise}`])
 if(q.dy>.1801||q.going<.2599||q.going>.3201)say(['단',`높이 ${q.dy.toFixed(3)} · 디딤 ${q.going.toFixed(3)}`])
 for(let n=1;n<q.flights;n++){
  landings++
  const y=q.from+n*q.mid,flat=boxes.filter(b=>near(b.y,y)),low=boxes.filter(b=>near(b.y,y-q.dy)),high=boxes.filter(b=>near(b.y,y+q.dy))
  const far=n%2===1,edge=far?Math.max:Math.min,back=far?Math.min:Math.max
  const slab=flat.reduce((a,b)=>(b.x1-b.x0)*(b.z1-b.z0)>(a.x1-a.x0)*(a.z1-a.z0)?b:a)
  const line0=edge(...low.flatMap(span)),line1=edge(...high.flatMap(span)),s=span(slab),depth=s[1]-s[0],width=slab[lat+1]-slab[lat+0]
  const jut=Math.max(0,...flat.map(b=>far?s[0]-span(b)[0]:span(b)[1]-s[1])),head=n>=2?2*q.mid-.145:9
  const bad=[]
  if(jut>.004)bad.push(`한 단(${jut.toFixed(2)} m) 튀어나옴`)
  if(!near(line0,line1))bad.push(`오르는 줄·내리는 줄 ${Math.abs(line0-line1).toFixed(2)} m 어긋남`)
  if(!near(line1,back(...s)))bad.push('다음 단이 계단참 끝에서 떨어짐')
  if(depth<1.1999)bad.push(`깊이 ${depth.toFixed(2)} m`)
  if(head<2.0)bad.push(`머리 위 ${head.toFixed(2)} m`)
  if(bad.length)say([`${n}번째 계단참(${width.toFixed(2)}×${depth.toFixed(2)})`,bad.join(' · ')])
  else if(verbose)console.log('OK',q.fromLevel+'→'+q.toLevel,id,n,`${width.toFixed(2)}×${depth.toFixed(2)} m`,`단 ${q.steps}×${q.dy.toFixed(3)}/${q.going.toFixed(3)}`)
 }
}
// 문 앞 비움(광수 12/25 02:26): 계단실 벽에 달린 문마다 안쪽으로 문 폭 × 1.2 m 네모에 계단·난간·바닥 구멍이 없어야 한다
let doors=0
{const list={} // 층 → [X,Z,폭]
 for(let f=1;f<=17;f++){let d=sectionFloors12[f-1].doors;if(!Array.isArray(d))d=sectionFloors12[d].doors;list[f+'F']=d.filter(q=>/fire|card/.test(q[4])).map(q=>[q[0],q[1],q[3]])}
 for(const [f,k] of [['market','B1'],['floor-1F','1F']]){const line=pack(f).split('\n').find(l=>l.startsWith('const deck={"key"')),D=JSON.parse(line.slice(11).replace(/;.*$/,''));list[k]=D.doors.filter(q=>!/ev|wc/.test(q.typ)).map(q=>[260+q.x,18-q.y,q.w])}
 for(const b of ['B2','B3','B4','B5']){const s=pack(b),i=s.indexOf('"doors":[')+8;let n=0,j=i;do{if(s[j]==='[')n++;if(s[j]===']')n--;j++}while(n);list[b]=JSON.parse(s.slice(i,j)).filter(q=>/계단/.test(q.a+q.b)).map(q=>[...q.p,q.w])}
 // 영화관·중정 계단 옆 문: commons.js core()의 가로 벽 문과 서쪽 복도 문
 const src=pack('commons'),cross=src.match(/if\(h\)boundary\('x',([\d.]+),[^\n]*?\[\[([\d.]+),([\d.]+),'R12-'/),core=src.slice(src.indexOf('  function core(zone,h,level'),src.indexOf('  function westCore('))
 const shaftDoors=[...core.matchAll(/\[(\d[\d.]*),(1\.8),[^\]]*'(W|E)'\]/g)].map(m=>[m[3]==='W'?306.11:310.39,18-m[1],+m[2],m[3]==='W'?[1,0]:[-1,0]])
 if(cross)for(const s of [-1,1])shaftDoors.push([260+ +cross[2],18-cross[1],+cross[3],[0,s]])
 for(const P of all){
  const [l,b,r,t]=P.raw||P.box,solid=[],seen=P.title==='영화관·중정'?shaftDoors:P.title?[[284,-37.36,1.32,[0,-1]]]:(list[P.level]||[])
  S.draw(P,{box(x,z,y,w,d,h){if(y<2.05&&y+h>.06)solid.push([x-w/2,z-d/2,x+w/2,z+d/2])},rod(){},overhead(){}})
  if(S.rails)S.rails(P,(x,z,y,u,v,h,rad)=>{if(Math.min(y,h)<2.05&&Math.max(y,h)>.06)solid.push([Math.min(x,u)-rad,Math.min(z,v)-rad,Math.max(x,u)+rad,Math.max(z,v)+rad])})
  solid.push(...P.holes)
  for(const [X,Z,w,face] of seen){
   let q
   if(face){const [dx,dz]=face;q=dx?[Math.min(X,X+dx*1.2),Z-w/2,Math.max(X,X+dx*1.2),Z+w/2]:[X-w/2,Math.min(Z,Z+dz*1.2),X+w/2,Math.max(Z,Z+dz*1.2)]}
   else{const inX=X>l+.2&&X<r-.2,inZ=Z>b+.2&&Z<t-.2,e=.45
    if(inX&&Math.abs(Z-b)<e)q=[X-w/2,b,X+w/2,b+1.2];else if(inX&&Math.abs(Z-t)<e)q=[X-w/2,t-1.2,X+w/2,t]
    else if(inZ&&Math.abs(X-l)<e)q=[l,Z-w/2,l+1.2,Z+w/2];else if(inZ&&Math.abs(X-r)<e)q=[r-1.2,Z-w/2,r,Z+w/2];else continue}
   doors++
   let hit=0;for(const h of solid){const u=Math.min(q[2],h[2])-Math.max(q[0],h[0]),v=Math.min(q[3],h[3])-Math.max(q[1],h[1]);if(u>.02&&v>.02)hit=Math.max(hit,Math.min(u,v))}
   if(hit)rows.push([P.level+(P.title?' '+P.down.toLevel:''),P.title||P.id,`문 앞(${X.toFixed(2)}, ${Z.toFixed(2)} · 폭 ${w})`,`${hit.toFixed(2)} m 막힘`])
   else if(verbose)console.log('OK 문',P.level,P.title||P.id,X.toFixed(2),Z.toFixed(2),w)
  }
 }}
// 영화관 1층→2층 네모 돌음계단: 모서리 계단참은 한 변 1 m 정사각형
{const src=pack('commons'),i=src.indexOf('function cinemaStair1910('),boxes=[]
 const C={layer(){},groups:{m:{children:[]}},cine199:{},text(){},bar(){},box:(x,y,z,w,d,h)=>boxes.push([x,y,z+h,w,d])}
 new Function('C',src.slice(i,src.indexOf('\n}\n',i)+2)+";cinemaStair1910(C,'m')")(C)
 stairs.add('영화관 1→2층');const sq=boxes.filter(b=>near(b[3],1)&&near(b[4],1));landings+=sq.length
 if(sq.length!==9)rows.push(['1F→2F','영화관','모서리 계단참',`정사각형 ${sq.length}/9`])}
console.log(`계단실 ${stairs.size}곳 · 층 사이 ${all.filter(p=>p.down).length+1}줄 · 꺾이는 계단참 ${landings}개 · 층 바닥 ${floors}곳 · 계단실 문 ${doors}개`)
for(const r of rows)console.log('X',r.join(' | '))
console.log(rows.length?`어긋남 ${rows.length}`:'모두 반듯함')
process.exit(rows.length?1:0)
