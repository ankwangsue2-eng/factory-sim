function passages(C){
 const {layer,box,wall,cyl,bar,door,light,ao,text,art,glow}=C
 const gold='#b8923a',wood='#4a3020',navy='#1b2a4a',fabric='#2b2e3a',edge=glow('#ffca80',.6)
 let rng=1241
 const rand=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296)
 layer('main')
 // Slab with the true elliptical edge and through opening above the two escalators
 const arc=PLAN.boundary.slice(0,81),west=40-20*Math.sqrt(.99)
 const body=[[west,13],...arc.filter(([x,y])=>y<13),[80-west,13],[60,13],[50,13],[50,11],[22.5,11],[22.5,13]]
 shape11(C,[[35,4],[45,4],[45,PLAN.arc(45)],...arc.filter(([x])=>x>35&&x<45).reverse(),[35,PLAN.arc(35)]],[],0,.25,'#d9c7a7')
 shape11(C,body,[[27.5,36,7.6,10.2]],0,.36,'#d9c7a7')
 for(let i=1;i<arc.length;i++){
  let [x,y]=arc[i-1],[u,v]=arc[i],a=Math.atan2(v-y,u-x),l=Math.hypot(u-x,v-y)
  if(x>53.9&&x<58.5)continue
  if((x+u)/2>35&&(x+u)/2<45)continue
  box((x+u)/2,(y+v)/2,0,l+.01,.105,.48,'#e9dfcc',a)
  box((x+u)/2,(y+v)/2,.47,l+.005,.13,.035,gold,a)
 }
 // Cross joints stop at the opening, at the curve, and at the vestibule.
 function seam(x,y,u,v){
  box((x+u)/2,(y+v)/2,.001,Math.hypot(u-x,v-y),.009,.002,'#bfae90',Math.atan2(v-y,u-x))
 }
 for(let x=21.4;x<60;x+=1.2){
  let y=PLAN.arc(x),top=x>50?13:11;if(y>=top)continue
  if(x>27.5&&x<36){seam(x,y,x,7.6);seam(x,10.2,x,top)}else seam(x,y,x,top)
 }
 for(let y=4.4;y<13;y+=.6){
  let l=20*Math.sqrt(1-((14-y)/10)**2),x=y>11?50:40-l
  if(y>7.6&&y<10.2){seam(x,y,27.5,y);seam(36,y,40+l,y)}else seam(x,y,40+l,y)
 }
 const carpet=(x,r,y,t,h=0,alongY=true)=>{
  let w=r-x,d=t-y,c=(x+r)/2,b=(t+y)/2
  box(c,b,h-.25,w,d,.25,navy)
  for(let k of [-1,1]){
   let ax=alongY?c+k*(w*.5-.34):c,ay=alongY?b:b+k*(d*.5-.34)
   box(ax,ay,h+.004,alongY?.046:w,alongY?d:.046,.006,gold)
   box(ax+(alongY?k*.075:0),ay+(alongY?0:k*.075),h+.004,alongY?.012:w,alongY?d:.012,.006,'#765c35')
  }
 }
 function passageLid(group,x,r,y,t,h){
  layer(group+'Lid')
  box((x+r)/2,(y+t)/2,h,r-x,t-y,.09,'#151b2e')
  let positions=[],colors=[]
  for(let i=0;i<6*(r-x)*(t-y);i++){
   let a=x+rand()*(r-x),b=-y-rand()*(t-y),k=.25+rand()*.55
   positions.push(a-.017,h-.012,b,a,h-.012,b-.027,a+.017,h-.012,b)
   for(let j=0;j<3;j++)colors.push(k,.76*k,.49*k)
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  C.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
  layer(group)
 }
 carpet(22.5,46,11,13,0,false);carpet(46,50,13,36.4);carpet(22.5,50,36.4,38.5,0,false);carpet(46,50,38.5,40)
 passageLid('main',46,50,13,36.4,3.5)
 passageLid('main',22.5,50,36.4,38.5,3.5)
 for(let [y,t] of [[13,28.95],[31,32.42],[34.5,36.4]]){
  box(46.098,(y+t)/2,.085,.042,t-y,.035,edge)
  for(let b=y+.7;b<t;b+=2.4)light(46.23,b,0,1.4,2.85,'#f5b97f',.22)
 }
 for(let j=0;j<13;j++)light(23.4+2*j,36.68,0,2.7,1.9,'#ffcd8d',.21)
 box(36.2,36.52,.085,27.25,.04,.04,edge)
 box(25.75,40.25,-.27,6.5,3.5,.27,'#89857d')
 wall(22.5,38.5,25.2,38.5,0,2.8,fabric);wall(26.2,38.5,29,38.5,0,2.8,fabric)
 wall(22.5,38.5,22.5,42,0,2.8,wood)
 door('D18',25.7,38.5,0,1,'S','staff')
 box(25.7,38.5,2.31,1.02,.16,.5,fabric)
 for(let j=0;j<3;j++){
  box(23.55+1.78*j,41.23,0,1.47,1.1,1.35,'#646364')
  cyl(23.55+1.78*j,41.23,1.35,.38,.035,'#37393e',16)
  for(let s=0;s<5;s++)box(23.55+1.78*j,40.659,.54+s*.117,1.17,.041,.059,'#343539')
 }
 box(21.4,35.5,-.32,2.2,45,.32,'#aba593')
 box(36.25,59,-.32,27.5,2,.32,'#bdb5a4')
 box(21.4,61,-.32,2.2,6,.32,'#a49f93')
 door('D12',22.5,37.4,0,2,'E','fire').setOpen(1)
 door('D15',21.4,64,0,2,'S','fire')
 door('D16',21.4,13,0,2,'N','fire')
 for(let j=0;j<2;j++){
  let x=28+16*j,y=36.74
  box(x,y,0,.68,.38,.83,'#594431');box(x,y,.82,.72,.42,.09,'#a88451')
  for(let k of [-1,1])cyl(x+.16*k,y,.91,.104,.013,'#231f20')
  C.obstacle(x,y,.72,.42)
 }
 for(let [x,y,a] of [[46.28,28.55,1],[46.28,35.35,1],[23.1,38.19,0],[39.12,38.19,0]]){
  cyl(x,y,.02,.121,.52,'#ae4535');cyl(x,y,.18,.124,.14,'#eee9d8')
  cyl(x,y,.53,.048,.123,'#433832');box(x,y,.65,.19,.06,.036,'#3a3532')
  bar(x-.05,y,.61,x-.16,y,.25,.017,'#302626')
  ao(x,y,0,.52,.45)
 }
 for(let b of [14.5,35.9])text('↑',46.11,b,.75,.36,.12,'E','#008a48','#ffffff')
 text('→',35.75,36.51,.78,.36,.12,'N','#008a48','#ffffff')
 art('시간표_01.png',46.117,27.5,1.73,1.15,.647,'E')
 layer('low')
 carpet(40,46,42,58);passageLid('low',40,46,42,58,3.6)
 wall(40,58,46,58,0,2.8,fabric);art('시간표_01.png',40.113,51.9,1.73,1.15,.647,'E')
 box(40.12,47.53,.07,.043,10,.04,edge)
 layer('high')
 carpet(40,46,42,58,7);carpet(46,50,31,40,7)
 passageLid('high',40,46,42,58,9.6);passageLid('high',46,50,31,40,10)
 wall(40,58,46,58,7,2.6,fabric);wall(40,42,46,42,7,2.6,fabric)
 wall(46,31,50,31,7,3,wood);wall(46,31,46,40,7,2.8,wood)
 box(46.11,35.45,7.09,.052,8.9,.04,edge)
 box(40.11,50,7.09,.046,10.6,.04,edge)
 wall(50,13,50,36.4,0,3.24,fabric)
 bridges11(C)
 layer('main')
}
