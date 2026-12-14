function buildEntry(C,street=false){
 const {box,wall,cyl,bar,glow,door,light,ao,art,sphere}=C
 C.layer('entry')
 const bronze='#8c6a43',buff='#cbab74',dark='#6e5233',ash='#392d28',lit=glow('#ffd8a5',1.25)
 const warm=[],night=[],shade=[],pads=[]
 const m=new T.MeshStandardMaterial({color:linear11('#e8c58f'),emissive:linear11('#f2c27e'),emissiveIntensity:.15,roughness:.32})
 const granite='#3c3a38'
 box(40,-15.25,-.22,20,6.5,.22,granite)
 box(40,-19.75,-.26,20,2.5,.11,'#343538')
 box(40,-18.48,-.15,20,.18,.153,'#827b72')
 for(let i=-9;i<10;i++)box(40+i,-15.25,.001,.012,6.45,.003,'#242426')
 for(let i=0;i<8;i++)box(40,-12.25-i*.8,.001,19.96,.012,.002,'#252627')
 box(40,-15.25,.006,.05,6.5,.004,'#b89b6a')
 box(40,-4,-.25,10,16,.25,'#d8c7a8')
 for(let i=-4;i<5;i++)box(40+i,-2,.001,.009,12,.003,'#af9779')
 for(let i=-7;i<5;i++)box(40,i,.002,10,.01,.002,'#af9779')
 box(40,-2,.004,.05,12,.005,'#b89b6a')
 for(let x of [35.05,44.95]){
  wall(x,-12,x,-8,0,3.45,'#5a3b26',.16)
  for(let j=0;j<22;j++)box(x+(x<40?.097:-.097),-8.1-j*.17,.08,.025,.014,3.26,'#2c1b18')
  for(let y of [-6.5,-3.5,-.5,2.5]){
   box(x,y,0,.1,2.98,2.82,'#5d5345')
   box(x+(x<40?.064:-.064),y,.12,.08,2.79,2.61,C.glass('#c1bdad',.64))
   for(let yy of [y-1.41,y+1.41])box(x,yy,0,.28,.055,2.95,bronze)
   let o=box(x+(x<40?.135:-.135),y,0,.04,2.76,2.85,'#4d4941')
   shade.push(o);o.userData.darkOnly=true
  }
  C.obstacle(x,-2,.24,12)
  box(x,-2,2.84,.32,12,.28,'#c3ac88')
  box(x,-2,.01,.32,12,.09,bronze)
 }
 for(let x of [31,35,39,41,45,49]){
  cyl(x,-20.8,-.15,.075,.9,dark,16);cyl(x,-20.8,.67,.077,.025,buff,16)
  cyl(x,-20.8,-.15,.116,.06,bronze,16);ao(x,-20.8,-.15,.54,.55)
 }
 // A parked black saloon under the drop-off. Cross-sections along x, wraparound glass.
 const black='#22232a',glass='#435461'
 const profile=[[-2.49,.31,.7,.67],[-2.3,.2,.84,.87],[-1.35,.2,.95,.94],[-.64,.2,1.42,.93],[.57,.2,1.43,.93],[1.5,.2,.95,.91],[2.25,.24,.83,.87],[2.47,.32,.7,.69]]
 const slice=([x,b,t,w])=>[[-w*.9,b],[-w,b+.26],[-w,.78],[-w*.79,t-.03],[-.5*w,t],[.5*w,t],[w*.79,t-.03],[w,.78],[w,b+.26],[w*.9,b]].map(([off,h])=>[x+44.6,h-.152,19.7+off])
 for(let j=1;j<profile.length;j++){
  let a=slice(profile[j-1]),b=slice(profile[j])
  for(let i=0;i<9;i++){
   let c=(j===3||j===5)&&i>=2&&i<=6||j===4&&[2,6].includes(i)?glass:black
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([a[i],a[i+1],b[i],b[i],a[i+1],b[i+1]].flat(),3));g.computeVertexNormals();C.add(new T.Mesh(g,C.mtl(c)))
  }
 }
 box(44.6,-19.7,.16,4.91,1.36,.41,black)
 for(let s of [-1,1]){
  box(44.6,-19.7+s*.926,.622,2.9,.019,.027,'#b6b2ab')
  for(let x of [43.03,46.09]){
   for(const [r,d,col] of [[.341,.24,'#161618'],[.235,.246,'#6d737b'],[.186,.25,'#323336'],[.078,.26,'#b4b6b7']]){
    let o=cyl(x,-19.7+s*.876,.19-d/2,r,d,col,20);o.rotation.x=Math.PI/2
   }
   for(let j=0;j<7;j++)bar(x,-19.7+s*1.006,.19,x+.206*Math.cos(j*.8976),-19.7+s*1.006,.19+.206*Math.sin(j*.8976),.015,'#b7b4b3')
  }
  box(42.13,-19.7+s*.55,.403,.062,.36,.106,lit)
  box(47.055,-19.7+s*.55,.403,.063,.37,.086,'#9c3427')
 }
 ao(44.6,-19.7,-.15,7.4,3.12,.9)
 // Fixed wall ends, poster light boxes. The full façade already exists in the exterior view.
 if(!street)for(let x of [32.5,47.5])box(x,-11.88,0,5,.24,4.78,'#d8cbb4')
 for(const [i,x] of [30.9,33.3,46.7,49.1].entries()){
  box(x,-12.081,.6,1.4,.15,2.1,bronze)
  box(x,-12.159,.646,1.302,.008,1.995,'#1f2a44')
  let o=art('hall'+(i+1)+'_poster.jpg',x,-12.168,1.65,1.3,1.95,'S')
  o.material=o.material.clone();o.userData.poster=true;pads.push(o)
  light(x,-12.36,0,1.85,.81,'#ffd7a4',.3)
 }
 for(let x of [35.3,44.7]){
  box(x,-12.03,0,.6,.43,4.6,m)
  for(let s of [-1,1])box(x+s*.29,-12.255,0,.018,.022,4.6,bronze)
  light(x,-12.24,.008,2.4,1.6,'#ffc36d',.52)
 }
 box(40,-12.03,4,8.8,.43,.6,m)
 box(40,-12.15,4.59,10,.26,.21,bronze)
 box(40,-11.88,4.8,10,.16,1.19,'#d8cbb4')
 box(40,-11.935,3.5,8.8,.12,.5,ash)
 box(40,-11.91,2.95,8.8,.12,.55,ash)
 for(let x of [37.69,42.31])box(x,-11.982,0,.36,.14,3.52,ash)
 box(40,-9.98,.008,9.4,2.5,.011,'#3b3733')
 for(let j=0;j<32;j++)box(40,-11.2+j*.077,.019,9.4,.012,.006,'#524940')
 for(let [id,x] of [['D2',36.6],['D3',43.4]]){
  door(id,x,-12,0,1.8,'S','auto')
  box(x,-11.995,2.6,1.86,.24,.34,bronze)
  for(let k of [-1,1])C.text(k<0?'◀':'▶',x+k*.45,-12.066,1.55,.13,.12,'S','#f5ebcd',null)
 }
 for(let [j,x] of [37.5,40,42.5].entries()){
  door('D4'+j,x,-8,0,2,'S','auto')
  for(let d of [-1.14,1.14])box(x+d,-8,0,.21,.09,2.6,'#63513d')
 }
 for(let x of [35.62,44.38])box(x,-8,0,1.18,.09,2.6,C.glass('#bed1d7',.35))
 box(40,-8,2.6,9.6,.23,.8,'#4a3322')
 art('로고_01_dark.png',40,-8.128,3,1.6,.64,'S')
 for(let [x,y] of [[36.6,-11.73],[43.4,-11.73],[37.5,-7.79],[40,-7.79],[42.5,-7.79]]){
  box(x,y,2.67,1.9,.25,.3,dark);box(x,y,2.659,1.79,.13,.012,'#241f1e')
  for(let j=-1;j<=1;j++)box(x,y+j*.043,2.65,1.72,.014,.015,buff)
  box(x,y,0,1.79,.012,2.64,C.glass('#ffb070',.04))
 }
 C.obstacle(40,-12,4.2,4.2)
 cyl(40,-12,3,2.1,.5,bronze,48)
 for(let z of [.018,2.98,3.44])cyl(40,-12,z,2.108,.037,buff,56)
 cyl(40,-12,0,.077,3,bronze,16)
 let rotating=[],revolving=new T.Group()
 revolving.position.set(40,0,12)
 const push=(o)=>{o.userData.articulated=true;rotating.push({o,x:o.position.x-40,z:o.position.z-12,a:o.rotation.y})}
 for(let j=0;j<4;j++){
  let a=j*Math.PI/2
  push(box(40+1.03*Math.cos(a),-12+1.03*Math.sin(a),0,2.06,.04,3,C.glass('#c7dce8',.32),a))
  for(let h of [.048,1.25,2.92])push(box(40+1.03*Math.cos(a),-12+1.03*Math.sin(a),h,2.06,.055,.053,bronze,a))
  push(cyl(40+2.05*Math.cos(a),-12+2.05*Math.sin(a),0,.036,3,dark))
 }
 for(let s of [-1,1])for(let i=-5;i<=5;i++){
  let a=i*.13+(s<0?Math.PI:0)
  box(40+2.1*Math.cos(a),-12+2.1*Math.sin(a),0,.274,.02,3,C.glass('#c9dfdf',.26),a+Math.PI/2)
 }
 C.hooks.push(dt=>{if(C.nav?.actors.some(p=>Math.hypot(p.x-40,p.y+12)<3.8)){let a=revolving.rotation.y+=dt*Math.PI/3;for(let {o,x,z,a:b} of rotating){o.position.x=40+x*Math.cos(a)+z*Math.sin(a);o.position.z=12-x*Math.sin(a)+z*Math.cos(a);o.rotation.y=a+b;o.updateMatrix();o.userData.rewrite?.()}}})
 // Bronze cantilever
 box(40,-14.25,4.8,20,4.5,.6,bronze)
 for(let h of [4.8,5.32])box(40,-16.52,h,20.03,.065,.064,dark)
 box(40,-16.535,5.36,20,.036,.022,buff)
 for(let i=0;i<20;i++)box(30.5+i,-16.503,4.87,.01,.01,.43,dark)
 for(let x of [30.5,36.8,43.2,49.5]){
  bar(x,-16.45,5.37,x,-11.8,8.5,.03,dark,10);cyl(x,-16.37,5.4,.083,.084,buff)
 }
 const lightMat=new T.MeshStandardMaterial({color:linear11('#c9a278'),emissive:linear11('#ffc98a'),emissiveIntensity:.1})
 box(40,-16.2,4.779,19.4,.063,.024,lightMat)
 for(let i=0;i<8;i++){
  let x=31.6+2.4*i;cyl(x,-14.56,4.76,.113,.045,lit);light(x,-14.56,.007,2.57,3.93,'#ffc588',.29)
 }
 for(let i=0;i<13;i++)box(31+i*1.5,-14.23,4.788,.011,4.39,.015,dark)
 let title=C.label('title',40,-16.05,5.91,9.38,1.12,'S',(g,w,h)=>{
  g.font='normal '+Math.round(h*1.11)+'px Georgia, serif';g.textBaseline='alphabetic'
  const chars=[..."AN'S CINEMA"]
  let widths=chars.map(s=>s===' '?h*.47:g.measureText(s).width)
  const space=w*.021,scale=(w*.98-space*(chars.length-1))/widths.reduce((a,b)=>a+b,0)
  let x=w*.01
  for(let [i,k] of chars.entries()){
   g.save();g.translate(x,0);g.scale(scale,1)
   g.fillStyle=i===2?'#ba9852':'#2b2a28';if(k==="'"){g.beginPath();g.moveTo(1,h*.15);g.lineTo(widths[i]*.85,h*.15);g.lineTo(widths[i]*.46,h*.43);g.lineTo(widths[i]*.22,h*.43);g.fill()}
   else g.fillText(k,0,h*.9);g.restore()
   x+=widths[i]*scale+space
  }
 })
 let halo=title.clone();halo.position.z-=.07;halo.scale.set(9.405,1.196,1)
 halo.material=title.material.clone();halo.material.color.setRGB(55,32,14);halo.userData.darkOnly=true;C.add(halo)
 for(let j=1;j<=3;j++){let copy=title.clone();copy.position.z-=j*.018;C.add(copy)}
 for(const [xx,yy] of [[35.4,-12.25],[44.6,-12.25]])light(xx,yy,0,3.1,3.3,'#f9cc86',.21)
 // Warm backlight is limited to the letters and the canopy, without a second wordmark.
 for(const [ox,oh] of [[.025,0],[-.025,0],[0,.021],[0,-.021]]){
  let rim=halo.clone();rim.position.x+=ox;rim.position.y+=oh;rim.userData.darkOnly=true;C.add(rim)
 }
 C.entryNight=n=>{
  C.night=n
  lightMat.emissiveIntensity=.1+.8*n;m.emissiveIntensity=.15+.30*n
  for(let o of pads)o.material.color.setScalar((o.material.map?1:.027)*(.93+.36*n))
 }
 C.entryNight(0)
 C.heating={vestibule:true,plaza:true}
 C.layer('entryLid')
 box(40,-10,3.4,9.62,4,.12,'#e6ded2');box(40,-2,5,10,12,.18,'#ded5c6')
 for(let i=-3;i<=3;i+=2)for(let y of [-10,-6,-3,0,3])cyl(40+i,y,y===-10?3.37:4.97,.083,.05,lit)
}
