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
function passages(C,upperOnly=false){
 const {THREE:T,layer,box,wall,cyl,bar,door,light,ao,text,art,glow}=C
 const gold='#b89b6a',wood='#5a3b26',bronze='#8c6a43',navy='#1f2a44',fabric='#2b2e3a',edge=glow('#ffc98a',.6)
 let rng=1241
 const rand=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296)
 layer('main')
 if(!upperOnly){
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
 if(!upperOnly){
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
 }
 // Upper and lower rear passages have their own continuous clear strips.
 for(let h of (upperOnly?[7]:[0,7])){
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
 if(!upperOnly){layer('low');art('시간표_01.png',40.113,52.6,1.73,1.15,.647,'E')}
 layer('high')
 // Keep the lower threshold when the low group is hidden.
 if(!upperOnly)shape11(C,[[50,13],[60,13],[60,15],[50,15]],[],-.026,0,'#d9c7a7')
 carpet(46,50,31,40,7);passageLid('high',46,50,31,40,10)
 wall(40,42,46,42,7,2.6,fabric)
 wall(46,31,50,31,7,3,wood);wall(46,31,46,40,7,3,wood)
 vertical(46.11,[[31,40]],7);vertical(49.89,[[31,31.6],[33.6,35.2],[37.2,37.5]],7)
 foot(46,31.11,50,31.11,7)
 foot(46.11,39.89,47.01,39.89,7);foot(48.99,39.89,49.96,39.89,7)
 bridges11(C)
 layer('main')
}


// 19.10 | Cinema on Level 1. Coordinates in the local cinema datum (E,N).
// Shell/terrace, other sections, upper auditoria use their original builders.
function cinema199(C){
 const {THREE:T,box,cyl,wall,bar,door,art,text,glow,glass,light,ao,obstacle,layer}=C
 const ink='#D9DDE2',bg='#0B0D12',black='#1C1D21',coal='#23252A',fin='#8E949C',steel='#C0C4CA',velvet='#1F3A6B',white='#ECEBE6',epoxy='#9FA19E',arc=PLAN.arc
 const data=C.cine199={void:lifts18.slot().map(([x,y])=>[67.2-x,y]),tills:[],seats:[],tables:[],waitTables:[],staff:[],alerts:[],zones:{},led:[]}
 const {cos,sin,sqrt,hypot,atan2,PI}=Math
 const polar=(x,y,a,l,q)=>[x+l*cos(a)-q*sin(a),y+l*sin(a)+q*cos(a)]
 const ring=[],strip=[],stars=[],line199=(arr,x,y,u,v,h,w=.045,d=.025)=>arr.push([x,y,u,v,h,w,d])
 const cut=(x,y,h,w,d,H,c,a=0)=>{let m=box(x,y,h,w,d,H,c,a);m.userData.wall18=true;return m}
 const lid=(l,r,y,t,h=3.5,c=black)=>{layer('mainLid');box((r+l)/2,(y+t)/2,h,r-l,t-y,.081,c);layer('main')}
 const bang=(str,x,y,h,w,H,f)=>{
  if(!str.endsWith('→'))return text(str,x,y,h,w,H,f,ink,bg)
  return C.label('cine-199:'+str,x,y,h,w,H,f,(g,W,V)=>{
   g.fillStyle=bg;g.fillRect(0,0,W,V)
   g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
   g.font='700 '+V*.76+'px Pretendard,sans-serif'
   const L=W-.99*V
   g.fillText(str.slice(0,-1).trim(),.5*L,.537*V,L-.12*V)
   g.beginPath()
   for(const [u,v] of [[.021,.43],[.523,.43],[.523,.215],[.891,.50],[.523,.785],[.523,.57],[.021,.57]])g.lineTo(L+u*V,v*V)
   g.closePath();g.fill()
  })
 }
 function beam(str,x,y,w,a=0,to=3.5,other){
  layer('sign199')
  box(x,y,2.40,w,.078,.35,bg,a)
  for(let k of [-1,1])cyl(...polar(x,y,a,w*k*.378,0),2.75,.012,to-2.75,fin,6)
  bang(str,...polar(x,y,a,0,-.041),2.575,w-.06,.295,a)
  if(other)bang(other,...polar(x,y,a,0,.041),2.575,w-.06,.295,a+PI)
  layer('main')
 }
 function portal(id,x,y,w,f,kind='staff',h=3.5,c=black){
  const escape=kind==='fire'&&id==='EX1912'
  const d=door(id,x,y,0,w,f,escape?'escape1910':kind),a=face11[f]||0
  if(escape){
   d.kind='fire';d.emergencyOnly=true
   // Swing-clear hinges: the fixed pin is 65 mm west of the leaf
   // centre plane and 134 mm beyond the clear opening. At 90 degrees
   // the moving leaf and push pad are entirely outside the 1.20 m path.
   const pinX=.065,pinY=.134
   d.swing1912=90
   for(const {k,parts} of d.leaves){
    const py=y+k*(w*.5+pinY)
    cut(x,y+k*(w*.5+.119),0,.102,.09,3,black,a)
    obstacle(x,y+k*(w*.5+.119),.09,.102)
    for(const z of [.20,1.16,2.03]){
     // The fixed saddle and pin stay on the jamb. Both straps move
     // with the leaf, including when pack11 batches the geometry.
     box(x-.054,py+k*.014,z,.032,.019,.108,fin,a)
     cyl(x-pinX,py,z-.007,.011,.122,steel,12)
     const strap=box(x,y,z+.019,.171,.01,.07,fin)
     const shoe=box(x,y,z+.009,.04,.018,.09,fin)
     strap.userData.door195=shoe.userData.door195=true
     strap.userData.hinge1912=shoe.userData.hinge1912=true
     parts.push({m:strap,l:-.0395,q:-.064},{m:shoe,l:.032,q:-.0505})
    }
   }
   d.setOpen=value=>{
    const t=d.open=Math.max(0,Math.min(1,value))
    for(const {k,parts} of d.leaves){
     const rot=-k*t*d.swing1912*PI/180,c=cos(rot),s=sin(rot)
     for(const {m,l,q} of parts){
      const L=k*(w*.5+pinY-(l+pinY)*c)+s*(q+pinX)
      const Q=(q+pinX)*c+k*(l+pinY)*s-pinX
      m.rotation.y=a+rot;m.position.x=x+Q;m.position.z=-y-L
      m.updateMatrix();m.userData.rewrite?.()
     }
    }
   }
   // A fixed luminous header and legend stay visible with either leaf open.
   box(x+.091,y,2.406,.408,.062,.168,black,a)
   C.exit(...polar(x,y,a,0,-.127),2.49,f)
   for(const s of [-1,1])box(x+.11,y+s*.23,2.28,.014,.015,.121,fin)
   box(x+.11,y,2.11,.623,.032,.18,black,a)
   text('비상구',20.37,12.6,2.2,.6,.16,'E','#fff','#009A44')
  }
  if(id==='D12')d.egressOnly=true
  cut(x,y,2.377,w+.133,.14,h-2.377,c,a)
  if(kind==='fire'){
   for(const b of d.leaves){
    if(escape){
     // Recessed push pad on two steel saddles. No outside pull.
     for(const l of [.154,b.width-.154]){
      const mount=box(x,y,.946,.056,.013,.084,fin)
      mount.userData.door195=true;b.parts.push({m:mount,l,q:.0375})
     }
    }
    const panic=box(x,y,.96,b.width-(escape?.24:.16),escape?.022:.045,.055,steel)
    panic.userData.door195=true;b.parts.push({m:panic,l:b.width*.5,q:escape?.053:.094})
   }
   d.setOpen(0);data.alerts.push(id)
  }
  return d
 }
 const stripWall=(x,y,u,v,c=black,t=.14)=>{
  wall(x,y,u,v,0,2.4,c,t);wall(x,y,u,v,2.4,1.1,coal,t)
  box((x+u)/2,(y+v)/2,.075,hypot(x-u,y-v),t+.005,.026,glow('#FCE8CE',.42),atan2(v-y,u-x))
 }
 layer('main')
 const footprint=[...PLAN.boundary.slice(0,81),[60,58],[22.5,58],[22.5,62],[20,62]]
 const holes=[[23,25.6,9.1,11.7],[54.4,57,9.1,11.7],[30.98,39.70,7.56,10.24],[47.6,50.35,52,57.99]]
 const slab=shape11(C,footprint,holes,-.005,.25,new T.MeshStandardMaterial({color:linear11('#3B3C40'),metalness:0,roughness:.55,side:T.DoubleSide}))
 C.dynamic(slab);slab.receiveShadow=true
 slab.userData.cinema199={roughness:.55,metalness:0}
 data.zones.holes=holes
 // The ellipse stays in the lobby. The other joints stop at service boundaries.
 function joint(x,y,u,v,h=-.0035){box((x+u)/2,(y+v)/2,h,hypot(x-u,y-v),.01,.001,steel,atan2(v-y,u-x))}
 for(let k=1;k<=7;k++){
  let last
  for(let i=0;i<=96;i++){
   let t=PI*i/96,x=40-(20-1.2*k)*cos(t),y=14-(10-1.2*k)*sin(t)
   if(y>12.99||x>55||holes.some(([l,r,b,t])=>x>l-.3&&x<r+.3&&y>b-.25&&y<t+.25)){last=null;continue}
   if(last)joint(...last,x,y)
   last=[x,y]
  }
 }
 for(let [l,r,y,t] of [[46,55,13,30.5],[46,50.35,30.5,36.4],[22.5,50.35,36.4,38.5],[46,60,38.5,41.6],[40,60,41.6,48.5],[40,47.6,48.5,58],[50.35,60,38,38.5],[55,60,23,30.5]]){
  for(let x=l+1.2;x<r-.01;x+=1.2)joint(x,y,x,t)
  for(let k=y+1.2;k<t-.01;k+=1.2)joint(l,k,r,k,-.0022)
 }
 // Service return. The 255 mm-deep centres keep the five-bay return
 // stations off the walk, clear of the west jambs and extinguishers.
 const south17=14.38
 box(21.25,(south17+62)*.5,-.018,2.50,62-south17,.018,'#3C3A38')
 let start17=14
 for(const cy of [26.7,47.5]){
  wall(20.11,start17,20.11,cy-.887,0,3.5,coal,.22)
  wall(20.11,cy-.887,20.11,cy+.887,1.44,2.06,coal,.22)
  wall(20.008,cy-.887,20.008,cy+.887,0,1.44,coal,.016)
  start17=cy+.887
 }
 wall(20.11,start17,20.11,62.08,0,3.5,coal,.22)
 // Return the south partition behind EX1912. Keep the service corridor
 // connected across y=14.38 without opening a shortcut to the lobby.
 // R19.13 · Follow the 60 mm curved skin with three recessed returns.
 // At each leading edge, allow 18 mm for the chord and reveal.
 const endY=11.30,insideEdge=y=>40-20*sqrt(1-((14-y)/10)**2)+.018
 const endX=insideEdge(endY)
 for(let i=-1;i<=1;i++){
  const y=endY+i*.06
  wall(insideEdge(y-.03),y,22.50,y,0,3.5,coal,.06)
 }
 wall(22.5,endY,22.5,13,0,3.5,coal,.14)
 const trimX=insideEdge(endY+.09)
 box((trimX+22.5)*.5,endY+.094,.035,22.5-trimX,.009,.086,fin)
 data.end17=[endX,22.5,endY]
 const extension=[[20,south17],[20,14],[20.04,13.37],[20.24,13.37],
  [20.24,11.932],[20.435,11.932],[endX,endY],[22.5,endY],[22.5,south17]]
 shape11(C,extension,[],0,.018,'#3C3A38')
 layer('mainLid');shape11(C,extension,[],3.581,.081,coal);layer('main')
 wall(22.5,58,22.5,62,0,3.5,coal)
 wall(20.11,62,22.50,62,0,3.5,coal,.18)
 obstacle(21.305,62,2.39,.18)
 box(21.305,61.906,.035,2.39,.009,.086,fin)
 data.end17b=[20.11,22.5,62]
 // Slight setback, same 2.00 m leaf span. Return the edge to the C3
 // reveals rather than letting its frame overlap Hall 1 and Store C16.
 portal('D12',22.30,37.45,2,'E','fire',3.5,coal)
 for(const y of [36.415,38.485])cut(22.409,y,0,.182,.070,3.5,coal)
 C.exit(22.17,37.45,2.512,'W')
 lid(20,22.5,south17,62,3.5,coal)
 for(let y=18;y<61;y+=5)line199(strip,21.25,y-.6,21.25,y+.6,3.475,.13)
 wall(40,58,60,58,0,3.5,coal,.18)
 // The east service recess is now a continuous wall, including its
 // collision surface. Keep its return clear of the ESC-E landing.
 stripWall(59.93,13.13,59.93,38.07)
 stripWall(59.36,38.07,59.36,45.18,black,.18)
 stripWall(59.27,45.25,59.86,45.25)
 stripWall(59.93,45.18,59.93,58)
 // EX1912 is the only emergency-only mall connection. Carry the
 // curved wall around the two 68 mm jambs. Recess the north return
 // by 102 mm to clear the fixed hinge pins. Keep the soffit closed.
 portal('EX1912',20.24,12.6,1.2,'E','fire',3,black)
 cut(20.24,12.6,3,1.35,.06,2,coal,PI/2)
 for(const [y,x,side] of [[11.932,20.435,-1],[13.37,20.04,1]]){
  const X=(x+20.24)*.5,Y=y+side*.03,W=Math.abs(x-20.24)+.045
  const span=side<0?W-.0675:W,cx=side<0?X+.03375:X
  cut(cx,Y,0,span,.06,3,black);cut(X,Y,3,W,.06,2,coal)
  if(side===1)cut(20.24,13.3225,3,.095,.06,2,coal,PI/2)
  obstacle(cx,Y,span,.06)
  obstacle(20.24,12.6+side*.634,.09,.068)
 }
 // The centre of the lobby remains its only public opening.
 const hull=[0,Math.acos(.25),Math.acos(-.25),Math.PI]
 data.lobbyDoors=[[35,45]]
 for(let i of [0,2]){
  const a=hull[i],b=hull[i+1]
  let count=Math.ceil(20*(b-a)/.45)
  for(let j=0;j<count;j++){
   let A=a+(b-a)*j/count,B=a+(b-a)*(j+1)/count,x=40-20*cos(A),y=14-10*sin(A),u=40-20*cos(B),v=14-10*sin(B),tilt=atan2(v-y,u-x),L=hypot(x-u,y-v)
   if(i===0&&y>11.932&&v<13.37){
    if(y<=13.37&&v>=11.932)continue
    if(y>13.37)B=Math.asin((14-13.37)/10)
    else A=Math.asin((14-11.932)/10)
    x=40-20*cos(A);y=14-10*sin(A);u=40-20*cos(B);v=14-10*sin(B)
    tilt=atan2(v-y,u-x);L=hypot(x-u,y-v)
   }
   const at=z=>polar((x+u)/2,(v+y)/2,tilt,0,z)
   cut(...at(.03),0,L+.001,.060,3,black,tilt)
   cut(...at(.03),3,L+.001,.060,2,coal,tilt)
   box(...at(.063),.074,L+.002,.008,.028,glow('#FFF1D4',.78),tilt)
   // The upper edge band belongs to the soffit, not to the low cut.
   layer('mainLid')
   box(...at(.063),4.92,L+.002,.008,.034,glow('#FFF1D4',.86),tilt)
   layer('main')
   obstacle((x+u)/2,(v+y)/2,Math.abs(x-u)+.025,Math.abs(v-y)+.025)
  }
  const sec=t=>10*sqrt(1+3*sin(t)**2)
  for(let t=a+.001;t<b;t+=.15/sec(t)){
   const x=40-20*cos(t),y=14-10*sin(t),tilt=atan2(-cos(t),2*sin(t))
   if(i===0&&y>11.9&&y<13.3)continue
   // Structural ellipse unchanged. Fins stop at the six recessed
   // backplates, never in front of a ticket screen or its printer.
   const over=x>=45.465&&x<=52.085&&Math.abs(x-(45.9+1.15*Math.round((x-45.9)/1.15)))<.435
   const h=over?1.748:0
   cut(...polar(x,y,tilt,0,.085),h,.023,.046,5-h,fin,tilt).userData.wall18={x,y,a:tilt}
  }
 }
 // C1 ticket machines and six clear queue pads measured along the inward normal.
 for(let i=0;i<6;i++){
  const x=45.9+i*1.15,t=x-40,a=Math.atan(t/40/sqrt(1-(t/20)**2)),y=arc(x)+.25/cos(a),at=(l,q)=>polar(x,y,a,l,q)
  const area=[...at(0,1.0),.8,1.5,a]
  data.tills.push({x,y,a,normal:.25,area})
  obstacle(x,y,.8*cos(a)+.5*sin(a),.5*cos(a)+.8*sin(a))
  ao(x,y,0,1.3,.82,.41);box(...at(0,.033),0,.8,.434,.075,black,a)
  box(...at(0,.01),.075,.695,.37,1.505,fin,a)
  box(...at(0,.199),.182,.62,.044,.64,black,a)
  box(...at(0,.194),.82,.68,.082,.744,bg,a)
  art(i%2?'시간표_02.png':'시간표_01.png',...at(0,.238),1.278,.633,.392,a+PI)
  box(...at(0,.228),.88,.56,.03,.03,glow('#d4e4fc',.85),a)
  box(...at(.155,.219),.686,.165,.051,.112,fin,a)
  box(...at(-.10,.223),.626,.245,.038,.053,steel,a)
  box(...at(-.10,.245),.644,.201,.009,.018,bg,a)
  box(...at(0,-.137),1.58,.67,.06,.164,bg,a)
  text('발권',...at(0,-.105),1.66,.56,.126,a+PI,ink,bg)
 }
 function cushion(x,y,a,width=1){
  data.seats.push([x,y])
  const at=(l,q)=>polar(x,y,a,l,q)
  box(x,y,.25,.57*width,.535,.12,'#142442',a)
  box(x,y,.367,.575*width,.545,.083,velvet,a)
  box(...at(0,.242),.38,.577*width,.106,.505,velvet,a)
  box(...at(0,.241),.887,.569*width,.091,.018,'#36588F',a)
  for(const s of [-1,1])box(...at(s*.218*width,.012),.02,.034,.418,.24,steel,a)
 }
 // Seven paired places and three satellite pairs on the west edge
 // of the new hall. Table tops stay clear of the one-way lanes.
 const centerY=9.72
 data.waiting=[45.22,9.12,49.3,10.32]
 obstacle(47.26,centerY,4.08,1.2);ao(47.26,centerY,0,4.72,1.82,.55)
 const arm=(x,y,a)=>{
  for(let t of [-.16,.16])box(...polar(x,y,a,0,t),.315,.018,.027,.257,steel,a)
  box(x,y,.567,.041,.393,.034,'#987858',a)
 }
 for(let j=0;j<7;j++)for(const side of [-1,1]){
  const x=45.52+j*.58,y=centerY+side*.30
  cushion(x,y,side>0?PI:0)
  if(j===0||j===3)arm(x-(j===0?.278:.29),y,0)
  if(j===6)arm(x+.278,y,0)
 }
 // The four pairs facing EV-C2 have 510 mm centres. Leave a
 // clear turn beyond the car even with the jamb and push button.
 const pitch1912=.51,bankX=50.8+2*pitch1912,bankY=10.65
 data.waitingWest=[bankX-2*pitch1912,bankY-.6,bankX+2*pitch1912,bankY+.6]
 obstacle(bankX,bankY,4*pitch1912,1.2);ao(bankX,bankY,0,4*pitch1912+.42,1.62,.52)
 for(let j=0;j<4;j++)for(const s of [-1,1]){
  const x=bankX+(j-1.5)*pitch1912,y=bankY+s*.30
  cushion(x,y,s>0?PI:0,pitch1912/.60)
  if(j===0||j===2)arm(x-pitch1912/2+.021,y,0)
  if(j===3)arm(x+pitch1912/2-.021,y,0)
 }
 for(let y of [21.6,19.6,17.6]){
  data.waitTables.push([49.11,y])
  for(let s of [-1,1]){
   cushion(49.92,y+s*.3,-PI/2);arm(49.92,y+s*.596,-PI/2)
  }
  obstacle(49.92,y,.6,1.2);obstacle(49.11,y,.44,.44)
  ao(49.11,y,0,.84,.83,.5)
  cyl(49.11,y,.012,.142,.034,fin,12);cyl(49.11,y,.045,.025,.586,steel,10)
  cyl(49.11,y,.63,.22,.031,'#887660',20)
  cyl(49.11,y,.661,.211,.006,'#CFBEA3',20)
 }
 obstacle(50.05,13.6,.6,.6);box(50.05,13.6,0,.6,.6,1.015,black)
 box(50.05,13.6,1.015,.595,.594,.046,steel)
 box(50.05,13.6,1.06,.27,.24,.1,bg);box(50.05,13.507,1.16,.24,.038,.008,glow('#e4ebff'))
 beam('1관 · 2관 입장',48.18,13.13,2.3)
 // Keep the poster gallery on the front of the actual hall wall.
 const artList=['hall1_poster.jpg','hall2_poster.jpg','hall3_poster.jpg','hall4_poster.jpg','upcoming_01.jpg','upcoming_02.jpg','upcoming_03.jpg']
 for(let i=0;i<7;i++){
  const x=25.91+i*2.925
  box(x,12.88,.33,1.445,.069,2.087,bg)
  art(artList[i],x,12.842,1.377,1.365,1.997,'S')
 }
 art('로고_01_dark.png',23.575,12.884,1.65,1.66,1.0,'S')
 art('시간표_01.png',46.091,19.25,1.60,1.83,1.05,'E')
 art('시간표_02.png',46.091,21.4,1.60,1.83,1.05,'E')
 bang('2관 →',46.091,34.75,1.60,1.05,.274,'E')
 // Display is physically suspended from its own truss, in front of the acoustic wall.
 layer('sign199')
 const M=C.media('S-LOBBY1',40,12.7,7.2,12,8.4,'S')
 M.nit199=600
 C.setCinemaEmergency199=value=>{
  M.evac199=C._alarm199=!!value
  for(const d of C.doors)if(d.canExit1910||d.emergencyOnly||d.kind==='fire')d.setOpen(C._alarm199?1:0)
  C.setSnackHatch1910?.(C._alarm199?1:0)
 }
 for(let x of [34.11,37.05,40,42.95,45.89])box(x,12.771,3.07,.058,.069,13.33,fin)
 for(let h of [3.06,7.2,11.34,16.21])box(40,12.796,h,11.91,.063,.077,fin)
 layer('main')


 // C4. Clear width along the tiled side of the baffle is independent
 // of the banquettes. All glass terminates in a concealed light channel.
 for(const [x,y,u,v] of [[53.075,13,53.075,23],[53.075,23,54.95,23]]){
  wall(x,y,u,v,0,2.4,black,.085)
  wall(x,y,u,v,2.4,.292,glass('#c3d6e8',.67),.076)
  box((x+u)/2,(y+v)/2,2.692,hypot(x-u,y-v),.084,.010,glow('#FFF4D9',1),atan2(v-y,u-x))
 }
 stripWall(50.35,13,50.35,13.90,black,.116)
 stripWall(50.35,30.50,50.35,35.37,black,.116)
 stripWall(50.35,36.63,50.35,38,black,.116)
 function table(x,y,s){
  const r=s===1?.21:.25
  data.tables.push([x,y])
  cyl(x,y,.014,.151,.031,fin,12);cyl(x,y,.045,.031,.666,steel,10)
  cyl(x,y,.711,r,.037,steel,20)
  cyl(x,y,.748,r-.015,.003,'#D3D5D8',20)
  ao(x,y,0,.82,.82,.61);obstacle(x,y,.5,.5)
  for(let i of [-1,1]){
   const u=x+s*.334,v=y+i*.436,a=atan2(x-u,v-y)
   cushion(u,v,a)
   ;(data.dining1911??=[]).push([u,v,a,x,y])
  }
  layer('mainLid')
  cyl(x,y,2.49,.009,1.01,steel,6)
  cyl(x,y,2.34,.113,.16,fin,12,.046)
  cyl(x,y,2.334,.101,.009,glow('#FFEAC7',1.1),12)
  layer('main');light(x,y,0,1.27,1.27,'#FFE6C7',.22)
 }
 obstacle(52.745,18,.55,8.49);obstacle(50.695,27.4,.54,5.21)
 for(const [x,y,d] of [[52.974,18,8.45],[50.465,27.4,5.24]]){
  box(x,y,.235,.077,d,.657,velvet)
  box(x,y,.887,.084,d,.024,fin)
 }
 // Solid, low-backed furniture at the former wall line.
 box(50.421,27.4,.043,.022,5.24,.843,'#283446')
 for(let y of [21.6,19.2,16.8,14.4])table(52.295,y,1)
 for(let y of [29.4,27.4,25.4])table(51.16,y,-1)
 // Entry pictograms from the same proportions as the shared WC mould.
 function wcplate(x,y,h,m,hang=false){
  if(hang){layer('sign199');for(const l of [-.169,.169])cyl(x+l,y,h+.2,.011,3.30-h,steel,6)}
  box(x,y,h-.20,.4,.038,.4,bg)
  C.label('cine.wc.'+m,x,y-.021,h,.39,.39,'S',(g,w,H)=>{
   g.scale(w/100,H/100);g.strokeStyle=ink;g.fillStyle=ink;g.lineWidth=7;g.lineCap='round'
   for(let i=0;i<m.length;i++){
    const xx=m.length===1?50:28+i*44
    g.beginPath();g.arc(xx,19,7.5,0,2*PI);g.fill()
    for(let s of [-1,1]){
     g.beginPath();g.moveTo(xx+5*s,62);g.lineTo(xx+6*s,85)
     g.moveTo(xx,34);g.lineTo(xx+10*s,35);g.lineTo(xx+16*s,54);g.stroke()
    }
    if(m[i]==='F'){g.beginPath();g.moveTo(xx-6,32);g.lineTo(xx+6,32);g.lineTo(xx+15,65);g.lineTo(xx-15,65);g.fill()}
    else g.fillRect(xx-8,33,16,32)
   }
  })
  layer('main')
 }
 wcplate(54.05,13.1,2.60,'FM',true)
 wcplate(52.33,48.411,1.60,'F');wcplate(56.82,48.411,1.60,'M')
 // C8. Two live staff stand between the counter and rear equipment.
 const counter=[55.35,27.35,.7,5.9],bay=[57.40,26.74,.8,6.58]
 obstacle(...counter);obstacle(...bay)
 box(counter[0],counter[1],0,counter[2],counter[3],.961,black)
 box(55.35,27.35,.961,.7,5.9,.057,steel)
 for(let h of [.094,.884])box(54.997,27.35,h,.006,5.87,.019,glow('#F4E7CB',.82))
 for(let i=0;i<37;i++)box(54.997,24.46+i*.159,.128,.007,.029,.711,'#37393E')
 // Lift the continuous metal worktop about its north pin. There is no
 // carcass or fixed trim below the swinging length. One transform drives
 // both the visible panel and the crossed-opening test.
 const hatch=data.hatch={x:55.35,hinge:24.393,south:23.2,lift:0,clear:false}
 const panel=box(55.35,23.797,.961,.7,1.192,.057,steel)
 panel.userData.articulated=true
 for(let x of [55.035,55.665])bar(x-.034,24.398,1.016,x+.034,24.398,1.016,.018,fin,8)
 C.setSnackHatch1910=v=>{
  const value=Math.max(0,Math.min(v,1)),ang=value*PI/2,c=cos(ang),s=sin(ang)
  panel.position.set(55.35,1.018-.0285*c+.596*s,-hatch.hinge+.596*c+.0285*s)
  panel.rotation.x=-ang;panel.updateMatrix();panel.userData.rewrite?.()
  hatch.lift=value;hatch.clear=value>=.98
  C.refreshSnackGrid1910?.()
 }
 hatch.setOpen=C.setSnackHatch1910
 C.setSnackHatch1910(0)
 for(let y of [24.80,28.96]){
  data.staff.push([56.34,y]);box(55.41,y,1.018,.209,.267,.038,fin)
  box(55.41,y,1.056,.055,.068,.11,black)
  box(55.41,y,1.166,.062,.36,.231,bg)
  box(55.444,y,1.184,.012,.324,.19,glow('#465773',.72))
  box(55.138,y+.21,1.018,.18,.124,.031,'#363B4C')
 }
 // Counter stock, fanned menu tags and concessions artwork.
 data.campaigns1911=[]
 for(const [j,y] of [[1,25.85],[2,28.85]]){
  data.campaigns1911.push([55.62,y,2.40,'W'])
  layer('sign199')
  for(const s of [-1,1])cyl(55.62,y+s*.67,3.326,.011,.174,fin,6)
  box(55.62,y,2.40,.07,2.02,.93,bg)
  art('메뉴판_0'+j+'.png',55.581,y,2.866,1.98,.895,'W')
  layer('main')
 }
 beam('매점 · 카페',56.40,23.04,1.77)
 box(57.40,26.74,0,.8,6.58,.857,fin)
 box(57.4,26.74,.857,.8,6.58,.068,steel)
 // Two glass kettles, then the soda dispensers. All controls face west.
 data.popcorn=[]
 for(let j=0;j<5;j++){
  const y=24.17+j*1.246
  if(j===3||j===4){
   data.popcorn.push([57.4,y])
   box(57.405,y,.925,.712,1.08,.876,glass('#CED9E8',.234))
   for(let sy of [-.53,.53])for(let sx of [-.349,.349])box(57.4+sx,y+sy,.925,.032,.036,.887,'#75262A')
   box(57.4,y,1.801,.744,1.124,.12,'#A23836')
   box(57.017,y,1.827,.012,1.032,.026,glow('#FFE2A0',1.07))
   box(57.4,y,.944,.665,1.033,.177,'#D3AE67')
   cyl(57.4,y,1.51,.22,.209,steel,14)
   cyl(57.4,y,1.716,.028,.082,fin,8)
   for(let i=0;i<31;i++)C.sphere(57.165+.105*(i%5),y-.393+Math.floor(i/5)*.142,1.089+.03*sin(i*5.22),.086,.127,.085,i%3?'#F9E8BA':'#EBC064',6)
  }else if(j===0){
   // Sleeves of paper cups, separate front lips and stainless pickup trays.
   box(57.72,y,.925,.12,1.13,.881,black)
   for(let i=0;i<3;i++){
    const h=.93+i*.287
    box(57.4,y,h,.74,1.139,.024,steel)
    for(let k=-2;k<3;k++){
     const q=y+k*.205
     cyl(57.215,q,h+.024,.068,.221,k%2?'#854540':'#D4CCBC',8,.085)
     for(let r=0;r<3;r++)cyl(57.215,q,h+.203+r*.018,.087,.008,white,8)
    }
   }
   box(57.4,y,1.786,.743,1.143,.031,fin)
  }else if(j===1){
   // Hot-dog roller tray and heated bun drawer. Matching hardware,
   // warning lamps and grill cover, independent of the beverage unit.
   box(57.416,y,.927,.63,.76,.358,'#898C8F')
   box(57.089,y,1.003,.033,.66,.232,'#474B4B')
   bar(57.062,y-.194,1.188,57.062,y+.194,1.188,.015,steel)
   box(57.34,y,1.285,.345,.62,.062,steel)
   for(let k=-2;k<=2;k++)bar(57.34+k*.055,y-.285,1.366,57.34+k*.055,y+.285,1.366,.026,steel)
   for(let k=0;k<4;k++)for(const s of [-1,1]){
    const u=57.2575+.055*k
    bar(u,y+.14*s-.108,1.408,u,y+.14*s+.108,1.408,.022,k%2?'#B76039':'#974126')
   }
   for(const s of [-1,1])box(57.34,y+s*.3,1.345,.353,.025,.146,'#AE3732')
   box(57.175,y,1.408,.012,.618,.203,glass('#F4F3EE',.16))
   box(57.488,y,1.42,.018,.618,.19,steel)
   box(57.33,y,1.61,.33,.618,.015,glass('#F4F3EE',.16))
   for(let i=0;i<3;i++){
    const t=y-.267+i*.262
    cyl(57.625,t,1.286,.085,.362,i===0?'#DDA957':i===1?'#865537':'#F0D8AA',10)
    cyl(57.625,t,1.648,.05,.086,steel)
    box(57.594,t,1.727,.129,.032,.025,'#393230')
   }
  }else{
   box(57.56,y,.925,.44,.985,.88,black);box(57.283,y,1.412,.35,.992,.38,fin)
   for(let idx=0;idx<6;idx++){
    const k=(idx-2.5)*.51
    box(57.196,y+k*.297,1.389,.046,.115,.053,steel)
    box(57.10,y+k*.297,1.494,.023,.133,.224,['#A64342','#294C75','#BF792E','#427960','#414955','#C98F4B'][idx])
    box(57.188,y+k*.297,.957,.31,.142,.021,steel)
   }
  }
 }
 for(let j=0;j<3;j++){
  const y=25.68+j*.986
  for(let i=-1;i<=1;i++){
   cyl(55.34,y+i*.223,1.018,.059,.191,j%2?'#F2E4D1':'#953033',8,.081)
   cyl(55.34,y+i*.223,1.209,.087,.017,white,8)
  }
 }
 // Cheese dispenser with pump, drip tray and backlit window. The
 // adjacent combo tray has a vented bucket, real kernels and two cups.
 box(55.40,29.84,1.018,.406,.254,.043,steel)
 box(55.494,29.84,1.061,.218,.254,.635,'#A52727')
 box(55.347,29.84,1.458,.115,.254,.238,'#D9A238')
 box(55.318,29.84,1.414,.032,.036,.055,steel)
 box(55.291,29.84,1.087,.134,.205,.016,'#55463C')
 box(55.403,29.84,1.695,.406,.254,.034,steel)
 box(55.405,28.221,1.02,.483,.403,.05,'#C09964')
 cyl(55.445,28.21,1.07,.094,.216,'#AD3533',14,.125)
 cyl(55.445,28.21,1.279,.126,.015,'#EFE5D3',14)
 for(let j=0;j<24;j++){
   const r=Math.sqrt(j/24)*.108
   C.sphere(55.445+r*cos(j*2.4),28.21+r*sin(j*2.4),1.33-r*.31,.021,.022,.022,j%3?'#F9EABB':'#E9B55E',6)
 }
 for(const s of [-1,1]){
   cyl(55.257,28.21+s*.094,1.07,.042,.14,'#334875',9,.055)
   cyl(55.257,28.21+s*.094,1.21,.061,.009,white)
 }
 data.concession1911={popcorn:2,grill:1,pump:1,drinks:6,registers:2,tray:1}
 // Goods case and stock rooms. Its rear access stays clear by the counter ends.
 function shelf(x,y,length,angle,goods=false){
  const d=goods?.39:.455,dye=goods?'#182237':fin
  if(!goods)(data.rack1911??=[]).push([x,y,length,d])
  const B=(u,q,h,w,d,H,c)=>box(...polar(x,y,angle,u,q),h,w,d,H,c,angle)
  B(0,.5*d-.019,.038,length,.038,1.918,dye)
  for(const k of [-1,1])B(k*(length/2-.019),0,.038,.038,d,1.918,dye)
  const n=Math.max(3,Math.floor(length/(goods?.185:.46)))
  for(let i=0;i<=4;i++){
   const h=.12+i*.452
   B(0,0,h,length,d,.027,goods?fin:steel)
   if(!i&&goods)B(0,-.15,.06,length-.032,.013,.027,glow('#F0D7AD'))
   if(i===4)break
   for(let j=0;j<n;j++){
    const u=((j+.5)/n-.5)*(length-.09),color=goods?['#D9BF9D','#9B5146','#384F84','#D3D5D6','#282A3E'][(i+Math.floor(j/4))%5]:['#AD9068','#856849','#BFA67F'][((i*7+j*3)%11)%3]
    const bw=(length-.115)/n-.023,h2=goods?.215+i*.025:.301+.045*sin((i+j)*73)
    B(u,0,h+.027,bw,d-.09,h2,color)
    B(u,-(d-.088)/2-.002,h+.045,bw*.55,.005,.054,white)
   }
  }
  obstacle(x,y,Math.abs(cos(angle))*length+Math.abs(sin(angle))*d,Math.abs(sin(angle))*length+Math.abs(cos(angle))*d)
 }
 // Leave the cold equipment service side accessible from the hatch.
 // C14, 15. Staff and store both open directly onto customer circulation.
 for(const [l,r,y,t] of [[50.43,59.93,30.57,33.95],[50.43,59.93,34.05,37.93],[22.58,43.54,38.57,41.53]]){
  box((l+r)/2,(y+t)/2,-.019,r-l,t-y,.02,epoxy)
  lid(l-.03,r+.03,y-.03,t+.03,3.5,white)
  for(let x=l+2.5;x<r;x+=5){
   layer('mainLid')
   box(x,(y+t)/2,3.44,1.24,.50,.06,glow('#FCFCFF',.76))
   layer('main');light(x,(y+t)/2,.003,4.2,2.81,'#FFF8EE',.17)
  }
 }
 for(let [l,r] of [[50.35,52.134],[53.266,59.86]])stripWall(l,30.5,r,30.5)
 portal('C15',52.7,30.5,1,'S')
 bang('창고',53.61,30.425,1.6,.46,.16,'S')
 wall(50.413,34,59.86,34,0,3.5,white,.12)
 stripWall(50.35,38,59.86,38)
 portal('C14',50.35,36,1.13,'W')
 bang('직원실',50.271,34.91,1.6,.51,.16,'W')
 for(let [l,r] of [[50.495,52.122],[53.278,59.905]])cut((l+r)*.5,30.587,.011,r-l,.011,3.418,white)
 for(let b of [33.927,34.074,37.913])cut(55.2,b,.011,9.41,.011,3.418,white)
 for(let a of [59.852])cut(a,34.29,.011,.011,7.63,3.418,white)
 shelf(56.57,33.658,5.64,0)
 shelf(56.57,30.833,5.64,PI)
 for(let x of [52.13,54.58,57.03]){
  box(x,34.54,.719,1.94,.695,.054,'#B29570');obstacle(x,34.54,1.94,.695)
  for(let s of [-1,1])box(x+s*.85,34.54,.01,.048,.605,.712,fin)
  box(x,34.454,.774,.322,.236,.026,fin)
  box(x,34.447,.798,.055,.035,.136,black)
  box(x,34.46,.921,.535,.045,.331,black);box(x,34.485,.943,.486,.012,.28,'#344364')
  cyl(x,35.256,.026,.075,.415,steel,8)
  box(x,35.256,.44,.485,.446,.073,'#434955')
  box(x,35.443,.507,.489,.061,.488,'#434955')
  obstacle(x,35.256,.49,.45)
 }
 for(let j=0;j<4;j++){
  box(59.462,34.72+j*.85,.012,.675,.82,1.982,steel)
  box(59.109,34.72+j*.85,.82,.038,.074,.25,black)
 }
 // Store C16, one retained public-side staff door D18.
 // Set back only the first 1.61 m of the decorative face by 22 mm.
 // The doorway to C16 itself, centre line and neighbouring bay do not move.
 stripWall(22.5,38.51,24.11,38.51,black,.116)
 for(let [l,r] of [[24.11,28.934],[30.066,43.6]])stripWall(l,38.5,r,38.5)
 portal('D18',29.5,38.5,1,'S')
 bang('영화관 창고',30.656,38.426,1.6,.733,.152,'S')
 wall(22.5,38.5,22.5,41.6,0,3.5,coal)
 wall(40,41.6,43.6,41.6,0,3.5,coal)
 for(let [l,r] of [[22.59,28.922],[30.08,43.49]])cut((l+r)/2,38.583,.014,r-l,.014,3.42,white)
 cut(33.03,41.51,.014,20.87,.014,3.42,white)
 for(let j=0;j<3;j++){
  const x=23.55+1.78*j
  ao(x,40.851,0,2.32,1.81,.61)
  box(x,40.851,0,1.47,1.1,1.35,'#6b6e72')
  cyl(x,40.851,1.35,.38,.035,'#3a3c40',16)
  for(let s=0;s<5;s++)box(x,40.26,.54+s*.117,1.17,.041,.059,'#1e1f22')
  obstacle(x,40.851,1.47,1.1)
 }
 // Keep 99 mm clear of the third C16 machine. Retain the east end.
 shelf(30.32,41.22,4.752,0)
 for(let x of [35.35,40.56])shelf(x,41.22,5.112,0)
 for(let x of [33.54,39.59])shelf(x,38.87,5.94,PI)
 // Exit graphics are printed flush with the wall. Luminaires are shared with the 1F system.
 for(let x of [24,34,44]){
  const h=1.6
  C.label('cine.exit199',x,x===44?38.439:38.427,h,1.06,.245,'S',(g,w,H)=>{
   g.fillStyle=bg;g.fillRect(0,0,w,H);g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.font='700 '+H*.76+'px Pretendard, sans-serif';g.fillText('출구',.342*w,.531*H)
   g.beginPath();for(let [a,b] of [[.60,.43],[.773,.43],[.773,.214],[.896,.50],[.773,.786],[.773,.57],[.60,.57]])g.lineTo(w*a,H*b)
   g.closePath();g.fill()
  })
 }
 // The 1F threshold opens onto the flat north landing. The top end of
 // the last east flight lands on the same +7.000 slab as the 3/4 hall core.
 for(const [l,r] of [[43.9,50.384],[51.716,52]])stripWall(47.60,l,47.60,r)
 portal('C-ST',47.6,51.05,1.2,'W','fire')
 wall(47.6,43.9,50.35,43.9,0,3.5,coal)
 wall(50.35,43.9,50.35,48.49,0,3.5,coal)
 // Isolate the stair from the hall and from the lower C4 walk grid.
 obstacle(48.975,47.05,2.75,6.30)
 // Each flight has its own visible tread edge and continuous rails.
 cinemaStair1910(C,'main')
 // Recesses. In plan/cut views the entire ceiling and its light sources
 // leave together, including the 120 pin lights and the three LED rails.
 for(const [l,r,y,t] of [[46,55,13,30.5],[55,60,23,30.5],[46,50.35,30.5,38],[22.5,46,36.4,38.5],[46,60,38,41.6],[40,60,41.6,43.9],[40,47.6,43.9,58],[50.35,60,43.9,48.5]])lid(l,r,y,t)
 for(const [x,y,u,v] of [[48.175,13,48.175,37.45],[51.72,13,51.72,23],[54.05,13,54.05,23],[53.02,23,53.02,30.4],[56.35,23,56.35,30.45],[48.175,37.45,48.175,41.99],[48.175,41.99,43.82,41.99],[43.82,41.99,43.82,56],[43.82,56,40,56],[48.175,41.99,55.17,41.99],[55.17,41.99,55.17,48.5]])line199(strip,x,y,u,v,3.47,.079)
 const wave=[]
 for(let i=0;i<23;i++)line199(wave,22.5+i*1.115,37.45,22.5+(i+1)*1.115-.004,37.45,3.471,.079)
 layer('mainLid')
 const ends=40-20*sqrt(.99)
 shape11(C,[[ends,13],...PLAN.boundary.slice(0,81).filter(([x,y])=>y<13),[80-ends,13]],[],16.54,.14,'#1B2238')
 for(let i=0;i<120;i++){
  let t=2*PI*i*.61803399,d=sqrt((i+.5)/120),y=8.84+3.62*sin(t)*d,x=40+14.4*cos(t)*d
  let L=.018+.011*(i%4)
  line199(stars,x-L*.5,y,x+L*.5,y,16.38,L,.014)
 }
 for(const f of [.55,.7,.85])for(let i=0;i<112;i++){
  let at=j=>[40+20*f*cos(j*PI/56),8.82+4.45*f*sin(j*PI/56)]
  line199(ring,...at(i),...at(i+1),16.37,.067,.027)
 }
 function recessed(segments,sweep=false){
  const g=new T.BoxGeometry(),m=new T.MeshBasicMaterial({color:linear11('#FFF2D8')}),o=new T.InstancedMesh(g,m,segments.length),d=new T.Object3D()
  for(let i=0;i<segments.length;i++){
   const [x,y,u,v,h,b,t]=segments[i]
   d.position.set((x+u)/2,h,-(v+y)/2);d.rotation.y=atan2(v-y,u-x)
   d.scale.set(hypot(u-x,v-y)+.001,t,b);d.updateMatrix();o.setMatrixAt(i,d.matrix)
   if(sweep)o.setColorAt(i,new T.Color())
  }
  o.frustumCulled=false;C.add(o,true);return o
 }
 const guides=recessed([...strip,...ring]),pins=recessed(stars),motion=recessed(wave,true)
 data.led=[ring.length,strip.length,stars.length,wave.length]
 layer('main')
 for(const [l,r,y,t,w,d] of [[28,52,6.4,6.4,5.7,4.1],[27,52,11.8,11.8,5.7,3.4],[48,49,15,36,4.8,6.1],[52,54,14,29,3.1,5.8],[54,55,15,22,2.2,5.4],[25,47,37.36,37.36,6.1,2.47],[44,45,42.9,58,5.5,5.9],[50,58,41.6,47,5.7,5.3]]){
  for(let x=l;x<=r;x+=4.7)for(let k=y;k<=t;k+=4.94){
   if(holes.some(([a,b,c,d])=>x>=a&&x<=b&&k>=c&&k<=d))continue
   light(x,k,0,w,d,'#FFEED5',y===6.4?.18:.114)
  }
 }
 let colorDay=-1
 C.cineLight199=day=>{
  if(day===colorDay)return
  colorDay=day;M.nit199=day===2?300:day===1?450:600
  const tint=linear11(day===2?'#2E6BFF':day===1?'#FFE2C4':'#FFF1D9')
  guides.material.color.copy(tint);motion.material.color.copy(tint)
  pins.material.color.copy(linear11(day===2?'#FFF7E8':'#FFF1CF'))
 }
 C.cineLight199(0)
 const signal=new T.Color()
 let last=-1
 C.cineStep199=t=>{
  if(last>=0&&t-last<.084)return
  last=t
  for(let k=0;k<wave.length;k++){
   const q=C._alarm199?1:.72+.26*Math.cos(k*.147-t*.52)
   motion.setColorAt(k,signal.setRGB(q,q,q))
  }
  motion.instanceColor.needsUpdate=true
 }
 passages(C,true)
 Object.assign(data,{mural:[34,46,3,11.4],stars:stars.length,counter,staffGap:57-55.7})
 layer('main')
}
// Metric, not pixel-based. Measure the nearest point between all queue
// corners/edges and the actual bench footprint after its clearance change.
function distQueue199([x,y,w,d,a],box){
 const {cos,sin,hypot,max,min}=Math
 const p=[[-1,-1],[1,-1],[1,1],[-1,1]], [l,b,r,t]=box
 let A=p.map(([i,j])=>[x+i*w*.5*cos(a)-j*d*.5*sin(a),y+i*w*.5*sin(a)+j*d*.5*cos(a)]),B=[[l,b],[r,b],[r,t],[l,t]]
 function test(P,Q){
  let best=Infinity
  for(const [x,y] of P)for(let i=0;i<4;i++){
   const [u,v]=Q[i],[m,n]=Q[(i+1)%4],dx=m-u,dy=n-v
   const f=max(0,min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)))
   best=min(best,hypot(x-u-dx*f,y-v-dy*f))
  }
  return best
 }
 return min(test(A,B),test(B,A))
}
function auditCine199(C){
 const d=C.cine199
 const adjacency=(k)=>{const q=C.doors.find(e=>e.id===k);return q&&[q.id,260+q.x,18-q.y,q.w,q.kind]}
 const doors=['H1-IN','H1-OUT','D10','H2-OUT','D12','EX1912','C14','C15','D18','C-ST']
 d.doors=doors.map(adjacency)
 d.counts={waiting:d.seats.length-2*d.tables.length,cafe:2*d.tables.length,tables:d.tables.length,kiosks:d.tills.length,counterStaff:d.staff.length,stars:d.stars}
 d.queueGaps=d.tills.flatMap(e=>[d.waiting,d.waitingWest].map(b=>distQueue199(e.area,b)))
 d.bankGap=d.waitingWest[0]-d.waiting[2]
 d.sideGaps1911=[]
 for(const [lo,hi,edge] of [d.end17,d.end17b])
  for(let a=lo+.18;a<hi-.15;a+=.1)if(C.nav.grid.clearance(a,edge)>.001)d.sideGaps1911.push([a,edge])
 for(let b=40.5;b<=43.5;b+=.1)if(C.nav.grid.clearance(59.36,b)>.001)d.sideGaps1911.push([59.36,b])
 d.separation=Math.min(...d.queueGaps)
 d.testLanes=[]
 for(const [room,x,y,u,v] of [['C2',47.95,13,47.95,37.45],['C3',22.5,37.45,48,37.45],['C4 W',51.33,12.6,51.33,23],['C4 E',54.03,12.6,54.03,21.6],['C5',48,39.5,58.22,39.5],['C17',21.45,12.6,21.45,55.5],['ESC-C',42.70,8.9,44.60,8.9]]){
  let k=[999,x,y]
  for(let i=0;i<=200;i++){const a=x+i*(u-x)/200,b=y+i*(v-y)/200,r=C.nav.grid.clearance(a,b);if(r<k[0])k=[r,a,b]}
  d.testLanes.push([room,...k])
 }
 d.failures=doors.filter(k=>!adjacency(k))
 const exits=C.doors.filter(q=>q.emergencyOnly&&q.h<.05)
 if(exits.length!==1||exits[0].id!=='EX1912'||exits[0].w!==1.2||
    exits[0].leaves.length!==2||exits[0].leaves.some(b=>b.width!==.6))d.failures.push('EX1912')
 if(d.separation<1.8)d.failures.push('C1 queue')
 if(d.testLanes.some(k=>k[1]<.32))d.failures.push('walking axis')
 if(C.doors.some(q=>['D14','D15','D16','D9a','D9b','D11a','D11b','H3-EX','H4E'].includes(q.id)))d.failures.push('redundant hall openings')
 if(d.sideGaps1911.length||d.bankGap<1.45)d.failures.push('C17 or seating aisle')
 if(d.counts.waiting!==28||d.waitTables.length!==3||d.popcorn.length!==2||d.lobbyDoors.length!==1||d.counts.cafe!==14||d.counts.kiosks!==6||d.counts.counterStaff!==2||d.stars!==120)d.failures.push('furniture')
 return d
}



// Three landing flights share one metric definition across level views.
// East rises from lobby, west returns, east finishes on the +7 public deck.
function cinemaStair1910(C,zone,arrival=false){
 const {box,bar,layer,text}=C
 const profile=arrival?[[49.6375,50.20,45.29,17,0],[48.321,45.29,47.65,9,17],[49.6375,47.65,43.95,14,26]]:
  [[49.6375,50.20,45.29,17,0],[48.321,45.29,47.95,9,17],[49.6375,47.95,43.95,14,26]]
 const runHeight=.175,half=.625,steel='#787C7D',wood='#805D40',edge='#5E5F5E',stone='#CFC2AA'
 layer(zone)
 const scope=C.groups[zone].children,prior=scope.length
 const record=C.stair1910={flights:[],origin:[47.60,51.05,0],top:[49.6375,43.95,7],rail:1.10,grip:.91,barRadius:.021,handRadius:.019}
 const rail=(x,y,z,u,v,h)=>{
  bar(x,y,z+1.10,u,v,h+1.10,.021,steel,7)
  bar(x,y,z+.91,u,v,h+.91,.019,wood,8)
  for(const e of [.32,.61])bar(x,y,z+e,u,v,h+e,.012,steel,6)
  const n=Math.ceil(Math.hypot(v-y,u-x)/.805)
  for(let i=0;i<=n;i++){
   const k=i/n,a=x+(u-x)*k,b=y+(v-y)*k,c=z+(h-z)*k
   bar(a,b,c-.014,a,b,c+1.10,.018,steel,6)
  }
 }
 for(const [idx,[x,y,to,n,base]] of profile.entries()){
  if(arrival&&idx<2)continue
  const dy=(to-y)/n,sign=Math.sign(dy)
  record.flights.push({x,y,to,n,width:2*half-.042,rise:n*runHeight,tread:Math.abs(dy),low:base*runHeight,top:(base+n)*runHeight})
  for(let i=0;i<n;i++){
   const z=(base+i+1)*runHeight,c=y+dy*(i+.5)
   box(x,c,z-.22,1.283,Math.abs(dy),.22,stone)
   box(x,y+dy*i+sign*.024,z+.0015,1.204,.035,.004,edge)
  }
  for(let s of (arrival?[-1,1]:[idx===1?1:-1]))rail(x+s*half,y,base*runHeight,x+s*half,to,(base+n)*runHeight)
 }
 const landing=(from,to,z)=>{
  box(48.97925,(from+to)/2,z-.19,2.5995,to-from,.19,stone)
  if(arrival)for(let x of [47.696,50.2625])rail(x,from,z,x,to,z)
  if(!arrival&&z<4)return
  const end=z<4?from:to;rail(47.696,end,z,50.2625,end,z)
 }
 if(!arrival)landing(44.035,45.29,17*runHeight)
 if(arrival)landing(47.65,48.95,26*runHeight);else landing(47.95,49.25,26*runHeight)
 if(!arrival){
  text('↑  3·4관',49.604,50.941,.009,1.01,.26,'U','#F3DEC1','#303743')
  // 1.64 m clear entrance depth. The first tread begins south of the opening.
  C.cine199.stair=record
  // In the low cut, show the arrival portion of the high deck only.
  // The full deck replaces it at the same elevation in the upper cut.
  layer('low')
  const top=box(49.6375,43.20,6.82,1.283,1.50,.18,stone)
  top.userData.cinemaStair1910=true
  layer(zone)
 }
 for(let i=prior;i<scope.length;i++)scope[i].userData.cinemaStair1910=true
}
