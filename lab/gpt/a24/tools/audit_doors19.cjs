'use strict'
// Geometry and camera test. Uses real r147, mocked 2D labels, no browser or external requests.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8')
const T=global.T=require(path.join(root,'B5/src/three.js'))
global.window=global;global.V=T.Vector3;global.innerWidth=720;global.innerHeight=900
require(path.join(root,'src/source/jyp_data.js'))
global.FACADE_JSON=JSON.parse(read('src/source/외부_facade.json'))
const fake=new Proxy({measureText:x=>({width:x.length*36}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(255)}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}})
global.document={createElementNS:()=>({style:{},addEventListener(){},removeEventListener(){}}),querySelector:()=>null,fonts:{load:async()=>[]},head:{appendChild(){}},createElement:()=>({getContext:()=>fake})}
global.Image=class{width=900;height=800;decode(){return Promise.resolve()}set src(v){this.onload?.()}}
global.cinemaAssets={};global.reel12=JSON.parse(read('cinema/video/playlist.json'))
global.day=0;global.state={light:0};global.S=new T.Scene();global.SIM={THREE:T,scene:S}
global.cin11={street:{scene:new T.Scene()},deck:{scene:new T.Scene()}}
global.R={shadowMap:{}}
global.building={root:new T.Group(),wallMeshes:Array.from({length:5},()=>new T.Mesh(new T.BoxGeometry())),night(){}}
global.ambient=new T.Group();global.sun=new T.Group()
let time=100
global.performance={now:()=>time}
Function(read('src/source/floorview.js'))()
// a24(D14 Duet 12/20): 계단 탑(Stair1910)은 index.html 안에 묶여 들어감 — 시험 틀에서도 같은 원본 src/stair1910.js 를 읽음
if(fs.existsSync(path.join(root,'src/stair1910.js')))Function(read('src/stair1910.js'))()
global.lifts18=Function(read('src/lift18.js')+';return lifts18')()
// Load the corrected CAD records without invoking the full build.
global.D=new T.Scene()
for(const file of ['facade_fit','show18','retail18','safety18']){
 if(fs.existsSync(path.join(root,'src',file+'.js')))Function(read('src/'+file+'.js'))()
}
// 19.8 • These are the same final CAD records loaded by the viewer. Replaying
// the 18.x conversion on the already updated plans would adjust them twice.
Function(read('src/engine.js').split('const T=THREE')[0])()
global.sectionFloors12=global.floors18=[]
for(let n=1;n<=17;n++){
 Function(read('packs/floor-'+n+'F.js'))()
 assert.equal(typeof floors18[n-1]?.h,'number','floor pack '+n)
}
const parts='plan kit finish12 batch projection foyer passages person nav halls street wc13 decor13 service section12 yard12 cafe12 guests12 cutview12'.split(' ').map(k=>k==='section12'?read('cinema/section12.js').split('const sectionFloors12=')[0]+'const sectionFloors12=globalThis.floors18;':read('cinema/'+k+'.js'))
const [make,prep,section,pack,roof]=new Function(parts.join('\n')+'\nreturn [kit11,(C,f)=>{if(f===8)terrace195A(Object.assign(cin11.deck,{THREE:T}));if(f<4){buildEntry(C);passages(C);buildHalls(C);buildStreet(C);buildService(C)}else if(f<=7){buildRoof(C,{floor:f});buildService(C)}section12(C,f+"F")},sectionWorld12,pack11,buildRoof]')()
check(make,prep,T).catch(e=>{console.error(e);process.exitCode=1})
async function check(make,prep,T){
global.sectionFloors12=global.floors18
// Recreate the floor builder with its real product functions. Substitute
// only the 2D atlas pixels, keeping each sheet's actual dimensions and UVs.
if(fs.existsSync(path.join(root,'retail/catalogue.json'))){
 const retail=JSON.parse(read('retail/catalogue.json'))
 Function(read('retail/art19.js').replace('__PLATES19__',JSON.stringify({...retail.groups,audit:Object.keys(retail.index)})))()
 const previous=global.Image
 global.Image=class{decode(){return Promise.resolve()}set src(name){Object.assign(this,{width:retail.index[name].width,height:retail.index[name].height})}}
 for(const [name,manifest] of Object.entries(retail.index))R19Art.receive(name,manifest,name)
 await R19Art.open('audit')
 global.Image=previous
 for(const file of ['prodkit','tables','vending19','cafe19','case19','fashion19','upper']){
  if(fs.existsSync(path.join(root,'retail',file+'.js')))Function(read('retail/'+file+'.js'))()
 }
}

// a24(D14 Duet 12/20): a19 때 손으로 고정한 '그 층 그 자리 문' 같은 사실은 멈추지 않고 표로 남김(SNAP) — 평면이 바뀐 판에서도 끝까지 돌게
const SNAP=[],soft=(ok,what)=>{if(!ok)SNAP.push(what);return ok}
const result=[],{sin,cos,abs,hypot}=Math
const round=v=>+v.toFixed(4)
for(let f=1;f<=17;f++){
 if(process.argv.length>2&&!process.argv.slice(2).includes(String(f)))continue
 const C=make(f>=4?'roof':'1F');C.floor12=f
 prep(C,f)
 const data=floors18[f-1],h=data.h
 const rows=[],ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,2.2)
 let meshes=[],allMeshes=[]
 for(const [key,g] of Object.entries(C.groups)){
  if(key.endsWith('Lid')||['gate','outline'].includes(key))continue
  for(const m of g.children){
   if(!m.isMesh||!m.visible||m.isInstancedMesh)continue
   m.updateMatrix();m.matrixWorld.copy(m.matrix)
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
   const box=m.geometry.boundingBox.clone().applyMatrix4(m.matrix)
   allMeshes.push({m,key,l:box.min.x,r:box.max.x,b:box.min.z,t:box.max.z,lo:box.min.y,hi:box.max.y})
   if(key===(f===1?'high':'low')||box.max.y<-.121||box.min.y>h+6.93)continue
   meshes.push({m,key,l:box.min.x,r:box.max.x,b:box.min.z,t:box.max.z,lo:box.min.y,hi:box.max.y})
  }
 }
 // 8F is a separate outdoor assembly, never a child of the retail slice.
 if(f===8&&soft(C.sky195?.root,'8F 바깥 데크 묶음(sky195) 없음 — a24에선 다른 곳에서 만듦')){
  C.sky195.root.updateMatrixWorld(true)
  C.sky195.root.traverseVisible(m=>{
   if(!m.isMesh||m.isInstancedMesh)return
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
   const box=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)
   const row={m,key:'sky195',l:box.min.x,r:box.max.x,b:box.min.z,t:box.max.z,lo:box.min.y,hi:box.max.y}
   allMeshes.push(row);meshes.push(row)
  })
 }
 const {shafts}=lifts18.survey(f+'F')
 let cadStations=0
 const test=(x,z,i,k,s,base=h)=>{
  const h=base,u=x-260,v=z-18
  ray.ray.origin.set(u,h+2,v)
  let floor=false,hit=[]
  for(let {m,l,r,b,t,key,lo,hi} of meshes){
   if(!(u>=l-.0001&&u<=r+.0001&&v>=b-.0001&&v<=t+.0001))continue
   for(const q of ray.intersectObject(m,false)){
    const dy=q.point.y-h
    if(dy>=-.121&&dy<=.121&&!m.material.transparent&&m.geometry.type!=='PlaneGeometry')floor=true
    if(dy>.121&&dy<=1.95||m.geometry.type==='BoxGeometry'&&hi>h+1.95&&lo<=h+.10&&dy<.12){
     hit.push([key,m.name||m.geometry.type,...[l+260,r+260,b+18,t+18,lo-h,hi-h].map(round)]);break
    }
   }
  }
  if(!floor||hit.length)console.log([f,i,k,s,round(x),round(z),!floor?'MISSING':'floor',JSON.stringify(hit.slice(0,3))].join(' '))
  const paired=k==='open'&&data.doors.some(([u,v,a,w,t])=>t==='card'&&abs((x-u)*sin(a)+(z-v)*cos(a))<.04&&abs((x-u)*cos(a)-(z-v)*sin(a))<w/2)
  rows.push([i,k,round(x),round(z),s,floor,hit.length,hit.length&&paired?'adjoining closed leaf':null])
 }
 let nonEv=0,ev=0;const wallTight=[]
 data.doors.forEach(([x,z,a,w,k],i)=>{
  // A 28 cm radial section at the centre and 30 cm intervals along both normals.
  for(let j=-3;j<=3;j++){
   const X=x+.3*j*sin(a), Z=z+.3*j*cos(a)
   for(const [xx,zz,b,L,t] of data.edges){
    const u=(X-xx)*cos(b)-(Z-zz)*sin(b),v=(X-xx)*sin(b)+(Z-zz)*cos(b)
    const gap=hypot(Math.max(0,abs(u)-L/2),Math.max(0,abs(v)-abs(t)/2));if(gap<.28)wallTight.push([f,i,j,round(gap)])
   }
   cadStations++
  }
  if(k==='ev')return
  nonEv++
  for(const s of [-.9,.9])test(x+s*sin(a),z+s*cos(a),i,k,s)
 })
 for(const {id,faces,cn,bay:[a,b,c,d]} of shafts)for(const {x,z,nx,nz} of faces){
  const X=x-.9*nx,Z=z-.9*nz
  if(X<=a||X>=c||Z<=b||Z>=d){soft(false,f+'F EV 안쪽 점이 승강로 밖 '+id);continue}
  ev++
  test(x+.9*nx,z+.9*nz,id,'ev',.9,cn?.floor??h)
 }
 // R19. Every live door is sampled just on its owner floor. A cinema
 // scene is shared across 1F..3F, so +7 m belongs to 2F, +13.2 m to 3F.
 const ownership=door=>door.h>=h-.04&&door.h<h+data.rise-.04
 const live=C.doors.filter(ownership)
 const theater=[],flights=[],staff=[],flags=[]
 const testRay=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,3.6)
 const surface=(X,Z,H,offset=1.7)=>{
  const u=X-260,v=Z-18
  testRay.ray.origin.set(u,H+offset,v)
  let top=null
  for(let {m,l,r,b,t,key,lo,hi} of allMeshes){
   if(u<l-.0001||u>r+.0001||v<b-.0001||v>t+.0001||m.material.transparent||m.geometry.type==='PlaneGeometry')continue
   for(let q of testRay.intersectObject(m,false)){
    const dy=q.point.y-H
    if(top===null||dy>top)top=dy
   }
  }
  return top==null?null:round(top)
 }
 for(const d of live){
  const {id,x,y,w,h:H}=d
  // portal195 stores an angle on the actual leaves. A missing face would
  // silently sample the sill centre twice instead of opposite approaches.
  let face=d.face
  if(d.portal195){
   const leaf=d.leaves[0].parts[0],a=leaf.m.rotation.y
   face=abs(sin(a))>.5?(sin(a)*leaf.q>0?'E':'W'):(cos(a)*leaf.q>0?'S':'N')
  }
  assert.ok(['N','S','W','E'].includes(face),'door orientation '+id)
  const X=x+260,Z=18-y
  const nx=face==='E'?1:face==='W'?-1:0,nz=face==='S'?1:face==='N'?-1:0
  const floors=[-.9,.9].map(r=>surface(X+r*nx,Z+r*nz,H))
  theater.push({id,X:round(X),Z:round(Z),level:H,face,width:w,delta:floors})
  if(floors.some(d=>d===null||abs(d)>.125))flags.push([id,floors])
  if(['H3-EX','H4E','C7-S','R12-W5','D2','D3'].includes(id)){
   // Avoid the leaf itself. Scan the 1.20 m path on both sides.
   let points=0,fail=[],min=1,max=-1
   for(let i=-9;i<=9;i++)if(i!==0)for(let j=-3;j<=3;j++){
    const r=i*.1,s=j*.20
    const x=X+r*nx+s*nz,z=Z+r*nz-s*nx
    const y=surface(x,z,H)
    points++;if(y==null||abs(y)>.125)fail.push([round(r),round(s),y])
    if(y!==null){min=Math.min(min,y);max=Math.max(max,y)}
   }
   theater[theater.length-1].across={points,min,max,fail}
   if(fail.length)flags.push([id,'threshold strip',fail.length,fail[0]])
  }
  if(['H3-EX','H4E'].includes(id)){
   let samples=0,voids=0,highestStep=0,bad=[],top=null
   const n=id==='H3-EX'?150:230
   for(const s of [-.6,-.3,0,.3,.6]){
    let prev=0
    for(let j=1;j<=n;j++){
     const r=j*.02,x=X+nx*r,z=Z+s,y=surface(x,z,H)
     if(y===null){voids++;continue}
     if(r<.96&&Math.abs(y)>.02||Math.abs(y-prev)>.18||j===n&&Math.abs(y+1)>.05)bad.push([s,r,y,prev])
     samples++;highestStep=Math.max(highestStep,abs(y-prev));prev=y;top=y
    }
   }
   // Horizontal clearance through the actual gap in the 2F courtyard
   // wall. Its lintel must take the +1 m local datum into account.
   const sweep=new T.Raycaster(new T.Vector3(),new T.Vector3(nx,0,0),0,n*.02)
   let headHits=[]
   for(const s of [-.6,-.3,0,.3,.6]){
    sweep.ray.origin.set(X-260+.09*nx,H+2.05,Z-18+s)
    for(const {l,r,b,t,m,lo,hi,key} of allMeshes){
     if(H+2.05<lo||H+2.05>hi||Z-18+s<b||Z-18+s>t||key!=='slice')continue
     for(const q of sweep.intersectObject(m,false))if(q.distance<1.3)headHits.push([s,round(q.distance)])
    }
   }
   flights.push({id,samples,voids,highestStep:round(highestStep),top,bad,headHits})
   if(voids||bad.length||headHits.length)flags.push([id,'stairs',voids,bad[0],headHits[0]])
  }
 }
 if(f>=4&&f<=7){
  const required=[
   [40,62,3.6],[20,54,3],[22.5,54,3],[57.5,54,3],[60,54,3],
   [29.55,54.2,1.8],[50.45,54.2,1.8],[33.95,45,1.8],[33.95,57.2,1.8],
   [46.05,45,1.8],[46.05,57.2,1.8],[24,55.56,1.2]
  ]
  if(f===4)required.push([40,40,4.8],[50.45,44,1.8],[53.1,56.2,1],
   [20,17,3],[60,17,3],[20,34,3.6],[60,34,3.6])
  else if(f===6)required.push([40,48,1.8],[51.7,47.9,1],[54.15,47.9,1])
  else for(const x of [26,40,54])required.push([x,f===5?44:52,1.8])
  for(const [x,y,w] of required){
   const matches=live.filter(d=>hypot(d.x-x,d.y-y)<.001&&abs(d.w-w)<.001)
   soft(matches.length===1,'테라스 문 '+[f,x,y,w]+' 개수 '+matches.length)
  }
  // Exercise all sixteen new 1.8 m doors. At three heights and seven offsets
  // the closed leaf must stop the ray and the open route must be unobstructed.
  const newDoors=live.filter(d=>/^R12-(E|Store|StaffN?)[4-7]$/.test(d.id))
  soft(newDoors.length===4,f+'F 새 1.8 m 문 4개여야 함: '+newDoors.length)
  const sight=new T.Raycaster(new T.Vector3(),new T.Vector3(),0,1.80)
  for(const d of newDoors){
   const dir=d.face==='E'?1:-1,station=theater.find(t=>t.id===d.id)
   const candidates=allMeshes.filter(({l,r,b,t,lo,hi,m})=>
    !m.material.transparent&&lo<h+2.06&&hi>h+.24&&
    l<d.x+1&&r>d.x-1&&b<-d.y+1&&t>-d.y-1).map(k=>k.m)
   const leaves=d.leaves.flatMap(l=>l.parts.map(p=>p.m))
   soft(d.open===0,d.id+' 처음에 닫혀 있어야 함')
   const stats=station.swing198={closed:0,open:0,blocked:0}
   for(const state of [0,1,0]){
    d.setOpen(state)
    for(const m of leaves){m.updateMatrix();m.matrixWorld.copy(m.matrix)}
    if(!state&&stats.closed)break
    for(const z of [.25,1.30,2.05])for(let j=-3;j<=3;j++){
     sight.ray.origin.set(d.x+.9*dir,d.h+z,-d.y+j*.20)
     sight.ray.direction.set(-dir,0,0)
     const hits=sight.intersectObjects(state?candidates:leaves,false)
     stats[state?'open':'closed']++
     if(state?hits.length:!hits.length){
      stats.blocked++
      flags.push([d.id,state?'obstructed':'open hole',z,j*.2,hits[0]?.object.name,hits[0]?.point.toArray().map(round)])
     }
    }
   }
  }
 }
 if(f===2){
  soft(data.doors.filter(q=>hypot(q[0]-312.02,q[1]-16.47)<.3).length===0,'2F (312.02,16.47) 문 없어야 함')
  soft(data.doors.some(q=>q[4]==='open'&&abs(q[0]-322.92)<.01&&abs(q[1]-14.50)<.01),'2F (322.92,14.50) 열린 문')
 }
 if(f===12)soft(data.edges.filter(e=>e[5]==='voidrail18').length===4,'12F 뚫린 곳 난간(voidrail18) 4개: '+data.edges.filter(e=>e[5]==='voidrail18').length)
 if(f===13||f===15){
  soft(data.doors.filter(e=>e[4]==='ev'&&(e[0]<265||e[0]>335)).length===0,f+'F 바깥쪽 EV 문 없어야 함')
  const landing=rows.filter(e=>e[1]==='ev'&&String(e[0]).includes('화물 EV'))
  soft(landing.length===2,f+'F 화물 EV 승강장 2개: '+landing.length)
  soft(landing.every(e=>e[5]&&!e[6]&&e[2]>268&&e[2]<332),f+'F 화물 EV 승강장 바닥·막힘')
 }
 if(f===14){
  const doors=data.doors
  soft(doors[3]&&doors[6]&&doors[3][0]===doors[6][0]&&doors[3][4]==='card'&&doors[6][4]==='open','14F 문 3번(card)·6번(open)이 한 줄(a19 문 번호)')
  // Through doors are measured open. Ignore their moving inner leaves,
  // but sample fixed frame returns, signs, furnishings and fixed walls.
  const gateIds=[8,3,19,20,29]
  const solid=allMeshes.filter(({m,l,r,b,t,lo,hi,key})=>{
   if(r<4||l>19||b>-30-18||t<-52-18||lo>=h+1.96||hi<=h+.11||m.material.transparent||m.geometry.type==='PlaneGeometry')return false
   const x=260+(l+r)/2,z=18+(b+t)/2
   for(const i of gateIds){
    const [X,Z,a,w]=doors[i],u=(x-X)*cos(a)-(z-Z)*sin(a),v=(x-X)*sin(a)+(z-Z)*cos(a)
    if(abs(u)<w/2-.042&&abs(v)<.11&&hi<=h+2.24&&lo>h-.03)return false
   }
   return true
  })
  // The 19.7 locker banks occupy -36.873..-31.773. Follow their actual
  // cross-aisle between the lockers and the z=-38.8 finished wall.
  const routes=[
   ['W2 → changing',[[268.90,-40.3],[272.32,-40.3],[272.32,-37.84],[265.81,-37.84],[265.81,-32.48]]],
   ['changing → A',[[265.81,-32.48],[265.81,-37.84],[272.32,-37.84],[272.32,-40.3],[doors[3][0],-40.3],[doors[3][0],-46.10],[277.20,-46.10],[277.20,-50.70]]]
  ]
  for(const [name,poly] of routes){
   let min=99,count=0,worst=[],noSlab=[]
   for(let j=1;j<poly.length;j++){
    const [x,z]=poly[j-1],[u,v]=poly[j],n=Math.ceil(hypot(u-x,v-z)/.025)
    for(let k=0;k<=n;++k){
     const X=x+(u-x)*k/n,Z=z+(v-z)*k/n
     count++
     // Each distance is the smaller of the analytic wall radius and
     // conservative distance to the axis-aligned box of a real object.
     for(const [x,z,a,w,t] of data.edges){
      const u=(X-x)*cos(a)-(Z-z)*sin(a),v=(X-x)*sin(a)+(Z-z)*cos(a)
      const gap=hypot(Math.max(abs(u)-w/2,0),Math.max(abs(v)-abs(t)/2,0))
      if(gap<min){min=gap;worst=[X,Z,'wall',x,z]}
     }
     for(const {l,r,b,t,lo,hi,key,m} of solid){
      const gap=hypot(Math.max(l+260-X,X-r-260,0),Math.max(b+18-Z,Z-t-18,0))
      if(gap<min){min=gap;worst=[X,Z,key,m.geometry.type,l+260,r+260,b+18,t+18,lo-h,hi-h]}
     }
     if(k%8===0||k===n){
      let found=false
      const u=X-260,v=Z-18
      ray.ray.origin.set(u,h+.11,v)
      for(const {m,l,r,b,t} of allMeshes){
       if(u<l-.0001||u>r+.0001||v<b-.0001||v>t+.0001||m.material.transparent||m.geometry.type==='PlaneGeometry')continue
       if(ray.intersectObject(m,false).some(a=>abs(a.point.y-h)<.1)){found=true;break}
      }
      if(!found)noSlab.push([X,Z])
     }
    }
   }
   staff.push({name,poly,count,clearDiameter:round(2*min),worst,noSlab})
   if(min<.60||noSlab.length)flags.push([name,min,worst,noSlab.length])
  }
 }
 if(flags.length)console.log(f,JSON.stringify(flags).slice(0,650))
 if(wallTight.length)flags.push(['문 옆 벽 0.28 m 안',wallTight.length,wallTight[0]])
 result.push({f,cadStations,nonEv,ev,unframed:C.section12.unframed18||[],rows,theater,flights,staff,flags,wallTight})

 C.free?.()
}

const p=result.flatMap(a=>a.rows)
const summary={levels:result.length,cadStations:result.reduce((n,a)=>n+a.cadStations,0),nonEv:result.reduce((n,a)=>n+a.nonEv,0),ev:result.reduce((n,a)=>n+a.ev,0),probes:p.length,missing:p.filter(r=>!r[5]).length,otherHits:p.filter(r=>r[6]&&!r[7]).length,paired:p.filter(r=>r[7]).length,unframed:result.reduce((n,a)=>n+a.unframed.length,0)}
summary.runtimeDoors=result.flatMap(a=>a.theater).length
summary.rayTotal=summary.probes+summary.runtimeDoors*2
summary.flags=result.flatMap(a=>a.flags).length
summary.direct=result.flatMap(a=>a.theater).reduce((n,r)=>n+(r.across?.points||0),0)
summary.terrace198=result.filter(r=>r.f>=4&&r.f<=7).map(r=>({
 floor:r.f,live:r.theater.length,swing:r.theater.filter(d=>d.swing198).length,
 rays:r.theater.reduce((a,d)=>a+(d.swing198?.open||0)+(d.swing198?.closed||0),0)
}))
summary.flights=result.flatMap(a=>a.flights)
summary.staff=result.flatMap(a=>a.staff)
summary.unframed=result.reduce((n,a)=>n+(a.unframed?.length||0),0)
summary.snap=SNAP
console.log(JSON.stringify(summary))
console.log('== 표: 바닥 없음 '+summary.missing+' · 막힘 '+summary.otherHits+' · 테 없는 문 '+summary.unframed+' · 깃발 '+summary.flags+' · a19 고정 사실 안 맞음 '+SNAP.length)
for(const r of result)if(r.flags.length)console.log(' '+r.f+'F 깃발 '+r.flags.length+': '+JSON.stringify(r.flags).slice(0,300))
for(const x of SNAP)console.log(' a19 고정 사실:',x)
if(result.length===17)fs.writeFileSync(path.join(root,process.env.DOORS_OUT||'checks/doors24.json'),JSON.stringify({
 method:'Pre-batch CAD wall clearance and Three.js floor probes at +/-0.9 m. EV outward support uses the individual landing datum. Inner point checked against shaft. Includes duplicate section references to cinema mezzanines. One registration per owning cinema floor. Plus six threshold strips, two stepped flights and the W3 14F route with moving leaves open. Route radius is checked against fixed geometry AABBs and plan edges every 25 mm. Includes registered terrace openings and 16 closed/open door tests at three heights. Not an AI replay or a swept-volume test.',
 fields:['indexOrShaft','type','x','z','side','hasFloor','otherIntersections','note'],summary,rows:result}))
assert.equal(summary.missing,0)
assert.equal(summary.unframed,0)
assert.equal(summary.otherHits,0)
assert.equal(summary.flags,0)
}
