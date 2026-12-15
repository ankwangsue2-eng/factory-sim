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
 // R19.3. Continuous backing independent of which stack of halls is on.
 // Preserve lift shafts and the rounded escalator opening.
 const liner193=shape11(C,PLAN.boundary,[[27.5,36,7.6,10.2]],-.077,0,'#363133')
 const bores193=lifts18.survey('1F').shafts.map(({bay:[x,z,u,v]})=>[x-260,z-18,u-260,v-18])
 bores193.push([54.13,-12.67,58.27,-9.93])
 lifts18.cut(T,liner193.geometry,bores193)
 const arc=PLAN.boundary.slice(0,81),west=40-20*Math.sqrt(.99)
 const body=[[west,13],...arc.filter(([x,y])=>y<13),[80-west,13],[50,13],[50,11],[36.8,11],[36.8,12],[22.5,12],[22.5,13]]
 shape11(C,[[35,4],[45,4],[45,PLAN.arc(45)],...arc.filter(([x])=>x>35&&x<45).reverse(),[35,PLAN.arc(35)]],[],0,.25,'#d9c7a7')
 const ground18=shape11(C,body,[[27.5,36,7.6,10.2]],0,.36,'#d9c7a7')
 lifts18.cut(T,ground18.geometry,[[54.13,-12.67,58.27,-9.93]])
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
  if(x>27.5&&x<36.22){seam(x,y,x,7.56);seam(x,10.24,x,top)}
  else if(x>54&&x<58.4){seam(x,y,x,9.8);seam(x,12.8,x,top)}else seam(x,y,x,top)
 }
 for(let y=4.4;y<13;y+=.6){
  let l=20*Math.sqrt(1-((14-y)/10)**2),x=40-l
  if(y>11){if(y<12)seam(x,y,36.8,y);seam(50,y,54,y);seam(58.4,y,40+l,y)}
  else{
   const finish=y>9.8?Math.min(54,40+l):40+l
   if(y>7.56&&y<10.24){seam(x,y,27.5,y);seam(36.22,y,finish,y)}else seam(x,y,finish,y)
   if(y>9.8)seam(58.4,y,40+l,y)
  }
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
 for(const [x,r,y,t] of [[46,50,13,27.09],[46,47.59,27.09,28.37],[48.63,50,27.09,28.37],[46,50,28.37,36.4],[22.5,50,36.4,38.5],[46,50,38.5,40],[42,44,38.5,42]])passageLid('main',x,r,y,t,3.5)
 vertical(46.1,[[13.1,14.9],[16.9,32.5],[34.5,36.3]])
 vertical(49.9,[[13,36.4]])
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
 // Match the two staff/service floor rebates exactly. No coplanar faces.
 shape11(C,[[22.5,58],[46,58],[46,58.5],[47.95,58.5],[47.95,58],[50,58],
   [50,58.51],[49.2,58.51],[49.2,60],[22.5,60]],[],0,.32,'#3c3a38')
 box(21.4,61,-.32,2.2,6,.32,'#3c3a38')
 box(21.4,63.989,.001,2.2,.022,.004,bronze)
 box(20.31,61.675,.001,.02,4.606,.004,bronze)
 box(22.49,62.775,.001,.02,2.406,.004,bronze)
 door('D12',22.5,37.4,0,2,'E','fire').setOpen(1)
 // The 2.00 clear opening and two 68 mm jambs fit inside a 2.20 m
 // passage. Return the remaining 32 mm at each reveal into full walls.
 for(const [id,y,face] of [['D15',64,'S'],['D16',13,'N']]){
  door(id,21.4,y,0,2,face,'fire')
  for(const x of [20.316,22.484])box(x,y,0,.032,.18,2.375,fabric).userData.wall18=true
  box(21.4,y,2.375,2.2,.18,1.125,fabric).userData.wall18=true
 }
 // The outer courtyard curves away from both sides of the D15 exit.
 // Continuous returns end on the existing corridor walls, clear of D11b.
 wall(20.23,58,20.23,64.09,0,3.5,fabric)
 wall(22.57,60,22.57,64.09,0,3.5,fabric)
 wall(20.23,13,20.23,14,0,3.5,fabric)
 box(20.206,13,0,.188,.18,3.5,fabric).userData.wall18=true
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
   carpet(40,46,42,47,h);carpet(40,44.87,47,53,h);carpet(40,46,53,58,h)
  }else carpet(40,46,42,58)
  for(const [y,t] of [[42,47],[53,58]])passageLid(key,40,46,y,t,h?9.6:2.9)
  wall(40,58,46,58,h,h?2.6:2.99,fabric)
  vertical(40.11,h?[[42.1,43.5],[45.5,54.5],[56.5,57.9]]:[[42,43],[45,55],[57,57.9]],h)
  vertical(45.89,[[42,46.96],[55,57.9]],h)
  foot(40,57.89,46,57.89,h)
  if(h)foot(40.1,42.1,45.87,42.1,h)
  else for(let x of [40.1,44.08])foot(x,42.1,x+1.82,42.1)
 }
 layer('low');art('시간표_01.png',40.113,52.6,1.73,1.15,.647,'E')
 layer('high')
 // Keep the lower threshold when the low group is hidden.
 shape11(C,[[50,13],[60,13],[60,15],[50,15]],[],-.026,0,'#d9c7a7')
 carpet(46,50,31,40,7);passageLid('high',46,50,31,40,10)
 wall(40,42,46,42,7,2.6,fabric)
 wall(46,31,50,31,7,3,wood);wall(46,31,46,40,7,3,wood)
 vertical(46.11,[[31,40]],7);vertical(49.89,[[31,31.6],[33.6,35.2],[37.2,37.5]],7)
 foot(46,31.11,50,31.11,7)
 foot(46.11,39.89,47.01,39.89,7);foot(48.99,39.89,49.96,39.89,7)
 bridges11(C)
 layer('main')
}
