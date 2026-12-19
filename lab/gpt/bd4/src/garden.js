/* Reusable small objects. The bark and foliage for each species share an instance buffer. */
let inst=[],vessels=[],blooms=[]
function stamp(p,r,c,h=1.99*r){
 vessels.push([p,r,r,h,c,g.name===6])
 shadeDisk(p,2.68*r,2.08*r)
}
function plant(p,r=.181){
 blooms.push([p,r,r,1.57*r,pick([0x934833,0x9f5d42,0x86472e,0xb46943]),g.name===6])
 shadeDisk(p,2.55*r,2.03*r)
}
function shadeDisk(p,w,d){
 let f=frame(p),z=.006+rand()*.002;
 g.emit([f(-w/2,d/2,z),f(w/2,d/2,z),f(w/2,-d/2,z),f(-w/2,-d/2,z)],0x54483e,33,[[0,0],[1,0],[1,1],[0,1]])
}
function leaves(f,r,z,c,n=8){
 for(let i=0;i<n;i++){
  let t=i*TAU/n,H=z+rand()*.47*r,a=frame(f(),t),u=r*(.6+.46*rand());
  g.emit([a(0,0,z),a(.46*u,r*.292,H+r*.28),a(u,0,H+.74*r),a(.58*u,-r*.286,H+.54*r)],tint(c,.22))
 }
}
function crock(flower){
 let p=frame([0,0,0]),steps=12;
 function layer(lo,hi,b,t,c,mat=34){
  let k=g.N;pipe(p(0,0,lo),p(0,0,hi),b,c,steps,t,false)
  for(let i=k;i<g.N;i++)g.vertices[i*12+11]=mat
 }
 if(flower){
  layer(.01,.89,.62,.944,0xe2dad1);layer(.89,1,.998,.985,0xffffff)
  p.rod(0,0,.96,1.02,.87,0x5f4027)
  for(let j=0;j<3;j++){
   let a=frame([cos(j*2)*.43,sin(j*2)*.55,1.0],j)
   leaves(a,1.12,0,[0x5f753b,0x768f3f,0x52613a][j],9)
   a.rod(0,0,.03,.802+j*.08,.033,0x557035)
   leaves(a,.39,.807+j*.081,[0xcc582d,0xe69634,0xeee2aa][j],6)
  }
 }else{
  layer(0,.23,.623,.878,0xb5a59a);layer(.23,.56,.878,1,0xf1e9da);layer(.56,.761,1,.916,0xfffaf0)
  layer(.761,.912,.916,.685,0xd5cac0);layer(.913,.962,.743,.789,0xf4e8de)
  layer(.45,.47,.985,.987,0xd8b584);layer(.507,.525,1.006,1.005,0xe7c893)
  p.rod(0,0,.953,1,.843,0x40271b,12)
  pipe(p(0,0,1),p(0,0,1.061),.833,0x523227,12,.433)
  p.rod(0,0,1.061,1.117,.166,0x3f291e)
 }
}
function foliage(kind,low=false){
 seed=205431+kind*367+(low?38:0);const slim=kind===0||kind===5,root=0x573e2e,n=low?23:[79,60,77,58,71,68][kind],trunk=frame([0,0,0]);
 pipe(trunk(),trunk(.012,0,.79),.066,root,low?5:9,.02)
 if(!low)for(let j=0;j<4;j++){
  let f=frame(trunk(),PI*j*.5+.27);pipe(f(.132,0,.007),f(0,0,.093),.023,root,5,.045)
 }
 const palette=[[0xeabf35,0xf2bd34,0xe2a423,0xe9ba33],[0x848339,0x9f852f,0xb87728,0x8b8f36],[0xc46728,0xd8852c,0xc14b27,0xb67333],[0xbf5028,0x9d3b21,0xc1542a,0xca6c34],[0xdfac4e,0xae8f45,0xa8a042,0x968039],[0x465d36,0x55733c,0x71834d,0x63763b]]
 for(let j=0;j<n;j++){
  let u=(j+rand())/n,a=2.39996*j+.265*rand(),f=frame(trunk(),a)
  let wide=slim?(1-u*.89):sqrt(max(.007,1-(u-.199)**2/.65))
  let z=.438+.506*u+(rand()-.5)*.043,sz=(.174+.101*rand())*(low?2.46:1.0)*(1-.23*u),d=wide*(.273+.531*rand())
  if(j%6===0)d*=.24
  let center=f(d,0,z),t=sz*(slim?.414:.307)*(low?.77:1),c=lum(pick(palette[kind]),.762+.232*u+rand()*.118);
  if(!low&&j%3===0){
   let r=f(d*.536,0,z-.082)
   pipe(f(.01,0,.249+.394*u),r,.016,root,5,.012,false)
   pipe(r,center,.012,0x644522,4,.003,false)
   if(j%2)pipe(r,f(d*.88,.128,z+.012),.006,root,3,.002,false)
  }
  let q=frame(center,j*.71),bout=[],N=low?4:5
  for(let i=0;i<N;i++){
   let k=TAU*i/N,R=(low?.84:.407)*(.844+.24*rand())*sz;
   bout.push(q(R*cos(k),R*sin(k),t*(rand()-.55)*.69))
  }
  let top=q(sz*.105,.02,t*(low?.766:.37)),bottom=q(0,.006,-t*(low?.678:.324))
  for(let i=0;i<N;i++){
   let p=bout[i],r=bout[(i+1)%N]
   g.emit([p,top,r],tint(c,.071),32,null,[.916,1.113,.91])
   g.emit([bottom,p,r],lum(c,.973),32,null,[.783,1,.963])
  }
  if(low)continue
  for(let i=0;i<7;i++){
   let ang=i*TAU/7+j*1.666,hei=t*(i===0?.594:(rand()-.56)*.90)
   let F=frame(q(cos(ang)*sz*(i===6?.21:.55),sin(ang)*sz*(i===6?.21:.55),hei),ang+1.194+rand()*.71)
   let m=sz*(.844+.41*rand()),b=m*(.35+rand()*.599),h=t*(.48+rand()*.62)
   g.emit([F(-m,b,-h),F(m,b,-h),F(m,-b,h),F(-m,-b,h)],tint(c,.116),35,[[.003,.003],[.997,.003],[.997,.997],[.003,.997]],[.89,.96,1.203,1.125])
  }
  if(kind===1&&j%2===0)for(let i=0;i<2;i++){
    let q=frame(f(d+.121,i?.144:-.152,z-.071))
    pipe(q(0,0,.038),q(0,0,.007),.005,wood,3,.005,false)
    pipe(q(0,0,-.012),q(),.027,0xe86712,6,.043,false)
    pipe(q(),q(0,0,.015),.043,0xf27617,6,.025,false)
  }
 }
}
let species=[]
function populate(k,items){
 let mesh=inst[k],M=new T.Matrix4,col=new T.Color
 mesh.count=min(items.length,mesh.instanceMatrix.count)
 for(let i=0;i<mesh.count;i++){
  let [p,x,y,z,c]=items[i],q=sin(p[0]*97.33+p[1]*1.99)
  M.makeRotationZ(q*PI).scale(V(x,y,z)).setPosition(...p)
  col.setRGB((c>>16)/255,(c>>8&255)/255,(c&255)/255)
  mesh.setMatrixAt(i,M);mesh.setColorAt(i,col.offsetHSL(q*.014,0,q*.036))
 }
 mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
}
function plantAll(){
 basePots=vessels;basePlants=blooms
 for(let k=0;k<8;k++){
  if(k<6)species[k]=plan.trees.filter(t=>t[4]===k).map(([x,y,h,r,k,id])=>[[x,y,id==='road'?.159:.035],r,r,h,0xfffbf6,id])
  let prev=g;g=new Batch(k+50);if(k<6)foliage(k);else crock(k===7)
  let mesh=new T.InstancedMesh(g.geom(),paint,k<6?species[k].length:768)
  mesh.frustumCulled=false;mesh.userData.i=k+50;mesh.name='group'+(50+k)
  if(k<6){g=new Batch(k+50);foliage(k,true);mesh.userData.proxy=g.geom()}
  inst[k+50]=mesh;stageItems.push(mesh);scene.add(mesh);g=prev
 }
 use(0)
 for(let [x,y,h,r,kind,id]of plan.trees)if(lotByID[id]?.focus)
  for(let j=0;j<84;j++){
   let t=TAU*rand(),a=1.98*sqrt(rand())
   leaflet([x+a*cos(t),y+a*sin(t),.052+.000133*j])
  }
}
function leaflet(p){
 let f=frame(p,TAU*rand()),w=.05+rand()*.081;
 g.emit([f(-.74*w,0),f(-.17*w,.391*w,.006),f(w,0,.015),f(-.37*w,-.48*w,.005)],pick([0xe0a236,0xbd7031,0xaa5426,0xdfb646,0xa76022]))
}
