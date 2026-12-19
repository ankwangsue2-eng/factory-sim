// Paths are in metres, lane connections are directed. The A* heuristic is planar distance
// on the footpath network and zero on the lane network (Dijkstra).
function route(A,src,dst,H=()=>0){
 let prev=new Int32Array(A.length).fill(-1),d=new Float64Array(A.length).fill(Infinity),q=[[src,0]];
 d[src]=0
 while(q.length){
  let i=0;for(let k=1;k<q.length;k++)if(q[k][1]<q[i][1])i=k
  let j=q[i][0];q[i]=q.at(-1);q.pop()
  if(j===dst){let path=[];while(j!==-1){path.push(j);j=prev[j]}return path.reverse()}
  for(let [k,w] of A[j])if(d[j]+w<d[k]){prev[k]=j;d[k]=d[j]+w;q.push([k,d[k]+H(k)])}
 }
 return []
}
const nodes=plan.w.노드,paths=nodes.map(()=>[]),lanes=plan.g.차로.map(l=>l.점),drive=lanes.map(()=>[]),turns=new Map;
for(let [a,b] of plan.w.선){let m=dist(nodes[a],nodes[b]);paths[a].push([b,m]);paths[b].push([a,m])}
for(let {from_lane:a,to_lane:b,점:p} of plan.g.회전){drive[a].push([b,pathLength(p)+pathLength(lanes[b])]);turns.set(a*100+b,p)}
const colors=[0xcccdc6,0xdddacb,0x635e5d,0x394655,0x8b4945,0x939493,0x404349,0x6b7a7f,0xc1b3a0];
const goals=Object.values(named)
function vehicles(){
 use(40)
 plan.park.forEach(([x,y,az,tr],i)=>wagon(frame([x,y,.057],az),tr?0x75818a:pick(colors),tr?2:0));
 for(let [ix,x,y,kind,c,speed]of [
  [1,140,30,3,0xe8e1c5,6.65],[0,134,89,3,expressBlue,6.53],[4,47,179,0,0x793932,7.8],[8,129,173,1,0xd7d5cb,6.15],
  [3,141,73,0,0x34404a,6.49],[5,236,159,0,0xddd5c0,6.34],[10,81,38,2,0x8e9a9d,6.82],
  [6,151,222,0,0x525963,6.83],[7,101,179,0,0x8b8c90,6.75]
 ]){
  g=new Batch('w');wagon(frame([0,0,0]),c,kind)
  let mesh=new T.Mesh(g.geom(),paint);mobileStage.add(mesh);
  let a={kind,mesh,full:mesh.geometry,small:distantVehicle(kind,c),half:kind===3?5.38:2.31,speed,journeys:0};a.hw=kind===3?1.234:.87;setRoute(a,plan.routes[ix],[x,y]);[a.pos,a.dir]=placeCar(a,a.s);traffic.push(a);if(kind===3){a.express=c===expressBlue;slidingBus(a)}
 }
}
const coats=[0xad7256,0x9b4954,0x515461,0xe2c9aa,0x536d73,0x39556b,0xb9983e,0x754752,0x975739];
function to(a,i){
 let goal=nodes[i],ix=route(paths,a.from,i,j=>dist(nodes[j],goal));if(ix.length<2)return false;
 a.nodes=ix;a.p=ix.map(k=>nodes[k]);a.len=pathLength(a.p);a.s=0;a.to=i;
 a.doorTrip=[];a.via=new Map;let len=0;for(let j=0;j<ix.length;j++){if(j)len+=dist(a.p[j-1],a.p[j]);if(gateMap.has(ix[j]))a.doorTrip.push([ix[j],len]);if(paths[ix[j]].length>2)a.via.set(ix[j],len)}
 return true
}
function spawn(i,p,d=-PI/2,kind='동네'){
 let a=castMember(i);a.pos=p;a.dir=d;a.task=kind;actors.push(a);return a
}
function characters(tf,bf){
 if(params.has('pilot')){
  for(let j=0;j<5;j++){let a=spawn(archetypes[j],[26.6+j*.762,119.32,.05]);a.demo=j}
 }else setupVillage(tf)
 makeGates()
 // Screen-blended contact and elongated directional penumbra share a single draw.
 let mat=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=position.xy*2.;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;void main(){float a=1.-smoothstep(.31,1.,length(q));gl_FragColor=vec4(.084,.093,.123,a*.335);}'})
 shadeBatch=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,142);shadeBatch.frustumCulled=false;mobileStage.add(shadeBatch)
 crowd=sewCrowd();stats.walkers=actors.filter(a=>a.walk).length;stats.people=actors.length;stats.vehicles=traffic.length;stats.parked=plan.park.length
}
function castView(ids,angle=0){
 let q=new T.OrthographicCamera(-1,1,1,-1,.5,20)
 let w=max(2.06*aspect,ids.length*.798+(ids.length===1?.111:.33))
 q.left=-w/2;q.right=w/2;q.top=w/aspect/2;q.bottom=-q.top
 q.position.set(0,-5,.90);q.up.set(0,0,1);q.lookAt(0,0,.90);q.updateProjectionMatrix()
 let was=renderer.getClearAlpha(),color=renderer.getClearColor(new T.Color())
 crowd.reset();ids.forEach((id,j)=>crowd.push(actors.find(a=>a.index===id),.798*(j-(ids.length-1)/2),0,0,-PI*.5+angle,0,false,true));crowd.finish()
 renderer.setClearColor(0xf5f1e6,1);renderer.clear();renderer.render(peopleMesh,q)
 let url=canvas.toDataURL('image/webp',.96);renderer.setClearColor(color,was);dirty=true;return url
}
function ground(x,y){
 let a=nearPath(plan.streets[0].중심선,[x,y])[1],b=nearPath(plan.streets[1].중심선,[x,y])[1]
 if(a>5.9&&a<7.6||b>4.22&&b<6.02)return .178
 return a<5.91||b<4.22?.074:.036
}
function shade(x,y,z,a,w,d){
 let m=new T.Matrix4().makeRotationZ(a).scale(V(w,d,1)).setPosition(x,y,z);
 shadeBatch.setMatrixAt(shadeBatch.count++,m)
}
const liveFrustum=new T.Frustum,liveBox=new T.Sphere,liveMatrix=new T.Matrix4
function activity(dt,t){
 if(tape6.playing){tape6.frame(dt);return}
 if(dt>0||!ledger6.people.length)engineStep(dt,t)
 if(tape6.recording)tape6.sample(t)
 streetAdapter.flush(dt,t)
}
function drawTown(dt,t){
 flushGames()
 liveMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 liveFrustum.setFromProjectionMatrix(liveMatrix)
 const visible=(x,y,z,r=1.52)=>{liveBox.center.set(x,y,z);liveBox.radius=r;return liveFrustum.intersectsSphere(liveBox)}
 let tall=0,simple=0,onscreen=0
 shadeBatch.count=0;shade(24.362,118.917,.061,.31,.934,.462); crowd.reset()
 for(let a of actors){
  let [x,y,h]=a.pos,dir=a.dir
  if(a.riding||!visible(x,y,h+.85+(a.jump||0),1.27))continue
  const far=camera.isPerspectiveCamera?hypot(camera.position.x-x,camera.position.y-y)>24.6:innerWidth/view[5]<16.5
  if(far)simple++;else tall++
  crowd.push(a,x,y,h+(a.jump||0),dir,t,far);
  shade(x,y,h+.011,dir,.802*a.scale,.504*a.scale)
  shade(x+.491*a.scale,y+.685*a.scale,h+.009,.953,2.11*a.scale,.666*a.scale)
 }
 crowd.finish()
 if(!wheelSkins)roadDetail();wheelSkins.count=lampsRear.count=0;
 moveGates(dt,visible);for(let a of traffic){
  drawCar(a);let show=visible(a.pos[0],a.pos[1],a.kind===3?1.64:.788,a.kind===3?6.14:2.976)
  a.mesh.visible=show
  if(a.plates)a.plates.visible=show
  if(!show)continue
  onscreen++
  if(a.stop)movePanels(a)
  a.mesh.geometry=(!camera.isPerspectiveCamera&&innerWidth/view[5]<10)?a.small:a.full;
  wheelsAt(a,dt)
  let [x,y]=a.pos,k=a.kind===3?1.45:1;
  if(x>0&&y>0&&x<264&&y<235.2){shade(x,y,.083,a.dir,a.half*2.82,2.75*k);shade(x+.534*k,y+.683*k,.081,a.dir,a.half*2.39,3.33*k)}
 }
 wheelSkins.visible=wheelSkins.count>0;lampsRear.visible=lampsRear.count>0
 stats.drawn={people:tall+simple,far:simple,vehicles:onscreen,wheels:wheelSkins.count}
 wheelSkins.instanceMatrix.needsUpdate=lampsRear.instanceMatrix.needsUpdate=true
 shadeBatch.instanceMatrix.needsUpdate=true
}
