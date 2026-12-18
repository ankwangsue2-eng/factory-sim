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
function foliage(kind){
 let H=1,root=0x593e2c,n=[37,32,40,36,39,35][kind],trunk=frame([0,0,0]);
 pipe(trunk(),trunk(.012,0,.762),.082,root,7,.023)
 for(let j=0;j<4;j++){
  let f=frame(trunk(),PI*j*.5+.27);pipe(f(.154,0,.007),f(0,0,.093),.024,root,5,.057)
 }
 let bases=[0xe1b23a,0xb8742e,0xb0702e,0xb8402a,0xb99142,0x4e6a45]
 let palette=[[0xd7a321,0xffce36,0xd39712],[0x827b29,0xa2882f,0xa7621e],[0xc65f25,0xca7e26,0x923519],[0xc1461f,0x8c2c13,0xda4825],[0xd8a447,0x998238,0x988e3c],[0x394d32,0x496531,0x537136]]
 // Taper each species, mix a solid heart with sprays of tiny cut-out leaves.
 for(let j=0;j<n;j++){
  let u=(j+rand())/n,a=2.39996*j,f=frame(trunk(),a),skinny=kind===0||kind===5;
  let wide=skinny?(1-u*.83):sqrt(1-(u-.174)**2/.746)
  let z=.451+.48*u+(rand()-.5)*.076,b=.176+rand()*.135,d=max(.016,wide)*(.376+.397*rand())
  let center=f(d,0,z),sz=b*(skinny?1.12:1.25),t=sz*(skinny?.536:.377),c=lum(rand()<.51?bases[kind]:pick(palette[kind]),.781+.345*u+rand()*.146)
  if(j%3===0){
   let r=f(d*.55,0,z-.104)
   pipe(f(.01,0,.239+.414*u),r,.022,root,4,.014,false)
   pipe(r,center,.015,0x724822,4,.003,false)
  }
  let q=frame(center,j*.71),bout=[]
  for(let i=0;i<6;i++){
   let k=TAU*i/6,R=(.57+.24*rand())*sz;
   bout.push(q(R*cos(k),R*sin(k),t*(rand()-.55)*.676))
  }
  let top=q(sz*.11,.02,t*.655),bottom=q(0,.006,-t*.528)
  for(let i=0;i<6;i++){
   let p=bout[i],r=bout[(i+1)%6]
   g.emit([p,top,r],tint(c,.12),32,null,[.91,1.15,.91])
   g.emit([bottom,p,r],lum(c,.94),32,null,[.754,1,.971])
  }
  for(let i=0;i<5;i++){
   let ang=i*TAU/5+j*2.39,hei=t*(i===0?.621:(rand()-.56)*.81)
   let F=frame(q(cos(ang)*sz*.58,sin(ang)*sz*.58,hei),ang+.194+rand()*.64);
   let m=sz*(.738+.54*rand()),b=m*(.26+rand()*.68),h=t*(.59+rand()*.42);
   g.emit([F(-m,b,-h),F(m,b,-h),F(m,-b,h),F(-m,-b,h)],tint(c,.144),35,[[.003,.003],[.997,.003],[.997,.997],[.003,.997]],[.82,.952,1.246,1.131])
  }
  if(kind===1&&j%2===0){
   for(let i=0;i<2;i++){
    let q=frame(f(d+.117,i?.149:-.165,z-.075))
    pipe(q(0,0,.037),q(0,0,.007),.005,wood,3,.005,false)
    pipe(q(0,0,-.014),q(),.029,0xe86712,5,.051,false)
    pipe(q(),q(0,0,.015),.051,0xfa7917,5,.031,false)
   }
  }
 }
}
function instanceBatch(k,items,make){
 if(!items.length)return;
 let prev=g;g=new Batch(k);make();let mesh=new T.InstancedMesh(g.geom(),paint,items.length)
 mesh.frustumCulled=false;mesh.userData.i=k;mesh.name='group'+k
 if(k>55)items.sort((a,b)=>(!!a[5])-(!!b[5]));mesh.userData.cut=items.filter(x=>!x[5]).length;
 items.forEach(([p,x,y,z,c],i)=>{
  let M=new T.Matrix4().makeRotationZ(rand()*TAU).scale(V(x,y,z)).setPosition(...p)
  let col=new T.Color((c>>16)/255,(c>>8&255)/255,(c&255)/255)
  mesh.setMatrixAt(i,M);mesh.setColorAt(i,col.offsetHSL((rand()-.5)*.021,.0,(rand()-.5)*.043))
 })
 inst.push(mesh);stageItems.push(mesh);scene.add(mesh);g=prev
}
function plantAll(){
 for(let k=0;k<6;k++){
  let list=plan.trees.filter(t=>t[4]==k).sort((a,b)=>Number(!!lotByID[b[5]]?.hero)-Number(!!lotByID[a[5]]?.hero));
  instanceBatch(50+k,list.map(([x,y,h,r,k,id])=>[[x,y,id==='road'?.159:.035],r,r,h,0xfafbfc,foreground(id)]),()=>foliage(k))
  let tree=inst.at(-1);tree.userData.full=list.length;tree.userData.near=list.filter(t=>lotByID[t[5]]?.hero).length
  tree.count=tree.userData.near;tree.userData.cut=tree.count-list.filter(t=>foreground(t[5])).length;
  use(7)
  for(let [x,y,h,r,kind,id]of list.slice(0,tree.count)){
   for(let j=0;j<88;j++){
    let t=TAU*rand(),a=1.98*sqrt(rand());
    leaflet([x+a*cos(t),y+a*sin(t),.052+.000133*j])
   }
  }
 }
 instanceBatch(56,vessels,()=>crock(false));instanceBatch(57,blooms,()=>crock(true))
}
function leaflet(p){
 let f=frame(p,TAU*rand()),w=.05+rand()*.081;
 g.emit([f(-.74*w,0),f(-.17*w,.391*w,.006),f(w,0,.015),f(-.37*w,-.48*w,.005)],pick([0xe0a236,0xbd7031,0xaa5426,0xdfb646,0xa76022]))
}
