  // The parking envelope excludes soil. Retain only the through ramps and their two landing aprons.
  if(park){
   const edge=F.park.perimeter1911
   for(const [[x,z],[X,Z]] of edge.walls){
    const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L,mx=.5*(x+X),mz=.5*(z+Z)
    const ext=!edge.lot.some(([a,b,c,d])=>mx>=a-.01&&mz>=b-.01&&mx<=c+.01&&mz<=d+.01)
    const h=ext?1.12:2.36
    obox(mx,mz,dx,dz,L+.025,.22,0,h,'#B8BCC2',{top:'#656D74'})
    obox(mx,mz,dx,dz,L+.025,.24,h-.28,.094,ext?'#E8B838':'#65768B',{blk:false})
   }
   for(const [x,z,X,Z,flow] of edge.lanes){
    const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L
    if(flow){
     paintQ((x+X)/2,(z+Z)/2,dx,dz,L,.15,.028,'#E8B838')
     for(const g of [-1,1]){
      const u=Math.min(L*.5,4.3),side=g*flow*1.94
      arrow(x+dx*u-dz*side,z+dz*u+dx*side,dx*g,dz*g,.034)
     }
    }
   }
   for(const r of P.rampList){
    const p=r.pts.at(-1),q=r.pts.at(-2)
    if(Math.abs(p[2]-F.y)>.1)continue
    const L=Math.hypot(p[0]-q[0],p[1]-q[1]),dx=(p[0]-q[0])/L,dz=(p[1]-q[1])/L
    LABELS.push({t:'@noentry',kind:'wall',x:p[0]+dx*.32,y:2.13,z:p[1]+dz*.32,nx:dx,nz:dz,h:.83,w:.83,g:1,fg:'#d32f2f'})
    plate(A.solid,p[0]+dx*.27,2.13,p[1]+dz*.27,dx,dz,.98,.98,.072,'#252C34')
    cylA(A.solid,[p[0]+dx*.27,2.61,p[1]+dz*.27],[p[0]+dx*.27,F.h-.1,p[1]+dz*.27],.034,6,'#59616C')
   }
  }
