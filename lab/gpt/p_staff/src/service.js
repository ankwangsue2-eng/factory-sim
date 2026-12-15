// AN'S  •  Customer-facing uniforms and office. All dimensions here are millimetres.
// Contours follow the same tailoring block, so stitching and pocket flaps stay
// attached to the curved front throughout torso and arm animation.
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
    base.position.copy(P(x,y,6));base.rotation.set(.194,-.423,.049,'YXZ')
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
    const top=c.tunic(this.coat,{hem:54,fit:.88})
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
    grid(p,insert,n(32,18,8),9,(u,v)=>{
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
    binding([[86,136,112,-106],[80,148,125,-113],[73,149,128,-116],[46,149,129,-116],[43,146,128,-115],[41,141,125,-112]],waist,1)
    if(c.lod<2){
      for(let s of [-1,1]){
        let loop=cube(p,waist,69*s,60,116,11,37,6)
        loop.rotation.set(0,s*.46,s*.06)
        thread(p,dark,[[s*61,77,122],[s*61,59,123],[s*63,44,123]],1,5)
      }
      thread(p,dark,[[2,79,130],[2,62,130],[1,44,130]],1.1,5)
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
    let z=-6+(66+31*v+fold)*co+6*front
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
      return [x+t*w*(j?.78:1),y+t*w*(j?.59:-.11),z+wave-abs(t)*4+(j?-t*9:0)]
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
  // The receiver follows the head. The fine coiled return wire disappears into
  // the scarf rather than ending in mid-air on a head turn.
  if(c.lod<2){
    let ear=c.head,m=mat(0x6b5b56,.48,.25),tip=mat(0xe3ccb4,.55,.25)
    thread(ear,m,[[83,42,1],[84,57,-6],[87,62,-15],[89,51,-29],[86,34,-27],[82,22,-24]],2.1,14)
    sphere(ear,tip,83,37,6,4,6,3,8,5)
    const lead=Array.from({length:hi?85:20},(_,i)=>{
      let t=i/(hi?84:19),a=t*12*PI
      return [82-50*t*t*t+2.5*sin(a),22-113*t,-24-5*t+2*cos(a)]
    })
    thread(ear,m,lead,1.43,hi?72:18)
  }
}
ROLES.desk={
  name:'안내데스크',action:'손바닥으로 길 안내',duration:4.65,coat:0xf7eedc,pants:0x3a393e,shoe:0x2a2325,skirt:true,
  dress(c){
    const top=c.tunic(this.coat,{hem:-114,fit:.98}),a=servAtelier(c)
    const {p,P,hi,n,dark,gold,ivory,seam,panel,badge,monogram,thread}=a
    if(top.geometry){
      const geo=top.geometry,q=geo.attributes.position
      for(let i=0;i<q.count;i++){
        const x=q.getX(i),y=q.getY(i),z=q.getZ(i)
        if(y>-38)continue
        const tail=smooth(-38,-112,y)
        const vent=(z>0?42:7)*bell(x,z>0?23:14)
        q.setY(i,y+tail*(vent+8*(x/160)**2))
      }
      q.needsUpdate=true;geo.computeVertexNormals()
    }
    const stitch=mat(0xa4917b,.88),rim=mat(0x765e49,.84),cloth=mat(0xeee3ce,.94),edge=mat(0xd3bfa7,.92)
    const facing=mat(0xfffcf5,.90)
    panel(facing,[[470,-51,51],[449,-35,35],[424,-21,21],[398,-18,18],[356,-15,15],[315,-10,10],[271,-5,5],[242,0,.2]],1,3,1,6)
    panel(mat(0xeebfab,.90),[[484,-48,48],[468,-47,47],[447,-36,36],[426,-21,21],[412,-19,19]],1,6,.7,5)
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
    const btn=P(-3,185,6)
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
    const top=c.tunic(this.coat,{hem:-12,fit:.01}),a=servAtelier(c)
    const {p,P,hi,n,dark,gold,ivory,thread,seam,panel,binding}=a
    const wool=mat(0xbab4ac,.97),cord=mat(0x3c3a3e,.77),stitch=mat(0x837c76,.93)
    const silver=mat(0x979496,.34,.46),leather=mat(0x53515a,.65,.15)
    binding([[518,44,49,-56],[518,51,53,-61],[494,57,57,-63],[466,62,59,-65]],ivory,25,6)
    panel(ivory,[[493,-48,48],[474,-54,54],[456,-51,51],[442,-36,36],[431,-16,16],[428,0,.2]],1,4,1,6)
    panel(mat(0xefbd9c,.96),[[496,-25,25],[485,-20,20],[461,-5,5],[450,0,1]],1,6,.7,4)
    for(const s of [-1,1]){
      panel(ivory,[[497,42,48],[487,27,54],[475,8,58],[463,9,49],[447,37,43]],s,10,3,4)
      if(c.lod<2){
        seam(stitch,[[43*s,497],[29*s,487],[8*s,474],[11*s,462],[39*s,447],[58*s,476]],.92,11.8,15)
        seam(stitch,[[8*s,477],[2*s,463],[0,447]],.8,9,8)
      }
    }
    binding([[487,62,63,-76],[478,69,72,-82],[467,75,77,-83],[466,74,75,-81]],wool,36,5,56)
    // A second strip conforms to the front surface, so the rolled collar
    // never falls behind the chest even with a loose sweater.
    grid(p,wool,n(48,24,12),3,(u,v)=>{
      const a=(u-.5)*PI,x=(56+14*v)*sin(a),y=486-(54+14*v)*cos(a)
      const pt=P(x,y,7+1.6*sin(v*PI))
      return [pt.x,pt.y,pt.z,u*.59,v]
    })
    binding([[47,151,129,-114],[43,158,132,-118],[36,159,134,-119],[2,159,134,-119],[-7,159,133,-118],[-14,156,131,-114],[-16,128,105,-95]],mat(0xb4afa9,.98),3,3,112)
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
      path[0]=V(60*s,490,-36);path[1]=V(70*s,469,67)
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

