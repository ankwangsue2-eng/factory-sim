// Reuse the radial light-map's middle column along a linear fixture. The
// warm and dark strips stay in the existing pool batch, even around corners.
function cinemaStrip12(C,x,y,u,v,h,width,color,opacity){
 const o=C.light((x+u)/2,(y+v)/2,h,Math.hypot(u-x,v-y),width,color,opacity)
 const g=o.geometry=o.geometry.clone(),uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,.5)
 o.rotation.set(-Math.PI/2,Math.atan2(v-y,u-x),0,'YXZ')
 return o
}
// Cinema plan coordinates. Each slab ends at a change of finish, including
// the 1 m setback to the west of the ticket machines and the two stairwells.
function passages(C){
 const {THREE:T,layer,box,wall,cyl,bar,door,light,ao,text,art,glow}=C
 const gold='#b89b6a',wood='#5a3b26',bronze='#8c6a43',navy='#1f2a44',fabric='#2b2e3a',edge=glow('#ffc98a',.6)
 let rng=1241
 const rand=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296)
 layer('main')
 const arc=PLAN.boundary.slice(0,81),west=40-20*Math.sqrt(.99)
 const body=[[west,13],...arc.filter(([x,y])=>y<13),[80-west,13],[50,13],[50,11],[36.8,11],[36.8,12],[22.5,12],[22.5,13]]
 shape11(C,[[35,4],[45,4],[45,PLAN.arc(45)],...arc.filter(([x])=>x>35&&x<45).reverse(),[35,PLAN.arc(35)]],[],0,.25,'#d9c7a7')
 shape11(C,body,[[27.5,36,7.6,10.2]],0,.36,'#d9c7a7')
 for(let i=1;i<arc.length;i++){
  let [x,y]=arc[i-1],[u,v]=arc[i],a=Math.atan2(v-y,u-x),l=Math.hypot(u-x,v-y)
  if(x>53.9&&x<58.5)continue
  if((x+u)/2>35&&(x+u)/2<45)continue
  box((x+u)/2,(y+v)/2,0,l+.01,.105,.48,'#f1ebdf',a)
  box((x+u)/2,(y+v)/2,.47,l+.005,.13,.035,gold,a)
 }
 function seam(x,y,u,v){
  if(x>u||y>v)return
  box((x+u)/2,(y+v)/2,.001,Math.hypot(u-x,v-y),.003,.002,'#bfae90',Math.atan2(v-y,u-x))
 }
 for(let x=21.4;x<60;x+=1.2){
  let y=PLAN.arc(x),top=x>50?13:x<36.8?12:11;if(y>=top)continue
  if(x>27.5&&x<36){seam(x,y,x,7.6);seam(x,10.2,x,top)}else seam(x,y,x,top)
 }
 for(let y=4.4;y<13;y+=.6){
  let l=20*Math.sqrt(1-((14-y)/10)**2),x=40-l
  if(y>11){if(y<12)seam(x,y,36.8,y);seam(50,y,40+l,y)}
  else if(y>7.6&&y<10.2){seam(x,y,27.5,y);seam(36,y,40+l,y)}else seam(x,y,40+l,y)
 }
 // Keep cuts open on EVERY storey, including the floor at +7.
 function carpet(x,r,y,t,h=0,alongY=true,left=true,right=true){
  let w=r-x,d=t-y,c=(x+r)/2,b=(t+y)/2
  box(c,b,h-.25,w,d,.25,navy)
  for(let k of [-1,1]){
   if(!(k<0?left:right))continue
   let ax=alongY?c+k*(w*.5-.4):c,ay=alongY?b:b+k*(d*.5-.4)
   box(ax,ay,h+.004,alongY?.04:w,alongY?d:.04,.006,gold)
  }
 }
 function passageLid(group,x,r,y,t,h){
  layer(group+'Lid')
  box((x+r)/2,(y+t)/2,h,r-x,t-y,.09,'#151b2e')
  let positions=[],colors=[]
  for(let i=0;i<6*(r-x)*(t-y);i++){
   let a=x+rand()*(r-x),b=-y-rand()*(t-y),k=.20+rand()*.50
   positions.push(a-.017,h-.012,b,a,h-.012,b-.027,a+.017,h-.012,b)
   for(let j=0;j<3;j++)colors.push(k,.76*k,.49*k)
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  C.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
  layer(group)
 }
 // Recessed skirting and floor spill. Segment endpoints leave the thresholds free.
 function foot(x,y,u,v,h=0){
  const X=(x+u)/2,Y=(y+v)/2,w=Math.abs(u-x),d=Math.abs(v-y)
  box(X,Y,h+.008,w||.02,d||.02,.12,'#121318')
  box(X,Y,h+.075,w||.028,d||.028,.05,bronze)
  box(X,Y,h+.086,w||.032,d||.032,.028,edge)
  cinemaStrip12(C,x,y,u,v,h,1.2,'#ffc98a',.08)
  cinemaStrip12(C,x,y,u,v,h,.125,'#121318',.28)
  C.tally('corridorLightRuns')
 }
 function vertical(x,segments,h=0){for(let [y,t] of segments)foot(x,y,x,t,h)}
 // The lower return is under the projection booth, not an enclosed hall.
 box(29.65,12.5,-.25,14.3,1,.25,'#5a5c60')
 box(41.4,12,-.25,9.2,2,.25,'#5a5c60')
 wall(22.5,12,22.5,13,0,3.5,fabric)
 passageLid('main',22.5,36.8,12,13,3.5);passageLid('main',36.8,46,11,13,3.5)
 layer('mainLid')
 for(let x=24.5;x<46;x+=5)box(x,12.5,3.47,.6,.35,.03,glow('#ffffff',.6))
 layer('main')
 for(let x=24.5;x<46;x+=5)light(x,12.5,0,6,1.45,'#ffffff',.08)
 carpet(46,50,13,36.4);carpet(22.5,50,36.4,38.5,0,false);carpet(46,50,38.5,40)
 carpet(42,44,38.5,42)
 for(const [x,r,y,t] of [[46,50,13,30],[46,48.8,30,35],[46,50,35,36.4],[22.5,50,36.4,38.5],[46,50,38.5,40],[42,44,38.5,42]])passageLid('main',x,r,y,t,3.5)
 vertical(46.1,[[13.1,14.9],[16.9,32.5],[34.5,36.3]])
 vertical(49.9,[[13,30.35],[35,36.4]])
 vertical(46.08,[[11.03,12.01],[38.52,39.89]])
 vertical(49.91,[[38.52,39.89]])
 foot(46.09,39.901,49.91,39.901)
 for(let x of [42.09,43.91])foot(x,38.53,x,41.97)
 foot(22.6,36.52,45.95,36.52)
 for(let [x,r] of [[22.55,25.12],[26.28,30.2],[31.8,36.8],[38.4,41.9],[44.1,44.48],[45.52,45.95]])foot(x,38.405,r,38.405)
 wall(46,38.5,46,40,0,3.5,fabric)
 wall(46,40,50,40,0,3.5,fabric)
 wall(50,38.5,50,40,0,3.5,fabric)
 // East side of R5 has walnut panelling towards the street. The structural
 // partition belongs to main (not low), so it also remains when viewing +7.
 wall(50,13,50,36.4,0,6,wood)
 box(49.921,24.7,0,.012,23.4,2.7,fabric)
 for(let i=1;i<=19;i++)box(49.912,13+i*1.2,0,.006,.02,2.7,'#121318')
 box(49.916,24.7,2.7,.022,23.4,.055,bronze)
 // Equipment room D18. Card access only, on the staff side of its return.
 box(25.75,40.25,-.27,6.5,3.5,.27,'#5a5c60')
 wall(22.5,38.5,25.2,38.5,0,3.5,fabric);wall(26.2,38.5,29,38.5,0,3.5,fabric)
 wall(22.5,38.5,22.5,42,0,3.5,wood)
 const service=door('D18',25.7,38.5,0,1,'S','staff')
 service.fireRated=true
 for(let leaf of service.leaves)for(let part of leaf.parts)part.m.material=C.mtl('#6b6e72')
 box(25.7,38.5,2.3,1.02,.14,1.2,fabric)
 box(25.035,38.409,1.08,.1,.046,.17,'#1e1f22')
 box(25.035,38.384,1.21,.065,.006,.012,glow('#2fbf5a'))
 layer('mainLid');box(25.75,40.25,3.5,6.5,3.5,.085,'#3a3c40')
 box(25.75,39.65,3.44,2.5,.24,.06,glow('#ffffff',.6));layer('main')
 for(let j=0;j<3;j++){
  ao(23.55+1.78*j,41.23,0,2.32,1.81,.61)
  box(23.55+1.78*j,41.23,0,1.47,1.1,1.35,'#6b6e72')
  cyl(23.55+1.78*j,41.23,1.35,.38,.035,'#3a3c40',16)
  for(let s=0;s<5;s++)box(23.55+1.78*j,40.659,.54+s*.117,1.17,.041,.059,'#1e1f22')
 }
 box(21.4,35.5,-.32,2.2,45,.32,'#3c3a38')
 box(36.25,59,-.32,27.5,2,.32,'#3c3a38')
 box(21.4,61,-.32,2.2,6,.32,'#3c3a38')
 door('D12',22.5,37.4,0,2,'E','fire').setOpen(1)
 door('D15',21.4,64,0,2,'S','fire')
 door('D16',21.4,13,0,2,'N','fire')
 for(let x of [28,40.8]){
  const y=36.625
  box(x,y,0,.68,.30,.83,wood);box(x,y,.82,.72,.32,.09,bronze)
  for(let k of [-1,1])cyl(x+.16*k,y,.91,.104,.013,'#121318')
  ao(x,y,0,1.23,.68,.47)
  C.obstacle(x,y,.72,.32);C.tally('bins')
 }
 art('시간표_01.png',46.117,18.8,1.73,1.15,.647,'E')
 // Upper and lower rear passages have their own continuous clear strips.
 for(let h of [0,7]){
  const key=h?'high':'low';layer(key)
  if(h){
   carpet(40,46,42,47,h);carpet(40,45,47,53,h);carpet(40,46,53,58,h)
  }else carpet(40,46,42,58)
  for(const [y,t] of [[42,47],[53,58]]) passageLid(key,40,46,y,t,h?9.6:3.5)
  wall(40,58,46,58,h,h?2.6:3.5,fabric)
  vertical(40.11,h?[[42.1,43.5],[45.5,54.5],[56.5,57.9]]:[[42,43],[45,55],[57,57.9]],h)
  vertical(45.89,[[42,46.96],[55,57.9]],h)
  foot(40,57.89,46,57.89,h)
  if(h)foot(40.1,42.1,45.87,42.1,h)
  else for(let x of [40.1,44.08])foot(x,42.1,x+1.82,42.1)
 }
 layer('low');art('시간표_01.png',40.113,52.6,1.73,1.15,.647,'E')
 layer('high')
 carpet(46,50,31,40,7);passageLid('high',46,50,31,40,10)
 wall(40,42,46,42,7,2.6,fabric)
 wall(46,31,50,31,7,3,wood);wall(46,31,46,40,7,3,wood)
 vertical(46.11,[[31,40]],7);vertical(49.89,[[31,31.6],[33.6,35.2],[37.2,37.5]],7)
 foot(46,31.11,50,31.11,7)
 foot(46.11,39.89,47.01,39.89,7);foot(48.99,39.89,49.96,39.89,7)
 bridges11(C)
 layer('main')
}
