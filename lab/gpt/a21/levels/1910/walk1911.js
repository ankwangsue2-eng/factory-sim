  // Establish the pavement before defining any zebra or road marking.
  function pavement1911(x,z,X,Z){
    const wide=X-x>=Z-z,w=wide?Z-z:X-x,l=wide?X-x:Z-z
    BANDQ.push([(x+X)*.5,(z+Z)*.5,+wide,+!wide,l,w,+!wide,+wide,0,0,0])
  }
  function protect1911(x,z){
    cylA(A.metal,[x,0,z],[x,.85,z],.077,12,'#5C6469',true)
    cylA(A.solid,[x,.66,z],[x,.77,z],.081,12,'#F5C942',true)
    cylA(A.metal,[x,0,z],[x,.07,z],.113,12,'#49545B',true)
    stamp(x,z,1,0,.105,.105)
    mark('차막이',x,.45,z,1,0)
  }
  if(F.n==='B2'){
    pavement1911(303.6,-45.8,332,-44.6)
    // Replace the former hand-drawn apron and the two automatically generated strips.
    for(let i=BANDQ.length-1;i>=0;i--){
     const [x,z]=BANDQ[i]
     if(Math.abs(x-302.7)<.01&&Math.abs(z+62.35)<.01){BANDQ[i][1]=-63.25;BANDQ[i][4]=7.1}
     if(Math.abs(x-320.45)<.02&&Math.abs(z+44.9)<.02||Math.abs(x-316.9)<.02&&Math.abs(z+38.3)<.02||Math.abs(x-309.8)<.02&&Math.abs(z+50.95)<.025||Math.abs(x-307.15)<.02&&Math.abs(z+58.8)<.02)BANDQ.splice(i,1)
    }
    pavement1911(308.9,-59.7,310.7,-45.8)
    pavement1911(309.1,-44.6,311.5,-42.1)
    for(const z of [-49.5,-53.2,-56.9])pavement1911(303.4,z,308.9,z+1.2)
    pavement1911(328.4,-44.6,331.9,-42.1)
    pavement1911(303.6,-38.6,331.9,-37.4)


    pavement1911(301.8,-38.6,303.6,-4)
    pavement1911(303.6,-4,332,-2.2)
    for(const x of [312.3,326.5])for(const s of [-1,1])protect1911(x+1.21*s,-38.41)
    for(const z of [-19.91,-16.69])protect1911(302.13,z)
    for(const x of [323,328.5])for(const s of [-1,1])protect1911(x+1.56*s,-2.51)
  }else{
    for(const x of [279.81,320.3])for(const z of [-36.3,-6])for(const s of [-1,1])protect1911(x,z+s*1.59)
  }
  pavement1911(343.0,36.2,350.2,38)
  // Clip the ends of outward-facing corner strips to the parking rectangle.
  // This prevents any floating painted quads in the cutaway around the ramp.
  {
    const edge=P.perimeter1911,[a,b,c,d]=edge.lot[0]
    for(let k=0;k<N;k++){
      const x=cx(k%W),z=cz((k/W)|0)
      if(edge.lot.some(([a,b,c,d])=>x>=a&&z>=b&&x<=c&&z<=d))continue
      if(!ramp[k]&&!edge.aprons.some(([a,b,c,d])=>x>=a&&z>=b&&x<=c&&z<=d))code[k]=C.BLK
    }
  }
  // Service doors are part of the same network as the customer lobby.
  if(F.n!=='B2')pavement1911(269.4,51.9,272.2,59)
  pavement1911(341.2,48,344.9,50.04)
  pavement1911(343.55,50.04,344.9,59)
  pavement1911(342.15,-74,350.2,-72.45)
  if(F.n==='B2'){
    pavement1911(288.4,-75.8,295.55,-74)
    pavement1911(294.6,-74,296.4,-72)
    pavement1911(286.28,53.7,296.3,55.5)
    pavement1911(294.6,51.9,296.3,53.7)
    pavement1911(333.85,-74,341.4,-72.2)
    pavement1911(343.1,49.4,344.9,51.1)
  }

  // R20.5 perimeter. The ramp mouths and their directional markings have
  // already been built. Remove only the painted strip following an exposed
  // edge of the floor plate. Inside strips and perpendicular door spurs stay.
  function borderBand20(q){
   const [x,z,dx,dz,L,Wd]=q
   if(q[8]||Math.abs(Wd-1.8)>.01)return false
   const here=(x,z)=>P.perimeter1911.lot.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d)
   const atEdge=(x,z)=>!here(x,z)&&(here(x-dz*(Wd/2+.08),z+dx*(Wd/2+.08))||here(x+dz*(Wd/2+.08),z-dx*(Wd/2+.08)))
   return atEdge(x,z)&&[-1,1].some(i=>atEdge(x+dx*i*L*.28,z+dz*i*L*.28))
  }
  for(let i=BANDQ.length-1;i>=0;i--)if(borderBand20(BANDQ[i]))BANDQ.splice(i,1)

  // Approved corner graph. All strip coordinates refer to the painted edges.
  const bends20=P.links20
  if(!bends20)throw Error('missing walk network '+F.n)
  const curved20=BANDQ.filter(q=>q[8])
  BANDQ.length=0
  BANDQ.push(...curved20)
  for(const [x,z,X,Z]of bends20.bands)pavement1911(x,z,X,Z)
