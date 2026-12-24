// 층 보기마다 '반만 잘린 벽·문', '몸통 없는 승강기', '바닥 모서리 밖으로 나간 철계단'을 자료로 찾음(광수 12/25).
// tools/cut_check.py가 브라우저에 넣어 돌림. 묶기 전 조각(window.__dump26)·문·승강기·철계단 자료를 읽고 그림은 안 봄.
;(()=>{
 window.CUT26={}
 const r2=v=>Math.round(v*100)/100
 window.__dump26=C=>{
  const T=C.THREE||THREE,b=new T.Box3(),items=[]
  const info=C.section12,base=info.height,cut=info.cut
  for(const [layer,g] of Object.entries(C.groups)){
   if(/Lid$/.test(layer)||layer==='low'&&C.floor12<4&&C.floor12>1)continue
   for(const o of g.children){
    if(!o.isMesh||!o.geometry)continue
    o.updateMatrix();if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
    b.copy(o.geometry.boundingBox).applyMatrix4(o.matrix);if(b.isEmpty())continue
    items.push({layer,block:!!o.userData.block,wall:!!o.userData.wall18,q:[b.min.x,-b.max.z,b.max.x,-b.min.z,b.min.y,b.max.y]})
   }
  }
  CUT26.C=C;CUT26.items=items;CUT26.base=base;CUT26.cut=cut
 }
 window.cutCheck26=level=>{
  const {C,items,base,cut}=CUT26,out=[],n=parseInt(level)
  const limit=(x,y)=>{for(const [a,b,c,d,t] of C.raised26||[])if(x>=a&&x<=c&&y>=b&&y<=d)return t;return cut}
  if(n===15)out.push(['검사 못 함','15층은 따로 만든 층(Office26)이라 이 조각 자료에 없음 — 승강기는 사진으로 볼 것'])
  // 1. 문: 문짝 위끝(2.05 m)이 자르는 높이보다 위면 반만 남음. 바닥이 자르는 높이보다 위면 통째로 안 보이니 괜찮음.
  const old1=n===1?/^(main|entry|low)/:null   // 1층의 옛 영화관 묶음은 늘 숨김(지금 1층은 packs/floor-1F.js가 따로 그림)
  for(const d of C.doors){
   if(old1&&/^BOOTH/.test(d.id||''))continue
   const h=d.h||0,top=limit(d.x,d.y);if(h<base-6.1||h>=top-.05||n>1&&h<base-.5&&h+2.1<base)continue
   if(h+2.05>top+.01)out.push(['반만 잘린 문',d.id||d.kind,r2(d.x),r2(d.y),'바닥 '+r2(h),'자름 '+r2(top),'보이는 높이 '+r2(top-h)])
  }
  // 2. 벽: 그 자리 바닥(벽 아래끝)에서 자르는 높이까지가 0.3~1.9 m이고 벽은 더 높은 것
  const seen=new Map()
  for(const {layer,wall,block,q:[x,y,X,Y,lo,hi]} of items){
   const W=X-x,D=Y-y;if(!block||Math.min(W,D)>.3||Math.max(W,D)<.5||hi-lo<2)continue
   if(old1?.test(layer))continue
   const top=limit((x+X)/2,(y+Y)/2),show=top-lo
   if(lo<base-.3||hi<top+.12||show<.5||show>1.9)continue
   const k=layer+Math.round(x/3)+','+Math.round(y/3)+','+r2(lo);if(seen.has(k))continue;seen.set(k,1)
   out.push(['반만 잘린 벽',layer+(wall?'·벽':''),r2((x+X)/2),r2((y+Y)/2),'아래 '+r2(lo),'위 '+r2(hi),'보이는 높이 '+r2(show)])
  }
  // 3. 승강기: 그 층에 문이 있는 승강기마다 옆·뒤 벽이 있나(둘레 4면 가운데 문 없는 면에서 벽 조각을 찾음)
  const S=lifts18.survey(level)
  const solid=(x,y,h)=>items.some(({block,q})=>block&&q[5]-q[4]>1.1&&x>q[0]-.2&&x<q[2]+.2&&y>q[1]-.2&&y<q[3]+.2&&q[4]<h+.4&&q[5]>h+1)
  const deck=window.Unit21?.data
  const inDeck=(x,y)=>!!deck&&deck.core.some(([k,p])=>{const X=p.map(v=>v[0]),Y=p.map(v=>v[1]);return k==='ev'&&x>Math.min(...X)-.3&&x<Math.max(...X)+.3&&y>Math.min(...Y)-.3&&y<Math.max(...Y)+.3})
  if(n!==15)for(const s of S.shafts){
   if(n===4&&/^EV-C/.test(s.id))continue   // 4층 마당 승강기 벽·지붕은 마당 한 덩어리(cinema/yard12.js slab 54~58.4 × 9.8~12.8, 높이 3.5)에 들어 있음
   const [l,t,r,b]=s.bay,h=s.cn?s.cn.floor:base,mid=[[(l+r)/2-260,18-t,0,-1],[(l+r)/2-260,18-b,0,1],[l-260,18-(t+b)/2,-1,0],[r-260,18-(t+b)/2,1,0]]
   const miss=mid.filter(([x,y,nx,nz])=>!s.faces.some(f=>f.nx===nx&&f.nz===nz)&&!solid(x,y,h)&&!inDeck(x,y))
   if(miss.length>1)out.push(['몸통 없는 승강기',s.id,r2((l+r)/2-260),r2(18-(t+b)/2),'벽 없는 면 '+miss.length])
  }
  // 3-2. 2·3층에서 내려다보이는 1층 로비의 승강기: 이 층 통로가 덮거나(C2) 로비 사본이 몸통을 그려야 함(C1)
  if(n===2||n===3){
   const low=C.scene.children.find(o=>/로비$/.test(o.name)),v=new (C.THREE||THREE).Vector3()
   for(const [name,x,y] of [['영화관 EV C1',24.3,10.4],['영화관 EV C2',55.7,10.6]]){
    const covered=S.shafts.some(({bay:[l,t,r,b]})=>x>l-260&&x<r-260&&y>18-b&&y<18-t)
    let roof=false
    if(!covered&&low)low.traverse(o=>{if(roof||!o.isMesh)return;const p=o.geometry.attributes.position,ix=o.geometry.index;if(!p||!ix)return
     for(let i=0;i+2<ix.count&&!roof;i+=3){let X=0,Y=0,Z=0;for(let j=0;j<3;j++){v.fromBufferAttribute(p,ix.getX(i+j));X+=v.x/3;Y+=v.y/3;Z-=v.z/3};if(Y>4&&Y<6.1&&Math.abs(X-x)<1.5&&Math.abs(Z-y)<1.5)roof=true}})
    if(!covered&&!roof)out.push(['몸통 없는 승강기',name+'(1층 로비)',x,y])
   }
  }
  // 4. 철계단: 첫 단·끝 단 폭 전체가 그 높이의 바닥판 위에 닿나
  const A=C.projectionAccess18
  const floorAt=(x,y,h)=>items.some(({q})=>x>q[0]-.02&&x<q[2]+.02&&y>q[1]-.02&&y<q[3]+.02&&Math.abs(q[5]-h)<.06&&q[2]-q[0]>.5&&q[3]-q[1]>.5)||h===0
  for(const f of A?.flights||[])for(const [who,p,o] of [['아래 끝',f.start,f.end],['위 끝',f.end,f.start]]){
   const L=Math.hypot(o[0]-p[0],o[1]-p[1]),u=[(o[0]-p[0])/L,(o[1]-p[1])/L],bad=[-.62,0,.62].filter(k=>!floorAt(p[0]-u[0]*.08-u[1]*k,p[1]-u[1]*.08+u[0]*k,p[2]))
   if(bad.length&&p[2]>=(n===2||n===3?7:base-6.1)/* 2·3층 보기에선 2관(1층) 쪽 철계단은 안 그려짐 */&&Math.min(f.start[2],f.end[2])<limit(...p))out.push(['바닥 밖 철계단',who,r2(p[0]),r2(p[1]),'높이 '+r2(p[2]),'폭 가운데 '+bad.length+'/3 이 바닥 밖'])
  }
  return {level,base,cut:r2(cut),doors:C.doors.length,lifts:S.shafts.length,flights:A?.flights?.length||0,items:items.length,out}
 }
})()
