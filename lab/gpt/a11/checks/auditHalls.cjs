// Node only: reconstruct the hall builder with the Three.js release used by the viewer.
// Run from a11/checks (or the R11 staging directory) as node auditHalls.cjs.
const path=require('node:path'), fs=require('node:fs'), assert=require('node:assert/strict');
const file=paths=>paths.map(n=>path.resolve(__dirname,n)).find(f=>fs.existsSync(f));
const src=file(['halls.js','../src/cinema/halls.js','../src/halls.js','../cinema/halls.js']);
const T=require(file(['../B5/src/three.js','../lab/gpt/a10/B5/src/three.js']));
const build=new Function(fs.readFileSync(src,'utf8')+'\nreturn buildHalls;')();
const call={},tris={},saved={},doors=[],lights=[],screens=[],obstacles=[],signs=[],actual=[],footprint=[];
let level='';
const count=(n,tri=0)=>{
  call[n]=(call[n]||0)+1;
  tris[level]=(tris[level]||0)+tri;
};
function valid(...nums){assert(nums.every(Number.isFinite),'finite coordinates '+nums)}
function obstacle(x,y,w,d){valid(x,y,w,d);obstacles.push([x,y,w,d])}
function box(x,y,h,w,d,H,c,theta=0){valid(x,y,h,w,d,H,theta);assert(Math.min(w,d,H)>0,'dimensions '+[x,y,h,w,d,H]);count('box',12);if(!theta)footprint.push({x,y,h,w,d,H,level});return {}}
const C={THREE:T,mtl:c=>new T.MeshStandardMaterial({color:c}),glow:c=>new T.MeshBasicMaterial({color:c}),
  seats:[],stats:{},obstacles,doors,obstacle,box,layer:l=>{level=l},
  tally:(key,n=1)=>C.stats[key]=(C.stats[key]||0)+n,
  ao:()=>count('ao',2),light:()=>count('light',2),
  plane:(x,y,h,w,H)=>{valid(x,y,h,w,H);count('plane',2)},
  cyl:(x,y,h,r,H,c,n)=>{valid(x,y,h,r,H);count('cyl',4*n)},
  bar:(x,y,h,x2,y2,h2,r,c,n)=>{valid(x,y,h,x2,y2,h2,r);count('bar',4*n)},
  art:(...a)=>{signs.push(a);count('art',2)},text:()=>count('text',2),
  screen:(...a)=>{screens.push(a);count('screen',2)},
  wall:(x,y,X,Y,h,H,c,t)=>{
    const w=Math.abs(x-X)||t,d=Math.abs(y-Y)||t;
    box((x+X)/2,(y+Y)/2,h,w,d,H,c);
    if(h===0)obstacle((x+X)/2,(y+Y)/2,w,d)
  },
  door:(id,x,y,h,w,face,kind)=>doors.push({id,x,y,h,w,face,kind,level}),
  flicker:(id,m)=>lights.push([id,m.userData.row]),
  add:m=>{
    const g=m.geometry;
    for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
    count('add',(g.index?.count??g.attributes.position.count)/3);
    if(m.userData.cinemaSeat){
      saved[level]=(saved[level]||0)+(g.attributes.position.count-m.userData.farGeo.attributes.position.count)/3;
      actual.push({m,bb:new T.Box3().setFromObject(m)});
    }
  }
};
build(C);
const floorBox=(x,y,group)=>footprint.filter(o=>o.level===group&&Math.abs(o.x-x)<=o.w/2+1e-8&&Math.abs(o.y-y)<=o.d/2+1e-8)
  .map(o=>+(o.h+o.H).toFixed(6));
const near=(x,y)=>Math.abs(x-y)<1e-5;
const expected=[[18,18,18,18,18,18,15],[12,12,12,12,9],[10,10,10,10,10,5],Array(12).fill(8)];
assert.equal(C.halls.length,4);
for(let i=1;i<=4;i++){
 const rows=expected[i-1],seats=C.seats.filter(s=>s[0]===i),data=C.halls[i-1],geom=actual.filter(s=>s.m.userData.cinemaSeat===i);
 assert.deepEqual(rows.map((_,r)=>seats.filter(s=>s[4]===r+1).length),rows,'seat rows');
 assert.equal(seats.length,[0,123,57,55,96][i]);
 assert.equal(geom.length,seats.length+(i===4?2:0));
 const stock=geom.filter(s=>!s.m.userData.companion);
 assert.equal(new Set(stock.map(s=>s.m.geometry)).size,1,'one prototype per hall');
 assert.equal(new Set(stock.map(s=>s.m.userData.farGeo)).size,1,'one distant prototype per hall');
 if(i===4)assert.equal(geom.filter(s=>s.m.userData.companion&&s.bb.max.z-s.bb.min.z<.46).length,2,'stowed companion chairs');
 assert.equal(geom[0].m.userData.farGeo.attributes.position.count/3,18);
 for(const [id,x,y,h,row,idx] of seats){
   const g=geom.find(({m})=>m.userData.row===row&&m.userData.number===idx);
   assert(g,'missing seat mesh');
   assert.deepEqual(g.m.position.toArray(),[x,h,-y]);
   assert.equal(g.m.rotation.y,i===4?-Math.PI/2:0);
   const o=g.bb;
   assert(o.min.x>=data.x0&&o.max.x<=data.x1&&o.min.z>=-data.y1&&o.max.z<=-data.y0);
   assert(o.max.y<data.top);
   assert(floorBox(x,y,data.group).some(z=>near(z,h)),'no slab under seat '+[i,x,y,h]);
   assert(near(C['hall'+i+'Height'](x,y),h),'height lookup '+[i,x,y,h]);
   const footprintBelow=geom.filter(v=>v!==g&&o.intersectsBox(v.bb));
   assert.equal(footprintBelow.length,0,'seat overlap in '+[id,row,idx]);
   if(i===4) {
     assert(near(h,7.15+.30*(row-1)));
     assert(near(x,52.83+.62*(idx-1)));
     assert(near(o.max.y-h,1.05));
   }
   if(i===3)assert(near(h,7+.33*(row-1)));
 }
 const bays=C.wheelchairSeats.filter(s=>s[0]===i);assert.equal(bays.length,2);
 for(const [id,x,y,h,w,d] of bays){
   const obstacle=new T.Box3(new T.Vector3(x-w/2,h,-y-d/2),new T.Vector3(x+w/2,h+1.8,-y+d/2));
   assert(!geom.some(g=>obstacle.intersectsBox(g.bb)),'wheelchair overlaps seat');
   for(const dx of [-.49,0,.49])for(const dy of [-.49,0,.49]){
     const a=x+dx*w,b=y+dy*d;
     assert(near(C['hall'+i+'Height'](a,b),h),'wheelchair '+[i,a,b,h]+' has step');
     assert(floorBox(a,b,data.group).some(z=>near(z,h)));
   }
 }
 assert.equal(lights.filter(s=>s[0]===i).length,rows.slice(0,4).reduce((a,b)=>a+b));
 assert(signs.some(s=>s[0]==='관사인_0'+i+'.png'));
}
assert.equal(C.stats.premiumStars,300);
assert.equal(C.stats.companion4,2);
assert.deepEqual(screens,[[1,23.95,24.7,6.7,20,11,'E'],[2,24,50,2.9,12,6.5,'E'],[3,22.8,50,9.8,9,3.8,'E'],[4,55,37.2,10.3,8.5,4.6,'S',25]]);
assert.equal(doors.length,13);
for(const d of doors){
 assert(!footprint.some(o=>o.level===d.level&&o.h<d.h+2.299&&o.h+o.H>d.h+.02&&Math.abs(o.x-d.x)<o.w*.5&&Math.abs(o.y-d.y)<o.d*.5),'door obstructed '+d.id);
}
const D8=doors.find(d=>d.id==='D8a');assert.deepEqual([D8.x,D8.y,D8.w,D8.h],[46,33.5,1.8,0]);
let minGap=100,up=0,last=0;
for(let i=0;i<=1640;i++){
 const x=46.5-i*.01,y=33.5;
 const h=C.hall1Height(x,y);
 if(x<=46)assert(floorBox(x,y,'main').some(z=>near(z,h)),'stair run '+[x,y,h]);
 assert(Math.abs(h-last)<.151);
 if(h>last)up++;
 last=h;
 for(const [ox,oy,w,d] of obstacles)minGap=Math.min(minGap,Math.hypot(Math.max(0,Math.abs(ox-x)-w/2),Math.max(0,Math.abs(oy-y)-d/2)));
}
assert.equal(up,12);
assert(minGap>.34);
console.log(JSON.stringify({ok:true,metrics:C.stats,flicker:lights.length,doors:doors.map(d=>d.id),nav:{clearance:+minGap.toFixed(3),rises:up},screens,projectorInterference:C.hallInterferences,
  note:'Triangle counts are builder inputs before batching. Door models and media managed by host.',rawTriangles:tris,
  distant:Object.fromEntries(Object.keys(saved).map(k=>[k,tris[k]-saved[k]]))},null,2));
