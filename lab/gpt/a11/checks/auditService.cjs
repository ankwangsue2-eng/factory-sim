// Evaluate the real builder and examine the generated dimensions, motion and cut levels.
// No network or browser needed. Run as node auditService.cjs from checks.
const fs=require('node:fs'), path=require('node:path'),assert=require('node:assert/strict');
const find=parts=>parts.map(f=>path.resolve(__dirname,f)).find(f=>fs.existsSync(f));
const T=require(find(['../B5/src/three.js','../lab/gpt/a10/B5/src/three.js']));
const src=find(['service.js','../src/cinema/service.js','../src/service.js','../cinema/service.js']);
const plan=find(['../cinema/plan.js','../lab/gpt/a11/cinema/plan.js']);
const build=Function('window',fs.readFileSync(plan,'utf8')+'\n'+fs.readFileSync(src,'utf8')+'\nreturn buildService')({});
const tris={},obs=[],doors=[],signs=[],extra=[],dynamic=[],boxes=[],art=[];
let zone,top=-Infinity;
const val=(...r)=>assert.ok(r.every(Number.isFinite),'finite coords: '+r.join(','));
function testHeight(z) {
  top=Math.max(z,top);assert.ok(z<=17.00001,'Roof height violation '+z);
}
function count(t) {tris[zone]=(tris[zone]||0)+t}
function box(x,y,h,w,d,H,c,angle=0){
  val(x,y,h,w,d,H,angle);assert(Math.min(w,d,H)>0,'dimensions '+[x,y,h,w,d,H]);
  count(12);testHeight(h+H);const item={zone,x,y,h,w,d,H,c,angle};boxes.push(item);return item;
}
function obstacle(...a){val(...a);obs.push(a)}
const C={THREE:T,glow:c=>new T.MeshBasicMaterial({color:c}),glass:c=>new T.MeshBasicMaterial({color:c}),
  mtl:c=>new T.MeshStandardMaterial({color:c}),layer:n=>zone=n,hooks:[],stats:{},obstacle,box,
  tally:(key,n=1)=>C.stats[key]=(C.stats[key]||0)+n,
  ao:(x,y,h,w,d)=>{val(x,y,h,w,d);count(2)},light:(x,y,h,w,d)=>{val(x,y,h,w,d);count(2)},
  cyl:(x,y,h,r,H,c,n)=>{val(x,y,h,r,H);count(4*n);testHeight(h+H)},
  bar:(x,y,h,X,Y,Z,r,c,n)=>{val(x,y,h,X,Y,Z,r);count(4*n);testHeight(Math.max(h,Z)+r)},
  art:(...a)=>{art.push(a);count(2)},text:(...a)=>{signs.push(a);count(2)},
  wall:(x,y,X,Y,h,H,c,t)=>{box(.5*(x+X),.5*(y+Y),h,Math.abs(x-X)||t,Math.abs(y-Y)||t,H,c);
    if(h===0)obstacle(.5*(x+X),.5*(y+Y),Math.abs(x-X)||t,Math.abs(y-Y)||t);
  },
  door:(id,x,y,h,w,face,kind)=>doors.push({id,x,y,h,w,face,kind,zone}),
  add:(m,d)=>{
    const g=m.geometry;count((g.index?.count??g.attributes.position.count)/3);
    for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
    g.computeBoundingBox();testHeight(g.boundingBox.max.y);extra.push({zone,m,d});
  },
  dynamic:m=>dynamic.push(m)
};
const service=build(C);
const wc=service.wc.map(w=>[w.female,w.male,w.urinal,w.accessible,w.washF,w.washM,w.change]);
assert.deepEqual(wc,[[10,3,5,2,4,3,2],[7,2,3,1,3,2,1],[8,2,4,1,3,2,1],[5,1,3,1,2,2,0]]);
assert.equal(doors.filter(d=>d.kind==='auto').length,5);
assert.equal(doors.filter(d=>d.zone==='gate'&&d.kind==='staff').length,2);
assert.deepEqual(art.map(a=>a[0]).sort(),['로고_01_dark.png','시간표_01.png','시간표_02.png'].sort());
assert.equal(C.stats.gateSofas,4);
assert.equal(service.elevators.length,2);
for(const l of service.elevators)assert.deepEqual(l.stops,[[-5,9.8,'S'],[0,9.8,'S'],[10.75,12.8,'N'],[17,12.8,'N']]);
assert.equal(C.stats.liftLandingDoors,8);
assert.deepEqual(service.shutters,[[23,40.5,14],[49.5,54,14]]);
assert.equal(dynamic.length,4);
for(const k of [true,false,true,false]){
  C.serviceNight(k);assert(dynamic.every(m=>m.visible===k));
}
assert.equal(service.stairs.length,10);
for(let i=0;i<10;i++){
 const row=service.stairs[i],next=service.stairs[i+1];
 assert(Math.abs(row[5]-(next?next[2]:17))<.0001);
}
const bands=extra.filter(e=>e.d).map(e=>e.m.geometry.attributes.position);
assert.equal(bands.length,2);
for(const t of [.1,1.5,14,24.523,1008.123]) {
  for(const hook of C.hooks)hook(.016,t);
  for(const positions of bands){
    assert(positions.array.every(Number.isFinite));
    const y=Array.from({length:positions.count},(_,i)=>positions.getY(i));
    assert(Math.max(...y)<.03&&Math.min(...y)<-4.90);
  }
}
const value=(i,t)=>{C.hooks[0](.01,t);return bands[0].getX(i)};
assert(value(18*4,.1)>value(18*4,0));
assert(value(18*36,.2)<value(18*36,.1));
const intersects=(x,y,r)=>obs.some(([u,v,w,d])=>Math.abs(u-x)<w/2+r&&Math.abs(v-y)<d/2+r);
for(let x=38.22;x<42;x+=.1)for(let y=4.22;y<8.34;y+=.1)assert(!intersects(x,y,.22),'plaza '+[x,y]);
for(let y=38.7;y<43.1;y+=.1)assert(!intersects(48,y,.26),'core south '+y);
for(let x=45;x<50.8;x+=.1)assert(!intersects(x,43,.26),'core middle '+x);
// Sweep the actual fixture and wall footprints expanded by a 60-cm-wide person.
// Door leaves are treated as open. Probe the lobby, the bank fronts and the
// five occupied vestibules without assuming a straight line through partitions.
function reachable(origin,points){
  const stride=720, size=stride*stride, cells=new Uint8Array(size),stack=new Int32Array(size);
  for(const [u,v,w,d] of obs) {
    const x1=Math.ceil((u-w/2-.3)*10),x2=Math.floor((u+w/2+.3)*10);
    for(let j=Math.ceil((v-d/2-.3)*10);j<=Math.floor((v+d/2+.3)*10);j++)
      cells.fill(1,j*stride+x1,j*stride+x2+1);
  }
  const idx=([x,y])=>Math.round(y*10)*stride+Math.round(x*10);
  let i=0,n=1;
  stack[0]=idx(origin);cells[stack[0]]=2;
  const steps=[1,-1,stride,-stride];
  while(i<n){let k=stack[i++];
    for(const d of steps)if(cells[k+d]===0){cells[k+d]=2;stack[n++]=k+d}
  }
  for(const xy of points)assert.equal(cells[idx(xy)],2,'wall or fixture blocks path to '+xy);
}
reachable([51.8,16],[[52.8,55.8],[58,56],[56.8,47],[59,46.7],[57.2,22.8],[57,27.3],
  [54.8,30],[33.4,39.9],[40.7,39.9],[45,40.2],[46.8,53.9],[48.2,49.5]]);
assert.equal(top,17);
console.log(JSON.stringify({wc,stairs:service.stairs.length,coupledBands:bands.length,shutters:service.shutters.length,
  serviceStats:C.stats,top,unmergedTris:tris},null,1));
const kit=find(['../cinema/kit.js','../lab/gpt/a11/cinema/kit.js']);
const pack=find(['../cinema/batch.js','../lab/gpt/a11/cinema/batch.js']);
const document={createElement(){return {getContext(){return new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:80}):String(k).includes('Gradient')?()=>({addColorStop(){}}):()=>{}})}}}};
const api=Function('T','V','window','cinemaAssets','document','innerHeight',
  [plan,kit,pack,src].map(f=>fs.readFileSync(f,'utf8')).join('\n')+
  '\nreturn {kit11,pack11,buildService,buildRoof}')(T,T.Vector3,{},{},document,800);
async function run(){
  for(const mode of ['1F','gate','roof']){
    const c=api.kit11(mode);
    if(mode==='roof')api.buildRoof(c);
    api.buildService(c);
    const names=Object.keys(c.groups);
    assert.equal(names.includes('gate'),mode==='gate');assert.equal(names.includes('roof'),mode==='roof');
    if(mode==='1F'){
      for(const d of c.doors.filter(d=>d.kind==='auto'))for(const p of d.leaves.flatMap(l=>l.parts))
        assert.equal(p.m.material.transparent,false,'opaque privacy panels');
    }
    await api.pack11(c,names);
    const cam=new T.OrthographicCamera(-70,70,50,-50,.1,600);
    cam.position.set(300,196,18);cam.lookAt(300,0,-8);cam.updateMatrixWorld();
    if(c.serviceNight)c.serviceNight(true);
    for(const g of c.hooks)g(.01,.23);
    for(const deck of mode==='1F'?['low','high']:['main']){
      let stats={};
      for(const span of [12,80]){
        for(const k of names)c.groups[k].visible=!k.endsWith('Lid')&&(!['low','high'].includes(k)||k===deck);
        c.refresh(cam,span);
        let calls=0,t=0;c.scene.traverseVisible(o=>{
          if(!o.isMesh)return;
          calls++;const g=o.geometry;
          const tris=Math.min(g.drawRange.count,g.index?.count??g.attributes.position.count)/3;
          assert(Number.isFinite(tris));t+=tris;
        });
        stats[span]={calls,tris:t};
      }
      console.log({mode,deck,stats});
    }
    c.free();
  }
}
run().catch(e=>{console.error(e);process.exitCode=1});
