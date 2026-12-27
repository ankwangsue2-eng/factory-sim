/* AN'S · crowdperf34 · THREE r147 / wardrobe34
   Immutable costume pages. Pose rows are independent of camera and draw order.
   No distance tiers. ANS_CROWDPERF34=false restores the ordinary wardrobe. */
;(function(G,W){
'use strict'
if(!W||W.version!==34)throw Error('옷장 34 먼저 로드')
if(G.ANS_Crowd34)return
const on=()=>G.ANS_CROWDPERF34!==false&&G.ANS_CROWDPERF34!==0
const K=Symbol('34')
function bind(e){
 if(!e?.batch||e[K])return e
 e[K]=true
 const batch=e.batch,paint=e.paint
 e.paint=function(renderer,camera,...other){
  const m=batch.perf34
  if(!m||!on())return paint.call(this,renderer,camera,...other)
  const prior=m.context,scene=e.scene,prev=scene?.onBeforeRender
  let restore
  m.context={renderer,camera}
  if(scene)scene.onBeforeRender=function(r,s,c,...rest){
   restore?.();restore=null
   prev?.call(this,r,s,c,...rest)
   restore=hands43(e,r,c,m.stats)
  }
  try{return paint.call(this,renderer,camera,...other)}
  finally{
   restore?.()
   m.restore?.()
   if(scene)scene.onBeforeRender=prev
   m.context=prior
  }
 }
 return e
}
// Keep complete triangles, even on the silhouette. Include all 24 posed joints,
// not just the pelvis: a seated or reaching person can extend into the frame.
function visibility43(o){
 const {T,uniforms34:U}=o,fr=new T.Frustum(),pv=new T.Matrix4()
 let m,planes
 function begin(ctx){
  const c=ctx?.camera
  planes=null
  if(!c?.projectionMatrix||!c.matrixWorldInverse||c.isArrayCamera||ctx.renderer.xr?.isPresenting)return
  m=U.bones.value.full31||U.bones.value.image?.data
  if(!m)return
  planes=fr.setFromProjectionMatrix(pv.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)).planes
 }
 function visible(row){
  if(!planes||m.length<(row+1)*288)return true
  let x=Infinity,y=x,z=x,X=-x,Y=X,Z=X
  const start=288*row
  for(let i=start;i<start+288;i+=12){
   const a=m[i+3],b=m[i+7],c=m[i+11]
   if(!Number.isFinite(a+b+c))return true
   x=Math.min(x,a);y=Math.min(y,b);z=Math.min(z,c)
   X=Math.max(X,a);Y=Math.max(Y,b);Z=Math.max(Z,c)
  }
  // Cuffs, toes, hair, bags, bent coat panels and shader offsets. If a rig
  // is not ready or is not a standard upright human, retain it.
  if(X-x+Y-y+Z-z<.2||X-x>3||Y-y>3||Z-z>3)return true
  for(const p of planes){
   const n=p.normal
   if(n.x*(n.x>0?X:x)+n.y*(n.y>0?Y:y)+n.z*(n.z>0?Z:z)+p.constant<-.66)return false
  }
  return true
 }
 return {begin,visible}
}
// createProps6 packs each 32-triangle chunk as 96 consecutive RGBA32UI pixels.
// Bound the actual signed positions, including the final padded triangle.
const handBounds43=new WeakMap(),handPass43=new WeakMap()
function handBox43(stock,c){
 let boxes=handBounds43.get(stock)
 if(!boxes)handBounds43.set(stock,boxes=[])
 if(boxes[c])return boxes[c]
 let x=32768,y=x,z=x,X=-32768,Y=X,Z=X
 for(let i=c*384,end=i+384;i<end;i+=4){
  const u=stock[i]<<16>>16,v=stock[i]>>16,w=stock[i+1]<<16>>16
  x=Math.min(x,u);X=Math.max(X,u);y=Math.min(y,v);Y=Math.max(Y,v);z=Math.min(z,w);Z=Math.max(Z,w)
 }
 return boxes[c]=[(x+X)/2,(y+Y)/2,(z+Z)/2,(X-x)/2,(Y-y)/2,(Z-z)/2]
}
function handVisible43(b,m,i,scale,planes){
 // Support of the box along each plane normal after the prop's own 3x4 transform.
 const x=b[0]*scale,y=b[1]*scale,z=b[2]*scale
 const X=m[i]*x+m[i+1]*y+m[i+2]*z+m[i+3],Y=m[i+4]*x+m[i+5]*y+m[i+6]*z+m[i+7],Z=m[i+8]*x+m[i+9]*y+m[i+10]*z+m[i+11]
 for(let k=0;k<6;k++){
  const p=planes[k],n=p.normal,d=n.x*X+n.y*Y+n.z*Z+p.constant
  if(d>=-.01)continue
  const a=Math.abs(n.x*m[i]+n.y*m[i+4]+n.z*m[i+8])
  const f=Math.abs(n.x*m[i+1]+n.y*m[i+5]+n.z*m[i+9])
  const h=Math.abs(n.x*m[i+2]+n.y*m[i+6]+n.z*m[i+10])
  if(d+.01+scale*(b[3]*a+b[4]*f+b[5]*h)<0)return false
 }
 return true
}
function hands43(e,renderer,camera,stats){
 const T=G.THREE
 if(!T||!camera?.projectionMatrix||camera.isArrayCamera||renderer.xr?.isPresenting)return
 const group=e.scene?.children?.find(g=>g.name==='AN’S • 손에 든 것')
 if(!group?.visible)return
 const undo=[]
 let planes,total=0,drawn=0
 for(const mesh of group.children){
  const g=mesh.geometry,a=g?.attributes?.aI,u=mesh.material?.uniforms
  if(!mesh.visible||!a?.isInstancedBufferAttribute||a.itemSize!==2||g.attributes.position?.count!==96)continue
  const stock=u?.stock?.value?.image,slots=u?.slot?.value?.image?.data,scale=u?.range?.value/32767
  if(stock?.width!==1920||!(stock.data instanceof Uint32Array)||!slots||!(scale>0))continue
  planes??=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).planes
  // Never overwrite the engine's aI: commit() compares its previous list against it.
  let view=handPass43.get(g)
  if(!view){
   view=new T.InstancedBufferGeometry()
   view.setAttribute('position',g.attributes.position)
   view.setAttribute('aI',new T.InstancedBufferAttribute(new Float32Array(a.array.length),2).setUsage(T.DynamicDrawUsage))
   handPass43.set(g,view)
   g.addEventListener('dispose',function release43(){
    g.removeEventListener('dispose',release43);handPass43.delete(g);view.dispose()
   })
  }
  const src=a.array,dst=view.attributes.aI,out=dst.array,n=g.instanceCount
  let j=0,low=Infinity,end=0
  for(let k=0;k<2*n;k+=2){
   const c=src[k],r=src[k+1],i=r*16
   if(c>=0&&(c+1)*384<=stock.data.length&&i>=0&&i+16<=slots.length&&
      !handVisible43(handBox43(stock.data,c),slots,i,scale,planes))continue
   if(out[j]!==c||out[j+1]!==r){out[j]=c;out[j+1]=r;low=Math.min(low,j);end=j+2}
   j+=2
  }
  if(end){dst.updateRange.offset=low;dst.updateRange.count=end-low;dst.needsUpdate=true}
  view.instanceCount=j/2
  total+=n;drawn+=view.instanceCount
  undo.push([mesh,g])
  mesh.geometry=view;mesh.visible=j!==0
 }
 if(stats){stats.handChunks=total;stats.handCulled=total-drawn}
 if(undo.length)return ()=>{for(const [mesh,g] of undo){mesh.geometry=g;mesh.visible=true}}
}
// Consecutive actor ranges are coalesced in their original order, even if
// successive people share the same profile. Reordering never touches the EBO.
const attributes=['aP','aD','aN','aC','aW','aM','aJ','aT','aS']
function vat(o){
 const {T,batch,meshData,customBlock,vs,fs,slot,uniforms34:U}=o
 const pages=new Set(),cache=new Map(),free=[],draws=[],seen=[],pending=[]
 const mem44=G.ANS_MEMORY39===true&&G.ANS_MEM44!==false
 // 실내·시간표·주차는 같은 옷장을 차례로 쓴다. 다른 경로의 장면은 건드리지 않는다.
 const channel44=()=>batch.stream37||'FLOOR'
 function leave44(channel){
  if(!mem44)return false
  let changed=false
  for(const page of pages)if(page.owner44===channel){drop(page);changed=true}
  if(changed){seen.length=pending.length=0;free.sort((a,b)=>b-a)}
  return changed
 }
 const max=Math.min(2048,Math.max(2*batch.cap,batch.cap+32))
 for(let i=max-1;i>=0;i--)free.push(i)
 const table=new Float32Array(4*max)
 const lookup=new T.DataTexture(table,max,1,T.RGBAFormat,T.FloatType)
 lookup.needsUpdate=true
 const mat=new T.ShaderMaterial({vertexShader:vs.replace(/RR=texelFetch\(rowT,.*?\.x;/,'RR=texelFetch(wardRow,ivec2(int(iR+.5),0),0).x;')
  .replace('attribute float iR;','uniform highp sampler2D wardRow;\nattribute float iR;'),
  fragmentShader:fs,uniforms:{...U,wardRow:{value:lookup}},defines:{PACK:1,NEAR:1,TWO:1},side:T.DoubleSide,toneMapped:false})
 function shape(p){
  let parts=p.맞춤?(W.fabric42||W.fabric)(p):[]
  if(!p.맞춤)for(const name of W.slots)if(p[name]?.parts?.length)parts.push(...p[name].parts)
  if(!parts.length)return {p,n:0,count:0}
  const t=customBlock(T,parts,slot),n=t.attributes.aP.count
  const parts45=t.userData.parts45
  const keys45=parts45?parts.map(b=>W.baked42?.rows[b.key42]?.[0]??-1):null
  return {p,n,tmp:t,parts45,keys45,ranges45:[],level45:0}
 }
 let tick=0,vertices=0,undo,gl,ext,canvas,invalid=false
 const empty=new T.BufferGeometry()
 function reset(event){
  // 실제 복구 이벤트라면 이전 GL 버퍼와 VAO는 이미 소실됐다.
  // 다른 캔버스로 넘기는 경우와 보통 퇴출에서는 계속 dispose한다.
  if(mem44&&event?.type==='webglcontextrestored')for(const page of pages)page.lost44=true
  invalid=true;gl=ext=null
 }
 function watch(renderer){
  const c=renderer?.domElement
  if(!c?.addEventListener||c===canvas)return
  if(canvas){canvas.removeEventListener('webglcontextrestored',reset);reset()}
  canvas=c;c.addEventListener('webglcontextrestored',reset)
 }
 // r147 caches type, byte stride and count at first upload. Retain a typed
 // empty view only. No closure holds the old backing store. Rebuild from the
 // wardrobe recipe on context restoration, never on a pose or camera change.
 function uploaded(){
  this.array=new this.array.constructor(0)
 }
 function check(renderer){
  watch(renderer)
  if(!invalid)return false
  invalid=false;hide()
  // Return a restored context to the original identity slot order.
  for(const page of pages)drop(page)
  free.length=0;for(let i=max-1;i>=0;i--)free.push(i)
  seen.length=pending.length=0
  return true
 }
 function drop(page){
  for(const a of page.list){
   const list=cache.get(a.p)
   list[a.copy]=null
   if(!list.some(Boolean))cache.delete(a.p)
   free.push(a.id)
  }
  for(const d of draws)if(d.page?.owner===page){d.page=null;d.mesh.geometry=empty}
  vertices-=page.n
  pages.delete(page)
  if(page.lost44)return
  for(const v of page.views)v.g.dispose()
  if(!page.views.length)page.g.dispose()
 }
 function pack(n,stats){
  const g=meshData(T,n,0)
  g.setAttribute('iR',new T.BufferAttribute(new Uint16Array(n),1))
  g.setAttribute('position',g.attributes.aP)
  g.boundingSphere=new T.Sphere(new T.Vector3(),Infinity)
  for(const id of [...attributes,'iR'])g.attributes[id].onUpload(uploaded)
  const page={g,n,views:[],wait:[],list:pending.slice(),last:tick,owner44:channel44()}
  // GPU에만 있는 자료가 외부에서 폐기되면 명세로 다시 만든다.
  if(mem44)g.addEventListener('dispose',()=>{if(pages.has(page))reset()})
  pages.add(page);vertices+=n
  let v=0
  for(const a of pending){
   const t=a.tmp
   a.v=v;a.page=page;a.id=free.pop()
   for(const name of attributes){
    const att=g.attributes[name]
    att.array.set(t.attributes[name].array,v*att.itemSize)
   }
   g.attributes.iR.array.fill(a.id,v,v+a.n)
   v+=a.n
  }
  for(const id of [...attributes,'iR'])stats.newBytes+=g.attributes[id].array.byteLength
 }
 function restore(){if(undo){undo();undo=null}}
 function run(i,page){
  let d=draws[i]
  if(!d){
   const mesh=new T.Mesh(page.g,mat)
   mesh.frustumCulled=false;mesh.renderOrder=mem44&&channel44()==='STREET'?0:1;mesh.name='AN’S · 군중34 옷'
   d={mesh,lens:new Int32Array(batch.cap),offs:new Int32Array(batch.cap)}
   draws.push(d);batch.mesh.add(mesh)
   mesh.onBeforeRender=r=>{
    watch(r)
    restore()
    const g=mesh.geometry,bytes=g.index.array.BYTES_PER_ELEMENT
    if(d.runs===1){g.setDrawRange(d.offs[0]/bytes,d.total);return}
    g.setDrawRange(0,d.total)
    if(gl!==r.getContext()){
     gl=r.getContext()
     ext=gl.getExtension('WEBGL_multi_draw')
    }
    // r147 has no multiple-range geometry. Intercept this one submission.
    const original=gl.drawElements,own=Object.hasOwnProperty.call(gl,'drawElements')
    undo=()=>{if(own)gl.drawElements=original;else delete gl.drawElements}
    gl.drawElements=function(mode,n,type,offset){
     restore()
     if(ext)ext.multiDrawElementsWEBGL(mode,d.lens,0,type,d.offs,0,d.runs)
     else{
      for(let j=0;j<d.runs;j++)original.call(gl,mode,d.lens[j],type,d.offs[j])
      r.info.render.calls+=d.runs-1
     }
    }
   }
   mesh.onAfterRender=restore
  }
  d.mesh.geometry=page.g;d.mesh.visible=true
  d.page=page;d.total=d.runs=0
  return d
 }
 function hide(){restore();for(const d of draws)d.mesh.visible=false}
 function update(people,s){
  tick++;hide()
  let nv=0
  pending.length=seen.length=0
  for(let row=0;row<people.length;row++){
   const p=people[row]
   let list=cache.get(p)
   if(!list)cache.set(p,list=[])
   if(list.tick!==tick){list.tick=tick;list.next=0}
   const copy=list.next++
   let a=list[copy]
   if(!a){
    a=shape(p)
    if(!a.n){if(!list.length)cache.delete(p);continue}
    list[copy]=a;a.copy=copy;pending.push(a);nv+=a.n
   }
   if(a.page){a.page.last=tick;a.page.owner44=channel44()}
   a.row=row;seen.push(a)
  }
  // Evict unreferenced pages first, then recycle a fragmented full cache.
  for(const page of pages)if(page.last!==tick&&(
   (mem44&&page.owner44==='STREET')||free.length<pending.length||tick-page.last>90
  ))drop(page)
  if(pending.length>free.length){
   // When the slot budget is exhausted, rebuild from profiles, not GPU data.
   for(const page of pages)drop(page)
   cache.clear()
   for(const a of pending)a.tmp=null
   return update(people,s)
  }
  if(nv)pack(nv,s)
  return select45(s,true)
 }
 // One wardrobe vertex allocation. Only local triangle lists change. The
 // viewport is already in physical pixels in r147, including DPR and RT scale.
 const viewport45=new T.Vector4(),buffer45=new T.Vector2()
 const tolerance45=[0,.004,.012,.040]
 function density45(){
  const ctx=batch.perf34?.context,c=ctx?.camera,r=ctx?.renderer
  if(ctx?.px45>0)return ctx.px45
  if(!W.fast42||!c?.isOrthographicCamera||!r||r.xr?.isPresenting||c.isArrayCamera)return Infinity
  r.getCurrentViewport(viewport45)
  let w=viewport45.z,h=viewport45.w
  if(!(w>0&&h>0)){r.getDrawingBufferSize(buffer45);w=buffer45.x;h=buffer45.y}
  const e=c.projectionMatrix.elements
  if(e[3]||e[7]||e[11]||e[15]!==1||e[1]||e[4]||e[8]||e[9])return Infinity
  const v=Math.max(Math.abs(e[0])*w,Math.abs(e[5])*h)*.5
  return v>0?v:Infinity
 }
 function detail45(a,px){
  if(!a.parts45||!Number.isFinite(px))return 0
  const input=U.per.value,matrix=U.bones.value
  const per=input.full31||input.image.data,m=matrix.full31||matrix.image.data
  // Per rows are compacted. Bone offsets still refer to the original actor.
  const k=24*a.row,bone=o.sourceRows[a.row],t=288*bone,b=per[k+1]*o.dyes.a[60*a.row+27]
  const scale=Math.hypot(m[t+2],m[t+6],m[t+10])
  if(!(scale>0&&b>0&&per[k]===bone))return 0
  const size=px*Math.max(1,scale)*Math.max(1,b,1/b,per[k+4],per[k+5])
  // Crossing towards fewer triangles requires another 15% of headroom.
  // Zooming in always restores detail before the half-pixel boundary.
  for(let n=3;n>0;n--)if(size*tolerance45[n]<(n<=a.level45 ? .25 : .21))return n // 반 점 기준은 소매 끝에 흰 틈이 보여 두 배 엄하게(12/27 거리 사람 확대 사진)
  return 0
 }
 // The three fast42_cloth cuts share the original immutable vertex attributes.
 // Allocate a compact index buffer only for previously unseen selections.
 // Parts with identical index keys across grades reuse exactly the same range.
 function queue45(a,l){
  const parts=a.parts45,range=a.ranges45,ids=a.keys45
  if(range[l])return
  if(parts){
   for(let v=0;v<4;v++)if(range[v]){
    let same=true
    for(let j=0;j<parts.length;j+=6){
     const old=v?parts[j+2+v]:-1,now=l?parts[j+2+l]:-1
     if((old<0?ids[j/6]:old)!==(now<0?ids[j/6]:now)){same=false;break}
    }
    if(same){range[l]=range[v];return}
   }
  }
  let count=0,src=a.tmp?.index.array
  const blocks=[]
  if(!parts){
   blocks.push([src,0]);count=src.length
  }else for(let j=0;j<parts.length;j+=6){
   const cut=l?parts[j+2+l]:-1
   if(cut>=0){
    const ix=W.index45(cut)
    blocks.push([ix,parts[j]]);count+=ix.length
   }else if(!src&&ids[j/6]>=0&&W.baked42){
    const ix=W.index45(ids[j/6])
    blocks.push([ix,parts[j]]);count+=ix.length
   }else{
    // Unbaked pieces have no catalogue ID. Rebuild only on their first
    // switch, then keep the resulting GPU range without holding CPU indices.
    if(!src)src=shape(a.p).tmp.index.array
    const ix=src.subarray(parts[j+1],parts[j+2])
    blocks.push([ix,0]);count+=ix.length
   }
  }
  a.tmp=null
  a.page.wait.push({a,l,blocks,count})
 }
 function commit45(page,s){
  const {g,wait,views}=page
  const length=wait.reduce((n,q)=>n+q.count,0)
  const ix=page.n<65536?new Uint16Array(length):new Uint32Array(length)
  const geo=views.length?new T.BufferGeometry():g
  if(geo!==g){
   for(const name in g.attributes)geo.setAttribute(name,g.attributes[name])
   geo.boundingSphere=g.boundingSphere
  }
  geo.setIndex(new T.BufferAttribute(ix,1).onUpload(uploaded))
  const view={g:geo,owner:page}
  views.push(view)
  let k=0
  for(const {a,l,blocks,count} of wait){
   a.ranges45[l]={view,first:k,count}
   for(const [src,base] of blocks){
    for(let i=0;i<src.length;i++)ix[k++]=a.v+base+src[i]
   }
  }
  wait.length=0;s.newBytes+=ix.byteLength
 }
 function select45(s,force=false){
  const px=density45(),hist=s.levels45=[0,0,0,0]
  for(const a of seen){
   const l=detail45(a,px)
   hist[l]++
   if(l!==a.level45||!a.ranges45[l]){
    a.level45=l;force=true
    queue45(a,l)
   }
  }
  if(!force)return s.costume
  hide()
  for(const page of pages)if(page.wait.length)commit45(page,s)
  let k=0,changed=false,d,groups=0,ranges=0
  for(const a of seen){
   const {view,first,count}=a.ranges45[a.level45]
   if(!count)continue
   if(table[a.id*4]!==a.row){table[a.id*4]=a.row;changed=true}
   if(!d||d.page!==view)d=run(groups++,view)
   const j=d.runs-1,b=view.g.index.array.BYTES_PER_ELEMENT
   if(j>=0&&d.offs[j]+d.lens[j]*b===first*b)d.lens[j]+=count
   else{d.offs[d.runs]=first*b;d.lens[d.runs++]=count;ranges++}
   k+=count;d.total+=count
  }
  if(changed)lookup.needsUpdate=true
  for(let i=0;i<groups;i++)draws[i].mesh.geometry.setDrawRange(0,draws[i].total)
  s.costume=k/3;s.retained=cache.size;s.vertices=vertices;s.pages=pages.size
  s.ranges=ranges;s.draws=groups
  return k/3
 }
 function release(){
  hide()
  for(const d of draws)d.mesh.removeFromParent()
  for(const page of pages)drop(page)
  canvas?.removeEventListener('webglcontextrestored',reset)
  seen.length=pending.length=draws.length=0;empty.dispose();lookup.dispose();mat.dispose();cache.clear()
 }
 return {update,hide,release,restore,check,select45,density45,leave44}
}
// The base prop pass and the floor shadow share rid, not the wardrobe row
// texture. Keep a separate selection for FLOOR, so DAY in the same renderer
// frame can still use the original identity attributes.
function attachments43(T,batch){
 const bag=batch.props,shadow=batch.mesh.children.find(x=>x.name==='발밑 그림자')
 if(!bag?.geometry?.attributes.rid||!shadow)return null
 const items=[bag,shadow],original=items.map(m=>m.geometry),before=bag.onBeforeRender
 const row=new T.InstancedBufferAttribute(new Float32Array(batch.cap),1)
 const views=original.map(g=>{
  const v=new T.BufferGeometry()
  for(const [key,a] of Object.entries(g.attributes))v.setAttribute(key,key==='rid'?row:a)
  v.setIndex(g.index)
  for(const q of g.groups)v.addGroup(q.start,q.count,q.materialIndex)
  return v
 })
 let count=0
 function limit(...args){
  before.apply(this,args)
  this.count=Math.min(count,this.count)
 }
 function update(list,n,total){
  const use=n<total&&bag.material[1]?.uniforms.block.value===total
  bag.onBeforeRender=use?limit:before
  for(let i=0;i<2;i++)items[i].geometry=use?views[i]:original[i]
  if(!use)return
  count=n
  for(const item of items){item.count=n;if(!n)item.visible=false}
  let low=n,high=-1
  for(let j=0;j<n;j++)if(row.array[j]!==list[j]){
   low=Math.min(low,j);high=j;row.array[j]=list[j]
  }
  if(high>=0){
   row.updateRange.offset=low;row.updateRange.count=high-low+1;row.needsUpdate=true
  }
 }
 function release(){update(null,0,0);for(const v of views)v.dispose()}
 return {update,release}
}
// rows31 can request an upload on every tick. Compare the actual last GPU
// payload, not a tick number or hash. Only wrap these batch-owned data maps.
// Keep the renderer's normal texture versioning, including growth and restore.
function stable43(T,t,propsOnly=false){
 if(!t?.isDataTexture||Object.hasOwnProperty.call(t,'needsUpdate'))return
 const set=Object.getOwnPropertyDescriptor(T.Texture.prototype,'needsUpdate')?.set
 if(!set)return
 const after=t.onUpdate
 let copy,source
 function reset(){copy=source=null}
 function remember(...args){
  const a=t.image?.data
  if(on()&&a instanceof Float32Array){
   if(!copy||copy.length!==a.length)copy=new Uint32Array(a.length)
   if(source?.buffer!==a.buffer||source.byteOffset!==a.byteOffset||source.length!==a.length)
    source=new Uint32Array(a.buffer,a.byteOffset,a.length)
   copy.set(source)
  }else reset()
  after?.apply(this,args)
 }
 function request(value){
  if(value===true&&copy&&on()){
   const a=t.image?.data
   if(a?.buffer===source.buffer&&a.byteOffset===source.byteOffset&&a.length===source.length){
    let i=0
    // people6 uses wear only for prop IDs 13–16, 22–23 here. Columns
    // 15 (blink) and 19 (gaze) are read only in the face branch (id 1).
    // No face, bone or per-person texture skips either column.
    while(i<copy.length&&(source[i]===copy[i]||propsOnly&&(i%20===15||i%20===19)))i++
    if(i===copy.length)return
   }
  }
  set.call(this,value)
 }
 t.addEventListener('dispose',reset)
 t.onUpdate=remember
 Object.defineProperty(t,'needsUpdate',{configurable:true,set:request})
 return ()=>{
  if(Object.getOwnPropertyDescriptor(t,'needsUpdate')?.set===request)delete t.needsUpdate
  if(t.onUpdate===remember)t.onUpdate=after
  t.removeEventListener('dispose',reset);reset()
 }
}
function adapt(plain,o){
 const {T,batch,uniforms34:U}=o,per=U.per
 // Keep original bone offsets in per.x. The hand, shadow and prop owners
 // still address the full skeleton; only the visible wardrobe rows compact.
 const wear=batch.props?.material?.[0]?.uniforms?.wear?.value
 const unwatch=[stable43(T,U.bones.value),stable43(T,per.value),
   stable43(T,wear,batch.props?.name==='props'&&wear?.image?.width===5)]
 const pose={value:per.value},vis=visibility43(o),dense=[],last=[]
 const selected=o.sourceRows=new Uint16Array(batch.cap)
 U.per=pose;plain.mesh.material.uniforms.per=pose
 const held=attachments43(T,batch),clothes=vat(o),oldUpdate=plain.update,oldRelease=plain.dispose
 let small,live=false,cached,previous
 const self=batch.perf34={
  context:null,active:false,stats:null,
  add(people){return clothes.update(people,self.stats)},
  restore:clothes.restore,
  leave44(channel){
   if(clothes.leave44(channel)){live=false;last.length=dense.length=0}
  }
 }
 // Keep the same atlas neighbourhood as the uncropped batch. r147 builds
 // mip levels over the entire sheet, so an adjacent cell affects edge colours.
 // Only the small catalogue table is selected here, never hidden body geometry.
 const atlasPeople=[],atlasKeys=[],atlasBins=o.sheet?new Int32Array(o.num.length):null
 function atlas43(list,force){
  if(!o.sheet||!dense.length||dense.length===list.length)return
  if(!force&&list.length===atlasKeys.length&&list.every((p,i)=>p===atlasKeys[i]))return
  atlasPeople.length=atlasKeys.length=list.length;atlasBins.fill(0)
  for(let i=0;i<list.length;i++){
   const p=atlasKeys[i]=list[i],face=G.ANS_FACES38.look(p)
   const q=atlasPeople[i]=batch.models?.[face.얼굴]?face:p
   for(const id of plain.materialize(q).list)atlasBins[id]++
  }
  o.sheet.select(atlasPeople,atlasBins)
 }
 function compact(source,n){
  if(!small){
   small=new T.DataTexture(new Float32Array(24*batch.cap),6,batch.cap,T.RGBAFormat,T.FloatType)
   small.needsUpdate=true
  }
  const out=small.image.data
  let changed=false
  for(let j=0;j<n;j++){
   const offset=selected[j]*24
   for(let i=0;i<24;i++){
    const x=source[offset+i],k=j*24+i
    if(out[k]!==x){out[k]=x;changed=true}
   }
  }
  if(changed)small.needsUpdate=true
  pose.value=small
 }
 function update(actors){
  const ctx=self.context
  pose.value=per.value
  if(!on()||(!ctx&&!batch.stream37)){
   held?.update(null,0,0);live=self.active=false;clothes.hide();self.stats=null;last.length=0
   return oldUpdate(actors)
  }
  if(clothes.check(ctx?.renderer))live=false
  self.active=true
  o.hide()
  vis.begin(ctx)
  dense.length=0
  const source=per.value.full31||per.value.image?.data
  for(let i=0;i<actors.length;i++){
   if(source?.[24*i]===i&&!vis.visible(i))continue
   selected[dense.length]=i
   dense.push(actors[i])
  }
  const n=dense.length
  held?.update(selected,n,actors.length)
  if(n&&n!==actors.length)compact(source,n)
  const s=self.stats={active:actors.length,visible:n,culled:actors.length-n,newBytes:0}
  // The original view already instances immutable body part ranges, with
  // its own WEBGL_multi_draw and ordinary drawElementsInstanced fallback.
  // Keep its atlas instead of expanding a fresh 32-bit index list per pose.
  // 몸도 옷과 같은 규칙(tools/body_fine.cjs). 화면 배율은 모두에게 같으므로 한 장에 한 벌: 가장 큰 사람(1.2배)의 오차가 화면에서 반의 반 점보다 작을 때만. 지금은 바깥(px45)만: 층 안쪽은 화면을 견준 뒤에
  const px=clothes.density45()*1.2,was=self.body45||0;let grade=0
  if(W.fast42&&ctx?.px45&&Number.isFinite(px))for(let n=3;n>0;n--)if(px*[0,.004,.012,.040][n]<(n<=was?.25:.21)){grade=n;break}
  if(grade!==was)live=false
  self.body45=s.body45=grade
  if(live&&n===last.length&&dense.every((p,i)=>p===last[i])){
   atlas43(actors,false)
   Object.assign(s,previous)
   const triangles=clothes.select45(s)
   previous.costume=s.costume;previous.draws=s.draws;previous.ranges=s.ranges
   return {...cached,registeredTriangles:triangles,triangles:s.body+triangles,
           calls:cached.calls+Math.max(0,s.draws-1)}
  }
  const q=oldUpdate(dense)
  atlas43(actors,true)
  cached={...q}
  s.body=q.triangles-q.registeredTriangles
  previous={body:s.body,costume:s.costume,retained:s.retained,vertices:s.vertices,
            pages:s.pages,ranges:s.ranges,draws:s.draws}
  last.length=n
  for(let i=0;i<n;i++)last[i]=dense[i]
  q.calls+=Math.max(0,s.draws-1);live=true
  return q
 }
 function dispose(){
  for(const detach of unwatch)detach?.()
  held?.release();clothes.release();small?.dispose();delete batch.perf34
  last.length=dense.length=0;oldRelease()
 }
 return {update,dispose,mesh:plain.mesh,materialize:plain.materialize,list45:()=>plain.list45(self.body45||0),parts:plain.parts,vertices:plain.vertices,
   get multi(){return plain.multi},get submitted(){return plain.submitted}}
}
const baseBind=W.bind
W.bind=function(e,...opts){const res=baseBind.call(W,e,...opts);bind(e);return res}
// 엔진 없이 batch 만 쓰는 곳(바깥 거리·시간표 사람): 화면 1 m 가 기기 점 몇 개인지만 넘겨 같은 벌 고르기를 씀. 잘라 내기(뷰포트를 봐야 함)는 안 씀
function around(batch,camera,draw){
 const m=batch.perf34,e=camera?.projectionMatrix?.elements
 if(!m||!W.fast42||!on()||!camera.isOrthographicCamera||!e)return draw()
 const r=G.ANS_RENDERER45?.();if(!r)return draw()
 const dpr=Math.max(G.devicePixelRatio||1,r.getPixelRatio()),px45=Math.max(Math.abs(e[0])*G.innerWidth,Math.abs(e[5])*G.innerHeight)*.5*dpr
 m.context=px45>0?{renderer:r,camera,px45}:null
 try{return draw()}finally{m.context=null}
}
G.ANS_Crowd34={bind,adapt,around,version:34}
})(window,window.ANS_WARDROBE)
