// A continuous nape and side silhouette for each long-haired drawing.
// Sizes below are measured in the local head frame, not linked to a face library.
// Each vertex uses the current portrait's own sampled colour.
function hair42(group3,serial,lod,{hair,half,top,chin,hairline,part,curve,work}){
 const id=Number(serial)
 const config={
  1:[99,234,1.0,0], 3:[116,95,8.4,2], 5:[102,117,1.6,1],7:[0,162,0,3],
  10:[0,216,0,3],12:[111,81,7.2,2],13:[104,247,6.0,4],15:[0,144,0,3],
  19:[103,106,2.8,1],22:[108,160,3.7,1],24:[0,102,0,3],25:[109,122,1.7,1],
  27:[95,214,1.2,0],32:[106,77,7.0,2]
 }[id]
 if(!config)return
 const [width,length,wave,kind]=config,permed=kind===2,loose=kind===4,short=kind===1
 const choices=(a,b,c)=>[a,b,c][lod],p=[],ix=[],colors=[]
 const tone=col((hair[0]<<16)|(hair[1]<<8)|hair[2])
 const lightHair=hair[0]>138
 const put=(x,y,z,k)=>{
  const scale=lightHair?.94+.8*(k-.9):.2+1.28*k
  p.push(x,64-y,z);colors.push(tone.r*scale,tone.g*scale,tone.b*scale)
 }
 function join(a,b,c,d){ix.push(a,b,c,c,b,d)}
 function lock(path,k=1,freq=1,N=choices(16,9,4),M=choices(8,5,4)){
  const t0=p.length/3
  const chain=new T.CatmullRomCurve3(path.map(r=>V(r[0],r[1],r[2])),false,'catmullrom',.46)
  const widths=new T.CatmullRomCurve3(path.map((r,j)=>V(r[3],r[4]??r[3],j)),false,'catmullrom',.46)
  for(let j=0;j<=N;j++){
   const t=j/N,q=chain.getPoint(t),r=widths.getPoint(t)
   for(let i=0;i<M;i++){
    const a=i*tau/M,shade=.86+.16*cos(a*2+t*1.6)+.11*sin(3*a+freq*t)+.23*bell(t-.43,.15)-.15*smooth(.65,1,t)
    put(q.x+sin(a)*max(.02,r.x),q.y,q.z+cos(a)*max(.02,r.y),k*shade)
    if(j<N){const b=t0+j*M+i,c=t0+j*M+(i+1)%M;join(b,b+M,c,c+M)}
   }
  }
  for(let j=1;j<M-1;j++){
   const b=t0+N*M
   ix.push(t0,t0+j,t0+j+1,b,b+j+1,b+j)
  }
 }
 if(kind===3){
  const high=id===10
  const z=high?-96:-75,off0=id===24?74:id===15?58:77
  function tail(i,r,k,core){
   const u=i*2.4,dr=cos(u)*18,dz=sin(u)*12
   const width=core?1:.44
   const xyz=high?
     [[-9,-121,-55,.15],[2,-108,-97,31],[0,-76,-118,36],[5,-18,-122,35],[7,50,-130,33],[12,114,-136,33],[18,162,-147,28],[17,196,-153,19],[3,213,-148,.1]]:
     [[6,14,-41,.2],[10,26,-70,16],[21,47,-85,25],[30,63,-93,29],[45,75,-95,27],[55,91,-99,24],[58,106,-96,19],[56,115,-91,12],[46,122,-85,.3]]
   const pts=xyz.map(([x,y,z,sz],j)=>{
    const u2=j/(xyz.length-1)
    const offset=core?0:sin(u2*2.37)*1.14
    const sy=high?y:(y-14)*(length-14)/108+14
    return [x+offset*(dr+4*sin(i+j)),sy+offset*6*cos(i*7),z+offset*(dz+3.1*sin(j*.9+u)),sz*width,sz*width*(high?.83:.8)]
   })
   lock(pts,k,r,high?choices(23,11,6):choices(18,9,5),core?choices(20,12,7):choices(7,5,3))
  }
  tail(0,3,1,true)
  if(high)lock([[0,-139,-38,3],[1,-121,-55,35,37],[0,-96,-59,39,39],[0,-67,-60,10,10]],.97,2,choices(13,7,4),choices(22,12,7))
  if(lod<2){
   for(let s of [-1,1]){
    const turn=id===15?1.66:id===24?.52:1
    lock([[s*59,-62,47,.4],[s*(half+2),-31,34,3.1,4],[s*(half-1),4,32,2.4,3],[s*(half-5),34,27,1.9,2],[s*(half+turn),56,32,.83],[s*(half+turn*11),68,34,.16]],.94,2)
    if(lod===0)lock([[s*58,-56,53,.6],[s*74,-29,33,1],[s*83,-24,13,.46],[s*78,-8,-6,.07]],.87,3,10,5)
   }
   for(let i=0;i<choices(7,3);i++)tail(i,3+.6*i,.76+.29*abs(cos(i)),false)
  }
 }else{
  const S=choices(72,30,14),H=choices(permed?31:26,14,6),W=S+1
  const rail=(s,v)=>{
   const b=abs(s),f=b*b,sg=s<0?-1:1
   const ebb=permed?(17+8*sin(s*9.3)):(loose?8:5)
   const root=top*.72,tip=length+5*cos(16*s+id)+2.4*sin(s*35)+ebb*(.6-f)
   const y0=mix(root,tip,v),yr=mix(root,tip,v+.09*(1-v)*f)
   const t=smooth(root,-12,yr),u=smooth(3,tip,yr)
   const temporal=sin(yr*(permed?.072:loose?.046:.022)+s*7.3+id*.7)
   const curl=wave*(.78*temporal+.34*sin(yr*.039-4*s+id))*t
   const end=short||permed?pow(u,3):0
   const cap=section(curve,yr)
   let r=mix(cap[1]-9,width-(permed?13:6)+curl,t)-end*(permed?30:short?27:0)
   r+=loose?u*7:kind===0?u*9:0
   const alpha=s*(mix(1.38,permed?1.61:short?1.43:1.36,t)+u*(permed?.34:short?.55:.27))
   const a=alpha+.06*sin(v*5+alpha*3+id)*t
   const flow=s*16+sin(6.4*v+3*s)*.78+(permed?2.1:1)*sin(s*7+v*8+id)*.28
   const fold=(2.3*cos(flow*PI)+1.7*sin(1.9*flow*PI+.4))*(permed?1.5:.67)*t
   const z0=mix(-13,-19,t)-(permed?0:short?0:46)*smooth(42,186,yr)+u*(short?16:0)
   const depth=mix(-cap[3]-21,89+curl+fold,t)-end*18
   const z=z0-depth*cos(a)
   const x=sin(a)*(r+fold)+cap[4]*(1-u)
   const shine=bell(v-.49-.115*sin(a*3+.7),.119)
   const shade=.77+.18*cos(flow*PI)+.14*cos(1.7*flow*PI-.29)+.43*shine+.13*sin(8*s-1.7*v)-.20*pow(v,8)
   return [x,yr,z,shade]
  }
  for(let i=0;i<=H;i++)for(let j=0;j<=S;j++){
   const r=rail(2*j/S-1,i/H)
   put(...r)
   if(i<H&&j<S){
    const a=j+W*i;join(a,a+1,a+W,a+W+1)
   }
  }
  const base=p.length/3
  const endpoints=[]
  for(let i=0;i<=H;i++)endpoints.push(i*W)
  for(let j=1;j<=S;j++)endpoints.push(H*W+j)
  for(let i=H-1;i>=0;i--)endpoints.push(i*W+S)
  for(let j=S-1;j>0;j--)endpoints.push(j)
  for(let i=0;i<endpoints.length;i++){
   const prev=endpoints[i],k=prev*3
   put(p[k]*.72,64-p[k+1]-(prev>=H*W?6:0),p[k+2]*.78,.54)
   const next=(i+1)%endpoints.length
   join(prev,endpoints[next],base+i,base+next)
  }
  if(!lod){
   const bands=permed?21:17
   for(let n=0;n<bands;n++){
    const s0=(n+.5)*1.94/bands-.97
    const dir=s0<0?-1:1
    const pts=[],phase=id+n*1.33
    for(let j=0;j<=10;j++){
     const v=j/10
     const t=sin(PI*v)
     const s=s0+t*(permed?.052:.022)*sin((permed?11:5)*v+phase)
     let [x,y,z]=rail(s,.112+.861*v)
     const r=1.1+2.4*t+(permed?3.2*t:0)
     const a=1.68*s
     const lift=1.5+.72*sin(v*12+phase)
     pts.push([x+sin(a)*lift,y+v*v*7*sin(phase),z-cos(a)*lift,j===0||j===10?.1:r,j===0||j===10?.1:r])
    }
    lock(pts,.78+.54*abs(sin(phase)),3.2,permed?20:14,5)
   }
  }
  if(lod<2)for(let s of [-1,1]){
   if(permed){
    const f=id===32?1.4:1
    for(let k=0;k<(lod===0?5:3);k++){
     const t=k/(lod===0?4:2),off=k*2.6+id*.37+s*.4
     const r=1.07*sin(t*PI)*9+6
     let pts=[]
     for(let i=0;i<=8;i++){
      const a=i/8,y=mix(-98,72-5*(id!==3)+5*sin(off),a),amp=sin(a*PI)
      const x=mix(61,87,a)+amp*(18-12*t+10*sin(a*14+off))-9*pow(a,5)
      const z=22-90*t+13*sin(a*13+off+1)
      pts.push([s*x,y,z,.21+r*pow(amp,.64),.2+(r+3)*pow(amp,.61)])
     }
     lock(pts,1.04+.28*sin(off),6,choices(25,12),choices(8,6))
     if(lod===0){
      const coil=pts.map(([x,y,z,w,h],j)=>[x+s*(8+3*sin(j*1.7)),y-2,z+3.8*s,w*.25,h*.3])
      lock(coil,1.04+.32*cos(off),9,21,5)
      const fly=pts.map(([x,y,z,w,h],j)=>[x+s*(14+7*cos(j*1.53+1)),y+4,z+6,w*.094,h*.1])
      lock(fly,.87+.24*sin(off),4,21,4)
     }
    }
   }else{
    const ext=loose&&s<0,cut=short?length:ext?275:length
    const path=[[s*48,-84,29,.3],[s*71,-48,29,8,10],[s*81,-5,11,9,9],
      [s*84,37,short?9:17,12,16],[s*82,86,short?24:11,14,15],
      [s*(short?72:101),cut-10,short?8:-41,6,8],[s*(short?62:107),cut+3,short?2:-57,.2,.2]]
    if(ext)path.splice(1,6,[-70,-35,47,10,10],[-91,10,7,19,22],[-97,47,13,21,22],[-88,84,28,28,26],[-102,127,40,30,25],[-92,170,64,31,21],[-110,207,91,26,22],[-113,240,99,17,18],[-98,268,105,.15])
    if(kind===0||loose&&!ext){
     for(let i=2;i<=4;i++){path[i][2]-=29;path[i][3]*=.64;path[i][4]*=.79}
    }
    for(let i=0;i<(ext?4:3);i++){
     const r=path.map(([x,y,z,w,h],j)=>[x+s*(i-1)*5+sin(j*.96+i*1.6)*(ext?11:3),y+(j>0?i*2:0),z+9*i-8,w*(ext?.7:.85),(h??w)*(ext?.73:.89)])
     if(lod===0){
      const fly=r.map(([x,y,z,w,h],j)=>[x+s*(i?5:16)+4*sin(j*1.2+id),y+1,z+9,w*(i?.22:.09),h*(i?.22:.09)])
      lock(fly,.95+.14*i,2,23,5)
     }
     lock(r,1.05-i*.09,5,choices(29,12),choices(9,5))
    }
   }
  }
 }
 if(!ix.length)return
 const out=add(group3,geo(p,ix,null,colors),mat(0xffffff,.84,0,{vertexColors:true,side:T.DoubleSide}),'Portrait hair '+id)
 out.userData.source=id
 return out
}


