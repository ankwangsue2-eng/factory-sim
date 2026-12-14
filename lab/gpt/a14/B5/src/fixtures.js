// Run once after finishMaterials(). Replace only the matching low-resolution
// faces. The floor plan, the full source attributes and navigation stay intact.
function buildFixtures(){
 const out={errors:[],toilets:0,sinks:0,urinals:0,planters:0,leaves:0,calls:0,triangles:0}
 const tau=2*Math.PI,vec=(...a)=>new T.Vector3(...a),rgb=new Map()
 let P=[],I=[],C=[]
 function vertex(pt,col,light=1){
  if(!rgb.has(col))rgb.set(col,new T.Color(col).convertSRGBToLinear())
  const c=rgb.get(col)
  P.push(pt.x,pt.y,pt.z);C.push(c.r*light,c.g*light,c.b*light)
  return P.length/3-1
 }
 function submit(name,spec,shine){
  if(!I.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setIndex(I);g.computeVertexNormals()
  const obj=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:spec,shininess:shine}))
  obj.name=name;obj.receiveShadow=true;obj.castShadow=true
  S.add(obj);out.calls++;out.triangles+=I.length/3
  P=[];I=[];C=[]
 }
 // Profile order follows the outer wall up, then the inner wall down.
 // Rows contain height, radius, tint, optional transverse radius and offset.
 function turn(x,z,rows,n=20,shape=1){
  let prev
  const curve=a=>Math.sign(a)*Math.abs(a)**shape
  for(const [y,r,c,w=r,dx=0] of rows){
   const row=[]
   for(let k=0;k<n;k++){
    const a=tau*k/n
    row.push(!r&&k?row[0]:vertex(vec(x+dx+r*curve(Math.cos(a)),y,z+w*curve(Math.sin(a))),c))
   }
   if(prev)for(let k=0;k<n;k++){
    const h=(k+1)%n
    if(prev[k]!==prev[h])I.push(prev[k],row[k],prev[h])
    if(row[k]!==row[h])I.push(prev[h],row[k],row[h])
   }
   prev=row
  }
 }
 function tube(a,b,r,s,c,n=7){
  const d=b.clone().sub(a).normalize(),u=vec().crossVectors(d,Math.abs(d.y)>.9?vec(0,0,1):vec(0,1,0)).normalize()
  const v=vec().crossVectors(u,d),j=P.length/3
  for(let k=0;k<n;k++){
   const th=tau*k/n,q=u.clone().multiplyScalar(Math.cos(th)).addScaledVector(v,Math.sin(th))
   vertex(a.clone().addScaledVector(q,r),c,.78);vertex(b.clone().addScaledVector(q,s),c)
   const i=j+k*2,h=j+((k+1)%n)*2
   I.push(i,i+1,h,h,i+1,h+1)
  }
 }
 const ivory=0xf5f2eb,edge=0xfffef8,glaze=0xe7e9e5,shade=0xbec7c9,
       champagne=0xcda673,brass=0x836443,shine=0xffdfac,deep=0x4c5f65
 function toilet({x,z,d}){
  turn(x,z,[
   [0,.13,0x9d9b95],[.016,.13,shade],[.043,.122,glaze],[.16,.124,glaze],
   [.22,.153,glaze],[.295,.18,ivory],[.337,.19,ivory],[.352,.19,glaze],
   [.36,.177,0x9faaa9],[.367,.188,shade],[.375,.20,ivory],[.396,.20,ivory],
   [.405,.188,edge],[.405,.147,edge],[.397,.13,glaze],[.375,.129,shade],
   [.363,.134,0x7f9195],[.35,.14,shade],[.29,.11,0xb9cbcf],
   [.267,.09,0x7c999f],[.267,.074,0x9dbbc4],[.267,0,0x6c8b91]
  ],16)
  // Cistern, upright lid, and push button occupy the same three source boxes.
  const tank=x+d*.33
  turn(tank,z,[[.42,0,shade],[.42,.07,shade,.18],[.444,.083,glaze,.193],
    [.697,.09,ivory,.20],[.705,.087,0x959d9e,.197],[.712,.09,glaze,.20],
    [.731,.09,ivory,.20],[.74,.081,edge,.191],[.74,0,ivory]],12,.32)
  turn(x+d*.21,z,[[.4,.028,shade,.175],[.45,.03,glaze,.194],[.607,.03,ivory,.2],
    [.73,.03,ivory,.17],[.792,.028,ivory,.11],[.82,0,edge]],16,.62)
  turn(tank,z,[[.74,.03,brass],[.754,.03,champagne],[.76,.023,brass],
    [.77,.023,shine],[.77,0,champagne]],10)
  out.toilets++
 }
 function sink({x,z,d}){
  turn(x,z,[
    [.85,.12,0x76716b],[.86,.127,shade],[.894,.156,glaze],[.926,.173,ivory],
    [.957,.18,ivory],[.97,.18,edge],[.975,.17,edge],[.975,.159,edge],
    [.965,.151,glaze],[.93,.137,0xcdd7d9],[.89,.084,0xbec9cc],[.877,.036,shade],
    [.878,.031,deep],[.881,.028,shine],[.881,.022,brass],[.88,.019,deep],[.88,0,0x374047]
  ])
  const fp=x-.18*d,fq=x-.09*d
  turn(fp,z,[[.85,.015,brass],[.875,.015,champagne],[.977,.015,shine],
    [.979,.013,brass],[.983,.015,champagne],[1.037,.015,champagne],[1.042,.011,shine],[1.042,0,shine]],10)
  tube(vec(fp,1.03,z),vec(fq,1.03,z),.012,.012,champagne,10)
  turn(fq,z,[[1.004,0,deep],[1.004,.01,brass],[1.008,.012,shine],
    [1.036,.012,champagne],[1.042,.007,shine],[1.042,0,shine]],10)
  out.sinks++
 }
 function urinal({x,z,d}){
  // Wall basin, scooped throat and a drain below the existing sensor pipe.
  turn(x,z,[[.45,0,shade],[.458,.095,shade,.11],[.49,.146,glaze,.153],
    [.55,.194,ivory,.17,.026*d],[.601,.194,edge,.17,.026*d],
    [.614,.184,edge,.157,.026*d],[.612,.165,glaze,.135,.029*d],
    [.59,.151,shade,.124,.03*d],[.535,.07,0xabbfc3,.057,.043*d],
    [.526,.028,deep,.028,.043*d],[.53,.022,champagne,.022,.043*d],
    [.53,0,deep,0,.043*d]],16)
  turn(x-.102*d,z,[[.54,.068,shade,.15],[.61,.068,ivory,.17],
    [.89,.056,glaze,.155],[1.01,.061,ivory,.16],[1.044,.056,edge,.15],[1.05,0,ivory]],16,.38)
  out.urinals++
 }
 // Same room boundaries, direction test and door clearance as wcFix().
 const fixtures=[]
 for(const gate of game.nav.wcin){
  const wc=game.nav.wc[gate.id]
  const room=plan.cores.flatMap(k=>k.parts.filter(a=>k.id+'.'+a.n===gate.id))[0]
  const corners=room.p[0][0],lo=Math.min(...corners.map(p=>p[0])),hi=Math.max(...corners.map(p=>p[0]))
  const near=Math.min(...corners.map(p=>p[1])),far=Math.max(...corners.map(p=>p[1]))
  const d=gate.p[0]-lo>hi-gate.p[0]?-1:1
  const first=(near+.25+far-gate.w-.6-wc.stall)/2,wall=d>0?lo:hi
  for(let i=0;i<wc.stall;i++)fixtures.push({fn:toilet,x:(d>0?hi:lo)-d*.535,z:first+.5+i,d,expected:90})
  for(let i=0;i<wc.sink;i++)fixtures.push({fn:sink,x:wall+d*.37,z:near+.55+i*.8,d,expected:84})
  for(let i=0;i<wc.uri;i++)fixtures.push({fn:urinal,x:wall+d*.28,z:first+.3+i*.9,d,expected:34})
 }
 const pots=DEPT_PARK.PROPS[LEVEL].filter(q=>q.k==='pot').map(({x,z})=>({x,z,faces:[]}))
 const removed=new Map()
 // Require an exact set of source triangles before replacing any object.
 // The game omits horizontal underside faces.
 function collect(p,j,metal){
  for(const q of fixtures){
   const x=(p.getX(j)-q.x)*q.d,z=p.getZ(j)-q.z
   if(x<-.201||x>.421||Math.abs(z)>.201)continue
   let match=true
   for(let k=j;k<j+3&&match;k++){
    const a=(p.getX(k)-q.x)*q.d,b=Math.abs(p.getZ(k)-q.z),y=p.getY(k)
    if(q.fn===toilet)match=metal?
      a>=.2999&&a<=.3601&&b<=.0301&&y>=.7399&&y<=.7701:
      b<=.2001&&((Math.abs(a)<=.2001&&y>=-.0001&&y<=.4051)||
      (a>=.1799&&a<=.2401&&y>=.3999&&y<=.8201)||(a>=.2399&&a<=.4201&&y>=.4199&&y<=.7401))
    else if(q.fn===sink)match=metal?
      a>=-.1951&&a<=-.0899&&b<=.0151&&y>=.8499&&y<=1.0421:
      Math.abs(a)<=.1801&&b<=.1801&&y>=.8499&&y<=.9751
    else match=!metal&&a>=-.1701&&a<=.2201&&b<=.1701&&y>=.4499&&y<=1.0501
   }
   if(match)return q
  }
 }
 for(const q of fixtures)q.faces=[]
 for(const o of game.group.children){
  const g=o.geometry,metal=o.material===T.__deptM.metal
  if(!metal&&o.material!==T.__deptM.solid)continue
  const {position:p,color:c}=g.attributes
  for(let j=0;j<p.count;j+=3){
   const x=p.getX(j),z=p.getZ(j)
   if(z<-47&&z>-57&&((x>269&&x<275.2)||(x>324.8&&x<331))){
    const q=collect(p,j,metal)
    if(q)q.faces.push([g,j])
   }else if(!metal&&c.getY(j)>c.getX(j)&&c.getY(j)>c.getZ(j)){
    for(const pot of pots)if(Math.abs(x-pot.x)<.7&&Math.abs(z-pot.z)<.7&&p.getY(j)>.57&&p.getY(j)<1.65)
     pot.faces.push([g,j])
   }
  }
 }
 function hide(faces){
  for(const [g,j] of faces){
   if(!removed.has(g))removed.set(g,new Set())
   removed.get(g).add(j)
  }
 }
 for(const q of fixtures){
  if(q.faces.length!==q.expected){out.errors.push('WC '+q.x+','+q.z+' faces '+q.faces.length+'/'+q.expected);continue}
  hide(q.faces);q.fn(q)
 }
 submit(LEVEL+'.ceramics',0x292827,53)
 const greens=[0x557c4b,0x6a9150,0x588253,0x426943,0x739a5d]
 function leaf(base,tip,left,right,col,bounds){
  let prev
  for(let i=0;i<=5;i++){
   const t=i/5,u=Math.sin(Math.PI*t),m=base.clone().lerp(tip,t)
   const ridge=m.clone();ridge.y+=.026*u
   const offset=left.clone().sub(right).multiplyScalar(.5*u**.78)
   m.y+=.011*u
   const put=(p,l)=>vertex(p.clamp(bounds.min,bounds.max),col,l)
   const mid=put(ridge,.96+t*.38)
   const row=i===0||i===5?[mid,mid,mid]:
    [put(m.clone().add(offset),.73+t*.26),mid,put(m.clone().sub(offset),.58+t*.36)]
   if(prev)for(let k=0;k<2;k++){
    if(i>1)I.push(prev[k],prev[k+1],row[k])
    if(i<5)I.push(row[k],prev[k+1],row[k+1])
   }
   prev=row
  }
 }
 for(const {x,z,faces} of pots){
  if(faces.length!==100){out.errors.push('Plant '+x+','+z+' faces '+faces.length+'/100');continue}
  const at=(j,k=0)=>vec().fromBufferAttribute(faces[j][0].attributes.position,faces[j][1]+k)
  const bounds=new T.Box3()
  for(let j=0;j<faces.length;j++)for(let k=0;k<3;k++)bounds.expandByPoint(at(j,k))
  bounds.min.y=.565
  // The four native crowns each have six paired faces, then 26 folded
  // leaves. Extract their endpoints directly so stems meet the real canopy.
  const crowns=[]
  for(let i=0;i<4;i++){
   const points=[]
   for(let j=i*12;j<i*12+12;j++)for(let k=0;k<3;k++)points.push(at(j,k))
   points.sort((a,b)=>a.y-b.y)
   const end=points[0].clone().lerp(points.at(-1),.37)
   crowns.push(end)
   const soil=vec(x+(end.x-x)*.26,.563,z+(end.z-z)*.26)
   const bend=soil.clone().lerp(end,.48);bend.y+=.045
   tube(soil,bend,.022,.016,0x665037);tube(bend,end,.016,.012,0x706040)
   for(let j=0;j<7;j++){
    const a=Math.atan2(end.z-z,end.x-x)+j*2.39996
    const bud=bend.clone().lerp(end,.08+j*.135)
    const dir=vec(Math.cos(a),0,Math.sin(a))
    const base=bud.clone().addScaledVector(dir,.066)
    base.y+=.033
    const tip=base.clone().addScaledVector(dir,.148+.018*(j%3))
    tip.y+=.055+.072*Math.cos(j*2)
    const side=vec(dir.z,0,-dir.x).multiplyScalar(.049)
    tube(bud,base,.005,.003,0x6a7647,5)
    leaf(base,tip,side,side.clone().negate(),greens[(j+i)%5],bounds)
   }
  }
  for(let i=0;i<26;i++){
   const j=48+i*2,a=at(j),b=at(j,1),c=at(j,2),e=at(j+1,1),f=at(j+1,2)
   const tip=b.equals(e)||b.equals(f)?b:c
   tube(crowns[i%4],a,.006,.004,0x53683c,5)
   leaf(a,tip,tip===b?c:b,tip.equals(e)?f:e,greens[i%5],bounds)
  }
  hide(faces.slice(48))
  out.planters++;out.leaves+=54
 }
 submit(LEVEL+'.foliage',0x080c05,18)
 for(const [g,skip] of removed){
  const ids=[]
  for(let j=0;j<g.attributes.position.count;j+=3)if(!skip.has(j))ids.push(j,j+1,j+2)
  g.setIndex(ids)
 }
 return out
}
