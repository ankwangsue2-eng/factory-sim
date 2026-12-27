if(new URLSearchParams(location.search).has('memory36test')&&document.readyState==='loading'&&typeof WeakRef!=='undefined'){
 document.write('<script src="memory36-audit.js?v=36.1"><\/script>')
}
/* AN'S memory36 • ci/22 • Three r147. ?memory36=0 keeps the unmodified path.
   No changes to visibility, camera, materials, mipmaps, simulation or mesh levels. */
;(()=>{
 'use strict'
 const G=window
 if(new URLSearchParams(location.search).get('memory36')==='0'||G.Memory36||G.THREE?.REVISION!=='147')return
 let renderer,T,underground=false,scene='OUT',epoch=0
 const stats={parked:0,geometry:0,stashed:0,attributes:0,reopened:0,duplicates:0,carChunks:0,strings:0}
 const breath=()=>new Promise(done=>{G.R6Health?.pulse?.();setTimeout(done,0)})
 function eachMap(o,fn){
  for(const m of [].concat(o.material||[])){
   for(const t of Object.values(m))if(t?.isTexture)fn(t)
   for(const u of Object.values(m.uniforms||{}))if(u?.value?.isTexture)fn(u.value)
  }
 }
 // r147 shares a native texture by Source and sampler settings. Never combine
 // live canvases, targets or videos. Match the entire encoded URL, not a hash.
 const pictures=new Map(),scanned=new WeakSet()
 function share(t){
  if(!renderer||!G.WeakRef||!t?.isTexture||scanned.has(t)||t.isRenderTargetTexture||t.isVideoTexture||t.isDataTexture||t.isCanvasTexture||t.onUpdate||t.mipmaps?.length)return
  const im=t.image
  if(!(im instanceof HTMLImageElement)||!im.complete||!im.naturalWidth||!t.version||renderer.properties.get(t).__webglTexture)return
  const src=im.currentSrc||im.src
  if(!src||!src.startsWith('data:image/')&&!(src.startsWith(location.origin+'/')&&/\/(packs|tone)\//.test(src)))return
  scanned.add(t)
  const key=[src.length,src.slice(-52),im.naturalWidth,im.naturalHeight,t.format,t.type,t.encoding,t.flipY,t.premultiplyAlpha,t.unpackAlignment,t.wrapS,t.wrapT,t.minFilter,t.magFilter,t.anisotropy,t.generateMipmaps,t.internalFormat].join('/')
  const a=pictures.get(key)?.deref()
  if(a&&a!==t.source&&(a.data?.currentSrc||a.data?.src)===src&&a.data?.complete&&a.version===t.source.version){
   t.source=a;stats.duplicates++
  }else pictures.set(key,new WeakRef(t.source))
 }
 function inspect(node){node?.traverse?.(o=>{if(o.material)eachMap(o,share)})}
 function park(nodes,imagesOnly=false){
  const geo=new Set(),tex=new Set(),inst=new Set()
  for(const root of nodes)root?.traverse?.(o=>{
   if(!imagesOnly){
    if(o.isInstancedMesh)inst.add(o)
    if(o.geometry)geo.add(o.geometry)
   }
   eachMap(o,t=>{
    if(!t.isDepthTexture&&!t.isRenderTargetTexture&&!t.isVideoTexture&&t.image?.width&&t.version&&renderer.properties.get(t).__webglTexture)tex.add(t)
   })
  })
  for(const t of tex){t.dispose();stats.parked++}
  for(const g of geo){
   const a=g.attributes.position
   // Preserve geometry with application-owned disposal hooks.
   if(a&&renderer.attributes26?.get(a)&&!(g._listeners?.dispose?.length>1)){
    g.dispose();stats.geometry++
   }
  }
  for(const o of inst)if(o._listeners?.dispose?.length===1&&renderer.attributes26?.get(o.instanceMatrix))o.dispose()
 }
 // Discard the GPU copy only. Retain the exact cut, signs, canvas and model
 // used through glass. r147 restores the same source on the next visible draw.
 function interior(levels,world){
  for(const l of levels.values()){
   const visible=world.visible&&l.grp.visible
   const live=visible&&(l.real?.visible||l.near?.visible)
   if(!live&&l.memo36){park([l.real,l.near,l.floor]);l.memo36=false}
   if(live)l.memo36=true
   if(l.near?.isMesh&&l.real?.isMesh&&!l.real.visible&&l.hidden36!==l.real){
    park([l.real]);l.hidden36=l.real
   }
  }
 }
 // On a very slow device the ordinary 4s settle can time out with the old
 // room still creating buffers. Avoid overlapping that work with the next build.
 async function finishPeople(){
  const p=G.People6?.live
  if(!p||p.on||!p.loaded||!p.api?.ready)return
  return waitFor(Promise.all([p.loaded,p.api.ready]),20000)
 }
 async function waitFor(task,ms){
  let timer
  const pulse=setInterval(()=>G.R6Health?.pulse?.(),1000)
  try{
   await Promise.race([Promise.resolve(task).catch(()=>null),
    new Promise(done=>{timer=setTimeout(done,ms)})])
  }finally{clearTimeout(timer);clearInterval(pulse)}
 }
 function init(r,t){renderer=r;T=t}
 function opened(key){
  scene=key
  const C=G.B5?.C
  saveCPU(key==='OUT'?[S]:[C?.scene,G.Unit21?.scene])
 }
 async function enter(key){
  epoch++
  const street=scene==='OUT'
  scene=key
  if(key!=='B1'&&key!=='B2'&&key!=='1F')food=null
  for(const [k,v] of pictures)if(!v.deref())pictures.delete(k)
  const low=/^B/.test(key)
  if(key!=='OUT'){
   programs26.sweep()/* 12/27 빠름공통: 모두 버리면 옆 층으로 갈 때 셰이더 60여 개를 다시 만듦(11F→12F 17개 → 62개). 보관 규칙(쉬는 것 48개까지·두 번 옮기면 버림)대로만 버림 */
   // createCinema explicitly disables the exterior shadow pass. Its main
   // colour/depth target is still used by the window prepass. Keep that one.
   if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
   if(street&&!low){
    park([S,D,G.CINEMA?.street?.scene,G.CINEMA?.deck?.scene],true)
    renderer.getContext().flush()
   }
  }else if(!street){renderer.shadowMap.needsUpdate=true;dirty=true}
  if(low&&!underground){
   park([S,D,G.CINEMA?.street?.scene,G.CINEMA?.deck?.scene])
   rt?.dispose();output?.dispose()
   renderer.renderLists.dispose();renderer.getContext().flush()
   underground=true
   await breath()
  }else if(!low&&underground){
   underground=false;allocateExterior();renderer.shadowMap.needsUpdate=true;dirty=true
  }
 }
 // Keep the bytes, not the JS source + base64 + decoded pixels. Parse before the
 // trusted pack is compiled so its closures cannot retain the original string.
 const blobs=new Map()
 let food=null
 function from64(text,type){
  const pieces=[]
  for(let i=0;i<text.length;i+=65536){
   const s=text.slice(i,i+65536)
   if(Uint8Array.fromBase64)pieces.push(Uint8Array.fromBase64(s))
   else{const a=atob(s),b=new Uint8Array(a.length);for(let j=0;j<a.length;j++)b[j]=a.charCodeAt(j);pieces.push(b)}
  }
  return new Blob(pieces,{type})
 }
 function url(blob){
  return new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=()=>no(f.error);f.readAsDataURL(blob)})
 }
 async function photo(blob){
  if(G.createImageBitmap)try{return await createImageBitmap(blob,{imageOrientation:'flipY',premultiplyAlpha:'none'})}catch{}
  const im=new Image();im.decoding='async';im.src=await url(blob);await im.decode();return im
 }
 // Detach substrings from the much larger HTTP payload in slicing engines.
 function detach(s){return new TextDecoder().decode(new TextEncoder().encode(s))}
 const art=new Map(),plans=new Map()
 // The generated plan files are JSON assignments. Only evict these exact
 // objects after the previous People6 room and its cinema view are detached.
 function readPlan(k,code){
  const m=/^people-(touch-)?(B[12]|[1-9]F|1[0-7]F)$/.exec(k)
  if(!m||typeof code!=='string')return false
  const id=m[2],slot=m[1]?'PEOPLE_TOUCH':'PEOPLE_FLOOR'
  const prefix='(window.'+slot+'||={})["'+id+'"]='
  const first=code.indexOf(prefix)
  if(first<0||!/^\s*(?:\/\*[^*]*\*\/\s*)?$/.test(code.slice(0,first)))return false
  let v
  try{v=JSON.parse(code.slice(first+prefix.length).trim().replace(/;$/,''))}catch{return false}
  if(v?.floor!==id)return false
  const map=G[slot]??={}
  map[id]=v;plans.set(k,{id,slot,v});return true
 }
 function retirePlan(k,active){
  const p=plans.get(k)
  if(!p||p.id===active)return false
  plans.delete(k)
  if(G[p.slot]?.[p.id]!==p.v)return false
  delete G[p.slot][p.id]
  return true
 }
 // Match the same cache ownership and retirement rules as source/readPlan.
 function accept45(k,q){
  if(q.type==='plan'){
   const {dest:slot,slot:id,value:v}=q
   ;(G[slot]??={})[id]=v;plans.set(k,{id,slot,v});return
  }
  if(q.type==='photos')blobs.set(k,q.value)
  else if(q.type==='sheet')art.set(k,q.value)
  else if(q.type==='food')food=q.value
  else throw Error('unexpected source '+k)
  stats.strings+=q.size
 }
 function source(k,raw){
  if(k.startsWith('r19-')&&G.Memory36.artEnabled&&raw.startsWith('R19Art.receive("'+k+'",')){
   const i=raw.lastIndexOf(',"data:image/'),j=raw.lastIndexOf('")'),sep=raw.indexOf(';base64,',i)
   if(i>0&&sep>i&&j>sep+8&&/^[A-Za-z0-9+\/=]+$/.test(raw.slice(sep+8,j))){
    art.set(k,from64(raw.slice(sep+8,j),raw.slice(i+7,sep)))
    stats.strings+=j-sep-8
    return detach(raw.slice(0,i+1)+'globalThis.Memory36.art('+JSON.stringify(k)+')'+raw.slice(j+1))
   }
  }
  if(k==='window26'){
   const marker='const originals=',i=raw.lastIndexOf(marker),j=raw.indexOf('\nreturn {fit,',i)
   if(i<0||j<0||!raw.includes('if(src instanceof Blob&&window.Memory36)'))return raw
   let data
   try{data=JSON.parse(raw.slice(i+marker.length,j))}catch{return raw}
   const pics={}
   for(const [key,s] of Object.entries(data)){
    if(!/^data:image\/(jpeg|webp|png);base64,/.test(s))return raw
    pics[key]=from64(s.slice(s.indexOf(',')+1),s.slice(5,s.indexOf(';')))
   }
   blobs.set(k,pics)
   stats.strings+=j-i
   return detach(raw.slice(0,i)+marker+"globalThis.Memory36.photos()"+raw.slice(j))
  }
  if(k==='market'){
   const marker=' const data=',i=raw.indexOf(marker),j=raw.indexOf('\n',i)
   if(i<0||j<0)return raw
   let d
   try{d=JSON.parse(raw.slice(i+marker.length,j).trim().replace(/;$/,''))}catch{return raw}
   if(!d.plates?.length||!d.floors||!raw.includes('raw instanceof Blob&&globalThis.Memory36'))return raw
   function pack(s){
    const b=from64(s,'image/jpeg')
    stats.strings+=s.length
    return b
   }
   if(typeof d.pack==='string'&&raw.includes('base64 instanceof Blob')){
    const old=d.pack
    d.pack=from64(old,'application/gzip')
    stats.strings+=old.length
   }
   d.plates=d.plates.map(pack)
   for(const k in d.floors)d.floors[k]=pack(d.floors[k])
   food=d
   return detach(raw.slice(0,i)+marker+'globalThis.Memory36.food()'+raw.slice(j))
  }
  return raw
 }
 async function series(a,fn){
  const out=[]
  if(G.Open45?.active){
   for(let i=0;i<a.length;i+=2)
    out.push(...await Promise.all(a.slice(i,i+2).map((v,j)=>fn(v,i+j))))
   return out
  }
  for(let j=0;j<a.length;j++){
   out.push(await fn(a[j],j))
   if(j%2===1)await breath()
  }
  return out
 }
 // Merge37 retains ci/25 groups, view masks, triangle counts and part order.
 async function garage(cars,gz,unpack,width,corner){
  let out=new Uint32Array(1341*width*2),end=0
  const fetchCar=c=>gz('near-'+c.key)
  // Keep unpacking in model order, with at most three bounded inflates in flight.
  const pending=[],width45=G.Open45?.active?3:1
  function start45(i){
   if(i>=cars.length)return
   const task=fetchCar(cars[i]);task.catch(()=>{});pending.push(task)
  }
  for(let i=0;i<width45;i++)start45(i)
  for(let i=0;i<cars.length;i++){
   const bytes=await pending.shift()
   start45(i+width45)
   const q=unpack(i,bytes)
   const begin=q.m0*corner*2
   end=begin+q.n*corner*2
   if(end>out.length){
    const larger=new Uint32Array(Math.ceil(end/(width*2))*width*2)
    larger.set(out);out=larger
   }
   out.set(q.out.subarray(0,end-begin),begin);q.out=null
   stats.carChunks++
   if(i%3===2)await breath()
  }
  const len=Math.ceil(end/(width*2))*width*2
  return out.length===len?out:out.slice(0,len)
 }
 // Lossless LZ blocks. Only immutable, whole, single-owner attributes qualify.
 // On context loss, raycast, or reuse the first array read restores exact bytes.
 // A WeakRef preserves identity if the builder still keeps the original view.
 const seen=new WeakSet()
 const limit=64*1024
 function compress(a){
  const b=new Uint8Array(a.buffer),l=b.length,n=Math.floor(l*.80),z=new Uint8Array(n+140)
  const h=new Int32Array(16384)
  let i=0,o=0,start=0
  function literal(){while(start<i){const m=Math.min(128,i-start);z[o++]=m-1;z.set(b.subarray(start,start+m),o);o+=m;start+=m}}
  while(i+4<=l){
   if(o>=n)return
   const key=Math.imul((b[i]|b[i+1]<<8|b[i+2]<<16|b[i+3]<<24),0x9e3779b1)>>>18
   let p=h[key]-1;h[key]=i+1
   if(p>=0&&i-p<=65535&&b[i]===b[p]&&b[i+1]===b[p+1]&&b[i+2]===b[p+2]&&b[i+3]===b[p+3]){
    literal()
    const dist=i-p,stop=Math.min(i+131,l),t=i
    i+=4;p+=4
    while(i<stop&&b[i]===b[p]){i++;p++}
    z[o++]=128+i-t-4;z[o++]=dist;z[o++]=dist>>8
    start=i
   }else{if(++i-start===128)literal()}
  }
  if(o>=n)return
  i=l;literal()
  return o<n?z.slice(0,o):null
 }
 function unpack(z,length,Type){
  const a=new Uint8Array(length)
  let k=0,j=0
  while(j<z.length){
   const code=z[j++]
   if(code<128){a.set(z.subarray(j,j+code+1),k);j+=code+1;k+=code+1}
   else{let p=k-(z[j]|z[j+1]<<8);j+=2;for(let end=k+code-124;k<end;)a[k++]=a[p++]}
  }
  if(k!==length)throw Error('memory36 vertex length')
  return new Type(a.buffer)
 }
 function property(o,r,z,n,Type){
  const set=value=>Object.defineProperty(o,'array',{value,configurable:true,writable:true,enumerable:true})
  Object.defineProperty(o,'array',{configurable:true,enumerable:true,set,get(){
   const value=r.deref()||unpack(z,n,Type)
   set(value);stats.reopened+=n-z.byteLength
   return value
  }})
 }
 function stash(a){
  if(!a||seen.has(a)||a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||a.usage!==T.StaticDrawUsage||a.version!==0||!renderer.attributes26?.get(a))return
  const d=Object.getOwnPropertyDescriptor(a,'array'),v=d?.value
  if(!d?.configurable||!d?.writable||!ArrayBuffer.isView(v)||v.byteLength<limit||v.byteLength!==v.buffer.byteLength||v.byteLength>5242880||!G.WeakRef)return
  seen.add(a)
  const z=compress(v)
  if(!z)return
  property(a,new WeakRef(v),z,v.byteLength,v.constructor)
  stats.stashed+=v.byteLength-z.byteLength;stats.attributes++
 }
 function idle(fn){
  if(G.requestIdleCallback)requestIdleCallback(fn,{timeout:450})
  else setTimeout(fn,18)
 }
 function saveCPU(nodes){
  if(!G.WeakRef)return
  const work=[]
  for(const root of nodes)root?.traverse?.(o=>{
   if(!o.geometry||o.isSkinnedMesh)return
   for(const k of ['position','normal','uv','color']){
    const a=o.geometry.attributes?.[k]
    if(a&&!seen.has(a)&&a.count>=5000)work.push(new WeakRef(a))
   }
  })
  const current=epoch
  function step(){
   if(current!==epoch||renderer.getContext().isContextLost())return
   const until=performance.now()+4
   while(work.length&&performance.now()<until){
    const a=work.pop().deref()
    if(a)stash(a)
   }
   if(work.length)idle(step)
  }
  if(work.length)idle(step)
 }
 function info(){return {...stats,scene,underground,plans:plans.size,pictures:pictures.size}}
 G.Memory36={accept45,init,enter,opened,finishPeople,waitFor,source,readPlan,retirePlan,art:k=>art.get(k),interior,share,inspect,garage,series,photo,url,photos:()=>blobs.get('window26'),food:()=>food,info}
})()
