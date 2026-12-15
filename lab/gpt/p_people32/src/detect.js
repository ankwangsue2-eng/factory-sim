/*
 * Locate one illustrated portrait in this image only. No training data,
 * gallery, face embedding, network requests or identity lookup.
 * All returned coordinates are original pixels measured from top left.
 * Assumes an upright, substantially front-facing adult.
 */
function detectOriginal(img) {
  const W=img.naturalWidth||img.width,H=img.naturalHeight||img.height
  if(!(W>0&&H>0))throw Error('원화를 다 읽은 뒤 다시 실행해 주세요.')
  const src=document.createElement('canvas')
  const scale=Math.min(840/Math.max(W,H),1.45)
  const w=src.width=Math.max(1,Math.round(W*scale)),h=src.height=Math.max(1,Math.round(H*scale))
  const ctx=src.getContext('2d',{willReadFrequently:true})
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h)
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,w,h)
  const pixels=ctx.getImageData(0,0,w,h).data
  const {min,max,abs,round,sqrt,exp,floor}=Math
  const clamp=(x,lo=0,hi=1)=>min(hi,max(lo,x))
  const grey=new Float32Array(w*h),warm=new Float32Array(w*h),red=new Float32Array(w*h)
  const stride=w+1,lum=new Float64Array(stride*(h+1)),tone=new Float64Array(stride*(h+1))
  for(let y=0;y<h;y++){
   let accum=0,chroma=0
   for(let x=0;x<w;x++){
    const j=y*w+x,n=j*4,r=pixels[n],g=pixels[n+1],b=pixels[n+2],k=(y+1)*stride+x+1
    const l=grey[j]=.265*r+.645*g+.09*b
    red[j]=r-g-.35*(g-b)
    const s=warm[j]=clamp((r-b-4)/24)*clamp((r-g-2)/12)*clamp((l-38)/82)
    accum+=l;chroma+=s;lum[k]=lum[k-stride]+accum;tone[k]=tone[k-stride]+chroma
   }
  }
  function avg(tab,x,y,dx,dy){
   let l=clamp(round(x-dx),0,w-1),r=clamp(round(x+dx)+1,1,w)
   let t=clamp(round(y-dy),0,h-1),b=clamp(round(y+dy)+1,1,h)
   return (tab[t*stride+l]+tab[b*stride+r]-tab[t*stride+r]-tab[b*stride+l])/((r-l)*(b-t))
  }
  // Coarse-to-fine bilateral search. Test for dark circular centres bordered
  // by brighter eye whites and surrounded by a warm complexion.
  const lim=Math.min(w/2.05,h/2.32),start=Math.max(6,Math.min(13,lim*.15))
  let best=null,second=null
  for(let d=start;d<=lim;d*=1.16){
   let step=max(1,round(d*.045)),r=.054*d,clusters=new Map()
   for(let y=round(.4*d);y<h-.65*d;y+=step){
    for(let x=round(.3*d);x<w-.3*d;x+=step){
     if(grey[y*w+x]>146)continue
     let center=avg(lum,x,y,r,r)
     if(center>149)continue
     let whitesL=avg(lum,x-.151*d,y,r*.89,r*.87),whitesR=avg(lum,x+.151*d,y,r*.89,r*.87)
     let bright=min(whitesL,whitesR),iris=(whitesL+whitesR)*.5-center
     if(iris<30||bright-center<4)continue
     let bot=avg(lum,x,y+.15*d,.10*d,r*1.12)
     if(bot-center<25)continue
     let top=avg(lum,x,y-.15*d,.10*d,r)
     let cheek=avg(tone,x,y+.25*d,.26*d,.12*d)
     let brow=avg(lum,x,y-.32*d,.18*d,r)
     let v=.54*iris+.38*(bright-center)+.22*(bot-center)+.14*(top-center)+.11*clamp(top-brow,-100,110)+.32*(cheek*100)
     let k=floor(y/(.19*d))*10000+floor(x/(.19*d))
     if(!clusters.has(k)||clusters.get(k).v<v)clusters.set(k,{v,x,y})
    }
   }
   let q=Array.from(clusters.values()).sort((a,b)=>b.v-a.v).slice(0,92)
   for(let a of q)for(let b of q){
    const dx=b.x-a.x,dy=b.y-a.y
    if(dx<d*.88||dx>d*1.14||abs(dy)>d*.20)continue
    let cx=(a.x+b.x)/2,cy=(a.y+b.y)/2
    let L=(x,y,rx=.075,ry=.075)=>avg(lum,cx+x*dx-y*dy,cy+y*dx+x*dy,dx*rx,dx*ry)
    let s=avg(tone,cx,cy+.14*dx,.76*dx,.35*dx)
    let nose=L(0,.075,.13,.18)
    let brow=.5*(L(-.5,-.30,.18,.067)+L(.5,-.30,.18,.067))
    let cheek=.5*(L(-.55,.37,.17,.12)+L(.55,.37,.17,.12))
    let mouth=255
    for(let j=0;j<6;j++)mouth=min(mouth,L(0,.84+j*.067,.25,.038))
    let shade=.55*cheek+.45*nose
    let v=(a.v+b.v)*.5-.18*abs(a.v-b.v)+s*49+.16*(shade-brow)+.15*clamp(shade-mouth,-35,120)+.17*(shade-120)
    // Cheeks below and brow ridges above must belong to the same face.
    const skinAbove=avg(tone,cx,cy-.20*dx,.75*dx,.25*dx)
    const upperLight=.5*(L(-.5,-.16,.13,.035)+L(.5,-.16,.13,.035))
    const browInk=[-1,1].map(d=>{
     let ink=255
     for(let j=0;j<5;j++)ink=min(ink,L(d*.5,-.236-.053*j,.155,.038))
     return ink
    })
    const browStrength=clamp(upperLight-max(browInk[0],browInk[1]),-66,102)
    v+=.17*browStrength+.077*(upperLight-130)+.08*(nose-165)+42*(skinAbove-.8)
    // A smiling mouth may have a very dark spot at either end. Check
    // the bridge stripe joining the two candidate eye sockets and the
    // horizontal brow gradient, not only the darkest point in each socket.
    let bridge=L(0,0,.12,.041)
    v+=.17*clamp(cheek-brow,-52,86)+.23*clamp(bridge-nose,-87,38)
    v-=24*abs(dy/dx)+8*abs(1-dx/d)+35*abs(cx/w-.5)+32*max(0,cy/h-.61)
    if(!best||best.v<v){
     if(!best||Math.hypot(cx-best.cx,cy-best.cy)>.29*dx)second=best
     best={v,cx,cy,a,b,d:dx,s}
    }else if((!second||second.v<v)&&Math.hypot(cx-best.cx,cy-best.cy)>.29*dx)second={v,cx,cy}
   }
  }
  if(!best)best={v:0,d:min(w*.22,h*.2),cx:w*.5,cy:h*.41,s:0}
  function pupil(q){
   const d=best.d
   let px=0,py=0,weight=0
   const cut=clamp(avg(lum,q.x,q.y,.175*d,.155*d)-18,60,147)
   for(let y=max(0,round(q.y-d*.10));y<=min(h-1,round(q.y+d*.115));y++){
    for(let x=max(0,round(q.x-d*.11));x<=min(w-1,round(q.x+d*.11));x++){
     const dist=((x-q.x)**2+(y-q.y)**2)/(.119*d)**2
     let wgt=max(0,1-dist)*max(0,cut-grey[y*w+x])
     weight+=wgt;px+=wgt*x;py+=wgt*y
    }
   }
   return weight?[px/weight,py/weight]:[q.x,q.y]
  }
  const l=best.a?pupil(best.a):[best.cx-best.d*.5,best.cy],r=best.b?pupil(best.b):[best.cx+best.d*.5,best.cy]
  const cx=(l[0]+r[0])/2,cy=(l[1]+r[1])/2,dx=r[0]-l[0],dy=r[1]-l[1],ipd=Math.hypot(dx,dy)
  const coord=(x,y)=>[cx+x*dx-y*dy,cy+x*dy+y*dx]
  const A=(x,y,rx=.035,ry=.035,tab=lum)=>avg(tab,cx+x*dx-y*dy,cy+x*dy+y*dx,rx*ipd,ry*ipd)
  const pix=(x,y,tab=grey)=>tab[clamp(round(cy+x*dy+y*dx),0,h-1)*w+clamp(round(cx+x*dx-y*dy),0,w-1)]
  function seek(a,b,score,step=.0125){
   let bestX=(a+b)/2,m=-Infinity
   for(let x=a;x<=b;x+=step){let s=score(x);if(s>m){m=s;bestX=x}}
   return bestX
  }
  function peak(y,x=0,span=.115,height=.023,space=.07){
   return .5*(A(x,y-space,span,height)+A(x,y+space,span,height))-A(x,y,span,height)
  }
  function temple(s){
   return seek(.78,1.31,x=>{
    const inside=A((x-.075)*s,.04,.044,.15)
    const edge=A(x*s,.04,.026,.155)
    const out=A((x+.06)*s,.04,.034,.155)
    return (inside-edge)*.58+(inside-out)*.42+23*A((x-.095)*s,.04,.071,.166,tone)-120*(x-1.015)**2
   })
  }
  const left=temple(-1),right=temple(1)
  const n=seek(.49,.78,y=>peak(y,-.133,.056,.021)*.5+peak(y,.133,.056,.021)*.5-315*(y-.65)**2)
  const mouthY=seek(max(n+.17,.785),1.22,y=>{
   const outline=peak(y,-.28,.065,.023,.09)+peak(y,.28,.065,.023,.09)
   let warm=0
   for(let x=-.24;x<=.24;x+=.04)warm+=pix(x,y,red)*.019
   return .54*peak(y,0,.19,.025,.10)+.23*outline+warm-350*(y-1.01)**2
  })
  const centerX=seek(-.113,.113,x=>A(x-.32,mouthY,.10,.11)*-.35-A(x+.32,mouthY,.10,.11)*.35-1200*x*x)
  const noseX=seek(-.099,.099,x=>A(x,n-.082,.054,.056)-1550*x*x)
  const chin=seek(max(1.29,mouthY+.40),min(1.985,mouthY+.92),y=>peak(y,0,.116,.022,.079)+.25*(A(0,y-.07,.14,.04)-A(0,y+.10,.14,.04))-220*(y-1.65)**2)
  const hairline=seek(-1.53,-.59,y=>{
   const outer=A(0,y-.083,.11,.055),inner=A(0,y+.085,.11,.055)
   return .8*(inner-outer)+.29*(A(0,y+.05,.09,.02)-A(0,y,.09,.02))+35*A(0,y+.098,.11,.095,tone)-83*(y+1.115)**2
  })
  const top=seek(-2.57,min(-1.47,hairline-.25),y=>{
   const before=A(0,y-.10,.26,.035),edge=A(0,y+.044,.26,.037)
   return max(before-edge,edge-before)*.93+peak(y+.035,0,.165,.024,.10)*.33-110*(y+2.01)**2
  })
  let part=seek(-.79,.79,x=>{
   let Y=hairline-.055
   let spot=A(x,Y,.028,.09)
   return spot-.5*(A(x-.081,Y,.03,.095)+A(x+.081,Y,.03,.095))-29*abs(x)
  })
  if(abs(part)<.043)part=0
  const partY=seek(hairline-.28,hairline+.18,y=>A(part,y+.056,.07,.045)-A(part,y-.06,.074,.046)-530*(y-hairline)**2)
  const pt=q=>[+clamp((q[0]+.5)*W/w,0,W-1).toFixed(2),+clamp((q[1]+.5)*H/h,0,H-1).toFixed(2)]
  const trust=clamp((best.v-75)/200)*(.72+.28*clamp((best.v-(second?.v||0)-12)/82))
  return {left:pt(l),right:pt(r),nose:pt(coord(noseX,n-.052)),mouth:pt(coord(centerX,mouthY)),
    chin:pt(coord(centerX*.18,chin)),templeL:pt(coord(-left,.04)),templeR:pt(coord(right,.04)),
    top:pt(coord(0,top)),hairline:pt(coord(0,hairline)),part:pt(coord(part,partY)),
    confidence:+trust.toFixed(3)}
}

