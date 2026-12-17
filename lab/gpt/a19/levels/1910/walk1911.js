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
  for(let j=BANDQ.length-1;j>=0;j--){
    const [x,z,dx,dz,L,Wd,nx,nz]=BANDQ[j]
    // Keep only curbs facing an actual car aisle, never the back of the slab.
    if(x-Wd*.48< (F.n==='B3'?243.1:254)&&dz || x+Wd*.48>350.2&&dz ||
       z-Wd*.48< -79.30&&dx||z+Wd*.48>59&&dx||
       F.n==='B2'&&dx&&x>300&&x<337&&z>-47.6&&z<-36.95)BANDQ.splice(j,1)
    else if(F.n!=='B2'&&dz&&(Math.abs(x-279.9)<.06||Math.abs(x-284.7)<.06||Math.abs(x-315.1)<.06||Math.abs(x-320.1)<.06)){
      BANDQ[j][0]-=nx*.15;BANDQ[j][5]=1.5
    }
  }
  if(F.n==='B2'){
    pavement1911(303.6,-45.8,332,-44.6)
    pavement1911(303.6,-44.6,311.5,-42.1)
    pavement1911(328.4,-44.6,331.9,-42.1)
    pavement1911(303.6,-38.6,331.9,-37.4)
    pavement1911(303.6,-59.7,307.9,-45.8)
    pavement1911(307.9,-48.65,310.7,-45.8)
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
    for(let i=BANDQ.length-1;i>=0;i--){
      const [x,z,dx,dz,L,Wd]=BANDQ[i],u=Math.abs(dx),v=Math.abs(dz)
      const left=Math.max(a,x-u*L/2-v*Wd/2),right=Math.min(c,x+u*L/2+v*Wd/2)
      const top=Math.max(b,z-v*L/2-u*Wd/2),bottom=Math.min(d,z+v*L/2+u*Wd/2)
      if(right-left<.15||bottom-top<.15){BANDQ.splice(i,1);continue}
      BANDQ[i][0]=(left+right)/2;BANDQ[i][1]=(top+bottom)/2
      BANDQ[i][4]=u*(right-left)+v*(bottom-top)
      BANDQ[i][5]=v*(right-left)+u*(bottom-top)
    }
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
