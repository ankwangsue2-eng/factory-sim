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
