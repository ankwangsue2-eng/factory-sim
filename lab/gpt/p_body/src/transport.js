// Three uniforms in the transport & facilities department. All small props are
// real meshes in the rig's millimetre space. The key and signal wand stay in hand.
;(()=>{
 const silver=mat(0xbfbab4,.42,.53), steel=mat(0x797773,.47,.60), char=mat(0x242224,.64),edge=mat(0x19181d,.78),gold=mat(0xdeb579,.5,.22), ivory=mat(0xfff7e9,.86)
 const logoTint='#efd49e'
 const palm=(dir,inward)=>{
  const y=vec(dir).clone().normalize().negate(),x=y.clone().cross(vec(inward)).normalize().negate()
  return basis(x,y,x.clone().cross(y))
 }
 function patch(c,parent,m,x,y,z,w,h,d,r=2){
  if(c.lod)return cube(parent,m,x,y,z,w,h,d)
  const shape=new T.Shape(),a=w/2,b=h/2,k=min(a*.94,b*.94,r)
  shape.moveTo(-a+k,-b);shape.lineTo(a-k,-b);shape.quadraticCurveTo(a,-b,a,-b+k)
  shape.lineTo(a,b-k);shape.quadraticCurveTo(a,b,a-k,b);shape.lineTo(-a+k,b);shape.quadraticCurveTo(-a,b,-a,b-k)
  shape.lineTo(-a,-b+k);shape.quadraticCurveTo(-a,-b,-a+k,-b)
  let geom=new T.ExtrudeGeometry(shape,{depth:d,curveSegments:2,bevelEnabled:false})
  geom.translate(0,0,-.5*d)
  return place(add(parent,geom,m),[x,y,z])
 }
 function ring(p,m,x,y,z,r,t=1,n=14){return place(add(p,new T.TorusGeometry(r,t,4,n),m),[x,y,z])}
 function logo(parent,x,y,z,w,h,bold=false){
  const t=textTex("AN’S",288,96,(bold?'bold 82px Arial':'82px Georgia')+',serif',logoTint)
  let m=mat(0xffffff,.75,.07,{map:t,alphaTest:.35,side:T.DoubleSide})
  return plane(parent,m,x,y,z,w,h)
 }
 // Small wardrobe panels follow the chest radius supplied by the shared body.
 function detail(c){
  const p=c.upper,P=c.P,hq=c.lod===0,mid=c.lod===1
  const slab=(m,rows,off=3,s=1,n=6,belly=0)=>{
   if(hq){
    const dense=[]
    for(let i=0;i<rows.length-1;i++){
     const A=rows[i],B=rows[i+1],slices=Math.max(1,Math.ceil(abs(B[0]-A[0])/15))
     for(let k=0;k<slices;k++)dense.push(Array.from({length:6},(_,f)=>mix(A[f]||0,B[f]||0,k/slices)))
    }
    rows=[...dense,rows.at(-1)]
   }
   const o=grid(p,m,hq?n:mid?Math.ceil(n*.5):2,rows.length-1,(u,v,i)=>{
    let [y,lo,hi,d=0,e=0,tilt=0]=rows[i]
    return P(s*mix(lo,hi,u),y+tilt*u,off+mix(d,e,u)+sin(u*PI)*belly).toArray()
   },false,s<0)
   o.material.side=T.DoubleSide;return o
  }
  const seam=(m,rows,r=1,d=6,s=1,n=8)=>{
   if(c.lod>1)return
   if(hq){
    const dense=[]
    for(let i=0;i<rows.length-1;i++){
     const A=rows[i],B=rows[i+1],slices=Math.max(1,Math.ceil(abs(B[1]-A[1])/28))
     for(let k=0;k<slices;k++)dense.push(Array.from({length:3},(_,f)=>mix(A[f]||0,B[f]||0,k/slices)))
    }
    rows=[...dense,rows.at(-1)];n=Math.max(n,rows.length-1)
   }
   return rope(p,m,rows.map(([x,y,z=0])=>P(s*x,y,d+z)),r,hq?n:Math.ceil(n/2),hq?4:3)
  }
  function pin(x,y,d=10){
   const q=place(group(p,'chest fitting'),P(x,y,d)),dx=P(x+1,y).z-P(x,y).z,dy=P(x,y+1).z-P(x,y).z
   q.rotation.set(Math.atan(dy),-Math.atan(dx),0,'YXZ')
   return q
  }
  function badge(x,y,tall=true){
   const tag=pin(x,y,hq?9.5:12),w=tall?67:60,h=tall?42:18
   patch(c,tag,char,0,0,-4,w+3,h+3,9,4)
   patch(c,tag,silver,0,0,1.5,w,h,4,3)
   if(c.lod>1)return
   const shine=texture(128,64,(ctx,w,h)=>{
    let g=ctx.createLinearGradient(10,0,100,68)
    for(let [k,color]of [[0,'#cec7bd'],[.32,'#ede7db'],[.34,'#fcfaf6'],[.56,'#fdfaf4'],[.58,'#e4ded5'],[1,'#aaa8a7']])g.addColorStop(k,color)
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
   })
   plane(tag,mat(0xffffff,.44,.07,{map:shine}),0,tall?-2:0,3.8,w-6,h-(tall?11:4))
   if(!tall)return
   patch(c,tag,char,0,h/2+14,-2,12,39,9,2)
   patch(c,tag,silver,0,h/2+14,3,9,35,2,1)
   sphere(tag,steel,0,h/2+9,4,2,2,1.5,7,4)
  }
  function radio(x,y,angle){
   const q=pin(x,y,hq?15:17)
   q.rotateZ(angle)
   patch(c,q,edge,0,-3,-4,45,79,24,6)
   patch(c,q,mat(0x414143,.56),0,0,9,40,69,7,5)
   if(c.lod<2){
    cylinder(q,edge,-12,65,-4,2.4,3.9,67,8)
    sphere(q,char,-12,98,-4,2.4,2.6,2.4,6,4)
    for(let j of [2,13])cylinder(q,steel,j,39,-4,3.5,4,10,8)
    patch(c,q,char,0,24,13,30,14,2,3)
    patch(c,q,mat(0x9fa896,.39),0,24,14.8,25,10,2,1)
    for(let i=0;i<4;i++)patch(c,q,edge,0,13-4*i,13,28,2,2,.75)
    for(let s of [-1,1])patch(c,q,steel,s*10,-7,13,6,4,3,1)
    patch(c,q,char,-23,10,0,4,17,9,2)
   }
   return q
  }
  return {slab,seam,pin,badge,radio}
 }
 function collar(c,m,rise,front){
  // Turned collar wraps round the nape, exposing the shirt at the front.
  const p=c.upper
  const cloth=grid(p,m,[28,14,7][c.lod],4,(u,v,i)=>{
   let a=front+u*(tau-2*front),k=cos(a),outer=[48,54,57,64,77][i],d=[rise-6,rise,rise-3,495,470][i]
   return [sin(a)*outer,d+smooth(.07,.85,k)*[-12,-14,-14,-6,0][i],-5+k*(outer+4)]
  })
  cloth.material.side=T.DoubleSide
  if(!c.lod)darkOutline(cloth,1.1,0x302829)
 }
 function belt(c,mid,front,back,half,h,m,thick=3){
  const rows=[[-h*.5,half,front,back],[-h*.5+thick,half+2,front+2,back-2],[h*.5-thick,half+2,front+2,back-2],[h*.5,half,front,back]]
  const band=loft(c.upper,m,c.lod?sample(rows,3):rows,[40,18,10][c.lod],(q,a)=>{q[2]=mix(back,front,.5+.5*Math.sign(cos(a))*abs(cos(a))**.70)},0,mid)
  if(!c.lod)darkOutline(band,1.25,0x251d18)
  return band
 }
 // Read the finished garment surface so back details track every dart and taper.
 function backTape(c,mesh,m,mid,h,a=.245,b=.755,off=3,bow=0){
  const p=mesh.geometry.attributes.position
  let n=1
  while(n<p.count&&abs(p.getY(n)-p.getY(0))<.1)n++
  const rows=p.count/n
  let tape=grid(c.upper,m,c.lod?12:28,2,(u,v)=>{
   const t=mix(a,b,u),q=t*n,j=Math.floor(q),u0=q-j
   let y=mid+h*(.5-v)+bow*sin(PI*u),i=1
   while(i<rows-1&&p.getY(i*n)>y)i++
   const l=n*(i-1),r=n*i,w=sat((p.getY(l)-y)/max(.01,p.getY(l)-p.getY(r)))
   const point=k=>V().fromBufferAttribute(p,k+j).lerp(V().fromBufferAttribute(p,k+j+1),u0)
   return point(l).lerp(point(r),w).add(V(sin(t*tau)*off,0,cos(t*tau)*off)).toArray()
  })
  tape.material.side=T.DoubleSide
 }
 function valet(c){
  if(!c.lod)cutOuterwear(c)
  const vest=c.tunic(this.coat,{hem:-8,fit:.72})
  const {lod,upper:p,P}=c,hq=lod===0,{slab,seam,pin,badge}=detail(c)
  const fabric=mat(0x444347),dark=mat(0x29262b),trim=mat(0x938578),brown=mat(0x77533d,.67),silk=mat(0x61402e,.63)
  // Broad cream shirt and folded collar. Its placket vanishes under the tie knot.
  collar(c,ivory,hq?502:514,hq?.29:.52)
  const bib=[[493,-44,44],[478,-59,59],[460,-57,57],[425,-49,49],[395,-40,40],[353,-22,22],[313,-1,1]]
  slab(ivory,bib,5,1,10,1.8)
  if(hq)slab(mat(c.head.userData.faceTraits.skin),[[510,-24,24,-8,-8],[490,-21,21],[474,-11,11],[465,-1,1]],8,1,8)
  slab(silk,[[468,-5,5],[445,-10,10],[420,-11,11],[399,-18,18],[366,-22,22],[352,-21,21],[314,-.4,.4]],10,1,6,5)
  slab(brown,[[464,-13,13],[451,-19,19],[426,-9,9]],15,1,6,5)
  for(const s of [-1,1]){
   const shirt=hq?[[501,33,42,0,0,-5],[485,21,55],[464,4,55],[454,13,51],[427,39,40]]:[[505,38,44,0,0,-4],[481,20,57],[464,5,57],[454,14,54],[427,40,41]]
   slab(ivory,shirt,10,s,5,2)
   seam(trim,[[39,505],[23,483],[3,465],[15,453],[40,427],[56,474]],.95,11,s,12)
   seam(edge,[[56,482],[58,457],[47,418],[33,379],[21,352],[0,312]],1.65,7,s,12)
   seam(edge,[[14,462],[19,452],[9,427],[18,393],[22,357],[0,314]],1.12,16,s,10)
   if(lod<2){
    seam(dark,[[94,276],[85,207],[84,143],[92,57]],1,3,s,14)
    slab(dark,[[142,59,116,0,0,14],[125,59,116,0,0,14]],5,s,5)
    slab(fabric,[[140,61,115,0,0,14],[127,61,115,0,0,14]],6,s,5)
   }
  }
  seam(edge,[[0,315],[-11,295],[-11,172],[-11,79],[-10,50],[0,36]],1.8,4,1,14)
  if(lod<2)for(let y of (hq?[276,218,159,100,43]:[280,234,188,142,96,50])){
   const q=P(1,y,6)
   seam(edge,[[0,y],[13,y]],1.35,5,1,2)
   sphere(p,char,q.x,q.y,q.z,6.4,6.4,3.6,10,5)
   if(hq)ring(p,fabric,q.x,q.y,q.z+2.9,4.4,.85,10)
  }
  const br=pin(83,352,9);if(lod<2)logo(br,0,0,0,67,22)
  badge(-85,352,false)
  // Tailoring and a key wallet on the right hip.
  belt(c,5,hq?125:128,hq?-114:-117,hq?155:157,31,char)
  if(lod<2){
   let pouch=place(group(p,'key wallet'),[-158,-46,4])
   pouch.rotation.set(0,-1.32,-.08,'YXZ')
   patch(c,pouch,char,0,0,0,62,88,28,8)
   patch(c,pouch,mat(0x433932,.60),0,3,14,54,74,4,5)
   patch(c,pouch,char,0,24,18,57,34,4,6)
   ring(pouch,steel,0,55,1,10,2)
   cube(pouch,char,0,67,1,13,19,4)
   sphere(pouch,silver,0,16,22,3.6,3.6,1.4,8,5)
   backTape(c,vest,dark,118,24,.307,.693,4,-4)
   backTape(c,vest,fabric,118,20,.307,.693,5,-4)
   backTape(c,vest,dark,274,397,.499,.501,3)
   cube(p,steel,0,114,-90,21,17,5);cube(p,dark,0,114,-94,14,11,3)
  }
  const key=place(group(c.hands[-1],'car key'),[2,-58,-19])
  key.rotation.z=-.26
  patch(c,key,silver,0,0,0,33,66,14,11)
  patch(c,key,edge,0,0,-4,30,62,11,10)
  if(lod<2){
   for(let i=0;i<3;i++){
    patch(c,key,mat(i===2?0x674039:0x45464a,.56),0,12-i*13,-10,23,10,2,3)
    cube(key,silver,0,12-i*13,-11.2,7,2,1)
   }
   ring(key,silver,0,39,0,11,1.65)
  }
  return f=>{
   const {u,k}=f, nod=f.active?smooth(.17,.35,u)*(1-smooth(.49,.64,u)):0
   f.lean(.068*nod);f.nod(.12*nod-.02*k)
   const out=palm([.13,-.10,1],[0,1,0]), idle=palm([.92,-.43,.37],[0,.70,-.68])
   f.arm(-1,[-63+5*k,852+155*k+13*sin(PI*k),175+214*k],idle.slerp(out,k),.16,1,[-.33,-1,-.40])
   const cover=palm([-.92,-.46,.23],[0,-.76,-.74]),support=palm([-.79,.03,.67],[-.11,1,0])
   f.arm(1,[68-51*k,869+100*k,208+75*k+30*sin(PI*k)],cover.slerp(support,k),.18,1,[.41,-1,-.53])
  }
 }

 function workJacket(c,r,park){
  if(!c.lod)cutOuterwear(c)
  const jacket=c.tunic(r.coat,{hem:park?-104:-66,fit:park?.03:.12})
  const {lod,upper:p,P}=c,{slab,seam,pin,badge,radio}=detail(c)
  const cloth=mat(park?0x4a4a51:0x735640,.91),shadow=mat(park?0x24232a:0x3b291f),lip=mat(park?0x58585d:0x876950)
  const zip=mat(park?0x35353a:0x886a50,.66,.17)
  collar(c,cloth,park?530:517,.47)
  slab(park?mat(0x5c5c63):mat(0x333235),[[495,-43,43],[474,-53,53],[438,-38,38],[403,-18,18],[384,-5,4]],6,1,8,2)
  if(park){
   slab(mat(!lod?c.head.userData.faceTraits.skin:0xe5b694),!lod?[[501,-28,28,-2,-2],[483,-24,24],[455,-11,11],[441,-1,1]]:[[495,-34,34],[481,-29,29],[459,-13,13],[437,-.8,.8]],10,1,6)
   seam(char,[[0,438],[-4,417],[-3,391]],1.25,12)
   if(lod<2)sphere(p,edge,0,420,P(0,420).z+13,3,3,2,8,5)
  }
  for(let s of [-1,1]){
   const fold=park?[[507,43,53],[486,43,75],[465,32,81],[446,21,84],[421,12,42],[390,0,8]]:[[502,45,51],[487,39,66],[463,30,75],[455,36,78],[448,60,79],[443,77,79]]
   slab(cloth,fold,12,s,6,3)
   if(park){
    slab(mat(0x57565b,.86),[[503,45,49],[482,19,47],[459,13,44],[442,20,36],[428,32,33]],11,s,4)
    seam(shadow,[[45,506],[24,484],[10,457],[24,443],[31,426]],1.05,15,s)
    seam(shadow,[[54,512],[76,486],[84,446],[42,421],[5,390]],2,15,s)
    slab(cloth,[[462,60,108],[447,93,139],[440,122,142]],6,s,5)
    seam(shadow,[[59,461],[82,454],[127,440],[142,436]],1.75,9,s)
    let btn=P(82*s,454,13)
    if(lod<2)sphere(p,steel,btn.x,btn.y,btn.z,5,4,2,7,5)
    // Reflective shoulder tape is continuous over the chest and around the back.
    slab(mat(0xc2c3c4,.50,.12),[[351,16,143,0,0,-6],[332,16,141,0,0,-6]],5,s,12)
    if(lod<2&&s===1)backTape(c,jacket,mat(0xbabbbd,.53,.12),337,19,.237,.763,4,6)
   }else{
    seam(shadow,[[46,500],[28,465],[39,459],[57,451],[79,442],[71,471],[54,503]],1.7,15,s,10)
    seam(shadow,[[49,501],[34,466],[11,419],[4,398]],2.5,10,s)
    seam(zip,[[49,496],[34,465],[11,419],[4,398]],1.3,13,s)
    seam(gold,[[78,466],[107,454],[135,439],[144,429]],1.7,5,s,10)
    seam(shadow,[[8,351],[50,353],[95,353],[136,351]],1.2,5,s,10)
    seam(lip,[[8,354],[50,356],[95,356],[136,354]],1.1,5,s,10)
   }
   if(lod<2){
    const H=park?162:188,L=park?45:87
    slab(shadow,[[H,91,105,0,0,5],[L,119,133,0,0,6]],5,s,4)
    slab(cloth,[[H-1.8,92,104,0,0,5],[L+1.6,120,132,0,0,6]],7,s,4)
    seam(shadow,[[139,390],[141,342],[133,295],[126,253]],1.1,5,s)
   }
  }
  if(lod<2){
   backTape(c,jacket,shadow,392,2.2,.26,.74,3,-9)
   backTape(c,jacket,park?lip:gold,396,park?1.5:3,.26,.74,3.6,-9)
   backTape(c,jacket,shadow,park?-82:-42,2.4,.238,.762,4,-3)
   if(c.biceps&&c.biceps[1]){
    const sleeve=place(group(c.biceps[1],'sleeve pocket'),[38,-78,1])
    sleeve.rotation.set(.025,PI*.5,-.03)
    patch(c,sleeve,shadow,0,0,0,43,63,4,3)
    patch(c,sleeve,cloth,0,0,2,40,60,4,2)
    cube(sleeve,lip,0,22,4,40,2,2)
   }
  }
  const bottom=park?-104:-66
  if(park){
   slab(shadow,[[398,-5,12],[360,-19,20],[26,-20,20],[bottom,-20,20]],8,1,5)
   slab(cloth,[[398,-5,12],[360,-15,18],[26,-17,18],[bottom,-17,18]],9,1,5)
   seam(char,[[-15,463],[-8,437],[-4,414],[-9,391],[-15,358],[-18,233],[-18,48],[-18,bottom]],1.9,14,1,18)
   seam(shadow,[[21,367],[21,249],[21,55],[21,bottom]],.94,11)
   if(lod===0){
    for(let q of [P(62,449,17),P(28,418,14),P(-6,bottom+16,13)])sphere(p,steel,q.x,q.y,q.z,4.3,4.3,2.4,9,6)
    seam(ink,[[39,325],[39,269],[39,218]],4.4,6)
    seam(zip,[[39,325],[39,269],[39,218]],2.8,8)
    patch(c,pin(39,308,10),steel,0,0,0,5,19,4,2)
   }
   badge(-86,296)
   radio(111,428,-.22)
  }else{
   slab(shadow,[[396,-3.9,3.9],[349,-5,5],[224,-5,5],[34,-5,5],[bottom,-5,5]],5,1,4)
   slab(zip,[[397,-2.8,2.8],[350,-2.8,2.8],[305,-2.8,2.8],[241,-2.8,2.8],[175,-2.8,2.8],[116,-2.8,2.8],[45,-2.8,2.8],[0,-2.8,2.8],[bottom,-2.8,2.8]],7,1,2)
   if(lod<2){
    const pull=pin(0,375,12)
    ring(pull,steel,0,7,1,5,1.3)
    patch(c,pull,silver,0,-3,1,6,19,3)
    slab(cloth,[[350,42,126],[333,42,126]],6,1,8)
    seam(shadow,[[42,334],[78,334],[126,333]],1.5,8)
    seam(shadow,[[46,332],[46,264],[53,247],[102,247],[117,252]],.7,4,1,14)
    logo(pin(93,366,9),0,0,0,56,20)
   }
   badge(-73,307)
   radio(51,309,-.12)
  }
  if(!lod)for(const s of [-1,1])seam(shadow,[[16,bottom+20],[80,bottom+24],[126,bottom+24],[146,bottom+26]],1.25,4,s)
 }
 function fieldCap(c){
  const {lod}=c,g=place(group(c.head,'parking cap'),[0,0,-4])
  const charcoal=mat(0x404047),peak=mat(0x3e3d43),line=mat(0x26262b)
  const rows=[[-184,7,8,-9],[-181,30,39,-38],[-173,55,71,-66],[-159,70,96,-83],[-147,78,109,-91],[-122,84,114,-96],[-101,86,114,-98],[-91,87,113,-98],[-88,86,110,-96],[-80,86,110,-96]]
  const crown=loft(g,charcoal,lod===0?rows:sample(rows,lod===1?2:3),[36,16,9][lod],(q,a,i,y,x,z)=>{
   q[1]+=(12-30*max(0,-cos(a))**2)*smooth(-147,-88,y)
   q[5]=.89+.09*cos(6*a)
  },0,0)
  const brim=grid(g,peak,[28,14,7][lod],lod===0?5:2,(u,v)=>{
   const a=(u-.5)*2.59,k=cos(a),x=(79+v*11)*sin(a)
   return [x,97-5*sin(a)**2-v*12*k,-3+(108+v*85)*k]
  })
  grid(g,line,[28,14,7][lod],2,(u,v)=>{
   const a=(u-.5)*2.59
   return [(79+4*v)*sin(a),97-5*sin(a)**2+22*v,-3+(108-13*v)*cos(a)]
  })
  brim.material.side=T.DoubleSide
  if(!lod){darkOutline(crown,1.45,0x201f21);darkOutline(brim,1,0x29272b)}
  if(lod<2){
   sphere(g,line,0,185,0,8,4,8,10,5)
   let trim=[]
   for(let i=0;i<=18;i++){let a=(i/18-.5)*2.59;trim.push([90*sin(a),97-5*sin(a)**2-12*cos(a),-3+193*cos(a)])}
   rope(g,line,trim,1.6,lod?10:20,4)
   for(let i of [-5,-3,-1,1,3,5]){
    const a=PI*i/6,co=cos(a)
    rope(g,line,rows.slice(0,-1).map(([y,r,f,b])=>[sin(a)*(r+1),-y+(12-30*max(0,-co)**2)*smooth(-147,-88,y),mix(b,f,.5+.5*co)+co]),.88,lod?6:10,3)
   }
   const mark=logo(g,0,132,114,63,23,true)
   mark.rotation.x=-.06
  }
 }
 function signalWand(c){
  const baton=place(group(c.hands[-1],'red signal wand'),[0,-55,-37])
  baton.rotation.z=-PI/2
  const lod=c.lod,N=[20,10,6][lod]
  const red=mat(0xff5542,.33,.07,{emissive:0xed2a1c,emissiveIntensity:.57}),tip=mat(0xd32821,.4,.14)
  cylinder(baton,char,0,0,0,20,21,140,N)
  cylinder(baton,red,0,209,0,17,18,255,N)
  cylinder(baton,tip,0,338,0,17,17,5,N)
  cylinder(baton,steel,0,76,0,20,23,16,N)
  if(lod<2){
   for(let y of [-63,-54,45,55,66,86])cylinder(baton,y===86?tip:edge,0,y,0,y===86?18.3:22.2,y===86?18.3:22.2,4,N)
   const m=unlit(0xffc09d,{transparent:true,opacity:.66,depthWrite:false})
   cylinder(baton,m,11,209,13,1.9,2,249,5)
   cylinder(baton,m,-10,209,-14,1.65,1.9,249,5)
   // Camera-facing halo depends on view direction instead of a flat billboard.
   const glow=new T.ShaderMaterial({transparent:true,side:T.FrontSide,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying vec3 viewN;varying float v;void main(){viewN=normalMatrix*normal;v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec3 viewN;varying float v;void main(){float a=abs(normalize(viewN).z);gl_FragColor=vec4(1.,.09,.03,.29*pow(a,3.)*smoothstep(.0,.1,min(v,1.-v)));}'})
   const halo=cylinder(baton,glow,0,209,0,35,35,277,N)
   halo.castShadow=halo.receiveShadow=false
  }
  return baton
 }
 function parking(c){
  workJacket(c,this,true)
  fieldCap(c);signalWand(c)
  return f=>{
   const {k,u}=f,phase=(u-.12)*tau*2.10,beat=sin(phase),turn=-.42+.76*beat
   f.lean(.015*k,-.075*k,-.018*k)
   f.nod(-.04*k,(-.16+.105*beat)*k)
   // The wand follows local +X through the grip. Build the forearm frame from
   // the baton axis and the desired wrist direction to avoid axial flipping.
   const rotate=(x,up)=>{
    x.normalize();let z=x.clone().cross(up).normalize();return basis(x,z.clone().cross(x),z)
   }
   let a=rotate(V(-.38,-.5,.80),V(.13,1,-.14))
   let b=rotate(V(sin(turn),cos(turn),.43),V(.19,.18,-1))
   f.arm(-1,[-211+(-82+45*beat)*k,761+(360+57*beat)*k,72+(182+26*cos(phase))*k],a.slerp(b,k),1,1,[-.59,-1,-.46])
  }
 }

 function workGloves(c){
  const lod=c.lod
  const yellow=mat(0xd1983c,.79),palmcoat=mat(0x4b4641,.94),seam=mat(0x855224,.8)
  const g=place(group(c.hands[-1],'leather work gloves'),[0,-25,-38])
  // Counter-rotate through the grip so the pair hangs with the fingers down.
  g.rotation.y=PI*.5
  sphere(g,palmcoat,0,-25,1,26,29,32,lod?8:12,lod?4:7)
  for(let j=0;j<(lod?1:2);j++){
   const q=place(group(g,'glove'),[j*14,0,-j*27])
   q.rotation.set(.07*j,-.18,j*.13-.09)
   let cuff=loft(q,palmcoat,[[0,28,16,-14],[27,30,16,-15],[42,27,15,-15]],[14,8,5][lod],null,0,0)
   let pad=loft(q,yellow,[[39,27,14,-14],[64,38,18,-18],[88,41,18,-18],[108,39,14,-14],[125,31,8,-8]],[16,10,5][lod],null,0,0)
   if(!lod){darkOutline(cuff,1.1,0x352821);darkOutline(pad,1.2,0x443227)}
   if(lod===2){sphere(q,palmcoat,0,-130,0,36,35,16,6,4);continue}
   let palm=loft(q,palmcoat,[[82,41,19,-19],[103,40,18,-18]],lod?9:16,null,0,0)
   for(let k=0;k<4;k++){
    const x=(k-1.5)*19,L=[45,52,57,52][k]
    const finger=place(group(q),[x,-106,1])
    finger.rotation.z=.014*x/10
    cylinder(finger,yellow,0,-L*.29,0,9.4,8.8,L*.62,8)
    cylinder(finger,palmcoat,0,-L*.79,0,9,8.5,L*.47,8)
    sphere(finger,palmcoat,0,-L,0,8.55,9.4,9,8,4)
   }
   const thumb=place(group(q),[30,-72,2])
   thumb.rotation.z=.46
   cylinder(thumb,yellow,0,-19,0,13,10,39,8)
   sphere(thumb,palmcoat,0,-40,0,11,15,11,8,4)
   if(!lod){
    for(let x of [-16,0,15])rope(q,seam,[[x*.45,-45,15],[x,-62,17.5],[x*.76,-73,18]],1,5,3)
    rope(q,seam,[[-27,-110,11],[-2,-113,13],[30,-109,10]],.7,5,3)
   }
  }
  return g
 }
 function workBelt(c){
  const {upper:p,lod}=c,hide=mat(0x644335,.69),edgeHide=mat(0x3d2922,.7),highlight=mat(0x865d43,.58),brass=mat(0xf1b156,.41,.27)
  belt(c,23,lod?135:132,lod?-124:-116,lod?159:155,43,hide)
  patch(c,p,edgeHide,17,23,138,89,36,9,8)
  patch(c,p,highlight,18,23,143,85,32,4,8)
  if(lod<2){
   const clasp=place(group(p,'belt buckle'),[-5,23,149])
   for(let s of [-1,1]){
    cube(clasp,silver,0,s*22,1,38,4,5)
    cube(clasp,silver,s*19,0,1,4,43,5)
   }
   patch(c,clasp,silver,-12,0,4,19,5,5)
   patch(c,clasp,edgeHide,42,0,-3,10,44,8)
   for(let x of [-55,-34,1,22])sphere(clasp,edge,x,0,-2,2,2,1.4,6,3)
  }
  for(let s of [-1,1]){
   const pouch=place(group(p,'tool pouch'),[s*116,-25,93])
   pouch.rotation.set(.04,s*.58,.13*s,'YXZ')
   patch(c,pouch,edgeHide,0,-3,0,97,135,20,11)
   patch(c,pouch,hide,0,-2,10,93,131,8,10)
   if(lod<2){
    patch(c,pouch,highlight,0,-28,22,86,66,31,8)
    patch(c,pouch,char,0,6,30,83,4,26,4)
    patch(c,pouch,hide,0,-27,44,79,58,7,9)
    for(let x of [-35,35])sphere(pouch,gold,x,-5,50,2.6,2.6,1.1,6,4)
    if(!lod){
     rope(pouch,highlight,[[-36,-10,47],[-32,-47,47],[0,-52,48],[32,-47,47],[36,-10,47]],1.25,12,4)
     for(let x of [-41,41])sphere(pouch,gold,x,19,18,3,3,1.3,7,4)
    }
   }
   if(s<0){
    const screwdriver=place(group(pouch),[-32,36,24])
    screwdriver.rotation.z=-.16
    cylinder(screwdriver,char,0,4,1,11,8,64,9)
    sphere(screwdriver,mat(0xa64d39),0,7,6,6,26,6,9,5)
    cylinder(pouch,brass,-5,22,28,7,8,55,9)
    cylinder(pouch,silver,19,22,28,5,5,65,9).rotation.z=-.17
    if(lod<2){
     sphere(pouch,silver,24,51,28,6,8,6,8,4)
     sphere(pouch,edge,24,51,34,2,3,1,7,4)
     cube(pouch,hide,-31,5,41,22,17,9)
    }
   }else{
    const tester=place(group(pouch,'meter'),[-10,26,26])
    tester.rotation.z=.12
    patch(c,tester,brass,0,0,0,49,75,21,6)
    patch(c,tester,char,0,0,10,42,72,3,5)
    patch(c,tester,mat(0xa8b4a5,.44),0,22,13,32,16,2,2)
    if(lod<2){
     const knob=cylinder(tester,steel,0,-5,14,11,11,7,14)
     knob.rotation.x=PI*.5
     patch(c,tester,char,0,-5,19,6,20,4).rotation.z=-.5
     let rust=mat(0x92352f)
     for(let s of [-1,1]){
      rope(pouch,s<0?rust:char,[[3+s*6,12,36],[38+s*4,32,34],[51+s*4,6,37],[51+s*4,-27,32],[38+s*4,-40,31],[32+s*5,18,32]],2.1,19,4)
      const plier=place(group(pouch),[28+s*5.6,29,20])
      plier.rotation.z=s*.18
      cylinder(plier,rust,0,-8,0,5,4.5,37,7)
      cylinder(plier,silver,0,20,0,2.2,5.1,23,7)
     }
     sphere(pouch,steel,28,37,20,6,6,6,7,4)
    }
   }
  }
 }
 function technician(c){
  workJacket(c,this,false)
  workBelt(c);workGloves(c)
  const rest=Q().setFromAxisAngle(Y,-PI*.5)
  const talk=palm([-.45,.89,-.16],[0,0,-1])
  const down=Q().setFromAxisAngle(Y,PI*.43)
  const point=c.P(62,299,37)
  return f=>{
   const {k,u}=f,speak=f.active?sin(u*tau*3)*k:0
   f.lean(.017*k,-.035*k)
   f.nod(.218*k+.013*speak,.37*k,-.04*k)
   f.arm(-1,[-220,778,102],rest,.99,1,[-.55,-1,-.5])
   // Follow the shoulder radio even during the breathing cycle.
   let contact=point.clone().applyQuaternion(c.upper.quaternion).add(c.upper.position)
   contact.sub(V(0,-108,-17).applyQuaternion(talk))
   const w=V(213,765,99).lerp(contact,k)
   w.z+=116*sin(PI*k);w.x+=25*sin(PI*k)
   f.arm(1,w,down.clone().slerp(talk,k),mix(.4,.16,k),1,[.73,-1,-.63],1-k)
  }
 }
 ROLES.valet={name:'발렛',action:'차 키 건네기',duration:4.35,coat:0x414145,sleeve:0xfbf1dd,gloves:0xf6f5f4,pants:0x343338,shoe:0x211f23,dress:valet}
 ROLES.park={name:'주차 안내',action:'경광봉 유도',duration:4.5,coat:0x46454b,pants:0x37363c,shoe:0x2d2c2a,dress:parking}
 ROLES.tech={name:'시설',action:'무전 보고',duration:4.15,coat:0x745844,pants:0x373a41,shoe:0x2d2c2a,dress:technician}
})()

