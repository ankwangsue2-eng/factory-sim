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
let gates=[[0,16],[6,23],[12,8],[3,13],[17,11],[24,2],[12,25],[17,5],[6,16],[24,13]];
function setRoute(a,src,dst,pos){
 let ix=a.kind===3?route(drive,9,10).concat(route(drive,10,13).slice(1)):route(drive,src,dst);
 let p=lanes[ix[0]].slice();
 for(let i=1;i<ix.length;i++)p.push(...turns.get(ix[i-1]*100+ix[i]).slice(1),...lanes[ix[i]].slice(1))
 a.p=p.filter((pt,j)=>!j||dist(pt,p[j-1])>.0002);a.len=pathLength(a.p);a.nodes=ix;
 a.s=pos?nearPath(a.p,pos)[0]:-a.half-.5;a.v=pos?a.speed:0;
}
function vehicles(){
 use(40)
 plan.park.forEach(([x,y,az,tr],i)=>wagon(frame([x,y,.057],az),tr?0x75818a:pick(colors),tr?2:0));
 for(let [src,dst,x,y,kind,c,speed] of [
  [9,13,140,39.3,3,ivory,6.65],[6,16,151.9,189.4,0,0x793932,7.8],[12,8,131,173,1,0xd7d5cb,6.15],
  [3,13,149,169,0,0x34404a,6.49],[17,11,164,186,0,0xddd5c0,6.34],[24,2,81,38,2,0x8e9a9d,6.82],
  [0,23,151,222,0,0x525963,6.83],[12,25,99,178,0,0x8b8c90,6.75]
 ]){
  g=new Batch('w');wagon(frame([0,0,0]),c,kind)
  let mesh=new T.Mesh(g.geom(),paint);mobileStage.add(mesh);
  let a={kind,mesh,full:mesh.geometry,small:distantVehicle(kind,c),half:kind===3?5.38:2.31,speed,journeys:0};setRoute(a,src,dst,[x,y]);traffic.push(a)
 }
}
const coats=[0xad7256,0x9b4954,0x515461,0xe2c9aa,0x536d73,0x39556b,0xb9983e,0x754752,0x975739];
function to(a,i){
 let goal=nodes[i],ix=route(paths,a.from,i,j=>dist(nodes[j],goal));if(ix.length<2)return false;
 a.nodes=ix;a.p=ix.map(k=>nodes[k]);a.len=pathLength(a.p);a.s=0;a.to=i;
 a.via=new Map;let len=0;for(let j=0;j<ix.length;j++){if(j)len+=dist(a.p[j-1],a.p[j]);if(paths[ix[j]].length>2)a.via.set(ix[j],len)}
 return true
}
function characters(tf,bf){
 function fixed(p,dir,style,s,c,play=0){actors.push({pos:p,dir:dir*rad,style,scale:s,c,play})}
 function walker(from,dest,s,style,h,c,k=1){
  let a={walk:true,from,style,scale:h,c,speed:k,steps:rand(),journeys:0};
  if(!to(a,dest))throw Error('보행 경로 '+from+' → '+dest);
  a.s=min(a.len*.9,s);actors.push(a)
 }
 // Two neighbours at each platform and children in the shared entrance lane.
 fixed(setOne(-.51,.355,.452),-44,3,.946,0x92395a);fixed(setOne(.496,.327,.452),-132,3,.953,0x568187)
 fixed(setTwo(-.518,.274,.456),-83,3,1.01,0x3e6866);fixed(setTwo(.524,.373,.451),-158,3,.933,0xad5e39)
 fixed([26.73,119.29,.06],2,4,.828,0xbe3023)
 fixed([29.76,119.435,.062],177,7,.834,0x265a97)
 fixed([28.22,119.38,.059],-74,5,.779,0xe6b627,1)
 fixed([30.67,118.327,.057],28,4,.784,0xbf5621)
 fixed([31.693,118.84,.065],179,5,.762,0x23746b,2)
 fixed([32.923,121.458,.052],-62,6,.804,0xb13625)
 fixed([33.536,120.946,.056],147,7,.811,0x365f8d)
 for(let [id,x,y,ang,style,colour] of [['C2',.199,-.53,-1.51,1,0x416879],['M1',-.628,-.412,-1.482,0,0x955843],['E2',-.3,-.366,-1.481,2,0x3d5366]]){
  let f=gateFrame(lotByID[id]);fixed(f(x,y,.12),(f.a+ang)/rad,style,.991,colour)
 }
 fixed([17.83,121.866,.058],-79,1,.939,0xaf693d)
 for(let [x,y,ang,k,h,c] of [[-3.02,-.186,177,0,1.07,0xae854f],[-3.68,.01,65,1,.97,0xb6543c],[-4.45,-.324,76,0,1.09,0x628085],[-5.21,-.446,70,2,1.02,0x363c4f],[-6.06,-.343,96,1,.956,0x965262]])fixed(tf(x,y,.18),ang,k,h,c)
 for(let [x,y,k,dir,h,c] of [[143.64,46.31,2,56,.973,0x2d394d],[143.85,47.24,0,-114,1.109,0x7c6754],[130.26,66.4,1,88,1,0x934959],[130.12,69.04,0,-76,1,0x99744e]])fixed([x,y,ground(x,y)],dir,k,h,c)
 let starts=[[1049,1050,4.32],[23,25,6.98],[250,245,3.77],[295,931,6],[76,3,2],[79,350,11],[35,46,4.85],[72,75,7],[67,74,3],[40,18,2.8],[7,14,3.2],[44,51,22]];
 for(let [i,j,l] of [['N1','N2',3.63],['M2','E5',3.1],['E5','C2',10.76],['W4','M1',2.112]])starts.push([lotByID[i].node,lotByID[j].node,l]);
 for(let [a,b,s] of starts)walker(a,b,s,pick([0,1,2]),.938+rand()*.153,pick(coats),.84+rand()*.38)
 // Screen-blended contact and elongated directional penumbra share a single draw.
 let mat=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=position.xy*2.;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;void main(){float a=1.-smoothstep(.31,1.,length(q));gl_FragColor=vec4(.084,.093,.123,a*.335);}'})
 shadeBatch=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,142);shadeBatch.frustumCulled=false;mobileStage.add(shadeBatch)
 use(41)
 const all=g;
 // Stationary tableaux can share the static depth map and cast full silhouette shadows.
 actors.forEach(dress)
 for(let a of actors){
  if(a.walk||a.play)continue
  let geometry=poseGeometry(-1,a.style,1,a),matrix=new T.Matrix4().makeRotationZ(a.dir+PI/2).scale(personScale(a)).setPosition(...a.pos);
  let M=new T.Matrix3().getNormalMatrix(matrix),buf=geometry.attributes.position.data.array,ix=geometry.index.array,dt=buf.slice(),c=new T.Color(a.c)
  for(let i=0;i<dt.length;i+=12){
   V().fromArray(dt,i).applyMatrix4(matrix).toArray(dt,i);
   V().fromArray(dt,i+3).applyMatrix3(M).normalize().toArray(dt,i+3)
   if(dt[i+11]===20){dt[i+6]*=c.r;dt[i+7]*=c.g;dt[i+8]*=c.b}
  }
  if((all.N*12+dt.length)>all.vertices.length){let old=all.vertices;all.vertices=new Float32Array((all.N*12+dt.length)*2);all.vertices.set(old)}
  if(all.I+ix.length>all.indices.length){let old=all.indices;all.indices=new Uint32Array((all.I+ix.length)*2);all.indices.set(old)}
  all.vertices.set(dt,all.N*12);for(let i of ix)all.indices[all.I++]=i+all.N;all.N+=dt.length/12
 }
 g=all;
 stats.walkers=starts.length;stats.people=actors.length;stats.vehicles=traffic.length;stats.parked=plan.park.length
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
const goals=[22,1050,17,68,62,301,250,278,812,245,74,47,51,14,18,350,540,630,79,315,694,704,132,35,1048,9,301,1049,63,931];
function walkStep(a,dt){
 if(a.s>=a.len){
  if((a.wait-=dt)>0){let [x,y]=a.p.at(-1);a.pos=[x,y,ground(x,y)];a.offset=0;return}
  let k=a.to;a.from=k;let ends=k>=1167?plan.b.filter(h=>h.node).map(h=>h.node):goals;let i=pick(ends.filter(j=>j!==k&&dist(nodes[j],nodes[k])<125));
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
function driveStep(a,dt){
 if(a.s>a.len+a.half+.12){
  let pair=pick(gates);if(a.kind===3)pair=[9,13];setRoute(a,...pair);a.journeys++
 }
 let f=pointAlong(a.p,a.s),p=f(),u=cos(f.a),v=sin(f.a),speed=a.speed;
 let ahead=pointAlong(a.p,a.s+5);
 if(cos(ahead.a-f.a)<.967)speed*=.62;
 function give(q,distLong,distSide){
  if(!q)return;
  let dx=q[0]-p[0],dy=q[1]-p[1],l=dx*u+dy*v;
  if(l<=0||l>22||abs(dx*v-dy*u)>distSide)return;
  speed=min(speed,sqrt(5.8*max(0,l-a.half-distLong)))
 }
 for(let b of traffic)if(b!==a&&b.pos&&cos(f.a-b.dir)>.1)give(b.pos,b.half+1.18,a.kind===3?2:1.8)
 for(let b of actors)if(b.walk)give(b.pos,1.15,a.kind===3?1.58:1.21)
 // A southbound right turn off R2 and the opposing left turn into R2 have overlapping swept bodies.
 if(a.nodes[0]===12&&p[0]>112&&p[0]<140){
  for(let b of traffic)if(b!==a&&b.pos&&b.nodes.includes(13)&&b.pos[0]>139.75&&b.pos[1]>158&&b.pos[1]<180)
    speed=min(speed,sqrt(5.1*max(0,136.1-p[0])))
 }
 // The two southbound approach lanes join lane 14 after turning. Give the
 // first car the full arc before the next vehicle crosses the stop line.
 if((a.nodes[0]===0||a.nodes[0]===6)&&a.nodes[1]===14&&p[1]>192&&p[1]<211){
  for(let b of traffic)if(b.pos&&b!==a&&b.nodes[1]===14&&(b.nodes[0]===0||b.nodes[0]===6)&&b.pos[0]<159.3&&b.pos[1]>181){
   if(b.pos[1]<p[1]-.16||abs(b.pos[1]-p[1])<=.16&&b.nodes[0]===6)
    speed=min(speed,sqrt(5.36*max(0,p[1]-195.57)))
  }
 }
 // R8 traffic yields to vehicles already travelling along R1, including turning traffic.
 if(a.nodes[0]===24&&p[0]>99&&p[0]<128){
  for(let b of traffic)if(b!==a&&b.pos&&b.nodes[0]!==24&&b.pos[0]>125&&b.pos[0]<141&&b.pos[1]>8&&b.pos[1]<43&&sin(b.dir)<-.14)
   speed=min(speed,sqrt(5.22*max(0,124.1-p[0])))
 }
 a.v=cl(speed,max(0,a.v-dt*5.7),a.v+dt*2.5);a.s+=a.v*dt;
 let loc=pointAlong(a.p,a.s),front=pointAlong(a.p,a.s+a.half*.7),rear=pointAlong(a.p,a.s-a.half*.7)
 a.dir=angle(rear(),front());a.pos=loc(0,0,.065);
 a.mesh.position.set(...a.pos);a.mesh.rotation.z=a.dir
}
function activity(dt,t){
 let vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const visible=(x,y,z)=>{let p=V(x,y,z).applyMatrix4(vp);return abs(p.x)<1.2&&abs(p.y)<1.3&&(!camera.isPerspectiveCamera||abs(p.z)<1.01)}
 shadeBatch.count=0;shade(24.362,118.917,.061,.31,.934,.462);for(let m of poses.values())m.count=0;
 for(let a of actors)if(a.walk)walkStep(a,dt)
 for(let a of actors){
  if(a.walk)pass(a,dt)
  let [x,y,h]=a.pos,dir=a.dir,phase=a.walk&&a.s<a.len?floor(a.steps*16)%16:-1
  if(!visible(x,y,h+.85))continue
  let jump=a.play?.309*max(0,sin(t*5.74+a.play*1.82)):0
  if(a.walk||a.play)drawPerson(a,x,y,h+jump,dir,phase);
  shade(x,y,h+.011,dir,.812*a.scale,.504*a.scale)
  if(a.walk||a.play)shade(x+.491*a.scale,y+.685*a.scale,h+.009,.953,2.11*a.scale,.666*a.scale)
 }
 for(let a of traffic){
  driveStep(a,dt);a.mesh.geometry=!camera.isPerspectiveCamera&&innerWidth/view[5]<10?a.small:a.full;
  let [x,y]=a.pos,k=a.kind===3?1.45:1;
  if(x>0&&y>0&&x<264&&y<235.2){shade(x,y,.083,a.dir,a.half*2.82,2.75*k);shade(x+.534*k,y+.683*k,.081,a.dir,a.half*2.39,3.33*k)}
 }
 for(let m of poses.values()){m.visible=!!m.count;if(m.count){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
 shadeBatch.instanceMatrix.needsUpdate=true
}
