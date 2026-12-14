const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const home=[path.resolve(__dirname,'..'),path.resolve(__dirname,'../../lab/gpt/a12')].find(p=>fs.existsSync(path.join(p,'cinema/halls.js')));
const T=require(home+'/B5/src/three.js');
const doc={createElement:()=>({getContext:()=>new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:60}):k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}})})}
function screen(C,id,u,v,h,w,H,f,r){ C.screens.push({id}); return C.plane(u,v,h,w,H,f,C.glow('#C5D0E0')); }
const src=['kit','halls'].map(n=>fs.readFileSync(home+'/cinema/'+n+'.js','utf8')).join('\n');
const C=Function('T','document','PLAN','cinemaAssets','screen11',src+'\nlet k=kit11("main");buildHalls(k); return k;')(T,doc,{origin:[0,0,0]}, {},screen);
const report={counts:C.stats,rooms:C.hallMetrics.slice(1),access:[],walk:[],layers:{}};

for(const [group,parent] of Object.entries(C.groups)){
 const meshes=parent.children.filter(o=>o.isMesh);
 report.layers[group]=meshes.length;
 for(let m of meshes){
   for(let a of [m.position,m.scale,m.rotation])assert(a.toArray().slice(0,3).every(Number.isFinite),'NaN coord');
   assert(m.scale.toArray().every(k=>k>0),'negative scale '+m.scale.toArray());
 }
}
for(const p of C.halls){
 const {id,group}=p,H=C['hall'+id+'Height'];
 const list=C.groups[group].children;
 const seats=list.filter(o=>o.userData.cinemaSeat===id||o.userData.companion&&(id<3||id===3&&o.position.x<40||id===4&&o.position.x>40));
 const bounds=seats.map(o=>new T.Box3().setFromObject(o));
 const slab=list.filter(o=>o.userData.block);
 const floors=(x,y,h)=>slab.some(m=>Math.abs(m.position.y+.5*m.scale.y-h)<1e-5&&Math.abs(m.position.x-x)<m.scale.x*.5+.0001&&Math.abs(m.position.z+y)<m.scale.z*.5+.0001);
 assert.equal(C.stats['seats'+id],[0,123,57,55,96][id]);
 assert.equal(C.stats['wheelchair'+id],2);
 for(let i=0;i<seats.length;i++){
   let [x,h,y]=seats[i].position.toArray();y=-y;
   assert(floors(x,y,h),'no ground '+[id,x,y,h]);
   assert(Math.abs(h-H(x,y))<1e-4,'wrong height '+[id,x,y,h,H(x,y)]);
   for(let j=0;j<i;j++)assert(!bounds[i].intersectsBox(bounds[j]),'seat overlap '+[id,x,y,h]+' '+seats[j].position.toArray());
 }
 for(let [i,x,y,h,w,d] of C.wheelchairSeats.filter(s=>s[0]===id)){
   const bb=new T.Box3(new T.Vector3(x-w/2,h,-y-d/2),new T.Vector3(x+w/2,h+1.8,-y+d/2));
   for(let j=0;j<seats.length;j++)assert(!bb.intersectsBox(bounds[j]),'wheelchair hits seat '+[id,x,y]+' '+seats[j].position.toArray());
   for(let dx of [-.49,0,.49])for(let dy of [-.49,0,.49]){
     let a=x+dx*w,b=y+dy*d;
     assert(floors(a,b,h),'no ground '+[id,a,b,h]);
     assert(Math.abs(h-H(a,b))<.0001,'wheelchair height '+[id,a,b,h,H(a,b)]);
   }
 }
 const info=C.hallMetrics[id];
 for(let opening of info.doors){
   const d=C.doors.find(m=>m.id===opening.name);
   d.setOpen(1);
   const bb=new T.Box3().setFromCenterAndSize(new T.Vector3(d.x,d.h+1.14,-d.y),new T.Vector3('EW'.includes(d.face)?.35:d.w-.24,2.17,'EW'.includes(d.face)?d.w-.24:.35));
   const hits=slab.filter(o=>bb.intersectsBox(new T.Box3().setFromObject(o)));
   assert(!hits.length,d.id+' door intersects '+JSON.stringify(hits.map(o=>[o.position.toArray(),o.scale.toArray()])));
   d.setOpen(0);
 }
}
const clear=(x,y)=>Math.min(...C.obstacles.map(([u,v,w,d])=>Math.hypot(Math.max(0,Math.abs(x-u)-w/2),Math.max(0,Math.abs(y-v)-d/2))));
for(let row=3;row<=6;row++){
 const [id,x,y,h]=C.seats.filter(q=>q[0]===1&&q[4]===row).sort((a,b)=>a[2]-b[2])[0];
 const aisle=x-.706;
 let nodes=[[47.25,15.9],[45.39,15.9],[45.39,14.22],[43.96,14.22],[43.96,15.9],[43.05,15.9],[aisle,15.9],[aisle,33.5],[43.96,33.5],[43.96,35.16],[45.39,35.16],[45.39,33.5],[47.3,33.5]];
 let gap=10,maxDelta=0,z=0;
 for(let j=1;j<nodes.length;j++){
   const [[x0,y0],[x1,y1]]=nodes.slice(j-1,j+1);
   for(let k=0;k<=500;k++){
     let x=x0+(x1-x0)*k/500,y=y0+(y1-y0)*k/500;
     gap=Math.min(gap,clear(x,y));maxDelta=Math.max(maxDelta,Math.abs(z-C.hall1Height(x,y)));z=C.hall1Height(x,y);
   }
 }
 report.walk.push({row,minClearance:+gap.toFixed(3),maxStairHeight:+maxDelta.toFixed(3)});
 assert(gap>.298&&maxDelta<=.150001);
}

assert.deepEqual(C.hallInterferences,[]);
assert.equal(C.stats.premiumStars,300);
assert.equal(C.stats.rowLights,60);
assert.equal(C.stats.projectionRooms,4);
assert.equal(C.stats.lensWindows,5);
assert.equal(C.stats.observationWindows,4);
assert.equal(C.stats.projectors,5);
assert.equal(C.stats.returnStations,4);
assert.equal(C.stats.lightTraps,8);
assert.equal(C.stats.motionJets,6);
assert.equal(C.stats.fogNozzles,4);
assert.equal(C.stats.subwoofers,8);
assert.equal(C.stats.projectionFireDoors,4);
assert.equal(C.stats.projectionRacks,4);
assert.equal(C.stats.projectionDucts,4);
assert.equal(C.stats.projectionDesks,4);
assert.equal(C.stats.projectionHeatDetectors,4);
assert.equal(C.stats.hallSmokeGrilles,10);
assert.deepEqual(C.screens.map(s=>s.id),[1,2,3,4]);
for(let p of C.halls){
  const {id,group,projection:[x,y,h]}=p,metrics=C.hallMetrics[id];
  assert.equal(metrics.doors.filter(d=>d.use==='in').length,1);
  assert.equal(metrics.doors.filter(d=>d.use==='out').length,1);
  assert.equal(metrics.doors.filter(d=>d.use==='fire').length,id<=2?2:1);
  assert.equal(C.stats['companion'+id],2);
  const origin=new T.Vector3(x,h,-y),direction=id===4?new T.Vector3(0,0,-1):new T.Vector3(-1,0,0);
  C.groups[group].updateMatrixWorld(true);
  const ray=new T.Raycaster(origin.clone().addScaledVector(direction,-.035),direction,0,.57);
  const glass=ray.intersectObjects(C.groups[group].children.filter(m=>m.isMesh&&m.userData.block));
  assert(glass.length>0&&glass.every(t=>t.object.material.transparent),'lens aperture '+id);
  const reverse=new T.Raycaster(origin,direction.negate(),0,id===3?.425:.125);
  const lens=reverse.intersectObjects(C.groups[group].children.filter(m=>m.isMesh&&!m.material.transparent));
  assert(lens.some(t=>t.object.material.isMeshBasicMaterial),'projector optic '+id);
  const H=C['hall'+id+'Height'];
  if(id<=2){
    const {start,end,ratio}=metrics.ramp;
    assert(ratio>=12);
    const path=[start,end,[end[0]-.29,end[1]],[end[0]-.29,id===1?22:50]];
    let last=0,diff=0;
    for(let k=1;k<path.length;k++){
      const [x0,y0]=path[k-1],[x1,y1]=path[k];
      for(let i=0;i<=1000;i++){
        const z=H(x0+(x1-x0)*i/1000,y0+(y1-y0)*i/1000);
        diff=Math.max(diff,Math.abs(last-z));last=z;
      }
    }
    assert(diff<=.001,'ramp '+id+' has discontinuity '+diff);
    report.access.push({id,ratio:+ratio.toFixed(2),maxSampleDelta:+diff.toFixed(4)});
  }
}
const srcBatch=['kit','finish12','batch'].map(n=>fs.readFileSync(path.join(home,'cinema/'+n+'.js'),'utf8')).join('\n');
const pack=Function('T','V','innerHeight','document',srcBatch+'\nreturn pack11;')(T,T.Vector3,720,doc);
(async()=>{
 const keep=['main','mainLid','low','lowLid','high','highLid'];
 await pack(C,keep);
 for(const k of keep)C.groups[k].visible=['main','high'].includes(k);
 const cam=new T.OrthographicCamera(-32,32,32,-32,.05,500);
 cam.position.set(46,104,4);cam.lookAt(40,0,-34);cam.updateMatrixWorld();
 for(const d of C.doors){d.setOpen(.5);d.setOpen(1);d.setOpen(0)}
 for(let h of [7,8.65]){
   assert(C.callSeatLift(h));for(let i=0;i<330;i++)for(const f of C.hooks)f(.033);
   assert.equal(C.hall3Height(37.9,44.31),h);
 }
 report.access.push({id:3,liftStops:[7,8.65]});
 assert(C.hall4Height(55,15)===10.75&&C.hall4Height(55,17)===10.75);
 report.access.push({id:4,landing:10.75});
 for(let id=1;id<5;id++)C.hallDim(id,.05);
 C.refresh(cam,62);
 for(let b of C.packed)for(let o of Object.values(b.g.attributes))assert(o.array.every(Number.isFinite));
 report.test='R12 halls with the actual model kit and mesh packing. The screen and canvas are offline stubs. Fire equipment is provisional.';
 console.log(JSON.stringify({pass:true,...report},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
