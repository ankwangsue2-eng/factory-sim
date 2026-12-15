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
