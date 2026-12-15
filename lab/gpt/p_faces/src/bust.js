// Shoulder studies, millimetres relative to the head. The direct-sales uniform
// uses the approved 2d front and side sections at y = 834 - 544, z = +15.
// Its cut, sleeves and trim never consult a portrait seed or a facial attribute.
function faceBust(s,uniform=false){
 const root=group(null,uniform?'AN’S · direct sales / 2d':'Guest')
 const skinTone=col(s.skin),bodyColor=uniform?0x39393e:0xffffff
 const common=mat(0xffffff,.92,0,{side:T.DoubleSide,vertexColors:true})
 const skinBase=skinTone.clone().multiplyScalar(.946)
 const double=(c,r=.91)=>mat(c,r,0,{side:T.DoubleSide})
 // Light under the chin falls off gradually onto the sides of the neck.
 function neck(parent,width,rise=0){
  const rows=[[-48,43,47,-57],[-20,43,46,-54],[2,42,43,-50],[34,42,43,-50],[58,45,43,-54],[84,52,48,-58],[106,55,48,-59]]
  loft(parent,common,rows,26,(q,a,i)=>{
   q[0]*=width
   q[2]=10+(q[2]-10)*width
   const t=cos(a)
   q[5]=skinBase.clone().multiplyScalar([.70,.77,.83,.89,.96,.99,.96][i]*(.98+.035*t))
  },0,rise,15)
 }
 function topUniform(){
  const p=group(root,'Tailored jacket')
  const rows=[[340,48,13,-60],[352,61,39,-67],[368,87,54,-70],[388,119,65,-78],[402,134,74,-85],[419,146,82,-90],[444,151,94,-94],[466,149,104,-95],[494,146,112,-97],[525,143,120,-105],[551,137,121,-104],[580,130,120,-98],[609,120,117,-91],[641,113,113,-84],[665,112,112,-81],[698,115,113,-82]]
  function P(x,y,d=0){
   const [,r,f,b]=section(rows,y),t=sqrt(max(0,1-(x/r)**2))
   return V(x,290-y,15+(f+b)/2+(f-b)/2*(t**.77)+d)
  }
  const blackThread=double(0x242126),creamFold=double(0xfff6e5),blouse=double(0xfbf2e6),lap=double(0x414148),shade=double(0x33323a)
  // Continuous cloth through the neck at the back; frontal notch carries the skin tone.
  neck(p,1)
  grid(p,creamFold,28,4,(u,v,i)=>{
    const a=1.012+u*(tau-2.024),ca=cos(a),sa=sin(a),f=smooth(-.87,.4,ca)
    const z=[-49,-52,-53,-55,-60][i],y=[335,331,331.7,337,361][i]+6*f+10*smooth(.20,.54,ca)
    const r=[40,43,44,45,49][i]+.25*f
    return [r*sa,290-y,10+(-z-5)*ca]
  })
  loft(p,common,rows,40,(q,a,i,y,x)=>{
   const c=cos(a),sn=sin(a)
   q[1]+=25*smooth(49,150,abs(x))*(1-smooth(399,537,y))-1.4*bell(y-415,28)*abs(sn)**6
   if(c>0)q[2]=P(x,y).z
   else q[2]+=(-14*bell(abs(x)-62,38)*bell(y-492,96)+10*bell(y-664,76)+4.6*bell(x,16)*bell(y-538,191))*smooth(-.08,-.82,c)
   const fold=sin(a*12+sin(y*.015))*1.9*bell(y-780,182)+2.4*sin(a*15)*bell(y-640,38)
   q[2]+=c*fold;q[0]+=sn*fold
   q[5]=col(bodyColor).multiplyScalar((.85+.08*c+.086*cos(a*9)+.036*fold)*(1-.29*bell(y-651,40)*bell(x,55)))
  },0,290,15)
  function edge(points,m=blackThread,r=1.18,n=10,z=14){rope(p,m,points.map(([x,y])=>P(x,y,z)),r,n,4)}
  function panel(material,pattern,side,offset,raise=0,n=5){
   grid(p,material,n,pattern.length-1,(u,v,i)=>{
    const [y,l,r]=pattern[i]
    return P(side*mix(l,r,u),y,offset+raise*sin(PI*u)).toArray()
   },false,side<0)
  }
  panel(blouse,[[350,-42,42],[370,-53,53],[405,-49,49],[438,-49,49],[467,-46,46],[513,-38,38],[550,-30,30],[595,-11,11],[621,-1,1]],1,5,2,8)
  panel(double(skinBase),[[340,-38,38],[356,-43,43],[372,-35,35],[389,-26,26],[407,-18,18],[424,-14,14],[455,-.4,.4]],1,10,2,8)
  for(const side of [-1,1]){
   panel(blouse,[[343,40,43],[360,31,51],[380,21,53],[397,15,51],[411,19,49],[429,43,46]],side,13,4)
   edge([[39*side,344],[40*side,358],[31*side,379],[16*side,402],[22*side,396],[32*side,398],[45*side,428]],double(0x8d7564),1.02,12,17)
   edge([[16*side,405],[15*side,422],[0,456]],double(0x9a7564),.94,6,13)
   edge([[37*side,430],[20*side,456],[14*side,480]],double(0xe9d7c3),1.5,5,10)
   const collar=[[338,41,46],[351,48,60],[370,52,79],[390,53,92],[406,53,102],[417,51,78],[426,51,61]]
   const lapel=[[388,55,56],[399,54,63],[416,52,78],[434,49,104],[455,45,96],[492,38,79],[530,28,62],[566,18,42],[605,5,17],[621,0,4]]
   panel(lap,collar,side,11,2)
   panel(shade,lapel,side,10,3)
   for(const pattern of [collar,lapel])for(const k of [1,2]){
    grid(p,shade,1,pattern.length-1,(t,v,i)=>{
     const row=pattern[i]
     return P(row[k]*side,row[0],(pattern===collar?12:11)-t*16).toArray()
    })
   }
   edge([[44*side,340],[51*side,380],[51*side,420],[44*side,464],[28*side,531],[17*side,571],[.3*side,619]],blackThread,1.45,15)
   edge([[44*side,340],[75*side,368],[101*side,406]],blackThread,1.35,6)
   edge([[102*side,406],[79*side,416],[58*side,398]],blackThread,1.3,6,15)
   edge([[79*side,416],[104*side,434]],blackThread,1.43,3)
   edge([[104*side,434],[79*side,493],[45*side,563],[3*side,627]],blackThread,1.45,13,15)
   edge([[73*side,370],[103*side,388],[126*side,402],[144*side,420]],double(0x26252d),1,8,2)
   // The sleeve cap uses the same six top rings as 2d and tapers past the crop.
   const rings=[[87,119,.95,.84],[85,140,16.15,20.98],[82,157,24.7,33.56],[77,171,30.4,41.1],[65,176,34.2,45.31],[43,178,36.1,46.98],[16,180,37.05,48.66],[-37,182,37.1,47.3],[-101,184,36.8,45],[-177,187,36.1,42.5],[-247,190,35,41]]
   grid(p,common,20,rings.length-1,(u,v,i)=>{
    const a=u*tau,ca=cos(a),sa=sin(a),[dy,outer,rx,rz]=rings[i],cap=1-smooth(0,7,i)
    const c=col(0x414148).multiplyScalar(.856+.059*cos(3*a+.12*v)+.018*sin(4*a-.38*v))
    return [side*(outer-rx)+rx*sa,-163+dy-(side*rx*sa*.08+ca*ca*8)*cap,-9+rz*ca+13*cap,0,0,c]
   },true)
  }
  edge([[0,455],[7,481],[7,535],[1,582]],double(0xbca992),.90,10,9)
  const polished=mat(0xd7b475,.36,.34)
  for(const y of [484,542,654]){
   const pearl=y<600,q=P(pearl?-2:-4,y,pearl?10:7),r=pearl?3.8:8
   sphere(p,pearl?blouse:polished,q.x,q.y,q.z,r,r+1,pearl?2:4,10,6)
   place(add(p,new T.TorusGeometry(r-.7,.93,4,12),pearl?double(0xcab298):polished),q).position.z+=2
  }
  const name=place(group(p,'Nameplate'),P(-88,500,10))
  name.rotation.set(.19,-.47,.046,'YXZ')
  cube(name,polished,0,0,0,78,28,5)
  cube(name,double(0x202025),0,0,3.45,73,23,2)
  cube(name,double(0x25242a),0,-1,-8,80,30,14)
  const gold=textTex('AN’S',210,90,'bold 70px Georgia,serif','#e5c996')
  const logo=place(plane(p,mat(0xffffff,.68,.07,{map:gold,alphaTest:.16,side:T.DoubleSide}),0,0,0,44,19),P(101,507,6))
  logo.rotation.set(.18,.57,-.07,'YXZ')
 }
 function guest(){
  const p=group(root,'Outerwear'),male=s.male,fit=male?1.13:1
  const bands=[0x697777,0x465769,0x384152,0x665055,0xab8873,0x584f47,0xdfd7cb,0x717261,0x584254,0xb8a594,0xd9c8b1,0x495957]
  const seed=Math.imul(0x6e624eb7,s.seed>>>0)>>>0,cut=(seed>>>15)%4
  const base=col(bands[(seed>>>3)%bands.length])
  const trim=double(base.clone().multiplyScalar(.75)),hem=double(base.clone().multiplyScalar(1.16))
  neck(p,male?1.09:1)
  // Sleeves and chest are one gently tapered, superelliptic surface.
  const rows=[[65,48,54,-46],[70,59,63,-50],[76,78,73,-55],[85,116,81,-62],[97,152,92,-67],[109,164,99,-70],[131,171,108,-73],[156,175,117,-79],[193,181,126,-85],[248,185,130,-90],[340,190,137,-96],[423,192,140,-99]]
  function panel(x,y,d=0){
   const [,r,f,b]=section(rows,y),t=max(0,1-(x/(r*fit))**2)
   return [x,-y,mix(b,f,(1+t**.36)/2)+d]
  }
  loft(p,common,rows,36,(q,a,i,y,x,z)=>{
    const ca=cos(a),sa=sin(a)
    q[0]*=fit
    if(ca>0)q[2]=panel(q[0],y)[2]
    const seam=bell(abs(sa)-.808,.056)*smooth(102,159,y)
    q[2]-=ca*seam*9
    q[5]=base.clone().multiplyScalar(.89+.044*ca+.057*cos(a*12)+.043*cos(a*16+1.07)-.15*seam)
  },0,0)
  if(cut<2){
   // Ribbed crew neck or soft standing collar. The ribbing is vertex paint.
   const tall=cut===1,rows=tall?[[37,43,54,-44],[38,47,59,-47],[43,49,60,-48],[65,48,59,-47],[77,52,63,-50],[81,56,67,-54]]:[[61,44,57,-47],[62,46,60,-49],[68,54,65,-53],[70,56,66,-54],[73,59,68,-55]]
   loft(p,common,rows,72,(q,a,i,y,x)=>{
     q[0]*=male?1.09:1
     const cf=max(0,cos(a)),d=(tall?6:20)*cf*cf
     q[1]-=d
     if(cf>0)q[2]+=d*1.02
     q[5]=base.clone().multiplyScalar(.97+.118*cos(36*a)-.175*(i===0)+.058*sin(a))
   },0,0)
  }else{
   const shirt=double(cut===2?0xf6eddb:0xb7c2c5)
   const collar=double(cut===2?0xfafff5:0xe1e8e9)
   const flap=(m,pattern,side,d,n=6)=>{
    grid(p,m,n,pattern.length-1,(u,v,i)=>{
      const [y,l,r]=pattern[i]
      return panel(side*mix(l,r,u),y,d+2*sin(PI*u))
    },false,side<0)
   }
   loft(p,collar,[[44,43,55,-43],[46,47,60,-49],[66,52,66,-50],[81,61,71,-52]],26,null,0,0)
   flap(shirt,[[66,-43,43],[89,-54,54],[114,-48,48],[159,-34,34],[205,-11,11],[221,-.3,.3]],1,4)
   for(const side of [-1,1]){
    flap(collar,[[58,40,46],[70,17,57],[78,7,59],[90,8,58],[108,23,52],[127,47,48]],side,9)
    flap(hem,[[67,48,52],[85,54,87],[100,53,99],[111,53,76],[122,47,91],[155,34,71],[203,12,33],[231,0,.5]],side,8)
    rope(p,trim,[[49,68],[55,96],[50,119],[36,153],[13,205],[1,231]].map(([x,y])=>panel(side*x,y,11)),1.1,12,4)
    rope(p,trim,[[66,78],[97,100],[76,111],[91,122],[70,156],[35,197]].map(([x,y])=>panel(side*x,y,11)),1.08,12,4)
   }
   sphere(p,trim,0,-110,panel(0,110,7)[2],3.4,3.4,2.2,8,5)
  }
 }
 if(uniform)topUniform();else guest()
 batchRigid(root)
 return root
}

