// R14. node checks/retail14.cjs [--reference]. The reference option needs a sibling a13.
// Rebuild the real unbatched Three.js storeys; only canvas drawing is stubbed.
// All coordinates are in metres. Contacts up to .020 m are non-failing.
const fs=require('fs'),path=require('path'),crypto=require('crypto')
const ref=process.argv.includes('--reference'),stage=ref?'a13':'a14'
const root=path.resolve(__dirname,ref?'../../a13':'..')+'/'
const read=p=>fs.readFileSync(root+p,'utf8'),baseline=path.join(__dirname,'retail14.a13.json')
const T=global.T=require(root+'B5/src/three.js')
global.V=T.Vector3;global.window=global;global.innerWidth=1680;global.innerHeight=960
require(root+'src/source/jyp_data.js')
global.FACADE_JSON=JSON.parse(read('src/source/외부_facade.json'))
const fake=new Proxy({measureText:x=>({width:x.length*36}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}})
global.document={createElement:()=>({getContext:()=>fake})}
const parts=['plan','kit','finish12','batch','section12','wc13','decor13','cutview12'].map(k=>read('cinema/'+k+'.js'))
const [create,build,plan,clip]=new Function(parts.join('\n')+'\nreturn [kit11,section12,sectionFloors12,sectionWorld12]')()
const {abs,sin,cos,hypot,min,max}=Math
const near=(x,y,t=.0002)=>abs(x-y)<=t
const small=n=>Number(n.toFixed(5))
const tol=.0200001
const hash=data=>crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex')
const r={stage,planHash:hash(plan.slice(0,12)),levels:[],checks:[],issues:[]}
const check=(id,f,test,details)=>{
 const entry={id,level:f+'F',ok:!!test,...details}
 r.checks.push(entry);if(!entry.ok)r.issues.push(id+'@'+f)
}
function mesh(m,h){
 const p=m.position,s=m.scale
 return {x:p.x+260,z:p.z+18,b:p.y-s.y/2-h,t:p.y+s.y/2-h,w:s.x,d:s.z,a:m.rotation.y}
}
// Greatest separating distance of the two oriented footprints. Negative = overlap.
function sep(a,b){
 const dx=a.x-b.x,dz=a.z-b.z
 const support=(p,t)=>(p.w*abs(cos(p.a-t))+p.d*abs(sin(p.a-t)))/2
 return max(...[a.a,b.a,a.a+Math.PI/2,b.a+Math.PI/2].map(t=>abs(dx*cos(t)-dz*sin(t))-support(a,t)-support(b,t)))
}
function distance(p,b){
 const x=p.x-b.x,z=p.z-b.z
 return hypot(max(0,abs(x*cos(b.a)-z*sin(b.a))-b.w/2),max(0,abs(x*sin(b.a)+z*cos(b.a))-b.d/2))
}
function wood(C){
 const {z0,z1}=JYP_DATA.prisms.find(q=>q.m==='woodceil')
 const o=new T.Mesh(new T.BoxGeometry(10,z1-z0,16),new T.MeshLambertMaterial())
 o.geometry.translate(40,(z0+z1)/2,4);o.name='wood'
 const glaze=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial())
 global.building={root:{children:[o]},wallMeshes:[null,null,null,null,glaze],night(){}}
 global.cin11={street:{scene:new T.Group()},deck:{scene:new T.Group()}}
 global.ambient=new T.Group();global.sun=new T.Group();global.R={shadowMap:{}};global.state={}
 const api=clip(C,2)
 api.init();api.sync({inside:false,lid:false})
 const planes=o.material.clippingPlanes||[]
 const signed=y=>min(...planes.map(p=>p.distanceToPoint(new V(300,y,23))),1)
 const visible=y=>o.visible&&signed(y)>=0
 const details={soffitTop:z1,slab:plan[1].h,signed:small(signed(z1)),bottomVisible:visible(z0),upperCoplanarFace:near(z1,plan[1].h)&&visible(z1)}
 api.free()
 details.restored=o.visible&&!(o.material.clippingPlanes||[]).length
 check('2F_02',2,!details.upperCoplanarFace&&details.bottomVisible&&details.restored,details)
}
for(let f=1;f<=12;f++){
 const level=f+'F',C=create(level),s=build(C,level),all=C.groups.slice.children
 const bars=all.filter(m=>m.userData.block).map(m=>mesh(m,s.height))
 const cylinders=all.filter(m=>m.geometry?.isCylinderGeometry||m.geometry?.type==='CylinderGeometry').map(m=>mesh(m,s.height))
 const jambs=bars.filter(m=>near(m.w,.05)&&near(m.d,.204)&&near(m.t,1.8))
 const postAt=(pts,id)=>{const count=jambs.filter(m=>pts.some(([x,z])=>hypot(m.x-x,m.z-z)<.05)).length;check(id,f,!count,{freePosts:count})}
 r.levels.push({level,boxes:bars.length,fixtures:s.fixtures,doors:s.sumDoors,walls:s.walls})
 if(f<=7)postAt([[290.54,16.34]],'1F_09')
 if(f<=6)postAt([[274.5,-28.02],[325.5,-28.02]],'1F_10')
 if(f>=2&&f<=10){
  const falseDoors=bars.filter(m=>abs(abs(m.x-300)-35.95)<.001&&near(m.z,-16.31)&&near(m.d,.066)).length
  check(f===6?'6F_02':'2F_01',f,!falseDoors,{falseDoors})
 }
 if(f===2){
  wood(C)
  postAt([[312.79,16.06],[311.25,16.88],[285.6,17],[291.96,18.32],[274.76,-43.38],[326.12,-42.5]],'2F_03')
 }
 if(f===6){
  const items=bars.filter(m=>m.x>271&&m.x<278&&m.z>14&&m.z<20.5&&m.b>=0&&m.t<1.61&&m.w>1.53&&m.d>.29)
  const facade=bars.filter(m=>near(m.d,.235)&&m.t>1.7),glass=bars.filter(m=>near(m.d,.12)&&near(m.t,.13))
  const gap=others=>small(min(...items.flatMap(m=>others.map(b=>sep(m,b)))))
  let wallGap=gap(facade),glassGap=gap(glass)
  check('6F_01',f,items.length>=8&&wallGap>.1&&glassGap>=-tol,{boxes:items.length,wallGap,glassGap})
 }
 if(f===7){
  const posts=bars.filter(m=>near(m.w,.045)&&near(m.d,.079)&&near(abs(m.x-300),7.5,.002)&&m.z>-45&&m.z<-43)
  const edge=bars.find(m=>near(m.z,-44.134)&&near(m.d,.277)&&near(m.w,16.6))
  const clearance=edge&&small(min(...posts.map(m=>(edge.z-edge.d/2)-(m.z+m.w/2))))
  check('7-1',f,posts.length>=2&&clearance>=-tol&&[-1,1].every(d=>posts.some(m=>d*(m.x-300)>0)),{postCount:posts.length,clearance})
  postAt([[290.54,19]],'7-4')
 }
 if(f<=10){
  const wall=bars.filter(m=>near(abs(m.x-300),27.6)&&near(m.z,-51.45)&&max(m.w,m.d)>7&&min(m.w,m.d)<.115)
  const cap=wall.filter(m=>near(m.t,1.80)&&m.t-m.b<.04)
  const ends=wall.filter(m=>m.t-m.b>1).map(m=>small((7.70-max(m.w,m.d))/2-.041))
  const top=small(max(...wall.map(m=>m.t)))
  check(f>=7?f+'-2':'WC',f,cap.length===2&&near(top,1.8)&&ends.length===2&&min(...ends)>=-tol,{top,ends,caps:cap.length})
 }
 const pillars=cylinders.filter(m=>near(abs(m.x-300),15.25)&&near(m.w,.395)&&near(m.b,0))
 const glazing=bars.filter(m=>near(m.z,-47.6)&&near(m.d,.12))
 const clearance=small(min(...pillars.flatMap(p=>glazing.map(b=>distance(p,b)-p.w))))
 check(({'7':'7-3','8':'8-3','9':'9-2','10':'10-3','11':'11-2','12':'12-1'})[f]||'glassPost',f,pillars.length===2&&clearance>=-tol,{pillars:pillars.length,clearance})
 if(f<=11){
  const side=bars.filter(m=>near(m.w,15)&&near(m.d,.14)&&m.b<-3)
  const highest=small(max(...side.map(m=>m.t)))
  check(({'7':'7-5','8':'8-4','9':'9-3','10':'10-4','11':'11-3'})[f]||'esc',f,side.length>=4&&abs(highest)<=tol,{sideWalls:side.length,highest})
 }
 if(f===8){
  const beds=bars.filter(m=>near(m.w,2.08)&&near(m.d,1.21))
  const items=beds.filter(m=>m.x<276&&m.z<-48)
  const stone=bars.filter(m=>near(m.d,.24)&&m.t>1.7)
  const gap=small(min(...items.flatMap(p=>stone.map(b=>sep(p,b)))))
  const door=bars.find(m=>near(m.x,267.25)&&near(m.z,-49.93)&&near(m.w,1.745))
  const doorGap=door&&small(min(...items.map(p=>sep(p,door))))
  check('8-1',f,items.length===1&&items[0].x<269&&gap>=-tol&&doorGap>=.8,{beds:beds.length,location:items.map(p=>[p.x,p.z].map(small)),wallGap:gap,doorGap})
 }
 if(f===10){
  const side=bars.filter(m=>near(m.w,.045)&&near(m.d,.65)&&near(m.t,1.57))
  const base=bars.filter(m=>near(m.d,.63)&&near(m.t,.116))
  const float=small(max(...[...side,...base].map(m=>abs(m.b))))
  check('10-1',f,side.length===34&&base.length===17&&float<=tol,{shelves:base.length,sides:side.length,maxBaseError:float})
 }
 if(f===11){
  const counter=bars.filter(m=>near(m.d,.52)&&near(m.t,.818)&&abs(m.x-300)>34)
  const mirror=bars.filter(m=>near(m.d,.028)&&near(m.t,1.988)&&abs(m.x-300)>34)
  const faces=bars.filter(m=>near(m.d,.24)&&m.w>25&&abs(m.x-300)>35)
  const clearance=small(min(...[...counter,...mirror].flatMap(m=>faces.map(b=>sep(m,b)))))
  check('11-1',f,counter.length===2&&mirror.length===2&&clearance>=-tol,{counter:counter.length,mirror:mirror.length,clearance})
 }
}
if(!ref){
 const r0=JSON.parse(fs.readFileSync(baseline))
 check('plan',0,r0.planHash===r.planHash,{sha256:r.planHash})
 const diff=r.levels.filter((o,i)=>['fixtures','walls','doors'].some(k=>o[k]!==r0.levels[i][k])).map(o=>o.level)
 check('counts',0,!diff.length,{changed:diff})
}
fs.writeFileSync(path.join(__dirname,'retail14.'+stage+'.json'),JSON.stringify(r,null,1)+'\n')
console.log(stage,r.checks.length,r.issues.length)
if(!ref&&r.issues.length){console.log(r.checks.filter(q=>!q.ok));process.exitCode=1}
