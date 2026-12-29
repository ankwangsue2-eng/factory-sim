// 층 보기에서 그 층의 모형을 통째로 뽑음(자리·실제 화면색·바닥 그림). tools/inside26.py 가 불러 씀.
async ([k,RINGS,DEPTH,BOX,X0,Y0,X1,Y1,PX,TILES,FLOOR,PORT,DIR])=>{
 // 화면 비율을 넓게 속여 한 번에 층 너비를 다 담음(폰 흉내 화면은 좁음)
 for(const [k,v] of [['innerWidth',1500],['innerHeight',600],['devicePixelRatio',1]])Object.defineProperty(window,k,{get:()=>v,configurable:true});resize();
 const post=(n,b)=>fetch(PORT+'/'+DIR+'/'+n,{method:'POST',mode:'no-cors',body:b});
 const q=await enterFloor(k);if(!q)throw Error('no floor');
 q.setInside?.(false);const go=async t=>{const [y,x=300,yaw=0]=[].concat(t);q.pose([x,JYP_DATA.levels[parseInt(k)-1]+1,18-y,yaw,1.2,33]);for(let i=0;i<3;i++){q.render(9.91,true);await boot.frame();await new Promise(r=>setTimeout(r,1200))}for(let n=0,was='',t=Date.now();n<7&&Date.now()-t<150000;){q.render(9.91,true);await boot.frame();await new Promise(r=>setTimeout(r,900));const b=window.BUSY26?.()||0,z=[R.info.memory.textures,R.info.memory.geometries,R.info.programs.length].join();n=!b&&z===was?n+1:0;was=z} // 그림·모양이 다 와서 7번 이어 그대로일 때까지
 q.C.scene.updateMatrixWorld(true)};await go(TILES[0]);
 try{q.C.deck25?.hidePeople(true)}catch(e){}
 const lv=JYP_DATA.levels[parseInt(k)-1],ox=260,oz=18;
 const E=[];for(const r of RINGS)for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];E.push([a[0],a[1],b[0],b[1]])}
 const dc=new Map();
 function far(x,y){if(BOX.length){for(let i=0;i<BOX.length;i+=4)if(x>=BOX[i]&&x<=BOX[i+2]&&y>=BOX[i+1]&&y<=BOX[i+3])return false;return true}const key=Math.round(x*2)+','+Math.round(y*2);let v=dc.get(key);if(v===undefined){v=1e9;for(const [x0,y0,x1,y1] of E){const dx=x1-x0,dy=y1-y0,L=dx*dx+dy*dy||1e-9;let t=((x-x0)*dx+(y-y0)*dy)/L;t=t<0?0:t>1?1:t;const ex=x0+t*dx-x,ey=y0+t*dy-y;v=Math.min(v,ex*ex+ey*ey)}v=Math.sqrt(v);dc.set(key,v)}return v>DEPTH}
 q.C.scene.updateMatrixWorld(true);
 if(FLOOR){ // 바닥만: 바닥 위 4 cm 에서 아래로
 const was=[];for(const o of S.children){let lit=false;o.traverse(c=>{if(c.isLight)lit=true});if(o!==q.C.scene&&!lit){was.push([o,o.visible]);o.visible=false}}
 const W=Math.round((X1-X0)*PX),Hp=Math.round((Y1-Y0)*PX);
 for(const [nm,top,near] of [['floor',.045,0]]){
 const rt=new T.WebGLRenderTarget(W,Hp);rt.texture.encoding=T.sRGBEncoding;
 const oc=new T.OrthographicCamera(-(X1-X0)/2,(X1-X0)/2,(Y1-Y0)/2,-(Y1-Y0)/2,near,top+.6);oc.position.set(ox+(X0+X1)/2,lv+top,oz-(Y0+Y1)/2);oc.up.set(0,0,-1);oc.lookAt(oc.position.x,lv-5,oc.position.z);oc.updateMatrixWorld();
 R.setRenderTarget(rt);R.setClearColor(0xff00ff,1);R.clear();R.render(S,oc);
 const buf=new Uint8Array(W*Hp*4);R.readRenderTargetPixels(rt,0,0,W,Hp,buf);R.setRenderTarget(null);R.setClearColor(0,0);rt.dispose();
 const cv=document.createElement('canvas');cv.width=W;cv.height=Hp;const cx=cv.getContext('2d'),im=cx.createImageData(W,Hp);for(let r=0;r<Hp;r++)im.data.set(buf.subarray((Hp-1-r)*W*4,(Hp-r)*W*4),r*W*4);cx.putImageData(im,0,0);await post(nm+'.png',await new Promise(r=>cv.toBlob(r)))}
 for(const [o,v] of was)o.visible=v;

}
 const have=new Set();let dup=0;
 const mats=new Map(),info=[],maps=new Map();let raw=0;
 const M=new T.Matrix4(),IM=new T.Matrix4(),v=new T.Vector3(),ic=new T.Color();
 let cap=1<<16,pos=new Float32Array(cap*9),uv=new Float32Array(cap*6),col=new Uint8Array(cap*9),mi=new Uint16Array(cap),ci=new Uint32Array(cap),n=0;const jobs=[];
 const grow=()=>{cap*=2;const g=(A,c)=>{const x=new A.constructor(cap*c);x.set(A);return x};pos=g(pos,9);uv=g(uv,6);col=g(col,9);mi=g(mi,1);ci=g(ci,1)};
 const vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
 const bad=[],hi=[],k0F=k==='1F',CAP=k0F?3e6:k==='11F'?9e6:4e6; // 1층은 물건이 많아 메모리를 아낌(문으로 보이는 곳만)
 const save=async()=>{await post('pos.bin',pos.slice(0,n*9));await post('uv.bin',uv.slice(0,n*6));await post('col.bin',col.slice(0,n*9));await post('mi.bin',mi.slice(0,n)); await post('ci.bin',ci.slice(0,n)); await post('info.json',JSON.stringify({raw,n,lv,info,bad,hi,bay:ANS17.bay}));};
 for(const [ti,ty] of TILES.entries()){if(ti)await go(ty);jobs.length=0;
 q.C.scene.traverse(o=>{if(!o.isMesh||!vis(o))return;
  if(ti&&/^(EV · |ESC · |Wide · EV)/.test(o.name))return; // 움직이는 에스컬레이터·승강기는 첫 번에 통째로 뽑힘 — 또 뽑으면 디딤판이 여러 겹(12/28)
  const g=o.geometry,P=g.attributes.position;if(!P)return;const groups=Array.isArray(o.material)?g.groups:[{start:0,count:Infinity,materialIndex:0}];
  let path=[];for(let p=o;p&&p!==q.C.scene;p=p.parent)path.push(p.name||'');
  for(const gr of groups){const m=[].concat(o.material)[gr.materialIndex||0];if(!m||m.visible===false)continue;
   const key=o.uuid+'/'+(gr.materialIndex||0);const id=info.length;
   const mp=m.map||null;let mf=null;if(mp&&mp.image){mf=mp.image.uuidG5||(mp.image.uuidG5='map_'+maps.size);if(!maps.has(mf))maps.set(mf,mp.image)}
   const uvA=g.attributes.uv,C=g.attributes.color,I=g.index;
   info.push({tile:ti,name:o.name,path:path.join('<'),mat:m.name,type:m.type,color:m.color?[m.color.r,m.color.g,m.color.b]:null,emis:m.emissive?[m.emissive.r,m.emissive.g,m.emissive.b,m.emissiveIntensity]:null,vc:!!m.vertexColors,op:m.transparent?m.opacity:1,alphaTest:m.alphaTest,map:mf,maptr:mp?[mp.offset.x,mp.offset.y,mp.repeat.x,mp.repeat.y,mp.wrapS,mp.wrapT,mp.flipY,mp.rotation]:null,uni:Object.keys(m.uniforms||{}),def:Object.keys(m.defines||{}),attrs:Object.keys(g.attributes),side:m.side,inst:o.isInstancedMesh?o.count:0,cItem:C?C.itemSize:0,cType:C?C.array.constructor.name:'' ,n0:n});
   const fc=Object.keys(m.uniforms||{}).find(x=>/^cameraFacing/.test(x));if(fc)m.uniforms[fc].value?.set?.(0,0,0);const full=fc&&o.isInstancedMesh&&g.drawRange.count<36;const total=I?I.count:P.count,s=full?0:Math.max(g.drawRange.start,gr.start),e=full?total:Math.min(total,g.drawRange.start+g.drawRange.count,gr.start+gr.count);
   const base=m.color||new T.Color(1,1,1),kt=[],ki=[]; // 쓸 세모·쓸 물건만 구움(1층은 통째로 하면 메모리가 모자람)
   for(let k0=0;k0<(o.isInstancedMesh?o.count:1);k0++){M.copy(o.matrixWorld);ic.setRGB(1,1,1);if(o.isInstancedMesh){o.getMatrixAt(k0,IM);M.multiply(IM);if(o.instanceColor)ic.fromBufferAttribute(o.instanceColor,k0)}
    for(let t=s;t+2<e;t+=3){raw++;const w=[];let all=true;
     for(let j=0;j<3;j++){const i=I?I.getX(t+j):t+j;v.fromBufferAttribute(P,i).applyMatrix4(M);const x=v.x-ox,y=oz-v.z;if(!far(x,y))all=false;w.push(i,x,v.y-lv,y)}
     if(all||Math.min(w[2],w[6],w[10])>4.2||Math.max(w[2],w[6],w[10])<-.35)continue;
     let h1=7,h2=11;for(const z of [1,2,3,5,6,7,9,10,11]){const q=Math.round(w[z]*500)|0;h1=Math.imul(h1^q,16777619);h2=Math.imul(h2+q,1540483477)^(h2>>>15)}const hh=(h1>>>0)*2097152+((h2>>>0)&2097151)+'/'+o.name;if(have.has(hh)){dup++;continue}have.add(hh);
     if(n>=cap)grow();
     for(let j=0;j<3;j++){const i=w[j*4];pos[n*9+j*3]=w[j*4+1];pos[n*9+j*3+1]=w[j*4+3];pos[n*9+j*3+2]=w[j*4+2];
      if(uvA){uv[n*6+j*2]=uvA.getX(i);uv[n*6+j*2+1]=uvA.getY(i)}
      let r=base.r*ic.r,gg=base.g*ic.g,b=base.b*ic.b;if(m.vertexColors&&C){let a=C.getX(i),d=C.getY(i),f=C.getZ(i);const z=C.normalized?(C.array instanceof Uint8Array?255:C.array instanceof Uint16Array?65535:1):1;r*=a/z;gg*=d/z;b*=f/z}
      col[n*9+j*3]=Math.min(255,Math.sqrt(Math.max(0,r))*255);col[n*9+j*3+1]=Math.min(255,Math.sqrt(Math.max(0,gg))*255);col[n*9+j*3+2]=Math.min(255,Math.sqrt(Math.max(0,b))*255)}
     mi[n]=id;if(o.isInstancedMesh){if(ki[ki.length-1]!==k0)ki.push(k0);ci[n]=(ki.length-1)*((e-s)/3|0)+(t-s)/3}else{ci[n]=kt.length;kt.push(t)}n++}}
   info[id].n1=n;if(n>info[id].n0&&e>s)jobs.push([id,o,m,s,s+((e-s)/3|0)*3,kt,ki])}});
 // 세모 하나 = 8×8 칸 하나: 층 보기 재질 그대로 칸에 그려 진짜 화면색을 얻음
 await save(); // 굽다 멈춰도 자리·칠은 남게
 {const hid=[];S.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine||o.isSprite){hid.push([o,o.visible]);o.visible=false}});const bg0=S.background;S.background=null;
 const cam0=new T.OrthographicCamera(-1,1,1,-1,.1,500);cam0.position.set(300,lv+60,60);cam0.lookAt(300,lv,-15);cam0.updateMatrixWorld();
 // 물건 하나(재질 m)의 고른 세모(pick = 꼭짓점 번호)·고른 벌(ki)을 칸마다 하나씩 그려 색을 읽음
 const bake=(id,o,m,pick,ki,CELL,COLS)=>{
  const nv=pick.length,nt=nv/3,inst=o.isInstancedMesh?ki.length:1,H0=Math.ceil(nt*inst/COLS)*CELL
  if(!nt||!inst)return null
  if(H0>8192||COLS*CELL>8192){bad.push([id,'too many',CELL]);return null}
  const sub=a=>{const z=a.itemSize,A=new a.array.constructor(ki.length*z);ki.forEach((q,i)=>{for(let j=0;j<z;j++)A[i*z+j]=a.array[q*z+j]});return new T.InstancedBufferAttribute(A,z,a.normalized)}
  const g=o.geometry,I=g.index,ng=new T.BufferGeometry()
  for(const [nm,a] of Object.entries(g.attributes)){if(a.isInstancedBufferAttribute){ng.setAttribute(nm,sub(a));continue}
   const sz=a.itemSize,src=a.isInterleavedBufferAttribute?null:a.array,A=src?new src.constructor(nv*sz):new Float32Array(nv*sz)
   for(let i=0;i<nv;i++){const v=I?I.getX(pick[i]):pick[i];if(src)for(let j=0;j<sz;j++)A[i*sz+j]=src[v*sz+j];else for(let j=0;j<sz;j++)A[i*sz+j]=a.data.array[v*a.data.stride+a.offset+j]/(a.normalized?255:1)}
   ng.setAttribute(nm,new T.BufferAttribute(A,sz,src?a.normalized:false))}
  const c=new Float32Array(nv*2);for(let i=0;i<nv;i++){c[i*2]=(i/3|0);c[i*2+1]=i%3}
  ng.setAttribute('g5',new T.BufferAttribute(c,2))
  // 같은 재질을 여러 벌 물건과 홑 물건이 같이 쓰므로 번호는 늘 넣음
  if(o.isInstancedMesh)ng.setAttribute('g5i',new T.InstancedBufferAttribute(Float32Array.from({length:inst},(_,i)=>i),1));else ng.setAttribute('g5i',new T.BufferAttribute(new Float32Array(nv),1))
  const decl='attribute vec2 g5;attribute float g5i;uniform vec4 g5u;\n'
  const tail='\nvoid main(){g5old();float c0=g5.x+g5i*g5u.x;float cx=mod(c0,g5u.w),cy=floor((c0+.5)/g5u.w);vec2 px=(vec2(cx,cy)+(g5.y<.5?vec2(0.):(g5.y<1.5?vec2(1.,0.):vec2(0.,1.))))*g5u.z;gl_Position=vec4(px/vec2(g5u.w*g5u.z,g5u.y)*2.-1.,0.,1.);}'
  const patch=v=>decl+v.replace(/void\s+main\s*\(\s*(void)?\s*\)/,'void g5old()')+tail,U=m.__u||{value:new T.Vector4()} // 재질마다 하나만(다시 쓸 때 옛 값이 남지 않게)
  const was={transparent:m.transparent,blending:m.blending,depthTest:m.depthTest,depthWrite:m.depthWrite,side:m.side}
  if(!m.__g5){m.__g5=1
   if(m.isShaderMaterial||m.isRawShaderMaterial){const v=m.vertexShader,ver=/^\s*#version[^\n]*\n/.exec(v);m.vertexShader=ver?ver[0]+patch(v.slice(ver[0].length)):(m.isRawShaderMaterial?'precision highp float;':'')+patch(v);m.uniforms.g5u=U}
   else{const f=m.onBeforeCompile;m.onBeforeCompile=function(sh,r){f?.call(this,sh,r);sh.uniforms.g5u=m.__u;sh.vertexShader=patch(sh.vertexShader)};const kk='g5'+id;m.customProgramCacheKey=()=>kk}}
  m.__u=U;if(m.uniforms)m.uniforms.g5u=U
  Object.assign(m,{transparent:false,blending:T.NoBlending,depthTest:false,depthWrite:false,side:T.DoubleSide});m.needsUpdate=true
  let p;if(o.isInstancedMesh){p=new T.InstancedMesh(ng,m,inst);p.instanceMatrix=sub(o.instanceMatrix);p.instanceColor=o.instanceColor?sub(o.instanceColor):null}else p=new T.Mesh(ng,m)
  p.matrixAutoUpdate=false;p.frustumCulled=false;p.matrix.copy(o.matrixWorld);p.matrixWorld.copy(o.matrixWorld);p.receiveShadow=o.receiveShadow;S.add(p)
  U.value.set(nt,H0,CELL,COLS);const rt=new T.WebGLRenderTarget(COLS*CELL,H0,{depthBuffer:false});rt.texture.encoding=T.sRGBEncoding
  let buf=null
  try{S.traverse(x=>{if(x!==p&&x.visible&&(x.isMesh||x.isPoints||x.isLine||x.isSprite)){hid.push([x,true]);x.visible=false}});/* 뽑는 동안 늦게 온 것(잔디·문틀)이 그림 뒤에 같이 찍히던 것 막음, 12/28 */R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(S,cam0);buf=new Uint8Array(COLS*CELL*H0*4);R.readRenderTargetPixels(rt,0,0,COLS*CELL,H0,buf)}catch(er){bad.push([id,String(er),CELL])}
  R.setRenderTarget(null);rt.dispose();S.remove(p);ng.dispose();Object.assign(m,was);return buf
 }
 for(const [id,o,m,s,e,kt,ki] of jobs){
  const pick=o.isInstancedMesh?Array.from({length:e-s},(_,i)=>s+i):kt.flatMap(t=>[t,t+1,t+2]),nt=pick.length/3
  await post('now.txt',JSON.stringify([id,info[id].name,info[id].type,nt,ki.length,performance.memory?.usedJSHeapSize]))
  const COLS=nt*(ki.length||1)>100000?512:128,buf=bake(id,o,m,pick,ki,8,COLS);if(!buf)continue
  await post('cell_'+id+'.bin',buf);info[id].cell=buf.length/COLS/32;info[id].cols=COLS
  // 그림 있는 면(글자·화면·액자·메뉴·나뭇결): 칸 안 밝기가 고르지 않은 세모만 크게 한 번 더
  const cls=new Map(),W8=COLS*8
  for(let n=info[id].n0;n<info[id].n1;n++){
   const c=ci[n],x0=c%COLS*8,y0=(c/COLS|0)*8;let lo=[255,255,255],top=[0,0,0],op=0,tot=0
   for(let y=0;y<7;y++)for(let x=0;x+y<7;x++){const q=((y0+y)*W8+x0+x)*4;tot++;if(buf[q+3]<128)continue;op++;for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],buf[q+k]);top[k]=Math.max(top[k],buf[q+k])}}
   if(op<3||Math.max(top[0]-lo[0],top[1]-lo[1],top[2]-lo[2])<26&&op===tot)continue
   const a=n*9;if(k0F&&(pos[a+1]>12||Math.abs(pos[a]-40)>14))continue;if(Math.max(pos[a+2],pos[a+5],pos[a+8])<.05)continue // 바닥은 따로 그림이 있음
   const d=(i,j)=>Math.hypot(pos[a+i]-pos[a+j],pos[a+i+1]-pos[a+j+1],pos[a+i+2]-pos[a+j+2]),L=Math.max(d(0,3),d(3,6),d(6,0)),l=[d(0,3),d(3,6),d(6,0)],h=(l[0]+l[1]+l[2])/2,area=Math.sqrt(Math.max(0,h*(h-l[0])*(h-l[1])*(h-l[2])))
   if(area<.006)continue
   const C=L>1.6?256:L>.8?128:L>.4?64:32;if(!cls.has(C))cls.set(C,[]);cls.get(C).push([n,c,area])
  }
  for(const [C,list] of cls){
   list.sort((a,b)=>b[2]-a[2]);let P2,K2=ki,at
   if(o.isInstancedMesh){ // 벌×세모를 통째로(너무 많으면 큰 것부터)
    const I2=new Set(),T2=new Set(),keep=[];for(const q of list){const i=q[1]/nt|0,t=q[1]%nt;const ni=I2.size+(I2.has(i)?0:1),nn=T2.size+(T2.has(t)?0:1);if(ni*nn*C*C>CAP)continue;I2.add(i);T2.add(t);keep.push([q[0],i,t])}
    const ia=[...I2],ta=[...T2];K2=ia.map(i=>ki[i]);P2=ta.flatMap(t=>[s+t*3,s+t*3+1,s+t*3+2]);const im=new Map(ia.map((v,i)=>[v,i])),tm=new Map(ta.map((v,i)=>[v,i]));at=keep.map(([n,i,t])=>[n,im.get(i)*ta.length+tm.get(t)])
   }else{const L2=list.slice(0,CAP/C/C|0);P2=L2.flatMap(q=>[kt[q[1]],kt[q[1]]+1,kt[q[1]]+2]);at=L2.map((q,i)=>[q[0],i])}
   const N2=4096/C,b2=bake(id,o,m,P2,K2,C,N2);if(!b2)continue
   await post('hi_'+id+'_'+C+'.bin',b2);hi.push({id,C,cols:N2,at})
  }
 }
 for(const [o,v] of hid)o.visible=v;S.background=bg0}
 }
 await save();
 return {raw,n,dup,meshes:info.length,bad}}
