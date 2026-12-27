// AN'S. Wide orthographic sections of the staff canteen and VIP floor.
// All detail meshes, other storeys and the street camera keep their own passes.
;(function(){
'use strict'
// Separate 13F, 16F and 17F backgrounds, a visibility set per original static triangle,
// 16 azimuths x 4 elevations. Bits overlap adjacent viewing cones.
// This table has no pixels, materials, camera poses or furniture placement.
const table={"out":[8766,0,0,0],"inn":[7458,0,5844,0],"rim":[43320,0,10816,0],"vc":[97218,0,39696,0],"box":[37752,0,104508,0],"yard.structure":[96174,0,129676,0],"4F · 노을 언덕":[38519,54555,193792,1],"테라스 카페 4–7F":[67827,103707,270830,0],"R11 solid":[33020,49632,339968,1],"R19.8 · sloping eaves and links":[15386,23076,406008,0],"cw":[9318,9318,421392,0],"Wide · Sky":[26802,43254,427604,0],"Wide · Deck":[2786,4284,456440,0],"Wide · Trees":[100732,54486,459296,0],"16/inn":[7458,0,495620,0],"16/rim":[43320,0,500592,0],"16/vc":[97218,0,529472,0],"16/box":[37752,0,594284,0],"16/R11 solid":[33020,49632,619452,1],"16/R19.8 · sloping eaves and links":[15386,23076,685492,0],"13/out":[8766,0,700876,0],"13/inn":[7458,0,706720,0],"13/rim":[43320,0,711692,0],"13/vc":[97218,0,740572,0],"13/box":[37752,0,805384,0],"13/yard.structure":[96174,0,830552,0],"13/4F · 노을 언덕":[38519,54555,894668,1],"13/테라스 카페 4–7F":[67827,103707,971706,0],"13/R11 solid":[33020,49632,1040844,1],"13/R19.8 · sloping eaves and links":[15386,23076,1106884,0],"13/cw":[9318,9318,1122268,0],"13/Wide · Sky":[26802,43254,1128480,0],"13/Wide · Deck":[2786,4284,1157316,0],"13/Wide · Trees":[100732,54486,1160172,0]};
let masks
// 13~17층만 쓰는 표라 따로 받음(3~12층은 540KB 를 안 받음). 못 받으면 표 없이 전부 그림.
async function expand(){
 if(!globalThis.DecompressionStream)return
 const res=await fetch('packs/wide28-see.bin?v='+packV26('wide28-see.bin'))
 if(res.ok)masks=new Uint32Array(await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
}
// ── 2026-12-23 모든 층 공통(12층 아래로) ──
// 층마다 packs/see-<층>.bin: 방향 16×높이 4칸에서 '한 번이라도 보이는 세모'만 적은 표(굽기 tools/see_bake.py).
// 모형의 점 자리로 지문을 떠서, 모형이 조금이라도 바뀌면 그 모형은 표를 안 쓰고 전부 그림(구멍이 안 남). 파일이 없어도 그대로 돌아감.
const sheets=new Map()
function see(level){
 if(!sheets.has(level)){
  const slot={};sheets.set(level,slot)
  slot.ready=globalThis.DecompressionStream&&!globalThis.ANSSeeBake&&typeof PACK26!=='undefined'&&PACK26['see-'+level+'F']?fetch('packs/see-'+level+'F.bin?v='+packV26('see-'+level+'F.bin')).then(async res=>{
   if(!res.ok)return
   const raw=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
   const n=new DataView(raw).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,n)))
   let at=4+n;const bytes=new Uint8Array(raw),out={}
   for(const side of ['site']){
    const set=out[side]={need:head[side].need,items:new Map()}
    for(const [key,hash,count,own] of head[side].items){
     if(!own){set.items.set(key,{hash,count});continue}
     const b=new Uint8Array(count*8)
     for(let k=0;k<8;k++){let last=0;for(let i=0;i<count;i++){last^=bytes[at++];b[i*8+k]=last}}
     set.items.set(key,{hash,count,bits:new Uint32Array(b.buffer)})
    }
   }
   slot.data=out
  }).catch(()=>{}):Promise.resolve()
 }
 return sheets.get(level)
}
const prints=new WeakMap()
function fingerprint(g){
 const a=g.attributes.position;let q=prints.get(a)
 if(!q||q.v!==a.version){
  const s=new Int32Array(a.array.buffer,a.array.byteOffset,a.array.byteLength>>2);let h=0x811c9dc5|0
  for(let i=0;i<s.length;i++)h=Math.imul(h^(s[i]+0x200>>10),0x01000193)
  prints.set(a,q={v:a.version,h})
 }
 return q.h
}
function start(C){
 const T=C.THREE,level=C.floor12,vip=level===17,all=level<13
 let masked=null
 if(all)see(level)
 const slots=new Map(),scratch=new Map(),free=[],undo=[]
 const pv=new T.Matrix4(),local=new T.Matrix4(),tmpM=new T.Matrix4(),axis=new T.Vector3(),sight=new T.Vector3()
 const v=new T.Vector3(),N=new T.Matrix3(),fr=new T.Frustum()
 let span,scale,street,cam,sector,bit
 const ball=new T.Sphere()
 const off=o=>{if(o.visible){o.visible=false;undo.push(()=>o.visible=true)}}
 function inPlace(o,g){
  const src=o.geometry;o.geometry=g
  undo.push(()=>o.geometry=src)
 }
 function update(g,k){
  g.setDrawRange(0,k)
  if(k){g.index.updateRange.offset=0;g.index.updateRange.count=k;g.index.needsUpdate=true}
 }
 function indexed(g,n,cap){
  const idx=new T.BufferAttribute(n>65534?new Uint32Array(cap):new Uint16Array(cap),1)
  g.setIndex(idx.setUsage(T.DynamicDrawUsage))
  return idx.array
 }
 // 점 자료를 합칠 때 three 의 fromBufferAttribute·applyMatrix·setXYZ 와 같은 셈을 배열에서 바로 함(결과 숫자는 같고 빠름).
 const plain=a=>a&&a.array instanceof Float32Array&&!a.isInterleavedBufferAttribute&&!a.normalized&&a.itemSize===3
 function place(from,to,base,count,e){
  const [a,b,c,d,f,g,h,i,j,k,l,m,n,o,p,q]=e
  for(let s=0,t=base*3,z=count*3;s<z;s+=3,t+=3){
   const x=from[s],y=from[s+1],w=from[s+2],r=1/(d*x+i*y+m*w+q)
   to[t]=(a*x+f*y+j*w+n)*r;to[t+1]=(b*x+g*y+k*w+o)*r;to[t+2]=(c*x+h*y+l*w+p)*r
  }
 }
 function aim(from,to,base,count,e){
  const [a,b,c,d,f,g,h,i,j]=e
  for(let s=0,t=base*3,z=count*3;s<z;s+=3,t+=3){
   const x=from[s],y=from[s+1],w=from[s+2],u=a*x+d*y+h*w,v=b*x+f*y+i*w,q=c*x+g*y+j*w,r=1/(Math.sqrt(u*u+v*v+q*q)||1)
   to[t]=u*r;to[t+1]=v*r;to[t+2]=q*r
  }
 }
 // Own only the index buffer. Source vertex attributes belong to the floor.
 function alternate(g){
  let a=scratch.get(g)
  if(!a){
   a=new T.BufferGeometry()
   for(const [k,x] of Object.entries(g.attributes))a.setAttribute(k,x)
   indexed(a,g.attributes.position.count,g.index?.count||g.attributes.position.count)
   a.boundingSphere=g.boundingSphere
   scratch.set(g,a)
   free.push(()=>{a.attributes={};a.dispose()})
  }
  // The transition attribute is attached lazily on first approach.
  if(g.attributes.lodSide&&!a.attributes.lodSide)a.setAttribute('lodSide',g.attributes.lodSide)
  return a
 }
 function present(g){
  const r=g.drawRange,idx=g.index
  return Math.max(0,Math.min((idx?idx.count:g.attributes.position.count)-r.start,r.count))
 }
 // Pixel footprint, side and frustum rejection. Index order stays stable.
 function trim(o,tolerance=0,mask=false,duplex=false,one=false,weight=scale){
  if(!o.visible||o.isInstancedMesh||!o.isMesh)return
  const g=o.geometry,a=g.attributes.position
  if(!a||a.isInterleavedBufferAttribute||a.itemSize!==3||g.groups.length&&Array.isArray(o.material))return
  const ix=g.index,p=a.array,org=ix?.array,r=g.drawRange.start,n=present(g),end=n+r
  if(n<3||n%3)return
  const seen=masked&&masked.get(o)
  const record=mask&&!all&&masks&&table[vip?o.name:level+'/'+o.name]||!all&&!vip&&/^(4F ·|테라스 카페|yard\.|Wide · )/.test(o.name)&&table['13/'+o.name] /* 14~16층 표에 없는 낮은 정원·테라스는 더 낮게 잘린 13층 표(더 많이 보이는 쪽)로. 벽·지붕은 13층 위가 빠져 있어 안 씀 */
  const test=record&&a.count===record[0]&&(ix?.count||0)===record[1]
  const out=alternate(g),dst=out.index.array
  fr.setFromProjectionMatrix(local.multiplyMatrices(pv,o.matrixWorld))
  const planes=fr.planes,m=o.matrixWorld.elements
  axis.copy(sight).transformDirection(tmpM.copy(o.matrixWorld).invert())
  const u=axis.x,v=axis.y,w=axis.z
  const mtl=o.material,back=mtl.side===T.BackSide,front=one||back||mtl.side===T.FrontSide // 뒷면 판(화면 뒤 짙은 판)은 뒤에서 볼 때만. 합칠 때 양면이 되어도 앞 그림을 덮지 않음
  const plane=mtl.clippingPlanes?.[0],cap=!g.attributes.treeY18&&plane?.normal.y<-.999?plane.constant-m[13]+.1:Infinity
  const limit=0 // 크기로는 안 뺌(12/25 '멀리서도 자세히'): 한 점보다 작은 면도 모이면 화분 나무·난간·마네킹이 됨
  const press=g.attributes.fvw?.array,sink=[0,1,2,3].map(l=>Math.max(0,-2.4*planes[l].normal.y)) // 앞벽은 셰이더가 2.4 m까지 낮춤: 낮춘 자리도 화면 안인지 봄
  let k=0
  for(let pass=duplex?-1:0;pass<1;pass++){
   next:for(let j=r;j<end;j+=3){
    const i0=org?org[j]:j
    if(seen&&!(seen[2*(org?org[j]:j)+sector]&bit))continue
    if(test&&!(masks[record[2]+2*(record[3]?i0:j/3)+sector]&bit))continue
    const i1=org?org[j+1]:j+1,i2=org?org[j+2]:j+2
    const a=i0*3,b=i1*3,c=i2*3
    const ax=p[a],ay=p[a+1],az=p[a+2],bx=p[b],by=p[b+1],bz=p[b+2],cx=p[c],cy=p[c+1],cz=p[c+2]
    if(ay>cap&&by>cap&&cy>cap)continue
    const x=bx-ax,y=by-ay,z=bz-az,X=cx-ax,Y=cy-ay,Z=cz-az
    const A=(y*Z-z*Y)*u+(z*X-x*Z)*v+(x*Y-y*X)*w
    if((back?-A:front?A:Math.abs(A))<=limit)continue
    if(duplex&&((pass<0)!==(A<0)))continue
    for(let l=0;l<4;l++){
     const plane=planes[l],norm=plane.normal,px=norm.x,py=norm.y,pz=norm.z,d=-plane.constant-.18-(press&&press[i0]>.5&&press[i0]<20.5?sink[l]:0)
     if(ax*px+ay*py+az*pz<d&&bx*px+by*py+bz*pz<d&&cx*px+cy*py+cz*pz<d)continue next
    }
    dst[k++]=i0;dst[k++]=pass<0?i2:i1;dst[k++]=pass<0?i1:i2
   }
  }
  if(!k){off(o);return}
  if(k!==n||duplex){update(out,k);inPlace(o,out)}
  if(duplex){
   const was=mtl.side;mtl.side=T.FrontSide;undo.push(()=>mtl.side=was)
  }
 }
 // Join opaque meshes with one material and identical model-space origins.
 // Reuse all authored attributes. Only moving positions need to be refreshed.
 function join(key,items){
  if(items.length<2)return
  const o=items.find(x=>x.visible)
  if(!o)return
  if(items.some(m=>m.material!==o.material||!o.matrixWorld.equals(m.matrixWorld)))return
  let pack=slots.get(key)
  if(!pack){
   const g=new T.BufferGeometry(),offset=new Map(),store=[]
   let base=0,capacity=0
   for(const x of items){
    offset.set(x.id,base)
    const src=x.geometry
    base+=src.attributes.position.count;capacity+=src.index?.count||src.attributes.position.count
   }
   for(const [at,a]of Object.entries(o.geometry.attributes)){
    const dst=new T.BufferAttribute(new a.array.constructor(base*a.itemSize),a.itemSize,a.normalized)
    for(const x of items){
     const src=x.geometry.attributes[at];if(!src){g.dispose();return}
     const pos=offset.get(x.id)*a.itemSize
     dst.array.set(src.array,pos);store.push({src,dst,pos,rev:src.version})
    }
    g.setAttribute(at,dst)
   }
   indexed(g,base,capacity);free.push(()=>g.dispose())
   slots.set(key,pack={g,offset,store})
  }
  const {g,offset,store}=pack
  if(items.some(x=>!offset.has(x.id)))return
  for(const a of store)if(a.src.version!==a.rev){a.dst.array.set(a.src.array,a.pos);a.dst.needsUpdate=true;a.rev=a.src.version}
  let k=0
  for(const x of items){
   if(!x.visible)continue
   let e=x.geometry,d=e.drawRange.start,u=present(e)+d,id=e.index?.array,h=offset.get(x.id)
   for(let i=d;i<u;i++)g.index.array[k++]=h+(id?id[i]:i)
   if(x!==o)off(x)
  }
  const was=o.frustumCulled;o.frustumCulled=false
  undo.push(()=>o.frustumCulled=was);update(g,k);inPlace(o,g)
 }
 // The lift system parks inactive moving parts far under the building.
 // Combine the active boxes; restore the cars and their animation callbacks.
 function lifts(items){
  if(!items.length)return
  const first=items[0],par=first.parent
  let m=slots.get('lifts')
  if(!m){
   const n=items.reduce((a,b)=>a+b.instanceMatrix.count,0),g=new T.BoxGeometry()
   const ix=g.index.array
   g.setIndex([...ix.slice(0,6),...ix.slice(12,18),...ix.slice(24,30)])
   m=new T.InstancedMesh(g,first.material,n)
   m.name='Wide · EV';m.frustumCulled=false;m.visible=false
   m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*n),3)
   m.matrixAutoUpdate=false;m.matrix.copy(first.matrix)
   par.add(m);slots.set('lifts',m);free.push(()=>{m.removeFromParent();m.dispose();g.dispose()})
  }
  axis.copy(sight).transformDirection(tmpM.copy(first.matrixWorld).invert())
  const mat=m.instanceMatrix.array,col=m.instanceColor.array
  const face=(a,j)=>axis.x*a[j]+axis.y*a[j+1]+axis.z*a[j+2]<0?-1:1
  fr.setFromProjectionMatrix(local.multiplyMatrices(pv,first.matrixWorld))
  let k=0
  for(const item of items){
   const a=item.instanceMatrix.array,b=item.instanceColor.array
   for(let i=0;i<item.count;i++){
    let j=i*16;if(a[j+13]<-100)continue
    ball.center.set(a[j+12],a[j+13],a[j+14])
    ball.radius=.87*tmpM.fromArray(a,j).getMaxScaleOnAxis()+.05
    if(!fr.intersectsSphere(ball))continue
    for(let t=0;t<16;t++)mat[16*k+t]=a[j+t]
    const x=face(a,j),y=face(a,j+4),z=face(a,j+8),swap=x*y*z<0
    for(let t=0;t<3;t++){
     mat[16*k+(swap?8:0)+t]=x*a[j+t];mat[16*k+4+t]=y*a[j+4+t];mat[16*k+(swap?0:8)+t]=z*a[j+8+t]
     col[3*k+t]=b[3*i+t]
    }
    k++
   }
   off(item)
  }
  m.count=k;m.visible=k>0;undo.push(()=>m.visible=false)
  if(k)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
 }
 // The fixed sky court uses one family of finishes with different transforms.
 function fixed(key,items,parent,material,attrs){
  if(!items.length)return
  // Sky-court seats and trees already switch geometry in their own
  // source packs. Keep the submitted version in sync when zooming back.
  items.sort((a,b)=>a.id-b.id)
  const token=key+':'+items.map(o=>o.geometry.id).join('/')
  let m=slots.get(token)
  if(!m){
   const g=new T.BufferGeometry()
   const size=items.reduce((s,x)=>s+x.geometry.attributes.position.count*(x.count??1),0)
   let total=0
   for(const x of items)total+=(x.count??1)*present(x.geometry)
   const ix=new (size>65534?Uint32Array:Uint16Array)(total)
   let base=0,j=0
   for(const k of attrs){
    const a=items[0].geometry.attributes[k]
    g.setAttribute(k,new T.Float32BufferAttribute(new Float32Array(size*a.itemSize),a.itemSize))
   }
   const matrix=new T.Matrix4(),lead=attrs.includes('finishSky198')?items[0]:null // 하늘 마당 재질은 제 자리값(바닥 높이 0)으로 줄무늬·가운데 길을 그림: 합쳐도 첫 물건의 자리 틀을 그대로 써야 멀리서 길이 안 사라짐
   const inv=new T.Matrix4().copy((lead||parent).matrixWorld).invert()
   for(const o of items){
    const src=o.geometry,att=src.attributes,count=att.position.count
    for(let i=0;i<(o.count??1);i++){
     matrix.multiplyMatrices(inv,o.matrixWorld)
     if(o.isInstancedMesh){o.getMatrixAt(i,tmpM);matrix.multiply(tmpM)}
     N.getNormalMatrix(matrix)
     for(const k of attrs){
      const a=att[k],t=g.attributes[k]
      if(!a)continue
      if((k==='position'||k==='normal')&&plain(a)&&plain(t)){(k==='position'?place:aim)(a.array,t.array,base,count,(k==='position'?matrix:N).elements)}
      else if(k==='position'||k==='normal'){
       for(let l=0;l<count;l++){
        v.fromBufferAttribute(a,l)
        if(k==='position')v.applyMatrix4(matrix);else v.applyMatrix3(N).normalize()
        t.setXYZ(l+base,v.x,v.y,v.z)
       }
      }else if(k==='stairEdges'&&a.isInstancedBufferAttribute){
       for(let l=0;l<count;l++)t.setXYZW(l+base,a.getX(i),a.getY(i),a.getZ(i),a.getW(i))
      }else if(k==='color'&&o.instanceColor){
       const c=o.instanceColor
       for(let l=0;l<count;l++){
        const r=c.getX(i),s=c.getY(i),b=c.getZ(i)
        t.setXYZ(base+l,a.getX(l)*r,a.getY(l)*s,a.getZ(l)*b)
       }
      }else t.array.set(a.array,base*a.itemSize)
     }
     const start=src.drawRange.start,end=start+present(src),idx=src.index?.array
     for(let l=start;l<end;l++)ix[j++]=base+(idx?idx[l]:l)
     base+=count
    }
   }
   g.setIndex(new T.BufferAttribute(ix,1))
   m=new T.Mesh(g,material);m.name='Wide · '+key;m.visible=false;m.frustumCulled=false
   if(lead){m.matrixAutoUpdate=false;m.matrix.copy(parent.matrixWorld).invert().multiply(lead.matrixWorld)}
   parent.add(m);m.updateMatrixWorld(true);slots.set(token,m);free.push(()=>{m.removeFromParent();g.dispose()})
  }
  for(const o of items)off(o)
  m.visible=true;undo.push(()=>m.visible=false)
  return m
 }
 function rooms16(){
   const deck=C.scene.getObjectByName('16F · a25')
   const source=deck.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.material.isShaderMaterial&&!o.material.transparent&&o.geometry.attributes.attr25&&!o.name.startsWith('A26 ·')&&!o.name.startsWith('A25 · 가까운'))
   join('16F',source)
 }
 function interior(list,W){
  const signs=list.filter(o=>o.material.isMeshBasicMaterial&&!o.material.transparent&&!o.isInstancedMesh&&/^(EV · active|A25 · 단면 유리|R11 lamp$|R11 tex)/.test(o.name))
  const solid=[],elev=[]
  const shell13=level===13?list.filter(o=>o.material.isMeshLambertMaterial&&!o.material.map&&!o.isInstancedMesh&&!o.material.transparent&&(!o.name||o.name==='R20 · 바깥벽 채움')):null
  for(const o of list){
   const k=o.name
   if(k.startsWith('EV · car'))elev.push(o)
   else if(/^17F · .* solid$/.test(k)){
    trim(o,k.includes('전체')?.0045:.012)
    if(o.visible)solid.push(o)
   }else if(k==='R11 solid')trim(o,level===13?.034:.015)
   else if(k==='14F · 실내')trim(o)
   else if(o.material.transparent&&o.material.side===T.DoubleSide&&o.material.isMeshBasicMaterial)trim(o,0,false,true)
   else if(k==='17F · VIP pane'||level===16&&k==='A25 · glass')trim(o,0,false,true)
   else if(k==='R11 lamp'||o.userData.wall18)trim(o,.004)
   else if(o.material.isMeshBasicMaterial&&!o.material.transparent)trim(o)
  }
  if(shell13)surfaces(W,shell13,false,'liners')
  if(level===16){
   rooms16()
  }
  if((vip||level===16||level===13)&&span>=80)surfaces(W,signs,true)
  lifts(elev)
  if(span>=54)join('VIP',solid)
 }
 // The 14F exterior is already restricted by view26. Only remove
 // offscreen planting and gather the remaining sky-court instances.
 function site14(list){
  if(globalThis.ANSSeason38)list=list.filter(o=>!globalThis.ANSSeason38.keep(o))
  const sky=[]
  for(const o of list){
   if((level===15||level===13)&&span>=54&&o.isInstancedMesh&&/^Planting /.test(o.name)){
    // The instance transform has already been applied to these positions.
    // Preserve the shoot lighting and original clipping per planting bed.
    const key='leaf15.'+o.material.id
    if(!slots.has(key)){
     const mat=o.material.clone(),source=o.material
     mat.onBeforeCompile=(sh,renderer)=>{
      source.onBeforeCompile(sh,renderer)
      sh.vertexShader=sh.vertexShader.replace('(instanceMatrix * vec4(transformed, 1.)).xz','transformed.xz')
     }
     mat.customProgramCacheKey=()=> 'A26 plant world position'
     slots.set(key,mat);free.push(()=>mat.dispose())
    }
    trim(fixed('Foliage/'+o.id,[o],o.parent,slots.get(key),['position','normal','color','uv','stairEdges']),.035)
    continue
   }
   if(o.isInstancedMesh){
    if(o.parent?.name==='북쪽 아치 · 공용 라운지 8F'&&o.geometry.attributes.finishSky198){
     sky.push(o);continue
    }
    const g=o.geometry
    if(!g.boundingSphere)g.computeBoundingSphere()
    fr.setFromProjectionMatrix(local.multiplyMatrices(pv,o.matrixWorld))
    let i=0
    for(;i<o.count;i++){
     o.getMatrixAt(i,tmpM);ball.copy(g.boundingSphere).applyMatrix4(tmpM);ball.radius+=.9
     if(fr.intersectsSphere(ball))break
    }
    if(i===o.count)off(o)
    continue
   }
   if(o.name!=='World horizon 26')trim(o,level===13?(o.name==='rim'?.05:.011):level===15?(o.name==='rim'?.022:.006):0)
  }
  if(sky.length)trim(fixed('Court',sky,sky[0].parent,sky[0].material,['position','normal','color','finishSky198']))
 }
 // Static opaque Lambert finishes. Keep the actual UVs, dusk emissive terms
 // and pavement light map. The original vertex buffers are not changed.
 function surfaces(W,items,signs=false,key=signs?'indicators':'finishes'){
  if(items.length<2)return
  let pack=slots.get(key)
  if(!pack){
   const lit=items.find(o=>o.material.lightMap)?.material
   const mat=signs?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,alphaTest:.42})
    :new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,lightMap:lit?.lightMap??null})
   const entries=new Map(),glows=[]
   const g=new T.BufferGeometry(),inv=new T.Matrix4().copy(W.matrixWorld).invert()
   let n=0,cap=0
   for(const o of items){
    const a=o.geometry.attributes
    entries.set(o.id,n)
    n+=a.position.count;cap+=o.geometry.index?.count??a.position.count
   }
   const attr=(name,num)=>{const a=new T.BufferAttribute(new Float32Array(n*num),num);g.setAttribute(name,a);return a}
   const pos=attr('position',3),norm=attr('normal',3),col=attr('color',3),uv=attr('uv',2),uv2=attr('uv2',2),family=attr('family',1)
   const tex=new T.Vector2()
   let declarations='',sample='',textureCount=0
   const uniforms={}
   for(const o of items){
    const a=o.geometry.attributes,m=o.material,h=entries.get(o.id)
    tmpM.multiplyMatrices(inv,o.matrixWorld);N.getNormalMatrix(tmpM)
    let tag=0
    const fill=level!==13&&level!==14&&/바깥벽 채움/.test(o.name)?1.27:1 // 멀리서 합쳐 그릴 때 채운 바깥벽이 옆 벽보다 한 톤 어두워 칸칸이 갈려 보였음(12/25)
    if(m.map){
     m.map.updateMatrix()
     tag=++textureCount
     declarations+='uniform sampler2D finish'+tag+';\n'
     uniforms['finish'+tag]={value:m.map}
     sample+='if(abs(finishID-'+tag+'.)<.4){vec4 texel=texture2D(finish'+tag+',finishUV);'+(m.alphaTest>0?'if(texel.a<'+m.alphaTest.toFixed(3)+')discard;':'')+'diffuseColor*=texel;'/* 12/24: 글자 그림(전기차·경차·충전 그림)의 투명한 곳을 원래 재질처럼 버림 — 합친 판에서는 검은 네모로 나왔음 */
     if(m.emissiveMap||m.emissive?.getHex()){
      const value=m.emissive.clone()
      glows.push({m,value});uniforms['glow'+tag]={value}
      declarations+='uniform vec3 glow'+tag+';\n'
      sample+='totalEmissiveRadiance=glow'+tag+(m.emissiveMap?'*texel.rgb;':';')
     }
     sample+='}\n'
    }
    const fast=plain(a.position)&&(!a.normal||plain(a.normal))&&!(m.vertexColors&&a.color&&!plain(a.color)),F=a.color&&m.vertexColors?null:[m.color.r*fill,m.color.g*fill,m.color.b*fill]
    if(fast){
     const M=a.position.count
     place(a.position.array,pos.array,h,M,tmpM.elements);if(a.normal)aim(a.normal.array,norm.array,h,M,N.elements)
     if(F)for(let j=h*3,z=(h+M)*3;j<z;j+=3){col.array[j]=F[0];col.array[j+1]=F[1];col.array[j+2]=F[2]}else col.array.set(M*3===a.color.array.length?a.color.array:a.color.array.subarray(0,M*3),h*3)
    }
    if(!fast||tag||a.uv2&&m.lightMap)for(let i=0;i<a.position.count;i++){
     const j=i+h
     if(!fast){v.fromBufferAttribute(a.position,i).applyMatrix4(tmpM);pos.setXYZ(j,v.x,v.y,v.z)
     if(a.normal){v.fromBufferAttribute(a.normal,i).applyMatrix3(N).normalize();norm.setXYZ(j,v.x,v.y,v.z)}
     if(a.color&&m.vertexColors)col.setXYZ(j,a.color.getX(i),a.color.getY(i),a.color.getZ(i))
     else col.setXYZ(j,m.color.r*fill,m.color.g*fill,m.color.b*fill)}
     if(tag){tex.fromBufferAttribute(a.uv,i).applyMatrix3(m.map.matrix);uv.setXY(j,tex.x,tex.y);family.setX(j,tag)}
     if(a.uv2&&m.lightMap)uv2.setXY(j,a.uv2.getX(i),a.uv2.getY(i))
    }
   }
   mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms)
    const vary='varying float finishID;varying vec2 finishUV;\n'
    s.vertexShader='attribute float family;'+vary+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfinishID=family;finishUV=uv;')
    s.fragmentShader=vary+declarations+s.fragmentShader.replace('#include <map_fragment>',sample)
   }
   mat.customProgramCacheKey=()=>sample
   indexed(g,n,cap)
   const batch=new T.Mesh(g,mat);batch.frustumCulled=false;batch.name='Wide · '+key;batch.visible=false
   W.add(batch);free.push(()=>{batch.removeFromParent();g.dispose();mat.dispose()})
   slots.set(key,pack={g,mat,batch,lit,glows,entries})
  }
  const {batch,entries,g,mat,lit,glows}=pack
  if(lit)mat.lightMapIntensity=lit.lightMapIntensity
  for(const {m,value} of glows)value.copy(m.emissive).multiplyScalar(m.emissiveIntensity)
  let n=0
  for(const o of items){
   if(!o.visible||!entries.has(o.id))continue
   const h=entries.get(o.id),src=o.geometry,i=src.index?.array,start=src.drawRange.start,end=start+present(src)
   for(let k=start;k<end;k++)g.index.array[n++]=h+(i?i[k]:k)
   off(o)
  }
  update(g,n);batch.visible=n>0;undo.push(()=>batch.visible=false)
 }
 function site17(list,W){
  if(globalThis.ANSSeason38)list=list.filter(o=>!globalThis.ANSSeason38.keep(o))
  const finishes=list.filter(o=>o.material.isMeshLambertMaterial&&(o.material.map||!o.material.emissive?.getHex())/* 스스로 밝힌 처마 돌(14·15층)은 합치면 어두워짐 */&&/^(wood$|grass$|door$|poster$|yard\.(asphalt|paving|structure)$|B13 · sealed|R19\.8 · sloping|road\/(asphalt|paving)$)/.test(o.name))
  if(!vip)for(const o of list){
   if(o.material.isMeshLambertMaterial&&/^(5F · spine ribbons|yard[.](labels|paint)$)/.test(o.name))finishes.push(o)
  }
  const lounge=[],trees=[],lights=[],deck=[],glass=[]
  for(const o of list){
   const k=o.name,p=o.parent?.name||''
   if(p==='북쪽 아치 · 공용 라운지 8F'){
    // 안내판 그림 같은 것은 합치지 않고 제 모습 그대로(12/25: 이름으로 빼서 13~17층에서 메뉴판이 빈 판으로 보였음)
    if(o.material.isMeshBasicMaterial){if(!o.isInstancedMesh)lights.push(o)}
    else if(!o.geometry.attributes.finishSky198)continue
    else if(k==='하늘 마당 · 8층 다리와 데크'||k==='회랑 · 7층 통로')deck.push(o)
    else if(o.material.roughness<.2||/유리/.test(k))glass.push(o)
    else lounge.push(o)
    continue
   }
   if(/^Planting /.test(k)&&o.isInstancedMesh){trees.push(o);continue}
   if(k==='S-OUT'||(level===13||level===16)&&/^(5F · spine ribbons|R11 tex)/.test(k)){trim(o);continue}
   // 중정 문 유리·간판·바닥 글씨·등(예전엔 멀리서 이름으로 뺐음)도 그대로 보임(12/25)
   if((p==='roof'&&!/테라스 카페|노을 언덕/.test(k))||/^(cw17|R11 glass|R11 tex|R11 lamp|lamp$|yard\.screens|yard\.lamps)/.test(k)){trim(o);continue}
   if(k==='World horizon 26'||k==='Courtyard.halo')continue
   if(k==='R11 solid')trim(o,.077,true)
   else if(k==='box')trim(o,.105,true)
   else if(k==='vc'||k==='yard.structure')trim(o,.066,true,false,false,street)
   else if(k==='rim'||k==='out'||k==='inn'||k==='cw'||k==='logo')trim(o,level===13?(k==='rim'?.036:.02):(level===16||level===14)&&k==='rim'?.014:level===15&&k==='rim'?.024:.006,true)
   else if(k.startsWith('4F ·')||k.startsWith('테라스 카페'))trim(o,.084,true)
   else if(k.startsWith('R19.8'))trim(o,.016,true)
   else if(k==='yard.paint'||k.startsWith('road/'))trim(o,.018,true,false,false,street)
   else if(k==='yard.paving')trim(o,.01,true,false,false,street)
   else trim(o,.01,true)
  }
  surfaces(W,finishes)
  for(const [key,items,threshold]of [['Sky',lounge,.046],['Deck',deck,.03],['Rail',glass,.02],['Cove',lights,.01]]){
   if(!items.length)continue
   const m=fixed(key==='Cove'?key+items.map(o=>o.id).join('/'):key,items,items[0].parent,items[0].material,['position','normal','color','finishSky198'])
   trim(m,threshold,true)
  }
  if(trees.length){
   if(!slots.has('leaf')){
    const mat=trees[0].material.clone()
    mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal = normal * faceDirection;',''))}
    mat.customProgramCacheKey=()=> 'Wide · trees'
    slots.set('leaf',mat);free.push(()=>mat.dispose())
   }
   trim(fixed('Trees',trees,trees[0].parent,slots.get('leaf'),['position','normal','color','uv']),.095,true,false,false,street)
  }
 }
// ── 12층 아래 공통: 같은 재질끼리 한 번에, 안 보이는 세모(뒷면·화면 밖·늘 가려진 것)만 뺌. 이름으로 빼는 것은 없음.
 function sheet(list,side){
  const data=sheets.get(level)?.data?.[side],keys=new Map(),count=new Map()
  const slope=Math.asin(Math.min(1,sight.y))*180/Math.PI
  for(const o of list){
   if(o.isInstancedMesh||o.material.transparent||/^(Wide · Trees|R11 (lamp|tex|wc193))/.test(o.name)||!o.geometry.attributes.position||o.geometry.attributes.position.isInterleavedBufferAttribute)continue
   const stem=(o.parent?.name||'')+'/'+o.name+'/'+o.geometry.attributes.position.count,n=count.get(stem)||0
   count.set(stem,n+1);keys.set(o,stem+'#'+n)
  }
  if(globalThis.ANSSeeBake)return keys
  masked=null
  if(side!=='site')return keys // 층 안은 벽이 보는 방향마다 낮아졌다 높아졌다 해서 표를 안 씀
  if(!data||span<42||slope<14)return keys
  const have=new Map(),ok=new Set()
  for(const [o,key] of keys){
   const q=data.items.get(key)
   if(q&&q.count===o.geometry.attributes.position.count&&q.hash===fingerprint(o.geometry)){if(q.bits)have.set(o,q.bits);ok.add(key)}
  }
  if(data.need.every(k=>ok.has(k)))masked=have
  return keys
 }
 const first=items=>items.reduce((a,b)=>a.id<b.id?a:b).name
 const pick=(o,names)=>names.filter(k=>o.geometry.attributes[k])
 function family(list,W,inside){
  const left=[],byMat=new Map()
  for(const o of list){
   if(o.isInstancedMesh&&!inside&&!o.geometry.attributes.flowerHead&&(/^Planting /.test(o.name)||o.geometry.attributes.finishSky198)&&o.geometry.type==='BufferGeometry'){
    const k=o.material.uuid+(o.geometry.attributes.finishSky198?'/s':'/p');(byMat.get(k)||byMat.set(k,[]).get(k)).push(o);continue
   }
   if(!o.isInstancedMesh&&!inside&&o.geometry.attributes.finishSky198&&o.parent?.name==='북쪽 아치 · 공용 라운지 8F'){
    const k=o.material.uuid+'/s';(byMat.get(k)||byMat.set(k,[]).get(k)).push(o);continue
   }
   left.push(o)
  }
  for(const [k,items] of byMat){
   if(k.endsWith('/s')){left.push(fixed('Sky.'+first(items),items,items[0].parent,items[0].material,['position','normal','color','finishSky198']));continue}
   const src=items[0].material,key='leaf.'+src.id
   if(!slots.has(key)){
    const mat=src.clone()
    mat.onBeforeCompile=(sh,renderer)=>{src.onBeforeCompile(sh,renderer);sh.vertexShader=sh.vertexShader.replace('(instanceMatrix * vec4(transformed, 1.)).xz','transformed.xz')}
    mat.customProgramCacheKey=()=>'A26 plant world position'+src.customProgramCacheKey()
    slots.set(key,mat);free.push(()=>mat.dispose())
   }
   const mat=slots.get(key);for(const k of ['emissiveIntensity','opacity'])mat[k]=src[k];mat.color.copy(src.color)
   left.push(fixed('Trees.'+first(items),items,items[0].parent,mat,pick(items[0],['position','normal','color','uv','flowerHead','stairEdges'])))
  }
  return left
 }
 // 층 바닥보다 1 m 넘게 올라오는 것은(앞쪽은 1.2 m에서 잘림) 자르는 처리가 제 재질에 있으므로 합치지 않음(바깥 큰 광고판 등)
 const box=new T.Box3(),low=all?sectionFloors12[level-1].h+1:0
 function below(o){
  const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox()
  return box.copy(g.boundingBox).applyMatrix4(o.matrixWorld).max.y<=low
 }
 function common(list,W,inside){
  if(globalThis.ANSSeason38)list=list.filter(o=>!globalThis.ANSSeason38.keep(o))
  const boxes=[]
  list=family(list,W,inside).filter(o=>{
   if(inside&&o.isInstancedMesh&&o.name.startsWith('EV · car')&&o.geometry.type==='BoxGeometry'){boxes.push(o);return false}
   return !o.isInstancedMesh
  })
  const keys=sheet(list,inside?'floor':'site')
  if(globalThis.ANSSeeBake){globalThis.ANSSeeBake({list:list.filter(o=>keys.has(o)),keys,inside,W,C,T,fingerprint});return}
  const lambert=[],flat=[]
  for(const o of list){
   const m=o.material
   if(o.name==='World horizon 26'||o.name==='Plinth shadow')continue
   const twice=m.transparent&&m.side===T.DoubleSide&&m.isMeshBasicMaterial // 뒤·앞 두 번 그리던 유리를 같은 차례로 한 번에
   trim(o,0,false,twice,false,1) // 작은 면이라고 빼지 않음(12/25 광수 '멀리서도 자세히'): 촘촘한 마네킹이 멀리서 성기게 구멍 나 보였음. 안 보이는 면(뒷면·화면 밖)만 뺌
   if(!o.visible||m.transparent||o.renderOrder)continue
   if(inside){
    if(m.isMeshLambertMaterial&&!m.map&&(!o.name||o.name==='R20 · 바깥벽 채움'))lambert.push(o)
    else if(m.isMeshBasicMaterial&&/^(EV · active|R11 lamp$|R11 tex|A25 · 단면 유리)/.test(o.name)&&(!m.map||!m.alphaTest))flat.push(o)
   }else if(m.isMeshLambertMaterial&&/^(wood$|grass$|door$|poster$|yard\.(asphalt|paving|structure|lamps)$|B13 · sealed|road\/(asphalt|paving|paint)$|5F · spine ribbons)/.test(o.name)&&below(o))lambert.push(o)
   else if(m.isMeshBasicMaterial&&!m.alphaTest&&/^(S-OUT|S-CAFE|4F_|R11 (tex|lamp)|lamp$|$)/.test(o.name)&&below(o))flat.push(o)
  }
  surfaces(W,lambert,false,inside?'liners':'finishes')
  if(span>=80)surfaces(W,flat,true)
  if(boxes.length)lifts(boxes)
 }
 function pass(W,camera,render,inside){
  cam=camera;span=(cam.top-cam.bottom)/cam.zoom
  // Fit the same broad cutaway on tall and short phone screens.
  const width=(cam.right-cam.left)/cam.zoom
  const extent=Math.max(span,Math.min(190,2.15*width))
  // A very wide overview includes the whole block. Keep the section
  // furniture and the line of the roof sharper than distant street detail.
  const block=Math.min(1,Math.max(0,(width-115)/72))
  scale=Math.min(1.65,(extent/190)**2)*Math.min(1,Math.max(0,(span-(vip?40:54))/(vip?56:42)))
  if(level===13){
   // At shallow viewing angles each lower courtyard tier is visible.
   // Prefer small projected faces in the outer grounds for the extra reduction.
   const slope=Math.abs(cam.matrixWorld.elements[9])
   scale*=1.13+.38*Math.max(0,Math.min(1,(.8-slope)/.24))
  }
  street=Math.max(level===13?scale*2.9:scale,block*4.8)
  cam.getWorldDirection(sight).negate()
  const az=(Math.round(Math.atan2(sight.x,sight.z)*8/Math.PI)+16)%16
  const alt=Math.max(0,Math.min(3,Math.floor((Math.asin(Math.min(1,sight.y))*180/Math.PI-14)/19)))
  sector=alt>>1;bit=1<<(az+16*(alt&1))
  pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);W.updateMatrixWorld(true)
  const list=[]
  // vista26 caches the surface by its source geometry. Never give it
  // a temporary, camera-dependent index buffer as a new cache key.
  W.traverseVisible(o=>{
   // 차량의 position은 원점의 조각이고 실제 위치는 셰이더에서 정한다.
   if(o.isMesh&&!o.geometry?.isInstancedBufferGeometry&&o.name!=='Ground • west road • plinth'&&!o.name.startsWith('Wide · ')&&o.material.visible)list.push(o)
  })
  try{
   if(all)common(list,W,inside)
   else if(inside)interior(list,W)
   else if(Number.isFinite(C.cutHeight))site17(list,W)
   else site14(list)
   return render()
  }finally{
   for(let i=undo.length-1;i>=0;i--)undo[i]()
   undo.length=0
  }
 }
 return {
  // The same rigid room meshes work at eye height, without the distant
  // triangle filter. The animated doors and translucent partitions stay separate.
  close16(render){
   try{rooms16();return render()}finally{
    for(let i=undo.length-1;i>=0;i--)undo[i]()
    undo.length=0
   }
  },
  site:(W,camera,span,render)=>pass(W,camera,render,false),
  floor:(W,camera,span,render)=>pass(W,camera,render,true),
  dispose(){if(all)sheets.delete(level);else if(globalThis.ANS_MEMORY39){masks=null;ready39=null}for(const fn of free)fn();slots.clear();scratch.clear();free.length=0}
 }
}
// In the narrow interval above the original close-up boundary, give each
// screen sample to exactly one representation. Both use their own depth,
// texture and lighting. At either endpoint use the untouched floor shader.
function transition(T){
 const variants=new Map(),active=new Map(),weight={value:0}
 const seed='varying float lodSign;\n'
 function material(m){
  if(variants.has(m))return variants.get(m)
  const vertexShader=seed+'attribute float lodSide;\n'+m.vertexShader.replace(/void main\(\)\s*\{/,s=>s+'\nlodSign=lodSide;\n')
  const fragmentShader=seed+'uniform float wideMix;\n'+m.fragmentShader.replace(/void main\(\)\s*\{/,s=>s+`
   if(abs(lodSign)>.5){
    float t=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    ${m.uniforms.atlas14?'if(abs(lodSign)>1.5)t=clamp(1.-p14.y/3.26,.001,.999);':''}
    if((lodSign>0.)!=(t<wideMix))discard;
   }
  `)
  const out=new T.ShaderMaterial({uniforms:{...m.uniforms,wideMix:weight},vertexShader,fragmentShader,
   side:m.side,transparent:m.transparent,depthWrite:m.depthWrite,depthTest:m.depthTest,extensions:{...m.extensions}})
  out.name=m.name;out.map=m.map;out.forceSinglePass=m.forceSinglePass
  variants.set(m,out);return out
 }
 function restore(){for(const [o,m] of active)o.material=m;active.clear()}
 return {
  begin(t){restore();weight.value=t*t*(3-2*t);return t>0&&t<1},
  add(o,mark){
   const g=o.geometry
   if(!g.attributes.lodSide){
    const sides=new Int8Array(g.attributes.position.count)
    if(mark)mark(sides);else sides.fill(-1)
    g.setAttribute('lodSide',new T.BufferAttribute(sides,1))
   }
   active.set(o,o.material);o.material=material(o.material)
  },
  dispose(){restore();for(const m of variants.values())m.dispose();variants.clear()}
 }
}
const load39=()=>expand().catch(()=>{masks=null})
let ready39=typeof activeKey==='string'&&/^1[3-7]F$/.test(activeKey)?load39():null
globalThis.ANSWide28={start,transition,see,get ready(){return ready39??=load39()}}
})()
