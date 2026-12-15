// The source generator emits the complete leaf and its hardware in one
// capture. Keep four shared geometry streams and rotate/slide from immutable
// world positions, so that repeated door cycles never accumulate error.
// External controllers own a physical door until release(). An airlock has
// two independent actuators; opposing glass panels share one actuator.
const floorDoorHandles=[]
const b5DoorMotion=(()=>{
 const streams=new Map(),family=[],all=[],group=new T.Group()
 const channel={fine:'solid',glassA:'glass',fineG:'glow'}
 const near=(a,b)=>Math.abs(a-b)<.0001
 const smooth=u=>(u=Math.max(0,Math.min(1,u)),u*u*(3-2*u))
 // Adjacent hinged doors can share part of their sweep. The pinned pairs are
 // independently recomputed in debug mode from all 41 × 41 combinations.
 const shared={B5:[[44,45]],B4:[[43,44]],B3:[[42,43]],B2:[[31,48],[33,91],[48,83]]}[LEVEL]
 function build(game){
   group.name=LEVEL+'.leaves';D.add(group)
   for(const [i,d] of SPEC.doors.entries()){
     const o={i,k:d.type,w:d.width_m,x:d.x,z:d.z,r:Math.atan2(-d.dir[1],d.dir[0]),
       between:d.between,progress:0,open:0,manual:false,parts:[],sensors:[]}
     doors.push(o);all.push(o)
   }
   for(const leaf of game.leaves){
     const [x,z]=leaf.p
     let o=doors.find(d=>d.k===leaf.k&&near(d.x,x)&&near(d.z,z))
     if(leaf.k==='family18'){
       o=family[0]
       if(!o){
        o={i:0,x,z,w:leaf.w,k:leaf.k,progress:0,open:0,manual:false,parts:[],sensors:[[x,z]]}
        family.push(o);all.push(o)
       }
     }
     if(leaf.k==='cabin'){
       o={i:cubicles.length,x,z,w:leaf.w,k:leaf.k,progress:+leaf.initial,open:+leaf.initial,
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
       const sign=leaf.k==='wc'||hw?.in?.includes('panic')?1:-1 // keep the vanity side clear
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
     mesh.name=LEVEL+'.leaf.'+kind;mesh.frustumCulled=false
     mesh.matrixAutoUpdate=false;group.add(mesh)
     a.pos=g.attributes.position;a.norm=g.attributes.normal
     a.src=null;a.n=null;a.c=null;a.tid=null;a.tuv=null
   }
   for(const d of all){
     const split=d.k==='auto'&&d.sensors.length===2
     d.actuators=[]
     if(!d.parts.length)continue
     for(const side of split?['outer','inner']:['single']){
       const parts=split?d.parts.filter(p=>Boolean(p.off)===(side==='inner')):d.parts
       const s=d.sensors[side==='inner'?1:0]
       const arm={k:d.k,x:s?s[0]:d.x,z:s?s[1]:d.z,parts,open:d.open,command:null}
       d.actuators.push(arm)
       const handle=Object.freeze({
         id:[LEVEL,d.k,d.i,side].join('/'),level:LEVEL,index:d.i,type:d.k,side,
         x:arm.x,z:arm.z,width:d.w,
         get open(){return arm.open},
         setOpen(value){
           if(!Number.isFinite(value))throw TypeError('setOpen requires a finite number')
           arm.command=Math.min(1,Math.max(0,value))
           if(split&&arm.command>0)for(const other of d.actuators)if(other!==arm){
             if(other.command!==null)other.command=0
             if(other.open>0)pose(other,0)
           }
           if(arm.command>0&&d.neighbors)for(const peer of d.neighbors){
             const other=peer.actuators[0]
             if(other.command!==null)other.command=0
             if(other.open>0){pose(other,0);peer.open=0}
           }
           if(arm.open!==arm.command)pose(arm,arm.command)
           d.open=split?Math.max(d.actuators[0].open,d.actuators[1].open):arm.open
           globalThis.PARKING?.refresh()
           return arm.open
         },
         release(){arm.command=null}
       })
       arm.handle=handle;floorDoorHandles.push(handle)
       pose(arm,arm.open)
     }
   }
   for(const [i,j] of shared)for(const [a,b] of [[i,j],[j,i]])(doors[a].neighbors??=[]).push(doors[b])
   Object.freeze(floorDoorHandles)
 }
 function transform(l,u,m){
   if(l.s){
     const slide=l.s*l.w*.5*u
     // The lift slides into its pockets. Glass leaves clear the jamb
     // before travelling along the outside of the adjacent wall.
     const depth=l.k==='family18'?0:l.k==='auto'?.16*smooth(u*6):-.085*smooth(u*6)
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
 function sensor(arm,persons){
   let distance=Infinity
   for(const p of persons){
     const dx=p[0]-arm.x,dz=p[1]-arm.z
     distance=Math.min(distance,dx*dx+dz*dz)
   }
   // Opposite 2.4 m vestibule sensors leave a short closed interval at centre.
   return smooth((1.14-Math.sqrt(distance))/.61)
 }
 function vestibule(d,persons,trigger=0){
   const a=d.actuators[0],b=d.actuators[1]
   let u=a.command??Math.max(trigger,sensor(a,persons)),v=b.command??sensor(b,persons)
   if(u&&v){
     if((a.command??0)>0)v=0
     else if((b.command??0)>0)u=0
     else if(a.open>0||(!b.open&&u>=v))v=0
     else u=0
   }
   // Close the previous pair before starting the next, even if a long
   // frame skips the centre of the vestibule.
   if((a.open>0&&v>0)||(b.open>0&&u>0))u=v=0
   if(Math.abs(u-a.open)>.000001||(!u&&a.open))pose(a,u)
   if(Math.abs(v-b.open)>.000001||(!v&&b.open))pose(b,v)
   d.open=Math.max(a.open,b.open)
 }
 function update(){
   const step=Math.max(0,doorStep)
   for(const d of all){
     if(!d.actuators.length)continue
     const v=testDoors||d.manual?1:0,p=d.progress
     d.progress=p+Math.max(-step,Math.min(step,v-p))
     if(d.actuators.length===2){vestibule(d,people,smooth(d.progress));continue}
     const arm=d.actuators[0]
     const u=arm.command??(d.neighbors?.some(r=>r.open>0)?0:Math.max(smooth(d.progress),d.k==='auto'||d.k==='family18'?approach(d,people):0))
     if(Math.abs(u-arm.open)>.000001)pose(arm,u)
     d.open=arm.open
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
   const shots=new Map()
   for(const [i,d] of swings.entries()){
     const poses=[]
     shots.set(d.i,poses)
     for(let k=0;k<=40;k++){
       const l=d.parts[0];if(!l)continue
       const e=transform(l,k/40,m).elements
       v.set(d.x+l.ox*l.off,0,d.z+l.oz*l.off).applyMatrix4(m)
       const panel={i:d.i,cx:v.x,cz:v.z,dx:l.dx*e[0]+l.dz*e[8],dz:l.dx*e[2]+l.dz*e[10],
         length_m:d.w-(d.k==='wc'?.02:.04),thick_m:d.k==='wc'?.045:.05}
       for(const wall of nearWalls[i])if(touches(panel,wall))hits.add('leaf/wall '+d.i)
       poses.push(panel)
     }
   }
   let tested=0,guarded=0,guardTests=0
   const conflictPairs=[]
   for(const a of swings)for(const b of swings){
     if(b.i<=a.i||Math.hypot(a.x-b.x,a.z-b.z)>1.5*(a.w+b.w)+.1)continue
     let blocked=0
     for(const [i,sa] of shots.get(a.i).entries())for(const [j,sb] of shots.get(b.i).entries()){
       tested++
       if(!touches(sa,sb))continue
       if(!i||!j||!a.neighbors?.includes(b)||!b.neighbors?.includes(a))hits.add('leaf pair '+a.i+'/'+b.i)
       else blocked++
     }
     if(blocked){conflictPairs.push([a.i,b.i]);guarded+=blocked}
   }
   if(JSON.stringify(conflictPairs)!==JSON.stringify(shared))errors.push('door sweep pairs '+JSON.stringify(conflictPairs))
   // Request both movement orders using the public API. Adjacent leaves must
   // release their shared sweep before the newly requested door can open.
   for(const [i,j] of conflictPairs)for(const [x,y] of [[i,j],[j,i]]){
     const a=doors[x].actuators[0].handle,b=doors[y].actuators[0].handle
     for(let k=1;k<=40;k++){
       a.setOpen(k/40)
       if(b.open!==0||a.open!==k/40)hits.add('leaf guard '+x)
       b.setOpen((41-k)/40)
       if(a.open!==0||b.open!==(41-k)/40)hits.add('leaf guard '+y)
       guardTests+=2
     }
     a.setOpen(0);b.setOpen(0);a.release();b.release()
   }
   errors.push(...hits)
   return {hingedPanels:swings.length,poses:41,independentPairs:tested,conflictPairs,guarded,guardTests,simultaneousWallOrLeafHits:hits.size}
 }
 function actuatorTest(errors){
   const ids=new Set(),byType={},states=[],q=new T.Vector3(),m=new T.Matrix4()
   let positions=0,interlockSamples=0,interlockHits=0
   for(const d of all){
     states.push({d,open:d.open,arms:d.actuators.map(a=>[a,a.open,a.command])})
   }
   try{
     for(const d of all){
       const split=d.actuators.length===2
       for(const a of d.actuators){
         const h=a.handle
         byType[h.type]=(byType[h.type]||0)+1
         if(ids.has(h.id)||!a.parts.length)errors.push('actuator '+h.id)
         ids.add(h.id)
         for(const u of [0,.25,.5,.75,1,0]){
           h.setOpen(u)
           if(h.open!==u)errors.push('setOpen '+h.id)
           for(const l of a.parts){
             transform(l,u,m)
             for(const b of l.parts){
               const out=b.stream.pos.array
               for(let j=0;j<b.p.length;j+=3){
                 q.fromArray(b.p,j).applyMatrix4(m);positions++
                 const t=b.start+j
                 if(Math.hypot(q.x-out[t],q.y-out[t+1],q.z-out[t+2])>.00004){
                   errors.push('leaf geometry '+h.id);break
                 }
               }
             }
           }
         }
         h.release()
       }
       if(!split)continue
       const [a,b]=d.actuators
       const sample=()=>{interlockSamples++;if(a.open>0&&b.open>0)interlockHits++}
       for(const direction of [1,-1]){
         for(let i=0;i<=48;i++){
           const t=direction>0?i/48:1-i/48
           vestibule(d,[[a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t]])
           sample()
           if((t===0&&a.open!==1)||(t===1&&b.open!==1)||(t===.5&&d.open!==0))errors.push('vestibule '+d.i)
         }
       }
       a.handle.setOpen(1);sample();b.handle.setOpen(.5);sample()
       if(b.open!==.5||a.open!==0)errors.push('interlock '+d.i)
       a.handle.release();b.handle.release()
     }
   }finally{
     for(const {d,open,arms} of states){
       d.open=open
       for(const [a,u,command] of arms){a.command=command;pose(a,u)}
     }
   }
   if(interlockHits)errors.push('vestibule simultaneous opening')
   if(floorDoorHandles.length!==SPEC.doors.length-SPEC.door_type_count.open+(LEVEL==='B2'?2:3)+20+1||ids.size!==floorDoorHandles.length)
     errors.push('actuator totals')
   return {count:ids.size,byType,positions,interlockSamples,interlockHits}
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
   const count={B5:68,B4:67,B3:66,B2:101}[LEVEL]
   if(doors.length!==count||doubleAuto!==(LEVEL==='B2'?2:3)||sensors!==(LEVEL==='B2'?14:11)||leaves!==count+32||cubicles.length!==20||family.length!==1||family[0].parts.length!==2)
     errors.push('door totals')
   const swing=swingTest(errors),actuators=actuatorTest(errors)
   return {ok:!errors.length,errors,types,entrances:doors.length,movingPanels:leaves,doubleAuto,swing,actuators,
     familyRooms:family.length,automaticPairs:sensors,cabins:cubicles.length,minimumOpenPanelSpanM:+aperture.toFixed(4),
     animationSamplesPerPanel:21,triangles,drawCalls:group.children.length}
 }
 return {build,update,audit}
})()
function buildDoors(game){b5DoorMotion.build(game)}
function updateDoors(t){b5DoorMotion.update()}
function doorAudit(){return b5DoorMotion.audit()}
