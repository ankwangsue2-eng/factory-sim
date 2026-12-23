// AN's Lambo 5 · 2026.12.16 · showroom-only build (no UI or remote calls)
;(function(){const globalThis={};
// AN’S Lambo 5 · Revuelto E-14. See CREDITS.md for source and changes.
// Independent Three.js r147 controller based on A19’s R17/R18 routines.
// +Y up, +Z forward, +X driver. All dimensions in metres. No external requests.
;(function(scope){
'use strict'
function makeSafety17(T,vehicles,obstacles=[]) {
  const state=new WeakMap(), boxes=new WeakMap(), GAP=.008
  const get=v=>{
    let s=state.get(v)
    if(!s) state.set(v,s={angles:{'1':0,'-1':0},boarding:false,reserved:[]})
    return s
  }
  const spec=v=>v.spec||v, node=v=>v.root||v.node
  const pose=v=>{
    const n=node(v),s=spec(v)
    return {x:n.position.x,z:n.position.z,yaw:n.rotation.y,
      width:s.width??(v.radius*2),length:s.length??(v.L*2)}
  }
  // Three.js rotation.y transforms (x,z) into (cos*x+sin*z,cos*z-sin*x).
  function box(b) {
    const {x,z,width,length,yaw=0}=b,a=width*.5,h=length*.5
    if(!(a>0&&h>0&&Number.isFinite(x+z+yaw+a+h))) throw Error('R17 invalid obstacle')
    const c=Math.cos(yaw),s=Math.sin(yaw),out=[]
    for(const [i,j] of [[-a,-h],[a,-h],[a,h],[-a,h]])out.push([x+c*i+s*j,z+c*j-s*i])
    return out
  }
  function convex(points) {
    const p=points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]),q=[]
    function add(c,min) {
      while(q.length>=min+2){
        const a=q[q.length-2],b=q[q.length-1]
        if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>1e-12)break
        q.pop()
      }
      q.push(c)
    }
    for(const a of p)add(a,0)
    const j=q.length-1
    for(let i=p.length-2;i>=0;i--)add(p[i],j)
    q.pop()
    return q
  }
  // Two convex polygons intersect unless an edge normal separates them.
  // The small distance band covers anti-aliased mesh edges and quantization.
  function separated(p,q,gap) {
    for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length],u=b[1]-a[1],v=a[0]-b[0]
      if(!u&&!v)continue
      let l=Infinity,r=-Infinity,l2=Infinity,r2=-Infinity
      for(const t of p){const x=u*t[0]+v*t[1];if(x<l)l=x;if(x>r)r=x}
      for(const t of q){const x=u*t[0]+v*t[1];if(x<l2)l2=x;if(x>r2)r2=x}
      const d=Math.max(l-r2,l2-r)
      if(d>0&&d*d>gap*gap*(u*u+v*v))return true
    }
    return false
  }
  function near(v,x,z,r) {
    const out=[]
    function nearby(b) {
      const d=Math.hypot(b.width,b.length)*.5+r+GAP
      if(!Number.isFinite(d+b.x+b.z))throw Error('R17 invalid collision envelope')
      return (b.x-x)**2+(b.z-z)**2<=d*d
    }
    const env=typeof obstacles==='function'?obstacles():obstacles
    for(const b of env) {
      if(!nearby(b))continue
      let e=boxes.get(b)
      if(!e||e.x!==b.x||e.z!==b.z||e.yaw!==b.yaw||e.width!==b.width||e.length!==b.length) {
        e={x:b.x,z:b.z,width:b.width,length:b.length,yaw:b.yaw,p:box(b),pad:0}
        boxes.set(b,e)
      }
      out.push(e)
    }
    for(const u of vehicles)if(u!==v&&node(u)){
      const b=pose(u),s=get(u)
      if(nearby(b))out.push({p:box(b),pad:0})
      if(s.reserved.length)out.push(...s.reserved)
      for(const side of [-1,1]) if(s.angles[side]>0) {
        const d=leaf(u,side)
        if(d)out.push({p:d.at(s.angles[side]),pad:0})
      }
    }
    return out
  }
  function hits(p,pad,env) {
    for(const e of env){
      const d=pad+e.pad+GAP
      if(!separated(e.p,p,d)&&!separated(p,e.p,d))return true
    }
    return false
  }
  function leaf(v,side) {
    if(side!==1&&side!==-1)return null
    const s=spec(v),b=pose(v),hinge=s.hinge
    if(!hinge||hinge.length!==3||!hinge.every(Number.isFinite))return null
    const [hx,hy,hz]=hinge,co=Math.cos(b.yaw),si=Math.sin(b.yaw)
    const x=b.x+co*side*hx+si*hz,z=b.z+co*hz-si*side*hx
    const axis=s.axis||[0,-1,0],norm=Math.hypot(...axis)
    if(!norm)return null
    const [ax,ay,az]=axis.map(f=>f/norm)
    if((ax||az)&&!s.hull3?.length)return null
    // Mirror in vehicle X *after* rotation. The two sides have opposite yaw.
    // For an inclined hinge use actual XYZ points and Rodrigues' rotation.
    const hull=s.hull3||s.hull
    if(!hull||hull.length<3)return null
    let radius=0
    const rows=hull.map(p=>{
      const i=p[0]-hx,j=p.length===3?p[1]-hy:0,k=p[p.length-1]-hz
      const dot=i*ax+j*ay+k*az
      radius=Math.max(radius,Math.hypot(i,j,k))
      return [i,k,ay*k-az*j,ax*j-ay*i,ax*dot,az*dot]
    })
    if(!Number.isFinite(radius)||radius<=0)return null
    const at=angle=>{
      const c=Math.cos(angle),t=Math.sin(angle)
      return convex(rows.map(a=>{
        const u=side*(a[0]*c+a[2]*t+a[4]*(1-c))
        const w=a[1]*c+a[3]*t+a[5]*(1-c)
        return [x+co*u+si*w,z+co*w-si*u]
      }))
    }
    return {x,z,radius,at}
  }
  // Endpoints alone are insufficient: a rotating tip can strike another
  // car halfway around its arc. The furthest deviation of a circular arc
  // from its chord is R*(1-cos(delta/2)). Convexify endpoints, expand by
  // this distance, subdivide only ambiguous intervals, then stop before
  // contact. For translation plus yaw the linear component cancels.
  function sweep(at,a,b,r,arc,env,save) {
    function step(u,w,left,right) {
      const angle=Math.abs((w-u)*arc)
      const p=convex(left.concat(right)),pad=r*(1-Math.cos(angle*.5))
      const blocked=hits(p,pad,env)
      if(!blocked&&(!save||angle<.09)){
        if(save)save.push({p,pad})
        return w
      }
      if(Math.abs(u-w)<.00005)return u
      const m=(u+w)*.5,middle=at(m)
      const first=step(u,m,left,middle)
      return first===m?step(m,w,middle,right):first
    }
    return step(a,b,at(a),at(b))
  }
  function attempt(v,side,target,save) {
    const s=get(v),from=s.angles[side]??0
    if(!Number.isFinite(target)||!Number.isFinite(from))return from
    const d=leaf(v,side)
    if(!d)return from
    const max=spec(v).maxAngle??Math.PI
    if(!Number.isFinite(max)||max<=0)return from
    const end=Math.min(Math.PI,max,Math.max(0,target))
    if(from===end&&!save)return from
    const env=near(v,d.x,d.z,d.radius)
    return sweep(d.at,save?0:from,end,d.radius,1,env,save)
  }
  function door(v,side,targetRadians) {
    if(side!==1&&side!==-1)return 0
    const s=get(v),a=attempt(v,side,targetRadians)
    s.angles[side]=a
    return a
  }
  function canOpen(v,side,targetRadians) {
    return (side===1||side===-1)&&Number.isFinite(targetRadians)&&targetRadians>=0&&
      attempt(v,side,targetRadians)===targetRadians
  }
  function setBoarding(v,on,side=spec(v).side??1,targetRadians) {
    const s=get(v),reserved=[]
    if(on&&targetRadians!==undefined) {
      if(!Number.isFinite(targetRadians)||targetRadians<=0||
        attempt(v,side,targetRadians,reserved)!==targetRadians||!reserved.length)return false
    }
    s.boarding=!!on;s.reserved=reserved
    return true
  }
  function canDrive(v) {
    const s=get(v)
    return !s.boarding&&!s.angles[1]&&!s.angles[-1]
  }
  function canMove(v,x,z,yaw=node(v).rotation.y) {
    if(!canDrive(v)||![x,z,yaw].every(Number.isFinite))return false
    const p=pose(v),r=Math.hypot(p.width,p.length)*.5
    const dx=x-p.x,dz=z-p.z,da=Math.atan2(Math.sin(yaw-p.yaw),Math.cos(yaw-p.yaw))
    if(!Number.isFinite(r)||r<=0)return false
    const env=near(v,p.x+dx*.5,p.z+dz*.5,r+Math.hypot(dx,dz)*.5)
    if(!env.length)return true
    const at=t=>box({...p,x:p.x+dx*t,z:p.z+dz*t,yaw:p.yaw+da*t})
    return sweep(at,0,1,r,da,env)===1
  }
  function move(v,x,z,yaw=node(v).rotation.y) {
    if(!canMove(v,x,z,yaw))return false
    const n=node(v)
    n.position.x=x;n.position.z=z;n.rotation.y=yaw;n.updateMatrix()
    return true
  }
  function inspect(v) {
    const s=get(v)
    return {angles:{...s.angles},boarding:s.boarding,reserved:!!s.reserved.length,canDrive:canDrive(v)}
  }
  return {door,canOpen,canDrive,canMove,move,setBoarding,angle:(v,side)=>get(v).angles[side]??0,inspect}
}

/*
 * R17 driver, metres in the car frame (+Y up, +Z ahead). The caller owns the
 * clock, the actual door rotation and all interlocks. Reverse t to get out.
 * pose(t,side,doorRadians,steeringWheelRadians=0) returns the actor root.
 * seat, wheel, hinge, handle, pull use unsigned X; side is -1 or +1.
 * seat is the hip joint centre, NOT the bottom of the cushion.
 * Optional handleAt(side,radians) and pullAt(side,radians) return a signed
 * local point for compound door hinges. No car geometry is added here.
 */
function makeDriver17(T,carRoot,spec){
 const {abs,min,max,cos,sin,sqrt,PI,pow}=Math
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clip=(x,l=0,h=1)=>max(l,min(h,x))
 const lerp=(a,b,t)=>a+(b-a)*t,turn=2*PI
 const root=new T.Group();root.name='R17 valet driver';carRoot.add(root)
 const b={},bones=[],p=[],idx=[],col=[],ji=[],jw=[],palette=new Map()
 const suit=spec.jacketColor??0x253551,lapel=0x394e70,edge=0x1b2b42,white=0xfff8ec,
       gold=0xd2a259,tie=0x903443,shirt=0xe1e8ec,cloth=0x343844,fold=0x232734,
       hair=0x241c20,strand=0x3b2a26,skin=0xe7ad87,shade=0xbf805f,shoe=0x452c25
 let part
 function bone(name){
   const a=b[name]=new T.Bone();a.name=name
   part=bones.length;bones.push(a)
 }
 function vertex(x,y,z,c){
   if(!palette.has(c))palette.set(c,new T.Color(c).convertSRGBToLinear().multiplyScalar(1.22).toArray())
   const k=p.length/3
   p.push(x,y,z);col.push(...palette.get(c));ji.push(part,0,0,0);jw.push(1,0,0,0)
   return k
 }
 function join(rows,cap=true){
   const A=rows[0],B=rows[rows.length-1],n=A.length
   for(let j=1;j<rows.length;j++){
     const a=rows[j-1],d=rows[j]
     for(let k=0;k<n;k++){
       const m=(k+1)%n
       idx.push(a[k],a[m],d[m],a[k],d[m],d[k])
     }
   }
   if(cap)for(let j=1;j<n-1;j++)idx.push(A[0],A[j+1],A[j],B[0],B[j],B[j+1])
 }
 // Rows from the bottom up: y, half-width, half-depth, z, x, colour, roundness.
 function loft(rows,c,n=10){
   join(rows.map(([y,w,d,z=0,x=0,t=c,e=1])=>Array.from({length:n},(_,i)=>{
      const a=i*turn/n,u=sin(a),v=cos(a),warp=s=>Math.sign(s)*pow(abs(s),e)
      return vertex(x+w*warp(u),y,z+d*warp(v),t)
   })))
 }
 function oval(x,y,z,w,h,d,c,n=8,s=4){
   const r=[]
   for(let j=0;j<=s;j++){
     const a=PI*(.04+.92*j/s)
     r.push([y-h*cos(a),w*sin(a),d*sin(a),z,x])
   }
   loft(r,c,n)
 }
 function poly(c,...points){
   const k=points.map(a=>vertex(...a,c))
   for(let j=1;j<k.length-1;j++)idx.push(k[0],k[j],k[j+1])
 }
 // A taperable bent tube in the current bone's local coordinates.
 function trim(c,r,points,n=5){
   const a=points.map(q=>V(...q)),axis=a[a.length-1].clone().sub(a[0]).normalize()
   const u=abs(axis.x)<.85?V(1,0,0):V(0,0,1),v=u.clone().cross(axis).normalize()
   u.copy(axis).cross(v)
   join(a.map((o,j)=>Array.from({length:n},(_,i)=>{
     const k=turn*i/n,w=(points[j][3]??r),g=o.clone().addScaledVector(u,sin(k)*w).addScaledVector(v,cos(k)*w)
     return vertex(g.x,g.y,g.z,c)
   })))
 }
 // Valet jacket. Tailored fronts stay short enough to clear the bucket seat.
 bone('coat')
 const hemStart=p.length/3
 loft([[-.053,.192,.152,0,0,edge,.64],[-.038,.192,.152,0,0,suit,.64],
   [.019,.183,.131,0,0,suit,.72],[.134,.141,.109],[.227,.159,.112,.009],
   [.316,.182,.119,.01],[.367,.199,.111,.009],[.392,.193,.102,.005],
   [.415,.152,.09,.005],[.445,.073,.075]],suit,16)
 loft([[.405,.063,.059,.006],[.448,.052,.053,.014],[.536,.047,.053,.026]],shade)
 loft([[.408,.086,.079,.012],[.427,.077,.072,.014],[.459,.066,.067,.015]],white,12)
 poly(shirt,[-.075,.417,.106],[-.05,.322,.138],[.05,.322,.138],[.075,.417,.106],[0,.436,.11])
 poly(shirt,[-.05,.322,.138],[0,.196,.134],[.05,.322,.138])
 poly(tie,[0,.413,.132],[-.023,.248,.151],[0,.219,.147],[.023,.248,.151])
 loft([[.378,.011,.008,.135],[.402,.019,.011,.133],[.413,.015,.009,.13]],tie,6)
 trim(gold,.003,[[-.016,.288,.154],[.016,.29,.154]])
 for(const s of [-1,1]){
   poly(white,[s*.001,.41,.14],[s*.036,.37,.143],[s*.072,.417,.108],[s*.037,.436,.094])
   poly(lapel,[s*.07,.441,.089],[s*.138,.376,.098],[s*.107,.365,.118],[s*.041,.324,.143],[s*.059,.385,.132])
   poly(lapel,[s*.074,.366,.132],[s*.138,.338,.114],[s*.005,.173,.129],[s*.039,.323,.146])
   trim(edge,.002,[[s*.135,.335,.11],[s*.065,.252,.118],[s*.014,.181,.122]])
   trim(edge,.005,[[s*.068,.087,.12],[s*.112,.096,.101],[s*.145,.105,.055]])
 }
 poly(white,[.074,.303,.135],[.093,.32,.127],[.105,.309,.125],[.13,.32,.112],[.13,.309,.111])
 trim(edge,.004,[[.069,.302,.134],[.109,.303,.124],[.138,.308,.104]])
 for(const [y,z] of [[.156,.113],[.079,.122],[.005,.141]])oval(.006,y,z,.0085,.009,.004,gold,7,3)
 // Pelvic hem follows the hips, with a gradual weight transition to the
 // folding jacket so the short tail cannot lift away from the waistband.
 bone('pelvis')
 for(let i=hemStart;i<p.length/3;i++){
   const blend=clip((.169-p[3*i+1])/.167)
   if(blend>0){
     ji[4*i+1]=part;jw[4*i]=1-blend;jw[4*i+1]=blend
   }
 }
 // Head is separately aimable. Continuous jaw, cheek and brow contours.
 bone('face')
 loft([[-.115,.038,.04,.037,0,shade],[-.104,.057,.071,.022],[-.079,.074,.09,.009],
   [-.052,.083,.099,.003],[-.017,.089,.098,.004],[.01,.087,.091,.002],
   [.033,.086,.101,.002],[.073,.081,.093],[.102,.067,.073],[.118,.035,.052]],skin,16)
 for(const s of [-1,1]){
   oval(.086*s,-.016,-.003,.018,.034,.022,skin,7)
   oval(.095*s,-.013,.001,.009,.02,.014,shade,6,3)
   const X=.035*s
   oval(X,-.003,.088,.019,.006,.005,0xffe9d0,8,3)
   oval(X,-.002,.093,.006,.005,.003,0x36231f,7,3)
   oval(X-.002,0,.096,.0019,.0019,.0007,white,5,3)
   trim(hair,.0025,[[.016*s,-.002,.096,.0013],[.031*s,.003,.097],[.045*s,.003,.091],[.055*s,.001,.084,.0012]])
   trim(strand,.0045,[[.016*s,.016,.105,.0025],[.037*s,.019,.099],[.049*s,.02,.094],[.062*s,.014,.082,.0016]])
   trim(shade,.0016,[[.009*s,-.036,.107],[.013*s,-.033,.108],[.012*s,-.031,.108]])
 }
 loft([[-.039,.008,.01,.101,0,shade],[-.032,.014,.016,.105],[-.019,.009,.011,.105],[.018,.007,.01,.095]],skin,8)
 trim(0xa35a4c,.0023,[[-.023,-.061,.101,.001],[-.011,-.062,.103],[0,-.061,.104],[.012,-.062,.103],[.024,-.059,.1,.001]])
 // Sculpted cap with a swept fringe. Hairline falls behind both ears.
 const cap=[]
 for(const [t,r] of [[0,.859],[.16,.98],[.41,1.025],[.65,.96],[.83,.801],[.96,.52],[1,.13]]){
   const row=[]
   for(let k=0;k<18;k++){
     const a=k*turn/18,u=sin(a),v=cos(a),h=-.067+.139*pow((v+1)/2,1.1)-.011*u
     row.push(vertex(.098*r*u+.01*t,lerp(h,.151,t),-.006+.115*r*v-.005*t,hair))
   }
   cap.push(row)
 }
 join(cap)
 for(const s of [-1,1])trim(hair,.012,[[s*.084,-.019,.031,.006],[s*.087,.039,.042],[s*.072,.085,.064,.021]],7)
 for(let j=0;j<6;j++){
   const h=j*.009,z=-j*.007
   trim(j%2?hair:0x312321,.016,[[-.067,.074+h,.062+z,.006],[-.029,.092+h,.099+z,.023],
   [.02,.084+h,.108+z,.02],[.059,.072+h,.092+z,.016],[.087,.038+h,.052+z,.004]],7)
 }
 trim(strand,.0035,[[-.026,.108,.121],[.007,.098,.126],[.042,.088,.116],[.071,.072,.097,.001]])
 for(const s of [-1,1]){
   bone('sleeve'+s)
   loft([[-.329,.044,.045],[-.303,.056,.053],[-.26,.057,.056],[-.158,.065,.063],[-.052,.063,.073],
         [.005,.059,.066],[.044,.042,.051],[.055,.021,.025]],suit)
   bone('arm'+s)
   loft([[-.292,.043,.043,0,0,edge],[-.275,.045,.045],[-.204,.048,.053],[-.138,.054,.058],
         [-.096,.056,.056],[-.048,.058,.057],[-.028,.057,.057,0,0,edge],[.006,.05,.055],[.03,.037,.04],[.043,.027,.025]],suit)
   loft([[-.307,.037,.037],[-.29,.04,.041],[-.28,.041,.042]],white,9)
   loft([[-.262,.046,.047],[-.257,.046,.047]],gold,10)
   for(let j=0;j<3;j++)oval(s*.044,-.24+j*.018,-.013,.004,.006,.006,gold,5,3)
   if(s===1){
     loft([[-.288,.041,.042],[-.275,.041,.042]],shoe,9)
     oval(.04,-.282,0,.006,.018,.018,gold,8,3)
     oval(.046,-.282,0,.003,.014,.014,0xf4e4bd,8,3)
   }
   // Hand centre is the contact reference. Softly curled fingers wrap the grip.
   bone('hand'+s)
   loft([[-.024,.017,.03],[.004,.022,.038],[.043,.023,.03],[.085,.027,.029]],skin,8)
   for(let i=0;i<4;i++){
     const z=(i-1.5)*.016,h=.061-.006*(i===0?2:i===3?1:0)
     trim(skin,.0083,[[0,-.013,z],[0,-.037,z],[-s*.009,-h,z],[-s*.019,-h-.003,z,.005]],5)
   }
   trim(skin,.012,[[0,.035,.014],[-s*.016,.018,.034],[-s*.024,-.006,.034,.01],[-s*.025,-.017,.026,.008]],6)

   bone('thigh'+s)
   loft([[-.45,.058,.061],[-.414,.073,.071],[-.372,.071,.072],[-.301,.077,.078],
         [-.217,.082,.092],[-.094,.083,.088],[-.033,.084,.092],[.03,.08,.086],[.068,.059,.064]],cloth,11)
   bone('shin'+s)
   loft([[-.432,.058,.065,.008,0,fold],[-.407,.061,.068,.008],[-.38,.058,.063,.007],[-.35,.058,.062],
         [-.229,.065,.069,-.009],[-.154,.069,.074,-.009],[-.084,.064,.07],[-.037,.068,.069],
         [-.01,.07,.075],[.025,.065,.064],[.052,.041,.046]],cloth,11)
   bone('shoe'+s)
   loft([[-.079,.053,.133,.051,0,0x1d1920,.62],[-.065,.056,.135,.05,0,0x241d1f,.64],
         [-.059,.056,.135,.052,0,0x724a32,.62],[-.054,.055,.134,.05,0,shoe,.64],
         [-.023,.055,.122,.043,0,shoe,.77],[-.005,.049,.095,.018],[.017,.048,.071,-.004],[.047,.042,.059,-.006]],shoe,12)
   for(let j=0;j<4;j++)trim(0x271e1f,.003,[[-.028,.009-j*.007,.056+j*.013],[0,.018-j*.009,.063+j*.014],[.028,.011-j*.008,.057+j*.013]],4)
 }
 const geo=new T.BufferGeometry()
 function att(n,a,k){geo.setAttribute(n,new T.Float32BufferAttribute(a,k))}
 att('position',p,3);att('color',col,3);att('skinWeight',jw,4)
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ji,4));geo.setIndex(idx);geo.computeVertexNormals()
 const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x070707,shininess:17})
 const mesh=new T.SkinnedMesh(geo,m),rig=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()))
 mesh.name='R17 | driver';mesh.add(...bones);mesh.bind(rig,new T.Matrix4())
 mesh.frustumCulled=false;root.add(mesh)
 const shadowG=new T.BufferGeometry(),sv=new Float32Array(36),uv=[],sf=[],al=new Float32Array(12)
 for(let i=0;i<12;i+=4){uv.push(-1,-1,-1,1,1,1,1,-1);sf.push(i,i+1,i+2,i,i+2,i+3)}
 shadowG.setAttribute('position',new T.BufferAttribute(sv,3).setUsage(T.DynamicDrawUsage))
 shadowG.setAttribute('opacity',new T.BufferAttribute(al,1).setUsage(T.DynamicDrawUsage))
 shadowG.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shadowG.setIndex(sf)
 const shadeMat=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'attribute float opacity;varying vec3 contact17;void main(){contact17=vec3(uv,opacity);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 contact17;void main(){float q=dot(contact17.xy,contact17.xy);gl_FragColor=vec4(.035,.05,.076,contact17.z*max(0.,exp(-4.*q)-.018));}'})
 const shadows=new T.Mesh(shadowG,shadeMat);shadows.frustumCulled=false;shadows.name='R17 | contacts';root.add(shadows)
 function contact(i,x,z,w,d,yaw,a){
   const c=cos(yaw),s=sin(yaw)
   for(let j=0;j<4;j++){
     const u=j>1?w:-w,v=(j===1||j===2)?d:-d,k=i*4+j
     sv[k*3]=x+u*c+v*s;sv[k*3+1]=.029;sv[k*3+2]=z+v*c-u*s;al[k]=a
   }
 }
 const sidePoint=(a,s)=>V(abs(a[0])*s,a[1],a[2]),up=V(0,1,0)
 const h=spec.handle,seat=spec.seat,wheel=spec.wheel
 const radius=spec.wheelRadius??.167
 const steeringAxis=V(...(spec.steerAxis??[0,-.29,.957])).normalize()
 const width=spec.width??(max(abs(h[0]),abs(spec.hinge[0]))*2+.12)
 const metrics=root.userData.driver17={triangles:idx.length/3+6,draws:2,reach:0,hip:[],hands:[[],[]],feet:[[],[]]}
 function carriedPoint(sign,angle,local){
   const ax=sidePoint(spec.hinge,sign),pt=sidePoint(local,sign)
   const axis=spec.axis?V(...spec.axis):V(0,-1,0)
   // Under X reflection the rotation axis is an axial vector.
   axis.y*=sign;axis.z*=sign
   return pt.sub(ax).applyAxisAngle(axis.normalize(),angle).add(ax)
 }
 const rear=(spec.hull3||spec.hull||[]).reduce((z,p)=>min(z,p[p.length-1]),Infinity)
 function doorPoint(sign,angle,inside){
   const fn=inside?spec.pullAt:spec.handleAt
   if(fn){
     const a=fn(sign,angle)
     if(a)return a.isVector3?a.clone():V(...a)
   }
   return carriedPoint(sign,angle,inside&&spec.pull?spec.pull:h)
 }
 function align(obj,a,z,len){
   obj.position.copy(a)
   const axis=a.clone().sub(z),length=axis.length()
   obj.scale.y=length/len;obj.quaternion.setFromUnitVectors(up,axis.normalize())
 }
 // A shared two-link IK solver. The guide vector chooses the knee/elbow side.
 function link(a,z,pole,r){
   const ax=z.clone().sub(a),d=ax.length();ax.normalize()
   pole.addScaledVector(ax,-pole.dot(ax))
   if(pole.lengthSq()<1e-8)pole.set(.0001,0,.0001)
   return a.clone().lerp(z,.5).addScaledVector(pole.normalize(),sqrt(max(.00003,r*r-d*d*.25)))
 }
 let previous=[]
 function pose(t,side=1,angle=0,steeringWheelRadians=0){
   side=side<0?-1:1;t=clip(t);angle=abs(angle)
   if(previous[0]===t&&previous[1]===side&&previous[2]===angle&&previous[3]===steeringWheelRadians)return root
   previous=[t,side,angle,steeringWheelRadians]
   const ease=(a,z)=>{const f=clip((t-a)/(z-a));return f*f*(3-2*f)}
   const walking=1-ease(.177,.259),phase=turn*t/.194
   const tall=spec.key==='urus'
   const lifted=abs(spec.axis?.[0]??0)>.34
   // Dihedral and scissor doors rise past shoulder height. Take a short
   // step backwards and release the handle as the gas spring takes over.
   const reach=(lifted||tall)?1-ease(.362,.426):1
   const retreat=(lifted||tall)?ease(.316,.391)*(1-ease(.468,.548)):0
   const grasp=ease(.20,.31)*(1-ease(.462,.545))
   const turnAway=clip(angle/.99)*grasp
   const swingOut=clip((angle-.39)/.73)*grasp
   const brace=ease(.46,.574)*(1-ease(.595,.755))
   const slide=ease(.535,.699),sit=ease(.47,.685-(spec.sitLead??0)),settle=ease(.614,.76)
   const close=(lifted?ease(.836,.896):ease(.678,.78))*(1-ease(.916,.996))
   const hand=doorPoint(side,angle,false),pull=doorPoint(side,angle,true)
   const walkX=max(abs(h[0])+.368,width*.5+.286),walkZ=h[2]-.22
   const endX=walkX+.035
   const sway=.015*sin(phase)*walking
   const hop=.016*abs(sin(phase))*walking
   const approach=clip(t/.242)
   const z=lerp(walkZ-1.02,walkZ,approach)-.043*ease(.318,.439)+.314*swingOut*(lifted||tall?0:1)-(tall ? .325 : .199)*retreat
   const squat=clip( .787-h[1],0,.23 )*.59
   const hip=V(side*lerp(walkX+sway+.097*swingOut+.096*retreat,abs(seat[0]),slide),
        lerp(.911+hop-(.049+squat)*grasp,seat[1],sit),
        lerp(z,seat[2],ease(.474,.695))-.155*brace)
   const yaw=-side*(1.148*grasp-1.147*turnAway+.281*brace-.21*close)+.054*cos(phase)*walking
   const room=(spec.roofY??(seat[1]+.795))-seat[1]
   const recline=-(spec.seatLean??clip(.232+(.78-room)*1.9,.207,.51))
   const torsoFit=clip((room-.176)/(.623*cos(recline)+.032*sin(-recline)),.866,.997)
   const clear=ease(.573,.636)*(1-ease(.671,.727))*clip((.528-wheel[2]+seat[2])*.98,0,.186)
   const pitch=.033*walking+(.394+.31*squat)*grasp+(tall ? -.206 : .167)*turnAway+.811*brace+recline*settle-clear
   const coat=b.coat
   coat.position.copy(hip);coat.rotation.set(pitch,yaw,side*(.089*grasp-.26*turnAway+.202*brace-.133*close),'YXZ')
   coat.scale.y=lerp(1,torsoFit,sit)-(spec.doorDrop??0)*ease(.555,.60)*(1-ease(.719,.77))
   b.pelvis.position.copy(hip)
   b.pelvis.rotation.set(pitch*.21,yaw*.402,0,'YXZ')
   const bodyPoint=(x,y,z)=>V(x,y*coat.scale.y,z).applyQuaternion(coat.quaternion).add(hip)
   const head=b.face
   const tuck=(spec.railDrop??0)*ease(.631,.688)*(1-ease(.711,.756))
   const neck=bodyPoint(0,.624-tuck,.032)
   const gap=max(0,neck.y+.175-(spec.roofY??(seat[1]+.795)))
   const duck=clip((width*.5+.035-abs(neck.x))/.20)*gap
   if(duck>0){
     const bend=min(.128,duck)
     coat.scale.y*=1-.8*bend
     neck.copy(bodyPoint(0,.624-.62*bend-tuck,.032+.039*brace))
   }
   head.position.copy(neck)
   head.rotation.set(.058*walking+.303*grasp+.41*brace+.051*settle,yaw+side*(-.034*grasp+.63*swingOut-.125*brace+.531*close),side*.047*brace,'YXZ')
   metrics.hip=hip.toArray();metrics.reach=0
   contact(2,hip.x-.05,hip.z,.469,.528,0,.39*(1-slide))
   for(const s of [-1,1]){
     const inner=s===-side,j=s<0?0:1
     const crossed=inner?ease(.487,.681):ease(.594,.765)
     const sweep=sin(PI*crossed)
     const stance=inner?ease(.271,.341):ease(.35,.467)
     // Contact points are constant through each support phase.
     const stepA=inner?ease(0,.101):ease(.099,.199),stepB=inner?ease(.193,.25):0
     const stepZ=walkZ-1.02+(inner?-.105:.146)+(inner?.706:.797)*stepA+.531*stepB-.043*stance
     const foot=V(side*lerp(walkX,endX,stance)+s*.102,.091,stepZ)
     const rotate=inner?0:stance
     // Keep the outside foot planted until the inner arm and the seat take
     // the load. Outside heel lifts only once the body is supported.
     const follow=inner?0:ease(.595,.68)
     foot.z=lerp(foot.z,min(walkZ+.238,seat[2]-.282),rotate)+.177*follow
     foot.x-=side*(.041*rotate+.138*follow)
     const lift=sin(PI*stepA)+.78*sin(PI*stepB)+.64*sin(PI*stance)+.36*sin(PI*follow)
     foot.z-=(tall ? .221 : .135)*retreat;foot.x+=side*.061*retreat;foot.y+=.091*lift
     const heelY=spec.ankleY??clip(seat[1]-.112,.312,.32)
     foot.lerp(V(side*abs(seat[0])+s*.117,heelY,seat[2]+(inner?.678:.642)),crossed)
     foot.y+=sweep*max(.26,(spec.sillY??.349)+.024)
     foot.z+=sweep*(inner?.002:.079)
     const joint=hip.clone().add(V(s*.091,0,0))
     const pole=V(s*(.03+.13*settle)+side*((inner?.42:.18)*sweep-.4*grasp+.33*turnAway),.28*slide+(inner?.19:.929)*sweep,1)
     const knee=link(joint,foot,pole,.432)
     align(b['thigh'+s],joint,knee,.432);align(b['shin'+s],knee,foot,.425)
     const boot=b['shoe'+s],toe=side*(-.615*grasp+.47*turnAway-.483*sweep-.113*brace)+s*.074
     boot.position.copy(foot);boot.rotation.set(.21*lift-.42*sweep-.24*crossed,toe,0,'YXZ')
     metrics.feet[j]=foot.toArray()
     contact(j,foot.x+.042*sin(toe),foot.z+.042*cos(toe),.145,.304,toe,.811*(1-crossed)*clip(1-lift-.9*sweep))
     // The outer arm opens and closes the door. The inner arm reaches
     // the steering wheel first and supports the weight shift into the seat.
     const shoulder=bodyPoint(.166*s,.361,.003)
     const swing=-s*side*.511*cos(phase)*walking
     const grip=V(hip.x+s*.242,shoulder.y-.61*cos(swing),hip.z+.063+.55*sin(swing))
     // During a large turn feed the rim through the fingers rather than crossing both wrists.
     const wheelOffset=V(s*.94,.34*steeringAxis.z,-.34*steeringAxis.y)
     wheelOffset.normalize().multiplyScalar(radius).applyAxisAngle(steeringAxis,clip(steeringWheelRadians,-.67,.67))
     const rim=sidePoint(wheel,side).add(wheelOffset)
     if(inner){
       grip.lerp(shoulder.clone().add(V(-side*.105,-.562,-.04)),grasp)
       grip.lerp(rim,ease(.463,.636))
       const support=sin(PI*ease(.463,.636))
       grip.y+=.231*support;grip.z+=.086*support
     }else{
       grip.lerp(hip.clone().add(V(side*.229,.18,.407)),ease(.419,.551))
       grip.lerp(hand,grasp*reach)
       // Let go and take the wrist behind the actual trailing edge of the
       // opening door before reaching across its inside face.
       const wrap=lifted?0:ease(.463,.509)*(1-ease(.556,.616))
       if(wrap>0){
         const z=Number.isFinite(rear)?rear-.105:h[2]-.387
         const release=carriedPoint(side,angle,[abs(h[0])+.046-.327*ease(.502,.546),h[1]+.076,z])
         release.y-=.118*clip((.91-angle)/.468)
         grip.lerp(release,wrap)
       }
       grip.lerp(rim,ease(.546,.709))
       grip.lerp(pull,close)
     }
     const to=grip.clone().sub(shoulder),length=to.length()
     if(length>.687)grip.copy(shoulder).addScaledVector(to,.687/length)
     if(!inner&&grasp*reach>.999)metrics.reach=hand.distanceTo(grip)
     const elbow=link(shoulder,grip,V(s*(.59+.6*grasp-.774*brace),-.49-1.48*settle,-1-.25*grasp-.534*brace),.334)
     const wrist=grip.clone().lerp(elbow,.187)
     align(b['sleeve'+s],shoulder,elbow,.3)
     align(b['arm'+s],elbow,wrist,.296)
     const palm=b['hand'+s]
     palm.position.copy(grip)
     palm.quaternion.setFromUnitVectors(up,wrist.clone().sub(grip).normalize())
     metrics.hands[j]=grip.toArray()
   }
   shadows.visible=t<.766;metrics.draws=shadows.visible?2:1
   if(shadows.visible)for(const a of ['position','opacity'])shadowG.attributes[a].needsUpdate=true
   return root
 }
 function dispose(){
   root.removeFromParent();rig.dispose();geo.dispose();m.dispose();shadowG.dispose();shadeMat.dispose()
 }
 pose(0,1,0)
 return {root,pose,dispose}
}


// R17 rig. Local coordinates in m. Left is +X, forward is +Z. Angular input in radians.
function rig17(T,c,guard,wake=()=>{},moved=()=>{}){
 const s=c.spec, uniforms=c.mat[0].uniforms, parts=uniforms.joints17.value
 const V=(...p)=>new T.Vector3(...p),M=()=>new T.Matrix4()
 const driverSide=s.side||1
 let clearance=s.maxAngle,blink=0,driver=null,travel=0,steer=0,rim=0,progress=null,paint=0
 const caps={doors:!s.noOpen,boarding:false,steeringWheel:!!s.parts[7],
   indicators:!!(s.lights[4]&&s.lights[5]),reverse:!!s.lights[6],
   headlights:!!s.lights[1],tail:!!(s.lights[7]||s.lights[2]),brake:!!(s.lights[3]||s.lights[7])}
 const lights={head:false,tail:false,brake:false,reverse:false,left:false,right:false,hazard:false}
 const clamp=(a,l,h)=>Math.max(l,Math.min(h,a)),signAxis=V(0,1,0),roll=V(1,0,0),rot=M(),off=M()
 const id=()=>M().identity()
 function pivot(k,p,axis,angle,spin){
  const m=parts[k];m.makeTranslation(p[0],p[1],p[2])
  if(angle)m.multiply(rot.makeRotationAxis(axis,angle))
  if(spin)m.multiply(rot.makeRotationAxis(roll,spin))
  m.multiply(off.makeTranslation(-p[0],-p[1],-p[2]))
 }
 function wheels(){
  const wb=c.front-c.rear
  s.wheels.forEach((w,i)=>{
   const angle=i>1?0:Math.atan2(wb*Math.sin(steer),wb*Math.cos(steer)-w[0]*Math.sin(steer))
   pivot(i+3,w,signAxis,angle,(travel/w[3])%(2*Math.PI))
   if(i<2)pivot(i+8,w,signAxis,angle,0)
  })
  if(caps.steeringWheel)pivot(7,s.wheel,V(...s.steerAxis||[0,0,1]).normalize(),rim,0)
  if(driver&&progress===1)driver.pose(progress,driverSide,0,rim)
 }
 function door(side,value,owned=false){
  if(!caps.doors||!Number.isFinite(value)||(side!==-1&&side!==1))return 0
  if(!owned&&guard.inspect(c).boarding)return guard.angle(c,side)
  const a=guard.door(c,side,clamp(value,0,s.maxAngle)),axis=V(...s.axis||[0,-1,0])
  axis.y*=side;axis.z*=side
  const p=s.hinge.slice();p[0]*=side
  pivot(side===1?1:2,p,axis.normalize(),a)
  wake(c);return a
 }
 function setPaint(i){
  if(typeof i==='string')i=c.colors.findIndex(x=>x[0]===i)
  if(!Number.isInteger(i)||!c.colors[i])return false
  paint=i;c.finish=c.colors[i][0];c.paint=parseInt(c.colors[i][1],16)
  uniforms.color17.value.set((c.paint>>16)/255,((c.paint>>8)&255)/255,(c.paint&255)/255)
  uniforms.flake17.value=/metallic|silver|arg[e]nt|borealis|eleos|solarbeam/i.test(c.finish)?1:.1
  wake(c);return true
 }
 function beat(t){
  const on=t%1<.49
  const v=uniforms.switch17.value
  v.set(+lights.head,+lights.tail,+lights.brake,+lights.reverse)
  uniforms.flash17.value.set(+(on&&(lights.hazard||lights.left)),+(on&&(lights.hazard||lights.right)))
 }
 function setLights(values={}){
  const refused=[]
  for(const key in values)if(Object.hasOwn(lights,key)){
   if(values[key]&&((key==='reverse'&&!caps.reverse)||(['left','right','hazard'].includes(key)&&!caps.indicators))){refused.push(key);continue}
   lights[key]=!!values[key]
  }
  beat(blink);wake(c);return refused
 }
 function setSteering(a){
  if(!Number.isFinite(a))return false
  steer=clamp(a,-.565,.565);rim=-steer*13.2
  wheels();wake(c);return true
 }
 function setDistance(d){
  if(!Number.isFinite(d)||!guard.canDrive(c))return false
  travel=d;wheels();wake(c);return true
 }
 function moveTo(x,z,yaw=c.node.rotation.y,distance){
  const old=c.node.position.clone(),a=c.node.rotation.y
  if(!guard.move(c,x,z,yaw))return false
  const dx=x-old.x,dz=z-old.z
  travel+=Number.isFinite(distance)?distance:Math.hypot(dx,dz)*(dx*Math.sin(a)+dz*Math.cos(a)<0?-1:1)
  wheels();moved(c,old);wake(c);return true
 }
 function setBoarding(t){
  if(!caps.boarding)return false
  // null removes the actor and releases a reserved sector.
  if(t===null){
   if(driver)driver.root.visible=false
   if(progress!==null)door(driverSide,0,true)
   guard.setBoarding(c,false);progress=null;wake(c);return true
  }
  if(!Number.isFinite(t)||t<0||t>1)return false
  if(t<1&&!guard.inspect(c).boarding){
   if(guard.angle(c,-driverSide)>0)return false
   clearance=s.maxAngle
   if(!guard.setBoarding(c,true,driverSide,clearance)){
    let low=0,high=s.maxAngle
    for(let i=0;i<9;i++){
     const mid=(low+high)/2
     if(guard.canOpen(c,driverSide,mid))low=mid;else high=mid
    }
    clearance=low-(s.bay==='E-15'?.004:.023)
    if(clearance<(s.axis?s.maxAngle*.91:s.bay==='E-15'?.77:.71)||!guard.setBoarding(c,true,driverSide,clearance))return false
   }
  }
  const step=(a,b)=>{let x=clamp((t-a)/(b-a),0,1);return x*x*(3-2*x)}
  const target=clearance*(step(.31,.47)-step(.76,.95))
  const a=door(driverSide,target,true)
  if(Math.abs(a-target)>.0001)return false
  if(!driver)driver=makeDriver17(T,c.node,s)
  driver.root.visible=true
  driver.pose(t,driverSide,a,rim);progress=t
  if(t===1)guard.setBoarding(c,false)
  wake(c);return true
 }
 function state(){return {bay:c.bay,paint,color:c.finish,travel,steer,steeringWheel:rim,lights:{...lights},...guard.inspect(c),progress,position:c.node.position.toArray(),yaw:c.node.rotation.y}}
 function dispose(){driver?.dispose();driver=null}
 function tick(t){blink=t;if(lights.left||lights.right||lights.hazard)beat(t)}
 return {bay:c.bay,capabilities:Object.freeze(caps),name:c.name,colors:c.colors.map(p=>p[0]),swatches:c.colors.map(p=>p[1]),side:driverSide,maxAngle:s.maxAngle,
   setPaint,setSteering,setDistance,setLights,moveTo,setBoarding,setSeated:on=>setBoarding(on?1:null),
   setDoorAngle:(side,radians)=>door(side,radians),setOpen:(side,fraction)=>door(side,fraction*s.maxAngle),
   canDrive:()=>guard.canDrive(c),canOpen:(side=1,a=s.maxAngle)=>caps.doors&&guard.canOpen(c,side,a),
   state,tick,dispose}
}



function makeRevueltoKit(T){
 const common={ceilingLight:{value:null},env:{value:null}}
 // One shared two-lobe light field, in linear light. R = broad room/bounce,
 // G = ceiling banks, B = soft box spill, A = warm/cool balance.
 function environment(){
  const W=256,H=128,buf=new Uint8Array(W*H*4),sat=x=>Math.min(1,Math.max(0,x))
  const band=(v,w,e)=>{const a=sat((w+e-Math.abs(v))/(2*e));return a*a*(3-2*a)}
  for(let i=0;i<W;i++){
   const az=(i+.5)*2*Math.PI/W-Math.PI,ca=Math.cos(az),sa=Math.sin(az)
   for(let j=0;j<H;j++){
    const h=2*(j+.5)/H-1,r=Math.sqrt(1-h*h),x=ca*r,z=sa*r
    const side=x*.92+z*.39,long=z*.92-x*.39
    // Long overhead softboxes interrupted by the shallow beams.
    const beam=.56+.44*band(long,.66,.18)
    const panel=band(h-.52-.22*side,.082,.064)*beam
    const top=band(h-.806+.153*long,.036,.034)*(.47+.22*side)
    const line=band(h-.235+.105*long,.021,.028)*band(side-.28,.51,.18)
    const bounce=band(h-.047-.023*side,.066,.053)*(.45+.55*band(long,.6,.18))
    const spill=band(h-.51-.21*side,.19,.16)*beam+.66*band(h-.82+.14*long,.11,.13)
    const lit=.046+.11*sat(h*3)+.065*sat(-h*3)+.22*bounce+.081*band(h+.24,.04,.06)
    const idx=4*(j*W+i)
    buf[idx]=255*sat(lit)
    buf[idx+1]=255*sat(.96*panel+top+.48*line+.21*bounce)
    buf[idx+2]=255*sat(.88*spill+.30*bounce)
    buf[idx+3]=255*sat(.5+.39*side+.09*h)
   }
  }
  const t=new T.DataTexture(buf,W,H)
  t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
  t.wrapS=T.RepeatWrapping;t.needsUpdate=true
  return t
 }
 const vs=`attribute vec4 finish15;
 attribute vec3 rig17;
 uniform mat4 joints17[10];
 varying vec3 role17;
 varying vec4 paint;
 varying vec3 pos,nrm;
 varying vec2 tex15;
 varying float scale181;
 void main(){
  mat4 joint=joints17[int(rig17.x+.5)];
  role17=vec3(rig17.xy,rig17.z/63.);
  vec4 p=modelMatrix*joint*vec4(position,1.);
  pos=p.xyz;nrm=mat3(modelMatrix)*mat3(joint)*normal;tex15=uv;
  float f=finish15.w;
  paint=vec4(finish15.rgb/255.,f<64.?f*.01:f-64.);
  // Continuous, independent of which mesh wins a detail slot.
  scale181=smoothstep(4.,28.,2./max(.001,abs(projectionMatrix[1][1])));
  gl_Position=projectionMatrix*viewMatrix*p;
 }`
 const fs=`uniform vec3 color17;
 uniform float flake17;
 uniform vec4 switch17;
 uniform vec2 flash17;
 varying vec3 role17;
 uniform sampler2D map15,env,ceilingLight;
 varying vec3 pos,nrm;
 varying vec2 tex15;
 varying float scale181;
 varying vec4 paint;
 void main(){
  vec3 n=normalize(nrm+1e-7);
  vec3 v=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):normalize(cameraPosition-pos);
  if(dot(v,n)<0.)n=-n;
  vec3 r=reflect(-v,n);
  float f=paint.a,alpha=1.;
  vec3 c=paint.rgb;
  if(abs(f-1.)<.001)c=color17;
  if(tex15.x>-.5){
   vec4 m=texture2D(map15,tex15);
   if(m.a<.33)discard;
   c*=m.rgb;
   if(abs(f-8.)<.01){
    c=color17*clamp(.79+1.29*m.r,.81,1.08);f=1.;
   }
  }
  vec3 albedo=pow(clamp(c,vec3(.012),vec3(1.)),vec3(2.2));
  float facing=clamp(dot(n,v),0.,1.);
  float edge=1.-facing,rim=edge*edge*edge*edge;
  float key=max(0.,dot(n,normalize(vec3(.56,.78,.5))));
  float fill=max(0.,dot(n,normalize(vec3(-.8,.5,-.55))));
  float floorOcclusion=.52+.48*smoothstep(.02,.56,pos.y);
  float contact=role17.z;
  float ao=.38+.62*contact;
  vec3 irradiance=vec3(.288,.31,.346)+vec3(.65,.608,.555)*key+.28*fill+.095*n.y;
  // Four practical 3300 K luminaires per podium. Orthographic rear views
  // use the same world-space directions as the floor light model.
  vec2 p199=pos.xz-vec2(300.,-53.6);
  vec2 d199=abs(p199)-vec2(1.50,.90);
  float pwr199=exp(-.49*dot(d199,d199));
  vec3 tint199=vec3(1.,.755,.51);
  vec3 base=albedo*(irradiance+tint199*(.09+.26*pwr199)*(.45+.55*max(n.y,0.)));
  // The live ceiling texture comes from the same B2 lighting rows as the
  // other parking vehicles. Both lobes use the same physical hit point.
  vec2 hit=pos.xz+r.xz*((3.98-pos.y)/max(.08,r.y));
  vec2 luv=(hit-vec2(242.5,-91.9))/vec2(132.3,162.9);
  // Filter existing mip chains. No extra lookup, render pass or cube map.
  bool coated=abs(f-1.)<.01||abs(f-3.)<.01||abs(f-13.)<.01;
  float softness=coated?1.45+.95*scale181:0.;
  float lamp=texture2D(ceilingLight,vec2(luv.x,1.-luv.y),softness).r*smoothstep(.13,.4,r.y);
  vec2 uvR=vec2(.5+atan(r.z,r.x)*.15915494,.5+.5*r.y);
  vec4 env18=texture2D(env,uvR,softness);
  if(coated)env18.g=mix(env18.g,.64*env18.b,.48+.26*scale181);
  vec3 hue=mix(vec3(.77,.884,1.),vec3(1.,.95,.858),env18.a);
  vec3 broad=hue*(env18.r+.58*env18.b+.33*lamp);
  vec3 sharp=hue*(.62*env18.r+1.92*env18.g+1.45*lamp+.36*env18.b);
  vec3 e=sharp*(.44+.56*contact);
  if(f<.5){
   base+=broad*max(.003,f*.20)+e*(f*.042);
  }
  else if(f<1.5){
   // Coloured base, metallic undercoat, then a neutral dielectric top coat.
   float top=clamp(n.y*.65+.44,0.,1.);
   float sheen=pow(max(0.,dot(r,normalize(vec3(-.44,.84,.44)))),8.);
   float coatWeight=mix(.52,.41,scale181);
   e*=coatWeight;
   broad*=coatWeight;
   vec3 tint=albedo*(.2+.66*key+.31*fill+.13*top);
   tint=mix(tint,albedo*(.115+.48*key+.19*fill+.21*top+.31*broad+.073*e),flake17);
   vec3 coat=e*(.068+.23*rim)+broad*(.037+.11*rim)+.013*rim*coatWeight;
   // The wide studio reflection is analytic, filtered with no added maps or extra passes.
   float sky=smoothstep(-.15,.125,r.y);
   float ribbon=smoothstep(.16,.35,r.y)*(1.-smoothstep(.42,.76,r.y));
   float apex=1.-smoothstep(.03,.23,abs(r.y-.67));
   vec3 specular=vec3(.91,.97,1.)*(.023*ribbon+.027*apex+.009*sky)*(.77+rim);
   base=tint*(.92+.135*sky-.22*rim)+coat*1.15+.065*sheen*coatWeight+specular;
   if(!gl_FrontFacing&&role17.x>.5&&role17.x<2.5)base=vec3(.024,.021,.020);
  }
  else if(f<2.5){
   base=albedo*(.08+.35*broad)+e*(.35+.36*albedo);
  }
  else if(f<3.5){
   base=vec3(.004,.011,.019)+(broad*.057+e*(.175+.36*rim))*mix(.59,.48,scale181);
   alpha=.325+.415*rim+.18*env18.g;
  }
  else if(f<4.5){
   base=albedo*(.12+.23*broad)+e*(.158+.25*rim);
   alpha=.155+.23*rim+.09*env18.g;
   // The factory red covers share a pass with clear optics. Red transmission
   // lets the small emitters remain visible behind the original lenses.
   if(c.r>c.g*2.){
    float glow=max(.42*switch17.y,switch17.z);
    base=albedo*(.51+2.37*glow)+e*.074+vec3(0.,.006,.003)*glow;
    alpha=.273+.156*rim+.28*glow;
   }
  }
  else if(f<5.5){base=albedo*(.74+.24*key)+e*.09;}
  else if(f<6.5){base=albedo*.24+vec3(.005,.013,.025)+e*(.1+.25*rim)+broad*.052;}
  else if(f<9.5){
   // Satin rubber. The tread stays diffuse, even along a grazing line.
   base=albedo*(.31+.76*key+.46*fill)+(.005+.024*rim)*broad;
  }
  else if(f<10.5){
   // Machined wheel face. Non-metal atlas recesses retain their source tint.
   base=albedo*(.18+.43*irradiance+.47*broad)+(.135+.15*c)*e+.225*broad*c;
  }
  else if(f<11.5){
   base=(.88*albedo+.14*c)*(.23+.49*irradiance+.31*broad)+.032*broad+.012*e;
  }
  else if(f<12.5){
   base=albedo*(.47+.69*key+.39*fill)+.083*e+.023*broad;
  }
  else if(f<13.5){
   base=albedo*irradiance+(broad*.044+e*(.027+.076*rim))*mix(.52,.41,scale181);
  }
  else if(f<14.5){
   base=albedo*(.25+.48*irradiance+.53*broad)+(.13*broad+.08*e)*c;
  }
  else if(f>15.5){
   // Gallardo front covers are separate factory pieces. Show the projector
   // scatter through the sloping glass when viewed from outside its beam.
   float glow=switch17.x*(.21+.79*facing*facing);
   base=albedo*(.12+.23*broad)+e*(.158+.25*rim)+vec3(.73,.9,1.)*glow;
   alpha=.155+.23*rim+.09*env18.g+.24*glow;
  }
  else{
   base=albedo*(.26+.29*key+.36*broad)+e*(.059+.13*albedo)+.014*rim;
  }
  if(f>14.5&&f<15.5&&c.r>.47&&c.r>2.5*c.g)base+=vec3(.145,.001,.0004);
  base*=ao*floorOcclusion;
  // Soft highlight shoulder. Unlit lenses keep the source light wells.
  vec3 hot=max(vec3(0.),base-.71);
  base=base-hot+hot/(1.+3.55*hot);
  float ch=role17.y;
  if(ch>.5){
   float power=0.;
   vec3 tint=vec3(1.);
   if(ch<1.5){tint=vec3(.76,.9,1.);power=switch17.x;}
   else if(ch<3.5||ch>6.5){
    tint=vec3(1.,.025,.008);
    power=ch<2.5?.38*switch17.y:ch<3.5?switch17.z:max(.38*switch17.y,switch17.z);
   }
   else if(ch<5.5){tint=vec3(1.,.24,.006);power=ch<4.5?flash17.x:flash17.y;}
   else {tint=vec3(.93,.97,1.);power=switch17.w;}
   if(power>.0){
    float emission=power*(.79+.45*facing+.16*env18.g);
    base=base*.25+tint*emission+.021*emission*emission;
    alpha=1.;
   }
  }
  vec2 spec199=abs(p199+r.xz*(3.38-pos.y)/max(.12,r.y))-vec2(1.5,.9);
  base+=tint199*exp(-3.72*dot(spec199,spec199))*smoothstep(.42,.95,r.y)*(coated?.105:.02);
  gl_FragColor=vec4(min(vec3(.993),base),alpha);
  #include <encodings_fragment>
 }`
 function decode(s){
   const b=atob(s),out=new Uint8Array(b.length)
   for(let i=0;i<out.length;i++)out[i]=b.charCodeAt(i)
   return out.buffer
 }
 // E-20 and E-23 reuse the same source meshes and UV atlases. Keep every
 // rig's materials, uniforms and joints independent when sharing buffers.
 const geometry18=new WeakMap(),atlas18=new WeakMap()
 function make(c,level){
   const lod=level===true?0:level===false?2:level
   const source=c.geo[lod]
   if(geometry18.has(source))return geometry18.get(source)
   const frontCover=null
   const meshes=source.map(q=>{
     let b=decode(q.data),n=q.n,g=new T.BufferGeometry()
     let src=new DataView(b),v=new Float32Array(n*3),no=new Float32Array(n*3),uv=new Float32Array(n*2),mix=new Uint8Array(n*4),rig=new Uint8Array(n*3)
     for(let i=0;i<n;i++){
       let j=i*16,m=c.mats[src.getUint8(j+9)]
       for(let a=0;a<3;a++){
         v[i*3+a]=src.getInt16(j+a*2,true)*.0001
         no[i*3+a]=src.getInt8(j+a+6)/127
         mix[i*4+a]=m[a]
       }
       // Material, owner and electrical channel are per source triangle.
       // R18 uses the low three bits on each Q16 UV for local visibility.
       const owner=src.getUint8(j+14),u=src.getUint16(j+10,true),t=src.getUint16(j+12,true)
       let finish=m===frontCover?16:m[3]
       // Shared 992 and AMG materials also occur on trim and hub emblems.
       if(finish===9&&owner===0)finish=.23
       if(finish===10&&(owner<3||owner>6))finish=14
       if(owner>=8&&m[5])finish=m[5]
       mix[i*4+3]=finish<.5?Math.round(finish*100):64+finish
       rig[i*3]=owner;rig[i*3+1]=src.getUint8(j+15)
       rig[i*3+2]=c.ao18?((u&7)*8+(t&7)):63
       uv[i*2]=m[4]?(c.ao18?u&65528:u)/65535:-1
       uv[i*2+1]=(c.ao18?t&65528:t)/65535
     }
     for(let [name,arr,size] of [['position',v,3],['normal',no,3],['uv',uv,2],['finish15',mix,4],['rig17',rig,3]])g.setAttribute(name,new T.BufferAttribute(arr,size))
     g.setIndex(new T.BufferAttribute(new Uint16Array(b,n*16),1));g.computeBoundingBox();g.computeBoundingSphere()
     return g
   })
   geometry18.set(source,meshes)
   return meshes
 }
 async function prepare(c){
   if(c.mat)return
   if(!common.env.value)common.env.value=environment()
   if(!common.ceilingLight.value){const a=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);a.needsUpdate=true;common.ceilingLight.value=a}
   let tex=atlas18.get(c.geo)||common.ceilingLight.value
   if(c.tex&&!atlas18.has(c.geo)){
    const im=new Image()
    await new Promise((ok,fail)=>{im.onload=ok;im.onerror=()=>fail(new Error('B2 texture '+c.bay));im.src=c.tex})
    tex=new T.Texture(im);tex.flipY=false;tex.anisotropy=2;tex.needsUpdate=true;atlas18.set(c.geo,tex)
   }
   const rgb=c.colors[0][1];c.paint=parseInt(rgb,16);c.finish=c.colors[0][0]
   const uniforms={...common,map15:{value:tex},joints17:{value:Array.from({length:10},()=>new T.Matrix4())},
   color17:{value:new T.Vector3((c.paint>>16)/255,((c.paint>>8)&255)/255,(c.paint&255)/255)},
   flake17:{value:/metallic|silver|argent|borealis|solarbeam|eleos/i.test(c.finish)?1:.1},
   switch17:{value:new T.Vector4(0,0,0,0)},flash17:{value:new T.Vector2(0,0)}}
   c.mat=[false,true].map(tr=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms,side:T.DoubleSide,transparent:tr,depthWrite:!tr}))
 }
 function meshes(c,lod){
  return make(c,lod).map((g,i)=>{
   const obj=new T.Mesh(g,c.mat[c.geo[lod][i].tr]);obj.name=c.name+' / '+lod+' / '+(i?'glass':'body')
   obj.matrixAutoUpdate=false;obj.frustumCulled=false;return obj
  })
 }
 return {make,prepare,meshes,common}
}
async function createRevuelto(T,data,options={}){
 if(typeof data==='string')data=JSON.parse(data)
 if(!data||!data.spec||!data.colors||data.bay!=='E-14')throw new Error('Missing Revuelto data')
 const root=new T.Group()
 root.name='Revuelto'
 const c={...data,node:root,colors:data.colors.map(p=>p.slice())}
 const kit=makeRevueltoKit(T)
 if(options.overhead)kit.common.ceilingLight.value=options.overhead
 await kit.prepare(c)
 const guard=makeSafety17(T,[c],options.obstacles||[])
 const rig=rig17(T,c,guard,options.onChange,options.onMove)
 const levels=[]
 let lod=-1,ended=false
 function setLOD(n){
   if(!Number.isInteger(n)||n<0||n>2||ended)return false
   if(lod===n)return true
   if(!levels[n]){
     levels[n]=kit.meshes(c,n)
     root.add(...levels[n])
   }
   if(lod>=0)for(const mesh of levels[lod])mesh.visible=false
   for(const mesh of levels[n])mesh.visible=true
   lod=n
   return true
 }
 setLOD(options.lod??0)
 function dispose(){
   if(ended)return
   ended=true
   rig.dispose()
   root.removeFromParent()
   for(const item of levels.flat())item.geometry.dispose()
   for(const mat of c.mat)mat.dispose()
   const kill=new Set([kit.common.env.value,c.mat[0].uniforms.map15.value,kit.common.ceilingLight.value])
   for(const tex of kill)if(tex&&tex!==options.overhead)tex.dispose()
   root.clear()
 }
 const state=()=>({...rig.state(),lod})
 return {...rig,root,setLOD,levels,spec:c.spec,state,tris:c.tris.slice(),dispose,
   get lod(){return lod},
   setDoor:(q,f)=>rig.setOpen(q==='FL'||q==='L'?1:q==='FR'||q==='R'?-1:q,f),
   lights:rig.setLights,board:rig.setBoarding,
   drive:(d,s=0)=>rig.setDistance(d)&&rig.setSteering(s)}
}
scope.createRevuelto=createRevuelto

// Reuse a single R17 driver and hand trajectory on another left-hand-drive model.
// setDoor(side,fraction) should return the actual opening angle in radians.
function createR17Driver(T,root,spec,setDoor){
 for(const k of ['seat','wheel','handle','hinge']){
  if(!Array.isArray(spec[k])||spec[k].length!==3||!spec[k].every(Number.isFinite))throw Error('Driver coordinate '+k)
 }
 const maxAngle=spec.maxAngle??(spec.angle??64)*Math.PI/180
 const side=spec.side??1
 const driver=makeDriver17(T,root,spec)
 driver.root.visible=false
 let prev=null
 function smooth(t,a,b){
  const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f)
 }
 function doorFraction(t){return smooth(t,.31,.47)-smooth(t,.76,.95)}
 function setBoarding(t,rim=0){
  if(t!==null)return false
  if(t===null){
   driver.root.visible=false
   if(prev!==null&&setDoor)setDoor(side,0)
   prev=null;return true
  }
  if(!Number.isFinite(t)||t<0||t>1||!Number.isFinite(rim))return false
  const f=doorFraction(t),angle=f*maxAngle,opened=setDoor?.(side,f)
  if(opened===false)return false
  const actual=Number.isFinite(opened)?opened:angle
  driver.root.visible=true;driver.pose(t,side,actual,rim);prev=t
  return true
 }
 return {...driver,doorFraction,setBoarding,get progress(){return prev},canDrive:()=>prev===null||prev===1}
}
scope.createR17Driver=createR17Driver
})(globalThis);

// AN’S Lambo 5 / r147. Metres, up Y, forward Z, driver X, wheel rotation about local X.
(function(global){
'use strict'
function createUnit(T,spec,buffers,paints){
 const root=new T.Group(),pi=Math.PI,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
 root.name=spec.key
 const dr=pi/180,ax=spec.axis||[0,-1,0],axis=new T.Vector3(...ax).normalize(),steerAxis=new T.Vector3(0,-.30,.954).normalize()
 const dn=['FL','FR','RL','RR'].filter(k=>spec.nodes['Door_'+k])
 const L={head:false,tail:false,brake:false,left:false,right:false,hazard:false,reverse:false},S={travel:0,steer:0,paint:0,angles:{},progress:null}
 for(const n of dn)S.angles[n]=0
 const mats={},tagList=new Set(),levels=[],names=paints.map(a=>a[0]),swatches=paints.map(a=>a[1])
 const mode=spec.key,angle=Number(spec.angle||65),maxAngle=angle*dr,glassTone=mode==='urus'?.73:.68
 let lod=0,wanted=0,blink=0,driver=null,dead=false
 function finish(tag){
  if(mats[tag])return mats[tag]
  const paint=tag==='paint',glass=tag==='glass',metal=['disc','metal'].includes(tag),accent=tag==='accent',rub=tag==='rubber',carbon=tag==='carbon'
  const m=new T.MeshStandardMaterial({name:tag,side:T.DoubleSide,vertexColors:true,color:0xffffff,roughness:paint?.37:metal?.31:glass?.23:rub?.84:.58,metalness:paint?.20:metal?.41:glass?.18:carbon?.24:.035,transparent:glass,opacity:glass?glassTone:1,depthWrite:!glass})
  m.customProgramCacheKey=()=>('L5-'+(tag==='evoGrid'?'G':'')+(mode==='evo'?'EVO-':mode==='cent'?'CENT-'+tag+'-':mode==='urus'?'UR-'+tag+'-':'')+(paint?'coat':glass?'glass':metal?'metal':rub?'rubber':carbon?'carbon':'plain'))
   let surface=paint?`
    float c=0.17+0.35*rim;
    float reflectance=0.55+0.28*sky+0.18*smoothstep(.105,1.15,carPt.y)+0.13*bounce;
    outgoingLight=outgoingLight*reflectance+vec3(.86,.94,1.)*(.014*sky+.022*bounce+.072*rim)+lighting*c;
    outgoingLight+=vec3(1.,.977,.94)*.064*pow(max(0.,dot(r,normalize(vec3(.78,.55,.107)))),36.);
   `:glass?`
    outgoingLight=outgoingLight*.13+lighting*(.49+rim*.28)+vec3(.07,.092,.12)*(.13+.8*sky+.08*r.x)+vec3(.067)*rim;
    diffuseColor.a=min(.959,diffuseColor.a+.22*rim);
   `:metal?`
    outgoingLight=outgoingLight*(.69+.69*sky)+lighting*.33+vec3(.032)*bounce;
   `:rub?`
    outgoingLight=outgoingLight*.82+vec3(.009)*smoothstep(.22,.84,sky)+.009*rim;
   `:carbon?`
    float grid=sin((carPt.x+carPt.y+carPt.z)*840.)*sin((carPt.x-carPt.y-carPt.z)*840.);
    outgoingLight=outgoingLight*(.96+grid*.13)+lighting*.089+vec3(.013)*rim;
   `:''
  if(mode==='evo'){
   if(paint)surface=`
    float ht=smoothstep(.17,.87,carPt.y);
    float bright = .32+.46*sky+.068*bounce+.365*ht;
    float flare = smoothstep(.105,.46,u)*(1.-smoothstep(.43,.88,u));
    float horizon = exp(-620.*(u-.20)*(u-.20));
    float shoulderMix = smoothstep(.27,.82,carPt.y)*(1.-smoothstep(.82,1.11,carPt.y));
    float lineA = exp(-110.*(u-.32)*(u-.32));
    float lineB = exp(-105.*(r.y-.76-.18*r.z)*(r.y-.76-.18*r.z));
    float lineC = exp(-305.*(u+.045)*(u+.045));
    float soft = .131+.58*rim;
    outgoingLight *= bright;
    outgoingLight += vec3(1.,.92,.85)*(.043*flare+.086*horizon)*shoulderMix;
    float pearl=smoothstep(.15,.65,diffuseColor.r-max(diffuseColor.g,diffuseColor.b));
    outgoingLight *= mix(vec3(1.),vec3(1.18,.48+.30*sky,.46+.22*sky),pearl);
    outgoingLight += diffuseColor.rgb*(.055+.164*shoulderMix)*pearl;
    outgoingLight += diffuseColor.rgb*(.045+.039*lineA+.023*bounce);
    outgoingLight += vec3(.95,.96,.98)*(.019*rim+.003*sky+.006*bounce+(.15*lineA+.29*lineB+.112*lineC)*soft);
    outgoingLight += vec3(1.,.98,.97)*.07*pow(max(0.,dot(r,normalize(vec3(.78,.53,.12)))),31.);
   `
   if(glass)surface=`
    outgoingLight = outgoingLight*.058 + lighting*(.225+rim*.19) + vec3(.040,.062,.082)*(.16+.47*sky+.085*r.x) + .027*rim;
    float bar=smoothstep(.65,.84,u)*(1.-smoothstep(.85,.88,u));
    outgoingLight += vec3(.028,.036,.040)*bar;
    diffuseColor.a=min(.97,.76+.18*rim);
   `
   if(metal)surface=`
    float mx=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
    float polish=smoothstep(.062,.65,mx);
    outgoingLight=outgoingLight*(.52+.87*sky+.51*polish)+lighting*(.048+.47*polish)+(.004+.052*polish)*bounce;
   `
   if(rub)surface=`
    outgoingLight=outgoingLight*.51+vec3(.0024)*smoothstep(.22,.84,sky)+.003*rim;
   `
  }
  if(mode==='urus'){
   if(paint)surface=`
    // Two strip lights and a broad side reflection roll over the fenders.
    float ht = smoothstep(.31,1.28,carPt.y);
    float mid = exp(-16.0*(carPt.y-.94)*(carPt.y-.94));
    float broad = smoothstep(.09,.39,u)*(1.-smoothstep(.41,.88,u));
    float lineA = exp(-135.*(u-.26)*(u-.26));
    float lineB = exp(-218.*(r.y-.70-.137*r.z)*(r.y-.70-.137*r.z));
    float ground = exp(-72.*(u+.18)*(u+.18));
    float soft = .125+.79*rim;
    float glint=.038*broad+.01*sky+.018*rim+soft*(.137*lineA+.233*lineB+.094*ground);
    float yellow=smoothstep(.02,.53,min(diffuseColor.r,diffuseColor.g)-diffuseColor.b);
    outgoingLight*=.242+.251*sky+.069*bounce+.432*ht;
    outgoingLight+=diffuseColor.rgb*(.065+.063*mid+.065*sky);
    outgoingLight*=mix(vec3(1.),vec3(1.136,.785+.11*ht,.62),yellow);
    outgoingLight+=vec3(.995,.98,.95)*glint;
    outgoingLight+=vec3(1.,.99,.976)*.082*pow(max(0.,dot(r,normalize(vec3(.79,.56,.10)))),43.);
   `
   if(glass)surface=`
    float strip=smoothstep(.21,.55,u)*(1.-smoothstep(.66,.81,u));
    outgoingLight=outgoingLight*.017+lighting*(.102+rim*.202)+vec3(.031,.046,.069)*(.11+.518*sky+.07*r.x)+.023*rim+vec3(.031,.034,.035)*strip;
    diffuseColor.a=min(.975,.876+.119*rim);
   `
   if(metal)surface=`
    float lum=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
    float polish=smoothstep(.044,.65,lum);
    outgoingLight=outgoingLight*(.259+.71*sky+.742*polish)+lighting*(.039+.47*polish)+(.003+.066*polish)*bounce;
   `
   if(tag==='disc')surface=`
    outgoingLight=outgoingLight*(.77+.38*sky)+lighting*.037;
   `
   if(rub)surface=`
    outgoingLight=outgoingLight*.508+vec3(.0024)*smoothstep(.22,.84,sky)+.003*rim;
   `
  }
  if(mode==='cent'){
   if(paint)surface=`
    // Tightly woven carbon, sampled in rigid-panel space with antialias falloff.
    float exposed=1.-smoothstep(.052,.25,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
    vec3 warp=ansWeave*563.0;
    vec2 twill=vec2(warp.x + warp.y*.82 + warp.z*.52, warp.z - warp.x*.53 - warp.y*.48);
    float fact=1.-smoothstep(.64,3.18,max(fwidth(twill.x),fwidth(twill.y)));
    float fibers=cos(twill.x+.51*sin(twill.y))*cos(twill.y*.5);
    float occlusion=.63+.37*smoothstep(.112,.73,carPt.y);
    float studioA=exp(-45.*(u-.36)*(u-.36));
    float studioB=exp(-119.*(r.y-.765-.089*r.z)*(r.y-.765-.089*r.z));
    float studioC=exp(-107.*(u+.24)*(u+.24));
    float shift=r.y-.23*r.z;
    float longBox=exp(-190.*(shift-.28)*(shift-.28));
    float zenith=smoothstep(.08,.72,u);
    float scatter=.28+.92*rim;
    float sideY=carPt.y+.096*carPt.z;
    float sideMask=smoothstep(.68,.871,abs(carPt.x))*(1.-smoothstep(.64,1.51,abs(carPt.z)));
    float kiss=exp(-64.*(sideY-.733)*(sideY-.733))*sideMask;
    float floorBox=exp(-388.*(sideY-.286)*(sideY-.286))*sideMask;
    float softStrip=exp(-35.*(r.z+.146*r.x+.71)*(r.z+.146*r.x+.71));
    float ceiling=smoothstep(-.36,.28,r.y)*(1.-smoothstep(.49,1.,r.y));
    float band=exp(-85.*(r.y-.23*r.x-.63)*(r.y-.23*r.x-.63));
    vec3 deep=outgoingLight*.31*occlusion+vec3(.002,.002,.002)*(.72+.85*rim);
    deep+=vec3(1.,.965,.904)*(.021*zenith+.006*bounce+.003*rim);
    deep+=vec3(1.,.97,.933)*scatter*(.147*studioA+.282*studioB+.047*studioC+.084*longBox);
    deep+=vec3(1.,.982,.93)*(.068*kiss+.017*floorBox+.153*softStrip*ceiling+.125*band*scatter);
    deep+=vec3(.014,.0135,.013)*(1.-smoothstep(-1.,.915,carPt.z))*sideMask;
    deep*=1.+.369*fibers*fact;
    vec3 clear=outgoingLight*(.38+.306*occlusion+.33*sky+.088*bounce)+diffuseColor.rgb*.069;
    clear+=vec3(.90,.95,.99)*(.023*sky+.024*rim+scatter*(.167*studioA+.209*studioB+.093*studioC+.064*longBox));
    outgoingLight=mix(clear,deep,exposed);
   `
   if(glass)surface=`
    float angle1=exp(-16.*(u-.63)*(u-.63));
    outgoingLight=outgoingLight*.043+lighting*(.11+rim*.142)+vec3(.026,.039,.056)*(.185+.465*sky+.06*r.x)+vec3(.064,.073,.091)*(.47*rim+.27*angle1);
    outgoingLight+=vec3(.085,.093,.101)*exp(-14.*(r.z+.655)*(r.z+.655))*smoothstep(.12,.83,u);
    diffuseColor.a=min(.967,.846+.141*rim);
   `
   if(metal)surface=`
    float polish=smoothstep(.021,.67,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
    outgoingLight=outgoingLight*(.57+.79*sky+.61*polish)+lighting*(.09+.44*polish)+(.005+.047*polish)*bounce;
   `
   if(tag==='disc')surface=`
    outgoingLight=outgoingLight*(.83+.426*sky)+lighting*.062;
   `
   if(rub)surface=`
    outgoingLight=outgoingLight*.465+vec3(.0029)*smoothstep(.18,.87,sky)+.002*rim;
   `
  }
  if(tag==='evoGrid')surface=`
    // Honeycomb grille in rigid body coordinates. Fade to average grey at a distance.
    vec2 uv=carPt.xy*vec2(38.,46.);
    vec2 cell=vec2(1.,1.7320508);
    vec2 ta=mod(uv,cell)-.5*cell;
    vec2 tb=mod(uv+.5*cell,cell)-.5*cell;
    vec2 loc=dot(ta,ta)<dot(tb,tb)?ta:tb;
    vec2 ab=abs(loc);
    float df=max(ab.x,dot(ab,vec2(.5,.8660254)));
    float filterW=max(length(fwidth(uv))*.27,.01);
    float wire=smoothstep(.433-filterW,.445+filterW,df);
    float shine=wire*(.74-.55*loc.y);
    float mask=mix(shine,.153,smoothstep(.19,.42,filterW));
    outgoingLight=vec3(.0016,.0022,.0031)+vec3(.060,.066,.077)*mask+outgoingLight*.20;
   `
  m.userData.ansLayer=surface
  m.onBeforeCompile=q=>{
   q.vertexShader='varying vec3 carPt;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncarPt=(modelMatrix * vec4(position,1.0)).xyz;')
   if(tag==='evoGrid')q.vertexShader=q.vertexShader.replace('carPt=(modelMatrix * vec4(position,1.0)).xyz;','carPt=position;')
   q.fragmentShader='varying vec3 carPt;\n'+q.fragmentShader.replace('#include <output_fragment>',`
    vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float u=r.y+.152*r.x-.087*r.z;
    float sky=smoothstep(-.13,.53,u);
    float rim=pow(1.0-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.7);
    float bounce=exp(-21.*(u+.266)*(u+.266));
    float boxA=smoothstep(.268,.412,u)*(1.0-smoothstep(.442,.514,u));
    float boxB=exp(-540.*(r.y-.749-.139*r.z)*(r.y-.749-.139*r.z));
    float boxC=exp(-750.*(u-.095)*(u-.095))*(.25+.67*abs(r.z));
    vec3 lighting=vec3(.80,.89,1.)*(.59*boxA+.416*boxB+.24*boxC+.08*bounce);
    /*ans-layer*/ ${surface}
    vec3 n199=inverseTransformDirection(normal,viewMatrix);
    vec2 cone199=abs(carPt.xz)-vec2(.9,1.5);
    float lamp199=exp(-.49*dot(cone199,cone199));
    vec3 amber199=vec3(1.,.755,.51);
    float edge199=pow(max(0.,dot(r,normalize(vec3(.12,.92,.39)))),55.);
    outgoingLight+=amber199*(diffuseColor.rgb*(.032+.11*lamp199)*(.44+.56*max(0.,n199.y))+.072*edge199);
    outgoingLight*=.70+.30*smoothstep(.045,.29,carPt.y);
    vec3 shoulder=max(vec3(.0),outgoingLight-.83);
    outgoingLight=outgoingLight-shoulder+shoulder/(1.+4.6*shoulder);
    #include <output_fragment>`)
  }
  if(mode==='cent'){
   const init=m.onBeforeCompile
   m.onBeforeCompile=q=>{
    init(q)
    q.vertexShader='varying vec3 ansWeave;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nansWeave=position;')
    q.fragmentShader='varying vec3 ansWeave;\n'+q.fragmentShader
   }
  }
  return mats[tag]=m
 }
 function bytes26(payload){
  if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(payload)
  const str=atob(payload),bytes=new Uint8Array(str.length)
  for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i)
  return bytes
 }
 function read(payload,idx){
  let bytes=typeof payload==='string'?bytes26(payload):new Uint8Array(payload)
  const jl=new DataView(bytes.buffer).getUint32(12,true)
  const d=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+jl))),group=new T.Group(),nodes={}
  group.name=['near','mid','far'][idx]
  const attr=i=>{
   const a=d.accessors[i],v=d.bufferViews[a.bufferView]
   const Typed=({5126:Float32Array,5121:Uint8Array,5123:Uint16Array,5125:Uint32Array})[a.componentType],size={VEC3:3,VEC4:4,SCALAR:1}[a.type]
   return new T.BufferAttribute(new Typed(bytes.buffer,28+jl+(v.byteOffset||0)+(a.byteOffset||0),size*a.count),size,!!a.normalized)
  }
  for(const n of d.nodes){
   const obj=new T.Group();group.add(obj);obj.name=n.name;nodes[n.name]=obj;obj.position.fromArray(n.translation)
   for(const p of d.meshes[n.mesh].primitives){
    const g=new T.BufferGeometry(),a=p.attributes
    g.setAttribute('position',attr(a.POSITION));g.setAttribute('normal',attr(a.NORMAL));g.setAttribute('color',attr(a.COLOR_0));g.setIndex(attr(p.indices))
    let tag=d.materials[p.material].name;tagList.add(tag)
    const mesh=new T.Mesh(g,finish(tag));mesh.name=n.name+'/'+tag;mesh.castShadow=tag!=='glass';mesh.receiveShadow=true
    obj.add(mesh)
   }
  }
  root.add(group);group.visible=idx===0
  return {group,nodes}
 }
 for(let i=0;i<3;i++)levels.push(read(buffers[i],i))
 const capabilities={doors:dn.length>0,boarding:false,headlights:tagList.has('head'),tail:tagList.has('tail'),brake:tagList.has('stop')||tagList.has('tail'),indicators:tagList.has('turnL')&&tagList.has('turnR'),reverse:tagList.has('reverse'),steeringWheel:!!spec.nodes.Steering}
 function canDrive(){return !dead&&dn.every(k=>S.angles[k]<.00001)&&(S.progress===null||S.progress===1)}
 function active(){
  const n=dn.some(k=>S.angles[k]>.00001)||S.progress!==null?0:wanted
  for(let i=0;i<3;i++)levels[i].group.visible=i===n
  lod=n
 }
 function setLOD(i){if(![0,1,2].includes(i))return false;wanted=i;active();return true}
 function setPaint(i){
  if(typeof i==='string')i=names.indexOf(i)
  if(!Number.isInteger(i)||!paints[i])return false
  S.paint=i
  const color='0x'+paints[i][1]
  mats.paint.color.setHex(Number(color)).convertSRGBToLinear()
  if(mats.accent)mats.accent.color.setHex(mode==='cent'?(i===0?0xfacb12:0x343437):0xe4ac2a).convertSRGBToLinear()
  return true
 }
 function tick(time){
  blink=time
  const use=(k,on,color)=>{if(mats[k])mats[k].emissive.setHex(color).convertSRGBToLinear().multiplyScalar(on)}
  const pulse=+(time%1<.51);use('head',L.head?1.7:0,0xd6edff)
  use('tail',L.brake&&!mats.stop?1.6:L.tail?.59:0,0xff140a);use('stop',L.brake?1.69:0,0xff0801)
  use('turnL',pulse*(L.hazard||L.left)*1.57,0xff8a08);use('turnR',pulse*(L.hazard||L.right)*1.57,0xff8a08)
  use('reverse',+L.reverse,0xecf6ff)
 }
 function setLights(flags={}){
  const refused=[]
  for(const k of Object.keys(flags))if(Object.hasOwn(L,k)){
   if(flags[k]&&(!capabilities.reverse&&k==='reverse'||!capabilities.indicators&&['hazard','left','right'].includes(k))){refused.push(k);continue}
   L[k]=!!flags[k]
  }
  tick(blink);return refused
 }
 function door(id,f,automatic=false){
  if(!dn.includes(id)||!Number.isFinite(f)||S.progress!==null&&!automatic)return false
  const s=id[1]==='L'?1:-1,a=clamp(f)*(id[0]==='R'?(spec.rearAngle||62)*dr:maxAngle)
  const ax=id[0]==='R'?new T.Vector3(0,-s,0):new T.Vector3(axis.x,axis.y*s,axis.z*s)
  S.angles[id]=a;levels[0].nodes['Door_'+id].quaternion.setFromAxisAngle(ax,a);active();return a
 }
 const setOpen=(s,f)=>door(s===1?'FL':'FR',f)
 function wheels(){
  for(const lv of levels)for(const id of ['FL','FR','RL','RR']){
   const w=lv.nodes['Wheel_'+id],b=lv.nodes['Brake_'+id]
   if(!w)continue
   const turn=id[0]==='R'?0:Math.atan2(spec.wb*Math.sin(S.steer),spec.wb*Math.cos(S.steer)-w.position.x*Math.sin(S.steer))
   w.rotation.set(S.travel/spec['r'+id[0]]%(2*pi),turn,0,'YXZ')
   if(b)b.rotation.set(0,turn,0)
  }
  if(levels[0].nodes.Steering)levels[0].nodes.Steering.quaternion.setFromAxisAngle(steerAxis,-S.steer*13.2)
  if(S.progress===1)driver.setBoarding(1,-S.steer*13.2)
 }
 function setDistance(d){if(!canDrive()||!Number.isFinite(d))return false;S.travel=d;wheels();return true}
 function setSteering(s){if(!Number.isFinite(s))return false;S.steer=clamp(s,-.47,.47);wheels();return true}
 const seat={...spec,wheel:spec.steering,hinge:spec.nodes.Door_FL,handle:spec.handle||spec.outer||[spec.width*.469,spec.belt-.056,spec.seat[2]-.16],
   pull:spec.pull||spec.inner||[spec.width*.364,spec.belt-.116,spec.steering[2]-.02],axis:axis.toArray(),angle,maxAngle,
   steerAxis:steerAxis.toArray(),roofY:spec.height-.064,sillY:spec.sill,ankleY:Math.max(.207,spec.seat[1]-(mode==='urus'?.211:.1)),side:1}
 seat.seatLean=mode==="urus"?.07:.13
 if(mode==='urus')Object.assign(seat,{doorDrop:.024,railDrop:.069})
 else Object.assign(seat,{doorDrop:.045,railDrop:.034})
 function setBoarding(t){
  if(t===null){S.progress=null;driver?.setBoarding(null);active();return true}
  if(!capabilities.boarding||!Number.isFinite(t)||t<0||t>1||dn.some(k=>k!=='FL'&&S.angles[k]>.001))return false
  if(!driver)driver=global.createR17Driver(T,root,seat,(_,val)=>door('FL',val,true))
  S.progress=t;active();return driver.setBoarding(t,-S.steer*13.2)
 }
 function dispose(){if(dead)return;dead=true;root.removeFromParent();driver?.dispose();for(const l of levels)l.group.traverse(o=>o.geometry?.dispose());Object.values(mats).forEach(m=>m.dispose());root.clear()}
 function moveTo(x,z,yaw=root.rotation.y,delta){
  if(!canDrive()||![x,z,yaw].every(Number.isFinite))return false
  const dx=x-root.position.x,dz=z-root.position.z
  const increment=Number.isFinite(delta)?delta:Math.hypot(dx,dz)*(dx*Math.sin(yaw)+dz*Math.cos(yaw)<0?-1:1)
  root.position.set(x,0,z);root.rotation.y=yaw;return setDistance(S.travel+increment)
 }
 setPaint(0);wheels();tick(0)
 return {root,levels,spec,seat,names,colors:names,swatches,capabilities,canDrive,setDoor:door,setOpen,setLOD,setLights,setSteering,setDistance,setBoarding,tick,setPaint,moveTo,dispose,
   get driver(){return driver},get lod(){return lod},maxAngle,tris:spec.tris,doors:dn,drive:(d,s=0)=>setDistance(d)&&setSteering(s),state:()=>({...S,lod,angles:{...S.angles},lights:{...L},color:names[S.paint]})}
}
async function open(T,data){
 if(data.key==='rev'){const a=await global.createRevuelto(T,data.model);a.doors=['FL','FR'];return a}
 return createUnit(T,data.spec,data.models,data.colors)
}
global.ANSLambo={open}
})(globalThis);
// r147. Keep the original joints as pose drivers, bake all rigid geometry into two batches.
// Parts are transformed in the vertex shader, including normals, before the world transform.
(function(A){
'use strict'
A.compact=function compact(T,car){
 if(!car?.levels?.[0]?.nodes||car.batched)return car
 const tags=['trim','paint','accent','carbon','metal','disc','rubber','caliper','head','tail','turnL','turnR','stop','reverse','glass','evoGrid']
 const src={},made=[],shared=[]
 const joints=car.levels.map(q=>Object.values(q.nodes))
 const uMat=Array.from({length:16},()=>new T.Matrix4())
 for(const j of joints){
  if(j.length>16)return car
  for(const node of j)for(const mesh of node.children){
   if(!mesh.isMesh||!tags.includes(mesh.material.name))return car
   src[mesh.material.name]=mesh.material
  }
 }
 if(!src.trim||!src.paint)return car
 const lamps=tags.slice(8,14).map(k=>src[k]?.emissive||new T.Color(0))
 const base=src.trim
 const code=tags.map((tag,i)=>(i<8||i===15)&&src[tag]?.userData?.ansLayer?'if(abs(ansTag-'+i+'.0)<.25){'+src[tag].userData.ansLayer+'}':'').join('\n')
 const attr='attribute vec2 jointKind;uniform mat4 jointMatrix[16];\n'
 const noise='varying float ansTag;\n'
 function transform(s,shadow=false){
  const m='jointMatrix[int(jointKind.x+0.5)]'
  return attr+(shadow?'':noise)+s.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=mat3('+m+')*objectNormal;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=('+m+'*vec4(position,1.0)).xyz;'+(shadow?'':'ansTag=jointKind.y;'))
   .replace('carPt=(modelMatrix * vec4(position,1.0)).xyz;','carPt=transformed;')
 }
 function shader(glass){
  const original=glass?src.glass:base
  const mat=original.clone()
  shared.push(mat);mat.name=glass?'glassBatch':'opaqueBatch'
  mat.customProgramCacheKey=()=>glass?'ANSL5Glass'+car.spec.key:'ANSL5Opaque'+car.spec.key+code.length
  mat.onBeforeCompile=q=>{
   original.onBeforeCompile(q)
   q.uniforms.jointMatrix={value:uMat}
   q.vertexShader=transform(q.vertexShader)
   if(glass)return
   q.uniforms.ansPaint={value:src.paint.color}
   q.uniforms.ansAccent={value:src.accent?.color||new T.Color(0xffffff)}
   q.uniforms.ansLamp={value:lamps}
   q.fragmentShader=noise+'uniform vec3 ansPaint,ansAccent,ansLamp[6];\n'+q.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
     float cat=floor(ansTag+.5);
     if(cat==1.)diffuseColor.rgb*=ansPaint;
     if(cat==2.)diffuseColor.rgb*=ansAccent;
     if(cat==8.)totalEmissiveRadiance+=ansLamp[0];
     if(cat==9.)totalEmissiveRadiance+=ansLamp[1];
     if(cat==10.)totalEmissiveRadiance+=ansLamp[2];
     if(cat==11.)totalEmissiveRadiance+=ansLamp[3];
     if(cat==12.)totalEmissiveRadiance+=ansLamp[4];
     if(cat==13.)totalEmissiveRadiance+=ansLamp[5];`)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     if(cat==1.)roughnessFactor=.37;
     if(cat==4.||cat==5.)roughnessFactor=.31;
     if(cat==6.)roughnessFactor=.84;`)
    .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
     if(cat==1.)metalnessFactor=.20;
     if(cat==3.)metalnessFactor=.24;
     if(cat==4.||cat==5.)metalnessFactor=.41;`)
    .replace('/*ans-layer*/',code)
  }
  return mat
 }
 const opaque=shader(false),glassMat=src.glass?shader(true):null
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}),dist=new T.MeshDistanceMaterial({side:T.DoubleSide})
 shared.push(depth,dist)
 for(const dm of [depth,dist]){
  dm.customProgramCacheKey=()=>dm.type+'ansL5'
  dm.onBeforeCompile=q=>{q.uniforms.jointMatrix={value:uMat};q.vertexShader=transform(q.vertexShader,true)}
 }
 for(const [i,lv] of car.levels.entries()){
  const nodes=joints[i]
  const pose=()=>{for(let n=0;n<nodes.length;n++){nodes[n].updateMatrix();uMat[n]=nodes[n].matrix}}
  for(const glass of [false,true]){
   const srcs=[]
   let count=0,nindices=0
   for(const [id,node] of nodes.entries())for(const item of node.children){
    if(item.material.transparent!==glass)continue
    const g=item.geometry
    count+=g.attributes.position.count;nindices+=g.index.count
    srcs.push([id,item,tags.indexOf(item.material.name)])
   }
   if(!count)continue
   let pos=new Float32Array(count*3),nor=new Float32Array(count*3),color=new Uint8Array(count*4),joint=new Uint8Array(count*2),indices=count>=65535?new Uint32Array(nindices):new Uint16Array(nindices)
   let start=0,it=0
   for(const [id,item,k] of srcs){
    const {attributes:a,index:ix}=item.geometry
    pos.set(a.position.array,start*3);nor.set(a.normal.array,start*3);color.set(a.color.array,start*4)
    for(let n=0;n<a.position.count;n++){joint[2*(start+n)]=id;joint[2*(start+n)+1]=k}
    for(let j=0;j<ix.count;j++)indices[it++]=ix.array[j]+start
    start+=a.position.count
    item.removeFromParent();item.geometry.dispose()
   }
   let g=new T.BufferGeometry()
   for(let [k,v,size] of [['position',pos,3],['normal',nor,3],['color',color,4],['jointKind',joint,2]])g.setAttribute(k,new T.BufferAttribute(v,size,k==='color'))
   g.setIndex(new T.BufferAttribute(indices,1))
   g.boundingSphere=new T.Sphere(new T.Vector3(0,.84,0),3.7)
   const mesh=new T.Mesh(g,glass?glassMat:opaque);mesh.name=glass?'Glass':'Bodywork'
   mesh.receiveShadow=true;mesh.castShadow=!glass;mesh.onBeforeRender=mesh.onBeforeShadow=pose;if(!glass)g.detailJoints=uMat
   mesh.customDepthMaterial=depth;mesh.customDistanceMaterial=dist
   lv.group.add(mesh);made.push(mesh)
  }
 }
 car.batched=true
 const close=car.dispose
 car.dispose=()=>{for(const m of shared)m.dispose();close()}
 return car
}
})(globalThis.ANSLambo)
window.ANSFive1991=globalThis.ANSLambo;})();
