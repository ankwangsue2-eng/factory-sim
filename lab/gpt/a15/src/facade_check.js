// Measure actual scene vertices and independently shoot rays through the
// built shell. The arch and shop openings are checked on both sides.
function checkShell(errors){
  root.updateMatrixWorld(true);
  const model=root.children;
  const [outer,inner,rim,lining,glass]=wallMeshes;
  const target=m=>model.find(o=>o.material===m);
  const key=(x,y,z)=>[x,y,z].map(n=>Math.round(n*10000)).join('/');
  const vertices=(parts)=>{
    const keys=new Set();
    for(const mesh of parts){
      const pos=mesh.geometry.attributes.position;
      for(let i=0;i<pos.count;i++)keys.add(key(pos.getX(i),pos.getY(i),pos.getZ(i)))
    }
    return keys
  };
  const lookupOuter=vertices([outer,glass]),lookupInner=vertices([inner]),lookupLining=vertices([lining]);
  const measure=(ring,store)=>ring.filter(([x,y,h])=>store.has(key(x,h-RIM,-y))).length;
  const outerMatches=measure(D.outer,lookupOuter),innerMatches=measure(D.inner,lookupInner);
  const liningMatches=D.lining.filter(([x,h,a,b])=>lookupLining.has(key(x,h,-a))&&lookupLining.has(key(x,h,-b))).length;
  if(outerMatches!==300||innerMatches!==187||liningMatches!==63)errors.push('wall vertices');
  // D.cap holds an independent sampling of the inner roof curve. Native
  // cap() joins the original 300 and 187 edge points by shortest diagonal.
  let capMaxOffset=0;
  for(const [x,y,h] of D.cap){
    let best=Infinity;
    for(let i=0;i<D.inner.length;i++){
      const a=D.inner[i],b=D.inner[(i+1)%D.inner.length],dx=b[0]-a[0],dy=b[1]-a[1];
      const t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));
      const d2=(a[0]+dx*t-x)**2+(a[1]+dy*t-y)**2+(a[2]+(b[2]-a[2])*t-h)**2;
      best=Math.min(best,d2)
    }
    capMaxOffset=Math.max(capMaxOffset,Math.sqrt(best))
  }
  if(capMaxOffset>.041)errors.push('roof registration');
  const vectors=T.Vector3,ray=new T.Raycaster(),panel=[outer,inner,glass],records={};
  function through(label,x,Y,z,dx,dz,distance,pieces,expect){
    ray.set(new vectors(x+OX,Y,z+OZ),new vectors(dx,0,dz));ray.far=distance;
    const n=ray.intersectObjects(pieces,false).length;
    (records[label]??=[]).push(n);
    if(!!n!==expect)errors.push(label+' @ '+x.toFixed(2)+','+Y.toFixed(2))
  }
  for(const [x,h,hit] of [[40,31,false],[40,55.68,false],[32.52,44,false],[47.48,44,false],[40,55.72,true],[32.48,44,true],[47.52,44,true],[40,30.48,true]]){
    through('arch.inner',x,h,-58,0,-1,24,panel,hit);
    through('arch.outer',x,h,-83,0,1,25,panel,hit)
  }
  for(const [x,h,hit] of [[40,5.98,false],[40,6.02,true],[34.98,3,true],[45.02,3,true],[35.02,3,false],[44.98,3,false]]){
    through('passage.outer',x,h,15,0,-1,25,panel,hit);
    through('passage.inner',x,h,-10,0,1,25,panel,hit)
  }
  const testShop=(label,s,h,hit)=>{
    const [x,y,nx,ny]=ringAt(s);
    through(label,x+nx,h,-y-ny,-nx,ny,2,[outer],hit)
  };
  for(const [a,b,y0,y1] of holes()){
    const h=(y0+y1)/2;
    testShop('shop.open',(a+b)/2,h,false);testShop('shop.left',a-.03,h,true);
    testShop('shop.right',b+.03,h,true);testShop('shop.upper',(a+b)/2,y1+.03,true)
  }
  // At X=300 the former rear entrance must be solid across the full 2.4 m.
  for(const x of [38.82,40,41.18])through('north.closed',x,1.5,-84,0,1,11,[outer],true);
  const glassCoverage=GLR.map(([lo,hi],f)=>{
    const pos=glass.geometry.attributes.position;
    let minimum=Infinity,maximum=-Infinity,n=0;
    for(let i=0;i<pos.count;i+=3){
      const a=pos.getY(i),b=pos.getY(i+1),c=pos.getY(i+2),mid=(a+b+c)/3;
      if(mid>lo+.00001&&mid<hi-.00001){
        minimum=Math.min(minimum,a,b,c);maximum=Math.max(maximum,a,b,c);n++
      }
    }
    if(!n||minimum<lo-.0001||maximum>hi+.0001)errors.push('glazing '+f);
    return {floor:[...GLASS_F][f]+1,minY:+minimum.toFixed(4),maxY:+maximum.toFixed(4),triangles:n,behindRim:f===3}
  });
  // Test actual decal geometry. The front row of each logo is measured
  // separately from its shadow. Subtract the standoff along each normal.
  const offsets=(mesh,isLogo)=>{
    const {position:p,normal:n,uv}=mesh.geometry.attributes,parts=[];
    let active;
    for(let k=0;k<p.count;k+=6){
      if(isLogo&&uv.getY(k)<.49)continue;
      if(uv.getX(k)<.0001){
        active={start:null,end:null,low:Infinity,high:-Infinity};parts.push(active)
      }
      for(let i=k;i<k+6;i++){
        const d=isLogo?.33:.32,s=ringS(p.getX(i)-d*n.getX(i),-p.getZ(i)+d*n.getZ(i));
        if(uv.getX(i)===0)active.start=s;if(uv.getX(i)===1)active.end=s;
        active.low=Math.min(active.low,p.getY(i));active.high=Math.max(active.high,p.getY(i))
      }
    }
    const rd=x=>+x.toFixed(4);
    return parts.map(a=>{
      const s=(a.start+a.end)/2,[x,y]=ringAt(s);
      return {X:rd(x+OX),Z:rd(OZ-y),height:rd((a.low+a.high)/2),width:rd(a.end-a.start),extent:[rd(a.low),rd(a.high)],s:rd(s)}
    })
  };
  const faces=offsets(target(FMAT.logo),true),screen=offsets(target(FMAT.poster),false);
  if(faces.length!==3||faces.some((p,i)=>Math.abs(p.s-trace.logos[i].s)>.001||Math.abs(p.width-trace.logos[i].w)>.001||Math.abs(p.height-trace.logos[i].y)>.001))errors.push('logo geometry');
  if(screen.length!==1||screen[0].width!==31.5||screen[0].extent[0]!==6.3||screen[0].extent[1]!==30.2)errors.push('screen geometry');
  const shop=checkStorefronts(errors,target),media=checkBillboard(errors,target);
  // Three original roof flats meet the 38 cm stroke at the centre of H.
  // Check corners in the post-merge vertex buffer; independent of metadata.
  const roofPosition=target(MAT.vc).geometry.attributes.position,marked=new Set();
  for(let i=0;i<roofPosition.count;i++){
    const h=roofPosition.getY(i);
    if(h>RZ+.035&&h<RZ+.055)marked.add(key(roofPosition.getX(i),h,roofPosition.getZ(i)))
  }
  let rescueMarkCorners=0;
  for(const [x,y,w,d] of [[38.95,75.54,.38,3.2],[41.05,75.54,.38,3.2],[40,75.55,1.72,.38]]){
    for(const dx of [-.5,.5])for(const dz of [-.5,.5]){
      if(marked.has(key(x+dx*w,y,-69.2+dz*d)))rescueMarkCorners++
    }
  }
  if(rescueMarkCorners!==12)errors.push('H');
  const textures=[...new Set([...Object.values(TX),logoTex,logoLit,posterTex,doorTex])];
  const maxTexture=Math.max(...textures.map(t=>Math.max(t.image.width,t.image.height)));
  if(maxTexture>2048)errors.push('texture size');
  const matches={outer:outerMatches,inner:innerMatches,lining:liningMatches,capMaxOffset:+capMaxOffset.toFixed(6)};
  return {matches,rescueMarkCorners,materialChecks:{faces,screen,glassCoverage,shop,media},rayTests:Object.values(records).reduce((n,r)=>n+r.length,0),rayHits:records,maxTexture,compact}
}
