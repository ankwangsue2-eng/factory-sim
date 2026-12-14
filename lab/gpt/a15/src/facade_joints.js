// Both ends of the supplied intrados are recessed by ~25 cm. Return them
// to the actual north wall rather than lengthening or translating D.lining.
function sealArch(acc){
  function yAt(x,ring){
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length];
      if(a[1]<=AR.ymin||b[1]<=AR.ymin||a[0]===b[0]||(a[0]-x)*(b[0]-x)>0)continue;
      return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])
    }
    throw new Error('Missing north wall at '+x)
  }
  const normal=p=>{
    const x=D.archc[0]-p[0],y=D.archc[1]-p[1],len=Math.hypot(x,y);
    return [x/len,y/len,0]
  };
  for(const [ring,idx] of [[D.inner,2],[D.outer,3]]){
    for(let k=1;k<D.lining.length;k++){
      const a=D.lining[k-1],b=D.lining[k];
      const v=(p,end)=>[p[0],p[1],-(end?yAt(p[0],ring):p[idx])];
      const start=acc.p.length;
      quad(acc,v(a,false),v(b,false),v(b,true),v(a,true),normal(a),normal(b),0,1,0,1);
      for(let i=start;i<acc.p.length;i+=3){
        acc.u[i/3*2]=-acc.p[i+2]/24;acc.u[i/3*2+1]=acc.p[i+1]/HT
      }
    }
  }
}
// The edge of floor 17 is behind the 4.2 m parapet. Glazing follows the
// inside of the rim as far as the reduced roof deck. Leave the entire
// weather-facing rounded top and its projection unchanged.
function rimBehind(acc){
  const start=acc.p.length,yr=LV[16],pts=D.outer,nr=nrm2(pts);
  const panel=(i,upper)=>{
    const p=pts[i],n=nr[i],h=upper?Math.max(yr,Math.min(ROOF_ZD,p[2]-.12)):yr;
    const rise=Math.max(0,h-(p[2]-RR)),depth=.08+RR-Math.sqrt(Math.max(0,RR*RR-rise*rise));
    return [p[0]-n[0]*depth,h,-p[1]+n[1]*depth]
  };
  for(let i=0;i<pts.length;i++){
    const j=(i+1)%pts.length;
    if(Math.min(pts[i][2],pts[j][2])<=yr+.12)continue;
    const na=[nr[i][0],0,-nr[i][1]],nb=[nr[j][0],0,-nr[j][1]],n0=acc.p.length;
    quad(acc,panel(i,false),panel(j,false),panel(j,true),panel(i,true),na,nb,0,1,0,1);
    for(let k=n0;k<acc.p.length;k+=3)acc.u[k/3*2+1]=acc.p[k+1]/HT
  }
  trace.behindRim=(acc.p.length-start)/9
}
