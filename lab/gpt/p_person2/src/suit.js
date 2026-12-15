// Shape of the jacket measured independently in front and side elevation.
const bodyRows=[[340,48,13,-60],[352,61,39,-67],[368,87,54,-70],[388,119,65,-78],[402,134,74,-85],[419,146,82,-90],[444,151,94,-94],[466,149,104,-95],[494,146,112,-97],[525,143,120,-105],[551,137,121,-104],[580,130,120,-98],[609,120,117,-91],[641,113,113,-84],[665,112,112,-81],[698,115,113,-82],[731,123,115,-86],[760,131,116,-90],[801,143,118,-99],[850,151,120,-107],[890,157,121,-111],[922,159,122,-115],[943,160,122,-116]]
function suitPoint(x,y,d=0){
 let [,r,f,b]=section(bodyRows,y),t=sqrt(max(0,1-(x/r)**2))
 return V(x,834-y,(f+b)/2+(f-b)/2*(t**.77)+d)
}
// A shallow spine channel, curved shoulder blades and waist suppression.
function backOffset(x,y,c){
 let blades=-14*bell(abs(x)-62,38)*bell(y-492,96)
 let waist=10*bell(y-664,76),spine=4.6*bell(x,16)*bell(y-538,191)
 let tails=-3.5*bell(abs(x)-68,45)*bell(y-838,66)
 return (blades+waist+spine+tails)*smooth(-.08,-.82,c)
}
function makeSuit(lod){
 const p=group(null,'jacket'),high=lod===0,mid=lod===1,L=(a,b,c)=>[a,b,c][lod]
 if(lod===2)return farSuit(p)
 // A continuous neckline under a closed ivory fold. No free-floating blouse patch.
 loft(p,skin,[[249,43,47,-57],[295,43,46,-54],[330,42,43,-50],[354,45,43,-54],[380,52,48,-58],[402,55,48,-59]],L(24,12,7),null,0,834)
 grid(p,cream,high?34:16,4,(u,v,i)=>{
   let a=1.012+u*(tau-2.024),ca=cos(a),sa=sin(a),t=smooth(-.87,.40,ca)
   let z=[-49,-52,-53,-55,-60][i],y=[335,331,331.7,337,361][i]+6*t+10*smooth(.20,.54,ca)
   let r=[40,43,44,45,49][i]+.25*t
   return [r*sa,834-y,-5+(-z-5)*ca]
 })
 let coatMat=mat(0xffffff,.96,0,{side:T.DoubleSide})
 let body=loft(p,coatMat,high?bodyRows:mid?sample(bodyRows,2):sample(bodyRows,4),L(48,20,10),(q,a,i,y,x)=>{
  let c=cos(a),s=sin(a),k=smooth(785,943,y)
  let hem=((c<0?19:24)*abs(s)**2+43*bell(x,26)*max(0,c)+max(0,-c)*(4+4*bell(x,19)))*k-1.4*bell(y-415,28)*abs(s)**6
  q[1]+=hem+25*smooth(49,150,abs(x))*(1-smooth(399,537,y))
  if(c>0) q[2]=suitPoint(x,y).z;else q[2]+=backOffset(x,y,c)
  let fold=sin(a*12+sin(y*.015))*1.9*bell(y-780,182)+2.4*sin(a*15)*bell(y-640,38)
  fold*=1-.70*smooth(790,937,y);q[2]+=c*fold;q[0]+=s*fold
  q[5]=col(0x39393e).multiplyScalar((.85+.08*c+.086*cos(a*9)+.036*fold)*(1-.29*bell(y-651,40)*bell(x,55)))
  // keep space for optional cloth UV
 },0,834)
 if(high)darkOutline(body,2.0,0x211f25)
 // Turned-under bottom facing closes the gap above the skirt, also from below.
 const ring=body.geometry.attributes.position,nHem=high?48:20
 const start=ring.count-nHem
 grid(p,shadowCloth,nHem,2,(u,v,i,j)=>{
  let k=start+j%nHem
  return [ring.getX(k)*(1-.13*v),ring.getY(k)+v*v*6.2,ring.getZ(k)*(1-.18*v)]
 },true).material.side=T.DoubleSide
 function curve(rows,d=0){return rows.map(([x,y,h])=>suitPoint(x,y,d+(h||0)))}
 function edge(points,m=ink,r=1.23,seg=14){return rope(p,m,points,r,seg,4)}
 function sheet(m,rows,s,thick,undulation=0,n=4){
  // horizontal rows [y, xLeft, xRight, zLeftCorrection, zRightCorrection]
  let g=grid(p,m,n,rows.length-1,(u,v,i)=>{
   let [y,l,r,a=0,b=0]=rows[i]
   let pt=suitPoint(s*mix(l,r,u),y,thick+mix(a,b,u)+undulation*sin(PI*u))
   return pt.toArray()
  },false,s<0)
  g.material.side=T.DoubleSide;return g
 }
 let blouse=mat(0xfbf2e6,.9),lap=mat(0x414148,.94),shade=mat(0x33323a,.89),seam=mat(0x26252d,.92)
 let shirt=[[350,-42,42],[370,-53,53],[405,-49,49],[438,-49,49],[467,-46,46],[513,-38,38],[550,-30,30],[595,-11,11],[621,-1,1]]
 sheet(blouse,shirt,1,5,2,L(7,4,2))
 sheet(mat(0xf7c8a7),[[340,-38,38],[356,-43,43],[372,-35,35],[389,-26,26],[407,-18,18],[424,-14,14],[455,-.4,.4]],1,10,2,5)
 for(let s of [-1,1]){
   let rows=[[343,40,43],[360,31,51],[380,21,53],[397,15,51],[411,19,49],[429,43,46]]
   sheet(blouse,rows,s,13,4,L(5,2,1))
   if(high){
    edge(curve([[39*s,344],[40*s,358],[31*s,379],[16*s,402],[22*s,396],[32*s,398],[45*s,428]],17),mat(0x8d7564),1.02,15)
    edge(curve([[16*s,405],[15*s,422],[0,456]],13),mat(0x9a7564),.94,8)
    edge(curve([[37*s,430],[20*s,456],[14*s,480]],10),mat(0xe9d7c3),1.5,6)
   }
   let collar=[[338,41,46],[351,48,60],[370,52,79],[390,53,92],[406,53,102],[417,51,78],[426,51,61]]
   let lapel=[[388,55,56],[399,54,63],[416,52,78],[434,49,104],[455,45,96],[492,38,79],[530,28,62],[566,18,42],[605,5,17],[621,0,4]]
   sheet(lap,collar,s,11,2,L(5,3,1))
   sheet(shade,lapel,s,10,3,L(5,3,1))
   if(high||mid){
    // Turn the lapel edges back into the jacket. At grazing angles this covers
    // the air gap left by an unattached strip of fabric.
    for(let section of [collar,lapel])for(let k of [1,2]){
      grid(p,shade,1,section.length-1,(t,v,i)=>{
       const r=section[i],a=suitPoint(r[k]*s,r[0],(section===collar?12:11)-t*16)
       return a.toArray()
      }).material.side=T.DoubleSide
    }
    let inner=curve([[44*s,340],[51*s,380],[51*s,420],[44*s,464],[28*s,531],[17*s,571],[.3*s,619]],14)
    edge(inner,ink,1.45,L(22,10,5))
    edge(curve([[44*s,340],[75*s,368],[101*s,406]],14),ink,1.35,7)
    edge(curve([[102*s,406],[79*s,416],[58*s,398]],15),ink,1.3,7)
    edge(curve([[79*s,416],[104*s,434]],14),ink,1.43,3)
    edge(curve([[104*s,434],[79*s,493],[45*s,563],[3*s,627]],15),ink,1.45,L(17,8,5))
    if(high){
     edge(curve([[77*s,563],[74*s,617],[73*s,677],[76*s,729],[88*s,810],[101*s,907]],3),seam,.82,20)
     edge(curve([[79*s,578],[75*s,618],[74*s,678],[77*s,730]],3),mat(0x494950),.6,10)
     edge(curve([[73*s,370],[103*s,388],[126*s,402],[144*s,420]],2),seam,1,10)
    }
    let pts=[[728,64,107],[733,65,108],[762,69,114],[766,73,112]]
    sheet(lap,pts,s,5,1,4)
    let aft=curve([[65*s,727],[88*s,724],[107*s,721],[114*s,755],[109*s,763],[70*s,766],[65*s,727]],6)
    edge(aft,seam,1.54,18)
    edge(curve([[65*s,730],[88*s,726],[107*s,722]],7),lap,.95,5)
    let hem=[]
    for(let i=0;i<18;i++){let a=i/17*PI*.49,x=160*sin(a),y=942-24*sin(a)**2-43*bell(x,26)*cos(a)
     hem.push(V(s*x,834-y,3+119*cos(a)**.77+1))}
    edge(hem,ink,1.7,20)
   }
 }
 if(high||mid){
  edge(curve([[0,611],[10,642],[11,719],[9,789],[7,860],[0,899]],5),ink,1.7,19)
  edge(curve([[0,455],[7,481],[7,535],[1,582]],9),mat(0xbca992),.9,13)
  if(high)edge(curve([[-12,442],[-9,482],[-9,543],[-5,578]],9),mat(0xe6d6c5),1.18,11)
 }
 for(let h of [484,542,654,740]){
  let sm=h<600,q=suitPoint(sm?-2:-4,h,sm?10:7),r=sm?3.8:8
  if(high||!sm)sphere(p,sm?blouse:metal,q.x,q.y,q.z,r,r+1,sm?2:4,L(14,7,5),L(6,4,3))
  if(high){
   if(!sm)edge(curve([[-21,h],[-5,h]],5),ink,1.8,4)
   let ring=add(p,new T.TorusGeometry(r-.7,.95,4,17),sm?mat(0xcab298):mat(0xe0ca9d,.5,.44));ring.position.copy(q);ring.position.z+=2
  }
 }
 let name=place(group(p,'nameplate'),suitPoint(-88,500,10));name.rotation.order='YXZ';name.rotation.y=-.47;name.rotation.z=.046;name.rotation.x=.19
 cube(name,metal,0,0,0,78,28,5)
 if(lod<2){cube(name,black,0,0,3.45,73,23,2);cube(name,shadowCloth,0,-1,-8,80,30,14)}
 if(high||mid){
  let gold=textTex("AN’S",210,90,"bold 70px Georgia,serif","#e5c996")
  let logo=place(plane(p,mat(0xffffff,.68,.07,{map:gold,alphaTest:.16,side:T.DoubleSide}),0,0,0,44,19),suitPoint(101,507,6))
  logo.rotation.set(.18,.57,-.07,'YXZ')
  // Back shaping seams meet the collar and the centre vent.
  if(high)for(let s of [-1,0,1]){
   let path=bodyRows.slice(s?6:1,s?20:23).map(([y,r,f,b])=>{
    let x=s*r*(.51-.103*bell(y-655,116)),c=-sqrt(1-(x/r)**2)
    return [x,834-y+(s?10:8)*smooth(785,943,y),mix(b,f,(1+c)/2)+backOffset(x,y,c)-2.4]
   })
   rope(p,seam,path,s?.95:1.22,21,4)
  }
 }
 return p
}
function makeSkirt(lod){
 let g=group(null,'skirt')
 const rows=[[819,136,109,-94],[876,144,112,-99],[918,149,114,-104],[940,151,115,-106],[962,154,116,-108],[990,157,119,-110],[1048,164,124,-114],[1104,170,129,-118],[1164,176,134,-121],[1200,179,136,-123],[1215,180,138,-124],[1219,180,137,-123],[1220,177,134,-120],[1214,176,133,-119],[1200,175,132,-118]]
 let sectionRows=lod===0?rows:lod===1?[0,2,4,7,10,12].map(i=>rows[i]):[rows[0],rows[4],rows[7],rows[11]]
 let mesh=loft(g,mat(0xffffff,.93,0,{side:T.DoubleSide}),sectionRows,[68,22,8][lod],(q,a,i,y,x,z)=>{
  let k=smooth(862,1220,y),e=cos(a),s=sin(a)
  let t=a+.024*sin(4*a+.7)*k+.016*cos(2*a+3*k),u=abs(sin(t)),sc=Math.sign(s)
  // The front panel stays pressed, with soft vertical flutes breaking at the sides.
  let drape=3.6*sin(7*t+.8)+2.8*cos(10*t-.2)+1.7*cos(13*t+2.4)
  let fold=5.5*bell(u-.78+.016*sc,.09)-6.2*bell(u-.62+.035*sc,.062)+2.8*bell(u-.51+.024*sc,.092)
  let f=3*Math.tanh((drape*(.54+.44*u)+fold)*(.032+.098*k))
  q[0]+=f*s*e*e;q[1]+=k*(s**4*2.2+cos(7*t)*.72+.21*f);q[2]+=f*e
  if(lod===2&&y<=962){q[0]*=.90;q[2]*=.90}
  q[5]=col(0x414145).multiplyScalar((.88+.054*e+.049*f-.22*bell(y-940,54))*(i>=sectionRows.length-2&&lod===0?.65:1))
 },0,834)
 if(!lod)darkOutline(mesh,1.9,0x252228)
 let pos=mesh.geometry.attributes.position,raw=pos.array.slice()
 g.userData.fit=(knees,walk,pitch,shell,hip)=>{
   const cc=cos(g.rotation.y),ss=sin(g.rotation.y)
   // Project the two moving leg surfaces into the skirt frame. One shared front
   // and one shared back panel distribute tension, with no separate knee bumps.
   let fore=0,aft=0
   for(const vertices of shell)for(let j=0;j<vertices.count;j++){
    let y=vertices.getY(j)-hip.y
    if(y< -416||y> -162)continue
    let x=vertices.getX(j)-hip.x,z=vertices.getZ(j)-hip.z
    let dx=x*cc-z*ss,dz=z*cc+x*ss
    const e=smooth(124,385,-y),w=mix(153,180,e)
    const depth=sqrt(max(.1,1-(dx/w)**2))
    let gap=abs(dz)+[8,12,21][lod]-depth*(dz>0?mix(116,137,e):mix(107,124,e))
    gap*=smooth(416,382,-y)
    gap/=max(.24,smooth(110,358,-y)*smooth(0,.58,depth))
    if(dz>0)fore=max(fore,gap);else aft=max(aft,gap)
   }
   g.userData.ease=[fore,aft]
   for(let i=0;i<pos.count;i++){
    let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    if(y>-38||abs(z)<.1)continue
    const tuck=sin(pitch)*max(0,-y)*smooth(0,70,z)*(1-smooth(145,253,-y))
    const e=smooth(110,358,-y),scale=(z>0?137:124)
    const sweep=(z>0?fore:-aft)*e*smooth(0,.59,abs(z)/scale)
    pos.setZ(i,z-tuck+sweep)
   }
   pos.needsUpdate=true
   mesh.geometry.computeVertexNormals()
 }
 mesh.frustumCulled=false
 g.userData.move=(advance,bounce,turn)=>{
  let k=abs(advance)
  for(let i=0;i<pos.count;i++){
   let x=raw[i*3],y=raw[i*3+1],z=raw[i*3+2],a=smooth(0,385,-y),side=x/180,ending=smooth(125,385,-y)
   const w=advance*side*ending
   pos.setXYZ(i,x+turn*a*1.7,y+ending*(w*1.25+1.2*bounce),z+w*2.2+turn*a*3.8)
  }
  pos.needsUpdate=true
  if(!advance&&!bounce&&!g.userData.wasMoving)return
  if(!advance&&!bounce)mesh.geometry.computeVertexNormals()
  g.userData.wasMoving=!!(advance||bounce)
 }
 return g
}
