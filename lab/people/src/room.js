// A compact, cutaway stage generated from the same geometry as the crowd grid.
// Bake directional colour into static triangles. One atlas for all counter signs.
function fitout(T,f){
 let d=f.src,p=f.p,b=f.b,scene=new T.Group(),xyz=[],col=[],tri=[],rng=rng32(1461)
 const ax=new T.Vector3(),tiles=[],labels=[],L=b?-16.2:-60,wood=0xaa7150,dark=0x524437,ivory=0xfff4da,brass=0xc89555,green=0x355e57
 function vtx(x,h,y,c,t){xyz.push(x,h,y);col.push((c>>16&255)*t/255,(c>>8&255)*t/255,(c&255)*t/255)}
 function poly(P,h,c){
   if(P.length<3)return
   let m=xyz.length/3,v=P.map(([x,y])=>new T.Vector2(x,y))
   for(let a of T.ShapeUtils.triangulateShape(v,[]))tri.push(m+a[0],m+a[1],m+a[2])
   for(let [x,y]of P)vtx(x,h,y,c,1)
 }
 function clip(P){
   let q=[]
   for(let i=0;i<P.length;i++){
    let a=P[i],z=P[(i+1)%P.length]
    if(a[1]>=L)q.push(a)
    if((a[1]>=L)!==(z[1]>=L))q.push([lerp(a[0],z[0],(L-a[1])/(z[1]-a[1])),L])
   }
   return q
 }
 function face(a,c,k){
   let m=xyz.length/3
   for(let t=0;t<4;t++)vtx(...a[t],c,typeof k==='number'?k:k[t])
   tri.push(m,m+1,m+2,m,m+2,m+3)
 }
 function box(x,y,a,w,h,z,H,c,off=0,front=0,plain=false){
   const r=Math.cos(a),s=Math.sin(a)
   x+=off*r+front*s;y+=-off*s+front*r
   let u=w*.5*r,v=-w*.5*s,j=h*.5*s,k=h*.5*r,M=z+H
   let top=[[x-u-j,M,y-v-k],[x+u-j,M,y+v-k],[x+u+j,M,y+v+k],[x-u+j,M,y-v+k]]
   face(top,c,1)
   if(!H)return
   const tones=[.83+.087*s,.765-.076*r,.91-.095*s,.853+.079*r]
   for(let i=0;i<4;i++){
    let a=top[i],b=top[(i+1)%4],t=tones[i],d=H>.3?t*.81:t*.96
    face([[a[0],z,a[2]],[b[0],z,b[2]],b,a],c,[d,d,t,t])
   }
 }
 function disk(x,y,z,r,c,N=9){
   let m=xyz.length/3
   for(let i=0;i<N;i++){let a=i*TAU/N;vtx(x+r*Math.cos(a),z,y+r*Math.sin(a),c,1);if(i>=2)tri.push(m,m+i-1,m+i)}
 }
 const tile=document.createElement('canvas');tile.width=tile.height=1024
 const ctx=tile.getContext('2d');ctx.scale(.5,.5)
 function sign(x,y,a,h,w,H,str,style='#1c4641',ink='#fff2cf',off=0,side=0){
   let k=labels.length,u=k%4*512,t=(k>>2)*128
   if(t>=2048)return
   ctx.fillStyle=style;ctx.fillRect(u,t,512,128)
   ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.font='bold 56px sans-serif';ctx.fillText(str,u+256,t+66,460)
   ctx.fillRect(u+10,t+8,492,3);ctx.fillRect(u+10,t+117,492,3)
   let co=Math.cos(a),si=Math.sin(a),A=[]
   x+=off*co+side*si;y+=-off*si+side*co
   for(let [j,i]of [[-1,-1],[1,-1],[1,1],[-1,1]])A.push([x+j*w*.5*co,h+i*H*.5,y-j*w*.5*si,(u+256+j*255)/2048,1-(t+64-i*63)/2048])
   labels.push(A)
 }
 const outer=clip(d.boundary)
 poly(outer,-.012,0xe8dfce)
 for(let [id,n,k,P]of d.zones){
   let q=clip(P);if(q.length<3)continue
   if(k==='cos'||k==='lux'||id==='B12'||id==='B15'||id==='B16')poly(q,-.010,k==='cos'?0xe6d1bd:0xd9c3ae)
   if(b&&['B1-25','B1-26'].includes(id))poly(q,-.009,0xf1e6d4)
   if(k==='staff'||k==='wc')poly(q,-.009,0xc6cac0)
 }
 for(let i=0;i<outer.length;i++){
  let [x,y]=outer[i],[u,v]=outer[(i+1)%outer.length],l=Math.hypot(x-u,y-v)
  box((x+u)/2,(y+v)/2,Math.atan2(y-v,u-x),l,.21,-.78,.75,0x726453)
 }
 for(let P of d.cores){
   let q=clip(P);if(q.length<3)continue
   if(P!==d.cinema&&P.length<80)poly(q,-.006,0xbcb8a9)
 }
 if(d.cinema)poly(d.cinema,.047,0x385552)
 // Tile inlays and grain are restricted to the public floor, outside the auditorium.
 
 for(let y=L+.68;y<27;y+=2.1){
  let span=[]
  for(let i=0;i<outer.length;i++){
   let [x1,y1]=outer[i],[x2,y2]=outer[(i+1)%outer.length]
   if((y1>y)!==(y2>y))span.push(lerp(x1,x2,(y-y1)/(y2-y1)))
  }
  if(span.length===2&&Math.abs(span[1]-span[0])>.54)box((span[0]+span[1])/2,y,0,Math.abs(span[1]-span[0])-.52,.015,-.004,0,0xdacebc)
 }
 const shades=[0x35584a,0x95623e,0x994c39,0x2e4959,0x77414d,0x685744,0x487575]
 const accent=[0xc37b55,0xe39e58,0xfff6e2,0x734b39,0x809678,0x283735,0x92a1a8,0xdeaea5]
 const tone=()=>accent[~~(rng()*accent.length)]
 for(let [kind,x,y,w,h,a,H,tag]of d.items){
  if(y<L&&kind!=='escal')continue
  if(kind==='escal'&&b){h=3.2;y=L+h/2}
  let local=(W,D,z,Z,c,u=0,v=0)=>box(x,y,a,W,D,z,Z,c,u,v)
  let tint=shades[(parseInt(String(tag).replace(/\D/g,''))||1)%shades.length]
  if(kind==='edge'||kind==='wall'||kind==='film'||kind==='partition'){
    if(kind==='edge'&&!b&&y>29&&Math.abs(x-300)<4.3)continue
    local(w,h,0,H,kind==='film'?0x416560:kind==='edge'?0xaac3bc:0xe5d4ba)
    local(w,h+.036,H,.05,kind==='film'?brass:kind==='edge'?green:0xab8466)
    if(w>1.5)local(w,h+.06,0,.105,0x87664e)
    continue
  }
  if(kind==='table'){
   local(w+.06,h+.055,.003,0,0xd4c4ad);local(w*.55,h*.34,0,H-.065,0x8e6b50)
   local(w,h,H-.066,.066,0xcd996c)
   for(let u of [-.25,0,.25])local(w-.019,.006,H+.001,0,0xba875e,0,u*h)
   for(let i of [-.26,.26]){
     let x1=x+w*i
     for(let j of [-.23,.23]){
      if(rng()<.36)continue
      let z=y+j*h
      disk(x1,z,H+.003,.144,0x87573b);disk(x1,z,H+.005,.131,ivory)
      disk(x1,z,H+.007,.088,rng()<.6?0xb96c39:0x738555,7)
      local(.011,.187,H+.008,0,0x57412b,w*i+.164,j*h)
      local(.011,.187,H+.008,0,0x57412b,w*i+.184,j*h)
     }
   }
   local(.09,.127,H,.09,0x485a4c)
   continue
  }
  if(kind==='escal'){
    local(w,h,0,.18,0x3b4647)
    for(let i=0;i<11;i++)local(w-.22,.085,.184,.02,i===10?0xffbf60:0x98a8a6,0,h/2-.16-i*.26)
    for(let i of [-1,0,1]){local(.13,h,0,.82,0xb4cecc,i*(w/2-.065));local(.15,h,.82,.07,dark,i*(w/2-.065))}
    continue
  }
  local(w+.052,h+.055,.001,0,0xc7b9a4)
  if(['pos','info','service','return','pop','kiosk','counter','water'].includes(kind)){
   local(w-.03,h-.02,0,H-.1,tint);local(w+.02,h+.02,H-.1,.038,brass);local(w+.046,h+.03,H-.062,.062,ivory)
   if(kind==='service'||kind==='pos'||kind==='info'||kind==='pop'){
     local(.26,.16,H,.15,0x373839,-w*.32);local(.215,.174,H+.07,.068,0xa9d5c1,-w*.32)
     local(.19,.18,H,.129,wood,w*.34);local(.137,.137,H+.129,.071,0x739267,w*.34)
   }
   if(kind==='service'){
     // A steel prep station, wood trim and menu strip inside the kitchen.
     let rot=y>18?0:PI,back=y>18?-1:1
     local(w*.93,.026,.23,.036,brass,0,-back*(h/2+.002))
     for(let j=0;j<4;j++)local(.041,.028,.12,.633,wood,(j-1.5)*w*.19,-back*(h/2+.009))
     local(w*.86,.19,1.23,.072,0x77543b,0,1.42*back)
     local(w*.85,.12,1.295,.032,0xe3bf85,0,1.42*back)
     for(let k=-2;k<=2;k++){
       local(.117,.116,1.31,.147,ivory,k*w*.126,1.42*back)
       local(.096,.097,1.455,.023,brass,k*w*.126,1.42*back)
     }
   }
   if(kind==='return')sign(x,y,PI,1.24,1.56,.34,'TRAY   /   반납')
   if(kind==='pop')local(w,.15,H+.33,.073,wood,0,-.18)
  }else if(kind==='show'){
   local(w,h,0,.21,0x515d5c);local(w-.54,h-.96,.21,.61,tint);local(w-.93,h-2.85,.82,.37,0x333f43)
  }else{
   let shop=['cabinet','island','side','bag','art','display'].includes(kind)
   local(w,h,.012,H-.012,kind==='cook'?0xa8acac:kind==='gate'?wood:shop?0xd7b493:0xc9bcab)
   if(!shop)continue
   local(w+.015,h+.018,H,.048,ivory)
   if(H>1.1){
     for(let j of [.32,.56,.8]){
       local(w,h+.065,j*H,.022,brass)
       if(kind==='cabinet'){
         for(let t of [-1,1])for(let m of [-.27,0,.27]){
          let w0=Math.min(.115,w*.22),d0=h*.5+.018
          local(w0,.043,j*H+.033,.11+.1*rng(),tone(),m*w,t*d0)
         }
       }
     }
   }else for(let i=-1;i<=1;i++){
    let u=i*w*.243,K=.102+.125*rng()
    local(Math.min(.134,w*.20),.131,H+.048,K,tone(),u)
    if(!i)local(.061,.062,H+.048+K,.048,brass,u)
   }
  }
 }
 // The seat stays in its original spatial batch. Retain just the vertex
 // spans so a guest can draw the chair out, without adding a render pass.
 const chairs=[],seatIds=new Map()
 for(let [x,y,a,tag]of d.chairs){
   const start=xyz.length/3
   let c=!b?0x9a674b:tag==='B1-26'?0x5b7969:0x9d573e
   box(x,y,a,.34,.338,.002,0,0xbda78d)
   box(x,y,a,.262,.27,.005,.36,0x876245)
   box(x,y,a,.427,.421,.365,.086,c)
   box(x,y,a,.404,.048,.429,.38,c,0,-.188)
   box(x,y,a,.413,.055,.809,.021,0x74503c,0,-.188)
   const ref={parts:[],x:0,z:0,dx:0,dz:0}
   for(let m=start;m<xyz.length/3;m++)seatIds.set(m,ref)
   chairs.push(ref)
 }
 for(let [i,o]of p.counters.entries()){
   let [x,y,w,h,a]=o.counter,rot=o.staff[2],H=b?2.26:2.02,W=Math.min(w+.16,2.32)
   let c=shades[i%shades.length]
   if(b||o.id==='INFO'){
    for(let u of [-1,1])box(x,y,rot,.034,.035,.951,H-.95,brass,u*w*.475,-.235)
    box(x,y,rot,w+.055,.48,H+.197,.09,c,0,-.106)
    box(x,y,rot,w,.42,H+.144,.047,0xffdf98,0,-.106)
    sign(x,y,rot,H,W,.376,(b?('0'+(i+1)+'   '):'')+o.title,'#'+c.toString(16),'#fff3d6',0,.166)
   }else sign(x,y,rot,.56,Math.min(w*.90,1.36),.277,o.title,'#'+c.toString(16),'#f7e5c6',0,h*.5+.035)
   for(let j of o.queue)box(j[0],j[1],j[2],.42,.047,.004,0,b?0xb58358:0xab9073,0,.264)
 }
 for(let [i,o]of p.portals.entries()){
  let x=(o.out[0]+o.into[0])/2,y=o.out[1]
  if(o.type==='elevator'){
   box(x,y,0,1.82,.098,0,2.28,0x546665,0,-.51)
   for(let j of [-1,1])box(x,y,0,.739,.104,0,2.,0x99a9a7,j*.378,-.50)
  }
  if(o.type!=='main')sign(x,y,0,o.type==='elevator'?2.15:1.04,1.33,.244,o.id+'   '+(b?'↑ 1F':'↓ B1'),'#203f3d','#edf7e7',0,-.435)
 }
 // Spatially batch static surfaces. A close-up skips all distant counters.
 const parts=new Map()
 for(let i=0;i<tri.length;i+=3){
    let a=3*tri[i],j=3*tri[i+1],k=3*tri[i+2]
    let x=(xyz[a]+xyz[j]+xyz[k])/3,z=(xyz[a+2]+xyz[j+2]+xyz[k+2])/3
    let id=Math.max(Math.abs(x-xyz[a]),Math.abs(x-xyz[j]),Math.abs(x-xyz[k]),Math.abs(z-xyz[a+2]),Math.abs(z-xyz[j+2]),Math.abs(z-xyz[k+2]))>6?-1:
      Math.floor((x-263)/12)+10*Math.floor((z+61)/12)
    if(!parts.has(id))parts.set(id,[])
    parts.get(id).push(tri[i],tri[i+1],tri[i+2])
 }
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 for(let [id,indices]of parts){
   let geo=new T.BufferGeometry(),coords=[],colors=[],lookup=new Map(),out=[]
   for(let i of indices){
     if(!lookup.has(i)){
      lookup.set(i,lookup.size);coords.push(xyz[i*3],xyz[i*3+1],xyz[i*3+2]);colors.push(col[i*3],col[i*3+1],col[i*3+2])
     }
     out.push(lookup.get(i))
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(out)
   const attr=geo.attributes.position,spans=new Map()
   for(const [v,gi]of lookup){
     const ref=seatIds.get(v)
     if(!ref)continue
     let g=spans.get(ref)
     if(!g){g={attr,points:[]};ref.parts.push(g);spans.set(ref,g)}
     g.points.push([gi*3,xyz[3*v],xyz[3*v+2]])
   }
   if(spans.size)attr.setUsage(T.DynamicDrawUsage)
   let stage=new T.Mesh(geo,material);stage.name=f.key+' / '+id;scene.add(stage)
 }
 let sv=[],uv=[],idx=[]
 for(let L of labels){
   let m=sv.length/3;for(let [x,y,z,u,v]of L){sv.push(x,y,z);uv.push(u,v)}
   idx.push(m,m+1,m+2,m,m+2,m+3)
 }
 let bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(sv,3));bg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));bg.setIndex(idx)
 let tx=new T.CanvasTexture(tile);tx.anisotropy=2
 scene.add(new T.Mesh(bg,new T.MeshBasicMaterial({map:tx,side:T.DoubleSide})))
 let time=-100
 scene.userData.chairs=(actors,now)=>{
   if(now===time)return
   const dt=now-time;time=now
   for(const c of chairs)c.dx=c.dz=0
   for(const a of actors){
      const o=a.pull4
      if(!o||a.f!==f)continue
      const c=chairs[o.index]
      if(!c)continue
      c.dx=o.dx;c.dz=o.dz
   }
   for(const c of chairs){
     let x=c.dx-c.x,z=c.dz-c.z
     if(Math.abs(x)+Math.abs(z)<.0002)continue
     let gain=(dt<.3&&dt>0)?Math.min(1,dt*1.12/Math.hypot(x,z)):1
     c.x+=x*gain;c.z+=z*gain
     for(let {attr,points}of c.parts){
       for(const [i,px,pz]of points){
          attr.array[i]=px+c.x;attr.array[i+2]=pz+c.z
       }
       attr.needsUpdate=true
     }
   }
 }
 return scene
}
