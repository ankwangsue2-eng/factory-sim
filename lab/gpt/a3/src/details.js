const charcoal=0x2b2d30,brass=0xa88b5e,walnut=0x5b4636,ivory=0xf4f1ea,plum=0x6b5470
const signs=[],cubicles=[],bathrooms=[],stickerCache=new Map()
const palette={dark:'#2B2D30',light:'#F4F1EA',gold:'#A88B5E',plum:'#6B5470',green:'#1E9E55',red:'#B23A2E',staff:'#626166'}
const signTypes={
 S1:[.36,.13,.04,2.22,0,'light','green'],S2:[.3,.10,.03,.69,0,'light','green'],
 S3:[.30,.30,.022,1.6,.035,'dark','light'],S4:[1.6,.35,.055,2.475,.16,'dark','light'],
 S5:[.25,.35,.018,1.7,.12,'plum','light'],S6:[.30,.10,.012,1.5,.03,'light','dark'],
 S7:[.6,.45,.014,1.85,.18,'plum','light'],S8:[1.2,.6,.055,2.6,.35,'plum','light'],
 S9:[2.4,.4,.055,2.5,.15,'dark','light'],S10:[3,.5,.06,2.55,.2,'dark','light'],
 S12:[.3,.3,.02,1.6,0,'dark','light'],S16:[.30,.10,.01,1.5,.03,'staff','light'],
 S17:[.4,.15,.012,1.9,.04,'red','light'],S18:[.28,.12,.004,1.62,.075,'light','red']
}
function icon(c,name,x,y,s,col){
 c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=c.strokeStyle=col;c.lineWidth=.075;c.lineCap='round';c.lineJoin='round'
 function disc(x,y,r){c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()}
 function stroke(...pts){c.beginPath();for(let p of pts)c.lineTo(...p);c.stroke()}
 if(name==='♿'){
 disc(-.18,-.35,.085);stroke([-.18,-.21],[-.13,.073],[.136,.073],[.285,.31],[.395,.26]);stroke([-.16,-.09],[.07,-.09]);c.beginPath();c.arc(-.17,.142,.24,.21,4.18);c.stroke()
 }else if(name==='EV'){
 c.beginPath();for(let p of [[.13,-.46],[-.28,.04],[-.04,.04],[-.13,.46],[.29,-.094],[.04,-.094]])c.lineTo(...p);c.fill()
 }else if(name==='exit'){
 disc(.1,-.35,.086);stroke([-.32,-.08],[-.15,-.24],[.02,-.19],[.18,-.04],[.38,-.04]);stroke([.02,-.2],[-.08,.033],[.16,.13],[.25,.388]);stroke([-.08,.033],[-.24,.25],[-.43,.25])
 }else{
 disc(0,-.363,.102)
 c.beginPath();c.moveTo(-.116,-.215);c.lineTo(.116,-.215);c.lineTo(name==='여자'?.21:.112,.172);c.lineTo(name==='여자'?-.21:-.112,.172);c.fill()
 for(let j of [-1,1]){stroke([j*.068,.14],[j*.068,.435]);stroke([j*.095,-.17],[j*.22,.06])}
 }
 c.restore()
}
function lettering(type,msg,w,h,letter,bg,fg){
 let c=canvas(960,Math.ceil(960*h/w)),u=960/w;c.scale(u,u);c.fillStyle=bg;c.fillRect(0,0,w,h)
 c.textAlign='center';c.textBaseline='alphabetic'
 function print(str,x,y,H,max,weight=600){
 c.fillStyle=fg;c.font=weight+' 128px Pretendard'
 let m=c.measureText(str),A=m.actualBoundingBoxAscent,B=m.actualBoundingBoxDescent,k=H/(A+B)
 c.save();c.translate(x,y);c.scale(Math.min(k,max/m.width),k);c.fillText(str,0,(A-B)/2);c.restore()
 }
 if(type==='S4'||type==='S3'){
 let t=type==='S3'?.01:.015;c.fillStyle=palette.gold
 for(let a of [0,h-t])c.fillRect(0,a,w,t)
 for(let a of [0,w-t])c.fillRect(a,0,t,h)
 if(type==='S4'){c.fillStyle=palette.plum;c.fillRect(t,t,.06,h-2*t)}
 }
 if(type==='S1'){icon(c,'exit',.215,.065,.115,fg);print('➜',.09,.065,.067,.11)}
 else if(type==='S2')print('→',w/2,h/2,.066,.23)
 else if(type==='S3'){icon(c,msg,.15,.119,.182,fg);print(msg,.15,.245,.035,.25)}
 else if(type==='S12')icon(c,msg,.15,.15,.246,fg)
 else if(type==='S8'){print(msg,.43,.3,.35,.64,700);print('B5',.925,.35,.12,.4,700)}
 else print(msg,w/2,h/2,letter,w*.919,type==='S6'?500:['S5','S7'].includes(type)?700:600)
 return c
}
function sign(k,msg,x,z,r=0,both=false){
 let [w,h,d,y,t,a,b]=signTypes[k],bg=palette[a],fg=palette[b],key=k+msg
 let p=new V(x,y,z).applyMatrix4(root.matrix)
 signs.push({k,msg,xyz:p.toArray(),w,h,d,t})
 B(x,y,z,w,h,d,parseInt(bg.slice(1),16),r)
 for(let side of both?[-1,1]:[1]){
 let R=r+(side<0?pi:0)
 label(msg,x+sin(R)*(d/2+.002),y,z+cos(R)*(d/2+.002),w,h,R,bg,fg,false,k)
 }
}
function movingMark(type,msg,x,h,z,w,d,r=0){
 let key=type+msg
 if(!stickerCache.has(key)){
 let bg='#F4F1EA',fg=type==='S18'?'#B23A2E':'#2b2d30'
 stickerCache.set(key,new T.MeshBasicMaterial({map:tex(lettering(type,msg,w,h,type==='S18'?.075:.03,bg,fg))}))
 }
 place(panel,x,1.62,z,w,h,1,0xffffff,r,0,0,stickerCache.get(key))
}
function hanging(k,msg,x,z,r){
 sign(k,msg,x,z,r,true)
 let [w,h,d,y]=signTypes[k]
 for(let a of [-.33,.33]){
 let l=4.5-y-h/2;C(x+cos(r)*a*w,4.5-l/2,z-sin(r)*a*w,.022,l,.022,charcoal)
 }
}
function exhibit(x,z,w,d){
 for(let [y,h,extra,c] of [[-.278,.29,.8,0xa59e92],[-.51,.19,.91,0x4b4f55],[-1.13,1.05,.77,0xae8871],[-1.95,.63,.83,0x6e5545],[-2.74,.96,1.15,0x37383c],[-3.37,.29,.63,0x232627]]){
 B(x,y,z,w+extra,h,d+extra,c)
 }
 for(let a of [-1,1]){
 B(x+a*(w/2+.205),-.081,z,.41,.162,d+.80,0x96897a)
 B(x,-.081,z+a*(d/2+.20),w,.162,.4,0x96897a)
 }
 for(let j=0;j<9;j++)B(x,-.67-j*.11,z,w+.795,.014+.024*rand(),d+.795,[0x886958,0xc59b7f,0x926e57][j%3])
 let c=canvas(1024,1024);c.fillStyle='#252338ba';c.filter='blur(23px)';c.fillRect(89,89,846,846)
 plane(new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false}),x-1.25,-3.53,z+1.32,w*1.226,d*1.226,0,-H)
}
function wayfinding(){
 for(let [x,z] of [[269.25,-28.66],[330.75,-28.66]])hanging('S4','엘리베이터',x,z,0)
 for(let [x,z,r] of [[276.9,-41,H],[323.2,-41,-H],[276.9,-22,H],[323.2,-22,-H]])paintWall(x+.113*sin(r),z,r)
 for(let [x,z,r] of [[279.3,38.75,0],[299.1,38.75,0],[318.7,-41.8,pi],[282.65,-43.1,-H]])noEntry(x,z,r)

 for(let [x,z,t] of [[280,-43,'W'],[319,-43,'E'],[279,5.5,'W'],[319,5.5,'E'],[299,-69.5,'N'],[299,49.2,'S'],[257.75,5.5,'W'],[340.4,5.5,'E']])hanging('S8',t,x,z,0)
 for(let [x,z,r] of [[260,-69.5,H],[340,49.2,0],[299,5.5,H],[318.7,-27,0]])hanging('S9','주차장   ·   B5',x,z,r)
 hanging('S10','↓ 내려오는 길    2.3 m',261.96,-85.9,H)
 hanging('S10','↑ 올라가는 길    2.3 m',247.95,40.5,0)
 for(let x of [276.9,323.2])for(let z of [-28,-17,-4.8]){
 let s=x<300?1:-1;sign('S2','',x+s*.122,z,H*s)
 }
}
const porcelain=0xf4f1ea,mirror=0xc9ccca
const seatRing=new T.TorusGeometry(.184,.031,6,26)
function toilet(x,z){
 let china=porcelain
 B(x-.279,.48,z,.169,.858,.388,china)
 B(x-.28,.922,z,.187,.044,.412,china)
 C(x-.263,.952,z,.07,.016,.07,metal)
 O(x-.063,.215,z,.496,.423,.322,china)
 O(x+.017,.363,z,.584,.184,.411,china)
 O(x+.056,.448,z,.366,.037,.264,0x899797)
 place(seatRing,x+.052,.456,z,1.233,.92,1,china,0,H)
}
function restroom(part){
 let [x,z,w,d]=dims(part.p[0][0]),female=part.n.includes('여'),L=x-w/2,Z=z+d/2
 let data={name:part.n,x,z,w,d,standard:female?3:1,accessible:1,urinals:female?0:2,basins:2}
 bathrooms.push(data)
 origin(L,Z);layer='bath'
 const rear=d-2.19,end=rear-.11,span=female?1.035:1.041,start=end-data.standard*span
 function screen(x,t,w,d){
 B(x,1.10,-t,w,2,d,walnut,0,0,0,timber)
 B(x,2.097,-t,w+.002,.013,d+.002,0x987b5e)
 }
 function wc(x,t){
 toilet(x,-t);pool(L+x,Z-t,.68,.5,'#2925399b')
 }
 F.save();F.beginPath();F.rect(L+.1,Z-d+.1,w-.2,d-.2);F.clip()
 rect(x,z,w,d,'#bdb5a9')
 for(let i=.1;i<w;i+=.6)for(let j=.1;j<d;j+=1.2)rect(L+i+.3,Z-j-.6,.586,1.184,'#cfc8bc')
 for(let j=1;j<9;j++)for(let u of [.1,w-.1])rect(L+u,z,.084*j,d,'#2a2d4421')
 F.restore()
 for(let j=0;j<=data.standard;j++)shadeStrip(L+.88,Z-start-j*span+.125,1.58,.26,0,'#26314317')
 shadeStrip(L+1.7,Z-.5*(end+start),.31,end-start,0,'#28364e1c')
 shadeStrip(x,Z-rear+.104,w-.28,.22,0,'#28364e18')
 shadeStrip(L+w-.425,Z-(female?3.68:2.49),.544,female?4.15:1.87,0,'#28364e25')
 for(let j of [.112,w-.112]){
 B(j,2.53,-d/2,.04,.028,d-.24,0xffe6c7,0,0,0,basic)
 B(j,.075,-d/2,.043,.15,d-.24,charcoal)
 }
 // Staggered entrance with a clear right-hand turn
 let sw=w-1.08
 B(sw/2+.1,1.128,-1.05,sw,2.255,.102,0xcfc8bc)
 for(let j=.14;j<sw+.1;j+=.116)B(j,1.114,-.989,.067,2.197,.046,walnut)
 B(sw/2+.1,2.25,-1.05,sw,.035,.121,brass)
 sign('S3',female?'여자':'남자',w/2-.91,.128)
 
 // Counter, taps, long mirror and warm side lighting
 let stop=female?5.73:3.46,mid=(1.63+stop)*.5,len=stop-1.63
 B(w-.122,1.25,-mid,.047,2.5,len+.15,0xd9d1c3)
 B(w-.401,.827,-mid,.55,.05,len,0xe8e3da)
 B(w-.55,.668,-mid,.128,.269,len-.024,walnut,0,0,0,timber)
 B(w-.159,1.515,-mid,.03,.975,len-.048,mirror)
 for(let h of [1.013,2.014])B(w-.171,h,-mid,.036,.021,len,0xffe6c7,0,0,0,basic)
 for(let j of [2.075,2.97]){
 O(w-.439,.864,-j,.382,.108,.52,porcelain)
 O(w-.439,.909,-j,.30,.023,.421,0xa9b7b4)
 C(w-.439,.928,-j,.046,.009,.046,metal)
 C(w-.239,.969,-j,.034,.244,.034,brass)
 B(w-.319,1.091,-j,.182,.029,.035,brass);C(w-.4,1.066,-j,.032,.055,.032,brass)
 C(w-.262,.937,-j-.242,.069,.161,.069,0x695143);C(w-.262,1.04,-j-.242,.034,.054,.034,brass)
 }
 if(female)for(let t of [4.18,5.13]){
 C(w-.911,.201,-t,.076,.404,.076,brass);C(w-.911,.04,-t,.31,.073,.31,metal);C(w-.911,.439,-t,.39,.088,.39,0x976953)
 }
 B(w-.21,1.29,-(female?stop+.264:1.415),.219,.407,.289,porcelain)
 B(w-.331,1.166,-(female?stop+.264:1.415),.027,.084,.23,charcoal)
 C(w-.316,.266,-(female?stop+.264:3.23),.32,.532,.32,0x625c56);C(w-.316,.533,-(female?stop+.264:3.23),.268,.012,.268,charcoal)
 for(let i=0;i<data.urinals;i++){
 let t=1.994+.834*i
 O(.293,.692,-t,.327,.709,.374,porcelain);O(.404,.731,-t,.144,.4,.267,0xa4aeaa);O(.382,.484,-t,.394,.192,.37,porcelain)
 B(.151,1.231,-t,.077,.146,.123,metal)
 if(i===0)B(.49,.938,-t-.417,.766,1.394,.046,walnut)
 }
 for(let j=0;j<=data.standard;j++)screen(.953,start+j*span,1.69,.041)
 for(let j=0;j<data.standard;j++){
 let t=start+(j+.5)*span
 wc(.537,t)
 for(let s of [-1,1])screen(1.784,t+s*(span+.736)/4,.046,(span-.736)/2)
 cubicles.push({x:L+1.784,z:Z-t,manual:false,progress:0,k:'cabin',length:.716,fixtureX:L+.537,fixtureZ:Z-t})
 C(.784,.776,-t+.45,.131,.153,.131,porcelain,0,H)
 }
 // Accessible sliding compartment
 let hole=w-1.215,T=rear+1.16
 screen((.1+hole)/2,rear,hole-.1,.047)
 screen(w-.147,rear,.092,.047)
 B(w-1.15,2.147,-rear,2.064,.063,.084,metal)
 cubicles.push({x:L+w-.686,z:Z-rear-.064,manual:false,progress:0,k:'sliding',length:1.091})
 wc(.583,T)
 for(let j of [-1,1]){
 C(.708,.762,-T+j*.409,.041,.866,.041,metal,0,0,H)
 C(.304,.595,-T+j*.409,.044,.337,.044,metal);C(.204,.429,-T+j*.409,.033,.217,.033,metal,0,0,H)
 }
 C(.199,.926,-T,.039,1.12,.039,metal,0,H)
 B(w-.32,.796,-d+.46,.418,.11,.591,porcelain)
 O(w-.329,.846,-d+.46,.301,.043,.44,0xb4c3c3)
 C(w-.194,.939,-d+.46,.031,.209,.031,brass)
 B(w-.266,1.041,-d+.46,.164,.033,.031,brass)
 layer='';origin()
}
function moveCabin(c){
 let goal=testDoors||c.manual?1:0
 c.progress+=Math.sign(goal-c.progress)*Math.min(abs(goal-c.progress),doorStep)
 let s=c.k==='sliding',p=c.progress,L=c.length
 if(s)origin(c.x-p*1.094,c.z)
 else{
 let a=p*1.49
 origin(c.x-sin(a)*L*.5,c.z+L*(1-cos(a))*.5,H+a)
 }
 c.matrix=B(0,1.1,0,L,2,.039,walnut,0,0,0,timber)
 let X=s?.44:.273
 B(X,1.052,.052,.025,s?.445:.15,.028,brass)
 for(let y of [-1,1])B(X,1.052+y*(s?.187:.056),.033,.021,.022,.053,brass)
 C(X,1.352,.023,.04,.016,.04,metal,0,H)
 if(s){
 if(!stickerCache.has('access')){
 let ctx=canvas(256,256);ctx.fillStyle=palette.dark;ctx.fillRect(0,0,256,256);icon(ctx,'♿',128,128,224,palette.light)
 stickerCache.set('access',new T.MeshBasicMaterial({map:tex(ctx)}))
 }
 place(panel,0,1.55,.023,.255,.255,1,0xffffff,0,0,0,stickerCache.get('access'))
 }
 origin()
}
// One swept surface across shoulder, elbow and cuff, or hip, knee and ankle.
// Each central ring uses the bisecting tangent, leaving no ball joints.
const rigGeo=new T.BufferGeometry(),rigPos=new Float32Array(40000),rigNorm=new Float32Array(40000),rigCol=new Float32Array(40000),rigIdx=new Uint16Array(74000)
for(let [k,v] of [['position',rigPos],['normal',rigNorm],['color',rigCol]])rigGeo.setAttribute(k,new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage))
rigGeo.setIndex(new T.BufferAttribute(rigIdx,1).setUsage(T.DynamicDrawUsage))
const rigMesh=new T.Mesh(rigGeo,new T.MeshPhongMaterial({vertexColors:true,shininess:8,specular:0x0d0d0d}))
rigMesh.frustumCulled=false;D.add(rigMesh)
let rigN=0,rigI=0
function sweep(side,c,rings){
 const e=root.matrix.elements,n=size>35?5:9,col=tint.set(c)
 for(let j=0;j<rings.length;j++){
 let [xx,y,z,r,w]=rings[j],p=rings[Math.max(0,j-1)],q=rings[Math.min(j+1,rings.length-1)]
 let angle=Math.atan2(p[2]-q[2],p[1]-q[1]),Y=-sin(angle),Z=cos(angle)
 for(let a=0;a<n;a++){
 let phi=a*2*pi/n,nx=cos(phi),ny=sin(phi)*Y,nz=sin(phi)*Z,X=side*xx+nx*r,V=z+nz*w,idx=rigN*3
 rigPos[idx]=e[12]+X*e[0]+V*e[8];rigPos[idx+1]=y+ny*w;rigPos[idx+2]=e[14]+X*e[2]+V*e[10]
 rigNorm[idx]=nx*e[0]+nz*e[8];rigNorm[idx+1]=ny;rigNorm[idx+2]=nx*e[2]+nz*e[10]
 rigCol[idx]=col.r;rigCol[idx+1]=col.g;rigCol[idx+2]=col.b
 if(j){let b=rigN,k=a===n-1?b-n+1:b+1
 rigIdx[rigI++]=b-n;rigIdx[rigI++]=k-n;rigIdx[rigI++]=b;rigIdx[rigI++]=k-n;rigIdx[rigI++]=k;rigIdx[rigI++]=b}
 rigN++
 }
 }}
function pushRig(){
 rigGeo.setDrawRange(0,rigI);rigMesh.visible=rigI>0
 for(let a of Object.values(rigGeo.attributes)){a.updateRange.count=rigN*3;a.needsUpdate=true}
 rigGeo.index.updateRange.count=rigI;rigGeo.index.needsUpdate=true
}
function tileDetail(x,z,w,d){
 let c=canvas(1536,2048);c.scale(1536/w,2048/d)
 for(let j=0;j<d;j+=.6)for(let i=0;i<w;i+=1.2){
 let light=rand()>.54
 c.fillStyle=light?'#fffdf241':'#6854450d';c.fillRect(i,j,1.2,.6)
 c.strokeStyle='#635a534c';c.lineWidth=.006;c.strokeRect(i,j,1.2,.6)
 c.strokeStyle='#fffdf2ad';c.strokeRect(i+.009,j+.009,1.18,.58)
 for(let k=0;k<4;k++){
 let s=i+rand()*.91,t=j+rand()*.56;c.beginPath();c.moveTo(s,t)
 for(let v=0;v<22;v++){s+=rand()*.014;t-=rand()*.009-.002;c.lineTo(s,t)}
 c.lineWidth=.004;c.strokeStyle=light?'#473c3916':'#ffffff35';c.stroke()
 }}
 plane(new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(c)}),x,.003,z,w,d,0,-H)
}
function shadeStrip(x,z,w,d,a,opacity){
 F.save();F.translate(x,z);F.rotate(-a)
 for(let j=0;j<7;j++)rect(0,0,w+j*.042,d+j*.039,opacity)
 F.restore()
}
// Spatial bins share draw calls by packing only visible entries of each material.
function groupZones(q){
 let map=new Map()
 q.g.computeBoundingSphere()
 for(let i=0;i<q.total;i++){
 let m=q.ms[i],e=m.elements,k=Math.floor(e[12]/16)+'/'+Math.floor(e[14]/16)
 if(!map.has(k))map.set(k,{ids:[],bounds:new T.Box3()})
 let part=map.get(k);part.ids.push(i)
 let sphere=q.g.boundingSphere.clone().applyMatrix4(m)
 if(q.layer==='walls')sphere.radius+=4.5
 part.bounds.union(sphere.getBoundingBox(new T.Box3()))
 }
 q.zones=Array.from(map.values())
}
function noEntry(x,z,r){
 origin(x,z,r)
 C(0,2.35,0,.6,.024,.6,0xfbf9f0,0,H)
 C(0,2.35,.014,.552,.005,.552,0xc8102e,0,H)
 B(0,2.35,.019,.388,.093,.006,0xffffff)
 C(0,2.35,-.014,.596,.006,.596,metal,0,H)
 C(0,3.566,0,.023,1.87,.023,metal)
 signs.push({k:'S19',msg:'진입금지',xyz:[x,2.35,z],w:.60,h:.6,d:.024,t:.75})
 origin();bakeText(x-sin(r)*1.46,z-cos(r)*1.46,r,'진입금지',.75,3.4,'#f2f0eaca')
}
function paintWall(x,z,r){
 let c=canvas(512,320);c.fillStyle=palette.plum;c.font='700 300px Pretendard';c.textAlign='center'
 let m=c.measureText('B5');c.fillText('B5',256,160+m.actualBoundingBoxAscent/2,500)
 let obj=plane(new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false}),x,1.4,z,2.34,320/m.actualBoundingBoxAscent,r)
 obj.userData.fullOnly=true
}
