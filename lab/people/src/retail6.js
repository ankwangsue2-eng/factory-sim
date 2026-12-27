// 2~6층 상품은 매대와 다른 방식으로 묶여 있다. 선반에서 뺀 낱개만 손 장면으로 옮긴다.
// 사람을 켠 층에서만 사용. 원본 위치 배열과 가구 배치는 건드리지 않는다.
function retailView6(T,root,scene,data,redraw,unit){
 const held=new Map(),hidden=new Map(),group=new T.Group()
 group.name='손에 든 상품';scene.add(group)
 const stock=data.floor==='4F'?retailRows6(T,unit.stock4,data):
    data.floor==='5F'||data.floor==='6F'?retailStream6(T,root,data):retailStock6(T,root,data)
 let dirty=false
 function move(s,where){
  if(where==='hand'&&!held.has(s)&&stock.can(s)){
   const piece=stock.take(s)
   if(!piece)return
   piece.mesh.frustumCulled=false
   held.set(s,piece);hidden.set(s,piece);group.add(piece.mesh);dirty=true
  }else if(where!=='hand'){
   // 'bag' = 들고 가 버림: 선반 자리는 직원이 채울 때('shelf')까지 빈 채로 둠
   const p=held.get(s);if(p){group.remove(p.mesh);held.delete(s);dirty=true}
   if(where==='shelf'&&hidden.has(s)){hidden.get(s).restore();hidden.delete(s);dirty=true}
  }
 }
 // 손에 든 것을 계산할 물건으로 넘김(열쇠가 바뀜). 계산대·봉투까지 같은 모양을 그림
 function loose(s,key){const p=held.get(s);if(!p)return false;held.delete(s);held.set(key,p);return true}
 function drop(key){const p=held.get(key);if(p){group.remove(p.mesh);held.delete(key)}}
 function update(list){
  for(const q of held.values())q.mesh.visible=false
  for(const [s,p,yaw] of list){
   const q=held.get(s);if(!q)continue
   q.mesh.visible=true
   q.mesh.position.set(...p);q.mesh.rotation.y=yaw-s.yaw
  }
  if(dirty){dirty=false;redraw()}
 }
 function dispose(){
  for(const p of held.values())group.remove(p.mesh)
  held.clear();for(const p of hidden.values())p.restore()
  hidden.clear()
  scene.remove(group);stock.dispose()
 }
 return {held,hidden,group,move,loose,drop,unlist:drop,dispose,update,again:()=>stock.sync?.(),can:s=>!s.lift||stock.can(s)}
}
function retailStock6(T,root,data){
 let mesh
 root.traverse(m=>{if(m.isMesh&&/individual merchandise/.test(m.name))mesh=m})
 if(!mesh||!data.shapes)throw Error('층의 상품 모형을 찾지 못했습니다 '+data.floor)
 const src=mesh.geometry,mat=mesh.material,old=mat.onBeforeCompile,prior=mat.customProgramCacheKey
 const mask=new T.BufferAttribute(new Uint8Array(src.attributes.position.count),1)
 src.setAttribute('inHand26',mask)
 mat.onBeforeCompile=function(sh,r){
  old.call(this,sh,r)
  sh.vertexShader='attribute float inHand26;\n'+sh.vertexShader.replace('void main(){','void main(){if(inHand26>.5){gl_Position=vec4(2.,2.,2.,1.);return;}')
 }
 mat.customProgramCacheKey=()=>prior.call(mat)+'_retail26';mat.needsUpdate=true
 const can=s=>data.ref[s.i]>=0
 function take(s){
  if(!can(s))return
  const text=atob(data.shapes[data.ref[s.i]]),hit=new Map(),idx=[]
  let v=0,k=0
  while(k<text.length){
   let code=0,shift=0,b
   do{b=text.charCodeAt(k++);code|=(b&127)<<shift;shift+=7}while(b&128)
   v+=(code>>>1)^-(code&1)
   if(!hit.has(v))hit.set(v,hit.size)
   idx.push(hit.get(v))
  }
  const geom=new T.BufferGeometry()
  for(const name of ['position','uv','paint2','from26','to26']){
   const a=src.attributes[name];if(!a)continue
   const w=a.itemSize,buf=new Float32Array(w*hit.size)
   if(name!=='from26'&&name!=='to26')for(const [j,i] of hit)for(let c=0;c<w;c++){
     const delta=name==='position'?[260,data.ground,18][c]-s.at[c]:0
     buf[i*w+c]=a.array[j*w+c]+delta
   }
   geom.setAttribute(name,new T.BufferAttribute(buf,w))
  }
  geom.setIndex(idx)
  const hide=b=>{for(const j of hit.keys())mask.array[j]=b;mask.needsUpdate=true}
  hide(1)
  return {mesh:new T.Mesh(geom,mat),restore:()=>hide(0)}
 }
 return {can,take,dispose(){mat.onBeforeCompile=old;mat.customProgramCacheKey=prior;mat.needsUpdate=true;src.deleteAttribute('inHand26')}}
}


// 4층. 한 상품이 여러 인스턴스(몸체, 끈, 장식 등)를 가진다.
// 기본 단계의 행과 같은 행을 다른 단계에서도 찾아 원본을 보존한 채 목록을 다시 건넨다.
function retailRows6(T,store,data){
 const active=new Map(),base=new Map()
 function select(s){
  const [r,z,rows]=data.rows4[s.i],zone=store.racks[r].zones[z]
  const chosen=[]
  for(const [extra,g,i] of rows){
   const group=extra?zone.extras:zone.fine,source=base.get(group[0])||group[0].parts
   const a=source[g]
   if(!a||!Number.isFinite(a[i]))throw Error('4층 상품 행 '+s.i)
   const same=(b,k)=>a[i]===b[k]&&a[i+1]===b[k+1]&&a[i+2]===b[k+2]&&a[i+4]===b[k+4]&&a[i+5]===b[k+5]&&a[i+6]===b[k+6]&&a[i+15]===b[k+15]
   const matches=[]
   for(const block of group){
    const parts=base.get(block)||block.parts
    for(let h=0;h<parts.length;h++)if(parts[h])for(let k=0;k<parts[h].length;k+=28)if(same(parts[h],k))matches.push([block,h,k])
   }
   chosen.push({a:a.slice(i,i+28),matches})
  }
  return chosen
 }
 function rebuild(){
  for(const [b,parts] of base)b.parts=parts
  base.clear()
  for(const p of active.values())for(const {matches} of p.rows)for(const [block,h,k] of matches){
   if(!base.has(block)){base.set(block,block.parts);block.parts=block.parts.slice()}
   if(block.parts[h]===base.get(block)[h])block.parts[h]=block.parts[h].slice()
   block.parts[h].fill(0,k+4,k+7)
  }
 }
 function draw(p){
  // 같은 화면에서 이미 준비한 형태와 재질을 그대로 쓴다.
  for(const row of p.rows){
   if(row.mesh||row.a[15]===18)continue
   const h=row.matches.find(([,g])=>store.meshes[g]?.geometry.attributes.position)
   if(!h)continue
   const b=store.meshes[h[1]],g=new T.InstancedBufferGeometry(),a=row.a.slice()
   g.setIndex(b.geometry.index)
   for(const k of ['position','normal'])g.setAttribute(k,b.geometry.attributes[k])
   a[0]+=260-p.s.at[0];a[1]+=data.ground-p.s.at[1];a[2]+=18-p.s.at[2]
   const buf=new T.InstancedInterleavedBuffer(a,28,1)
   ;['loc','extent','axes','base26','trim26','uv26','lots'].forEach((k,i)=>g.setAttribute(k,new T.InterleavedBufferAttribute(buf,4,i*4)))
   g.instanceCount=1
   const m=row.mesh=new T.Mesh(g,b.material);m.frustumCulled=false;p.mesh.add(m)
  }
 }
 function take(s){
  const p={s,mesh:new T.Group(),rows:select(s)}
  p.restore=()=>{active.delete(s);rebuild();for(const m of p.mesh.children)m.geometry.dispose()}
  active.set(s,p);rebuild();draw(p);return p
 }
 return {can:s=>!!data.rows4[s.i],take,sync(){for(const p of active.values())draw(p)},dispose(){active.clear();rebuild()}}
}

// 5·6층. 화면 바깥으로 나간 가구는 GPU 목록에서 빠진다. 목록이 갱신될 때만
// 다시 찾는다. 선반 원본의 꼭짓점은 못 움직이게 두고 해당 세모 번호만 일시적으로 접는다.
function retailStream6(T,root,data){
 let mesh
 root.traverse(m=>{if(m.isMesh&&/^(5F · individual merchandise|6F · stock · local section)/.test(m.name))mesh=m})
 if(!mesh)throw Error(data.floor+' 상품 그리기 묶음 없음')
 let last,version=-1,count=0,boxes=[]
 const active=new Map()
 function collect(piece){
  const g=mesh.geometry,idx=g.index,I=idx.array,p=g.attributes.position,B=p.data,A=B.array,n=B.stride
  const s=piece.s,c=Math.cos(s.yaw),t=Math.sin(s.yaw),x=s.at[0]-260,y=s.at[1]-data.ground,z=s.at[2]-18
  const [w,h,d]=s.size.map(v=>v*.5+.003)
  const radius=Math.hypot(w,h,d),ok=v=>{
   const i=v*n,dx=A[i]-x,dz=A[i+2]-z
   return Math.abs(A[i+1]-y)<h&&Math.abs(c*dx-t*dz)<w&&Math.abs(t*dx+c*dz)<d
  }
  let start=-1,end=-1,from=-1,to=-1
  const best=()=>{if(to-from>end-start){start=from;end=to}from=to=-1}
  for(const b of boxes){
   if(x+radius<b[2]||x-radius>b[3]||y+radius<b[4]||y-radius>b[5]||z+radius<b[6]||z-radius>b[7])continue
   for(let i=b[0];i<b[1];i+=3)if(ok(I[i])&&ok(I[i+1])&&ok(I[i+2])){
    if(i!==to)best()
    if(from<0)from=i
    to=i+3
   }
  }
  best()
  if(start<0||end-start<6)return
  const save=I.slice(start,end)
  if(!piece.mesh){
   const verts=new Map(),geo=new T.BufferGeometry(),local=[]
   for(const i of save){if(!verts.has(i))verts.set(i,verts.size);local.push(verts.get(i))}
   const copy=new Float32Array(n*verts.size)
   for(const [i,j] of verts){
    copy.set(A.subarray(i*n,i*n+n),j*n)
    copy[j*n]-=x;copy[j*n+1]-=y;copy[j*n+2]-=z
   }
   const attr=new T.InterleavedBuffer(copy,n)
   for(const [key,a] of Object.entries(g.attributes))geo.setAttribute(key,new T.InterleavedBufferAttribute(attr,a.itemSize,a.offset,a.normalized))
   geo.setIndex(local)
   piece.mesh=new T.Mesh(geo,mesh.material);piece.mesh.frustumCulled=false
   piece.node.add(piece.mesh)
  }
  piece.save={start,save,idx}
  I.fill(I[start],start,end);upload(idx)
 }
 function upload(idx){
  idx.updateRange.offset=0;idx.updateRange.count=count;idx.needsUpdate=true;version=idx.version
 }
 function sync(){
  if(!active.size)return
  const geo=mesh.geometry,idx=geo.index
  if(!idx||!mesh.visible||!geo.drawRange.count)return
  if(idx!==last||idx.version!==version||count!==geo.drawRange.count){
   last=idx;version=idx.version;count=geo.drawRange.count;boxes=[]
   for(const p of active.values())p.save=null
   const v=geo.attributes.position.data,a=v.array,n=v.stride
   for(let i=0;i<count;i+=768){
    const end=Math.min(count,i+768)
    let x=Infinity,y=x,z=x,X=-x,Y=X,Z=X
    for(let j=i;j<end;j++){
     const l=idx.array[j]*n
     x=Math.min(x,a[l]);X=Math.max(X,a[l]);y=Math.min(y,a[l+1]);Y=Math.max(Y,a[l+1]);z=Math.min(z,a[l+2]);Z=Math.max(Z,a[l+2])
    }
    boxes.push([i,end,x,X,y,Y,z,Z])
   }
  }
  for(const p of active.values())if(!p.save)collect(p)
 }
 function take(s){
  const node=new T.Group(),piece={node,s}
  active.set(s,piece);sync()
  return {mesh:node,restore(){
   const q=piece.save
   if(q&&q.idx===mesh.geometry.index&&q.idx.version===version){q.idx.array.set(q.save,q.start);upload(q.idx)}
   piece.mesh?.geometry.dispose();active.delete(s)
   if(!active.size){last=null;boxes=[]}
  }}
 }
 return {can:()=>true,take,sync,dispose(){active.clear();boxes=[]}}
}
