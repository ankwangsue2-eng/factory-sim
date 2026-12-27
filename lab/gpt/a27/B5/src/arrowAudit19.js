  // Validate with the actual navigation cell runs, not the survey centre itself.
  // The five handoff queues are narrower than their common unmarked drive mask.
  const seen19=new Set()
  const at19=(x,z)=>nav.code[Math.floor((x-nav.x0)/nav.cs)+nav.W*Math.floor((z-nav.z0)/nav.cs)]
  const testArrow19=(x,z,dx,dz,slot,limits=null)=>{
    const cell=nav.cs
    for(let j=-12;j<=12;j++)for(let k=-3;k<=3;k++){
      if(at19(x+dx*j*.1-dz*k*.1,z+dz*j*.1+dx*k*.1)!==3){
        test(false,'화살표 차로 침범 '+slot);return
      }
    }
    if(limits===null){
      let bounds=[]
      for(const s of [-1,1]){
        const step=s
        let t=dx?z:x
        for(let j=0;j<64&&at19(dx?x:t,dx?t:z)===3;j++)t+=step*cell
        bounds.push(Math.floor(((t-(dx?nav.z0:nav.x0))/cell)+1e-7)*cell+(dx?nav.z0:nav.x0)+(s<0?cell:0))
      }
      limits=bounds
    }
    test(eq(dx?z:x,(limits[0]+limits[1])/2),'차로 중앙 불일치 '+slot)
  }
  count(nav.blocks.length,nav.arrows.length,'차로별 1개')
  nav.arrowL.forEach(([x,z,a,b,u,v],i)=>{
    const t=nav.blocks[i],dist=u*(x-a)+v*(z-b)
    test(t&&t.a[0]===a&&t.a[1]===b&&t.u.length===1&&eq(dist,t.u[0])&&dist>t.A&&dist<t.B,'구간과 대조 '+i)
    const id=JSON.stringify([a,b,u,v,t.A,t.B])
    test(!seen19.has(id),'중복 구간 '+i);seen19.add(id)
    testArrow19(x,z,u,v,i,valet&&i===14?[2.4,4.7]:valet&&i===15?[-2.2,.1]:null)
  })
  if(valet){
    const q=MARKS.valetPaint19
    q.queue.forEach(([x,z],i)=>testArrow19(x,z,-1,0,'대기 '+i,[[.1,2.4],[-39.8,-37.1],[-37.1,-34.4]][i]))
    testArrow19(...nav.valet2.turn,'굴절',[319,321.4])
  }
