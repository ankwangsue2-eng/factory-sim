  // 12/19 15:34. Doors alone never generate crossing paint.
  const clear20=bends20.cross.map(q=>({...q}))
  if(F.n==='B2')clear20[0].why='발렛 확정'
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
