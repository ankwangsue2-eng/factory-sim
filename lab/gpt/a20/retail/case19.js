window.Case19=(()=>{
 const groups=new Map(), labels={5:'paleyne',6:'HALVIQUE',7:'ONYVÈRE',8:'FERNOLÉ',9:'QUIVELLE',10:'TALVÉO'}
 // Each bay has a separate picture, even when the stone aperture is shared.
 const photos={
  2:'W2_HALVIQUE',22:'W3_HALVIQUE',13:'H1_HALVIQUE',
  4:'W4_FERNOLE',21:'F1_FERNOLE',
  5:'T1_TALVEO',23:'T2_TALVEO',15:'T3_TALVEO',
  8:'Q1_QUIVELLE',14:'Q2_QUIVELLE',
  9:'W9_ONYVERE',18:'W8_ONYVERE',
  12:'W10_paleyne',17:'P1_paleyne',24:'P2_paleyne'
 }
 // Keep the 19.11 bottle colours independent of the photograph.
 const colors=[
  ['#21364B','#AAD1CB'],['#823F38','#E5BC7E'],
  ['#154D47','#A7D2AC'],['#353A4F','#C8D4EB'],
  ['#88463D','#F6B893'],['#633A5E','#E6AEC9'],
  ['#171D2F','#E5BF7A'],['#854A58','#FFD5C6'],
  ['#CFB787','#382624'],['#71442C','#F7DBA2'],
  ['#537283','#DEEEEB'],['#E8B89D','#643A2D'],
  ['#872C40','#F5C991'],['#372B30','#D6B789'],
  ['#33665D','#DBD5A3']]
 function start(i,b,wall,w,inset,lengths){
  const [bg,fg]=colors[i],label=labels[b.store],key='1F_쇼윈도_'+photos[b.id]
  const tex=R19Art.use(key)
  b.campaign1912={label,key,pack:tex.name,rect:tex.rect,bg,fg}
  let a=groups.get(tex.name)
  if(!a)groups.set(tex.name,a={tex:tex.texture,p:[],uv:[]})
  // Join neighbouring strips at the same offset point on a curved back.
  // Separate segment normals otherwise leave hairline gaps in the photo.
  const normals=lengths.map((L,j)=>[(wall[j+1][1]-wall[j][1])/L,(wall[j+1][0]-wall[j][0])/L])
  const joins=wall.map((_,j)=>{
   const [a,b]=normals[j-1]||normals[j],[c,d]=normals[j]||normals[j-1],k=1+a*c+b*d
   return [(a+c)/k,(b+d)/k]
  })
  let u=0
  const start20=lengths.slice(0,b.door.slot).reduce((v,t)=>v+t,0)
  const width20=Math.min(1.02,w*.273)
  const base20=start20>w-start20-.8?.053:w-width20-.053
  b.r19=[]
  for(let j=0;j<lengths.length;j++){
   const [x,y]=wall[j],[X,Y]=wall[j+1],L=lengths[j]
   const l=Math.max(base20-u,0),h=Math.min(base20+width20-u,L)
   if(h>l+.0001){
    for(let band=0;band<2;band++){
     let bottom=band?2.70:2.70-width20*.4375,top=band?2.70+width20*.4375:2.70
     const leaf=!band&&j===b.door.slot,offset=leaf?.014:.032
     let k=a.p.length
     for(let [t,z] of [[l,bottom],[h,bottom],[h,top],[l,bottom],[h,top],[l,top]]){
      const r=t/L,s=1-r
      a.p.push(s*x+r*X+offset*(s*joins[j][0]+r*joins[j+1][0]),z,
               -s*y-r*Y+offset*(s*joins[j][1]+r*joins[j+1][1]))
      a.uv.push(tex.x+(t+u-base20)/width20*tex.w,tex.y+((z-2.70)/(width20*.875)+.5)*tex.h)
     }
     b.r19.push({leaf,a,k})
    }
   }
   u+=L
  }
 }
 function attach(live){
  for(let a of groups.values()){
   const g=new T.BufferGeometry()
   a.pos=new T.Float32BufferAttribute(a.p,3).setUsage(T.DynamicDrawUsage)
   g.setAttribute('position',a.pos);g.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2))
   const m=new T.Mesh(g,new T.MeshBasicMaterial({map:a.tex,side:T.FrontSide,toneMapped:false}))
   m.name='R19 · 쇼윈도 캠페인';m.frustumCulled=false;live.add(m)
  }
 }
 function move(b,angle,scale,x,y){
  if(!b.r19)return
  const sn=Math.sin(b.door.angle),cs=Math.cos(b.door.angle)
  for(let {k,a,leaf} of b.r19){
   for(let j=k;j<k+18;j+=3){
    let X=a.p[j],H=1.2+(a.p[j+1]-1.2)*scale,Z=a.p[j+2]
    if(leaf){
      let d=(.40*b.door.side-((X-x)*cs-(Z+y)*sn))*angle
      a.pos.setXYZ(j/3,X+d*cs,H,Z-d*sn)
     }
    else a.pos.setXYZ(j/3,X,H,Z)
   }
   a.pos.needsUpdate=true
  }
 }
 return {start,attach,move,clear20:new T.MeshLambertMaterial({color:0xceeeee,transparent:true,depthWrite:false,opacity:.085,side:T.DoubleSide})}
})()
