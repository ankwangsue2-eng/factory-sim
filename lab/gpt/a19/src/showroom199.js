// 19.9, plan 05. Exhibition and public side use one set of world coordinates.
// Only the parked E-14 buffers + 18.1 finish are reused. No second valet rig.
window.Showroom199=(function(T){
  'use strict'
  const PI=Math.PI,TAU=2*PI,cos=Math.cos,sin=Math.sin
  const black='#16171A',ti='#8A8D91',ice='#ECEFF1',stone='#2A2B2E',floorY=.042
  const cars=[
    ['Revuelto',300,-53.6,4.95,2.08,1.16,0,'#78b729'],
    ['Urus',293.1,-56.7,5.11,2.02,1.638,0,'#f5c400'],
    ['Aventador SVJ',307,-56.9,4.94,2.10,1.136,180,'#1c1c1e'],
    ['Huracán EVO',293.5,-51,4.52,1.93,1.165,25,'#f26b1d'],
    ['Centenario',306.5,-51,4.92,2.06,1.143,155,'#8c8f93']
  ]
  const samples=[cars[0][7],cars[1][7],cars[2][7],cars[3][7],cars[4][7],'#ef6a14','#f1f1ed','#155399'],
    leather=['#181916','#EBD5AF','#962826','#643925','#393C42','#A5835B','#80371F','#3B2732','#263449','#4B564B','#624D42','#8B8E8F']
  const L=289.04,R=310.86,XW=289.3,XE=310.7,Z0=-47.6
  function boundary(){
    const arc=window.JYP_DATA.outer.filter(([x,y])=>y>76&&x>27&&x<53).map(([x,y])=>[x+260,18-y]).sort((a,b)=>a[0]-b[0])
    const z=x=>{const n=arc.findIndex(q=>q[0]>=x),u=arc[n-1],v=arc[n];return u[1]+(v[1]-u[1])*(x-u[0])/(v[0]-u[0])}
    const xs=[L,XW,...arc.filter(q=>q[0]>XW&&q[0]<XE).map(q=>q[0]),297.5,298.75,300,301.25,302.5,XE,R].sort((a,b)=>a-b)
    return {z,rim:xs.map(x=>[x,z(x)])}
  }
  const linear=c=>new T.Color(c).convertSRGBToLinear()
  const cubes=new T.BoxGeometry(1,1,1),pane=new T.PlaneGeometry(1,1),parts=new Map()
  const cylinder=(n=12,r=1,key=n+':'+r)=>{
    if(!parts.has(key))parts.set(key,new T.CylinderGeometry(r,1,1,n))
    return parts.get(key)
  }
  // True parallel offset of the rectangular vehicle envelope. Join the
  // corners with radius=offset so the front diagonal aisle stays above 1.2 m.
  function tray199(l,w,offset,cap){
    const pos=[],normal=[],index=[]
    for(let i=0;i<4;i++)for(let j=0;j<=4;j++){
      const a=(i+j/4)*PI/2,u=cos(a),v=sin(a)
      const x=((i===0||i===3)? .5 : -.5)*l+offset*u,z=(i<2? .5 : -.5)*w+offset*v
      pos.push(x,-.5,z,x,.5,z,x,.5,z);normal.push(u,0,v,u,0,v,0,1,0)
    }
    const n=pos.length/3
    if(cap){pos.push(0,.5,0);normal.push(0,1,0)}
    for(let i=0;i<n;i+=3){
      let j=(i+3)%n
      index.push(i,i+1,j,i+1,j+1,j)
      if(cap)index.push(n,j+2,i+2)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
    g.setIndex(index)
    return g
  }
  const sph=new T.SphereGeometry(1,10,6)
  const m4=new T.Matrix4(),m3=new T.Matrix3(),v=new T.Vector3(),q=new T.Quaternion(),eul=new T.Euler()
  function batch(){
    const p=[],n=[],c=[],i=[],a=[]
    function add(g,x,y,z,w,h,d,yaw,color,r=.62,m=.03,kind=0,rx=0,rz=0){
      const base=p.length/3,t=linear(color),P=g.attributes.position,N=g.attributes.normal
      q.setFromEuler(eul.set(rx,yaw,rz,'YXZ'));m4.makeRotationFromQuaternion(q).scale(v.set(w,h,d)).setPosition(x,y,z)
      m3.getNormalMatrix(m4)
      for(let j=0;j<P.count;j++){
        v.fromBufferAttribute(P,j).applyMatrix4(m4);p.push(v.x,v.y,v.z)
        v.fromBufferAttribute(N,j).applyNormalMatrix(m3);n.push(v.x,v.y,v.z)
        c.push(t.r,t.g,t.b);a.push(r,m,kind)
      }
      if(g.index)for(let j=0;j<g.index.count;j++)i.push(base+g.index.array[j])
      else for(let j=0;j<P.count;j++)i.push(base+j)
    }
    const box=(x,y,z,w,h,d,color,yaw=0,r=.62,m=.03,kind=0,rx=0,rz=0)=>add(cubes,x,y,z,w,h,d,yaw,color,r,m,kind,rx,rz)
    const cyl=(x,y,z,rad,h,color,n=12,r=.55,m=.1,kind=0,slope=1)=>add(cylinder(n,slope),x,y,z,rad,h,rad,0,color,r,m,kind)
    const wall=(a,b,y,h,d,col,r=.4,m=.55,k=0)=>{
      const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
      box((b[0]+a[0])/2,y,(a[1]+b[1])/2,len+.0005,h,d,col,-Math.atan2(dz,dx),r,m,k)
    }
    function flush(parent,name,mat){
      if(!i.length)return
      const g=new T.BufferGeometry()
      for(const [key,val] of [['position',p],['normal',n],['color',c],['surface199',a]])g.setAttribute(key,new T.Float32BufferAttribute(val,3))
      g.setIndex(i);g.computeBoundingSphere()
      const mesh=new T.Mesh(g,mat);mesh.name=name;mesh.userData.live11=true
      parent.add(mesh)
      return mesh
    }
    return {add,box,cyl,wall,flush}
  }
  function finish(dark){
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:0,envMapIntensity:.39})
    m.customProgramCacheKey=()=> 'showroom199-v1'
    m.onBeforeCompile=sh=>{
      sh.uniforms.dark199=dark
      sh.vertexShader='attribute vec3 surface199; varying vec3 sm199; varying vec3 pt199;\n'+sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nsm199=surface199;pt199=position;')
      sh.fragmentShader='uniform float dark199; varying vec3 sm199; varying vec3 pt199;\n'+sh.fragmentShader
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=sm199.x;')
        .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=sm199.y;')
        .replace('#include <output_fragment>',`
          float k199=sm199.z;
          // Studio bounce and soft pools are baked into material response, no new lights.
          vec3 paint199=diffuseColor.rgb;
          outgoingLight=outgoingLight*(.7+.09*dark199)+paint199*(.12+.39*dark199+.135*sm199.y);
          if(k199>.5 && k199<1.5)outgoingLight=paint199*(1.+.18*dark199);
          if(k199>1.5&&k199<2.5){
            vec2 f=pt199.xz-vec2(300.,-53.6);
            vec2 grid=abs(fract(f/1.2+.5)-.5)*1.2;
            float a=max(.0006,max(fwidth(pt199.x),fwidth(pt199.z)));
            float mark=(1.-smoothstep(.0015,.0015+a,min(grid.x,grid.y)))*min(1.,.003/a);
            float ao=smoothstep(0.,.7,min(10.7-abs(f.x),min(f.y+6.28,6.-f.y)));
            float hash=fract(sin(dot(floor(f*110.),vec2(23.134,17.37)))*2272.0);
            float disk=length(f);
            // Ground wash follows the four real plinth footprints, including ±25°.
            vec2 z199=vec2(abs(f.x),f.y);
            vec2 q199;
            if(f.y<0.0){
              q199=f.x<0.?abs(z199-vec2(6.9,-3.1))-vec2(2.555,1.01):abs(z199-vec2(7.,-3.3))-vec2(2.47,1.05);
            }else{
              z199-=vec2(6.5,2.6);
              q199=abs(mat2(.906308,.422618,-.422618,.906308)*z199)-(f.x<0.?vec2(2.26,.965):vec2(2.46,1.03));
            }
            float boxDist=max(0.,length(max(q199,vec2(0.)))-.4);
            float led=(1.-smoothstep(.0,.49,boxDist))*.3+.23*(1.-smoothstep(0.,.43,abs(disk-3.)));
            outgoingLight*=mix(.47,.99,ao)+.11*(hash-.5)*(1.-smoothstep(.002,.025,a));
            outgoingLight*=mix(vec3(1.),vec3(1.850,1.822,1.838),mark);
            outgoingLight+=vec3(.91,.95,1.)*.105*led;
          }
          if(k199>2.5&&k199<3.5){
            // Hexagon relief on the metal cornice above the leather swatches.
            vec2 h=pt199.zy*8.;
            vec2 tile=vec2(1.,1.73205);
            vec2 a=mod(h,tile)-.5*tile,b=mod(h+.5*tile,tile)-.5*tile;
            vec2 g=abs(dot(a,a)<dot(b,b)?a:b);
            float dist=.5-max(g.x,dot(g,vec2(.5,.866025)));
            float w=max(.01,fwidth(dist));
            outgoingLight+=vec3(.071,.074,.08)*(1.-smoothstep(.015,.015+w,dist))*min(1.,.07/w);
          }
          if(k199>3.5&&k199<4.5){
            float h=clamp((pt199.y-.12)/1.3,0.,1.);
            outgoingLight=mix(outgoingLight*.55,outgoingLight*1.13,h);
          }
          if(k199>4.5&&k199<5.5){
            float r=length(pt199.xz-vec2(300.,-53.6));
            outgoingLight*=.37+.63*smoothstep(.8,2.94,r);
          }
          if(k199>5.5&&k199<6.5){
            // Narrow tangent glint and indirect light on the brushed-metal lettering support.
            outgoingLight+=vec3(.035,.033,.029)*(.5+dark199);
          }
          if(k199>6.5)outgoingLight+=vec3(.11,.10,.085)*pow(max(0.,dot(normal,normalize(vec3(.34,.72,.42)))),4.)+.16*paint199;
          #include <output_fragment>
        `)
    }
    return m
  }
  // The complete game clock advances in minutes. The exhibition-only r147
  // player supplies a fixed noon (720) shim; use its pause-aware animation
  // time until a real advancing clock is present. Never use wall-clock time.
  let prevMinute=null,liveClock=false
  function seconds(t){
    const minute=window.SIM?.now?.()
    if(!Number.isFinite(minute))return t
    if(prevMinute!==null&&prevMinute!==minute)liveClock=true
    prevMinute=minute
    return 60*(minute%1)+(liveClock||minute!==720?0:t)
  }
  let prepared=null
  function revuelto(){
    if(!prepared)prepared=(async()=>{
      if(!window.valetData18?.[0])await window.Loader18.load('model-0')
      const car={...window.valetData18[0],mat:null}
      if(car.bay!=='E-14'||!car.name.includes('Revuelto'))throw Error('19.9 · E-14 레부엘토 원본')
      const kit=revKit199(T)
      await kit.prepare(car)
      // 878 triangles in full-floor views. These lists retain the unmodified
      // R18.1 far vertices and materials. QEM reduced ONLY the index lists.
      const indices=["AAABAAIAAgABAAMAAAADAAEABAAFAAAABgAHAAgABgAIAAkABgAJAAcACAAKAAsADAANAA4ADwAOAA0ADwANABAAEQAMABcAFwATABEAFAATABUADAAOABYADQAMABgAEwAOABkAEQATABQAHAAOAB0AHAAdAB4AHAAeAB8AHwAeACAAHwAgACEAHwAhAAwAHwAMACIAIgAMACMAIgAjACQAIgAkACUAJQAkACYAJQAmACcAJwAmABMAJwATACgAJwAoAA4AJwAOABwAKQAqACsAKwAqACwALAAqACkALQAuAC8ALQAvADAALQAwABsAGwAwADEAMQAwADIAMQAyAC4AMQAuAC0AMwA0ADgANgA0ADMAOQA6ADsAOgA5ADwAOwA6ADwAPAA9AD4APgA9AD8APgA/AEAAQQA8AEIAQQBCAEMAQQBDAEQARABDADwARQBGAEcARgBFAEgASABFAEkASgBLAEwASgBMAE0ATgBKAE0ATwBVAFEAUgBTAFQAUgBUAFUAVQBXAFgAWABXAFkAWQBXAFEAWQBRAFMAWQBTAFIAXgBbAFwAXABdAF4AWwBeAF8AXwBeAGAAXwBgAF0AXwBdAGEAYQBdAFwAYgBjAGQAYwBlAGYATgBnAGgAaQBOAGoAbQBuAGwAfQCBAH8AfQB/AIAA1gDXANgA5QDYANcA5QDXANsA4QDdAN4A4ADhAN4A4QDiAN0A3QDiANsA2wDiAOQA2wDkAOUA3gDmAOAA+wD/AP4AHAEbAR0BHQEbARkBHgEfASIBHgEiASEBHQEjARwBHwEeASQBHwEkASMBHwEjAR0BLAEjASQBHgEqASQBLAEcASMBHAEsAS0BHAEtASoBHAEqAR4BQQE+AUkBQQFJAUsBUwFcAVsBUwFbAVABYgFjAWUBYwFiAWkBaQFiAWcBaQFnAWgBaQFoAWUBagFrAW0BagFtAW8BcAFvAWsBbwFwAXEBbwFxAWoBaQFyAWMBcgFpAWUBYwFyAWUBbwFtAXYBbwF2AWsBbQFrAXYBfgF7AXoBewF+AXoBgwGAAYUBgwGFAYABhgGHAYgBhgGIAYkBhgGKAYsBhgGLAYcBjAGNAY4BjQGMAZIBjQGSAY4BmQGaAZsBmQGbAZwBnAGbAZ4BngGbAZ8BnwGbAaABnwGgAaEBoQGgAaIBtQG3AbYBuAG1AbYBtwG1AboBtwG6AbgBuAG6AbUBwAHDAb0BwAG9AcEBvQHDAcIBwwHAAcIBwwHCAcUBxQHCAcMB0QHSAdMB0QHTAdQB0wHSAdUB1QHSAdgB1QHYAdkB2QHYAdsB2QHbAdwB2QHcAdUB1QHcAd0B3gHdAdwB3gHcAdsB3wHVAd0B3QHeAeAB3QHgAd8B3wHgAeEB3wHhAdUB1QHhAeIB1QHiAeMB1QHjAdMB1AHTAeMB1AHjAeQB1AHkAeUB5QHkAeYB5QHmAecB5wHmAeoB5wHqAekB6gHmAeQB6gHrAekB6wHqAewB7AHqAeQB7AHkAeMB7AHjAe0B7QHjAeIB7gHhAe8B4QHuAfAB4QHwAeIB7gHvAfEB7gHxAfIB8gHxAfMB8wHxAfQB9QHzAfcB9wHzAfQB9QH3AfgB+AH3AfAB8AH3AfoB+gH7AfwB+gH8AfAB/AH7Af0B/AH+AfAB/gH8Af0B8AH+AeIB4gH+Ae0B/gH9Af8B/wEBAv4B/wH9AQIC/wECAgMC/wEDAgECAwICAgQCAwIEAgUCAwIFAgECAQIFAgcCAQIHAv4B/gEHAu0BCAIHAgUCBwIIAgkCBwIJAu0B7QEJAuwB7AEJAusBCQIIAgoCCQIKAgwCCQIMAg0CDQLrAQkC8AHuAfgB+AHuAfIB+AHyAfUB9QHyAfMBHgIfAiMCIwIfAiUCJgIjAiUCHwIeAiUCJgIjAicCIwImAicCMgIzAjQCNAIzAjUCNgI3AjgCOAI5AjYCOgI7AjwCPAI7Aj0CPAI9Aj4CPgI9Aj8CPgI/AkACQAI/AkECQAJBAjoCOgJBAjsCQgJDAkQCQwJCAkUCRQJCAkYCRQJGAkcCRwJGAkgCRwJIAkQCRwJEAkkCSQJEAkMCUAJRAk8CTQJPAlECcgJzAnQCigKMAo4CigKOAokCiQKOAocCkAKRApMCmwKXApECmwKRApgCkAKYApECkAKVApgClQKZApgCmQKeApsCmQKbApgClwKbAp0CqwKhAqACqgKgAqQCpAKgAqUCpQKgAqECpQKhAqYCqwKgAqgCqAKgAqoCqAKqAq0CrQKqAq8CrQKrAqgCoQKrArACqwKxArACswKwArECswKxArQCsQKrAq0CsQKtArQCrQKvArgCrQK4ArQCtAK4ArkCtAK5ArsCtAK7ArwCtAK8ArMCsAK+AqECvgKwAr8CvwKwArMC1QK/ArMC1QKzAsECwQKzArwC1QLBAsICywLBAsUCxQLBArwCxQK7AsYCxgK7ArkCxgK5AscCxgLHAswCzALHAsoCxgLMAssCxgLLAsUCzALOAtECzALRAssC0QLOAtIC0QLTAsIC0QLCAssCywLCAsEC4gLjAuAC5ALiAuAC4wLlAuAC5ALgAuUC6QLoAuYC7ALtAvAC8ALtAvgC8AL0AuwC7AL0AvYC7QLsAvcC8AL4AvkC8AL5AvoC8AL6AvQC9gL3AuwC+wL/Av0C+wL9Av4CBwP/AgIDBwMCA/sCBwP7AgYDCAMGA/sC/QL/AgkDCQP/AgoDCgP/AgsDCwP/AgcD+wL+AggDAgP/AvsCEwMVAxIDEgMVAxMDFgMTAxIDGQMbAxwDHAMbAxYDHAMWAxIDEgMTAxYDEgMWAxwDGQMcAxYDFwMZAx4DFwMeAx8DHwMeAxcDFwMeAxkDFgMbAxkDJwMlAygDKAMlAyIDKQMlAycDKQMnAyoDMQMpAyoDKQMxAyUDJQMxAycDJQMnAygDKAMiAyUDMQMqAycDOQM6AzsDOwM6AzUDOwM1AzMDMwM9Az4DMwM+Az0DQANCAz0DQAM9Az4DNgNCA0ADNgNAAzkDOQM7AzoDNgM5A0ADNgNAA0IDQgNAAz0DPQNAAz4DOgM7AzUDNQM7AzMDRANFA1ADUANPA0QDSgNIA0sDSwNIA0UDSwNFA0QDTANIA0oDTANKA00DTgNPA1ADVANMA00DTgNQA08DTANUA0gDSANUA0oDSANKA0sDTwNQA0QDRANQA0UDRANFA0sDSwNFA0gDVANNA0oDggOGA4MDggODA4YDggOGA4MDgwOHA4IDqQOrA6UDpQOrA6kDrQO0A68DrQOzA7QDswOtA68DtAOzA68DuAO5A7sDvQO5A7gDwQO7A8IDuAO7A7kDvQO4A7kDuAO9A8MDuAPDA70DwwO9A8QDwwPEA70DwwO4A8UDxAPDA8YDxgPBA8QDxQPCA8YDwwPEA8EDwgPGA8MDwgPDA8EDxgPCA8EDwgO4A7sDwgPFA7gDuwPBA8IDygPNA84DygPdA88DygPPA80D3QPKA88DzgPSA88DzgPPA8oD2QPPA9QDzwPZA9UDzwPVA9kD2QPbA9AD2wPQA90D0APdA88D0APPA9kD1APZA9sD1APPA9kD2QPUA9sD2wPUA9AD0APUA90D1APbA90DygPOA90DzgPNA90DzwPdA9ID0gPdA80D0gPNA88D2QPPA9UD4wPgA+QD5APlA+MD5QPkA+gD5QPkA+MD5APgA+cD6wPsA/MD6wPuA+gD4APvA+sD5wPrA+gD6wPnA+AD6APuA+UD7APlA+4D7APuA+sD6wPzA+wD8wPrA/ID6wPzA+8D6wPvA/ID7wPzA+MD7wPzA/ID8wPvA+MD7wPgA+MD7wPjA+AD4wPkA+AD6wPvA/ID7gPoA+sD6APlA+sD6wPlA+wD5QPoA+QD+AP5A/sD+AP5A/0D/QP1A/gD+AP7A/4D+AP+A/kD/gP7A/kD+wP+A/8D/wP+AwAE+wP/AwEE+wMBBAUE/wMEBAUEBAQHBPUDBwT1A/0D+QP4A/UD9QP4AwQE/QP5A/UDBAT4A/sDBAT7AwUEAAT/AwcEAAT7A/8D/gP7AwAE/wMABAcEBwQABP0DBwT9A/UDAAQHBP0D/wP7AwEE5Ab1BuYG5gb1BuEG4QYiBOYG5gYiBOsGIgThBiMEIwThBiYEIwQmBPIG4Qb1BiYEJgT1BvYG9gYpBCYEKQQrBE0ITQgCB/IGTQgxBCkEKQQxBCYEJgQxBPIGTQjyBjEEMwQ0BDYECwcKBzsERARGBEgERARIBEkERARJBE8EEAdPBFAEEAdQBFEEUQRQBFUEPQcvBy4HEAdEBE8EUwdMB0kHSAdgB1QHTAdTB1gHWAdTB3QEVAdgB2gEYQdgB0gHYQdIB2UHYQdlB3EHbQRzBGwEVAdoBHQEhAcECIoHfwSDBMoIfwTKCIcEhAeTBwQITgUECCUHJQcECJMHJQeHBEkEyghJBIcEoAeMBKMHpAecB6UHdASlB5wHdASSBFgHkgR0BJwHWAeSBG0FCwhtBZIECwiSBKAHoAeSBIwEBAiWBIsHjAetB8oIrQclB8oIygglB0kEBAhOBSUHBAglB5YErwePBKEHmQSQBJEEmQSRBHQEmQR0BFgHrwdYB48EjwRYB5wEjwScBAsICwicBG0FbQWcBFgHoQSgBKIEvwfKBxQJFAnJB9UH2gfVB90HkAjfBwsICwjfB90HCwjdB9YHCwjWB+gHbQULCOgHbQXoB7gEbQW4BL8EbQW/BE4FTgW/BMEEBAhOBcEEBAjBBMQEQwUECMcEBAi2B8cExAS2BwQIuge9B8QHpATCBxQJyAcUCakEqQStBAsIqQQLCMwEzAQLCLUE8gcECPcH9wcECLYHBAhDBQEIBAgBCLkHrAStBNUHsAQLCK0ECwiwBJAI1AT1BhsE1AQbBB0E1QTmBh8EDgjtBvEGIgQjBPIG1gQkBAAHDwgEB00I2ARNCPsG2AT7BikE9Ab3BigE2gTjBCAI6gYgCOYG5gYfCBwIIAgfCOYGIAjjBOcE6gQoCC4IAwdNCOoEKAjqBDEIMQjqBDkIOQjqBE0IOQhNCD0I7gbmBkEIEgj6BOMEHQgfCOcG9wRNCP4EPghDCDkI7gQoCEsILwQCBQMFDgVWCFcIEwUQBQ8FEwUPBeAE4AQPBQUFZghhCHIIOQhmCHIIYAhwCG8IJQUnBSkFJQUpBWAIdgcQBzAHdgcwB/IFPAVkB4IHggdkB0gH8gUwBzQFgQg4BWQHQwVCBUEFzAS1BKkEWwWtCE4FWwWzCK0IrQizCLcItwhmBa0ITgWtCGYFZgVtBU4FXgWwCLcIZgW3CG0F7whzBXQFdAVzBcoIzQh8Be8I7wh8BcMI8QjbCM0IfAXNCIEF2wjxCPYI9giEBdsIhgX2CIcF9gjkCOEI4QjkCIoFzwiQBZQFzwiUBfEIpQXVBx8JowceCdUH1QelBakF1QepBaIHJAkoCLEFugUmCSsJugUrCTMJNgkyCXEHcQcyCdQFNglxB2IHwQViBzwFwQW6BWIHxgW6BUYJRgm6BT4JRgk+CTwFugXGBSYJjwhOCcsFywVOCc4FywXOBSgIKAgmCcsFywUmCY8IjwgmCcYFxgVGCY8ITwmPCFAJUAmPCMgF0QVFCVEJUQlFCTwF0gU8BVIJUgk8BWIHUgliB3EH0wVxB9QFtwUrCVMJKAjOBU4JZwnjBOMF4wWWCUIFZwnjBUIFQgXrBewFQgXsBWcJgglVBPUF9QVVBI0JjQlVBJUJ8gWHCesF6wWHCewFhwn7BQAGAAZnCYcJhwlnCewF4wRoCQAGlAmOCZUJQgUDBnsJewkDBgQGfAmXCQUGfAkFBvIFgwmYCZkJgwmZCVUEVQQGBpUJJAYeBiMGHgYgBiMGJQYpBioGKgYgBh4GHgYlBioGLAYvBi4GPAY9Bj4GPQY8BkAGPAY+BkEGQQY+BkAGQQZABjwGQwZEBkUGRgZHBkgGSAZHBlMGUwZHBkYGUwZGBlQGUwZUBkgGcgZ0BnYGhgaBBoQGgQaGBocGgQaHBoIGgQaJBoQGgQaCBokGiQaCBosGjAaNBo4GkQaOBpMGkwaOBpQGlAaOBo0GjgaRBpgGjgaYBpcGjgaXBowGmgaGBpsGiQabBoYGhgafBokGkwayBrMGswaXBpMGlQaTBpcGlQa3BpMG","AQADAAQAAwABAAQACQAKABAADAAPAA4AEQASABMAEwASABUAGwAXABgAGAAZABoAGgAZABsAGgAbABgAFwAbABgAGAAbABkAHwAgACEAHwAiACMAHwAjACQAIAAfACUAJQAfACQAIAAlACYAIQBxAB8AHwBxACIAIgBxACgAIgAoACoAKABxAHMAKABzACoAcwB0ACoAKgB0AHUAKgAuACIAIgAuACMAIwAuAHYAIwB2ACQAJAB2ADAAJQAkADAAdgAuAHgAKgB1AC4ALgB1AHgAcAAyAG4AbgAyACcAJwAyADMAbgBtAHAAcABvADIANABvAHcAbwA0ADUAbwA1ADIANAB3ADUAMwAyADUALwA1AHcANQAvADYANQA2ADMANgAvADEAMwA2ADcAMwA3ACcAJwA3ACsALAArADcALQAsADcAOAA2ADEANgA4AC0ANgAtADcALQA4ADEAOQA7ADwAewB5AHwAfgCAAIIAfwCBAIMAPwA+AEAAQAA+AEEAiQCHAIoAhwCJAEUARQCJAIsARQCLAEkASQCLAIwASQCNAEUARQCNAI4ARQCOAIcAkQCQAI0AkQCNAEkAkQBJAIwARABMAFAARgBEAFAAhgCIAEcARgBQAEgASABQAEoAUABMAEsAUABLAE4ATgBKAFAATwBKAE4AUQCTAFMAlgBSAFQAlACSAJgAlQCXAJkAVgBXAFgAVgBYAFkAWABXAFoAWgBcAF0AWgBdAFgAWABdAF4AWQBYAF8AYABfAFgAYABYAF4AnACbAGIAnABiAJ4AngBiAKAAoABiAKEAoQBiAJsAoQBjAKMAYwChAJsAYwCbAJ0AYwCdAKQAYwCkAKYAYwCmAKMA"]
      const gallery=[]
      function meshes(level){
        const group=new T.Group()
        for(const [j,o] of kit.meshes(car,Math.min(2,level)).entries()){
          if(level===3){
            if(!gallery[j]){
              const g=new T.BufferGeometry()
              for(const [k,attr] of Object.entries(o.geometry.attributes))g.setAttribute(k,attr)
              g.setIndex(new T.BufferAttribute(new Uint16Array(Uint8Array.from(atob(indices[j]),v=>v.charCodeAt(0)).buffer),1))
              g.computeBoundingSphere();gallery[j]=g
            }
            o.geometry=gallery[j]
          }
          o.frustumCulled=true;group.add(o)
        }
        return group
      }
      return {car,meshes}
    })()
    return prepared
  }
  function lettering(parent,name,text,x,y,z,h,width,angle,fg='#F4F1E9'){
    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=128;canvas.dataset.yard='showroom'
    const g=canvas.getContext('2d')
    g.font='750 101px "Arial", Pretendard,sans-serif'
    const glyphs=Array.from(text), measurements=glyphs.map(l=>g.measureText(l))
    const gap=14
    const w=measurements.reduce((s,m)=>s+m.width,0)+(glyphs.length-1)*gap
    const cap=Math.max(...measurements.map(m=>m.actualBoundingBoxAscent||78))
    const desc=Math.max(...measurements.map(m=>m.actualBoundingBoxDescent||1))
    const ht=cap+desc
    g.translate(512,64);g.scale(965/w,100/ht);g.textBaseline='alphabetic'
    let u=-w/2
    for(let j=0;j<glyphs.length;j++){
      g.shadowBlur=7;g.shadowColor='#e3e5ea';g.fillStyle=fg
      g.fillText(glyphs[j],u,(cap-desc)/2);u+=measurements[j].width+gap
    }
    const map=new T.CanvasTexture(canvas);map.encoding=T.sRGBEncoding;map.anisotropy=2
    const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
    const mesh=new T.Mesh(new T.PlaneGeometry(width*1024/965,h*1.28),mat)
    mesh.name=name;mesh.position.set(x,y,z);mesh.rotation.y=angle;mesh.renderOrder=4;mesh.userData.live11=true;parent.add(mesh)
    return mesh
  }
  function floorPlane(group,x,z,w,d,y,color){
    const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:linear(color)}))
    m.position.set(x,y,z);m.rotation.x=-PI/2;group.add(m);return m
  }
  function build(C,D){
    const outside=!!D,dark={value:0},machine=finish(dark),wall=batch(),glaze=batch(),merch=batch(),sign=batch(),roof=batch()
    const root=new T.Group(),turn=new T.Group()
    root.name='1F · B13 B14';root.position.set(-260,floorY,-18);C.scene.add(root)
    const B=wall.box,A=merch.box,F=sign.box,Y=roof.box
    const layer=(name)=>{const g=new T.Group();g.name=name;root.add(g);return g}
    const lid=layer('B13 · recessed spots 3500 K'), fascia=layer('1F · showroom headers'),detail=layer('B13 · swatches and boutique')
    const {z,rim}=boundary()
    const plate=new T.Shape()
    plate.moveTo(XW,-Z0)
    for(const [x,v]of rim)if(x>=XW&&x<=XE)plate.lineTo(x,-v)
    plate.lineTo(XE,-Z0);plate.closePath()
    const surface=new T.ShapeGeometry(plate).rotateX(-PI/2)
    wall.add(surface,0,0,0,1,1,1,0,stone,.6,0,2)
    // Fit the vertical closure to the sampled CAD polyline rather than a chord.
    const soffit=outside?4.93-.3-floorY:3.6-floorY
    for(let i=1;i<rim.length;i++){
      const a=rim[i-1],b=rim[i]
      const onHatch=a[0]>=297.499&&b[0]<=302.501,len=Math.hypot(b[0]-a[0],b[1]-a[1])
      const ay=-Math.atan2(b[1]-a[1],b[0]-a[0])
      if(outside)wall.wall(a,b,-.186,.363,.15,black)
      wall.wall(a,b,.075,.15,.13,black,.45,.6)
      wall.wall(a,b,3.483,.15,.15,black,.45,.6)
      glaze.add(pane,(a[0]+b[0])/2,1.779,(a[1]+b[1])/2,len,3.26,1,ay,'#BCC6C4')
      if(!onHatch&&i%2===0)B(a[0],1.78,a[1],.029,3.26,.068,ti,ay,.34,.82)
      if(outside)wall.wall(a,b,(soffit+3.555)*.5,soffit-3.55,.22,black,.45,.6)
    }
    for(const x of [297.5,298.75,300,301.25,302.5]){
      const p=z(x),edge=x===297.5||x===302.5
      B(x,1.78,p,edge?.088:.045,3.26,.096,black,0,.39,.6)
      for(const y of [.42,1.75,3.16])A(x,y,p+.061,.056,.14,.039,ti,0,.35,.85)
    }
    for(let j of [-1,1]){
      const x=300+j*.152,h=z(x)
      for(let side of [-1,1]){
        A(x,1.25,h+side*.097,.032,.62,.033,ti,0,.3,.9)
        for(let y of [1,1.5])A(x,y,h+side*.057,.03,.032,.076,ti,0,.3,.9)
      }
    }
    for(const x of [XW,XE]){
      const north=z(x),ll=Z0-north,dim=x===XW?-1:1
      B(x+dim*.095,1.78,north,.2,3.56,.15,black)
      for(const y of [.055,3.49])B(x+dim*.046,y,(north+Z0)/2,.087,.107,ll,black)
      for(let i=0;i<=7;i++)B(x+dim*.051,1.78,north+ll*i/7,.071,3.4,.036,ti,0,.35,.85)
      glaze.add(pane,x+dim*.037,1.78,(north+Z0)/2,ll,3.36,1,PI/2,'#BCC6C4')
    }
    // Closing the south-facing opening with a ceiling-mounted header only.
    if(outside){
      B(300,4.054,-60.06,10.72,1.028,.222,black,0,.45,.60)
      B(300,3.591,-60.18,10.55,.017,.012,ti,0,.35,.85,1)
      lettering(root,'B13 · north','LAMBORGHINI',300,4.05,-60.181,.6,9.4,PI)
      B(300,1.78,-47.51,21.4,3.56,.1,'#202124')
    }else{
      F(300,2.632,-47.746,6.31,.49,.14,black,0,.47,.56)
      F(300,2.4,-47.663,6.3,.014,.021,ti,0,.35,.86)
      for(let x of [297.18,302.82])F(x,3.211,-47.76,.042,.704,.05,ti,0,.35,.85)
      lettering(fascia,'B13 · front','LAMBORGHINI',300,2.65-floorY,-47.672,.25,4.42,0,'#D0D2D6')
    }
    const ceilingFace=surface.clone()
    const tri=ceilingFace.index.array
    for(let j=0;j<tri.length;j+=3){let i=tri[j];tri[j]=tri[j+1];tri[j+1]=i}
    ceilingFace.computeVertexNormals()
    roof.add(ceilingFace,0,3.6-floorY,0,1,1,1,0,'#1C1D21',.9,0)
    for(const v of [-58.5,-55.5,-52.5,-49.5]){
      Y(300,3.529,v,19,.047,.162,ti,0,.39,.8)
      Y(300,3.496,v,18.94,.019,.107,'#FFF1DB',0,1,0,1)
    }
    for(const [,x,v]of cars)for(const dx of [-1.5,1.5])for(const dz of [-.9,.9]){
      roof.cyl(x+dx,3.455,v+dz,.088,.138,black,10,.36,.55)
      roof.cyl(x+dx,3.38,v+dz,.064,.02,'#FFE4B8',10,1,0,1)
    }
    // Lifted white podiums. The four sales prototypes use their actual envelopes.
    for(const [id,x,v,l,w,h,az,c] of cars.slice(1)){
      const a=-az*PI/180
      wall.add(tray199(l,w,.325,false),x,.03,v,1,.06,1,a,'#141619',.4,.5)
      wall.add(tray199(l,w,.389,false),x,.075,v,1,.03,1,a,'#FFF1DE',.55,0,1)
      wall.add(tray199(l,w,.4,true),x,.105,v,1,.03,1,a,ice,.4,0)
      B(x,.12+h/2,v,l,h,w,c,a,.4,0,4)
    }
    wall.cyl(300,.037,-53.6,2.994,.074,'#17181B',80,.35,.6)
    wall.cyl(300,.077,-53.6,3,.032,'#FFF0D5',80,.35,.6,1)
    wall.cyl(300,.096,-53.6,2.985,.008,'#3A3D42',80,.35,.6,5)
    // Body colours on the upper row and two independent rows of leather.
    B(289.506,1.3,-53.6,.412,2.6,8,black,0,.45,.6)
    B(289.716,2.2,-53.6,.018,.8,7.952,'#272A2E',0,.4,.62,3)
    for(const y of [.08,1.802,2.573])B(289.727,y,-53.6,.036,.05,7.99,ti,0,.35,.85)
    for(const v of [-57.575,-49.625])B(289.726,1.3,v,.036,2.6,.05,ti,0,.35,.85)
    B(289.733,1.732,-53.6,.033,.019,7.85,'#FFE2BE',0,1,0,1)
    for(const [j,col]of samples.entries()){
      const v=-56.4+.8*j
      B(289.72,1.422,v,.036,.33,.331,'#55585F',0,.28,.7)
      B(289.7405,1.422,v,.019,.3,.3,col,0,.19,.45,7)
    }
    for(const [j,col]of leather.entries()){
      const v=-56.3+1.08*(j%6),y=.91-.397*Math.floor(j/6)
      B(289.72,y,v,.036,.33,.331,'#494B4F',0,.37,.58)
      B(289.7405,y,v,.019,.3,.3,col,0,.8,0,7)
    }
    // East boutique, three glazed bays. The low case contains 1/18-scale models.
    const bays=[[-57.6,-55.3],[-55.3,-53],[-52.2,-49.6]]
    for(const [j,[start,end]]of bays.entries()){
      const w=end-start,mid=(end+start)/2
      B(310.642,1.3,mid,.105,2.6,w-.007,black,0,.45,.6)
      B(310.466,.19,mid,.423,.38,w-.012,black,0,.41,.6)
      B(310.466,2.43,mid,.423,.34,w-.012,black,0,.41,.6)
      for(const edge of [start+.015,end-.015])B(310.46,1.315,edge,.418,1.9,.027,ti,0,.35,.85)
      for(const y of [.39,1.007,1.62,2.245]){
        B(310.425,y,mid,.334,.021,w-.042,ti,0,.35,.85)
        B(310.396,y-.019,mid,.035,.014,w-.081,'#FFE4C7',0,1,0,1)
      }
      glaze.add(pane,310.25,1.32,mid,w-.047,1.835,1,-PI/2,'#D9EEED')
      if(j===0)continue
      for(const y of [.404,1.018,1.631])for(let t=0;t<4;t++){
        const v=start+w*(t+.5)/4,color=samples[(t+Math.round(4*y))%8]
        if(j===1){
          // Fabric caps with a domed crown, brim and button.
          A(310.391,y+.011,v,.25,.022,.159,color,0,.9,0,7)
          merch.add(sph,310.433,y+.04,v,.113,.097,.102,0,color,.8,0,7)
          merch.cyl(310.433,y+.134,v,.016,.011,'#CECFD2',7)
        }else{
          A(310.43,y+.056,v,.24,.11,.235,'#34373B')
          A(310.403,y+.134,v,.061,.128,.071,color,0,.31,.36,7)
          A(310.4,y+.2,v,.068,.041,.082,ti,0,.3,.8)
          A(310.368,y+.151,v,.018,.025,.05,black)
        }
      }
    }
    // South-facing lounge across the 3.6 m public aisle.
    if(!outside){
      B(300,-.018,-42,15.84,.036,3.852,'#3A3B3F',0,.49,0)
      for(const x of [292.11,307.89])B(x,1.28,-42,.024,2.56,3.72,black,0,.45,.6)
      B(300,1.25,-40.119,15.78,2.5,.039,black,0,.45,.6)
      B(300,2.468,-40.142,15.8,.043,.018,ti,0,.35,.85)
      for(const x of [299.6,304.2]){
        B(x,.005,-42,3.18,.01,3.2,'#2B2D30',0,.96,0)
        wall.cyl(x,.728,-42,.50,.059,'#DED9D2',18,.39,.3)
        wall.cyl(x,.367,-42,.075,.673,ti,10,.3,.8)
        wall.cyl(x,.041,-42,.278,.053,black,14,.45,.4)
        for(let k=0;k<4;k++){
          let a=k*PI/2,x0=x+.939*sin(a),z0=-42+.939*cos(a)
          const part=(x,y,z,w,h,d,col,r=.45,m=.05)=>B(x0+x*cos(a)+z*sin(a),y,z0+z*cos(a)-x*sin(a),w,h,d,col,a,r,m)
          part(0,.435,0,.54,.128,.494,'#58473D',.81)
          part(0,.656,.229,.53,.426,.108,'#58473D',.81)
          part(0,.272,0,.071,.274,.073,ti,.3,.8)
          part(0,.078,0,.42,.056,.39,'#1B1D21')
          for(let j of [-1,1])part(.237*j,.59,.049,.067,.192,.372,'#48392F',.75)
        }
        Y(x,2.921,-42,.021,1.27,.021,black)
        roof.cyl(x,2.246,-42,.205,.184,'#918778',15,.3,.8,0,.47)
        roof.cyl(x,2.152,-42,.176,.018,'#FFE6C7',15,.98,0,1)
      }
      // B14 desk, staff + chair come from common counter staff.
      B(294.7,.398,-42.99,3.307,.778,.66,black,0,.42,.5)
      B(294.7,.822,-42.99,3.38,.082,.74,'#807973',0,.32,.21)
      B(294.7,.703,-42.635,3.286,.041,.05,ti,0,.35,.85)
      B(295.88,.991,-43.01,.052,.277,.041,ti,0,.4,.7)
      B(295.88,1.167,-43.018,.53,.286,.034,'#141414')
      B(295.85,.886,-43.241,.445,.034,.163,'#343437')
      B(292.279,.94,-40.863,.314,1.841,1.36,black,0,.36,.43)
      for(let i=0;i<8;i++)A(292.441,1.36-.293*(i%4),-41.153+.473*Math.floor(i/4),.024,.223,.243,samples[i],0,.25,.45,7)
      B(307.186,.956,-42,1.178,1.902,3.137,'#33363C')
      for(let i=0;i<4;i++){
        B(306.578,.97,-43.152+i*.767,.046,1.821,.745,'#4A4F54',0,.46,.49)
        B(306.542,.915,-43.152+i*.767,.035,.154,.027,ti,0,.3,.8)
      }
      F(300,2.61,-43.888,3.23,.432,.118,black,0,.45,.6)
      for(let x of [298.64,301.36])F(x,3.18,-43.888,.032,.814,.032,ti,0,.35,.85)
      lettering(fascia,'B14 · front','상담·계약',300,2.65-floorY,-43.952,.2,1.56,PI)
      Y(300,3.585,-42,15.85,.056,3.86,'#EFE9DE',0,.85,0)
    }
    const solid=wall.flush(root,'B13 · 5 exhibition plinths and finishes',machine)
    const trim=merch.flush(detail,'B13 · miniature merchandise',machine)
    const glassMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.1,metalness:.08,transparent:true,depthWrite:false,opacity:.25,envMapIntensity:.53})
    const glass=glaze.flush(root,'B13 · G1 and 5 m folding entry',glassMat)
    roof.flush(lid,'B13 · ceiling 4 lines 20 spots',machine)
    sign.flush(fascia,'B13 + B14 · rail and suspension',machine)
    // Main clock moves only the live layer. The fixed glass and furniture stay cached.
    turn.name='B13 · Ø6m rotating platform'
    turn.position.set(300,floorY+.092+(outside?.3:0),-53.6)
    if(outside)D.add(turn)
    else {turn.position.y=.092;root.add(turn)}
    turn.userData.live11=true
    const disk=new T.Group()
    turn.add(disk)
    // A narrow brushed insert and the genuine wheel contact shadows rotate with the deck.
    const ground=document.createElement('canvas')
    ground.width=128;ground.height=256
    const gg=ground.getContext('2d')
    function shade(x,z,w,d,alpha){
      gg.save();gg.translate(x,z);gg.scale(w,d)
      const m=gg.createRadialGradient(0,0,0,0,0,1)
      m.addColorStop(0,'rgba(0,0,0,'+alpha+')')
      m.addColorStop(.56,'rgba(0,0,0,'+(.895*alpha)+')')
      m.addColorStop(1,'rgba(0,0,0,0)')
      gg.fillStyle=m;gg.fillRect(-1,-1,2,2);gg.restore()
    }
    shade(64,128,58,121,.91)
    for(let dx of [-1,1])for(let z of [65,196])shade(64+dx*35,z,16,19,.93)
    const under=new T.CanvasTexture(ground);under.anisotropy=2
    const smat=new T.MeshBasicMaterial({map:under,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-2})
    const s=new T.Mesh(new T.PlaneGeometry(2.745,5.282),smat)
    s.position.y=.012;s.rotation.x=-PI/2;s.name='B13 · tyre contact AO';disk.add(s)
    let mounted=false,waiting=null,asset=null,chosen=-1,current=null,mini=null
    function miniature(){
      if(!asset||mini)return
      const source=asset.meshes(3),g=source.children[0].geometry
      const miniMat=new T.MeshStandardMaterial({color:linear('#C4C5C6'),roughness:.275,metalness:.72,envMapIntensity:.7})
      mini=new T.InstancedMesh(g,miniMat,3)
      const m=new T.Matrix4()
      for(let j=0;j<3;j++){
        m.makeScale(1/18,1/18,1/18).setPosition(310.411,.403+j*.618,-56.45)
        mini.setMatrixAt(j,m)
      }
      mini.frustumCulled=false;mini.name='B13 · three Revuelto 1/18 miniatures';detail.add(mini)
    }
    let view=100
    function choose(){
      if(!asset)return
      const lod=view<=12?0:view<=26?1:view<=40?2:3
      if(chosen===lod)return
      if(current)disk.remove(current)
      current=asset.meshes(lod);disk.add(current);chosen=lod
    }
    function load(){
      if(mounted)return waiting
      mounted=true
      return waiting=revuelto().then(q=>{
        asset=q;choose()
        if(view<18)miniature()
      })
    }
    if(!outside)C.pending.push(load())
    function frame(t,span,day,inside,pitch,ceiling){
      view=span
      turn.rotation.y=PI/2-seconds(t)*TAU/60
      dark.value=[0,.53,1][day]||0
      detail.visible=span<32
      fascia.visible=outside||!!inside&&pitch<1.12
      lid.visible=outside?span<65:!!ceiling||!!inside&&pitch<.43
      if(outside){
        // Load asynchronously on approach, never in the mobile startup critical path.
        root.visible=true
        turn.visible=span<145
        if(!mounted&&span<145)load()?.catch(e=>console.error(e))
        glassMat.opacity=day===2?.17:.25
      }
      if(asset){
        choose()
        if(span<18)miniature()
        if(mini){
          mini.visible=span<16
          if(mini.visible&&typeof cam!=='undefined'&&cam?.isOrthographicCamera){
            v.set(310.411,1,-56.45).project(cam)
            const margin=3/span
            mini.visible=Math.abs(v.y)<1+margin&&Math.abs(v.x)<1+margin*Math.max(1,innerHeight/innerWidth)
          }
        }
      }
    }
    return {frame,ready:load,root,turn,glass,solid,detail,lid,get lod(){return chosen},get angle(){return turn.rotation.y},get loaded(){return !!asset}}
  }
  let out=null,upperPatch=null
  function exterior(C,D){
    out=build(C,D)
    if(C.scene.parent){
      // Higher plans keep the R19.8 stone backing at the old ground-floor opening.
      const {rim}=boundary(),fill=batch()
      for(let k=1;k<rim.length;k++)fill.wall(rim[k-1],rim[k],2.47,4.94,.065,'#E4DACB')
      upperPatch=fill.flush(C.scene.parent,'B13 · sealed high-section sill',new T.MeshLambertMaterial({vertexColors:true}))
      upperPatch.visible=false
    }
  }
  function menu(k){if(upperPatch)upperPatch.visible=!!k&&k!=='1F'}
  function street(t,size,day){out?.frame(t,size,day,false,0,true)}
  function attach(C){C.showroom199=build(C,null)}
  return {attach,ready:()=>out?.ready(),exterior,menu,street,cars,boundary,get outside(){return out}}
  // Extracted from 18.1 at build time rather than forking the current paint shader.
  /*@REVUELTO_KIT199@*/
})(THREE)

