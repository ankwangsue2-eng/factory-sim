// Distances in metres. South is +Z. All coordinates below are shared with the
// motion simulation, including the six stop bars and flush pedestrian aprons.
function buildRoad(){
  const X0=218,X1=397,cross=[238.75,300,370.9]
  // At the parking gates, ENTR and LANES take priority over the obsolete
  // comment in dept_yard. The west kerb cut widens to include 257..264 m.
  // No raised pavement extends into the exit trench or staff apron.
  // [left X, right X, survey height at Z=73, right X at kerb, use]
  const drives=[
    [226,235,.012,235,'westRoad'],
    [242.5,253.4,.17,253.4,'out'],
    [254,261,.17,264,'west'],
    [336,343,.17,343,'east'],
    [374.8,379.5,.17,379.5,'staff']
  ]
  const clamp=x=>Math.max(0,Math.min(1,x)),PI=Math.PI,half=PI*.5
  let seed=846281
  const random=()=>((seed=seed*16807%2147483647)/2147483647)

  // Tileable aggregate, wheel-track polish, a few exposed chips and seams.
  // The maps are generated locally at startup, without images or web requests.
  function surface(paving){
    const w=paving?512:1024,h=paving?512:256,bytes=new Uint8Array(w*h*4)
    const grains=Array.from({length:64},()=>random()*18-9)
    const wave=Array.from({length:w},(_,i)=>Math.sin(i*2*PI/w))
    for(let row=0;row<h;row++){
      const y=row/h, track=(Math.abs(y-.5)-.233)
      const rubber=17*Math.exp(-track*track*170)
      for(let col=0;col<w;col++){
        const i=(row*w+col)*4,chip=random()
        let v=228+(chip-.5)*(paving?19:38)+(chip>.977?23:chip<.028?-22:0)
        if(paving){
          const x=col%64,z=row%64
          v+=grains[(col>>6)+8*(row>>6)]
          if(!x||!z)v-=52
          else if(x===1||z===1)v+=17
          else if(x===63||z===63)v-=18
        }else{
          v+=4*wave[col]+3*wave[(col*5+row*4)%w]+1.9*wave[(row*12)%w]
          v-=rubber*(.9+.28*wave[col]+.22*wave[(col*3)%w])+(row%7===0?2:0)
        }
        bytes[i]=bytes[i+1]=bytes[i+2]=Math.min(255,v)
        bytes[i+3]=255
      }
    }
    const tex=new T.DataTexture(bytes,w,h)
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.encoding=T.sRGBEncoding
    tex.magFilter=T.LinearFilter
    tex.minFilter=T.LinearMipmapLinearFilter
    tex.generateMipmaps=true
    tex.anisotropy=4
    tex.needsUpdate=true
    return tex
  }
  const batch=()=>({p:[],uv:[],c:[],i:[]})
  const asphalt=batch(),sidewalk=batch(),paint=batch(),hard=batch(),changing=batch()
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,10)
  const ring=new T.CylinderGeometry(1,1,1,20),dot=new T.SphereGeometry(1,8,5)
  const tmp=new T.Object3D(),pos=new T.Vector3(),color=new T.Color()
  function primitive(b,g,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
    tmp.position.set(x,y,z)
    tmp.rotation.set(rx,ry,rz,'YXZ')
    tmp.scale.set(w,h,d)
    tmp.updateMatrix()
    const first=b.p.length/3,p=g.attributes.position
    color.setHex(c).convertSRGBToLinear()
    for(let i=0;i<p.count;i++){
      pos.fromBufferAttribute(p,i).applyMatrix4(tmp.matrix)
      b.p.push(pos.x,pos.y,pos.z)
      b.c.push(color.r,color.g,color.b)
    }
    for(let i=0;i<g.index.count;i++)b.i.push(g.index.array[i]+first)
  }
  function box(x,y,z,w,h,d,c,b=hard,rx=0,ry=0,rz=0){primitive(b,cube,x,y,z,w,h,d,c,rx,ry,rz)}
  function pole(x,y,z,r,h,c,b=hard){primitive(b,tube,x,y,z,r,h,r,c)}
  function sheet(b,points,c,scale=1,ox=0,oz=0){
    const first=b.p.length/3
    color.setHex(c).convertSRGBToLinear()
    for(const [x,y,z] of points){
      b.p.push(x,y,z)
      b.c.push(color.r,color.g,color.b)
      if(b===sidewalk)b.uv.push(x/4,z/4)
      else if(b===asphalt||b===paint)b.uv.push(x/13,(z-(z<=89.5?75.5:90.5))/3.25)
    }
    b.i.push(first,first+1,first+2,first,first+2,first+3)
  }
  function flat(b,x0,z0,x1,z1,y,c,s,px,pz){
    sheet(b,[[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]],c,s,px,pz)
  }
  // Road elevation 0 m. The north footway rises to 0.29 m at the site,
  // while all driveways connect flush with the finished lane at the plot.
  const bitumen=0x5e6268
  flat(asphalt,X0,75.5,X1,88.5,0,bitumen)
  flat(asphalt,X0,88.5,X1,90.5,0,bitumen)
  flat(asphalt,X0,90.5,X1,103.5,0,bitumen)
  const apronStart=asphalt.p.length/3
  for(const [a,b,y,c] of drives)sheet(asphalt,[[a,y,73],[a,0,75.5],[c,0,75.5],[b,y,73]],bitumen)
  const curb=0xc5c2b9,graphite=0x303942,alloy=0x72808a,black=0x171e24
  function kerb(a,b,za,side,pt){
    const p=pt(a,0),q=pt(b,0),s=pt(a,.19),t=pt(b,.19)
    sheet(hard,side>0?[p,s,t,q]:[p,q,t,s],random()<.36?0xb9b9b4:curb)
    const l=[p[0],-.025,za],r=[q[0],-.025,za]
    sheet(hard,side>0?[l,p,q,r]:[l,r,q,p],0x969796)
  }
  for(const side of [-1,1]){
    const edge=side<0?75.5:103.5,depth=side<0?2.5:7.5
    const cuts=new Set([X0,X1])
    for(const x of cross)for(const off of [-3.6,-2.25,0,2.25,3.6])cuts.add(x+off)
    if(side<0)for(const [a,b,y,c] of drives)for(const x of [a-1.35,a,b,b+1.35,b+5])cuts.add(x)
    for(let x=X0+1;x<X1;x++)cuts.add(x)
    const xs=Array.from(cuts).sort((a,b)=>a-b)
    function top(x,d){
      let v=1
      for(const c of cross)v=Math.min(v,clamp((Math.max(0,Math.abs(x-c)-2.25)+d)/1.35))
      let h=.15*v
      if(side<0){
        const t=d/depth
        h+=.14*clamp((d-1.35)/1.15)
        for(const [a,b,y] of drives){
          const w=1-clamp(Math.max(a-x,x-b)/1.35)
          h=h*(1-w)+y*t*w
        }
      }
      return h
    }
    // Parameterise the flared west entry and adjacent kerb by the same
    // edge so the paved surfaces remain watertight under oblique views.
    const pt=(x,d)=>[x+(x>=261?3*(1-d/depth)*clamp((266-x)/5):0)*(side<0?1:0),top(x,d),edge+side*d]
    for(let i=1;i<xs.length;i++){
      const a=xs[i-1],b=xs[i]
      if(side<0&&drives.some(([l,r])=>a>=l&&b<=r))continue
      const strip=(u,v,c)=>{
        const p=[pt(a,u),pt(a,v),pt(b,v),pt(b,u)]
        sheet(sidewalk,side>0?p:p.reverse(),c)
      }
      strip(.19,.64,0xb7b3ac)
      strip(.64,1.35,0xd6d2c9)
      strip(1.35,depth,0xd6d2c9)
      kerb(a,b,edge,side,pt)
      if(b-a>.05&&top(a,0)>.12&&!(side<0&&a>=261&&a<266))box(a+.008,top(a,0)+.001,edge+side*.095,.014,.003,.185,0x82827c)
    }
    // Cut brass studs on the tactile strip follow the slope of each ramp.
    for(const x of cross)for(let k=-7;k<=7;k++){
      const xx=x+k*.29
      if(side<0&&drives.some(([a,b])=>xx+.15>a&&xx-.15<b))continue
      const d=.48,y=top(xx,d),z=edge+side*d
      const grade=(top(xx,.7)-top(xx,.25))/.45
      box(xx,y+.009,z,.284,.017,.284,0xcca04c,hard,-side*Math.atan(grade))
      for(const j of [-.085,0,.085])for(const h of [-.085,0,.085])
        box(xx+j,y+.02+grade*h,z+h*side,.035,.01,.035,0xe7c16b)
    }
  }
  // Low stone splitter islands end before the tactile cut-throughs.
  const islands=[[X0,cross[0]-2.62],[cross[0]+2.62,cross[1]-2.62],[cross[1]+2.62,cross[2]-2.62],[cross[2]+2.62,X1]]
  for(const [a,b] of islands){
    const x=(a+b)*.5,len=b-a
    box(x,.069,89.5,len,.156,2,0xaaa9a1)
    flat(sidewalk,a+.16,88.68,b-.16,90.32,.151,0xa39988)
    for(const s of [-1,1]){
      for(let p=a;p<b-.001;p++){
        const q=Math.min(p+1,b)
        box((p+q)*.5,.157,89.5+s*.905,Math.max(.01,q-p-.014),.03,.19,random()<.5?curb:0xbebcb4)
      }
      const xe=s<0?a+.44:b-.44
      if(xe>X0+1&&xe<X1-1){
        pole(xe,.23,89.5,.14,.14,graphite)
        pole(xe,.57,89.5,.064,.62,0xf2bc42)
        for(const y of [.43,.63,.81])pole(xe,y,89.5,.065,.07,black)
      }
    }
  }

  // Paint is kept as indexed, planar triangles. Retain index spans for an
  // independent exact overlap check of the *rendered* glyphs and line work.
  const marks=[],ivory=0xffffff,amber=0xffcf40
  function polygon(type,pts,col,meta={}){
    const first=paint.p.length/3,start=paint.i.length
    const path=pts.map(([x,z])=>new T.Vector2(x,z))
    color.setHex(col).convertSRGBToLinear()
    for(const [x,z] of pts){
      paint.p.push(x,.006,z)
      paint.c.push(color.r,color.g,color.b)
      paint.uv.push(x/13,(z-75.5)/3.25)
    }
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(path,[]))paint.i.push(first+a,first+c,first+b)
    marks.push({type,start,end:paint.i.length,...meta})
  }
  function rect(type,x0,z0,x1,z1,col=ivory,meta){
    polygon(type,[[x0,z0],[x0,z1],[x1,z1],[x1,z0]],col,meta)
  }
  // dept_yard.js xwBars, bound to the full east-west carriageway.
  // The source lane detector knows only the original 7 m southern street.
  function xwBars([x0,x1,z0,z1]){
    const b0=x0+.1,b1=x1-.1,n=Math.max(2,Math.round((z1-z0)/1.0))
    const c=(z1-z0)/n,bw=Math.min(.5,c*.6),out=[]
    for(let i=0;i<n;i++){
      const m=z0+c*(i+.5)
      out.push([b0,m-bw*.5,b1,m+bw*.5])
    }
    return out
  }
  for(const x of cross){
    for(const bar of xwBars([x-2.25,x+2.25,75.5,103.5]))rect('zebra',...bar,ivory,{x})
    rect('stop',x+4.3,75.73,x+4.7,88.02,ivory,{x,dir:-1})
    rect('stop',x-4.7,90.98,x-4.3,103.27,ivory,{x,dir:1})
  }
  for(const [a,b] of islands)for(const z of [88.25,90.75])rect('yellow',a,z-.075,b,z+.075,amber)
  for(const dir of [-1,1]){
    const start=dir<0?75.5:90.5
    for(let lane=0;lane<4;lane++){
      const z=start+(lane+.5)*3.25
      for(let x=225.5;x<X1-2.3;x+=22){
        const profile=[[-2.12,-.115],[.5,-.115],[.16,-.55],[.46,-.55],[2.12,0],[.46,.55],[.16,.55],[.5,.115],[-2.12,.115]]
        polygon('arrow',profile.map(([u,v])=>[x+dir*u,z+v]),ivory,{dir,lane,x})
      }
      if(lane===3)continue
      const divider=z+1.625
      for(let p=X0;p<X1;p+=8){
        let spans=[[p,Math.min(X1,p+3.5)]]
        for(const c of cross){
          const lo=c-(dir>0?5:2.55),hi=c+(dir<0?5:2.55)
          spans=spans.flatMap(([a,b])=>[[a,Math.min(b,lo)],[Math.max(a,hi),b]].filter(([a,b])=>b-a>.5))
        }
        for(const [a,b] of spans)rect('divider',a,divider-.07,b,divider+.07,ivory,{lane,dir})
      }
    }
  }
  const heads=[],bulbs=[]
  function plinth(x,z,y,r){
    pole(x,y+.045,z,r*1.35,.09,0x676e73)
    pole(x,y+.21,z,r,.34,graphite)
    pole(x,y+.38,z,r*1.04,.036,alloy)
    pole(x,y+.07,z,r*1.2,.052,black)
  }
  function lens(label,col,fn){
    const i=changing.c.length
    fn()
    bulbs.push({label,col,i,end:changing.c.length})
  }
  for(const x of cross)for(const side of [-1,1]){
    const px=x+side*2.86,z=side<0?74.86:104.14,f=-side
    const base=.15*1.25/1.35-.012
    plinth(px,z,base,.173)
    pole(px,3.33,z,.106,6.19,graphite)
    pole(px,6.42,z,.133,.111,alloy)
    pole(px,5.74,z,.117,.124,alloy)
    box(px,6.142,z+f*5.38,.131,.167,10.93,graphite)
    box(px,6.04,z+f*1.57,.066,.075,3.17,alloy,hard,-f*.153)
    for(const arm of [3.87,9.91]){
      const pz=z+f*arm,py=5.736
      heads.push({x,side,px,pz,faceX:f,kind:'car'})
      box(px,py,pz,.204,.53,1.471,black)
      box(px-f*.127,py,pz,.08,.407,1.322,graphite)
      for(const t of [-1,1])box(px,6.01,pz+t*.415,.083,.292,.078,alloy)
      for(const [i,label,col] of [[1,'red',0xff3724],[0,'amber',0xffb609],[-1,'go',0x18ff96]]){
        const q=pz+i*f*.453
        primitive(hard,ring,px+f*.123,py,q,.213,.053,.213,0x38404a,0,0,half)
        primitive(hard,ring,px+f*.158,py,q,.193,.029,.193,black,0,0,half)
        box(px+f*.228,py+.188,q,.22,.024,.333,black)
        for(const dx of [-1,1])box(px+f*.199,py+.096,q+dx*.174,.162,.178,.019,black)
        lens(label,col,()=>primitive(changing,ring,px+f*.184,py,q,.156,.022,.156,col,0,0,half))
      }
    }
    heads.push({x,side,px,pz:z,faceZ:f,kind:'pedestrian'})
    const a=px+.29*f
    box(px+.163*f,2.779,z,.357,.071,.061,alloy)
    box(a,2.71,z,.485,.936,.206,graphite)
    for(const stop of [true,false]){
      const y=stop?2.924:2.497,cz=z+f*.159,col=stop?0xff3521:0x25ff94
      primitive(hard,ring,a,y,z+f*.123,.204,.049,.204,black,half)
      box(a,y+.192,z+f*.159,.34,.022,.158,black)
      lens(stop?'wait':'walk',col,()=>{
        primitive(changing,dot,a,y+.11,cz,.041,.041,.018,col)
        box(a,y+.003,cz,.066,.131,.017,col,changing)
        for(const t of [-1,1]){
          box(a+t*(stop?.024:.05),y-.094,cz,.036,.124,.017,col,changing,0,0,t*(stop?.06:.623))
          box(a+t*(stop?.053:.071),y+.015,cz,.026,.111,.017,col,changing,0,0,t*(stop?.075:.713))
        }
      })
    }
  }

  function join(b,name,mat,cast=false,dynamic=false){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
    if(b.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
    g.setIndex(b.i)
    if(!mat.isShaderMaterial&&!mat.isMeshBasicMaterial)g.computeVertexNormals()
    const m=new T.Mesh(g,mat)
    m.name='road/'+name
    m.castShadow=cast
    m.receiveShadow=!mat.isShaderMaterial&&!mat.isMeshBasicMaterial
    ;(dynamic?D:S).add(m)
    b.p=b.c=b.uv=b.i=null
    return m
  }
  const grain=surface(false)
  const lambert=options=>new T.MeshLambertMaterial({vertexColors:true,...options})
  const pavement=join(asphalt,'asphalt',lambert({map:grain}))
  join(sidewalk,'paving',lambert({map:surface(true)}))
  const marking=join(paint,'paint',lambert({map:grain,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-2}))
  join(hard,'street furniture',new T.MeshPhongMaterial({vertexColors:true,shininess:19,specular:0x090909}),true)
  const lampsMesh=join(changing,'signals',new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),false,true)
  const attr=lampsMesh.geometry.attributes.color
  attr.setUsage(T.DynamicDrawUsage)
  let stage=''
  function night(){} // Shared sun and ambient handle all reflected light.
  function signals(phase){
    if(stage===phase)return
    stage=phase
    for(const bulb of bulbs){
      const key=bulb.label
      const on=key==='wait'?phase!=='walk':key==='red'?(phase!=='go'&&phase!=='amber'):key===phase
      color.setHex(bulb.col).convertSRGBToLinear()
      if(!on)color.multiplyScalar(.023).addScalar(.008)
      for(let i=bulb.i;i<bulb.end;i+=3)attr.setXYZ(i/3,color.r,color.g,color.b)
    }
    attr.needsUpdate=true
  }
  function audit(){
    // Compare every pair in plan. Broad-phase AABBs only reject disjoint
    // marks. Surviving pairs are clipped triangle by triangle (incl arrows).
    const errors=[],counts={},overlaps=[],round=v=>Number(v.toFixed(4))
    const g=marking.geometry,idx=g.index.array,pos=g.attributes.position
    const paths=marks.map(m=>{
      const tri=[],xs=[],zs=[]
      for(let i=m.start;i<m.end;i+=3){
        const t=[]
        for(let k=0;k<3;k++){
          const j=idx[i+k],x=pos.getX(j),z=pos.getZ(j)
          xs.push(x);zs.push(z);t.push([x,z])
        }
        tri.push(t)
      }
      counts[m.type]=(counts[m.type]||0)+1
      if(!tri.length)errors.push('No triangles for '+m.type)
      return {...m,tri,l:Math.min(...xs),r:Math.max(...xs),a:Math.min(...zs),b:Math.max(...zs)}
    })
    function area(A,B){
      let p=A
      for(let i=0;i<3&&p.length;i++){
        const [x,z]=B[i],[X,Z]=B[(i+1)%3],out=[]
        const side=q=>(q[0]-x)*(Z-z)-(q[1]-z)*(X-x)
        let prev=p[p.length-1],v=side(prev)
        for(const q of p){
          const w=side(q)
          if((w>=0)!==(v>=0)){
            const f=v/(v-w)
            out.push([prev[0]+(q[0]-prev[0])*f,prev[1]+(q[1]-prev[1])*f])
          }
          if(w>=0)out.push(q)
          prev=q;v=w
        }
        p=out
      }
      return Math.abs(p.reduce((s,[x,z],i)=>s+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0))*.5
    }
    let pairs=0,clipped=0
    for(let i=0;i<paths.length;i++)for(let j=0;j<i;j++){
      const A=paths[i],B=paths[j]
      pairs++
      if(A.l>=B.r||A.r<=B.l||A.a>=B.b||A.b<=B.a)continue
      let sq=0
      for(const t of A.tri)for(const u of B.tri){sq+=area(t,u);clipped++}
      if(sq>1e-7)overlaps.push({marks:[A.type,B.type],indices:[i,j],area:sq})
    }
    if(overlaps.length)errors.push('Overlapping paint polygons: '+overlaps.length)
    for(const p of paths){
      if(p.type==='arrow'){
        const cx=(p.l+p.r)/2,cz=(p.a+p.b)/2
        const tip=p.tri.flat().find(([x,z])=>Math.abs(z-cz)<.001&&Math.abs(x-cx)>2)
        if(!tip||Math.sign(tip[0]-cx)!==p.dir)errors.push('Arrow direction at '+p.x)
      }
      if(p.type==='divider'&&round(p.b-p.a)!==.14)errors.push('Divider width')
      if(p.type==='stop'&&round(p.r-p.l)!==.4)errors.push('Stop bar width')
    }
    const crossings=cross.map(x=>{
      const bars=paths.filter(m=>m.type==='zebra'&&m.x===x)
      const lengths=bars.map(m=>round(m.r-m.l)),widths=bars.map(m=>round(m.b-m.a))
      const gaps=bars.slice(1).map((m,i)=>round(m.a-bars[i].a))
      const stops=paths.filter(m=>m.type==='stop'&&m.x===x).map(m=>round((m.l+m.r)*.5))
      const signals=heads.filter(h=>h.x===x)
      const axis=lengths.every((l,i)=>l>widths[i])?'X':'Z'
      const expected=bars.every((m,i)=>m.tri.length===2&&m.tri.flat().every(([u,v])=>
        Math.abs(Math.abs(u-x)-2.15)<.00004&&Math.abs(Math.abs(v-(76+i))-.25)<.00004))
      if(bars.length!==28||widths.some(w=>w!==.5)||lengths.some(l=>l!==4.3)||gaps.some(d=>d!==1)||!expected||axis!=='X')
        errors.push('Crossing geometry at '+x)
      if(stops.length!==2||stops[0]!==x+4.5||stops[1]!==x-4.5)errors.push('Stop line at '+x)
      for(const s of [-1,1])for(const key of ['car','pedestrian'])
        if(!signals.some(h=>h.kind===key&&h.side===s))errors.push('Signal missing at '+x)
      return {x,widths,lengths,axis,walkAxis:'Z',pitch:gaps,stops,signals}
    })
    // Check all four corners of each inclined slab on the rendered buffer.
    const pavementPos=pavement.geometry.attributes.position
    const approaches=drives.map(([a,b,y,c,key],index)=>{
      const ends=[]
      for(let j=0;j<4;j++){
        const i=apronStart+index*4+j
        ends.push([round(pavementPos.getX(i)),round(pavementPos.getY(i)),round(pavementPos.getZ(i))])
      }
      if(JSON.stringify(ends)!==JSON.stringify([[a,y,73],[a,0,75.5],[c,0,75.5],[b,y,73]]))errors.push('Driveway geometry '+key)
      if(cross.some(x=>x+3.14>a&&x-3.14<c))errors.push('Driveway blocked '+key)
      return {key,ends}
    })
    const lanes=[]
    for(const dir of [-1,1])for(let lane=0;lane<4;lane++){
      const arrows=paths.filter(p=>p.type==='arrow'&&p.dir===dir&&p.lane===lane)
      const pitch=arrows.slice(1).map((p,i)=>round(p.l-arrows[i].l))
      if(arrows.length!==8||pitch.some(n=>n!==22))errors.push('Arrow spacing lane '+lane)
      lanes.push({dir,lane,center:round((arrows[0].a+arrows[0].b)/2),arrows:arrows.length,pitch:pitch[0]})
    }
    // Read the actual lens colours after each phase, then restore the live
    // display without advancing any simulated time.
    const initial=stage,signalCheck={}
    for(const phase of [initial,'go','amber','walk','allred']){
      signals(phase)
      const active={}
      for(const b of bulbs){
        const i=b.i/3
        if(Math.max(attr.getX(i),attr.getY(i),attr.getZ(i))>.5)
          active[b.label]=(active[b.label]||0)+1
      }
      signalCheck[phase]=active
      const car=phase==='go'||phase==='amber'?phase:'red'
      if(active[car]!==12||active[phase==='walk'?'walk':'wait']!==6||Object.keys(active).length!==2)
        errors.push('Signal lens display '+phase)
    }
    signals(initial)
    return {errors,counts,crossings,lanes,pairs,clipped,overlaps,approaches,phase:stage,signalCheck}
  }
  signals('go');night(0)
  return {night,signals,audit}
}
