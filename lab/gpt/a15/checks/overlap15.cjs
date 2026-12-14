// Offline geometry QA. node checks/overlap15.cjs [--reference] [--retail]
// Work in world X, -Z; all distances in metres.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const ref=process.argv.includes('--reference'),root=path.resolve(__dirname,ref?'../../a13':'..')+'/';
const read=p=>fs.readFileSync(root+p,'utf8'),T=global.T=require(root+'B5/src/three.js');
global.window=global;global.V=T.Vector3;global.innerWidth=1680;global.innerHeight=960;
require(root+'src/source/jyp_data.js');global.FACADE_JSON=JSON.parse(read('src/source/외부_facade.json'));
const fake=new Proxy({measureText:x=>({width:x.length*36}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
global.document={createElement:()=>({getContext:()=>fake})};
const {min,max,hypot,round,abs,sin,cos,sqrt}=Math,eps=.0200005;
const round4=x=>round(x*1e4)/1e4;
function rect(x,y,a,w,d,b,t,disk=false){
 let c=cos(a),s=sin(a),r=w/2,z=d/2;
 return {x,y,a,w,d,b,t,c,s,r,z,disk,u:disk?r:abs(c)*r+abs(s)*z,v:disk?r:abs(s)*r+abs(c)*z}
}
function boxset(bb,k){return{category:k,parts:bb}}
function sat(a,b){
 const x=b.x-a.x,y=b.y-a.y,vertical=min(a.t,b.t)-max(a.b,b.b);
 if(vertical<=eps||abs(x)>=a.u+b.u-eps||abs(y)>=a.v+b.v-eps)return 0;
 if(b.ribs)return panelTest(a,b);
 if(a.axes||b.axes)return spatial(a,b);
 if(a.disk&&b.disk)return min(vertical,a.r+b.r-hypot(x,y));
 if(a.disk||b.disk){
  const [q,p]=a.disk?[a,b]:[b,a];
  const l=abs(x*p.c+y*p.s)-p.r,j=abs(y*p.c-x*p.s)-p.z;
  return min(vertical,q.r-(l>0&&j>0?hypot(l,j):max(l,j)));
 }
 const c=abs(a.c*b.c+a.s*b.s),s=abs(a.s*b.c-b.s*a.c);
 return min(vertical,a.r+b.r*c+b.z*s-abs(a.c*x+a.s*y),a.z+b.r*s+b.z*c-abs(a.s*x-a.c*y),b.r+a.r*c+a.z*s-abs(b.c*x+b.s*y),b.z+a.r*s+a.z*c-abs(b.s*x-b.c*y))
}
function inside(x,y,loop){
 let yes=false,d=Infinity;
 for(let i=0,j=loop.length-1;i<loop.length;j=i++){
  let [a,b]=loop[i],[c,e]=loop[j];
  if((b>y)!=(e>y)&&x<(c-a)*(y-b)/(e-b)+a)yes=!yes;
  const dx=c-a,dy=e-b,t=max(0,min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
  const r=x-a-dx*t,z=y-b-dy*t;
  d=min(d,r*r+z*z);
 }
 return yes?sqrt(d):-sqrt(d)
}
function footprint(a,cb){
 if(a.disk){for(let i=0;i<16;i++)cb(a.x+a.r*cos(i*Math.PI/8),a.y+a.r*sin(i*Math.PI/8));return}
 for(let t of [-1,1])for(let j of [-1,1])cb(a.x+a.r*t*a.c-a.z*j*a.s,a.y+a.r*t*a.s+a.z*j*a.c);
 for(let axis of [0,1]){
  const n=Math.ceil((axis?a.w:a.d)/.25);
  for(let i=1;i<n;i++){const j=-1+2*i/n;for(let t of [-1,1]){const x=a.r*(axis?j:t),y=a.z*(axis?t:j);cb(a.x+x*a.c-y*a.s,a.y+x*a.s+y*a.c)}}
 }
 cb(a.x,a.y)
}
function mark(a){return [a.x,-a.y,a.a,a.w,a.d,a.b,a.t].map(round4)}
function check(level,groups,structures,contains,domain){
 const issues=[],obj=groups.filter(g=>g.parts.length);
 const counts={objects:0,structure:0,float:0,buried:0,outside:0},stats={},walls={};
 let pairs=0,tests=0,probes=0,grounded=0;
 for(let q of structures)walls[q.category]=(walls[q.category]||0)+q.parts.length;
 function record(k,q,a,h,o,b){
  counts[k]++;issues.push({k,what:q.category,box:mark(a),depth:round4(h),...(o?{against:o.category,other:mark(b)}:{})})
 }
 function test(q,o,k){
  let h=eps,s=null,t=null;
  for(let a of q.parts)for(let b of o.parts){
   if(abs(a.x-b.x)>=a.u+b.u-eps||abs(a.y-b.y)>=a.v+b.v-eps)continue;
   tests++;let v=sat(a,b);
   if(v>h){h=v;s=a;t=b}
  }
  pairs++;
  if(s)record(k,q,s,h,o,t)
 }
 for(const [i,q] of obj.entries()){
  stats[q.category]=(stats[q.category]||0)+1;
  const foot=q.parts.reduce((a,b)=>a.b<b.b?a:b);
  if(!q.mounted){grounded++;const h=foot.b-(q.support||0);if(abs(h)>eps)record(h>0?'float':'buried',q,foot,abs(h))}
  let outside=eps,p;
  for(let a of q.parts)footprint(a,(x,y)=>{probes++;let v=-contains(x,y);if(v>outside){outside=v;p=a}});
  if(p)record('outside',q,p,outside);
  for(let j=0;j<i;j++)if(!q.skip?.(obj[j]))test(q,obj[j],'objects');
  for(const o of structures)test(q,o,'structure')
 }
 console.log(level,obj.length,JSON.stringify(counts),issues.length);
 return {level,domain,objects:obj.length,parts:obj.reduce((n,q)=>n+q.parts.length,0),stats,grounded,walls,pairs,tests,probes,counts,issues}
}
// Preserve the actual layout functions, recording one identity per placement.
// Entry wrappers are inserted in memory only. The original sources are untouched.
function wrap(src,names,role='object'){
 for(const n of names.split(' ')){
  if(!src.includes('function '+n+'('))continue;
  src=src.replace('function '+n+'(','function '+n+'(...args){return C.scope14("'+role+'","'+n+'",()=>audit_'+n+'(...args))} function audit_'+n+'(')
 }
 return src
}
function replace1(s,p,q){if(!s.includes(p))throw Error('Source mismatch '+p);return s.replace(p,q)}
function source(){
 let r=read('cinema/section12.js');
 r=wrap(r,'fitting planter wallDisplay');
 r=wrap(r,'wall pane wall13 outer13 skyPane13 door13 car13','structure');
 r=replace1(r,'const geometry=new T.ShapeGeometry(plates)','C.plates14=[].concat(plates); const geometry=new T.ShapeGeometry(plates)');
 r=replace1(r,'const entries=F.SHOP_DOOR','C.default14="structure";const entries=F.SHOP_DOOR');
 r=replace1(r,'const posts=[[','C.default14="column";const posts=[[');
 r=replace1(r,'const nearShow=','C.default14=null;const nearShow=');
 // Paired worktop assemblies; wall-hung merchandise has no floor anchor.
 r=r.replace('const x=s===1?8.14:71.86','C.bundle14("rearCabinet");const x=s===1?8.14:71.86')
 .replace('box(15.53,.94,','C.bundle14("changingTable");box(15.53,.94,')
 .replace('const details=[]','C.bundle14(null);const details=[]')
 .replace('const cx=(x+u)/2\n    box(cx,v-1.675','C.bundle14("podium");const cx=(x+u)/2\n    box(cx,v-1.675')
 .replace('const X=cx+j*.607','C.bundle14("seat");const X=cx+j*.607')
 .replace('details.push([name,150]);','C.bundle14(null);details.push([name,150]);');
 const decor=wrap(read('cinema/decor13.js'),'chair sofa bench table plant lock queue cabinet book stage kitchen');
 const wc=wrap(read('cinema/wc13.js'),'vanity');
 const fit=fs.existsSync(root+'src/facade_fit.js')?read('src/facade_fit.js'):'';
 const kit=read('cinema/kit.js').replace('groups[layerName].add(mesh);','C.trace14(mesh);groups[layerName].add(mesh);');
 return new Function(fit+'\n'+kit+'\n'+['plan','finish12','batch'].map(k=>read('cinema/'+k+'.js')).join('\n')+'\n'+[r,wc,decor].join('\n')+'\nreturn [kit11,section12,sectionFloors12]')()
}
function ribbon(u,v,h){
 const points=[...u,...v].map(([x,H,z])=>[x+260,-z-18,H-h]);
 const [mx,my,mz]=[0,1,2].map(i=>min(...points.map(p=>p[i])));
 const [Mx,My,Mz]=[0,1,2].map(i=>max(...points.map(p=>p[i])));
 return {...rect((mx+Mx)/2,(my+My)/2,0,Mx-mx,My-my,mz,Mz),ribs:[u,v].map(r=>r.map(([x,H,z])=>[x+260,-z-18,H-h]))}
}
function panelTest(a,b){
 // Clip the 4 ruling segments to the object's actual vertical interval,
 // then test every possible edge normal of their projected convex hull.
 const P=[];
 for(let rib of b.ribs)for(let side of [0,1])
 for(let z of [max(a.b,b.b),min(a.t,b.t)]){
  const [x,y,w]=rib[side],[u,v,h]=rib[3-side],t=(z-w)/(h-w);
  P.push([x+t*(u-x)-a.x,y+t*(v-y)-a.y])
 }
 let sep=min(a.t,b.t)-max(a.b,b.b);
 function test(c,s){
  let L=Infinity,U=-Infinity;
  for(let [x,y]of P){let t=c*x+s*y;L=min(L,t);U=max(U,t)}
  const r=a.disk?a.r:a.r*abs(a.c*c+a.s*s)+a.z*abs(a.c*s-a.s*c);
  sep=min(sep,r-L,r+U)
 }
 test(a.c,a.s);test(a.s,-a.c);
 for(let [x,y]of P){
  if(a.disk&&hypot(x,y)>1e-8)test(x/hypot(x,y),y/hypot(x,y));
  for(let [u,v] of P){const n=hypot(x-u,y-v);if(n>1e-8)test((y-v)/n,(u-x)/n)}
 }
 return sep
}
function actual(m,h){
 const g=m.geometry;
 if(!g||g.type==='PlaneGeometry'||g.type==='ShapeGeometry')return;
 if(!g.boundingBox)g.computeBoundingBox();
 let b=g.boundingBox;if(!b||b.isEmpty())return;
 const s=b.getSize(new V()).multiply(m.scale),p=b.getCenter(new V()).applyMatrix4(m.matrixWorld);
 if(min(s.x,s.z,s.y)<1e-7)return;
 if(g.type==='CylinderGeometry'&&abs(m.rotation.x)+abs(m.rotation.z)<.001)return rect(p.x,-p.z,0,s.x,s.x,p.y-h-s.y/2,p.y-h+s.y/2,true);
 if(abs(m.rotation.x)+abs(m.rotation.z)>.001){
  b=b.clone().applyMatrix4(m.matrixWorld);let c=b.getCenter(new V()),d=b.getSize(new V());
  return Object.assign(rect(c.x,-c.z,0,d.x,d.z,b.min.y-h,b.max.y-h),{axes:[new V(1,0,0),new V(0,1,0),new V(0,0,1)].map(v=>v.applyQuaternion(m.quaternion)),radii:[s.x/2,s.y/2,s.z/2]})
 }
 return rect(p.x,-p.z,m.rotation.y,s.x,s.z,p.y-h-s.y/2,p.y-h+s.y/2)
}
function above(){
 const [create,section,floors]=source(),results=[];
 for(let f=1;f<=17;f++){
  const level=f+'F',C=create(level),h=floors[f-1].h;
  let q=null,obs=[],mobs=[];
  C.scope14=(role,name,fn)=>{
   if(name==="cabinet"&&q?.category==="kitchen")return fn();
   const old=q;q={role,category:name,parts:[],mounted:['wallDisplay','vanity'].includes(name)};
   if(role==='object')obs.push(q);
   try{return fn()}finally{q=old}
  };
  C.bundle14=category=>{if(category){q={role:'object',category,parts:[]};obs.push(q)}else q=null};
  C.trace14=m=>{if(q)mobs.push([m,q]);else if(C.default14)mobs.push([m,{role:'structure',category:C.default14}])};
  section(C,level);C.scene.updateMatrixWorld(true);
  let walls=[];
  for(let [m,group]of mobs){
   if(m.userData.ribs14){
    const ribs=m.userData.ribs14;
    for(let j=1;j<ribs.length;j++)walls.push(boxset([ribbon(ribs[j-1],ribs[j],h)],'ribbon'));
    continue;
   }
   let a=actual(m,h);
   if(!a||a.t<-.02||a.b>3.5)continue;
   if(group.role==='structure'){
    if(a.t>0&&m.parent?.name==='slice'&&a.t-a.b>.02&&min(a.w,a.d)>.015)walls.push(boxset([a],group.category));
   }else{
    if(m.geometry.type==='BufferGeometry'&&!m.userData.farGeo)continue;
    if(group.category==='plant'&&m.geometry.type!=='CylinderGeometry')continue;
    if(group.category==='stage'&&a.b>3)continue;
    group.parts.push(a)
   }
  }
  const list=C.plates14.map(p=>[p,...p.holes].map(q=>q.getPoints().map(v=>[v.x+260,v.y-18])));
  function contains(x,y){
   let d=-Infinity;
   for(const [outer,...holes] of list){
    let q=inside(x,y,outer);if(q<d)continue;
    for(const hole of holes)q=min(q,-inside(x,y,hole));
    d=max(d,q)
   }
   return d
  }
  const result=check(level,obs,walls,contains,'retail');results.push(result);
 }
 return results
}

function spatial(a,b){
 const up=new V(0,1,0),axis=q=>q.axes||[new V(q.c,0,-q.s),up,new V(q.s,0,q.c)],u=axis(a),v=axis(b),d=new V(a.x-b.x,(a.b+a.t-b.b-b.t)/2,b.y-a.y);
 function ext(q,r,o){
  const radii=q.radii||[q.r,(q.t-q.b)/2,q.z];
  return r.reduce((s,x,j)=>s+radii[j]*abs(o.dot(x)),0)
 }
 const dirs=[...u,...v,...u.flatMap(i=>v.map(j=>i.clone().cross(j)))];
 let h=Infinity;
 for(let a0 of dirs){if(a0.lengthSq()<1e-8)continue;const n=a0.normalize();h=min(h,ext(a,u,n)+ext(b,v,n)-abs(n.dot(d)));if(h<=eps)break}
 return h
}
function wallsFor(level){
 const base=level==='B1'?'B1/':level==='B5'?'B5/src/spec/':'levels/';
 const spec=JSON.parse(read(base+level+'_walls_doors.json'));
 const walls=spec.walls.map(({cx,cz,dx,dz,length_m:l,thick_m:w,height_m:t})=>boxset([rect(cx,-cz,Math.atan2(-dz,dx),l,w,0,t)],'wall'));
 for(let d of spec.doors){
  const [ux,uz]=d.dir;
  for(let t of [-1,1])walls.push(boxset([rect(d.x+t*(d.width_m/2+.04)*ux,-d.z-t*(d.width_m/2+.04)*uz,Math.atan2(-uz,ux),.08,.3,0,2.35)],'frame'))
 }
 return walls
}
function plateTest(plate){
 const edges=plate.map(p=>p.map(loop=>loop.map(([x,z])=>[x,-z])));
 return (x,y)=>max(...edges.map(([p,...holes])=>min(inside(x,y,p),...holes.map(h=>-inside(x,y,h)))))
}
function parkingFixtureSurvey(){
 const sandbox={window:{},console,performance};sandbox.global=sandbox.window;
 const output=[];
 let q=null;
 const invoke=(name,fn)=>{
  if(q)return fn();
  q=boxset([],name);
  try{return fn()}finally{if(q.parts.length)output.push(q);q=null}
 };
 sandbox.scope14=invoke;
 sandbox.qaC14=(x,z,r,b,h)=>{if(q)q.parts.push(rect(x,-z,0,2*r,2*r,b,b+h,true))};
 sandbox.qaB14=(x,z,dx,dz,L,W,b,h)=>{if(q)q.parts.push(rect(x,-z,Math.atan2(-dz,dx),L,W,b,b+h))};
 const exec=(file,src)=>Function(...Object.keys(sandbox),src)(...Object.values(sandbox));
 const patches=ref?{build:[],park:[]}:JSON.parse(read('B5/src/fit14.json'));
 const adjusted=k=>patches[k].reduce((src,[p,q])=>replace1(src,p,q),read('B5/src/game/dept_'+k+'.js'));
 const pk=adjusted('park'),bb=adjusted('build');
 let park=wrap(pk,'bench cartBay payStation regKiosk standBoard pot chair1 bigPot infoDesk atm adPillar popup strollerBay sofaSet').replaceAll('C.scope14("object",','scope14(');
 let build=replace1(bb,'function obox(x,z,dx,dz,L,Wd,y0,h,cs,o){','function obox(x,z,dx,dz,L,Wd,y0,h,cs,o){qaB14(x,z,dx,dz,L,Wd,y0,h);');
 build=replace1(build,'function cyl(x,z,r,y0,h,cs,o){','function cyl(x,z,r,y0,h,cs,o){qaC14(x,z,r,y0,h);');
 const start=build.indexOf('function valetLounge('),end=build.indexOf('function valetZone(');
 let lounge=build.slice(start,end);
 for(const name of 'sofa arm table side lamp planter'.split(' ')){
  lounge=replace1(lounge,'const '+name+'=','const '+name+'=(...args)=>scope14("lounge-'+name+'",()=>qa_'+name+'(...args)),qa_'+name+'=')
 }
 build=build.slice(0,start)+lounge+build.slice(end);
 exec('dept_park.js',park);exec('dept_build.js',build);
 return plan=>{
  output.length=0;
  if(plan.n==='B2')exec('dept_food.js',read('levels/dept_food.js'));
  sandbox.window.DEPT_BUILD.build(T,plan,{walls:plan.n!=='B2',navOnly:true,cameraWalls:true});
  return output.slice()
 }
}
function parking(){
 const levels=[],fixtures=parkingFixtureSurvey();
 for(let n=5;n>=2;n--){
  const level='B'+n;
  require(root+'levels/'+level+'.js');
  const plan=DEPT_FLOORS[level],P=plan.park;
  const m=JSON.parse(read((n===5?'B5/src/spec/':'levels/')+level+'_floor_marks.json'));
  const walls=wallsFor(level);
  for(const p of P.cols){
   const X=p.map(t=>t[0]),Y=p.map(t=>-t[1]);
   walls.push(boxset([rect((max(...X)+min(...X))/2,(max(...Y)+min(...Y))/2,0,max(...X)-min(...X),max(...Y)-min(...Y),0,3)],'column'))
  }
  const engine=read('B5/src/engine.js'),floor=read('B5/src/floor.js'),routes=read('B5/src/routes.js');
  const prof=Function("return "+engine.match(/const rubberProfile=(.+)/)[1])();
  const Y=Number(engine.match(/place\(tireMesh,s\*\.885,([\d.]+)/)[1]),ground=Y-max(...prof.map(q=>q[0]));
  const cars=[];
  const fsrc=floor.slice(floor.indexOf('function addCars()'),floor.indexOf('walks=[['));
  const script=routes.match(/const manoeuvres=.+/)[0]+'\nconst parked=[];\n'+fsrc+'\naddCars()';
  const elite=[];
  let adapter=null;
  if(n===2&&!ref){
   const source=read('B5/src/valet14.js').split('const valetFleet14=')[0];
   const {fleet,make}=Function(source+';return makeValet14')()(T);
   adapter={spaces:new Map(fleet.map(v=>[v.bay,v])),park(v,x,z,yaw){
    const box=new T.Box3();
    for(const g of [...make(v,true),...make(v,1),...make(v,false)]){
     g.computeBoundingBox();box.union(g.boundingBox)
    }
    elite.push({bay:v.bay,x,z,yaw,footprint:[box.min.x,box.max.x,box.min.z,box.max.z],height:box.max.y,bottom:box.min.y})
   }}
  }
  const models=new Function('T','pi','sin','cos',engine.slice(engine.indexOf('function carShell('),engine.indexOf('const carShells='))+'\nreturn [0,1,2].map(i=>carShell(i,32))')(T,Math.PI,sin,cos);
  const geometry=models.map(g=>{g.computeBoundingBox();return g.boundingBox});
  function regular(x,z,a,i){
   const g=geometry[i%3],width=max(g.max.x,.885+max(...prof.map(q=>abs(q[1]))))*2,t=g.max.y*[1.145,.927,1][i%3];
   cars.push(boxset([rect(x,-z,a,width,g.max.z-g.min.z,ground,t)],'car'))
  }
  new Function('LEVEL','MARKS','car','window','valetFleet14',script)(level,m,regular,global,adapter);
  if(!ref&&n===2&&elite.length!==8)throw Error('Valet count '+elite.length);
  for(let r of elite){
   const [x0,x1,z0,z1]=r.footprint,a=r.yaw,x=(x0+x1)/2,z=(z0+z1)/2;
   cars.push(boxset([rect(r.x+x*cos(a)+z*sin(a),-r.z+x*sin(a)-z*cos(a),a,x1-x0,z1-z0,r.bottom,r.height)],r.bay))
  }
  const result=check(level,[...cars,...fixtures(plan)],walls,plateTest(P.floor||plan.plate),'parking');result.bays=m.stalls.length;result.valet14=elite.length;
  levels.push(result)
 }
 return levels
}
function food(){
 delete global.document;
 require(root+'B1/B1.js');
 global.DEPT_PARK=require(root+'B1/dept_park.js');
 const file=root+'B1/dept_food.js',mod=new (require('module'))(file);
 const benches=[],poles=[];
 mod.filename=file;
 let foodSrc=read('B1/dept_food.js');
 foodSrc=replace1(foodSrc,'function benchLegs(H,x,z,dx,dz,L,D,h,col,o){','function benchLegs(H,x,z,dx,dz,L,D,h,col,o){if(H.o!==undefined)global.__qaBench14(x,z,dx,dz,L,D,h);');
 foodSrc=replace1(foodSrc,'const post=(x,z,sign)=>{H.cyl(x,z,.17,0,.03','const post=(x,z,sign)=>{global.__qaPole14(x,z);H.cyl(x,z,.17,0,.03');
 foodSrc=replace1(foodSrc,'WB.push([cx,cz,dx,dz])','global.__qaBench14(cx,cz,dx,dz,2.4,.43,.8);WB.push([cx,cz,dx,dz])');
 global.__qaBench14=(x,z,dx,dz,L,D,h)=>benches.push(rect(x,-z,Math.atan2(-dz,dx),L,D,0,h+.05));
 global.__qaPole14=(x,z)=>poles.push(rect(x,-z,0,.34,.34,0,.99,true));
 mod._compile(foodSrc,file);global.DEPT_FOOD=mod.exports;
 for(const f of ['b1back','b1fire','b1wc','b1staff','b1store','light','mat'])require(root+'B1/dept_'+f+'.js');
 const builder=require(root+'B1/dept_build.js');
 global.DEPT_FOOD.brandLights12=JSON.parse(read('B1/placements.json'));
 const {group}=builder.build(T,DEPT_FLOORS.B1,{walls:false});
 const {F}=DEPT_FOOD._foot(),walls=wallsFor('B1');
 let grouped=0;
 const obs=F.map(q=>{
  const o=boxset([rect(q.c[0],-q.c[1],Math.atan2(-q.u[1],q.u[0]),q.hl*2,q.hw*2,0,1)],q.n);o.src=q;
  if(q.n==='줄띠'){o.parts=[rect(q.c[0],-q.c[1],Math.atan2(-q.u[1],q.u[0]),q.hl*2-.08,.012,.86,.91)];o.mounted=true}
  if(q.n==='hang'){o.mounted=true;o.parts[0].b=2.45;o.parts[0].t=2.9}
  return o
 });
 // A bench is drawn once but registered as a succession of 600 mm seat slots.
 for(const b of benches){
  const slots=obs.filter(o=>o.category==='의자'&&o.src.hl===.2&&o.src.hw===.17&&o.parts.length&&sat(b,o.parts[0])>.12);
  if(!slots.length)continue;
  for(const s of slots){s.parts=[];grouped++}
  obs.push(boxset([b],'bench'))
 }
 for(const b of poles)obs.push(boxset([b],'queue-post'));
 for(const q of obs)if(q.parts.length)q.skip=o=>{
  const names=[q.category,o.category].sort().join('/'),a=q.parts[0],b=o.parts[0];
  if(names==='cafe/case'&&hypot(a.x-b.x,a.y-b.y)<.05)return true;
  if(names==='wineBar/높은의자'||names==='bistro/의자'){
   const [host,chair]=/의자/.test(q.category)?[b,a]:[a,b];
   return abs((chair.x-host.x)*host.c+(chair.y-host.y)*host.s)<host.r+.05 && abs((chair.y-host.y)*host.c-(chair.x-host.x)*host.s)<host.z+.6;
  }
  if(names==='queue-post/줄띠'){
   const [pole,belt]=q.category==='queue-post'?[a,b]:[b,a];
   return [-1,1].some(d=>hypot(belt.x+(belt.r+.04)*belt.c*d-pole.x,belt.y+(belt.r+.04)*belt.s*d-pole.y)<.003);
  }
  return false
 };
 // Non-horizontal parts touching the object footprint, excluding the floor and flat decals.
 const buckets=new Map();
 for(let o of obs){
  if(!o.parts.length||o.mounted)continue;
  let [p]=o.parts;
  for(let x=Math.floor(p.x-p.u-.021);x<=p.x+p.u+.021;x++)for(let y=Math.floor(p.y-p.v-.021);y<=p.y+p.v+.021;y++){
   const k=x*1000+y;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o)
  }
  o.parts[0].b=Infinity
 }
 for(const m of group.children){
  const pos=m.geometry.attributes.position;
  for(let i=0;i<pos.count;i+=3){
   const y0=pos.getY(i),y1=pos.getY(i+1),y2=pos.getY(i+2);
   if(max(y0,y1,y2)-min(y0,y1,y2)<.004||max(y0,y1,y2)<=0)continue;
   for(let j=i;j<i+3;j++){
    const x=pos.getX(j),y=-pos.getZ(j),h=pos.getY(j);
    for(let q of buckets.get(Math.floor(x)*1000+Math.floor(y))||[]){
     const [p]=q.parts,dx=x-p.x,dy=y-p.y;
     if(abs(dx*p.c+dy*p.s)<=p.r+eps&&abs(dx*p.s-dy*p.c)<=p.z+eps)p.b=min(p.b,h)
    }
   }
  }
 }
 const missing=[];
 for(const q of obs){
  if(!q.parts.length||q.mounted)continue;
  const [p]=q.parts;
  if(!isFinite(p.b)){missing.push([q.category,mark(p)]);q.mounted=true;p.b=0}
 }
 for(let x of [295.8,304.2])walls.push(boxset([rect(x,-15.3,0,2.2,2.2,0,5,true)],'lift'));
 let report=check('B1',obs,walls,plateTest(DEPT_FLOORS.B1.plate),'food');
 report.missing=missing;report.seatSlots=grouped;report.registered=F.length;
 return report
}
const levels=[];
if(!process.argv.includes('--basements'))levels.push(...above());
if(!process.argv.includes('--retail'))levels.unshift(...parking(),food());
const partial=process.argv.includes('--basements')?'parking.':process.argv.includes('--retail')?'retail.':'';
const output=path.join(__dirname,'overlap15.'+partial+(ref?'a13':'a15')+'.json');
fs.writeFileSync(output,JSON.stringify(levels,null,2));

const expected={'B5':201,'B4':199,'B3':256,'B2':163,'B1':760,'1F':46,'2F':72,'3F':74,'4F':74,'5F':74,'6F':76,'7F':76,'8F':46,'9F':33,'10F':24,'11F':10,'12F':10,'13F':352,'14F':168,'15F':149,'16F':170,'17F':79};
if(!partial)assert.equal(new Set(levels.map(q=>q.level)).size,22);
for(const q of levels){
 assert(q.objects>=expected[q.level],q.level+' coverage dropped: '+q.objects);
 assert(q.probes>0&&q.grounded>0&&q.pairs>0&&Object.keys(q.walls).length>0,q.level+' missing geometry');
 if(q.level==='B1')assert.equal(q.missing.length,0,'B1 floor probe not found');
 if(!ref&&q.issues.length)process.exitCode=1
}
const total=(arr,k)=>arr.reduce((s,q)=>s+q[k],0),counts=q=>Object.values(q.counts).join(' | ');
if(!ref&&!partial){
 const old=JSON.parse(fs.readFileSync(__dirname+'/overlap15.a13.json','utf8'));
 const rows=levels.map(q=>[q.level,q.objects,q.parts,q.grounded,old.find(r=>r.level===q.level).issues.length,counts(q)]);
 const sum=[...['objects','parts','grounded'].map(k=>total(levels,k)),old.reduce((s,q)=>s+q.issues.length,0),...Object.keys(levels[0].counts).map(k=>total(levels.map(q=>q.counts),k))];
 const report=read('checks/overlap15.template.md').replace('<!--ROWS-->',[...rows,['합계',...sum]].map(r=>'| '+r.join(' | ')+' |').join('\n')).replace('@pairs@',total(levels,'pairs').toLocaleString('en-US')).replace('@probes@',total(levels,'probes').toLocaleString('en-US'));
 fs.writeFileSync(__dirname+'/overlap15.md',report)
}

