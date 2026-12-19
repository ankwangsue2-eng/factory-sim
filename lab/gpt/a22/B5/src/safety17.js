// R17 local XZ (metres), +Z is forward. The caller passes the real, full-size
// folded-car envelope and the convex hull of the moving panels + glass + mirror.
// No dimensions are inferred from the current camera LOD.
function makeObstacles17(SPEC, plan, dims, parked, vehicles, MARKS) {
  const collision = []
  for (const w of SPEC.walls) collision.push({
    id:'wall', x:w.cx, z:w.cz, width:w.thick_m, length:w.length_m,
    yaw:Math.atan2(w.dx,w.dz)
  })
  for (const col of plan.park.cols) {
    const [x,z,width,length]=dims(col)
    collision.push({id:'column',x,z,width,length})
  }
  // a15's parking pass includes premium cars in its occupancy list as well.
  // Do not make a second, stationary obstacle out of a moving R17 vehicle.
  for (const [x,z,yaw] of parked) {
    if (vehicles.some(v=>{
      const p=(v.root||v.node)?.position
      return p&&Math.abs(x-p.x)<.002&&Math.abs(z-p.z)<.002
    })) continue
    collision.push({id:'parked',x,z,width:2.13,length:4.4,yaw})
  }
  // These spaces are occupied intermittently by the unmodified a15 circuit.
  for (const s of MARKS?.stalls||[]) if (s.num==='E-25'||s.num==='S-07') {
    collision.push({id:s.num,x:s.c[0],z:s.c[1],width:s.width,length:s.depth,
      yaw:Math.atan2(...s.face)})
  }
  return collision
}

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
