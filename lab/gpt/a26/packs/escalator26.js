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
 const stats={level:b.level,wells:[],signs:[],doors:[],casings:[]}
 const pos=[],uv=[],idx=[],colors=[],motions=[],high=[]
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
  well(q.id,q.x-1.842,q.x+1.842,q.z-q.L+.012,q.z-.012,0,-depth-.022,.264)
 }
 const cine=C?.esc20?.concat(C.esc20N||[])
 if(cine?.length){
  // C.esc20 uses absolute elevations relative to 1F, even in the B1 gate.
  const h=datum[ix]
  if(f>=1)well('CINE',288.38,302.7,6.87,9.97,-h,-5.025-h,.14)
  // 1층 화면은 floor-1F.js 가 지하 1층 바닥을 직접 깔아 줌(막힌 통 벽 없이 트인 지하 그대로). 이 통은 3·4관 보기에서만.
  if(f===1)high.push(...idx.splice(stats.wells[stats.wells.length-1].start))
  for(const [id,Y,x0,x1,x2,x3,h0,h1,axis] of cine){
   // 1층: 3·4관으로 가는 두 줄의 겉판은 벽 높이에서 잘라야 해서 floor-1F.js 가 그림. 3·4관 보기에서만 여기 것을 씀.
   const lift=f===1&&Math.max(h0,h1)>0,mark=idx.length
   const z=18-Y,points=[[x0,h0],[x1,h0],[x2,h1],[x3,h1]]
   for(let j=1;j<4;j++){
    let [x,a]=points[j-1],[X,A]=points[j]
    if(f===1&&Math.min(a,A)>4)continue
    if(f===0){
     if(Math.min(a,A)>-1.42)continue
     if(a>-1.42){x+=(X-x)*(-1.42-a)/(A-a);a=-1.42}
     if(A>-1.42){X+=(x-X)*(-1.42-A)/(a-A);A=-1.42}
    }
    const band=axis==='N'?(u,v)=>[[259.252+Y,v-h-.021,18-u],[260.748+Y,v-h-.021,18-u],[260.748+Y,v-h-.532,18-u],[259.252+Y,v-h-.532,18-u]]:
     (u,v)=>[[260+u,v-h-.021,z-.748],[260+u,v-h-.021,z+.748],[260+u,v-h-.532,z+.748],[260+u,v-h-.532,z-.748]]
    const M=band(x,a),N=band(X,A)
    for(let k=0;k<4;k++)face(M[k],N[k],N[(k+1)%4],M[(k+1)%4],['#676d70','#50565a','#434951','#50565a'][k])
    if(j===1)face(...M,'#5b6066')
    if(j===3)face(...N,'#5b6066')
   }
   if(lift)high.push(...idx.splice(mark))
   stats.casings.push(id)
  }
 }
 const safetyEnd=idx.length
 // Read per-landing destinations. Opposite faces use opposite local right
 // vectors AND swap north/south rows; the glyphs themselves never mirror.
 const font='Arial,"Noto Sans CJK KR","Malgun Gothic",sans-serif'
 function text(value,x,y,h,max,ink,alignment='left'){
  pen.textAlign=alignment;pen.textBaseline='middle'
  pen.font='bold '+h+'px '+font;pen.fillStyle=ink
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
 // Satin frame fixed to the opening; the two finished faces and hardware
 // follow the original hinge. Positions are taken from the active unit only.
 const plate=paint(L+3,825,198,77,(w,h)=>{
  rect('#273940',0,0,w,h);rect('#e0e6de',3,3,w-6,h-6);rect('#15634d',6,6,w-12,h-12)
  text('비상문',w/2,h/2,49,w-24,'#fffef2','center')
 })
 const skin=paint(L+6,917,192,100,(w,h)=>{
  rect(grad([[0,'#726e65'],[.03,'#aba89e'],[.1,'#c2bfb3'],[.66,'#bcb9ae'],[.99,'#a19f96']],h),0,0,w,h)
  rect(grad([[0,'#201e1b64'],[.048,'#fff9e90a'],[.84,'#fff6eb00'],[1,'#39342c42']],w,true),0,0,w,h)
 })
 const moving=new Map()
 function wicket(id,q){
  const s=q.x<40?-1:1,x=260+q.x+(f===11?s*.04:0),z=18-q.y,w=q.w
  const base=f<2?(f?.036:.022):f===8||f===9?.018:f===10?.014:0
  const ht=f<2?2.204:f<8?q.h:f<10?2.237:f===10?2.265:2.17
  const offset=f<2?.408:f<6?w/2:f<8?.407:w/2
  const pivot=f<8?-offset:(q.a?.[1]!==undefined?s*(q[q.hinge||q['경첩']||'a'][1]-q.y):-offset)
  const hand=-Math.sign(pivot),a=f<2?.041:f<6?.081:f<8?.055:.066
  const P=(u,v,h)=>[x+s*v,h+base,z-s*u]
  const metal='#4b5354',edge='#b3aea0',silver='#ddd8c9',shadow='#353838'
  function panel(u,v,Y,D,H,col,slot,side=1){
   const p=u-D*side/2,r=u+D*side/2
   face(P(p,v,Y),P(r,v,Y),P(r,v,Y+H),P(p,v,Y+H),col,slot)
  }
  function block(u,v,y,B,D,H,c,m=metal,t=edge){
   const A=u-B/2,Bx=u+B/2,F=v+D/2,R=v-D/2
   const ring=k=>[P(A,F,k),P(Bx,F,k),P(Bx,R,k),P(A,R,k)]
   const i=ring(y),j=ring(y+H)
   face(...j,t);face(...i,shadow)
   for(let k=0;k<4;k++){const r=(k+1)%4;face(i[k],i[r],j[r],j[k],k%2?m:c)}
  }
  const frame=f<2?.43:f===6||f===7?.431:.47
  for(const k of signs){
   block(k*frame,0,.002,.046,.194,ht+.012,metal,'#646764')
   for(const m of signs)panel(k*(frame+.012),.098*m,.01,.007,ht,edge)
  }
  block(0,0,ht-.012,2*frame+.045,.20,.053,metal,'#686e6b','#95928b')
  const from=pos.length,D=Math.min(.807,frame*2-.054)
  for(const k of signs){
   const paintDoor=(u,y,W,H)=>panel(u,k*a,y,W,H,'#ffffff',skin,k)
   if(f===11){
    // Retain the 11F observation glass.
    paintDoor(0,.018,D,1.089);paintDoor(0,1.746,D,ht-1.775)
    const t=D/2-.128
    for(const e of signs)paintDoor(e*(.128+t/2),1.107,t,.639)
   }else paintDoor(0,.018,D,ht-.046)
   panel(0,k*(a+.002),.062,D-.045,.154,'#848984')
   panel(0,k*(a+.003),.211,D-.045,.008,silver)
   for(const m of signs)panel(m*(D/2-.012),k*(a+.003),.032,.008,ht-.08,m<0?edge:silver)
   const y=f===11?1.855:ht*.74-.03
   panel(0,k*(a+.005),y-.014,.396,.157,shadow)
   panel(0,k*(a+.008),y,.395,.148,'#ffffff',plate,k)
   const U=hand*(D/2-.107)
   panel(U,k*(a+.008),.835,.087,.196,metal)
   panel(U,k*(a+.010),.848,.068,.170,edge)
   block(U,k*(a+.032),.931,.044,.054,.049,metal)
   block(U-hand*.055,k*(a+.068),.942,.162,.027,.032,'#b9af96',metal,'#efe2c6')
  }
  // Knuckles and visible collars. No extra door or interaction surface.
  for(const h of [.208,ht*.516,ht-.28]){
   block(-hand*(D/2+.002),a+.012,h,.034,.045,.126,'#686c6b',shadow,silver)
   panel(-hand*(D/2+.002),a+.036,h+.017,.022,.088,silver)
  }
  const pull=f<2?u.doors.find(v=>v.v===q||(v.kind==='wicket'&&v.x===q.x&&v.y===q.y)):
   f===6||f===7?u.swing.find(v=>v.kind==='wicket'&&v.x===q.x&&v.y===q.y):null
  const driver=pull||{open:0}
  if(f>=2&&f<=5)moving.set(String(id),driver)
  const record={id,x,z,w,ht,pivot,from,end:pos.length,driver:pull?'open':moving.has(String(id))?'setDoor':'fixed'}
  stats.doors.push(record)
  if(record.driver!=='fixed')motions.push({record,driver,angle:f<2?-1.534:-Math.PI/2,last:0,cz:z-s*pivot})
 }
 if(f>=0){
  const rows=f>=2&&f<=7?items:(plan?.doors||plan?.openings||[]).map((v,i)=>[i,v])
  for(const [id,q] of rows||[])if((q.kind==='wicket'&&q.label.includes('에스컬'))||q.frm==='에스컬레이터 안')wicket(id,q)
 }
 const set=u?.setDoor
 if(set&&moving.size)u.setDoor=function(id,t){
  const ok=set.apply(this,arguments)
  const row=moving.get(String(id))
  if(ok&&row)row.open=Math.min(1,Math.max(0,t))
  return ok
 }
 function swing(){
  let changed=false
  for(const item of motions){
   const {driver,record:r,cz}=item,o=driver.open
   if(o===item.last)continue
   item.last=o;changed=true
   const angle=item.angle*o,cs=Math.cos(angle),sn=Math.sin(angle)
   for(let i=r.from;i<r.end;i+=3){
    const X=pos[i]-r.x,Z=pos[i+2]-cz
    g.attributes.position.setXYZ(i/3,r.x+cs*X+sn*Z,pos[i+1],cz-sn*X+cs*Z)
   }
  }
  if(changed)g.attributes.position.needsUpdate=true
 }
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
  q.setIndex(high);upper=new T.Mesh(q,mat);upper.name='ESC · 3·4관 줄 겉판';upper.userData.live11=true;upper.visible=false
  l.root.add(upper)
 }
 // Unit21 switches to an independent static renderer at the 36 m cut.
 // Keep the cinema lining in the 1F pass, and attach B1 finishes to the
 // food hall's own cached depth pass. The market does not draw gate B1
 // when zoomed out, so show only the guide faces in that mode.
 const view=f===0?u.view:f===1?C.staffView:null
 if(f===0){
  // Market caches a depth pass until camera or animation changes. An
  // immediate setOpen() bypasses its animation stamp comparison. Invalidate
  // via the public resize hook (same dimensions reuse the existing target).
  for(const m of motions){
   const d=m.driver
   if(typeof d.setOpen!=='function')continue
   m.set=d.setOpen
   d.setOpen=function(){const v=m.set.apply(this,arguments);b.resize();return v}
  }
  u.scene.add(batch);batch.position.set(-260,0,-18)
  u.view=function(){const v=view.apply(this,arguments);swing();return v}
 }else l.root.add(batch)
 if(f===1)C.staffView=function(){
  const v=view.apply(this,arguments)
  batch.layers.mask=1;swing()
  if(upper){upper.visible=!!b.high;upper.layers.mask=1}
  return v
 }
 const tick=l.tick
 if(motions.length&&f>=2)l.tick=function(){const v=tick.apply(this,arguments);swing();return v}
 batch.onBeforeRender=(renderer,scene,cam)=>{
  const far=false // 쪽문·안내판은 멀어져도 그대로
  if(f===0&&!u.live)g.setDrawRange(safetyEnd,guideEnd-safetyEnd)
  else g.setDrawRange(0,far?guideEnd:idx.length)
 }
 stats.triangles=idx.length/3
 b.fixEsc26={stats,batch}
 const release=b.dispose
 b.dispose=function(){
  if(b.fixEsc26){
   if(motions.length&&f>=2)l.tick=tick
   if(f===0){
    u.view=view
    for(const m of motions)if(m.set)m.driver.setOpen=m.set
   }
   if(f===1)C.staffView=view
   if(set&&moving.size)u.setDoor=set
   batch.removeFromParent();upper?.removeFromParent();upper?.geometry.dispose()
   g.dispose();mat.dispose();atlas.dispose()
   page.width=page.height=1
   delete b.fixEsc26
  }
  return release.apply(this,arguments)
 }
}
window.ANSEsc26={install}
})()
