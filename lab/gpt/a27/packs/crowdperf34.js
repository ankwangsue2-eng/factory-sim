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
 // 사람이 정해지면(층 조립 중) 옷 모양을 딴 줄기에 먼저 맡김. 첫 그림 때 vat.shape 가 받아 씀(12/30)
 e.api?.ready?.then(()=>{
  const roster=e.sim?.roster,look=batch.wardrobe34?.peek
  if(roster&&look)batch.perf34?.ahead48?.(roster.map(look).filter(Boolean),typeof size==='number'?G.Mesh45?.px(size):0)
 }).catch(()=>0)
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
   if(n.x*(n.x>0?X:x)+n.y*(n.y>0?Y:y)+n.z*(n.z>0?Z:z)+p.constant<-.66-(G.Flow48?.pad||0))return false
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
  let changed=false;ahead.clear()
  // 층 사람의 옷 묶음에 '낮 장면' 사람이 하나만 섞여도 이름표가 DAY 로 바뀌어 층을 떠난 뒤 30 MB 가 남던 것: 층을 떠나면 거리 것 말고는 모두 내림(다시 필요하면 명세로 만듦)
  for(const page of pages)if(page.owner44===channel||channel==='FLOOR'&&page.owner44!=='STREET'){drop(page);changed=true}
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
 // 미리 만들어 둔 옷(딴 줄기 crew48): 사람 → {벌, 점·차례 숫자판}. 벌이 다르거나 없으면 아래 shape 가 그 자리에서 똑같이 만듦
 const ahead=new Map(),stats48=G.CLOTH48={asked:0,got:0,used:0,other:0}
 function ahead48(people,px){
  ahead.clear()
  if(!G.Crew48||!W.baked42||!W.fabric42||!(px>0))return
  const who=[],list=[]
  let l=0;for(let n=tolerance45.length-1;n>0&&!l;n--)if(px*1.1*tolerance45[n]<.21)l=n
  for(const p of people){
   if(!p.맞춤||cache.has(p)||ahead.has(p))continue
   const parts=W.fabric42(p),rows=parts.map(q=>W.baked42.rows[q.key42])
   if(!parts.length||!rows.every(Boolean))continue
   ahead.set(p,null);who.push([p,rows.map(r=>r[0])]);list.push(parts.map((q,i)=>q.inks42?[rows[i],q.inks42]:[rows[i]]))
  }
  ahead.clear();if(!list.length)return
  stats48.asked+=list.length
  G.Crew48.job('cloth',{list,slot,base:base45(l),cloth40:!!G.ANS_CLOTH40,outfit36:!!G.Outfit36},R=>{
   if(!R)return
   R.people.forEach((q,i)=>{if(q&&!cache.has(who[i][0]))ahead.set(who[i][0],{q,R,ids:who[i][1]})});stats48.got+=ahead.size
  })
 }
 function ready48(p,base){
  const h=ahead.get(p);if(!h)return null
  ahead.delete(p)
  if(h.R.base!==base){stats48.other++;return null}
  stats48.used++
  const {q:{v,n,i,k,parts45,cuts45},R}=h,at={}
  for(const id of attributes)at[id]={array:R.data[id].subarray(v*R.size[id],(v+n)*R.size[id])}
  return {p,n,tmp:{attributes:at,index:{array:R.index.subarray(i,i+k)}},parts45,keys45:h.ids,cuts45,deferred45:false,ranges45:[],level45:cuts45?base:0,base45:cuts45?base:0,fixed45:base>0&&!cuts45}
 }
 function shape(p,base=0){
  if(ahead.size){const a=ready48(p,base);if(a)return a}
  let parts=p.맞춤?(W.fabric42||W.fabric)(p):[]
  if(!p.맞춤)for(const name of W.slots)if(p[name]?.parts?.length)parts.push(...p[name].parts)
  if(!parts.length)return {p,n:0,count:0}
  const t=customBlock(T,parts,slot,base),n=t.attributes.aP.count
  const parts45=t.userData.parts45
  const delay=parts45&&globalThis.Open45?.active&&!Open45.painted
  const keys45=parts45?parts.map(b=>delay?b.key42:(W.baked42?.rows[b.key42]?.[0]??-1)):null
  // base45 = 올린 꼭짓점으로 그릴 수 있는 가장 촘촘한 벌(0 = 온 모양). 옷본 표에 벌이 없는 옷은 늘 온 모양
  const cuts45=t.userData.cuts45||null
  const a={p,n,tmp:t,parts45,keys45,cuts45,deferred45:!!delay,ranges45:[],level45:cuts45?base:0,base45:cuts45?base:0,fixed45:!parts45||base>0&&!cuts45}
  if(delay)Open45.later(()=>resolve45(a))
  return a
 }
 function resolve45(a){
  if(!a.deferred45)return
  for(let i=0;i<a.keys45.length;i++)a.keys45[i]=W.baked42?.rows[a.keys45[i]]?.[0]??-1
  a.deferred45=false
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
   if(list?.[a.copy]===a){
    list[a.copy]=null
    if(!list.some(Boolean))cache.delete(a.p)
   }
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
  const page={g,n,views:[],wait:[],list:pending.slice(),live45:pending.length,last:tick,owner44:channel44()}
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
 // 거리 옷: 지금 보이는 사람만 한 벌의 점 버퍼에 둔다. 순서만 바뀌면
 // 점 버퍼는 유지하고 제출 순서의 색인 한 벌만 교체한다.
 let streetRenderer44=null
 const street44=()=>mem44&&channel44()==='STREET'
 function streetLayout44(){
  const page=pages.values().next().value
  if(!seen.length){
   if(page)drop(page)
   return null
  }
  if(page&&!pending.length&&page.list.length===seen.length)return page
  const keep=new Set(seen),ordered=[]
  if(page)for(const a of page.list){
   if(keep.has(a)){ordered.push(a);continue}
   const q=cache.get(a.p)
   if(q?.[a.copy]===a){
    q[a.copy]=null
    if(!q.some(Boolean))cache.delete(a.p)
   }
   free.push(a.id)
  }
  for(const a of pending){a.id=free.pop();ordered.push(a)}
  const n=ordered.reduce((x,a)=>x+a.n,0)
  const g=new T.BufferGeometry()
  g.boundingSphere=new T.Sphere(new T.Vector3(),Infinity)
  const next={g,n,views:[],list:ordered,last:tick,owner44:'STREET'}
  watchStreet44(next)
  // 기존 사람이 연속된 구간은 GPU에서 바로 복사한다. 새 옷만 JS에서 보낸다.
  const runs=[]
  let v=0
  for(const a of ordered){
   const last=runs[runs.length-1]
   if(a.page&&last&&!last.item&&last.src+last.n===a.v)last.n+=a.n
   else runs.push({src:a.v,dst:v,n:a.n,item:a.page?null:a})
   a.v=v;v+=a.n
  }
  if(!copyStreet44(page,g,n,runs)){
   // 일반 Three 빌드와 최초 표시: 원본 명세를 차례대로 한 번만 재생한다.
   const data=meshData(T,n,0)
   for(const k of attributes)g.setAttribute(k,data.attributes[k].onUpload(uploaded))
   g.setAttribute('iR',new T.BufferAttribute(new Uint16Array(n),1).onUpload(uploaded))
   for(const a of ordered){
    const t=a.tmp||shape(a.p,a.base45).tmp
    for(const k of attributes){
     const b=g.attributes[k]
     b.array.set(t.attributes[k].array,a.v*b.itemSize)
    }
    g.attributes.iR.array.fill(a.id,a.v,a.v+a.n)
   }
   next.sent44=n*40
  }else next.sent44=pending.reduce((x,a)=>x+40*a.n,0)
  g.setAttribute('position',g.attributes.aP)
  if(page){
   pages.delete(page)
   page.g.dispose()
  }
  for(const a of ordered){a.page=next;a.ranges45=[]}
  pages.add(next);vertices=n
  return next
 }
 // 첫 draw 전에 교체되면 Three의 dispose 리스너가 아직 없다.
 function watchStreet44(page){
  page.g.addEventListener('dispose',()=>{
   if(pages.has(page))reset()
   if(page.lost44)return
   const gpu=streetRenderer44?.attributes26
   for(const k of attributes.concat('iR')){
    const b=page.g.attributes[k]
    if(b?.isGLBufferAttribute)gpu?.remove(b)
   }
  })
 }
 function copyStreet44(page,g,n,runs){
  if(!page||!runs.some(q=>!q.item))return false
  const r=streetRenderer44,z=r?.getContext(),gpu=r?.attributes26
  if(!gpu?.update||!gpu.remove||!T.GLBufferAttribute||!z?.copyBufferSubData||z.isContextLost())return false
  const ids=attributes.concat('iR'),src=page.g.attributes
  if(ids.some(k=>!gpu.get(src[k])?.buffer))return false
  const read=z.COPY_READ_BUFFER,write=z.COPY_WRITE_BUFFER
  const before=z.getParameter(z.COPY_READ_BUFFER_BINDING),after=z.getParameter(z.COPY_WRITE_BUFFER_BINDING)
  try{
   for(const k of ids){
    const a=src[k],x=gpu.get(a),stride=a.itemSize*x.bytesPerElement
    const out=z.createBuffer()
    if(!out)throw Error('거리 옷 GPU 버퍼')
    const b=new T.GLBufferAttribute(out,x.type,a.itemSize,x.bytesPerElement,n)
    b.normalized=a.normalized
    b.array=new a.array.constructor(0)
    g.setAttribute(k,b);gpu.update(b,z.ARRAY_BUFFER)
    z.bindBuffer(read,x.buffer);z.bindBuffer(write,out)
    z.bufferData(write,n*stride,z.STATIC_DRAW)
    for(const q of runs){
     if(!q.item)z.copyBufferSubData(read,write,q.src*stride,q.dst*stride,q.n*stride)
     else{
      const u=k==='iR'?new Uint16Array(q.n).fill(q.item.id):q.item.tmp.attributes[k].array
      z.bufferSubData(write,q.dst*stride,u)
     }
    }
   }
  }catch{
   for(const b of Object.values(g.attributes))gpu.remove(b)
   return false
  }finally{z.bindBuffer(read,before);z.bindBuffer(write,after)}
  return true
 }
 // 같은 명단의 순서만 바뀌면 이미 올라간 색인에서 움직인 구간만 모은다.
 // WebGL2의 요소 버퍼끼리만 복사하고 임시 버퍼는 즉시 반환한다.
 function reorderStreet44(g){
  const r=streetRenderer44,z=r?.getContext(),src=r?.attributes26?.get(g.index)?.buffer
  if(!src||!z?.copyBufferSubData||z.isContextLost())return false
  const b=g.index.array.BYTES_PER_ELEMENT,moves=[]
  let start=0,bytes=0
  for(const a of seen){
   const n=a.length44*b,prev=moves[moves.length-1]
   if(start!==a.start44&&n){
    if(prev&&prev.from+prev.n===a.start44*b&&prev.to+prev.n===start*b)prev.n+=n
    else moves.push({from:a.start44*b,to:start*b,n,at:bytes})
    bytes+=n
   }
   start+=a.length44
  }
  if(start!==g.index.count)return false
  if(bytes){
   const read=z.COPY_READ_BUFFER,write=z.COPY_WRITE_BUFFER,el=z.ELEMENT_ARRAY_BUFFER
   const old=z.getParameter(z.ELEMENT_ARRAY_BUFFER_BINDING)
   const from=z.getParameter(z.COPY_READ_BUFFER_BINDING),to=z.getParameter(z.COPY_WRITE_BUFFER_BINDING)
   const tmp=z.createBuffer()
   if(!tmp)return false
   try{
    z.bindBuffer(el,tmp);z.bufferData(el,bytes,z.STREAM_COPY);z.bindBuffer(el,old)
    z.bindBuffer(read,src);z.bindBuffer(write,tmp)
    for(const m of moves)z.copyBufferSubData(read,write,m.from,m.at,m.n)
    z.bindBuffer(read,tmp);z.bindBuffer(write,src)
    for(const m of moves)z.copyBufferSubData(read,write,m.at,m.to,m.n)
   }catch{return false}
   finally{z.bindBuffer(el,old);z.bindBuffer(read,from);z.bindBuffer(write,to);z.deleteBuffer(tmp)}
  }
  start=0
  for(let i=0;i<seen.length;i++){
   const a=seen[i]
   a.ord44=i;a.start44=start;start+=a.length44
  }
  return true
 }
 function selectStreet44(s,force){
  const fresh=regrade45(s,density45())
  if(fresh===crowd45&&fresh)return update(crowd45,s)
  if(fresh)force=true
  const page=pages.values().next().value,px=density45(),hist=s.levels45=tolerance45.map(()=>0)
  let changed=false,order=false,rebuild=!page?.g.index
  for(let i=0;i<seen.length;i++){
   const a=seen[i],l=Math.max(detail45(a,px),a.base45)
   hist[l]++
   if(table[4*a.id]!==a.row){table[4*a.id]=a.row;changed=true}
   if(a.level45!==l)rebuild=true
   if(a.ord44!==i)order=true
   a.level45=l
  }
  if(changed)lookup.needsUpdate=true
  if(!force&&!order&&!rebuild)return s.costume
  hide()
  if(!page){
   s.costume=s.retained=s.vertices=s.pages=s.ranges=s.draws=0
   return 0
  }
  const g=page.g
  if(!rebuild&&(!order||reorderStreet44(g)))return submitStreet44(s,page,g.index.count)
  let count=0
  page.wait=[]
  for(let i=0;i<seen.length;i++){
   const a=seen[i]
   a.ord44=i;a.start44=count;a.ranges45=[]
   queue45(a,a.level45)
   a.length44=page.wait[i].count;count+=a.length44
  }
  // 순번이 섞여도 한 drawElements가 같은 순서로 같은 세모를 그린다.
  const index=page.n<65536?new Uint16Array(count):new Uint32Array(count)
  let j=0
  for(const {a,blocks} of page.wait)for(const [src,k] of blocks){
   const base=a.v+k
   for(let i=0;i<src.length;i++)index[j++]=base+src[i]
  }
  page.wait.length=0
  if(g.index){
   // r147은 geometry 폐기 때 등록된 모든 속성을 지운다. 재사용할 점은 분리한다.
   const keep=g.attributes
   pages.delete(page);g.attributes={}
   try{g.dispose()}finally{g.attributes=keep;pages.add(page)}
  }
  g.setIndex(new T.BufferAttribute(index,1).onUpload(uploaded))
  g.setDrawRange(0,count)
  page.views[0]={g,owner:page}
  s.newBytes+=index.byteLength+page.sent44;page.sent44=0
  return submitStreet44(s,page,count)
 }
 function submitStreet44(s,page,count){
  if(count){
   const d=run(0,page.views[0])
   d.runs=1;d.lens[0]=d.total=count;d.offs[0]=0
  }
  s.retained=cache.size;s.vertices=vertices;s.pages=1
  s.ranges=s.draws=+!!count
  s.costume=count/3
  return s.costume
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
    if(street44())streetRenderer44=r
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
  tick++;hide();crowd45=people
  let nv=0
  const px45=density45()
  pending.length=seen.length=0
  for(let row=0;row<people.length;row++){
   const p=people[row]
   let list=cache.get(p)
   if(!list)cache.set(p,list=[])
   if(list.tick!==tick){list.tick=tick;list.next=0}
   const copy=list.next++
   let a=list[copy]
   if(!a){
    a=shape(p,base45(detail45({row,parts45:true,level45:0},px45)))
    if(!a.n){if(!list.length)cache.delete(p);continue}
    list[copy]=a;a.copy=copy;pending.push(a);nv+=a.n
   }
   if(a.page){a.page.last=tick;a.page.owner44=channel44()}
   a.row=row;seen.push(a)
  }
  if(street44()){
   streetLayout44()
   pending.length=0
   return selectStreet44(s,true)
  }
  // Evict unreferenced pages first, then recycle a fragmented full cache.
  for(const page of pages)if(page.last!==tick&&(
   free.length<pending.length||tick-page.last>(G.ANS_LAG47===false?90:900)/* 다가갔다 멀어질 때마다 화면 밖 사람 옷을 다시 지어 100 ms 넘게 멈칫하던 것(12/29): 15초는 둠 */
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
 const tolerance45=W.levels45||[0,.004,.012,.040],width45=2+tolerance45.length // 옷본의 벌마다 겉모양 오차(m), tools/cloth_fine.cjs 가 구움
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
  // 관절이 아직 안 풀린 사람은 가장 큰 사람(1.3배)으로 침
  const size=scale>0&&b>0&&per[k]===bone?px*Math.max(1,scale)*Math.max(1,b,1/b,per[k+4],per[k+5]):px*1.3
  // Crossing towards fewer triangles requires another 15% of headroom.
  // Zooming in always restores detail before the half-pixel boundary.
  for(let n=tolerance45.length-1;n>0;n--)if(size*tolerance45[n]<(n<=a.level45 ? .25 : .21))return n // 반 점 기준은 소매 끝에 흰 틈이 보여 두 배 엄하게(12/27 거리 사람 확대 사진)
  return 0
 }
 // 그릴 벌보다 한 벌 촘촘한 것까지 쓸 수 있게 꼭짓점을 올림(조금 다가가도 다시 안 올리게). 온 모양은 벌 0 을 그릴 때만.
 const base45=l=>l>1?l-1:l
 let crowd45=null,calm45=0,each47=.4
 // 다가가서 더 촘촘한 벌이 필요한 사람은 옷을 다시 올림. 오차가 진짜 반 점을 넘기 전(.25~.5 점)에는 한 장에 48명씩, 넘으면 한꺼번에.
 // 멀어져서 남는 점이 많아진 사람은 배율이 60장 동안 가만있을 때 48명씩 성긴 것으로 바꿈.
 function regrade45(s,px){
  const swap=[],cap47=Math.max(4,Math.min(48,Math.ceil(5/each47))),t47=performance.now()
  let idle=0
  for(let i=0;i<seen.length;i++){
   const a=seen[i]
   if(a.fixed45)continue
   const l=detail45(a,px)
   if(l<a.base45){
    // 12/29(렉): 배율이 바뀌는 순간 300명 옷을 한 장에 몰아 다시 올려 50~200 ms 멈칫했음 → 한 장에 5 ms 어치씩 나눠서(보이는 사람만이라 다가갈수록 금방 끝남)
    if(swap.length<(G.ANS_LAG47===false?48:px*1.3*tolerance45[a.base45]<2?cap47:cap47*2)||G.ANS_LAG47===false&&!(px*1.3*tolerance45[a.base45]<.5))swap.push([i,l])
   }else if(a.base45<base45(l))idle++
  }
  calm45=!swap.length&&idle&&px===regrade45.px?calm45+1:0;regrade45.px=px
  if(calm45>60)for(let i=0;i<seen.length&&swap.length<48;i++){const a=seen[i],l=detail45(a,px);if(!a.fixed45&&a.base45<base45(l))swap.push([i,l])}
  if(!swap.length)return false
  if(swap.length>=(G.ANS_LAG47===false?48:cap47)&&typeof dirty!=='undefined')dirty=true // 멈춘 화면에서도 나머지를 이어서 올림
  if(swap.length>free.length){
   // 번호가 모자라면 명세에서 처음부터 다시 올림
   for(const page of pages)drop(page)
   cache.clear();seen.length=pending.length=0
   return crowd45
  }
  hide();pending.length=0
  let nv=0
  for(const [i,l] of swap){
   const old=seen[i],a=shape(old.p,base45(l))
   a.copy=old.copy;a.row=old.row;seen[i]=a;cache.get(old.p)[a.copy]=a;pending.push(a);nv+=a.n
   if(!street44()&&!--old.page.live45)drop(old.page)
  }
  if(street44())streetLayout44()
  else pack(nv,s)
  pending.length=0
  each47+=((performance.now()-t47)/swap.length-each47)*.3
  return true
 }
 // The three fast42_cloth cuts share the original immutable vertex attributes.
 // Allocate a compact index buffer only for previously unseen selections.
 // Parts with identical index keys across grades reuse exactly the same range.
 function queue45(a,l){
  const parts=a.parts45,range=a.ranges45,ids=a.keys45
  if(range[l])return
  // The initial full indices are in tmp. A zoom can race the idle work.
  if(!a.tmp&&a.deferred45)resolve45(a)
  if(parts){
   for(let v=0;v<tolerance45.length;v++)if(range[v]){
    let same=true
    for(let j=0;j<parts.length;j+=width45){
     const old=v?parts[j+2+v]:-1,now=l?parts[j+2+l]:-1
     if((old<0?ids[j/width45]:old)!==(now<0?ids[j/width45]:now)){same=false;break}
    }
    if(same){range[l]=range[v];return}
   }
  }
  let count=0,src=a.tmp?.index.array
  const blocks=[]
  if(!parts){
   if(!src)src=shape(a.p).tmp.index.array
   blocks.push([src,0]);count=src.length
  }else for(let j=0;j<parts.length;j+=width45){
   const cut=l?parts[j+2+l]:-1
   if(cut>=0){
    const ix=a.cuts45?.[j/width45]?.ix.get(cut)||W.index45(cut)
    blocks.push([ix,parts[j]]);count+=ix.length
   }else if(!src&&ids[j/width45]>=0&&W.baked42){
    const ix=W.index45(ids[j/width45])
    blocks.push([ix,parts[j]]);count+=ix.length
   }else{
    // Unbaked pieces have no catalogue ID. Rebuild only on their first
    // switch, then keep the resulting GPU range without holding CPU indices.
    if(!src)src=shape(a.p,a.base45).tmp.index.array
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
  if(street44())return selectStreet44(s,force)
  const px=density45(),hist=s.levels45=tolerance45.map(()=>0),fresh=regrade45(s,px)
  let more47=0
  if(fresh===crowd45&&fresh)return update(crowd45,s)
  if(fresh)force=true
  for(const a of seen){
   let l=Math.max(detail45(a,px),a.base45)
   // 차례표도 한 장에 40명까지만 새로 만들고 나머지는 다음 장에(그때까지 지금 벌)
   if(l!==a.level45&&!a.ranges45[l]&&a.ranges45[a.level45]&&a.level45>=a.base45&&G.ANS_LAG47!==false&&++more47>40)l=a.level45
   hist[l]++
   if(l!==a.level45||!a.ranges45[l]){
    a.level45=l;force=true
    queue45(a,l)
   }
  }
  if(more47>40&&typeof dirty!=='undefined')dirty=true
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
 return {update,hide,release,restore,check,select45,density45,leave44,ahead48}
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
  ahead48:clothes.ahead48,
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
  // 몸도 옷과 같은 규칙(tools/body_fine.cjs). 화면 배율은 모두에게 같으므로 한 장에 한 벌: 가장 큰 사람(1.2배)의 오차가 화면에서 반의 반 점보다 작을 때만. 층 안쪽도 같음(12/27 켜고 끈 화면을 견줌)
  const px=clothes.density45()*1.2,was=self.body45||0;let grade=0
  if(W.fast42&&Number.isFinite(px))for(let n=4;n>0;n--)if(px*[0,.004,.007,.012,.040][n]<(n<=was?.25:.21)){grade=n;break}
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
