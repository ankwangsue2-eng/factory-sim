// Only decode the illustration sheets used by the current floor.
// Atlas UVs are baked into the plane so pack11 can merge them without per-mesh state.
window.R19Art=(()=>{
 const groups={"4F":["r19-4F-0","r19-4F-1"],"5F":["r19-5F-0"],"10F":["r19-10F-0"],"11F":["r19-11F-0"],"17F":["r19-17F-0"],"8F":["r19-8F-0"],"16F":["r19-16F-0"],"VM":["r19-VM-0"],"B2":["r19-B2-0"],"6F":["r19-6F-0"],"9F":["r19-9F-0"],"B1":["r19-B1-0","r19-B1-1"],"1F":["r19-1F-0","r19-1F-1","r19-1F-2"],"7F":["r19-7F-0","r19-7F-1"]},decoded=new Map(),sources={},keys=new Map(),hits=new Map(),active=new Set(),pending=new Map()
 const materials=new Map(),pinned=new Set()
 const clean=k=>String(k).normalize('NFC').replace(/\.png$/i,'')
 const receive=(name,manifest,url)=>{sources[name]={manifest,url}}
 if(window.Memory36)Memory36.artEnabled=true
 async function ensure(name){
  if(decoded.has(name))return
  if(pending.has(name))return pending.get(name)
  let job=(async()=>{
   if(!sources[name])await Loader18.load(name)
   const {manifest,url}=sources[name],img=new Image()
   img.src=url instanceof Blob&&window.Memory36?await Memory36.url(url):url;await img.decode()
   if(img.width!==manifest.width||img.height!==manifest.height)throw Error('R19 art '+name)
   let texture=new T.Texture(img)
   texture.encoding=T.sRGBEncoding;texture.needsUpdate=true;texture.anisotropy=4
   texture.name=name
   decoded.set(name,texture)
   for(const [id,m] of Object.entries(manifest.keys)){
    const [x,y,w,h]=m.rect
    keys.set(clean(id),{name,texture,x:x/img.width,y:1-(y+h)/img.height,w:w/img.width,h:h/img.height,rect:m.rect})
   }
  })()
  pending.set(name,job)
  try{await job}finally{pending.delete(name)}
 }
 function prime45(key){
  const row=key==='street'?['1F','4F']:['VM',key]
  for(const n of row.flatMap(k=>groups[k]||[]))if(!sources[n]&&!decoded.has(n))Loader18.want(n)
 }
 async function open(key){
  const row=key==='street'?['1F','4F']:['VM',key]
  const wanted=new Set(row.flatMap(k=>groups[k]||[]))
  if(key==='street')for(let name of wanted)pinned.add(name)
  for(let name of decoded.keys())if(!pinned.has(name)&&!wanted.has(name)){
   for(const [key,q] of keys)if(q.name===name){q.clone?.dispose();keys.delete(key)}
   materials.get(name)?.dispose();materials.delete(name)
   decoded.get(name).dispose();decoded.delete(name)
  }
  active.clear()
  if(window.Open45?.active)for(const n of wanted)if(!sources[n]&&!decoded.has(n))Loader18.want(n)
  for(let n of wanted){await ensure(n);active.add(n)}
 }
 function use(k){
  let id=clean(k),q=keys.get(id)
  if(!q)throw Error('19차 그림을 준비하지 못했습니다. '+id)
  hits.set(id,1+(hits.get(id)||0))
  return q
 }
 function plane(parent,k,x,y,z,width,height,yaw=0){
  let q=use(k)
  if(!materials.has(q.name))materials.set(q.name,new T.MeshBasicMaterial({map:q.texture,toneMapped:false,side:T.FrontSide}))
  let mat=materials.get(q.name)
  let g=new T.PlaneGeometry(width,height),uv=g.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setXY(j,q.x+uv.getX(j)*q.w,q.y+uv.getY(j)*q.h)
  let m=new T.Mesh(g,mat)
  m.position.set(x,y,z);m.rotation.y=yaw;m.name=clean(k);m.userData.r19=clean(k)
  if(parent)parent.add(m)
  return m
 }
 function texture(k){
  const q=use(k)
  if(!q.clone){
   const [x,y,w,h]=q.rect,c=document.createElement('canvas')
   c.width=w;c.height=h;c.getContext('2d',{willReadFrequently:true}).drawImage(q.texture.image,x,y,w,h,0,0,w,h)
   q.clone=new T.CanvasTexture(c);q.clone.encoding=T.sRGBEncoding;q.clone.anisotropy=4
  }
  return q.clone
 }
 return {prime45,open,receive,plane,texture,use,has:k=>keys.has(clean(k)),get hits(){return Object.fromEntries(hits)},get loaded(){return [...decoded.keys()]}}
})()

;
// B1. The team artwork covers exactly the lit product window. Model the controls and chute below it.
window.Vending19=(S,rows)=>{
 if(!rows?.length)return
 const T=THREE,matrix=new T.Object3D(),box=new T.BoxGeometry(),batch=[],P=window.R19Art
 let glass=[]
 for(const [x,z,nx,nz,i] of rows){
  const yaw=Math.atan2(nx,nz)
  const b=(u,y,d,w,h,l,c)=>batch.push([x+nx*d+nz*u,y,z+nz*d-nx*u,yaw,w,h,l,c])
  const coffee=i===1,snack=i===2,k='공용_자판기_'+['음료','커피','스낵'][i]
  b(0,.93,.831,.995,1.837,.058,coffee?0xd9c6ab:snack?0x343339:0xdae0e1)
  b(0,.08,.847,.935,.115,.060,0x22262b)
  const h=coffee?1.493:1.339
  glass.push(P.plane(S,k,x+nx*.864,1.778-h/2,z+nz*.864,h/1.5,h,yaw))
  for(const j of [-1,1])b(j*.484,.967,.866,.021,1.681,.024,0x8c8b85)
  b(0,1.797,.864,.922,.018,.018,0xf8faf4)
  if(coffee){b(0,.454,.869,.226,.012,.021,0x9d896c);continue}
  b(-.092,.29,.87,.621,.222,.026,0x616a72)
  b(-.092,.295,.886,.583,.165,.019,0x171621)
  b(-.092,.337,.9,.571,.061,.016,0x30373c)
  b(-.092,.211,.898,.588,.012,.051,0xb9ad98)
  b(.341,.292,.883,.179,.253,.05,0x212831)
  b(.341,.355,.912,.124,.065,.013,0x7099a2)
  for(let j=0;j<3;j++)b(.30+j*.04,.287,.919,.023,.019,.012,0xc4c6ad)
  b(.341,.237,.912,.13,.018,.013,0x060709)
  for(let j=0;j<7;j++)b(-.388+j*.126,.446,.875,.052,.014,.013,0xadcfbc)
 }
 const mat=new T.MeshBasicMaterial(),m=new T.InstancedMesh(box,mat,batch.length)
 for(let i=0;i<batch.length;i++){
  let [x,y,z,a,w,h,d,c]=batch[i]
  matrix.position.set(x,y,z);matrix.rotation.y=a;matrix.scale.set(w,h,d);matrix.updateMatrix()
  m.setMatrixAt(i,matrix.matrix);m.setColorAt(i,new T.Color(c))
 }
 m.name='B1 vending frames';m.frustumCulled=false;S.add(m)
 window.vendingQA={count:rows.length,rows,controls:batch.length}
}

;
// A 3.2 by 2.8 m campaign wraps around the actual bent rear panel.
// UV follows arc length along the wall. At a service cut, split at the jambs and
// at 2.4 m so the print on the door follows the moving door instead of sealing it.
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
  b.r19=[]
  for(let j=0;j<lengths.length;j++){
   const [x,y]=wall[j],[X,Y]=wall[j+1],L=lengths[j]
   const l=Math.max(inset-u,0),h=Math.min(w-inset-u,L)
   if(h>l+.0001){
    for(let band=0;band<2;band++){
     let bottom=band?2.4:1.5,top=band?4.3:2.4
     const leaf=!band&&j===b.door.slot,offset=leaf?.014:.032
     let k=a.p.length
     for(let [t,z] of [[l,bottom],[h,bottom],[h,top],[l,bottom],[h,top],[l,top]]){
      const r=t/L,s=1-r
      a.p.push(s*x+r*X+offset*(s*joins[j][0]+r*joins[j+1][0]),z,
               -s*y-r*Y+offset*(s*joins[j][1]+r*joins[j+1][1]))
      a.uv.push(tex.x+(t+u-inset)/(w-2*inset)*tex.w,tex.y+(z-1.5)/2.8*tex.h)
     }
     b.r19.push({leaf,a,k,tex})
    }
   }
   u+=L
  }
 }
 function attach(live){
  for(let a of groups.values()){
   const g=new T.BufferGeometry()
   a.pos=new T.Float32BufferAttribute(a.p,3).setUsage(T.DynamicDrawUsage)
   a.map=new T.Float32BufferAttribute(a.uv,2).setUsage(T.DynamicDrawUsage)
   g.setAttribute('position',a.pos);g.setAttribute('uv',a.map)
   const m=new T.Mesh(g,new T.MeshBasicMaterial({map:a.tex,side:T.FrontSide,toneMapped:false}))
   m.name='R19 · 쇼윈도 캠페인';m.frustumCulled=false;live.add(m)
  }
 }
 function move(b,angle,scale,x,y){
  if(!b.r19)return
  const sn=Math.sin(b.door.angle),cs=Math.cos(b.door.angle)
  // 벽을 낮춰 볼 때는 화보를 누르지 않고 위쪽(이름·얼굴)부터 제 크기로 잘라 보여 줌
  const roof=1.2+3.98*scale-.1,foot=scale>.9?1.5:Math.max(.62,roof-2.8),tall=scale>.9?2.8:roof-foot
  for(let {k,a,leaf,tex} of b.r19){
   for(let j=k;j<k+18;j+=3){
    const f=(a.p[j+1]-1.5)/2.8
    let X=a.p[j],H=tall<.7?.5:foot+f*tall,Z=a.p[j+2]
    a.map.setY(j/3,tex.y+(1-(1-f)*tall/2.8)*tex.h)
    if(leaf){
      let d=(.40*b.door.side-((X-x)*cs-(Z+y)*sn))*angle
      a.pos.setXYZ(j/3,X+d*cs,H,Z-d*sn)
     }
    else a.pos.setXYZ(j/3,X,H,Z)
   }
   a.pos.needsUpdate=a.map.needsUpdate=true
  }
 }
 return {start,attach,move}
})()

;
/* World coordinates in metres. The shell module supplies the corrected
   prisms. DEPT_YARD supplies the pavement, deck, lanes and three slopes. */
async function buildSite(){
  const {L}=window.DEPT_YARD, stats={}, meshes=[];
  const pi=Math.PI, tau=pi*2, min=Math.min, max=Math.max, abs=Math.abs;
  let seed=111414;
  function rnd(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296 }
  function group(){return {p:[],c:[],i:[],uv:[]}}
  const skin=group(), colors=new Map(), gray=0xa49b8e;
  function rgb(c){
    if(!colors.has(c)){
      const col=new T.Color(c);
      if(!T.ColorManagement||T.ColorManagement.legacyMode!==false) col.convertSRGBToLinear();
      colors.set(c,col.toArray())
    }
    return colors.get(c)
  }
  function face(g,c,p,q,r,s,shade=1){
    const n=g.p.length/3, col=rgb(c), pts=s?[p,q,r,s]:[p,q,r],
    a=q[0]-p[0],b=q[1]-p[1],d=q[2]-p[2], e=r[0]-q[0],f=r[1]-q[1],h=r[2]-q[2],
    nx=abs(b*h-d*f),ny=abs(d*e-a*h),nz=abs(a*f-b*e);
    const u=nx>ny&&nx>nz?2:0,v=ny>=nx&&ny>=nz?2:1;
    for(let j=0;j<pts.length;j++){
      const point=pts[j], k=typeof shade==='number'?shade:shade[j];
      g.p.push(...point);g.c.push(col[0]*k,col[1]*k,col[2]*k);
      const repeat=c===0x839f62?8:4;
      g.uv.push(point[u]/repeat,point[v]/repeat);
    }
    g.i.push(n,n+1,n+2);
    if(s)g.i.push(n,n+2,n+3)
  }
  function flat(g,c,x0,x1,z0,z1,y,k=1){face(g,c,[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0],k)}
  function band(c,bot,top,g=skin,k=1){
    for(let i=0;i<top.length;i++){const j=(i+1)%top.length;face(g,c,bot[i],top[i],top[j],bot[j],k)}
  }
  // One periodic multiscale texture for the three tinted materials.
  async function texture(){
    const w=256, bytes=new Uint8Array(w*w*4), n=[4,16,64,128], knots=n.map(s=>Float32Array.from({length:s*s},()=>rnd()-.5));
    function value(i,X,Z){
      const m=n[i], u=X*m/w,v=Z*m/w,a=u|0,b=v|0,A=(a+1)%m,B=(b+1)%m,x=u-a,y=v-b,t=knots[i];
      return (1-y)*(t[b*m+a]*(1-x)+t[b*m+A]*x)+y*(t[B*m+a]*(1-x)+t[B*m+A]*x)
    }
    for(let z=0;z<w;z++){
     if(phone&&z&&z%64===0)await boot.frame()
     for(let x=0;x<w;x++){
      const p=(x+z*w)*4,grain=rnd()-.5;
      const patch=value(0,x,z)*15+value(1,x,z)*17+value(2,x,z)*14;
      const y=215+patch+value(3,x,z)*21+grain*58;
      bytes[p]=min(255,y+patch*.27);bytes[p+1]=min(255,y);bytes[p+2]=min(255,y-patch*.27);bytes[p+3]=255;
    }}
    const tx=new T.DataTexture(bytes,w,w,T.RGBAFormat);
    tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.generateMipmaps=true;
    tx.magFilter=T.LinearFilter;tx.minFilter=T.LinearMipmapLinearFilter;tx.anisotropy=4;tx.needsUpdate=true;return tx
  }
  function bake(label,b,m,cast=false,receive=true){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));geo.setIndex(b.i);
    if(b.normals)geo.setAttribute('normal',new T.Float32BufferAttribute(b.normals,3));else geo.computeVertexNormals();
    geo.computeBoundingSphere();
    const o=new T.Mesh(geo,m);o.name=label;o.matrixAutoUpdate=false;o.castShadow=cast;o.receiveShadow=receive;
    S.add(o);meshes.push(o);stats[label]=b.i.length/3; return o
  }
  // The reveal under the section and its brass fillet are separate from the pavement.
  const base=[218,397,-112,111],south=73,bottom=-.05;
  const [W,E,N,F]=base;
  function edge(y,d){return [[W+d,y,N+d],[E-d,y,N+d],[E-d,y,F-d],[W+d,y,F-d]]}
  const layers=[[-4.65,.75,0],[-4.43,.54,0x34393d],[-4.08,.54,0x424648],[-3.97,.19,0x797875],[-3.86,.09,0xc4ab7f],[-3.74,.09,0x6c6155],[-3.62,0,0x948271],[-2.45,0,0x968371],[-.62,0,0xb19b82],[-.41,0,0xbbaa96],[-.24,0,0xc4b6a3],[-.125,.045,0xe5d9c7],[bottom,0,0xb7ac9d]];
  for(let i=1;i<layers.length;i++){
    const [y,d,c]=layers[i], [b,r]=layers[i-1];
    band(c,edge(b,r),edge(y,d),skin,[.87,1,1,.87])
  }
  face(skin,0x3b4144,...edge(-4.65,.75));
  // Below the avenue. Only the edges of the slab are visible at street level.
  flat(skin,gray,W,E,south,F,bottom);
  face(skin,gray,[W,bottom,F],[E,bottom,F],[E,.15,F],[W,.15,F]);
  for(const x of [W,E]){
    for(const [a,b,y,t] of [[73,74.15,.29,.15],[74.15,75.5,.15,.15],[75.5,103.5,0,0],[103.5,111,.15,.15]]){
      const end=[[x,bottom,a],[x,bottom,b],[x,t,b],[x,y,a]];
      face(skin,gray,...(x===W?end:end.reverse()));
    }
  }
  const cuts=[[226,235,.012],[242.5,253.4,.17],[254,261,.17],[336,343,.17],[374.8,379.5,.17]];
  function join(a,b,y,t){
    if(a<b)face(skin,gray,[a,bottom,south],[a,y,south],[b,t,south],[b,bottom,south]);
  }
  let begin=W,level=.29;
  for(const [a,b,h] of [...cuts,[E,E,.29]]){
    // The 60 cm strip between OUT and the west gate shares their grade.
    if(a-begin<2.7)join(begin,a,level,h);
    else{
      const left=begin===W?begin:begin+1.35,right=a===E?E:a-1.35;
      join(begin,left,level,.29);join(left,right,.29,.29);join(right,a,.29,h);
    }
    join(a,b,h,h);
    begin=b;level=h;
  }
  // Occlusion on the CSS backdrop. The distance field follows the plinth's corners at every zoom.
  const contact=new T.ShaderMaterial({
    transparent:true,depthWrite:false,vertexShader:`varying vec2 v;
      void main(){v=(modelMatrix*vec4(position,1.)).xz-vec2(307.5,-.5);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;
      float penumbra(vec2 p) {vec2 d=abs(p)-vec2(88.8,110.8);return max(0.,length(max(d,0.))+min(0.,max(d.x,d.y)));}
      void main() {float a=penumbra(v),b=penumbra(v-vec2(1.2,1.45));
        gl_FragColor=vec4(0.,0.,0.,.38*exp(-.73*a)+.23*exp(-.22*b)+.08*exp(-.094*b));}`
  });
  const desk=new T.Mesh(new T.PlaneGeometry(306,340),contact);desk.rotation.x=-pi/2;desk.position.set(307.5,-4.675,-.5);desk.name='Plinth shadow';desk.renderOrder=-6;S.add(desk);
  // Exact DEPT_YARD openings. No flat sheet across any sloping roadway.
  const fields=[['grass',W,E,N,south,bottom]];
  function surface(key,x0,x1,z0,z1,y=bottom){
    const old=fields.splice(0);
    for(const [m,a,b,c,d,h] of old){
      if(a>=x1||b<=x0||c>=z1||d<=z0){fields.push([m,a,b,c,d,h]);continue}
      if(a<x0)fields.push([m,a,x0,c,d,h]);if(b>x1)fields.push([m,x1,b,c,d,h]);
      if(c<z0)fields.push([m,max(a,x0),min(b,x1),c,z0,h]);if(d>z1)fields.push([m,max(a,x0),min(b,x1),z1,d,h])
    }
    if(key)fields.push([key,x0,x1,z0,z1,y]);
  }
  const bounds=({x0,x1,z0,z1})=>[x0,x1,z0,z1];
  const holes=[L.IN_HOLE,L.RAMP_HOLE,L.STAFF_HOLE].map(bounds);
  const [a,b,n,zMax]=bounds(L.ROADX.road), end=min(south,zMax);
  surface('road',a,b,n,end,.01);
  for(const rect of holes)surface(null,...rect);

  for(const [key,x0,x1,z0,z1,y] of fields)if(key==='grass')flat(skin,0x839f62,x0,x1,z0,z1,y);
  const roadStart=skin.i.length;
  // jyp.js TX.road uses a 2/64-width stripe and 55% duty cycle for every
  // six metres. Subdivide the asphalt so road paint cannot depth-fight.
  const asphalt=0x5b5e63, paint=0xf2f0e8;
  const mid=(a+b)/2,half=(b-a)/64;
  for(const [l,r] of [[a,mid-half],[mid+half,b]])flat(skin,asphalt,l,r,n,end,.01);
  const paintStarts=[];
  for(let z=n;z<end;z+=6){
    const stop=min(end,z+3.3),next=min(end,z+6);
    paintStarts.push(skin.p.length/3);
    flat(skin,paint,mid-half,mid+half,z,stop,.01);
    if(next>stop)flat(skin,asphalt,mid-half,mid+half,stop,next,.01);
  }
  const roadEnd=skin.i.length;
  for(const x of [a,b]){
    const edge=[[x,bottom,n],[x,bottom,end],[x,.01,end],[x,.01,n]];
    face(skin,asphalt,...(x===a?edge:edge.reverse()));
  }
  face(skin,asphalt,[a,bottom,n],[a,.01,n],[b,.01,n],[b,bottom,n]);
  const section=bake('Ground • west road • plinth',skin,
    new T.MeshLambertMaterial({vertexColors:true,map:await texture()}));
  function audit(){
    const errors=[],g=section.geometry,P=g.attributes.position,I=g.index;
    const ref=[[240.5,275.5,-91.35,-80.45],[242.5,253.4,40,73],[350,374.8,64.5,71]];
    const near=(a,b)=>abs(a-b)<.00004;
    if(JSON.stringify(holes)!==JSON.stringify(ref))errors.push('ramp coordinates');
    if(a!==226||b!==235||n!==-112||end!==73)errors.push('west road');
    if(section.parent!==S||!section.visible||!Number.isFinite(g.boundingSphere.radius))errors.push('site mesh');
    if(building.oldPlanting.prisms.length!==69||window.JYP_DATA.prisms.length!==36||window.JYP_DATA.lamps.length!==0)errors.push('fixJyp sequence');

    let area=0,roadArea=0,intrusions=0;
    for(let i=0;i<I.count;i+=3){
      const v=[I.getX(i),I.getX(i+1),I.getX(i+2)],y=P.getY(v[0]);
      if(!(near(y,bottom)||near(y,.01))||!v.every(k=>near(P.getY(k),y)))continue;
      const x=v.map(k=>P.getX(k)),z=v.map(k=>P.getZ(k));
      const size=abs((x[1]-x[0])*(z[2]-z[0])-(x[2]-x[0])*(z[1]-z[0]))*.5;
      if(!size||min(...z)>=73)continue;
      area+=size;
      if(i>=roadStart&&i<roadEnd)roadArea+=size;
      for(const [l,r,u,t] of ref){
        if(min(...x)<r-.00004&&max(...x)>l+.00004&&min(...z)<t-.00004&&max(...z)>u+.00004)intrusions++;
      }
    }
    const target=179*185-ref.reduce((s,[l,r,u,t])=>s+(r-l)*(t-u),0);
    if(intrusions||abs(area-target)>.003||abs(roadArea-9*185)>.003)errors.push('site openings');
    const samples=[],down=new T.Vector3(0,-1,0);
    const firstHit=(x,z)=>new T.Raycaster(new T.Vector3(x,2,z),down).intersectObject(section,false)[0]?.point.y;
    for(const [l,r,u,t] of ref)for(const s of [.05,.5,.95])for(const f of [.05,.5,.95]){
      const y=firstHit(l+(r-l)*s,u+(t-u)*f);samples.push(y??null);
      if(y!=null&&y>-4)errors.push('ramp occlusion');
    }
    for(const [x,z,h] of [[220,10,-.05],[300,-103,-.05],[390,50,-.05],[227,50,.01],[234,-90,.01]])
      if(!near(firstHit(x,z),h))errors.push('ground level');
    if(paintStarts.length!==31)errors.push('west marks');
    paintStarts.forEach((i,j)=>{
      const z=-112+j*6;
      if(!near(P.getZ(i),z)||!near(P.getZ(i+1),z+3.3)||!near(P.getX(i),230.359375)||
        !near(P.getX(i+2),230.640625))errors.push('west stripe '+j);
    });
    return {errors,base,west:[a,b,n,end],holes,area,roadArea,intrusions,
      openingRays:samples.length,westDashes:paintStarts.length,stats};
  }
  return {audit,night(){}};
}

;
// Coordinates are instance origins. Geometry, tones and growth direction are
// deterministic, so rebuilding the same planting plan produces the same crowns.
function buildTrees(){
  const {trees,prisms}=building.oldPlanting;
  const active=new Set(window.JYP_DATA.trees),exterior=t=>active.has(t);
  const mobile=window.boot?.mobile??(typeof phone!=='undefined'&&phone);
  const V=T.Vector3, C=hex=>new T.Color(hex).convertSRGBToLinear();
  const tau=2*Math.PI, golden=2.39996323, up=new V(0,1,0);
  const vec=(a,r,h)=>new V(r*Math.cos(a),h,r*Math.sin(a));
  let state=3194451;
  function R(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  function canvas(w,h){
    const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d',{willReadFrequently:true});
  }
  // Four rows of independent sprig cutouts. The shape of each leaf, light
  // and dark halves, stem and lateral shoots are drawn at startup.
  function makeSprigs(){
    const c=canvas(1024,1024);
    function stroke(x,y,x1,y1,width,color){
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke();
    }
    function shade(q){
      const a=Math.min(255,Math.max(0,Math.round(q)));
      return 'rgb('+a+','+a+','+a+')';
    }
    function leaflet(x,y,dx,dy,w,l){
      const ax=x+.55*dx,ay=y+.55*dy,wx=w*dy,wy=-w*dx;
      for(const side of [1,-1]){
        c.fillStyle=shade(l*(side>0?1:.84));
        c.beginPath();c.moveTo(x,y);
        c.quadraticCurveTo(ax+side*wx,ay+side*wy,x+dx,y+dy);
        c.quadraticCurveTo(ax+.075*wx,ay+.075*wy,x,y);
        c.fill();
      }
    }
    for(let tile=0;tile<16;tile++){
      c.save(); c.translate(tile%4*256,(tile>>2)*256);
      c.beginPath();c.rect(4,4,248,248);c.clip();
      if(tile===15){
        // Bark runs parallel to each limb. Thin fissures break up the highlights.
        c.fillStyle='#eeeeee';c.fillRect(0,0,256,256);
        for(let i=0;i<285;i++){
          const x=256*R(),y=320*R()-60;
          stroke(x,y,x+5*R()-2.5,y+R()*120,1+R()*4,shade(125+R()*130));
        }
      }else if(tile===14){
        // Small heads, each with a separate warm pollen centre.
        c.translate(128,128);
        for(let i=0;i<11;i++){
          c.rotate(tau/11);c.fillStyle=shade(212+R()*43);
          c.beginPath();c.ellipse(0,62,23+R()*7,47+R()*9,.1,0,tau);c.fill();
        }
        c.fillStyle='#ffce4c';c.beginPath();c.arc(0,0,36,0,tau);c.fill();
        for(let i=0;i<30;i++){
          const t=R()*tau,r=R()*33;c.fillStyle=R()>.5?'#ffef9d':'#d78225';
          c.beginPath();c.arc(r*Math.sin(t),r*Math.cos(t),4,0,tau);c.fill();
        }
      }else{
        const shrub=tile>=8,lean=45*(R()-.5),ax=t=>128+lean*t+Math.sin(t*6)*5;
        const shoots=shrub?16:15+tile%5;
        for(let j=1;j<=shoots;j++){
          const t=j/(shoots+1),k=(j-1)/(shoots+1);
          stroke(ax(k),248-198*k,ax(t),248-198*t,4-2.7*t,'#9a9591');
          const side=j%2?1:-1;
          const x=ax(t),y=248-198*t;
          const dx=side*(.43+R()*.62)*(shrub?85:86)*Math.pow(Math.sin(t*Math.PI),.36+.09*(tile%4));
          const dy=-(24+45*R())*(1-t*.7);
          stroke(x,y,x+dx,y+dy,1.5,'#b7b4ac');
          const l=138+t*43+R()*51;
          for(let n=0;n<10;n++){
            const b=n/10,turn=n%2?1:-1;
            const angle=Math.atan2(dy,dx)+turn*(.51+R()*.8);
            const len=(14+R()*24)*(shrub?.86:1);
            leaflet(x+dx*b,y+dy*b,len*Math.cos(angle),len*Math.sin(angle),.29+R()*.21,l+R()*58-12);
          }
        }
        leaflet(ax(.95),52,lean*.5,-40,.38,242);
      }
      c.restore();
    }
    // Bleed neutral colour behind transparent texels before mip filtering.
    // A 4/255 alpha undercoat stays below alphaTest and avoids readback.
    c.globalCompositeOperation='destination-over';
    c.fillStyle='rgba(192,192,192,.016)';c.fillRect(0,0,1024,1024);
    const map=new T.CanvasTexture(c.canvas);
    map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
    map.generateMipmaps=true;map.flipY=false;map.encoding=T.sRGBEncoding;map.needsUpdate=true;
    return map;
  }
  const map=makeSprigs();
  const leafMat=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:mobile ? .27 : .31,side:T.DoubleSide});
  // Some supplied roots are already within an enclosed stair volume.
  // Keep the actual instance transforms and trim only shoots that would
  // appear to grow through its side walls. Use the same cut for shadows.
  function clipRooms(shader){
    const varying='varying vec4 vStairEdges;\n';
    shader.vertexShader='attribute vec4 stairEdges;\n'+varying+shader.vertexShader.replace(
      '#include <project_vertex>',
      'vec2 plantXZ = (instanceMatrix * vec4(transformed, 1.)).xz;\n'+
      'vStairEdges = vec4(plantXZ - stairEdges.xy, stairEdges.zw - plantXZ);\n#include <project_vertex>');
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(any(lessThan(vStairEdges,vec4(0.)))) discard;');
  }
  // Sprig normals follow the growing shoot, independent of the viewing
  // direction. Both sides therefore retain the same soft crown lighting.
  leafMat.onBeforeCompile=shader=>{
    clipRooms(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
      T.ShaderChunk.normal_fragment_begin.replace('normal = normal * faceDirection;',''));
  };
  leafMat.customProgramCacheKey=()=> 'growing-shoot';
  const depth=new T.MeshDepthMaterial({map,alphaTest:.36,depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  depth.onBeforeCompile=clipRooms;
  depth.customProgramCacheKey=()=> 'plant-depth';
  function plantGeometry(species){
    const p=[],n=[],u=[],c=[],ix=[],head=[],reduced=[];
    function vert(a,b,tile,s,t,color){
      p.push(a.x,a.y,a.z);n.push(b.x,b.y,b.z);
      u.push(((tile%4)+s)*.25,((tile>>2)+t)*.25);
      c.push(color.r,color.g,color.b);
      if(species===4)head.push(tile===14?1:0);
    }
    // Tapered woody limbs with independent bends and flared root bases.
    function wood(a,b,r0,r1,count,light,pigment=0x69513d,sides=0){
      const d=b.clone().sub(a).normalize(),x=d.clone().cross(new V(0,0,1)).normalize(),z=d.clone().cross(x);
      const offset=p.length/3,base=C(pigment).multiplyScalar(light);
      for(let i=0;i<=count;i++){
        const angle=i*tau/count,v=x.clone().multiplyScalar(Math.cos(angle)).addScaledVector(z,Math.sin(angle));
        const color=base.clone().multiplyScalar(species===4?1:.8+R()*.35);
        vert(a.clone().addScaledVector(v,r0),v,15,.05+.9*i/count,.95,color);
        vert(b.clone().addScaledVector(v,r1),v,15,.05+.9*i/count,.05,color.clone().multiplyScalar(1.16));
        if(i<count){const j=offset+2*i;ix.push(j,j+2,j+1,j+2,j+3,j+1)}
      }
      if(mobile)for(let i=0;i<sides;i++){
        const a=offset+2*Math.round(i*count/sides),b=offset+2*Math.round((i+1)*count/sides);
        reduced.push(a,b,a+1,b,b+1,a+1);
      }
    }
    function sprig(a,d,width,len,tile,color,normal,cards,keep=1){
      const axis=d.clone().cross(Math.abs(d.y)<.98?up:new V(1,0,0)).normalize();
      const phase=R()*Math.PI;
      for(let i=0;i<cards;i++){
        const side=axis.clone().applyAxisAngle(d,phase+i*Math.PI/cards);
        const tip=a.clone().addScaledVector(d,len*(.86+.26*R())).addScaledVector(side,.30*len*(R()-.5));
        const bottom=color.clone().multiplyScalar(.5+R()*.23),top=color.clone().multiplyScalar(.99+R()*.49);
        bottom.r*=.82;bottom.b*=1.17;
        top.r*=1.18;top.g*=1.06;top.b*=.88;
        const j=p.length/3;
        for(const sign of [-1,1]){
          const v=normal.clone().addScaledVector(side,sign*.45).normalize();
          const lower=a.clone().addScaledVector(side,sign*width*.5);
          lower.y=Math.max(.003,lower.y);
          vert(lower,v,tile,sign<0?0:1,1,bottom);
          vert(tip.clone().addScaledVector(side,sign*width*.5),v.clone().addScaledVector(up,.45).normalize(),tile,sign<0?0:1,0,top);
        }
        ix.push(j,j+1,j+2,j+1,j+3,j+2);
        if(mobile&&i<keep)reduced.push(j,j+1,j+2,j+1,j+3,j+2);
      }
    }
    if(species<3){
      const spread=[1.11,.83,1.22][species],height=[1,1.08,.91][species];
      const bark=[new V(),vec(.6,.04,.32),vec(1.8,.12,1.9),vec(.5,.23,3.22),vec(2,.22,4.48),vec(2.7,.27,5.82)];
      const rad=[.235,.185,.144,.102,.069,.017];
      for(let i=0;i<5;i++)wood(bark[i],bark[i+1],rad[i],rad[i+1],i<3?8:5,i===0?.58:.81,undefined,i<3?4:3);
      for(let i=0;i<6;i++)wood(vec(i*golden,.11,.23),vec(i*golden,.4+.15*R(),.005),.092,.013,4,.55);
      const base=C([0x84ac4f,0x699f58,0x99b65b][species]);
      const limbs=15;
      for(let i=0;i<limbs;i++){
        const t=i/(limbs-1),a=i*golden+R()*.5+species*.9;
        const y=1.87+t*3.35;
        const seg=y<1.9?1:y<3.22?2:y<4.48?3:4;
        const root=bark[seg].clone().lerp(bark[seg+1],(y-bark[seg].y)/(bark[seg+1].y-bark[seg].y));
        const r=spread*(1.03+.32*R())*(1-[.67,.84,.48][species]*t*t);
        const elbow=vec(a+.23,r*.54,y+.57);
        const end=vec(a,r,3.23+2.42*t+.45*R());
        wood(root,elbow,.075-.034*t,.044-.014*t,5,.76,undefined,i<8?3:0);
        wood(elbow,end,.049-.014*t,.021,4,.75,undefined,i<8?4:0);
        const count=i===limbs-1?5:4;
        for(let k=0;k<count;k++){
          const phase=a+(k-1.47)*.96+(R()-.5)*.48;
          const h=k===0?.09:k===1?.27:k===2?.49:.72;
          const direction=vec(phase,.52+R()*.58,h+R()*.42+.68*t*t).normalize();
          const pivot=elbow.clone().lerp(end,.49+R()*.51);
          const fork=pivot.clone().addScaledVector(direction,.32+R()*.32);
          wood(pivot,fork,.023,.008,3,.72);
          const brightness=.55+.40*t+.19*h+.24*R();
          const color=base.clone().multiplyScalar(brightness);
          const normal=new V(fork.x,fork.y-4.18,fork.z).normalize().addScaledVector(direction,.85).addScaledVector(up,.65).normalize();
          // Follow the wood from the fork outwards. Two smaller sprays
          // grow from the same stem, one near the junction, one near the tip.
          const origin=pivot.clone().lerp(fork,.39);
          direction.y+=.32;direction.normalize();
          sprig(origin,direction,.94+.5*R(),1.19+.5*R(),Math.floor(8*R()),color,normal,3,2);
          const inner=vec(phase-1.19,.35+R()*.48,.95+.2*R()).normalize();
          sprig(pivot,inner,.59+.37*R(),.72+.64*R(),Math.floor(8*R()),color,normal,2,k%2);
          const outer=vec(phase+.51+R()*.54,.5+.24*R(),.4+.57*R()).normalize();
          const node=fork.clone().addScaledVector(direction,.38);
          sprig(node,outer,.47+.38*R(),.63+.54*R(),Math.floor(8*R()),color,normal,2,0);
        }
      }
      for(let i=1;i<p.length;i+=3)p[i]*=height;
    }else{
      const bloom=species===4;
      const base=C(bloom?0x619343:0x82ad4c);
      for(let i=0;i<(bloom?15:23);i++){
        const a=i*golden,r=Math.sqrt((i+.25)/(bloom?15:23));
        const root=vec(a,.48*r,-.012);
        const h=(bloom?.62:1.37)*(1.04-.39*r*r)*(.86+.25*R());
        const d=vec(a,(bloom?.48:.64)*r,h).normalize();
        const color=base.clone().multiplyScalar(.77+.54*R());
        sprig(root,d,bloom?.66:.88,h/d.y,8+Math.floor(R()*6),color,d,2);
        if(bloom){
          const end=vec(a,.96*r,h+.21+.13*R());
          // Stem bases reach the .35 m stone lip below the .40 m soil
          // datum at two adjacent seams without moving their CAD anchors.
          wood(vec(a,.48*r,-.21),end,.012,.007,3,.93,0x699146);
          const face=vec(a,.69*R(),1).normalize(),x=vec(a+Math.PI/2,1,0),z=x.clone().cross(face);
          const radius=.104+.064*R(),white=C(0xffffff).multiplyScalar(1.3);
          const j=p.length/3;
          for(const u of [-1,1])for(const v of [-1,1]){
            const corner=end.clone().addScaledVector(x,u*radius).addScaledVector(z,v*radius);
            vert(corner,face,14,(1+u)/2,(1+v)/2,white);
          }
          ix.push(j,j+1,j+2,j+1,j+3,j+2);
          if(mobile&&i%2===0)reduced.push(j,j+1,j+2,j+1,j+3,j+2);
        }
      }
    }
    const g=new T.BufferGeometry();
    for(const [name,arr,len] of [['position',p,3],['normal',n,3],['color',c,3],['uv',u,2]])
      g.setAttribute(name,new T.Float32BufferAttribute(arr,len));
    if(head.length)g.setAttribute('flowerHead',new T.Float32BufferAttribute(head,1));
    g.setIndex(ix);g.computeBoundingBox();
    // Same growth points, atlas and instance buffers for both views. Only
    // the triangle list changes, so a gesture never rerolls the planting.
    const overview=mobile?new T.BufferGeometry():g;
    if(mobile){
      for(const [name,attr] of Object.entries(g.attributes))overview.setAttribute(name,attr);
      overview.setIndex(reduced);overview.boundingBox=g.boundingBox;
    }
    return {near:g,overview};
  }
  const batches=[],groups=[[],[],[],[],[]];
  const stairs=prisms.filter(p=>p.m==='orange');
  const rooms=trees.map(([x,y,z,k])=>{
    // Ignore a lower storey's shallow roof overlap at a tree's foot.
    const p=stairs.find(p=>p.z0<=z&&z+k*.8<p.z1&&contains(p.o,x,y));
    if(!p)return null;
    const xs=p.o.map(a=>a[0]),ys=p.o.map(a=>a[1]);
    return [Math.min(...xs)+.025,Math.min(...ys)+.025,Math.max(...xs)-.025,Math.max(...ys)-.025];
  });
  trees.forEach((t,id)=>{
    let species=t[4]===1?3:t[4]===3?4:Math.floor(R()*3);
    if(species<3&&rooms[id])species=2;
    groups[species].push(id);
  });
  // Only the flower heads acquire the five colors from the source palette.
  // The stem and leaves keep the underlying green.
  const flowerMat=leafMat.clone();
  flowerMat.customProgramCacheKey=()=> 'flower-heads';
  flowerMat.onBeforeCompile=shader=>{
    leafMat.onBeforeCompile(shader);
    shader.vertexShader='attribute float flowerHead;\n'+shader.vertexShader.replace('#include <color_vertex>',
      T.ShaderChunk.color_vertex.replace('vColor.xyz *= instanceColor.xyz;',
        'if(flowerHead > .5) vColor.xyz *= instanceColor.xyz;'));
  };
  const colors=[0xe85a8a,0xf2c94c,0xb57be0,0xf08a3c,0xffffff];
  groups.forEach((ids,species)=>{
    const {near,overview}=plantGeometry(species);
    const edges=new T.InstancedBufferAttribute(new Float32Array(ids.length*4),4);
    near.setAttribute('stairEdges',edges);overview.setAttribute('stairEdges',edges);
    const mesh=new T.InstancedMesh(overview,species===4?flowerMat:leafMat,ids.length);
    mesh.name='Planting '+['broad','upright','spreading','shrub','flowers'][species];
    mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.customDepthMaterial=depth;
    ids.forEach((id,i)=>{
      const [x,y,z,k]=trees[id],rot=new T.Quaternion().setFromAxisAngle(up,R()*tau);
      const room=rooms[id];
      if(room)edges.setXYZW(i,260+room[0],18-room[3],260+room[2],18-room[1]);
      else edges.setXYZW(i,-1024,-1024,1024,1024);
      mesh.setMatrixAt(i,new T.Matrix4().compose(new V(x+260,z,18-y),rot,new V(k,k,k)));
      const tone=.82+.37*R();
      mesh.setColorAt(i,species===4?C(colors[i%5]):new T.Color(tone*(.78+.44*R()),tone,tone*(.86+.46*R())));
    });
    // Compact *after* consuming exactly the R10 seeded draws, including colour
    // and rotation. Removing an indoor tree cannot shuffle outdoor planting.
    let live=0
    for(let i=0;i<ids.length;i++)if(exterior(trees[ids[i]])){
      if(live!==i)for(const a of [edges,mesh.instanceColor,mesh.instanceMatrix]){
        const t=a.itemSize
        a.array.copyWithin(live*t,i*t,(i+1)*t)
      }
      ids[live++]=ids[i]
    }
    mesh.count=ids.length=live
    S.add(mesh);batches.push({mesh,ids,near,overview,kind:[0,0,0,1,3][species]});
  });
  // A ground contact patch belongs to exactly one CAD surface. Clip each
  // patch to its triangulated host, including the holes in the raised beds.
  function contains(poly,x,y){
    let flag=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [a,b]=poly[i],[c,d]=poly[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)flag=!flag;
    }
    return flag;
  }
  const on=(p,x,y)=>contains(p.o,x,y)&&p.h.every(h=>!contains(h,x,y));
  function footprint(p){
    const ring=r=>r.map(([x,y])=>new T.Vector2(x,y));
    const o=ring(p.o),h=p.h.map(ring);
    const faces=T.ShapeUtils.triangulateShape(o,h),points=o.concat(...h);
    return faces.map(f=>f.map(j=>points[j]));
  }
  function clip(poly,k,limit,sgn){
    const out=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],u=(a[k]-limit)*sgn,v=(b[k]-limit)*sgn;
      if(u>=0)out.push(a);
      if((u>=0)!==(v>=0))out.push(a.clone().lerp(b,u/(u-v)));
    }
    return out;
  }
  function contactMap(){
    const ctx=canvas(512,512);
    ctx.translate(256,256);
    const shadow=ctx.createRadialGradient(0,0,0,0,0,251);
    for(const [p,a] of [[0,.83],[.086,.58],[.21,.31],[.47,.16],[.74,.08],[1,0]])
      shadow.addColorStop(p,'rgba(19,19,25,'+a+')');
    ctx.fillStyle=shadow;ctx.fillRect(-254,-254,508,508);
    const map=new T.CanvasTexture(ctx.canvas);map.encoding=T.sRGBEncoding;return map;
  }
  const hosts=new Map(),missingSupport=[],sourceOcclusionIds=[];
  const lipContacts=[];
  const ap=[],au=[],ai=[];
  trees.forEach(([x,y,z,k,kind],id)=>{
    if(!exterior(trees[id]))return;
    const support=prisms.find(p=>p.z1===z&&on(p,x,y))||
      prisms.find(p=>kind===3&&p.m==='planter'&&p.z1<z&&z-p.z1<.051&&on(p,x,y));
    if(support&&support.z1<z)lipContacts.push(id);
    if(!support){missingSupport.push(id);return}
    if(prisms.some(p=>p.m==='orange'&&p.z0<=z&&z<p.z1&&on(p,x,y)))sourceOcclusionIds.push(id);
    if(!hosts.has(support))hosts.set(support,footprint(support));
    const r=k*(kind===0?2.58:kind===1?1.64:1.26);
    function patch(poly){
      if(poly.length<3)return;
      const start=ap.length/3;
      for(const p of poly){
        ap.push(p.x+260,support.z1+.009,18-p.y);
        au.push(.5+.5*(p.x-x)/r,.5+.5*(p.y-y)/r);
      }
      for(let j=1;j<poly.length-1;j++)ai.push(start,start+j,start+j+1);
    }
    for(let poly of hosts.get(support)){
      poly=clip(poly,'x',x-r,1);poly=clip(poly,'x',x+r,-1);
      poly=clip(poly,'y',y-r,1);poly=clip(poly,'y',y+r,-1);
      if(rooms[id]){
        const [a,b,c,d]=rooms[id];
        poly=clip(clip(poly,'x',a,1),'x',c,-1);
        poly=clip(clip(poly,'y',b,1),'y',d,-1);
      }
      patch(poly);
    }
  });
  const ag=new T.BufferGeometry();
  ag.setAttribute('position',new T.Float32BufferAttribute(ap,3));
  ag.setAttribute('uv',new T.Float32BufferAttribute(au,2));
  ag.setIndex(ai);ag.computeVertexNormals();
  const shadeMat=new T.MeshLambertMaterial({map:contactMap(),transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const contact=new T.Mesh(ag,shadeMat);
  contact.receiveShadow=true;contact.name='Planting • surface contact';contact.renderOrder=1;S.add(contact);
  function audit(){
    const errors=[],histogram={},seen=new Set(),m=new T.Matrix4(),scale=new V();
    let worst=0,triangles=ai.length/3,overviewTriangles=triangles,nearTriangles=triangles;
    // Ground-level roots must remain outside refreshed vehicle surfaces.
    const {L}=window.DEPT_YARD;
    const vehicular=[...L.STALLS,...L.LANES,L.IN_HOLE,L.RAMP_HOLE,L.STAFF_HOLE];
    let hash=2166136261,vehicleConflicts=0,clearance=Infinity;
    const ground=[];
    for(const t of active)for(const n of t)hash=Math.imul(hash^Math.round(n*1e5),16777619)>>>0;
    for(const {mesh,ids,kind,overview,near} of batches){
      if(mesh.parent!==S||mesh.count!==ids.length||!mesh.visible)errors.push(mesh.name+' count or visibility');
      triangles+=mesh.count*mesh.geometry.index.count/3;
      overviewTriangles+=mesh.count*overview.index.count/3;
      nearTriangles+=mesh.count*near.index.count/3;
      for(let i=0;i<mesh.count;i++){
        const id=ids[i],[x,y,z,k,type]=trees[id];
        mesh.getMatrixAt(i,m);scale.setFromMatrixScale(m);
        const v=new V().setFromMatrixPosition(m);
        const d=v.distanceTo(new V(x+260,z,18-y));
        if(type!==kind||seen.has(id)||!(d<.00003)||!(scale.distanceTo(new V(k,k,k))<.000001))
          errors.push('planting '+id);
        if(v.y<1){
          ground.push(v);
          for(const q of vehicular){
            const d=Math.max(q.x0-v.x,v.x-q.x1,q.z0-v.z,v.z-q.z1);
            if(d<0)vehicleConflicts++;
            clearance=Math.min(clearance,d);
          }
        }
        histogram[kind]=(histogram[kind]||0)+1;seen.add(id);worst=Math.max(worst,d);
      }
    }
    const plaza=L.PLAZA_TREES.filter(([x,z])=>ground.some(v=>Math.hypot(x-v.x,z-v.z)<.00003)).length;
    if(vehicleConflicts||plaza!==16)errors.push('planting exclusions');
    if(seen.size!==183||active.size!==seen.size||histogram[0]!==24||histogram[1]!==94||
      histogram[3]!==65||hash!==2125159031||[...seen].some(i=>!exterior(trees[i])))errors.push('planting source');
    if(missingSupport.length)errors.push('missing support '+missingSupport.join(','));
    return {errors,count:seen.size,histogram,terrace:trees.filter(t=>exterior(t)&&t[2]>1).length,
      plaza,hash,vehicleConflicts,clearance,lipContacts,
      maxPositionError:worst,missingSupport,sourceOcclusionIds,wallClips:rooms.filter((r,i)=>r&&exterior(trees[i])).length,
      triangles,overviewTriangles,nearTriangles,batches:batches.length+1};
  }
  function night(n){shadeMat.opacity=1-.22*n}
  let reduced=mobile;
  function view(x,z,size){
    // One foliage at every zoom.
    if(!mobile)return;
    const far=false;
    if(far===reduced)return;
    reduced=far;
    for(const batch of batches)batch.mesh.geometry=far?batch.overview:batch.near;
    // Keep distant tips visible after the cutout atlas has been minified.
    leafMat.alphaTest=flowerMat.alphaTest=far ? .27 : .31;
  }
  return {night,audit,view};
}

;
// Distances in metres. South is +Z. All coordinates below are shared with the
// motion simulation, including the six stop bars and flush pedestrian aprons.
function buildRoad(){
  const X0=218,X1=397,cross=[238.75,300,370.9]
  // At the parking gates, ENTR and LANES take priority over the obsolete
  // comment in dept_yard. The west kerb cut widens to include 257..264 m.
  // No raised pavement extends into the exit trench or staff apron.
  // [left X, right X, survey height at Z=73, right X at kerb, use]
  const drives=[
    [226,235,.012,235,'westRoad'],
    [242.5,253.4,.17,253.4,'out'],
    [254,261,.17,264,'west'],
    [336,343,.17,343,'east'],
    [374.8,379.5,.17,379.5,'staff']
  ]
  const clamp=x=>Math.max(0,Math.min(1,x)),PI=Math.PI,half=PI*.5
  let seed=846281
  const random=()=>((seed=seed*16807%2147483647)/2147483647)

  // Tileable aggregate, wheel-track polish, a few exposed chips and seams.
  // The maps are generated locally at startup, without images or web requests.
  function surface(paving){
    const w=paving?512:1024,h=paving?512:256,bytes=new Uint8Array(w*h*4)
    const grains=Array.from({length:64},()=>random()*18-9)
    const wave=Array.from({length:w},(_,i)=>Math.sin(i*2*PI/w))
    for(let row=0;row<h;row++){
      const y=row/h, track=(Math.abs(y-.5)-.233)
      const rubber=17*Math.exp(-track*track*170)
      for(let col=0;col<w;col++){
        const i=(row*w+col)*4,chip=random()
        let v=228+(chip-.5)*(paving?19:38)+(chip>.977?23:chip<.028?-22:0)
        if(paving){
          const x=col%64,z=row%64
          v+=grains[(col>>6)+8*(row>>6)]
          if(!x||!z)v-=52
          else if(x===1||z===1)v+=17
          else if(x===63||z===63)v-=18
        }else{
          v+=4*wave[col]+3*wave[(col*5+row*4)%w]+1.9*wave[(row*12)%w]
          v-=rubber*(.9+.28*wave[col]+.22*wave[(col*3)%w])+(row%7===0?2:0)
        }
        bytes[i]=bytes[i+1]=bytes[i+2]=Math.min(255,v)
        bytes[i+3]=255
      }
    }
    const tex=new T.DataTexture(bytes,w,h)
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.encoding=T.sRGBEncoding
    tex.magFilter=T.LinearFilter
    tex.minFilter=T.LinearMipmapLinearFilter
    tex.generateMipmaps=true
    tex.anisotropy=4
    tex.needsUpdate=true
    return tex
  }
  const batch=()=>({p:[],uv:[],c:[],i:[]})
  const asphalt=batch(),sidewalk=batch(),paint=batch(),hard=batch(),changing=batch()
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,10)
  const ring=new T.CylinderGeometry(1,1,1,20),dot=new T.SphereGeometry(1,8,5)
  const tmp=new T.Object3D(),pos=new T.Vector3(),color=new T.Color()
  function primitive(b,g,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
    tmp.position.set(x,y,z)
    tmp.rotation.set(rx,ry,rz,'YXZ')
    tmp.scale.set(w,h,d)
    tmp.updateMatrix()
    const first=b.p.length/3,p=g.attributes.position
    color.setHex(c).convertSRGBToLinear()
    for(let i=0;i<p.count;i++){
      pos.fromBufferAttribute(p,i).applyMatrix4(tmp.matrix)
      b.p.push(pos.x,pos.y,pos.z)
      b.c.push(color.r,color.g,color.b)
    }
    for(let i=0;i<g.index.count;i++)b.i.push(g.index.array[i]+first)
  }
  function box(x,y,z,w,h,d,c,b=hard,rx=0,ry=0,rz=0){primitive(b,cube,x,y,z,w,h,d,c,rx,ry,rz)}
  function pole(x,y,z,r,h,c,b=hard){primitive(b,tube,x,y,z,r,h,r,c)}
  function sheet(b,points,c,scale=1,ox=0,oz=0){
    const first=b.p.length/3
    color.setHex(c).convertSRGBToLinear()
    for(const [x,y,z] of points){
      b.p.push(x,y,z)
      b.c.push(color.r,color.g,color.b)
      if(b===sidewalk)b.uv.push(x/4,z/4)
      else if(b===asphalt||b===paint)b.uv.push(x/13,(z-(z<=89.5?75.5:90.5))/3.25)
    }
    b.i.push(first,first+1,first+2,first,first+2,first+3)
  }
  function flat(b,x0,z0,x1,z1,y,c,s,px,pz){
    sheet(b,[[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]],c,s,px,pz)
  }
  // Road elevation 0 m. The north footway rises to 0.29 m at the site,
  // while all driveways connect flush with the finished lane at the plot.
  const bitumen=0x5e6268
  flat(asphalt,X0,75.5,X1,88.5,0,bitumen)
  flat(asphalt,X0,88.5,X1,90.5,0,bitumen)
  flat(asphalt,X0,90.5,X1,103.5,0,bitumen)
  const apronStart=asphalt.p.length/3
  for(const [a,b,y,c] of drives){
    sheet(asphalt,[[a,y,73],[a,0,75.5],[c,0,75.5],[b,y,73]],bitumen)
    // 진입부 꼭짓점은 각각 맞닿은 길과 같은 색. 중간은 보간한다.
    color.setHex(0x5b5e63).convertSRGBToLinear()
    for(const j of [asphalt.c.length-12,asphalt.c.length-3])color.toArray(asphalt.c,j)
  }
  const curb=0xc5c2b9,graphite=0x303942,alloy=0x72808a,black=0x171e24
  function kerb(a,b,za,side,pt){
    const p=pt(a,0),q=pt(b,0),s=pt(a,.19),t=pt(b,.19)
    sheet(hard,side>0?[p,s,t,q]:[p,q,t,s],random()<.36?0xb9b9b4:curb)
    const l=[p[0],-.025,za],r=[q[0],-.025,za]
    sheet(hard,side>0?[l,p,q,r]:[l,r,q,p],0x969796)
  }
  for(const side of [-1,1]){
    const edge=side<0?75.5:103.5,depth=side<0?2.5:7.5
    const cuts=new Set([X0,X1])
    for(const x of cross)for(const off of [-3.6,-2.25,0,2.25,3.6])cuts.add(x+off)
    if(side<0)for(const [a,b,y,c] of drives)for(const x of [a-1.35,a,b,b+1.35,b+5])cuts.add(x)
    for(let x=X0+1;x<X1;x++)cuts.add(x)
    const xs=Array.from(cuts).sort((a,b)=>a-b)
    function top(x,d){
      let v=1
      for(const c of cross)v=Math.min(v,clamp((Math.max(0,Math.abs(x-c)-2.25)+d)/1.35))
      let h=.15*v
      if(side<0){
        const t=d/depth
        h+=.14*clamp((d-1.35)/1.15)
        for(const [a,b,y] of drives){
          const w=1-clamp(Math.max(a-x,x-b)/1.35)
          h=h*(1-w)+y*t*w
        }
      }
      return h
    }
    // Parameterise the flared west entry and adjacent kerb by the same
    // edge so the paved surfaces remain watertight under oblique views.
    const pt=(x,d)=>[x+(x>=261?3*(1-d/depth)*clamp((266-x)/5):0)*(side<0?1:0),top(x,d),edge+side*d]
    for(let i=1;i<xs.length;i++){
      const a=xs[i-1],b=xs[i]
      if(side<0&&drives.some(([l,r])=>a>=l&&b<=r))continue
      const strip=(u,v,c)=>{
        const p=[pt(a,u),pt(a,v),pt(b,v),pt(b,u)]
        sheet(sidewalk,side>0?p:p.reverse(),c)
      }
      strip(.19,.64,0xb7b3ac)
      strip(.64,1.35,0xd6d2c9)
      strip(1.35,depth,0xd6d2c9)
      kerb(a,b,edge,side,pt)
      if(b-a>.05&&top(a,0)>.12&&!(side<0&&a>=261&&a<266))box(a+.008,top(a,0)+.001,edge+side*.095,.014,.003,.185,0x82827c)
    }
    // Cut brass studs on the tactile strip follow the slope of each ramp.
    for(const x of cross)for(let k=-7;k<=7;k++){
      const xx=x+k*.29
      if(side<0&&drives.some(([a,b])=>xx+.15>a&&xx-.15<b))continue
      const d=.48,y=top(xx,d),z=edge+side*d
      const grade=(top(xx,.7)-top(xx,.25))/.45
      box(xx,y+.009,z,.284,.017,.284,0xcca04c,hard,-side*Math.atan(grade))
      for(const j of [-.085,0,.085])for(const h of [-.085,0,.085])
        box(xx+j,y+.02+grade*h,z+h*side,.035,.01,.035,0xe7c16b)
    }
  }
  // Low stone splitter islands end before the tactile cut-throughs.
  const islands=[[X0,cross[0]-2.62],[cross[0]+2.62,cross[1]-2.62],[cross[1]+2.62,cross[2]-2.62],[cross[2]+2.62,X1]]
  for(const [a,b] of islands){
    const x=(a+b)*.5,len=b-a
    box(x,.069,89.5,len,.156,2,0xaaa9a1)
    flat(sidewalk,a+.16,88.68,b-.16,90.32,.151,0xa39988)
    for(const s of [-1,1]){
      for(let p=a;p<b-.001;p++){
        const q=Math.min(p+1,b)
        box((p+q)*.5,.157,89.5+s*.907,Math.max(.01,q-p-.014),.03,.192,random()<.5?curb:0xbebcb4)
      }
      const xe=s<0?a+.44:b-.44
      if(xe>X0+1&&xe<X1-1){
        pole(xe,.23,89.5,.14,.14,graphite)
        pole(xe,.57,89.5,.064,.62,0xf2bc42)
        for(const y of [.43,.63,.81])pole(xe,y,89.5,.065,.07,black)
      }
    }
  }

  // Paint is kept as indexed, planar triangles. Retain index spans for an
  // independent exact overlap check of the *rendered* glyphs and line work.
  const marks=[],ivory=0xffffff,amber=0xffcf40
  function polygon(type,pts,col,meta={}){
    const first=paint.p.length/3,start=paint.i.length
    const path=pts.map(([x,z])=>new T.Vector2(x,z))
    color.setHex(col).convertSRGBToLinear()
    for(const [x,z] of pts){
      paint.p.push(x,.006,z)
      paint.c.push(color.r,color.g,color.b)
      paint.uv.push(x/13,(z-75.5)/3.25)
    }
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(path,[]))paint.i.push(first+a,first+c,first+b)
    marks.push({type,start,end:paint.i.length,...meta})
  }
  function rect(type,x0,z0,x1,z1,col=ivory,meta){
    polygon(type,[[x0,z0],[x0,z1],[x1,z1],[x1,z0]],col,meta)
  }
  // dept_yard.js xwBars, bound to the full east-west carriageway.
  // The source lane detector knows only the original 7 m southern street.
  function xwBars([x0,x1,z0,z1]){
    const b0=x0+.1,b1=x1-.1,n=Math.max(2,Math.round((z1-z0)/1.0))
    const c=(z1-z0)/n,bw=Math.min(.5,c*.6),out=[]
    for(let i=0;i<n;i++){
      const m=z0+c*(i+.5)
      out.push([b0,m-bw*.5,b1,m+bw*.5])
    }
    return out
  }
  for(const x of cross){
    for(const bar of xwBars([x-2.25,x+2.25,75.5,103.5]))rect('zebra',...bar,ivory,{x})
    rect('stop',x+4.3,75.73,x+4.7,88.02,ivory,{x,dir:-1})
    rect('stop',x-4.7,90.98,x-4.3,103.27,ivory,{x,dir:1})
  }
  for(const [a,b] of islands)for(const z of [88.25,90.75])rect('yellow',a,z-.075,b,z+.075,amber)
  for(const dir of [-1,1]){
    const start=dir<0?75.5:90.5
    for(let lane=0;lane<4;lane++){
      const z=start+(lane+.5)*3.25
      // R19. One outline per lane between consecutive pedestrian crossings.
      const edges=[X0,...cross,X1]
      for(let i=0;i+1<edges.length;i++){
        const x=(edges[i]+edges[i+1])*.5
        const profile=[[-2.12,-.115],[.5,-.115],[.16,-.55],[.46,-.55],[2.12,0],[.46,.55],[.16,.55],[.5,.115],[-2.12,.115]]
        polygon('arrow',profile.map(([u,v])=>[x+dir*u,z+v]),ivory,{dir,lane,x})
      }
      if(lane===3)continue
      const divider=z+1.625
      for(let p=X0;p<X1;p+=8){
        let spans=[[p,Math.min(X1,p+3.5)]]
        for(const c of cross){
          const lo=c-(dir>0?5:2.55),hi=c+(dir<0?5:2.55)
          spans=spans.flatMap(([a,b])=>[[a,Math.min(b,lo)],[Math.max(a,hi),b]].filter(([a,b])=>b-a>.5))
        }
        for(const [a,b] of spans)rect('divider',a,divider-.07,b,divider+.07,ivory,{lane,dir})
      }
    }
  }
  const heads=[],bulbs=[]
  function plinth(x,z,y,r){
    pole(x,y+.045,z,r*1.35,.09,0x676e73)
    pole(x,y+.21,z,r,.34,graphite)
    pole(x,y+.38,z,r*1.04,.036,alloy)
    pole(x,y+.07,z,r*1.2,.052,black)
  }
  function lens(label,col,fn){
    const i=changing.c.length
    fn()
    bulbs.push({label,col,i,end:changing.c.length})
  }
  for(const x of cross)for(const side of [-1,1]){
    const px=x+side*2.86,z=side<0?74.86:104.14,f=-side
    const base=.15*1.25/1.35-.012
    plinth(px,z,base,.173)
    pole(px,3.33,z,.106,6.19,graphite)
    pole(px,6.42,z,.133,.111,alloy)
    pole(px,5.74,z,.117,.124,alloy)
    box(px,6.142,z+f*5.38,.131,.167,10.93,graphite)
    box(px,6.04,z+f*1.57,.066,.075,3.17,alloy,hard,-f*.153)
    for(const arm of [3.87,9.91]){
      const pz=z+f*arm,py=5.736
      heads.push({x,side,px,pz,faceX:f,kind:'car'})
      box(px,py,pz,.204,.53,1.471,black)
      box(px-f*.127,py,pz,.08,.407,1.322,graphite)
      for(const t of [-1,1])box(px,6.01,pz+t*.415,.083,.292,.078,alloy)
      for(const [i,label,col] of [[1,'red',0xff3724],[0,'amber',0xffb609],[-1,'go',0x18ff96]]){
        const q=pz+i*f*.453
        primitive(hard,ring,px+f*.123,py,q,.213,.053,.213,0x38404a,0,0,half)
        primitive(hard,ring,px+f*.158,py,q,.193,.029,.193,black,0,0,half)
        box(px+f*.228,py+.188,q,.22,.024,.333,black)
        for(const dx of [-1,1])box(px+f*.199,py+.096,q+dx*.174,.162,.178,.019,black)
        lens(label,col,()=>primitive(changing,ring,px+f*.184,py,q,.156,.022,.156,col,0,0,half))
      }
    }
    heads.push({x,side,px,pz:z,faceZ:f,kind:'pedestrian'})
    const a=px+.29*f
    box(px+.163*f,2.779,z,.357,.071,.061,alloy)
    box(a,2.71,z,.485,.936,.206,graphite)
    for(const stop of [true,false]){
      const y=stop?2.924:2.497,cz=z+f*.159,col=stop?0xff3521:0x25ff94
      primitive(hard,ring,a,y,z+f*.123,.204,.049,.204,black,half)
      box(a,y+.192,z+f*.159,.34,.022,.158,black)
      lens(stop?'wait':'walk',col,()=>{
        primitive(changing,dot,a,y+.11,cz,.041,.041,.018,col)
        box(a,y+.003,cz,.066,.131,.017,col,changing)
        for(const t of [-1,1]){
          box(a+t*(stop?.024:.05),y-.094,cz,.036,.124,.017,col,changing,0,0,t*(stop?.06:.623))
          box(a+t*(stop?.053:.071),y+.015,cz,.026,.111,.017,col,changing,0,0,t*(stop?.075:.713))
        }
      })
    }
  }

  function join(b,name,mat,cast=false,dynamic=false){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
    if(b.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
    g.setIndex(b.i)
    if(!mat.isShaderMaterial&&!mat.isMeshBasicMaterial)g.computeVertexNormals()
    const m=new T.Mesh(g,mat)
    m.name='road/'+name
    m.castShadow=cast
    m.receiveShadow=!mat.isShaderMaterial&&!mat.isMeshBasicMaterial
    ;(dynamic?D:S).add(m)
    b.p=b.c=b.uv=b.i=null
    return m
  }
  // OUT40. One metre-based scene for all zoom levels. Structural work joins
  // road/street furniture. Sign faces share one atlas, lamps one light pass.
  function avenue40(){
    const ink=0x243235,bronze=0x997349,trim=0xb69c72,pale=0xe5dac3,steel=0x515f62,
      oak=0x946346,walnut=0x654435,under=0x202829
    const print=batch(),lit=batch(),glass=batch(),pools=batch()
    const atlas=document.createElement('canvas')
    atlas.dataset.yard='out40';atlas.width=1024;atlas.height=512
    const ctx=atlas.getContext('2d'),paper='#fff2d4',gold='#e2bf82',blue='#163e53',green='#174840'
    const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
    function type(msg,x,y,h,w,c=paper,face='Pretendard,sans-serif',bold=650){
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c
      ctx.font=bold+' '+h+'px '+face;ctx.fillText(msg,x,y,w)
    }
    fill(0,0,1024,512,'#1d292c')
    fill(0,0,512,96,blue);fill(0,90,512,5,'#7cc4c4')
    type('BUS',58,43,38,90,'#bce8de')
    fill(117,20,2,50,'#9bc7c3');type('안스백화점',228,44,36,189)
    type('207   503',418,44,33,155,'#ffe3ad')
    fill(512,0,512,96,'#eac477');fill(512,90,512,6,'#705332')
    type('TAXI',600,46,48,138,'#202c30');fill(693,21,2,48,blue)
    type('택시 승강장',852,46,47,260,'#202c30')
    // Public transport panel with the two routes actually used on the street.
    fill(0,96,192,288,'#e9e6d9');fill(0,96,192,45,blue)
    type('버스 노선 안내',96,119,22,160)
    for(let r=0;r<2;r++){
      const y=162+112*r,hue=r?'#226e61':'#245c83'
      fill(12,y-12,55,26,hue);type(['207','503'][r],39,y,21,50)
      type(['중앙역 방면','시청 방면'][r],123,y,17,99,green)
      fill(22,y+28,146,3,hue)
      for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(22+i*29,y+29,i===2?6:4,0,PI*2);ctx.fillStyle=i===2?'#c36530':hue;ctx.fill()}
      type('백화점',80,y+50,15,66,green)
      fill(12,y+82,168,1,'#9fada6')
    }
    fill(192,96,192,288,green);type('P',288,178,132,144,paper,'sans-serif')
    fill(213,252,150,3,gold);type('주차장',288,287,35,150);type('입 구',288,345,42,137,gold)
    fill(384,96,192,288,'#293739');type('출 차',480,161,49,162)
    fill(399,215,162,62,'#a2472d');type('일시정지',480,247,33,151)
    type('보행자 우선',480,325,27,158,gold)
    fill(576,96,224,288,'#213e3c')
    type("AN’S",688,144,49,186,paper,'Georgia,serif',500);fill(592,182,192,3,gold)
    type('정 문',688,229,42,184);type('MAIN ENTRANCE',688,265,17,182,gold)
    type('버스 · 택시',688,326,26,182);type('대 로 변',688,357,20,183,gold)
    fill(800,96,224,288,'#f4ebd9');fill(800,96,224,71,'#d8aa58')
    type('T A X I',912,134,39,189,'#233231')
    type('타는 곳',912,216,40,188,green);fill(831,259,162,2,'#a98553')
    type('차례로 줄을',912,302,24,182,green)
    type('서 주세요',912,338,24,182,green)
    const signs=['단오 서점','초록 공방','달빛 사진관','바람꽃 찻집']
    signs.forEach((t,i)=>{
      const x=i*256
      fill(x,384,256,72,['#38464c','#28584f','#784935','#564844'][i])
      type(t,x+128,420,36,218)
    })
    fill(0,456,1024,56,'#283732');type('정 문     M A I N    E N T R A N C E',256,484,24,448)
    type('BUS   •   TAXI     대로변 승강장',768,484,26,450,gold)
    // Local right = (cos yaw, -sin yaw). The text reads from the open side.
    function sign(tile,x,y,z,w,h,angle=0){
      const [l,t,W,H]=tile,dx=w*.5*Math.cos(angle),dz=-w*.5*Math.sin(angle)
      sheet(print,[[x-dx,y-h/2,z-dz],[x+dx,y-h/2,z+dz],[x+dx,y+h/2,z+dz],[x-dx,y+h/2,z-dz]],0xffffff)
      const a=(l+2)/1024,b=(l+W-2)/1024,c=1-(t+H-2)/512,d=1-(t+2)/512
      print.uv.push(a,c,b,c,b,d,a,d)
    }
    function glow(x,z,y,w,d,alpha=1){
      sheet(pools,[[x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d]],0xffdd9f)
      pools.uv.push(-1,-1,-1,1,1,1,1,-1)
      for(let i=pools.c.length-12;i<pools.c.length;i++)pools.c[i]*=alpha
    }
    function line(x,y,z,w,h,d,c=0xffdc9c){box(x,y,z,w,h,d,c,lit)}
    function seat(x,z,y,w){
      for(const a of [-1,1]){
        box(x+a*w*.38,y+.2,z,.086,.40,.42,ink)
        box(x+a*w*.38,y+.565,z-.223,.068,.68,.063,ink)
        box(x+a*w*.38,y+.547,z,.044,.30,.045,ink)
        box(x+a*w*.38,y+.697,z,.05,.045,.442,trim)
      }
      for(let j=0;j<4;j++)box(x,y+.435,z-.18+j*.12,w,.067,.105,j%2?oak:walnut)
      for(let j=0;j<2;j++)box(x,y+.668+j*.137,z-.21,w,.119,.041,oak)
    }
    // The strip behind both waiting lines is a planted terrace, top +0.40.
    // Recess the seats against its edge. The clear walkway is at z 73.22–74.68.
    for(const bus of [true,false]){
      const x=bus?274.5:315.6, z=72.57, w=bus?6.12:4.62, h=3.28
      box(x,.428,z,w-.22,.06,.81,0xc8c1ae)
      box(x,.736,z-.32,w-.22,.56,.15,ink)
      for(const d of [-1,0,1]){
        const a=x+(w/2-.21)*d
        box(a,1.78,z-.29,.108,2.70,.128,ink)
        box(a,.524,z-.29,.17,.134,.174,bronze)
        box(a,2.99,z+.26,.09,.132,1.42,ink)
        box(a,2.77,z+.036,.058,.67,.062,trim,hard,.98)
      }
      for(const d of [-1,1]){
        box(x+d*(w*.25-.1),1.94,z-.286,w*.5-.32,1.82,.024,0xb1d4d4,glass)
        box(x+d*(w/2-.21),1.8,z+.056,.024,2.05,.548,0x9bbfc1,glass)
        box(x+d*(w/2-.21),1.59,z+.056,.033,.044,.573,trim)
        seat(x+d*(w*.25-.25),z+.092,.456,w*.5-1.08)
      }
      for(const y of [1.05,1.63,1.71,2.86])box(x,y,z-.265,w-.38,.032,.042,y<1.2?ink:trim)
      box(x,h-.17,z+.43,w,.163,1.94,ink)
      box(x,h-.059,z+.43,w-.026,.064,1.8,steel)
      box(x,3.066,z+1.405,w,.37,.111,ink)
      box(x,2.906,z+1.476,w-.035,.029,.035,trim)
      line(x,2.976,z+.715,w-.55,.034,.106)
      for(let i=-2;i<=2;i++)if(i)box(x+i*w/5.4,3.181,z+.43,.046,.145,1.77,ink)
      const a=bus?x+1.75:x-1.16
      box(a,3.14,z+1.484,bus?2.5:2.10,.465,.084,under)
      sign([bus?0:512,0,512,96],a,3.14,z+1.531,bus?2.436:2.04,.405)
      const sx=x+(bus?-1:1)*(w/2-.41)
      box(sx,1.969,z-.182,.685,1.018,.108,ink)
      sign(bus?[0,96,192,288]:[800,96,224,288],sx,1.969,z-.121,.61,.956)
      line(sx,2.505,z-.082,.64,.029,.104)
      glow(x,74.55,.174,w*.74,.805,.66)
      glow(x,76.88,.022,w*.89,1.37,.43)
      // Flush brass boarding inlays and a tactile warning surface at the kerb.
      const door=bus?274.902:311.875
      for(let k=-2;k<=2;k++){
        box(door+k*.302,.155,75.145,.296,.012,.292,0xd2a74f)
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
          box(door+k*.302+.084*i,.166,75.145+.084*j,.033,.011,.033,0xf2cc75)
      }
      const lo=bus?273.2:308.1,hi=bus?285.65:314.1
      for(let a=lo;a<hi-.5;a+=1.05)box(a+.32,.012,75.7,.62,.012,.097,0xe0ac58)
      for(const a of [lo,hi])box(a,.011,76.05,.083,.012,.762,0xe0ac58)
    }
    function marker(x,z,y,angle,which){
      const w=which===2?.95:.84,H=which===2?1.21:1.265
      const part=(cy,b,h,d,c)=>box(x,y+cy,z,b,h,d,c,hard,0,angle)
      part(.072,w+.136,.144,.406,steel);part(.45,.135,.824,.135,ink)
      part(1.41,w+.074,H+.098,.147,ink);part(1.41+H*.5+.056,w+.106,.035,.196,trim)
      for(const a of [angle,angle+PI])
        sign(which===2?[576,96,224,288]:[192+192*which,96,192,288],
          x+Math.sin(a)*.077,y+1.41,z+Math.cos(a)*.077,w,H,a)
    }
    marker(240.86,68,.4,PI,1)
    marker(239.28,-79.2,.4,-half,0)
    marker(265.15,71.55,.4,.22,0)
    marker(334.9,71.53,.4,-.22,0)
    marker(289.88,69.9,.4,0,2)
    marker(285.84,31.42,.4,.26,2)
    // Stone inlays are flush. Leave the two door axes and wheelchair routes free.
    for(const side of [-1,1]){
      const x=300+side*6.82
      box(x,.296,51.4,.215,.009,40.8,0x9f927e)
      box(x-side*.19,.296,51.4,.044,.009,40.8,0x896d46)
      for(let j=0;j<10;j++){
        const z=32.6+j*4.19
        box(x,.305,z,.225,.014,.545,ink)
        line(x,.316,z,.124,.01,.478,0xffdfad)
        glow(x,z,.327,.93,1.48,.29)
      }
      for(const z of [34.69,43.07,51.45,59.83,68.21])
        box(x+side*.619,.296,z,1.017,.009,.073,0xa99c85)
    }
    for(const x of [268,274.5,281,287.5]){
      glow(x,29.53,.322,3.35,.96,.52)
    }
    for(const x of [296.6,303.4])glow(x,31.64,.332,3.46,2.23,.74)
    // Use island and outside kerb positions clear of tactile landings.
    const bulbs=[224.9,250,270,289.8,312.7,333.2,354,385]
    for(const x of bulbs){
      const z=89.5
      pole(x,.33,z,.214,.37,steel);pole(x,4.47,z,.099,8.14,ink)
      pole(x,1.03,z,.15,1.28,steel);pole(x,1.68,z,.156,.063,trim)
      pole(x,8.59,z,.127,.13,trim)
      for(const d of [-1,1]){
        box(x,8.17,z+d*1.57,.109,.115,3.26,steel,hard,-d*.192)
        box(x,8.48,z+d*3.384,.421,.131,1.043,ink)
        line(x,8.403,z+d*3.455,.34,.027,.82,0xffebc9)
        glow(x,z+d*5.1,.036,10.62,4.79,.46)
      }
      glow(x,89.5,.164,3.78,.795,.32)
    }
    // Real shopfronts along the opposite edge of the plinth. Leave the
    // three zebra landings and long views to the department store open.
    const terraces=[[225,11,1,0],[254,15.5,2,1],[280,13.6,1,2],[321,14,1,3],[345,16,2,0],[386,14,2,2]]
    for(const [x,w,levels,id] of terraces){
      const z=107.94,top=4.32+levels*3.05,c=[0x9a6956,0xb7ae94,0xc6b7a7,0x778e89][id]
      box(x,top/2+.075,z+2.362,w,top-.15,1.34,c)
      box(x,.294,z+.82,w+.008,.268,1.774,0xb4ab9c)
      box(x,top+.108,z+1.46,w+.24,.216,3.16,0xbdb7a8)
      box(x,top+.246,z+.051,w+.16,.135,.201,steel)
      box(x+w*.17,top+.619,z+1.73,2.21,.804,1.45,steel)
      for(let j=0;j<5;j++)box(x+w*.17,top+.37+.11*j,z+.985,1.88,.052,.062,ink)
      for(const d of [-1,1])box(x+d*(w/2-.162),top/2+.075,z+.837,.324,top-.15,1.735,c)
      for(let j=0;j<=levels;j++){
        const y=j===0?.43:4.32+(j-1)*3.05,hh=j?2.29:2.68
        box(x,y+hh+(j?.38:.605),z+.821,w-.64,j?.76:1.21,1.831,c)
        box(x,y+hh+.073,z-.128,w+.08,.145,.264,pale)
        const n=j?5:7,width=(w-.66)/n
        for(let i=0;i<n;i++){
          const u=x+(i-(n-1)*.5)*width
          const on=!j||((id*5+i*7+j*3)%9)<4
          box(u,y+hh/2,z+1.655,width-.075,hh-.05,.035,on?0xc29568:0x203747,on?lit:hard)
          box(u,y+hh/2,z+.012,width-.065,hh-.032,.026,0x6594a6,glass)
          box(u-width*.5+.026,y+hh/2,z-.015,.069,hh,.109,ink)
          box(u,y+hh*.813,z-.031,width-.05,.052,.082,steel)
          if(!j){
            box(u,.891,z+.95,width-.158,.968,.768,[walnut,oak,ink,steel][id])
            box(u,1.394,z+.95,width-.091,.051,.835,pale)
            for(let a=0;a<3;a++){
              const b=.23+((i*13+a*3+id)%7)*.06
              box(u+(a-1)*.36,1.425+b/2,z+.85,.214,b,.21,[0xedcf99,0x716c5c,0x934431,0x375356][(i+id+a)%4])
            }
            line(u,2.79,z+.73,.19,.135,.19)
          }else{
            box(u+width*.194,y+hh*.5,z-.016,.044,hh-.06,.085,steel)
            box(u,y+.061,z-.07,width,.122,.287,pale)
          }
        }
      }
      box(x,3.338,z-.547,w-.21,.126,1.24,ink,hard,-.212)
      box(x,3.146,z-1.151,w-.159,.206,.09,[0x2e4943,0x506b5b,0x6f4034,0x605244][id])
      line(x,3.222,z-.858,w-.65,.029,.114)
      box(x,3.948,z-.138,3.1,.838,.148,ink)
      sign([id*256,384,256,72],x,3.948,z-.217,2.99,.777,PI)
      glow(x,107.244,.177,w*.59,2.57,.63)
    }
    const tex=new T.CanvasTexture(atlas);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
    const enamel=new T.MeshBasicMaterial({map:tex,toneMapped:false})
    join(print,'out40 / enamel',enamel)
    const light=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
    join(lit,'out40 / lamps',light)
    join(glass,'out40 / glazing',GLASS26.mat(T)) // 승차장·건너편 가게 유리도 유리 한 가지(12/27 에 파란 유리로 따로 들어왔던 것)
    const wash=new T.ShaderMaterial({vertexColors:true,uniforms:{amount:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:'varying vec2 p;varying vec3 tint;void main(){p=uv;tint=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform float amount;varying vec2 p;varying vec3 tint;void main(){float k=max(0.,1.-dot(p,p));gl_FragColor=vec4(tint,amount*k*k);}'})
    const halos=join(pools,'out40 / light pools',wash)
    return n=>{
      light.color.setRGB(.62+.68*n,.68+.5*n,.74+.28*n)
      enamel.color.setScalar(.89+.11*n)
      wash.uniforms.amount.value=n*.47;halos.visible=n>.001
    }
  }
  const lights40= /[?&]out40=0(?:&|$)/.test(globalThis.location?.search||'')?null:avenue40()

  const grain=surface(false)
  const lambert=options=>new T.MeshLambertMaterial({vertexColors:true,...options})
  const pavement=join(asphalt,'asphalt',lambert({map:grain}))
  join(sidewalk,'paving',lambert({map:surface(true)}))
  const marking=join(paint,'paint',lambert({map:grain,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-2}))
  window.ThinLine46?.apply(marking)
  join(hard,'street furniture',new T.MeshPhongMaterial({vertexColors:true,shininess:19,specular:0x090909}),true)
  const lampsMesh=join(changing,'signals',new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),false,true)
  const attr=lampsMesh.geometry.attributes.color
  attr.setUsage(T.DynamicDrawUsage)
  let stage=''
  function night(n){lights40?.(n)}
  function signals(phase){
    if(stage===phase)return
    stage=phase
    for(const bulb of bulbs){
      const key=bulb.label
      const on=key==='wait'?phase!=='walk':key==='red'?(phase!=='go'&&phase!=='amber'):key===phase
      color.setHex(bulb.col).convertSRGBToLinear()
      if(!on)color.multiplyScalar(.023).addScalar(.008)
      for(let i=bulb.i;i<bulb.end;i+=3)attr.setXYZ(i/3,color.r,color.g,color.b)
    }
    attr.needsUpdate=true
  }
  function audit(){
    // Compare every pair in plan. Broad-phase AABBs only reject disjoint
    // marks. Surviving pairs are clipped triangle by triangle (incl arrows).
    const errors=[],counts={},overlaps=[],round=v=>Number(v.toFixed(4))
    const g=marking.geometry,idx=g.index.array,pos=g.attributes.position
    const paths=marks.map(m=>{
      const tri=[],xs=[],zs=[]
      for(let i=m.start;i<m.end;i+=3){
        const t=[]
        for(let k=0;k<3;k++){
          const j=idx[i+k],x=pos.getX(j),z=pos.getZ(j)
          xs.push(x);zs.push(z);t.push([x,z])
        }
        tri.push(t)
      }
      counts[m.type]=(counts[m.type]||0)+1
      if(!tri.length)errors.push('No triangles for '+m.type)
      return {...m,tri,l:Math.min(...xs),r:Math.max(...xs),a:Math.min(...zs),b:Math.max(...zs)}
    })
    function area(A,B){
      let p=A
      for(let i=0;i<3&&p.length;i++){
        const [x,z]=B[i],[X,Z]=B[(i+1)%3],out=[]
        const side=q=>(q[0]-x)*(Z-z)-(q[1]-z)*(X-x)
        let prev=p[p.length-1],v=side(prev)
        for(const q of p){
          const w=side(q)
          if((w>=0)!==(v>=0)){
            const f=v/(v-w)
            out.push([prev[0]+(q[0]-prev[0])*f,prev[1]+(q[1]-prev[1])*f])
          }
          if(w>=0)out.push(q)
          prev=q;v=w
        }
        p=out
      }
      return Math.abs(p.reduce((s,[x,z],i)=>s+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0))*.5
    }
    let pairs=0,clipped=0
    for(let i=0;i<paths.length;i++)for(let j=0;j<i;j++){
      const A=paths[i],B=paths[j]
      pairs++
      if(A.l>=B.r||A.r<=B.l||A.a>=B.b||A.b<=B.a)continue
      let sq=0
      for(const t of A.tri)for(const u of B.tri){sq+=area(t,u);clipped++}
      if(sq>1e-7)overlaps.push({marks:[A.type,B.type],indices:[i,j],area:sq})
    }
    if(overlaps.length)errors.push('Overlapping paint polygons: '+overlaps.length)
    for(const p of paths){
      if(p.type==='arrow'){
        const cx=(p.l+p.r)/2,cz=(p.a+p.b)/2
        const tip=p.tri.flat().find(([x,z])=>Math.abs(z-cz)<.001&&Math.abs(x-cx)>2)
        if(!tip||Math.sign(tip[0]-cx)!==p.dir)errors.push('Arrow direction at '+p.x)
      }
      if(p.type==='divider'&&round(p.b-p.a)!==.14)errors.push('Divider width')
      if(p.type==='stop'&&round(p.r-p.l)!==.4)errors.push('Stop bar width')
    }
    const crossings=cross.map(x=>{
      const bars=paths.filter(m=>m.type==='zebra'&&m.x===x)
      const lengths=bars.map(m=>round(m.r-m.l)),widths=bars.map(m=>round(m.b-m.a))
      const gaps=bars.slice(1).map((m,i)=>round(m.a-bars[i].a))
      const stops=paths.filter(m=>m.type==='stop'&&m.x===x).map(m=>round((m.l+m.r)*.5))
      const signals=heads.filter(h=>h.x===x)
      const axis=lengths.every((l,i)=>l>widths[i])?'X':'Z'
      const expected=bars.every((m,i)=>m.tri.length===2&&m.tri.flat().every(([u,v])=>
        Math.abs(Math.abs(u-x)-2.15)<.00004&&Math.abs(Math.abs(v-(76+i))-.25)<.00004))
      if(bars.length!==28||widths.some(w=>w!==.5)||lengths.some(l=>l!==4.3)||gaps.some(d=>d!==1)||!expected||axis!=='X')
        errors.push('Crossing geometry at '+x)
      if(stops.length!==2||stops[0]!==x+4.5||stops[1]!==x-4.5)errors.push('Stop line at '+x)
      for(const s of [-1,1])for(const key of ['car','pedestrian'])
        if(!signals.some(h=>h.kind===key&&h.side===s))errors.push('Signal missing at '+x)
      return {x,widths,lengths,axis,walkAxis:'Z',pitch:gaps,stops,signals}
    })
    // Check all four corners of each inclined slab on the rendered buffer.
    const pavementPos=pavement.geometry.attributes.position
    const approaches=drives.map(([a,b,y,c,key],index)=>{
      const ends=[]
      for(let j=0;j<4;j++){
        const i=apronStart+index*4+j
        ends.push([round(pavementPos.getX(i)),round(pavementPos.getY(i)),round(pavementPos.getZ(i))])
      }
      if(JSON.stringify(ends)!==JSON.stringify([[a,y,73],[a,0,75.5],[c,0,75.5],[b,y,73]]))errors.push('Driveway geometry '+key)
      if(cross.some(x=>x+3.14>a&&x-3.14<c))errors.push('Driveway blocked '+key)
      return {key,ends}
    })
    const lanes=[]
    for(const dir of [-1,1])for(let lane=0;lane<4;lane++){
      const arrows=paths.filter(p=>p.type==='arrow'&&p.dir===dir&&p.lane===lane)
      const edges=[X0,...cross,X1],target=(dir<0?75.5:90.5)+(lane+.5)*3.25
      if(arrows.length!==edges.length-1||arrows.some((p,i)=>
         Math.abs((p.a+p.b)*.5-target)>.0001||
         Math.abs((p.l+p.r-edges[i]-edges[i+1])*.5)>.0001||
         p.l<=edges[i]||p.r>=edges[i+1]))errors.push('Lane centre / section '+lane+' '+dir)
      lanes.push({dir,lane,center:round(target),arrows:arrows.length,positions:arrows.map(p=>round((p.l+p.r)*.5))})
    }
    // Read the actual lens colours after each phase, then restore the live
    // display without advancing any simulated time.
    const initial=stage,signalCheck={}
    for(const phase of [initial,'go','amber','walk','allred']){
      signals(phase)
      const active={}
      for(const b of bulbs){
        const i=b.i/3
        if(Math.max(attr.getX(i),attr.getY(i),attr.getZ(i))>.5)
          active[b.label]=(active[b.label]||0)+1
      }
      signalCheck[phase]=active
      const car=phase==='go'||phase==='amber'?phase:'red'
      if(active[car]!==12||active[phase==='walk'?'walk':'wait']!==6||Object.keys(active).length!==2)
        errors.push('Signal lens display '+phase)
    }
    signals(initial)
    return {errors,counts,crossings,lanes,pairs,clipped,overlaps,approaches,phase:stage,signalCheck}
  }
  signals('go');night(0)
  return {night,signals,audit}
}

;
// South boulevard. Distances are metres, speeds m/s, signal times seconds.
function buildTraffic(){
 const crossings=[238.75,300,370.9], north=75.5, south=103.5
 const left=190,right=425,loop=right-left // recycle far along the avenue that continues past the plot
 const half=/[?&](people|cars)=1(&|$)/.test(location.search)?2.6:2.2,halfWidth=1.07,line=4.5,stripe=2.25,brake=3.55
 const phases=['go','amber','allred','walk','allred'],duration=[24,4,1.5,25,1.5]
 const cars=[],walkers=[]
 let stage=3,time=15.5,round=0,seed=5783
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function forward(d){return d<0?d+loop:d}
 function fade(x){return Math.max(0,Math.min(1,(x-left)/20,(right-x)/20))}
 function followSpeed(gap,leaderSpeed,headway){
  const v=brake*headway
  return Math.sqrt(v*v+leaderSpeed*leaderSpeed+2*brake*Math.max(0,gap))-v
 }

 // Store lane order once. The virtual loop has no lane changes or overtaking.
 const queues=[[2,3,2],[2,2,3],[3,3,1],[1,3,3],[2,3,2],[3,2,2],[1,3,3],[3,3,1]]
 for(let lane=0;lane<8;lane++){
  const dir=lane<4?-1:1,z=north+3.25*(lane+.5)+(lane>=4?2:0),first=cars.length
  for(let j=0;j<3;j++){
   const k=dir>0?j:2-j,count=queues[lane][k]
   let offset=line+half+.51+rand()*.83
   const group=[]
   for(let i=0;i<count;i++){
    const rest=1.5+rand()*.94
    if(i)offset+=2*half+rest
    // Begin with a few trailing cars still approaching a waiting queue.
    const approach=(j>0&&i>0&&i===count-1&&(lane+j)%3!==0)?9+rand()*19:0
    const x=crossings[k]-dir*(offset+approach)
    const accel=1.85+rand()*.85,cruise=10.4+rand()*3.1,headway=.94+rand()*.34
    const speed=Math.min(cruise,followSpeed(approach,0,headway))
    group.push({x,z,dir,lane,dist:0,speed,alpha:fade(x),rest,hold:approach,
     accel,cruise,headway,setback:.51+rand()*.83,delay:0})
   }
   cars.push(...group.reverse())
  }
  for(let i=first;i<cars.length;i++)cars[i].lead=i+1===cars.length?first:i+1
 }

 // On amber, commit only vehicles that can no longer stop comfortably.
 // A committed driver must clear the current crossing and stop at the next.
 function change(){
  stage=(stage+1)%phases.length
  time=0
  if(stage===0){
   round++
   for(const c of cars){c.hold=Infinity;c.delay=.3+.56*rand()}
  }
  if(stage===1){
   for(const c of cars){
    const braking=c.speed*c.speed/(2*3.2)+.23*c.speed
    let stop=Infinity
    for(const x of crossings){
     let d=forward((x-c.x)*c.dir-line-half-c.setback)
     if(d<braking)d+=loop
     stop=Math.min(stop,d)
    }
    c.hold=c.dist+stop
   }
  }
 }
 function drive(dt){
  // Determine speeds before moving any car. Account for the leader's
  // stopping distance and preserve a time gap as both cars gather speed.
  for(const c of cars){
   const ahead=cars[c.lead]
   const gap=forward((ahead.x-c.x)*c.dir)-2*half-c.rest
   const follow=followSpeed(gap,ahead.speed,c.headway)
   const remaining=c.hold-c.dist
   const h=brake*dt*.5
   const signal=Math.sqrt(Math.max(0,h*h+2*brake*remaining-2*h*c.speed))-h
   const next=Math.min(c.cruise,c.speed+c.accel*dt,follow,signal)
   c.delay=Math.max(0,c.delay-dt)
   const requested=c.delay>0||next<.002?0:next
   c.next=Math.max(c.speed-brake*dt,requested)
   c.step=Math.max(0,Math.min(gap,remaining,(c.speed+c.next)*dt*.5))
  }
  for(const c of cars){
   c.speed=c.next
   c.dist+=c.step
   c.x+=c.dir*c.step
   if(c.x>right)c.x-=loop
   if(c.x<left)c.x+=loop
   c.alpha=fade(c.x)
  }
 }

 // a25.05. Keep pedestrian signal phases, omit all pedestrian trips.
 function walk(){
  const elapsed=stage<3?0:stage===3?time:duration[3]+time,ease=.64
  for(const p of walkers){
   const sign=round%2?-p.start:p.start
   const t=elapsed-(sign>0?p.lagUp:p.lagDown)
   const length=p.hi-p.lo,end=length/p.pace+ease
   const u=Math.max(0,Math.min(t,end)),tail=end-u
   const d=u<ease?p.pace*u*u/(2*ease):tail<ease?
    length-p.pace*tail*tail/(2*ease):p.pace*(u-ease*.5)
   p.dist=round*length+d
   p.speed=p.pace*Math.min(1,u/ease,tail/ease)
   p.z=sign>0?p.lo+d:p.hi-d
   const ramp=p.z<north?north-p.z:p.z-south
   p.y=.15*Math.min(1,Math.max(0,ramp/1.35))+(p.z<north?.14*Math.max(0,(ramp-1.35)/1.15):0)
   const turn=Math.max(0,Math.min(1,(t-end-.12)/.93))
   p.yaw=(sign>0?0:Math.PI)+Math.PI*turn*turn*(3-2*turn)
   p.dir=turn>.5?-sign:sign
  }
 }
 walk()
 function tick(dt){
  if(!(dt>0&&Number.isFinite(dt)))return
  while(dt>1e-10){
   const h=Math.min(dt,1/30,duration[stage]-time)
   drive(h)
   time+=h
   dt-=h
   if(time>=duration[stage]-1e-10)change()
  }
  walk()
 }

 function audit(){
  const sim=buildTraffic(),errors=new Set(),seen=new Set(),step=1/30
  const cycles=2,seconds=cycles*duration.reduce((a,b)=>a+b,0)
  const passed=[0,0,0],stopped=[0,0,0],byLane=Array(8).fill(0)
  const lastZ=sim.walkers.map(p=>p.z),lastSpeed=sim.cars.map(c=>c.speed),crossed=[0,0,0]
  let minGap=Infinity,maxSpeed=0,minPedGap=Infinity,minLineGap=Infinity,maxBrake=0
  for(let i=0;i<seconds/step;i++){
   const signal=sim.phase
   seen.add(signal)
   sim.tick(step)
   for(let n=0;n<sim.cars.length;n++){
    const c=sim.cars[n]
    const gap=forward((sim.cars[c.lead].x-c.x)*c.dir)-2*half
    minGap=Math.min(minGap,gap)
    maxSpeed=Math.max(maxSpeed,c.speed)
    maxBrake=Math.max(maxBrake,(lastSpeed[n]-c.speed)/step)
    lastSpeed[n]=c.speed
    if(!(gap>0))errors.add('car overlap')
    const edge=(c.lane<4?north:90.5)+(c.lane%4)*3.25
    if(c.z-halfWidth<edge||c.z+halfWidth>edge+3.25||c.z-halfWidth<=73||
       c.dir!==(c.lane<4?-1:1))errors.add('car lane')
    if(!(c.speed>=0&&c.speed<=13.51&&Number.isFinite(c.x)))errors.add('car motion')
    for(let j=0;j<3;j++){
     const d=(crossings[j]-c.x)*c.dir-line-half
     if(d<.2&&d+c.step>=.2){
      passed[j]++;byLane[c.lane]++
      if(signal!=='go'&&signal!=='amber')errors.add('red light')
     }
     if(signal==='walk'&&d<.2&&d>-(line+2*half+stripe))errors.add('crossing blocked')
     // Measure the clearance to the near edge of the 40 cm stop bar once
     // per queue when all pedestrian traffic has left the crossing.
     if(signal==='walk'&&sim.phase==='allred'&&d>=.2&&d<1.5&&c.speed===0){
      stopped[j]++
      minLineGap=Math.min(minLineGap,d-.2)
     }
    }
   }
   for(let n=0;n<sim.walkers.length;n++){
    const p=sim.walkers[n]
    if(!(Math.abs(p.x-crossings[p.k])+.32<=stripe&&p.z>73&&p.z<108))errors.add('walk bounds')
    if(sim.phase!=='walk'&&p.z>=north-.3&&p.z<=south+.3)errors.add('pedestrian signal')
    if(p.speed>0&&sim.phase!=='walk')errors.add('pedestrian timing')
    if(p.z>=north&&p.z<=south&&p.y!==0)errors.add('walk elevation')
    if((lastZ[n]<89.5)!==(p.z<89.5))crossed[p.k]++
    lastZ[n]=p.z
    for(let m=n-1;m>=0&&sim.walkers[m].k===p.k;m--){
     const q=sim.walkers[m],dx=p.x-q.x,dz=p.z-q.z
     minPedGap=Math.min(minPedGap,dx*dx+dz*dz)
    }
   }
  }
  const walkTrips=crossed.reduce((a,b)=>a+b,0)
  if(maxBrake>brake+.1)errors.add('hard braking')
  if(minPedGap<.64*.64)errors.add('pedestrian overlap')
  if(seen.size!==4||passed.includes(0)||byLane.includes(0)||stopped.includes(0)||
     walkTrips!==walkers.length*cycles)errors.add('incomplete cycle')
  return {errors:[...errors],cycles,seconds,cars:cars.length,walkers:walkers.length,
   signals:[...seen],passed,byLane,stopped,minLineGap:+minLineGap.toFixed(3),
   minGap:+minGap.toFixed(3),maxSpeed:+maxSpeed.toFixed(3),maxBrake:+maxBrake.toFixed(3),walkTrips,crossed,
   minPedDistance:+Math.sqrt(minPedGap).toFixed(3)}
 }
 return {cars,walkers,tick,get phase(){return phases[stage]},audit}
}

;
// jyp.js smallNear() excludes the legacy spectators. Active crosswalk
// pedestrians are attached to traffic, so no fixed plot bodies are spawned.
function buildCrowd(){
  const list=[];
  function audit(){
    const errors=[], legacyMeshes=[];
    S.traverse(o=>{if(o.isMesh&&/^visitors\b/i.test(o.name))legacyMeshes.push(o.name)});
    const remaining=window.JYP_DATA.people.length;
    if(remaining!==6)errors.push('fixJyp people');
    if(list.length||legacyMeshes.length)errors.push('legacy plot spectators');
    return {errors,count:list.length,remainingAfterYard:remaining,legacyMeshes};
  }
  return {list,audit};
}

;
// R6 has no fixed spectators on the plot. Walkers use the continuous R4 skin.
const reductions=new Map([[box,new T.BoxGeometry()],[orb,new T.SphereGeometry(.5,7,5)],[cyl,new T.CylinderGeometry(.5,.5,1,7)],[tireMesh,tireSmall]])
carShells.forEach((g,i)=>reductions.set(g,carSmalls[i]))
// A single instanced draw for footprints of moving vehicles, one for pedestrians.
// The pedestrian projection uses exactly the skinned vertices of the active frame.
const footLevel=new T.BufferAttribute(new Float32Array(rigPos.length/3),1).setUsage(T.DynamicDrawUsage)
rigGeo.setAttribute('floorY',footLevel)
const cast=new T.Mesh(rigGeo,new T.ShaderMaterial({
 transparent:true,depthFunc:T.LessDepth,depthWrite:true,side:T.FrontSide,
 uniforms:{offset:{value:new T.Vector2},amount:{value:.38}},
 vertexShader:`attribute float floorY;uniform vec2 offset;
 void main(){vec3 p=position;p.xz-=offset*(p.y-floorY);p.y=floorY+.012;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform float amount; void main(){gl_FragColor=vec4(.053,.09,.17,amount);}`
}))
cast.renderOrder=-3;cast.frustumCulled=false;D.add(cast)
// Tires, mirrors, paint and contact layers thin out together over the last 20 m of the avenue.
function clipAtBoard(m){
 if(m===carFinish||m.userData.clipped)return
 m.userData.clipped=true
 m.onBeforeCompile=sh=>{
  sh.vertexShader='varying float roadAbscissa;\n'+sh.vertexShader.replace(/void main\s*\(\s*\)\s*\{/,'void main(){roadAbscissa=(modelMatrix*instanceMatrix*vec4(position,1.)).x;')
  sh.fragmentShader='varying float roadAbscissa;\n'+sh.fragmentShader.replace(/void main\s*\(\s*\)\s*\{/,'void main(){if(min(roadAbscissa-190.,425.-roadAbscissa)/20.<fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;')
 }
 m.needsUpdate=true
}
function flush(){
 for(const q of batches.values()){
  const n=q.n
  if(!n&&!q.o)continue
  if(!q.o){
   clipAtBoard(q.m)
   const o=q.o=new T.InstancedMesh(q.g,q.m,Math.max(1024,n+200))
   o.frustumCulled=false;o.receiveShadow=o.castShadow=false
   o.name='motion · '+q.layer
   scene.add(o)
  }
  let o=q.o
  if(o.instanceMatrix.count<n)throw Error('Actor instance capacity')
  o.geometry=size>35?(reductions.get(q.g)||q.g):q.g
  o.count=n;o.visible=!!n
  for(let j=0;j<n;j++){
   o.setMatrixAt(j,q.ms[j])
   let col=q.cs[j]
   o.setColorAt(j,typeof col==='number'?walkColor(col):col)
  }
  if(n){
   o.instanceMatrix.updateRange.count=n*16;o.instanceMatrix.needsUpdate=true
   o.instanceColor.updateRange.count=n*3;o.instanceColor.needsUpdate=true
  }
  q.n=0
 }
}
async function buildVisitors(){
 if(crowd.list.length)throw Error('Unexpected fixed actors')
 rigI=rigN=0;scene=D;floorY=0;stillPose=false
}
function visibleAt(x,z,y,r){
 sphere.center.set(x,y,z);sphere.radius=r;return frustum.intersectsSphere(sphere)
}
let restingMask=-1
function drawWalkers(overview){
 if(globalThis.Model21&&globalThis.Model21.live21){cast.visible=false;restingMask=-1;rigN=rigI=0;return}
 // At pedestrian red all 24 walkers stand at the kerb after their turn.
 // Reuse the exact geometry and instance prefix only while both the pose
 // and the set seen by the camera remain unchanged.
 let mask=0
 for(let i=0;i<traffic.walkers.length;i++){
  const p=traffic.walkers[i]
  if(visibleAt(p.x,p.z,.85,1.35))mask|=1<<i
 }
 const rest=overview&&(traffic.phase==='go'||traffic.phase==='amber')
 if(rest&&restingMask===mask){
  for(const q of batches.values())q.n=q.walkers||0
  return
 }
 restingMask=rest?mask:-1
 rigN=rigI=0
 for(const [i,p] of traffic.walkers.entries()){
  if(!(mask&(1<<i)))continue
  floorY=p.y;stillPose=!p.speed
  const start=rigN
  person(p.x,p.z,p.yaw??(p.dir>0?0:pi),i+1,stillPose?.5:p.dist/strideSpeed+(i*.381966)%1,0,overview)
  footLevel.array.fill(p.y,start,rigN)
 }
 if(rest)for(const q of batches.values())q.walkers=q.n
 stillPose=false;floorY=0
 cast.visible=rigI>0
 pushRig()
 footLevel.updateRange.count=rigN
}
// The avenue has straight lanes. Rigid components keep their rotation.
// A wheel's local X spindle is world -dir * Z after the quarter turn.
const prefabs=[[],[]]
function driveCar(v,i,overview){
 const list=prefabs[+overview]
 let model=list[i]
 if(!model){
  for(const q of batches.values())q.startCar=q.n
  car(0,v.z,v.dir*H,i,0,overview)
  model=list[i]=[]
  for(const q of batches.values()){
   const start=q.startCar||0
   for(let k=start;k<q.n;k++)model.push({q,m:q.ms[k].clone(),col:q.cs[k]})
   q.n=start
  }
 }
 const a=-v.dir*(v.dist/.327),c=cos(a),s=sin(a)
 for(let k=0;k<model.length;k++){
  const {q,m,col}=model[k],n=q.n++
  const M=q.ms[n]??=new T.Matrix4()
  M.copy(m)
  const e=M.elements
  e[12]+=v.x
  if(q.m===wheelFinish)for(let j=0;j<12;j+=4){
   const u=e[j],w=e[j+1];e[j]=c*u-s*w;e[j+1]=s*u+c*w
  }
  q.cs[n]=col
 }
}
function checkFleet(){
 // Compare cached transforms against a fresh build, including rolling tyres.
 let count=0,maxError=0
 for(const overview of [false,true])for(const [i,v] of traffic.cars.entries()){
  const sample={...v,dist:i*10.48+.54}
  car(sample.x,sample.z,sample.dir*H,i,sample.dist,overview)
  for(const q of batches.values()){q.control=q.n}
  driveCar(sample,i,overview)
  for(const q of batches.values()){
   if(q.n!==2*q.control)throw Error('Car components')
   for(let j=0;j<q.control;j++){
    const a=q.ms[j].elements,b=q.ms[j+q.control].elements
    for(let k=0;k<16;k++)maxError=Math.max(maxError,Math.abs(a[k]-b[k]))
    count++
   }
   q.n=0
  }
 }
 if(!(maxError<1e-8))throw Error('Car transform '+maxError)
 return {count,maxError}
}

// 12/26 ?people=1·?cars=1 : 큰길과 옥외 주차장 차를 챗GPT 25종으로(packs/cars26.js). 첫 화면을 늦추지 않게 뒤에서 받음
const ROAD26=/[?&](people|cars)=1(&|$)/.test(location.search);let road26=null
async function startRoad26(){try{await Loader18.load('cars26');await Loader18.load('roadperf36');road26=await Cars26.outdoor({S,D,yard:window.Day33?.journey&&!Cars26.day38?null:window.DEPT_YARD,dirty:(at,from,to)=>{if(!(at&&lower&&window.B5?.patch46?.(at,from,to)))dirty=true}/* at = 바뀐 차 자리: 층 보기는 그 둘레만 다시 그림 */,cars:streetOn26?[]:traffic.cars});if(window.RoadPerf36)RoadPerf36.connect(road26.stage,{R,cam,S,D,rt:()=>rt,dirty:()=>{dirty=true}});road26.day=day;road26.light(state.light,sun,ambient);dirty=true}catch(e){console.warn('[cars26]',e)}}
function drawActors(){
 if(streetOn26&&window.Street26?.sim===traffic){
  if(!window.Day33?.journey||Cars26.day38)Street26.draw(size,frustum,target,day,cam)
  return
 }
 // Under 9 pixels per metre, the sub-pixel trim and redundant body loops
 // can be dropped. Keep the same poses, wheels, shadows and signal logic.
 const overview=phone&&size>Math.max(140,el.height/9)
 // Even at full phone DPR, 1.75 m is <60 drawing pixels beyond this
 // range. Retain the full near rig as the viewer approaches the kerb.
 drawWalkers(overview||(phone&&size>Math.max(40,el.height/34)))
 cast.material.uniforms.offset.value.set(keyD.position.x/keyD.position.y,keyD.position.z/keyD.position.y)
 cast.material.uniforms.amount.value=.39-.17*state.light
 if(ROAD26){if(road26){if(road26.day!==day){road26.day=day;road26.light(state.light,sun,ambient)}road26.draw(frustum,target)}}
 else for(const [i,v] of traffic.cars.entries()){
  if(v.x<190||v.x>425||!visibleAt(v.x,v.z,1,3.5))continue
  driveCar(v,i,overview)
 }
 flush()
}

;
// Read the shipped source again, independent of the live geometry builders.
function runChecks(){
 const raw=$('data-jyp').textContent
 let h=2166136261
 for(let v of new TextEncoder().encode(raw))h=Math.imul(h^v,16777619)>>>0
 const src=JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1))
 const errors=[],eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
 const data=window.JYP_DATA
 const counts={outer:300,inner:187,cap:300,lining:63,prisms:43,rails:6,trees:692,people:148,lamps:10}
 if(h!==sourceHash||['levels','outer','inner','cap','arch','passage','rim'].some(k=>!eq(data[k],src[k])))errors.push('jyp_data 원본')
 for(let k in counts)if(src[k].length!==counts[k])errors.push(k)
 if(T.REVISION!=='147')errors.push('Three.js')
 const refs={building,yard,site,trees,road,traffic,crowd},parts={}
 for(let [k,v] of Object.entries(refs)){
  const info=parts[k]=v===yard?v.audit(true):v.audit()
  for(let f of info.errors)errors.push(k+' · '+f)
 }
 const a=parts.building
 if(!eq(a.levels,[0,6,12,17,21.5,26,30.5,34.7,38.9,43.1,47.3,51.5,55.7,59.9,64.1,68.3,72.5,76.7])||!eq(a.glass,[7,11,14,15,16,17]))errors.push('층')
 if(!eq(a.passage,src.passage)||!eq(a.arch.x,[32.5,47.5])||a.arch.points!==src.arch.prof.length||a.arch.crown!==55.7)errors.push('개구부')
 if(a.windows!==15||a.guestDoors!==2||a.serviceDoors!==2||a.steelDoors!==8||a.minimumGap<.1||!eq(a.windowHeight,[.5,5.2])||!eq(a.windowSize,[6,4.7])||a.fitted.length!==15||a.fitted.some(q=>q.depth!==1.4||q.w<2.89||q.w>6||q.hi>3.1||q.lo< -3.1))errors.push('쇼윈도')
 if(a.media.w!==31.5||!eq(a.media.elevations,[6.3,30.2])||!eq(a.media.text,FACADE_JSON.billboard.text_on_image))errors.push('미디어')
 if(a.logos.length!==3||a.logos.some((l,i)=>l.w!==(i===2?10:20)||l.y!==(i===2?9.2:57)||i<2&&(l.Z!==-42||l.X!==264+i*72)))errors.push('로고')
 const bays=window.Show18.bays,photos=bays.map(b=>b.campaign1912)
 const store=['paleyne','HALVIQUE','ONYVÈRE','FERNOLÉ','QUIVELLE','TALVÉO']
 const keys=new Set(),tiles=new Set(),black=[],mismatch=[]
 // Decode a small sample from each mounted atlas tile during the street audit.
 const sample=document.createElement('canvas')
 sample.width=32;sample.height=28
 const ctx=sample.getContext('2d',{willReadFrequently:true})
 for(const [i,bay] of bays.entries()){
  const p=photos[i],label=store[bay.store-5],texture=bay.r19?.[0]?.a.tex
  if(!p||!label||p.label!==label||!p.bg||!p.fg||!R19Art.has(p.key)||
     !p.key.endsWith('_'+label.normalize('NFD').replace(/[\u0300-\u036f]/g,''))||
     texture?.name!==p.pack||!eq(p.rect.slice(2),[640,560])||bay.r19.filter(r=>r.leaf).length>1){
    mismatch.push(bay.id);continue
  }
  keys.add(p.key);tiles.add([p.pack,...p.rect].join('/'))
  ctx.drawImage(texture.image,...p.rect,0,0,32,28)
  const pixels=ctx.getImageData(0,0,32,28).data
  if(!pixels.some((c,n)=>n%4!==3&&c>24))black.push(bay.id)
 }
 const windows1912={keys:keys.size,tiles:tiles.size,mismatch,black,photos}
 if(bays.length!==15||keys.size!==15||tiles.size!==15||black.length||mismatch.length||
    window.Show18.mats1911?.length!==10)errors.push('쇼윈도 / 출입구')
 if(logoImage.naturalWidth!==1024||logoImage.naturalHeight!==512||paintedTexts.length)errors.push('외부 글씨')
 const gait=gaitAudit();if(gait.errors.length)errors.push('보행')
 return {errors,version:T.REVISION,sourceHash:h,counts,paintedTexts:[...paintedTexts],allowedArtwork:['AN’S 백화점','H',...FACADE_JSON.billboard.text_on_image],windows1912,gait,...parts}
}
const paintedTexts=window.__extraText=[]
async function checkpoint(k){
 const next={building:'주차장과 보도',yard:'대지와 경사로',site:'식재',trees:'큰길',road:'차와 사람'}
 const desc={'yard-ramps':'램프','yard-atlas':'바닥 표시','yard-ramp-signs':'램프 안내판','yard-labels':'건물 표지',stone:'석재', 'curtain wall':'외벽 유리',paving:'바닥재',materials:'재질',shell:'벽체',roof:'옥상',display:'쇼윈도',fixtures:'외벽 시설','yard-materials':'주차장 재질','yard-paving':'보도와 주차면','yard-parking':'옥외 주차장','yard-furniture':'옥외 시설'}
 R6Health.watch(next[k]||desc[k]||k)
 boot.event(k)
 await boot.frame()
 if(phone)await new Promise(resolve=>setTimeout(resolve,0))
}
async function assemble(){
 const p=CanvasRenderingContext2D.prototype,methods=['fillText','strokeText'],fn=methods.map(k=>p[k])
 try{
  methods.forEach((k,i)=>{p[k]=function(t,...args){if(!lower&&!this.canvas.dataset?.yard&&this.canvas.dataset?.art!=='onyvere')paintedTexts.push(String(t));return fn[i].call(this,t,...args)}})
  prepareYard()
  building=await buildBuilding();await checkpoint('building')
  yard=await buildYard();yard.setB5(vacancy(0));await checkpoint('yard')
  site=await buildSite();await checkpoint('site')
  trees=buildTrees();await checkpoint('trees')
  road=buildRoad();await checkpoint('road')
  traffic=streetOn26&&window.Street26?.sim||buildTraffic();road.signals(traffic.phase);crowd=buildCrowd()
 }finally{if(!debugMode)methods.forEach((k,i)=>{p[k]=fn[i]})}
 await boot.frame()
 const report=window.quality=debugMode?runChecks():{errors:[],full:false}
 if(debugMode)report.fleet=streetOn26?traffic.audit():checkFleet()
 state.errors=report.errors
 await boot.frame()
 scene=D;stillPose=false;floorY=0
 boot.event('visitors')
 if(streetOn26){await startRoad26();Street26.connect(road26.stage)}
 else if(ROAD26)startRoad26()
}

;
// R18. One world-space survey and one clock for all cuts, including the
// cached basement backgrounds. Codes 0..4 are B5..B1, 5..21 are 1F..17F.
// A landing exists only where the floor schedule actually has a door.
function lifts18(T,level,scene,opt={}){
 const {min,max,abs,PI,cos,sin,atan2,hypot}=Math
 const {index,levels,heights,shafts,flights}=lifts18.survey(level)
 const base=heights[index],low=index<5
 globalThis.Touch40?.mount(level,base,low)
 const root=new T.Group()
 root.name='EV · ESC '+level
 root.userData.live11=true
 if(!low)root.position.set(-260,base,-18)
 scene.add(root)
 const way1910=lifts18.way1910(T,root,level,levels)
 const objects=[],glass=[],glint=[],cars={},records=[]
 const metal=0xb3afa5,bronze=0xb28e5e,champagne=0xdbc595,stone=0xe2dace,espresso=0x5f4530,graphite=0x423e3b,black=0x222426,light=0xffdd91,steel=0x959da2
 const box=(x,y,z,w,h,d,c,a=0,slope=0)=>{
  const row={x,y:y+h*.5,z,w,h,d,c,a,slope}
  ;(c===null?glass:c===-1?glint:objects).push(row);return row
 }
 // The old basement meshes are immutable survey batches. Cut the slab,
 // dummy car and door leaves in the decoded buffers before the first bake.
 if(index===4&&!opt.group&&opt.pit?.geometry){
  const pits=shafts.filter(q=>q.id.startsWith('EV-C')).map(q=>q.bay.map((n,j)=>n+(j<2?.132:-.132)))
  lifts18.cut(T,opt.pit.geometry,pits)
 }
 if(low&&opt.group){
  lifts18.step193(T,level,opt.group)
  lifts18.openBasement(T,opt.group,opt.pit,shafts,flights)
 }
 function elevator(s,i){
  const {id,bay,stops,faces,cn}=s,[l,t,r,b]=bay,X=(l+r)/2,Z=(t+b)/2
  const width=r-l,depth=b-t,cw=width-.58,cd=depth-.58
  const h41912=index===5&&id==='EV-C2'
  const cargo=/화물|비상/.test(id),staff=/직원/.test(id),lining=cargo?steel:staff?0xd7d9da:stone
  const freight25=index===20&&/^[WE]2\.화물 EV/.test(id)
  const floor=cn?cn.floor:base,st=cn?cn.st:stops.map(k=>heights[k])
  const names=cn?cn.names:stops.map(k=>levels[k].replace('F',''))
  // R19.3. This isolated section has no enclosing floors underneath.
  // Retain the entire route in world coordinates, trim only the display mesh.
  const section193=index>=6&&!cn, sill193=-.22
  // 지하 층(12/25 눈검사): 통로를 맨 아래층까지 다 파면 땅 밑판을 뚫어 바닥에 초록 풀밭이 보였음 → 보이는 깊이는 1.5 m 까지, 어두운 바닥으로 막음
  const prev=section193?sill193:max(st[0]-1.42-base,low&&!opt.deep?-1.5:-1e9),top=floor-base+(freight25?3.6:2.76)
  const saved=objects.length,rig=[],roof=[],slides=[],indicators=[]
  // Clip moving boxes at the same sill, including travelling door trims.
  // Visibility, time, requested stops and the ESC runs are independent.
  function place193(row,x,y,z,on){
   if(!section193||!on){move(row,x,y,z,on);return}
   const b=row.y+y-row.h*.5, height=max(0,min(row.h,b+row.h-sill193))
   move(row,x,y+(row.h-height)*.5,z,height>0)
   row.buf[row.idx+5]=height
  }
  function onCar(dx,y,dz,w,h,d,c,a=0){
   let row=box(X+dx,y-(h41912?.034:0),Z+dz,w,h,d,c,a)
   rig.push(row);return row
  }
  // Concrete liner below this cut joins the storey's original door wall.
  // The guide shoes travel in the 290 mm side gaps, clear of the car.
  const shaft=0xa89d8c,head=floor-base   // 통로 벽·밑바닥: 진회색이라 위에서 새까만 빈 네모로 보였음(지하 1층~9층, 12/27). 10층 위에서 보이던 돌색으로 전 층 같게
  box(X,prev-.12,Z,width,section193?.336:.12/* 위층은 윗면을 바닥 4 mm 밑까지: 10층부터 그 밑의 바깥 지붕판이 통로 바닥처럼 보여 저녁엔 분홍·밤엔 남색 네모였음 */,depth,0x928777)
  for(const k of [-1,1]){
   const rail=X+k*(width/2-.208)
   box(X+k*(width/2-.063),prev,Z,.124,head-prev,depth,shaft)
   box(X,prev,Z+k*(depth/2-.063),width-.24,head-prev,.124,shaft)
   // The 16F and 17F passenger landings open on the X axis.
   // Guide rails and shoes belong in the two lateral 290 mm voids.
   if((index===20||index===21)&&/^[AB]\.고객 EV [12]$/.test(id)||globalThis.Day33?.lift35&&faces.some(f=>f.nx)&&!faces.some(f=>f.nz)){
    const zGuide=Z+k*(depth/2-.208)
    box(X,prev,zGuide,.14,top-prev,.051,steel)
    box(X,prev,zGuide-k*.032,.064,top-prev,.026,0xe2dbc8)
    for(let q=prev+.41;q<top-.22;q+=1.6)box(X,q,zGuide+k*.064,.23,.083,.101,metal)
    continue
   }
   box(rail,prev,Z,.051,top-prev,.14,steel)
   box(rail-k*.032,prev,Z,.026,top-prev,.064,0xe2dbc8)
   for(let q=prev+.41;q<top-.22;q+=1.6)box(rail+k*.064,q,Z,.101,.083,.23,metal)
   if(!section193)box(X+k*cw*.31,prev,Z,.196,.31,.206,0x6d6557)
   if(!section193)box(X+k*cw*.31,prev+.31,Z,.131,.12,.141,0xd99a43)
  }
  // 칸과 방 벽 사이(지하 화물 승강기 0.6 m): 빈 곳 없이 메우고, 문 앞은 스테인리스 문틀 안 깊이로 마감(12/25 vertical_check)
  if(s.pad){
   const [pa,pt,pc,pb]=s.pad,pz=(pt+pb)/2,pd=pb-pt-.006/* 칸 면과 3 mm 띄움(겹친 면 막기) */,PH=2.76,d=faces.find(f=>f.r)
   if(d){
    const u0=d.x-d.w/2-.045,u1=d.x+d.w/2+.045
    box((pa+u0)/2,-.01,pz,u0-pa,PH+.01,pd,shaft);box((u1+pc)/2,-.01,pz,pc-u1,PH+.01,pd,shaft)
    box(d.x,2.3,pz,u1-u0,PH-2.3,pd,shaft)
    // 칸 쪽 12 cm는 승강장 문틀·문턱(금색)이 차지하므로 그 앞부터
    const qz=pz+d.nz*.06,qd=pd-.118
    for(const k of [-1,1])box(d.x+k*(d.w/2+.0225),0,qz,.045,2.3,qd,steel)
    box(d.x,2.255,qz,d.w,.045,qd,steel);box(d.x,.001,qz,d.w,.012,qd,0x6b6d6b)
   }else box((pa+pc)/2,-.01,pz,pc-pa,PH+.01,pd,shaft)
  }
  const car=cars[id]={id,bay,stops:st,faces,h:st[0],open:0,display:'',bays:{},speed:cargo?1.5:cn?1.75:2.35}
  if(freight25)car.landing16={headroom:3.6,cabin:2.30,clearance:3.9,north:true}
  car.capacity=id.includes('화물')?24:cn?(id.startsWith('EV-C')?17:15):staff?20:18
  car.busyAccess=/^[AB]\.비상용 EV/.test(id)?'staff-card':null
  car.permits=({busy=false,staffCard=false}={})=>!(busy&&car.busyAccess&&!staffCard)
  // Trays, resilient floor and recessed ceiling. The ceiling is visible
  // only from higher floors or in the uncut interior.
  onCar(0,-.151,0,cw,.145,cd,0x58585a)
  onCar(0,-.006,0,cw-.012,.032,cd-.012,cargo?metal:bronze)
  onCar(0,.026,0,cw-.19,.008,cd-.19,cargo?0x8b9295:0xe6dfd0)
  for(let k of [-1,1]){
   onCar(k*(cw/2-.174),.034,0,.016,.004,cd-.33,cargo?black:bronze)
   onCar(0,.034,k*(cd/2-.174),cw-.33,.004,.016,cargo?black:bronze)
  }
  const cap=(...a)=>{if(freight25)a[1]-=.031;roof.push(onCar(...a))}
  cap(0,2.381,0,cw,.068,cd,steel)
  cap(0,2.448,0,cw-.09,.07,.115,graphite)
  cap(.16,2.451,.34,.485,.016,.376,graphite)
  cap(0,2.365,0,cw-.24,.018,cd-.24,0xffe2b9)
  // Camera axis is the landing's outward normal. The same local convention
  // is used for both through doors and the perpendicular freight entrances.
  function side(nx,nz){
   const a=atan2(nx,nz),length=nx?cd:cw,dep=nx?cw:cd
   const face=(d)=>d.nx===nx&&d.nz===nz
   const frame=(u,v,y,w,d,H,c,ride=false)=>{
    const x=u*nz+nx*v,z=-u*nx+nz*v
    return ride?onCar(x,y,z,w,H,d,c,a):box(X+x,head+y,Z+z,w,H,d,c,a)
   }
   const door=faces.find(face),opening=door?.w||0
   const u0=door?max(-length/2+opening/2,min(length/2-opening/2,(door.x-X)*nz-(door.z-Z)*nx)):0
   const v0=dep*.5-.03
   function panel(start,end){
    if(end-start<.006)return
    const p=(start+end)/2,L=end-start,v=v0-.055
    frame(p,v0,.014,L,.054,2.361,lining,true)
    frame(p,v,.036,L,.043,.086,graphite,true)
    frame(p,v,2.267,L,.031,.046,champagne,true)
    if(L<.39)return
    frame(p,v,.14,L-.09,.018,2.095,cargo?0xa9afb1:staff?0xc6cdcf:0xb69a78,true)
    for(let k of [-1,1])frame(p+k*(L/2-.065),v-.022,.13,.026,.026,2.11,bronze,true)
    if(L<.73)return
    for(let k of [-1,1])frame(p+k*(L*.33),v-.06,.92,.04,.109,.048,steel,true)
    frame(p,v-.126,.91,L-.15,.044,.062,cargo?black:espresso,true)
    frame(p,v-.126,.972,L-.15,.045,.012,champagne,true)
   }
   // Cinema 1F was drawn without the upper floors' structural jambs.
   // Return the facing around the car, never across the moving leaves.
   if(cn&&(index===5||index===4&&id.startsWith('EV-C'))){
    const edge=(nx?width:depth)*.5-.065,span=nx?depth:width
    const a=door?(door.x-X)*nz-(door.z-Z)*nx:0,half=opening*.5+.066
    const front26=index===4?0xc4b59d:0x6b5c4d   // 영화관 승강기: 네 면 벽을 옆 돌판과 같은 색으로(전에는 진회색 콘크리트)
    // 모서리는 문 쪽·뒤쪽 벽이 끝까지 맡고, 옆 두 벽은 그 안쪽까지만. 전에는 두 벽이 모서리 12.6 cm를 같은 면에서 겹쳐 왼쪽은 점무늬로 깜빡이고 오른쪽은 진회색 띠로 보였음(12/25)
    const own26=nx?span-.004:span-.258
    if(!door){
     frame(0,edge,0,own26,.126,3.57,front26)
     // Bronze joints and honed stone on the three exposed cinema returns.
     // All parts remain within the 2.60 m bay, leaving the entire apron free.
     if(id.startsWith('EV-C')&&index<=5){
      const skin=edge+.07,w=(span-.116)/3
      for(const j of [-1,0,1]){
       frame(j*w,skin,.105,w-.009,.014,2.474,index===4?0xbeb09a:0x675849)
       frame(j*w,skin,2.610,w-.009,.014,.917,index===4?0xcaba9f:0x736252)
      }
      for(const j of [-1,1])frame(j*(span*.5-.042),skin,0,.031,.014,3.55,bronze)
      frame(0,skin,.081,span-.116,.014,.021,bronze)
      frame(0,skin,2.588,span-.116,.014,.013,champagne)
     }
    }
    else{
     for(const sign of [-1,1]){
      const clear=span*.5-sign*a-half
      if(clear>.005){
       const u=a+sign*(half+clear*.5)
       frame(u,edge,0,clear-.002,.126,3.57,front26)
       frame(u,edge+.068,.089,clear-.002,.009,.021,bronze)
       frame(u,edge+.068,2.592,clear-.002,.009,.021,bronze)
      }
     }
     frame(a,edge,2.282,opening+.132,.126,1.288,front26)
    }
   }
   // 2·3층에서 뚫린 로비로 내려다보이는 영화관 승강기 통로: 콘크리트 겉이 그대로 보여 진회색 덩어리였고, 승강장 돌벽과 1 mm 차이로 겹쳐 점무늬로 깨졌음(12/25).
   // 1층 승강기와 같은 돌판·금색 줄눈으로 로비 바닥(0 m)부터 4관 승강장 바닥(10.75 m)까지 한 겹 감쌈. 두 대가 맞붙은 면은 안 보여서 뺌.
   if(cn&&(index===6||index===7)&&id.startsWith('EV-C')){   // 한 칸이라 네 면 모두 감쌈
    const span=(nx?depth:width)+(nx?.04:0),v=(nx?width:depth)*.5+.01,w=(span-.05)/3,skin26=(u,y,W,H,D,c)=>frame(u,v+D*.5-.01,y-floor,W,D,H,c)
    skin26(0,0,span,10.748,.02,bronze)
    for(const j of [-1,0,1])for(const [y,H] of [[.11,2.48],[2.61,2.6],[5.23,2.6],[7.85,2.88]])skin26(j*w,y,w-.012,H,.026,y<2?0x675849:0x736252)
   }
   if(!door){panel(-length/2,length/2);return}
   panel(-length/2,u0-opening/2);panel(u0+opening/2,length/2)
   frame(u0,v0,2.211,opening,.052,.162,bronze,true)
   const sideRoom=length/2-opening/2
   if(sideRoom>.181){
    const u=u0+(u0>0?-1:1)*(opening/2+.113)
    frame(u,v0-.071,.952,.157,.023,.58,graphite,true)
    for(let k=0;k<6;k++)frame(u,v0-.086,1.022+.076*k,.057,.016,.028,k===3?light:metal,true)
   }
   const distance=(door.x-X)*nx+(door.z-Z)*nz-(door.r||0)   // 승강장 문짝은 늘 칸 면에
   const center=(door.x-X)*nz-(door.z-Z)*nx
   const layers=cn?[v0-.018,distance-.076]:[v0-.018,distance-.032]
   for(let j=0;j<2;j++){
    const riding=j===0,mid=riding?u0:center
    // 16F freight doors retract into the long return of each mirrored bay.
    if(freight25){
     const dir=mid>0?-1:1,dw=opening/2
     for(let n=0;n<2;n++){
      const u=mid+dir*(.5-n)*dw,v=layers[j]-.035*n
      const leaf=frame(u,v,.028,dw-.004,.024,2.186,riding?metal:0x919DA0,riding)
      const trim=frame(u-dir*(dw/2-.022),v+(riding?-.014:.014),.044,.014,.007,2.148,bronze,riding)
      for(const row of [leaf,trim])slides.push({row,dx:dir*nz*dw*(n+1),dz:-dir*nx*dw*(n+1),riding})
     }
     continue
    }
    for(let k of [-1,1]){
     // Centre-opening, two telescoping panels per side on narrow bays.
     const split=length<opening*2+.02?2:1,dw=opening/(2*split)
     for(let n=0;n<split;n++){
      const u=mid+k*(n+.5)*dw,v=layers[j]-.027*n
      const leaf=frame(u,v,.028,dw-.004,.025,2.186,riding?metal:0x9d8465,riding)
      const trim=frame(u-k*(dw/2-.023),v+(riding?-.014:.014),.044,.015,.008,2.148,riding?bronze:champagne,riding)
      for(const row of [leaf,trim])slides.push({row,dx:k*nz*(dw*(split-n)+.006),dz:-k*nx*(dw*(split-n)+.006),riding})   // +6 mm: 다 열린 문짝 끝이 문틀 안쪽 면과 0.5 mm로 겹쳐 깜빡이던 것(12/25)
     }
    }
   }
   frame(center,distance-.118,h41912?-.026:.001,opening+.048,.34,.026,bronze)
   frame(center,distance,2.213,opening+.12,.206,.073,bronze)
   for(let k of [-1,1])frame(center+k*(opening/2+.033),distance,0,.063,.204,2.216,bronze)
   frame(center,distance+.057,2.286,opening,.12,.328,graphite)
   frame(center,distance+.137,2.303,.685,.049,.297,bronze)
   frame(center,distance+.164,2.310,.663,.017,.282,black)
   const vx=(u,d)=>X+nz*u+nx*(distance+d),vz=(u,d)=>Z-nx*u+nz*(distance+d)
   indicators.push(way1910.ev(id,vx(center,.175),head+2.451,vz(center,.175),nx,nz))
   if(!cargo&&!staff&&!cn&&!/ EV 2$/.test(id)||/비상/.test(id)&&(index===18||index===19)){
    // a24 E: 안내도가 승강장 벽 모서리 밖으로 삐져나오지 않게 — 판 끝이 벽 모서리에서 0.15 m 안쪽일 때만,
    // 안 되면 문 반대쪽, 그래도 안 되면 두지 않음(벽·매장 모서리와 겹침 0).
    // + 판 앞 0.12 m 선의 세 점(양끝·가운데)이 매장 구역(층 자료 zones) 안이면 안 됨 — 2층 W2처럼 매장 유리벽 끝과 겹치는 것 막음
    const fd=index>=5&&window.sectionFloors12?.[index-5],pip=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
    const inShop=s=>!!fd&&[-.3,0,.3].some(k=>{const X=vx(s+k,.25),Z=vz(s+k,.25);return fd.zones.some(q=>q[0]!=='wall'&&pip(X-260,18-Z,q[2][0]))})
    const half=(nx?depth:width)*.5,fits=s=>abs(s)+.25+.15<=half&&!inShop(s)
    let sign=center>0?-1:1,side=center-sign*(opening/2+.349)
    if(!fits(side)){sign=-sign;side=center-sign*(opening/2+.349)}
    if(fits(side)){
     frame(side,distance+.118,.844,.495,.034,1.096,bronze)
     way1910.directory(id,vx(side,.139),head+1.392,vz(side,.139),nx,nz)
    }
   }
   const button=center+(center>0?-1:1)*(opening/2+.126)*(freight25?-1:1)
   frame(button,distance+.122,.971,.114,.038,.356,graphite)
   for(let k of [0,1])frame(button,distance+.143,1.052+k*.121,.049,.02,.039,k?light:metal)
   car.bays[floor]={open:0}
  }
  for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]])side(x,z)
  // Fixed timetable: preload cars on distinct stops. Following an elevator
  // from floor to floor never creates a duplicate at the selected landing.
  const dwell=4.8,route=st.map((_,i)=>i).concat(st.map((_,i)=>st.length-i-1).slice(1,-1))
  const seed=(s.seed??i)%st.length
  let duration=0,start=0
  const trips=route.map((j,k)=>{
   if(j===seed&&k<st.length)start=duration
   const from=st[j],to=st[route[(k+1)%route.length]],time=abs(from-to)/car.speed+1
   const phase=duration;duration+=dwell+time;return {phase,from,to,time}
  })
  let offset=start+1,request=null,lastTime=0
  let nightMode=0,nightStart=0
  if(index===20&&/고객 EV/.test(id))car.night25=(on,t)=>{
   const mode=on?(id==='A.고객 EV 1'?1:2):0
   if(mode===nightMode)return
   nightMode=mode;nightStart=t;request=null
   car.express16=mode===1;car.paused16=mode===2
   car.nightStops=mode===1?[0,base]:mode===2?[]:st
   if(!mode)offset=trips.find(q=>q.from===0).phase-t
  }
  car.call=(h,credentials)=>{
   if(nightMode)return nightMode===1&&(h===0||h===base)

   if(!car.permits(credentials))return false
   if(!st.includes(h))return false
   const depart=lastTime+car.open*.8,dist=abs(h-car.h)
   request={from:car.h,to:h,depart,end:depart+(dist?dist/car.speed+1:0),initial:car.open}
   return true
  }
  const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
  const doorEase=t=>ease(min(t-.14,dwell-.14-t)/.76)
  function travel(a,b,t,len){
   if(t<=0)return a
   if(t>=len)return b
   const u=t<1?t*t/2:t>len-1?len-1-(len-t)**2/2:t-.5
   return a+(b-a)*u/(len-1)
  }
  let direction=1
  function tick(time,inside){
   lastTime=time
   if(nightMode){
    const flight=base/car.speed+1,len=dwell+flight,u=((time-nightStart)%(2*len)+2*len)%(2*len),v=u%len
    const from=u<len?base:0,to=u<len?0:base
    direction=to===base?1:-1
    car.h=nightMode===1?travel(from,to,v-dwell,flight):0
    car.open=nightMode===1?doorEase(v):0
   }
   if(request&&time>=request.end+dwell){
    offset=trips.find(q=>q.from===request.to).phase-request.end;request=null
   }
   if(nightMode){ /* timetable above */ }else if(request){
    const {from,to,depart,end,initial}=request
    direction=Math.sign(to-from)||direction
    car.h=travel(from,to,time-depart,end-depart)
    car.open=time<depart?max(0,initial-(time-depart+initial*.8)/.8):doorEase(time-end)
   }else{
    const t=((time+offset)%duration+duration)%duration
     let n=trips.length-1
    while(n>0&&trips[n].phase>t)n--
    const trip=trips[n],u=t-trip.phase
    direction=Math.sign(trip.to-trip.from)||direction
    car.h=travel(trip.from,trip.to,u-dwell,trip.time)
    car.open=doorEase(u)
   }
   globalThis.Day33?.elevator(car,id,level,base,floor);globalThis.Cart34?.freight(level,id,car,floor);const h=car.h-base,open=abs(car.h-floor)<.001?car.open:0
   if(car.bays[floor])car.bays[floor].open=open
   const landing=h41912&&car.rear1912,high=landing&&landing.shown()
   const topOpen=high&&abs(car.h-landing.h)<.001?car.open:0
   if(landing){landing.slide(topOpen);car.bays[landing.h].open=topOpen}
   car.roof=inside||car.h<floor-2.65
   car.visible=car.h<=(high?landing.h:floor)+.001&&(!section193||h+2.6>sill193)
   for(const obj of rig)place193(obj,0,h,0,car.visible)
   for(const obj of roof)place193(obj,0,h,0,car.roof&&car.visible)
   for(const {row,dx,dz,riding} of slides)place193(row,dx*(riding?open+topOpen:open),riding?h:0,dz*(riding?open+topOpen:open),!riding||car.visible)
   const at=st.reduce((j,x,k)=>abs(car.h-x)<abs(car.h-st[j])?k:j,0)
   car.display=names[at]
   for(const apply of indicators)apply(car.label35||car.display,car.direction35||direction,car.light35)
  }
  car.count=objects.length-saved;records.push(tick)
 }
 shafts.forEach(elevator)

 // Queue spots sit on the 3.95 m apron in front of the A/B bottleneck.
 // Nothing protrudes into the narrow hall or the path off the escalator.
 if(false){
 }
 const lanes=[]
 for(const well of flights){
  const {id,x,z,a,L,end}=well,down=index>(id==='ESC-S'?6:0),up=index<end
  const V=cos(a),U=sin(a),oldRise=down?base-heights[index-1]:.48
  function slab(u,v,y,w,d,h,c,pitch=0){
   return box(x+V*u+U*v,y,z-U*u+V*v,w,h,d,c,a,pitch)
  }
  const south=id==='ESC-S',start=south?.85:1.65,finish=L-(south?.85:.05)
  // The southern landing moves 1.65 m inside the old well. The original
  // 2.4 m flat area keeps EV-W1/E1 access independent on both sides.
  const pit26=[slab((start+L)*.5,0,-oldRise-.361,L-start,3.998,.302,0x534f49)] // 구멍은 쇠 발판(start)에서 시작: 그 앞은 복도 바닥이 이어짐
  for(const k of [-1,1]){
   pit26.push(slab((start+L)*.5,1.918*k,-oldRise-.13,L-start,.12,oldRise+.142,0xbfb4a2))/* 옆벽 윗면이 바닥판(0)과 똑같은 높이라 톱니로 번갈아 보였음(12/25 자료로 확인) → 1.2 cm 올린 돌 테두리 */
   // 구멍 옆 유리 난간: 윗테·이음 선을 둘러 유리로 읽히게. 북쪽 끝은 전 층 같은 자리(2~5·8·9층이 잘라 쓰던 y 44.9)
   const last=south?finish:finish-1.05,run=last-start,parts=Math.round(run/2.45)
   slab((start+last)/2,1.859*k,0,run,.026,1.115,null)
   slab((start+last)/2,1.859*k,1.115,run,.04,.022,metal)
   for(let j=0;j<=parts;j++)slab(start+.012+(run-.024)*j/parts,1.859*k,.012,j%parts?.014:.024,.032,1.103,j%parts?GLASS26.edge:steel)
  }
  // 9~11층: 아래층(8~10층) 속이 보일 때(index.html ESC_OPEN26)는 구멍 옆벽을 바닥판 두께 0.6 m 만 남기고 밑판은 치움 — 중정에서 아래층 에스컬레이터를 회색 판이 가렸음(12/28)
  if(index>12&&index<16){let was=false;records.push(()=>{const on=!!globalThis.ESC_OPEN26;if(on===was)return;was=on
   pit26.forEach((r,k)=>{const b=r.buf,i=r.idx,top=r.y+r.h/2,h=on&&k?.6:r.h;b[i+5]=h;b[i+13]=on&&!k?-480:top-h/2})})}
  // The landing is made of the storey's own floor. No overlay tile.
  for(let lane=0;lane<2;lane++){
   const v=(lane?-.867:.867)*(id==='ESC-W'?1:-1)
   for(const ascending of [true,false]){
    const dir=(south?-1:1)*(lane?1:-1)*(ascending?1:-1),u=dir>0?start:finish
    if(ascending?!up:!down){
     slab(u+dir*.029,v,0,.04,1.77,1.115,null)
     continue
    }
    const upper=ascending?1:-1,rise=ascending?heights[index+1]-base:oldRise
    const run=rise*Math.sqrt(3),flat=(finish-start-run)/2
    const approach=(lane===((index+(!ascending?1:0))%2?0:1))===ascending
    const step=(q,y,w,d,h,c,r=0,p=0)=>slab(u+dir*q,v+r,y,w,d,h,c,p)
    const limit=index===4||index===5?3.60:3.36
    const show=ascending?min(limit-.01,rise):rise
    // 줄 하나의 몸통(발판·디딤판·난간·손잡이·옆판)은 lifts18.lane 한 곳에서 만듦 — 영화관 에스컬도 같은 함수(광수 12/24 16:00 "통일").
    globalThis.Touch40?.track(level,id+'.'+lane+(ascending?'.U':'.D'),x+V*u+U*v,z-U*u+V*v,dir*V,-dir*U,flat,show,upper)
    // At the 11F terminus the lower landing is visible across the entire opening.
    const {count,spacing,treads,run:roll}=lifts18.lane(step,{flat,show,upper,slope:dir*upper*PI/6,limit:ascending?limit:Infinity,far:level==='11F'&&!up&&!ascending?flat:0})
    // 표시는 맨바닥이 아니라 쇠 발판(길이 flat) 위 한가운데(광수 12/25 00:34). 타는 끝 = 초록 화살표(가는 쪽), 내리는 끝 = 빨간 진입 금지.
    way1910.landing(id+'.'+lane+(ascending?'.U':'.D'),approach,ascending,
     levels[index+upper],x+V*u+U*v,0,z-U*u+V*v,-dir*V,dir*U,.64,-flat/2,.040,index===4||index===5?3.60:3.36)
    lanes.push({id,lane,ascending,approach,dir,v,u,flat,show,treads})
    records.push(time=>roll(globalThis.Day33?.stairsTime(time)??time,approach,(row,q,y,on,w)=>move(row,V*dir*q,y,-U*dir*q,on,w)))
   }
  }
 }
 // One solid and one glazing draw for the whole visible floor. Update only
 // the travelling pieces, keeping the shafts, sills and door frames fixed.
 const unit=new T.Object3D()
 // a24 D9: 단단한 상자는 기울기 없는 같은 방향끼리 묶어, 직교 카메라에서 카메라 쪽 3면만 그림(뒤 3면은 원래 안 보임).
 // 삼각형 12 → 6, 화면 같음. 방향이 드문 상자·기운 상자·유리는 그대로.
 const faceBox24=new T.BoxGeometry(),faceIdx24=[]
 for(let f=0;f<8;f++){const want=[f&1?1:-1,f&2?1:-1,f&4?1:-1],n=faceBox24.attributes.normal,ix=faceBox24.index,keep=[]
  for(let t=0;t<ix.count;t+=3){const i0=ix.getX(t),v=[n.getX(i0),n.getY(i0),n.getZ(i0)],k=v.findIndex(c=>abs(c)>.5)
   if(Math.sign(v[k])===want[k])keep.push(ix.getX(t),ix.getX(t+1),ix.getX(t+2))}
  faceIdx24.push(new T.Uint16BufferAttribute(keep,1))}
 const fullIdx24=faceBox24.index,dir24=new T.Vector3(),m24=new T.Matrix3()
 function batchSolid24(rows){
  const by=new Map(),misc=[]
  for(const r of rows){const k=r.slope?null:Math.round(r.a*1e4);if(k===null){misc.push(r);continue}if(!by.has(k))by.set(k,[]);by.get(k).push(r)}
  const out=[]
  for(const [k,list] of by){if(list.length<48){misc.push(...list);continue}
   const g=faceBox24.clone(),mesh=batch(list,false,g),a=list[0].a,ax=[cos(a),0,-sin(a)],az=[sin(a),0,cos(a)]
   // 그리는 순간에만 줄인 순서표로 바꾸고 바로 되돌림(바깥 코드는 늘 원래 36칸을 봄; 위에서 곧장 보기 등 남이 drawRange를 줄였으면 안 건드림)
   const full=g.index
   mesh.onBeforeRender=(r,s,cam)=>{
    if(!cam.isOrthographicCamera||g.drawRange.start!==0||g.drawRange.count!==Infinity)return
    cam.getWorldDirection(dir24).negate().applyMatrix3(m24.setFromMatrix4(mesh.matrixWorld).invert())
    g.index=faceIdx24[(ax[0]*dir24.x+ax[2]*dir24.z>=0?1:0)|(dir24.y>=0?2:0)|(az[0]*dir24.x+az[2]*dir24.z>=0?4:0)]
   }
   mesh.onAfterRender=()=>{g.index=full}
   out.push(mesh)}
  const m=batch(misc,false);if(m)out.push(m)
  return out
 }
 function batch(rows,clear,geo24){
  if(!rows.length)return
  const mat=clear===2?GLASS26.glint(T):clear?lifts18.pane(T):
   new T.MeshLambertMaterial({emissive:0x080706})
  const mesh=new T.InstancedMesh(geo24||new T.BoxGeometry(),mat,rows.length)
  mesh.userData.live11=mesh.userData.cabin18=true
  mesh.name=clear===2?'ESC · glass glint':clear?'ESC · laminated glass':'EV · car and shaft / ESC · crossed flights'
  mesh.frustumCulled=false
  if(!clear)mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(mesh)
  for(let [i,r] of rows.entries()){
   unit.position.set(r.x,r.y,r.z)
   unit.rotation.set(0,r.a,r.slope,'YXZ')
   unit.scale.set(r.w,r.h,r.d);unit.updateMatrix()
   mesh.setMatrixAt(i,unit.matrix)
   if(!clear)mesh.setColorAt(i,new T.Color(r.c).convertSRGBToLinear())
   r.idx=i*16;r.buf=mesh.instanceMatrix.array
  }
  return mesh
 }
 function move(r,x,y,z,on,w){
  const i=r.idx,b=r.buf
  if(w!==undefined){b[i]=w*cos(r.a);b[i+2]=-w*sin(r.a)}
  b[i+12]=r.x+x;b[i+13]=on?r.y+y:-480;b[i+14]=r.z+z
 }
 way1910.finish()
 const solids24=batchSolid24(objects)
 batch(glass,true);batch(glint,2)
 function tick(time,inside=false){
  for(const f of records)f(time,inside)
  for(const solid of solids24)solid.instanceMatrix.needsUpdate=true
 }
 tick(0)
 return {cars,lanes,root,tick,shafts,flights,way1910:way1910.stats}
}

// 에스컬 옆 유리 = 전 층·영화관 같은 재질 하나(광수 12/25 00:59 "투명하게 해줘야지. 왜 하늘색이지"): 아주 옅은 회녹, 앞면만 그려 한 장이 한 겹으로 보임.
lifts18.pane=T=>GLASS26.mat(T,T.FrontSide)
// 에스컬레이터 한 줄. step(앞으로 q, 높이, 길이, 폭, 두께, 색(null=유리), 옆으로 r, 기울기) 로 상자를 놓음. 백화점 동·서와 영화관이 같이 씀.
// k = 옆으로 줄이는 비율(영화관 줄은 폭이 1.50 m라 0.8824), far = 반대쪽 끝 발판 길이(0이면 안 만듦: 백화점은 다른 층이 가림).
lifts18.lane=function(step,{flat,show,upper,slope,limit=Infinity,k=1,far=0}){
 const {min,max}=Math,metal=0xb3afa5,black=0x222426,steel=0x959da2,grip=0x64553f
 const length=show*Math.sqrt(3),pads=[[0,1,0,flat]],cut=Number.isFinite(limit)
 if(far)pads.push([flat+length+far,-1,upper*show,far])
 for(const [q0,s,y,len] of pads){
  const pad=(q,h,...a)=>step(q0+s*q,y+h,...a)
  pad(len/2,-.18,len,1.701*k,.198,steel)
  pad(len/2,.018,len-.06,1.111*k,.012,0x6b6d6b)
  for(let j=-5;j<=5;j++)pad(len/2,.03,len-.084,.01,.004,metal,j*.092*k)
  pad(len-.064,.034,.088,1.111*k,.004,0xe7bc5e)
 }
 // A continuous underside and folded skirts cover the actual full descent.
 step(flat+length/2,upper*show/2-.542,show*2,1.65*k,.391,0xbeb6a8,0,slope)
 for(const side of [-1,1]){
  const r=side*.64*k
  for(const [q0,s,y,len] of pads){
   const pad=(q,h,...a)=>step(q0+s*q,y+h,...a)
   pad(len/2,.016,len,.045,.941,null,r)
   pad(len/2,.957,len,.067,.051,grip,r)
   pad(len/2,.932,len,.054,.026,metal,r)/* 유리 윗테: 손잡이가 여기 얹힘 */
   pad(len-.01,.016,.014,.052,.916,GLASS26.edge,r)
   pad(len*.5,.17,.1,.054,.72,-1,r,slope*.45)
   pad(len/2,.041,len,.158,.154,metal,side*.73*k)
   pad(.065,.179,.098,.088,.778,steel,r)
   pad(.055,.827,.104,.136,.14,black,r)
  }
  // Raised truss, glass and grip share a pitch, with independent minimum
  // lengths at the ceiling cut. The dropped run continues to the next slab.
  for(const [offset,d,h,c] of [[-.29,.141,.46,metal],[.148,.048,.77,null],[.936,.054,.026,metal],[.962,.074,.055,grip]]){
   const q=offset<0?show:min(show,limit-offset-h)/* 옆판은 마감판까지 */
   step(flat+q*Math.sqrt(3)/2,upper*q/2+offset,2*q,d,h,c,r,slope)
  }
  // 유리 이음 선(약 1.2 m마다)과 반사 한 줄. 천장에서 끊기는 줄은 끝도 쇠테로 마감
  const R3=Math.sqrt(3),top=min(show,limit-.148-.77)*R3,n=Math.max(1,Math.round(top/1.05))
  for(let j=1;j<=n;j++){
   const x=top*j/n,end=j===n&&cut
   if(j<n||end)step(flat+x-(end?.012:0),upper*(x-(end?.012:0))/R3+.148,end?.026:.014,.052,.77,end?steel:GLASS26.edge,r,slope)
   const m=top*(j-.5)/n
   if(j%2)step(flat+m,upper*m/R3+.533-.36,.1,.054,.72,-1,r,slope*.5)
  }
  if(cut){const x=min(show,limit-.962-.055)*R3;step(flat+x,x/R3+.9895-.04,.05,.09,.08,black,r,slope)}
 }
 // 천장 높이에서 끊긴 위쪽 끝: 디딤판·밑판·옆판의 들쭉날쭉한 단면을 비탈에 직각인 판 하나로 막음(광수 12/29 "위에 저게 이상해")
 if(cut){const s=2*show+.03,c=.8660254;step(flat+s*c+.1175,s*.5-.2035-.265,.03,1.62*k,.53,0xa39b8d,0,slope)}
 const count=Math.ceil(show/.189),spacing=length/count,treads=[]
 for(let j=0;j<=count;j++)treads.push([step(flat,-.25,spacing,1.15*k,.25,0x54585c),step(flat,0,.028,1.128*k,.005,0xd8b85d)])
 // away = 이쪽 끝에서 멀어지는 쪽으로 움직임. put(상자, 앞으로, 높이, 보임, 길이)
 function run(time,away,put){
  const phase=(time*.37/spacing)%1*(away?1:-1)
  for(let j=0;j<=count;j++){
   const m=j+(phase<0?phase:phase-1),left=max(0,m)*spacing,right=min(count,m+1)*spacing
   const delta=(left+right)*.5,y=upper*show*(upper>0?min(count,m+1):max(0,m))/count+.022
   const [tread,stripe]=treads[j],w=right-left
   put(tread,delta,y,w>.0001,w)
   put(stripe,delta-upper*(w/2-.017),y,w>.032)
  }
 }
 return {count,spacing,treads,run}
}
// 영화관처럼 승강기 묶음 밖에 있는 에스컬 줄. rows: 아래 끝 x·z(땅 -y), 올라가는 쪽 dx·dz, 아래 바닥 높이 h, 발판 flat·far, 오르는 높이 rise, 보이는 높이 show, up=올라가는 줄.
// 돌려주는 mesh = 움직이는 디딤판, 그 아이들 = 고정판·유리·바닥 화살표(초록 타는 곳, 빨간 진입금지).
lifts18.runs=function(T,level,rows,{k=1,low=true}={}){
 const {sin,cos,atan2,PI}=Math,sets=[[],[],[],[]],reels=[],root=new T.Mesh(),levels=lifts18.survey('1F').levels
 const way=lifts18.way1910(T,root,level,levels,true)
 for(const o of rows){
  const a=atan2(-o.dz,o.dx),V=cos(a),U=sin(a),show=o.show??o.rise
  let into=1
  const step=(q,y,w,d,h,c,r=0,p=0)=>{
   const row={x:o.x+V*q+U*r,y:o.h+y+h*.5,z:o.z-U*q+V*r,w,h,d,c,a,slope:p};sets[c===null?2:c===-1?3:into].push(row);return row
  }
  const reel=lifts18.lane(step,{flat:o.flat,far:o.far||0,show,upper:1,slope:PI/6,limit:o.limit??Infinity,k})
  // 디딤판만 움직이는 묶음으로 옮김
  const live=new Set(reel.treads.flat());sets[1]=sets[1].filter(r=>!live.has(r));sets[0].push(...live)
  reels.push(time=>reel.run(time,o.up,(r,q,y,on,w)=>{r.mx=V*q;r.my=on?y:-480;r.mz=-U*q;r.mw=w}))
  const end=o.flat+show*Math.sqrt(3)+(o.far||0)
  way.landing(o.id+'.아래',o.up,true,null,o.x,o.h,o.z,-V,U,.64*k,-o.flat/2,.040)
  if(o.far)way.landing(o.id+'.위',!o.up,false,null,o.x+V*end,o.h+show,o.z-U*end,V,-U,.64*k,-o.far/2,.040)
 }
 way.finish()
 const box=new T.BoxGeometry(),bp=box.attributes.position,bn=box.attributes.normal,o3=new T.Object3D(),v=new T.Vector3(),m=new T.Matrix3()
 function write(r,i,pos,nor){
  o3.position.set(r.x+(r.mx||0),r.y+(r.my||0),r.z+(r.mz||0));o3.rotation.set(0,r.a,r.slope,'YXZ');o3.scale.set(r.mw??r.w,r.h,r.d);o3.updateMatrix()
  for(let j=0;j<24;j++){v.fromBufferAttribute(bp,j).applyMatrix4(o3.matrix);v.toArray(pos,(i*24+j)*3)}
  if(nor){m.getNormalMatrix(o3.matrix);for(let j=0;j<24;j++)v.fromBufferAttribute(bn,j).applyMatrix3(m).normalize().toArray(nor,(i*24+j)*3)}
 }
 function bake(list){
  const n=list.length*24,pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3),ix=[],c=new T.Color()
  list.forEach((r,i)=>{
   write(r,i,pos,nor);c.set(r.c===null||r.c===-1?0xffffff:r.c).convertSRGBToLinear()
   for(let j=0;j<24;j++)c.toArray(col,(i*24+j)*3)
   for(const q of box.index.array)ix.push(i*24+q)
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(ix)
  return g
 }
 const paint=new T.MeshLambertMaterial({emissive:0x080706,vertexColors:true})
 const pane=lifts18.pane(T)
 root.geometry=bake(sets[0]);root.material=paint
 const pos=root.geometry.attributes.position;pos.setUsage(T.DynamicDrawUsage)
 const fixed=new T.Mesh(bake(sets[1]),paint),glass=new T.Mesh(bake(sets[2]),pane),shine=new T.Mesh(bake(sets[3]),GLASS26.glint(T))
 fixed.name='ESC-20 · 고정판';glass.name='ESC-20 · 유리';shine.name='ESC-20 · 유리 반사'
 fixed.geometry.computeBoundingSphere();root.geometry.boundingSphere=fixed.geometry.boundingSphere.clone()
 root.add(fixed,glass,shine)
 root.traverse(q=>{q.userData.live11=q.userData.stair18=true})
 // 디딤판은 자리와 너비만 바뀜: 돌린 모서리를 한 번 셈해 두고 더하기만 함(값은 write 와 같음, 12/29 렉)
 const turn47=sets[0].map(r=>{
  o3.position.set(0,0,0);o3.rotation.set(0,r.a,r.slope,'YXZ');o3.scale.set(1,r.h,r.d);o3.updateMatrix();const e=o3.matrix.elements,k=new Float64Array(24*6)
  for(let j=0;j<24;j++)for(let c=0;c<3;c++){k[j*6+c]=e[c]*bp.getX(j);k[j*6+3+c]=e[4+c]*bp.getY(j)+e[8+c]*bp.getZ(j)}
  return k
 })
 function lay47(r,i,pos){
  const k=turn47[i],x=r.x+(r.mx||0),y=r.y+(r.my||0),z=r.z+(r.mz||0),w=r.mw??r.w
  for(let j=0,o=i*72;j<144;j+=6,o+=3){pos[o]=x+k[j]*w+k[j+3];pos[o+1]=y+k[j+1]*w+k[j+4];pos[o+2]=z+k[j+2]*w+k[j+5]}
 }
 function tick(time){
  for(const f of reels)f(time)
  const put=globalThis.ANS_LAG47===false?write:lay47
  for(let i=0;i<sets[0].length;i++)put(sets[0][i],i,pos.array)
  pos.needsUpdate=true
 }
 tick(0)
 return {mesh:root,tick,stats:way.stats}
}

lifts18.survey=function(level){
 const levels=['B5','B4','B3','B2','B1',...Array.from({length:17},(_,i)=>(i+1)+'F')]
 const heights=[-23.9,-19.4,-15.5,-11,-5,0,6,12,17,21.5,26,30.5,34.7,38.9,43.1,47.3,51.5,55.7,59.9,64.1,68.3,72.5]
 const index=levels.indexOf(level),k=index
 const shafts=[],flights=[]
 function shaft(id,bay,start,end,faces,seed=0,omit=[],cn=null,pad=null){
  if(k<start||k>end)return
  const stops=levels.map((_,i)=>i).filter(i=>i>=start&&i<=end&&!omit.includes(i))
  shafts.push({id,bay,stops,seed,cn,pad,faces:stops.includes(k)?faces.map(([x,z,nx,nz,w=1.1,r=0])=>({x,z,nx,nz,w,r})):[]})   // r = 문이 칸 면보다 방 벽 쪽으로 나와 있는 깊이(문틀 안 깊이), pad = 칸과 방 벽 사이 메울 네모
 }
 // R19.10 · final lower survey, B1 market and the entry-level plate.
 if(k>=0&&k<=21){
  shafts.length=0
  flights.length=0
  for(const east of [false,true]){
   const m=x=>east?600-x:x,p=east?'B':'A',q=east?'E':'W',s=east?-1:1
   const bay=(x,z,u,v)=>east?[m(u),z,m(x),v]:[x,z,u,v]
   const emZ=-51.6   // 지하(B5~B1)만 -53.2라 칸 깊이가 4.0 m(위층 5.6 m)였음 → 전 층 같은 칸. 지하 도면의 칸·승강장·문도 같이 옮김(12/25 vertical_check)
   shaft(p+'.비상용 EV',bay(275.2,-57.2,279.2,emZ),0,21,[[m(277.2),emZ,0,1,1.8]],east?5:0)
   for(const i of [0,1]){
    const z=i?-54.7:-51.15
    shaft(p+'.고객 EV '+(i+1),bay(283.2,z,286.3,z+3.55),0,21,
     [[m(286.3),z+1.775,s,0,1.25]],[east?4:0,east?1:5][i],[18,19])
   }
   const food=k===4,basement=k<=4
   shaft(q+'1.고객 EV 1',bay(268,basement?-13:-10.6,270.5,basement?-9:-8),0,14,[[m(270.5),basement?-11:-9.3,s,0]],east?2:4)
   shaft(q+'1.고객 EV 2',bay(268,basement?-17:-14.3,270.5,basement?-13:-10.6),0,14,[[m(270.5),basement?-15:-12.45,s,0]],east?5:2)
   shaft(q+'2.고객 EV',bay(268,-28,270.5,-23.6),0,16,[[m(270.5),-25.8,s,0]],east?3:1)
   const cargo=k>=5?[m(268),-46.1,s,0,1.8]:food?[m(264.45),-45.98,-s,0,1.8]:
     [m(266.2),east?-47.6:-44,0,s,1.8,east?0:.6]
   shaft(q+'2.화물 EV',bay(264.4,-47.6,268,-44.6)/* 지하만 -44(칸 깊이 3.6 m)였음 → 전 층 3.0 m 같은 칸. 지하 2~5층 서쪽 문은 방 벽(-44)에 그대로 있어 문턱이 0.6 m 깊음(12/25 vertical_check) */,east?3:0,k===20?20:19,k===20?[[m(265.25),-47.6,0,-1,1.1]]:[cargo],east?4:2,[],null,basement?bay(264.4,-44.6,268,-44):null)
   // S24 직원 EV(광수 12/20 18:38): a19 화물 EV 자리 x4.05~8·y57~59.6(거울), 지하1층~15층(16층은 지붕에 걸려 안 감 — 머리 공간은 15층 천장 안).
   // 문 = 지하1층은 바깥 둘레복도 쪽(서·동 바깥), 1~15층은 북쪽(뒷방·직원 EV 홀 쪽). 직원만 타는 칸(카드).
   shaft(q+'3.직원 EV',bay(264.05,-41.6,268,-39),4,19,[k===4?[m(264.05),-40.3,-s,0,1.1]:[m(267.05),-41.6,0,-1,1.1]],east?1:3)
   shaft('S.고객 EV '+(east?2:1),bay(291.55,18.2,295.05,21.2)/* 지하 1층만 21.6이라 그 층에서만 칸이 0.4 m 깊었음 → 전 층 같은 칸(12/25 vertical_check) */,0,11,[[m(293.3),18.2,0,-1]],east?0:5)
   if(k<=15)flights.push({id:'ESC-'+q,x:m(277),z:-13,a:Math.PI/2,L:15,end:15})
   // 영화관 승강기(12/25 vertical_check): 동쪽 EV-C2는 지하 1층~4층 마당까지 한 칸(2.6×2.6, 세계 X 314.4~317 · Z 6.3~8.9) —
   // 전에는 2~4층 보기에서만 옆자리(X 314~318.4 · Z 5.2~8.2)에 2.2×3.0 두 칸을 따로 그려 1층 칸·4관 승강장(commons cinemaLanding1912)과 어긋났다.
   // 문: 지하 1층·1층·4관 승강장(10.75 m) = 서쪽 면, 4층 마당(17 m) = 북쪽 면. 서쪽 EV-C1은 위에 승강장이 없어 지하 1층~1층만 다님.
   if(k<=5||east&&k<=8)shaft('EV-C'+(east?2:1),bay(283,6.3,285.6,8.9),4,east?8:5,k===8?[[315.7,6.3,0,-1,1.1]]:[[m(285.6),7.6,s,0,k>=5&&east?1.25:1.1]],east?2:0,[],
    east?{floor:k<=5?heights[k]:k===8?17:10.75,st:[-5,0,10.75,17],names:['B1','1','M','4']}:{floor:heights[k],st:[-5,0],names:['B1','1']})
  }
  for(let i=0;i<2;i++){
   const z=i?-40:-37.35,z1=i?-37.35:-34
   const f=-50.05-4.9*i
   shaft('FRT.화물 EV '+(i+2),[264.05,f-2.45,269,f+2.45],0,3,[[264.05,f,-1,0,1.8]],3*i)   // 서쪽 면 264.1 → 264.05: 지하 2~5층 도면 칸과 5 cm 달랐음(12/25 vertical_check)
   shaft('EV-R'+(i+1),[307.6,z,310.35,z1],5,11,[[307.6,(z+z1)/2,-1,0,.9]],i?3:0,[],
    {floor:k===5?0:k<8?7:heights[k],st:[0,7,17,21.5,26,30.5],names:['1','M','4','5','6','7']})
  }
 }

 return {index,levels,heights,shafts,flights}
}
lifts18.footprints=function(level){
 const {shafts,flights}=lifts18.survey(level)
 return [...shafts.map(s=>s.bay),...flights.map(f=>f.id==='ESC-S'?[305.35,12.99,320.47,23.57]:[f.x-2,-28,f.x+2,-13]),
  ...(level==='1F'||level==='B1')?[[288.6,7.67,302.2,10.53]]:[[287.4,7.7,296.23,10.5],[294.7,14.2,296.9,16.4],[303.1,14.2,305.3,16.4]]]
}

// Convex planar subtraction. Split only triangles intersecting a bore. Keep
// interpolated UV, normal, colour, texture id and camera-wall channels.
// Works on indexed Three slabs and non-indexed survey batches alike.
lifts18.cut=function(T,g,rectangles){
 if(!g||!rectangles.length)return
 // ShapeGeometry(array) creates material groups for plates and bridges.
 // All these plates share one floor texture, so the groups are redundant.
 if(g.groups.length){
  if(g.type!=='ShapeGeometry'&&g.type!=='ExtrudeGeometry')return
  g.clearGroups()
 }
 const {min,max,abs}=Math
 const bounds=rectangles.map(rect=>{
  const [x,z,u,v]=rect
  const poly=rect.poly||[[x,z],[u,z],[u,v],[x,v]]
  const edges=poly.map(([x,z],i)=>{
   const [a,b]=poly[(i+1)%poly.length],dx=a-x,dz=b-z
   return p=>dx*(p[2]-z)-dz*(p[0]-x)
  })
  return {x,z,u,v,edges}
 })
 const cols=Object.entries(g.attributes).sort(([k],[l])=>k==='position'?-1:l==='position'?1:0)
 const p=g.attributes.position,ind=g.index?.array,n=ind?ind.length:p.count
 if(!n||n%3||!g.attributes.position||cols.some(([_,a])=>a.count!==p.count||a.isInterleavedBufferAttribute))return
 const buckets=new Map(),x0=min(...bounds.map(o=>o.x)),x1=max(...bounds.map(o=>o.u)),z0=min(...bounds.map(o=>o.z)),z1=max(...bounds.map(o=>o.v))
 for(const q of bounds)for(let x=q.x>>2;x<=(q.u>>2);x++)for(let z=q.z>>2;z<=(q.v>>2);z++){
  let k=x*1000+z
  if(!buckets.has(k))buckets.set(k,[])
  buckets.get(k).push(q)
 }
 const out=[],removed=[],read=i=>{
  const a=[]
  for(const [,c] of cols)for(let j=0;j<c.itemSize;j++)a.push(c.array[i*c.itemSize+j])
  return a
 }
 function split(poly,edges,next){
  let inside=poly
  for(const f of edges){
   const pos=[],neg=[]
   let a=inside[inside.length-1],d=f(a)
   for(const b of inside){
    const h=f(b)
    if((d<0)!==(h<0)){
     const t=d/(d-h),q=a.map((v,i)=>v+t*(b[i]-v));pos.push(q);neg.push(q)
    }
    ;(h<0?neg:pos).push(b)
    a=b;d=h
   }
   if(neg.length>=3)next.push(neg)
   if(pos.length<3)return
   inside=pos
  }
 }
 for(let i=0;i<n;i+=3){
  const a=ind?ind[i]:i,b=ind?ind[i+1]:i+1,c=ind?ind[i+2]:i+2
  const x=min(p.getX(a),p.getX(b),p.getX(c)),u=max(p.getX(a),p.getX(b),p.getX(c))
  if(x>=x1||u<=x0)continue
  const z=min(p.getZ(a),p.getZ(b),p.getZ(c)),v=max(p.getZ(a),p.getZ(b),p.getZ(c))
  if(z>=z1||v<=z0)continue
  const list=(x>>2)===(u>>2)&&(z>>2)===(v>>2)?buckets.get((x>>2)*1000+(z>>2)):bounds
  if(!list)continue
  let parts
  for(const q of list){
   if(x>=q.u-.00001||u<=q.x+.00001||z>=q.v-.00001||v<=q.z+.00001)continue
   if(!parts)parts=[[read(a),read(b),read(c)]]
   const next=[]
   for(const poly of parts)split(poly,q.edges,next)
   parts=next
   if(!parts.length)break
  }
  if(!parts)continue
  removed.push(i)
  for(const poly of parts)for(let j=1;j<poly.length-1;j++){
   const a=poly[0],b=poly[j],c=poly[j+1]
   const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2]
   if(abs(ax*by-ay*bx)+abs(ax*bz-az*bx)+abs(ay*bz-az*by)>.0000001)out.push(a,b,c)
  }
 }
 if(!removed.length)return
 const idx=[]
 let k=0
 for(let j=0;j<n;j+=3){
  if(j===removed[k]){k++;continue}
  if(ind)idx.push(ind[j],ind[j+1],ind[j+2])
  else idx.push(j,j+1,j+2)
 }
 let offset=0
 for(const [key,att] of cols){
  const size=att.itemSize,buf=new att.array.constructor(att.array.length+size*out.length)
  buf.set(att.array)
  for(let j=0;j<out.length;j++)for(let k=0;k<size;k++)buf[att.array.length+j*size+k]=out[j][offset+k]
  g.setAttribute(key,new T.BufferAttribute(buf,size,att.normalized));offset+=size
 }
 for(let j=0;j<out.length;j++)idx.push(p.count+j)
 g.setIndex(idx)
 if(isFinite(g.drawRange.count))g.setDrawRange(0,idx.length)
 return removed.length
}
// Stair193. Photo-marked cutaways use mirrored stair treads. B1 arrives
// packed, B2..5 are procedural. Correct the same measured faces before
// shaft clipping in both paths, leaving survey and walk grids unchanged.
lifts18.step193=function(T,level,group){
 if(group.userData.stair193)return
 // id, long axis, first riser, direction, cross origin, width, clear run.
 const data={"B1":[5,[["SE",1,345.1,1,42,3.8,3.3],["SW",1,264.9,-1,55.2,3.8,3.7],["A",0,-50.6,-1,279.2,4.0,3.2],["B",0,-50.6,-1,316.8,4.0,3.2],["S",1,291.7,-1,22.6,3.8,3.1],["W1",0,-10.8,-1,264.05,3.95,4.4],["E1",0,-10.8,-1,332,3.95,4.4],["W2",0,-32.8,-1,264.05,3.95,4.4],["E2",0,-32.8,-1,332,3.95,4.4]]],"B2":[6,[["SE",1,345.1,1,42,3.8,3.3],["SW",1,264.9,-1,55.2,3.8,3.7],["A",0,-50.6,-1,279.2,4.0,3.2],["B",0,-50.6,-1,316.8,4.0,3.2],["S",1,289.05,1,22.6,3.8,3.75],["W1",0,-13.0,1,264.05,3.95,2.2],["E1",0,-10.8,-1,332,3.95,4.4],["W2",0,-35.0,-1,264.05,3.95,2.2],["E2",0,-32.8,-1,332,3.95,4.4]]],"B3":[4.5,[["SE",1,345.1,1,42,3.8,3.3],["SW",1,264.9,-1,55.2,3.8,3.7],["A",0,-50.6,-1,279.2,4.0,3.2],["B",0,-50.6,-1,316.8,4.0,3.2],["S",1,291.7,-1,22.6,3.8,3.1],["W1",0,-13.0,1,264.05,3.95,2.2],["E1",0,-10.8,-1,332,3.95,4.4],["W2",0,-35.0,-1,264.05,3.95,2.2],["E2",0,-32.8,-1,332,3.95,4.4]]],"B4":[3.9,[["SE",1,345.1,1,42,3.8,3.3],["SW",1,264.9,-1,55.2,3.8,3.7],["A",0,-50.6,-1,279.2,4.0,3.2],["B",0,-50.6,-1,316.8,4.0,3.2],["S",1,291.7,-1,22.6,3.8,3.1],["W1",0,-13.0,1,264.05,3.95,2.2],["E1",0,-10.8,-1,332,3.95,4.4],["W2",0,-35.0,-1,264.05,3.95,2.2],["E2",0,-32.8,-1,332,3.95,4.4]]],"B5":[4.5,[["SE",1,345.1,1,42,3.8,3.3],["SW",1,264.9,-1,55.2,3.8,3.7],["A",0,-50.6,-1,279.2,4.0,3.2],["B",0,-50.6,-1,316.8,4.0,3.2],["S",1,291.7,-1,22.6,3.8,3.1],["W1",0,-13.0,1,264.05,3.95,2.2],["E1",0,-10.8,-1,332,3.95,4.4],["W2",0,-35.0,-1,264.05,3.95,2.2],["E2",0,-32.8,-1,332,3.95,4.4]]]}
 const [height,stairs]=data[level],num=+level[1],rise=height/2,N=Math.round(rise/.17),dy=rise/N
 const runs=new Map(),stats={level,rects:stairs.length,tops:0,slips:0,turns:0,plates:0}
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256
 const g=canvas.getContext('2d')
 g.fillStyle='#8C6A43';g.fillRect(0,0,256,256)
 g.fillStyle='#1F2A44';g.fillRect(0,0,256,198)
 g.fillStyle='#F4F1EA';g.font='650 65px Pretendard, "Malgun Gothic", sans-serif'
 g.textBaseline='middle';g.textAlign='center'
 g.fillText('↑ '+(num===1?'1F':'B'+(num-1)),128,50,228)
 if(num!==5)g.fillText('↓ B'+(num+1),128,148,228)
 const positions=[],uv=[]
 function draw(x,z,dir,side,h,w,l,slot){
  const row=slot===0?4:slot===1?102:208
  const next=slot===2?248:row+90
  for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   const r=(i-.5)*w,f=(j-.5)*l
   positions.push(x+dir*f-side*r,h,z+side*f+dir*r)
   uv.push(.02+.96*i,1-(j?row:next)/256)
  }
 }
 function add(ax,ua,ub,va,vb,h,paint,shift){
  const u=Math.min(ua,ub),U=Math.max(ua,ub),key=Math.round(h*1000)
  if(!runs.has(key))runs.set(key,[])
  runs.get(key).push({x:ax?u:va,z:ax?va:u,r:ax?U:vb,b:ax?vb:U,ax,paint,shift})
 }
 for(const [code,ax,start,sg,v0,S,L] of stairs){
  const fw=(S-.2)/2,tr=L/N,end=start+L*sg
  const on=(u,v,h,w,d,slot)=>draw(ax?u:v,ax?v:u,ax?sg:0,ax?0:sg,h,w,d,slot)
  if(!(num===1&&(code==='SE'||code==='SW'))){
   on(start-sg*.45,v0+fw*.5,.031,1.06,.35,0);stats.plates++
  }
  if(num!==5){
   on(start-sg*.45,v0+S-fw*.5,.031,1.06,.35,1);stats.plates++
  }
  for(let i=0;i<N;i++){
   const u=start+sg*i*tr,e=u+sg*tr*.85,z=dy*(i+1)
   add(ax,u,u+sg*tr,v0,v0+fw,z,false)
   // Reuse each old 80 mm strip; move it to the leading edge. It used
   // to cross the riser on the shorter flights.
   add(ax,e,e+sg*.08,v0,v0+fw,z+.004,true,[u+.036*sg])
  }
  add(ax,end,end+sg*1.8,v0,v0+S,rise,false)
  for(let i=0;i<4;i++){
   const u=end-sg*i*tr,z=rise+(i+1)*dy
   add(ax,u,u-sg*tr,v0+S-fw,v0+S,z,false)
   on(u-sg*.036,v0+S-fw*.5,z+.005,fw-.102,.03,2)
   stats.turns++
  }
 }
 const bronze=new T.Color(0x8c6a43).convertSRGBToLinear().multiplyScalar(.8)
 const stone=new T.Color(0xcfc8bc).convertSRGBToLinear().multiplyScalar(.8)
 for(const mesh of group.children){
  if(!mesh.isMesh||mesh.isInstancedMesh)continue
  const {position:p,color:c,normal:n,tid}=mesh.geometry.attributes
  if(!(p&&c&&n))continue
  let dirty=false
  for(let i=0;i<p.count-2;i+=3){
   if(n.getY(i)<.999)continue
   const y=p.getY(i),list=runs.get(Math.round(y*1000))
   if(!list||p.getY(i+1)!==y||p.getY(i+2)!==y)continue
   const x=p.getX(i),r=p.getX(i+1),u=p.getX(i+2),z=p.getZ(i),s=p.getZ(i+1),v=p.getZ(i+2)
   const x0=Math.min(x,r,u),x1=Math.max(x,r,u),z0=Math.min(z,s,v),z1=Math.max(z,s,v)
   for(const q of list){
    if(Math.abs(q.x-x0)>.004||Math.abs(q.r-x1)>.004||Math.abs(q.z-z0)>.004||Math.abs(q.b-z1)>.004)continue
    dirty=true
    const color=q.paint?bronze:stone
    for(let k=i;k<i+3;k++){
     c.setXYZ(k,color.r,color.g,color.b)
     if(tid)tid.setX(k,0)
     if(q.paint){
      const X=p.getX(k),Z=p.getZ(k),t=q.shift[0]+((q.ax?X>(x0+x1)/2:Z>(z0+z1)/2)?.015:-.015)
      const b=q.ax?(Z>=(z0+z1)/2?z1-.051:z0+.051):(X>=(x0+x1)/2?x1-.051:x0+.051)
      p.setXYZ(k,q.ax?t:b,y+.001,q.ax?b:t)
     }
    }
    if(q.paint)stats.slips+=.5;else stats.tops+=.5
    break
   }
  }
  if(dirty){p.needsUpdate=c.needsUpdate=true;if(tid)tid.needsUpdate=true}
 }
 const tex=new T.CanvasTexture(canvas)
 tex.encoding=T.sRGBEncoding;tex.anisotropy=2
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geom.computeVertexNormals()
 const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
 mesh.name='Stair193-'+level
 mesh.matrixAutoUpdate=false
 group.add(mesh);group.userData.stair193=stats
}
lifts18.openBasement=function(T,group,pit,shafts,flights){
 const holes=[],doors=[]
 for(const {bay:[x,z,u,v],faces} of shafts){
  holes.push([x+.132,z+.132,u-.132,v-.132])
  for(const {x,z,nx,nz,w} of faces){
   const X=nx?.115:w/2+.004,Z=nz?.115:w/2+.004
   doors.push([x-X,z-Z,x+X,z+Z])
  }
 }
 for(const {id,x,z,a,L} of flights){
  if(id!=='ESC-S')holes.push([x-1.856,z-L+.05,x+1.856,z-1.65])
  else{
   const q=[305.35,12.98,320.48,23.59]
   q.poly=[[.01,-1.85],[L-.01,-1.85],[L-.01,1.85],[.01,1.85]].map(([u,v])=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)])
   holes.push(q)
  }
 }
 for(const o of group.children){
  if(!o.isMesh||o.isInstancedMesh||o.userData.entries||o.name==='pguide_sensors')continue
  if(o.name==='esc_steps'){o.visible=false;o.geometry.setDrawRange(0,0);continue}
  lifts18.cut(T,o.geometry,[...holes,...doors])
 }
 if(pit)lifts18.cut(T,pit.geometry,holes)
}
// A single curved screen follows the *same* polygon as the slab opening.
// No detached coping or floor posts. Keep the escalator comb end open.
lifts18.slot=function(){
 const x=27.5,r=36.22,y=7.56,b=10.24,t=.37,p=[[x,y]]
 for(const sign of [-1,1])for(let j=0;j<=22;j++){
  const a=(j/22+(sign<0?-1:0))*Math.PI/2
  p.push([r-t+t*Math.cos(a),(sign<0?y+t:b-t)+t*Math.sin(a)])
 }
 p.push([x,b])
 return p
}
lifts18.guard=function(C,path,h,H=1.14){
 const T=C.THREE,p=[],index=[],uv=[]
 for(const [i,[x,y]] of path.entries()){
  p.push(x,h,-y,x,h+H,-y);uv.push(i,0,i,1)
  const k=i*2
  if(i)index.push(k-2,k,k+1,k-2,k+1,k-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 const m=new T.Mesh(g,C.glass('#E4EBE6',.12))/* E24: 유리 난간 투명(F 눈검사 12층 회랑 '흰 불투명' — 다른 유리와 같은 0.16) */
 m.name='ESC · continuous curved glass'
 m.userData.stair18=true
 C.add(m)
 return m
}

// R19.10 · Landing, hall and cinema use the same indexed atlas. The direction
// lamps are bound to the motion records, not to a guessed camera direction.
lifts18.label1910=['주차장','주차장','주차장','발렛 라운지','식품관','명품 · 화장품','해외 명품','여성 패션','영패션','남성 · 스포츠','아동 · 완구','식당가','리빙','가전 · 테크','서점 · 취미','하늘 미술관','하늘 미술관','문화홀','직원 시설','사무실','전망 레스토랑','VIP 라운지']
lifts18.directory1910=['주차장','주차장','주차장','발렛 · 주차장','식품관 · 푸드홀','명품 · 화장품 · 쇼룸','명품 · 시계 · 주얼리','여성 · 슈즈 · 핸드백','캐주얼 · 영패션','남성 · 골프 · 스포츠','아동 · 완구 · 패밀리','식당가 · 하늘 마당','가구 · 침구 · 주방','가전 · 테크','서점 · 취미 · 반려동물','하늘 미술관 · 카페 · 아트숍','하늘 미술관 위층','문화홀 · 문화센터','직원 식당 · 휴게실','사무실','전망 레스토랑','VIP 라운지 · 샴페인 바']
if(globalThis.ANSsign40){
 // 아래 번호는 B5부터 시작하는 승강기 정류장 표의 순서다.
 const dir=lifts18.directory1910, short=lifts18.label1910
 dir[5]='명품·화장품·쇼룸·영화관'
 dir[8]='캐주얼 · 영패션 · 란제리'
 dir[10]='아동·완구·가족 휴게실'
 dir[11]='식당가 · 하늘 정원'
 dir[12]='가구·침구·주방·하늘 마당'
 dir[20]='전망 레스토랑 · 카페 · 바'
 dir[21]='VIP 라운지 · 샴페인 바'
 short[12]='리빙 · 하늘 마당'
}
// Keep the real terrazzo/paving over both existing landings. Only the void
// under the moving flights is cut out. Authoring coordinates, y points north.
lifts18.cut1910=function(item){
 const [k,name,n,p,...rest]=item
 const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]),mx=(Math.max(...xs)+Math.min(...xs))*.5,my=(Math.max(...ys)+Math.min(...ys))*.5
 const diag=Math.max(...xs)-Math.min(...xs)>8
 const a=diag?Math.atan2(7.04,13.24):Math.PI/2,V=Math.cos(a),U=Math.sin(a)
 const poly=p.map(([x,y])=>{
  let q=(x-mx)*V+(y-my)*U,r=-(x-mx)*U+(y-my)*V
  // Do not scale the glass and comb; the edge is tucked under the end cap.
  q=diag?q*13.30/15:q*13.30/15+.8;r*=.929
  return [mx+q*V-r*U,my+q*U+r*V]
 })
 return [k,name,n,poly,...rest]
}
lifts18.way1910=function(T,parent,level,levels,compact=false){
 const size=1024,canvas=typeof document!=='undefined'?document.createElement('canvas'):null
 if(canvas)canvas.width=canvas.height=compact?size/2:size
 const g=canvas?.getContext('2d'),key={},dyn=[],stats={led:[],floor:[],ev:[],directory:[],boards:[]}
 if(compact&&g)g.scale(.5,.5)
 const layers=[0,1].map(()=>({p:[],i:[],uv:[],attr:null}))
 const ink='#171a20',white='#fff9eb',gold='#ffd391',brass='#b99968'
 function patch(id,x,y,w,h,paint){
  key[id]=[(x+.5)/size,1-(y+h-.5)/size,(x+w-.5)/size,1-(y+.5)/size]
  if(!g)return
  g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();paint(w,h);g.restore()
 }
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function line(t,x,y,s,c,w,align='center',weight=620,bloom=0){
  g.save();g.textAlign=align;g.textBaseline='middle';g.fillStyle=c
  g.shadowBlur=bloom;g.shadowColor=c;g.font=weight+' '+s+'px Pretendard, "Noto Sans KR", "Malgun Gothic", sans-serif'
  if('letterSpacing' in g)g.letterSpacing=(s*.015)+'px'
  g.fillText(t,x,y,w);g.restore()
 }
 function arrow(x,y,d,b,c){
  g.save();g.translate(x,y);g.scale(b,-b*d);g.fillStyle=c;g.beginPath()
  g.moveTo(0,1);for(let [i,j] of [[.93,.05],[.62,-.23],[.21,.22],[.21,-1],[-.21,-1],[-.21,.22],[-.62,-.23],[-.93,.05]])g.lineTo(i,j)
  g.closePath();g.fill();g.restore()
 }
 for(let e=0;e<2;e++)patch('p'+e,390+e*132,0,128,128,()=>{
  const glow=g.createRadialGradient(59,48,5,64,64,63)
  glow.addColorStop(0,e?'#27da91':'#ff5948');glow.addColorStop(.90,e?'#009756':'#cc2627');glow.addColorStop(1,e?'#65ffc8':'#ff9072')
  g.fillStyle=glow;g.beginPath();g.arc(64,64,63,0,Math.PI*2);g.fill()
  g.shadowColor=white;g.shadowBlur=4
  if(e)arrow(64,64,1,44,'#ffffff');else rect(22,52,84,24,'#ffffff')
 })
 patch('metal',675,0,20,20,(w,h)=>rect(0,0,w,h,'#95826b'))
 patch('dir',0,0,380,856,(w,h)=>{
  rect(0,0,w,h,brass);rect(3,3,w-6,h-6,ink)
  line(level,18,38,43,gold,88,'left',730);line('층별 안내',w-20,38,29,white,221,'right')
  rect(16,70,w-32,2,brass)
  for(let k=0;k<22;k++){
   const i=21-k,row=i<5?'B'+(5-i):i-4+'F',yy=94+k*34.65
   if(row===level)rect(9,yy-17,w-18,34,row==='B1'?'#8A6E55':'#594733')
   line(row,72,yy,23,gold,60,'right',720);line(lifts18.directory1910[i],90,yy,22,white,w-108,'left',530)
  }
 })
 // Two directions per stop, including the cinema mezzanine.
 for(let k=0;k<46;k++){
  const i=k>>1,text=i<5?'B'+(5-i):i===22?'M':i-4+'F'
  patch(text+(k%2?'+':'-'),390+k%5*126,136+Math.floor(k/5)*55,122,51,(w,h)=>{
   rect(0,0,w,h,'#28282b');arrow(22,25,k%2?1:-1,15,gold)
   if(!globalThis.ANSPlate11?.print(g,ANSPlate11.floor(text),41,0,78,51))line(text,78,27,34,'#ffdf9d',73,'center',690,2)
  })
 }
 function face(id,x,y,z,nx,nz,w,h,floor=false,hanging=false){
  const batch=layers[+hanging],n=batch.p.length/3
  for(const [u,v]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const a=u*w*.5,b=v*h*.5
   batch.p.push(x+nz*a-(floor?nx*b:0),y+(floor?0:b),z-nx*a-(floor?nz*b:0))
  }
  batch.i.push(n,n+1,n+2,n,n+2,n+3)
  function set(id){
   const [u,v,r,t]=key[id],buf=batch.attr?batch.attr.array:batch.uv
   let j=n*2
   for(let num of [u,v,r,v,r,t,u,t])buf[j++]=num
   if(batch.attr)batch.attr.needsUpdate=true
  }
  set(id);return set
 }
 function ev(id,x,y,z,nx,nz,board){
  const set=face(levels.includes(level)?level+'+':'1F+',x,y,z,nx,nz,.62,.257)
  const glow35=globalThis.Day33?.lift35?face('metal',x+.377*nz,y,z-.377*nx,nx,nz,.092,.092):null
  const row={id,x,y,z,nx,nz}
  stats.ev.push(row)
  let old=''
  return function(name,dir,lit){
   if(glow35&&row.arrive35!==!!lit){row.arrive35=!!lit;glow35(lit?'p1':'metal')}
   // Read the landing, including the B level. Keep the moving car position separately.
   row.carFloor=/^\d+$/.test(name)?name+'F':name
   let label=lit==null&&levels.includes(level)?level:row.carFloor
   if(!key[label+'+'])label='M'
   const widget=label+(dir>0?'+':'-')
   row.floor=label;row.arrow=dir>0?'↑':'↓'
   if(widget!==old){set(widget);old=widget}
  }
 }
 function directory(id,x,y,z,nx,nz){
  face('dir',x,y,z,nx,nz,.48,1.082);stats.directory.push({id,x,y,z,nx,nz})
 }
 let labels=0
 function landing(id,enter,up,to,x,y,z,nx,nz,outer,offset=.33,grade=.034,ceiling=3.36){
  const badge='p'+Number(enter)
  for(const s of [-1,1]){
   const X=x+nz*s*outer,Z=z-nx*s*outer
   face(badge,X,y+.897,Z,nx,nz,.115,.115)
   stats.led.push({id,enter,x:X,y:y+.897,z:Z,nx,nz})
  }
  face(badge,x+nx*offset,y+grade,z+nz*offset,nx,nz,.254,.254,true)
  stats.floor.push({id,enter,x:x+nx*offset,y:y+grade,z:z+nz*offset,nx,nz})
  if(!enter||!to)return
  const market=level==='B1',idx=levels.indexOf(to)
  const title=market?compact?'영화관':x<300?(nz<0?'물비늘 수산':'한상마루 푸드홀 · 노을 마당'):
    nz<0?'오늘찬 델리':'해돋이 마당 · CAVELIAN':lifts18.label1910[idx]||to
  const token='s'+to+(up?'+':'-')+(market?title:'')
  if(!key[token]){
   patch(token,390,696+labels++*81,626,77,(w,h)=>{
    rect(0,0,w,h,brass);rect(3,3,w-6,h-6,ink)
    if(market){
     rect(3,3,79,71,'#8A6E55')
     line('B1',42,40,37,white,68,'center',710)
     if(compact){
      line(title,256,40,42,white,290,'center',630,2);arrow(461,38,up?1:-1,21,white)
      line(to,549,40,42,gold,102,'center',710,2)
     }else{
      line(title,277,40,37,white,364,'center',630,2);rect(474,17,2,43,brass)
      arrow(508,38,up?1:-1,21,white);line(to,572,40,40,gold,72,'center',710,2)
     }
    }else{
     arrow(49,38,up?1:-1,23,white)
     line(to,149,40,43,gold,125,'center',710,2);rect(216,17,2,43,brass)
     line(title,414,40,40,white,374,'center',630,2)
    }
   })
  }
  const own=market&&compact,X=own?27.1:x-nx*.34
  const Z=own?-8.9:z-nz*.34 // 0.6 m 안쪽: 앞에 매단 층 안내판과 붙어 보이지 않게(12/24). 지하 1층도 같은 자리(12/29: 안내판과 0.5 m 앞뒤라 글씨가 겹쳤음)
  face(token,X,y+2.588,Z,nx,nz,1.66,.266,false,true)
  face(token,X-nx*.05,y+2.588,Z-nz*.05,-nx,-nz,1.66,.266,false,true)
  for(const k of [-1,1]){
   const length=Math.max(.08,ceiling-2.71)
   face('metal',X+nz*.601*k-nx*.022,y+2.71+length*.5,Z-nx*.601*k-nz*.022,nx,nz,.016,length,false,true)
   face('metal',X+nz*.601*k-nx*.022,y+2.71+length*.5,Z-nx*.601*k-nz*.022,-nx,-nz,.016,length,false,true)
  }
  stats.boards.push({id,to,title,x:X,y:y+2.588,z:Z,nx,nz,up})
 }
 function finish(){
  const tex=canvas?new T.CanvasTexture(canvas):null
  if(tex){tex.encoding=T.sRGBEncoding;tex.anisotropy=4}
  const mat=new T.MeshBasicMaterial({map:tex,alphaTest:.42,toneMapped:false})
  layers.forEach((row,i)=>{
   if(!row.i.length)return
   const geo=new T.BufferGeometry()
   geo.setIndex(row.i);geo.setAttribute('position',new T.Float32BufferAttribute(row.p,3))
   row.attr=new T.Float32BufferAttribute(row.uv,2)
   geo.setAttribute('uv',row.attr)
   const mesh=new T.Mesh(geo,mat)
   mesh.name=i?'ESC · suspended destinations':'EV · active displays / ESC · signals & decals'
   mesh.userData.live11=true
   if(i)mesh.onBeforeRender=(renderer,scene,camera)=>{
    const cut=globalThis.ANSsign197?.low||Math.abs(camera.matrixWorld.elements[9])>=Math.sin(42*Math.PI/180)
    geo.setDrawRange(0,cut?0:row.i.length)
   }
   parent.add(mesh)
  })
 }
 return {ev,directory,landing,finish,stats}
}

;
// R19.10 – 15 sealed displays with concealed access panels. All dimensions are metres in the surveyed plan, +Y north.
// The aperture has a flat leaf even where the returns on either side curve.
window.Show18=(()=>{
 const {sin,cos,PI,hypot,min,max}=Math
 const along=(d,s,t)=>[d.x+cos(d.angle)*s-sin(d.angle)*t,d.y+sin(d.angle)*s+cos(d.angle)*t]
 const bays=window.ANS_BAYS14.map(q=>({...q,items:[],locked:true,manual:0,open:0}))
 const home=new T.Group(),live=new T.Group()
 const mannequins26=[]
 home.position.set(260,0,18);home.add(live);D.add(home)
 const openForCrew=new Set()
 const crew=[],state={rear:{value:2.4},night:0,bay:null,phase:'영업',staff:0}
 let geom,coarseGeometry,batch,positions,normals,colors,towel,night=null,active=null
 function build(out,toGeo,f4,vcGeo,VC,mannequin,bag,plinth){
  const mark=()=>out.p.length
  const range=(start,x,y)=>({start,end:mark(),x,y})
  const coarse={p:[],n:[],u:[],c:[]}
  let base
  // Silhouettes and the full articulated access leaf share the original batch.
  // Cues stay in the exact same place. Never simplify an active night reset.
  function silhouette(x,y,z,a,c) {
   const add=(g,col,dx,dy,dz=0)=>vcGeo(coarse,g.translate(dx,dy,dz),col,x,y,z,a)
   add(new T.CylinderGeometry(.27,.27,.075,6,1,true),'#4e4943',0,.037)
   add(new T.CylinderGeometry(.26,.27,.01,6,1,false),'#c9a36b',0,.076)
   for(const q of [-1,1]){
    add(new T.CylinderGeometry(.07,.034,.59,4,1,true),'#f0e7d6',.078*q,.38)
    add(new T.CylinderGeometry(.071,.035,.57,4,1,true),c,.219*q,1.25,.04)
   }
   const hem=c==='#2B2A28'||c==='#5d4a3c'?.52:.66
   const coat=new T.LatheGeometry([[.305,hem],[.146,1.23],[.20,1.53],[.066,1.608]].map(p=>new T.Vector2(...p)),6)
   add(coat.scale(1,1,.67),c,0,0)
   add(new T.SphereGeometry(1,5,3).scale(.096,.17,.102),'#f0e7d6',0,1.76)
  }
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
   // Straight 800 mm pocket track, clear to the finished shop floor. Reveal
   // under the matching veneer reads as a joint without a protruding pull.
   const n=mark()
   function timber(width,height,depth,t,c){
    const [x,y]=along(d,0,t)
    vcGeo(out,new T.BoxGeometry(width,height,depth),c,x,1.207,-y,a)
   }
   timber(.799,2.383,.069,.045,'#271B14')
   timber(.796,2.38,.011,.005,'#E8D9BF')
   b.leaf=range(n,...along(d,-.4*d.side,.09))
   b.leaf.coarse=coarse.p.length
   for(const k of ['p','c','n'])coarse[k].push(...out[k].slice(n))
   const cloth=mark()
   function pleat(k){
    const v=k/5,l=min(R.length-2,Math.floor(v)),t=v-l
    const point=idx=>{const p=R[idx],r=k%2?.235:.277;return [p[0]-p[2]*r,-p[1]+p[3]*r]}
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
   mannequin(i,x,y,z,a,c){const n=mark();
     if(window.Mannequin26?.shopWindow){mannequins26.push([i,x,y,z,a,c,bays[i].store]);record(i,n,x,z,c,true);return}
     mannequin(out,x,y,z,a,c);
     if([3,4,9,10].includes(bays[i].store))bag(out,x+.268*cos(a)+.163*sin(a),y+.545,z-.268*sin(a)+.163*cos(a),a,'#83533B')
     record(i,n,x,z,c,true);silhouette(x,y,z,a,c)},
   plinth(i,...args){base=mark();plinth(out,...args);plinth(coarse,...args)},
   bag(i,x,y,z,a,c){
    const bay=bays[i]
    if(bay.store===6){
     bag(out,x,y,z,a,c)
     vcGeo(coarse,new T.BoxGeometry(.394,.282,.145),c,x,y+.143,z,a)
     vcGeo(coarse,new T.TorusGeometry(.105,.017,3,4,PI),c,x,y+.28,z,a)
    }else{
     // Cosmetics, not handbags, for the fragrance and beauty houses.
     // Each item stands on its own plinth in front of the rear artwork.
     const k=(bay.id+bay.items.length)%3
     const pigment=bay.campaign1912.fg,accent=bay.campaign1912.bg
     const vial=(u,v,r,H,s)=>{
      const X=x+u*cos(a)+v*sin(a),Z=z-u*sin(a)+v*cos(a)
      const lathe=(h,t,r0,r1,tint)=>vcGeo(out,new T.CylinderGeometry(r1,r0,t,12),tint,X,y+h+t/2,Z,a)
      const body=H*(k===1?.64:.76)
      lathe(0,.028,.93*r,r,'#C69A61')
      lathe(.028,body-.028,r,r*(k===2?.74:1),s?pigment:accent)
      lathe(body,.048,r*(k===2?.74:1),r*.54,'#DABA80')
      lathe(body+.048,H-body-.048,.53*r,.53*r,s?'#302830':pigment)
      lathe(.14*H,.016,r*1.016,r*1.016,'#D9B580')
      const u0=r*(k===2?.88:1)
      vcGeo(out,new T.BoxGeometry(r*.91,body*.38,.012),s?accent:pigment,X+sin(a)*u0,y+body*.57,Z+cos(a)*u0,a)
      vcGeo(coarse,new T.CylinderGeometry(r*.78,r,H,7),s?pigment:accent,X,y+H*.5,Z,a)
     }
     vial(-.083,-.087,.147,.51+.08*k,0);vial(.146,.079,.082,.284+.075*((k+1)%3),1)
     vial(-.126,.145,.068,.199,1)
    }
    record(i,base,x,z,c)
   },
   finish(){
    const n=mark()
    vcGeo(out,new T.BoxGeometry(.177,.154,.047),'#A5DEDA',0,-.012,0,0)
    vcGeo(out,new T.BoxGeometry(.171,.051,.078),'#D8EFED',0,.046,0,0)
    towel=range(n,0,0)
    geom=toGeo(out);coarseGeometry=toGeo(coarse)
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
    const mesh=batch=new T.Mesh(geom,material);mesh.name='쇼윈도 · 진열품 및 가림막'
    if(mannequins26.length)window.Mannequin26.shopWindow(T,live,mannequins26)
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
    if(doorway)box(X,Y,2.392,L,.08,.008,'#463325',a)
    const z=doorway?2.4:0
    box(X,Y,z,L+.001,.08,top-z-.04,'#5A3B26',a)
    box(X,Y,top-.04,L+.002,.099,.04,'#3A2F25',a)
    done()
   }
   // Pack the shop face with the other walnut panels so that the wood
   // grain, reflection and illumination continue across the joint.
   const m=box(...along(d,0,.0845),.017,.794,.011,2.376,'#5A3B26',d.angle)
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
 // Translate in the local frame and clip the portion inside the pocket.
 // Rebuild the visible rectangle only, including its low LoD and printed front.
 function turn(b,amount,scale){
  if(b.rot===amount&&b.height===scale)return
  const {start,end}=b.leaf,d=b.door,c=cos(d.angle),s=sin(d.angle),a=geom.attributes
  b.open=amount; b.locked=!(b.permit||active===b)
  Case19.move(b,amount,scale,d.x,d.y)
  const m=b.veneer
  if(m?.userData.rewrite){
   const [u,v]=along(d,.399*d.side*amount,.0845)
   m.position.set(u,.6085+.5965*scale,-v)
   m.scale.x=.794*Math.max(.00002,1-amount)
   m.scale.y=1.183+1.193*scale
   m.rotation.y=d.angle
   m.updateMatrix();m.userData.rewrite()
  }
  for(let i=start;i<end;i+=3){
   const along0=(positions[i]-d.x)*c-(positions[i+2]+d.y)*s
   const travel=(d.side*.40-along0)*amount
   a.position.array[i]=positions[i]+c*travel
   a.position.array[i+1]=positions[i+1]>1.2?1.2+(positions[i+1]-1.2)*scale:positions[i+1]
   a.position.array[i+2]=positions[i+2]-s*travel
  }
  for(const k of ['position','normal']){
   const dst=coarseGeometry.attributes[k]
   dst.array.set(a[k].array.subarray(start,end),b.leaf.coarse)
   dst.needsUpdate=true
  }
  a.normal.needsUpdate=a.position.needsUpdate=true;b.rot=amount;b.height=scale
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
  const arr=globalThis.shift21??=[]
  arr[i]={x:260+x,z:18-y,y:h,yaw,walk,open:true}
  person.visible=!globalThis.Model21?.live21;person.rotation.y=yaw;person.position.set(x,h,-y)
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
  const [X,Z]=window.R199Facade.doors.filter(e=>e[3]==='g').sort((p,q)=>hypot(p[0]-b.X,p[1]-b.Z)-hypot(q[0]-b.X,q[1]-b.Z))[0]
  const s=sin(d.angle),c=cos(d.angle)
  const q=max(0,t-i*.75)
  const a=along(d,i?.29:-.24,1.18)
  const gate=window.Show18.sideDoors.find(k=>k.id===(X<300?12:13))
  const [u,v,nx,ny]=gate.center
  const exit=[u,v],last=[b.X-260+s*2.55+(i?.48:-.48)*c,18-b.Z-c*2.55+(i?.48:-.48)*s]
  const outside=[u+nx*2.55,v+ny*2.55]
  const inside=[u-nx*2.45,v-ny*2.45]
  const route=[a,inside,outside,last]
  let remaining=q*1.38
  for(let j=0;j<3;j++){
   const [x,y]=route[j],[u,v]=route[j+1],l=hypot(u-x,v-y)
   if(remaining<l){
    const f=remaining/l
    if(j===1){
     const opening=ease((Math.min(remaining,l-remaining)-.28)/1.27)
     gate.open=Math.max(gate.open||0,opening)
     openForCrew.add(gate)
    }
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
  dark=false // No night actors, carried items, or unattended service gates.
  if(!geom)return
  const parent=scene||home
  if(live.parent!==parent)parent.add(live)
  for(const m of live.children)if(m.name.startsWith('측문'))m.visible=!scene // 1층 보기에서는 손님 따라 여닫히는 같은 문짝을 floor-1F.js(sideGate26)가 그림
  live.position.y=scene?-(window.ANS_LIFT26||.29):0 // 1층 보기: 밖 모형처럼 0.29 내려 바닥에서 같은 높이(전에는 진열·문짝이 안에서만 29 cm 높았음, 12/25)
  if(state.street)state.street.visible=!scene
  if(!dark&&night!==null){
   if(active)reset(active,t-night>=53)
   night=null
  }
  if(dark&&night===null){
   night=typeof debugMode!=='undefined'&&debugMode&&paused?0:t
   active=bays[state.night++%bays.length]
   state.bay=active.id
  }
  const dressing=window.MomBLD?.display(),u=t-night
  if(active&&u>=87)reset(active,true)
  if(!active||u<25||u>=33)move(towel,0,0,0,true)
  for(const b of bays){
   const d=b.door,index=window.FLOORVIEW.wallGroup(sin(d.angle),cos(d.angle))-1
   const height=scene&&state.top?(state.top-1.2)/3.98:scales?scales[index]:1
   const rot=active===b?ease((u-2)/2)-ease((u-54)/2):0
   const cover=active===b?ease(u/2.5)-ease((u-56)/3):b.id===22?dressing?.cover||0:0
   turn(b,b.permit?b.manual:rot,height)
   shade(b,cover,height)
  }
  for(const gate of openForCrew)gate.open=0
  if(active)work(active,u)
  else{
   for(let p of crew)p.visible=false
   state.phase=dressing?.cover?'22번 진열창 교체':dark?'완료':'영업';state.removed=0
  }
  for(const gate of openForCrew){
   gate.setOpen(gate.open)
   if(!gate.open)openForCrew.delete(gate)
  }
  state.staff=active?2:0;if(!active&&globalThis.shift21)globalThis.shift21.length=0
  const span=scene&&typeof cam!=='undefined'&&cam?.isOrthographicCamera?(cam.top-cam.bottom)/cam.zoom:0
  const far=!window.MomBLD&&!active&&span>(batch.geometry===coarseGeometry?29:30)
  batch.geometry=far?coarseGeometry:geom
  state.lod=far?'overview':'detail' 
 }
 return {build,wall,clearance,tick,state,bays,sideDoors:[],
  // Staff service and the night crew use the same track.
  service(id,amount,staff=false){
   const b=bays.find(b=>b.id===Number(id))
   if(!b||!geom||(!staff&&amount>0))return false
   b.manual=staff?step(Number(amount)||0):0;b.permit=!!staff&&b.manual>0
   b.locked=!b.permit;turn(b,b.manual,b.height??1);return true
  },
  addMoving(mesh){live.add(mesh)},
  exterior1911(mesh){mesh.name='측문 안쪽 3D 통로';home.add(mesh);state.street=mesh},
  setOpen(id,fraction){this.sideDoors.find(g=>g.id===Number(id))?.setOpen(fraction)},
  detach(){
  state.top=null;state.rear.value=2.4;batch.geometry=geom;for(const b of bays){b.veneer=null;b.manual=0;b.permit=false;b.rot=NaN}
  if(state.street)state.street.visible=true
  home.add(live)
 }}
})()

