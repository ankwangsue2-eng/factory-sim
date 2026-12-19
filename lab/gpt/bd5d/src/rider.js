// Door panels stay attached to the bus. Only its own stop transaction can open them.
const expressBlue=0x1f5ca8;
function slidingBus(bus){
 let prev=g;g=new Batch('door')
 let f=frame([0,0,0])
 f.box(0,0,1.54,.53,.052,2.176,bus.express?expressBlue:0x236b43)
 for(let j of [-.124,.124]){f.panel(j,.031,2.062,.21,1.016,0x435b62,5);f.panel(j,.031,.97,.21,.808,0x435b62,5)}
 f.box(.224,.033,1.43,.019,.047,.594,0xd3b25e)
 bus.plates=new T.InstancedMesh(g.geom(),paint,4);bus.plates.frustumCulled=false;mobileStage.add(bus.plates);g=prev
}
function movePanels(b){
 const m=b.plates,q=b.stop.wait,v=q?cl(min(q,6-q)*1.98,0,1):0;
 m.count=0;if(b.pos[1]<-6||b.pos[1]>242)return
 let f=frame(b.pos,b.dir)
 for(let door of [4.502,-.034])for(let j of [-1,1]){
  let p=f(door+j*(.269+.24*v),1.287,0);
  m.setMatrixAt(m.count++,new T.Matrix4().makeRotationZ(b.dir).scale(V(1-.882*v,1,1)).setPosition(...p))
 }
 m.instanceMatrix.needsUpdate=true
}
function rideLink(a,b){
 let q=b.stop,j=q.n,id=named['BS'+(j+1)],bay=at(nodes[id],.18),f=frame(b.pos,b.dir);
 if(a.riding){
  a.pos=f(0,0,.65);if(!q.wait||q.served||q.wait<.54||a.trip===q)return
  if(q.drop&&q.drop!==a)return
  q.drop=a;a.riding=null;a.busStep={bus:b,exit:true,at:q.wait};a.task='하차'
 }else if(!a.busStep){
  if(a.station!==j||q.wait<2.21||q.wait>2.67||q.board||q.served)return
  q.board=a;a.busStep={bus:b,exit:false,at:q.wait};a.task='승차'
 }
 let {exit,at:start}=a.busStep,t=cl((q.wait-start)/(exit?2.86:1.98),0,1),p
 if(exit){
  // Step down at the middle doors and follow the kerb back to the stop.
  p=t<.354?mid(f(-.034,.985,.806),f(-.034,2.81,.173),t/.354):t<.86?mid(f(-.034,2.81,.173),f(3.74,2.81,.18),(t-.354)/.506):mid(f(3.74,2.81,.18),bay,(t-.86)/.14)
  a.dir=t<.354?b.dir-PI/2:t<.86?b.dir:b.dir+.72
 }else{
  p=mid(bay,f(4.502,.981,.831),t);a.dir=b.dir+PI/2
 }
 a.steps+=dist(a.pos,p)/.72;a.gait=.84;a.pos=p
 if(t<1)return
 a.busStep=null;a.station=null;a.trip=q
 if(exit){
  eventCount.alights++;a.walk=true;a.from=id;a.task='정류장 출발'
  begin(a,named[j?'p9':'p8'],'정류장 출발')
 }else{eventCount.rides++;a.riding=b;a.task='버스 안';a.gait=0}
}
function passenger(a,dt=0){
 if(a.riding||a.busStep){rideLink(a,a.riding||a.busStep.bus);return true}
 if(a.station==null){a.waitingSince=null;return false}
 if(a.waitingSince==null)a.waitingSince=0
 if((a.waitingSince+=dt)>68&&!traffic.some(b=>b.stop?.n===a.station&&b.stop.wait&&!b.stop.served)){
  let atStop=a.station;a.station=null;a.waitingSince=0;a.from=named['BS'+(atStop+1)]
  begin(a,named[atStop?'p9':'p8'],'정류장 출발');return true
 }
 for(let b of traffic)if(b.stop?.n===a.station){rideLink(a,b);if(a.busStep)break}
 return true
}
const gateMap=new Set(fronts.map(b=>b.gateNode))
function crossed(a,d0){
 if(a.s<=d0)return
 for(let [id,s]of a.doorTrip)if(s>d0&&s<=a.s)eventCount.trips++
}
// Signals stay live over the frozen architecture depth cache, as do pedestrians and bus doors.
let lamps
function makeLamps(){
 lamps=new T.InstancedMesh(new T.CircleGeometry(.123,12),new T.MeshBasicMaterial({side:T.DoubleSide}),6)
 lamps.frustumCulled=false;mobileStage.add(lamps)
}
function lightCycle(t){
 if(!lamps)makeLamps()
 let k=0
 for(let [f,r] of bulbHolders){
  let s=t%34,green=r?s<16:s>16.5&&s<32,end=r?16:32
  let j=green?(s>end-.917?0:1):-1
  let p=f(.407*j,.197,-.31)
  lamps.setMatrixAt(k,new T.Matrix4().makeRotationZ(f.a).multiply(new T.Matrix4().makeRotationX(PI/2)).setPosition(...p))
  lamps.setColorAt(k++,new T.Color(j===1?0x37c995:j===0?0xffb534:0xf14b31))
 }
 lamps.instanceMatrix.needsUpdate=true;lamps.instanceColor.needsUpdate=true
}
