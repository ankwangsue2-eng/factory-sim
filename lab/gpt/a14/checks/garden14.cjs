// R14 • audit the generated pre-batch geometry. Distances are metres.
// Run from any directory. Only text painting and movie playback are stubbed.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), T=require('../B5/src/three.js');
const read=n=>fs.readFileSync(path.join(root,n+'.js'),'utf8');
const ctx=new Proxy({}, {get:(_,k)=>k==='measureText'?()=>({width:140}):
  /Gradient/.test(String(k))?()=>({addColorStop(){}}):()=>{}});
const document={createElement:()=>({getContext:()=>ctx})};
const Image=class {decode(){return Promise.resolve()}};
const surface=(C,id,x,y,h,w,H,d)=>C.plane(x,y,h,w,H,d,C.glow('#ffffff'));
const window={};
const names=['plan','kit','passages','foyer','wc13','service','person','street','cafe12','yard12'];
const {PLAN,kit11,passages,buildStreet,buildService,terraceService12,cafe12,yard12}=Function(
 'window','T','cinemaAssets','screen11','board12','document','Image',
 [read('src/source/jyp_data'),...names.map(n=>read('cinema/'+n)),
 'return {PLAN,kit11,passages,buildStreet,buildService,terraceService12,cafe12,yard12}'].join('\n')
)(window,T,{},surface,surface,document,Image);
const {hypot,abs,min,max}=Math,eps=.020;
const bounds=(mesh,start=0,end=mesh.geometry.attributes.position.count)=>{
  mesh.updateMatrix();
  const p=mesh.geometry.attributes.position,A=new T.Box3(),v=new T.Vector3();
  for(let j=start;j<end;j++){
    v.fromBufferAttribute(p,j).applyMatrix4(mesh.matrix);
    A.expandByPoint(new T.Vector3(v.x,-v.z,v.y));
  }
  return [A.min.x,A.min.y,A.min.z,A.max.x,A.max.y,A.max.z];
};
const clear=(box,other)=>max(...[0,1,2].map(i=>max(box[i]-other[i+3],other[i]-box[i+3])));
const horizontal=(box,other)=>hypot(...[0,1].map(i=>max(0,box[i]-other[i+3],other[i]-box[i+3])));
const report={epsilon:eps,unit:'m',plaza:[],hydrants:[],cafes:{},roof:{}};
const C=kit11('1F');
passages(C);buildStreet(C);buildService(C);
const main=C.groups.main.children;
const chairs=C.obstacles.filter(q=>q[4]==='circle'&&q[0]>20&&q[0]<54&&q[1]>4&&q[1]<12);
assert.equal(chairs.length,7,'5 tree planters plus 2 free-standing benches');
const plinth=main.filter(m=>m.userData.block&&abs(m.position.y-.4875)<.0001&&abs(m.scale.z-.13)<.0001);
assert(plinth.length>50,'Low wall upper edge');
for(const [i,q] of chairs.entries()){
 const [x,y,D]=q,r=D/2;
 let lowWall=Infinity,neighbour=Infinity,guard=Infinity;
 for(const m of plinth){
  const a=m.rotation.y,dx=x-m.position.x,dy=y+m.position.z;
  lowWall=min(lowWall,hypot(max(0,abs(dx*Math.cos(a)+dy*Math.sin(a))-m.scale.x/2),
   max(0,abs(-dx*Math.sin(a)+dy*Math.cos(a))-m.scale.z/2))-r);
 }
 for(const t of chairs)if(t!==q)neighbour=min(neighbour,hypot(t[0]-x,t[1]-y)-t[2]/2-r);
 for(const m of main)if(m.userData.block&&m.scale.x>8.4&&abs(m.position.z+7.535)<.01){
   const a=bounds(m);guard=min(guard,horizontal(a,[x,y,0,x,y,0])-r);
 }
 assert(Number.isFinite(guard));
 report.plaza.push({world:PLAN.world(x,y),radius:r,lowWall,neighbour,guard});
 assert(min(lowWall,neighbour,guard)>=-eps,JSON.stringify(report.plaza.at(-1)));
}
const red=main.filter(m=>m.userData.block&&abs(m.scale.y-1.8)<.0001&&abs(m.scale.x-.18)<.00001&&abs(m.scale.z-.75)<.00001);
const cabinets=red.filter(m=>abs(m.position.z+24)<.001||abs(m.position.z+10.4)<.001).map(m=>bounds(m));
assert.equal(cabinets.length,3);
const walls=main.filter(m=>m.userData.block&&m.scale.y>2.5&&m.position.y<3.5&&max(m.scale.z,m.scale.x)>1&&
 ((abs(m.position.x-50)<.001&&m.scale.x>23)||(abs(m.position.x-54.064)<.01&&abs(m.position.z+11.3)<.01))).map(m=>bounds(m));
assert(walls.length>=2);
const finished=main.filter(m=>m.userData.block&&abs(m.position.x-49.921)<.0001&&m.scale.y>2.6).map(m=>bounds(m));
assert.equal(finished.length,1);
for(const a of cabinets){
 const separation=min(...cabinets.filter(b=>b!==a).map(b=>clear(a,b)));
 const structure=min(...walls.map(b=>clear(a,b)));
 const mountingGap=min(structure,...finished.map(b=>clear(a,b)));
 report.hydrants.push({box:a,separation,structure,mountingGap});
 assert(separation>=-eps&&abs(mountingGap)<=eps,JSON.stringify(report.hydrants.at(-1)));
}
for(const f of [4,5]){
 const C=kit11('roof'),label=C.label;
 let board;
 C.label=(k,...arg)=>{
  const mesh=label(k,...arg);
  if(k==='cafe12-guide'+f)board=bounds(mesh);
  return mesh;
 };
 cafe12(C,{floor:f});
 terraceService12(C,{floor:f});
 assert(board);
 const floor=PLAN.terrace[f-4],stairs=C.service.escalators;
 const platforms=stairs.flatMap(s=>{
  const [x,y,h]=s.from[2]===floor?s.from:s.to;
  const w=s.span/2;
  return [[x,y-w,h,x,y+w,h]];
 });
 const landing=min(...platforms.map(q=>horizontal(board,q)));
 assert(landing>=2,JSON.stringify({board,landing}));
 const entry={board,landing};
 if(f===5){
  // Pick the actual vertices of the tall rear panel and sloped outer
  // strings. Measure the clear aisle, independent of camera occlusion.
  const shelf=C.groups.roof.children.find(o=>o.name==='테라스 카페 5F').geometry.attributes.position;
  const rear=[],rail=[];
  for(let j=0;j<shelf.count;j++){
   const x=shelf.getX(j),y=-shelf.getZ(j),z=shelf.getY(j)-floor;
   if(x>27.98&&x<40.81&&y>56.6&&y<57&&z>3.31&&z<3.47)rear.push(y);
  }
  for(const group of [C.groups.roof,C.groups.roofLid])for(const m of group.children){
   if(m.name!=='Cinema service | inlays')continue;
   const pos=m.geometry.attributes.position;
   for(let j=0;j<pos.count;j++){
    const x=pos.getX(j),y=-pos.getZ(j),h=pos.getY(j);
    if(x>28.31&&x<40.48&&y>58.35&&y<58.9&&h>floor-.55)rail.push(y);
   }
  }
  assert(rear.length&&rail.length);
  Object.assign(entry,{shelfBack:max(...rear),escalatorEdge:min(...rail),aisle:min(...rail)-max(...rear)});
  assert(entry.aisle>=1.8-eps,JSON.stringify(entry));
 }
 report.cafes[f]=entry;
}
const D=kit11('roof');
D.yardScreen=o=>D.screens.push(o);
const yard=yard12(D,{exterior:false,plan:PLAN}),S=yard.structure,g=S.geometry,V=g.attributes.position;
const {bedRanges,seatRanges}=S.userData.roof13;
const beds=bedRanges.map(a=>bounds(S,...a)),seats=seatRanges.map(a=>bounds(S,...a));
assert.equal(beds.length,2);assert.equal(seats.length,15);
const profile=window.JYP_DATA.inner.filter(q=>q[1]<11).sort((a,b)=>a[0]-b[0]);
function inner(x){
 let j=profile.findIndex(p=>p[0]>=x);
 if(j<=0)return 24-Math.sqrt(400-(x-40)**2);
 const [u,v]=profile[j-1],[U,Z]=profile[j];
 return v+(Z-v)*(x-u)/(U-u);
}
let gap=Infinity,checked=0;
for(const [start,end] of bedRanges){
 for(let i=start;i<end;i++){
  const x=V.getX(i),y=-V.getZ(i);
  gap=min(gap,y-inner(x)-.19);
  checked++;
 }
}
// Convex outer bounds of the planting beds versus the curved reveal.
// Check breakpoints as well as vertices, so a crossing halfway along a
// long edge isn't missed by the individual leaf vertex test.
for(const [start] of bedRanges){
 const i=start+4,x=V.getX(i),u=V.getX(i+1),y=-V.getZ(i),v=-V.getZ(i+1);
 for(const [a] of profile)if(a>=x&&a<=u)gap=min(gap,y+(a-x)*(v-y)/(u-x)-inner(a)-.19);
}
assert(gap>=-eps,String(gap));
const ext=D.fireSchedule12.filter(q=>q.type==='ABC'&&q.f==='N'&&q.z===17);
assert.equal(ext.length,2);
const pillars=ext.map(({x,y})=>[x-.125,y-.07,17,x+.125,y+.265,18.05]);
const wall=[54,9.8,17,58.4,12.8,20.5];
for(let a of [...seats.slice(0,7),...pillars])for(const b of [...beds,...seats.slice(0,7),...pillars,wall])
 if(a!==b)assert(clear(a,b)>=-eps,JSON.stringify([a,b]));
const deck=[];
for(const a of seats.slice(0,3)){
 const [x,y,z,r,t,h]=a;let floor=-Infinity;
 for(let j=0;j<g.index.count;j+=3){
  const p=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(V,g.index.getX(j+k)));
  if(p.some(v=>abs(v.y-p[0].y)>.001||v.y>z+.005))continue;
  const ray=new T.Ray(new T.Vector3((x+r)/2,z+.006,-(y+t)/2),new T.Vector3(0,-1,0));
  const hit=ray.intersectTriangle(...p,false,new T.Vector3());
  if(hit)floor=max(floor,hit.y);
 }
 assert(abs(z-floor)<=eps&&abs(h-floor-.45)<=eps);
 deck.push({world:PLAN.world((x+r)/2,(y+t)/2,h),top:h-floor,footGap:z-floor});
}
const lawn=[];
for(const span of [14,64]){
 D.yardLight(1,1,span);
 const {start,count}=g.drawRange,attr=g.attributes.color,F=g.attributes.finishYard;
 let grassTriangles=0,redPanels=0,inside=0;
 for(let j=start;j<start+count;j+=3){
  const k=g.index.getX(j),l=g.index.getX(j+1),m=g.index.getX(j+2);
  const x=(V.getX(k)+V.getX(l)+V.getX(m))/3,y=-(V.getZ(k)+V.getZ(l)+V.getZ(m))/3;
  const [west,east,south,north]=yard.plan.lawn;
  if(x<west||x>east||y<south||y>north)continue;
  const z=17+.3*Math.ceil((y-15)/5);
  if(max(...[k,l,m].map(a=>abs(V.getY(a)-z)))>.045)continue;
  inside++;
  if(F.getW(k)===4)grassTriangles++;
  const area=abs((V.getX(l)-V.getX(k))*(V.getZ(m)-V.getZ(k))-(V.getX(m)-V.getX(k))*(V.getZ(l)-V.getZ(k)))/2;
  if(area>.035&&(F.getW(k)===5||attr.getX(k)>2*attr.getY(k)&&attr.getZ(k)>.46*attr.getY(k)&&F.getW(k)>=0))redPanels++;
 }
 assert.equal(grassTriangles,16);
 assert.equal(redPanels,0);
 lawn.push({span,inside,grassTriangles,redPanels});
}
report.roof={bedVertices:checked,gap,deck,beds,pillars,lawn,treeCount:D.yardMetrics.trees,beanbags:D.yardMetrics.beanbags};
assert.equal(D.yardMetrics.mats,0);assert.equal(D.yardMetrics.trees,13);assert.equal(D.yardMetrics.beanbags,100);
const result=JSON.stringify(report,(_,x)=>typeof x==='number'?+x.toFixed(5):x,2);
fs.writeFileSync(path.join(__dirname,'garden14.json'),result+'\n');
console.log(result);
