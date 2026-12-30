/* AN'S · gpu46 — 그래픽카드 기억을 한도 안에 두기(12/27).
   1) 장면을 바꿀 때(층 열기·바깥으로 나가기·끊겼다 되살리기) 먼저 '무엇을 그릴지'만 세어 보고(그리지 않음),
      안 쓰는 것을 내린 다음, 쓸 것을 여러 장에 나누어 올림 → 한 장에 수백 MB 를 올리다 몇 초 멈추던 것과 두 층치가 겹치던 것을 없앰.
   2) 평소에는 한도를 넘을 때만 오래 안 그린 것부터 내림. 다시 보이면 three 가 원본에서 다시 올림(원본을 지운 것은 건드리지 않음).
   그리는 물건·차례·칠은 그대로라 그림은 같음. 끄기 &gpu46=0. three r147 안쪽에 붙인 고리는 index.html 의 GPU26 참고 */
;(function(G){
'use strict'
const on=new URLSearchParams(location.search).get('gpu46')!=='0'&&!!G.WeakRef&&!!G.GPU26
const N=G.GPU26||{geo:new Set(),tex:new Set(),t:0,ep:0}
const LIMIT=380e6,STEP=20e6,SLICE=9
const stats={on,passes:0,uploaded:0,frames:0,freed:0,sweeps:0,longest:0,last:null}
const BYTES={6408:4,6407:4,1023:4,1022:4,1028:1,1030:2,1029:1,1031:2}
let token=0,busy=null,looked=0
// 고친 데만 올리기(12/29). part = [lo, lo+n) 만 바뀜. 아직 안 올라간 앞 고침이 있으면 합침. diff = 새 내용 src 의 앞 k 칸을 견줘 넣고 다른 데만 올림
const whole46=!!G.OFF46?.has('part')/* 시험: 옛 방식대로 통째로 올림 */
N.part=(a,lo,n)=>{
 const d=R.attributes26.get(a),r=a.updateRange
 if(!d||whole46)r.count=-1/* 처음 올릴 때 어차피 통째로 올라감 */
 else if(d.version===a.version){r.offset=lo;r.count=n}
 else if(a.part46===a.version&&r.count>0){const e=Math.max(r.offset+r.count,lo+n);r.offset=Math.min(r.offset,lo);r.count=e-r.offset}
 else r.count=-1
 a.version++;a.part46=a.version
}
N.diff=(a,src,k)=>{
 const A=a.array;let lo=0,hi=k-1
 while(lo<k&&A[lo]===src[lo])lo++
 if(lo===k)return false
 while(A[hi]===src[hi])hi--
 A.set(src.subarray(lo,hi+1),lo);N.part(a,lo,hi+1-lo)
 return true
}
const pads46=new Map()
N.pad=like=>{const C=like.constructor;let p=pads46.get(C);if(!p||p.length<like.length)pads46.set(C,p=new C(like.length));return p}// 셈하는 동안만 쓰는 임시 칸(모두 함께 씀)
const own=a=>a?.isInterleavedBufferAttribute?a.data:a
const attrSize=a=>R.attributes26.get(a)?.size||0
function texSize(t){
 const i=t.image;if(!i?.width)return 0
 const w=t.type===1015?4:t.type===1016?2:1
 return i.width*i.height*(i.depth||1)*(BYTES[t.format]||4)*w*(t.generateMipmaps&&t.minFilter!==1003&&t.minFilter!==1006?4/3:1)*(t.isCubeTexture?6:1)/4**(t.k46||0)
}
// 원본이 남아 있어 다시 올릴 수 있나. 읽으면 풀리는 자료(getter)는 읽지 않고 있다고 봄
function kept(a){
 a=own(a);if(!a||a.isGLBufferAttribute)return false
 const d=Object.getOwnPropertyDescriptor(a,'array')
 return !!d&&(!!d.get||!!d.value?.length||!a.count)
}
const geoSize=g=>{let n=g.index?attrSize(g.index):0;for(const k in g.attributes)n+=attrSize(own(g.attributes[k]));return n}
const lone=o=>(o._listeners?.dispose?.length||0)<=1/* 우리 말고 '버릴 때' 를 기다리는 곳이 있으면 안 건드림 */
function can(g){/* 'dispose' 를 알리지 않고 그래픽카드 것만 내리므로 듣는 곳(비 자국·가림 계산)이 있어도 됨 */
 if(g.index&&!kept(g.index))return false
 for(const k in g.attributes)if(!kept(g.attributes[k]))return false
 for(const k in g.morphAttributes)if(g.morphAttributes[k]?.length)return false
 return true
}
const canTex=t=>!t.isRenderTargetTexture&&!t.isVideoTexture&&!t.isDepthTexture&&!t.isFramebufferTexture&&!t.onUpdate&&t.version>0&&lone(t)&&(t.isCubeTexture||t.image?.width>0&&t.image.complete!==false)
function* live(set){for(const r of set){const o=r.deref();if(o)yield o;else set.delete(r)}}
function maps(m,fn){
 if(!m)return
 for(const k in m){const t=m[k];if(t?.isTexture)fn(t,k)}
 for(const k in m.uniforms||{}){const v=m.uniforms[k]?.value;if(v?.isTexture)fn(v,k);else if(Array.isArray(v)&&v[0]?.isTexture)v.forEach(t=>fn(t,k))}
}
// ---- 그림 크기 맞추기: 지금 배율에서 그래픽카드가 읽지도 않는 큰 단(밉 0…k-1)은 버리고 읽는 단만 남김.
// 남긴 단은 그래픽카드가 만든 것을 그대로 옮기므로(다시 줄이지 않음) 읽는 값이 똑같음. 반듯한 카메라라 1 m = 몇 점인지가 화면 어디서나 같아서 셈이 됨.
// three 기본 재료가 'texture2D( 이름, vUv )' 로만 읽는 그림에만 씀. 다가가면 필요해지기 한 배 전에 원본에서 다시 올림. 켜기 &fit46=1(기본 끔)
const fitOn=on&&new URLSearchParams(location.search).get('fit46')==='1'/* 기본 끔(12/27): 빠르게 확대할 때 큰 단이 돌아오기 전 몇 장이 흐릴 수 있음 — 한 장도 안 흐린 것이 확인될 때까지 */
const names=new WeakMap(),dense=new WeakMap(),fitted=new Set()
let fb=null
const fit={shrunk:0,back:0,survey:0}
function plainMaps(m){
 const p=R.properties.get(m).currentProgram
 if(!p?.fragmentShader)return null
 let q=names.get(p)
 if(q!==undefined)return q
 const gl=R.getContext(),fs=gl.getShaderSource(p.fragmentShader)||'',vs=gl.getShaderSource(p.vertexShader)||''
 const ok=(vs.match(/\bvUv\s*=[^=]/g)||[]).length===1&&vs.includes('vUv = ( uvTransform * vec3( uv, 1 ) ).xy;')&&!/\bvUv\s*[-+*]?=[^=]|\bvUv\.\w+\s*[-+*]?=[^=]/.test(fs)
 q=new Set()
 if(ok)for(const [,n] of fs.matchAll(/uniform sampler2D (\w+);/g)){
  const all=(fs.match(new RegExp('\\b'+n+'\\b','g'))||[]).length,flat=fs.split('texture2D( '+n+', vUv )').length-1,decl=fs.split('uniform sampler2D '+n+';').length-1
  if(all===flat+decl)q.add(n)
 }
 names.set(p,q)
 return q
}
// 물건 모양 하나가 그림을 얼마나 촘촘히 읽나(그림 점/m, 가장 성긴 세모 기준). 세모 넓이(2의 거듭제곱)마다 따로 적음
function density(g,W,H,an){
 const A=g.attributes,p=A.position,u=A.uv,x=g.index
 const raw=a=>!Object.getOwnPropertyDescriptor(own(a),'array')?.get
 if(!p||!u||!raw(p)||!raw(u)||x&&!raw(x)||p.version||u.version||p.isInterleavedBufferAttribute)return null
 const key=W+'/'+H+'/'+an+'/'+(x?.version||0)
 let q=dense.get(g);if(!q)dense.set(g,q=new Map())
 if(q.has(key))return q.get(key)
 const n=x?x.count:p.count,ix=x?.array,out=new Map()
 for(let i=0;i+2<n;i+=3){
  const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2
  const ax=p.getX(a),ay=p.getY(a),az=p.getZ(a),ex=p.getX(b)-ax,ey=p.getY(b)-ay,ez=p.getZ(b)-az,fx=p.getX(c)-ax,fy=p.getY(c)-ay,fz=p.getZ(c)-az
  const L=Math.hypot(ex,ey,ez),cx=ey*fz-ez*fy,cy=ez*fx-ex*fz,cz=ex*fy-ey*fx,S=Math.hypot(cx,cy,cz)
  if(!(S>1e-10))continue
  const x2=(ex*fx+ey*fy+ez*fz)/L,y2=S/L,ua=u.getX(a),va=u.getY(a),d1=(u.getX(b)-ua)*W,d2=(u.getY(b)-va)*H,g1=(u.getX(c)-ua)*W,g2=(u.getY(c)-va)*H
  const m1=d1/L,m2=d2/L,n1=(g1-m1*x2)/y2,n2=(g2-m2*x2)/y2,F=m1*m1+m2*m2+n1*n1+n2*n2,D=Math.abs(m1*n2-m2*n1),r=Math.sqrt(Math.max(0,F*F-4*D*D))
  const hi=Math.sqrt((F+r)/2),lo=Math.sqrt(Math.max(0,(F-r)/2)),v=Math.max(hi/an,lo/2),k=Math.ceil(Math.log2(S))
  const o=out.get(k);if(o===undefined||v<o)out.set(k,v)
 }
 q.set(key,out)
 return out
}
const grow=e=>Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),Math.hypot(e[8],e[9],e[10]))
function scaleOf(o){
 let k=grow(o.matrixWorld.elements)
 if(o.isInstancedMesh){const a=o.instanceMatrix.array;let m=0;for(let i=0;i<o.instanceMatrix.count;i++)m=Math.max(m,grow(a.subarray(i*16,i*16+11)));k*=m}
 return k
}
const canFit=t=>fitOn&&t.image?.width*t.image?.height>=250000&&!t.image.data&&t.format===1023&&t.type===1009&&t.minFilter===1008&&t.generateMipmaps&&!t.mipmaps?.length&&!t.rotation&&!t.isCubeTexture&&!t.internalFormat&&canTex(t)
// 장면마다 물건을 훑어 그림별로 '1 m 가 몇 점일 때까지 k 단을 버려도 되나' 를 셈. 숨은 물건도 셈(나중에 나타나도 맞게)
function survey(scenes){
 const users=new Map()
 for(const scene of scenes)scene?.traverse?.(o=>{
  if(!o.material||!o.geometry)return
  for(const m of [].concat(o.material)){
   let list=null
   maps(m,(t,n)=>{
    if(!canFit(t))return
    let q=users.get(t.source);if(!q)users.set(t.source,q={list:[],bad:false,t})
    if(q.bad)return
    if(m.isShaderMaterial||o.isSkinnedMesh||o.isPoints||o.isSprite||o.morphTargetInfluences?.length||o.geometry.isInstancedBufferGeometry){q.bad=true;return}
    list??=plainMaps(m)
    if(!list){if(o.visible)q.wait=true;return}/* 아직 셰이더가 없는(한 번도 안 그린) 재료: 그릴 때 다시 봄 */
    if(!list.has(n)){q.bad=true;return}
    q.list.push([o,t,m])
   })
  }
 })
 return users
}
const levels=t=>1+Math.floor(Math.log2(Math.max(t.image.width,t.image.height)))
// k 단을 버린 채로 '읽는 값이 똑같은' 가장 큰 배율(점/m). 한 점의 천분의 일도 안 되게 보이는 세모는 그 배율까지 안 봄
function limit46(q,k){
 let far=Infinity
 for(const [o,t,m] of q.list){
  const f=m.map||m.specularMap||m.emissiveMap||t
  const d=f.rotation?null:density(o.geometry,t.image.width*Math.abs(f.repeat.x),t.image.height*Math.abs(f.repeat.y),Math.max(1,Math.min(16,t.anisotropy)))
  if(!d)return 0
  const s=scaleOf(o)
  for(const [area,v] of d)far=Math.min(far,Math.max(Math.sqrt(.002/2**area)/s,v/s/2**k))
 }
 return q.list.length?far:0
}
function best46(q,px){let k=levels(q.t)-3;while(k>0&&limit46(q,k)<px)k--;return Math.max(0,k)}
function shrink(t,more){
 const gl=R.getContext(),st=R.state,p=R.properties.get(t),old=p.__webglTexture,had=t.k46||0,k=had+more
 if(!old||more<1||p.__version!==t.version)return false
 const w=Math.max(1,t.image.width>>k),h=Math.max(1,t.image.height>>k),n=levels(t)-k,srgb=t.encoding===3001
 if(n<2)return false
 fb??=gl.createFramebuffer()
 const tex=gl.createTexture()
 st.activeTexture(33984);st.bindTexture(3553,tex)
 R.textures26.param26(3553,t,true)
 gl.texStorage2D(3553,n,srgb?35907:32856,w,h)
 st.bindFramebuffer(36008,fb)
 for(let i=0;i<n;i++){
  gl.framebufferTexture2D(36008,36064,3553,old,i+more)
  gl.copyTexSubImage2D(3553,i,0,0,0,0,Math.max(1,w>>i),Math.max(1,h>>i))
 }
 gl.framebufferTexture2D(36008,36064,3553,null,0);st.bindFramebuffer(36008,null);st.unbindTexture()
 t.k46=k;R.textures26.swap26(t,tex);gl.deleteTexture(old)
 fit.shrunk++;fitted.add(t)
 return true
}
// 내용이 바뀐 그림(전광판 등)은 작은 칸에 못 넣으므로 온 크기로 새로 올림. three 가 그림을 쓸 때마다 부름
N.full=t=>{if(R.properties.get(t).__version!==t.version||!R.properties.get(t).__webglTexture)whole(t)}
function whole(t){
 for(const s of live(N.tex))if(s.source===t.source){if(R.properties.get(s).__webglTexture)R.textures26.free26(s);s.k46=0;fitted.delete(s)}
 t.k46=0;t.still46=performance.now()
}
let users=null,again46=false,scenes46=null
const pxNow=()=>G.Mesh45.px(size)
function fitAll(scenes){if(!fitOn)return;const t=performance.now();scenes46=scenes;users=survey(scenes);again46=[...users.values()].some(q=>q.wait);fit.survey=Math.round(performance.now()-t)}
function fitOne(t,px=pxNow()){// 막 올린 그림을 지금 배율에 맞춤(2배 다가가도 그대로 쓸 수 있게)
 const q=users?.get(t.source)
 if(!q||q.bad||q.wait||!q.list.length||!canFit(t))return false
 const k=best46(q,px*2),had=t.k46||0
 const ok=k>had&&shrink(t,k-had)
 if(t.k46)t.px46=limit46(q,t.k46)
 return ok
}
// 화면이 움직이는 장마다 조금씩: 다가가서 곧 모자랄 그림은 원본에서 다시 올리고(한 장에 하나), 멀어져서 남는 단은 버림
let cursor=0,lastPx=0,since=0,job=null,done46=0
const queue46=[]
async function refine(t){
 const im=t.image
 if(im instanceof HTMLImageElement&&im.decode)try{await im.decode()}catch{}
 if(!t.k46||busy||lost()||G.R6Health?.lost)return
 whole(t);R.textures26.setTexture2D(t,0);R.state.unbindTexture();fitOne(t);fit.back++;dirty=true
}
function tend(real){
 if(!fitOn||busy||!users||loadingFloor)return
 const px=pxNow(),now=N.t
 if(again46&&real-since>3000){since=real;again46=false;(G.requestIdleCallback||setTimeout)(()=>{if(!busy&&!loadingFloor){fitAll(scenes46);queue46.length=0;lastPx=0}},{timeout:900});return}
 if(!job&&queue46.length){
  const t=queue46.shift()
  if(t.k46&&t.px46<px*1.5){job=refine(t).catch(e=>console.warn('[gpu46] 그림 크기',e)).finally(()=>{job=null})}
  return
 }
 if(Math.abs(px/lastPx-1)>.04){// 배율이 바뀜
  lastPx=px;cursor=0
  const need=[]
  for(const t of fitted){
   if(!t.k46){fitted.delete(t);continue}
   if(t.px46>=px*1.5)continue
   if(now-(t.at26||0)<200)need.push(t)
   else if(t.px46<px)whole(t)/* 지금 화면에 없는 것: 내려 두면 보일 때 온 크기로 올라감 */
  }
  need.sort((a,b)=>a.px46-b.px46);queue46.length=0;queue46.push(...need)
  return
 }
 if(job)return
 if(cursor<0){if(real-done46<15000)return;done46=real;cursor=0}/* 뒤늦게 올라온 그림도 가끔 다시 봄 */
 // 배율이 그대로인 동안: 남는 단을 한 장에 하나씩 버림
 let n=0,i=0
 for(const t of live(N.tex)){
  if(i++<cursor)continue
  cursor++
  if(!canFit(t)||R.properties.get(t).__version!==t.version||real-(t.still46||0)<2500)continue
  if(t.k46&&!(t.px46>px*8))continue
  if(fitOne(t,px))return
  if(++n>6)return
 }
 cursor=-1
 done46=real
}

// 한 번 그리는 셈만 함: 올리기·그리기·지우기를 잠깐 비워 두고 무엇이 필요한지만 적음
function look(run,queue=true){/* queue = 처음 보는 셰이더를 줄(link46)에 세워 두고 몇 개인지 셈. 층을 열 때는 안 함: 올리기가 끝난 뒤 firsts 가 함(도안팀 24번) */
 if(firstOn)hook()
 const at=R.attributes26,up=at.update,clear=R.clear,shadow=R.shadowMap.needsUpdate
 const need={list:[],depth:0,attr:new Map(),tex:new Set(),geo:new Set(),scenes:new Set(),mats:new Set(),news:new Set()}
 const note=(a,type)=>{a=own(a);if(a&&!need.attr.has(a))need.attr.set(a,type)}
 at.update=note;R.clear=()=>{}
 const draw46=R.renderBufferDirect
 R.renderBufferDirect=(cam,scene,g,m,o,q)=>{if(firstOn&&queue){const p=ask(cam,scene,g,m,o,q);if(p&&!known.has(p))need.news.add(p)}need.list.push({c:cam,s:scene,g,m,o,q,side:m.side,st:R.replay26?.state(),rt:R.getRenderTarget(),planes:R.clippingPlanes,local:R.localClippingEnabled});if(scene)need.scenes.add(scene);need.mats.add(m);need.geo.add(g);if(g.index)note(g.index,34963);maps(m,t=>need.tex.add(t));if(scene?.environment?.isTexture)need.tex.add(scene.environment)}
 later.clear();G.GPU46.dry=true
 // 그리기마다 등·그늘 상태를 따로 남김(같은 장면을 여러 번 그려도 앞 것이 안 덮이게): 되풀이 그리기(replay)가 씀
 const show46=R.render;R.render=function(...v){need.depth++;try{return show46.apply(R,v)}finally{if(!--need.depth)R.replay26?.fresh()}}
 try{run()}finally{R.render=show46;G.GPU46.dry=false;at.update=up;R.renderBufferDirect=draw46;R.clear=clear;R.shadowMap.needsUpdate=shadow;R.setRenderTarget(null)}
 for(const g of need.geo)for(const k in g.attributes)note(g.attributes[k],34962)
 return need
}
function dropGeo(g,keep){
 let n=0
 drawn.delete(g)
 R.states26.releaseStatesOfGeometry(g)
 for(const a of [g.index,...Object.values(g.attributes)]){if(!a||keep.has(own(a)))continue;const s=attrSize(a);if(s){n+=s;R.attributes26.remove(a)}}
 return n
}
function dropTex(t){const n=texSize(t);R.textures26.free26(t);t.k46=0;fitted.delete(t);return n}
function trim(need){
 let n=0
 const seen=new Set()
 for(const g of live(N.geo)){if(seen.has(g)||need.geo.has(g))continue;seen.add(g);if(can(g))n+=dropGeo(g,need.attr)}
 seen.clear()
 for(const t of live(N.tex)){if(seen.has(t)||need.tex.has(t))continue;seen.add(t);if(R.properties.get(t).__webglTexture&&canTex(t))n+=dropTex(t)}
 stats.freed+=n;looked=N.t
 return n
}
const lost=()=>R.getContext().isContextLost()
function missing(need){
 const list=[]
 for(const [a,type] of need.attr){const q=R.attributes26.get(a);if((!q||q.version<a.version)&&!a.isGLBufferAttribute)list.push([0,a,type])}
 for(const t of need.tex){
  if(t.isRenderTargetTexture||t.isVideoTexture||t.isDepthTexture||!t.version)continue
  G.Memory36?.share(t)
  if(R.properties.get(t).__version===t.version||!t.isCubeTexture&&(!t.image?.width||t.image.complete===false))continue
  list.push([1,t])
 }
 return list
}
// 큰 사진을 딴 줄기에서 미리 풀어 올리기(12/29). 전에는 올리는 순간 화면 일꾼이 사진을 처음부터 풀어(2048 한 장 0.1초 남짓) 층마다 0.4~0.9초 멈췄음.
// 푸는 값은 그대로(색 바꿈·투명 곱하기 없음). 못 풀거나 크기가 다르면 예전 길. 한꺼번에 푸는 것은 96 MB 까지. 끄기 &bit47=0
const bitOn=on&&new URLSearchParams(location.search).get('bit47')!=='0'&&!!G.createImageBitmap
const bits=new Map();let bitMB=0
const bitty=t=>bitOn&&!t.k46&&!fitOn&&t.image instanceof HTMLImageElement&&t.image.naturalWidth*t.image.naturalHeight>250000&&!!t.image.src&&!t.premultiplyAlpha&&!t.isCubeTexture&&!t.mipmaps?.length&&t.unpackAlignment===4&&!!t.source
function bit(t){
 if(!bitty(t))return null
 const i=t.image,k=i.src+(t.flipY?'|f':'|'),mb=i.naturalWidth*i.naturalHeight*4/1e6
 let q=bits.get(k);if(q)return q
 if(bitMB&&bitMB+mb>96)return null
 bitMB+=mb
 q=fetch(i.src,{cache:'force-cache'}).then(r=>r.ok?r.blob():null).then(b=>b&&createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none',...(t.flipY?{imageOrientation:'flipY'}:{})})).then(b=>{if(b&&(b.width!==i.naturalWidth||b.height!==i.naturalHeight)){b.close();b=null}return b||null}).catch(()=>null)
 q.k=k;q.mb=mb;bits.set(k,q);return q
}
function unbit(q){if(q&&bits.get(q.k)===q){bits.delete(q.k);bitMB-=q.mb;q.then(b=>b?.close())}}
// 풀어 둔 것이 있으면 그것으로 올림(three 가 보는 그림만 잠깐 바꿔 끼움)
async function put(t){
 const q=bit(t),b=q&&await q
 if(!b){if(q)unbit(q);return ()=>R.initTexture(t)}
 return ()=>{const s=t.source,d=s.data;s.data=b;try{R.initTexture(t)}finally{s.data=d;unbit(q)}}
}
async function send(need,my){
 const list=missing(need)
 for(const [tex,o] of list)if(tex&&!bit(o)&&bitty(o))break
 if(!list.length||!G.Link46)return sendAll(list,my)
 try{const t=performance.now();await G.Link46.rest(()=>my===token&&!lost());stats.rest=Math.round(performance.now()-t)/* 만들던 셰이더가 끝나기를 기다린 ms */;return my===token&&!lost()?await sendAll(list,my):0}finally{G.Link46.go()}
}
async function sendAll(list,my){
 if(bitOn)list=list.filter(q=>!q[0]||!bitty(q[1])).concat(list.filter(q=>q[0]&&bitty(q[1])))/* 사진은 풀리는 동안 다른 것부터 */
 let start=performance.now(),sum=0,total=0,since46=0
 const row=stats.sent={n:list.length,사진:0,사진기다림:0,카드기다림:0,일:0,번:0}
 for(let i=0;i<list.length;i++){
  const [tex,o,type]=list[i]
  // 큰 사진은 그리는 일과 따로 미리 풀어 둠(올리는 순간 푸느라 멈추던 것)
  let go=null
  if(tex&&bitty(o)){
   for(let j=i+1;j<list.length&&bit(list[j][1]);j++);
   const t=performance.now();go=await put(o);row.사진++;row.사진기다림+=performance.now()-t;start+=performance.now()-t/* 기다린 것은 일한 때가 아님 */
   if(my!==token||lost()){for(const q of [...bits.values()])unbit(q);return total}
  }else if(tex&&o.image instanceof HTMLImageElement&&o.image.width*o.image.height>250000&&o.image.decode){try{await o.image.decode()}catch{};if(my!==token||lost())return total}
  R.states26.reset()/* 다른 물건의 묶음(VAO)에 차례표가 끼어들지 않게 */
  const n=tex?texSize(o):0
  if(tex){go?go():R.initTexture(o);fitOne(o)}else R.attributes26.update(o,type)
  const size=tex?n:attrSize(o);sum+=size;total+=size
  const ms=performance.now()-start
  if(ms>SLICE||sum>STEP){
   stats.longest=Math.max(stats.longest,ms);stats.frames++;row.일+=ms;row.번++;const w=performance.now()
   if(swift47){if(!await settle(my))return total}/* 20 MB(또는 9 ms)마다 카드가 다 받을 때까지 */
   else{
    R.getContext().flush();G.R6Health?.pulse?.();await boot.frame()
    since46+=sum;if(since46>40e6){since46=0;if(!await settle(my))return total}/* 40 MB 마다 카드가 다 받을 때까지 */
   }
   row.카드기다림+=performance.now()-w
   if(my!==token||lost())return total
   start=performance.now();sum=0
  }
 }
 stats.uploaded+=total;row.일+=performance.now()-start;for(const k in row)row[k]=Math.round(row[k])
 return total
}
// 걸어 둔 셰이더(Prelink26)가 다 될 때까지 화면을 붙잡지 않고 기다림(12/28). 바로 그리면 그 한 장이 수십 개를 다 기다리느라
// 몇 초 멈추고, 끊겼다 막 되살아난 그래픽카드가 또 끊김. 30초가 지나면 예전처럼 그리면서 마저 만듦
async function linked(my,max=30000){
 const gl=R.getContext(),ext=gl.getExtension('KHR_parallel_shader_compile')
 if(!ext)return
 const t=performance.now();let wait=R.info.programs.map(p=>p.program).filter(Boolean),all=wait.length
 for(;;){
  wait=wait.filter(p=>gl.getProgramParameter(p,ext.COMPLETION_STATUS_KHR)===false)
  if(!wait.length||performance.now()-t>max)break
  G.R6Health?.pulse?.();await boot.frame()
  if(my!==token||lost())return
 }
 stats.link={ms:Math.round(performance.now()-t),all,left:wait.length}
}
// 셰이더의 '첫 그리기' 나누기(12/28 저녁). 이어 붙이기가 끝난 셰이더도 처음 그리는 순간 그래픽 장치가 다시 다듬는 일이 많음
// (윈도우 크롬은 그때 한 번 더 만듦: 7층 열기 15초·지하 1층 13초 멈춤, 너무 오래면 크롬이 그래픽을 꺼 버려 끊김).
// 한 번도 안 그린 셰이더를 쓰는 물건만 한 점짜리 칸에 몇 개씩 그려 보고, 그래픽카드가 끝냈다고 할 때까지 기다렸다 다음 몇 개를 함.
// 빨리 끝나면 두 배씩 늘리고 느리면 줄임. 화면은 앞 그림 그대로 두므로 보이는 것은 같음. 끄기 &first46=0
const firstOn=on&&new URLSearchParams(location.search).get('first46')!=='0'
let known=new WeakSet(),drawn=new WeakSet()/* 이 그래픽카드가 한 번이라도 그려 본 모양·재료 */,raw46=null
// 물건을 그리지 않고 '그릴 때 쓸 셰이더' 만 물어봄(12/29). 없으면 만들기를 걸어 두기만 하고 기다리지 않음.
// 미리 걸기(Prelink26)는 양면 유리·자르는 면이 있는 재료를 빼고 등 수도 짐작이라, 빠진 것은 그리는 순간 하나씩 멈춰 서서 기다렸음(지하 1층 전체 보기 10초)
// 묻는 사이 three 가 되비침 그림(환경)을 처음 굽는 일이 있음: 그 안쪽 그리기는 진짜로 다 함. 안 그러면 빈 그림이 구워져 바닥이 어두워짐(12/29)
let clear46=null,update46=null
function truly(fn,nested=raw46){
 if(!raw46)return fn()
 const at=R.attributes26,u=at.update,k=R.clear,d=R.renderBufferDirect
 at.update=update46;R.clear=clear46;R.renderBufferDirect=nested
 try{return fn()}finally{at.update=u;R.clear=k;R.renderBufferDirect=d}
}
const within46=function(...v){R.__ask=0;try{raw46.apply(R,v)}finally{R.__ask=2}}
function ask(c,s,g,m,o,q){
 R.__ask=2;R.__asked=null
 try{truly(()=>raw46.call(R,c,s,g,m,o,q),within46)}finally{R.__ask=0}
 return R.__asked
}
const linkedOnes=new WeakSet()
function ready46(p){
 if(!p?.program||linkedOnes.has(p))return true
 const gl=R.getContext(),ext=gl.getExtension('KHR_parallel_shader_compile')
 if(ext&&gl.getProgramParameter(p.program,ext.COMPLETION_STATUS_KHR)===false){G.Link46?.want(p.program);return false}
 linkedOnes.add(p);return true
}
// 첫 그리기를 나누는 동안 화면 대신 그리는 한 점짜리 판. 화면(캔버스)에 한 점이라도 그리면 크롬이 앞 그림을 비워 온통 빈 화면이 몇 초 보였음(12/29 지하 1층 흰 화면)
let side46=null
function aside(){
 const gl=R.getContext(),st=R.state,bind=st.bindFramebuffer,bufs=st.drawBuffers
 if(!side46){
  side46=gl.createFramebuffer()
  const c=gl.createRenderbuffer(),d=gl.createRenderbuffer()
  gl.bindRenderbuffer(36161,c);gl.renderbufferStorage(36161,32856,4,4);gl.bindRenderbuffer(36161,d);gl.renderbufferStorage(36161,35056,4,4);gl.bindRenderbuffer(36161,null)
  bind.call(st,36160,side46);gl.framebufferRenderbuffer(36160,36064,36161,c);gl.framebufferRenderbuffer(36160,33306,36161,d)
 }
 st.bindFramebuffer=(t,f)=>bind.call(st,t,f||side46)
 st.drawBuffers=(t,f)=>{if(f)bufs.call(st,t,f)}
 st.bindFramebuffer(36160,null)
 return ()=>{st.bindFramebuffer=bind;st.drawBuffers=bufs}
}
function hook(){
 if(raw46)return
 raw46=R.renderBufferDirect
 clear46=R.clear;update46=R.attributes26.update
 R.clear=function(...v){if(mute46&&!R.getRenderTarget())return;clear46.apply(R,v)}
 R.renderBufferDirect=function(c,s,g,m,o,q){if(mute46&&!R.getRenderTarget())return;skip48=false;raw46.call(this,c,s,g,m,o,q);if(!skip48&&m.isShaderMaterial&&g.isInstancedBufferGeometry){let k=seen48.get(o);if(!k)seen48.set(o,k={});k[kind48()]=performance.now()}const p=R.properties.get(m).currentProgram;if(p&&!known.has(p))known.add(p);if(!drawn.has(g))drawn.add(g);if(!drawn.has(m))drawn.add(m);if(o&&!drawn.has(o)&&p)drawn.add(o)}
}
// gpu47: 그래픽카드에 일을 쉬지 않고 이어 주는 세 가지(미리 만든 셰이더 shade47 · 목록 되풀이 replay · 기다림 줄이기 tock).
// 진짜 윈도우 그래픽카드(RTX 2060)에서 층을 10번 옮겨도 끊김이 없어 기본으로 켬(12/30). 끄기 &gpu47=0
const swift47=!/[?&]gpu47=0(&|$)/.test(location.search)
async function settle(my,max=20000){/* 그래픽카드가 여기까지 끝낼 때까지 */
 const gl=R.getContext(),f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0),t=performance.now()
 gl.flush()
 while(f){
  G.R6Health?.pulse?.();await tock()
  if(my!==token||lost())return false
  if(gl.getSyncParameter(f,gl.SYNC_STATUS)===gl.SIGNALED||performance.now()-t>max)break
 }
 if(f)gl.deleteSync(f)
 return true
}
// 다음 일감까지만 비킴(다음 화면 장까지 안 기다림). 그래픽카드가 끝냈나를 자주 물어봄: 전에는 물을 때마다 한 장(17 ms)씩 쉬어 층마다 0.3~0.8초를 그냥 보냈음(12/29)
const door47=G.MessageChannel?new MessageChannel():null,wake47=[];let shown47=0
if(door47)door47.port1.onmessage=()=>wake47.shift()?.()
function tock(){
 const t=performance.now()
 if(!swift47||!door47||t-shown47>50){return boot.frame().then(()=>{shown47=performance.now()})}/* 0.05초마다 한 번은 화면에 자리를 내줌 */
 return new Promise(ok=>{wake47.push(ok);door47.port2.postMessage(0)})
}
const dot=G.THREE?new G.THREE.Vector4(0,0,1,1):null
const heavy=(g,o)=>(g.index?g.index.count:g.attributes.position?.count||0)/3*(o.isInstancedMesh?o.count:Number.isFinite(g.instanceCount)?g.instanceCount:1)
// look 이 적어 둔 그리기 목록에서 처음 그리는 것만 몇 개씩 한 점으로 그려 봄(12/29). 전에는 몇 개 그릴 때마다 장면 전체(사람·문·가림 셈까지)를 다시 돌려 1층은 여덟 번 = 1.5초였음.
// 나누는 크기·기다림은 아래 firsts 와 같음. 목록에 없던 것은 firsts 가 뒤이어 한 번 돌며 마저 함
const slow46=(ms,who)=>ms<150?[]:[who.slice(0,24).map(([m,o,p,news])=>(news?'새 ':'')+(m.name||o.name||'?').slice(0,24)+'/'+m.type.replace('Material','')+'/'+p.cacheKey.length+(o.isInstancedMesh?'/여럿':'')).join(', ')]/* 오래 걸린 차례에 무엇을 그렸나 */
async function replay(list,my,row,tried){
 if(!swift47||!R.replay26||/[?&]replay47=0(&|$)/.test(location.search))return
 let many=2,rest=list.filter(r=>r.s&&r.st)/* 그림자 재료는 한 벌을 돌려 쓰므로 뺌 */
 const at=R.attributes26,up=at.update,need1=a=>{const q=own(a);return !!q&&!at.get(q)},t0=performance.now()
 for(let turn=0;rest.length&&turn<400;turn++){
  const wait=new Set(),next=[],t=performance.now(),draw=R.renderBufferDirect,was=R.getRenderTarget(),back=aside()
  let n=0,odd=0,tris=0,mb=0,over=false,i=0;const who=[]
  at.update=(a,type)=>{if(need1(a))up(a,type)}
  try{
   while(i<rest.length&&!over){
    const f=rest[i]
    R.setRenderTarget(f.rt);R.state.scissor(dot);R.state.setScissorTest(true)
    R.replay26.run(f.st,f.planes,f.local,f.c,()=>{
     for(;i<rest.length;i++){
      const r=rest[i];if(r.st!==f.st||r.rt!==f.rt||r.c!==f.c)break
      const {c,s,g,m,o,q}=r,side=m.side;if(side!==r.side){m.side=r.side;m.needsUpdate=true}
      try{
       const p=ask(c,s,g,m,o,q);if(!p)continue
       const news=!known.has(p)&&!tried.has(p)&&!G.Shade47?.ready(p.program)
       if(!news&&drawn.has(g)&&drawn.has(m))continue
       if(!ready46(p)){wait.add(p);next.push(r);continue}
       const T=heavy(g,o),B=drawn.has(g)?0:geoSize(g)
       if(news&&n>=many||odd>=200||n+odd&&(tris+T>(n||news?4e5:1e6)||mb+B>24e6)){over=true;break}
       tris+=T;mb+=B;if(news)n++;else odd++;who.push([m,o,p,news])
       tried.add(p);draw.call(R,c,s,g,m,o,q)
      }finally{if(m.side!==side){m.side=side;m.needsUpdate=true}}
     }
    })
   }
  }finally{at.update=up;R.state.setScissorTest(false);back();R.setRenderTarget(was)}
  rest=next.concat(rest.slice(i));row.n+=n;row.odd=(row.odd||0)+odd;row.turns++
  if(n||odd){
   const c=performance.now()-t;if(!await settle(my))return
   const ms=performance.now()-t;row.longest=Math.max(row.longest,Math.round(ms));row.list.push(['되풀이',n,odd,Math.round(tris/1e3),Math.round(mb/1e6),Math.round(c),Math.round(ms),...slow46(ms,who)]);if(n)many=ms<120?Math.min(32,many*2):ms>500?Math.max(1,many>>1):many
  }
  if(wait.size&&!over){
   const all=[...wait];row.wait=Math.max(row.wait||0,all.length)
   do{G.R6Health?.pulse?.();R.getContext().flush();await boot.frame();if(my!==token||lost())return}while(!all.some(ready46)&&performance.now()-t0<30000)
   if(performance.now()-t0>=30000)return
  }
 }
}
async function firsts(run,again,my,list){
 if(!firstOn)return
 hook()
 const t0=performance.now(),row=stats.first={n:0,turns:0,longest:0,ms:0,list:[]/* 한 번마다 [길, 새 셰이더, 새 모양, 천 세모, MB, 화면 일꾼 ms, 카드까지 ms] */}
 const tried=new Set()/* 두 번 하지 않게 */
 if(list)await replay(list,my,row,tried)
 if(my!==token||lost())return
 // 장면을 한 번 더 돌아 남은 것(두 번째 돌 때만 그려지는 것·그림자)을 챙김. 새것이 없으면 한 번으로 끝남
 // 사람 자리 등 장마다 고치는 자료는 이 동안 다시 올리지 않음(열다섯 번 되풀이하며 같은 것을 백 MB 넘게 밀어 넣던 것: 12/29 1층 들어간 직후 끊김). 마지막 진짜 그리기 때 한 번만 올라감
 const at=R.attributes26,up=at.update,need1=a=>{const q=own(a);return !!q&&!at.get(q)}
 let many=2
 for(let turn=0;turn<300;turn++){
  const draw=R.renderBufferDirect,clear=R.clear,shadow=R.shadowMap.needsUpdate,t=performance.now(),wait=new Set()
  let n=0,left=0,inner=false,tris=0,odd=0,mb=0;const who=[]
  at.update=(a,type)=>{if(inner||need1(a))up(a,type)}
  R.clear=function(...v){if(inner)clear.apply(R,v)}
  R.renderBufferDirect=function(c,s,g,m,o,q){
   // 물건 하나를 처음 그릴 때 three 가 그 안에서 따로 그리는 것(되비침 그림 굽기)은 온전히 다 그림. 안 그러면 반만 구워져 바닥이 어두워짐
   if(inner)return draw.call(R,c,s,g,m,o,q)
   const p=ask(c,s,g,m,o,q)
   if(!p)return
   // 셰이더는 아는 것이라도 처음 그리는 모양·재료는 그래픽카드가 자료를 옮기고 고쳐 담느라 오래 걸림: 이것도 한 점으로 나누어 먼저 그림
   const news=!known.has(p)&&!tried.has(p)&&!G.Shade47?.ready(p.program)/* 미리 만들어 한 번 그려 본 것은 새것이 아님 */
   if(!news&&drawn.has(g)&&drawn.has(m))return
   if(!ready46(p)){wait.add(p);return}/* 아직 만드는 중: 다음 차례에 */
   const T=heavy(g,o),B=drawn.has(g)?0:geoSize(g)
   if(news&&n>=many||odd>=200||n+odd&&(tris+T>(n||news?4e5:1e6)||mb+B>24e6)){left++;return}/* 한 번에 세모 40만(새 셰이더가 없으면 100만)·24 MB 까지 */
   tris+=T;mb+=B
   if(news)n++;else odd++;who.push([m,o,p,news])
   tried.add(p);R.state.scissor(dot);R.state.setScissorTest(true)
   inner=true;try{draw.call(R,c,s,g,m,o,q)}finally{inner=false}
  }
  const back=aside()
  try{run()}finally{at.update=up;R.renderBufferDirect=draw;R.clear=clear;R.shadowMap.needsUpdate=shadow;R.state.setScissorTest(false);back();R.setRenderTarget(null);again?.()}
  row.n+=n;row.odd=(row.odd||0)+odd;row.turns++
  if(!n&&!odd&&!wait.size)break
  if(n||odd){
   const c=performance.now()-t;if(!await settle(my))return
   const ms=performance.now()-t;row.longest=Math.max(row.longest,Math.round(ms));row.list.push(['장면',n,odd,Math.round(tris/1e3),Math.round(mb/1e6),Math.round(c),Math.round(ms),...slow46(ms,who)])
   if(n)many=ms<120?Math.min(32,many*2):ms>500?Math.max(1,many>>1):many
  }
  if(wait.size&&!left){// 다 될 때까지(또는 0.4초마다 된 것부터) 화면을 붙잡지 않고 기다림
   const all=[...wait];let ok=0
   do{
    G.R6Health?.pulse?.();R.getContext().flush();await boot.frame()
    if(my!==token||lost())return
    ok=all.filter(ready46).length
   }while(ok<all.length&&!(ok&&performance.now()-t>400)&&performance.now()-t0<30000)
   row.wait=Math.max(row.wait||0,all.length)
   if(!ok)break
  }else if(!left&&!wait.size)break
 }
 row.ms=Math.round(performance.now()-t0)
}
// run = 바로 뒤에 할 진짜 그리기와 같은 함수. again = 세느라 써 버린 '한 번만' 표시를 되돌리는 함수(되살린 뒤와 같은 길)
async function prepare(run,again){
 if(!on||lost())return
 const my=++token,t=performance.now(),at=here46()
 let done
 const p=busy=new Promise(ok=>{done=ok})
 try{
  if(fence46){R.getContext().deleteSync(fence46.f);fence46=null}/* 앞 화면 몫의 기다림은 새 장면과 상관없음 */
  G.boot.event('gpu-look');const need=look(run,false);again?.()
  fitAll(need.scenes);queue46.length=0;lastPx=0
  let waited=0;const seen=performance.now()-t,freed=trim(need),sent=(await rest46(my),waited=performance.now()-t,await send(need,my))
  G.boot.event('gpu-sent');await linked(my);G.boot.event('gpu-linked')
  if(my===token&&!lost())await firsts(run,again,my,need.list)
  need.list=null;G.boot.event('gpu-firsts')
  // 연 자리에서 곧바로 전체 보기로 넘어가도 문이 돌게(전에는 비어 있어 문을 건너뛰고 한 장에 몰려 6~9초 멈춤·끊김: 도안팀 21번)
  if(my===token)seen46=at
  stats.passes++;stats.last={look:Math.round(seen),later:Math.round(waited),rest:stats.rest,ms:Math.round(performance.now()-t),freed:Math.round(freed/1e6),sent:Math.round(sent/1e6)}
 }catch(e){console.warn('[gpu46] 한 번에 올림',e)}
 finally{guard46=2;if(busy===p)busy=null;done()}
}
// 확대·이동으로 새로 보일 것이 많을 때(12/28): 배율이 1.25배 바뀌거나 화면 1/3 넘게 옮긴 장에만 '무엇을 그릴지' 를 먼저 세어,
// 올릴 것이 8 MB 넘거나 덜 된 셰이더가 있으면 앞 화면을 그대로 둔 채 여러 장에 나누어 올리고 다 되면 그림(한 장에 몰려 그래픽카드가 멈추지 않게).
// 물건·선명함은 그대로. 쓰던 것을 내리지는 않음(되돌아가면 또 올려야 하므로). 끄기 &gate46=0. true = 이번 장은 그리지 말 것
const gateOn=on&&new URLSearchParams(location.search).get('gate46')!=='0'
let seen46=null
const here46=()=>({px:G.Mesh45.px(size),x:target.x,z:target.z,scene:(lower?activeKey:'OUT')+'/'+day})
function ahead(run,again){
 if(!gateOn||busy||lost())return false
 const now=here46(),q=seen46,{px,scene}=now
 if(!q&&G.Open45?.active&&!G.Open45.painted)return false
 if(q&&q.scene===scene&&px<q.px*1.25&&px>q.px*.8&&Math.hypot(target.x-q.x,target.z-q.z)<size*.35)return false
 seen46=now/* 층을 막 연 첫 장은 prepare 가 '여기까지 봤다' 를 적어 둠. 적힌 것이 없으면(하던 일이 끊김) 늘 세어 봄 */
 G.Prelink26?.arm(1500)
 const t=performance.now(),need=look(run);again?.()
 let bytes=0
 for(const [tex,o] of missing(need))bytes+=tex?texSize(o):Object.getOwnPropertyDescriptor(own(o),'array')?.value?.byteLength||0/* 접어 둔 것은 펴지 않음 */
 const gl=R.getContext(),ext=gl.getExtension('KHR_parallel_shader_compile'),wait=firstOn?[...need.news].filter(p=>!ready46(p)).length:ext?R.info.programs.filter(p=>p.program&&gl.getProgramParameter(p.program,ext.COMPLETION_STATUS_KHR)===false).length:0
 const news=need.news.size
 const row=stats.gate={새셰이더:news,look:Math.round(performance.now()-t),mb:Math.round(bytes/1e6),wait,ms:0};stats.gates=(stats.gates||0)+1
 if(bytes<8e6&&!wait&&!news&&!later.size)return false
 const my=++token;let done
 const p=busy=new Promise(ok=>{done=ok});stats.held=(stats.held||0)+1
 ;(async()=>{try{await rest46(my);await send(need,my);await linked(my,20000);if(my===token&&!lost())await firsts(run,again,my,need.list);need.list=null}catch(e){console.warn('[gpu46] 확대',e)}finally{row.ms=Math.round(performance.now()-t);guard46=2;if(busy===p)busy=null;dirty=true;done()}})()
 return true
}
// 가만히 보는 중에 처음 나타난 물건(옷 갈아입은 사람 등)의 셰이더가 아직 안 됐으면, 화면 전체를 멈추는 대신 그 물건만 몇 장 늦게 그림(12/29).
// 한 번이라도 그려진 재료·층을 처음 여는 그림·한 장짜리 후처리는 빼고, 3초 넘게 걸리면 예전처럼 기다려 그림
const over46=(p,t,at)=>{const s=G.Link46?G.Link46.sent(p.program):1;return !!s&&t-Math.max(s,at)>LATE}/* 낸 뒤로 센 시간(줄 서 있던 동안은 안 셈) */
const pend46=new Map(),LATE=/[?&]t46=[^&]*late/.test(location.search)?60000:3000/* 이만큼 지나면 기다려 그림 */
let came46=false/* 이번 장에 새 셰이더를 하나 그렸나 */
// 이미 보이던 물건이 다른 셰이더로 바뀌어야 할 때(등이 하나 늘거나 줄 때·바깥 보도에도 같은 사람이 나올 때): 빼면 깜박이므로,
// 이번 장을 화면에 내보내지 않고 앞 화면을 둔 채 셰이더가 될 때까지(3초까지) 기다렸다 다시 그림(12/29 지하 1층 들어간 6~15초 뒤 2.5초 멈춤)
const hold46=new Map();let waited46=new WeakSet(),mute46=false
const held46=[];stats.waits=held46/* 화면을 붙든 일 스무 번까지: 까닭·ms·무엇 */
let hold0=0,name46=''
const log46=(why,t0,what)=>{const ms=Math.round(performance.now()-t0);if(ms<100)return;held46.push({why,ms,at:Math.round(performance.now()),what});if(held46.length>20)held46.shift()}
function keep46(p,o,scene){
 if(ready46(p)||waited46.has(p)||!R.getRenderTarget())return true/* 화면에 바로 그리는 중이면 예전처럼 */
 if(o&&people48(o))short48.add(p)
 if(!hold46.has(p)){if(!hold46.size){hold0=performance.now();name46=''}hold46.set(p,performance.now());stats.hold=(stats.hold||0)+1;name46+=(o?.name||o?.type||'?')+'/'+(o?.material?.name||p.name)+'/'+p.cacheKey.length+(G.Link46?.waits(p.program)?'/줄':'/만드는 중')+' · '}
 mute46=true/* 이번 장은 화면에 안 내보냄(hook 의 두 고리가 봄). 전에는 여기서 고리를 새로 끼웠다가 그리기가 끝난 뒤 되돌려, 그 사이 끼어 있던 떠난 층의 고리가 되살아나 층이 통째로 남았음(12/31) */
 return false
}
function holding(){
 if(!hold46.size)return false
 const t=performance.now()
 for(const [p,at] of hold46)if(!ready46(p)&&!(short48.has(p)?t-at>400:over46(p,t,at)))return true
 for(const p of hold46.keys())if(short48.has(p)&&!ready46(p))late48.add(p);else waited46.add(p)
 log46('셰이더',hold0,name46)
 hold46.clear();if(lower&&!loadingFloor)B5?.resize();dirty=true
 return false
}
// 사람 묶음(여럿을 한 번에 그리는 사람·옷·손에 든 것·발밑 그림자)은 거리와 층이 같은 재료를 씀. 거리에서 쓰던 셰이더가 있으면 '이미 보이던 것' 으로 잘못 알고,
// 층에 막 들어와 층 쪽 셰이더를 만드는 3초 동안 화면 전체를 붙들었음(12/31). 이 화면 꼴(색 담는 방식)로 방금까지 그리던 것이 아니면 그 묶음만 늦게 나오고 나머지는 계속 돎
const short48=new WeakSet(),late48=new WeakSet()
let skip48=false/* 이번 물건을 건너뛰었나 */
const seen48=new WeakMap(),kind48=()=>{const t=R.getRenderTarget();return t?t.texture.encoding:0}
// 방금까지 그리던 사람 묶음의 셰이더가 정말 바뀔 때는 0.4초까지만 화면을 붙들고(깜박임 막기), 그래도 안 되면 그 묶음만 늦게
const people48=o=>!!o.material?.isShaderMaterial&&!!o.geometry?.isInstancedBufferGeometry
const crowd46=(o,p)=>people48(o)&&(late48.has(p)||!(performance.now()-(seen48.get(o)?.[kind48()]||-1e9)<400))
const soft=(...v)=>{const ok=soft48(...v);if(!ok)skip48=true;return ok}
function soft48(p,scene,o,had){
 if(known.has(p)||G.Shade47?.ready(p.program)||!(scene?.children?.length>1)/* 장면 없이 그리면 three 가 children 없는 빈 장면을 넘김 → 지하 2~5층이 안 열렸음(12/30) */||!(o.isMesh||o.isPoints||o.isLine||o.isSprite))return true
 if(had&&!crowd46(o,p)&&(R.getRenderTarget()||drawn.has(o)))return keep46(p,o,scene)/* 화면에 바로 그리는 층(지하 1층)에서 아직 한 번도 안 보인 물건은 아래처럼 늦게 나타나게 */
 const t=performance.now(),at=pend46.get(p)
 if(ready46(p)){// 다 된 것도 처음 그리는 순간이 무거우므로 한 장에 하나만
  if(!came46||at!==undefined&&t-at>LATE){came46=true;return true}
  if(at===undefined)pend46.set(p,t)
  return false
 }
 if(at===undefined){pend46.set(p,t);stats.soft=(stats.soft||0)+1;if(crowd46(o,p)){stats.crowd=(stats.crowd||0)+1;held46.push({why:'사람만 늦게',ms:0,at:Math.round(t),what:(o.name||o.material.name)+(G.Link46?.waits(p.program)?'/줄':'')});if(held46.length>20)held46.shift()}return false}
 return crowd46(o,p)?false/* 사람 묶음은 다 될 때까지 기다렸다 나옴: 억지로 그리면 화면이 1.5초 멈췄음 */:over46(p,t,at)
}
function softly(go){
 if(!go){if(!mute46)shots++;mute46=false}
 if(go)came46=false
 R.soft46=go&&firstOn&&!busy?soft:null}
function softDone(){
 if(!pend46.size)return
 const t=performance.now()
 for(const [p,at] of pend46)if(!ready46(p)&&!over46(p,t,at))return
 for(const p of pend46.keys())if(known.has(p)||over46(p,t,pend46.get(p)+1000))pend46.delete(p)/* 아직 안 그린 것은 남겨 다음 장에 하나 더 */
 if(lower&&!loadingFloor)B5?.resize();dirty=true
}
// 다른 묶음이 '한 장에 다 하지 말고 나눠 달라' 고 맡긴 일(가까운 사람 얼굴·옷 그림 등): 한 장에 하나씩. 다시 맡기면 이어서 함
const later=new Set()
// 나누어 한 뒤의 첫 진짜 그리기 두 장은 앞 장을 카드가 끝낸 다음에만 그림(큐에 겹겹이 쌓여 윈도우가 그래픽을 껐다 켜던 것 막기). true = 이번 장은 쉼
let guard46=0,fence46=null
function queued(){
 if(lost()){guard46=0;fence46=null;hold46.clear();return false}
 if(holding())return true
 const gl=R.getContext()
 if(guard46&&!fence46){guard46--;fence46={f:gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0),t:performance.now()};gl.flush();return true}
 if(!fence46)return false
 if(fence46.f&&gl.getSyncParameter(fence46.f,gl.SYNC_STATUS)!==gl.SIGNALED&&performance.now()-fence46.t<8000)return true
 if(fence46.f)gl.deleteSync(fence46.f)
 log46('카드',fence46.t,'남은 '+guard46);fence46=null
 return false
}
// 화면이 다 그려져 멈춘 때까지 기다림(사진 찍는 검사용). 검사는 정해진 초 대신 이것을 기다릴 것
// 할 일이 없는 것만으로는 모자람: 느린 컴퓨터에서는 다음 장이 아직 안 그려져 앞 자리 그림이 찍혔음(12/29 ci/54). 새로 한 장을 그리고 카드가 끝낸 것까지 봄
let shots=0
async function calm(max=60000){
 const t=performance.now(),raf=()=>new Promise(ok=>{const id=setTimeout(ok,8000);requestAnimationFrame(()=>{clearTimeout(id);ok(1)})})
 let still=0,base=-1,seen=0
 while(performance.now()-t<max){
  if(!await raf())continue/* 화면이 안 돌고 있음 */
  if(busy||G.Link46?.busy||pend46.size||hold46.size||fence46||guard46||loadingFloor||G.R6Health?.lost){still=0;base=-1;continue}
  if(base<0){base=shots;seen=0;dirty=true;continue}
  if(shots===base)continue
  if(!seen){seen=1;const gl=R.getContext(),f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();while(f&&!gl.isContextLost()&&gl.getSyncParameter(f,gl.SYNC_STATUS)!==gl.SIGNALED&&performance.now()-t<max)await raf();gl.deleteSync(f)}
  if(++still>=3)return true
 }
 return false
}
// 곧 볼 자리의 셰이더를 쉬는 틈에 미리 걸어 둠(그리지도 기다리지도 않음): 지하 1층은 좁게 열리고 넓히는 순간 40여 개를 새로 만들며 10초 멈췄음
function scout(run,again){
 if(!gateOn||busy||lost()||loadingFloor)return false
 G.Prelink26?.arm(1500)
 const t=performance.now()
 try{look(run)}finally{later.clear();again?.()}
 stats.scout={ms:Math.round(performance.now()-t),programs:R.info.programs.length}
 return true
}
async function rest46(my){
 for(let i=0;later.size&&i<200;i++){
  G.R6Health?.pulse?.();await boot.frame()
  if(my!==token||lost())return
  const fn=later.values().next().value;later.delete(fn);G.GPU46.dry=true
  try{fn()}finally{G.GPU46.dry=false}
  R.getContext().flush()
 }
}
// 다른 일이 끼어들면 나누어 올리기를 그만둠(남은 것은 그릴 때 올라감)
function cancel(){token++;busy=null;seen46=null}
function total(){
 let n=0
 const seen=new Set()
 for(const g of live(N.geo))for(const a of [g.index,...Object.values(g.attributes)]){const q=own(a);if(q&&!seen.has(q)){seen.add(q);n+=attrSize(q)}}
 for(const t of live(N.tex))if(!seen.has(t)){seen.add(t);if(R.properties.get(t).__webglTexture)n+=texSize(t)}
 return n
}
// 때는 '화면을 새로 그린 장' 에서만 흐름: 가만히 있을 때는 안 움직이는 것을 저장해 둔 그림으로 보여 주므로, 안 그렸다고 노는 것이 아님
let last=0
function stamp(now){N.t+=Math.min(100,Math.max(1,now-last));last=now}
// 그래픽이 끊겼다 되살아난 뒤: 카드에 있던 것은 모두 사라짐
function reset(){known=new WeakSet();drawn=new WeakSet();if(raw46)update46=R.attributes26.update/* 되살아나면 three 가 장부를 새로 만듦 */;side46=null;pend46.clear();hold46.clear();waited46=new WeakSet();N.geo.clear();N.tex.clear();fitted.clear();fb=null;job=null;queue46.length=0;seen46=null;guard46=0;fence46=null}
// 한도를 넘었을 때만: 화면이 움직인 1.5초(적어도 15장) 동안 안 그린 것을 오래된 것부터
const IDLE=1500
function sweep(real){
 softDone()
 if(on)tend(real)/* 가만히 있어도: 재료가 다 준비된 뒤 남는 단 버리기, 다가간 그림 올리기 */
 const now=N.t
 if(!on||busy||now-looked<2000)return
 looked=now
 let n=total();stats.now=Math.round(n/1e6)
 if(n<=LIMIT)return
 stats.sweeps++
 const keep=new Set(),old=[],seen=new Set()
 for(const g of live(N.geo)){
  if(seen.has(g))continue;seen.add(g)
  if(now-(g.at26||0)<IDLE){if(g.index)keep.add(g.index);for(const k in g.attributes)keep.add(own(g.attributes[k]))}else old.push([g.at26||0,g])
 }
 for(const t of live(N.tex))if(!seen.has(t)){seen.add(t);if(now-(t.at26||0)>=IDLE&&R.properties.get(t).__webglTexture)old.push([t.at26||0,t])}
 old.sort((a,b)=>a[0]-b[0])
 for(const [,o] of old){
  if(n<=LIMIT*.9)break
  const s=o.isTexture?canTex(o)?dropTex(o):0:can(o)?dropGeo(o,keep):0
  n-=s;stats.freed+=s
 }
 stats.now=Math.round(n/1e6)
}
if(G.Link46)G.Link46.idle=()=>{if(lost())return;if(lower&&!loadingFloor)B5?.resize();dirty=true}/* 미뤄 둔 그림을 마저 올리게 한 번 새로 그림 */
G.GPU46={get shots(){return shots},on,stats,queued,softly,truly,calm,scout,later,dry:false,bit,put,prepare,ahead,cancel,sweep,stamp,reset,fit,limit46,best46,get users(){return users},get waiting(){return !!(job||queue46.length)},total,look,get busy(){return busy}}
})(globalThis)
