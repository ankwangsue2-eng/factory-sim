let layer='',ceiling=false,testDoors=false,people=[],doors=[],stairs=[],ramps=[],escalators=[],floorParts=[],slots=[],pillars=[]
const F=canvas(4096,4096),glass=new T.MeshPhongMaterial({transparent:true,opacity:.35,depthWrite:false,specular:0xeeeeee})
const dims=q=>{const xs=q.map(p=>p[0]),zs=q.map(p=>p[1]),x=Math.min(...xs),z=Math.min(...zs),w=Math.max(...xs)-x,d=Math.max(...zs)-z;return [x+w/2,z+d/2,w,d]}
function bakeText(x,z,r,msg,h,w,color='#fdf1cb'){
 F.save();F.translate(x,z);F.rotate(-r);F.font='bold '+h+'px Pretendard';F.textAlign='center';F.textBaseline='middle';F.fillStyle=color;F.fillText(msg,0,0,w);F.restore()
}
function flatMap(data,derived){
 const [x,z,w,d]=dims(data.plate[0][0])
 F.scale(4096/w,4096/d);F.translate(w/2-x,d/2-z)
 let colors={base:'#666868',parking:'#757472',lobby:'#e8e3da',hall:'#dedad2',ev:'#515965',stair:'#66737c',staff:'#9ba5a9',wc:'#CFC8BC',vest:'#aba9a2',esc:'#928677',mech:'#858d92',shaft:'#394752',corr:'#A9A7A0',island:'#99a5a2'}
 for(let [id,k,tris] of derived.surfaces){
 F.save();F.beginPath()
 for(let [a,b,c] of tris){F.moveTo(...a);F.lineTo(...b);F.lineTo(...c);F.closePath()}
 F.fillStyle=colors[k]||'#999';F.fill();F.clip()
 if(['wc','hall','staff','vest','mech'].includes(k)){
 let [X,Z,W,D]=dims(tris.flat()),u=k==='wc'?.6:.86
 for(let i=X-W/2;i<X+W/2;i+=u)for(let j=Z-D/2;j<Z+D/2;j+=u)rect(i+u/2,j+u/2,u-.022,u-.022,rand()>.5?'#fff9d924':'#59413611')
 for(let i=X-W/2;i<X+W/2;i+=u)rect(i,Z,.018,D,'#52474163')
 for(let j=Z-D/2;j<Z+D/2;j+=u)rect(X,j,W,.018,'#52474163')
 if(k==='lobby'||k==='hall')pool(X,Z,W*.8,D*.8,'#fff8d683')
 }
 F.restore();floorParts.push([id,k,tris.length])
 }
 exhibit(x,z,w,d)
 plane(new T.MeshBasicMaterial({map:tex(F)}),x,0,z,w,d,0,-H)
}
function buildWall(w,i){
 let {cx:x,cz:z,dx,dz,length_m:l,thick_m:t,height_m:h}=w,r=Math.atan2(-dz,dx),warm=SPEC.doors.some(q=>q.type==='auto'&&Math.hypot(q.x-x,q.z-z)<8)
 origin(x,z,r);layer='walls'
 let matrix=B(0,h/2,0,l,h,t,new T.Color(warm?0xcfc8bc:h>2?0xede8df:0xc3c2bb).multiplyScalar(.96+.08*(i*19%41)/40))
 walls.push({i,matrix})
 layer='';B(0,h-.041,0,l,.082,t+.003,0x6a645c)
 layer='fine'
 B(0,.088,0,l,.176,t+.006,0x3c4447)
 if(!warm&&h===1.2&&l>6)B(0,.34,0,l,.30,t+.009,plum)
 B(0,h-.124,0,l,.028,t+.007,warm?gold:metal)
 for(let s of [-1,1])place(panel,0,h/2,s*(t/2+.002),l,h-.18,1,0xffffff,s>0?0:pi,0,0,wash)
 if(warm&&l>1.4){
 for(let j=.11;j<l-.05;j+=.97)B(j-l/2,h/2,0,.018,h-.28,t+.009,0x785840)
 for(let j=.07;j<Math.min(l*.26,1.8);j+=.116)B(j-l/2,h/2,0,.068,h-.28,t+.024,wood,0,0,0,timber)
 }
 layer='';origin();F.save();F.translate(x,z);F.rotate(-r)
 for(let j=1;j<=14;j++)rect(0,0,l+j*.048,t+j*.112,'#222c4215')
 F.restore()
 for(let j=1;j<=9;j++){
 let k=h*.058*j,A=dx*l/2,Bz=dz*l/2
 poly([[x-A,z-Bz],[x+A,z+Bz],[x+A-k,z+Bz+.81*k],[x-A-k,z-Bz+.81*k]],'#303a5210')
 }
}
function chooseSwing(o){
 const a=o.w-.105
 let best=Infinity,near=SPEC.walls.filter(w=>Math.hypot(w.cx-o.x,w.cz-o.z)<w.length_m/2+o.w+1)
 for(let hinge of [-1,1])for(let sign of [1,-1]){
 let cost=0
 for(let j=0;j<=18;j++)for(let k=0;k<=17;k++){
 let theta=sign*j*pi/36,u=hinge*a*(.5-k/17*cos(theta)),v=k/17*a*sin(theta)
 let x=o.x+u*cos(o.r)+v*sin(o.r),z=o.z+v*cos(o.r)-u*sin(o.r)
 for(let w of near){
 let dx=x-w.cx,dz=z-w.cz
 if(abs(dx*w.dx+dz*w.dz)<w.length_m/2+.04&&abs(dx*w.dz-dz*w.dx)<w.thick_m/2+.04)cost+=1000
 }
 for(let q of SPEC.doors)if(q.x!==o.x||q.z!==o.z)if(Math.hypot(q.x-x,q.z-z)<1.06)cost+=1
 }
 if(cost<best){best=cost;o.hinge=hinge;o.sign=sign}
 }
 o.penalty=best
}
function entrance(q,i){
 let {x,z,width_m:w,dir:[a,b],type:k}=q,r=Math.atan2(-b,a)
 origin(x,z,r)
 let h=['wc','open'].includes(k)?.008:2.32
 let m=B(0,h/2+(h<.1?0:h/2-.046),0,w,h<.1?.008:.092,.164,h<.1?0xc9bea4:ink)
 let o={i,x,z,r,w,k,m,between:q.between,open:0,manual:false,slide:k==='wc'&&/장애인|다목적/.test(q.between.join())}
 if(["fire","staff"].includes(k))chooseSwing(o);doors.push(o)
 if(!['open','wc'].includes(k)){
 for(let s of [-1,1])B(s*(w/2-.034),1.133,0,.068,2.266,.15,k==='ev'?metal:ink)
 if(k==='fire'&&q.between.includes('계단'))sign('S1','',0,.117,0,true)
 if(k==='staff'){
 B(w/2+.19,1.36,0,.029,.34,.195,metal)
 sign('S16','관계자 외 출입금지',w/2+.19,.118)
 sign('S6',q.between[0].slice(0,8),w/2+.19,-.118,pi)
 }
 if(k==='auto'&&q.between[0].includes('홀'))hanging('S4','엘리베이터',0,0,0)
 for(let j of [-1,1]){
 if(k==='ev'){
 B(w/2+.165,1.43,0,.043,.572,.207,metal);sign('S5','B5',w/2+.167,j*.12,j===1?0:pi)
 for(let n of [-1,1])B(n*(w*.5-.018),1.09,.0,.03,2.173,.201,gold)
 }
 if(k==='staff'||k==='ev'){
 B(w/2-.059,1.18,j*.112,.122,.315,.09,ink)
 C(w/2-.059,1.19,j*.166,.069,.023,.069,k==='ev'?gold:0xf4e6cf,0,H,0,basic)
 }
 }
 if(k==='auto'){
 B(0,2.329,0,w+.14,.07,.27,metal)
 B(0,2.18,0,.28,.091,.204,metal)
 for(let j of [-1,1]){B(0,.012,j*.8,w-.16,.022,1.27,0x544a40)
 for(let t=0;t<10;t++)B(0,.026,j*(.26+t*.118),w-.23,.008,.018,0x86796a)}
 }
 }
 origin()
}
function leaves(o,p){
 let {k,x,z,w,r}=o
 o.leaves=[]
 if(k==='open'||k==='wc')return
 origin(x,z,r)
 if(k==='auto'||k==='ev'){
 for(let s of [-1,1]){
 let auto=k==='auto',a=(w/2-.029)*(auto?1:1-p*.985),u=s*(auto?w*.25+p*w*.5:w*.5-.016-a*.5),off=auto?.158:.035
 o.leaves.push(B(u,1.114,off,a,2.212,.042,auto?0xbcc6c4:0x929c9f,0,0,0,auto?glass:mat))
 for(let j of [-1,1])B(u+j*Math.max(0,a/2-.021),1.115,off,.042,2.216,.061,ink)
 if(auto){B(u,1.11,off,a,.085,.058,0xffde99);B(u,.115,off,a,.19,.059,metal)}
 else B(u,.12,off,a,.12,.054,0x434e52)
 }
 }else{
 let a=w-.105
 if(o.slide)root.position.add(new V(cos(r)*p*w,0,-sin(r)*p*w))
 else {let u=new V(o.hinge*a/2,0,0).applyMatrix4(root.matrix);root.rotation.y=r+o.hinge*o.sign*p*H;root.position.copy(u).add(new V(-o.hinge*a/2,0,0).applyAxisAngle(new V(0,1,0),root.rotation.y))}
 root.updateMatrix()
 let c=k==='fire'?0x59615e:walnut
 o.leaves.push(B(0,1.115,0,a,2.215,.064,c))
 if(k==='fire'){for(let j of [-1,1])movingMark('S18','방화문',-.28,.12,j*.038,.28,.004,j===1?0:pi);B(0,1.06,0,a*.84,.094,.151,metal);B(0,1.79,0,.286,.407,.077,ink)}
 if(k==='staff')B(0,1.65,0,a*.52,.28,.072,gold)
 if(k==='wc')B(0,.27,0,a,.37,.072,metal)
 B(-o.hinge*(a/2-.166),1.01,0,.205,.049,.23,gold)
 }
 origin()
}
function ramp(data){
 for(let r of data.park.rampList){
 let positions=[],idx=[]
 r.pts.forEach(([x,z,y],i)=>{
 let a=r.pts[Math.max(0,i-1)],b=r.pts[Math.min(i+1,r.pts.length-1)],th=Math.atan2(b[0]-a[0],b[1]-a[1])
 for(let s of [-1,1])positions.push(x+s*cos(th)*r.w/2,y-data.y+.018,z-s*sin(th)*r.w/2)
 if(i){let j=i*2;idx.push(j-2,j-1,j,j-1,j+1,j)
 let dx=x-a[0],dz=z-a[1],dy=y-a[2],l=Math.hypot(dx,dz,dy),rot=Math.atan2(dx,dz),tilt=-Math.asin(dy/l)
 for(let s of [-1,1])for(let [dh,c] of [[.07,0xc7ac6a],[.18,ink]])
 B(x-dx/2+s*cos(rot)*(r.w/2-.16),y-data.y-dy/2+dh,z-dz/2-s*sin(rot)*(r.w/2-.16),.19,.14,l+.04,c,rot,tilt)
 if(i%8===3){
 let u=x-dx/2,v=z-dz/2
 for(let j of [-1,1])B(u+.67*j*cos(rot),y-data.y-dy/2+.072,v-.67*j*sin(rot),.166,.042,1.95,0xffd78b,rot-j*.78,tilt)
 }
 if(i%2===0)B(x-dx/2,y-data.y-dy/2+.035,z-dz/2,.127,.018,l*.81,white,rot,tilt)
 }}
 )
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(idx);g.computeVertexNormals()
 let mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:0x576669,side:T.DoubleSide}));S.add(mesh);ramps.push(mesh)
 }}
function core(part){
 if(part.esc){escalators.push(part.esc.id);escalator(part.esc)}
 if(part.k!=='stair')return
 let [x,z,w,d]=dims(part.p[0][0]),l=Math.max(w,d),b=Math.min(w,d),r=w>d?H:0
 let q=SPEC.doors.filter(q=>q.between[0]==='계단').sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0]
 if((q.x-x)*sin(r)+(q.z-z)*cos(r)>0)r+=pi
 origin(x,z,r);stairs.push(part)
 let run=l-3.4
 for(let j=0;j<2;j++){
 let X=(j?1:-1)*b*.211
 for(let i=0;i<14;i++){
 let y=(j*14+i+1)*4.5/28,t=((i+.5)/14-.5)*run*(j?-1:1)
 B(X,y-.096,t,b*.348,.192,run/14+.002,0xcfc8bc)
 layer='fine';B(X,y,t-run/28+.015,b*.348,.014,.03,white)
 if(i%2===0)C(X*.2,y+.42,t,.042,.84,.042,ink);layer=''
 }
 B(X*.2,2.046+j*2.25,0,.068,.063,Math.hypot(run,2.25),ink,0,(j?1:-1)*Math.atan2(2.25,run))
 }
 B(0,2.15,l/2-.92,b-.35,.2,1.84,metal);origin()
}
function parking(p){
 for(let [[x,z],[X,Z]] of p.oneway){
 let r=Math.atan2(X-x,Z-z),l=Math.hypot(X-x,Z-z)
 for(let t=4;t<l;t+=7.8){
 let u=x+t*sin(r),v=z+t*cos(r)
 F.save();F.translate(u,v);F.rotate(-r);pool(0,0,4.6,3.65,'#ecf3ff76');pool(0,0,.61,3.31,'#edf5ff6a');pool(-2.95,2.87,2.85,3.85,'#232c425b')
 if(t%15.6<7)poly([[-.17,-1.45],[.17,-1.45],[.17,.26],[.79,.26],[0,1.45],[-.79,.26],[-.17,.26]],'#eff2dc')
 for(let k of [-1,1]){rect(k*1.05,0,.125,7.74,'#332d300c');rect(k*1.19,0,.046,7.74,'#25273809')}
 rect(2.02,-1.45,.48,1.07,'#404747');for(let j=0;j<9;j++)rect(2.02,-1.92+.113*j,.45,.042,'#a7b3b2')
 F.restore();origin(u,v,r)
 layer='services';B(0,4.02,0,.18,.092,3.82,ink);B(0,3.969,0,.145,.03,3.71,0xf1ffff,0,0,0,basic)
 for(let j of [-1,1])C(0,4.285,j*1.55,.028,.43,.028,metal)
 layer='services';C(1,4.14,0,.105,Math.min(7.8,2*(l-t)),.105,0xe4e1db,0,H)
 C(1,4,0,.058,.27,.058,metal);C(1,3.855,0,.156,.039,.156,0xd6d3cc)
 origin();layer=''
 }
 }
 for(let [i,s] of p.stalls.entries()){
 let q=s.p[0],[x,z,w,d]=dims(q),long=w>d,best=1e5,r=0
 for(let [[a,b],[u,v]] of p.oneway){
 let dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))),X=a+t*dx-x,Z=b+t*dz-z,dist=Math.hypot(X,Z)
 if(dist<best){best=dist;r=long?(X<0?-H:H):(Z<0?pi:0)}}
 slots.push({q,r,x,z});poly(q,({'장애인':'#3a5f8f','경차':'#99988c','임산부':'#a98e93','전기차':'#8c918d'})[s.t]||'#898e90')
 poly(q,s.t==='전기차'?'#5e8f76':'#F2F0EAcc',.08)
 let L=Math.max(w,d),W=Math.min(w,d)
 label(String(i+1).padStart(3,'0'),x+sin(r)*(L/2-.334),.013,z+cos(r)*(L/2-.334),.998,.396,r,'#384a4e','#fff0d1',true)
 if(['장애인','전기차'].includes(s.t)){F.save();F.translate(x,z);F.rotate(-r);icon(F,s.t==='장애인'?'♿':'EV',0,0,1,s.t==='장애인'?'#fff':'#435849');F.restore()}
 else if(s.t)bakeText(x,z,r,s.t,.35,W*.82)
 origin(x,z,r);layer='fine';B(0,.068,-L/2+.46,1.56,.136,.183,ink)
 for(let j of [-1,1])B(j*.54,.14,-L/2+.46,.23,.014,.19,0xffc354)
 if(s.t==='전기차'){B(0,.67,-L/2+.147,.38,1.34,.238,white);B(0,1.02,-L/2+.278,.29,.33,.044,ink)}
 layer='';origin()
 if(i%7!==1&&i%5!==0&&L>=4.45&&W>=2.12){
 let shift=s.t==='전기차'?.12:0
 let X=x+sin(r)*shift,Z=z+cos(r)*shift
 parked.push([X,Z,r]);car(X,Z,r,i)
 for(let j=0;j<5;j++)shadeStrip(X-j*.113,Z+.084*j,1.63,3.81,r,'#17243a08')
 F.save();F.translate(X,Z);F.rotate(-r)
 for(let j=0;j<13;j++)rect(-.07,.04,1.89+j*.046,4.19+j*.046,'#17223626')
 F.restore()
 }}
 for(let [i,c] of cols.entries()){
 let [x,z,w,d]=dims(c)
 pool(x,z,2.8,2.8,'#0e1521f7');pool(x,z,1.15,1.15,'#07101dcc')
 pillars.push(B(x,2.25,z,w,4.5,d,0xede8df));B(x,.075,z,w+.015,.15,d+.015,charcoal)
 B(x,1.85,z,w+.008,.45,d+.008,plum);B(x,4.491,z,w+.001,.018,d+.001,0x6a645c)
 if(Math.abs(z+59.7)<1||x<267||x>336)for(let j of [-1,1])for(let k of [-1,1])B(x+j*w/2,.45,z+k*d/2,.075,.9,.075,0x5e5953)
 let nearby=slots.find(o=>Math.hypot(o.x-x,o.z-z)<3.65&&['장애인','전기차'].includes(stalls[slots.indexOf(o)].t))
 if(nearby)sign('S12',stalls[slots.indexOf(nearby)].t==='장애인'?'♿':'EV',x+(nearby.x<x?-1:1)*(w/2+.027),z,nearby.x<x?-H:H)
 for(let j=0;j<4;j++){
 let r=j*H,D=(j%2?w:d)/2+.014,area=z<-49?'N':z>15?'S':x<300?'W':'E'
 sign('S7',area+' '+String(i+1).padStart(2,'0'),x+sin(r)*D,z+cos(r)*D,r)
 }
 for(let j=0;j<12;j++)poly([[x-.3,z-.3],[x+.3,z-.3],[x+.3-j*.17,z+.3+j*.14],[x-.3-j*.17,z+.3+j*.14]],'#35405614')
 if(i%3===0){layer='fine';B(x,3.12,z+.458,.09,.084,.4,metal);B(x,3.015,z+.64,.24,.214,.466,white,0,.34);C(x,2.924,z+.87,.148,.09,.148,ink,0,H+.34);layer=''}
 }
 for(let q of p.moto)poly(q[0],'#d5b55b',.065)
}
function lobby(){
 for(let side of [1,-1]){
 let X=x=>300+side*(x-300)
 tileDetail(X(272.45),-37.8,8.84,13.52)
 for(let t of [-41.95,-34.9])pool(X(272.4),t,3.4,3.95,'#fffbef94')
 for(let t of [-39.15,-34.23])shadeStrip(X(269.06)-.15,t+.17,.82,2.04,0,'#29364a20')
 for(let z of [-42.79,-32.96]){
 let x=X(268.41);origin(x,z,H*side)
 B(0,.871,0,1.13,1.742,.135,ink);B(0,.946,.073,1.04,1.44,.021,gold)
 B(0,.94,.095,.986,1.38,.026,ink);B(0,.046,0,1.24,.091,.56,ink)
 label('B5',0,1.39,.112,.35,.164,0,'#2B2D30','#F4F1EA')
 for(let [j,t] of ['ESCALATOR  ↑','LIFT    /    02','PARKING   →'].entries())label(t,0,1.08-j*.236,.112,.68,.098,0,'#203336','#fffbdb')
 origin();pool(x,z,.92,1.3,'#261b27b8')
 }
 for(let z of [-39.83,-33.25])for(let x of [278.34,282.97]){
 C(X(x),.43,z,.184,.86,.184,ink);C(X(x),.76,z,.196,.101,.196,gold);C(X(x),.034,z,.33,.068,.33,metal);pool(X(x),z,.52,.52,'#101424ac')
 }
 for(let x of [268.81,276.1])rect(X(x),-37.8,.08,12.1,'#966d4a')
 for(let z of [-43.85,-31.75])rect(X(272.46),z,7.37,.08,'#966d4a')
 }
 
 for(let side of [1,-1]){
 let X=x=>300+side*(x-300)
 for(let [x,z] of [[268.78,-40.65],[268.8,-32],[275.97,-43.66],[276,-32.05],[277.65,-38.88],[277.65,-34.15]]){
 layer='fine';plant(X(x),z);layer=''
 }
 for(let z of [-39.15,-34.23]){
 pool(X(269),z,1.35,2.1,'#211814d6')
 for(let s of [-1,1]){B(X(269.03),.21,z+s*.8,.61,.42,.08,ink);B(X(269.04),.72,z+s*.91,.72,.055,.055,gold);C(X(269.33),.61,z+s*.91,.046,.22,.046,gold)}
 for(let i=0;i<6;i++)B(X(268.7+i*.12),.46,z,.108,.085,2.01,wood,0,0,0,timber)
 B(X(268.67),.77,z,.1,.45,2,wood)
 }
 for(let z of [-40.05,-37.93,-35.64,-33.38]){
 B(X(268.15),.66,z,.13,.76,.154,0x4c3929);B(X(268.23),.66,z,.07,.58,.122,lit,0,0,0,basic)
 pool(X(268.47),z,1.7,1.26,'#ffcb785a')
 }
 sign('S2','',X(268.12),-36.8,side*H)
 for(let z of [-42,-33]){
 B(X(277.2),.569,z,.39,1.138,.67,0xa3332a);B(X(277.19),1.52,z,.052,.81,.039,metal);sign('S17','소화기',X(277.23),z,side*H)
 }
 }
 for(let q of doors.filter(q=>q.k==='auto')){
 let a=q.x<300?1:-1
 if(q.z===-36.5){
 for(let j=-3;j<=3;j++)rect(q.x+3.21*a,q.z+j*.43,5.9,.213,'#e3e5d5')
 for(let j of [-1,1]){
 let x=q.x+2.15*a,z=q.z+j*1.89
 rect(x,z,1.68,.57,'#e2ad55');bakeText(x,z,0,'보행 주의',.334,1.52,'#293336')
 }}
 }
}
function buildFloor(data,derived,spec){
 let p=data.park;stalls=p.stalls;cols=[...new Map(p.cols.map(c=>[JSON.stringify(c),c])).values()]
 flatMap(data,derived);parking(p);ramp(data);spec.walls.forEach(buildWall);spec.doors.forEach(entrance)
 data.cores.flatMap(c=>c.parts).forEach(core);lobby()
 wayfinding()
 for(let c of data.cores)for(let part of c.parts){
 if(part.k==='wc')restroom(part)
 if(part.k==='shaft')for(let group of part.p){
 const [X,Z,W,D]=dims(group[0])
 for(let v=Z-D/2+.21;v<Z+D/2-.14;v+=.206){
 let cuts=[]
 for(let ring of group)ring.forEach(([a,b],i)=>{
 let [u,h]=ring[(i+1)%ring.length]
 if((b>v)!==(h>v))cuts.push(a+(u-a)*(v-b)/(h-b))
 })
 cuts.sort((a,b)=>a-b)
 for(let i=0;i<cuts.length;i+=2){
 let L=cuts[i+1]-cuts[i]-.35
 if(L>.03)B(cuts[i]+.175+L/2,.034,v,L,.068,.041,metal)
 }
 }
 }
 }
 for(let j=0;j<41000;j++)rect(242.5+rand()*132,-91.9+rand()*163,.047,.032,rand()>.5?'#ffffff19':'#14132817')
}
let doorStep=0
function animate(t){
 rigI=0;rigN=0
 let Z=-44+(t*2.4+9)%28
 car(280.35,Z,0,8)
 for(let s of [-1,1])for(let k of [-1,1])place(flat,280.35+s*.91,.016,Z+1.31*k,.84,1.26,1,0xffffff,0,-H,0,shadow)
 place(flat,280.35,.012,Z,4.12,7.5,1,0xffffff,0,-H,0,shadow)
 walks=[[270.24,-41.4,8,0],[271.72,-33,8,pi],[273.36,-42,9,0],[274.78,-32.7,9,pi],[270.96,-40,7,0],[275.53,-41.72,8,0],[272.65,-33,8,pi],[274.01,-41.6,8,0],[329,-41,8,0],[328,-33,8,pi],[325,-41,8,0]]
 people=[]
 function walk(x,z,r,i,phase){people.push([x,z]);if(!frustum.intersectsSphere(sphere.set(unit.position.set(x,.86,z),1.45)))return
 person(x,z,r,i,phase);place(flat,x-.31,.011,z+.248,.493,1.16,1,0xffffff,-.898,-H,0,shadow)
 place(flat,x-.67,.012,z+.536,.374,.456,1,0xffffff,-.895,-H,0,shadow)}
 walks.forEach(([x,z,l,r],i)=>{
 let a=(t*1.156+i*3.74+4.68)%(2*l),b=Math.min(a,2*l-a)
 walk(x,z+cos(r)*b,r+(a>l?pi:0),i,(a>l?a-l:a)/1.156)
 })
 for(let [j,o] of doors.filter(q=>q.k==='auto').entries()){
 let a=(t*1.156+3.7+j*1.91)%6.8,b=Math.min(a,6.8-a)-1.7
 walk(o.x+sin(o.r)*b,o.z+cos(o.r)*b,o.r+(a>3.4?pi:0),j+11,(a%3.4)/1.156)
 }
 for(let cabin of cubicles)moveCabin(cabin)
 for(let o of doors){
 let p=o.progress||0
 if(o.k==='auto')for(let [x,z] of people)p=Math.max(p,Math.min(1,(1.62-Math.hypot(x-o.x,z-o.z))/.91))
 let goal=testDoors||o.manual?1:0
 o.progress=Math.min(1,Math.max(0,(o.progress||0)+Math.sign(goal-(o.progress||0))*Math.min(abs(goal-(o.progress||0)),doorStep)))
 o.open=o.k==='auto'?Math.max(p,o.progress):o.progress;leaves(o,o.open)
 }
 pushRig();flush()
}
function assertPlan(spec){
 let match=(a,b)=>Math.abs(a-b)<.00001
 let errors=[]
 if(walls.length!==spec.walls.length||doors.length!==spec.doors.length||labels.length>768)errors.push('count / atlas')
 for(let [k,n] of Object.entries(spec.door_type_count))if(doors.filter(o=>o.k===k).length!==n)errors.push(k)
 for(let [i,v] of spec.walls.entries()){
 let e=walls[i].matrix.elements,d=Math.hypot(v.dx,v.dz)
 if(![ [e[12],v.cx],[e[14],v.cz],[e[0],v.length_m*v.dx/d],[e[2],v.length_m*v.dz/d],[e[5],v.height_m],[Math.hypot(e[8],e[10]),v.thick_m]].every(([a,b])=>match(a,b)))errors.push('wall '+(i+1))
 }
 for(let [i,v] of spec.doors.entries()){
 let o=doors[i],e=o.m.elements
 if(o.k!==v.type||![ [e[12],v.x],[e[14],v.z],[e[0],v.dir[0]*v.width_m],[e[2],v.dir[1]*v.width_m]].every(([a,b])=>match(a,b)))errors.push('door '+(i+1))
 }
 if(errors.length){meter.textContent='FAIL '+errors.join();throw Error(meter.textContent)}
}
async function startB5(){await Promise.all([500,600,700].map(w=>document.fonts.load(w+" 64px Pretendard","주차장 B5 안내 여자 남자")));await document.fonts.ready;buildFloor(window.DEPT_FLOORS.B5,DERIVED,SPEC);assertPlan(SPEC);mergeLabels();flush();baked=batches;batches=new Map;scene=D;staticBatches=baked}
