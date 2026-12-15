// W1…W11. All dimensions are metres in the surveyed plan, +Y north.
// The aperture has a flat leaf even where the returns on either side curve.
window.Show18=(()=>{
 const {sin,cos,PI,hypot,min,max}=Math
 const along=(d,s,t)=>[d.x+cos(d.angle)*s-sin(d.angle)*t,d.y+sin(d.angle)*s+cos(d.angle)*t]
 const bays=window.ANS_BAYS14.map(q=>({...q,items:[]}))
 const home=new T.Group(),live=new T.Group()
 home.position.set(260,0,18);home.add(live);D.add(home)
 const crew=[],state={night:0,bay:null,phase:'영업',staff:0}
 let geom,positions,normals,colors,towel,night=null,active=null
 function build(out,toGeo,f4,vcGeo,VC,mannequin,bag,plinth){
  const mark=()=>out.p.length
  const range=(start,x,y)=>({start,end:mark(),x,y})
  let base
  function record(i,n,x,z,c,dress=false){
   const b=bays[i],d=b.door
   b.items.push({...range(n,x,-z),dist:hypot(x-d.x,-z-d.y),tint:VC(c),dress,axis:d.angle})
  }
  function back(i,B,R,accent){
   const b=bays[i],d=b.door,{wall,slot,angle:a}=d
   const lengths=wall.slice(1).map(([x,y],j)=>hypot(x-wall[j][0],y-wall[j][1]))
   const w=lengths.reduce((s,v)=>s+v,0),inset=max(.19,(w-3.2)/2)
   Case19.start(i,b,wall,w,inset,lengths)
   let u=0
   for(let j=0;j<lengths.length;j++){
    const [x,y]=wall[j],[X,Y]=wall[j+1],L=lengths[j],dx=(X-x)/L,dy=(Y-y)/L
    const p=(t,z,r)=>[x+t*dx+dy*r,z,-y-t*dy+dx*r]
    const face=(l,h,t,v,r,col)=>f4(B,p(l,t,r),p(h,t,r),p(h,v,r),p(l,v,r),VC(col))
    const cut=j===slot
    face(0,L,cut?2.4:.5,5.2,0,'#E8D9BF')
    const lo=max(0,inset-u),hi=min(L,w-inset-u)
    if(hi>lo)face(lo,hi,cut?2.4:1.5,4.3,.026,accent)
    u+=L
   }
   // The concealed hinge is on the shop face. A narrow dark reveal
   // under the matching veneer reads as a joint without a protruding pull.
   const n=mark()
   function timber(width,height,depth,t,c){
    const [x,y]=along(d,0,t)
    vcGeo(out,new T.BoxGeometry(width,height,depth),c,x,1.45,-y,a)
   }
   timber(.8,1.9,.069,.045,'#271B14')
   timber(.796,1.896,.011,.005,'#E8D9BF')
   b.leaf=range(n,...along(d,-.4*d.side,.09))
   const cloth=mark()
   function pleat(k){
    const v=k/5,l=min(R.length-2,Math.floor(v)),t=v-l
    const point=idx=>{const p=R[idx],r=k%2?.065:.107;return [p[0]-p[2]*r,-p[1]+p[3]*r]}
    const [x,z]=point(l),[X,Z]=point(l+1)
    return h=>[x+(X-x)*t,h,z+(Z-z)*t]
   }
   for(let k=0;k<5*(R.length-1);k++){
    const p=pleat(k),q=pleat(k+1)
    f4(out,p(.56),q(.56),q(5.18),p(5.18),VC(k%2?'#655347':'#554439'))
    f4(out,p(.51),q(.51),q(.56),p(.56),VC('#B79D6C'))
   }
   b.shade=range(cloth,0,0)
  }
  return {back,
   mannequin(i,x,y,z,a,c){const n=mark();mannequin(out,x,y,z,a,c);record(i,n,x,z,c,true)},
   plinth(i,...args){base=mark();plinth(out,...args)},
   bag(i,x,y,z,a,c){bag(out,x,y,z,a,c);record(i,base,x,z,c)},
   finish(){
    const n=mark()
    vcGeo(out,new T.BoxGeometry(.177,.154,.047),'#A5DEDA',0,-.012,0,0)
    vcGeo(out,new T.BoxGeometry(.171,.051,.078),'#D8EFED',0,.046,0,0)
    towel=range(n,0,0)
    geom=toGeo(out)
    const a=geom.attributes
    positions=a.position.array.slice();normals=a.normal.array.slice();colors=a.color.array.slice()
    move(towel,0,0,0,true)
    for(const b of bays){
     b.items.sort((i,j)=>i.dist-j.dist)
     for(let j=0;j<b.items.length;j++){
      const item=b.items[j],t=item.tint
      item.swap=b.items[(j+1)%b.items.length].tint
      item.indices=[]
      for(let i=item.start;i<item.end;i+=3)
       if(Math.abs(colors[i]-t.r)+Math.abs(colors[i+1]-t.g)+Math.abs(colors[i+2]-t.b)<1e-6)item.indices.push(i)
      item.changed=false
     }
     shade(b,0,1)
    }
    const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
    const mesh=new T.Mesh(geom,material);mesh.name='쇼윈도 · 진열품 및 가림막'
    Case19.attach(live)
    live.add(mesh)
   }
  }
 }
 function wall(box,mark,top){
  for(const b of bays){
   const d=b.door
   const {wall,slot}=d
   for(let i=1;i<wall.length;i++){
    const [x,y]=wall[i-1],[u,v]=wall[i],L=hypot(u-x,v-y),a=Math.atan2(v-y,u-x)
    const X=(x+u)/2-.05*sin(a),Y=(y+v)/2+.05*cos(a),done=mark(X,Y,a,true)
    const doorway=i-1===slot
    if(doorway)box(X,Y,0,L,.08,.5,'#5A3B26',a)
    const z=doorway?2.4:0
    box(X,Y,z,L+.001,.08,top-z-.04,'#5A3B26',a)
    box(X,Y,top-.04,L+.002,.099,.04,'#3A2F25',a)
    done()
   }
   // Pack the shop face with the other walnut panels so that the wood
   // grain, reflection and illumination continue across the joint.
   const m=box(...along(d,0,.0845),.508,.784,.011,1.884,'#5A3B26',d.angle)
   if(m?.userData){m.userData.articulated=true;b.veneer=m;b.rot=NaN}
  }
 }
 function clearance(x,y,r){
  return bays.find(({door:d})=>{
   const s=(x-d.x)*cos(d.angle)+(y-d.y)*sin(d.angle)
   const t=-(x-d.x)*sin(d.angle)+(y-d.y)*cos(d.angle)-.09
   return hypot(max(0,Math.abs(s)-.52),max(0,-t,t-1.5))<r+.04
  })
 }
 function shade(b,amount,scale){
  if(b.cloth===amount&&b.low===scale)return
  const a=geom.attributes.position
  for(let i=b.shade.start+1;i<b.shade.end;i+=3)
   a.array[i]=amount===0?.5:1.2+3.98*scale-amount*(5.18-positions[i])*(.69+3.98*scale)/4.67
  b.cloth=amount;b.low=scale;a.needsUpdate=true
 }
 function turn(b,angle,scale){
  if(b.rot===angle&&b.height===scale)return
  const {start,end,x,y}=b.leaf,c=cos(angle),s=sin(angle),a=geom.attributes
  Case19.move(b,angle,scale,x,y)
  const m=b.veneer
  if(m?.userData.rewrite){
   const [u,v]=along(b.door,0,.0845),dx=u-x,dy=v-y
   m.position.set(x+dx*c-dy*s,.854+.596*scale,-y-dx*s-dy*c)
   m.scale.y=.692+1.192*scale
   m.rotation.y=b.door.angle+angle
   m.updateMatrix();m.userData.rewrite()
  }
  for(let i=start;i<end;i+=3){
   const X=positions[i]-x,Z=positions[i+2]+y
   a.position.array[i]=x+X*c+Z*s
   a.position.array[i+1]=positions[i+1]>1.2?1.2+(positions[i+1]-1.2)*scale:positions[i+1]
   a.position.array[i+2]=-y+Z*c-X*s
   a.normal.array[i]=normals[i]*c+normals[i+2]*s
   a.normal.array[i+2]=normals[i+2]*c-normals[i]*s
  }
  a.normal.needsUpdate=a.position.needsUpdate=true;b.rot=angle;b.height=scale
 }
 function move(item,x,y,h,hide,changed,tilt=0){
  const a=geom.attributes
  if(item.changed!==changed){
   const tint=changed?item.swap:item.tint
   for(const i of item.indices)tint.toArray(a.color.array,i)
   item.changed=changed;a.color.needsUpdate=true
  }
  if(item.hide===hide&&(hide||item.X===x&&item.Y===y&&item.h===h&&item.tilt===tilt))return
  const u=sin(item.axis),v=cos(item.axis),c=cos(tilt),s=sin(tilt)
  for(let i=item.start;i<item.end;i+=3){
   a.position.array[i]=hide?0:positions[i]+x-item.x
   a.position.array[i+1]=hide?0:positions[i+1]+h
   a.position.array[i+2]=hide?0:positions[i+2]-y+item.y
   if(item.dress&&(tilt||item.tilt)){
    // A dressed 1.925 m figure passes under the 1.9 m soffit at an
    // angle, supported on the rim of its 270 mm base.
    const r=(positions[i]-item.x)*u+(positions[i+2]+item.y)*v,z=positions[i+1]-.5
    const dr=(c-1)*r-s*z
    a.position.array[i]+=dr*u;a.position.array[i+2]+=dr*v
    a.position.array[i+1]+=(c-1)*z+s*(r+.27)
    const o=normals[i]*u+normals[i+2]*v,dn=(c-1)*o-s*normals[i+1]
    a.normal.array[i]=normals[i]+dn*u;a.normal.array[i+2]=normals[i+2]+dn*v
    a.normal.array[i+1]=normals[i+1]*c+s*o
   }
  }
  if(item.dress)a.normal.needsUpdate=true
  a.position.needsUpdate=true
  Object.assign(item,{X:x,Y:y,h,hide,tilt})
 }
 const step=u=>max(0,min(1,u)),ease=u=>step(u)**2*(3-2*step(u))
 function worker(i,x,y,h,yaw,t,hand=null,walk=0){
  if(!crew[i]){
   const m=window.makePerson(T,{id:i?6:10,coat:i?0x274441:0x283652,trousers:0x24252B,
    scarf:0xC2A370,shadow:false,castShadow:false,scale:.968})
   // Keep the visitor rig and the wrists, without the shopping bags.
   m.traverse(o=>{
    if(!o.isSkinnedMesh)return
    const g=o.geometry,{skinIndex,position:p}=g.attributes
    const grip=o.skeleton.bones.findIndex(z=>z.name===(i?'grip-1':'grip1'))
    const ids=g.index.array,keep=[]
    for(let j=0;j<ids.length;j+=3){
     const v=ids[j]
     if(skinIndex.getX(v)===grip&&hypot(p.getX(v),p.getY(v),p.getZ(v))>.062)continue
     keep.push(v,ids[j+1],ids[j+2])
    }
    g.setIndex(keep)
   })
   m.name='쇼윈도 진열 담당 '+(i+1);crew.push(m);live.add(m)
  }
  const person=crew[i]
  person.visible=true;person.rotation.y=yaw;person.position.set(x,h,-y)
  person.setPose({time:t,distance:t*1.22,speed:walk,look:sin(1.27*t+i)*.14,hand})
 }
 function reset(b,completed){
  if(completed)b.changed=!b.changed
  for(let g of b.items)move(g,g.x,g.y,0,false,!!b.changed)
  active=null
 }
 // Use the closest existing public or service entrance, not a path through
 // the case. Positions below follow the same ring as the outside glass.
 function inspect(b,t,i){
  const d=b.door
  const [X,Z]=window.FACADE_JSON.SHOP_DOOR.rows[[10,4,4,8,3,3,7,2,11,1,9][b.id-1]]
  const s=sin(d.angle),c=cos(d.angle)
  const q=max(0,t-i*.75)
  const a=along(d,i?.29:-.24,1.18)
  const exit=[X-260,18-Z],last=[b.X-260+s*2.55+(i?.48:-.48)*c,18-b.Z-c*2.55+(i?.48:-.48)*s]
  const outside=[exit[0]+s*2.55,exit[1]-c*2.55]
  const inside=[exit[0]-s*2.45,exit[1]+c*2.45]
  const route=[a,inside,outside,last]
  let remaining=q*1.38
  for(let j=0;j<3;j++){
   const [x,y]=route[j],[u,v]=route[j+1],l=hypot(u-x,v-y)
   if(remaining<l){
    const f=remaining/l
    return worker(i,x+(u-x)*f,y+(v-y)*f,.018+.277*(j===2?1:j===1?step(2*f):0),
     Math.atan2(u-x,y-v),t,null,1.33)
   }
   remaining-=l
  }
  worker(i,...last,.295,d.angle+PI+(i?.13:-.13),t)
 }
 function work(b,t){
  const {door:d,items}=b,a=d.angle,side=d.side,n=items.length
  const clean=t>=25&&t<33,install=t>=33
  const portion=install?(53-t)/20:(t-5)/20
  const count=step(portion)*n
  const idx=min(n-1,Math.floor(count)),g=items[idx]
  const span=step(count-idx),swipe=sin(5.2*t)
  state.phase=t<5?'가림막':t<25?'근거리 반출':clean?'닦기':t<53?'원거리 반입':t<59?'마감':'거리 확인'
  state.removed=items.filter((q,i)=>count>=i+1).length
  for(let j=0;j<n;j++){
   const q=items[j],v=step(count-j)
   if(v===0||v===1){move(q,q.x,q.y,0,v===1,install?!b.changed:!!b.changed);continue}
   // Slide along the cleared part of the platform before going through the
   // jamb. The helper receives the display on the shop side.
   const r=ease((v-.22)/.36),p=ease((v-.58)/.35)
   const [x,y]=along(d,0,-.58+1.07*p)
   const tilt=q.dress?.49*(ease((v-.55)/.17)-ease((v-.93)/.07)):0
   move(q,q.x+(x-q.x)*r,q.y+(y-q.y)*r,.012*sin(v*PI)-.45*ease((p-.86)/.14),false,install?!b.changed:!!b.changed,tilt)
  }
  if(t>=59){for(let i=0;i<2;i++)inspect(b,t-59,i);return}
  const open=ease((t-2)/2)-ease((t-54)/2)
  const reach=d.reach?0:ease((count-.95)/.37)
  const near=items[max(0,idx-1)],f=ease(span/.25)
  const follow=max(0,(near.dist+(g.dist-near.dist)*f)-.97)
  const pass=ease((span-.47)/.40)-ease((span-.90)/.10)
  const from=along(d,side*(-.28+.35*open-.16*pass),1.25-.96*open+.68*pass)
  const wipe=ease((t-25)/2)-ease((t-30)/2)
  const [x,y]=along(d,side*(follow*(1-wipe)+.39*wipe),-.19)
  const hand=clean?[.18+swipe*.25,1.05+.18*cos(t*4),.48]:t>4&&t<54?[.14,1.07+.13*sin(span*PI),.49]:null
  worker(0,from[0]+(x-from[0])*reach,from[1]+(y-from[1])*reach,.018+.49*reach,
   a+reach*side*1.07,t,hand,reach&&span<.25?.76:0)
  if(clean){
   const m=crew[0],p=m.position,yaw=m.rotation.y,[u,h,v]=m.userData.r11.hands[1]
   move(towel,p.x+u*cos(yaw)+v*sin(yaw),-p.z+u*sin(yaw)-v*cos(yaw),p.y+h,false)
  }
  const helper=along(d,.33*side,1.37)
  worker(1,...helper,.018,a,t,span>.56?[.09,1.13,.46]:null)
 }
 // The same batch moves between the exterior live layer and the selected
 // floor. Its geometry must stay out of the baked colour/depth image.
 function tick(scene,t,dark,scales=null){
  if(!geom)return
  const parent=scene||home
  if(live.parent!==parent)parent.add(live)
  if(!dark&&night!==null){
   if(active)reset(active,t-night>=53)
   night=null
  }
  if(dark&&night===null){
   night=typeof debugMode!=='undefined'&&debugMode&&paused?0:t
   active=bays[[4,0,1,2,3,5,6,7,8,9,10][state.night++%11]]
   state.bay=active.id
  }
  const u=t-night
  if(active&&u>=87)reset(active,true)
  if(!active||u<25||u>=33)move(towel,0,0,0,true)
  for(const b of bays){
   const d=b.door,index=window.FLOORVIEW.wallGroup(sin(d.angle),cos(d.angle))-1
   const height=scales?scales[index]:1
   const rot=active===b?ease((u-2)/2)-ease((u-54)/2):0
   const cover=active===b?ease(u/2.5)-ease((u-56)/3):0
   turn(b,d.side*rot*PI*.5,height)
   shade(b,cover,height)
  }
  if(active)work(active,u)
  else{
   for(let p of crew)p.visible=false
   state.phase=dark?'완료':'영업';state.removed=0
  }
  state.staff=active?2:0
 }
 return {build,wall,clearance,tick,state,bays,detach(){
  for(const b of bays)b.veneer=null
  home.add(live)
 }}
})()
