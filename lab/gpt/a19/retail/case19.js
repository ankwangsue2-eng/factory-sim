// A 3.2 by 2.8 m campaign wraps around the actual bent rear panel.
// UV follows arc length along the wall. At a service cut, split at the jambs and
// at 2.4 m so the print on the door follows the moving door instead of sealing it.
window.Case19=(()=>{
 const groups=new Map(),ids=['ORLAVIN','HALVIQUE','HALVIQUE','FERNOLE','ORLAVIN','VALDREN','VALDREN','ONYVERE','ONYVERE','paleyne','VALDREN']
 function start(i,b,wall,w,inset,lengths){
  const key='1F_쇼윈도_W'+b.poster+'_'+ids[b.poster-1]
  if(!R19Art.has(key))return
  let tex=R19Art.use(key)
  let a=groups.get(tex.name)
  if(!a)groups.set(tex.name,a={tex:tex.texture,p:[],uv:[]})
  let u=0
  b.r19=[]
  for(let j=0;j<lengths.length;j++){
   const [x,y]=wall[j],[X,Y]=wall[j+1],L=lengths[j],dx=(X-x)/L,dy=(Y-y)/L
   const l=Math.max(inset-u,0),h=Math.min(w-inset-u,L)
   if(h>l+.0001){
    for(let band=0;band<2;band++){
     let bottom=band?2.4:1.5,top=band?4.3:2.4
     const leaf=!band&&j===b.door.slot,offset=leaf?.014:.032
     let k=a.p.length
     for(let [t,z] of [[l,bottom],[h,bottom],[h,top],[l,bottom],[h,top],[l,top]]){
      a.p.push(x+t*dx+dy*offset,z,-y-t*dy+dx*offset)
      a.uv.push(tex.x+(t+u-inset)/(w-2*inset)*tex.w,tex.y+(z-1.5)/2.8*tex.h)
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
  const sn=Math.sin(angle),cs=Math.cos(angle)
  for(let {k,a,leaf} of b.r19){
   for(let j=k;j<k+18;j+=3){
    let X=a.p[j],H=1.2+(a.p[j+1]-1.2)*scale,Z=a.p[j+2]
    if(leaf)a.pos.setXYZ(j/3,x+(X-x)*cs+(Z+y)*sn,H,-y+(Z+y)*cs-(X-x)*sn)
    else a.pos.setXYZ(j/3,X,H,Z)
   }
   a.pos.needsUpdate=true
  }
 }
 return {start,attach,move}
})()
