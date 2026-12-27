// Split the original segment at actual cut vertices. The source midpoint
  // test left ~90 cm steps around a smooth arch and gaps beside the passage.
  const faceNorth=Math.min(a[1],b[1])>AR.ymin,faceSouth=Math.max(a[1],b[1])<PS.ymax;
  const along=t=>a[0]+t*(b[0]-a[0]), stop=[0,1];
  const cutT=t=>{if(t>1e-8 && t<1-1e-8)stop.push(t)};
  const cutX=x=>cutT((x-a[0])/(b[0]-a[0]));
  const recesses=gl||det?[]:courtSpans(a,b,cutT);
  if(faceNorth){
    for(let k=0;k<ap.length;k++){
      const p=ap[k],q=ap[k+1];cutX(p[0]);
      if(gl&&q&&p[1]!==q[1])for(const h of GLZ)
        if((h-p[1])*(h-q[1])<0)cutX(p[0]+(q[0]-p[0])*(h-p[1])/(q[1]-p[1]));
    }
  }
  if(!gl&&!det){cutX(25.7);cutX(54.3)}
  if(faceSouth){cutX(PS.x0);cutX(PS.x1)}
  if(det)for(const q of holes()){cutT((q[0]-s)/Ls);cutT((q[1]-s)/Ls)}
  if(gl && b[2]!==a[2])for(const h of GLZ)cutT((h+RIM-a[2])/(b[2]-a[2]));
  stop.sort((x,y)=>x-y);
  for(let j=1;j<stop.length;j++){
    const l=stop[j-1],r=stop[j];
    if(r-l<1e-8)continue;
    const point=t=>[along(t),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])];
    const normal=t=>[NA[0]+(NB[0]-NA[0])*t,0,NA[2]+(NB[2]-NA[2])*t];
    const A=point(l),B=point(r),na0=normal(l),nb0=normal(r),mid=(l+r)/2,sm=s+Ls*mid;
    const inArch=faceNorth&&along(mid)>AR.x0&&along(mid)<AR.x1;
    const inPass=faceSouth&&along(mid)>PS.x0&&along(mid)<PS.x1;
    const hole=det&&holes().find(q=>sm>q[0]&&sm<q[1]);
    const emit=(y0,y1,y2,y3,mat)=>{
      if(y1+y2<=y0+y3+1e-7)return;
      const n0=mat.p.length;
      quad(mat,[A[0],y0,-A[1]],[B[0],y3,-B[1]],[B[0],y2,-B[1]],[A[0],y1,-A[1]],
           na0,nb0,(s+Ls*l)/24,(s+Ls*r)/24,0,1);
      for(let k=n0;k<mat.p.length;k+=3)mat.u[k/3*2+1]=mat.p[k+1]/HT;
    };
    const span=(loA,loB,hiA,hiB)=>{
      if(!gl){
        // The approved five-panel LED wall has a shallower radius than
        // the inner shell. Set the masonry back behind the recess at +18.
        if(!det && A[1]<11 && B[1]<11 && along(mid)>=25.7 && along(mid)<=54.3 && Math.min(hiA,hiB)>30.5){
         emit(loA,17.81,17.81,loB,W0);loA=loB=30.81
        }
        for(const q of recesses){
          const h=q.c.lo-(q.c.door?0:.048),top=q.c.hi+(q.c.door?0:.048)
          if(Math.abs((q.u(A)+q.u(B))/2)>=q.r||h<Math.max(loA,loB)-.00001||top>Math.min(hiA,hiB)+.00001)continue
          emit(loA,h,h,loB,W0);returnStone(A,B,q);loA=loB=top
        }
        emit(loA,hiA,hiB,loB,W0);return
      }
      const zz=[0,...new Set(GLZ),HT];
      for(let k=1;k<zz.length;k++){
        const bot=zz[k-1],top=zz[k];
        if(top<=Math.min(loA,loB)+1e-7 || bot>=Math.max(hiA,hiB)-1e-7)continue;
        emit(Math.max(bot,loA),Math.min(top,hiA),Math.min(top,hiB),Math.max(bot,loB),isGlz((bot+top)/2)?gl:W0);
      }
    };
    const ha=A[2]-RIM,hb=B[2]-RIM;
    if(inArch){
      const head=x=>archZ(Math.max(AR.x0+1e-10,Math.min(AR.x1-1e-10,x)))[1];
      span(0,0,ap[0][1],ap[0][1]);span(head(A[0]),head(B[0]),ha,hb);
    }else if(inPass)span(PS.h,PS.h,ha,hb);
    else if(hole){span(0,0,hole[2],hole[2]);span(hole[3],hole[3],ha,hb)}
    else span(0,0,ha,hb);
  }
  // The original rounded rim and sloping eave follow below.
