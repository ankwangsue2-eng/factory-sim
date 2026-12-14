// Cinema occupies the former garden, below a future courtyard. All positions
// below are local to the original OX / OZ facade group. Keep the old source
// order available to the planting randomizer, so the street remains unchanged.
const oldPlanting={trees:D.trees,prisms:D.prisms}
const outsideCourt=([x,y])=>x<19||x>61||y<3||y>63
const removal={prisms:D.prisms.length,trees:D.trees.length,people:D.people.length,rails:D.rails.length}
D.prisms=D.prisms.filter(p=>p.o.some(outsideCourt))
D.rails=D.rails.filter(r=>r.p.some(outsideCourt))
D.people=D.people.filter(outsideCourt)
D.trees=D.trees.filter(outsideCourt)
for(const k in removal)removal[k]-=D[k].length
const courtPlan=window.CINEMA_PLAN
const entryPorts=courtPlan.ports.map(([x,y,w],index)=>({
 x,z:-y,w,lo:courtPlan.roof,hi:courtPlan.roof+2.6,nx:x<40?1:-1,nz:0,door:index+1,cut:0
}))
for(const lo of courtPlan.terrace){
 entryPorts.push({x:43.4,z:-62,w:3.6,lo,hi:lo+2.6,nx:0,nz:1,door:entryPorts.length+1,cut:0})
 if(lo>17)entryPorts.push({x:20,z:-54,w:3,lo,hi:lo+2.6,nx:1,nz:0,door:entryPorts.length+1,cut:0})
}
const courtArt=__ATRIUM_NOTES__
const cellRows=courtArt.windows.map(v=>{
 const [x,z]=v.outward_normal,q=Math.hypot(x,z)
 return {x:v.plan_x-OX,z:v.plan_z-OZ,nx:-x/q,nz:-z/q,lo:v.y_m_height,hi:v.y_m_height+v.h_m,w:v.w_m,b:v.brightness_0_1,kind:v.kind,cut:0}
})
// Remove a small rectangular patch under each opaque insert. This prevents
// sharp corners of the curved masonry from piercing the flat glass. Every
// cut returns to the backing. The five entrances have no blocking back face.
const reveals=Acc()
function courtSpans(a,b,cutT){
 const result=[]
 for(const c of [...entryPorts,...cellRows]){
  const u=p=>(p[0]-c.x)*c.nz+(p[1]+c.z)*c.nx
  const v=p=>(p[0]-c.x)*c.nx-(p[1]+c.z)*c.nz
  const u0=u(a),u1=u(b),r=.5*c.w+(c.door?0:.048)
  if(Math.min(u0,u1)>=r-1e-7||Math.max(u0,u1)<=-r+1e-7)continue
  const depth=c.door?2.55:1.1
  if(Math.min(Math.abs(v(a)),Math.abs(v(b)))>depth||Math.abs(u0-u1)<1e-7)continue
  cutT((-r-u0)/(u1-u0));cutT((r-u0)/(u1-u0))
  result.push({c,r,u})
 }
 return result.sort((a,b)=>a.c.lo-b.c.lo)
}
function returnStone(a,b,q){
 const {c,r,u}=q,ax=u(a),bx=u(b)
 const back=c.door?-.15:-.035
 const wall=(p,y)=>[p[0],y,-p[1]]
 const inset=(s,y)=>[c.x+c.nz*s+c.nx*back,y,c.z-c.nx*s+c.nz*back]
 const low=c.lo-(c.door?0:.048),high=c.hi+(c.door?0:.048)
 function reveal(a,b,c,d,n){
  if(new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).cross(new T.Vector3().fromArray(c).sub(new T.Vector3().fromArray(a))).dot(new T.Vector3().fromArray(n))<0)[b,d]=[d,b]
  const clr=new T.Color(q.c.door?'#A89984':'#3A2F25').convertSRGBToLinear()
  for(const p of [a,b,c,a,c,d]){reveals.p.push(...p);reveals.c.push(clr.r,clr.g,clr.b);reveals.n.push(...n)}
 }
 for(const y of c.door?[high]:[low,high])reveal(wall(a,y),wall(b,y),inset(bx,y),inset(ax,y),[0,y===high?-1:1,0])
 for(const [p,s] of [[a,ax],[b,bx]])if(Math.abs(Math.abs(s)-r)<1e-5){
  const f=-Math.sign(s)
  reveal(wall(p,low),wall(p,high),inset(s,high),inset(s,low),[f*c.nz,0,-f*c.nx])
 }
 c.cut+=Math.abs(ax-bx)
}
// Six metres per texture repeat. Half-bond 1.5 x .75 m boards and 10 mm joints.
function limestone(){
 const size=768
 const stone=cvT(size,size,(g,w,h)=>{
  const pixel=w/6,sx=1.5*pixel,sy=.75*pixel,gap=.01*pixel,rand=rng(13947)
  g.fillStyle='#C8BBA3';g.fillRect(0,0,w,h)
  for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
   const x=(i+(j%2)*.5)*sx,y=j*sy
   g.fillStyle='#D8CBB4';g.fillRect(x+gap*.5,y+gap*.5,sx-gap,sy-gap)
   g.fillStyle=rand()>.5?'rgba(115,98,78,.023)':'rgba(255,242,218,.038)'
   g.fillRect(x+gap,y+gap,sx-gap*2,sy-gap*2)
   g.fillStyle='rgba(255,253,234,.34)';g.fillRect(x+gap,y+gap,sx-gap*2,.55)
   g.fillStyle='rgba(128,116,96,.19)';g.fillRect(x+gap,y+sy-gap,sx-gap*2,.5)
  }
  fleck(g,w,h,compact?11000:29500,848,.04,1.14)
 },[4,HT/6])
 stone.anisotropy=compact?2:4
 const mat=new T.MeshStandardMaterial({map:stone,roughness:.84,metalness:0,fog:false})
 mat.onBeforeCompile=sh=>{
  sh.vertexShader='varying float noteHeight;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nnoteHeight=position.y;')
  sh.fragmentShader='varying float noteHeight;\n'+sh.fragmentShader.replace('#include <output_fragment>',
   'outgoingLight*=mix(.84,1.,smoothstep(17.,49.,noteHeight));\n#include <output_fragment>')
 }
 return mat
}
function buildNotes(root){
 const trim=Acc(),light=Acc(),halo=Acc(),values=[],opacity=[]
 const cube=new T.BoxGeometry(1,1,1).toNonIndexed(),plane=new T.PlaneGeometry(1,1).toNonIndexed()
 for(const row of cellRows){
  const {x,z,w,b,lo,hi,nx,nz}=row,h=hi-lo,a=Math.atan2(nx,nz)
  function piece(B,u,v,d,W,H,D,c){
   const g=(B===halo?plane:cube).clone().scale(W,H,D).rotateY(a)
   g.translate(x+u*nz+d*nx,(lo+hi)*.5+v,z-u*nx+d*nz)
   addGeo(B,g,c?new T.Color(c).convertSRGBToLinear():null,B===halo)
   if(B===light)for(let j=0;j<36;j++)values.push(b)
   if(B===halo)for(let j=0;j<6;j++)opacity.push(.12*b)
   g.dispose()
  }
  piece(trim,0,0,-.011,w+.12,h+.12,.05,'#3A2F25')
  for(const k of [-1,1]){
   piece(trim,0,k*(h+.03)/2,.025,w+.06,.03,.028,'#6E5233')
   piece(trim,k*(w+.03)/2,0,.025,.03,h,.028,'#6E5233')
  }
  piece(light,0,0,.025,w,h,.02)
  piece(halo,0,0,.046,w*1.6,h*1.6,1)
 }
 cube.dispose();plane.dispose()
 mesh(toGeo(reveals),MAT.vc,root)
 mesh(toGeo(trim),MAT.vc,root)
 const glass=new T.MeshStandardMaterial({
  color:new T.Color('#E9D2B0').convertSRGBToLinear(),roughness:.38,metalness:.03,
  emissive:new T.Color('#FFD9A8').convertSRGBToLinear(),emissiveIntensity:.12,transparent:false,fog:false
 })
 // One material and one draw for all brightnesses. b scales emissive, never albedo.
 glass.onBeforeCompile=sh=>{
  sh.vertexShader='attribute float notePower;varying float vNote;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvNote=notePower;')
  sh.fragmentShader='varying float vNote;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vNote;')
 }
 const faces=toGeo(light)
 faces.setAttribute('notePower',new T.Float32BufferAttribute(values,1))
 const front=mesh(faces,glass,root);front.name='Courtyard.lights'
 const glow=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:'attribute float gain;varying float k;varying vec2 coord;void main(){coord=uv*2.-1.;k=gain;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying float k;varying vec2 coord;void main(){vec2 a=max(abs(coord)-vec2(.51),vec2(0.));float f=max(exp(-13.*dot(a,a))-.05,0.);gl_FragColor=vec4(1.,.695,.39,k*f);}'
 })
 const gs=toGeo(halo)
 gs.setAttribute('gain',new T.Float32BufferAttribute(opacity,1))
 const veil=mesh(gs,glow,root);veil.name='Courtyard.halo';veil.visible=false
 function night(n){glass.emissiveIntensity=n>.9?1.2:n>0?.6:.12;veil.visible=n>.9}
 function audit(errors,wall,rim){
  const distribution={},ray=new T.Raycaster(),doorTests=[],blocked=[],rimMounts=[]
  let maxError=0,wrong=0
  for(const [i,r] of cellRows.entries()){
   distribution[r.kind]=(distribution[r.kind]||0)+1
   const verts=faces.attributes.position
   let seen=new T.Vector3(),W=0,H=0,depth=0
   for(let j=i*36;j<(i+1)*36;j++)seen.add(new T.Vector3().fromBufferAttribute(verts,j))
   seen.multiplyScalar(1/36)
   for(let j=i*36;j<(i+1)*36;j++){
    const x=verts.getX(j)-seen.x,y=verts.getY(j)-seen.y,z=verts.getZ(j)-seen.z
    W=Math.max(W,2*Math.abs(x*r.nz-z*r.nx));H=Math.max(H,2*Math.abs(y));depth=Math.max(depth,2*Math.abs(x*r.nx+z*r.nz))
    if(Math.abs(faces.attributes.notePower.getX(j)-r.b)>1e-6)wrong++
   }
   maxError=Math.max(maxError,Math.abs(r.w-W),Math.abs(r.hi-r.lo-H),Math.abs(.02-depth),
    seen.distanceTo(new T.Vector3(r.x+r.nx*.025,(r.hi+r.lo)*.5,r.z+r.nz*.025)))
   // Four dust lights at the sloping rim are surface mounts. They have no
   // backing cut: the entire rim profile is a protected, continuous element.
   if(r.cut===0&&r.kind==='dust'){
    const p=D.inner.slice().sort((a,b)=>Math.hypot(a[0]-r.x,a[1]+r.z)-Math.hypot(b[0]-r.x,b[1]+r.z))[0]
    if(r.hi<p[2]-RIM||r.hi>p[2]-1)errors.push('테두리 창 높이 '+i)
    rimMounts.push(i)
   }else if(Math.abs(r.cut-r.w-.096)>1e-4)errors.push('점유리 개구 '+i)
   if(Math.abs(r.x-40)<10&&r.z>-14&&r.lo<=30.5)errors.push('스크린 앞 창 '+i)
   for(const u of [-.48,0,.48]){
    ray.set(new T.Vector3(OX+seen.x+r.nx*2+r.nz*r.w*u,seen.y,OZ+seen.z+r.nz*2-r.nx*r.w*u),new T.Vector3(-r.nx,0,-r.nz))
    ray.far=2.1
    const hit=ray.intersectObjects([front,wall,rim],false)[0]
    if(hit?.object!==front)blocked.push([i,u])
   }
  }
  for(const p of entryPorts){
   const archOpen=p.lo===D.arch.prof[0][1]&&p.nz===1
   let valid=0
   for(const u of [-.497,0,.497,.51])for(const h of [.04,2.57,2.66]){
    ray.set(new T.Vector3(OX+p.x+4*p.nx+p.nz*u*p.w,p.lo+h,OZ+p.z+4*p.nz-p.nx*u*p.w),new T.Vector3(-p.nx,0,-p.nz))
    ray.far=5
    const blocked=ray.intersectObject(wall,false).length>0
    if(blocked===(!archOpen&&(h>2.6||Math.abs(u)>.5)))valid++
   }
   if(valid!==12||Math.abs(p.cut-(archOpen?0:p.w))>1e-4)errors.push('중정 개구부 '+p.door)
   doorTests.push({x:p.x,y:-p.z,archOpen,base:p.lo,width:p.w,height:2.6,valid})
  }
  const expected={note1:26,note2:6,note3:2,harm:4,dust:22,fermata:1,'fermata-dot':1}
  if(vertsCount()!==62||Object.entries(expected).some(([k,n])=>distribution[k]!==n)||
     entryPorts.length!==12||courtArt.meta.fire_rule_violations!==0||front.material.transparent||
     maxError>1e-5||wrong||blocked.length)errors.push('중정 점유리')
  function vertsCount(){return faces.attributes.position.count/36}
  return {windows:vertsCount(),distribution,maxError,wrong,blocked,rimMounts,doorTests,opaque:!glass.transparent,removal,
   fireRuleViolations:courtArt.meta.fire_rule_violations,nightHalo:veil.visible,emission:glass.emissiveIntensity}
 }
 return {night,audit}
}
