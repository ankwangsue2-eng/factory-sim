/* AN'S 남성 사계절과 커플룩 · ci/18 · 원본 staff6의 차렷 자세, +Z가 얼굴 쪽.
   모형 작성은 mm, 결과는 m. 체격·자세는 실행 중 원본의 24개 관절로만 조정한다.
   새 상표와 거리별 축약 단계가 없다. */
;(function(G){
'use strict'
const {PI,sin,cos,abs,min,max,pow,sqrt,round,atan2}=Math, tau=2*PI, sides=[-1,1]
const clamp=(x,a=0,b=1)=>max(a,min(x,b)), mix=(a,b,t)=>a+(b-a)*t, smooth=(l,h,x)=>{const a=clamp((x-l)/(h-l));return a*a*(3-2*a)}
const vsub=(a,b)=>a.map((x,i)=>x-b[i]),vadd=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,s)=>a.map(x=>x*s)
function unit(a){return mul(a,1/(Math.hypot(...a)||1))}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
function hex(a){return typeof a==='string'?Number.parseInt(a.replace('#',''),16):a}
const rgb=a=>[(a>>16)&255,(a>>8)&255,a&255],pack=(r,g,b)=>(clamp(round(r),0,255)<<16)|(clamp(round(g),0,255)<<8)|clamp(round(b),0,255)
function tint(c,f){return pack(...rgb(c).map(x=>x*f))}
function blend(a,b,t){let q=rgb(b);return pack(...rgb(a).map((x,i)=>mix(x,q[i],t)))}
const boneHand=s=>s<0?11:14,boneFoot=s=>s<0?5:8
function weights(x,y,z,r){
 if(typeof r==='number')return [r,1]
 const p=abs(x),L=x>0
 if(r==='arm'||r==='armSkin'){
  const a=L?12:9,h=L?23:22,f=r==='armSkin'?1:smooth(1375,1237,y)
  return [h,1-f,a,f]
 }
 if(r==='leg'){
  let n=L?6:3
  if(y<570){let w=smooth(566,421,y);return [n,1-w,n+1,w]}
  let t=smooth(955,815,y);return [0,1-t,n,t]
 }
 if(r==='neck')return [21,1]
 if(r==='coat'&&y<932){
  const f=smooth(922,775,y),l=smooth(-90,90,x)
  return [0,1-f,3,f*(1-l),6,f*l]
 }
 const t=smooth(948,1170,y)
 return [0,1-t,1,t]
}
class Mesh{
 constructor(id){this.id=id;this.p=[];this.c=[];this.j=[];this.w=[];this.a=[];this.d=[];this.i=[];this.m=[]}
 point(pt,color,region='body',mat=0){
  const [x,y,z]=pt,t=this.p.length/3
  this.p.push(x*.001,y*.001,z*.001);this.c.push(color);this.m.push(mat)
  const q=weights(x,y,z,region)
  for(let k=0;k<8;k+=2){this.j.push(q[k]||0);this.w.push(q[k+1]||0)}
  const arm=region==='arm'||region==='armSkin'
  this.a.push(arm?(x>0?3:2):region==='coat'||region==='leg'?1:0)
  const b=region==='coat'?smooth(1040,867,y):0
  // 앉으면 앞단은 양 허벅지 위를 덮고 뒷단은 몸 아래로 접힌다.
  const front=smooth(-72,78,z),under=smooth(925,787,y),around=smooth(845,914,y)*smooth(1015,923,y)
  this.d.push(.019*b*clamp(x/95,-1,1), b*(.022*(1-under)+.107*front*(1-under)+.019*around*front),b*(.022*front-.005*under+.060*(1-front)*under-.043*front*under*smooth(831,629,y)))
  return t
 }
 tri(a,b,c,rev=false){
  if(a===b||a===c||b===c)return
  if(rev)this.i.push(c,b,a);else this.i.push(a,b,c)
 }
 quad(a,b,c,d,rev=false){this.tri(a,b,c,rev);this.tri(a,c,d,rev)}
 grid(n,m,fn,wrap=false,rev=false){
  let prev=[]
  for(let y=0;y<=m;y++){
   let v=[]
   for(let x=0;x<n+(!wrap?1:0);x++)v.push(this.point(...fn(x/n,y/m,x,y)))
   if(y)for(let x=0;x<n;x++){let q=(x+1)%v.length;this.quad(prev[x],prev[q],v[q],v[x],rev)}
   prev=v
  }
 }
 // 각 단의 [높이, 반폭, 반깊이, 가로중심, 앞뒤중심, 명도].
 rings(rows,n,c,r='body',opt={}){
  const base=this.p.length/3
  this.grid(n,rows.length-1,(u,v,j,k)=>{
   const [y,w,d,x=0,z=0,a=1]=rows[k],t=tau*u
   let P=[x+sin(t)*w,y,z+cos(t)*d]
   let col=typeof c==='function'?c(t,k,P):c
   if(opt.warp)P=opt.warp(P,t,k)
   return [P,tint(col,a),r,opt.mat||0]
  },true)
  if(opt.cap)for(let side of [0,1]){
   if(opt.cap===1&&side===1||opt.cap===2&&side===0)continue
   let j=side*(rows.length-1),[y,,,x=0,z=0]=rows[j],b=base+n*j,id=this.point((r==='arm'&&side&&opt.warp)?[x-Math.sign(x)*25,y-17,z]:[x,y,z],tint(this.c[b],.72),r,opt.mat)
   for(let i=0;i<n;i++)this.tri(id,b+i,b+(i+1)%n,!side)
  }
 }
 oval(x,y,z,a,b,d,c,r,n=10,h=6,mat=0){
  const rows=[];for(let i=0;i<=h;i++){let t=(i/h-.5)*3.09;rows.push([y+sin(t)*b,a*cos(t),d*cos(t),x,z])}
  this.rings(rows,n,c,r,{cap:3,mat})
 }
 poly(pts,c,r,flip=false,mat=0){
  const a=pts.map(x=>this.point(x,c,r,mat))
  for(let i=2;i<a.length;i++)this.tri(a[0],a[i-1],a[i],flip)
 }
 box(x,y,z,w,h,d,c,r,mat=0){
  let p=[]
  for(let k=0;k<8;k++)p.push([x+(k&1?1:-1)*w*.5,y+(k&2?1:-1)*h*.5,z+(k&4?1:-1)*d*.5])
  for(let f of [[4,5,7,6],[1,0,2,3],[0,4,6,2],[5,1,3,7],[6,7,3,2],[0,1,5,4]])this.poly(f.map(i=>p[i]),c,r,false,mat)
 }
 pipe(path,w,c,r,n=5,mat=0){
  let L=null
  this.grid(n,path.length-1,(u,v,i,j)=>{
   let P=path[j],D=unit(vsub(path[min(j+1,path.length-1)],path[max(j-1,0)]))
   if(i===0){
    if(!L)L=unit(cross(D,abs(D[2])>.88?[0,1,0]:[0,0,1]))
    else L=unit(cross(cross(D,L),D))
   }
   const R=cross(D,L),a=u*tau,s=Array.isArray(w)?w[j]:w
   return [vadd(P,vadd(mul(L,s*sin(a)),mul(R,s*cos(a)))),c,r,mat]
  },true)
 }
 finish(packed42=false){
  let v=this.p.length/3,N=packed42?null:new Float32Array(v*3),P=new Float32Array(this.p),ii=[]
  for(let i=0;i<this.i.length;i+=3){
   const a=this.i[i]*3,b=this.i[i+1]*3,c=this.i[i+2]*3
   let x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],u=P[c]-P[a],w=P[c+1]-P[a+1],l=P[c+2]-P[a+2]
   let X=y*l-z*w,Y=z*u-x*l,Z=x*w-y*u
   if(X*X+Y*Y+Z*Z<1e-22)continue
   ii.push(a/3,b/3,c/3)
   if(N)for(let k of [a,b,c]){N[k]+=X;N[k+1]+=Y;N[k+2]+=Z}
  }
  if(N)for(let k=0;k<N.length;k+=3){
   const l=Math.hypot(N[k],N[k+1],N[k+2]);if(l){N[k]/=l;N[k+1]/=l;N[k+2]/=l}else N[k+1]=1
  }
  return {id:this.id,position:P,normal:N,index:Uint32Array.from(ii),color:Uint32Array.from(this.c),joint:Uint8Array.from(this.j),weight:Float32Array.from(this.w),cls:Uint8Array.from(this.a),seat:Float32Array.from(this.d),material:Uint8Array.from(this.m),tri:ii.length/3}
 }
}
const offwhite=0xf1ede2,ink=0x222632,metal=0xc4b697,smoke=0x5b5550,brass=0xbd8b4d
function interp(rows,y){
 let k=0;while(k<rows.length-2&&rows[k+1][0]<y)k++
 const u=rows[k],v=rows[k+1],t=clamp((y-u[0])/(v[0]-u[0]))
 return u.map((a,i)=>mix(a,v[i],t))
}
// 같은 체형 위의 어깨 경사. 봉제선 안쪽에서 둥근 소매 머리로 연결한다.
// 기준 자세의 목점에서 같은 기울기로 내려와, 수직인 소매까지 접선이 연속인 원호.
function capProfile(fat,female=false){
 const a=23.5*PI/180,tan=Math.tan(a),e=female?-.049:0
 const neck=54*(1+e),top=1416+.34*fat,rad=60+.72*fat,cx=148*(1+e)
 const tx=cx+rad*sin(a),ty=top-tan*(tx-neck),cy=ty-rad*cos(a)
 function span(y){
  if(y>=ty)return neck+(top-y)/tan
  return cx+sqrt(max(0,rad*rad-(y-cy)**2))
 }
 return {neck,top,rad,cx,tx,ty,cy,span,a}
}
function upper(g,q,c,env){
 const st=q.kind,has=v=>st.split('.').includes(v)
 const outer=q.slot==='겉옷',pad=has('pad'),thin=has('thin'),fat=env.reference?0:pad?23:outer?(thin?8:14):has('heavy')?6:1
 const knit=has('knit'),shirt=has('shirt'),coat=has('coat'),button=has('button')||shirt,zip=has('zip'),sweat=has('sweat'),vest=has('vest')
 const light=blend(c,offwhite,.25),dark=tint(c,.72),edge=blend(c,ink,.31),rib=tint(c,.845)
 const contrast=hex(env.accent||offwhite),lining=env.inner==null?offwhite:hex(env.inner)
 const ff=env.female?1:0
 const hem=q.len,should=1406+(pad?5:0),r='coat',loose=has('loose')?7:0
 const base=[
  [558,201,125,0],[682,190,120,0],[813,177,116,0],[908,171,106,0],[980,162,99,0],[1050,151,96,4],
  [1140,153,104,7],[1230,163,111+ff*5,7],[1286,168,108,4],[1337,172,102,1],
  [1353,169,96,1],[1377.345,146,87,1],[1398.217,98,75,2],[1413,64,62,3],[1425,50,53,4]]
 const rows=base.map(([y,w,d,z])=>{let weight=1-.75*smooth(1330,1425,y);return [y,(w+(fat+loose)*weight)*(1-.053*ff),d+(fat+loose*.7)*weight,0,z]})
 const profile=capProfile(fat,env.female)
 const lower=has('band')||sweat||knit||has('bomber')
 const ribH=lower?44:shirt?10:coat?17:14
 const bands=pad?Math.round((1343-hem)/q.pitch):0
 const lift=y=>pad?mix(-6,1,Math.sin(PI*clamp(((y-hem)/(1343-hem)*bands)%1))**.44):0
 function row(y){
  let [,w,d,x,z]=interp(rows,y)
  if(y>=1250){
   const h=profile,top=h.span(max(y,h.cy)),blendY=smooth(1250,h.cy,y)
   const width=mix(w,top,blendY)
   return [y,width,d,0,z]
  }
  const f=smooth(hem+ribH,hem+ribH+41,y),p=lower?mix(-5,4,f):0
  const wHip=1-smooth(907,1050,y),u=(1-smooth(728,944,y))*smooth(520,671,y)
  return [y,w+p+lift(y)+wHip*6+u*4,d+p+lift(y)+wHip*9+u*8,x,z]
 }
 function surf(x,y,e=0,back=false){
  const [,a,b,,z]=row(y)
  return [x,y,z+(back?-1:1)*(b*sqrt(max(.004,1-(x/a)**2))+e+2)]
 }
 const front=(x,y,e=0)=>surf(x,y,e),back=(x,y,e=0)=>surf(x,y,e,true)
 const stops=new Set([hem,hem+5,hem+ribH,hem+ribH+4,hem+ribH+29,hem+ribH+47,hem+ribH+61,hem+ribH+86,911,965,1004,1042,1086,1124,1168,1208,1244,1286,1310,1337,1353,1377.345,1398.217,1413,1425])
 if(pad)for(let i=0;i<bands;i++)for(let a of [0,.11,.52,.89])stops.add(hem+(1343-hem)*(i+a)/bands)
 if(has('stripe')||has('check'))for(let y=hem+20;y<1324;y+=has('check')?51:38)for(let j of [0,3,13,16])stops.add(y+j)
 for(let k=0;k<=10;k++)stops.add(profile.cy+profile.rad*sin((PI*.5-profile.a)*k/10))
 for(let x=profile.neck;x<profile.tx;x+=12)stops.add(profile.top-(x-profile.neck)*Math.tan(profile.a))
 const ys=[...stops].filter(y=>y>=hem&&y<=1425).sort((a,b)=>a-b).filter((y,i,a)=>!i||y-a[i-1]>.6)
 const rings=ys.map(row)
 function pattern(t,j,p){
  const y=p[1],v=y-hem
  if(lower&&v<=ribH)return rib
  let z=c
  if(has('check')){
   const stripe=abs(p[0]/54-round(p[0]/54))<.125||((v-20)%51+51)%51<13
   z=stripe?blend(c,contrast,.36):c
  }
  if(has('stripe')&&v>=20&&(v-20)%38<13)z=blend(c,contrast,.78)
  if(has('rugby')&&((y-hem)/91|0)%2===1)z=blend(c,contrast,.89)
  if(has('yoke')&&y>1260)z=blend(c,ink,.39)
  if(has('panel')&&abs(sin(t))>.92)z=blend(c,ink,.34)
  if(pad)z=tint(z,1+.028*lift(y))
  if(has('cable'))z=tint(z,1+.06*cos(t*17+.6*sin(y*.12)))
  if(v<7)z=tint(z,.86)
  return tint(z,1+.016*cos(t*7+y*.032)+.015*cos(t*17-y*.019))
 }
 const gridN=has('check')||has('cable')?44:32
 g.rings(rings,gridN,pattern,r,{warp:([x,y,z],t,j)=>{
  const f=clamp((y-hem)/25)*clamp((1260-y)/160)
  let dr=f*(sin(t*8+.012*y)*1.8+sin(t*14-y*.026)*1.6+sin(t*4+y*.054)*1.7)
  if(has('cable'))dr+=f*1.7*cos(t*17+.6*sin(y*.12))
  let gy=(!pad&&y<hem+175?sin(2*t+y*.021)*3:0)+(shirt?16*sin(t)**2*clamp((hem+95-y)/95):0)
  return [x+sin(t)*dr,y+gy,z+cos(t)*dr]
 }})
 // 허리 밑단과 안단을 연결한다.
 const [h,hw,hd,,hz]=rings[0]
 g.rings([[h-1,hw-10,hd-8,0,hz],[h,hw,hd,0,hz]],gridN,dark,r)
 function panel(pts,col,z=4,B=false){let f=B?back:front
  g.poly(pts.map(p=>f(p[0],p[1],z+(p[2]||0))),col,r,false,1)}
 function seam(pts,w,col,z=5,B=false){let f=B?back:front;g.pipe(pts.map(p=>f(p[0],p[1],z)),w,col,r,4)}
 function snap(x,y,hue=metal,size=5.2,z=10){
  const p=front(x,y,z);g.oval(...p,size,size,2.4,hue,r,8,4,2)
  if(size>=6)g.pipe([[x-2,y,p[2]+2.4],[x+2,y,p[2]+2.4]],.93,edge,r,4)
 }
 function pocket(s,y,ww,style){
  let x=s*(style===1?86:91),dx=s*ww/2
  if(style===0){
    let path=[[x-12*s,y-66],[x,y-33],[x+19*s,y+11]]
    seam(path,5,edge,8);seam(path,2.4,light,11)
  }else{
    const hh=style===1?77:style===3?38:65
    let T=[[x-dx,y],[x+dx,y],[x+dx*.94,y-hh+7],[x+.67*dx,y-hh],[x-.77*dx,y-hh],[x-dx,y-hh+8]]
    g.grid(5,3,(u,v)=>[front(x+dx*(2*u-1),y-hh+hh*v,6),tint(c,1.032),r,1])
    seam(T.concat([T[0]]),1.25,edge,8)
    if(style>1){panel([[x-dx,y+3],[x+dx,y+3],[x+dx,y-14],[x,y-22],[x-dx,y-14]],tint(c,.92),10);snap(x,y-12,metal,3.5,14)}
    else seam([[x-dx,y-7],[x,y-7],[x+dx,y-7]],1.6,light,9)
  }
 }
 let vcut=has('lapel')?1192:has('cardigan')||has('vneck')?1210:has('ziphalf')?1262:shirt||has('polo')||has('henley')?1343:1397
 if(outer||has('vneck')||shirt||has('polo')||has('henley')){
  g.grid(6,6,(u,v)=>[front((u*2-1)*max(1,64*v),mix(vcut,1411,v),5),outer?lining:has('vneck')?offwhite:blend(c,ink,.18),r,1])
 }
 if(button||zip||has('ziphalf')||has('polo')||has('henley')){
  let start=button||zip?hem+7:has('ziphalf')?1157:1224
  let n=max(4,Math.ceil((vcut-start)/28))
  g.grid(3,n,(u,v)=>[front((u-.5)*(zip?12:25),mix(start,vcut+3,v),6),zip?edge:tint(c,.977),r,1])
  let path=Array.from({length:n+1},(_,j)=>[zip?1:10,mix(start,vcut,j/n)])
  seam(path,zip||has('ziphalf')?2.25:1,zip||has('ziphalf')?blend(metal,ink,.44):edge,9)
  if(zip||has('ziphalf')){
   const p=front(0,vcut-10,14)
   g.box(...p,7,17,4,metal,r,2);g.box(p[0]+1,p[1]-11,p[2]+1,5,16,3,dark,r)
  }else if(has('double')){
   for(let y=vcut-53;y>hem+174;y-=92)for(let s of sides)snap(44*s,y,0x3a3028,8)
  }else{
   const bY=has('lapel')?108:coat?93:shirt?75:59
   for(let y=vcut-13;y>start+11;y-=bY){if(has('lapel')&&y<990)break;snap(-2,y,shirt||has('polo')?offwhite:0x3d342d,shirt?4.6:6.4)}
  }
 }
 const neckH=has('high')?1469:has('stand')||has('ziphalf')?1443:1429
 const neckW=has('high')?61:pad?83:68
 // 목과 상의가 서로 다른 관절을 따라가도 안쪽 깃이 벌어진 틈을 받친다.
 g.rings([[1348,69,71,0,1],[1378,70,73,0,2],[1399,neckW+6,67,0,4],[1412,neckW+1,65,0,5],[neckH-5,neckW-2,60,0,8],[neckH,neckW,60,0,8],[neckH+1,neckW-7,55,0,8]],24,has('trim')?contrast:rib,21)
 if(has('lapel')||shirt||has('polo')||has('field')||has('collar')){
  const formal=has('lapel'),pc=has('trim')?contrast:blend(c,light,.23)
  for(const s of sides){
   let mirror=ls=>ls.map(([x,y,z])=>[s*x,y,z||0])
   if(formal){
    panel(mirror([[7,vcut-2],[116,1349],[82,1357],[69,1390],[50,1367]]),tint(c,1.09),11)
    seam(mirror([[8,vcut],[52,1264],[116,1349]]),1.8,edge,13)
    panel(mirror([[51,1413],[96,1377],[81,1354],[43,1372]]),pc,15)
   }else{
    panel(mirror([[7,1382],[44,1416],[79,1381],[53,1316]]),pc,12)
    seam(mirror([[7,1382],[53,1316],[82,1381]]),1.55,edge,13)
   }
  }
 }else if(has('cardigan')||has('vneck')||has('ziphalf')){
  for(let s of sides)seam([[0,vcut],[s*22,mix(vcut,1397,.4)],[s*55,1407]],has('ziphalf')?6:9,rib,10)
 }
 if(has('chest'))pocket(1,1263,75,1)
 if(has('twin'))for(let s of sides)pocket(s,1271,81,2)
 if(has('lapel'))seam([[56,1258],[93,1268],[136,1273]],4,tint(c,1.14),6)
 if(outer&&!has('cape'))for(let s of sides)pocket(s,max(hem+175,1024),79,has('flap')?2:has('patch')?1:0)
 if(has('hood')){
  g.rings([[1128,21,24,0,-130],[1163,86,43,0,-117],[1231,132,56,0,-109],[1345,148,65,0,-94],[1415,116,69,0,-54],[1436,100,63,0,-36],[1445,92,58,0,-24]],20,edge,r,{cap:1})
  for(let s of sides){
   const L=[[49*s,1412],[39*s,1351],[30*s,1252+s*16]]
   seam(L,2.7,contrast,16);const p=front(30*s,1252+s*16,16);g.box(...p,5,15,5,metal,r,2)
  }
 }
 if(has('belt')){
  let a=row(1026),b=row(1062);a[1]+=6;a[2]+=8;b[1]+=6;b[2]+=8
  g.rings([a,b],28,rib,r);g.box(...front(3,1045,15),51,36,6,metal,r,2);g.box(...front(3,1045,19),42,26,6,c,r)
 }
 if(has('kangaroo')){
  g.grid(10,4,(u,v)=>[front((u-.5)*(236-96*v),hem+60+138*v,8),tint(c,1.05),r])
  for(let s of sides)seam([[117*s,hem+62],[94*s,hem+130],[68*s,hem+197]],4,rib,10)
 }
 // 등판과 중앙 솔기, 밑단 상침.
 if(outer||shirt)seam([[-121,1312],[-66,1304],[0,1297],[66,1304],[121,1312]],1.9,rib,4,true)
 if(coat||has('lapel'))seam(Array.from({length:12},(_,i)=>[0,mix(hem+4,1296,i/11)]),1.45,edge,6,true)
 if(!pad)for(let s of sides)for(let w=0;w<2;w++){
   let y=hem+ribH+42+41*w
   if(!has('stripe')&&!has('check')&&(!coat||w===0)){
    const v=4*sin(q.no+s*5)+s*4
    seam([[s*130,y+18],[s*96,y+11+v],[s*64,y+6+v],[s*46,y+6+v]],1.2,blend(c,edge,.55),3.6)
   }
 }
 // 소매를 줄인 경우 소매와 맨팔은 끝에서만 만난다.
 const short=has('short'),elbow=has('roll'),bottom=short?(has('loose')?1066:1118):elbow?1026:vest?793:790
 for(const s of sides){
  const R=(y,w,d,z=0,b=1)=>[y,w,d,169*s,-4+z,b]
  if(short||elbow){
   const bare=[[764,20,29],[781,23,28],[807,24,29],[868,27,31],[923,32,37],[970,33,38],[992,34,39],[1012,34,39],[1033,33,38],[1051,34,38],[1074,35,39],[1100,37,42],[1143,39,43],[1180,41,43]]
   g.rings(bare.filter(t=>t[0]<bottom-5).concat([interp(bare,bottom-2),[bottom+9,26,28],[bottom+27,20,24]]).map(t=>R(...t)),16,env.skin,'armSkin',{cap:3})
  }
  const wide=(vest?1:fat*.62+(fat>20?2:0))+loose*.34-ff*2, armC=vest?lining:c, puff=pad&&!vest
  const path=[[774,30,35],[812,32,37],[847,35,39],[874,33,37],[922,40,43],[960,41,45],[983,39,43],[1000,43,46],[1018,40,43],[1036,43,45],[1054,41,44],[1070,43,46],[1090,42,47],[1112,45,49],[1170,48,51],[1222,48,52],[1280,48,53],[1319,47,54],[1347,44,50],[1366,37,43],[1379,24,30],[1388,4,8]]
  let bends=[bottom,bottom+5,bottom+(short?15:31),bottom+(short?18:37),bottom+(short?24:48),...path.map(b=>b[0]).filter(y=>y>bottom+51)]
  if(puff)for(let i=0;i<5;i++)for(let k of [0,.12,.5,.88])bends.push(833+(i+k)*98)
  const arm=[...new Set(bends)].sort((a,b)=>a-b).filter((y,i,a)=>!i||y-a[i-1]>1).map(y=>{
   let [,a,b]=interp(path,y)
   let k=puff&&y>=833&&y<1323?-6+7*abs(sin(PI*(y-833)/98))**.6:0
   let width=wide*(1-smooth(1366,1395,y)*.89)+k+(y<bottom+(short?15:32)?-1.8:0)
   return R(y,a+width,b+width,0,1+k*.02)
  })
  g.rings(arm,20,(ang,j,p)=>{
    const y=p[1]
    if(y<bottom+(short?16:33))return has('trim')?contrast:tint(armC,.846)
    if(has('rugby')&&((y-hem)/91|0)%2===1)return contrast
    if(has('panel')&&abs(sin(ang))>.93)return edge
    return tint(armC,1+.017*sin(3*ang+y*.016))
  },'arm',{cap:3,warp:([x,y,z],t)=>{
   const b=smooth(1260,1388,y),a=clamp((y-bottom)/45)*clamp((1232-y)/220)*1.55
   // 소매산을 어깨판 안으로 말아 중립 자세의 어깨 외곽을 가리지 않게 한다.
   const ny=y-17*b+cos(t*2+y*.015)*a*1.4
   const nx=x-s*b*25+sin(t)*a*sin(y*.073+t)
   const limit=profile.span(max(profile.cy,ny))-5
   const inset=smooth(1240,1315,y)
   return [s*mix(abs(nx),min(abs(nx),limit),inset),ny,z+a*sin(y*.094-t)]
  }})
  const [cy,ax,az]=arm[0]
  if(short||elbow)g.rings([R(cy,ax,az),R(cy+5,ax-5,az-5),R(cy+12,ax-5,az-5)],20,rib,'arm')
  if(!short&&!puff){
   g.oval((169+ax)*s,cy+18,0,2,4,4,has('trim')?contrast:metal,'arm',7,4,2)
   if(shirt||coat||has('lapel'))for(let u of [35,49])g.oval((170+ax)*s,cy+u,-7,3,4,4,0x44332a,'arm',7,4,2)
  }
 }
}
function bottom(g,q,c,env){
 const test=x=>q.kind.split('.').includes(x),jean=test('denim'),short=test('short'),roll=test('roll'),jog=test('jog'),cargo=test('cargo')
 const high=env.shoe&&/boot|ankle/.test(env.shoe.kind)?env.shoe.len:0,hem=q.len,wide=q.fit||0,cuff=roll?32:jog?48:13,lg=blend(c,offwhite,jean?.192:.094),dk=tint(c,.75)
 const th=env.female?.965:1
 g.rings([[851,136*th,83],[877,158*th,91],[907,166*th,98],[937,163*th,98],[962,159*th,94],[973,154*th,92]],28,c,'body',{cap:3})
 const waist=test('belt')?0x4b372c:dk
 g.rings([[931,164*th,99],[936,165*th,101],[959,161*th,98],[964,159*th,96]],28,waist,0)
 g.box(0,948,101,36,22,4,test('belt')?metal:dk,0,2)
 g.pipe([[0,943,100],[6,900,97],[10,866,85]],1.5,lg,0)
 for(let s of sides){
  const R=(y,a,b,z=0)=>[y,a*th,b,s*86,z]
  if(short){
   let l=[R(74,28,38),R(111,30,39),R(169,32,41),R(256,40,47,-5),R(335,50,59,-10),
    R(383,49,58,-7),R(422,47,55,-3),R(446,46,53),R(467,46,54),R(486,47,55,4),
    R(504,48,56,4),R(524,49,57),R(548,52,59),R(607,55,63),R(661,61,68),R(732,64,69)]
   const end=hem+32;g.rings(l.filter(a=>a[0]<hem-6).concat([interp(l,hem-3),R(hem+8,35,39),R(end,29,34)]),18,env.skin,'leg',{cap:3})
  }
  const h=[[52,51,53,2],[98,53,55,2],[124,57,59,4],[148,56,58,2],[174,57,61,1],[211,55,59,0],[295,58,64,-4],[354,60,68,-6],[410,59,70,-2],[429,59,67,-2],[448,61,68,-1],[468,60,69,1],[486,61,71,3],[505,61,71,3],[524,62,72,2],[542,64,73,2],[562,63,71,1],[612,65,73,0],[695,70,78,0],[760,77,85,-1],[808,79,91,-3],[872,84,92,-4],[910,83,97,-1],[940,77,94,0]]
  let ys=[hem,hem+6,hem+cuff,hem+cuff+6,hem+cuff+17,...h.map(a=>a[0]).filter(y=>y>hem+cuff+20)]
  function section(y){
    let [,a,b,z]=interp(h,y),dw=(1-smooth(612,929,y))*wide
    if(y<=hem+cuff){if(roll)dw+=4;if(jog)dw-=13}
    if(short)dw+=4
    let p=R(y,a+dw,b+dw,z)
    p[3]-=s*6*smooth(760,907,y)
    return p
  }
  g.rings(ys.map(section),20,(t,j,p)=>{
    let y=p[1]
    if(y<hem+cuff)return roll?lg:dk
    if(test('line')&&abs(sin(t)-s)<.03)return offwhite
    const worn=jean?.11*max(0,cos(t))*sin(clamp((y-250)/720)*PI):0
    return tint(c,1+worn+.032*sin(4*t+y*.022)+.014*sin(t*11+y*.004))
  },'leg',{cap:3,warp:([x,y,z],t)=>{
    const f=clamp((y-hem)/22)*(clamp(1-abs(y-495)/112)+.6*clamp(1-abs(y-165)/84)+.55*clamp(1-abs(y-836)/77))
    let w=sin(t*2+y*.082)*2.6*f
    return [x+sin(t)*w,y+sin(t+y*.036)*f*5,z+cos(t)*w]
  }})
  const edge=ys.filter(y=>y<=858).map(y=>{let [,a,b,x,z]=section(y);return [x+s*(a+1),y,z+1]})
  g.pipe(edge,jean?1.4:1.05,jean?blend(c,brass,.46):dk,'leg',4)
  if(test('press'))g.pipe(ys.filter(y=>y<848).map(y=>{let [,a,b,x,z]=section(y);return [x,y,z+b+1]}),1.7,lg,'leg',4)
  const x=84*s
  g.pipe([[s*77,934,89],[s*112,897,85],[s*145,851,53]],2,jean?0xbe975e:dk,'leg',4)
  g.box(x,947,89,12,39,9,c,0)
  if(cargo){
   let y=max(hem+106,693)
   g.box(148*s,y,6,24+wide,117,124,c,'leg')
   g.box((157+wide*.5)*s,y+46,8,15,31,127,dk,'leg')
   g.oval((167+wide*.5)*s,y+46,7,3.6,6,6,metal,'leg',7,4,2)
  }else if(jean){
   g.poly([[s*39,874,-91],[s*126,871,-88],[s*120,796,-88],[s*82,775,-89],[s*43,800,-92]],tint(c,.94),'leg')
   g.pipe([[s*44,857,-93],[s*85,832,-96],[s*123,854,-92]],1.7,blend(c,brass,.6),'leg',5)
  }
 }
 // 밑단에 완전히 가려진 허리띠와 포켓을 안으로 넣고 장화 위에 바짓단이 뜨지 않게 좁힌다.
 for(let k=0;k<g.p.length;k+=3){
  const y=g.p[k+1]*1000,l=smooth(786,872,y),v=(1-smooth(712,855,y))*(1-smooth(790,850,env.outer?.len??910))
  g.p[k]*=1-l*.096-v*.032
  g.p[k+2]*=1-l*.303-v*.079
  if(y>849&&Math.abs(g.p[k])<.016)g.p[k+1]+=.019*(1-l)
  if(high&&y<high+48){
   const p=1-smooth(high-4,high+42,y),x=g.p[k],axis=x>0?.086:-.086
   g.p[k]=axis+(x-axis)*(1-p*.49);g.p[k+2]=g.p[k+2]*(1-p*.5)-.005*p
  }
 }
}
function shoes(g,q,c,E){
 const is=v=>q.kind.split('.').includes(v)
 const sand=is('sand'),boot=is('boot'),formal=is('formal'),loafer=is('loafer'),sneak=is('sneak'),trail=is('trail')
 const sole=formal||boot?0x28211f:trail?0x3b3939:is('gum')?0xb18154:offwhite
 for(const s of sides){
  const J=boneFoot(s),x=s*86,skin=E.skin,w=E.female?.91:1,a=E.female?.95:1
  const h=trail?34:formal?15:is('high')?39:24,len=E.female?124:131
  const form=(y,f,d,z,b=1)=>[y,56*f*w,d*len,x,z*a,b]
  function warp([xx,y,z],t,j){
   const f=(z+81)/272
   return [x+(xx-x)*(1+.108*f-.052*cos(2*t)+.095*clamp((z-80)/80))+s*4*sin(f*4.6),
      y+clamp((z-131)/57)**2*(trail?11:6),z]
  }
  g.rings([form(0,.89,.987,52,.65),form(4,1,1,52),form(h-6,1.015,1,52),form(h,1.01,.996,52,.92)],22,sole,J,{warp,cap:3})
  g.rings([form(h-7,1.015,1.001,52),form(h-4,1.02,1.002,52)],22,tint(sole,.77),J,{warp})
  if(formal)g.box(x,8,-39,77,15,64,0x281e1c,J)
  if(sand){
   g.rings([form(h,.85,.94,50),form(h+22,.9,.94,50),form(h+38,.82,.8,33),form(h+58,.62,.49,-1),form(h+74,.5,.3,-1)],18,skin,J,{cap:3,warp})
   for(let i=0;i<5;i++)g.oval(x+s*(i*16-31),h+17,157-abs(i)*4,10-i*.68,14,21,skin,J,8,4)
   for(let z of (is('slide')?[84]:[16,107])){
    const d=is('slide')?81:40,H=z<50?87:50
    g.grid(14,1,(u,v)=>[[x+sin((u-.5)*PI)*56*w,h+4+cos((u-.5)*PI)*H,z+d*(v-.5)],c,J])
    g.box(x+s*41,h+H*.77,z-1,12,8,20,metal,J,2)
   }
   if(!is('slide'))g.pipe([[x-48,h+9,15],[x-45,78,-49],[x,91,-64],[x+45,78,-49],[x+48,h+9,15]],8,c,J,8)
   continue
  }
  let rows=[form(h,.975,.981,51),form(h+16,.959,.98,50),form(h+30,.92,.927,44),form(h+45,.88,.728,20),form(h+61,.825,.604,1),form(h+74,.79,.48,-9),form(h+81,.76,.41,-12)]
  if(boot||is('ankle'))rows.push(form(122,.81,.385,-6),form(q.len-22,.87,.402,-6),form(q.len-6,.9,.412,-6),form(q.len,.86,.4,-6))
  g.rings(rows,22,c,J,{warp,cap:3})
  if(boot){
   g.rings([form(q.len-22,.89,.412,-6),form(q.len-5,.91,.422,-6)],20,is('fur')?0xcebaa3:tint(c,.74),J)
   for(let y=5;y<100;y+=23)g.box(x,y===5?3:2,y+34,88,5,10,0x252525,J)
   if(is('chelsea'))for(const p of sides)g.box(x+p*46,(q.len+132)/2,-10,6,q.len-98,39,tint(c,.47),J)
  }
  if(loafer){
    g.pipe([[x-45,h+21,83],[x-37,h+54,74],[x,h+62,76],[x+37,h+54,74],[x+45,h+21,83]],6,tint(c,.8),J)
    g.box(x,h+62,75,33,6,12,is('bit')?metal:blend(c,ink,.5),J,2)
  }else if(!is('slip')&&!is('chelsea')){
    const N=boot?7:formal?3:5
    for(let i=0;i<N;i++){
      const y=h+45+9*i,z=115-13*i
      g.pipe([[x-27,y-3,z+1],[x,y+4,z-5],[x+27,y-3,z-7]],formal?1.8:2.7,sneak?offwhite:trail?0xd4b275:tint(c,.54),J,5)
    }
  }
  if(sneak||trail){
   g.box(x,h+52,-72,49,36,8,E.accent,J)
   for(const p of sides)g.poly([[x+p*51,h+1,46],[x+p*52,h+14,-30],[x+p*46,h+49,-18],[x+p*49,h+32,36]],is('mix')?E.accent:tint(c,.9),J)
  }
  if(formal||trail||loafer)g.pipe([[x-39,h+26,99],[x-29,h+32,134],[x,h+31,158],[x+29,h+32,134],[x+39,h+26,99]],1.72,blend(c,offwhite,.28),J)
  if(!boot)g.rings([[82,31,43,x,0],[127,33,43,x,-1],[161,33,43,x,0],[192,34,44,x,0]],16,E.bare?skin:is('white')?offwhite:0x373c46,'leg')
 }
}
function bag(g,q,c,E){
 const st=q.kind,back=st.includes('back'),hand=st.includes('hand'),J=hand?14:1,z=back?(E.outer?.kind.includes("hood")?-235:-192):hand?4:173,x=back?0:hand?201:49,w=q.fit,d=back?74:hand?48:39,h=q.len
 const y=back?1152:hand?504:1080,edge=tint(c,.66),alt=blend(c,offwhite,.4)
 function packBody(cx,cy,cz,a,b,t,C){
  const L=[[cy-b, a*.87,t*.83,cx,cz,.86],[cy-b+13,a*.99,t,cx,cz],[cy+b-22,a,t,cx,cz],[cy+b-6,a*.98,t*.93,cx,cz],[cy+b,a*.9,t*.84,cx,cz,.98]]
  g.rings(L,20,C,J,{cap:3,warp:([xx,Y,zz],u,i)=>[cx+(xx-cx)*pow(max(.0001,abs(sin(u))),-.53),Y,cz+(zz-cz)*pow(max(.0001,abs(cos(u))),-.54)]})
 }
 if(back){
  for(let s of sides){
   const path=[[s*105,1038,z],[s*152,1054,-48],[s*128,1147,E.outer?89:78],[s*106,1255,E.outer?124:108],[s*104,1365,E.outer?86:78],[s*107,1407,1],[s*104,1377,-91],[s*96,1277,z+2]]
   g.grid(2,path.length-1,(u,v,i,j)=>[vadd(path[j],[(u-.5)*31,0,0]),edge,J])
   g.pipe(path,5,tint(c,1.1),J)
  }
  g.pipe([[-49,y+h-8,z],[ -36,y+h+38,z],[36,y+h+38,z],[49,y+h-8,z]],7,edge,J,7)
 }else if(hand){
  for(let t of sides)g.pipe([[x+24*t+29,y+h-12,z-61],[x+19+19*t,y+h+27,z-48],[x-59,712,z-29],[x-59,712,z+29],[x+19+19*t,y+h+27,z+49],[x+24*t+29,y+h-12,z+64]],6,edge,J,7)
 }else{
  let path=[[-110,1361,-95],[-105,1412,0],[-106,1377,67],[-67,1302,E.outer?128:117],[-19,1234,E.outer?147:129],[38,1162,149],[125,1086,151]]
  g.grid(3,path.length-1,(u,v,i,j)=>[vadd(path[j],[(u-.5)*22,(u-.5)*14,0]),c,J])
  g.pipe(path,3.3,edge,J)
  g.box(-58,1282,136,24,16,6,metal,J,2)
 }
 if(hand){
  packBody(x+30,y,z,d,h,w,c)
  g.box(x+78,y+h-20,z,5,8,w*1.75,edge,J)
  g.box(x+78,y+20,z,6,22,33,metal,J,2)
 }else{
  packBody(x,y,z,w,h,d,c)
  const sign=back?-1:1,Z=z+sign*d
  if(st.includes('pocket'))packBody(x,y-34,Z,w*.79,h*.41,26,blend(c,ink,.22))
  g.pipe([[x-w*.8,y+h*.45,Z],[x,y+h*.43,Z+sign*4],[x+w*.8,y+h*.45,Z]],3,alt,J)
  g.box(x+w*.54,y+h*.4,Z+sign*5,8,21,4,metal,J,2)
  if(st.includes('strap'))for(let s of sides)g.box(x+s*w*.63,y,Z+sign*4,14,h*1.62,7,edge,J)
 }
}
function hair(g,q,c,E){
 const [part,fringe,lift,side,curl,partLine]=q.hair
 const wave=curl*.8,dk=tint(c,.74)
 // 관자놀이·이마선·뒷목을 이어 귀 바로 위에서 짧아지는 머리
 function hairPos(t,v){
   let f=cos(t),s=sin(t),front=smooth(.08,.72,f)
   let a=1521+59*(f+1)*.5+9*f+front*(51-fringe+partLine*24*Math.exp(-((s-part)**2)/.032))
   a-=side*(1-front)*.52+sin(7*t+part)*2.4
   a+=front*(1-partLine)*sin(t*2+part)*max(6,fringe*.42)+min(0,side)*(-1.32)*(1-front)
   const top=1698+lift+3.8*sin(2*t+part+1.5)*sin(PI*v)
   let y=mix(a,top,Math.sin(v*PI*.498))
   // 가르마 높이, 옆머리 눌림과 웨이브를 서로 다르게 만든다.
   const quiff=q.no===6||q.no===8||q.no===12
   const comb=quiff?sin(PI*v)*front:0
   y+=comb*(12+sin(t)*12*Math.sign(part))+(q.no===4?8*partLine*sin(t*3)*front:0)*(1-v)
   if(q.no===2||q.no===7||q.no===11||q.no===14)y+=4*(1-front)*(1-v)
   if(q.no===10||q.no===13)y+=3.6*sin(12*t+v*7)*sin(PI*v)

   let b=sqrt(max(.0001,1-((y-1594)/(top+2-1594))**2))
   b+=front*.16*(1-v)**1.3+(curl*.033*cos(t*10+v*3)+.014*sin(t*27-1.4*v))*sin(PI*v)
   const z=9+f*(f>0?112:105)*b+(1-v)*front*1.8
   return [s*(84+side*.42)*b+v*part*11+comb*part*20,y,z]
 }
 g.grid(36,11,(u,v,i,k)=>{
   const t=u*tau
   return [hairPos(t,v),tint(c,(k<2?.83:1)+.062*cos(12*t-v*4)+.08*sin(21*t+v*2)),2]
 },true)
 g.oval(0,1665+lift,8,55,36,71,c,2,16,7)
 g.oval(0,1560,3,70,68,79,dk,2,18,9)
 for(let s of sides)g.oval(s*74,1578-side*.28,28,9,38+side*.2,20,c,2,8,5)
 const n=q.no===11?9:18
 for(let i=0;i<n;i++){
  let t=-1.38+(2.76*(i+.5))/n,sign=sin(t)>part?1:-1
  const width=q.no===11?.078:.145
  let dir=partLine?-sign:(part>0?1:-1)
  g.grid(4,7,(u,v)=>{
    let a=t+dir*(q.no===6||q.no===8?.87:.427)*v+width*(2*u-1)*(.3+.7*sin(PI*v))+.084*wave*cos(PI*3*v+i)
    let p=hairPos(a,.009+v*.74),w=sin(u*PI)
    let thick=sin(PI*v)*(4+7*w+4*wave*sin(i+v*9))
    p[1]+=mix(-(.55+.35*cos(i*2.2))*fringe*.52,3,v)+thick*.35
    p[0]+=sin(a)*thick;p[2]+=cos(a)*(2+thick)
    return [p,tint(c,.875+.147*w+.074*sin(9*i)+.047*cos(v*8)),2]
  })
 }
 // 모자의 안쪽으로만 모발을 눌러 이마선은 유지한다.
 if(E.hat)for(let i=0;i<g.p.length;i+=3){
  const w=smooth(1.584,1.625,g.p[i+1])
  g.p[i]*=1-.2*w;g.p[i+2]=.009+(g.p[i+2]-.009)*(1-.24*w)
  if(g.p[i+1]>1.621)g.p[i+1]=1.621+(g.p[i+1]-1.621)*.59
 }
}
function accessory(g,q,c,E){
 const f=q.kind,dk=tint(c,.72),lt=blend(c,offwhite,.24)
 if(f==='cap'||f==='bucket'||f==='beanie'||f==='hat'){
  const B=f==='beanie',C=f==='cap',H=f==='hat',R=E.female?106:99
  g.rings([[1616,R,121,0,11],[1625,R+1,123,0,10],[1640,R+1,122,0,10],[1678,R-7,113,0,9],[1709,H?84:72,H?98:92,0,3],[1721,52,62,0,0],[B?1751:1727,16,22,0,-2]],26,c,2,{cap:3})
  g.rings([[1613,R+3,123,0,11],[1620,R+4,124,0,11],[B?1664:1638,R+4,124,0,11]],26,H?0x43382f:dk,2)
  if(C){
   g.oval(0,1615,124,97,6,69,dk,2,24,6);g.oval(0,1728,0,8,6,8,dk,2)
   for(let j=0;j<6;j++){const t=tau*j/6
    g.pipe([[sin(t)*101,1634,10+cos(t)*124],[sin(t)*94,1681,9+cos(t)*116],[sin(t)*63,1715,5+cos(t)*86],[0,1729,0]],1.1,lt,2,5)}
  }else if(B)for(let i=0;i<30;i++){
    let t=tau*i/30;g.pipe([[sin(t)*(R+4),1616,11+cos(t)*124],[sin(t)*(R+4),1662,11+cos(t)*124]],1.4,lt,2,4)
  }
  else g.rings([[H?1606:1594,H?150:134,H?165:155,0,12],[1618,R,121,0,11]],30,c,2,{mat:1})
 }else if(f.startsWith('scarf')){
  let check=f.includes('Check')
  g.rings([[1356,114,102,0,10],[1367,128,112,0,9],[1401,134,116,0,8],[1413,126,104,0,8],[1433,116,99,0,7],[1455,96,91,0,6],[1461,83,80,0,7],[1451,52,57,0,9]],28,(a,i)=>i===3?dk:c,21,{warp:([x,y,z],a,k)=>[x,y+6*sin(2*a+k*.25)+6*sin(a),z]})
  for(let t=0;t<2;t++){
   let end=q.len-171*t
   g.grid(8,24,(u,v,i,j)=>{
    const x=(u-.5)*92+(t?42:-34)+(t?-34:26)*v+6*sin(v*5),y=1378-(1-v)*end
    const z=150+6*cos(u*8)-31*v**5+t*14
    return [[x,y,z],check?(i===2||i===6?dk:j%6<2?lt:c):j===1?dk:c,'body',1]
   })
   for(let j=0;j<9;j++){const x=(j-4)*10+(t?42:-34),y=1378-end
     g.pipe([[x,y+3,150+t*14],[x+4,y-23-6*sin(j*3),152+t*14]],2.5,c,'body',4)}
  }
 }else if(f==='glove'||f==='wool'){
  for(let s of sides){
    const x=s*169
    g.rings([[759,29,37,x,-4],[765,33,39,x,-4],[802,34,40,x,-4],[813,34,39,x,-4]],16,dk,10+(s>0?3:0))
    g.oval(x*s*s,734,0,30,58,48,c,boneHand(s),14,8)
    for(let j=0;j<4;j++)g.oval(x-s*(12+3*sin(j)),678+4*abs(j-1),-29+j*19,12,45-3*abs(j-1),13,c,boneHand(s),9,5)
    g.oval(x-s*14,716,34,14,35,17,c,boneHand(s),10,5)
    for(let j=0;j<3;j++)g.pipe([[x+s*27,714,j*11-11],[x+s*29,740,j*11-11],[x+s*23,753,j*11-11]],1.1,lt,boneHand(s),4)
  }
 }else if(f==='glasses'){
  for(let s of sides){
   let p=[]
   for(let j=0;j<=20;j++){let t=tau*j/20;p.push([s*36+sin(t)*28,1551+cos(t)*21,125-3*sin(t)*s])}
   g.pipe(p,2.1,c,2,6,2);g.pipe([[s*62,1553,122],[s*75,1555,81],[s*77,1550,19]],2,c,2,6,2)
  }
  g.pipe([[-9,1553,126],[0,1558,129],[9,1553,126]],2,c,2,6,2)
 }
}
const W=G.ANS_WARDROBE
if(!W||W.version!==34)throw Error('wardrobe34.js 34.1을 먼저 읽으세요')
if(G.ANS_WEAR34_M&&W.get('wm34_T01'))return
const palette={
 breeze:'f6f2df c2d8e6 87acaf dbb9a8 cdcbbb 6d8d80 435975 38383e',
 pier:'fff4dc 9abbca c59780 36526e 8fa290 a1bac4 d3c49c 733f42',
 tee:'fcf8ec bcc4c9 353a40 476080 407664 b36850 e4b46e 77808b',
 ocean:'162e4c 1d5268 8d353e 60765e e4ddcb 764f47 95acae 373d46',
 earth:'c6a579 413b3c 803a31 796350 576352 484f60 8c7962 b98452',
 wool:'d8c8b2 9c7762 575b60 333947 774142 405954 a68e6b 715d65',
 down:'1d242b 2f4051 38493b 772f35 665849 c8c3b5 465a70 6c7672',
 winter:'2d2f34 4e413b ac8154 3b4659 6f6e6c d0bda6 4b5648 5f3335',
 denim:'304563 415c7d 516c82 203149 2a2d33 8199b3 6c777d 25394f',
 pant:'28313d 5e6369 4a433c 7a7166 293956 373735 56614e b5a285',
 cotton:'e1d5ba a69984 7e8b80 757362 575e67 525159 394858 9aa8b5',
 sneaker:'f5f3eb e1dccc 222930 5c6770 465565 bcb6ab 8e7265 50675a',
 leather:'3c302b 212326 593828 885637 482b26 4a4b4e 756051 4d413e',
 hair:'201d1d 292221 342723 49312a 332f30 57483c',
 salt:'39393a 484649 5e5b5a 787573 959595 74665c',
 soft:'545454 838281 77787c aea7a2 bbb7b0 565253'
}
for(let k in palette)palette[k]=palette[k].split(' ').map(hex)
const inventory=[],lookup={},slots={T:'윗옷',B:'아래',O:'겉옷',S:'신발',G:'가방',H:'머리',A:'소품'}
const seas=['봄','여름','가을','겨울']
function items(slot,text){
 for(let line of text.trim().split('\n')){
  let [name,kind,age,season,pal,len='0',fit='0',form='기본']=line.split(' ')
  const no=inventory.filter(q=>q.code===slot).length+1,k=slot+('0'+no).slice(-2)
  const q={code:slot,no,key:k,id:'wm34_'+k,name,slot:slots[slot],kind,age:age.split('-').map(Number),
   season:[...season].map(v=>seas[Number(v)-1]),pal:palette[pal],len:+len,fit:+fit,pitch:+fit||92,form}
  if(!q.pal||!q.season.every(Boolean)||q.age.length!==2)throw Error(line)
  inventory.push(q);lookup[k]=q
 }
}
items('T',`
옥스퍼드셔츠 shirt.chest 20-79 123 breeze 875 0 블라우스
잔체크셔츠 shirt.check.chest 25-79 13 pier 867 0 블라우스
맨투맨 sweat.band 20-60 13 tee 893 0 니트
브이넥면니트 knit.vneck 30-79 13 breeze 904 0 니트
헨리넥긴팔 henley 20-69 13 pier 888 0 니트
세일러줄무늬 stripe.band 20-69 123 ocean 899 0 니트
반팔라운드 short 20-79 12 tee 894 0 반팔
루즈포켓반팔 loose.short.chest 20-44 2 breeze 850 0 반팔
피케폴로 polo.short.trim 20-79 2 ocean 880 0 반팔
골지반팔니트 short.knit.vneck 27-79 2 pier 895 0 반팔
린넨반팔셔츠 shirt.short.chest 24-79 2 breeze 863 0 반팔
롤업린넨셔츠 shirt.roll 20-79 12 pier 879 0 블라우스
럭비반팔 polo.short.rugby 20-55 2 ocean 866 0 반팔
오픈카라반팔 shirt.short.twin 20-69 2 tee 878 0 반팔
데님워크셔츠 shirt.twin.yoke 20-65 13 denim 857 0 블라우스
촘촘한짜임니트 heavy.cable.knit 25-79 134 wool 899 0 니트
반집업니트 knit.ziphalf 30-79 34 earth 884 0 니트
가을후드티 sweat.hood.kangaroo 20-49 134 ocean 859 0 니트
기모럭비셔츠 polo.rugby.band 20-69 34 earth 889 0 니트
플란넬셔츠 shirt.twin.check 20-79 34 wool 854 0 블라우스
터틀넥니트 high.knit 20-79 34 wool 884 0 니트
모크넥스웨터 high.heavy.cable 30-79 4 winter 898 0 니트
양기모맨투맨 heavy.sweat.yoke 20-65 4 down 871 0 니트
긴팔배색폴로 polo.band.trim 38-79 134 wool 878 0 니트`)
items('B',`
면치노 belt.press 20-79 123 cotton 104 1 바지
워싱일자청바지 denim 20-79 1234 denim 82 2 바지
슬림정장바지 press.belt 25-79 134 pant 89 -5 바지
발목롤업데님 denim.roll 20-54 123 denim 156 5 바지
테이퍼드밴딩 jog 22-79 123 cotton 110 1 바지
카고면바지 cargo 20-65 13 pant 97 9 바지
버뮤다반바지 short.press 24-79 2 cotton 557 5 바지
카고반바지 short.cargo 20-69 2 pant 501 7 바지
청반바지 short.denim.roll 20-44 2 denim 599 6 바지
배색운동반바지 short.line 20-66 2 ocean 563 8 바지
여름린넨바지 press 25-79 12 cotton 147 7 바지
코듀로이팬츠 belt 25-79 34 earth 88 7 바지
겨울울슬랙스 press.belt 27-79 34 pant 74 4 바지
기모조거팬츠 jog.line 20-58 34 down 125 1 바지
방한카고팬츠 jog.cargo 22-79 4 winter 115 9 바지
기모생지데님 denim.belt 20-79 34 denim 96 -1 바지`)
items('O',`
후드바람막이 thin.zip.hood.panel 20-64 13 breeze 861 0 가디건
봄가디건 cardigan.button.knit.patch 20-79 13 pier 871 0 가디건
얇은재킷 thin.lapel.button 25-79 123 ocean 816 0 코트
숏블루종 bomber.zip.stand 20-74 13 earth 868 0 가디건
데님재킷 collar.button.twin 20-59 13 denim 888 0 가디건
가벼운필드재킷 thin.field.zip.twin.flap 32-79 13 cotton 802 0 코트
여름린넨재킷 thin.lapel.patch.button 20-79 12 cotton 833 0 코트
가을체크재킷 check.lapel.button.flap 30-79 3 earth 807 0 코트
집업후드 zip.hood.band 20-54 13 ocean 846 0 가디건
가을트렌치코트 coat.lapel.double.button.belt 25-79 13 cotton 614 0 코트
스웨이드재킷 collar.zip.yoke 25-79 3 earth 859 0 가디건
아웃도어조끼 vest.zip.stand.panel 38-79 123 earth 884 0 가디건
울가디건 knit.heavy.cardigan.button 32-79 34 wool 860 0 가디건
울싱글코트 coat.lapel.flap.button 22-79 4 winter 621 0 코트
울더블코트 coat.lapel.double.flap.button 28-79 4 wool 573 0 코트
후드숏패딩 pad.zip.hood 20-54 4 down 820 103 패딩
롱패딩 pad.zip.stand 20-79 4 down 567 111 패딩
경량누빔패딩 pad.zip.stand 35-79 34 winter 840 57 패딩
배색방한파카 pad.zip.yoke.hood.flap 20-79 4 ocean 754 126 패딩
맥코트 coat.collar.button 35-79 34 winter 672 0 코트`)
items('S',`
캔버스화 sneak.gum 20-69 123 sneaker 112 0 운동화
흰밑창스니커즈 sneak.white 20-79 1234 sneaker 119 0 운동화
배색러닝화 sneak.mix.high 20-79 1234 sneaker 123 0 운동화
페니로퍼 formal.loafer 23-79 123 leather 105 0 단화
끈더비구두 formal 24-79 134 leather 112 0 단화
발등밴드샌들 sand 20-79 2 leather 91 0 단화
가죽슬라이드 sand.slide 20-65 2 cotton 86 0 단화
여름슬립온 sneak.slip.gum 20-79 12 cotton 108 0 단화
하이탑스니커즈 sneak.ankle.white 20-54 134 sneaker 166 0 운동화
트레킹화 trail.mix 25-79 134 earth 134 0 운동화
장식로퍼 formal.loafer.bit 28-79 13 leather 103 0 단화
앵클워커 boot.ankle 20-74 34 leather 168 0 부츠
첼시부츠 boot.chelsea 23-79 34 leather 192 0 부츠
털안감방한화 boot.fur 25-79 4 winter 198 0 부츠
방한하이커 boot.trail.fur 20-79 4 down 214 0 부츠
가벼운워킹화 slip.sneak.mix 38-79 1234 pant 98 0 운동화`)
items('G',`
데이백 back.pocket 20-79 1234 ocean 167 116 배낭
노트북백팩 back.strap 20-65 1234 down 189 123 배낭
나들이배낭 back.strap.pocket 25-79 1234 earth 180 129 배낭
가죽메신저백 cross.strap 20-79 134 leather 87 123 크로스
미니슬링백 cross 20-65 1234 pant 66 86 크로스
캔버스사코슈 cross.pocket 20-69 123 cotton 103 101 크로스
서류가방 hand 27-79 1234 leather 130 161 토트
면에코백 hand.cloth 20-79 123 cotton 154 117 토트
미니토트 hand.mini 20-79 1234 ocean 107 108 토트
스포츠크로스백 cross.pocket.strap 20-79 1234 down 79 126 크로스`)
items('H',`
시스루앞머리 hair 20-39 1234 hair
짧은투블록 hair 20-49 1234 hair
육대사가르마 hair 20-55 1234 hair
쉼표앞머리 hair 20-44 1234 hair
부드러운웨이브 hair 20-59 1234 hair
단정한포마드 hair 24-64 1234 hair
짧은스포츠 hair 20-69 1234 hair
옆으로넘긴머리 hair 25-69 1234 hair
긴댄디컷 hair 20-45 1234 hair
잔물결펌 hair 38-69 1234 salt
반백크롭 hair 45-79 1234 salt
은빛옆가르마 hair 55-79 1234 soft
자연스런회색곱슬 hair 52-79 1234 salt
짧은백발 hair 60-79 1234 soft`)
items('A',`
야구모자 cap 20-79 1234 ocean 0 0 모자
버킷모자 bucket 20-79 123 cotton 0 0 모자
여름챙모자 hat 32-79 12 cotton 0 0 모자
겨울비니 beanie 20-79 34 wool 0 0 모자
차분한목도리 scarf 20-79 4 wool 326 0 목도리
체크목도리 scarfCheck 20-79 4 earth 407 0 목도리
가죽장갑 glove 20-79 4 leather 0 0 장갑
털장갑 wool 20-79 4 wool 0 0 장갑
가는안경 glasses 20-79 1234 leather 0 0 안경`)
const cuts=[[.08,42,4,2,.3,1],[-.6,16,-3,-6,0,0],[-.32,15,9,1,.35,1],[.34,36,7,5,.48,1],[.03,24,11,13,1,1],[-.65,-3,12,6,.1,1],[.6,9,-8,-4,0,0],[.58,13,3,6,.3,0],[-.11,43,4,17,.26,0],[.34,22,7,9,1.27,1],[.5,7,-9,0,.15,0],[-.47,4,4,4,.26,1],[.25,17,4,10,1.53,0],[.5,3,-10,-3,.08,0]]
const heads=['guest_02','guest_08','guest_04','guest_18','guest_12','guest_14','guest_02','guest_10','guest_08','guest_07','guest_20','guest_07','guest_10','guest_16']
// 기본 등록부가 요구하는 관절별 삼각형에 원본의 부드러운 관절 가중치도 함께 보낸다.
function toParts(V){
 const groups=new Map()
 for(let t=0;t<V.index.length;t+=3){
  const tally=new Map()
  for(let h=0;h<3;h++){
   let n=V.index[t+h],j=V.joint[4*n],y=V.position[3*n+1],a=V.cls[n]
   if(a===2||a===3){j=(a===2?9:12)+(y<1.036?1:0);tally.set(j,1+(tally.get(j)||0))}
   else for(let d=0;d<4;d++)if(V.weight[n*4+d]){j=V.joint[n*4+d];tally.set(j,V.weight[n*4+d]+(tally.get(j)||0))}
  }
  let J=0,best=-1;for(let [n,w] of tally)if(w>best){best=w;J=n}
  if(!groups.has(J))groups.set(J,{관절:J,position:[],normal:[],index:[],color:[],skinIndex:[],skinWeight:[],cls:[],seat:[],색:0xffffff,used:new Map()})
  let S=groups.get(J)
  for(let h=0;h<3;h++){
   let n=V.index[t+h]
   if(!S.used.has(n)){
    S.used.set(n,S.position.length/3);S.cls.push(V.cls[n])
    for(let k=0;k<3;k++){
     S.position.push(V.position[3*n+k]);S.normal.push(V.normal[3*n+k]);S.seat.push(V.seat[3*n+k])
     const v=(V.color[n]>>(8*(2-k))&255)/255
     S.color.push(v<.04045?v/12.92:pow((v+.055)/1.055,2.4))
    }
    for(let k=0;k<4;k++){S.skinIndex.push(V.joint[n*4+k]);S.skinWeight.push(V.weight[n*4+k])}
   }
   S.index.push(S.used.get(n))
  }
 }
 return Array.from(groups.values(),p=>{delete p.used;return p})
}
const build={T:upper,B:bottom,O:upper,S:shoes,G:bag,H:hair,A:accessory}
function generate(q,color,args={},packed42=false){
 const g=new Mesh(q.id),env=Object.assign({skin:0xe9b89d,female:false,accent:q.accent,inner:offwhite,bare:false},args)
 build[q.code](g,q,hex(color??q.pal[0]),env)
 return g.finish(packed42)
}
function meta(q){
 const kind=q.kind
 let pattern=kind.includes('pad')?'누빔':kind.includes('check')||kind.includes('Check')?'체크':/stripe|rugby/.test(kind)?'가로줄':/cable|knit/.test(kind)?'골지':/panel|trim|yoke|mix/.test(kind)?'배색':'민무늬'
 return {형:q.form,무늬:pattern,간격:pattern==='체크'?.051:pattern==='골지'?.012:pattern==='누빔'?q.pitch/1000:.038,
  두께:q.code==='O'?(q.form==='패딩'?.024:q.kind.includes('thin')?.008:.014):q.code==='T'?.004:0,배색:q.accent,
  ...(q.code==='H'?{원형:heads[q.no-1]}:{})}
}
for(let q of inventory){
 if(q.code==='H')q.hair=cuts[q.no-1]
 q.accent=({T:0xebe1cc,O:0xe4ded0,S:0x90623e,A:0xe1cb9e})[q.code]||offwhite
 q.who=['남']
 q.model=ctx=>generate(q,ctx.색,{female:ctx.누구==='여'})
 W.add({id:q.id,이름:q.name,칸:q.slot,누구:q.who,나이:q.age,계절:q.season,색:q.pal,제작:'wear34_M',커플겸용:q.code!=='H',
  모양:ctx=>{if(ctx.겉만)return {...meta(q),parts:[],교체:true};const v=q.model(ctx);return {...meta(q),parts:toParts(v),세모:v.tri,교체:true}}})
}
// 표의 순서대로 연령과 어울리는 색을 맞춘 계절별 견본. 항목 뒤 소수점은 색 번호(0부터).
const layouts=[
[
 '22 08 1 T03.4 B04.0 S01.0 G01.1 O01.2',
 '24 18 2 T01.1 B02.5 S02.0 O05.3',
 '26 02 3 T06.0 B01.0 S03.2 G05.1',
 '29 12 4 T01.0 B03.2 S04.0 O03.3',
 '33 04 5 T05.1 B01.6 S02.1 G08.2 O02.0',
 '37 14 6 T01.0 B11.6 S01.1 O04.0',
 '42 10 7 T04.2 B03.3 S05.1 O06.2 G07.1',
 '47 07 8 T15.5 B01.3 S03.0 G02.1',
 '52 20 10 T02.2 B02.0 S11.0 O03.0',
 '57 16 11 T04.1 B05.3 S10.2 O12.4',
 '65 07 12 T24.1 B01.1 S16.4 G03.1 O02.4',
 '73 10 14 T01.0 B03.4 S04.3 O06.0 A03.1'
],[
 '21 18 1 T08.1 B09.2 S01.0 G05.5 A01.0',
 '24 08 2 T07.0 B10.1 S03.0',
 '26 12 3 T13.0 B07.0 S06.0',
 '29 02 4 T11.3 B07.4 S08.0 G06.1',
 '32 04 5 T09.1 B11.0 S04.0',
 '35 14 6 T14.0 B08.6 S06.3 G03.2 A02.0',
 '41 20 7 T12.1 B11.1 S02.0 G08.0',
 '47 07 8 T10.2 B08.0 S07.4',
 '51 10 10 T09.3 B01.0 S08.2 A03.1',
 '56 16 11 T01.0 B11.6 S04.2 O07.1',
 '64 20 12 T07.4 B07.0 S16.5 G05.1',
 '72 07 13 T11.1 B11.6 S06.0 A03.0'
],[
 '23 02 1 T18.3 B02.3 S09.0 G01.0',
 '24 08 9 T03.0 B04.2 S03.1 O09.2',
 '26 18 3 T15.2 B06.4 S12.6 G03.4',
 '29 04 6 T16.0 B03.4 S13.1 O10.0',
 '34 12 5 T05.3 B12.0 S04.2 O11.3',
 '39 14 7 T17.5 B02.1 S02.1 G10.3',
 '42 10 8 T01.0 B03.2 S05.3 O08.1 G07.0',
 '48 20 10 T20.2 B12.1 S10.5 G02.1',
 '52 16 11 T19.4 B01.4 S16.2 O12.2',
 '58 07 12 T04.3 B01.6 S11.2 O13.4',
 '66 20 13 T17.0 B02.3 S16.6 G09.4 O20.3',
 '74 10 14 T24.1 B13.2 S10.1 O18.1'
],[
 '22 18 2 T23.1 B14.4 S09.0 O16.1 G02.1',
 '24 08 9 T21.4 B16.0 S15.1 O17.0 A04.4',
 '26 02 3 T18.1 B14.3 S12.5 O19.3 G01.4',
 '29 04 4 T21.0 B13.0 S13.0 O14.2 A05.3',
 '32 12 5 T22.3 B16.4 S13.4 O15.1 A07.1',
 '37 14 6 T16.3 B13.2 S05.1 O20.1 G07.0 A06.5',
 '43 20 7 T20.2 B15.1 S15.5 O19.1 A08.3',
 '46 10 8 T22.0 B13.1 S12.0 O17.2 G04.0',
 '51 16 10 T21.2 B16.3 S14.3 O18.3 A05.0',
 '58 07 12 T17.0 B15.5 S14.1 O14.3 G09.6 A06.2',
 '65 20 13 T22.6 B13.3 S13.2 O15.5 A07.2',
 '73 07 14 T21.1 B15.0 S15.4 O18.1 A04.2'
]]
const Mcode=i=>String(i).padStart(2,'0')
const styleKey=o=>o.id+'#'+o.color.toString(16).padStart(6,'0')
function item(q,n){return {id:q.id,key:q.key,slot:q.slot,color:q.pal[n%q.pal.length]}}
function original(age,n){let group=age<33?[2,8,12,18]:age<52?[4,14,20,2]:[7,10,16,20];return 'guest_'+Mcode(group[n%group.length])}
function outfit(age,base,season,articles,sex='남',id=null){
 const core=articles.filter(v=>['T','O','B','S'].includes(v.key[0])).sort((a,b)=>a.key.localeCompare(b.key))
 const visible=core.filter(v=>v.key[0]!=='T'||!core.some(x=>x.key[0]==='O'))
 return {id,age,base,season,sex,articles,signature:visible.map(styleKey).join('/'),full:core.map(styleKey).join('/')}
}
function sample(s,i){
 const season=typeof s==='number'?seas[s]:s,lines=layouts[seas.indexOf(season)],values=lines[i].split(' ')
 const age=+values.shift(),base='guest_'+values.shift(),h='H'+Mcode(values.shift()),articles=values.map(token=>{
  const [id,col]=token.split('.');return item(lookup[id],Number(col))
 })
 articles.push(item(lookup[h],i));return outfit(age,base,season,articles,'남',i+1)
}
const coupleIndices=[0,2,4,6,8,10],femaleBases=['guest_09','guest_01','guest_03','guest_05','guest_17','guest_06']
function couple(n,season=W.season(),options={}){
 if(!Number.isInteger(n)||n<1||n>6)throw Error('커플 번호 1~6')
 const k=n-1,a=sample(season,coupleIndices[k])
 // 같은 옷, 다른 두 사람. 각자의 원래 얼굴과 머리는 서로 교환하지 않는다.
 const person=sample(0,coupleIndices[k])
 a.age=person.age;a.base=options.male||person.base
 a.articles=a.articles.filter(v=>v.key[0]!=='H').concat(person.articles.find(v=>v.key[0]==='H'))
 a.id='pair'+n+'M';a.couple=n
 const b=outfit(a.age,options.female||femaleBases[k],season,a.articles.filter(x=>x.key[0]!=='H').map(x=>({...x})),'여','pair'+n+'F')
 b.couple=n;return [a,b]
}
// 같은 손님 열쇠는 같은 시즌 동안 유지한다. 색이 다른 머리나 가방은 중복 판정에서 제외한다.
function wardrobe({season=W.season(),seed=34,reserve=true}={}){
 if(!seas.includes(season))throw Error('계절 확인')
 const cache=new Map(),seen=new Set(),used=new Set(),when=new Map()
 if(reserve)for(let i=1;i<=6;i++)seen.add(couple(i,season)[0].signature)
 function draw(age,key,code,h){
  const k=code+age
  if(!when.has(k))when.set(k,inventory.filter(q=>q.code===code&&q.age[0]<=age&&age<=q.age[1]&&q.season.includes(season)))
  let ls=when.get(k)
  if(!ls.length)throw Error(k+' 의상 범위')
  const ok=ls.filter(q=>season==='여름'?
     code==='T'?/반팔|폴로/.test(q.name):code==='S'?/샌들|슬라이드/.test(q.name):true:
    season==='겨울'?code==='O'?q.form==='코트'||q.form==='패딩':code==='S'?q.form==='부츠':code==='A'?q.form==='목도리':true:
    code==='O'?q.form!=='패딩'&&!/조끼/.test(q.name):code==='S'?q.form!=='부츠':true)
  if(ok.length)ls=ok
  const j=W.hash(key+code+h)
  return item(ls[j%ls.length],Math.floor(j/ls.length))
 }
 function guest(id,age,body){
  if(id===undefined||id===null||!Number.isInteger(age)||age<20||age>79)throw Error('고유 손님 번호와 만 20~79세 나이가 필요합니다')
  let name=String(id);if(cache.has(name))return cache.get(name)
  const key=seed+'/'+season+'/'+name+'/',h=W.hash(key),identity=seed+'/'+name+'/identity'
  for(let v=0;v<4096;v++){
   let arr=['T','B','S'].map(code=>draw(age,key,code,v));arr.push(draw(age,identity,'H',0))
   const outer=season!=='여름'
   if(outer)arr.push(draw(age,key,'O',v))
   if(h%5<2)arr.push(draw(age,key,'G',v))
   if(season==='겨울'||h%3===0){
    const acc=draw(age,key,'A',v)
    const busy=/^A0[78]$/.test(acc.key)&&arr.some(x=>/^G0[789]$/.test(x.key))
    if(!busy)arr.push(acc)
   }
   const a=outfit(age,body||original(age,W.hash(identity)),season,arr,'남',id)
   if(seen.has(a.signature))continue
   seen.add(a.signature);cache.set(name,a);return a
  }
  throw Error('사용하지 않은 조합 부족')
 }
 function pair(n,a,b,options={}){
  if(a==null||b==null||String(a)===String(b)||used.has(n)||cache.has(String(a))||cache.has(String(b)))throw Error('커플 번호 또는 손님 중복')
  const p=couple(n,season,options)
  if(!reserve&&seen.has(p[0].signature))throw Error('같은 옷의 손님이 이미 있습니다')
  p[0].id=a;p[1].id=b;used.add(n);seen.add(p[0].signature)
  cache.set(String(a),p[0]);cache.set(String(b),p[1]);return p
 }
 return {guest,pair,get:id=>cache.get(String(id)),get size(){return cache.size},season}
}
function assemble(person,args={},plan42=null){
 const first=slot=>person.articles.find(o=>o.key[0]===slot)
 const outer=first('O'),shirt=first('T'),shoe=first('S')
 // 겉옷 안은 드러나는 앞목과 조끼 소매만 만든다.
 const pieces=person.articles.filter(v=>!(outer&&v.key[0]==='T'))
 return pieces.map(v=>{
  let q=lookup[v.key]
  const env={hat:person.articles.some(x=>lookup[x.key].form==='모자'),shoe:shoe&&lookup[shoe.key],outer:outer&&lookup[outer.key],female:person.sex==='여',accent:q.accent,inner:shirt?.color,bare:!!shoe&&lookup[shoe.key].kind.includes('sand'),...args}
  return plan42?plan42(q,v.color,env,()=>generate(q,v.color,env,true)):generate(q,v.color,env)
 })
}
// 건물 하나에 하나만 만든다. 층이 바뀌어도 같은 손님은 같은 옷을 입는다.
function bySeason(seed=34){
 const cache=new Map()
 function now(){const s=W.season();if(!cache.has(s))cache.set(s,wardrobe({season:s,seed}));return cache.get(s)}
 function pair(n,a,b,options={}){
  const store=now(),A=store.get(a),B=store.get(b)
  if(A&&B&&A.couple===n&&B.couple===n&&A.sex==='남'&&B.sex==='여')return [A,B]
  return store.pair(n,a,b,options)
 }
 return {guest:(...args)=>now().guest(...args),pair,get:id=>now().get(id),clear(){cache.clear()}}
}
const extra={seasons:seas,sample,couple,wardrobe,assemble,bySeason}
// 기본 34.1 등록만 사용해도 된다. 아래는 L0 관절 자료를 그대로 받는 전용 착용 도구.
// 새 몸을 만들지 않는다. 원본 얼굴·목·손의 인덱스와 텍스처를 공유한다.
function knitView(T,batch,style,row=0,original=false){
 const M=batch.models[style.base],tier=M?.tiers[0]
 if(!tier?.g)throw Error('먼저 prefetch '+style.base)
 const group=new T.Group(),idx=new T.InstancedBufferAttribute(new Float32Array([row]),1)
 const source=tier.g,attr=source.attributes,C=attr.aC.array,N=attr.aN.array,P=attr.aP.array,ii=source.index.array
 const old=tier.mesh.material[0],staff=G.STAFF6_DATA.models[style.base]
 let partCount=0,bodyCount=0
 const isGlove=style.articles.some(v=>v.key==='A07'||v.key==='A08'),isMale=style.sex==='남'
 function add(g,textured,key){
  const u={...M.u}
  let f=old.fragmentShader,vs=old.vertexShader
  // 손가방은 왼손 손잡이에서 아래로 늘어지고 손목을 돌려도 뒤집히지 않는다.
  if(textured&&!original&&style.articles.some(v=>/^G0[789]$/.test(v.key))){
   // 손잡이는 왼손에만 들어간다. 기존 몸에 있는 손가락 쥐기 값을 이 사람에게만 적용한다.
   vs=vs.replace('vec3 p=aP*','iE.w=max(iE.w,.96);vec3 p=aP*')
  }
  if(!textured)vs=vs.replace('N=normalize(N);P+=',`if(aM.a>.95){
   vec3 H=vec3(0.),D=vec3(0.);vec3 grip=vec3(.142,.712,.004);
   float rot=iB.w;
   vec2 off=vec2(-.027*iA.y,.008);
   grip.x=.169+(off.x*cos(rot)+off.y*sin(rot))/iA.y;
   grip.z=off.y*cos(rot)-off.x*sin(rot)-.004;
   bone(14,grip,n,1.,H,D);
   int r=int(iA.x+.5);vec3 X=vec3(texelFetch(bones,ivec2(0,r),0).x,0.,texelFetch(bones,ivec2(2,r),0).x);
   float len=max(.1,length(X));vec3 Y=vec3(0.,len,0.),Z=vec3(-X.z,0.,X.x);
   vec3 d1=p-vec3(.142,.712,.004);P=H+X*d1.x+Y*d1.y+Z*d1.z;N=X*n.x+Y*n.y+Z*n.z;
  } N=normalize(N);P+=`)
  if(!textured)f=f.replace('vM.z*li+vM.w','vM.z*li+min(.051,vM.w)').replace(/vec4 t=texture2D\(map,vT\.xy\);/,'vec4 t=vec4(1.);')
  // 원본 관절은 쓰기 금지. 손을 아래로 둔 중립 자세에서만 팔꿈치와 손목 간격을 줄인다.
  // 잡은 손가락·장갑·손잡이까지 같은 양으로 이동한다. 들거나 내민 팔은 원래 동작을 따른다.
  if(!original)vs=vs.replace('N=normalize(N);P+=',`
  {
   int side=0;int joint=int(aJ.x+.5);
   if(cls==2||cls==4)side=-1;
   else if(cls==3||cls==5)side=1;
   else if(joint==10||joint==11)side=-1;
   else if(joint==13||joint==14)side=1;
   if(side!=0){
    int ar=int(iA.x+.5);int j0=side<0?27:36;
    vec3 X=vec3(texelFetch(bones,ivec2(3,ar),0).x,texelFetch(bones,ivec2(4,ar),0).x,texelFetch(bones,ivec2(5,ar),0).x);
    vec3 A=vec3(texelFetch(bones,ivec2(j0,ar),0).w,texelFetch(bones,ivec2(j0+1,ar),0).w,texelFetch(bones,ivec2(j0+2,ar),0).w);
    vec3 W=vec3(texelFetch(bones,ivec2(j0+6,ar),0).w,texelFetch(bones,ivec2(j0+7,ar),0).w,texelFetch(bones,ivec2(j0+8,ar),0).w);
    float sz=max(.01,length(X));
    float hang=smoothstep(.444,.515,(A.y-W.y)/sz);
    float gap=dot(W-A,X)*float(side)/(sz*sz);
    float follow=1.-smoothstep(.105,.194,gap);
    float adj=clamp(gap-.037,0.,.046)*follow*hang;
    P-=float(side)*X*adj*(1.-smoothstep(.891,1.328,p.y));
   }
  }
  N=normalize(N);P+=`)
  const mat=new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:f,side:T.DoubleSide,defines:{NEAR:1,TWO:1},toneMapped:false})
  g.setAttribute('iR',idx);g.instanceCount=1
  const o=new T.Mesh(g,mat);o.frustumCulled=false;o.name=key;group.add(o)
 }
 const head=new T.InstancedBufferGeometry()
 for(let [n,v] of Object.entries(attr))if(n!=='iR')head.setAttribute(n,v)
 const index=[]
 for(let k=0;k<ii.length;k+=3){
  const v=ii[k],zone=(C[v*4+3]&127)/10|0,cls=N[v*4+3]
  if(original||zone===8||zone===1&&(cls===0||!isGlove)||!isMale&&zone===2)index.push(v,ii[k+1],ii[k+2])
 }
 head.setIndex(index);bodyCount=index.length/3
 add(head,true,'staff6/'+style.base)
 if(!original){
  const tone=staff.ref[1]||[.81,.56,.42],skin=pack(...tone.map(a=>255*pow(a,.455)))
  const cloth=assemble(style,{skin}),cnt=cloth.reduce((a,x)=>a+x.position.length/3,0)
  const L=new T.InstancedBufferGeometry(),I=[],ps=new Float32Array(cnt*3),deltas=new Float32Array(cnt*3),js=new Uint8Array(cnt*4),ws=new Float32Array(cnt*4)
  const normals=new Uint8Array(4*cnt),cols=new Uint8Array(4*cnt),mt=new Uint8Array(4*cnt)
  let offset=0
  for(const item of cloth){
   const {position:p,seat,normal,joint,weight,material,index:i,cls,color}=item
   let n=p.length/3
   js.set(joint,offset*4);ws.set(weight,offset*4)
   for(let j of i)I.push(offset+j)
   for(let j=0;j<n;j++){
    const o=4*(j+offset),l=j*3,O=(j+offset)*3
    for(let k=0;k<3;k++){ps[O+k]=p[l+k]*(16000/32767);deltas[O+k]=seat[l+k]*(16000/32767)}
    const x=normal[l],y=normal[l+1],z=normal[l+2],den=abs(x)+abs(y)+abs(z)||1
    let u=x/den,v=y/den
    if(z<0){const t=u;u=(1-abs(v))*Math.sign(t||1);v=(1-abs(t))*Math.sign(v||1)}
    normals[o]=round(127.5*(u+1));normals[o+1]=round(127.5*(v+1));normals[o+3]=cls[j]
    for(let k=0;k<3;k++)cols[o+k]=round(((color[j]>>(8*(2-k)))&255)*.927)
    cols[o+3]=70;mt[o]=material[j]===2?112:224;mt[o+1]=material[j]===2?122:0;mt[o+2]=220;mt[o+3]=/^wm34_G0[789]$/.test(item.id)?255:13
   }
   offset+=n
  }
  const set=(n,a,c,b=false)=>L.setAttribute(n,new T.BufferAttribute(a,c,b))
  set('aP',ps,3);set('aD',deltas,3);set('aT',new Uint16Array(cnt*2),2,true)
  set('aJ',js,4);set('aW',ws,4);set('aN',normals,4,true);set('aC',cols,4,true);set('aM',mt,4,true)
  L.setAttribute('position',L.attributes.aP);L.setIndex(I);partCount=I.length/3
  add(L,false,'wear34_M')
 }
 return {group,bodyCount,partCount,tri:bodyCount+partCount,setRow(i){idx.array[0]=i;idx.needsUpdate=true},dispose(){
   group.parent?.remove(group)
   for(const mesh of group.children){
    if(mesh.geometry===head)for(let n in attr)if(n!=='iR')head.deleteAttribute(n)
    mesh.geometry.dispose();mesh.material.dispose()
   }
 }}
}
extra.view=knitView
G.ANS_WEAR34_M={version:34,revision:2,capProfile,inventory,lookup,generate,meta,toParts,season:()=>W.season(),...extra}
})(typeof window==='undefined'?globalThis:window)
