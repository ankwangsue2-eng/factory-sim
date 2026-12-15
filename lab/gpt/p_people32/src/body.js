// AN’S · 32 portraits. Generated from the p_body tailoring in p_staff/src. Load common.js first.

// --- crowd.js ---
// Rigid clusters share one draw per surface finish. Keep the painted face, ink and embroidery separate.
function batchRigid(root){
 root.updateMatrixWorld(true)
 let groups=new Map
 root.traverse(o=>{
  let m=o.material
  if(!o.isMesh||o.children.length||o.userData.ink||m.map||m.transparent||!m.color||m.isShaderMaterial)return
  let tag=(m.isMeshBasicMaterial?'flat':m.metalness>.15?'metal':m.roughness>.78?'cloth':'satin')+'_'+m.side
  if(!groups.has(tag))groups.set(tag,[])
  groups.get(tag).push(o)
 })
 for(let [tag,list] of groups){
  if(list.length<2)continue
  let g=collect(root,list,false),m=list[0].material.clone()
  m.color.set(0xffffff);m.vertexColors=true
  for(let o of list)o.removeFromParent()
  add(root,g,m,tag)
 }
}
function collect(root,list,dynamic){
 const accum=[],idx=[],rgb=[],uv=[],norm=[],v=V(),inv=new T.Matrix4,normal=new T.Matrix3,matrix=new T.Matrix4
 let entries=[]
 for(let o of list){
  let a=o.geometry.attributes,ic=o.geometry.index,base=accum.length/3
  entries.push([o,a,base])
  for(let i=0;i<(ic?ic.count:a.position.count);i++)idx.push(base+(ic?ic.getX(i):i))
  let c=o.material.color||col(0xffffff)
  for(let i=0;i<a.position.count;i++){
   accum.push(0,0,0);norm.push(0,0,0)
   if(a.color&&o.material.vertexColors)rgb.push(a.color.getX(i)*c.r,a.color.getY(i)*c.g,a.color.getZ(i)*c.b)
   else rgb.push(c.r,c.g,c.b)
   if(dynamic)uv.push(...(o.material.map?[a.uv.getX(i),a.uv.getY(i)]:[.014,.013]))
  }
 }
 let g=geo(accum,idx,uv,rgb),a=g.attributes
 function refresh(){
  root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert()
  for(let [o,src,base] of entries){
   matrix.multiplyMatrices(inv,o.matrixWorld);normal.getNormalMatrix(matrix)
   for(let i=0;i<src.position.count;i++){
    v.fromBufferAttribute(src.position,i).applyMatrix4(matrix);a.position.setXYZ(base+i,v.x,v.y,v.z)
    v.fromBufferAttribute(src.normal,i).applyMatrix3(normal).normalize();a.normal.setXYZ(base+i,v.x,v.y,v.z)
   }
  }
  a.position.needsUpdate=a.normal.needsUpdate=true
 }
 refresh()
 if(dynamic){a.position.setUsage(T.DynamicDrawUsage);a.normal.setUsage(T.DynamicDrawUsage);g.userData.refresh=refresh}
 return g
}
// One material for a whole remote figure. Geometry can be copied once per shared crowd pose.
;

// --- hands.js ---
// Wrist origin. The nail side is +Z. In a firm grip a cylinder along local X
// Legacy grip centre (0,-55,-39). Fourth parameter 1 pinches a radius 27.5
// cylinder at (0,-55,-50.5) leaving the palm free. Both axes follow local X.
function makeHand(T,side,lod=0){
  const h=new T.Group(), geo=new T.BufferGeometry(), high=lod===0, far=lod>1
  const mir=side<0?-1:1, PI=Math.PI, V=T.Vector3, unit=(x,y,z)=>new V(x,y,z)
  const P=[], C=[], I=[], skin=new T.Color(0xf8d3b9), tint=new T.Color(0xe4927c)
  const nail=new T.Color(0xf5bfae), nailTip=new T.Color(0xffe9d9)
  const def=[], clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t
  function put(x,y,z,rouge=0,light=1,a=skin,b=tint){
    P.push(x*mir,y,z)
    C.push(light*mix(a.r,b.r,rouge),light*mix(a.g,b.g,rouge),light*mix(a.b,b.b,rouge))
  }
  function tri(i,j,k){if(mir>0)I.push(i,j,k);else I.push(i,k,j)}
  function rings(k,n,m,start=true,finish=true){
    for(let l=0;l<m-1;l++)for(let i=0;i<n;i++){
      const a=k+l*n+i,b=k+l*n+(i+1)%n
      tri(a,b,a+n);tri(b,b+n,a+n)
    }
    for(let i=1;i<n-1;i++){
      if(start)tri(k,k+i+1,k+i)
      if(finish){const j=k+(m-1)*n;tri(j,j+i,j+i+1)}
    }
  }
  const palm=high?[[11,23,15.6,0],[0,24,16,0],[-8,25,15,-.6],[-20,29,15,-1.3],[-34,32,14.4,-.6],[-46,32.4,12.8,0],[-59,32.7,11,.3],[-68,32.4,10.2,0],[-72,31.2,8,0],[-74,28,5,-.8]]:far?[[8,24,15,0],[-33,32,13,0],[-66,32,11,0],[-104,28,9,0],[-137,17,4,0]]:[[8,24,16,0],[-30,32,14,0],[-62,32,11,0],[-73,29,7,0]]
  const n=high?20:far?4:8
  const shaped=(x,k)=>Math.sign(x)*Math.pow(Math.abs(x),k)
  for(const [y,width,height,cz] of palm)for(let i=0;i<n;i++){
    const u=PI*2*(i+(far?.5:0))/n, c=shaped(Math.cos(u),far?.47:.81),s=shaped(Math.sin(u),far?.48:.68)
    const outer=c*c,dist=clamp((-y-26)/40)
    let yt=y+dist*outer*(5+3.5*c), z=cz+s*height-dist*outer*2
    if(high){
      z+=y<-45 && s>0 ? Math.sin(4*PI*c-PI/2)*.42*s:0
      if(s<0)z-=Math.exp(-((c+.55)**2)*6-((y+28)**2)/220)*2.8
    }
    if(s<0)z=Math.max(z,Math.sqrt(Math.max(0,28.05**2-(yt+55)**2))-39)
    if(lod===1&&s<0&&y<-20)z+=.8
    put(c*width,yt,z,.04+dist*(s<0?.14:.02)+.05*outer,.99-.035*outer)
    if(far&&y<-66)def.push([P.length-3,yt,z])
  }
  rings(0,n,palm.length)
  const fingers=[
    // x, metacarpal start, back profile, length, radius, drift, splay
    [-23.1,-65,.2,68.5,8.35,1.0,-.245],
    [-6.95,-67,1.2,75.5,8.5,-.5,-.033],
    [9.35,-66,.15,70.2,8.06,-2.7,.128],
    [24.0,-60,-1.8,55.2,7.03,-2.1,.285],
    [-21,-21,-3,62,10,0,0]
  ]
  const rows=high?[[-.12,.99],[0,1.04],[.115,1],[.315,.906],[.39,.904],[.44,.93],[.5,.855],[.60,.815],[.681,.802],[.714,.827],[.76,.754],[.82,.759],[.90,.698],[.95,.57],[.979,.41],[1,.115]]:far?[[0,1.03],[.56,.8],[1,.42]]:[[-.075,1.04],[.45,.90],[.76,.77],[.982,.57]]
  const digits=far?[4]:[0,1,2,3,4],sec=high?10:far?3:4
  const descriptors=[],nails=[]
  // Relaxed MCP/PIP/DIP directions, in degrees from the metacarpals.
  // All four phalange chains bend 25°, then 35°, then another 15°.
  const repose=Array(4).fill([25,60,75])
  // Integral of a smooth step in the tangent at each flexion crease. A blend
  // over the knuckle avoids collapsing edges on the palmar side of a joint.
  const hinge=(p,j,w)=>p<=j-w?0:p>=j+w?p-j:(p-j+w)**2/(4*w)
  function naturalFinger(f,p){
    const [x,y,z,len]=fingers[f]
    const bend=repose[f],d=PI/180,first=hinge(p,.435,.076),last=hinge(p,.717,.063)
    const dx=0
    const a=(p-first)*len,b=(first-last)*len,c=last*len
    const y0=a*Math.cos(bend[0]*d)+b*Math.cos(bend[1]*d)+c*Math.cos(bend[2]*d)
    const z0=a*Math.sin(bend[0]*d)+b*Math.sin(bend[1]*d)+c*Math.sin(bend[2]*d)
    return unit(x+dx*len*p,y-y0,z-z0)
  }
  for(const f of digits){
    const [x,y,z,len,r,drift,fan]=fingers[f], thumb=f===4, first=P.length/3
    const tube=[]
    const tip=[-59,-64,-60,-49,-62][f]
    // Shape the thumb and fingertips on opposite sides of the cylinder.
    // The finger pads touch it first, while the web stays clear.
    const pinchCurve=new T.CatmullRomCurve3(thumb?[
      unit(-13,-12,-2),unit(-18,-22,-5),unit(-24,-22,-17),unit(-25,-18,-28),
      unit(-23,-18,-41),unit(-19,-20,-53),unit(-15,-24,tip)
    ]:[
      unit(x+.35*drift,y+9,z+2),unit(x,y,z),
      unit(x+.15*drift,-78+(f===3?6:0),tip*.18),unit(x+.34*drift,-87+(f===3?3:0),tip*.385),
      unit(x+.56*drift,-90,tip*.61),unit(x+.78*drift,-88,tip*.82),
      unit(x+drift,-86.9+(f===1?2:0),tip)
    ],false,'catmullrom',.52)
    const samplePinch=p=>pinchCurve.getPoint((p+.2)/1.2)
    for(const [t,thick] of rows){
      const R=r*thick*(thumb&&t<.6?1.03+.52*clamp(1-t*2):1)
      const pts=[], L=high?1:1.13
      const ring={t,pts,pinch:[samplePinch(t),samplePinch(t+.002),samplePinch(t-.002)]};tube.push(ring)
      if(!thumb)ring.rest=[naturalFinger(f,t),naturalFinger(f,t+.002),naturalFinger(f,t-.002)]
      for(let i=0;i<sec;i++){
        const a=(i+(high?0:.5))*PI*2/sec,cos=Math.cos(a),sin=Math.sin(a)
        const rouge=.105+.17*clamp((t-.6)*3)+.081*Math.max(0,-sin)+.06*Math.abs(cos)
        const crease=Math.exp(-((t-.435)**2)*1000)+Math.exp(-((t-.717)**2)*1300)
        const ao=1-.069*Math.abs(cos)-.044*crease-.063*clamp((.19-t)*6)
        pts.push([P.length,cos*R*L,sin*R*L*(sin<0?1.13:1.02)])
        put(0,0,0,rouge,ao)
      }
    }
    rings(first,sec,rows.length,false)
    if(high){
      const b=P.length/3
      for(let j=0;j<5;j++){
        const slot=tube[10+j],R=rows[10+j][1]*r
        for(let i=0;i<5;i++){
          const a=(i-2)*[.205,.356,.412,.404,.19][j]
          const rad=R*1.025+.15
          slot.pts.push([P.length,rad*Math.sin(a),rad*Math.cos(a)])
          // Understated translucent rose polish with a narrow satin highlight.
          const shine=(i===2?.09:i===1?.05:0)*(j===4?.2:1)
          const polish=new T.Color(0xe9ad9e).lerp(nailTip,[.06,.09,.17,.26,.87][j]+shine)
          nails.push([P.length,polish])
          put(0,0,0,[.02,.13,.27,.4,.94][j],i===2?1:.974,nail,nailTip)
          if(j&&i){let k=b+j*5+i;tri(k-6,k-1,k-5);tri(k-1,k,k-5)}
        }
      }
    }
    descriptors.push({x,y,z,len,r,drift,fan,thumb,tube,f})
  }
  const attrs=new T.Float32BufferAttribute(P,3), xyz=attrs.array
  attrs.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',attrs);geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I)
  geo.boundingSphere=new T.Sphere(unit(0,-62,-10),104)
  const material=new T.MeshLambertMaterial({vertexColors:true})
  const skinMesh=new T.Mesh(geo,material)
  h.name=side>0?'left hand':'right hand';skinMesh.name='palm, phalanges and nails'
  skinMesh.castShadow=true;skinMesh.receiveShadow=true;h.add(skinMesh)
  let lastC=-99,lastS=-99,lastR=-99,lastP=-99
  function pose(curl=0,spread=0,relax=0,pinch=0){
    const c=clamp(curl),s=clamp(spread),rest=clamp(relax),grip=clamp(pinch)
    const closed=(1-clamp(Math.abs(c-.04)/.05))*(1-clamp(8*s))*(1-rest)
    if(grip===lastP&&Math.abs(c-lastC)<.0015&&Math.abs(s-lastS)<.0015&&Math.abs(rest-lastR)<.0015&&!(lastR>0&&rest===0))return
    if(high&&lastR!==rest){
      const color=geo.attributes.color,buf=color.array
      for(const [k,n] of nails){
        buf[k]=mix(C[k],n.r,rest);buf[k+1]=mix(C[k+1],n.g,rest);buf[k+2]=mix(C[k+2],n.b,rest)
      }
      color.needsUpdate=true
    }
    lastC=c;lastS=s;lastR=rest;lastP=grip
    function arc(y,z){
      const u=.328+(-67-y)/37.5
      return [-55-(48+z)*Math.sin(u),-39+(48+z)*Math.cos(u)]
    }
    // Palm rises a little as the finger bases flex, keeping about 10 mm
    // clearance to the pot. This only affects the pinch, never the old grip.
    if(!far)for(let k=0;k<3*n*palm.length;k+=3){
      const y=P[k+1],z=P[k+2],m=clamp((-z-2)/7)
      xyz[k+2]=z-grip*m*1.77*Math.exp(-((y+55)**2)/290)
    }
    if(far)for(const [idx,y,z] of def){
      const [yy,zz]=arc(y,z)
      xyz[idx+1]=mix(y,yy,c);xyz[idx+2]=mix(z,zz,c)
    }
    for(const d of descriptors){
      const {x,y,z,len,r,drift,fan,thumb,tube}=d
      const spread=d.fan*s*(1-c)
      const loose=p=>unit(x+drift*p+Math.sin(spread)*p*len,y-len*p*Math.cos(spread),z-(2+Math.max(0,x)*.109)*p*p)
      const greetThumb=thumb&&closed?new T.CatmullRomCurve3([
        unit(-13,-12,-2),unit(-18,-23,-5),unit(-26,-38,-5),unit(-32,-51,-6),
        unit(-36,-65,-7),unit(-37,-78,-6),unit(-36,-86,-5)
      ],false,'catmullrom',.45):null
      // Open the thumb first, then oppose it around the top of the jar.
      const ab=clamp(c/.37), oppose=clamp((c-.37)/.63)
      const th=(p,m,q,n)=>{
        const g=p.lerp(m,ab*(2-ab)).lerp(q,oppose)
        return rest?g.lerp(n,rest):g
      }
      const thumbArc=thumb?new T.CatmullRomCurve3([
        unit(-13,-12,-2),
        unit(-18,-23,-5),
        th(unit(-26-4*s,-38,-8),unit(-25,-19,-15),unit(-23,-21,-16),unit(-26,-37,-11)),
        th(unit(-32-9*s,-51,-10),unit(-29,-12,-28),unit(-24,-15,-29),unit(-32,-51,-13)),
        th(unit(-34-15*s,-65,-12),unit(-30,-7,-43),unit(-21,-16,-44),unit(-35,-64,-14)),
        th(unit(-34-19*s,-79,-14),unit(-27,-5,-56),unit(-17,-21,-57),unit(-36,-77,-15)),
        th(unit(-33-21*s,-85,-15),unit(-24,-5,-65),unit(-13,-27,-66),unit(-35,-85,-17))
      ],false,'catmullrom',.45):null
      const point=thumb?(p)=>thumbArc.getPoint((p+.2)/1.2):(p)=>{
        if(c<.00001)return loose(p)
        // Integrate a bending finger along constant arc length.
        const a0=Math.asin((-55-y)/38), r=38-c*(.48*p+(x>20?1.5:0))+(lod===1?2.7:0)
        const angle0=a0*c, angle=angle0+p*len*Math.cos(spread)*c/r
        const yy=mix(y,-55-r*Math.sin(a0),c)+r/c*(Math.sin(angle0)-Math.sin(angle))
        const zz=mix(z,-39+r*Math.cos(a0),c)+r/c*(Math.cos(angle)-Math.cos(angle0))
        return unit(x+drift*p*(1-.49*c)+Math.sin(spread)*p*len,yy,
                   zz-(1-c)*(2+Math.max(0,x)*.109)*p*p)
      }
      for(const ring of tube){
        const {t,pts}=ring
        const mid=point(t),next=point(t+.002),prev=point(t-.002)
        if(rest&&ring.rest){
          mid.lerp(ring.rest[0],rest);next.lerp(ring.rest[1],rest);prev.lerp(ring.rest[2],rest)
        }
        if(closed){
          for(const [pt,p] of [[mid,t],[next,t+.002],[prev,t-.002]]){
            if(thumb)pt.lerp(greetThumb.getPoint((p+.2)/1.2),closed)
            else pt.x=mix(pt.x,x+[4.45,1.82,-1.73,-4.0][d.f]*p,closed)
          }
        }
        if(grip){
          mid.lerp(ring.pinch[0],grip);next.lerp(ring.pinch[1],grip);prev.lerp(ring.pinch[2],grip)
        }
        const v=next.sub(prev).normalize()
        const front=thumb?unit(-.83+.59*c,.31+.6*c,.61-1.05*c):unit(.006*x,0,1)
        if(grip)front.lerp(unit(0,mid.y+55,mid.z+50.5).normalize(),grip)
        const w=unit(0,0,0).crossVectors(front,v).normalize()
        const b=unit(0,0,0).crossVectors(v,w)
        // Bury the first cross section in the web of the hand. The tubes
        // emerge gradually as the knuckles curl toward the palm.
        const root=Math.max(rest,closed,grip)*clamp((.112-t)/.232)
        const width=1-(thumb?.57:.37)*root*root
        for(const [k,du,dv] of pts){
          const u=du*width,vv=dv*width
          xyz[k]=mir*(mid.x+u*w.x+vv*b.x+root*(thumb?3.6:-.09*x))
          xyz[k+1]=mid.y+u*w.y+vv*b.y
          xyz[k+2]=mid.z+u*w.z+vv*b.z-root*(thumb?0:1.34)
          if(grip){
            // Respect the raised lower trim. Pull pads to tangency, never
            // letting a vertex slip through the glass during the close.
            const a=xyz[k+1]+55,b=xyz[k+2]+50.5,rr=Math.hypot(a,b)
            const wall=(high?27.68:28.36)+(Math.abs(xyz[k]+19)<4?.46:0)
            if(rr<wall){
              const m=mix(1,wall/Math.max(rr,1e-6),Math.min(1,grip*3))
              xyz[k+1]=-55+a*m;xyz[k+2]=-50.5+b*m
            }
          }
        }
      }
    }
    attrs.needsUpdate=true;geo.computeVertexNormals()
  }
  h.userData.pose=pose
  pose()
  return h
}
;

// --- pumps.js ---
// Low court pump. Units in mm, ankle origin, +Z toward the toe.
// Each continuous ring follows the same last from heel through vamp to toe.
// The open throat and instep meet at a shared row of points.
function makePumps(side,lod=0){
 const root=new T.Group()
 root.name='Court pump · '+(side===1?'L':'R')
 const fine=lod===0,mid=lod===1
 const cos=Math.cos,sin=Math.sin,PI=Math.PI
 const mix=(a,b,t)=>a+(b-a)*t,morph=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
 const ink=new Map()
 function surface(name,roughness){
   const P=[],C=[],I=[]
   const put=(p,shade,ao=1)=>{
     if(!ink.has(shade))ink.set(shade,new T.Color(shade))
     const c=ink.get(shade)
     P.push(...p); C.push(c.r*ao,c.g*ao,c.b*ao)
     return P.length/3-1
   }
   // Clockwise from the heel, first on +X, then on -X.
   function strip(rows){
     for(let j=1;j<rows.length;j++){
       const a=rows[j-1],b=rows[j]
       for(let i=0;i<a.length;i++){
         const k=(i+1)%a.length
         I.push(a[i],b[i],a[k],a[k],b[i],b[k])
       }
     }
   }
   function bottom(points){
     const ids=points.map(p=>put(p,0x131215)),n=ids.length
     for(let j=0;j<n/2;j++){
       const l=ids[(n-j)%n],r=ids[j],rr=ids[j+1],ll=ids[n-1-j]
       if(l!==r)I.push(l,r,rr)
       if(ll!==rr)I.push(l,rr,ll)
     }
   }
   function finish(){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(P,3))
     g.setAttribute('color',new T.Float32BufferAttribute(C,3))
     g.setIndex(I);g.computeVertexNormals()
     const m=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness:.012,side:T.DoubleSide})
     const model=new T.Mesh(g,m)
     model.name=name
     model.castShadow=model.receiveShadow=true
     root.add(model)
   }
   return {put,strip,bottom,finish}
 }
 function circuit(table,ids){
   const forward=ids.map(j=>[table[j],1])
   return forward.concat(forward.slice(1,-1).reverse().map(([row])=>[row,-1]))
 }
 const leather=surface('Black calfskin · court shoe',.34),hose=surface('Stocking · instep',.82)
 const H=[
   // outsole Z, half width, Y; sidewall Z,X,Y; crest Z,X,Y; bound opening Z,X,Y
   [-59,0,-64,  -60,0,-39,  -56,0,-8,   -49,0,2],
   [-57,12,-64, -58,13,-39, -54,12,-8,  -47,10,1],
   [-51,22,-64, -52,23,-40, -49,22,-10, -42,19,-1],
   [-41,28,-64, -42,30,-41, -40,29,-14, -34,26,-4],
   [-28,31,-64, -28,33,-42, -28,33,-18, -23,30,-10],
   [-12,32,-64, -12,34,-43, -12,34,-22, -11,32,-15],
   [4,32,-65,    4,34,-46,    3,35,-28,   2,32,-21],
   [19,31,-69,  19,33,-49,   18,34,-33,  16,31,-27],
   [33,31,-75,  33,33,-55,   32,33,-40,  30,30,-34],
   [48,32,-83,  48,35,-62,   46,34,-46,  43,30,-40],
   [63,35,-90,  63,38,-69,   60,36,-52,  55,31,-45],
   [78,38,-94,  78,40,-73,   75,39,-57,  66,32,-46],
   [94,40,-95,  94,42,-75,   90,40,-60,  76,33,-49],
   [109,41,-95,109,43,-76,  102,40,-60,  85,32,-51],
   [124,41,-95,124,43,-76,  112,39,-60,  92,30,-53],
   [138,39,-94,138,41,-76,  121,37,-59,  97,27,-55],
   [150,34,-92,150,36,-75,  129,32,-58, 101,22,-56],
   [159,26,-90,159,28,-74,  136,24,-57, 104,16,-57],
   [165,15,-88,165,16,-73,  140,14,-56, 106,9,-58],
   [167,0,-87, 168,0,-73,   141,0,-56,  107,0,-58.5]
 ]
 const ids=fine?H.map((_,i)=>i):mid?[0,2,4,6,8,10,12,14,16,18,19]:[0,3,6,9,12,16,19]
 const last=circuit(H,ids)
 // The big toe sits towards the other foot. A smaller outward shift at
 // the waist rounds the outside quarter without widening the heel.
 function offset(z){
   const k=Math.max(0,Math.min(1,(z-73)/95))
   return side*(1.5*Math.exp(-(((z-48)/39)**2))-6.4*k*k*(3-2*k))
 }
 function point(z,w,y,s){return [s*w+offset(z),y,z]}
 const sole=(row,s,x,y,z)=>point(row[0]+z*(row[0]-53)/114,row[1]*x,row[2]+y,s)
 const stack=fine?[[.971,0,-.65,0x141417],[1.011,.9,.26,0x232226],[1.014,3.6,.44,0x2f2d31],[1.003,4.35,.09,0x19191d],[.979,4.95,-.61,0x151416]]:[[.983,0,-.38,0x171619],[1,4.95,0,0x202024]]
 leather.strip(stack.map(([x,y,z,c])=>last.map(([r,s])=>leather.put(sole(r,s,x,y,z),c))))
 leather.bottom(last.map(([r,s])=>sole(r,s,...stack[0])))
 const cap=last.map(([r,s])=>{
   const base=sole(r,s,...stack[stack.length-1])
   const edge=point(r[3],r[4],r[5],s)
   const crest=point(r[6],r[7],r[8],s)
   const rim=point(r[9],r[10],r[11],s)
   const tip=Math.max(0,Math.min(1,(r[0]-100)/60))
   const mid=morph(edge,crest,.49)
   mid[0]+=s*(.94+1.3*tip)
   mid[1]+=1.98*tip;mid[2]+=5.55*tip
   const fore=morph(edge,mid,.4),after=morph(mid,crest,.5)
   fore[0]+=s*.29*tip;fore[1]+=.72*tip;fore[2]+=1.32*tip
   after[1]+=1.36*tip;after[2]+=.69*tip
   const sweep=morph(crest,rim,.56)
   sweep[1]+=tip*1.52
   const trim=morph(crest,rim,.9)
   trim[1]+=1.0;trim[0]+=.55*s
   const bound=rim.slice();bound[1]+=.82
   const lip=[rim[0]-.95*s*Math.min(1,r[10]/9),rim[1]-.62,rim[2]-.012*(rim[2]-12)]
   return [base,morph(base,edge,.14),edge,fore,mid,after,crest,sweep,trim,bound,lip]
 })
 const shades=[0x19181c,0x29272b,0x29282b,0x2b2a2f,0x2e2d32,0x302f33,0x333136,0x29282d,0x211e23,0x39353a,0x171519]
 const rows=fine?[0,1,2,3,4,5,6,7,8,9,10]:mid?[0,2,4,6,9,10]:[0,2,6,10]
 leather.strip(rows.map(i=>cap.map(ps=>leather.put(ps[i],shades[i]))))
 // Heel is inset from the quarter, slightly tapered, with a ground-level lift.
 const heel=[[ -56,0 ],[-54,12],[-48,21],[-39,26],[-26,27],[-13,26],[-5,24],[-1,20],[0,0]]
 const heelPath=circuit(heel,fine?[0,1,2,3,4,5,6,7,8]:mid?[0,2,4,7,8]:[0,3,7,8])
 const heelRows=fine?[[.79,-95,0x17151a],[.82,-94,0x29272b],[.82,-91,0x302e32],[.81,-90,0x17151a],[.855,-83,0x242226],[.92,-70,0x28262a],[1,-65,0x1d1c20],[1,-62,0x141316]]:[[.82,-95,0x18171a],[1,-62,0x242226]]
 const heelPoint=(z,w,s,k,y)=>[s*w*k,y,(z+26)*k-26]
 leather.strip(heelRows.map(([k,y,c])=>heelPath.map(([[z,w],s])=>leather.put(heelPoint(z,w,s,k,y),c))))
 leather.bottom(heelPath.map(([[z,w],s])=>heelPoint(z,w,s,...heelRows[0])))
 leather.finish()
 // Follow the exposed foot back towards an ellipse within the calf.
 // The positive Z rise flattens out towards the toes. The uppermost ring
 // overlaps the animated stocking rather than leaving a moving seam.
 const fabric=fine?[[0,0xc08d77],[.048,0xe9b79c],[.18,0xf5c9ae],[.39,0xf7ceb3],[.62,0xf9d3bb],[.80,0xf4c9af],[.96,0xf3c7ae],[1,0xf3c7ae]]:mid?[[0,0xd5a38a],[.32,0xf9d1b6],[.7,0xf7cdb5],[1,0xf2c7af]]:[[0,0xe7b9a2],[1,0xf5ceb6]]
 hose.strip(fabric.map(([t,color])=>cap.map((ps,j)=>{
   const p=ps[10],s=last[j][1],r=last[j][0]
   const a=Math.atan2(s*r[10]/32,r[9]/(r[9]>0?90:49))
   const c=cos(a),u=Math.max(0,c),front=u*u
   const x=mix(p[0],23.8*sin(a),t)+s*Math.min(1,r[10]/18)*sin(PI*t)*.8
   const y=mix(p[1],17,t**(1+.18*front))
   const z=mix(p[2],28*c,1-(1-t)**(1.12+.63*front))
   return hose.put([x,y,z],color,.96+.04*u)
 })))
 hose.finish()
 // Blend the last section into the stocking on the shin. The ankle is
 // slightly oval, and carries the same warm front light as the leg mesh.
 const instep=root.children[1].geometry
 const attr=instep.attributes,a=attr.position,ns=attr.normal,cs=attr.color
 const flesh=new T.Color(0xf4c9b2),lit=new T.Color(0xffe2c9)
 for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
   const s=Math.min(1,Math.max(0,(y+21)/28))
   if(!s)continue
   const t=s*s*(3-2*s)
   const normal=new T.Vector3(x/(26*26),0,z/(32*32)).normalize()
   const tip=new T.Vector3().fromBufferAttribute(ns,i).lerp(normal,t).normalize()
   ns.setXYZ(i,tip.x,tip.y,tip.z)
   const c=flesh.clone().lerp(lit,.48*Math.max(0,normal.z)).multiplyScalar(.91)
   cs.setXYZ(i,mix(cs.getX(i),c.r,t),mix(cs.getY(i),c.g,t),mix(cs.getZ(i),c.b,t))
 }
 return root
}
;

// --- tailoring.js ---
function chain(a,b,l1,l2,pole){
 let u=b.clone().sub(a),dist=u.length();u.normalize()
 let v=pole.clone().addScaledVector(u,-u.dot(pole)).normalize()
 let w=(dist*dist+l1*l1-l2*l2)/(2*dist)
 return a.clone().addScaledVector(u,w).addScaledVector(v,sqrt(max(0,l1*l1-w*w)))
}
// The sleeve has a clipped crown and a continuously turning centre line.
// t runs from shoulder 0 through elbow 1 to wrist 2. Samples are concentrated
// at the bend so the radius can change without a knee in the silhouette.
const sleeveProfile=[
 [-.195,1,1],[-.183,17,25],[-.157,26,40],[-.111,32,49],[-.051,36,54],
 [0,38,56],[.081,39,58],[.17,39,58],[.29,38.7,56],[.41,38,54],
 [.53,37.5,52.8],[.62,38.2,52],[.685,39.2,51.7],[.738,40,51.3],
 [.783,41,50.8],[.825,41.4,50.3],[.864,42.1,49.9],[.901,42.4,49.6],
 [.935,42.7,49.3],[.969,43,49.2],[1,43.5,49.2],[1.031,43.8,49.3],
 [1.065,44,49.3],[1.103,44,49],[1.144,43.6,48.3],[1.19,43,47.7],
 [1.241,42,46.7],[1.295,41.3,46],[1.363,40,44.7],[1.45,39,43.5],
 [1.57,37.5,41.9],[1.71,36.1,40.2],[1.84,35.2,39.1],[1.925,35,38.8],
 [1.968,35,38.9],[1.988,35.5,39.2],[1.997,35,38.9],[2,33,36.9],[2,27,30],[2,.2,.2]]
// 2d. Preserve the tailored crown. The cloth is under light tension all the
// way from the bicep to the cuff. No ring at the elbow, no extra piping.
for(const row of sleeveProfile){
 const t=row[0]
 if(t<=.081){
  row[1]*=.950;row[2]*=.839
 }else if(t<2){
  const k=(t-.081)/1.919
  row[1]=37.05-7.63*k+.68*Math.sin(Math.PI*k)
  row[2]=48.66-15.62*k+.68*Math.sin(Math.PI*k)
 }else{
  row[1]*=.888;row[2]*=.884
 }
}
const legProfile=[
 [-.12,48,59],[0,68,83],[.25,67,77],[.44,62,73],[.63,57,69],[.81,52,61],[.91,49,56],[.98,47,54],[1,47,54],[1.07,45,50],[1.16,44,50],[1.24,46,52],[1.34,46,53],[1.46,44,50],[1.64,37,45],[1.79,30,38],[1.88,26,33],[1.95,26,32],[2,27,32],[2.06,26,31],[2.075,22,23]]
// Slightly leaner knee and calf, blending into the unchanged loafer opening.
for(const q of legProfile){
 const t=q[0],k=smooth(.6,1,t)*smooth(1.99,1.72,t)
 q[1]*=1-.083*k;q[2]*=1-.068*k
}
function limb(parent,lod,side,arm,id,job,personSkin){
 let near=!lod,middle=lod===1,N=arm?[24,12,5][lod]:[17,9,5][lod],D=arm?sleeveProfile:legProfile
 let rows=near?D.slice():(arm?(middle?[0,3,5,8,11,14,17,20,23,26,29,31,34,37,39]:[1,6,10,15,20,25,30,37]):(middle?[1,4,6,8,10,12,14,15,17,18,20]:[6,10,13,19])).map(k=>D[k])
 
 const trouser=!arm&&!job.skirt
 const short=id==='cinema'?.71:id==='cleaner'?.74:id==='cook'?1.68:2
 if(trouser){
   rows=[[-.135,68,94],[-.05,70,108],[0,74,108],[.14,75,114],[.21,75,113],[.30,74,110],[.35,72,108],[.39,71,106],[.435,70,105],[.49,69,100],[.56,67,96],[.62,66,93],[.71,63,87],[.88,59,79],[.96,58,74],[1,58,72],[1.09,57,72],[1.24,57,72],[1.34,56,73],[1.55,55,70],[1.76,54,66],[1.89,54,68],[1.95,55,67],[2,55,68],[2.035,55,68],[2.043,52,65],[2.01,51,64]]
   const heavy=['tech','park','cook','cleaner'].includes(id)
   if(lod)rows=sample(rows,lod===2?4:2)
   for(const a of rows){
     const t=a[0],k=smooth(0,.85,t)
     a[1]*=1+(heavy?.057:id==='brand'?.09:id==='office'?-.058:0)*k
     a[2]*=1+(heavy?.024:-.043)*k
   }
   N=[32,16,8][lod]
 }
 if(arm && short<2){
   rows=rows.filter(a=>a[0]<short-.046||a[0]>short+.04)
   rows.push([short-.02,37,45],[short,36.5,44.7],[short+.002,32,38])
   if(id==='cleaner')rows.push([.865,32,39],[.869,32,39.5])
   rows.sort((a,b)=>a[0]-b[0])
   rows=rows.map(([t,r,h])=>t<short+.003?[t,r,h]:[t,r*(.86-.092*smooth(short,2,t)),h*(.857-.086*smooth(short,2,t))])
 }
 if(arm&&id==='park'){
  for(let t of [.62,1.65]){
    let r=37-3.9*t,h=49-8*t
    rows.push([t-.049,r,h],[t-.047,r+.5,h+.5],[t+.047,r+.5,h+.5],[t+.049,r,h])
  }
  rows.sort((a,b)=>a[0]-b[0])
 }
 const fittedArm=near&&arm&&id!=='cleaner'
 let sleeveCut=null
 if(fittedArm){
   const cloth=col(job.sleeve||job.coat)
   // Front & side sections (mm) at upper arm, elbow, cuff. The last
   // two values are the bias and crown inset on the corresponding cloth.
   const [ua,ud,el,ed,wr,wd,bias,inset]={
    brand:    [36.4,48,32.5,39,28,31,.73,7],
    desk:     [37.4,50,35.6,42,33,37,.88,6],
    security: [36.1,46,35,43,29,34,.74,5],
    valet:    [38.2,50,36.5,43,28,32,1.09,7],
    park:     [36.8,48,39.1,45,30,34,.93,5],
    tech:     [37.1,49,38.8,45,30,34,1.18,5],
    office:   [39,53,39,45,29,33,1.02,6],
    cinema:   [39.6,51,30,34,18.7,22,.68,8],
    cook:     [39.8,52,37.8,44,19.5,23,.91,7]
   }[id]
   const tee=id==='cinema',chef=id==='cook',knit=id==='brand'||id==='office'
   const heavy=id==='park'||id==='tech',closed=id==='desk'||id==='security'
   const patch=id==='security'||heavy
   const cap=sleeveProfile.slice(0,6).map(([t,r,z],i)=>[t,r*(ua/37.5),z*(ud/48)])
   const cut=tee?.539:chef?1.621:2,hem=tee?.464:chef?1.363:knit?(id==='office'?1.78:1.85):1.84
   const biasLine=tee?1:chef?1.15:0
   N=id==='park'?18:20
   rows=cap
   // Below the deltoid the fabric hangs clear of the inside of the arm.
   const contour=(t,gain=0)=>{
    const fall=smooth(.23,1,t),slack=smooth(1.05,1.97,t)
    const tuck=bell(t-.58,.22),plump=bell(t-.163,.25)
    const ease=heavy||id==='valet'||knit?1:0
    let dr=tee?8.5*t:chef?1.01*sin(PI*t):1.76*ease*bell(t-1.66,.19)
    const underarm=mix(ua,el,fall)+.73*plump-.67*tuck
    let r=mix(underarm,wr,slack)+dr,h=mix(mix(ud,ed,fall),wd,slack)+dr-.7*tuck
    if(chef){r=mix(r,37.5,smooth(1.19,1.36,t));h=mix(h,42,smooth(1.19,1.36,t))}
    if(patch&&t<.51){r=Math.min(36.6,r);h=Math.min(46,h)}
    return [t,r+gain,h+gain]
   }
   for(let t of [.073,.161,.258,.348,.432,.534,.643,.731,.815,.887,.947,.998,1.060,1.13,1.21,1.302,1.42,1.54,1.64,1.728,1.78,1.841,1.92])
     if(t<hem-.038)rows.push(contour(t))
   for(let t of [hem-.029,hem-.011,hem,hem+.010])rows.push(contour(t,tee?0:chef?t<hem?-.94:2:closed?0:t<hem-.012?1.5:-1.2))
   if(id==='park'){
    rows=rows.filter(([t])=>abs(t-.62)>.054&&abs(t-1.65)>.054)
    for(let center of [.62,1.65]){
     for(let k of [-.049,-.047,.047,.049])rows.push(contour(center+k,abs(k)<.048?.52:0))
    }
    rows.sort((a,b)=>a[0]-b[0])
   }
   let skinIndex=Infinity
   if(tee||chef){
    if(chef)rows.push([1.388,41,46],[1.49,40.6,45])
    const a=tee?45.6:39,b=tee?56:44
    rows.push([cut-.014,a,b],[cut,a,b],[cut+.005,a-1,b-1],[cut-.001,a-4,b-4],[cut-.027,a-5,b-5])
    skinIndex=rows.length
    if(tee)rows.push([.45,32,39],[.53,31,38],[.598,30.2,37.6],[.741,29.9,36],[.85,29,35],[.946,28,34],[1.017,28,33],[1.089,29,34],[1.167,30.3,34],[1.272,31,34.6],[1.421,28.9,33],[1.58,26,30])
    else rows.push([1.53,26,31],[1.625,25,30],[1.695,24.5,29])
    rows.push([1.743,22.6,26.8],[1.877,20.4,23.8],[1.979,wr,wd],[2.018,wr-1,wd-1])
   }else{
    rows.push([mix(hem,2,.45),wr+.6,wd+.6],[1.965,wr+.23,wd+.25],[1.989,wr+.12,wd+.15],[1.998,wr,wd],[2,wr-2,wd-2],[2,19,24],[2,.15,.15])
   }
   // Crease ridges are local to one panel. No radial pleats around a joint.
   const field=[]
   for(let i=0;i<rows.length;i++){
    const [t,r,h]=rows[i],skin=i>=skinIndex,k=smooth(-.12,.38,t)
    for(let j=0;j<N;j++){
     const a=tau*j/N,s=side*sin(a),c=cos(a),front=max(0,c),back=max(0,-c)
     let delta=0,lift=0,light,shade
     if(skin){
       const bulge=bell(t-1.25,.26),tendon=bell(t-1.78,.23)
       delta=bulge*(1.21*cos(2*a)+.84*c-.87*s)+tendon*(.87*sin(3*a)+.55*cos(5*a))
       light=.932+.042*c+.024*delta-.33*bell(t-cut+.04,.085)-.028*tendon
       shade=col(personSkin).multiplyScalar(light)
     }else{
       const tail=smooth(hem-.005,hem-.22,t)
       const upper=bell(s+.4+.48*(t-.19),.175)*bell(t-.255,.253)
       const pinch=bell(s+.74-.53*t,.21)*bell(t-.53,.27)
       const inside=bell(s+.34,.58)*front,outer=bell(s-.65,.42)
       const pull=bell(t-.838+.142*s,.043)*inside+.67*bell(t-.725-.149*s,.069)*outer
       const bow=bell(t-1.013-.142*s,.052)*inside+.63*bell(t-1.05-.159*c,.051)*max(0,s)
       const sideCrease=bell(t-1.38+.16*c,.081)*max(0,-s)+bell(t-1.61-.18*s,.064)*front
       const aft=bell(t-1.125-.16*s,.054)*back
       const tuck=bell(t-hem+.094,.105)*(1.18*sin(5*a+7*t)+.82*cos(7*a-3*t))
       const shadeFold=(4.36*pull+4.87*bow+1.95*aft+2.06*sideCrease)*bias
       let grain=sin(3*a+1.1*t)*.71+.7*sin(5*a-.36*t)+.32*cos(7*a+2*t)
       delta=k*tail*(bias*grain*1.4-2.45*upper-1.99*pinch-shadeFold+(closed?0:tuck*bias))
       if(patch&&s>.42&&t<.56)delta*=.17
       lift=biasLine*(tee?9*s+2.5*cos(2*a):3*s+1.55*c)*smooth(hem-.24,hem,t)
       if(id==='park'&&t>.32)lift+=6*s+.83*c
       const cuff=smooth(hem-.12,hem,t)
       light=.921+.037*cos(3*a+t)+.034*c+.021*delta-.13*upper-.098*pinch-.037*shadeFold-.077*k*max(0,-s)
       if((tee||chef)&&i>skinIndex-4)light*=.59
       if(heavy||knit||id==='valet')light*=1-.115*bell(t-hem+.01,.013)+.054*cuff
       if(chef)light*=1-.11*bell(t-hem+.02,.031)
       if(t===2&&r<25)light*=.47
       if(id==='park'&&(abs(t-.62)<=.048||abs(t-1.65)<=.048))shade=col(0xd2d3d3).multiplyScalar(.937+.064*grain)
       else if(chef&&abs(t-hem)<.009)shade=col(0xb89b6d)
       else shade=cloth.clone().multiplyScalar(light)
     }
     field.push({delta,lift,shade})
    }
   }
   sleeveCut={field,skinIndex,inset,cut,hem,tee,chef,knit,heavy,closed,bias}
 }
 const sleeveGuard=near&&arm&&id==='cleaner'
 const cutTrouser=near&&trouser
 const easeTable={
   brand:[1.045,.949,1.037,.39,.88],security:[1,.966,1.14,.53,1.03],valet:[1,.932,1.10,.54,1.04],
   park:[1.03,1.06,1.12,1.13,1.06],tech:[1.05,1.033,1.09,1.14,1.08],cook:[1.01,1.046,1.08,.81,1],
   office:[.97,.956,1.04,.56,.96],cinema:[1.01,.99,.81,.91,.9],cleaner:[1,1,1,1,1]}
 const [thighScale,calfScale,ankleScale,breakSize,lengthwise]=easeTable[id]||[1,1,1,1,1]
 const fitted=cutTrouser&&id!=='cleaner',jogger=id==='cinema',pressedCut=breakSize<.61
 const sock=fitted&&(id==='brand'||jogger)
 
 const drape=[]
 if(cutTrouser){
   const leg=[[-.135,68,94],[0,74,110],[.14,75,114],[.28,74,110],[.435,69,103],[.62,66,92],[.78,65,84],
    [.89,60,77],[1,58,72],[1.1,56,70],[1.22,57,72],[1.33,56,73],[1.47,56,70],[1.68,52,62],[1.76,50,59],
    [1.82,51,60],[1.88,50,58],[1.94,47,57],[1.99,45,56],[2.003,45,56],[2.008,43,54],[1.998,41,51]]
   rows=[-.135,-.05,0,.15,.27,.36,.445,.53,.63,.71,.81,.90,.96,1.01,1.058,1.105,1.15,1.24,1.35,1.46,1.57,1.65,1.70,1.742,1.772,1.807,1.842,1.88,1.914,1.95,1.984,1.99,2.003,2.008,1.998].map(t=>section(leg,t))
   if(fitted){
    for(const row of rows){
     const t=row[0],waist=smooth(.1,.57,t),low=smooth(.65,1.27,t),ankle=smooth(1.43,2,t)
     const curve=mix(1,mix(mix(thighScale,calfScale,low),ankleScale,ankle),waist)
     row[1]*=curve; row[2]*=mix(1,curve*.57+.43,low)
     if(jogger)row[1]+=5*bell(t-1.72,.108)
    }
    if(sock){
      rows=rows.filter(r=>r[0]<1.949)
      if(jogger)rows.push([1.949,41,50],[1.952,35,44],[1.965,34,43],[1.987,34,43],[1.994,33,42],[1.998,30,34],[2,27,32],[2.012,26,32],[2.037,25,31])
      else rows.push([1.948,48,59],[1.955,48,59],[1.962,48,59],[1.965,46,57],[1.965,27,34],[1.964,27,34],[1.98,26,32],[2,26,32],[2.032,26,31],[2.07,26,31])
    }
   }
   N=28
   for(const [t] of rows)for(let j=0;j<N;j++){
     const w=tau*j/N,x=sin(w)*side,z=cos(w),front=max(z,0),back=max(-z,0),asym=side*.017
     const trough=bell(t-1.84+x*(.073+asym),.035)*front
     const notch=bell(t-1.77-x*.077,.038)*front*max(.28,.5-.5*x)
     const crease=bell(t-1.07-.135*x-asym,.058)*(.64*front+.80*back)
     const legBreak=bell(t-1.02+.091*x,.035)*back
     const tuck=bell(x-.21+sin(t*4+asym)*.235,.176)*front
     const pressed=bell(x+.13*sin(t*3.55),.125)*front
     const seam=bell(z,.102)*smooth(.68,.44,t)*.6+bell(z,.10)*smooth(.38,.74,t)
     const waves=sin(5*w+.8*t+sin(t*6)*.66)+.3*sin(9*w+2*t)
     const falloff=smooth(.48,.85,t)
     const rise=bell(t-1.90+.063*x,.041)*front
     const relief=(2.25*waves-2.65*tuck+2*pressed-1.5*seam-6.2*crease-4*legBreak-6.8*trough-5.1*notch+3.9*rise)*falloff
     const shade=.96+relief*.02-.103*seam-.112*tuck-.205*(trough+notch+legBreak)-.182*crease+.139*pressed-.16*bell(t-1.99,.018)-.12*bell(t-.72,.15)-.14*max(0,-x)
     const seamPin=bell(x-.04,.139)*smooth(.32,.58,t)*front
     const slant=bell(t-.44+x*.096,.036)*front
     const press=(pressedCut?3.12:1.49)*seamPin
     const bend=1-smooth(1.81,1.948,t)
     drape.push(fitted?[relief*breakSize-3.1*slant+press*(jogger?bend:1),.99+(shade-1)*(.59+breakSize*.41)+.058*press-.175*slant-.1*bell(t-.19,.065)-.083*seam]:[relief,shade])
   }
 }
 const cloth=col(job.sleeve||job.coat)
 let reglan
 if(sleeveGuard){
   // Profile coordinates from the front and side of the cleaning uniform.
   // Separate turned hem, bare arm, and elasticated sleeve guard, all
   // sharing one animated position buffer. No material swap on bare skin.
   N=18
   const shortCut=[
    [-.195,1,1],[-.183,17,25],[-.157,27,40],[-.111,33,52],[-.051,37,57],
    [0,38,58],[.096,39,58],[.195,41,58],[.288,42,57],[.378,43,56],
    [.451,45,55],[.515,46,55],[.548,47,55],[.555,47,55],[.562,47.5,55.4],
    [.625,49,57],[.635,49,57],[.639,47,55],[.608,43.5,52]
   ]
   const bare=[[.52,31,40],[.616,32,40],[.686,32.5,40],[.768,32,39],[.851,31,38],
    [1.08,30,34],[1.56,24,25],[2.01,19,20]]
   const cotton=[
    [.757,31,36],[.754,32.9,40],[.756,34,41],[.786,34.6,41.3],[.794,34,41],[.802,34.8,41.9],
    [.838,36.8,43],[.871,37,43],[.907,37.1,42.5],[.94,37.1,42],[.971,36.1,41],
    [1.005,35.6,40.8],[1.035,35.5,41.5],[1.069,35.4,41.4],[1.108,35.8,41.3],[1.165,36.6,41.5],
    [1.249,36.9,40.3],[1.34,36.4,39.6],[1.43,35.2,38.1],[1.51,34.3,37],[1.587,32.9,36.2],
    [1.649,31.4,35],[1.704,31.9,34.9],[1.759,32.6,35.9],[1.814,33.1,36],[1.856,32.7,35],
    [1.905,29.7,32],[1.926,26.5,28],[1.932,25.7,27],[1.94,26,27.1],[1.982,25,26],
    [1.99,25,26],[1.994,23.9,25],[1.988,19,19]
   ]
   rows=[...shortCut,...bare,...cotton]
   reglan={coat:shortCut.length,guard:shortCut.length+bare.length,field:[]}
   for(let i=0;i<rows.length;i++){
    const [t,r,h]=rows[i],cap=i<reglan.coat,armhole=cap?0:i<reglan.guard?1:2
    for(let j=0;j<N;j++){
     const a=tau*j/N,s=side*sin(a),c=cos(a),b=side*.018
     let d=0,e=0,light=.95,shade
     if(cap){
      const inner=bell(s+.545-.46*t,.21)*smooth(-.1,.25,t),k=smooth(-.08,.32,t)
      const tuck=bell(s+.58-.70*t,.135)*bell(t-.37,.20)*max(c,0)
      d=k*(1.4*cos(4*a-.9*t)+.83*sin(6*a+t)) - 3.6*inner - 2.6*tuck
      // The outer edge is raised; the front of the hem cups the upper arm.
      e=(10*s+2*c+3.4*cos(a*2-.7))*smooth(.08,.54,t)
      light=.905-(.154*inner+.14*tuck)+d*.014-.096*smooth(.15,-.84,s)*k
      if(i===13)light*=.56
      if(i===14)light*=1.08
      if(i>16)light*=.44
      if(i===16)light*=.65
      shade=cloth.clone().multiplyScalar(light)
     }else if(armhole===1){
      const shadow=.35*bell(t-.586,.093)+.15*bell(t-.784,.036)
      shade=col(personSkin).multiplyScalar(.94-shadow)
     }else{
      const upper=smooth(.795,.864,t),lower=smooth(1.935,1.868,t),free=upper*lower
      const gather=bell(t-.831,.075)+bell(t-1.873,.068)
      const crimp=sin(a*8+t*3.8+side*.55)+.61*sin(5*a-1.8*t-.68)
      // Compression folds taper across one face only, never full rings.
      const low=bell(t-(.982-.061*s+b),.028)*bell(s+.16,.54)*max(0,c)
      const high=bell(t-(.908+.074*s+b),.031)*bell(s+.37,.65)*max(0,c)
      const oblique=bell(t-(1.608-.156*s+b),.061)*bell(s+.46,.55)*max(0,c)
      const reverse=bell(t-(1.747+.19*c-b),.048)*bell(c-.14,.61)*max(0,s)
      const rear=bell(t-(.944-.089*s-b),.061)*max(0,-c)
      const groove=low+high+.91*oblique+.93*reverse+rear
      d=free*(2.17*gather*crimp+1.77*sin(3*a+2*t)+.92*sin(5*a-3.1*t)+.52*sin(7*a+2*t)-4.1*groove)
      e=(1.9*cos(a*2+.4)+2.7*s*cos(t*2.5))*(1-.74*free)
      light=.916+.032*cos(3*a+.7*t)+.043*c+d*.022-.15*groove+.049*crimp*gather-.073*(1-free)-.04*max(0,-s)
      const j2=i-reglan.guard
      if(j2===0||j2===33)light*=.53
      if(j2===1||j2===4||j2===28||j2===31)light*=.68
      if(j2===2||j2===5||j2===29)light*=1.08
      shade=col(0xf4f1e9).multiplyScalar(light)
     }
     reglan.field.push({d,e,shade})
    }
   }
 }
 let m=mat(0xffffff,arm?.97:.79,0,{side:T.DoubleSide})
 if(fittedArm){
   const {cut,hem,tee,chef,heavy,knit,closed,bias}=sleeveCut
   // The drawing's localised seams and shadows in cloth coordinates. This
   // single pattern follows the flexing surface, including the reflected arm.
   const clothAtlas=parent._armAtlas||texture(128,512,g=>{
    g.fillStyle='#fff';g.fillRect(0,0,128,512)
    const dark=['brand','tech','security','park','cinema'].includes(id)
    const ink=dark?'#16131a':'#6c5b4e'
    const Y=t=>(t+.23)*224
    g.save()
    g.beginPath();g.rect(0,0,128,Y(cut)-.3);g.clip()
    function line(a,b,c,d,width,alpha,color=ink){
     g.strokeStyle=color;g.lineWidth=width;g.globalAlpha=alpha
     g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()
    }
    function crease(x,t,x2,t2,w,strength,sg){
     g.save()
     let dx=x2-x,dy=Y(t2)-Y(t),dist=Math.hypot(dx,dy)
     g.translate(x,Y(t));g.rotate(Math.atan2(dy,dx));g.scale(dist,w*sg)
     const gradient=g.createLinearGradient(0,-.39,0,1.21)
     gradient.addColorStop(0,'rgba(57,48,38,0)')
     gradient.addColorStop(.34,'rgba(57,48,38,.96)')
     gradient.addColorStop(1,'rgba(144,125,107,0)')
     g.globalAlpha=strength*(dark?1.25:.91)
     g.fillStyle=gradient
     g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.31,-.31,.78,-.08,1,.28);g.bezierCurveTo(.63,.10,.4,2.02,0,0);g.fill()
     g.strokeStyle=ink;g.lineWidth=.049
     g.beginPath();g.moveTo(.05,-.04);g.quadraticCurveTo(.55,-.3,.93,.19);g.stroke()
     g.restore()
    }
    const edge=Y(hem)
    // Shoulder panel and a directional underarm fold.
    crease(20,.46,46,.014,16,.17,1)
    crease(32,.47,53,.215,10,.13,1)
    crease(117,.07,103,.49,10,.08,1)
    if(tee){
      line(0,edge,128,edge,1.3,.49)
      line(0,edge+2.1,128,edge+2.1,.8,.31)
      crease(96,.083,92,.461,12,.14,-1)
    }else{
      const pull=chef?.73:heavy?.96:closed?1.22:id==='brand'?1.3:1.06
      g.save()
      g.translate(0,Y(.94))
      g.transform(1,chef?.16:id==='brand'?-.058:id==='security'?.086:heavy?.11:0,0,heavy?1.22:chef?.86:id==='valet'?1.11:1,0,0)
      g.translate(0,-Y(.94))
      // Fan out from the inner arm. No horizontal seam at the elbow.
      crease(20,.796,54,.654,11,.16*pull,1)
      crease(24,.896,79,.811,13,.225*pull,1)
      crease(19,.927,95,.944,13,.31*pull,-1)
      crease(26,.964,79,1.061,13,.24*pull,1)
      crease(42,1.095,91,1.055,11,.132*pull,1)
      crease(106,.906,90,.716,13,.137*pull,-1)
      g.restore()
      if(closed||knit){
       crease(103,1.22,41,1.105,14,.156*pull,1)
       crease(114,.84,64,.63,15,.123*pull,-1)
      }
      if(heavy||id==='valet'||id==='office'){
       crease(108,1.16,54,1.31,15,.21,1)
       crease(99,1.183,45,1.105,14,.2,-1)
       crease(29,1.425,65,1.337,13,.16,1)
       crease(108,1.475,78,1.554,9,.14,1)
       crease(16,hem-.15,49,hem-.023,11,.198,-1)
       crease(94,hem-.013,67,hem-.19,10,.154,1)
       crease(103,hem-.042,89,hem-.154,9,.17,-1)
      }
      if(!closed){
       line(0,edge-.36,128,edge-.36,1.63,chef?.84:.56,chef?'#c6a66a':ink)
       line(0,edge+1.78,128,edge+1.78,.75,.28)
      }
      if(knit){
       for(let j=0;j<38;j++){
        const x=64+54*Math.sin(Math.PI*(j/38-.5))
        line(x,id==='brand'?22:edge+2,x,510,.99,id==='brand'?.168:.28)
       }
      }
    }
    g.restore()
   })
   parent._armAtlas=m.map=clothAtlas
 }
 if(sleeveGuard){
   // One 128x512 fold atlas shared by the two sleeves, generated once per
   // pattern. Each tapered crease ends along the grain instead of crossing it.
   const foldMap=parent._sleeveMap||texture(128,512,g=>{
    g.fillStyle='#ffffff';g.fillRect(0,0,128,512)
    function pinch(x,y,dx,dy,w,opacity=.21,sg=1){
     g.save()
     const L=Math.hypot(dx,dy)
     g.translate(x,y);g.rotate(Math.atan2(dy,dx));g.scale(L,sg*w)
     const grad=g.createLinearGradient(0,-.4,0,1.45)
     grad.addColorStop(0,'rgba(85,61,43,0)')
     grad.addColorStop(.36,'rgba(85,61,43,1)')
     grad.addColorStop(.74,'rgba(152,124,101,.56)')
     grad.addColorStop(1,'rgba(158,141,123,0)')
     g.fillStyle=grad;g.globalAlpha=opacity*.86
     g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.39,-.25,1,.36);g.bezierCurveTo(.72,.41,.3,2.08,0,0);g.fill()
     g.lineWidth=.055;g.strokeStyle='#785d42';g.globalAlpha=opacity*.76
     g.beginPath();g.moveTo(.02,.02);g.quadraticCurveTo(.45,-.18,.92,.29);g.stroke()
     g.restore()
    }
    pinch(25,179,24,-86,15,.21,1)
    pinch(18,191,26,-47,10,.18,1)
    pinch(106,86,-13,97,10,.14,1)
    pinch(19,148,16,-54,6,.20,-1)
    pinch(22,265,55,-19,10,.32,1)
    pinch(26,271,53,5,8,.29,1)
    pinch(38,254,16,-24,8,.25,1)
    pinch(34,282,38,-3,12,.16,1)
    pinch(87,279,27,-27,9,.16,-1)
    pinch(23,429,34,-68,9,.24,1)
    pinch(20,445,28,-43,10,.17,1)
    pinch(110,395,-15,67,15,.13,1)
    pinch(84,459,23,-23,10,.19,-1)
    for(let i=0;i<7;i++){
      const x=22+i*13,z=i*2.6
      pinch(x,230,-10*cos(z),13+6*sin(z),7,.25,1)
      pinch(x,484,-7*sin(z),-16-8*cos(z),8,.32,1)
      pinch(x,484,6*cos(z),-11-4*sin(z),3,.25,-1)
    }
    for(let y of [227,483])for(let x=14;x<115;x+=3){
     g.fillStyle='rgba(90,59,40,.25)';g.fillRect(x,y,1,.7)
    }
   })
   parent._sleeveMap=m.map=foldMap
 }
 if(cutTrouser){
 const cotton=parent._trouserMap||texture(192,512,(g,w,h)=>{
   g.fillStyle='#fdfdfd';g.fillRect(0,0,w,h)
   function paint(d,shade,opacity){
    g.fillStyle=shade;g.globalAlpha=opacity*.81*breakSize;g.fill(new Path2D(d))
   }
   paint('M0 198Q44 253 54 311 Q31 230 0 172','#878787',.36)
   paint('M186 188Q170 234 160 302 L178 249L174 275Z','#969696',.55)
   paint('M83 216Q109 281 96 356 L93 270Z','#a0a0a0',.37)
   paint('M118 282Q131 333 143 334L124 325Z','#898989',.44)
   paint('M62 226Q39 296 22 294Q46 285 62 226','#888888',.69)
   paint('M109 314Q91 319 74 362Q85 326 109 314','#8c8c8c',.43)
   paint('M140 299Q155 402 54 449Q145 416 140 299','#878787',.51)
   paint('M8 367Q18 421 87 453Q25 430 8 367','#858585',.47)
   paint('M30 447Q88 480 149 458Q70 497 30 447','#858585',.57)
   paint('M50 478L150 434L101 440Z','#8a8a8a',.37)
   paint('M9 488Q29 463 26 430L38 460Z','#818181',.52)
   paint('M160 413Q128 460 150 479L154 457Z','#8d8d8d',.47)
   g.fillStyle='#676767';g.globalAlpha=.30;g.fillRect(12,0,2,512)
   g.fillStyle='#333333';g.globalAlpha=.75;g.fillRect(0,491,192,2)
 })
 m.map=parent._trouserMap=cotton
 }
 let mesh=grid(parent,m,N,rows.length-1,(u,v,i)=>{
  let [t,r,b]=rows[i],a=tau*u
  let c
  if(arm){
   // Long, low contrast thread shading follows the grain rather than the joint.
   let val=.856+.059*cos(3*a+.12*t)+.018*sin(4*a-.38*t)
   val*=1-.075*smooth(1.87,2,t)
   c=cloth.clone().multiplyScalar(t===2&&r<28?.36:val)
   if(t>short)c=col(id==='cleaner'&&t>.867?0xf9f8f0:personSkin).multiplyScalar(.93+.07*cos(a))
   if(id==='park'&&(abs(t-.62)<=.048||abs(t-1.65)<=.048))c=col(0xd1d1ce)
  }else if(cutTrouser){c=col(fitted?job.pants:0x4b4a4e).multiplyScalar(drape[i*N+Math.round(N*u)][1])
   if(fitted){
    const x0=side*sin(a),y0=cos(a),face=max(0,y0)
    const thigh=bell(t-.625,.39),diagonal=bell(t-.53-x0*.133,.058)
    const dart=bell(x0+.49-.55*(t-.5),.157)*thigh
    const rail=bell(x0-.51+.31*(t-.5),.094)*thigh
    const amt=(id==='office'?.99:1.15)+.091*cos(5*a+.53*t)*thigh
    c.multiplyScalar(amt+face*(-.192*dart+.143*rail-.151*diagonal+.135*bell(t-.47-.14*x0,.066)))
   }
   if(sock&&t>(jogger?1.998:1.965))c=col(personSkin).multiplyScalar(.89)
   if(jogger&&t>1.949&&t<=1.998)c.multiplyScalar(.71+.11*cos(10*a))
  }else if(trouser){
   const k=smooth(.2,.66,t)
   c=col(job.pants).multiplyScalar(.94+.075*cos(6*a+.4*t)*k+.055*cos(a*9)-.08*bell(t-.02,.24)-.09*bell(sin(a),.135)*smooth(.34,.20,t)+.055*bell(sin(a),.096)*smooth(.35,.9,t)-.12*smooth(1.94,2.04,t))
  }else{
   c=col(personSkin).lerp(col(personSkin).multiplyScalar(1.08),max(0,cos(a))*.48).multiplyScalar((t<=1?.89:1)-.26*bell(t-.94,.09)-.13*bell(t-1.9,.14))
  }
  if(fittedArm){
   c=sleeveCut.field[i*N+Math.round(N*u)].shade
   return [r*sin(a),-t*100,b*cos(a),.5+.428*side*sin(a),1-(t+.23)*224/512,c]
  }
  if(sleeveGuard){
   c=reglan.field[i*N+Math.round(N*u)].shade
   return [r*sin(a),-t*100,b*cos(a),.5+.372*side*sin(a),1-(t+.23)*224/512,c]
  }
  if(cutTrouser)return [r*sin(a),-t*100,b*cos(a),.50+.44*side*sin(a),1-(t+.07+side*.039*bell(t-1.65,.36))*.472,c]
  return [r*sin(a),-t*100,b*cos(a),0,0,c]
 },true)
 if(fittedArm){
   if(Number.isFinite(sleeveCut.skinIndex)){
    const idx=Array.from(mesh.geometry.index.array).filter((_,k)=>Math.floor(k/(N*6))+1!==sleeveCut.skinIndex)
    mesh.geometry.setIndex(idx)
   }
   mesh.name='Tailored sleeve • '+id
   darkOutline(mesh,1.29,id==='cook'||id==='valet'||id==='desk'||id==='cinema'?0x64544a:0x252125)
 }else if(sleeveGuard){
   const indices=Array.from(mesh.geometry.index.array).filter((_,k)=>{
    const next=1+Math.floor(k/(N*6))
    return next!==reglan.coat&&next!==reglan.guard
   })
   mesh.geometry.setIndex(indices);mesh.name='Sleeve • arm • cotton guards'
   darkOutline(mesh,1.46,0x55463e)
 }else if(near&&!trouser)darkOutline(mesh,arm?1.48:1.19,arm?0x252125:0x784e42)
 mesh.frustumCulled=false
 const att=mesh.geometry.attributes.position,albedo=mesh.geometry.attributes.color
 att.setUsage(T.DynamicDrawUsage)

 let cargo
 if(cutTrouser&&id==='tech'){
   let anchor=[]
   const patch=grid(parent,mat(0xffffff,.90,0,{side:T.DoubleSide}),10,10,(u,v)=>{
    const theta=side*(1.55+(u-.5)*1.51)
    const depth=2.7+6.5*sin(PI*u)*sin(PI*v)+(v<=.2?3.8:0)
    const brightness=v===.3?.52:v===.2?1.32:v===1||u===0||u===1?.69:1.08+.045*cos(19*u)
    let p=(theta/tau+1)%1*N
    const k=4+5*v
    anchor.push([Math.floor(p),p%1,Math.floor(k),k%1,depth*sin(theta),depth*cos(theta)])
    return [0,-v*20,u*20,u,v,col(job.pants).multiplyScalar(brightness)]
   })
   patch.frustumCulled=false
   const attr=patch.geometry.attributes.position
   cargo=()=>{
     for(let j=0;j<anchor.length;j++){
      const [n,u,k,v,x,z]=anchor[j],p=k*N+n,q=k*N+(n+1)%N
      let component=c=>mix(mix(att.array[p*3+c],att.array[q*3+c],u),mix(att.array[(p+N)*3+c],att.array[(q+N)*3+c],u),v)
      attr.setXYZ(j,component(0)+x,component(1),component(2)+z)
     }
     attr.needsUpdate=true;patch.geometry.computeVertexNormals()
   }
 }
 let cuff
 if(arm&&lod<2&&short===2&&(!fittedArm||id==="security"||id==="desk"||id==="tech"||id==="valet")){
  cuff=group(parent,'cuff')
  let band=cylinder(cuff,mat(id==="park"||id==="tech"||id==="office"||id==="brand"?job.coat:0xfdf5e4),0,1,0,27,27,11,near?18:9);band.scale.z=1.09
  if(near){
   for(let i=0;i<(fittedArm&&(id==="tech"||id==="valet")?1:3);i++){
    let b=sphere(cuff,fittedArm&&(id==="tech"||id==="valet")?warmInk:shadowCloth,side*((fittedArm?(id==="desk"?33:id==="tech"?30:29):28)+i*.14),16+12*i,-8,2.4,4.8,4.6,7,5)
    b.rotation.z=side*.03
   }
   batchRigid(cuff)
  }
 }
 return function(a,b,c,upper){
   let u=a.clone().sub(b).normalize(),v=b.clone().sub(c).normalize(),z=arm?V(.03*side,0,1):Z
   let xu=u.clone().cross(z).normalize()
   let xv=xu.clone().applyQuaternion(Q().setFromUnitVectors(u,v))
   // Integrate a smoothly eased rotation. The joins have zero curvature,
   // the inside radius stays open, and the end tangents stay on the arm bones.
   const la=a.distanceTo(b),lb=b.distanceTo(c),turn=Q().setFromUnitVectors(u,v)
   const angle=arm?Math.acos(Math.max(-1,Math.min(1,u.dot(v)))):0
   const reach=arm?Math.min(la,lb)*(fittedArm?.37+.37*smooth(.73,2.12,angle):.59+.17*smooth(.65,2.32,angle)):0
   const phase=x=>x<.2?x*x/.32:x>.8?1-(1-x)*(1-x)/.32:(x-.10)/.8
   let curve
   if(arm){
    const n=40,base=b.clone().addScaledVector(u,reach),steps=[V(0,0,0)]
    let integral=V(0,0,0),delta=Q()
    for(let k=0;k<n;k++){
     delta.identity().slerp(turn,phase((k+.5)/n))
     integral.add(u.clone().applyQuaternion(delta));steps.push(integral.clone())
    }
    const scale=reach*u.clone().add(v).length()/integral.length()
    curve=(t,p,axis,lateral)=>{
     const x=sat(.5+(t-1)*(t>1?lb:la)/(2*reach))
     if(x>0&&x<1){
      const r=n*x,k=Math.min(n-1,Math.floor(r))
      p.copy(base).addScaledVector(steps[k],-scale*(1-r+k)).addScaledVector(steps[k+1],-scale*(r-k))
     }
     delta.identity().slerp(turn,phase(x))
     axis.copy(u).applyQuaternion(delta);lateral.copy(xu).applyQuaternion(delta)
    }
   }
   const continuous=[]
   for(let i=0;i<rows.length;i++){
    let [t,r,h]=rows[i], w=smooth(.76,1.27,t),center=t<=1?a.clone().lerp(b,t):b.clone().lerp(c,t-1)
    let ax=u.clone().lerp(v,w).normalize()
    let right=xu.clone().lerp(xv,w).normalize()
    let out=right.clone().cross(ax).normalize()
    if(arm){
     curve(t,center,ax,right)
     // Sink the crown into the inclined armhole and let the cloth fall from it.
     const ease=1-smooth(.01,.57,t)
     if(t<=0){
      const rise=[87,85,82,77,65,43][sleeveProfile.findIndex(r=>r[0]===t)]
      const breadth=[119,140,157,171,176,178][sleeveProfile.findIndex(r=>r[0]===t)]
      center.copy(a).addScaledVector(Y,rise).addScaledVector(X,side*(breadth-r-145))
     }
     if(t>0&&t<.5){center.x-=side*3.5*ease;center.y+=43*(1-smooth(0,.32,t))}
     ax.lerp(Y,ease*.80).normalize()
     right.lerp(X,ease*.84).normalize();out.copy(right).cross(ax).normalize()
     right.copy(ax).cross(out).normalize()
     continuous.push([right.clone(),out.clone(),ax.clone()])
    }
    for(let j=0;j<N;j++){
     let an=tau*j/N,sa=sin(an),ca=cos(an)
     let dx=r*sa,dz=h*ca
     let q=center.clone().addScaledVector(right,dx).addScaledVector(out,dz)
     if(trouser){
      if(cutTrouser){
       const rel=drape[i*N+j][0]
       q.addScaledVector(right,rel*sa).addScaledVector(out,rel*ca)
       q.x+=side*(-3.0*bell(t-1.12,.38)+1.6*bell(t-.7,.2))
       q.z-=8.4*bell(t-1.42,.38)
       if(fitted){
         q.z+=(lengthwise-1)*36*ca*smooth(.33,1.1,t)
         if(!sock)q.y-=(pressedCut?9:5)*smooth(1.54,2,t)
         if(sock&&t<=(jogger?1.998:1.965))q.y+=(jogger?14:3)*smooth(1.67,1.95,t)
       }
       q.y+=smooth(1.72,2,t)*(6+6*ca+2*sin(an*3-.5*side))
      }else{
      const pleat=5.7*bell(sa,.11)*smooth(.1,.59,t)+1.8*sin(6*an+.25*t)+1.6*sin(7*an+2*t)+3.4*cos(3*an+5*t)*bell(t-1.86,.18)+1.55*sin(7*an+4*t)*bell(t-1.06,.16)
      q.addScaledVector(out,ca*pleat)
      q.x+=side*(2.6*bell(t-.24,.43)+1.4*cos(an*4+.29*t))
      if(t>.80)q.z-=3.1*bell(t-1.06,.052)*max(0,-ca)
      if(t>1.74)q.y+=smooth(1.74,2.04,t)*(-23+16*max(0,ca))+3*(cos(an*3+.66)-.7*cos(an*5))*smooth(1.74,2,t)
      }
      if(t<.7&&upper){
       // Matched half-waists, articulated on a common centre seam. Only release
       // the two inner edges beyond the saddle, blending to the drape on each leg.
       const y=6-405*t,sideSin=side*sa,inside=max(0,-sideSin)
       const w=137+9*smooth(-.10,.15,t)-8*smooth(.18,.45,t)
       const f=106+11*smooth(-.08,.28,t)
       const b=-93-10*smooth(-.08,.28,t)
       const h=smooth(.145,.57,t),open=smooth(.29,.565,t)
       const finish=smooth(.185,.645,t)
       const medial=sideSin>=0?sideSin:0
       const x=side*w*mix(medial,.5+.5*sideSin,h)
       const zz=mix(b,f,(1+Math.sign(ca)*pow(abs(ca),.82))/2)*(1-.28*inside*open)-2.65*bell(x,8)*ca
       const loc=V(x,y+inside*inside*22*open,zz).applyQuaternion(upper.quaternion).add(upper.position)
       if(sideSin<-.0001&&t<.23)loc.x-=side*1.2*inside
       q.lerp(loc,1-finish)
      }
     }
     if(!arm&&!trouser&&t<.89){
      let blend=smooth(.89,.49,t)
      q.lerp(a.clone().lerp(b,.67).add(V(39*sa,6,41*ca)),blend)
     }
     if(fittedArm){
       const m=sleeveCut.field[i*N+j]
       q.addScaledVector(right,sa*m.delta).addScaledVector(out,ca*m.delta).addScaledVector(ax,m.lift)
       const settle=smooth(.12,-.17,t)
       q.x-=side*((sleeveCut.inset-3.1)*settle+1.8*smooth(.158,-.07,t))
       q.y+=settle*(6.1-max(0,sa*side)*3.3-2.35*ca*ca)
       q.z-=3*settle
     }
     if(sleeveGuard){
      const node=reglan.field[i*N+j]
      q.addScaledVector(right,sa*node.d).addScaledVector(out,ca*node.d).addScaledVector(ax,node.e)
      if(i<reglan.coat)q.x+=side*4*smooth(-.04,.59,t)
     }
     if(arm&&t<.28){
      // Shallow set-in armhole: the upper seam rolls gently in profile.
      const cap=1-smooth(-.165,.26,t)
      q.z+=13*cap
      q.y-=(side*dx*.08+ca*ca*8)*cap
      if(sleeveGuard){
        const top=smooth(.125,-.17,t)
        q.x-=side*(11*top+3.5*smooth(.18,-.05,t))
        q.y+=top*(4-4*ca*ca)-smooth(.05,-.10,t)*max(0,sa*side)*7
        q.z-=4*top
      }
     }

     att.setXYZ(i*N+j,q.x,q.y,q.z)
    }
    if(cuff&&t===2){
     cuff.position.copy(c);cuff.quaternion.copy(basis(right,ax,out))
    }
   }

   att.needsUpdate=true;mesh.geometry.computeVertexNormals();if(cargo)cargo()
   if(arm){
    const normals=mesh.geometry.attributes.normal
    const smoothNormal=V(0,0,0),base=V(0,0,0)
    for(let i=0;i<rows.length;i++){
     const [t,r,h]=rows[i],alpha=smooth(.14,.53,t)*(1-smooth(1.92,2,t))
     if(!alpha)continue
     const [X,Z,Y]=continuous[i]
     for(let j=0;j<N;j++){
      const an=tau*j/N,sn=sin(an),cs=cos(an)
      smoothNormal.copy(X).multiplyScalar(sn/r).addScaledVector(Z,cs/h).normalize().addScaledVector(Y,-(.016+.016*cs*cs)).normalize()
      const id=i*N+j
      base.fromBufferAttribute(normals,id).lerp(smoothNormal,sleeveGuard?.41*alpha:fittedArm?.315*alpha:alpha).normalize()
      normals.setXYZ(id,base.x,base.y,base.z)
     }
    }
    normals.needsUpdate=true
   }
   return att
 }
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
  if(!lod){
    const cuff=smooth(982,1219,y)
    const waist=smooth(951,903,y)
    const r=abs(s),edge=bell(r-.82,.066)
    const central=sin(5*t+.38)*smooth(955,1023,y)
    const pull=bell(y-985+24*(s-.18),12)*bell(x,87)
    const seam=bell(e,.11)
    q[0]*=1-.168*cuff-.022*waist
    q[2]*=1-.098*cuff
    q[2]+=e*(1.53*central-2.4*pull-1.95*edge)
    q[1]+=5.1*r*r*cuff
    const shade=(.91+.048*e+.04*f-.21*bell(y-937,32)-.15*pull-.104*edge-.11*seam+.067*central-.06*cuff)
    q[5]=col(0x414146).multiplyScalar(shade*(i>=sectionRows.length-2?.66:1))
    return
  }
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
;

// --- staff.js ---
// AN'S / STAFF. Right-handed coordinates, +Z faces the visitor. Dimensions in mm.
const ROLES={}, ORDER=['brand','desk','security','cleaner','tech','valet','park','cook','cinema','office']
const FIT={ // shoulder/chest width, height, body depth, head size relative to the women's block
 brand:[.972,1.041,.938,1],desk:[1,1.012,.99,.985],security:[1.246,1.147,1.12,1.045],
 cleaner:[1.07,.982,1.09,1.035],tech:[1.23,1.093,1.14,1.051],valet:[1.172,1.117,1.04,1.02],
 park:[1.179,1.065,1.104,1.052],cook:[1.133,1.055,1.075,1.028],
 cinema:[.955,1,.949,.982],office:[1.132,1.108,1.006,1.026]}
function tailor(c){
 let profile=[]
 c.P=(x,y,d=0)=>{
   let [,r,f,b]=section(profile,-y),ca=sqrt(max(0,1-(x/r)**2))
   return V(x,y,mix(b,f,.5+.5*pow(ca,.77))+d)
 }
 c.tunic=(color,{hem=-75,fit=1}={})=>{
  const cut=[[492,47,42,-57],[488,65,52,-60],[477,114,62,-74],[462,148,76,-83],[420,151,88,-93],[381,151,97,-96],[350,146,114,-99],[305,140,121,-102],[241,124,117,-92],[175,112,110,-83],[116,118,110,-84],[45,140,117,-101],[0,151,119,-106],[-85,159,121,-115],[-160,163,123,-119]]
  profile=cut.map(([y,w,f,b])=>{
    let k=(1-fit)*bell(y-174,158)
    return [-y,w+18*k,f+7*k,b-7*k]
  })
  const custodian=!c.lod&&c.id==='cleaner'
  if(custodian)profile=[
   [496,48,43,-58],[490,60,49,-63],[479,90,59,-75],[465,128,68,-85],
   [449,147,75,-94],[421,149,87,-106],[398,148,97,-111],[369,143,109,-114],
   [345,139,119,-113],[322,137,126,-110],[299,136,132,-107],[278,134,134,-106],
   [247,132,131,-102],[215,129,123,-101],[192,127,119,-100],[175,127,117,-98],
   [163,128,117,-98],[153,130,117,-97],[144,132,116,-97],[137,132,116,-96],
   [131,128,113,-94],[125,123,108,-90],[120,121,104,-86],[100,121,104,-86],
   [78,124,106,-85],[50,129,108,-88],[27,134,106,-102],[0,140,108,-110],
   [-45,149,109,-120],[-78,151,111,-126],[-98,150,111,-126],[-122,150,111,-129]].map(([y,...p])=>[-y,...p])
  const counter=!c.lod&&['cook','cinema'].includes(c.id)
  if(counter){
   const chef=c.id==='cook'
   profile=[[495,49,45,-60],[481,89,61,-74],[466,127,71,-82],[452,147,77,-88],
   [420,150,87,-94],[378,151,101,-100],[352,146,109,-100],[328,141,115,-99],[308,139,119,-97],
   [275,137,122,-95],[244,133,120,-94],[211,130,117,-90],[192,128,114,-88],[175,131,115,-89],
   [163,132,116,-91],[153,132,115,-90],[144,125,110,-85],[126,119,103,-81],[106,120,102,-80],
   [80,124,104,-83],[45,134,105,-96],[21,141,108,-106],[0,146,108,-110],[-55,152,109,-120],[-108,154,111,-128]]
    .map(([y,r,z,b])=>[-y,r-(chef?0:5)*bell(y-213,109),z,b])
  }
  const rows=profile.filter(([h])=>h< -hem-3)
  for(let y of [hem+2,hem,hem-.7]){
    let [,r,f,b]=section(profile,-y)
    rows.push([-y,r-(y<hem?2.4:0),f-(y<hem?2.4:0),b+(y<hem?2.4:0)])
  }
  let mesh=loft(c.upper,mat(0xffffff,.91,0,{side:T.DoubleSide}),rows,custodian?36:[48,24,12][c.lod],(q,a,i,h,x,z)=>{
   const ca=cos(a),sa=sin(a),u=-h,level=bell(u-120,142)
   if(ca>=0)q[2]=c.P(x,u).z
   else q[2]+=(-9*bell(abs(x)-62,39)*bell(u-344,100)+3*bell(x,14)*bell(u-315,139)+7*bell(u-170,80))*smooth(.08,-.8,ca)
   let fold=1.16*sin(a*12+.24*sin(h/38))*level+1.2*sin(a*15)*bell(u-155,36)
   if(counter){
    const side=smooth(47,125,abs(x)),facing=smooth(-.05,.58,ca)
    const tuck=bell(u-169,33)*smooth(141,157,u),hem=sin(17*a+.043*u+sin(5*a))*tuck
    const dart=bell(abs(x)-88-.53*(u-161),11)*bell(u-184,55)
    const armhole=bell(abs(x)-114+(u-321)*.4,12)*bell(u-323,64)
    const wave=3.5*hem-3*dart-4*armhole+1.37*sin(a*9+u*.016)*bell(u-241,110)
    q[0]+=wave*sa;q[2]+=wave*ca;q[1]+=1.9*tuck*cos(a*11)
    q[2]-=smooth(115,53,u)*smooth(.13,-.35,ca)*(21-12*smooth(0,-60,u))
    if(u<103&&ca<0)q[0]*=1+.099*smooth(103,45,u)*smooth(.12,-.43,ca)
    q[5]=col(color).multiplyScalar(max(.43,.9+.066*ca+.029*wave-.1*side-.13*dart-.13*armhole-.14*bell(u-142,12)-.17*bell(u-490,34)))
    return
   }
   if(custodian){
    // Relief is registered to the seam, the waist darts and the underarm.
    const X=abs(x),d=Math.sign(x),front=smooth(-.03,.40,ca),side=smooth(65,124,X)
    const hem=smooth(122,151,u)*smooth(300,140,u)
    const bend=bell(X-100-(u-195)*.18,10)*bell(u-195,60)
    const carry=bell(X-109+12*sin(u*.023),8.5)*bell(u-306,66)
    const darts=bell(X-72+(u-181)*.63,10)*bell(u-155,35)+.77*bell(x+20-(u-153)*.86,8)*bell(u-147,25)
    const strain=bell(X-107+(u-290)*.65,10)*bell(u-287,35)
    const pinch=bell(X-123+.14*(u-371),6)*bell(u-365,78)
    const broad=sin(a*9+sin(u*.022)*.65+.28*d)*bell(u-211,128)
    const tucked=sin(16*a-u*.027+sin(a*9)*.55)*hem
    const relief=1.72*broad+3.4*tucked-3.6*bend-(6*darts+4*carry+5.5*strain+3*pinch)*front
    const lift=hem*3*cos(9*a+u*.012)
    const f=relief*(.7+.3*front)
    q[0]+=sa*f;q[2]+=ca*f;q[1]+=lift
    if(u<115&&ca<.05){
     let k=smooth(99,49,u)*smooth(.12,-.38,ca)
     q[2]-=k*(20+2.4*cos(9*a)-11*smooth(8,-60,u));q[1]+=smooth(-53,-93,u)*(4+5*cos(a*3))
     q[0]+=k*10*sa
    }
    let shade=.913+.04*ca+.017*f-.077*bend-.054*tucked**2-.13*side*bell(u-320,100)-.11*front*(strain+carry+darts+pinch)
    shade-=.17*bell(u-122,10)+.19*bell(u-485,31)+.10*bell(u-270,19)*smooth(109,66,X)
    shade+=.046*bell(u-310,36)
    const tug=(x0,y0,w,h,r)=>bell(x-x0+(u-y0)*r,w)*bell(u-y0,h)
    shade+=front*(.123*tug(75,165,21,22,-.57)-.192*tug(86,157,11,23,-.67)
     -.195*tug(-94,181,13,43,.42)+.14*tug(-76,180,18,48,.36)-.119*tug(-44,153,9,23,.79)
     -.158*tug(48,142,10,18,-.34)-.24*tug(-119,303,8,31,.54)+.109*tug(110,309,10,47,-.46))
    if(front>0){
    const dip=bell(u-136,42)*front
    const x0=x+(u-121)*.55
    shade+=dip*(-.20*bell(x0+51,9)+.14*bell(x0+61,10)-.25*bell(x0-56,9)+.18*bell(x0-41,10))
    shade+=.068*tug(83,224,16,58,-.52)-.115*tug(99,212,12,51,-.51)
    shade-=.12*bell(u-343,13)*bell(x+78,40)
    q[2]+=3.05*dip*cos(x0*.135);shade+=dip*(.123*cos(x0*.135)+.038)
   }
   q[5]=col(color).multiplyScalar(max(.36,shade));return
   }
   q[0]+=fold*sa;q[2]+=fold*ca
   q[5]=col(color).multiplyScalar(.91+.06*ca+.045*cos(9*a)+.031*fold-.09*bell(u-95,53)*(1-fit)-.12*bell(u-486,80))
  },0,0)
  if(!c.lod&&!custodian)darkOutline(mesh,1.38,0x30272a)
  return mesh
 }
}
function workShoe(id,r,lod,side,personSkin){
 if(r.skirt||id==='brand'){
  const pump=makePumps(side,lod)
  const ca=pump.children[1].geometry.getAttribute('color'), c=col(personSkin), k=col(0xf4c9b2)
  for(let j=0;j<ca.count;j++)ca.setXYZ(j,ca.getX(j)*c.r/k.r,ca.getY(j)*c.g/k.g,ca.getZ(j)*c.b/k.b)
  return pump
 }
 const g=group(null,'shoe'),n=[24,12,7][lod],boot=['park','tech','cleaner','cook'].includes(id),train=id==='cinema'
 const upper=mat(!lod&&id==="cleaner"?0x373535:r.shoe,boot?.81:.56),base=mat(train?0xf9f6ef:0x252328),trim=mat(train?0xc6bdaf:0x17171c),thread=mat(train?0xece3d7:0x4d4543)
 function layer(m,rows){
  let mesh=loft(g,m,rows,n,(q,a,i,h,x,z)=>{
   let front=smooth(3,170,z)
   if(!lod&&h<19){let f=smooth(19,-3,h);q[0]*=1-.16*f;q[2]*=1-.26*f}
   q[0]+=side*(-13*front+6*bell(z-23,49))
   q[0]*=1-.14*bell(z+41,49)
  },0,0)
  if(!lod)darkOutline(mesh,1,0x262125)
  return mesh
 }
 layer(base,[[69,51,168,-74],[72,53,171,-78],[85,54,172,-78],[92,51,169,-76],[95,48,166,-72],[95,.1,52,51]])
 layer(upper,[[-(!lod?46:boot?91:18),!lod?34:44,!lod?32:52,!lod?-32:-52],[-4,48,67,-59],[16,50,85,-66],[33,51,114,-71],[45,53,145,-73],[51,53,164,-74],[62,53,170,-75],[72,52,169,-75]])
 if(lod<2){
  const row=[[1,11,73],[19,21,91],[26,27,102],[34,37,121],[44,44,139]]
  for(let j=1;j<5;j++){
    let [,y,z]=row[j]
    rope(g,thread,[[-22,-y-2,z-4],[0,-y+4,z+3],[22,-y+1,z-5]],train?3:1.9,5,4)
  }
  rope(g,trim,[[-45,-57,105],[-32,-47,119],[0,-39,127],[30,-46,118],[43,-57,103]],1.25,10,4)
  if(!lod)batchRigid(g)
 }
 if(!lod&&id!=='cleaner'){
   const scale=['security','valet','office'].includes(id)?.866:train?.94:.969
   g.scale.set(scale,1,boot?.998:1.018)
 }
 return g
}
// The supplied head uses mm in local space, +Y up, +Z forward, eyes at Y=64.
function makePerson32(person,head,lod=0){
 if(!person || !Object.hasOwn(ROLES,person.job) || ![0,1,2].includes(lod)) throw Error('직무 또는 거리 단계를 확인해 주세요.')
 if(!head?.isGroup || head.parent) throw Error('각 인물에는 별도의 머리 그룹이 필요합니다.')
 const id=person.job, personSkin=person.skin??head.userData.skin
 if(!Number.isInteger(personSkin)||personSkin<0||personSkin>0xffffff) throw Error('이 원화의 피부색 RGB를 입력해 주세요.')
 head.userData.skin=personSkin
 head.userData.personId=person.id
 const job=ROLES[id],fit=FIT[id],root=group(null,id),upper=group(root,'spine')
 const c={id,lod,root,upper,head,hands:{},biceps:{}}
 const [sx,sy,sz,hs]=fit
 root.scale.set(sx,sy,sz)
 upper.add(head);head.position.set(0,574,-15);head.scale.set(hs/sx,hs/sy,hs/sz)
 loft(upper,mat(col(head.userData.skin).multiplyScalar(.93)),[[-630,38,43,-40],[-574,40,43,-41],[-532,40,40,-42],[-501,40,40,-43],[-481,43,41,-46],[-450,53,47,-54]],lod?12:24,null,0,0)
 const arms=[],legs=[]
 const skirt=job.skirt?makeSkirt(lod):null
 if(skirt)root.add(skirt)
 for(const s of [-1,1]){
  const hand=makeHand(T,s,lod),shoe=workShoe(id,job,lod,s,personSkin)
  if(job.gloves){
    let v=hand.children[0].geometry.attributes.color
    for(let j=0;j<v.count;j++){
      const w=col(job.gloves).multiplyScalar(.8+.18*v.getX(j))
      v.setXYZ(j,w.r,w.g,w.b)
    }
  }
  if(!job.gloves){
   const c0=col(0xf8d3b9),pc=col(head.userData.skin),v=hand.children[0].geometry.attributes.color
   for(let j=0;j<v.count;j++)v.setXYZ(j,v.getX(j)*pc.r/c0.r,v.getY(j)*pc.g/c0.g,v.getZ(j)*pc.b/c0.b)
  }
  c.hands[s]=hand; c.biceps[s]=group(root,'upper sleeve')
  root.add(hand,shoe)
  arms.push({s,hand,move:limb(root,lod,s,true,id,job,personSkin)})
  const sole=[]
  shoe.updateMatrixWorld(true)
  shoe.traverse(o=>{
    if(!o.isMesh||o.userData.ink)return
    let a=o.geometry.attributes.position
    for(let j=0;j<a.count;j++){
      let q=V().fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld)
      if(q.y<-67)sole.push([q.y,q.z])
    }
  })
  legs.push({s,shoe,sole,move:limb(root,lod,s,false,id,job,personSkin)})
 }
 tailor(c)
 const choreo=job.dress(c)
 // Combine only inflexible surfaces. Keep all shoulder and wrist props attached to their bones.
 for(const bone of Object.values(c.hands))for(const g of bone.children)if(g.isGroup&&["leather work gloves","red signal wand","car key"].includes(g.name))batchRigid(g)
 const bundles=[upper,...Object.values(c.biceps)]
 for(const g of bundles){
   const b=group(g,'cloth pieces')
   for(const o of [...g.children]){
     if(o===b||o===head||o.name==="Employee ID"||o.name.includes('Apron')&&id==='cleaner')continue
     if(o.isGroup||o.isMesh&&!o.children.length&&!o.material.transparent&&!o.material.map&&!o.isSkinnedMesh)b.add(o)
   }
   if(b.children.length)batchRigid(b)
 }
 const W=(x,y,z)=>V(x,y,z).applyQuaternion(upper.quaternion).add(upper.position)
 function update(active,time){
  const dur=active?job.duration:6.4,t=time%dur,u=t/dur,a=tau*u,k=active?smooth(0,.23,u)*(1-smooth(.72,1,u)):0
  const pace=active&&job.walk,breath=sin(tau*time/4.95),phase=pace?cos(a):0
  const hip=V(pace?14*sin(a):4.8*sin(time*1.03),846+(pace?1-13*phase*phase:1.18*breath),0)
  upper.position.copy(hip);upper.rotation.set(.008+.003*breath,.065*phase,-.00056*hip.x,'YXZ')
  head.rotation.set(.033+.007*breath,-phase*.055+.026*sin(.9*time),.002*breath,'YXZ')
  const slots={}, shell=[],knees=[]
  for(const {s,shoe,sole,move} of legs){
    const f=(u+(s===1?0:.5))%1
    const swing=pace?(f<.535?1-4*f:mix(-1.14,1,smooth(.535,1,f))):0
    const lift=pace&&f>.535?sin(PI*(f-.535)/.465):0, pitch=pace?.29*smooth(.355,.60,f)*(1-smooth(.61,.85,f))-.103*bell(f-.915,.053)*smooth(1,.97,f):0
    const step=id==='cleaner'?205:266
    let heel=0
    for(const [y,z] of sole)heel=max(heel,z*sin(pitch)-y*cos(pitch))
    const spread=!lod&&!job.skirt?({brand:54,security:56,cleaner:62,tech:96,valet:58,park:95,cook:67,cinema:59,office:65}[id]||79):job.skirt?46:id==='brand'?64:id==='cinema'?66:79
    shoe.position.set(s*(pace?65:spread),heel+lift*21,-10+swing*step+pitch*93)
    shoe.rotation.set(pitch,(pace?.045:job.skirt?.26:!lod?({cleaner:.36,brand:.174,security:.16,valet:.17,park:.20,cook:.20,tech:.19,office:.18}[id]||.17):.113)*s,0,'YXZ')
    const h=hip.clone().add(V(s*69,pace?-23:-4,s*phase*14-7)),b=shoe.position
    const joint=chain(h,b,396,348,V(.024*s,0,1))
    joint.z=mix((h.z+b.z)*.5,joint.z,pace?.78:.22);if(!lod&&id==='cleaner'&&!pace){joint.z+=23; joint.x+=s*3}
    if(!lod&&!job.skirt&&!pace&&id!=='cleaner'){
     joint.z+=['tech','park','cinema'].includes(id)?16:6
     joint.x+=s*2.8
    }
    joint.x=mix(joint.x,(h.x+b.x)*.5,.35)
    shell.push(move(h,joint,b,upper));knees.push(joint)
    const start=W(s*145,381,-24),w=s*phase
    let swingArm=pace?-.24*w+.07:0,fore=pace?.158-.31*w:.12
    const wrist=W(s*(pace?187:!lod&&id==="cleaner"?194:185),381-246*cos(swingArm)-240*cos(fore),-17+248*sin(swingArm)+240*sin(fore))
    if(!lod&&['cook','park','cinema'].includes(id)&&!pace){wrist.z=id==='cook'?76:48;wrist.x=s*(id==='park'?197:id==='cook'?195:193)}
    if(!lod&&id==="cleaner"&&!pace){wrist.z=49;wrist.y=755}
    slots[s]={wrist,rot:Q().setFromEuler(new T.Euler(-fore+.03,s*(PI/2-.13),.19*s,'XZY')),curl:.4,pole:V(.21*s,-.87,-.63),rest:1,pinch:0,base:start}
  }
  if(skirt){skirt.position.copy(hip);skirt.userData.move(0,0,0);skirt.userData.fit(knees,false,0,shell,hip)}
  const f={active,t:time,u,a,k,walk:pace?sin(a):0,
   nod(x,y=0,z=0){head.rotation.set(x+.007*breath,y,z,'YXZ')},
   lean(x,y=0,z=0){upper.rotation.set(x+.003*breath,y,z,'YXZ')},
   arm(s,pt,angles,curl=.4,weight=1,pole=[s*.37,-1,-.65],rest=0,pinch=0){
    const h=slots[s];h.wrist.lerp(vec(pt),weight)
    h.rot.slerp(angles.isQuaternion?angles:Q().setFromEuler(new T.Euler(...angles)),weight)
    h.curl=mix(.4,curl,weight);h.rest=mix(1,rest,weight);h.pinch=pinch;h.pole=vec(pole)
   }}
  choreo(f)
  const wrists=[],elbows=[]
  for(const {s,hand,move} of arms){
   let {wrist,rot,curl,pole,rest,pinch}=slots[s]
   const start=W(s*145,381,-24),elbow=chain(start,wrist,248,240,pole)
   // Keep the upper arm outside the side panel.
   const folded=min(1,max(0,(163-abs(wrist.x))/96))*smooth(408,249,wrist.z)
   const outer=(!lod&&id==='cleaner'?177:159)+(id==="brand"?32:id==="desk"?21:18)*folded-18*smooth(86,172,elbow.z)
   const relaxedArm=['cook','park','tech','cinema'].includes(id)&&wrist.z<147
   elbow.x=s*max(outer+(!lod&&id!=='cleaner'?(relaxedArm?14:4):0),elbow.x*s)
   if(id==='cleaner'&&!lod&&!pace){elbow.z-=16;elbow.x=181*s}
   c.biceps[s].position.copy(start)
   c.biceps[s].quaternion.copy(lookAlong(start,elbow,Z))
   move(start,elbow,wrist)
   hand.position.copy(wrist);hand.quaternion.copy(rot)
   hand.userData.pose(curl,0,rest,pinch)
   wrists.push(wrist.toArray());elbows.push(elbow.toArray())
  }
  return {wrists,elbows}
 }
 root.userData={update,head,upper,arms,legs,id,lod,personId:person.id,skin:personSkin};update(false,0)
 return root
}

;

// --- service.js ---
// AN'S  •  Customer-facing uniforms and office. All dimensions here are millimetres.
// Contours follow the same tailoring block, so stitching and pocket flaps stay
// attached to the curved front throughout torso and arm animation.
// Full-size near pattern. Each section stores height, half-width, front and back.
// Folds and seams use this same front evaluation; fine fittings stay registered.
function servFitted(c,color,opts){
 if(c.lod)return c.tunic(color,opts)
 const office=c.id==='office',brand=c.id==='brand',desk=c.id==='desk'
 const stations=desk?[
  [494,46,43,-56],[489,59,48,-61],[482,85,55,-67],[472,116,63,-74],[462,142,73,-80],
  [446,147,79,-85],[420,147,89,-91],[394,143,97,-93],[366,139,108,-96],[341,134,120,-96],
  [319,131,128,-94],[301,128,131,-93],[278,124,129,-91],[257,121,125,-87],
  [239,118,121,-84],[220,116,115,-82],[204,115,111,-81],[186,114,110,-80],[169,114,110,-80],
  [147,117,110,-82],[126,121,111,-84],[105,128,112,-87],[79,136,115,-94],[49,144,119,-102],
  [21,152,123,-110],[0,158,125,-114],[-35,163,127,-118],[-61,167,129,-122],
  [-79,170,130,-124],[-95,172,131,-126],[-108,174,132,-127],[-111,174,132,-127],[-112,171,129,-124],[-106,170,128,-123]
 ]:brand?[
  [495,47,42,-56],[491,56,47,-59],[483,78,54,-67],[473,112,62,-75],[462,138,70,-82],
  [449,145,77,-87],[425,148,83,-91],[394,145,94,-93],[363,141,108,-96],[343,137,117,-95],
  [326,135,126,-94],[304,133,130,-91],[286,131,128,-88],[263,127,121,-84],
  [242,124,116,-81],[216,120,111,-80],[194,117,109,-79],[173,116,107,-79],[156,116,107,-80],
  [143,119,109,-82],[128,124,113,-86],[115,126,116,-89],[104,126,117,-90],[95,125,115,-92],
  [87,122,112,-91],[80,119,109,-92],[73,118,108,-91],[65,118,106,-90],[61,115,103,-90]
 ]:[
  [495,47,44,-56],[489,62,51,-61],[482,83,56,-66],[473,107,63,-74],[461,134,70,-83],
  [442,145,79,-92],[417,148,89,-98],[393,150,97,-102],[365,149,103,-106],[336,147,109,-107],
  [303,145,112,-107],[276,142,114,-105],[247,140,115,-103],[215,139,116,-101],
  [190,138,118,-99],[169,137,119,-99],[148,138,118,-100],[126,140,118,-102],
  [106,143,119,-103],[90,146,122,-106],[74,149,127,-109],[62,153,132,-114],
  [49,156,134,-116],[38,155,132,-115],[29,151,129,-112],[22,146,125,-109],
  [16,144,123,-107],[8,141,120,-104],[-5,139,118,-101]
 ]
 const rows=stations.map(([y,...r])=>[-y,...r])
 function pattern(x,y,snap){
   const X=abs(x),sg=x<0?-1:1,phase=sg<0?1:0
   const pin=(x0,y0,w,h,slope)=>bell((X-x0)+(y-y0)*slope,w)*bell(y-y0,h)
   const top=smooth(0,64,y)*smooth(465,397,y)
   let z=0,light=1
   const shoulder=pin(123,362,7,57,-.114),drag=pin(113,311+phase*6,8,37,-.44)
   const fall=pin(107,269,15,86,-.13)
   z-=3.7*shoulder+4.4*drag+2.8*fall
   light-=.20*shoulder+.279*drag+.11*fall+.17*smooth(95,131,X)*top
   light-=.18*bell(y-474,27)*bell(x,69)
   if(office){
     const sling=X-70*(y-260)/212
     const crease=y-64+sg*.15*(X-50)+12*sin(.022*x+.68)
     const low=bell(crease,12)*bell(x-28,105),hem=bell(y-33,9)
     const flank=pin(107,123,11,78,-.248)
     const hug=pin(125,93,13,48,.43)
     const high=bell(crease-21,14)*bell(x-30,110)
     const side=bell(y-111+sg*.28*(X-96),16)*bell(x+83,69)
     z+=-6*low-3*hem-3.5*flank-5.8*hug+3*high-4*side
     light+=-.285*low-.19*hem-.225*flank-.18*hug+.087*high-.22*side
     light-=.114*bell(sling,7)*smooth(254,311,y)*smooth(490,451,y)+.12*bell(x,32)*bell(y-180,59)
     light+=.041*bell(x+32,115)*bell(y-329,105)
   }else{
     const carry=pin(75,305,62,37,-.25)
     const pinch=pin(90,235,11,30,-.69),flat=bell(y-249,18)*bell(x,82)
     z+=4*carry-3.3*pinch-2.4*flat
     light+=.094*carry-.21*pinch-.14*flat
     light-=.22*bell(x+(brand?81:92),44)*bell(y-326,15)
     if(brand){
       const relax=bell(y-109,33),rib=sin(.094*x+sin(y*.051+.3)+.6*sg)*relax
       const darts=pin(76,101,9,27,sg<0?.72:-.77)+pin(103,133,8,39,-.20)
       z+=4.2*rib-5*darts
       light+=.163*rib-.26*darts-.23*bell(y-83,10)+.07*bell(y-122,34)+.124*bell(y-317,35)-.139*bell(y-257,33)+.08*bell(y-400,44)
     }else{
       const corsage=bell(x-38,23)*bell(y-414,60)
       const fan=pin(42,224,9,31,-1.12),crease=pin(62,243,9,36,-.92)
       const sweep=pin(75,203,18,43,-.15),princess=pin(78,174,7,92,.058)
       const under=bell(X-97,27)*bell(y-65,9)
       z+=-4.3*fan+2*crease-1.2*princess+1.9*sweep
       light-=.206*fan-.083*crease+.104*princess+.114*under+.146*corsage
       light-=.13*bell(x+4,14)*bell(y-177,10)
       light+=.066*bell(y+19,79)*cos(x*.072)
       const draw=pin(56,236,10,48,-1.11)
       light+=.08*pin(76,254,18,33,-1.12)-.177*draw
       z-=1.26*draw
     }
   }
   return [z,light]
 }
 c.P=(x,y,d=0)=>{
   const [,r,f,b]=section(rows,-y)
   const co=sqrt(max(0,1-(x/r)**2))
   const [rise]=pattern(x,y,true)
   return V(x,y,mix(b,f,.5+.5*pow(co,.76))+rise*smooth(.07,.59,co)+d)
 }
 const tint=desk?0xf5ecdc:brand?0x343434:0xc0beba
 const top=loft(c.upper,mat(0xffffff,.96,0,{side:T.DoubleSide}),rows,44,(q,a,i,h,x,z)=>{
   const y=-h,sa=sin(a),ca=cos(a),X=abs(x),side=abs(sa)
   let shade=.93+.04*ca+.026*cos(a*7-.47)
   if(ca>=0){
     q[2]=c.P(x,y).z
     shade*=pattern(x,y,false)[1]
   }else{
     const shoulder=bell(X-61,44)*bell(y-340,105),center=bell(x,11)*bell(y-317,151)
     const belt=bell(y-(brand?86:office?45:178),46)
     const flank=bell(X-106+.2*(y-234),13)*bell(y-235,89)
     const sweep=bell(y-186+.4*x,17)*bell(x-25,101)
     const ripples=sin(a*14+sin(y*.037))*belt
     q[2]+=(-9*shoulder+3.4*center+6.9*bell(y-177,91)+4*flank+2.1*sweep-2.8*ripples)*smooth(.08,-.69,ca)
     shade+=.077*shoulder-.072*center-.164*flank-.091*sweep+.064*ripples
   }
   const belt=bell(y-(desk?173:brand?112:67),42)
   q[0]+=sa*side*side*belt*(desk?.97:3.6)*cos(.083*y+.27*a)
   q[5]=col(tint).multiplyScalar(max(.36,shade))
   if(office){q[3]=x/396+.5+sin(y*.032+sa)*.003;q[4]=y/520}
 },0,0)
 if(office)top.material.map=servRib(63,.32)
 darkOutline(top,1.31,0x332927)
 return top
}
function servAtelier(c){
  const p=c.upper, P=c.P, hi=!c.lod, med=c.lod===1, n=(a,b,d)=>[a,b,d][c.lod]
  const dark=mat(0x242326,.94),gold=mat(0xd7b879,.41,.34),ivory=mat(0xfff8ed,.93,0,{side:T.DoubleSide})
  const thread=(parent,m,points,r=1.1,k=14,closed=false)=>rope(parent,m,points,r,n(k,Math.max(3,Math.floor(k*.52)),4),n(4,3,3),closed)
  const seam=(m,path,r=1,d=3,k=16)=>thread(p,m,path.map(([x,y,z=0])=>P(x,y,d+z)),r,k)
  function panel(m,rows,s=1,depth=4,height=1,segments=5){
    m.side=T.DoubleSide
    return grid(p,m,n(segments,3,1),rows.length-1,(u,v,i)=>{
      const [y,l,r,a=0,b=0]=rows[i]
      return P(s*mix(l,r,u),y,depth+mix(a,b,u)+height*sin(u*PI)).toArray()
    },false,s<0)
  }
  function badge(x,y){
    let base=group(p,'Brass frame · enamel badge')
    base.position.copy(P(x,y,hi?7.5:6));base.rotation.set(hi?.226:.194,hi?-.493:-.423,.049,'YXZ')
    cube(base,gold,0,0,0,80,28,5)
    cube(base,dark,0,0,2.86,75.4,23.6,1.9)
    cube(base,dark,0,0,-5,75,25,8)
    if(hi)cube(base,mat(0xffeac0,.34,.16),0,13.1,2.5,78,.94,1)
  }
  function monogram(x,y){
    let tex=textTex("AN’S",300,120,"bold 90px Georgia,serif","#b4945f")
    let o=place(plane(p,mat(0xffffff,.46,.14,{map:tex,alphaTest:.2,side:T.DoubleSide}),0,0,0,47,19),P(x,y,4))
    o.rotation.set(.18,.55,-.095,'YXZ')
  }
  // Tubular knit bindings have an oval section and roll over the cut edge.
  function binding(rows,material,drop=0,offset=0,frequency=0){
    const g=loft(p,material,rows.map(([y,x,f,b])=>[-y,x,f,b]),n(48,24,12),(q,a,i)=>{
      const t=Math.max(0,cos(a))
      q[1]-=t*t*drop
      q[2]+=offset*cos(a)
      if(frequency&&hi)q[3]=a/tau,q[4]=i/(rows.length-1)
    },0,0)
    material.side=T.DoubleSide
    if(frequency&&hi)material.map=servRib(frequency,.85)
    return g
  }
  return {p,P,hi,med,n,dark,gold,ivory,thread,seam,panel,badge,monogram,binding}
}
function servRib(k,weight=1){
  const tex=texture(768,8,(a,w,h)=>{
    for(let x=0;x<w;x++){
      const y=255-Math.round(weight*(12*(1-cos(tau*k*x/w))+6*(1-cos(2*tau*k*x/w))))
      a.fillStyle='rgb('+y+','+y+','+y+')'
      a.fillRect(x,0,1,h)
    }
  })
  tex.wrapS=T.RepeatWrapping
  return tex
}
// A folded-paper gift carton. The two bow loops are surfaces, so the turn
// and reverse of the ribbon are also visible from above.
function servGift(c){
  const b=group(c.root,'Gift · folded satin'),hi=!c.lod
  const paper=mat(0xf2e5cc,.73),lid=mat(0xfff7e5,.67),shadow=mat(0xb69b75,.82)
  const silk=mat(0x8a3648,.49,.10,{side:T.DoubleSide}),edge=mat(0x561f32,.51)
  cube(b,paper,0,23,0,205,46,140)
  cube(b,shadow,0,43,0,206,3.5,141)
  cube(b,lid,0,53,0,211,18,146)
  cube(b,silk,0,62.6,0,211,1.5,15)
  cube(b,silk,0,63.4,0,15,1.9,147)
  for(const s of [-1,1]){
    cube(b,silk,0,21.4,s*70.5,15,43,1.7)
    cube(b,silk,0,53,s*73.7,15,18,1.8)
    cube(b,silk,103*s,21.4,0,1.6,43,15)
    cube(b,silk,106*s,53,0,1.7,18,15)
    if(c.lod===2)continue
    const path=new T.CatmullRomCurve3([[0,69,-3],[s*15,81,-6],[s*39,84,-10],[s*43,74,-7],[s*27,68,-4],[0,69,3]].map(vec))
    grid(b,silk,hi?4:2,hi?20:9,(u,v)=>{
      const q=path.getPoint(v)
      return [q.x+s*(u-.5)*5,q.y+1.4*sin(u*PI),q.z+14*(u-.5)]
    })
    if(hi)rope(b,edge,Array.from({length:11},(_,i)=>path.getPoint(i/10).add(V(s*2.5,0,7))),.58,21,3)
    grid(b,silk,hi?4:1,hi?9:4,(u,v)=>[s*(v*58+(u-.5)*8),66.4+v*3*sin(v*PI*2)+sin(u*PI),v*34*s+12*(u-.5)])
  }
  sphere(b,silk,0,70,0,10,8,11,hi?12:7,hi?8:4)
  return b
}
ROLES.brand={
  name:'판매 · 브랜드',action:'선물 상자 건네기',duration:4.8,coat:0x302f30,pants:0x3b3b40,shoe:0x292427,
  dress(c){
    const top=servFitted(c,this.coat,{hem:54,fit:.88})
    const {p,P,hi,med,n,dark,gold,thread,seam,panel,badge,binding}=servAtelier(c)
    const knit=mat(0x232222,.99,0,{side:T.DoubleSide}),waist=mat(0x37373b,.96)
    if(hi&&top.geometry){
      // Keep the wale width nearly constant in the body, with the grain
      // curving over the chest and falling straight towards the waistband.
      const pos=top.geometry.attributes.position,data=new Float32Array(pos.count*2)
      for(let j=0;j<pos.count;j++){
        const x=pos.getX(j),z=pos.getZ(j),y=pos.getY(j)
        data[2*j]=(x+.005*z*sin(y*.023)+1.6*sin(y*.025+x*.04))/440+.5
        data[2*j+1]=y/800
      }
      top.geometry.setAttribute('uv',new T.BufferAttribute(data,2))
      top.material.map=servRib(61,.85);top.material.needsUpdate=true
    }
    // Curved neckline and raised rib-knit binding, resting on the shell.
    const insert=mat(0x272527,.94,0,{side:T.DoubleSide})
    if(hi){
      grid(p,mat(0xffffff,.95,0,{side:T.DoubleSide}),24,6,(u,v)=>{
       let a=(u-.5)*PI,x=(38+15*v)*sin(a),y=503-12*v-31*v*cos(a)
       let z=mix(46*cos(a)-6,P(x,y,5.0).z,smooth(0,.158,v))
       const k=(.74+.18*smooth(.27,.74,v)-.082*abs(sin(a))-.104*bell(v-.96,.12))
       return [x,y,z,u,v,col(c.head.userData.skin).multiplyScalar(k)]
      })
    }else grid(p,insert,n(32,18,8),9,(u,v)=>{
      const a=(u-.5)*PI,s=sin(a),b=cos(a)
      const h=493-35*v*b,x=s*(43+11*v)
      let z=mix(44*b-4,P(x,h,3).z,smooth(0,.93,v))
      return [x,h,z]
    })
    grid(p,knit,n(40,22,12),3,(u,v)=>{
      const a=PI*(u-.5),x=(52+13*v)*sin(a),y=491-(30+13*v)*cos(a)
      return P(x,y,4+1.4*sin(PI*v)).toArray()
    })
    if(c.lod<2){
      const outline=mat(0x181719,.95)
      for(let h of [0,1])thread(p,outline,Array.from({length:21},(_,i)=>{
        const a=PI*(i/20-.5)
        return P((52+13*h)*sin(a),491-(30+13*h)*cos(a),4.3)
      }),1.25,21)
    }
    if(c.lod<2){
      for(let s of [-1,1])seam(dark,[[s*55,470],[s*94,465],[s*131,453],[s*135,421],[s*128,382],[s*127,326]],1.1,2.7,19)
      for(let s of [-1,1])seam(dark,[[s*115,145],[s*84,95],[s*68,70]],.83,3,8)
    }
    if(hi)binding([[87,125,112,-96],[83,131,118,-99],[78,134,119,-101],[51,140,123,-105],[45,142,123,-106],[43,141,121,-105],[42,133,115,-101]],waist,2)
    else binding([[86,136,112,-106],[80,148,125,-113],[73,149,128,-116],[46,149,129,-116],[43,146,128,-115],[41,141,125,-112]],waist,1)
    if(c.lod<2){
      for(let s of [-1,1]){
        let loop=cube(p,waist,69*s,hi?62:60,hi?109:116,11,37,6)
        loop.rotation.set(0,s*.46,s*.06)
        thread(p,dark,hi?[[s*61,77,109],[s*61,59,112],[s*63,44,112]]:[[s*61,77,122],[s*61,59,123],[s*63,44,123]],1,5)
      }
      thread(p,dark,hi?[[2,79,120],[2,62,123],[1,44,124]]:[[2,79,130],[2,62,130],[1,44,130]],1.1,5)
    }
    badge(-81,341)
    const parcel=servGift(c),q=basis(V(-1,0,0),V(0,0,-1),V(0,-1,0))
    return f=>{
      parcel.visible=f.active
      if(!f.active){
        for(const s of [-1,1]){
          const top=s<0
          f.arm(s,[s*62,862+(top?2:-4)+2*sin(f.t*1.66),top?183:146],Q().setFromEuler(new T.Euler(top?-.105:.045,-s*.025,-s*.888,'ZXY')),.40,1,[.25*s,-.96,-.62],1)
        }
        f.nod(.029,.035*sin(f.t*.98))
        return
      }
      const k=f.k,breath=sin(f.t*1.8),dip=f.active?bell(f.u-.36,.14):0
      f.lean(k*.048+dip*.043)
      f.nod(.034+.098*dip)
      const y=935+2.3*breath+104*k+22*sin(k*PI),z=257+181*k
      parcel.position.set(0,y,z)
      for(const s of [-1,1])f.arm(s,[s*61,y-20,z-67],q,.04,1,[s*.34,-1,-.56])
    }
  }
}


// Reception. Bias-cut champagne scarf wound around the neck. The silk edges
// cross at the brass knot, then the ends rest on two different bust planes.
function servScarf(c,a){
  const {p,P,hi,n,thread}=a
  const silk=mat(0xd5a47a,.51,.11,{side:T.DoubleSide}),glint=mat(0xefce9f,.47,.11,{side:T.DoubleSide}),shade=mat(0x80513b,.81),dark=mat(0x573724,.78)
  function band(u,v){
    const phi=u*tau,co=cos(phi),si=sin(phi)
    const fold=3.8*sin(2.4*PI*v+.8*si)+1.9*sin(4.3*PI*v-si*.64)
    const front=Math.max(0,co)
    let x=(51+18*v+fold)*si
    let z=-6+(66+31*v+fold-(hi?16*v*max(0,-co):0))*co+6*front
    let y=524-46*v-14*front-10*si*front+7*si*v
    return [x,y,z]
  }
  grid(p,silk,n(42,20,9),n(16,7,3),band,true)
  if(c.lod<2){
    for(let t of [.01,.38,.69,.98]){
      const pts=Array.from({length:25},(_,i)=>{
        const [x,y,z]=band(i/25,t)
        return [x*1.017,y,z*1.015]
      })
      thread(p,t===.38?glint:t===.69?shade:dark,pts,t===.38?1.55:1.15,45,true)
    }
  }
  const strips=[
    [[45,475,77,17],[38,461,84,22],[34,438,93,40],[31,414,106,47],[34,386,119,33],[33,361,123,.8]],
    [[49,476,78,19],[65,465,81,29],[82,454,85,35],[94,435,92,29],[105,419,97,20],[119,399,100,.8]]
  ]
  for(const [j,data] of strips.entries()){
    const calc=(u,i)=>{
      const [x,y,z,w]=data[i],v=i/(data.length-1),t=u-.5
      const wave=sin(PI*u)*7+sin(PI*2*u+.7*i)*3
      const X=x+t*w*(j?.78:1),Y=y+t*w*(j?.59:-.11)
      const D=hi?mix(z,P(X,Y,4.5).z,smooth(0,.97,v)):z
      return [X,Y,D+wave-abs(t)*(hi?2:4)+(j?-t*(hi?2:9):0)]
    }
    grid(p,j?silk:glint,n(12,6,2),data.length-1,(u,v,i)=>calc(u,i))
    if(c.lod<2){
      for(const u of [0,1,.32,.71]){
        const edge=data.map((_,i)=>vec(calc(u,i)).add(V(0,0,1)))
        thread(p,u===0||u===1?dark:u<.5?shade:glint,edge,u===0||u===1?1.18:1.44,14)
      }
    }
  }
  const knot=sphere(p,silk,46,478,88,19,16,14,n(17,10,6),n(10,6,4))
  knot.rotation.z=-.59
  if(hi)thread(p,glint,[[34,487,94],[39,483,100],[52,471,100],[57,468,95]],1.95,9)

}
ROLES.desk={
  name:'안내데스크',action:'손바닥으로 길 안내',duration:4.65,coat:0xf7eedc,pants:0x3a393e,shoe:0x2a2325,skirt:true,
  dress(c){
    const top=servFitted(c,this.coat,{hem:-114,fit:.98}),a=servAtelier(c)
    const {p,P,hi,n,dark,gold,ivory,seam,panel,badge,monogram,thread}=a
    if(top.geometry){
      const geo=top.geometry,q=geo.attributes.position
      for(let i=0;i<q.count;i++){
        const x=q.getX(i),y=q.getY(i),z=q.getZ(i)
        if(y>-38)continue
        const tail=smooth(-38,-112,y)
        const vent=(z>0?(hi?51:42):7)*bell(x,z>0?(hi?25:23):14)
        q.setY(i,y+tail*(vent+(hi?22:8)*(x/160)**2))
      }
      q.needsUpdate=true;geo.computeVertexNormals()
    }
    const stitch=mat(0xa4917b,.88),rim=mat(0x765e49,.84),cloth=mat(0xeee3ce,.94),edge=mat(0xd3bfa7,.92)
    const facing=mat(0xfffcf5,.90)
    panel(facing,[[470,-51,51],[449,-35,35],[424,-21,21],[398,-18,18],[356,-15,15],[315,-10,10],[271,-5,5],[242,0,.2]],1,3,1,6)
    panel(mat(col(c.head.userData.skin).multiplyScalar(hi?.88:.93),.90),[[484,-48,48],[468,-47,47],[447,-36,36],[426,-21,21],[412,-19,19]],1,6,.7,5)
    if(c.lod<2){
      seam(stitch,[[-19,412],[0,411],[19,412]],1.0,7,7)
      for(const s of [-1,1]){
        const band=[[s*64,478],[s*58,463],[s*47,448],[s*24,434],[s*20,421],[s*18,392],[s*15,356],[s*9,300],[s*4,263],[0,242]]
        seam(rim,band,1.29,6.4,25)
        if(hi)seam(edge,band.map(([x,y])=>[x+s*3.9,y]),.87,3.7,25)
        seam(edge,[[s*76,340],[s*80,285],[s*76,214],[s*78,147],[s*88,103],[s*102,39],[s*117,-88]],.88,3.4,17)
        const flap=[[118,72,113],[115,71,112],[107,71,114],[81,75,119],[70,80,119],[68,83,116]]
        panel(cloth,flap,s,6,1.5,6)
        seam(stitch,[[s*71,116],[s*92,118],[s*112,121],[s*118,88],[s*116,72],[s*102,67],[s*79,69],[s*71,116]],1.16,8,23)
        seam(edge,[[s*71,111],[s*91,114],[s*113,117]],1.0,8,6)
        if(hi){
          // Darts trace the curved back as it falls into the jacket skirts.
          const geo=top.geometry,q=geo.attributes.position
          const rows=new Map()
          for(let i=0;i<q.count;i++){
            const x=q.getX(i),y=q.getY(i),z=q.getZ(i)
            if(y>405||z>=-40||y<-95)continue
            const k=Math.round(y/16),d=Math.abs(x-s*(58+.00024*(y-175)**2))
            if(!rows.has(k)||rows.get(k).d>d)rows.set(k,{x,y,z,d})
          }
          const path=Array.from(rows.values()).sort((a,b)=>b.y-a.y).map(({x,y,z})=>[x,y,z-1.3])
          if(path.length>3)thread(p,edge,path,.82,20)
        }
      }
      seam(rim,[[0,240],[12,202],[12,172],[9,94],[6,29],[3,-32],[0,-71]],1.5,4.7,19)
      seam(edge,[[-21,185],[-13,185],[-4,185]],2.1,3.9,5)
      monogram(89,335)
    }
    const btn=P(-3,185,hi?8:6)
    place(sphere(p,stitch,0,0,0,10,10,4,n(15,8,5),n(7,5,3)),btn)
    place(sphere(p,ivory,0,0,0,8.8,8.8,3,n(14,8,5),n(7,5,3)),btn.clone().add(V(0,0,2.7)))
    if(hi)for(let s of [-1,1])sphere(p,gold,btn.x+2*s,btn.y,btn.z+5.8,.93,.93,.5,6,3)
    badge(-93,338)
    servScarf(c,a)
    const v=V(.89,.09,.45).normalize(),palm=V(-.41,1,.73).normalize(),x=v.clone().cross(palm).normalize()
    const goal=basis(x,v.clone().negate(),x.clone().cross(v).negate())
    const still=s=>Q().setFromEuler(new T.Euler(s===-1?-.105:.045,-s*.025,-s*.888,'ZXY'))
    return f=>{
      const k=f.k,glance=f.active?smooth(.08,.27,f.u)*(1-smooth(.57,.76,f.u)):0
      const b=1.3*sin(f.t*1.8)
      f.lean(.016*k,.093*k,-.021*k)
      f.nod(.018*k,.373*glance+.032*sin(f.t*.88)*(1-k))
      f.arm(-1,[-61,872+11*k+b,182+11*k],still(-1),.4,1,[-.25,-.96,-.62],1)
      const wrist=V(61,859+b,147).lerp(V(521,1032,178),k).addScaledVector(V(0,45,153),sin(k*PI))
      f.arm(1,wrist,still(1).slerp(goal,k),mix(.4,.04,k),1,[.25,-.96,-.62],1-k)
    }
  }
}


// Office tablet with rounded, separate display glass, chassis and rear lens.
// Positive local Z is the back. The lit side faces the employee.
function servTablet(c){
  const tablet=group(c.root,'Tablet · anodised graphite'),hi=!c.lod
  function slab(color,w,h,d,z,r,rough,metal){
    const x=w/2,y=h/2,shape=new T.Shape()
    shape.moveTo(-x+r,-y);shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r)
    shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y)
    shape.lineTo(-x+r,y);shape.quadraticCurveTo(-x,y,-x,y-r)
    shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y)
    const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:hi&&d>3,bevelSegments:2,bevelThickness:.65,bevelSize:.65,curveSegments:hi?5:2})
    place(add(tablet,g,mat(color,rough,metal)),[0,0,z-d/2])
  }
  slab(0x818088,212,158,7,0,12,.37,.38)
  slab(0x55535c,209,155,1.7,4,11,.48,.25)
  slab(0x23242c,209,155,1.8,-4.15,11,.25,.17)
  if(c.lod<2){
    let screen=texture(512,360,(a,w,h)=>{
      a.fillStyle='#e9efe9';a.fillRect(0,0,w,h)
      a.fillStyle='#26394c';a.fillRect(0,0,w,43);a.fillRect(0,43,74,h)
      a.fillStyle='#f5efe4';a.fillRect(20,18,83,7)
      for(let i=0;i<5;i++){
        a.fillStyle=i%2?'#d7e4e7':'#c4d8e2'
        a.fillRect(97,67+i*23,135-i*6,10)
        a.fillStyle='#51817e';a.fillRect(104+i*46,306-i*27,33,24+i*27)
      }
      a.strokeStyle='#314863';a.lineWidth=18;a.beginPath();a.arc(376,135,57,0,2*PI);a.stroke()
      a.strokeStyle='#cea255';a.beginPath();a.arc(376,135,57,0,2.8);a.stroke()
      a.fillStyle='#9dbabc'
      for(let i=0;i<4;i++)a.fillRect(329,250+i*22,155-i*10,10)
    })
    plane(tablet,unlit(0xf6f8fc,{map:screen}),0,0,-5.25,193,138).rotation.y=PI
    sphere(tablet,mat(0x24222b,.35,.15),-91,62,5.25,5.7,5.7,1.5,12,6)
    sphere(tablet,mat(0x192138,.16,.33),-91,62,6.1,3.8,3.8,1.4,10,5)
    sphere(tablet,mat(0xd0caf0,.16,.23),-92,63,7.4,.85,.85,.27,7,3)
    cube(tablet,mat(0x636168,.42,.24),105.9,33,0,1.45,24,3.5)
  }
  return tablet
}
ROLES.office={
  name:'사무 · 본사',action:'태블릿 자료 확인',duration:5.25,coat:0xc0bbb4,pants:0x968373,shoe:0x754b34,
  dress(c){
    const top=servFitted(c,this.coat,{hem:-12,fit:.01}),a=servAtelier(c)
    const {p,P,hi,n,dark,gold,ivory,thread,seam,panel,binding}=a
    const wool=mat(0xbab4ac,.97),cord=mat(0x3c3a3e,.77),stitch=mat(0x837c76,.93)
    const silver=mat(0x979496,.34,.46),leather=mat(0x53515a,.65,.15)
    if(hi)binding([[507,44,47,-54],[506,49,51,-59],[487,54,56,-62],[467,59,57,-64]],ivory,51,5)
    else binding([[518,44,49,-56],[518,51,53,-61],[494,57,57,-63],[466,62,59,-65]],ivory,25,6)
    panel(ivory,[[493,-48,48],[474,-54,54],[456,-51,51],[442,-36,36],[431,-16,16],[428,0,.2]],1,4,1,6)
    if(hi){
      grid(p,mat(0xffffff,.96,0,{side:T.DoubleSide}),14,8,(u,v)=>{
        let t=2*u-1,x=t*33*(1-v*.94),y=511-56*v
        const q=P(x,y,8.45+.97*(1-t*t))
        const f=smooth(511,501,y)
        q.z=mix(-6+51*sqrt(max(0,1-(x/42)**2)),q.z,f)
        return [q.x,q.y,q.z,u,v,col(c.head.userData.skin).multiplyScalar(.735+.15*smooth(.25,.63,v)-.095*abs(t)**2)]
      })
    }else panel(mat(0xefbd9c,.96),[[496,-25,25],[485,-20,20],[461,-5,5],[450,0,1]],1,6,.7,4)
    for(const s of [-1,1]){
      if(hi)panel(ivory,[[501,36,41],[488,27,49],[476,13,59],[466,10,51],[443,37,42]],s,10.8,2.5,6)
      else panel(ivory,[[497,42,48],[487,27,54],[475,8,58],[463,9,49],[447,37,43]],s,10,3,4)
      if(c.lod<2){
        seam(stitch,[[43*s,497],[29*s,487],[8*s,474],[11*s,462],[39*s,447],[58*s,476]],.92,11.8,15)
        seam(stitch,[[8*s,477],[2*s,463],[0,447]],.8,9,8)
      }
    }
    if(hi)binding([[486,60,59,-66],[479,68,66,-71],[473,72,72,-77],[468,72,71,-74]],wool,40,3,56)
    else binding([[487,62,63,-76],[478,69,72,-82],[467,75,77,-83],[466,74,75,-81]],wool,36,5,56)
    // A second strip conforms to the front surface, so the rolled collar
    // never falls behind the chest even with a loose sweater.
    grid(p,wool,n(48,24,12),3,(u,v)=>{
      const a=(u-.5)*PI,x=(56+14*v)*sin(a),y=486-(54+14*v)*cos(a)
      const pt=P(x,y,7+1.6*sin(v*PI))
      return [pt.x,pt.y,pt.z,u*.59,v]
    })
    if(hi)binding([[35,146,128,-111],[31,153,132,-116],[22,154,131,-115],[-15,156,131,-114],[-21,156,130,-114],[-23,154,129,-112],[-26,134,106,-99]],mat(0xb2afab,.98),5,3,91)
    else binding([[47,151,129,-114],[43,158,132,-118],[36,159,134,-119],[2,159,134,-119],[-7,159,133,-118],[-14,156,131,-114],[-16,128,105,-95]],mat(0xb4afa9,.98),3,3,112)
    if(c.lod<2){
      for(let s of [-1,1]){
        seam(stitch,[[s*72,468],[s*118,460],[s*134,451],[s*125,412],[s*125,371],[s*127,323]],1.13,3,16)
        seam(stitch,[[s*103,147],[s*121,86],[s*131,65]],.82,3,9)
      }
    }
    // Twin woven lanyard tapes terminate at a metal snap fitting.
    for(const s of [-1,1]){
      const points=[[72*s,491,0],[66*s,467,10],[58*s,424,8],[41*s,365,8],[21*s,309,8],[0,261,9]]
      const path=points.map(([x,y,h])=>P(x,y,h))
      path[0]=hi?V(60*s,479,-36):V(60*s,490,-36);path[1]=V(70*s,469,67)
      thread(p,cord,path,5.1,20)
      if(hi)thread(p,mat(0x767171,.88),path.map(q=>q.clone().add(V(1.4*s,0,4.88))),.76,20)
    }
    const latch=P(0,251,10)
    place(cube(p,cord,0,0,0,21,23,11),latch)
    place(sphere(p,silver,0,0,0,5,5,2,10,5),latch.clone().add(V(0,3,6)))
    const card=place(group(p,'Employee ID'),latch.clone().add(V(0,-64,2)))
    cube(card,silver,0,46,0,13,27,5)
    cube(card,cord,0,-3,-1,56,83,6)
    cube(card,leather,0,-3,2.2,52,79,3.4)
    cube(card,silver,0,36,4.5,18,11,3)
    if(c.lod<2){
      const logo=textTex('AN’S',220,94,'bold 72px Georgia,serif','#e5c892')
      plane(card,mat(0xffffff,.63,.14,{map:logo,alphaTest:.21}),0,0,4.2,39,16)
    }
    for(let s of [-1,1]){
      const w=c.hands[s]
      cylinder(w,ivory,0,-1,0,29,29,13,n(22,11,6)).scale.z=.82
      if(c.lod<2){
        const seam=cylinder(w,stitch,0,-7.1,0,29.1,29.1,1.2,n(22,11,6));seam.scale.z=.82
      }
    }
    const tab=servTablet(c)
    return f=>{
      const k=f.k,read=f.active?smooth(.073,.22,f.u)*(1-smooth(.72,.95,f.u)):0
      const scan=f.active?sin(f.a*1.6+.33)*read:0,b=sin(f.t*1.9)
      f.nod(.027+read*.39,.067+read*.074+.089*scan)
      f.lean(.026*k,.018+.033*k)
      card.rotation.x=-.027-.032*k
      tab.rotation.set(.79-.196*k,-.17+.1*k+.063*scan,-.052+.049*scan,'YXZ')
      tab.position.set(75-37*k+17*scan,995+109*k+2.3*b,294+30*k)
      for(let s of [-1,1]){
        const point=V(159*s,s===1?-23:-49,11.4).applyQuaternion(tab.quaternion).add(tab.position)
        const basisQ=basis(V(0,-s,0),V(s,0,0),V(0,0,1))
        const wrist=tab.quaternion.clone().multiply(basisQ).multiply(Q().setFromAxisAngle(X,-.085))
        f.arm(s,point,wrist,.12,1,[s*.52,-1,-.75])
      }
    }
  }
}

;

// --- transport.js ---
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
  if(hq)slab(mat(c.head.userData.skin),[[510,-24,24,-8,-8],[490,-21,21],[474,-11,11],[465,-1,1]],8,1,8)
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
   slab(mat(c.head.userData.skin),!lod?[[501,-28,28,-2,-2],[483,-24,24],[455,-11,11],[441,-1,1]]:[[495,-34,34],[481,-29,29],[459,-13,13],[437,-.8,.8]],10,1,6)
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
  signalWand(c)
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

;

// --- shop.js ---
// Service staff • dimensions are in the shared pattern's local millimetres.
// The paper patterns below follow the outline of each supplied front/side pair.
;(function(){
function workshop(c,job,outfit){
 const cook=job==='cook', clean=job==='cleaner', cinema=job==='cinema'
 const detail=c.lod===0, show=c.lod<2, L=(n,m,f)=>[n,m,f][c.lod]
 const twill=cinema?0x916c53:clean?0x694e3d:0x705441
 const piping=cinema?0x523529:0x433026
 const shirt=outfit.coat
 const root=c.root, head=c.head, torso=c.upper
 c.tunic(shirt,{hem:cinema?-70:-94,fit:cook?.05:clean?.16:.68})
 const bib=group(torso,'Apron • cut and stitched'), shirtDetails=group(torso,'Uniform • placket and insignia')
 const canvas=mat(twill,.94,0,{side:T.DoubleSide}), seam=mat(piping,.96), main=mat(shirt,.93,0,{side:T.DoubleSide}), badge=mat(0xe0dbd1,.37,.31), brass=mat(0xb59a6e,.49,.18), silver=mat(0xb5b3b0,.46,.25)
 const tp=(x,y,d=0)=>c.P(x,y,d)
 const drawLine=(p,m,pts,r=1,n=10)=>show&&rope(p,m,pts,r,L(n,Math.max(4,n>>1),3),L(4,3,3))
 function thread(p,m,F,r=1,n=12){let pts=[];for(let i=0;i<=n;i++)pts.push(F(i/n));return drawLine(p,m,pts,r,n)}
 // Render lapel and waist ruching as thin, continuous surfaces.
 function ribbon(p,m,line,r,w){
   let track=new T.CatmullRomCurve3(line.map(vec))
   return grid(p,m,2,L(19,10,5),(s,t)=>{
     let mid=track.getPoint(t),cross=track.getTangent(t).cross(V(...w)).normalize()
     return mid.addScaledVector(cross,(s-.5)*r*(.84+.16*sin(PI*t))).toArray()
   })
 }
 // Facing. A channel separates the zipper halves; chef's jacket uses offset studs.
 if(cinema){
   const neck=mat(0x38373a,.95,0,{side:T.DoubleSide})
   function collar(a,t){
    let rx=51+15*t,c=cos(a)
    return V(sin(a)*rx,499-8*t-(13+6*t)*max(0,c)-7*(1-c*c),-6+(58+13*t)*c)
   }
   grid(shirtDetails,neck,L(32,18,9),2,(s,t)=>collar(s*tau,t).toArray(),true)
   thread(shirtDetails,mat(0x282628),k=>collar(tau*k,0),1.6,26)
 }else{
   function collar(u,v){
    let delta=clean&&detail?.031+.078*(1-v)**3:.095+.12*(1-v)**3,a=mix(delta,tau-delta,u),z=cos(a)
    return V(sin(a)*(clean&&detail?46+16*v:51+16*v),(detail&&clean?521-41*v-28*max(z,0)**3-3*sin(a)**2:531-48*v-12*max(z,0)**3-5*sin(a)**2),
      -5+(clean&&detail?54+24*v:57+20*v)*z+6*max(0,z)*v)
   }
   grid(shirtDetails,main,L(36,17,9),4,(s,t)=>collar(s,t).toArray())
   const bind=cook?brass:mat(0x938573)
   thread(shirtDetails,bind,k=>collar(k,0),1.7,28)
   for(let s of [0,1])thread(shirtDetails,bind,k=>collar(s,k),1.65,6)
   if(cook){
    let pts=[[-58,316],[-58,395],[-58,429],[-57,440],[-51,445],[-29,446],[-2,446],[6,447]]
    drawLine(shirtDetails,brass,pts.map(([x,y])=>tp(x,y,4)),1.7,16)
    for(let s of [-1,1]){
     let p=tp(45*s,425,3.2)
     sphere(shirtDetails,silver,...p.toArray(),7.1,7.1,3.5,L(12,7,4),L(5,4,3))
     if(detail)sphere(shirtDetails,cream,p.x,p.y+1,p.z+2,5.9,5.9,2.4,9,4)
    }
    for(let s of [0,1]){let p=collar(s,1);drawLine(shirtDetails,brass,[p,tp(p.x,461,6),tp(p.x,446,4)],1.7,6)}
   }else{
    for(let s of [0,1]){
     let p=collar(s,1)
     drawLine(shirtDetails,bind,[p,tp(s? -6:6,460,6),tp(s?-1.5:1.5,428,3),tp(s?-1.4:1.4,351,3),tp(s?-1.5:1.5,298,4)],1.5,14)
     if(detail)thread(shirtDetails,bind,k=>tp(s?-7:7,447-150*k,3),.72,9)
    }
    let p=tp(0,426,8)
    sphere(shirtDetails,silver,...p.toArray(),5,7,4,8,5)
    if(show)drawLine(shirtDetails,silver,[tp(-2,424,9),tp(-2,403,10),tp(2,403,10),tp(2,424,10)],1.25,9)
   }
 }
 // Wrap a half apron around the hips; the back remains open around the trousers.

 const shopCut=(cook||cinema)&&detail
 const cutWaist=clean&&detail
 const top=shopCut?(cook?355:146):cutWaist?122:clean?100:cinema?111:96
 const bottom=shopCut?(cook?-415:-252):cutWaist?-301:clean?-308:cinema?-279:-411
 // The split trails behind the side seam. A soft arc, not a flat skirt plane,
 // connects the centre panel to the open sides of the apron.
 const drapeRows=[[ -top,135,121,-48],[-89,142,128,-50],[-55,153,132,-52],
   [-12,162,137,-53],[35,170,141,-55],[94,174,145,-56],[176,179,151,-58],
   [259,183,157,-60],[-bottom,185,160,-61]]
 function cloth(x,y,d=0){
    const [,r,z,b]=section(drapeRows,-y),s=abs(x),down=top-y
    const v=sat(down/(top-bottom)),a=1.93*x,ca=cos(a),sa=sin(a)
    const valley=(t,w)=>.72*bell(t+w*.85,w)-bell(t,w*.63)
    // Relaxed pulls, primarily between the sash edges and pocket corners.
    let h=4.6*valley(down-52+43*(s-.37)+(x>0?6:-3),14)*bell(s-.48,.37)
    h+=3.1*valley(down-73+74*(s-.28),16)*bell(s-.46,.32)
    h+=4.6*valley(down-210+170*(s-.21)+(x<0?13:-9),27)*bell(s-.34,.31)
    h+=3.7*valley(down-266+95*(s-.33),28)*bell(s-.52,.23)
    h+=4.1*valley(down-303-185*(x-.1),44)*bell(x-.12,.36)
    h+=4.2*valley(down-319+219*(s-.24),43)*bell(s-.34,.35)
    h+=smooth(.24,.94,v)*(2.55*sin(19*x+v)+1.5*sin(33*x-2*v)+1.2*sin(45*x+4.5*v))
    h+=3.5*bell(s-.67,.17)*sin(28*s-v*3)
    h*=1.18*smooth(26,51,down)
    h+=7*bell(s-.55,.3)*smooth(25,44,down)*smooth(157,55,down)
    let yr=y-4.5*cos(PI*x)*(1-v)-1.2*sin(6*x+3*v)+
      smooth(.68,1,v)*(23*s**1.8+1.55*sin(13*x+.65))
    const side=ca>=0?ca:ca/.352
    let dz=ca>=0?6+(z-6)*pow(ca,.89):6+(6-b)*side
    dz+=bell(s-.36,.24)*smooth(5,-90,y)*4
    return V((r+h*.68+d)*sa,yr,dz+(h+d)*ca)
 }
 function clothPattern(parent,base,yt,yb){
   const threadColor=col(0x36211c)
   const stitchColor=col(0x97745a)
   const soft=mat(0xffffff,.947,0,{side:T.DoubleSide})
   // Narrow, turned tape follows the same surface in the stride pass.
   function edge(fn,n,w,tint=threadColor){
    grid(parent,soft,n,1,(u,v)=>{
      let q=fn(u,(v-.5)*w)
      return [q.x,q.y,q.z,u,v,tint]
    })
   }
   grid(parent,soft,46,29,(u,v,j)=>{
    // Concentrate edge loops where the short dart folds leave the waistband.
    v=j<2?.038*j:j<11?.076+(j-2)*.020:j<19?.256+(j-11)*.048:.64+(j-19)*.036
    const x=u*2-1,s=abs(x),y=mix(yt,yb,v),h=yt-y
    const p=cloth(x,y)
    let val=.963-.12*s**1.5-.22*bell(h-35,17)
    val-=.42*bell(h-57+56*(s-.38),7.8)*bell(s-.41,.32)
    val+=.24*bell(h-67+56*(s-.38),9)*bell(s-.41,.31)
    val-=.33*bell(h-72+76*(s-.28),7.9)*bell(s-.49,.23)
    val-=.15*bell(h-54+22*s,10)*bell(s-.10,.45)
    val-=.27*bell(h-300-187*(x-.08),23)*bell(x-.04,.48)
    val-=.28*bell(h-309+240*(s-.25),29)*bell(s-.34,.32)
    val-=.15*bell(h-271,7)*(1-smooth(.59,.77,s))
    val-=.18*bell(s-.69,.045)*smooth(67,158,h)
    val+=.047*sin(21*x+1.7*v)+.021*sin(42*x-2*v)
    val-=.19*smooth(.97,1,s)+.16*smooth(.955,1,v)
    return [p.x,p.y,p.z,u,v,col(base).multiplyScalar(max(.27,val))]
   })
   edge((u,k)=>cloth(u*2-1,yb+1+k,1.5),46,2.4)
   edge((u,k)=>cloth(u*2-1,yb+11+k,1.3),46,1.16)
   for(let s of [-1,1])edge((u,k)=>cloth(s*(.994+k*.003),mix(yt-32,yb,u),1.5),26,2.7)
   // The original pocket is empty. Two vertical tacks divide three channels.
   const tack=.266,extent=.746
   function pocket(x,v,k=0){
    let y=mix(24,-139,v)-4*cos(2.8*x)
    let r=abs(x),drop=smooth(.84,1,v),d=min(abs(r-tack),extent-r)
    let swell=smooth(0,.12,d)*(1-drop)
    let wave=5.2*sin(PI*v)*bell(r-.36,.27)*sin(8*v+10*r)+1.6*bell(v-.29,.14)*cos(21*r)
    return cloth(x,y,3.4+swell*(6.5-.8*v+wave)+2*bell(v-.03,.05)+k)
   }
   grid(parent,soft,36,13,(u,v)=>{
     let x=extent*(u*2-1),q=pocket(x,v),r=abs(x)
     let pull=v-1.13+r*1.05+(x<0?.155:-.03)
     let val=.91+.056*cos(17*x-1.7*v)-.34*bell(pull,.131)*bell(x,.65)
        -.20*bell(v-.78+1.02*r,.10)*bell(r-.41,.27)+.15*bell(pull-.16,.12)*bell(x,.65)
        -.15*bell(r-tack,.029)-.14*bell(v-.055,.04)-.11*bell(v-.99,.04)
     return [q.x,q.y,q.z,u,v,col(base).multiplyScalar(max(.27,val))]
   })
   for(let v of [0,.077,1])edge((u,k)=>pocket(extent*(2*u-1),v+k/163,1.2),36,v===.077?1.2:2.4)
   for(let s of [-1,1])for(let xp of [extent,tack]){
     edge((u,k)=>pocket(s*xp+k*.0034,u,1.4),17,xp===extent?2.2:1.6)
     edge((u,k)=>pocket(s*(xp-.009)+k*.0034,u,1.4),17,.87,stitchColor)
   }
 }
 const panels=[
 [top,139,124,-14],[top-33,145,129,-21],[26,159,134,-27],[0,164,136,-32],
 [-80,177,141,-37],[-140,181,146,-35],[bottom+11,clean?190:193,clean?173:151,-42],
 [bottom,clean?190:193,clean?173:151,-43]
 ]
 function apron(x,y,d=0){
   if(cutWaist)return cloth(x,y,d)
   let t=1
   while(t<panels.length-1&&panels[t][0]>y)t++
   let p=panels[t-1],q=panels[t],u=sat((p[0]-y)/(p[0]-q[0]))
   let a=1.55*x,r=mix(p[1],q[1],u),z=mix(p[2],q[2],u),back=mix(p[3],q[3],u)
   let relaxed=smooth(top,bottom,y),extra=sin(a*8-relaxed*1.1)*3.5*relaxed+cos(13*a+relaxed)*2
   let h=y+(6*abs(x)**2+1.5*cos(7*a))*smooth(bottom+70,bottom,y)
   return V((r+extra*.35+d*.46)*sin(a),h,back+(z-back)*pow(max(.0001,cos(a)),.58)+d+extra)
 }


 // A continuous apron for the chef. Unlike the short concession apron,
 // there is no belt seam across the chest panel, just a tie at the back.
 const pouch=[]
 const servingRows=cook?
 [[-355,109,138,.82],[-309,114,148,.88],[-258,119,144,.94],[-213,123,139,1.05],
  [-158,132,132,1.34],[-125,137,131,1.56],[-90,144,131,1.78],
  [-40,155,135,1.89],[0,162,141,1.91],[76,168,149,1.92],
  [158,173,154,1.93],[272,178,158,1.94],[415,182,164,1.96]]:
 [[-146,130,123,1.83],[-104,138,127,1.85],[-67,148,132,1.87],
   [-29,158,135,1.90],[16,166,140,1.91],[80,173,146,1.96],
   [162,181,151,1.985],[252,188,157,1.99]]
 function shopTwill(x,y,d=0){
  const [,rad,z,sweep]=section(servingRows,-y),s=abs(x)
  const a=sweep*x,ca=cos(a),sa=sin(a),r=rad*sa/sin(min(PI*.5,sweep))
  const length=(top-y)/(top-bottom),waist=cook?94:110
  const valley=(t,w)=>.78*bell(t-w*.78,w*.86)-bell(t,w*.57)
  const tack=smooth(8,56,top-y)
  let f=6.8*valley(y-waist+28-76*(s-.27),16)*bell(s-.36,.29)
  f+=4.1*valley(y-waist+48-92*(s-.23),13)*bell(s-.35,.25)
  f+=3.8*valley(y+88-126*(s-.23)+(x>0?5:-19),23)*bell(s-.24,.26)
  f+=4.6*valley(y+165-157*(s-.28),24)*bell(s-.31,.32)
  f+=3*valley(y+212-76*(s-.21),33)*bell(s-.45,.27)
  f+=3.2*sin(x*18+y*.008)*smooth(84,-174,y)
  f+=1.7*sin(30*x-y*.016)*smooth(196,15,y)
  if(cook)f+=4.1*valley(s-.69+.001*(y-210),.133)*bell(y-222,84)
  f*=tack
  const skirtZ=7+(z-7)*Math.sign(ca)*pow(abs(ca),.88)
  const capeZ=cook?tp(r,y,13+f*.28).z:skirtZ
  const blend=cook?smooth(87,197,y):0
  const raise=smooth(bottom+118,bottom,y)*((cook?29:23)*s**1.72+1.65*sin(11*x-.4))
  const dy=-4*(1-s)*bell(y-top,100)+1.9*sin(4*x-.45)*bell(y-waist,69)+raise
  const room=4.1*bell(s-.58,.23)*bell(y-45,76)
  return V(r+(f*.56+room+d)*mix(sa,0,blend),y+dy,mix(skirtZ,capeZ,blend)+(f+room+d)*mix(ca,1,blend))
 }
 function makeServiceApron(){
   const base=cook?0x705341:0x987457,waist=cook?94:110
   const satin=mat(0xffffff,.941,0,{side:T.DoubleSide})
   const dark=col(cook?0x37231d:0x4c3123)
   const golden=col(cook?0x927563:0xb99272)
   function hem(fn,n,w,c=dark){
     grid(bib,satin,n,1,(u,v)=>[...fn(u,(v-.5)*w).toArray(),u,v,c])
   }
   grid(bib,satin,42,cook?41:28,(u,v)=>{
     const x=u*2-1,s=abs(x),y=mix(top,bottom,v),p=shopTwill(x,y)
     const strain=bell(y-waist+28-76*(s-.27),9.3)*bell(s-.39,.28)
     const pinch=bell(y-waist+48-92*(s-.23),10)*bell(s-.41,.26)
     const dart=bell(y+88-126*(s-.23)+(x>0?5:-19),20)*bell(s-.24,.25)
     const dart2=bell(y+168-170*(s-.26),28)*bell(s-.29,.29)
     let val=.984-.107*s**1.28-.31*strain-.19*pinch-.286*dart-.27*dart2
     val-=.11*bell(y-26,8)*bell(s-.53,.29)+.18*smooth(.964,1,s)
     val-=.13*bell(s-.59,.058)*smooth(-33,-218,y)
     val+=.055*sin(23*x+.009*y)+.03*sin(37*x-.013*y)
     if(cook){
       val-=.16*bell(y-324,20)*bell(x+.46,.39)
       val-=.19*bell(s-.69+.001*(y-210),.101)*bell(y-222,84)
       val-=.20*bell(y-225+152*s,19)*bell(s-.36,.22)
     }else{
       val-=.20*bell(y-109,17)
       val-=.32*bell(x-.46,.22)*bell(y-29,50)
     }
     return [p.x,p.y,p.z,u,v,col(base).multiplyScalar(max(.31,val))]
   })
   for(const side of [-1,1]){
     for(const k of [0,1])hem((u,b)=>shopTwill(side*(.995-.018*k+b*.0034),mix(top,bottom,u),1.58),40,k?.82:2.45,k?golden:dark)
   }
   const stitch=(y,d,n,w,k=dark)=>hem((u,b)=>shopTwill(u*2-1,y+b,d),n,w,k)
   stitch(bottom+1.2,1.3,42,2.65)
   stitch(bottom+12,1.3,42,1.13)
   if(cook){
     stitch(top-1,1.3,42,2.6)
     stitch(top-22,1.3,42,1.2)
     stitch(top-18,1.3,42,.81,golden)
   }
   // Twin turned-in patch pockets. The right concession pocket opens
   // around the resting hand so the fingers slide behind its top edge.
   for(const s of [-1,1]){
     const wide=cinema&&s>0,before=bib.children.length
     const pose=(u,v,k=0)=>{
       let x=s*mix(wide?.138:.232,.775,u),y=mix(cook?19:42,cook?-152:-111,v)
       let relax=smooth(.72,1,v),w=sin(PI*u)
       let sag=(wide?8:5)*(1-v)*w
       let softness=5.8*bell(v-.60+.47*u,.118)-4.3*bell(v-.54+.53*u,.097)
       let gap=(8+softness)*(1-relax)
       if(wide)gap+=33*smooth(.84,.12,v)+11*bell(u-.16,.21)*bell(v-.24,.33)
       return shopTwill(x,y-sag,4+gap*w+1.25*bell(v-.05,.05)+k)
     }
     grid(bib,satin,17,12,(u,v)=>{
       const q=pose(u,v)
       const shade=.929-.136*bell(v-.06,.046)-.129*bell(u-.02,.054)
       -.302*bell(v-.54+.53*u,.088)+.082*bell(v-.60+.47*u,.12)
       -.12*bell(v-.9+.78*u,.19)-.117*bell(v-1,.04)
       return [q.x,q.y,q.z,u,v,col(base).multiplyScalar(shade)]
     },false,s<0)
     for(let v of [0,.088,1])hem((u,b)=>pose(u,v+b/163,1.66),17,v===.088?1.2:2.2)
     for(let u of [0,1])hem((v,b)=>pose(u+b*.0076,v,1.57),12,1.89)
     hem((u,b)=>pose(u,.066+b/163,1.67),17,.84,golden)
     if(wide){
       const local=group(c.upper,'Apron • pocket ease')
       const set=bib.children.slice(before),piece=collect(bib,set,false)
       for(const o of set){bib.remove(o);o.geometry.dispose()}
       const obj=add(local,piece,satin,'Apron • moving pocket')
       obj.frustumCulled=false
       const anchor=group(obj,'Pocket mouth / hand registration')
       anchor.position.copy(pose(.37,0))
       c.pocketMouth=anchor
       c.pocketPanel=piece
       const pos=piece.attributes.position.setUsage(T.DynamicDrawUsage)
       let step=0
       for(const o of set){
         const num=o.geometry.attributes.position.count
         const isPanel=o===set[0]
         for(let j=0;j<num;j++){
           const i=j+step
           const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
           const u=isPanel?(j%18)/17:0
           const v=isPanel?Math.floor(j/18)/12:(42-y)/153
           const edge=o===set[4]||o===set[5]
           const along=isPanel?u:edge?0:(j%18)/17
           const lift=sin(PI*along)*(26*smooth(.84,.12,v)+7*bell(along-.16,.21)*bell(v-.24,.33))
           const a=mix(.138,.775,along)*section(servingRows,-y)[3]
           pouch.push([pos,i,x,z,sin(a)*lift,cos(a)*lift])
         }
         step+=num
       }
     }
   }
   if(cook){
     for(const side of [-1,1]){
       const strap=new T.CatmullRomCurve3([[side*38,492,-63],[side*56,500,-46],
         [side*69,497,17],tp(side*76,477,9).toArray(),tp(side*84,437,9).toArray(),
         tp(side*90,396,10).toArray(),shopTwill(side*.794,354,-2).toArray()].map(vec))
       function line(t,r){
         let p=strap.getPoint(t),n=strap.getTangent(t)
         let offset=V(side,0,0).addScaledVector(n,-side*n.x).normalize()
         return p.addScaledVector(offset,11.5*r)
       }
       grid(bib,satin,4,24,(u,v)=>[...line(v,u*2-1).toArray(),u,v,col(base).multiplyScalar(.85+.15*sin(PI*u))])
       for(let k of [-1,1])hem((u,b)=>line(u,k*.93+b/11.5),24,1.56)
       const end=shopTwill(side,92),knot=V(0,96,-109)
       const pts=[end,V(side*141,96,-41),V(side*116,97,-67),V(side*65,98,-96),knot]
       ribbon(bib,canvas,pts,20,[side*.44,0,-1])
     }
     ribbon(bib,canvas,[[-43,493,-68],[0,492,-76],[43,493,-68]],22,[0,0,-1])
   }
 }
 if(shopCut)makeServiceApron()
 else if(cutWaist)clothPattern(bib,0x735846,top,bottom)
 else {
 let apronMesh=grid(bib,mat(0xffffff,.94,0,{side:T.DoubleSide}),L(36,20,9),L(18,9,5),(u,v)=>{
    let x=u*2-1,y=mix(top,bottom,v),p=apron(x,y)
    let val=.88-.10*bell(v-.07,.038)+.057*sin(11*x+v*1.5)+.045*cos(23*x-3*v)
    return [p.x,p.y,p.z,u,v,col(twill).multiplyScalar(val)]
 })
 if(detail)darkOutline(apronMesh,1.05,0x35261e)
 thread(bib,seam,u=>apron(u*2-1,bottom+8,1.5),1.1,25)
 // Pockets are separate stitched overlays with turned hems.
 function pocket(x1,x2,y1,y2){
    let pocketMat=mat(clean?0x694d3e:cook?0x715542:0x946f56,.95,0,{side:T.DoubleSide})
    let face=(u,v)=>apron(mix(x1,x2,u),mix(y1,y2,v),4+sin(u*PI)*(5-2*v+(cinema&&x1>0?17*(1-v):0)))
    grid(bib,pocketMat,L(12,6,3),L(7,4,2),(u,v)=>face(u,v).toArray())
    thread(bib,seam,x=>face(x,0),1.45,13)
    if(detail)thread(bib,seam,x=>face(x,.09),.67,13)
    thread(bib,seam,x=>face(x,1),1,13)
    for(let edge of [0,1])thread(bib,seam,y=>face(edge,y),1,9)
    if(clean)for(let u of [.345,.655])thread(bib,seam,y=>face(u,y),1,9)
 }
 if(clean)pocket(-.80,.80,-4,-158)
 else for(let s of [-1,1])pocket(s<0?-.80:.265,s<0?-.265:.80,cinema?9:-11,cinema?-143:-182)

 }
 // Back tie. Cinema staff wear the bow on the front of their short apron.
 const tieSide=cinema?1:-1,tieY=shopCut&&cook?96:top-17,tieZ=cutWaist?-108:cinema?137:-110
 const bandPoint=(a,t)=>shopCut?
    V((133+7*t+1.3*cos(a*4+t*2))*sin(a),top+5-t*37-6*cos(a-.3)+2*sin(3*a+t*2),
      14+(117+3*t+1.84*sin(4*a+t*3))*cos(a)):cutWaist?
    V((138+5*t+.95*cos(5*a+3*t))*sin(a),
      top+4-t*34-5*cos(a-.15)+.88*sin(5*a+2*t),
      11+(119+3*t+1.8*sin(3*a+t*2))*cos(a)):
    V((142+7*t)*sin(a),top+4-t*34+2*cos(3*a+t*3),
   13+(117+5*t)*cos(a)+5*max(0,cos(a))*(1-t))
 if(!shopCut||!cook)grid(bib,canvas,L(40,21,9),4,(u,v)=>bandPoint(tau*u,v).toArray(),true)
 if(show){
    if(!shopCut||!cook)for(let y of shopCut?[0,.58,1]:[0,1])thread(bib,seam,k=>bandPoint(tau*k,y),1.3,33)
    let knot=group(bib,'Tied sash')
    knot.position.set(0,tieY,tieZ);if(!cinema)knot.rotation.y=PI
    if(shopCut){
      knot.scale.set(.91,1.2,1.16)
      knot.rotation.x=-.105
      if(cinema){knot.position.set(-82,tieY,109);knot.rotation.y=-.62;knot.scale.set(.80,1.10,.90)}
    }
    if(cutWaist){knot.scale.set(1.1,1.28,1.16);knot.rotation.x=-.096}
    for(let s of [-1,1]){
       ribbon(knot,canvas,[[s*7,1,5],[s*40,12,2],[s*67,6,0],[s*51,-25,5],[s*13,-5,10]],20,[0,0,1])
       ribbon(knot,canvas,[[s*6,1,3],[s*16,-41,14],[s*28,-93,27],[s*(s<0?24:41),s<0?-181:-155,cutWaist?50:32]],20,(cutWaist||shopCut)?[.73*s,0,1]:[0,0,1])
    }
    sphere(knot,canvas,0,0,11,13,15,11,9,6)
 }
 if(cook&&!detail){
    // Full-length canvas bib and straps arc from behind the collar onto the chest.
    let face=(x,v)=>tp(x*(112+20*v),328-253*v,8+3*v)
    grid(bib,canvas,L(25,14,7),L(11,6,4),(s,t)=>face(s*2-1,t).toArray())
    for(let s of [-1,1]){
      ribbon(bib,canvas,[[s*34,492,-70],[s*49,497,-65],[s*61,498,-31],[s*72,497,29],tp(s*83,464,13).toArray(),tp(s*93,396,8).toArray(),tp(s*98,324,7).toArray()],22,[s*.3,1,1])
      thread(bib,seam,v=>face(s,v),1,13)
    }
    ribbon(bib,canvas,[[-43,493,-68],[0,492,-76],[43,493,-68]],22,[0,0,-1])
    thread(bib,seam,k=>face(k*2-1,0),1.7,17)
    thread(bib,seam,k=>face(k*2-1,.095),.8,17)
 }
 if(show){
   let x=cook&&shopCut?-66:cook?-74:-77,y=cook&&shopCut?304:cook?276:clean&&detail?355:cinema&&shopCut?353:339
   let tag=group(cook?bib:shirtDetails,'Brushed metal badge')
   tag.position.copy(shopCut&&cook?shopTwill(-.54,y,9):tp(x,y,cook?17:7));tag.rotation.y=clean&&detail?-.40:-.32;tag.rotation.x=-.075
   cube(tag,seam,0,0,0,66,22,4)
   cube(tag,badge,0,.3,2.4,63,19,3)
   if(detail)cube(tag,cream,-1,7.2,4.4,58,1.5,.5)
   if(cook){
     cube(tag,silver,0,27,-2.4,10,39,5)
     cube(tag,badge,0,45,-7,12,22,14)
   }
   const text=textTex('AN’S',224,94,cinema?'bold 78px Arial':'76px Georgia',cook?'#f4dbac':cinema?'#deb77e':'#a07842')
   let m=unlit(0xffffff,{map:text,alphaTest:.23,side:T.DoubleSide})
   grid(cook?bib:shirtDetails,m,9,3,(u,v)=>[...(shopCut&&cook?shopTwill(.55+(u-.5)*.456,y-1+23*(.5-v),4.3):tp(72+(u-.5)*(cook?56:55),y-1+23*(.5-v),cook?12:4)).toArray(),u,1-v])
 }
 // Fabric follows the leading knee. Use one continuous ease shared by the
 // panel, its patch pocket and hem stitches so no seam pulls away in motion.
 // All apron surfaces share a single animated vertex buffer. Merge the
 // ties, patches and hems before evaluating their per-vertex stride weights.
 if(cutWaist){
   const pieces=[]
   bib.traverse(o=>{if(o.isMesh)pieces.push(o)})
   const combined=collect(bib,pieces,false)
   bib.clear()
   for(const part of pieces)part.geometry.dispose()
   add(bib,combined,mat(0xffffff,.94,0,{vertexColors:true,side:T.DoubleSide}),'Cut twill • sash, pleats and tack seams')
 }
 const fabric=[]
 if(clean){
   const rules=new Map()
   bib.traverse(o=>{
     if(!o.isMesh||rules.has(o.geometry))return
     const a=o.geometry.attributes.position
     const keep=[]
     for(let i=0;i<a.count;i++){
       let x=a.getX(i),y=a.getY(i)
       if(y>=42)continue
       let waist=cutWaist?smooth(48,-179,y):smooth(42,-253,y),edge=cutWaist?1-.64*smooth(127,190,abs(x)):1-.45*smooth(127,202,abs(x)),side=.5+.5*Math.tanh(x/49)
       keep.push([i,a.getY(i),a.getZ(i),waist*edge,side])
     }
     if(keep.length){
       a.setUsage(T.DynamicDrawUsage)
       rules.set(o.geometry,true)
       fabric.push([a,o.geometry,keep])
       o.frustumCulled=false
     }
   })
 }
 function stride(f){
   const leading=cos(f.a+.48)
   const swing=s=>.5*(Math.hypot(s,.15)+s)
   const left=18+90*swing(-leading),right=18+90*swing(leading)
   for(let [buf,g,keep] of fabric){
     for(let [i,y,z,influence,side] of keep){
       const lift=f.active?influence*1.044*mix(left,right,side):0
       buf.setY(i,y+.126*lift)
       buf.setZ(i,z+lift)
     }
     buf.needsUpdate=true;g.computeVertexNormals()
   }
 }
 let folded=false
 function foldPocket(handFree){
   if(!pouch.length||folded===handFree)return
   folded=handFree
   for(const [a,i,x,z,lx,lz] of pouch){a.setX(i,handFree?x-lx:x);a.setZ(i,handFree?z-lz:z)}
   pouch[0][0].needsUpdate=true;c.pocketPanel.computeVertexNormals()
 }
 return {detail,show,L,drawLine,thread,ribbon,main,canvas,silver,brass,badge,apron,stride,foldPocket}
}


function gripped(f,side,pt,q,curl=1,pole=[side*.47,-1,-.60]){
 f.arm(side,pt.clone().sub(V(0,-55,curl<1?-28.45:-31.52).applyQuaternion(q)),q,curl,1,pole)
}
function cinemaTub(c,k){
 const {show,detail,L}=k
 const p=group(c.root,'Fresh popcorn • handoff'),vanilla=mat(0xfff0c6),ruby=mat(0xb44031),gold=mat(0xdfaf4d),ceramic=mat(0xfffaed)
 const shell=mat(0xffffff,.76)
 grid(p,shell,L(48,32,16),1,(u,v,i,j)=>{
   let r=77-16*v
   return [sin(u*tau)*r,80-158*v,cos(u*tau)*r,0,0,col((u*8)%1>.49?0xbc4f3f:0xfff0cc)]
 },true)
 cylinder(p,ceramic,0,79,0,80,80,7,L(36,20,11))
 cylinder(p,vanilla,0,-78,0,62,62,4,L(34,18,9))
 cylinder(p,gold,0,72,0,77.6,77,4,L(36,20,11))
 if(show)cylinder(p,gold,0,-71,0,63,62,3,22)
 // Unrepeated kernel clusters, seeded arrangement to keep comparison frames stable.
 let palette=[mat(0xfff5d0),vanilla,mat(0xffdf98),mat(0xf0c77f)]
 let total=L(46,26,10)
 for(let i=0;i<total;i++){
   let a=i*2.39996,r=68*sqrt(i/(total-1))
   let x=r*sin(a),z=r*cos(a),y=82+23*(1-(r/68)**2)+4*sin(12*a),size=L(10.4,14,22)*(1+.18*cos(i))
   let kernel=sphere(p,palette[i%4],x,y,z,size*1.18,size*.99,size,L(7,5,4),L(4,3,3))
   kernel.rotation.set(sin(i),a,sin(a))
   if(detail){
    sphere(p,palette[(i+1)%3],x+7,y+5,z+4,7,8,8,5,3)
    sphere(p,palette[i%3],x-6,y+6,z+1,8,9,6.4,5,3)
   }
 }
 if(typeof batchRigid==='function')batchRigid(p)
 return p
}
ROLES.cinema={
 name:'영화관 매점',action:'팝콘 건네기',duration:4.6,coat:0x434245,sleeve:0x434245,pants:0x38383c,shoe:0xe8e3dc,short:true,
 dress(c){
   const k=workshop(c,'cinema',this)
   const tub=cinemaTub(c,k)
   return f=>{
     tub.visible=f.active;k.foldPocket(f.active)
     if(!f.active){
       if(!c.lod){
         let q=V(137,84,110).applyQuaternion(c.upper.quaternion).add(c.upper.position)
         f.arm(1,q,[.12,.5,-.448],.043,1,[.67,-1,-.38])
       }else f.arm(1,[132,908,144],[.13,.21,-.15],.10,1,[.55,-1,-.4])
       return
     }
     const show=smooth(.14,.49,f.u)*(1-smooth(.63,.93,f.u)),raise=sin(PI*show)
     let y=1008+107*show+25*raise,z=247+202*show
     tub.position.set(0,y,z)
     f.lean(.065*show)
     f.nod(.18*(1-show),.02*cos(f.a))
     for(let s of [-1,1]){
       const v=V(s*sin(.33),-.16,-cos(.33)).normalize(),n=V(s*cos(.33),0,sin(.33))
       let q=basis(v.clone().cross(n),v,n)
       f.arm(s,[s*104.1,y-35,z-45],q,.27,1,[s*.46,-1,-.42])
     }
   }
 }
}


function pastryBowl(c,k){
 const {show,detail,L}=k
 let bowl=group(c.root,'Pastry • steel bowl'),whisk=group(c.root,'Pastry • balloon whisk')
 const brushed=mat(0xa9adb1,.41,.47,{side:T.DoubleSide}),rim=mat(0xe3e3df,.29,.51)
 const batter=mat(0xf8e1ad,.65),rod=mat(0xbdbfc3,.38,.46)
 const profile=[[68,128],[64,128],[60,124],[48,123],[15,117],[-18,101],[-43,81],[-57,65],[-62,53],[-62,.1]]
 grid(bowl,brushed,L(36,19,10),profile.length-1,(u,v,i)=>{
    let [y,r]=profile[i]
    return [r*sin(tau*u),y,r*cos(tau*u)]
 },true)
 cylinder(bowl,brushed,0,-62,0,54,53,6,L(32,18,8))
 if(show){
    let loop=add(bowl,new T.TorusGeometry(127,4,5,L(36,18,8)),rim)
    loop.position.y=66;loop.rotation.x=PI/2
 }
 cylinder(bowl,batter,0,20,0,117,110,14,L(32,17,9))
 sphere(bowl,batter,0,25,0,115,11,115,L(32,17,8),L(6,4,3))
 // Whisk pivots at the submerged tip, not at the wrist.
 cylinder(whisk,rod,0,165,0,8,7,119,L(13,8,5))
 cylinder(whisk,mat(0x453738),0,232,0,18,18,140,L(18,10,6))
 cylinder(whisk,rim,0,164,0,19,19,9,L(18,10,6))
 cylinder(whisk,rim,0,300,0,19,19,8,L(18,10,6))
 for(let i=0;i<L(5,3,1);i++){
   let a=i*PI/5,points=[[0,117],[21,73],[32,31],[25,14],[0,7],[-25,14],[-32,31],[-21,73],[0,117]]
   rope(whisk,rod,points.map(([r,y])=>[r*cos(a),y,r*sin(a)]),2.2,L(20,11,6),L(5,4,3))
 }
 if(typeof batchRigid==='function'){batchRigid(bowl);batchRigid(whisk)}
 return {bowl,whisk}
}
ROLES.cook={
 name:'조리',action:'반죽 젓기',duration:4.8,coat:0xf6f4f1,sleeve:0xf6f4f1,pants:0x343333,shoe:0x2b2929,
 dress(c){
   const k=workshop(c,'cook',this)
   let {bowl,whisk}=pastryBowl(c,k)
   return f=>{
    bowl.visible=whisk.visible=f.active
    if(!f.active)return
    const a=f.a*4,tilt=sin(f.a)
    let center=V(23+6*tilt,961+4*cos(f.a),286)
    bowl.position.copy(center)
    let tip=center.clone().add(V(48*sin(a),-6+6*sin(a*2),52*cos(a)))
    let axis=V(-.45+.095*cos(a),1,-.12-.078*sin(a)).normalize()
    whisk.position.copy(tip);whisk.quaternion.setFromUnitVectors(Y,axis)
    const normal=axis.clone().cross(V(0,0,-1)).normalize()
    const hand=basis(axis,normal.clone().cross(axis),normal)
    f.lean(.079+.01*sin(a),-.033)
    f.nod(.37+.022*cos(a),.083*sin(a))
    gripped(f,-1,tip.clone().addScaledVector(axis,228),hand,.985,[-.79,-1,-.28])
    let inside=V(.29,-.09,-1).normalize(),out=V(.83,-.75,.08).normalize()
    let up=inside.clone().cross(out).normalize()
    f.arm(1,center.clone().add(V(139,-38,-52)),basis(up,inside,up.clone().cross(inside)),.24,1,[.55,-1,-.43])
   }
 }
}


// Cleaner. The two yellow gauntlets are alternate props: carried in the
// relaxed pose, tucked under the linen tray strap on the moving trolley.
function washingGloves(c,k){
 const {detail,show,L}=k
 const p=group(c.root,'Pair of rubber gauntlets')
 for(let i=0;i<2;i++){
   const rubber=mat(i?0xf6ce61:0xe5b545,.70),edge=mat(0xd9a83d,.81)
   const g=group(p,'Glove')
   g.position.set(i?4:-4,0,i?7:-7)
   g.rotation.z=c.lod?(i?.17:-.13):(i?.087:-.065)
   loft(g,rubber,[[-96,37,15,-14],[-84,35,14,-13],[-42,27,13,-11],[-18,21,11,-8],[8,19,11,-8],[37,27,13,-9],[63,34,10,-12],[101,34,9,-8],[111,30,8,-7],[113,.05,.1,-.1]],L(14,8,5),null,0,0)
   if(show){
     let rim=cylinder(g,edge,0,94,0,38.1,38,7,L(15,8,5))
     rim.scale.z=.41
     let hole=cylinder(g,mat(0xb98931),0,98,0,35,33,2,L(14,7,5))
     hole.scale.z=.35
   }
   if(show||i===1)for(let j=0;j<4;j++){
      let l=[62,69,60,49][j],d=j-1.5
      let finger=sphere(g,rubber,d*17,-101-l*.36,1,8.7,l*.62,7.9,L(9,6,4),L(6,4,3))
      finger.rotation.z=d*.065
   }
   sphere(g,rubber,31,-78,7,11,34,12,L(9,6,4),L(6,4,3)).rotation.z=.60
 }
 if(typeof batchRigid==='function')batchRigid(p)
 return p
}
function hotelCart(c,k){
 const {detail,show,L}=k
 const p=group(c.root,'Housekeeping • rolling trolley'),frame=group(p,'Trolley frame'),wheels=[]
 const jet=mat(0x353c3f,.68),tread=mat(0x252829,.9),metallic=mat(0xa7aba7,.40,.40)
 const beige=mat(0xcdb99a),linen=mat(0x61605d,.96),canvas=mat(0x6e695e,.95)
 const rubber=mat(0x353c40),trim=mat(0xb7955a,.41,.29)
 const tube=(pts,d,n=12,m=metallic)=>rope(frame,m,pts,d,L(n,max(5,n>>1),4),L(10,7,4))
 function rail(x,y,z,r,h,m=metallic){return cylinder(frame,m,x,y,z,r,r,h,L(13,8,5))}
 function roll(x,y,z,r,h,m=metallic){let o=rail(x,y,z,r,h,m);o.rotation.z=PI/2;return o}
 function rack(y,z,w,d,h,m){
    cube(frame,m,0,y,z,w,18,d)
    for(let s of [-1,1]){
       cube(frame,m,0,y+h*.5,z+s*(d-15)*.5,w,h,16)
       cube(frame,m,s*(w-16)*.5,y+h*.5,z,16,h,d)
    }
 }
 // Caster forks rotate around a common axle. The tyre marks use the same
 // distance as the 410 mm step, 820 mm over each full walking cycle.
 for(let s of [-1,1])for(let z of [531,854]){
   const x=s*171
   let g=group(p,'Caster tyre')
   g.position.set(x,57.3,z)
   function wheel(m,r,h,dx){
      cylinder(g,m,dx,0,0,r,r,h,L(19,10,6)).rotation.z=PI/2
   }
   wheel(tread,57.3,36,0)
   wheel(metallic,41,38,0)
   wheel(jet,29,41,0)
   wheel(trim,12,48,0)
   if(show)for(let i=0;i<5;i++){
     let angle=tau*i/5
     cylinder(g,metallic,s*21,33*sin(angle),33*cos(angle),4.3,4.3,3,6).rotation.z=PI/2
   }
   for(let q of [-1,1])cube(frame,jet,x+q*25,90,z,8,73,24)
   rail(x,126,z,26,31,jet)
   roll(x,57.3,z,9,64,metallic)
   if(typeof batchRigid==='function')batchRigid(g)
   wheels.push(g)
 }
 rack(146,691,468,524,51,jet)
 rack(729,690,463,510,63,jet)
 for(let s of [-1,1]){
   // Brushed side posts and the forward-swept handle.
   rail(s*211,450,452,14,582)
   rail(s*211,450,930,14,582)
   tube([[s*211,755,452],[s*211,856,450],[s*211,890,432],[s*211,966,353],[s*211,977,342]],13)
   rail(s*211,757,930,17,83,jet)
   rail(s*211,246,452,16,19,trim)
   rail(s*211,246,930,16,19,trim)
 }
 roll(0,977,342,14,434)
 roll(0,977,342,21,376,rubber)
 for(let s of [-1,1])roll(188*s,977,342,22,8,trim)
 // Slung cloth bag with a reinforced edge and twin straps.
 let bag=grid(frame,mat(0xffffff,.96),L(36,15,8),L(8,4,3),(u,v)=>{
    const a=u*tau,r=1+.043*sin(PI*v)-.075*v,s=sin(a),b=cos(a)
    const sharp=x=>Math.sign(x)*pow(abs(x),.27)
    const drape=3.6*sin(9*a-4*v)+3.1*sin(15*a+2*v)
    const light=.86+.13*cos(a*9-4*v)+.06*sin(a*15+2*v)-.14*bell(v-.12,.16)
    return [(190*r+drape)*sharp(s),717-519*v-11*sin(a*4)**2,595+(121*r+drape)*sharp(b),0,0,col(0x746f66).multiplyScalar(light)]
 },true)
 cube(frame,linen,0,690,595,402,62,261)
 for(let s of [-1,1])cube(frame,jet,s*107,692,728,27,78,9)
 rack(218,823,406,187,54,jet)
 rack(446,823,406,187,51,jet)
 // Separate folded towels with a rolled return at the folded side.
 const pile=[mat(0xbbc8c4),mat(0xf5eee0),mat(0xdaac76)]
 function towels(x,y,z,w,d,n){
   for(let i=0;i<n;i++){
     let cm=pile[(i+(x<0?1:2))%3],h=y+i*53,dx=5*sin(7*i)
     cube(frame,cm,x+dx,h,z,w,50,d)
     roll(x+dx,h,z+d*.50,24,w,cm)
     if(detail){
      roll(x+dx,h,z+d*.50+22,1.55,w,mat(0xaea493))
     }
   }
 }
 towels(-85,253,826,170,101,3)
 towels(92,253,826,144,101,2)
 towels(3,481,832,313,109,4)
 towels(-17,768,798,186,166,2)
 // Sprayer bottles, pump nozzles and folded microfibre cloths, with no
 // invented label art. Kept below the employee's face from normal angles.
 function bottle(x,z,tint){
   const liquid=mat(tint,.52),size=L(13,8,5)
   cylinder(frame,liquid,x,813,z,38,43,143,size)
   cylinder(frame,liquid,x,905,z,15,38,43,size)
   cylinder(frame,jet,x,940,z,19,19,29,size)
   cube(frame,beige,x,966,z-12,35,28,72)
   cube(frame,jet,x,967,z-50,31,17,18)
   cube(frame,jet,x,931,z-35,18,48,8).rotation.x=.14
 }
 bottle(-147,531,0x7baba5);bottle(4,515,0xe2d6bd)
 if(show)bottle(150,555,0x8b9fa4)
 if(show){
   const cloth=[mat(0xc3d4cb),mat(0xd9b790)]
   for(let i=0;i<2;i++){
     let drape=grid(frame,cloth[i],8,7,(u,v)=>{
       const a=cos(PI*v),h=sin(PI*v)
       return [-111+i*211+144*u,781+19*h-144*(v-.35)**2+4*sin(11*u),933-45*a+3*sin(13*u)]
     })
     drape.material.side=T.DoubleSide
   }
 }
 if(typeof batchRigid==='function')batchRigid(frame)
 return {p,wheels}
}
ROLES.cleaner={
 name:'미화',action:'카트 밀기',duration:1.04,walk:true,coat:0xd5c8b7,sleeve:0xd5c8b7,pants:0x444243,shoe:0x2c2b29,
 dress(c){
   const k=workshop(c,'cleaner',this)
   const gloves=washingGloves(c,k),cart=hotelCart(c,k)
   return f=>{
     cart.p.visible=f.active; k.stride(f)
     if(!f.active){
       let wrist=c.lod?V(207,786,166):V(190,766,129),q=Q().setFromEuler(new T.Euler(-.105,.70,.17))
       f.arm(1,wrist,q,.98)
       gloves.position.copy(wrist).add(V(0,-56,-39).applyQuaternion(q))
       gloves.rotation.set(-.36,.41,c.lod?-.67:-.38)
       return
     }
     gloves.position.set(204,698,867)
     gloves.rotation.set(-.15,PI*.47,-.03)
     for(let tire of cart.wheels)tire.rotation.x=f.t*(820/1.04/57.3)
     f.lean(.086,.015*sin(f.a))
     f.nod(.044,.025*cos(f.a))
     for(let s of [-1,1]){
       const q=Q().setFromEuler(new T.Euler(-1.39,0,0))
       gripped(f,s,V(s*128,977,342),q,1,[s*.49,-1,-.48])
     }
   }
 }
}
})();
;

// --- security.js ---

// The jacket shell is made from a graded set of horizontal sections.
// Each row holds height, then width/front/back measured in the rig's local mm.
// The garment shapes are sampled once. Every patch follows the same surface.
function cutOuterwear(c){
 const sec=c.id==='security',tech=c.id==='tech',park=c.id==='park',vest=c.id==='valet'
 const core=[
 [494,48,44,-58],[483,78,57,-68],[470,120,68,-78],[456,143,75,-86],[432,151,86,-96],
 [408,153,96,-103],[379,151,108,-108],[352,149,118,-110],[325,146,123,-109],[300,143,125,-106],
 [270,138,123,-104],[242,134,121,-100],[219,130,118,-96],[194,128,115,-93],[170,127,113,-91],
 [149,128,112,-90],[134,129,111,-90],[118,130,111,-91],[95,134,111,-94],[76,136,113,-96],
 [62,140,114,-98],[45,143,115,-100],[29,146,116,-103],[12,149,117,-105],[0,150,118,-107],
 [-18,153,119,-109],[-42,155,120,-111],[-68,157,122,-113],[-85,159,123,-116],[-112,161,124,-118],[-164,164,126,-120]]
 const rows=core.map(([y,w,f,b])=>{
   // Structured wool remains close at the waist; service cloth has ease
   // all round the trunk, then draws in at the leather work belt.
   const waist=bell(y-155,124),torso=smooth(445,270,y),hip=smooth(134,20,y)
   if(sec){w-=4*waist;f-=2*waist;b+=2*waist-10*hip}
   if(vest){w-=5*waist;f-=3.1*waist;b+=5*waist-11*hip}
   if(park){w+=torso*(6+12*waist);f+=torso*(5+9*waist);b-=torso*(7+9*waist)}
   if(tech){
    const gather=bell(y-23,30)
    w+=torso*(6+16*waist)-6*gather
    f+=torso*(5+8*waist)-3*gather
    b-=torso*(5+8*waist)-5*gather
   }
   return [-y,w,f,b]
 })
 function creases(x,y,front){
   let a=abs(x),sgn=x<0?-1:1
   let h=0,shade=0
   function tuck(dx,sig,amp,weight){
    const d=dx/sig
    const k=amp*weight
    h+=k*(.49*bell(d-1.35,1.3)-bell(d,.90))
    shade+=k*(.026*bell(d-1.30,1)-.043*bell(d,.86))
   }
   // Diagonal tension from the inner arm seam, terminating at darts.
   tuck(a-120-(y-308)*.254,9,3.6,bell(y-318,79))
   if(front&&tech){
    tuck(y-192+.85*(a-67),15,3.45,bell(a-60,39))
    tuck(y-136-.93*(a-43),18,2.78,bell(a-43,38))
    tuck(y-77-.52*(a-70),11,2.75,bell(a-70,36))
    shade-=.19*bell(y-267,22)*bell(x-87,27)
   }
   tuck(a-98+(y-282)*.47,11,(tech||park)?4.3:2.8,bell(y-253+sgn*9,65))
   if(front){
    const amt=sec?2.5:vest?2.05:4.9
    const level=park?3:tech?82:sec?165:102
    const reach=bell(y-level,tech?57:park?92:53)
    tuck(a-73+(y-level)*.95,16,amt,reach)
    tuck(a-57-(y-level)*.73,11,amt*.81,reach*bell(a-49,45))
    if(tech||park){
     tuck(a-100+.43*(y-142),12,3.2,bell(y-139,82))
     tuck(a-77-.28*(y-148),15,3.6,bell(y-179,51))
     tuck(y-(tech?69:-53)-.30*(a-81)+sgn*5,11,4.45,bell(a-88,55))
     tuck(y-(tech?60:-70)+.54*(a-67),10,3.6,bell(a-57,47))
     shade-=.17*bell(a-114,10)*bell(y-115,65)
     const rx=tech?51:111,ry=tech?305:423
     shade-=.29*bell(x-rx,34)*bell(y-ry,53)+.24*bell(x+(tech?73:86),41)*bell(y-(tech?295:285),25)
     shade-=.16*bell(a-(park?18:5),5)*bell(y-175,184)
     if(park)shade-=.16*bell(y-321,10)
     else shade-=.24*bell(y-46,15)
    }else{
     tuck(y-211+.54*(a-34),14,2.6,bell(a-39,46))
     tuck(y-198-.53*(a-53)+sgn*8,12,2.1,bell(a-67,43))
     if(vest)tuck(y-160+.81*(a-60),14,2.5,bell(a-76,44))
     if(sec)tuck(y-185-.51*(a-84),14,2.5,bell(a-67,47))
     tuck(a-72-.12*(y-177),7,1.48,bell(y-213,121))
     shade-=.22*bell(a-(sec?48:37),15)*bell(y-385,86)
     shade-=.22*bell(x+(sec?80:85),41)*bell(y-(sec?321:338),14)
     shade-=.23*bell(y-(sec?132:133),10)*bell(a-93,38)
     if(sec)shade-=.16*bell(y-100,19)
     shade-=.21*bell(a-(sec?65:48),7)*bell(y-373,55)
     shade-=.18*bell(a-88,38)*bell(y-(sec?23:122),10)
    }
    // Keep the fly and pocket edges above the cloth field.
    let keep=smooth(8,33,a)
    if(tech)keep*=1-.74*bell(y-345,13)
    if(park)keep*=1-.86*bell(y-337,22)
    h*=keep;shade*=.56+.44*keep
   }else{
    tuck(a-58+(y-200)*.26,12,2.55,bell(y-187,92))
    tuck(a-103-(y-217)*.24,11,3.47,bell(y-268,105))
    tuck(y-133+.56*(a-109),17,tech||park?4:2.1,bell(a-84,79))
    if(tech||park)tuck(y-76-.31*a,16,3.66,bell(a-65,89))
    h+=6.6*bell(a-61,42)*bell(y-345,90)-2.38*bell(a,11)*bell(y-307,112)
    shade-=.165*bell(a,6)*bell(y-205,200)
   }
   return [h,shade]
 }
 function fr(x,y,p){
  const [,r,f,b]=section(rows,-y),ca=sqrt(max(0,1-(x/r)**2))
  return mix(b,f,.5+.5*pow(ca,.78))+p*smooth(.01,.44,ca)
 }
 c.P=(x,y,d=0)=>V(x,y,fr(x,y,creases(x,y,true)[0])+d)
 c.tunic=(color,{hem})=>{
   const gridRows=rows.filter(([h])=>h< -hem-3)
   for(let y of [hem+2,hem,hem-.7]){
    const [,w,f,b]=section(rows,-y),k=y<hem?2.75:0
    gridRows.push([-y,w-k,f-k,b+k])
   }
   let mesh=loft(c.upper,mat(0xffffff,.895,0,{side:T.DoubleSide}),gridRows,48,(q,a,i,h,x,z)=>{
    const y=-h,ca=cos(a),sa=sin(a),front=ca>=0
    const [ease,ink]=creases(x,y,front)
    if(front)q[2]=fr(x,y,ease)
    else q[2]+=ease*ca
    const side=bell(ca,.45)
    const tension=(tech||park?4.2:1.4)*sin((y+7*sa)/24)*bell(y-120,119)
    q[0]+=sa*side*(ease*.54+tension)
    const drop=smooth(hem+48,hem+3,y)
    if(vest)q[1]+=drop*max(ca,0)*(22*bell(x,22)-18*bell(abs(x)-41,29))
    if(park||tech)q[1]+=drop*2.6*sin(a*5+.38)
    const fabricMain=(park||tech)?1.02:.974
    const v=fabricMain+.046*ca+.033*cos(a*5)-.215*side*bell(y-307,112)-.107*side
     -.17*bell(y-476,43)*bell(x,79)-.10*bell(y-hem,10)+ink*(front?(tech||park?1.54:1.21):.84)+.008*ease
    q[5]=col(color).multiplyScalar(max(.36,v))
   },0,0)
   darkOutline(mesh,1.31,0x292527)
   return mesh
 }
}
// Department security. The tailoring is taken from the supplied uniform,
// fitted on the men's block. All measurements are local millimetres.
ROLES.security={
 name:'보안',action:'순찰하며 주변 살피기',duration:1.12,walk:true,
 coat:0x39393f,sleeve:0x39393f,pants:0x333337,shoe:0x272529,
 dress(c){
  if(!c.lod)cutOuterwear(c)
  const {upper:p,head,P,lod}=c,hi=lod===0,detail=lod<2,N=(a,b,d)=>[a,b,d][lod]
  const coat=c.tunic(this.coat,{hem:-108,fit:.38})
  const cloth=x=>mat(x,.94,0,{side:T.DoubleSide})
  const crease=cloth(0x222128),lapel=cloth(hi?0x48484c:0x414147),lapelTop=cloth(hi?0x515057:0x48474d),shirt=cloth(0xfff6e6)
  const tie=cloth(0x564239),knot=cloth(0x674e43),thread=cloth(0x897664),edge=cloth(0x17171d)
  const gold=mat(0xd4bb8c,.37,.32),nickel=mat(0xb3aca3,.34,.58),caseMat=mat(0x353436,.61,.12),grip=mat(0x1d1c21,.77)
  const tube=(owner,m,pts,r,n=12,close=false)=>rope(owner,m,pts,r,N(n,max(3,n>>1),3),N(4,3,3),close)
  const seam=(m,pts,r=1.1,d=4,n=14)=>tube(p,m,pts.map(([x,y,a=0])=>P(x,y,d+a)),r,n)
  // Curved panels return at the cut edge, so the folded collar has thickness
  // and its reverse is visible from the shoulder view.
  function panel(m,rows,s=1,d=6,h=1,turn=false){
   const pos=(u,i,drop=0)=>{
    let [y,l,r,a=0,b=0]=rows[i]
    return P(s*mix(l,r,u),y,d+mix(a,b,u)+h*sin(PI*u)-drop)
   }
   grid(p,m,N(7,4,2),rows.length-1,(u,v,i)=>pos(u,i).toArray(),false,s<0)
   if(turn&&detail)for(const k of [0,1]){
    grid(p,k?crease:m,1,rows.length-1,(u,v,i)=>pos(k,i,u*(d+7)).toArray(),false,(k===0)===(s>0))
    tube(p,edge,rows.map((row,i)=>pos(k,i,-1)),1.11,15)
   }
  }
  const g=coat.geometry,q=g.attributes.position
  for(let i=0;i<q.count;i++){
   let x=q.getX(i),y=q.getY(i),z=q.getZ(i)
   if(y<-39)q.setY(i,y+smooth(-39,-106,y)*(11*(x/162)**2+(z>0?40:9)*bell(x,hi?25:21)))
   if(y>468&&z>0)q.setY(i,y-22*smooth(466,490,y)*bell(x,38))
  }
  q.needsUpdate=true;g.computeVertexNormals()
  if(hi){
   // Follow the curved back panel at its centre seam and pressed waist darts.
   const pressed=cloth(0x2c2c31),glint=cloth(0x49494d)
   for(const column of [20,24,28]){
    const back=[]
    for(let j=column;j<q.count;j+=48){
     const v=V().fromBufferAttribute(q,j)
     if(v.y>(column===24?478:397)||v.y<-103)continue
     v.z-=1.75
     back.push(v)
    }
    if(back.length>1){
     tube(p,pressed,back,.86,22)
     if(column===24)tube(p,glint,back.map(v=>v.clone().add(V(1.9,0,0))),.5,21)
    }
   }
  }
  // Upright neckband and ivory points, with a dark brown four-in-hand.
  loft(p,shirt,[[-509,44,47,-61],[-491,47,50,-65],[-471,54,58,-68]],N(30,14,9),(q,a)=>{q[1]-=45*max(0,cos(a))**2},0,0)
  grid(p,lapelTop,N(28,14,7),3,(u,v,i)=>{
   let a=1.04+u*(tau-2.08),ca=cos(a),sa=sin(a)
   return [[48,53,64,77][i]*sa,[501,499,482,471][i]-11*max(0,ca),-7+[57,61,67,70][i]*ca]
  })
  panel(shirt,[[486,-44,44],[469,-55,55],[444,-55,55],[421,-51,51],[391,-46,46],[357,-40,40],[307,-28,28],[258,-16,16],[225,-1,1]],1,4,1)
  panel(cloth(c.head.userData.skin),hi?[[502,-26,26,-5,-5],[483,-22,22],[465,-12,12],[454,-1,1]]:[[495,-39,39,-10,-10],[488,-39,39],[476,-35,35],[462,-21,21],[449,-2,2]],1,7,1)
  panel(tie,[[423,-10,10],[405,-11,11],[378,-16,16],[350,-20,20],[317,-23,23],[287,-23,23],[247,-14,14],[222,-1,1]],1,9,7)
  panel(knot,[[450,-4,4],[440,-18,18],[430,-16,16],[414,-9,9],[411,-9,9]],1,14,6)
  if(detail){
   seam(crease,[[-14,432],[-9,413],[0,411],[9,413],[14,432]],1.1,16)
   seam(mat(0x896f5f),[[-3,402],[-5,392],[-9,362],[-8,332]],1.2,16.8)
   seam(crease,[[0,411],[0,404],[1,395]],1,17)
  }
  for(const s of [-1,1]){
   panel(shirt,[[491,41,44],[477,29,48],[456,9,51],[447,4,50],[432,16,45],[407,34,35]],s,17,2)
   const collar=[[493,43,45],[479,48,59],[455,51,79],[429,53,94],[417,52,71],[410,51,56]]
   const flap=[[438,52,53],[423,51,68],[401,48,97],[372,42,85],[338,35,71],[300,25,53],[259,13,33],[225,3,15],[213,0,5]]
   panel(lapelTop,collar,s,13,2.6,true)
   panel(lapel,flap,s,12,3.8,true)
   if(detail){
    seam(thread,[[40*s,490],[29*s,476],[4*s,447],[18*s,429],[34*s,407],[45*s,432]],.96,18.2,15)
    seam(crease,[[s*73,324],[s*78,285],[s*73,223],[s*70,172],[s*76,95],[s*90,3],[s*97,-94]],.89,3,18)
    const pocket=[[58,64,118],[54,63,119],[27,66,121],[24,68,117]]
    panel(lapel,pocket,s,4)
    seam(crease,[[s*64,58],[s*92,58],[s*118,58],[s*120,29],[s*117,25],[s*68,25],[s*65,34],[s*64,58]],1.1,5,23)
   }
  }
  if(detail){
   panel(lapel,[[340,72,116],[337,70,118],[324,70,117],[322,71,116]],1,4)
   seam(crease,[[71,340],[95,340],[117,341],[117,324],[94,323],[71,322]],1.04,5.5)
   seam(edge,[[0,224],[8,198],[9,180],[9,115],[7,34],[5,-32],[0,-69]],1.48,4.5,22)
   const b=place(group(p,'Horn button'),P(-7,179,6))
   sphere(b,edge,0,0,0,9,9,4,10,6)
   sphere(b,lapelTop,0,0,2,7.6,7.6,3,10,6)
   if(hi)for(const t of [-1,1])sphere(b,crease,t*2.3,0,4.8,.96,1,.6,5,4)
  }
  const badge=place(group(p,'Enamel · gilt edge'),P(-80,337,hi?9:12))
  badge.rotation.set(hi?.11:.184,hi?-.365:-.43,.046,'YXZ')
  cube(badge,edge,0,0,-5,66,28,12)
  cube(badge,gold,0,0,2,70,27,4)
  cube(badge,caseMat,0,0,4,65.6,22.6,2)
  // Stitched sleeve insignia follows the actual upper arm, including the swing.
  if(c.biceps&&detail){
   const anchor=c.biceps[1]
   const label=texture(256,132,(g,w,h)=>{
    g.fillStyle='#302e30';g.fillRect(0,0,w,h)
    g.strokeStyle='#bea883';g.lineWidth=5;g.strokeRect(5,5,w-10,h-10)
    g.fillStyle='#e3cda6';g.font='bold 71px Georgia';g.textAlign='center';g.textBaseline='middle'
    g.fillText('AN’S',w/2,h*.525,w*.87)
   })
   grid(anchor,mat(0xffffff,.91,0,{map:label,side:T.DoubleSide}),N(12,6,2),2,(u,v)=>{
    let a=.38+(0.5-u)*1.59
    return [39*cos(a),-91-v*35,49*sin(a),u,1-v]
   })
  }
  // Dark leather duty belt wraps all the way around. The radio is clipped
  // to the left front, within reach and above the folded forearms.
  const belt=mat(0x29282b,.68,0,{side:T.DoubleSide}),beltEdge=mat(0x19191d,.62)
  function wrap(a,y,off){
   const ca=cos(a)
   return [((hi?134:141)+off)*sin(a),y-4*max(0,ca),13+((hi?110:114)+off)*Math.sign(ca)*abs(ca)**(ca>0?.77:1)]
  }
  const beltRows=[[134,-4],[133,0],[130,1],[99,1],[96,0],[95,-3]]
  grid(p,belt,N(54,24,12),5,(u,v,i)=>wrap(u*tau,...beltRows[i]),true)
  if(detail){
   for(const y of [131,98])tube(p,beltEdge,Array.from({length:30},(_,i)=>wrap(tau*i/30,y,1.2)),.92,43,true)
   for(const x of [-61,-43,-26,6,47,65]){
    let pos=vec(wrap(Math.asin(x/141),114,2))
    sphere(p,edge,...pos.toArray(),2,2,1.3,7,4)
   }
  }
  const buckle=place(group(p,'Brushed buckle'),[0,110,133])
  cube(buckle,beltEdge,0,0,-4,42,31,10)
  if(detail){
   tube(buckle,nickel,[[-19,18,1],[0,19,1],[20,18,1],[22,14,1],[22,-14,1],[20,-18,1],[0,-19,1],[-19,-18,1],[-21,-14,1],[-21,14,1]],2.65,32,true)
   cube(buckle,caseMat,3,0,0,33,32,5)
   cube(buckle,nickel,-16,0,3,12,3.5,4)
   cube(buckle,grip,29,0,-2,9,38,10)
  }else cube(buckle,nickel,0,0,0,39,25,5)
  const radio=place(group(p,'Duty radio'),[78,125,124])
  radio.rotation.y=.43
  radio.scale.set(.86,.85,.76)
  cube(radio,grip,0,0,-6,49,78,34)
  cube(radio,caseMat,0,1,10,45,73,10)
  cube(radio,grip,0,40,0,44,6,22)
  cylinder(radio,grip,-16,72,0,2.6,3.8,65,8)
  if(detail){
   for(let i=0;i<5;i++)cube(radio,grip,0,29-i*5,15.6,37,2.7,1.8)
   for(const x of [0,15])cylinder(radio,caseMat,x,48,0,4.5,5,12,9)
   cube(radio,grip,0,-7,16,34,13,2);cube(radio,nickel,0,-7,17,30,9,1.6)
   cube(radio,caseMat,-25,11,-4,3,22,11)
   const mic=place(group(p,'Lapel mic'),P(63,379,21))
   mic.rotation.set(.24,.30,-.22)
   cube(mic,grip,-11,-1,-4,31,7,7)
   sphere(mic,grip,0,0,0,11,19,8,10,8)
   sphere(mic,caseMat,0,2,3,8.4,15,6,9,7)
   cylinder(mic,grip,0,-17,0,4,3,12,7)
   // Route around the lapel, then to the socket on the belt unit.
   const line=[[61,361,25],[60,322,20],[64,282,16],[81,243,14],[99,211,8],[107,190,10]].map(([x,y,d])=>P(x,y,d))
   line.push(V(111,173,99),V(103,165,111),V(93,158,117))
   tube(p,grip,line,2.1,32)
   tube(p,grip,[[54,497,-16],[49,484,46],P(52,455,21),P(59,421,20),P(63,390,21)],1.8,17)

  }
  return f=>{
   if(f.active){
    // Scan the aisle slowly, rather than turning the head once on each step.
    const look=sin(f.t*1.22)
    f.nod(.017+.009*cos(f.a*2),.315*look,.012*look)
   }else{
    let breathe=sin(1.36*f.t)
    f.nod(.017+.007*breathe,.036*sin(.92*f.t))
    for(const s of [-1,1]){
     let upper=s===1
     let wrist=Q().setFromEuler(new T.Euler(upper?-.105:.045,-s*.025,-s*.888,'ZXY'))
     f.arm(s,[s*70,840+(upper?4:-3)+1.2*breathe,upper?196:161],wrist,.4,1,[.25*s,-.96,-.62],1)
    }
   }
  }
 }
}
;
