// Only decode the illustration sheets used by the current floor.
// Atlas UVs are baked into the plane so pack11 can merge them without per-mesh state.
window.R19Art=(()=>{
 const groups={"4F":["r19-4F-0"],"5F":["r19-5F-0"],"10F":["r19-10F-0"],"11F":["r19-11F-0"],"17F":["r19-17F-0"],"8F":["r19-8F-0"],"16F":["r19-16F-0"],"VM":["r19-VM-0"],"B2":["r19-B2-0"],"6F":["r19-6F-0"],"9F":["r19-9F-0"],"B1":["r19-B1-0","r19-B1-1"],"1F":["r19-1F-0","r19-1F-1"],"7F":["r19-7F-0","r19-7F-1"]},decoded=new Map(),sources={},keys=new Map(),hits=new Map(),active=new Set(),pending=new Map()
 const materials=new Map(),pinned=new Set()
 const clean=k=>String(k).normalize('NFC').replace(/\.png$/i,'')
 const receive=(name,manifest,url)=>{sources[name]={manifest,url}}
 async function ensure(name){
  if(decoded.has(name))return
  if(pending.has(name))return pending.get(name)
  let job=(async()=>{
   if(!sources[name])await Loader18.load(name)
   const {manifest,url}=sources[name],img=new Image()
   img.src=url;await img.decode()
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
 return {open,receive,plane,texture,use,has:k=>keys.has(clean(k)),get hits(){return Object.fromEntries(hits)},get loaded(){return [...decoded.keys()]}}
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
  const asphalt=0x51545a, paint=0xf8f8f2;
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
    if(!mobile)return;
    const far=size>(reduced?65:78);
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
  for(const [a,b,y,c] of drives)sheet(asphalt,[[a,y,73],[a,0,75.5],[c,0,75.5],[b,y,73]],bitumen)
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
        box((p+q)*.5,.157,89.5+s*.905,Math.max(.01,q-p-.014),.03,.19,random()<.5?curb:0xbebcb4)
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
  const grain=surface(false)
  const lambert=options=>new T.MeshLambertMaterial({vertexColors:true,...options})
  const pavement=join(asphalt,'asphalt',lambert({map:grain}))
  join(sidewalk,'paving',lambert({map:surface(true)}))
  const marking=join(paint,'paint',lambert({map:grain,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-2}))
  join(hard,'street furniture',new T.MeshPhongMaterial({vertexColors:true,shininess:19,specular:0x090909}),true)
  const lampsMesh=join(changing,'signals',new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),false,true)
  const attr=lampsMesh.geometry.attributes.color
  attr.setUsage(T.DynamicDrawUsage)
  let stage=''
  function night(){} // Shared sun and ambient handle all reflected light.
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
 const left=214,right=401,loop=right-left // recycle beyond both ends of the road
 const half=2.2,halfWidth=1.07,line=4.5,stripe=2.25,brake=3.55
 const phases=['go','amber','allred','walk','allred'],duration=[24,4,1.5,25,1.5]
 const cars=[],walkers=[]
 let stage=3,time=15.5,round=0,seed=5783
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function forward(d){return d<0?d+loop:d}
 function fade(x){return Math.max(0,Math.min(1,(x-218)/3,(397-x)/3))}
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

 // Each file keeps its lateral space. Pairs set out at different times and
 // reverse their order after turning on the opposite sidewalk.
 for(let k=0;k<3;k++)for(let file=0;file<5;file++){
  const n=k===1||file===1||file===3?2:1
  const start=file<2||(k===1&&file===2)?1:-1
  const x=crossings[k]+(file-2)*.835,spacing=1.01+rand()*.1
  const length=south-north+1.86+(n-1)*spacing
  const lag=.15+rand()*2.23,step=.72+rand()*.65
  const travel=duration[3]-lag-step*(n-1)-.55
  const pace=Math.max(1.39+rand()*.35,length/(travel-.64))
  for(let i=0;i<n;i++){
   const lo=north-.93-i*spacing,hi=lo+length
   walkers.push({k,x:x+(rand()-.5)*.13,lo,hi,start,pace,
    lagUp:lag+step*i,lagDown:lag+step*(n-1-i)})
  }
 }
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
// Cut tires, mirrors, paint and contact layers at the same two board edges.
function clipAtBoard(m){
 if(m===carFinish||m.userData.clipped)return
 m.userData.clipped=true
 m.onBeforeCompile=sh=>{
  sh.vertexShader='varying float roadAbscissa;\n'+sh.vertexShader.replace(/void main\s*\(\s*\)\s*\{/,'void main(){roadAbscissa=(modelMatrix*instanceMatrix*vec4(position,1.)).x;')
  sh.fragmentShader='varying float roadAbscissa;\n'+sh.fragmentShader.replace(/void main\s*\(\s*\)\s*\{/,'void main(){if(roadAbscissa<218.||roadAbscissa>397.)discard;')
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

function drawActors(){
 // Under 9 pixels per metre, the sub-pixel trim and redundant body loops
 // can be dropped. Keep the same poses, wheels, shadows and signal logic.
 const overview=phone&&size>Math.max(140,el.height/9)
 // Even at full phone DPR, 1.75 m is <60 drawing pixels beyond this
 // range. Retain the full near rig as the viewer approaches the kerb.
 drawWalkers(overview||(phone&&size>Math.max(40,el.height/34)))
 cast.material.uniforms.offset.value.set(keyD.position.x/keyD.position.y,keyD.position.z/keyD.position.y)
 cast.material.uniforms.amount.value=.39-.17*state.light
 for(const [i,v] of traffic.cars.entries()){
  if(v.x<214||v.x>401||!visibleAt(v.x,v.z,1,3.5))continue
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
 if(!eq(a.levels,[0,6,12,17,21.5,26,30.5,34.7,38.9,43.1,47.3,51.5,55.7,59.9,64.1,68.3,72.5,76.7])||!eq(a.glass,[7,11,16,17]))errors.push('층')
 if(!eq(a.passage,src.passage)||!eq(a.arch.x,[32.5,47.5])||a.arch.points!==src.arch.prof.length||a.arch.crown!==55.7)errors.push('개구부')
 if(a.windows!==15||a.guestDoors!==2||a.serviceDoors!==2||a.steelDoors!==8||a.minimumGap<.1||!eq(a.windowHeight,[.5,5.2])||!eq(a.windowSize,[6,4.7])||a.fitted.length!==15||a.fitted.some(q=>q.depth!==1.4||q.w<2.89||q.w>6||q.hi>3.1||q.lo< -3.1))errors.push('쇼윈도')
 if(a.media.w!==31.5||!eq(a.media.elevations,[6.3,30.2])||!eq(a.media.text,FACADE_JSON.billboard.text_on_image))errors.push('미디어')
 if(a.logos.length!==3||a.logos.some((l,i)=>l.w!==(i===2?10:20)||l.y!==(i===2?9.2:57)||i<2&&(l.Z!==-42||l.X!==264+i*72)))errors.push('로고')
 const bays1911=window.Show18.bays.map(b=>b.campaign1911)
 if(bays1911.length!==15||new Set(bays1911.map(v=>v?.title)).size!==15||
     bays1911.some(v=>!v?.label||!v?.bg||!v?.fg)||
     window.Show18.mats1911?.length!==10)errors.push('쇼윈도 / 출입구')
 if(logoImage.naturalWidth!==1024||logoImage.naturalHeight!==512||paintedTexts.length)errors.push('외부 글씨')
 const gait=gaitAudit();if(gait.errors.length)errors.push('보행')
 return {errors,version:T.REVISION,sourceHash:h,counts,paintedTexts:[...paintedTexts],allowedArtwork:['AN’S 백화점','H',...FACADE_JSON.billboard.text_on_image,...bays1911.map(b=>b.label+' '+b.title)],gait,...parts}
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
  methods.forEach((k,i)=>{p[k]=function(t,...args){if(!lower&&!this.canvas.dataset?.yard&&this.canvas.dataset?.art!=='onyvere'&&this.canvas.dataset?.art!=='window1911')paintedTexts.push(String(t));return fn[i].call(this,t,...args)}})
  prepareYard()
  building=await buildBuilding();await checkpoint('building')
  yard=await buildYard();yard.setB5(vacancy(0));await checkpoint('yard')
  site=await buildSite();await checkpoint('site')
  trees=buildTrees();await checkpoint('trees')
  road=buildRoad();await checkpoint('road')
  traffic=buildTraffic();road.signals(traffic.phase);crowd=buildCrowd()
 }finally{if(!debugMode)methods.forEach((k,i)=>{p[k]=fn[i]})}
 await boot.frame()
 const report=window.quality=debugMode?runChecks():{errors:[],full:false}
 if(debugMode)report.fleet=checkFleet()
 state.errors=report.errors
 await boot.frame()
 scene=D;stillPose=false;floorY=0
 boot.event('visitors')
}

;
@@src/lift18.js@@

;
@@src/show18.js@@

