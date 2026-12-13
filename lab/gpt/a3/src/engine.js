'use strict'
const T=THREE,V=T.Vector3,pi=Math.PI,H=pi/2,{sin,cos,sqrt,abs}=Math,
R=new T.WebGLRenderer({antialias:true,alpha:true}),cam=new T.OrthographicCamera(-1,1,1,-1,.1,640),
S=new T.Scene,D=new T.Scene,nav=document.querySelector('nav')
document.body.prepend(R.domElement)
R.setClearColor(0x000000,0);R.outputEncoding=T.sRGBEncoding;R.autoClear=false;R.info.autoReset=false
for(let scene of [S,D]){
 scene.add(new T.HemisphereLight(0xf3f7ff,0x808599,.49))
 let l=new T.DirectionalLight(0xfff0d9,.79);l.position.set(5,8.2,-4);scene.add(l)
 let rim=new T.DirectionalLight(0xbcdfff,.14);rim.position.set(-6,3,4);scene.add(rim)
}
let seed=33,rand=()=>((seed=seed*16807%2147483647)/2147483647),scene=S,root=new T.Object3D,
mat=new T.MeshPhongMaterial({shininess:24,specular:0x131313}),basic=new T.MeshBasicMaterial(),
box=new RoundedBoxGeometry(1,1,1,1,.045),orb=new T.SphereGeometry(.5,10,7),cyl=new T.CylinderGeometry(.5,.5,1,12),
batches=new Map(),unit=new T.Object3D,ink=0x2b2d30,gold=0xa88b5e,metal=0xa6a6a2,wood=0x5b4636,white=0xece8df,lit=0xffe2a4
function place(g,x,y,z,w,h,d,col,r=0,a=0,b=0,m=mat){
 let key=g.uuid+m.uuid+layer,q=batches.get(key)
 if(!q)batches.set(key,q={g,m,layer,n:0,ms:[],cs:[]})
 unit.position.set(x,y,z);unit.rotation.set(a,r,b,'YXZ');unit.scale.set(w,h,d);unit.updateMatrix()
 let M=q.ms[q.n]??=new T.Matrix4;M.multiplyMatrices(root.matrix,unit.matrix);q.cs[q.n++]=col;return M
}
function flush(){
 for(let q of batches.values()){
 let o=q.o;if(!o){q.o=o=new T.InstancedMesh(q.g,q.m,scene===D?Math.max(1024,q.n+200):q.n);o.frustumCulled=false;scene.add(o)}
 if(scene===S){q.total=q.n;groupZones(q)}else submit(q,q.n);q.n=0
 }}
let tint=new T.Color
const B=(...p)=>place(box,...p),O=(...p)=>place(orb,...p),C=(...p)=>place(cyl,...p)
function origin(x=0,z=0,r=0){root.position.set(x,0,z);root.rotation.y=r;root.updateMatrix()}
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})}
function tex(ctx){let t=new T.CanvasTexture(ctx.canvas);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
function plane(m,x,y,z,w,h,r=0,a=0){
 let o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(a,r,0,'YXZ');o.applyMatrix4(root.matrix);scene.add(o);return o
}
let tiles=new Map,atlas=canvas(4096,4096),labels=[],vertices=[],uvs=[],widths=[]
function mergeLabels(){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 g.setAttribute('markWidth',new T.Float32BufferAttribute(widths,1))
 let m=new T.MeshBasicMaterial({map:tex(atlas)})
 m.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float markWidth;uniform float pixels;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nif(markWidth*pixels<4.) gl_Position=vec4(2.,2.,2.,1.);')
  shader.uniforms.pixels={value:100}
  m.userData.pixels=shader.uniforms.pixels
 }
 let obj=new T.Mesh(g,m);obj.onBeforeRender=()=>{if(m.userData.pixels)m.userData.pixels.value=innerHeight/size};S.add(obj)
}
function label(str,x,y,z,w,h,r=0,bg='#203336',fg='#ffe2a6',floor=false,type=''){
 let c;if(type){c=lettering(type,str,w,h,signTypes[type][4],bg,fg)}else{c=canvas(512,160);c.fillStyle=bg;c.fillRect(0,0,512,160);c.fillStyle=fg;c.textAlign='center';c.font='bold 95px Pretendard';c.fillText(str,256,113,475)}
 let key=[type,str,bg,fg].join('|');if(!tiles.has(key))tiles.set(key,labels.push(str)-1);let j=tiles.get(key),U=j%16*256,W=Math.floor(j/16)*84
 atlas.drawImage(c.canvas,U,W+2,256,80)
 for(let [u,v] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
 let p=(floor?new V((u-.5)*w,0,(.5-v)*h).applyAxisAngle(new V(0,1,0),r).add(new V(x,y,z)):new V(x+cos(r)*(u-.5)*w,y+h*(v-.5),z-sin(r)*(u-.5)*w)).applyMatrix4(root.matrix)
 widths.push(w);vertices.push(...p.toArray());uvs.push((U+1+254*u)/4096,1-(W+3+78*(1-v))/4096)
 }
}
function rect(x,z,w,d,col){F.fillStyle=col;F.fillRect(x-w/2,z-d/2,w,d)}
function pool(x,z,w,d,c){
 F.save();F.translate(x,z);F.scale(w,d);let g=F.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');rect(0,0,2,2,g);F.restore()
}
function poly(p,c,line=0){F.beginPath();p.forEach(([x,z])=>F.lineTo(x,z));F.closePath();if(line){F.lineWidth=line;F.strokeStyle=c;F.stroke()}else{F.fillStyle=c;F.fill()}}
let walls=[],stalls=[],cols=[],parked=[],walks=[]
function wallBake(){
 let c=canvas(256,512),g=c.createLinearGradient(0,0,0,512)
 for(let [p,a] of [[0,.53],[.09,.04],[.24,.0],[.7,.09],[.92,.28],[1,.63]])g.addColorStop(p,'rgba(25,17,24,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,256,512)
 for(let i=0;i<4000;i++){c.fillStyle=i%2?'#fff3cd0d':'#140e230c';c.fillRect(rand()*256,rand()*512,rand()*6,1)}
 for(let i=0;i<65;i++){
 let x=rand()*256,y=rand()*512;c.beginPath();c.moveTo(x,y)
 for(let j=0;j<36;j++){x+=rand()*3-1;y+=rand()*3;c.lineTo(x,y)}
 c.strokeStyle=i%2?'#39291c14':'#fffbe029';c.lineWidth=rand()*1.9;c.stroke()
 }
 return new T.MeshBasicMaterial({transparent:true,map:tex(c),depthWrite:false})
}
const wash=wallBake(),panel=new T.PlaneGeometry()
const grain=canvas(128,512)
grain.fillStyle='#fff7ed';grain.fillRect(0,0,128,512)
for(let j=0;j<210;j++){
 grain.strokeStyle=j%2?'#35170542':'#7b401133'
 let x=rand()*128;grain.beginPath();grain.moveTo(x,0);grain.bezierCurveTo(x+9,92,x-12,380,x+3,512);grain.stroke()
}
const timber=new T.MeshPhongMaterial({map:tex(grain)})
function escalator(e){
 for(let [i,lane] of e.lanes.entries()){
 let low=i===e.well.up.lane?e.well.up.lo:e.well.down.lo,[x,z]=e.ends[low],rise=e.well.rise,run=rise/Math.tan(e.well.angle*pi/180),pad=(e.len-run)/2
 origin(x+lane.off[0],z,low?0:pi)
 for(let j=0;j<30;j++){
 let y=rise*(j+1)/30,t=pad+run*(j+.5)/30
 B(0,y-.105,t,1.32,.21,run/30+.004,0x46525a);B(0,y,t-run/60+.013,1.3,.012,.026,gold)
 }
 for(let s of [-1,1]){
 let X=s*.795
 for(let j=0;j<10;j++){
 let t=j/9;B(X,rise*t+.41,pad+t*run,.126,.96,.043,0x334648)
 }
 for(let j of [0,1]){
 let zz=j?e.len-.22:.22
 B(X,j*rise+.52,zz,.38,.91,.38,ink)
 C(X,j*rise+.993,zz,.165,.034,.165,i?0x68f2b3:0xff744e)
 }
 B(X,.07+rise/2,e.len/2,.36,.04,Math.hypot(run,rise),lit,0,-pi/6,0,basic)
 for(let [y,w,h,c] of [[-.23,.34,.62,metal],[.4,.09,.9,0x709698],[.89,.16,.07,gold],[.97,.18,.11,ink]]){
 B(X,rise/2+y,e.len/2,w,h,Math.hypot(run,rise),c,0,-pi/6)
 for(let j of [0,1])B(X,y+j*rise,j?e.len-pad/2:pad/2,w,h,pad,c)
 }
 for(let j of [0,1])B(0,rise*j-.09,j?e.len-pad/2:pad/2,1.46,.19,pad,metal)
 }
 origin()
 }}
function plant(x,z){
 pool(x-.13,z+.12,1.19,1.19,'#24181de9');C(x,.32,z,.68,.64,.68,ink);C(x,.61,z,.7,.05,.7,gold)
 for(let j=0;j<96;j++){let r=rand()*6.28,d=rand()*.44,len=.46+rand()*.64
 let tilt=.17+d*2.65,dr=sin(tilt)*len*.44
 O(x+sin(r)*dr,.64+cos(tilt)*len*.45,z+cos(r)*dr,.081+rand()*.117,len,.037,[0x254137,0x355e47,0x6e8c59,0x93aa66,0x577549][j%5],r,tilt,rand()*.34)}
}
function loft(rows,N=16){
 let g=new T.BufferGeometry,p=[],idx=[]
 rows.forEach(([y,w,d,z=0],j)=>{for(let i=0;i<N;i++){
 let a=i*2*pi/N,k=j*N+i,l=j*N+(i+1)%N
 let curve=v=>N===24?Math.sign(v)*abs(v)**.54:v
 p.push(w*curve(sin(a)),y,z+d*curve(cos(a)))
 if(j)idx.push(k-N,l-N,k,k,l-N,l)
 }})
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g
}
const bodyGeo=loft([[.17,0,0],[.17,.85,2],[.34,.96,2.19],[.7,.95,2.17],[.85,.88,2],[.89,0,0]],24),
glassGeo=loft([[.8,.85,1.65,-.16],[.91,.83,1.53,-.16],[1.34,.71,1.03,-.21],[1.42,.63,.88,-.22]],24),
roofGeo=loft([[1.33,.72,1.05,-.21],[1.44,.64,.94,-.22],[1.49,0,0,-.22]],24),
paint=new T.MeshPhongMaterial({shininess:45,specular:0x515151})
// Broad reflected light bars on clearcoat and side glass
paint.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>').replace('#include <output_fragment>',`
 vec3 nv=normalize(normal);
 float bar=abs(dot(nv,normalize(vec3(.15,.84,.52))));
 float line=smoothstep(.937,.949,bar)*(1.-smoothstep(.954,.96,bar));
 outgoingLight+=vec3(.8,.91,1.)*(line*.10+pow(1.-abs(nv.z),4.)*.045);
 #include <output_fragment>`)
}
function car(x,z,r,i){
 origin(x,z,r)
 let c=[0xefece3,0x536475,0x793c35,0x242932,0xb8b9b9,0x656d6d,0xc0b5a5][i%7],h=i%3===0?1.145:i%3===1?.927:1
 c=new T.Color(c).multiplyScalar(.96+.08*(i*17%31)/30);for(let [g,col] of [[bodyGeo,c],[glassGeo,0x263d4c],[roofGeo,c]])place(g,0,0,0,1,h,1,col,0,0,0,paint)
 layer="carFine"
 if(i%3===0){
 for(let s of [-1,1])B(s*.467,1.474*h,-.21,.049,.091,1.62,metal)
 }else if(i%3===1)B(0,1.48*h,-.14,.928,.043,1.075,0x172e3a)
 for(let s of [-1,1]){
 for(let k of [-1,1]){
 C(s*.89,.327,k*1.31,.654,.24,.654,0x11151a,0,0,H)
 C(s*1.016,.327,k*1.31,.43,.024,.43,metal,0,0,H)
 C(s*1.034,.327,k*1.31,.26,.027,.26,ink,0,0,H)
 O(s*.594,.69*h,k*2.019,.55,.165,.25,k>0?0xfff6cc:0xff4333,-s*k*.25,0,0,basic)
 }
 for(let k of [-1,1]){
 for(let j=0;j<4;j++)B(s*1.053,.327,k*1.31,.02,.338,.032,0xb8c0c0,0,j*pi/4)
 B(s*.644,1.115*h,k*1.141-.178,.097,.73*h,.12,c,0,-k*.70,s*.22)
 }
 B(s*.949,.305,0,.046,.077,1.91,ink)
 B(s*.957,.56,-.155,.014,.51,.012,0x3e4142)
 B(s*.414,.936*h,1.246,.61,.014,.031,ink,-s*.14,-.09)
 B(s*.945,.918*h,.848,.166,.019,.017,0xecc186)
 B(s*.829,.86*h,-.14,.054,.041,2.29,metal)
 B(s*.778,1.114*h,-.14,.072,.55*h,.1,ink,0,0,s*.22)
 B(s*.846,.906*h,.76,.24,.065,.07,ink);O(s*.94,.92*h,.76,.26,.14,.19,c)
 for(let k of [-.68,.19])B(s*.95,.74*h,k,.043,.038,.16,metal)
 B(0,.44,s*2.155,.94,.26,.08,ink);B(0,.43,s*2.201,.43,.115,.02,white)
 }
 layer="";origin()
}
 
const coat=loft([[0,0,0],[.02,.172,.116],[.16,.146,.101],[.35,.178,.124],[.424,.187,.11],[.47,.096,.082],[.47,0,0]],12),
limb=loft([[-.5,.72,.8],[-.41,.96,.98],[.1,1,1],[.46,.8,.78],[.5,.63,.68]],8)
function person(x,z,r,id,phase){
 origin(x,z,r)
 let skin=[0xe8b58a,0xc9885f,0xf6cba5][id%3],cloth=[0xae492a,0x23405a,0xc79a54,0x336456,0x763145,0xe9ddcb,0x394053][id%7],pants=id%3?0x263441:0x495976,hair=[0x30231e,0x171b22,0x653c29][id%3]
 let hip=1.006-.023*cos(4*pi*phase)
 place(coat,0,hip-.11,0,1,1,1,cloth)
 C(0,hip+.394,0,.124,.156,.13,skin)
 O(0,hip+.52,.014,.216,.246,.224,skin);O(0,hip+.581,-.017,.226,.172,.238,hair)
 if(size<36){O(0,hip+.506,.125,.043,.05,.053,skin)
 O(0,hip+.475,.112,.051,.009,.016,0x874e3a)
 for(let k of [-1,1]){
 O(.047*k,hip+.564,.111,.046,.012,.017,hair)
 O(k*.098,hip+.57,.02,.042,.094,.088,hair)
 }
 for(let j=-2;j<=2;j++)O(j*.038,hip+.598+.013*sin(id+j),.064,.079,.082+.025*cos(j+id),.085,hair,0,0,-.54)
 }
 if(id%2)O(0,hip+.48,-.084,.255,.32,.146,hair)
 if(id%4===0){O(0,hip+.64,0,.26,.142,.27,cloth);O(0,hip+.624,.124,.22,.028,.16,cloth)}
 if(id===5){
 B(-.233,hip+.15,.047,.044,.434,.043,wood,0,-.216)
 B(-.22,hip-.118,.076,.139,.218,.287,0x72372c)
 }
 if(id%2===0){
 O(0,hip+.125,-.146,.315,.388,.194,0x493631)
 O(0,hip+.081,-.222,.236,.163,.084,0x81533b)
 B(0,hip+.108,-.263,.158,.009,.009,gold)
 O(0,hip+.211,-.224,.059,.036,.014,gold)
 for(let j of [-1,1])B(j*.107,hip+.167,.092,.029,.348,.044,0x473633,0,.036,j*.12)
 }
 for(let j of [-1,1]){
 if(size<36)O(j*.047,hip+.54,.116,.025,.024,.016,ink)
 if(size<36)O(j*.104,hip+.519,.013,.046,.065,.047,skin)
 
 }
 C(0,hip+.34,0,.209,.046,.185,id%2?0xc4ac8e:ink)
 B(0,hip+.077,.116,.008,.325,.009,0x856c56)
 if(id===3||id===5){O(0,hip+.611,-.143,.146,.163,.154,hair);O(0,hip+.468,-.163,.106,.28,.088,hair,0,-.25)}
 if(id===1||id===6)place(coat,0,hip-.31,0,1.14,1.17,1.21,cloth)
 if(id===2)place(cyl,0,hip-.14,0,.438,.33,.34,ink)
 
 function link(x,y,z,Y,Z,w,c){place(limb,x,(y+Y)/2,(z+Z)/2,w,Math.hypot(y-Y,z-Z)+.038,w,c,0,Math.atan2(z-Z,y-Y))}
 for(let s of [-1,1]){
 let t=(phase+(s>0?.5:0))%1,u=Math.max(0,2*t-1),az=t<.5?.289-1.156*t:-.289+.578*u*u*(3-2*u),ay=.082+.083*sin(pi*u)**2
 let d=hip-ay,L=Math.hypot(d,az),f=sqrt(.478**2-L*L/4),ky=(ay+hip)/2+az/L*f,kz=az/2+d/L*f
 sweep(s,pants,[
 [.081,hip+.023,0,.071,.095],[.082,hip-.044,0,.089,.104],
 [.087,hip*.58+ky*.42,kz*.42,.081,.086],[.093,ky+.031,kz,.066,.074],
 [.093,ky,kz,.064,.071],[.093,ky*.65+ay*.35,kz*.65+az*.35,.069,.071],
 [.093,ay+.068,az,.056,.056],[.093,ay-.006,az,.058,.06]])
 place(flat,s*.093,.014,az+.044,.32,.54,1,0xffffff,0,-H,0,shadow)
 O(s*.093,ay-.026,az+.044,.144,.112,.274,ink)
 O(s*.093,ay-.065,az+.044,.147,.034,.277,id%2?0x946746:0xe5e1d3)
 let swing=-az*1.42,elbow=hip+.28-.255*cos(swing-.14),ez=.255*sin(swing-.14),wz=ez+.245*sin(swing+.37),wy=elbow-.245*cos(swing+.37)
 sweep(s,cloth,[
 [.13,hip+.32,0,.046,.067],[.166,hip+.279,0,.069,.081],[.193,hip+.222,ez*.2,.064,.07],
 [.21,elbow+.034,ez*.92,.052,.056],[.212,elbow,ez,.051,.052],
 [.215,.48*elbow+.52*wy,.48*ez+.52*wz,.046,.051],[.215,wy,wz,.041,.044]])
 O(s*.213,wy-.052,wz,.094,.144,.098,skin)
 if(s>0&&id%3===1){B(.257,wy-.34,wz,.16,.29,.32,id%2?0xbb9064:0x57475b)
 B(.339,wy-.347,wz,.005,.042,.107,0xedd7b3)
 for(let j of [-1,1]){C(.241,wy-.13,wz+j*.062,.012,.18,.012,wood);B(.257,wy-.19,wz+j*.154,.163,.024,.01,0x584b40)}}
 }
 origin()
}
const shadowCtx=canvas(128,128),grad=shadowCtx.createRadialGradient(64,64,0,64,64,64)
grad.addColorStop(0,'#22293cac');grad.addColorStop(.47,'#26364a7d');grad.addColorStop(.74,'#34486638');grad.addColorStop(1,'#23335100');shadowCtx.fillStyle=grad;shadowCtx.fillRect(0,0,128,128)
const shadow=new T.MeshBasicMaterial({transparent:true,map:tex(shadowCtx),depthWrite:false}),flat=new T.PlaneGeometry()
