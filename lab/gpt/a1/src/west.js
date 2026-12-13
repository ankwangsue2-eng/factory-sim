'use strict'
const T=THREE,V=T.Vector3,pi=Math.PI,H=pi/2,{sin,cos,sqrt,abs}=Math,
R=new T.WebGLRenderer({antialias:true,alpha:true}),cam=new T.OrthographicCamera(-1,1,1,-1,.1,160),
S=new T.Scene,D=new T.Scene,nav=document.querySelector('nav')
document.body.prepend(R.domElement)
R.outputEncoding=T.sRGBEncoding;R.autoClear=false;R.info.autoReset=false
for(let scene of [S,D]){
 scene.add(new T.HemisphereLight(0xfff6e8,0x777789,.47))
 let l=new T.DirectionalLight(0xffefd9,.65);l.position.set(5,9,-4);scene.add(l)
 let rim=new T.DirectionalLight(0xbcdfff,.23);rim.position.set(-6,3,4);scene.add(rim)
}
let seed=33,rand=()=>((seed=seed*16807%2147483647)/2147483647),scene=S,root=new T.Object3D,
mat=new T.MeshPhongMaterial({shininess:24,specular:0x131313}),basic=new T.MeshBasicMaterial(),
box=new RoundedBoxGeometry(1,1,1,1,.045),orb=new T.SphereGeometry(.5,10,7),cyl=new T.CylinderGeometry(.5,.5,1,12),
batches=new Map(),unit=new T.Object3D,ink=0x212d36,gold=0xc6985e,metal=0x899597,wood=0x91593c,white=0xeee5d3,lit=0xffe2a4
function place(g,x,y,z,w,h,d,col,r=0,a=0,b=0,m=mat){
 let key=g.uuid+m.uuid,q=batches.get(key)
 if(!q)batches.set(key,q={g,m,n:0,ms:[],cs:[]})
 unit.position.set(x,y,z);unit.rotation.set(a,r,b,'YXZ');unit.scale.set(w,h,d);unit.updateMatrix()
 let M=q.ms[q.n]??=new T.Matrix4;M.multiplyMatrices(root.matrix,unit.matrix);q.cs[q.n++]=col
}
function flush(){
 for(let q of batches.values()){
 let o=q.o;if(!o){q.o=o=new T.InstancedMesh(q.g,q.m,q.n);o.frustumCulled=false;scene.add(o)}
 if(scene===S)q.total=q.n;else submit(q,q.n);q.n=0
 }}
let tint=new T.Color
const B=(...p)=>place(box,...p),O=(...p)=>place(orb,...p),C=(...p)=>place(cyl,...p)
function origin(x=0,z=0,r=0){root.position.set(x,0,z);root.rotation.y=r;root.updateMatrix()}
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function tex(ctx){let t=new T.CanvasTexture(ctx.canvas);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
function plane(m,x,y,z,w,h,r=0,a=0){
 let o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(a,r,0,'YXZ');o.applyMatrix4(root.matrix);scene.add(o);return o
}
let atlas=canvas(2048,2048),labels=[],vertices=[],uvs=[]
function mergeLabels(){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 S.add(new T.Mesh(g,new T.MeshBasicMaterial({map:tex(atlas)})))
}
function label(str,x,y,z,w,h,r=0,bg='#203336',fg='#ffe2a6'){
 let c=canvas(512,160);c.fillStyle=bg;c.fillRect(0,0,512,160);c.fillStyle=fg;c.textAlign='center';c.font='bold 95px sans-serif';c.fillText(str,256,113,475)
 let j=labels.push(str)-1,U=j%4*512,W=Math.floor(j/4)*168
 atlas.drawImage(c.canvas,U,W+4)
 for(let [u,v] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
 let p=new V(x+cos(r)*(u-.5)*w,y+h*(v-.5),z-sin(r)*(u-.5)*w).applyMatrix4(root.matrix)
 vertices.push(...p.toArray());uvs.push((U+2+508*u)/2048,1-(W+6+156*(1-v))/2048)
 }
}
const bounds=[264,-47.6,294.6,-13],inside=([x,z])=>x>=264&&x<=294.6&&z>=-47.6&&z<=-13
let floor=canvas(3072,3456),F=floor
F.scale(3072/30.6,3456/34.6);F.translate(-264,47.6)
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
function buildFloor(data,derived){
 let p=data.park
 stalls=p.stalls.filter(s=>s.p[0].every(inside));cols=[...new Map(p.cols.map(c=>[JSON.stringify(c),c])).values()].filter(c=>c.every(inside))
 rect(279.3,-30.3,30.6,34.6,'#536365')
 for(let x=264;x<277;x+=.92)for(let z=-47.6;z<-13;z+=.92){let v=192+rand()*21|0;rect(x+.46,z+.46,.91,.91,'rgb('+v+','+(v-11)+','+(v-30)+')')}
 rect(285.75,-30.3,17.7,34.6,'#526363')
 for(let x of [277.6,283.55]){rect(x,-25.8,.07,25.6,'#ebdeae')}
 for(let z of [-32,-21]){
 F.save();F.translate(280.3,z);poly([[-.15,-1.25],[.15,-1.25],[.15,.25],[.66,.25],[0,1.28],[-.66,.25],[-.15,.25]],'#e6ece3');F.restore()}
 for(let z=-37.8;z<-35;z+=.48)rect(280.5,z,6.2,.25,'#dfe2d7')
 for(let x of [268.75,276.15])rect(x,-37.8,.09,12.3,'#886345')
 for(let z of [-43.9,-31.7])rect(272.45,z,7.45,.09,'#886345')
 for(let z of [-42,-37,-32,-27,-22,-17])pool(272.4,z,6,5,'#fff5daac')
 stalls.forEach(({p:[q],t},i)=>{
 let x=(q[0][0]+q[2][0])/2,z=(q[0][1]+q[2][1])/2,s=x<289?-1:1
 poly(q,t?'#426d86':'#71807d');poly(q,'#e9eee1',.075)
 F.save();F.translate(x+2*s,z);F.rotate(s*H);F.fillStyle='#eeeeda';F.font='bold .36px sans-serif';F.textAlign='center';F.fillText('W '+String(i+1).padStart(2,'0'),0,0);if(t){F.font='1.2px sans-serif';F.fillText('♿',0,1.9)}F.restore()
 B(x-s*2.15,.075,z,.2,.15,1.68,ink);for(let j of [-1,1])B(x-s*2.15,.15,z+j*.57,.205,.02,.24,0xf2bf50)
 if(![1,5,10,12,15].includes(i)){pool(x,z,3.7,1.83,'#101419fc')
 for(let j=0;j<14;j++)rect(x-.09,z+.06,4.28+j*.046,1.86+j*.046,'#0b141d1d')
 for(let m of [-1,1])for(let n of [-1,1])pool(x+m*1.31,z+n*.91,.61,.36,'#0a1019f7')
 ;parked.push([x,z]);car(x,z,s*H,i)}
 })
 for(let z of [-43,-35,-27,-19,-13])for(let x of [280.4,286.8,292])pool(x,z,4.5,3.6,'#bdedeb64')
 for(let z=-45;z<-13;z+=8)for(let x of [280.4,287,292]){pool(x,z,1.4,4,'#faffff55');pool(x,z,.36,2.6,'#ffffff44')}
 for(let i=0;i<450;i++){
 let x=264+rand()*12,z=-47.6+rand()*34
 F.beginPath();F.moveTo(x,z)
 for(let j=0;j<19;j++){x+=rand()*.038;z-=rand()*.037-.009;F.lineTo(x,z)}
 F.lineWidth=.009;F.strokeStyle=i%2?'#fff6dc3b':'#553c2715';F.stroke()
}
 for(let i=0;i<85000;i++)rect(264+rand()*31,-47.6+rand()*35,.01+rand()*.046,.013,rand()<.5?'#090d1814':'#ffffff1a')
 for(let [a,b,k] of derived.walls){
 let [x,z]=a,[u,v]=b
 if(Math.max(x,u)<264||Math.min(x,u)>294.6||Math.max(z,v)<-47.6||Math.min(z,v)>-13)continue
 z=Math.max(-47.6,Math.min(-13,z));v=Math.max(-47.6,Math.min(-13,v));x=Math.max(264,Math.min(294.6,x));u=Math.max(264,Math.min(294.6,u))
 let l=Math.hypot(u-x,v-z);if(l<.005)continue
 walls.push([[x,z],[u,v]])
 let r=Math.atan2(z-v,u-x),X=(x+u)/2,Z=(z+v)/2
 F.save();F.translate(X,Z);F.rotate(-r)
 for(let i=1;i<=24;i++)rect(0,0,l+i*.034,.17+i*.066,'#100f190c')
 F.restore()
 // feathered diagonal penumbra
 for(let j=1;j<=9;j++){let t=j*.046;poly([[x,z],[u,v],[u-t,v+t],[x-t,z+t]],'#15152b08')}
 origin(X,Z,r)
 let warm=k==='lobby'||k==='hall',high=X===276.9&&Z<-30,h=high?3.35:2.85
 B(0,h/2,0,l,h,.16,warm?0xd2b797:0x748189)
 B(0,.14,0,l,.28,.19,ink);B(0,h-.08,0,l,.16,.2,ink)
 B(0,.285,0,l,.035,.205,gold);B(0,h-.22,0,l,.04,.21,lit,0,0,0,basic)
 for(let s of [-1,1])place(panel,0,h/2,s*.091,l,h-.34,1,0xffffff,s>0?0:pi,0,0,wash)
 let n=Math.ceil(l/1.12)
 for(let i=0;i<n;i++)B((i+.5)*l/n-l/2,h/2,0,l/n-.016,h-.62,.176,warm?[0xae9273,0xe2ceb2,0xcbb598][i%3]:0x8a9697)
 if(warm&&l>2.5)for(let i=0;i<l*.31;i+=.115)B(i-l/2+.06,h/2,0,.075,h-.52,.24,wood,0,0,0,timber)
 origin()
 }
 for(let [[x,z],w,dir,a,b] of derived.openings){
 if(!inside([x,z]))continue
 origin(x,z,H-dir)
 let ev=(a+b).includes('EV')&&w<2
 for(let s of [-1,1]){B(s*(w/2-.045),1.28,0,.09,2.56,.26,ink);if(ev)B(s*w*.25,1.16,0,w*.49,2.32,.09,metal)}
 B(0,2.53,0,w,.21,.26,gold)
 if(ev)B(0,2.364,0,w,.139,.26,ink)
 origin()
 }
 cols.forEach((q,i)=>{
 let x=289.3,z=(q[0][1]+q[2][1])/2;pool(x,z,1.55,1.6,'#0a1222dd')
 B(x,2.25,z,.6,4.5,.6,0xb5b9af);B(x,1.88,z,.62,1.23,.62,0x235559);B(x,2.53,z,.63,.075,.63,gold)
 B(x,.42,z,.68,.84,.68,ink)
 for(let j=0;j<4;j++){let r=j*H;label('B5',x+.315*sin(r),2,z+.315*cos(r),.58,.44,r,'#245458');label('W 0'+(i+1),x+.316*sin(r),1.56,z+.316*cos(r),.55,.22,r)}
 for(let y of [.18,.61])B(x,y,z,.69,.1,.69,0xffb638)
 })
 escalator(data.cores.find(c=>c.id==='ESC-W').parts[0].esc)
 decorate()
 plane(new T.MeshBasicMaterial({map:tex(F)}),279.3,0,-30.3,30.6,34.6,0,-H)
 B(279.3,-.34,-30.3,30.64,.67,34.64,ink);B(279.3,-.54,-30.3,30.67,.04,34.67,gold)
}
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
 for(let j=0;j<63;j++){let r=rand()*6.28,d=rand()*.46;O(x+sin(r)*d,.97+rand()*.54-d,z+cos(r)*d,.14,.86,.072,[0x214637,0x407053,0x698855,0x9eaf57][j%4],r,d*2.4)}
}
function decorate(){
 // W2 return flight and service core
 for(let j=0;j<2;j++)for(let i=0;i<14;i++){
 let z=j?-37.34+i*.34:-32.92-i*.34,y=(j*14+i+1)*4.5/28,x=265.13+j*1.78
 B(x,y-.106,z,1.61,.212,.343,0x98958a);B(x,y,z,1.56,.014,.042,white)
 if(i%2===0)C(x+.77,y+.44,z,.047,.88,.047,ink)
 }
 B(266.02,2.15,-38.2,3.47,.2,1.36,metal)
 for(let j=0;j<2;j++){
 let x=265.9+j*1.78
 for(let h of [2.085,1.68])B(x,h+j*2.25,-35.13,.08,.082,5.22,ink,0,j?-.442:.442)
 }
 // Visible EV thresholds and call panel
 B(269.25,.013,-28.22,1.81,.024,.31,metal)
 B(270.29,1.2,-28.137,.164,.49,.08,ink)
 for(let y of [1.12,1.28])C(270.29,y,-28.19,.075,.031,.075,lit,0,H,0,basic)
 label('W2   /   B5',269.25,2.24,-28.16,1.04,.22,pi)
 
 for(let z of [-40.05,-37.93,-35.64,-33.38]){
 B(268.2,2.16,z,.19,.76,.17,0x4c3929)
 B(268.31,2.16,z,.1,.58,.122,lit,0,0,0,basic)
 pool(268.47,z,1.7,1.26,'#ffcb785a')
 }
 for(let z of [-42.45,-31.84,-25,-18]){
 B(277.045,1.12,z,.15,1.87,1.19,ink)
 for(let j=0;j<16;j++)B(277.144,.38+j*.096,z,.09,.04,1.09,metal)
 B(277.13,2,z,.04,.051,1.13,gold)
 }
 for(let z of [-42.5,-32.45,-24,-16]){
 B(277.75,2.74,z,1.78,.115,.124,ink)
 B(278.46,2.71,z,.26,.18,3.06,ink);B(278.46,2.63,z,.269,.086,2.93,0xe3ffff,0,0,0,basic)
 pool(278.5,z,1.43,3.75,'#e4ffff6a')
 }
 for(let z of [-41.1,-33.03]){
 B(277.21,.61,z,.39,1.22,.68,0xa3332a);label('소 화 기',277.411,.82,z,.55,.24,H,'#922e24','#fff8de')
 C(277.3,1.27,z,.129,.11,.129,0xe94a21)
 }
 for(let z of [-43.31,-31.85]){
 B(272.52,.008,z,2.74,.016,.75,0x68574b)
 for(let j=0;j<14;j++)B(272.52,.02,z-.33+j*.05,2.7,.008,.012,0x957959)
 }
 for(let [x,z,r] of [[268.205,-38.81,H],[276.61,-39.98,-H],[276.65,-33.61,-H]]){
 origin(x,z,r)
 B(0,1.49,0,1.18,1.62,.16,ink);B(0,1.49,.086,1.09,1.55,.031,gold)
 B(0,1.49,.108,1.03,1.49,.025,ink)
 label('B5   /   W',0,1.98,.124,.9,.32)
 for(let [j,str] of ['ESCALATOR   ↑','LIFT     /     W2','PARKING    →'].entries())label(str,0,1.64-j*.25,.125,.92,.193,0,'#203336','#fff8eb')
 origin()
 }
 for(let z of [-39.15,-34.23]){
 pool(269.26,z,1.33,2.18,'#21181494')
 for(let s of [-1,1]){B(269.04,.72,z+s*.91,.72,.055,.055,gold);C(269.33,.61,z+s*.91,.046,.22,.046,gold)}
 }
 for(let z of [-30,-16]){
 for(let i=0;i<10;i++)rect(282.91,z-.52+i*.108,.55,.047,'#d3d9c3')
 }
 
 for(let [x,z] of [[268.78,-40.65],[268.8,-32],[275.97,-43.66],[276,-32.05],[277.65,-38.88],[277.65,-34.15]])plant(x,z)
 for(let s of [-1,1]){
 let z=-36.5+s*1.61
 B(277.05,1.55,z,.52,3.1,.29,0x584438);B(277.326,1.55,z,.045,3,.042,lit,0,0,0,basic)
 B(276.9,1.22,z-s*.25,.05,2.44,.47,0x789394)
 }
 B(277.1,2.98,-36.5,.62,.88,3.52,ink)
 label('W E S T    /    서 로비',277.42,2.98,-36.5,3.34,.66,H)
 B(277.65,2.59,-36.5,1.9,.13,4,0x453931);B(278.59,2.59,-36.5,.025,.055,3.95,lit,0,0,0,basic)
 label('B5',277.04,1.75,-40,2,1.16,H)
 label('B4    ↑    ESC',268.14,1.53,-36.8,1.91,.43,H)
 for(let z of [-39.15,-34.23]){
 pool(269.12,z,1.1,1.75,'#251920cc')
 for(let s of [-1,1])B(269.03,.21,z+s*.8,.61,.42,.08,ink)
 for(let i=0;i<6;i++)B(268.7+i*.12,.46,z,.108,.085,2.01,wood)
 B(268.67,.77,z,.1,.45,2,wood)
 }
 for(let z of [-39.7,-33.35])for(let x of [278.3,282.92]){
 C(x,.43,z,.18,.86,.18,ink);C(x,.76,z,.19,.11,.19,gold);C(x,.035,z,.32,.07,.32,metal);pool(x,z,.56,.56,'#101424ab')
 }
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
function car(x,z,r,i){
 origin(x,z,r)
 let c=[0xefece3,0x456889,0x904133,0x1c3446,0xc0c6c6,0x597163,0xd9c7b5][i%7],h=i%3===0?1.145:i%3===1?.927:1
 for(let [g,col] of [[bodyGeo,c],[glassGeo,0x263d4c],[roofGeo,c]])place(g,0,0,0,1,h,1,col,0,0,0,paint)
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
 for(let j=0;j<3;j++)B(s*1.053,.327,k*1.31,.02,.338,.032,0xb8c0c0,0,j*pi/3)
 B(s*.644,1.115*h,k*1.141-.178,.097,.73*h,.12,c,0,-k*.70,s*.22)
 }
 B(s*.949,.305,0,.046,.077,1.91,ink)
 B(s*.829,.86*h,-.14,.054,.041,2.29,metal)
 B(s*.778,1.114*h,-.14,.072,.55*h,.1,ink,0,0,s*.22)
 B(s*.846,.906*h,.76,.24,.065,.07,ink);O(s*.94,.92*h,.76,.26,.14,.19,c)
 for(let k of [-.68,.19])B(s*.95,.74*h,k,.043,.038,.16,metal)
 B(0,.44,s*2.155,.94,.26,.08,ink);B(0,.43,s*2.201,.43,.115,.02,white)
 }
 origin()
}
const coat=loft([[0,0,0],[.02,.172,.116],[.16,.146,.101],[.35,.178,.124],[.424,.187,.11],[.47,.096,.082],[.47,0,0]],12),
limb=loft([[-.5,.72,.8],[-.41,.96,.98],[.1,1,1],[.46,.8,.78],[.5,.63,.68]],8)
function person(x,z,r,id,phase){
 origin(x,z,r)
 let skin=[0xe8b58a,0xc9885f,0xf6cba5][id%3],cloth=[0xcc6039,0x294b62,0xdfb361,0x497962,0x802d46,0xe5d7be,0x394053][id%7],pants=id%3?0x263441:0x495976,hair=[0x30231e,0x171b22,0x653c29][id%3]
 let hip=.895+.022*cos(4*pi*phase)
 place(coat,0,hip-.11,0,1,1,1,cloth)
 C(0,hip+.39,0,.13,.145,.13,skin)
 O(0,hip+.535,.014,.223,.264,.228,skin);O(0,hip+.593,-.014,.247,.204,.252,hair)
 if(id%2)O(0,hip+.48,-.084,.255,.32,.146,hair)
 if(id%4===0){O(0,hip+.64,0,.26,.142,.27,cloth);O(0,hip+.624,.124,.22,.028,.16,cloth)}
 if(id===5){
 B(-.233,hip+.15,.047,.044,.434,.043,wood,0,-.216)
 B(-.22,hip-.118,.076,.139,.218,.287,0x72372c)
 }
 if(id%2===0){
 B(0,hip+.125,-.143,.306,.341,.139,0x493631)
 B(0,hip+.081,-.222,.236,.143,.046,0x81533b)
 for(let j of [-1,1])B(j*.107,hip+.167,.092,.029,.348,.044,0x473633,0,.036,j*.12)
 }
 for(let j of [-1,1]){
 O(j*.047,hip+.537,.118,.021,.021,.016,ink)
 O(j*.104,hip+.519,.013,.046,.065,.047,skin)
 O(j*.203,hip+.279,0,.137,.135,.13,cloth)
 }
 C(0,hip+.347,0,.229,.073,.205,id%2?0xffddab:ink)
 B(0,hip+.077,.116,.013,.325,.014,0xe4cb9d)
 if(id===3||id===5){O(0,hip+.611,-.143,.146,.163,.154,hair);O(0,hip+.468,-.163,.106,.28,.088,hair,0,-.25)}
 if(id===1||id===6)place(coat,0,hip-.31,0,1.14,1.17,1.21,cloth)
 if(id===2)place(cyl,0,hip-.14,0,.438,.33,.34,ink)
 
 function link(x,y,z,Y,Z,w,c){place(limb,x,(y+Y)/2,(z+Z)/2,w,Math.hypot(y-Y,z-Z)+.038,w,c,0,Math.atan2(z-Z,y-Y))}
 for(let s of [-1,1]){
 let t=(phase+(s>0?.5:0))%1,u=Math.max(0,2*t-1),az=t<.5?.289-1.156*t:-.289+.578*u*u*(3-2*u),ay=.082+.135*sin(pi*u)**2
 let d=hip-ay,L=Math.hypot(d,az),f=sqrt(.451**2-L*L/4),ky=(ay+hip)/2+az/L*f,kz=az/2+d/L*f
 link(s*.093,hip,0,ky,kz,.088,pants);link(s*.093,ky,kz,ay,az,.071,pants)
 place(flat,s*.093,.014,az+.044,.32,.54,1,0xffffff,0,-H,0,shadow)
 O(s*.093,ay-.026,az+.044,.144,.112,.274,ink)
 let elbow=hip+.047,ez=-az*.56,wz=-az+.072,wy=hip-.193+.12*abs(az)
 link(s*.205,hip+.28,0,elbow,ez,.066,cloth);link(s*.213,elbow,ez,wy,wz,.052,cloth);O(s*.213,wy-.052,wz,.094,.144,.098,skin)
 if(s>0&&id%3===1){B(.257,wy-.34,wz,.16,.29,.32,0xbe8652);for(let j of [-1,1])C(.241,wy-.13,wz+j*.062,.014,.18,.014,wood)}
 }
 origin()
}
const shadowCtx=canvas(128,128),grad=shadowCtx.createRadialGradient(64,64,0,64,64,64)
grad.addColorStop(0,'#11132194');grad.addColorStop(.42,'#12142443');grad.addColorStop(1,'#10102000');shadowCtx.fillStyle=grad;shadowCtx.fillRect(0,0,128,128)
const shadow=new T.MeshBasicMaterial({transparent:true,map:tex(shadowCtx),depthWrite:false}),flat=new T.PlaneGeometry()
function animate(t){
 let Z=-44+(t*2.4+9)%28
 car(280.35,Z,0,8)
 for(let s of [-1,1])for(let k of [-1,1])place(flat,280.35+s*.91,.016,Z+1.31*k,.84,1.26,1,0xffffff,0,-H,0,shadow)
 place(flat,280.35,.012,Z,4.12,7.5,1,0xffffff,0,-H,0,shadow)
 walks=[[270.24,-41.4,8,0],[271.72,-33,8,pi],[273.36,-42,9,0],[274.78,-32.7,9,pi],[270.96,-40,7,0],[275.53,-41.72,8,0],[272.65,-33,8,pi],[274.01,-41.6,8,0]]
 walks.forEach(([x,z,l,r],i)=>{
 let a=(t*1.156+i*3.74+4.68)%(2*l),b=Math.min(a,2*l-a)
 z+=cos(r)*b
 person(x,z,r+(a>l?pi:0),i,(a>l?a-l:a)/1.156)
 place(flat,x-.196,.01,z+.186,.79,1.46,1,0xffffff,-.77,-H,0,shadow)
 })
 flush()
}
buildFloor(window.DEPT_FLOORS.B5,DERIVED);mergeLabels();flush();const baked=batches;batches=new Map;scene=D
const staticBatches=baked,frustum=new T.Frustum,projection=new T.Matrix4,sphere=new T.Sphere
const reductions=new Map([[orb,new T.SphereGeometry(.5,6,4)],[cyl,new T.CylinderGeometry(.5,.5,1,7)]])
function submit(q,total){
 let o=q.o;o.geometry=size>17?(reductions.get(q.g)||q.g):q.g
 if(!q.g.boundingSphere)q.g.computeBoundingSphere()
 let n=0
 for(let i=0;i<total;i++){
 sphere.copy(q.g.boundingSphere).applyMatrix4(q.ms[i])
 if(!frustum.intersectsSphere(sphere))continue
 o.setMatrixAt(n,q.ms[i]);o.setColorAt(n++,tint.set(q.cs[i]))
 }
 o.count=n;o.visible=n>0
 o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true
}
const views=[[284,-31,22,.74,.81,1],[273,-37,14,.55,.93,1],[272,-37,8.6,.84,.62,1],[272.5,-20.5,13,-1.06,.86,2],[271.72,-36.98,5.4,.79,.63,.86],[279.3,-30.3,39,.72,.84,1]]
let target=new V,angle,pitch,size,dirty=true,view=0,rt,base={},paused=false,clock=0,last=0,fps=0,n=0,prev=0
const bg=new T.Scene,copy=new T.ShaderMaterial({uniforms:{col:{value:null},dep:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D col,dep;void main(){gl_FragColor=linearToOutputTexel(texture2D(col,v));gl_FragDepth=texture2D(dep,v).x;}'})
bg.add(new T.Mesh(new T.PlaneGeometry(2,2),copy));const screen=new T.Camera
function resize(){
 let w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,1.5,1700/w)
 R.setPixelRatio(d);R.setSize(w,h);let a=R.domElement.width,b=R.domElement.height
 rt?.dispose();rt=new T.WebGLRenderTarget(a,b,{depthTexture:new T.DepthTexture(a,b),samples:2});rt.texture.encoding=T.sRGBEncoding
 copy.uniforms.col.value=rt.texture;copy.uniforms.dep.value=rt.depthTexture;dirty=true
}
function select(i){
 view=i;let [x,z,s,a,p,y]=views[i];target.set(x,y,z);angle=a;pitch=p;size=s*Math.max(1,1.45*innerHeight/innerWidth);dirty=true
 Array.from(nav.children).forEach((b,j)=>b.classList.toggle('on',i===j))
}
function draw(t){
 let I=R.info
 if(dirty){
 let w=size*innerWidth/innerHeight
 Object.assign(cam,{left:-w/2,right:w/2,top:size/2,bottom:-size/2});cam.updateProjectionMatrix()
 cam.position.set(sin(angle)*cos(pitch),sin(pitch),cos(angle)*cos(pitch)).multiplyScalar(80).add(target);cam.lookAt(target)
 cam.updateMatrixWorld();frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));for(let q of staticBatches.values())submit(q,q.total);I.reset();R.setRenderTarget(rt);R.clear();R.render(S,cam);base={...I.render};R.setRenderTarget(null);dirty=false
 }
 animate(t);I.reset();R.clear();R.render(bg,screen);R.render(D,cam)
 meter.textContent=(fps||'—')+' FPS   '+(base.triangles+I.render.triangles)+' △   '+(base.calls+I.render.calls)+' calls'
}
function tick(now){
 if(!paused){if(last)clock+=Math.min(.5,(now-last)/1000);n++}last=now
 if(!paused&&now-prev>=1000){fps=Math.round(1000*n/(now-prev));prev=now;n=0}
 if(!paused||dirty)draw(clock);requestAnimationFrame(tick)
}
'주차장 서 로비근접 에스컬레이터 인물 전체 Ⅱ'.split(' ').forEach((s,i)=>{let b=document.createElement('button');b.textContent=i===1?'서 로비':s;b.onclick=()=>{if(i<6)select(i);else{paused=!paused;b.textContent=paused?'▶':'Ⅱ'}};nav.append(b)})
let el=R.domElement,dist=0
el.addEventListener('touchmove',e=>{
 if(e.touches.length===2){let [a,b]=e.touches,l=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
 if(dist){size=Math.min(90,Math.max(3,size*dist/l));dirty=true}dist=l}
},{passive:true})
el.ontouchend=()=>dist=0
el.onpointerdown=e=>el.setPointerCapture(e.pointerId);el.oncontextmenu=e=>e.preventDefault()
el.onpointermove=e=>{if(dist||!el.hasPointerCapture(e.pointerId))return
if(e.buttons===2||e.shiftKey){let dx=e.movementX*size/innerHeight,dz=e.movementY*size/innerHeight/sin(pitch);target.x-=dx*cos(angle)+dz*sin(angle);target.z+=dx*sin(angle)-dz*cos(angle)}
else{angle-=e.movementX*.008;pitch=Math.min(1.54,Math.max(.2,pitch+e.movementY*.007))}dirty=true}
el.onwheel=e=>{size=Math.max(3,Math.min(90,size*Math.exp(e.deltaY*.001)));dirty=true}
onresize=resize;resize();select(0);requestAnimationFrame(tick)
