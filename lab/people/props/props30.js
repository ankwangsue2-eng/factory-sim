/* AN'S 30 • persistent object tracks. r147, y-up metres. No timers, no scene hooks. */
(function(G){
'use strict'
const {cos,sin,PI}=Math, Z=[0,0,0]
const packed={phone:'A09_phone',pram:'B02_stroller',cart:'B01_market_cart',wheelchair:'B04_wheelchair',tablet:'D03_tablet',coat6:'A13_overcoat',tote6:'A04_fold_tote'}
const T=G.THREE
let packedReady,stock,texture,stockMaterials
async function unpack(){
 const D=G.PROPS6_DATA
 if(!D)return
 const im=new Image();im.src=D.atlas;await im.decode()
 texture=new T.Texture(im);texture.flipY=false;texture.encoding=T.sRGBEncoding;texture.needsUpdate=true
 const u=D.raw||new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(D.bin),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
 const nv=D.nv,ni=D.ni,V=[];let o=0
 for(let c=0;c<11;c++){
  const w=c<5,lo=u.subarray(o,o+nv);o+=nv;const hi=w?u.subarray(o,o+nv):null;if(w)o+=nv
  const R=new Uint16Array(nv);let p=0
  for(let i=0;i<nv;i++){p=p+(lo[i]|(w?hi[i]<<8:0))&(w?65535:255);R[i]=p}
  V.push(R)
 }
 const I=new Uint32Array(ni);let p=0
 for(let i=0;i<ni;i++){const z=u[o+i]|u[o+i+ni]<<8|u[o+i+ni*2]<<16;p+=(z>>>1)^-(z&1);I[i]=p}
 stock={I,V,D}
 stockMaterials=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:texture})
}
function ready(){
 if(!packedReady)packedReady=Promise.all([unpack(),...[G.Props27,G.Props28,G.Props29].map(P=>P?.ready?.())])
 return packedReady
}
function stockMesh(id,group){
 if(!stock)throw Error('await Props30.ready() with people-props.js')
 const {D,I,V}=stock,item=D.items[packed[id]]
 for(const [first,N,,wheel,pivot] of item.l[0][0].runs){
  let xyz=[],uv=[],rgb=[],g=new T.BufferGeometry()
  for(let j=first*3;j<(first+N)*3;j++){
   const i=I[j]
   for(let a=0;a<3;a++){xyz.push(((V[a][i]<<16)>>16)/32767*D.range-(pivot?.[a]||0));rgb.push((V[5+a][i]/255)**2.2)}
   uv.push(V[3][i]/65535,V[4][i]/65535)
  }
  for(const [name,value,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(value,n))
  g.computeVertexNormals()
  const m=new T.Mesh(g,stockMaterials);group.add(m)
  if(pivot){m.position.fromArray(pivot);m.userData.radius=pivot[1];m.name=wheel}
 }
 if(id==='pram'||id==='cart'||id==='wheelchair'){
  let q=item.a.grip_R;group.position.set(0,-q[1],-q[2])
 }
}
const cocoa=0x805538,espresso=0x392d2d,umber=0xa67845,berry=0xa43543,wine=0x722d3c,gold=0xe7b465,
 ink=0x233246,petrol=0x366563,fern=0x59a68a,slate=0x4e6170,alum=0xa3b3bf,cream=0xfff1d7,paper=0xfffbf1
function build(id,opt={}){
 const root=new T.Group(),g=new T.Group();root.add(g);root.name=id;root.userData.obj=g
 const lib=[G.Props27,G.Props28,G.Props29].find(p=>p?.info?.[id])
 if(packed[id])stockMesh(id,g)
 else if(lib){
  const m=lib.mesh(lib.build(id,{lod:opt.lod||0,inside:true,open:0,...(id==="mealTray"?{full:false}:{})}));g.add(m);root.userData.original=m;root.userData.lib=lib
 }else{
  const mats=new Map()
  const add=(geo,x,y,z,c,name='',parent=g)=>{
   if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,metalness:c===alum||c===gold?.43:.045,roughness:.55,side:T.DoubleSide}))
   const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);parent.add(m);m.name=name;m.userData.own=true;return m
  }
  const B=(x,y,z,w,h,d,c,name,parent)=>add(new T.BoxGeometry(w,h,d),x,y,z,c,name,parent)
  const C=(x,y,z,r,h,c,name,parent)=>add(new T.CylinderGeometry(r,r,h,12),x,y,z,c,name,parent)
  const E=(x,y,z,w,h,d,c,name,parent)=>{let a=add(new T.SphereGeometry(1,12,8),x,y,z,c,name,parent);a.scale.set(w,h,d);return a}
  const line=(a,b,r,c,name,parent)=>{let v=new T.Vector3(...b).sub(new T.Vector3(...a)),m=C(...b.map((s,i)=>(s+a[i])/2),r,v.length(),c,name,parent);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m}
  const ring=(x,y,z,r,t,c,name,parent)=>add(new T.TorusGeometry(r,t,5,20),x,y,z,c,name,parent)
  const P=(name,x,y,z,parent=g)=>{const q=new T.Group();q.name=name;q.position.set(x,y,z);parent.add(q);return q}
  const pane=(x,w,h,parent=g)=>{
   for(let i of [-1,1]){B(x+i*w/2,h/2,0,.032,h,.038,slate,'',parent);B(x,i===1?h:.036,0,w,.06,.042,ink,'',parent)}
   const glass=B(x,h/2,0,w-.032,h-.08,.012,0x97b5c8,'',parent)
   Object.assign(glass.material,{transparent:true,opacity:.19,depthWrite:false})
   B(x,1.084,0,w,.034,.017,cream,'',parent)
  }
  if(id==='swing'){
   let w=(opt.r||.76)+.119,x=-(opt.dir||1)*(opt.r||.76),h=opt.contact||1
   pane(-(opt.dir||1)*w/2,w,2.095);g.position.y=-h;g.position.z=opt.plate?.0385:.046
   if(opt.plate)B(x,h,-.026,.165,.29,.025,alum)
   else{C(x,h,-.046,.013,.31,gold);for(let i of [-1,1])B(x,h+i*.128,-.021,.019,.021,.06,slate)}
  }else if(id==='slideGate'){
   for(let i of [-1,1])pane(0,.723,2.096,P('leaf'+i,i*.362,0,0))
  }else if(id==='reader'){
   B(0,0,.032,.148,.217,.041,ink);B(0,.017,.008,.11,.107,.009,petrol);B(0,-.057,.005,.08,.011,.008,gold)
  }else if(id==='wallet'){
   B(-.052,0,0,.104,.091,.022,espresso);const flap=P('flap',0,0,0)
   B(.052,0,0,.104,.091,.022,cocoa,'',flap)
   for(let i=0;i<3;i++){B(.05,.018-i*.019,.012,.086,.029,.002,[alum,ink,gold][i],'',flap);B(.05,.009-i*.019,.014,.094,.018,.004,cocoa,'',flap)}
   B(-.054,0,.012,.079,.063,.004,umber)
  }else if(id==='terminal'||id==='pad'){
   B(0,.013,0,.179,.024,.218,ink);B(0,.045,0,.124,.066,.129,slate)
   const m=P('tilt',0,id==='pad'?.047:.095,0)
   B(0,0,0,.186,.035,.207,slate,'',m);B(0,.02,.018,.16,.006,.144,petrol,'',m)
   if(id==='terminal'){
    B(0,.02,-.074,.11,.007,.011,ink,'',m);B(0,.024,.071,.09,.006,.011,fern,'led',m)
    for(let j of [-1,0,1])ring(.036*j,.025,0,.012,.002,cream,'',m).rotation.x=PI/2
   }else{
    B(0,.023,0,.15,.004,.117,paper,'',m)
    for(let i=0;i<12;i++)B(-.05+i*.009,.026,.016*sin(i*1.6),.012,.002,.007,ink,'ink'+i,m)
   }
  }else if(id==='stylus'){
   C(0,.077,0,.005,.15,ink);C(0,.013,0,.0056,.012,alum);C(0,.15,0,.005,.004,gold)
  }else if(id==='stock'){
   B(0,.076,0,.21,.146,.148,cream);B(0,.071,0,.212,.094,.15,berry)
   B(0,.15,0,.089,.001,.048,paper)
   for(let i=-7;i<=7;i++)B(i*.004,.151,0,.0014+i%2*.0006,.001,.036,ink)
   B(0,.152,0,.112,.001,.003,0xf53123,'led')
  }else if(id==='parcel'){
   B(0,-.014,0,.212,.044,.119,petrol)
   for(let i of [-1,1]){
    let m=P('fold'+i,i*.105,.007,0)
    B(i*.055,0,0,.111,.019,.119,fern,'',m);B(i*.098,0,0,.015,.021,.12,cream,'',m)
   }
  }else if(id==='boxBase'){
   B(0,.003,0,.316,.008,.237,umber)
   for(let i of [-1,1]){B(.155*i,.043,0,.008,.085,.24,cocoa);B(0,.043,.118*i,.316,.085,.008,cocoa)}
  }else if(id==='ribbon'){
   B(0,-.08,0,.32,.16,.213,cream);B(0,-.032,0,.328,.054,.223,wine)
   B(0,-.073,0,.025,.16,.226,gold)
   for(let i of [-1,1]){let m=ring(i*.043,.023,0,.042,.007,gold,'loop'+i);m.scale.y=.51
    B(i*.067,.008,0,.133,.008,.021,gold,'tail'+i)}
   E(0,.018,0,.021,.016,.017,gold)
  }else extra(id,{B,C,E,P,line,ring},opt)
 }
 return root
}

function extra(id,r,opt){
 const {B,C,E,P,line,ring}=r
 if(id==='cape'){
  // Tailored half-shell over the shoulders, panels do not close across the face.
  const v=[],c=[],uv=[],g=P('collar',0,0,0)
  for(let i=0;i<=26;i++){
   const t=(i/26-.5)*4.52
   for(let j=0;j<5;j++){
    const w=[.139,.21,.241,.233,.271][j],h=[.029,-.036,-.172,-.37,-.582][j],d=[.11,.162,.177,.15,.163][j]
    v.push(w*sin(t),h-.017*sin(t)**2,.104-d*cos(t));uv.push(i/26,j/4)
    if(i&&j){let k=i*5+j;c.push(k-6,k-1,k,k-6,k,k-5)}
   }
  }
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(c);geo.computeVertexNormals()
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x36526a,side:T.DoubleSide}));g.add(m);m.userData.own=true
  for(const i of [-1,1]){
    let q=P('lapel'+i,i*.146,-.041,.173,g)
    B(0,-.117,0,.067,.254,.036,0x698494,'',q).rotation.z=.26*i
    E(i*.059,-.213,-.056,.074,.234,.102,0x36526a,'',q)
    for(let j=0;j<3;j++)E(0,-.197-j*.09,.045,.01,.01,.008,gold,'',q)
    line([i*.17,-.248,.218],[i*.21,-.055,.14],.009,0x658096,'',g)
   }
 }else if(['chair','sofa','barSeat','bed'].includes(id)){
  const h=opt.position[1],bed=id==='bed',sofa=id==='sofa',bar=id==='barSeat'
  const w=sofa?1.41:bed?1.02:.487,l=bed?2.12:sofa?.62:.45
  B(0,-.041,0,w,.082,l,bed?paper:sofa?petrol:0xab7653)
  if(bar){
   C(0,-h/2,0,.04,h,slate);C(0,-h+.022,0,.204,.042,ink)
   ring(0,(opt.foot||.27325)-h,0,.228,.014,gold).rotation.x=PI/2
  }else{
   for(let i of [-1,1])for(let j of [-1,1])B(i*(w*.5-.048),-h/2,j*(l*.5-.052),.044,h,.044,cocoa)
   if(bed){B(0,-.206,0,w-.014,.268,l-.035,0xe8d9bf);B(0,.073,-1.054,w,.588,.084,cocoa);E(0,.059,-.823,.363,.082,.185,cream)}
   else if(sofa){
    B(0,-.179,0,w,.238,l,0x294949)
    B(0,.218,-.297,w,.552,.15,petrol).rotation.x=-.138
    for(let i of [-1,1])B(i*.663,.063,0,.147,.29,l,0x395956)
   }else{
    B(0,.286,-.219,w,.19,.053,cocoa)
    for(let i of [-1,1])B(i*.186,.171,-.219,.033,.365,.042,cocoa)
   }
  }
 }else if(id==='mirrorStand'){
  B(0,.928,0,.86,1.85,.057,ink);B(0,.93,-.035,.81,1.777,.018,0xa8bec7)
  for(let i of [-1,1])B(i*.405,.93,-.052,.018,1.83,.019,gold)
  for(let i of [-1,1])B(i*.097,1.25,-.047,.039,.52,.002,0xdbebee).rotation.z=-.63
 }else if(id==='slipper'){
  E(0,-.009,.009,.071,.052,.164,cream);E(0,-.034,.003,.073,.028,.166,slate)
  E(0,.027,.011,.069,.052,.108,petrol)
  for(let i=-1;i<=1;i++)line([-.05,.071,.034+i*.017],[.05,.071,.041+i*.017],.0045,paper)
  E(0,.041,-.093,.064,.042,.052,ink)
 }else if(id==='gauge'){
  B(0,-.02,0,.141,.023,.345,ink);B(0,.014,.134,.135,.067,.019,alum)
  B(0,.008,-.115,.14,.04,.022,gold,'slide')
  for(let i=0;i<27;i++)B(-.066,.001,-.139+i*.01,i%5?.009:.024,.003,.002,cream)
 }else if(id==='watch'){
  E(0,0,0,.043,.026,.05,cocoa)
  C(0,.017,0,.025,.013,gold);C(0,.026,0,.021,.005,ink)
  B(0,.03,.01,.002,.003,.018,cream);B(.005,.03,0,.01,.003,.002,paper)
 }else if(id==='band'){
  ring(0,0,0,.014,.0038,gold);E(0,.016,0,.006,.006,.007,0xd0e6ef)
 }else if(id==='cosmetic'){
  C(0,-.014,0,.019,.064,wine);C(0,.019,0,.017,.012,gold);C(0,-.046,0,.014,.012,0xe8b9a2)
 }else if(id==='spray'){
  B(0,-.025,0,.051,.069,.043,0xba7446);B(0,-.023,.022,.038,.023,.002,cream);C(0,.014,0,.014,.017,gold)
  C(0,.031,0,.01,.015,ink,'button')
  for(let i=0;i<12;i++)E(.022+i*.005,.027+.014*sin(3*i),.009*cos(2*i),.002,.002,.002,0xa4c4cc,'spray'+i)
 }else extended(id,r,opt)
}
function extended(id,{B,C,E,P,line,ring},opt){
 if(id==='iron'){
  E(0,.012,-.016,.069,.014,.116,alum);E(0,.029,-.006,.066,.034,.111,petrol)
  E(0,.059,-.038,.062,.047,.07,cream)
  line([0,.039,.059],[0,.119,.042],.012,ink)
  line([0,.117,-.067],[0,.117,.043],.015,wine)
  line([0,.117,-.067],[0,.055,-.071],.013,ink)
  C(0,.068,.03,.026,.014,gold)
 }else if(id==='pressCloth'){
  B(0,0,0,.414,.014,.416,0x83a0bb)
  for(let i=-4;i<5;i++)B(i*.044,.007,0,.004,.001,.411,0xc0d4d9)
  for(let i=0;i<4;i++)C(.157,.01,i*.066-.128,.006,.004,cream)
 }else if(id==='radio'){
  B(0,.017,0,.062,.135,.033,ink);C(-.018,.129,0,.005,.114,slate)
  B(0,.018,.018,.052,.054,.006,slate)
  for(let i=0;i<5;i++)B(0,.041-i*.009,.021,.044,.003,.004,ink)
  C(.014,.093,0,.009,.013,ink);B(.014,.066,.018,.011,.006,.004,fern,'led')
  B(-.033,.042,0,.009,.029,.021,wine)
 }else throw Error('Unknown Props30 '+id)
}
function tickMore(q,F){
 if(q.kind==='radio')F('led').material.emissive.setHex(q.lit?0x55d585:0)
}

function adjust(q,F,g){
 if(q.kind==='spray'){
  F('button').position.y=.031-.007*q.press
  for(let i=0;i<12;i++){let m=F('spray'+i);m.scale.setScalar(.0025*q.spray);m.position.x=.023+.064*q.spray*i/11}
 }
 if(q.kind==='gauge')F('slide').position.z=-.115+.072*q.read
 if(q.kind==='cape')for(let i of [-1,1])F('lapel'+i).rotation.z=.23*i*(1-q.drape)
 if(q.anim)tickMore(q,F,g)
}

function update(root,q){
 const d=root.userData,g=d.obj,f=q.open||0,F=n=>g.getObjectByName(n)
 root.position.fromArray(q.position);root.rotation.set(...q.rotation,'YXZ')
 const a=q.at
 if(a)g.position.set(-a[0],-a[1],-a[2])
 if(q.scale)g.scale.fromArray(q.scale)
 if(q.mirror)g.scale.x=-1
 if(d.original&&q.open!=null&&d.f!==f){d.lib.actuate?.(d.original,f,q.joint);d.f=f}
 if(q.kind==='mop')d.lib.pose(d.original,'pole',q.tilt)
 if(q.travel!=null)for(let m of g.children)if(m.userData.radius)m.rotation.x=q.travel/m.userData.radius
 if(q.kind==='slideGate')for(let i of [-1,1])F('leaf'+i).position.x=i*(.362+f*.692)
 if(q.kind==='wallet')F('flap').rotation.y=-2.96*(1-f)
 if(q.kind==='pad')for(let i=0;i<12;i++)F('ink'+i).scale.x=Math.max(.001,Math.min(1,q.progress*12-i))
 if(q.kind==='terminal'||q.kind==='stock')F('led').material.emissive.setHex(q.lit?0xa6471a:0)
 if(q.kind==='parcel'){F('fold1').rotation.z=q.foldB*2.93;F('fold-1').rotation.z=-q.foldA*2.91}
 if(q.kind==='ribbon')for(let i of [-1,1]){
  const t=q.progress;let m=F('loop'+i)
  m.scale.set(.06+.94*t,.06+.45*t,1);m.position.set(i*.043*t,.019*t,0)
  F('tail'+i).rotation.y=i*(1-t)*.39
 }
 if(q.custom)adjust(q,F,g)
 return root
}
function release(m){
 const seen=new Set()
 m.traverse(a=>{if(a.geometry)a.geometry.dispose();if(a.userData.own&&a.material&&!seen.has(a.material)){seen.add(a.material);a.material.dispose()}})
 m.removeFromParent()
}
function view(parent,opt={}){
 const nodes=new Map(),stage=new T.Group()
 parent.add(stage)
 return {stage,nodes,update(items,origin=Z,yaw=0){
  stage.position.fromArray(origin);stage.rotation.y=yaw
  const use=new Set()
  for(let q of items){
   if(opt.bind?.(q,stage)===true)continue
   let m=nodes.get(q.id)
   if(!m){m=build(q.kind,q);nodes.set(q.id,m);stage.add(m)}
   use.add(q.id);update(m,q)
  }
  for(const [id,m] of nodes)if(!use.has(id)){release(m);nodes.delete(id)}
 },dispose(){for(const m of nodes.values())release(m);nodes.clear();stage.removeFromParent()}}
}
G.Props30={build,view,update,ready,release,packed}
})(typeof window==='undefined'?globalThis:window)
