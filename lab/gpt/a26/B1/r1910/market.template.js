// AN'S B1 • game coordinates. Kept separate from the four unmodified parking scopes.
function createFoodHall(){
 const T=Object.create(THREE),window={},S=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,640)
 const DEPT={stat:{},debugLabels:false}, own=new Set()
 const FLOORVIEW=globalThis.FLOORVIEW,DEPT_BUILD={WALLH:1.2}
 const section18=FLOORVIEW.section18(DEPT_BUILD.WALLH)
 const started=performance.now(),times={}
 const stamp=k=>{times[k]=Math.round((performance.now()-started)*10)/10}
 const data=__DATA1910__
async function unpackFood(T, base64, options={}) {
  // The fallback only accepts the fixed gzip header emitted by foodPack.cjs.
  // It is for WebViews that implement WebGL but lack DecompressionStream.
  function inflate9(src,expected) {
    if(src[0]!==31||src[1]!==139||src[2]!==8||src[3]!==0)throw Error('B1 gzip header')
    let i=10,bits=0,n=0,k=0
    const out=new Uint8Array(expected)
    function take(count){
      while(n<count){
        if(i>=src.length)throw Error('B1 gzip EOF')
        bits|=src[i++]<<n
        n+=8
      }
      const value=bits&((1<<count)-1)
      n-=count
      bits>>>=count
      return value
    }
    function tree(lengths){
      const counts=new Uint16Array(16),next=new Uint16Array(16),buckets=[]
      let max=0
      for(const len of lengths)if(len){counts[len]++;if(len>max)max=len}
      for(let j=1;j<=max;j++){
        next[j]=(next[j-1]+counts[j-1])<<1
        if(counts[j])buckets[j]=new Map()
      }
      lengths.forEach((len,idx)=>{if(len)buckets[len].set(next[len]++,idx)})
      return function(){
        let word=0
        for(let j=1;j<=max;j++){
          word=word*2+take(1)
          if(buckets[j]){
            const symbol=buckets[j].get(word)
            if(symbol!==undefined)return symbol
          }
        }
        throw Error('B1 invalid symbol')
      }
    }
    const baseLen=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258]
    const codes=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]
    let last=0
    while(!last){
      last=take(1)
      const type=take(2)
      let literal,distance
      if(type===0){
        n=bits=0
        const size=take(16)
        if(take(16)!==(size^65535)||i+size>src.length)throw Error('B1 stored block')
        out.set(src.subarray(i,i+size),k)
        k+=size;i+=size
        continue
      }else if(type===1){
        literal=tree(Array.from({length:288},(_,j)=>j<144?8:j<256?9:j<280?7:8))
        distance=tree(Array(32).fill(5))
      }else if(type===2){
        const nl=take(5)+257,nd=take(5)+1,nc=take(4)+4,lens=Array(19).fill(0)
        for(let j=0;j<nc;j++)lens[codes[j]]=take(3)
        const decode=tree(lens),all=[]
        while(all.length<nl+nd){
          const a=decode()
          if(a<16)all.push(a)
          else{
            const len=a===16?all[all.length-1]:0
            const repeats=a===16?take(2)+3:a===17?take(3)+3:take(7)+11
            for(let j=0;j<repeats;j++)all.push(len)
          }
        }
        if(all.length!==nl+nd)throw Error('B1 invalid code count')
        literal=tree(all.slice(0,nl))
        distance=tree(all.slice(nl))
      }else throw Error('B1 reserved block')
      for(;;){
        const word=literal()
        if(word===256)break
        if(word<256){out[k++]=word;continue}
        const ix=word-257
        const len=baseLen[ix]+take(ix<8||ix===28?0:(ix>>2)-1)
        const sym=distance()
        const extra=(sym>>1)-1
        const back=sym<4?sym+1:1+((2+(sym&1))<<extra)+take(extra)
        if(ix>28||sym>29||back>k||k+len>expected)throw Error('B1 invalid distance')
        for(let j=0;j<len;j++){out[k]=out[k-back];k++}
      }
    }
    if(k!==expected)throw Error('B1 unpacked length')
    let crc=-1
    const lut=new Int32Array(256)
    for(let j=0;j<256;j++){
      let x=j
      for(let q=0;q<8;q++)x=(x>>>1)^((x&1)?0xedb88320:0)
      lut[j]=x
    }
    for(let j=0;j<k;j++)crc=(crc>>>8)^lut[(crc^out[j])&255]
    if((crc^-1)!==new DataView(src.buffer,src.byteOffset).getInt32(src.length-8,true))throw Error('B1 CRC')
    return out.buffer
  }
  let packed
  if(typeof Uint8Array.fromBase64==='function')packed=Uint8Array.fromBase64(base64)
  else {
    const s=atob(base64)
    packed=new Uint8Array(s.length)
    for(let j=0;j<s.length;j++)packed[j]=s.charCodeAt(j)
  }
  const expected=new DataView(packed.buffer,packed.byteOffset).getUint32(packed.byteLength-4,true)
  if(!expected||expected>64*1024*1024)throw Error('B1 invalid size')
  let buffer
  if(!options.compat && typeof DecompressionStream==='function' && typeof Blob.prototype.stream==='function'){
    const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
    buffer=await new Response(stream).arrayBuffer()
  }else buffer=inflate9(packed,expected)
  if(buffer.byteLength!==expected)throw Error('B1 decoded size')
  return JSON.parse(new TextDecoder().decode(buffer))
 }
 const PIT=[240.5,-93.9,376.8,73];/* 넓힌 지하 판(x 242.5~374.8 · z −91.9~71)보다 2 m 넓게 — 옛 건물 크기(252.5~347.5)로 남아 주차장 한가운데 검은 벽이 섰던 것 고침(눈검사 #1) */
let pit=null,pitY=null;
function makePit(y,dep){const key=y+'|'+(dep||0);if(pit&&pitY===key)return;if(pit){S.remove(pit);pit.geometry.dispose();pit=null}pitY=key;const a={p:[],n:[],c:[]};const col=h=>new T.Color(h).convertSRGBToLinear();
 const F=(pts,nr,h)=>{const c=col(h);const e1=pts[1].map((v,i)=>v-pts[0][i]),e2=pts[2].map((v,i)=>v-pts[0][i]);const cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
  const ord=cr[0]*nr[0]+cr[1]*nr[1]+cr[2]*nr[2]<0?[0,2,1,0,3,2]:[0,1,2,0,2,3];for(const q of ord){const p=pts[q];a.p.push(...p);a.n.push(...nr);a.c.push(c.r,c.g,c.b)}};
 // 3차(광수 2026-12-11): 갈색 흙 상자 대신 짧은 어두운 단면 — 층 바닥 밑 0.35 m부터 한 층 높이(5 m)까지만, 짙은 회색(땅을 자른 면)
 const [x0,z0,x1,z1]=PIT,yb=Math.min(y-.35,y+(dep||0)-.05),/* 광수 12/13 06:42 '램프 띠 안 큰 검은 칸': 내려가는 램프(바닥판 구멍)가 층 밑으로 들어가는데 어두운 단면이 바닥 밑 0.35 m에 깔려 램프를 가렸음 → 그 층 3D에서 가장 깊은 곳(램프 끝) 밑까지 내림 */top=Math.max(y+5,0);/* 흙 벽은 땅 높이까지(안쪽 면만 — 카메라 쪽은 안 보임) */const ys=[top,yb];
 for(let k=0;k+1<ys.length;k++){const yy=ys[k],ya=ys[k+1],h='#535b67';
  F([[x0,ya,z0],[x1,ya,z0],[x1,yy,z0],[x0,yy,z0]],[0,0,1],h);F([[x1,ya,z1],[x0,ya,z1],[x0,yy,z1],[x1,yy,z1]],[0,0,-1],h);
  F([[x0,ya,z1],[x0,ya,z0],[x0,yy,z0],[x0,yy,z1]],[1,0,0],h);F([[x1,ya,z0],[x1,ya,z1],[x1,yy,z1],[x1,yy,z0]],[-1,0,0],h)}
 F([[x0,yb,z1],[x1,yb,z1],[x1,yb,z0],[x0,yb,z0]],[0,1,0],'#323842');/* 구덩이 바닥(지하 판 바로 밑 — 차분한 그림자 대비) */
 {const E=400,yy=yb-.02;F([[x0-E,yy,z1+E],[x1+E,yy,z1+E],[x1+E,yy,z0-E],[x0-E,yy,z0-E]],[0,1,0],'#4b5360')}/* 2단계: 시커먼 검은 허공 대신 차분한 건축 도면 슬레이트 배경 톤 */
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(a.n,3));g.setAttribute('color',new T.Float32BufferAttribute(a.c,3));g.computeBoundingSphere();
 pit=new T.Mesh(g,PITM);pit.name='dept_pit';pit.matrixAutoUpdate=false;pit.updateMatrix();S.add(pit)}
const PITM=new T.MeshLambertMaterial({vertexColors:true,fog:false});
 const quality={level:'B1',pass:false,errors:[],counts:data.counts,times}
 const light=new T.HemisphereLight(0xf4f7ff,0x8896ad,.59),sun=new T.DirectionalLight(0xffecd3,.91),rim=new T.DirectionalLight(0xbcdfff,.21)
 sun.position.set(5,8.2,-4);rim.position.set(-6,3,4)
 S.add(light,sun,rim)
 let liftsActive18
 const treadScene=new T.Scene();let gate11,treads;let poseNow=[],scaleNow=1,changed=true,rt=null,game=null,disposed=false,draws=0,base={},big,sm
 const screen=new T.Camera(),bg=new T.Scene()
 const blitter=new T.ShaderMaterial({depthWrite:true,depthTest:true,uniforms:{tex:{value:null},zbuf:{value:null},stepUV:{value:new T.Vector2()},mpp:{value:.01}},
  vertexShader:'varying vec2 at; void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D tex;uniform highp sampler2D zbuf;uniform vec2 stepUV;uniform float mpp; varying vec2 at;
   // R19.2: choose one integer offset and mirror it in the depth grid.
   highp ivec2 cell19,limit19;
   float depth19(vec2 uv){
    highp ivec2 dims=textureSize(zbuf,0);
    cell19=clamp(ivec2(uv*vec2(dims)),ivec2(0),dims-1);
    limit19=min(cell19,dims-1-cell19);
    return texelFetch(zbuf,cell19,0).r;
   }
   vec2 depthPair19(vec2 step19,float z){
    highp ivec2 delta19=clamp(ivec2(round(step19)),-limit19,limit19);
    return z-vec2(texelFetch(zbuf,cell19+delta19,0).r,texelFetch(zbuf,cell19-delta19,0).r);
   }
   float section(vec2 delta,float radius,float z){
    vec2 h=depthPair19(delta,z)*639.9;
    vec2 s=clamp((h-.027*radius)/(radius*1.25),-1.,1.)*(1.-smoothstep(2.4*radius,6.*radius,abs(h)));
    return max(0.,s.x+s.y);
   }
   void main(){
    vec4 p=texture2D(tex,at);float z=depth19(at);
    if(z<.99999 && mpp<.09){
      float q=clamp(.069/mpp,1.45,9.);
      vec2 u=vec2(q,0.),v=vec2(0.,q);
      float r=mpp*q;
      float a=section(u,r,z)+section(v,r,z)+section(.707*(u+v),r,z)+section(.707*(u-v),r,z);
      a+=.45*(section(u*2.5,r*2.5,z)+section(v*2.5,r*2.5,z));
      p.rgb*=1.-vec3(.118,.113,.098)*min(a,3.45)*(1.-smoothstep(.04,.09,mpp));
    }
    gl_FragColor=linearToOutputTexel(p);gl_FragDepth=z;
   }`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),blitter);quad.frustumCulled=false;bg.add(quad)
 const clip=new T.Frustum(),pr=new T.Matrix4()
 function pose(p){
  if(p.length!==6||p.some(x=>!Number.isFinite(x))||p[5]<=0)throw Error('B1 시점값')
  if(p.every((x,i)=>x===poseNow[i]))return
  poseNow=p.slice()
  changed=true
 }
 let retail19
 function camera(){
  const [x,y,z,a,e,h]=poseNow,w=h*innerWidth/Math.max(1,innerHeight)
  const center=new T.Vector3(x,y,z)
  Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
  cam.position.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(250).add(center)
  cam.lookAt(center);cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
  gate11?.refresh(cam,h);gate11?.serviceNight(day>0)
  clip.setFromProjectionMatrix(pr.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  if(!game)return
  retail19?.update(cam,h,clip)
  game.update()
 }
 function resize(){
  if(disposed)return
  scaleNow=boot.mobile?clarity.scale:1
  const width=Math.max(1,Math.floor(R.domElement.width*scaleNow)),height=Math.max(1,Math.floor(R.domElement.height*scaleNow))
  if(!rt||rt.width!==width||rt.height!==height){
   rt?.dispose()
   rt=new T.WebGLRenderTarget(width,height,{samples:boot.mobile?0:4,depthTexture:new T.DepthTexture(width,height)})
   rt.texture.encoding=T.sRGBEncoding
   blitter.uniforms.tex.value=rt.texture
   blitter.uniforms.zbuf.value=rt.depthTexture
   blitter.uniforms.stepUV.value.set(1/width,1/height)
  }
  boot.stats.bake={width,height,samples:rt.samples,scale:scaleNow}
  changed=true
 }

// R19.5 C. Orthographic X/Y clipping in draw order. Master buffers survive
// all camera, shadow and door changes. No frame-to-frame face sampling.
const sectionCull195=(()=>{
 const stash=new WeakMap(),mvp=new T.Matrix4(),screen195=new T.Matrix4()
 function lifts(active,cam,span){
  const root=active?.root;if(!root)return
  screen195.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const e=screen195.elements
  for(const m of root.children){
   if(!m.isInstancedMesh||!m.instanceColor||!m.userData.cabin18)continue
   let entry=stash.get(m)
   if(!entry){
    const base=m.instanceMatrix.array,colors=m.instanceColor.array
    entry={base,colors,n:m.count};stash.set(m,entry)
    m.instanceMatrix.array=new Float32Array(base.length)
    m.instanceColor.array=new Float32Array(colors.length)
   }
   const b=entry.base,c=entry.colors,A=m.instanceMatrix.array,C=m.instanceColor.array,n=entry.n
   let ct=0
   for(let j=0;j<n;j++){
    const i=j*16,x=b[i+12],y=b[i+13],z=b[i+14]
    if(y< -45)continue
    let w=Math.abs(b[i])+Math.abs(b[i+2]),h=Math.abs(b[i+5]),d=Math.abs(b[i+8])+Math.abs(b[i+10])
    const r=(w+h+d)*.68+.1
    if(y+r< -1.8)continue
    if(Math.abs(e[0]*x+e[4]*y+e[8]*z+e[12])>1+r*(Math.abs(e[0])+Math.abs(e[8])))continue
    if(Math.abs(e[1]*x+e[5]*y+e[9]*z+e[13])>1+r*(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9])))continue
    if(span>33&&Math.max(w*h,h*d,w*d)<Math.min(.17,(span*.0052)**2))continue
    for(let v=0;v<16;v++)A[ct*16+v]=b[i+v]
    C[ct*3]=c[j*3];C[ct*3+1]=c[j*3+1];C[ct*3+2]=c[j*3+2];ct++
   }
   m.count=ct;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
  }
 }
 function staticFloor(scene,cam,span){
  scene.updateMatrixWorld(true)
  const mm=screen195.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const heights=span>35,wide=span>52,far=span>85
  scene.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.userData.entries||o.geometry.groups.length||Array.isArray(o.material))return
   const g=o.geometry,p=g.attributes.position,ceramic=/ceramics|foliage/.test(o.name)
   if(!p||p.count<2800||!(/dept_B[12345]/.test(o.parent?.name)||ceramic||/food_wire/.test(o.name)))return
   let e=stash.get(g)
   if(!e){
    const count=g.index?.count||p.count
    if(g.drawRange.start!==0||isFinite(g.drawRange.count)&&g.drawRange.count!==count&&!ceramic)return
    const src=g.index?.array.slice()||Uint32Array.from({length:count},(_,i)=>i)
    const idx=new T.BufferAttribute(p.count>=65535?new Uint32Array(count):new Uint16Array(count),1)
    idx.setUsage(T.DynamicDrawUsage)
    // One immutable local box per run of 16 triangles. Indices remain
    // contiguous so all surviving runs copy without rewriting vertices.
    const hull=new Float32Array(Math.ceil(count/48)*6)
    for(let i=0,j=0;i<count;i+=48,j+=6){
     let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
     for(let k=i,end=Math.min(i+48,count);k<end;k++){
      const t=src[k],x=p.getX(t),y=p.getY(t),z=p.getZ(t)
      if(x<x0)x0=x;if(y<y0)y0=y;if(z<z0)z0=z
      if(x>x1)x1=x;if(y>y1)y1=y;if(z>z1)z1=z
     }
     hull[j]=(x0+x1)*.5;hull[j+1]=(y0+y1)*.5;hull[j+2]=(z0+z1)*.5
     hull[j+3]=(x1-x0)*.5+.002;hull[j+4]=(y1-y0)*.5+.002;hull[j+5]=(z1-z0)*.5+.002
    }
    e={src,idx,hull,shadow:o.castShadow,v:null,frame:new Float64Array(16),span:-1,ct:0}
    stash.set(g,e);g.setIndex(idx)
   }
   const {src,idx,shadow}=e
   const E=mvp.multiplyMatrices(mm,o.matrixWorld).elements,a=idx.array,wad=!!g.attributes.fvw
   o.castShadow=shadow&&span<=48
   let k=0
   if(heights&&(o.name==='fine'||ceramic&&span>46||wide&&o.name==='food_wire')){
    g.setDrawRange(0,0);return
   }
   let extra=o.castShadow?4.6:.12
   const boundX=1+extra*2/(cam.right-cam.left),boundY=1+(extra+(wad?3.25:.2))*2/span
   const frame=e.frame
   let same=span===e.span
   for(let f=0;f<16;f++)if(E[f]!==frame[f]){frame[f]=E[f];same=false}
   if(same){g.setDrawRange(0,e.ct);return}
   e.span=span
   if(span<=35){
    const H=e.hull,xx=Math.abs(E[0]),xy=Math.abs(E[4]),xz=Math.abs(E[8]),yx=Math.abs(E[1]),yy=Math.abs(E[5]),yz=Math.abs(E[9])
    for(let i=0,j=0;j<H.length;i+=48,j+=6){
     const x=H[j],y=H[j+1],z=H[j+2],rx=H[j+3],ry=H[j+4],rz=H[j+5]
     if(Math.abs(E[0]*x+E[4]*y+E[8]*z+E[12])>boundX+xx*rx+xy*ry+xz*rz||
        Math.abs(E[1]*x+E[5]*y+E[9]*z+E[13])>boundY+yx*rx+yy*ry+yz*rz)continue
     for(let q=i,end=Math.min(i+48,src.length);q<end;q++)a[k++]=src[q]
    }
    g.setDrawRange(0,k);e.ct=k
    if(k){idx.updateRange.count=k;idx.needsUpdate=true}
    return
   }
   const v=e.v??=new Float32Array(p.count*2)
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    v[i*2]=E[0]*x+E[4]*y+E[8]*z+E[12];v[i*2+1]=E[1]*x+E[5]*y+E[9]*z+E[13]
   }
   const face=!o.castShadow&&o.material.side===T.FrontSide
   const limit=heights?Math.min(9e-6,Math.pow((span-35)/39,2)*2.6e-6):0
   for(let i=0;i<src.length;i+=3){
    const u=src[i]*2,b=src[i+1]*2,c=src[i+2]*2
    const x=v[u],y=v[u+1],X=v[b],Y=v[b+1],U=v[c],V=v[c+1]
    if(x>boundX&&X>boundX&&U>boundX||x< -boundX&&X< -boundX&&U< -boundX||
       y>boundY&&Y>boundY&&V>boundY||y< -boundY&&Y< -boundY&&V< -boundY)continue
    const ar=(X-x)*(V-y)-(Y-y)*(U-x)
    if(face&&ar< -1.e-9)continue
    if(limit&&Math.abs(ar)<limit&&Math.max(Math.abs(X-x),Math.abs(U-x),Math.abs(Y-y),Math.abs(V-y))<.017)continue
    a[k++]=src[i];a[k++]=src[i+1];a[k++]=src[i+2]
   }
   g.setDrawRange(0,k);e.ct=k
   if(k){idx.updateRange.count=k;idx.needsUpdate=true}
  })
 }
 return {lifts,staticFloor}
})()


 function render(t=b5Time,settle=false){
  if(disposed)throw Error('B1 disposed')
  gate11?.tickWC193?.();game?.animate?.()
  changed=section18.update(poseNow[3],poseNow[5],settle)||changed
  draws++
  if(gate11?.screens.length){
   if(changed)camera()
   const near=gate11.screens.some(s=>s.o&&clip.intersectsObject(s.o))
   if(near){
    const tick=Math.floor(t*12)
    if(gate11.lastTime!==tick){
     CINEMA.project(gate11,cam,new T.Vector3(...poseNow.slice(0,3)),t,paused,true)
     gate11.lastTime=tick;changed=changed||t%6>=5||t%6<.12
    }
   }
  }
  if(changed){
   globalThis.ANSsign197.apply(S,poseNow[4],section18.W,true,settle)
   camera()
   blitter.uniforms.mpp.value=poseNow[5]/rt.height
   sectionCull195.staticFloor(S,cam,poseNow[5]);R.setRenderTarget(rt);R.info.reset();R.clear();R.render(S,cam);base={...R.info.render}
   changed=false
  }
  R.setRenderTarget(null);R.info.reset();R.clear();R.render(bg,screen)
  const movingStairs=treads&&clip.intersectsObject(treads)
  if(movingStairs)for(const f of gate11.hooks)f(0,t)
  liftsActive18?.tick(t)
  sectionCull195.lifts(liftsActive18,cam,poseNow[5])
  if(movingStairs||liftsActive18)R.render(treadScene,cam);globalThis.Life20?.paint('B1',R,cam)
  return {base,moving:{...R.info.render}}
 }
 // The first light view only uses the surveyed walls and the original slab footprint.
 async function preview(){
  const g=new T.BoxGeometry(1,1,1),m=new T.MeshBasicMaterial({color:0x786e62})
  const list=new T.InstancedMesh(g,m,data.walls.length+1),unit=new T.Object3D()
  const mat=(i,x,y,z,a,l,h,w)=>{
   unit.position.set(x,y,z);unit.rotation.set(0,a,0);unit.scale.set(l,h,w);unit.updateMatrix();list.setMatrixAt(i,unit.matrix)
  }
  let i=0
  for(const [x,z,dx,dz,l,w,h] of data.walls)mat(i++,x,h/2,z,-Math.atan2(dz,dx),l,h,w)
  mat(i,308.65,-.15,-10.45,0,132.3,.3,162.9)
  for(let k=0;k<=i;k++)list.setColorAt(k,new T.Color(k===i?0xe4dfd3:0x775f49))
  m.color.set(0xffffff);list.frustumCulled=false
  S.add(list);camera()
  await boot.compile(R,S,cam)
  R.setRenderTarget(null);R.info.reset();R.clear();R.render(S,cam)
  boot.stats.basementPreview=performance.now();stamp('preview')
  await boot.frame()
  S.remove(list);list.dispose();m.dispose();g.dispose()
 }
 async function imageFile(raw,linear=false){
  const img=new Image()
  img.src='data:image/'+(linear?'png':'jpeg')+';base64,'+raw
  await img.decode()
  if(Math.max(img.width,img.height)>2048)throw Error('B1 텍스처 크기')
  const tex=new T.Texture(img)
  tex.encoding=linear?T.LinearEncoding:T.sRGBEncoding
  tex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy())
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.needsUpdate=true
  own.add(tex)
  return tex
 }
 // R12 fixture field: one linear texture at the same CAD extent as the AO bake.

 // R19.11. One orthographic section, shared with the upper gate and the B2 lift stack.
 function createLayer1910(model,tex,marble){
  const group=new T.Group(),frame=new T.Object3D(),Yaxis=new T.Vector3(0,1,0),Daxis=new T.Vector3(),tint=new T.Color()
  const batches=[],placards=[],cache=new Map(),artKeys=new Set(),sliding=[]
  const material=(c)=>{let q=cache.get(c);if(!q){q=new T.Color(c).convertSRGBToLinear();cache.set(c,q)}return q}
  group.name='B1 · 식품관 19.13'
  const mesh=(n,g,m)=>{const o=new T.Mesh(g,m);o.name=n;o.frustumCulled=false;group.add(o);return o}
  function canvas(w=2048,h=2048){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
  function materialMap(c,linear=false){
   const t=new T.CanvasTexture(c);t.encoding=linear?T.LinearEncoding:T.sRGBEncoding;t.anisotropy=Math.min(R.capabilities.getMaxAnisotropy(),4)
   own.add(t);return t
  }
  const field=canvas(),gc=field.getContext('2d')
  gc.fillStyle='#efefef';gc.fillRect(0,0,2048,2048);gc.scale(2048/132.3,2048/162.9);gc.translate(-242.5,91.9)
  function tintFoot(x,z,w,d,c,p,e){
   gc.save();gc.translate(x,z);gc.rotate(e||0);gc.scale(w*.6+.11,d*.6+.11)
   let f=gc.createRadialGradient(0,0,0,0,0,1.242);f.addColorStop(0,c);f.addColorStop(.55,c);f.addColorStop(1,c+'00')
   gc.globalAlpha=p;gc.fillStyle=f;gc.fillRect(-1.25,-1.25,2.5,2.5);gc.restore()
  }
  for(const [x,z,w,d,c,p,e]of model.spots)tintFoot(x,z,w,d,c,p,e)
  for(const [x,z,w,d,p,e]of model.shadows)tintFoot(x,z,w,d,'#343341',p,e)
  const fieldTexture=materialMap(field,true)
  for(const [key,tri]of Object.entries(model.faces)){
   const g=new T.BufferGeometry(),P=[],N=[],C=[],UV=[],UV2=[],M=marble[key]
   const append=(p,n,c)=>{
    P.push(...p);N.push(...n);C.push(c.r,c.g,c.b)
    if(M){const step=key==='wcFloor'?.6:key==='epoxy'?3:1.2
     UV.push(p[0]/step,p[2]/step);UV2.push((p[0]-242.5)/132.3,1-(p[2]+91.9)/162.9)}
   }
   for(let [p,q,r,n,k] of tri){
    const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],tx=r[0]-p[0],ty=r[1]-p[1],tz=r[2]-p[2]
    const inv=(dy*tz-dz*ty)*n[0]+(dz*tx-dx*tz)*n[1]+(dx*ty-dy*tx)*n[2]<0
    const c=material(k);append(p,n,c);append(inv?r:q,n,c);append(inv?q:r,n,c)
   }
   for(const [k,list,size] of [['position',P,3],['normal',N,3],['color',C,3],['uv',UV,2],['uv2',UV2,2]])if(list.length)g.setAttribute(k,new T.Float32BufferAttribute(list,size))
   const mat=new (key==='litFaces'?T.MeshBasicMaterial:T.MeshLambertMaterial)({vertexColors:true,side:(M||key==='soffit')?T.FrontSide:T.DoubleSide})
   if(M){
    M.wrapS=M.wrapT=T.RepeatWrapping
    mat.map=M;mat.aoMap=fieldTexture;mat.aoMapIntensity=1.25
    mat.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
     'vec3 texel=texture2D(map,vUv).rgb; float mu=dot(texel,vec3(.2126,.7152,.0722)); vec2 u=abs(fract(vUv+.5)-.5)/max(vec2(.0001),fwidth(vUv)); float seams=1.-smoothstep(.26,.69,min(u.x,u.y)); diffuseColor.rgb*=mix(.674,.838,mu)*(1.-seams*.156);')}
    mat.customProgramCacheKey=()=> 'B1Stone1910'
   }
   mesh('B1 '+key,g,mat)
  }
  const billboard=new Map(),sketch=canvas(480,420),sc=sketch.getContext('2d')
  sc.fillStyle='#F4EFE5';sc.fillRect(0,0,480,420)
  sc.save();sc.scale(4.54,3.72);sc.translate(-243.7,71.82);sc.lineWidth=.369;sc.strokeStyle='#564F4A'
  sc.beginPath()
  for(let [x,z,X,Z]of data.sketch){sc.moveTo(x,z);sc.lineTo(X,Z)}sc.stroke()
  sc.fillStyle='#B4C08D';sc.fillRect(281,-43,38,26)
  sc.fillStyle='#D7B484';sc.fillRect(280,-10.9,39.5,23.5)
  sc.fillStyle='#45372E';sc.font='bold 3.9px Pretendard, sans-serif';sc.textAlign='center'
  sc.fillText('푸른장',300,-29);sc.fillText('한상마루',300,2)
  sc.fillStyle='#365E69';for(let x of [277,323])sc.fillRect(x-1.83,-28.2,3.66,13.9)
  sc.restore()
  const sketchMap=materialMap(sketch)
  let sheet=canvas(),ctx=sheet.getContext('2d'),textMap=materialMap(sheet),bx=2,by=2,rh=0
  function glyph(t,X,Z,y,w,h,a,fg,bg,layer,F){
   let ph=layer==='floor'?54:42,pw=Math.max(36,Math.min(435,Math.ceil(w/h*ph)))
   if(bx+pw+3>sheet.width){by+=rh+5;bx=2;rh=0}
   if(by+ph+4>sheet.height){sheet=canvas();ctx=sheet.getContext('2d');textMap=materialMap(sheet);bx=by=2;rh=0}
   ctx.fillStyle=bg;ctx.fillRect(bx-2,by-2,pw+4,ph+4);ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.font='700 '+Math.ceil(ph*.84)+'px Pretendard,"Malgun Gothic",sans-serif'
   if(!globalThis.ANSPlate11?.print(ctx,ANSPlate11.lookup(t),bx,by,pw,ph))ctx.fillText(t,bx+pw*.5,by+ph*.533,pw*.966)
   const uv=[(bx+.4)/2048,1-(by+ph-.4)/2048,(pw-.8)/2048,(ph-.8)/2048]
   bx+=pw+5;rh=Math.max(rh,ph)
   placard(textMap,uv,X,Z,y,w,h,a,layer,F)
  }
  function placard(map,uv,x,z,y,w,h,a,layer,F){
   const k=map.uuid+':'+layer,normal=layer!=='floor'
   let s=billboard.get(k);if(!s){s={map,layer,P:[],UV:[],ix:[],sets:[]};billboard.set(k,s)}
   const {P,UV,ix,sets}=s,first=P.length/3,U=Math.cos(a),V=Math.sin(a)
   for(const [i,j]of [[0,0],[1,0],[1,1],[0,1]]){
    const t=(i-.5)*w,b=(j-.5)*h
    P.push(x+U*t+(normal?0:V*b),y+(normal?b:0),z+V*t-(normal?0:U*b))
    UV.push(uv[0]+uv[2]*i,uv[1]+uv[3]*j)
   }
   ix.push(first,first+1,first+2,first,first+2,first+3);sets.push([x,y,z,F,Math.max(w,h)])
  }
  for(let r of model.labels)glyph(...r)
  for(let [k,x,z,y,w,h,a,layer,F]of model.textures){
   if(k==='MAP'){placard(sketchMap,[0,0,1,1],x,z,y,w,h,a,layer,F);continue}
   const ref=data.anchors[k]
   if(typeof ref==='string'){
    const q=globalThis.R19Art.use(ref)
    placard(q.texture,[q.x,q.y,q.w,q.h],x,z,y,w,h,a,layer,F);artKeys.add(ref)
   }else placard(tex[ref[0]],ref.slice(1),x,z,y,w,h,a,layer,F)
  }
  for(let {P,UV,ix,map,sets,layer} of billboard.values()){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2))
   g.setIndex(ix)
   const o=mesh('Food art '+layer,g,new T.MeshBasicMaterial({map,toneMapped:false,side:T.FrontSide}))
   o.userData.entries=true
   placards.push({o,layer,sets,ix})
  }
  function entry(k,rows){
   const tube=['rod','tube','pend','pendGlow','ceilTube'].includes(k),glass=k==='glass',emit=['glow','pendGlow','ceilGlow'].includes(k)
   let g=tube?new T.CylinderGeometry(.5,.5,1,k==='rod'?5:7):k==='fish'?new T.SphereGeometry(.5,7,5):new T.BoxGeometry(1,1,1)
   if(k==='kettle1913'){
     const profile=[[.035,-.5],[.171,-.495],[.30,-.441],[.399,-.316],[.459,-.154],[.482,.04],[.483,.40],[.499,.43],[.5,.486],[.488,.50],[.469,.50],[.459,.476],[.461,.33],[.448,.084],[.34,-.288],[0,-.425]]
     g.dispose();g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),32)
   }
   if(k==='stock1913'){g.dispose();g=new T.CylinderGeometry(.5,.5,1,32)}
   const materialK=new (emit?T.MeshBasicMaterial:T.MeshLambertMaterial)({transparent:glass,opacity:glass?.102:1,depthWrite:!glass})
   const mesh1=new T.InstancedMesh(g,materialK,rows.length)
   mesh1.name='B1 '+k;mesh1.frustumCulled=false;mesh1.count=0;mesh1.instanceMatrix.setUsage(T.DynamicDrawUsage)
   group.add(mesh1)
   const medium=k==='fish'?new T.SphereGeometry(.5,5,3):k==='kettle1913'?new T.CylinderGeometry(.5,.36,1,12,1,true):null
   if(medium)own.add(medium)
   const tiles=new Map()
   rows.forEach(q=>{
    const [x,z,y,w,d,h,c,a,f,scale]=q,zid=(Math.floor(x/6)+Math.floor(z/6)*1000)
    let I=tiles.get(zid)
    if(!I){I={x:6*Math.floor(x/6)+3,z:6*Math.floor(z/6)+3,R:6,cells:[]};tiles.set(zid,I)}
    let m=q.length===13?h:Math.max(w,h,d)
    I.R=Math.max(I.R,Math.abs(y-1)+Math.abs(x-I.x)+Math.abs(z-I.z)+m)
    q[6]=material(c)
    q.push(m*.828)
    I.cells.push(q)
   })
   batches.push({k,tiles,mesh1,tris:g.index.count/3,medium,full:g})
  }
  for(let [k,items]of Object.entries(model.collections))entry(k,items)
  // R19.13. One instanced batch covers all the counter lids, paired leaves,
  // reverse-side rails and pulls. Stationary scenes allocate no per-tick work.
  const gates=model.hatches.map(g=>({...g,amount:0,hold:0,U:Math.cos(g.a),V:Math.sin(g.a)}))
  const moving=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),7*gates.length)
  moving.name='B1 · counter hatches 19.13';moving.frustumCulled=false;group.add(moving)
  moving.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const obj1913=new T.Object3D()
  function drawGates(span,visible){
    let count=0
    for(const g of gates){
      const {x,z,U,V,a,Y,L,H,D,top,body,amount}=g
      if(!visible(x,1,z,1.15))continue
      const rad=amount*Math.PI/2,c=Math.cos(rad),s=Math.sin(rad)
      function put(u,v,y,w,d,h,col,yaw=0,pitch=0){
        const o=obj1913
        o.position.set(x+u*U-v*V,y,z+u*V+v*U)
        o.scale.set(w,h,d);o.rotation.set(0,-a-yaw,pitch,'YXZ');o.updateMatrix()
        moving.setMatrixAt(count,o.matrix);moving.setColorAt(count++,material(col))
      }
      const L0=L-.008,len=L/2-.023
      put(-L0/2+(L0*c+H*s)/2,0,Y+(L0*s-H*c)/2,L0,D,H,top,0,rad)
      for(const dir of [-1,1]){
        const leaf=(u,v,y,w,d,h,color)=>put(dir*(L/2-.02-u*c+v*s),v*c+u*s,y,w,d,h,color,-dir*rad)
        const height=Y-H-.079
        leaf(len/2,0,.059+height/2,len,.027,height,body)
        if(span<=26){
          leaf(len/2,.016,.145,len-.011,.006,.021,0x7d6b52)
          leaf(len-.047,.024,Y-H-.093,.031,.019,.076,0xa88b5e)
        }
      }
    }
    moving.count=count;moving.visible=!!count
    if(count){moving.instanceMatrix.needsUpdate=true;moving.instanceColor.needsUpdate=true}
    return count*12
  }
  let agents1913=[],busy1913=false
  function setAgents(rows){agents1913=Array.isArray(rows)?rows:[];busy1913=true}
  // Coordinates and velocities are in B1 world metres. Staff must target
  // this passage AND approach across its normal. A guest can only keep it safe.
  function advanceGates(dt){
    if(!busy1913&&!agents1913.length)return
    busy1913=false
    for(const g of gates){
      let approach=false,occupied=false
      for(const row of agents1913){
        const dx=row.x-g.x,dz=row.z-g.z
        if(Math.abs(dx)>1.8||Math.abs(dz)>1.8)continue
        const u=dx*g.U+dz*g.V,v=-dx*g.V+dz*g.U
        const w=Math.max(.14,Math.min(.45,row.radius||.235))
        const dv=-row.vx*g.V+row.vz*g.U
        if(row.staff===true&&row.gate===g.id&&dx*dx+dz*dz<=.64000001&&Math.abs(u)<=g.L/2&&v*dv<0&&Math.abs(dv)>.015)approach=true
        // Entire swept footprint of both the horizontal lid and the hinged leaves.
        if(Math.abs(u)<=g.L/2+w+.01&&Math.abs(v)<=Math.max(.386,g.D/2)+w+.02)occupied=true
      }
      g.hold=approach?.12:Math.max(0,g.hold-dt)
      const next=g.hold?Math.min(1,g.amount+dt/.6):occupied?g.amount:Math.max(0,g.amount-dt/.6)
      if(next!==g.amount){g.amount=next<1e-8?0:next>.99999999?1:next;changed=true}
      if(g.amount||g.hold)busy1913=true
    }
  }
  const counters1913={setAgents,states:()=>gates.map(({id,room,x,z,a,amount})=>({id,room,x,z,a,angle:90*amount,clear:amount===1}))}
  if(debugMode)counters1913.step=seconds=>advanceGates(seconds)
  const cv=R.domElement
  let last=0
  for(let d of model.slides){
   const o=mesh(d.r,new T.BoxGeometry(d.w-.025,2.295,.037),new T.MeshLambertMaterial({color:0xc4b298}))
   o.rotation.y=-d.a
   const u=Math.cos(d.a),v=Math.sin(d.a),move=f=>{o.position.set(d.x+u*d.ss*d.w*f-v*.121,1.155,d.z+v*d.ss*d.w*f+u*.121);o.updateMatrixWorld(true);changed=true}
   let h={id:d.r,x:d.x,z:d.z,buttons:[-1,1].map(j=>new T.Vector3(d.x-u*d.ss*(d.w*.5+.21)-v*j*.13,.98,d.z-v*d.ss*(d.w*.5+.21)+u*j*.13)),value:0,goal:0,
    setOpen(t){h.goal=Math.max(0,Math.min(1,t));changed=true},advance(dt){if(h.goal===h.value)return
     h.value+=Math.sign(h.goal-h.value)*Math.min(Math.abs(h.goal-h.value),dt*1.58);move(h.value)}}
   move(0);sliding.push(h)
  }
  const toggle=e=>{
   if(!cv.getBoundingClientRect)return
   let b=cv.getBoundingClientRect()
   for(let h of sliding)for(let p of h.buttons){
    const q=p.clone().project(cam)
    if(poseNow[5]<=21&&Math.hypot((q.x+1)*.5*b.width+b.left-e.clientX,(1-q.y)*.5*b.height+b.top-e.clientY)<22){h.setOpen(1-h.goal);return}
   }
  }
  cv.addEventListener('pointerup',toggle)
  function animate(){let n=performance.now(),dt=Math.min(.066,(n-last)/1000);for(let d of sliding)d.advance(dt);advanceGates(last?(n-last)/1000:0);last=n}


  const stats=model.stats
  function update(){
   const [x,y,z,a,e,span]=poseNow,p=pr.elements,px=Math.abs(p[0])+Math.abs(p[4])+Math.abs(p[8]),py=Math.abs(p[1])+Math.abs(p[5])+Math.abs(p[9])
   const visible=(x,y,z,m)=>Math.abs(p[0]*x+p[4]*y+p[8]*z+p[12])<1+m*px&&Math.abs(p[1]*x+p[5]*y+p[9]*z+p[13])<1+m*py
   const w=section18.W,show=e<.99&&!w.isFar&&span<52&&!globalThis.ANSsign197?.low,ceil=e<.188&&span<15
   function lower(f){f=(f-16)&31;return Math.min(w.cur[f%4],w.cur[4+(f>>2)])}
   let tris=0
   for(const {mesh1,k,tiles,medium,full}of batches){
    if(medium)mesh1.geometry=span>=(k==='kettle1913'?19:9.4)?medium:full
    const tn=mesh1.geometry.index.count/3
    let n=0
    const cover=k.startsWith('ceil'),hanging=k.startsWith('pend')||k==='suspend'||k==='above',arr=mesh1.instanceMatrix.array
    if((!hanging||show)&&(!cover||ceil))
    for(let {x:X,z:Z,R,cells}of tiles.values()){
     if(!visible(X,1,Z,R))continue
     for(let q of cells){
      const [tx,tz,y0,width,d,h,c,ang,f,end]=q
      if(end<span)continue
      if(cover&&((tx-x)*Math.sin(a)+(tz-z)*Math.cos(a)>1.9))continue
      if(k==='box'&&span>66&&width<.306&&d<.318&&h<1.48)continue
      if(k==='box'&&span>119&&Math.min(d,width,h)<.046&&Math.max(d,width)<2.12&&h<1.45)continue
      let yy=y0,H=h,rad=q[q.length-1]
      if(!visible(tx,yy,tz,rad))continue
      if(k==='box'&&span>18&&Math.min(d,width)<.044&&Math.max(d,width)<.55&&h<.62)continue
      if(k==='box'&&span>36&&Math.min(d,width,h)<.05&&Math.max(d,width)<1.13&&h<.85)continue
      if(k==='box'&&span>48&&Math.max(d,width)<.30&&h<.67)continue
      if(k==='box'&&span>61&&Math.max(d,width)<.65&&h<.68)continue
      if(k==='box'&&span>61&&Math.min(d,width,h)<.044&&h<.56&&Math.max(d,width)<1.82)continue
      if(k==='rod'&&span>29&&width<.062||k==='tube'&&span>23&&width<.16||k==='fish'&&span>49||k==='rod'&&span>45)continue
      if(f>=16){
       const m=lower(f)
       if(f>=48&&m<.998)continue
       if(f<48&&m<1){
        const lo=yy-H*.5,hi=yy+H*.5,top=hi>1.2?1.2+(hi-1.2)*m:hi
        if(lo>=top-.004)continue
        yy=(top+lo)*.5;H=top-lo
       }
      }
      if(k==='rod'){
       frame.position.set(tx,yy,tz);frame.scale.set(width,H,d);Daxis.set(q[10],q[11],q[12])
       frame.quaternion.setFromUnitVectors(Yaxis,Daxis);frame.updateMatrix();mesh1.setMatrixAt(n,frame.matrix)
      }else{
       const j=n*16,u=Math.cos(ang),v=Math.sin(ang)
       arr[j]=u*width;arr[j+2]=v*width;arr[j+5]=H;arr[j+8]=-v*d;arr[j+10]=u*d;arr[j+12]=tx;arr[j+13]=yy;arr[j+14]=tz;arr[j+15]=1
      }
      mesh1.setColorAt(n++,c)
     }
    }
    mesh1.visible=n>0;mesh1.count=n
    if(n){
     mesh1.instanceMatrix.updateRange.count=n*16;mesh1.instanceColor.updateRange.count=n*3
     mesh1.instanceMatrix.needsUpdate=true;mesh1.instanceColor.needsUpdate=true
     tris+=n*tn
    }
   }
   for(let {o,sets,ix,layer}of placards){
    let n=0,t=o.geometry.index.array
    if(layer!=='suspend'||show)sets.forEach(([x,y,z,f,r],i)=>{
     if(!visible(x,y,z,r)||f>=48&&lower(f)<.999)return
     for(let j=0;j<6;j++)t[n++]=ix[i*6+j]
    })
    o.visible=n>0;o.geometry.setDrawRange(0,n);o.geometry.index.needsUpdate=true;tris+=n/3
   }
   quality.visibleB1=tris+drawGates(span,visible)
  }
  return {group,counters1913,labels:model.labels,quality,update,artKeys:[...artKeys],sliding,animate,stats,free(){cv.removeEventListener('pointerup',toggle)}}
 }
 async function init(){
  await preview()
  const compressed=unpackFood(T,data.pack)
  const atlases=Promise.all(data.plates.map(k=>imageFile(k)))
  const floor=Promise.all(Object.entries(data.floors).map(async([k,f])=>[k,await imageFile(f)]))
  await document.fonts.load('600 68px Pretendard','식품관')
  const model=await compressed;stamp('geometry')
  makePit(-5,-1.20);pit.position.y=5;pit.updateMatrix()
  liftsActive18=lifts18(T,"B1",treadScene,{pit})
  await boot.frame()
  game=createLayer1910(model,await atlases,Object.fromEntries(await floor));S.add(game.group)
  const stat={r1910:true,retail19:model.records,artKeys:game.artKeys}
  quality.brand={pass:game.artKeys.length>=13&&Object.keys(data.anchors).length===79,items:game.artKeys}
  quality.lighting={size:2048,fields:model.stats.lights}
  quality.cameraWalls={count:model.stats.walls,vertices:model.collections.wall.length*24,textQuads:model.labels.length}
  quality.r1910={...model.stats,plates:data.plates.length,visibleLabels:model.labels.length}
  if(!quality.brand.pass)throw Error('B1 그림 누락')
  quality.pass=true;quality.labels=model.labels.length;stamp('art')


  gate11=await CINEMA.gate(S,section18)
  gate11.bindWC193?.(R.domElement,()=>cam,moved=>{if(moved)changed=true;if(paused)dirty=true})
  quality.cameraWalls.cinemaPartitions=gate11.partitionCount18
  treads=gate11.scene.getObjectByName('Coupled escalators · gate')
  if(treads){
   treadScene.add(light.clone(),sun.clone(),rim.clone(),treads)
   treads.position.add(gate11.scene.position);treads.updateMatrixWorld(true)
  }
  if(!treads)treadScene.add(light.clone(),sun.clone(),rim.clone())
  quality.cinema=gate11.stats
  retail19=globalThis.installMarket19({scene:S,quality,T,stat})
  camera()
  await boot.warm(R,S,cam)
  await boot.compile(R,treadScene,cam);await boot.compile(R,bg,screen);stamp('warm')
  resize();render()
  await boot.frame()
  boot.stats.basementFull=performance.now();stamp('full')
 }
 function dispose(){
  if(disposed)return
  disposed=true;game?.free?.();gate11?.unbindWC193?.();retail19?.dispose();gate11?.free()
  for(const sc of [S,bg,treadScene]){
   sc.traverse(o=>{
    if(o.isInstancedMesh)own.add(o)
    if(o.geometry)own.add(o.geometry)
    if(o.material)for(const m of [].concat(o.material)){
     own.add(m);for(const t of Object.values(m))if(t?.isTexture)own.add(t)
    }
   })
   sc.clear()
  }
  for(const o of own)o.dispose()
  own.clear();rt?.dispose();game=null;R.renderLists.dispose()
 }
 return {level:'B1',depth:-5,capacity:0,free:0,quality,init,dispose,pose,render,resize,shot(p,t){pose(p);return render(t,true)},
  get counters1913(){return game?.counters1913},
  get wallBusy(){return section18.busy()},wallInfo:section18.info,
  get lifts18(){return liftsActive18},get C(){return gate11},get doorHandles(){return (gate11?.doors||[]).concat(game?.sliding||[])},get b1(){return game?.stats},get draws(){return draws},get pit(){return pit},get labels(){return game?.labels},get bakeSize(){return [rt.width,rt.height,rt.samples]},
  get study(){return debugMode?{scene:S,camera:cam,group:game?.group}:null}}
}
