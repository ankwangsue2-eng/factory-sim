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
// In tree space X/Y are crown radii, Z is tree height. Woody parts are measured by inspect/collect.
function foliage(kind,low=false){
 seed=230371+kind*723
 const spire=kind===0||kind===5,root=0x573e2e,bark=0x644522
 const palette=[[0xe5ad2d,0xebc247,0xb99526,0xe9b327,0xe5c34e],[0x838737,0x888c38,0xbc7932,0x788141,0x9d942a],[0xbb5b21,0xe18b31,0xbb4023,0xb17827,0xe79834],[0xb53621,0x922b1e,0xc75921,0xd45b24,0xa93716],[0xdda03b,0xa48c34,0xada241,0x93923d,0xb5822d],[0x3c543a,0x526733,0x6a7548,0x36543f,0x55734a]]
 let stem=[[0,0,0],[.002,-.003,.054],[.011,.006,.248],[-.017,.008,.431],[.022,.007,.612],[-.005,-.024,.785],[.004,.001,.912]]
 let rad=[.066,.052,.043,.035,.026,.015,.003]
 if(low)pipe(stem[0],stem[5],.066,root,5,.014)
 else{
  for(let i=1;i<stem.length;i++){
   let start=g.N
   pipe(stem[i-1],stem[i],rad[i-1],root,9,rad[i],false)
   for(let v=start;v<g.N;v++)g.vertices[12*v+11]=40
  }
  for(let j=0;j<7;j++){
   let f=frame([0,0,0],TAU*j/7+.181*rand())
   pipe(f(.092+.009*rand(),0,.003),f(.033,0,.029+.042*rand()),.007,root,5,.022,false)
  }
 }
 const n=low?19:spire?19:17
 for(let j=0;j<n;j++){
  let a=j*2.399963+.31*sin(5*j+kind),u=(j+.54)/n
  let t=TAU*u,z=.421+.516*u+.017*sin(j*5),width=spire?(1.01-.854*u):sqrt(max(.049,1-((u-.316)*1.392)**2))
  let F=frame([0,0,0],a),d=(.676+.091*sin(kind*13+j*9))*width
  let k=kind===5?.032:0,ri=min(5,2+floor(u*3.77)),heel=stem[ri],elbow=F(.366*d,.039,z-.11-k),tip=F(d*.899,0,z-.008)
  if(!low){
   pipe(heel,elbow,.017,root,5,.012,false);pipe(elbow,tip,.012,bark,5,.005,false)
  }
  let hue=palette[kind][(j*3+floor(j/4))%5]
  for(let b=0;b<(low?1:4);b++){
   let a0=j*.784+b*2.27,s=cos(a0)
   let center=low?F(d*.72,0,z):b===0?tip:F(d*(b===3?.33:.68+.15*s),b===3?.066:(b===1?-1:1)*(.118+.077*width),z+.038*sin(a0)+.016)
   if(!low&&b!==0)pipe(b===3?mid(heel,elbow,.67):elbow,center,.007,bark,4,.0016,false)
   let c=lum(hue,.675+.344*u+.086*s+(b===3?-.114:.046))
   let f=frame(center,2.21*j+.615*b),r=low?.502*width+.095:(.203+.029*s)*(.704+.297*width),h=low?.094:.055+.013*sin(a0*1.47)
   let top=f(.037,.015,h*.85),bot=f(0,0,-h*.75)
   const N=low?4:5,edge=[]
   for(let v=0;v<N;v++){
    let az=v*TAU/N+a0
    edge.push(f(r*.697*cos(az),r*.632*sin(az),h*.221*sin(az*3)))
   }
   for(let i=0;i<N;i++){
    let A=edge[i],B=edge[(i+1)%N]
    g.emit([A,B,top],c,32,null,[.919,.869,1.24])
    g.emit([bot,B,A],c,32,null,[.52,.91,.916])
   }
   if(low)continue
   for(let i=0;i<7;i++){
    let v=TAU*i/7+j*.89,L=frame(f(cos(v)*r*.528,sin(v)*r*.564,(i===0?.41:.36*sin(i*2+j))*h),v+1.309+.4*sin(i+j))
    let m=r*(.749+.17*cos(6*j+b+i*3)),l=m*(.315+.18*s),H=h*(.654+.22*sin(i*4+j))
    g.emit([L(-m,l,-H),L(m,l,-H),L(m,-l,H),L(-m,-l,H)],tint(c,.104),35,[[.002,.002],[.998,.002],[.998,.998],[.002,.998]],[.791,.846,1.284,1.201])
   }
   if(kind===1&&b<2&&j%4!==2)for(let v of (b===0?[1,2]:[1])){
    let p=frame(f(.082*v,.132,-h-.012*v))
    pipe(p(0,0,.045),p(),.003,wood,3,.003,false)
    pipe(p(0,0,-.012),p(),.007,0xc74b12,7,.025,false)
    pipe(p(),p(0,0,.009),.025,0xef6c16,7,.013,false)
    pipe(p(0,0,.009),p(0,0,.011),.014,0x735627,5,.006,false)
   }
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
  mesh.setMatrixAt(i,M);mesh.setColorAt(i,col.offsetHSL(q*.023,0,q*.062))
 }
 mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
}
function plantAll(){
 basePots=vessels;basePlants=blooms
 for(let k=0;k<8;k++){
  if(k<6)species[k]=plan.trees.filter(t=>t[4]===k).map(([x,y,h,r,k,id])=>[[x,y,.026],r,r,h,0xfffbf6,id])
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
 // Keep the road furniture seed independent of leaf topology.
 let u=rand(),s=rand(),t=rand()
 if(s<.076)return
 let a=TAU*u,f=frame(p,a),w=.035+s*.061
 let c=[0xdba034,0xc07d2e,0xe1b54d,0xb39d47,0x975628,0xcd6c26][floor(t*6)]
 if(u>.54){
  let h=w*(.041+.131*t),d=w*(.33+.21*u)
  g.emit([f(-.46*w,0),f(.08*w,-d,h*.4),f(.69*w,-.11*d,h),f(.032*w,.11*d,.001)],c,0,null,[.78,.95,1.12,.89])
  g.emit([f(-.46*w,0),f(.032*w,.11*d,.001),f(.69*w,-.11*d,h),f(-.128*w,d,h)],c,0,null,[.77,.86,1.09,.9])
 }else{
  for(let i=-2;i<=2;i++){
   let q=i=>f(w*(.102+.777*cos(i*.474)),w*.756*sin(i*.474),.005+.009*abs(sin(3*i+u)))
   g.emit([f(-.278*w,0),q(i-.5),q(i+.5)],c,0,null,[.686,1.08,.95])
  }
 }
}
