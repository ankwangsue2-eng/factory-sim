'use strict'
// Compare the live floor generator with the R10 snapshot, before the separate gate group is attached.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const root=process.argv.includes('--snapshot')&&process.argv[3]?path.resolve(process.argv[3]):path.resolve(__dirname,'..')
const load=n=>require(path.join(root,n))
const T=load('B5/src/three.js')
global.window=global
load('B1/B1.js')
global.DEPT_PARK=load('B1/dept_park.js')
global.DEPT_FOOD=load('B1/dept_food.js')
for(const f of ['b1back','b1fire','b1wc','b1staff','b1store','light','mat'])load('B1/dept_'+f+'.js')
const base=load('B1/dept_build.js').build(T,DEPT_FLOORS.B1,{walls:false})
const {F,Q}=DEPT_FOOD._foot()
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex')
const touch=(x,z,dx,dz)=>x+dx>283&&x-dx<320&&z+dz>4&&z-dz<14.5
const gate=({c:[x,z],u:[u,v],hl,hw})=>touch(x,z,Math.abs(u*hl)+Math.abs(v*hw),Math.abs(v*hl)+Math.abs(u*hw))
const ring=f=>f.room==='corridor'&&['의자','식탁'].includes(f.n)&&f.c[0]>281&&f.c[0]<284&&f.c[1]>13.3&&f.c[1]<17.2
const seats=f=>['B1-14','B1-15'].includes(f.room)&&['의자','식탁'].includes(f.n)&&gate(f)
const ringShift=F.filter(ring),plazaLoss=F.filter(seats),rest=F.filter(f=>!ring(f)&&!seats(f))
const brands=load('B1/placements.json')
const signOverlap=brands.flatMap(s=>[s.logo,s.food]).filter(([x,y,z,nx,nz,w,h])=>touch(x,z,Math.abs(nz*w/2),Math.abs(nx*w/2)))
const walls=base.nav.wseg,doors=base.nav.doorhw
const ww=walls.filter(([x,z,dx,dz,L,W])=>touch(x,z,Math.abs(dx*L/2)+Math.abs(dz*W/2),Math.abs(dz*L/2)+Math.abs(dx*W/2)))
const lamps=[],inside=[],reservedCore=[]
for(const obj of base.group.children){
 const p=obj.geometry.attributes.position.array
 for(let i=0;i<p.length;i+=9){
   const tri=[i,i+3,i+6].map(j=>[p[j],p[j+1],p[j+2]])
   if(!tri.some(([x,y,z])=>touch(x,z,0,0)&&y>.03&&y<5))continue
   if(tri.filter(([x,y,z])=>touch(x,z,0,0)).every(([x,y,z])=>x>=315.7&&z>=12.90))reservedCore.push(tri)
   else inside.push(tri)
   if(tri.every(([x,y,z])=>Math.abs(y-2.748)<.0001))lamps.push(tri)
 }
}
const snap={
 sha256:{shops:hash(brands),roomsAndCores:hash(DEPT_FLOORS.B1),labels:hash(base.labels),doors:hash(doors),walls:hash(walls),queues:hash(Q),
   furniture:hash(rest),core:hash(reservedCore)},
 bounds:[283,4,320,14.5],units:'m',shops:brands.length,overlappingSigns:signOverlap.length,
 wallsInGate:ww.length,doorsInGate:doors.filter(d=>touch(d.p[0],d.p[1],0,0)).length,
 plaza:global.__hallSeats,removedForGate:{tables:plazaLoss.filter(f=>f.n==='식탁').length,chairs:plazaLoss.filter(f=>f.n==='의자').length},
 gateFurniture:F.filter(gate).length,gateLampFaces:lamps.length,gateVerticesAbove3cm:{triangles:inside.length,escS:reservedCore.length},
 unchangedFurniture:rest.length,ringTables:global.__ringSeats/4,shifted: ringShift.map(f=>({name:f.n,center:f.c}))
}
if(process.argv.includes('--snapshot')){
 console.log(JSON.stringify(snap,null,2))
}else{
 const old=require('./gateA10.json')
 const t={}
 for(const [k,v] of Object.entries(old.sha256))t['unchanged_'+k]=v===snap.sha256[k]
 t.noFurniture=snap.gateFurniture===0
 t.noOldLamps=snap.gateLampFaces===0
 t.noOtherObjects=snap.gateVerticesAbove3cm.triangles===0
 t.eighteenShops=snap.shops===18&&snap.overlappingSigns===0
 t.clearOpening=snap.wallsInGate===0&&snap.doorsInGate===0
 t.plazaSeats=['B1-14','B1-15'].every(k=>old.plaza[k].seats-snap.plaza[k].seats===42)
 t.ringVacated=old.ringTables===snap.ringTables&&snap.shifted.length===5&&old.shifted.every((f,i)=>{
   const n=snap.shifted[i]
   return n.name===f.name&&Math.abs(Math.hypot(n.center[0]-f.center[0],n.center[1]-f.center[1])-1.3)<.0001
 })
 for(const k of ['overlapCheck','aloneCheck','queueCheck','staffLaneCheck','selfCheck'])t[k]=DEPT_FOOD[k]().ok
 const result={pass:Object.values(t).every(Boolean),tests:t,before:old,after:snap}
 fs.writeFileSync(path.join(__dirname,'gateB1.json'),JSON.stringify(result,null,2)+'\n')
 if(!result.pass)process.exitCode=1
 console.log('B1 gate',result.pass?'PASS':'FAIL',Object.entries(t).filter(([k,v])=>!v).map(([k])=>k))
}
