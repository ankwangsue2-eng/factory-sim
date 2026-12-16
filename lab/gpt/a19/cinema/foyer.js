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
 // Two continuous through openings. The bronze sill overlaps the circular
 // edge only. Each landing panel includes the 30 cm reveal into the recess.
 const {axes,edge:e,center:Y,r}=GATE14,U=Y-e,V=Y+e,L=35,R=45,A=axes[0]+e,B=axes[1]-e
 if(!C.ground199){
 for(let x of axes){
  const panel=new T.Shape([[x-e,U],[x+e,U],[x+e,V],[x-e,V]].map(q=>new T.Vector2(...q)))
  panel.holes.push(new T.Path(GATE14.ring(x,Y).map(q=>new T.Vector2(...q))))
  const geometry=new T.ExtrudeGeometry(panel,{depth:.25,bevelEnabled:false})
  geometry.rotateX(-Math.PI/2);geometry.translate(0,-.25,0)
  const m=new T.Mesh(geometry,C.mtl('#d8c7a8'));m.name='Bore · EV-G';C.add(m)
 }
 function slab(x,y,u,v){
  box((x+u)/2,(y+v)/2,-.25,u-x,v-y,.25,'#d8c7a8')
  for(let i=36;i<45;i++)if(i>x&&i<u)box(i,(y+v)/2,.001,.009,v-y,.003,'#af9779')
  for(let j=-7;j<5;j++)if(j>=Math.max(y,-7)&&j<=v)box((x+u)/2,j,.002,u-x,.01,.002,'#af9779')
 }
 slab(L,-12,R,U);slab(A,U,B,V);slab(L,V,R,4)
 box(40,-2,.004,.05,12,.005,'#b89b6a')
 for(let x of [35.05,44.95]){
  wall(x,-12,x,-8,0,3.45,'#5a3b26',.16)
  for(let j=0;j<22;j++)box(x+(x<40?.097:-.097),-8.1-j*.17,.08,.025,.014,3.26,'#2c1b18')
  for(let y of [-6.5,-3.5,-.5]){
   box(x,y,0,.1,2.98,2.82,'#B6A994')
   box(x+(x<40?.064:-.064),y,.12,.08,2.79,2.61,C.glass('#D6CBB6',.55))
   for(let yy of [y-1.41,y+1.41])box(x,yy,0,.28,.055,2.95,bronze)
   let o=box(x+(x<40?.135:-.135),y,0,.04,2.76,2.85,'#4d4941')
   shade.push(o);o.userData.darkOnly=true
  }
  C.obstacle(x,-2,.24,12)
  // Keep the last shopfront return at its surveyed y = 1.6.
  const side=x<40?1:-1
  // R18 ② Return limestone to the cylinder. All dimensions in metres, mirrored about X=40.
  const axis=x<40?35.8:44.2,mirror=x<40?1:-1
  function jamb18(s,z,t,color,over=0){
   const lo=34.89-over,hi=35.21+over,t0=s<0?.95:4.45
   const p=[new T.Vector2(lo,t0)]
   if(s<0){
    p.push(new T.Vector2(hi-.06,t0))
    for(let i=1;i<=5;i++){let a=i*Math.PI/10;p.push(new T.Vector2(hi-.06+.06*Math.sin(a),t0+.06-.06*Math.cos(a)))}
   }else p.push(new T.Vector2(hi,t0))
   const r=1.124
   for(let i=0;i<=28;i++){
    let a=hi-(hi-lo)*i/28,d=Y+s*Math.sqrt(r*r-(a-35.8)**2)
    if(i===0||i===28)d+=s*.012
    p.push(new T.Vector2(a,d))
   }
   for(let q of p)q.x=axis+mirror*(q.x-35.8)
   const g=new T.ExtrudeGeometry(new T.Shape(p),{depth:t,curveSegments:8,bevelEnabled:false,steps:1})
   g.rotateX(-Math.PI/2);g.translate(0,z,0)
   const m=new T.Mesh(g,C.mtl(color));m.name='Limestone reveal 1F';C.add(m)
  }
  for(const s of [-1,1]){
   let bottom=0
   for(const [top,color,over] of [[.09,'#8C6A43',.004],[.746,'#D8CBB4',0],[.754,'#C8BBA3',0],[1.496,'#D8CBB4',0],[1.504,'#C8BBA3',0],[2.84,'#D8CBB4',0],[3.12,'#C3AC88',.009],[3.60,'#D8CBB4',0]]){
    jamb18(s,bottom,top-bottom,color,over);bottom=top
   }
   // Narrow engraved return along the side. The clear part of the car stays open.
   const ey=Y+s*Math.sqrt(1.124**2-.59**2)
   box(x+side*.162,ey+s*.037,.09,.009,.014,2.75,'#B89B6A')
  }
  cyl(x,4.409,0,.126,3.6,'#D8CBB4',18)
  box(x,-3.525,2.84,.32,8.95,.28,'#c3ac88')
  box(x,-3.525,.01,.32,8.95,.08,bronze)
  box(x+side*.002,2.7,3.60,.10,3.5,1.40,'#d8cbb4')

 }
 }else{
  for(const x of [35.05,44.95]){
    wall(x,-12,x,-8,0,3.40,'#5B4636',.16)
    for(let j=0;j<22;j++)box(x+(x<40?.097:-.097),-8.1-j*.17,.08,.025,.014,3.26,'#332619')
  }
  box(40,-10,-.21,10,4,.21,'#E8E3DA')
 }
 if(street)glazedLifts14(C,'entry',0)

 // Original showrooms remain visible on either side of the 10 m entrance.
 for(let x of [35.30,44.70]){
  box(x,-11.99,0,.6,.28,4.58,bronze)
  for(let side of [-1,1])box(x+side*.284,-12.144,0,.021,.022,4.58,buff)
 }
 box(40,-11.93,3.53,8.8,.14,1.07,ash)
 box(40,-11.93,4.60,10,.14,1.4,'#D8CBB4')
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
 cyl(40,-12,3,2.1,.5,ash,48)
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
 // The logo follows the revolving cap. Its alpha is sampled from the supplied artwork.
 const img=new Image(), cap=new T.CylinderGeometry(2.113,2.113,.34,64,1,true,-.756,1.512)
 const mat=new T.MeshStandardMaterial({color:linear11('#8C6A43'),roughness:.4,metalness:.85,emissive:linear11('#FFC98A'),emissiveIntensity:.36,alphaTest:.38})
 const letters=new T.Mesh(cap,mat);letters.position.set(40,3.228,12);C.add(letters,true)
 C.pending.push(new Promise((resolve,reject)=>{
  img.onload=()=>{
   let b=document.createElement('canvas');b.width=1536;b.height=164;let ctx=b.getContext('2d')
   // Artwork has generous margins. Preserve the letter aspect, including the foil apostrophe.
   ctx.drawImage(img,img.width*.089,img.height*.395,img.width*.823,img.height*.21,0,0,b.width,b.height)
   let map=ctx.getImageData(0,0,b.width,b.height)
   for(let i=0;i<map.data.length;i+=4){
    let a=Math.max(0,Math.min(255,(232-map.data[i+2])*2.4))
    map.data[i]=map.data[i+1]=map.data[i+2]=a
   }
   ctx.putImageData(map,0,0);mat.alphaMap=new T.CanvasTexture(b);mat.alphaMap.anisotropy=4;mat.needsUpdate=true;resolve()
  }
  img.onerror=reject;img.src=cinemaAssets['logo_1.jpg']
 }))
 for(let x of [36.6,43.4]){
  cyl(x,-12.15,4.412,.096,.042,lit)
  light(x,-12.29,.01,2.46,2.06,'#FFC98A',.37)
 }
 C.stats.entryLogo='logo_1.jpg'
 C.entryNight=n=>{C.night=n;mat.emissiveIntensity=.36+.35*n}
 C.entryNight(0)
 C.heating={vestibule:true,plaza:true}
 C.layer('entryLid')
 box(40,-10,3.4,9.62,4,.12,'#e6ded2');if(!C.ground199)box(40,-2,5,10,12,.18,'#ded5c6')
 for(let i=-3;i<=3;i+=2)for(let y of (C.ground199?[-10]:[-10,-6,-3,0,3]))if(y!==3||Math.abs(i)===1)cyl(40+i,y,y===-10?3.37:4.97,.083,.05,lit)
}
