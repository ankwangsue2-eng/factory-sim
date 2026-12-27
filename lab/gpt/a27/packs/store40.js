// A single canvas (1.5 MiB) for the entire building, no per-floor snapshots.
;(function(G){
'use strict'
if(G.SeasonStore40)return
const T=G.THREE,angle=Math.atan2
let canvas,map,signMat,beverage,ware,season=-1
const pages=new WeakMap()
const specials=[
 ['봄나물 한 상','시원한 콩국수','버섯 솥밥','사골 떡만둣국'],
 ['냉이 칼국수','열무국수','버섯 국수','온 메밀국수'],
 ['딸기 타르트','복숭아 빙수','밤 파이','구운 사과'],
 ['봄나물 튀김','옥수수 구이','고구마 튀김','따끈한 어묵'],
 ['봄 채소 구이','토마토 샐러드','구운 버섯','단호박 수프']
]
// One page for every window, event, food and coffee surface of the live floor.
// k=0..3 spring, summer, autumn, winter. The geometry never depends on distance.
const themes=[
 ['봄','꽃길 산책','봄나물 한 상','딸기 우유','#70253b','#ffe9db','#dc5476','#f9b6b9','#557140'],
 ['여름','한여름 바다','시원한 콩국수','수박 주스','#063f40','#e1f4ed','#009889','#ff6156','#20976f'],
 ['가을','단풍 나들이','버섯 솥밥','밤 크림 라테','#632617','#ffebc9','#bd4520','#f49534','#907134'],
 ['겨울','겨울 선물','사골 떡만둣국','따뜻한 유자차','#17314b','#f1f6fa','#376292','#ffbb32','#476e58']
]
function letter(ctx,s,x,y,h,c,side='left',max=300){
 ctx.textAlign=side;ctx.textBaseline='middle'
 ctx.fillStyle=c;ctx.font='700 '+h+'px "Pretendard","Malgun Gothic",sans-serif'
 ctx.fillText(s,x,y,max)
}
function motif(ctx,k,x,y,angle=0,r=1){
 const t=themes[k]
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(r,r)
 ctx.fillStyle=t[6];ctx.strokeStyle=t[6];ctx.lineWidth=3;ctx.lineCap='round'
 const n=[5,1,7,6][k]
 if(k===1){
   for(let j=0;j<3;j++){
    ctx.beginPath()
    for(let a=-40;a<=40;a++)ctx.lineTo(a,17*j-16+5*Math.sin(a*.115+j*.4))
    ctx.stroke()
   }
 }else for(let j=0;j<n;j++){
   ctx.rotate(2*Math.PI/n);ctx.beginPath()
   if(k===0){
    ctx.moveTo(0,0);ctx.bezierCurveTo(-21,-27,-7,-41,0,-31)
    ctx.bezierCurveTo(7,-41,21,-27,0,0);ctx.fill()
   }else if(k===2){
    const L=Math.max(16,39-6*Math.abs(6-j*2))
    ctx.moveTo(0,0);ctx.lineTo(-7,-14);ctx.lineTo(-5,-14);ctx.lineTo(0,-L)
    ctx.lineTo(6,-14);ctx.lineTo(8,-14);ctx.closePath();ctx.fill()
   }else{
    ctx.moveTo(0,0);ctx.lineTo(0,-37);ctx.moveTo(-9,-29);ctx.lineTo(0,-20);ctx.lineTo(9,-29);ctx.stroke()
   }
 }
 ctx.restore()
}
function draw(canvas,k){
 const ctx=canvas.getContext('2d'),t=themes[k]
 for(let j=0;j<8;j++){
  ctx.save();ctx.scale(1,.75);ctx.translate(0,j*128)
  ctx.fillStyle=t[5];ctx.fillRect(0,0,512,128)
  ctx.fillStyle=t[4];ctx.fillRect(8,8,496,112)
  ctx.fillStyle=t[5];ctx.fillRect(11,11,490,106)
  motif(ctx,k,66,64,-.25)
  letter(ctx,t[0]+'   ·   '+['COLLECTION','SPECIAL','KITCHEN','CAFÉ','NOODLES','DESSERT','SEASONAL','KITCHEN'][j],127,39,21,t[6])
  letter(ctx,[t[1],t[1]+' 기획전',t[2],t[3],...specials.slice(1).map(v=>v[k])][j],124,82,43,t[4],'left',352)
  ctx.restore()
 }
}
// Beverage on the existing counter. Opaque inner walls keep the transparent
// glass from drawing through food when a terrace is seen through a window.
function cup(T,k){
 const t=themes[k],cold=k<2,colors=[],points=[]
 function face(a,b,c,paint){
   const rgb=new T.Color(paint)
   points.push(...a,...b,...c)
   for(let i=0;i<3;i++)colors.push(rgb.r,rgb.g,rgb.b)
 }
 function belt(y0,r0,y1,r1,c,x=0,z=0){
   const pt=(a,y,r)=>[x+Math.sin(a)*r,y,z+Math.cos(a)*r]
   for(let j=0;j<18;j++){
    const a=Math.PI*j/9,b=a+Math.PI/9
    const p=pt(a,y0,r0),q=pt(b,y0,r0),u=pt(a,y1,r1),v=pt(b,y1,r1)
    if(r0)face(p,q,u,c)
    if(r1)face(q,v,u,c)
   }
 }
 const cream='#fff6dc',china=t[5],rim=cold?'#d0e8ec':china
 const liquid=['#f6aaae','#df3931','#884722','#dc8514'][k]
 const h=cold?.156:.086,r=cold?.039:.047
 belt(0,.061,.006,.067,china);belt(.006,.067,.009,0,china)
 belt(.009,.031,.019,.032,rim)
 belt(.019,.032,h-.006,r,cold?liquid:china)
 belt(h-.006,r,h,r,rim);belt(h,r,h,r-.004,rim)
 belt(h,r-.004,h,0,liquid)
 if(cold){
   belt(.042,.035,.05,.0353,t[4])
   belt(.054,.0355,.058,.0357,china)
   belt(.148,.003,.209,.003,t[4],-.018,.008)
   belt(.209,.003,.209,0,china,-.018,.008)
   for(let m=0;m<3;m++){
     const x=.011*Math.cos(2*m),z=.017*Math.sin(2*m)
     belt(h,.01,h+.007,.008,m===1?cream:t[7],x,z)
     belt(h+.007,.008,h+.007,0,m===1?cream:t[7],x,z)
   }
 }else{
   belt(.013,.034,.019,.035,t[6])
   if(k===2){
     belt(h,.032,h+.013,.015,cream);belt(h+.013,.015,h+.02,0,cream)
   }else{
     belt(h,.022,h+.002,.019,'#ffcd54',-.009,0)
     belt(h+.002,.019,h+.002,0,'#ffe2a2',-.009,0)
   }
   const pt=(a,b)=>[.04+(.022+.004*Math.cos(b))*Math.cos(a),.052+(.024+.004*Math.cos(b))*Math.sin(a),.004*Math.sin(b)]
   for(let j=-5;j<5;j++)for(let i=0;i<6;i++){
     const a=j*.36,b=i*Math.PI/3
     const p=pt(a,b),q=pt(a+.36,b),u=pt(a,b+Math.PI/3),v=pt(a+.36,b+Math.PI/3)
     face(p,q,u,china);face(q,v,u,china)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}
function sync(){
 if(!map)return
 const k=G.Season40.idx()
 if(season===k)return
 draw(canvas,k);map.needsUpdate=true
 if(beverage){
  const g=cup(T,k)
  for(const name of ['position','color','normal']){
   const attr=beverage.attributes[name]
   attr.array.set(g.attributes[name].array);attr.needsUpdate=true
  }
  beverage.setDrawRange(0,g.attributes.position.count)
  beverage.boundingSphere=new T.Sphere(new T.Vector3(0,.10,0),.16)
  g.dispose()
 }
 season=k
}
function prep(needsCups){
 if(!map){
  canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=768
  map=new T.CanvasTexture(canvas);map.name='season40 · storefront and menu'
  map.generateMipmaps=false;map.minFilter=map.magFilter=T.LinearFilter
  if(T.sRGBEncoding)map.encoding=T.sRGBEncoding
  signMat=new T.MeshBasicMaterial({map,side:T.FrontSide})
 }
 if(needsCups&&!beverage){
  beverage=new T.BufferGeometry()
  for(const name of ['position','color','normal'])beverage.setAttribute(name,new T.BufferAttribute(new Float32Array(1800*3),3))
  ware=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  season=-1
 }
 sync()
}
function sheet(parent){
 let rec=pages.get(parent)
 if(rec)return rec
 const cards=[],spots=[]
 let labels,cups
 function card(row,x,y,z,w,yaw,tilt=0){
  cards.push([row,x,y,z,w,yaw,tilt])
 }
 function serve(x,y,z,a=0){spots.push([x,y,z,a])}
 function build(){
  if(labels||cups||!cards.length&&!spots.length)return
  prep(spots.length)
  const P=[],U=[],I=[]
  for(const [j,x,y,z,w,a,e] of cards){
   const cos=Math.cos(a),sin=Math.sin(a),b=Math.cos(e),s=Math.sin(e),start=P.length/3
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    const dx=(u-.5)*w,dy=(v-.5)*w*.25
    P.push(x+dx*cos+dy*s*sin,y+dy*b,z-dx*sin+dy*s*cos)
    U.push((2+508*u)/512,1-(j*96+2+92*(1-v))/768)
   }
   I.push(start,start+1,start+2,start,start+2,start+3)
  }
  if(I.length){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I)
   labels=new T.Mesh(g,signMat);labels.name='계절 40 · 진열과 차림표'
   parent.add(labels)
  }
  if(spots.length){
   cups=new T.InstancedMesh(beverage,ware,spots.length)
   cups.name='계절 40 · 제철 음료'
   spots.forEach(([x,y,z,a],i)=>cups.setMatrixAt(i,new T.Matrix4().makeRotationY(a).setPosition(x,y,z)))
   parent.add(cups)
  }
 }
 function release(){
  if(labels){labels.removeFromParent();labels.geometry.dispose();labels=null}
  if(cups){cups.removeFromParent();cups.dispose();cups=null}
  pages.delete(parent)
 }
 rec={card,serve,build,release,counts:()=>[cards.length,spots.length]}
 pages.set(parent,rec)
 return rec
}
function free(obj){if(obj)pages.get(obj)?.release()}
function booth(page,basis,z,w,k,front=0,side=0){
 const [x,y,a,b,,d]=basis
 const r=d*.5+front+.008
 page.card(k,x+a*r-b*side,z,-y-b*r-a*side,w,angle(a,-b))
}
function first(scene,items,base){
 const page=sheet(scene)
 for(const o of items){
  if(!o.basis||!/팝업/.test(o.room))continue
  if(o.kind==='count'||/^계산대/.test(o.label))booth(page,o.basis,base+.524,Math.min(1.06,o.basis[4]*.82),1,.027)
 }
 page.build()
}
function market(scene,items,base,menuBoards){
 const page=sheet(scene)
 for(const v of items){
  const m=menuBoards.get(v.id)
  if(!v.basis)continue
  if(v.id===2758){
   booth(page,v.basis,base+.53,.83,3,.025)
   const [x,y,a,b]=v.basis
   page.serve(x-b*.435,base+v.h,-y-a*.435)
  }
  if(!m)continue
  const [x,y,a,b,w,d]=v.basis,stall=m.file[0]!=='N'
  const row=stall?1:[2,4,6,4,6,4,7,5][+m.file[1]-1]
  if(stall){
   // Paper strip on the existing fascia, clear of the hanging picture.
   booth(page,v.basis,base+.772,1.23,row,.042)
  }else{
   const width=Math.min(1.2,w*.62)
   booth(page,v.basis,base+.58,width,row,.031)
  }
 }
 page.build()
}
G.SeasonStore40={sync,sheet,free,market,first,inspect:p=>pages.get(p)?.counts(),get season(){return season}}
})(globalThis)
