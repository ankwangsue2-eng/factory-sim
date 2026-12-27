// Reuse the live department shell/site and the selected storey. Only the
// crossing surfaces receive a local clipping plane. No stencil or per-frame CSG.
// The sloped weather rim descends beyond the southern edge of the 17F slab.
// Its inward glazing is only useful outside. Remove its two returns from
// this section's draw index, without altering any original facade vertices.
function cutGlazing17(source,base,south){
 const p=source.attributes.position,index=[]
 for(let i=0;i<p.count;i+=3){
  const bottom=Math.min(p.getY(i),p.getY(i+1),p.getY(i+2))
  const z=Math.max(p.getZ(i),p.getZ(i+1),p.getZ(i+2))
  if(bottom>=base-.001&&z> -south+.002)continue
  index.push(i,i+1,i+2)
 }
 const clipped=source.clone();clipped.setIndex(index);return clipped
}
// R18. The top plane removes the next slab. Only tagged wall assemblies
// respond to the bearing. Furniture never supplies lid triangles.
function sectionWorld12(C,floor){
 const base=window.JYP_DATA.levels[floor-1],height=C.section12.cut
 const minY=floor>7?Math.min(...sectionFloors12[floor-1].plate.flat().map(q=>q[1])):-12
 const midY=(minY+78)*.5
 const view=globalThis.FLOORVIEW.section18(base+1.2),enabled={value:1}
 const stats={walls:0,faces:[0,0,0,0],furniture:0,hanging:0,columns:0,ceiling:height,front:1.2,rear:3.6,objectLimit:Math.min(base+3.4,height-.2),objectLids:0}
 // 1F is authored at y=0; the measured paving and leaf datum in the
 // site group is +0.29. Register the site once, retaining all local heights.
 const datum1910=floor===1?S.children.filter(o=>o!==C.scene&&!o.isLight&&
   (o===building.root||o.name==='dept_yard'||o.name==='Plinth shadow'||
   o.name==='Ground • west road • plinth'||/^(road\/|Planting)/.test(o.name)||
   (o.isGroup&&Math.abs(o.position.y-.3)<.001))).map(o=>[o,o.position.y]):[]
 function register1910(outdoor){
  for(const [o,y] of datum1910){
   const v=y-(outdoor?0:.29)
   if(o.position.y!==v){o.position.y=v;o.updateMatrix();o.updateMatrixWorld(true)}
  }
 }
 const shell=building.root,room=new T.Plane(new V(0,-1,0),height),outer=room.clone()
 const glaze=building.wallMeshes[4],uncut=glaze.geometry
 const reduced=floor===17?cutGlazing17(uncut,base,Math.min(...sectionFloors12[16].plate.flat().map(q=>q[1]))):null
 // Up to 7F the courtyard's inner wall and its lit windows are not drawn below
 // the section. Leave out their bronze frames as well: same buffers, shorter index.
 const frames26=floor<8?shell.children.find(o=>o.name==='vc')?.geometry:null
 function courtFrames26(show){
  if(!frames26?.userData.court26?.length)return
  if(!show&&!frames26.userData.open26){
   const n=frames26.attributes.position.count,hide=new Uint8Array(n),list=[]
   for(const [first,count] of frames26.userData.court26)hide.fill(1,first,first+count)
   for(let i=0;i<n;i++)if(!hide[i])list.push(i)
   frames26.userData.open26=new T.BufferAttribute(new Uint32Array(list),1)
  }
  frames26.setIndex(show?null:frames26.userData.open26)
 }
 const cut=[room],wall=[outer],surfaces=new Set(),mask=new Map(),changed=new Map()
 const remember=o=>{if(o&&!mask.has(o))mask.set(o,o.visible)}
 for(const o of [cin11.street.scene,cin11.deck.scene,ambient,sun]){remember(o);o.visible=false}
 // a24 H: 층 보기 넓게 볼 때(폭 30 m 넘음) 바깥 길 시설물(가로등·표지 기둥 등 한 덩어리 3.2만 △)은 몇 화소라 숨김 — 화면 차이 0.02 %, 가까이 보면 그대로.
 const furniture24=S.getObjectByName('road/street furniture');remember(furniture24)
 // 옥상 점검 사다리: 지붕을 걷어 낸 층 보기에서 허공에 남지 않게 함께 숨김
 const ladders26=window.FableRoof24?.root;if(ladders26){remember(ladders26);ladders26.visible=false}

 // Groups 1..4 are fixed outward normals (+X,+Z,-X,-Z). For interior
 // partitions use their own room centre, never the changing orbit target.
 const group=(x,y,a,cx=40,cy=midY)=>{
  let nx=Math.sin(a),nz=Math.cos(a)
  if((x-cx)*nx+(cy-y)*nz<0){nx=-nx;nz=-nz}
  return globalThis.FLOORVIEW.wallGroup(nx,nz)
 }
 // 바깥 곡벽 모서리. 벽 조각의 법선은 45° 근처에서 동·남이 번갈아 나와 한 조각만 높게 남았다.
 // 벽과 바깥 껍데기(광고판 포함)를 같은 45° 선 하나로 나눈다. 값 = 측량 외곽선 꼭짓점의 |x|-|y|.
 const split26={south:-7.14,north:-6.65}
 const cornerSide26=(x,y)=>{
  const X=x-40,Y=midY-y,t=Math.abs(X)-Math.abs(Y)-(Y>0?split26.south:split26.north)
  if(Math.abs(X)<23||Math.abs(t)>4)return 0
  return t>0?(X>0?1:3):(Y>0?2:4)
 }
 const radial=(x,y)=>globalThis.FLOORVIEW.wallGroup(x-40,midY-y)
 const normal={E:1,S:2,W:3,N:4}
 // A1(12/23) 벽에 걸린 것(그림·안내판·경보함)은 그 벽과 같은 조건으로 숨김.
 // 전에는 층 가운데에서 본 방향(radial)을 쓰거나 값이 없어, 벽은 낮아졌는데 걸린 것만 허공에 남았음.
 // 전시실처럼 벽 안쪽에 마감면이 따로 서 있으면(그 면은 뒤에서만 안 보임) 마감면이 등지는 방향을, 아니면 벽의 방향을 씀.
 // 계단 손잡이(#8C6A43)는 계단과 함께 남김.
 const hosts26=[],skins26=[],pics26=[],rail26=linear11('#8C6A43')
 const parts26=(g,fn)=>{   // 면 묶음에서 꼭짓점을 같이 쓰는 조각마다 상자를 구함
  const p=g.attributes.position,ix=g.index.array,b=new T.Box3(),v=new V()
  let a=0,z=-1
  const flush=()=>{if(z<a)return;b.makeEmpty();for(let i=a;i<=z;i++)b.expandByPoint(v.fromBufferAttribute(p,i));fn(b,a,z)}
  for(let i=0;i<ix.length;i+=3){
   const lo=Math.min(ix[i],ix[i+1],ix[i+2]),hi=Math.max(ix[i],ix[i+1],ix[i+2])
   if(lo>z){flush();a=lo;z=hi}else z=Math.max(z,hi)
  }
  flush()
 }
 const fits26=o=>floor>7&&!!o.geometry?.attributes.tone10&&!!o.material.vertexShader?.includes('surface=n;localPos=P.xyz;')&&!!(o.userData.solid26||o.userData.parts26)
 if(floor>7){
  for(const g of Object.values(C.groups))for(const o of g.children){
   const t=o.userData.wall18
   if(!t||!o.userData.block||o.userData.header195||o.scale.y<1.8||o.position.y-o.scale.y*.5>base+1)continue
   const a=o.rotation.y+(o.scale.x<o.scale.z?Math.PI/2:0),x=o.position.x,y=-o.position.z,D=Math.min(o.scale.x,o.scale.z)*.5
   if(D<.2)hosts26.push({x,y,c:Math.cos(a),s:Math.sin(a),L:Math.max(o.scale.x,o.scale.z)*.5,D,side:normal[t]||(t.a!=null?group(t.x,t.y,t.a,t.cx,t.cy):group(x,y,a))})
  }
  C.scene.traverse(o=>{
   if(!fits26(o)||o.isInstancedMesh)return
   const N=o.geometry.attributes.normal
   parts26(o.geometry,(b,i)=>{
    const L=Math.hypot(b.max.x-b.min.x,b.max.z-b.min.z)*.5,nx=N.getX(i),nz=N.getZ(i)
    if(b.max.y>2.9&&b.min.y<2.4&&L>.05&&Math.abs(N.getY(i))<.01&&Math.abs(Math.hypot(nx,nz)-1)<.01)
     skins26.push({x:(b.min.x+b.max.x)*.5,y:-(b.min.z+b.max.z)*.5,nx,ny:-nz,L,side:globalThis.FLOORVIEW.wallGroup(-nx,-nz)})
   })
  })
  for(const q of sectionFloors12[floor-1].pictures20||[])if(q[4]!==null){
   const c=Math.cos(q[4]),s=Math.sin(q[4])
   pics26.push({x:q[1],y:q[2],c,s,W:q[5]*.5+.42,side:globalThis.FLOORVIEW.wallGroup(-s,-c)})
  }
 }
 // 바닥에 선 상자들. 그 위에 이어진 조각(찬장 문·선반 물건)은 벽에 걸린 것이 아님.
 const feet26=[]
 if(floor>7)for(const g of Object.values(C.groups))for(const o of g.children){
  if(!o.userData.block||o.userData.wall18||Math.abs(o.rotation.x)+Math.abs(o.rotation.z)>.01)continue
  const lo=o.position.y-o.scale.y*.5-base,top=lo+o.scale.y
  if(lo<.3&&top>.6&&o.scale.x<4&&o.scale.z<4&&o.scale.x+o.scale.z>.3&&Math.min(o.scale.x,o.scale.z)>.06)feet26.push([o.position.x,o.position.z,Math.cos(o.rotation.y),Math.sin(o.rotation.y),o.scale.x*.5+.03,o.scale.z*.5+.03,top])
 }
 const rests26=(b,c)=>feet26.some(([x,z,cs,sn,L,D,top])=>{
  const dx=c.x-x,dz=c.z-z
  return top>b.min.y-base-.06&&Math.abs(dx*cs-dz*sn)<L&&Math.abs(dx*sn+dz*cs)<D
 })
 // 반환: 12 + 방향(그 벽이 낮아지면 숨김), 32 + 방향(마감면처럼 뒤에서 볼 때만 숨김), 0(그대로)
 function mount26(b,text=false){
  const lo=b.min.y-base,hi=b.max.y-base
  if(!hosts26.length||hi<=1.22||lo>2.75)return 0
  const x=(b.min.x+b.max.x)*.5,y=-(b.min.z+b.max.z)*.5,ex=(b.max.x-b.min.x)*.5,ey=(b.max.z-b.min.z)*.5
  for(const p of pics26){
   const dx=x-p.x,dy=y-p.y,v=dx*p.s-dy*p.c,thin=ex*Math.abs(p.s)+ey*Math.abs(p.c)
   // 그림 뒤판은 바닥부터 천장까지 한 장(두께 1 cm)이라 그림과 같이 숨김
   if(v>-.4&&v<.3&&Math.abs(dx*p.c+dy*p.s)<p.W&&thin<.2&&(lo>=.3||thin<.015&&thin>.001))return 32+p.side
  }
  // 화장실 거울·선반은 세면대와 한 벌이라 그대로 둠
  if((C.wc13||[]).some(r=>(r.rooms||[r]).some(({bounds:q})=>q&&x>q[0]&&x<q[2]&&y>q[1]&&y<q[3])))return 0
  if(lo<.6||hi>2.95||hi<1.43&&lo>1&&!text)return 0   // 소화전·소화기함 윗부분(1~1.42 m)은 낮춘 벽에 그대로 둠
  let best=.2,side=0
  for(const w of skins26){
   const dx=x-w.x,dy=y-w.y,thin=ex*Math.abs(w.nx)+ey*Math.abs(w.ny)
   if(thin>.17||Math.abs(dx*w.ny-dy*w.nx)>w.L+.03)continue
   const gap=dx*w.nx+dy*w.ny-thin
   if(gap>-.06&&Math.abs(gap)<best){best=Math.abs(gap);side=w.side}
  }
  if(side)return 32+side
  best=.17
  for(const w of hosts26){
   const dx=x-w.x,dy=y-w.y,thin=ex*Math.abs(w.s)+ey*Math.abs(w.c)
   if(thin>.17||Math.abs(dx*w.c+dy*w.s)>w.L+.03)continue
   const gap=Math.abs(dy*w.c-dx*w.s)-thin-w.D
   if(gap>-.3&&Math.abs(gap)<best){best=Math.abs(gap);side=w.side}
  }
  return side?12+side:0
 }
 // 11~13층 진열·마감 묶음은 재질이 따로라 section18 값이 없었음. 면(또는 상자)마다 같은 값을 넣음.
 // 바닥에 선 가구(같은 번호에 바닥 가까운 조각이 있음)의 윗부분은 벽에 걸린 것이 아니므로 그대로 둠.
 const standing26=new Set()
 // 문 위 비상구 표지는 문과 한 몸(문은 낮아지지 않음)이라 벽이 낮아져도 그대로 보임
 // 11·12층 장애인 화장실의 세면대·거울·기저귀 갈이대는 벽 너머 전시실 그림에 딸린 것으로 잡혀 같이 사라졌음. 방 안 기구는 그대로 둠
 const wet26=new Set((sectionFloors12[floor-1]['unit'+floor]?.items||[]).filter(([,q])=>/화장실/.test(q.room)&&/^(sink|steel|toilet|grab)$/.test(q.kind)).map(([j])=>j))
 const exits26=new Set((sectionFloors12[floor-1]['unit'+floor]?.signals||[]).filter(([,q])=>q.kind==='exitsign').map(([j])=>j))
 function fit26(o){
  const g=o.geometry,lift=o.parent.position.y,b=new T.Box3(),v=new V(),p=g.attributes.position
  const ids=o.isInstancedMesh?null:new Uint8Array(p.count),ix=g.index?.array
  const solve=(q,measure,write)=>{
   b.makeEmpty();measure();b.min.y+=lift;b.max.y+=lift
   if(q.row>=0&&b.min.y<base+.3)standing26.add(q.row)
   const k=exits26.has(q.row)||wet26.has(q.row)||ids&&b.max.y-base>2.9?0:mount26(b)   // 벽 마감면 자체는 그대로
   tagged26.push([q.row,k,write,o.name.endsWith('fire')||exits26.has(q.row)])
  }
  if(!ids)for(const q of o.userData.solid26)solve(q,()=>{
   for(let i=0;i<8;i++)b.expandByPoint(v.set(i&1?.5:-.5,i&2?.5:-.5,i&4?.5:-.5).applyMatrix4(q.m))
  },k=>{q.fvw=k;if(q.last>=0)g.attributes.fvw.setX(q.last,k)})
  else{
   for(const q of o.userData.parts26)solve(q,()=>{
    for(let i=q.start;i<q.start+q.len;i++)b.expandByPoint(v.fromBufferAttribute(p,ix[i]))
   },k=>{for(let i=q.start;i<q.start+q.len;i++)ids[ix[i]]=k})
   g.setAttribute('fvw',new T.BufferAttribute(ids,1))
  }
 }
 const tagged26=[]
 const tagFits26=()=>{
  const rows=new Map()   // 한 안내판의 가는 테두리까지 같이
  for(const [row,k,,fire] of tagged26)if(k&&row>=0&&!fire&&!standing26.has(row))rows.set(row,k)
  for(const [row,k,write,fire] of tagged26){
   const v=standing26.has(row)?0:k||(fire?0:rows.get(row)||0)
   if(v)write(v)
  }
  tagged26.length=0
 }
 // 보는 방향이 그 면의 뒤쪽인지(마감면이 안 보이는 것과 똑같은 조건)
 const behind26=`
  bool s18Behind(float side){
   vec2 eye=vec2(viewMatrix[0][2],viewMatrix[2][2]);
   return (side<1.5?eye.x:side<2.5?eye.y:side<3.5?-eye.x:-eye.y)>0.;
  }
 `
 function fitShader26(sh){
  uniforms(sh)
  sh.vertexShader=header+behind26+'attribute float fvw;varying float s18Hide;\n'+sh.vertexShader.replace('surface=n;localPos=P.xyz;',`
   s18Hide=0.;
   if(s18On>.5&&fvw>.5){
    float k=floor((fvw-1.)*.25),s=s18Side(fvw-4.*k);
    if(fvw>32.5?s18Behind(fvw-32.):k>2.5&&s<.5)s18Hide=2.;
   }
   surface=n;localPos=P.xyz;`)
  sh.fragmentShader='varying float s18Hide;\n'+sh.fragmentShader.replace('void main(){','void main(){\n   if(s18Hide>1.)discard;')
 }
 // 내려가는 계단은 바닥 밑 한 층 깊이의 통 속에 있다. 층 보기에서는 그 통을 계단 구멍으로 들여다보이는 만큼만 그린다.
 // (구멍을 지나지 않는 눈길은 실제로는 바닥판에 막힌다. 그대로 두면 유리벽 너머로 바닥 밑에 매달린 상자가 보인다.)
 const wells26=floor>2?(C.section12.stair1910||[]).flatMap(s=>s.down?s.opening:[]).map(([x,z,u,v])=>new T.Vector4(x-260,z-18,u-260,v-18)):[]
 function code(o,layer,b,d,c){
  const data=o.userData,tag=data.wall18
  if(data.cinemaStair1910)return 31
  if(data.wallSign197)return 20+(globalThis.ANSsign197.sideOf(data.signYaw197)||5)
  if(data.stair26)return wells26.length&&b.min.y<base-.03?40:0/* 계단·난간은 앞벽 낮춰 보기에서 자르지 않음(잘리면 난간 토막이 떠 보임) */
  if(data.door195)return 0
  if(data.low26)return 26   // 15층: 벽·문이 늘 1.2 m라 그 위 표지는 단면에서 늘 숨김
  if(data.cabin18||data.stair18||data.column18||data.row||data.articulated||data.cinemaSeat||layer.endsWith('Lid')){
   if(data.column18)stats.columns++
   return 0
  }
  if(b.max.y<=base+1.199||b.min.y>=height)return 0
  const x=c.x,y=-c.z,high=layer==='high'&&floor===2
  // 4관 뒷문 벽(y 15)과 문 안쪽 가림벽: 바닥이 +10.75 m라 2층 기준(+7 m)으로 낮추면 벽은 통째로 사라지고 문만 남았음(12/25)
  if(high&&tag&&x>49.8&&x<60.2&&y>14.9&&y<17&&(tag==='S'||b.min.y>10.6))return 0
  const facing=o.rotation.y+(data.block&&o.scale.x<o.scale.z?Math.PI/2:0)
  let side
  const corner26=tag?.outer&&floor<8?cornerSide26(tag.x,tag.y):0
  if(normal[tag])side=normal[tag]
  else if(corner26)side=corner26
  else if(tag?.a!=null)side=group(tag.x,tag.y,tag.a,tag.cx,tag.cy)
  else if(tag)side=group(x,y,facing)
  // Glazing returns and the narrow bronze pilasters of the main lobby.
  else if(layer==='entry'&&data.block&&d.y>1.7&&Math.abs(Math.abs(x-40)-5)<.41)
   side=x<40?3:1
  else if((layer==='low'||layer==='high')&&data.block&&d.y>3.3&&Math.min(d.x,d.z)<.2&&y>13&&y<46)
   side=group(x,y,facing)
  else if(layer==='main'&&data.block&&Math.abs(x-49.92)<.055&&y>=13&&y<=36.4&&d.x<.09&&b.max.y>=2.6)side=1
  else if(layer==='main'&&data.block&&d.y>3.5&&y>10&&y<=12&&Math.min(d.x,d.z)<.2)side=group(x,y,facing)
  if(side){
   stats.walls++;stats.faces[side-1]++
   // A lintel and its facing disappear as one unit. Never compress them over a void.
   if(data.header195||b.min.y>=base+2.19&&d.y>.24&&d.y<2.55)return 4+side
   return (high?16:0)+side
  }
  if(hosts26.length&&Math.abs((o.material.color?.r??1)-rail26.r)>.002){
   const hung=d.y<.06?0:mount26(b,data['unit'+floor+'Text'])
   if(hung&&!rests26(b,c)){stats.hanging++;return hung}
  }
  // Stacked auditorium seating, steel stair flights, projection booths
  // and screen surrounds follow the ceiling of the selected storey.
  if((layer==='main'||layer==='low'||layer==='high')&&
      (y>=12.8&&x>=22.3&&x<50.5||layer==='high'&&x>=50&&y>=12.7&&y<=37.7))return 0
  if(!data.block&&o.geometry.type!=='PlaneGeometry'&&o.geometry.type!=='CylinderGeometry'&&o.geometry.type!=='SphereGeometry')return 0
  const top=b.max.y-base,lo=b.min.y-base
  if(lo>2.2&&d.y<1.55&&Math.max(d.x,d.z)>.35){
   stats.hanging++
   return 12+radial(x,y)
  }
  if(top>2.2&&lo<3.4){
   stats.furniture++
   return 8+radial(x,y)
  }
  return 0
 }
 C.section18={code,group,uniforms:{s18Scale:view.W.U.fvS,s18On:enabled}}   // 14층 직원 층: 제 재질(한 장)도 같은 값으로 앞벽을 낮춤
 // One byte per vertex. The first pass packs the ID into both LODs.
 // The second handles the cafe and yard, which own pre-indexed meshes.
 function liveTags(o){
  const g=o.geometry,p=g.attributes.position
  if(g.attributes.fvw)return true
  if(!g.attributes.finish12&&!g.attributes.finishYard)return false
  const ids=new Uint8Array(p.count)
  if(g.attributes.finish12){
   const front=40+4*(floor-4)
   for(let i=0;i<p.count;i++){
    const y=-p.getZ(i),x=p.getX(i),z=p.getY(i)-base
    if(z<.001)continue
    // Shared shell of the active terrace. Fixed floors underneath stay intact.
    if(Math.abs(y-(floor===6&&Math.abs(x-40)>10.44?40:front))<.13&&x>22.39&&x<57.6)ids[i]=2
    else if(Math.abs(y-62)<.16)ids[i]=4
    else if(Math.abs(x-22.5)<.15||floor===4&&Math.abs(x-29.6)<.09&&y>42&&y<52)ids[i]=3
    else if(Math.abs(x-57.5)<.15)ids[i]=1
   }
  }else{
   // The tree canopy starts above 3.4 m. Fit the entire tree to that
   // envelope in section view while keeping its planter and roots fixed.
   const targets=new Float32Array(p.count)
   for(const [a,b] of o.userData.roof13?.treeRanges||[]){
    let hi=-Infinity
    for(let j=a;j<b;j++)hi=Math.max(hi,p.getY(j))
    if(hi<=base+2.2)continue
    ids.fill(8+radial(p.getX(a),-p.getZ(a)),a,b)
    if(hi>stats.objectLimit){
     const root=base+.6,r=(stats.objectLimit-root)/(hi-root)
     for(let j=a;j<b;j++)if(p.getY(j)>root)targets[j]=root+(p.getY(j)-root)*r
     stats.crowns=(stats.crowns||0)+1
    }
   }
   g.setAttribute('treeY18',new T.BufferAttribute(targets,1))
  }
  for(const [a,b] of o.userData.spans195||[])ids.fill(0,a,b)
  g.setAttribute('fvw',new T.BufferAttribute(ids,1))
  return true
 }
 const original=new Map()
 function patch(m,name,fn){
  if(original.has(m))return
  const before=m.onBeforeCompile,cache=m.customProgramCacheKey,key=cache.call(m)
  original.set(m,{before,cache,side:m.side})
  m.onBeforeCompile=function(sh,r){before.call(this,sh,r);fn(sh)}
  m.customProgramCacheKey=()=>key+'|section18-'+name
  m.needsUpdate=true
 }
 function uniforms(sh){
  sh.uniforms.s18Scale=view.W.U.fvS
  sh.uniforms.s18Base={value:base}
  sh.uniforms.s18On=enabled
  sh.uniforms.sign197=globalThis.ANSsign197.show
 }
 const header=`
  uniform vec4 s18Scale;
  uniform float s18Base,s18On,sign197;
  float s18Side(float dir){
   return dir<1.5?s18Scale.x:dir<2.5?s18Scale.y:dir<3.5?s18Scale.z:s18Scale.w;
  }
 `
 // 2층은 11.75 m에서 자르는데 4관 뒷문 앞 승강장은 바닥이 10.75 m → 벽·문·유리 난간·철계단이 바닥 위 1 m에서 뚝 잘렸음(12/25).
 // 이 자리만 자르는 높이를 올림. [x, y, X, Y](도면 자리)와 높이: 승강기 / 철계단이 닿는 승강장(위 영사실 바닥 밑) / 4관 뒷벽·가림벽 / 철계단과 난간
 const raised26=floor===2?[[53.9,9.6,58.6,12.7997],[52.47,12.1,59.1,14.9297],[49.8,14.9297,60.2,15.08],[49.8,15.08,60.2,17],[49.1,12.1,52.47,14.9297]]:[],raisedTop26=[13.41,13.08,13.55,13.36,14.4]
 C.raised26=raised26.map((r,i)=>[...r,raisedTop26[i]])   // tools/cut_check.py 가 읽음
 function packShader(sh,trees=false){
  uniforms(sh)
  const well26=!trees&&wells26.length
  if(well26)sh.uniforms.s18Wells={value:wells26}
  if(!trees&&raised26.length)sh.uniforms.s18Raised={value:raised26.map(r=>new T.Vector4(...r))}
  sh.vertexShader=header+behind26+(trees?'attribute float treeY18;\n':'')+'attribute float fvw; varying vec2 s18Mask;\n'+(well26?'varying vec3 s18Well;\n':'')+(!trees&&raised26.length?'varying vec3 s18At;\n':'')+sh.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   s18Mask=vec2(0.);
   ${well26?`s18Well=vec3(0.,0.,-1.);
   if(fvw>39.5){
    // 이 점에서 눈 쪽으로 간 선이 바닥 높이를 지나는 자리
    float below=s18Base-transformed.y;
    vec3 eye=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
    if(s18On>.5)s18Well=vec3(transformed.xz+eye.xz*below/max(eye.y,.02),below);
   }else `:''}if(fvw>32.5){
    if(s18On>.5&&s18Behind(fvw-32.))s18Mask.x=2.;
   }else if(fvw>30.5){
    // Cut the first-floor stair at the same projected height as the
    // foreground walls. Discard fragments instead of flattening the treads.
    ${floor===1?'if(s18On>.5)s18Mask.y=transformed.y+2.2-2.4*min(min(s18Scale.x,s18Scale.y),min(s18Scale.z,s18Scale.w));':''}
   }else if(fvw>25.5){
    if(s18On>.5)s18Mask.x=2.;
   }else if(fvw>20.5){
    // Wall lettering, brackets and halos use the same side code on both LODs.
    if(sign197<.5 || (s18On>.5 && fvw<24.5 && s18Side(fvw-20.)<.999))s18Mask.x=2.;
   }else if(s18On>.5&&fvw>.5){
    float k=floor((fvw-1.)*.25);
    float scale=s18Side(fvw-4.*k);
    float datum=s18Base+(k==4.?1.:0.);
    ${trees?'if(treeY18>0.)transformed.y=treeY18;':''}
    float h=transformed.y-datum;
    // A24 점묘(광수 12/20): 키 큰 가구(k==2)도 점 지우기(디더) 대신 벽(k==0)처럼 1.2 m 위를 눌러 낮춤. 3.4 m 위 버림은 그대로(y).
    if(k==0.||k==2.||k==4.){
     if(k==2.)s18Mask.y=h;
     // L2 12/20: 눌러 낮춘 윗면끼리 0.4 cm 안에 겹쳐 깜빡이던 줄무늬(낮은 벽 윗면 흰 점선) — 남는 높이 차를 3.4 cm로(맨 위 1.23 m)
     if(h>1.2)transformed.y=datum+1.196+mix(.034,2.404,scale)*(min(h,3.6)-1.2)/2.4;
    }else if(scale<.5)s18Mask.x=2.;
   }
   ${!trees&&raised26.length?'s18At=transformed;':''}
  `)
  sh.fragmentShader='varying vec2 s18Mask;\n'+(!trees&&raised26.length?'varying vec3 s18At;uniform vec4 s18Raised['+raised26.length+'];uniform float s18On;\n':'')+(well26?'varying vec3 s18Well;uniform vec4 s18Wells['+wells26.length+'];\n':'')+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   if(s18Mask.x>1.||s18Mask.y>3.4001)discard;
   ${!trees&&raised26.length?`if(s18On>.5&&s18At.y>${height.toFixed(3)}){
    float top=0.;
    ${raised26.map((r,i)=>`{vec4 r=s18Raised[${i}];if(top==0.&&s18At.x>=r.x&&s18At.x<=r.z&&-s18At.z>=r.y&&-s18At.z<=r.w)top=${raisedTop26[i].toFixed(3)};}`).join('\n    ')}
    if(s18At.y>top)discard;
   }`:''}
   ${well26?`if(s18Well.z>.004){
    bool open=false;
    for(int i=0;i<${wells26.length};i++){vec4 r=s18Wells[i];if(s18Well.x>r.x-.012&&s18Well.x<r.z+.012&&s18Well.y>r.y-.012&&s18Well.y<r.w+.012)open=true;}
    if(!open)discard;
   }`:''}
  `)
 }
 // The exterior batch spans all storeys. Cutting its upper triangles by
 // fragment height avoids squeezing an entire facade into one floor.
 function facadeShader(sh){
  uniforms(sh)
  sh.uniforms.s18Centre={value:new T.Vector2(18-midY,78-midY)}
  sh.vertexShader='varying vec3 s18World;\n'+sh.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 s18p=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    s18p=instanceMatrix*s18p;
   #endif
   s18World=(modelMatrix*s18p).xyz;
  `)
  sh.fragmentShader=header+'uniform vec2 s18Centre; varying vec3 s18World;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   if(s18On>.5&&s18World.y>s18Base+1.2){
    vec2 d=s18World.xz-vec2(300.,s18Centre.x);
    float s=abs(d.x)-abs(d.y)>(d.y>0.?${split26.south.toFixed(2)}:${split26.north.toFixed(2)})?(d.x>0.?1.:3.):(d.y>0.?2.:4.);
    if(s18World.y>s18Base+1.2+2.4*s18Side(s))discard;
   }
  `)
 }
 // Mask only the surveyed wells in the site grass, the plinth bottom
 // and the contact-shadow sheet. All three revert on exit from this floor.
 let span193=null
 function siteSpan193(){
  // Intersections of the original 300-vertex contour with horizontal rows.
  // A texel stores both ends of each linear interval. No scene-sized mask.
  const outline=window.JYP_DATA.outer,a=new Float32Array(2048*4)
  for(let i=0;i<2048;i++){a[4*i]=a[4*i+2]=100;a[4*i+1]=a[4*i+3]=-100}
  for(let i=0;i<outline.length;i++){
   let [x,y]=outline[i],[u,v]=outline[(i+1)%outline.length]
   if(y>v){[x,u]=[u,x];[y,v]=[v,y]}
   if(v===y)continue
   for(let j=Math.ceil((y+12)*20);j<=Math.floor((v+12)*20);j++){
    const X=x+(u-x)*(j/20-12-y)/(v-y),idx=4*j
    a[idx]=Math.min(a[idx],X);a[idx+1]=Math.max(a[idx+1],X)
   }
  }
  for(let i=0;i<2047;i++){a[4*i+2]=a[4*i+4];a[4*i+3]=a[4*i+5]}
  const m=new T.DataTexture(a,2048,1,T.RGBAFormat,T.FloatType)
  m.minFilter=m.magFilter=T.NearestFilter;m.needsUpdate=true
  return m
 }
 // Candidate sets for the actual shaft rectangles. Exact floating-point
 // boundary comparisons follow the lookup. Most pixels test no rectangle.
 function wellGrid22(cuts){
  const nx=128,ny=128,list=Array.from({length:nx*ny},()=>[])
  let width=1
  for(const r of cuts)for(let z=Math.floor(r.y)+83;z<=Math.floor(r.w)+85;z++){
   for(let x=Math.floor(r.x)-237;x<=Math.floor(r.z)-235;x++){
    if(x<0||z<0||x>=nx||z>=ny)return null
    width=Math.max(width,list[z*nx+x].push(r))
   }
  }
  if(width>6)return null
  const dst=new Float32Array(nx*ny*4*width)
  for(let i=0;i<list.length;i++)for(let j=0;j<list[i].length;j++)list[i][j].toArray(dst,4*(i*width+j))
  const tex=new T.DataTexture(dst,nx*width,ny,T.RGBAFormat,T.FloatType)
  tex.minFilter=tex.magFilter=T.NearestFilter;tex.needsUpdate=true
  return {tex,width}
 }
 let grid22
 // Fast path only while rebuilding an orthographic 2F cell. The depth
 // target is exactly the same size and uses the same section and camera.
 // Retain a tolerance at common edges and the original shader for all
 // potentially visible fragments. Never use a previous camera's depth.
 function skipHidden22(sh,wall=false){
  sh.uniforms.useFront22=wall?C.nearFront22:C.useFront22
  sh.uniforms.front22=C.front22
  sh.fragmentShader='uniform bool useFront22;uniform highp sampler2D front22;\n'+sh.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,head=>head+`
    if(!useFront22 || gl_FragCoord.z<=texelFetch(front22,ivec2(gl_FragCoord.xy),0).x+.000002){
  `)
  const p=sh.fragmentShader.lastIndexOf('}')
  sh.fragmentShader=sh.fragmentShader.slice(0,p)+'} else {discard;}'+sh.fragmentShader.slice(p)
 }
 function wells(){
  if(floor>3)return
  const cuts=typeof lifts18==='undefined'?[]:lifts18.footprints(floor+'F').map(a=>new T.Vector4(...a))
  // On 1F cut both site meshes through the same holes as the stair slab.
  if(floor===1)for(const stair of C.section12.stair1910||[]){
   for(const rect of stair.opening)cuts.push(new T.Vector4(...rect))
  }
  if(!cuts.length)return
  if(floor===2)grid22=wellGrid22(cuts)
  // register1910 lowers the site by 29 cm. Identify the lawn in local Y.
  const height19=floor===1?'s19Height=position.y;':'s19Height=(modelMatrix*vec4(position,1.)).y;'
  for(const name of ['Ground • west road • plinth','Plinth shadow']){
   const o=S.getObjectByName(name)
   if(!o)continue
   const lawn193=name==='Ground • west road • plinth'
   if(lawn193)span193=siteSpan193()
   patch(o.material,(floor===1?'well1912':floor===2?'well22/'+(grid22?.width||0)+'/':'well193')+(+lawn193)+'/'+cuts.length,sh=>{
    if(lawn193){
     sh.uniforms.span193={value:span193}
     sh.fragmentShader='uniform highp sampler2D span193;\n'+sh.fragmentShader
    }
    const m=grid22?.width
    if(m)sh.uniforms.rect22={value:grid22.tex}
    else sh.uniforms.s18Rects={value:cuts}
    const declarations=m?'uniform highp sampler2D rect22;':'uniform vec4 s18Rects['+cuts.length+'];'
    sh.vertexShader='varying vec2 s18XZ; varying float s19Height;\n'+sh.vertexShader.replace(/void\s+main\s*\(\s*\)\s*\{/,s=>s+'\ns18XZ=(modelMatrix*vec4(position,1.)).xz;'+height19+'\n')
    sh.fragmentShader='varying vec2 s18XZ; varying float s19Height; '+declarations+'\n'+sh.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,s=>s+`
     ${lawn193?`
     // The lawn is only 5 cm below the foyer. Keep it outside the slab.
     vec2 c19=vec2(s18XZ.x-260.,18.-s18XZ.y);
     if(abs(s19Height+.05)<.002 && c19.y>=-11.95 && c19.y<78.
        && (abs(c19.x-40.)>=5. || c19.y>=4.)){
      float j19=(c19.y+12.)*20.;
      vec4 slice19=texelFetch(span193,ivec2(int(j19),0),0);
      vec2 ends19=mix(slice19.xy,slice19.zw,fract(j19));
      if(c19.x>=ends19.x && c19.x<=ends19.y)discard;
     }
     `:''}
     ${m?`ivec2 q22=ivec2(floor(s18XZ))-ivec2(236,-84);
      if(all(greaterThanEqual(q22,ivec2(0)))&&all(lessThan(q22,ivec2(128))))
      for(int i=0;i<${m};i++){
       vec4 r=texelFetch(rect22,ivec2(q22.x*${m}+i,q22.y),0);
       if(r.x==0.)break;`:`for(int i=0;i<${cuts.length};i++){
       vec4 r=s18Rects[i];`}
      if(all(greaterThanEqual(s18XZ,r.xy))&&all(lessThanEqual(s18XZ,r.zw)))discard;
     }
    `)
    if(floor===2)skipHidden22(sh)
   })
  }
  stats.wells=cuts.length
 }
 const bounds=[]
 for(const o of shell.children){
  remember(o)
  const g=o.geometry
  if(!g)continue
  if(!g.boundingBox)g.computeBoundingBox()
  bounds.push([o,o.isInstancedMesh?-5:g.boundingBox.min.y,o.isInstancedMesh?99:g.boundingBox.max.y])
 }
 const facades=new Set()
 const cap195=[new T.Plane(new V(0,-1,0),base-.019)]
 const wall195=new Set(building.wallMeshes)
 const band195=[outer,new T.Plane(new V(0,1,0),-base)]
 const terrain195=[outer]
 // B24 지붕 고침(광수 12/20 10:12~11:32 "밖에서 본 지붕이 건물 없는 부위에 보여야, 투명 말고 진짜"):
 // 8층 이상 층 보기의 바깥 껍데기(out·inn·rim·cw·vc·logo)는 높이로 자르지 않는다.
 // 평면 위치가 '선택 층 + 그 위 층들 바닥판'(0.5 m 넓힘) 안이고 선택 층 바닥보다 높을 때만 버림.
 // 바닥판 밖(앞 지붕 고리·중정 쪽 테두리 등)은 밖에서 보는 진짜 지붕 높이·각도 그대로(옛 경사 깎기·투명 지붕 안 씀).
 const shell24=new Set(floor>=8?[...building.wallMeshes.filter((m,i)=>i!==3),...shell.children.filter(o=>o.name==='vc'||o.name==='logo')]:[])
 const plateOn24={value:0}
 // 다음 층 바닥판 앞끝(평면 y). 층 자료에 없으면(16층 → 17층 판 자료 없음) 도면 값 표(9~17층 앞끝 y).
 const front24=floor>=8&&floor<17?(()=>{const pl=sectionFloors12[floor]?.plate||outlines195[floor-7]?.plate;return pl?Math.min(...pl.flat().map(q=>q[1])):({8:15.45,9:23.4,10:30,11:36.5,12:42.05,13:47.55,14:52.7,15:57.75,16:62.6})[floor]})():-1e4
 let span24=null
 function plateSpan24(){
  const rings=[...(sectionFloors12[floor-1]?.plate||[])]
  for(let k=floor+1;k<=17;k++){
   const own=sectionFloors12[k-1]?.plate||outlines195[k-8]?.plate
   if(own)rings.push(...own)
  }
  // 행(북쪽 y, 0.05 m 간격)마다 바닥판 안 x 구간(짝홀 규칙) — 행당 최대 4구간, 0.5 m 넓힘
  const Y0=-16,ROWS=2000,M=.5,raw=[]
  for(let j=0;j<ROWS;j++){
   const y=Y0+(j+.5)/20,iv=[]
   // 링마다 따로 짝지어 합침(겹치는 링도 안쪽으로)
   let at=0
   for(const ring of rings){
    const r=[]
    for(let i=0;i<ring.length;i++){
     const [x1,y1]=ring[i],[x2,y2]=ring[(i+1)%ring.length]
     if((y1<=y)!==(y2<=y))r.push(x1+(x2-x1)*(y-y1)/(y2-y1))
    }
    r.sort((p,q)=>p-q)
    for(let i=0;i+1<r.length;i+=2)iv.push([r[i],r[i+1]])
   }
   raw.push(iv)
  }
  const a=new Float32Array(ROWS*2*4).fill(0),K=Math.round(M*20)
  for(let j=0;j<ROWS;j++){
   let iv=[]
   for(let d=-K;d<=K;d++){const r=raw[j+d];if(r)for(const [l,h] of r)iv.push([l-M,h+M])}
   iv.sort((p,q)=>p[0]-q[0])
   const merged=[]
   for(const q of iv){const last=merged[merged.length-1];if(last&&q[0]<=last[1])last[1]=Math.max(last[1],q[1]);else merged.push([...q])}
   if(merged.length>4)console.warn('plate24 구간 많음',j,merged.length)
   for(let i=0;i<4;i++){
    const q=merged[i]||[1e4,-1e4],idx=((i>>1)*ROWS+j)*4+(i&1)*2
    a[idx]=q[0];a[idx+1]=q[1]
   }
  }
  const t=new T.DataTexture(a,ROWS,2,T.RGBAFormat,T.FloatType)
  t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true
  return t
 }
 // 앞 지붕 테: 윗면은 자르는 높이에서 끝나는데 더 낮은 바깥 어깨와 처마 띠가 뒤로 남아 뾰족하게 떨어져 보였음.
 // 윗면이 끝나는 평면 y(x)와, 거기서 다음 층 앞끝까지의 지붕 높이(이차식 yzw). 테는 지붕 높이에서 4.2 m 아래까지.
 let tail24=null
 function roofTail24(){
  const none=new T.Vector4(1e4,0,0,0)
  if(floor<10||floor>16)return none // 17층 앞 지붕은 모양이 달라 그대로 둠
  const edge=window.JYP_DATA.outer,limit=base+1.2,at=[]
  for(let i=0;i<edge.length;i++){
   const a=edge[i],b=edge[(i+1)%edge.length]
   if((a[2]>limit)!==(b[2]>limit))at.push(a[1]+(b[1]-a[1])*(limit-a[2])/(b[2]-a[2]))
  }
  const y0=Math.max(...at)
  if(!at.length||y0>=front24)return none
  const high=y=>{
   for(let i=0;i<edge.length;i++){
    const a=edge[i],b=edge[(i+1)%edge.length]
    if((a[1]<=y)!==(b[1]<=y))return a[2]+(b[2]-a[2])*(y-a[1])/(b[1]-a[1])
   }
   return limit
  }
  const w=front24-y0,h1=high(y0+w/2),h2=high(front24-.01)
  return new T.Vector4(y0,limit,(4*h1-3*limit-h2)/w,2*(h2+limit-2*h1)/(w*w))
 }
 function plateShader24(sh,low=.019,south=-1e4){
  uniforms(sh)
  span24??=plateSpan24()
  sh.uniforms.span24={value:span24}
  sh.uniforms.plateOn24=plateOn24
  sh.uniforms.low24={value:low}
  sh.uniforms.south26={value:south}   // 9층: 바닥판 남쪽 끝보다 남쪽에서 바닥 위로 남는 지붕 턱 줄(vc)은 뺌 — 지붕은 잘렸는데 10 cm 턱만 남아 중정 잔디 위에 흰 줄로 떴음
  sh.uniforms.root24={value:new T.Vector3().copy(shell.position)}
  // L2 라운지(12/20): 선택 층 앞 띠를 가리는 껍데기만 자름 — 선택 층 바닥+1.2 m(벽 낮추기 높이)보다 높고, 평면 위치가 다음 층 바닥판 앞끝보다 앞(남)인 곳. 자른 끝 = 천장 높이 수평 한 줄. 그 밖 지붕은 진짜 높이 그대로.
  sh.uniforms.ceil24={value:base+1.2}   // 앞 띠 앞 껍데기는 벽 낮추기와 같은 1.2 m 높이에서 수평으로(유리 띠·창틀 아랫부분이 낮게 보임)
  sh.uniforms.front24={value:front24}
  sh.uniforms.tail24={value:tail24??=roofTail24()}
  sh.uniforms.lip26={value:floor===9?5.9:-1e4}   // 9층: 8층 지붕판 남쪽 끝(y 5.8)보다 앞은 밑에 바닥이 없어, 자르면 땅까지 뚫려 보임 → 앞 지붕을 그대로 둠
  sh.vertexShader='varying vec3 p24;\n'+sh.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 q24=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    q24=instanceMatrix*q24;
   #endif
   p24=(modelMatrix*q24).xyz;
  `)
  sh.fragmentShader=header+'uniform highp sampler2D span24; uniform float plateOn24,ceil24,front24,low24,south26,lip26; uniform vec4 tail24; uniform vec3 root24; varying vec3 p24;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   if(plateOn24>.5){
    vec2 q=vec2(p24.x-root24.x,root24.z-p24.z);float past24=q.y-tail24.x;
    if(past24>0.&&q.y<front24&&abs(q.x-40.)>30.&&p24.y-root24.y>tail24.y+past24*(tail24.z+past24*tail24.w)-4.25)discard;
   }
   if(plateOn24>.5&&p24.y-root24.y>s18Base-low24){
    vec2 q=vec2(p24.x-root24.x,root24.z-p24.z);
    int j=int(floor((q.y+16.)*20.));
    if(j>=0&&j<2000){
     vec4 a=texelFetch(span24,ivec2(j,0),0),b=texelFetch(span24,ivec2(j,1),0);
     if(q.x>=a.x&&q.x<=a.y||q.x>=a.z&&q.x<=a.w||q.x>=b.x&&q.x<=b.y||q.x>=b.z&&q.x<=b.w)discard;
    }
    if(p24.y-root24.y>ceil24&&q.y<front24&&q.y>lip26)discard;
    if(p24.y-root24.y>s18Base+.02&&q.y<south26)discard;
   }
  `)
 }
 // The entrance soffit is coplanar with the second floor's +6.000 slab.
 const woodTop14=floor===2?[new T.Plane(new V(0,-1,0),base-.003)]:floor===1?[new T.Plane(new V(0,-1,0),5.59)]:null
 function switchMat(m,planes){
  if(m.clippingPlanes===planes)return
  if(!changed.has(m))changed.set(m,[m.clippingPlanes,m.clipShadows])
  m.clippingPlanes=planes;m.clipShadows=true;m.needsUpdate=true
 }
 function init(){
  if(floor===2){
   const wall=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
   patch(wall,'wallZ22',sh=>packShader(sh,false))
   C.wallDepth22=wall
   C.front22={value:null};C.useFront22={value:false};C.nearFront22={value:false}
  }
  wells()
  if(floor===2&&C.plate22){
   const slab=C.slabMesh22=C.scene.getObjectByName('AN’S 2F · 상업층 바닥·빛 지도')
   if(slab){
    slab.renderOrder=390
    C.slab22=occluder22(slab.geometry)
    C.slabY22=slab.geometry.attributes.position.getY(0)
   }
  }
  const chairs=new Set(C.chairBatches.map(b=>b.mesh))
  C.scene.traverse(o=>{
   if(!o.material||!o.geometry||o.isSkinnedMesh||chairs.has(o)||o.geometry.attributes.guestHead)return
   for(let p=o;p&&p!==C.scene;p=p.parent)if(p.userData.cabin18)return
   if(fits26(o)){fit26(o);patch(o.material,'fit26',fitShader26);return}
   const marked=liveTags(o)
   for(let m of [].concat(o.material)){
    const zoned=marked&&raised26.length&&!o.geometry.attributes.treeY18   // 자르는 높이를 셰이더가 자리마다 정함(raised26)
    if(!zoned&&(!m.isShaderMaterial||m.clipping))surfaces.add(m)
    if(marked){
     const trees=!!o.geometry.attributes.treeY18
     const front=floor===2&&o.name==='R11 solid'
     patch(m,front?'solid22':trees?'yard':'packed'+(wells26.length?'/w'+wells26.length:''),sh=>{packShader(sh,trees);if(front)skipHidden22(sh,true)})
    }
   }
  })
  tagFits26()
  for(const [o,lo,hi] of bounds)if((shell24.has(o)||lo<height&&hi>base+1.2)&&o.material){   // db5fa748(지붕 담당) 되살림 — 4a2bdd58 묶을 때 빠졌음
   for(const m of [].concat(o.material))if(!m.isShaderMaterial){
    // 층 높이에 걸친 금색 턱(rim, 위아래 14 cm)은 턱째 자른다. 반만 자르면 앞면 한 줄만 남아 허공에 뜬다.
    // 8·9층 묶음이 이 이름(plate24)으로 재질을 찾으므로 이름은 그대로 두고 자르는 높이만 값으로 넘긴다.
    if(shell24.has(o)){patch(m,'plate24',sh=>plateShader24(sh,o.name==='rim'?.145:.019,floor===9&&o.name==='vc'?Math.min(...sectionFloors12[8].plate.flat().map(q=>q[1]))-.3:-1e4));if(floor===9)m.side=T.DoubleSide}   // 9층: 앞 지붕 밑으로 땅이 비쳐 보이지 않게 안쪽 면도 그림(나갈 때 되돌림)
    else patch(m,'outer',facadeShader)
   }
  }
 }
 function sync(result){
  const outdoor=['a','b','d','s1','s2','s3','g'].includes(result.referenceKey)
  register1910(outdoor)
  if(reduced)glaze.geometry=outdoor?uncut:reduced
  courtFrames26(outdoor)
  const bandGlass195=!outdoor&&[7,11,14,15,16,17].includes(floor)
  window.ANS_WINDOWS195?.setSection(outdoor?0:bandGlass195?floor:-1)
  plateOn24.value=outdoor?0:1
  C.photoExterior=outdoor;C.scene.visible=!outdoor;cin11.deck.scene.visible=outdoor||floor>7;C.cameraRef=result.referenceKey
  const cutAway=!result.inside&&!result.lid
  enabled.value=cutAway?1:0
  C.cutHeight=cutAway?height:Infinity
  for(let m of surfaces)switchMat(m,cutAway?cut:null)
  for(let [o,lo,hi] of bounds){
   const atrium=building.wallMeshes.slice(1,4).includes(o)||['inn','Courtyard.lights','Courtyard.halo'].includes(o.name)
   if(bandGlass195&&o===glaze){
    o.visible=mask.get(o)&&lo<height
    switchMat(o.material,terrain195)
    continue
   }
   if(!outdoor&&floor>=7&&o===building.wallMeshes[3]){
    // Arch soffit and reveals, including the selected storey's wall height.
    o.visible=mask.get(o)&&lo<height
    // 11·12층은 아치가 휘어 벽에서 떨어지는 높이라, 벽을 낮춘 보기에서 벽 위로 회색 조각이 솟음 → 다른 껍데기처럼 바닥 높이에서 자름(12/24)
    if(o.visible&&hi>height)switchMat(o.material,cutAway&&(floor===11||floor===12)?cap195:terrain195)
    continue
   }
   if(!outdoor&&floor===7&&atrium){
    o.visible=mask.get(o)&&lo<height&&hi>base&&o.name!=='Courtyard.halo'&&o.name!=='Courtyard.lights'   // 7층 벽은 창 없는 돌벽
    if(o.visible)switchMat(o.material,band195)
    continue
   }
   // The gallery shell now starts at 7F. Its landing and soffit yield
   // to the surveyed stair and route on this floor as on the floors above.
   if(floor===7&&!outdoor&&o.name==='vc'){
    o.visible=mask.get(o)&&lo<base-.019
    if(o.visible&&hi>base-.019)switchMat(o.material,cap195)
    continue
   }
   if(!outdoor&&shell24.has(o)){
    o.visible=mask.get(o)
    switchMat(o.material,null)
    continue
   }
   if(floor>=8&&!outdoor&&(wall195.has(o)||o.name==='Courtyard.lights'||o.name==='Courtyard.halo'||o.name==='vc'||o.name==='logo')){
    o.visible=mask.get(o)&&lo<base-.019
    if(o.name==='Courtyard.halo')o.visible=state.light>.9&&hi<base-.019
    if(o.visible&&hi>base-.019)switchMat(o.material,cap195)
    continue
   }
   o.visible=outdoor?mask.get(o)&&!(result.referenceKey==='d'&&lo>35):!atrium&&mask.get(o)&&lo<height
   if(woodTop14&&o.name==='wood')switchMat(o.material,outdoor?null:floor===1&&(!result.inside||result.lid)?wall:woodTop14)
   else if(o.visible&&hi>height)for(let m of [].concat(o.material))facades.add(m)
  }
  if(furniture24)furniture24.visible=mask.get(furniture24)&&(outdoor||!(typeof readPose==='function'&&readPose()[5]>30))
  outer.constant=result.inside&&floor===1?6:result.referenceKey&&floor>7?base+4.18:height
  if(result.referenceKey==='d')outer.constant=35.03
  for(let m of facades)switchMat(m,outdoor&&result.referenceKey!=='d'?null:wall)
  R.localClippingEnabled=true
 }
 function free(){
  grid22?.tex.dispose();register1910(true)
  window.ANS_WINDOWS195?.setSection(0)
  span193?.dispose()
  span24?.dispose();plateOn24.value=0
  if(reduced){glaze.geometry=uncut;reduced.dispose()}
  courtFrames26(true)
  for(let [o,v] of mask)o.visible=v
  for(let [m,[p,shadow]] of changed){m.clippingPlanes=p;m.clipShadows=shadow;m.needsUpdate=true}
  // r147 retains the latest material uniforms when a previous program is
  // revisited. 1F -> 2F -> 1F otherwise reuses 32 well rectangles with a
  // 34-slot program. Release only the patched program bindings. Textures,
  // geometry and the source material stay alive for the next scene.
  for(let [m,{before,cache,side}] of original){
   m.onBeforeCompile=before;m.customProgramCacheKey=cache;m.side=side
   m.dispose();m.needsUpdate=true
  }
  original.clear()
  R.localClippingEnabled=false;R.shadowMap.needsUpdate=true
  building.night(state.light)
 }
 return {base,height,sync,free,init,stats,wallState:view.W,update:view.update,info:view.info,busy:view.busy}
}
function staff12(C){
 const staff=[]
 function add(x,y,h,yaw,id){
  const root=makePerson(T,{id,coat:0x1f2a44,trousers:0x1e1f22,shadowY:.02,scale:.98})
  root.position.set(x,h,-y);root.rotation.y=yaw;C.add(root,true)
  let e={root,x,y,h,yaw};staff.push(e);return e
 }
 C.layer('main');add(48,12.82,0,0,6)
 C.layer('low');C.snackStaff=[add(56.35,14.2,0,-Math.PI/2,10),add(56.35,16.5,0,-Math.PI/2,6)]
 C.layer('high');add(48,36.96,7,Math.PI,10) // R19 #6. Same usher, 820 mm behind the relocated reader.
 C.staff12=staff
 C.staffView=(camera,span,t)=>{
  const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(C.scene.matrixWorld)),s=new T.Sphere(new V(),1.5)
  staff.forEach(({root},j)=>{
   s.center.copy(root.position);root.visible=span<40&&f.intersectsSphere(s)
   staff[j].used21=root.visible&&root.parent.visible
   if(globalThis.Model21)root.visible=false
   if(root.visible&&(j===0||j===3))root.setPose({time:t,speed:0,distance:0,look:Math.sin(.56*t+j)*.25})
  })
 }
}

// Static environment colour + depth are refreshed only on view changes.
// A paused or moving viewpoint still uses the very same exterior render tree.
// R19.5. Preserve the actual exterior. Only new cuts across each wing and
// the bridge decks need closure. The horizontal slabs are cached with the site.
// R19.8. North-positive plan. Every centre course meets the level at its survey line.
const run198=[6.1,15.45,23.4,30,36.5,42.05,47.55,52.7,57.75,62.6]
function cutLimit198(){
 const h=window.JYP_DATA.levels
 return run198.slice(1).map((to,j)=>{
  const from=run198[j]
  return 'limit198+='+Number(h[j+8]-h[j+7]).toFixed(4)+'*clamp((n198-'+from.toFixed(4)+')/'+(to-from).toFixed(4)+',0.,1.);'
 }).join('\n')
}
// Section-only counterpart of the true rounded upper roof. It has no shadow,
// no written depth and no active materials borrowed from the façade.
function crown198(selected,base){
 const source=building.wallMeshes[2].geometry
 const a=source.attributes.position,n=source.attributes.normal
 const p=[],t=[],L=source.index?.count||a.count,at=i=>source.index?source.index.getX(i):i
 const edge=run198[selected-8]
 for(let j=0;j<L;j+=3){
  const q=[at(j),at(j+1),at(j+2)]
  if(q.every(i=>-a.getZ(i)<edge-.1)||q.every(i=>a.getY(i)<base+.34))continue
  if(q.every(i=>n.getY(i)<-.12))continue
  // Avoid glass ledge fragments, keeping the original rounded end returns.
  if(q.every(i=>n.getY(i)<.10))continue
  if(q.every(i=>n.getY(i)>.995)&&q.every(i=>a.getY(i)<76.)&&q.every(i=>Math.abs(a.getY(i)-a.getY(q[0]))<.00001))continue
  for(const i of q){
   p.push(a.getX(i),a.getY(i),a.getZ(i))
   t.push(n.getX(i),n.getY(i),n.getZ(i))
  }
 }
 // Two transparent return walls tie the high rim to the actual cut plane.
 // Their height is the survey height, not one tall solid elevator core.
 const dat=window.JYP_DATA
 for(const contour of [dat.inner,dat.outer]){
  const outer=contour===dat.outer
  for(let j=0;j<contour.length;j++){
   let A=contour[j],B=contour[(j+1)%contour.length]
   if(Math.max(A[1],B[1])<=edge)continue
   const cut=(l,r)=>l[1]>=edge?l:l.map((v,i)=>v+(r[i]-v)*(edge-l[1])/(r[1]-l[1]))
   const u=cut(A,B),v=cut(B,A)
   const P=r=>[r[0],Math.max(base+1.22,(window.ANS17?.up(r[2])??r[2])-(outer?2.5:1)), -r[1]]
   const a=P(u),b=P(v),c=[u[0],base+1.19,-u[1]],d=[v[0],base+1.19,-v[1]]
   for(const q of [c,d,b,c,b,a,b,d,c,a,b,c]){p.push(...q);t.push(0,-1,0)}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(t,3))
 const show={value:.2},sky={value:null}
 const m=new T.ShaderMaterial({
  uniforms:{terrain198:sky,opacity198:show,cut198:{value:edge},level198:{value:base}},
  transparent:true,depthWrite:false,depthTest:true,side:T.FrontSide,
  // Keep clear-sky pixels premultiplied through the display transfer curve.
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
  vertexShader:'varying vec3 normal198,site198; void main(){normal198=normal;site198=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 normal198,site198; uniform sampler2D terrain198; uniform float opacity198,cut198,level198; void main(){'+
   'float edge198=-site198.z-cut198; if(edge198<-.01||site198.y<level198+.2)discard;'+
   'vec3 N=normalize(normal198);float panel198=clamp(N.y,0.,1.);float gloss=.63+.37*max(0.,dot(N,normalize(vec3(.35,.86,-.29))));'+
   'float strength198=opacity198*mix(1.,.50,smoothstep(.25,.95,panel198))*smoothstep(-.01,1.2,edge198);'+
   'vec3 tint=gloss*vec3(.54,.475,.397);'+
   'if(N.y<-.8){float tile=abs(fract((site198.y-level198)/4.2+.5)-.5);float bond=1.-smoothstep(.010,.012+fwidth(site198.y)/4.2,tile);'+
    'strength198=opacity198*(.26+bond*.5);tint=vec3(.185,.192,.2);}'+
   'float back=texelFetch(terrain198,ivec2(gl_FragCoord.xy),0).a;'+
   'vec3 clear198=pow(vec3(strength198),vec3(2.2))*tint;'+
   'gl_FragColor=vec4(mix(clear198,strength198*tint,back),strength198);}'
 })
 const obj=new T.Mesh(g,m)
 obj.name='R19.8 · surveyed roof above the visible section'
 obj.position.copy(building.root.position)
 obj.renderOrder=990;obj.visible=false;S.add(obj)
 return {obj,triangles:p.length/9,show(cam,photo,terrain){
  sky.value=terrain
  const span=cam.isOrthographicCamera?(cam.top-cam.bottom)/cam.zoom:0
  const f=Math.max(0,Math.min(1,(span-20)/37))
  show.value=f*.28;obj.visible=!photo&&f>0
 },free(){obj.removeFromParent();m.dispose();g.dispose()}}
}
// 9~17층 바닥판(층 보기 바깥 지붕 고침에서도 씀) — h = 층 높이
const outlines195=[{"h":34.7,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,24.77],[75.93,22],[75.87,21.08],[75.68,19.24],[75.38,17.41],[74.78,14.71],[74.25,12.94],[73.63,11.19],[72.94,9.48],[72.15,7.81],[71.22,6.1],[48.89,6.1],[50,6.7],[50.79,7.17],[51.56,7.69],[53.01,8.83],[53.7,9.44],[54.99,10.77],[56.15,12.21],[56.67,12.98],[57.62,14.56],[58.04,15.38],[58.42,16.23],[59.05,17.96],[59.31,18.85],[59.53,19.75],[59.7,20.66],[59.84,21.57],[59.98,23.41],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20.01,23.72],[20.12,21.88],[20.24,20.96],[20.4,20.05],[20.85,18.26],[21.14,17.38],[21.83,15.67],[22.23,14.83],[22.67,14.02],[23.15,13.23],[24.22,11.72],[24.81,11.01],[25.42,10.32],[26.75,9.03],[28.19,7.87],[28.95,7.35],[29.73,6.85],[31.12,6.1],[8.78,6.1],[7.86,7.79],[7.07,9.47],[6.37,11.17],[6.05,12.04],[5.48,13.8],[5.23,14.69],[4.8,16.49],[4.46,18.3],[4.21,20.14],[4.06,21.98],[4,23.82],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[23.42,76.7],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]]]},{"h":38.9,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,24.77],[75.93,22],[75.87,21.08],[75.68,19.24],[75.38,17.41],[74.95,15.45],[58.07,15.45],[58.42,16.23],[59.05,17.96],[59.31,18.85],[59.53,19.75],[59.84,21.57],[59.98,23.41],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[26.49,60.98],[23.76,60.53],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,24.65],[20.05,22.8],[20.12,21.88],[20.24,20.96],[20.4,20.05],[20.61,19.15],[20.85,18.26],[21.14,17.38],[21.47,16.52],[21.93,15.45],[5.04,15.45],[4.62,17.39],[4.46,18.3],[4.21,20.14],[4.06,21.98],[4,23.82],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[23.42,76.7],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]],[[60,28.5],[60,23.5],[20,23.5],[20,28.5],[37.17,28.5],[37.35,28.91],[37.59,29.29],[37.88,29.62],[38.21,29.91],[38.59,30.15],[38.99,30.32],[39.56,30.47],[40,30.5],[40.44,30.47],[41.01,30.32],[41.41,30.15],[41.79,29.91],[42.12,29.62],[42.41,29.29],[42.65,28.91],[42.83,28.5]]]},{"h":43.1,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.31,70.38],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,24.77],[75.98,23.4],[59.98,23.4],[60,24.34],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,24.65],[20.02,23.4],[4.01,23.4],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]]]},{"h":47.3,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,30],[60,30],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,30],[4,30],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]]]},{"h":51.5,"plate":[[[49.22,77.61],[51.06,77.43],[53.81,77.1],[56.56,76.71],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,36.5],[60,36.5],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.98,61.21],[49.23,61.53],[46.72,61.74],[46.72,77.79]],[[32,61.65],[28.32,61.24],[26.49,60.98],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,36.5],[4,36.5],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[30.76,77.6],[33.28,77.79],[33.28,61.75]]],"bridges":[]},{"h":55.7,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.31,70.38],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,42.05],[60,42.05],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[48.31,61.62],[45.54,61.83],[41.85,61.98],[40,62],[36.61,61.93],[33.84,61.79],[31.08,61.56],[28.32,61.24],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,42.05],[4,42.05],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[35.37,77.9],[37.22,77.97]]],"bridges":[]},{"h":59.9,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,47.55],[60,47.55],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.07,61.32],[48.31,61.62],[45.54,61.83],[41.85,61.98],[40,62],[36.61,61.93],[33.84,61.79],[32,61.65],[29.24,61.36],[26.49,60.98],[23.76,60.53],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,47.55],[4,47.55],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[37.22,77.97]]],"bridges":[]},{"h":64.1,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,52.7],[60,52.7],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.98,61.21],[49.23,61.53],[47.39,61.7],[44.62,61.88],[41.85,61.98],[40,62],[36.61,61.93],[33.84,61.79],[32,61.65],[29.24,61.36],[26.49,60.98],[23.76,60.53],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,52.7],[4,52.7],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[37.22,77.97]]],"bridges":[]},{"h":68.3,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[53.81,77.1],[56.56,76.71],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[75.99,57.75],[59.79,57.75],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.98,61.21],[48.31,61.62],[44.62,61.88],[41.85,61.98],[40,62],[37.53,61.96],[35.69,61.89],[33.84,61.79],[32,61.65],[29.24,61.36],[26.49,60.98],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.21,57.75],[4,57.75],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[37.22,77.97]]],"bridges":[]},{"h":72.5}]
function roofs195(C){
 const selected=C.floor12
 if(selected<8||selected>17)return null
  const outlines=outlines195
 const geo=new T.BufferGeometry(),ps=[],ns=[],cs=[],ix=[]
 const tone=hex=>new T.Color(hex).convertSRGBToLinear()
 const cap=tone('#928778'),edge=tone('#796e61'),stone=tone('#E1D3BD')
 function put(x,y,z,n,c){ps.push(x,z,-y);ns.push(...n);cs.push(c.r,c.g,c.b)}
 function top(loop,H,shade=cap){
  const path=loop.map(([x,y])=>new T.Vector2(x,y))
  const faces=T.ShapeUtils.triangulateShape(path,[]),b=ps.length/3
  // B24: H는 숫자(평평) 또는 [y0,z0,y1,z1](앞에서 뒤로 비스듬한 지붕)
  if(Array.isArray(H)){
   const [y0,z0,y1,z1]=H,b24=(z1-z0)/(y1-y0),L=Math.hypot(1,b24)
   for(const q of path)put(q.x,q.y,z0+b24*Math.min(y1,Math.max(y0,q.y))-z0*0+0,[0,1/L,b24/L],shade)
  }else
  for(const q of path)put(q.x,q.y,H,[0,1,0],shade)
  for(const [i,j,k] of faces)ix.push(b+i,b+j,b+k)
 }
 function side(p,q,lo,hi,c=stone){
  let [x,y]=p,[u,v]=q,dx=u-x,dy=v-y,L=Math.hypot(dx,dy)
  if(L<.0001||hi<=lo)return
  const b=ps.length/3,n=[dy/L,0,dx/L]
  put(x,y,lo,n,c);put(u,v,lo,n,c);put(u,v,hi,n,c);put(x,y,hi,n,c)
  ix.push(b,b+1,b+2,b,b+2,b+3)
 }
 // The seventh-storey roof closes the toe of the arch. Keep the courtyard open.
 function clipFront(loop,maxY){
  const front=[]
  for(let i=0;i<loop.length;i++){
   let a=loop[i],b=loop[(i+1)%loop.length]
   if(a[1]<=maxY)front.push(a)
   if((a[1]<=maxY)!==(b[1]<=maxY))front.push([a[0]+(b[0]-a[0])*(maxY-a[1])/(b[1]-a[1]),maxY])
  }
  let j=front.findIndex(q=>q[1]===maxY)
  if(j>=0 && front[(j+1)%front.length][1]!==maxY)j=front.findIndex((q,i)=>q[1]===maxY&&front[(i+1)%front.length][1]===maxY)
  return [...front.slice(j+1),...front.slice(0,j+1)]
 }
 const plan=window.JYP_DATA
 let foot=[...clipFront(plan.outer,6.1),...clipFront(plan.inner,6.1)]
 // A single toe closes the south arc. The north side remains open.
 // B24 · 8층 앞 지붕(광수 12/19 19:30 "평지 같아, 각져 보여야"): 7층 위 앞 지붕을 평판 대신 앞이 낮고 뒤(8층 바닥 앞끝)로 올라가는 경사로
 // B24 지붕 고침(12/20): 7층 위 앞 지붕 임시 경사판은 안 그림 — 층 보기에서도 바깥 진짜 지붕(rim)이 그대로 보임
 // top(foot,[-12,33.3,6.1,34.666],tone('#C7B79F'))
 for(let k=8;k<selected;k++){
  const a=outlines[k-8],lo=a.h,hi=outlines[k-7].h-.025
  if(k===selected-1)for(const poly of a.plate){
   const limit=run198[selected-8]
   const part=[]
   for(let j=0;j<poly.length;j++){
    const A=poly[j],B=poly[(j+1)%poly.length]
    if(A[1]>=limit)part.push(A)
    if((A[1]>=limit)!==(B[1]>=limit))part.push([A[0]+(limit-A[1])*(B[0]-A[0])/(B[1]-A[1]),limit])
   }
   if(part.length>2)top(part,hi)
  }
  // Gallery floors belong to the shared exterior at the walking datum.
 }
 if(selected>8){
  const trim=terraces195(T,outlines,selected),b=ps.length/3
  for(let v of trim.attributes.position.array)ps.push(v)
  for(let v of trim.attributes.normal.array)ns.push(v)
  for(let v of trim.attributes.color.array)cs.push(v)
  for(let v of trim.index.array)ix.push(b+v)
  trim.dispose()
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(ps,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(ns,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(cs,3))
 geo.setIndex(ix)
 // The upper-storey underlay sits 25 mm under the floor. Its joints may
 // close gaps along the facade but must never close a true stairwell.
 const esc24=[]
 if(selected>8){
  const wells=(C.section12.stair1910||[]).flatMap(s=>s.opening.map(([x,z,u,v])=>[x-260,z-18,u-260,v-18]))
  // K24: 2개 층 통 공간(11·12층 미술관 큰 전시실·미디어아트관)의 뚫린 곳 — 회색 밑판이 덮지 않게 아래층이 보이게
  for(const [loop] of window.sectionFloors12?.[selected-1]?.voids||[]){
   const xs=loop.map(p=>p[0]),ys=loop.map(p=>p[1])
   wells.push([Math.min(...xs),-Math.max(...ys),Math.max(...xs),-Math.min(...ys)])
  }
  // A24 에스컬레이터 구멍(광수 12/20 "아래층이 보여야"): 이 층 바닥판의 에스컬 구멍(section12와 같은 lifts18.cut1910 모양, 11층까지)만
  // 회색 밑판에서도 뚫어 내려가는 에스컬·아래가 보이게. 다른 틈은 그대로 덮음. 비스듬한 교차형은 볼록 다각형(poly)으로.
  const d24=window.sectionFloors12?.[selected-1]
  const cores24=d24?(Array.isArray(d24.cores)?d24.cores:window.sectionFloors12[d24.cores]?.cores)||[]:[]
  if(selected<=11)for(const c of cores24)if(c[0]==='esc'){
   let poly=lifts18.cut1910(c)[3].map(([x,y])=>[x,-y])
   let area=0
   for(let i=0;i<poly.length;i++){const [a,b]=poly[i],[u,v]=poly[(i+1)%poly.length];area+=a*v-u*b}
   if(area<0)poly=poly.reverse()
   const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1])
   wells.push(Object.assign([Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)],{poly}))
   esc24.push([Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)])
  }
  C.esc24Wells=wells.filter(w=>w.poly).length
  if(wells.length)lifts18.cut(T,geo,wells)
 }
 geo.computeBoundingSphere()
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
 const o=new T.Mesh(geo,m);o.name='R19.8 · sloping eaves and links'
 o.position.copy(building.root.position)
 S.add(o)
 // A24 에스컬 구멍 밑 = 아래층 바닥: 아래층은 불러오지 않으므로, 구멍으로 보이는 곳(구멍+둘레 4 m)에 아래층 바닥 높이의 바닥판을 깔아
 // 땅·하늘이 비쳐 보이지 않게(내려가는 에스컬 아래 끝 발판과 이어짐). 구멍 밖은 회색 밑판이 덮어 안 보임.
 let low24=null
 if(esc24.length){
  const H=outlines[selected-9].h-.03,P=[],N=[],K=[],I=[],tile=tone('#D9D0C2')
  // 이 층 바닥판(밑판이 덮는 곳) 안에서만 — 중정·바깥으로 새지 않게. 삼각형을 구멍+4 m 네모로 잘라 씀.
  const clip=(poly,[x0,z0,x1,z1])=>{
   for(const [k,lim,sg] of [[0,x0,1],[0,x1,-1],[1,z0,1],[1,z1,-1]]){
    const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=sg*(a[k]-lim),db=sg*(b[k]-lim)
     if(da>=0)out.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])}}
    poly=out;if(poly.length<3)return null}
   return poly
  }
  const tris=[]
  for(const loop of outlines[selected-8].plate){
   const pts=loop.map(([x,y])=>new T.Vector2(x,y))
   for(const [i,j,k] of T.ShapeUtils.triangulateShape(pts,[]))tris.push([pts[i],pts[j],pts[k]].map(q=>[q.x,-q.y]))
  }
  for(const [x,z,u,v] of esc24)for(const t of tris){
   const poly=clip(t,[x-4,z-4,u+4,v+4]);if(!poly)continue
   const b=P.length/3
   for(const [X,Z] of poly){P.push(X,H,Z);N.push(0,1,0);K.push(tile.r,tile.g,tile.b)}
   for(let j=1;j<poly.length-1;j++)I.push(b,b+j,b+j+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3))
  g.setIndex(I);g.computeBoundingSphere()
  low24=new T.Mesh(g,m);low24.name='A24 · floor below escalator wells';o.add(low24)
 }
 // B24 지붕 고침: 투명 지붕(crown198)은 안 씀 — 바닥판 밖 진짜 지붕을 그대로 보여 줌(plateShader24)
 const ghost={obj:new T.Group(),triangles:0,show(){},free(){}}
 C.shell195={selected,triangles:(geo.index?.count??geo.attributes.position.count)/3,faces:building.wallMeshes.map(m=>m.name),crown:ghost.triangles,knots:run198.slice(0,selected-7)}
 return {mesh:o,ghost,free(){o.removeFromParent();geo.dispose();low24?.geometry.dispose();m.dispose();ghost.free()}}
}


// Exposed setbacks of the two wings only. Plan coordinates are X, north, elevation.
// The opaque slab below is the joint bed. No overlapping horizontal overlays.
function terraces195(T,outlines,selected){
 const P=[],N=[],C=[],I=[],cache=new Map()
 let seed=195
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function color(hex){
  if(!cache.has(hex)){
   const rgb=[hex>>16,hex>>8&255,hex&255]
   cache.set(hex,rgb.map(v=>v<11?v/3294.6:Math.pow((v/255+.055)/1.055,2.4)))
  }
  return cache.get(hex)
 }
 // Faces use flat normals. Positions and normals both use [x,elevation,-north].
 function face(hex,pts,shade=1,fade=1){
  const a=pts[0],b=pts[1],c=pts[2]
  let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],ex=c[0]-a[0],ey=c[1]-a[1],ez=c[2]-a[2]
  let nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex,L=Math.hypot(nx,ny,nz)
  if(L<1e-7)return
  const k=P.length/3,[r,g,b0]=color(hex)
  for(let i=0;i<pts.length;i++){
   let w=shade*(i<2?1:fade),q=pts[i]
   P.push(q[0],q[2],-q[1]);N.push(nx/L,nz/L,-ny/L);C.push(w*r,w*g,w*b0)
  }
  I.push(k,k+1,k+2)
  if(pts.length===4)I.push(k,k+2,k+3)
 }
 const rect=(x,y,w,d,h,c)=>face(c,[[x,y,h],[x+w,y,h],[x+w,y+d,h],[x,y+d,h]])
 function hedge(x,y,z,w){
  const d=.66
  const A=[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],B=A.map(([a,b])=>[a,b,z+.39])
  for(let i=0;i<4;i++)face(0xb9ae99,[A[i],A[(i+1)%4],B[(i+1)%4],B[i]],.57,1.63)
  face(0x665948,B)
  const count=5,step=w/count
  for(let i=0;i<count;i++){
   const cx=x+(i+.5)*step,cy=y+.318+(rand()-.5)*.105,b=z+.392,t=b+.29+.19*rand()
   const r=.45*step,q=.267,stagger=(rand()-.5)*r
   const A=[[cx-r,cy,b],[cx,cy-q,b],[cx+r,cy,b],[cx,cy+q,b]],H=[cx+stagger,cy,t]
   const c=[0x6b8056,0x76865d,0x647959,0x80936c][Math.floor(4*rand())]
   for(let j=0;j<4;j++)face(c,[A[j],A[(j+1)%4],H],.66,1.58)
  }
 }
 // A short, opaque kerb and a fine two-sided steel handrail, no glass sheets.
 function rail(path,z,plinth=true){
  let S=0,left=0,post=0
  for(let i=1;i<path.length;i++)S+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
  const gap=S/Math.max(1,Math.ceil(S/2.15))
  for(let i=1;i<path.length;i++){
   let a=path[i-1],b=path[i],u=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(u,v)
   if(l<.001)continue
   u/=l;v/=l
   // Shared miter lines prevent coplanar patches at every corner of the cap.
   function joint(j){
    if(j===0||j===path.length-1)return [-v,u]
    const A=path[j-1],B=path[j],D=path[j+1]
    const m=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.hypot(D[0]-B[0],D[1]-B[1])
    if(m<.001||n<.001)return [-v,u]
    const ax=(B[0]-A[0])/m,ay=(B[1]-A[1])/m,bx=(D[0]-B[0])/n,by=(D[1]-B[1])/n
    const f=1/Math.max(.35,1+ax*bx+ay*by)
    return [-(ay+by)*f,(ax+bx)*f]
   }
   const A=joint(i-1),B=joint(i)
   function p(s,d,h){
    const Z=typeof z==='function'?z(a[1]+s*v):z
    if(s===0)return [a[0]+d*A[0],a[1]+d*A[1],Z+h]
    if(s===l)return [b[0]+d*B[0],b[1]+d*B[1],Z+h]
    return [a[0]+s*u-v*d,a[1]+s*v+u*d,Z+h]
   }
   if(plinth){
    face(0x918978,[p(0,-.106,-.064),p(l,-.106,-.064),p(l,-.106,.229),p(0,-.106,.229)])
    face(0xd6cbb3,[p(0,-.106,.229),p(l,-.106,.229),p(l,.106,.229),p(0,.106,.229)])
    face(0x9b9382,[p(l,.106,-.064),p(0,.106,-.064),p(0,.106,.229),p(l,.106,.229)])
   }
   face(0x615d52,[p(0,-.032,.973),p(l,-.032,.973),p(l,-.032,1.056),p(0,-.032,1.056)])
   face(0xb4afa2,[p(0,-.032,1.056),p(l,-.032,1.056),p(l,.042,1.056),p(0,.042,1.056)])
   face(0x847f74,[p(0,.006,.579),p(l,.006,.579),p(l,.006,.622),p(0,.006,.622)])
   while(post<=left+l+1e-4){
    const s=post-left,low=plinth ? .213 : -.01
    face(0x605e57,[p(s-.04,0,low),p(s+.04,0,low),p(s+.04,0,1.034),p(s-.04,0,1.034)])
    face(0x716f69,[p(s,-.032,low),p(s,.032,low),p(s,.032,1.034),p(s,-.032,1.034)])
    post+=gap
   }
   left+=l
  }
 }
 // Intersect the real plate at the paving courses. Exclude the arch void,
 // keep the wings separate even after their north ends join on 13F.
 const minY=s=>Math.min(...s.plate.flat().map(p=>p[1]))
 function span(s,y,east){
  let xs=[]
  for(const poly of s.plate){
   for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length]
    if((a[1]>y)!==(b[1]>y))xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))
   }
  }
  xs.sort((a,b)=>a-b)
  return east?[Math.max(40,xs[xs.length-2]),xs[xs.length-1]]:[xs[0],Math.min(40,xs[1])]
 }
 function pave(z,a,b,edge,cols,rows){
  const row=(b-a)/rows
  for(let j=0;j<rows;j++){
   const y=a+j*row,Y=y+row-.046
   const [p,q]=edge(y),[r,s]=edge(Y)
   const u=(q-p)/cols,v=(s-r)/cols
   for(let i=0;i<cols;i++){
    const t=1+(rand()-.5)*.095
    face(0xa69d8d,[[p+u*i,y,z],[p+u*(i+1)-.046,y,z],[r+v*(i+1)-.046,Y,z],[r+v*i,Y,z]],t,j===rows-1 ? .73 : 1)
   }
  }
 }
 const plan17=typeof window!=='undefined'&&window.sectionFloors12&&window.sectionFloors12[16]
 for(let k=8;k<selected&&k<17;k++){
  const s=outlines[k-8],next=outlines[k-7]
  const y=run198[k-8],Y=run198[k-7]
  const z=next.h+.031
  // A welded, mirrored run underneath the sloping stone courses.
  // Only the central bridge still gets a horizontal deck.
  {
   const H=s.h,top=next.h,jump=top-H
   const rise=n=>H+jump*Math.min(1,Math.max(0,(n-y)/(Y-y)))
   const body=(x,n,q=0)=>[x,n,rise(n)+q]
   const westAt=n=>{
    const cut=arr=>{
     const at=[]
     for(let i=0;i<arr.length;i++){
      const a=arr[i],b=arr[(i+1)%arr.length]
      if((a[1]>n)!==(b[1]>n))at.push(a[0]+(b[0]-a[0])*(n-a[1])/(b[1]-a[1]))
     }
     if(at.length<2)return 40
     at.sort((a,b)=>a-b)
     return (at[0]+80-at[at.length-1])*.5
    }
    return [cut(window.JYP_DATA.outer),cut(window.JYP_DATA.inner)]
   }
   const n0=P.length/3,b0=I.length
   const A=[y,Y]
   const L=window.JYP_DATA
   for(const path of [L.outer,L.inner])for(const [x,n]of path){
    if(x>40||n<=y+.025||n>=Y-.025)continue
    if(n<23.6||n>=55.9)A.push(n)
   }
   const rows=Math.max(3,Math.ceil((Y-y)/1.65))
   for(let j=1;j<rows;j++)A.push(y+j*(Y-y)/rows)
   A.sort((a,b)=>a-b)
   const knots=A.filter((a,i)=>!i||a>A[i-1]+.008)
   const ladder=knots.map(n=>[n,...westAt(n)]),left=[],right=[]
   const cover=(a,b,da,db,topOffset,color)=>face(color,[body(a[1]+da,a[0],topOffset),body(a[2]-db,a[0],topOffset),body(b[2]-db,b[0],topOffset),body(b[1]+da,b[0],topOffset)])
   for(let i=1;i<ladder.length;i++){
    const a=ladder[i-1],b=ladder[i],na=a[0],nb=b[0]
    const nose=k===16&&na>=62-.001
    cover(a,b,-.055,nose?0:-.015,-.035,0xB9AB95)
    // Thickness covers the varying depth of the old sloped stone finish.
    for(const side of [1,2]){
     if(nose&&side===2)continue
     const sign=side===1?-1:1,xa=a[side]+sign*(side===1?.10:.03),xb=b[side]+sign*(side===1?.10:.03)
     const u=(h,i=0)=>body(xa-i*sign,na,h),v=(h,i=0)=>body(xb-i*sign,nb,h)
     face(0xb5a893,[u(-.36),v(-.36),v(-.064),u(-.064)],.71,1.36)
     face(0xe5d8bf,[u(-.064),v(-.064),v(.014),u(.014)])
     face(0xd7c9b5,[u(.014),v(.014),v(.014,.34),u(.014,.34)])
    }
    // Each joint terminates on a course, not on a separate storey riser.
    const cols=8,L1=a[1]+.402,L2=b[1]+.402,R1=a[2]-(nose?0:.402),R2=b[2]-(nose?0:.402)
    const row=Math.floor(((na+nb)*.5-y)/(Y-y)*rows)
    let v=nb
    if(Math.abs((nb-y)/(Y-y)*rows-Math.round((nb-y)/(Y-y)*rows))<.005&&nb-na>.07)v-=.022
    const f=(v-na)/(nb-na)
    for(let j=0;j<cols;j++){
     const X=L1+j*(R1-L1)/cols,U=L2+j*(R2-L2)/cols
     const Y1=X+(R1-L1)/cols-.028,Y2=U+(R2-L2)/cols-.028
     face(0xC8BBA7,[body(X,na),body(Y1,na),body(Y1+(Y2-Y1)*f,v),body(X+(U-X)*f,v)],.978+.036*Math.sin(j*4.7+row*2.2))
    }
    // Slot drain and two flush bronze edge caps.
    const drain=(x,u)=>face(0xA5927B,[body(x,na,.007),body(x+.066,na,.007),body(u+.066,nb,.007),body(u,nb,.007)])
    drain(a[1]+.298,b[1]+.298)
    if(!nose)drain(a[2]-.364,b[2]-.364)
   }
   // Splice the rails through the datum points without cross-rails.
   for(const [n,l,r] of ladder){
    left.push([l+.143,n])
    if(k!==16||n<=62.001)right.push([r-.171,n])
   }
   const grade=n=>rise(n)+.012
   // B24 · 지붕 경사면(광수 12/19 19:26 "밖에서 보면 지붕")에는 난간·화단·벤치를 두지 않음 — 사람이 나가는 테라스가 아님.
   if(false)rail(left,grade),rail(right,grade)
   const border=(n,d)=>westAt(n)[0]+d
   const form=(n,d,z)=>body(border(n,d),n,z)
   for(let j=0;j<0;j++){
    const m=y+(.145+.386*j)*(Y-y),M=m+.29*(Y-y)
    const floorVertices=[[m,.91],[m,1.64],[M,1.64],[M,.91]]
    const P=floorVertices.map(([n,d])=>form(n,d,.006)),Q=floorVertices.map(([n,d])=>form(n,d,.425))
    for(let i=0;i<4;i++)face(0xa29884,[P[i],P[(i+1)%4],Q[(i+1)%4],Q[i]],.68,1.42)
    face(0x544936,Q)
    const count=4,step=(M-m)/count
    for(let i=0;i<count;i++){
     const n=m+step*(i+.5),u=1.27+(rand()-.5)*.07
     const A=[form(n-step*.49,u,.426),form(n,u+.32,.426),form(n+step*.49,u,.426),form(n,u-.32,.426)]
     const h=.673+.187*rand(),B=form(n+step*.15,u,h)
     const c=[0x687c52,0x75865f,0x556e46,0x7a8d61][i]
     for(let j=0;j<4;j++)face(c,[A[j],A[(j+1)%4],B],.63,1.71)
    }
   }
   // Produce the opposite wing from identical courses and foliage, including the shading.
   const n1=P.length/3,b1=I.length
   for(let i=n0*3;i<n1*3;i+=3){
    P.push(80-P[i],P[i+1],P[i+2]);N.push(-N[i],N[i+1],N[i+2]);C.push(C[i],C[i+1],C[i+2])
   }
   for(let j=b0;j<b1;j+=3)I.push(I[j]+n1-n0,I[j+2]+n1-n0,I[j+1]+n1-n0)
  }
  // The central lookout and rails share the same cuts in all views.
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setIndex(I)
 if(P.length)g.computeBoundingSphere()
 return g
}

// Keep the 14F / 15F site culling and share one continuous exterior.
function view26(T,C){
 const keep=/^(파라솔과 비스트로|올리브 · |out$|inn$|cw$|cw17$|rim$|lin$|glass$|Ground • west road|Plinth shadow|road\/(asphalt|paving|paint)$|yard\.(asphalt|paving)$|R19.8 · sloping|B13 · sealed|하늘 마당 · 8층|전망 라운지 · 3섬|양측 화단|5F · spine|Planting shrub$|Planting upright$|Planting broad$|yard.paint$|Courtyard\.lights$)/;
 return {
 draw(W,cam,R,cull195){
   if(C.floor12===15&&cam.isPerspectiveCamera&&/^15[adejklmnopquy]$/.test(C.office26.ref26))return;
   // A fully covered view has no exterior pixels. The rectangle is convex
   // and contains neither lift shafts nor stair wells. No crop at a window.
   if(C.floor12===15&&cam.isOrthographicCamera){
    const dir=cam.getWorldDirection(new T.Vector3());
    if(dir.y<-.3){
     const test=[[26.45,65.72,53.55,76.78],[10.50,55.79,16.50,63.67],[63.5,55.79,69.50,63.67],[20.38,62.12,59.62,65.46],[4.17,52.86,7.95,56.87],[72.05,52.86,75.83,56.87]];
     const q=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,y])=>{const u=new T.Vector3(x,y,0).unproject(cam);u.addScaledVector(dir,(64.1-u.y)/dir.y);return [u.x-260,18-u.z]});
     if(test.some(([a,b,c,d])=>q.every(([x,y])=>x>a&&x<c&&y>b&&y<d)))return
    }
   }
   const hidden=[];
   W.traverseVisible(o=>{
    if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&(!keep.test(o.name)||((/^Planting broad|^yard.paint/.test(o.name))&&cam.isOrthographicCamera)||(/^Planting/.test(o.name)&&(cam.isOrthographicCamera&&(cam.top-cam.bottom)/cam.zoom<50))||(/^전망 라운지/.test(o.name)&&cam.isPerspectiveCamera))){o.visible=false;hidden.push(o)}
   });
   try{
    if(cam.isPerspectiveCamera){
     cull195(W,cam,24,()=>vista26.paint(W,cam,R),true,Infinity,false,true)
    }else if(cam.isOrthographicCamera&&(cam.top-cam.bottom)/cam.zoom<33){
     cull195(W,cam,(cam.top-cam.bottom)/cam.zoom,()=>vista26.paint(W,cam,R),false,null,false)
    }else vista26.paint(W,cam,R);
   }finally{for(const o of hidden)o.visible=true}
 },
 dispose(){}
 }
}

function environmentCache12(W,C,rig){
 // In perspective use the original unmixed solids' visibility tests.
 // The orthographic view keeps its direct, single-material buffers.
 function drawNear26(camera){
  const fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const sphere=new T.Sphere(),restore=[]
  try{
   for(const part of C.wallParts26){
    const m=part.mesh
    if(!m.visible)continue
    const g=m.geometry
    m.updateWorldMatrix(true,false)
    if(!part.clip){
     const clip=part.clip=new T.BufferGeometry(),size=g.attributes.position.count
     for(const key in g.attributes)clip.setAttribute(key,g.attributes[key])
     clip.setIndex(new T.BufferAttribute(size>65535?new Uint32Array(size):new Uint16Array(size),1).setUsage(T.DynamicDrawUsage))
     if(!g.boundingSphere)g.computeBoundingSphere()
     clip.boundingSphere=g.boundingSphere
     g.addEventListener('dispose',()=>clip.dispose())
    }
    const clip=part.clip,ix=clip.index
    let start=0,n=0
    for(const [bounds,len]of part.ranges){
     const end=start+len
     if(fr.intersectsSphere(sphere.copy(bounds).applyMatrix4(m.matrixWorld)))
      for(let i=start;i<end;i++)ix.array[n++]=i
     start=end
    }
    if(n===start)continue
    restore.push([m,g])
    if(!n)m.visible=false
    else{ix.updateRange.count=n;ix.needsUpdate=true;clip.setDrawRange(0,n);m.geometry=clip}
   }
   return R.render(W,camera)
  }finally{for(const [m,g] of restore){m.geometry=g;m.visible=true}}
 }

 // 16F only. Preserve every local vertex and its original matrix on the GPU.
 // The same GPU buffers are reused until the visible poses change.
 let bench26=null
 function drawWide26(camera){
  const root=C.scene.getObjectByName('16F · a25')
  const src=root?.children.filter(m=>m.visible&&m.isInstancedMesh&&m.userData.bake05&&m.count)
  if(!src||src.length<4)return R.render(W,camera)
  const solid=src[0].material
  if(src.some(m=>m.material!==solid||!m.geometry.index)||!solid.vertexShader?.includes('instanceMatrix'))return R.render(W,camera)
  const nMax=32768,iMax=65536
  if(!bench26){
   const g=new T.BufferGeometry()
   const vs='attribute mat4 pose26;\n'+solid.vertexShader.replace('#ifdef USE_INSTANCING','#if 1').replaceAll('instanceMatrix','pose26')
   const mat=new T.ShaderMaterial({uniforms:solid.uniforms,vertexShader:vs,fragmentShader:solid.fragmentShader,side:solid.side,vertexColors:true})
   for(const [key,n] of [['position',3],['normal',3],['color',3],['attr25',2],['pose26',16]])
    g.setAttribute(key,new T.BufferAttribute(new Float32Array(nMax*n),n).setUsage(T.DynamicDrawUsage))
   g.setIndex(new T.BufferAttribute(new Uint16Array(iMax),1).setUsage(T.DynamicDrawUsage))
   bench26=new T.Mesh(g,mat);bench26.frustumCulled=false;bench26.visible=false
   bench26.name='A26 · 16F 원경 묶음';root.add(bench26)
  }
  const state=src.map(o=>[o.id,o.geometry.id,o.count,o.instanceMatrix.version].join('.')).join('/')
  if(bench26.userData.state!==state){
   const g=bench26.geometry,A=g.attributes,idx=g.index.array
   let n=0,k=0
   for(const m of src){
    const s=m.geometry,att=s.attributes,count=att.position.count,ix=s.index.array
    if(!ix.length)continue
    if(n+count*m.count>nMax||k+ix.length*m.count>iMax){bench26.userData.state=null;return R.render(W,camera)}
    for(let q=0;q<m.count;q++){
     for(const key of ['position','color','normal','attr25'])A[key].array.set(att[key].array,n*A[key].itemSize)
     const pose=m.instanceMatrix.array.subarray(q*16,q*16+16)
     for(let i=0;i<count;i++)A.pose26.array.set(pose,(n+i)*16)
     for(let i=0;i<ix.length;i++)idx[k++]=ix[i]+n
     n+=count
    }
   }
   for(const a of Object.values(A)){a.updateRange.count=n*a.itemSize;a.needsUpdate=true}
   g.index.updateRange.count=k;g.index.needsUpdate=true;g.setDrawRange(0,k)
   bench26.userData.state=state
  }
  for(const m of src)m.visible=false
  bench26.visible=true
  try{return R.render(W,camera)}finally{bench26.visible=false;for(const m of src)m.visible=true}
 }

 let site26=null
 let lower195=null
 // Cache the opaque, stationary part of the shop with the courtyard depth.
 // Glass, moving machinery and the live screens always draw against that depth.
 const fixed21=new Set()
 const zScene=new T.Scene(),solids22=new Map()
 let slabDepth=null
 // Reuse rt before its compositing pass. Its depth must never be sampled
 // while drawing to rt. MSAA retains the ordinary shading path.
 function prepass(camera){
  if(!camera.isOrthographicCamera||rt.samples||!rt.depthTexture)return
  // Match the packer’s change to distant199. At distant scale a long
  // raked cinema wall can cover less than a pixel. Keep its ordinary shading.
  C.nearFront22.value=(camera.top-camera.bottom)/camera.zoom<=36
  for(const m of solids22.values())m.visible=false
  for(const o of fixed21)if(C.nearFront22.value&&o.name==='R11 solid'||o===C.slabMesh22){
   let m=solids22.get(o)
   if(!m){
    m=new T.Mesh(o.geometry,o===C.slabMesh22?(slabDepth??=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})):C.wallDepth22)
    m.name='2F depth '+o.name;m.matrixAutoUpdate=false;m.frustumCulled=o.frustumCulled
    solids22.set(o,m);zScene.add(m)
   }
   o.updateWorldMatrix(true,false);m.matrix.copy(o.matrixWorld);m.matrixWorldNeedsUpdate=true;m.visible=true
  }
  R.setRenderTarget(rt);R.clear();R.render(zScene,camera);R.setRenderTarget(cell)
  C.front22.value=rt.depthTexture;C.useFront22.value=true
 }
 let state21=''
 function canBake21(o){
  if(!o.isMesh||o.material?.transparent||o.material?.map?.isVideoTexture||o.material?.depthWrite===false)return false
  if(C.floor12===15&&C.office26)return o.name.startsWith('15F · ')||o.name==='R11 solid'||o.name==='R11 lamp'
  if(C.deck25)return !!o.userData.bake05||o.name==='R11 solid'||o.name==='R11 lamp'
  return o===C.slabMesh22||o.name.startsWith('R19 ')||o.name==='R20 · 바깥벽 채움'||o.name==='R21 · 에스컬레이터 고정판'||
   o.name.startsWith("AN’s · 금속")||o.userData.wall18||
   o.name==='R11 solid'||o.name==='R11 lamp'
 }
 function still21(force){
  const list=[]
  C.scene.traverseVisible(o=>{if(canBake21(o))list.push(o)})
  const state05=C.deck25?[C.deck25.service.phase,C.deck25.service.alarm,day].join('/'):''
  const tag=state05+list.map(o=>[o.id,o.geometry.attributes.position.version,o.geometry.index?.version,o.instanceMatrix?.version,o.instanceColor?.version,o.material.version].join('.')).join('/')
  if(!force&&tag===state21)return false
  state21=tag;fixed21.clear()
  for(const o of list)fixed21.add(o)
  return true
 }
 function select21(inner,hold,fn){
  // Use the full floor shader once per static rebuild. During animation
  // reapply its colour at the original point in the opaque order, including
  // exact depth ties between the slab and the escalator threshold.
  const hidden=[],slab=C.slabMesh22,authored=slab?.material
  if(slab&&!hold){
   slab.material=C.plate22
   C.plate22.uniforms.img.value=cell.texture
   slab.renderOrder=0
  }
  try{
   inner.traverseVisible(o=>{if(o!==slab&&o.isMesh&&fixed21.has(o)!==hold){hidden.push(o);o.visible=false}})
   return fn()
  }finally{
   if(slab&&!hold){
    slab.material=authored
    slab.renderOrder=390
    C.plate22.uniforms.img.value=null
   }
   for(const o of hidden)o.visible=true
  }
 }
 let cell=null,backdrop=new T.Scene(),saved=[],previous=null
 const mat=fullPlane(backdrop,{bg:{value:null},zz:{value:null}},'varying vec2 v;uniform sampler2D bg;uniform highp sampler2D zz;void main(){gl_FragColor=linearToOutputTexel(texture2D(bg,v));gl_FragDepth=texelFetch(zz,ivec2(gl_FragCoord.xy),0).x;}')
 mat.depthWrite=true;mat.depthTest=true;mat.depthFunc=T.AlwaysDepth
 return {
  paint(camera,refresh,photo){
   if(!cell||cell.width!==rt.width||cell.height!==rt.height){
    cell?.dispose();cell=new T.WebGLRenderTarget(rt.width,rt.height,{depthTexture:new T.DepthTexture(rt.width,rt.height)})
    cell.texture.encoding=T.sRGBEncoding
    mat.uniforms.bg.value=cell.texture;mat.uniforms.zz.value=cell.depthTexture;refresh=true
   }
   if(C.floor12>=8){
    if(!lower195)lower195=roofs195(C)
    if(lower195){lower195.mesh.visible=!photo;lower195.ghost.obj.visible=false}
   }
   const inner=photo?cin11.deck.scene:C.scene
   const two=C.floor12===2&&!photo,span=(camera.top-camera.bottom)/camera.zoom
   if(C.useFront22){C.front22.value=null;C.useFront22.value=C.nearFront22.value=false}
   const staffOnly=!!C.deck25&&!photo&&camera.isOrthographicCamera&&span<16
   const office=!!C.office26&&C.floor12===15&&!photo,layered=two||staffOnly||office
   const build21=layered&&still21(refresh||inner!==previous)
   const bakeClip05=fn=>staffOnly?cull195(W,camera,span,fn,false,Infinity,true):fn()
   if(refresh||previous!==inner||build21){
    previous=inner
    inner.visible=false
    const oldAmbient=ambient.visible,oldSun=sun.visible,oldRig=rig.visible
    if(C.floor12>=8&&!photo){ambient.visible=sun.visible=true;rig.visible=false}
    // 14F/15F court daylight. Keep the real limestone and its relief on
    // both the surveyed rim and the sloping courses visible below it.
    const bounce26=!photo&&(C.floor12===14||C.floor12===15)?[1,.43,0][day]:0
    const rim26=bounce26&&building.wallMeshes.find(q=>q.name==='rim')?.material,tiles26=bounce26&&lower195?.mesh.material
    const rimLight26=rim26?.emissive,tilesLight26=tiles26?.emissive
    if(rimLight26)rim26.emissive=new T.Color(.362,.305,.212).multiplyScalar(bounce26)
    if(tilesLight26)tiles26.emissive=new T.Color(.323,.273,.193).multiplyScalar(bounce26)
    try{
     R.setRenderTarget(cell);R.info.reset();R.clear();if(two)prepass(camera);if((C.floor12===14||C.floor12===15)&&!photo)(site26??=view26(T,C)).draw(W,camera,R,cull195);else if(!(staffOnly&&C.covered05(camera))){
      if(camera.isPerspectiveCamera&&!photo&&(C.floor12===7||C.floor12>=10)){
       // Conservatively bound stationary exterior geometry against the actual
       // window camera. Avoid submitting invisible yard and facade clusters.
       cull195(W,camera,24,()=>vista26.paint(W,camera,R),true,Infinity,false,2)
      }else cull195(W,camera,(camera.top-camera.bottom)/camera.zoom,()=>(camera.isPerspectiveCamera||C.floor12>=10&&C.floor12<=17)?vista26.paint(W,camera,R):R.render(W,camera),C.floor12===1&&!photo,two?C.cutHeight:C.deck25&&!photo?Infinity:null,!!C.deck25)
     }
     C.staticBatch={...R.info.render}
    }finally{
     if(rimLight26)rim26.emissive=rimLight26
     if(tilesLight26)tiles26.emissive=tilesLight26
     ambient.visible=oldAmbient;sun.visible=oldSun;rig.visible=oldRig;inner.visible=true
    }
   }
   if(!layered){R.setRenderTarget(rt);R.clear();R.info.reset();R.render(backdrop,screen)}
   if(lower195)lower195.ghost.show(camera,photo,cell.texture)
   for(let child of W.children)if(child!==inner&&child!==rig&&child!==lower195?.ghost.obj&&child.visible){saved.push(child);child.visible=false}
   const color=W.background;W.background=null
   try{
    if(layered){
     if(build21){
      R.setRenderTarget(cell)
      if(office)R.info.reset()
      select21(inner,true,()=>bakeClip05(()=>R.render(W,camera)))
      if(office)C.office26.baked={...R.info.render}
     }
     if(two){C.front22.value=null;C.useFront22.value=C.nearFront22.value=false}
     R.setRenderTarget(rt);R.clear();R.info.reset()
     R.render(backdrop,screen)
     select21(inner,false,()=>cull195(W,camera,span,()=>R.render(W,camera),false,Infinity,staffOnly,office))
     if(office&&build21){
      for(const k of ['calls','triangles','lines','points'])R.info.render[k]+=C.office26.baked[k]
     }
    }else cull195(W,camera,span,()=>C.floor12===16&&!photo&&camera.isOrthographicCamera&&span>=16?drawWide26(camera):camera.isPerspectiveCamera&&!photo&&C.wallParts26?drawNear26(camera):R.render(W,camera),C.floor12===1&&!photo,C.deck25&&!photo?Infinity:null,!!C.deck25,C.floor12===14&&!photo)
   }finally{
    if(two){C.front22.value=null;C.useFront22.value=C.nearFront22.value=false}
    if(lower195)lower195.ghost.obj.visible=false
    W.background=color
    for(let q of saved)q.visible=true
    saved.length=0
   }
  },
  dispose(){bench26?.geometry.dispose();bench26?.material.dispose();bench26?.removeFromParent();bench26=null;site26?.dispose();C.plate22?.dispose();slabDepth?.dispose();C.wallDepth22?.dispose();solids22.clear();zScene.clear();lower195?.free();cell?.dispose();mat.dispose();backdrop.children[0].geometry.dispose()}
 }
}


// R19.5 C. Preserve authored geometry and the source order of glass surfaces.
// Each chunk uses its exact object-space box. Filter with the orthographic
// camera before submission, then restore shared exterior buffers in finally.
function cull195(W,cam,span,render,atrium199=false,clip21=null,deck25=false,site26=false){
 const lens26=site26===2,upper21=clip21!==null
 if(upper21)atrium199=true
 const distant=atrium199&&span>=33,eye=cam.getWorldDirection(new T.Vector3()).negate(),flat=distant&&eye.y>.99995
 const pixel=span/Math.max(innerHeight,800)
 if(span>33&&!distant || !cam.isOrthographicCamera&&!site26)return render()
 const memo=cull195.memo||(cull195.memo=new WeakMap),undo=[]
 const fr=new T.Frustum(),mv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),local=new T.Matrix4()
 const ball=new T.Sphere(),M=new T.Matrix4()
 W.updateMatrixWorld(true)
 let sealed199=!upper21&&atrium199&&span<32&&eye.y>.45
 if(sealed199)for(const sx of [-1,1])for(const sy of [-1,1]){
  const q=new T.Vector3(sx,sy,0).unproject(cam)
  q.addScaledVector(eye,(.29-q.y)/eye.y)
  if(q.x<269||q.x>331||q.z< -(Math.abs(q.x-300)<19?57.8:53.4)||q.z>12)sealed199=false
 }
 function filter(o){
  if(!o.isMesh)return
  if(deck25&&upper21&&clip21===Infinity){
   const low=/^(테라스 카페 4–7F|4F · 노을 언덕|티크 스툴|파라솔과 비스트로|테라조 선반 · 발걸이|자두색 라운지 18석|전망 라운지 · 3섬|계단 · 7층 → 8층)/.test(o.name)
   const garden=o.parent?.name==='북쪽 아치 · 공용 라운지 8F'
   if(span>20&&/^(Planting |yard\.|Ground •|Plinth shadow|road\/|grass$)/.test(o.name)){o.visible=false;undo.push(()=>o.visible=true);return}
   if(low||garden&&o.isInstancedMesh&&(flat||span<28&&eye.y>.42)){
    o.visible=false;undo.push(()=>o.visible=true);return
   }
  }
  if(deck25&&upper21&&clip21===Infinity&&o.parent?.userData.wallSign197&&o.parent?.name?.startsWith('테라스 · ')){
   o.visible=false;undo.push(()=>o.visible=true);return
  }
  if(sealed199&&/^(yard\.(paving|paint|asphalt)|Plinth shadow|Ground •|Planting •|road\/(asphalt|paint|paving)|grass$)/.test(o.name)){
   o.visible=false;undo.push(()=>o.visible=true);return
  }
  let g=o.geometry,p=g?.attributes?.position
  if(!p)return
  if(o.isInstancedMesh){
   // The storey is a true section. A vertical view sees only upper faces of the box instances.
   const cabin=!!o.userData.cabin18||!!((deck25||site26)&&/^EV · car/.test(o.name)),flora=/^Planting /.test(o.name)
   const roofSeat26=lens26&&o.parent?.name==='북쪽 아치 · 공용 라운지 8F'
   if(!roofSeat26&&!cabin&&!flora&&!(distant&&g.type==='BoxGeometry'))return
   if(flat&&g.type==='BoxGeometry'&&g.index?.count===36&&o.material.side===0){
    const {start,count}=g.drawRange
    g.setDrawRange(12,6)
    undo.push(()=>g.setDrawRange(start,count))
   }
   if(!roofSeat26&&!cabin&&!flora&&(!distant||flat))return
   fr.setFromProjectionMatrix(local.multiplyMatrices(mv,o.matrixWorld))
   if(!g.boundingSphere)g.computeBoundingSphere()
   const m=o.instanceMatrix,c=o.instanceColor,n=o.count,plant=flora
   let d=memo.get(o)
   if(!d){d={sm:m.clone(),sc:c?.clone()};memo.set(o,d)}
   // Keep the authored plants, placements and leaf atlas. Far LOD retains
   // the trunk and the larger sprays. It is scoped to this render pass.
   if(distant&&flora&&g.index&&g.attributes.uv){
    if(!d.index199)d.index199=new WeakMap()
    let lod=d.index199.get(g)
    const tied=g.index
    if(!lod){
     const old=tied.array,uv=g.attributes.uv,p=g.attributes.position.array,ids=[]
     const bloom=!!g.attributes.flowerHead,low=bloom||/shrub/.test(o.name)
     for(let j=0;j<old.length;j+=6){
      const a=old[j],b=old[j+1],r=old[j+2]
      const wood=uv.getX(a)>.751&&uv.getY(a)>.75&&uv.getY(b)>.75
      const w=(p[3*a]-p[3*r])**2+(p[3*a+1]-p[3*r+1])**2+(p[3*a+2]-p[3*r+2])**2
      if(wood){if(low||p[3*a+1]>3.3)continue}
      else if(low){if(!g.attributes.flowerHead?.getX(a)&&(Math.floor(a/4)%2))continue}
      else if(w<.79)continue
      ids.push(...old.subarray(j,j+6))
     }
     lod=new T.BufferAttribute(new tied.array.constructor(ids),1)
     d.index199.set(g,lod)
    }
    g.index=lod;undo.push(()=>g.index=tied)
   }
   // For opaque single-colour cuboids only: turn the three visible sides
   // onto +X +Y +Z using a determinant-positive signed permutation.
   // This uses the same positions, colours and normals in a single draw.
   const half=distant&&!flat&&g.type==='BoxGeometry'&&g.index?.count===36&&o.material.side===0&&!o.material.map&&!o.material.transparent
   const dir=half&&eye.clone().transformDirection(M.copy(o.matrixWorld).invert())
   if(half){
    const full=g.index
    if(!d.half199)d.half199=new T.BufferAttribute(new Uint16Array([0,12,24].flatMap(j=>Array.from(full.array.slice(j,j+6)))),1)
    g.index=d.half199;undo.push(()=>g.index=full)
   }


   const {sm,sc}=d
   const plantAttrib=(plant||roofSeat26)&&atrium199&&Object.entries(g.attributes).filter(([k,v])=>v.isInstancedBufferAttribute)
   const aux=plantAttrib?plantAttrib.map(([k,v])=>[k,v,d[k]??(d[k]=v.clone())]):[]
   let k=0
   for(let i=0;i<n;i++){
    if(atrium199&&!plant&&m.array[i*16+13]<-100)continue
    M.fromArray(m.array,i*16)
    if(distant&&!plant){
     let b=M.elements,W=Math.abs(b[0])+Math.abs(b[2])+Math.abs(b[1]),D=Math.abs(b[8])+Math.abs(b[10]),H=Math.abs(b[4])+Math.abs(b[5])+Math.abs(b[6])
     if(Math.max(W,H,D)<pixel*2.4||Math.max(W*D,W*H,D*H)<pixel*pixel*1.25)continue
    }
    ball.copy(g.boundingSphere).applyMatrix4(M)
    if(plant)ball.radius+=.9
    if(!fr.intersectsSphere(ball))continue
    if(plant&&!atrium199)return
    for(let j=0;j<16;j++)sm.array[k*16+j]=m.array[16*i+j]
    if(half){
     const b=M.elements,t=16*k,B=sm.array
     const ax=(dir.x*b[0]+dir.y*b[1]+dir.z*b[2])<0?-1:1
     const ay=(dir.x*b[4]+dir.y*b[5]+dir.z*b[6])<0?-1:1
     const az=(dir.x*b[8]+dir.y*b[9]+dir.z*b[10])<0?-1:1
     const i0=AX(0),i1=AX(8)
     function AX(j){return t+(ax*ay*az<0?8-j:j)}
     for(let j=0;j<3;j++){B[i0+j]=ax*b[j];B[t+4+j]=ay*b[j+4];B[i1+j]=az*b[j+8]}
    }

    for(const [,old,small] of aux){const z=small.itemSize;for(let j=0;j<z;j++)small.array[k*z+j]=old.array[i*z+j]}
    if(c)for(let j=0;j<3;j++)sc.array[k*3+j]=c.array[3*i+j]
    k++
   }
   if(!k){o.visible=false;undo.push(()=>o.visible=true);return}
   if((!plant||atrium199)&&(k<n||half)){
    for(const [name,old,small] of aux){small.needsUpdate=true;g.setAttribute(name,small);undo.push(()=>g.setAttribute(name,old))}
    sm.needsUpdate=true;if(c)sc.needsUpdate=true
    o.count=k;o.instanceMatrix=sm;if(c)o.instanceColor=sc
    undo.push(()=>{o.count=n;o.instanceMatrix=m;if(c)o.instanceColor=c})
   }
   return
  }
  if(atrium199&&span<=28&&p.count>=3&&!o.isInstancedMesh&&/^(yard\.|road\/|out$|inn$|vc$|rim$|lin$|box$|grass$|wood$|lamp$|glass$|door$|쇼윈도|측문|Planting|1F • campaign)/.test(o.name)){
   if(!g.boundingBox)g.computeBoundingBox()
   fr.setFromProjectionMatrix(local.multiplyMatrices(mv,o.matrixWorld))
   if(!fr.intersectsBox(g.boundingBox)){o.visible=false;undo.push(()=>o.visible=true);return}
  }
  // Merging the 16F wall must not activate the large-mesh tiny-face filter.
  if(deck25&&o.name==='R20 · 바깥벽 채움')return
  if(p.count<(atrium199&&span<30?24:2500) || !(lens26&&/^(R19.8 · sloping|cw|inn$|rim$)/.test(o.name))&&!(deck25&&(p.count>870||span<16&&/^(A25 · (단면 유리|glass|leaves)|EV · )/.test(o.name)))&&!/^(측문|1F • campaign|Planting|glass$|door$|wood$|lamp$|yard\.|4F ·|road\/|쇼윈도|box$|vc$|rim$|lin$|out$|inn$|테라스 카페 4–7F|concourse\.)/.test(o.name)||!p.isBufferAttribute||p.itemSize!==3||Array.isArray(o.material)||g.index?.usage===T.DynamicDrawUsage)return
  const a=g.index,D=g.drawRange,s=D.start,n=Math.min(D.count,(a?a.count:p.count)-s)
  if(n<(atrium199&&span<30?24:600)||s%3||n%3)return
  let h=memo.get(g)
  if(!h||h.a!==a||h.version!==a?.version||h.p!==p||h.rev!==p.version){
   const orig=a?.array||((p.count>65534?new Uint32Array(p.count):new Uint16Array(p.count)).map((_,i)=>i))
   const temp=new T.BufferAttribute(new orig.constructor(orig.length),1).setUsage(T.DynamicDrawUsage)
   h={a,version:a?.version,p,rev:p.version,orig,temp,grid:[]};memo.set(g,h)
   for(let i=0;i<orig.length;i+=60){
    const end=Math.min(i+60,orig.length),b=new T.Box3(),V=new T.Vector3()
    for(let l=i;l<end;l++)b.expandByPoint(V.fromArray(p.array,orig[l]*3))
    h.grid.push(b.expandByScalar(.12))
   }
  }
  fr.setFromProjectionMatrix(local.multiplyMatrices(mv,o.matrixWorld))
  // On 1F the original exterior shader clips the building at <=3.60m.
  // For a distant view, drop those invisible triangles before GPU submission.
  const shell=distant&&/^(box|vc|out|inn|lin|rim)$/.test(o.name)
  const sight=eye.clone().transformDirection(M.copy(o.matrixWorld).invert())
  const cull=deck25&&distant&&upper21||distant&&(shell||/^(yard\.structure|road\/street furniture|쇼윈도)/.test(o.name))
  const one=o.material.side===0,vertices=p.array
  let k=0
  for(let j=Math.floor(s/60);j<h.grid.length&&j*60<s+n;j++){
   if(!fr.intersectsBox(h.grid[j]))continue
   const l=Math.max(s,60*j),u=Math.min(s+n,60*j+60)
   if(!(deck25&&span<16)&&!cull){h.temp.array.set(h.orig.subarray(l,u),k);k+=u-l;continue}
   for(let q=l;q<u;q+=3){
    const ai=h.orig[q],bi=h.orig[q+1],ci=h.orig[q+2],a=ai*3,b=bi*3,c=ci*3
    if(deck25&&span<16){
     function f(i){
      const e=local.elements,x=vertices[i],y=vertices[i+1],z=vertices[i+2]
      const X=x*e[0]+y*e[4]+z*e[8]+e[12],Y=x*e[1]+y*e[5]+z*e[9]+e[13]
      return (X<-1.001?1:X>1.001?2:0)|(Y<-1.001?4:Y>1.001?8:0)
     }
     if(f(a)&f(b)&f(c))continue
     h.temp.array[k++]=ai;h.temp.array[k++]=bi;h.temp.array[k++]=ci;continue
    }
    if(shell&&Math.min(vertices[a+1],vertices[b+1],vertices[c+1])+o.matrixWorld.elements[13]>(upper21?clip21+.015:3.615))continue
    const x=vertices[b]-vertices[a],y=vertices[b+1]-vertices[a+1],z=vertices[b+2]-vertices[a+2]
    const X=vertices[c]-vertices[a],Y=vertices[c+1]-vertices[a+1],Z=vertices[c+2]-vertices[a+2]
    const area=(y*Z-z*Y)*sight.x+(z*X-x*Z)*sight.y+(x*Y-y*X)*sight.z
    if(one&&area<=0||Math.abs(area)<pixel*pixel*(deck25?1.18:.275))continue
    h.temp.array[k++]=ai;h.temp.array[k++]=bi;h.temp.array[k++]=ci
   }
  }
  if(!k){o.visible=false;undo.push(()=>o.visible=true);return}
  if(k===n)return
  const count=D.count;g.index=h.temp;g.index.needsUpdate=true;g.setDrawRange(0,k)
  undo.push(()=>{g.index=a;g.setDrawRange(s,count)})
 }
 try{W.traverseVisible(filter);return render()}finally{for(let i=undo.length-1;i>=0;i--)undo[i]()}
}

