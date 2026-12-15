// AN'S / one source, one render — frontal image correspondence, not an identity test.
// No face library, learned model, network, search, reflections, local shifts or image warps.
// Anchors are [eye-midpoint x, eye-midpoint y, pupil separation] in bitmap pixels.
// Both bitmaps must be front-on, upright, with the whole head visible. Score on demand.
function scorePair(reference,render,refAnchor,renderAnchor,hidden=[]){
  const W=240,H=280,X=120,Y=140,N=W*H,unit=64
  const weights={eyes:26,brows:11,nose:12,mouth:18,contour:13,skin:10,hair:10}
  const labels={eyes:'눈',brows:'눈썹',nose:'코',mouth:'입',contour:'볼·턱선',skin:'피부 명암',hair:'머리·헤어라인'}
  const warnings=[], blocked=new Set(hidden), regions={}, details={}
  const sat=x=>Math.min(1,Math.max(0,x)),r1=x=>Math.round(x*10)/10
  // Separable finite box convolutions; three passes approximate a Gaussian.
  function blur(src,k){
    let a=src,b=new Float32Array(N),d=new Float32Array(N)
    const mul=1/(2*k+1)
    for(let p=0;p<3;p++){
      for(let y=0;y<H;y++){
        let i=y*W,v=a[i]*(1+k)
        for(let t=1;t<=k;t++)v+=a[i+t]
        for(let x=0;x<W;x++){
          b[i+x]=v*mul
          v+=a[i+Math.min(x+k+1,W-1)]-a[i+Math.max(x-k,0)]
        }
      }
      for(let x=0;x<W;x++){
        let v=b[x]*(1+k)
        for(let t=1;t<=k;t++)v+=b[x+t*W]
        for(let y=0;y<H;y++){
          d[x+y*W]=v*mul
          v+=b[x+Math.min(y+k+1,H-1)*W]-b[x+Math.max(y-k,0)*W]
        }
      }
      a=d
    }
    return d
  }
  function sample(bitmap,anchor,who){
    const w=bitmap.naturalWidth||bitmap.videoWidth||bitmap.width,h=bitmap.naturalHeight||bitmap.videoHeight||bitmap.height
    const [x,y,ipd]=anchor||[w/2,h/2,w*unit/W]
    if(![x,y,w,h,ipd].every(Number.isFinite)||ipd<=0||x<0||x>=w||y<0||y>=h)throw Error(who+'의 눈 기준점을 확인하세요.')
    if(ipd<34)warnings.push(who+'의 눈 사이가 34px 미만이라 작은 선의 점수는 불안정합니다.')
    const k=unit/ipd,dx=X-x*k,dy=Y-y*k
    const can=document.createElement('canvas');can.width=W;can.height=H
    const g=can.getContext('2d',{willReadFrequently:true})
    g.fillStyle='#fafafa';g.fillRect(0,0,W,H)
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
    g.drawImage(bitmap,dx,dy,w*k,h*k)
    const rgb=g.getImageData(0,0,W,H).data
    const luma=new Float32Array(N)
    for(let i=0;i<N;i++)luma[i]=rgb[i*4]*.2126+rgb[i*4+1]*.7152+rgb[i*4+2]*.0722
    return {rgb,luma,fine:blur(luma,1),soft:blur(luma,3),low:blur(luma,7),
     bounds:[dx-X,dy-Y,dx-X+w*k,dy-Y+h*k]}
  }
  const A=sample(reference,refAnchor,'원화'),B=sample(render,renderAnchor,'렌더')
  const available=[Math.max(A.bounds[0],B.bounds[0]),Math.max(A.bounds[1],B.bounds[1]),Math.min(A.bounds[2],B.bounds[2]),Math.min(A.bounds[3],B.bounds[3])]
  function valid(x,y){return x>available[0]+2&&x<available[2]-2&&y>available[1]+2&&y<available[3]-2}
  function omit(key){regions[key]=null;warnings.push(labels[key]+' 범위가 잘리거나 대비가 부족하여 계산에서 뺐습니다.')}
  // Different sparse masks for the seven criteria. The same coordinates are
  // used on both images, never optimised against the render.
  function region(key,rect,mask){
    if(blocked.has(key)){regions[key]=null;return}
    let sum=0,n=0,mass=0,total=0,dot=0,a2=0,b2=0,big=0,c2=0,d2=0,
        err=0,dx=0,dy=0,dt=0,shade=0,small=0
    for(let y=rect[1];y<=rect[3];y++)for(let x=rect[0];x<=rect[2];x++){
      const w=mask(x,y)
      if(!(w>0))continue
      total+=w
      if(!valid(x,y))continue
      sum+=w;const i=(y+Y)*W+X+x,j=i*4
      const a=A.low[i]-A.fine[i],b=B.low[i]-B.fine[i],c=A.low[i]-A.soft[i],d=B.low[i]-B.soft[i]
      dot+=a*b*w;a2+=a*a*w;b2+=b*b*w
      big+=c*d*w;c2+=c*c*w;d2+=d*d*w
      // Direct colour error preserves tone differences even for identical line work.
      const red=A.rgb[j]-B.rgb[j],green=A.rgb[j+1]-B.rgb[j+1],blue=A.rgb[j+2]-B.rgb[j+2]
      const light=A.luma[i]-B.luma[i]
      err+=w*Math.sqrt(light*light+.48*((red-green)**2+(blue-green)**2))
      shade+=w*Math.abs(A.soft[i]-B.soft[i])
      if(key==='hair')small+=w*Math.abs(sat((A.soft[i]-78)/100)-sat((B.soft[i]-78)/100))
      const rawA=A.soft[i],rawB=B.soft[i]
      dx+=rawA*w;dy+=rawB*w;dt+=rawA*rawB*w
      n+=w*rawA*rawA;mass+=w*rawB*rawB
    }
    if(n===0&&mass===0){omit(key);return}
    if(sum<.82*total||!(sum>0)){omit(key);return}
    const f=sat(2*dot/Math.max(.01,a2+b2))
    const s=sat(2*big/Math.max(.01,c2+d2))
    const rawCov=dt-dx*dy/sum,rawVar=Math.max(0,n+mass-(dx*dx+dy*dy)/sum)
    const appearance=sat(2*rawCov/Math.max(.01,rawVar))
    const chroma=Math.exp(-err/sum/72),illumination=Math.exp(-shade/sum/64)
    let q
    if(key==='skin'){
      // Avoid rewarding a smooth monochrome patch merely because it is flat.
      q=.64*chroma+.36*illumination
    }else if(key==='hair'){
      q=.39*appearance+.30*chroma+.31*sat(1-1.6*small/sum)
    }else{
      if(a2/sum<5){omit(key);return}
      q=.32*f+.29*s+.24*appearance+.15*chroma
    }
    regions[key]=r1(100*sat(q))
    details[key]={coverage:r1(100*sum/total),fine:r1(100*f),soft:r1(100*s),toneError:r1(err/sum)}
  }
  function ellipse(x,y,w,h){return sat((1-(x/w)**2-(y/h)**2)*2)}
  region('eyes',[-57,-13,57,16],(x,y)=>ellipse(Math.abs(x)-32,y,24,14))
  region('brows',[-59,-37,59,-9],(x,y)=>ellipse(Math.abs(x)-32,y+22,26,14))
  region('nose',[-21,9,21,53],(x,y)=>ellipse(x,y-35,21,25))
  region('mouth',[-35,45,35,87],(x,y)=>ellipse(x,y-64,34,20))
  region('skin',[-53,15,53,52],(x,y)=>ellipse(Math.abs(x)-37,y-32,13,17))
  region('hair',[-94,-118,94,23],(x,y)=>{
    const envelope=ellipse(x,y+34,98,90)
    return envelope*sat((-y-32+Math.abs(x)*.53)/20)
  })
  // Jaw edges are measured at fixed horizontal slices. There is no matching
  // search between images. A sharp border has a higher weight than a flat patch.
  if(blocked.has('contour'))regions.contour=null
  else{
    let weight=0,dev=0,quality=0
    for(const sign of [-1,1])for(let y=17;y<=97;y+=2){
      const expected=74-.0033*(y+7)**2-.0068*Math.max(0,y-64)**2
      function edge(src){
        let sum=0,centroid=0
        for(let r=Math.round(expected)-18;r<=expected+21;r++){
          if(!valid(sign*r,y))continue
          const i=(y+Y)*W+X+sign*r
          const contrast=Math.abs(src.fine[i+3]-src.fine[i-3])+.65*Math.abs(src.soft[i+5]-src.soft[i-5])
          const w=Math.max(0,contrast-7)**1.65
          sum+=w;centroid+=r*w
        }
        return [centroid/Math.max(sum,1),sum]
      }
      const [u,p]=edge(A),[v,q]=edge(B)
      if(p<80)continue
      const delta=q<80?29:Math.abs(u-v)
      quality+=Math.exp(-.5*(delta/10.5)**2);dev+=delta;weight++
    }
    if(weight<36)omit('contour')
    else{regions.contour=r1(100*quality/weight);details.contour={samples:weight,meanDeviationPx:r1(dev/weight)}}
  }
  let numerator=0,denominator=0
  for(const key in weights)if(regions[key]!==null){numerator+=regions[key]*weights[key];denominator+=weights[key]}
  const score=denominator>=55&&regions.eyes!==null?r1(numerator/denominator):null
  if(score===null)warnings.push('평가할 영역이 충분하지 않습니다. 정면 구도와 눈 기준점을 확인하세요.')
  return {score,regions,warnings,weights,visibleWeight:denominator,details,metric:'ANS frontal image correspondence 1.0'}
}


