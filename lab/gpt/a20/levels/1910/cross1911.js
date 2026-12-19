  // Merge competing lane-end candidates before drawing. Regenerate the raster
  // so the renderer and routing map cannot disagree about removed paint.
  const clear20=[]
  function crossOverlap20(a,b){
   let dx=Math.abs(a.x-b.x),dz=Math.abs(a.z-b.z)
   const half=(q,k)=>(Math.abs(q[k])*q.L+Math.abs(k==='ux'?q.uz:q.ux)*q.W)/2
   return Math.hypot(dx,dz)<3||dx<half(a,'ux')+half(b,'ux')-.012&&dz<half(a,'uz')+half(b,'uz')-.012
  }
  // Match perpendicular approaches against true intersections of the one-way axes.
  const corners20=[]
  for(const [[x,y],[u,v]] of P.oneway)if(Math.abs(x-u)<.01)for(const [[a,b],[c,d]] of P.oneway)
   if(Math.abs(b-d)<.01&&Math.min(a,c)-.4<x&&x<Math.max(a,c)+.4&&Math.min(y,v)-.4<b&&b<Math.max(y,v)+.4)corners20.push([x,b])
  function door20(q){
   return XWDOOR.find(t=>/로비|계단|홀|부속실/.test(t.id)&&Math.abs((t.p[0]-q.x)*q.uz-(t.p[1]-q.z)*q.ux)<.21&&Math.abs(q.ux*t.out[0]+q.uz*t.out[1])>.99&&
    ((d)=>d>0&&d<12)((q.x-t.p[0])*t.out[0]+(q.z-t.p[1])*t.out[1]))
  }
  function corner20(q){
   // 12/19 owner review. Keep the valet approach and pickup bays free of the extra painted bars.
   if(F.n==='B2'&&q.x>306&&q.z> -48&&q.z<33)return null
   return corners20.find(([x,z])=>Math.abs((q.x-x)*q.ux+(q.z-z)*q.uz)<Math.min(q.L*.5,2.5)&&
    ((b)=>b>=2.35&&b<=6.2)(Math.abs((q.x-x)*q.uz-(q.z-z)*q.ux)))
  }
  for(const q of XW){
   const d=door20(q),c=corner20(q)
   if(!d&&!c)continue
   q.W=Math.max(1.8,d?.w||0)
   if(q.L<2||q.L>12.11||clear20.some(t=>crossOverlap20(t,q)||Math.abs(t.ux)===Math.abs(q.ux)&&Math.abs((q.x-t.x)*q.ux+(q.z-t.z)*q.uz)<1.52&&Math.abs((q.x-t.x)*q.uz-(q.z-t.z)*q.ux)<3+(q.W+t.W)/2))continue
   q.col='#F2F4F7';q.door=d?.id||null;q.why=d?'문 '+d.id:'코너 '+c.join(',')
   clear20.push(q)
  }
  XW.length=0;XW.push(...clear20)
  for(let k=0;k<N;k++)if(code[k]===C.XWALK)code[k]=preCross20[k]
  for(const q of XW)markX(q)
  // Record link evidence at each actual doorway, including direct approaches
  // on a continuous pedestrian strip and doors whose far side is a wall.
  for(const e of XWDOOR){
   let [x,z]=e.p,[u,v]=e.out,first=Infinity,best=Infinity,idx=-1,band=0
   for(let t=.28;t<=2.5;t+=.14){
    const k=at(x+u*t,z+v*t),c=code[k]
    if(c===C.BAND||c===C.XWALK||c===C.WALK||c===C.LINK||c===C.STAFF){first=Math.min(first,t);band++}
   }
   for(const [i,q]of XW.entries()){
    const d=(q.x-x)*u+(q.z-z)*v,s=Math.abs((q.x-x)*v-(q.z-z)*u)
    if(d<0||d>13.8||s>q.W/2+2.35||Math.abs(q.ux*u+q.uz*v)<.99)continue
    if(d+2*s<best){best=d+2*s;idx=i}
   }
   e.bandM=Number.isFinite(first)?+first.toFixed(2):null
   if(idx>=0){e.crossing=idx;e.res='건널목';e.front='crossing'}
   else if(band>=3){e.res='예외';e.front=e.front==='nofar'?'맞은편 벽·램프':'보행 띠 직접 연결'}
   else{e.res='없음';e.front='문 앞 보행 띠 끊김'}
  }
