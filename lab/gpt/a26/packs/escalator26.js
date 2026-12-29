/* AN'S a26 · Escalator finishes 1.  Authoring X/Y -> world 260+X / 18-Y.
 * One indexed batch on the existing lift datum. Does not own any flight, cut,
 * door controller or floor texture. No edits to a floor's decoded plan.
 */
(function () {
'use strict'
const levels=['B5','B4','B3','B2','B1','1F','2F','3F','4F','5F','6F','7F','8F','9F','10F','11F']
const datum=[-23.9,-19.4,-15.5,-11,-5,0,6,12,17,21.5,26,30.5,34.7,38.9,43.1,47.3]
const signs=[-1,1]
function install(b,T,sections) {
 const l=b.lifts18, ix=levels.indexOf(b.level), f=ix-4, C=b.C
 if(ix<0||!l?.flights?.length||b.fixEsc26)return
 const u=f<2?C?.unit21:C?.['unit'+f], plan=f<2?u?.data:sections?.[f-1]?.['unit'+f]
 const items=f<2?plan?.objs?.map(v=>[v.id,v]):plan?.items
 const stats={level:b.level,wells:[],signs:[]}
 const pos=[],uv=[],idx=[],colors=[],high=[]
 const W=f<0?256:1024,H=1024,L=W-204
 const page=document.createElement('canvas')
 page.width=W;page.height=H
 const pen=page.getContext('2d',{alpha:false})
 function paint(x,y,w,h,fn){
  pen.save();pen.translate(x,y);pen.beginPath();pen.rect(0,0,w,h);pen.clip()
  fn(w,h);pen.restore()
  return [(x+1)/W,1-(y+h-1)/H,(x+w-1)/W,1-(y+1)/H]
 }
 function rect(c,x,y,w,h){pen.fillStyle=c;pen.fillRect(x,y,w,h)}
 function grad(stops,h,hor=false){
  const g=pen.createLinearGradient(0,0,hor?h:0,hor?0:h)
  stops.forEach(([t,c])=>g.addColorStop(t,c));return g
 }
 rect('#dfd8c9',0,0,W,H)
 const white=paint(L+12,4,172,44,(w,h)=>rect('white',0,0,w,h))
 const swatches=new Map()
 function rgb(c){
  if(!swatches.has(c))swatches.set(c,new T.Color(c).convertSRGBToLinear().toArray())
  return swatches.get(c)
 }
 function face(a,b,c,d,color='#ffffff',tile=white){
  const i=pos.length/3, [x,y,U,V]=tile, t=rgb(color)
  pos.push(...a,...b,...c,...d);uv.push(x,y,U,y,U,V,x,V)
  colors.push(...t,...t,...t,...t);idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 // Lined return panels and non-repeating lower landing, shaded along both rims.
 const wall=paint(L+6,62,192,286,(w,h)=>{
  rect(grad([[0,'#504a43'],[.052,'#6e675c'],[.18,'#968d7e'],[.7,'#aca395'],[.91,'#b8ac9b'],[.96,'#766d60'],[1,'#524c46']],h),0,0,w,h)
  for(let i=1;i<4;i++){
   rect('#362d2530',i*w/4-1,0,1,h);rect('#fff9e420',i*w/4,0,1,h)
  }
  for(const [y,c]of [[.055,'#dccfb484'],[.068,'#362d2580'],[.91,'#655d51'],[.915,'#d2bd97'],[.93,'#766e62']])rect(c,0,y*h,w,1.5)
 })
 const tile=paint(L+6,358,192,444,(w,h)=>{
  rect(grad([[0,'#756d62'],[.12,'#b7ac9b'],[.5,'#cbc2b4'],[.92,'#baae9a'],[1,'#786f62']],h),0,0,w,h)
  for(let i=0;i<6;i++)for(let j=0;j<18;j++){
   rect((i*3+j*7)%5<2?'#fff7e00a':'#54423108',i*w/6,j*h/18,w/6-.8,h/18-.7)
  }
  for(let i=1;i<6;i++)rect('#63594b66',i*w/6,0,1,h)
  for(let i=1;i<18;i++)rect('#63594b66',0,i*h/18,w,.9)
  rect(grad([[0,'#211c16ab'],[.19,'#211c160d'],[.81,'#211c160d'],[1,'#211c16ab']],w,true),0,0,w,h)
 })
 function well(id,x0,x1,z0,z1,top,y,rim){
  // Four welded returns, including the two ends beyond the combs. Top
  // overhang is UNDER the host slab. No opaque lid above descending steps.
  const start=idx.length
  const ring=(h,d)=>[[x0-d,h,z0-d],[x1+d,h,z0-d],[x1+d,h,z1+d],[x0-d,h,z1+d]]
  const A=ring(y,0),B=ring(top-.10,0),D=ring(top,rim)
  face(...A,'#ffffff',tile)
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   face(A[j],A[k],B[k],B[j],j%2?'#f3f2ef':'#ffffff',wall)
   face(B[j],B[k],D[k],D[j],j%2?'#766f64':'#897f73')
  }
  stats.wells.push({id,x0,x1,z0,z1,top,y,rim,start,count:idx.length-start})
 }
 const depth=ix?datum[ix]-datum[ix-1]:.48
 for(const q of l.flights){
  if(!/^ESC-[EW]$/.test(q.id))continue
  well(q.id,q.x-1.842,q.x+1.842,q.z-q.L+.012,q.z-1.662,0,-depth-.022,.264)
 }
 if(C?.escWell26&&f>=1){
  // 영화관 줄의 겉판은 commons.js(lifts18.runs)가 백화점과 같은 모양으로 함께 만듦. 여기선 지하로 가는 구멍 안쪽 벽만.
  // 1층 화면은 floor-1F.js 가 지하 1층 바닥을 직접 깔아 줌(막힌 통 벽 없이 트인 지하 그대로). 이 통은 3·4관 보기에서만.
  const h=datum[ix]
  well('CINE',288.38,302.7,6.87,9.97,-h,-5.025-h,.14)
  if(f===1)high.push(...idx.splice(stats.wells[stats.wells.length-1].start))
 }
 const safetyEnd=idx.length
 // Read per-landing destinations. Opposite faces use opposite local right
 // vectors AND swap north/south rows; the glyphs themselves never mirror.
 const font='Arial,"Noto Sans CJK KR","Malgun Gothic",sans-serif'
 function text(value,x,y,h,max,ink,alignment='left'){
  pen.textAlign=alignment;pen.textBaseline='middle'
  pen.font='bold '+h+'px '+font;pen.fillStyle=ink
  // 긴 매장 줄은 옆으로 누르기 전에 글자 크기부터 줄임(글씨 점검 12/27)
  const wide=pen.measureText(value).width
  if(wide>max)pen.font='bold '+Math.max(h*.78,h*max/wide)+'px '+font
  pen.fillText(value,x,y,max)
 }
 function arrow(x,y,d,r,color){
  pen.save();pen.translate(x,y);pen.scale(r,r*d)
  pen.lineCap='round';pen.lineJoin='round';pen.strokeStyle=color;pen.lineWidth=.245
  pen.beginPath();pen.moveTo(-.7,0);pen.lineTo(0,-.76);pen.lineTo(.7,0)
  pen.moveTo(0,-.74);pen.lineTo(0,.82);pen.stroke();pen.restore()
 }
 const ink='#172b3e',ivory='#fffaf0',gold='#e2c085'
 const colorsByFloor=['#795740','#9a7344','#977140','#9c6255','#ac6343','#52694d','#986626','#24665f','#3c5261','#344c60','#382e29','#385265']
 const floorText=f?f+'층':'지하 1층'
 let lineNo=0
 function guide(id,q) {
  const box=q.box,X=q.x??(box[0]+box[2])/2,Y=q.y??(box[1]+box[3])/2
  if(Math.min(Math.abs(X-17),Math.abs(X-63))>.1||lineNo>=8)return
  const x=260+X,z=18-Y,w=q.w??box[2]-box[0]
  const [h,Ht,t]=f<2?[2.59+(f?.036:.022),.45,.024]:f<=5?[2.35,.60,.053]:f<=7?[2.5,.60,.071]:f<=9?[2.6,.45,.051]:f===10?[2.4,.45,.07]:[2.6,.45,.068]
  const label=q.label.split('"')[1]||'', entry={id,x,z,w,h,Ht,t,faces:[]}
  stats.signs.push(entry)
  if(f===10){
   // Original pair already has distinct left/right arrows and both UV sets.
   entry.original=true
   for(const s of signs)entry.faces.push({s,name:label,dir:s*(X<40?-1:1)})
   return
  }
  let north=q.up?.join(' · '),south=q.down?.join(' · '),other=''
  if(f<2){
   let [a,b]=label.replace(/^.*?층\s*·\s*/,'').split(/\s*\/\s*/)
   south=a.replace(/\s*↓.*/,'');north=b.replace(/\s*↑.*/,'')
  }else if(f===6||f===7){
   const [main,aux]=label.split(/\s*\/\/\s*/)
   ;[north,south]=main.replace(/^.*?↑\s*/,'').split(/\s*\/\s*↓\s*/)
   other=aux||''
  }
  const amenity=f===2||f===3
  if(f===3&&X<40&&!q.up?.includes('CALIENNE')){
   const names=q.up.slice();names.splice(1,0,'CALIENNE');north=names.join(' · ')
  }
  const dark=f>=8,field=dark?ink:'#f9f7ef',type=dark?ivory:'#202c36'
  for(const s of signs){
   const ahead=s>0?north:south,behind=s>0?south:north
   entry.faces.push(f===11?{s,name:label}:{s,ahead,behind})
   const slot=paint(3,lineNo++*128+3,L-7,122,(W,H)=>{
    rect(ink,0,0,W,H);rect(field,3,3,W-6,H-6)
    const bar=f===0?158:119
    rect(colorsByFloor[f],3,3,bar-3,H-6)
    rect(gold,bar-3,3,3,H-6)
    text(floorText,bar*.5,H*.498,49,bar-20,ivory,'center')
    if(f===11){
     text('하늘 미술관   ·   표는 방마다',(W+bar)*.5,H*.5,47,W-bar-44,ivory,'center')
     return
    }
    if(amenity){
     // Keep the original reversible guide face. Each symbol and arrow is a vector in the existing sheet.
     for(let i=0;i<2;i++){
      const m=23+37*i
      arrow(bar+28,m,i?-1:1,15,ink)
      text(i?behind:ahead,bar+60,m,32,W-bar-73,type)
     }
     rect('#bdae96',bar+11,78,W-bar-25,2)
     const dot=(x,y,r)=>{pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);pen.fillStyle=ink;pen.fill()}
     for(let i=0;i<2;i++){
      const x=bar+18+i*15
      dot(x,89,4);rect(ink,x-5,95,10,11);if(i)rect(ink,x-7,101,14,5)
      for(let j of [-1,1])rect(ink,x-2+3*j,105,4,10)
     }
     text('화장실',bar+49,99,25,103,ink);arrow(bar+152,99,s,12,ink)
     const x=bar+208
     rect(ink,x,86,34,28);rect(field,x+3,89,12,22);rect(field,x+19,89,12,22)
     arrow(x+9,100,1,6,ink);arrow(x+25,100,-1,6,ink)
     text('승강기',x+43,99,25,105,ink);arrow(x+151,99,s,12,ink)
     const a=bar+420
     dot(a,87,3);rect(ink,a-2,92,4,12);rect(ink,a,100,12,4);rect(ink,a+10,100,4,11)
     pen.strokeStyle=ink;pen.lineWidth=3;pen.beginPath();pen.arc(a-2,106,8,.1,4.4);pen.stroke()
     text('장애인·가족',a+24,99,25,169,ink);arrow(W-37,99,-s,12,ink)
     return
    }
    const row=other?38:57,bh=other?6:5
    for(let r=0;r<2;r++){
     const cy=bh+row*(r+.5)
     arrow(bar+37,cy,r?-1:1,other?16:21,dark?gold:ink)
     text(r?behind:ahead,bar+77,cy,other?32:f>=2&&f<=5?39:43,W-bar-96,type)
    }
    if(other)text(other,bar+77,bh+row*2.475,27,W-bar-96,'#5c5245')
    else rect(dark?'#ffffff42':'#c5c1b9',bar+18,H*.50,W-bar-35,1.4)
   })
   const a=x-s*w*.5,c=x+s*w*.5,k=z+t*s
   face([a,h,k],[c,h,k],[c,h+Ht,k],[a,h+Ht,k],'#ffffff',slot)
  }
 }
 for(const [id,q]of (f===8||f===9?plan?.marks:items)||[]){
  if(q.kind==='hang'||q.kind==='hangsign')guide(id,q)
 }

 const guideEnd=idx.length
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(idx)
 const atlas=new T.CanvasTexture(page)
 atlas.encoding=T.sRGBEncoding;atlas.anisotropy=4
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map:atlas,toneMapped:false})
 const batch=new T.Mesh(g,mat)
 batch.name='ESC · well lining and reversible guides'
 batch.userData.live11=true
 let upper=null
 if(high.length){
  const q=new T.BufferGeometry()
  for(const k of ['position','uv','color'])q.setAttribute(k,g.attributes[k])
  q.setIndex(high);upper=new T.Mesh(q,mat);upper.name='ESC · 3·4관 보기 구멍 벽';upper.userData.live11=true;upper.visible=false
  l.root.add(upper)
 }
 // Unit21 switches to an independent static renderer at the 36 m cut.
 // Keep the cinema lining in the 1F pass, and attach B1 finishes to the
 // food hall's own cached depth pass. The market does not draw gate B1
 // when zoomed out, so show only the guide faces in that mode.
 const view=f===1?C.staffView:null
 if(f===0){
  u.scene.add(batch);batch.position.set(-260,0,-18)
 }else l.root.add(batch)
 if(f===1)C.staffView=function(){
  const v=view.apply(this,arguments)
  batch.layers.mask=1;if(gate)gate.layers.mask=1
  if(upper){upper.visible=!!b.high;upper.layers.mask=1}
  return v
 }
 batch.onBeforeRender=(renderer,scene,cam)=>{
  if(f===0&&!u.live||f>8&&window.ESC_OPEN26/* 아래층 속이 보일 때: 구멍 벽 말고 안내판만 */)g.setDrawRange(safetyEnd,guideEnd-safetyEnd)
  else g.setDrawRange(0,idx.length)
 }
 stats.triangles=idx.length/3
 b.fixEsc26={stats,batch}
 // 방화셔터(연기 때 내려오는 것): 평소 천장 속에 있으므로 층을 잘라 볼 때는 안 그리고, 천장 보기·눈높이 보기에서만 전 층 같은 상자·모서리 레일로 그림(12/29)
 let gate=null,tick=null
 {
  const L=f<2?plan?.safety?.['셔터']||[]:plan?.shutters?.length?plan.shutters:(items||[]).map(q=>q[1]).filter(q=>q.kind==='shutter'),H=f===0?3.6:f===1?5:3.2,runs=[]
  for(const q of L){
   if(!/에스컬|구획/.test(q['이름']||q['곳']||q.label||''))continue
   if(q.line)for(let j=1;j<q.line.length;j++)runs.push([q.line[j-1],q.line[j]])
   else if(q.a?.length)runs.push([q.a,q.b])
   else{const u=Math.cos(q.a)*q.w/2,v=Math.sin(q.a)*q.w/2;runs.push([[q.x-u,q.y-v],[q.x+u,q.y+v]])}
  }
  const p=[],c=[],ix=[],seen=[]
  // 상자: 가운데 X·Y, 밑 높이, 길이 l(방향 u,v), 두께 d, 높이 h
  const box=(X,Y,z,l,d,h,u,v,col)=>{
   const at=(s,t,k)=>[260+X+u*l/2*s-v*d/2*t,z+h*k,18-(Y+v*l/2*s+u*d/2*t)],[r,g1,b1]=rgb(col)
   for(const [F,m]of [[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],1],[[[-1,1,0],[1,1,0],[1,-1,0],[-1,-1,0]],.55],[[[-1,-1,0],[1,-1,0],[1,-1,1],[-1,-1,1]],.84],[[[1,1,0],[-1,1,0],[-1,1,1],[1,1,1]],.76],[[[1,-1,0],[1,1,0],[1,1,1],[1,-1,1]],.7],[[[-1,1,0],[-1,-1,0],[-1,-1,1],[-1,1,1]],.7]]){
    const i=p.length/3;for(const q of F){p.push(...at(...q));c.push(r*m,g1*m,b1*m)}
    ix.push(i,i+1,i+2,i,i+2,i+3)
   }
  }
  for(const [a,e]of runs){
   const l=Math.hypot(e[0]-a[0],e[1]-a[1]);if(l<.05)continue
   const u=(e[0]-a[0])/l,v=(e[1]-a[1])/l
   box((a[0]+e[0])/2,(a[1]+e[1])/2,H-.2,l+.1,.16,.185,u,v,'#aeb0ac');box((a[0]+e[0])/2,(a[1]+e[1])/2,H-.21,l,.05,.012,u,v,'#2c2e30')
   for(const q of [a,e])if(!seen.some(s=>Math.hypot(s[0]-q[0],s[1]-q[1])<.05)){seen.push(q);box(q[0],q[1],0,.07,.07,H-.2,1,0,'#aeb0ac')}
  }
  if(ix.length){
   const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.setIndex(ix)
   gate=new T.Mesh(q,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}));gate.name='ESC · 천장 속 방화셔터';gate.userData.live11=true
   // 그리는 범위로 숨기면 걷기 시험(people_drawn.py)이 없는 레일을 있는 물건으로 셈 → 물건째 끔
   gate.visible=false;tick=l.tick
   l.tick=function(){gate.visible=!b.high&&!!(b.lid||typeof cam!=='undefined'&&cam.isPerspectiveCamera);return tick.apply(this,arguments)}
   if(f===0){u.scene.add(gate);gate.position.set(-260,0,-18)}else l.root.add(gate)
   stats.shutters=runs.length
  }
 }
 const release=b.dispose
 b.dispose=function(){
  if(b.fixEsc26){
   if(f===1)C.staffView=view
   batch.removeFromParent();if(gate){l.tick=tick;gate.removeFromParent();gate.geometry.dispose();gate.material.dispose()};upper?.removeFromParent();upper?.geometry.dispose()
   g.dispose();mat.dispose();atlas.dispose()
   page.width=page.height=1
   delete b.fixEsc26
  }
  return release.apply(this,arguments)
 }
}
// 광수 12/25 00:34 "아무 의미 없는 비상문이 왜 있는 거지? 다 뚫려 있는데": 에스컬 둘레는 트여 있으므로 혼자 선 옆문을 자료에서 뺌.
// 층 자료(p)를 쓰기 전에 한 번 부름 → 문짝·틀·초록 유도등·안쪽 문설주가 화면·부딪힘·멀리 보기에서 다 같이 빠짐.
// 셔터 줄(shutters) 자료는 남기고 문 자리에서 끊겨 있던 줄은 끝까지 이음('고정벽'을 지움). 검사 = tools/lone_door_check.js
// 셔터 모서리 기둥: 셔터를 천장 속에 넣어 안 보이므로(12/29) 여기서 같이 뺌 → 화면·부딪힘·사람 길이 같음
const corner=(x,y)=>{const d=Math.abs(Math.abs(x-40)-23);return d>1.85&&d<2.3&&y>30.6&&y<46.4}
function open(p){
 if(!p||p.open1225)return
 const gone=[],gate=q=>(q.kind==='wicket'||q.typ==='wicket'||q.kind==='door')&&(q.frm==='에스컬레이터 안'||/^에스컬.*옆 방화문/.test(q.label||''))&&gone.push(q)
 for(const k of ['doors','openings'])if(Array.isArray(p[k]))p[k]=p[k].filter(q=>!gate(q))
 if(p.items)p.items=p.items.filter(([,q])=>!gate(q))
 const at=q=>q.box?[(q.box[0]+q.box[2])/2,(q.box[1]+q.box[3])/2]:q.a?.length?[(q.a[0]+q.b[0])/2,(q.a[1]+q.b[1])/2]:[q.x,q.y]
 const lamp=q=>{if(q.kind!=='exitsign')return false;const [x,y]=at(q);return gone.some(d=>Math.hypot(x-d.x,y-d.y)<.3)}
 const drop=q=>lamp(q)||(q.kind==='post'||q.kind==='fframe'||q.post)&&corner(...at(q))
 for(const k of ['items','wallFire','signals'])if(p[k])p[k]=p[k].filter(([,q])=>!drop(q))
 if(p.objs)p.objs=p.objs.filter(q=>!drop(q))
 // 지하1·1층 벽은 고리(점 줄) 자료: 순서 번호를 다른 곳에서 쓰므로 빼지 않고 크기 0으로 접음. 이 두 층은 모서리에 셔터 쇠기둥이 따로 있어 문 양옆 벽 조각을 둘 다 접음
 const stub=r=>{const X=r.map(v=>v[0]),Y=r.map(v=>v[1]),x=Math.min(...X),y=Math.min(...Y),w=Math.max(...X)-x,h=Math.max(...Y)-y;return w<.4&&h<.4&&{x:x+w/2,y:y+h/2}}
 if(Array.isArray(p.walls))p.walls=p.walls.map(q=>{const c=Array.isArray(q)&&stub(q[0]);return c&&gone.some(d=>Math.abs(c.x-d.x)<.2&&Math.abs(c.y-d.y)<.75)?[q[0].map(()=>[c.x,c.y])]:q}).filter(q=>!drop(q))
 for(const q of p.shutters||[])delete q['고정벽']
 // 지하 1·1층 바닥판 구멍이 발판 앞(y 31.0~32.65)까지 뚫려 허공을 걸었음(12/30) → 2층 위와 같게 쇠 발판 끝에서 시작
 for(const g of p.ground||[])for(const r of g.slice?.(1)||[]){const X=r.map(v=>v[0]),Y=r.map(v=>v[1]),c=(Math.min(...X)+Math.max(...X))/2;if(Math.abs(Math.abs(c-40)-23)<.1&&Math.abs(Math.min(...Y)-31.04)<.05&&Math.max(...Y)>45)for(const v of r)if(v[1]<32)v[1]=32.65}
 p.open1225=gone.map(d=>[d.x,d.y])
}
window.ANSEsc26={install,open}
})()
