// R19.11, fixed arrival axes from the issued floor table.
function vertical1910(){
 const api=globalThis.Stair1910
 if(!api)throw Error('지하 계단 공통 함수가 없습니다')
 game.group.userData.stair193={revision:'19.11',rects:10}
 const paths=[],holes=[]
 for(const [id,,k,,bb] of plan.schedule1910){
  if(k!=='stair')continue
  const key=id.split('.')[0]
  const p=api.plan({level:LEVEL,id:key,box:bb,north:key==='S'||key==='S동',below:LEVEL!=='B5',above:true})
  paths.push(p);holes.push(...p.holes)
 }
 // Clip only the original floor and its paint. The complete upward/downward flights are added next.
 for(const m of game.group.children){
  if(m.isMesh&&!m.isInstancedMesh&&m.geometry?.attributes?.position&&!m.userData.entries&&m.name!=='pguide_sensors')lifts18.cut(T,m.geometry,holes)
 }
 if(pit)lifts18.cut(T,pit.geometry,holes)
 const batches=[[],[]];let layer=0
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.78,metalness:.02})
 const geo=[new T.BoxGeometry(1,1,1),new T.CylinderGeometry(1,1,1,8)]
 const up=new T.Vector3(0,1,0)
 const append=(g,x,z,y,sx,sy,sz,col,rot=new T.Quaternion())=>{
  const a=batches[layer];(a[g]??=[]).push([new T.Matrix4().compose(new T.Vector3(x,y,z),rot,new T.Vector3(sx,sy,sz)),new T.Color(col==='#DCD3C4'?'#8A8E94':col).convertSRGBToLinear()])
 }
 const args={
  box(x,z,y,w,d,h,c){append(0,x,z,y+h*.5,w,h,d,c)},
  rod(x,z,y,u,v,h,r,c){
   const dir=new T.Vector3(u-x,h-y,v-z),L=dir.length()
   if(L>.0001)append(1,(x+u)/2,(z+v)/2,(y+h)/2,r,L,r,c,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
  },
  label(x,z,y,t,a){game.labels.push({t,x,z,y,w:1.01,h:.30,kind:'paint',rot:a,fg:'#F4F1EA',bg:'#29374B'})},
  overhead(fn){layer=1;fn();layer=0}
 }
 const lower=[],high=[]
 for(const path of paths){
  const metrics=api.draw(path,args)
  lower.push({id:path.id,box:path.box,up:path.up,down:path.down,holes:path.holes,pass:path.pass,metrics})
 }
 for(const [k,parts] of batches.entries())parts.forEach((rows,g)=>{
   const b=new T.InstancedMesh(geo[g],mat,rows.length)
   b.name=LEVEL+' 계단 '+(k?'상부':'수직 연결')
   rows.forEach(([matrix,color],n)=>{b.setMatrixAt(n,matrix);b.setColorAt(n,color)})
   b.frustumCulled=false;b.matrixAutoUpdate=false;b.receiveShadow=true
   if(k)high.push(b)
   S.add(b)
 })
 return {lower,high}
}
let stairModel1910
function review1910(model,spec,marks,stairs){
 const errors=[],n=model.nav,spaces=plan.schedule1910
 const stalls=marks.stalls,boxes=stalls.map(({c:[x,z],width:w,depth:h,face:[dx]})=>{
  const a=(dx?h:w)/2,b=(dx?w:h)/2
  return [x-a,z-b,x+a,z+b]
 })
 function overlap([a,b,c,d],[x,z,u,v]){return Math.min(c,u)-Math.max(a,x)>.011&&Math.min(d,v)-Math.max(b,z)>.011}
 if(stalls.length!==({B2:122,B3:344,B4:258,B5:253})[LEVEL]||n.stalls.length!==stalls.length||new Set(stalls.map(t=>t.num)).size!==stalls.length)errors.push('주차칸 원장 대조')
 for(const [i,b] of boxes.entries()){
  for(let j=i+1;j<boxes.length;j++)if(overlap(b,boxes[j]))errors.push('주차 중첩 '+i+' '+j)
  for(const [id,,,,p] of spaces)if(overlap(b,p))errors.push('주차칸과 실 중첩 '+i+' '+id)
 }
 for(const d of n.doors)if(d.skip&&!d.skip.includes('열린 경계'))errors.push('문 미반영 '+d.a+' '+d.b+' '+d.skip)
 if(stairs.lower.length!==10||stairs.lower.some(p=>!p.pass))errors.push('계단 높이 또는 폭')
 for(const o of model.group.children)if(o.geometry?.attributes?.position?.array&&!o.geometry.attributes.position.array.every(Number.isFinite))errors.push('좌표 '+o.name)
 return {errors,placements:n.placements,panels:plan.panels1910,materials:plan.materials1910,spaces:spaces.length,stalls:stalls.length,doors:spec.doors.length,walls:spec.walls.length,dropoff:plan.park.dropoff1910,stairs:stairs.lower,oneway:plan.park.oneway}
}

