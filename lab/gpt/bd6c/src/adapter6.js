// One local viewport. The playback layer owns only display values. Playing a frame
// never advances the model or replaces a route, reservation or simulation RNG.
const poseFields=['dir','gait','steps','jump','lean','leg','knee','arm','elbow','split','spread','look','sit','task','walk','bend','bagDown']
const samples6=(a,fields)=>fields.map(k=>Array.isArray(a[k])?a[k].slice():a[k])
const ropeFields=['left','right','jumper','height','hit','switching','level','beat']
function snapshot6(t){
 return {t,h:actors.map(a=>[a.pos.slice(),!!a.riding,...samples6(a,poseFields)]),
 v:traffic.map(a=>[a.pos.slice(),a.dir,a.s,a.v,a.lastVelocity,a.stop?.wait,a.stop?.served]),
 g:fronts.map(a=>a.ajar),r:samples6(bands,ropeFields),s:chalkGame.stone?.slice()}
}
const streetAdapter={
 attach(group){
  this.scene=group
  this.views=actors.map(a=>Object.create(a))
  this.cars=traffic.map(a=>Object.assign(Object.create(a),{stop:a.stop?Object.create(a.stop):null}))
  this.save=fronts.map(()=>0)
 },
 setPose(i,p,dir){let a=this.views[i];a.pos=p;a.dir=dir},
 setWalk(i,values){let a=this.views[i];a.riding=values[1];for(let j=1;j<poseFields.length;j++)a[poseFields[j]]=values[j+2]},
 setDrive(i,v){let a=this.cars[i];a.pos=v[0];a.dir=v[1];a.s=v[2];a.v=v[3];a.lastVelocity=v[4];if(a.stop){a.stop.wait=v[5];a.stop.served=v[6]}},
 setDoor(i,value){fronts[i].ajar=value},
 flush(dt,t,f){
  if(!this.scene)this.attach(mobileStage)
  lightCycle(t)
  if(!f){drawTown(dt,t);return}
  const r=samples6(bands,ropeFields),s=chalkGame.stone,realActors=actors,realCars=traffic
  for(let i=0;i<fronts.length;i++)this.save[i]=fronts[i].ajar
  try{
   f.h.forEach((v,i)=>{this.setPose(i,v[0],v[2]);this.setWalk(i,v)})
   f.v.forEach((v,i)=>this.setDrive(i,v))
   f.g.forEach((v,i)=>this.setDoor(i,v))
   ropeFields.forEach((k,i)=>bands[k]=f.r[i]);chalkGame.stone=f.s
   actors=this.views;traffic=this.cars;drawTown(0,t)
  }finally{
   actors=realActors;traffic=realCars;this.save.forEach((v,i)=>this.setDoor(i,v));chalkGame.stone=s
   ropeFields.forEach((k,i)=>bands[k]=r[i])
  }
 },
 dispose(){this.views=this.cars=this.scene=this.save=null}
}
const tape6={
 frames:[],playing:false,recording:false,
 record(seconds=12){this.playing=false;this.recording=true;this.frames=[];this.end=clock+seconds;this.sample(clock)},
 sample(t){
  if(this.frames.length&&t<=this.frames.at(-1).t+.00001)return
  this.frames.push(snapshot6(t))
  if(t>=this.end||this.frames.length>=901){this.recording=false;note('녹화를 마쳤습니다. ⓘ에서 다시 볼 수 있습니다.')}
 },
 play(){this.recording=false;if(this.frames.length<2)return false
  this.playing=true;this.at=0;this.time=this.frames[0].t;return true},
 show(i){let f=this.frames[i];streetAdapter.flush(0,f.t,f);return f},
 frame(dt){
  this.time+=dt
  if(this.time>this.frames.at(-1).t+.1){this.playing=false;streetAdapter.flush(0,clock);note('지금 동네로 돌아왔습니다.');return}
  while(this.at+1<this.frames.length&&this.frames[this.at+1].t<=this.time)this.at++
  this.show(this.at)
 }
}
window.addEventListener('pagehide',e=>{if(!e.persisted)streetAdapter.dispose()})
