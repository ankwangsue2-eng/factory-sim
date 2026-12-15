function chain(a,b,l1,l2,pole){
 let u=b.clone().sub(a),dist=u.length();u.normalize()
 let v=pole.clone().addScaledVector(u,-u.dot(pole)).normalize()
 let w=(dist*dist+l1*l1-l2*l2)/(2*dist)
 return a.clone().addScaledVector(u,w).addScaledVector(v,sqrt(max(0,l1*l1-w*w)))
}
// The sleeve has a clipped crown and a continuously turning centre line.
// t runs from shoulder 0 through elbow 1 to wrist 2. Samples are concentrated
// at the bend so the radius can change without a knee in the silhouette.
const sleeveProfile=[
 [-.195,1,1],[-.183,17,25],[-.157,26,40],[-.111,32,49],[-.051,36,54],
 [0,38,56],[.081,39,58],[.17,39,58],[.29,38.7,56],[.41,38,54],
 [.53,37.5,52.8],[.62,38.2,52],[.685,39.2,51.7],[.738,40,51.3],
 [.783,41,50.8],[.825,41.4,50.3],[.864,42.1,49.9],[.901,42.4,49.6],
 [.935,42.7,49.3],[.969,43,49.2],[1,43.5,49.2],[1.031,43.8,49.3],
 [1.065,44,49.3],[1.103,44,49],[1.144,43.6,48.3],[1.19,43,47.7],
 [1.241,42,46.7],[1.295,41.3,46],[1.363,40,44.7],[1.45,39,43.5],
 [1.57,37.5,41.9],[1.71,36.1,40.2],[1.84,35.2,39.1],[1.925,35,38.8],
 [1.968,35,38.9],[1.988,35.5,39.2],[1.997,35,38.9],[2,33,36.9],[2,27,30],[2,.2,.2]]
// 2d. Preserve the tailored crown. The cloth is under light tension all the
// way from the bicep to the cuff. No ring at the elbow, no extra piping.
for(const row of sleeveProfile){
 const t=row[0]
 if(t<=.081){
  row[1]*=.950;row[2]*=.839
 }else if(t<2){
  const k=(t-.081)/1.919
  row[1]=37.05-7.63*k+.68*Math.sin(Math.PI*k)
  row[2]=48.66-15.62*k+.68*Math.sin(Math.PI*k)
 }else{
  row[1]*=.888;row[2]*=.884
 }
}
const legProfile=[
 [-.12,48,59],[0,68,83],[.25,67,77],[.44,62,73],[.63,57,69],[.81,52,61],[.91,49,56],[.98,47,54],[1,47,54],[1.07,45,50],[1.16,44,50],[1.24,46,52],[1.34,46,53],[1.46,44,50],[1.64,37,45],[1.79,30,38],[1.88,26,33],[1.95,26,32],[2,27,32],[2.06,26,31],[2.075,22,23]]
// Slightly leaner knee and calf, blending into the unchanged loafer opening.
for(const q of legProfile){
 const t=q[0],k=smooth(.6,1,t)*smooth(1.99,1.72,t)
 q[1]*=1-.083*k;q[2]*=1-.068*k
}
function limb(parent,lod,side,arm,id,job){
 let near=!lod,middle=lod===1,N=arm?[24,12,5][lod]:[17,9,5][lod],D=arm?sleeveProfile:legProfile
 let rows=near?D.slice():(arm?(middle?[0,3,5,8,11,14,17,20,23,26,29,31,34,37,39]:[1,6,10,15,20,25,30,37]):(middle?[1,4,6,8,10,12,14,15,17,18,20]:[6,10,13,19])).map(k=>D[k])
 
 const trouser=!arm&&!job.skirt
 const short=id==='cinema'?.71:id==='cleaner'?.74:id==='cook'?1.68:2
 if(trouser){
   rows=[[-.135,68,94],[-.05,70,108],[0,74,108],[.14,75,114],[.21,75,113],[.30,74,110],[.35,72,108],[.39,71,106],[.435,70,105],[.49,69,100],[.56,67,96],[.62,66,93],[.71,63,87],[.88,59,79],[.96,58,74],[1,58,72],[1.09,57,72],[1.24,57,72],[1.34,56,73],[1.55,55,70],[1.76,54,66],[1.89,54,68],[1.95,55,67],[2,55,68],[2.035,55,68],[2.043,52,65],[2.01,51,64]]
   const heavy=['tech','park','cook','cleaner'].includes(id)
   if(lod)rows=sample(rows,lod===2?4:2)
   for(const a of rows){
     const t=a[0],k=smooth(0,.85,t)
     a[1]*=1+(heavy?.057:id==='brand'?.09:id==='office'?-.058:0)*k
     a[2]*=1+(heavy?.024:-.043)*k
   }
   N=[32,16,8][lod]
 }
 if(arm && short<2){
   rows=rows.filter(a=>a[0]<short-.046||a[0]>short+.04)
   rows.push([short-.02,37,45],[short,36.5,44.7],[short+.002,32,38])
   if(id==='cleaner')rows.push([.865,32,39],[.869,32,39.5])
   rows.sort((a,b)=>a[0]-b[0])
   rows=rows.map(([t,r,h])=>t<short+.003?[t,r,h]:[t,r*(.86-.092*smooth(short,2,t)),h*(.857-.086*smooth(short,2,t))])
 }
 if(arm&&id==='park'){
  for(let t of [.62,1.65]){
    let r=37-3.9*t,h=49-8*t
    rows.push([t-.049,r,h],[t-.047,r+.5,h+.5],[t+.047,r+.5,h+.5],[t+.049,r,h])
  }
  rows.sort((a,b)=>a[0]-b[0])
 }
 const fittedArm=near&&arm&&id!=='cleaner'
 let sleeveCut=null
 if(fittedArm){
   const cloth=col(job.sleeve||job.coat)
   // Front & side sections (mm) at upper arm, elbow, cuff. The last
   // two values are the bias and crown inset on the corresponding cloth.
   const [ua,ud,el,ed,wr,wd,bias,inset]={
    brand:    [36.4,48,32.5,39,28,31,.73,7],
    desk:     [37.4,50,35.6,42,33,37,.88,6],
    security: [36.1,46,35,43,29,34,.74,5],
    valet:    [38.2,50,36.5,43,28,32,1.09,7],
    park:     [36.8,48,39.1,45,30,34,.93,5],
    tech:     [37.1,49,38.8,45,30,34,1.18,5],
    office:   [39,53,39,45,29,33,1.02,6],
    cinema:   [39.6,51,30,34,18.7,22,.68,8],
    cook:     [39.8,52,37.8,44,19.5,23,.91,7]
   }[id]
   const tee=id==='cinema',chef=id==='cook',knit=id==='brand'||id==='office'
   const heavy=id==='park'||id==='tech',closed=id==='desk'||id==='security'
   const patch=id==='security'||heavy
   const cap=sleeveProfile.slice(0,6).map(([t,r,z],i)=>[t,r*(ua/37.5),z*(ud/48)])
   const cut=tee?.539:chef?1.621:2,hem=tee?.464:chef?1.363:knit?(id==='office'?1.78:1.85):1.84
   const biasLine=tee?1:chef?1.15:0
   N=id==='park'?18:20
   rows=cap
   // Below the deltoid the fabric hangs clear of the inside of the arm.
   const contour=(t,gain=0)=>{
    const fall=smooth(.23,1,t),slack=smooth(1.05,1.97,t)
    const tuck=bell(t-.58,.22),plump=bell(t-.163,.25)
    const ease=heavy||id==='valet'||knit?1:0
    let dr=tee?8.5*t:chef?1.01*sin(PI*t):1.76*ease*bell(t-1.66,.19)
    const underarm=mix(ua,el,fall)+.73*plump-.67*tuck
    let r=mix(underarm,wr,slack)+dr,h=mix(mix(ud,ed,fall),wd,slack)+dr-.7*tuck
    if(chef){r=mix(r,37.5,smooth(1.19,1.36,t));h=mix(h,42,smooth(1.19,1.36,t))}
    if(patch&&t<.51){r=Math.min(36.6,r);h=Math.min(46,h)}
    return [t,r+gain,h+gain]
   }
   for(let t of [.073,.161,.258,.348,.432,.534,.643,.731,.815,.887,.947,.998,1.060,1.13,1.21,1.302,1.42,1.54,1.64,1.728,1.78,1.841,1.92])
     if(t<hem-.038)rows.push(contour(t))
   for(let t of [hem-.029,hem-.011,hem,hem+.010])rows.push(contour(t,tee?0:chef?t<hem?-.94:2:closed?0:t<hem-.012?1.5:-1.2))
   if(id==='park'){
    rows=rows.filter(([t])=>abs(t-.62)>.054&&abs(t-1.65)>.054)
    for(let center of [.62,1.65]){
     for(let k of [-.049,-.047,.047,.049])rows.push(contour(center+k,abs(k)<.048?.52:0))
    }
    rows.sort((a,b)=>a[0]-b[0])
   }
   let skinIndex=Infinity
   if(tee||chef){
    if(chef)rows.push([1.388,41,46],[1.49,40.6,45])
    const a=tee?45.6:39,b=tee?56:44
    rows.push([cut-.014,a,b],[cut,a,b],[cut+.005,a-1,b-1],[cut-.001,a-4,b-4],[cut-.027,a-5,b-5])
    skinIndex=rows.length
    if(tee)rows.push([.45,32,39],[.53,31,38],[.598,30.2,37.6],[.741,29.9,36],[.85,29,35],[.946,28,34],[1.017,28,33],[1.089,29,34],[1.167,30.3,34],[1.272,31,34.6],[1.421,28.9,33],[1.58,26,30])
    else rows.push([1.53,26,31],[1.625,25,30],[1.695,24.5,29])
    rows.push([1.743,22.6,26.8],[1.877,20.4,23.8],[1.979,wr,wd],[2.018,wr-1,wd-1])
   }else{
    rows.push([mix(hem,2,.45),wr+.6,wd+.6],[1.965,wr+.23,wd+.25],[1.989,wr+.12,wd+.15],[1.998,wr,wd],[2,wr-2,wd-2],[2,19,24],[2,.15,.15])
   }
   // Crease ridges are local to one panel. No radial pleats around a joint.
   const field=[]
   for(let i=0;i<rows.length;i++){
    const [t,r,h]=rows[i],skin=i>=skinIndex,k=smooth(-.12,.38,t)
    for(let j=0;j<N;j++){
     const a=tau*j/N,s=side*sin(a),c=cos(a),front=max(0,c),back=max(0,-c)
     let delta=0,lift=0,light,shade
     if(skin){
       const bulge=bell(t-1.25,.26),tendon=bell(t-1.78,.23)
       delta=bulge*(1.21*cos(2*a)+.84*c-.87*s)+tendon*(.87*sin(3*a)+.55*cos(5*a))
       light=.932+.042*c+.024*delta-.33*bell(t-cut+.04,.085)-.028*tendon
       shade=col(STAFF_FACES[id].skin).multiplyScalar(light)
     }else{
       const tail=smooth(hem-.005,hem-.22,t)
       const upper=bell(s+.4+.48*(t-.19),.175)*bell(t-.255,.253)
       const pinch=bell(s+.74-.53*t,.21)*bell(t-.53,.27)
       const inside=bell(s+.34,.58)*front,outer=bell(s-.65,.42)
       const pull=bell(t-.838+.142*s,.043)*inside+.67*bell(t-.725-.149*s,.069)*outer
       const bow=bell(t-1.013-.142*s,.052)*inside+.63*bell(t-1.05-.159*c,.051)*max(0,s)
       const sideCrease=bell(t-1.38+.16*c,.081)*max(0,-s)+bell(t-1.61-.18*s,.064)*front
       const aft=bell(t-1.125-.16*s,.054)*back
       const tuck=bell(t-hem+.094,.105)*(1.18*sin(5*a+7*t)+.82*cos(7*a-3*t))
       const shadeFold=(4.36*pull+4.87*bow+1.95*aft+2.06*sideCrease)*bias
       let grain=sin(3*a+1.1*t)*.71+.7*sin(5*a-.36*t)+.32*cos(7*a+2*t)
       delta=k*tail*(bias*grain*1.4-2.45*upper-1.99*pinch-shadeFold+(closed?0:tuck*bias))
       if(patch&&s>.42&&t<.56)delta*=.17
       lift=biasLine*(tee?9*s+2.5*cos(2*a):3*s+1.55*c)*smooth(hem-.24,hem,t)
       if(id==='park'&&t>.32)lift+=6*s+.83*c
       const cuff=smooth(hem-.12,hem,t)
       light=.921+.037*cos(3*a+t)+.034*c+.021*delta-.13*upper-.098*pinch-.037*shadeFold-.077*k*max(0,-s)
       if((tee||chef)&&i>skinIndex-4)light*=.59
       if(heavy||knit||id==='valet')light*=1-.115*bell(t-hem+.01,.013)+.054*cuff
       if(chef)light*=1-.11*bell(t-hem+.02,.031)
       if(t===2&&r<25)light*=.47
       if(id==='park'&&(abs(t-.62)<=.048||abs(t-1.65)<=.048))shade=col(0xd2d3d3).multiplyScalar(.937+.064*grain)
       else if(chef&&abs(t-hem)<.009)shade=col(0xb89b6d)
       else shade=cloth.clone().multiplyScalar(light)
     }
     field.push({delta,lift,shade})
    }
   }
   sleeveCut={field,skinIndex,inset,cut,hem,tee,chef,knit,heavy,closed,bias}
 }
 const sleeveGuard=near&&arm&&id==='cleaner'
 const cutTrouser=near&&trouser
 const easeTable={
   brand:[1.045,.949,1.037,.39,.88],security:[1,.966,1.14,.53,1.03],valet:[1,.932,1.10,.54,1.04],
   park:[1.03,1.06,1.12,1.13,1.06],tech:[1.05,1.033,1.09,1.14,1.08],cook:[1.01,1.046,1.08,.81,1],
   office:[.97,.956,1.04,.56,.96],cinema:[1.01,.99,.81,.91,.9],cleaner:[1,1,1,1,1]}
 const [thighScale,calfScale,ankleScale,breakSize,lengthwise]=easeTable[id]||[1,1,1,1,1]
 const fitted=cutTrouser&&id!=='cleaner',jogger=id==='cinema',pressedCut=breakSize<.61
 const sock=fitted&&(id==='brand'||jogger)
 
 const drape=[]
 if(cutTrouser){
   const leg=[[-.135,68,94],[0,74,110],[.14,75,114],[.28,74,110],[.435,69,103],[.62,66,92],[.78,65,84],
    [.89,60,77],[1,58,72],[1.1,56,70],[1.22,57,72],[1.33,56,73],[1.47,56,70],[1.68,52,62],[1.76,50,59],
    [1.82,51,60],[1.88,50,58],[1.94,47,57],[1.99,45,56],[2.003,45,56],[2.008,43,54],[1.998,41,51]]
   rows=[-.135,-.05,0,.15,.27,.36,.445,.53,.63,.71,.81,.90,.96,1.01,1.058,1.105,1.15,1.24,1.35,1.46,1.57,1.65,1.70,1.742,1.772,1.807,1.842,1.88,1.914,1.95,1.984,1.99,2.003,2.008,1.998].map(t=>section(leg,t))
   if(fitted){
    for(const row of rows){
     const t=row[0],waist=smooth(.1,.57,t),low=smooth(.65,1.27,t),ankle=smooth(1.43,2,t)
     const curve=mix(1,mix(mix(thighScale,calfScale,low),ankleScale,ankle),waist)
     row[1]*=curve; row[2]*=mix(1,curve*.57+.43,low)
     if(jogger)row[1]+=5*bell(t-1.72,.108)
    }
    if(sock){
      rows=rows.filter(r=>r[0]<1.949)
      if(jogger)rows.push([1.949,41,50],[1.952,35,44],[1.965,34,43],[1.987,34,43],[1.994,33,42],[1.998,30,34],[2,27,32],[2.012,26,32],[2.037,25,31])
      else rows.push([1.948,48,59],[1.955,48,59],[1.962,48,59],[1.965,46,57],[1.965,27,34],[1.964,27,34],[1.98,26,32],[2,26,32],[2.032,26,31],[2.07,26,31])
    }
   }
   N=28
   for(const [t] of rows)for(let j=0;j<N;j++){
     const w=tau*j/N,x=sin(w)*side,z=cos(w),front=max(z,0),back=max(-z,0),asym=side*.017
     const trough=bell(t-1.84+x*(.073+asym),.035)*front
     const notch=bell(t-1.77-x*.077,.038)*front*max(.28,.5-.5*x)
     const crease=bell(t-1.07-.135*x-asym,.058)*(.64*front+.80*back)
     const legBreak=bell(t-1.02+.091*x,.035)*back
     const tuck=bell(x-.21+sin(t*4+asym)*.235,.176)*front
     const pressed=bell(x+.13*sin(t*3.55),.125)*front
     const seam=bell(z,.102)*smooth(.68,.44,t)*.6+bell(z,.10)*smooth(.38,.74,t)
     const waves=sin(5*w+.8*t+sin(t*6)*.66)+.3*sin(9*w+2*t)
     const falloff=smooth(.48,.85,t)
     const rise=bell(t-1.90+.063*x,.041)*front
     const relief=(2.25*waves-2.65*tuck+2*pressed-1.5*seam-6.2*crease-4*legBreak-6.8*trough-5.1*notch+3.9*rise)*falloff
     const shade=.96+relief*.02-.103*seam-.112*tuck-.205*(trough+notch+legBreak)-.182*crease+.139*pressed-.16*bell(t-1.99,.018)-.12*bell(t-.72,.15)-.14*max(0,-x)
     const seamPin=bell(x-.04,.139)*smooth(.32,.58,t)*front
     const slant=bell(t-.44+x*.096,.036)*front
     const press=(pressedCut?3.12:1.49)*seamPin
     const bend=1-smooth(1.81,1.948,t)
     drape.push(fitted?[relief*breakSize-3.1*slant+press*(jogger?bend:1),.99+(shade-1)*(.59+breakSize*.41)+.058*press-.175*slant-.1*bell(t-.19,.065)-.083*seam]:[relief,shade])
   }
 }
 const cloth=col(job.sleeve||job.coat)
 let reglan
 if(sleeveGuard){
   // Profile coordinates from the front and side of the cleaning uniform.
   // Separate turned hem, bare arm, and elasticated sleeve guard, all
   // sharing one animated position buffer. No material swap on bare skin.
   N=18
   const shortCut=[
    [-.195,1,1],[-.183,17,25],[-.157,27,40],[-.111,33,52],[-.051,37,57],
    [0,38,58],[.096,39,58],[.195,41,58],[.288,42,57],[.378,43,56],
    [.451,45,55],[.515,46,55],[.548,47,55],[.555,47,55],[.562,47.5,55.4],
    [.625,49,57],[.635,49,57],[.639,47,55],[.608,43.5,52]
   ]
   const bare=[[.52,31,40],[.616,32,40],[.686,32.5,40],[.768,32,39],[.851,31,38],
    [1.08,30,34],[1.56,24,25],[2.01,19,20]]
   const cotton=[
    [.757,31,36],[.754,32.9,40],[.756,34,41],[.786,34.6,41.3],[.794,34,41],[.802,34.8,41.9],
    [.838,36.8,43],[.871,37,43],[.907,37.1,42.5],[.94,37.1,42],[.971,36.1,41],
    [1.005,35.6,40.8],[1.035,35.5,41.5],[1.069,35.4,41.4],[1.108,35.8,41.3],[1.165,36.6,41.5],
    [1.249,36.9,40.3],[1.34,36.4,39.6],[1.43,35.2,38.1],[1.51,34.3,37],[1.587,32.9,36.2],
    [1.649,31.4,35],[1.704,31.9,34.9],[1.759,32.6,35.9],[1.814,33.1,36],[1.856,32.7,35],
    [1.905,29.7,32],[1.926,26.5,28],[1.932,25.7,27],[1.94,26,27.1],[1.982,25,26],
    [1.99,25,26],[1.994,23.9,25],[1.988,19,19]
   ]
   rows=[...shortCut,...bare,...cotton]
   reglan={coat:shortCut.length,guard:shortCut.length+bare.length,field:[]}
   for(let i=0;i<rows.length;i++){
    const [t,r,h]=rows[i],cap=i<reglan.coat,armhole=cap?0:i<reglan.guard?1:2
    for(let j=0;j<N;j++){
     const a=tau*j/N,s=side*sin(a),c=cos(a),b=side*.018
     let d=0,e=0,light=.95,shade
     if(cap){
      const inner=bell(s+.545-.46*t,.21)*smooth(-.1,.25,t),k=smooth(-.08,.32,t)
      const tuck=bell(s+.58-.70*t,.135)*bell(t-.37,.20)*max(c,0)
      d=k*(1.4*cos(4*a-.9*t)+.83*sin(6*a+t)) - 3.6*inner - 2.6*tuck
      // The outer edge is raised; the front of the hem cups the upper arm.
      e=(10*s+2*c+3.4*cos(a*2-.7))*smooth(.08,.54,t)
      light=.905-(.154*inner+.14*tuck)+d*.014-.096*smooth(.15,-.84,s)*k
      if(i===13)light*=.56
      if(i===14)light*=1.08
      if(i>16)light*=.44
      if(i===16)light*=.65
      shade=cloth.clone().multiplyScalar(light)
     }else if(armhole===1){
      const shadow=.35*bell(t-.586,.093)+.15*bell(t-.784,.036)
      shade=col(STAFF_FACES[id].skin).multiplyScalar(.94-shadow)
     }else{
      const upper=smooth(.795,.864,t),lower=smooth(1.935,1.868,t),free=upper*lower
      const gather=bell(t-.831,.075)+bell(t-1.873,.068)
      const crimp=sin(a*8+t*3.8+side*.55)+.61*sin(5*a-1.8*t-.68)
      // Compression folds taper across one face only, never full rings.
      const low=bell(t-(.982-.061*s+b),.028)*bell(s+.16,.54)*max(0,c)
      const high=bell(t-(.908+.074*s+b),.031)*bell(s+.37,.65)*max(0,c)
      const oblique=bell(t-(1.608-.156*s+b),.061)*bell(s+.46,.55)*max(0,c)
      const reverse=bell(t-(1.747+.19*c-b),.048)*bell(c-.14,.61)*max(0,s)
      const rear=bell(t-(.944-.089*s-b),.061)*max(0,-c)
      const groove=low+high+.91*oblique+.93*reverse+rear
      d=free*(2.17*gather*crimp+1.77*sin(3*a+2*t)+.92*sin(5*a-3.1*t)+.52*sin(7*a+2*t)-4.1*groove)
      e=(1.9*cos(a*2+.4)+2.7*s*cos(t*2.5))*(1-.74*free)
      light=.916+.032*cos(3*a+.7*t)+.043*c+d*.022-.15*groove+.049*crimp*gather-.073*(1-free)-.04*max(0,-s)
      const j2=i-reglan.guard
      if(j2===0||j2===33)light*=.53
      if(j2===1||j2===4||j2===28||j2===31)light*=.68
      if(j2===2||j2===5||j2===29)light*=1.08
      shade=col(0xf4f1e9).multiplyScalar(light)
     }
     reglan.field.push({d,e,shade})
    }
   }
 }
 let m=mat(0xffffff,arm?.97:.79,0,{side:T.DoubleSide})
 if(fittedArm){
   const {cut,hem,tee,chef,heavy,knit,closed,bias}=sleeveCut
   // The drawing's localised seams and shadows in cloth coordinates. This
   // single pattern follows the flexing surface, including the reflected arm.
   const clothAtlas=parent._armAtlas||texture(128,512,g=>{
    g.fillStyle='#fff';g.fillRect(0,0,128,512)
    const dark=['brand','tech','security','park','cinema'].includes(id)
    const ink=dark?'#16131a':'#6c5b4e'
    const Y=t=>(t+.23)*224
    g.save()
    g.beginPath();g.rect(0,0,128,Y(cut)-.3);g.clip()
    function line(a,b,c,d,width,alpha,color=ink){
     g.strokeStyle=color;g.lineWidth=width;g.globalAlpha=alpha
     g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()
    }
    function crease(x,t,x2,t2,w,strength,sg){
     g.save()
     let dx=x2-x,dy=Y(t2)-Y(t),dist=Math.hypot(dx,dy)
     g.translate(x,Y(t));g.rotate(Math.atan2(dy,dx));g.scale(dist,w*sg)
     const gradient=g.createLinearGradient(0,-.39,0,1.21)
     gradient.addColorStop(0,'rgba(57,48,38,0)')
     gradient.addColorStop(.34,'rgba(57,48,38,.96)')
     gradient.addColorStop(1,'rgba(144,125,107,0)')
     g.globalAlpha=strength*(dark?1.25:.91)
     g.fillStyle=gradient
     g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.31,-.31,.78,-.08,1,.28);g.bezierCurveTo(.63,.10,.4,2.02,0,0);g.fill()
     g.strokeStyle=ink;g.lineWidth=.049
     g.beginPath();g.moveTo(.05,-.04);g.quadraticCurveTo(.55,-.3,.93,.19);g.stroke()
     g.restore()
    }
    const edge=Y(hem)
    // Shoulder panel and a directional underarm fold.
    crease(20,.46,46,.014,16,.17,1)
    crease(32,.47,53,.215,10,.13,1)
    crease(117,.07,103,.49,10,.08,1)
    if(tee){
      line(0,edge,128,edge,1.3,.49)
      line(0,edge+2.1,128,edge+2.1,.8,.31)
      crease(96,.083,92,.461,12,.14,-1)
    }else{
      const pull=chef?.73:heavy?.96:closed?1.22:id==='brand'?1.3:1.06
      g.save()
      g.translate(0,Y(.94))
      g.transform(1,chef?.16:id==='brand'?-.058:id==='security'?.086:heavy?.11:0,0,heavy?1.22:chef?.86:id==='valet'?1.11:1,0,0)
      g.translate(0,-Y(.94))
      // Fan out from the inner arm. No horizontal seam at the elbow.
      crease(20,.796,54,.654,11,.16*pull,1)
      crease(24,.896,79,.811,13,.225*pull,1)
      crease(19,.927,95,.944,13,.31*pull,-1)
      crease(26,.964,79,1.061,13,.24*pull,1)
      crease(42,1.095,91,1.055,11,.132*pull,1)
      crease(106,.906,90,.716,13,.137*pull,-1)
      g.restore()
      if(closed||knit){
       crease(103,1.22,41,1.105,14,.156*pull,1)
       crease(114,.84,64,.63,15,.123*pull,-1)
      }
      if(heavy||id==='valet'||id==='office'){
       crease(108,1.16,54,1.31,15,.21,1)
       crease(99,1.183,45,1.105,14,.2,-1)
       crease(29,1.425,65,1.337,13,.16,1)
       crease(108,1.475,78,1.554,9,.14,1)
       crease(16,hem-.15,49,hem-.023,11,.198,-1)
       crease(94,hem-.013,67,hem-.19,10,.154,1)
       crease(103,hem-.042,89,hem-.154,9,.17,-1)
      }
      if(!closed){
       line(0,edge-.36,128,edge-.36,1.63,chef?.84:.56,chef?'#c6a66a':ink)
       line(0,edge+1.78,128,edge+1.78,.75,.28)
      }
      if(knit){
       for(let j=0;j<38;j++){
        const x=64+54*Math.sin(Math.PI*(j/38-.5))
        line(x,id==='brand'?22:edge+2,x,510,.99,id==='brand'?.168:.28)
       }
      }
    }
    g.restore()
   })
   parent._armAtlas=m.map=clothAtlas
 }
 if(sleeveGuard){
   // One 128x512 fold atlas shared by the two sleeves, generated once per
   // pattern. Each tapered crease ends along the grain instead of crossing it.
   const foldMap=parent._sleeveMap||texture(128,512,g=>{
    g.fillStyle='#ffffff';g.fillRect(0,0,128,512)
    function pinch(x,y,dx,dy,w,opacity=.21,sg=1){
     g.save()
     const L=Math.hypot(dx,dy)
     g.translate(x,y);g.rotate(Math.atan2(dy,dx));g.scale(L,sg*w)
     const grad=g.createLinearGradient(0,-.4,0,1.45)
     grad.addColorStop(0,'rgba(85,61,43,0)')
     grad.addColorStop(.36,'rgba(85,61,43,1)')
     grad.addColorStop(.74,'rgba(152,124,101,.56)')
     grad.addColorStop(1,'rgba(158,141,123,0)')
     g.fillStyle=grad;g.globalAlpha=opacity*.86
     g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.39,-.25,1,.36);g.bezierCurveTo(.72,.41,.3,2.08,0,0);g.fill()
     g.lineWidth=.055;g.strokeStyle='#785d42';g.globalAlpha=opacity*.76
     g.beginPath();g.moveTo(.02,.02);g.quadraticCurveTo(.45,-.18,.92,.29);g.stroke()
     g.restore()
    }
    pinch(25,179,24,-86,15,.21,1)
    pinch(18,191,26,-47,10,.18,1)
    pinch(106,86,-13,97,10,.14,1)
    pinch(19,148,16,-54,6,.20,-1)
    pinch(22,265,55,-19,10,.32,1)
    pinch(26,271,53,5,8,.29,1)
    pinch(38,254,16,-24,8,.25,1)
    pinch(34,282,38,-3,12,.16,1)
    pinch(87,279,27,-27,9,.16,-1)
    pinch(23,429,34,-68,9,.24,1)
    pinch(20,445,28,-43,10,.17,1)
    pinch(110,395,-15,67,15,.13,1)
    pinch(84,459,23,-23,10,.19,-1)
    for(let i=0;i<7;i++){
      const x=22+i*13,z=i*2.6
      pinch(x,230,-10*cos(z),13+6*sin(z),7,.25,1)
      pinch(x,484,-7*sin(z),-16-8*cos(z),8,.32,1)
      pinch(x,484,6*cos(z),-11-4*sin(z),3,.25,-1)
    }
    for(let y of [227,483])for(let x=14;x<115;x+=3){
     g.fillStyle='rgba(90,59,40,.25)';g.fillRect(x,y,1,.7)
    }
   })
   parent._sleeveMap=m.map=foldMap
 }
 if(cutTrouser){
 const cotton=parent._trouserMap||texture(192,512,(g,w,h)=>{
   g.fillStyle='#fdfdfd';g.fillRect(0,0,w,h)
   function paint(d,shade,opacity){
    g.fillStyle=shade;g.globalAlpha=opacity*.81*breakSize;g.fill(new Path2D(d))
   }
   paint('M0 198Q44 253 54 311 Q31 230 0 172','#878787',.36)
   paint('M186 188Q170 234 160 302 L178 249L174 275Z','#969696',.55)
   paint('M83 216Q109 281 96 356 L93 270Z','#a0a0a0',.37)
   paint('M118 282Q131 333 143 334L124 325Z','#898989',.44)
   paint('M62 226Q39 296 22 294Q46 285 62 226','#888888',.69)
   paint('M109 314Q91 319 74 362Q85 326 109 314','#8c8c8c',.43)
   paint('M140 299Q155 402 54 449Q145 416 140 299','#878787',.51)
   paint('M8 367Q18 421 87 453Q25 430 8 367','#858585',.47)
   paint('M30 447Q88 480 149 458Q70 497 30 447','#858585',.57)
   paint('M50 478L150 434L101 440Z','#8a8a8a',.37)
   paint('M9 488Q29 463 26 430L38 460Z','#818181',.52)
   paint('M160 413Q128 460 150 479L154 457Z','#8d8d8d',.47)
   g.fillStyle='#676767';g.globalAlpha=.30;g.fillRect(12,0,2,512)
   g.fillStyle='#333333';g.globalAlpha=.75;g.fillRect(0,491,192,2)
 })
 m.map=parent._trouserMap=cotton
 }
 let mesh=grid(parent,m,N,rows.length-1,(u,v,i)=>{
  let [t,r,b]=rows[i],a=tau*u
  let c
  if(arm){
   // Long, low contrast thread shading follows the grain rather than the joint.
   let val=.856+.059*cos(3*a+.12*t)+.018*sin(4*a-.38*t)
   val*=1-.075*smooth(1.87,2,t)
   c=cloth.clone().multiplyScalar(t===2&&r<28?.36:val)
   if(t>short)c=col(id==='cleaner'&&t>.867?0xf9f8f0:STAFF_FACES[id].skin).multiplyScalar(.93+.07*cos(a))
   if(id==='park'&&(abs(t-.62)<=.048||abs(t-1.65)<=.048))c=col(0xd1d1ce)
  }else if(cutTrouser){c=col(fitted?job.pants:0x4b4a4e).multiplyScalar(drape[i*N+Math.round(N*u)][1])
   if(fitted){
    const x0=side*sin(a),y0=cos(a),face=max(0,y0)
    const thigh=bell(t-.625,.39),diagonal=bell(t-.53-x0*.133,.058)
    const dart=bell(x0+.49-.55*(t-.5),.157)*thigh
    const rail=bell(x0-.51+.31*(t-.5),.094)*thigh
    const amt=(id==='office'?.99:1.15)+.091*cos(5*a+.53*t)*thigh
    c.multiplyScalar(amt+face*(-.192*dart+.143*rail-.151*diagonal+.135*bell(t-.47-.14*x0,.066)))
   }
   if(sock&&t>(jogger?1.998:1.965))c=col(STAFF_FACES[id].skin).multiplyScalar(.89)
   if(jogger&&t>1.949&&t<=1.998)c.multiplyScalar(.71+.11*cos(10*a))
  }else if(trouser){
   const k=smooth(.2,.66,t)
   c=col(job.pants).multiplyScalar(.94+.075*cos(6*a+.4*t)*k+.055*cos(a*9)-.08*bell(t-.02,.24)-.09*bell(sin(a),.135)*smooth(.34,.20,t)+.055*bell(sin(a),.096)*smooth(.35,.9,t)-.12*smooth(1.94,2.04,t))
  }else{
   c=col(STAFF_FACES[id].skin).lerp(col(STAFF_FACES[id].skin).multiplyScalar(1.08),max(0,cos(a))*.48).multiplyScalar((t<=1?.89:1)-.26*bell(t-.94,.09)-.13*bell(t-1.9,.14))
  }
  if(fittedArm){
   c=sleeveCut.field[i*N+Math.round(N*u)].shade
   return [r*sin(a),-t*100,b*cos(a),.5+.428*side*sin(a),1-(t+.23)*224/512,c]
  }
  if(sleeveGuard){
   c=reglan.field[i*N+Math.round(N*u)].shade
   return [r*sin(a),-t*100,b*cos(a),.5+.372*side*sin(a),1-(t+.23)*224/512,c]
  }
  if(cutTrouser)return [r*sin(a),-t*100,b*cos(a),.50+.44*side*sin(a),1-(t+.07+side*.039*bell(t-1.65,.36))*.472,c]
  return [r*sin(a),-t*100,b*cos(a),0,0,c]
 },true)
 if(fittedArm){
   if(Number.isFinite(sleeveCut.skinIndex)){
    const idx=Array.from(mesh.geometry.index.array).filter((_,k)=>Math.floor(k/(N*6))+1!==sleeveCut.skinIndex)
    mesh.geometry.setIndex(idx)
   }
   mesh.name='Tailored sleeve • '+id
   darkOutline(mesh,1.29,id==='cook'||id==='valet'||id==='desk'||id==='cinema'?0x64544a:0x252125)
 }else if(sleeveGuard){
   const indices=Array.from(mesh.geometry.index.array).filter((_,k)=>{
    const next=1+Math.floor(k/(N*6))
    return next!==reglan.coat&&next!==reglan.guard
   })
   mesh.geometry.setIndex(indices);mesh.name='Sleeve • arm • cotton guards'
   darkOutline(mesh,1.46,0x55463e)
 }else if(near&&!trouser)darkOutline(mesh,arm?1.48:1.19,arm?0x252125:0x784e42)
 mesh.frustumCulled=false
 const att=mesh.geometry.attributes.position,albedo=mesh.geometry.attributes.color
 att.setUsage(T.DynamicDrawUsage)

 let cargo
 if(cutTrouser&&id==='tech'){
   let anchor=[]
   const patch=grid(parent,mat(0xffffff,.90,0,{side:T.DoubleSide}),10,10,(u,v)=>{
    const theta=side*(1.55+(u-.5)*1.51)
    const depth=2.7+6.5*sin(PI*u)*sin(PI*v)+(v<=.2?3.8:0)
    const brightness=v===.3?.52:v===.2?1.32:v===1||u===0||u===1?.69:1.08+.045*cos(19*u)
    let p=(theta/tau+1)%1*N
    const k=4+5*v
    anchor.push([Math.floor(p),p%1,Math.floor(k),k%1,depth*sin(theta),depth*cos(theta)])
    return [0,-v*20,u*20,u,v,col(job.pants).multiplyScalar(brightness)]
   })
   patch.frustumCulled=false
   const attr=patch.geometry.attributes.position
   cargo=()=>{
     for(let j=0;j<anchor.length;j++){
      const [n,u,k,v,x,z]=anchor[j],p=k*N+n,q=k*N+(n+1)%N
      let component=c=>mix(mix(att.array[p*3+c],att.array[q*3+c],u),mix(att.array[(p+N)*3+c],att.array[(q+N)*3+c],u),v)
      attr.setXYZ(j,component(0)+x,component(1),component(2)+z)
     }
     attr.needsUpdate=true;patch.geometry.computeVertexNormals()
   }
 }
 let cuff
 if(arm&&lod<2&&short===2&&(!fittedArm||id==="security"||id==="desk"||id==="tech"||id==="valet")){
  cuff=group(parent,'cuff')
  let band=cylinder(cuff,mat(id==="park"||id==="tech"||id==="office"||id==="brand"?job.coat:0xfdf5e4),0,1,0,27,27,11,near?18:9);band.scale.z=1.09
  if(near){
   for(let i=0;i<(fittedArm&&(id==="tech"||id==="valet")?1:3);i++){
    let b=sphere(cuff,fittedArm&&(id==="tech"||id==="valet")?warmInk:shadowCloth,side*((fittedArm?(id==="desk"?33:id==="tech"?30:29):28)+i*.14),16+12*i,-8,2.4,4.8,4.6,7,5)
    b.rotation.z=side*.03
   }
   batchRigid(cuff)
  }
 }
 return function(a,b,c,upper){
   let u=a.clone().sub(b).normalize(),v=b.clone().sub(c).normalize(),z=arm?V(.03*side,0,1):Z
   let xu=u.clone().cross(z).normalize()
   let xv=xu.clone().applyQuaternion(Q().setFromUnitVectors(u,v))
   // Integrate a smoothly eased rotation. The joins have zero curvature,
   // the inside radius stays open, and the end tangents stay on the arm bones.
   const la=a.distanceTo(b),lb=b.distanceTo(c),turn=Q().setFromUnitVectors(u,v)
   const angle=arm?Math.acos(Math.max(-1,Math.min(1,u.dot(v)))):0
   const reach=arm?Math.min(la,lb)*(fittedArm?.37+.37*smooth(.73,2.12,angle):.59+.17*smooth(.65,2.32,angle)):0
   const phase=x=>x<.2?x*x/.32:x>.8?1-(1-x)*(1-x)/.32:(x-.10)/.8
   let curve
   if(arm){
    const n=40,base=b.clone().addScaledVector(u,reach),steps=[V(0,0,0)]
    let integral=V(0,0,0),delta=Q()
    for(let k=0;k<n;k++){
     delta.identity().slerp(turn,phase((k+.5)/n))
     integral.add(u.clone().applyQuaternion(delta));steps.push(integral.clone())
    }
    const scale=reach*u.clone().add(v).length()/integral.length()
    curve=(t,p,axis,lateral)=>{
     const x=sat(.5+(t-1)*(t>1?lb:la)/(2*reach))
     if(x>0&&x<1){
      const r=n*x,k=Math.min(n-1,Math.floor(r))
      p.copy(base).addScaledVector(steps[k],-scale*(1-r+k)).addScaledVector(steps[k+1],-scale*(r-k))
     }
     delta.identity().slerp(turn,phase(x))
     axis.copy(u).applyQuaternion(delta);lateral.copy(xu).applyQuaternion(delta)
    }
   }
   const continuous=[]
   for(let i=0;i<rows.length;i++){
    let [t,r,h]=rows[i], w=smooth(.76,1.27,t),center=t<=1?a.clone().lerp(b,t):b.clone().lerp(c,t-1)
    let ax=u.clone().lerp(v,w).normalize()
    let right=xu.clone().lerp(xv,w).normalize()
    let out=right.clone().cross(ax).normalize()
    if(arm){
     curve(t,center,ax,right)
     // Sink the crown into the inclined armhole and let the cloth fall from it.
     const ease=1-smooth(.01,.57,t)
     if(t<=0){
      const rise=[87,85,82,77,65,43][sleeveProfile.findIndex(r=>r[0]===t)]
      const breadth=[119,140,157,171,176,178][sleeveProfile.findIndex(r=>r[0]===t)]
      center.copy(a).addScaledVector(Y,rise).addScaledVector(X,side*(breadth-r-145))
     }
     if(t>0&&t<.5){center.x-=side*3.5*ease;center.y+=43*(1-smooth(0,.32,t))}
     ax.lerp(Y,ease*.80).normalize()
     right.lerp(X,ease*.84).normalize();out.copy(right).cross(ax).normalize()
     right.copy(ax).cross(out).normalize()
     continuous.push([right.clone(),out.clone(),ax.clone()])
    }
    for(let j=0;j<N;j++){
     let an=tau*j/N,sa=sin(an),ca=cos(an)
     let dx=r*sa,dz=h*ca
     let q=center.clone().addScaledVector(right,dx).addScaledVector(out,dz)
     if(trouser){
      if(cutTrouser){
       const rel=drape[i*N+j][0]
       q.addScaledVector(right,rel*sa).addScaledVector(out,rel*ca)
       q.x+=side*(-3.0*bell(t-1.12,.38)+1.6*bell(t-.7,.2))
       q.z-=8.4*bell(t-1.42,.38)
       if(fitted){
         q.z+=(lengthwise-1)*36*ca*smooth(.33,1.1,t)
         if(!sock)q.y-=(pressedCut?9:5)*smooth(1.54,2,t)
         if(sock&&t<=(jogger?1.998:1.965))q.y+=(jogger?14:3)*smooth(1.67,1.95,t)
       }
       q.y+=smooth(1.72,2,t)*(6+6*ca+2*sin(an*3-.5*side))
      }else{
      const pleat=5.7*bell(sa,.11)*smooth(.1,.59,t)+1.8*sin(6*an+.25*t)+1.6*sin(7*an+2*t)+3.4*cos(3*an+5*t)*bell(t-1.86,.18)+1.55*sin(7*an+4*t)*bell(t-1.06,.16)
      q.addScaledVector(out,ca*pleat)
      q.x+=side*(2.6*bell(t-.24,.43)+1.4*cos(an*4+.29*t))
      if(t>.80)q.z-=3.1*bell(t-1.06,.052)*max(0,-ca)
      if(t>1.74)q.y+=smooth(1.74,2.04,t)*(-23+16*max(0,ca))+3*(cos(an*3+.66)-.7*cos(an*5))*smooth(1.74,2,t)
      }
      if(t<.7&&upper){
       // Matched half-waists, articulated on a common centre seam. Only release
       // the two inner edges beyond the saddle, blending to the drape on each leg.
       const y=6-405*t,sideSin=side*sa,inside=max(0,-sideSin)
       const w=137+9*smooth(-.10,.15,t)-8*smooth(.18,.45,t)
       const f=106+11*smooth(-.08,.28,t)
       const b=-93-10*smooth(-.08,.28,t)
       const h=smooth(.145,.57,t),open=smooth(.29,.565,t)
       const finish=smooth(.185,.645,t)
       const medial=sideSin>=0?sideSin:0
       const x=side*w*mix(medial,.5+.5*sideSin,h)
       const zz=mix(b,f,(1+Math.sign(ca)*pow(abs(ca),.82))/2)*(1-.28*inside*open)-2.65*bell(x,8)*ca
       const loc=V(x,y+inside*inside*22*open,zz).applyQuaternion(upper.quaternion).add(upper.position)
       if(sideSin<-.0001&&t<.23)loc.x-=side*1.2*inside
       q.lerp(loc,1-finish)
      }
     }
     if(!arm&&!trouser&&t<.89){
      let blend=smooth(.89,.49,t)
      q.lerp(a.clone().lerp(b,.67).add(V(39*sa,6,41*ca)),blend)
     }
     if(fittedArm){
       const m=sleeveCut.field[i*N+j]
       q.addScaledVector(right,sa*m.delta).addScaledVector(out,ca*m.delta).addScaledVector(ax,m.lift)
       const settle=smooth(.12,-.17,t)
       q.x-=side*((sleeveCut.inset-3.1)*settle+1.8*smooth(.158,-.07,t))
       q.y+=settle*(6.1-max(0,sa*side)*3.3-2.35*ca*ca)
       q.z-=3*settle
     }
     if(sleeveGuard){
      const node=reglan.field[i*N+j]
      q.addScaledVector(right,sa*node.d).addScaledVector(out,ca*node.d).addScaledVector(ax,node.e)
      if(i<reglan.coat)q.x+=side*4*smooth(-.04,.59,t)
     }
     if(arm&&t<.28){
      // Shallow set-in armhole: the upper seam rolls gently in profile.
      const cap=1-smooth(-.165,.26,t)
      q.z+=13*cap
      q.y-=(side*dx*.08+ca*ca*8)*cap
      if(sleeveGuard){
        const top=smooth(.125,-.17,t)
        q.x-=side*(11*top+3.5*smooth(.18,-.05,t))
        q.y+=top*(4-4*ca*ca)-smooth(.05,-.10,t)*max(0,sa*side)*7
        q.z-=4*top
      }
     }

     att.setXYZ(i*N+j,q.x,q.y,q.z)
    }
    if(cuff&&t===2){
     cuff.position.copy(c);cuff.quaternion.copy(basis(right,ax,out))
    }
   }

   att.needsUpdate=true;mesh.geometry.computeVertexNormals();if(cargo)cargo()
   if(arm){
    const normals=mesh.geometry.attributes.normal
    const smoothNormal=V(0,0,0),base=V(0,0,0)
    for(let i=0;i<rows.length;i++){
     const [t,r,h]=rows[i],alpha=smooth(.14,.53,t)*(1-smooth(1.92,2,t))
     if(!alpha)continue
     const [X,Z,Y]=continuous[i]
     for(let j=0;j<N;j++){
      const an=tau*j/N,sn=sin(an),cs=cos(an)
      smoothNormal.copy(X).multiplyScalar(sn/r).addScaledVector(Z,cs/h).normalize().addScaledVector(Y,-(.016+.016*cs*cs)).normalize()
      const id=i*N+j
      base.fromBufferAttribute(normals,id).lerp(smoothNormal,sleeveGuard?.41*alpha:fittedArm?.315*alpha:alpha).normalize()
      normals.setXYZ(id,base.x,base.y,base.z)
     }
    }
    normals.needsUpdate=true
   }
   return att
 }
}
function makeSkirt(lod){
 let g=group(null,'skirt')
 const rows=[[819,136,109,-94],[876,144,112,-99],[918,149,114,-104],[940,151,115,-106],[962,154,116,-108],[990,157,119,-110],[1048,164,124,-114],[1104,170,129,-118],[1164,176,134,-121],[1200,179,136,-123],[1215,180,138,-124],[1219,180,137,-123],[1220,177,134,-120],[1214,176,133,-119],[1200,175,132,-118]]
 let sectionRows=lod===0?rows:lod===1?[0,2,4,7,10,12].map(i=>rows[i]):[rows[0],rows[4],rows[7],rows[11]]
 let mesh=loft(g,mat(0xffffff,.93,0,{side:T.DoubleSide}),sectionRows,[68,22,8][lod],(q,a,i,y,x,z)=>{
  let k=smooth(862,1220,y),e=cos(a),s=sin(a)
  let t=a+.024*sin(4*a+.7)*k+.016*cos(2*a+3*k),u=abs(sin(t)),sc=Math.sign(s)
  // The front panel stays pressed, with soft vertical flutes breaking at the sides.
  let drape=3.6*sin(7*t+.8)+2.8*cos(10*t-.2)+1.7*cos(13*t+2.4)
  let fold=5.5*bell(u-.78+.016*sc,.09)-6.2*bell(u-.62+.035*sc,.062)+2.8*bell(u-.51+.024*sc,.092)
  let f=3*Math.tanh((drape*(.54+.44*u)+fold)*(.032+.098*k))
  q[0]+=f*s*e*e;q[1]+=k*(s**4*2.2+cos(7*t)*.72+.21*f);q[2]+=f*e
  if(!lod){
    const cuff=smooth(982,1219,y)
    const waist=smooth(951,903,y)
    const r=abs(s),edge=bell(r-.82,.066)
    const central=sin(5*t+.38)*smooth(955,1023,y)
    const pull=bell(y-985+24*(s-.18),12)*bell(x,87)
    const seam=bell(e,.11)
    q[0]*=1-.168*cuff-.022*waist
    q[2]*=1-.098*cuff
    q[2]+=e*(1.53*central-2.4*pull-1.95*edge)
    q[1]+=5.1*r*r*cuff
    const shade=(.91+.048*e+.04*f-.21*bell(y-937,32)-.15*pull-.104*edge-.11*seam+.067*central-.06*cuff)
    q[5]=col(0x414146).multiplyScalar(shade*(i>=sectionRows.length-2?.66:1))
    return
  }
  if(lod===2&&y<=962){q[0]*=.90;q[2]*=.90}
  q[5]=col(0x414145).multiplyScalar((.88+.054*e+.049*f-.22*bell(y-940,54))*(i>=sectionRows.length-2&&lod===0?.65:1))
 },0,834)
 if(!lod)darkOutline(mesh,1.9,0x252228)
 let pos=mesh.geometry.attributes.position,raw=pos.array.slice()
 g.userData.fit=(knees,walk,pitch,shell,hip)=>{
   const cc=cos(g.rotation.y),ss=sin(g.rotation.y)
   // Project the two moving leg surfaces into the skirt frame. One shared front
   // and one shared back panel distribute tension, with no separate knee bumps.
   let fore=0,aft=0
   for(const vertices of shell)for(let j=0;j<vertices.count;j++){
    let y=vertices.getY(j)-hip.y
    if(y< -416||y> -162)continue
    let x=vertices.getX(j)-hip.x,z=vertices.getZ(j)-hip.z
    let dx=x*cc-z*ss,dz=z*cc+x*ss
    const e=smooth(124,385,-y),w=mix(153,180,e)
    const depth=sqrt(max(.1,1-(dx/w)**2))
    let gap=abs(dz)+[8,12,21][lod]-depth*(dz>0?mix(116,137,e):mix(107,124,e))
    gap*=smooth(416,382,-y)
    gap/=max(.24,smooth(110,358,-y)*smooth(0,.58,depth))
    if(dz>0)fore=max(fore,gap);else aft=max(aft,gap)
   }
   g.userData.ease=[fore,aft]
   for(let i=0;i<pos.count;i++){
    let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    if(y>-38||abs(z)<.1)continue
    const tuck=sin(pitch)*max(0,-y)*smooth(0,70,z)*(1-smooth(145,253,-y))
    const e=smooth(110,358,-y),scale=(z>0?137:124)
    const sweep=(z>0?fore:-aft)*e*smooth(0,.59,abs(z)/scale)
    pos.setZ(i,z-tuck+sweep)
   }
   pos.needsUpdate=true
   mesh.geometry.computeVertexNormals()
 }
 mesh.frustumCulled=false
 g.userData.move=(advance,bounce,turn)=>{
  let k=abs(advance)
  for(let i=0;i<pos.count;i++){
   let x=raw[i*3],y=raw[i*3+1],z=raw[i*3+2],a=smooth(0,385,-y),side=x/180,ending=smooth(125,385,-y)
   const w=advance*side*ending
   pos.setXYZ(i,x+turn*a*1.7,y+ending*(w*1.25+1.2*bounce),z+w*2.2+turn*a*3.8)
  }
  pos.needsUpdate=true
  if(!advance&&!bounce&&!g.userData.wasMoving)return
  if(!advance&&!bounce)mesh.geometry.computeVertexNormals()
  g.userData.wasMoving=!!(advance||bounce)
 }
 return g
}
