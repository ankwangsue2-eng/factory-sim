// Run from any working directory with Node.js 18+.
// Only trusted code from this local package is loaded. No browser or network.
// The renderer's own triangle writers run into fresh buffers for each floor.
// Independent polygon clipping and Three.js rays then test the emitted meshes.
'use strict'
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname,'..')
const T = require('../B5/src/three.js')
const read = f => fs.readFileSync(path.join(root,f),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n')
const sha = s => crypto.createHash('sha256').update(s.trim()).digest('hex')
const html = read('index.html')
const parking = html.slice(html.indexOf('function createParking(LEVEL)'))
const extract = (s,start,end) => {
 const a=s.indexOf(start),b=s.indexOf(end,a+start.length)
 assert(a>=0&&b>a,'Missing code '+start)
 return s.slice(a,b)
}
const records = JSON.parse(extract(html,'const floorSource=',';\nfunction createParking(LEVEL)').slice('const floorSource='.length))
const directionCode = read('B5/src/directions.js').replace('__EXIT_ROWS__',read('levels/exit_rows.json')).trim()
const hatchCode = read('B5/src/se11.js').trim()
const reference = {
 B2:[139,{S:9,N:9},1,4,'1a23c89755490972a04897b5b70d3b2d684912fa619964bb2185e3e47166803a'],
 B3:[347,{S:11,N:9},0,0,'3d4a3c1fae45d0dc79a0814a39e65d6eb5c69f2b186936cb2e2aec73bfd974d8'],
 B4:[264,{S:11},3,10,'433f32ffd7aa9917aa2f0418c2d8a2e45c88c7427240ad23680619e58a6d00c1'],
 B5:[265,{},0,0,'ec9e1e0b1f18b47cd4614d560e29e4fc34a6b70c0449534ceb9bfd3c4afcddc4']
}
function renderer() {
 assert.equal(T.REVISION,'147')
 for(const fragment of [directionCode,hatchCode,'if(!paintSE(pg,b_)){','DirectionBoards.place({A,plate,face,V3,LABELS,RSIGN,watt,mark});','await DirectionBoards.fit()'])
   assert(parking.includes(fragment),'Missing embedded source '+fragment.slice(0,40))
 const code = [
  'const P=F.park,nav3d=true,PKU=true,park=true,opt={},CAREA={},PAINTLOG=[],WATT=[],LABELS=[],RSIGN=[],OBJS={},seIslands=[]',
  'const col=h=>new T.Color(h), colD=col, colP=col, COL={}',
  extract(parking,'const PAL={','const FLOORC='),
  extract(parking,'const ACC=','const AO={'),
  extract(parking,'const V3=(x,y,z)','\n'),
  extract(parking,'const bb=pg=>','\n'),
  extract(parking,'function face(a,pts,','\n //'),
  extract(parking,'const plate=(a,x,y,z,','\n'),
  extract(parking,'const watt=(n,x,z,','const hangRec='),
  extract(parking,'const mark=(n,x,y,z,','\n'),
  extract(parking,'function paintPoly(rings,','const paintQ='),
  extract(html,'const wallAtt=v=>','\n'),
  extract(html,'function wallAt(walls,x,y,z,','\n'),
  'const FLOORVIEW={wallAt}, DEPT_BUILD={WALLH:1.2},window={b5Quality:{errors:[],pass:true}}',
  hatchCode, directionCode,
  'const islands=[]',
  'for(const [id,pg] of (P.islands||[]).entries()){const offset=A.paint.p.length;if(paintSE(pg,bb(pg)))islands.push({id,pg,points:A.paint.p.slice(offset),info:seIslands.at(-1)})}',
  'DirectionBoards.place({A,plate,face,V3,LABELS,RSIGN,watt,mark})',
  'DirectionBoards.fit()',
  'return {islands,board:window.b5Quality.exitBoards,A,WATT,LABELS,RSIGN,OBJS}'
 ]
 return Function('T','F','LEVEL','SPEC','PRINT','game',code.join('\n'))
}
const round = n => Number(n.toFixed(7))
const cross = (a,b,c) => (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
function area(poly){
 let a=0
 for(let i=2;i<poly.length;i++)a+=cross(poly[0],poly[i-1],poly[i])/2
 return Math.abs(a)
}
// Convex clipping is applied independently to each triangle of a stepped island.
function overlap(poly,boundary){
 const s=cross(boundary[0],boundary[1],boundary[2])>0?1:-1
 for(let i=0;i<boundary.length&&poly.length;i++){
  const a=boundary[i],b=boundary[(i+1)%boundary.length],old=poly
  poly=[]
  for(let j=0;j<old.length;j++){
   const c=old[j],d=old[(j+1)%old.length],p=s*cross(a,b,c),q=s*cross(a,b,d)
   if(p>=0)poly.push(c)
   if((p<0)!==(q<0))poly.push([c[0]+(d[0]-c[0])*p/(p-q),c[1]+(d[1]-c[1])*p/(p-q)])
  }
 }
 return area(poly)
}
function checkIsland(island,stalls){
 const {id,pg,points,info}=island,ring=pg[0]
 const domain=T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[]).map(t=>t.map(i=>ring[i]))
 const [x0,z0,x1,z1]=info.bounds
 const guards=[]
 for(const [index,s] of stalls.entries()){
  const xx=s.p[0].map(v=>v[0]),zz=s.p[0].map(v=>v[1])
  const l=Math.min(...xx)-.05,r=Math.max(...xx)+.05,n=Math.min(...zz)-.05,b=Math.max(...zz)+.05
  if(l>=x1||r<=x0||n>z1+.01||b<z0-.01)continue
  guards.push({index,box:[[l,n],[r,n],[r,b],[l,b]]})
 }
 const slopes=[],thin=[],innerEdges=[],at={base:0,stripe:0,border:0}
 let spill=0,inStall=0
 assert.equal(points.length%9,0)
 for(let i=0;i<points.length;i+=9){
  const tri=[0,3,6].map(d=>[points[i+d],points[i+d+2]])
  const height=points[i+1],A=area(tri)
  assert(A>1e-10,'Degenerate paint')
  const band=height===.012?'stripe':height===.013?'border':height===.0105?'base':null
  assert(band,'Unknown paint layer')
  at[band]+=A
  spill+=Math.max(0,A-domain.reduce((a,b)=>a+overlap(tri,b),0))
  for(const g of guards)inStall+=overlap(tri,g.box)
  if(band==='border')for(const [x,z] of tri){
   if(!info.outline.some(([X,Z])=>Math.hypot(x-X,z-Z)<1e-6))innerEdges.push(x-z)
  }
  if(band!=='stripe')continue
  const k=tri.map(([x,z])=>x-z),a=Math.min(...k),b=Math.max(...k)
  thin.push([a,b])
  for(let j=0;j<3;j++){
   const [x,z]=tri[j],[X,Z]=tri[(j+1)%3]
   if(Math.abs((X-x)-(Z-z))<1e-7&&Math.abs(X-x)>.02)slopes.push(round(x-z))
  }
 }
 const bands=[]
 for(const [lo,hi] of thin.sort((a,b)=>a[0]-b[0])){
  const last=bands.at(-1)
  if(!last||lo>last[1]+1e-7)bands.push([lo,hi])
  else last[1]=Math.max(last[1],hi)
 }
 // The first and last strokes sometimes end at the corner before reaching
 // their full width. Intersect the theoretical bands with the inner rim.
 const center=(x0+x1-z0-z1)/2,half=.06*Math.SQRT2,expected=[]
 for(let i=-12;i<=12;i++){
  const a=Math.max(Math.min(...innerEdges),center+i*.9-half)
  const b=Math.min(Math.max(...innerEdges),center+i*.9+half)
  if(a<b)expected.push([a,b])
 }
 assert.equal(bands.length,expected.length)
 for(const [j,[a,b]] of bands.entries()){
  assert(Math.abs(a-expected[j][0])<1e-6&&Math.abs(b-expected[j][1])<1e-6,'Clipped stripe width and pitch')
  assert(slopes.some(q=>Math.abs(q-a)<1e-6||Math.abs(q-b)<1e-6),'45 degree edge')
 }
 assert.equal(info.bars,bands.length)
 assert(Math.abs(at.base-area(info.outline))<1e-7&&Math.abs(at.stripe-info.area)<1e-7,'Painted area')
 assert(at.border>0&&spill<1e-7&&inStall<1e-7,'SE spill or stall intrusion')
 return {islandIndex:id,side:info.side,boundsM:info.bounds.map(round),bars:bands.length,triangles:points.length/9,
  stripeWidthM:.12,spacingAlongXM:.9,angleDegrees:45,adjacentStallIndices:guards.map(g=>g.index),
  paintAreaM2:Object.fromEntries(Object.entries(at).map(([k,v])=>[k,round(v)])),outsideIslandM2:round(spill),insideStallsOrLinesM2:round(inStall)}
}

function checkSigns({board,A,WATT,LABELS,RSIGN,OBJS},PRINT,walls){
 const name='출구방향표지',rows=PRINT.exitDir||[]
 assert(board.pass,board.errors.join(', '))
 assert.deepEqual(board.rows,rows)
 assert.deepEqual(JSON.parse(JSON.stringify(WATT)),PRINT.wallAttach.filter(q=>q.n===name))
 assert.deepEqual(OBJS[name],PRINT.objs[name])
 assert.equal(RSIGN.length,rows.length)
 assert.equal(LABELS.length,2*rows.length)
 assert.equal(A.solid.p.length,rows.length*36)
 assert.equal(A.glow.p.length,rows.length*54)
 const planes=walls.map(w=>{
  const m=new T.Mesh(new T.BoxGeometry(w.length_m,3,w.thick_m))
  m.position.set(w.cx,1.5,w.cz)
  m.rotation.y=-Math.atan2(w.dz,w.dx)
  m.updateMatrixWorld(true)
  return m
 })
 const ray=new T.Raycaster()
 ray.near=.08;ray.far=3
 const output=[]
 for(const [i,row] of rows.entries()){
  const {x,z,y,fx,fz,w,h,arrow}=row,face=RSIGN[i],protect=PRINT.protect.filter(p=>p.n===name)[i]
  assert.deepEqual([face.x,face.z,face.fx,face.fz],[protect.x,protect.z,protect.fx,protect.fz])
  assert.deepEqual([face.w,face.h,face.y],[2.7,.9,2.2])
  assert(Math.abs(protect.hw-w*.5)<1e-6&&Math.abs(protect.y0-y+h*.5)<1e-6&&Math.abs(protect.y1-y-h*.5)<1e-6)
  const dx=face.x-x-.045*fx,dz=face.z-z-.045*fz
  assert(Math.hypot(dx,dz)<.0051,'Wall coordinate')
  assert(walls.some(q=>Math.abs(fx*q.dx+fz*q.dz)<1e-6&&
    Math.abs((x-q.cx)*q.dx+(z-q.cz)*q.dz)<q.length_m/2+.0051&&
    Math.abs((x-q.cx)*fx+(z-q.cz)*fz-q.thick_m*.5)<.0051),'Not on a wall')
  for(const u of [-.48,0,.48]){
   ray.set(new T.Vector3(x+fz*u*w,y,z-fx*u*w),new T.Vector3(fx,0,fz))
   assert.equal(ray.intersectObjects(planes,false).length,0,'Wall in front of exit board')
  }
  for(const id of [2*i,2*i+1]){
   const label=LABELS[id]
   assert(PRINT.labels.some(l=>Object.keys(l).length===Object.keys(label).length&&Object.keys(l).every(k=>l[k]===label[k])),'Missing or mismatched exit text')
  }
  const projected=(geometry,j,n)=>{
   let left=Infinity,right=-Infinity,base=Infinity,top=-Infinity,depth=0
   for(let k=j;k<j+n*3;k+=3){
    const X=geometry.p[k]-face.x,Z=geometry.p[k+2]-face.z,Y=geometry.p[k+1]
    const along=X*fz-Z*fx
    left=Math.min(left,along);right=Math.max(right,along);base=Math.min(base,Y);top=Math.max(top,Y)
    depth=Math.max(depth,Math.abs(X*fx+Z*fz))
    assert.deepEqual(geometry.n.slice(k,k+3),[fx,0,fz])
   }
   return {left,right,base,top,depth}
  }
  const plate=projected(A.solid,i*36,6),tip=projected(A.glow,i*54,18)
  assert(Math.abs(plate.left+w*.5)<1e-6&&Math.abs(plate.right-w*.5)<1e-6&&
    Math.abs(plate.base-y+h*.5)<1e-6&&Math.abs(plate.top-y-h*.5)<1e-6&&Math.abs(plate.depth-.015)<1e-6,'Panel dimensions')
  const direction=tip.left>0?'right':tip.right<0?'left':'mixed'
  assert.equal(direction,arrow,'Arrow side')
  assert(Math.abs(Math.max(Math.abs(tip.left),Math.abs(tip.right))-1.125)<1e-6&&tip.depth<1e-6,'Arrow tip')
  const [X,Y,Z]=board.arrowTips[i]
  assert(Math.abs((X-face.x)*fz-(Z-face.z)*fx-(direction==='right'?1:-1)*1.125)<1e-6&&Y===y)
  output.push({wallXZ:[x,z],normalXZ:[fx,fz],faceXYZ:[face.x,y,face.z].map(round),arrow:direction,tipXYZ:[X,Y,Z].map(round)})
 }
 for(const m of planes){m.geometry.dispose();m.material.dispose()}
 return {count:rows.length,left:board.left,right:board.right,labels:LABELS.length,wallAttachments:WATT.length,
  clearRays3m:3*output.length,panels:output}
}
function testLevel(level,build){
 const [stalls,sides,left,right,hash]=reference[level]
 const dir=level==='B5'?'B5/src/spec/':'levels/'
 const plan=read('levels/'+level+'.js'),signs=read(dir+level+'_signs_objects.json')
 assert(html.includes(plan.trim()),level+' embedded plan')
 const F=JSON.parse(plan.slice(plan.indexOf('={"n"')+1,plan.lastIndexOf('}')+1))
 const [SPEC,MARKS,PRINT]=JSON.parse(records[level])
 for(const [k,v] of [['walls_doors',SPEC],['floor_marks',MARKS],['signs_objects',PRINT]])
  assert.deepEqual(v,JSON.parse(read(dir+level+'_'+k+'.json')),level+' '+k)
 assert.equal(sha(signs),hash,'Source survey hash')
 assert.equal(F.park.stalls.length,stalls);assert.equal(MARKS.stalls.length,stalls)
 // FLOORVIEW uses the full wall behind each item before cutaway. The tag is
 // only checked for presence here. The geometric test uses the measured walls.
 const game={fvw:SPEC.walls.map(q=>({x:q.cx,z:q.cz,dx:q.dx,dz:q.dz,L:q.length_m,t:q.thick_m,h:F.h,v:1}))}
 const draw=build(T,F,level,SPEC,PRINT,game)
 const hatches=draw.islands.map(s=>checkIsland(s,F.park.stalls))
 assert.equal(hatches.length,Object.keys(sides).length)
 assert.deepEqual(Object.fromEntries(hatches.map(q=>[q.side,q.bars])),sides)
 const exits=checkSigns(draw,PRINT,SPEC.walls)
 assert.deepEqual([exits.left,exits.right],[left,right])
 return {pass:true,signsSha256:hash,stalls,hatches,exits}
}
const result={pass:false,engine:'Three.js r'+T.REVISION,reproduce:'node checks/parking11.cjs',
 scope:'Offline geometry checks only. Embedded plan, surveys, paint and exit meshes. No GPU or performance measurement.',
 levels:{},errors:[]}
try{
 const build=renderer()
 for(const k of Object.keys(reference)){
  try{result.levels[k]=testLevel(k,build)}
  catch(e){result.errors.push(k+' '+String(e.stack||e).slice(0,1200))}
 }
 const all=Object.values(result.levels),sum=f=>all.reduce((a,b)=>a+f(b),0)
 result.totals={stalls:sum(x=>x.stalls),islands:sum(x=>x.hatches.length),stripes:sum(x=>x.hatches.reduce((a,v)=>a+v.bars,0)),
  exitBoards:sum(x=>x.exits.count),left:sum(x=>x.exits.left),right:sum(x=>x.exits.right),exitLabels:sum(x=>x.exits.labels),
  clearRays3m:sum(x=>x.exits.clearRays3m)}
 result.pass=all.length===4&&!result.errors.length
}catch(e){result.errors.push(String(e.stack||e).slice(0,1200))}
fs.writeFileSync(path.join(__dirname,'parking11.json'),JSON.stringify(result,null,2)+'\n')
console.log(JSON.stringify({pass:result.pass,...result.totals,errors:result.errors}))
if(!result.pass)process.exitCode=1
