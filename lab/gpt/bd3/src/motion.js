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
function roam(i,start,end,s=0){
 let endId=k=>named[k]??named[lotByID[k]?.shops?.[0]?.uid]??k,from=endId(start),dst=endId(end);
 let a=spawn(i,at(nodes[from],.055));a.walk=true;a.from=from
 if(!to(a,dst))throw Error('출발 '+start+' → '+end)
 a.s=min(a.len*.94,s);a.dir=pointAlong(a.p,a.s).a;a.gait=1
 let [x,y]=pointAlong(a.p,a.s)();a.pos=[x,y,ground(x,y)];return a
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
function setupVillage(tf){
 for(let [i,x,y,d] of [[1,26.73,119.29,6],[5,29.76,119.435,181],[7,28.25,119.33,-74],[0,30.14,118.55,10],[3,31.69,118.84,181],[10,32.923,121.458,-61],[11,33.54,120.946,147]])spawn(i,[x,y,.078],d*rad,'골목 친구')
 for(let [i,s,x,y,d] of [[12,0,-.51,.355,-42],[13,0,.496,.327,-132],[14,1,-.518,.274,-73],[16,1,.524,.37,-154]]){
  let a=spawn(i,(s?setTwo:setOne)(x,y,.451),d*rad,'평상');a.sit=true
 }
 for(let [i,k,m,l] of [
 [2,'p5','p7',3],[4,'M2','C2',1.9],[6,'E1','p3',4],[8,'p6','N2',2],[9,'P158','S2',1.86],
 [15,'P305','P306',3],[17,'W3','W4',1.83],[19,'N1','N2',1],[20,'C2','M2',.5],[21,'P210','east',2.24],
 [23,'B237','B231',1.61],[25,'north','T01',2],[26,'P207','T01',4.89],[28,'E5','p6',1.96],[29,'M1','p4',1.1],
 [31,'queue','ticket',.77],[32,'P275','p9',2.77],[33,'east','queue',2.68]
 ])roam(i,k,m,l)
 for(let [i,key]of [[34,'B202'],[35,'B237'],[36,'B257'],[37,'B225']]){
  let id=named[key],p=nodes[id],u=nodes[paths[id][0][0]]
  let a=spawn(i,at(p,ground(...p)),angle(p,u),'가게 지기');a.shop=key
 }
 for(let j of [0,1]){
  let b=traffic.find(b=>b.stop?.n===j)
  let a=spawn(j?30:22,at(nodes[named['BS'+(j+1)]],.18),j?PI:0,'버스 대기');a.station=j
  let r=spawn(j?18:24,b.pos,b.dir,'버스 안');r.riding=b
 }
 roam(27,'P414','BS1',5.79)
 actors.sort((a,b)=>a.index-b.index)
}

function personFrame(dt,t){
 for(let a of actors){
  if(a.demo!=null){a.pos[1]=119.26+.413*sin(t*1.21+a.demo);a.dir=-PI/2+t*.51;a.gait=.85;a.steps+=dt*1.87}
  if(passenger(a))continue
  if(a.walk){let v=a.s;walkStep(a,dt);crossed(a,v);a.gait=cl((a.gait||0)+((a.s!==v||!dt)?dt*8:-dt*7),0,1)}
 }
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
function walkStep(a,dt){
 if(a.s>=a.len){
  if((a.wait-=dt)>0){let [x,y]=a.p.at(-1);a.pos=[x,y,ground(x,y)];a.offset=0;return}
  let k=a.to;a.from=k;let stops=[named.BS1,named.BS2];
  if(stops.includes(k)&&!actors.some(o=>o.station===stops.indexOf(k))){a.station=stops.indexOf(k);a.walk=false;a.gait=0;a.task='버스 대기';return}
  let ends=goals;let i=pick(ends.filter(j=>j!==k&&dist(nodes[j],nodes[k])<125));
  if(i==null||!to(a,i))to(a,a.nodes[0]);a.journeys++
 }
 let step=min(dt*a.speed,a.len-a.s)
 if(a.pos)for(let b of actors){
  if(b===a||!b.walk||!b.pos||cos(a.dir-b.dir)<.76)continue
  let dx=b.pos[0]-a.pos[0],dy=b.pos[1]-a.pos[1],f=cos(a.dir)*dx+sin(a.dir)*dy,right=sin(a.dir)*dx-cos(a.dir)*dy
  if(f>0&&f<.83&&abs(right)<.39)step=min(step,max(0,f-.686))
 }
 // At a narrow branch the agent reaching the shared vertex first has priority.
 for(let [node,u] of a.via){
  let d=u-a.s;if(d<.04||d>1.48)continue
  for(let b of actors)if(b.walk&&b!==a&&b.via.has(node)){
   let t=b.via.get(node)-b.s
   if(t<d&&t>-.78&&(t>.04||b.s<b.len)&&cos(a.dir-b.dir)>-.45)step=min(step,max(0,d-.898))
  }
 }
 if(!trafficCheck(pointAlong(a.p,a.s+step)()))step=0;
 a.s+=step;a.steps+=step/(.77*a.scale)
 let f=pointAlong(a.p,a.s),[x,y]=f();a.pos=[x,y,ground(x,y)];a.dir=f.a
 if(a.s>=a.len)a.wait=1+rand()*2.65;
}
// Keep route distances on their own edges. Offset the drawn body to pass an oncoming neighbour.
function pass(a,dt){
 let near=0,side=1,q=a.pos;
 for(let b of actors)if(b!==a&&b.pos){
  const d=dist(q,b.pos)
  if(d>1.97||b.walk&&cos(b.dir-a.dir)>.76)continue;
  let k=b.walk?.372:.65,val=k*cl((1.92-d)/1.11,0,1)
  if(val<=near)continue
  near=val;side=b.walk?1:Math.sign(sin(a.dir)*(q[0]-b.pos[0])-cos(a.dir)*(q[1]-b.pos[1]))||1
 }
 let v=(a.offset||0)+cl(near*side-(a.offset||0),-dt*.94,dt*.94);
 if(abs(v)<.001){a.offset=0;return}
 let x=q[0]+sin(a.dir)*v,y=q[1]-cos(a.dir)*v
 if(!objAt(x,y)){a.pos=[x,y,ground(x,y)];a.offset=v}else a.offset=0
}
function activity(dt,t){
 let vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const visible=(x,y,z)=>{let p=V(x,y,z).applyMatrix4(vp);return abs(p.x)<1.2&&abs(p.y)<1.3&&(!camera.isPerspectiveCamera||abs(p.z)<1.01)}
 shadeBatch.count=0;shade(24.362,118.917,.061,.31,.934,.462); personFrame(dt,t);crowd.reset()
 for(let a of actors){
  let [x,y,h]=a.pos,dir=a.dir
  if(a.riding||!visible(x,y,h+.85))continue
  crowd.push(a,x,y,h+(a.jump||0),dir,t,!camera.isPerspectiveCamera&&innerWidth/view[5]<14);
  shade(x,y,h+.011,dir,.802*a.scale,.504*a.scale)
  shade(x+.491*a.scale,y+.685*a.scale,h+.009,.953,2.11*a.scale,.666*a.scale)
 }
 crowd.finish()
 moveGates(dt,visible);for(let a of traffic){
  for(let elapsed=0;elapsed<dt;elapsed+=.04)moveCar(a,min(.04,dt-elapsed),t);if(!dt)moveCar(a,0,t);if(a.stop)movePanels(a);a.mesh.geometry=!camera.isPerspectiveCamera&&innerWidth/view[5]<10?a.small:a.full;
  let [x,y]=a.pos,k=a.kind===3?1.45:1;
  if(x>0&&y>0&&x<264&&y<235.2){shade(x,y,.083,a.dir,a.half*2.82,2.75*k);shade(x+.534*k,y+.683*k,.081,a.dir,a.half*2.39,3.33*k)}
 }
 shadeBatch.instanceMatrix.needsUpdate=true
}
