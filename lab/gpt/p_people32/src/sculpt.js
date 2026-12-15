// Standalone, single-reference sculpt. This file cannot access a gallery.
// Local units in mm, +Z toward the viewer, eye line y=64, same as staffHead.
function sculptOne(source,points,mask=false,lod=0,serial=0){
 const clamp=(x,a,b)=>max(a,min(b,x)),A=points.left,B=points.right,dx=B[0]-A[0],dy=B[1]-A[1]
 const dist=Math.hypot(dx,dy),angle=atan2(dy,dx),cs=cos(angle),sn=sin(angle),k=64/dist,px=(A[0]+B[0])/2,py=(A[1]+B[1])/2
 if(dx<6||abs(angle)>.55)throw Error('왼눈과 오른눈을 화면 왼쪽부터 지정해 주세요.')
 const m={}
 for(let [name,p] of Object.entries(points))if(Array.isArray(p))m[name]=[k*((p[0]-px)*cs+(p[1]-py)*sn),k*((p[1]-py)*cs-(p[0]-px)*sn)]
 const top=m.top[1],chin=m.chin[1],hairline=m.hairline[1],part=m.part[0],half=(m.templeR[0]-m.templeL[0])*.5
 if(chin<68||chin>155||top> -69||top< -210||half<46||half>105||hairline<top+1||hairline>0||m.nose[1]<7||m.nose[1]>=m.mouth[1]||m.mouth[1]>chin-9)
  throw Error('점 위치를 확인하세요. 정수리부터 턱끝까지 보이는 정면 그림이 좋습니다.')
 const work=document.createElement('canvas');work.width=768;work.height=1120
 const c=work.getContext('2d',{willReadFrequently:true})
 c.fillStyle='#fff';c.fillRect(0,0,768,1120)
 c.translate(384,640);c.scale(k*3,k*3);c.rotate(-angle);c.translate(-px,-py);c.drawImage(source,0,0)
 const data=c.getImageData(0,0,768,1120).data
 const ix=(x,y)=>(clamp(Math.round(640+3*y),0,1119)*768+clamp(Math.round(384+3*x),0,767))*4
 const value=i=>.228*data[i]+.682*data[i+1]+.09*data[i+2],luma=(x,y)=>value(ix(x,y))
 function sample(x,y,r){
   let sum=[0,0,0],n=0
   for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){let off=ix(x+a,y+b);for(let j=0;j<3;j++)sum[j]+=data[off+j];n++}
   return sum.map(q=>q/n)
 }
 const rgb=v=>Math.round(v[0])*65536+Math.round(v[1])*256+Math.round(v[2])
 const skin=sample(0,-15,5)
 // A single bright letter or metallic ornament must not tint the whole back.
 const swatches=[]
 for(let r=.21;r<=.73;r+=.1)for(let s=-.59;s<.61;s+=.085)swatches.push(sample(s*half,mix(top,hairline,r),2))
 const hair=[0,1,2].map(i=>swatches.map(c=>c[i]).sort((a,b)=>a-b)[Math.floor(swatches.length*.435)])
 // For the receding hairline, sample only silver hairs above the temples.
 if(serial===16){
  const grey=[]
  for(let y=top+9;y< -12;y++)for(let x=-84;x<84;x++){
   const i=ix(x,y),r=data[i],g=data[i+1],b=data[i+2]
   if(r>99&&r<232&&abs(r-b)<24&&abs(r-g)<18)grey.push([r,g,b])
  }
  if(grey.length)for(let i=0;i<3;i++)hair[i]=grey.map(c=>c[i]).sort((a,b)=>a-b)[Math.floor(.69*grey.length)]
 }
 const lumSkin=luma(0,-18),lumHair=.228*hair[0]+.682*hair[1]+.09*hair[2]
 const center=(m.templeR[0]+m.templeL[0])/2
 const h=chin-top,n=[96,40,16][lod],slices=[92,36,16][lod],raw=[],curve=[]
 // Calibrated front, nape and crown depth. The back is unobserved.
 const profile=[[-1,.004,-3,-3],[-.97,.31,36,-43],[-.89,.65,63,-71],[-.74,.94,86,-91],[-.55,1.11,100,-99],[-.33,1.14,101,-99],[-.19,1.1,100,-92],[-.08,1.04,97,-86],[0,1,95,-80],[.14,.99,97,-74],[.3,.952,96,-65],[.48,.87,94,-51],[.58,.81,94,-40],[.7,.71,90,-22],[.81,.55,86,0],[.91,.37,83,22],[.971,.20,81,46],[1,0,69,69]]
 const at=v=>top+h*(.5-.5*cos(PI*v))
 for(let row=0;row<=slices;row++){
  const y=at(row/slices),q=y/(y<0?-top:chin),[,rw,f,b]=section(profile,q)
  const base=half*rw,xc=mix(center,m.chin[0],smooth(.14,.94,q))+clamp(m.top[0]-center,-14,14)*smooth(-.62,-1,q)
  const widths=[-1,1].map(sign=>{
   // Find the line from the same illustration. Exclude the ear and neck.
   let best=base,weight=0
   const seekTop=q<-.12,seekJaw=q>.08&&q<.983,span=seekTop?21:13
   if(seekTop||seekJaw)for(let d=max(1,base-span);d<=base+span;d+=.5){
    const x=xc+sign*d,v=luma(x,y),outside=luma(x+sign*2.4,y),inside=luma(x-sign*2,y)
    const e=seekTop?(outside-v)*smooth(205,243,outside):(inside-v)*smooth(125,186,inside)
    const score=e-abs(base-d)*(seekTop?3.2:4.9)
    if(score>weight){best=d;weight=score}
   }
   const a=seekTop?smooth(-.07,-.31,q)*smooth(-1,-.974,q):smooth(.08,.24,q)*smooth(.94,.715,q)
   return mix(base,best-(seekTop?1.1:0),a*.94*smooth(16,92,weight))
  })
  raw.push([y,(widths[0]+widths[1])/2,f,b,xc+(widths[1]-widths[0])/2])
 }
 for(let j=0;j<=slices;j++)curve.push(raw[j].map((v,i)=>i>0?(!j||j===slices?(i===1?0:v):(.24*raw[j-1][i]+.52*v+.24*raw[j+1][i])):v))
 // A light contour fairing passes over the nape and crown, without moving registered landmarks.
 for(let r=0;r<4;r++){
   const q=curve.map(u=>[...u])
   for(let j=1;j<slices;j++)for(let i=1;i<=4;i++){
     const w=i===3?.31:i===2?.18:mix(.25,.12,smooth(-6,22,q[j][0]))
     curve[j][i]=mix(q[j][i],(q[j-1][i]+q[j+1][i])*.5,w)
   }
 }
 function hairWeight(a,y){
   let g=abs(a)
   const t=clamp((g-.65)/.91,0,1)
   const hem=mix(hairline+.27*(part*sin(a)),1,Math.pow(t,.8))+smooth(1.43,2.83,g)*47 - 5.2*bell(g-1.8,.23)+1.1*sin(18*a)
   return smooth(hem+3,hem-2,y)
 }
 const atlas=texture([1024,384,128][lod],[768,288,96][lod],(ctx,W,H)=>{
  const im=ctx.createImageData(W,H),d=im.data
  for(let j=0;j<H;j++){
   const v=(j+.5)/H,e=v*slices,j0=Math.floor(e),j1=min(j0+1,slices)
   const [y,r,f,b,xc]=curve[j0].map((q,i)=>mix(q,curve[j1][i],e-j0))
   for(let i=0;i<W;i++){
    const a=((i+.5)/W-.5)*tau,g=abs(a),x=xc+r*sin(a),h0=hairWeight(a,y),off=(j*W+i)*4
    const wi=ix(x,y),lum=value(wi)
    let keep=1-smooth(.99,1.69,g)
    keep*=1-smooth(chin-10,chin-.5,y)
    if(g>.74||y<hairline-12)keep*=1-smooth(239,252,lum)*smooth(0,.91,h0+smooth(.78,1.17,g))
    keep*=smooth(top,top+3,y)
    // Feather off oblique projection before source jaw shadows stretch across the ear.
    const edge=smooth(.65,1.26,g)*smooth(-12,25,y)
    const behind=smooth(1.19,2.0,g)
    keep*=1-.94*edge
    if(y>0&&lum<lumSkin*.75)keep*=1-smooth(.72,1.18,g)*smooth(5,42,y)
    const wave=sin(a)*.46*sin(4.5*v-.32)+.18*(part/32)*sin(5*v)
    const t0=a+wave,stroke=sin(32*t0+1.32*sin(9*t0))+.49*sin(63*t0+2*cos(11*t0))+.33*cos(125*t0)
    const glint=bell(v-.28-.065*cos(3*a+v),.081)+.36*bell(v-.46-.061*cos(3*a),.042)
    const streak=lumHair>185?.97+.01*stroke:.81+.2*glint+.053*stroke+.034*cos(9*t0)+.09*bell(v-.34,.18)
    if(y<hairline-3&&lum>lumHair+117)keep*=1-smooth(lumHair+104,lumHair+155,lum)
    if(y<hairline&&g>1.04&&lum>lumHair+96)keep*=1-smooth(1.04,1.42,g)
    const sideShade=1-.075*behind-.076*bell(g-1.51,.18)*bell(y-22,25)
    
    for(let l=0;l<3;l++){
     const back=mix(skin[l]*sideShade,hair[l]*streak,h0)
     d[off+l]=mix(back,data[wi+l],keep)
    }
    d[off+3]=255
   }
  }
  ctx.putImageData(im,0,0)
 })
 atlas.name='One source • registered albedo';atlas.anisotropy=2
 const group3=group(null,'ANs · portrait'),nose=m.nose,mouth=m.mouth
 // Preserve subtle nasal tip width and cheek proportions for similar portraits.
 const nasalSpan=(()=>{
   let w=0
   for(const side of [-1,1]){
    let offset=10,best=-Infinity
    for(let u=5;u<19;u++){
     const x=nose[0]+u*side,y=nose[1]+1
     const score=(luma(x,y-4)+luma(x,y+5))*.5-luma(x,y)-.43*(u-11)**2
     if(score>best){offset=u;best=score}
    }
    w+=offset
   }
   return clamp(w/22,.78,1.22)
 })()
 const depthFactor=clamp(1+.14*(nasalSpan-1)+.10*(nose[1]/40-1),.93,1.09)
 const body=grid(group3,mat(0xffffff,.93,0,{map:atlas,emissiveMap:atlas,emissive:0xffffff,emissiveIntensity:.2}),n,slices,(u,v,j)=>{
  const a=(u-.5)*tau,t=cos(a),[y,r,f,b,xc]=curve[j],x=xc+r*sin(a),ax=abs(x),N=x-nose[0],M=x-mouth[0]
  const area=smooth(.05,.65,t)
  const relief=-4.3*bell(ax-32,16)*bell(y,10)+2.1*bell(ax-32,24)*bell(y+15,10)+
    4.7*bell(ax-40,17)*bell(y-23,18)+
    (mask?7:13.5)*depthFactor*bell(N,9.8*nasalSpan)*bell(y-nose[1]+11,25)+(mask?2:9)*depthFactor*bell(N,11.8*nasalSpan)*bell(y-nose[1],9)+
    3.5*bell(abs(N)-10*nasalSpan,5.4)*bell(y-nose[1]-4,4)+
    (mask?0:1)*(3.6*bell(M,19)*bell(y-mouth[1]+3,3.8)+3.8*bell(M,17)*bell(y-mouth[1]-5,3.4)-2.4*bell(M,14)*bell(y-mouth[1]-13,4))
  let z=mix(b,f,(1+t)*.5)+area*relief
  // Relief at the actual fringe. No accessory, eyes or replacement features.
  const h0=hairWeight(a,y),hairmask=smooth(lumSkin*.79,min(lumSkin*.71,lumHair+12),luma(x,y))
  const crown=mix(h0,hairmask,smooth(0,.63,t)*smooth(5,-24,y)*smooth(207,141,lumHair))
  z+=crown*(4-1.8*bell(x-part,4))*t*smooth(top,top+20,y)
  const wave=sin(a)*.46*sin(4.5*v-.32)+.18*(part/32)*sin(5*v)
  const t0=a+wave
  const backLift=(.87*sin(14*t0-.7*cos(7*t0))+.41*sin(32*t0+1.32*sin(9*t0)))*smooth(.95,1.55,abs(a))*smooth(0,.19,v)*h0
  return [x+sin(a)*backLift,64-y,z+t*backLift,u,1-v]
 },false,false,'Face · scalp')
 const geoHead=body.geometry
 // At each pole one of the two tessellation triangles collapses.
 const filtered=[]
 for(let i=0;i<geoHead.index.count;i+=3){
   const a=geoHead.index.array.slice(i,i+3)
   if(a.filter(q=>q<=n).length<2&&a.filter(q=>q>=slices*(n+1)).length<2)filtered.push(...a)
 }
 geoHead.setIndex(filtered)
 const no=geoHead.attributes.normal
 for(let j=0;j<=slices;j++){
  const z=j*(n+1),s=V().fromBufferAttribute(no,z).add(V().fromBufferAttribute(no,z+n)).normalize()
  for(let w of [z,z+n])no.setXYZ(w,s.x,s.y,s.z)
 }
 const vp=geoHead.attributes.position
 for(let i=0;i<=n;i++)for(const idx of [i,slices*(n+1)+i]){
  const row=idx<=n?0:slices
  const [y,,f,b,x]=curve[row]
  vp.setXYZ(idx,x,64-y,(b+f)*.5)
 }
 for(let i=0;i<=n;i++){no.setXYZ(i,0,1,0);no.setXYZ(slices*(n+1)+i,0,-1,0)}
 // The ear helper uses y in the original coordinate convention. The
 // unified scalp has no separate loose locks to tuck.
 const earTop=64+clamp(-hairline*.246,15,22)
 const earHeight=clamp(earTop-(64-nose[1]),53,65)
 const e=addOriginalAuricles(group3,{skin:rgb(skin),earTop,earHeight},lod,curve.map(r=>[r[0]+232,r[1]]),'source')
 e.position.x=center
 group3.userData={earHeight,earTop,nasalSpan,depthFactor,skin:rgb(skin),lod,unit:'mm',eyeLine:64,interpupil:64,top:64-top,bottom:64-chin}
 if(serial)hair42(group3,serial,lod,{hair,half,top,chin,hairline,part,curve,work})
 return group3
}

