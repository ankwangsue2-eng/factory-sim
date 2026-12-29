// Above-ground retail ring, metres. The current plan replaces the old garden and stepped
// cafe. Original shop polygons, cores and door-cut wall segments come from dept/1F…17F
// via DEPT_BUILD.build(..., {navOnly:true}). The floor datum stays at current CAD Y.
// No geometry from this module is registered as an obstacle on the cinema navigation mesh.
// C #20 · 8F north deck and finished roof of the Sunset Bar.
function northBridge195(f,b){
 return f===8&&b.length===4&&b.every(([x,y])=>[32.5,47.5].includes(x)&&[62,65.4].includes(y))
}
function terrace195A(C){
 if(C.sky195)return C.sky195
 const T=C.THREE,root=new T.Group(),{PI,cos,sin}=Math
 const datum=34.70,finish=.008
 root.name='북쪽 아치 · 공용 라운지 8F'
 root.position.y=datum+finish-C.scene.position.y
 C.scene.add(root)
 const color={stone:'#D2C2A6',trim:'#8C6A43',teak:'#8A6A4C',frame:'#4B3A2C',fabric:'#EDE3CF',plum:'#4A2A3C',shade:'#E8DCC6',rug:'#CFC3AE',rim:'#4A4744',tile:'#D9CBB3',glass:'#CFE3E0',bronze:'#B89B6A'}
 const data={level:'8F',floor:datum,finish,west:32.5,east:47.5,south:62,north:78,thickness:.45,bridgeEnd:65.4,clearCircle:[40,69.65,4.25],islands:[35.6,40,44.4].map(x=>[x,76.4]),planters:[32.75,47.25].flatMap(x=>[68.1,70.5,72.9,75.3].map(y=>[x,y])),olives:[[33.19,77.055],[46.81,77.055]],seats:12,near:0,far:0}
 // Per-face PBR values stay in the existing instanced batches.
 function skyFinish(shader){
  shader.vertexShader='attribute vec2 finishSky198; varying vec2 surfaceSky198;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsurfaceSky198=finishSky198;')
  shader.fragmentShader='varying vec2 surfaceSky198;\n'+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=surfaceSky198.x;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=surfaceSky198.y;')
 }
 function skyPBR(){
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,envMapIntensity:.42})
  m.onBeforeCompile=skyFinish;m.customProgramCacheKey=()=> '8F-terrace-pbr-198'
  return m
 }
 const finishBySurface={teak:[.8,0],stone:[.85,0],tile:[.45,0],trim:[.4,.85],bronze:[.4,.85],plum:[.95,0],shade:[.95,0],fabric:[.95,0],frame:[.5,0],glass:[.05,0],'#7E8A5A':[.9,0],'#1A1A1A':[1,0],'#4F7A3A':[.9,0]}
 const lods=[],mat=skyPBR()
 const vec=(x,y,h)=>new T.Vector3(x,h,-y)
 const facade=(x)=>78-.23*((x-40)/7.5)**2
 function form(draw,near){
  const xyz=[],rgb=[],norm=[],idx=[],surface=[]
  const linear=c=>new T.Color(color[c]||c).convertSRGBToLinear()
  function part(g,x,y,h,c,axis){
   if(axis)g.applyQuaternion(axis)
   g.translate(x,h,-y)
   const a=g.attributes.position,n=g.attributes.normal,o=xyz.length/3,col=linear(c)
   for(let i=0;i<a.count;i++){
    xyz.push(a.getX(i),a.getY(i),a.getZ(i));norm.push(n.getX(i),n.getY(i),n.getZ(i));rgb.push(col.r,col.g,col.b);surface.push(...(finishBySurface[c]||[.85,0]))
   }
   if(g.index)for(const i of g.index.array)idx.push(o+i)
   else for(let i=0;i<a.count;i++)idx.push(o+i)
   g.dispose()
  }
  const box=(x,y,h,w,d,H,c,a=0)=>part(new T.BoxGeometry(w,H,d),x,y,h+H/2,c,a&&new T.Quaternion().setFromAxisAngle(vec(0,0,1),a))
  const pot=(x,y,h,r,H,c,N=8,t=r)=>part(new T.CylinderGeometry(t,r,H,near?N:Math.min(7,N),1),x,y,h+H/2,c)
  const rod=(x,y,h,X,Y,H,r,c)=>{const z=vec(X-x,Y-y,H-h);part(new T.CylinderGeometry(r,r,z.length(),near?5:3,1,true),(x+X)/2,(y+Y)/2,(h+H)/2,c,new T.Quaternion().setFromUnitVectors(vec(0,0,1),z.normalize()))}
  const leaf=(x,y,h,w,d,H,c)=>part(new T.IcosahedronGeometry(1,0).scale(w,H,d),x,y,h,c)
  const quad=(points,c,s=1)=>{
   const [a,b,d]=points.map(p=>vec(...p)),N=b.sub(a).cross(d.sub(a)).normalize()
   const C=linear(c).multiplyScalar(s),j=xyz.length/3
   for(const [x,y,z] of points){xyz.push(x,z,-y);norm.push(N.x,N.y,N.z);rgb.push(C.r,C.g,C.b);surface.push(...(finishBySurface[c]||[.85,0]))}
   idx.push(j,j+1,j+2);if(points.length===4)idx.push(j,j+2,j+3)
  }
  draw({near,box,pot,rod,leaf,quad})
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  g.setAttribute('finishSky198',new T.Float32BufferAttribute(surface,2))
  g.setIndex(idx);g.computeBoundingSphere();return g
 }
 function attach(name,list,draw,m=mat){
  const fine=form(draw,true),coarse=form(draw,false)
  const o=list?new T.InstancedMesh(coarse,m,list.length):new T.Mesh(coarse,m)
  if(list){for(const [i,[x,y,h=0]]of list.entries())o.setMatrixAt(i,new T.Matrix4().makeTranslation(x,h,-y));o.frustumCulled=false}
  o.name=name;o.receiveShadow=true;o.castShadow=false;root.add(o);lods.push([o,coarse,fine])
  data.near+=fine.index.count/3*(list?.length||1);data.far+=coarse.index.count/3*(list?.length||1)
 }
// C #20 · windward deck and roof share the 8F threshold, with a real shaft.
 const arc=(a,r,H=0)=>[40+r*cos(a),69.65+r*sin(a),H],segments=96
 const n=segments, A=2*PI/n
  const rimGlass=new T.MeshStandardMaterial({vertexColors:true,roughness:.05,metalness:0,side:T.DoubleSide})
 const duskMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const nightMat=duskMat.clone()
 const capH=34.81-datum-finish
 const deck=[[22.5,52],[57.5,52],[57.5,61+7/12],[55,62],[25,62],[22.5,61+7/12]]
 const caps=[[29.55,33.95,52,56.9],[46.05,50.45,52,56.9]]
 // 4~7층 테라스 카페의 서·동 코어 지붕 = 하늘 마당에서 걸어 나가는 쉼터(광수 12/27 02:31). [서, 동, 남, 북]
 const roofs=[[29.55,33.95,40,52],[46.05,50.45,40,52]]
 const duo=[30.56,32.94].flatMap(x=>[42.9,45.7,48.5].map(y=>[x,y])),nook=[43.2,46.2,49.2].map(y=>[48.79,y])
 const shrubs=[[49.6,44.7],[49.6,47.7],[48.3,51]],armE=[[30.63,41.1],[47.12,41.1]],armW=[[32.87,41.1],[49.38,41.1]],bins=[[30.4,51.2],[49.6,51.3]],ext=[[31,51.3],[49,51.4]]
 const bedLong=[29.895,33.605].flatMap(x=>[.8,2.4,4,5.6,7.2,8.8].map(k=>[x,40.62+k])).concat([.8,2.4,4,5.6,7.2,8.8].map(k=>[50.105,40.62+k]))
 const bedWide=[30.93,32.57,46.93,48.57].map(x=>[x,40.345])
 const least=(v,list)=>list.map(([x,y])=>`distance(${v},vec2(${x.toFixed(3)},${y.toFixed(3)}))`).reduce((a,b)=>`min(${a},${b})`)
 const stepX=[36.8,43.2]
 // Side approaches and the two crossways behind the riser meet the cap flush.
 const ramps=[[24.6,26.2,52.12,53.9],[27.95,29.55,53.9,56.9],[35.55,33.95,55.55,56.9]]
 ramps.push(...ramps.map(([x,u,y,v])=>[80-x,80-u,y,v]))
 const stripe=.008
 // 긴 테이블: 쉼터로 나가는 두 길(x 29.55~33.95 · 46.05~50.45, 폭 4.4 m) 사이만 채움(광수 12/27). 앞줄 소파와 같은 폭
 const barW=12.1,barL=40-barW/2,barR=40+barW/2
 // 쉼터 두 길의 북쪽 끝: 턱 대신 길 폭 전체가 완만한 경사로(1/16). [서, 동, 높은 쪽 y, 낮은 쪽 y]
 const slopes=caps.map(([a,b,,v])=>[a,b,v,v+1.6])
 // 앞줄 높이의 평평한 바닥. 양 끝은 휠체어 자리 2 + 동반자 의자 2(길 밖)
 const pads=[[26.2,29.55],[barL,barR],[50.45,53.8]]
 const deckFloor=({quad,box,rod,near,pot})=>{
  const border=[[32.5,62],[47.5,62]]
  for(let j=16;j>=0;j--){const x=32.5+15*j/16;border.push([x,facade(x)])}
  const hole=Array.from({length:n},(_,j)=>arc(-A*j,4.25).slice(0,2))
  const vec2=p=>p.map(([x,y])=>new T.Vector2(x,y))
  const q=border.concat(hole)
  for(let ijk of T.ShapeUtils.triangulateShape(vec2(border),[vec2(hole)])){
   quad(ijk.map(i=>[...q[i],0]),'tile')
   quad(ijk.map(i=>[...q[i],-.45]).reverse(),'#A37148')
  }
  for(let j=0;j<n;j++){
   const a=j*A,b=a+A
   quad([arc(a,4.25,0),arc(b,4.25,0),arc(b,4.25,-.45),arc(a,4.25,-.45)],'trim')
   quad([arc(a,4.25,.002),arc(a,4.55,.002),arc(b,4.55,.002),arc(b,4.25,.002)],'rim')
   if(near)quad([arc(a,4.49,.005),arc(a,4.502,.005),arc(b,4.502,.005),arc(b,4.49,.005)],'bronze')
  }
  // The soffit is split at the actual opening. No louvre crosses the void.
  if(near)for(let j=0;j<86;j++){
   const x=32.62+j*.174,half=Math.sqrt(Math.max(0,4.31**2-(x-40)**2))
   const r=(v,w)=>box(x,(v+w)/2,-.482,.089,w-v,.032,'#855938')
   if(!half)r(62.04,facade(x)-.07)
   else{r(62.04,69.65-half);r(69.65+half,facade(x)-.07)}
  }
  for(let j=0;j<16;j++){
   const x=32.5+j*15/16,u=x+15/16,y=facade(x),v=facade(u)
   quad([[x,y,0],[u,v,0],[u,v,-.60],[x,y,-.60]],'#D8CBB4')
   quad([[x,y-.30,.002],[u,v-.30,.002],[u,v,.002],[x,y,.002]],'rim')
   rod(x,y+.002,-.12,u,v+.002,-.12,.017,'trim')
   rod(x,y-.061,1.175,u,v-.061,1.175,.025,'trim')
   rod(x,y-.061,.042,u,v-.061,.042,.043,'frame')
  }
  for(const x of [32.50,47.50])quad([[x,62,0],[x,facade(x),0],[x,facade(x),-.45],[x,62,-.45]],'stone')
  // Single clipped slab. Its edge and the open north lounge share y=62.
  for(const ids of T.ShapeUtils.triangulateShape(vec2(deck),[])){
   quad(ids.map(i=>[...deck[i],0]),'stone')
   quad(ids.map(i=>[...deck[i],-.24]).reverse(),'stone')
  }
  for(let j=0;j<deck.length;j++){
   const p=deck[j],q=deck[(j+1)%deck.length]
   if(j!==3)quad([[...p,0],[...q,0],[...q,-.24],[...p,-.24]],'stone')
  }
  for(const x of [28.75,51.25])box(x,61.99,-.24,7.5,.02,.236,'stone')
  for(const x of [32.65,47.35])box(x,71.2,.001,.30,12.46,.002,'rim')
  // The bronze threshold and aisle inlay use the slab's own pixels.
  for(const [a,b,y,v] of caps)box((a+b)/2,(y+v)/2,capH-.19,b-a,v-y,.19,'stone')
  for(const [a,b] of pads){
   box((a+b)/2,52.95,0,b-a,1.90,capH,'stone')
  }
   // 쉼터 바닥: 하늘 마당과 같은 돌바닥(광수 12/27: 초록 없애고 통일), 가장자리 청동 띠. 하늘 마당 쪽(y 52)은 턱 없이 같은 높이
  for(const [a,b,y,v] of roofs){
   quad([[a,y,capH],[b,y,capH],[b,v,capH],[a,v,capH]],'stone')
   for(const x of [a,b])box(x,(y+v)/2,capH-.20,.05,v-y,.196,'trim')
   box((a+b)/2,y,capH-.20,b-a+.05,.05,.196,'trim')
  }
  for(const [a,b,y,v] of slopes){
   quad([[a,y,capH],[b,y,capH],[b,v,.001],[a,v,.001]],'stone')
   for(const x of [a,b])quad([[x,v,0],[x,y,0],[x,y,capH]],'stone')
  }
  for(const [a,b,y,v] of ramps){
   quad([[a,y,.001],[b,y,capH],[b,v,capH],[a,v,.001]],'stone')
   for(const Y of [y,v])quad([[a,Y,0],[b,Y,0],[b,Y,capH]],'stone')
  }
  box(40,54.7,.002,barW,1.6,.448,'#3A3633')
  box(40,54.7,.450,barW,1.6,.008,'rim')
  box(40,53.928,.458,barW,.055,.007,'bronze')
  for(let i=0;i<2;i++)for(const x of stepX)box(x,56.10-i*.30,.002,1.60+i*.002,.30,.15*(i+1),'#B9B2A6')
 }
 // [x, y, X, Y, 바닥 높이]: 어디서나 밟는 바닥에서 1.2 m
 const rails=[[33.89,52.065,46.11,52.065,capH]]
 for(const s of [-1,1]){
  const u=v=>40+s*v
  rails.push([u(17.44),52.065,u(13.8),52.065,0],[u(13.8),52.065,u(10.39),52.065,capH])
  rails.push([u(10.39),52.065,u(10.39),40.06,capH],[u(10.39),40.06,u(6.11),40.06,capH],[u(6.11),40.06,u(6.11),52.065,capH])
  const x=40+17.44*s,t=40+15*s
  rails.push([x,52.065,x,61.533,0],[x,61.533,t,61.94,0],[t,61.94,40+7.5*s,61.94,0])
 }
 const halfGap=.217,step=(PI-2*halfGap)/28
 const stairs=Array.from({length:28},(_,i)=>{const a=PI*.5-step*i-(i>=14?2*halfGap:0);return [a,a-step,(i-27)*.15]})
 stairs.splice(14,0,[halfGap,-halfGap,-2.1])
 const tread=({quad,rod,box,near,pot})=>{
  for(let [i,[a,b,h]] of stairs.entries()){
   const landing=i===14,l=landing?5:1
   for(let j=0;j<l;j++){
    const p=a+(b-a)*j/l,q=p+(b-a)/l
    const band=(r,R,z,c)=>quad([arc(p,r,z),arc(q,r,z),arc(q,R,z),arc(p,R,z)],c)
    const skirt=(r,c)=>quad([arc(p,r,h),arc(q,r,h),arc(q,r,h-.218),arc(p,r,h-.218)],c)
    band(2.89,4.21,h,'#B9B2A6');band(2.89,4.21,h-.218,'frame')
    skirt(2.89,'trim');skirt(4.21,'trim')
    if(near)for(const r of [2.89,4.21])rod(...arc(p,r,h),...arc(p,r,h-.213),.012,'frame')
   }
   if(landing){
    for(let j=0;j<24;j++)rod(43.55+.176*cos(j*PI/12),69.65+.176*sin(j*PI/12),h+.003,43.55+.176*cos((j+1)*PI/12),69.65+.176*sin((j+1)*PI/12),h+.003,.008,'bronze')
   }else{
    quad([arc(a,2.89,h),arc(a,4.21,h),arc(a,4.21,h-.218),arc(a,2.89,h-.218)],'stone')
    for(const t of near?[0,.012,.017,.022]:[0]){
     let u=a-t,v=u-(t===0?.0075:.0012)
     quad([arc(u,2.89,h+.002),arc(v,2.89,h+.002),arc(v,4.21,h+.002),arc(u,4.21,h+.002)],'#3A2F25')
    }
   }
  }
  // Continue the last riser west into a flat return to the bridge.
  for(let i=0;i<6;i++){
   const a=-PI/2-i*A,b=a-A
   quad([arc(a,2.89),arc(b,2.89),arc(b,4.25),arc(a,4.25)],'#B9B2A6')
  }
  for(let i=0;i<42;i++){
   let a=PI/2+i*A,b=a+A
   rod(...arc(a,4.273,1.175),...arc(b,4.273,1.175),.025,'trim')
   rod(...arc(a,4.273,.034),...arc(b,4.273,.034),.032,'frame')
  }
  for(let i=0;i<48;i++){
   const a=PI/2-i*A,b=a-A
   rod(...arc(a,4.283,1.175),...arc(b,4.283,1.175),.025,'trim')
  }
  for(let r of [2.89,4.21])for(let [i,[a,b,h]] of stairs.entries()){
   const z=h-(i===14?0:.15)
   rod(...arc(a,r,z+1.17),...arc(b,r,h+1.17),.025,'trim')
   rod(...arc(a,r,z+.046),...arc(b,r,h+.046),.026,'frame')
  }
  for(let i=0;i<6;i++){
   const a=-PI/2-i*A,b=a-A
   rod(...arc(a,2.89,1.17),...arc(b,2.89,1.17),.025,'trim')
  }
  rod(...arc(-PI/2-6*A,2.89,1.17),...arc(-PI/2-6*A,4.273,1.175),.025,'trim')
  // A flush threshold from the pavement 30.5 to the first riser.
  box(40,73.865,-4.221,1.34,.956,.044,'stone')
 }
 const shaftGlass=({quad})=>{
  const pane=(a,b,r,H=0,L=0)=>quad([arc(a,r,H+.047),arc(b,r,L+.047),arc(b,r,L+1.165),arc(a,r,H+1.165)],'glass')
  for(let i=-48;i<42;i++)pane(PI/2+i*A,PI/2+(i+1)*A,i<0?4.283:4.273)
  for(let r of [2.89,4.21])for(let [i,[a,b,h]] of stairs.entries())pane(a,b,r,h-(i===14?0:.15),h)
  for(let i=0;i<6;i++)pane(-PI/2-i*A,-PI/2-(i+1)*A,2.89)
  const a=-PI/2-6*A
  quad([arc(a,2.89,.06),arc(a,4.273,.06),arc(a,4.273,1.17),arc(a,2.89,1.17)],'glass')
 }
 const terraceStone=skyPBR()
 terraceStone.customProgramCacheKey=()=> '8F-north-porcelain-v1'
 terraceStone.onBeforeCompile=sh=>{
  skyFinish(sh)
  sh.fragmentShader=sh.fragmentShader.replace('float roughnessFactor=surfaceSky198.x;', 'float roughnessFactor=mix(mix(surfaceSky198.x,.45,stripSky198),.4,trimSky198);')
   .replace('float metalnessFactor=surfaceSky198.y;', 'float metalnessFactor=mix(surfaceSky198.y,.85,trimSky198);')
  sh.vertexShader='varying vec3 skyUV195;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n skyUV195=position;')
  sh.fragmentShader='varying vec3 skyUV195;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+
   'vec2 uv=vec2(skyUV195.x-32.8,-skyUV195.z-62.0);vec2 t=uv/vec2(.60,1.20);vec2 edge=abs(fract(t-.5)-.5);vec2 width=max(fwidth(t),vec2(.00001));'+
   'vec2 q198=vec2(abs(skyUV195.x-40.),-skyUV195.z);vec2 dx198=max(fwidth(q198)*.5,vec2(.0001));'+
   'float deck198=1.-step(.0005,abs(skyUV195.y));float band198=deck198*step(56.48,q198.y)*step(q198.y,62.0);'+
   'float stripSky198=band198*(1.-smoothstep(1.2-dx198.x,1.2+dx198.x,q198.x));'+
   'float lip198=step(q198.x,6.)*deck198*(1.-smoothstep(.01-dx198.y,.01+dx198.y,abs(q198.y-62.)));'+
   'float trimSky198=max(lip198,band198*(1.-smoothstep(.01-dx198.x,.01+dx198.x,abs(q198.x-1.2))));'+
   'float fleck198=fract(sin(dot(floor(q198*110.),vec2(1.38,3.23)))*126.4);'+
   'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.693872,.597202,.450786)*(.94+.12*fleck198),stripSky198);'+
   'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.262251,.144128,.056128),trimSky198);'+
   // 7층 아치 데크 바닥은 -4.175 인데 -4.177±.0005 만 돌판으로 쳐서 민 색이던 것(12/29) → 넓힘
   'if(abs(skyUV195.y)<.0005 || abs(skyUV195.y+4.177)<.004){vec2 line=1.-smoothstep(vec2(0.),width,edge);'+
   'vec2 fine=line*min(vec2(1.),vec2(.0033,.00166)/width);float hash=fract(sin(dot(floor(t),vec2(1.62,4.73)))*178.63);float seed=uv.x*16.+sin(uv.x*23.)*.65+cos(uv.y*4.+uv.x*3.)*.44;float veins=sin(seed)*sin(uv.y*3.1+uv.x*4.6)+.44*cos(seed*1.7-uv.y);'+
   'float terraceShade=1.-.16*step(62.,-skyUV195.z)*(1.-smoothstep(.17,1.35,7.5-abs(skyUV195.x-40.)))-.17*(1.-smoothstep(.0,.45,abs(uv.y-16.)));'+
   'float ix=clamp(floor((skyUV195.x-40.)/4.40+.5),-1.,1.);vec2 d=vec2(skyUV195.x-40.-ix*4.4,uv.y-14.4);'+
   'float shade=1.-smoothstep(.97,1.52,length(d+vec2(.34,-.22)));terraceShade-=.09*shade+.18*(1.-smoothstep(.96,1.21,max(abs(d.x),abs(d.y))));'+
   'vec2 aLoc=vec2(skyUV195.x,-skyUV195.z);vec2 parasol=vec2(abs(aLoc.x-40.),aLoc.y-59.6);float dTable=min(length(parasol-vec2(14.,0.)),length(parasol-vec2(10.5,0.)));terraceShade-=.16*(1.-smoothstep(.85,1.07,dTable));terraceShade-=.2*(1.-smoothstep(.22,.61,abs(aLoc.y-53.04)))*(1.-smoothstep(5.87,6.43,abs(aLoc.x-40.)));if(skyUV195.y< -4.)terraceShade*=.84+.10*(1.-smoothstep(2.55,4.55,length(aLoc-vec2(40.,69.65))));diffuseColor.rgb*=terraceShade*(1.-max(fine.x,fine.y)*.44+(.014*veins+.06*(hash-.5))*(1.-smoothstep(.035,.17,width.x)));}'+
   // 쉼터 바닥: 탁자·소파 밑과 화단 옆 그늘
   'vec2 pr27=vec2(skyUV195.x,-skyUV195.z);if(pr27.y<52.&&abs(skyUV195.y-'+(capH+.001).toFixed(4)+')<.003){float s27=.20*(1.-smoothstep(.40,1.15,'+least('pr27',duo)+'))+.20*(1.-smoothstep(.75,1.45,'+least('pr27',nook)+'));'+
   'float w27=pr27.x<40.?min(pr27.x-30.12,33.38-pr27.x):49.88-pr27.x;s27+=.16*(1.-smoothstep(-.05,.28,w27))*step(pr27.y,50.25);s27+=.16*(1.-smoothstep(-.05,.28,pr27.y-40.57));diffuseColor.rgb*=1.-min(.32,s27);}')
 }
 attach('하늘 마당 · 8층 다리와 데크',null,deckFloor,terraceStone)
 attach('북쪽 저철분 유리',null,({quad})=>{
  for(let i=0;i<16;i++){
   const x=32.5+15*i/16,u=x+15/16,y=facade(x)-.061,v=facade(u)-.061
   quad([[x,y,.058],[u,v,.058],[u,v,1.16],[x,y,1.16]],'glass')
  }
 },rimGlass)
 // One instanced lounge prototype. The sofa looks to the north.
 function island({near,box,pot,rod,quad},arms=true,shade=1.5){
  box(0,0,0,2,2,.009,'rim');if(near)box(0,0,.009,1.919,1.919,.005,'rug')
  box(0,-.574,.092,1.4,.85,.179,'frame')
  box(0,-.503,.271,1.32,.656,.124,'fabric')
  box(0,-.914,.263,1.4,.17,.419,'fabric')
  if(near){
   for(const s of [-1,1]){
    if(arms)box(.661*s,-.535,.27,.078,.688,.19,'teak')
    box(.317*s,-.786,.407,.592,.13,.293,s>0?'fabric':'plum')
    box(.317*s,-.717,.427,.565,.008,.247,s>0?'#F3E9DA':'#59394A')
    if(arms)box(.661*s,-.535,.46,.082,.687,.014,'trim')
    for(const y of [-.9,-.263])box(.54*s,y,.014,.078,.078,.078,'frame')
   }
  }
  for(const s of [-1,1]){
   const x=.617*s,y=.524
   pot(x,y,.014,.259,.212,'frame',10,.318)
   pot(x,y,.226,.37,.151,'fabric',12)
   const n=near?8:4
   for(let k=0;k<n;k++){
    const a=-1.16+2.26*(k+.5)/n
    box(x+s*.342*cos(a),y+.342*sin(a),.363,.061,.820/n,.323,'fabric',s*a)
    if(near)box(x+s*.344*cos(a),y+.344*sin(a),.686,.057,.827/n,.014,'#DBCEB3',s*a)
   }
  }
  box(0,.168,.014,.6,.6,.118,'stone')
  pot(0,.120,.132,.135,.192,'frame',9,.115)
  pot(0,.120,.324,.30,.056,'stone',16)
  if(shade)pot(0,0,.38,.025,2.22,'trim',7)
  if(near){
   pot(.16,.26,.38,.064,.034,'trim');pot(.16,.26,.414,.033,.156,'frame')
   pot(.16,.26,.57,.065,.098,'#F4EFEA',8,.047);pot(.16,.26,.668,.046,.012,'trim')
  }
  if(!shade)return
  const n=near?24:12
  function canvas(a,k){
   const r=k===0?0:k===1?.427*shade:shade,t=2*PI*a/n
   const z=[2.56,2.425,2.125][k]-(near&&a%2?.021*k:0)
   return [cos(t)*r,sin(t)*r,z]
  }
  for(let k=0;k<n;k++){
   const shade=1+.027*cos(k*PI)
   const top=canvas(k,0),v=canvas(k,2),w=canvas(k+1,2)
   if(near){
    quad([top,canvas(k,1),canvas(k+1,1)],'shade',shade)
    quad([canvas(k,1),v,w,canvas(k+1,1)],'shade',shade)
    quad([v,[v[0],v[1],v[2]-.04],[w[0],w[1],w[2]-.04],w],'shade',.89)
    if(k%2===0)rod(0,0,2.424,...v,.011,'trim')
   }else quad([top,v,w],'shade')
  }
 }
 attach('전망 라운지 · 3섬',data.islands,island)
 attach('양측 화단 · 8개',data.planters,({box,leaf,near,quad})=>{
  box(0,0,0,.5,2.398,.571,'stone');box(0,0,.571,.5,2.398,.029,'trim')
  if(near)box(0,0,.60,.427,2.31,.014,'frame')
  for(let k=0;k<(near?8:4);k++){
   const y=(k+.5)*(near?.3:.6)-1.2
   leaf(0,y,.707,.223,near?.235:.37,.224+.061*cos(k*1.54),k%3?'#4F7A3A':'#668146')
   if(near)for(let j=0;j<4;j++){
    const s=sin(k*3+j*2.951),h=.94+.182*(.5+.5*s),x=s*.165
    quad([[x-.045,y,.689],[x+.045,y+.064,.7],[x*.61,y+.12,h]],j===3?'#D8C9A3':'#9B9B53')
   }
  }
 })
 attach('올리브 · 2개',data.olives,({pot,leaf,near,rod})=>{
  pot(0,0,0,.338,.90,'#C9BFAE',12,.5)
  if(near){
   pot(0,0,.90,.441,.016,'frame',12)
   for(let i=0;i<7;i++)leaf(cos(i*2.2)*.252,sin(i*2.2)*.252,.925,.142,.147,.076,'#748453')
  }
  rod(0,0,.90,.053,0,1.86,.064,'#6B5A48')
  const n=near?8:3
  for(let k=0;k<n;k++){
   const a=2*PI*k/n,x=.29*cos(a),y=.24*sin(a),h=1.97+.18*sin(1.52*k)
   if(near)rod(.023,0,1.22,x,y,h,.03,'#6B5A48')
   leaf(x,y,h,.383,.322,.35,k%2?'#849560':'#97A777')
   if(near)leaf(x*1.27,y*1.25,h+.091,.247,.209,.229,k%2?'#A5B073':'#8A9A6B')
  }
 })
 const front=[],sides=[],wheel=[],rear=[],buddy=[]
 // 양 끝 두 조(4석)는 쉼터로 나가는 길(폭 1.8 m)을 비우려고 쉼터 남쪽 끝으로 옮김. 전체 18석 그대로
 for(let p=1;p<8;p++){
  const u=40+(p-4)*1.77
  front.push([u-.365,53.01],[u+.365,53.01]);if(p<7)sides.push([u+.885,53.01])
 }
 for(let i=0;i<20;i++)rear.push([40+(i-9.5)*.6,54.98])
 for(let s of [-1,1]){
  for(let i=0;i<2;i++)wheel.push([40+s*(11.1+1.224*i),53.01])
  // Mobile buddy chairs flank the level wheelchair approach.
  buddy.push([40+s*13.3,52.44],[40+s*13.3,53.58])
 }
 const bistro=[[26,59.6],[29.5,59.6],[50.5,59.6],[54,59.6]]
 const fire=[[32.75,66],[47.25,66],[22.75,57.5],[57.25,57.5]]
 const lanterns=[[34.34,61.68,0],[45.66,61.68,0],[23.25,58.9,0],[56.75,58.9,0]].concat([[30.4,44.3],[33.1,44.3],[30.4,47.1],[33.1,47.1]].map(p=>[...p,capH]))
 const benches=[[36.8,58.21],[43.2,58.21]] // 무대 계단과 사이 1.65 m: 쉼터 두 곳으로 가는 하나뿐인 길이라 0.65 m 북쪽으로(12/27)
 const boards=[[34.6,61.3],[45.4,61.3]]
 // [x, y, 바닥, 줄 방향, 줄 반 길이]
 const lights=[]
 for(const [x,y,X,Y,h] of rails.filter(r=>r[1]<52.07&&r[3]<52.07)){
  const l=Math.hypot(X-x,Y-y),n=Math.max(1,Math.round(l/4.3)),u=(X-x)/l,v=(Y-y)/l
  if(l<3.5&&h)continue // 짧은 조각은 옆 줄이 이어서 덮음
  const cx=(x+X)/2,side=u?1:cx<40?(cx<31?1:-1):(cx>49?-1:1),nx=u?0:.089*side,ny=u?.089:0
  const a=y>52&&Y>52&&x!==33.89?[Math.min(x,X)-(cx>40?3.41:0),Math.max(x,X)+(cx<40?3.41:0)]:null
  const m=a?2:n,L=a?a[1]-a[0]:l
  for(let i=0;i<m;i++){const t=L*(i+.5)/m;lights.push(a?[a[0]+t,y+ny,Math.abs(a[0]+t-40)<13.8?capH:0,1,0,L/m/2]:[x+u*t+nx,y+v*t+ny,h,u,v,L/m/2])}
 }
 const joins=[[32.5,62,1],[47.5,62,-1]]
 const calls=fire.slice(2),exits=[[32.5,61.8],[47.5,61.8]]
 const emergency=[24,32,40,48,56].map(x=>[x,61.6]).concat([[40,52.6]],[31.75,48.25].flatMap(x=>[41.95,46,50.9].map(y=>[x,y])))
 const hydrants=[[barL+.6,55.5],[barR-.6,55.5]]
 const raised=points=>points.map(([x,y])=>[x,y,capH])
 Object.assign(data,{terrace:[22.5,57.5,52,62],deck,caps,pads,slopes,roofs,capH,ramps,duo,nook,shrubs,bins,ext,armE,armW,rails,boards,calls,exits,emergency,hydrants,stair:{center:[40,69.65],shaft:4.25,radii:[2.89,4.21],steps:28,rise:.15,landing:32.6,start:[40,73.9],end:[40,65.4]},front,rear,sides,wheel,buddy,bistro,benches,fire,lanterns,lights,joins,water:[57.12,60.86],aisle:[38.8,41.2],screens:52,wheelchairs:4,doorways:[[32.5,63.7,3.4],[47.5,63.7,3.4]]})
 const furniture=()=>{
  const lounge=({near,box,rod,quad})=>{
   box(0,.004,.16,.702,.812,.103,'frame')
   box(0,-.043,.263,.655,.684,.117,'plum')
   for(let x of [-.33,.33]){
    box(x,.017,.392,.054,.683,.045,'teak')
    if(near)for(let y of [-.294,.301]){
     rod(x,y,.014,x*.945,y*.88,.409,.022,'frame')
    }
   }
   const L=[[-.32,.217,.28],[.32,.217,.28],[.32,.32,.69],[-.32,.32,.69]]
   const R=L.map(([x,y,h])=>[x,y+.094,h-.023])
   quad(L,'plum',1.06);quad(R.slice().reverse(),'plum')
   for(let i=0;i<4;i++){
    let j=(i+1)%4
    quad([L[i],R[i],R[j],L[j]],'plum',.9)
    if(near)rod(...L[i],...L[j],.01,'#714458')
   }
   if(!near)box(0,.02,.008,.54,.53,.155,'frame')
  }
  attach('자두색 라운지 14석',raised(front),lounge)
  // 같은 물건을 도면 위에서 90도 돌려 그림(s 1 = 왼쪽으로, -1 = 오른쪽으로)
  const turned=(draw,s)=>k=>draw({near:k.near,
   box:(x,y,h,w,d,H,c,a=0)=>k.box(-s*y,s*x,h,w,d,H,c,a+s*PI/2),pot:(x,y,...r)=>k.pot(-s*y,s*x,...r),
   rod:(x,y,h,X,Y,H,r,c)=>k.rod(-s*y,s*x,h,-s*Y,s*X,H,r,c),quad:(p,...r)=>k.quad(p.map(([x,y,h])=>[-s*y,s*x,h]),...r)})
  attach('쉼터 · 자두색 라운지(동쪽 봄) 2석',raised(armE),turned(lounge,1))
  attach('쉼터 · 자두색 라운지(서쪽 봄) 2석',raised(armW),turned(lounge,-1))
  attach('청동 테 사이드 테이블',raised(sides),({box,near})=>{
   box(0,0,0,.24,.34,.421,'stone');box(0,0,.421,.30,.40,.029,'trim')
   if(near)box(0,0,.45,.273,.373,.006,'tile')
  })
  attach('티크 스툴 20석',rear,({pot,near,rod,box,quad})=>{
   pot(0,0,1.148,.225,.034,'teak',14)
   pot(0,0,1.182,.211,.026,'plum',14)
   if(near){
    for(let x of [-1,1])for(let y of [-1,1])rod(x*.151,y*.151,.458,x*.112,y*.112,1.174,.017,'frame')
    for(let j=0;j<12;j++)rod(.188*cos(j*PI/6),.188*sin(j*PI/6),.702,.188*cos((j+1)*PI/6),.188*sin((j+1)*PI/6),.702,.013,'trim')
    for(let x of [-.159,.159])rod(x,.147,1.13,x,.147,1.37,.014,'frame')
    for(let j=-3;j<3;j++){
     const a=j*.32,b=a+.32
     box(.205*sin(a+.16),.205*cos(a+.16),1.314,.068,.038,.09,'teak',-(a+.16))
    }
   }else{
    pot(0,0,.458,.141,.69,'frame',4,.081)
    box(0,.177,1.19,.36,.07,.206,'teak')
   }
  })
  attach('동반자용 이동식 의자',raised(buddy),({pot,rod,near})=>{
   pot(0,0,.397,.196,.045,'teak',12);pot(0,0,.442,.191,.028,'plum',12)
   if(near)for(let j=0;j<3;j++)rod(.145*cos(j*2.094),.145*sin(j*2.094),0,.1*cos(j*2.094),.1*sin(j*2.094),.402,.019,'frame')
   else pot(0,0,0,.11,.397,'frame',4)
  })
  attach('휠체어 공간 · 황동 원',raised(wheel),({box,pot,rod,near,quad})=>{
   for(let i=0;i<36;i++){
    const a=i*PI/18,b=a+PI/18
    quad([[.588*cos(a),.588*sin(a),.005],[.6*cos(a),.6*sin(a),.005],[.6*cos(b),.6*sin(b),.005],[.588*cos(b),.588*sin(b),.005]],'bronze')
   }
   if(near){
    pot(-.049,.18,.004,.042,.003,'trim')
    const p=[[-.049,.116],[-.049,-.032],[.083,-.032],[.139,-.128],[.184,-.109]]
    for(let i=1;i<p.length;i++)rod(...p[i-1],.006,...p[i],.006,.014,'trim')
    for(let j=0;j<15;j++){const a=1.76+j*.274,b=a+.274;rod(-.067+.117*cos(a),-.056+.117*sin(a),.005,-.067+.117*cos(b),-.056+.117*sin(b),.005,.012,'trim')}
   }
   box(.36,-.772,.054,.024,.024,.59,'frame')
   pot(.36,-.745,.64,.074,.022,'trim',8)
  })
  attach('테라조 선반 · 발걸이 · 수납식 차양',null,({box,rod,near,quad})=>{
   box(40,54.132,.458,barW,.125,.983,'#3A3633')
   box(40,54.14,1.441,barW,.35,.067,'#E4DDD0')
   box(40,54.318,1.46,barW,.009,.022,'trim')
   rod(barL+.01,54.432,.696,barR-.01,54.432,.696,.02,'trim')
   if(near)for(let i=-5;i<=5;i++)rod(40+i*1.2,54.16,.696,40+i*1.2,54.43,.696,.014,'frame')
   box(40,55.451,.302,barW,.114,.106,'frame')
   box(40,55.512,.321,barW-.09,.012,.032,'shade')
   for(let [x,y,X,Y,h] of rails){
    const a=Math.atan2(Y-y,X-x)
    box((X+x)/2,(Y+y)/2,h+.004,Math.hypot(X-x,Y-y),.083,.096,'frame',a)
    rod(x,y,h+1.175,X,Y,h+1.175,.025,'trim')
   }
   // 난간이 꺾이거나 높이가 바뀌는 곳의 기둥
   for(const s of [-1,1])for(const [u,v,h] of [[13.8,52.065,0],[10.39,52.065,capH],[6.11,52.065,capH],[10.39,40.06,capH],[6.11,40.06,capH]])rod(40+s*u,v,h,40+s*u,v,capH+1.198,.028,'trim')
   for(const [x,y,h,u,v,d]of lights){
    potLight(x,y,h)
    rod(x,y,h+.594,x,y,h+1.25,.016,'frame')
    for(let i=-5;i<5;i++){
     const cable=t=>[x+u*d*t/5,y+v*d*t/5,h+1.25-.22*(1-(1-Math.abs(t/5))**2)]
     rod(...cable(i),...cable(i+1),.009,'#1A1A1A')
    }
   }
   function potLight(x,y,h){
    rod(x,y,h,x,y,h+.513,.075,'frame');rod(x,y,h+.513,x,y,h+.566,.064,'trim');rod(x,y,h+.566,x,y,h+.60,.075,'frame')
    quad([[x-.052,y-.052,h+.602],[x+.052,y-.052,h+.602],[x+.052,y+.052,h+.602],[x-.052,y+.052,h+.602]],'frame')
   }
  })
  attach('지붕 안전유리',null,({quad,near})=>{
   for(let [x,y,X,Y,h] of rails){
    const m=near?Math.ceil(Math.hypot(X-x,Y-y)/1.5):1
    for(let i=0;i<m;i++){
     const l=(i+.003)/m,r=(i+.997)/m
     quad([[x+(X-x)*l,y+(Y-y)*l,h+.10],[x+(X-x)*r,y+(Y-y)*r,h+.10],[x+(X-x)*r,y+(Y-y)*r,h+1.168],[x+(X-x)*l,y+(Y-y)*l,h+1.168]],'glass')
    }
   }
  },rimGlass)
  attach('물과 분리수거 · 소화기함 · 랜턴',null,({box,rod,near,pot,leaf,quad})=>{
   for(let [x,y]of fire){
    const s=x<40?1:-1,roof=y<60
    if(roof){
     box(x,y,0,.3,2,1.363,'stone');box(x,y,1.363,.315,2.012,.037,'trim')
    }
    const u=roof?x+.15*s:x-.163*s
    if(!roof)box(u-.067*s,y,.44,.143,.53,.835,'stone')
    box(u+.003*s,y,.457,.019,.45,.75,roof?'#B3261E':'frame')
    if(near){
     box(u+.016*s,y,.523,.012,.347,.568,roof?'#91322A':'#392F24')
     pot(u+.029*s,y,.617,.051,.281,'#B3261E',8)
     box(u+.082*s,y,.89,.025,.124,.031,'#EEE5CF')
     box(u+.037*s,y,1.14,.023,.29,.034,'#B3261E')
    }
    if(roof){
     // Enamel call point, stainless bezel and push button on the cabinet.
     box(u+.023*s,y,1.225,.040,.188,.121,'#EDEAE3')
     rod(u+.040*s,y,1.286,u+.063*s,y,1.286,.051,'#B3261E')
    }
   }
   for(const [x,y] of hydrants){
    box(x,y,.116,.844,.064,.297,'#B3261E')
    box(x,y+.034,.132,.803,.012,.262,'#91322A')
    box(x,y+.043,.231,.211,.014,.043,'#EDEAE3')
    box(x+.34,y+.045,.194,.025,.025,.132,'trim')
   }
   for(const [x,y] of boards){
    box(x,y,0,.56,.18,.035,'trim')
    for(const s of [-1,1])box(x+s*.206,y,.035,.041,.054,.233,'frame')
    box(x,y,.26,.6,.071,1.2,'trim')
   }
   for(const [x,y] of exits){
    box(x,y,0,.036,.052,.875,'trim')
    box(x,y,.875,.396,.049,.125,'#009A44')
    const s=x<40?-1:1
    rod(x-.115,y-.028,.938,x+.115,y-.028,.938,.009,'#FFFFFF')
    for(const d of [-1,1])rod(x+.115*s,y-.028,.938,x+.075*s,y-.028,.938+.038*d,.009,'#FFFFFF')
   }
   for(const [x,y] of emergency){
    const h=y<54?capH:0
    pot(x,y,h,.089,.008,'trim',12)
    pot(x,y,h+.008,.066,.004,'#F4F1EA',12)
   }
   for(let [x,y,h]of lanterns){
    box(x,y,h+.01,.30,.30,.047,'frame')
    box(x,y,h+.057,.247,.247,.34,'#F4EFEA')
    box(x,y,h+.397,.30,.30,.04,'frame')
    if(near)for(let i of [-.134,.134])for(let j of [-.134,.134])box(x+i,y+j,h+.04,.019,.019,.375,'trim')
   }
   // 쉼터 휴지통: 물 마시는 곳 옆 분리수거함과 같은 모양, 넣는 구멍 둘(일반·재활용)
   for(const [x,y] of bins){
    box(x,y,capH,.60,.36,.95,'frame');box(x,y,capH+.95,.62,.38,.02,'trim')
    for(const j of [-.15,.15]){pot(x+j,y,capH+.97,.105,.012,'trim',10);pot(x+j,y,capH+.982,.085,.002,'#211D17',10);box(x+j,y+.184,capH+.62,.12,.012,.10,j<0?'rug':'#7E9A6A')}
   }
   // Wall-mounted 1.2 m station. Its taps and cup return face the lounge.
   const [x,y]=data.water
   box(x,y,0,.5,1.2,.992,'frame')
   box(x,y,.992,.532,1.208,.058,'#E4DDD0')
   box(x-.251,y,.224,.012,.926,.39,'#211F1D')
   for(let j of [-.3,.3]){
    rod(x+.123,y+j,1.05,x+.123,y+j,1.392,.021,'trim')
    rod(x+.123,y+j,1.392,x-.115,y+j,1.392,.021,'trim')
    rod(x-.115,y+j,1.392,x-.115,y+j,1.315,.016,'trim')
    pot(x-.085,y+j,1.05,.121,.016,'frame',9)
   }
   box(x,59.54,0,.424,1.20,.95,'frame')
   for(let j of [-.4,0,.4]){
    pot(x,59.54+j,.95,.141,.016,'trim',10);pot(x,59.54+j,.966,.116,.002,'#211D17',10)
    box(x-.213,59.54+j,.61,.012,.084,.08,'rug')
   }
   for(let X of [33.88,46.12]){
    pot(X,76.94,0,.249,.14,'frame')
    box(X,76.94,.139,.365,.365,.716,'frame')
    box(X,76.94,2.079,.5,.5,.155,'frame')
    rod(X,76.94,.856,X,76.94,2.076,.111,'#CEA679')
    for(let i of [-.175,.175])for(let j of [-.175,.175])box(X+i,76.94+j,.842,.026,.026,1.248,'trim')
   }
  })
  const bistroSet=(sides,R)=>({box,pot,near,rod,quad,leaf})=>{
   pot(0,0,.675,.4,.065,'#E4DDD0',18)
   box(0,0,0,.6,.6,.108,'stone')
   pot(0,0,.108,.11,.567,'frame',8,.064)
   pot(0,0,.74,.028,1.855,'trim',9)
   for(let j=0;j<12;j++){
    const v=j*PI/6,w=v+PI/6
    const p=[R*cos(v),R*sin(v),2.1],q=[R*cos(w),R*sin(w),2.1]
    quad([[0,0,2.59],p,q],'shade',1+.03*cos(j*PI))
    if(near){rod(0,0,2.53,...p,.012,'trim');pot(p[0],p[1],2.087,.019,.031,'trim',5)}
   }
   pot(.2,.154,.74,.064,.049,'trim',8)
   rod(.2,.154,.785,.2,.154,.946,.014,'frame')
   pot(.2,.154,.946,.065,.094,'#F4EFEA',9,.045)
   if(R<1){pot(0,0,1.22,.05,.09,'frame',8);rod(.04,0,1.265,.13,0,1.265,.011,'trim');rod(.13,0,1.265,.13,0,1.19,.011,'trim');pot(0,0,2.04,.052,.07,'frame',8)} // 접는 손잡이와 살 고리
   for(const j of sides){
    let a=j*PI/2,c=cos(a),s=sin(a),u=(x,y)=>[x*c-y*s,x*s+y*c]
    box(...u(.829,0),.379,.512,.532,.076,'fabric',a)
    box(...u(1.063,0),.455,.056,.522,.337,'rug',a)
    if(near){
     for(let y of [-.251,.251]){
      for(let x of [.615,1.017])rod(...u(x,y),.005,...u(x,y*.91),.616,.018,'frame')
      box(...u(.85,y),.616,.476,.041,.035,'teak',a)
     }
     for(let i=-5;i<=5;i++)rod(...u(1.03,.041*i),.43,...u(1.03,.041*i),.789,.01,'fabric')
    }else box(...u(.811,0),0,.361,.421,.379,'frame',a)
   }
  }
  attach('파라솔과 비스트로 4조',bistro,bistroSet([0,1,2,3],1))
  // 쉼터 서쪽: 2인 탁자와 접는 파라솔 6조. 의자는 남북으로 마주 봄
  attach('쉼터 · 2인 탁자 6조',raised(duo),bistroSet([1,3],.95))
  // 쉼터 동쪽: 낮은 소파 3조. 하늘 마당 소파를 돌려 등을 바깥 난간 쪽으로(난간에서 0.6 m)
  attach('쉼터 · 낮은 소파 2조와 파라솔',raised([nook[0],nook[2]]),turned(k=>island(k,false,1.2),1))
  attach('쉼터 · 가운데 볕 드는 소파',raised([nook[1]]),turned(k=>island(k,false,0),1)) // 팔걸이 없는 소파: 옆에서 들어가 앉음
  // 가장자리 화단: 딛고 올라설 턱이 없게 테는 바닥에서 4 cm, 풀만 자람
  const bed=wide=>({box,leaf,quad,near})=>{
   const at=(u,v)=>wide?[u,v]:[v,u],size=(u,v)=>wide?[u,v]:[v,u]
   box(0,0,0,...size(1.6,.45),.036,'trim');box(0,0,.036,...size(1.56,.41),.006,'#3F3A2C')
   for(let k=0;k<8;k++){
    const u=(k+.5)*.2-.8,g=sin(k*2.7)
    for(const v of [-.105,.105])leaf(...at(u+v*.4,v),.135+.02*g,...size(.135,.115),.105+.03*sin(k*1.9+v*20),(k+(v>0))%3?'#668249':'#7E8A5A')
    if(near)for(let j=0;j<3;j++){const v=-.12+.12*j,[x,y]=at(u,v),[X,Y]=at(u+.07*g,v+.05*sin(k+j*2)),h=.33+.10*sin(k*1.3+j*2.2)
     quad([[x-.03,y-.012,.12],[x+.03,y+.012,.12],[X,Y,h]],j===1?'#8C7BB0':'#83957C')}
   }
  }
  attach('쉼터 · 긴 화단',raised(bedLong),bed(false))
  attach('쉼터 · 남쪽 화단',raised(bedWide),bed(true))
  attach('쉼터 · 큰 화분',raised(shrubs),({pot,leaf,near,rod})=>{
   pot(0,0,0,.21,.52,'#C9BFAE',12,.28);pot(0,0,.52,.245,.014,'frame',12)
   for(let i=0;i<4;i++)rod(0,0,.55,.17*cos(i*1.6),.17*sin(i*1.6),1.0,.018,'#6B5A48')
   for(let i=0;i<9;i++){const a=i*2.4,r=i?.18:0;leaf(r*cos(a),r*sin(a),1.02+.14*sin(i*1.7),.19,.18,.18,i%2?'#668340':'#849560')}
   if(near)for(let i=0;i<10;i++){const a=i*2.1;leaf(.27*cos(a),.27*sin(a),1.05+.16*sin(i*2.3),.06,.06,.05,i%3?'#F4EFEA':'#D9A9A0')}
  })
  // 소화기와 표지: 전 층 공통 모양(sign26.js) 등판형. 앞면이 앉은 사람 쪽(남)을 봄
  globalThis.Sign26?.post?.(T,root,capH,ext.map(([x,y])=>[x,y,-PI/2,'post',.4,0]))
  attach('허브 화단 벤치',benches,({box,near,leaf,quad})=>{
   box(0,.098,0,4,.402,.571,'stone');box(0,.098,.571,4,.407,.029,'trim')
   box(0,-.141,.056,3.724,.313,.282,'frame')
   box(0,-.141,.392,4,.319,.058,'teak')
   if(near)box(0,-.117,.337,3.70,.15,.055,'frame')
   for(let i=0;i<(near?17:9);i++){
    let x=-1.82+3.64*i/(near?16:8)
    leaf(x,.115,.715,.222,.147,.143+.056*cos(i*.78),i%3===0?'#83957C':'#668249')
    if(near&&i%2===0)for(let j of [-.06,.06])leaf(x+j,.115,.898,.033,.033,.14,'#8C7BB0')
   }
  })
  attach('곡선 입구와 반송',null,({box,near,pot,leaf,rod,quad})=>{
   for(let [x,y,s]of joins){
    for(let i=0;i<16;i++){
     let a=PI*i/32,b=a+PI/32
     const v=(u,r,z)=>[x+s*r*cos(u),y-r*sin(u),z]
     quad([v(a,1.5,0),v(b,1.5,0),v(b,1.5,.6),v(a,1.5,.6)],'stone')
     quad([[x,y,.599],v(a,1.5,.599),v(b,1.5,.599)],'frame')
     rod(...v(a,1.49,.599),...v(b,1.49,.599),.021,'trim')
     rod(...v(a,1.54,.007),...v(b,1.54,.007),.008,'bronze')
     if(near)leaf(...v(a,1.245,.683),.181,.181,.107,'#668340')
    }
    for(let a of [0,PI/2])quad([[x,y,0],[x+s*1.5*cos(a),y-1.5*sin(a),0],[x+s*1.5*cos(a),y-1.5*sin(a),.60],[x,y,.60]],'stone')
    const u=x+s*.64,v=y-.64
    rod(u,v,.591,u+.074,v,1.34,.077,'#6B5A48')
    for(let j=0;j<7;j++){
     let a=j*2.3,U=u+.392*cos(a),V=v+.381*sin(a),h=1.27+.37*sin(j*3.7)
     if(near)rod(u+.034,v,.8,U,V,h,.036,'#6B5A48')
     leaf(U,V,h,.373,.335,.222,j%2?'#486D3C':'#628253')
     if(near)leaf(U,V,h+.088,.247,.261,.135,'#6D8B52')
    }
   }
  })
 }
const outdoorLight={value:0}
 const baseStone=terraceStone.onBeforeCompile
 terraceStone.onBeforeCompile=sh=>{
  baseStone(sh)
  sh.uniforms.skyNight195=outdoorLight
  sh.fragmentShader='uniform float skyNight195;\n'+sh.fragmentShader.replace('#include <output_fragment>',[
   'if(skyNight195>.04){',
   'vec2 plan195=vec2(skyUV195.x,-skyUV195.z);',
   'float x195=plan195.x,y195=plan195.y,h195=skyUV195.y;',
   'float isNight195=smoothstep(.74,1.,skyNight195);',
   'float duo27='+least('plan195',duo)+',lan27='+least('plan195',lanterns.slice(4))+',sofa27='+least('plan195',nook)+';',
   'float entry195=min(distance(plan195,vec2(34.34,61.68)),distance(plan195,vec2(45.66,61.68)));',
   'float b195='+least('plan195',lights)+';',
   'float flower195=min(distance(plan195,vec2(23.25,58.9)),distance(plan195,vec2(56.75,58.9)));',
   'vec2 parasol195=vec2(abs(x195-40.),y195-59.6);float lamp195=min(length(parasol195-vec2(14.,0.)),length(parasol195-vec2(10.5,0.)));',
   'float w195=length(plan195-vec2(40.,69.65));',
   'float dark195=min(abs(x195-32.5),abs(x195-47.5));',
   'float pool195=.17*exp(-4.5*abs(w195-4.25))*step(62.,y195)+.21*exp(-2.9*dark195)*step(65.3,y195);',
   'pool195+=.24*exp(-1.63*entry195*entry195)+.25*exp(-1.84*flower195*flower195)+.12*exp(-1.29*lamp195*lamp195);',
   'pool195+=.13*exp(-3.2*b195)+.12*exp(-1.29*duo27*duo27)+.25*exp(-1.84*lan27*lan27)+.12*exp(-1.1*sofa27);',
   'pool195+=.12*exp(-4.6*abs(y195-57.94))*(1.-smoothstep(1.94,2.32,abs(abs(x195-40.)-3.2)));',
   'float behind195=clamp(floor((x195-40.)/4.4+.5),-1.,1.);',
   'pool195+=.19*exp(-1.1*distance(plan195,vec2(40.+4.4*behind195,76.4)));',
   'if(h195< -4.0)pool195=.04+.22*exp(-3.0*abs(w195-4.15));',
   'float edge195=.13*exp(-5.2*abs(y195-53.9))*(1.-smoothstep(6.05,6.5,abs(x195-40.)))+.12*exp(-4.2*abs(y195-77.6));',
   'outgoingLight+=vec3(1.,.55,.215)*(pool195*isNight195+edge195*min(1.,skyNight195*2.));',
   '}',
   '#include <output_fragment>'
  ].join('\n'))
 }
 terraceStone.customProgramCacheKey=()=> '8F-haneul-stone-198'


 furniture()
 // One shared G8-1 face, including the local file viewer before trade art loads.
 function boardMaterial(){
  const id='8F_하늘마당_안내판'
  if(window.R19Art?.has(id))return R19Art.texture(id)
  const c=document.createElement('canvas')
  c.width=512;c.height=1024
  const g=c.getContext('2d')
  const ink='#332C28',gold='#AB824A',paper='#F4EFE4',plum='#4A2A3C'
  g.fillStyle=paper;g.fillRect(0,0,512,1024)
  g.lineCap='round';g.lineJoin='round';g.textAlign='center'
  const label=(v,x,y,n,c=ink,ff='"Malgun Gothic",sans-serif')=>{
   g.fillStyle=c;g.font='bold '+n+'px '+ff;g.fillText(v,x,y)
  }
  function stroke(c,w,...p){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath()
   for(const [x,y] of p)g.lineTo(x,y)
   g.stroke()
  }
  function circle(x,y,r,c,w=5){
   g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.lineWidth=w;g.strokeStyle=c;g.stroke()
  }
  label('AN',221,100,84,ink,'Georgia,serif')
  label('’',292,100,84,gold,'Georgia,serif')
  label('S',332,100,84,ink,'Georgia,serif')
  stroke(gold,2,[151,116],[361,116]);label('백 화 점',256,153,24)
  label('하늘 마당',256,261,73,plum)
  stroke(gold,3,[42,310],[470,310])
  const captions=['금연 구역','남은 음식 가져가기','유리병 반입 금지','휠체어 전용 자리']
  for(let i=0;i<4;i++){
   const y=389+125*i
   circle(89,y,40,plum,4)
   label(captions[i],305,y+13,34)
   if(i===0){
    stroke(ink,7,[65,y+6],[101,y+6]);stroke(ink,7,[109,y+6],[112,y+6])
    stroke(ink,3,[111,y-4],[106,y-10],[112,y-18])
   }
   if(i===1){
    stroke(ink,5,[69,y-8],[109,y-8],[105,y+20],[73,y+20],[69,y-8])
    stroke(ink,4,[80,y-8],[83,y-19],[95,y-19],[98,y-8])
   }
   if(i===2)stroke(ink,5,[83,y-23],[95,y-23],[95,y-9],[102,y-1],[102,y+23],[76,y+23],[76,y-1],[83,y-9],[83,y-23])
   if(i===0||i===2)stroke('#B8613E',6,[63,y-26],[115,y+26])
   if(i===3){
    circle(84,y-22,5,ink,4);circle(83,y+8,15,ink,4)
    stroke(ink,5,[84,y-11],[87,y+1],[100,y+1],[107,y+15],[114,y+12])
   }
  }
  stroke(gold,3,[42,857],[470,857])
  label('이용 시간',256,912,29,plum)
  label('10:00 – 22:00',256,981,51,ink,'Georgia,serif')
  const texture=new T.CanvasTexture(c)
  texture.encoding=T.sRGBEncoding;texture.anisotropy=4
  return texture
 }
 const guides=new T.InstancedMesh(new T.PlaneGeometry(.577,1.176),new T.MeshBasicMaterial({map:boardMaterial(),toneMapped:false}),boards.length)
 guides.name='8F_하늘마당_안내판'
 boards.forEach(([x,y],i)=>guides.setMatrixAt(i,new T.Matrix4().makeTranslation(x,.86,-y+.037)))
 guides.frustumCulled=false;root.add(guides)
 attach('회랑 · 7층 통로',null,({box,quad,near,rod})=>{
  for(let i=0;i<16;i++){
   const x=32.51+i*14.98/16,u=x+14.98/16,y=facade(x)-.075,v=facade(u)-.075
   quad([[x,62.16,-4.175],[u,62.16,-4.175],[u,v,-4.175],[x,y,-4.175]],'tile')
   rod(x,y,-3.015,u,v,-3.015,.024,'trim')
   rod(x,y,-4.13,u,v,-4.13,.036,'frame')
  }
 },terraceStone)
 attach('회랑 · 저철분 유리',null,({quad})=>{
  for(let i=0;i<16;i++){
   const x=32.51+i*14.98/16,u=x+14.98/16,y=facade(x)-.075,v=facade(u)-.075
   quad([[x,y,-4.104],[u,v,-4.104],[u,v,-3.02],[x,y,-3.02]],'glass')
  }
 },rimGlass)
 attach('계단 · 7층 → 8층',null,tread)
 attach('계단 · 곡면 유리',null,shaftGlass,rimGlass)
 attach('아치 · 트래버틴 홈판과 청동 액자',null,({box,quad,near,rod})=>{
  for(let s of [-1,1]){
   const x=40+s*7.5
   for(let [a,b]of [[61.78,62],[65.4,77.72]]){
    const h0=b-a
    box(x+s*.074,(a+b)/2,0,.14,h0,3.59,'#E4DACB')
    box(x,(a+b)/2,.025,.012,h0,2.375,'tile')
    box(x-s*.026,(a+b)/2,.025,.028,h0,.097,'frame')
    box(x-s*.016,(a+b)/2,3.59,.046,h0,.030,'trim')
    if(near&&h0>1)for(let y=a+.06;y<b;y+=.06)quad([[x-s*.007,y,.133],[x-s*.007,y+.009,.133],[x-s*.007,y+.009,2.373],[x-s*.007,y,2.373]],'#C5B395')
   }
   for(let y of [61.95,65.45])box(x,y,0,.218,.10,2.65,'frame')
   box(x,63.7,2.65,.217,3.6,.10,'frame')
   box(x+s*.074,63.7,2.75,.14,3.6,.84,'#E4DACB')
   box(x,63.7,2.74,.22,3.6,.05,'trim')
  }
 })
 attach('해질녘 · 단코와 손스침',null,({rod,near,quad})=>{
  for(let [i,[a,b,h]]of stairs.entries())if(i!==14)
   rod(...arc(a+.001,2.895,h-.028),...arc(a+.001,4.205,h-.028),.009,'#FFC98A')
  for(let r of [2.89,4.21])for(let [i,[a,b,h]] of stairs.entries())
   rod(...arc(a,r,h+1.134-(i===14?0:.15)),...arc(b,r,h+1.134),.009,'#FFC98A')
  rod(29.75,53.899,.427,50.25,53.899,.427,.009,'#FFC98A')
  for(let [x,y,X,Y,h] of rails)rod(x,y,h+1.141,X,Y,h+1.141,.009,'#FFC98A')
  for(let i=0;i<16;i++){
   const x=32.5+i*15/16,u=x+15/16
   rod(x,facade(x)-.061,1.142,u,facade(u)-.061,1.142,.009,'#FFC98A')
  }
 },duskMat)
 attach('밤 · 계단 테와 기둥 간접광',null,({rod,pot,near,box,quad})=>{
  for(let j=0;j<n;j++)rod(...arc(j*A,4.232,-.022),...arc((j+1)*A,4.232,-.022),.022,'#FFC98A')
  for(let x of [32.54,47.46]){
   rod(x,65.32,.102,x,77.7,.102,.012,'#FFC98A')
   rod(x,66.87,1.199,x,76.43,1.199,.013,'#FFC98A')
  }
  for(let i=-3;i<=3;i++)pot(40+2.05*i,76.57,-.493,.076,.011,'#FFD6A5',10)
  for(let [x,y] of bistro)pot(x+.2,y+.154,.948,.067,.091,'#FFE2B8',9,.046)
  for(let [x,y] of data.islands)pot(x+.16,y+.26,.569,.068,.098,'#FFE2B8',9,.049)
  for(let [x,y] of duo)pot(x+.2,y+.154,capH+.948,.067,.091,'#FFE2B8',9,.046)
  for(let [x,y] of nook)pot(x-.26,y+.16,capH+.569,.068,.098,'#FFE2B8',9,.049)
  for(const [x,y,h] of lanterns)box(x,y,h+.062,.25,.25,.328,'#FFB46B')
  for(const [x,y,H,u,v,L] of lights){
   pot(x,y,H+.514,.071,.048,'#FFB46B',8)
   for(let i=-4;i<4;i++){
    const d=L*(i+.5)/4,z=H+1.25-.22*(1-(1-Math.abs(d)/L)**2)
    pot(x+u*d,y+v*d,z-.076,.024,.079,'#FFB46B',6,.036)
   }
  }
  for(const [x,y] of emergency)pot(x,y,(y<54?capH:0)+.012,.065,.004,'#FFE2B8',10)
  for(let [x,y]of benches)rod(x-1.86,y-.274,.363,x+1.86,y-.274,.363,.01,'#FFC98A')
  rod(barL+.03,54.272,1.428,barR-.03,54.272,1.428,.012,'#FFC98A')
  for(let [x,y]of fire.slice(2))rod(x+(x>40?-.16:.16),y-.93,.065,x+(x>40?-.16:.16),y+.93,.065,.009,'#FFC98A')
 },nightMat)
 function lowerOnly(c){
  // 7F: the room itself is visible in the floor cut, sharing the exact stairs.
  const group=new T.Group()
  group.position.y=datum+finish-c.scene.position.y
  for(let [o,,detail]of lods)if(o.name.startsWith('계단 · ')||o.name==='회랑 · 7층 통로'){
   const m=new T.Mesh(detail.clone(),o.material.clone())
   if(o.name==='회랑 · 7층 통로'){
    m.material.onBeforeCompile=terraceStone.onBeforeCompile;m.material.customProgramCacheKey=terraceStone.customProgramCacheKey
   }
   m.name=o.name+' 7F';group.add(m)
  }
  c.scene.add(group)
 }
 // Survey data for walking. Positions are in plan metres, use the same cut as the visible landing.
 function walk(x,y){
  const upper=x>=32.5&&x<=47.5&&y>=62&&y<=facade(x)
  const roof=x>=22.5&&x<=57.5&&y>=52&&y<=62-Math.max(0,Math.abs(40-x)-15)/6
  const yard=roofs.some(([a,b,s,n])=>x>=a&&x<=b&&y>=s&&y<=n)
  if(!upper&&!roof&&!yard)return false
  if(upper&&Math.hypot(x-40,y-69.65)<4.25)return false
  if(upper&&(x<33||x>47)&&y>66.9)return false
  if(joins.some(([u,v,s])=>y<62&&s*(x-u)>=0&&Math.hypot(u-x,v-y)<1.5))return false
  if(yard&&(rails.some(([a,b,c,d])=>x>=Math.min(a,c)-.05&&x<=Math.max(a,c)+.05&&y>=Math.min(b,d)-.05&&y<=Math.max(b,d)+.05)||[[bedLong,.45,1.6],[bedWide,1.6,.45],[duo,.8,2.18],[nook,2,2],[shrubs,.56,.56],[armE.concat(armW),.81,.70],[bins,.6,.4],[ext,.4,.4]].some(([p,w,d])=>p.some(([u,v])=>Math.abs(u-x)<=w/2&&Math.abs(v-y)<=d/2))))return false
  const check=(p,w,d)=>p.some(([u,v])=>Math.abs(u-x)<=w/2&&Math.abs(v-y)<=d/2)
  return !(check(front,.72,.85)||check(sides,.30,.4)||check(rear,.45,.45)||check(benches,4,.6)||check(data.islands,2,2)||check(bistro,2.19,2.19)||check(fire,.5,2)||check(buddy,.4,.4)||check([[57.12,60.2]],.54,2.54)||check([[40,54.15]],barW,.35)||check([[40,54.7]],barW,1.6)||check(stepX.map(u=>[u,55.95]),1.604,.6)||check(boards,.60,.18)||check(lanterns,.30,.30)||check(exits,.4,.06)||check(lights,.15,.15))
 }
 data.ribbon=stairs.map(([a,b,h])=>arc((a+b)/2,3.55,datum+h))
 data.paths=[[[32.5,63.7],[40,63.7],[40,58],[40,56.61]],[[47.5,63.7],[40,63.7]],[[33.5,63.7],[33.5,75.1]],[[46.5,63.7],[46.5,75.1]]]
 data.wheelPaths=wheel.map(([x,y])=>{
  const s=x<40?-1:1,X=40+s*16.4
  return [[40+s*7.5,63.7],[40,63.7],[40,56.63],[X,56.63],[X,y],[x,y]]
 })
 const clear=path=>path.every(([x,y],i)=>!i||Array.from({length:61},(_,j)=>{const [u,v]=path[i-1];return walk(u+(x-u)*j/60,v+(y-v)*j/60)}).every(Boolean))
 data.wheelTest=data.wheelPaths.every(clear)
 data.walkTest=data.paths.every(clear)&&data.wheelTest
 const refresh=C.refresh
 C.refresh=(cam,span)=>{
  outdoorLight.value=day===2?1:day===1?.56:0
  const fine=span<42&&!C.lite
  for(const [o,coarse,detail] of lods){
   o.geometry=fine?detail:coarse
   if(o.material===nightMat)o.visible=day===2
   if(o.material===duskMat)o.visible=day!==0
  }
  return refresh(cam,span)
 }
 return C.sky195={root,data,lods,datum,lowerOnly,walk}
}
// R19.5 C · The slot is permanent. Only its contents change on a fortnight boundary.
function kiosks195(C,f,h,info){
 const slots={"2":[{"id":"2F-P7","s":"S","t":2,"u":0.25,"x":28.3872,"y":4.2663,"a":2.806272,"delta":1.0,"gap":1.205},{"id":"2F-P8","s":"S","t":2,"u":0.75,"x":48.9338,"y":3.5059,"a":3.379517,"delta":-3.5,"gap":1.205},{"id":"2F-B5","s":"S","t":0,"u":0.5,"x":40.0147,"y":2.5451,"a":3.151411,"delta":0,"gap":1.205},{"id":"2F-R1","s":"W","t":0,"u":0,"x":15.76,"y":41.45,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"2F-R2","s":"W","t":0,"u":0,"x":15.76,"y":21.05,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"2F-R3","s":"E","t":0,"u":0,"x":64.07,"y":20.92,"a":1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"2F-R4","s":"W","t":0,"u":0,"x":15.76,"y":37.75,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"2F-R5","s":"E","t":0,"u":0,"x":64.24,"y":37.75,"a":1.570796,"delta":0,"gap":3.99,"rest":true},{"x":18.45,"y":52.7,"s":"W","a":1.570796,"t":2,"gap":1.25,"u":0.14,"id":"2F-P1","originalType":2},{"x":61.55,"y":53.1,"s":"E","a":-1.570796,"t":2,"gap":1.25,"u":0.131111,"id":"2F-P2","originalType":2}],"3":[{"id":"3F-P3","s":"W","t":1,"u":0.15,"x":18.49,"y":52.25,"a":1.570796,"delta":0,"gap":1.21},{"id":"3F-P4","s":"W","t":1,"u":0.95,"x":18.49,"y":16.88,"a":1.570796,"delta":-0.5,"gap":1.21},{"id":"3F-P5","s":"E","t":1,"u":0.15,"x":61.51,"y":52.25,"a":-1.570796,"delta":0,"gap":1.21},{"id":"3F-P6","s":"E","t":1,"u":0.95,"x":61.51,"y":16.88,"a":-1.570796,"delta":-0.5,"gap":1.21},{"id":"3F-P7","s":"S","t":2,"u":0.25,"x":28.3872,"y":4.2663,"a":2.806272,"delta":1.0,"gap":1.205},{"id":"3F-P8","s":"S","t":2,"u":0.75,"x":48.9338,"y":3.5059,"a":3.379517,"delta":-3.5,"gap":1.205},{"id":"3F-B1","s":"N","t":0,"u":0.5,"x":40.0,"y":63.46,"a":0,"delta":0,"gap":1.21},{"id":"3F-B2","s":"W","t":0,"u":0.55,"x":18.54,"y":34.25,"a":1.570796,"delta":0,"gap":1.21},{"id":"3F-B3","s":"E","t":0,"u":0.55,"x":61.46,"y":34.25,"a":-1.570796,"delta":0,"gap":1.21},{"id":"3F-B5","s":"S","t":0,"u":0.5,"x":40.0147,"y":2.5451,"a":3.151411,"delta":0,"gap":1.205},{"id":"3F-R1","s":"W","t":0,"u":0,"x":15.76,"y":35.6,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"3F-R2","s":"E","t":0,"u":0,"x":64.24,"y":35.6,"a":1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"3F-R3","s":"W","t":0,"u":0,"x":15.76,"y":50.73,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"3F-R4","s":"E","t":0,"u":0,"x":64.07,"y":50.73,"a":1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"3F-R5","s":"W","t":0,"u":0,"x":15.85,"y":56.91,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"3F-R6","s":"E","t":0,"u":0,"x":64.07,"y":56.91,"a":1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"3F-R7","s":"W","t":0,"u":0,"x":16.02,"y":21.05,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"x":18.15,"y":44.1,"s":"W","a":1.570796,"t":3,"gap":1.25,"u":0.331111,"id":"3F-P1","originalType":3},{"x":61.85,"y":44.1,"s":"E","a":-1.570796,"t":3,"gap":1.25,"u":0.331111,"id":"3F-P2","originalType":3}],"4":[{"id":"4F-P3","s":"W","t":1,"u":0.15,"x":18.49,"y":51.25,"a":1.570796,"delta":1.0,"gap":1.21},{"id":"4F-P4","s":"W","t":1,"u":0.95,"x":18.49,"y":19.75,"a":1.570796,"delta":-3.5,"gap":1.21},{"id":"4F-P5","s":"E","t":1,"u":0.15,"x":61.51,"y":51.25,"a":-1.570796,"delta":-1.0,"gap":1.21},{"id":"4F-P6","s":"E","t":1,"u":0.95,"x":61.51,"y":19.75,"a":-1.570796,"delta":0.5,"gap":1.21},{"id":"4F-P7","s":"S","t":1,"u":0.25,"x":28.3338,"y":3.3744,"a":2.831825,"delta":1.0,"gap":2.07},{"id":"4F-B2","s":"W","t":0,"u":0.55,"x":18.54,"y":37.25,"a":1.570796,"delta":-3.0,"gap":1.21},{"id":"4F-B3","s":"E","t":0,"u":0.55,"x":61.46,"y":37.25,"a":-1.570796,"delta":3.0,"gap":1.21},{"id":"4F-B5","s":"S","t":0,"u":0.5,"x":40.0216,"y":1.8401,"a":3.151411,"delta":0,"gap":1.91},{"x":18.15,"y":43.1,"s":"W","a":1.570796,"t":3,"gap":1.25,"u":0.353333,"id":"4F-P1","originalType":3},{"x":61.85,"y":42.1,"s":"E","a":-1.570796,"t":3,"gap":1.25,"u":0.375556,"id":"4F-P2","originalType":3},{"x":61.55,"y":28.7,"s":"E","a":-1.570796,"t":1,"gap":1.25,"u":0.673333,"id":"4F-P8","originalType":1}],"5":[{"id":"5F-P3","s":"W","t":1,"u":0.15,"x":18.49,"y":51.25,"a":1.570796,"delta":1.0,"gap":1.21},{"id":"5F-P4","s":"W","t":1,"u":0.95,"x":18.49,"y":17.75,"a":1.570796,"delta":-1.5,"gap":1.21},{"id":"5F-P5","s":"E","t":1,"u":0.15,"x":61.51,"y":51.25,"a":-1.570796,"delta":-1.0,"gap":1.21},{"id":"5F-P6","s":"E","t":1,"u":0.95,"x":61.51,"y":17.75,"a":-1.570796,"delta":-1.5,"gap":1.21},{"id":"5F-P7","s":"S","t":2,"u":0.25,"x":28.3338,"y":3.3744,"a":2.831825,"delta":1.0,"gap":2.07},{"id":"5F-B2","s":"W","t":0,"u":0.55,"x":18.54,"y":34.25,"a":1.570796,"delta":0,"gap":1.21},{"id":"5F-B3","s":"E","t":0,"u":0.55,"x":61.46,"y":34.25,"a":-1.570796,"delta":0,"gap":1.21},{"id":"5F-B5","s":"S","t":0,"u":0.5,"x":40.0216,"y":1.8401,"a":3.151411,"delta":0,"gap":1.91},{"x":18.15,"y":43.1,"s":"W","a":1.570796,"t":3,"gap":1.25,"u":0.353333,"id":"5F-P1","originalType":3},{"x":61.85,"y":44.1,"s":"E","a":-1.570796,"t":3,"gap":1.25,"u":0.331111,"id":"5F-P2","originalType":3},{"x":61.55,"y":25.9,"s":"E","a":-1.570796,"t":2,"gap":1.25,"u":0.735556,"id":"5F-P8","originalType":2}],"6":[{"id":"6F-P3","s":"W","t":1,"u":0.15,"x":18.49,"y":51.25,"a":1.570796,"delta":1.0,"gap":1.21},{"id":"6F-P4","s":"W","t":1,"u":0.95,"x":18.49,"y":17.75,"a":1.570796,"delta":-1.5,"gap":1.21},{"id":"6F-P5","s":"E","t":1,"u":0.15,"x":61.51,"y":51.25,"a":-1.570796,"delta":-1.0,"gap":1.21},{"id":"6F-P6","s":"E","t":1,"u":0.95,"x":61.51,"y":17.75,"a":-1.570796,"delta":-1.5,"gap":1.21},{"id":"6F-B2","s":"W","t":0,"u":0.55,"x":18.54,"y":34.25,"a":1.570796,"delta":0,"gap":1.21},{"id":"6F-B3","s":"E","t":0,"u":0.55,"x":61.46,"y":34.25,"a":-1.570796,"delta":0,"gap":1.21},{"id":"6F-B5-1","s":"S","t":0,"u":0.5,"x":42.3964,"y":1.7488,"a":3.190799,"delta":0,"gap":2.07},{"id":"6F-B5-2","s":"S","t":0,"u":0.5,"x":38.6733,"y":1.6669,"a":3.151411,"delta":0,"gap":2.07},{"x":18.45,"y":43.1,"s":"W","a":1.570796,"t":1,"gap":1.25,"u":0.353333,"id":"6F-P1","originalType":1},{"x":61.55,"y":44.1,"s":"E","a":-1.570796,"t":1,"gap":1.25,"u":0.331111,"id":"6F-P2","originalType":1},{"x":18.4,"y":25.9,"s":"W","a":1.570796,"t":4,"gap":1.25,"u":0.735556,"id":"6F-P7","originalType":4},{"x":61.6,"y":25.9,"s":"E","a":-1.570796,"t":4,"gap":1.25,"u":0.735556,"id":"6F-P8","originalType":4}],"7":[{"id":"7F-P3","s":"W","t":4,"u":0.15,"x":18.44,"y":51.25,"a":1.570796,"delta":1.0,"gap":1.21},{"id":"7F-P5","s":"E","t":4,"u":0.15,"x":61.56,"y":51.25,"a":-1.570796,"delta":0.0,"gap":1.21},{"id":"7F-P7","s":"S","t":4,"u":0.25,"x":28.3185,"y":3.3268,"a":2.831825,"delta":1.0,"gap":2.07},{"id":"7F-B2-1","s":"W","t":0,"u":0.55,"x":18.54,"y":31.99,"a":1.570796,"delta":0,"gap":1.21},{"id":"7F-B2-2","s":"W","t":0,"u":0.55,"x":18.54,"y":35.6,"a":1.570796,"delta":0,"gap":1.21},{"id":"7F-B3-1","s":"E","t":0,"u":0.55,"x":61.46,"y":36.51,"a":-1.570796,"delta":0,"gap":1.21},{"id":"7F-B3-2","s":"E","t":0,"u":0.55,"x":61.46,"y":32.9,"a":-1.570796,"delta":0,"gap":1.21},{"id":"7F-B5-1","s":"S","t":0,"u":0.5,"x":42.3964,"y":1.7488,"a":3.190799,"delta":0,"gap":2.07},{"id":"7F-B5-2","s":"S","t":0,"u":0.5,"x":38.6733,"y":1.6669,"a":3.151411,"delta":0,"gap":2.07},{"x":61.6,"y":21.5,"s":"E","a":-1.570796,"t":4,"gap":1.25,"u":0.833333,"id":"7F-P8","originalType":4}],"8":[{"id":"8F-P1","s":"W","t":1,"u":53,"x":18.49,"y":53.0,"a":1.570796,"delta":0,"gap":1.21},{"id":"8F-P2","s":"W","t":3,"u":25.4,"x":18.19,"y":25.4,"a":1.570796,"delta":0,"gap":1.21},{"id":"8F-P3","s":"W","t":1,"u":16.9,"x":18.49,"y":16.9,"a":1.570796,"delta":0,"gap":1.21},{"id":"8F-B1","s":"W","t":0,"u":39,"x":18.54,"y":39.0,"a":1.570796,"delta":0,"gap":1.21},{"id":"8F-B2","s":"W","t":0,"u":19.1,"x":18.54,"y":20.27,"a":1.570796,"delta":0,"gap":1.21},{"id":"8F-P4","s":"E","t":1,"u":53,"x":61.51,"y":53.0,"a":-1.570796,"delta":0,"gap":1.21},{"id":"8F-P5","s":"E","t":3,"u":25.4,"x":61.81,"y":25.4,"a":-1.570796,"delta":0,"gap":1.21},{"id":"8F-P6","s":"E","t":1,"u":16.9,"x":61.51,"y":16.9,"a":-1.570796,"delta":0,"gap":1.21},{"id":"8F-B3","s":"E","t":0,"u":39,"x":61.46,"y":39.0,"a":-1.570796,"delta":0,"gap":1.21},{"id":"8F-B4","s":"E","t":0,"u":19.1,"x":61.46,"y":20.27,"a":-1.570796,"delta":0,"gap":1.21},{"id":"8F-R1","s":"W","t":0,"u":0,"x":15.76,"y":35.6,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"8F-R2","s":"E","t":0,"u":0,"x":64.24,"y":35.6,"a":1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"8F-R3","s":"W","t":0,"u":0,"x":15.93,"y":50.99,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"8F-R4","s":"E","t":0,"u":0,"x":64.07,"y":50.99,"a":1.570796,"delta":0,"gap":3.99,"rest":true}],"9":[{"id":"9F-P1","s":"W","t":1,"u":53,"x":18.49,"y":53.0,"a":1.570796,"delta":0,"gap":1.21},{"id":"9F-P2","s":"W","t":1,"u":38,"x":18.49,"y":38.0,"a":1.570796,"delta":0,"gap":1.21},{"id":"9F-P3","s":"W","t":2,"u":19.4,"x":18.49,"y":19.4,"a":1.570796,"delta":0,"gap":1.21},{"id":"9F-B1","s":"W","t":0,"u":40,"x":18.54,"y":41.43,"a":1.570796,"delta":0,"gap":1.21},{"id":"9F-B2","s":"W","t":0,"u":17.6,"x":18.54,"y":33.46,"a":1.570796,"delta":0,"gap":1.21},{"id":"9F-P4","s":"E","t":1,"u":53,"x":61.51,"y":53.0,"a":-1.570796,"delta":0,"gap":1.21},{"id":"9F-P5","s":"E","t":1,"u":38,"x":61.51,"y":38.0,"a":-1.570796,"delta":0,"gap":1.21},{"id":"9F-P6","s":"E","t":2,"u":19.4,"x":61.51,"y":19.4,"a":-1.570796,"delta":0,"gap":1.21},{"id":"9F-B3","s":"E","t":0,"u":40,"x":61.46,"y":41.43,"a":-1.570796,"delta":0,"gap":1.21},{"id":"9F-B4","s":"E","t":0,"u":17.6,"x":61.46,"y":33.46,"a":-1.570796,"delta":0,"gap":1.21},{"id":"9F-R1","s":"W","t":0,"u":0,"x":15.76,"y":35.6,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"9F-R2","s":"E","t":0,"u":0,"x":64.24,"y":35.6,"a":1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"9F-R3","s":"W","t":0,"u":0,"x":15.93,"y":50.99,"a":-1.570796,"delta":0,"gap":3.99,"rest":true}],"10":[{"id":"10F-P1","s":"W","t":1,"u":53,"x":18.49,"y":53.0,"a":1.570796,"delta":0,"gap":1.21},{"id":"10F-P2","s":"W","t":1,"u":26,"x":18.49,"y":32.41,"a":1.570796,"delta":1.0,"gap":1.21},{"id":"10F-B1","s":"W","t":0,"u":39,"x":18.54,"y":39.0,"a":1.570796,"delta":0,"gap":1.21},{"id":"10F-P3","s":"E","t":1,"u":53,"x":61.51,"y":53.0,"a":-1.570796,"delta":0,"gap":1.21},{"id":"10F-P4","s":"E","t":1,"u":26,"x":61.51,"y":32.41,"a":-1.570796,"delta":1.0,"gap":1.21},{"id":"10F-B2","s":"E","t":0,"u":39,"x":61.46,"y":39.0,"a":-1.570796,"delta":0,"gap":1.21}]}[f],T=C.THREE,kit=window.PRODKIT.create(T,{seed:1919+f})
 const {cos,sin,PI,hypot}=Math, group=new T.Group(),clock=window.SIM
 group.name='19 · 중정 휴식·기획전';C.layer('slice');C.groups.slice.add(group)
 const POPUP_SLOTS=slots.filter(s=>s.t), BENCH_SLOTS=slots.filter(s=>!s.t)
 const rules={
  2:'하이주얼리|시계 신작|스카프·향수|시즌 기프트',
  3:'핸드백|시즌 슈즈|스카프·모자|실버 주얼리|양산·우산',
  4:'캐릭터 굿즈|양말·모자|데님|홈웨어|스니커즈',
  5:'골프용품|러닝화|그루밍·향수|타이·지갑|캠핑 소품',
  6:'완구·블록|인형·캐릭터|아동 도서|유아 용품|시즌 기프트',
  7:'마카롱|베이커리|전통주·차|밀키트',
  8:['쿠션·베개|향초·디퓨저|러그','그릇·컵|주방 소품|테이블 매트'],
  9:'이어폰·시계|소형 가전|폰 케이스|카메라 소품',
  10:['신간|문구·수첩','반려 용품|여행 파우치']
 }
 const menus=typeof rules[f]==='string'?[rules[f],rules[f]]:rules[f]
 const sets=menus.map(s=>s.split('|')),pal=['#D6BA91','#BD7C60','#445461','#E8DAAD','#7D4544','#658574','#AC9985','#45372F','#D2979A','#D7D6D0','#7F6953','#5A566A']
 const metal='#A98457',wood='#56372A',cream='#F4EDDD',black='#292929'
 const Q=new T.Quaternion(),mat=new T.Matrix4(),Y=new T.Vector3(0,1,0),V=new T.Vector3(),scale=new T.Vector3()
 const bins=[[],[],[],[],[]],fx=[],glass=[],shade=[],sizes=[[1.8,.5,.45],[1.2,.6,.85],[1.2,.6,1],[2.4,1.2,.85],[1.5,.7,1]]
 const m=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide})
 const itr=[],kcol=new T.Color()
 function position(s,u,v,y){return V.set(s.x+cos(s.a)*u-sin(s.a)*v,h+y,-s.y-sin(s.a)*u-cos(s.a)*v)}
 function add(o){o.frustumCulled=false;o.matrixAutoUpdate=false;o.updateMatrix();group.add(o);return o}
 function batch(g,material,n){
  let mesh=add(new T.InstancedMesh(g,material,n))
  mesh.count=0;return mesh
 }
 function stamp(mesh,s,u,v,y,w,d,H,c,a=0){
  Q.setFromAxisAngle(Y,s.a+a);mat.compose(position(s,u,v,y),Q,scale.set(w,H,d))
  const j=mesh.count++;mesh.setMatrixAt(j,mat);mesh.setColorAt(j,kcol.set(c))
 }
 function flush(mesh){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
 function build(list,material=m,g=kit.geo('box',0)){
  if(!list.length)return
  const o=batch(g,material,list.length)
  for(const e of list)stamp(o,...e)
  flush(o)
 }
 const nav=C.navBlocks||(C.navBlocks=[])
 for(const s of slots){
  let t=s.t,[w,d,H]=sizes[t]
  if(!window.ANS_Bridge1971.allow(f,s.id,s.x,s.y,w,d,s.a))continue
  const c=t?['',cream,'#423532','#AA8156','#B48048'][t]:f===2?'#BD9674':f===7?'#8D5A53':'#AC7952'
  const rect={id:s.id,x:s.x,y:s.y,w,d,a:s.a,h:H,role:t?'popup':'bench'}
  nav.push(rect)
  const q=(...args)=>bins[t].push([s,...args])
  shade.push([s,0,0,.013,w+.02,d+.024,.001,'#5E4630'])
  if(!t){
   if(f===2)fx.push([s,0,0,0,w,d,.45,c])
   else{q(0,0,.002,w-.16,d-.12,.337,wood);q(0,0,.339,w,d,.111,c)}
   continue
  }
  q(0,0,t===4?.11:0,w-.088,d-.078,t===4?.73:t===2?.584:.748,t===1?'#CAB497':t===2?wood:t===3?'#9A7854':cream)
  if(t===1||t===2||t===3)q(0,0,.02,w-.052,d-.049,.073,metal)
  q(0,0,t===4?.84:t===2?.584:.748,w,d,t===4?.16:t===2?.06:.102,t===4?wood:cream)
  if(t===2){
   glass.push([s,0,0,.644,w-.02,d-.02,.356,'#AECBD2'])
   for(const u of [-1,1])q(u*.581,0,.644,.012,.581,.356,metal)
  }else if(t===3){
   q(0,0,.85,2.2,.051,.602,wood)
   q(0,0,1.452,2.31,.36,.042,cream)
  }else if(t===4){
   q(0,-.259,1,.034,.034,.437,metal)
   q(-.018,0,1.437,w-.036,d,.06,f===6?'#497164':'#75454F')
   q(0,0,.082,1.38,.5,.035,black)
  }
 }
 // Backless cushion over a recessed plinth. The low polygon LOD uses two cuboids per bench.
 build(bins[0]);build(bins.slice(1).flat())
 if(fx.length){
  const pts=[],ix=[],K=[]
  for(let x of [-.5,.5])for(const [z,y,t]of [[-.39,.003,.27],[-.39,.53,.38],[-.50,.62,.88],[-.50,.92,.94],[-.43,1,1],[.43,1,1],[.50,.92,1],[.5,.62,.9],[.39,.53,.41],[.39,.003,.27]].filter((_,i)=>![1,6,8].includes(i))){pts.push(x,y,z);K.push(t,t,t)}
  for(let j=0;j<7;j++){let n=(j+1)%7;ix.push(j,j+7,n+7,j,n+7,n)}
  for(let j=1;j<6;j++)ix.push(0,j,j+1,7,j+8,j+7)
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(ix);g.computeVertexNormals()
  const velvet=m.clone();velvet.vertexColors=true;build(fx,velvet,g);itr.push(g,velvet)
 }
 const pc=new T.MeshLambertMaterial({transparent:true,opacity:.222,color:0xffffff,depthWrite:false})
 build(glass,pc)
 const cards=document.createElement('canvas');cards.width=1024;cards.height=512
 const g=cards.getContext('2d'),paper=new T.CanvasTexture(cards)
 paper.encoding=T.sRGBEncoding;paper.anisotropy=4
 const prints=new T.MeshBasicMaterial({map:paper,side:T.DoubleSide,vertexColors:true})
 let cycle=-1,selected='',art,weeklyWall197
 const cube=batch(kit.geo('box',0),m,1250),round=batch(kit.geo('cyl',1),m,720)
  // Scale the ink box, not the nominal CSS font. Layout includes Latin and Hangul.
  function ink1971(g,text,x,y,H,limit,ink,kind){
   g.save();g.font='700 120px Pretendard,"Malgun Gothic",sans-serif'
   g.textBaseline='alphabetic';g.textAlign='left'
   const b=g.measureText(text),bh=b.actualBoundingBoxAscent+b.actualBoundingBoxDescent,
    bw=b.actualBoundingBoxLeft+b.actualBoundingBoxRight,sy=H/Math.max(bh,1)
   g.translate(x,y);g.scale(Math.min(limit/Math.max(bw,1),sy),sy)
   const l=b.actualBoundingBoxLeft-bw*.5,t=b.actualBoundingBoxAscent-bh*.5
   if(kind==='front'){
    const bevel=g.createLinearGradient(0,-bh*.5,0,bh*.5)
    bevel.addColorStop(0,'#e1b36f');bevel.addColorStop(.43,'#fff7de');bevel.addColorStop(1,'#d7ae71')
    g.shadowColor='rgba(255,197,95,.64)';g.shadowBlur=2.6
    g.fillStyle=bevel
   }else g.fillStyle=ink
   g.fillText(text,l,t)
   g.restore()
  }
 // Section 19.7.1. One shared batch, no per-kiosk draw calls.
 const back1971=(s,d)=>s.t===3?0:-d*.5+.044
 const side1971=(s,d)=>s.t===3?0:-d*.5+.17
 const posts1971=batch(kit.geo('box',0),m,Math.max(1,POPUP_SLOTS.length*7))
 posts1971.userData.wallSign197=true;posts1971.name='기획전 · 측면과 뒷기둥'
 for(const s of POPUP_SLOTS){
  const [w,d]=sizes[s.t],fr=w*.60,r=fr*.5-.04,v=back1971(s,d)
  const z=[0,.846,.997,1.489,1.492][s.t]
  for(const q of [-1,1])stamp(posts1971,s,q*r,v,z,.029,.033,2.45-z,'#281908')
  stamp(posts1971,s,0,v,2.45,fr,.04,.4,black)
  // A small horizontal tie meets the terminal plate from the rear post.
  for(const z of [1.526,2.107])stamp(posts1971,s,(r+w*.5-.018)/2,v,z,w*.5-.018-r,.020,.030,'#281908')
  stamp(posts1971,s,w*.5-.018,side1971(s,d),1.25,.031,.30,.9,black)
 }
 flush(posts1971)
 function labels(week){
  g.clearRect(0,0,1024,512)
  const iSide=[0,0]
  for(const [i,s] of POPUP_SLOTS.entries()){
   const col=i%4*256,row=Math.floor(i/4)*256
   const side=sets[0][0]!==sets[1][0]&&s.s==='E'?1:0
   const z=sets[side],name=s.set=z[((iSide[side]++)+week)%z.length]
   s.rows=/주얼리|향수|시계|향초|전통주|마카롱/.test(name)?2:1
   s.n=/마카롱|블록|우산|신간|시계|주얼리|향수/.test(name)?6:4
   s.code=z.indexOf(name)+2*f+week
   // Independent regions in the existing atlas, including a vertical end-cap.
   function edged1971(x,y,W,H,color,line){
    g.fillStyle=color;g.fillRect(x-1,y-1,W+2,H+2)
    g.strokeStyle=line;g.lineWidth=1.9;g.strokeRect(x+2.5,y+2.5,W-5,H-5)
   }
   edged1971(col+3,row+4,204,120,black,'#bc985a')
   ink1971(g,name,col+105,row+64,60,189,cream,'front')
   edged1971(col+211,row+4,40,120,black,'#bc985a')
   const glyphs=Array.from(name.replace(/\s/g,'')),pitch=Math.min(24,102/glyphs.length)
   for(const [j,letter]of glyphs.entries())ink1971(g,letter,col+231,row+64+(j-(glyphs.length-1)*.5)*pitch,pitch*.752,29,cream,'side')
   edged1971(col+3,row+134,246,110,'#ecd4a4','#a7824c')
   ink1971(g,name,col+126,row+189,66,227,'#463225','floor')
  }
  g.fillStyle='#FFFFFF';g.fillRect(0,0,6,6)
  paper.needsUpdate=true
 }
 function refresh(p,mask){
  cube.count=round.count=0
  const P=[],K=[],U=[],WX=[],WK=[],WU=[]
  let storefront=false
  function face(s,fn,x,y,w,d,c){
   const pts=storefront?WX:P,colors=storefront?WK:K,maps=storefront?WU:U
   for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
    const v=fn(a,b);pts.push(v.x,v.y,v.z);colors.push(...kcol.set(c).toArray())
    maps.push((x+w*a)/1024,1-(y+d*(1-b))/512)
   }
  }
  for(const s of slots){
   let [w,d]=sizes[s.t]
   face(s,(a,b)=>position(s,(a-.5)*(w+.02),(b-.5)*(d+.024),.012),2,2,1,1,'#68594B')
   if(f===2&&!s.t)for(let k of [-1,1])face(s,(a,b)=>position(s,k*.305+(a-.5)*.006,(b-.5)*.411,.4507),2,2,1,1,'#885834')
   if(s.t===4)for(const k of [-1,1])for(const j of [-1,1]){
    Q.setFromAxisAngle(Y,s.a).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),PI/2))
    mat.compose(position(s,k*.599,j*.25-.024,.068),Q,scale.set(.135,.048,.135))
    round.setMatrixAt(round.count,mat);round.setColorAt(round.count++,kcol.set(black))
   }
  }
  for(const [i,s]of POPUP_SLOTS.entries()){
   const t=s.t,[w,d]=sizes[t],Y=t===2?.645:t===4?1.001:.851,B=i%4*256,R=Math.floor(i/4)*256
   const item=s.set
   const fr=w*.60,back=back1971(s,d),aux=side1971(s,d)
   face(s,(a,b)=>position(s,(.5-a)*fr,d*.5+.291+(.5-b)*.30,.031),B+3,R+134,246,110,'#ffffff')
   storefront=true
   for(const sign of [1,-1])
    face(s,(a,b)=>position(s,sign*(.5-a)*fr,back+sign*.0215,2.45+b*.40),B+3,R+4,204,120,'#ffffff')
   for(const sign of [1,-1])face(s,(a,b)=>position(s,w*.5-.018+sign*.017,aux+sign*(a-.5)*.30,1.25+b*.90),B+211,R+4,40,120,'#ffffff')
   storefront=false
   const unit=(w-.14)/s.n
   for(let k=0;k<s.n;k++)for(let j=0;j<(t===3?2:s.rows);j++){
    const x=unit*(k-(s.n-1)/2),y=t===3?(j-.5)*.61:s.rows===2?(j-.5)*.251:.074
    const c=pal[(s.code+k+3*j)%pal.length],r=Math.min(.207,unit*.84)
    const box=(z,u,v,q,l,a=0)=>stamp(cube,s,x,y,Y+z,u,v,q,l,a)
    const cyl=(z,u,v,q,l)=>stamp(round,s,x,y,Y+z,u,v,q,l)
    if(/모자/.test(item)){
      cyl(.002,r,r,.026,c);cyl(.026,r*.74,r*.74,.063,c)
      cyl(.031,r*.775,r*.775,.019,k%2?wood:cream)
      stamp(cube,s,x,y+.079,Y+.011,r*.76,.074,.017,c)
    }else if(/향수|향초|전통주|캠핑|우산/.test(item)){
      cyl(.002,.108,.108,.156,c);cyl(.158,.058,.058,.04,metal);cyl(.052,.111,.111,.071,cream)
    }else if(/주얼리|시계|카메라/.test(item)){
      box(.002,r,.175,.057,black);cyl(.061,.099,.099,.029,k%2?metal:cream);cyl(.09,.071,.071,.009,black)
    }else if(/베이커리|마카롱|그릇/.test(item)){
      cyl(0,r,r,.021,cream);cyl(.02,r*.78,r*.78,.04,c);cyl(.06,r*.75,r*.75,.015,cream);cyl(.075,r*.79,r*.79,.034,c)
    }else if(/슈즈|러닝화|스니커즈/.test(item)){
      box(0,r,.118,.029,cream,-.21);box(.029,r*.92,.114,.052,c,-.21)
      stamp(cube,s,x-r*.204,y-.012,Y+.078,r*.47,.119,.046,c,-.21)
    }else if(/백|파우치|가전/.test(item)){
      box(0,r,.12,.169,c)
      for(const u of [-1,1])stamp(cube,s,x+u*r*.25,y,Y+.169,.014,.021,.069,wood)
      box(.234,r*.55,.023,.017,wood)
    }else{
      const a=/데님|홈웨어|베개|타이|스카프|신간/.test(item)
      box(0,r,.196,a?.054:.144,c);box(a?.054:.144,r*1.022,.198,.021,cream)
      box(a?.075:.165,r*.993,.189,a?.04:.027,k%2?c:metal)
    }
   }
  }
  flush(cube);flush(round)
  if(art){art.removeFromParent();art.geometry.dispose()}
  let geo=new T.BufferGeometry()
  for(const [k,v,n]of [['position',P,3],['color',K,3],['uv',U,2]])geo.setAttribute(k,new T.Float32BufferAttribute(v,n))
  art=add(new T.Mesh(geo,prints))
  if(weeklyWall197)weeklyWall197.geometry.dispose()
  const fronts=new T.BufferGeometry()
  for(const [k,v,n] of [['position',WX,3],['color',WK,3],['uv',WU,2]])fronts.setAttribute(k,new T.Float32BufferAttribute(v,n))
  if(weeklyWall197)weeklyWall197.geometry=fronts;else weeklyWall197=add(new T.Mesh(fronts,prints))
  weeklyWall197.userData.wallSign197=true;weeklyWall197.name='기획전 · 정면과 옆면'
  art.name='기획전 · 바닥 상감 '+POPUP_SLOTS.length

 }
 const state=C.pop195={POPUP_SLOTS,BENCH_SLOTS,sets,update,week:0,navBlocks:nav,day:null}
 info.popup195={kiosks:POPUP_SLOTS.length,benches:BENCH_SLOTS.length,seats:BENCH_SLOTS.length*3}
 state.setDay=n=>{state.day=n;selected='';update(last);if(typeof dirty!=='undefined')dirty=true}
 let last=[300,h,-15,0,.4,88]
 function update(p){
  last=p
  const d=state.day??Number(typeof window.SIM?.day==='function'?window.SIM.day():window.SIM?.day??Math.floor((window.SIM?.now?.()||0)/1440))
  const week=Math.max(0,Math.floor(d/14))
  const near=POPUP_SLOTS.map(()=>true) // 19.7 · persistent instanced stock
  const key=near.map(Number).join('.')+'/'+week
  if(key===selected)return
  selected=key;state.week=week
  if(cycle!==week){labels(week);cycle=week}
  refresh(p,near)
 }
 state.dispose=()=>{group.removeFromParent();group.children.forEach(o=>{if(o.isInstancedMesh)o.dispose();else o.geometry.dispose()});for(const a of [pc,m,prints,paper,kit,...itr])a.dispose()}
 update(last)
}


// 매장 입구 유도등(2~10층 한 모양). 전에는 문틀을 앞뒤로 뚫고 위로 솟아, 복도에서 보면 간판 글씨 뒤로 초록 판이 겹쳤음.
// 문틀 안쪽 면에 얇게 붙이고 초록 그림은 매장 안(나가는 쪽)에만. 뒤·옆·위·아래는 문틀 색. 문 자료에 매장 문이 없으면 false(다른 문은 전과 같음).
window.shopExit26=(floor,q,{place,F,face,point})=>{
 const data=sectionFloors12[floor-1],doors=Array.isArray(data.doors)?data.doors:sectionFloors12[data.doors].doors
 const at=q.box?[[q.box[0],q.box[1]],[q.box[2],q.box[3]]]:q.poly,X=at.reduce((s,p)=>s+p[0],0)/at.length,Y=at.reduce((s,p)=>s+p[1],0)/at.length
 const door=doors.find(d=>(d[4]==='open'||d[4]==='slide')&&/^\d+F-\d+$/.test(d[5])&&Math.hypot(d[0]-260-X,18-d[1]-Y)<.12)
 if(!door)return false
 // 미닫이는 문틀이 낮고(2.31 m) 안쪽에 레일이 있어 그만큼 내리고 앞으로
 const slide=door[4]==='slide',z=slide?2.19:2.355,v0=slide?.097:.089,v=v0+.036,u=.3,h=.085
 const green='#087547',ivory='#F4F1EA',rim='#8C6A43'
 place(door[0]-260,18-door[1],door[2])   // +v = 매장 안쪽
 F(0,v,z,2*u,2*h,green)
 F(0,v+.001,z,.143,.165,ivory,0,42)
 F(.002,v+.002,z+.046,.035,.031,green,0,42)
 F(-.008,v+.002,z+.006,.042,.045,green,0,42)
 for(const l of [-1,1]){
  face([point(.007*l,v+.003,z),point(.062*l,v+.003,z-.056),point(.03*l,v+.003,z-.062)],green,24)
  F(l*.157,v+.002,z,.085,.022,ivory,0,48)
  face([point(l*.187,v+.003,z-.052),point(l*.246,v+.003,z),point(l*.187,v+.003,z+.052)],ivory,44)
  face([point(l*u,v0,z-h),point(l*u,v,z-h),point(l*u,v,z+h),point(l*u,v0,z+h)],rim,22)
  face([point(-u,v0,z+l*h),point(u,v0,z+l*h),point(u,v,z+l*h),point(-u,v,z+l*h)],rim,22)
 }
 F(0,v0,z,2*u,2*h,rim,Math.PI)
 return true
}

// B24 · 계단 손잡이(광수 12/19 18:36 "법대로 다", 장애인등편의법 시행규칙 별표1 "계단의 양측면"):
// 트인 쪽(가운데 틈) = 난간(살·중간대) + 나무 손잡이, 벽 쪽 = 벽에 붙인 가는 손잡이(난간 없음).
// 양쪽 모두 시작~층계참~끝 끊김 없는 한 줄, 끝은 수평 0.3 m 뻗고 마감(위로 솟음·갈고리 0).
// seg(X,Z,y,U,V,Y,r,col): 세계 X/Z, 이 층 기준 높이. 반환값 = 검사 수(window.rail24QA).
function rails24(P,seg,overhead,cut=Infinity){
 const {abs,max,ceil,PI,sin,cos,sign,hypot}=Math
 const {up,down,width,center,launch,L,point,level,id}=P
 const H=.88,wood='#A28357',metal='#584D42',brass='#8C6A43'
 const half=width+.045
 const st={rails:0,segments:0,gaps:0,rising:0,knuckles:0,ends:0,brackets:0,posts:0,minH:9,maxH:0}
 const thr=up&&overhead?up.from+up.mid+H+.005:Infinity
 const put=(p,q,y,r,s,k,rad,col)=>{
  if(max(y,k)>thr){overhead(()=>put0(p,q,y,r,s,k,rad,col));return}
  put0(p,q,y,r,s,k,rad,col)
 }
 const put0=(p,q,y,r,s,k,rad,col)=>{
  let [x,z]=point(p,q),[u,v]=point(r,s)
  const lim=cut-rad
  if(y>=lim&&k>=lim)return
  if(y>lim){const f=(lim-k)/(y-k);x=u+(x-u)*f;z=v+(z-v)*f;y=lim}
  if(k>lim){const f=(lim-y)/(k-y);u=x+(u-x)*f;v=z+(v-z)*f;k=lim}
  // 길이 0 토막은 그리지 않음(크기 0 → 법선 NaN → 화면 전체 검게 되는 것 방지)
  if(hypot(u-x,v-z,k-y)<.003)return
  seg(x,z,y,u,v,k,rad,col);st.segments++
 }
 const poly=(pts,rad,col)=>{
  for(let i=1;i<pts.length;i++){
   const A=pts[i-1],B=pts[i]
   if(hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2])<1e-4)continue
   put(...A,...B,rad,col)
  }
  st.rails++
 }
 function F(q,n){
  const {steps,dy,going,from,run}=q
  const offset=q.toLevel==="RF"&&n>=2?1.30:0,first=q.first-offset
  const d=n%2?-1:1,axis=d*launch*center
  const a=first+(d<0?run:0),b=first+(d>0?run:0),bottom=from+n*dy*steps,tip=bottom+dy*steps
  const outside=d>0?L-.105-offset:(q.fromLevel==="B1"||q.toLevel==="B1")&&["A","B"].includes(id)?1.905:(q.fromLevel==="B1"||q.toLevel==="B1")&&L<6.2?.905:.105
  const last=b-d*(q.landingRiser?0:going)
  const inner=axis-sign(axis)*(width/2-.04),outer=axis+sign(axis)*(width/2-.075)
  return {d,axis,a,b,bottom,tip,dy,going,outside,last,inner,outer}
 }
 // 한 링크(아래층→위층)의 손잡이 선. 높이 = 디딤 코 선 + H, 층계참·끝은 수평.
 function line(q,which,joinStart,joinEnd){
  const pts=[]
  for(let n=0;n<q.flights;n++){
   const f=F(q,n),side=which==='in'?f.inner:f.outer
   if(n===0&&!joinStart){
    const p0=f.a-f.d*f.going
    pts.push([p0-f.d*.30,side,f.bottom+H],[p0,side,f.bottom+H])
   }
   pts.push([f.a,side,f.bottom+f.dy+H],[f.last,side,f.tip+H])
   if(n===q.flights-1){
    if(!joinEnd)pts.push([f.b+f.d*.30,side,f.tip+H])
    else pts.push([f.b,side,f.tip+H])
    break
   }
   const g=F(q,n+1),side2=which==='in'?g.inner:g.outer
   if(which==='in'){
    // 가운데 틈: 수평으로 층계참 가장자리까지 → 틈을 반원으로 돌며 한 칸 높이만큼 오름
    const R=abs(side)
    pts.push([f.b,side,f.tip+H])
    for(let j=1;j<=8;j++){const t=j/8;pts.push([f.b+f.d*sin(t*PI)*R,side*cos(t*PI),f.tip+H+g.dy*t])}
   }else{
    // 벽 쪽: 층계참 세 벽을 따라 수평으로 → 다음 계단 첫 디딤 코 한 칸 앞에서 기울기 시작
    const o=f.outside-f.d*.075
    pts.push([o,side,f.tip+H],[o,side2,f.tip+H],[g.a-g.d*g.going,side2,g.bottom+H])
   }
  }
  return pts
 }
 function guardPosts(q){
  for(let n=0;n<q.flights;n++){
   const f=F(q,n),s=f.inner
   put(f.a,s,f.bottom+f.dy+.45,f.last,s,f.tip+.45,.014,metal)
   const k=max(1,ceil(abs(f.last-f.a)/1.0))
   for(let j=0;j<=k;j++){
    const t=j/k,p=f.a+(f.last-f.a)*t,y=f.bottom+f.dy+(f.tip-f.bottom-f.dy)*t
    put(p,s,y-.02,p,s,y+H-.024,.016,metal);st.posts++
   }
  }
 }
 function wallBrackets(pts){
  for(let i=1;i<pts.length;i++){
   const [p,q0,y]=pts[i-1],[r,s,k]=pts[i],l=hypot(r-p,s-q0)
   if(l<.5)continue
   const m=max(1,ceil(l/1.1))
   for(let j=0;j<m;j++){
    const t=(j+.5)/m,P_=p+(r-p)*t,Q=q0+(s-q0)*t,Y=y+(k-y)*t
    put(P_,Q,Y-.05,P_,Q,Y-.012,.007,brass);put(P_,Q,Y-.05,P_,sign(Q)*(half+.004),Y-.05,.007,brass);st.brackets++
   }
  }
 }
 const ends=(pts,which)=>{
  for(const e of [pts[0],pts[pts.length-1]]){
   if(which==='in'){put(e[0],e[1],e[2]-H+.002,e[0],e[1],e[2]+.004,.019,metal)}
   else put(e[0],e[1],e[2],e[0],sign(e[1])*(half+.004),e[2],.02,brass)
   st.ends++
  }
 }
 const check=pts=>{
  for(let i=1;i<pts.length;i++){
   const A=pts[i-1],B=pts[i]
   if(hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2])<1e-6)continue
  }
  // 끝 검사: 마지막 토막이 위로 올라가며 끝나면(솟음) 셈 — 0이어야 함
  const a=pts[0],b=pts[1],c=pts[pts.length-2],e=pts[pts.length-1]
  if(abs(a[2]-b[2])>.005)st.rising++;if(abs(e[2]-c[2])>.005)st.rising++
 }
 // 1) 아래 계단(이 층으로 올라오는 것) + 이 층에서 위로 가는 것: 가운데 손잡이는 이 층 바닥에서 반원으로 이어 한 줄.
 const both=!!(up&&down)
 const inDown=down?line(down,'in',false,both):null
 const inUp=up?line(up,'in',both,false):null
 if(both){
  const e=inDown[inDown.length-1],s=inUp[0],g=max(down.going,up.going)
  const pk=e[0]-launch*0+(F(down,down.flights-1).d)*g,R=abs(e[1])
  const turn=[[pk,e[1],e[2]]]
  const dd=F(down,down.flights-1).d
  for(let j=1;j<=8;j++){const t=j/8;turn.push([pk+dd*sin(t*PI)*R,e[1]*cos(t*PI),e[2]])}
  turn.push([s[0],s[1],s[2]])
  const all=[...inDown,...turn,...inUp]
  poly(all,.025,wood);ends(all,'in');check(all)
 }else for(const pts of [inDown,inUp])if(pts){poly(pts,.025,wood);ends(pts,'in');check(pts)}
 for(const q of [down,up])if(q){
  const pts=line(q,'out',false,false)
  poly(pts,.02,brass);wallBrackets(pts);ends(pts,'out');check(pts)
  guardPosts(q)
 }
 // 2) 꼭대기 층(위로 가는 계단 없음): 바닥 구멍 둘레 난간 1.2 m(떨어짐 방지)
 if(down&&!up&&!P.fromFloor){
  const s0=down.first,s1=L-.105-(level==="RF"?1.3:0)
  const pts=[[s0,launch*.063,1.2],[s1,launch*.063,1.2],[s1,-launch*(half-.04),1.2]]
  poly(pts,.025,wood)
  for(let i=1;i<pts.length;i++){
   const [p,q0]=pts[i-1],[r,s]=pts[i],k=max(1,ceil(hypot(r-p,s-q0)/1.0))
   for(let j=0;j<=k;j++){const t=j/k;put(p+(r-p)*t,q0+(s-q0)*t,0,p+(r-p)*t,q0+(s-q0)*t,1.18,.016,metal)}
   put(p,q0,.55,r,s,.55,.014,metal)
  }
 }
 const log=window.rail24QA??={};(log[level]??={})[id]=st
 return st
}

// B24 · 유리 난간·칸막이는 투명(광수 12/19 19:20 "왜 자꾸 하늘색이야, 투명이 아니고"):
// 옛 ESC·보이드 유리(#92BDCA 0.33 — 진한 하늘색)를 살짝 푸른 끼 투명(0.16)으로 바꾸고, 대신 위·아래 얇은 테로 유리인 걸 보이게.
function glassGuard24(){
 const L=typeof lifts18!=='undefined'?lifts18:null
 if(!L||!L.guard||L.guard.__b24)return
 const old=L.guard
 L.guard=function(C,path,h,H=1.14){
  const m=old(C,path,h,H)
  if(m&&m.material&&!(C.ground199||C.mode==='gate')){
   m.material=C.glass('#E6EFF1',.16)
   // 테두리: 위 0.04 m 손스침, 아래 0.03 m 바닥 테(같은 선)
   const T=C.THREE,pts=path.filter((q,i)=>!i||Math.hypot(q[0]-path[i-1][0],q[1]-path[i-1][1])>.003),edge=(y,t,c)=>{if(pts.length<2)return;const p=[],ix=[];for(const [i,[x,v]] of pts.entries()){p.push(x,y,-v,x,y+t,-v);if(i)ix.push(2*i-2,2*i,2*i+1,2*i-2,2*i+1,2*i-1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals()
    const e=new T.Mesh(g,C.mtl?C.mtl(c):new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));e.userData.stair18=true;e.name='유리 난간 테';C.add(e)}
   edge(h+H-.04,.04,'#8C6A43');edge(h,.03,'#6E6A63')
  }
  return m
 }
 L.guard.__b24=true
}
function section12(C,level){
 glassGuard24()
 const f=parseInt(level,10),data=sectionFloors12[f-1]
 if(!data || level!==f+'F')return
 if(f===15&&data.office26)return window.Office26(C,data,{lifts18,rails24,wc13})
 const {h,rise}=data,first=f===1,upper=f>7
 const cut18=first?5.59:rise-.25,wallTop18=Math.min(3.6,cut18)
 const get=k=>Array.isArray(data[k])?data[k]:sectionFloors12[data[k]][k]
 const zones=get('zones'),cores=get('cores'),edges=get('edges').map(q=>{
  // Keep the lift-side face at z=21.10. The landing side stops 10 mm before the jamb.
  if(first&&Math.abs(Math.abs(q[0]-300)-6.7)<.0001&&Math.abs(q[1]-21.2)<.0001&&Math.abs(q[3]-3.5)<.0001)return [q[0],21.17,q[2],q[3],.14,...q.slice(5)]
  // Both park-side exits now meet the lower landing, before the first tread.
  if(!first||Math.abs(Math.abs(q[0]-300)-8.45)>.0001||Math.abs(q[2]+Math.PI/2)>.001)return q
  const [x,z,a,len,...etc]=q
  if(Math.abs(z-21.35)<.001)return [x,19.725,a,3.05,...etc]
  if(Math.abs(z-26.15)<.001)return [x,24.525,a,3.75,...etc]
  return q
 }),doors=get('doors').map(q=>first&&q[4]==='fire'&&Math.abs(Math.abs(q[0]-300)-8.45)<.001&&Math.abs(q[1]-25.2)<.001?[q[0],21.95,...q.slice(2)]:q)
 const stairTowers1910=window.Stair1910.retail(level,cores)
 const P=window.JYP_DATA,F=window.FACADE_JSON
 const outside=P.outer.map(([x,y])=>[x,y]),court=first?[...PLAN.boundary.slice(0,81),[60,58],[22.5,58],[22.5,62],[20,62]]:PLAN.boundary
 const {cos,sin,PI,atan2,hypot,abs,min,max,round,ceil,floor}=Math
 const void24=(x,y,a,L)=>{
  if(!data.a20||!data.voids?.length)return false
  const ends=[[x-cos(a)*L/2,y-sin(a)*L/2],[x+cos(a)*L/2,y+sin(a)*L/2],[x,y]]
  const near=(px,py,p)=>p.some((q,i)=>{const r=p[(i+1)%p.length],dx=r[0]-q[0],dy=r[1]-q[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-q[0])*dx+(py-q[1])*dy)/l)):0;return Math.hypot(px-q[0]-t*dx,py-q[1]-t*dy)<.13})
  return data.voids.some(([p])=>ends.every(([u,v])=>near(u,v,p)))
 }
 const a90=PI/2,limestone='#D8CBB4',walnut='#5A3B26',cream='#F4F1EA',gold='#B89B6A',bronze='#8C6A43',dark='#3A3633',cap='#3A2F25',jade='#2F4A3A',rose='#D99AA0',wine='#5B1F2B',plum='#4A2A3C',brick='#B8613E',chrome='#C9CCCF',charcoal='#1E1C1B',navy='#1F2A44',sage='#7D8B45',oak='#C9A577',white='#EDE8E0',copper='#8A4B2A'
 const guide=[null,navy,bronze,walnut,brick,jade,rose,plum][f]
 const info=C.section12={level,name:data.name,height:h,cut:h+cut18,columns:0,wallCaps:0,escalators:0,cars:0,shops:0,fixtures:0,downlights:0,linear:0,pendants:0}
 C.layer('slice')
 // Give cladding, cap and glass uprights the same normal as the parent wall.
 // Tag before pack11 merges these parts into independent material batches.
 function markWall18(x,y,a,outer=false){
  const group=C.groups.slice,start=group.children.length,tag={x,y,a,outer}
  if(!outer){
   // Two sides may have rooms. Pick the smaller as in the parking model.
   const samples=[at(x,y,a,0,.21),at(x,y,a,0,-.21)]
   for(const {p,box:[l,b,r,t]} of cells18){
    if(x<l-.22||x>r+.22||y<b-.22||y>t+.22)continue
    if(!samples.some(([u,v])=>fits(u,v,p)))continue
    tag.cx=(l+r)/2;tag.cy=(b+t)/2;break
   }
  }
  return ()=>{for(let i=start;i<group.children.length;i++)group.children[i].userData.wall18=tag}
 }
 const box=(x,y,z,w,d,t,c,a=0)=>C.box(x,y,h+z,w,d,t,c,a)
 const cyl=(x,y,z,r,t,c,n=10,r2=r)=>C.cyl(x,y,h+z,r,t,c,n,r2)
 const panel=(x,y,z,w,d,c,a=0)=>{const m=C.plane(x,y,h+z,w,d,'U',C.mtl(c));m.rotation.z=a;return m}
 const lit=C.glow('#FFC98A',1),glass=first?C.glass('#F4F3EE',.085):C.glass('#DCE6E8',.22)
 const at=(x,y,a,l=0,v=0)=>[x+l*cos(a)-v*sin(a),y+l*sin(a)+v*cos(a)]
 const line=(p,q,w,z,t,c)=>{
  let l=hypot(q[0]-p[0],q[1]-p[1]);if(l<.001)return
  const a=atan2(q[1]-p[1],q[0]-p[0]),x=(p[0]+q[0])/2,y=(p[1]+q[1])/2
  return t?box(x,y,z,l,w,t,c,a):panel(x,y,z,l,w,c,a)
 }
 function bounds(p){let x=Infinity,y=x,u=-x,v=-x;for(let [X,Y] of p){x=min(x,X);y=min(y,Y);u=max(u,X);v=max(v,Y)}return [x,y,u,v]}
 function pip(x,y,p){
  let on=false
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   const [a,b]=p[i],[u,v]=p[j]
   if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)on=!on
  }
  return on
 }
 function fits(x,y,rings){return pip(x,y,rings[0])&&!rings.slice(1).some(p=>pip(x,y,p))}
 const cells18=[...zones.filter(([k])=>k!=='void'&&k!=='hall').map(([,,p])=>p),
  ...cores.filter(([k])=>k!=='hall').map(([,,,p])=>[p])].map(p=>{
   const box=bounds(p[0]),[l,b,r,t]=box;return {p,box,area:(r-l)*(t-b)}
  }).sort((a,b)=>a.area-b.area)
 const ring=(x,y)=>upper?data.plate.some(p=>pip(x,y,p)):pip(x,y,outside)&&!pip(x,y,court)
 if(upper)Object.assign(info,{panels:0,displayBars:0,bridges:data.bridges.length,plateCount:data.plate.length})
 const width=first||f>=13?2048:1024,scale=width/96
 const canvas=document.createElement('canvas');canvas.width=canvas.height=width
 const g=canvas.getContext('2d')
 g.setTransform(scale,0,0,scale,8*scale,14*scale)
 g.fillStyle=f>=4?'#DCD3C4':'#ECE8E1';g.fillRect(-8,-14,96,96)
 function field(x,y,w,d,a=0,power=.17,shade=false,tint=null){
  if(f>=13&&!shade)power*=.46
  g.save();g.translate(x,y);g.rotate(a);g.scale(w/2,d/2)
  let gradient=g.createRadialGradient(0,0,0,0,0,1)
  const rgb=shade?'36,21,12':tint?tint:f===7?'255,201,138':'255,222,168'
  for(const [t,k]of [[0,1],[.43,.61],[.78,.14],[1,0]])gradient.addColorStop(t,'rgba('+rgb+','+(power*k)+')')
  g.globalCompositeOperation=shade?'source-over':'lighter';g.fillStyle=gradient;g.fillRect(-1,-1,2,2);g.restore()
 }
 function tint(rings,fill,stroke){
  g.beginPath();for(let p of rings){g.moveTo(...p[0]);for(let q of p.slice(1))g.lineTo(...q);g.closePath()}
  g.fillStyle=fill;g.fill('evenodd')
  if(stroke){g.strokeStyle=stroke;g.lineWidth=.075;g.stroke()}
 }
 function stamp(x,y,w,d,a,c){
  g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.fillRect(-w/2,-d/2,w,d);g.restore()
 }
 const bayColors=['#D8CBB4','#DCD3C4','#CFC2AA','#EDE6DA','#D8D0C4','#D9D0C2']
 for(let [i,[type,name,polys]] of zones.entries()){
  const base=f===2&&data.a20&&['jew','lux','service'].includes(type)?'#ECE8E1':upper&&type==='culture'?f===11?'#574B49':name.includes('문화홀')?'#946441':'#D0C6AE':
   upper&&type==='lobby'?'#A78155':f===15?'#ADAFB0':f===14&&type==='staff'?'#A6ABA5':
   ['dock','staff','store'].includes(type)?'#9FA19E':type==='outdoor'?'#8A6A4C':type==='fnb'?i%2?'#B08A5C':'#C9A577':bayColors[(i+f)%6]
  const l1={'화장품 1':'#EADFD8','화장품 2':'#D8D2CA','화장품 3':'#DDE1D4','고객센터·물품보관':'#E3DDD1','유모차·휠체어 대여':'#E3DDD1','정문 로비(동)·컨시어지':'#DED4C4'}
  if(!first)tint(polys,data.retail20?.find(s=>s.id===data.zoneIDs[i])?.style[2]||(first&&l1[name.replace(/-\d+$/,'')])||base,type==='shop'||type==='cos'||type==='lux'?gold:null)
 }
 if(!first)for(const [key,core,name,p] of cores)tint([p],key==='ev'?'#6E5B4A':key==='stair'?dark:key==='wc'?'#EDE6DA':'#C8BBA3')
 g.lineWidth=.027;g.strokeStyle='rgba(74,48,32,.22)';g.beginPath()
 for(let i=-10;i<67;i++){let l=i*1.2;g.moveTo(l,-12);g.lineTo(l,79);g.moveTo(4,l);g.lineTo(76,l)}g.stroke()
 // R19.9 • each inlay shares the plan polygon and uses its own joint module.
 let rough199
 if(first){
  const palette={
   B1:['#E8E3DA',1.2,1.2,.25],B3:['#E8DCC8',1.2,1.2,.25],B4:['#EFE9DE',1.2,1.2,.25],
   B5:['#EADFD8',.6,.6,.52],B6:['#D8D6D2',1.2,1.2,.25],B7:['#D8D2CA',.6,.6,.52],
   B8:['#DDE1D4',.6,.6,.52],B9:['#D8D2CA',.6,.6,.52],B10:['#DDE1D4',.6,.6,.52],
   B11:['#E3DDD1',1.2,1.2,.48],B12:['#EFE9DE',1.2,1.2,.25],B13:['#2A2B2E',1.2,1.2,.6],
   B14:['#3A3B3F',1.2,1.2,.54],B15:['#EFE9DE',1.2,1.2,.25],B16:['#EFE9DE',1.2,1.2,.25],
   B17:['#DCD6CB',.6,1.2,.44],B18:['#DCD6CB',.6,1.2,.44],B23:['#9FA19E',0,0,.72],B24:['#9FA19E',0,0,.72]
  }
  info.materials199=palette
  const rc=document.createElement('canvas');rc.width=rc.height=384
  const rg=rc.getContext('2d');rg.fillStyle='#ffffff';rg.fillRect(0,0,384,384);rg.setTransform(4,0,0,4,32,56)
  for(const [i,[type,name,p]]of zones.entries()){
   const id=data.zones199[i],v=palette[id]; if(!v)continue
   const [color,dx,dy,rough]=v,[l,b,r,n]=bounds(p[0]),lux=['B3','B4','B6'].includes(id)
   g.save();tint(p,color,null);g.clip('evenodd')
   if(dx){g.beginPath();for(let x=l+dx;x<r;x+=dx){g.moveTo(x,b);g.lineTo(x,n)}
    for(let y=b+dy;y<n;y+=dy){g.moveTo(l,y);g.lineTo(r,y)}
    g.lineWidth=lux?.023:.019;g.strokeStyle=lux?'#AC966D':'rgba(83,73,61,.25)';g.stroke()}
   if(id==='B17'||id==='B18'){stamp(id==='B17'?l+.3:r-.3,b+3.55,.6,7.1,0,'#46423E')}
   if(lux||type==='popup'){
    g.beginPath();for(let q of p){g.moveTo(...q[0]);for(let x of q.slice(1))g.lineTo(...x);g.closePath()}
    g.lineWidth=type==='popup'?.20:.062;g.strokeStyle='#A88B5E';g.stroke()
   }
   g.restore()
   rg.beginPath();for(let q of p){rg.moveTo(...q[0]);for(let x of q.slice(1))rg.lineTo(...x);rg.closePath()}
   rg.fillStyle='rgb(0,'+Math.round(255*min(1,rough/.8))+',0)';rg.fill('evenodd')
  }
  for(const [key,core,name,p] of cores)if(key!=='esc')tint([p],key==='ev'?'#6E5B4A':key==='stair'?'#928777':key==='wc'?'#CFC8BC':key==='shaft'?'#7A7570':'#D6CEBF')
  rough199=new T.CanvasTexture(rc);rough199.flipY=false
 }


 // Survey coordinates in data come from
 // main/dept/*F.js, DEPT_BUILD, then the approved §3/§5 overrides.
 const high=f>=13
 // Retain the archived order for exit references while omitting the
 // four duplicate freight landings that opened into empty space.
 const outsideEV18=([X,Z,a,w,k])=>k==='ev'&&(f===13||f===15)&&(X<265||X>335)
 const countDoor={}
 for(let d of doors)if(!outsideEV18(d))countDoor[d[4]]=(countDoor[d[4]]||0)+1
 Object.assign(info,{doorCounts:countDoor,sumDoors:Object.values(countDoor).reduce((a,b)=>a+b,0),walls:edges.length,signSource:data.signSource})
 const hallFloor=['#E3D9C8','#C9C2B5','#C9C2B5','#E6DCCB','#E6DCCB'][f-13]
 const WALLS=['#F4F2EE','#F2F0EB','#F2F0EB','#EFE8DA','#EFE8DA'][f-13]
 // Keep the material assignments private to the storey. In particular the
 // champagne bronze of the lounge is deliberately different from R12's trim.
 if(high){
  const cache=new Map()
  C.lookup13=color=>{
   const hex=color.clone().convertLinearToSRGB().getHexString()
   if(cache.has(hex))return cache.get(hex)
   const result=data.finish[hex]||finishTable12[hex]||[.68,0,.22,0]
   cache.set(hex,result)
   return result
  }
 }
 function terrace13(){
  const floor={
   13:['#7C4029','#CBA27A','#CBA27A','#A4A6A8','#CBA27A','#CBA27A','#E3D9C8'],
   14:['#C4C1BA','#B9976E','#9C9A95','#9C9A95','#B9976E'],
   15:['#5F6166','#8A8C8E','#8A8C8E','#8A8C8E','#8A8C8E'],
   16:['#C9B392','#B5653F','#1E1E1F','#8D8A84'],
   17:['#5A3E2B','#3B3936']
  }[f]
  function stipple(x,y){return .5+.5*sin(x*471.9+cos(y*449.1)*134)}
  function tile(x,y,w,d,stepX,stepY,kind){
   const wood=kind==='wood',carpet=kind==='carpet',grout=kind==='stone'
   g.beginPath()
   for(let i=0;i<w/stepX;i++)for(let j=0;j<d/stepY;j++){
    let X=x+i*stepX,Y=y+j*stepY
    if(wood)X+=((j%3)-1)*stepX/3
    g.fillStyle='rgba(43,27,13,'+(stipple(i,j)*(wood?.139:.056)+.012)+')'
    g.fillRect(X,Y,stepX,stepY)
    if(grout||wood)g.rect(X,Y,stepX,stepY)
    if(carpet)for(let k=1;k<=4;k++)if((i+j)%2){
     g.moveTo(X+k*.1,Y);g.lineTo(X+k*.1,Y+.5)
    }else{
     g.moveTo(X,Y+k*.1);g.lineTo(X+.5,Y+k*.1)
    }
   }
   g.strokeStyle=wood?'rgba(43,26,16,.31)':carpet?'rgba(48,51,50,.2)':'rgba(83,78,63,.3)'
   g.lineWidth=carpet?.017:.012;g.stroke()
  }
  function pattern(p,t){
   const [x,y,u,v]=bounds(p[0])
   g.save();g.beginPath()
   for(let q of p){g.moveTo(...q[0]);for(let r of q.slice(1))g.lineTo(...r);g.closePath()}
   g.clip('evenodd')
   const w=u-x,d=v-y
   if(t==='hex'){
    const R=.11547
    g.beginPath()
    for(let i=-1;i<d/.2+1;i++)for(let j=-1;j<w/.1732+1;j++){
     const X=x+j*R*1.5,Y=y+i*.2+(j%2?.1:0)
     g.moveTo(X+R,Y)
     for(let k=1;k<4;k++)g.lineTo(X+R*cos(k*PI/3),Y+R*sin(k*PI/3))
    }
    g.lineWidth=.008;g.strokeStyle='#D9CBB3';g.stroke()
   }else if(t==='bone'){
    g.translate((x+u)/2,(y+v)/2);g.rotate(PI*.25)
    for(let i=-22;i<=22;i++)for(let j=-140;j<=140;j++){
     let X=i*.6+.09*j,Y=i*.6-.09*j
     if(abs(X)>12||abs(Y)>12)continue
     g.fillStyle='rgba(32,16,12,'+(stipple(i,j)*.24)+')';g.fillRect(X,Y,.599,.083)
     g.fillStyle='rgba(190,139,93,'+(stipple(j,i)*.16)+')';g.fillRect(X+.6,Y,.083,.599)
    }
   }else if(t==='NS'){
    g.translate(x,y);g.rotate(PI/2);tile(-2.2,-w,d+4.4,w,2.1,f===13?.12:.18,'wood')
   }else if(t==='WE')tile(x-2,y,w+4,d,1.8,.18,'wood')
   else if(t==='carpet')tile(x,y,w,d,.5,.5,t)
   else if(t==='cherry'){
    tile(x,y,w,d,1.2,1.2,'stone')
    g.fillStyle='#8E4B32'
    for(let i=0;i<w;i+=1.2)g.fillRect(x+i,y,.10,d)
   }else if(t==='stone')tile(x,y,w,d,1.2,.6,'stone')
   else if(t==='vinyl')tile(x,y,w,d,.45,.45,'vinyl')
   else if(typeof t==='number')tile(x,y,w,d,t,t,'stone')
   g.restore()
  }
  const tones={
   13:['NS','WE','WE',.3,'WE','WE','stone'],
   14:['vinyl','WE',null,null,'WE'],
   15:['carpet','carpet','carpet','carpet','carpet'],
   16:['NS','hex',null,.6],
   17:['bone',.8,null]
  }[f]
  g.fillStyle=hallFloor;g.fillRect(-8,-14,96,96)
  for(let p of data.plate)pattern([p],f===13?'cherry':f<=15?'vinyl':'stone')
  for(let [i,[type,name,p]] of zones.entries()){
   tint(p,floor[i]||'#6F6C64',null);pattern(p,tones[i])
  }
  const kitchen={14:[32,68.65,35,77.7],16:[32,69.3,37,74],17:[12.3,65.8,15.2,73.6]}[f]
  if(kitchen){
   const [x,y,u,v]=kitchen,p=data.ember195?.kitchen||[[[x,y],[u,y],[u,v],[x,v]]]
   tint(p,f===14?'#A7A9AB':f===17?'#9A9C9E':'#3A3A38');pattern(p,.2)
  }
  for(let [type,id,name,p]of cores){
   const cargo=name==='화물 홀'
   tint([p],cargo?'#8F9193':type==='wc'?'#CFC6B6':type==='shaft'?'#6F6C64':type==='stair'?'#C9C2B5':type==='ev'?'#494848':hallFloor)
   if(cargo&&f!==13){
    const [x,y,u,v]=bounds(p),cy=(y+v)/2
    for(let side of [-1,1])stamp((x+u)/2,cy+side*.94,u-x-.95,.06,0,'#D9B23A')
   }
  }
 }
 if(high&&!data.a20)terrace13()


 // Keep the stone slab open over the cinema, through the main passage and all three banks.
 // The 1F entrance notch meets the outer ring at the interpolated facade extremities.
 const arc=PLAN.arc
 const passageEdge=x=>{
  for(let j=0;j<outside.length;j++){
   let [a,b]=outside[j],[u,v]=outside[(j+1)%outside.length]
   if(b<0&&x>=a&&x<=u)return b+(v-b)*(x-a)/(u-a)
  }
  return -11.6
 }
 // R19.9 • south vestibule joins the continuous gallery. Cinema gets a dedicated cutout.
 const ringShape=first?[...outside.filter(([x,y])=>x<35||y>=0&&x<40),[35,passageEdge(35)],[35,-8],[45,-8],[45,passageEdge(45)],...outside.filter(([x,y])=>x>45||y>=0&&x>=40)]:outside
 const pts=loop=>loop.map(([x,y])=>new T.Vector2(x,y))
 const shape=new T.Shape(pts(ringShape))
 shape.holes.push(new T.Path(pts(court)))












 const esc=cores.filter(o=>o[0]==='esc'&&f<=11).map(lifts18.cut1910)
 const motion=C.lifts18=lifts18(T,level,C.scene)
 C.liftCars12=Object.assign(C.liftCars12||{},motion.cars)
 info.cars=motion.shafts.filter(s=>!s.cn).length
 info.passThrough=motion.shafts.filter(s=>!s.faces.length).length
 info.escalators=motion.lanes.length
 for(let [,,,p]of esc)shape.holes.push(new T.Path(pts(p)))
 const plates=upper?[...data.plate,...data.bridges.filter(b=>!northBridge195(f,b))].map(loop=>{
  const cut=new T.Shape(pts(loop))
  for(let [,,,p]of esc){
   const [x,y,u,v]=bounds(p)
   if(pip((x+u)/2,(y+v)/2,loop))cut.holes.push(new T.Path(pts(p)))
  }
  if(data.a20)for(const [p]of data.voids){
   const [x,y,u,v]=bounds(p)
   if(pip((x+u)/2,(y+v)/2,loop))cut.holes.push(new T.Path(pts(p)))
  }
  if(f===12)for(const [type,,[p]]of zones)if(type==='void'){
   // A narrow sill separates each two-storey opening from the facade.
   const [x,y,u,v]=bounds(p),cx=(x+u)/2,cy=(y+v)/2
   if(pip(cx,cy,loop))cut.holes.push(new T.Path(pts(p.map(([a,b])=>[cx+.947*(a-cx),cy+.947*(b-cy)]))))
  }
  return cut
 }):shape
 const geometry=new T.ShapeGeometry(plates),attr=geometry.attributes.position,uv=geometry.attributes.uv
 for(let i=0;i<attr.count;i++)uv.setXY(i,(attr.getX(i)+8)/96,(attr.getY(i)+14)/96)
 geometry.rotateX(-a90);geometry.translate(0,h+(upper?.008:0),0)
 // Shaft holes are cut after triangulation. Express bays skip landings,
 // never shafts. The cinema pair cuts across the curved court boundary.
 const bores18=motion.shafts.map(({bay:[x,z,u,v]})=>[x-260+.13,z-18+.13,u-260-.13,v-18-.13])



 for(const stair of stairTowers1910)for(const [X,Z,U,V] of stair.holes)bores18.push([X-260,Z-18,U-260,V-18])
 lifts18.cut(T,geometry,bores18)
 const tex=new T.CanvasTexture(canvas);tex.flipY=false;tex.encoding=T.sRGBEncoding;tex.anisotropy=2
 const floorMat=new T.MeshStandardMaterial({map:tex,roughness:high?[.5,.6,.93,.58,.54][f-13]:f<3?.25:.45,metalness:0,side:T.DoubleSide})
 // Allocate the cached pass next to its original, before trim and signs.
 // Coplanar escalator and lift pixels retain the original depth tie order.
 if(f===2)C.plate22=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{img:{value:null}},
  vertexShader:'void main(){gl_Position=projectionMatrix*(modelViewMatrix*vec4(position,1.));}',
  fragmentShader:'uniform highp sampler2D img;void main(){gl_FragColor=linearToOutputTexel(texelFetch(img,ivec2(gl_FragCoord.xy),0));}'
 })
 // The surface uses the direct textured material, outside coating12.
 // Compensate for hemispheric fill in linear colour before the local lamp pools.
 if(high)floorMat.color.setScalar(.397)
 else if(f>=7&&f<=12)floorMat.color.setScalar(.365) // 2026-12-22: 7~12층만 이 밝기 곱이 빠져 낮에 복도·매장·화장실·계단 앞방 바닥이 하얗게 날아갔음. 층 전체에 한 번만(새 층이 따로 얹는 바닥은 제 재질이라 안 겹침)
 else if(f>=2&&f<=6)floorMat.color.setRGB(.46,.455,.445) // Retail floor exposure like 1F
 else if(first){
  // Linear illumination compensation for the two directional fills, while
  // retaining the authored #ECE8E1 stone and satin commerce circulation map.
  floorMat.color.setRGB(.45,.44,.417)
  floorMat.roughness=.64;floorMat.envMapIntensity=.43
  floorMat.polygonOffset=true;floorMat.polygonOffsetUnits=1;floorMat.polygonOffsetFactor=0
 }
 floorMat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  vec2 q12 = vUv * 96.0;
  float g12 = fract(sin(dot(floor(q12 * 82.0),vec2(18.93,41.5)))*13838.57);
  float phase193=dot(q12,vec2(9.4,-11.3))+sin(q12.x*4.3+q12.y)*2.1; float v12 = abs(sin(phase193));
  float px193=max(length(dFdx(q12)),length(dFdy(q12))); g12=mix(g12,.5,smoothstep(.003,.013,px193)); float vein193=mix(smoothstep(.95,1.,v12),.139,smoothstep(.23,1.55,fwidth(phase193))); diffuseColor.rgb *= .976 + .046*g12 - .036*vein193;`)
  if(first){
   shader.uniforms.r199={value:rough199}
   shader.fragmentShader="uniform sampler2D r199;\n"+shader.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n float rFloor199=texture2D(r199,vUv).g; if(rFloor199<.99)roughnessFactor=rFloor199*.8;')
  }

 }
 const surf=C.add(new T.Mesh(geometry,floorMat),true);surf.name='AN’S '+level+' · 상업층 바닥·빛 지도';surf.receiveShadow=true
 // A closed stone edge has a separate solid cut material. The remaining facade below
 // the selected floor is supplied by the clipped exterior, so its display bays survive.
 function wall(x,y,a,len,depth,color=limestone,z0=0,outer=false){
  if(len<.004)return
  const done=markWall18(x,y,a,outer),H=wallTop18
  const from195=C.groups.slice.children.length
  box(x,y,z0,len+.005,depth,H-z0-.046,color,a)
  // 매장 마감판은 벽에서 2 mm 앞. 윗면 덮개는 1 mm만 내밀어 낮췄을 때 마감판을 뚫지 않게 한다.
  box(x,y,H-.046,len+.007,depth+.002,.046,cap,a)
  if(first&&!outer&&z0===0&&len>1.21&&color==='#E2DACB'){
   let n=Math.floor(len/1.2)
   for(let j=0;j<n;j++)box(...at(x,y,a,(j-(n-1)*.5)*1.2),.045,.02,depth+.003,H-.092,'#A88B5E',a)
  }
  done()
  if(z0>=2.19)for(let i=from195;i<C.groups.slice.children.length;i++)C.groups.slice.children[i].userData.header195=true
  info.wallCaps++
 }
 const mullion20=[]
 function pane(x,y,a,len,rail=false){
  // The retail glazing resumes north of the 7F arch door jamb.
  if(f===7&&!rail&&abs(abs(x-40)-7.5)<.015&&abs(y-abs(sin(a))*len/2-61.69)<.02){
   const stop=65.56,end=y+abs(sin(a))*len/2
   if(end<=stop)return
   y=(end+stop)*.5;len=(end-stop)/abs(sin(a))
  }
  const high=rail?1.17:wallTop18,w=rail?.11:.12,done=markWall18(x,y,a)
  box(x,y,0,len,w,.13,bronze,a)
  box(x,y,.13,len,.025,high-.19,glass,a)
  box(x,y,high-.06,len,.072,.06,bronze,a)
  let count=max(1,round(len/2.4))
  if(data.a20&&!rail){
   // Survey segments include short arc subdivisions. Space supports by distance.
   const N=max(1,round(len/(f===2?2.7:1.36)))
   for(let i=0;i<=N;i++){
    const [u,v]=at(x,y,a,len*(i/N-.5))
    if(mullion20.some(([s,t])=>hypot(u-s,v-t)<(f===2?2.29:1.195)))continue
    if(doors.some(([X,Z,r,W])=>hypot(u+260-X,18-v-Z)<W/2+.22))continue
    mullion20.push([u,v]);box(u,v,.13,f===2?.013:.021,.043,high-.19,'#C1A77E',a)
   }
  }else for(let i=0;i<=count;i++)box(...at(x,y,a,len*(i/count-.5)),.13,.045,.079,high-.19,gold,a)
  if(!rail)done()
 }

 const soffit=[3,2.8,2.8,3.2,3.2][f-13]
 const bronze13='#B89B6A',graphite13='#343537',steel13='#B9BBBD',paper13='#F2F0EB',champ13='#9C7A4C'
 const down13=C.glow('#FFDAAB',.82),grid13=C.glow('#FFF7E5',.88)
 const inZone=(x,y)=>zones.findIndex(([type,name,p])=>fits(x,y,p))
 const lid=cb=>{C.layer('sliceLid');cb();C.layer('slice')}
 function skin(x,y,a,L,depth,side,z,t,color){
  if(t<.001)return
  C.plane(...at(x,y,a,0,side*depth),h+z+t/2,L,t,a+(side>0?PI:0),C.mtl(color))
 }
 function cladding(x,y,a,L,W,z0,t,outside=false){
  for(let s of [-1,1]){
   const [U,V]=at(x,y,a,0,s*(W*.5+.067)),k=inZone(U,V),code=f*10+k
   if(outside&&!ring(U,V))continue
   if(k<0&&cores.some(([kind,id,name,p])=>kind!=='hall'&&pip(U,V,p)))continue
   let depth=W*.5+.006
   const coat=(z,d,c)=>{
    const b=max(z0,z),e=min(z+d,z0+t)
    if(e>b)skin(x,y,a,L,depth,s,b,e-b,c)
    depth+=.004
   }
   if(k<0){
    const ship=cores.some(([type,id,n,p])=>n==='화물 홀'&&pip(U,V,p))
    if(ship)coat(.035,1.1,steel13)
    else if(f===13){
     coat(0,1.2,'#8E4B32');coat(1.18,.022,'#B89B6A')
    }else coat(.01,.1,f<16?'#8A8C8E':champ13)
    continue
   }
   if(zones[k][0]==='shaft')continue
   if(code===130){
    coat(0,4.1,'#8E4B32')
    const n=floor(L/.1)
    for(let j=0;j<n;j++)skin(...at(x,y,a,(j-(n-1)/2)*.10),a,.03,depth,s,z0,t,'#642E22')
   }else if(code===133){
    coat(0,3.25,'#F3F1EC')
    for(let m=.075;m<3;m+=.075)coat(m,.002,'#D8D5CF')
   }else if(code===140){
    coat(0,1.2,'#DCC7A3')
    for(let p=.6;p<L;p+=.6)if(z0===0)skin(...at(x,y,a,p-L/2),a,.006,depth,s,0,1.2,'#AB906D')
   }else if(code===141||code===144)coat(0,3.2,'#DAD4CA')
   else if(f===15&&k>0&&abs(sin(a))<.45)coat(0,3.1,['','#DCE3EA','#E8DFD3','#DDE6DA','#E6E1EA'][k])
   else if(code===160){coat(0,3.4,'#EDE6D6');coat(0,.9,'#3A3A38')}
   else if(code===161)coat(0,3.25,'#F1ECE2')
   else if(code===162){coat(0,3.25,'#2A2A2B');coat(1.1,.03,bronze13)}
   else if(code===163){
    coat(0,3.25,'#23314A')
    for(let j=.04;j<L;j+=.08)skin(...at(x,y,a,j-L/2),a,.04,depth,s,z0,t,'#D8C29C')
   }else if(code===170){
    coat(0,3.6,'#6B4A33')
    for(let j=.15;j<L;j+=.3)skin(...at(x,y,a,j-L/2),a,.008,depth,s,z0,t,champ13)
   }else if(code===171){
    coat(0,3.2,'#8A4B33');for(let j=.065;j<3.2;j+=.065)coat(j,.005,'#CDBFA8')
   }
   if(k>=0&&L>.3)coat(.012,.066,f<16?'#7B7F84':bronze13)
  }
 }
 function wall13(x,y,a,L,W,wet=false,facade=false){
  // R19.3 • Jamb clearance. The regular reveal adds 2 mm each end, cap 4.5.
  // Terminate under the 30 mm jamb rather than clipping either passage.
  if(f===17&&wet&&((abs(x-73.2)<.001&&y>62.6&&y<67.8)||
     (abs(y-65.6)<.001&&x>71&&x<73.2)))L-=.01
  const done=markWall18(x,y,a,facade),H=wallTop18
  let c=wet?'#E4DCCD':WALLS
  const shadow=abs(W)+.29
  stamp(x,y,L+.08,shadow+.14,a,'rgba(34,25,21,.085)')
  stamp(x,y,L+.05,shadow,a,'rgba(34,25,21,.136)')
  stamp(x,y,L+.03,shadow-.13,a,'rgba(34,25,21,.155)')
  box(x,y,0,L+.004,W,H-.012,c,a).userData.divider13=true
  box(x,y,H-.012,L+.009,W+.01,.012,wet?'#574E43':'#3A3633',a)
  cladding(x,y,a,L,W,0,H,facade)
  lid(()=>{
   box(x,y,H,L+.004,W,3.64-H,c,a)
   cladding(x,y,a,L,W,H,3.64-H,facade)
  })
  done()
  info.wallCaps++
 }
 // Merge room-return and core-return records sharing exactly one wall.
 // Only the drawing list changes. Door openings still use the CAD source.
 function wingEdges14(list){
  if(f<13||f>15)return list
  const axis=f===13?41.6:41.7,rest=[],spans=[]
  for(let e of list){
   const [X,Z,a,L,w]=e
   if(abs(Z+axis)<.0001&&abs(sin(a))<.0001&&(X<273||X>327)&&w>0){
    spans.push([X-L/2,X+L/2,w])
   }else rest.push(e)
  }
  const merged=[]
  for(let [l,r,d] of spans.sort((a,b)=>a[0]-b[0])){
   const prev=merged[merged.length-1]
   if(prev&&prev[2]===d&&l<=prev[1]+.002)prev[1]=max(prev[1],r)
   else merged.push([l,r,d])
  }
  return rest.concat(merged.map(([l,r,w])=>[(l+r)/2,-axis,PI,r-l,w]))
 }
 function wingWall14(x,y,a,L,W,wet){
  // Plane the actual oblique ends (including cap and cladding) flush with
  // the return face. Merely shortening each box would leave a wedge gap.
  const diagonal=f<=15&&abs(sin(a))>.22&&abs(sin(a))<.24&&y>59.6&&y<61.6&&(x<13||x>67)
  const tee=f===16&&abs(x-16.89)<.001&&abs(y-58.41)<.001
  if(!diagonal&&!tee){wall13(x,y,a,L,W,wet);return}
  const clip=18+(tee?39.938:f===13?41.652:41.802)
  const groups=['slice','sliceLid'].map(k=>[k,C.groups[k]?.children.length||0])
  wall13(x,y,a,L,W,wet)
  for(let [k,n] of groups)for(let m of C.groups[k].children.slice(n)){
   if(!m.geometry)continue
   m.geometry=m.geometry.clone()
   const pos=m.geometry.attributes.position,s=sin(m.rotation.y)*m.scale.x
   let live=false
   for(let i=0;i<pos.count;i++){
    const v=-m.position.z+pos.getX(i)*s-pos.getZ(i)*cos(m.rotation.y)*m.scale.z
    if(v<clip)pos.setX(i,pos.getX(i)+(clip-v)/s)
    else live=true
   }
   if(!live)m.parent.remove(m)
   else m.geometry.computeVertexNormals()
  }
 }
 // One continuous sky reflection runs around the curved glazing. The floor
 // datum sets the horizon of all contiguous panels.
 let reflectedSky13
 // Only replace opaque linings coincident with an original, glazed
 // segment. Preserve the safety film and every return on the stepped floors.
 function hasGlass195(x,y){
  const p=P.outer
  for(let i=0;i<p.length;i++){
   const [u,v,r]=p[i],b=p[(i+1)%p.length],dx=b[0]-u,dy=b[1]-v
   const k=max(0,min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)))
   if(r+(b[2]-r)*k>=h+1&&hypot(x-u-dx*k,y-v-dy*k)<.282)return true
  }
  return false
 }
 function skyPane13(x,y,a,L,z0,z1){
  if((f===16||f===17)&&hasGlass195(x,y))return
  const strip=f<16,Z=strip?.937:0,top=strip?2.22:3.35
  if(!reflectedSky13){
   const c=document.createElement('canvas');c.width=1536;c.height=256
   const g=c.getContext('2d'),sky=g.createLinearGradient(0,0,0,256)
   for(const [d,color] of [[0,'#68869A'],[.13,'#94B0C4'],[.36,'#CADAE2'],[.48,'#EFE8D9'],[.58,'#BDCED5'],[.69,'#8BA1AD'],[.90,'#617E8D'],[1,'#5C6F77']])sky.addColorStop(d,color)
   g.fillStyle=sky;g.fillRect(0,0,1536,256)
   // Overlapping bands of reflected haze, without adding a city to the plan.
   for(let k=0;k<5;k++){
    g.fillStyle='rgba(65,91,113,'+(.072+k*.035)+')';g.beginPath();g.moveTo(0,256)
    for(let x=0;x<=1536;x+=4){
     let wave=sin(x*.018+k*1.3)*7+sin(x*.031-k*.8)*6+cos(x*.007+k*3)*8+sin(x*.123)*1.23
     g.lineTo(x,139+wave+k*10)
    }
    g.lineTo(1536,256);g.closePath();g.fill()
   }
   for(let x=-65;x<1650;x+=73){
    const streak=g.createLinearGradient(x,0,x+57,7)
    streak.addColorStop(0,'rgba(255,244,230,0)')
    streak.addColorStop(.36,'rgba(255,246,228,.074)')
    streak.addColorStop(.4,'rgba(255,246,228,.157)')
    streak.addColorStop(1,'rgba(255,246,228,0)')
    g.fillStyle=streak;g.fillRect(x-52,0,122,256)
   }
   if(f===15){
    g.fillStyle='rgba(238,235,227,.47)'
    for(let y=0;y<256;y+=.025*256/(top-Z))g.fillRect(0,y,1536,1.49)
   }
   const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;map.anisotropy=4
   reflectedSky13=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,opacity:strip?.63:.77,depthWrite:false})
  }
  const m=C.plane(x,y,h+(z0+z1)/2,L+.008,z1-z0,a,reflectedSky13)
  m.geometry=m.geometry.clone()
  const uv=m.geometry.attributes.uv
  for(let i=0;i<uv.count;i++){
   const [u,v]=at(x,y,a,(uv.getX(i)-.5)*L)
   uv.setXY(i,.5+(u-40)*(1+.00021*(78-v)**2)/80,(z0-Z+(z1-z0)*uv.getY(i))/(top-Z))
  }
 }
 function pitched14(x,y,a){
  return f===16?y<62.35&&abs(cos(a))>.2:f<16&&y<=62.15&&x>16.45&&x<63.55
 }
 // One mitered shell. Both the tread and upper return use the same rail of
 // vertices at the section cut. The 16F straight wings finish vertically
 // beside the backbar, then blend back into the inclined courtyard curve.
 function parapet14(spans,sign){
  if(!spans.length)return
  const path=[]
  for(const [i,[x,y,a,l]] of spans.entries()){
   const start=at(x,y,a,-l*.5),end=at(x,y,a,l*.5)
   path.push(start)
   if(f===16&&abs(sin(a))<.001&&l>10)path.push([x>40?63:17,y])
   else if(f<16&&l>3&&abs(cos(a))<.003)path.push(at(x,y,a,(x>40?-1:1)*(l*.5-2.8)))
   if(i===spans.length-1)path.push(end)
  }
  const N=path.length-1,dir=path.slice(1).map(([u,v],i)=>{
   let dx=u-path[i][0],dy=v-path[i][1],l=hypot(dx,dy)
   return [-sign*dy/l,sign*dx/l]
  })
  // Butt the fixed ends to the adjacent side glazing / 193 mm return wall.
  const stop=f===16?.13:.2265
  for(const [i,j] of [[0,1],[N,N-1]]){
   const p=path[i],q=path[j],k=stop/hypot(p[0]-q[0],p[1]-q[1])
   p[0]+=(q[0]-p[0])*k;p[1]+=(q[1]-p[1])*k
  }
  const joints=path.map(([x,y],i)=>{
   const [a,b]=dir[max(0,i-1)],[u,v]=dir[min(i,N-1)],m=1/(1+a*u+b*v)
   // Start pitching only past the two 16F corner tangents. Their shortest
   // edge is 155 mm, so a straight full-depth inset would fold back on itself.
   const factor=f===16?max(0,min(1,(y-58)/2.25)):1
   const tilt=i===0||i===N?0:Math.tan(.36)*factor
   return (z,s)=>{
    const d=(.13+z*tilt+s*.056*hypot(1,tilt))*m
    return [x+d*(a+u),h+z,-y-d*(b+v)]
   }
  })
  const run=(z0,z1)=>{
   const positions=[],quad=(A,B,D,E)=>positions.push(...A,...B,...D,...A,...D,...E)
   const sections=joints.map(p=>[p(z0,-1),p(z0,1),p(z1,1),p(z1,-1)])
   for(let i=0;i<N;i++){
    const a=sections[i],b=sections[i+1]
    for(let s=0;s<4;s++){
     let t=(s+1)%4
     quad(a[s],a[t],b[t],b[s])
    }
   }
   quad(...sections[0].slice().reverse());quad(...sections[N])
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.computeVertexNormals()
   const mesh=new T.Mesh(geo,C.mtl('#464749'));mesh.name='R14 parapet '+level
   mesh.userData.panels14=N;mesh.userData.ribs14=sections
   C.add(mesh)
  }
  const done=markWall18(40,0,0,true)
  // 13층(2026-12-22): 이 기운 검은 벽은 위쪽이 1.3 m쯤 복도로 기울어, 위에서 보면 복도와 의자를 까만 띠로 덮었음.
  // 층을 잘라 볼 때는 다른 벽처럼 1.2 m 아래만 보이고, 안쪽 보기·천장 보기에서는 벽 전체가 보임.
  if(f===13){run(0,1.2);done();C.layer('court13');run(1.2,3.65);C.layer('slice');return}
  run(0,wallTop18);lid(()=>run(wallTop18,3.65));done()
 }
 function outer13(x,y,a,L){
  const north=y>62.4,service=f<=15
  const done=markWall18(x,y,a,true)
  if(!service){
   box(x,y,0,L+.04,.13,.088,bronze13,a)
   // R19.3 • East washrooms. Replace just the lower pane, never overlay
   // the clear pane. The original reflected horizon stays above 2.10 m.
   if(f===17&&x>72.18&&y>62.71&&abs(sin(a))>.1){
    const film=C.glass('#CEDAD7',.12)
    C.plane(x,y,h+1.094,L+.002,2.012,a,film)
    skyPane13(x,y,a,L,2.10,3.35)
    box(x,y,.901,L,.016,.024,C.glow('#FFBE83',.85),a)
   }else skyPane13(x,y,a,L,.088,3.35)
   box(x,y,3.35,L+.014,.076,.032,bronze13,a)
   done()
   return
  }
  if(f===13||!north){wall13(x,y,a,L,.193,false,true);return}
  box(x,y,0,L+.034,.174,.88,paper13,a)
  box(x,y,.88,L+.026,.22,.057,steel13,a)
  skyPane13(x,y,a,L,.937,2.22)
  box(x,y,2.22,L+.023,.18,1.32,paper13,a)
  done()
 }
 // The cut hides MAT.cw for this storey. Give the room the exact same
 // contour with a single clear, double-sided layer of its own. Miter
 // the interior stone strips at the original survey vertices to avoid
 // cracks at the east and west turns and flashing coplanar caps.
 function linedRim196(mat){
  const A=window.ANS17,z0=A.low,z1=A.high
  const D=P.outer,k=D.findIndex((v,j)=>v[1]>=A.south&&D[(j+D.length-1)%D.length][1]<A.south)
  let p=[[A.east,A.south]]
  for(let j=0;j<D.length;j++){
   const [x,y]=D[(k+j)%D.length]
   if(y<A.south)break
   if(y>A.south+.00001)p.push([x,y])
  }
  p.push([A.west,A.south])
  // One vertex at every change from unbacked to private glazing.
  for(let j=p.length-1;j>=1;j--){
   const [x,y]=p[j-1],[u,v]=p[j],left=A.private(x,y)
   if(left===A.private(u,v))continue
   let lo=0,hi=1
   for(let q=0;q<26;q++){
    const t=(lo+hi)*.5
    if(A.private(x+t*(u-x),y+t*(v-y))===left)lo=t;else hi=t
   }
   if(lo>.000001&&hi<.999999)p.splice(j,0,[x+lo*(u-x),y+lo*(v-y)])
  }
  const n=p.slice(1).map(([x,y],j)=>{
   const u=x-p[j][0],v=y-p[j][1],d=hypot(u,v)
   return [-v/d,u/d]
  })
  const m=p.map((_,j)=>{
   const a=n[j-1]||n[j],b=n[j]||a,q=1+a[0]*b[0]+a[1]*b[1]
   return [(a[0]+b[0])/q,(a[1]+b[1])/q]
  })
  const vertex=(j,d,z)=>[p[j][0]+d*m[j][0],h+z,-p[j][1]-d*m[j][1]]
  let phase=0
  for(let j=1;j<=k;j++)phase+=hypot(D[j][0]-D[j-1][0],D[j][1]-D[j-1][1])
  phase-=hypot(D[k][0]-A.east,D[k][1]-A.south)
  let closed=0,total=0,bars=0
  for(let j=1;j<p.length;j++){
   const [x,y]=p[j-1],[u,v]=p[j],xc=(x+u)/2,yc=(y+v)/2,a=atan2(v-y,u-x)
   const length=hypot(u-x,v-y)
   const finish=markWall18(xc,yc,a,true)
   const priv=!data.a20&&A.private(xc,yc)
   function strip(low,high,front,back,color,end=false){
    const faces=[],quad=(q,r,s,t)=>faces.push(...q,...r,...s,...s,...t,...q)
    const corners=(i)=>[vertex(i,front,low),vertex(i,back,low),vertex(i,back,high),vertex(i,front,high)]
    const L=corners(j-1),R=corners(j)
    for(let i=0;i<4;i++){const k=(i+1)%4;quad(L[i],R[i],R[k],L[k])}
    if(end)quad(...R)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(faces,3))
    g.computeVertexNormals()
    C.add(new T.Mesh(g,C.mtl(color)))
   }
   strip(0,z0,-.024,.123,'#D8C6AC')
   strip(z1,z1+.025,-.024,.123,'#D8C6AC')
   if(priv){
    strip(z0,z1,.016,.086,'#E7E0D5',!A.private(u-.001,v))
    closed+=length
   }else{
    for(const e of open25({x:xc,y:yc,a,L:length})){   // 메운 벽과 같은 면에는 유리판을 겹쳐 놓지 않는다
     const pane=C.plane(e.x,e.y,h+(z0+z1)/2,e.L,z1-z0,a,mat)
     pane.geometry=pane.geometry.clone()
     const uv=pane.geometry.attributes.uv,from=(e.x-xc)*cos(a)+(e.y-yc)*sin(a)+(length-e.L)/2
     for(let i=0;i<4;i++)uv.setX(i,(total+from+e.L*uv.getX(i))/(A.privateX-A.west))
    }
   }
   if(x===D[0][0]&&y===D[0][1])phase=-total
   const run=phase+total
   for(let q=ceil((run-.000001)/A.step)*A.step;q<run+length-.000001;q+=A.step){
    const t=(q-run)/length
    if(total+q-run<.21||u===A.west&&v===A.south&&length-q+run<.21)continue
    box(x+(u-x)*t,y+(v-y)*t,z0,.07,.09,z1-z0,'#6B5A48',a)
    bars++
   }
   total+=length
   finish()
  }
  info.rim196={total,closed,bars,segments:p.length-1}
 }

 // 17F only, the flat inside return of the survey slab. Keep the real
 // world behind the pane. No sky atlas, second glass sheet or offscreen pass.
 function southView196(a){
  const {west:x0,east:x2,south:y,low:z0,high:z1,privateX:x1,step}=window.ANS17
  const finish=markWall18((x0+x2)/2,y,a,true)
  const shell='#6B5A48',stone='#D8C6AC',width=x2-x0,center=(x2+x0)/2
  box(center,y+.03,0,width,.15,z0,stone,a)
  box(center,y+.03,z1,width,.15,.025,stone,a)
  // Opaque lining across both the 7.7 m hall and the last 2.8 m of
  // accessible rooms. Do not put any transparent sheet behind these.
  box((x1+x2)/2,y+.029,z0,x2-x1,.082,z1-z0,'#E7E0D5',a)
  // Use a distinct map key so pack11 can preserve this material through
  // clone() and still merge, mark and cut the wall like the other glazing.
  class SouthLight196 extends T.MeshBasicMaterial{
   customProgramCacheKey(){return 'south-196'}
   onBeforeCompile(sh){
    sh.uniforms.s196Dark={get value(){return typeof state==='undefined'?0:state.light||0}}
    sh.vertexShader='varying vec3 ray196;\n'+sh.vertexShader.replace('#include <project_vertex>',`
     vec3 dir196=isOrthographic?vec3(0.,0.,1.):normalize(-(modelViewMatrix*vec4(transformed,1.)).xyz);
     ray196=vec3(dot(dir196,normalMatrix[0]),dot(dir196,normalMatrix[1]),dot(dir196,normalMatrix*normal));
     #include <project_vertex>
    `)
    sh.fragmentShader='varying vec3 ray196; uniform float s196Dark;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
     // Reflection broadens at a grazing angle. Always transmit the site.
     vec3 eye196=normalize(ray196);
     float edge196=1.-abs(eye196.z);
     float fres196=edge196*edge196*(.3+.7*edge196);
     float t196=clamp(vUv.y*.79+.12+eye196.y*.13,0.,1.);
     float soft196=1.-smoothstep(.02,.36,abs(t196-.56));
     float streak196=abs(fract((vUv.x+eye196.x*.038)*21.+vUv.y*.18)-.5);
     float gleam196=1.-smoothstep(.008,.070,streak196);
     vec3 clear196=mix(vec3(.047,.105,.175),vec3(.40,.58,.71),t196);
     vec3 tone196=mix(clear196,vec3(.023,.045,.080),s196Dark);
     tone196+=mix(vec3(.34,.34,.31),vec3(.36,.20,.09),s196Dark)*(.63*soft196+.66*gleam196+.33*fres196);
     // The static pass converts the *premultiplied* target to sRGB
     // before compositing the CSS sky. Balance thin-film energy there.
     float alpha196=.22+.16*fres196+.041*soft196+.068*gleam196;
     float gain196=mix(.082,.48,s196Dark);
     diffuseColor=vec4(tone196*gain196,alpha196);
    `)
   }
  }
  const mask=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1)
  mask.needsUpdate=true
  const mat=new SouthLight196({map:mask,transparent:true,depthWrite:false,side:T.DoubleSide})
  C.plane((x0+x1)/2,y,h+(z0+z1)/2,x1-x0,z1-z0,a,mat)
  const n=Math.round((x1-x0)/step),m=Math.round((x2-x1)/step)
  for(let j=0;j<=n+m;j++){
   const X=j<=n?x0+(x1-x0)*j/n:x1+(x2-x1)*(j-n)/m
   box(X,y+.002,z0,.07,.09,z1-z0,shell,a)
  }
  info.south196={clear:[x0,x1],privacy:[x1,x2],y,sill:z0,head:z1,bays:[n,m]}
  finish()
  return mat
 }

 function door13(x,y,a,w,k){
  const H=2.23
  const open=k==='open'||k==='wc',sliding=k==='auto'||k==='slide',ev=k==='ev',fire=k==='fire'
  const sch=sliding?bronze13:ev?steel13:fire?'#787A7B':'#ACAEAD'
  if(open){
   stamp(x,y,w,.048,a,bronze13)
   lid(()=>{box(x,y,2.4,w,.1,1.23,WALLS,a);box(x,y,2.37,w,.112,.03,bronze13,a)})
   return
  }
  for(let s of [-1,1])box(...at(x,y,a,s*(w/2-.021)),0,.042,.144,H,sch,a)
  function leaf(z,t){
   if(k==='auto'){
    for(let i of [-1,1]){
     box(...at(x,y,a,i*(w-.084)/4),z,(w-.084)/2,.032,t,C.glass('#9FB4BF',.23),a)
     box(...at(x,y,a,i*.018),z,.033,.051,t,bronze13,a)
     if(!z){
      box(...at(x,y,a,i*(w-.084)/4),.008,(w-.084)/2,.05,.085,bronze13,a)
      box(...at(x,y,a,i*(w-.084)/4),1.18,(w-.084)/2,.043,.038,cream,a)
     }
    }
   }else{
    box(x,y,z,w-.074,.061,t-(z?0:.012),ev?steel13:fire?'#6B6E72':k==='slide'?'#D8D0C4':'#CECDCA',a)
    if(!z)box(x,y,H-.012,w-.074,.068,.012,ev?'#655957':'#4A4440',a)
    if(k!=='slide')box(x,y,z,.016,.068,t,graphite13,a)
    if(!z&&!ev){
     for(let i of (k==='slide'?[1]:[-1,1])){
      box(...at(x,y,a,k==='slide'?-w*.35:i*.085),.853,.031,.156,.225,steel13,a)
      if(fire)box(...at(x,y,a,i*(w/4+.03)),1.47,.234,.068,.235,'#A9B6BC',a)
     }
    }
   }
  }
  leaf(0,H)
  box(x,y,2.23,w,.145,.092,sch,a)
  if(k==='auto')box(x,y,2.267,.156,.161,.037,graphite13,a)
  lid(()=>{
   box(x,y,2.322,w,.116,1.301,WALLS,a)
   if(ev)for(let side of [-1,1])C.text(level,...at(x,y,a,0,side*.078),h+2.364,.24,.146,a+(side>0?PI:0),'#FFF7D3',graphite13)
  })
 }
 function upperLid13(){
  // Fit the ceiling to each polygon. The upper surface of the ceiling is open.
  const sets=[],accent=f===13||f===17
  const height=accent?3.6:f===14?3.2:soffit
  const steps=accent||f===14
  const room=steps?zones[0][2][0]:null
  const ceilSheet=document.createElement('canvas')
  ceilSheet.width=2048;ceilSheet.height=1024
  const ctx=ceilSheet.getContext('2d');ctx.setTransform(25.6,0,0,25.6,0,-40*25.6)
  function ceilingSurface(path,color,pitch,gap,slat,frame){
   const [x,y,u,v]=bounds(path)
   ctx.save();ctx.beginPath();ctx.moveTo(...path[0]);for(let p of path.slice(1))ctx.lineTo(...p)
   ctx.closePath();ctx.clip();ctx.fillStyle=color;ctx.fillRect(x-.1,y-.1,u-x+.2,v-y+.2)
   if(pitch){
    ctx.fillStyle=slat
    for(let U=x;U<u;U+=pitch)ctx.fillRect(U,y,gap,v-y)
    if(frame)for(let V=y;V<v;V+=pitch)ctx.fillRect(x,V,u-x,gap)
   }
   ctx.restore()
  }
  for(let p of data.plate)ceilingSurface(p,f===14||f===15?'#F4F3EF':'#F4F1EA',f===14||f===15?.6:0,.009,'#B5B4B0',true)
  for(let [i,[,name,[p]]]of zones.entries()){
   switch(f*10+i){
    case 130:ceilingSurface(p,'#3A3B3E',.6,.012,'#28292C',true);break
    case 131:case 132:case 133:case 134:case 135:ceilingSurface(p,'#F4F3EF',.6,.012,'#CFD2D3',true);break
    case 140:ceilingSurface(p,'#F4F3EF',.15,.05,'#DCC7A3');break
    case 141:case 144:ceilingSurface(p,'#F4F1EA');break
    case 160:ceilingSurface(p,'#F2EADB',.6,.037,'#B89F7C',true);break
    case 161:ceilingSurface(p,'#F1ECE2',1.2,.11,'#7A5A3C');break
    case 162:{
     ceilingSurface(p,'#151B26')
     for(let y=57.84;y<61.45;y+=.3)for(let x=63.33;x<76;x+=.3)if(pip(x,y,p)){
      ctx.fillStyle='#FFF8DB';ctx.fillRect(x,y,.051,.051)
     }
     break
    }
    case 163:ceilingSurface(p,'#23314A');break
    case 170:ceilingSurface(p,'#EDE3D2',0,0,'#B89B6A');break
    case 171:ceilingSurface(p,'#362617',.15,.05,'#4A3526');break
   }
  }
  const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(ceilSheet),side:T.BackSide,color:new T.Color(.929,.917,.884)})
  mat.map.flipY=false;mat.map.encoding=T.sRGBEncoding;mat.map.anisotropy=2
  function make(plate,z){
   const geo=new T.ShapeGeometry(plate),pos=geo.attributes.position
   for(let i=0;i<pos.count;i++)geo.attributes.uv.setXY(i,pos.getX(i)/80,(pos.getY(i)-40)/40)
   geo.rotateX(-a90);geo.translate(0,h+z,0)
   lifts18.cut(T,geo,bores18)
   const m=C.add(new T.Mesh(geo,mat),true)
   m.name='R13 '+level+' · ceiling'
  }
  C.layer('sliceLid')
  for(let p of data.plate){
   const path=new T.Shape(pts(p))
   if(f===17)for(const [type,id,n,poly] of cores)if(type==='stair'){
    const [x,y,u,v]=bounds(poly),cx=(x+u)/2,cy=(y+v)/2
    path.holes.push(new T.Path(pts([[cx-1.926,cy-3.872],[cx-1.926,cy+2.672],[cx+1.926,cy+2.672],[cx+1.926,cy-3.872]])))
   }
   if(steps){
    const inset=room.map(([x,y])=>[40+(x-40)*.991,71.6+(y-71.6)*.99])
    path.holes.push(new T.Path(pts(inset)))
    make(new T.Shape(pts(inset)),height)
    inset.forEach((pt,i)=>{
     const q=inset[(i+1)%inset.length]
     line(pt,q,.10,soffit,height-soffit,f===13?'#3A3B3E':f===14?'#DCC7A3':'#EDE3D2')
     if(f===17){
      line(pt,q,.12,soffit-.01,.08,bronze13)
      line(pt,q,.125,height-.072,.041,down13)
     }
    })
   }
   make(path,soffit)
  }
  const warm13=C.glow('#FFDAA1',.91),white13=C.glow('#FFF6E0',.97)
  const isOffice=f===14||f===15
  function light(X,Z,kind='downlights',l=.164,a=0,b=0,warm=false){
   const x=X-260,y=18+Z
   const z=b||((steps&&pip(x,y,room))?height:soffit)-.028
   if(!ring(x,y))return false
   const color=warm?warm13:white13
   info[kind]=(info[kind]||0)+1
   field(x,y,kind==='downlights'?3.35:l+2.47,3.27,a,warm?.205:.145,false,warm?'255,202,142':'255,244,227')
   if(kind==='downlights'){
    cyl(x,y,z-.045,.106,.049,graphite13,8)
    cyl(x,y,z-.052,.086,.012,color,8)
   }else{
    const d=kind==='panels'?.6:.11
    box(x,y,z-.066,l,d,.066,kind==='pendants'?bronze13:paper13,a)
    box(x,y,z-.079,l-.029,d-.018,.014,color,a)
    if(kind==='pendants')for(let s of [-1,1])cyl(...at(x,y,a,s*l*.39),z,.009,max(.01,soffit-z),graphite13,5)
   }
   return true
  }
  const corridor=f===17?46.1:45.68
  for(let i=0;i<17;i++)light(276+i*3,corridor,'downlights',.18,0,0,!isOffice)
  if(!isOffice)for(let dz of [-1.16,1.16])box(40,18+corridor+dz,soffit-.045,50.6,.057,.022,warm13)
  if(f<=15)for(let side of [0,1])for(let Z=43.9;Z>[24.4,29.6,34.8][f-13];Z-=3){
   const x=side?321.15:278.85
   if(inZone(x-260,18+Z)<0)light(x,Z,'downlights',.17,0,0,!isOffice)
  }
  if(f===13){
   for(let i=0;i<4;i++)for(let j=0;j<4;j++)light(294.6+i*3.6,48.85+j*2.23,'downlights',.2,0,3.53,true)
   for(let i=1;i<=6;i++){
    const p=zones[i][2][0],[x,y,u,v]=bounds(p)
    for(let X=x+1.15;X<u-.5;X+=2.8)for(let Y=y+1.3;Y<v-.75;Y+=i===3?1.55:2.7){
     if(!pip(X,Y,p))continue
     light(260+X,Y-18,i===6?'downlights':i===3?'linear':'panels',i===3?1.6:.6,0,0,i===6)
    }
   }
  }else if(f===14){
   for(let i=0;i<8;i++)light(295.9+i*1.57,53.71,'linear',10.6,a90,3.12,true)
   for(let i=0;i<4;i++)light(293.54,51.74+i*2.26,'linear',1.83,a90,3.13)
   for(let s of [0,1]){
    for(let j=0;j<5;j++)light(s?329.46:270.54,30.79+j*1.73,'linear',9.12)
    for(let j=0;j<4;j++)light(s?333.02:266.98,43.81+2.21*j,'downlights',.15,0,0,true)
   }
  }else if(f===15){
   for(let i=0;i<4;i++)for(let j=0;j<3;j++)light(294.6+i*3.6,49.62+3.88*j,'downlights',.15,0,0,true)
   for(let i of [-1,1])light(302.486+i*1.55,56.274,'pendants',2.562,0,2.326,true)
   for(let s of [0,1])for(let j=0;j<6;j++){
    light(s?333.06:266.94,43.75+1.405*j,'linear',j<4?3:1.95)
    light(s?334.91-j*1.918:265.09+j*1.918,36.9,'linear',3.51,a90)
   }
  }else if(f===16){
   for(let i=0;i<3;i++)light(293+i*1.44,53.6,'linear',3.56,a90)
   for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i||!j||j===3)light(294.68+3.6*i,49.21+3.04*j,'downlights',.136,0,0,true)
   for(let x of [265.25,334.5])light(x,46.93,'linear',3.24,a90)
   for(let i=0;i<4;i++)light(267.21+i*1.72,43.03,'downlights',.15,0,0,true)
   field(69,59.14,9,2.7,.1,.24,false,'255,178,92')
  }else{
   for(let i=0;i<4;i++)light(273.74,48.741+i*1.62,'linear',1.76)
   for(let s of [-1,1])for(let i=0;i<4;i++){
    const x=40+s*7.806,y=69.81+i*2.17
    box(x,y,1.84,.146,.29,.39,bronze13)
    box(x-s*.073,y,1.87,.129,.22,.326,warm13)
    field(x-s*.48,y,3.64,3.2,0,.243,false,'255,207,152')
   }
   for(let x of [34,37,40,43,46])for(let y of [69.1,73.46,75.82])field(x,y,5.01,4.22,0,.14,false,'255,217,177')
   for(let Z of [45.25,46.9,48.55,50.05]){
    const x=4.32+.079*(Z-45)**2
    box(x,Z+18,1.86,.093,.196,.25,bronze13)
    box(x+.035,Z+18,1.88,.109,.146,.199,warm13)
   }
  }
  for(let [kind,id,n,p]of cores){
   if(!['hall','vest','wc','stair'].includes(kind))continue
   const [x,y,u,v]=bounds(p),X=260+(x+u)/2,Z=(y+v)/2-18
   if(kind==='wc'){
    for(let z=y+.86;z<v;z+=2.04)if(pip(X-260,z,p))light(X,z-18,'downlights',.165,0,0,true)
   }else if(n==='화물 홀')light(X,Z,'linear',u-x-1.1)
   else if(n==='EV 홀')for(let z of [49.7,52.8,55.92,58.35])light(X,z,'downlights',.146,0,0,true)
   else light(X,Z,'downlights',.146,0,0,n==='화장실 앞')
  }
  C.layer('slice')
 }



 // R18. All positions are fixed at build time by fireGrid18.py.
 // World normal (sin a, cos a) becomes (sin a,-cos a) on the plan.
 function wallCabinets18(){
  C.layer('slice')
  info.hydrants=0;info.extinguishers=0
  const lamp=C.glow('#FF4231',1),red='#B72D27',darkRed='#7F2521',paper='#FFF8EB'
  // All plates share one front-only material per atlas page. Never mutate
  // the shared two-sided material used by the rest of the theatre.
  const sheets=new Map()
  for(const [X,Z,a,hydr,ref] of data.safety18||[]){
   // swing195. Reserve the complete sliding path at both 3.0-m north doors.
   const corrected195=(f===15&&ref===133&&abs(X-315.611)<.001)?316.054:
      (f===16&&ref===57&&abs(X-284.811)<.001)?284.040:X
   const x=corrected195-260,y=18-Z,w=hydr?.64:.45
   const b=(u,v,z,W,D,H,c)=>box(...at(x,y,a,u,-v),z,W,D,H,c,a)
   if(ref===-4){
    // A short stone service wall in the 8F display return or the 9F
    // observation bay, fully behind the clear circulation line.
    const [u,v]=at(x,y,a,0,.13)
    wall(u,v,a,1.20,.26,limestone)
   }
   const plate=(msg,z,width,height)=>{
    const sign=C.text(msg,...at(x,y,a,0,-.034),h+z,width,height,a,paper,red)
    if(!sheets.has(sign.material)){
     const face=sign.material.clone();face.side=T.FrontSide;sheets.set(sign.material,face)
    }
    sign.material=sheets.get(sign.material)
   }
   // Steel reveal set into the wall, two independent doors on a combined
   // cabinet. Only the fascia and the pull sit proud of the wall finish.
   const base=hydr?.19:.37,top=hydr?1.36:1.23
   b(0,-.024,base,w,.088,top-base,steel13)
   b(0,.021,base+.012,w-.024,.006,top-base-.024,darkRed)
   const leaf=(z,t)=>{
    b(0,.028,z,w-.043,.009,t,red)
    // Keep even the pull within 40 mm of the two new 1F wall faces.
    const flush1912=first&&!hydr&&(ref===130||ref===131)
    b(.5*w-.068,flush1912?.0295:.034,z+t*.46-.055,.031,.009,.11,graphite13)
    b(.5*w-.067,flush1912?.0335:.043,z+t*.46-.05,.015,.013,.10,chrome)
   }
   leaf(base+.023,hydr?.507:top-base-.046)
   if(hydr){
    leaf(.735,.602)
    plate('소화전',1.067,.394,.139)
    b(-.224,.035,1.217,.085,.014,.082,chrome)
    b(-.224,.046,1.228,.062,.014,.060,lamp)
    info.hydrants++
   }
   plate('소화기',hydr?.465:.796,hydr?.35:.268,.113)
   // Keep the enamel plate connected even while its backing wall is cut
   // to 1.2 m in floor view. The opaque return also masks the reverse.
   b(0,-.012,top-.016,.396,.028,1.428-top,steel13)
   b(0,.012,1.403,.417,.041,.184,red)
   plate('소화기',1.495,.374,.151)
   info.extinguishers++
  }
  C.layer('slice')
 }
 function hangExit18(x,y,a,top){
  const ceiling=high?soffit:wallTop18
  if(ceiling>top)for(let side of [-1,1])box(...at(x,y,a,side*.141),top,.013,.016,ceiling-top,steel13,a)
 }
 function safeguards13(){
  const red='#B23A2E',white='#F4F1EA',greenLamp=C.glow('#38B572',1)
  Object.assign(info,{hydrants:0,extinguishers:0,detectors:0,sprinklers:0,exits:0,emergencyLights:0,smokeVents:0})
  const pick=(z)=>C.layer(z>3.4?'sliceLid':'slice')
  for(let [k,X,Z,a]of data.hardware){
   const x=X-260,y=18-Z
   const b=(l,v,z,w,d,t,col)=>box(...at(x,y,a,l,-v),z,w,d,t,col,a)
   C.layer('slice')
   if(k==='호출버튼'){
    if(abs(Z+51.43)<.03)a=0
    b(0,0,.98,.16,.071,.34,steel13)
    for(let z of [1.065,1.22])b(0,.038,z,.053,.016,.047,down13)
   }else if(k==='카드리더'){
    b(0,0,1.101,.109,.245,.166,graphite13)
    for(let s of [-1,1])b(0,.128*s,1.223,.059,.01,.012,greenLamp)
   }else if(k==='CCTV'){
    lid(()=>{
     b(0,.084,2.664,.078,.244,.062,white)
     let [U,V]=at(x,y,a,0,-.244)
     cyl(U,V,2.632,.086,.082,white,7)
     cyl(U,V,2.57,.032,.062,graphite13,7,.078)
    })
   }else if(k==='화장실골목판'){
    if(abs(Z+47.16)<.01)a=X<300?a90:-a90
    else if(abs(Z+44.55)<.01)a=0
    else if(X>333)a=a90
    b(0,.017,1.411,.68,.034,.36,bronze13)
    C.text('남자   여자',...at(x,y,a,0,-.041),h+1.59,.64,.3,a,graphite13,white)
   }else if(k==='문옆판')b(0,0,1.446,.60,.026,.19,white)
   else if(k==='층안내판'){
    b(0,-.026,.893,.736,.091,1.161,graphite13)
    for(let j of [-1,1])b(j*.366,.005,.9,.018,.055,1.154,bronze13)
   }
  }
  for(let [msg,X,Z,z,a,w,d,fg,bg]of data.labels){
   const x=X-260,y=18-Z
   pick(z)
   if(msg==='@run'){
    if(!window.Sign26?.here(C,h+z,x,y)){box(x,y,z-.085,.407,.094,.17,white,a)
    hangExit18(x,y,a,z+.085)}
    C.exit(...at(x,y,a,0,-.05),h+z,a);info.exits++
    continue
   }
   if(msg==='차 번호 4자리'){
    box(x,y-.09,.02,.472,.191,1.776,graphite13,a)
    box(x,y-.09,.025,.544,.271,.059,steel13,a)
    box(x,y-.09,1.78,.471,.194,.094,graphite13,a)
   }
   if(msg==='소화전'||msg==='소화기')continue
   const fire=msg==='방화문',board=/^(RF|[0-9]+F|B[15])  /.test(msg)
   const offset=fire?.035:board?.012:.024
   C.text(msg,...at(x,y,a,0,-offset),h+z,w,board?.092:d,a,fg||graphite13,bg||(fire?white:board?graphite13:null))
  }
  C.layer('sliceLid')
  function exit(x,y,a,z){
   if(!window.Sign26?.here(C,h+z,x,y)){box(x,y,z,.406,.086,.17,white,a)
   hangExit18(x,y,a,z+.17)}
   C.exit(...at(x,y,a,0,-.048),h+z+.085,a)
   info.exits++
  }
  const counts=f===16&&data.deck25?0:[8,7,7,7,6][f-13]
  for(let i=0;i<counts;i++){
   const X=15.75+48.5*(i+.5)/counts
   exit(X,64.63,X<40?0:PI,2.41)
  }
  const doorIndex={13:[0,1,2],14:[0,3,7,9,12],15:[0,3,7,9,12],16:[0,1,2,3,5,6],17:[0,1,2,3]}
  for(let i of f===16&&data.deck25?[]:doorIndex[f]){
   let [X,Z,a]=doors[i];exit(...at(X-260,18-Z,a,0,-.112),a,2.483)
  }
  if(f===13){
   C.layer('slice')
   for(let x of [32.584,47.416])for(let y of [68.3,71,73.7])panel(x,y,.021,.18,.06,greenLamp)
   C.layer('sliceLid')
  }
  for(let x of [17.2,62.8]){
   box(x,67.5,soffit-.115,.68,.49,.062,steel13)
   for(let i=-3;i<=3;i++)box(x,67.5+i*.055,soffit-.118,.55,.028,.014,graphite13)
  }
  let alarms=[26,22,20,24,18][f-13]
  const cells=[]
  for(let p of data.plate){
   const [x,y,u,v]=bounds(p)
   for(let U=x+1.45;U<u;U+=3.08)for(let V=y+1.46;V<v;V+=3.08){
    if(!pip(U,V,p))continue
    if(cores.some(([k,,,q])=>(k==='ev'||k==='shaft')&&pip(U,V,q)))continue
    if(f===17&&U>73.2&&V>62.6&&V<67.8)continue
    const z=inZone(U,V)===0&&f===13?3.6:inZone(U,V)===0&&f===14?3.2:inZone(U,V)===0&&f===17?3.6:soffit
    cyl(U,V,z-.035,.041,.034,steel13,6)
    cyl(U,V,z-.065,.027,.033,red,5)
    cells.push([U,V,z])
    info.sprinklers++
   }
  }
  for(let i=0;i<cells.length;i+=4){
   const [x,y,z]=cells[i]
   cyl(x+.185,y,z-.051,.074,.051,white,7)
   cyl(x+.185,y,z-.068,.052,.019,graphite13,7)
   info.detectors++
  }
  for(let i=0;i<alarms;i++){
   const [x,y,z]=cells[floor((i+.5)*cells.length/alarms)]
   box(x,y+.19,z-.069,.318,.095,.064,steel13)
   box(x,y+.19,z-.081,.27,.054,.012,white)
   info.emergencyLights++
  }
  if(f===17)for(const [X,Y] of [[74.05,63.48],[74.2,65.8]]){
   cyl(X+.19,Y+.29,soffit-.037,.046,.036,steel13,8)
   cyl(X+.19,Y+.29,soffit-.059,.024,.023,red,7)
   cyl(X-.1,Y-.32,soffit-.033,.098,.033,white,10)
   cyl(X-.1,Y-.32,soffit-.113,.072,.081,'#D7263D',10)
   box(X-.36,Y+.33,soffit-.067,.283,.088,.062,steel13)
   box(X-.36,Y+.33,soffit-.079,.251,.065,.012,white)
   info.emergencyLights++;info.sprinklers++
  }
  for(let [k,n,[p]]of zones)if(k!=='shaft'&&!/강좌|교실|사무실|탈의|휴게|대기|팀|전망 바/.test(n)){
   const [x,y,u,v]=bounds(p)
   const z=n.includes('라운지')||f===13?3.6:f===14?3.2:soffit
   const U=(x+u)*.5,V=y+.68
   if(!pip(U,V,p))continue
   box(U,V,z-.039,.76,.29,.036,graphite13)
   for(let i=-3;i<=3;i++)box(U,V+i*.036,z-.05,.698,.019,.014,steel13)
   info.smokeVents++
  }
  C.layer('slice')
 }


 const entries=(first&&window.R199Facade?.doors||F.SHOP_DOOR.rows).map(([X,Z,w,t])=>[...PLAN.local(X,0,Z).slice(0,2),w+(t==='g'?(first?1.20:.60):.1),t])
 const showcases=window.ANS_BAYS14?window.ANS_BAYS14.map(({X,Z,w})=>[...PLAN.local(X,0,Z).slice(0,2),w,'w']):F.SHOP_WIN.rows.map(([X,Z])=>[...PLAN.local(X,0,Z).slice(0,2),6,'w'])
 // Snap opening ends to facade arclength. A slab of stone across a glazed door
 // would still read as a wall from above even with clipping enabled.
 function projected(polygon,holes){
  let s=0
  const pieces=polygon.map(([x,y],i)=>{
   let [u,v]=polygon[(i+1)%polygon.length],l=hypot(x-u,y-v),a=atan2(v-y,u-x),offset=s
   s+=l;return {x,y,l,a,offset}
  })
  let cuts=[]
  for(let [X,Y,w,t]of holes){
   let best=Infinity,mark=0
   for(let {x,y,l,a,offset}of pieces){
    let d=max(0,min(l,(X-x)*cos(a)+(Y-y)*sin(a))),[cx,cy]=at(x,y,a,d),err=hypot(X-cx,Y-cy)
    if(err<best){best=err;mark=offset+d}
   }
   for(let j=-1;j<=1;j++)cuts.push([mark+j*s-w/2,mark+j*s+w/2,t])
  }
  return pieces.flatMap(({x,y,l,a,offset})=>{
   let points=[offset,offset+l];for(let [p,q] of cuts)for(let d of [p,q])if(d>offset+.001&&d<offset+l-.001)points.push(d)
   points.sort((a,b)=>a-b)
   return points.slice(1).map((q,i)=>{
    let d=(q+points[i])/2,t=cuts.find(([p,r])=>p<d&&r>d)?.[2]
    return [...at(x,y,a,d-offset),a,q-points[i],t]
   })
  })
 }
 // Cut only the façade segments. Preserve the bridge joints, thresholds and the cinema openings.
 const cutSegments25=[]
 function cut25(x,y,a,L){
  if(L<.041)return
  if(f!==16&&!hasGlass195(x,y))return
  // 단면 유리용 안전난간이 14층 돌벽과 같은 면을 차지하지 않도록 측량한 개구부에서 자른다.
  if(f===14){
   if(abs(y-47.55)<.001&&abs(sin(a))<.001)return
   if(abs(sin(a))>.999){
    const stop=abs(x-4)<.02?49.049:abs(x-20)<.02?48.939:abs(x-60)<.02?49.042:abs(x-76)<.02?49.538:0
    const trim=(stop-y)/abs(sin(a))+L*.5
    if(trim>0){
     if(L-trim<.041)return
     ;[x,y]=at(x,y,a,Math.sign(sin(a))*trim*.5)
     L-=trim
    }
   }
  }
  cutSegments25.push({x,y,a,L})
 }
 // 유리띠 한 토막에서, 안팎 2 cm 안에 메운 벽이 있는 구간을 뺀 나머지
 function open25({x,y,a,L}){
  const c=cos(a),s=sin(a),near=(data.a20&&data.solids||[]).filter(p=>{const [l,b,r,t]=bounds(p[0]);return x>l-L&&x<r+L&&y>b-L&&y<t+L})
  if(!near.length)return [{x,y,a,L}]
  const marks=[-L/2,L/2]
  for(const v of [-.02,.02])for(const p of near)for(const ring of p)for(let i=0;i<ring.length;i++){
   const [X,Y]=ring[i],[U,V]=ring[(i+1)%ring.length]
   const d=(Y-y)*c-(X-x)*s-v,e=(V-y)*c-(U-x)*s-v
   if(d>0===e>0)continue
   const k=d/(d-e),u=(X+(U-X)*k-x)*c+(Y+(V-Y)*k-y)*s
   if(abs(u)<L/2)marks.push(u)
  }
  marks.sort((p,q)=>p-q)
  const spans=[]
  for(let i=1;i<marks.length;i++){
   const l=marks[i-1],r=marks[i],m=(l+r)/2
   if(r-l<1e-6||near.some(p=>fits(...at(x,y,a,m,.02),p)||fits(...at(x,y,a,m,-.02),p)))continue
   const last=spans[spans.length-1]
   if(last&&l-last[1]<1e-5)last[1]=r;else spans.push([l,r])
  }
  return spans.filter(([l,r])=>r-l>min(.041,L*.99)).map(([l,r])=>{const [X,Y]=at(x,y,a,(l+r)/2);return {x:X,y:Y,a,L:r-l}})
 }
 function finishCut25(){
  // 메운 벽(solids)의 바깥면은 이 유리띠와 똑같은 외곽선이라, 겹치는 구간에서는 벽 위에 유리가 얼룩져 깜빡였다. 메운 구간은 유리띠를 잇지 않는다.
  cutSegments25.splice(0,cutSegments25.length,...cutSegments25.flatMap(e=>open25(e)))
  if(!cutSegments25.length)return
  const T=C.THREE,group=new T.Group();group.name='A25 · 단면 유리 '+level
  const geo=[[],[]]
  function quad(j,p,q,low,top){
   const [x,y]=p,[u,v]=q
   geo[j].push(x,h+low,-y,u,h+low,-v,u,h+top,-v,x,h+low,-y,u,h+top,-v,x,h+top,-y)
  }
  function rail(p,q){
   quad(0,p,q,.023,.068);quad(1,p,q,.068,.762);quad(0,p,q,.762,.794)
   const u=q[0]-p[0],v=q[1]-p[1],m=.027/Math.hypot(u,v)
   quad(0,p,[p[0]+u*m,p[1]+v*m],.068,.762)
  }
  for(const {x,y,a,L} of cutSegments25){
   const n=Math.ceil(L/3.3)
   for(let j=0;j<n;j++)rail(at(x,y,a,L*(j/n-.5)),at(x,y,a,L*((j+1)/n-.5)))
  }
  for(let i=0;i<2;i++){
   const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(geo[i],3))
   const mat=new T.MeshBasicMaterial({color:i?0x78adbf:0x907557,side:T.DoubleSide,transparent:!!i,opacity:i?.33:1,depthWrite:!i})
   const m=new T.Mesh(mesh,mat);m.name=group.name+(i?' · 유리':' · 단부');group.add(m)
  }
  group.userData.segments=cutSegments25.length;group.userData.live11=true
  C.edge25=group;C.scene.add(group)
 }

 const seal=first?[[40,78,21.94,"pass"],...entries,...showcases,[40,-12,10.03,'pass']]:f===7?[[40,78,15.02,'deck']]:[]
 if(upper){
  // a26 · 14F: exact ext[] paths. Unit normals point into the shell.
  // These are the room-side surfaces. The exterior pane is discarded
  // while this section is live, leaving a single layer of glass.
  if(f===14) {
   const outline26=[["glass_ext",[[43.734,77.928],[42.76,77.97],[39.99,78.0],[37.22,77.97],[32.6,77.75],[29.272,77.446]]],["glass_ext",[[29.272,77.446],[28.0,77.33],[26.266,77.112]]],["skin_ext",[[26.266,77.112],[23.104,76.648]]],["skin_ext",[[23.104,76.648],[22.51,76.56],[19.78,76.08],[19.018,75.92]]],["skin_ext",[[19.018,75.92],[17.97,75.7],[17.06,75.54],[15.129,75.345]]],["skin_ext",[[15.129,75.345],[14.31,75.21],[13.41,74.99],[12.53,74.7],[12.275,74.592]]],["skin_ext",[[12.275,74.592],[11.68,74.34],[10.85,73.94],[10.05,73.48],[9.29,72.96],[8.786,72.554]]],["glass_ext",[[8.786,72.554],[8.57,72.38],[7.89,71.75],[7.25,71.09],[6.67,70.37],[6.13,69.62],[5.65,68.83],[5.24,68.0],[4.87,67.16],[4.57,66.28],[4.402,65.657]]],["skin_ext",[[4.402,65.657],[4.33,65.39],[4.16,64.48],[4.05,63.56],[4.0,62.64]]],["glass_ext",[[4.0,62.64],[4.0,59.642]]],["skin_ext",[[4.0,59.642],[4.0,57.044]]],["skin_ext",[[4.0,57.044],[4.0,49.049]]],["wall_ext",[[4.0,49.049],[4.0,48.949]]],["wall_ext",[[4.0,48.949],[4.0,47.55],[7.975,47.55]]],["wall_ext",[[7.975,47.55],[20.0,47.55]]],["wall_court",[[20.0,47.55],[20.0,48.939]]],["glass_court",[[20.0,48.939],[20.0,56.08],[20.04,57.0],[20.25,57.9],[20.67,58.72],[21.26,59.43],[22.01,59.98],[22.85,60.34],[23.76,60.53],[26.49,60.98],[29.24,61.36],[32.0,61.65],[33.84,61.79],[36.61,61.93],[40.0,62.0],[41.85,61.98],[45.54,61.83],[48.31,61.62],[51.07,61.32],[54.73,60.8],[56.55,60.48],[57.44,60.24],[58.25,59.81],[58.95,59.21],[59.49,58.46],[59.85,57.61],[59.99,56.7],[59.998,49.042]]],["wall_court",[[59.998,49.042],[60.0,47.55]]],["wall_ext",[[60.0,47.55],[72.025,47.55]]],["wall_ext",[[72.025,47.55],[76.0,47.55],[75.999,49.041]]],["wall_ext",[[75.999,49.041],[75.999,49.538]]],["skin_ext",[[75.999,49.538],[75.994,56.994]]],["skin_ext",[[75.994,56.994],[75.992,59.578]]],["glass_ext",[[75.992,59.578],[75.99,62.561]]],["skin_ext",[[75.99,62.561],[75.94,63.58],[75.83,64.5],[75.67,65.41],[75.595,65.677]]],["glass_ext",[[75.595,65.677],[75.42,66.3],[75.11,67.17],[74.76,68.02],[74.34,68.85],[73.86,69.64],[72.73,71.1],[72.1,71.77],[71.42,72.4],[71.201,72.568]]],["skin_ext",[[71.201,72.568],[70.69,72.96],[69.93,73.49],[69.13,73.95],[68.3,74.36],[67.705,74.612]]],["skin_ext",[[67.705,74.612],[67.45,74.72],[66.57,74.99],[65.67,75.21],[64.851,75.345]]],["skin_ext",[[64.851,75.345],[62.92,75.53],[60.977,75.923]]],["skin_ext",[[60.977,75.923],[60.2,76.08],[58.476,76.393],[56.918,76.646]]],["skin_ext",[[56.918,76.646],[55.65,76.85],[53.794,77.084]]],["glass_ext",[[53.794,77.084],[50.769,77.458]]],["skin_ext",[[50.769,77.458],[49.22,77.61],[46.46,77.81],[43.734,77.928]]]]
   const panel26=window.ANS_WINDOWS195?.back26
   const backing26=panel26?new T.MeshBasicMaterial({map:panel26.clone(),side:T.DoubleSide}):C.mtl('#B8B7B2')
   if(backing26.map)backing26.map.needsUpdate=true
   const glass26=C.glass('#FFFFFF',.102)
   let n=0,opaque=0,privateRuns=0
   // 14F · 한 날개당 한 몸. 꼭짓점은 측량 외곽선과 그 안쪽 132 mm 평행선의 교점이다.
   // 직선의 중간 이음은 없애고, 벽 끝은 유리를 만나는 두 자리만 닫는다.
   const stone=[],depth=.132
   function closeStone(){
    if(!stone.length)return
    const run=stone.splice(0),path=[run[0].p,...run.map(e=>e.q)],N=run.length
    const inner=path.map(([x,y],i)=>{
     const a=run[max(0,i-1)].normal,b=run[min(i,N-1)].normal
     const s=depth/(1+a[0]*b[0]+a[1]*b[1])
     return [x+s*(a[0]+b[0]),y+s*(a[1]+b[1])]
    })
    const P=[],K=[],I=[],H=wallTop18,cut=H-.046
    const point=([x,y],z)=>[x,h+z,-y],baseColor=C.mtl(limestone).color
    const quad=(a,b,c,d,tint)=>{
     const j=P.length/3
     P.push(...a,...b,...c,...d);I.push(j,j+1,j+2,j,j+2,j+3)
     for(let v=0;v<4;v++)K.push(tint.r/baseColor.r,tint.g/baseColor.g,tint.b/baseColor.b)
    }
    const top=C.mtl(cap).color
    for(let i=0;i<N;i++){
     const e=run[i]
     const ring=z=>[path[i],path[i+1],inner[i+1],inner[i]].map(p=>point(p,z))
     const lo=ring(0),mid=ring(cut),hi=ring(H)
     quad(lo[3],lo[2],lo[1],lo[0],e.tint);quad(...hi,top)
     for(const k of [0,1,2,3]){
      if(k===1&&i<N-1||k===3&&i>0)continue
      const l=(k+1)%4
      quad(lo[k],lo[l],mid[l],mid[k],e.tint)
      quad(mid[k],mid[l],hi[l],hi[k],top)
     }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3))
    g.setAttribute('color',new T.Float32BufferAttribute(K,3))
    g.setIndex(I);g.computeVertexNormals()
    const m=C.add(new T.Mesh(g,C.mtl(limestone)))
    m.name='14F · 외벽 '+(path[0][0]<40?'서':'동')
    // 긴 남측 벽과 짧은 양쪽 귀를 같은 방향으로 잘라 회전 중에도 한 이음부의 높이는 하나다.
    const front=run.find(e=>abs(e.normal[1])>.999)
    m.userData.wall18={x:(front.p[0]+front.q[0])*.5,y:front.p[1],a:front.a,outer:true}
    info.wallCaps+=N
   }
   for(const [type,points] of outline26){
    const blocked=type==='wall_ext'||type==='wall_court'
    if(!blocked)closeStone()
    if(type==='skin_ext')privateRuns++
    for(let i=1;i<points.length;i++){
     const [x0,y0]=points[i-1],[x1,y1]=points[i],a=atan2(y1-y0,x1-x0)
     const x=(x0+x1)/2,y=(y0+y1)/2,L=hypot(x1-x0,y1-y0)
     if(L<.0005)continue
     if(blocked){
      const tint=C.mtl(type==='wall_ext'?limestone:'#EDE8DF').color
      const prev=stone[stone.length-1],q=points[i]
      if(prev&&prev.tint===tint&&abs(prev.a-a)<1e-8)prev.q=q
      else stone.push({p:points[i-1],q,a,tint,normal:[-(y1-y0)/L,(x1-x0)/L]})
      opaque++;continue
     }
     const done=markWall18(x,y,a,true)
     for(const e of open25({x,y,a,L})){   // 메운 벽과 같은 면에는 유리판·윗보를 겹쳐 놓지 않는다
      const p=C.plane(e.x,e.y,h+1.65,e.L,3.1,a,glass26)
      p.geometry=p.geometry.clone()
      const c26=[],uv=p.geometry.attributes.uv
      for(let j=0;j<uv.count;j++)c26.push(...(uv.getY(j)>.5?[.61721,.71569,.77582]:[.28744,.39157,.46778]))
      p.geometry.setAttribute('color',new T.Float32BufferAttribute(c26,3))
      box(...at(e.x,e.y,a,0,.043),3.13,e.L+.006,.085,.07,'#75808A',a)
     }
     // Match the mullion width, reveal and spacing of the top floors.
     const centre=at(x,y,a,0,.043)
     const divisions=Math.max(1,Math.round(L/1.50))
     for(let j=0;j<divisions;j++){
      const u=L*(j/divisions-.5)
      box(...at(x,y,a,u,type==='glass_court'?-.006:.040),.10,.07,.085,3.10,'#74828E',a)
     }
     if(type==='glass_court')box(...at(x,y,a,0,-.006),.085,L+.006,.083,.026,'#788693',a)
     else box(...centre,.085,L+.006,.105,.026,'#788693',a)
     box(...centre,0,L+.008,.09,.1,'#BDC3C5',a)
     // 이 구간은 유리 바로 뒤에 불투명한 칸막이·메움이 이미 있다(양쪽 끝 y 49.5~65.4).
     // 같은 자리에 유리 윗보와 가림판을 또 세우면 윗면이 겹쳐 톱니로 깨지므로 하나만 둔다.
     const lined26=abs(x-40)>35.5&&y>49&&y<65.45
     if(!lined26)box(...centre,3.2,L+.008,.09,wallTop18-3.2,'#EAE7E0',a)
     if(type==='skin_ext'&&!lined26){
      const back=at(x,y,a,0,.30),width=L+.054
      const m=C.plane(...back,h+1.65,width,3.18,a,backing26)
      m.geometry=m.geometry.clone()
      const tex=m.geometry.attributes.uv
      for(let j=0;j<tex.count;j++)tex.setXY(j,tex.getX(j)*width/1.2,tex.getY(j)*3.18/1.2)
      box(...at(x,y,a,0,.35),0,width,.094,wallTop18,'#EEEDEA',a)
      for(const sign of [-1,1])box(...at(x,y,a,sign*L/2,.154),0,.018,.299,wallTop18,'#B8B7B2',a)
     }
     n++;done()
    }
   }
   closeStone()
   info.glass26={panes:n,stone:opaque,privateRuns,opacity:.102,back:.3}
  }
  // The CAD steps back at each level. Bridge ends are the only openings
  // in the matching plate edges, including the 9F semicircular overlook.
  for(let p of data.plate){
   const cuts=high?doors.filter(d=>!outsideEV18(d)).filter(([X,Z,a,w,k])=>k==="ev"&&(X<265||X>335)).map(([X,Z,a,w])=>[X-260,18-Z,w,1]):[]
   const [x0,,x1]=bounds(p)
   for(const b of data.bridges){
    const [l,y,r]=bounds(b),u=x0>40?r:l
    const ys=b.filter(q=>abs(q[0]-u)<.01).map(q=>q[1])
    cuts.push([u,(min(...ys)+max(...ys))/2,max(...ys)-min(...ys),1])
   }
   const sign=Math.sign(p.reduce((s,[x,y],i)=>s+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0))
   const sloped=[]
   let glazing18=[]
   const flushRails=()=>{if(glazing18.length>1)lifts18.guard(C,glazing18,h+.008);glazing18=[]}
   for(let [x,y,a,l,opening] of projected(p,cuts)){
    if(opening||l<.03){flushRails();continue}
    const [cx,cy]=at(x,y,a,0,sign*.13)
    const facade=y>67||x<5||x>75
    if(f===8&&(abs(x-32.5)<.001||abs(x-47.5)<.001)&&y>65.4){flushRails();continue}
    cut25(x,y,a,l)
    if(f===11&&hasGlass195(x,y)){
     flushRails();box(cx,cy,0,l+.01,.15,.49,limestone,a)
     const ya=max(30,cy-l/2),yb=min(cx<40?38.6:34,cy+l/2)
     if((cx<4.6||cx>75.4)&&yb>ya&&abs(sin(a))>.999)box(cx,(ya+yb)/2,.489,yb-ya,.19,wallTop18-.489,limestone,a)
     continue
    }
    if(f===14)continue // a26 · measured glass above
    if(f===16&&data.deck25)continue // v5g supplies its own measured perimeter glazing
    if(high&&pitched14(cx,cy,a))sloped.push([x,y,a,l])
    else if(f===17&&abs(cy-62.73)<.004&&l>68){
     linedRim196(southView196(a))
    }else if(f===17)continue // curved wall lined as a single mitered return
    else if(high)outer13(cx,cy,a,l)
    else if(!facade&&f!==11&&f!==12){
     if(!glazing18.length)glazing18.push(at(x,y,a,-l/2))
     glazing18.push(at(x,y,a,l/2))
    }else{flushRails();wall(cx,cy,a,l+.012,.24,limestone,0,true)}
   }
   flushRails()
   if(high)parapet14(sloped,sign)
  }
  for(let loop of data.bridges){
   if(northBridge195(f,loop)){
    // The café roof and 8F entrance are a continuous surface.
    continue
   }
   const [left,,right]=bounds(loop)
   const joint=i=>{
    const [x,y]=loop[i],[u,v]=loop[(i+1)%loop.length]
    return x===u&&(x===left||x===right)
   }
   const start=max(0,loop.findIndex((_,i)=>joint(i)))
   let points=[]
   for(let n=1;n<=loop.length;n++){
    const i=(start+n)%loop.length
    if(joint(i)){
     if(points.length>1)lifts18.guard(C,points,h+.008)
     points=[]
    }else{
     if(!points.length)points.push(loop[i])
     points.push(loop[(i+1)%loop.length])
    }
   }
  }
 }
 // R19.8. The open edge carries jambs and a header. Lowering a
 // partition removes the header together with its reveal.
 function frame198(x,y,w,top){
  const done=markWall18(x,y,a90,true)
  for(let s of [-1,1]){
   box(x,y+s*(w*.5+.058),0,.218,.112,top,'#514238')
   box(x,y+s*(w*.5+.058),0,.226,.026,top,gold)
  }
  done()
  const end=markWall18(x,y,a90,true)
  box(x,y,top,.237,w+.23,.155,'#514238').userData.header195=true
  box(x,y,top+.04,.245,w+.19,.026,gold).userData.header195=true
  end()
 }
 if(f===2){
  // 12/25: 3관 → 백화점 문틀 두 개(x 20, 22.5) 없앰
 }
 if(f===7||f>=9&&f<=11)for(let x of [32.5,47.5])frame198(x,63.7,3.4,2.65)
 if(f===9)for(let x of [20,60])frame198(x,26,5,2.85)
 if(first)window.Show18?.wall(box,markWall18,wallTop18)
 if(!upper)for(let [x,y,a,l,type] of projected(outside,seal)){
  const [u,v]=at(x,y,a,0,.13)
  if(!type||type==="w")cut25(x,y,a,l)
  if(type==='deck'){pane(u,v,a,l,true);continue}
  if(f===7&&hasGlass195(x,y)){box(u,v,0,l+.012,.15,.49,limestone,a);continue}
  if(type==='w'){
   const done=markWall18(u,v,a,true)
   panel(u,v,wallTop18,l,.07,bronze,a)
   done()
  }else if(!type)wall(u,v,a,l+.014,.235,limestone,0,true)
 }
 finishCut25()
 // Each height has its own list of apertures. The 3관 exit moved from y=50 to y=44.
 const courtHoles=k=>k===1?[[40,4,10.13,1],[60,58.45,1.10,1]]:
  k===4?[...PLAN.ports.map(p=>[...p,1]),[40,62,3.6,1]]:
  k>=5?[[20,54,3,1],[60,54,3,1],[40,62,3.6,1]]:[]
 // The two cinema lifts open south on 1F. Keep the wall continuous,
 // easing it around the shared landing and back into the surveyed arc.
 // The floor join and the mezzanine landing retain their own datums.
 const landingArc18=court.slice()
 for(let i=1;i<13;i++){
  const start=i<=6,p=start?court[60]:[57.41,7.88],q=start?[55.46,7.55]:[58.93,8.30]
  const r=start?[56.24,7.52]:[58.66,10.32],end=start?[57.41,7.88]:court[73]
  const t=start?i/6:(i-6)/7,s=1-t
  landingArc18[60+i]=p.map((v,j)=>s*s*s*v+3*s*s*t*q[j]+3*s*t*t*r[j]+t*t*t*end[j])
 }
 const inside=(k,z0,z1)=>{
  let current=k===f
  for(let [x,y,a,l,gap] of projected(k===1?landingArc18:court,courtHoles(k))){
   const [u,v]=at(x,y,a,0,-.134)
   let z=gap?z0+(k===2?3.4:2.6):z0 // R19 #6. The 2F cinema deck is 1 m above the retail datum.
   if(z>z1)continue
   if(current)wall(u,v,a,l+.014,.253,limestone,z,true)
   else box(u,v,z,l+.019,.253,z1-z,limestone,a)
   if(current&&!gap&&l>1.5){
    box(u,v,.002,l,.277,.095,bronze,a)
    for(let t of [.75,1.50])box(u,v,t,l,.259,.011,'#C8BBA3',a).userData.wall18={x:u,y:v,a,outer:true}
   }
  }
 }
 if(!upper&&!first)inside(f,0,wallTop18)
 // Through the atrium there is no pavement at 4F. Expose only the floors beneath
 // this cut, respecting lower-level bridge and door voids.
 if(!first&&!upper){
  // Only the current plan is loaded. Other floor datums are shared.
  for(let k=1;k<f;k++)inside(k,P.levels[k-1]-h,P.levels[k]-h)
  if(f>3)box(40,-4,-h-.35,10,16,.34,'#D8C7A8')
 }
 if(f<=3){
  // Cinema apron, with the stair and escalator apertures left unobstructed.
  const apron=shape11(C,court,[[27.46,36.04,7.56,10.24]],-.045,.27,'#CFC8BC')
  lifts18.cut(T,apron.geometry,bores18)
 }
 // R18. The three family-care rooms use the same surveyed edge data
 // as the retail fronts, but every partition on their boundary is solid.
 const nursed=zones.find(([,name])=>name.includes('수유실'))?.[2]?.[0]
 function nursingBoundary(x,y,a){
  if(!nursed)return false
  return nursed.some(([u,v],i)=>{
   const [X,Y]=nursed[(i+1)%nursed.length],dx=X-u,dy=Y-v,L=hypot(dx,dy)
   if(!L||abs(dy*cos(a)-dx*sin(a))>.08*L)return false
   const t=((x-u)*dx+(y-v)*dy)/L
   return t>=-.01&&t<=L+.01&&abs((x-u)*dy-(y-v)*dx)<.11*L
  })
 }
 // Original door returns and glazed fronts. NEVER use C.wall here, since its
 // walk obstacles belong to the independent ground-floor cinema pedestrian grid.
 for(let [X,Z,a,L,w,code] of (high&&!data.a20?wingEdges14(edges):edges)){
  if(first&&code==='gallery1911'&&!L)continue
  let [x,y]=PLAN.local(X,h,Z)
  // 9층 서쪽 비상계단 앞벽(두께 160 mm, y 24) 속에 온전히 묻힌 10 cm 미만 톱니 조각은 그리지 않는다.
  if(f===9&&code==='shop'&&L<.1&&x>4&&x<8&&abs(y-23.974)<.007)continue
  if(data.a20){
   // B24 · 두 층 통 공간 둘레(보이드 가장자리) 벽은 세우지 않음 — 1.2 m 투명 유리 난간(아래 voids 반복)으로
   // 위·아래층이 서로 보이게(광수 12/19 19:35 "아래서도 위에서도 서로 볼 수 있게").
   // B24 · 벽 끝 마감(광수 지적 11): 칸막이 끝이 바깥벽(곡벽)·중정 벽 바로 앞(0.9 m 안)에서 끊겼으면 그 벽까지 늘려 틈 0
   // 부속실 문 옆 벽은 이미 외벽 속 50 mm까지 닿는다. 그리기에는 원 치수를 쓰고
   // 바닥의 접지 그림자와 보행 판정은 기존 연장 길이를 유지한다.
   const jamb14=f===14&&code==='partition14'&&abs(y-49)<.001&&abs(abs(x-40)-35.325)<.001&&abs(L-1.25)<.001?[x,y,a,L,w]:null
   if(w>=0&&L>.3){
    const loops=upper?data.plate:[outside,court],ux=cos(a),uy=sin(a)
    const hit=(px,py,dx,dy)=>{let best=Infinity
     for(const lp of loops)for(let i=0;i<lp.length;i++){const A=lp[i],B=lp[(i+1)%lp.length],ex=B[0]-A[0],ey=B[1]-A[1],den=dx*ey-dy*ex
      if(abs(den)<1e-9)continue
      const t=((A[0]-px)*ey-(A[1]-py)*ex)/den,u=((A[0]-px)*dy-(A[1]-py)*dx)/den
      if(t>-1e-4&&u>=-1e-6&&u<=1+1e-6&&t<best)best=t}
     return best}
    let e0=0,e1=0
    const t1=hit(x+ux*L/2,y+uy*L/2,ux,uy),t0=hit(x-ux*L/2,y-uy*L/2,-ux,-uy)
    // 양 끝 계단 옆 90 mm 칸막이는 외벽 132 mm 속에 전부 들어간다.
    // 도면과 보행 판정은 유지하고, 두 번째로 그려지던 몸체와 윗면만 생략한다.
    const stairReturn=f===14&&code==='partition14'&&abs(abs(x-40)-35.95)<.002&&abs(y-48.29)<.002
    if(stairReturn&&abs(L-1.42)<.002&&abs(w-.09)<.002&&abs(ux)<.001){
     stamp(x,y,L,w+.26,a,'rgba(55,36,22,.105)')
     continue
    }
    if(t1>.015&&t1<.9)e1=t1+.06
    if(t0>.015&&t0<.9)e0=t0+.06
    if(e0||e1){x+=ux*(e1-e0)/2;y+=uy*(e1-e0)/2;L+=e0+e1;info.wallEnds24=(info.wallEnds24||0)+1}
   }
   if(w>=0&&void24(x,y,a,L)){C.obstacle(x,y,abs(L*cos(a))+.12,abs(L*sin(a))+.12);info.voidWalls24=(info.voidWalls24||0)+1;continue}
   if(w<0&&upper){
    // L2 12/20(도안팀 사진15·25 '유리 기둥이 벽 뚫음'): 유리 칸막이 끝이 바닥판 앞끝(앞 낮은 벽) 0.2 m 안이면 거기서 끝냄 — 끝 기둥이 낮춘 벽을 뚫고 서 있지 않게. 남는 길이 0.15 m 미만(꼭짓점 조각)은 안 세움
    const front24=Math.min(...data.plate.flat().map(q=>q[1])),ux=cos(a),uy=sin(a),near=(px,py,dx,dy)=>{let best=Infinity
     if(py>front24+.35)return Infinity   // 앞 낮은 벽(바닥판 앞끝) 근처 끝만 — 바깥 곡벽·중정 벽에 닿는 유리는 그대로
     for(const lp of data.plate)for(let i=0;i<lp.length;i++){const A=lp[i],B=lp[(i+1)%lp.length],ex=B[0]-A[0],ey=B[1]-A[1],den=dx*ey-dy*ex
      if(abs(den)<1e-9)continue
      const t=((A[0]-px)*ey-(A[1]-py)*ex)/den,u=((A[0]-px)*dy-(A[1]-py)*dx)/den
      if(t>-.3&&u>=-1e-6&&u<=1+1e-6&&abs(t)<abs(best))best=t}
     return best}
    const t1=near(x+ux*L/2,y+uy*L/2,ux,uy),t0=near(x-ux*L/2,y-uy*L/2,-ux,-uy)
    const c1=t1<.2?.2-t1:0,c0=t0<.2?.2-t0:0
    if(c0||c1){x+=ux*(c0-c1)/2;y+=uy*(c0-c1)/2;L-=c0+c1;info.paneTrim24=(info.paneTrim24||0)+1}
    if(L<.15)continue
   }
   if(jamb14)wall(...jamb14,'#E2DACB')
   // 14층 동·서 끝 벽: 바깥면이 메운 벽·유리와 거의 같은 면(0~5 mm)이라 얼룩졌다. 방 쪽 면은 그대로 두고 바깥면만 1 cm 들인다.
   else if(f===14&&code==='partition14'&&abs(abs(x-40)-35.95)<.001)wall(x+Math.sign(40-x)*.005,y,a,L,w-.01,'#E2DACB')
   else if(w<0)pane(x,y,a,L)
   else wall(x,y,a,L,w,code==='wc'?'#E4DCCD':code==='shaft'?'#CBC7BC':'#E2DACB')
   if(L>.5)stamp(x,y,L,abs(w)+.26,a,'rgba(55,36,22,.105)')
   continue
  }
  if(!ring(x,y)&&!high&&!first)continue
  if(!first&&w<0&&nursingBoundary(x,y,a)){
   wall(x,y,a,L,.106,cream)
   continue
  }
  // The external stone reveals already occupy these two wall runs.
  if(f===11&&code==='wc'&&abs(abs(x-40)-35.95)<.001&&abs(y-32)<.001)continue
  if(f===11&&code==='wc'&&abs(y-30)<.001)continue
  if(f===11&&code==='wc'&&abs(y-34)<.001&&abs(abs(x-40)-35.85)<.001)continue
  if(f===11&&code==='wc'&&abs(abs(x-40)-29.50)<.001&&abs(y-34.4)<.001){
   wall(x,34.419,a,3.952,.082,"#E4DCCD");continue
  }
  if(first&&(code==='clear1910'||code==='gallery1911')){
   // The backing of the recessed fire station is structural. The rest
   // of a shared corridor edge is visible through clear laminated panes.
   ;(info.gallery1911??=[]).push([X,Z,L])
   const end=markWall18(x,y,a),metal='#AD9873'
   box(x,y,.036,L-.072,.021,2.327,glass,a)
   for(let d of [-1,1]){
    box(...at(x,y,a,d*(L-.043)*.5),0,.041,.067,2.40,metal,a)
    if(L>1.25)box(...at(x,y,a,d*L/6),.04,.014,.034,2.319,'#CAC6B7',a)
   }
   for(let Y of [0,2.36])box(x,y,Y,L,.069,.04,metal,a)
   // Keep the fire case off the glass. Only the metal recess and its
   // own anchor are opaque, no freestanding wall stubs.
   if(code==='gallery1911'){
    const stations=[[-44.6,269.72,330.28,0],[-31,268.98,331.02,1],[-6,269.55,330.45,1]]
    const row=stations.find(([z])=>abs(z-Z)<.001)
    if(row)box(row[X<300?1:2]-260,y,.03,row[3]?.68:.41,.177,1.32,'#8F8982',a)
    if(X===315.5)box(x,2,.03,.18,.68,1.32,'#8F8982',a)
   }
   end();continue
  }
  if(code==='voidrail18'){pane(x,y,a,L,true);continue}
  if(code==='hatch197'){
   // Below the counter is solid. A clear serving opening is cut above its bronze sill.
   const done=markWall18(x,y,a)
   box(x,y,0,L,.084,.811,'#DDCEB9',a)
   box(x,y,.811,L,.089,.043,bronze,a)
   box(x,y,.854,L,.115,.037,'#EADECD',a)
   for(const s of [-1,1])box(...at(x,y,a,s*(L-.027)/2),.89,.027,.089,1.311,bronze,a)
   done()
   wall(x,y,a,L,.084,'#E2DACB',2.2)
   continue
  }
  if(f===17&&code==='servery195')continue
  if(high&&!data.a20){wingWall14(x,y,a,L,abs(w),code==="wc");continue}
  // Do not run the exposed end of a jamb or the foot of a glazing
  // mullion through the stone skin. Only the visible return length is
  // scribed to the shell. All plan axes and openings stay unchanged.
  if(first&&code!=="wc"&&(x<19||x>61||y<6)){
   const side=(w<0?.124:w+.007)/2
   const limit=sign=>{
    const clear=s=>[-side,0,side].every(v=>pip(...at(x,y,a,sign*(L/2-s),v),outside))
    if(clear(-.045))return 0
    if(!clear(Math.min(L/2,.65)))return 0
    let lo=-.045,hi=Math.min(L/2,.65)
    for(let i=0;i<10;i++){let t=(lo+hi)*.5;if(clear(t))hi=t;else lo=t}
    return hi+.046
   }
   const left=limit(-1),right=limit(1)
   if(left+right>0){
    const len=L-left-right,[u,v]=at(x,y,a,(left-right)/2)
    if(len>.025){
     if(w<0)pane(u,v,a,len)
     else wall(u,v,a,len,w,'#E2DACB')
     if(len>.7)stamp(u,v,len,w+.34,a,'rgba(43,30,22,.12)')
    }
    continue
   }
  }
  if(code==="wc")wall(x,y,a,L,.082,"#E4DCCD")
  else if(w<0)pane(x,y,a,L)
  else wall(x,y,a,L,w,'#E2DACB')
  if(L>.7)stamp(x,y,L,w+.34,a,'rgba(43,30,22,.12)')
 }
 // A through-opening has a threshold, not a pair of freestanding posts.
 // The CAD door axes and every cut remain untouched. Attach decorative
 // trim only at jambs backed by a real wall or glazing return.
 const support14=(x,y)=>edges.some(([X,Z,a,L,w])=>{
  let u=x-(X-260),v=y-(18-Z)
  return abs(u*cos(a)+v*sin(a))<L/2+.035&&abs(v*cos(a)-u*sin(a))<abs(w)/2+.04
 })
 function markDoor195(x,y,a){
  const group=C.groups.slice,start=group.children.length
  return ()=>{for(let i=start;i<group.children.length;i++)if(!group.children[i].userData.header195)group.children[i].userData.door195=true}
 }
 for(const [X,Z,a,w,k,issuer197] of doors){
  if(f===16&&data.deck25&&String(issuer197).startsWith('a25/'))continue
  if(issuer197==="wc197"||issuer197==="front197")continue
  if(first&&issuer197==='hall199')continue
  const H=2.23
  const [x,y]=PLAN.local(X,h,Z)
  if(data.a20){
   if(k==='ev')continue
   const close20=markDoor195(x,y,a),isOpen=k==='open'||k==='wc'
   for(const s of [-1,1])box(...at(x,y,a,s*(w/2+.021)),0,.042,.177,isOpen?2.43:H,'#6E5A45',a)
   if(!isOpen&&k!=='slide'){
    const double=w>1.29
    box(x,y,0,w-.012,.075,H-.02,k==='card'?'#767F7C':'#8A806E',a)
    if(double)box(x,y,.01,.022,.08,H-.026,dark,a)
    for(const j of double?[-1,1]:[1])box(...at(x,y,a,j*(double?.14:w/2-.132)),.83,.042,.147,.32,gold,a)
   }
   if(k==='fire'&&!first)for(const side of [-1,1]){
    C.text('방화문',...at(x,y,a,.24*w,-side*.041),h+1.58,.313,.102,side>0?a:a+PI)
   }
   if(isOpen)stamp(x,y,w,.094,a,gold)
   box(x,y,isOpen?2.43:H,w+.084,.174,.054,bronze,a)
   close20()
   if(k==='open'&&data.retail20?.some(t=>t.id===issuer197||hypot(t.door[0]-x,t.door[1]-y)<.03)){
    const done=markWall18(x,y,a);box(x,y,2.484,w,.026,wallTop18-2.485,glass,a);done()
   }else wall(x,y,a,w,.135,'#E2DACB',isOpen?2.484:H+.054)
   continue
  }
  if(first?issuer197==='nursing199':k==='open'&&nursingBoundary(x,y,a)){
   const close18=markDoor195(x,y,a)
   // Opaque paired leaves, two faces with flush returns and pulls.
   const post=.038,leaf=w/2-post
   for(let side of [-1,1]){
    box(...at(x,y,a,side*(w-post)/2),0,post,.132,2.266,bronze,a)
    box(...at(x,y,a,side*leaf/2),.009,leaf,.054,2.226,walnut,a)
    box(...at(x,y,a,side*leaf/2),.036,leaf-.02,.061,.095,bronze,a)
    box(...at(x,y,a,side*.082),.858,.026,.155,.324,gold,a)
    C.text('수유실',...at(x,y,a,leaf/2,side*.031),h+1.456,.396,.124,a+(side>0?PI:0),cream,walnut)
   }
   box(x,y,2.235,w,.13,.058,bronze,a)
   wall(x,y,a,w,.106,cream,2.293)
   close18()
   continue
  }
  if(f===17&&((k==='card'&&abs(X-272.36)<.001&&abs(Z+49.15)<.001)||(k==='fire'&&abs(X-275.2)<.001&&abs(Z+48.8)<.001)))continue
  if(f===17&&k==='slide'&&(abs(x-73.2)<.01||abs(x-72.1)<.01&&abs(y-65.6)<.01)){
   // Clear through 2.35 m. All moving leaves and handles live in wc13.
   const close=markWall18(x,y,a),head=2.368
   box(x,y,head,w,.10,wallTop18-head-.012,'#E4DCCD',a)
   box(x,y,wallTop18-.012,w,.11,.012,'#574E43',a)
   close();for(const o of C.groups.slice.children.slice(-2))o.userData.header195=true;continue
  }
  if(k!=='ev'&&k!=='open'&&k!=='wc'&&![-1,1].some(j=>support14(...at(x,y,a,j*w/2)))){
   // A floating leaf has no structural return. Keep the passage open.
   ;(info.unframed18??=[]).push([X,Z,k]);continue
  }
  if(k==='ev')continue // one coordinated set of landing and car leaves, including upper floors
  if(high){const close18=markDoor195(x,y,a);door13(x,y,a,w,k);close18();continue}
  if(!first&&!ring(x,y)||k==="wc")continue
  // The exterior fire door in the inherited schedule is completely buried
  // in the facade. Keep the schedule, omit only its false outside hardware.
  if(k==='fire'&&abs(abs(x-40)-35.95)<.001&&abs(Z+16.31)<.01)continue
  const close18=markDoor195(x,y,a)
  // Two card doors at each staff turn. Slim frames stay within the new partitions.
  const cornerDoors1910=f>=2&&f<=6&&k==='card'&&w===.95&&(
   abs(abs(X-300)-32.59)<.001&&abs(Z+50.215)<.001||abs(abs(X-300)-31.525)<.001&&abs(Z+51.98)<.001)
  if(cornerDoors1910){
   for(const j of [-1,1])box(...at(x,y,a,j*(w/2-.0125)),0,.025,.086,H,bronze,a)
   box(x,y,0,w-.056,.048,H-.024,'#6B6E72',a)
   box(x,y,H-.024,w-.056,.05,.024,cap,a)
   box(...at(x,y,a,w/2-.135),.79,.031,.086,.33,gold,a)
   close18();continue
  }
  for(let j of [-1,1]){
   const [u,v]=at(x,y,a,j*w/2)
   if(k==='open'){
    if(!support14(u,v))continue
    if(abs(x-30.54)<.01&&abs(Z-17.67)<.01)continue // flush EV return
    if(abs(abs(x-40)-25.5)<.015&&abs(Z+29.5)<.01&&v<47)continue
    if(abs(X-312.02)<.01&&abs(Z-16.47)<.01)continue
   }
   if(k==='card'&&abs(Z+42.5)<.01&&abs(abs(x-40)-25.24)<.01&&!support14(u,v))continue
   box(...at(x,y,a,j*(w/2-.025)),0,.05,.204,H,k==='ev'?chrome:bronze,a)
  }
  if(k==='open'){stamp(x,y,w,.11,a,gold);close18();continue}
  if(first&&(k==='fire'||k==='card'))wall(x,y,a,w,.2,'#E2DACB',H)
  const split=k==='ev'||w>1.5
  box(x,y,0,w-.055,.066,H-.024,k==='ev'?bronze:'#6B6E72',a)
  box(x,y,H-.024,w-.055,.07,.024,cap,a)
  if(split)box(x,y,0,.019,.083,H,dark,a)
  if(k!=='ev')for(let j of (split?[-1,1]:[1]))box(...at(x,y,a,j*(split?.103:w/2-.135)),.79,.031,.16,.33,gold,a)
  close18()
 }
 // Retail stair 1910. All walks use world X/Z and height relative to this storey.
 info.stair1910=[]
 for(const P of stairTowers1910){
  // B24: 손잡이는 rails24(양쪽·끊김 없음·끝 수평)로 새로 그림 — 옛 rod(한쪽·층계참 끊김·갈고리 끝)는 그리지 않음.
  const own24=!P.transfer
  const stats=window.Stair1910.draw(P,{
   box:(X,Z,T,W,D,H,col)=>box(X-260,18-Z,T,W,D,H,col),
   rod:(X,Z,T,U,V,H,r,col)=>{if(!own24)C.bar(X-260,18-Z,h+T,U-260,18-V,h+H,r,col,6)},
   label:(X,Z,T,message,angle)=>{
    const sign=C.text(message,X-260,18-Z,h+T,1.06,.35,'U',cream,navy)
    sign.rotation.z=angle
   },
   overhead:fn=>lid(fn)
  })
  if(own24)stats.rails24=rails24(P,(X,Z,T,U,V,H,r,col)=>C.bar(X-260,18-Z,h+T,U-260,18-V,h+H,r,col,8),fn=>lid(fn),f<=1?3.60:Infinity)
  info.stair1910.push({id:P.id,up:P.up,down:P.down,opening:P.holes,stats,clear:P.clear,pass:P.pass})
  if(f===17&&P.up){
   const U=P.up,H=window.ANS17.roof
   ;(info.stairs196??=[]).push({id:P.id,from:h,to:H,flights:U.flights,count:U.steps*U.flights,tread:U.going,rise:U.dy,landing:[P.id==='A'?285.2:314.8,H,-48.8]})
  }
 }
 // A single world grid in metres. The offline survey excludes glazing, doors,
 // circulation, reserved fixtures and open wells before the floor is packaged.
 const posts={"1F":[[273.9,-10.3]],"2F":[[273.9,-28.3],[273.9,-10.3],[291.9,-46.3],[300.9,16.7],[309.9,-46.3],[327.9,-28.3]],"3F":[[273.9,-28.3],[273.9,-10.3],[291.9,-46.3],[300.9,16.7],[309.9,-46.3],[327.9,-28.3]],"4F":[[273.9,-28.3],[273.9,-10.3],[291.9,-46.3],[300.9,16.7],[309.9,-46.3],[327.9,-28.3]],"5F":[[273.9,-28.3],[273.9,-10.3],[291.9,-46.3],[300.9,16.7],[309.9,-46.3],[327.9,-28.3]],"6F":[[273.9,-28.3],[273.9,-10.3],[291.9,-46.3],[300.9,16.7],[309.9,-46.3],[327.9,-28.3]],"7F":[[273.9,-28.3],[273.9,-10.3],[291.9,-46.3],[300.9,16.7],[309.9,-55.3],[309.9,-46.3],[327.9,-28.3]],"8F":[[273.9,-28.3],[273.9,-10.3],[327.9,-28.3]],"9F":[[273.9,-28.3],[273.9,-10.3],[327.9,-28.3]],"10F":[[273.9,-28.3],[273.9,-10.3],[327.9,-28.3]],"11F":[[273.9,-28.3],[327.9,-28.3]],"12F":[[273.9,-37.3],[273.9,-28.3],[327.9,-37.3],[327.9,-28.3]],"13F":[[273.9,-28.3],[291.9,-46.3],[309.9,-46.3],[327.9,-28.3]],"14F":[[291.9,-46.3],[309.9,-46.3]],"15F":[[291.9,-46.3],[309.9,-46.3]],"16F":[[291.9,-46.3],[309.9,-46.3]],"17F":[[291.9,-46.3]]}
 const gridLog20=(window.gridQA20??={})[level]=[]
 const occupied=[]
 const blocked=(x,y,r)=>occupied.some(([u,v,R])=>hypot(x-u,y-v)<r+R)
 const clearDoor=(x,y,c)=>!doors.some(([X,Z,a,w])=>{
  let [u,v]=PLAN.local(X,h,Z),dx=x-u,dy=y-v
  return abs(dx*cos(a)+dy*sin(a))<w*.5+c&&abs(dx*sin(a)-dy*cos(a))<c+1.25
 })
 for(const [X,Z]of posts[level]||[]){
  const x=X-260,y=18-Z
  if(!ring(x,y)||!clearDoor(x,y,.7)||zones.some(([,,p])=>fits(x,y,p)))continue
  function soffit20(x,y){
   if(!data.roof20)return wallTop18
   const {positions:P,index:I}=data.roof20
   for(let i=0;i<I.length;i+=3){
    const j=3*I[i],k=3*I[i+1],l=3*I[i+2],X=x-P[j],Y=y-P[j+1],a=P[k]-P[j],b=P[k+1]-P[j+1],u=P[l]-P[j],v=P[l+1]-P[j+1],det=a*v-b*u
    if(abs(det)<1e-7)continue
    const s=(X*v-Y*u)/det,t=(a*Y-b*X)/det
    if(s>=-1e-6&&t>=-1e-6&&s+t<=1.000001)return P[j+2]*(1-s-t)+s*P[k+2]+t*P[l+2]
   }
   return 0
  }
  const H=soffit20(x,y)
  if(H<2.6||[0,1,2,3].some(i=>abs(soffit20(x+.4*cos(i*a90),y+.4*sin(i*a90))-H)>.018))continue
  occupied.push([x,y,.65]);field(x,y,2.1,2.1,0,.65,true)
  cyl(x,y,0,.54,.115,bronze,16);cyl(x,y,.115,.482,.26,walnut,16)
  cyl(x,y,.375,.635,.069,oak,18);cyl(x,y,.444,.609,.024,'#CBAD84',18)
  cyl(x,y,.468,.318,H-.533,cream,14).userData.column18=true
  cyl(x,y,.468,.329,.036,gold,14)
  cyl(x,y,H-.065,.345,.065,bronze,14).userData.column18=true
  info.columns++;gridLog20.push([X,Z,H])
 }
 if(data.a20){
  // Zones of type "wall" are filled solids, including curved residual spaces.
  function shape20([outline,...holes]){
   const path=new T.Shape(pts(outline))
   for(const hole of holes)path.holes.push(new T.Path(pts(hole)))
   return path
  }
  const piles26=(f>=10&&f<=14||f===16||f===17)?new Map():null
  const mid26=piles26?(Math.min(...data.plate.flat().map(q=>q[1]))+78)/2:0
  function collect26(v,p,cap){
   const side=p[0][0][1]>mid26?1:0,k=side+2*cap
   if(!piles26.has(k))piles26.set(k,{parts:[],tag:{outer:true,x:p[0][0][0],y:p[0][0][1],a:0}})
   const g=v.index?v.toNonIndexed():v
   const bin=piles26.get(k)
   bin.parts.push(g.attributes)
   if(f!==14){v.computeBoundingSphere();(bin.ranges??=[]).push([v.boundingSphere,g.attributes.position.count])}
   if(g!==v)g.dispose()
   v.dispose()
  }
  for(let p of data.solids){
   // 14층 계단 옆 50 mm 메움은 돌벽이 끝나는 유리 경계부터만 남긴다.
   // 원 도면은 수정하지 않는다. 잘린 교점은 양쪽 모두 외곽선의 원래 선분 위에 둔다.
   if(f===14&&p.length===1){
    const ring=p[0],[l,b,r]=bounds(ring)
    if(abs(b-47.55)<.001&&r-l<.051&&(l<4.001||r>75.999)){
     const stop=l<5?49.049:49.538,keep=[]
     for(let i=0;i<ring.length;i++){
      const [x,y]=ring[i],[u,v]=ring[(i+1)%ring.length]
      if(y>=stop)keep.push(ring[i])
      if((y<stop&&v>stop)||(v<stop&&y>stop))keep.push([x+(u-x)*(stop-y)/(v-y),stop])
     }
     if(keep.length<3)continue
     p=[keep]
    }
   }
   // 2~9층: 비상계단 앞벽(도면 y 23.92~24.08) 속에 남은 톱니 조각은 그리지 않는다.
   // 그 벽이 낮춰질 때 이 조각만 제 높이로 남아 세로 줄무늬로 보였다. 메움은 벽 속(y 24.02)에서 끝낸다.
   if(f>=2&&f<=9&&p.length===1){
    const ring=p[0],b=bounds(ring)[1],stop=24.02,keep=[]
    if(b>23.9&&b<23.9999){
     for(let i=0;i<ring.length;i++){
      const [x,y]=ring[i],[u,v]=ring[(i+1)%ring.length]
      if(y>=stop)keep.push(ring[i])
      if((y<stop&&v>stop)||(v<stop&&y>stop))keep.push([x+(u-x)*(stop-y)/(v-y),stop])
     }
     if(keep.length<3)continue
     p=[keep]
    }
   }
   // 10층 이상 서쪽 승강기 홀 북쪽 창 앞: 바깥벽 안쪽에 한 겹 더 선 메움(동쪽에는 없음)이라 그리지 않는다. 벽이 낮춰져도 혼자 높게 남아 창과 바닥을 가렸다.
   if(piles26&&p.length===1){const q=bounds(p[0]);if(q[0]>26.29&&q[2]<28.01&&q[1]>77&&q[3]<77.4)continue}
   const volume=new T.ExtrudeGeometry(shape20(p),{depth:wallTop18-.015,bevelEnabled:false,steps:1})
   volume.rotateX(-a90);volume.translate(0,h+.015,0)
   if(piles26){
    const lid26=new T.ShapeGeometry(shape20(p))
    lid26.rotateX(-a90);lid26.translate(0,h+wallTop18+.001,0)
    collect26(volume,p,0);collect26(lid26,p,1)
    info.wallCaps++;continue
   }
   const m=C.add(new T.Mesh(volume,C.mtl(limestone)),true)
   m.name='R20 · 바깥벽 채움'
   m.userData.wall18={outer:true,x:p[0][0][0],y:p[0][0][1],a:0}
   const upper=new T.ShapeGeometry(shape20(p));upper.rotateX(-a90);upper.translate(0,h+wallTop18+.001,0)
   C.add(new T.Mesh(upper,C.mtl(cap)),true).userData.wall18=m.userData.wall18
   info.wallCaps++
  }
  if(piles26)for(const [k,{parts,tag,ranges}] of piles26){
   const g=new T.BufferGeometry()
   for(const field of ['position','normal','uv']){
    const a=parts.map(p=>p[field]),data26=new Float32Array(a.reduce((r,q)=>r+q.array.length,0))
    let i=0;for(const q of a){data26.set(q.array,i);i+=q.array.length}
    g.setAttribute(field,new T.BufferAttribute(data26,a[0].itemSize))
   }
   const mesh=C.add(new T.Mesh(g,C.mtl(k<2?limestone:cap)),true)
   if(k<2)mesh.name='R20 · 바깥벽 채움'
   mesh.userData.wall18=tag
   if(ranges)(C.wallParts26??=[]).push({mesh,ranges})
  }
  for(const [p] of data.voids){
   for(let i=0;i<p.length;i++){
    const [x,y]=p[i],[u,v]=p[(i+1)%p.length]
    let a=x,b=u
    if(f===12&&abs(y-v)<.001){
     if(abs(y-60.5)<.01&&min(x,u)<9){a=max(x,9.6);b=max(u,9.6)}
     if(abs(y-51.4)<.01&&max(x,u)>67){a=min(x,67.5);b=min(u,67.5)}
    }
    if(hypot(b-a,v-y)<.015)continue
    lifts18.guard(C,[[a,y],[b,v]],h+.01,1.19)
    box((a+b)/2,(y+v)/2,1.202,hypot(b-a,v-y)+.02,.07,.042,bronze,atan2(v-y,b-a))
   }
  }
  wc13(C,level,h)
  C.layer('slice')
  const counters={extinguisher:0,hydrant:0,alarm:0,sprinkler:0,detector:0,exit:0,emergency:0,smoke:0,fireDoor:0,shutter:0}
  const safety=[],fireGlow=C.glow('#E8FFF4',.93),ceiling=wallTop18-.08
  for(const [X,Z,a,w,k,id]of doors){
   const x=X-260,y=18-Z
   if(k==='fire'||k==='card'){
    if(k==='fire')counters.fireDoor++
    // Accept a door only if one side opens into a stair or its own
    // vestibule. The separate fire-service lift lobby has no stair.
    const stair22=k==='fire'&&cores.some(([type,,name,p])=>
      (type==='stair'||type==='vest'&&name==='부속실')&&
      [-.14,.14].some(t=>pip(x+sin(a)*t,y-cos(a)*t,p)))
    if(stair22){
     const close=markDoor195(x,y,a)
     // B24 · 피난구 유도등은 전 층 한 모양(사람 그림 초록 판, 광수 지적 4 — 글자 EXIT 판과 섞이지 않게)
     window.Sign26?.here(C,h+2.4,x,y)||box(x,y,2.32,.406,.17,.17,'#F4F1EA',a)
     for(const j of [-1,1])C.exit(...at(x,y,a,0,j*.087),h+2.405,a+(j>0?PI:0))
     close()
     counters.exit++
    }else if(k==='card'&&!(f===16&&data.deck25)&&!(f===14&&/^14F-(15|13|02|09|05|SW|SE)$/.test(id))){
     const q22=data.zones[data.zoneIDs.indexOf(id)],store22=q22?.[0]==='store'||/창고/.test(q22?.[1]||'')
     const text22=store22?'창고':'STAFF ONLY',w22=store22?.274:.342
     const close=markDoor195(x,y,a)
     box(x,y,2.392-w22/6-.01,w22+.028,.188,w22/3+.02,'#705e49',a)
     for(const j of [-1,1])C.text(text22,...at(x,y,a,0,j*.098),h+2.392,w22,w22/3,a+(j>0?PI:0),cream,'#453d34')
     close()
    }
   }
   if(k==='open'&&w>1.44||[14,15].includes(f)&&k==='card'&&w>=1.15){
    const close=markDoor195(x,y,a)
    box(x,y,3.317,w+.09,.175,.21,'#A49884',a)
    box(x,y,3.305,w,.14,.012,'#4C4843',a);close()
    counters.shutter++
   }
  }
  if(f===14){
   for(const s of [1,-1]){
    const x=40-s*13.7,a=s*PI/2
    box(x+s*.084,69.15,1.393,.814,.015,.414,'#64757c',a)
    C.text('직원 엘리베이터 / 복도 양쪽 끝',x+s*.094,69.15,h+1.60,.80,.40,a)
   }
  }
  // Host cabinets inside structural segments, flush with the finished wall.
  for(const [X,Z,a,L,d,k,id]of edges.slice().sort((p,q)=>q[3]-p[3])){
   if(d<.13||L<1.08||!['vest','stair','staff','store','shaft','service','kitchen','gal','office','culture'].includes(k))continue
   const x=X-260,y=18-Z
   if(!clearDoor(x,y,.85)||safety.some(t=>hypot(t[0]-x,t[1]-y)<8))continue
   const clear=s=>{
    for(const u of [-.39,0,.39])for(const v of [.21,.63,1.14]){
     const [i,j]=at(x,y,a,u,v*s)
     if(!ring(i,j)||cores.some(([k,,,p])=>k!=='hall'&&pip(i,j,p))||zones.some(([k,,p])=>k!=='passage'&&fits(i,j,p))||data.solids.some(p=>fits(i,j,p))||(data.lounge24||[]).some(q=>i>q[1]-.15&&i<q[3]+.15&&j>q[2]-.15&&j<q[4]+.15))return false/* a24 L: 콘크리트로 막은 칸(solids) 안엔 함을 안 붙임 — 통로 쪽 벽만(광수 12/19 18:24) */
    }return true
   }
   const dir=clear(1)?1:clear(-1)?-1:0
   if(!dir)continue
   const hydr=f===13||L>1.55,done=markWall18(x,y,a),W=hydr?.74:.4
   const face=(z,width,depth,H,c,u=0,v=.004)=>box(...at(x,y,a,u,dir*(d*.5+v)),z,width,depth,H,c,a)
   if(window.Sign26)window.Sign26.fire(f+'F',x,y,a+dir*PI/2,hydr?'box':'ext',W,d*.5);else{
   face(.125,W,.015,1.28,'#6F6659')
   face(.145,W-.038,.014,1.24,'#D7CCB9',0,.019)
   face(.26,.24,.015,.68,'#753A36',.13-W/2,.03)
   face(.28,.184,.01,.57,'#B84738',.13-W/2,.042)
   face(1.048,.13,.02,.13,'#B22716',.13-W/2,.039)
   if(hydr){face(.23,.36,.011,.85,'#B6A48C',.145,.034);face(.58,.04,.03,.15,chrome,.275,.041)}}
   if(hydr)counters.hydrant++
   done();safety.push([x,y,a,dir,id]);counters.alarm++;counters.extinguisher++
  }
  // Roof underside is a clipped copy of the exterior triangles, in local metres.
  // 지붕 밑 52 mm 턱과 62 mm 금속 덮개. 외벽과 장애물 좌표는 유지한다.
  // 한 모서리에 물린 조각들은 같은 양만큼 안으로 넣어 이음과 기울기를 지킨다.
  function sill26(f,x,y,a,L){
   if(f===14&&abs(abs(x-40)-36)<.1&&y>=47.55&&y<48.05&&L<.35)return null
   const west=x<40
   if(f===7&&y> -7.06&&y< -6.60&&abs(abs(x-40)-18.55)<.46)
    return [x+(west?.008:-.008),y+.015]
   if(((f>=8&&f<=13)||f===15)&&abs(x-40)>31&&L<.71)
    return [x+(west?.017:-.017),y+.012]
   return [x,y]
  }
  const roof=data.roof20
  for(const [x,y,a,L] of roof?.runs||[]){
   const p=sill26(f,x,y,a,L)
   if(p){
    box(...p,.015,L,.052,.79,'#ADA08B',a);box(...p,.805,L,.062,.029,bronze,a)
   }
   C.obstacle(x,y,abs(L*cos(a))+.052,abs(L*sin(a))+.052)
  }
  function headroom(x,y){
   if(!roof)return ceiling
   const P=roof.positions,I=roof.index
   for(let i=0;i<I.length;i+=3){
    let j=3*I[i],k=3*I[i+1],l=3*I[i+2],X=x-P[j],Y=y-P[j+1],a=P[k]-P[j],b=P[k+1]-P[j+1],u=P[l]-P[j],v=P[l+1]-P[j+1],det=a*v-b*u
    if(abs(det)<1e-7)continue
    let s=(X*v-Y*u)/det,t=(a*Y-b*X)/det
    if(s>=-1e-6&&t>=-1e-6&&s+t<=1.000001)return P[j+2]*(1-s-t)+s*P[k+2]+t*P[l+2]
   }
   return 0
  }
  lid(()=>{
   let lidG
   if(roof){
    lidG=new T.BufferGeometry()
    const p=roof.positions,xyz=[]
    for(let i=0;i<p.length;i+=3)xyz.push(p[i],h+p[i+2],-p[i+1])
    lidG.setAttribute('position',new T.Float32BufferAttribute(xyz,3));lidG.setIndex(roof.index);lidG.computeVertexNormals()
   }else{lidG=geometry.clone();lidG.translate(0,ceiling,0)}
   C.add(new T.Mesh(lidG,new T.MeshLambertMaterial({color:0xefe9de,side:T.DoubleSide})),true)
   for(let i=0,x=5.65;x<76;x+=3.3,i++)for(let j=0,y=-9.33;y<78;y+=3.3,j++){
    if(!ring(x,y)||cores.some(([k,,,p])=>k!=='hall'&&pip(x,y,p))||data.voids.some(p=>fits(x,y,p))||data.solids.some(p=>fits(x,y,p)))continue
    const ceiling=min(headroom(x,y),headroom(x-.59,y),headroom(x+.59,y),headroom(x,y-.29),headroom(x,y+.42))
    if(ceiling<2.23)continue
    box(x,y,ceiling-.075,.065,.065,.077,'#B69571');counters.sprinkler++
    if(i%2===0&&j%2===0){cyl(x+.23,y,ceiling-.085,.099,.078,cream,8);counters.detector++}
    if(i%4===1&&j%3===0){box(x,y+.25,ceiling-.05,.52,.32,.05,'#8F877D');counters.smoke++}
    if(i%3===1&&j%3===2){box(x-.44,y,ceiling-.08,.25,.135,.082,fireGlow);counters.emergency++}
    if((i+j)%2===0){cyl(x-.16,y,ceiling-.07,.115,.066,lit,8);field(x,y,4,4,0,.16);info.downlights++}
    else{box(x,y-.19,ceiling-.08,1.18,.072,.075,grid13);info.linear++}
   }
   for(const [kind,id,,p] of cores)if(kind==='esc'&&f<=11){
    const [x,y,u,v]=bounds(p)
    for(const side of [-1,1])C.text(level+'   ·   '+data.name,(x+u)/2,(side<0?y-1:v+1),h+2.7,3.4,.39,side<0?0:PI,cream,navy)
   }
  })
  // Data-driven placement from the latest schedule, with the A19 stock kit.
  if(data.retail20){
   const kit20=C.fashion19=window.createFashion19(C,{f,h,zones,cores,edges,doors,field,stamp,ring,pip,at,bounds,fits,info,retail20:true})
   kit20.install20(data.retail20)
  }
  for(const [key,x,y,a,w,d] of data.support20||[]){
   const b=(u,v,z,W,D,H,col)=>box(x+u*cos(a)+v*sin(a),y+u*sin(a)-v*cos(a),z,W,D,H,col,a)
   const steel='#9EA7A9',birch='#C5AE89',ink='#344143',sand='#E8DFCC'
   if(key==='stock'){
    for(const i of [-1,1])b(i*(w/2-.021),0,.04,.04,d,1.88,steel)
    for(let j=0;j<4;j++){
     b(0,0,.135+j*.45,w,d,.043,'#748081')
     for(const s of [-1,1]){b(.328*s,0,.178+j*.45,.6,.46,.284,s>0?birch:sand);b(.328*s,.231,.25+j*.45,.225,.006,.09,'#FEFBF0')}
    }
   }else if(key==='rest'){
    b(0,0,.06,w-.11,d-.09,.33,'#7D624D');b(0,0,.39,w,d,.08,'#B8ADA0');b(0,-.19,.47,w,.1,.35,'#96A19A')
   }else if(key==='chair'||key==='stool'){
    // S24 직원 의자(휴게실·매장 창고 공용, 광수 12/20 18:38) — 등받이는 -v 쪽(벽·탁자 반대)
    const leg='#5E6466',seat=key==='stool'?'#6F7A7C':'#8E7B67'
    for(const u of [-1,1])for(const v of [-1,1])b(u*(w/2-.04),v*(d/2-.04),0,.03,.03,.43,leg)
    b(0,0,.43,w,d,.05,seat)
    if(key==='chair'){b(0,-d/2+.03,.48,w-.02,.035,.38,seat);for(const u of [-1,1])b(u*(w/2-.05),-d/2+.03,.48,.03,.03,.38,leg)}
   }else if(key==='table'){
    for(const u of [-1,1])for(const v of [-1,1])b(u*(w/2-.07),v*(d/2-.07),0,.045,.045,.69,'#5E6466')
    b(0,0,.69,w,d,.035,'#C9B99F');b(0,0,.725,w*.3,d*.3,.004,'#EDE6D8')
   }else if(key==='water'){
    b(0,0,.05,w,d,1.13,'#C9CED0');b(0,d/2-.012,.72,w*.7,.02,.3,'#3C4447');cyl(x,y,1.18,.12,.3,'#9CC5CD',10)
   }else if(key==='bin'){
    for(const u of [-1,1]){b(u*w/4,0,0,w/2-.04,d,.72,u<0?'#4F6B52':'#5C6E80');b(u*w/4,0,.72,w/2-.02,d+.02,.035,'#3A3F41')}
   }else if(key==='cold'){
    b(0,0,.06,w,d,1.96,steel);b(0,d/2,1.62,w,.012,.046,ink);b(-w*.33,d/2,.87,.034,.055,.5,sand)
   }else{
    b(0,0,.09,w-.02,d-.04,.74,steel);b(0,0,.83,w,d,.07,'#D0D7D5');b(0,-d/2+.018,.9,w,.035,.12,steel)
    for(let i=-1;i<=1;i++){b(w*.315*i,d*.5-.013,.14,w*.304,.022,.625,'#ADB6B3');b(w*.315*i,d*.5,.68,.18,.034,.025,ink)}
    if(key==='sink'){
     b(-.23,.03,.9,.75,.4,.011,ink);b(-.23,.03,.912,.675,.34,.009,'#7C969D');b(-.18,-.21,.9,.037,.037,.37,steel);b(-.18,-.10,1.24,.037,.24,.038,steel)
     for(let j=0;j<6;j++)b(.27+j*.072,0,.9,.014,.44,.008,steel)
    }else if(key==='oven'){
     b(0,0,.9,w-.12,.57,.055,ink)
     for(const s of [-1,1]){cyl(x+.35*s*cos(a),y+.35*s*sin(a),.955,.196,.152,steel,12);cyl(x+.35*s*cos(a),y+.35*s*sin(a),1.107,.177,.018,'#6D7679',12)}
     b(0,0,1.98,w,d,.24,steel);b(0,0,2.22,w*.42,d*.62,.84,'#829192')
    }else{b(.33,0,.9,.53,.37,.024,birch);b(-.32,0,.9,.29,.32,.11,sand)}
   }
  }
  for(const [kind,x,y,a,w,d]of data.niches20||[]){
   if(kind===4){
    cyl(x,y,.021,.154,.412,'#B28867',9,.17);cyl(x,y,.433,.035,.4,'#624532',6)
    for(const s of [-1,0,1])C.sphere(x+.032*s,y,h+.874+.153*s,.154,.142,.191,['#456344','#557854','#738C58'][s+1],6)
   }else if(kind===5){box(x,y,.051,w-.11,d-.08,.33,'#6D5441',a);box(x,y,.381,w,d,.099,'#B28F67',a)}
  }
  if(f===16&&data.deck25)window.Deck25(C,{data,h,T,headroom,info,surf})
  else if(data.units20)window.Upper20(C,{data,f,h,T,field,box,cyl,headroom})
  if(data.lounge24&&window.Lounge24)window.Lounge24(C,{data,f,h,box,cyl,occupied})/* a24 창가 라운지 — retail/lounge24.js */
  // B24 · 9~17층 지붕 경사 밑(광수 12/19 19:26~19:30, 20:06): 지붕이 낮은 앞 띠는 손님 공간이 아님.
  // ① 층 보기에서도 앞 지붕 경사를 그대로 보여 줌(경사 지붕판, 바깥 지붕과 같은 돌색) — 평평한 테라스처럼 안 보이게.
  // ② 경사 지붕이 3.4 m보다 낮은 띠는 무릎벽+붙박이 수납장(창고·설비 공간)으로 막음 — 매장 쪽에서는 낮은 수납장 문·점검문.
  // E24(광수 20:48 "경사 쪽 벽이 안에서 비스듬히 올라가 보여야"): 수납장 벽은 천장 2.1 m 선(손님 출입 최소 높이, 광수 19:29)에 두고,
  // 2.1 m~벽 높이(3.6) 사이는 매장 위 경사 천장(밑에서만 보이는 한쪽 면 — 위에서 내려다보는 층 보기는 안 가림).
  if(f>=9&&roof){
   const LIM=2.1,CEIL=Math.min(3.6,wallTop18),P=roof.positions,I=roof.index,top=[],wallSegs=[],ceil24=[]
   const v=i=>[P[3*i],P[3*i+1],P[3*i+2]]
   for(let i=0;i<I.length;i+=3){
    const tri=[v(I[i]),v(I[i+1]),v(I[i+2])]
    if(tri.every(q=>q[2]>=LIM-.002))continue
    // z<=LIM 쪽만 남김(삼각형 자르기), 자른 선 = 수납장 벽 자리
    const out=[],cut=[]
    for(let j=0;j<3;j++){
     const A=tri[j],B=tri[(j+1)%3],ia=A[2]<=LIM,ib=B[2]<=LIM
     if(ia)out.push(A)
     if(ia!==ib){const t=(LIM-A[2])/(B[2]-A[2]),X=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,LIM];out.push(X);cut.push(X)}
    }
    for(let k=1;k+1<out.length;k++){
     const A=out[0],B=out[k],Cc=out[k+1],ar=Math.abs((B[0]-A[0])*(Cc[1]-A[1])-(Cc[0]-A[0])*(B[1]-A[1]))
     if(ar>1e-5)top.push(A,B,Cc)
    }
    if(cut.length===2)wallSegs.push(cut)
    // LIM~CEIL 띠(경사 천장): 삼각형을 두 높이로 잘라 가운데만
    let poly=tri
    for(const [lo,keep] of [[LIM,1],[CEIL,-1]]){
     const o=[]
     for(let j=0;j<poly.length;j++){
      const A=poly[j],B=poly[(j+1)%poly.length],ia=(A[2]-lo)*keep>=0,ib=(B[2]-lo)*keep>=0
      if(ia)o.push(A)
      if(ia!==ib){const s=(lo-A[2])/(B[2]-A[2]);o.push([A[0]+(B[0]-A[0])*s,A[1]+(B[1]-A[1])*s,lo])}
     }
     poly=o;if(poly.length<3)break
    }
    if(poly.length>=3)for(let k=1;k+1<poly.length;k++){
     const A=poly[0],B=poly[k],Cc=poly[k+1],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=Cc[0]-A[0],vy=Cc[1]-A[1],vz=Cc[2]-A[2]
     // 넓이 0·납작 삼각형은 빼기(법선 NaN → 화면 검게 되는 것 막음)
     if(Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)>2e-4&&[A,B,Cc].every(q=>q.every(Number.isFinite)))ceil24.push(A,B,Cc)
    }
   }
   if(ceil24.length){
    // 법선은 삼각형마다 직접 계산(단위 길이, 아래 향함) — 0 길이 법선 없음(화면 검게 되는 것 막음)
    const xyz=[],nrm=[]
    for(let i=0;i<ceil24.length;i+=3){
     let P3=[ceil24[i],ceil24[i+1],ceil24[i+2]].map(q=>[q[0],h+q[2]-.01,-q[1]])
     const ux=P3[1][0]-P3[0][0],uy=P3[1][1]-P3[0][1],uz=P3[1][2]-P3[0][2],vx=P3[2][0]-P3[0][0],vy=P3[2][1]-P3[0][1],vz=P3[2][2]-P3[0][2]
     let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)
     if(!(l>1e-4))continue
     nx/=l;ny/=l;nz/=l
     if(ny>0){P3=[P3[0],P3[2],P3[1]];nx=-nx;ny=-ny;nz=-nz}
     for(const q of P3){xyz.push(...q);nrm.push(nx,ny,nz)}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('normal',new T.Float32BufferAttribute(nrm,3))
    const m=C.add(new T.Mesh(g,C.ceil24??=Object.assign(C.mtl('#EFE9DE').clone(),{side:T.FrontSide})),true);m.name='E24 · 경사 천장(밑에서만)';m.userData.slope24=true
    info.ceil24=ceil24.length/3
   }
   if(top.length){
    const xyz=[];for(const q of top)xyz.push(q[0],h+q[2]+.012,-q[1])
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.computeVertexNormals()
    const m=C.add(new T.Mesh(g,C.mtl('#CFC2AA')),true);m.name='B24 · 앞 지붕 경사판(층 보기)';m.userData.slope24=true
    // 지붕판 밑면(안쪽 천장 마감)도 같이 — 아래에서 보면 경사 천장
    const g2=g.clone();g2.translate(0,-.02,0)
    C.add(new T.Mesh(g2,C.mtl('#EFE9DE')),true).userData.slope24=true
    info.slope24={triangles:top.length/3,walls:wallSegs.length}
   }
   // 수납장 벽: 바닥~2.1 m(경사 지붕에 닿는 높이) 칸막이 + 매장 쪽 문짝 줄(0.6 m 간격)·점검문
   let run=0
   for(const [A,B] of wallSegs){
    const L=hypot(B[0]-A[0],B[1]-A[1]);if(L<.02)continue
    const cx=(A[0]+B[0])/2,cy=(A[1]+B[1])/2,a=atan2(B[1]-A[1],B[0]-A[0])
    box(cx,cy,0,L+.01,.12,LIM,'#E2DACB',a)
    box(cx,cy,0,L+.01,.13,.1,'#6E5A47',a)
    run+=L
   }
   // 문짝 무늬: 벽을 따라 0.6 m마다 세로 홈 + 1.2 m 높이 가로 홈(아래 = 낮은 수납장)
   let acc=0
   for(const [A,B] of wallSegs){
    const L=hypot(B[0]-A[0],B[1]-A[1]),a=atan2(B[1]-A[1],B[0]-A[0])
    for(let t=(.6-acc%.6);t<L;t+=.6){
     const x=A[0]+(B[0]-A[0])*t/L,y=A[1]+(B[1]-A[1])*t/L
     box(x,y,.1,.012,.135,1.1,'#8C7660',a)
    }
    acc+=L
   }
   for(const [A,B] of wallSegs){
    const L=hypot(B[0]-A[0],B[1]-A[1]),a=atan2(B[1]-A[1],B[0]-A[0]),cx=(A[0]+B[0])/2,cy=(A[1]+B[1])/2
    box(cx,cy,1.2,L+.01,.135,.012,'#8C7660',a)
   }
   info.storage24=+run.toFixed(1)
   ;(window.slope24QA??={})[level]={slopeTriangles:info.slope24?.triangles||0,ceilTriangles:info.ceil24||0,storageWall_m:info.storage24,storageWall_h:LIM}
  }
  tex.needsUpdate=true
  const stairs20=info.stair1910.map(q=>[q.id,q.pass,q.up?.going,q.down?.going])
  ;(window.ANS20??={}).last={level,cores:cores.length,zones:zones.length,filled:data.solids.length,openings:data.voids.length,stairs:stairs20,shafts:motion.shafts.map(q=>q.id),flights:motion.lanes.length,partitions:edges.length,doors:doors.length,safety,counters,retail:info.schedule20}
  Object.assign(C.stats,{retailFloor:f,sectionCaps:info.wallCaps+info.columns,retailLights:info.downlights+info.linear,shops:info.shops,fixtures:info.fixtures})
  C.layer('slice')
  return info
 }

// B09/B12. One continuous inlaid loop, straight door approaches. All distances in plan metres.
function route195(C,F,h,colour,info,posts){
 const {PI,cos,sin,hypot,atan2,abs,min,max}=Math
 const T=C.THREE,L=16.45,R=80-L,N=63.72,a=PI/2
 const points=[],add=(x,y,t)=>points.push([x,y,t])
 add(L,22,a);add(L,58.72,a)
 for(let j=1;j<=20;j++){
  const t=j*a/20;add(L+6*(1-cos(t)),58.72+5*sin(t),atan2(5*cos(t),6*sin(t)))
 }
 add(R-6,N,0)
 for(let j=1;j<=20;j++){
  const t=j*a/20;add(R-6+6*sin(t),N-5*(1-cos(t)),atan2(-5*sin(t),6*cos(t)))
 }
 add(R,22,-a)
 const shoulder=(t,k)=>{
  const u=(1-cos(PI*t))*.5
  add(40+k*(23.55-1.93*u),22-8*t,atan2(-8*k,-1.93*PI*.5*sin(PI*t)))
 }
 for(let j=1;j<=14;j++)shoulder(j/14,1)
 // Parallel to the surveyed half ellipse. Ease out to the two wider side lanes at each end.
 function south(t){
  const u=cos(t),v=sin(t),d=(1.62)/hypot(u,2*v)
  return [40+(20+d)*u,14-(10+2*d)*v]
 }
 for(let j=1;j<=112;j++){
  const t=j*PI/112,b=south(t-.00001),e=south(t+.00001)
  add(...south(t),atan2(e[1]-b[1],e[0]-b[0]))
 }
 for(let j=13;j>=0;j--)shoulder(j/14,-1)
 const ss=[0]
 for(let i=1;i<points.length;i++)ss.push(ss[i-1]+hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
 const len=ss[ss.length-1],norm=s=>(s%len+len)%len,dist=(s,k)=>min(norm(s-k),norm(k-s))
 function point(s){
  s=norm(s);let i=1
  while(ss[i]<s)i++
  const [x,y]=points[i-1],u=points[i][0]-x,v=points[i][1]-y,t=(s-ss[i-1])/(ss[i]-ss[i-1])
  return [x+t*u,y+t*v,atan2(v,u)]
 }
 function nearest(x,y){
  let best=Infinity,w
  for(let i=1;i<points.length;i++){
   const [X,Y]=points[i-1],u=points[i][0]-X,v=points[i][1]-Y
   const t=min(1,max(0,((x-X)*u+(y-Y)*v)/(u*u+v*v))),d=hypot(X+t*u-x,Y+t*v-y)
   if(d<best){best=d;w=ss[i-1]+t*(ss[i]-ss[i-1])}
  }
  return w
 }
 // Each branch runs on the door normal. Endpoints and floor lettering
 // are paired about X=40 rather than projected onto the rounded corner.
 const branches=[
  ['W54',L,54,22.38,54,18.2,54,19.45,54,0,'→'],
  ['E54',R,54,57.62,54,61.8,54,60.55,54,PI,'←'],
  ['N40',40,N,40,62.15,40,64.6,40,62.9,-a,'↓']
 ]
 if(F===4)branches.push(
  ['W34',L,34,19.85,34,18.1,34,19.4,34,0,''],
  ['E34',R,34,60.15,34,61.9,34,60.6,34,PI,''],
  ['W17',17.78,17,19.85,17,18.8,17,19.3,17,0,''],
  ['E17',62.22,17,60.15,17,61.2,17,60.7,17,PI,''])
 const arrivals=[[12.6,30.15],[12.6,47.56],[67.4,30.15],[67.4,47.56]]
 const words=arrivals.map(([x,y])=>nearest(x,y))
 const others=[]
 for(const [x,y]of [[16.45,23],[16.45,40.8],[16.45,57],[28,63.72],[24,6]]){
  for(const X of [x,80-x])others.push(nearest(X,y))
 }
 const far=nearest(40,2.38)
 others.push(far)
 function direction(s){
  const k=branches.map(([,x,y])=>nearest(x,y)).sort((u,v)=>dist(s,u)-dist(s,v))[0]
  return norm(k-s)<len/2?1:-1
 }

 // The atlas is shared by all glyphs, arrow rings, the medal and constant colours.
 const p=[],uv=[],ix=[],normals=[],txt=[],paper=document.createElement('canvas')
 paper.width=1024;paper.height=512
 const g=paper.getContext('2d'),ink='#2B2D30',brass='#B89B6A',letter=F===6?ink:'#F4F1EA'
 function quad(A,D,E,G,u=8,v=8,w=0,d=0){
  const n=p.length/3
  for(const [x,y,z]of[A,D,E,G]){p.push(x,h+z,-y);normals.push(0,1,0)}
  for(const [x,y]of[[u,v+d],[u+w,v+d],[u+w,v],[u,v]])uv.push(x/1024,1-y/512)
  if((D[0]-A[0])*(E[1]-A[1])>(D[1]-A[1])*(E[0]-A[0]))ix.push(n,n+1,n+2,n,n+2,n+3)
  else ix.push(n,n+2,n+1,n,n+3,n+2)
  return n
 }
 const wd=[-.167,-.15,.15,.167],edge=(q,t,z=.003)=>[q[0]+t*sin(q[2]),q[1]-t*cos(q[2]),z]
 function strip(u,v,k,z=.003,Z=z){
  quad(edge(u,wd[k],z),edge(v,wd[k],Z),edge(v,wd[k+1],Z),edge(u,wd[k+1],z),k===1?8:40)
 }
 const rise=q=>F===7&&q[1]>=63.70?.044:F===4&&(q[0]<22.5||q[0]>57.5)&&q[1]>14.75&&q[1]<19.35?.024:.003
 for(let k=0;k<3;k++)for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i]
  strip(a,b,k,rise(a),rise(b))
 }
 function rect(x,y,z,w,d,t,u,v,b,H){
  const xy=(l,r)=>[x+l*w*cos(t)-r*d*sin(t),y+l*w*sin(t)+r*d*cos(t),z]
  return quad(xy(-.5,-.5),xy(.5,-.5),xy(.5,.5),xy(-.5,.5),u,v,b,H)
 }
 const audit=info.route195={f:F,name:['마당 라운지','책 정원','디저트 바','노을 바'][F-4],len,colour,branches:[],signs:[],arrows:[],suspended:[]}
 for(const [id,x,y,X,Y,tx,ty,ax,ay,t,dir] of branches){
  const side=id[0]!=='N',short=y===17,bridge=y===54
  const z=F===7&&!side?.044:F===4&&side?.024:.004
  const end=bridge?(F===4?.024:.021):z
  for(let k=0;k<3;k++){
   if(bridge){
    const u=x<40?19.86:60.14,v=x<40?19.96:60.04
    strip([x,y,t],[u,y,t],k,z)
    strip([u,y,t],[v,y,t],k,z,end)
    strip([v,y,t],[X,Y,t],k,end)
   }else strip([x,y,t],[X,Y,t],k,z)
  }
  const w=short?.62:side?1.46:.86,d=short?.35:side?.70:.44,r=short?.295:.55
  txt.push([rect(tx,ty,z+.005,w,d,t,4,38,620,300),t])
  rect(ax,ay,z+.005,r,r,t,640,36,180,180)
  audit.branches.push({id,line:[x,y,X,Y],width:.334,label:[tx,ty,t],arrow:[ax,ay,t]})
  if(dir)audit.suspended.push([x,y,dir])
 }
 // Keep the four arrival cues at the escalators separate from the
 // entrances. Their arrows follow the nearest active branch.
 for(const s of words){
  const [x,y,t]=point(s),e=x>40,angle=e?-a:a,X=x+(e?-.66:.66),Y=y,z=F===4?.029:.009
  const turn=t+(direction(s)<0?PI:0)
  rect(X,Y,z,.54,.54,turn,640,36,180,180)
  txt.push([rect(X,Y+1.17,z,1.52,.71,angle,4,38,620,300),angle])
  audit.signs.push({x,y,s,X,Y,angle,turn})
 }

 for(const s of others){
  const [x,y,t]=point(s),turn=t+(direction(s)<0?PI:0)
  rect(x,y,rise([x,y])+.004,.60,.60,turn,s===far?834:640,s===far?36:244,180,180)
  audit.arrows.push({x,y,s,turn,both:s===far})
 }
 const atlas=new T.CanvasTexture(paper)
 atlas.encoding=T.sRGBEncoding;atlas.anisotropy=4
 function draw(){
  g.clearRect(0,0,1024,512)
  g.fillStyle=colour;g.fillRect(0,0,26,26)
  g.fillStyle=brass;g.fillRect(27,0,28,26)
  function disk(x,y,r,c){g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=c;g.fill()}
  function chevron(x,y,dir){
   g.beginPath();g.moveTo(x-18*dir,y-37);g.lineTo(x+18*dir,y);g.lineTo(x-18*dir,y+37)
   g.lineWidth=14;g.strokeStyle=letter;g.stroke()
  }
  for(let [x,y,type]of [[730,126,0],[924,126,2],[730,334,1]]){
   disk(x,y,90,brass);disk(x,y,87,ink);disk(x,y,type?82.5:79.5,colour)
   if(type===0){
    g.beginPath()
    for(const [u,v]of [[-57,-12],[3,-12],[3,-33],[57,0],[3,33],[3,12],[-57,12]])g.lineTo(x+u,y+v)
    g.closePath();g.fillStyle=letter;g.fill()
   }else{chevron(x-25,y,type===2?-1:1);chevron(x+25,y,1)}
  }
  disk(892,332,72,'#A88B5E')
  // Calibrate the actual Hangul ink height rather than the em square.
  function word(s,x,y,w,h,weight,c){
   g.save();g.textAlign='center';g.textBaseline='alphabetic';g.font=weight+' 128px Pretendard, sans-serif'
   const m=g.measureText(s),b=m.actualBoundingBoxDescent||0,top=m.actualBoundingBoxAscent||105
   g.translate(x,y);g.scale(min(w/m.width,h/(b+top)),h/(b+top));g.fillStyle=c
   g.fillText(s,0,(top-b)*.5);g.restore()
  }
  word(F+'F',892,332,109,48,700,ink)
  g.fillStyle='#F4F1EA';g.fillRect(4,38,620,300)
  g.lineWidth=5;g.strokeStyle=brass;g.strokeRect(8,42,612,292)
  word('카페',423,134,365,180,600,ink)
  word(audit.name,423,286,390,88,500,'#4A4A48')
  g.save();g.translate(94,188);g.strokeStyle=ink;g.lineWidth=10;g.lineJoin='round';g.lineCap='round'
  g.beginPath();g.moveTo(-75,-16);g.lineTo(43,-16);g.lineTo(40,23)
  g.quadraticCurveTo(37,67,7,68);g.lineTo(-39,68);g.quadraticCurveTo(-70,65,-72,22)
  g.closePath();g.moveTo(44,-9);g.bezierCurveTo(100,-14,88,41,39,37)
  g.moveTo(-84,85);g.lineTo(59,85);g.stroke()
  for(let a of [-49,-16,17]){g.beginPath();g.moveTo(a,-37);g.bezierCurveTo(a+22,-53,a-17,-65,a,-85);g.stroke()}
  g.restore();atlas.needsUpdate=true
 }
 draw()
 if(document.fonts?.load)C.pending.push(Promise.all([
  document.fonts.load('600 96px Pretendard','카페'),
  document.fonts.load('500 96px Pretendard',audit.name)
 ]).then(draw,()=>{}))
 const G=new T.BufferGeometry()
 G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 G.setAttribute('uv',new T.Float32BufferAttribute(uv,2));G.setIndex(ix)
 const readAxis=new Float32Array(p.length/3*2)
 for(const [start,t] of txt)for(let i=start;i<start+4;i++)readAxis.set([cos(t),-sin(t)],i*2)
 G.setAttribute('textAxis198',new T.BufferAttribute(readAxis,2))
 const material=new T.MeshStandardMaterial({map:atlas,side:T.DoubleSide,roughness:.9,metalness:0,alphaTest:.38,
  envMapIntensity:0,polygonOffset:true,polygonOffsetFactor:-.4,polygonOffsetUnits:-2})
 material.color.setScalar(.47)
 const mesh=C.add(new T.Mesh(G,material),true)
 mesh.name='Cafe '+F+'F · inlay';mesh.receiveShadow=true
 // The renderer uploads buffers before onBeforeRender. Update orientation in
 // the vertex stage, so a still image never shows a stale previous camera.
 const visible195={value:1}
 material.onBeforeCompile=shader=>{
  shader.uniforms.word195=visible195
  shader.vertexShader='attribute vec2 textAxis198;uniform float word195;\n'+shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   if(dot(textAxis198,textAxis198)>.5){
   bool flip=dot(textAxis198,vec2(viewMatrix[0][0],viewMatrix[2][0]))<0.;
   if(word195<.5)vUv=vec2(.607,.056);
   else if(flip)vUv=vec2(628./1024.,1.265625)-uv;
  }`)
 }
 mesh.onBeforeRender=(renderer,scene,camera)=>{
  const ppm=renderer.domElement.height/(renderer.getPixelRatio?.()||1)*camera.projectionMatrix.elements[5]*.5
  visible195.value=ppm*.45>=6?1:0
 }
 audit.triangles=ix.length/3
}

 if(f>=4&&!upper)route195(C,f,h,guide,info,occupied)
 // Casework never closes an open frontage. Small zones receive one island at
 // most. Check the rotated footprint against the polygon, its holes, openings,
 // facade display depth and the other live circulation cells before furnishing.
 const lights=[],fixedDoor=entries.map(([x,y,w])=>[x,y,w])
 const nearShow=(x,y,r)=>first&&(window.Show18?.clearance(x,y,r)||showcases.some(([u,v])=>{
  const t=atan2(u-40,24-v),dx=x-u,dy=y-v
  return abs(dx*cos(t)+dy*sin(t))<3+r&&abs(dy*cos(t)-dx*sin(t))<1.35+r
 }))
 const keep=(x,y,r)=>!clearDoor(x,y,r+.13)||first&&fixedDoor.some(([u,v,w])=>hypot(x-u,y-v)<w*.5+r+1.23)
 const lamps=(x,y,w,d,a,power,style,tint=null)=>{
  field(x,y,w,d,a,power,false,tint)
  lights.push([x,y,a,style,tint])
  info[style]++
 }
 // R19: upper retail
 const r19u=(f>=7&&f<=11 || f>=16) ? window.R19Upper(C,{f,h,info,lamps,field,glass,lit,ring,fits,zones,cores,doors}) : null
 const cases={
  '화장품 1':['#F2EEEA','#B98A78','#EAD3CC','#F7F4F1','#E7B9AE','#C98C84','#F3E3DC'],
  '화장품 2':['#1F1F22','#B8964E','#2A2A2E','#3A3A3F','#B8964E','#E9E2D2','#7A1F2B'],
  '화장품 3':['#B08B62','#8FA08A','#DCE3D6','#E8E1D3','#8FA08A','#F1ECE0','#5F7A5A'],
  '명품 잡화 1':['#5B3F2A','#A88B5E','#E8DCC8','#6B4A32','#8A5530','#2B2D30','#C9A57A'],
  '명품 잡화 2':['#8E8A84','#C9CCCF','#D8D6D2','#A9A6A0','#2B2D30','#B8B4AE','#8C2F2F'],
  '명품 잡화 3':['#2B2D30','#A88B5E','#EFE9DE','#3A3C40','#EFE9DE','#A88B5E','#9C3B2E']
 }
 const palettes=[[walnut,bronze,cream,white,navy,brick,jade],[dark,gold,oak,'#DCD3C4',copper,plum,rose],[jade,bronze,oak,cream,cream,wine,oak],[oak,bronze,walnut,white,sage,rose,navy],[navy,gold,cream,walnut,plum,oak,copper]]
 const fashion19=f<=6?(C.fashion19=window.createFashion19(C,{occupied195:occupied.slice(),f,h,zones,cores,edges,doors,field,stamp,ring,pip,at,bounds,fits,nearShow,keep,clearDoor,info})):null
 function fitting(x,y,a,k,type,pal,name){
  if(r19u?.fit(x,y,a,k,type,pal,name))return
  if(fashion19?.fixture(x,y,a,k,type,name))return
  const [base,trim,pan,top,c1,c2,c3]=pal
  const b=(l,v,z,w,d,t,c)=>box(...at(x,y,a,l,v),z,w,d,t,c,a)
  const plinth=(w,d,t)=>{
   b(0,0,0,w-.12,d-.12,.092,trim);b(0,0,.092,w-.035,d-.035,t-.161,base)
   b(0,0,t-.069,w,d,.017,trim);b(0,0,t-.052,w,d,.052,top)
  }
  const colour=[c1,c2,c3]
  const cloth=[c3,c2,c1,c3,pan,white,trim]
  field(x,y,3.5,2.3,a,.48,true)
  if(upper&&type==='shop'){
   if(f===8&&!name.includes('가전')){
    if(/침구/.test(name)){
     b(0,0,0,2.08,1.21,.24,base)
     b(0,0,.24,2.04,1.18,.22,cream)
     b(-.99,0,.24,.11,1.22,.65,walnut)
     b(.36,0,.46,1.35,1.19,.065,pan)
     b(-.665,0,.46,.44,.82,.095,white)
    }else if(name.includes('가구')){
     b(0,.12,0,1.98,.85,.3,base)
     b(0,.495,.29,1.98,.18,.53,c1)
     for(const s of [-1,1]){
      b(.443*s,.03,.3,.86,.67,.16,c1)
      b(.937*s,.05,.26,.14,.81,.33,c1)
     }
     b(0,-.502,0,1.05,.23,.367,walnut)
    }else{
     plinth(1.95,.89,.84)
     for(let u of [-.6,0,.6])for(let j of [0,1,2])cyl(...at(x,y,a,u,0),.84+j*.07,.19,.066,[white,jade,white][j],8,.235)
    }
    lamps(x,y,1.95,1.95,0,.14,'pendants','255,217,168')
   }else if(f===9||name.includes('가전')){
    const tall=/대형|주방|스마트홈/.test(name)
    if(tall){
     b(0,0,0,1.96,.83,.084,base)
     for(let s of [-1,1]){
      b(s*.47,0,.084,.82,.73,1.51,chrome)
      b(s*.47,-.372,.17,.78,.022,.531,pan)
      b(s*.47,-.372,.726,.78,.022,.79,pan)
      b(s*.47,-.394,.798,.39,.022,.027,dark)
     }
    }else{
     plinth(2,.87,.805)
     for(let u of [-.634,0,.634]){
      b(u,0,.805,.28,.22,.027,chrome);b(u,0,.83,.047,.05,.199,dark)
      b(u,0,1.012,.581,.076,.357,charcoal)
      b(u,-.042,1.032,.542,.014,.32,[navy,plum,jade][k%3])
      b(u,-.241,.808,.36,.169,.022,dark)
     }
    }
    lamps(x,y,3.1,2.24,a,.2,'displayBars','255,255,255')
   }else{
    for(let u of [-.936,.936])b(u,0,0,.045,.65,1.57,base)
    for(let j of [0,1,2]){
     b(0,0,j?.076+j*.477:0,1.827,.63,j?.04:.116,trim)
     for(let i=-4;i<=4;i++)b(i*.203,0,.116+j*.477,.187,.531,.25+((i+k+j+4)%3)*.066,cloth[(i+4+2*j+k)%7])
    }
    b(0,0,1.57,1.925,.668,.054,base)
    lamps(x,y,3.12,2.4,a,.2,'displayBars','255,230,199')
   }
   info.fixtures++;return
  }
  if(upper&&(type==='culture'||f===15)){
   // Work surfaces, task chairs and classroom equipment.
   for(let s of [-1,1])b(s*.735,0,0,.065,.672,.722,trim)
   b(0,0,.722,1.82,.77,.055,white)
   b(-.48,.07,.777,.43,.29,.031,navy)
   if(name.includes('요리')){
    b(.34,0,.777,.679,.58,.032,chrome)
    cyl(...at(x,y,a,.34,0),.81,.17,.032,dark,10)
   }else if(f!==13){
    b(.368,.19,.777,.089,.11,.288,chrome)
    b(.368,.19,1.05,.65,.075,.39,dark)
    b(.368,.147,1.076,.615,.017,.342,navy)
    b(.33,-.168,.785,.475,.175,.019,dark)
   }
   for(let i of (f===13?[-1,1]:[0])){
    b(i*.465,-.5,0,.203,.21,.41,trim)
    b(i*.465,-.5,.41,.451,.447,.07,navy)
    b(i*.465,-.72,.44,.438,.068,.43,navy)
   }
   info.fixtures++;return
  }
  if(upper&&type==='staff'&&name.includes('사물함')){
   for(let i=-2;i<=2;i++){
    b(i*.39,0,0,.376,.58,1.716,pan)
    for(let j of [-1,1]){
     b(i*.39,j*.303,.897,.053,.025,.107,dark)
     for(let t of [1.52,1.57])b(i*.39,j*.303,t,.241,.025,.013,trim)
    }
   }
   info.fixtures++;return
  }
  if(upper&&type==='queue'){
   for(let i of [-1,1]){
    cyl(...at(x,y,a,i*.857),.008,.159,.048,chrome,7)
    cyl(...at(x,y,a,i*.857),.056,.031,.829,bronze,6)
   }
   b(0,0,.771,1.69,.027,.067,wine)
   info.fixtures++;return
  }
  if(upper&&type==='staff'&&name.includes('휴게'))type='service'
  if(upper&&type==='lobby'&&name.includes('매점'))lamps(x,y,1.9,1.9,a,.16,'pendants','255,217,168')
  if(type==='cos'){
   plinth(2.4,.90,.91)
   b(0,0,.91,1.65,.20,.22,pan)
   b(0,0,1.13,1.68,.22,.022,trim)
   for(let s of [-1,1])C.plane(...at(x,y,a,0,s*.106),h+1.108,1.61,.026,a,lit)
   for(let j of [-1,1])for(let m=-3;m<=3;m++){
    const z=.11+((m+4+k)%3)*.04
    b(m*.25,j*.254,.91,.127,.112,z,colour[(m+4+k)%3])
    b(m*.25,j*.254,.91+z,.084,.084,.044,trim)
   }
   for(let j of [-1,1]){
    let p=at(x,y,a,j*.98)
    cyl(...p,.91,.135,.071,trim,10);cyl(...p,.971,.119,.046,cream,10)
   }
  }else if(type==='lux'||type==='jew'){
   plinth(1.3,.8,.69)
   if(!k)stamp(x,y,2.94,2.1,a,pan)
   b(.16,0,.69,.63,.53,.11,trim)
   for(let j of [-1,1]){
    const l=j<0?-.42:.18,t=j<0?.70:.81,col=j<0?c1:c2
    if(type==='lux'){
     b(l,0,t,.37,.16,.233,col)
     b(l,-.087,t+.168,.366,.016,.094,col)
     b(l,-.101,t+.118,.055,.013,.046,gold)
     for(let s of [-1,1])b(l+s*.093,0,t+.25,.015,.025,.113,col)
     b(l,0,t+.36,.201,.026,.021,col)
    }else{
     b(l,0,t,.23,.24,.066,navy)
     cyl(...at(x,y,a,l,0),t+.074,.068,.029,gold,8)
    }
   }
   if(type==='jew'){
    b(0,0,.695,1.29,.79,.38,glass);b(0,0,1.074,1.30,.8,.021,trim)
   }
  }else if(type==='shop'){
   if(k%3===0||f===6){
    plinth(1.89,.87,.66)
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
     b(.56*i,.01,.67+.081*j,.446,.41,.076,cloth[(i+2+j+k)%7])
     if(f===6)b(.56*i,-.206,.674+.081*j,.182,.014,.052,cream)
    }
   }else{
    b(0,0,0,1.91,.66,.095,base)
    for(let j of [-1,1])b(.863*j,0,.09,.042,.052,1.31,trim)
    b(0,0,1.378,1.88,.042,.043,trim)
    for(let i=-4;i<=4;i++){
     const c=cloth[(floor((i+4)/2)+k)%7],t=.72+.14*((i+4)%3)
     b(i*.176,0,1.307,.026,.027,.071,trim)
     b(i*.176,0,1.295-t,.134,.45,t,c)
     b(i*.176,0,1.17,.158,.54,.134,c)
    }
   }
  }else if(type==='fnb'){
   const style=k%3
   cyl(x,y,0,.262,.08,dark,8);cyl(x,y,.08,.071,.627,trim,6)
   if(style)cyl(x,y,.707,.512,.06,top,10)
   else b(0,0,.707,1.05,.99,.062,top)
   for(let j of [-1,1]){
    const col=[copper,wine,jade,plum][k%4]
    b(j*.738,0,0,.312,.33,.354,base)
    b(j*.738,0,.354,.48,.46,.095,col);b(j*.956,0,.421,.056,.46,.39,col)
    cyl(...at(x,y,a,j*.298),.768,.101,.02,cream,7)
   }
   if(!style){cyl(x,y,.77,.043,.16,trim,6);cyl(x,y,.918,.094,.11,lit,7,.063)}
   lamps(x,y,2.58,2.58,a,upper&&(y>73||x<8||x>72)?.105:.154,'pendants',upper?'255,217,168':null)
  }else if(type==='staff'||type==='store'||type==='dock'){
   b(0,0,0,1.47,.72,.123,walnut)
   for(let l of [-.45,0,.45])for(let j=0;j<(k%2?3:2);j++){
    b(l,0,.13+j*.309,.43,.641,.303,j%2?oak:'#B08A5C');b(l,0,.433+j*.309,.052,.641,.005,cream)
   }
  }else if(k%3===0){
   plinth(1.75,.78,.92);b(.4,0,.927,.33,.135,.057,trim);b(.4,0,1.01,.41,.052,.248,dark)
   b(.4,0,.958,.056,.067,.13,trim);b(-.5,-.14,.925,.26,.29,.04,white)
  }else{
   for(let s of [-1,1]){
    b(0,.33*s,0,1.72,.56,.258,walnut);b(0,.33*s,.258,1.72,.56,.164,c1)
    b(0,.06*s,.4,1.72,.113,.424,c1)
   }
  }
  info.fixtures++
 }
 function planter(x,y,t=1){
  if(!window.ANS_Bridge1971.allow(f,'plant',x,y,1.06*t,1.06*t))return
  const pot='#CFC2AA'
  cyl(x,y,0,.291*t,.475*t,pot,9,.386*t)
  cyl(x,y,.475*t,.345*t,.035*t,'#4A3A2C',9)
  for(let i=0;i<4;i++){
   let a=i*2.4,x1=x+.205*cos(a)*t,y1=y+.19*sin(a)*t,z=.51+i*.086
   const o=cyl(x1,y1,z*t,.178*t,.508*t,i%2?'#4F7A3A':sage,6,.033*t)
   o.rotation.y=a;o.rotation.z=-.36
  }
  field(x,y,2.33*t,2.15*t,0,.42,true)
 }
 // Short backed counters along the *existing* shear walls. Nothing is added
 // across the two diagonal evacuation passages, the shop doors or the wells.



































 // 19.5/11. Two air-handling sections share the south service bay.
 // Local +v is north, toward the lift recess. All service panels face north.
 function plantRoom195(cx,south,name){
  const zinc='#A4B2B6',flange='#728287',rubber='#2D3C42',steel='#415762',panel='#D2D8D6',drain='#588790',rail='#66777A'
  const b=(x,y,z,w,d,H,c,a=0)=>box(cx+x,south+y,z,w,d,H,c,a)
  const pipe=(x,y,z,X,Y,Z,r,c,n=8)=>C.bar(cx+x,south+y,h+z,cx+X,south+Y,h+Z,r,c,n)
  const plant=info.plant195||(info.plant195=[])
  const area={name,units:[],headers:2}
  plant.push(area)
  // Header pair with supports, return and supply. Rise between the equipment
  // bases, not in front of the lift or any of the card readers.
  for(let side of [-1,1]){
   const y=.34+(side+1)*.092,z=.81+.158*side,col=side>0?'#486E81':'#9A614E'
   pipe(-3.98,y,z,3.98,y,z,.072,col)
   pipe(side*.19,y,.022,side*.19,y,z,.072,col)
   for(let sign of [-1,1]){
    pipe(3.93*sign,y,z,3.93*sign,1.15,z,.071,col)
    for(let x of [2.28,3.51])pipe(sign*(x-.03),y,z,sign*(x+.03),y,z,.094,flange)
   }
  }
  for(let x of [-3.08,0,3.08])b(x,.435,0,.065,.47,.587,steel)
  b(0,.43,.07,1.08,.61,.43,rubber)
  // Low common duct, with offset joints. Duct terminations land inside
  // equipment tops. Nothing projects through the storey or the outer wall.
  b(0,2.05,2.57,4.99,.72,.548,zinc)
  for(let x of [-2.43,-1.27,0,1.27,2.43])b(x,2.05,2.546,.042,.768,.596,flange)
  for(let sign of [-1,1]){
   const x=sign*3.062
   area.units.push({x:cx+x,y:south+1.864,width:3.26,depth:1.72})
   field(cx+x,south+1.864,4.93,3.1,0,.56,true)
   const u=(a,v,z,w,d,H,c)=>b(x+a*sign,1.864+v,z,w,d,H,c)
   // Anti-vibration feet, folded plinth and bead lines.
   u(0,0,0,3.26,1.72,.106,'#888E8F')
   for(let a of [-1.294,1.294])u(a,0,.106,.19,1.38,.083,rubber)
   u(0,0,.189,3.15,1.621,.103,steel)
   u(0,0,.292,3.05,1.544,1.43,'#8E9C9E')
   u(0,0,1.722,3.12,1.615,.072,flange)
   u(0,0,1.794,3.064,1.553,.021,panel)
   for(let a of [-1.494,-.453,.482,1.494])u(a,0,.292,.044,1.57,1.43,steel)
   // Three individual service bays, inset doors and lever catches.
   for(let j of [-1,0,1]){
    const a=j*.959
    u(a,.793,.351,.853,.056,1.311,panel)
    u(a+.32,.848,.877,.047,.064,.204,rubber)
    for(let z of [.55,1.395])u(a-.421,.822,z,.042,.03,.116,steel)
   }
   u(.92,.832,.602,.63,.022,.824,steel)
   for(let k=0;k<7;k++)u(.92,.853,.65+k*.114,.598,.047,.046,zinc)
   u(.05,.848,1.025,.411,.079,.476,flange)
   u(.05,.891,1.245,.299,.016,.146,'#173E49')
   for(let k of [-1,0,1])u(.045+k*.101,.896,1.112,.047,.016,.047,['#B55C3A','#C6AE74','#70B494'][k+1])
   // Galvanized intake and gasket. One roof grille per unit.
   u(.733,-.012,1.815,1.109,1.042,.044,steel)
   u(.733,-.012,1.859,1.006,.97,.016,rubber)
   for(let k=-4;k<=4;k++)u(.733+k*.109,-.012,1.876,.05,.974,.022,rail)
   u(-.894,.186,1.815,.97,.844,.073,steel)
   u(-.894,.186,1.888,.861,.72,.682,zinc)
   for(let z of [1.913,2.455])u(-.894,.186,z,.91,.779,.049,flange)
   // External coil branches. Short, aligned valve stems and handles.
   for(let j of [-1,1]){
    const y=1.837+j*.303,z=.827+j*.193,a=x+1.826*sign
    pipe(x+1.50*sign,y,z,a,y,z,.054,drain)
    pipe(a,y,.03,a,y,z,.054,drain)
    pipe(a,y,.41,a,y,.54,.083,flange)
    b(a,y,.521,.186,.045,.038,j<0?'#A4543D':'#4B788F',.37)
   }
   info.fixtures++
  }
 }
 // 11C — fit only the approved rooms. Their existing walls and access cards stay untouched.
 const shelfLayout195=({"2":{"11":[2,5.064,66.302,1.232,1.08,0.298],"12":[5,7.255,69.33,-1.570796,0.535,0.165],"13":[1,14.255,73.537,3.141593,1.418,0.234],"15":[2,74.811,66.83,-1.232,0.69,0.26],"16":[5,72.745,69.33,1.570796,0.535,0.165],"17":[1,65.745,73.537,3.141593,1.418,0.234],"18":[0,36.981006,77.060024,-1.528796,1.36,0.154],"19":[0,9.601176,6.511504,0.549204,1.36,0.154],"20":[0,37.416185,-10.988885,4.608796,1.36,0.154],"21":[0,60.882356,-4.176322,-4.043796,1.36,0.154],"22":[0,74.659978,18.614197,-0.182204,1.36,0.154]},"3":{"10":[2,5.064,66.302,1.232,1.08,0.298],"11":[5,7.255,69.33,-1.570796,0.535,0.165],"12":[1,14.255,73.537,3.141593,1.418,0.234],"14":[2,74.811,66.83,-1.232,0.69,0.26],"15":[5,72.745,69.33,1.570796,0.535,0.165],"16":[1,65.745,73.537,3.141593,1.418,0.234],"17":[0,36.981006,77.060024,-1.528796,1.36,0.154],"18":[0,9.601176,6.511504,0.549204,1.36,0.154],"19":[0,37.416185,-10.988885,4.608796,1.36,0.154],"20":[0,60.882356,-4.176322,-4.043796,1.36,0.154],"21":[0,74.659978,18.614197,-0.182204,1.36,0.154]},"4":{"10":[2,5.064,66.302,1.232,1.08,0.298],"11":[5,7.255,69.33,-1.570796,0.535,0.165],"12":[1,14.255,73.537,3.141593,1.418,0.234],"14":[2,74.811,66.83,-1.232,0.69,0.26],"15":[5,72.745,69.33,1.570796,0.535,0.165],"16":[1,65.745,73.537,3.141593,1.418,0.234],"17":[0,36.981006,77.060024,-1.528796,1.36,0.154],"18":[0,9.601176,6.511504,0.549204,1.36,0.154],"19":[0,37.416185,-10.988885,4.608796,1.36,0.154],"20":[0,60.882356,-4.176322,-4.043796,1.36,0.154],"21":[0,74.659978,18.614197,-0.182204,1.36,0.154]},"5":{"10":[2,5.064,66.302,1.232,1.08,0.298],"11":[5,7.255,69.33,-1.570796,0.535,0.165],"12":[1,14.255,73.537,3.141593,1.418,0.234],"14":[2,74.811,66.83,-1.232,0.69,0.26],"15":[5,72.745,69.33,1.570796,0.535,0.165],"16":[1,65.745,73.537,3.141593,1.418,0.234],"17":[0,36.981006,77.060024,-1.528796,1.36,0.154],"18":[0,9.601176,6.511504,0.549204,1.36,0.154],"19":[0,37.416185,-10.988885,4.608796,1.36,0.154],"20":[0,60.882356,-4.176322,-4.043796,1.36,0.154],"21":[0,74.659978,18.614197,-0.182204,1.36,0.154]},"6":{"10":[2,5.064,66.302,1.232,1.08,0.298],"11":[5,7.255,69.33,-1.570796,0.535,0.165],"12":[1,14.255,73.537,3.141593,1.418,0.234],"14":[2,74.811,66.83,-1.232,0.69,0.26],"15":[5,72.745,69.33,1.570796,0.535,0.165],"16":[1,65.745,73.537,3.141593,1.418,0.234],"17":[0,36.981006,77.060024,-1.528796,1.36,0.154],"18":[0,60.882356,-4.176322,-4.043796,1.36,0.154],"19":[0,74.659978,18.614197,-0.182204,1.36,0.154]},"7":{"12":[3,5.064,66.302,1.232,1.08,0.298],"13":[4,6.24,67.817,3.141593,0.535,0.165],"14":[1,14.255,73.537,3.141593,1.418,0.234],"16":[3,74.811,66.83,-1.232,0.69,0.26],"17":[4,73.76,67.817,3.141593,0.535,0.165],"18":[1,65.745,73.537,3.141593,1.418,0.234]},"8":{"9":[1,5.996,65.84,3.141593,1.28,0.29],"11":[1,74.759,65.84,3.141593,0.688,0.198],"12":[0,11.757997,7.001584,1.571204,1.36,0.154],"13":[0,74.087777,15.729232,-3.346796,1.36,0.154]},"9":{"9":[1,6.4,65.84,3.141593,0.935,0.26],"11":[1,74.759,65.84,3.141593,0.688,0.198]},"10":{"7":[1,5.996,65.84,3.141593,1.28,0.29],"9":[1,74.759,65.84,3.141593,0.688,0.198]}})[f]
 const emptyParts195=new T.BufferGeometry()
 emptyParts195.setAttribute('position',new T.Float32BufferAttribute([],3))
 emptyParts195.setAttribute('normal',new T.Float32BufferAttribute([],3));emptyParts195.setIndex([])
 function stockShelf195(index,name){
  const row=shelfLayout195?.[index]
  if(!row)return false
  const [kind,x,y,a,W,D]=row,shelf=kind===0||kind>3,short=kind>3,food=kind===3||kind===4
  const zinc='#889392',graph='#44514F',ash='#B29B7B',white='#DFDFD5',linen='#D1C8B7',sand='#977F68'
  const palette=food?['#BECEC1','#CBD2C3','#81918A','#D6D8C8']:['#B99364','#B89C79','#D7C3A1','#987454','#99795B','#D3AF81']
  const z0=upper?.008:0
  let units=0,boxes=0
  function piece(u,v,z,w,d,r,c,base=false){
   const o=box(...at(x,y,a,u,v),z+z0,w,d,r,c,a)
   if(!base)o.userData.farGeo=emptyParts195
   units++;return o
  }
  if(shelf){
   const edge=short?.021:.026,H=short?1.458:1.824,R=short?3:4,U=short?2:5,step=(H-.148)/R
   // The metal backs, posts and rails remain one muted silhouette from the atrium.
   piece(0,D*.5-.012,.091,W-.002,.019,H-.102,food?zinc:'#726859',true)
   for(const i of [-1,1])piece((W-edge)*.5*i,-.002,0,edge,D-.006,H,graph,true)
   if(!short)piece(.02,D*.5-.038,.09,.036,.028,H-.092,zinc)
   for(let k=0;k<=R;k++){
    const top=.107+k*step
    piece(0,-.013,top-.032,W-2*edge,D-.03,.032,food?white:ash,true)
    piece(0,-D*.5+.005,top-.026,W-2*edge,.01,.023,food?zinc:'#646860')
    if(k===R)continue
    const slot=(W-.082)/U
    for(let n=0;n<U;n++){
     const seed=f*7+index*5+k*11+n*13
     // R19.10 | full storage. Retain all cartons and supports at both distances.
     const L=slot*(.855+.023*(seed%5)),A=(D-.065)*(.955-.033*(seed%3)),T=(short?.139:.169)+.021*(seed%6),u=(n-U/2+.5)*slot,v=-.024+.005*(seed%3)
     piece(u,v,top,L,A,T,palette[seed%palette.length],true)
     if(food)piece(u,v,top+T,L+.005,A+.008,.025,white)
     else piece(u,v-.003,top+T-.024,L+.004,A+.007,.031,seed%3?linen:sand)
     piece(u+L*.13,v-A*.5-.002,top+T*.37,L*.29,.004,.043,white)
     if((seed&1)&&!short)piece(u+L*.13,v-A*.5-.0045,top+T*.37+.012,L*.18,.002,.011,graph)
     boxes++
    }
   }
  }else if(kind===1){
   for(const s of [-1,1])piece(W*.355*s,0,0,.047,D-.068,.352,graph)
   piece(0,0,.352,W,D,.049,sand,true)
   piece(0,.001,.401,W-.008,D-.018,.075,f===7?'#566661':'#9C806A',true)
   piece(0,D/2-.015,.473,W-.024,.027,.244,ash)
   piece(0,D/2-.044,.518,W-.07,.041,.176,f===7?'#74897A':'#AE9381')
   for(const s of [-1,1])piece(W*.36*s,D/2-.017,.068,.027,.026,.639,graph)
  }else{
   const bins=food?1:2,w=W/bins
   for(let i=0;i<bins;i++){
    const u=w*(i-(bins-1)/2),c=food?zinc:i?'#687E77':'#56646C'
    piece(u,0,0,w-.05,D-.045,.054,graph)
    piece(u,0,.054,w-.036,D-.019,.65,c,true)
    piece(u,0,.704,w-.015,D,.052,food?white:graph,true)
    piece(u,.001,.756,w-.053,D-.046,.018,food?zinc:i?'#97A383':'#95A5AD')
    piece(u,-D*.5+.026,.769,.112,.016,.018,graph)
    if(food)for(let j=0;j<4;j++)piece(u,-D*.5+.005,.116+j*.019,w*.57,.011,.008,graph)
   }
  }
  ;(C.stockAudit195??=[]).push({index,name,kind,x,y,a,W,D,units,boxes})
  occupied.push([x,y,Math.hypot(W,D)*.5]);info.fixtures++
  return true
 }

 const details=[]
 if(!high&&!first)for(let [index,[type,name,p]]of zones.entries()){
  if(type==='wc')continue
  let [x,y,u,v]=bounds(p[0]),W=u-x,D=v-y
  const shop=['shop','jew','cos','lux'].includes(type),staff=['staff','store','dock'].includes(type)
  if(shop||type==='fnb')info.shops++
  if(upper){
   const dining=type==='fnb',hall=name.includes('문화홀'),tech=f===9||name.includes('가전')
   if(type==='void'||name.includes('EV 홀·뒷길')&&f<11){
    if(type==='staff'){
     const X=x<40?11.15:68.85
     lamps(X,61.04,4.2,2.6,0,.115,'panels','255,255,255')
    }
    continue
   }
   const flat=staff||type==='mech'||f===13&&type==='culture'&&!hall
   const grid=flat&&f<13?5:2.4
   const color=flat?'255,255,255':hall?'255,217,168':'255,230,199'
   if(!dining&&!(shop&&(tech||f===10))){
    for(let X=x+.9;X<u-.55;X+=grid)for(let Y=y+.9;Y<v-.55;Y+=grid){
     if(!fits(X,Y,p)||!ring(X,Y)||cores.some(([,,,q])=>pip(X,Y,q)))continue
     lamps(X,Y,grid*1.25,grid*1.25,0,hall?.162:flat?f>=13?.206:.112:type==='culture'?.095:.173,flat?'panels':'downlights',color)
    }
   }
   if(hall){
    const cx=(x+u)/2
    box(cx,v-1.675,0,12.1,2.51,.555,walnut)
    box(cx,v-1.675,.555,12.16,2.51,.054,oak)
    box(cx,v-2.978,0,6.34,.544,.282,walnut)
    for(let i of [-1,0,1])field(cx+i*3,v-2.92,3.92,3.57,0,.295,false,'255,217,168')
    for(let row=0;row<10;row++)for(let j=-7;j<=7;j++){
     const X=cx+j*.607+Math.sign(j)*(.76*(abs(j)>2)),Y=y+1.14+row*.796
     box(X,Y,0,.522,.44,.415,plum)
     box(X,Y-.2,.415,.528,.1,.394,wine)
     info.fixtures++
    }
    details.push([name,150]);continue
   }
   if(f===12&&type==='mech'){
    plantRoom195((x+u)/2,y,name)
    details.push([name,2]);continue
   }
   if(f===11&&type==='culture'){
    // Retain the original partitions and subdued perimeter lighting.
    for(let y1=y+1;y1<v-.4;y1+=1.8)for(let x1 of [x+.33,u-.33])if(fits(x1,y1,p)){
     box(x1,y1,.118,.086,.16,.055,lit);field(x1,y1,1.06,1.06,0,.14)
    }
    continue
   }
   if(dining&&!r19u){
    const sign=doors.map(([X,Z,a,w])=>[...PLAN.local(X,h,Z).slice(0,2),a,w])
     .find(([X,Y,a])=>[-.4,.4].some(t=>fits(...at(X,Y,a,0,t),p)))
    if(sign){
     const [X,Y,a,w]=sign
     field(X,Y,w*1.34,1.88,a,.12,false,'255,217,168')
     C.layer('sliceLid')
     box(X,Y,2.41,w+.042,.125,.306,bronze,a)
     C.plane(X,Y,h+2.401,w-.04,.075,'D',lit).rotation.z=-a
     for(let s of [-1,1])C.text(name,...at(X,Y,a,0,s*.067),h+2.561,w-.032,.267,a+(s>0?PI:0),cream,walnut)
     C.layer('slice')
    }
   }
  }
  const spacing=type==='cos'?1.8:2.4
  if(!upper&&type!=='outdoor'&&type!=='fnb')for(let X=x+.9;X<u-.64;X+=spacing)for(let Y=y+.9;Y<v-.64;Y+=spacing){
   if(!fits(X,Y,p)||!ring(X,Y)||cores.some(([,,,p])=>pip(X,Y,p)))continue
   lamps(X,Y,spacing*1.37,spacing*1.37,0,type==='cos'?.244:shop?.195:staff?.078:.14,'downlights')
  }
  if(type==='outdoor')continue
  if(first&&name==='고객센터·물품보관'){
   fitting(20.24,-3.68,PI-.12,0,type,palettes[0],name)
   occupied.push([20.24,-3.68,1.034])
   details.push([name,1]);continue
  }
  if(stockShelf195(index,name)){details.push([name,1]);continue}
  const palette=cases[name.replace(/-\d+$/,'')]||palettes[(index+f)%palettes.length]
  // 8-1. No public way reaches the sliver north of the WC. Retain
  // each shop's island in the wider west bay facing its own door.
  // A short side on the diagonal entrance gives a clear threshold.
  if(f>=8&&f<=10&&index===0&&type==='shop'){
   const [X,Y]=f===8?[8.22,69.89]:[8.21,69.96],a=-a90
   const half=f===8?[1.045,.61]:[.98,.42]
   if([-1,1].every(i=>[-1,1].every(j=>fits(...at(X,Y,a,i*half[0],j*half[1]),p)))){
    occupied.push([X,Y,1.21])
    fitting(X,Y,a,0,type,palette,name)
    details.push([name,1]);continue
   }
  }
  // Merchandising follows the tangent of the south crescent and then the long
  // axis of the two wings. Keep the central 3 m gallery completely unfurnished.
  let k=0,dx=type==='cos'?4.37:type==='fnb'?3.42:3.83,dy=type==='fnb'?2.77:3.035
  const longY=D>W&&D>9,ax=longY?dy:dx,ay=longY?dx:dy
  const countX=max(1,floor(W/ax)),countY=max(1,floor(D/ay))
  const canPlace=(X,Y,r)=>ring(X,Y)&&!blocked(X,Y,r)&&!nearShow(X,Y,r)&&!keep(X,Y,.48+r*.24)
  const place=(X,Y,forced,moved=false)=>{
   const bay=first&&!moved&&window.Show18?.clearance(X,Y,1.48)
   if(bay){
    const before=k
    for(const delta of [.55,1.1,1.65,2.2])for(const side of [1,-1]){
     const [u,v]=at(X,Y,bay.door.angle,delta*side)
     place(u,v,forced,true)
     if(k>before)return
    }
    return
   }
   // 6F_01. Pull both pieces back from the round facade and leave
   // a return at the glass tee between the two adjacent family rooms.
   if(f===6&&type==='service'){
    if(hypot(X-23.154375,Y-2.1925)<.25)X-=.105
    if(hypot(X-12.545,Y-1.963)<.03){X+=.30;Y+=.62}
    else if(hypot(X-15.207,Y+.959)<.03){X+=.55;Y+=.38}
   }
   if(!fits(X,Y,p)||!canPlace(X,Y,1.42))return
   let a=longY?a90:0
   if(Y<13&&abs(X-40)>9)a=atan2(X-40,25-Y)
   if(forced!==undefined)a=forced
   for(let i of [-1,0,1])for(let j of [-1,1]){
    const [cx,cy]=at(X,Y,a,i*(type==='cos'?1.29:1.12),j*.65)
    if(!ring(cx,cy)||!fits(cx,cy,p)||cores.some(([,,,q])=>pip(cx,cy,q)))return
   }
   if(first&&type==='dock'&&X>=32&&X<=48&&(Y>73||X>38.7&&X<41.3))return
   occupied.push([X,Y,1.255])
   if(k%6===4&&type==='service')planter(X,Y)
   else fitting(X,Y,a,k,type,palette,name)
   k++
  }
  for(let j=0;j<countY;j++)for(let i=0;i<countX;i++)place(x+(i+.5)*W/countX,y+(j+.5)*D/countY)
  if(!k&&W>2.5&&D>1.5)for(let o of [.31,.69])for(let l of [.35,.65])if(!k)place(x+W*o,y+D*l)
  if(upper&&(shop||type==='fnb'||f>=13||name.includes('휴게'))&&k<3){
   // Search along the curved outer walls, where a centred grid misses the bays.
   const sweep=[0,a90,Math.PI*.234,-Math.PI*.234]
   for(let Y=y+.82;Y<v-.7&&k<4;Y+=.43)for(let X=x+.81;X<u-.7&&k<4;X+=.43){
    if(!fits(X,Y,p)||blocked(X,Y,1.42))continue
    const before=k
    for(const a of sweep){place(X,Y,a);if(k>before)break}
   }
  }
  details.push([name,k+(first&&/화장품 [23]/.test(name)?1:0)])
 }
 if(first){
  info.shops=11
  C.layer('slice')
  window.Showroom199?.attach(C)
  C.layer('slice')
  C.fashion19?.staff199?.(294.7,-42.29,Math.PI,-1)
  for(const dx of [-.385,.385])C.fashion19?.staff199?.(300+dx,15.32,0,0)
 }
 fashion19?.finish(details)
 info.displays=details
 // First-floor fixtures outside the tenancies. Scope in world metres.
 if(first){
  C.layer('slice')
  // Floor-one EAS arrays. Count only doors into leased selling areas
  // and their branch entrances. Exclude the family room and showroom.
  const arrays=info.eas1911=[]
  for(const [X,Z,a,W,k,source] of doors){
   if(source!=='front197'||k!=='open'||X===282.67||Z===-47.6||X===300)continue
   const n=Math.floor((W-.084)/.972+1e-6),pitch=Math.min(1.18,(W-.084)/n)
   const record={X,Z,W,lanes:n,clear:pitch-.064,posts:[]};arrays.push(record)
   for(let j=0;j<=n;j++){
    const [u,v]=at(X-260,18-Z,a,(j-n*.5)*pitch)
    const part=(off,y,w,d,H,col)=>box(...at(u,v,a,0,off),y,w,d,H,col,a)
    part(0,.008,.064,.35,.091,'#454647')
    part(0,.099,.051,.289,.129,'#ACACA9')
    part(0,.228,.012,.251,1.205,glass)
    for(let s of [-1,1]){
     part(s*.133,.218,.045,.021,1.22,'#AAAAA6')
     part(s*.119,.259,.017,.006,1.132,'#9E855E')
    }
    part(0,1.435,.045,.284,.043,'#6C6964')
    part(0,1.478,.044,.197,.015,C.glow('#87E5C3',.71))
    record.posts.push([u+260,18-v])
    ;(C.navBlocks??=[]).push({x:u,y:v,a,w:.064,d:.35,h:1.50,id:'eas1-'+arrays.length+'-'+j,role:'gate',space:'plan'})
   }
  }
  const B=(X,Z,y,w,d,t,c,a=0)=>box(X-260,18-Z,y,w,d,t,c,a)
  const R=(X,Z,y,r,H,c,n=12)=>cyl(X-260,18-Z,y,r,H,c,n)
  const stick=(x,z,y,u,v,t,r,c,n=7)=>C.bar(x-260,18-z,y,u-260,18-v,t,r,c,n)
  const metal='#A88B5E',ivory='#F8F2E7',smoke='#2B2D30',board='#E2DACB',wood='#5B4636',steel='#A6A6A2'
  const tag=(str,X,Z,Y,l,d,a,c=ivory,bg=smoke)=>C.text(str,X-260,18-Z,Y,l,d,a,c,bg)
  // Stacked glass leaves slide into side pockets. Their matrices are re-used by pack11.
  const gates=info.slides199=[],moving=[]
  for(let s of [-1,1]){
   const x=300+s*4.95,z=16.7,a=-s*a90
   gates.push({X:x,Z:z,width:3,axis:'Z',stack:'2+2'})
   const done=markDoor195(x-260,1.3,a)
   for(const j of [-1,1]){
    B(x,z+j*1.49,.01,.19,.024,2.33,smoke)
    for(let k of [0,1]){
     const u=x-s*(.138+.037*k),v=z+j*(.375+k*.75),parts=[]
     function leaf(xx,zz,y,w,d,t,c){
      const o=B(xx,zz,y,w,d,t,c)
      o.userData.articulated=true;parts.push([o,o.position.z])
     }
     leaf(u,v,.018,.014,.746,2.298,glass)
     for(const dy of [-1,1])leaf(u,v+dy*.371,.026,.023,.012,2.299,steel)
     for(const y of [.016,2.28])leaf(u,v,y,.028,.751,.047,smoke)
     leaf(u,v,1.15,.022,.73,.028,metal)
     moving.push({s,j,k,parts})
    }
   }
   B(x,16.7,2.321,.24,3.07,.112,smoke)
   B(x-s*.128,16.7,2.353,.06,.26,.069,'#17191A')
   done();wall(x-260,1.3,a,3,.19,board,2.434)
   C.layer('sign199')
   for(const d of [-1,1]){
    B(x+d*.107,z,2.53,.026,2.63,.37,smoke)
    C.label('passage199.'+s+'.'+d,x-260+d*.124,1.3,2.716,2.53,.324,d*a90,(ctx,W,H)=>{
     ctx.fillStyle=ivory;ctx.textAlign='center';ctx.textBaseline='middle'
     ctx.font='bold '+H*.69+'px Georgia,serif';ctx.fillText('AN’S',W*.257,H*.55)
     ctx.fillStyle=metal;ctx.fillRect(W*.119,H*.882,W*.277,.027*H)
     ctx.font='600 '+H*.60+'px Pretendard,sans-serif';ctx.fillText('백화점',W*.599,H*.54)
    })
   }
   C.layer('slice')
   const wx=x-s*.129
   for(let j=0;j<28;j++)B(wx,19.12+j*.251,.013,.041,.237,3.54,wood)
   for(let dx of [0,.018])B(wx-s*dx,22.45,.092,.041,6.95,.035,metal)
   planter(x-260-s*.87,18-24.58,.98)
  }
  // Two independent sensors with a short hold after the last crossing.
  // C.nav actors use cinema coordinates. The east and west thresholds
  // share the same glass and do not open one another.
  const setOpen=(amount,side=0)=>{
   let open=min(1,max(0,amount))
   for(const g of gates)if(!side||Math.sign(g.X-300)===side)g.open=open
   for(let r of moving)if(!side||side===r.s)for(let [o,t]of r.parts){
    o.position.z=t+open*r.j*(r.k?.77:1.513);o.updateMatrix();o.userData.rewrite?.()
   }
  }
  const sense1911=(dt,actors)=>{
   for(const g of gates){
    const hit=actors.some(a=>Math.abs(a.h||0)<.6&&Math.abs(a.x+260-g.X)<1.65&&Math.abs(18-a.y-g.Z)<1.68)
    g.hold=hit?.76:Math.max(0,(g.hold||0)-dt)
    const goal=g.hold>0||C._alarm199?1:0
    if(g.open!==goal)setOpen(g.open+(goal?dt/.56:-dt/.78),Math.sign(g.X-300))
   }
  }
  C.passages199={setOpen,sense1911};setOpen(0)
  C.hooks.push(dt=>sense1911(dt,C.nav?.actors||[]))
  // 19.10. Inward-facing workstations, public counter towards the south doors.
  const X=300, Z=15.27
  const arc1910=(rad,half,thick,H,Y,col,segments=32)=>{
    const step=2*half/segments, chord=2*rad*Math.tan(step/2)
    for(let k=0;k<segments;k++){
      const a=(k+.5)*step-half
      B(X+rad*sin(a),Z+rad*cos(a),Y,chord+.002,thick,H,col,a)
    }
  }
  arc1910(1.083,2.545,.078,.087,.015,smoke)
  arc1910(1.108,2.545,.078,.804,.098,wood)
  arc1910(1.152,2.545,.012,.021,.124,metal)
  arc1910(1.152,2.545,.012,.018,.86,metal)
  arc1910(1.024,2.545,.34,.061,.909,ivory)
  arc1910(1.176,2.545,.026,.024,.877,'#E4C18C')
  for(let i=-30;i<=30;i++){
   const a=i*.083
   if(abs(a)>.44)B(X+1.153*sin(a),Z+1.153*cos(a),.156,.024,.015,.69,'#927357',a)
  }
  B(X,Z+1.128,.29,.905,.078,.417,'#433528')
  tag('고객안내',X,Z+1.171,.495,.756,.198,0,'#F0D6A8',null)
  B(X,Z+.63,.723,1.5,.42,.055,wood)
  for(const side of [-1,1]){
   const x=X+side*.385
   B(x,Z+.637,.789,.19,.101,.099,metal)
   B(x,Z+.661,.847,.362,.07,.217,smoke,-side*.1)
   B(x,Z+.619,.857,.33,.01,.199,'#547080',-side*.1)
   B(x,Z+.478,.785,.31,.106,.015,smoke)
   R(x,Z-.431,.002,.201,.026,steel)
   R(x,Z-.431,.026,.034,.391,smoke)
   R(x,Z-.431,.411,.188,.064,'#584635')
   B(x,Z-.615,.412,.369,.054,.378,wood)
   B(x,Z-.584,.507,.346,.036,.268,'#907058')
  }
  info.concierge1910={center:[X,Z],diameter:2.4,staff:2,seats:2,front:'+Z'}
  // Existing inner service door now protects the enlarged family room.
  C.layer('sign199')
  B(284.39,15.06,1.44,.055,1.15,.246,smoke)
  tag('수유실',284.423,15.06,1.565,.78,.2,a90)
  C.layer('slice')
  B(280.168,15.59,.025,.568,.80,.341,'#9F795F')
  B(280.168,15.59,.366,.592,.798,.086,'#CCAD91')
  B(279.929,15.59,.45,.112,.80,.462,'#B99278')
  for(const s of [-1,1]) B(280.16,15.59+s*.371,.429,.531,.07,.156,'#BB9476')
  R(280.14,16.024,.021,.035,2.192,metal)
  B(280.151,16.037,2.2,.651,.028,.023,metal)
  for(let k=0;k<8;k++) B(279.94+k*.044,16.037,.233,.046,.031+(k%2)*.038,1.956,k%2?'#DED1BD':'#ECDFCC')
  info.nursing1910={old:2.6*3.75,area:2.6*4.90}

  // Nursing room, sink, chair, changing table.
  B(280.19,18.97,.022,.67,.85,.39,'#A1846D');B(280.19,19.31,.39,.67,.17,.58,'#C3A88E')
  B(280.19,18.904,.401,.638,.617,.094,'#CCB193')
  B(281.54,19.36,.045,1.29,.58,.78,wood);B(281.54,19.358,.83,1.32,.61,.061,cream)
  B(281.54,19.35,.895,1.13,.511,.064,'#F5E6D6')
  B(280.13,16.68,.04,.45,.75,.796,board);R(280.14,16.68,.831,.197,.07,ivory)
  stick(279.985,16.68,.87,279.985,16.68,1.06,.019,steel)
  stick(279.985,16.68,1.06,280.114,16.68,1.06,.019,steel)
  // Discrete wheels, frames, push-bars and seats, against the east wall.
  for(let j=0;j<3;j++){
   const x=283.90,z=16.59+j*1.242,pram=j<2,c=pram?'#765D50':'#32496B'
   for(let k of [-1,1]){
    const v=z+k*.242
    for(let i of [-1,1]){
     const r=!pram&&i===1?.274:.094
     stick(x+i*.267,v-.026,r+.017,x+i*.267,v+.026,r+.017,r,smoke,12)
     stick(x+i*.267,v-.03,r+.017,x+i*.267,v+.03,r+.017,r*.68,steel,12)
     stick(x+i*.268,v,r,x-i*.205,v,.574,.017,steel)
    }
    stick(x+.193,v,.39,x+.37,v,.936,.019,steel)
   }
   stick(x+.37,z-.25,.936,x+.37,z+.25,.936,.023,smoke)
   B(x,z,.438,.522,.477,.064,c);B(x+.2,z,.493,.081,.44,.372,c)
   if(pram){B(x-.224,z,.474,.053,.443,.145,c);B(x+.108,z,.855,.284,.455,.052,c)}
  }
  // Folded wall desk and clean-up closet, B23. Wall-attached stock rack, B24.
  B(268.44,-50.54,.04,.71,2.04,.744,wood);B(268.415,-50.54,.788,.792,2.15,.05,ivory)
  for(let i of [-1,0,1]){
   const v=-50.54+i*.615
   B(268.62,v,.836,.125,.152,.169,steel)
   B(268.58,v,.97,.077,.588,.371,smoke)
   B(268.536,v,.992,.016,.533,.314,'#3F5359')
   B(268.172,v,.847,.173,.38,.027,smoke)
  }
  B(267.63,-50.33,.402,.45,.49,.085,smoke);B(267.39,-50.33,.456,.07,.478,.416,smoke);R(267.64,-50.33,.055,.049,.36,steel)
  B(268.44,-52.327,.03,.6,.936,1.973,board)
  for(let i of [-1,1])B(268.129,-52.327+.229*i,.124,.033,.446,1.83,'#B8B4AC')
  // The round wall narrows beyond Z -51.675. Stop the shelf before
  // the turning pocket instead of carrying a full-depth bay into it.
  info.rack1911=[]
  for(let z of [-49.81,-51.06]){
   info.rack1911.push([331.425,z,.554,1.23])
   for(let j of [-1,1])B(331.425,z+.596*j,.018,.532,.035,1.978,steel)
   for(let k=0;k<4;k++){
    B(331.425,z,.1+.485*k,.554,1.23,.04,'#737C7D')
    for(let j=0;j<3;j++){
     B(331.42,z+.375*(j-1),.141+.485*k,.39,.35,.22+.082*((k+j)%3),['#C09B72','#AE835A','#C8AF8B'][(k+j)%3])
     B(331.62,z+.375*(j-1),.235+.485*k,.01,.115,.053,ivory)
    }
   }
  }
  for(let s of [-1,1]){const x=300+s*32.84
   C.layer('sign199')
   tag(s===-1?'방재센터 · 보안':'전시 준비 · 반입',x,-47.49,1.59,1.12,.174,0)
   C.layer('slice')
  }
 }















 // R19.5 A #18. 7F becomes the clear lower passage. The north lounge
 // sits on the 8F landing and shares its exterior mesh in every view.
 if(f===8)info.sky195=cin11.deck?.sky195?.data
 if(f===8)C.sky195=cin11.deck?.sky195
 // Cove washes continue around both turns, then a 3.6 m linear pendant rhythm
 // in each wing. No physical point lights or per-frame lighting updates.
 if(upper&&!high){
  const panels=false,step=panels?5:4.2
  const open=(x,y)=>ring(x,y)&&!zones.some(([,,p])=>fits(x,y,p))&&!cores.some(([,,,p])=>pip(x,y,p))
  const hallLamp=(x,y,a)=>{
   if(!open(x,y)||!open(...at(x,y,a,1.72))||!open(...at(x,y,a,-1.72)))return
   if(panels)lamps(x,y,3.9,3.9,a,.135,'panels','255,255,255')
   else lamps(x,y,4.89,2.92,a,.145,'linear','255,230,199')
  }
  for(let x of [17.42,62.58])for(let y=57;y>6;y-=step)hallLamp(x,y,a90)
  for(let x=17.6;x<65;x+=step)hallLamp(x,63.8,0)
  for(let x of [27.6,52.4])for(let y of [68,72.8])hallLamp(x,y,a90)
  for(let b of data.bridges){
   const [x,y,u,v]=bounds(b)
   for(let X=x+1.42;X<u-.3;X+=3.6)for(let Y of [y+.26,min(v,y+5)-.26]){
    if(pip(X,Y,b))field(X,Y,2.26,1.65,0,.127)
   }
  }
 }
 if(!upper&&!first)for(let j of [1,-1]){
  for(let y=13.8;y<60.5;y+=4.25)lamps(40-j*22.56,y,5.4,2.94,a90,.144,'linear')
  for(let x=20.2;x<40;x+=4.18)lamps(j>0?x:80-x,63.76,5.16,2.47,0,.141,'linear')
  for(let [x,y]of [[18.44,12.57],[21.44,9.02],[25.48,5.45],[30,3.22],[34.1,2.26]]){
   if(first&&x>33)continue
   const u=j>0?x:80-x;if(southEsc(u,y))continue
   lamps(u,y,4.63,2.56,atan2(u-40,21-y),.125,'linear')
  }
 }
 function southEsc(x,y){return !first&&pip(x,y,esc.find(e=>e[1]==='ESC-S')[3])}
 if(!high&&!first)for(let [x,y] of [[f>=4&&!upper?18.42:16.5,58.15],[f>=4&&!upper?61.58:63.5,58.15],[25.33,64.9],[54.67,64.9],[12.9,26.15],[67.1,26.15]]){
  if((!upper||ring(x,y)&&!zones.some(([,,p])=>fits(x,y,p)))&&!keep(x,y,.68)&&!blocked(x,y,.6)&&!cores.some(([,,,p])=>pip(x,y,p)))planter(x,y,1.13)
 }

 // Build the diffuser and its dark upper housing separately. Both buffers join
 // pack11, with no upward-facing light polygons. The map above remains on the
 // flooring while the physical ceiling fittings are hidden by the section cut.
 C.layer('sliceLid')
 const lens=[],hood=[]
 function coneLamp(x,y,z,lamp){
  const r=lamp?.18:.075,N=lamp?7:5,H0=lamp?.178:.032
  const low=[],high=[]
  for(let j=0;j<N;j++){
   const a=2*PI*j/N,dx=cos(a)*r,dy=sin(a)*r,shape=lamp?.36:1.14
   low.push([x+dx,h+z,-y-dy])
   high.push([x+dx*shape,h+z+H0,-y-dy*shape])
  }
  for(let j=1;j<N-1;j++){
   lens.push(...low[0],...low[j+1],...low[j])
   hood.push(...high[0],...high[j],...high[j+1])
  }
  for(let j=0;j<N;j++){
   const k=(j+1)%N
   hood.push(...low[j],...low[k],...high[k],...low[j],...high[k],...high[j])
  }
  if(lamp)cyl(x,y,z+H0,.013,rise-.35-z-H0,dark,5)
 }
 const neutral=upper?C.glow('#FFFFFF',1):null,warm=upper?C.glow('#FFE6C7',1):null
 for(let [x,y,a,type,tint]of lights){
  if(upper&&(type==='panels'||type==='displayBars'||type==='linear')){
   const W=type==='panels'?.6:type==='linear'?3.6:2,D=type==='panels'?.6:.14,Z=type==='panels'?3.57:2.92
   const lens=tint==='255,255,255'?neutral:warm
   box(x,y,Z,W,D,.05,type==='panels'?'#CFCECB':charcoal,a)
   const m=C.plane(x,y,h+Z-.002,W-.016,D-.018,'D',lens);m.rotation.z=-a
   for(let s of [-1,1])C.plane(...at(x,y,a,0,s*D/2),h+Z+.01,W-.025,.022,a+(s<0?PI:0),lens)
   continue
  }
  if(type==='linear'){
   const z=min(3.27,rise-.71)
   box(x,y,z,3.6,.105,.086,bronze,a)
   box(x,y,z-.018,3.54,.075,.02,lit,a)
   for(let s of [-1,1])C.plane(...at(x,y,a,1.49*s),h+z+.079+(rise-z-.42)/2,.015,rise-z-.42,a,C.mtl(dark))
  }else coneLamp(x,y,type==='downlights'?min(4.35,rise-.49):2.25,type==='pendants')
 }
 for(let [triangles,material]of [[lens,lit],[hood,C.mtl(bronze)]]){
  if(!triangles.length)continue
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(triangles,3))
  geo.computeVertexNormals()
  C.add(new T.Mesh(geo,material))
 }
 if(f>=4&&!upper){
  const title=['마당 라운지','책 정원','디저트 바','노을 바'][f-4]
  for(const [x,y,dir]of info.route195.suspended){
   const a=x===40?-a90:0
   // Both faces and the hanger are batched together by entrySign.
   for(let s of [-1,1]){
    const rot=a+(s>0?PI:0)
    const [px,py]=at(x,y,a,0,s*.043)
    C.entrySign195(C,{x:px,y:py,z:h+2.6625,face:rot,floor:f,name:title,sub:'영화관 지붕 정원 · 카페',color:guide,w:1.29,dir:s>0&&dir!=='↓'?(dir==='→'?'←':'→'):dir,hanger:s<0?rise-3.24:0})
   }
  }
 }
 C.finishEntry195?.()
 C.layer('slice')
 // 19.7 — one lift termination or riser per physical service space.
 // Keep maintenance cabinets, guides and furniture in the same metre grid.
 if(data.plan197){
  const plan=data.plan197
  info.plan197={doors:plan.customerDoors,heads:plan.heads,risers:plan.risers,
   shutters:plan.shutters.map(({id,line,closed})=>({id,segments:line.length-(closed?0:1)})),
   family:plan.accessible}
  C.layer('slice')
  function service197(rect,head,id){
   let [l,s,r,n]=rect
   if(f===11&&s===30)s+=.245
   if(f===16&&s===57.75)s+=.16
   if(f===13&&s===42.05)s+=.16
   const x=(l+r)/2,y=(s+n)/2,w=r-l,d=n-s,H=wallTop18
   const pale=head?'#D0C3AC':'#C5B9A3',edge='#665746',reveal='#8E816D',base='#B1A38F'
   const done=markWall18(x,y,0)
   // Full-height sealed upstand. No false opening on the storey above a lift.
   box(x,y,.016,w-.018,d-.018,H-.066,pale)
   box(x,y,H-.05,w-.01,d-.01,.05,head?'#998975':cap)
   if(head){
    const D=d*.62,W=w*.65
    box(x,y,H,W,D,.011,'#726456')
    box(x,y,H+.011,W-.055,D-.055,.016,'#B1A491')
    for(let j of [-1,1]){
     box(x+j*W*.216,y,H+.027,W*.356,D*.53,.009,'#6B6056')
     for(let k=0;k<6;k++)box(x+j*W*.216,y+D*(k-2.5)*.082,H+.036,W*.36,D*.048,.015,'#AD9D85')
    }
   }
   box(x,y,.02,w-.01,d-.01,.104,base)
   for(const sgn of [-1,1]){
    const Y=y+sgn*(d*.5-.006)
    if(head){
     for(let u of [-1,1])box(x+u*w*.234,Y,.13,.012,.009,H-.185,reveal)
     box(x,Y,1.03,.379,.013,.18,edge)
     C.text('승강로',x,Y+sgn*.009,h+1.12,.324,.119,sgn>0?PI:0,'#F6EFE0',edge)
    }else{
     const face=sgn>0?PI:0
     box(x,Y,.42,w*.655,.009,.56,reveal)
     box(x,Y+sgn*.005,.435,w*.655-.015,.01,.53,base)
     for(let k=0;k<4;k++)box(x,Y+sgn*.012,.764+.042*k,w*.477,.007,.017,edge)
    }
   }
   done()
  }
  // Permanently sealed pockets behind the angled partition and wet cores.
  for(const {polygon:ring} of plan.sealed||[]){
   const [x,y,u,v]=bounds(ring),end=markWall18((x+u)/2,(y+v)/2,0)
   const polygon=new T.Shape(ring.map(([x,y])=>new T.Vector2(x,y)))
   const solid=new T.ExtrudeGeometry(polygon,{depth:wallTop18-.105,steps:1,bevelEnabled:false})
   solid.rotateX(-a90);solid.translate(0,h+.014,0)
   const core=C.add(new T.Mesh(solid,C.mtl('#726559')),true)
   core.name='R19.7 · 설비 코어';end()
  }
  for(const t of plan.heads)service197(t.built,true,t.name)
  for(const t of plan.risers)if(!t.existing)service197(t.bounds,false,t.id)
  if(plan.branch17){
   const {route,invert}=plan.branch17
   for(let j=1;j<route.length;j++){
    const [x,y]=route[j-1],[u,v]=route[j]
    C.bar(x,y,h+invert-.01*(j-1),u,v,h+invert-.01*j,.05,'#918C80',8)
   }
  }
  if(f===11){
   for(const s of [-1,1]){
    for(const [y,x,n] of [[49,17.25,'손님 대기 라운지'],[63.4,12.50,'매점 창가 좌석']]){
     const X=s<0?x:80-x
     box(X,y,2.345,1.506,.101,.272,bronze)
     C.text(n,X,y-.054,h+2.481,1.405,.215,0,cream,bronze)
     for(const dx of [-.588,.588])box(X+dx,y,2.617,.017,.017,wallTop18-2.617,bronze)
    }
   }
  }
 }

 if(f===13){
  const a=-PI/2,x=65.5,y=61.425
  const tag=m=>{m.userData.wallSign197=true;m.userData.door195=true;return m}
  tag(box(x,y,2.45,.096,1.868,.4,walnut))
  for(const q of [-1,1])tag(box(x,y+q*.898,2.85,.026,.026,Math.max(.025,wallTop18-2.85),bronze))
  tag(box(x-.049,y,2.468,.009,1.842,.012,gold))
  let text198=C.text('문화센터 안내·대기',x-.052,y,h+2.65,1.63,.21,a,cream,walnut)
  if(text198?.userData)tag(text198)
  box(x,y,.008,.066,1.81,.004,gold)
 }
 wc13(C,level,h)
 if(f>=2&&f<=10)kiosks195(C,f,h,info)
 if(high){
  C.decorAudit=[]
  const decor=upperDecor13(C,f,data)
  info.fixtures=decor.totalSeats
  if(f===17)info.ember195=decor.ember195
  info.shops=f===16?4:f===17?1:0
  info.pendants+=decor.counters.pendantLamps||0
  upperLid13()
  safeguards13()
  tex.needsUpdate=true
 }
 r19u?.finish(g)

 // R19.9 First-floor ceiling and signs. Plan in metres X/Z. No shared floors modified.
 if(first){
  const p199={"exitSpots":[[300,-60,0],[300,30,180],[266.29,-51.84,54],[281.2,-49.8,0],[277.2,-47.6,0],[281.2,-47.6,0],[266,-31.0,0],[268,-29.5,90],[266,-9,0],[268,-7,90],[270.52,14.64,123.45],[295.05,16.7,-90],[289.65,18.2,180],[291.55,25.2,-90],[333.71,-51.84,-54],[318.8,-49.8,0],[322.8,-47.6,0],[318.8,-47.6,0],[334,-31.0,0],[332,-29.5,-90],[334,-9,0],[332,-7,-90],[329.48,14.64,-123.45],[304.95,16.7,90],[310.35,18.2,-180],[308.45,25.2,90]],"emerg":[[270.01,-46.0],[278.58,-46.0],[287.15,-46.0],[304.28,-46.0],[312.85,-46.0],[321.42,-46.0],[329.99,-46.0],[270.01,-36.34],[329.99,-36.34],[271.15,-26.68],[328.85,-26.68],[270.01,-16.99],[329.99,-16.99],[270.01,-7.33],[329.99,-7.33],[270.01,2.33],[329.99,2.33],[270.01,12.03],[329.99,12.03],[277.49,14.49],[322.51,14.49],[285.01,17.0],[314.99,17.0],[295.71,-46],[300,16],[300,26],[306.95,-7.1],[305.2,-29]],"spray":[[265.45,-49.3],[265.45,-43.14],[265.45,-40.06],[265.45,-27.74],[265.45,-24.66],[265.45,-21.58],[265.45,-18.5],[265.45,-3.1],[265.45,-0.02],[265.45,3.06],[268.53,-52.38],[268.53,-49.3],[268.53,-46.22],[268.53,-43.14],[268.53,-40.06],[268.53,-36.98],[268.53,-33.9],[268.53,-30.82],[268.53,-21.58],[268.53,-18.5],[268.53,-15.42],[268.53,-6.18],[268.53,-3.1],[268.53,-0.02],[268.53,3.06],[268.53,6.14],[268.53,9.22],[271.61,-55.46],[271.61,-52.38],[271.61,-49.3],[271.61,-46.22],[271.61,-43.14],[271.61,-40.06],[271.61,-36.98],[271.61,-33.9],[271.61,-30.82],[271.61,-27.74],[271.61,-24.66],[271.61,-21.58],[271.61,-18.5],[271.61,-15.42],[271.61,-12.34],[271.61,-9.26],[271.61,-6.18],[271.61,-3.1],[271.61,-0.02],[271.61,3.06],[271.61,6.14],[271.61,9.22],[271.61,12.3],[271.61,15.38],[274.69,-55.46],[274.69,-52.38],[274.69,-49.3],[274.69,-46.22],[274.69,-43.14],[274.69,-40.06],[274.69,-36.98],[274.69,-33.9],[274.69,-30.82],[274.69,-27.74],[274.69,-24.66],[274.69,-21.58],[274.69,-18.5],[274.69,-15.42],[274.69,-12.34],[274.69,-9.26],[274.69,-6.18],[274.69,-3.1],[274.69,-0.02],[274.69,3.06],[274.69,6.14],[274.69,9.22],[274.69,12.3],[274.69,15.38],[274.69,18.46],[277.77,-46.22],[277.77,-43.14],[277.77,-40.06],[277.77,-36.98],[277.77,-33.9],[277.77,-30.82],[277.77,-12.34],[277.77,-9.26],[277.77,-6.18],[277.77,-3.1],[277.77,-0.02],[277.77,3.06],[277.77,6.14],[277.77,9.22],[277.77,12.3],[277.77,15.38],[277.77,18.46],[277.77,21.54],[280.85,-46.22],[280.85,-43.14],[280.85,-40.06],[280.85,-36.98],[280.85,-33.9],[280.85,-30.82],[280.85,-27.74],[280.85,-24.66],[280.85,-21.58],[280.85,-18.5],[280.85,-15.42],[280.85,-12.34],[280.85,-9.26],[280.85,-6.18],[280.85,-3.1],[280.85,-0.02],[280.85,3.06],[280.85,6.14],[280.85,9.22],[280.85,12.3],[280.85,15.38],[280.85,18.46],[280.85,21.54],[283.93,-46.22],[283.93,-43.14],[283.93,-40.06],[283.93,-21.58],[283.93,-18.5],[283.93,6.14],[283.93,9.22],[283.93,12.3],[283.93,15.38],[283.93,18.46],[283.93,21.54],[283.93,24.62],[287.01,-58.54],[287.01,-55.46],[287.01,-52.38],[287.01,-49.3],[287.01,-46.22],[287.01,-43.14],[287.01,-40.06],[287.01,-21.58],[287.01,-18.5],[287.01,6.14],[287.01,9.22],[287.01,12.3],[287.01,15.38],[287.01,18.46],[287.01,21.54],[287.01,24.62],[290.09,-58.54],[290.09,-55.46],[290.09,-52.38],[290.09,-49.3],[290.09,-46.22],[290.09,-43.14],[290.09,-40.06],[290.09,-21.58],[290.09,-18.5],[290.09,6.14],[290.09,12.3],[290.09,15.38],[293.17,-58.54],[293.17,-55.46],[293.17,-52.38],[293.17,-49.3],[293.17,-46.22],[293.17,-43.14],[293.17,-40.06],[293.17,-21.58],[293.17,-18.5],[293.17,6.14],[293.17,12.3],[293.17,15.38],[296.25,-58.54],[296.25,-55.46],[296.25,-52.38],[296.25,-49.3],[296.25,-46.22],[296.25,-43.14],[296.25,-40.06],[296.25,-21.58],[296.25,-18.5],[296.25,6.14],[296.25,12.3],[296.25,15.38],[296.25,18.46],[296.25,21.54],[296.25,24.62],[296.25,27.7],[299.33,-58.54],[299.33,-55.46],[299.33,-52.38],[299.33,-49.3],[299.33,-46.22],[299.33,-43.14],[299.33,-40.06],[299.33,-21.58],[299.33,-18.5],[299.33,6.14],[299.33,12.3],[299.33,15.38],[299.33,18.46],[299.33,21.54],[299.33,24.62],[299.33,27.7],[302.41,-58.54],[302.41,-55.46],[302.41,-52.38],[302.41,-49.3],[302.41,-46.22],[302.41,-43.14],[302.41,-40.06],[302.41,-36.98],[302.41,-33.9],[302.41,-30.82],[302.41,-27.74],[302.41,-24.66],[302.41,-21.58],[302.41,-18.5],[302.41,6.14],[302.41,9.22],[302.41,12.3],[302.41,15.38],[302.41,18.46],[302.41,21.54],[302.41,24.62],[302.41,27.7],[305.49,-58.54],[305.49,-55.46],[305.49,-52.38],[305.49,-49.3],[305.49,-46.22],[305.49,-43.14],[305.49,-40.06],[305.49,-36.98],[305.49,-33.9],[305.49,-30.82],[305.49,-27.74],[305.49,-24.66],[305.49,-21.58],[305.49,-18.5],[305.49,6.14],[305.49,9.22],[305.49,12.3],[305.49,15.38],[308.57,-58.54],[308.57,-55.46],[308.57,-52.38],[308.57,-49.3],[308.57,-46.22],[308.57,-43.14],[308.57,-40.06],[308.57,-24.66],[308.57,-21.58],[308.57,-18.5],[308.57,-15.42],[308.57,-12.34],[308.57,-9.26],[308.57,-6.18],[308.57,-3.1],[308.57,-0.02],[308.57,3.06],[308.57,6.14],[308.57,9.22],[308.57,12.3],[308.57,15.38],[311.65,-58.54],[311.65,-55.46],[311.65,-52.38],[311.65,-49.3],[311.65,-46.22],[311.65,-43.14],[311.65,-40.06],[311.65,-36.98],[311.65,-33.9],[311.65,-30.82],[311.65,-27.74],[311.65,-24.66],[311.65,-21.58],[311.65,-18.5],[311.65,-15.42],[311.65,-12.34],[311.65,-9.26],[311.65,-6.18],[311.65,-3.1],[311.65,-0.02],[311.65,3.06],[311.65,6.14],[311.65,9.22],[311.65,12.3],[311.65,15.38],[314.73,-46.22],[314.73,-43.14],[314.73,-40.06],[314.73,-36.98],[314.73,-33.9],[314.73,-30.82],[314.73,-27.74],[314.73,-24.66],[314.73,-21.58],[314.73,-18.5],[314.73,-15.42],[314.73,-12.34],[314.73,-9.26],[314.73,-6.18],[314.73,-3.1],[314.73,-0.02],[314.73,3.06],[314.73,6.14],[314.73,9.22],[314.73,12.3],[314.73,15.38],[314.73,18.46],[314.73,21.54],[314.73,24.62],[317.81,-46.22],[317.81,-36.98],[317.81,-33.9],[317.81,-30.82],[317.81,-27.74],[317.81,-24.66],[317.81,-21.58],[317.81,-18.5],[317.81,-15.42],[317.81,-12.34],[317.81,-9.26],[317.81,-6.18],[317.81,-3.1],[317.81,-0.02],[317.81,3.06],[317.81,6.14],[317.81,9.22],[317.81,12.3],[317.81,15.38],[317.81,18.46],[317.81,21.54],[317.81,24.62],[320.89,-46.22],[320.89,-43.14],[320.89,-40.06],[320.89,-36.98],[320.89,-33.9],[320.89,-30.82],[320.89,-12.34],[320.89,-9.26],[320.89,-6.18],[320.89,-3.1],[320.89,-0.02],[320.89,3.06],[320.89,6.14],[320.89,9.22],[320.89,12.3],[320.89,15.38],[320.89,18.46],[320.89,21.54],[323.97,-46.22],[323.97,-43.14],[323.97,-40.06],[323.97,-36.98],[323.97,-33.9],[323.97,-30.82],[323.97,-12.34],[323.97,-9.26],[323.97,-6.18],[323.97,-3.1],[323.97,-0.02],[323.97,3.06],[323.97,6.14],[323.97,9.22],[323.97,12.3],[323.97,15.38],[323.97,18.46],[327.05,-55.46],[327.05,-52.38],[327.05,-49.3],[327.05,-46.22],[327.05,-43.14],[327.05,-40.06],[327.05,-36.98],[327.05,-33.9],[327.05,-30.82],[327.05,-27.74],[327.05,-24.66],[327.05,-21.58],[327.05,-18.5],[327.05,-15.42],[327.05,-12.34],[327.05,-9.26],[327.05,-6.18],[327.05,-3.1],[327.05,-0.02],[327.05,3.06],[327.05,6.14],[327.05,9.22],[327.05,12.3],[327.05,15.38],[330.13,-52.38],[330.13,-49.3],[330.13,-46.22],[330.13,-43.14],[330.13,-40.06],[330.13,-36.98],[330.13,-33.9],[330.13,-30.82],[330.13,-21.58],[330.13,-18.5],[330.13,-15.42],[330.13,-6.18],[330.13,-3.1],[330.13,-0.02],[330.13,3.06],[330.13,6.14],[330.13,9.22],[330.13,12.3],[333.21,-52.38],[333.21,-49.3],[333.21,-43.14],[333.21,-40.06],[333.21,-27.74],[333.21,-24.66],[333.21,-21.58],[333.21,-18.5],[333.21,-3.1],[333.21,-0.02],[333.21,3.06],[333.21,6.14]],"smoke":[[266.99,-50.84],[266.99,-26.2],[266.99,-20.04],[266.99,-1.56],[266.99,4.6],[273.15,-50.84],[273.15,-44.68],[273.15,-38.52],[273.15,-32.36],[273.15,-26.2],[273.15,-20.04],[273.15,-13.88],[273.15,-7.72],[273.15,-1.56],[273.15,4.6],[273.15,10.76],[273.15,16.92],[279.31,-44.68],[279.31,-38.52],[279.31,-32.36],[279.31,-7.72],[279.31,-1.56],[279.31,4.6],[279.31,10.76],[279.31,16.92],[279.31,23.08],[285.47,-44.68],[285.47,-20.04],[285.47,10.76],[285.47,16.92],[285.47,23.08],[291.63,-57.0],[291.63,-50.84],[291.63,-44.68],[291.63,-20.04],[291.63,10.76],[291.63,16.92],[297.79,-57.0],[297.79,-50.84],[297.79,-44.68],[297.79,-20.04],[297.79,10.76],[297.79,16.92],[297.79,23.08],[297.79,29.24],[303.95,-57.0],[303.95,-50.84],[303.95,-44.68],[303.95,-38.52],[303.95,-32.36],[303.95,-26.2],[303.95,-20.04],[303.95,10.76],[303.95,16.92],[303.95,23.08],[303.95,29.24],[310.11,-57.0],[310.11,-50.84],[310.11,-44.68],[310.11,-20.04],[310.11,-13.88],[310.11,-7.72],[310.11,-1.56],[310.11,4.6],[310.11,10.76],[310.11,16.92],[316.27,-44.68],[316.27,-38.52],[316.27,-32.36],[316.27,-26.2],[316.27,-20.04],[316.27,-13.88],[316.27,-7.72],[316.27,-1.56],[316.27,4.6],[316.27,10.76],[316.27,16.92],[316.27,23.08],[322.43,-44.68],[322.43,-38.52],[322.43,-32.36],[322.43,-7.72],[322.43,-1.56],[322.43,4.6],[322.43,10.76],[322.43,16.92],[328.59,-50.84],[328.59,-44.68],[328.59,-38.52],[328.59,-32.36],[328.59,-26.2],[328.59,-20.04],[328.59,-13.88],[328.59,-7.72],[328.59,-1.56],[328.59,4.6],[328.59,10.76],[334.75,-26.2],[334.75,-20.04],[334.75,-1.56]],"lamp":[[265.28,-26.56],[265.28,-24.76],[265.28,-22.96],[265.28,-21.17],[265.28,-19.33],[265.28,-17.53],[265.49,-4.4],[265.49,-2.61],[265.49,-0.77],[265.49,1.03],[265.7,-42.61],[265.7,-40.19],[267.08,-26.56],[267.08,-24.76],[267.08,-22.96],[267.08,-21.17],[267.08,-19.33],[267.08,-17.53],[267.33,-4.4],[267.33,-2.61],[267.33,-0.77],[267.33,1.03],[267.33,2.83],[267.33,4.63],[267.33,6.42],[268.08,-42.61],[268.08,-40.19],[268.92,-22.96],[268.92,-21.17],[268.92,-19.33],[268.92,-17.53],[268.92,-15.73],[269.13,-4.4],[269.13,-2.61],[269.13,-0.77],[269.13,1.03],[269.13,2.83],[269.13,4.63],[269.13,6.42],[269.13,8.22],[269.13,10.02],[270.51,-42.61],[270.51,-40.19],[270.51,-37.8],[270.51,-35.38],[270.51,-33.0],[270.72,-22.96],[270.72,-21.17],[270.72,-19.33],[270.72,-17.53],[270.72,-15.73],[270.93,-4.4],[270.93,-2.61],[270.93,-0.77],[270.93,1.03],[270.93,2.83],[270.93,4.63],[270.93,6.42],[270.93,8.22],[270.93,10.02],[270.93,11.82],[272.72,-4.4],[272.72,-2.61],[272.72,-0.77],[272.72,1.03],[272.72,2.83],[272.72,4.63],[272.72,6.42],[272.72,8.22],[272.72,10.02],[272.89,-42.61],[272.89,-40.19],[272.89,-37.8],[272.89,-35.38],[272.89,-33.0],[273.35,15.45],[273.35,17.25],[274.52,-4.4],[274.52,-2.61],[274.52,-0.77],[274.52,1.03],[274.52,2.83],[274.52,4.63],[274.52,6.42],[274.52,8.22],[275.15,15.45],[275.15,17.25],[275.15,19.05],[275.32,-42.61],[275.32,-40.19],[275.32,-37.8],[275.32,-35.38],[275.32,-33.0],[276.32,-4.4],[276.32,-2.61],[276.32,-0.77],[276.32,1.03],[276.32,2.83],[276.32,6.42],[276.95,13.66],[276.95,15.45],[276.95,17.25],[276.95,20.85],[278.74,11.82],[278.74,13.66],[278.74,15.45],[278.74,17.25],[278.74,19.05],[278.74,20.85],[280.54,20.85],[280.54,22.64],[280.79,13.28],[280.79,15.66],[280.79,18.09],[282.34,20.85],[282.34,22.64],[282.34,24.44],[283.22,15.66],[283.22,18.09],[283.63,-41.98],[284.14,22.64],[284.14,24.44],[285.93,22.64],[285.93,24.44],[285.93,26.24],[286.06,-41.98],[288.44,-41.98],[290.87,-41.98],[296.38,14.58],[296.38,17.0],[296.38,19.38],[296.38,21.76],[296.38,24.19],[296.38,26.57],[296.38,29.0],[298.81,14.58],[298.81,17.0],[298.81,19.38],[298.81,21.76],[298.81,24.19],[298.81,26.57],[298.81,29.0],[301.19,14.58],[301.19,17.0],[301.19,19.38],[301.19,21.76],[301.19,24.19],[301.19,26.57],[301.19,29.0],[303.62,14.58],[303.62,17.0],[303.62,19.38],[303.62,21.76],[303.62,24.19],[303.62,26.57],[303.62,29.0],[309.13,-41.98],[311.56,-41.98],[313.94,-41.98],[314.02,22.64],[314.02,24.44],[314.02,26.24],[315.82,22.64],[315.82,24.44],[316.37,-41.98],[316.83,15.66],[316.83,18.09],[317.62,20.85],[317.62,22.64],[317.62,24.44],[319.21,13.28],[319.21,15.66],[319.21,18.09],[319.46,20.85],[319.46,22.64],[321.26,11.82],[321.26,13.61],[321.26,15.45],[321.26,17.25],[321.26,19.05],[321.26,20.85],[323.05,13.61],[323.05,15.45],[323.05,17.25],[323.05,20.85],[323.68,-4.44],[323.68,-2.65],[323.68,-0.85],[323.68,0.95],[323.68,2.75],[323.68,6.34],[324.68,-42.61],[324.68,-40.19],[324.68,-37.8],[324.68,-35.38],[324.68,-33.0],[324.85,15.45],[324.85,17.25],[324.85,19.05],[325.48,-4.44],[325.48,-2.65],[325.48,-0.85],[325.48,0.95],[325.48,2.75],[325.48,4.54],[325.48,6.34],[325.48,8.18],[326.65,15.45],[326.65,17.25],[327.11,-42.61],[327.11,-40.19],[327.11,-37.8],[327.11,-35.38],[327.11,-33.0],[327.28,-4.44],[327.28,-2.65],[327.28,-0.85],[327.28,0.95],[327.28,2.75],[327.28,4.54],[327.28,6.34],[327.28,8.18],[327.28,9.98],[329.07,-4.44],[329.07,-2.65],[329.07,-0.85],[329.07,0.95],[329.07,2.75],[329.07,4.54],[329.07,6.34],[329.07,8.18],[329.07,9.98],[329.07,11.77],[329.49,-42.61],[329.49,-40.19],[329.49,-37.8],[329.49,-35.38],[329.49,-33.0],[329.62,-21.17],[329.62,-18.74],[329.62,-16.36],[330.87,-4.44],[330.87,-2.65],[330.87,-0.85],[330.87,0.95],[330.87,2.75],[330.87,4.54],[330.87,6.34],[330.87,8.18],[330.87,9.98],[331.92,-42.61],[331.92,-40.19],[332.0,-18.74],[332.67,-4.44],[332.67,-2.65],[332.67,-0.85],[332.67,0.95],[332.67,2.75],[332.67,4.54],[332.67,6.34],[334.3,-42.61],[334.3,-40.19],[334.42,-25.93],[334.42,-23.55],[334.42,-21.17],[334.42,-18.74],[334.47,-4.44],[334.47,-2.65],[334.47,-0.85],[334.47,0.95]],"linear":[[297.875,-46.55,0],[293.625,-46.55,0],[289.375,-46.55,0],[285.125,-46.55,0],[280.875,-46.55,0],[278.75,-46.55,1],[270.25,-46.55,1],[278.75,-42.3,1],[278.75,-38.05,1],[278.75,-33.8,1],[278.75,-29.55,1],[278.75,-8.3,1],[278.75,-4.05,1],[278.75,0.2,1],[278.75,4.45,1],[278.75,8.7,1],[274.5,-29.55,1],[270.25,-29.55,1],[274.5,-8.3,1],[287.25,12.95,0],[287.25,17.2,0],[291.5,17.2,0],[302.125,-46.55,0],[306.375,-46.55,0],[310.625,-46.55,0],[314.875,-46.55,0],[319.125,-46.55,0],[321.25,-46.55,1],[329.75,-46.55,1],[321.25,-42.3,1],[321.25,-38.05,1],[321.25,-33.8,1],[321.25,-29.55,1],[321.25,-8.3,1],[321.25,-4.05,1],[321.25,0.2,1],[321.25,4.45,1],[321.25,8.7,1],[325.5,-29.55,1],[329.75,-29.55,1],[325.5,-8.3,1],[312.75,12.95,0],[312.75,17.2,0],[308.5,17.2,0]],"cinemaDoors":[[280.24,5.4],[282.5,-31.8],[307.6,-33.05],[282.5,-26],[282.30,-19.45],[282.5,-15.5],[282.5,-6.7],[282.5,2.5]],"grilles":[[299.81,-53.72],[267.24,-52.34],[269.01,-38.5],[269.73,-18.35],[276.21,4.425],[276.51,18.963],[282.35,16.64],[318.35,16.64],[332.23,7.875],[322.3,18.273],[331.57,-21.11],[330.89,-38.5],[333.13,-50.96],[300.61,-41.98],[288.23,-40.6],[313.01,-43.36],[287.71,-53.72],[312.11,-53.72],[300.06,20.43]],"cabinets":[[271.8,-47.553,0.0,0,1],[279.0,-47.494,0.0,0,48],[285.54,-47.494,0.0,1,50],[283.28,-47.494,0.0,0,50],[316.72,-47.494,0.0,0,51],[314.46,-47.494,0.0,1,51],[321.0,-47.494,0.0,0,49],[328.2,-47.553,0.0,0,12],[269.72,-44.706,3.1415927,0,112],[330.28,-44.706,-3.1415927,0,113],[288.32,-40.106,3.1415927,0,-5],[311.68,-40.106,-3.1415927,0,-5],[301.18,-39.894,0.0,0,-5],[280.226,-38.0,1.5707963,0,-5],[282.41,-36.0,-1.5707963,0,-5],[320.006,-36.0,1.5707963,0,-5],[268.98,-30.894,0.0,1,116],[331.02,-30.894,0.0,1,117],[307.51,-26.75,-1.5707963,0,-5],[311.08,-20.09,3.1415927,0,-5],[270.606,-11.25,1.5707963,0,108],[329.394,-11.25,-1.5707963,0,109],[282.41,-12.0,-1.5707963,1,-5],[320.006,-12.0,1.5707963,1,-5],[280.226,-10.0,1.5707963,0,-5],[310.26,-14.2,-1.5707963,0,-5],[269.55,-6.106,3.1415927,1,120],[330.45,-6.106,-3.1415927,1,121],[281.5396,8.0116,-0.861668,0,-5],[318.4604,8.0116,0.861668,0,-5],[316.5222,9.7663,0.6269273,0,-5],[279.4,12.9,-1.5707963,0,130],[283.9916,10.1216,-0.5840187,0,-5],[320.6,12.9,1.5707963,0,131],[284.606,16.0,1.5707963,1,134],[315.394,16.0,-1.5707963,1,135]]}
  const local199=([X,Z])=>[X-260,18-Z], zone199=id=>zones.find(z=>z[3]?.bid===id)?.[2]?.[0]
  const audit199=info.fire199={heads:0,detectors:0,emergency:0,ducts:0,linear:0,spots:0,panels:0,
   cabinets:0,hose:0,bell:0,signs:0,doors:0,low:0,maps:0,boards:0,hanging:0,turns:0,curtains:0,segments:0,cinemaDoors:p199.cinemaDoors.length}
  const movie199=[[20,14],[20,62],[22.5,62],[22.5,58],[32,58],[32,62],[48,62],[48,58],[60,58],[60,14]]
  for(let i=1;i<80;i++)movie199.push([40+20*cos(i*PI/80),14-10*sin(i*PI/80)])
  // C1 has the high, star-lit lobby soffit. B14 is a separate fit-out, carried by the car showroom.
  const level199=(x,y)=>{
   if(x>=20&&x<=60&&y>=4&&y<=58&&pip(x,y,movie199))return y<13?16.4:3.5
   if(x>=20&&x<22.5&&y<=62&&y>58)return 3.5
   if((x>26.3&&x<29.3||x>50.7&&x<53.7)&&y>=65.6&&y<=76.7)return 3.35
   return 3.6
  }
  C.layer('sliceLid')
  // The opening has the same 80 arc edges as the cinema footprint. Keep EV and ESC cut-outs free.
  const ceiling199=new T.Shape(pts(outside)),base199='#EFE9DE'
  function hole199(ring,inset=0){
   const [l,b,r,t]=bounds(ring),cx=(l+r)/2,cy=(b+t)/2
   const path=ring.map(([x,y])=>[x-inset*(x-cx)/(r-l),y-inset*(y-cy)/(t-b)])
   ceiling199.holes.push(new T.Path(pts(path)))
  }
  hole199(movie199)
  hole199(zone199('B13'),.044)
  for(const [k,id,n,p] of cores)if(['ev','esc','shaft','stair'].includes(k))hole199(k==='esc'?lifts18.cut1910([k,id,n,p])[3]:p,.06)
  const cg199=new T.ShapeGeometry(ceiling199)
  cg199.rotateX(-a90);cg199.translate(0,h+3.6,0)
  const coat199=new T.MeshStandardMaterial({color:linear11(base199),metalness:0,roughness:.85,side:T.BackSide})
  C.add(new T.Mesh(cg199,coat199),true)
  const amber199=C.glow('#FFE0B2',.83),warm199=C.glow('#FFEBCE',.89),cool199=C.glow('#F5FAFF',.82)
  const trim199=(p,z,colour)=>{
   const [l,b,r,t]=bounds(p)
   for(let j=0;j<p.length;j++){
    const a=p[j],q=p[(j+1)%p.length],dx=q[0]-a[0],dy=q[1]-a[1],L=hypot(dx,dy)
    if(L<.41)continue
    const side=pip((a[0]+q[0])/2-.06*dy/L,(a[1]+q[1])/2+.06*dx/L,p)?1:-1
    const offset=(u,v,s)=>[u+.07*s*dx/L-.16*side*dy/L,v+.07*s*dy/L+.16*side*dx/L]
    line(offset(...a,1),offset(...q,-1),.043,z-.034,.028,colour)
   }
  }
  for(const id of ['B17','B18']){
   const p=zone199(id),[l,b,r,t]=bounds(p)
   box((l+r)/2,(b+t)/2,3.35,r-l,t-b,.25,base199)
   trim199(p,3.35,amber199)
   field((l+r)/2,(b+t)/2,r-l+.3,t-b,0,.128,false,'255,228,189')
  }
  for(const [k,id,n,p] of cores)if(k==='wc')trim199(p,3.6,amber199)
  for(const id of ['B3','B4','B6'])trim199(zone199(id),3.6,amber199)
  // B2 perimeter slots and warm indirect rail light. The moving handrail meshes stay in their own layer.
  for(const side of [-1,1]){
   for(const [u,y,v,z] of [[19.74,14,19.74,61.75],[19.74,61.75,17.4,62.88],[17.4,62.88,4.38,62.88],[17.24,48.7,8.38,48.7],[12.32,46.2,12.32,32.24],[12.32,32.24,8.4,32.24],[17.1,23.92,17.1,17.2],[17.1,17.2,17.94,7.9],[20.1,6.31,24.1,6.31],[22.5,62.28,39.94,62.28]])
    line([40+side*u,y],[40+side*v,z],.047,3.548,.027,warm199)
   for(const dx of [21.23,24.77])field(40+side*dx,38.5,1.16,15,0,.21,false,'255,222,175')
  }
  // Flush ceiling fittings share indexed r147 meshes. Omit buried top caps.
  const circles199=new Map()
  function recessed199(x,y,z,r,c,n){
   if(!circles199.has(n))circles199.set(n,new T.CircleGeometry(1,n).rotateX(a90))
   const m=new T.Mesh(circles199.get(n),C.mtl(c));m.position.set(x,h+z,-y);m.scale.set(r,1,r);C.add(m)
  }
  const lens199=new T.CylinderGeometry(1,1,1,5)
  lens199.setIndex([...lens199.index.array.slice(0,30),...lens199.index.array.slice(45)])
  lens199.clearGroups()
  const B199=zones.filter(z=>z[3]?.bid)
  for(const [X,Z] of p199.lamp){
   const x=X-260,y=18-Z,id=B199.find(z=>fits(x,y,z[2]))?.[3]?.bid
   const goldLight=['B3','B4','B6'].includes(id),cosmetics=['B5','B7','B8','B9','B10'].includes(id),power=goldLight?.195:cosmetics?.244:.16
   const top=level199(x,y)
   recessed199(x,y,top-.019,.106,goldLight?bronze:chrome,8)
   recessed199(x,y,top-.025,.082,goldLight?amber199:warm199,8)
   field(x,y,3.35,3.27,0,power,false,goldLight?'255,203,144':'255,231,194')
   audit199.spots++
  }
  for(const [X,Z,dir] of p199.linear){
   const x=X-260,y=18-Z,a=dir?a90:0,L=1.8
   box(x,y,2.75,L,.12,.063,steel13,a)
   box(x,y,2.744,L-.043,.096,.012,warm199,a)
   for(const u of [-.67,.67])cyl(...at(x,y,a,u),2.813,.009,3.6-2.813,steel13,5)
   field(x,y,L+2.47,3.27,a,.144,false,'255,229,189')
   audit199.linear++
  }
  for(const side of [-1,1])for(const y of [66.65,71.65]){
   const x=40+side*33.14
   box(x,y,3.567,.63,.63,.03,chrome);box(x,y,3.56,.60,.60,.014,cool199)
   field(x,y,5.25,5.23,0,.14,false,'245,250,255');audit199.panels++
  }
  info.downlights+=audit199.spots;info.linear+=audit199.linear;info.panels=audit199.panels
  tex.needsUpdate=true

  // safeguards13 fittings, using 1F-local mounting heights. Cinema auditoria retain fireKit12.
  C.layer('sliceLid')
  for(const pt of p199.spray){
   const [x,y]=local199(pt),z=level199(x,y)
   recessed199(x,y,z-.009,.041,steel13,6)
   cyl(x,y,z-.065,.027,.057,'#B23A2E',5).geometry=lens199
   audit199.heads++
  }
  for(const pt of p199.smoke){
   const [x,y]=local199(pt),z=level199(x,y)
   cyl(x,y,z-.051,.074,.051,white,7)
   recessed199(x,y,z-.056,.052,graphite13,7)
   audit199.detectors++
  }
  for(const pt of p199.emerg){
   const [x,y]=local199(pt),z=level199(x,y)
   box(x,y,z-.069,.318,.095,.064,steel13)
   box(x,y,z-.081,.27,.054,.012,cool199)
   audit199.emergency++
  }
  const grille199=(x,y,a=0)=>{
   const z=level199(x,y)
   box(x,y,z-.036,.76,.29,.036,graphite13,a)
   for(let i=-3;i<=3;i++)C.plane(...at(x,y,a,0,i*.036),h+z-.04,.698,.019,'D',C.mtl(steel13)).rotation.z=-a
   audit199.ducts++
  }
  for(const pt of p199.grilles)grille199(...local199(pt))
  for(const [x,y,a] of [[18.38,51,a90],[61.62,51,a90],[57.3,29,a90],[22.7,29,a90],[40,64.9],[28.5,1.18],[51.5,1.18],
   [21.28,48,a90],[47,25,a90],[52.5,28,a90],[34,36],[42,49],[48,52,a90],[41,8],[50,7],[53.6,46],[54.8,55.5],[36,54.5]])grille199(x,y,a)
  for(const [k,id,n,p] of cores)if(k==='wc'||k==='vest'){
   const [l,b,r,t]=bounds(p)
   if(pip((l+r)/2,(b+t)/2,p))grille199((l+r)/2,(b+t)/2)
  }
  // dept_b1fire customer-route detail. Use the paired groove and inspection lines without any upright guide in the walk zone.
  for(const sh of data.plan197.shutters){
   for(let j=1;j<sh.line.length;j++){
    const p=sh.line[j-1],r=sh.line[j],x=(p[0]+r[0])/2,y=(p[1]+r[1])/2,
      a=atan2(r[1]-p[1],r[0]-p[0]),L=hypot(r[0]-p[0],r[1]-p[1])
    C.layer('slice')
    panel(x,y,.021+j*.00015,L,.06,'#B9B6B0',a)
    for(const v of [-.045,.045])panel(...at(x,y,a,0,v),.0218+j*.00015,L-.09,.012,graphite13,a)
    C.layer('sliceLid')
    box(x,y,3.314,L-(j===2?.243:0),.24,.282,steel13,a)
    box(x,y,3.301,L-.277,.132,.024,graphite13,a)
    box(x,y,3.282,L-.30,.09,.033,steel13,a)
    for(const u of [-1,1])box(...at(x,y,a,u*(L/2-.36)),3.278,.08,.115,.044,graphite13,a)
    audit199.segments++
   }
   audit199.curtains++
  }
  data.safety18=p199.cabinets
  // The actual cabinet doors, recessed returns, identification and pulls are built by wallCabinets18().
  C.layer('slice')
  for(const [X,Z,a,hydr] of data.safety18){
   audit199.cabinets++
   if(!hydr)continue
   audit199.hose++
   const x=X-260,y=18-Z
   box(...at(x,y,a,-.127,-.042),1.199,.091,.021,.127,chrome,a)
   box(...at(x,y,a,-.127,-.057),1.236,.044,.022,.048,'#B72D27',a)
   C.text('비상벨',...at(x,y,a,-.034,-.05),h+1.267,.083,.036,a,'#FFF8EB','#B72D27')
   audit199.bell++
  }
  for(const [X,Z,a,w,k] of doors)if(k==='fire'){
   for(const side of [-1,1])C.text('방화문',...at(X-260,18-Z,a,.24*w,-side*.045),h+1.58,.313,.092,side>0?a:a+PI,graphite13,white)
   audit199.doors++
  }
  // Low-level evacuation pictograms on the south-facing wall of the C3 egress path.
  for(const [X,Z,a] of [[284,-20.41,0],[294,-20.41,0],[304,-20.41,0]]){
   C.exit(X-260,18-Z,h+.754,a)
   audit199.low++
  }
  C.layer('sign199')
  for(const [X,Z,degrees] of p199.exitSpots){
   const a=degrees*PI/180,[x,y]=at(X-260,18-Z,a,0,-.185)
   const z=abs(Z-16.7)<.01?2.955:2.483
   if(!window.Sign26?.here(C,h+z,x,y)){box(x,y,z,.406,.086,.17,white,a)
   hangExit18(x,y,a,z+.17)}
   C.exit(...at(x,y,a,0,-.048),h+z+.085,a)
   audit199.signs++
  }
  Object.assign(info,{detectors:audit199.detectors,sprinklers:audit199.heads,emergencyLights:audit199.emergency,exits:audit199.signs+audit199.cinemaDoors,smokeVents:audit199.ducts})

  // Directional family from entrySign195, with separate printed faces per tenant and vector arrows.
  const caption199=(g,s,x,y,size,ink,w,align='center')=>{
   g.font='600 '+size+'px Pretendard,"Malgun Gothic",sans-serif'
   g.fillStyle=ink;g.textBaseline='middle';g.textAlign=align;g.fillText(s,x,y,w)
  }
  const arrow199=(g,x,y,d,L,color)=>{
   g.save();g.translate(x,y);g.scale(L*d,L);g.fillStyle=color;g.beginPath()
   for(const [u,v] of [[-1,-.16],[.24,-.16],[-.11,-.54],[.12,-.76],[.89,0],[.12,.76],[-.11,.54],[.24,.16],[-1,.16]])g.lineTo(u,v)
   g.closePath();g.fill();g.restore()
  }
  const skin199='#282B30',iv199='#F4F1EA',br199='#C9AE7C'
  function board199(X,Z,title,direction,ev=false){
   const x=X-260,y=18-Z,W=ev?1.14:title.length>18?2.62:2.12,H=ev?.32:.365,t=ev?2.55:2.4
   C.layer('sign199')
   box(x,y,t,W,.085,H,skin199)
   for(const dz of [0,H-.012])box(x,y,t+dz,W,.095,.012,bronze13)
   for(const side of [-1,1]){
    box(x+side*W*.35,y,t+H,.019,.019,level199(x,y)-t-H,steel13)
    C.label('1F199-'+title+side+direction,x,y-.05*side,h+t+H/2,W-.05,H-.035,side===1?0:PI,(g,w,d)=>{
     g.fillStyle=skin199;g.fillRect(0,0,w,d)
     if(ev){
      caption199(g,'EV',w*.195,d*.5,d*.49,br199,w*.26)
      caption199(g,'엘리베이터',w*.646,d*.5,d*.358,iv199,w*.60)
      return
     }
     g.fillStyle=navy;g.fillRect(0,0,d,d)
     caption199(g,'1F',d/2,d*.51,d*.45,iv199,d*.84)
     const w1=w-1.93*d
     caption199(g,title,d+w1/2,d*.52,d*.415,br199,w1*.933)
     arrow199(g,w-.44*d,d*.5,direction*side,d*.328,iv199)
    })
   }
   if(!ev)audit199.hanging++
  }
  function turn199(X,Z,title,dir,a=0){
   C.layer('slice')
   const W=title.length>18?2.74:2.04
   const m=C.label('turn199.'+title+dir,X-260,18-Z,h+.0266,W,.306,'U',(g,w,t)=>{
    const mid=dir<0?t*.48:w-t*.48
    arrow199(g,mid,t*.5,dir,t*.452,navy)
    caption199(g,title,(w-dir*t)/2,t*.5,t*.67,navy,w-t*1.15)
   })
   m.rotation.z=a;audit199.turns++
  }
  for(const [X,Z,title,dir] of [[277,-30,'VALDREN',-1],[277,-11,'paleyne · ONYVÈRE',-1],[323,-30,'ORLAVIN',1],[323,-11,'HALVIQUE · FERNOLÉ',1]]){
   turn199(X,Z,title,dir)
  }
  // C17 opens east to the main entrance lobby.
  C.label('exit20.arrow',21.43,14.14,h+.006,.78,.55,'U',(g,w,t)=>{
   arrow199(g,w*.5,t*.5,1,t*.59,'#009A44')
  })
  audit199.turns++
  turn199(278.5,9.15,'ONYVÈRE · QUIVELLE',-1,.578)
  turn199(321.5,9.15,'FERNOLÉ · TALVÉO',1,-.578)
  // Draw a registered mini-plan of this section on the wall and freestanding maps.
  function renderMap199(g,x,y,w,d,fromX,fromZ,egress){
   const scale=min(w/74,d/92)
   g.save();g.translate(x+w*.5,y+d*.5);g.scale(scale,scale);g.translate(-40,33)
   const region=(ring,c)=>{
    g.beginPath();for(const [x,y] of ring)g.lineTo(x,-y)
    g.closePath();g.fillStyle=c;g.fill()
   }
   region(data.perimeter199.map(local199),egress?'#EFEFEA':iv199)
   for(const [k,,rings,b] of B199)region(rings[0],k==='showroom'?'#8F7963':b.bid==='B1'?'#DFC79C':'#B8ABA0')
   region(movie199,'#80919C')
   for(const [k,,,ring] of cores)region(ring,k==='esc'?'#B4884A':k==='stair'?'#2E7657':'#635D57')
   if(egress){
    for(const [X,Z] of [...p199.exitSpots,...p199.cinemaDoors]){
     g.fillStyle='#216844';g.fillRect(X-261,Z-19,2,2)
    }
    for(const [X,Z,a,b] of data.safety18)if(b){
     g.fillStyle='#C6443D';g.fillRect(X-261,Z-19,1.85,1.85)
    }
   }
   g.beginPath();g.arc(fromX-260,fromZ-18,2.3,0,2*PI);g.fillStyle='#DB3E2F';g.fill();g.lineWidth=.85;g.strokeStyle=iv199;g.stroke()
   g.restore()
  }
  // standBoard design from dept_park.js. Printed backs show the same floor index.
  C.layer('slice')
  for(const [X,Z] of [[287.8,-45.78],[312.2,-45.78],[302.22,15.27]]){
   const x=X-260,y=18-Z
   box(x,y,.005,.8,.30,.08,charcoal);box(x,y,.08,.94,.06,1.66,bronze13)
   for(const s of [-1,1])C.label('stand199'+X,x,y-s*.036,h+.92,.86,1.6,s===1?0:PI,(g,w,t)=>{
    g.fillStyle='#3A3836';g.fillRect(0,0,w,t)
    caption199(g,'층 안내',w*.5,t*.054,t*.059,iv199,w*.76)
    for(const v of [.103,.512,.908]){g.fillStyle=br199;g.fillRect(w*.09,t*v,w*.82,.006*t)}
    renderMap199(g,w*.11,t*.122,w*.78,t*.37,X,Z,false)
    const tiers=[['RF','옥상 정원'],['17F','전망 레스토랑'],['13F','문화홀'],['7F','식당가'],['1F','명품 · 화장품'],['B1','식품관'],['B2–5','주차장']]
    tiers.forEach(([id,label],n)=>{
     const Y=t*(.547+.054*n)
     if(id==='1F'){g.fillStyle=navy;g.fillRect(w*.08,Y-t*.027,w*.84,t*.054)}
     caption199(g,id,w*.12,Y,t*.034,br199,w*.2,'left')
     caption199(g,label,w*.36,Y,t*.032,iv199,w*.54,'left')
    })
    caption199(g,'1F   현재 위치',w*.5,t*.952,t*.036,br199,w*.72)
   })
   audit199.boards++
  }
  // Printed escape-map symbols fall over an auditorium or a lift car; mount on their closest public return.
  C.layer('sign199')
  for(const [X,Z,a] of [[279.994,-12.57,-a90],[320.006,-12.57,a90],[270.60,-10.48,a90],[329.4,-10.48,-a90]]){
   const x=X-260,y=18-Z
   box(...at(x,y,a,0,-.016),1.365,.62,.033,.47,steel13,a)
   C.label('map199.'+X,...at(x,y,a,0,-.034),h+1.6,.6,.45,a,(g,w,t)=>{
    g.fillStyle='#FBFAF6';g.fillRect(0,0,w,t)
    g.fillStyle='#186449';g.fillRect(0,0,w,t*.19)
    caption199(g,'1F  피난 안내도',w*.5,t*.099,t*.13,'#FFFFFF',w*.91)
    renderMap199(g,w*.024,t*.224,w*.55,t*.731,X,Z,true)
    ;['현 위치','피난구','소화전'].forEach((s,i)=>{
     const color=['#DB3E2F','#216844','#C6443D'][i],y=t*(.373+.222*i)
     g.fillStyle=color;g.fillRect(w*.575,y-4,8,8);caption199(g,s,w*.68,y,t*.102,'#203128',w*.303,'left')
    })
   })
   audit199.maps++
  }

  C.layer("slice")
 }

 wallCabinets18()
 // R19.5 • S15. Local north is +Y; the top of each inlay points into the shop.
 function retailSigns195(list){
  if(!list)return
  const signFront197={"2F-01":[40,65.6,0,2.75,"북쪽 기둥 4개 전면 중앙"],"3F-01":[40,65.6,0,2.75,"북쪽 기둥 4개 전면 중앙"],"4F-01":[40,65.6,0,2.75,"북쪽 기둥 4개 전면 중앙"],"5F-01":[40,65.6,0,2.75,"북쪽 기둥 4개 전면 중앙"],"6F-01":[40,65.6,0,2.75,"북쪽 기둥 4개 전면 중앙"],"2F-06":[44.43,-1.1,-2.97,1.78,"남쪽 에스컬레이터 서단"],"2F-07":[64.94,18.74,-1.806,2.46,"동측 남동 곡면 기둥 사이"],"2F-09":[65.5,50.57,-1.570796,1.79,"동측 북서 기둥열과 면한 짧은 개방부"],"1F-03":[14.5,53.95,1.570796,2.55,"서측 북동 기둥열 중앙"],"1F-04":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"1F-05":[15.03,18.8,1.795,2.46,"서측 남서 곡면 기둥 사이"],"1F-06":[20.548,7.554,2.275,1.55,"삼각 매장 곡면 복도 쪽 짧은 정면"],"1F-09":[64.94,18.74,-1.806,2.46,"동측 남동 곡면 기둥 사이"],"1F-10":[59.505,7.573,-2.275,1.55,"삼각 매장 곡면 복도 쪽 짧은 정면"],"1F-11":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"1F-12":[65.5,53.96,-1.570796,2.55,"동측 북서 기둥열 중앙"],"2F-02":[14.5,53.95,1.570796,2.55,"서측 북동 기둥열 중앙"],"2F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"2F-04":[15.03,18.8,1.795,2.46,"서측 남서 곡면 기둥 사이"],"2F-05":[38.87,-1.46,3.081593,2.38,"남측 중앙 기존 손님 출입구"],"2F-08":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"3F-02":[14.5,53.95,1.570796,2.55,"서측 북동 기둥열 중앙"],"3F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"3F-04":[15.03,18.8,1.795,2.46,"서측 남서 곡면 기둥 사이"],"3F-05":[39.54,-1.476,3.141593,2.63,"남측 중앙 복도, 코어 동쪽"],"3F-06":[44.43,-1.1,-2.97,1.78,"남쪽 에스컬레이터 서단"],"3F-07":[64.94,18.74,-1.806,2.46,"동측 남동 곡면 기둥 사이"],"3F-08":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"3F-09":[65.5,53.96,-1.570796,2.55,"동측 북서 기둥열 중앙"],"4F-02":[14.5,53.95,1.570796,2.55,"서측 북동 기둥열 중앙"],"4F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"4F-04":[15.03,18.8,1.795,2.46,"서측 남서 곡면 기둥 사이"],"4F-05":[39.54,-1.476,3.141593,2.63,"남측 중앙 복도, 코어 동쪽"],"4F-06":[44.43,-1.1,-2.97,1.78,"남쪽 에스컬레이터 서단"],"4F-07":[64.94,18.74,-1.806,2.46,"동측 남동 곡면 기둥 사이"],"4F-08":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"4F-09":[65.5,53.96,-1.570796,2.55,"동측 북서 기둥열 중앙"],"5F-02":[14.5,53.95,1.570796,2.55,"서측 북동 기둥열 중앙"],"5F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"5F-04":[15.03,18.8,1.795,2.46,"서측 남서 곡면 기둥 사이"],"5F-05":[39.54,-1.476,3.141593,2.63,"남측 중앙 복도, 코어 동쪽"],"5F-06":[44.43,-1.1,-2.97,1.78,"남쪽 에스컬레이터 서단"],"5F-07":[64.94,18.74,-1.806,2.46,"동측 남동 곡면 기둥 사이"],"5F-08":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"5F-09":[65.5,53.96,-1.570796,2.55,"동측 북서 기둥열 중앙"],"6F-02":[14.5,53.95,1.570796,2.55,"서측 북동 기둥열 중앙"],"6F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"6F-04":[15.03,18.8,1.795,2.46,"서측 남서 곡면 기둥 사이"],"6F-06":[44.43,-1.1,-2.97,1.78,"남쪽 에스컬레이터 서단"],"6F-07":[64.94,18.74,-1.806,2.46,"동측 남동 곡면 기둥 사이"],"6F-08":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"6F-09":[65.5,53.96,-1.570796,2.55,"동측 북서 기둥열 중앙"],"8F-02":[14.5,53.95,1.5707963267948966,2.51,"기둥 보행로 정면 중앙 · 기존 측문 보조"],"8F-07":[65.5,53.95,-1.5707963267948966,2.51,"기둥 보행로 정면 중앙 · 기존 측문 보조"],"8F-04":[15.921,15.66,1.924,2.62,"중정 곡면 기둥 사이 정면 · 기존 측문 보조"],"8F-05":[64.079,15.66,-1.924,2.62,"중정 곡면 기둥 사이 정면 · 기존 측문 보조"],"9F-02":[14.5,53.95,1.5707963267948966,2.51,"기둥 보행로 정면 중앙 · 기존 측문 보조"],"9F-07":[65.5,53.95,-1.5707963267948966,2.51,"기둥 보행로 정면 중앙 · 기존 측문 보조"],"9F-04":[15.41,17.3,1.862,2.62,"중정 곡면 기둥 사이 정면 · 기존 측문 보조"],"9F-05":[64.59,17.3,-1.862,2.62,"중정 곡면 기둥 사이 정면 · 기존 측문 보조"],"10F-02":[14.5,53.95,1.5707963267948966,2.51,"기둥 보행로 정면 중앙 · 기존 측문 보조"],"10F-05":[65.5,53.95,-1.5707963267948966,2.51,"기둥 보행로 정면 중앙 · 기존 측문 보조"],"7F-02":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"7F-09":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"8F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"8F-06":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"9F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"9F-06":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"10F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"10F-04":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"1F-07":[24.32,3.95,2.3175926535897933,1.72,"고객센터 · 수유실 공용 정면"],"11F-05":[14.5,47.5,1.5707963267948966,1.78,"북측 복도 · 매점과 대기 좌석"],"11F-08":[65.5,47.5,-1.5707963267948966,1.78,"북측 복도 · 매점과 대기 좌석"],"16F-02":[16.26,60.5,3.141592653589793,1.63,"전망층 복도"],"16F-03":[63.02,60.5,3.141592653589793,1.53,"전망층 복도"],"16F-04":[64.62,60.5,3.141592653589793,1.53,"전망층 복도"]},returnSigns197={"1F-03":[11.25,49,0,1.46],"1F-05":[11.26,24,3.141592653589793,1.66],"1F-09":[68.74,24,3.141592653589793,1.66],"1F-12":[68.75,49,0,1.46],"2F-01":[32.0,67.57,-1.5707963267948966,1.83],"2F-02":[11.25,49,0,1.72],"2F-07":[68.74,24,3.141592653589793,1.79],"2F-09":[68.75,49,0,1.79],"1F-04":[6,46,3.141592653589793,1.8],"1F-11":[74,46,3.141592653589793,1.8],"2F-03":[6,46,3.141592653589793,1.8],"2F-08":[74,46,3.141592653589793,1.8],"2F-05":[25.6,1.44,1.5707963267948966,1.72],"3F-03":[6,46,3.141592653589793,1.8],"3F-08":[74,46,3.141592653589793,1.8],"3F-05":[25.6,1.88,1.5707963267948966,1.72],"4F-03":[6,46,3.141592653589793,1.8],"4F-08":[74,46,3.141592653589793,1.8],"4F-05":[25.6,1.88,1.5707963267948966,1.72],"5F-03":[6,46,3.141592653589793,1.8],"5F-08":[74,46,3.141592653589793,1.8],"5F-05":[25.6,1.88,1.5707963267948966,1.72],"6F-03":[6,46,3.141592653589793,1.8],"6F-08":[74,46,3.141592653589793,1.8],"6F-05":[25.6,1.88,1.5707963267948966,1.72],"7F-02":[6.88,46,3.141592653589793,1.68],"7F-09":[73.12,46,3.141592653589793,1.68],"8F-03":[6,46,3.141592653589793,1.8],"8F-06":[74,46,3.141592653589793,1.8],"9F-03":[6,46,3.141592653589793,1.8],"9F-06":[74,46,3.141592653589793,1.8],"10F-03":[6,46,3.141592653589793,1.8],"10F-04":[74,46,3.141592653589793,1.8],"7F-01":[11.25,49,0.0,1.88],"7F-10":[68.75,49,0.0,1.88],"7F-03":[11.26,24,3.141592653589793,1.88],"7F-08":[68.74,24,3.141592653589793,1.88]}
  const standards1971={"1F-03":[0.15,2.55,9.87,11.24996,48.929,0.000407,64,0.1],"1F-04":[0.18,1.78,3.0,4.75,46.071,3.141593,69,0.1],"1F-05":[0.18,2.46,14.165,11.26,24.071,3.141593,81,0.1],"1F-06":[0.18,1.01,1.688,15.728703,5.139256,-2.530593,83,0.1],"1F-09":[0.18,2.46,13.786,68.74,24.071,3.141593,96,0.1],"1F-10":[0.18,0.824,1.378,64.263021,5.141554,2.531593,98,0.1],"1F-11":[0.15,1.78,3.0,72.75,46.071,3.141593,104,0.1],"1F-12":[0.15,2.55,9.89,68.74996,48.929,0.000407,108,0.1],"2F-01":[0.15,2.75,16.0,31.929031,68.82002,-1.570593,57,0.1],"2F-02":[0.15,2.55,9.87,9.99996,48.929336,0.000407,65,0.1],"2F-03":[0.15,1.78,3.0,4.75,46.071,3.141593,70,0.1],"2F-04":[0.15,2.46,18.115,12.51,24.071,3.141593,82,0.1],"2F-05":[0.15,2.38,9.136,25.569831,3.083775,2.546,20,0.1],"2F-06":[0.15,1.78,17.495,63.896,2.715433,2.404593,112,0.1],"2F-07":[0.15,2.46,17.998,67.49,24.071,3.141593,118,0.1],"2F-08":[0.15,1.78,3.0,72.75,46.071,3.141593,126,0.1],"2F-09":[0.15,1.79,3.13,67.49996,48.929336,0.000407,128,0.1],"3F-01":[0.3,2.75,16.0,31.929031,68.819986,-1.570593,28,0.1],"3F-02":[0.3,2.55,9.87,10.000029,48.929336,0.000407,35,0.1],"3F-03":[0.3,1.78,3.0,4.75,46.071,3.141593,39,0.1],"3F-04":[0.3,2.46,18.115,12.51,24.071,3.141593,51,0.1],"3F-05":[0.3,2.63,9.13,26.95,-0.229,3.141593,202,0.2],"3F-06":[0.3,1.78,17.495,62.001521,-2.129777,-2.473,64,0.2],"3F-07":[0.3,2.46,17.998,67.49,24.071,3.141593,71,0.1],"3F-08":[0.3,1.78,3.0,72.75,46.071,3.141593,79,0.1],"3F-09":[0.3,2.55,9.89,67.500029,48.929336,0.000407,84,0.1],"4F-01":[0.3,2.75,16.0,31.929031,68.819986,-1.570593,28,0.1],"4F-02":[0.3,2.55,9.87,10.000029,48.929336,0.000407,35,0.1],"4F-03":[0.3,1.78,3.0,4.75,46.071,3.141593,39,0.1],"4F-04":[0.3,2.46,18.115,12.51,24.071,3.141593,51,0.1],"4F-05":[0.3,2.63,9.13,26.95,-0.229,3.141593,202,0.2],"4F-06":[0.3,1.78,17.495,62.001521,-2.129777,-2.473,64,0.2],"4F-07":[0.3,2.46,17.998,67.49,24.071,3.141593,71,0.1],"4F-08":[0.3,1.78,3.0,72.75,46.071,3.141593,79,0.1],"4F-09":[0.3,2.55,9.89,67.500029,48.929336,0.000407,84,0.1],"5F-01":[0.3,2.75,16.0,31.929031,68.819986,-1.570593,28,0.1],"5F-02":[0.3,2.55,9.87,10.000029,48.929336,0.000407,35,0.1],"5F-03":[0.3,1.78,3.0,4.75,46.071,3.141593,39,0.1],"5F-04":[0.3,2.46,18.115,12.51,24.071,3.141593,51,0.1],"5F-05":[0.3,2.63,9.13,26.95,-0.229,3.141593,202,0.2],"5F-06":[0.3,1.78,17.495,62.001521,-2.129777,-2.473,64,0.2],"5F-07":[0.3,2.46,17.998,67.49,24.071,3.141593,71,0.1],"5F-08":[0.3,1.78,3.0,72.75,46.071,3.141593,79,0.1],"5F-09":[0.3,2.55,9.89,67.500029,48.929336,0.000407,84,0.1],"6F-01":[0.3,2.75,16.0,31.929031,68.819986,-1.570593,40,0.1],"6F-02":[0.3,2.55,9.87,10.000029,48.929336,0.000407,47,0.1],"6F-03":[0.3,1.78,3.0,4.75,46.071,3.141593,51,0.1],"6F-04":[0.3,2.46,18.115,12.51,24.071,3.141593,59,0.1],"6F-06":[0.3,1.78,17.495,43.361241,-1.190641,-3.018593,75,0.1],"6F-07":[0.3,2.46,17.998,67.49,24.071,3.141593,85,0.1],"6F-08":[0.3,1.78,3.0,72.75,46.071,3.141593,93,0.1],"6F-09":[0.3,2.55,9.89,67.500029,48.929336,0.000407,98,0.1],"7F-01":[0.3,2.03,9.87,9.99996,48.929336,0.000407,66,0.1],"7F-02":[0.3,1.78,3.0,5.55,46.071,3.141593,312,0.1],"7F-03":[0.3,2.03,9.285,12.51,24.071,3.141593,79,0.1],"7F-04":[0.3,2.03,9.317,19.66694,8.752412,2.211,35,0.1],"7F-05":[0.3,2.03,9.13,34.670895,-4.427514,1.570593,225,0.1],"7F-06":[0.3,2.03,16.979,59.013931,7.138587,-2.312,31,0.1],"7F-07":[0.3,2.03,9.309,62.661705,12.512168,-2.041,27,0.1],"7F-08":[0.3,2.03,9.137,67.49,24.071,3.141593,104,0.1],"7F-09":[0.3,1.78,3.0,74.45,46.071,3.141593,112,0.1],"7F-10":[0.3,2.03,9.89,67.49996,48.929336,0.000407,118,0.1],"8F-01":[0.25,2.03,3.694,6.273596,67.993064,-0.522036,231,0.1],"8F-02":[0.25,2.51,9.87,10.000029,48.929336,0.000407,25,0.1],"8F-03":[0.25,1.78,3.0,4.75,46.071,3.141593,29,0.1],"8F-04":[0.25,2.62,18.302,12.51,24.071,3.141593,37,0.1],"8F-05":[0.25,2.62,18.148,67.49,24.071,3.141593,46,0.1],"8F-06":[0.25,1.78,3.0,72.75,46.071,3.141593,54,0.1],"8F-07":[0.25,2.51,9.89,67.500029,48.929336,0.000407,59,0.1],"8F-08":[0.25,2.03,4.215,73.87916,66.844497,0.24468,234,0.1],"9F-01":[0.25,2.03,3.694,6.273596,67.993064,-0.522036,223,0.1],"9F-02":[0.25,2.51,9.87,10.000029,48.929336,0.000407,24,0.1],"9F-03":[0.25,1.78,3.0,4.75,46.071,3.141593,28,0.1],"9F-04":[0.25,2.62,8.615,12.51,24.071,3.141593,36,0.1],"9F-05":[0.25,2.62,8.618,69.967971,24.07103,-3.141185,170,0.1],"9F-06":[0.25,1.78,3.0,72.75,46.071,3.141593,44,0.1],"9F-07":[0.25,2.51,9.89,67.500029,48.929336,0.000407,49,0.1],"9F-08":[0.25,2.03,4.215,73.87916,66.844497,0.24468,226,0.1],"10F-01":[0.25,2.03,3.694,6.273596,67.993064,-0.522036,215,0.1],"10F-02":[0.25,2.51,9.87,10.000029,48.929336,0.000407,24,0.1],"10F-03":[0.25,1.78,3.0,4.75,46.071,3.141593,28,0.1],"10F-04":[0.25,1.78,3.0,72.75,46.071,3.141593,39,0.1],"10F-05":[0.25,2.51,9.89,67.500029,48.929336,0.000407,44,0.1],"10F-06":[0.3,2.03,4.215,73.87916,66.844497,0.24468,218,0.1],"16F-01":[0.3,1.63,16.0,36.948,65.529,0.0,132,0.1],"16F-02":[0.3,1.63,5.5,12.825,62.671,3.141593,29,0.1],"16F-03":[0.3,1.53,13.195,73.201396,60.883031,-2.906323,32,0.1],"16F-04":[0.3,1.53,5.5,67.175,62.671,3.141593,34,0.1],"17F-02":[0.3,1.63,3.0,15.607,65.529,0.0,1,0.1],"17F-01":[0.15,1.63,16.0,43.1,65.529,0.0,6,0.1],"1F-07":[0.2,1.72,2.9,18.40102944943769,-0.08819051499645245,0.724,90,0.1],"11F-05":[0.3,1.78,3,7.46,46.071,3.141592653589793,31,0.1],"11F-08":[0.3,1.78,3,72.54,46.071,3.141592653589793,34,0.1]}
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),atlas=new T.CanvasTexture(canvas);atlas.encoding=T.sRGBEncoding;atlas.anisotropy=4
  const mat=new T.MeshBasicMaterial({map:atlas,alphaTest:.16,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-.25,polygonOffsetUnits:-2})
  const ivory='#F4F0E8',brown='#5B3F2A',coal='#2B2A28',brass='#B89B6A',pale='#C9A577',wood='#8A6A4C'
  const builtPiers197=occupied.filter(([x,y,r])=>r===.47)
  const realWalls197=edges.filter(e=>e[3]>.085).map(([X,Z,a,L])=>[...PLAN.local(X,h,Z).slice(0,2),a,L])
  const fixedSoffits197=[]
  const cladding197=realWalls197.slice()
  for(const [kind,id,,poly] of cores)if(kind==='wc'&&id==='SW'){
   poly.forEach(([x,y],i)=>{
    const [u,v]=poly[(i+1)%poly.length]
    cladding197.push([(x+u)*.5,(y+v)*.5,Math.atan2(v-y,u-x),hypot(v-y,u-x)])
   })
  }
  const sidePier197={"7F-04":[19.61,8.71,2.211,1.206],"7F-05":[34.6,-2.907,1.570796,1.75],"7F-06":[47.426,-0.384,3.45,1.548],"7F-07":[62.725,12.48,-2.041,1.403],"16F-01":[36.948,65.6,0,1.607],"16F-02":[12.825,62.6,3.141592653589793,1.607],"16F-03":[73.218,60.814,-2.906,1.607],"16F-04":[67.175,62.6,3.141592653589793,1.607],"17F-01":[43.1,65.6,0,1.607],"17F-02":[14.357,65.6,0,1.607],"8F-01":[6.309000,68.054608,-0.522036,1.53],"8F-08":[73.862,66.913,0.245,1.687],"9F-01":[6.309000,68.054608,-0.522036,1.53],"9F-08":[73.862,66.913,0.245,1.687],"10F-01":[6.309000,68.054608,-0.522036,1.53],"10F-06":[73.862,66.913,0.245,1.687]}
  const bladeFrame197=(f>=3&&f<=8)||f===16||f===17,round=f===7,lux=f<=2||f>=16,ch=f===6
  const audit=C.retailSigns195=[]
  function inkBounds1971(x,y,w,t){
   // Read the actual glyph silhouette, not the em-box or the ligature metrics.
   const data=ctx.getImageData(x,y,w,t).data
   let first=t,last=-1
   for(let j=0;j<t;j++){
    const end=(j+1)*w*4
    for(let k=j*w*4+3;k<end;k+=4)if(data[k]>=128){first=min(first,j);last=j;break}
   }
   if(last<first)return null
   return [first,last+1,last-first+1]
  }
  function glyph(s,x,y,H,W,col,wide=false,lit=false){
   const g=ctx;g.save();g.translate(x,y)
   g.font=(lit?'600 ':'700 ')+'96px '+(lux&&/^[A-Z]/.test(s)?'Georgia,':'')+'Pretendard,sans-serif'
   const q=g.measureText(s),up=q.actualBoundingBoxAscent||76,down=q.actualBoundingBoxDescent||3
   const sp=wide?18:lit?4:0,m=g.measureText(s).width+sp*(s.length-1),sy=H/(up+down)
   g.scale(Math.min(W/m,sy),sy);g.translate(-m/2,(up-down)/2)
   function draw(y,c){
    g.fillStyle=c;let at=0
    for(const v of s){g.fillText(v,at,y);at+=g.measureText(v).width+sp}
   }
   if(lit){
    g.shadowBlur=5;g.shadowColor='rgba(255,226,181,.20)'
    // Shadow stays below 50% opacity and is excluded from ink bounds.
    const grad=g.createLinearGradient(0,-up,0,down)
    grad.addColorStop(0,ivory);grad.addColorStop(.19,col);grad.addColorStop(.54,col);grad.addColorStop(.61,'#FFE2B5');grad.addColorStop(.72,col);grad.addColorStop(1,col)
    draw(0,grad)
   }else draw(0,col)
   g.restore()
  }
  // Small enamel emblems follow the marks in retail/매장_브랜드표.
  function mark(m,x,y,r,col){
   const g=ctx;g.save();g.translate(x,y);g.scale(r,r)
   g.fillStyle=g.strokeStyle=col;g.lineWidth=.106;g.lineCap=g.lineJoin='round'
   const e=(x,y,r,t=r,fill=false)=>{g.beginPath();g.ellipse(x,y,r,t,0,0,PI*2);if(fill)g.fill();else g.stroke()}
   const l=(...v)=>{g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.stroke()}
   const arc=(x,y,r,i,j)=>{g.beginPath();g.arc(x,y,r,i,j);g.stroke()}
   if(/꽃잎/.test(m)){for(let i=0;i<5;i++){e(0,-.42,.23,.34);g.rotate(PI*.4)}}
   else if(/육각/.test(m)){l(-.76,0,-.38,-.64,.38,-.64,.76,0,.38,.64,-.38,.64,-.76,0);l(-.38,-.64,.38,.64,-.38,.64,.38,-.64)}
   else if(/마름모/.test(m)){l(0,-.84,.65,0,0,.84,-.65,0,0,-.84);if(m.includes('V'))l(-.29,-.21,0,.37,.29,-.21)}
   else if(/도토리|집|아치|성문|손잡이/.test(m)){arc(0,-.09,.57,PI,2*PI);l(-.57,-.09,-.57,.68,.57,.68,.57,-.09);e(0,.05,.09,.09,true)}
   else if(/발바닥|점 세|동그라미 세|구름|점 3/.test(m)){e(-.43,-.18,.29);e(.43,-.18,.29);e(0,.28,.38)}
   else if(/나뭇결|선 두|막대|사선 막대|바늘땀/.test(m)){for(let i of [-.38,.06,.50])l(i-.15,.59,i+.13,-.59)}
   else if(/잎|물방울|쌈|초승달/.test(m)){g.beginPath();g.moveTo(-.49,.68);g.bezierCurveTo(-.8,-.32,.19,-.41,.51,-.76);g.bezierCurveTo(.68,.05,.54,.53,-.49,.68);g.stroke();l(-.55,.74,.13,-.21)}
   else if(/겹친|겹침|매듭|토끼|두 알|귀/.test(m)){e(-.3,0,.42,.52);e(.3,0,.42,.52)}
   else if(/원 안 바늘|동그라미 안/.test(m)){e(0,0,.72);l(-.31,.15,0,0,.12,-.54)}
   else if(/그릇|찻잔|가마솥|찜통/.test(m)){arc(0,-.11,.72,0,PI);l(-.73,-.11,.73,-.11);for(const x of [-.23,0,.23])l(x,-.35,x+.08,-.63)}
   else if(/봉우리|능선|삼각|나무|화살촉/.test(m)){l(-.77,.53,0,-.72,.78,.53,-.77,.53);e(0,.14,.11)}
   else if(/네모|문양/.test(m)){g.strokeRect(-.49,-.49,.98,.98);e(0,0,.69)}
   else if(/긴 타원/.test(m)){e(0,0,.78,.43)}
   else if(/사선|리본|옷깃|고리|책/.test(m)){l(-.7,-.5,0,.51,.7,-.5);l(-.7,-.12,0,.78,.7,-.12)}
   else {e(0,0,.72);if(/이중|테|두 겹|조리개/.test(m))e(0,0,.49);else l(-.55,.32,.55,-.32)}
   g.restore()
  }
  function rect(x,y,w,d,r,c,border,b=.01){
   ctx.beginPath();ctx.roundRect(x,y,w,d,r);ctx.fillStyle=c;ctx.fill()
   if(border){ctx.lineWidth=b;ctx.strokeStyle=border;ctx.stroke()}
  }
  C.layer('slice')
  const farBlank=new T.BufferGeometry();farBlank.setAttribute('position',new T.Float32BufferAttribute([],3));farBlank.setAttribute('normal',new T.Float32BufferAttribute([],3));farBlank.setIndex([])
  let bladeShape
  if(bladeFrame197){
   const path=new T.Shape(),r=round?.225:ch?.08:.002,s=.225
   path.moveTo(-s+r,-s);path.lineTo(s-r,-s);path.absarc(s-r,-s+r,r,-PI/2,0,false)
   path.lineTo(s,s-r);path.absarc(s-r,s-r,r,0,PI/2,false)
   path.lineTo(-s+r,s);path.absarc(-s+r,s-r,r,PI/2,PI,false)
   path.lineTo(-s,-s+r);path.absarc(-s+r,-s+r,r,PI,1.5*PI,false)
   bladeShape=round||ch?new T.ExtrudeGeometry(path,{depth:round?.04:.05,bevelEnabled:false,curveSegments:round?3:2}).translate(0,0,round?-.02:-.025):new T.BoxGeometry(.45,.45,.05)
  }
  for(let j=0;j<list.length;j++){
   const [name,fg,markName,x,y,a,w,side,large,fire,key]=list[j],cafe=key.endsWith('-W')
   const blade=bladeFrame197&&!cafe&&key!=='17F-01'
   const anchor=large&&f>=3&&f<=6&&!cafe,food=round||cafe,base=lux?(f<3?2.8:2.6):food?2.6:anchor?3:2.8
   const rule=standards1971[key]
   const ht=rule?rule[0]:.22,W=lux?(f<3?1.6:1.4):anchor?2.6:1.8
   const title=name==='NOCTA'?ivory:food||f===8||f===10?wood:brass,shade=round?wood:ch?ivory:f===8||f===10?pale:coal
   const iw=cafe?3.6:lux?(f<=2?.6:.5):food?w:ch?.8:Math.min(.9,w-.4),ih=lux?iw:ch?.4:.3
   const L=680*(j%3),U=256*Math.floor(j/3)
   ctx.save();ctx.translate(L,U)
   glyph(name,338,53,85,649,title,f<=2,true)
   const ink1971=inkBounds1971(L,U,676,105)||[10,96,86]
   const letterH1971=ht*(ink1971[2]+2)/ink1971[2]
   let stripUV1971=[109,247],stripRows1971=0
   if(blade){
    rect(5,110,138,138,round?69:ch?24:1,shade,brass,3)
    mark(markName,74,180,65,fg)
    const paleMark=shade===coal||round
    if(paleMark){ctx.save();ctx.globalAlpha=.40;mark(markName,74,180,65,ivory);ctx.restore()}
   }
   if(!cafe){
    const ground=ch?'#EEE9DD':lux?'#DDD0BA':'#D8CEBA'
    const pigment=ch?fg:lux?'#584332':'#3B3530'
    glyph(name,455,178,82.8,353,pigment)
    const a0=inkBounds1971(L+267,U+106,385,146)||[31,114,83]
    stripRows1971=a0[2]
    const mid=106+(a0[0]+a0[1])*.5,half=stripRows1971*.30/.18*.5
    stripUV1971=[mid-half,mid+half]
    ctx.save();ctx.globalCompositeOperation='destination-over'
    rect(154,mid-half,506,half*2,ch?17:2,ground,'#AB8F66',4)
    ctx.restore()
    ctx.strokeStyle='#987855';ctx.lineWidth=2
    ctx.beginPath();ctx.moveTo(262,132);ctx.lineTo(262,224);ctx.stroke()
    mark(markName,210,179,39,fg)

   }else if(lux){
    ctx.beginPath();ctx.arc(227,178,68,0,2*PI);ctx.lineWidth=2;ctx.strokeStyle=brass;ctx.stroke()
    ctx.globalAlpha=f<=2?.66:1;mark(markName,227,178,63,f<=2?fg:brass);ctx.globalAlpha=1
   }else{
    rect(154,109,506,138,ch?32:1,food?'#C9A577':ch?ivory:'#D6C9B7')
    if(ch)mark(markName,200,179,42,fg)
    glyph(name,ch?440:407,178,138*(ch?.15:.12)/ih,ch?399:457,food||f===8||f===10?brown:ch?fg:coal)
   }
   ctx.restore()
   const tag={x,y,a,cx:x+sin(a),cy:y-cos(a)}
   const fix=o=>{o.userData.wall18=tag;o.userData.header195=true;o.userData.farGeo=farBlank;return o}
   function label(px,py,z,X,Y,rot,l,b,r,t,tint=1){
    const m=C.plane(px,py,h+z,X,Y,rot,mat)
    m.geometry=m.geometry.clone();const uv=m.geometry.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,(L+l+(r-l)*uv.getX(i))/2048,1-(U+t+(b-t)*uv.getY(i))/1024)
    if(rot==='U')m.rotation.z=a
    else fix(m)
    if(tint!==1){m.material=mat.clone();m.material.color.setScalar(tint)}
    return m
   }
   const display197=signFront197[key]
   const link198=display197?.[4]==='복도 전면 · 북측 공유 입구'
   function linkInlay198(){
    // The principal threshold opens to the column aisle. No new post,
    // merchandiser or panel takes floor space on the escalator landing.
    const W=X0<40,X=t=>W?t:80-t, z=upper?.009:.006
    const gate1910=f===7?6.88:6,path=[[14.497,47.5],[8.13,47.5],[7.87,47.5],[gate1910+.34,47.5]]
    for(let i=1;i<=5;i++){
     let a=i*Math.PI*.1
     path.push([gate1910+.34-.34*Math.sin(a),47.16+.34*Math.cos(a)])
    }
    path.push([gate1910,46.525])
    // Keep the fire-door sill uninterrupted.
    const colour=guide||brass
    for(let i=1;i<path.length;i++){
     if(i===2)continue
     let [x1,y1]=path[i-1],[x2,y2]=path[i]
     x1=X(x1);x2=X(x2)
     box((x1+x2)/2,(y1+y2)/2,z-.003,Math.hypot(y2-y1,x2-x1),.059,.003,colour,Math.atan2(y2-y1,x2-x1))
    }
   }
   const [X0,Y0,R0,originalWidth1971]=display197||[x,y,a,W+.23]
   const B0=rule?rule[1]:originalWidth1971
   const projected=key.endsWith('-W')?0:.345
   const [u,v]=cafe?[40,61.70]:at(X0,Y0,R0,0,-projected)
   const sw=cafe?iw:min(1.68,originalWidth1971-.083),sd=cafe?ih:.30
   const inlay=label(u,v,cafe?.020:upper?.012:.008,sw,sd,'U',154,stripUV1971[0],660,stripUV1971[1])
   inlay.rotation.z=cafe?PI:R0
   if(link198)linkInlay198()
   if(key==='16F-03'||key==='16F-04'){
    // A single junction inside the portal. The brass pieces stop at the two sills.
    const path=key==='16F-03'?[[63.75,60.48],[63.75,59.95],[64.54,58.46],[65.45,58.51]]:[[63.75,59.95],[64.5,60.03],[66.52,60.03],[68.74,60.56],[70.51,60.96],[70.51,61.95]]
    for(let n=1;n<path.length;n++){
     const [a,b]=path[n-1],[u,v]=path[n]
     box((a+u)/2,(b+v)/2,.008,hypot(u-a,v-b),.045,.003,brass,atan2(v-b,u-a))
    }
   }
   const serviceInlay198=key==='1F-07'||key==='11F-05'||key==='11F-08'
   if(serviceInlay198){
    // Follow the existing shared corridor without crossing a fire-door sill.
    const path=(p,flip=false,skip=[])=>{
     const X=u=>flip?80-u:u
     for(let i=1;i<p.length;i++){
      if(skip.includes(i))continue
      let [x,y]=p[i-1],[u,v]=p[i];x=X(x);u=X(u)
      const b=hypot(u-x,v-y)
      if(b<.005)continue
      box((x+u)*.5,(y+v)*.5,upper?.006:.003,b,.059,.003,upper?brass:navy,atan2(v-y,u-x))
     }
    }
    if(first){
     path([[24.32,3.95],[21.17,1.11],[20.93,0.8],[20.56,0.08],[20.3,-0.62],[20.06,-1],[18.76,-2.09],[18.58,-2.17],[18.4,-2.13],[18.2,-1.91]])
     path([[20.06,-1],[20.08,-1.18],[20.14,-2.72]])
    }else{
     path([[14.495,47.5],[8.13,47.5],[7.87,47.5],[6.38,47.5],[6.2,47.452],[6.068,47.32],[6.02,47.14],[6.02,46.355],[6.02,46.166],[6.02,46.132],[6.02,45.868],[6.02,40.68],[6.068,40.5],[6.2,40.368],[6.38,40.32],[8.397,40.32],[8.397,40.002]],X0>40,[2,9])
    }
   }

   // At an escalator shop, the gallery front is glazing. Carry a second
   // inlay around the corner to the actual north door, clear of its jambs.
   let thresholdLogo197=null
   const second197=returnSigns197[key]
   if(!cafe&&second197&&Math.abs(second197[1]-46)<.04){
    const [sx,sy,sr]=second197,[du,dv]=at(sx,sy,sr,0,-.331)
    label(du,dv,upper?.012:.008,1.54,.30,'U',154,stripUV1971[0],660,stripUV1971[1]).rotation.z=sr
    thresholdLogo197=[du,dv,sr,1.54,.30]
   }
   // Each vertical part carries the same store-facing yaw as the complete
   // fixture. The floor inlay is never included in the vertical batches.
   function mounted197(obj,R){
    const d=obj.userData
    delete d.wall18;delete d.farGeo
    d.header195=true;d.door195=true;d.wallSign197=true;d.signYaw197=R
    return obj
   }
   const ty197=2.65
   const supports197=[]
   function fascia197(X,Y,R,width,principal){
    const H=.40
    const ty=ty197
    const tone=food||f===8||f===10?'#F4E8D1':ch?'#3F4C52':lux?'#362D27':'#302F2D'
    const out=.169,center=at(X,Y,R,0,-out)
    const rail=(offset,base,B,D,t,col,edge=out)=>mounted197(box(...at(X,Y,R,offset,-edge),base,B,D,t,col,R),R)
    // Solid non-emissive plaque, recessed wall shoe, brass arris and
    // two fine lintel hangers. Only the metal glyphs use soft backlight.
    if(principal)rail(0,ty-H*.5,width,.074,H,tone)
    if(principal)rail(0,ty-.052,width-.094,.128,.104,bronze,.065)
    // A real cut retaining wall needs a rear clamp only. On open fronts
    // bridge to the built columns or wall jambs, not to imaginary posts.
    const co=cos(R),si=sin(R),ends=[[],[]],D=width*.5-.105
    for(let id=0;id<2;id++){
     const k=id?1:-1,t=k*D
     const origin=at(X,Y,R,t,-.081)
     const push=(x0,y0,kind)=>{
      const rx=x0-X,ry=y0-Y,u=rx*co+ry*si,v=ry*co-rx*si
      const len=hypot(origin[0]-x0,origin[1]-y0)
      if(k*u<width*.08||len>4.36)return
      const score=len+.53*abs(v+.081)+.28*max(0,D-k*u)-(kind==='pier'?.20:0)
      ends[id].push({x:x0,y:y0,score,len,kind})
     }
     for(const [x0,y0] of builtPiers197)push(x0,y0,'pier')
     for(const [x0,y0,ar,l] of realWalls197){
      if(abs(x0-X)+abs(y0-Y)>l+9)continue
      const c=cos(ar),s=sin(ar),u=(origin[0]-x0)*c+(origin[1]-y0)*s
      const run=max(-l/2+.033,min(l/2-.033,u))
      push(x0+c*run,y0+s*run,'jamb')
     }
    }
    const joints=ends.map(g=>g.sort((s,t)=>s.score-t.score)[0]||null)
    if(!joints.some(Boolean)){
     // In the long open galleries take just one bearing. Prefer the nearest
     // existing header when another cantilever would cross the same facade.
     let best=null
     for(let i=0;i<2;i++){
      const p=at(X,Y,R,i?D:-D,-.081)
      const consider=(x,y,kind)=>{
       const len=hypot(x-p[0],y-p[1])
       if(!best||len<best.len)best={x,y,kind,len,i}
      }
      for(const [x,y]of builtPiers197)consider(x,y,'pier')
      for(const [x,y,a,l]of cladding197){
       const dx=cos(a),dy=sin(a),dt=max(.03-l/2,min(l/2-.03,(p[0]-x)*dx+(p[1]-y)*dy))
       consider(x+dx*dt,y+dy*dt,'jamb')
      }
      for(const [x,y]of fixedSoffits197)consider(x,y,'rail')
     }
     // ESC-S: the bearing runs along the public edge of the opening.
     // The west end of the primary rail meets the east end of the same
     // shop’s secondary rail. That rail already bears west to the pier.
     const alongESC197=false // southEnd198: the sign attaches to the side jamb or pier
     if(alongESC197){
      const aux=returnSigns197[key]||[x,y,a,min(2.03,W+.14)]
      const [u,v,b,ww]=aux
      const point=at(X,Y,R,D,-.081),target=at(u,v,b,-ww*.5+.105,-.081)
      best={x:target[0],y:target[1],i:1,kind:'rail',len:hypot(point[0]-target[0],point[1]-target[1])}
     }
     if(best)joints[best.i]=best
    }
    if((link198||serviceInlay198&&!first)&&principal){
     const idx=X<40?1:0
     joints[idx]={kind:'jamb',x:X+(X<40?-.087:.087),y:49,len:.72}
     joints[1-idx]=null
    }
    const mounted=joints.every(g=>g&&g.kind==='jamb'&&g.len<.184)
    const tied=joints.some(g=>g&&g.len<1.3)
    const top=ty+.314
    const beam=(x0,y0,x1,y1)=>{
     const q=hypot(x1-x0,y1-y0)
     if(q<.03)return
     mounted197(box((x0+x1)*.5,(y0+y1)*.5,top,q+.013,.083,.066,bronze,Math.atan2(y1-y0,x1-x0)),R)
    }
    const links=[]
    for(let id=0;id<2;id++){
     const side=id?1:-1,g=joints[id],t=D*side
     if(principal)rail(0,ty+side*(H*.5-.014)-.014*.5,width,.081,.014,pale)
     if(principal)rail(side*(width*.5-.012),ty-H*.5+.021,.014,.082,H-.042,pale)
     if(mounted){links.push('wall');continue}
     if(principal)rail(t,ty+H*.5-.043,.042,.118,top-ty-H*.5+.077,bronze,.126)
     if(g&&(!tied||g.len<2.76)){
      beam(...at(X,Y,R,t,-.081),g.x,g.y)
      links.push(g.kind)
     }else links.push('back')
    }
    if(!mounted){
     rail(0,top,2*D+.083,.083,.066,bronze,.081)
     if(links.every(x=>x==='back')){
      rail(0,ty+.048,width*.74,.049,top-ty-.05,tone,.041)
      rail(0,top-.010,width*.82,.416,.044,bronze,-.071)
     }
    }
    if(!mounted&&links.some(t=>t==='jamb'||t==='pier')){
     for(const side of [-1,1])fixedSoffits197.push(at(X,Y,R,side*D,-.081))
    }
    if(!principal)return
    supports197.push(links)
    const letter=(px,py,r)=>mounted197(label(px,py,ty,width-.118,letterH1971,r,0,ink1971[0]-1,676,ink1971[1]+1),R)
    letter(...at(X,Y,R,0,-out-.045),R)
    letter(...at(X,Y,R,0,-out+.045),R+PI)
    return [center[0],center[1],R,width,ty,H]
   }
   let board197=null,sideBoard197=null,blade197=null
   if(!cafe){
    const different=hypot(x-X0,y-Y0)>.48 || cos(a-R0)<.86
    board197=fascia197(X0,Y0,R0,B0,true)
    const return197=returnSigns197[key]||(different?[x,y,a,min(2.03,W+.14)]:sidePier197[key])
    // southEnd198: no rail over ESC-S
    // Small non-emissive return plates sit directly on a solid side wall,
    // never on a shop opening. The bronze tab bridges the 3 mm reveal.
    const sx=rule[3],sy=rule[4],sr=rule[5],th=1.70
    const plate=(u,yy,forward,w,dH,d,col)=>mounted197(box(...at(sx,sy,sr,u,-forward),yy,w,d,dH,col,sr),sr)
    plate(0,1.25,0,.30,.90,.036,food||f===8||f===10?'#F4E8D1':lux?'#362D27':'#302F2D')
    plate(0,1.308,-.020,.262,.784,.009,bronze)
    for(const u of [-1,1]){
     plate(.141*u,1.266,.019,.011,.868,.005,pale)
     plate(0,th+.438*u-.005,.019,.290,.010,.005,pale)
    }
    const letterSide=mounted197(label(...at(sx,sy,sr,0,-.023),th,.792,.154,sr,0,ink1971[0]-1,676,ink1971[1]+1),sr)
    letterSide.rotateZ(PI*.5)
    sideBoard197=[sx,sy,sr,.30,th,.90]
    supports197.push(['wall','wall'])
   }
   if(blade){
    // The perpendicular enamel medallion cantilevers from the public
    // face of the lintel. Its two printed sides inherit the lintel yaw.
    const bladeSetback1971=f>=3&&f<=6&&key===f+'F-01'?.037:.103
    const t=side*(B0*.5+bladeSetback1971),edge=.426,[bx,by]=at(X0,Y0,R0,t,-edge)
    const angle=R0+PI/2,level=2.625
    const obj=mounted197(C.add(new T.Mesh(bladeShape,C.mtl(shade))),R0)
    obj.rotation.y=angle;obj.position.set(bx,h+level,-by)
    mounted197(box(...at(X0,Y0,R0,t,-.336),level+.235,.034,.616,.026,bronze,R0),R0)
    mounted197(box(...at(X0,Y0,R0,t,-.081),level+.225,.026,.046,.128,bronze,R0),R0)
    mounted197(box(...at(X0,Y0,R0,(t+side*(B0*.5-.133))*.5,-.081),ty197+.270,bladeSetback1971+.162,.043,.030,bronze,R0),R0)
    mounted197(box(...at(X0,Y0,R0,side*(B0*.5-.133),-.115),ty197+.162,.033,.127,.135,bronze,R0),R0)
    for(const gap of [-.142,.142])mounted197(box(...at(X0,Y0,R0,t,-edge+gap),level+.217,.022,.021,.030,bronze,R0),R0)
    for(let s of [-1,1])mounted197(label(...at(X0,Y0,R0,t+s*(round?.022:.027),-edge),level,.449,.449,angle+(s<0?PI:0),3,108,145,250),R0)
    blade197=[bx,by,R0,level]
   }
   const ink1971Result=cafe?null:{
    rows:ink1971[2],height:letterH1971*ink1971[2]/(ink1971[2]+2),floorRows:stripRows1971,
    floorHeight:sd*stripRows1971/(stripUV1971[1]-stripUV1971[0]),faceSpan:rule[2],
    wall:rule[6],wallDepth:rule[7],bladeWidth:blade?.45:0,bladeBase:blade?2.4:null
   }
   audit.push({entry198:link198?[X0,Y0,second197[0],46]:null,key,name,board197,sideBoard197,blade197,thresholdLogo197,supports197,ink1971:ink1971Result,x,y,a,w,ht,W,metal:!cafe,blade,threshold:cafe?[40,62,PI]:[X0,Y0,R0],floor:[u,v,sw,sd],clearance:fire,side})
  }
  atlas.needsUpdate=true
 }
 if(!first)retailSigns195(({"1":[["VALDREN","#5B3F2A","마름모 안 V",14.5,53.95,1.571,1.8,1,0,4.586,"1F-03"],["paleyne","#B98A78","꽃잎 원 5개",14.5,47.5,1.5707963267948966,1.8,1,0,7.294,"1F-04"],["ONYVÈRE","#1F1F22","육각 보석",15.03,18.8,1.795,1.8,1,0,6.011,"1F-05"],["QUIVELLE","#8C6F7A","손톱 모양 둥근 네모",15.77,5.08,3.751593,1.8,1,0,9.601,"1F-06"],["FERNOLÉ","#4F6A4A","잎사귀 하나",64.94,18.74,-1.806,1.8,1,0,5.946,"1F-09"],["TALVÉO","#3A4148","세로 막대 + 점",64.22,5.08,2.531593,1.8,1,0,4.344,"1F-10"],["HALVIQUE","#8E8A84","겹친 고리 2개",65.5,47.5,-1.5707963267948966,1.8,-1,0,4.327,"1F-11"],["ORLAVIN","#2B2D30","아치 + 점",65.5,53.96,-1.57,1.8,1,0,8.128,"1F-12"],["고객센터 · 수유실","#8C6A43","",24.32,3.95,2.3175926535897933,2.9,1,0,2.3,"1F-07"]],"2":[["MAUVERIN","#2E2A28","이중 원",40,65.6,0.0,1.8,1,1,8.626,"2F-01"],["CASTELVÉ","#4A3A2E","성문 모양 아치",14.5,53.95,1.570593,1.8,1,0,5.856,"2F-02"],["VELRIQUE","#654032","서로 마주 보는 반원",14.5,47.5,1.5707963267948966,1.8,1,0,7.199,"2F-03"],["LIORAND","#1F2A33","물방울 하나",11.26,24,-3.141593,1.8,1,1,1.818,"2F-04"],["BRENZAIRE","#3B3B3D","세로 긴 마름모",38.87,-1.46,3.081593,1.8,1,1,4.835,"2F-05"],["OSTRÉVAL","#5A2F2B","가로 긴 타원",44.43,-1.1,-2.97,1.8,1,0,4.857,"2F-06"],["VEXHOLM","#22303A","원 안 바늘 두 개",62.92,3.5,-0.737,1.8,1,1,5.342,"2F-07"],["AUVRENN","#405460","비대칭 마름모",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.294,"2F-08"],["ISQUELLE","#6B4F58","반원 겹침 두 개",65.5,50.57,-1.570593,1.8,1,0,5.602,"2F-09"]],"3":[["CALIENNE","#4A4440","큰 원 하나",32,67.57,-1.570593,1.8,1,1,7.549,"3F-01"],["OHRIN","#6E6A63","가는 세로선 두 개",11.25,49,0.000407,1.8,1,0,3.683,"3F-02"],["LETHOIR","#795B44","고리와 사다리꼴",14.5,47.5,1.5707963267948966,1.8,1,0,7.094,"3F-03"],["LISSANDE","#8A6B5C","리본 없는 고리 하나",11.26,24,-3.141593,1.8,-1,1,2.081,"3F-04"],["DUNELLE","#3F4A52","모래 언덕 곡선",39.54,-1.476,3.141593,1.8,-1,1,5.25,"3F-05"],["PIOLÉ","#7B5E6A","점 세 개 삼각",44.43,-1.1,-2.97,1.8,-1,0,10.622,"3F-06"],["SOLEVANT","#5B4636","하이힐 굽 모양 사선",68.74,24,-3.141593,1.8,-1,1,4.283,"3F-07"],["NÉOLISSE","#8E6671","나뭇잎 두 장",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.17,"3F-08"],["SACQUELLE","#3D3431","손잡이 반원 + 네모",68.75,49,0.000407,1.8,-1,0,3.588,"3F-09"]],"4":[["LOOPSTAND","#2B2D30","고리 모양 원 테",32,67.57,-1.570593,1.8,1,1,7.549,"4F-01"],["DAYKNOT","#55636B","매듭 8자",11.25,49,0.000407,1.8,1,0,3.683,"4F-02"],["SELVORN","#354E69","바늘땀 사선",14.5,47.5,1.5707963267948966,1.8,1,0,7.094,"4F-03"],["KIRRO","#3A3A3A","번개 없는 사선 막대 두 개",11.26,24,-3.141593,1.8,1,1,1.777,"4F-04"],["RIPPLO","#2F4157","물결 한 줄",39.54,-1.476,3.141593,1.8,-1,1,5.25,"4F-05"],["HUSHMOB","#4A4A46","말풍선 네모",44.43,-1.1,-2.97,1.8,-1,0,10.622,"4F-06"],["MOLLÉA","#9C7B7F","초승달",68.74,24,-3.141593,1.8,-1,1,4.283,"4F-07"],["WENFOLD","#55715B","접은 리본",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.17,"4F-08"],["PLAINWAVE","#7A7F6E","수평선 + 반원",68.75,49,0.000407,1.8,-1,0,3.588,"4F-09"],["마당 라운지","#B8613E","찻잔 반원",22.5,54,-1.570796,3,1,0,-1,"4F-W"]],"5":[["HARTGROVE","#2E3A36","나무 한 그루(삼각)",32,67.57,-1.570593,1.8,1,1,7.549,"5F-01"],["BRISTMORE","#262B33","V자 옷깃",11.25,49,0.000407,1.8,1,0,3.683,"5F-02"],["HEDMERE","#415566","능선 두 개",14.5,47.5,1.5707963267948966,1.8,1,0,7.094,"5F-03"],["FAIRLOFT","#2F4A3A","깃발 삼각",11.26,24,-3.141593,1.8,-1,1,2.081,"5F-04"],["GREENHALO","#3E5A45","원 테(고리)",39.54,-1.476,3.141593,1.8,-1,1,5.25,"5F-05"],["STRIDEK","#33363A","화살촉 사선",44.43,-1.1,-2.97,1.8,-1,0,10.622,"5F-06"],["RIDGEHORN","#4B4A3E","산봉우리 두 개",68.74,24,-3.141593,1.8,-1,1,4.283,"5F-07"],["TREKKORN","#53715A","산봉우리 세 개",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.17,"5F-08"],["KORVA","#5A5560","동그라미 반쪽 겹침",68.75,49,0.000407,1.8,-1,0,3.588,"5F-09"],["책 정원","#2F4A3A","찻잔 반원",22.5,54,-1.570796,3,1,0,-1,"5F-W"]],"6":[["뭉게토이","#8FA3B8","구름 모양",32,67.57,-1.570593,1.8,1,1,1.95,"6F-01"],["도토리옷장","#9A7454","도토리",11.25,49,0.000407,1.8,1,0,3.648,"6F-02"],["솜비숲","#A45B50","나무 한 그루",14.5,47.5,1.5707963267948966,1.8,1,0,7.08,"6F-03"],["다온뜰 패밀리 라운지","#397065","큰 원과 작은 원",11.26,24,-3.141593,1.8,-1,1,1.865,"6F-04"],["말랑 플레이랩","#C99A82","말랑한 별(끝이 둥근 별)",44.43,-1.1,-2.97,1.8,-1,0,10.616,"6F-06"],["깡총발","#B58C8C","토끼 귀 두 개",68.74,24,-3.141593,1.8,-1,1,4.188,"6F-07"],["몽글자두","#865270","작은 자두 두 알",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.075,"6F-08"],["Puffin & Pip","#5F7A8C","작은 새 동그라미",68.75,49,0.000407,1.8,-1,0,3.648,"6F-09"],["디저트 바","#D99AA0","찻잔 반원",22.5,54,-1.570796,3,1,0,-1,"6F-W"]],"7":[["하늘결 냉면","#3E5866","그릇 반원 + 물결",14.5,53.95,1.571593,1.8,1,0,5.888,"7F-01"],["한소반 솥밥","#5A4632","가마솥 + 김 세 줄",14.5,47.5,1.5707963267948966,1.8,1,0,6.663,"7F-02"],["참숯마루 한우","#3A2E2A","숯 네모 + 불꽃 없는 점 3개",14.94,19.36,1.735,1.8,1,0,4.485,"7F-03"],["트라토리아 루첼로","#6B3B2E","올리브 잎 두 장",18.27,10.66,2.072,1.8,-1,0,7.234,"7F-04"],["숲창 카페","#4F6A4A","네모 창 안 나무",39.54,-1.476,3.141593,1.8,1,1,5.205,"7F-05"],["포실 디저트","#B9968A","눈송이 없는 동그라미 세 개",45.22,-0.95,3.373593,1.8,-1,0,10.347,"7F-06"],["스시 우미카제","#2C3A45","반원 파도",61.8,10.8,-2.110593,1.8,1,0,3.238,"7F-07"],["운해루 딤섬","#6E3A34","찜통 원 + 가로줄",65.07,19.43,-1.726593,1.8,-1,0,4.491,"7F-08"],["하루멘 라멘","#33363B","면 그릇 + 젓가락",65.5,47.5,-1.5707963267948966,1.8,-1,0,6.663,"7F-09"],["들녘 쌈밥","#6B7B4E","잎 쌈 모양 타원",65.5,53.96,-1.57,1.8,1,0,5.888,"7F-10"],["노을 바","#4A2A3C","찻잔 반원",22.5,54,-1.570796,3,1,0,-1,"7F-W"]],"8":[["SOMNÉREL","#646687","달과 한 점",8.07,67.45,0,1.42,-1,0,4.771,"8F-01"],["NUAGEL","#8A8F9A","구름 곡선 한 줄",11.25,49,0.000407,1.8,1,0,2.598,"8F-02"],["BRYNKELD","#684A35","의자 옆선",14.5,47.5,1.5707963267948966,1.8,1,0,7.075,"8F-03"],["OAKSTEDT","#6B5440","나뭇결 세 줄",11.26,24,-3.141593,1.8,1,1,4.188,"8F-04"],["KILNMERE","#5C6A72","접시 원 두 겹",68.74,24,-3.141593,1.8,-1,1,4.188,"8F-05"],["TAVIRUM","#5A6558","접시 위 두 줄",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.075,"8F-06"],["NOOKERY","#7C6A58","집 모양 오각형",68.75,49,0.000407,1.8,-1,0,2.598,"8F-07"],["HERVINOX","#40474E","둥근 네모와 점",71.94,66.434,0.244,1.16,1,0,2.989,"8F-08"]],"9":[["NESTRIVA","#336071","집과 작은 원",8.07,67.45,0,1.42,1,0,2.886,"9F-01"],["KELVARA","#2A3138","둥근 네모(화면)",11.25,49,0.000407,1.8,1,0,2.598,"9F-02"],["VOTRIXEN","#855A43","세로 막대 두 개",14.5,47.5,1.5707963267948966,1.8,1,0,7.094,"9F-03"],["FLUXEN 체험관","#2E3440","동그라미 안 사선",11.26,24,-3.141593,1.8,1,0,1.777,"9F-04"],["ZENTRIQ","#1F2328","삼각형 안 점",68.75,24,-3.141185,1.8,-1,0,1.783,"9F-05"],["LUMITREN","#526C7A","픽셀 네모 네 개",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.189,"9F-06"],["HUMMIO","#4A5560","작은 원 두 개 붙음",68.75,49,0.000407,1.8,-1,0,2.598,"9F-07"],["ORBYNEX","#414854","조리개 원 세 겹",71.94,66.434,0.244,1.16,1,0,2.894,"9F-08"]],"10":[["율솔마루","#584335","악보 두 줄과 음표",8.07,67.45,0,1.42,-1,0,4.771,"10F-01"],["페이지뜰","#4A4038","펼친 책(V)",11.25,49,0.000407,1.8,1,0,2.598,"10F-02"],["소담필결","#624445","연필 끝",14.5,47.5,1.5707963267948966,1.8,1,0,7.075,"10F-03"],["보리꼬순","#875349","강아지 귀 모양",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.075,"10F-04"],["꼬리구름 펫라운지","#8C7A66","발바닥 점 4개",68.75,49,0.000407,1.8,-1,0,2.598,"10F-05"],["포옹정원","#53734F","찻잔 안 발바닥",71.94,66.434,0.244,1.16,1,0,4.993,"10F-06"]],"16":[["SORAE","#B89B6A","기하 문양",40,65.6,0.0,1.8,1,1,1.606,"16F-01"],["FORNELLA","#B89B6A","기하 문양",10.25,62.6,-3.141593,1.8,1,0,2.005,"16F-02"],["NOCTA","#B89B6A","기하 문양",69.57,59.94,-2.905993,1.8,1,0,2.044,"16F-03"],["KAIRO","#B89B6A","기하 문양",69.75,62.6,-3.141593,1.8,1,0,2.232,"16F-04"]],"17":[["EMBERLY","#B89B6A","기하 문양",12.36,64.55,1.570796,1.8,1,0,2.789,"17F-02"],["VIP 라운지","#B89B6A","기하 문양",40,65.6,0.0,1.8,1,1,1.606,"17F-01"]],"11":[["매점 · 대기","#8C6A43","",14.5,47.5,1.5707963267948966,3,1,0,2.3,"11F-05"],["매점 · 대기","#8C6A43","",65.5,47.5,-1.5707963267948966,3,-1,0,2.3,"11F-08"]]})[f])
 if(first){
  // Common S15 type line. All vertical elements are supported on a return or a ceiling hanger.
  const audit=C.retailSigns195=[],trim='#A88B5E'
  const colors={B3:['#5B3F2A','#F5E3BC'],B4:['#2B2D30','#E5C998'],B5:['#F2EEEA','#865D50'],B6:['#565654','#E5E6EA'],B7:['#1F1F22','#F1E3C7'],B8:['#F4F0E8','#4F6A4A'],B9:['#F3E6DF','#805664'],B10:['#EAE6DC','#4F6A4A']}
  const pop={B12:'ESKAVÉ',B15:'VALDREN',B16:'ONYVÈRE'}
  for(let {id:key,bid,name,face,entry} of data.plan197.frontage){
   if(bid==='B11')continue
   let [X,Z,a,w]=face,x=X-260,y=18-Z
   let lux=['B3','B4','B6'].includes(bid),H=lux?.15:.18
   let [bg,fg]=colors[bid]||['#E9DFCC','#5B4636'];name=pop[bid]||name
   let faceWidth=({B3:13.6,B4:13.6,B5:9.3,B6:9.3,B7:10.57,B8:10.57,B9:10,B10:10,B12:4.65,B15:9.5,B16:9.5})[bid]
   const length=min(w,faceWidth*(lux?1/3:.6)),fw=min(length-.1,name.length*.208+.48)
   const point=(u,v)=>at(x,y,a,u,v)
   const block=(u,v,z,l,d,t,c)=>box(...point(u,v),z,l,d,t,c,a)
   function word(plane,ww,hh,base,lift,lh){
    let [u,v]=plane
    return C.label('g199.'+key+'-'+base,u,v,h+lift,ww,hh,base==='floor'?'U':a,(ctx,W,H)=>{
     if(base==='floor'){ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.strokeStyle=trim;ctx.lineWidth=3;ctx.strokeRect(1,1,W-2,H-2)}
     const face=' "Trebuchet MS",Pretendard,Arial,sans-serif'
     ctx.font='600 100px'+face
     let m=ctx.measureText(name),f=lh*H/hh*100/((m.actualBoundingBoxAscent||73)+(m.actualBoundingBoxDescent||1))
     ctx.font='600 '+f+'px'+face;m=ctx.measureText(name)
     const cy=.5*H+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5
     ctx.textAlign='center';ctx.fillStyle=fg
     if(base!=='floor'){
      ctx.shadowColor='#FFDA9D';ctx.shadowBlur=4;ctx.shadowOffsetY=2
      ctx.fillStyle='#6E5A45';ctx.fillText(name,W*.5+1,cy+1,W*.94)
      ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.fillStyle=fg
     }
     ctx.fillText(name,W*.5,cy,W*.94)
    })
   }
   const floorSign=word(point(0,.254),fw,.30,'floor',.014,.18);floorSign.rotation.z=a
   C.layer('sign199')
   const shift=bid==='B5'||bid==='B6'?.137:.071
   block(0,-shift,2.45,length,.089,.4,bg);block(0,-shift,2.45,length+.01,.096,.013,trim)
   block(0,-shift,2.837,length+.01,.096,.013,trim)
   for(let s of [-1,1])block(s*(length*.5-.096),-shift,2.85,.025,.028,.75,trim)
   word(point(0,-shift-.048),length-.125,.34,'head',2.65,H)
   // The slim return is recessed to the shop side and supported on a vertical jamb.
   const edge=at(x,y,a,(entry[3]/2+.159)*(x<40?-1:1),.14)
   const [sx,sy]=edge
   box(sx,sy,.012,.038,.036,3.589,'#6E5A45',a)
   box(sx,sy,1.25,.30,.06,.90,bg,a)
   for(let j of [-1,1])box(...at(sx,sy,a,j*.147),1.25,.009,.066,.9,trim,a)
   C.label('returns199'+key,...at(sx,sy,a,0,-.034),h+1.7,.284,.882,a,(c,W,H)=>{
    c.translate(W/2,H/2);c.rotate(-PI/2);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
    c.font='600 '+W*.50+'px Pretendard,Arial,sans-serif';c.fillText(name,0,0,H*.94)
   })
   C.layer('slice')
   audit.push({key,bid,name,x,y,a,w:length,ht:.4,faceWidth,threshold:[x,y,a],floor:[...point(0,.254),fw,.3],side:[sx,sy,.3,.9],ink1971:{height:H,floorHeight:.18},board197:[x,y,2.65],metal:true,supports197:2})
  }
 }


 Object.assign(C.stats,{retailFloor:f,sectionCaps:info.wallCaps+info.columns,retailLights:info.downlights+info.linear+info.pendants+(info.panels||0)+(info.displayBars||0)})
 C.layer('slice')
 return info
}

// dept/1F.js … 17F.js. For each storey, walls & doors use game X,Z and local yaw, loops use plan x,y.

const sectionFloors12=[
{"h":0,"rise":6,"name":"정문 · 화장품 · 명품 잡화 · 하역장","zones":[["dock","하역장(트럭 4칸)",[[[46.46,77.81],[48,77.69],[48,65.6],[44.8,65.6],[44.8,69.5],[41.3,69.5],[41.3,65.6],[38.7,65.6],[38.7,69.5],[35.2,69.5],[35.2,65.6],[32,65.6],[32,77.7],[35.37,77.9],[37.22,77.97],[39.99,78],[42.76,77.97]]]],["staff","방재센터·보안실·직원 출입구",[[[15.4,60.5],[15.09,59.79],[14.83,58.87],[4,61.4],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,73.3],[11.8,73.3],[11.8,72.6],[9,72.6],[9,62.6],[14.5,62.6],[14.5,60.5]],[[7.2,62.6],[7.2,65.35],[4.45,65.35],[4.45,62.6]],[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]]],["lux","명품 잡화 1",[[[14.51,56.32],[14.5,49],[8,49],[8,59.6],[4.05,59.6],[4.05,46],[4,46],[4,61.4],[14.83,58.87],[14.59,57.75]]]],["cos","화장품 1",[[[4,31],[4,46],[8,46],[8,41.59],[10.5,41.59],[10.5,32.3],[8,32.3],[8,35],[4.05,35],[4.05,31]]]],["cos","화장품 2",[[[14.64,21.46],[14.82,20.01],[15.04,18.8],[15.54,16.83],[15.92,15.66],[16.41,14.38],[16.86,13.31],[17.26,12.47],[17.84,11.39],[18.45,10.37],[18.24,10.72],[9.63,4.69],[9.69,4.58],[9.21,5.37],[8.74,6.17],[7.88,7.74],[9.52,8.49],[8.44,10.86],[6.8,10.11],[7.07,9.47],[6.71,10.32],[6.37,11.17],[6.05,12.04],[5.48,13.8],[5.23,14.69],[4.8,16.49],[4.46,18.3],[4.21,20.14],[4.13,21.06],[4.06,21.98],[4,23.94],[10,24],[14.51,24],[14.56,22.56]]]],["cos","화장품 2-2",[[[21.09,6.92],[13.22,-0.04],[11.84,1.58],[11.47,2.07],[20.08,8.1],[19.99,8.2]]]],["service","고객센터·물품보관",[[[24.81,3.53],[25.84,2.81],[27.03,2.06],[26.79,2.2],[25.6,2.2],[25.6,-0.25],[24.2,-0.25],[24.2,-4],[26.8,-4],[26.8,-9.48],[25.64,-9],[23.96,-8.22],[22.33,-7.36],[20.74,-6.4],[19.21,-5.38],[18.46,-4.83],[17.01,-3.69],[15.6,-2.47],[23.54,4.55],[23.23,4.8]],[[21.5,-2.85],[24.1,-2.85],[24.1,-0.25],[21.5,-0.25]]]],["service","정문 로비(동)·컨시어지",[[[64.4,-2.46],[63.01,-3.67],[61.56,-4.82],[60.05,-5.9],[58.49,-6.88],[57.69,-7.34],[55.23,-8.62],[53.53,-9.36],[52.67,-9.69],[50.04,-10.57],[49.15,-10.81],[47.35,-11.23],[46.45,-11.42],[45.01,-11.64],[45,-0.99],[46.13,-0.74],[47.2,-0.45],[48.37,-0.07],[49.43,0.32],[50.8,0.91],[51.86,1.44],[52.67,1.89],[53.6,2.44],[54.64,3.13],[56.46,4.55],[57.59,5.55],[59.03,7.04],[66.8,-0.02],[66.37,-0.51]],[[58.59,5.01],[45.35,-2.04],[47.23,-5.57],[60.47,1.47]],[[58.94,-4.68],[61.54,-4.68],[61.54,-2.08],[58.94,-2.08]]]],["cos","화장품 3",[[[75.78,20.19],[74,20.45],[73.63,17.87],[75.41,17.62],[75.53,18.33],[75.38,17.41],[75.2,16.51],[74.78,14.71],[74.25,12.94],[73.3,10.34],[72.94,9.48],[72.15,7.81],[71.27,6.18],[70.37,4.69],[61.75,10.72],[62.52,12.05],[63.06,13.14],[63.44,13.99],[63.95,15.3],[64.33,16.42],[64.59,17.31],[64.94,18.74],[65.28,20.73],[65.42,22.19],[65.49,24],[70,24],[75.99,23.87],[75.93,22]]]],["cos","화장품 3-2",[[[67.58,0.88],[66.8,-0.02],[59.03,7.04],[59.91,8.1],[68.53,2.07],[68.74,2.33],[68.16,1.6]]]],["lux","명품 잡화 2",[[[76,46],[76,31],[75.95,31],[75.95,35],[72,35],[72,32.3],[69.5,32.3],[69.5,41.59],[72,41.59],[72,46]]]],["lux","명품 잡화 3",[[[65.5,49],[65.49,56.7],[65.43,57.54],[65.2,58.89],[72,60.52],[72,49]]]],["dock","검품장·쓰레기 집하장",[[[65.2,58.89],[65.07,59.33],[64.6,60.5],[65.5,60.5],[65.5,62.6],[71,62.6],[71,72.6],[68.2,72.6],[68.2,73.3],[64.8,73.3],[64.8,75.35],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76.01,59.58],[75.95,59.6],[71.98,59.58],[71.98,60.52]],[[72.8,62.6],[75.55,62.6],[75.55,65.35],[72.8,65.35]],[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]]],["store","매장 창고(화장품 2)",[[[7.88,7.74],[6.8,10.11],[8.44,10.86],[9.52,8.49]]]],["store","매장 창고(화장품 3)",[[[75.78,20.19],[75.68,19.24],[75.41,17.62],[73.63,17.87],[74,20.45]]]],["service","수유실·기저귀 교환",[[[14.29,-1.19],[13.22,-0.04],[16.82,3.14],[19.07,0.59],[15.6,-2.47]]]],["service","유모차·휠체어 대여",[[[22.19,5.77],[23.54,4.55],[19.07,0.59],[16.82,3.14],[21.09,6.92]]]]],"cores":[["wc","A","여자 화장실",[[12.4,65],[14.5,65],[14.5,65.6],[15.2,65.6],[15.2,73.3],[12.4,73.3]]],["wc","A","남자 화장실",[[9,65.6],[12.4,65.6],[12.4,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]],["stair","A","계단",[[23.2,65.6],[19.2,65.6],[19.2,73.6],[23.2,73.6]]],["vest","A","부속실",[[15.2,65.6],[15.2,69.6],[19.2,69.6],[19.2,65.6]]],["ev","A","비상용 EV",[[15.2,72.2],[19.2,72.2],[19.2,69.6],[15.2,69.6]]],["ev","A","고객 EV 1",[[26.29,69.55],[23.2,69.55],[23.2,73.1],[26.29,73.1]]],["ev","A","고객 EV 2",[[26.29,73.1],[23.2,73.1],[23.2,76.65],[26.29,76.65]]],["ev","A","고객 EV 3",[[28.91,73.1],[32,73.1],[32,69.55],[28.91,69.55]]],["ev","A","고객 EV 4",[[32,76.65],[32,73.1],[28.91,73.1],[28.91,76.65]]],["wc","B","여자 화장실",[[67.6,65],[65.5,65],[65.5,65.6],[64.8,65.6],[64.8,73.3],[67.6,73.3]]],["wc","B","남자 화장실",[[71,65.6],[67.6,65.6],[67.6,73.3],[68.2,73.3],[68.2,72.6],[71,72.6]]],["stair","B","계단",[[56.8,65.6],[56.8,73.6],[60.8,73.6],[60.8,65.6]]],["vest","B","부속실",[[60.8,69.6],[64.8,69.6],[64.8,65.6],[60.8,65.6]]],["ev","B","비상용 EV",[[64.8,72.2],[64.8,69.6],[60.8,69.6],[60.8,72.2]]],["ev","B","고객 EV 1",[[53.71,69.55],[53.71,73.1],[56.8,73.1],[56.8,69.55]]],["ev","B","고객 EV 2",[[53.71,73.1],[53.71,76.65],[56.8,76.65],[56.8,73.1]]],["ev","B","고객 EV 3",[[51.09,73.1],[51.09,69.55],[48,69.55],[48,73.1]]],["ev","B","고객 EV 4",[[51.09,73.1],[48,73.1],[48,76.65],[51.09,76.65]]],["stair","S","계단",[[26.8,-8.4],[26.8,-4.6],[34.6,-4.6],[34.6,-8.4]]],["vest","S","부속실",[[30.8,-1.4],[34.6,-1.4],[34.6,-4.6],[30.8,-4.6]]],["ev","S","고객 EV 1",[[30.8,-0.25],[30.8,-4],[27.5,-4],[27.5,-0.25]]],["ev","S","고객 EV 2",[[27.5,-4],[24.2,-4],[24.2,-0.25],[27.5,-0.25]]],["vest","S","피난 출구(공원 쪽)",[[34.6,-11.58],[32.67,-11.24],[30.87,-10.82],[29.09,-10.3],[26.8,-9.48],[26.8,-8.4],[34.6,-8.4]]],["vest","W1","부속실",[[8,24],[4.05,24],[4.05,27],[8,27]]],["stair","W1","계단",[[4.05,27],[4.05,35],[8,35],[8,27]]],["ev","W1","고객 EV 1",[[8,26],[8,28.6],[12.41,28.6],[12.41,26]]],["ev","W1","고객 EV 2",[[10.5,32.3],[10.5,28.6],[8,28.6],[8,32.3]]],["vest","E1","부속실",[[72,27],[75.95,27],[75.95,24],[72,24]]],["stair","E1","계단",[[75.95,35],[75.95,27],[72,27],[72,35]]],["ev","E1","고객 EV 1",[[72,28.6],[72,26],[67.59,26],[67.59,28.6]]],["ev","E1","고객 EV 2",[[69.5,28.6],[69.5,32.3],[72,32.3],[72,28.6]]],["vest","W2","부속실",[[4.05,49],[8,49],[8,46],[4.05,46]]],["stair","W2","계단",[[8,57],[8,49],[4.05,49],[4.05,57]]],["ev","W2","고객 EV",[[10.5,41.59],[8,41.59],[8,46],[10.5,46]]],["ev","W2","화물 EV",[[4.05,57],[4.05,59.6],[8,59.6],[8,57]]],["vest","E2","부속실",[[75.95,46],[72,46],[72,49],[75.95,49]]],["stair","E2","계단",[[72,49],[72,57],[75.95,57],[75.95,49]]],["ev","E2","고객 EV",[[69.5,46],[72,46],[72,41.59],[69.5,41.59]]],["ev","E2","화물 EV",[[75.95,59.6],[75.95,57],[72,57],[72,59.6]]],["esc","ESC-W","에스컬레이터",[[14.5,31],[10.5,31],[10.5,46],[14.5,46]]],["esc","ESC-E","에스컬레이터",[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]],["esc","ESC-S","에스컬레이터",[[60.47,1.47],[47.23,-5.57],[45.35,-2.04],[58.59,5.01]]],["ev","DOCK","하역 화물 EV 1",[[38.7,69.5],[38.7,65.6],[35.2,65.6],[35.2,69.5]]],["ev","DOCK","하역 화물 EV 2",[[44.8,65.6],[41.3,65.6],[41.3,69.5],[44.8,69.5]]],["ev","W3","직원 EV",[[4.45,62.6],[4.45,65.35],[7.2,65.35],[7.2,62.6]]],["ev","E3","직원 EV",[[75.55,65.35],[75.55,62.6],[72.8,62.6],[72.8,65.35]]],["wc","W","장애인·가족 겸용 화장실",[[9.115,62.72],[11.79,62.72],[11.79,64.53],[9.115,64.53]]],["wc","SW","장애인·가족 겸용 화장실(남측)",[[21.5,-2.85],[24.1,-2.85],[24.1,-0.25],[21.5,-0.25]]],["shaft","PS-W","배관 샤프트",[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]],["shaft","DS-W","설비 샤프트",[[15.6,72.36],[16.46,72.36],[16.46,73.26],[15.6,73.26]]],["shaft","PS-E","배관 샤프트",[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]],["shaft","DS-E","설비 샤프트",[[63.54,72.36],[64.4,72.36],[64.4,73.26],[63.54,73.26]]],["wc","SW","장애인·가족 겸용 화장실(동측)",[[58.94,-4.68],[61.54,-4.68],[61.54,-2.08],[58.94,-2.08]]]],"edges":[[280.033,9.84,2.255,0.044,-0.1],[278.251,7.302,2.116,0.156,-0.1],[274.51,-7.077,1.571,1.845,-0.1],[274.51,-12.041,1.571,2.083,-0.1],[274.51,-27.964,1.571,0.072,-0.1],[274.51,-33.025,1.571,4.05,-0.1],[274.51,-37.585,1.571,1.47,-0.1],[274.55,-39.035,1.515,1.432,-0.1],[274.635,-40,1.393,0.508,-0.1],[274.785,-40.7,1.342,0.924,-0.1],[274.895,-41.5,1.268,0.671,0.2],[275.153,-42.185,1.159,0.775,0.2],[274.95,-42.4,3.142,0.9,0.2],[274.4,-42.625,1.571,0.25,0.2],[274.5,-44.627,1.571,0.545,-0.1],[275.4,-47.6,0,1.8,-0.1],[278.55,-47.6,0,0.9,-0.1],[281,-47.7,0,4,0.2],[284.55,-47.6,0,3.1,-0.1],[290.55,-47.6,0,2.9,-0.1],[292.35,-47.7,0,0.7,0.2],[301.25,-47.7,0,13.5,0.2],[309.45,-47.6,0,2.9,-0.1],[315.2,-47.6,0,2.6,-0.1],[318.5,-47.7,0,4,0.2],[321.2,-47.6,0,1.4,-0.1],[324.6,-47.6,0,1.8,-0.1],[325.5,-44.627,-1.571,0.545,-0.1],[325.6,-42.625,-1.571,0.25,0.2],[325.05,-42.4,3.142,0.9,0.2],[324.928,-41.952,-1.189,1.261,0.2],[325.231,-41.138,-1.284,0.459,0.2],[325.315,-40.215,-1.402,1.369,-0.1],[325.46,-39.12,-1.5,0.842,-0.1],[325.49,-37.78,-1.571,1.84,-0.1],[325.492,-33.03,-1.571,4.06,-0.1],[325.5,-7.17,-1.571,1.66,-0.1],[325.497,-6.165,-1.59,0.35,-0.1],[321.712,7.332,-2.125,0.067,-0.1],[319.921,9.865,-2.252,0.142,-0.1],[308.1,-55.579,-1.571,8.221,0.2],[307.9,-49.489,-1.571,3.959,0.2],[305.486,-47.7,3.142,1.371,0.2],[304.7,-49.505,1.571,3.99,0.2],[304.375,-51.4,3.142,0.85,0.2],[301.725,-51.4,3.142,0.85,0.2],[301.4,-49.55,-1.571,3.9,0.2],[298.6,-49.55,1.571,3.9,0.2],[298.275,-51.4,3.142,0.85,0.2],[295.625,-51.4,3.142,0.85,0.2],[295.3,-49.505,-1.571,3.99,0.2],[294.85,-47.7,3.142,0.7,0.2],[292.1,-49.491,1.571,3.962,0.2],[291.9,-55.586,1.571,8.228,0.2],[274.799,-41.127,-1.846,0.478,0.2],[269.482,-42.222,2.913,11.212,0.2],[275.3,-56.375,-1.571,2.15,0.2],[271.75,-44.5,0,5.5,0.2],[274.4,-44.475,-1.571,0.25,0.2],[267.1,-45.975,1.571,2.75,0.2],[265.825,-47.25,3.142,2.75,0.2],[264.55,-45.517,-1.571,1.833,0.2],[264.863,-44.7,0,0.825,0.2],[266.787,-44.7,0,0.825,0.2],[271.25,-31,3.142,6.5,-0.1],[267.9,-36.3,1.571,10.6,0.2],[267.462,-41.5,3.142,1.075,0.2],[264.587,-41.5,3.142,1.075,0.2],[274.75,-40.497,-1.782,0.764,-0.1],[264.55,-28.0,0,1.1,-0.1],[268.1,-25.795,-1.571,4.41,0.2],[269.295,-23.69,0,2.59,0.2],[269.295,-14.2,3.142,2.59,0.2],[267.9,-15.65,1.571,2.7,0.2],[266.025,-16.9,3.142,3.95,0.2],[273.935,10.295,-2.53,10.512,-0.1],[268.617,9.813,0.429,1.893,0.2],[269.335,9.346,1.999,0.451,0.2],[268.422,7.342,1.999,0.353,0.2],[267.662,7.606,-2.712,1.803,0.2],[267,-5.97,0.01,6,-0.1],[272.255,-6,0,4.51,-0.1],[274.975,16.488,-2.418,4.866,-0.1],[275.775,12.915,0.611,10.512,-0.1],[284.75,18.35,3.142,1.1,0.2],[284.3,20.125,-1.571,3.75,0.2],[285.5,21.9,0,2.6,0.2],[286.9,24.197,-1.571,4.574,0.2],[286.8,26.982,-1.571,0.996,-0.1],[276.172,19.964,0.724,1.707,-0.1],[278.354,18.035,0.724,1.319,-0.1],[334.876,-2.221,2.996,1.799,0.2],[334.067,-2.211,-1.713,0.453,0.2],[333.754,-0.031,-1.713,0.353,0.2],[334.534,0.156,-0.139,1.797,0.2],[326.06,10.295,2.531,10.52,-0.1],[327.745,-6,0,4.51,-0.1],[332.995,-5.935,-0.022,5.991,-0.1],[324.22,12.915,-0.61,10.52,-0.1],[333.975,-16.9,3.142,3.95,0.2],[332.1,-15.65,-1.571,2.7,0.2],[330.705,-14.2,3.142,2.59,0.2],[330.705,-23.69,0,2.59,0.2],[331.9,-25.795,1.571,4.41,0.2],[332.55,-28.0,0,1.1,-0.1],[325.498,-32.444,1.572,2.888,-0.1],[328.533,-41.792,0.235,7.083,0.2],[332.1,-36.76,-1.571,11.52,0.2],[328.75,-31,3.142,6.5,-0.1],[325.6,-44.475,1.571,0.25,0.2],[328.25,-44.5,0,5.5,0.2],[324.7,-56.37,1.571,2.14,0.2],[335.413,-41.497,-3.137,1.075,0.2],[332.528,-41.483,-3.137,1.095,0.2],[333.213,-44.7,0,0.825,0.2],[335.137,-44.7,0,0.825,0.2],[335.45,-45.288,1.571,1.375,0.2],[334.175,-47.25,3.142,2.75,0.2],[332.9,-45.975,-1.571,2.75,0.2],[277.945,16.135,-0.848,3.401,-0.1],[278.723,17.716,-2.419,0.925,-0.1],[281.2,-47.7,3.142,4,0.2],[279.3,-48.105,1.571,1.19,0.2],[279.3,-51.05,1.571,1.1,0.2],[279.2,-53.6,1.571,4,0.2],[281.245,-55.6,0,4.09,0.2],[283.2,-53.6,-1.571,4,0.2],[283.1,-49.555,-1.571,4.09,0.2],[275.75,-51.7,0,1.1,0.2],[278.695,-51.7,0,1.19,0.2],[278.65,-47.6,3.142,1.1,-0.1],[275.75,-47.6,3.142,1.1,-0.1],[277.2,-54.2,0,4,0.2],[279.2,-53.117,-1.571,1.3,0.2],[287.6,-58.75,0,2.62,0.2],[289.01,-58.082,-1.571,1.315,0.2],[289.01,-55.1,-1.571,2.45,0.2],[289.01,-52.163,-1.571,1.225,0.2],[290.455,-51.65,0,3.09,0.2],[284.178,-47.6,3.142,1.956,-0.1],[284.7,-51.65,0,3.18,0.2],[286.19,-52.163,1.571,1.225,0.2],[286.19,-55.1,1.571,2.45,0.2],[286.19,-58.082,1.571,1.315,0.2],[283.2,-53.103,1.571,1.331,0.2],[284.79,-55.1,0,3.18,0.2],[286.19,-54.488,-1.571,1.225,0.2],[283.2,-57.097,1.571,3.106,0.2],[286.19,-55.712,-1.571,1.225,0.2],[290.455,-55.1,0,3.27,0.2],[291.9,-54.656,-1.571,0.888,0.2],[289.01,-54.488,1.571,1.225,0.2],[291.9,-55.544,-1.571,0.887,0.2],[289.01,-55.712,1.571,1.225,0.2],[290.455,-58.65,0,3.09,0.2],[289.8,-58.65,3.142,1.467,0.2],[285.47825,-58.65003,3.142,1.6235,0.2],[316.9,-49.555,1.571,4.09,0.2],[316.8,-53.6,1.571,4,0.2],[318.755,-55.6,0,4.09,0.2],[320.8,-53.6,-1.571,4,0.2],[320.7,-51.05,-1.571,1.1,0.2],[320.7,-48.105,-1.571,1.19,0.2],[318.8,-47.7,3.142,4,0.2],[321.305,-51.7,0,1.19,0.2],[324.25,-51.7,0,1.1,0.2],[324.25,-47.6,3.142,1.1,-0.1],[321.35,-47.6,3.142,1.1,-0.1],[320.8,-53.117,1.571,1.3,0.2],[322.8,-54.2,0,4,0.2],[309.545,-51.65,0,3.09,0.2],[310.99,-52.163,1.571,1.225,0.2],[310.99,-55.1,1.571,2.45,0.2],[310.99,-58.082,1.571,1.315,0.2],[312.4,-58.75,0,2.62,0.2],[313.81,-58.082,-1.571,1.315,0.2],[313.81,-55.1,-1.571,2.45,0.2],[313.81,-52.163,-1.571,1.225,0.2],[315.3,-51.65,0,3.18,0.2],[315.822,-47.6,3.142,1.956,-0.1],[313.81,-54.488,1.571,1.225,0.2],[315.21,-55.1,0,3.18,0.2],[316.8,-53.103,-1.571,1.331,0.2],[313.81,-55.712,1.571,1.225,0.2],[314.593,-58.65,0,1.766,0.2],[316.8,-57.097,-1.571,3.106,0.2],[310.99,-54.488,-1.571,1.225,0.2],[308.1,-54.656,1.571,0.888,0.2],[309.545,-55.1,0,3.27,0.2],[308.1,-55.544,1.571,0.887,0.2],[309.545,-58.65,0,3.09,0.2],[310.99,-55.712,-1.571,1.225,0.2],[314.6,-58.65,3.142,1.467,0.2],[310.2,-58.65,3.142,1.467,0.2],[288.75,22.6,0,3.9,0.2],[291.25,22.7,0,1.1,0.2],[294.145,22.7,0,1.09,0.2],[294.145,26.3,3.141592653589793,1.09,0.2],[289.3,26.3,3.141592653589793,5.0,0.2],[291.3,19.4,0,1,-0.1],[294.145,19.4,0,1.09,-0.1],[290.7,21,1.571,3.2,0.2],[290.7,20.281,-1.571,2.501,0.2],[289.15,22,3.142,3.3,0.2],[287.5,20.125,1.571,3.93,0.2],[288.05,18.35,0,1.1,0.2],[290.25,18.35,0,1.1,0.2],[287.029,22,3.142,0.943,0.2],[286.95,18.35,0,1.1,0.2],[287.3,22,0,1,0.2],[266.766,-6,3.142,2.469,-0.1],[264.54,-9.1,0,1.16,0.2],[267.505,-9.1,0,1.17,0.2],[268.1,-8.5,-1.571,1,0.2],[268,-7.95,-1.571,0.1,-0.1],[268,-6.05,-1.571,0.1,-0.1],[267.9,-15,-1.571,1,0.2],[268,-11.75,-1.571,5.5,0.2],[268,-9.517,1.571,1.3,0.2],[269.225,-10.6,0,2.45,0.2],[271.43,-10.5,0,1.96,0.2],[272.31,-10.225,-1.571,0.75,0.2],[272.31,-8.375,-1.571,0.75,0.2],[270.16,-8.1,3.142,4.5,0.2],[270.4,-11.205,-1.571,1.39,0.2],[274.509,-7,-1.57,2,-0.1],[332.495,-9.1,0,1.17,0.2],[335.46,-9.1,0,1.16,0.2],[332,-6.05,1.571,0.1,-0.1],[332,-7.95,1.571,0.1,-0.1],[331.9,-8.5,1.571,1,0.2],[332,-11.75,1.571,5.5,0.2],[332.1,-15,1.571,1,0.2],[332,-9.517,-1.571,1.3,0.2],[329.84,-8.1,3.142,4.5,0.2],[327.69,-8.375,1.571,0.75,0.2],[327.69,-10.225,1.571,0.75,0.2],[328.57,-10.5,0,1.96,0.2],[330.775,-10.6,0,2.45,0.2],[329.6,-11.205,1.571,1.39,0.2],[325.499,-12,1.57,2,-0.1],[264.585,-31.1,0,1.07,0.2],[267.46,-31.1,0,1.08,0.2],[268,-30.7,-1.571,0.6,-0.1],[268,-28.3,-1.571,0.6,-0.1],[267.9,-37.25,-1.571,3.5,0.2],[266.07,-39,0,4.04,0.2],[268.35,-27.9,0,0.7,0.2],[270.15,-27.9,0,0.7,0.2],[267.9,-39.65,-1.571,1.3,0.2],[332,-28.3,1.571,0.6,-0.1],[332,-30.7,1.571,0.6,-0.1],[332.54,-31.1,0,1.08,0.2],[335.46,-31.1,0,1.16,0.2],[332.1,-37,1.571,4,0.2],[333.975,-39,0,4.13,0.2],[329.85,-27.9,0,0.7,0.2],[331.65,-27.9,0,0.7,0.2],[332.1,-39.65,1.571,1.3,0.2],[296.95,-47.7,3.142,3.5,0.2],[303.05,-47.7,3.142,3.5,0.2],[269.35,-47.6,0.0,0.7,0.082,"wc"],[271.75,-47.6,0.0,1.3,0.082,"wc"],[272.6,-47.0,0.0,0.4,0.082,"wc"],[274.35,-47.0,0.0,0.3,0.082,"wc"],[273.5,-55.3,0.0,3.4,0.082,"wc"],[272.4,-47.3,1.5708,0.6,0.082,"wc"],[274.5,-47.15,1.5708,0.9,0.082,"wc"],[275.2,-51.45,1.5708,7.7,0.082,"wc"],[271.8,-54.95,1.5708,0.7,0.082,"wc"],[269.0,-49.6,1.5708,10.0,0.082,"wc"],[270.4,-54.6,0.0,2.8,0.082,"wc"],[330.65,-47.6,3.14159,0.7,0.082,"wc"],[328.25,-47.6,3.14159,1.3,0.082,"wc"],[327.4,-47.0,3.14159,0.4,0.082,"wc"],[325.65,-47.0,3.14159,0.3,0.082,"wc"],[326.5,-55.3,3.14159,3.4,0.082,"wc"],[327.6,-47.3,1.5708,0.6,0.082,"wc"],[325.5,-47.15,1.5708,0.9,0.082,"wc"],[324.8,-51.45,1.5708,7.7,0.082,"wc"],[328.2,-54.95,1.5708,0.7,0.082,"wc"],[331.0,-49.6,1.5708,10.0,0.082,"wc"],[329.6,-54.6,3.14159,2.8,0.082,"wc"],[267.45,-28.0,0,1.1,-0.1],[335.495,-28.0,0,1.19,-0.1],[270.48,-18.945,1.570796,9.49,-0.1,"display197"],[329.52,-18.945,1.570796,9.49,-0.1,"display197"]],"doors":[[293.6,-47.6,3.142,1.8,"card"],[274.5,-43.55,-1.571,1.6,"card"],[274.5,-35.95,1.571,1.8,"open"],[325.5,-35.96,-1.57,1.8,"open"],[325.5,-43.55,1.571,1.6,"card"],[268.96,8.28,1.998,1.8,"card"],[333.81,-1.11,-1.713,1.8,"card"],[277.34,18.94,0.724,1.4,"open"],[273.5,-47,3.142,1.4,"wc"],[270.4,-47.6,3.142,1.4,"wc"],[274.5,-45.8,-1.571,1.8,"open"],[279.2,-49.6,1.571,1.8,"fire"],[277.2,-47.6,3.142,1.8,"fire"],[277.2,-51.6,0,1.8,"ev"],[287.6,-47.6,0,3,"open"],[286.29,-53.325,-1.571,1.1,"ev"],[286.29,-56.875,-1.571,1.1,"ev"],[288.91,-53.325,1.571,1.1,"ev"],[288.91,-56.875,1.571,1.1,"ev"],[326.5,-47,3.142,1.4,"wc"],[329.6,-47.6,3.142,1.4,"wc"],[325.5,-45.8,1.571,1.8,"open"],[320.8,-49.6,-1.571,1.8,"fire"],[322.8,-47.6,3.142,1.8,"fire"],[322.8,-51.6,0,1.8,"ev"],[312.4,-47.6,0,3,"open"],[313.71,-53.325,1.571,1.1,"ev"],[313.71,-56.875,1.571,1.1,"ev"],[311.09,-53.325,-1.571,1.1,"ev"],[311.09,-56.875,-1.571,1.1,"ev"],[292.7,22.6,0,1.8,"fire"],[292.7,26.4,3.141592653589793,1.8,"fire"],[292.7,19.4,0,1.8,"fire"],[289.15,18.25,0,1.1,"ev"],[285.85,18.25,0,1.1,"ev"],[290.54,17.67,1.571,2.72,"open"],[268,-7,-1.571,1.8,"fire"],[266.02,-9,0,1.8,"fire"],[272.41,-9.3,-1.571,1.1,"ev"],[270.5,-12.45,-1.571,1.1,"ev"],[274.5,-9.5,-1.571,3,"open"],[332,-7,1.571,1.8,"fire"],[333.98,-9,0,1.8,"fire"],[327.59,-9.3,1.571,1.1,"ev"],[329.5,-12.45,1.571,1.1,"ev"],[325.5,-9.5,1.571,3,"open"],[268,-29.5,-1.571,1.8,"fire"],[266.02,-31,0,1.8,"fire"],[269.25,-28,0,1.1,"ev"],[266.025,-41.6,3.142,1.8,"ev"],[274.5,-29.5,1.571,3,"open"],[332,-29.5,1.571,1.8,"fire"],[333.98,-31,0,1.8,"fire"],[330.75,-28,0,1.1,"ev"],[333.975,-41.6,-3.137,1.8,"ev"],[325.5,-29.5,1.571,3,"open"],[296.95,-51.5,3.142,1.8,"ev"],[303.05,-51.5,3.142,1.8,"ev"],[265.825,-44.6,0,1.1,"ev"],[334.175,-44.6,0,1.1,"ev"],[279.12,8.62,2.117,3,"open"],[320.88,8.62,0.992,3,"open"],[266,-28,0,1.8,"open"],[334,-28,0,1.8,"open"],[280.545,10.44,-0.86091,1.4,"open"],[319.47,10.43,0.8779,1.24,"open"],[271.79,-45.625,1.570796,0.9,"slide","wc197"],[282.8,18.25,3.141592653589793,1.04,"slide","wc197"],[320.24,20.08,3.141592653589793,1.04,"slide","wc197"]],"access18":[[35,[290.7,26.4,3.142,1.8,"fire"],[292.7,26.4,3.141592653589793,1.8,"fire"]],[8,[290.98,11.83,-0.452,1.8,"open"],null],[7,[320,-17.13,1.571,1.8,"open"],null],[6,[299.99,9.5,3.142,1.8,"open"],null],[5,[300,3.5,0,1.8,"open"],null]],"safety18":[[320.2605,-29.1543,1.570796,0,-1],[279.7395,-29.2202,-1.570796,0,-1],[279.7395,3.655,-1.570796,0,-1],[320.2605,3.655,1.570796,0,-1],[272.4059,-44.6,3.141593,0,57],[328.0314,-44.6,3.141593,1,110],[305.8338,29.2634,3.292608,0,-3],[289.5394,26.4,6.283185,1,198],[284.2,20.3436,-1.571,0,85],[301.3,-49.3207,-1.571,0,46],[330.23,-14.2998,3.142,0,101],[272.065,-8.0008,6.283593,1,223],[327.935,-7.9992,6.283593,1,234],[275.1999,-56.01,-1.571,0,56],[324.8001,-56.0075,1.571,0,111],[267.99924,-26.95002,-1.571,0,70],[327.7508,16.5134,4.03427,1,-3],[315.715,-51.55,0.0,0,178],[292.2002,-48.3224,1.571,1,52],[334.381,-47.3501,3.142,0,117],[273.6518,-41.1492,6.054593,1,55],[267.1999,-46.593,1.571,0,59],[283.0999,-57.4996,4.712593,0,147],[316.9001,-57.4996,1.570593,0,185]],"plan197":{"customerDoors":[["화장품 1",266,-28,0,1.8,"open"],["명품 잡화 2",334,-28,0,1.8,"open"],["화장품 2-2",280.545,10.44,-0.86091,1.4,"open"],["화장품 3-2",319.47,10.43,0.8779,1.24,"open"],["VALDREN",274.5,-35.95,1.571,1.8,"open"],["ONYVÈRE",275.03,-0.8,1.795,1.8,"open"],["FERNOLÉ",324.94,-0.74,-1.806,1.8,"open"],["ORLAVIN",325.5,-35.96,-1.57,1.8,"open"]],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[9.115,62.72,11.79,64.53],"door":[11.79,63.625,"E",0.9],"automatic":true,"wheelchair":true,"baby":true},{"name":"장애인·가족 겸용 화장실(남측)","room":[21.5,-2.85,24.1,-0.25],"door":[22.8,-0.25,"N",1.04],"automatic":true,"wheelchair":true,"baby":true},{"name":"장애인·가족 겸용 화장실(동측)","room":[58.94,-4.68,61.54,-2.08],"door":[60.24,-2.08,"N",1.04],"automatic":true,"wheelchair":true,"baby":true}],"heads":[],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":false},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":false}],"shutters":[{"id":"ESC-W","closed":true,"line":[[14.5,31],[10.5,31],[10.5,46],[14.5,46]]},{"id":"ESC-E","closed":true,"line":[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]},{"id":"ESC-S","closed":true,"line":[[60.47,1.47],[47.23,-5.57],[45.35,-2.04],[58.59,5.01]]},{"id":"ATRIUM","closed":true,"line":[[20.0,14.0],[20.015,13.607],[20.062,13.215],[20.139,12.825],[20.246,12.436],[20.384,12.049],[20.553,11.666],[20.751,11.286],[20.979,10.91],[21.236,10.539],[21.522,10.173],[21.837,9.813],[22.18,9.46],[22.55,9.114],[22.947,8.775],[23.371,8.444],[23.82,8.122],[24.294,7.809],[24.792,7.506],[25.314,7.212],[25.858,6.929],[26.424,6.657],[27.011,6.396],[27.618,6.147],[28.244,5.91],[28.889,5.685],[29.55,5.474],[30.228,5.275],[30.92,5.09],[31.627,4.919],[32.346,4.761],[33.078,4.618],[33.82,4.489],[34.571,4.375],[35.331,4.276],[36.098,4.192],[36.871,4.123],[37.649,4.069],[38.431,4.031],[39.215,4.008],[40.0,4.0],[40.785,4.008],[41.569,4.031],[42.351,4.069],[43.129,4.123],[43.902,4.192],[44.669,4.276],[45.429,4.375],[46.18,4.489],[46.922,4.618],[47.654,4.761],[48.373,4.919],[49.08,5.09],[49.772,5.275],[50.45,5.474],[51.111,5.685],[51.756,5.91],[52.382,6.147],[52.989,6.396],[53.576,6.657],[54.142,6.929],[54.686,7.212],[55.208,7.506],[55.706,7.809],[56.18,8.122],[56.629,8.444],[57.053,8.775],[57.45,9.114],[57.82,9.46],[58.163,9.813],[58.478,10.173],[58.764,10.539],[59.021,10.91],[59.249,11.286],[59.447,11.666],[59.616,12.049],[59.754,12.436],[59.861,12.825],[59.938,13.215],[59.985,13.607],[60.0,14.0],[60,59],[58,61.5],[55,62],[25,62],[22,61.5],[20,59]]}],"frontage":[{"id":"1F-03","name":"VALDREN","face":[274.5,-35.95,1.570796,2.55],"entry":[274.5,-35.95,1.571,1.8,"open"],"kind":"기존 주 출입구"},{"id":"1F-04","name":"paleyne","face":[274.5,-29.5,1.5707963267948966,1.78],"entry":[274.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[266,-28,0,1.8,"open"],"frontRoute198":[[274.5,-29.5],[268,-29.5],[266,-29.5],[266,-28]],"shared":true},{"id":"1F-05","name":"ONYVÈRE","face":[275.03,-0.8,1.795,2.46],"entry":[275.03,-0.8,1.795,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"1F-06","name":"QUIVELLE","face":[280.548,10.446,2.275,1.55],"entry":[280.545,10.44,-0.86091,1.4,"open"],"kind":"기존 주 출입구"},{"id":"1F-09","name":"FERNOLÉ","face":[324.94,-0.74,-1.806,2.46],"entry":[324.94,-0.74,-1.806,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"1F-10","name":"TALVÉO","face":[319.505,10.427,-2.275,1.55],"entry":[319.47,10.43,0.8779,1.24,"open"],"kind":"기존 주 출입구"},{"id":"1F-11","name":"HALVIQUE","face":[325.5,-29.5,-1.5707963267948966,1.78],"entry":[325.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[334,-28,0,1.8,"open"],"frontRoute198":[[325.5,-29.5],[332,-29.5],[334,-29.5],[334,-28]],"shared":true},{"id":"1F-12","name":"ORLAVIN","face":[325.5,-35.96,-1.570796,2.55],"entry":[325.5,-35.96,-1.57,1.8,"open"],"kind":"기존 주 출입구"}]}},
{"h":6,"rise":6,"name":"해외 명품 · 시계 · 주얼리 · VIP 상담실","zones":[["lux","해외 명품 A(앵커)",[[[46.46,77.81],[48,77.69],[48,65.6],[32,65.6],[32,77.7],[34.62,77.86],[34.7,76.06],[37.3,76.17],[37.22,77.97],[39.99,78],[42.76,77.97]],[[35.45,66.05],[38.45,66.05],[38.45,69.05],[35.45,69.05]],[[41.55,66.05],[44.55,66.05],[44.55,69.05],[41.55,69.05]]]],["lux","해외 명품 C",[[[14.59,57.75],[14.5,56.08],[14.5,49],[8,49],[8,59.6],[11.71,59.6],[14.83,58.87]]]],["lux","해외 명품 D",[[[4,31],[4,46],[8,46],[8,41.59],[10.5,41.59],[10.5,32.3],[8,32.3],[8,35],[4.05,35],[4.05,31]]]],["jew","주얼리 1",[[[10.72,3.05],[9.69,4.58],[10.05,4.06],[11.58,5],[10.22,7.22],[8.68,6.27],[8.74,6.17],[8.29,6.98],[7.86,7.79],[7.07,9.47],[6.37,11.17],[5.76,12.92],[5.23,14.69],[5.01,15.59],[4.8,16.49],[4.46,18.3],[4.21,20.14],[4.13,21.06],[4.06,21.98],[4,23.94],[10,24],[14.51,24],[14.56,22.56],[14.64,21.46],[14.79,20.25],[14.98,19.1],[15.25,17.9],[15.54,16.83],[15.92,15.66],[16.34,14.55],[16.77,13.53],[17.26,12.47],[17.84,11.39],[18.45,10.37],[19.13,9.36],[19.78,8.47],[21.09,6.92],[13.22,-0.04],[11.84,1.58]]]],["lux","해외 명품 E",[[[40.93,-11.98],[39.09,-11.98],[37.6,-11.91],[37.79,-10.12],[35.2,-9.85],[35.01,-11.64],[35.4,-11.69],[34.49,-11.57],[32.67,-11.24],[30.87,-10.82],[29.09,-10.3],[28.22,-10.01],[27.35,-9.7],[25.64,-9],[23.96,-8.22],[22.33,-7.36],[20.74,-6.4],[19.21,-5.38],[17.73,-4.27],[17.01,-3.69],[15.61,-2.48],[14.29,-1.19],[13.22,-0.04],[21.09,6.92],[22.31,5.65],[23.23,4.8],[23.94,4.21],[25.08,3.33],[25.98,2.72],[27.03,2.06],[26.79,2.2],[25.6,2.2],[25.6,-0.25],[24.2,-0.25],[24.2,-4],[26.8,-4],[26.8,-8.4],[34.6,-8.4],[34.6,-0.91],[34.41,-0.87],[35.54,-1.1],[36.77,-1.29],[37.92,-1.4],[39.08,-1.47],[40.25,-1.49],[41.47,-1.44],[42.57,-1.36],[43.54,-1.24],[45.01,-11.64],[42.78,-11.89]],[[34.75,-4.25],[37.35,-4.25],[37.35,-1.65],[34.75,-1.65]]]],["lux","해외 명품 F",[[[63.71,-3.08],[63.01,-3.67],[63.27,-3.45],[62.15,-2.04],[60.11,-3.65],[61.23,-5.06],[61.56,-4.82],[60.81,-5.36],[60.05,-5.9],[58.49,-6.88],[57.69,-7.34],[55.23,-8.62],[53.53,-9.36],[51.8,-10],[50.04,-10.57],[48.25,-11.03],[46.45,-11.42],[45.01,-11.64],[43.54,-1.24],[45.23,-0.95],[46.31,-0.69],[47.49,-0.36],[48.57,0],[49.71,0.43],[50.8,0.91],[51.86,1.44],[52.81,1.97],[53.87,2.61],[54.64,3.13],[55.64,3.89],[56.46,4.55],[57.34,5.32],[58.25,6.21],[59.03,7.04],[66.8,-0.02],[66.37,-0.51],[65.06,-1.82]],[[47.23,-5.57],[60.47,1.47],[58.59,5.01],[45.35,-2.04]]]],["jew","주얼리 2",[[[75.78,20.16],[75.59,18.72],[73.82,19.05],[73.35,16.5],[75.12,16.17],[75.2,16.51],[74.78,14.71],[74.25,12.94],[73.63,11.19],[72.94,9.48],[72.15,7.81],[71.72,7],[71.27,6.18],[70.32,4.6],[69.81,3.83],[68.74,2.33],[67.58,0.88],[66.8,-0.02],[59.03,7.04],[59.89,8.08],[60.71,9.13],[61.93,11.02],[62.52,12.05],[63.06,13.14],[63.44,13.99],[63.88,15.12],[64.25,16.17],[64.59,17.31],[64.87,18.44],[65.11,19.65],[65.28,20.73],[65.4,21.95],[65.49,24],[70,24],[75.99,23.87],[75.93,22]]]],["lux","해외 명품 G",[[[76,46],[76,31],[75.95,31],[75.95,35],[72,35],[72,32.3],[69.5,32.3],[69.5,41.59],[72,41.59],[72,46]]]],["lux","해외 명품 H",[[[72,49],[65.5,49],[65.5,52.13],[72,52.13]]]],["service","VIP 상담실(17층에서 옮김)",[[[65.5,52.13],[65.47,57.12],[65.2,58.89],[68.15,59.6],[72,59.6],[72,52.13]]]],["staff","직원 EV 홀·뒷길(서)",[[[11.71,59.6],[4,59.6],[4,62.6],[7.2,62.6],[7.2,67.6],[7.41,67.6],[7.41,69.98],[9,69.98],[9,62.6],[14.5,62.6],[14.5,60.5],[15.4,60.5],[15.09,59.79],[14.83,58.87]]]],["store","쓰레기 잠깐(서)",[[[4.87,67.16],[5.06,67.6],[7.2,67.6],[7.2,65.35],[4.32,65.35],[4.57,66.28]]]],["store","창고(서)",[[[6.13,69.62],[6.389412,69.98],[7.41,69.98],[7.41,67.6],[5.06,67.6],[5.65,68.83]]]],["staff","짧은 휴게(서)",[[[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,73.3],[11.8,73.3],[11.8,72.6],[9,72.6],[9,69.98],[6.389412,69.98],[6.67,70.37],[7.25,71.09]],[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]]],["staff","직원 EV 홀·뒷길(동)",[[[71,69.98],[72.59,69.98],[72.59,67.6],[72.8,67.6],[72.8,62.6],[76,62.6],[76,59.6],[68.15,59.6],[65.2,58.89],[65.07,59.33],[64.6,60.5],[65.5,60.5],[65.5,62.6],[71,62.6]]]],["store","쓰레기 잠깐(동)",[[[75.42,66.3],[75.68,65.35],[72.8,65.35],[72.8,67.6],[74.93,67.6]]]],["store","창고(동)",[[[74.76,68.02],[74.93,67.6],[72.59,67.6],[72.59,69.98],[73.607576,69.98],[73.86,69.64],[74.34,68.85]]]],["staff","짧은 휴게(동)",[[[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.607576,69.98],[71,69.98],[71,72.6],[68.2,72.6],[68.2,73.3],[64.8,73.3],[64.8,75.35],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49]],[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]]],["store","매장 창고(해외 명품 A(앵커))",[[[34.62,77.86],[37.22,77.97],[37.3,76.17],[34.7,76.06]]]],["store","매장 창고(주얼리 1)",[[[9.69,4.58],[8.68,6.27],[10.22,7.22],[11.58,5],[10.05,4.06]]]],["store","매장 창고(해외 명품 E)",[[[37.6,-11.91],[36.32,-11.81],[35.01,-11.64],[35.2,-9.85],[37.79,-10.12]]]],["store","매장 창고(해외 명품 F)",[[[63.27,-3.45],[61.23,-5.06],[60.11,-3.65],[62.15,-2.04]]]],["store","매장 창고(주얼리 2)",[[[75.59,18.72],[75.38,17.41],[75.12,16.17],[73.35,16.5],[73.82,19.05]]]]],"cores":[["wc","A","여자 화장실",[[12.4,65],[14.5,65],[14.5,65.6],[15.2,65.6],[15.2,73.3],[12.4,73.3]]],["wc","A","남자 화장실",[[9,65.6],[12.4,65.6],[12.4,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]],["stair","A","계단",[[23.2,65.6],[19.2,65.6],[19.2,73.6],[23.2,73.6]]],["vest","A","부속실",[[15.2,65.6],[15.2,69.6],[19.2,69.6],[19.2,65.6]]],["ev","A","비상용 EV",[[15.2,72.2],[19.2,72.2],[19.2,69.6],[15.2,69.6]]],["ev","A","고객 EV 1",[[26.29,69.55],[23.2,69.55],[23.2,73.1],[26.29,73.1]]],["ev","A","고객 EV 2",[[26.29,73.1],[23.2,73.1],[23.2,76.65],[26.29,76.65]]],["ev","A","고객 EV 3",[[28.91,73.1],[32,73.1],[32,69.55],[28.91,69.55]]],["ev","A","고객 EV 4",[[32,76.65],[32,73.1],[28.91,73.1],[28.91,76.65]]],["wc","B","여자 화장실",[[67.6,65],[65.5,65],[65.5,65.6],[64.8,65.6],[64.8,73.3],[67.6,73.3]]],["wc","B","남자 화장실",[[71,65.6],[67.6,65.6],[67.6,73.3],[68.2,73.3],[68.2,72.6],[71,72.6]]],["stair","B","계단",[[56.8,65.6],[56.8,73.6],[60.8,73.6],[60.8,65.6]]],["vest","B","부속실",[[60.8,69.6],[64.8,69.6],[64.8,65.6],[60.8,65.6]]],["ev","B","비상용 EV",[[64.8,72.2],[64.8,69.6],[60.8,69.6],[60.8,72.2]]],["ev","B","고객 EV 1",[[53.71,69.55],[53.71,73.1],[56.8,73.1],[56.8,69.55]]],["ev","B","고객 EV 2",[[53.71,73.1],[53.71,76.65],[56.8,76.65],[56.8,73.1]]],["ev","B","고객 EV 3",[[51.09,73.1],[51.09,69.55],[48,69.55],[48,73.1]]],["ev","B","고객 EV 4",[[51.09,73.1],[48,73.1],[48,76.65],[51.09,76.65]]],["stair","S","계단",[[26.8,-8.4],[26.8,-4.6],[34.6,-4.6],[34.6,-8.4]]],["vest","S","부속실",[[30.8,-1.4],[34.6,-1.4],[34.6,-4.6],[30.8,-4.6]]],["ev","S","고객 EV 1",[[30.8,-0.25],[30.8,-4],[27.5,-4],[27.5,-0.25]]],["ev","S","고객 EV 2",[[27.5,-4],[24.2,-4],[24.2,-0.25],[27.5,-0.25]]],["vest","W1","부속실",[[8,27],[8,24],[4.05,24],[4.05,27]]],["stair","W1","계단",[[8,27],[4.05,27],[4.05,35],[8,35]]],["ev","W1","고객 EV 1",[[8,26],[8,28.6],[12.41,28.6],[12.41,26]]],["ev","W1","고객 EV 2",[[8,32.3],[10.5,32.3],[10.5,28.6],[8,28.6]]],["vest","E1","부속실",[[72,24],[72,27],[75.95,27],[75.95,24]]],["stair","E1","계단",[[72,35],[75.95,35],[75.95,27],[72,27]]],["ev","E1","고객 EV 1",[[72,28.6],[72,26],[67.59,26],[67.59,28.6]]],["ev","E1","고객 EV 2",[[72,28.6],[69.5,28.6],[69.5,32.3],[72,32.3]]],["vest","W2","부속실",[[4.05,46],[4.05,49],[8,49],[8,46]]],["stair","W2","계단",[[4.05,57],[8,57],[8,49],[4.05,49]]],["ev","W2","고객 EV",[[10.5,46],[10.5,41.59],[8,41.59],[8,46]]],["ev","W2","화물 EV",[[8,57],[4.05,57],[4.05,59.6],[8,59.6]]],["vest","E2","부속실",[[75.95,49],[75.95,46],[72,46],[72,49]]],["stair","E2","계단",[[75.95,49],[72,49],[72,57],[75.95,57]]],["ev","E2","고객 EV",[[69.5,41.59],[69.5,46],[72,46],[72,41.59]]],["ev","E2","화물 EV",[[72,59.6],[75.95,59.6],[75.95,57],[72,57]]],["esc","ESC-W","에스컬레이터",[[10.5,46],[14.5,46],[14.5,31],[10.5,31]]],["esc","ESC-E","에스컬레이터",[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]],["esc","ESC-S","에스컬레이터",[[58.59,5.01],[60.47,1.47],[47.23,-5.57],[45.35,-2.04]]],["ev","W3","직원 EV",[[4.45,65.35],[7.2,65.35],[7.2,62.6],[4.45,62.6]]],["ev","E3","직원 EV",[[75.55,62.6],[72.8,62.6],[72.8,65.35],[75.55,65.35]]],["wc","W","장애인·가족 겸용 화장실",[[9.115,62.72],[11.79,62.72],[11.79,64.53],[9.115,64.53]]],["wc","SW","장애인·가족 겸용 화장실(남측)",[[34.75,-4.25],[37.35,-4.25],[37.35,-1.65],[34.75,-1.65]]],["shaft","OH-1W","서측 하역 EV 승강로 상부",[[35.45,66.05],[38.45,66.05],[38.45,69.05],[35.45,69.05]]],["shaft","OH-1E","동측 하역 EV 승강로 상부",[[41.55,66.05],[44.55,66.05],[44.55,69.05],[41.55,69.05]]],["shaft","PS-W","배관 샤프트",[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]],["shaft","DS-W","설비 샤프트",[[15.6,72.36],[16.46,72.36],[16.46,73.26],[15.6,73.26]]],["shaft","PS-E","배관 샤프트",[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]],["shaft","DS-E","설비 샤프트",[[63.54,72.36],[64.4,72.36],[64.4,73.26],[63.54,73.26]]]],"edges":[[325.315,-40.215,-1.402,1.369,-0.1],[325.46,-39.12,-1.5,0.842,-0.1],[325.49,-38.56,-1.571,0.28,-0.1],[325.491,-35.045,-1.571,3.15,-0.1],[325.492,-31.335,-1.571,0.67,-0.1],[325.5,-7.17,-1.571,1.66,-0.1],[325.495,-6.135,-1.595,0.41,-0.1],[318.66,11.353,-2.312,0.859,-0.1],[318.286,11.754,-2.356,0.238,-0.1],[316.771,13.182,-2.413,0.325,-0.1],[316.145,13.7,-2.46,1.301,-0.1],[315.14,14.49,-2.492,1.256,-0.1],[307.785,18.26,-2.827,1.23,-0.1],[306.84,18.541,-2.893,0.742,-0.1],[303.2303,19.2849,-2.997,0.6276,-0.1],[302.285,19.38,-3.064,1.274,-0.1],[301.1,19.455,-3.097,1.101,-0.1],[300.16,19.48,3.142,0.78,-0.1],[297.64843,19.37204,3.048,0.6497,-0.1],[286.155,15.39,2.581,0.413,-0.1],[285.53,14.975,2.546,1.087,-0.1],[284.58,14.285,2.485,1.262,-0.1],[283.655,13.55,2.452,1.101,-0.1],[282.77,12.775,2.395,1.253,-0.1],[281.92,11.96,2.356,1.103,-0.1],[281.25,11.257,2.3,0.84,-0.1],[274.507,-6.369,1.603,0.442,-0.1],[274.5,-7.295,1.571,1.41,-0.1],[274.5,-12.044,1.571,2.088,-0.1],[274.5,-33.025,1.571,4.05,-0.1],[274.5,-37.465,1.571,1.23,-0.1],[274.525,-38.66,1.528,1.161,-0.1],[274.57,-39.495,1.493,0.512,-0.1],[274.635,-40,1.393,0.508,-0.1],[274.785,-40.7,1.342,0.924,-0.1],[274.895,-41.5,1.268,0.671,0.2],[275.153,-42.185,1.159,0.775,0.2],[274.4,-43.877,1.571,0.955,0.2],[274.5,-44.627,1.571,0.545,-0.1],[275.4,-47.6,0,1.8,-0.1],[278.55,-47.6,0,0.9,-0.1],[281,-47.7,0,4,0.2],[284.55,-47.6,0,3.1,-0.1],[294.1,-47.6,0,10,-0.1],[305.9,-47.6,0,10,-0.1],[315.2,-47.6,0,2.6,-0.1],[318.5,-47.7,0,4,0.2],[321.2,-47.6,0,1.4,-0.1],[324.6,-47.6,0,1.8,-0.1],[325.5,-44.627,-1.571,0.545,-0.1],[325.6,-43.877,-1.571,0.955,0.2],[324.928,-41.952,-1.189,1.261,0.2],[325.231,-41.138,-1.284,0.459,0.2],[308.1,-55.579,-1.571,8.221,0.2],[308,-50.969,-1.571,0.999,-0.1],[308,-48.135,-1.571,1.07,-0.1],[292,-48.135,1.571,1.07,-0.1],[292,-50.971,1.571,1.002,-0.1],[291.9,-55.586,1.571,8.228,0.2],[294.76,-58.964,-1.527,1.802,0.2],[294.896,-58.168,0.042,0.401,0.2],[297.095,-58.261,0.042,0.401,0.2],[297.16,-59.066,1.615,1.802,0.2],[274.5,-33.733,-1.571,2.634,-0.1],[273.325,-31,3.142,2.35,-0.1],[269.175,-31,3.142,2.35,-0.1],[267.9,-36.3,1.571,10.6,0.2],[269.855,-41.7,0,3.71,0.2],[273.293,-41.332,-0.23,3.204,0.2],[274.75,-40.497,-1.782,0.764,-0.1],[264.55,-28.0,0,1.1,-0.1],[268.1,-25.795,-1.571,4.41,0.2],[269.25,-23.69,0,2.5,0.2],[269.25,-14.2,3.142,2.5,0.2],[267.9,-15.65,1.571,2.7,0.2],[266.025,-16.9,3.142,3.95,0.2],[270.763,13.385,0.551,1.796,0.2],[271.442,12.967,2.12,0.2,0.2],[270.292,11.089,2.12,0.603,0.2],[269.503,11.34,-2.589,1.809,0.2],[267,-5.97,0.01,6,-0.1],[270.18,-6,0,0.36,-0.1],[273.335,-6,0,2.35,-0.1],[277.155,14.56,-2.418,10.506,-0.1],[297.596,29.004,1.465,1.8,0.2],[297.482,28.188,3.037,0.598,0.2],[295.292,27.96,3.037,0.207,0.2],[295.204,28.756,-1.677,1.8,0.2],[281.395,11.398,-0.805,0.881,-0.1],[284.75,18.35,3.142,1.1,0.2],[284.3,20.125,-1.571,3.75,0.2],[285.5,21.9,0,2.6,0.2],[286.9,24.2,-1.571,4.4,0.2],[290.7,26.3,0,7.8,0.2],[294.5,24.403,1.571,3.995,0.2],[294.6,20.658,1.571,3.495,-0.1],[297.728,19.382,-0.095,0.385,-0.1],[297.946,19.402,-0.06,0.052,-0.1],[301.267,19.448,0.041,0.407,-0.1],[301.653,19.427,0.073,0.368,-0.1],[303.2979,19.27,0.123,0.4888,-0.1],[304.275,24.44,-1.43,10.503,-0.1],[322.632,20.807,2.242,1.801,0.2],[322.042,20.252,-2.473,0.432,0.2],[320.316,21.615,-2.473,0.367,0.2],[320.748,22.293,-0.899,1.801,0.2],[308.39,18.06,0.321,0.379,-0.1],[316.323,13.56,0.678,0.351,-0.1],[316.607,13.322,0.719,0.39,-0.1],[318.225,11.814,0.774,0.069,-0.1],[318.51,11.513,0.817,0.759,-0.1],[320.6422,12.4272,-0.737,4.3594,-0.1],[324.021,15.4939,-0.737,1.1665,-0.1],[326.2938,17.5566,-0.737,1.3721,-0.1],[334.687,-0.787,2.958,1.8,0.2],[333.866,-0.75,-1.753,0.573,0.2],[333.468,1.41,-1.753,0.22,0.2],[334.253,1.567,-0.184,1.8,0.2],[326.665,-6,0,2.35,-0.1],[329.82,-6,0,0.36,-0.1],[332.995,-5.935,-0.022,5.991,-0.1],[333.975,-16.9,3.142,3.95,0.2],[332.1,-15.65,-1.571,2.7,0.2],[330.75,-14.2,3.142,2.5,0.2],[330.75,-23.69,0,2.5,0.2],[331.9,-25.795,1.571,4.41,0.2],[332.55,-28.0,0,1.1,-0.1],[330.825,-31,3.142,2.35,-0.1],[326.675,-31,3.142,2.35,-0.1],[325.5,-31.335,1.571,0.67,-0.1],[328.75,-34.13,0,6.5,-0.1],[332.1,-32.565,-1.571,3.13,0.2],[326.652,-41.342,0.236,3.034,0.2],[330.075,-41.7,0,3.85,0.2],[332.1,-37.865,-1.571,7.47,0.2],[267.39,-41.5,3.142,0.93,0.2],[264.563,-41.5,3.142,1.125,0.2],[267.1,-46.044,1.571,2.887,0.2],[267.2,-47.529,1.571,0.082,0.2],[267.41,-49.67,1.571,0.14,0.082],[267.41,-51.335,1.571,1.29,0.082],[271.75,-44.5,0,5.5,0.2],[274.4,-44.39,-1.571,0.42,0.2],[274.799,-41.127,-1.846,0.478,0.2],[266.235,-49.6,0,2.35,0.2],[267.2,-49.485,-1.571,0.23,0.2],[265.76,-47.25,3.142,2.88,0.2],[267.27,-51.98,0,1.46,0.082],[268.975,-51.98,0,0.05,0.082],[275.3,-56.33,-1.571,2.06,0.2],[332.59,-51.335,-1.571,1.29,0.082],[332.59,-49.67,-1.571,0.14,0.082],[332.8,-47.529,-1.571,0.082,0.2],[332.9,-46.044,-1.571,2.887,0.2],[333.213,-44.7,0,0.825,0.2],[335.363,-44.7,0,1.275,0.2],[335.438,-41.5,3.142,1.125,0.2],[332.575,-41.5,3.142,1,0.2],[325.6,-44.39,1.571,0.42,0.2],[328.25,-44.5,0,5.5,0.2],[334.24,-47.25,3.142,2.88,0.2],[332.8,-49.485,1.571,0.23,0.2],[333.76,-49.6,0,2.34,0.2],[331.025,-51.98,0,0.05,0.082],[332.73,-51.98,0,1.46,0.082],[324.7,-56.325,1.571,2.05,0.2],[274.5,-44.75,-1.571,0.3,-0.1],[281.2,-47.7,3.142,4,0.2],[279.3,-48.15,1.571,1.1,0.2],[279.3,-51.05,1.571,1.1,0.2],[279.2,-53.6,1.571,4,0.2],[281.2,-55.6,0,4,0.2],[283.2,-53.6,-1.571,4,0.2],[283.1,-49.6,-1.571,4,0.2],[275.75,-51.7,0,1.1,0.2],[278.65,-51.7,0,1.1,0.2],[278.65,-47.6,3.142,1.1,-0.1],[275.75,-47.6,3.142,1.1,-0.1],[277.2,-54.2,0,4,0.2],[279.2,-53.117,-1.571,1.3,0.2],[287.6,-58.75,0,2.62,0.2],[289.01,-55.1,-1.571,7.1,0.2],[290.455,-51.65,0,3.09,0.2],[284.178,-47.6,3.142,1.956,-0.1],[284.745,-51.65,0,3.09,0.2],[286.19,-52.163,1.571,1.225,0.2],[286.19,-55.1,1.571,2.45,0.2],[286.19,-58.038,1.571,1.225,0.2],[283.2,-53.103,1.571,1.331,0.2],[284.745,-55.1,0,3.09,0.2],[286.19,-54.488,-1.571,1.225,0.2],[283.2,-57.097,1.571,3.106,0.2],[286.19,-55.712,-1.571,1.225,0.2],[290.455,-55.1,0,3.09,0.2],[291.9,-54.656,-1.571,0.888,0.2],[289.01,-54.434,1.571,1.331,0.2],[291.9,-55.544,-1.571,0.887,0.2],[289.01,-55.766,1.571,1.331,0.2],[290.455,-58.65,0,3.09,0.2],[289.8,-58.65,3.142,1.467,0.2],[285.47825,-58.65003,3.142,1.6235,0.2],[325.5,-44.75,1.571,0.3,-0.1],[316.9,-49.6,1.571,4,0.2],[316.8,-53.6,1.571,4,0.2],[318.8,-55.6,0,4,0.2],[320.8,-53.6,-1.571,4,0.2],[320.7,-51.05,-1.571,1.1,0.2],[320.7,-48.15,-1.571,1.1,0.2],[318.8,-47.7,3.142,4,0.2],[321.35,-51.7,0,1.1,0.2],[324.25,-51.7,0,1.1,0.2],[324.25,-47.6,3.142,1.1,-0.1],[321.35,-47.6,3.142,1.1,-0.1],[320.8,-53.117,1.571,1.3,0.2],[322.8,-54.2,0,4,0.2],[309.545,-51.65,0,3.09,0.2],[310.99,-55.1,1.571,7.1,0.2],[312.4,-58.75,0,2.62,0.2],[313.81,-58.038,-1.571,1.225,0.2],[313.81,-55.1,-1.571,2.45,0.2],[313.81,-52.163,-1.571,1.225,0.2],[315.255,-51.65,0,3.09,0.2],[315.822,-47.6,3.142,1.956,-0.1],[313.81,-54.488,1.571,1.225,0.2],[315.255,-55.1,0,3.09,0.2],[316.8,-53.103,-1.571,1.331,0.2],[313.81,-55.712,1.571,1.225,0.2],[314.593,-58.65,0,1.766,0.2],[316.8,-57.097,-1.571,3.106,0.2],[310.99,-54.434,-1.571,1.331,0.2],[308.1,-54.656,1.571,0.888,0.2],[309.545,-55.1,0,3.09,0.2],[308.1,-55.544,1.571,0.887,0.2],[309.545,-58.65,0,3.09,0.2],[310.99,-55.766,-1.571,1.331,0.2],[314.6,-58.65,3.142,1.467,0.2],[310.2,-58.65,3.142,1.467,0.2],[288.75,22.6,0,3.9,0.2],[291.25,22.7,0,1.1,0.2],[294.1,22.7,0,1,0.2],[294.5,22.838,-1.571,0.475,0.2],[291.3,19.4,0,1,-0.1],[294.1,19.4,0,1,-0.1],[294.6,21.914,-1.571,1.371,-0.1],[290.7,21,1.571,3.2,0.2],[290.7,20.281,-1.571,2.501,0.2],[289.15,22,3.142,3.3,0.2],[287.5,20.125,1.571,3.75,0.2],[288.05,18.35,0,1.1,0.2],[290.25,18.35,0,1.1,0.2],[287.029,22,3.142,0.943,0.2],[286.321,21.9,3.142,0.471,0.2],[286.95,18.35,0,1.1,0.2],[286.9,22.45,1.571,0.3,0.2],[287.3,22,0,1,0.2],[290.7,22.15,-1.571,0.3,0.2],[290.7,19.215,1.571,0.37,0.2],[268.1,-8.5,-1.571,1,0.2],[268,-7.95,-1.571,0.1,-0.1],[268,-6.05,-1.571,0.1,-0.1],[266.766,-6,3.142,2.469,-0.1],[264.585,-9.1,0,1.07,0.2],[267.46,-9.1,0,1.08,0.2],[267.9,-15,-1.571,1,0.2],[268,-11.75,-1.571,5.5,0.2],[268,-9.517,1.571,1.3,0.2],[269.225,-10.6,0,2.45,0.2],[271.43,-10.5,0,1.96,0.2],[272.31,-10.225,-1.571,0.75,0.2],[272.31,-8.375,-1.571,0.75,0.2],[270.205,-8.1,3.142,4.41,0.2],[270.4,-11.25,-1.571,1.3,0.2],[268,-14.069,1.571,0.463,0.2],[274.508,-7.467,-1.57,1.067,-0.1],[332,-6.05,1.571,0.1,-0.1],[332,-7.95,1.571,0.1,-0.1],[331.9,-8.5,1.571,1,0.2],[332.54,-9.1,0,1.08,0.2],[335.415,-9.1,0,1.07,0.2],[332,-11.75,1.571,5.5,0.2],[332.1,-15,1.571,1,0.2],[332,-9.517,-1.571,1.3,0.2],[329.795,-8.1,3.142,4.41,0.2],[327.69,-8.375,1.571,0.75,0.2],[327.69,-10.225,1.571,0.75,0.2],[328.57,-10.5,0,1.96,0.2],[330.775,-10.6,0,2.45,0.2],[329.6,-11.25,1.571,1.3,0.2],[332,-14.069,-1.571,0.463,0.2],[325.499,-12,1.57,2,-0.1],[264.585,-31.1,0,1.07,0.2],[267.46,-31.1,0,1.08,0.2],[268,-30.7,-1.571,0.6,-0.1],[268,-28.3,-1.571,0.6,-0.1],[266.025,-39,0,3.95,0.2],[267.9,-37.25,-1.571,3.5,0.2],[268.35,-27.9,0,0.7,0.2],[270.15,-27.9,0,0.7,0.2],[267.9,-39.65,-1.571,1.3,0.2],[332,-28.3,1.571,0.6,-0.1],[332,-30.7,1.571,0.6,-0.1],[332.54,-31.1,0,1.08,0.2],[335.415,-31.1,0,1.07,0.2],[332.1,-33,1.571,1,0.2],[333.975,-39,0,3.95,0.2],[329.85,-27.9,0,0.7,0.2],[331.65,-27.9,0,0.7,0.2],[332.1,-40.083,1.571,1.3,0.2],[269.35,-47.6,0.0,0.7,0.082,"wc"],[271.75,-47.6,0.0,1.3,0.082,"wc"],[272.6,-47.0,0.0,0.4,0.082,"wc"],[274.35,-47.0,0.0,0.3,0.082,"wc"],[273.5,-55.3,0.0,3.4,0.082,"wc"],[272.4,-47.3,1.5708,0.6,0.082,"wc"],[274.5,-47.15,1.5708,0.9,0.082,"wc"],[275.2,-51.45,1.5708,7.7,0.082,"wc"],[271.8,-54.95,1.5708,0.7,0.082,"wc"],[269.0,-49.6,1.5708,10.0,0.082,"wc"],[270.4,-54.6,0.0,2.8,0.082,"wc"],[330.65,-47.6,3.14159,0.7,0.082,"wc"],[328.25,-47.6,3.14159,1.3,0.082,"wc"],[327.4,-47.0,3.14159,0.4,0.082,"wc"],[325.65,-47.0,3.14159,0.3,0.082,"wc"],[326.5,-55.3,3.14159,3.4,0.082,"wc"],[327.6,-47.3,1.5708,0.6,0.082,"wc"],[325.5,-47.15,1.5708,0.9,0.082,"wc"],[324.8,-51.45,1.5708,7.7,0.082,"wc"],[328.2,-54.95,1.5708,0.7,0.082,"wc"],[331.0,-49.6,1.5708,10.0,0.082,"wc"],[329.6,-54.6,3.14159,2.8,0.082,"wc"],[305.9065,18.8062,-2.962,1.2104,-0.1],[317.56,12.47,0.774,1.813,-0.1],[321.7504,20.3462,-2.473,0.1553,0.2],[320.5682,21.2801,-2.473,0.4577,0.2],[267.45,-28.0,0,1.1,-0.1],[335.45,-28.0,0,1.1,-0.1],[297.35,19.526,1.570796,0.248,-0.1],[270.48,-18.945,1.570796,9.49,-0.1,"display197"],[329.52,-18.945,1.570796,9.49,-0.1,"display197"]],"doors":[[300,-47.6,0,1.8,"open"],[292,-49.57,1.571,1.8,"open"],[308,-49.57,-1.571,1.8,"open"],[274.5,-35.95,-1.571,1.8,"open"],[271.25,-31,3.142,1.8,"open"],[271.26,-6,0,1.8,"open"],[298.87,19.46,-0.06,1.8,"open"],[285.6,16.56,-1.571,1.8,"open"],[322.92,14.5,-0.737,1.8,"open"],[304.43,19.1,-2.97,1.8,"open"],[325.12,16.49,-0.737,1.8,"open"],[328.74,-6,0,1.8,"open"],[325.5,-32.57,1.571,1.8,"open"],[328.75,-31,3.142,1.8,"open"],[325.49,-37.52,-1.57,1.8,"open"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"],[267.2,-48.47,-1.571,1.8,"card"],[267.41,-50.215,1.571,0.95,"card"],[268.475,-51.98,0,0.95,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"],[332.8,-48.47,1.571,1.8,"card"],[332.59,-50.215,-1.571,0.95,"card"],[331.525,-51.98,0,0.95,"card"],[296,-58.12,0.042,1.8,"card"],[271.005,12.062,2.12,1.8,"card"],[296.3,27.97,3.038,1.8,"card"],[321.22,20.768,-2.473,1.2,"card"],[333.56,0.4,-1.753,1.8,"card"],[273.5,-47,3.142,1.4,"wc"],[270.4,-47.6,3.142,1.4,"wc"],[274.5,-45.8,-1.571,1.8,"open"],[279.2,-49.6,1.571,1.8,"fire"],[277.2,-47.6,3.142,1.8,"fire"],[277.2,-51.6,0,1.8,"ev"],[287.6,-47.6,0,3,"open"],[286.29,-53.325,-1.571,1.1,"ev"],[286.29,-56.875,-1.571,1.1,"ev"],[326.5,-47,3.142,1.4,"wc"],[329.6,-47.6,3.142,1.4,"wc"],[325.5,-45.8,1.571,1.8,"open"],[320.8,-49.6,-1.571,1.8,"fire"],[322.8,-47.6,3.142,1.8,"fire"],[322.8,-51.6,0,1.8,"ev"],[312.4,-47.6,0,3,"open"],[313.71,-53.325,1.571,1.1,"ev"],[313.71,-56.875,1.571,1.1,"ev"],[292.7,22.6,0,1.8,"fire"],[292.7,19.4,0,1.8,"fire"],[289.15,18.25,0,1.1,"ev"],[285.85,18.25,0,1.1,"ev"],[290.54,17.67,1.571,2.72,"open"],[292.7,18.59,3.141593,1.8,"open"],[268,-7,-1.571,1.8,"fire"],[266.02,-9,0,1.8,"fire"],[272.41,-9.3,-1.571,1.1,"ev"],[270.5,-12.45,-1.571,1.1,"ev"],[274.5,-9.5,-1.571,3,"open"],[332,-7,1.571,1.8,"fire"],[333.98,-9,0,1.8,"fire"],[327.59,-9.3,1.571,1.1,"ev"],[329.5,-12.45,1.571,1.1,"ev"],[325.5,-9.5,1.571,3,"open"],[268,-29.5,-1.571,1.8,"fire"],[266.02,-31,0,1.8,"fire"],[269.25,-28,0,1.1,"ev"],[266.025,-41.6,3.142,1.8,"ev"],[274.5,-29.5,1.571,3,"open"],[332,-29.5,1.571,1.8,"fire"],[333.98,-31,0,1.8,"fire"],[330.75,-28,0,1.1,"ev"],[333.975,-41.6,3.142,1.8,"ev"],[325.5,-29.5,1.571,3,"open"],[265.825,-44.6,0,1.1,"ev"],[334.175,-44.6,0,1.1,"ev"],[266,-28,0,1.8,"open"],[334,-28,0,1.8,"open"],[271.79,-45.625,1.570796,0.9,"slide","wc197"],[296.05,19.65,3.141592653589793,1.04,"slide","wc197"]],"access18":[[9,[312.02,16.47,-2.652,1.8,"open"],[322.92,14.5,-0.737,1.8,"open"]],[10,[305.61,18.86,-2.962,1.8,"open"],[304.43,19.1,-2.97,1.8,"open"]],[11,[317.56,12.47,0.774,1.8,"open"],[325.12,16.49,-0.737,1.8,"open"]],[28,[321.1,20.86,-2.473,1.8,"card"],[321.22,20.768,-2.473,1.2,"card"]],[17,[274.76,-42.5,1.571,1.8,"card"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"]],[21,[325.24,-42.5,3.142,1.8,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"]],[13,[335.95,-16.31,-1.571,1.8,"fire"],null],[5,[264.05,-16.31,1.571,1.8,"fire"],null]],"safety18":[[322.3648,20.3098,2.242,1,102],[272.4059,-44.6,3.141593,0,141],[328.0314,-44.6,3.141593,0,159],[294.5998,23.2226,1.571,0,94],[287.155,18.25,3.141593,1,252],[334.459,-47.3501,3.142,0,160],[307.9994,-52.7549,-1.571,1,53],[270.205,-8.0,6.283593,1,270],[267.2,-46.2637,1.571,0,137],[334.8871,-0.8515,2.958,0,114],[268.0004,-34.1764,1.571,0,66],[332.0002,-33.3784,-1.571,1,131],[327.935,-10.6,3.141593,1,285],[275.2,-56.1017,-1.571,0,149],[324.8,-56.0984,1.571,0,165],[305.809,13.8304,0.150526,0,-1],[267.99924,-26.95002,-1.571,1,71],[332.00076,-26.95002,1.571,0,125],[284.345,-51.55,0.0,0,184],[269.2918,11.3528,-2.589,0,79],[283.0999,-57.4996,4.712593,1,191],[316.9001,-57.4996,1.570593,0,228]],"plan197":{"customerDoors":[["해외 명품 D",266,-28,0,1.8,"open"],["해외 명품 G",334,-28,0,1.8,"open"],["MAUVERIN",300,-47.6,0,1.8,"open"],["CASTELVÉ",274.5,-35.95,-1.571,1.8,"open"],["LIORAND",275.03,-0.8,1.795,1.8,"open"],["BRENZAIRE",298.87,19.46,-0.06,1.8,"open"],["OSTRÉVAL",313.87,15.39,-2.562,1.68,"open"],["VEXHOLM",324.94,-0.74,-1.806,1.8,"open"],["ISQUELLE",325.5,-32.57,1.571,1.8,"open"]],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[9.115,62.72,11.79,64.53],"door":[11.79,63.625,"E",0.9],"automatic":true,"wheelchair":true,"baby":true},{"name":"장애인·가족 겸용 화장실(남측)","room":[34.75,-4.25,37.35,-1.65],"door":[36.05,-1.65,"N",1.04],"automatic":true,"wheelchair":true,"baby":true}],"heads":[{"name":"서측 하역 EV","centre":[36.95,67.55],"exclusion":[35.45,66.05,38.45,69.05],"built":[35.45,66.05,38.45,69.05]},{"name":"동측 하역 EV","centre":[43.05,67.55],"exclusion":[41.55,66.05,44.55,69.05],"built":[41.55,66.05,44.55,69.05]}],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":false},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":false}],"shutters":[{"id":"ESC-W","closed":true,"line":[[10.5,46],[14.5,46],[14.5,31],[10.5,31]]},{"id":"ESC-E","closed":true,"line":[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]},{"id":"ESC-S","closed":true,"line":[[58.59,5.01],[60.47,1.47],[47.23,-5.57],[45.35,-2.04]]},{"id":"ATRIUM","closed":true,"line":[[20.0,14.0],[20.015,13.607],[20.062,13.215],[20.139,12.825],[20.246,12.436],[20.384,12.049],[20.553,11.666],[20.751,11.286],[20.979,10.91],[21.236,10.539],[21.522,10.173],[21.837,9.813],[22.18,9.46],[22.55,9.114],[22.947,8.775],[23.371,8.444],[23.82,8.122],[24.294,7.809],[24.792,7.506],[25.314,7.212],[25.858,6.929],[26.424,6.657],[27.011,6.396],[27.618,6.147],[28.244,5.91],[28.889,5.685],[29.55,5.474],[30.228,5.275],[30.92,5.09],[31.627,4.919],[32.346,4.761],[33.078,4.618],[33.82,4.489],[34.571,4.375],[35.331,4.276],[36.098,4.192],[36.871,4.123],[37.649,4.069],[38.431,4.031],[39.215,4.008],[40.0,4.0],[40.785,4.008],[41.569,4.031],[42.351,4.069],[43.129,4.123],[43.902,4.192],[44.669,4.276],[45.429,4.375],[46.18,4.489],[46.922,4.618],[47.654,4.761],[48.373,4.919],[49.08,5.09],[49.772,5.275],[50.45,5.474],[51.111,5.685],[51.756,5.91],[52.382,6.147],[52.989,6.396],[53.576,6.657],[54.142,6.929],[54.686,7.212],[55.208,7.506],[55.706,7.809],[56.18,8.122],[56.629,8.444],[57.053,8.775],[57.45,9.114],[57.82,9.46],[58.163,9.813],[58.478,10.173],[58.764,10.539],[59.021,10.91],[59.249,11.286],[59.447,11.666],[59.616,12.049],[59.754,12.436],[59.861,12.825],[59.938,13.215],[59.985,13.607],[60.0,14.0],[60,59],[58,61.5],[55,62],[25,62],[22,61.5],[20,59]]}],"frontage":[{"id":"2F-01","name":"MAUVERIN","face":[300,-47.6,0,2.75],"entry":[300,-47.6,0,1.8,"open"],"kind":"기존 주 출입구"},{"id":"2F-02","name":"CASTELVÉ","face":[274.5,-35.95,1.570796,2.55],"entry":[274.5,-35.95,-1.571,1.8,"open"],"kind":"기존 주 출입구"},{"id":"2F-03","name":"VELRIQUE","face":[274.5,-29.5,1.5707963267948966,1.78],"entry":[274.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[266,-28,0,1.8,"open"],"frontRoute198":[[274.5,-29.5],[268,-29.5],[266,-29.5],[266,-28]],"shared":true},{"id":"2F-04","name":"LIORAND","face":[275.03,-0.8,1.795,2.46],"entry":[275.03,-0.8,1.795,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"2F-05","name":"BRENZAIRE","face":[298.87,19.46,3.081593,2.38],"entry":[298.87,19.46,-0.06,1.8,"open"],"kind":"기존 주 출입구"},{"id":"2F-06","name":"OSTRÉVAL","face":[313.87,15.39,-2.562,2.42],"entry":[313.87,15.39,-2.562,1.68,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"2F-07","name":"VEXHOLM","face":[324.94,-0.74,-1.806,2.46],"entry":[324.94,-0.74,-1.806,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"2F-08","name":"AUVRENN","face":[325.5,-29.5,-1.5707963267948966,1.78],"entry":[325.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[334,-28,0,1.8,"open"],"frontRoute198":[[325.5,-29.5],[332,-29.5],[334,-29.5],[334,-28]],"shared":true},{"id":"2F-09","name":"ISQUELLE","face":[325.5,-32.57,-1.570796,1.79],"entry":[325.5,-32.57,1.571,1.8,"open"],"kind":"기존 주 출입구"}]}},
{"h":12,"rise":5,"name":"여성 컨템포러리 · 슈즈 · 핸드백","zones":[["shop","여성 컨템포러리(앵커)",[[[46.46,77.81],[48,77.69],[48,65.6],[32,65.6],[32,77.7],[34.62,77.86],[34.7,76.06],[37.3,76.17],[37.22,77.97],[39.99,78],[42.76,77.97]]]],["shop","여성 컨템포러리 2",[[[14.59,57.75],[14.5,56.08],[14.5,49],[8,49],[8,59.6],[11.71,59.6],[14.83,58.87]]]],["shop","핸드백 1",[[[4,31],[4,46],[8,46],[8,41.59],[10.5,41.59],[10.5,32.3],[8,32.3],[8,35],[4.05,35],[4.05,31]]]],["shop","여성 컨템포러리 3",[[[10.72,3.05],[9.69,4.58],[10.05,4.06],[11.58,5],[10.22,7.22],[8.68,6.27],[8.74,6.17],[8.29,6.98],[7.86,7.79],[7.07,9.47],[6.37,11.17],[5.76,12.92],[5.23,14.69],[5.01,15.59],[4.8,16.49],[4.46,18.3],[4.21,20.14],[4.13,21.06],[4.06,21.98],[4,23.94],[10,24],[14.51,24],[14.56,22.56],[14.64,21.46],[14.79,20.25],[14.98,19.1],[15.25,17.9],[15.54,16.83],[15.92,15.66],[16.34,14.55],[16.77,13.53],[17.26,12.47],[17.84,11.39],[18.45,10.37],[19.13,9.36],[19.78,8.47],[21.09,6.92],[13.22,-0.04],[11.84,1.58]]]],["shop","여성 컨템포러리 4",[[[40.93,-11.98],[39.09,-11.98],[37.6,-11.91],[37.79,-10.12],[35.2,-9.85],[35.01,-11.64],[35.4,-11.69],[34.49,-11.57],[32.67,-11.24],[30.87,-10.82],[29.09,-10.3],[28.22,-10.01],[27.35,-9.7],[25.64,-9],[23.96,-8.22],[22.33,-7.36],[20.74,-6.4],[19.21,-5.38],[17.73,-4.27],[17.01,-3.69],[15.61,-2.48],[14.29,-1.19],[13.22,-0.04],[21.09,6.92],[22.31,5.65],[23.23,4.8],[23.94,4.21],[25.08,3.33],[25.98,2.72],[27.03,2.06],[26.79,2.2],[25.6,2.2],[25.6,-0.25],[24.2,-0.25],[24.2,-4],[26.8,-4],[26.8,-8.4],[34.6,-8.4],[34.6,-0.91],[34.41,-0.87],[35.54,-1.1],[36.77,-1.29],[37.92,-1.4],[39.08,-1.47],[40.25,-1.49],[41.47,-1.44],[42.57,-1.36],[43.54,-1.24],[45.01,-11.64],[42.78,-11.89]],[[34.75,-4.25],[37.35,-4.25],[37.35,-1.65],[34.75,-1.65]]]],["shop","여성 컨템포러리 5",[[[63.71,-3.08],[63.01,-3.67],[63.27,-3.45],[62.15,-2.04],[60.11,-3.65],[61.23,-5.06],[61.56,-4.82],[60.81,-5.36],[60.05,-5.9],[58.49,-6.88],[57.69,-7.34],[55.23,-8.62],[53.53,-9.36],[51.8,-10],[50.04,-10.57],[48.25,-11.03],[46.45,-11.42],[45.01,-11.64],[43.54,-1.24],[45.23,-0.95],[46.31,-0.69],[47.49,-0.36],[48.57,0],[49.71,0.43],[50.8,0.91],[51.86,1.44],[52.81,1.97],[53.87,2.61],[54.64,3.13],[55.64,3.89],[56.46,4.55],[57.34,5.32],[58.25,6.21],[59.03,7.04],[66.8,-0.02],[66.37,-0.51],[65.06,-1.82]],[[47.23,-5.57],[60.47,1.47],[58.59,5.01],[45.35,-2.04]]]],["shop","슈즈 2",[[[75.78,20.16],[75.59,18.72],[73.82,19.05],[73.35,16.5],[75.12,16.17],[75.2,16.51],[74.78,14.71],[74.25,12.94],[73.63,11.19],[72.94,9.48],[72.15,7.81],[71.72,7],[71.27,6.18],[70.32,4.6],[69.81,3.83],[68.74,2.33],[67.58,0.88],[66.8,-0.02],[59.03,7.04],[59.89,8.08],[60.71,9.13],[61.93,11.02],[62.52,12.05],[63.06,13.14],[63.44,13.99],[63.88,15.12],[64.25,16.17],[64.59,17.31],[64.87,18.44],[65.11,19.65],[65.28,20.73],[65.4,21.95],[65.49,24],[70,24],[75.99,23.87],[75.93,22]]]],["shop","여성 컨템포러리 6",[[[76,46],[76,31],[75.95,31],[75.95,35],[72,35],[72,32.3],[69.5,32.3],[69.5,41.59],[72,41.59],[72,46]]]],["shop","여성 컨템포러리 7",[[[65.5,49],[65.49,56.7],[65.43,57.54],[65.2,58.89],[68.15,59.6],[72,59.6],[72,49]]]],["staff","직원 EV 홀·뒷길(서)",[[[11.71,59.6],[4,59.6],[4,62.6],[7.2,62.6],[7.2,67.6],[7.41,67.6],[7.41,69.98],[9,69.98],[9,62.6],[14.5,62.6],[14.5,60.5],[15.4,60.5],[15.09,59.79],[14.83,58.87]]]],["store","쓰레기 잠깐(서)",[[[4.87,67.16],[5.06,67.6],[7.2,67.6],[7.2,65.35],[4.32,65.35],[4.57,66.28]]]],["store","창고(서)",[[[6.13,69.62],[6.389412,69.98],[7.41,69.98],[7.41,67.6],[5.06,67.6],[5.65,68.83]]]],["staff","짧은 휴게(서)",[[[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,73.3],[11.8,73.3],[11.8,72.6],[9,72.6],[9,69.98],[6.389412,69.98],[6.67,70.37],[7.25,71.09]],[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]]],["staff","직원 EV 홀·뒷길(동)",[[[71,69.98],[72.59,69.98],[72.59,67.6],[72.8,67.6],[72.8,62.6],[76,62.6],[76,59.6],[68.15,59.6],[65.2,58.89],[65.07,59.33],[64.6,60.5],[65.5,60.5],[65.5,62.6],[71,62.6]]]],["store","쓰레기 잠깐(동)",[[[75.42,66.3],[75.68,65.35],[72.8,65.35],[72.8,67.6],[74.93,67.6]]]],["store","창고(동)",[[[74.76,68.02],[74.93,67.6],[72.59,67.6],[72.59,69.98],[73.607576,69.98],[73.86,69.64],[74.34,68.85]]]],["staff","짧은 휴게(동)",[[[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.607576,69.98],[71,69.98],[71,72.6],[68.2,72.6],[68.2,73.3],[64.8,73.3],[64.8,75.35],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49]],[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]]],["store","매장 창고(여성 컨템포러리(앵커))",[[[34.62,77.86],[37.22,77.97],[37.3,76.17],[34.7,76.06]]]],["store","매장 창고(여성 컨템포러리 3)",[[[9.69,4.58],[8.68,6.27],[10.22,7.22],[11.58,5],[10.05,4.06]]]],["store","매장 창고(여성 컨템포러리 4)",[[[37.6,-11.91],[36.32,-11.81],[35.01,-11.64],[35.2,-9.85],[37.79,-10.12]]]],["store","매장 창고(여성 컨템포러리 5)",[[[63.27,-3.45],[61.23,-5.06],[60.11,-3.65],[62.15,-2.04]]]],["store","매장 창고(슈즈 2)",[[[75.59,18.72],[75.38,17.41],[75.12,16.17],[73.35,16.5],[73.82,19.05]]]]],"cores":[["wc","A","여자 화장실",[[12.4,65],[14.5,65],[14.5,65.6],[15.2,65.6],[15.2,73.3],[12.4,73.3]]],["wc","A","남자 화장실",[[9,65.6],[12.4,65.6],[12.4,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]],["stair","A","계단",[[23.2,65.6],[19.2,65.6],[19.2,73.6],[23.2,73.6]]],["vest","A","부속실",[[15.2,65.6],[15.2,69.6],[19.2,69.6],[19.2,65.6]]],["ev","A","비상용 EV",[[15.2,72.2],[19.2,72.2],[19.2,69.6],[15.2,69.6]]],["ev","A","고객 EV 1",[[26.29,69.55],[23.2,69.55],[23.2,73.1],[26.29,73.1]]],["ev","A","고객 EV 2",[[26.29,73.1],[23.2,73.1],[23.2,76.65],[26.29,76.65]]],["ev","A","고객 EV 3",[[28.91,73.1],[32,73.1],[32,69.55],[28.91,69.55]]],["ev","A","고객 EV 4",[[32,76.65],[32,73.1],[28.91,73.1],[28.91,76.65]]],["wc","B","여자 화장실",[[67.6,65],[65.5,65],[65.5,65.6],[64.8,65.6],[64.8,73.3],[67.6,73.3]]],["wc","B","남자 화장실",[[71,65.6],[67.6,65.6],[67.6,73.3],[68.2,73.3],[68.2,72.6],[71,72.6]]],["stair","B","계단",[[56.8,65.6],[56.8,73.6],[60.8,73.6],[60.8,65.6]]],["vest","B","부속실",[[60.8,69.6],[64.8,69.6],[64.8,65.6],[60.8,65.6]]],["ev","B","비상용 EV",[[64.8,72.2],[64.8,69.6],[60.8,69.6],[60.8,72.2]]],["ev","B","고객 EV 1",[[53.71,69.55],[53.71,73.1],[56.8,73.1],[56.8,69.55]]],["ev","B","고객 EV 2",[[53.71,73.1],[53.71,76.65],[56.8,76.65],[56.8,73.1]]],["ev","B","고객 EV 3",[[51.09,73.1],[51.09,69.55],[48,69.55],[48,73.1]]],["ev","B","고객 EV 4",[[51.09,73.1],[48,73.1],[48,76.65],[51.09,76.65]]],["stair","S","계단",[[26.8,-8.4],[26.8,-4.6],[34.6,-4.6],[34.6,-8.4]]],["vest","S","부속실",[[30.8,-1.4],[34.6,-1.4],[34.6,-4.6],[30.8,-4.6]]],["ev","S","고객 EV 1",[[30.8,-0.25],[30.8,-4],[27.5,-4],[27.5,-0.25]]],["ev","S","고객 EV 2",[[27.5,-4],[24.2,-4],[24.2,-0.25],[27.5,-0.25]]],["vest","W1","부속실",[[8,27],[8,24],[4.05,24],[4.05,27]]],["stair","W1","계단",[[8,27],[4.05,27],[4.05,35],[8,35]]],["ev","W1","고객 EV 1",[[8,26],[8,28.6],[12.41,28.6],[12.41,26]]],["ev","W1","고객 EV 2",[[8,32.3],[10.5,32.3],[10.5,28.6],[8,28.6]]],["vest","E1","부속실",[[72,24],[72,27],[75.95,27],[75.95,24]]],["stair","E1","계단",[[72,35],[75.95,35],[75.95,27],[72,27]]],["ev","E1","고객 EV 1",[[72,28.6],[72,26],[67.59,26],[67.59,28.6]]],["ev","E1","고객 EV 2",[[72,28.6],[69.5,28.6],[69.5,32.3],[72,32.3]]],["vest","W2","부속실",[[4.05,46],[4.05,49],[8,49],[8,46]]],["stair","W2","계단",[[4.05,57],[8,57],[8,49],[4.05,49]]],["ev","W2","고객 EV",[[10.5,46],[10.5,41.59],[8,41.59],[8,46]]],["ev","W2","화물 EV",[[8,57],[4.05,57],[4.05,59.6],[8,59.6]]],["vest","E2","부속실",[[75.95,49],[75.95,46],[72,46],[72,49]]],["stair","E2","계단",[[75.95,49],[72,49],[72,57],[75.95,57]]],["ev","E2","고객 EV",[[69.5,41.59],[69.5,46],[72,46],[72,41.59]]],["ev","E2","화물 EV",[[72,59.6],[75.95,59.6],[75.95,57],[72,57]]],["esc","ESC-W","에스컬레이터",[[10.5,46],[14.5,46],[14.5,31],[10.5,31]]],["esc","ESC-E","에스컬레이터",[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]],["esc","ESC-S","에스컬레이터",[[58.59,5.01],[60.47,1.47],[47.23,-5.57],[45.35,-2.04]]],["ev","W3","직원 EV",[[4.45,65.35],[7.2,65.35],[7.2,62.6],[4.45,62.6]]],["ev","E3","직원 EV",[[75.55,62.6],[72.8,62.6],[72.8,65.35],[75.55,65.35]]],["wc","W","장애인·가족 겸용 화장실",[[9.115,62.72],[11.79,62.72],[11.79,64.53],[9.115,64.53]]],["wc","SW","장애인·가족 겸용 화장실(남측)",[[34.75,-4.25],[37.35,-4.25],[37.35,-1.65],[34.75,-1.65]]],["shaft","PS-W","배관 샤프트",[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]],["shaft","DS-W","설비 샤프트",[[15.6,72.36],[16.46,72.36],[16.46,73.26],[15.6,73.26]]],["shaft","PS-E","배관 샤프트",[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]],["shaft","DS-E","설비 샤프트",[[63.54,72.36],[64.4,72.36],[64.4,73.26],[63.54,73.26]]]],"edges":[[325.5,-7.17,-1.571,1.66,-0.1],[325.495,-6.135,-1.595,0.41,-0.1],[274.507,-6.369,1.603,0.442,-0.1],[274.5,-7.295,1.571,1.41,-0.1],[274.5,-12.044,1.571,2.088,-0.1],[274.5,-31.041,1.571,0.082,-0.1],[274.895,-41.5,1.268,0.671,0.2],[275.153,-42.185,1.159,0.775,0.2],[274.4,-43.877,1.571,0.955,0.2],[274.5,-44.627,1.571,0.545,-0.1],[275.4,-47.6,0,1.8,-0.1],[278.55,-47.6,0,0.9,-0.1],[281,-47.7,0,4,0.2],[284.55,-47.6,0,3.1,-0.1],[290.55,-47.6,0,2.9,-0.1],[309.45,-47.6,0,2.9,-0.1],[315.2,-47.6,0,2.6,-0.1],[318.5,-47.7,0,4,0.2],[321.2,-47.6,0,1.4,-0.1],[324.6,-47.6,0,1.8,-0.1],[325.5,-44.627,-1.571,0.545,-0.1],[325.6,-43.877,-1.571,0.955,0.2],[324.928,-41.952,-1.189,1.261,0.2],[325.231,-41.138,-1.284,0.459,0.2],[308.1,-55.579,-1.571,8.221,0.2],[308,-50.969,-1.571,0.999,-0.1],[308,-48.135,-1.571,1.07,-0.1],[292,-48.135,1.571,1.07,-0.1],[292,-50.971,1.571,1.002,-0.1],[291.9,-55.586,1.571,8.228,0.2],[294.76,-58.964,-1.527,1.802,0.2],[294.896,-58.168,0.042,0.401,0.2],[297.095,-58.261,0.042,0.401,0.2],[297.16,-59.066,1.615,1.802,0.2],[273.325,-31,3.142,2.35,-0.1],[269.175,-31,3.142,2.35,-0.1],[267.9,-36.3,1.571,10.6,0.2],[269.855,-41.7,0,3.71,0.2],[273.293,-41.332,-0.23,3.204,0.2],[264.55,-28.0,0,1.1,-0.1],[268.1,-25.795,-1.571,4.41,0.2],[269.25,-23.69,0,2.5,0.2],[269.25,-14.2,3.142,2.5,0.2],[267.9,-15.65,1.571,2.7,0.2],[266.025,-16.9,3.142,3.95,0.2],[270.763,13.385,0.551,1.796,0.2],[271.442,12.967,2.12,0.2,0.2],[270.292,11.089,2.12,0.603,0.2],[269.503,11.34,-2.589,1.809,0.2],[267,-5.97,0.01,6,-0.1],[270.18,-6,0,0.36,-0.1],[273.335,-6,0,2.35,-0.1],[297.596,29.004,1.465,1.8,0.2],[297.482,28.188,3.037,0.598,0.2],[295.292,27.96,3.037,0.207,0.2],[295.204,28.756,-1.677,1.8,0.2],[284.75,18.35,3.142,1.1,0.2],[284.3,20.125,-1.571,3.75,0.2],[285.5,21.9,0,2.6,0.2],[286.9,24.2,-1.571,4.4,0.2],[290.7,26.3,0,7.8,0.2],[294.5,24.403,1.571,3.995,0.2],[294.6,20.907,1.571,2.996,-0.1],[322.632,20.807,2.242,1.801,0.2],[322.042,20.252,-2.473,0.432,0.2],[320.316,21.615,-2.473,0.367,0.2],[320.748,22.293,-0.899,1.801,0.2],[334.687,-0.787,2.958,1.8,0.2],[333.866,-0.75,-1.753,0.573,0.2],[333.468,1.41,-1.753,0.22,0.2],[334.253,1.567,-0.184,1.8,0.2],[326.665,-6,0,2.35,-0.1],[329.82,-6,0,0.36,-0.1],[332.995,-5.935,-0.022,5.991,-0.1],[333.975,-16.9,3.142,3.95,0.2],[332.1,-15.65,-1.571,2.7,0.2],[330.75,-14.2,3.142,2.5,0.2],[330.75,-23.69,0,2.5,0.2],[331.9,-25.795,1.571,4.41,0.2],[332.55,-28.0,0,1.1,-0.1],[326.652,-41.342,0.236,3.034,0.2],[330.075,-41.7,0,3.85,0.2],[332.1,-36.3,-1.571,10.6,0.2],[330.825,-31,3.142,2.35,-0.1],[326.675,-31,3.142,2.35,-0.1],[267.39,-41.5,3.142,0.93,0.2],[264.563,-41.5,3.142,1.125,0.2],[267.1,-46.044,1.571,2.887,0.2],[267.2,-47.529,1.571,0.082,0.2],[267.41,-49.67,1.571,0.14,0.082],[267.41,-51.335,1.571,1.29,0.082],[271.75,-44.5,0,5.5,0.2],[274.4,-44.39,-1.571,0.42,0.2],[274.799,-41.127,-1.846,0.478,0.2],[266.235,-49.6,0,2.35,0.2],[267.2,-49.485,-1.571,0.23,0.2],[265.76,-47.25,3.142,2.88,0.2],[267.27,-51.98,0,1.46,0.082],[268.975,-51.98,0,0.05,0.082],[275.3,-56.33,-1.571,2.06,0.2],[332.59,-51.335,-1.571,1.29,0.082],[332.59,-49.67,-1.571,0.14,0.082],[332.8,-47.529,-1.571,0.082,0.2],[332.9,-46.044,-1.571,2.887,0.2],[333.213,-44.7,0,0.825,0.2],[335.363,-44.7,0,1.275,0.2],[335.438,-41.5,3.142,1.125,0.2],[332.575,-41.5,3.142,1,0.2],[325.6,-44.39,1.571,0.42,0.2],[328.25,-44.5,0,5.5,0.2],[334.24,-47.25,3.142,2.88,0.2],[332.8,-49.485,1.571,0.23,0.2],[333.76,-49.6,0,2.34,0.2],[331.025,-51.98,0,0.05,0.082],[332.73,-51.98,0,1.46,0.082],[324.7,-56.325,1.571,2.05,0.2],[274.5,-44.75,-1.571,0.3,-0.1],[281.2,-47.7,3.142,4,0.2],[279.3,-48.15,1.571,1.1,0.2],[279.3,-51.05,1.571,1.1,0.2],[279.2,-53.6,1.571,4,0.2],[281.2,-55.6,0,4,0.2],[283.2,-53.6,-1.571,4,0.2],[283.1,-49.6,-1.571,4,0.2],[275.75,-51.7,0,1.1,0.2],[278.65,-51.7,0,1.1,0.2],[278.65,-47.6,3.142,1.1,-0.1],[275.75,-47.6,3.142,1.1,-0.1],[277.2,-54.2,0,4,0.2],[279.2,-53.117,-1.571,1.3,0.2],[287.6,-58.75,0,2.62,0.2],[289.01,-55.1,-1.571,7.1,0.2],[290.455,-51.65,0,3.09,0.2],[284.178,-47.6,3.142,1.956,-0.1],[284.745,-51.65,0,3.09,0.2],[286.19,-52.163,1.571,1.225,0.2],[286.19,-55.1,1.571,2.45,0.2],[286.19,-58.038,1.571,1.225,0.2],[283.2,-53.103,1.571,1.331,0.2],[284.745,-55.1,0,3.09,0.2],[286.19,-54.488,-1.571,1.225,0.2],[283.2,-57.097,1.571,3.106,0.2],[286.19,-55.712,-1.571,1.225,0.2],[290.455,-55.1,0,3.09,0.2],[291.9,-54.656,-1.571,0.888,0.2],[289.01,-54.434,1.571,1.331,0.2],[291.9,-55.544,-1.571,0.887,0.2],[289.01,-55.766,1.571,1.331,0.2],[290.455,-58.65,0,3.09,0.2],[289.8,-58.65,3.142,1.467,0.2],[285.47825,-58.65003,3.142,1.6235,0.2],[325.5,-44.75,1.571,0.3,-0.1],[316.9,-49.6,1.571,4,0.2],[316.8,-53.6,1.571,4,0.2],[318.8,-55.6,0,4,0.2],[320.8,-53.6,-1.571,4,0.2],[320.7,-51.05,-1.571,1.1,0.2],[320.7,-48.15,-1.571,1.1,0.2],[318.8,-47.7,3.142,4,0.2],[321.35,-51.7,0,1.1,0.2],[324.25,-51.7,0,1.1,0.2],[324.25,-47.6,3.142,1.1,-0.1],[321.35,-47.6,3.142,1.1,-0.1],[320.8,-53.117,1.571,1.3,0.2],[322.8,-54.2,0,4,0.2],[309.545,-51.65,0,3.09,0.2],[310.99,-55.1,1.571,7.1,0.2],[312.4,-58.75,0,2.62,0.2],[313.81,-58.038,-1.571,1.225,0.2],[313.81,-55.1,-1.571,2.45,0.2],[313.81,-52.163,-1.571,1.225,0.2],[315.255,-51.65,0,3.09,0.2],[315.822,-47.6,3.142,1.956,-0.1],[313.81,-54.488,1.571,1.225,0.2],[315.255,-55.1,0,3.09,0.2],[316.8,-53.103,-1.571,1.331,0.2],[313.81,-55.712,1.571,1.225,0.2],[314.593,-58.65,0,1.766,0.2],[316.8,-57.097,-1.571,3.106,0.2],[310.99,-54.434,-1.571,1.331,0.2],[308.1,-54.656,1.571,0.888,0.2],[309.545,-55.1,0,3.09,0.2],[308.1,-55.544,1.571,0.887,0.2],[309.545,-58.65,0,3.09,0.2],[310.99,-55.766,-1.571,1.331,0.2],[314.6,-58.65,3.142,1.467,0.2],[310.2,-58.65,3.142,1.467,0.2],[288.75,22.6,0,3.9,0.2],[291.25,22.7,0,1.1,0.2],[294.1,22.7,0,1,0.2],[294.5,22.838,-1.571,0.475,0.2],[291.3,19.4,0,1,-0.1],[294.1,19.4,0,1,-0.1],[294.6,21.914,-1.571,1.371,-0.1],[290.7,21,1.571,3.2,0.2],[290.7,20.281,-1.571,2.501,0.2],[289.15,22,3.142,3.3,0.2],[287.5,20.125,1.571,3.75,0.2],[288.05,18.35,0,1.1,0.2],[290.25,18.35,0,1.1,0.2],[287.029,22,3.142,0.943,0.2],[286.321,21.9,3.142,0.471,0.2],[286.95,18.35,0,1.1,0.2],[286.9,22.45,1.571,0.3,0.2],[287.3,22,0,1,0.2],[290.7,22.15,-1.571,0.3,0.2],[290.7,19.215,1.571,0.37,0.2],[268.1,-8.5,-1.571,1,0.2],[268,-7.95,-1.571,0.1,-0.1],[268,-6.05,-1.571,0.1,-0.1],[266.766,-6,3.142,2.469,-0.1],[264.585,-9.1,0,1.07,0.2],[267.46,-9.1,0,1.08,0.2],[267.9,-15,-1.571,1,0.2],[268,-11.75,-1.571,5.5,0.2],[268,-9.517,1.571,1.3,0.2],[269.225,-10.6,0,2.45,0.2],[271.43,-10.5,0,1.96,0.2],[272.31,-10.225,-1.571,0.75,0.2],[272.31,-8.375,-1.571,0.75,0.2],[270.205,-8.1,3.142,4.41,0.2],[270.4,-11.25,-1.571,1.3,0.2],[268,-14.069,1.571,0.463,0.2],[274.508,-7.467,-1.57,1.067,-0.1],[332,-6.05,1.571,0.1,-0.1],[332,-7.95,1.571,0.1,-0.1],[331.9,-8.5,1.571,1,0.2],[332.54,-9.1,0,1.08,0.2],[335.415,-9.1,0,1.07,0.2],[332,-11.75,1.571,5.5,0.2],[332.1,-15,1.571,1,0.2],[332,-9.517,-1.571,1.3,0.2],[329.795,-8.1,3.142,4.41,0.2],[327.69,-8.375,1.571,0.75,0.2],[327.69,-10.225,1.571,0.75,0.2],[328.57,-10.5,0,1.96,0.2],[330.775,-10.6,0,2.45,0.2],[329.6,-11.25,1.571,1.3,0.2],[332,-14.069,-1.571,0.463,0.2],[325.499,-12,1.57,2,-0.1],[264.585,-31.1,0,1.07,0.2],[267.46,-31.1,0,1.08,0.2],[268,-30.7,-1.571,0.6,-0.1],[268,-28.3,-1.571,0.6,-0.1],[266.025,-39,0,3.95,0.2],[267.9,-37.25,-1.571,3.5,0.2],[268.35,-27.9,0,0.7,0.2],[270.15,-27.9,0,0.7,0.2],[267.9,-39.65,-1.571,1.3,0.2],[332,-28.3,1.571,0.6,-0.1],[332,-30.7,1.571,0.6,-0.1],[332.54,-31.1,0,1.08,0.2],[335.415,-31.1,0,1.07,0.2],[332.1,-37.25,1.571,3.5,0.2],[333.975,-39,0,3.95,0.2],[329.85,-27.9,0,0.7,0.2],[331.65,-27.9,0,0.7,0.2],[332.1,-39.65,1.571,1.3,0.2],[269.35,-47.6,0.0,0.7,0.082,"wc"],[271.75,-47.6,0.0,1.3,0.082,"wc"],[272.6,-47.0,0.0,0.4,0.082,"wc"],[274.35,-47.0,0.0,0.3,0.082,"wc"],[273.5,-55.3,0.0,3.4,0.082,"wc"],[272.4,-47.3,1.5708,0.6,0.082,"wc"],[274.5,-47.15,1.5708,0.9,0.082,"wc"],[275.2,-51.45,1.5708,7.7,0.082,"wc"],[271.8,-54.95,1.5708,0.7,0.082,"wc"],[269.0,-49.6,1.5708,10.0,0.082,"wc"],[270.4,-54.6,0.0,2.8,0.082,"wc"],[330.65,-47.6,3.14159,0.7,0.082,"wc"],[328.25,-47.6,3.14159,1.3,0.082,"wc"],[327.4,-47.0,3.14159,0.4,0.082,"wc"],[325.65,-47.0,3.14159,0.3,0.082,"wc"],[326.5,-55.3,3.14159,3.4,0.082,"wc"],[327.6,-47.3,1.5708,0.6,0.082,"wc"],[325.5,-47.15,1.5708,0.9,0.082,"wc"],[324.8,-51.45,1.5708,7.7,0.082,"wc"],[328.2,-54.95,1.5708,0.7,0.082,"wc"],[331.0,-49.6,1.5708,10.0,0.082,"wc"],[329.6,-54.6,3.14159,2.8,0.082,"wc"],[267.45,-28.0,0,1.1,-0.1],[335.45,-28.0,0,1.1,-0.1],[270.48,-18.945,1.570796,9.49,-0.1,"display197"],[329.52,-18.945,1.570796,9.49,-0.1,"display197"],[324.012087,20.544435,3.873606,0.92,0.1]],"doors":[[292,-49.57,1.571,1.8,"open"],[308,-49.57,-1.571,1.8,"open"],[271.25,-31,3.142,1.8,"open"],[271.26,-6,0,1.8,"open"],[328.74,-6,0,1.8,"open"],[328.75,-31,3.142,1.8,"open"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"],[267.2,-48.47,-1.571,1.8,"card"],[267.41,-50.215,1.571,0.95,"card"],[268.475,-51.98,0,0.95,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"],[332.8,-48.47,1.571,1.8,"card"],[332.59,-50.215,-1.571,0.95,"card"],[331.525,-51.98,0,0.95,"card"],[296,-58.12,0.042,1.8,"card"],[271.005,12.062,2.12,1.8,"card"],[296.3,27.97,3.038,1.8,"card"],[321.1,20.86,-2.473,1.8,"card"],[333.56,0.4,-1.753,1.8,"card"],[273.5,-47,3.142,1.4,"wc"],[270.4,-47.6,3.142,1.4,"wc"],[274.5,-45.8,-1.571,1.8,"open"],[279.2,-49.6,1.571,1.8,"fire"],[277.2,-47.6,3.142,1.8,"fire"],[277.2,-51.6,0,1.8,"ev"],[287.6,-47.6,0,3,"open"],[286.29,-53.325,-1.571,1.1,"ev"],[286.29,-56.875,-1.571,1.1,"ev"],[326.5,-47,3.142,1.4,"wc"],[329.6,-47.6,3.142,1.4,"wc"],[325.5,-45.8,1.571,1.8,"open"],[320.8,-49.6,-1.571,1.8,"fire"],[322.8,-47.6,3.142,1.8,"fire"],[322.8,-51.6,0,1.8,"ev"],[312.4,-47.6,0,3,"open"],[313.71,-53.325,1.571,1.1,"ev"],[313.71,-56.875,1.571,1.1,"ev"],[292.7,22.6,0,1.8,"fire"],[292.7,19.4,0,1.8,"fire"],[289.15,18.25,0,1.1,"ev"],[285.85,18.25,0,1.1,"ev"],[290.54,17.67,1.571,2.72,"open"],[268,-7,-1.571,1.8,"fire"],[266.02,-9,0,1.8,"fire"],[272.41,-9.3,-1.571,1.1,"ev"],[270.5,-12.45,-1.571,1.1,"ev"],[274.5,-9.5,-1.571,3,"open"],[332,-7,1.571,1.8,"fire"],[333.98,-9,0,1.8,"fire"],[327.59,-9.3,1.571,1.1,"ev"],[329.5,-12.45,1.571,1.1,"ev"],[325.5,-9.5,1.571,3,"open"],[268,-29.5,-1.571,1.8,"fire"],[266.02,-31,0,1.8,"fire"],[269.25,-28,0,1.1,"ev"],[266.025,-41.6,3.142,1.8,"ev"],[274.5,-29.5,1.571,3,"open"],[332,-29.5,1.571,1.8,"fire"],[333.98,-31,0,1.8,"fire"],[330.75,-28,0,1.1,"ev"],[333.975,-41.6,3.142,1.8,"ev"],[325.5,-29.5,1.571,3,"open"],[265.825,-44.6,0,1.1,"ev"],[334.175,-44.6,0,1.1,"ev"],[266,-28,0,1.8,"open"],[334,-28,0,1.8,"open"],[271.79,-45.625,1.570796,0.9,"slide","wc197"],[296.05,19.65,3.141592653589793,1.04,"slide","wc197"]],"access18":[[8,[274.76,-42.5,1.571,1.8,"card"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"]],[12,[325.24,-42.5,3.142,1.8,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"]],[6,[335.95,-16.31,-1.571,1.8,"fire"],null],[3,[264.05,-16.31,1.571,1.8,"fire"],null]],"safety18":[[272.4059,-44.6,3.141593,0,91],[328.0314,-44.6,3.141593,0,109],[323.978,20.5065,3.873606,1,284],[284.545,18.2501,3.142,0,56],[294.5998,23.2226,1.571,1,61],[334.459,-47.3501,3.142,0,110],[307.9993,-52.2842,-1.571,1,24],[269.74,-7.9998,6.283593,1,220],[267.2,-46.2637,1.571,0,87],[334.8871,-0.8515,2.958,1,67],[268.0004,-34.1764,1.571,0,36],[331.9996,-34.1764,-1.571,1,82],[327.935,-10.6,3.141593,0,235],[275.2,-56.1017,-1.571,0,99],[324.8,-56.0984,1.571,0,115],[267.99924,-26.95002,-1.571,1,40],[332.00076,-26.95002,1.571,0,78],[284.345,-51.55,0.0,0,134],[283.0999,-57.4996,4.712593,1,141],[316.9001,-57.4996,1.570593,0,178]],"plan197":{"customerDoors":[["핸드백 1",266,-28,0,1.8,"open"],["여성 컨템포러리 6",334,-28,0,1.8,"open"],["CALIENNE",300,-47.6,0,1.8,"open"],["OHRIN",274.5,-35.95,1.570796,1.8,"open"],["LISSANDE",275.03,-0.8,1.795,1.8,"open"],["DUNELLE",299.54,19.476,3.141593,1.8,"open"],["PIOLÉ",313.87,15.39,-2.562,1.8,"open"],["SOLEVANT",324.94,-0.74,-1.806,1.8,"open"],["SACQUELLE",325.5,-35.96,-1.570796,1.8,"open"]],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[9.115,62.72,11.79,64.53],"door":[11.79,63.625,"E",0.9],"automatic":true,"wheelchair":true,"baby":true},{"name":"장애인·가족 겸용 화장실(남측)","room":[34.75,-4.25,37.35,-1.65],"door":[36.05,-1.65,"N",1.04],"automatic":true,"wheelchair":true,"baby":true}],"heads":[],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":false},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":false}],"shutters":[{"id":"ESC-W","closed":true,"line":[[10.5,46],[14.5,46],[14.5,31],[10.5,31]]},{"id":"ESC-E","closed":true,"line":[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]},{"id":"ESC-S","closed":true,"line":[[58.59,5.01],[60.47,1.47],[47.23,-5.57],[45.35,-2.04]]},{"id":"ATRIUM","closed":true,"line":[[20.0,14.0],[20.015,13.607],[20.062,13.215],[20.139,12.825],[20.246,12.436],[20.384,12.049],[20.553,11.666],[20.751,11.286],[20.979,10.91],[21.236,10.539],[21.522,10.173],[21.837,9.813],[22.18,9.46],[22.55,9.114],[22.947,8.775],[23.371,8.444],[23.82,8.122],[24.294,7.809],[24.792,7.506],[25.314,7.212],[25.858,6.929],[26.424,6.657],[27.011,6.396],[27.618,6.147],[28.244,5.91],[28.889,5.685],[29.55,5.474],[30.228,5.275],[30.92,5.09],[31.627,4.919],[32.346,4.761],[33.078,4.618],[33.82,4.489],[34.571,4.375],[35.331,4.276],[36.098,4.192],[36.871,4.123],[37.649,4.069],[38.431,4.031],[39.215,4.008],[40.0,4.0],[40.785,4.008],[41.569,4.031],[42.351,4.069],[43.129,4.123],[43.902,4.192],[44.669,4.276],[45.429,4.375],[46.18,4.489],[46.922,4.618],[47.654,4.761],[48.373,4.919],[49.08,5.09],[49.772,5.275],[50.45,5.474],[51.111,5.685],[51.756,5.91],[52.382,6.147],[52.989,6.396],[53.576,6.657],[54.142,6.929],[54.686,7.212],[55.208,7.506],[55.706,7.809],[56.18,8.122],[56.629,8.444],[57.053,8.775],[57.45,9.114],[57.82,9.46],[58.163,9.813],[58.478,10.173],[58.764,10.539],[59.021,10.91],[59.249,11.286],[59.447,11.666],[59.616,12.049],[59.754,12.436],[59.861,12.825],[59.938,13.215],[59.985,13.607],[60.0,14.0],[60,59],[58,61.5],[55,62],[25,62],[22,61.5],[20,59]]}],"frontage":[{"id":"3F-01","name":"CALIENNE","face":[300,-47.6,0,2.75],"entry":[300,-47.6,0,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"3F-02","name":"OHRIN","face":[274.5,-35.95,1.570796,2.55],"entry":[274.5,-35.95,1.570796,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"3F-03","name":"LETHOIR","face":[274.5,-29.5,1.5707963267948966,1.78],"entry":[274.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[266,-28,0,1.8,"open"],"frontRoute198":[[274.5,-29.5],[268,-29.5],[266,-29.5],[266,-28]],"shared":true},{"id":"3F-04","name":"LISSANDE","face":[275.03,-0.8,1.795,2.46],"entry":[275.03,-0.8,1.795,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"3F-05","name":"DUNELLE","face":[299.54,19.476,3.141593,2.63],"entry":[299.54,19.476,3.141593,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"3F-06","name":"PIOLÉ","face":[313.87,15.39,-2.562,2.42],"entry":[313.87,15.39,-2.562,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"3F-07","name":"SOLEVANT","face":[324.94,-0.74,-1.806,2.46],"entry":[324.94,-0.74,-1.806,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"3F-08","name":"NÉOLISSE","face":[325.5,-29.5,-1.5707963267948966,1.78],"entry":[325.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[334,-28,0,1.8,"open"],"frontRoute198":[[325.5,-29.5],[332,-29.5],[334,-29.5],[334,-28]],"shared":true},{"id":"3F-09","name":"SACQUELLE","face":[325.5,-35.96,-1.570796,2.55],"entry":[325.5,-35.96,-1.570796,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"}]}},
{"h":17,"rise":4.5,"name":"캐주얼 · 영패션 · 란제리","zones":[["shop","영패션 편집숍(앵커)",[[[46.46,77.81],[48,77.69],[48,65.6],[32,65.6],[32,77.7],[34.62,77.86],[34.7,76.06],[37.3,76.17],[37.22,77.97],[39.99,78],[42.76,77.97]]]],["shop","캐주얼 2",[[[14.59,57.75],[14.5,56.08],[14.5,49],[8,49],[8,59.6],[11.71,59.6],[14.83,58.87]]]],["shop","데님",[[[4,31],[4,46],[8,46],[8,41.59],[10.5,41.59],[10.5,32.3],[8,32.3],[8,35],[4.05,35],[4.05,31]]]],["shop","영패션 1",[[[10.72,3.05],[9.69,4.58],[10.05,4.06],[11.58,5],[10.22,7.22],[8.68,6.27],[8.74,6.17],[8.29,6.98],[7.86,7.79],[7.07,9.47],[6.37,11.17],[5.76,12.92],[5.23,14.69],[5.01,15.59],[4.8,16.49],[4.46,18.3],[4.21,20.14],[4.13,21.06],[4.06,21.98],[4,23.94],[10,24],[14.51,24],[14.56,22.56],[14.64,21.46],[14.79,20.25],[14.98,19.1],[15.25,17.9],[15.54,16.83],[15.92,15.66],[16.34,14.55],[16.77,13.53],[17.26,12.47],[17.84,11.39],[18.45,10.37],[19.13,9.36],[19.78,8.47],[21.09,6.92],[13.22,-0.04],[11.84,1.58]]]],["shop","영패션 2",[[[40.93,-11.98],[39.09,-11.98],[37.6,-11.91],[37.79,-10.12],[35.2,-9.85],[35.01,-11.64],[35.4,-11.69],[34.49,-11.57],[32.67,-11.24],[30.87,-10.82],[29.09,-10.3],[28.22,-10.01],[27.35,-9.7],[25.64,-9],[23.96,-8.22],[22.33,-7.36],[20.74,-6.4],[19.21,-5.38],[17.73,-4.27],[17.01,-3.69],[15.61,-2.48],[14.29,-1.19],[13.22,-0.04],[21.09,6.92],[22.31,5.65],[23.23,4.8],[23.94,4.21],[25.08,3.33],[25.98,2.72],[27.03,2.06],[26.79,2.2],[25.6,2.2],[25.6,-0.25],[24.2,-0.25],[24.2,-4],[26.8,-4],[26.8,-8.4],[34.6,-8.4],[34.6,-0.91],[34.41,-0.87],[35.54,-1.1],[36.77,-1.29],[37.92,-1.4],[39.08,-1.47],[40.25,-1.49],[41.47,-1.44],[42.57,-1.36],[43.54,-1.24],[45.01,-11.64],[42.78,-11.89]],[[34.75,-4.25],[37.35,-4.25],[37.35,-1.65],[34.75,-1.65]]]],["shop","영패션 3",[[[63.71,-3.08],[63.01,-3.67],[63.27,-3.45],[62.15,-2.04],[60.11,-3.65],[61.23,-5.06],[61.56,-4.82],[60.81,-5.36],[60.05,-5.9],[58.49,-6.88],[57.69,-7.34],[55.23,-8.62],[53.53,-9.36],[51.8,-10],[50.04,-10.57],[48.25,-11.03],[46.45,-11.42],[45.01,-11.64],[43.54,-1.24],[45.23,-0.95],[46.31,-0.69],[47.49,-0.36],[48.57,0],[49.71,0.43],[50.8,0.91],[51.86,1.44],[52.81,1.97],[53.87,2.61],[54.64,3.13],[55.64,3.89],[56.46,4.55],[57.34,5.32],[58.25,6.21],[59.03,7.04],[66.8,-0.02],[66.37,-0.51],[65.06,-1.82]],[[47.23,-5.57],[60.47,1.47],[58.59,5.01],[45.35,-2.04]]]],["shop","란제리 1",[[[75.78,20.16],[75.59,18.72],[73.82,19.05],[73.35,16.5],[75.12,16.17],[75.2,16.51],[74.78,14.71],[74.25,12.94],[73.63,11.19],[72.94,9.48],[72.15,7.81],[71.72,7],[71.27,6.18],[70.32,4.6],[69.81,3.83],[68.74,2.33],[67.58,0.88],[66.8,-0.02],[59.03,7.04],[59.89,8.08],[60.71,9.13],[61.93,11.02],[62.52,12.05],[63.06,13.14],[63.44,13.99],[63.88,15.12],[64.25,16.17],[64.59,17.31],[64.87,18.44],[65.11,19.65],[65.28,20.73],[65.4,21.95],[65.49,24],[70,24],[75.99,23.87],[75.93,22]]]],["shop","캐주얼 3",[[[76,46],[76,31],[75.95,31],[75.95,35],[72,35],[72,32.3],[69.5,32.3],[69.5,41.59],[72,41.59],[72,46]]]],["shop","캐주얼 4",[[[65.5,49],[65.49,56.7],[65.43,57.54],[65.2,58.89],[68.15,59.6],[72,59.6],[72,49]]]],["staff","직원 EV 홀·뒷길(서)",[[[11.71,59.6],[4,59.6],[4,62.6],[7.2,62.6],[7.2,67.6],[7.41,67.6],[7.41,69.98],[9,69.98],[9,62.6],[14.5,62.6],[14.5,60.5],[15.4,60.5],[15.09,59.79],[14.83,58.87]]]],["store","쓰레기 잠깐(서)",[[[4.87,67.16],[5.06,67.6],[7.2,67.6],[7.2,65.35],[4.32,65.35],[4.57,66.28]]]],["store","창고(서)",[[[6.13,69.62],[6.389412,69.98],[7.41,69.98],[7.41,67.6],[5.06,67.6],[5.65,68.83]]]],["staff","짧은 휴게(서)",[[[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,73.3],[11.8,73.3],[11.8,72.6],[9,72.6],[9,69.98],[6.389412,69.98],[6.67,70.37],[7.25,71.09]],[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]]],["staff","직원 EV 홀·뒷길(동)",[[[71,69.98],[72.59,69.98],[72.59,67.6],[72.8,67.6],[72.8,62.6],[76,62.6],[76,59.6],[68.15,59.6],[65.2,58.89],[65.07,59.33],[64.6,60.5],[65.5,60.5],[65.5,62.6],[71,62.6]]]],["store","쓰레기 잠깐(동)",[[[75.42,66.3],[75.68,65.35],[72.8,65.35],[72.8,67.6],[74.93,67.6]]]],["store","창고(동)",[[[74.76,68.02],[74.93,67.6],[72.59,67.6],[72.59,69.98],[73.607576,69.98],[73.86,69.64],[74.34,68.85]]]],["staff","짧은 휴게(동)",[[[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.607576,69.98],[71,69.98],[71,72.6],[68.2,72.6],[68.2,73.3],[64.8,73.3],[64.8,75.35],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49]],[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]]],["store","매장 창고(영패션 편집숍(앵커))",[[[34.62,77.86],[37.22,77.97],[37.3,76.17],[34.7,76.06]]]],["store","매장 창고(영패션 1)",[[[9.69,4.58],[8.68,6.27],[10.22,7.22],[11.58,5],[10.05,4.06]]]],["store","매장 창고(영패션 2)",[[[37.6,-11.91],[36.32,-11.81],[35.01,-11.64],[35.2,-9.85],[37.79,-10.12]]]],["store","매장 창고(영패션 3)",[[[63.27,-3.45],[61.23,-5.06],[60.11,-3.65],[62.15,-2.04]]]],["store","매장 창고(란제리 1)",[[[75.59,18.72],[75.38,17.41],[75.12,16.17],[73.35,16.5],[73.82,19.05]]]]],"cores":[["wc","A","여자 화장실",[[12.4,65],[14.5,65],[14.5,65.6],[15.2,65.6],[15.2,73.3],[12.4,73.3]]],["wc","A","남자 화장실",[[9,65.6],[12.4,65.6],[12.4,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]],["stair","A","계단",[[23.2,65.6],[19.2,65.6],[19.2,73.6],[23.2,73.6]]],["vest","A","부속실",[[15.2,65.6],[15.2,69.6],[19.2,69.6],[19.2,65.6]]],["ev","A","비상용 EV",[[15.2,72.2],[19.2,72.2],[19.2,69.6],[15.2,69.6]]],["ev","A","고객 EV 1",[[26.29,69.55],[23.2,69.55],[23.2,73.1],[26.29,73.1]]],["ev","A","고객 EV 2",[[26.29,73.1],[23.2,73.1],[23.2,76.65],[26.29,76.65]]],["ev","A","고객 EV 3",[[28.91,73.1],[32,73.1],[32,69.55],[28.91,69.55]]],["ev","A","고객 EV 4",[[32,76.65],[32,73.1],[28.91,73.1],[28.91,76.65]]],["wc","B","여자 화장실",[[67.6,65],[65.5,65],[65.5,65.6],[64.8,65.6],[64.8,73.3],[67.6,73.3]]],["wc","B","남자 화장실",[[71,65.6],[67.6,65.6],[67.6,73.3],[68.2,73.3],[68.2,72.6],[71,72.6]]],["stair","B","계단",[[56.8,65.6],[56.8,73.6],[60.8,73.6],[60.8,65.6]]],["vest","B","부속실",[[60.8,69.6],[64.8,69.6],[64.8,65.6],[60.8,65.6]]],["ev","B","비상용 EV",[[64.8,72.2],[64.8,69.6],[60.8,69.6],[60.8,72.2]]],["ev","B","고객 EV 1",[[53.71,69.55],[53.71,73.1],[56.8,73.1],[56.8,69.55]]],["ev","B","고객 EV 2",[[53.71,73.1],[53.71,76.65],[56.8,76.65],[56.8,73.1]]],["ev","B","고객 EV 3",[[51.09,73.1],[51.09,69.55],[48,69.55],[48,73.1]]],["ev","B","고객 EV 4",[[51.09,73.1],[48,73.1],[48,76.65],[51.09,76.65]]],["stair","S","계단",[[26.8,-8.4],[26.8,-4.6],[34.6,-4.6],[34.6,-8.4]]],["vest","S","부속실",[[30.8,-1.4],[34.6,-1.4],[34.6,-4.6],[30.8,-4.6]]],["ev","S","고객 EV 1",[[30.8,-0.25],[30.8,-4],[27.5,-4],[27.5,-0.25]]],["ev","S","고객 EV 2",[[27.5,-4],[24.2,-4],[24.2,-0.25],[27.5,-0.25]]],["vest","W1","부속실",[[8,27],[8,24],[4.05,24],[4.05,27]]],["stair","W1","계단",[[8,27],[4.05,27],[4.05,35],[8,35]]],["ev","W1","고객 EV 1",[[8,26],[8,28.6],[12.41,28.6],[12.41,26]]],["ev","W1","고객 EV 2",[[8,32.3],[10.5,32.3],[10.5,28.6],[8,28.6]]],["vest","E1","부속실",[[72,24],[72,27],[75.95,27],[75.95,24]]],["stair","E1","계단",[[72,35],[75.95,35],[75.95,27],[72,27]]],["ev","E1","고객 EV 1",[[72,28.6],[72,26],[67.59,26],[67.59,28.6]]],["ev","E1","고객 EV 2",[[72,28.6],[69.5,28.6],[69.5,32.3],[72,32.3]]],["vest","W2","부속실",[[4.05,46],[4.05,49],[8,49],[8,46]]],["stair","W2","계단",[[4.05,57],[8,57],[8,49],[4.05,49]]],["ev","W2","고객 EV",[[10.5,46],[10.5,41.59],[8,41.59],[8,46]]],["ev","W2","화물 EV",[[8,57],[4.05,57],[4.05,59.6],[8,59.6]]],["vest","E2","부속실",[[75.95,49],[75.95,46],[72,46],[72,49]]],["stair","E2","계단",[[75.95,49],[72,49],[72,57],[75.95,57]]],["ev","E2","고객 EV",[[69.5,41.59],[69.5,46],[72,46],[72,41.59]]],["ev","E2","화물 EV",[[72,59.6],[75.95,59.6],[75.95,57],[72,57]]],["esc","ESC-W","에스컬레이터",[[10.5,46],[14.5,46],[14.5,31],[10.5,31]]],["esc","ESC-E","에스컬레이터",[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]],["esc","ESC-S","에스컬레이터",[[58.59,5.01],[60.47,1.47],[47.23,-5.57],[45.35,-2.04]]],["ev","W3","직원 EV",[[4.45,65.35],[7.2,65.35],[7.2,62.6],[4.45,62.6]]],["ev","E3","직원 EV",[[75.55,62.6],[72.8,62.6],[72.8,65.35],[75.55,65.35]]],["hall","A","고객 승강기 홀",[[26.29,76.65],[28.91,76.65],[28.91,69.55],[32.0,69.55],[32.0,65.6],[23.2,65.6],[23.2,69.55],[26.29,69.55]]],["hall","B","고객 승강기 홀",[[51.09,76.65],[53.71,76.65],[53.71,69.55],[56.8,69.55],[56.8,65.6],[48.0,65.6],[48.0,69.55],[51.09,69.55]]],["wc","W","장애인·가족 겸용 화장실",[[9.115,62.72],[11.79,62.72],[11.79,64.53],[9.115,64.53]]],["wc","SW","장애인·가족 겸용 화장실(남측)",[[34.75,-4.25],[37.35,-4.25],[37.35,-1.65],[34.75,-1.65]]],["shaft","PS-W","배관 샤프트",[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]],["shaft","DS-W","설비 샤프트",[[15.6,72.36],[16.46,72.36],[16.46,73.26],[15.6,73.26]]],["shaft","PS-E","배관 샤프트",[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]],["shaft","DS-E","설비 샤프트",[[63.54,72.36],[64.4,72.36],[64.4,73.26],[63.54,73.26]]]],"edges":[[325.5,-7.17,-1.571,1.66,-0.1],[325.495,-6.135,-1.595,0.41,-0.1],[274.507,-6.369,1.603,0.442,-0.1],[274.5,-7.295,1.571,1.41,-0.1],[274.5,-12.044,1.571,2.088,-0.1],[274.5,-31.041,1.571,0.082,-0.1],[274.895,-41.5,1.268,0.671,0.2],[275.153,-42.185,1.159,0.775,0.2],[274.4,-43.877,1.571,0.955,0.2],[274.5,-44.627,1.571,0.545,-0.1],[275.4,-47.6,0,1.8,-0.1],[278.55,-47.6,0,0.9,-0.1],[281,-47.7,0,4,0.2],[284.55,-47.6,0,3.1,-0.1],[290.55,-47.6,0,2.9,-0.1],[309.45,-47.6,0,2.9,-0.1],[315.2,-47.6,0,2.6,-0.1],[318.5,-47.7,0,4,0.2],[321.2,-47.6,0,1.4,-0.1],[324.6,-47.6,0,1.8,-0.1],[325.5,-44.627,-1.571,0.545,-0.1],[325.6,-43.877,-1.571,0.955,0.2],[324.928,-41.952,-1.189,1.261,0.2],[325.231,-41.138,-1.284,0.459,0.2],[308.1,-55.579,-1.571,8.221,0.2],[308,-50.969,-1.571,0.999,-0.1],[308,-48.135,-1.571,1.07,-0.1],[292,-48.135,1.571,1.07,-0.1],[292,-50.971,1.571,1.002,-0.1],[291.9,-55.586,1.571,8.228,0.2],[294.76,-58.964,-1.527,1.802,0.2],[294.896,-58.168,0.042,0.401,0.2],[297.095,-58.261,0.042,0.401,0.2],[297.16,-59.066,1.615,1.802,0.2],[273.325,-31,3.142,2.35,-0.1],[269.175,-31,3.142,2.35,-0.1],[267.9,-36.3,1.571,10.6,0.2],[269.855,-41.7,0,3.71,0.2],[273.293,-41.332,-0.23,3.204,0.2],[264.55,-28.0,0,1.1,-0.1],[268.1,-25.795,-1.571,4.41,0.2],[269.25,-23.69,0,2.5,0.2],[269.25,-14.2,3.142,2.5,0.2],[267.9,-15.65,1.571,2.7,0.2],[266.025,-16.9,3.142,3.95,0.2],[270.763,13.385,0.551,1.796,0.2],[271.442,12.967,2.12,0.2,0.2],[270.292,11.089,2.12,0.603,0.2],[269.503,11.34,-2.589,1.809,0.2],[267,-5.97,0.01,6,-0.1],[270.18,-6,0,0.36,-0.1],[273.335,-6,0,2.35,-0.1],[297.596,29.004,1.465,1.8,0.2],[297.482,28.188,3.037,0.598,0.2],[295.292,27.96,3.037,0.207,0.2],[295.204,28.756,-1.677,1.8,0.2],[284.75,18.35,3.142,1.1,0.2],[284.3,20.125,-1.571,3.75,0.2],[285.5,21.9,0,2.6,0.2],[286.9,24.2,-1.571,4.4,0.2],[290.7,26.3,0,7.8,0.2],[294.5,24.403,1.571,3.995,0.2],[294.6,20.907,1.571,2.996,-0.1],[322.632,20.807,2.242,1.801,0.2],[322.042,20.252,-2.473,0.432,0.2],[320.316,21.615,-2.473,0.367,0.2],[320.748,22.293,-0.899,1.801,0.2],[334.687,-0.787,2.958,1.8,0.2],[333.866,-0.75,-1.753,0.573,0.2],[333.468,1.41,-1.753,0.22,0.2],[334.253,1.567,-0.184,1.8,0.2],[326.665,-6,0,2.35,-0.1],[329.82,-6,0,0.36,-0.1],[332.995,-5.935,-0.022,5.991,-0.1],[333.975,-16.9,3.142,3.95,0.2],[332.1,-15.65,-1.571,2.7,0.2],[330.75,-14.2,3.142,2.5,0.2],[330.75,-23.69,0,2.5,0.2],[331.9,-25.795,1.571,4.41,0.2],[332.55,-28.0,0,1.1,-0.1],[326.652,-41.342,0.236,3.034,0.2],[330.075,-41.7,0,3.85,0.2],[332.1,-36.3,-1.571,10.6,0.2],[330.825,-31,3.142,2.35,-0.1],[326.675,-31,3.142,2.35,-0.1],[267.39,-41.5,3.142,0.93,0.2],[264.563,-41.5,3.142,1.125,0.2],[267.1,-46.044,1.571,2.887,0.2],[267.2,-47.529,1.571,0.082,0.2],[267.41,-49.67,1.571,0.14,0.082],[267.41,-51.335,1.571,1.29,0.082],[271.75,-44.5,0,5.5,0.2],[274.4,-44.39,-1.571,0.42,0.2],[274.799,-41.127,-1.846,0.478,0.2],[266.235,-49.6,0,2.35,0.2],[267.2,-49.485,-1.571,0.23,0.2],[265.76,-47.25,3.142,2.88,0.2],[267.27,-51.98,0,1.46,0.082],[268.975,-51.98,0,0.05,0.082],[275.3,-56.33,-1.571,2.06,0.2],[332.59,-51.335,-1.571,1.29,0.082],[332.59,-49.67,-1.571,0.14,0.082],[332.8,-47.529,-1.571,0.082,0.2],[332.9,-46.044,-1.571,2.887,0.2],[333.213,-44.7,0,0.825,0.2],[335.363,-44.7,0,1.275,0.2],[335.438,-41.5,3.142,1.125,0.2],[332.575,-41.5,3.142,1,0.2],[325.6,-44.39,1.571,0.42,0.2],[328.25,-44.5,0,5.5,0.2],[334.24,-47.25,3.142,2.88,0.2],[332.8,-49.485,1.571,0.23,0.2],[333.76,-49.6,0,2.34,0.2],[331.025,-51.98,0,0.05,0.082],[332.73,-51.98,0,1.46,0.082],[324.7,-56.325,1.571,2.05,0.2],[274.5,-44.75,-1.571,0.3,-0.1],[281.2,-47.7,3.142,4,0.2],[279.3,-48.15,1.571,1.1,0.2],[279.3,-51.05,1.571,1.1,0.2],[279.2,-53.6,1.571,4,0.2],[281.2,-55.6,0,4,0.2],[283.2,-53.6,-1.571,4,0.2],[283.1,-49.6,-1.571,4,0.2],[275.75,-51.7,0,1.1,0.2],[278.65,-51.7,0,1.1,0.2],[278.65,-47.6,3.142,1.1,-0.1],[275.75,-47.6,3.142,1.1,-0.1],[277.2,-54.2,0,4,0.2],[279.2,-53.117,-1.571,1.3,0.2],[287.6,-58.75,0,2.62,0.2],[289.01,-55.1,-1.571,7.1,0.2],[290.455,-51.65,0,3.09,0.2],[284.178,-47.6,3.142,1.956,-0.1],[284.745,-51.65,0,3.09,0.2],[286.19,-52.163,1.571,1.225,0.2],[286.19,-55.1,1.571,2.45,0.2],[286.19,-58.038,1.571,1.225,0.2],[283.2,-53.103,1.571,1.331,0.2],[284.745,-55.1,0,3.09,0.2],[286.19,-54.488,-1.571,1.225,0.2],[283.2,-57.097,1.571,3.106,0.2],[286.19,-55.712,-1.571,1.225,0.2],[290.455,-55.1,0,3.09,0.2],[291.9,-54.656,-1.571,0.888,0.2],[289.01,-54.434,1.571,1.331,0.2],[291.9,-55.544,-1.571,0.887,0.2],[289.01,-55.766,1.571,1.331,0.2],[290.455,-58.65,0,3.09,0.2],[289.8,-58.65,3.142,1.467,0.2],[285.47825,-58.65003,3.142,1.6235,0.2],[325.5,-44.75,1.571,0.3,-0.1],[316.9,-49.6,1.571,4,0.2],[316.8,-53.6,1.571,4,0.2],[318.8,-55.6,0,4,0.2],[320.8,-53.6,-1.571,4,0.2],[320.7,-51.05,-1.571,1.1,0.2],[320.7,-48.15,-1.571,1.1,0.2],[318.8,-47.7,3.142,4,0.2],[321.35,-51.7,0,1.1,0.2],[324.25,-51.7,0,1.1,0.2],[324.25,-47.6,3.142,1.1,-0.1],[321.35,-47.6,3.142,1.1,-0.1],[320.8,-53.117,1.571,1.3,0.2],[322.8,-54.2,0,4,0.2],[309.545,-51.65,0,3.09,0.2],[310.99,-55.1,1.571,7.1,0.2],[312.4,-58.75,0,2.62,0.2],[313.81,-58.038,-1.571,1.225,0.2],[313.81,-55.1,-1.571,2.45,0.2],[313.81,-52.163,-1.571,1.225,0.2],[315.255,-51.65,0,3.09,0.2],[315.822,-47.6,3.142,1.956,-0.1],[313.81,-54.488,1.571,1.225,0.2],[315.255,-55.1,0,3.09,0.2],[316.8,-53.103,-1.571,1.331,0.2],[313.81,-55.712,1.571,1.225,0.2],[314.593,-58.65,0,1.766,0.2],[316.8,-57.097,-1.571,3.106,0.2],[310.99,-54.434,-1.571,1.331,0.2],[308.1,-54.656,1.571,0.888,0.2],[309.545,-55.1,0,3.09,0.2],[308.1,-55.544,1.571,0.887,0.2],[309.545,-58.65,0,3.09,0.2],[310.99,-55.766,-1.571,1.331,0.2],[314.6,-58.65,3.142,1.467,0.2],[310.2,-58.65,3.142,1.467,0.2],[288.75,22.6,0,3.9,0.2],[291.25,22.7,0,1.1,0.2],[294.1,22.7,0,1,0.2],[294.5,22.838,-1.571,0.475,0.2],[291.3,19.4,0,1,-0.1],[294.1,19.4,0,1,-0.1],[294.6,21.914,-1.571,1.371,-0.1],[290.7,21,1.571,3.2,0.2],[290.7,20.281,-1.571,2.501,0.2],[289.15,22,3.142,3.3,0.2],[287.5,20.125,1.571,3.75,0.2],[288.05,18.35,0,1.1,0.2],[290.25,18.35,0,1.1,0.2],[287.029,22,3.142,0.943,0.2],[286.321,21.9,3.142,0.471,0.2],[286.95,18.35,0,1.1,0.2],[286.9,22.45,1.571,0.3,0.2],[287.3,22,0,1,0.2],[290.7,22.15,-1.571,0.3,0.2],[290.7,19.215,1.571,0.37,0.2],[268.1,-8.5,-1.571,1,0.2],[268,-7.95,-1.571,0.1,-0.1],[268,-6.05,-1.571,0.1,-0.1],[266.766,-6,3.142,2.469,-0.1],[264.585,-9.1,0,1.07,0.2],[267.46,-9.1,0,1.08,0.2],[267.9,-15,-1.571,1,0.2],[268,-11.75,-1.571,5.5,0.2],[268,-9.517,1.571,1.3,0.2],[269.225,-10.6,0,2.45,0.2],[271.43,-10.5,0,1.96,0.2],[272.31,-10.225,-1.571,0.75,0.2],[272.31,-8.375,-1.571,0.75,0.2],[270.205,-8.1,3.142,4.41,0.2],[270.4,-11.25,-1.571,1.3,0.2],[268,-14.069,1.571,0.463,0.2],[274.508,-7.467,-1.57,1.067,-0.1],[332,-6.05,1.571,0.1,-0.1],[332,-7.95,1.571,0.1,-0.1],[331.9,-8.5,1.571,1,0.2],[332.54,-9.1,0,1.08,0.2],[335.415,-9.1,0,1.07,0.2],[332,-11.75,1.571,5.5,0.2],[332.1,-15,1.571,1,0.2],[332,-9.517,-1.571,1.3,0.2],[329.795,-8.1,3.142,4.41,0.2],[327.69,-8.375,1.571,0.75,0.2],[327.69,-10.225,1.571,0.75,0.2],[328.57,-10.5,0,1.96,0.2],[330.775,-10.6,0,2.45,0.2],[329.6,-11.25,1.571,1.3,0.2],[332,-14.069,-1.571,0.463,0.2],[325.499,-12,1.57,2,-0.1],[264.585,-31.1,0,1.07,0.2],[267.46,-31.1,0,1.08,0.2],[268,-30.7,-1.571,0.6,-0.1],[268,-28.3,-1.571,0.6,-0.1],[266.025,-39,0,3.95,0.2],[267.9,-37.25,-1.571,3.5,0.2],[268.35,-27.9,0,0.7,0.2],[270.15,-27.9,0,0.7,0.2],[267.9,-39.65,-1.571,1.3,0.2],[332,-28.3,1.571,0.6,-0.1],[332,-30.7,1.571,0.6,-0.1],[332.54,-31.1,0,1.08,0.2],[335.415,-31.1,0,1.07,0.2],[332.1,-37.25,1.571,3.5,0.2],[333.975,-39,0,3.95,0.2],[329.85,-27.9,0,0.7,0.2],[331.65,-27.9,0,0.7,0.2],[332.1,-39.65,1.571,1.3,0.2],[269.35,-47.6,0.0,0.7,0.082,"wc"],[271.75,-47.6,0.0,1.3,0.082,"wc"],[272.6,-47.0,0.0,0.4,0.082,"wc"],[274.35,-47.0,0.0,0.3,0.082,"wc"],[273.5,-55.3,0.0,3.4,0.082,"wc"],[272.4,-47.3,1.5708,0.6,0.082,"wc"],[274.5,-47.15,1.5708,0.9,0.082,"wc"],[275.2,-51.45,1.5708,7.7,0.082,"wc"],[271.8,-54.95,1.5708,0.7,0.082,"wc"],[269.0,-49.6,1.5708,10.0,0.082,"wc"],[270.4,-54.6,0.0,2.8,0.082,"wc"],[330.65,-47.6,3.14159,0.7,0.082,"wc"],[328.25,-47.6,3.14159,1.3,0.082,"wc"],[327.4,-47.0,3.14159,0.4,0.082,"wc"],[325.65,-47.0,3.14159,0.3,0.082,"wc"],[326.5,-55.3,3.14159,3.4,0.082,"wc"],[327.6,-47.3,1.5708,0.6,0.082,"wc"],[325.5,-47.15,1.5708,0.9,0.082,"wc"],[324.8,-51.45,1.5708,7.7,0.082,"wc"],[328.2,-54.95,1.5708,0.7,0.082,"wc"],[331.0,-49.6,1.5708,10.0,0.082,"wc"],[329.6,-54.6,3.14159,2.8,0.082,"wc"],[267.45,-28.0,0,1.1,-0.1],[335.45,-28.0,0,1.1,-0.1],[270.48,-18.945,1.570796,9.49,-0.1,"display197"],[329.52,-18.945,1.570796,9.49,-0.1,"display197"],[324.012087,20.544435,3.873606,0.92,0.1]],"doors":[[292,-49.57,1.571,1.8,"open"],[308,-49.57,-1.571,1.8,"open"],[271.25,-31,3.142,1.8,"open"],[271.26,-6,0,1.8,"open"],[328.74,-6,0,1.8,"open"],[328.75,-31,3.142,1.8,"open"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"],[267.2,-48.47,-1.571,1.8,"card"],[267.41,-50.215,1.571,0.95,"card"],[268.475,-51.98,0,0.95,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"],[332.8,-48.47,1.571,1.8,"card"],[332.59,-50.215,-1.571,0.95,"card"],[331.525,-51.98,0,0.95,"card"],[296,-58.12,0.042,1.8,"card"],[271.005,12.062,2.12,1.8,"card"],[296.3,27.97,3.038,1.8,"card"],[321.1,20.86,-2.473,1.8,"card"],[333.56,0.4,-1.753,1.8,"card"],[273.5,-47,3.142,1.4,"wc"],[270.4,-47.6,3.142,1.4,"wc"],[274.5,-45.8,-1.571,1.8,"open"],[279.2,-49.6,1.571,1.8,"fire"],[277.2,-47.6,3.142,1.8,"fire"],[277.2,-51.6,0,1.8,"ev"],[287.6,-47.6,0,3,"open"],[286.29,-53.325,-1.571,1.1,"ev"],[286.29,-56.875,-1.571,1.1,"ev"],[326.5,-47,3.142,1.4,"wc"],[329.6,-47.6,3.142,1.4,"wc"],[325.5,-45.8,1.571,1.8,"open"],[320.8,-49.6,-1.571,1.8,"fire"],[322.8,-47.6,3.142,1.8,"fire"],[322.8,-51.6,0,1.8,"ev"],[312.4,-47.6,0,3,"open"],[313.71,-53.325,1.571,1.1,"ev"],[313.71,-56.875,1.571,1.1,"ev"],[292.7,22.6,0,1.8,"fire"],[292.7,19.4,0,1.8,"fire"],[289.15,18.25,0,1.1,"ev"],[285.85,18.25,0,1.1,"ev"],[290.54,17.67,1.571,2.72,"open"],[268,-7,-1.571,1.8,"fire"],[266.02,-9,0,1.8,"fire"],[272.41,-9.3,-1.571,1.1,"ev"],[270.5,-12.45,-1.571,1.1,"ev"],[274.5,-9.5,-1.571,3,"open"],[332,-7,1.571,1.8,"fire"],[333.98,-9,0,1.8,"fire"],[327.59,-9.3,1.571,1.1,"ev"],[329.5,-12.45,1.571,1.1,"ev"],[325.5,-9.5,1.571,3,"open"],[268,-29.5,-1.571,1.8,"fire"],[266.02,-31,0,1.8,"fire"],[269.25,-28,0,1.1,"ev"],[266.025,-41.6,3.142,1.8,"ev"],[274.5,-29.5,1.571,3,"open"],[332,-29.5,1.571,1.8,"fire"],[333.98,-31,0,1.8,"fire"],[330.75,-28,0,1.1,"ev"],[333.975,-41.6,3.142,1.8,"ev"],[325.5,-29.5,1.571,3,"open"],[265.825,-44.6,0,1.1,"ev"],[334.175,-44.6,0,1.1,"ev"],[266,-28,0,1.8,"open"],[334,-28,0,1.8,"open"],[271.79,-45.625,1.570796,0.9,"slide","wc197"],[296.05,19.65,3.141592653589793,1.04,"slide","wc197"]],"access18":[[8,[274.76,-42.5,1.571,1.8,"card"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"]],[12,[325.24,-42.5,3.142,1.8,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"]],[6,[335.95,-16.31,-1.571,1.8,"fire"],null],[3,[264.05,-16.31,1.571,1.8,"fire"],null]],"safety18":[[272.4059,-44.6,3.141593,0,91],[328.0314,-44.6,3.141593,0,109],[323.978,20.5065,3.873606,1,284],[284.545,18.2501,3.142,0,56],[294.5998,23.2226,1.571,1,61],[334.459,-47.3501,3.142,0,110],[307.9993,-52.2842,-1.571,1,24],[271.6,-8.0006,6.283593,1,220],[267.2,-46.2637,1.571,0,87],[334.8871,-0.8515,2.958,1,67],[331.9996,-34.1764,-1.571,1,82],[268.0004,-34.1764,1.571,0,36],[327.935,-10.6,3.141593,0,235],[275.2,-56.1017,-1.571,0,99],[324.8,-56.0984,1.571,0,115],[267.99924,-26.95002,-1.571,1,40],[332.00076,-26.95002,1.571,0,78],[284.345,-51.55,0.0,0,134],[283.0999,-57.4996,4.712593,1,141],[316.9001,-57.4996,1.570593,0,178]],"plan197":{"customerDoors":[["데님",266,-28,0,1.8,"open"],["캐주얼 3",334,-28,0,1.8,"open"],["LOOPSTAND",300,-47.6,0,1.8,"open"],["DAYKNOT",274.5,-35.95,1.570796,1.8,"open"],["KIRRO",275.03,-0.8,1.795,1.8,"open"],["RIPPLO",299.54,19.476,3.141593,1.8,"open"],["HUSHMOB",313.87,15.39,-2.562,1.8,"open"],["MOLLÉA",324.94,-0.74,-1.806,1.8,"open"],["PLAINWAVE",325.5,-35.96,-1.570796,1.8,"open"]],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[9.115,62.72,11.79,64.53],"door":[11.79,63.625,"E",0.9],"automatic":true,"wheelchair":true,"baby":true},{"name":"장애인·가족 겸용 화장실(남측)","room":[34.75,-4.25,37.35,-1.65],"door":[36.05,-1.65,"N",1.04],"automatic":true,"wheelchair":true,"baby":true}],"heads":[],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":false},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":false}],"shutters":[{"id":"ESC-W","closed":true,"line":[[10.5,46],[14.5,46],[14.5,31],[10.5,31]]},{"id":"ESC-E","closed":true,"line":[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]},{"id":"ESC-S","closed":true,"line":[[58.59,5.01],[60.47,1.47],[47.23,-5.57],[45.35,-2.04]]},{"id":"ATRIUM","closed":true,"line":[[20.0,14.0],[20.015,13.607],[20.062,13.215],[20.139,12.825],[20.246,12.436],[20.384,12.049],[20.553,11.666],[20.751,11.286],[20.979,10.91],[21.236,10.539],[21.522,10.173],[21.837,9.813],[22.18,9.46],[22.55,9.114],[22.947,8.775],[23.371,8.444],[23.82,8.122],[24.294,7.809],[24.792,7.506],[25.314,7.212],[25.858,6.929],[26.424,6.657],[27.011,6.396],[27.618,6.147],[28.244,5.91],[28.889,5.685],[29.55,5.474],[30.228,5.275],[30.92,5.09],[31.627,4.919],[32.346,4.761],[33.078,4.618],[33.82,4.489],[34.571,4.375],[35.331,4.276],[36.098,4.192],[36.871,4.123],[37.649,4.069],[38.431,4.031],[39.215,4.008],[40.0,4.0],[40.785,4.008],[41.569,4.031],[42.351,4.069],[43.129,4.123],[43.902,4.192],[44.669,4.276],[45.429,4.375],[46.18,4.489],[46.922,4.618],[47.654,4.761],[48.373,4.919],[49.08,5.09],[49.772,5.275],[50.45,5.474],[51.111,5.685],[51.756,5.91],[52.382,6.147],[52.989,6.396],[53.576,6.657],[54.142,6.929],[54.686,7.212],[55.208,7.506],[55.706,7.809],[56.18,8.122],[56.629,8.444],[57.053,8.775],[57.45,9.114],[57.82,9.46],[58.163,9.813],[58.478,10.173],[58.764,10.539],[59.021,10.91],[59.249,11.286],[59.447,11.666],[59.616,12.049],[59.754,12.436],[59.861,12.825],[59.938,13.215],[59.985,13.607],[60.0,14.0],[60,59],[58,61.5],[55,62],[25,62],[22,61.5],[20,59]]}],"frontage":[{"id":"4F-01","name":"LOOPSTAND","face":[300,-47.6,0,2.75],"entry":[300,-47.6,0,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"4F-02","name":"DAYKNOT","face":[274.5,-35.95,1.570796,2.55],"entry":[274.5,-35.95,1.570796,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"4F-03","name":"SELVORN","face":[274.5,-29.5,1.5707963267948966,1.78],"entry":[274.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[266,-28,0,1.8,"open"],"frontRoute198":[[274.5,-29.5],[268,-29.5],[266,-29.5],[266,-28]],"shared":true},{"id":"4F-04","name":"KIRRO","face":[275.03,-0.8,1.795,2.46],"entry":[275.03,-0.8,1.795,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"4F-05","name":"RIPPLO","face":[299.54,19.476,3.141593,2.63],"entry":[299.54,19.476,3.141593,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"4F-06","name":"HUSHMOB","face":[313.87,15.39,-2.562,2.42],"entry":[313.87,15.39,-2.562,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"4F-07","name":"MOLLÉA","face":[324.94,-0.74,-1.806,2.46],"entry":[324.94,-0.74,-1.806,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"4F-08","name":"WENFOLD","face":[325.5,-29.5,-1.5707963267948966,1.78],"entry":[325.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[334,-28,0,1.8,"open"],"frontRoute198":[[325.5,-29.5],[332,-29.5],[334,-29.5],[334,-28]],"shared":true},{"id":"4F-09","name":"PLAINWAVE","face":[325.5,-35.96,-1.570796,2.55],"entry":[325.5,-35.96,-1.570796,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"}]}},
{"h":21.5,"rise":4.5,"name":"남성 · 골프 · 스포츠","zones":[["shop","남성 편집숍(앵커)",[[[46.46,77.81],[48,77.69],[48,65.6],[32,65.6],[32,77.7],[34.62,77.86],[34.7,76.06],[37.3,76.17],[37.22,77.97],[39.99,78],[42.76,77.97]]]],["shop","남성 정장 2",[[[14.59,57.75],[14.5,56.08],[14.5,49],[8,49],[8,59.6],[11.71,59.6],[14.83,58.87]]]],["shop","남성 캐주얼 1",[[[4,31],[4,46],[8,46],[8,41.59],[10.5,41.59],[10.5,32.3],[8,32.3],[8,35],[4.05,35],[4.05,31]]]],["shop","골프 1",[[[10.72,3.05],[9.69,4.58],[10.05,4.06],[11.58,5],[10.22,7.22],[8.68,6.27],[8.74,6.17],[8.29,6.98],[7.86,7.79],[7.07,9.47],[6.37,11.17],[5.76,12.92],[5.23,14.69],[5.01,15.59],[4.8,16.49],[4.46,18.3],[4.21,20.14],[4.13,21.06],[4.06,21.98],[4,23.94],[10,24],[14.51,24],[14.56,22.56],[14.64,21.46],[14.79,20.25],[14.98,19.1],[15.25,17.9],[15.54,16.83],[15.92,15.66],[16.34,14.55],[16.77,13.53],[17.26,12.47],[17.84,11.39],[18.45,10.37],[19.13,9.36],[19.78,8.47],[21.09,6.92],[13.22,-0.04],[11.84,1.58]]]],["shop","골프 2",[[[40.93,-11.98],[39.09,-11.98],[37.6,-11.91],[37.79,-10.12],[35.2,-9.85],[35.01,-11.64],[35.4,-11.69],[34.49,-11.57],[32.67,-11.24],[30.87,-10.82],[29.09,-10.3],[28.22,-10.01],[27.35,-9.7],[25.64,-9],[23.96,-8.22],[22.33,-7.36],[20.74,-6.4],[19.21,-5.38],[17.73,-4.27],[17.01,-3.69],[15.61,-2.48],[14.29,-1.19],[13.22,-0.04],[21.09,6.92],[22.31,5.65],[23.23,4.8],[23.94,4.21],[25.08,3.33],[25.98,2.72],[27.03,2.06],[26.79,2.2],[25.6,2.2],[25.6,-0.25],[24.2,-0.25],[24.2,-4],[26.8,-4],[26.8,-8.4],[34.6,-8.4],[34.6,-0.91],[34.41,-0.87],[35.54,-1.1],[36.77,-1.29],[37.92,-1.4],[39.08,-1.47],[40.25,-1.49],[41.47,-1.44],[42.57,-1.36],[43.54,-1.24],[45.01,-11.64],[42.78,-11.89]],[[34.75,-4.25],[37.35,-4.25],[37.35,-1.65],[34.75,-1.65]]]],["shop","스포츠 1",[[[63.71,-3.08],[63.01,-3.67],[63.27,-3.45],[62.15,-2.04],[60.11,-3.65],[61.23,-5.06],[61.56,-4.82],[60.81,-5.36],[60.05,-5.9],[58.49,-6.88],[57.69,-7.34],[55.23,-8.62],[53.53,-9.36],[51.8,-10],[50.04,-10.57],[48.25,-11.03],[46.45,-11.42],[45.01,-11.64],[43.54,-1.24],[45.23,-0.95],[46.31,-0.69],[47.49,-0.36],[48.57,0],[49.71,0.43],[50.8,0.91],[51.86,1.44],[52.81,1.97],[53.87,2.61],[54.64,3.13],[55.64,3.89],[56.46,4.55],[57.34,5.32],[58.25,6.21],[59.03,7.04],[66.8,-0.02],[66.37,-0.51],[65.06,-1.82]],[[47.23,-5.57],[60.47,1.47],[58.59,5.01],[45.35,-2.04]]]],["shop","스포츠 2",[[[75.78,20.16],[75.59,18.72],[73.82,19.05],[73.35,16.5],[75.12,16.17],[75.2,16.51],[74.78,14.71],[74.25,12.94],[73.63,11.19],[72.94,9.48],[72.15,7.81],[71.72,7],[71.27,6.18],[70.32,4.6],[69.81,3.83],[68.74,2.33],[67.58,0.88],[66.8,-0.02],[59.03,7.04],[59.89,8.08],[60.71,9.13],[61.93,11.02],[62.52,12.05],[63.06,13.14],[63.44,13.99],[63.88,15.12],[64.25,16.17],[64.59,17.31],[64.87,18.44],[65.11,19.65],[65.28,20.73],[65.4,21.95],[65.49,24],[70,24],[75.99,23.87],[75.93,22]]]],["shop","아웃도어 2",[[[76,46],[76,31],[75.95,31],[75.95,35],[72,35],[72,32.3],[69.5,32.3],[69.5,41.59],[72,41.59],[72,46]]]],["shop","스포츠 3",[[[65.5,49],[65.49,56.7],[65.43,57.54],[65.2,58.89],[68.15,59.6],[72,59.6],[72,49]]]],["staff","직원 EV 홀·뒷길(서)",[[[11.71,59.6],[4,59.6],[4,62.6],[7.2,62.6],[7.2,67.6],[7.41,67.6],[7.41,69.98],[9,69.98],[9,62.6],[14.5,62.6],[14.5,60.5],[15.4,60.5],[15.09,59.79],[14.83,58.87]]]],["store","쓰레기 잠깐(서)",[[[4.87,67.16],[5.06,67.6],[7.2,67.6],[7.2,65.35],[4.32,65.35],[4.57,66.28]]]],["store","창고(서)",[[[6.13,69.62],[6.389412,69.98],[7.41,69.98],[7.41,67.6],[5.06,67.6],[5.65,68.83]]]],["staff","짧은 휴게(서)",[[[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,73.3],[11.8,73.3],[11.8,72.6],[9,72.6],[9,69.98],[6.389412,69.98],[6.67,70.37],[7.25,71.09]],[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]]],["staff","직원 EV 홀·뒷길(동)",[[[71,69.98],[72.59,69.98],[72.59,67.6],[72.8,67.6],[72.8,62.6],[76,62.6],[76,59.6],[68.15,59.6],[65.2,58.89],[65.07,59.33],[64.6,60.5],[65.5,60.5],[65.5,62.6],[71,62.6]]]],["store","쓰레기 잠깐(동)",[[[75.42,66.3],[75.68,65.35],[72.8,65.35],[72.8,67.6],[74.93,67.6]]]],["store","창고(동)",[[[74.76,68.02],[74.93,67.6],[72.59,67.6],[72.59,69.98],[73.607576,69.98],[73.86,69.64],[74.34,68.85]]]],["staff","짧은 휴게(동)",[[[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.607576,69.98],[71,69.98],[71,72.6],[68.2,72.6],[68.2,73.3],[64.8,73.3],[64.8,75.35],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49]],[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]]],["store","매장 창고(남성 편집숍(앵커))",[[[34.62,77.86],[37.22,77.97],[37.3,76.17],[34.7,76.06]]]],["store","매장 창고(골프 1)",[[[9.69,4.58],[8.68,6.27],[10.22,7.22],[11.58,5],[10.05,4.06]]]],["store","매장 창고(골프 2)",[[[37.6,-11.91],[36.32,-11.81],[35.01,-11.64],[35.2,-9.85],[37.79,-10.12]]]],["store","매장 창고(스포츠 1)",[[[63.27,-3.45],[61.23,-5.06],[60.11,-3.65],[62.15,-2.04]]]],["store","매장 창고(스포츠 2)",[[[75.59,18.72],[75.38,17.41],[75.12,16.17],[73.35,16.5],[73.82,19.05]]]]],"cores":[["wc","A","여자 화장실",[[12.4,65],[14.5,65],[14.5,65.6],[15.2,65.6],[15.2,73.3],[12.4,73.3]]],["wc","A","남자 화장실",[[9,65.6],[12.4,65.6],[12.4,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]],["stair","A","계단",[[23.2,65.6],[19.2,65.6],[19.2,73.6],[23.2,73.6]]],["vest","A","부속실",[[15.2,65.6],[15.2,69.6],[19.2,69.6],[19.2,65.6]]],["ev","A","비상용 EV",[[15.2,72.2],[19.2,72.2],[19.2,69.6],[15.2,69.6]]],["ev","A","고객 EV 1",[[26.29,69.55],[23.2,69.55],[23.2,73.1],[26.29,73.1]]],["ev","A","고객 EV 2",[[26.29,73.1],[23.2,73.1],[23.2,76.65],[26.29,76.65]]],["ev","A","고객 EV 3",[[28.91,73.1],[32,73.1],[32,69.55],[28.91,69.55]]],["ev","A","고객 EV 4",[[32,76.65],[32,73.1],[28.91,73.1],[28.91,76.65]]],["wc","B","여자 화장실",[[67.6,65],[65.5,65],[65.5,65.6],[64.8,65.6],[64.8,73.3],[67.6,73.3]]],["wc","B","남자 화장실",[[71,65.6],[67.6,65.6],[67.6,73.3],[68.2,73.3],[68.2,72.6],[71,72.6]]],["stair","B","계단",[[56.8,65.6],[56.8,73.6],[60.8,73.6],[60.8,65.6]]],["vest","B","부속실",[[60.8,69.6],[64.8,69.6],[64.8,65.6],[60.8,65.6]]],["ev","B","비상용 EV",[[64.8,72.2],[64.8,69.6],[60.8,69.6],[60.8,72.2]]],["ev","B","고객 EV 1",[[53.71,69.55],[53.71,73.1],[56.8,73.1],[56.8,69.55]]],["ev","B","고객 EV 2",[[53.71,73.1],[53.71,76.65],[56.8,76.65],[56.8,73.1]]],["ev","B","고객 EV 3",[[51.09,73.1],[51.09,69.55],[48,69.55],[48,73.1]]],["ev","B","고객 EV 4",[[51.09,73.1],[48,73.1],[48,76.65],[51.09,76.65]]],["stair","S","계단",[[26.8,-8.4],[26.8,-4.6],[34.6,-4.6],[34.6,-8.4]]],["vest","S","부속실",[[30.8,-1.4],[34.6,-1.4],[34.6,-4.6],[30.8,-4.6]]],["ev","S","고객 EV 1",[[30.8,-0.25],[30.8,-4],[27.5,-4],[27.5,-0.25]]],["ev","S","고객 EV 2",[[27.5,-4],[24.2,-4],[24.2,-0.25],[27.5,-0.25]]],["vest","W1","부속실",[[8,27],[8,24],[4.05,24],[4.05,27]]],["stair","W1","계단",[[8,27],[4.05,27],[4.05,35],[8,35]]],["ev","W1","고객 EV 1",[[8,26],[8,28.6],[12.41,28.6],[12.41,26]]],["ev","W1","고객 EV 2",[[8,32.3],[10.5,32.3],[10.5,28.6],[8,28.6]]],["vest","E1","부속실",[[72,24],[72,27],[75.95,27],[75.95,24]]],["stair","E1","계단",[[72,35],[75.95,35],[75.95,27],[72,27]]],["ev","E1","고객 EV 1",[[72,28.6],[72,26],[67.59,26],[67.59,28.6]]],["ev","E1","고객 EV 2",[[72,28.6],[69.5,28.6],[69.5,32.3],[72,32.3]]],["vest","W2","부속실",[[4.05,46],[4.05,49],[8,49],[8,46]]],["stair","W2","계단",[[4.05,57],[8,57],[8,49],[4.05,49]]],["ev","W2","고객 EV",[[10.5,46],[10.5,41.59],[8,41.59],[8,46]]],["ev","W2","화물 EV",[[8,57],[4.05,57],[4.05,59.6],[8,59.6]]],["vest","E2","부속실",[[75.95,49],[75.95,46],[72,46],[72,49]]],["stair","E2","계단",[[75.95,49],[72,49],[72,57],[75.95,57]]],["ev","E2","고객 EV",[[69.5,41.59],[69.5,46],[72,46],[72,41.59]]],["ev","E2","화물 EV",[[72,59.6],[75.95,59.6],[75.95,57],[72,57]]],["esc","ESC-W","에스컬레이터",[[10.5,46],[14.5,46],[14.5,31],[10.5,31]]],["esc","ESC-E","에스컬레이터",[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]],["esc","ESC-S","에스컬레이터",[[58.59,5.01],[60.47,1.47],[47.23,-5.57],[45.35,-2.04]]],["ev","W3","직원 EV",[[4.45,65.35],[7.2,65.35],[7.2,62.6],[4.45,62.6]]],["ev","E3","직원 EV",[[75.55,62.6],[72.8,62.6],[72.8,65.35],[75.55,65.35]]],["hall","A","고객 승강기 홀",[[26.29,76.65],[28.91,76.65],[28.91,69.55],[32.0,69.55],[32.0,65.6],[23.2,65.6],[23.2,69.55],[26.29,69.55]]],["hall","B","고객 승강기 홀",[[51.09,76.65],[53.71,76.65],[53.71,69.55],[56.8,69.55],[56.8,65.6],[48.0,65.6],[48.0,69.55],[51.09,69.55]]],["wc","W","장애인·가족 겸용 화장실",[[9.115,62.72],[11.79,62.72],[11.79,64.53],[9.115,64.53]]],["wc","SW","장애인·가족 겸용 화장실(남측)",[[34.75,-4.25],[37.35,-4.25],[37.35,-1.65],[34.75,-1.65]]],["shaft","PS-W","배관 샤프트",[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]],["shaft","DS-W","설비 샤프트",[[15.6,72.36],[16.46,72.36],[16.46,73.26],[15.6,73.26]]],["shaft","PS-E","배관 샤프트",[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]],["shaft","DS-E","설비 샤프트",[[63.54,72.36],[64.4,72.36],[64.4,73.26],[63.54,73.26]]]],"edges":[[325.5,-7.17,-1.571,1.66,-0.1],[325.495,-6.135,-1.595,0.41,-0.1],[274.507,-6.369,1.603,0.442,-0.1],[274.5,-7.295,1.571,1.41,-0.1],[274.5,-12.044,1.571,2.088,-0.1],[274.5,-31.041,1.571,0.082,-0.1],[274.895,-41.5,1.268,0.671,0.2],[275.153,-42.185,1.159,0.775,0.2],[274.4,-43.877,1.571,0.955,0.2],[274.5,-44.627,1.571,0.545,-0.1],[275.4,-47.6,0,1.8,-0.1],[278.55,-47.6,0,0.9,-0.1],[281,-47.7,0,4,0.2],[284.55,-47.6,0,3.1,-0.1],[290.55,-47.6,0,2.9,-0.1],[309.45,-47.6,0,2.9,-0.1],[315.2,-47.6,0,2.6,-0.1],[318.5,-47.7,0,4,0.2],[321.2,-47.6,0,1.4,-0.1],[324.6,-47.6,0,1.8,-0.1],[325.5,-44.627,-1.571,0.545,-0.1],[325.6,-43.877,-1.571,0.955,0.2],[324.928,-41.952,-1.189,1.261,0.2],[325.231,-41.138,-1.284,0.459,0.2],[308.1,-55.579,-1.571,8.221,0.2],[308,-50.969,-1.571,0.999,-0.1],[308,-48.135,-1.571,1.07,-0.1],[292,-48.135,1.571,1.07,-0.1],[292,-50.971,1.571,1.002,-0.1],[291.9,-55.586,1.571,8.228,0.2],[294.76,-58.964,-1.527,1.802,0.2],[294.896,-58.168,0.042,0.401,0.2],[297.095,-58.261,0.042,0.401,0.2],[297.16,-59.066,1.615,1.802,0.2],[273.325,-31,3.142,2.35,-0.1],[269.175,-31,3.142,2.35,-0.1],[267.9,-36.3,1.571,10.6,0.2],[269.855,-41.7,0,3.71,0.2],[273.293,-41.332,-0.23,3.204,0.2],[264.55,-28.0,0,1.1,-0.1],[268.1,-25.795,-1.571,4.41,0.2],[269.25,-23.69,0,2.5,0.2],[269.25,-14.2,3.142,2.5,0.2],[267.9,-15.65,1.571,2.7,0.2],[266.025,-16.9,3.142,3.95,0.2],[270.763,13.385,0.551,1.796,0.2],[271.442,12.967,2.12,0.2,0.2],[270.292,11.089,2.12,0.603,0.2],[269.503,11.34,-2.589,1.809,0.2],[267,-5.97,0.01,6,-0.1],[270.18,-6,0,0.36,-0.1],[273.335,-6,0,2.35,-0.1],[297.596,29.004,1.465,1.8,0.2],[297.482,28.188,3.037,0.598,0.2],[295.292,27.96,3.037,0.207,0.2],[295.204,28.756,-1.677,1.8,0.2],[284.75,18.35,3.142,1.1,0.2],[284.3,20.125,-1.571,3.75,0.2],[285.5,21.9,0,2.6,0.2],[286.9,24.2,-1.571,4.4,0.2],[290.7,26.3,0,7.8,0.2],[294.5,24.403,1.571,3.995,0.2],[294.6,20.907,1.571,2.996,-0.1],[322.632,20.807,2.242,1.801,0.2],[322.042,20.252,-2.473,0.432,0.2],[320.316,21.615,-2.473,0.367,0.2],[320.748,22.293,-0.899,1.801,0.2],[334.687,-0.787,2.958,1.8,0.2],[333.866,-0.75,-1.753,0.573,0.2],[333.468,1.41,-1.753,0.22,0.2],[334.253,1.567,-0.184,1.8,0.2],[326.665,-6,0,2.35,-0.1],[329.82,-6,0,0.36,-0.1],[332.995,-5.935,-0.022,5.991,-0.1],[333.975,-16.9,3.142,3.95,0.2],[332.1,-15.65,-1.571,2.7,0.2],[330.75,-14.2,3.142,2.5,0.2],[330.75,-23.69,0,2.5,0.2],[331.9,-25.795,1.571,4.41,0.2],[332.55,-28.0,0,1.1,-0.1],[326.652,-41.342,0.236,3.034,0.2],[330.075,-41.7,0,3.85,0.2],[332.1,-36.3,-1.571,10.6,0.2],[330.825,-31,3.142,2.35,-0.1],[326.675,-31,3.142,2.35,-0.1],[267.39,-41.5,3.142,0.93,0.2],[264.563,-41.5,3.142,1.125,0.2],[267.1,-46.044,1.571,2.887,0.2],[267.2,-47.529,1.571,0.082,0.2],[267.41,-49.67,1.571,0.14,0.082],[267.41,-51.335,1.571,1.29,0.082],[271.75,-44.5,0,5.5,0.2],[274.4,-44.39,-1.571,0.42,0.2],[274.799,-41.127,-1.846,0.478,0.2],[266.235,-49.6,0,2.35,0.2],[267.2,-49.485,-1.571,0.23,0.2],[265.76,-47.25,3.142,2.88,0.2],[267.27,-51.98,0,1.46,0.082],[268.975,-51.98,0,0.05,0.082],[275.3,-56.33,-1.571,2.06,0.2],[332.59,-51.335,-1.571,1.29,0.082],[332.59,-49.67,-1.571,0.14,0.082],[332.8,-47.529,-1.571,0.082,0.2],[332.9,-46.044,-1.571,2.887,0.2],[333.213,-44.7,0,0.825,0.2],[335.363,-44.7,0,1.275,0.2],[335.438,-41.5,3.142,1.125,0.2],[332.575,-41.5,3.142,1,0.2],[325.6,-44.39,1.571,0.42,0.2],[328.25,-44.5,0,5.5,0.2],[334.24,-47.25,3.142,2.88,0.2],[332.8,-49.485,1.571,0.23,0.2],[333.76,-49.6,0,2.34,0.2],[331.025,-51.98,0,0.05,0.082],[332.73,-51.98,0,1.46,0.082],[324.7,-56.325,1.571,2.05,0.2],[274.5,-44.75,-1.571,0.3,-0.1],[281.2,-47.7,3.142,4,0.2],[279.3,-48.15,1.571,1.1,0.2],[279.3,-51.05,1.571,1.1,0.2],[279.2,-53.6,1.571,4,0.2],[281.2,-55.6,0,4,0.2],[283.2,-53.6,-1.571,4,0.2],[283.1,-49.6,-1.571,4,0.2],[275.75,-51.7,0,1.1,0.2],[278.65,-51.7,0,1.1,0.2],[278.65,-47.6,3.142,1.1,-0.1],[275.75,-47.6,3.142,1.1,-0.1],[277.2,-54.2,0,4,0.2],[279.2,-53.117,-1.571,1.3,0.2],[287.6,-58.75,0,2.62,0.2],[289.01,-55.1,-1.571,7.1,0.2],[290.455,-51.65,0,3.09,0.2],[284.178,-47.6,3.142,1.956,-0.1],[284.745,-51.65,0,3.09,0.2],[286.19,-52.163,1.571,1.225,0.2],[286.19,-55.1,1.571,2.45,0.2],[286.19,-58.038,1.571,1.225,0.2],[283.2,-53.103,1.571,1.331,0.2],[284.745,-55.1,0,3.09,0.2],[286.19,-54.488,-1.571,1.225,0.2],[283.2,-57.097,1.571,3.106,0.2],[286.19,-55.712,-1.571,1.225,0.2],[290.455,-55.1,0,3.09,0.2],[291.9,-54.656,-1.571,0.888,0.2],[289.01,-54.434,1.571,1.331,0.2],[291.9,-55.544,-1.571,0.887,0.2],[289.01,-55.766,1.571,1.331,0.2],[290.455,-58.65,0,3.09,0.2],[289.8,-58.65,3.142,1.467,0.2],[285.47825,-58.65003,3.142,1.6235,0.2],[325.5,-44.75,1.571,0.3,-0.1],[316.9,-49.6,1.571,4,0.2],[316.8,-53.6,1.571,4,0.2],[318.8,-55.6,0,4,0.2],[320.8,-53.6,-1.571,4,0.2],[320.7,-51.05,-1.571,1.1,0.2],[320.7,-48.15,-1.571,1.1,0.2],[318.8,-47.7,3.142,4,0.2],[321.35,-51.7,0,1.1,0.2],[324.25,-51.7,0,1.1,0.2],[324.25,-47.6,3.142,1.1,-0.1],[321.35,-47.6,3.142,1.1,-0.1],[320.8,-53.117,1.571,1.3,0.2],[322.8,-54.2,0,4,0.2],[309.545,-51.65,0,3.09,0.2],[310.99,-55.1,1.571,7.1,0.2],[312.4,-58.75,0,2.62,0.2],[313.81,-58.038,-1.571,1.225,0.2],[313.81,-55.1,-1.571,2.45,0.2],[313.81,-52.163,-1.571,1.225,0.2],[315.255,-51.65,0,3.09,0.2],[315.822,-47.6,3.142,1.956,-0.1],[313.81,-54.488,1.571,1.225,0.2],[315.255,-55.1,0,3.09,0.2],[316.8,-53.103,-1.571,1.331,0.2],[313.81,-55.712,1.571,1.225,0.2],[314.593,-58.65,0,1.766,0.2],[316.8,-57.097,-1.571,3.106,0.2],[310.99,-54.434,-1.571,1.331,0.2],[308.1,-54.656,1.571,0.888,0.2],[309.545,-55.1,0,3.09,0.2],[308.1,-55.544,1.571,0.887,0.2],[309.545,-58.65,0,3.09,0.2],[310.99,-55.766,-1.571,1.331,0.2],[314.6,-58.65,3.142,1.467,0.2],[310.2,-58.65,3.142,1.467,0.2],[288.75,22.6,0,3.9,0.2],[291.25,22.7,0,1.1,0.2],[294.1,22.7,0,1,0.2],[294.5,22.838,-1.571,0.475,0.2],[291.3,19.4,0,1,-0.1],[294.1,19.4,0,1,-0.1],[294.6,21.914,-1.571,1.371,-0.1],[290.7,21,1.571,3.2,0.2],[290.7,20.281,-1.571,2.501,0.2],[289.15,22,3.142,3.3,0.2],[287.5,20.125,1.571,3.75,0.2],[288.05,18.35,0,1.1,0.2],[290.25,18.35,0,1.1,0.2],[287.029,22,3.142,0.943,0.2],[286.321,21.9,3.142,0.471,0.2],[286.95,18.35,0,1.1,0.2],[286.9,22.45,1.571,0.3,0.2],[287.3,22,0,1,0.2],[290.7,22.15,-1.571,0.3,0.2],[290.7,19.215,1.571,0.37,0.2],[268.1,-8.5,-1.571,1,0.2],[268,-7.95,-1.571,0.1,-0.1],[268,-6.05,-1.571,0.1,-0.1],[266.766,-6,3.142,2.469,-0.1],[264.585,-9.1,0,1.07,0.2],[267.46,-9.1,0,1.08,0.2],[267.9,-15,-1.571,1,0.2],[268,-11.75,-1.571,5.5,0.2],[268,-9.517,1.571,1.3,0.2],[269.225,-10.6,0,2.45,0.2],[271.43,-10.5,0,1.96,0.2],[272.31,-10.225,-1.571,0.75,0.2],[272.31,-8.375,-1.571,0.75,0.2],[270.205,-8.1,3.142,4.41,0.2],[270.4,-11.25,-1.571,1.3,0.2],[268,-14.069,1.571,0.463,0.2],[274.508,-7.467,-1.57,1.067,-0.1],[332,-6.05,1.571,0.1,-0.1],[332,-7.95,1.571,0.1,-0.1],[331.9,-8.5,1.571,1,0.2],[332.54,-9.1,0,1.08,0.2],[335.415,-9.1,0,1.07,0.2],[332,-11.75,1.571,5.5,0.2],[332.1,-15,1.571,1,0.2],[332,-9.517,-1.571,1.3,0.2],[329.795,-8.1,3.142,4.41,0.2],[327.69,-8.375,1.571,0.75,0.2],[327.69,-10.225,1.571,0.75,0.2],[328.57,-10.5,0,1.96,0.2],[330.775,-10.6,0,2.45,0.2],[329.6,-11.25,1.571,1.3,0.2],[332,-14.069,-1.571,0.463,0.2],[325.499,-12,1.57,2,-0.1],[264.585,-31.1,0,1.07,0.2],[267.46,-31.1,0,1.08,0.2],[268,-30.7,-1.571,0.6,-0.1],[268,-28.3,-1.571,0.6,-0.1],[266.025,-39,0,3.95,0.2],[267.9,-37.25,-1.571,3.5,0.2],[268.35,-27.9,0,0.7,0.2],[270.15,-27.9,0,0.7,0.2],[267.9,-39.65,-1.571,1.3,0.2],[332,-28.3,1.571,0.6,-0.1],[332,-30.7,1.571,0.6,-0.1],[332.54,-31.1,0,1.08,0.2],[335.415,-31.1,0,1.07,0.2],[332.1,-37.25,1.571,3.5,0.2],[333.975,-39,0,3.95,0.2],[329.85,-27.9,0,0.7,0.2],[331.65,-27.9,0,0.7,0.2],[332.1,-39.65,1.571,1.3,0.2],[269.35,-47.6,0.0,0.7,0.082,"wc"],[271.75,-47.6,0.0,1.3,0.082,"wc"],[272.6,-47.0,0.0,0.4,0.082,"wc"],[274.35,-47.0,0.0,0.3,0.082,"wc"],[273.5,-55.3,0.0,3.4,0.082,"wc"],[272.4,-47.3,1.5708,0.6,0.082,"wc"],[274.5,-47.15,1.5708,0.9,0.082,"wc"],[275.2,-51.45,1.5708,7.7,0.082,"wc"],[271.8,-54.95,1.5708,0.7,0.082,"wc"],[269.0,-49.6,1.5708,10.0,0.082,"wc"],[270.4,-54.6,0.0,2.8,0.082,"wc"],[330.65,-47.6,3.14159,0.7,0.082,"wc"],[328.25,-47.6,3.14159,1.3,0.082,"wc"],[327.4,-47.0,3.14159,0.4,0.082,"wc"],[325.65,-47.0,3.14159,0.3,0.082,"wc"],[326.5,-55.3,3.14159,3.4,0.082,"wc"],[327.6,-47.3,1.5708,0.6,0.082,"wc"],[325.5,-47.15,1.5708,0.9,0.082,"wc"],[324.8,-51.45,1.5708,7.7,0.082,"wc"],[328.2,-54.95,1.5708,0.7,0.082,"wc"],[331.0,-49.6,1.5708,10.0,0.082,"wc"],[329.6,-54.6,3.14159,2.8,0.082,"wc"],[267.45,-28.0,0,1.1,-0.1],[335.45,-28.0,0,1.1,-0.1],[270.48,-18.945,1.570796,9.49,-0.1,"display197"],[329.52,-18.945,1.570796,9.49,-0.1,"display197"],[324.012087,20.544435,3.873606,0.92,0.1]],"doors":[[292,-49.57,1.571,1.8,"open"],[308,-49.57,-1.571,1.8,"open"],[271.25,-31,3.142,1.8,"open"],[271.26,-6,0,1.8,"open"],[328.74,-6,0,1.8,"open"],[328.75,-31,3.142,1.8,"open"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"],[267.2,-48.47,-1.571,1.8,"card"],[267.41,-50.215,1.571,0.95,"card"],[268.475,-51.98,0,0.95,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"],[332.8,-48.47,1.571,1.8,"card"],[332.59,-50.215,-1.571,0.95,"card"],[331.525,-51.98,0,0.95,"card"],[296,-58.12,0.042,1.8,"card"],[271.005,12.062,2.12,1.8,"card"],[296.3,27.97,3.038,1.8,"card"],[321.1,20.86,-2.473,1.8,"card"],[333.56,0.4,-1.753,1.8,"card"],[273.5,-47,3.142,1.4,"wc"],[270.4,-47.6,3.142,1.4,"wc"],[274.5,-45.8,-1.571,1.8,"open"],[279.2,-49.6,1.571,1.8,"fire"],[277.2,-47.6,3.142,1.8,"fire"],[277.2,-51.6,0,1.8,"ev"],[287.6,-47.6,0,3,"open"],[286.29,-53.325,-1.571,1.1,"ev"],[286.29,-56.875,-1.571,1.1,"ev"],[326.5,-47,3.142,1.4,"wc"],[329.6,-47.6,3.142,1.4,"wc"],[325.5,-45.8,1.571,1.8,"open"],[320.8,-49.6,-1.571,1.8,"fire"],[322.8,-47.6,3.142,1.8,"fire"],[322.8,-51.6,0,1.8,"ev"],[312.4,-47.6,0,3,"open"],[313.71,-53.325,1.571,1.1,"ev"],[313.71,-56.875,1.571,1.1,"ev"],[292.7,22.6,0,1.8,"fire"],[292.7,19.4,0,1.8,"fire"],[289.15,18.25,0,1.1,"ev"],[285.85,18.25,0,1.1,"ev"],[290.54,17.67,1.571,2.72,"open"],[268,-7,-1.571,1.8,"fire"],[266.02,-9,0,1.8,"fire"],[272.41,-9.3,-1.571,1.1,"ev"],[270.5,-12.45,-1.571,1.1,"ev"],[274.5,-9.5,-1.571,3,"open"],[332,-7,1.571,1.8,"fire"],[333.98,-9,0,1.8,"fire"],[327.59,-9.3,1.571,1.1,"ev"],[329.5,-12.45,1.571,1.1,"ev"],[325.5,-9.5,1.571,3,"open"],[268,-29.5,-1.571,1.8,"fire"],[266.02,-31,0,1.8,"fire"],[269.25,-28,0,1.1,"ev"],[266.025,-41.6,3.142,1.8,"ev"],[274.5,-29.5,1.571,3,"open"],[332,-29.5,1.571,1.8,"fire"],[333.98,-31,0,1.8,"fire"],[330.75,-28,0,1.1,"ev"],[333.975,-41.6,3.142,1.8,"ev"],[325.5,-29.5,1.571,3,"open"],[265.825,-44.6,0,1.1,"ev"],[334.175,-44.6,0,1.1,"ev"],[266,-28,0,1.8,"open"],[334,-28,0,1.8,"open"],[271.79,-45.625,1.570796,0.9,"slide","wc197"],[296.05,19.65,3.141592653589793,1.04,"slide","wc197"]],"access18":[[8,[274.76,-42.5,1.571,1.8,"card"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"]],[12,[325.24,-42.5,3.142,1.8,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"]],[6,[335.95,-16.31,-1.571,1.8,"fire"],null],[3,[264.05,-16.31,1.571,1.8,"fire"],null]],"safety18":[[272.4059,-44.6,3.141593,0,91],[328.0314,-44.6,3.141593,0,109],[323.978,20.5065,3.873606,1,284],[284.545,18.2501,3.142,0,56],[294.5998,23.2226,1.571,1,61],[334.459,-47.3501,3.142,0,110],[307.9993,-52.2842,-1.571,1,24],[269.74,-7.9998,6.283593,1,220],[267.2,-46.2637,1.571,0,87],[334.8871,-0.8515,2.958,1,67],[268.0004,-34.1764,1.571,0,36],[331.9996,-34.1764,-1.571,1,82],[327.935,-10.6,3.141593,0,235],[275.2,-56.1017,-1.571,0,99],[324.8,-56.0984,1.571,0,115],[267.99924,-26.95002,-1.571,1,40],[332.00076,-26.95002,1.571,0,78],[284.345,-51.55,0.0,0,134],[283.0999,-57.4996,4.712593,1,141],[316.9001,-57.4996,1.570593,0,178]],"plan197":{"customerDoors":[["남성 캐주얼 1",266,-28,0,1.8,"open"],["아웃도어 2",334,-28,0,1.8,"open"],["HARTGROVE",300,-47.6,0,1.8,"open"],["BRISTMORE",274.5,-35.95,1.570796,1.8,"open"],["FAIRLOFT",275.03,-0.8,1.795,1.8,"open"],["GREENHALO",299.54,19.476,3.141593,1.8,"open"],["STRIDEK",313.87,15.39,-2.562,1.8,"open"],["RIDGEHORN",324.94,-0.74,-1.806,1.8,"open"],["KORVA",325.5,-35.96,-1.570796,1.8,"open"]],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[9.115,62.72,11.79,64.53],"door":[11.79,63.625,"E",0.9],"automatic":true,"wheelchair":true,"baby":true},{"name":"장애인·가족 겸용 화장실(남측)","room":[34.75,-4.25,37.35,-1.65],"door":[36.05,-1.65,"N",1.04],"automatic":true,"wheelchair":true,"baby":true}],"heads":[],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":false},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":false}],"shutters":[{"id":"ESC-W","closed":true,"line":[[10.5,46],[14.5,46],[14.5,31],[10.5,31]]},{"id":"ESC-E","closed":true,"line":[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]},{"id":"ESC-S","closed":true,"line":[[58.59,5.01],[60.47,1.47],[47.23,-5.57],[45.35,-2.04]]},{"id":"ATRIUM","closed":true,"line":[[20.0,14.0],[20.015,13.607],[20.062,13.215],[20.139,12.825],[20.246,12.436],[20.384,12.049],[20.553,11.666],[20.751,11.286],[20.979,10.91],[21.236,10.539],[21.522,10.173],[21.837,9.813],[22.18,9.46],[22.55,9.114],[22.947,8.775],[23.371,8.444],[23.82,8.122],[24.294,7.809],[24.792,7.506],[25.314,7.212],[25.858,6.929],[26.424,6.657],[27.011,6.396],[27.618,6.147],[28.244,5.91],[28.889,5.685],[29.55,5.474],[30.228,5.275],[30.92,5.09],[31.627,4.919],[32.346,4.761],[33.078,4.618],[33.82,4.489],[34.571,4.375],[35.331,4.276],[36.098,4.192],[36.871,4.123],[37.649,4.069],[38.431,4.031],[39.215,4.008],[40.0,4.0],[40.785,4.008],[41.569,4.031],[42.351,4.069],[43.129,4.123],[43.902,4.192],[44.669,4.276],[45.429,4.375],[46.18,4.489],[46.922,4.618],[47.654,4.761],[48.373,4.919],[49.08,5.09],[49.772,5.275],[50.45,5.474],[51.111,5.685],[51.756,5.91],[52.382,6.147],[52.989,6.396],[53.576,6.657],[54.142,6.929],[54.686,7.212],[55.208,7.506],[55.706,7.809],[56.18,8.122],[56.629,8.444],[57.053,8.775],[57.45,9.114],[57.82,9.46],[58.163,9.813],[58.478,10.173],[58.764,10.539],[59.021,10.91],[59.249,11.286],[59.447,11.666],[59.616,12.049],[59.754,12.436],[59.861,12.825],[59.938,13.215],[59.985,13.607],[60.0,14.0],[60,59],[58,61.5],[55,62],[25,62],[22,61.5],[20,59]]}],"frontage":[{"id":"5F-01","name":"HARTGROVE","face":[300,-47.6,0,2.75],"entry":[300,-47.6,0,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"5F-02","name":"BRISTMORE","face":[274.5,-35.95,1.570796,2.55],"entry":[274.5,-35.95,1.570796,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"5F-03","name":"HEDMERE","face":[274.5,-29.5,1.5707963267948966,1.78],"entry":[274.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[266,-28,0,1.8,"open"],"frontRoute198":[[274.5,-29.5],[268,-29.5],[266,-29.5],[266,-28]],"shared":true},{"id":"5F-04","name":"FAIRLOFT","face":[275.03,-0.8,1.795,2.46],"entry":[275.03,-0.8,1.795,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"5F-05","name":"GREENHALO","face":[299.54,19.476,3.141593,2.63],"entry":[299.54,19.476,3.141593,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"5F-06","name":"STRIDEK","face":[313.87,15.39,-2.562,2.42],"entry":[313.87,15.39,-2.562,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"5F-07","name":"RIDGEHORN","face":[324.94,-0.74,-1.806,2.46],"entry":[324.94,-0.74,-1.806,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"5F-08","name":"TREKKORN","face":[325.5,-29.5,-1.5707963267948966,1.78],"entry":[325.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[334,-28,0,1.8,"open"],"frontRoute198":[[325.5,-29.5],[332,-29.5],[334,-29.5],[334,-28]],"shared":true},{"id":"5F-09","name":"KORVA","face":[325.5,-35.96,-1.570796,2.55],"entry":[325.5,-35.96,-1.570796,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"}]}},
{"h":26,"rise":4.5,"name":"아동 · 완구 · 패밀리 라운지","zones":[["shop","완구 큰 매장(앵커)",[[[46.46,77.81],[48,77.69],[48,65.6],[32,65.6],[32,77.7],[34.62,77.86],[34.7,76.06],[37.3,76.17],[37.22,77.97],[39.99,78],[42.76,77.97]]]],["shop","아동복 1",[[[14.59,57.75],[14.5,56.08],[14.5,49],[8,49],[8,59.6],[11.71,59.6],[14.83,58.87]]]],["shop","아동복 2",[[[4,31],[4,46],[8,46],[8,41.59],[10.5,41.59],[10.5,32.3],[8,32.3],[8,35],[4.05,35],[4.05,31]]]],["service","패밀리 라운지",[[[11.84,1.58],[10.72,3.05],[9.69,4.58],[8.29,6.98],[7.86,7.79],[7.07,9.47],[6.37,11.17],[6.05,12.04],[5.48,13.8],[5.23,14.69],[4.8,16.49],[4.46,18.3],[4.21,20.14],[4.13,21.06],[4.06,21.98],[4,23.94],[10,24],[14.51,24],[14.56,22.56],[14.64,21.46],[14.79,20.25],[14.98,19.1],[15.25,17.9],[15.54,16.83],[15.92,15.66],[16.34,14.55],[16.77,13.53],[17.26,12.47],[17.84,11.39],[18.45,10.37],[19.13,9.36],[19.78,8.47],[21.09,6.92],[13.22,-0.04]]]],["service","수유실·기저귀 교환",[[[42.78,-11.89],[40.01,-11.99],[38.16,-11.95],[36.32,-11.81],[34.49,-11.57],[32.67,-11.24],[30.87,-10.82],[29.09,-10.3],[27.35,-9.7],[26.49,-9.36],[24.79,-8.62],[23.96,-8.22],[22.33,-7.36],[20.74,-6.4],[19.21,-5.38],[17.73,-4.27],[17.01,-3.69],[15.61,-2.48],[14.29,-1.19],[13.22,-0.04],[21.09,6.92],[22.31,5.65],[23.23,4.8],[23.94,4.21],[25.08,3.33],[25.98,2.72],[27.03,2.06],[26.79,2.2],[25.6,2.2],[25.6,-0.25],[24.2,-0.25],[24.2,-4],[26.8,-4],[26.8,-8.4],[34.6,-8.4],[34.6,-0.91],[34.41,-0.87],[35.54,-1.1],[36.77,-1.29],[37.92,-1.4],[39.08,-1.47],[40.25,-1.49],[41.47,-1.44],[42.57,-1.36],[43.54,-1.24],[45.01,-11.64]],[[34.75,-4.25],[37.35,-4.25],[37.35,-1.65],[34.75,-1.65]]]],["shop","키즈 체험",[[[63.71,-3.08],[63.01,-3.67],[63.27,-3.45],[62.15,-2.04],[60.11,-3.65],[61.23,-5.06],[61.56,-4.82],[60.81,-5.36],[60.05,-5.9],[58.49,-6.88],[57.69,-7.34],[55.23,-8.62],[53.53,-9.36],[51.8,-10],[50.04,-10.57],[48.25,-11.03],[46.45,-11.42],[45.01,-11.64],[43.54,-1.24],[45.23,-0.95],[46.31,-0.69],[47.49,-0.36],[48.57,0],[49.71,0.43],[50.8,0.91],[51.86,1.44],[52.81,1.97],[53.87,2.61],[54.64,3.13],[55.64,3.89],[56.46,4.55],[57.34,5.32],[58.25,6.21],[59.03,7.04],[66.8,-0.02],[66.37,-0.51],[65.06,-1.82]],[[47.23,-5.57],[60.47,1.47],[58.59,5.01],[45.35,-2.04]]]],["shop","아동 신발",[[[75.78,20.16],[75.59,18.72],[73.82,19.05],[73.35,16.5],[75.12,16.17],[75.2,16.51],[74.78,14.71],[74.25,12.94],[73.63,11.19],[72.94,9.48],[72.15,7.81],[71.72,7],[71.27,6.18],[70.32,4.6],[69.81,3.83],[68.74,2.33],[67.58,0.88],[66.8,-0.02],[59.03,7.04],[59.89,8.08],[60.71,9.13],[61.93,11.02],[62.52,12.05],[63.06,13.14],[63.44,13.99],[63.88,15.12],[64.25,16.17],[64.59,17.31],[64.87,18.44],[65.11,19.65],[65.28,20.73],[65.4,21.95],[65.49,24],[70,24],[75.99,23.87],[75.93,22]]]],["shop","아동복 4",[[[76,46],[76,31],[75.95,31],[75.95,35],[72,35],[72,32.3],[69.5,32.3],[69.5,41.59],[72,41.59],[72,46]]]],["shop","아동복 5",[[[65.5,49],[65.49,56.7],[65.43,57.54],[65.2,58.89],[68.15,59.6],[72,59.6],[72,49]]]],["staff","직원 EV 홀·뒷길(서)",[[[11.71,59.6],[4,59.6],[4,62.6],[7.2,62.6],[7.2,67.6],[7.41,67.6],[7.41,69.98],[9,69.98],[9,62.6],[14.5,62.6],[14.5,60.5],[15.4,60.5],[15.09,59.79],[14.83,58.87]]]],["store","쓰레기 잠깐(서)",[[[4.87,67.16],[5.06,67.6],[7.2,67.6],[7.2,65.35],[4.32,65.35],[4.57,66.28]]]],["store","창고(서)",[[[6.13,69.62],[6.389412,69.98],[7.41,69.98],[7.41,67.6],[5.06,67.6],[5.65,68.83]]]],["staff","짧은 휴게(서)",[[[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,73.3],[11.8,73.3],[11.8,72.6],[9,72.6],[9,69.98],[6.389412,69.98],[6.67,70.37],[7.25,71.09]],[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]]],["staff","직원 EV 홀·뒷길(동)",[[[71,69.98],[72.59,69.98],[72.59,67.6],[72.8,67.6],[72.8,62.6],[76,62.6],[76,59.6],[68.15,59.6],[65.2,58.89],[65.07,59.33],[64.6,60.5],[65.5,60.5],[65.5,62.6],[71,62.6]]]],["store","쓰레기 잠깐(동)",[[[75.42,66.3],[75.68,65.35],[72.8,65.35],[72.8,67.6],[74.93,67.6]]]],["store","창고(동)",[[[74.76,68.02],[74.93,67.6],[72.59,67.6],[72.59,69.98],[73.607576,69.98],[73.86,69.64],[74.34,68.85]]]],["staff","짧은 휴게(동)",[[[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.607576,69.98],[71,69.98],[71,72.6],[68.2,72.6],[68.2,73.3],[64.8,73.3],[64.8,75.35],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49]],[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]]],["store","매장 창고(완구 큰 매장(앵커))",[[[34.62,77.86],[37.22,77.97],[37.3,76.17],[34.7,76.06]]]],["store","매장 창고(키즈 체험)",[[[63.27,-3.45],[61.23,-5.06],[60.11,-3.65],[62.15,-2.04]]]],["store","매장 창고(아동 신발)",[[[75.59,18.72],[75.38,17.41],[75.12,16.17],[73.35,16.5],[73.82,19.05]]]]],"cores":[["wc","A","여자 화장실",[[12.4,65],[14.5,65],[14.5,65.6],[15.2,65.6],[15.2,73.3],[12.4,73.3]]],["wc","A","남자 화장실",[[9,65.6],[12.4,65.6],[12.4,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]],["stair","A","계단",[[23.2,65.6],[19.2,65.6],[19.2,73.6],[23.2,73.6]]],["vest","A","부속실",[[15.2,65.6],[15.2,69.6],[19.2,69.6],[19.2,65.6]]],["ev","A","비상용 EV",[[15.2,72.2],[19.2,72.2],[19.2,69.6],[15.2,69.6]]],["ev","A","고객 EV 1",[[26.29,69.55],[23.2,69.55],[23.2,73.1],[26.29,73.1]]],["ev","A","고객 EV 2",[[26.29,73.1],[23.2,73.1],[23.2,76.65],[26.29,76.65]]],["ev","A","고객 EV 3",[[28.91,73.1],[32,73.1],[32,69.55],[28.91,69.55]]],["ev","A","고객 EV 4",[[32,76.65],[32,73.1],[28.91,73.1],[28.91,76.65]]],["wc","B","여자 화장실",[[67.6,65],[65.5,65],[65.5,65.6],[64.8,65.6],[64.8,73.3],[67.6,73.3]]],["wc","B","남자 화장실",[[71,65.6],[67.6,65.6],[67.6,73.3],[68.2,73.3],[68.2,72.6],[71,72.6]]],["stair","B","계단",[[56.8,65.6],[56.8,73.6],[60.8,73.6],[60.8,65.6]]],["vest","B","부속실",[[60.8,69.6],[64.8,69.6],[64.8,65.6],[60.8,65.6]]],["ev","B","비상용 EV",[[64.8,72.2],[64.8,69.6],[60.8,69.6],[60.8,72.2]]],["ev","B","고객 EV 1",[[53.71,69.55],[53.71,73.1],[56.8,73.1],[56.8,69.55]]],["ev","B","고객 EV 2",[[53.71,73.1],[53.71,76.65],[56.8,76.65],[56.8,73.1]]],["ev","B","고객 EV 3",[[51.09,73.1],[51.09,69.55],[48,69.55],[48,73.1]]],["ev","B","고객 EV 4",[[51.09,73.1],[48,73.1],[48,76.65],[51.09,76.65]]],["stair","S","계단",[[26.8,-8.4],[26.8,-4.6],[34.6,-4.6],[34.6,-8.4]]],["vest","S","부속실",[[30.8,-1.4],[34.6,-1.4],[34.6,-4.6],[30.8,-4.6]]],["ev","S","고객 EV 1",[[30.8,-0.25],[30.8,-4],[27.5,-4],[27.5,-0.25]]],["ev","S","고객 EV 2",[[27.5,-4],[24.2,-4],[24.2,-0.25],[27.5,-0.25]]],["vest","W1","부속실",[[8,27],[8,24],[4.05,24],[4.05,27]]],["stair","W1","계단",[[8,27],[4.05,27],[4.05,35],[8,35]]],["ev","W1","고객 EV 1",[[8,26],[8,28.6],[12.41,28.6],[12.41,26]]],["ev","W1","고객 EV 2",[[8,32.3],[10.5,32.3],[10.5,28.6],[8,28.6]]],["vest","E1","부속실",[[72,24],[72,27],[75.95,27],[75.95,24]]],["stair","E1","계단",[[72,35],[75.95,35],[75.95,27],[72,27]]],["ev","E1","고객 EV 1",[[72,28.6],[72,26],[67.59,26],[67.59,28.6]]],["ev","E1","고객 EV 2",[[72,28.6],[69.5,28.6],[69.5,32.3],[72,32.3]]],["vest","W2","부속실",[[4.05,46],[4.05,49],[8,49],[8,46]]],["stair","W2","계단",[[4.05,57],[8,57],[8,49],[4.05,49]]],["ev","W2","고객 EV",[[10.5,46],[10.5,41.59],[8,41.59],[8,46]]],["ev","W2","화물 EV",[[8,57],[4.05,57],[4.05,59.6],[8,59.6]]],["vest","E2","부속실",[[75.95,49],[75.95,46],[72,46],[72,49]]],["stair","E2","계단",[[75.95,49],[72,49],[72,57],[75.95,57]]],["ev","E2","고객 EV",[[69.5,41.59],[69.5,46],[72,46],[72,41.59]]],["ev","E2","화물 EV",[[72,59.6],[75.95,59.6],[75.95,57],[72,57]]],["esc","ESC-W","에스컬레이터",[[10.5,46],[14.5,46],[14.5,31],[10.5,31]]],["esc","ESC-E","에스컬레이터",[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]],["esc","ESC-S","에스컬레이터",[[58.59,5.01],[60.47,1.47],[47.23,-5.57],[45.35,-2.04]]],["ev","W3","직원 EV",[[4.45,65.35],[7.2,65.35],[7.2,62.6],[4.45,62.6]]],["ev","E3","직원 EV",[[75.55,62.6],[72.8,62.6],[72.8,65.35],[75.55,65.35]]],["hall","A","고객 승강기 홀",[[26.29,76.65],[28.91,76.65],[28.91,69.55],[32.0,69.55],[32.0,65.6],[23.2,65.6],[23.2,69.55],[26.29,69.55]]],["hall","B","고객 승강기 홀",[[51.09,76.65],[53.71,76.65],[53.71,69.55],[56.8,69.55],[56.8,65.6],[48.0,65.6],[48.0,69.55],[51.09,69.55]]],["wc","W","장애인·가족 겸용 화장실",[[9.115,62.72],[11.79,62.72],[11.79,64.53],[9.115,64.53]]],["wc","SW","장애인·가족 겸용 화장실(남측)",[[34.75,-4.25],[37.35,-4.25],[37.35,-1.65],[34.75,-1.65]]],["shaft","PS-W","배관 샤프트",[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]],["shaft","DS-W","설비 샤프트",[[15.6,72.36],[16.46,72.36],[16.46,73.26],[15.6,73.26]]],["shaft","PS-E","배관 샤프트",[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]],["shaft","DS-E","설비 샤프트",[[63.54,72.36],[64.4,72.36],[64.4,73.26],[63.54,73.26]]]],"edges":[[325.5,-7.17,-1.571,1.66,-0.1],[325.495,-6.135,-1.595,0.41,-0.1],[303.103,19.303,-2.997,0.371,-0.1],[302.285,19.38,-3.064,1.274,-0.1],[301.1,19.455,-3.097,1.101,-0.1],[300.06,19.48,3.142,0.98,-0.1],[297.74247,19.38105,3.048,0.83862,-0.1],[286.155,15.39,2.581,0.413,-0.1],[285.53,14.975,2.546,1.087,-0.1],[284.58,14.285,2.485,1.262,-0.1],[283.655,13.55,2.452,1.101,-0.1],[282.77,12.775,2.395,1.253,-0.1],[281.92,11.96,2.356,1.103,-0.1],[281.25,11.257,2.3,0.84,-0.1],[274.507,-6.369,1.603,0.442,-0.1],[274.5,-7.295,1.571,1.41,-0.1],[274.5,-12.044,1.571,2.088,-0.1],[274.5,-31.041,1.571,0.082,-0.1],[274.895,-41.5,1.268,0.671,0.2],[275.153,-42.185,1.159,0.775,0.2],[274.4,-43.877,1.571,0.955,0.2],[274.5,-44.627,1.571,0.545,-0.1],[275.4,-47.6,0,1.8,-0.1],[278.55,-47.6,0,0.9,-0.1],[281,-47.7,0,4,0.2],[284.55,-47.6,0,3.1,-0.1],[290.55,-47.6,0,2.9,-0.1],[309.45,-47.6,0,2.9,-0.1],[315.2,-47.6,0,2.6,-0.1],[318.5,-47.7,0,4,0.2],[321.2,-47.6,0,1.4,-0.1],[324.6,-47.6,0,1.8,-0.1],[325.5,-44.627,-1.571,0.545,-0.1],[325.6,-43.877,-1.571,0.955,0.2],[324.928,-41.952,-1.189,1.261,0.2],[325.231,-41.138,-1.284,0.459,0.2],[308.1,-55.579,-1.571,8.221,0.2],[308,-50.969,-1.571,0.999,-0.1],[308,-48.135,-1.571,1.07,-0.1],[292,-48.135,1.571,1.07,-0.1],[292,-50.971,1.571,1.002,-0.1],[291.9,-55.586,1.571,8.228,0.2],[294.76,-58.964,-1.527,1.802,0.2],[294.896,-58.168,0.042,0.401,0.2],[297.095,-58.261,0.042,0.401,0.2],[297.16,-59.066,1.615,1.802,0.2],[273.325,-31,3.142,2.35,-0.1],[269.175,-31,3.142,2.35,-0.1],[267.9,-36.3,1.571,10.6,0.2],[269.855,-41.7,0,3.71,0.2],[273.293,-41.332,-0.23,3.204,0.2],[264.55,-28.0,0,1.1,-0.1],[268.1,-25.795,-1.571,4.41,0.2],[269.25,-23.69,0,2.5,0.2],[269.25,-14.2,3.142,2.5,0.2],[267.9,-15.65,1.571,2.7,0.2],[266.025,-16.9,3.142,3.95,0.2],[267,-5.97,0.01,6,-0.1],[270.18,-6,0,0.36,-0.1],[273.335,-6,0,2.35,-0.1],[277.155,14.56,-2.418,10.506,-0.1],[281.395,11.398,-0.805,0.881,-0.1],[285.997,15.8,3.142,0.793,-0.1],[285.6,15.875,-1.571,0.15,-0.1],[284.75,18.35,3.142,1.1,0.2],[284.3,20.125,-1.571,3.75,0.2],[285.5,21.9,0,2.6,0.2],[286.9,24.2,-1.571,4.4,0.2],[290.7,26.3,0,7.8,0.2],[294.5,24.403,1.571,3.995,0.2],[294.6,20.658,1.571,3.495,-0.1],[297.728,19.382,-0.095,0.385,-0.1],[298.046,19.408,-0.06,0.252,-0.1],[301.267,19.448,0.041,0.407,-0.1],[301.653,19.427,0.073,0.368,-0.1],[303.298,19.27,0.123,0.489,-0.1],[304.275,24.44,-1.43,10.503,-0.1],[322.632,20.807,2.242,1.801,0.2],[322.042,20.252,-2.473,0.432,0.2],[320.316,21.615,-2.473,0.367,0.2],[320.748,22.293,-0.899,1.801,0.2],[334.687,-0.787,2.958,1.8,0.2],[333.866,-0.75,-1.753,0.573,0.2],[333.468,1.41,-1.753,0.22,0.2],[334.253,1.567,-0.184,1.8,0.2],[326.665,-6,0,2.35,-0.1],[329.82,-6,0,0.36,-0.1],[332.995,-5.935,-0.022,5.991,-0.1],[333.975,-16.9,3.142,3.95,0.2],[332.1,-15.65,-1.571,2.7,0.2],[330.75,-14.2,3.142,2.5,0.2],[330.75,-23.69,0,2.5,0.2],[331.9,-25.795,1.571,4.41,0.2],[332.55,-28.0,0,1.1,-0.1],[326.652,-41.342,0.236,3.034,0.2],[330.075,-41.7,0,3.85,0.2],[332.1,-36.3,-1.571,10.6,0.2],[330.825,-31,3.142,2.35,-0.1],[326.675,-31,3.142,2.35,-0.1],[267.39,-41.5,3.142,0.93,0.2],[264.563,-41.5,3.142,1.125,0.2],[267.1,-46.044,1.571,2.887,0.2],[267.2,-47.529,1.571,0.082,0.2],[267.41,-49.67,1.571,0.14,0.082],[267.41,-51.335,1.571,1.29,0.082],[271.75,-44.5,0,5.5,0.2],[274.4,-44.39,-1.571,0.42,0.2],[274.799,-41.127,-1.846,0.478,0.2],[266.235,-49.6,0,2.35,0.2],[267.2,-49.485,-1.571,0.23,0.2],[265.76,-47.25,3.142,2.88,0.2],[267.27,-51.98,0,1.46,0.082],[268.975,-51.98,0,0.05,0.082],[275.3,-56.33,-1.571,2.06,0.2],[332.59,-51.335,-1.571,1.29,0.082],[332.59,-49.67,-1.571,0.14,0.082],[332.8,-47.529,-1.571,0.082,0.2],[332.9,-46.044,-1.571,2.887,0.2],[333.213,-44.7,0,0.825,0.2],[335.363,-44.7,0,1.275,0.2],[335.438,-41.5,3.142,1.125,0.2],[332.575,-41.5,3.142,1,0.2],[325.6,-44.39,1.571,0.42,0.2],[328.25,-44.5,0,5.5,0.2],[334.24,-47.25,3.142,2.88,0.2],[332.8,-49.485,1.571,0.23,0.2],[333.76,-49.6,0,2.34,0.2],[331.025,-51.98,0,0.05,0.082],[332.73,-51.98,0,1.46,0.082],[324.7,-56.325,1.571,2.05,0.2],[274.5,-44.75,-1.571,0.3,-0.1],[281.2,-47.7,3.142,4,0.2],[279.3,-48.15,1.571,1.1,0.2],[279.3,-51.05,1.571,1.1,0.2],[279.2,-53.6,1.571,4,0.2],[281.2,-55.6,0,4,0.2],[283.2,-53.6,-1.571,4,0.2],[283.1,-49.6,-1.571,4,0.2],[275.75,-51.7,0,1.1,0.2],[278.65,-51.7,0,1.1,0.2],[278.65,-47.6,3.142,1.1,-0.1],[275.75,-47.6,3.142,1.1,-0.1],[277.2,-54.2,0,4,0.2],[279.2,-53.117,-1.571,1.3,0.2],[287.6,-58.75,0,2.62,0.2],[289.01,-55.1,-1.571,7.1,0.2],[290.455,-51.65,0,3.09,0.2],[284.178,-47.6,3.142,1.956,-0.1],[284.745,-51.65,0,3.09,0.2],[286.19,-52.163,1.571,1.225,0.2],[286.19,-55.1,1.571,2.45,0.2],[286.19,-58.038,1.571,1.225,0.2],[283.2,-53.103,1.571,1.331,0.2],[284.745,-55.1,0,3.09,0.2],[286.19,-54.488,-1.571,1.225,0.2],[283.2,-57.097,1.571,3.106,0.2],[286.19,-55.712,-1.571,1.225,0.2],[290.455,-55.1,0,3.09,0.2],[291.9,-54.656,-1.571,0.888,0.2],[289.01,-54.434,1.571,1.331,0.2],[291.9,-55.544,-1.571,0.887,0.2],[289.01,-55.766,1.571,1.331,0.2],[290.455,-58.65,0,3.09,0.2],[289.8,-58.65,3.142,1.467,0.2],[285.47825,-58.65003,3.142,1.6235,0.2],[325.5,-44.75,1.571,0.3,-0.1],[316.9,-49.6,1.571,4,0.2],[316.8,-53.6,1.571,4,0.2],[318.8,-55.6,0,4,0.2],[320.8,-53.6,-1.571,4,0.2],[320.7,-51.05,-1.571,1.1,0.2],[320.7,-48.15,-1.571,1.1,0.2],[318.8,-47.7,3.142,4,0.2],[321.35,-51.7,0,1.1,0.2],[324.25,-51.7,0,1.1,0.2],[324.25,-47.6,3.142,1.1,-0.1],[321.35,-47.6,3.142,1.1,-0.1],[320.8,-53.117,1.571,1.3,0.2],[322.8,-54.2,0,4,0.2],[309.545,-51.65,0,3.09,0.2],[310.99,-55.1,1.571,7.1,0.2],[312.4,-58.75,0,2.62,0.2],[313.81,-58.038,-1.571,1.225,0.2],[313.81,-55.1,-1.571,2.45,0.2],[313.81,-52.163,-1.571,1.225,0.2],[315.255,-51.65,0,3.09,0.2],[315.822,-47.6,3.142,1.956,-0.1],[313.81,-54.488,1.571,1.225,0.2],[315.255,-55.1,0,3.09,0.2],[316.8,-53.103,-1.571,1.331,0.2],[313.81,-55.712,1.571,1.225,0.2],[314.593,-58.65,0,1.766,0.2],[316.8,-57.097,-1.571,3.106,0.2],[310.99,-54.434,-1.571,1.331,0.2],[308.1,-54.656,1.571,0.888,0.2],[309.545,-55.1,0,3.09,0.2],[308.1,-55.544,1.571,0.887,0.2],[309.545,-58.65,0,3.09,0.2],[310.99,-55.766,-1.571,1.331,0.2],[314.6,-58.65,3.142,1.467,0.2],[310.2,-58.65,3.142,1.467,0.2],[288.75,22.6,0,3.9,0.2],[291.25,22.7,0,1.1,0.2],[294.1,22.7,0,1,0.2],[294.5,22.838,-1.571,0.475,0.2],[291.3,19.4,0,1,-0.1],[294.1,19.4,0,1,-0.1],[294.6,21.914,-1.571,1.371,-0.1],[290.7,21,1.571,3.2,0.2],[290.7,20.281,-1.571,2.501,0.2],[289.15,22,3.142,3.3,0.2],[287.5,20.125,1.571,3.75,0.2],[288.05,18.35,0,1.1,0.2],[290.25,18.35,0,1.1,0.2],[287.029,22,3.142,0.943,0.2],[286.321,21.9,3.142,0.471,0.2],[286.95,18.35,0,1.1,0.2],[286.9,22.45,1.571,0.3,0.2],[287.3,22,0,1,0.2],[290.7,22.15,-1.571,0.3,0.2],[290.7,19.215,1.571,0.37,0.2],[268.1,-8.5,-1.571,1,0.2],[268,-7.95,-1.571,0.1,-0.1],[268,-6.05,-1.571,0.1,-0.1],[266.766,-6,3.142,2.469,-0.1],[264.585,-9.1,0,1.07,0.2],[267.46,-9.1,0,1.08,0.2],[267.9,-15,-1.571,1,0.2],[268,-11.75,-1.571,5.5,0.2],[268,-9.517,1.571,1.3,0.2],[269.225,-10.6,0,2.45,0.2],[271.43,-10.5,0,1.96,0.2],[272.31,-10.225,-1.571,0.75,0.2],[272.31,-8.375,-1.571,0.75,0.2],[270.205,-8.1,3.142,4.41,0.2],[270.4,-11.25,-1.571,1.3,0.2],[268,-14.069,1.571,0.463,0.2],[274.508,-7.467,-1.57,1.067,-0.1],[332,-6.05,1.571,0.1,-0.1],[332,-7.95,1.571,0.1,-0.1],[331.9,-8.5,1.571,1,0.2],[332.54,-9.1,0,1.08,0.2],[335.415,-9.1,0,1.07,0.2],[332,-11.75,1.571,5.5,0.2],[332.1,-15,1.571,1,0.2],[332,-9.517,-1.571,1.3,0.2],[329.795,-8.1,3.142,4.41,0.2],[327.69,-8.375,1.571,0.75,0.2],[327.69,-10.225,1.571,0.75,0.2],[328.57,-10.5,0,1.96,0.2],[330.775,-10.6,0,2.45,0.2],[329.6,-11.25,1.571,1.3,0.2],[332,-14.069,-1.571,0.463,0.2],[325.499,-12,1.57,2,-0.1],[264.585,-31.1,0,1.07,0.2],[267.46,-31.1,0,1.08,0.2],[268,-30.7,-1.571,0.6,-0.1],[268,-28.3,-1.571,0.6,-0.1],[266.025,-39,0,3.95,0.2],[267.9,-37.25,-1.571,3.5,0.2],[268.35,-27.9,0,0.7,0.2],[270.15,-27.9,0,0.7,0.2],[267.9,-39.65,-1.571,1.3,0.2],[332,-28.3,1.571,0.6,-0.1],[332,-30.7,1.571,0.6,-0.1],[332.54,-31.1,0,1.08,0.2],[335.415,-31.1,0,1.07,0.2],[332.1,-37.25,1.571,3.5,0.2],[333.975,-39,0,3.95,0.2],[329.85,-27.9,0,0.7,0.2],[331.65,-27.9,0,0.7,0.2],[332.1,-39.65,1.571,1.3,0.2],[269.35,-47.6,0.0,0.7,0.082,"wc"],[271.75,-47.6,0.0,1.3,0.082,"wc"],[272.6,-47.0,0.0,0.4,0.082,"wc"],[274.35,-47.0,0.0,0.3,0.082,"wc"],[273.5,-55.3,0.0,3.4,0.082,"wc"],[272.4,-47.3,1.5708,0.6,0.082,"wc"],[274.5,-47.15,1.5708,0.9,0.082,"wc"],[275.2,-51.45,1.5708,7.7,0.082,"wc"],[271.8,-54.95,1.5708,0.7,0.082,"wc"],[269.0,-49.6,1.5708,10.0,0.082,"wc"],[270.4,-54.6,0.0,2.8,0.082,"wc"],[330.65,-47.6,3.14159,0.7,0.082,"wc"],[328.25,-47.6,3.14159,1.3,0.082,"wc"],[327.4,-47.0,3.14159,0.4,0.082,"wc"],[325.65,-47.0,3.14159,0.3,0.082,"wc"],[326.5,-55.3,3.14159,3.4,0.082,"wc"],[327.6,-47.3,1.5708,0.6,0.082,"wc"],[325.5,-47.15,1.5708,0.9,0.082,"wc"],[324.8,-51.45,1.5708,7.7,0.082,"wc"],[328.2,-54.95,1.5708,0.7,0.082,"wc"],[331.0,-49.6,1.5708,10.0,0.082,"wc"],[329.6,-54.6,3.14159,2.8,0.082,"wc"],[267.45,-28.0,0,1.1,-0.1],[335.45,-28.0,0,1.1,-0.1],[297.35,19.526,1.570796,0.248,-0.1],[270.48,-18.945,1.570796,9.49,-0.1,"display197"],[329.52,-18.945,1.570796,9.49,-0.1,"display197"],[324.012087,20.544435,3.873606,0.92,0.1]],"doors":[[292,-49.57,1.571,1.8,"open"],[308,-49.57,-1.571,1.8,"open"],[271.25,-31,3.142,1.8,"open"],[271.26,-6,0,1.8,"open"],[298.87,19.46,-0.06,1.4,"open"],[285.6,16.65,-1.571,1.4,"open"],[328.74,-6,0,1.8,"open"],[328.75,-31,3.142,1.8,"open"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"],[267.2,-48.47,-1.571,1.8,"card"],[267.41,-50.215,1.571,0.95,"card"],[268.475,-51.98,0,0.95,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"],[332.8,-48.47,1.571,1.8,"card"],[332.59,-50.215,-1.571,0.95,"card"],[331.525,-51.98,0,0.95,"card"],[296,-58.12,0.042,1.8,"card"],[321.1,20.86,-2.473,1.8,"card"],[333.56,0.4,-1.753,1.8,"card"],[273.5,-47,3.142,1.4,"wc"],[270.4,-47.6,3.142,1.4,"wc"],[274.5,-45.8,-1.571,1.8,"open"],[279.2,-49.6,1.571,1.8,"fire"],[277.2,-47.6,3.142,1.8,"fire"],[277.2,-51.6,0,1.8,"ev"],[287.6,-47.6,0,3,"open"],[286.29,-53.325,-1.571,1.1,"ev"],[286.29,-56.875,-1.571,1.1,"ev"],[326.5,-47,3.142,1.4,"wc"],[329.6,-47.6,3.142,1.4,"wc"],[325.5,-45.8,1.571,1.8,"open"],[320.8,-49.6,-1.571,1.8,"fire"],[322.8,-47.6,3.142,1.8,"fire"],[322.8,-51.6,0,1.8,"ev"],[312.4,-47.6,0,3,"open"],[313.71,-53.325,1.571,1.1,"ev"],[313.71,-56.875,1.571,1.1,"ev"],[292.7,22.6,0,1.8,"fire"],[292.7,19.4,0,1.8,"fire"],[289.15,18.25,0,1.1,"ev"],[285.85,18.25,0,1.1,"ev"],[290.54,17.67,1.571,2.72,"open"],[292.7,18.59,3.141593,1.8,"open"],[268,-7,-1.571,1.8,"fire"],[266.02,-9,0,1.8,"fire"],[272.41,-9.3,-1.571,1.1,"ev"],[270.5,-12.45,-1.571,1.1,"ev"],[274.5,-9.5,-1.571,3,"open"],[332,-7,1.571,1.8,"fire"],[333.98,-9,0,1.8,"fire"],[327.59,-9.3,1.571,1.1,"ev"],[329.5,-12.45,1.571,1.1,"ev"],[325.5,-9.5,1.571,3,"open"],[268,-29.5,-1.571,1.8,"fire"],[266.02,-31,0,1.8,"fire"],[269.25,-28,0,1.1,"ev"],[266.025,-41.6,3.142,1.8,"ev"],[274.5,-29.5,1.571,3,"open"],[332,-29.5,1.571,1.8,"fire"],[333.98,-31,0,1.8,"fire"],[330.75,-28,0,1.1,"ev"],[333.975,-41.6,3.142,1.8,"ev"],[325.5,-29.5,1.571,3,"open"],[265.825,-44.6,0,1.1,"ev"],[334.175,-44.6,0,1.1,"ev"],[266,-28,0,1.8,"open"],[334,-28,0,1.8,"open"],[271.79,-45.625,1.570796,0.9,"slide","wc197"],[296.05,19.65,3.141592653589793,1.04,"slide","wc197"]],"access18":[[10,[274.76,-42.5,1.571,1.8,"card"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"]],[14,[325.24,-42.5,3.142,1.8,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"]],[8,[335.95,-16.31,-1.571,1.8,"fire"],null],[3,[264.05,-16.31,1.571,1.8,"fire"],null]],"safety18":[[272.4059,-44.6,3.141593,0,105],[328.0314,-44.6,3.141593,1,123],[294.5998,23.2226,1.571,1,69],[323.978,20.5065,3.873606,0,299],[287.155,18.25,3.141593,0,216],[334.459,-47.3501,3.142,0,124],[292.0007,-52.2881,1.571,1,41],[270.205,-8.0,6.283593,1,234],[267.2,-46.2637,1.571,0,101],[334.8871,-0.8515,2.958,0,81],[268.0004,-34.1764,1.571,0,48],[331.9996,-34.1764,-1.571,0,96],[327.935,-10.6,3.141593,1,249],[275.2,-56.1017,-1.571,1,113],[324.8,-56.0984,1.571,0,129],[267.99924,-26.95002,-1.571,1,52],[332.00076,-26.95002,1.571,0,92],[311.0899,-55.4455,1.570593,0,198],[266.4014,6.1984,1.923254,0,-3],[315.4297,26.2453,3.600409,1,-3],[283.0999,-57.4996,4.712593,0,155],[316.9001,-57.4996,1.570593,0,192]],"plan197":{"customerDoors":[["아동복 2",266,-28,0,1.8,"open"],["아동복 4",334,-28,0,1.8,"open"],["뭉게토이",300,-47.6,0,1.8,"open"],["도토리옷장",274.5,-35.95,1.570796,1.8,"open"],["다온뜰 패밀리 라운지",275.03,-0.8,1.795,1.8,"open"],["말랑 플레이랩",313.87,15.39,-2.562,1.8,"open"],["깡총발",324.94,-0.74,-1.806,1.8,"open"],["Puffin & Pip",325.5,-35.96,-1.570796,1.8,"open"]],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[9.115,62.72,11.79,64.53],"door":[11.79,63.625,"E",0.9],"automatic":true,"wheelchair":true,"baby":true},{"name":"장애인·가족 겸용 화장실(남측)","room":[34.75,-4.25,37.35,-1.65],"door":[36.05,-1.65,"N",1.04],"automatic":true,"wheelchair":true,"baby":true}],"heads":[],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":false},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":false}],"shutters":[{"id":"ESC-W","closed":true,"line":[[10.5,46],[14.5,46],[14.5,31],[10.5,31]]},{"id":"ESC-E","closed":true,"line":[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]},{"id":"ESC-S","closed":true,"line":[[58.59,5.01],[60.47,1.47],[47.23,-5.57],[45.35,-2.04]]},{"id":"ATRIUM","closed":true,"line":[[20.0,14.0],[20.015,13.607],[20.062,13.215],[20.139,12.825],[20.246,12.436],[20.384,12.049],[20.553,11.666],[20.751,11.286],[20.979,10.91],[21.236,10.539],[21.522,10.173],[21.837,9.813],[22.18,9.46],[22.55,9.114],[22.947,8.775],[23.371,8.444],[23.82,8.122],[24.294,7.809],[24.792,7.506],[25.314,7.212],[25.858,6.929],[26.424,6.657],[27.011,6.396],[27.618,6.147],[28.244,5.91],[28.889,5.685],[29.55,5.474],[30.228,5.275],[30.92,5.09],[31.627,4.919],[32.346,4.761],[33.078,4.618],[33.82,4.489],[34.571,4.375],[35.331,4.276],[36.098,4.192],[36.871,4.123],[37.649,4.069],[38.431,4.031],[39.215,4.008],[40.0,4.0],[40.785,4.008],[41.569,4.031],[42.351,4.069],[43.129,4.123],[43.902,4.192],[44.669,4.276],[45.429,4.375],[46.18,4.489],[46.922,4.618],[47.654,4.761],[48.373,4.919],[49.08,5.09],[49.772,5.275],[50.45,5.474],[51.111,5.685],[51.756,5.91],[52.382,6.147],[52.989,6.396],[53.576,6.657],[54.142,6.929],[54.686,7.212],[55.208,7.506],[55.706,7.809],[56.18,8.122],[56.629,8.444],[57.053,8.775],[57.45,9.114],[57.82,9.46],[58.163,9.813],[58.478,10.173],[58.764,10.539],[59.021,10.91],[59.249,11.286],[59.447,11.666],[59.616,12.049],[59.754,12.436],[59.861,12.825],[59.938,13.215],[59.985,13.607],[60.0,14.0],[60,59],[58,61.5],[55,62],[25,62],[22,61.5],[20,59]]}],"frontage":[{"id":"6F-01","name":"뭉게토이","face":[300,-47.6,0,2.75],"entry":[300,-47.6,0,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"6F-02","name":"도토리옷장","face":[274.5,-35.95,1.570796,2.55],"entry":[274.5,-35.95,1.570796,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"6F-03","name":"솜비숲","face":[274.5,-29.5,1.5707963267948966,1.78],"entry":[274.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[266,-28,0,1.8,"open"],"frontRoute198":[[274.5,-29.5],[268,-29.5],[266,-29.5],[266,-28]],"shared":true},{"id":"6F-04","name":"다온뜰 패밀리 라운지","face":[275.03,-0.8,1.795,2.46],"entry":[275.03,-0.8,1.795,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"6F-06","name":"말랑 플레이랩","face":[313.87,15.39,-2.562,2.42],"entry":[313.87,15.39,-2.562,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"6F-07","name":"깡총발","face":[324.94,-0.74,-1.806,2.46],"entry":[324.94,-0.74,-1.806,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"6F-08","name":"몽글자두","face":[325.5,-29.5,-1.5707963267948966,1.78],"entry":[325.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[334,-28,0,1.8,"open"],"frontRoute198":[[325.5,-29.5],[332,-29.5],[334,-29.5],[334,-28]],"shared":true},{"id":"6F-09","name":"Puffin & Pip","face":[325.5,-35.96,-1.570796,2.55],"entry":[325.5,-35.96,-1.570796,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"}]}},
{"h":30.5,"rise":4.2,"name":"식당가 \"하늘 정원\" · 아치 데크","zones":[["fnb","식당 3",[[[14.59,57.75],[14.5,56.08],[14.5,49],[8,49],[8,59.6],[11.71,59.6],[14.83,58.87]]]],["fnb","식당 4",[[[4,31],[4,46],[8,46],[8,41.59],[10.5,41.59],[10.5,32.3],[8,32.3],[8,35],[4.05,35],[4.05,31]]]],["fnb","식당 6",[[[5.48,13.8],[5.23,14.69],[4.8,16.49],[4.46,18.3],[4.21,20.14],[4.13,21.06],[4.06,21.98],[4,23.94],[10,24],[14.51,24],[14.56,22.56],[14.64,21.46],[14.79,20.25],[14.98,19.1],[15.25,17.9],[15.54,16.83],[15.92,15.66],[16.21,14.87],[6.39,11.11],[6.05,12.04]]]],["fnb","식당 7",[[[11.84,1.58],[10.72,3.05],[9.69,4.58],[8.29,6.98],[7.86,7.79],[7.07,9.47],[6.39,11.11],[16.21,14.87],[16.77,13.53],[17.26,12.47],[17.84,11.39],[18.45,10.37],[19.13,9.36],[19.78,8.47],[21.09,6.92],[13.22,-0.04]]]],["fnb","카페(공원 전망)",[[[40.93,-11.98],[38.16,-11.95],[36.32,-11.81],[34.49,-11.57],[32.67,-11.24],[30.87,-10.82],[29.09,-10.3],[27.35,-9.7],[25.64,-9],[23.96,-8.22],[22.33,-7.36],[20.74,-6.4],[19.21,-5.38],[17.73,-4.27],[16.31,-3.09],[15.17,-2.05],[23.08,4.94],[24.08,4.1],[25.08,3.33],[25.98,2.72],[27.03,2.06],[26.79,2.2],[25.6,2.2],[25.6,-0.25],[24.2,-0.25],[24.2,-4],[26.8,-4],[26.8,-8.4],[34.6,-8.4],[34.6,-0.91],[34.41,-0.87],[35.54,-1.1],[36.77,-1.29],[37.92,-1.4],[39.08,-1.47],[40.25,-1.49],[41.47,-1.44],[42.57,-1.36],[43.54,-1.24],[45.01,-11.64],[42.78,-11.89]],[[34.75,-4.25],[37.35,-4.25],[37.35,-1.65],[34.75,-1.65]]]],["fnb","디저트 카페",[[[64.4,-2.46],[63.01,-3.67],[61.56,-4.82],[60.05,-5.9],[58.49,-6.88],[57.69,-7.34],[55.23,-8.62],[53.53,-9.36],[52.67,-9.69],[50.04,-10.57],[49.15,-10.81],[47.35,-11.23],[46.45,-11.42],[45.01,-11.64],[43.54,-1.24],[45.23,-0.95],[46.31,-0.69],[47.49,-0.36],[48.57,0],[49.71,0.43],[50.8,0.91],[51.86,1.44],[52.81,1.97],[53.87,2.61],[54.64,3.13],[55.64,3.89],[56.46,4.55],[57.34,5.32],[58.25,6.21],[59.03,7.04],[66.8,-0.02],[66.37,-0.51]],[[45.35,-2.04],[47.23,-5.57],[60.47,1.47],[58.59,5.01]]]],["fnb","식당 8",[[[72.94,9.48],[72.15,7.81],[71.27,6.18],[70.32,4.6],[69.81,3.83],[68.74,2.33],[67.58,0.88],[66.8,-0.02],[59.03,7.04],[60.46,8.8],[61.23,9.9],[61.82,10.83],[62.39,11.82],[62.94,12.87],[63.44,13.99],[63.84,15.01],[73.65,11.24]]]],["fnb","식당 9",[[[75.87,21.08],[75.68,19.24],[75.38,17.41],[75.2,16.51],[74.78,14.71],[74.52,13.82],[74.25,12.94],[73.65,11.24],[63.84,15.01],[64.25,16.17],[64.59,17.31],[64.87,18.44],[65.11,19.65],[65.28,20.73],[65.4,21.95],[65.49,24],[70,24],[75.99,23.87],[75.93,22]]]],["fnb","식당 11",[[[76,46],[76,31],[75.95,31],[75.95,35],[72,35],[72,32.3],[69.5,32.3],[69.5,41.59],[72,41.59],[72,46]]]],["fnb","식당 12",[[[65.5,49],[65.49,56.7],[65.43,57.54],[65.2,58.89],[68.15,59.6],[72,59.6],[72,49]]]],["outdoor","아치 데크(야외, 동↔서 이음)",[[[32.5,77.74],[37.22,77.97],[39.99,78],[42.76,77.97],[46.46,77.81],[47.5,77.73],[47.5,61.69],[45.54,61.83],[43.7,61.92],[40,62],[36.61,61.93],[33.84,61.79],[32.5,61.69]]]],["staff","직원 EV 홀·뒷길(서)",[[[11.71,59.6],[4,59.6],[4,62.6],[7.2,62.6],[7.2,70.3],[9,70.3],[9,62.6],[14.5,62.6],[14.5,60.5],[15.4,60.5],[15.09,59.79],[14.83,58.87]]]],["store","음식물 냉장(잠깐)(서)",[[[4.87,67.16],[5.06,67.6],[7.2,67.6],[7.2,65.35],[4.32,65.35],[4.57,66.28]]]],["store","식자재 창고(서)",[[[6.13,69.62],[6.62,70.3],[7.2,70.3],[7.2,67.6],[5.06,67.6],[5.65,68.83]]]],["staff","주방 직원 휴게(서)",[[[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,73.3],[11.8,73.3],[11.8,72.6],[9,72.6],[9,70.3],[6.62,70.3],[6.13,69.62],[6.67,70.37],[7.25,71.09]],[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]]],["staff","직원 EV 홀·뒷길(동)",[[[71,70.3],[72.8,70.3],[72.8,62.6],[76,62.6],[76,59.6],[68.15,59.6],[65.2,58.89],[65.07,59.33],[64.6,60.5],[65.5,60.5],[65.5,62.6],[71,62.6]]]],["store","음식물 냉장(잠깐)(동)",[[[75.42,66.3],[75.68,65.35],[72.8,65.35],[72.8,67.6],[74.93,67.6]]]],["store","식자재 창고(동)",[[[74.76,68.02],[74.93,67.6],[72.8,67.6],[72.8,70.3],[73.37,70.3],[73.86,69.64],[74.34,68.85]]]],["staff","주방 직원 휴게(동)",[[[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.37,70.3],[71,70.3],[71,72.6],[68.2,72.6],[68.2,73.3],[64.8,73.3],[64.8,75.35],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49]],[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]]],["service","수유실·기저귀 교환",[[[13.65,-0.52],[13.22,-0.04],[21.09,6.92],[22.19,5.77],[23.08,4.94],[15.17,-2.05]]]]],"cores":[["wc","A","여자 화장실",[[12.4,65],[14.5,65],[14.5,65.6],[15.2,65.6],[15.2,73.3],[12.4,73.3]]],["wc","A","남자 화장실",[[9,65.6],[12.4,65.6],[12.4,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]],["stair","A","계단",[[23.2,65.6],[19.2,65.6],[19.2,73.6],[23.2,73.6]]],["vest","A","부속실",[[15.2,65.6],[15.2,69.6],[19.2,69.6],[19.2,65.6]]],["ev","A","비상용 EV",[[15.2,72.2],[19.2,72.2],[19.2,69.6],[15.2,69.6]]],["ev","A","고객 EV 1",[[26.29,69.55],[23.2,69.55],[23.2,73.1],[26.29,73.1]]],["ev","A","고객 EV 2",[[26.29,73.1],[23.2,73.1],[23.2,76.65],[26.29,76.65]]],["ev","A","고객 EV 3",[[28.91,73.1],[32,73.1],[32,69.55],[28.91,69.55]]],["ev","A","고객 EV 4",[[32,76.65],[32,73.1],[28.91,73.1],[28.91,76.65]]],["wc","B","여자 화장실",[[67.6,65],[65.5,65],[65.5,65.6],[64.8,65.6],[64.8,73.3],[67.6,73.3]]],["wc","B","남자 화장실",[[71,65.6],[67.6,65.6],[67.6,73.3],[68.2,73.3],[68.2,72.6],[71,72.6]]],["stair","B","계단",[[56.8,65.6],[56.8,73.6],[60.8,73.6],[60.8,65.6]]],["vest","B","부속실",[[60.8,69.6],[64.8,69.6],[64.8,65.6],[60.8,65.6]]],["ev","B","비상용 EV",[[64.8,72.2],[64.8,69.6],[60.8,69.6],[60.8,72.2]]],["ev","B","고객 EV 1",[[53.71,69.55],[53.71,73.1],[56.8,73.1],[56.8,69.55]]],["ev","B","고객 EV 2",[[53.71,73.1],[53.71,76.65],[56.8,76.65],[56.8,73.1]]],["ev","B","고객 EV 3",[[51.09,73.1],[51.09,69.55],[48,69.55],[48,73.1]]],["ev","B","고객 EV 4",[[51.09,73.1],[48,73.1],[48,76.65],[51.09,76.65]]],["stair","S","계단",[[26.8,-8.4],[26.8,-4.6],[34.6,-4.6],[34.6,-8.4]]],["vest","S","부속실",[[30.8,-1.4],[34.6,-1.4],[34.6,-4.6],[30.8,-4.6]]],["ev","S","고객 EV 1",[[30.8,-0.25],[30.8,-4],[27.5,-4],[27.5,-0.25]]],["ev","S","고객 EV 2",[[27.5,-4],[24.2,-4],[24.2,-0.25],[27.5,-0.25]]],["vest","W1","부속실",[[8,27],[8,24],[4.05,24],[4.05,27]]],["stair","W1","계단",[[8,27],[4.05,27],[4.05,35],[8,35]]],["ev","W1","고객 EV 1",[[8,26],[8,28.6],[12.41,28.6],[12.41,26]]],["ev","W1","고객 EV 2",[[8,32.3],[10.5,32.3],[10.5,28.6],[8,28.6]]],["vest","E1","부속실",[[72,24],[72,27],[75.95,27],[75.95,24]]],["stair","E1","계단",[[72,35],[75.95,35],[75.95,27],[72,27]]],["ev","E1","고객 EV 1",[[72,28.6],[72,26],[67.59,26],[67.59,28.6]]],["ev","E1","고객 EV 2",[[72,28.6],[69.5,28.6],[69.5,32.3],[72,32.3]]],["vest","W2","부속실",[[4.05,46],[4.05,49],[8,49],[8,46]]],["stair","W2","계단",[[4.05,57],[8,57],[8,49],[4.05,49]]],["ev","W2","고객 EV",[[10.5,46],[10.5,41.59],[8,41.59],[8,46]]],["ev","W2","화물 EV",[[8,57],[4.05,57],[4.05,59.6],[8,59.6]]],["vest","E2","부속실",[[75.95,49],[75.95,46],[72,46],[72,49]]],["stair","E2","계단",[[75.95,49],[72,49],[72,57],[75.95,57]]],["ev","E2","고객 EV",[[69.5,41.59],[69.5,46],[72,46],[72,41.59]]],["ev","E2","화물 EV",[[72,59.6],[75.95,59.6],[75.95,57],[72,57]]],["esc","ESC-W","에스컬레이터",[[10.5,46],[14.5,46],[14.5,31],[10.5,31]]],["esc","ESC-E","에스컬레이터",[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]],["esc","ESC-S","에스컬레이터",[[58.59,5.01],[60.47,1.47],[47.23,-5.57],[45.35,-2.04]]],["ev","W3","직원 EV",[[4.45,65.35],[7.2,65.35],[7.2,62.6],[4.45,62.6]]],["ev","E3","직원 EV",[[75.55,62.6],[72.8,62.6],[72.8,65.35],[75.55,65.35]]],["wc","W","장애인·가족 겸용 화장실",[[9.115,62.72],[11.79,62.72],[11.79,64.53],[9.115,64.53]]],["wc","SW","장애인·가족 겸용 화장실(남측)",[[34.75,-4.25],[37.35,-4.25],[37.35,-1.65],[34.75,-1.65]]],["shaft","PS-W","배관 샤프트",[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]],["shaft","DS-W","설비 샤프트",[[15.6,72.36],[16.46,72.36],[16.46,73.26],[15.6,73.26]]],["shaft","PS-E","배관 샤프트",[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]],["shaft","DS-E","설비 샤프트",[[63.54,72.36],[64.4,72.36],[64.4,73.26],[63.54,73.26]]]],"edges":[[292.5,-47.06,-1.571,1.041,-0.1],[292.5,-44.215,-1.571,1.05,-0.1],[307.5,-45.634,1.571,3.888,-0.1],[309.45,-47.6,0,2.9,-0.1],[315.2,-47.6,0,2.6,-0.1],[318.5,-47.7,0,4,0.2],[321.2,-47.6,0,1.4,-0.1],[324.6,-47.6,0,1.8,-0.1],[325.5,-44.627,-1.571,0.545,-0.1],[325.6,-43.877,-1.571,0.955,0.2],[324.928,-41.952,-1.189,1.261,0.2],[325.231,-41.138,-1.284,0.459,0.2],[325.315,-40.215,-1.402,1.369,-0.1],[325.46,-39.12,-1.5,0.842,-0.1],[325.49,-37.78,-1.571,1.84,-0.1],[325.492,-33.03,-1.571,4.06,-0.1],[325.5,-7.17,-1.571,1.66,-0.1],[325.49,-5.815,-1.59,1.05,-0.1],[325.45,-4.74,-1.625,1.102,-0.1],[325.365,-3.61,-1.665,1.165,-0.1],[325.26,-2.675,-1.71,0.718,-0.1],[324.881,-0.494,-1.764,0.11,-0.1],[324.73,0.125,-1.814,1.164,-0.1],[324.46,1.135,-1.855,0.927,-0.1],[324.14,2.14,-1.898,1.183,-0.1],[323.75,3.22,-1.938,1.114,-0.1],[323.305,4.3,-1.983,1.222,-0.1],[322.725,5.52,-2.041,1.48,-0.1],[322.319,6.299,-2.111,0.278,-0.1],[320.876,8.602,-2.178,1.458,-0.1],[319.85,9.96,-2.247,1.949,-0.1],[319.095,10.878,-2.312,0.429,-0.1],[282.744,12.751,2.395,0.488,-0.1],[281.11,11.1,2.3,1.261,-0.1],[280.34,10.215,2.272,1.086,-0.1],[279.61,9.29,2.211,1.272,-0.1],[278.994,8.438,2.173,0.83,-0.1],[277.609,6.181,2.072,0.869,-0.1],[277.13,5.245,2.023,1.234,-0.1],[276.635,4.155,1.969,1.161,-0.1],[276.21,3.105,1.941,1.105,-0.1],[275.82,2.025,1.895,1.192,-0.1],[275.44,0.78,1.843,1.412,-0.1],[275.185,-0.189,1.793,0.592,-0.1],[274.73,-2.71,1.7,0.928,-0.1],[274.62,-3.775,1.653,1.214,-0.1],[274.54,-5.02,1.618,1.281,-0.1],[274.51,-6.83,1.571,2.34,-0.1],[274.508,-12.071,1.571,2.142,-0.1],[274.502,-33.025,1.571,4.05,-0.1],[274.5,-37.465,1.571,1.23,-0.1],[274.525,-38.66,1.528,1.161,-0.1],[274.57,-39.495,1.493,0.512,-0.1],[274.635,-40,1.393,0.508,-0.1],[274.785,-40.7,1.342,0.924,-0.1],[274.895,-41.5,1.268,0.671,0.2],[275.153,-42.185,1.159,0.775,0.2],[274.4,-43.877,1.571,0.955,0.2],[274.5,-44.627,1.571,0.545,-0.1],[275.4,-47.6,0,1.8,-0.1],[278.55,-47.6,0,0.9,-0.1],[281,-47.7,0,4,0.2],[284.55,-47.6,0,3.1,-0.1],[290.55,-47.6,0,2.9,-0.1],[274.5,-33.497,-1.571,3.106,-0.1],[273.325,-31,3.142,2.35,-0.1],[269.175,-31,3.142,2.35,-0.1],[267.9,-36.3,1.571,10.6,0.2],[268.4225,-41.7,0,0.845,0.2],[273.293,-41.332,-0.23,3.204,0.2],[274.75,-40.497,-1.782,0.764,-0.1],[264.03,-28.0,0,0.06,-0.1],[268.1,-25.795,-1.571,4.41,0.2],[269.25,-23.69,0,2.5,0.2],[269.25,-14.2,3.142,2.5,0.2],[267.9,-15.65,1.571,2.7,0.2],[266.025,-16.9,3.142,3.95,0.2],[264.35518,-5.94355,0.01,0.71009,-0.1],[270.18,-6,0,0.36,-0.1],[273.335,-6,0,2.35,-0.1],[274.543,-5.04,-1.536,0.961,-0.1],[274.587,-4.193,-1.498,0.735,-0.1],[275.492,0.992,-1.306,0.37,-0.1],[276.137,2.933,-1.219,0.421,-0.1],[272.14221,4.6876,-2.776,8.71137,-0.1],[279.017,8.472,-0.979,0.406,-0.1],[279.347,8.937,-0.94,0.735,-0.1],[280.828,10.77,-0.869,0.812,-0.1],[277.155,14.56,-2.418,10.506,-0.1],[279.125,16.555,0.724,10.556,-0.1],[284.75,18.35,3.142,1.1,0.2],[284.3,20.125,-1.571,3.75,0.2],[285.5,21.9,0,2.6,0.2],[286.9,24.2,-1.571,4.4,0.2],[290.7,26.3,0,7.8,0.2],[294.5,24.403,1.571,3.995,0.2],[294.6,20.907,1.571,2.996,-0.1],[322.915,14.49,-0.737,10.498,-0.1],[321.102,8.283,0.96,0.448,-0.1],[321.274,8.03,1.005,0.165,-0.1],[322.848,5.305,1.088,0.395,-0.1],[327.90361,4.55156,-0.367,8.70616,-0.1],[325.219,-2.344,1.415,0.052,-0.1],[325.427,-4.565,1.527,0.41,-0.1],[326.665,-6,0,2.35,-0.1],[329.82,-6,0,0.36,-0.1],[332.0244,-5.95636,-0.022,4.04933,-0.1],[333.975,-16.9,3.142,3.95,0.2],[332.1,-15.65,-1.571,2.7,0.2],[330.75,-14.2,3.142,2.5,0.2],[330.75,-23.69,0,2.5,0.2],[331.9,-25.795,1.571,4.41,0.2],[332.14,-28.0,3.1415927,0.28,-0.1],[325.498,-32.444,1.572,2.888,-0.1],[326.652,-41.342,0.236,3.034,0.2],[329.0775,-41.7,0,1.855,0.2],[332.1,-36.3,-1.571,10.6,0.2],[330.825,-31,3.142,2.35,-0.1],[326.675,-31,3.142,2.35,-0.1],[267.39,-41.5,3.142,0.93,0.2],[264.563,-41.5,3.142,1.125,0.2],[267.1,-46.044,1.571,2.887,0.2],[267.2,-47.529,1.571,0.082,0.2],[267.2,-49.71,1.571,0.68,0.2],[267.2,-52.075,1.571,0.45,0.2],[271.75,-44.5,0,5.5,0.2],[274.4,-44.39,-1.571,0.42,0.2],[274.799,-41.127,-1.846,0.478,0.2],[266.13,-49.6,0,2.14,0.2],[267.2,-49.485,-1.571,0.23,0.2],[265.76,-47.25,3.142,2.88,0.2],[267.055,-52.3,0,0.29,0.2],[267.2,-49.825,-1.571,0.45,0.2],[275.3,-56.33,-1.571,2.06,0.2],[332.8,-52.075,-1.571,0.45,0.2],[332.8,-49.71,-1.571,0.68,0.2],[332.8,-47.529,-1.571,0.082,0.2],[332.9,-46.044,-1.571,2.887,0.2],[333.213,-44.7,0,0.825,0.2],[335.363,-44.7,0,1.275,0.2],[335.438,-41.5,3.142,1.125,0.2],[332.575,-41.5,3.142,1,0.2],[325.6,-44.39,1.571,0.42,0.2],[328.25,-44.5,0,5.5,0.2],[334.24,-47.25,3.142,2.88,0.2],[332.8,-49.485,1.571,0.23,0.2],[333.865,-49.6,0,2.13,0.2],[332.8,-49.825,1.571,0.45,0.2],[332.942,-52.3,0,0.285,0.2],[324.7,-56.325,1.571,2.05,0.2],[281.227,11.224,-0.808,0.398,-0.1],[282.824,12.821,-0.751,0.701,-0.1],[274.5,-44.75,-1.571,0.3,-0.1],[281.2,-47.7,3.142,4,0.2],[279.3,-48.15,1.571,1.1,0.2],[279.3,-51.05,1.571,1.1,0.2],[279.2,-53.6,1.571,4,0.2],[281.2,-55.6,0,4,0.2],[283.2,-53.6,-1.571,4,0.2],[283.1,-49.6,-1.571,4,0.2],[275.75,-51.7,0,1.1,0.2],[278.65,-51.7,0,1.1,0.2],[278.65,-47.6,3.142,1.1,-0.1],[275.75,-47.6,3.142,1.1,-0.1],[277.2,-54.2,0,4,0.2],[279.2,-53.117,-1.571,1.3,0.2],[287.6,-58.75,0,2.62,0.2],[289.01,-55.1,-1.571,7.1,0.2],[290.455,-51.65,0,3.09,0.2],[284.178,-47.6,3.142,1.956,-0.1],[284.745,-51.65,0,3.09,0.2],[286.19,-52.163,1.571,1.225,0.2],[286.19,-55.1,1.571,2.45,0.2],[286.19,-58.038,1.571,1.225,0.2],[283.2,-53.103,1.571,1.331,0.2],[284.745,-55.1,0,3.09,0.2],[286.19,-54.488,-1.571,1.225,0.2],[283.2,-57.097,1.571,3.106,0.2],[286.19,-55.712,-1.571,1.225,0.2],[290.455,-55.1,0,3.09,0.2],[289.01,-54.434,1.571,1.331,0.2],[289.01,-55.766,1.571,1.331,0.2],[290.455,-58.65,0,3.09,0.2],[289.8,-58.65,3.142,1.467,0.2],[285.47825,-58.65003,3.142,1.6235,0.2],[325.5,-44.75,1.571,0.3,-0.1],[316.9,-49.6,1.571,4,0.2],[316.8,-53.6,1.571,4,0.2],[318.8,-55.6,0,4,0.2],[320.8,-53.6,-1.571,4,0.2],[320.7,-51.05,-1.571,1.1,0.2],[320.7,-48.15,-1.571,1.1,0.2],[318.8,-47.7,3.142,4,0.2],[321.35,-51.7,0,1.1,0.2],[324.25,-51.7,0,1.1,0.2],[324.25,-47.6,3.142,1.1,-0.1],[321.35,-47.6,3.142,1.1,-0.1],[320.8,-53.117,1.571,1.3,0.2],[322.8,-54.2,0,4,0.2],[309.545,-51.65,0,3.09,0.2],[310.99,-55.1,1.571,7.1,0.2],[312.4,-58.75,0,2.62,0.2],[313.81,-58.038,-1.571,1.225,0.2],[313.81,-55.1,-1.571,2.45,0.2],[313.81,-52.163,-1.571,1.225,0.2],[315.255,-51.65,0,3.09,0.2],[315.822,-47.6,3.142,1.956,-0.1],[313.81,-54.488,1.571,1.225,0.2],[315.255,-55.1,0,3.09,0.2],[316.8,-53.103,-1.571,1.331,0.2],[313.81,-55.712,1.571,1.225,0.2],[314.593,-58.65,0,1.766,0.2],[316.8,-57.097,-1.571,3.106,0.2],[310.99,-54.434,-1.571,1.331,0.2],[309.545,-55.1,0,3.09,0.2],[309.545,-58.65,0,3.09,0.2],[310.99,-55.766,-1.571,1.331,0.2],[314.6,-58.65,3.142,1.467,0.2],[310.2,-58.65,3.142,1.467,0.2],[288.75,22.6,0,3.9,0.2],[291.25,22.7,0,1.1,0.2],[294.1,22.7,0,1,0.2],[294.5,22.838,-1.571,0.475,0.2],[291.3,19.4,0,1,-0.1],[294.1,19.4,0,1,-0.1],[294.6,21.914,-1.571,1.371,-0.1],[290.7,21,1.571,3.2,0.2],[290.7,20.281,-1.571,2.501,0.2],[289.15,22,3.142,3.3,0.2],[287.5,20.125,1.571,3.75,0.2],[288.05,18.35,0,1.1,0.2],[290.25,18.35,0,1.1,0.2],[287.029,22,3.142,0.943,0.2],[286.321,21.9,3.142,0.471,0.2],[286.95,18.35,0,1.1,0.2],[286.9,22.45,1.571,0.3,0.2],[287.3,22,0,1,0.2],[290.7,22.15,-1.571,0.3,0.2],[290.7,19.215,1.571,0.37,0.2],[268.1,-8.5,-1.571,1,0.2],[268,-7.95,-1.571,0.1,-0.1],[268,-6.05,-1.571,0.1,-0.1],[266.97533,-6.00009,3.142,2.05035,-0.1],[264.585,-9.1,0,1.07,0.2],[267.46,-9.1,0,1.08,0.2],[267.9,-15,-1.571,1,0.2],[268,-11.75,-1.571,5.5,0.2],[268,-9.517,1.571,1.3,0.2],[269.225,-10.6,0,2.45,0.2],[271.43,-10.5,0,1.96,0.2],[272.31,-10.225,-1.571,0.75,0.2],[272.31,-8.375,-1.571,0.75,0.2],[270.205,-8.1,3.142,4.41,0.2],[270.4,-11.25,-1.571,1.3,0.2],[268,-14.069,1.571,0.463,0.2],[274.509,-7,-1.57,2,-0.1],[332,-6.05,1.571,0.1,-0.1],[332,-7.95,1.571,0.1,-0.1],[331.9,-8.5,1.571,1,0.2],[332.54,-9.1,0,1.08,0.2],[335.415,-9.1,0,1.07,0.2],[332,-11.75,1.571,5.5,0.2],[332.1,-15,1.571,1,0.2],[332,-9.517,-1.571,1.3,0.2],[329.795,-8.1,3.142,4.41,0.2],[327.69,-8.375,1.571,0.75,0.2],[327.69,-10.225,1.571,0.75,0.2],[328.57,-10.5,0,1.96,0.2],[330.775,-10.6,0,2.45,0.2],[329.6,-11.25,1.571,1.3,0.2],[332,-14.069,-1.571,0.463,0.2],[325.499,-12,1.57,2,-0.1],[264.585,-31.1,0,1.07,0.2],[267.46,-31.1,0,1.08,0.2],[268,-30.7,-1.571,0.6,-0.1],[268,-28.3,-1.571,0.6,-0.1],[266.025,-39,0,3.95,0.2],[267.9,-37.25,-1.571,3.5,0.2],[268.35,-27.9,0,0.7,0.2],[270.15,-27.9,0,0.7,0.2],[267.9,-39.65,-1.571,1.3,0.2],[332,-28.3,1.571,0.6,-0.1],[332,-30.7,1.571,0.6,-0.1],[332.54,-31.1,0,1.08,0.2],[335.415,-31.1,0,1.07,0.2],[332.1,-37.25,1.571,3.5,0.2],[333.975,-39,0,3.95,0.2],[329.85,-27.9,0,0.7,0.2],[331.65,-27.9,0,0.7,0.2],[332.1,-39.65,1.571,1.3,0.2],[269.35,-47.6,0.0,0.7,0.082,"wc"],[271.75,-47.6,0.0,1.3,0.082,"wc"],[272.6,-47.0,0.0,0.4,0.082,"wc"],[274.35,-47.0,0.0,0.3,0.082,"wc"],[273.5,-55.3,0.0,3.4,0.082,"wc"],[272.4,-47.3,1.5708,0.6,0.082,"wc"],[274.5,-47.15,1.5708,0.9,0.082,"wc"],[275.2,-51.45,1.5708,7.7,0.082,"wc"],[271.8,-54.95,1.5708,0.7,0.082,"wc"],[269.0,-49.6,1.5708,10.0,0.082,"wc"],[270.4,-54.6,0.0,2.8,0.082,"wc"],[330.65,-47.6,3.14159,0.7,0.082,"wc"],[328.25,-47.6,3.14159,1.3,0.082,"wc"],[327.4,-47.0,3.14159,0.4,0.082,"wc"],[325.65,-47.0,3.14159,0.3,0.082,"wc"],[326.5,-55.3,3.14159,3.4,0.082,"wc"],[327.6,-47.3,1.5708,0.6,0.082,"wc"],[325.5,-47.15,1.5708,0.9,0.082,"wc"],[324.8,-51.45,1.5708,7.7,0.082,"wc"],[328.2,-54.95,1.5708,0.7,0.082,"wc"],[331.0,-49.6,1.5708,10.0,0.082,"wc"],[329.6,-54.6,3.14159,2.8,0.082,"wc"],[267.86,-28.0,0.0,0.28,-0.1],[334.46,-28.0,3.1415927,1.0,-0.1],[270.48,-18.945,1.570796,9.49,-0.1,"display197"],[329.52,-18.945,1.570796,9.49,-0.1,"display197"],[268.69,-38.78,0.0,1.38,0.084,"kit197"],[272.7225,-38.78,0.0,0.235,0.084,"kit197"],[272.84,-40.0285,1.5707963,2.497,0.084,"kit197"],[270.8525,-41.7,0,1.715,0.2],[264.394,-23.31,0.0,0.788,0.084,"kit197"],[266.216,-23.31,0.0,0.728,0.084,"kit197"],[266.58,-23.4065,1.5707963,0.193,0.084,"kit197"],[266.255,-25.77,3.1415927,0.65,0.084,"kit197"],[265.047,-27.31,1.5707963,1.32,0.084,"kit197"],[265.4885,-26.65,0.0,0.883,0.084,"kit197"],[265.93,-26.21,-1.5707963,0.88,0.084,"kit197"],[265.54,-28.0,0.0,1.0,-0.1],[266.66716,6.78346,-2.776,0.59363,-0.1],[267.97499,-5.97975,0.01,4.04991,-0.1],[267.72218,3.56912,1.7508002,5.34173,0.084,"kit197"],[266.27143,-4.40313,1.7507993,3.16462,0.084,"kit197"],[272.22045,12.68798,2.1208001,1.18501,0.084,"kit197"],[269.0657,7.54249,2.1208017,3.186218,0.084,"kit197"],[271.4709,13.84253,-2.5915883,2.484967,0.084,"kit197"],[331.31,-38.78,3.1415927,1.38,0.084,"kit197"],[327.2775,-38.78,3.1415927,0.235,0.084,"kit197"],[327.16,-40.061,1.5707963,2.562,0.084,"kit197"],[331.5775,-41.7,0,0.845,0.2],[335.606,-23.31,3.1415927,0.788,0.084,"kit197"],[333.784,-23.31,3.1415927,0.728,0.084,"kit197"],[333.42,-23.4065,1.5707963,0.193,0.084,"kit197"],[333.745,-25.77,0.0,0.65,0.084,"kit197"],[334.953,-27.31,1.5707963,1.32,0.084,"kit197"],[334.5115,-26.65,3.1415927,0.883,0.084,"kit197"],[334.07,-26.21,-1.5707963,0.88,0.084,"kit197"],[335.97,-28.0,0,0.06,-0.1],[333.37291,6.65404,-0.367,0.59284,-0.1],[335.63902,-5.87682,-0.022,0.70167,-0.1],[332.29041,3.49999,1.3907927,5.2012,0.084,"kit197"],[333.72431,-4.37983,1.3907922,3.117235,0.084,"kit197"],[327.73456,12.77799,1.0207926,1.185,0.084,"kit197"],[330.95263,7.52919,1.0207917,3.428545,0.084,"kit197"],[328.47464,13.92673,-0.5500052,2.462752,0.084,"kit197"],[270.415,-38.78,0.0,2.07,0.084,"hatch197"],[271.5525,-38.78,0.0,0.205,0.084,"kit197"],[266.58,-24.538,1.5707963,2.07,0.084,"hatch197"],[266.58,-25.6715,1.5707963,0.197,0.084,"kit197"],[267.05871,-0.07687,1.7508002,2.07,0.084,"hatch197"],[266.80896,-1.44933,1.7508002,0.72,0.084,"kit197"],[271.36977,11.3005,2.1208001,2.07,0.084,"hatch197"],[270.64062,10.11124,2.1208001,0.71999,0.084,"kit197"],[329.585,-38.78,3.1415927,2.07,0.084,"hatch197"],[328.4475,-38.78,3.1415927,0.205,0.084,"kit197"],[333.42,-24.538,1.5707963,2.07,0.084,"hatch197"],[333.42,-25.6715,1.5707963,0.197,0.084,"kit197"],[332.9413,-0.07687,1.3907927,2.07,0.084,"hatch197"],[333.19105,-1.44933,1.3907927,0.72,0.084,"kit197"],[328.58524,11.3905,1.0207926,2.07,0.084,"hatch197"],[329.31439,10.20124,1.0207926,0.71999,0.084,"kit197"]],"doors":[[274.5,-35.95,-1.57,1.8,"open"],[271.25,-31,3.142,1.8,"open"],[274.94,-1.36,1.735,1.8,"open"],[271.26,-6,0,1.8,"open"],[278.27,7.34,2.072,1.8,"open"],[321.8,7.2,1.031,1.8,"open"],[325.07,-1.43,1.415,1.8,"open"],[328.74,-6,0,1.8,"open"],[325.5,-35.96,-1.57,1.8,"open"],[328.75,-31,3.142,1.8,"open"],[292.5,-45.64,-1.571,1.8,"open"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"],[267.2,-48.47,-1.571,1.8,"card"],[267.2,-50.95,1.571,1.8,"card"],[268.1,-52.3,0,1.8,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"],[332.8,-48.47,1.571,1.8,"card"],[332.8,-50.95,-1.571,1.8,"card"],[331.9,-52.3,0,1.8,"card"],[282.073,12.052,-0.78288,1.4,"open"],[273.5,-47,3.142,1.4,"wc"],[270.4,-47.6,3.142,1.4,"wc"],[274.5,-45.8,-1.571,1.8,"open"],[279.2,-49.6,1.571,1.8,"fire"],[277.2,-47.6,3.142,1.8,"fire"],[277.2,-51.6,0,1.8,"ev"],[287.6,-47.6,0,3,"open"],[286.29,-53.325,-1.571,1.1,"ev"],[286.29,-56.875,-1.571,1.1,"ev"],[326.5,-47,3.142,1.4,"wc"],[329.6,-47.6,3.142,1.4,"wc"],[325.5,-45.8,1.571,1.8,"open"],[320.8,-49.6,-1.571,1.8,"fire"],[322.8,-47.6,3.142,1.8,"fire"],[322.8,-51.6,0,1.8,"ev"],[312.4,-47.6,0,3,"open"],[313.71,-53.325,1.571,1.1,"ev"],[313.71,-56.875,1.571,1.1,"ev"],[292.7,22.6,0,1.8,"fire"],[292.7,19.4,0,1.8,"fire"],[289.15,18.25,0,1.1,"ev"],[285.85,18.25,0,1.1,"ev"],[290.54,17.67,1.571,2.72,"open"],[268,-7,-1.571,1.8,"fire"],[266.02,-9,0,1.8,"fire"],[272.41,-9.3,-1.571,1.1,"ev"],[270.5,-12.45,-1.571,1.1,"ev"],[274.5,-9.5,-1.57,3,"open"],[332,-7,1.571,1.8,"fire"],[333.98,-9,0,1.8,"fire"],[327.59,-9.3,1.571,1.1,"ev"],[329.5,-12.45,1.571,1.1,"ev"],[325.5,-9.5,1.571,3,"open"],[268,-29.5,-1.571,1.8,"fire"],[266.02,-31,0,1.8,"fire"],[269.25,-28,0,1.1,"ev"],[266.025,-41.6,3.142,1.8,"ev"],[274.5,-29.5,1.571,3,"open"],[332,-29.5,1.571,1.8,"fire"],[333.98,-31,0,1.8,"fire"],[330.75,-28,0,1.1,"ev"],[333.975,-41.6,3.142,1.8,"ev"],[325.5,-29.5,1.571,3,"open"],[265.825,-44.6,0,1.1,"ev"],[334.175,-44.6,0,1.1,"ev"],[266.88,-28,0,1.68,"open"],[333.12,-28,0,1.68,"open"],[271.79,-45.625,1.570796,0.9,"slide","wc197"],[296.05,19.65,3.141592653589793,1.04,"slide","wc197"],[272.13,-38.78,0.0,0.95,"card","staff197"],[269.42,-41.7,0,1.15,"card","staff197"],[265.32,-23.31,0.0,1.064,"card","staff197"],[264.55,-28.0,0,0.98,"card","staff197"],[267.50937,6.46106,-2.776,1.21,"card","staff197"],[265.33017,-5.9533,0.01,1.24,"card","staff197"],[266.64961,-2.32495,1.7508002,1.06,"card","staff197"],[270.17542,9.35249,2.1208001,1.06,"card","staff197"],[327.87,-38.78,3.1415927,0.95,"card","staff197"],[330.58,-41.7,0,1.15,"card","staff197"],[334.68,-23.31,3.1415927,1.064,"card","staff197"],[335.45,-28.0,0,0.98,"card","staff197"],[332.53152,6.3306,-0.367,1.21,"card","staff197"],[334.66842,-5.89818,-0.022,1.24,"card","staff197"],[333.35038,-2.32495,1.3907931,1.06,"card","staff197"],[329.77958,9.44249,1.0207928,1.06,"card","staff197"]],"access18":[[13,[274.76,-42.5,1.571,1.8,"card"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"]],[17,[325.24,-42.5,3.142,1.8,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"]],[9,[335.95,-16.31,-1.571,1.8,"fire"],null],[2,[264.05,-16.31,1.571,1.8,"fire"],null]],"safety18":[[291.655,-51.55,0.0,1,168],[308.345,-51.55,0.0,0,199],[272.4059,-44.6,3.141593,1,125],[328.0314,-44.6,3.141593,0,143],[320.2605,-1.1095,1.570796,0,-1],[279.7395,-0.6525,-1.570796,1,-1],[294.5999,23.6948,1.571,1,95],[334.459,-47.3501,3.142,0,144],[267.2,-46.2637,1.571,0,121],[268.0004,-34.1764,1.571,0,67],[331.9996,-34.1764,-1.571,0,116],[323.1143,21.2584,3.841925,0,-3],[287.155,18.25,3.141593,0,234],[275.2,-56.1017,-1.571,0,133],[324.8,-56.0984,1.571,0,149],[267.99924,-26.95002,-1.571,1,72],[332.00076,-26.95002,1.571,1,111],[266.8117,7.2678,1.951303,0,-3],[320.2605,3.655,1.570796,1,-1],[283.0999,-57.4996,4.712593,0,177],[316.9001,-57.4996,1.570593,1,212]],"plan197":{"customerDoors":[["식당 4",266.88,-28,0,1.68,"open"],["식당 11",333.12,-28,0,1.68,"open"],["수유실·기저귀 교환",282.073,12.052,-0.78288,1.4,"open"],["하늘결 냉면",274.5,-35.95,-1.57,1.8,"open"],["참숯마루 한우",274.94,-1.36,1.735,1.8,"open"],["트라토리아 루첼로",278.27,7.34,2.072,1.8,"open"],["숲창 카페",299.54,19.476,3.141593,1.8,"open"],["포실 디저트",305.22,18.95,3.373593,1.8,"open"],["스시 우미카제",321.8,7.2,1.031,1.8,"open"],["운해루 딤섬",325.07,-1.43,1.415,1.8,"open"],["들녘 쌈밥",325.5,-35.96,-1.57,1.8,"open"]],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[9.115,62.72,11.79,64.53],"door":[11.79,63.625,"E",0.9],"automatic":true,"wheelchair":true,"baby":true},{"name":"장애인·가족 겸용 화장실(남측)","room":[34.75,-4.25,37.35,-1.65],"door":[36.05,-1.65,"N",1.04],"automatic":true,"wheelchair":true,"baby":true}],"heads":[],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":false},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":false}],"shutters":[{"id":"ESC-W","closed":true,"line":[[10.5,46],[14.5,46],[14.5,31],[10.5,31]]},{"id":"ESC-E","closed":true,"line":[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]},{"id":"ESC-S","closed":true,"line":[[58.59,5.01],[60.47,1.47],[47.23,-5.57],[45.35,-2.04]]},{"id":"ATRIUM","closed":true,"line":[[20.0,14.0],[20.015,13.607],[20.062,13.215],[20.139,12.825],[20.246,12.436],[20.384,12.049],[20.553,11.666],[20.751,11.286],[20.979,10.91],[21.236,10.539],[21.522,10.173],[21.837,9.813],[22.18,9.46],[22.55,9.114],[22.947,8.775],[23.371,8.444],[23.82,8.122],[24.294,7.809],[24.792,7.506],[25.314,7.212],[25.858,6.929],[26.424,6.657],[27.011,6.396],[27.618,6.147],[28.244,5.91],[28.889,5.685],[29.55,5.474],[30.228,5.275],[30.92,5.09],[31.627,4.919],[32.346,4.761],[33.078,4.618],[33.82,4.489],[34.571,4.375],[35.331,4.276],[36.098,4.192],[36.871,4.123],[37.649,4.069],[38.431,4.031],[39.215,4.008],[40.0,4.0],[40.785,4.008],[41.569,4.031],[42.351,4.069],[43.129,4.123],[43.902,4.192],[44.669,4.276],[45.429,4.375],[46.18,4.489],[46.922,4.618],[47.654,4.761],[48.373,4.919],[49.08,5.09],[49.772,5.275],[50.45,5.474],[51.111,5.685],[51.756,5.91],[52.382,6.147],[52.989,6.396],[53.576,6.657],[54.142,6.929],[54.686,7.212],[55.208,7.506],[55.706,7.809],[56.18,8.122],[56.629,8.444],[57.053,8.775],[57.45,9.114],[57.82,9.46],[58.163,9.813],[58.478,10.173],[58.764,10.539],[59.021,10.91],[59.249,11.286],[59.447,11.666],[59.616,12.049],[59.754,12.436],[59.861,12.825],[59.938,13.215],[59.985,13.607],[60.0,14.0],[60,59],[58,61.5],[55,62],[25,62],[22,61.5],[20,59]]}],"frontage":[{"id":"7F-01","name":"하늘결 냉면","face":[274.5,-35.95,1.571593,2.03],"entry":[274.5,-35.95,-1.57,1.8,"open"],"kind":"기존 주 출입구"},{"id":"7F-02","name":"한소반 솥밥","face":[274.5,-29.5,1.5707963267948966,1.78],"entry":[274.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[266.88,-28,0,1.68,"open"],"frontRoute198":[[274.5,-29.5],[268,-29.5],[266.88,-29.5],[266.88,-28]],"shared":true},{"id":"7F-03","name":"참숯마루 한우","face":[274.94,-1.36,1.735,2.03],"entry":[274.94,-1.36,1.735,1.8,"open"],"kind":"기존 주 출입구"},{"id":"7F-04","name":"트라토리아 루첼로","face":[278.27,7.34,2.072,2.03],"entry":[278.27,7.34,2.072,1.8,"open"],"kind":"기존 주 출입구"},{"id":"7F-05","name":"숲창 카페","face":[299.54,19.476,3.141593,2.03],"entry":[299.54,19.476,3.141593,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"7F-06","name":"포실 디저트","face":[305.22,18.95,3.373593,2.03],"entry":[305.22,18.95,3.373593,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"7F-07","name":"스시 우미카제","face":[321.8,7.2,-2.110593,2.03],"entry":[321.8,7.2,1.031,1.8,"open"],"kind":"기존 주 출입구"},{"id":"7F-08","name":"운해루 딤섬","face":[325.07,-1.43,-1.726593,2.03],"entry":[325.07,-1.43,1.415,1.8,"open"],"kind":"기존 주 출입구"},{"id":"7F-09","name":"하루멘 라멘","face":[325.5,-29.5,-1.5707963267948966,1.78],"entry":[325.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[333.12,-28,0,1.68,"open"],"frontRoute198":[[325.5,-29.5],[332,-29.5],[333.12,-29.5],[333.12,-28]],"shared":true},{"id":"7F-10","name":"들녘 쌈밥","face":[325.5,-35.96,-1.57,2.03],"entry":[325.5,-35.96,-1.57,1.8,"open"],"kind":"기존 주 출입구"}],"kitchens":[{"zone":0,"name":"식당 3","title":"식당 3 주방","room":[[8,56.78],[12.84,56.78],[12.84,59.277],[11.71,59.6],[8,59.6]],"area":13.466,"inbound":70,"outbound":69,"staffOnly":true,"service":[],"type":"전용 조리실","loading":"서측 화물 EV → 직원 뒷길 → 입고문","route":[[6.025,59.6],[6.025,61.03],[9.42,61.03],[9.42,59.7],[9.42,58.19],[10.87,58.19]],"source":"화물 EV W2","shared":0,"exclusive":9.12,"sharedRange":[0,0],"window":[270.415,-38.78,0,2.07]},{"zone":1,"name":"식당 4","title":"식당 4 주방","room":[[4,41.31],[6.58,41.31],[6.58,43.77],[5.043,43.77],[4,43.77]],"area":6.347,"inbound":72,"outbound":71,"staffOnly":true,"service":[[[4.0,43.77],[5.93,43.77],[5.93,44.65],[5.047,44.65],[5.05,46],[4.0,46]]],"type":"전용 조리실","loading":"서측 부속홀 → 외벽 쪽 입고문 → 전용 반입로","route":[[6.025,59.6],[6.025,61.09],[13.89,60.89],[14.38,60.47],[14.854,60.97],[15.51,61.59],[16.5,60.82],[16.5,47.5],[14.5,47.5],[8,47.5],[4.55,47.5],[4.55,46],[4.55,44.34],[4.84,44.155],[5.32,44.118],[5.3,43.75],[5.3,42.53]],"patrons":[[6,46],[6.0,45.319],[7.24,45.319],[7.247,44.21],[7.247,42.03],[7.247,40.65],[6.1,40.65]],"source":"화물 EV W2","shared":23.98,"exclusive":19.71,"sharedRange":[4,9],"window":[266.58,-24.538,1.5707963267948966,2.07]},{"zone":2,"name":"식당 6","title":"식당 6 주방","room":[[5.04739,15.4544],[7.45616,15.89273],[6.53163,20.9733],[4.17483,20.54442],[4.21,20.14],[4.46,18.3],[4.8,16.49]],"area":12.826,"inbound":74,"outbound":75,"staffOnly":true,"service":[[[5.98815,23.95988],[6.53163,20.9733],[4.17483,20.54442],[4.01,23.91]],[[8.20035,11.80317],[7.45616,15.89273],[5.04739,15.4544],[6.39,11.11]]],"type":"전용 조리실","loading":"서측 부속홀 → 외벽 쪽 반입로 → 입고문","route":[[6.025,59.6],[6.025,61.09],[13.89,60.89],[14.38,60.47],[14.854,60.97],[15.51,61.59],[16.5,60.82],[16.5,27.5],[14.5,27.5],[13.38,27.5],[13.38,25],[8,25],[5.33,25],[5.33017,23.9533],[5.53363,20.95025],[5.50906,19.59394],[5.82595,17.85254]],"source":"화물 EV W2","shared":46.48,"exclusive":20.54,"sharedRange":[4,11],"window":[267.05871,-0.07687,1.7508,2.07]},{"zone":3,"name":"식당 7","title":"식당 7 주방","room":[[10.41165,3.50803],[12.53014,4.8069],[9.83097,9.20933],[7.78302,7.95371],[7.86,7.79],[8.29,6.98],[9.69,4.58]],"area":12.891,"inbound":73,"outbound":76,"staffOnly":true,"service":[[[8.23299,11.81567],[9.83097,9.20933],[7.78302,7.95371],[6.39,11.11]]],"type":"전용 조리실","loading":"서측 부속홀 → 외벽 쪽 반입로 → 연계 뒷문","route":[[6.025,59.6],[6.025,61.09],[13.89,60.89],[14.38,60.47],[14.854,60.97],[15.51,61.59],[16.5,60.82],[16.5,27.5],[14.5,27.5],[13.38,27.5],[13.38,25],[8,25],[5.33,25],[5.33017,23.9533],[5.53363,20.95025],[5.50906,19.59394],[5.82595,17.85254],[6.14463,16.1013],[6.65897,14.04008],[7.50948,11.53864],[8.35149,9.71687],[9.38685,7.53648],[10.30156,6.04457]],"source":"화물 EV W2","shared":46.48,"exclusive":33.26,"sharedRange":[4,11],"window":[271.36977,11.3005,2.1208,2.07]},{"zone":9,"name":"식당 12","title":"식당 12 주방","room":[[72,56.78],[67.16,56.78],[67.16,59.342],[68.15,59.6],[72,59.6]],"area":13.521,"inbound":78,"outbound":77,"staffOnly":true,"service":[],"type":"전용 조리실","loading":"동측 화물 EV → 직원 뒷길 → 입고문","route":[[73.975,59.6],[73.975,61.03],[70.58,61.03],[70.58,59.7],[70.58,58.19],[69.13,58.19]],"source":"화물 EV E2","shared":0,"exclusive":9.12,"sharedRange":[0,0],"window":[329.585,-38.78,0,2.07]},{"zone":8,"name":"식당 11","title":"식당 11 주방","room":[[76,41.31],[73.42,41.31],[73.42,43.77],[74.957,43.77],[76,43.77]],"area":6.347,"inbound":80,"outbound":79,"staffOnly":true,"service":[[[76.0,43.77],[74.07,43.77],[74.07,44.65],[74.953,44.65],[74.95,46],[76.0,46]]],"type":"전용 조리실","loading":"동측 부속홀 → 외벽 쪽 입고문 → 전용 반입로","route":[[73.975,59.6],[73.975,61.09],[66.11,60.89],[65.62,60.47],[65.146,60.97],[64.49,61.59],[63.5,60.82],[63.5,47.5],[65.5,47.5],[72,47.5],[75.45,47.5],[75.45,46],[75.45,44.34],[75.16,44.155],[74.68,44.118],[74.7,43.75],[74.7,42.53]],"patrons":[[74,46],[74.0,45.319],[72.76,45.319],[72.753,44.21],[72.753,42.03],[72.753,40.65],[73.9,40.65]],"source":"화물 EV E2","shared":23.98,"exclusive":19.71,"sharedRange":[4,9],"window":[333.42,-24.538,-1.5707963267948966,2.07]},{"zone":7,"name":"식당 9","title":"식당 9 주방","room":[[74.95365,15.45421],[72.54384,15.89273],[73.46837,20.9733],[75.81489,20.5463],[75.68,19.24],[75.38,17.41],[75.2,16.51]],"area":12.814,"inbound":82,"outbound":83,"staffOnly":true,"service":[[[74.00336,23.91326],[73.46837,20.9733],[75.81489,20.5463],[75.99,23.91]],[[71.82481,11.94142],[72.54384,15.89273],[74.95365,15.45421],[73.65,11.24]]],"type":"전용 조리실","loading":"동측 부속홀 → 외벽 쪽 반입로 → 입고문","route":[[73.975,59.6],[73.975,61.09],[66.11,60.89],[65.62,60.47],[65.146,60.97],[64.49,61.59],[63.5,60.82],[63.5,27.5],[65.5,27.5],[66.62,27.5],[66.62,25],[72,25],[74.67,25],[74.66842,23.89818],[74.46637,20.95025],[74.49094,19.59394],[74.17405,17.85254]],"source":"화물 EV E2","shared":46.48,"exclusive":20.54,"sharedRange":[4,11],"window":[332.9413,-0.07687,-1.7508,2.07]},{"zone":6,"name":"식당 8","title":"식당 8 주방","room":[[69.52441,3.42964],[67.42486,4.7169],[70.12403,9.11933],[72.17464,7.86208],[72.15,7.81],[71.27,6.18],[70.32,4.6],[69.81,3.83]],"area":12.877,"inbound":81,"outbound":84,"staffOnly":true,"service":[[[71.84867,11.93226],[70.12403,9.11933],[72.17464,7.86208],[73.65,11.24]]],"type":"전용 조리실","loading":"동측 부속홀 → 외벽 쪽 반입로 → 연계 뒷문","route":[[73.975,59.6],[73.975,61.09],[66.11,60.89],[65.62,60.47],[65.146,60.97],[64.49,61.59],[63.5,60.82],[63.5,27.5],[65.5,27.5],[66.62,27.5],[66.62,25],[72,25],[74.67,25],[74.66842,23.89818],[74.46637,20.95025],[74.49094,19.59394],[74.17405,17.85254],[73.85537,16.1013],[73.34103,14.04008],[72.53166,11.66978],[71.60351,9.62687],[70.56815,7.44648],[69.65344,5.95457]],"source":"화물 EV E2","shared":46.48,"exclusive":33.36,"sharedRange":[4,11],"window":[328.58524,11.3905,-2.1208,2.07]}]}},
{"h":34.7,"rise":4.2,"name":"리빙(서 가구·침구 / 동 주방)","zones":[["shop","침구 2",[[[7.25,71.09],[7.89,71.75],[8.57,72.38],[8.8431,72.6],[9,72.6],[9,67.34],[5.5,68.52],[5.65,68.83],[6.13,69.62],[6.67,70.37]]]],["shop","침구 1",[[[14.59,57.75],[14.5,56.08],[14.5,49],[8,49],[8,59.6],[11.71,59.6],[14.83,58.87]]]],["shop","가구 1",[[[4,31],[4,46],[8,46],[8,41.59],[10.5,41.59],[10.5,32.3],[8,32.3],[8,35],[4.05,35],[4.05,31]]]],["shop","가구 3",[[[7.07,9.47],[6.37,11.17],[5.76,12.92],[5.23,14.69],[4.8,16.49],[4.46,18.3],[4.21,20.14],[4.06,21.98],[4,23.94],[10,24],[14.51,24],[14.56,22.56],[14.64,21.46],[14.79,20.25],[14.98,19.1],[15.25,17.9],[15.54,16.83],[15.92,15.66],[16.34,14.55],[16.77,13.53],[17.26,12.47],[17.84,11.39],[18.45,10.37],[19.13,9.36],[19.78,8.47],[21.09,6.92],[20.16,6.1],[14.08,6.1],[14.08,7.9],[11.48,7.9],[11.48,6.1],[8.78,6.1],[7.86,7.79]]]],["shop","그릇 1",[[[75.93,22],[75.68,19.24],[75.38,17.41],[75.45,17.82],[73.68,18.19],[73.15,15.64],[74.91,15.27],[74.78,14.71],[74.25,12.94],[73.3,10.34],[72.94,9.48],[72.15,7.81],[71.22,6.1],[60.06,6.1],[59.03,7.04],[59.89,8.08],[60.71,9.13],[61.93,11.02],[62.52,12.05],[63.06,13.14],[63.44,13.99],[63.88,15.12],[64.25,16.17],[64.59,17.31],[64.87,18.44],[65.11,19.65],[65.28,20.73],[65.4,21.95],[65.49,24],[70,24],[75.99,23.87]]]],["shop","주방 2",[[[76,46],[76,31],[75.95,31],[75.95,35],[72,35],[72,32.3],[69.5,32.3],[69.5,41.59],[72,41.59],[72,46]]]],["shop","인테리어 소품",[[[65.5,49],[65.49,56.7],[65.43,57.54],[65.2,58.89],[68.15,59.6],[72,59.6],[72,49]]]],["shop","주방 가전",[[[71.15928,72.6],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.09,67.22],[71,66.2],[71,72.6]]]],["staff","직원 EV 홀·뒷길(서)",[[[11.71,59.6],[4,59.6],[4,62.6],[7.2,62.6],[9,62.6],[9,61.72],[14.5,61.72],[14.5,60.5],[15.4,60.5],[15.09,59.79],[14.83,58.87]]]],["staff","짧은 휴게(서)",[[[4.57,66.28],[4.87,67.16],[5.5,68.52],[7.2,67.947],[7.2,65.35],[4.45,65.35]]]],["staff","직원 EV 홀·뒷길(동)",[[[72.8,62.6],[76,62.6],[76,59.6],[68.15,59.6],[65.2,58.89],[65.07,59.33],[64.6,60.5],[65.5,60.5],[65.5,62.6],[71,62.6]]]],["staff","짧은 휴게(동)",[[[75.42,66.3],[75.67,65.41],[75.55,65.35],[72.8,65.35],[72.8,66.65],[75.09,67.22]]]],["store","매장 창고(가구 3)",[[[11.48,6.1],[11.48,7.9],[14.08,7.9],[14.08,6.1]]]],["store","매장 창고(그릇 1)",[[[75.45,17.82],[74.91,15.27],[73.15,15.64],[73.68,18.19]]]]],"cores":[["wc","A","여자 화장실",[[12.4,65],[14.5,65],[14.5,65.6],[15.2,65.6],[15.2,73.3],[12.4,73.3]]],["wc","A","남자 화장실",[[9,65.6],[12.4,65.6],[12.4,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]],["stair","A","계단",[[23.2,65.6],[19.2,65.6],[19.2,73.6],[23.2,73.6]]],["vest","A","부속실",[[15.2,65.6],[15.2,69.6],[19.2,69.6],[19.2,65.6]]],["ev","A","비상용 EV",[[15.2,72.2],[19.2,72.2],[19.2,69.6],[15.2,69.6]]],["ev","A","고객 EV 1",[[26.29,69.55],[23.2,69.55],[23.2,73.1],[26.29,73.1]]],["ev","A","고객 EV 2",[[26.29,73.1],[23.2,73.1],[23.2,76.65],[26.29,76.65]]],["ev","A","고객 EV 3",[[28.91,73.1],[32,73.1],[32,69.55],[28.91,69.55]]],["ev","A","고객 EV 4",[[32,76.65],[32,73.1],[28.91,73.1],[28.91,76.65]]],["wc","B","여자 화장실",[[67.6,65],[65.5,65],[65.5,65.6],[64.8,65.6],[64.8,73.3],[67.6,73.3]]],["wc","B","남자 화장실",[[71,65.6],[67.6,65.6],[67.6,73.3],[68.2,73.3],[68.2,72.6],[71,72.6]]],["stair","B","계단",[[56.8,65.6],[56.8,73.6],[60.8,73.6],[60.8,65.6]]],["vest","B","부속실",[[60.8,69.6],[64.8,69.6],[64.8,65.6],[60.8,65.6]]],["ev","B","비상용 EV",[[64.8,72.2],[64.8,69.6],[60.8,69.6],[60.8,72.2]]],["ev","B","고객 EV 1",[[53.71,69.55],[53.71,73.1],[56.8,73.1],[56.8,69.55]]],["ev","B","고객 EV 2",[[53.71,73.1],[53.71,76.65],[56.8,76.65],[56.8,73.1]]],["ev","B","고객 EV 3",[[51.09,73.1],[51.09,69.55],[48,69.55],[48,73.1]]],["ev","B","고객 EV 4",[[51.09,73.1],[48,73.1],[48,76.65],[51.09,76.65]]],["vest","W1","부속실",[[4.05,24],[4.05,27],[8,27],[8,24]]],["stair","W1","계단",[[4.05,35],[8,35],[8,27],[4.05,27]]],["ev","W1","고객 EV 1",[[8,28.6],[12.41,28.6],[12.41,26],[8,26]]],["ev","W1","고객 EV 2",[[10.5,28.6],[8,28.6],[8,32.3],[10.5,32.3]]],["vest","E1","부속실",[[75.95,27],[75.95,24],[72,24],[72,27]]],["stair","E1","계단",[[75.95,27],[72,27],[72,35],[75.95,35]]],["ev","E1","고객 EV 1",[[72,26],[67.59,26],[67.59,28.6],[72,28.6]]],["ev","E1","고객 EV 2",[[69.5,32.3],[72,32.3],[72,28.6],[69.5,28.6]]],["vest","W2","부속실",[[8,49],[8,46],[4.05,46],[4.05,49]]],["stair","W2","계단",[[8,49],[4.05,49],[4.05,57],[8,57]]],["ev","W2","고객 EV",[[8,41.59],[8,46],[10.5,46],[10.5,41.59]]],["ev","W2","화물 EV",[[4.05,59.6],[8,59.6],[8,57],[4.05,57]]],["vest","E2","부속실",[[72,46],[72,49],[75.95,49],[75.95,46]]],["stair","E2","계단",[[72,57],[75.95,57],[75.95,49],[72,49]]],["ev","E2","고객 EV",[[72,46],[72,41.59],[69.5,41.59],[69.5,46]]],["ev","E2","화물 EV",[[75.95,57],[72,57],[72,59.6],[75.95,59.6]]],["esc","ESC-W","에스컬레이터",[[10.5,31],[10.5,46],[14.5,46],[14.5,31]]],["esc","ESC-E","에스컬레이터",[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]],["ev","W3","직원 EV",[[7.2,65.35],[7.2,62.6],[4.45,62.6],[4.45,65.35]]],["ev","E3","직원 EV",[[72.8,62.6],[72.8,65.35],[75.55,65.35],[75.55,62.6]]],["wc","W","장애인·가족 겸용 화장실",[[9.115,61.84],[11.79,61.84],[11.79,63.65],[9.115,63.65]]],["shaft","PS-W","배관 샤프트",[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]],["shaft","DS-W","설비 샤프트",[[15.6,72.36],[16.46,72.36],[16.46,73.26],[15.6,73.26]]],["shaft","PS-E","배관 샤프트",[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]],["shaft","DS-E","설비 샤프트",[[63.54,72.36],[64.4,72.36],[64.4,73.26],[63.54,73.26]]]],"edges":[[274.512,-6.232,1.6,0.836,-0.1],[274.5,-7.325,1.571,1.35,-0.1],[274.5,-12.068,1.571,2.136,-0.1],[274.5,-31.048,1.571,0.096,-0.1],[274.895,-41.5,1.268,0.671,0.2],[275.153,-42.185,1.159,0.775,0.2],[274.4,-43.55,1.571,0.3,0.2],[275.4,-47.6,0,1.8,-0.1],[278.55,-47.6,0,0.9,-0.1],[281,-47.7,0,4,0.2],[284.55,-47.6,0,3.1,-0.1],[290.55,-47.6,0,2.9,-0.1],[309.45,-47.6,0,2.9,-0.1],[315.2,-47.6,0,2.6,-0.1],[318.5,-47.7,0,4,0.2],[321.2,-47.6,0,1.4,-0.1],[324.6,-47.6,0,1.8,-0.1],[325.5,-44.627,-1.571,0.545,-0.1],[325.6,-43.877,-1.571,0.955,0.2],[324.928,-41.952,-1.189,1.261,0.2],[325.231,-41.138,-1.284,0.459,0.2],[325.5,-7.17,-1.571,1.66,-0.1],[325.492,-6.125,-1.608,0.43,-0.1],[275.3,-56.33,-1.571,2.06,0.2],[273.325,-31,3.142,2.35,-0.1],[269.175,-31,3.142,2.35,-0.1],[267.9,-36.3,1.571,10.6,0.2],[269.855,-41.7,0,3.71,0.2],[273.293,-41.332,-0.23,3.204,0.2],[264.55,-28.0,0,1.1,-0.1],[268.1,-25.795,-1.571,4.41,0.2],[269.25,-23.69,0,2.5,0.2],[269.25,-14.2,3.142,2.5,0.2],[267.9,-15.65,1.571,2.7,0.2],[266.025,-16.9,3.142,3.95,0.2],[267,-5.97,0.01,6,-0.1],[270.18,-6,0,0.36,-0.1],[273.335,-6,0,2.35,-0.1],[273.98,11,1.571,1.8,0.2],[273.88,10.2,3.142,0.4,0.2],[271.68,10.2,3.142,0.4,0.2],[271.58,11,-1.571,1.8,0.2],[334.545,0.093,2.935,1.808,0.2],[333.758,-0.075,-1.775,0.192,0.2],[333.31,2.081,-1.775,0.612,0.2],[334.051,2.447,-0.207,1.798,0.2],[326.665,-6,0,2.35,-0.1],[329.82,-6,0,0.36,-0.1],[332.995,-5.935,-0.022,5.991,-0.1],[333.975,-16.9,3.142,3.95,0.2],[332.1,-15.65,-1.571,2.7,0.2],[330.75,-14.2,3.142,2.5,0.2],[330.75,-23.69,0,2.5,0.2],[331.9,-25.795,1.571,4.41,0.2],[332.55,-28.0,0,1.1,-0.1],[326.652,-41.342,0.236,3.034,0.2],[330.075,-41.7,0,3.85,0.2],[332.1,-36.3,-1.571,10.6,0.2],[330.825,-31,3.142,2.35,-0.1],[326.675,-31,3.142,2.35,-0.1],[324.7,-56.325,1.571,2.05,0.2],[267.39,-41.5,3.142,0.93,0.2],[264.563,-41.5,3.142,1.125,0.2],[264.229,-44.6,0,0.457,0.2],[264.866,-44.7,0,0.818,0.2],[266.787,-44.7,0,0.825,0.2],[267.1,-45.85,1.571,2.5,0.2],[271.75,-43.62,0,5.5,0.2],[274.799,-41.127,-1.846,0.478,0.2],[265.765,-47.25,3.142,2.63,0.2],[264.55,-45.517,-1.571,1.833,0.2],[332.9,-45.85,-1.571,2.5,0.2],[333.213,-44.7,0,0.825,0.2],[335.134,-44.7,0,0.818,0.2],[335.771,-44.6,0,0.457,0.2],[335.438,-41.5,3.142,1.125,0.2],[332.575,-41.5,3.142,1,0.2],[325.6,-44.39,1.571,0.42,0.2],[328.25,-44.5,0,5.5,0.2],[335.45,-45.288,1.571,1.375,0.2],[334.235,-47.25,3.142,2.63,0.2],[281.2,-47.7,3.142,4,0.2],[279.3,-48.15,1.571,1.1,0.2],[279.3,-51.05,1.571,1.1,0.2],[279.2,-53.6,1.571,4,0.2],[281.2,-55.6,0,4,0.2],[283.2,-53.6,-1.571,4,0.2],[283.1,-49.6,-1.571,4,0.2],[275.75,-51.7,0,1.1,0.2],[278.65,-51.7,0,1.1,0.2],[278.65,-47.6,3.142,1.1,-0.1],[275.75,-47.6,3.142,1.1,-0.1],[277.2,-54.2,0,4,0.2],[279.2,-53.117,-1.571,1.3,0.2],[287.6,-58.75,0,2.62,0.2],[289.01,-55.1,-1.571,7.1,0.2],[290.455,-51.65,0,3.09,0.2],[284.178,-47.6,3.142,1.956,-0.1],[284.745,-51.65,0,3.09,0.2],[286.19,-52.163,1.571,1.225,0.2],[286.19,-55.1,1.571,2.45,0.2],[286.19,-58.038,1.571,1.225,0.2],[283.2,-53.103,1.571,1.331,0.2],[284.745,-55.1,0,3.09,0.2],[286.19,-54.488,-1.571,1.225,0.2],[283.2,-57.097,1.571,3.106,0.2],[286.19,-55.712,-1.571,1.225,0.2],[290.455,-55.1,0,3.09,0.2],[289.01,-54.434,1.571,1.331,0.2],[289.01,-55.766,1.571,1.331,0.2],[290.455,-58.65,0,3.09,0.2],[289.8,-58.65,3.142,1.467,0.2],[285.4,-58.65,3.142,1.467,0.2],[325.5,-44.75,1.571,0.3,-0.1],[316.9,-49.6,1.571,4,0.2],[316.8,-53.6,1.571,4,0.2],[318.8,-55.6,0,4,0.2],[320.8,-53.6,-1.571,4,0.2],[320.7,-51.05,-1.571,1.1,0.2],[320.7,-48.15,-1.571,1.1,0.2],[318.8,-47.7,3.142,4,0.2],[321.35,-51.7,0,1.1,0.2],[324.25,-51.7,0,1.1,0.2],[324.25,-47.6,3.142,1.1,-0.1],[321.35,-47.6,3.142,1.1,-0.1],[320.8,-53.117,1.571,1.3,0.2],[322.8,-54.2,0,4,0.2],[309.545,-51.65,0,3.09,0.2],[310.99,-55.1,1.571,7.1,0.2],[312.4,-58.75,0,2.62,0.2],[313.81,-58.038,-1.571,1.225,0.2],[313.81,-55.1,-1.571,2.45,0.2],[313.81,-52.163,-1.571,1.225,0.2],[315.255,-51.65,0,3.09,0.2],[315.822,-47.6,3.142,1.956,-0.1],[313.81,-54.488,1.571,1.225,0.2],[315.255,-55.1,0,3.09,0.2],[316.8,-53.103,-1.571,1.331,0.2],[313.81,-55.712,1.571,1.225,0.2],[314.593,-58.65,0,1.766,0.2],[316.8,-57.097,-1.571,3.106,0.2],[310.99,-54.434,-1.571,1.331,0.2],[309.545,-55.1,0,3.09,0.2],[309.545,-58.65,0,3.09,0.2],[310.99,-55.766,-1.571,1.331,0.2],[314.6,-58.65,3.142,1.467,0.2],[310.2,-58.65,3.142,1.467,0.2],[264.585,-9.1,0,1.07,0.2],[267.46,-9.1,0,1.08,0.2],[268.1,-8.5,-1.571,1,0.2],[268,-7.95,-1.571,0.1,-0.1],[268,-6.05,-1.571,0.1,-0.1],[266.766,-6,3.142,2.469,-0.1],[267.9,-15,-1.571,1,0.2],[268,-11.75,-1.571,5.5,0.2],[269.225,-10.6,0,2.45,0.2],[271.43,-10.5,0,1.96,0.2],[272.31,-10.225,-1.571,0.75,0.2],[272.31,-8.375,-1.571,0.75,0.2],[270.205,-8.1,3.142,4.41,0.2],[268,-9.517,1.571,1.3,0.2],[268,-14.069,1.571,0.463,0.2],[270.4,-11.25,-1.571,1.3,0.2],[274.509,-7,-1.57,2,-0.1],[332,-6.05,1.571,0.1,-0.1],[332,-7.95,1.571,0.1,-0.1],[331.9,-8.5,1.571,1,0.2],[332.54,-9.1,0,1.08,0.2],[335.415,-9.1,0,1.07,0.2],[332,-11.75,1.571,5.5,0.2],[332.1,-15,1.571,1,0.2],[329.795,-8.1,3.142,4.41,0.2],[327.69,-8.375,1.571,0.75,0.2],[327.69,-10.225,1.571,0.75,0.2],[328.57,-10.5,0,1.96,0.2],[330.775,-10.6,0,2.45,0.2],[332,-9.517,-1.571,1.3,0.2],[332,-14.069,-1.571,0.463,0.2],[329.6,-11.25,1.571,1.3,0.2],[325.499,-12,1.57,2,-0.1],[268,-30.7,-1.571,0.6,-0.1],[268,-28.3,-1.571,0.6,-0.1],[264.585,-31.1,0,1.07,0.2],[267.46,-31.1,0,1.08,0.2],[266.025,-39,0,3.95,0.2],[267.9,-37.25,-1.571,3.5,0.2],[268.35,-27.9,0,0.7,0.2],[270.15,-27.9,0,0.7,0.2],[267.9,-39.65,-1.571,1.3,0.2],[332,-28.3,1.571,0.6,-0.1],[332,-30.7,1.571,0.6,-0.1],[332.54,-31.1,0,1.08,0.2],[335.415,-31.1,0,1.07,0.2],[333.975,-39,0,3.95,0.2],[332.1,-37.25,1.571,3.5,0.2],[329.85,-27.9,0,0.7,0.2],[331.65,-27.9,0,0.7,0.2],[332.1,-39.65,1.571,1.3,0.2],[267.1,-46.892,-1.571,0.917,0.2],[332.9,-46.892,1.571,0.917,0.2],[269.35,-47.6,0.0,0.7,0.082,"wc"],[271.75,-47.6,0.0,1.3,0.082,"wc"],[272.6,-47.0,0.0,0.4,0.082,"wc"],[274.35,-47.0,0.0,0.3,0.082,"wc"],[273.5,-55.3,0.0,3.4,0.082,"wc"],[272.4,-47.3,1.5708,0.6,0.082,"wc"],[274.5,-47.15,1.5708,0.9,0.082,"wc"],[275.2,-51.45,1.5708,7.7,0.082,"wc"],[271.8,-54.95,1.5708,0.7,0.082,"wc"],[269.0,-51.1,1.5708,7.0,0.082,"wc"],[270.4,-54.6,0.0,2.8,0.082,"wc"],[330.65,-47.6,3.14159,0.7,0.082,"wc"],[328.25,-47.6,3.14159,1.3,0.082,"wc"],[327.4,-47.0,3.14159,0.4,0.082,"wc"],[325.65,-47.0,3.14159,0.3,0.082,"wc"],[326.5,-55.3,3.14159,3.4,0.082,"wc"],[327.6,-47.3,1.5708,0.6,0.082,"wc"],[325.5,-47.15,1.5708,0.9,0.082,"wc"],[324.8,-51.45,1.5708,7.7,0.082,"wc"],[328.2,-54.95,1.5708,0.7,0.082,"wc"],[331.0,-51.1,1.5708,7.0,0.082,"wc"],[329.6,-54.6,3.14159,2.8,0.082,"wc"],[267.45,-28.0,0,1.1,-0.1],[335.45,-28.0,0,1.1,-0.1],[268.125,-44.55,0.0,1.85,0.1],[269.05,-44.12,-1.5707963,0.86,0.1],[331.9,-44.55,0.0,1.8,0.1],[267.15,-47.6745,1.5707963,0.649,0.1],[267.15,-49.4295,1.5707963,1.061,0.1],[332.85,-47.457,1.5707963,0.214,0.1],[332.85,-48.562,1.5707963,0.196,0.1],[266.43,-49.985,-0.5220363,2.14581,0.1],[268.89,-49.395,-0.4636476,0.245967,0.1],[331.12309,-48.23063,0.2439128,0.25369,0.1],[333.86191,-48.91337,0.2446802,2.53158,0.1],[270.48,-18.945,1.570796,9.49,-0.1,"display197"],[329.52,-18.945,1.570796,9.49,-0.1,"display197"]],"doors":[[271.25,-31,3.142,1.8,"open"],[271.26,-6,0,1.8,"open"],[328.74,-6,0,1.8,"open"],[328.75,-31,3.142,1.8,"open"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"],[272.78,10.1,3.142,1.8,"card"],[333.46,0.88,-1.776,1.8,"card"],[273.5,-47,3.142,1.4,"wc"],[270.4,-47.6,3.142,1.4,"wc"],[274.5,-45.8,-1.571,1.8,"open"],[279.2,-49.6,1.571,1.8,"fire"],[277.2,-47.6,3.142,1.8,"fire"],[277.2,-51.6,0,1.8,"ev"],[287.6,-47.6,0,3,"open"],[286.29,-53.325,-1.571,1.1,"ev"],[286.29,-56.875,-1.571,1.1,"ev"],[326.5,-47,3.142,1.4,"wc"],[329.6,-47.6,3.142,1.4,"wc"],[325.5,-45.8,1.571,1.8,"open"],[320.8,-49.6,-1.571,1.8,"fire"],[322.8,-47.6,3.142,1.8,"fire"],[322.8,-51.6,0,1.8,"ev"],[312.4,-47.6,0,3,"open"],[313.71,-53.325,1.571,1.1,"ev"],[313.71,-56.875,1.571,1.1,"ev"],[268,-7,-1.571,1.8,"fire"],[266.02,-9,0,1.8,"fire"],[272.41,-9.3,-1.571,1.1,"ev"],[270.5,-12.45,-1.571,1.1,"ev"],[274.5,-9.5,-1.571,3,"open"],[332,-7,1.571,1.8,"fire"],[333.98,-9,0,1.8,"fire"],[327.59,-9.3,1.571,1.1,"ev"],[329.5,-12.45,1.571,1.1,"ev"],[325.5,-9.5,1.571,3,"open"],[268,-29.5,-1.571,1.8,"fire"],[266.02,-31,0,1.8,"fire"],[269.25,-28,0,1.1,"ev"],[266.025,-41.6,3.142,1.8,"ev"],[274.5,-29.5,1.571,3,"open"],[332,-29.5,1.571,1.8,"fire"],[333.98,-31,0,1.8,"fire"],[330.75,-28,0,1.1,"ev"],[333.975,-41.6,3.142,1.8,"ev"],[325.5,-29.5,1.571,3,"open"],[265.825,-44.6,0,1.1,"ev"],[334.175,-44.6,0,1.1,"ev"],[292.5,-45.7,-1.571,3,"open"],[307.5,-45.7,1.571,3,"open"],[266,-28,0,1.8,"open"],[334,-28,0,1.8,"open"],[271.79,-44.745,1.570796,0.9,"slide","wc197"],[268.07,-49.45,0,1.42,"open"],[331.94,-48.434,0.244,1.43,"open"]],"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,24.77],[75.93,22],[75.87,21.08],[75.68,19.24],[75.38,17.41],[74.78,14.71],[74.25,12.94],[73.63,11.19],[72.94,9.48],[72.15,7.81],[71.22,6.1],[48.89,6.1],[50,6.7],[50.79,7.17],[51.56,7.69],[53.01,8.83],[53.7,9.44],[54.99,10.77],[56.15,12.21],[56.67,12.98],[57.62,14.56],[58.04,15.38],[58.42,16.23],[59.05,17.96],[59.31,18.85],[59.53,19.75],[59.7,20.66],[59.84,21.57],[59.98,23.41],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20.01,23.72],[20.12,21.88],[20.24,20.96],[20.4,20.05],[20.85,18.26],[21.14,17.38],[21.83,15.67],[22.23,14.83],[22.67,14.02],[23.15,13.23],[24.22,11.72],[24.81,11.01],[25.42,10.32],[26.75,9.03],[28.19,7.87],[28.95,7.35],[29.73,6.85],[31.12,6.1],[8.78,6.1],[7.86,7.79],[7.07,9.47],[6.37,11.17],[6.05,12.04],[5.48,13.8],[5.23,14.69],[4.8,16.49],[4.46,18.3],[4.21,20.14],[4.06,21.98],[4,23.82],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[23.42,76.7],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]]],"access18":[[8,[274.76,-42.5,1.571,1.8,"card"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"]],[10,[325.24,-42.5,3.142,1.8,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"]],[9,[267.98,-47.6,3.142,1.8,"card"],[268.13,-47.6,3.141592653589793,1.66,"card"]],[11,[332.02,-47.6,3.142,1.8,"card"],[332.1,-47.6,3.141592653589793,1.12,"card"]],[7,[333.04,-48.71,-2.897,1.8,"card"],[332.1,-48.475,-2.897,1.16,"open"]],[5,[335.95,-16.31,-1.571,1.8,"fire"],null],[2,[264.05,-16.31,1.571,1.8,"fire"],null]],"safety18":[[320.6032,8.7959,4.105784,1,-4],[274.0801,11.555,1.571,1,38],[268.0009,-31.8169,1.571,0,26],[331.9991,-31.8169,-1.571,0,57],[289.255,-51.55,0.0,0,96],[272.065,-10.6,3.141593,1,156],[327.935,-10.6,3.141593,1,174],[308.345,-51.55,0.0,0,127],[273.976,-43.721,3.141593,1,67],[328.0314,-44.6,3.141593,1,78],[332.7998,-44.945,-1.571,0,71],[275.2,-56.1017,-1.571,0,23],[324.8,-56.0984,1.571,0,60],[267.99924,-26.95002,-1.571,0,30],[332.00076,-26.95002,1.571,0,53],[267.2002,-44.945,1.571,0,66],[283.0999,-57.4996,4.712593,1,105],[316.9001,-57.4996,1.570593,1,140]],"plan197":{"customerDoors":[["가구 1",266,-28,0,1.8,"open"],["주방 2",334,-28,0,1.8,"open"],["SOMNÉREL",268.07,-49.45,0,1.42,"open"],["NUAGEL",274.5,-35.95,1.570796,1.8,"open"],["OAKSTEDT",275.921,2.34,1.924,1.8,"open"],["KILNMERE",324.079,2.34,-1.924,1.8,"open"],["NOOKERY",325.5,-35.95,-1.570796,1.8,"open"],["HERVINOX",332.1,-48.475,-2.897,0,"open"]],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[9.115,61.84,11.79,63.65],"door":[11.79,62.745,"E",0.9],"automatic":true,"wheelchair":true,"baby":true}],"heads":[],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":false},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":false}],"shutters":[{"id":"ESC-W","closed":true,"line":[[10.5,31],[10.5,46],[14.5,46],[14.5,31]]},{"id":"ESC-E","closed":true,"line":[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]},{"id":"ATRIUM-E","closed":false,"line":[[48.89,6.1],[50,6.7],[50.79,7.17],[51.56,7.69],[53.01,8.83],[53.7,9.44],[54.99,10.77],[56.15,12.21],[56.67,12.98],[57.62,14.56],[58.04,15.38],[58.42,16.23],[59.05,17.96],[59.31,18.85],[59.53,19.75],[59.7,20.66],[59.84,21.57],[59.98,23.41],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69]]},{"id":"ATRIUM-W","closed":false,"line":[[31.12,6.1],[29.73,6.85],[28.95,7.35],[28.19,7.87],[26.75,9.03],[25.42,10.32],[24.81,11.01],[24.22,11.72],[23.15,13.23],[22.67,14.02],[22.23,14.83],[21.83,15.67],[21.14,17.38],[20.85,18.26],[20.4,20.05],[20.24,20.96],[20.12,21.88],[20.01,23.72],[20,56.08],[20.04,57],[20.25,57.9],[20.67,58.72],[21.26,59.43],[22.01,59.98],[22.85,60.34],[24.67,60.7],[29.24,61.36],[32.5,61.69]]}],"north197":[[268.07,-49.45,0,1.42,"open"],[331.94,-48.434,0.244,1.43,"open"]],"frontage":[{"id":"8F-01","name":"SOMNÉREL","face":[268.07,-49.45,0,1.42],"entry":[268.07,-49.45,0,1.42,"open"],"kind":"기존 주 출입구"},{"id":"8F-02","name":"NUAGEL","face":[274.5,-35.95,1.570796,2.51],"entry":[274.5,-35.95,1.570796,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"8F-03","name":"BRYNKELD","face":[274.5,-29.5,1.5707963267948966,1.78],"entry":[274.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[266,-28,0,1.8,"open"],"frontRoute198":[[274.5,-29.5],[268,-29.5],[266,-29.5],[266,-28]],"shared":true},{"id":"8F-04","name":"OAKSTEDT","face":[275.921,2.34,1.924,2.62],"entry":[275.921,2.34,1.924,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"8F-05","name":"KILNMERE","face":[324.079,2.34,-1.924,2.62],"entry":[324.079,2.34,-1.924,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"8F-06","name":"TAVIRUM","face":[325.5,-29.5,-1.5707963267948966,1.78],"entry":[325.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[334,-28,0,1.8,"open"],"frontRoute198":[[325.5,-29.5],[332,-29.5],[334,-29.5],[334,-28]],"shared":true},{"id":"8F-07","name":"NOOKERY","face":[325.5,-35.95,-1.570796,2.51],"entry":[325.5,-35.95,-1.570796,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"8F-08","name":"HERVINOX","face":[331.94,-48.434,0.244,1.43],"entry":[331.94,-48.434,0.244,1.43,"open"],"kind":"복도 쪽 실제 개구부 1.43m"}],"sealed":[{"name":"침구 2","polygon":[[9.0,72.72639],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]},{"name":"주방 가전","polygon":[[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.0,72.72219],[71.0,72.6],[68.2,72.6],[68.2,73.3],[64.8,73.3],[64.8,75.35],[64.76,75.36],[65.67,75.21],[66.57,74.99]]}]}},
{"h":38.9,"rise":4.2,"name":"가전·테크관(아치 다리 + 중정 다리로 한 바퀴)","zones":[["shop","스마트홈 가전",[[[7.25,71.09],[7.89,71.75],[8.57,72.38],[8.8431,72.6],[9,72.6],[9,67.34],[5.5,68.52],[5.65,68.83],[6.13,69.62],[6.67,70.37]]]],["shop","대형 가전 1",[[[14.59,57.75],[14.5,56.08],[14.5,49],[8,49],[8,59.6],[11.71,59.6],[14.83,58.87]]]],["shop","대형 가전 2",[[[4,31],[4,46],[8,46],[8,41.59],[10.5,41.59],[10.5,32.3],[8,32.3],[8,35],[4.05,35],[4.05,31]]]],["shop","가전·IT 체험관(통합, 중정 다리 앞)",[[[4.46,18.3],[4.21,20.14],[4.13,21.06],[4.06,21.98],[4,23.94],[10,24],[14.51,24],[14.56,22.56],[14.64,21.46],[14.82,20.01],[15.04,18.8],[15.3,17.72],[15.63,16.54],[15.99,15.45],[5.04,15.45],[4.8,16.49]]]],["shop","IT 1",[[[76,31],[75.99,23.85],[75.93,22],[75.87,21.08],[75.68,19.24],[75.38,17.41],[74.95,15.45],[64,15.45],[64.33,16.42],[64.65,17.54],[64.87,18.44],[65.11,19.65],[65.28,20.73],[65.4,21.95],[65.49,24],[75.95,24],[75.95,31]]]],["shop","IT 2",[[[76,46],[76,31],[75.95,31],[75.95,35],[72,35],[72,32.3],[69.5,32.3],[69.5,41.59],[72,41.59],[72,46]]]],["shop","소형 가전",[[[65.5,49],[65.49,56.7],[65.43,57.54],[65.2,58.89],[68.15,59.6],[72,59.6],[72,49]]]],["shop","모바일·카메라",[[[71.15928,72.6],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.09,67.22],[71,66.2],[71,72.6]]]],["staff","직원 EV 홀·뒷길(서)",[[[11.71,59.6],[4,59.6],[4,62.6],[7.2,62.6],[9,62.6],[9,61.72],[14.5,61.72],[14.5,60.5],[15.4,60.5],[15.09,59.79],[14.83,58.87]]]],["staff","짧은 휴게(서)",[[[4.57,66.28],[4.87,67.16],[5.5,68.52],[7.2,67.947],[7.2,65.35],[4.45,65.35]]]],["staff","직원 EV 홀·뒷길(동)",[[[72.8,62.6],[76,62.6],[76,59.6],[68.15,59.6],[65.2,58.89],[65.07,59.33],[64.6,60.5],[65.5,60.5],[65.5,62.6],[71,62.6]]]],["staff","짧은 휴게(동)",[[[75.42,66.3],[75.67,65.41],[75.55,65.35],[72.8,65.35],[72.8,66.65],[75.09,67.22]]]]],"cores":[["wc","A","여자 화장실",[[12.4,65],[14.5,65],[14.5,65.6],[15.2,65.6],[15.2,73.3],[12.4,73.3]]],["wc","A","남자 화장실",[[9,65.6],[12.4,65.6],[12.4,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]],["stair","A","계단",[[23.2,65.6],[19.2,65.6],[19.2,73.6],[23.2,73.6]]],["vest","A","부속실",[[15.2,65.6],[15.2,69.6],[19.2,69.6],[19.2,65.6]]],["ev","A","비상용 EV",[[15.2,72.2],[19.2,72.2],[19.2,69.6],[15.2,69.6]]],["ev","A","고객 EV 1",[[26.29,69.55],[23.2,69.55],[23.2,73.1],[26.29,73.1]]],["ev","A","고객 EV 2",[[26.29,73.1],[23.2,73.1],[23.2,76.65],[26.29,76.65]]],["ev","A","고객 EV 3",[[28.91,73.1],[32,73.1],[32,69.55],[28.91,69.55]]],["ev","A","고객 EV 4",[[32,76.65],[32,73.1],[28.91,73.1],[28.91,76.65]]],["wc","B","여자 화장실",[[67.6,65],[65.5,65],[65.5,65.6],[64.8,65.6],[64.8,73.3],[67.6,73.3]]],["wc","B","남자 화장실",[[71,65.6],[67.6,65.6],[67.6,73.3],[68.2,73.3],[68.2,72.6],[71,72.6]]],["stair","B","계단",[[56.8,65.6],[56.8,73.6],[60.8,73.6],[60.8,65.6]]],["vest","B","부속실",[[60.8,69.6],[64.8,69.6],[64.8,65.6],[60.8,65.6]]],["ev","B","비상용 EV",[[64.8,72.2],[64.8,69.6],[60.8,69.6],[60.8,72.2]]],["ev","B","고객 EV 1",[[53.71,69.55],[53.71,73.1],[56.8,73.1],[56.8,69.55]]],["ev","B","고객 EV 2",[[53.71,73.1],[53.71,76.65],[56.8,76.65],[56.8,73.1]]],["ev","B","고객 EV 3",[[51.09,73.1],[51.09,69.55],[48,69.55],[48,73.1]]],["ev","B","고객 EV 4",[[51.09,73.1],[48,73.1],[48,76.65],[51.09,76.65]]],["vest","W1","부속실",[[4.05,24],[4.05,27],[8,27],[8,24]]],["stair","W1","계단",[[4.05,35],[8,35],[8,27],[4.05,27]]],["ev","W1","고객 EV 1",[[8,28.6],[12.41,28.6],[12.41,26],[8,26]]],["ev","W1","고객 EV 2",[[10.5,28.6],[8,28.6],[8,32.3],[10.5,32.3]]],["vest","E1","부속실",[[75.95,27],[75.95,24],[72,24],[72,27]]],["stair","E1","계단",[[75.95,27],[72,27],[72,35],[75.95,35]]],["ev","E1","고객 EV 1",[[72,26],[67.59,26],[67.59,28.6],[72,28.6]]],["ev","E1","고객 EV 2",[[69.5,32.3],[72,32.3],[72,28.6],[69.5,28.6]]],["vest","W2","부속실",[[8,49],[8,46],[4.05,46],[4.05,49]]],["stair","W2","계단",[[8,49],[4.05,49],[4.05,57],[8,57]]],["ev","W2","고객 EV",[[8,41.59],[8,46],[10.5,46],[10.5,41.59]]],["ev","W2","화물 EV",[[4.05,59.6],[8,59.6],[8,57],[4.05,57]]],["vest","E2","부속실",[[72,46],[72,49],[75.95,49],[75.95,46]]],["stair","E2","계단",[[72,57],[75.95,57],[75.95,49],[72,49]]],["ev","E2","고객 EV",[[72,46],[72,41.59],[69.5,41.59],[69.5,46]]],["ev","E2","화물 EV",[[75.95,57],[72,57],[72,59.6],[75.95,59.6]]],["esc","ESC-W","에스컬레이터",[[10.5,31],[10.5,46],[14.5,46],[14.5,31]]],["esc","ESC-E","에스컬레이터",[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]],["ev","W3","직원 EV",[[7.2,65.35],[7.2,62.6],[4.45,62.6],[4.45,65.35]]],["ev","E3","직원 EV",[[72.8,62.6],[72.8,65.35],[75.55,65.35],[75.55,62.6]]],["wc","W","장애인·가족 겸용 화장실",[[9.115,61.84],[11.79,61.84],[11.79,63.65],[9.115,63.65]]],["shaft","PS-W","배관 샤프트",[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]],["shaft","DS-W","설비 샤프트",[[15.6,72.36],[16.46,72.36],[16.46,73.26],[15.6,73.26]]],["shaft","PS-E","배관 샤프트",[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]],["shaft","DS-E","설비 샤프트",[[63.54,72.36],[64.4,72.36],[64.4,73.26],[63.54,73.26]]]],"edges":[[274.52,-6.989,1.571,2.022,-0.1],[274.518,-11.972,1.571,1.944,-0.1],[274.513,-27.935,1.571,0.129,-0.1],[274.895,-41.5,1.268,0.671,0.2],[275.153,-42.185,1.159,0.775,0.2],[274.4,-43.55,1.571,0.3,0.2],[275.4,-47.6,0,1.8,-0.1],[278.55,-47.6,0,0.9,-0.1],[281,-47.7,0,4,0.2],[284.55,-47.6,0,3.1,-0.1],[290.55,-47.6,0,2.9,-0.1],[309.45,-47.6,0,2.9,-0.1],[315.2,-47.6,0,2.6,-0.1],[318.5,-47.7,0,4,0.2],[321.2,-47.6,0,1.4,-0.1],[324.6,-47.6,0,1.8,-0.1],[325.5,-44.627,-1.571,0.545,-0.1],[325.6,-43.877,-1.571,0.955,0.2],[324.928,-41.952,-1.189,1.261,0.2],[325.231,-41.138,-1.284,0.459,0.2],[325.5,-7.17,-1.571,1.66,-0.1],[325.497,-6.165,-1.59,0.35,-0.1],[275.3,-56.33,-1.571,2.06,0.2],[273.325,-31,3.142,2.35,-0.1],[269.175,-31,3.142,2.35,-0.1],[267.9,-36.3,1.571,10.6,0.2],[269.855,-41.7,0,3.71,0.2],[273.293,-41.332,-0.23,3.204,0.2],[264.55,-28.0,0,1.1,-0.1],[268.1,-25.795,-1.571,4.41,0.2],[269.25,-23.69,0,2.5,0.2],[269.25,-14.2,3.142,2.5,0.2],[267.9,-15.65,1.571,2.7,0.2],[266.025,-16.9,3.142,3.95,0.2],[267,-5.97,0.01,6,-0.1],[270.18,-6,0,0.36,-0.1],[273.335,-6,0,2.35,-0.1],[326.67,-6,0,2.36,-0.1],[332.8,-6,0,6.3,-0.1],[333.975,-16.9,3.142,3.95,0.2],[332.1,-15.65,-1.571,2.7,0.2],[330.75,-14.2,3.142,2.5,0.2],[330.75,-23.69,0,2.5,0.2],[331.9,-25.795,1.571,4.41,0.2],[332.55,-28.0,0,1.1,-0.1],[326.652,-41.342,0.236,3.034,0.2],[330.075,-41.7,0,3.85,0.2],[332.1,-36.3,-1.571,10.6,0.2],[330.825,-31,3.142,2.35,-0.1],[326.675,-31,3.142,2.35,-0.1],[324.7,-56.325,1.571,2.05,0.2],[267.39,-41.5,3.142,0.93,0.2],[264.563,-41.5,3.142,1.125,0.2],[264.229,-44.6,0,0.457,0.2],[264.866,-44.7,0,0.818,0.2],[266.787,-44.7,0,0.825,0.2],[267.1,-45.85,1.571,2.5,0.2],[271.75,-43.62,0,5.5,0.2],[274.799,-41.127,-1.846,0.478,0.2],[265.765,-47.25,3.142,2.63,0.2],[264.55,-45.517,-1.571,1.833,0.2],[332.9,-45.85,-1.571,2.5,0.2],[333.213,-44.7,0,0.825,0.2],[335.134,-44.7,0,0.818,0.2],[335.771,-44.6,0,0.457,0.2],[335.438,-41.5,3.142,1.125,0.2],[332.575,-41.5,3.142,1,0.2],[325.6,-44.39,1.571,0.42,0.2],[328.25,-44.5,0,5.5,0.2],[335.45,-45.288,1.571,1.375,0.2],[334.235,-47.25,3.142,2.63,0.2],[281.2,-47.7,3.142,4,0.2],[279.3,-48.15,1.571,1.1,0.2],[279.3,-51.05,1.571,1.1,0.2],[279.2,-53.6,1.571,4,0.2],[281.2,-55.6,0,4,0.2],[283.2,-53.6,-1.571,4,0.2],[283.1,-49.6,-1.571,4,0.2],[275.75,-51.7,0,1.1,0.2],[278.65,-51.7,0,1.1,0.2],[278.65,-47.6,3.142,1.1,-0.1],[275.75,-47.6,3.142,1.1,-0.1],[277.2,-54.2,0,4,0.2],[279.2,-53.117,-1.571,1.3,0.2],[287.6,-58.75,0,2.62,0.2],[289.01,-55.1,-1.571,7.1,0.2],[290.455,-51.65,0,3.09,0.2],[284.178,-47.6,3.142,1.956,-0.1],[284.745,-51.65,0,3.09,0.2],[286.19,-52.163,1.571,1.225,0.2],[286.19,-55.1,1.571,2.45,0.2],[286.19,-58.038,1.571,1.225,0.2],[283.2,-53.103,1.571,1.331,0.2],[284.745,-55.1,0,3.09,0.2],[286.19,-54.488,-1.571,1.225,0.2],[283.2,-57.097,1.571,3.106,0.2],[286.19,-55.712,-1.571,1.225,0.2],[290.455,-55.1,0,3.09,0.2],[289.01,-54.434,1.571,1.331,0.2],[289.01,-55.766,1.571,1.331,0.2],[290.455,-58.65,0,3.09,0.2],[289.8,-58.65,3.142,1.467,0.2],[285.4,-58.65,3.142,1.467,0.2],[325.5,-44.75,1.571,0.3,-0.1],[316.9,-49.6,1.571,4,0.2],[316.8,-53.6,1.571,4,0.2],[318.8,-55.6,0,4,0.2],[320.8,-53.6,-1.571,4,0.2],[320.7,-51.05,-1.571,1.1,0.2],[320.7,-48.15,-1.571,1.1,0.2],[318.8,-47.7,3.142,4,0.2],[321.35,-51.7,0,1.1,0.2],[324.25,-51.7,0,1.1,0.2],[324.25,-47.6,3.142,1.1,-0.1],[321.35,-47.6,3.142,1.1,-0.1],[320.8,-53.117,1.571,1.3,0.2],[322.8,-54.2,0,4,0.2],[309.545,-51.65,0,3.09,0.2],[310.99,-55.1,1.571,7.1,0.2],[312.4,-58.75,0,2.62,0.2],[313.81,-58.038,-1.571,1.225,0.2],[313.81,-55.1,-1.571,2.45,0.2],[313.81,-52.163,-1.571,1.225,0.2],[315.255,-51.65,0,3.09,0.2],[315.822,-47.6,3.142,1.956,-0.1],[313.81,-54.488,1.571,1.225,0.2],[315.255,-55.1,0,3.09,0.2],[316.8,-53.103,-1.571,1.331,0.2],[313.81,-55.712,1.571,1.225,0.2],[314.593,-58.65,0,1.766,0.2],[316.8,-57.097,-1.571,3.106,0.2],[310.99,-54.434,-1.571,1.331,0.2],[309.545,-55.1,0,3.09,0.2],[309.545,-58.65,0,3.09,0.2],[310.99,-55.766,-1.571,1.331,0.2],[314.6,-58.65,3.142,1.467,0.2],[310.2,-58.65,3.142,1.467,0.2],[264.585,-9.1,0,1.07,0.2],[267.46,-9.1,0,1.08,0.2],[268.1,-8.5,-1.571,1,0.2],[268,-7.95,-1.571,0.1,-0.1],[268,-6.05,-1.571,0.1,-0.1],[266.766,-6,3.142,2.469,-0.1],[267.9,-15,-1.571,1,0.2],[268,-11.75,-1.571,5.5,0.2],[269.225,-10.6,0,2.45,0.2],[271.43,-10.5,0,1.96,0.2],[272.31,-10.225,-1.571,0.75,0.2],[272.31,-8.375,-1.571,0.75,0.2],[270.205,-8.1,3.142,4.41,0.2],[268,-9.517,1.571,1.3,0.2],[268,-14.069,1.571,0.463,0.2],[270.4,-11.25,-1.571,1.3,0.2],[274.502,-11.3,-1.57,0.6,-0.1],[332,-6.05,1.571,0.1,-0.1],[332,-7.95,1.571,0.1,-0.1],[331.9,-8.5,1.571,1,0.2],[332.54,-9.1,0,1.08,0.2],[335.415,-9.1,0,1.07,0.2],[332,-11.75,1.571,5.5,0.2],[332.1,-15,1.571,1,0.2],[329.795,-8.1,3.142,4.41,0.2],[327.69,-8.375,1.571,0.75,0.2],[327.69,-10.225,1.571,0.75,0.2],[328.57,-10.5,0,1.96,0.2],[330.775,-10.6,0,2.45,0.2],[332,-9.517,-1.571,1.3,0.2],[332,-14.069,-1.571,0.463,0.2],[329.6,-11.25,1.571,1.3,0.2],[325.499,-12,1.57,2,-0.1],[329.895,-6,3.142,0.49,-0.1],[327.833,-6,3.142,0.035,-0.1],[268,-30.7,-1.571,0.6,-0.1],[268,-28.3,-1.571,0.6,-0.1],[264.585,-31.1,0,1.07,0.2],[267.46,-31.1,0,1.08,0.2],[266.025,-39,0,3.95,0.2],[267.9,-37.25,-1.571,3.5,0.2],[268.35,-27.9,0,0.7,0.2],[270.15,-27.9,0,0.7,0.2],[267.9,-39.65,-1.571,1.3,0.2],[332,-28.3,1.571,0.6,-0.1],[332,-30.7,1.571,0.6,-0.1],[332.54,-31.1,0,1.08,0.2],[335.415,-31.1,0,1.07,0.2],[333.975,-39,0,3.95,0.2],[332.1,-37.25,1.571,3.5,0.2],[329.85,-27.9,0,0.7,0.2],[331.65,-27.9,0,0.7,0.2],[332.1,-39.65,1.571,1.3,0.2],[267.1,-46.892,-1.571,0.917,0.2],[332.9,-46.892,1.571,0.917,0.2],[269.35,-47.6,0.0,0.7,0.082,"wc"],[271.75,-47.6,0.0,1.3,0.082,"wc"],[272.6,-47.0,0.0,0.4,0.082,"wc"],[274.35,-47.0,0.0,0.3,0.082,"wc"],[273.5,-55.3,0.0,3.4,0.082,"wc"],[272.4,-47.3,1.5708,0.6,0.082,"wc"],[274.5,-47.15,1.5708,0.9,0.082,"wc"],[275.2,-51.45,1.5708,7.7,0.082,"wc"],[271.8,-54.95,1.5708,0.7,0.082,"wc"],[269.0,-51.1,1.5708,7.0,0.082,"wc"],[270.4,-54.6,0.0,2.8,0.082,"wc"],[330.65,-47.6,3.14159,0.7,0.082,"wc"],[328.25,-47.6,3.14159,1.3,0.082,"wc"],[327.4,-47.0,3.14159,0.4,0.082,"wc"],[325.65,-47.0,3.14159,0.3,0.082,"wc"],[326.5,-55.3,3.14159,3.4,0.082,"wc"],[327.6,-47.3,1.5708,0.6,0.082,"wc"],[325.5,-47.15,1.5708,0.9,0.082,"wc"],[324.8,-51.45,1.5708,7.7,0.082,"wc"],[328.2,-54.95,1.5708,0.7,0.082,"wc"],[331.0,-51.1,1.5708,7.0,0.082,"wc"],[329.6,-54.6,3.14159,2.8,0.082,"wc"],[267.45,-28.0,0,1.1,-0.1],[335.45,-28.0,0,1.1,-0.1],[268.125,-44.55,0.0,1.85,0.1],[269.05,-44.12,-1.5707963,0.86,0.1],[331.9,-44.55,0.0,1.8,0.1],[267.15,-47.6745,1.5707963,0.649,0.1],[267.15,-49.4295,1.5707963,1.061,0.1],[332.85,-47.457,1.5707963,0.214,0.1],[332.85,-48.562,1.5707963,0.196,0.1],[266.43,-49.985,-0.5220363,2.14581,0.1],[268.89,-49.395,-0.4636476,0.245967,0.1],[331.12309,-48.23063,0.2439128,0.25369,0.1],[333.86191,-48.91337,0.2446802,2.53158,0.1],[270.48,-18.945,1.570796,9.49,-0.1,"display197"],[329.52,-18.945,1.570796,9.49,-0.1,"display197"]],"doors":[[271.25,-31,3.142,1.8,"open"],[271.26,-6,0,1.8,"open"],[328.75,-6,3.142,1.8,"open"],[328.75,-31,3.142,1.8,"open"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"],[273.5,-47,3.142,1.4,"wc"],[270.4,-47.6,3.142,1.4,"wc"],[274.5,-45.8,-1.571,1.8,"open"],[279.2,-49.6,1.571,1.8,"fire"],[277.2,-47.6,3.142,1.8,"fire"],[277.2,-51.6,0,1.8,"ev"],[287.6,-47.6,0,3,"open"],[286.29,-53.325,-1.571,1.1,"ev"],[286.29,-56.875,-1.571,1.1,"ev"],[326.5,-47,3.142,1.4,"wc"],[329.6,-47.6,3.142,1.4,"wc"],[325.5,-45.8,1.571,1.8,"open"],[320.8,-49.6,-1.571,1.8,"fire"],[322.8,-47.6,3.142,1.8,"fire"],[322.8,-51.6,0,1.8,"ev"],[312.4,-47.6,0,3,"open"],[313.71,-53.325,1.571,1.1,"ev"],[313.71,-56.875,1.571,1.1,"ev"],[268,-7,-1.571,1.8,"fire"],[266.02,-9,0,1.8,"fire"],[272.41,-9.3,-1.571,1.1,"ev"],[270.5,-12.45,-1.571,1.1,"ev"],[274.5,-9.5,-1.57,3,"open"],[332,-7,1.571,1.8,"fire"],[333.98,-9,0,1.8,"fire"],[327.59,-9.3,1.571,1.1,"ev"],[329.5,-12.45,1.571,1.1,"ev"],[325.5,-9.5,1.571,3,"open"],[268,-29.5,-1.571,1.8,"fire"],[266.02,-31,0,1.8,"fire"],[269.25,-28,0,1.1,"ev"],[266.025,-41.6,3.142,1.8,"ev"],[274.5,-29.5,1.571,3,"open"],[332,-29.5,1.571,1.8,"fire"],[333.98,-31,0,1.8,"fire"],[330.75,-28,0,1.1,"ev"],[333.975,-41.6,3.142,1.8,"ev"],[325.5,-29.5,1.571,3,"open"],[265.825,-44.6,0,1.1,"ev"],[334.175,-44.6,0,1.1,"ev"],[292.5,-45.7,-1.571,3,"open"],[307.5,-45.7,1.571,3,"open"],[266,-28,0,1.8,"open"],[334,-28,0,1.8,"open"],[271.79,-44.745,1.570796,0.9,"slide","wc197"],[268.07,-49.45,0,1.42,"open"],[331.94,-48.434,0.244,1.43,"open"]],"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,24.77],[75.93,22],[75.87,21.08],[75.68,19.24],[75.38,17.41],[74.95,15.45],[58.07,15.45],[58.42,16.23],[59.05,17.96],[59.31,18.85],[59.53,19.75],[59.84,21.57],[59.98,23.41],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[26.49,60.98],[23.76,60.53],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,24.65],[20.05,22.8],[20.12,21.88],[20.24,20.96],[20.4,20.05],[20.61,19.15],[20.85,18.26],[21.14,17.38],[21.47,16.52],[21.93,15.45],[5.04,15.45],[4.62,17.39],[4.46,18.3],[4.21,20.14],[4.06,21.98],[4,23.82],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[23.42,76.7],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]],[[60,28.5],[60,23.5],[20,23.5],[20,28.5],[37.17,28.5],[37.35,28.91],[37.59,29.29],[37.88,29.62],[38.21,29.91],[38.59,30.15],[38.99,30.32],[39.56,30.47],[40,30.5],[40.44,30.47],[41.01,30.32],[41.41,30.15],[41.79,29.91],[42.12,29.62],[42.41,29.29],[42.65,28.91],[42.83,28.5]]],"access18":[[8,[274.76,-42.5,1.571,1.8,"card"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"]],[10,[325.24,-42.5,3.142,1.8,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"]],[9,[267.98,-47.6,3.142,1.8,"card"],[268.13,-47.6,3.141592653589793,1.66,"card"]],[11,[332.02,-47.6,3.142,1.8,"card"],[332.1,-47.6,3.141592653589793,1.12,"card"]],[7,[333.04,-48.71,-2.897,1.8,"card"],[332.1,-48.475,-2.897,1.16,"open"]],[5,[335.95,-16.31,-1.571,1.8,"fire"],null],[2,[264.05,-16.31,1.571,1.8,"fire"],null]],"safety18":[[300.0,-10.845,0.0,1,-4],[268.0009,-31.8169,1.571,0,25],[331.9991,-31.8169,-1.571,0,47],[271.6,-8.0006,6.283593,1,149],[328.4,-7.9994,6.283593,1,161],[289.255,-51.55,0.0,0,86],[308.345,-51.55,0.0,1,117],[273.976,-43.721,3.141593,0,57],[328.0314,-44.6,3.141593,0,68],[332.7998,-44.945,-1.571,1,61],[275.2,-56.1017,-1.571,0,22],[324.8,-56.0984,1.571,0,50],[267.99924,-26.95002,-1.571,1,29],[332.00076,-26.95002,1.571,0,43],[265.571,-47.3499,3.142,0,59],[283.0999,-57.4996,4.712593,1,95],[316.9001,-57.4996,1.570593,0,130]],"plan197":{"customerDoors":[["대형 가전 2",266,-28,0,1.8,"open"],["IT 2",334,-28,0,1.8,"open"],["NESTRIVA",268.07,-49.45,0,1.42,"open"],["KELVARA",274.5,-35.95,1.570796,1.8,"open"],["FLUXEN 체험관",275.41,0.7,1.862,1.8,"open"],["ZENTRIQ",324.59,0.7,-1.862,1.8,"open"],["HUMMIO",325.5,-35.95,-1.570796,1.8,"open"],["ORBYNEX",332.1,-48.475,-2.897,0,"open"]],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[9.115,61.84,11.79,63.65],"door":[11.79,62.745,"E",0.9],"automatic":true,"wheelchair":true,"baby":true}],"heads":[],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":false},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":false}],"shutters":[{"id":"ESC-W","closed":true,"line":[[10.5,31],[10.5,46],[14.5,46],[14.5,31]]},{"id":"ESC-E","closed":true,"line":[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]},{"id":"ATRIUM-E","closed":false,"line":[[58.07,15.45],[58.42,16.23],[59.05,17.96],[59.31,18.85],[59.53,19.75],[59.84,21.57],[59.98,23.41],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69]]},{"id":"ATRIUM-W","closed":false,"line":[[21.93,15.45],[21.47,16.52],[21.14,17.38],[20.85,18.26],[20.61,19.15],[20.4,20.05],[20.24,20.96],[20.12,21.88],[20.05,22.8],[20,24.65],[20,56.08],[20.04,57],[20.25,57.9],[20.67,58.72],[21.26,59.43],[22.01,59.98],[22.85,60.34],[23.76,60.53],[26.49,60.98],[29.24,61.36],[32.5,61.69]]}],"north197":[[268.07,-49.45,0,1.42,"open"],[331.94,-48.434,0.244,1.43,"open"]],"frontage":[{"id":"9F-01","name":"NESTRIVA","face":[268.07,-49.45,0,1.42],"entry":[268.07,-49.45,0,1.42,"open"],"kind":"기존 주 출입구"},{"id":"9F-02","name":"KELVARA","face":[274.5,-35.95,1.570796,2.51],"entry":[274.5,-35.95,1.570796,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"9F-03","name":"VOTRIXEN","face":[274.5,-29.5,1.5707963267948966,1.78],"entry":[274.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[266,-28,0,1.8,"open"],"frontRoute198":[[274.5,-29.5],[268,-29.5],[266,-29.5],[266,-28]],"shared":true},{"id":"9F-04","name":"FLUXEN 체험관","face":[275.41,0.7,1.862,2.62],"entry":[275.41,0.7,1.862,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"9F-05","name":"ZENTRIQ","face":[324.59,0.7,-1.862,2.62],"entry":[324.59,0.7,-1.862,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"9F-06","name":"LUMITREN","face":[325.5,-29.5,-1.5707963267948966,1.78],"entry":[325.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[334,-28,0,1.8,"open"],"frontRoute198":[[325.5,-29.5],[332,-29.5],[334,-29.5],[334,-28]],"shared":true},{"id":"9F-07","name":"HUMMIO","face":[325.5,-35.95,-1.570796,2.51],"entry":[325.5,-35.95,-1.570796,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"9F-08","name":"ORBYNEX","face":[331.94,-48.434,0.244,1.43],"entry":[331.94,-48.434,0.244,1.43,"open"],"kind":"복도 쪽 실제 개구부 1.43m"}],"sealed":[{"name":"스마트홈 가전","polygon":[[9.0,72.72639],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]},{"name":"모바일·카메라","polygon":[[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.0,72.72219],[71.0,72.6],[68.2,72.6],[68.2,73.3],[64.8,73.3],[64.8,75.35],[64.76,75.36],[65.67,75.21],[66.57,74.99]]}]}},
{"h":43.1,"rise":4.2,"name":"서점·취미(서) · 반려동물·여행(동)","zones":[["shop","취미·악기",[[[7.25,71.09],[7.89,71.75],[8.57,72.38],[8.8431,72.6],[9,72.6],[9,67.34],[5.5,68.52],[5.65,68.83],[6.13,69.62],[6.67,70.37]]]],["shop","서점",[[[14.59,57.75],[14.5,56.08],[14.5,49],[8,49],[8,59.6],[11.71,59.6],[14.83,58.87]]]],["shop","문구",[[[4,31],[4,46],[8,46],[8,41.59],[10.5,41.59],[10.5,32.3],[8,32.3],[8,35],[4.05,35],[4.05,31]]]],["shop","반려동물 2",[[[76,46],[76,31],[75.95,31],[75.95,35],[72,35],[72,32.3],[69.5,32.3],[69.5,41.59],[72,41.59],[72,46]]]],["shop","반려동물 1",[[[65.5,49],[65.49,56.7],[65.43,57.54],[65.2,58.89],[68.15,59.6],[72,59.6],[72,49]]]],["fnb","반려동물 카페",[[[71.15928,72.6],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.09,67.22],[71,66.2],[71,72.6]]]],["staff","직원 EV 홀·뒷길(서)",[[[11.71,59.6],[4,59.6],[4,62.6],[7.2,62.6],[9,62.6],[9,61.72],[14.5,61.72],[14.5,60.5],[15.4,60.5],[15.09,59.79],[14.83,58.87]]]],["staff","짧은 휴게(서)",[[[4.57,66.28],[4.87,67.16],[5.5,68.52],[7.2,67.947],[7.2,65.35],[4.45,65.35]]]],["staff","직원 EV 홀·뒷길(동)",[[[72.8,62.6],[76,62.6],[76,59.6],[68.15,59.6],[65.2,58.89],[65.07,59.33],[64.6,60.5],[65.5,60.5],[65.5,62.6],[71,62.6]]]],["staff","짧은 휴게(동)",[[[75.42,66.3],[75.67,65.41],[75.55,65.35],[72.8,65.35],[72.8,66.65],[75.09,67.22]]]]],"cores":[["wc","A","여자 화장실",[[12.4,65],[14.5,65],[14.5,65.6],[15.2,65.6],[15.2,73.3],[12.4,73.3]]],["wc","A","남자 화장실",[[9,65.6],[12.4,65.6],[12.4,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]],["stair","A","계단",[[23.2,65.6],[19.2,65.6],[19.2,73.6],[23.2,73.6]]],["vest","A","부속실",[[15.2,65.6],[15.2,69.6],[19.2,69.6],[19.2,65.6]]],["ev","A","비상용 EV",[[15.2,72.2],[19.2,72.2],[19.2,69.6],[15.2,69.6]]],["ev","A","고객 EV 1",[[26.29,69.55],[23.2,69.55],[23.2,73.1],[26.29,73.1]]],["ev","A","고객 EV 2",[[26.29,73.1],[23.2,73.1],[23.2,76.65],[26.29,76.65]]],["ev","A","고객 EV 3",[[28.91,73.1],[32,73.1],[32,69.55],[28.91,69.55]]],["ev","A","고객 EV 4",[[32,76.65],[32,73.1],[28.91,73.1],[28.91,76.65]]],["wc","B","여자 화장실",[[67.6,65],[65.5,65],[65.5,65.6],[64.8,65.6],[64.8,73.3],[67.6,73.3]]],["wc","B","남자 화장실",[[71,65.6],[67.6,65.6],[67.6,73.3],[68.2,73.3],[68.2,72.6],[71,72.6]]],["stair","B","계단",[[56.8,65.6],[56.8,73.6],[60.8,73.6],[60.8,65.6]]],["vest","B","부속실",[[60.8,69.6],[64.8,69.6],[64.8,65.6],[60.8,65.6]]],["ev","B","비상용 EV",[[64.8,72.2],[64.8,69.6],[60.8,69.6],[60.8,72.2]]],["ev","B","고객 EV 1",[[53.71,69.55],[53.71,73.1],[56.8,73.1],[56.8,69.55]]],["ev","B","고객 EV 2",[[53.71,73.1],[53.71,76.65],[56.8,76.65],[56.8,73.1]]],["ev","B","고객 EV 3",[[51.09,73.1],[51.09,69.55],[48,69.55],[48,73.1]]],["ev","B","고객 EV 4",[[51.09,73.1],[48,73.1],[48,76.65],[51.09,76.65]]],["vest","W1","부속실",[[4.05,24],[4.05,27],[8,27],[8,24]]],["stair","W1","계단",[[4.05,35],[8,35],[8,27],[4.05,27]]],["ev","W1","고객 EV 1",[[8,28.6],[12.41,28.6],[12.41,26],[8,26]]],["ev","W1","고객 EV 2",[[10.5,28.6],[8,28.6],[8,32.3],[10.5,32.3]]],["vest","E1","부속실",[[75.95,27],[75.95,24],[72,24],[72,27]]],["stair","E1","계단",[[75.95,27],[72,27],[72,35],[75.95,35]]],["ev","E1","고객 EV 1",[[72,26],[67.59,26],[67.59,28.6],[72,28.6]]],["ev","E1","고객 EV 2",[[69.5,32.3],[72,32.3],[72,28.6],[69.5,28.6]]],["vest","W2","부속실",[[8,49],[8,46],[4.05,46],[4.05,49]]],["stair","W2","계단",[[8,49],[4.05,49],[4.05,57],[8,57]]],["ev","W2","고객 EV",[[8,41.59],[8,46],[10.5,46],[10.5,41.59]]],["ev","W2","화물 EV",[[4.05,59.6],[8,59.6],[8,57],[4.05,57]]],["vest","E2","부속실",[[72,46],[72,49],[75.95,49],[75.95,46]]],["stair","E2","계단",[[72,57],[75.95,57],[75.95,49],[72,49]]],["ev","E2","고객 EV",[[72,46],[72,41.59],[69.5,41.59],[69.5,46]]],["ev","E2","화물 EV",[[75.95,57],[72,57],[72,59.6],[75.95,59.6]]],["esc","ESC-W","에스컬레이터",[[10.5,31],[10.5,46],[14.5,46],[14.5,31]]],["esc","ESC-E","에스컬레이터",[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]],["ev","W3","직원 EV",[[7.2,65.35],[7.2,62.6],[4.45,62.6],[4.45,65.35]]],["ev","E3","직원 EV",[[72.8,62.6],[72.8,65.35],[75.55,65.35],[75.55,62.6]]],["wc","W","장애인·가족 겸용 화장실",[[9.115,61.84],[11.79,61.84],[11.79,63.65],[9.115,63.65]]],["shaft","PS-W","배관 샤프트",[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]],["shaft","DS-W","설비 샤프트",[[15.6,72.36],[16.46,72.36],[16.46,73.26],[15.6,73.26]]],["shaft","PS-E","배관 샤프트",[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]],["shaft","DS-E","설비 샤프트",[[63.54,72.36],[64.4,72.36],[64.4,73.26],[63.54,73.26]]]],"edges":[[274.52,-6.949,1.571,2.101,-0.1],[274.518,-11.941,1.571,1.882,-0.1],[274.513,-27.923,1.571,0.155,-0.1],[274.895,-41.5,1.268,0.671,0.2],[275.153,-42.185,1.159,0.775,0.2],[274.4,-43.55,1.571,0.3,0.2],[275.4,-47.6,0,1.8,-0.1],[278.55,-47.6,0,0.9,-0.1],[281,-47.7,0,4,0.2],[284.55,-47.6,0,3.1,-0.1],[290.55,-47.6,0,2.9,-0.1],[309.45,-47.6,0,2.9,-0.1],[315.2,-47.6,0,2.6,-0.1],[318.5,-47.7,0,4,0.2],[321.2,-47.6,0,1.4,-0.1],[324.6,-47.6,0,1.8,-0.1],[325.5,-44.627,-1.571,0.545,-0.1],[325.6,-43.877,-1.571,0.955,0.2],[324.928,-41.952,-1.189,1.261,0.2],[325.231,-41.138,-1.284,0.459,0.2],[325.487,-27.883,-1.571,0.234,-0.1],[325.48,-6.949,-1.571,2.103,-0.1],[275.3,-56.33,-1.571,2.06,0.2],[273.325,-31,3.142,2.35,-0.1],[269.175,-31,3.142,2.35,-0.1],[267.9,-36.3,1.571,10.6,0.2],[269.855,-41.7,0,3.71,0.2],[273.293,-41.332,-0.23,3.204,0.2],[264.55,-28.0,0,1.1,-0.1],[268.1,-25.795,-1.571,4.41,0.2],[269.25,-23.69,0,2.5,0.2],[269.25,-14.2,3.142,2.5,0.2],[267.9,-15.65,1.571,2.7,0.2],[266.025,-16.9,3.142,3.95,0.2],[333.975,-16.9,3.142,3.95,0.2],[332.1,-15.65,-1.571,2.7,0.2],[330.75,-14.2,3.142,2.5,0.2],[330.75,-23.69,0,2.5,0.2],[331.9,-25.795,1.571,4.41,0.2],[332.55,-28.0,0,1.1,-0.1],[326.652,-41.342,0.236,3.034,0.2],[330.075,-41.7,0,3.85,0.2],[332.1,-36.3,-1.571,10.6,0.2],[330.825,-31,3.142,2.35,-0.1],[326.675,-31,3.142,2.35,-0.1],[324.7,-56.325,1.571,2.05,0.2],[267.39,-41.5,3.142,0.93,0.2],[264.563,-41.5,3.142,1.125,0.2],[264.229,-44.6,0,0.457,0.2],[264.866,-44.7,0,0.818,0.2],[266.787,-44.7,0,0.825,0.2],[267.1,-45.85,1.571,2.5,0.2],[271.75,-43.62,0,5.5,0.2],[274.799,-41.127,-1.846,0.478,0.2],[265.765,-47.25,3.142,2.63,0.2],[264.55,-45.517,-1.571,1.833,0.2],[332.9,-45.85,-1.571,2.5,0.2],[333.213,-44.7,0,0.825,0.2],[335.134,-44.7,0,0.818,0.2],[335.771,-44.6,0,0.457,0.2],[335.438,-41.5,3.142,1.125,0.2],[332.575,-41.5,3.142,1,0.2],[325.6,-44.39,1.571,0.42,0.2],[328.25,-44.5,0,5.5,0.2],[335.45,-45.288,1.571,1.375,0.2],[334.235,-47.25,3.142,2.63,0.2],[281.2,-47.7,3.142,4,0.2],[279.3,-48.15,1.571,1.1,0.2],[279.3,-51.05,1.571,1.1,0.2],[279.2,-53.6,1.571,4,0.2],[281.2,-55.6,0,4,0.2],[283.2,-53.6,-1.571,4,0.2],[283.1,-49.6,-1.571,4,0.2],[275.75,-51.7,0,1.1,0.2],[278.65,-51.7,0,1.1,0.2],[278.65,-47.6,3.142,1.1,-0.1],[275.75,-47.6,3.142,1.1,-0.1],[277.2,-54.2,0,4,0.2],[279.2,-53.117,-1.571,1.3,0.2],[287.6,-58.75,0,2.62,0.2],[289.01,-55.1,-1.571,7.1,0.2],[290.455,-51.65,0,3.09,0.2],[284.178,-47.6,3.142,1.956,-0.1],[284.745,-51.65,0,3.09,0.2],[286.19,-52.163,1.571,1.225,0.2],[286.19,-55.1,1.571,2.45,0.2],[286.19,-58.038,1.571,1.225,0.2],[283.2,-53.103,1.571,1.331,0.2],[284.745,-55.1,0,3.09,0.2],[286.19,-54.488,-1.571,1.225,0.2],[283.2,-57.097,1.571,3.106,0.2],[286.19,-55.712,-1.571,1.225,0.2],[290.455,-55.1,0,3.09,0.2],[289.01,-54.434,1.571,1.331,0.2],[289.01,-55.766,1.571,1.331,0.2],[290.455,-58.65,0,3.09,0.2],[289.8,-58.65,3.142,1.467,0.2],[285.47825,-58.65003,3.142,1.6235,0.2],[325.5,-44.75,1.571,0.3,-0.1],[316.9,-49.6,1.571,4,0.2],[316.8,-53.6,1.571,4,0.2],[318.8,-55.6,0,4,0.2],[320.8,-53.6,-1.571,4,0.2],[320.7,-51.05,-1.571,1.1,0.2],[320.7,-48.15,-1.571,1.1,0.2],[318.8,-47.7,3.142,4,0.2],[321.35,-51.7,0,1.1,0.2],[324.25,-51.7,0,1.1,0.2],[324.25,-47.6,3.142,1.1,-0.1],[321.35,-47.6,3.142,1.1,-0.1],[320.8,-53.117,1.571,1.3,0.2],[322.8,-54.2,0,4,0.2],[309.545,-51.65,0,3.09,0.2],[310.99,-55.1,1.571,7.1,0.2],[312.4,-58.75,0,2.62,0.2],[313.81,-58.038,-1.571,1.225,0.2],[313.81,-55.1,-1.571,2.45,0.2],[313.81,-52.163,-1.571,1.225,0.2],[315.255,-51.65,0,3.09,0.2],[315.822,-47.6,3.142,1.956,-0.1],[313.81,-54.488,1.571,1.225,0.2],[315.255,-55.1,0,3.09,0.2],[316.8,-53.103,-1.571,1.331,0.2],[313.81,-55.712,1.571,1.225,0.2],[314.593,-58.65,0,1.766,0.2],[316.8,-57.097,-1.571,3.106,0.2],[310.99,-54.434,-1.571,1.331,0.2],[309.545,-55.1,0,3.09,0.2],[309.545,-58.65,0,3.09,0.2],[310.99,-55.766,-1.571,1.331,0.2],[314.6,-58.65,3.142,1.467,0.2],[310.2,-58.65,3.142,1.467,0.2],[264.585,-9.1,0,1.07,0.2],[267.46,-9.1,0,1.08,0.2],[268.1,-8.5,-1.571,1,0.2],[268,-7.95,-1.571,0.1,-0.1],[268,-6.05,-1.571,0.1,-0.1],[267.9,-15,-1.571,1,0.2],[268,-11.75,-1.571,5.5,0.2],[269.225,-10.6,0,2.45,0.2],[271.43,-10.5,0,1.96,0.2],[272.31,-10.225,-1.571,0.75,0.2],[272.31,-8.375,-1.571,0.75,0.2],[270.205,-8.1,3.142,4.41,0.2],[268,-9.517,1.571,1.3,0.2],[268,-14.069,1.571,0.463,0.2],[270.4,-11.25,-1.571,1.3,0.2],[274.502,-11.767,-1.57,1.533,-0.1],[332,-6.05,1.571,0.1,-0.1],[332,-7.95,1.571,0.1,-0.1],[331.9,-8.5,1.571,1,0.2],[332.54,-9.1,0,1.08,0.2],[335.415,-9.1,0,1.07,0.2],[332,-11.75,1.571,5.5,0.2],[332.1,-15,1.571,1,0.2],[329.795,-8.1,3.142,4.41,0.2],[327.69,-8.375,1.571,0.75,0.2],[327.69,-10.225,1.571,0.75,0.2],[328.57,-10.5,0,1.96,0.2],[330.775,-10.6,0,2.45,0.2],[332,-9.517,-1.571,1.3,0.2],[332,-14.069,-1.571,0.463,0.2],[329.6,-11.25,1.571,1.3,0.2],[325.499,-12,1.57,2,-0.1],[268,-30.7,-1.571,0.6,-0.1],[268,-28.3,-1.571,0.6,-0.1],[264.585,-31.1,0,1.07,0.2],[267.46,-31.1,0,1.08,0.2],[266.025,-39,0,3.95,0.2],[267.9,-37.25,-1.571,3.5,0.2],[268.35,-27.9,0,0.7,0.2],[270.15,-27.9,0,0.7,0.2],[267.9,-39.65,-1.571,1.3,0.2],[332,-28.3,1.571,0.6,-0.1],[332,-30.7,1.571,0.6,-0.1],[332.54,-31.1,0,1.08,0.2],[335.415,-31.1,0,1.07,0.2],[333.975,-39,0,3.95,0.2],[332.1,-37.25,1.571,3.5,0.2],[329.85,-27.9,0,0.7,0.2],[331.65,-27.9,0,0.7,0.2],[332.1,-39.65,1.571,1.3,0.2],[267.1,-46.892,-1.571,0.917,0.2],[332.9,-46.892,1.571,0.917,0.2],[269.35,-47.6,0.0,0.7,0.082,"wc"],[271.75,-47.6,0.0,1.3,0.082,"wc"],[272.6,-47.0,0.0,0.4,0.082,"wc"],[274.35,-47.0,0.0,0.3,0.082,"wc"],[273.5,-55.3,0.0,3.4,0.082,"wc"],[272.4,-47.3,1.5708,0.6,0.082,"wc"],[274.5,-47.15,1.5708,0.9,0.082,"wc"],[275.2,-51.45,1.5708,7.7,0.082,"wc"],[271.8,-54.95,1.5708,0.7,0.082,"wc"],[269.0,-51.1,1.5708,7.0,0.082,"wc"],[270.4,-54.6,0.0,2.8,0.082,"wc"],[330.65,-47.6,3.14159,0.7,0.082,"wc"],[328.25,-47.6,3.14159,1.3,0.082,"wc"],[327.4,-47.0,3.14159,0.4,0.082,"wc"],[325.65,-47.0,3.14159,0.3,0.082,"wc"],[326.5,-55.3,3.14159,3.4,0.082,"wc"],[327.6,-47.3,1.5708,0.6,0.082,"wc"],[325.5,-47.15,1.5708,0.9,0.082,"wc"],[324.8,-51.45,1.5708,7.7,0.082,"wc"],[328.2,-54.95,1.5708,0.7,0.082,"wc"],[331.0,-51.1,1.5708,7.0,0.082,"wc"],[329.6,-54.6,3.14159,2.8,0.082,"wc"],[267.45,-28.0,0,1.1,-0.1],[335.45,-28.0,0,1.1,-0.1],[268.125,-44.55,0.0,1.85,0.1],[269.05,-44.12,-1.5707963,0.86,0.1],[331.9,-44.55,0.0,1.8,0.1],[267.15,-47.6745,1.5707963,0.649,0.1],[267.15,-49.4295,1.5707963,1.061,0.1],[332.85,-47.457,1.5707963,0.214,0.1],[332.85,-48.562,1.5707963,0.196,0.1],[266.43,-49.985,-0.5220363,2.14581,0.1],[268.89,-49.395,-0.4636476,0.245967,0.1],[331.12309,-48.23063,0.2439128,0.25369,0.1],[333.86191,-48.91337,0.2446802,2.53158,0.1],[270.48,-18.945,1.570796,9.49,-0.1,"display197"],[329.52,-18.945,1.570796,9.49,-0.1,"display197"]],"doors":[[271.25,-31,3.142,1.8,"open"],[328.75,-31,3.142,1.8,"open"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"],[273.5,-47,3.142,1.4,"wc"],[270.4,-47.6,3.142,1.4,"wc"],[274.5,-45.8,-1.571,1.8,"open"],[279.2,-49.6,1.571,1.8,"fire"],[277.2,-47.6,3.142,1.8,"fire"],[277.2,-51.6,0,1.8,"ev"],[287.6,-47.6,0,3,"open"],[286.29,-53.325,-1.571,1.1,"ev"],[286.29,-56.875,-1.571,1.1,"ev"],[326.5,-47,3.142,1.4,"wc"],[329.6,-47.6,3.142,1.4,"wc"],[325.5,-45.8,1.571,1.8,"open"],[320.8,-49.6,-1.571,1.8,"fire"],[322.8,-47.6,3.142,1.8,"fire"],[322.8,-51.6,0,1.8,"ev"],[312.4,-47.6,0,3,"open"],[313.71,-53.325,1.571,1.1,"ev"],[313.71,-56.875,1.571,1.1,"ev"],[268,-7,-1.571,1.8,"fire"],[266.02,-9,0,1.8,"fire"],[272.41,-9.3,-1.571,1.1,"ev"],[270.5,-12.45,-1.571,1.1,"ev"],[274.5,-9.5,-1.57,3,"open"],[332,-7,1.571,1.8,"fire"],[333.98,-9,0,1.8,"fire"],[327.59,-9.3,1.571,1.1,"ev"],[329.5,-12.45,1.571,1.1,"ev"],[325.5,-9.5,1.57,3,"open"],[268,-29.5,-1.571,1.8,"fire"],[266.02,-31,0,1.8,"fire"],[269.25,-28,0,1.1,"ev"],[266.025,-41.6,3.142,1.8,"ev"],[274.5,-29.5,-1.571,3,"open"],[332,-29.5,1.571,1.8,"fire"],[333.98,-31,0,1.8,"fire"],[330.75,-28,0,1.1,"ev"],[333.975,-41.6,3.142,1.8,"ev"],[325.5,-29.5,1.571,3,"open"],[265.825,-44.6,0,1.1,"ev"],[334.175,-44.6,0,1.1,"ev"],[292.5,-45.7,-1.571,3,"open"],[307.5,-45.7,1.571,3,"open"],[266,-28,0,1.8,"open"],[334,-28,0,1.8,"open"],[271.79,-44.745,1.570796,0.9,"slide","wc197"],[268.07,-49.45,0,1.42,"open"],[331.94,-48.434,0.244,1.43,"open"]],"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.31,70.38],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,24.77],[75.98,23.4],[59.98,23.4],[60,24.34],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,24.65],[20.02,23.4],[4.01,23.4],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]]],"access18":[[6,[274.76,-42.5,1.571,1.8,"card"],[274.854,-42.97,2.3833371439494613,1.250625443528168,"card"]],[8,[325.24,-42.5,3.142,1.8,"card"],[325.1465,-42.9685,0.7605445249918424,1.2519656544810125,"card"]],[7,[267.98,-47.6,3.142,1.8,"card"],[268.13,-47.6,3.141592653589793,1.66,"card"]],[9,[332.02,-47.6,3.142,1.8,"card"],[332.1,-47.6,3.141592653589793,1.12,"card"]],[5,[333.04,-48.71,-2.897,1.8,"card"],[332.1,-48.475,-2.897,1.16,"open"]],[3,[335.95,-16.31,-1.571,1.8,"fire"],null],[2,[264.05,-16.31,1.571,1.8,"fire"],null]],"safety18":[[268.0009,-31.8169,1.571,0,25],[331.9991,-31.8169,-1.571,0,42],[289.255,-51.55,0.0,0,81],[272.065,-10.6,3.141593,1,140],[327.935,-10.6,3.141593,1,158],[308.345,-51.55,0.0,0,112],[273.976,-43.721,3.141593,1,52],[328.0314,-44.6,3.141593,1,63],[275.2,-56.1017,-1.571,0,22],[324.8,-56.0984,1.571,0,45],[267.99924,-26.95002,-1.571,0,29],[332.00076,-26.95002,1.571,0,38],[267.2002,-44.945,1.571,0,51],[331.2036,-41.8,3.141593,0,41],[283.0999,-57.4996,4.712593,1,90],[316.9001,-57.4996,1.570593,1,125]],"plan197":{"customerDoors":[["문구",266,-28,0,1.8,"open"],["반려동물 2",334,-28,0,1.8,"open"],["율솔마루",268.07,-49.45,0,1.42,"open"],["페이지뜰",274.5,-35.95,1.570796,1.8,"open"],["꼬리구름 펫라운지",325.5,-35.95,-1.570796,1.8,"open"],["포옹정원",332.1,-48.475,-2.897,0,"open"]],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[9.115,61.84,11.79,63.65],"door":[11.79,62.745,"E",0.9],"automatic":true,"wheelchair":true,"baby":true}],"heads":[],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":false},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":false}],"shutters":[{"id":"ESC-W","closed":true,"line":[[10.5,31],[10.5,46],[14.5,46],[14.5,31]]},{"id":"ESC-E","closed":true,"line":[[69.5,46],[69.5,31],[65.5,31],[65.5,46]]},{"id":"ATRIUM-E","closed":false,"line":[[59.98,23.4],[60,24.34],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69]]},{"id":"ATRIUM-W","closed":false,"line":[[20.02,23.4],[20,24.65],[20,56.08],[20.04,57],[20.25,57.9],[20.67,58.72],[21.26,59.43],[22.01,59.98],[22.85,60.34],[24.67,60.7],[29.24,61.36],[32.5,61.69]]}],"north197":[[268.07,-49.45,0,1.42,"open"],[331.94,-48.434,0.244,1.43,"open"]],"frontage":[{"id":"10F-01","name":"율솔마루","face":[268.07,-49.45,0,1.42],"entry":[268.07,-49.45,0,1.42,"open"],"kind":"기존 주 출입구"},{"id":"10F-02","name":"페이지뜰","face":[274.5,-35.95,1.570796,2.51],"entry":[274.5,-35.95,1.570796,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"10F-03","name":"소담필결","face":[274.5,-29.5,1.5707963267948966,1.78],"entry":[274.5,-29.5,-1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[266,-28,0,1.8,"open"],"frontRoute198":[[274.5,-29.5],[268,-29.5],[266,-29.5],[266,-28]],"shared":true},{"id":"10F-04","name":"보리꼬순","face":[325.5,-29.5,-1.5707963267948966,1.78],"entry":[325.5,-29.5,1.571,3,"open"],"kind":"가운데 복도 주 입구 · 북측 공유 통로","innerDoor":[334,-28,0,1.8,"open"],"frontRoute198":[[325.5,-29.5],[332,-29.5],[334,-29.5],[334,-28]],"shared":true},{"id":"10F-05","name":"꼬리구름 펫라운지","face":[325.5,-35.95,-1.570796,2.51],"entry":[325.5,-35.95,-1.570796,1.8,"open","front197"],"kind":"복도에 열린 면 · 가운데 주 출입축"},{"id":"10F-06","name":"포옹정원","face":[331.94,-48.434,0.244,1.43],"entry":[331.94,-48.434,0.244,1.43,"open"],"kind":"복도 쪽 실제 개구부 1.43m"}],"sealed":[{"name":"취미·악기","polygon":[[9.0,72.72639],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]},{"name":"반려동물 카페","polygon":[[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.0,72.72219],[71.0,72.6],[68.2,72.6],[68.2,73.3],[64.8,73.3],[64.8,75.35],[64.76,75.36],[65.67,75.21],[66.57,74.99]]}]}},
{"h":47.3,"rise":4.2,"name":"로비 · 대기 라운지","zones":[["culture","손님 대기 라운지(서)",[[[8,57],[20,57],[20,49],[8,49]]]],["culture","매점 창가 좌석(서)",[[[4.57,66.28],[4.87,67.16],[5.24,68.0],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.0,75.13],[14.0,63.4],[7.325,63.4],[7.325,65.475],[4.3529213,65.475]],[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]]],["culture","손님 대기 라운지(동)",[[[60,49],[60,57],[72,57],[72,49]]]],["culture","매점 창가 좌석(동)",[[[66.0,75.13],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.31,70.38],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.6517416,65.475],[72.675,65.475],[72.675,63.4],[66.0,63.4]],[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]]],["lobby","매점 로비(서)",[[[4.05,34],[7.62,34],[7.62,36.4],[10.5,36.4],[10.5,40],[4.05,40]]]],["wc","화장실(남·여, 서)",[[[4.05,30],[7.62,30],[7.62,32.4],[10.5,32.4],[10.5,36.4],[7.62,36.4],[7.62,34],[4.05,34]]]],["queue","대기",[[[8,46],[8,41.59],[10.5,41.59],[10.5,40],[4.05,40],[4.05,46]]]],["lobby","대기 라운지(동)",[[[75.95,40],[69.5,40],[69.5,36.4],[72.38,36.4],[72.38,34],[75.95,34]]]],["wc","화장실(남·여, 동)",[[[75.95,34],[72.38,34],[72.38,36.4],[69.5,36.4],[69.5,32.4],[72.38,32.4],[72.38,30],[75.95,30]]]],["queue","대기",[[[75.95,40],[69.5,40],[69.5,41.59],[72,41.59],[72,46],[75.95,46]]]]],"cores":[["stair","A","계단",[[19.2,65.6],[19.2,73.6],[23.2,73.6],[23.2,65.6]]],["vest","A","부속실",[[15.2,69.6],[19.2,69.6],[19.2,65.6],[15.2,65.6]]],["ev","A","비상용 EV",[[19.2,72.2],[19.2,69.6],[15.2,69.6],[15.2,72.2]]],["ev","A","고객 EV 1",[[23.2,69.55],[23.2,73.1],[26.29,73.1],[26.29,69.55]]],["ev","A","고객 EV 2",[[23.2,73.1],[23.2,76.65],[26.29,76.65],[26.29,73.1]]],["ev","A","고객 EV 3",[[32,73.1],[32,69.55],[28.91,69.55],[28.91,73.1]]],["ev","A","고객 EV 4",[[32,73.1],[28.91,73.1],[28.91,76.65],[32,76.65]]],["stair","B","계단",[[60.8,73.6],[60.8,65.6],[56.8,65.6],[56.8,73.6]]],["vest","B","부속실",[[64.8,65.6],[60.8,65.6],[60.8,69.6],[64.8,69.6]]],["ev","B","비상용 EV",[[60.8,69.6],[60.8,72.2],[64.8,72.2],[64.8,69.6]]],["ev","B","고객 EV 1",[[56.8,73.1],[56.8,69.55],[53.71,69.55],[53.71,73.1]]],["ev","B","고객 EV 2",[[56.8,76.65],[56.8,73.1],[53.71,73.1],[53.71,76.65]]],["ev","B","고객 EV 3",[[48,69.55],[48,73.1],[51.09,73.1],[51.09,69.55]]],["ev","B","고객 EV 4",[[48,76.65],[51.09,76.65],[51.09,73.1],[48,73.1]]],["vest","W2","부속실",[[8,49],[8,46],[4.05,46],[4.05,49]]],["stair","W2","계단",[[8,49],[4.05,49],[4.05,57],[8,57]]],["ev","W2","고객 EV",[[8,41.59],[8,46],[10.5,46],[10.5,41.59]]],["ev","W2","화물 EV",[[4.05,59.6],[8,59.6],[8,57],[4.05,57]]],["vest","E2","부속실",[[72,49],[75.95,49],[75.95,46],[72,46]]],["stair","E2","계단",[[75.95,57],[75.95,49],[72,49],[72,57]]],["ev","E2","고객 EV",[[72,41.59],[69.5,41.59],[69.5,46],[72,46]]],["ev","E2","화물 EV",[[72,57],[72,59.6],[75.95,59.6],[75.95,57]]],["esc","ESC-W","에스컬레이터",[[10.5,31],[10.5,46],[14.5,46],[14.5,31]]],["esc","ESC-E","에스컬레이터",[[69.5,31],[65.5,31],[65.5,46],[69.5,46]]],["wc","W","장애인·가족 겸용 화장실",[[4.365,35.74],[6.265,35.74],[6.265,38.43],[4.365,38.43]]],["shaft","OH-1W","서측 W2·E2 고객 EV 승강로 상부",[[7.75,30.0],[10.5,30.0],[10.5,32.38],[7.75,32.38]]],["shaft","OH-1E","동측 W2·E2 고객 EV 승강로 상부",[[69.5,30.0],[72.25,30.0],[72.25,32.38],[69.5,32.38]]],["shaft","OH-2W","서측 W3·E3 직원 EV 승강로 상부",[[4.325,62.475],[7.325,62.475],[7.325,65.475],[4.325,65.475]]],["shaft","OH-2E","동측 W3·E3 직원 EV 승강로 상부",[[72.675,62.475],[75.675,62.475],[75.675,65.475],[72.675,65.475]]],["shaft","PS-W","배관 샤프트",[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]],["shaft","DS-W","설비 샤프트",[[15.6,72.36],[16.46,72.36],[16.46,73.26],[15.6,73.26]]],["shaft","PS-E","배관 샤프트",[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]],["shaft","DS-E","설비 샤프트",[[63.54,72.36],[64.4,72.36],[64.4,73.26],[63.54,73.26]]]],"edges":[[280,-41.362,1.571,0.324,-0.1],[267.755,-45.4,0,0.73,-0.1],[270.76,-45.4,0,1.68,-0.1],[273.701,-45.4,0,0.602,-0.1],[275.65,-47.6,0,1.3,-0.1],[278.55,-47.6,0,0.9,-0.1],[281,-47.7,0,4,0.2],[284.55,-47.6,0,3.1,-0.1],[290.55,-47.6,0,2.9,-0.1],[309.45,-47.6,0,2.9,-0.1],[315.2,-47.6,0,2.6,-0.1],[318.5,-47.7,0,4,0.2],[321.2,-47.6,0,1.4,-0.1],[324.1,-47.6,0,0.8,-0.1],[326.299,-45.4,0,0.602,-0.1],[329.235,-45.4,0,1.67,-0.1],[332.24,-45.4,0,0.74,-0.1],[320,-41.392,-1.571,0.384,-0.1],[320.925,-31,0,1.85,-0.1],[324.575,-31,0,1.85,-0.1],[275.425,-31,0,1.85,-0.1],[279.075,-31,0,1.85,-0.1],[272.975,-39.0,0,9.95,-0.1],[271.25,-31,3.142,6.5,-0.1],[267.9,-35,1.571,8,0.2],[320.125,-39.0,0,0.25,-0.1],[332.1,-35,-1.571,8,0.2],[328.75,-31,3.142,6.5,-0.1],[268.1,-25.795,-1.571,4.41,0.2],[269.25,-23.69,0,2.5,0.2],[264.585,-28,0,1.07,-0.1],[267.46,-28,0,1.08,-0.1],[330.75,-23.69,0,2.5,0.2],[331.9,-25.795,1.571,4.41,0.2],[332.54,-28,0,1.08,-0.1],[335.415,-28,0,1.07,-0.1],[279.3,-48.15,1.571,1.1,0.2],[279.3,-51.05,1.571,1.1,0.2],[279.2,-53.6,1.571,4,0.2],[281.2,-55.6,0,4,0.2],[283.2,-53.6,-1.571,4,0.2],[283.1,-49.6,-1.571,4,0.2],[281.2,-47.7,3.142,4,0.2],[275.75,-51.7,0,1.1,0.2],[278.65,-51.7,0,1.1,0.2],[278.65,-47.6,3.142,1.1,-0.1],[275.75,-47.6,3.142,1.1,-0.1],[279.2,-53.117,-1.571,1.3,0.2],[277.2,-54.2,0,4,0.2],[284.745,-51.65,0,3.09,0.2],[286.19,-52.163,1.571,1.225,0.2],[286.19,-55.1,1.571,2.45,0.2],[286.19,-58.038,1.571,1.225,0.2],[287.6,-58.75,0,2.62,0.2],[289.01,-55.1,-1.571,7.1,0.2],[290.455,-51.65,0,3.09,0.2],[284.178,-47.6,3.142,1.956,-0.1],[283.2,-53.103,1.571,1.331,0.2],[284.745,-55.1,0,3.09,0.2],[286.19,-54.488,-1.571,1.225,0.2],[283.2,-57.097,1.571,3.106,0.2],[286.19,-55.712,-1.571,1.225,0.2],[289.01,-54.434,1.571,1.331,0.2],[290.455,-55.1,0,3.09,0.2],[289.01,-55.766,1.571,1.331,0.2],[290.455,-58.65,0,3.09,0.2],[289.8,-58.65,3.142,1.467,0.2],[285.47825,-58.65003,3.142,1.6235,0.2],[320.8,-53.6,-1.571,4,0.2],[320.7,-51.05,-1.571,1.1,0.2],[320.7,-48.15,-1.571,1.1,0.2],[318.8,-47.7,3.142,4,0.2],[316.9,-49.6,1.571,4,0.2],[316.8,-53.6,1.571,4,0.2],[318.8,-55.6,0,4,0.2],[324.25,-47.6,3.142,1.1,-0.1],[321.35,-47.6,3.142,1.1,-0.1],[321.35,-51.7,0,1.1,0.2],[324.25,-51.7,0,1.1,0.2],[320.8,-53.117,1.571,1.3,0.2],[322.8,-54.2,0,4,0.2],[313.81,-58.038,-1.571,1.225,0.2],[313.81,-55.1,-1.571,2.45,0.2],[313.81,-52.163,-1.571,1.225,0.2],[315.255,-51.65,0,3.09,0.2],[315.822,-47.6,3.142,1.956,-0.1],[309.545,-51.65,0,3.09,0.2],[310.99,-55.1,1.571,7.1,0.2],[312.4,-58.75,0,2.62,0.2],[316.8,-53.103,-1.571,1.331,0.2],[313.81,-54.488,1.571,1.225,0.2],[315.255,-55.1,0,3.09,0.2],[316.8,-57.097,-1.571,3.106,0.2],[313.81,-55.712,1.571,1.225,0.2],[314.593,-58.65,0,1.766,0.2],[309.545,-55.1,0,3.09,0.2],[310.99,-54.434,-1.571,1.331,0.2],[309.545,-58.65,0,3.09,0.2],[310.99,-55.766,-1.571,1.331,0.2],[314.6,-58.65,3.142,1.467,0.2],[310.2,-58.65,3.142,1.467,0.2],[268,-30.7,-1.571,0.6,-0.1],[268,-28.3,-1.571,0.6,-0.1],[264.585,-31.1,0,1.07,0.2],[267.46,-31.1,0,1.08,0.2],[266.025,-39,0,3.95,0.2],[268.35,-27.9,0,0.7,0.2],[270.15,-27.9,0,0.7,0.2],[267.9,-41.4,-1.571,0.4,0.2],[267.9,-39.2,-1.571,0.4,0.2],[332.54,-31.1,0,1.08,0.2],[335.415,-31.1,0,1.07,0.2],[332,-28.3,1.571,0.6,-0.1],[332,-30.7,1.571,0.6,-0.1],[333.975,-39,0,3.95,0.2],[329.85,-27.9,0,0.7,0.2],[331.65,-27.9,0,0.7,0.2],[332.1,-39.2,1.571,0.4,0.2],[332.1,-41.4,1.571,0.4,0.2],[264.15,-16.0,0.0,0.2,0.082,"wc"],[266.635,-16,0,1.97,0.082,"wc"],[269.86,-18.4,0,1.28,0.082,"wc"],[264.05,-14.0,1.5708,4.0,0.082,"wc"],[270.5,-16.4,1.570796,4,0.082,"wc"],[267.275,-12,0,6.45,0.082,"wc"],[335.85,-16.0,3.14159,0.2,0.082,"wc"],[333.365,-16,0,1.97,0.082,"wc"],[330.14,-18.4,0,1.28,0.082,"wc"],[335.95,-14.0,1.5708,4.0,0.082,"wc"],[329.5,-16.4,1.570796,4,0.082,"wc"],[332.725,-12,0,6.45,0.082,"wc"],[267.72,-18.4,0,0.2,0.082,"wc"],[267.685,-14.4,0,0.13,0.082,"wc"],[332.28,-18.4,0,0.2,0.082,"wc"],[332.315,-14.4,0,0.13,0.082,"wc"],[279.875,-39.0,0,0.25,-0.1],[327.025,-39.0,0,9.95,-0.1]],"doors":[[277.25,-31,0,1.8,"open"],[269.02,-45.4,0,1.8,"open"],[272.5,-45.4,0,1.8,"open"],[322.75,-31,0,1.8,"open"],[330.97,-45.4,0,1.8,"open"],[327.5,-45.4,0,1.8,"open"],[266.02,-28,0,1.8,"fire"],[333.98,-28,0,1.8,"fire"],[279.2,-49.6,1.571,1.8,"fire"],[277.2,-47.6,3.142,1.8,"fire"],[277.2,-51.6,0,1.8,"ev"],[287.6,-47.6,0,3,"open"],[286.29,-53.325,-1.571,1.1,"ev"],[286.29,-56.875,-1.571,1.1,"ev"],[320.8,-49.6,-1.571,1.8,"fire"],[322.8,-47.6,3.142,1.8,"fire"],[322.8,-51.6,0,1.8,"ev"],[312.4,-47.6,0,3,"open"],[313.71,-53.325,1.571,1.1,"ev"],[313.71,-56.875,1.571,1.1,"ev"],[268,-29.5,-1.571,1.8,"fire"],[266.02,-31,0,1.8,"fire"],[269.25,-28,0,1.1,"ev"],[268,-40.3,-1.571,1.8,"ev"],[274.5,-29.5,1.571,3,"open"],[332,-29.5,1.571,1.8,"fire"],[333.98,-31,0,1.8,"fire"],[330.75,-28,0,1.1,"ev"],[332,-40.3,1.571,1.8,"ev"],[325.5,-29.5,-1.571,3,"open"],[292.5,-45.7,-1.571,3,"open"],[307.5,-45.7,1.571,3,"open"],[264.95,-16,0,1.4,"wc"],[268.52,-18.4,0,1.4,"wc"],[335.05,-16,0,1.4,"wc"],[331.48,-18.4,0,1.4,"wc"],[265.315,-17.74,0,0.9,"slide","wc197"],[278.85,-39.0,0,1.8,"open"],[321.15,-39.0,0,1.8,"open"]],"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,30],[60,30],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,30],[4,30],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]]],"access18":[[33,[320,-40.3,1.571,1.8,"open"],null],[27,[280,-40.3,-1.571,1.8,"open"],null],[5,[320,-38.16,1.571,1.8,"open"],null]],"safety18":[[308.345,-51.55,0.0,1,86],[279.8179,-47.6,0.0,0,6],[319.9822,-47.6005,6.283593,0,71],[268.0002,-26.725,-1.571,0,28],[332.0,-25.795,1.571,1,33],[268.0005,-32.7156,1.571,0,24],[331.9995,-32.7156,-1.571,0,26],[320.2447,-26.0595,1.571171,0,-2],[272.4784,-12.25,3.141593,1,-2],[276.0179,-54.3,3.141593,1,48],[323.9821,-54.3,3.141593,1,80],[321.3019,-12.25,3.141593,0,-2]],"plan197":{"customerDoors":[["손님 대기 라운지(서)",277.25,-31,0,1.8,"open"],["매점 창가 좌석(서)",269.02,-45.4,0,1.8,"open"],["손님 대기 라운지(동)",322.75,-31,0,1.8,"open"],["매점 창가 좌석(동)",330.97,-45.4,0,1.8,"open"],["라운지 북단 통로",278.85,-39.0,0,1.8,"open"],["라운지 북단 통로",321.15,-39.0,0,1.8,"open"]],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[4.365,35.74,6.265,38.43],"door":[5.315,35.74,"S",0.9],"automatic":true,"wheelchair":true,"baby":true}],"heads":[{"name":"서측 W2·E2 고객 EV","centre":[9.25,30.45],"exclusion":[7.75,28.95,10.75,31.95],"built":[7.75,30.0,10.5,32.38]},{"name":"동측 W2·E2 고객 EV","centre":[70.75,30.45],"exclusion":[69.25,28.95,72.25,31.95],"built":[69.5,30.0,72.25,32.38]},{"name":"서측 W3·E3 직원 EV","centre":[5.825,63.975],"exclusion":[4.325,62.475,7.325,65.475],"built":[4.325,62.475,7.325,65.475]},{"name":"동측 W3·E3 직원 EV","centre":[74.175,63.975],"exclusion":[72.675,62.475,75.675,65.475],"built":[72.675,62.475,75.675,65.475]}],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":false},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":false}],"shutters":[{"id":"ESC-W","closed":true,"line":[[10.5,31],[10.5,46],[14.5,46],[14.5,31]]},{"id":"ESC-E","closed":true,"line":[[69.5,31],[65.5,31],[65.5,46],[69.5,46]]},{"id":"ATRIUM-E","closed":false,"line":[[60,30],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69]]},{"id":"ATRIUM-W","closed":false,"line":[[20,30],[20,56.08],[20.04,57],[20.25,57.9],[20.67,58.72],[21.26,59.43],[22.01,59.98],[22.85,60.34],[24.67,60.7],[29.24,61.36],[32.5,61.69]]}],"frontage":[{"id":"11F-01","name":"매점","face":[268.397,-20.548,0,1.864],"entry":null,"kind":"매점 · 안내대 앞 개방"},{"id":"11F-02","name":"매점","face":[331.603,-20.548,0,1.864],"entry":null,"kind":"매점 · 안내대 앞 개방"}]}},
{"h":51.5,"rise":4.2,"name":"상부 개방부 · 기계실","zones":[["void","",[[[8,57],[20,57],[20,49],[8,49]]]],["void","",[[[4.04,63.4],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14,75.13],[14,63.4]]]],["void","",[[[60,49],[60,57],[72,57],[72,49]]]],["void","",[[[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.31,70.38],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.95,63.4],[66,63.4],[66,75.13],[66.57,74.99]]]],["mech","기계실(서)",[[[4,36.5],[4,46],[8,46],[8,41.59],[10.5,41.59],[10.5,46],[14.5,46],[14.5,36.5]]]],["mech","기계실(동)",[[[76,46],[76,36.5],[65.5,36.5],[65.5,46],[69.5,46],[69.5,41.59],[72,41.59],[72,46]]]]],"cores":[["stair","A","계단",[[19.2,65.6],[19.2,73.6],[23.2,73.6],[23.2,65.6]]],["vest","A","부속실",[[15.2,69.6],[19.2,69.6],[19.2,65.6],[15.2,65.6]]],["ev","A","비상용 EV",[[19.2,72.2],[19.2,69.6],[15.2,69.6],[15.2,72.2]]],["ev","A","고객 EV 1",[[23.2,69.55],[23.2,73.1],[26.29,73.1],[26.29,69.55]]],["ev","A","고객 EV 2",[[23.2,73.1],[23.2,76.65],[26.29,76.65],[26.29,73.1]]],["ev","A","고객 EV 3",[[32,73.1],[32,69.55],[28.91,69.55],[28.91,73.1]]],["ev","A","고객 EV 4",[[32,73.1],[28.91,73.1],[28.91,76.65],[32,76.65]]],["stair","B","계단",[[60.8,73.6],[60.8,65.6],[56.8,65.6],[56.8,73.6]]],["vest","B","부속실",[[64.8,65.6],[60.8,65.6],[60.8,69.6],[64.8,69.6]]],["ev","B","비상용 EV",[[60.8,69.6],[60.8,72.2],[64.8,72.2],[64.8,69.6]]],["ev","B","고객 EV 1",[[56.8,73.1],[56.8,69.55],[53.71,69.55],[53.71,73.1]]],["ev","B","고객 EV 2",[[56.8,76.65],[56.8,73.1],[53.71,73.1],[53.71,76.65]]],["ev","B","고객 EV 3",[[48,69.55],[48,73.1],[51.09,73.1],[51.09,69.55]]],["ev","B","고객 EV 4",[[48,76.65],[51.09,76.65],[51.09,73.1],[48,73.1]]],["vest","W2","부속실",[[8,49],[8,46],[4.05,46],[4.05,49]]],["stair","W2","계단",[[8,49],[4.05,49],[4.05,57],[8,57]]],["ev","W2","고객 EV",[[8,41.59],[8,46],[10.5,46],[10.5,41.59]]],["ev","W2","화물 EV",[[4.05,59.6],[8,59.6],[8,57],[4.05,57]]],["vest","E2","부속실",[[72,49],[75.95,49],[75.95,46],[72,46]]],["stair","E2","계단",[[75.95,57],[75.95,49],[72,49],[72,57]]],["ev","E2","고객 EV",[[72,41.59],[69.5,41.59],[69.5,46],[72,46]]],["ev","E2","화물 EV",[[72,57],[72,59.6],[75.95,59.6],[75.95,57]]],["wc","W","장애인·가족 겸용 화장실",[[15.55,36.94],[18.09,36.94],[18.09,39.48],[15.55,39.48]]],["shaft","PS-W","배관 샤프트",[[10.0,72.6],[10.6,72.6],[10.6,73.2],[10.0,73.2]]],["shaft","DS-W","설비 샤프트",[[15.6,72.36],[16.46,72.36],[16.46,73.26],[15.6,73.26]]],["shaft","PS-E","배관 샤프트",[[69.4,72.6],[70.0,72.6],[70.0,73.2],[69.4,73.2]]],["shaft","DS-E","설비 샤프트",[[63.54,72.36],[64.4,72.36],[64.4,73.26],[63.54,73.26]]]],"edges":[[309.551,-47.6,0,2.697,-0.1],[315.252,-47.6,0,2.704,-0.1],[318.581,-47.7,0,3.954,0.2],[321.229,-47.6,0,1.342,-0.1],[324.106,-47.6,0,0.812,-0.1],[328.034,-45.4,0,4.072,-0.1],[333.91,-45.4,0,4.08,-0.1],[320,-41.392,-1.571,0.384,-0.1],[320.925,-31,0,1.85,-0.1],[324.575,-31,0,1.85,-0.1],[325.6,-26.075,-1.571,3.85,0.2],[325.6,-20.425,-1.571,3.85,0.2],[280,-41.362,1.571,0.324,-0.1],[266.08,-45.4,0,4.08,-0.1],[271.961,-45.4,0,4.082,-0.1],[275.894,-47.6,0,0.812,-0.1],[278.771,-47.6,0,1.342,-0.1],[281.419,-47.7,0,3.954,0.2],[284.748,-47.6,0,2.704,-0.1],[290.449,-47.6,0,2.697,-0.1],[274.4,-20.425,1.571,3.85,0.2],[274.4,-26.075,1.571,3.85,0.2],[275.425,-31,0,1.85,-0.1],[279.075,-31,0,1.85,-0.1],[274,-39,0,12,-0.1],[271.25,-31,3.142,6.5,-0.1],[267.9,-35,1.571,8,0.2],[326,-39,0,12,-0.1],[332.1,-35,-1.571,8,0.2],[328.75,-31,3.142,6.5,-0.1],[264.555,-27.9,0,1.11,0.2],[267.455,-27.9,0,1.09,0.2],[268.1,-25.795,-1.571,4.41,0.2],[269.25,-23.69,0,2.5,0.2],[270.4,-25.795,1.571,4.41,0.2],[271.05,-27.9,0,1.1,0.2],[273.95,-27.9,0,1.1,0.2],[326.05,-27.9,0,1.1,0.2],[328.95,-27.9,0,1.1,0.2],[329.6,-25.795,-1.571,4.41,0.2],[330.75,-23.69,0,2.5,0.2],[331.9,-25.795,1.571,4.41,0.2],[332.545,-27.9,0,1.09,0.2],[335.445,-27.9,0,1.11,0.2],[279.3,-48.15,1.571,1.1,0.2],[279.3,-51.05,1.571,1.1,0.2],[279.2,-53.6,1.571,4,0.2],[281.2,-55.6,0,4,0.2],[283.2,-53.6,-1.571,4,0.2],[283.1,-49.6,-1.571,4,0.2],[281.2,-47.7,3.142,4,0.2],[275.75,-51.7,0,1.1,0.2],[278.65,-51.7,0,1.1,0.2],[278.65,-47.6,3.142,1.1,-0.1],[275.75,-47.6,3.142,1.1,-0.1],[279.2,-53.117,-1.571,1.3,0.2],[277.2,-54.2,0,4,0.2],[284.745,-51.65,0,3.09,0.2],[286.19,-52.163,1.571,1.225,0.2],[286.19,-55.1,1.571,2.45,0.2],[286.19,-58.038,1.571,1.225,0.2],[287.6,-58.75,0,2.62,0.2],[289.01,-55.1,-1.571,7.1,0.2],[290.455,-51.65,0,3.09,0.2],[290.55,-47.6,3.142,2.9,-0.1],[284.65,-47.6,3.142,2.9,-0.1],[283.2,-53.103,1.571,1.331,0.2],[284.745,-55.1,0,3.09,0.2],[286.19,-54.488,-1.571,1.225,0.2],[283.2,-57.097,1.571,3.106,0.2],[286.19,-55.712,-1.571,1.225,0.2],[289.01,-54.434,1.571,1.331,0.2],[290.455,-55.1,0,3.09,0.2],[289.01,-55.766,1.571,1.331,0.2],[290.455,-58.65,0,3.09,0.2],[289.8,-58.65,3.142,1.467,0.2],[285.47825,-58.65003,3.142,1.6235,0.2],[320.8,-53.6,-1.571,4,0.2],[320.7,-51.05,-1.571,1.1,0.2],[320.7,-48.15,-1.571,1.1,0.2],[318.8,-47.7,3.142,4,0.2],[316.9,-49.6,1.571,4,0.2],[316.8,-53.6,1.571,4,0.2],[318.8,-55.6,0,4,0.2],[324.25,-47.6,3.142,1.1,-0.1],[321.35,-47.6,3.142,1.1,-0.1],[321.35,-51.7,0,1.1,0.2],[324.25,-51.7,0,1.1,0.2],[320.8,-53.117,1.571,1.3,0.2],[322.8,-54.2,0,4,0.2],[313.81,-58.038,-1.571,1.225,0.2],[313.81,-55.1,-1.571,2.45,0.2],[313.81,-52.163,-1.571,1.225,0.2],[315.255,-51.65,0,3.09,0.2],[315.35,-47.6,3.142,2.9,-0.1],[309.45,-47.6,3.142,2.9,-0.1],[309.545,-51.65,0,3.09,0.2],[310.99,-55.1,1.571,7.1,0.2],[312.4,-58.75,0,2.62,0.2],[316.8,-53.103,-1.571,1.331,0.2],[313.81,-54.488,1.571,1.225,0.2],[315.255,-55.1,0,3.09,0.2],[316.8,-57.097,-1.571,3.106,0.2],[313.81,-55.712,1.571,1.225,0.2],[314.593,-58.65,0,1.766,0.2],[309.545,-55.1,0,3.09,0.2],[310.99,-54.434,-1.571,1.331,0.2],[309.545,-58.65,0,3.09,0.2],[310.99,-55.766,-1.571,1.331,0.2],[314.6,-58.65,3.142,1.467,0.2],[310.2,-58.65,3.142,1.467,0.2],[268,-30.7,-1.571,0.6,-0.1],[268,-28.3,-1.571,0.6,-0.1],[264.585,-31.1,0,1.07,0.2],[267.46,-31.1,0,1.08,0.2],[266.025,-39,0,3.95,0.2],[268.35,-27.9,0,0.7,0.2],[270.15,-27.9,0,0.7,0.2],[267.9,-41.4,-1.571,0.4,0.2],[267.9,-39.2,-1.571,0.4,0.2],[332.54,-31.1,0,1.08,0.2],[335.415,-31.1,0,1.07,0.2],[332,-28.3,1.571,0.6,-0.1],[332,-30.7,1.571,0.6,-0.1],[333.975,-39,0,3.95,0.2],[329.85,-27.9,0,0.7,0.2],[331.65,-27.9,0,0.7,0.2],[332.1,-39.2,1.571,0.4,0.2],[332.1,-41.4,1.571,0.4,0.2],[330.97,-45.4,0,1.812,-0.1,"voidrail18"],[322.75,-31,0,1.812,-0.1,"voidrail18"],[269.02,-45.4,0,1.812,-0.1,"voidrail18"],[277.25,-31,0,1.812,-0.1,"voidrail18"]],"doors":[[274.5,-23.25,1.571,1.8,"card"],[266.01,-28,0,1.8,"card"],[272.5,-28,0,1.8,"card"],[325.5,-23.25,-1.571,1.8,"card"],[333.99,-28,0,1.8,"card"],[327.5,-28,0,1.8,"card"],[279.2,-49.6,1.571,1.8,"fire"],[277.2,-47.6,3.142,1.8,"fire"],[277.2,-51.6,0,1.8,"ev"],[287.6,-47.6,3.142,3,"open"],[286.29,-53.325,-1.571,1.1,"ev"],[286.29,-56.875,-1.571,1.1,"ev"],[320.8,-49.6,-1.571,1.8,"fire"],[322.8,-47.6,3.142,1.8,"fire"],[322.8,-51.6,0,1.8,"ev"],[312.4,-47.6,3.142,3,"open"],[313.71,-53.325,1.571,1.1,"ev"],[313.71,-56.875,1.571,1.1,"ev"],[268,-29.5,-1.571,1.8,"fire"],[266.02,-31,0,1.8,"fire"],[269.25,-28,0,1.1,"ev"],[268,-40.3,-1.571,1.8,"ev"],[274.5,-29.5,1.571,3,"open"],[332,-29.5,1.571,1.8,"fire"],[333.98,-31,0,1.8,"fire"],[330.75,-28,0,1.1,"ev"],[332,-40.3,1.571,1.8,"ev"],[325.5,-29.5,-1.571,3,"open"],[276.82,-21.48,3.141592653589793,1.04,"slide","wc197"]],"plate":[[[49.22,77.61],[51.06,77.43],[53.81,77.1],[56.56,76.71],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,36.5],[60,36.5],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.98,61.21],[49.23,61.53],[46.72,61.74],[46.72,77.79]],[[32,61.65],[28.32,61.24],[26.49,60.98],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,36.5],[4,36.5],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[30.76,77.6],[33.28,77.79],[33.28,61.75]]],"bridges":[],"access18":[[3,[330.97,-45.4,0,1.8,"open"],null],[2,[322.75,-31,0,1.8,"open"],null],[1,[269.02,-45.4,0,1.8,"open"],null],[0,[277.25,-31,0,1.8,"open"],null],[32,[320,-40.3,1.571,1.8,"open"],null],[26,[280,-40.3,-1.571,1.8,"open"],null]],"safety18":[[280.0179,-47.5995,6.283593,0,50],[319.9822,-47.6005,6.283593,1,80],[309.295,-51.549,0,0,96],[270.5003,-24.4,1.571,1,34],[329.4997,-24.4,-1.571,1,39],[290.705,-51.549,0,1,63],[323.5093,-54.3,3.141593,0,89],[276.0179,-54.3,3.141593,0,56]],"plan197":{"customerDoors":[],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[15.55,36.94,18.09,39.48],"door":[16.82,39.48,"N",1.04],"automatic":true,"wheelchair":true,"baby":true}],"heads":[],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":false},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":false},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":false}],"shutters":[],"frontage":[]}},
{"h":55.7,"rise":4.2,"name":"문화층 · 문화홀 · 문화센터","zones":[["culture","문화홀(약 150석)",[[[46.46,77.81],[48,77.69],[48,65.6],[32,65.6],[32,77.7],[35.37,77.9],[37.22,77.97],[39.99,78],[42.76,77.97]]]],["culture","강좌실 1",[[[15.09,59.79],[15,59.51],[15,59.6],[11.71,59.6],[4,61.4],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9,72.73],[9,62.6],[14.5,62.6],[14.5,60.5],[15.4,60.5]]]],["culture","강좌실 2",[[[14.5,46.7],[4,46.7],[4,59.6],[4.05,59.6],[4.05,57],[14.53,57],[14.55,57.24],[14.5,56.08]]]],["culture","요리 교실",[[[4,42.05],[4,46.7],[14.5,46.7],[14.5,42.05]],[[7.75,42.295],[10.75,42.295],[10.75,45.295],[7.75,45.295]],[[7.75,42.05],[10.75,42.05],[10.75,45.295],[7.75,45.295]]]],["culture","강좌실 4",[[[76,46.7],[76,42.05],[65.5,42.05],[65.5,46.7]],[[69.25,42.295],[72.25,42.295],[72.25,45.295],[69.25,45.295]],[[69.25,42.05],[72.25,42.05],[72.25,45.295],[69.25,45.295]]]],["culture","강좌실 3",[[[75.9913,59.6],[76,46.7],[65.5,46.7],[65.48,57],[75.95,57],[75.95,59.6]]]],["service","문화센터 안내·대기",[[[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[75.99,61.48],[68.15,59.6],[65,59.6],[65,59.53],[64.6,60.5],[65.5,60.5],[65.5,62.6],[71,62.6],[71,72.72],[71.42,72.4],[72.1,71.77]]]],["shaft","막음(화장실 뒤 배관 샤프트)",[[[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,73.3],[11.8,73.3],[11.8,72.6],[9,72.6],[9,72.73],[9.29,72.96],[10.05,73.48]]]],["shaft","막음(화장실 뒤 배관 샤프트)",[[[68.3,74.36],[69.13,73.95],[69.93,73.49],[71,72.72],[71,72.6],[68.2,72.6],[68.2,73.3],[64.8,73.3],[64.79,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72]]]]],"cores":[["wc","A","여자 화장실",[[12.4,65],[14.5,65],[14.5,65.6],[15.2,65.6],[15.2,73.3],[12.4,73.3]]],["wc","A","남자 화장실",[[9,65.6],[12.4,65.6],[12.4,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]],["hall","A","화장실 앞",[[11.8,65],[14.5,65],[14.5,62.6],[9,62.6],[9,65.6],[11.8,65.6]]],["stair","A","계단",[[23.2,65.6],[19.2,65.6],[19.2,73.6],[23.2,73.6]]],["vest","A","부속실",[[15.2,65.6],[15.2,69.6],[19.2,69.6],[19.2,65.6]]],["ev","A","비상용 EV",[[15.2,72.2],[19.2,72.2],[19.2,69.6],[15.2,69.6]]],["hall","A","EV 홀",[[26.29,76.65],[28.91,76.65],[28.91,69.55],[32,69.55],[32,65.6],[23.2,65.6],[23.2,69.55],[26.29,69.55]]],["ev","A","고객 EV 1",[[26.29,69.55],[23.2,69.55],[23.2,73.1],[26.29,73.1]]],["ev","A","고객 EV 2",[[26.29,73.1],[23.2,73.1],[23.2,76.65],[26.29,76.65]]],["ev","A","고객 EV 3",[[28.91,73.1],[32,73.1],[32,69.55],[28.91,69.55]]],["ev","A","고객 EV 4",[[32,76.65],[32,73.1],[28.91,73.1],[28.91,76.65]]],["shaft","A","설비 샤프트",[[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32,77.7],[32,76.65],[23.2,76.65],[23.2,73.6],[19.2,73.6],[19.2,72.2],[15.2,72.2]]],["wc","B","여자 화장실",[[67.6,65],[65.5,65],[65.5,65.6],[64.8,65.6],[64.8,73.3],[67.6,73.3]]],["wc","B","남자 화장실",[[71,65.6],[67.6,65.6],[67.6,73.3],[68.2,73.3],[68.2,72.6],[71,72.6]]],["hall","B","화장실 앞",[[71,65.6],[71,62.6],[65.5,62.6],[65.5,65],[68.2,65],[68.2,65.6]]],["stair","B","계단",[[56.8,65.6],[56.8,73.6],[60.8,73.6],[60.8,65.6]]],["vest","B","부속실",[[60.8,69.6],[64.8,69.6],[64.8,65.6],[60.8,65.6]]],["ev","B","비상용 EV",[[64.8,72.2],[64.8,69.6],[60.8,69.6],[60.8,72.2]]],["hall","B","EV 홀",[[48,65.6],[48,69.55],[51.09,69.55],[51.09,76.65],[53.71,76.65],[53.71,69.55],[56.8,69.55],[56.8,65.6]]],["ev","B","고객 EV 1",[[53.71,69.55],[53.71,73.1],[56.8,73.1],[56.8,69.55]]],["ev","B","고객 EV 2",[[53.71,73.1],[53.71,76.65],[56.8,76.65],[56.8,73.1]]],["ev","B","고객 EV 3",[[51.09,73.1],[51.09,69.55],[48,69.55],[48,73.1]]],["ev","B","고객 EV 4",[[51.09,73.1],[48,73.1],[48,76.65],[51.09,76.65]]],["shaft","B","설비 샤프트",[[60.2,76.08],[62.92,75.53],[64.8,75.35],[64.8,72.2],[60.8,72.2],[60.8,73.6],[56.8,73.6],[56.8,76.65],[48,76.65],[48,77.69],[49.22,77.61],[51.06,77.43],[53.81,77.1],[56.56,76.71]]],["ev","W2","화물 EV",[[4.05,57],[4.05,59.6],[8,59.6],[8,57]]],["hall","W2","화물 홀",[[14.53,57],[8,57],[8,59.6],[15,59.6],[15,59.51],[14.68,58.25],[14.59,57.75]]],["ev","E2","화물 EV",[[75.95,57],[72,57],[72,59.6],[75.95,59.6]]],["hall","E2","화물 홀",[[65.29,58.45],[65,59.6],[72,59.6],[72,57],[65.48,57]]],["wc","W","장애인·가족 겸용 화장실",[[18.57,63.02],[21.09,63.02],[21.09,65.44],[18.57,65.44]]],["shaft","OH-1W","서측 W3·E3 고객 EV 승강로 상부",[[7.75,42.05],[10.75,42.05],[10.75,45.295],[7.75,45.295]]],["shaft","OH-1E","동측 W3·E3 고객 EV 승강로 상부",[[69.25,42.05],[72.25,42.05],[72.25,45.295],[69.25,45.295]]]],"edges":[[274.5,-24.585,1.5708,1.07,0.1],[274.5,-29.88,1.5708,5.92,0.1],[274.5,-36.36,1.5708,3.44,0.1],[274.525,-38.66,1.52778,1.161,0.1],[274.557,-39.324,1.49272,0.168,0.1],[274.995,-41.485,1.26803,0.639,0.1],[275.245,-42.145,1.15907,0.775,0.1],[274.95,-42.5,3.14159,0.9,0.1],[274.5,-42.575,1.5708,0.15,0.1],[274.5,-44.675,1.5708,0.45,0.1],[275.4,-47.6,0.0,1.8,0.1],[278.55,-47.6,0.0,0.9,0.1],[281,-47.7,0.0,4,0.2],[284.55,-47.6,0.0,3.1,0.1],[294.1,-47.6,0.0,10,0.1],[305.9,-47.6,0.0,10,0.1],[315.2,-47.6,0.0,2.6,0.1],[318.5,-47.7,0.0,4,0.2],[321.2,-47.6,0.0,1.4,0.1],[324.6,-47.6,0.0,1.8,0.1],[325.5,-44.627,-1.5708,0.545,0.1],[325.092,-41.255,-1.28384,0.156,0.1],[325.448,-39.264,-1.41929,0.291,0.1],[325.485,-37.52,-1.5618,3.2,0.1],[325.5,-35.16,-1.5708,1.52,0.1],[325.5,-29.76,-1.5708,5.68,0.1],[325.5,-24.585,-1.5708,1.07,0.1],[308.1,-55.579,-1.5708,8.221,0.2],[308,-50.969,-1.5708,0.999,0.1],[308,-48.135,-1.5708,1.07,0.1],[292,-48.135,1.5708,1.07,0.1],[292,-50.971,1.5708,1.002,0.1],[291.9,-55.586,1.5708,8.228,0.2],[275,-41.555,1.5708,0.09,0.1],[274.62,-41.6,3.14159,0.76,0.1],[272.075,-41.6,3.14159,0.73,0.1],[267.855,-42.5,2.91262,7.917,0.1],[269.175,-44.6,0.0,0.35,0.1],[272.825,-44.6,0.0,3.35,0.1],[274.5,-44.525,-1.5708,0.15,0.1],[269.25,-28.7,3.14159,10.5,0.1],[269.795,-41.6,3.14159,3.83,0.1],[265.965,-41.5,3.14159,3.83,0.2],[266.046,-39.1,0.0,3.992,0.2],[269.191,-39,0.0,2.298,0.1],[273.335,-39,0.0,2.39,0.1],[330.75,-28.7,0.0,10.5,0.1],[325.492,-32.452,1.5728,0.296,0.1],[325.485,-36.222,1.5728,3.643,0.1],[326.66,-39,0.0,2.36,0.1],[330.801,-39,0.0,2.321,0.1],[333.956,-39.1,0.0,3.989,0.2],[334,-41.5,3.14159,3.9,0.2],[330.1,-41.6,3.14159,3.9,0.1],[332.07,-42.54,0.23527,8.062,0.1],[327.83,-41.6,3.14159,0.64,0.1],[325.355,-41.6,3.14159,0.71,0.1],[327.175,-44.6,0.0,3.35,0.1],[330.825,-44.6,0.0,0.35,0.1],[275.3,-56.33,-1.5708,2.06,0.2],[324.695,-56.33,1.5758,2.06,0.2],[274.5,-44.75,-1.5708,0.3,0.1],[281.2,-47.7,3.14159,4,0.2],[279.3,-48.15,1.5708,1.1,0.2],[279.3,-51.05,1.5708,1.1,0.2],[279.2,-53.6,1.5708,4,0.2],[281.2,-55.6,0.0,4,0.2],[283.2,-53.6,-1.5708,4,0.2],[283.1,-49.6,-1.5708,4,0.2],[275.75,-51.7,0.0,1.1,0.2],[278.65,-51.7,0.0,1.1,0.2],[278.65,-47.6,3.14159,1.1,0.1],[275.75,-47.6,3.14159,1.1,0.1],[277.2,-54.2,0.0,4,0.2],[279.2,-53.117,-1.5708,1.3,0.2],[287.6,-58.75,0.0,2.62,0.2],[289.01,-58.038,-1.5708,1.225,0.2],[289.01,-55.1,-1.5708,2.45,0.2],[289.01,-52.163,-1.5708,1.225,0.2],[290.455,-51.65,0.0,3.09,0.2],[284.178,-47.6,3.14159,1.956,0.1],[284.745,-51.65,0.0,3.09,0.2],[286.19,-52.163,1.5708,1.225,0.2],[286.19,-55.1,1.5708,2.45,0.2],[286.19,-58.038,1.5708,1.225,0.2],[283.2,-53.103,1.5708,1.331,0.2],[284.745,-55.1,0.0,3.09,0.2],[286.19,-54.488,-1.5708,1.225,0.2],[283.2,-57.097,1.5708,3.106,0.2],[286.19,-55.712,-1.5708,1.225,0.2],[290.455,-55.1,0.0,3.09,0.2],[291.9,-54.656,-1.5708,0.888,0.2],[289.01,-54.488,1.5708,1.225,0.2],[291.9,-55.544,-1.5708,0.887,0.2],[289.01,-55.712,1.5708,1.225,0.2],[290.455,-58.65,0.0,3.09,0.2],[289.8,-58.65,3.14159,1.467,0.2],[285.47825,-58.65,3.14159,1.6235,0.2],[325.5,-44.75,1.5708,0.3,0.1],[316.9,-49.6,1.5708,4,0.2],[316.8,-53.6,1.5708,4,0.2],[318.8,-55.6,0.0,4,0.2],[320.8,-53.6,-1.5708,4,0.2],[320.7,-51.05,-1.5708,1.1,0.2],[320.7,-48.15,-1.5708,1.1,0.2],[318.8,-47.7,3.14159,4,0.2],[321.35,-51.7,0.0,1.1,0.2],[324.25,-51.7,0.0,1.1,0.2],[324.25,-47.6,3.14159,1.1,0.1],[321.35,-47.6,3.14159,1.1,0.1],[320.8,-53.117,1.5708,1.3,0.2],[322.8,-54.2,0.0,4,0.2],[309.545,-51.65,0.0,3.09,0.2],[310.99,-52.163,1.5708,1.225,0.2],[310.99,-55.1,1.5708,2.45,0.2],[310.99,-58.038,1.5708,1.225,0.2],[312.4,-58.75,0.0,2.62,0.2],[313.81,-58.038,-1.5708,1.225,0.2],[313.81,-55.1,-1.5708,2.45,0.2],[313.81,-52.163,-1.5708,1.225,0.2],[315.255,-51.65,0.0,3.09,0.2],[315.822,-47.6,3.14159,1.956,0.1],[313.81,-54.488,1.5708,1.225,0.2],[315.255,-55.1,0.0,3.09,0.2],[316.8,-53.103,-1.5708,1.331,0.2],[313.81,-55.712,1.5708,1.225,0.2],[314.593,-58.65,0.0,1.766,0.2],[316.8,-57.097,-1.5708,3.106,0.2],[310.99,-54.488,-1.5708,1.225,0.2],[308.1,-54.656,1.5708,0.888,0.2],[309.545,-55.1,0.0,3.09,0.2],[308.1,-55.544,1.5708,0.887,0.2],[309.545,-58.65,0.0,3.09,0.2],[310.99,-55.712,-1.5708,1.225,0.2],[314.6,-58.65,3.14159,1.467,0.2],[310.2,-58.65,3.14159,1.467,0.2],[267.9,-41.4,-1.5708,0.4,0.2],[267.9,-39.2,-1.5708,0.4,0.2],[272.169,-39,3.14159,0.058,0.1],[270.103,-39,3.14159,0.474,0.1],[270.72,-41.6,0.0,3.44,0.1],[332.1,-39.2,1.5708,0.4,0.2],[332.1,-41.4,1.5708,0.4,0.2],[325.048,-41.408,1.8182,0.395,0.1],[327.755,-41.6,0.0,0.49,0.1],[329.889,-39,3.14159,0.497,0.1],[327.824,-39,3.14159,0.031,0.1],[269.35,-47.6,0.0,0.7,0.082,"wc"],[271.75,-47.6,0.0,1.3,0.082,"wc"],[272.6,-47.0,0.0,0.4,0.082,"wc"],[274.35,-47.0,0.0,0.3,0.082,"wc"],[273.5,-55.3,0.0,3.4,0.082,"wc"],[272.4,-47.3,1.5708,0.6,0.082,"wc"],[274.5,-47.15,1.5708,0.9,0.082,"wc"],[275.2,-51.45,1.5708,7.7,0.082,"wc"],[271.8,-54.95,1.5708,0.7,0.082,"wc"],[269.0,-49.6,1.5708,10.0,0.082,"wc"],[270.4,-54.6,0.0,2.8,0.082,"wc"],[330.65,-47.6,3.14159,0.7,0.082,"wc"],[328.25,-47.6,3.14159,1.3,0.082,"wc"],[327.4,-47.0,3.14159,0.4,0.082,"wc"],[325.65,-47.0,3.14159,0.3,0.082,"wc"],[326.5,-55.3,3.14159,3.4,0.082,"wc"],[327.6,-47.3,1.5708,0.6,0.082,"wc"],[325.5,-47.15,1.5708,0.9,0.082,"wc"],[324.8,-51.45,1.5708,7.7,0.082,"wc"],[328.2,-54.95,1.5708,0.7,0.082,"wc"],[331.0,-49.6,1.5708,10.0,0.082,"wc"],[329.6,-54.6,3.14159,2.8,0.082,"wc"]],"doors":[[300,-47.6,0.0,1.8,"open"],[292,-49.57,1.5708,1.8,"open"],[308,-49.57,-1.5708,1.8,"open"],[274.5,-43.55,1.5708,1.8,"open"],[270.25,-44.6,0.0,1.8,"open"],[273.34,-41.6,0.0,1.8,"open"],[274.5,-33.74,1.5708,1.8,"open"],[271.24,-39,3.14159,1.8,"open"],[274.5,-26.02,1.5708,1.8,"open"],[325.5,-26.02,-1.5708,1.8,"open"],[325.5,-33.5,1.5708,1.8,"open"],[328.74,-39,3.14159,1.8,"open"],[329.75,-44.6,0.0,1.8,"open"],[326.61,-41.6,0.0,1.8,"open"],[273.5,-47,3.14159,1.4,"wc"],[270.4,-47.6,3.14159,1.4,"wc"],[274.5,-45.8,-1.5708,1.8,"open"],[279.2,-49.6,1.5708,1.8,"fire"],[277.2,-47.6,3.14159,1.8,"fire"],[277.2,-51.6,0.0,1.8,"ev"],[287.6,-47.6,0.0,3,"auto"],[286.29,-53.325,-1.5708,1.1,"ev"],[286.29,-56.875,-1.5708,1.1,"ev"],[288.91,-53.325,1.5708,1.1,"ev"],[288.91,-56.875,1.5708,1.1,"ev"],[326.5,-47,3.14159,1.4,"wc"],[329.6,-47.6,3.14159,1.4,"wc"],[325.5,-45.8,1.5708,1.8,"open"],[320.8,-49.6,-1.5708,1.8,"fire"],[322.8,-47.6,3.14159,1.8,"fire"],[322.8,-51.6,0.0,1.8,"ev"],[312.4,-47.6,0.0,3,"auto"],[313.71,-53.325,1.5708,1.1,"ev"],[313.71,-56.875,1.5708,1.1,"ev"],[311.09,-53.325,-1.5708,1.1,"ev"],[311.09,-56.875,-1.5708,1.1,"ev"],[268,-40.3,-1.5708,1.8,"ev"],[274.7316445203006,-40.29388822698963,1.3833334971379057,1.803892003576393,"auto"],[332,-40.3,1.5708,1.8,"ev"],[325.31,-40.3,-1.41942,1.8,"auto"],[279.83,-45.02,0,1.04,"slide","wc197"]],"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.31,70.38],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,42.05],[60,42.05],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[48.31,61.62],[45.54,61.83],[41.85,61.98],[40,62],[36.61,61.93],[33.84,61.79],[31.08,61.56],[28.32,61.24],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,42.05],[4,42.05],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[35.37,77.9],[37.22,77.97]]],"bridges":[],"signSource":{"labels":93,"wall":34,"hanging":2,"objects":14},"hardware":[["화장실골목판",271.61,-44.55,3.14159],["화장실골목판",274.55,-47.16,1.5708],["문옆판",279.03,-50.92,-1.5708],["CCTV",279.17,-51.1,-1.5708],["소화전함",275.35,-47.57,0.0],["CCTV",275.7,-47.57,0.0],["호출버튼",278.45,-51.43,3.14159],["CCTV",278.7,-51.57,3.14159],["층안내판",289.85,-47.72,3.14159],["CCTV",289.7,-47.57,3.14159],["호출버튼",286.46,-52.43,1.5708],["호출버튼",286.46,-55.98,1.5708],["호출버튼",288.74,-54.23,-1.5708],["호출버튼",288.74,-57.77,-1.5708],["화장실골목판",325.45,-47.16,-1.5708],["문옆판",320.97,-48.28,1.5708],["소화전함",320.95,-47.57,0.0],["호출버튼",324.05,-51.43,3.14159],["층안내판",314.65,-47.72,3.14159],["호출버튼",313.54,-54.23,-1.5708],["호출버튼",313.54,-57.77,-1.5708],["호출버튼",311.26,-52.43,1.5708],["호출버튼",311.26,-55.98,1.5708],["호출버튼",268.17,-39.05,1.5708],["호출버튼",264.17,-41.55,-1.5708],["층안내판",275.08,-41.91,-1.87368],["호출버튼",331.83,-41.55,-1.5708],["호출버튼",335.82,-39.05,1.57128],["층안내판",325.68,-38.69,1.72217]],"labels":[["방화문",279.187,-49.6,1.62,-1.5708,0.35,0.075,"#B23A2E",null],["방화문",279.253,-49.6,1.62,1.5708,0.35,0.075,"#B23A2E",null],["@run",279.025,-49.6,2.53,-1.5708,0.35,0.12,"#ffffff",null],["13F 계단 A",279.01,-50.92,1.55,-1.5708,0.46,0.117,"#2a3038",null],["방화문",277.2,-47.587,1.62,0.0,0.35,0.075,"#B23A2E",null],["방화문",277.2,-47.653,1.62,3.14159,0.35,0.075,"#B23A2E",null],["@run",277.2,-47.425,2.53,0.0,0.35,0.12,"#ffffff",null],["소화전",275.35,-47.525,1.4,0.0,0.56,0.117,"#ffffff",null],["소화기",275.35,-47.525,0.5,0.0,0.5,0.117,"#ffffff",null],["소화전",275.35,-47.53,2.02,0.0,0.36,0.117,"#F4F1EA","#B23A2E"],["층 안내",289.85,-47.76,1.86,3.14159,0.5,0.117,"#F4F1EA","#2B2D30"],["RF  옥상 정원",289.85,-47.762,1.72,3.14159,0.56,0.117,"#F4F1EA",null],["13F  문화홀  (지금)",289.85,-47.762,1.615,3.14159,0.56,0.117,"#F4F1EA",null],["7F  식당가",289.85,-47.762,1.51,3.14159,0.56,0.117,"#F4F1EA",null],["1F  명품·화장품",289.85,-47.762,1.405,3.14159,0.56,0.117,"#F4F1EA",null],["B1  식품관",289.85,-47.762,1.3,3.14159,0.56,0.117,"#F4F1EA",null],["B5  주차장",289.85,-47.762,1.195,3.14159,0.56,0.117,"#F4F1EA",null],["차 번호 4자리",285.55,-48.142,1.47,3.14159,0.3,0.117,"#F4F1EA",null],["주차 위치 확인 · 정산",285.55,-48.135,1.82,3.14159,0.42,0.117,"#F4F1EA",null],["방화문",320.813,-49.6,1.62,1.5708,0.35,0.075,"#B23A2E",null],["방화문",320.747,-49.6,1.62,-1.5708,0.35,0.075,"#B23A2E",null],["@run",320.975,-49.6,2.53,1.5708,0.35,0.12,"#ffffff",null],["13F 계단 B",320.99,-48.28,1.55,1.5708,0.46,0.117,"#2a3038",null],["방화문",322.8,-47.587,1.62,0.0,0.35,0.075,"#B23A2E",null],["방화문",322.8,-47.653,1.62,3.14159,0.35,0.075,"#B23A2E",null],["@run",322.8,-47.425,2.53,0.0,0.35,0.12,"#ffffff",null],["소화전",320.95,-47.525,1.4,0.0,0.56,0.117,"#ffffff",null],["소화기",320.95,-47.525,0.5,0.0,0.5,0.117,"#ffffff",null],["소화전",320.95,-47.53,2.02,0.0,0.36,0.117,"#F4F1EA","#B23A2E"],["층 안내",314.65,-47.76,1.86,3.14159,0.5,0.117,"#F4F1EA","#2B2D30"],["RF  옥상 정원",314.65,-47.762,1.72,3.14159,0.56,0.117,"#F4F1EA",null],["13F  문화홀  (지금)",314.65,-47.762,1.615,3.14159,0.56,0.117,"#F4F1EA",null],["7F  식당가",314.65,-47.762,1.51,3.14159,0.56,0.117,"#F4F1EA",null],["1F  명품·화장품",314.65,-47.762,1.405,3.14159,0.56,0.117,"#F4F1EA",null],["B1  식품관",314.65,-47.762,1.3,3.14159,0.56,0.117,"#F4F1EA",null],["B5  주차장",314.65,-47.762,1.195,3.14159,0.56,0.117,"#F4F1EA",null],["차 번호 4자리",310.35,-48.142,1.47,3.14159,0.3,0.117,"#F4F1EA",null],["주차 위치 확인 · 정산",310.35,-48.135,1.82,3.14159,0.42,0.117,"#F4F1EA",null],["층 안내",275.0394,-41.9226,1.86,-1.87368,0.5,0.117,"#F4F1EA","#2B2D30"],["RF  옥상 정원",275.0375,-41.9232,1.72,-1.87368,0.56,0.117,"#F4F1EA",null],["13F  문화홀  (지금)",275.0375,-41.9232,1.615,-1.87368,0.56,0.117,"#F4F1EA",null],["7F  식당가",275.0375,-41.9232,1.51,-1.87368,0.56,0.117,"#F4F1EA",null],["1F  명품·화장품",275.0375,-41.9232,1.405,-1.87368,0.56,0.117,"#F4F1EA",null],["B1  식품관",275.0375,-41.9232,1.3,-1.87368,0.56,0.117,"#F4F1EA",null],["B5  주차장",275.0375,-41.9232,1.195,-1.87368,0.56,0.117,"#F4F1EA",null],["층 안내",325.717,-38.693,1.86,1.72217,0.5,0.117,"#F4F1EA","#2B2D30"],["RF  옥상 정원",325.719,-38.6933,1.72,1.72217,0.56,0.117,"#F4F1EA",null],["13F  문화홀  (지금)",325.719,-38.6933,1.615,1.72217,0.56,0.117,"#F4F1EA",null],["7F  식당가",325.719,-38.6933,1.51,1.72217,0.56,0.117,"#F4F1EA",null],["1F  명품·화장품",325.719,-38.6933,1.405,1.72217,0.56,0.117,"#F4F1EA",null],["B1  식품관",325.719,-38.6933,1.3,1.72217,0.56,0.117,"#F4F1EA",null],["B5  주차장",325.719,-38.6933,1.195,1.72217,0.56,0.117,"#F4F1EA",null]],"finish":{"e3d9c8":[0.45,0.0,0.19,0],"8e4b32":[0.55,0.0,0.19,4],"f4f1ea":[0.95,0.0,0.19,0],"7c4029":[0.5,0.0,0.19,0],"3a3b3e":[0.95,0.0,0.19,0],"1f1f20":[0.85,0.0,0.19,1],"1e2a44":[0.9,0.0,0.19,4],"26375a":[0.9,0.0,0.19,4],"f2f2f0":[0.98,0.0,0.19,0],"cba27a":[0.6,0.0,0.19,1],"f4f2ee":[0.85,0.0,0.19,0],"f4f3ef":[0.95,0.0,0.19,0],"d2b48c":[0.55,0.0,0.19,1],"a4a6a8":[0.85,0.0,0.19,0],"f3f1ec":[0.2,0.0,0.19,0],"edebe6":[0.4,0.3,0.19,2],"cfc6b6":[0.75,0.0,0.19,0],"ffffff":[0.65,0,0.23,0]},"access18":[[38,[274.7,-40.3,1.26791,1.8,"auto"],[274.7316445203006,-40.29388822698963,1.3833334971379057,1.803892003576393,"auto"]],[40,[335.992,-40.3,-1.57031,1.8,"ev"],null],[37,[264,-40.3,1.5708,1.8,"ev"],null]],"safety18":[[332.9545,-42.8034,3.376863,0,54],[272.825,-44.65,3.141593,0,38],[272.55,-28.64899,6.283183,0,40],[292.0,-58.4128,1.5708,1,32],[325.45,-30.4405,-1.5708,0,25],[265.8101,-39.0,0.0,1,43],[306.3655,-47.55,0.0,0,15],[335.1464,-41.6,3.14159,1,52],[265.2921,-41.6,3.14159,0,42],[284.745,-51.55,0.0,1,81]],"plan197":{"customerDoors":[],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[18.57,63.02,21.09,65.44],"door":[19.83,63.02,"S",1.04],"automatic":true,"wheelchair":true,"baby":true}],"heads":[{"name":"서측 W3·E3 고객 EV","centre":[9.25,43.795],"exclusion":[7.75,42.295,10.75,45.295],"built":[7.75,42.05,10.75,45.295]},{"name":"동측 W3·E3 고객 EV","centre":[70.75,43.795],"exclusion":[69.25,42.295,72.25,45.295],"built":[69.25,42.05,72.25,45.295]}],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":true},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":true},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":true},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":true}],"shutters":[],"frontage":[],"sealed":[{"name":"강좌실 2","polygon":[[4,61.4],[11.71,59.6],[4,59.6]]},{"name":"강좌실 3","polygon":[[75.99,61.48],[75.9913,59.6],[68.15,59.6]]}]}},
{"h":59.9,"rise":4.2,"name":"위층 직원 시설(11~17층 직원) · 식당 · 휴게 · 탈의","zones":[["staff","직원 식당",[[[46.46,77.81],[48,77.69],[48,65.6],[32,65.6],[32,77.7],[35.37,77.9],[37.22,77.97],[39.99,78],[42.76,77.97]]]],["staff","직원 휴게실(서)",[[[17.3,59.6],[11.71,59.6],[4,61.4],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9,72.73],[9,62.6],[14.5,62.6],[14.5,60.5],[17.78,60.5]]]],["staff","여직원 탈의실·사물함",[[[16.6,47.55],[4,47.55],[4,61.4],[11.71,59.6],[4.05,59.6],[4.05,57],[16.64,57],[16.6,56.08]]]],["staff","남직원 탈의실·사물함",[[[75.99,61.48],[76,47.55],[63.4,47.55],[63.39,56.7],[63.35,57.22],[63.38,57],[75.95,57],[75.95,59.6],[68.15,59.6]]]],["staff","직원 휴게실(동)",[[[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[75.99,61.48],[68.15,59.6],[62.7,59.6],[62.45,60.13],[62.21,60.5],[65.5,60.5],[65.5,62.6],[71,62.6],[71,72.72],[71.42,72.4],[72.1,71.77]]]],["shaft","막음(화장실 뒤 배관 샤프트)",[[[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,73.3],[11.8,73.3],[11.8,72.6],[9,72.6],[9,72.73],[9.29,72.96],[10.05,73.48]]]],["shaft","막음(화장실 뒤 배관 샤프트)",[[[68.3,74.36],[69.13,73.95],[69.93,73.49],[71,72.72],[71,72.6],[68.2,72.6],[68.2,73.3],[64.8,73.3],[64.79,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72]]]]],"cores":[["wc","A","여자 화장실",[[12.4,65],[14.5,65],[14.5,65.6],[15.2,65.6],[15.2,73.3],[12.4,73.3]]],["wc","A","남자 화장실",[[9,65.6],[12.4,65.6],[12.4,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]],["hall","A","화장실 앞",[[11.8,65],[14.5,65],[14.5,62.6],[9,62.6],[9,65.6],[11.8,65.6]]],["stair","A","계단",[[23.2,65.6],[19.2,65.6],[19.2,73.6],[23.2,73.6]]],["vest","A","부속실",[[15.2,65.6],[15.2,69.6],[19.2,69.6],[19.2,65.6]]],["ev","A","비상용 EV",[[15.2,72.2],[19.2,72.2],[19.2,69.6],[15.2,69.6]]],["hall","A","EV 홀",[[26.29,76.65],[28.91,76.65],[28.91,69.55],[32,69.55],[32,65.6],[23.2,65.6],[23.2,69.55],[26.29,69.55]]],["ev","A","고객 EV 1",[[26.29,69.55],[23.2,69.55],[23.2,73.1],[26.29,73.1]]],["ev","A","고객 EV 2",[[26.29,73.1],[23.2,73.1],[23.2,76.65],[26.29,76.65]]],["ev","A","고객 EV 3",[[28.91,73.1],[32,73.1],[32,69.55],[28.91,69.55]]],["ev","A","고객 EV 4",[[32,76.65],[32,73.1],[28.91,73.1],[28.91,76.65]]],["shaft","A","설비 샤프트",[[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32,77.7],[32,76.65],[23.2,76.65],[23.2,73.6],[19.2,73.6],[19.2,72.2],[15.2,72.2]]],["wc","B","여자 화장실",[[67.6,65],[65.5,65],[65.5,65.6],[64.8,65.6],[64.8,73.3],[67.6,73.3]]],["wc","B","남자 화장실",[[71,65.6],[67.6,65.6],[67.6,73.3],[68.2,73.3],[68.2,72.6],[71,72.6]]],["hall","B","화장실 앞",[[71,65.6],[71,62.6],[65.5,62.6],[65.5,65],[68.2,65],[68.2,65.6]]],["stair","B","계단",[[56.8,65.6],[56.8,73.6],[60.8,73.6],[60.8,65.6]]],["vest","B","부속실",[[60.8,69.6],[64.8,69.6],[64.8,65.6],[60.8,65.6]]],["ev","B","비상용 EV",[[64.8,72.2],[64.8,69.6],[60.8,69.6],[60.8,72.2]]],["hall","B","EV 홀",[[48,65.6],[48,69.55],[51.09,69.55],[51.09,76.65],[53.71,76.65],[53.71,69.55],[56.8,69.55],[56.8,65.6]]],["ev","B","고객 EV 1",[[53.71,69.55],[53.71,73.1],[56.8,73.1],[56.8,69.55]]],["ev","B","고객 EV 2",[[53.71,73.1],[53.71,76.65],[56.8,76.65],[56.8,73.1]]],["ev","B","고객 EV 3",[[51.09,73.1],[51.09,69.55],[48,69.55],[48,73.1]]],["ev","B","고객 EV 4",[[51.09,73.1],[48,73.1],[48,76.65],[51.09,76.65]]],["shaft","B","설비 샤프트",[[60.2,76.08],[62.92,75.53],[64.8,75.35],[64.8,72.2],[60.8,72.2],[60.8,73.6],[56.8,73.6],[56.8,76.65],[48,76.65],[48,77.69],[49.22,77.61],[51.06,77.43],[53.81,77.1],[56.56,76.71]]],["ev","W2","화물 EV",[[4.05,57],[4.05,59.6],[8,59.6],[8,57]]],["hall","W2","화물 홀",[[17.06,59.07],[16.67,57.46],[16.64,57],[8,57],[8,59.6],[17.3,59.6]]],["ev","E2","화물 EV",[[75.95,57],[72,57],[72,59.6],[75.95,59.6]]],["hall","E2","화물 홀",[[72,59.6],[72,57],[63.38,57],[63.16,58.4],[62.98,58.94],[62.7,59.6]]],["wc","W","장애인·가족 겸용 화장실",[[18.57,63.02],[21.09,63.02],[21.09,65.44],[18.57,65.44]]]],"edges":[[276.5,-31.465,1.5708,3.83,0.2],[276.5,-36.63,1.5708,2.9,0.2],[276.523,-38.545,1.51979,0.921,0.2],[276.658,-39.219,1.51979,0.439,0.1],[277.167,-41.325,1.17247,0.272,0.1],[277.412,-42.022,1.08031,1.19,0.2],[276.906,-42.4,3.14159,0.811,0.2],[274.6,-42.4,3.14159,0.2,0.2],[274.4,-43.427,1.5708,1.855,0.2],[274.5,-44.627,1.5708,0.545,0.1],[275.4,-47.6,0.0,1.8,0.1],[278.55,-47.6,0.0,0.9,0.1],[281,-47.7,0.0,4,0.2],[284.55,-47.6,0.0,3.1,0.1],[290.55,-47.6,0.0,2.9,0.1],[295.55,-47.7,0.0,7.1,0.2],[304.45,-47.7,0.0,7.1,0.2],[309.45,-47.6,0.0,2.9,0.1],[315.2,-47.6,0.0,2.6,0.1],[318.5,-47.7,0.0,4,0.2],[321.2,-47.6,0.0,1.4,0.1],[324.6,-47.6,0.0,1.8,0.1],[325.5,-44.627,-1.5708,0.545,0.1],[325.6,-43.427,-1.5708,1.855,0.2],[325.395,-42.4,3.14159,0.21,0.2],[323.085,-42.4,3.14159,0.81,0.2],[322.414,-42.369,-0.99555,0.441,0.2],[322.624,-42.005,-1.10715,0.38,0.2],[322.789,-41.641,-1.18101,0.404,0.2],[322.82,-41.303,-1.18101,0.247,0.1],[323.344,-39.205,-1.42635,0.496,0.1],[323.484,-37.175,-1.5688,3.57,0.2],[323.496,-31.57,-1.5688,4.04,0.2],[308.1,-55.579,-1.5708,8.221,0.2],[307.9,-50.974,-1.5708,0.989,0.2],[307.9,-48.14,-1.5708,1.08,0.2],[292.1,-48.135,1.5708,1.07,0.2],[292.1,-50.971,1.5708,1.002,0.2],[291.9,-55.586,1.5708,8.228,0.2],[276.85,-41.7,3.14159,0.9,0.2],[272.61,-41.7,3.14159,1.8,0.2],[271.251,-41.81,2.91262,0.99,0.2],[269.777,-42.051,2.91262,1.99,0.2],[266.307,-42.947,-0.3446138,1.43858,0.2],[264.275,-43.2945,-0.363147,0.588371,0.2],[269.175,-44.5,0.0,0.35,0.2],[272.825,-44.5,0.0,3.35,0.2],[274.4,-44.39,-1.5708,0.42,0.2],[269.795,-41.7,3.14159,3.83,0.2],[265.965,-41.5,3.14159,3.83,0.2],[265.987,-39.1,0.0,3.874,0.2],[269.59700000000004,-38.9,0.0,3.346,0.2],[275.005,-38.9,0.0,3.27,0.2],[323.492,-37.045,1.5718,3.31,0.2],[324.975,-38.9,0.0,3.19,0.2],[330.226,-38.9,0.0,3.712,0.2],[334.016,-39.1,0.0,3.868,0.2],[334,-41.5,3.14159,3.9,0.2],[330.1,-41.7,3.14159,3.9,0.2],[328.588,-41.808,0.23527,0.949,0.2],[330.089,-42.065,0.23527,2.09,0.2],[333.648916,-42.91925,0.2360778,1.446657,0.2],[335.676941,-43.40542,0.2333008,0.644314,0.2],[327.285,-41.7,3.14159,1.73,0.2],[323.2525,-41.7,3.14159,1.105,0.2],[325.6,-44.39,1.5708,0.42,0.2],[327.175,-44.5,0.0,3.35,0.2],[330.825,-44.5,0.0,0.35,0.2],[275.3,-56.33,-1.5708,2.06,0.2],[324.695,-56.33,1.5758,2.06,0.2],[274.5,-44.75,-1.5708,0.3,0.1],[281.2,-47.7,3.14159,4,0.2],[279.3,-48.15,1.5708,1.1,0.2],[279.3,-51.05,1.5708,1.1,0.2],[279.2,-53.6,1.5708,4,0.2],[281.2,-55.6,0.0,4,0.2],[283.2,-53.6,-1.5708,4,0.2],[283.1,-49.6,-1.5708,4,0.2],[275.75,-51.7,0.0,1.1,0.2],[278.65,-51.7,0.0,1.1,0.2],[278.65,-47.6,3.14159,1.1,0.1],[275.75,-47.6,3.14159,1.1,0.1],[277.2,-54.2,0.0,4,0.2],[279.2,-53.117,-1.5708,1.3,0.2],[287.6,-58.75,0.0,2.62,0.2],[289.01,-55.1,-1.5708,7.1,0.2],[290.455,-51.65,0.0,3.09,0.2],[284.178,-47.6,3.14159,1.956,0.1],[284.745,-51.65,0.0,3.09,0.2],[286.19,-55.1,1.5708,7.1,0.2],[283.2,-53.103,1.5708,1.331,0.2],[284.745,-55.1,0.0,3.09,0.2],[286.19,-54.434,-1.5708,1.331,0.2],[283.2,-57.097,1.5708,3.106,0.2],[286.19,-55.766,-1.5708,1.331,0.2],[290.455,-55.1,0.0,3.09,0.2],[291.9,-54.656,-1.5708,0.888,0.2],[289.01,-54.434,1.5708,1.331,0.2],[291.9,-55.544,-1.5708,0.887,0.2],[289.01,-55.766,1.5708,1.331,0.2],[290.455,-58.65,0.0,3.09,0.2],[289.8,-58.65,3.14159,1.467,0.2],[285.47825,-58.65,3.14159,1.6235,0.2],[325.5,-44.75,1.5708,0.3,0.1],[316.9,-49.6,1.5708,4,0.2],[316.8,-53.6,1.5708,4,0.2],[318.8,-55.6,0.0,4,0.2],[320.8,-53.6,-1.5708,4,0.2],[320.7,-51.05,-1.5708,1.1,0.2],[320.7,-48.15,-1.5708,1.1,0.2],[318.8,-47.7,3.14159,4,0.2],[321.35,-51.7,0.0,1.1,0.2],[324.25,-51.7,0.0,1.1,0.2],[324.25,-47.6,3.14159,1.1,0.1],[321.35,-47.6,3.14159,1.1,0.1],[320.8,-53.117,1.5708,1.3,0.2],[322.8,-54.2,0.0,4,0.2],[309.545,-51.65,0.0,3.09,0.2],[310.99,-55.1,1.5708,7.1,0.2],[312.4,-58.75,0.0,2.62,0.2],[313.81,-55.1,-1.5708,7.1,0.2],[315.255,-51.65,0.0,3.09,0.2],[315.822,-47.6,3.14159,1.956,0.1],[313.81,-54.434,1.5708,1.331,0.2],[315.255,-55.1,0.0,3.09,0.2],[316.8,-53.103,-1.5708,1.331,0.2],[313.81,-55.766,1.5708,1.331,0.2],[314.593,-58.65,0.0,1.766,0.2],[316.8,-57.097,-1.5708,3.106,0.2],[310.99,-54.434,-1.5708,1.331,0.2],[308.1,-54.656,1.5708,0.888,0.2],[309.545,-55.1,0.0,3.09,0.2],[308.1,-55.544,1.5708,0.887,0.2],[309.545,-58.65,0.0,3.09,0.2],[310.99,-55.766,-1.5708,1.331,0.2],[314.6,-58.65,3.14159,1.467,0.2],[310.2,-58.65,3.14159,1.467,0.2],[267.9,-41.4,-1.5708,0.4,0.2],[267.9,-39.2,-1.5708,0.4,0.2],[271.734,-41.7,0.0,3.552,0.2],[277.149,-41.509,-1.99643,0.291,0.2],[332.1,-39.2,1.5708,0.4,0.2],[332.1,-41.4,1.5708,0.4,0.2],[322.862,-41.474,1.97228,0.358,0.2],[269.35,-47.6,0.0,0.7,0.082,"wc"],[271.75,-47.6,0.0,1.3,0.082,"wc"],[272.6,-47.0,0.0,0.4,0.082,"wc"],[274.35,-47.0,0.0,0.3,0.082,"wc"],[273.5,-55.3,0.0,3.4,0.082,"wc"],[272.4,-47.3,1.5708,0.6,0.082,"wc"],[274.5,-47.15,1.5708,0.9,0.082,"wc"],[275.2,-51.45,1.5708,7.7,0.082,"wc"],[271.8,-54.95,1.5708,0.7,0.082,"wc"],[269.0,-49.6,1.5708,10.0,0.082,"wc"],[270.4,-54.6,0.0,2.8,0.082,"wc"],[330.65,-47.6,3.14159,0.7,0.082,"wc"],[328.25,-47.6,3.14159,1.3,0.082,"wc"],[327.4,-47.0,3.14159,0.4,0.082,"wc"],[325.65,-47.0,3.14159,0.3,0.082,"wc"],[326.5,-55.3,3.14159,3.4,0.082,"wc"],[327.6,-47.3,1.5708,0.6,0.082,"wc"],[325.5,-47.15,1.5708,0.9,0.082,"wc"],[324.8,-51.45,1.5708,7.7,0.082,"wc"],[328.2,-54.95,1.5708,0.7,0.082,"wc"],[331.0,-49.6,1.5708,10.0,0.082,"wc"],[329.6,-54.6,3.14159,2.8,0.082,"wc"],[267.86,-42.5,-0.22935,1.813,0.2],[331.98,-42.52,0.23535,1.813,0.2],[276.4532,-42.5,3.14159,0.1065,0.2],[274.7468,-42.5,3.14159,0.1065,0.2],[274.1518,-41.6,0.0,1.2965,0.2],[325.2257,-42.5,3.14159,0.1415,0.2],[323.6443,-42.5,3.14159,0.3215,0.2],[325.7908,-41.6,3.14159,1.2715,0.2]],"doors":[[300,-47.6,0.0,1.8,"card"],[292,-49.57,1.5708,1.8,"card"],[308,-49.58,-1.5708,1.8,"card"],[275.6,-42.5,3.14159,1.6,"card"],[265.09,-43.19,0,1.08,"card"],[270.25,-44.6,0.0,1.8,"card"],[275.6,-41.6,0.0,1.6,"open"],[276.6,-34.28,1.5708,1.8,"card"],[272.32,-39,0.0,2.1,"card"],[323.4,-34.49,1.57292,1.8,"card"],[334.857846,-43.209686,0.23535,1.04,"card"],[327.47,-39,0.0,1.8,"card"],[324.48,-42.5,3.14159,1.35,"card"],[329.75,-44.6,0.0,1.8,"card"],[324.48,-41.6,3.14159,1.35,"open"],[273.5,-47,3.14159,1.4,"wc"],[270.4,-47.6,3.14159,1.4,"wc"],[274.5,-45.8,-1.5708,1.8,"open"],[279.2,-49.6,1.5708,1.8,"fire"],[277.2,-47.6,3.14159,1.8,"fire"],[277.2,-51.6,0.0,1.8,"ev"],[287.6,-47.6,0.0,3,"auto"],[326.5,-47,3.14159,1.4,"wc"],[329.6,-47.6,3.14159,1.4,"wc"],[325.5,-45.8,1.5708,1.8,"open"],[320.8,-49.6,-1.5708,1.8,"fire"],[322.8,-47.6,3.14159,1.8,"fire"],[322.8,-51.6,0.0,1.8,"ev"],[312.4,-47.6,0.0,3,"auto"],[268,-40.3,-1.5708,1.8,"ev"],[276.89171993288,-40.31893088619495,1.3233081233762378,1.8167888245504928,"auto"],[332,-40.3,1.5708,1.8,"ev"],[323.08761530701065,-40.319590484247385,-1.3221468188062193,1.793504489240242,"auto"],[279.83,-45.02,0,1.04,"slide","wc197"]],"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,47.55],[60,47.55],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.07,61.32],[48.31,61.62],[45.54,61.83],[41.85,61.98],[40,62],[36.61,61.93],[33.84,61.79],[32,61.65],[29.24,61.36],[26.49,60.98],[23.76,60.53],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,47.55],[4,47.55],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[37.22,77.97]]],"bridges":[],"signSource":{"labels":99,"wall":49,"hanging":2,"objects":14},"hardware":[["카드리더",301.2,-47.6,3.14159],["문옆판",301.32,-47.43,3.14159],["카드리더",292,-50.77,-1.5708],["카드리더",308,-48.38,1.5708],["카드리더",274.6700000000033,-42.500002467838506,0.0],["카드리더",264.443,-43.231,-2.778],["카드리더",271.45,-44.6,3.14159],["문옆판",271.57,-44.77,3.14159],["문옆판",274.15,-41.58,3.14159],["카드리더",276.6,-35.48,-1.5708],["문옆판",276.77,-35.6,-1.5708],["카드리더",265.74,-43.15,-0.3446],["카드리더",273.5,-39.0,3.14159],["카드리더",323.4,-35.69,-1.56867],["문옆판",323.23,-33.17,-1.56867],["카드리더",334.17,-43.045,-2.90624],["카드리더",328.67,-39,3.14159],["카드리더",323.67500000000285,-42.500002136139784,0.0],["카드리더",335.456,-43.354,-2.90624],["카드리더",330.95,-44.6,3.14159],["문옆판",326.84,-41.43,0.0],["화장실골목판",274.55,-47.16,1.5708],["문옆판",279.03,-50.92,-1.5708],["CCTV",279.17,-51.1,-1.5708],["소화전함",275.35,-47.57,0.0],["CCTV",275.7,-47.57,0.0],["호출버튼",278.45,-51.43,3.14159],["CCTV",278.7,-51.57,3.14159],["층안내판",289.85,-47.72,3.14159],["CCTV",289.7,-47.57,3.14159],["화장실골목판",325.45,-47.16,-1.5708],["문옆판",320.97,-48.28,1.5708],["소화전함",320.95,-47.57,0.0],["호출버튼",324.05,-51.43,3.14159],["층안내판",314.65,-47.72,3.14159],["호출버튼",268.17,-39.05,1.5708],["층안내판",277.39,-41.9,-1.96932],["호출버튼",331.83,-41.55,-1.5708],["층안내판",323.53,-38.72,1.71509]],"labels":[["직원 식당",301.32,-47.41,1.55,0.0,0.56,0.117,"#2a3038",null],["직원 휴게실(서)",271.57,-44.79,1.55,3.14159,0.56,0.117,"#2a3038",null],["직원 휴게실(서)",274.15,-41.56,1.55,0.0,0.56,0.117,"#2a3038",null],["여직원 탈의실·사물함",276.79,-35.6,1.55,1.5708,0.56,0.117,"#2a3038",null],["남직원 탈의실·사물함",323.2128,-33.1696,1.55,-1.56867,0.56,0.117,"#2a3038",null],["직원 휴게실(동)",326.84,-41.41,1.55,0.0,0.56,0.117,"#2a3038",null],["방화문",279.187,-49.6,1.62,-1.5708,0.35,0.075,"#B23A2E",null],["방화문",279.253,-49.6,1.62,1.5708,0.35,0.075,"#B23A2E",null],["@run",279.025,-49.6,2.53,-1.5708,0.35,0.12,"#ffffff",null],["14F 계단 A",279.01,-50.92,1.55,-1.5708,0.46,0.117,"#2a3038",null],["방화문",277.2,-47.587,1.62,0.0,0.35,0.075,"#B23A2E",null],["방화문",277.2,-47.653,1.62,3.14159,0.35,0.075,"#B23A2E",null],["@run",277.2,-47.425,2.53,0.0,0.35,0.12,"#ffffff",null],["소화전",275.35,-47.525,1.4,0.0,0.56,0.117,"#ffffff",null],["소화기",275.35,-47.525,0.5,0.0,0.5,0.117,"#ffffff",null],["소화전",275.35,-47.53,2.02,0.0,0.36,0.117,"#F4F1EA","#B23A2E"],["층 안내",289.85,-47.76,1.86,3.14159,0.5,0.117,"#F4F1EA","#2B2D30"],["RF  옥상 정원",289.85,-47.762,1.72,3.14159,0.56,0.117,"#F4F1EA",null],["13F  문화홀",289.85,-47.762,1.615,3.14159,0.56,0.117,"#F4F1EA",null],["7F  식당가",289.85,-47.762,1.51,3.14159,0.56,0.117,"#F4F1EA",null],["1F  명품·화장품",289.85,-47.762,1.405,3.14159,0.56,0.117,"#F4F1EA",null],["B1  식품관",289.85,-47.762,1.3,3.14159,0.56,0.117,"#F4F1EA",null],["B5  주차장",289.85,-47.762,1.195,3.14159,0.56,0.117,"#F4F1EA",null],["차 번호 4자리",285.55,-48.142,1.47,3.14159,0.3,0.117,"#F4F1EA",null],["주차 위치 확인 · 정산",285.55,-48.135,1.82,3.14159,0.42,0.117,"#F4F1EA",null],["방화문",320.813,-49.6,1.62,1.5708,0.35,0.075,"#B23A2E",null],["방화문",320.747,-49.6,1.62,-1.5708,0.35,0.075,"#B23A2E",null],["@run",320.975,-49.6,2.53,1.5708,0.35,0.12,"#ffffff",null],["14F 계단 B",320.99,-48.28,1.55,1.5708,0.46,0.117,"#2a3038",null],["방화문",322.8,-47.587,1.62,0.0,0.35,0.075,"#B23A2E",null],["방화문",322.8,-47.653,1.62,3.14159,0.35,0.075,"#B23A2E",null],["@run",322.8,-47.425,2.53,0.0,0.35,0.12,"#ffffff",null],["소화전",320.95,-47.525,1.4,0.0,0.56,0.117,"#ffffff",null],["소화기",320.95,-47.525,0.5,0.0,0.5,0.117,"#ffffff",null],["소화전",320.95,-47.53,2.02,0.0,0.36,0.117,"#F4F1EA","#B23A2E"],["층 안내",314.65,-47.76,1.86,3.14159,0.5,0.117,"#F4F1EA","#2B2D30"],["RF  옥상 정원",314.65,-47.762,1.72,3.14159,0.56,0.117,"#F4F1EA",null],["13F  문화홀",314.65,-47.762,1.615,3.14159,0.56,0.117,"#F4F1EA",null],["7F  식당가",314.65,-47.762,1.51,3.14159,0.56,0.117,"#F4F1EA",null],["1F  명품·화장품",314.65,-47.762,1.405,3.14159,0.56,0.117,"#F4F1EA",null],["B1  식품관",314.65,-47.762,1.3,3.14159,0.56,0.117,"#F4F1EA",null],["B5  주차장",314.65,-47.762,1.195,3.14159,0.56,0.117,"#F4F1EA",null],["차 번호 4자리",310.35,-48.142,1.47,3.14159,0.3,0.117,"#F4F1EA",null],["주차 위치 확인 · 정산",310.35,-48.135,1.82,3.14159,0.42,0.117,"#F4F1EA",null],["층 안내",277.3528,-41.9128,1.86,-1.96932,0.5,0.117,"#F4F1EA","#2B2D30"],["RF  옥상 정원",277.351,-41.9136,1.72,-1.96932,0.56,0.117,"#F4F1EA",null],["13F  문화홀",277.351,-41.9136,1.615,-1.96932,0.56,0.117,"#F4F1EA",null],["7F  식당가",277.351,-41.9136,1.51,-1.96932,0.56,0.117,"#F4F1EA",null],["1F  명품·화장품",277.351,-41.9136,1.405,-1.96932,0.56,0.117,"#F4F1EA",null],["B1  식품관",277.351,-41.9136,1.3,-1.96932,0.56,0.117,"#F4F1EA",null],["B5  주차장",277.351,-41.9136,1.195,-1.96932,0.56,0.117,"#F4F1EA",null],["층 안내",323.5656,-38.7302,1.86,1.71509,0.5,0.117,"#F4F1EA","#2B2D30"],["RF  옥상 정원",323.5676,-38.7304,1.72,1.71509,0.56,0.117,"#F4F1EA",null],["13F  문화홀",323.5676,-38.7304,1.615,1.71509,0.56,0.117,"#F4F1EA",null],["7F  식당가",323.5676,-38.7304,1.51,1.71509,0.56,0.117,"#F4F1EA",null],["1F  명품·화장품",323.5676,-38.7304,1.405,1.71509,0.56,0.117,"#F4F1EA",null],["B1  식품관",323.5676,-38.7304,1.3,1.71509,0.56,0.117,"#F4F1EA",null],["B5  주차장",323.5676,-38.7304,1.195,1.71509,0.56,0.117,"#F4F1EA",null]],"finish":{"c4c1ba":[0.6,0.0,0.19,0],"f2f0eb":[0.9,0.0,0.19,0],"f4f3ef":[0.95,0.0,0.19,0],"dcc7a3":[0.55,0.0,0.19,1],"9caf94":[0.5,0.0,0.19,0],"c9cbcc":[0.35,0.9,0.68,2],"a7a9ab":[0.85,0.0,0.19,0],"b9976e":[0.6,0.0,0.19,1],"dad4ca":[0.9,0.0,0.19,0],"f4f1ea":[0.95,0.0,0.19,0],"8fa08a":[0.9,0.0,0.19,4],"9c9a95":[0.85,0.0,0.19,0],"cfd2d3":[0.55,0.3,0.19,2],"c9c2b5":[0.6,0.0,0.19,0],"8f9193":[0.5,0.4,0.19,2],"cfc6b6":[0.75,0.0,0.19,0],"e4dccd":[0.5,0.0,0.19,0],"ffffff":[0.65,0,0.23,0]},"access18":[[4,[267.86,-42.5,-0.22935,1.8,"card"],[266.1,-42.911,-0.22935,1.34,"card"]],[10,[331.98,-42.52,0.23535,1.8,"card"],[333.9,-42.98,0.23535,1.34,"card"]],[3,[275.6,-42.5,3.14159,1.8,"card"],[275.6,-42.5,3.14159,1.6,"card"]],[6,[274.41,-41.6,0.0,1.8,"card"],[275.6,-41.6,0.0,1.6,"open"]],[12,[324.39,-42.5,3.14159,1.8,"card"],[324.48,-42.5,3.14159,1.35,"card"]],[14,[325.52,-41.6,3.14159,1.8,"card"],[324.48,-41.6,3.14159,1.35,"open"]],[8,[272.32,-39,0.0,1.8,"card"],[272.32,-39,0.0,2.1,"card"]],[30,[276.86,-40.33,1.17227,1.8,"auto"],[276.89171993288,-40.31893088619495,1.3233081233762378,1.8167888245504928,"auto"]],[32,[323.17,-40.34,-1.42651,1.8,"auto"],[323.08761530701065,-40.319590484247385,-1.3221468188062193,1.793504489240242,"auto"]]],"safety18":[[330.2926,-42.2166,3.376863,0,60],[270.0107,-42.0992,2.91262,0,42],[303.5343,-47.8,3.141593,0,16],[265.7596,-39.0,0.0,1,50],[334.243,-39.0,0.0,1,56],[292.0,-55.1149,1.5708,1,38]],"plan197":{"customerDoors":[],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[18.57,63.02,21.09,65.44],"door":[19.83,63.02,"S",1.04],"automatic":true,"wheelchair":true,"baby":true}],"heads":[],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":true},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":true},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":true},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":true}],"shutters":[],"frontage":[]}},
{"h":64.1,"rise":4.2,"name":"백화점 사무실","zones":[["staff","점장실·회의실",[[[46.46,77.81],[48,77.69],[48,65.6],[32,65.6],[32,77.7],[35.37,77.9],[37.22,77.97],[39.99,78],[42.76,77.97]]]],["staff","영업지원팀",[[[17.22,59.45],[17.06,59.07],[16.87,58.4],[15,58.83],[15,59.6],[11.71,59.6],[4,61.4],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9,72.73],[9,62.6],[14.5,62.6],[14.5,60.5],[17.78,60.5]]]],["staff","MD팀",[[[16.6,56.23],[16.6,52.7],[4,52.7],[4,61.4],[11.71,59.6],[4.05,59.6],[4.05,57],[15,57],[15,58.83],[16.87,58.4],[16.67,57.46]]]],["staff","고객관리팀",[[[75.99,61.48],[76,52.7],[63.4,52.7],[63.38,56.96],[63.16,58.4],[65,58.84],[65,57],[75.95,57],[75.95,59.6],[68.15,59.6]]]],["staff","총무·시설팀",[[[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[75.99,61.48],[68.15,59.6],[65,59.6],[65,58.84],[63.16,58.4],[62.98,58.94],[62.62,59.79],[62.45,60.13],[62.21,60.5],[65.5,60.5],[65.5,62.6],[71,62.6],[71,72.72],[71.42,72.4],[72.1,71.77]]]],["shaft","막음(화장실 뒤 배관 샤프트)",[[[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,73.3],[11.8,73.3],[11.8,72.6],[9,72.6],[9,72.73],[9.29,72.96],[10.05,73.48]]]],["shaft","막음(화장실 뒤 배관 샤프트)",[[[68.3,74.36],[69.13,73.95],[69.93,73.49],[71,72.72],[71,72.6],[68.2,72.6],[68.2,73.3],[64.8,73.3],[64.79,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72]]]]],"cores":[["wc","A","여자 화장실",[[12.4,65],[14.5,65],[14.5,65.6],[15.2,65.6],[15.2,73.3],[12.4,73.3]]],["wc","A","남자 화장실",[[9,65.6],[12.4,65.6],[12.4,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]],["hall","A","화장실 앞",[[11.8,65],[14.5,65],[14.5,62.6],[9,62.6],[9,65.6],[11.8,65.6]]],["stair","A","계단",[[23.2,65.6],[19.2,65.6],[19.2,73.6],[23.2,73.6]]],["vest","A","부속실",[[15.2,65.6],[15.2,69.6],[19.2,69.6],[19.2,65.6]]],["ev","A","비상용 EV",[[15.2,72.2],[19.2,72.2],[19.2,69.6],[15.2,69.6]]],["hall","A","EV 홀",[[26.29,76.65],[28.91,76.65],[28.91,69.55],[32,69.55],[32,65.6],[23.2,65.6],[23.2,69.55],[26.29,69.55]]],["ev","A","고객 EV 1",[[26.29,69.55],[23.2,69.55],[23.2,73.1],[26.29,73.1]]],["ev","A","고객 EV 2",[[26.29,73.1],[23.2,73.1],[23.2,76.65],[26.29,76.65]]],["ev","A","고객 EV 3",[[28.91,73.1],[32,73.1],[32,69.55],[28.91,69.55]]],["ev","A","고객 EV 4",[[32,76.65],[32,73.1],[28.91,73.1],[28.91,76.65]]],["shaft","A","설비 샤프트",[[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32,77.7],[32,76.65],[23.2,76.65],[23.2,73.6],[19.2,73.6],[19.2,72.2],[15.2,72.2]]],["wc","B","여자 화장실",[[67.6,65],[65.5,65],[65.5,65.6],[64.8,65.6],[64.8,73.3],[67.6,73.3]]],["wc","B","남자 화장실",[[71,65.6],[67.6,65.6],[67.6,73.3],[68.2,73.3],[68.2,72.6],[71,72.6]]],["hall","B","화장실 앞",[[71,65.6],[71,62.6],[65.5,62.6],[65.5,65],[68.2,65],[68.2,65.6]]],["stair","B","계단",[[56.8,65.6],[56.8,73.6],[60.8,73.6],[60.8,65.6]]],["vest","B","부속실",[[60.8,69.6],[64.8,69.6],[64.8,65.6],[60.8,65.6]]],["ev","B","비상용 EV",[[64.8,72.2],[64.8,69.6],[60.8,69.6],[60.8,72.2]]],["hall","B","EV 홀",[[48,65.6],[48,69.55],[51.09,69.55],[51.09,76.65],[53.71,76.65],[53.71,69.55],[56.8,69.55],[56.8,65.6]]],["ev","B","고객 EV 1",[[53.71,69.55],[53.71,73.1],[56.8,73.1],[56.8,69.55]]],["ev","B","고객 EV 2",[[53.71,73.1],[53.71,76.65],[56.8,76.65],[56.8,73.1]]],["ev","B","고객 EV 3",[[51.09,73.1],[51.09,69.55],[48,69.55],[48,73.1]]],["ev","B","고객 EV 4",[[51.09,73.1],[48,73.1],[48,76.65],[51.09,76.65]]],["shaft","B","설비 샤프트",[[60.2,76.08],[62.92,75.53],[64.8,75.35],[64.8,72.2],[60.8,72.2],[60.8,73.6],[56.8,73.6],[56.8,76.65],[48,76.65],[48,77.69],[49.22,77.61],[51.06,77.43],[53.81,77.1],[56.56,76.71]]],["ev","W2","화물 EV",[[4.05,57],[4.05,59.6],[8,59.6],[8,57]]],["hall","W2","화물 홀",[[15,59.6],[15,57],[8,57],[8,59.6]]],["ev","E2","화물 EV",[[75.95,57],[72,57],[72,59.6],[75.95,59.6]]],["hall","E2","화물 홀",[[65,59.6],[72,59.6],[72,57],[65,57]]],["wc","W","장애인·가족 겸용 화장실",[[18.57,63.02],[21.09,63.02],[21.09,65.44],[18.57,65.44]]]],"edges":[[276.5,-35.39,1.5708,1.38,0.2],[276.5,-37.98,1.5708,0.2,0.2],[276.535,-38.775,1.51979,1.382,0.2],[276.707,-40.087,1.35104,1.24,0.2],[276.904,-40.899,1.27972,0.418,0.2],[277.048,-41.299,1.17247,0.412,0.2],[277.412,-42.022,1.08031,1.19,0.2],[277.05575,-42.4,0.0,0.5115,0.2],[275.09,-42.4,0.0,1.18,0.2],[274.4,-43.427,1.5708,1.855,0.2],[274.5,-44.627,1.5708,0.545,0.1],[275.4,-47.6,0.0,1.8,0.1],[278.55,-47.6,0.0,0.9,0.1],[281,-47.7,0.0,4,0.2],[284.55,-47.6,0.0,3.1,0.1],[290.55,-47.6,0.0,2.9,0.1],[295.55,-47.7,0.0,7.1,0.2],[304.45,-47.7,0.0,7.1,0.2],[309.45,-47.6,0.0,2.9,0.1],[315.2,-47.6,0.0,2.6,0.1],[318.5,-47.7,0.0,4,0.2],[321.2,-47.6,0.0,1.4,0.1],[324.6,-47.6,0.0,1.8,0.1],[325.5,-44.627,-1.5708,0.545,0.1],[325.6,-43.427,-1.5708,1.855,0.2],[324.905,-42.4,0.0,1.19,0.2],[322.935,-42.4,0.0,0.51,0.2],[322.414,-42.369,-0.99555,0.441,0.2],[322.624,-42.005,-1.10715,0.38,0.2],[322.943,-41.268,-1.18101,1.211,0.2],[323.242,-40.423,-1.33455,0.555,0.2],[323.379,-39.69,-1.41815,0.921,0.2],[323.47,-38.968,-1.49372,0.522,0.2],[323.49,-38.58,-1.5688,0.24,0.2],[323.498,-35.68,-1.5688,1.96,0.2],[308.1,-55.579,-1.5708,8.221,0.2],[307.9,-50.974,-1.5708,0.989,0.2],[307.9,-48.14,-1.5708,1.08,0.2],[292.1,-48.135,1.5708,1.07,0.2],[292.1,-50.971,1.5708,1.002,0.2],[291.9,-55.586,1.5708,8.228,0.2],[275.935,-40.615,2.91577,1.919,0.2],[275.1,-41.215,1.5708,0.77,0.2],[274.77,-41.7,3.14159,0.46,0.2],[272.225,-41.7,3.14159,1.03,0.2],[271.251,-41.81,2.91262,0.99,0.2],[269.777,-42.051,2.91262,1.99,0.2],[266.307,-42.947,-0.3446138,1.43858,0.2],[264.275,-43.2945,-0.363147,0.588371,0.2],[269.175,-44.5,0.0,0.35,0.2],[272.825,-44.5,0.0,3.35,0.2],[274.4,-44.39,-1.5708,0.42,0.2],[276.5,-38.055,-1.5708,0.35,0.2],[269.795,-41.7,3.14159,3.83,0.2],[265.965,-41.5,3.14159,3.83,0.2],[266.041,-39.1,0.0,3.982,0.2],[269.776,-38.9,0.0,3.488,0.2],[274.16,-38.9,0.0,1.68,0.2],[275.1,-39.915,1.5708,1.83,0.2],[323.369,-39.695,1.72231,0.486,0.2],[324.08,-40.62,0.23504,1.892,0.2],[324.9,-39.92,-1.5708,1.84,0.2],[325.84,-38.9,0.0,1.68,0.2],[330.224,-38.9,0.0,3.488,0.2],[333.959,-39.1,0.0,3.982,0.2],[334,-41.5,3.14159,3.9,0.2],[330.1,-41.7,3.14159,3.9,0.2],[328.588,-41.808,0.23527,0.949,0.2],[330.089,-42.065,0.23527,2.09,0.2],[333.648916,-42.91925,0.2360778,1.446657,0.2],[335.676941,-43.40542,0.2333008,0.644314,0.2],[327.675,-41.7,3.14159,0.95,0.2],[325.2,-41.7,3.14159,0.4,0.2],[324.9,-41.22,-1.5708,0.76,0.2],[325.6,-44.39,1.5708,0.42,0.2],[327.175,-44.5,0.0,3.35,0.2],[330.825,-44.5,0.0,0.35,0.2],[275.3,-56.33,-1.5708,2.06,0.2],[324.695,-56.33,1.5758,2.06,0.2],[274.5,-44.75,-1.5708,0.3,0.1],[281.2,-47.7,3.14159,4,0.2],[279.3,-48.15,1.5708,1.1,0.2],[279.3,-51.05,1.5708,1.1,0.2],[279.2,-53.6,1.5708,4,0.2],[281.2,-55.6,0.0,4,0.2],[283.2,-53.6,-1.5708,4,0.2],[283.1,-49.6,-1.5708,4,0.2],[275.75,-51.7,0.0,1.1,0.2],[278.65,-51.7,0.0,1.1,0.2],[278.65,-47.6,3.14159,1.1,0.1],[275.75,-47.6,3.14159,1.1,0.1],[277.2,-54.2,0.0,4,0.2],[279.2,-53.117,-1.5708,1.3,0.2],[287.6,-58.75,0.0,2.62,0.2],[289.01,-55.1,-1.5708,7.1,0.2],[290.455,-51.65,0.0,3.09,0.2],[284.178,-47.6,3.14159,1.956,0.1],[284.745,-51.65,0.0,3.09,0.2],[286.19,-55.1,1.5708,7.1,0.2],[283.2,-53.103,1.5708,1.331,0.2],[284.745,-55.1,0.0,3.09,0.2],[286.19,-54.434,-1.5708,1.331,0.2],[283.2,-57.097,1.5708,3.106,0.2],[286.19,-55.766,-1.5708,1.331,0.2],[290.455,-55.1,0.0,3.09,0.2],[291.9,-54.656,-1.5708,0.888,0.2],[289.01,-54.434,1.5708,1.331,0.2],[291.9,-55.544,-1.5708,0.887,0.2],[289.01,-55.766,1.5708,1.331,0.2],[290.455,-58.65,0.0,3.09,0.2],[289.8,-58.65,3.14159,1.467,0.2],[285.47825,-58.65,3.14159,1.6235,0.2],[325.5,-44.75,1.5708,0.3,0.1],[316.9,-49.6,1.5708,4,0.2],[316.8,-53.6,1.5708,4,0.2],[318.8,-55.6,0.0,4,0.2],[320.8,-53.6,-1.5708,4,0.2],[320.7,-51.05,-1.5708,1.1,0.2],[320.7,-48.15,-1.5708,1.1,0.2],[318.8,-47.7,3.14159,4,0.2],[321.35,-51.7,0.0,1.1,0.2],[324.25,-51.7,0.0,1.1,0.2],[324.25,-47.6,3.14159,1.1,0.1],[321.35,-47.6,3.14159,1.1,0.1],[320.8,-53.117,1.5708,1.3,0.2],[322.8,-54.2,0.0,4,0.2],[309.545,-51.65,0.0,3.09,0.2],[310.99,-55.1,1.5708,7.1,0.2],[312.4,-58.75,0.0,2.62,0.2],[313.81,-55.1,-1.5708,7.1,0.2],[315.255,-51.65,0.0,3.09,0.2],[315.822,-47.6,3.14159,1.956,0.1],[313.81,-54.434,1.5708,1.331,0.2],[315.255,-55.1,0.0,3.09,0.2],[316.8,-53.103,-1.5708,1.331,0.2],[313.81,-55.766,1.5708,1.331,0.2],[314.593,-58.65,0.0,1.766,0.2],[316.8,-57.097,-1.5708,3.106,0.2],[310.99,-54.434,-1.5708,1.331,0.2],[308.1,-54.656,1.5708,0.888,0.2],[309.545,-55.1,0.0,3.09,0.2],[308.1,-55.544,1.5708,0.887,0.2],[309.545,-58.65,0.0,3.09,0.2],[310.99,-55.766,-1.5708,1.331,0.2],[314.6,-58.65,3.14159,1.467,0.2],[310.2,-58.65,3.14159,1.467,0.2],[267.9,-41.4,-1.5708,0.4,0.2],[267.9,-39.2,-1.5708,0.4,0.2],[270.75,-41.7,0.0,3.5,0.2],[332.1,-39.2,1.5708,0.4,0.2],[332.1,-41.4,1.5708,0.4,0.2],[327.6,-41.7,0.0,0.8,0.2],[269.35,-47.6,0.0,0.7,0.082,"wc"],[271.75,-47.6,0.0,1.3,0.082,"wc"],[272.6,-47.0,0.0,0.4,0.082,"wc"],[274.35,-47.0,0.0,0.3,0.082,"wc"],[273.5,-55.3,0.0,3.4,0.082,"wc"],[272.4,-47.3,1.5708,0.6,0.082,"wc"],[274.5,-47.15,1.5708,0.9,0.082,"wc"],[275.2,-51.45,1.5708,7.7,0.082,"wc"],[271.8,-54.95,1.5708,0.7,0.082,"wc"],[269.0,-49.6,1.5708,10.0,0.082,"wc"],[270.4,-54.6,0.0,2.8,0.082,"wc"],[330.65,-47.6,3.14159,0.7,0.082,"wc"],[328.25,-47.6,3.14159,1.3,0.082,"wc"],[327.4,-47.0,3.14159,0.4,0.082,"wc"],[325.65,-47.0,3.14159,0.3,0.082,"wc"],[326.5,-55.3,3.14159,3.4,0.082,"wc"],[327.6,-47.3,1.5708,0.6,0.082,"wc"],[325.5,-47.15,1.5708,0.9,0.082,"wc"],[324.8,-51.45,1.5708,7.7,0.082,"wc"],[328.2,-54.95,1.5708,0.7,0.082,"wc"],[331.0,-49.6,1.5708,10.0,0.082,"wc"],[329.6,-54.6,3.14159,2.8,0.082,"wc"],[267.86,-42.5,-0.22935,1.813,0.2],[331.98,-42.52,0.23535,1.813,0.2]],"doors":[[300,-47.6,0.0,1.8,"card"],[292,-49.57,1.5708,1.8,"card"],[308,-49.58,-1.5708,1.8,"card"],[276.24,-42.5,3.14159,1.12,"card"],[265.09,-43.19,0,1.08,"card"],[270.25,-44.6,0.0,1.8,"card"],[273.64,-41.6,3.14159,1.8,"card"],[276.6,-36.98,-1.5708,1.8,"card"],[272.42,-39,0.0,1.8,"card"],[323.39,-37.56,1.5733,1.8,"card"],[334.857846,-43.209686,0.23535,1.04,"card"],[327.58,-39,0.0,1.8,"card"],[323.75,-42.5,3.14159,1.12,"card"],[329.75,-44.6,0.0,1.8,"card"],[326.3,-41.6,0.0,1.8,"card"],[273.5,-47,3.14159,1.4,"wc"],[270.4,-47.6,3.14159,1.4,"wc"],[274.5,-45.8,-1.5708,1.8,"open"],[279.2,-49.6,1.5708,1.8,"fire"],[277.2,-47.6,3.14159,1.8,"fire"],[277.2,-51.6,0.0,1.8,"ev"],[287.6,-47.6,0.0,3,"auto"],[326.5,-47,3.14159,1.4,"wc"],[329.6,-47.6,3.14159,1.4,"wc"],[325.5,-45.8,1.5708,1.8,"open"],[320.8,-49.6,-1.5708,1.8,"fire"],[322.8,-47.6,3.14159,1.8,"fire"],[322.8,-51.6,0.0,1.8,"ev"],[312.4,-47.6,0.0,3,"auto"],[268,-40.3,-1.5708,1.8,"ev"],[332,-40.3,1.5708,1.8,"ev"],[279.83,-45.02,0,1.04,"slide","wc197"]],"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,52.7],[60,52.7],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.98,61.21],[49.23,61.53],[47.39,61.7],[44.62,61.88],[41.85,61.98],[40,62],[36.61,61.93],[33.84,61.79],[32,61.65],[29.24,61.36],[26.49,60.98],[23.76,60.53],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,52.7],[4,52.7],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[37.22,77.97]]],"bridges":[],"signSource":{"labels":85,"wall":49,"hanging":2,"objects":14},"hardware":[["카드리더",301.2,-47.6,3.14159],["문옆판",301.32,-47.43,3.14159],["카드리더",292,-50.77,-1.5708],["카드리더",308,-48.38,1.5708],["카드리더",275.04,-42.5,0.0],["카드리더",264.443,-43.231,-2.778],["카드리더",271.45,-44.6,3.14159],["문옆판",271.57,-44.77,3.14159],["카드리더",272.44,-41.6,0.0],["문옆판",272.32,-41.43,0.0],["카드리더",276.6,-35.78,1.5708],["문옆판",276.77,-35.66,1.5708],["카드리더",265.74,-43.15,-0.3446],["카드리더",273.62,-39,3.14159],["카드리더",323.39,-38.76,-1.5683],["문옆판",323.22,-38.88,-1.5683],["카드리더",334.17,-43.045,-2.90624],["카드리더",328.78,-39,3.14159],["카드리더",322.55,-42.5,0.0],["카드리더",335.456,-43.354,-2.90624],["카드리더",330.95,-44.6,3.14159],["카드리더",327.5,-41.6,3.14159],["문옆판",327.62,-41.43,3.14159],["화장실골목판",274.55,-47.16,1.5708],["문옆판",279.03,-50.92,-1.5708],["CCTV",279.17,-51.1,-1.5708],["소화전함",275.35,-47.57,0.0],["CCTV",275.7,-47.57,0.0],["호출버튼",278.45,-51.43,3.14159],["CCTV",278.7,-51.57,3.14159],["층안내판",289.85,-47.72,3.14159],["CCTV",289.7,-47.57,3.14159],["화장실골목판",325.45,-47.16,-1.5708],["문옆판",320.97,-48.28,1.5708],["소화전함",320.95,-47.57,0.0],["호출버튼",324.05,-51.43,3.14159],["층안내판",314.65,-47.72,3.14159],["호출버튼",268.17,-39.05,1.5708],["호출버튼",263.88,-39.05,1.5708],["호출버튼",331.83,-41.55,-1.5708],["호출버튼",336.16,-41.55,-1.56979]],"labels":[["점장실·회의실",301.32,-47.41,1.55,0.0,0.56,0.117,"#2a3038",null],["영업지원팀",271.57,-44.79,1.55,3.14159,0.56,0.117,"#2a3038",null],["영업지원팀",272.32,-41.41,1.55,0.0,0.56,0.117,"#2a3038",null],["MD팀",276.79,-35.66,1.55,1.5708,0.56,0.117,"#2a3038",null],["고객관리팀",323.1967,-38.8795,1.55,-1.5683,0.56,0.117,"#2a3038",null],["총무·시설팀",327.62,-41.41,1.55,0.0,0.56,0.117,"#2a3038",null],["방화문",279.187,-49.6,1.62,-1.5708,0.35,0.075,"#B23A2E",null],["방화문",279.253,-49.6,1.62,1.5708,0.35,0.075,"#B23A2E",null],["@run",279.025,-49.6,2.53,-1.5708,0.35,0.12,"#ffffff",null],["15F 계단 A",279.01,-50.92,1.55,-1.5708,0.46,0.117,"#2a3038",null],["방화문",277.2,-47.587,1.62,0.0,0.35,0.075,"#B23A2E",null],["방화문",277.2,-47.653,1.62,3.14159,0.35,0.075,"#B23A2E",null],["@run",277.2,-47.425,2.53,0.0,0.35,0.12,"#ffffff",null],["소화전",275.35,-47.525,1.4,0.0,0.56,0.117,"#ffffff",null],["소화기",275.35,-47.525,0.5,0.0,0.5,0.117,"#ffffff",null],["소화전",275.35,-47.53,2.02,0.0,0.36,0.117,"#F4F1EA","#B23A2E"],["층 안내",289.85,-47.76,1.86,3.14159,0.5,0.117,"#F4F1EA","#2B2D30"],["RF  옥상 정원",289.85,-47.762,1.72,3.14159,0.56,0.117,"#F4F1EA",null],["13F  문화홀",289.85,-47.762,1.615,3.14159,0.56,0.117,"#F4F1EA",null],["7F  식당가",289.85,-47.762,1.51,3.14159,0.56,0.117,"#F4F1EA",null],["1F  명품·화장품",289.85,-47.762,1.405,3.14159,0.56,0.117,"#F4F1EA",null],["B1  식품관",289.85,-47.762,1.3,3.14159,0.56,0.117,"#F4F1EA",null],["B5  주차장",289.85,-47.762,1.195,3.14159,0.56,0.117,"#F4F1EA",null],["차 번호 4자리",285.55,-48.142,1.47,3.14159,0.3,0.117,"#F4F1EA",null],["주차 위치 확인 · 정산",285.55,-48.135,1.82,3.14159,0.42,0.117,"#F4F1EA",null],["방화문",320.813,-49.6,1.62,1.5708,0.35,0.075,"#B23A2E",null],["방화문",320.747,-49.6,1.62,-1.5708,0.35,0.075,"#B23A2E",null],["@run",320.975,-49.6,2.53,1.5708,0.35,0.12,"#ffffff",null],["15F 계단 B",320.99,-48.28,1.55,1.5708,0.46,0.117,"#2a3038",null],["방화문",322.8,-47.587,1.62,0.0,0.35,0.075,"#B23A2E",null],["방화문",322.8,-47.653,1.62,3.14159,0.35,0.075,"#B23A2E",null],["@run",322.8,-47.425,2.53,0.0,0.35,0.12,"#ffffff",null],["소화전",320.95,-47.525,1.4,0.0,0.56,0.117,"#ffffff",null],["소화기",320.95,-47.525,0.5,0.0,0.5,0.117,"#ffffff",null],["소화전",320.95,-47.53,2.02,0.0,0.36,0.117,"#F4F1EA","#B23A2E"],["층 안내",314.65,-47.76,1.86,3.14159,0.5,0.117,"#F4F1EA","#2B2D30"],["RF  옥상 정원",314.65,-47.762,1.72,3.14159,0.56,0.117,"#F4F1EA",null],["13F  문화홀",314.65,-47.762,1.615,3.14159,0.56,0.117,"#F4F1EA",null],["7F  식당가",314.65,-47.762,1.51,3.14159,0.56,0.117,"#F4F1EA",null],["1F  명품·화장품",314.65,-47.762,1.405,3.14159,0.56,0.117,"#F4F1EA",null],["B1  식품관",314.65,-47.762,1.3,3.14159,0.56,0.117,"#F4F1EA",null],["B5  주차장",314.65,-47.762,1.195,3.14159,0.56,0.117,"#F4F1EA",null],["차 번호 4자리",310.35,-48.142,1.47,3.14159,0.3,0.117,"#F4F1EA",null],["주차 위치 확인 · 정산",310.35,-48.135,1.82,3.14159,0.42,0.117,"#F4F1EA",null]],"finish":{"8a8c8e":[1.0,0.0,0.19,4],"f2f0eb":[0.9,0.0,0.19,0],"dce3ea":[0.9,0.0,0.19,0],"e8dfd3":[0.9,0.0,0.19,0],"dde6da":[0.9,0.0,0.19,0],"e6e1ea":[0.9,0.0,0.19,0],"f4f3ef":[0.95,0.0,0.19,0],"c8ae86":[0.55,0.0,0.19,1],"3c3f43":[0.9,0.0,0.19,0],"9ea3a0":[0.95,0.0,0.19,4],"5f6166":[1.0,0.0,0.19,4],"6b4a33":[0.5,0.0,0.19,1],"7b7f84":[0.9,0.0,0.19,4],"c9c2b5":[0.6,0.0,0.19,0],"8f9193":[0.5,0.0,0.19,0],"b9bbbd":[0.35,0.9,0.68,2],"cfc6b6":[0.75,0.0,0.19,0],"e4dccd":[0.5,0.0,0.19,0],"f4f1ea":[0.95,0.0,0.19,0],"a9b6bc":[0.1,0.0,0.19,0],"ffffff":[0.65,0,0.23,0]},"access18":[[4,[267.86,-42.5,-0.22935,1.8,"card"],[266.1,-42.911,-0.22935,1.34,"card"]],[10,[331.98,-42.52,0.23535,1.8,"card"],[333.9,-42.98,0.23535,1.34,"card"]],[32,[335.994,-40.3,1.5718,1.8,"ev"],null],[30,[264.05,-40.3,-1.5708,1.8,"ev"],null]],"safety18":[[334.6879,-41.6,3.14159,0,65],[265.2921,-41.6,3.14159,0,54],[270.7087,-39.0,3.141593,1,56],[326.005,-38.8,0.0,1,62],[292.0,-56.5283,1.5708,1,40],[315.611,-47.55,6.283183,0,131],[285.945,-51.55,0.0,1,97]],"plan197":{"customerDoors":[],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[18.57,63.02,21.09,65.44],"door":[19.83,63.02,"S",1.04],"automatic":true,"wheelchair":true,"baby":true}],"heads":[],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":true},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":true},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":true},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":true}],"shutters":[],"frontage":[]}},
{"h":68.3,"rise":4.2,"name":"전망 레스토랑","zones":[["fnb","전망 레스토랑 1",[[[46.46,77.81],[48,77.69],[48,65.6],[31.8,65.6],[31.8,69.55],[32,69.55],[32,77.7],[35.37,77.9],[37.22,77.97],[39.99,78],[42.76,77.97]]]],["fnb","전망 레스토랑 2",[[[4.0,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68.0],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.0,72.73],[9.0,62.6],[14.5,62.6],[14.5,60.5],[17.78,60.5],[17.22,59.45],[17.06,59.07],[16.94,58.67],[16.72,57.75],[7.525,57.75],[7.525,59.8],[4.525,59.8],[4.525,57.75],[4.0,57.75]]]],["fnb","전망 바",[[[75.99,61.48],[75.99,57.75],[75.475,57.75],[75.475,59.8],[72.475,59.8],[72.475,57.75],[63.27,57.75],[63.16,58.4]]]],["fnb","전망 레스토랑 3",[[[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[75.99,61.48],[63.16,58.4],[62.98,58.94],[62.62,59.79],[62.45,60.13],[62.21,60.5],[64.65,60.5],[65.5,60.61],[65.5,62.6],[71,62.6],[71,72.72],[71.42,72.4],[72.1,71.77]]]],["shaft","막음(화장실 뒤 배관 샤프트)",[[[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,73.3],[11.8,73.3],[11.8,72.6],[9,72.6],[9,72.73],[9.29,72.96],[10.05,73.48]]]],["shaft","막음(화장실 뒤 배관 샤프트)",[[[68.3,74.36],[69.13,73.95],[69.93,73.49],[71,72.72],[71,72.6],[68.2,72.6],[68.2,73.3],[64.8,73.3],[64.79,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72]]]]],"cores":[["wc","A","여자 화장실",[[12.4,65],[14.5,65],[14.5,65.6],[15.2,65.6],[15.2,73.3],[12.4,73.3]]],["wc","A","남자 화장실",[[9,65.6],[12.4,65.6],[12.4,73.3],[11.8,73.3],[11.8,72.6],[9,72.6]]],["hall","A","화장실 앞",[[11.8,65],[14.5,65],[14.5,62.6],[9,62.6],[9,65.6],[11.8,65.6]]],["stair","A","계단",[[23.2,65.6],[19.2,65.6],[19.2,73.6],[23.2,73.6]]],["vest","A","부속실",[[15.2,65.6],[15.2,69.6],[19.2,69.6],[19.2,65.6]]],["ev","A","비상용 EV",[[15.2,72.2],[19.2,72.2],[19.2,69.6],[15.2,69.6]]],["hall","A","EV 홀",[[26.29,76.65],[28.91,76.65],[28.91,69.55],[32,69.55],[32,65.6],[23.2,65.6],[23.2,69.55],[26.29,69.55]]],["ev","A","고객 EV 1",[[26.29,69.55],[23.2,69.55],[23.2,73.1],[26.29,73.1]]],["ev","A","고객 EV 2",[[26.29,73.1],[23.2,73.1],[23.2,76.65],[26.29,76.65]]],["ev","A","고객 EV 3",[[28.91,73.1],[32,73.1],[32,69.55],[28.91,69.55]]],["ev","A","고객 EV 4",[[32,76.65],[32,73.1],[28.91,73.1],[28.91,76.65]]],["shaft","A","설비 샤프트",[[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32,77.7],[32,76.65],[23.2,76.65],[23.2,73.6],[19.2,73.6],[19.2,72.2],[15.2,72.2]]],["wc","B","여자 화장실",[[67.6,65],[65.5,65],[65.5,65.6],[64.8,65.6],[64.8,73.3],[67.6,73.3]]],["wc","B","남자 화장실",[[71,65.6],[67.6,65.6],[67.6,73.3],[68.2,73.3],[68.2,72.6],[71,72.6]]],["hall","B","화장실 앞",[[71,65.6],[71,62.6],[65.5,62.6],[65.5,65],[68.2,65],[68.2,65.6]]],["stair","B","계단",[[56.8,65.6],[56.8,73.6],[60.8,73.6],[60.8,65.6]]],["vest","B","부속실",[[60.8,69.6],[64.8,69.6],[64.8,65.6],[60.8,65.6]]],["ev","B","비상용 EV",[[64.8,72.2],[64.8,69.6],[60.8,69.6],[60.8,72.2]]],["hall","B","EV 홀",[[48,65.6],[48,69.55],[51.09,69.55],[51.09,76.65],[53.71,76.65],[53.71,69.55],[56.8,69.55],[56.8,65.6]]],["ev","B","고객 EV 1",[[53.71,69.55],[53.71,73.1],[56.8,73.1],[56.8,69.55]]],["ev","B","고객 EV 2",[[53.71,73.1],[53.71,76.65],[56.8,76.65],[56.8,73.1]]],["ev","B","고객 EV 3",[[51.09,73.1],[51.09,69.55],[48,69.55],[48,73.1]]],["ev","B","고객 EV 4",[[51.09,73.1],[48,73.1],[48,76.65],[51.09,76.65]]],["shaft","B","설비 샤프트",[[60.2,76.08],[62.92,75.53],[64.8,75.35],[64.8,72.2],[60.8,72.2],[60.8,73.6],[56.8,73.6],[56.8,76.65],[48,76.65],[48,77.69],[49.22,77.61],[51.06,77.43],[53.81,77.1],[56.56,76.71]]],["wc","W","장애인·가족 겸용 화장실",[[18.57,63.02],[21.09,63.02],[21.09,65.44],[18.57,65.44]]],["shaft","OH-1W","서측 W10·E10 화물 EV 승강로 상부",[[4.525,57.75],[7.525,57.75],[7.525,59.8],[4.525,59.8]]],["shaft","OH-1E","동측 W10·E10 화물 EV 승강로 상부",[[72.475,57.75],[75.475,57.75],[75.475,59.8],[72.475,59.8]]]],"edges":[[276.89,-40.41,1.31902,1.363,0.1],[277.14,-41.26,1.17247,0.412,0.1],[277.5,-41.975,1.08031,1.19,0.1],[277.236,-42.5,3.14159,0.15,0.1],[274.93,-42.5,3.14159,0.861,0.1],[274.5,-43.7,1.5708,2.4,0.1],[275.4,-47.6,0.0,1.8,0.1],[278.55,-47.6,0.0,0.9,0.1],[281,-47.7,0.0,4,0.2],[284.55,-47.6,0.0,3.1,0.1],[291.337,-47.6,0.0,4.474,0.1],[305.9,-47.6,0.0,10,0.1],[315.2,-47.6,0.0,2.6,0.1],[318.5,-47.7,0.0,4,0.2],[321.2,-47.6,0.0,1.4,0.1],[324.6,-47.6,0.0,1.8,0.1],[325.5,-43.755,-1.5708,2.29,0.1],[325.075,-42.555,3.2702892,0.857088,0.1],[322.765,-42.5,3.14159,0.17,0.1],[322.33,-42.315,-0.99555,0.441,0.1],[322.715,-41.535,-1.15145,1.303,0.1],[323.07,-40.67,-1.24936,0.569,0.1],[308.1,-55.579,-1.5708,8.221,0.2],[308,-50.974,-1.5708,0.989,0.1],[308,-48.14,-1.5708,1.08,0.1],[291.8,-48.135,1.5708,1.07,0.1],[291.8,-51.01,1.5708,1.08,0.1],[291.9,-55.586,1.5708,8.228,0.2],[269.175,-44.6,0.0,0.35,0.1],[272.825,-44.6,0.0,3.35,0.1],[274.5,-44.39,-1.5708,0.42,0.1],[325.928,-41.064,0.23527,5.692,0.1],[333.218,-42.814,0.23527,5.702,0.1],[325.5,-44.39,1.5708,0.42,0.1],[327.175,-44.6,0.0,3.35,0.1],[330.825,-44.6,0.0,0.35,0.1],[275.3,-56.33,-1.5708,2.06,0.2],[324.695,-56.33,1.5758,2.06,0.2],[274.5,-44.75,-1.5708,0.3,0.1],[281.2,-47.7,3.14159,4,0.2],[279.3,-48.15,1.5708,1.1,0.2],[279.3,-51.05,1.5708,1.1,0.2],[279.2,-53.6,1.5708,4,0.2],[281.2,-55.6,0.0,4,0.2],[283.2,-53.6,-1.5708,4,0.2],[283.1,-49.6,-1.5708,4,0.2],[275.75,-51.7,0.0,1.1,0.2],[278.65,-51.7,0.0,1.1,0.2],[278.65,-47.6,3.14159,1.1,0.1],[275.75,-47.6,3.14159,1.1,0.1],[277.2,-54.2,0.0,4,0.2],[279.2,-53.117,-1.5708,1.3,0.2],[287.6,-58.75,0.0,2.62,0.2],[289.01,-58.038,-1.5708,1.225,0.2],[289.01,-55.1,-1.5708,2.45,0.2],[289.01,-52.163,-1.5708,1.225,0.2],[290.455,-51.65,0.0,3.09,0.2],[284.178,-47.6,3.14159,1.956,0.1],[284.745,-51.65,0.0,3.09,0.2],[286.19,-55.1,1.5708,7.1,0.2],[283.2,-53.103,1.5708,1.331,0.2],[284.745,-55.1,0.0,3.09,0.2],[286.19,-54.434,-1.5708,1.331,0.2],[283.2,-57.097,1.5708,3.106,0.2],[286.19,-55.766,-1.5708,1.331,0.2],[290.455,-55.1,0.0,3.09,0.2],[291.9,-54.656,-1.5708,0.888,0.2],[289.01,-54.488,1.5708,1.225,0.2],[291.9,-55.544,-1.5708,0.887,0.2],[289.01,-55.712,1.5708,1.225,0.2],[290.455,-58.65,0.0,3.09,0.2],[289.8,-58.65,3.14159,1.467,0.2],[285.47825,-58.65,3.14159,1.6235,0.2],[325.5,-44.75,1.5708,0.3,0.1],[316.9,-49.6,1.5708,4,0.2],[316.8,-53.6,1.5708,4,0.2],[318.8,-55.6,0.0,4,0.2],[320.8,-53.6,-1.5708,4,0.2],[320.7,-51.05,-1.5708,1.1,0.2],[320.7,-48.15,-1.5708,1.1,0.2],[318.8,-47.7,3.14159,4,0.2],[321.35,-51.7,0.0,1.1,0.2],[324.25,-51.7,0.0,1.1,0.2],[324.25,-47.6,3.14159,1.1,0.1],[321.35,-47.6,3.14159,1.1,0.1],[320.8,-53.117,1.5708,1.3,0.2],[322.8,-54.2,0.0,4,0.2],[309.545,-51.65,0.0,3.09,0.2],[310.99,-52.163,1.5708,1.225,0.2],[310.99,-55.1,1.5708,2.45,0.2],[310.99,-58.038,1.5708,1.225,0.2],[312.4,-58.75,0.0,2.62,0.2],[313.81,-55.1,-1.5708,7.1,0.2],[315.255,-51.65,0.0,3.09,0.2],[315.822,-47.6,3.14159,1.956,0.1],[313.81,-54.434,1.5708,1.331,0.2],[315.255,-55.1,0.0,3.09,0.2],[316.8,-53.103,-1.5708,1.331,0.2],[313.81,-55.766,1.5708,1.331,0.2],[314.593,-58.65,0.0,1.766,0.2],[316.8,-57.097,-1.5708,3.106,0.2],[310.99,-54.488,-1.5708,1.225,0.2],[308.1,-54.656,1.5708,0.888,0.2],[309.545,-55.1,0.0,3.09,0.2],[308.1,-55.544,1.5708,0.887,0.2],[309.545,-58.65,0.0,3.09,0.2],[310.99,-55.712,-1.5708,1.225,0.2],[314.6,-58.65,3.14159,1.467,0.2],[310.2,-58.65,3.14159,1.467,0.2],[269.35,-47.6,0.0,0.7,0.082,"wc"],[271.75,-47.6,0.0,1.3,0.082,"wc"],[272.6,-47.0,0.0,0.4,0.082,"wc"],[274.35,-47.0,0.0,0.3,0.082,"wc"],[273.5,-55.3,0.0,3.4,0.082,"wc"],[272.4,-47.3,1.5708,0.6,0.082,"wc"],[274.5,-47.15,1.5708,0.9,0.082,"wc"],[275.2,-51.45,1.5708,7.7,0.082,"wc"],[271.8,-54.95,1.5708,0.7,0.082,"wc"],[269.0,-49.6,1.5708,10.0,0.082,"wc"],[270.4,-54.6,0.0,2.8,0.082,"wc"],[330.65,-47.6,3.14159,0.7,0.082,"wc"],[328.25,-47.6,3.14159,1.3,0.082,"wc"],[327.4,-47.0,3.14159,0.4,0.082,"wc"],[325.65,-47.0,3.14159,0.3,0.082,"wc"],[326.5,-55.3,3.14159,3.4,0.082,"wc"],[327.6,-47.3,1.5708,0.6,0.082,"wc"],[325.5,-47.15,1.5708,0.9,0.082,"wc"],[324.8,-51.45,1.5708,7.7,0.082,"wc"],[328.2,-54.95,1.5708,0.7,0.082,"wc"],[331.0,-49.6,1.5708,10.0,0.082,"wc"],[329.6,-54.6,3.14159,2.8,0.082,"wc"],[294.095,-56.2,3.1415927,4.03,0.084,"kit197"],[296.957,-47.6,0.0,4.286,0.1],[293.38,-49.395,1.5707963,3.49,0.084,"kit197"],[294.892,-49.42,1.5707963,3.54,0.084,"kit197"],[292.73,-51.19,0.0,1.3,0.084,"kit197"],[294.9065,-51.19,0.0,0.103,0.084,"kit197"],[296.059,-51.19,0.0,0.102,0.084,"kit197"],[265.3865,-45.39,0.0,2.671,0.084,"kit197"],[267.9505,-45.39,0.0,0.161,0.084,"kit197"],[268.031,-47.27,1.5707963,3.76,0.084,"kit197"],[267.8905,-49.15,3.1415927,0.281,0.084,"kit197"],[265.881,-49.15,3.1415927,1.762,0.084,"kit197"],[333.615,-45.0,0.0,0.126,0.084,"kit197"],[335.292,-45.0,0.0,1.148,0.084,"kit197"],[333.6915,-49.17,0.0,0.279,0.084,"kit197"],[334.9605,-49.17,0.0,0.299,0.084,"kit197"]],"doors":[[300,-47.6,0.0,1.8,"open"],[291.8,-49.57,1.5708,1.8,"open"],[308,-49.58,-1.5708,1.8,"open"],[276.26,-42.5,3.14159,1.8,"open"],[270.25,-44.6,0.0,1.8,"open"],[329.57,-41.94,0.2356,1.8,"open"],[323.75,-42.5,3.14159,1.8,"open"],[329.75,-44.6,0.0,1.8,"open"],[273.5,-47,3.14159,1.4,"wc"],[270.4,-47.6,3.14159,1.4,"wc"],[274.5,-45.8,-1.5708,1.8,"open"],[279.2,-49.6,1.5708,1.8,"fire"],[277.2,-47.6,3.14159,1.8,"fire"],[277.2,-51.6,0.0,1.8,"ev"],[287.6,-47.6,0.0,3,"auto"],[288.91,-53.325,1.5708,1.1,"ev"],[288.91,-56.875,1.5708,1.1,"ev"],[326.5,-47,3.14159,1.4,"wc"],[329.6,-47.6,3.14159,1.4,"wc"],[325.5,-45.8,1.5708,1.8,"open"],[320.8,-49.6,-1.5708,1.8,"fire"],[322.8,-47.6,3.14159,1.8,"fire"],[322.8,-51.6,0.0,1.8,"ev"],[312.4,-47.6,0.0,3,"auto"],[311.09,-53.325,-1.5708,1.1,"ev"],[311.09,-56.875,-1.5708,1.1,"ev"],[279.83,-45.02,0,1.04,"slide","wc197"],[295.483,-51.19,0,1.05,"card","staff197"],[294.194,-47.6,0.0,1.24,"card","staff197"],[267.296,-45.39,0.0,1.148,"card","staff197"],[267.256,-49.15,3.1415927,0.988,"card","staff197"],[334.198,-45.0,0.0,1.04,"card","staff197"],[334.321,-49.17,0.0,0.98,"card","staff197"]],"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[53.81,77.1],[56.56,76.71],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[75.99,57.75],[59.79,57.75],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.98,61.21],[48.31,61.62],[44.62,61.88],[41.85,61.98],[40,62],[37.53,61.96],[35.69,61.89],[33.84,61.79],[32,61.65],[29.24,61.36],[26.49,60.98],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.21,57.75],[4,57.75],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[37.22,77.97]]],"bridges":[],"signSource":{"labels":76,"wall":24,"hanging":2,"objects":14},"hardware":[["화장실골목판",271.61,-44.55,3.14159],["화장실골목판",274.55,-44.44,1.5708],["문옆판",279.03,-50.92,-1.5708],["CCTV",279.17,-51.1,-1.5708],["소화전함",275.35,-47.57,0.0],["CCTV",275.7,-47.57,0.0],["호출버튼",278.45,-51.43,3.14159],["CCTV",278.7,-51.57,3.14159],["층안내판",289.85,-47.72,3.14159],["CCTV",289.7,-47.57,3.14159],["호출버튼",288.74,-54.23,-1.5708],["호출버튼",288.74,-57.77,-1.5708],["화장실골목판",325.45,-47.16,-1.5708],["문옆판",320.97,-48.28,1.5708],["소화전함",320.95,-47.57,0.0],["호출버튼",324.05,-51.43,3.14159],["층안내판",314.65,-47.72,3.14159],["호출버튼",311.26,-52.43,1.5708],["호출버튼",311.26,-55.98,1.5708]],"labels":[["방화문",279.187,-49.6,1.62,-1.5708,0.35,0.075,"#B23A2E",null],["방화문",279.253,-49.6,1.62,1.5708,0.35,0.075,"#B23A2E",null],["@run",279.025,-49.6,2.53,-1.5708,0.35,0.12,"#ffffff",null],["16F 계단 A",279.01,-50.92,1.55,-1.5708,0.46,0.117,"#2a3038",null],["방화문",277.2,-47.587,1.62,0.0,0.35,0.075,"#B23A2E",null],["방화문",277.2,-47.653,1.62,3.14159,0.35,0.075,"#B23A2E",null],["@run",277.2,-47.425,2.53,0.0,0.35,0.12,"#ffffff",null],["소화전",275.35,-47.525,1.4,0.0,0.56,0.117,"#ffffff",null],["소화기",275.35,-47.525,0.5,0.0,0.5,0.117,"#ffffff",null],["소화전",275.35,-47.53,2.02,0.0,0.36,0.117,"#F4F1EA","#B23A2E"],["층 안내",289.85,-47.76,1.86,3.14159,0.5,0.117,"#F4F1EA","#2B2D30"],["RF  옥상 정원",289.85,-47.762,1.72,3.14159,0.56,0.117,"#F4F1EA",null],["13F  문화홀",289.85,-47.762,1.615,3.14159,0.56,0.117,"#F4F1EA",null],["7F  식당가",289.85,-47.762,1.51,3.14159,0.56,0.117,"#F4F1EA",null],["1F  명품·화장품",289.85,-47.762,1.405,3.14159,0.56,0.117,"#F4F1EA",null],["B1  식품관",289.85,-47.762,1.3,3.14159,0.56,0.117,"#F4F1EA",null],["B5  주차장",289.85,-47.762,1.195,3.14159,0.56,0.117,"#F4F1EA",null],["차 번호 4자리",285.55,-48.142,1.47,3.14159,0.3,0.117,"#F4F1EA",null],["주차 위치 확인 · 정산",285.55,-48.135,1.82,3.14159,0.42,0.117,"#F4F1EA",null],["방화문",320.813,-49.6,1.62,1.5708,0.35,0.075,"#B23A2E",null],["방화문",320.747,-49.6,1.62,-1.5708,0.35,0.075,"#B23A2E",null],["@run",320.975,-49.6,2.53,1.5708,0.35,0.12,"#ffffff",null],["16F 계단 B",320.99,-48.28,1.55,1.5708,0.46,0.117,"#2a3038",null],["방화문",322.8,-47.587,1.62,0.0,0.35,0.075,"#B23A2E",null],["방화문",322.8,-47.653,1.62,3.14159,0.35,0.075,"#B23A2E",null],["@run",322.8,-47.425,2.53,0.0,0.35,0.12,"#ffffff",null],["소화전",320.95,-47.525,1.4,0.0,0.56,0.117,"#ffffff",null],["소화기",320.95,-47.525,0.5,0.0,0.5,0.117,"#ffffff",null],["소화전",320.95,-47.53,2.02,0.0,0.36,0.117,"#F4F1EA","#B23A2E"],["층 안내",314.65,-47.76,1.86,3.14159,0.5,0.117,"#F4F1EA","#2B2D30"],["RF  옥상 정원",314.65,-47.762,1.72,3.14159,0.56,0.117,"#F4F1EA",null],["13F  문화홀",314.65,-47.762,1.615,3.14159,0.56,0.117,"#F4F1EA",null],["7F  식당가",314.65,-47.762,1.51,3.14159,0.56,0.117,"#F4F1EA",null],["1F  명품·화장품",314.65,-47.762,1.405,3.14159,0.56,0.117,"#F4F1EA",null],["B1  식품관",314.65,-47.762,1.3,3.14159,0.56,0.117,"#F4F1EA",null],["B5  주차장",314.65,-47.762,1.195,3.14159,0.56,0.117,"#F4F1EA",null],["차 번호 4자리",310.35,-48.142,1.47,3.14159,0.3,0.117,"#F4F1EA",null],["주차 위치 확인 · 정산",310.35,-48.135,1.82,3.14159,0.42,0.117,"#F4F1EA",null]],"finish":{"e6dccb":[0.7,0.0,0.19,0],"efe8da":[0.9,0.0,0.19,0],"f4f1ea":[0.95,0.0,0.19,0],"c9b392":[0.55,0.0,0.19,1],"ede6d6":[0.9,0.0,0.19,3],"f2eadb":[0.95,0.0,0.19,1],"b89f7c":[0.6,0.0,0.19,4],"3a3a38":[0.8,0.0,0.19,3],"b5653f":[0.85,0.0,0.19,0],"f1ece2":[0.9,0.0,0.19,3],"7a5a3c":[0.8,0.0,0.19,1],"6e7350":[0.5,0.3,0.19,2],"8d8a84":[0.9,0.0,0.19,0],"d8c29c":[0.8,0.0,0.19,4],"23314a":[0.95,0.0,0.19,0],"e0cba3":[0.45,0.0,0.19,1],"1e1e1f":[0.2,0.0,0.19,0],"2a2a2b":[0.25,0.0,0.19,0],"151b26":[0.95,0.0,0.19,0],"6b2737":[0.85,0.0,0.19,4],"b89b6a":[0.4,0.85,0.68,2],"cfc6b6":[0.75,0.0,0.19,0],"e4dccd":[0.5,0.0,0.19,0],"9fb4bf":[0.05,0.0,0.19,0],"ffffff":[0.65,0,0.23,0]},"access18":[],"safety18":[[272.825,-44.55,0.0,1,29],[332.0986,-42.5971,3.376863,1,32],[284.811,-47.55,6.283183,0,57],[302.176,-47.65,3.141593,1,11]],"plan197":{"customerDoors":[["SORAE",300,-47.6,0.0,1.8,"open"],["FORNELLA",270.25,-44.6,0.0,1.8,"open"],["NOCTA",329.57,-41.94,0.2356,1.8,"open"],["KAIRO",329.75,-44.6,0.0,1.8,"open"]],"accessible":[{"name":"장애인·가족 겸용 화장실","room":[18.57,63.02,21.09,65.44],"door":[19.83,63.02,"S",1.04],"automatic":true,"wheelchair":true,"baby":true}],"heads":[{"name":"서측 W10·E10 화물 EV","centre":[6.025,58.3],"exclusion":[4.525,56.8,7.525,59.8],"built":[4.525,57.75,7.525,59.8]},{"name":"동측 W10·E10 화물 EV","centre":[73.975,58.3],"exclusion":[72.475,56.8,75.475,59.8],"built":[72.475,57.75,75.475,59.8]}],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":true},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":true},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":true},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":true}],"shutters":[],"frontage":[{"id":"16F-01","name":"SORAE","face":[300,-47.6,0.0,1.63],"entry":[300,-47.6,0.0,1.8,"open"],"kind":"기존 주 출입구"},{"id":"16F-02","name":"FORNELLA","face":[270.25,-44.6,-3.141593,1.63],"entry":[270.25,-44.6,0.0,1.8,"open"],"kind":"기존 주 출입구"},{"id":"16F-03","name":"NOCTA","face":[329.57,-41.94,-2.905993,1.63],"entry":[329.57,-41.94,0.2356,1.8,"open"],"kind":"기존 주 출입구"},{"id":"16F-04","name":"KAIRO","face":[329.75,-44.6,-3.141593,1.63],"entry":[329.75,-44.6,0.0,1.8,"open"],"kind":"기존 주 출입구"}],"kitchens":[{"zone":0,"name":"전망 레스토랑 1","title":"전망 레스토랑 1 주방","room":[[32.08,69.19],[36.11,69.19],[36.11,74.2],[32.08,74.2]],"area":20.19,"inbound":28,"outbound":27,"staffOnly":true,"service":[[[33.38,65.6],[34.892,65.6],[34.892,69.19],[33.38,69.19]]],"type":"전용 배식 창구와 조리실","loading":"서측 승강기 홀 → 남측 입고문 → 전용 반입로","route":[[28.91,71.325],[27.6,71.325],[27.6,65.6],[27.6,63.6],[34.194,63.6],[34.194,65.6],[34.194,70.16],[34.32,71.6]],"source":"공용 EV A","shared":17.63,"exclusive":6.0,"sharedRange":[0,5]},{"zone":1,"name":"전망 레스토랑 2","title":"전망 레스토랑 2 주방","room":[[4.051,63.39],[8.031,63.39],[8.031,67.15],[5.0,67.15],[4.87,67.16],[4.57,66.28],[4.33,65.39],[4.16,64.48]],"area":13.794,"inbound":29,"outbound":30,"staffOnly":true,"service":[],"type":"화덕 조리실","loading":"서측 홀 → 홀 옆 반입로 → 화덕 옆 입고문","route":[[28.91,71.325],[27.6,71.325],[27.6,65.6],[27.6,62.96],[20.0,62.96],[16.65,63.78],[14.5,63.78],[10.25,63.78],[10.25,62.6],[10.25,62.0],[7.296,62.0],[7.296,63.39],[7.296,65.0]],"source":"공용 EV A","shared":33.25,"exclusive":1.61,"sharedRange":[0,11]},{"zone":3,"name":"전망 레스토랑 3","title":"전망 레스토랑 3 주방","room":[[73.552,63.0],[75.866,63.0],[75.83,64.5],[75.67,65.41],[75.42,66.3],[75.11,67.17],[73.552,67.17]],"area":8.708,"inbound":31,"outbound":32,"staffOnly":true,"service":[],"type":"스시바 반개방 조리실","loading":"동측 홀 → 바 옆 반입로 → 남측 입고문","route":[[51.09,71.325],[52.4,71.325],[52.4,65.6],[52.4,62.96],[60.0,62.96],[63.35,63.78],[65.5,63.78],[69.75,63.78],[69.75,62.6],[69.75,61.914],[72.6,61.94],[74.198,62.21],[74.198,63.0],[74.223,64.0],[74.17,65.1]],"source":"공용 EV B","shared":33.46,"exclusive":2.89,"sharedRange":[0,11]}]}},
{"h":72.5,"rise":4.2,"name":"VIP 라운지 · 전망 레스토랑","zones":[["service","VIP 라운지",[[[46.46,77.81],[48,77.69],[48,65.6],[32,65.6],[32,77.7],[35.37,77.9],[37.22,77.97],[39.99,78],[42.76,77.97]]]],["fnb","전망 레스토랑(주방 포함)",[[[4,62.6],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,65.6],[12.36,65.6],[12.36,62.6]],[[10.6,72.6],[10.6,73.2],[10,73.2],[10,72.6]]]],["shaft","막음(화장실 뒤 배관 샤프트)",[[[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[71.16,72.6],[68.2,72.6],[68.2,73.3],[64.8,73.3],[64.8,75.35],[64.76,75.36],[65.67,75.21],[66.57,74.99]]]],["shaft","16층 화장실 배관함",[[[10,72.6],[10,73.2],[10.6,73.2],[10.6,72.6]]]]],"cores":[["stair","A","계단",[[19.2,65.6],[19.2,73.6],[23.2,73.6],[23.2,65.6]]],["vest","A","부속실",[[15.2,69.6],[19.2,69.6],[19.2,65.6],[15.2,65.6]]],["ev","A","비상용 EV",[[19.2,72.2],[19.2,69.6],[15.2,69.6],[15.2,72.2]]],["hall","A","EV 홀",[[23.2,65.6],[23.2,69.55],[26.29,69.55],[26.29,76.65],[28.91,76.65],[28.91,69.55],[32,69.55],[32,65.6]]],["ev","A","고객 EV 1",[[23.2,69.55],[23.2,73.1],[26.29,73.1],[26.29,69.55]]],["ev","A","고객 EV 2",[[23.2,73.1],[23.2,76.65],[26.29,76.65],[26.29,73.1]]],["ev","A","고객 EV 3",[[32,73.1],[32,69.55],[28.91,69.55],[28.91,73.1]]],["ev","A","고객 EV 4",[[32,73.1],[28.91,73.1],[28.91,76.65],[32,76.65]]],["shaft","A","설비 샤프트",[[15.2,72.2],[15.2,75.36],[16.14,75.47],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32,77.7],[32,76.65],[23.2,76.65],[23.2,73.6],[19.2,73.6],[19.2,72.2]]],["wc","B","여자 화장실",[[65.5,65.6],[64.8,65.6],[64.8,73.3],[68.2,73.3],[68.2,65],[65.5,65]]],["wc","B","남자 화장실",[[71,67.8],[71,65.6],[68.2,65.6],[68.2,72.6],[71.16,72.6],[71.42,72.4],[72.2,71.66],[72.2,67.8]]],["hall","B","화장실 앞",[[68.2,65.6],[73.2,65.6],[73.2,62.6],[65.5,62.6],[65.5,65],[68.2,65]]],["stair","B","계단",[[56.8,73.6],[60.8,73.6],[60.8,65.6],[56.8,65.6]]],["vest","B","부속실",[[64.8,69.6],[64.8,65.6],[60.8,65.6],[60.8,69.6]]],["ev","B","비상용 EV",[[64.8,69.6],[60.8,69.6],[60.8,72.2],[64.8,72.2]]],["hall","B","EV 홀",[[56.8,65.6],[48,65.6],[48,69.55],[51.09,69.55],[51.09,76.65],[53.71,76.65],[53.71,69.55],[56.8,69.55]]],["ev","B","고객 EV 1",[[53.71,73.1],[56.8,73.1],[56.8,69.55],[53.71,69.55]]],["ev","B","고객 EV 2",[[53.71,76.65],[56.8,76.65],[56.8,73.1],[53.71,73.1]]],["ev","B","고객 EV 3",[[51.09,69.55],[48,69.55],[48,73.1],[51.09,73.1]]],["ev","B","고객 EV 4",[[48,73.1],[48,76.65],[51.09,76.65],[51.09,73.1]]],["wc","B","가족·유아실",[[71,65.6],[71,67.8],[73.2,67.8],[73.2,65.6]]],["shaft","B","설비 샤프트",[[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.8,75.35],[64.8,72.2],[60.8,72.2],[60.8,73.6],[56.8,73.6],[56.8,76.65],[48,76.65],[48,77.69],[49.22,77.61],[51.06,77.43],[53.81,77.1],[55.65,76.85]]],["wc","B","여자 장애인 화장실",[[73.2,62.6],[73.2,64.4],[75.841957,64.4],[75.94,63.58],[75.99,62.6]]],["wc","B","남자 장애인 화장실",[[73.2,64.4],[73.2,67.8],[74.850588,67.8],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.841957,64.4]]],["shaft","B","배관실",[[72.2,67.8],[72.2,71.66],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[74.850588,67.8]]]],"edges":[[272.36,-45.125,1.5708,1.05,0.1],[274.357,-47.6,0,3.886,0.1],[278.55,-47.6,0.0,0.9,0.1],[281,-47.7,0.0,4,0.2],[284.55,-47.6,0.0,3.1,0.1],[294.1,-47.6,0.0,10,0.1],[305.9,-47.6,0.0,10,0.1],[315.2,-47.6,0.0,2.6,0.1],[318.5,-47.7,0.0,4,0.2],[321.2,-47.6,0.0,1.4,0.1],[324.6,-47.6,0.0,1.8,0.1],[308.1,-55.579,-1.5708,8.221,0.2],[308,-50.969,-1.5708,0.999,0.1],[308,-48.135,-1.5708,1.07,0.1],[292,-48.135,1.5708,1.07,0.1],[292,-50.971,1.5708,1.002,0.1],[291.9,-55.586,1.5708,8.228,0.2],[270.428,-54.6,0,1.864,0.108,"servery195"],[275.3,-53.1,-1.5708,3,0.2],[275.2,-50.425,-1.5708,2.35,0.1],[275.2,-47.975,-1.5708,0.75,0.1],[324.7,-56.325,1.5708,2.05,0.2],[275.3,-55.98,-1.5708,2.76,0.2],[279.3,-48.15,1.5708,1.1,0.2],[279.3,-51.05,1.5708,1.1,0.2],[279.2,-53.6,1.5708,4,0.2],[281.2,-55.6,0.0,4,0.2],[283.2,-53.6,-1.5708,4,0.2],[283.1,-49.6,-1.5708,4,0.2],[281.2,-47.7,3.14159,4,0.2],[275.75,-51.7,0.0,1.1,0.2],[278.65,-51.7,0.0,1.1,0.2],[278.65,-47.6,3.14159,1.1,0.1],[272.36,-48.075,1.5708,1.25,0.108,"servery195"],[279.2,-53.117,-1.5708,1.3,0.2],[275.3,-53.117,1.5708,1.3,0.2],[277.2,-54.2,0.0,4,0.2],[284.745,-51.65,0.0,3.09,0.2],[286.19,-55.1,1.5708,7.1,0.2],[287.6,-58.75,0.0,2.62,0.2],[289.01,-58.038,-1.5708,1.225,0.2],[289.01,-55.1,-1.5708,2.45,0.2],[289.01,-52.163,-1.5708,1.225,0.2],[290.455,-51.65,0.0,3.09,0.2],[283.2,-53.103,1.5708,1.331,0.2],[284.745,-55.1,0.0,3.09,0.2],[286.19,-54.434,-1.5708,1.331,0.2],[283.2,-57.097,1.5708,3.106,0.2],[286.19,-55.766,-1.5708,1.331,0.2],[291.9,-54.656,-1.5708,0.888,0.2],[289.01,-54.488,1.5708,1.225,0.2],[290.455,-55.1,0.0,3.09,0.2],[289.01,-55.712,1.5708,1.225,0.2],[290.455,-58.65,0.0,3.09,0.2],[291.9,-55.544,-1.5708,0.887,0.2],[289.8,-58.65,3.14159,1.467,0.2],[285.47825,-58.65,3.14159,1.6235,0.2],[318.8,-55.6,0.0,4,0.2],[320.8,-53.6,-1.5708,4,0.2],[320.7,-51.05,-1.5708,1.1,0.2],[320.7,-48.15,-1.5708,1.1,0.2],[318.8,-47.7,3.14159,4,0.2],[316.9,-49.6,1.5708,4,0.2],[316.8,-53.6,1.5708,4,0.2],[321.35,-51.7,0.0,1.1,0.2],[324.25,-51.7,0.0,1.1,0.2],[320.8,-53.117,1.5708,1.3,0.2],[322.8,-54.2,0.0,4,0.2],[315.822,-47.6,3.14159,1.956,0.1],[309.545,-51.65,0.0,3.09,0.2],[310.99,-52.163,1.5708,1.225,0.2],[310.99,-55.1,1.5708,2.45,0.2],[310.99,-58.038,1.5708,1.225,0.2],[312.4,-58.75,0.0,2.62,0.2],[313.81,-55.1,-1.5708,7.1,0.2],[315.255,-51.65,0.0,3.09,0.2],[315.255,-55.1,0.0,3.09,0.2],[316.8,-53.103,-1.5708,1.331,0.2],[313.81,-54.434,1.5708,1.331,0.2],[314.593,-58.65,0.0,1.766,0.2],[316.8,-57.097,-1.5708,3.106,0.2],[313.81,-55.766,1.5708,1.331,0.2],[308.1,-54.656,1.5708,0.888,0.2],[309.545,-55.1,0.0,3.09,0.2],[310.99,-54.488,-1.5708,1.225,0.2],[308.1,-55.544,1.5708,0.887,0.2],[309.545,-58.65,0.0,3.09,0.2],[310.99,-55.712,-1.5708,1.225,0.2],[314.6,-58.65,3.14159,1.467,0.2],[310.2,-58.65,3.14159,1.467,0.2],[330.65,-47.6,3.14159,0.7,0.082,"wc"],[328.55,-47.6,3.14159,0.7,0.082,"wc"],[327.7,-47.0,3.14159,1.0,0.082,"wc"],[325.65,-47.0,3.14159,0.3,0.082,"wc"],[326.5,-55.3,3.14159,3.4,0.082,"wc"],[328.2,-47.3,1.5708,0.6,0.082,"wc"],[325.5,-47.15,1.5708,0.9,0.082,"wc"],[324.8,-51.45,1.5708,7.7,0.082,"wc"],[328.2,-54.95,1.5708,0.7,0.082,"wc"],[325.5,-44.75,1.5708,0.3,0.082,"wc"],[333.2,-44.925,1.5708,0.65,0.1,"wc"],[333.2,-48.6,1.5708,2.3,0.1,"wc"],[332.925,-47.6,3.14159,0.45,0.1,"wc"],[331.25,-47.6,3.14159,0.5,0.1,"wc"],[331.0,-48.7,1.5708,2.2,0.1,"wc"],[332.86,-49.8,3.14159,3.72,0.1,"wc"],[332.2,-51.73,1.5708,3.86,0.1,"wc"],[331.81,-54.03,2.3825,1.07517,0.082,"wc"],[331.29,-54.5,2.4859,0.32802,0.082,"wc"],[329.68,-54.6,3.14159,2.96,0.082,"wc"],[333.2,-46.35,1.5708,0.4,0.1,"wc"],[334.485,-46.4,3.14159,2.47,0.1,"wc"],[272.36,-51.6,1.5708,4,0.108,"servery195"],[271.86,-54.1,-0.785398,1.414214,0.108,"servery195"]],"doors":[[300,-47.6,0.0,1.8,"open"],[292,-49.57,1.5708,1.8,"open"],[308,-49.57,-1.5708,1.8,"open"],[272.36,-46.55,1.5708,1.8,"open"],[333.2,-45.7,1.5708,0.9,"slide"],[279.2,-49.6,1.5708,1.8,"fire"],[277.2,-47.6,3.14159,1.8,"fire"],[277.2,-51.6,0.0,1.8,"ev"],[287.6,-47.6,0.0,3,"auto"],[288.91,-53.325,1.5708,1.1,"ev"],[288.91,-56.875,1.5708,1.1,"ev"],[326.5,-47,3.14159,1.4,"wc"],[329.6,-47.6,3.14159,1.4,"wc"],[325.5,-45.8,-1.5708,1.8,"open"],[320.8,-49.6,-1.5708,1.8,"fire"],[322.8,-47.6,3.14159,1.8,"fire"],[322.8,-51.6,0.0,1.8,"ev"],[312.4,-47.6,0.0,3,"auto"],[311.09,-53.325,-1.5708,1.1,"ev"],[311.09,-56.875,-1.5708,1.1,"ev"],[332.1,-47.6,3.14159,1.2,"slide"],[333.2,-47,1.5708,0.9,"slide"],[272.36,-49.15,1.5708,0.9,"card"],[275.2,-48.8,1.5708,0.9,"fire"]],"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.6],[4,62.6],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[35.37,77.9],[37.22,77.97]]],"bridges":[],"signSource":{"labels":64,"wall":20,"hanging":1,"objects":15},"hardware":[["문옆판",279.03,-50.92,-1.5708],["CCTV",279.17,-51.1,-1.5708],["소화전함",274.837,-47.57,0.0],["CCTV",275.7,-47.57,0.0],["호출버튼",278.45,-51.43,3.14159],["CCTV",278.7,-51.57,3.14159],["층안내판",289.85,-47.72,3.14159],["CCTV",289.7,-47.57,3.14159],["호출버튼",288.74,-54.23,-1.5708],["호출버튼",288.74,-57.77,-1.5708],["화장실골목판",325.45,-47.16,1.5708],["문옆판",320.97,-48.28,1.5708],["소화전함",320.95,-47.57,0.0],["호출버튼",324.05,-51.43,3.14159],["층안내판",314.65,-47.72,3.14159],["호출버튼",311.26,-52.43,1.5708],["호출버튼",311.26,-55.98,1.5708]],"labels":[["방화문",279.187,-49.6,1.62,-1.5708,0.35,0.075,"#B23A2E",null],["방화문",279.253,-49.6,1.62,1.5708,0.35,0.075,"#B23A2E",null],["@run",279.025,-49.6,2.53,-1.5708,0.35,0.12,"#ffffff",null],["17F 계단 A",279.01,-50.92,1.55,-1.5708,0.46,0.117,"#2a3038",null],["방화문",277.2,-47.587,1.62,0.0,0.35,0.075,"#B23A2E",null],["방화문",277.2,-47.653,1.62,3.14159,0.35,0.075,"#B23A2E",null],["@run",277.2,-47.425,2.53,0.0,0.35,0.12,"#ffffff",null],["소화전",275.35,-47.525,1.4,0.0,0.56,0.117,"#ffffff",null],["소화기",275.35,-47.525,0.5,0.0,0.5,0.117,"#ffffff",null],["소화전",275.35,-47.53,2.02,0.0,0.36,0.117,"#F4F1EA","#B23A2E"],["층 안내",289.85,-47.76,1.86,3.14159,0.5,0.117,"#F4F1EA","#2B2D30"],["RF  옥상 정원",289.85,-47.762,1.72,3.14159,0.56,0.117,"#F4F1EA",null],["13F  문화홀",289.85,-47.762,1.615,3.14159,0.56,0.117,"#F4F1EA",null],["7F  식당가",289.85,-47.762,1.51,3.14159,0.56,0.117,"#F4F1EA",null],["1F  명품·화장품",289.85,-47.762,1.405,3.14159,0.56,0.117,"#F4F1EA",null],["B1  식품관",289.85,-47.762,1.3,3.14159,0.56,0.117,"#F4F1EA",null],["B5  주차장",289.85,-47.762,1.195,3.14159,0.56,0.117,"#F4F1EA",null],["차 번호 4자리",285.55,-48.142,1.47,3.14159,0.3,0.117,"#F4F1EA",null],["주차 위치 확인 · 정산",285.55,-48.135,1.82,3.14159,0.42,0.117,"#F4F1EA",null],["방화문",320.813,-49.6,1.62,1.5708,0.35,0.075,"#B23A2E",null],["방화문",320.747,-49.6,1.62,-1.5708,0.35,0.075,"#B23A2E",null],["@run",320.975,-49.6,2.53,1.5708,0.35,0.12,"#ffffff",null],["17F 계단 B",320.99,-48.28,1.55,1.5708,0.46,0.117,"#2a3038",null],["방화문",322.8,-47.587,1.62,0.0,0.35,0.075,"#B23A2E",null],["방화문",322.8,-47.653,1.62,3.14159,0.35,0.075,"#B23A2E",null],["@run",322.8,-47.425,2.53,0.0,0.35,0.12,"#ffffff",null],["소화전",320.95,-47.525,1.4,0.0,0.56,0.117,"#ffffff",null],["소화기",320.95,-47.525,0.5,0.0,0.5,0.117,"#ffffff",null],["소화전",320.95,-47.53,2.02,0.0,0.36,0.117,"#F4F1EA","#B23A2E"],["층 안내",314.65,-47.76,1.86,3.14159,0.5,0.117,"#F4F1EA","#2B2D30"],["RF  옥상 정원",314.65,-47.762,1.72,3.14159,0.56,0.117,"#F4F1EA",null],["13F  문화홀",314.65,-47.762,1.615,3.14159,0.56,0.117,"#F4F1EA",null],["7F  식당가",314.65,-47.762,1.51,3.14159,0.56,0.117,"#F4F1EA",null],["1F  명품·화장품",314.65,-47.762,1.405,3.14159,0.56,0.117,"#F4F1EA",null],["B1  식품관",314.65,-47.762,1.3,3.14159,0.56,0.117,"#F4F1EA",null],["B5  주차장",314.65,-47.762,1.195,3.14159,0.56,0.117,"#F4F1EA",null],["차 번호 4자리",310.35,-48.142,1.47,3.14159,0.3,0.117,"#F4F1EA",null],["주차 위치 확인 · 정산",310.35,-48.135,1.82,3.14159,0.42,0.117,"#F4F1EA",null]],"finish":{"e6dccb":[0.7,0.0,0.19,0],"efe8da":[0.9,0.0,0.19,0],"f4f1ea":[0.95,0.0,0.19,0],"5a3e2b":[0.55,0.0,0.19,1],"8c7a66":[1.0,0.0,0.19,4],"6b4a33":[0.5,0.0,0.19,1],"ede3d2":[0.9,0.0,0.19,0],"3e4a3d":[0.85,0.0,0.19,4],"d9cdb8":[0.25,0.0,0.19,0],"b89b6a":[0.4,0.85,0.68,2],"3b3936":[0.9,0.0,0.19,3],"8a4b33":[0.6,0.0,0.19,3],"4a3526":[0.8,0.0,0.19,1],"a0652f":[0.5,0.0,0.19,1],"9a9c9e":[0.85,0.0,0.19,0],"2f4a3c":[0.3,0.0,0.19,0],"2e5a47":[0.25,0.0,0.19,0],"1e2430":[0.95,0.0,0.19,0],"a88a4e":[0.4,0.85,0.68,2],"cfc6b6":[0.75,0.0,0.19,0],"e4dccd":[0.5,0.0,0.19,0],"9fb4bf":[0.05,0.0,0.19,0],"ffffff":[0.65,0,0.23,0]},"access18":[],"safety18":[[324.28,-47.549,0.0,0,10],[274.837,-47.549,0,1,1],[309.245,-51.549,0.0,1,69],[295.26,-47.549,0.0,0,5],[289.655,-51.55,0.0,1,43]],"ember195":{"kitchen":[[[9,72.6],[9,72.7264],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,65.6],[12.36,65.6],[12.36,71.6],[11.36,72.6],[10.6,72.6],[10.6,73.2],[10,73.2],[10,72.6]]],"area":99.14105,"prepArea":30.97518,"counterSeats":8,"dining":32,"waiting":3,"backFire":60,"doors":[3,22,23,6],"grid":0.1},"plan197":{"customerDoors":[["EMBERLY",272.36,-46.55,1.5708,1.8,"open"],["VIP 라운지",300,-47.6,0.0,1.8,"open"]],"accessible":[],"heads":[],"risers":[{"id":"PS-W","bounds":[10.0,72.6,10.6,73.2],"fromF":1,"toF":17,"existing":true},{"id":"DS-W","bounds":[15.6,72.36,16.46,73.26],"fromF":1,"toF":17,"existing":true},{"id":"PS-E","bounds":[69.4,72.6,70.0,73.2],"fromF":1,"toF":17,"existing":true},{"id":"DS-E","bounds":[63.54,72.36,64.4,73.26],"fromF":1,"toF":17,"existing":true}],"shutters":[],"branch17":{"target":"PS-E","route":[[72.58,68.19],[72.28,68.19],[72.28,71.58],[71.1,72.6],[69.7,72.86]],"invert":0.24,"wallDrain":true},"frontage":[{"id":"17F-02","name":"EMBERLY","face":[272.36,-46.55,1.5707963267948966,1.63],"entry":[272.36,-46.55,1.5708,1.8,"open"],"kind":"기존 주 출입구"},{"id":"17F-01","name":"VIP 라운지","face":[300,-47.6,0.0,1.63],"entry":[300,-47.6,0.0,1.8,"open"],"kind":"기존 주 출입구"}],"kitchens":[{"zone":1,"name":"전망 레스토랑(주방 포함)","title":"전망 레스토랑(주방 포함) 주방","room":[[9,72.6],[9,72.7264],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.2,75.36],[15.2,65.6],[12.36,65.6],[12.36,71.6],[11.36,72.6],[10.6,72.6],[10.6,73.2],[10,73.2],[10,72.6]],"area":30.975,"inbound":23,"outbound":22,"staffOnly":true,"service":[],"type":"기존 반개방 조리실","loading":"서측 부속홀 → 주방 방화문 → 반입대","route":[[28.91,71.325],[27.6,71.325],[27.6,65.6],[27.6,63.8],[17.2,63.8],[17.2,65.6],[17.2,66.8],[15.2,66.8],[14.1,66.8],[13.84,67.15]],"source":"공용 EV A","shared":21.04,"exclusive":4.73,"sharedRange":[0,5]}]}}
]
