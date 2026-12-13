// The source generator emits the complete leaf and its hardware in one
// capture. Keep four shared geometry streams and rotate/slide from immutable
// world positions, so that repeated door cycles never accumulate error.
const b5DoorMotion=(()=>{
 const streams=new Map(),all=[],group=new T.Group()
 const channel={fine:'solid',glassA:'glass',fineG:'glow'}
 const near=(a,b)=>Math.abs(a-b)<.0001
 const smooth=u=>(u=Math.max(0,Math.min(1,u)),u*u*(3-2*u))
 function build(game){
   group.name='B5.leaves';D.add(group)
   for(const [i,d] of SPEC.doors.entries()){
     const o={i,k:d.type,w:d.width_m,x:d.x,z:d.z,r:Math.atan2(-d.dir[1],d.dir[0]),
       between:d.between,progress:0,open:0,manual:false,parts:[],sensors:[]}
     doors.push(o);all.push(o)
   }
   for(const leaf of game.leaves){
     const [x,z]=leaf.p
     let o=doors.find(d=>d.k===leaf.k&&near(d.x,x)&&near(d.z,z))
     if(leaf.k==='cabin'){
       o={x,z,w:leaf.w,k:leaf.k,progress:+leaf.initial,open:+leaf.initial,
          manual:leaf.initial,parts:[],sensors:[]}
       cubicles.push(o);all.push(o)
     }
     if(!o)throw Error('Door coordinates differ: '+leaf.k+' '+leaf.p)
     const {dx,dz,ox,oz,off=0}=leaf
     if(leaf.k==='auto'&&leaf.s===1)o.sensors.push([x-ox*off,z-oz*off])
     if(['staff','wc','fire'].includes(leaf.k)){
       const hw=game.nav.doorhw.find(h=>near(x,h.p[0])&&near(z,h.p[1]))
       // In the game -u is the hinge side and +u is the latch.
       // From the push side rotate away from the occupant.
       // Set the pin 5 cm inside the jamb. At 2.5 cm a panel corner
       // clipped the jamb during rotation even though the centreline fit.
       leaf.pivot=[x-dx*(o.w*.5-.05)+ox*off,z-dz*(o.w*.5-.05)+oz*off]
       const sign=hw?.in?.includes('panic')?1:-1
       leaf.sign=sign*Math.sign(dz*ox-dx*oz)
     }
     leaf.world=new T.Matrix4()
     o.parts.push(leaf)
     for(const b of leaf.parts){
       const k=channel[b.key]||b.key
       if(!streams.has(k))streams.set(k,{src:[],n:[],c:[],tid:[],tuv:[]})
       const a=streams.get(k)
       b.stream=a;b.start=a.src.length
       a.src.push(...b.p);a.n.push(...b.n);a.c.push(...b.c)
       a.tid.push(...b.ti);a.tuv.push(...b.u)
     }
   }
   for(const [kind,a] of streams){
     const g=new T.BufferGeometry()
     for(const [name,data,width] of [['position',a.src,3],['normal',a.n,3],['color',a.c,3],['tid',a.tid,1],['tuv',a.tuv,2]]){
       const attr=new T.Float32BufferAttribute(data,width)
       if(name==='position'||name==='normal')attr.setUsage(T.DynamicDrawUsage)
       g.setAttribute(name,attr)
     }
     const mesh=new T.Mesh(g,T.__deptM[kind])
     mesh.name='B5.leaf.'+kind;mesh.frustumCulled=false
     mesh.matrixAutoUpdate=false;group.add(mesh)
     a.pos=g.attributes.position;a.norm=g.attributes.normal
     a.src=null;a.n=null;a.c=null;a.tid=null;a.tuv=null
   }
   for(const d of all)pose(d,d.open)
 }
 function transform(l,u,m){
   if(l.s){
     const slide=l.s*l.w*.5*u
     // The lift slides into its pockets. Glass leaves clear the jamb
     // before travelling along the outside of the adjacent wall.
     const depth=l.k==='auto'?.16*smooth(u*6):-.085*smooth(u*6)
     return m.makeTranslation(l.dx*slide+l.ox*depth,0,l.dz*slide+l.oz*depth)
   }
   const [a,b]=l.pivot
   m.makeRotationY(l.sign*u*(l.k==='cabin'?70:90)*Math.PI/180)
   const e=m.elements;e[12]=a-a*e[0]-b*e[8];e[14]=b-a*e[2]-b*e[10]
   return m
 }
 function pose(d,u){
   d.open=u
   for(const l of d.parts){
     const m=transform(l,u,l.world),e=m.elements
     const c=e[0],s=e[8],x=e[12],z=e[14]
     for(const b of l.parts){
       const a=b.stream,p=a.pos.array,n=a.norm.array,v=b.p,w=b.n
       for(let j=0,t=b.start;j<v.length;j+=3,t+=3){
         p[t]=c*v[j]+s*v[j+2]+x;p[t+2]=c*v[j+2]-s*v[j]+z
         if(!l.s){n[t]=c*w[j]+s*w[j+2];n[t+2]=c*w[j+2]-s*w[j]}
       }
       a.pos.needsUpdate=true
       if(!l.s)a.norm.needsUpdate=true
     }
     if((l.k==='fire'||l.k==='wc')&&typeof updateDoorPrint==='function')
       updateDoorPrint(d.x,d.z,m)
   }
 }
 function approach(d,persons){
   let distance=Infinity
   for(const [x,z] of d.sensors)for(const p of persons){
     const dx=p[0]-x,dz=p[1]-z
     distance=Math.min(distance,dx*dx+dz*dz)
   }
   return smooth((1.63-Math.sqrt(distance))/.94)
 }
 function update(){
   const step=Math.max(0,doorStep)
   for(const d of all){
     const v=testDoors||d.manual?1:0,p=d.progress
     d.progress=p+Math.max(-step,Math.min(step,v-p))
     const u=Math.max(smooth(d.progress),d.k==='auto'?approach(d,people):0)
     if(Math.abs(u-d.open)>.000001)pose(d,u)
   }
 }
 function touches(a,b){
   const dx=a.cx-b.cx,dz=a.cz-b.cz
   const C=Math.abs(a.dx*b.dx+a.dz*b.dz),S=Math.abs(a.dx*b.dz-a.dz*b.dx)
   const l=a.length_m*.5,h=a.thick_m*.5,L=b.length_m*.5,H=b.thick_m*.5
   return Math.abs(dx*a.dx+dz*a.dz)<l+C*L+S*H-1e-5&&
     Math.abs(dx*a.dz-dz*a.dx)<h+S*L+C*H-1e-5&&
     Math.abs(dx*b.dx+dz*b.dz)<L+C*l+S*h-1e-5&&
     Math.abs(dx*b.dz-dz*b.dx)<H+S*l+C*h-1e-5
 }
 function swingTest(errors){
   const swings=doors.filter(d=>['wc','staff','fire'].includes(d.k))
   const v=new T.Vector3(),m=new T.Matrix4(),hits=new Set()
   const nearWalls=swings.map(d=>SPEC.walls.filter(w=>
     Math.hypot(w.cx-d.x,w.cz-d.z)<w.length_m*.5+d.w+.4))
   for(let k=0;k<=40;k++){
     const prior=[]
     for(const [i,d] of swings.entries()){
       const l=d.parts[0];if(!l)continue
       const e=transform(l,k/40,m).elements
       v.set(d.x+l.ox*l.off,0,d.z+l.oz*l.off).applyMatrix4(m)
       const panel={i:d.i,cx:v.x,cz:v.z,dx:l.dx*e[0]+l.dz*e[8],dz:l.dx*e[2]+l.dz*e[10],
         length_m:d.w-(d.k==='wc'?.02:.04),thick_m:d.k==='wc'?.045:.05}
       for(const wall of nearWalls[i])if(touches(panel,wall))hits.add('leaf/wall '+d.i)
       for(const other of prior)if(touches(panel,other))hits.add('leaf pair '+d.i+'/'+other.i)
       prior.push(panel)
     }
   }
   errors.push(...hits)
   return {hingedPanels:swings.length,poses:41,simultaneousWallOrLeafHits:hits.size}
 }
 function audit(){
   const errors=[],types={},m=new T.Matrix4(),center=new T.Vector3()
   let leaves=0,aperture=Infinity,sensors=0,triangles=0,doubleAuto=0
   for(const d of doors){
     types[d.k]=(types[d.k]||0)+1
     const list=d.parts.filter(l=>!l.seam)
     if(d.k==='auto'){
       sensors+=d.sensors.length
       if(d.sensors.length===2)doubleAuto++
       for(const [x,z] of d.sensors){
         if(approach(d,[[x,z]])!==1||approach(d,[[x+8,z+8]])!==0)errors.push('sensor '+d.i)
       }
     }
     const expected=d.k==='open'?0:d.k==='auto'?d.sensors.length*2:d.k==='ev'?2:1
     if(list.length!==expected)errors.push('leaf count '+d.i)
     leaves+=list.length
     for(const l of d.parts){
       if(!near(l.w,d.w)||!near(Math.abs(l.dx*Math.cos(d.r)-l.dz*Math.sin(d.r)),1))
         errors.push('door axis '+d.i)
       for(let k=0;k<=20;k++){
         transform(l,k/20,m)
         if(!near(m.determinant(),1))errors.push('rigid transform '+d.i)
       }
       // Check fully opened moving panels, including handles, against a
       // central 0.66 m strip. Fixed walls and fittings are checked separately.
       let closest=Infinity
       for(const b of l.parts){
         for(let j=0;j<b.p.length;j+=3){
           center.fromArray(b.p,j).applyMatrix4(m)
           closest=Math.min(closest,Math.abs((center.x-d.x)*l.dx+(center.z-d.z)*l.dz))
         }
       }
       if(!(closest>.33))errors.push('leaf in center '+d.i)
       aperture=Math.min(aperture,closest*2)
     }
   }
   for(const o of group.children){
     triangles+=o.geometry.attributes.position.count/3
     if(!o.geometry.attributes.position.array.every(Number.isFinite))errors.push(o.name)
   }
   if(doors.length!==69||doubleAuto!==3||sensors!==11||leaves!==101||cubicles.length!==20)
     errors.push('door totals')
   const swing=swingTest(errors)
   return {ok:!errors.length,errors,types,entrances:doors.length,movingPanels:leaves,doubleAuto,swing,
     automaticPairs:sensors,cabins:cubicles.length,minimumOpenPanelSpanM:+aperture.toFixed(4),
     animationSamplesPerPanel:21,triangles,drawCalls:group.children.length}
 }
 return {build,update,audit}
})()
function buildDoors(game){b5DoorMotion.build(game)}
function updateDoors(t){b5DoorMotion.update()}
function doorAudit(){return b5DoorMotion.audit()}
