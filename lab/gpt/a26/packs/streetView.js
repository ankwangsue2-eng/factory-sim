/* a26 exterior, classic r147 script. Source models: trunk25 (cars26) & Work27.
   All geometry including the immediate LOD shares the existing Cars26 pass.
   No independent animation loop. Floor entry stops both the sim and uploads. */
window.Street26=(()=>{
 'use strict'
 const T=THREE,MAX=60,mat=new T.Matrix4(),a=new T.Matrix4(),b=new T.Matrix4(),kneel=new T.Matrix4()
 const cars=new Map(),bones=new Float32Array(MAX*12*16),box=new T.Sphere(new T.Vector3())
 const {min,max,hypot,sin,cos,PI}=Math,rad=PI/180
 const stats={visible:0,near:0,mid:0,tiny:0,tri:0,calls:0,lights:0,seen:{},batches:0}
 let st,sim,work,tx,beam,foot,high=null,getting=false,last=-1
 let moving=[]
 let wipers35
 const timer=()=>new Promise(resolve=>setTimeout(resolve,0))
 async function start(){
  sim=ANSStreet.create({seed:1286,hour:18,rate:1.2,maxCars:MAX})
  // Start with an occupied road. Give the loader time between small fixed-tick batches.
  while(sim.frame<79*30){
   const stop=performance.now()+1.8
   do{sim.step(1/3)}while(sim.frame<79*30&&performance.now()<stop)
   stats.batches++;await timer()
  }
 }
 async function init(D){
  const q=await Promise.all([start(),Cars26.load(),Cars26.work27(),window.StreetFoot?.load()])
  if(window.Yard39)await SameCars33.load()
  work=q[2]
  for(const [i,t] of Cars26.head.cars.entries())cars.set(t.key,{i,t,paint:new Map(t.paints.map((p,j)=>[p[1],t.rgb[j]]))})
  for(const [key,t]of Object.entries(work.models)){
   const hex=ANSStreet.fleet[key][6][0][0]
   t.rgb=new T.Color(hex).convertSRGBToLinear().toArray()
  }
  beam=lights(D)
  wipers35?.dispose();wipers35=window.Weather35?.street(T,D)
  if(window.StreetFoot)foot=StreetFoot.mount(D,sim,q[3])
  last=sim.time
 }
 // Cars26.outdoor keeps the surveyed stalls in its static layer. The
 // last 60 records in the same table are reserved for the moving road.
 function connect(stage){
  st=stage
  if((window.Weather35||window.Audit38)&&!st.road36)queueMicrotask(()=>st.loadStreet())
  if(st.cars.size>452)throw Error('옥외 주차 차량 표 초과')
  tx=work.data(bones,4,MAX*12)
  Object.assign(st.mat.uniforms,{workSheet:{value:work.sheet},workColour:{value:work.colour},workBones:{value:tx}})
  st.mat.defines.STREET26=1
  st.loadStreet=()=>{
   if(high||getting)return
   getting=true
   st.stream.high().then(q=>{st.high=high=q;st.dirty?.()},e=>{console.warn('[street26]',e.message)})
  }
 }
 function pivot(out,R,x,y,z){out.makeTranslation(x,y,z).multiply(R).multiply(b.makeTranslation(-x,-y,-z))}
 function articulate(slot,c,t){
  const d=c.doors,at=192*slot,bus=c.key==='bus'
  if(bus)pivot(kneel,a.makeRotationZ(c.kneel*1.85*rad),1.04,.332,2.74)
  else kneel.identity()
  kneel.toArray(bones,at)
  for(let i=0;i<t.parts.length;i++){
   const [name,x,y,z,axis,deg,move,out]=t.parts[i]
   if(name.startsWith('roll_')){
    a.makeRotationX(c.roll)
    if(name[5]==='F')a.premultiply(b.makeRotationY(c.steer))
    pivot(mat,a,x,y,z)
   }else{
    let u=name.startsWith('door_')?d[bus?name.slice(5,7):name.slice(5)]||0:c[name]||0
    if(move){
     const f=out?min(1,u/out):u,g=out?max(0,(u-out)/(1-out)):u
     mat.makeTranslation(move[0]*f,move[1]*u,move[2]*g)
    }else{
     a['makeRotation'+axis](deg*rad*u);pivot(mat,a,x,y,z)
     if(name==='platform')mat.elements[13]-=.706*c.lift
    }
    if(bus)mat.premultiply(kneel)
   }
   mat.toArray(bones,at+16*(i+1))
  }
 }
 // Instanced, feathered spill on the pavement. Includes two small clusters on
 // tiny silhouettes whose simplified bumpers have no separate lamp primitives.
 function lights(scene){
  const g=new T.InstancedBufferGeometry(),buf=new T.InstancedBufferAttribute(new Float32Array(MAX*8*4),4).setUsage(T.DynamicDrawUsage)
  const pose=new T.InstancedBufferAttribute(new Float32Array(MAX*8*4),4).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,1,0,-1,1,0,1,-1,0,1],3));g.setIndex([0,2,1,0,3,2])
  g.setAttribute('base26',buf);g.setAttribute('glow26',pose)
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending,
   vertexShader:`attribute vec4 base26,glow26;varying vec2 uvB;varying vec2 lampB;
    void main(){float s=sin(base26.w),c=cos(base26.w);vec2 p=position.xz*glow26.xy;
     vec3 w=base26.xyz+vec3(p.x*c+p.y*s,0.,p.y*c-p.x*s);
     gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);uvB=position.xz;lampB=glow26.zw;}`,
   fragmentShader:`varying vec2 uvB,lampB;void main(){
    float u=max(0.,1.-dot(uvB,uvB));
    vec3 hue=lampB.x>0.?vec3(1.,.94,.81):vec3(1.,.045,.018);
    gl_FragColor=vec4(hue,u*u*lampB.y);
   }`})
  const mesh=new T.Mesh(g,m);scene.add(mesh);mesh.name='street26.lights';mesh.frustumCulled=false;mesh.renderOrder=1
  let n=0
  function patch(c,x,z,y,w,h,sign,power){
   const s=sin(c.yaw),k=cos(c.yaw)
   buf.setXYZW(n,c.x+k*x+s*z,c.y+y,c.z+k*z-s*x,c.yaw)
   pose.setXYZW(n++,w,h,sign,power)
  }
  return {begin(){n=0},add(c,lv,day){
    if(!day||c.y<-.1||Math.abs(c.pitch)>.025)return
    const w=c.width*.29, intensity=day===2?.32:.17
    for(const s of [-1,1]){
     patch(c,w*s,c.front+1.74,.037,.95,2.7,1,intensity)
     patch(c,w*s,-c.rear-.29,.036,.51,.91,-1,c.lights.brake?.35:.17)
     if(lv===2)for(const f of [-1,1])patch(c,s*w,f>0?c.front:-c.rear,.71,.25,.23,f,1)
    }
   },end(){mesh.visible=n>0;g.instanceCount=n
    if(n){buf.updateRange.count=pose.updateRange.count=n*4;buf.needsUpdate=pose.needsUpdate=true}
    return n*2}}
 }
 function draw(size,fr,target,day,cam){
  const dt=sim.time-last;last=sim.time
  if(window.Yard38?.live){Yard38.live.tick(dt,fr);moving=[...sim.cars,...Yard38.live.moving]}else moving=sim.cars // 옥외에서 움직이는 차도 같은 그림으로
  const fp=foot?.update(dt,fr,size,target,day,cam)||{calls:0,tri:0,n:0}
  const q=st.live,stream=st.stream,all=[]
  let budget=120000-fp.tri
  for(const c of moving){
   const t=work.models[c.key],v=cars.get(c.key),w=!!t
   box.center.set(c.x,c.y+(w?1.55:.8),c.z);box.radius=c.length*.6+1
   if(!fr.intersectsSphere(box))continue
   const lod=w?t.levels[2]:stream.lay[3][v.i]
   budget-=lod.length*16+2+16
   all.push({c,t,v,w,lod,lv:2,r:hypot(c.x-target.x,c.z-target.z)})
  }
  all.sort((a,b)=>a.r-b.r)
  const first=all[0],closest=first&&first.r<(first.w?8:4.4)&&size<(first.w?30:14)?first.c.id:null
  if(!st.road36&&closest!==null&&!first.w)st.loadStreet()
  q.n=q.k=q.tri=0;beam.begin()
  stats.near=stats.mid=stats.tiny=stats.lights=0
  const blink=(sim.time%.78)<.39,flash=(sim.time%.4)<.2
  for(const item of all){
   const {c,v,t,w,r}=item,slot=q.k+452,l=c.lights
   if(st.road36){
    item.lod=w?t.levels[0]:st.road36.one.near[v.i];item.lv=0
   }else if(window.Weather35){
    // Fixed per vehicle, never by distance. Get full meshes at connect.
    item.lod=w?t.levels[0]:(high?.[v.i]||stream.lay[1][v.i])
    item.lv=w||high?.[v.i]?0:1
    if(q.n+item.lod.length/2>q.cap)throw Error('STREET35 capacity')
   }else if(size<90&&r<max(19,size*.94)){
    for(let lv=c.id===closest?0:1;lv<2;lv++){
     const level=w?t.levels[lv]:lv===0?high?.[v.i]:stream.lay[1][v.i]
     if(!level)continue
     const more=(level.length-item.lod.length)*16
     if(more>budget)continue
     budget-=more;item.lod=level;item.lv=lv;break
    }
   }
   const {lv,lod}=item
   stats[['near','mid','tiny'][lv]]++
   const lights=(day||l.run||c.y<-.15||c.key==='bike'||window.Weather35?.now().wet?3:0)|(l.brake?4:0)|(l.reverse?8:0)|
    (blink&&(l.left||l.hazard)?16:0)|(blink&&(l.right||l.hazard)?32:0)|(l.taxi?64:0)|(l.beacon?(flash?128:256):0)
   if(lights&1)stats.lights++
   const rgb=w?t.rgb:v.paint.get(c.paint)||v.t.rgb[0],sz=w?t.size:v.t.size
   if(w)articulate(q.k,c,t)
   stream.rec.set([c.x,c.y+.012,c.z,c.yaw,c.pitch,c.steer,c.roll,w?25:v.i,
    rgb[0],rgb[1],rgb[2],lights,0,0,0,c.pickup39?c.doors.RR:0,c.trunk,sz[0],sz[w?1:2],0],slot*20)
   if(!st.road36)for(let i=0;i<lod.length;i+=2)q.bit.setXYZW(q.n++,lod[i],slot,lod[i+1],w?4:lv===2?3:lod[i+1]===0?1:lv)
   q.idx.setX(q.k++,slot);beam.add(c,lv,day||((window.Weather35?.now().wet&&c.state!=='bay'&&c.y>=-.15)?1:0))
   stats.seen[c.key]=1
  }
  const extra=beam.end()
  if(st.road36)RoadPerf36.moving(st,all,bones,work,fr)
  tx.needsUpdate=true;stream.flush();if(st.road36)q.s.visible=q.k>0
  stats.visible=q.k;stats.people=fp.n;stats.phase=sim.phase
  stats.tri=(st.road36?q.tri:q.n*32)+q.k*2+extra+fp.tri;stats.calls=(q.n?2:0)+(extra?1:0)+fp.calls
  const blades=wipers35?.draw(all,day,sim.time)||0;if(blades){stats.tri+=blades;stats.calls++}
 }
 return {ready37:()=>!!(st&&foot&&work),init,connect,draw,stats,get sim(){return sim},get people(){return foot}}
})()
