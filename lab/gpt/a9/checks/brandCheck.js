// Standalone audit against the actual game B1 geometry. It never rewrites a deployment.
const fs=require('fs'),path=require('path'),assert=require('assert/strict')
const {T,game,F,rows,inRoom,footprints,signs,table}=require('./brandBuild.js')
const place=Function(fs.readFileSync(path.resolve(__dirname,'../src/foodBrand.js'),'utf8')+'\nreturn placeFoodBrands')()
const group=new T.Group()
const crypto=require('crypto')
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex')
const base=path.resolve(__dirname,'../B1')
const atlas=require('../B1/atlas.json'),pages={}
for(const [name,meta] of Object.entries(atlas.pages)) {
 const bytes=fs.readFileSync(path.join(base,name))
 assert.equal(meta.sha256,sha(bytes))
 pages[name]=new T.Texture({width:meta.width,height:meta.height})
 pages[name].name=name
}
assert.equal(Object.keys(pages).length,4)
const result=place(T,group,rows,pages)
assert.deepEqual(result.errors,[])
assert(result.triangles<2000)
const checks={triangles:result.triangles,meshes:group.children.length,brands:rows.length,faces:rows.length*2,gameCounters:footprints.filter(q=>q.n==='stall').length,unpictured:table.find(r=>r[1]==='B1-26')[3],roomChecks:0,intersections:0,clearance:10,labels:0,samples:0,blocked:0,errors:[],poses:{}}
checks.pages=Object.keys(pages).length
checks.calls=group.children.reduce((n,m)=>n+Math.max(1,m.geometry.groups.length),0)
checks.names={duplicate:rows.length-new Set(rows.map(r=>r.name)).size,conflicting:[],mapped:[]}
const cuisine={'무쇠솥 곰탕':'한식','면가락 칼국수':'한식','도롱 분식':'분식','유즈나미 라멘':'일식','붉은등 반점':'중식','BUN & BRICK':'양식','사테라 쌀국수':'아시안'}
for(const row of rows){
 const source=table.find(r=>r[3]===row.name)
 if(source[1]!==row.room || row.type==='menu'&&cuisine[row.name]!==row.basis)checks.names.conflicting.push(row.name)
 const matched={name:row.name,room:row.room,anchor:row.basis}
 for(const kind of ['logo','food']){
  const mesh=group.getObjectByName('B1.brand.'+kind)
  const g=mesh.geometry,uv=g.attributes.uv
  const p=g.groups.find(q=>row.id*6>=q.start&&row.id*6<q.start+q.count)
  const tile=mesh.material[p.materialIndex].map.name
  const i=row.id*4
  const u=(uv.getX(i)+uv.getX(i+2))/2,v=(uv.getY(i)+uv.getY(i+2))/2
  assert(uv.getX(i)<uv.getX(i+2)&&uv.getY(i)<uv.getY(i+2))
  const cell=Math.floor(3*u)+3*Math.floor(3*(1-v))
  const a=atlas.records.find(q=>q.kind+q.page+'.jpg'===tile&&q.cell===cell)
  const file=decodeURIComponent(require('../B1/images.json')[2*row.id+(kind==='food'?1:0)].split('/').pop())
  assert.equal(sha(fs.readFileSync(path.join(base,'art',file))),a.sha256)
  if(a.id!==row.id||a.kind!==kind||a.name!==file)checks.names.conflicting.push(row.name)
  matched[kind]=[a.name,tile,cell]
 }
 checks.names.mapped.push(matched)
}
if(checks.names.duplicate||checks.names.conflicting.length)checks.errors.push('불일치 또는 이름 중복')
const v=(x,y,z)=>new T.Vector3(x,y,z)
const objects=[]
game.group.updateMatrixWorld(true)
group.updateMatrixWorld(true)
for(const m of [...game.group.children,...group.children]) {
 if(!m.geometry||m.name==='B1.brand.trim')continue
 const a=m.geometry.attributes.position,idx=m.geometry.index
 for(let i=0;i<(idx?idx.count:a.count);i+=3) {
  const point=j=>v().fromBufferAttribute(a,idx?idx.getX(j):j).applyMatrix4(m.matrixWorld)
  const A=point(i),B=point(i+1),C=point(i+2)
  if(Math.max(A.y,B.y,C.y)<2.1)continue
  const box=new T.Box3().setFromPoints([A,B,C])
  objects.push({box,A,B,C,type:m.name||'solid',brand:m.name.startsWith('B1.brand.')?Math.floor(i/6):-1})
 }
}
// Walls from the B1 specification are independent of room furniture and never removed here.
for(const wall of require('../B1/B1_walls_doors.json').walls) {
 const {cx,cz,dx,dz,length_m:l,height_m:h,thick_m:w}=wall
 if(h<2.1)continue
 const p=(u,y,t)=>v(cx+u*dx+t*dz,y,cz+u*dz-t*dx)
 for(const s of [-1,1]){
  const A=p(-l/2,0,s*w/2),B=p(l/2,0,s*w/2),C=p(l/2,h,s*w/2),D=p(-l/2,h,s*w/2)
  const box=new T.Box3().setFromPoints([A,B,C,D])
  objects.push({box,A,B,C,type:'wall',brand:-1},{box,A,B:C,C:D,type:'wall',brand:-1})
 }
}
for(const row of rows) {
 const room=F.rooms.find(r=>r.id===row.room)
 const a=row.logo,b=row.food
 const [x,y,z,nx,nz,w,h]=a
 const cx=x+nz*(b[5]+.064)/2,cz=z-nx*(b[5]+.064)/2
 const pitch=row.room==='B1-16'?.45:.38
 checks.poses[row.name]=[cx,y,cz,Math.atan2(nx,nz),pitch,row.type==='menu'?2.4:3.6].map(t=>+t.toFixed(7))
 for(const k of ['logo','food']) {
  const [x,y,z,nx,nz,w,h]=row[k]
  const toWorld=(u,t,s)=>v(x+nz*u+nx*s,y+t,z-nx*u+nz*s)
  const toLocal=p=>v((p.x-x)*nz-(p.z-z)*nx,p.y-y,(p.x-x)*nx+(p.z-z)*nz)
  const volume=new T.Box3(v(-w/2-.027,-h/2-.027,-.049),v(w/2+.027,h/2+.027,.004))
  const bounds=new T.Box3().setFromPoints([-1,1].flatMap(i=>[-1,1].flatMap(j=>[-.049,.004].map(t=>toWorld(i*(w/2+.027),j*(h/2+.027),t)))))
  for(const t of [-.049,.004])for(const i of [-1,0,1]){
   const p=toWorld(i*(w/2+.027),0,t)
   if(!inRoom(room,p.x,p.z))checks.errors.push([row.name,k,'room',p.x,p.z])
   checks.roomChecks++
  }
  checks.clearance=Math.min(checks.clearance,y-h/2-.027)
  let hits=[]
  for(const q of objects){
   if((q.type==='B1.brand.'+k&&q.brand===row.id)||!q.box.intersectsBox(bounds))continue
   if(volume.intersectsTriangle(new T.Triangle(toLocal(q.A),toLocal(q.B),toLocal(q.C)))) hits.push(q.type)
  }
  if(hits.length){checks.errors.push([row.name,k,'interference',hits.length,hits.slice(0,3)]);checks.intersections+=hits.length}
  // Compare each original upright label against the entire frame including the rear shell.
  for(const q of signs.labels.filter(q=>q.kind==='wall'&&Number.isFinite(q.nx))){
   const h0=q.h||.23,w0=q.w||.31
   const p=(u,t)=>toLocal(v(q.x+u*q.nz,q.y+t,q.z-u*q.nx))
   const A=p(-w0/2,-h0/2),B=p(w0/2,-h0/2),C=p(w0/2,h0/2),D=p(-w0/2,h0/2)
   if(volume.intersectsTriangle(new T.Triangle(A,B,C))||volume.intersectsTriangle(new T.Triangle(A,C,D))) checks.errors.push([row.name,k,'label',q.t])
   checks.labels++
  }
  const ray=new T.Ray(),direction=v(nx*Math.cos(pitch),Math.sin(pitch),nz*Math.cos(pitch))
  let obscured=[]
  for(const u of [-.47,0,.47])for(const t of [-.47,0,.47]) {
   const start=toWorld(w*u,h*t,.006)
   ray.set(start,direction)
   let nearest=Infinity,what=''
   for(const q of objects) {
    if(!ray.intersectsBox(q.box)) continue
    const p=ray.intersectTriangle(q.A,q.B,q.C,false,v())
    if(p&&p.distanceTo(start)<nearest){nearest=p.distanceTo(start);what=q.type}
   }
   checks.samples++
   if(nearest<100){obscured.push([u,t,what,+nearest.toFixed(2)]);checks.blocked++}
  }
  if(obscured.length) checks.errors.push([row.name,k,'occluded',obscured.length,obscured.slice(0,3)])
 }
}
checks.pass=!checks.errors.length
if(process.argv.includes('--write'))fs.writeFileSync(path.join(__dirname,'brandCheck.json'),JSON.stringify(checks,null,2)+'\n')
console.log(JSON.stringify(checks,null,2))
if(!checks.pass)process.exitCode=1
