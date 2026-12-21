// One indexed deforming skin, including soles, hands and head. Y is up, +Z is forward.
// Each arm shares its shoulder boundary with the chest. Each leg shares a central
// crotch seam with the other and an outer half-loop with the pelvis.
const rigGeo=new T.BufferGeometry(),rigPos=new Float32Array(150000),rigNorm=new Float32Array(150000),rigCol=new Float32Array(150000),rigIdx=new Uint16Array(300000)
for(const [k,v] of [['position',rigPos],['normal',rigNorm],['color',rigCol]])rigGeo.setAttribute(k,new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage))
rigGeo.setIndex(new T.BufferAttribute(rigIdx,1).setUsage(T.DynamicDrawUsage))
const rigMesh=new T.Mesh(rigGeo,new T.MeshPhongMaterial({vertexColors:true,shininess:6,specular:0x070707}))
rigMesh.frustumCulled=false;D.add(rigMesh)
let rigI=0,rigN=0
function pushRig(){
 if(rigI>rigIdx.length||rigN*3>rigPos.length)throw Error('B5 people mesh capacity')
 rigGeo.setDrawRange(0,rigI);rigMesh.visible=rigI>0
 if(!rigI)return
 // A single area-weighted normal across garment seams and the branching shoulder.
 let p=rigPos,m=rigNorm
 m.fill(0,0,rigN*3)
 for(let i=0;i<rigI;i+=3){
 let a=3*rigIdx[i],b=3*rigIdx[i+1],c=3*rigIdx[i+2],x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2]
 let X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u
 m[a]+=X;m[a+1]+=Y;m[a+2]+=Z;m[b]+=X;m[b+1]+=Y;m[b+2]+=Z;m[c]+=X;m[c+1]+=Y;m[c+2]+=Z
 }
 for(let i=0;i<3*rigN;i+=3){
 let l=1/(sqrt(m[i]*m[i]+m[i+1]*m[i+1]+m[i+2]*m[i+2])||1)
 m[i]*=l;m[i+1]*=l;m[i+2]*=l
 }
 for(let a of Object.values(rigGeo.attributes)){a.updateRange.count=rigN*3;a.needsUpdate=true}
 rigGeo.index.updateRange.count=rigI;rigGeo.index.needsUpdate=true
}
const bodyShadow=shadow.clone()
bodyShadow.opacity=.65
const strideSpeed=1.156,legLength=.87
function gaitPose(phase,id=0){
 let t=phase-Math.floor(phase),s=t<.5?-1:1,u=2*t%1,step=strideSpeed/4,stance=step*(1-2*u),rise=sin(pi*u)
 let leg=legLength-.003*(id%4),Y=.082+sqrt(leg*leg-stance*stance-.000196),sway=-s*.016*rise
 let swing=step*(2*u*u*(3-2*u)-1)-.065*sin(2*pi*u)
 let legs=[-1,1].map(side=>{
 let pass=side!==s,az=pass?swing:stance,ay=.082+(pass?.122*rise:0)
 let dy=Y-ay,L=Math.hypot(dy,az),bend=sqrt(Math.max(0,leg*leg-L*L))*.5
 return {side,pass,az,ay,ky:(ay+Y)/2+bend*az/L,kz:az/2+bend*dy/L,pitch:pass?rise*(.188+.32*cos(pi*u)):0,bend,L}
 })
 return {legs,Y,sway,rise,t,s,leg}
}
function gaitAudit(){
 let slip=0,reach=0,maxBend=0,clearance=1,maxLift=0,support=[0,0],errors=[]
 for(let i=0;i<2000;i++){
 let {legs,Y,leg}=gaitPose(i/2000,i%4)
 let k=+legs[0].pass,a=legs[k],b=legs[1-k];support[k]++
 if(a.pass||!b.pass||a.ay!==.082||!Number.isFinite(Y+a.ky+b.ky))errors.push(i)
 slip=Math.max(slip,abs(a.az+(i%1000)/2000*strideSpeed-strideSpeed/4))
 reach=Math.max(reach,a.L-leg,b.L-leg)
 maxBend=Math.max(maxBend,360/pi*Math.atan2(2*a.bend,a.L))
 maxLift=Math.max(maxLift,b.ay-.082)
 clearance=Math.min(clearance,b.ay-.082*cos(b.pitch)-Math.max(.186*sin(b.pitch),-.089*sin(b.pitch)))
 }
 if(reach>1e-6||slip>1e-6||clearance<-.0001||maxBend>4||support.some(v=>v!==1000))errors.push('pose')
 const topology=[]
 // Rebuild the actual body at all three resolutions. Preserve the active frame.
 const oldN=rigN,oldI=rigI,oldP=rigPos.slice(),oldC=rigCol.slice(),oldT=rigIdx.slice()
 const oldPos=root.position.clone(),oldRot=root.quaternion.clone()
 try{
 for(const h of [4,17,50]){
 rigN=rigI=0;person(0,0,0,0,.145,h)
 const edges=new Map(),vertices=Array.from({length:rigN},(_,j)=>j)
 function findRoot(i){while(vertices[i]!==i)i=vertices[i];return i}
 for(let j=0;j<rigI;j+=3)for(let k=0;k<3;k++){
 const i=rigIdx[j+k],u=rigIdx[j+(k+1)%3],key=Math.min(i,u)*rigN+Math.max(i,u)
 vertices[findRoot(i)]=findRoot(u)
 let count=edges.get(key)
 if(!count)edges.set(key,count=[0,0])
 count[i<u?0:1]++
 }
 const components=new Set(vertices.map(findRoot)).size
 const edgeFaults=[...edges.values()].filter(([a,b])=>a!==1||b!==1).length
 const euler=rigN-edges.size+rigI/3
 if(components!==1||edgeFaults||euler!==2||!rigPos.subarray(0,rigN*3).every(Number.isFinite))errors.push('skin '+h)
 topology.push({viewHeight:h,vertices:rigN,edges:edges.size,triangles:rigI/3,components,edgeFaults,euler})
 }
 }finally{
 rigN=oldN;rigI=oldI;rigPos.set(oldP);rigCol.set(oldC);rigIdx.set(oldT)
 root.position.copy(oldPos);root.quaternion.copy(oldRot);root.updateMatrix()
 }
 return {samples:2000,support,maxSlideM:slip,maxReachErrorM:reach,maxStanceKneeDeg:maxBend,minSwingClearanceM:clearance,maxFootLiftM:maxLift,periodS:1,headRatio:(.082+legLength+.753)/.244,topology,errors}
}
const walkTint=new Map,walkTrig=new Map
function walkColor(c){
 if(!walkTint.has(c)){
  const f=new T.Color(c);walkTint.set(c,f.clone().lerp(f.convertSRGBToLinear(),.65))
 }
 return walkTint.get(c)
}
function walkCircle(n,shift=0){
 let key=n+':'+shift
 if(!walkTrig.has(key))walkTrig.set(key,Array.from({length:n},(_,i)=>[sin((i+shift)*2*pi/n),cos((i+shift)*2*pi/n)]))
 return walkTrig.get(key)
}
function person(x,z,r,id,phase,probe=0){
 origin(x,z,r)
 const near=(probe||size)<15,med=(probe||size)<37,N=near?24:med?16:8,J=N/8
 const {Y,sway,rise,legs,t,s}=gaitPose(phase,id)
 const m=root.matrix.elements
 const skin=[0xd89a70,0xc68863,0xf1bf95,0xe0af8f,0xc58766][id%5],
 cloth=[0xb75537,0x315371,0xc09143,0x267564,0x853c4c,0xe1d4bd,0x525a72,0x7f91ad,0x825248][id%9],
 pants=[0x344459,0x282d38,0x4c5260,0x695746,0x3a5269][id%5],
 hair=[0x40281f,0x171723,0x6a4530,0x292225,0x231c16][id%5],
 sole=id%3===0?0xb8aa90:0x22242c,shoe=id%4===2?0xe8e1d2:id%3===2?0x613f2f:0x292931,
 trim=id%2?0xd1b89a:0x343640,bag=id%3===2?0x674531:0x33303a
 const slim=[1,3,4,7,9,11,14,18].includes(id),pack=id%4===0||id===2,hat=id%6===0
 const slimK=slim?.91:1,bodyH=.753-.005*(id%5),head=Y+bodyH
 function point(u,v,w,c){
 let i=3*rigN,col=walkColor(c)
 rigPos[i]=x+m[0]*u+m[8]*w;rigPos[i+1]=v;rigPos[i+2]=z+m[2]*u+m[10]*w
 let occlusion=1
 if(v<head-.222&&v>head-.29)occlusion=.66
 if(v<Y+.09&&v>Y-.062)occlusion*=.84
 if(v<.08)occlusion*=.76
 if(v>Y+.045&&v<Y+.34&&abs(u-sway)>.126&&abs(u-sway)<.192)occlusion*=.74
 rigCol[i]=col.r*occlusion;rigCol[i+1]=col.g*occlusion;rigCol[i+2]=col.b*occlusion
 return rigN++
 }
 function tri(a,b,c,s=1){rigIdx[rigI++]=a;rigIdx[rigI++]=s>0?b:c;rigIdx[rigI++]=s>0?c:b}
 function sew(a,b,side=1,holes=false){
 for(let j=0;j<a.length;j++){
 if(holes&&(j>=J&&j<3*J||j>=5*J&&j<7*J))continue
 let k=(j+1)%a.length
 tri(a[j],a[k],b[j],side);tri(b[j],a[k],b[k],side)
 }}
 function cap(a,v,side){for(let j=0;j<a.length;j++)tri(a[j],a[(j+1)%a.length],v,side)}
 function torso(y,w,d,c,z0=0,yaw=0,shape=0){
 return walkCircle(N).map(([a,b])=>point(sway+a*w,y+shape*b*b,z0+b*d+a*yaw,c))
 }
 const hip=torso(Y-.009,.166*slimK,.108,pants,-.006)
 let prev=hip
 function trunk(y,w,d,c,off=0,yaw=0,shape=0,holes=false){
 let cur=torso(y,w*slimK,d,c,off,yaw,shape);sew(prev,cur,1,holes);prev=cur;return cur
 }
 let twist=.021*cos(t*2*pi)
 trunk(Y+.036,.161,.106,pants)
 trunk(Y+.039,.17,.112,cloth)
 trunk(Y+.10,.156,.103,cloth,0,twist*.33)
 trunk(Y+.20,.151,.102,cloth,.006,twist*.59)
 let low=trunk(Y+.302,.164,.119,cloth,.012,twist)
 let top=trunk(Y+.445,.188,.108,cloth,.011,twist,.009,true)
 trunk(head-.277,.118,.089,cloth,.012)
 trunk(head-.267,.072,.063,cloth,.016)
 trunk(head-.264,.062,.058,skin,.018)
 trunk(head-.248,.052,.051,skin,.021)
 trunk(head-.244,.049,.065,skin,.048)
 trunk(head-.195,.076,.087,skin,.038)
 trunk(head-.173,.086,.095,skin,.033)
 let brows=walkCircle(N).map(([u,v])=>point(sway+u*.087,head-.166+.059*Math.max(0,v),.031+v*.097,skin))
 sew(prev,brows);prev=brows
 let front=prev
 for(let a of [.18,.21,.47,.78,.93]){
 let cur=walkCircle(N).map(([u,v])=>{
 let offset=.027*v+.027*Math.max(0,v)-.018*abs(u)+(slim?-.016:.0)
 let base=head-.142+offset
 let y=base+(head-base)*a
 let h=.1*sqrt(Math.max(0,1-((y-head+.109)/.112)**2))
 return point(sway+u*h*(a>.2?1.02:.96),y,.021+v*h*1.16,a>.2?hair:skin)
 })
 sew(front,cur);front=cur
 }
 cap(front,point(sway,head,.019,hair),1)
 const fork=[point(sway,Y-.075,-.054,pants),point(sway,Y-.108,0,pants),point(sway,Y-.075,.054,pants)]
 for(const foot of legs){
 let {side,ay,az,ky,kz,pitch,pass}=foot
 let n=N/2+4,sx=side*.083
 let ring=walkCircle(n,-2)
 let row
 function boot(y,w,d,off,c){
 let b=ring.map(([u,v])=>{
 let a=y-.082,zz=v*d+off
 return point(sx+side*u*w,ay+a*cos(pitch)-zz*sin(pitch),az+a*sin(pitch)+zz*cos(pitch),c)
 })
 if(row)sew(row,b,side)
 else cap(b,point(sx,ay-.082*cos(pitch),az-.082*sin(pitch),c),-side)
 row=b
 }
 boot(0,.057,.125,.044,sole)
 boot(.019,.065,.135,.05,sole)
 boot(.021,.065,.135,.05,shoe)
 boot(.056,.065,.134,.049,shoe)
 boot(.085,.055,.084,.011,shoe)
 boot(.091,.054,.065,.006,pants)
 function trouser(y,z,w,d,k=0){
 let b=ring.map(([u,v])=>point(sx+side*u*w*slimK+sway*k,y,z+v*d,pants))
 sew(row,b,side);row=b
 }
 trouser(ay+.048,az+.105*(kz-az),.054,.058)
 trouser(ay*.46+ky*.54,az*.46+kz*.54,.063,.068)
 trouser(ky-.052,kz+.131*(az-kz),.059,.063)
 trouser(ky-.004,kz-.004,.062,.067)
 trouser(ky+.047,kz*.89,.063,.067)
 trouser(ky*.51+Y*.49,kz*.51,.076,.085,.46)
 trouser(Y-.116,kz*.23,.084,.095,.9)
 let hipLoop=Array.from({length:N/2+1},(_,i)=>hip[(N+side*i)%N]).concat(fork)
 sew(row,hipLoop,side)
 let a=-az*1.39,el=Y+.38-.292*cos(a-.15),ez=.01+side*twist+.292*sin(a-.15)
 let wy=el-.245*cos(a+.35),wz=ez+.245*sin(a+.35)
 const armN=N/2+2,armRing=walkCircle(armN,.5)
 row=null
 function sleeve(xx,y,z0,w,d,c,roll=0){
 let b=armRing.map(([u,v])=>point(sway+side*(xx+u*w*cos(roll)),y+u*w*sin(roll),z0+v*d,c))
 if(row)sew(row,b,side)
 else cap(b,point(sway+side*xx,y-.01,z0,c),-side)
 row=b
 }
 sleeve(.223,wy-.106,wz+.014,.023,.03,skin)
 sleeve(.223,wy-.059,wz+.008,.036,.046,skin)
 sleeve(.221,wy-.008,wz,.031,.034,skin)
 sleeve(.221,wy,wz,.041,.041,cloth)
 sleeve(.219,(wy+el)/2,(wz+ez)/2,.049,.05,cloth)
 sleeve(.218,el,ez,.05,.055,cloth)
 sleeve(.205,Y+.257,ez*.46+.54*(side*twist+.01),.059,.067,cloth)
 sleeve(.196,Y+.338,.012+side*twist+ez*.125,.064,.077,cloth,.28)
 sleeve(.184,Y+.381,.011+side*twist+.055*ez,.062,.083,cloth,.85)
 let hole=[]
 for(let i=J;i<=3*J;i++)hole.push(top[(N+side*i)%N])
 for(let i=3*J;i>=J;i--)hole.push(low[(N+side*i)%N])
 sew(row,hole,side)
 if(probe)continue
 if(near){
  for(let j=0;j<3;j++){
    const u=j*.015+.075,v=.08-j*.007-.082
    B(sx,ay+v*cos(pitch)-u*sin(pitch),az+v*sin(pitch)+u*cos(pitch),.064,.005,.006,sole,0,pitch+.4)
  }
 }
 // Contact and short projected shadows follow the actual ankle positions.
 if(!pass||rise<.35)place(flat,sx,.025,az+.05,.286,.51,1,0xffffff,0,-H,0,shadow)
 if(med)place(flat,sx-.13*cos(r)-.103*sin(r),.024,az*.67-.13*sin(r)+.103*cos(r),.26,.53,1,0xffffff,-.897-r,-H,0,bodyShadow)
 if(side===1&&id%4===1){
 let xx=sway+.257
 B(xx,wy-.313,wz,.149,.255,.291,id%3?0x98734c:0x5b4854)
 B(xx+.076,wy-.293,wz,.003,.021,.093,0xe0c8a8)
 for(let j of [-1,1])C(xx-.014,wy-.129,wz+j*.055,.012,.151,.012,0x514332,0,-j*.37,.2)
 B(xx-.028,wy-.064,wz,.012,.013,.073,0x514332)
 }
 }
 if(probe)return
 if(med){
 for(let a of [-1,1]){
 O(sway+a*.085,head-.135,.024,.038,.058,.044,skin)
 O(sway+a*.034,head-.135,.121,.021,.013,.013,0x352923)
 if(near){
 O(sway+a*.035,head-.118,.121,.035,.007,.011,hair,0,0,a*.054)
 O(sway+a*.087,head-.104,.059,.021,.059,.044,hair)
 }
 }
 O(sway,head-.155,.129,.025,.038,.028,skin,.0,.18)
 O(sway,head-.184,.125,.041,.007,.012,0x8f4e43)
 if(!hat)for(let j=-2;j<=2;j++){
 let xx=j*.025,style=id%3,k=style===1?1:-1
 O(sway+xx,head-.058-.012*sin(style+j*.65),.101-.008*abs(j),.049,.092,.052,hair,.12*j,.25,k*.87)
 }
 if(near&&!pack)for(let j=0;j<4;j++)O(sway,Y+.103+j*.065,[.103,.107,.117,.13][j],.011,.012,.011,trim)
 if(near){
 for(let a of [-1,1])O(sway+a*.044,head-.274,.067,.049,.027,.098,cloth,-.1*a,.25,a*.15)
 }
 }
 if(hat){
 O(sway,head-.048,.02,.21,.124,.231,cloth)
 O(sway,head-.081,.119,.191,.019,.146,cloth,0,.093)
 }else if(slim){
 O(sway,head-.159,-.041,.194,.257,.144,hair)
 if(id%3===0)O(sway,head-.073,-.094,.128,.118,.137,hair)
 if(id%3===1)O(sway,head-.226,-.112,.116,.278,.106,hair,0,.29)
 }
 if(pack){
 O(sway,Y+.233,-.128,.292,.401,.194,bag)
 O(sway,Y+.149,-.201,.228,.17,.083,id%2?0x855942:0x655544)
 B(sway,Y+.166,-.242,.147,.007,.008,gold)
 for(let a of [-1,1]){
 const w=sway+a*.098*slimK,Z=a*twist*.65
 if(near){
 let path=[[.15,-.134],[.139,-.071],[.165,.003],[.192,.094+Z*.5],[.305,.113+Z],[.422,.112+Z],[.459,.098+Z],[.476,.068+Z],[.48,.014+Z],[.475,-.054+Z],[.447,-.086+Z],[.365,-.14]]
 for(let j=1;j<path.length;j++){
 let [y0,z0]=path[j-1],[y1,z1]=path[j]
 B(w,Y+(y0+y1)/2,(z0+z1)/2,.03,Math.hypot(y1-y0,z1-z0)+.006,.016,bag,0,Math.atan2(z1-z0,y1-y0))
 }
 B(w,Y+.274,.108+Z,.035,.018,.015,0x8d7966,0,.19)
 }else if(med)B(w,Y+.31,.099+Z,.028,.286,.023,bag)
 }
 }
 origin()
 place(flat,x-.405,.023,z+.32,.54,1.36,1,0xffffff,-.897,-H,0,bodyShadow)
}
