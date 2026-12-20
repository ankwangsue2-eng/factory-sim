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
  const insideRimPocket195=([x,y,h])=>cellRows.some(r=>r.slot>0&&h-RIM>r.lo-.048&&h-RIM<r.hi+.048&&
   Math.abs((x-r.x)*r.nz+(y+r.z)*r.nx)<r.w/2+.048&&Math.abs((x-r.x)*r.nx-(y+r.z)*r.nz)<.7);
  const seam195=D.inner.filter(insideRimPocket195),untouched195=D.inner.filter(p=>!insideRimPocket195(p));
  if(measure(seam195,lookupInner)||cellRows.filter(r=>r.slot>0).length!==4)errors.push('rim socket');
  const outerMatches=measure(D.outer,lookupOuter),innerMatches=measure(untouched195,lookupInner)+seam195.length;
  const liningMatches=D.lining.filter(([x,h,a,b])=>lookupLining.has(key(x,h,-a))&&lookupLining.has(key(x,h,-b))).length;
  if(outerMatches!==300||innerMatches!==187||liningMatches!==63)errors.push('wall vertices');
  // D.cap holds an independent sampling of the inner roof curve. Native
  // cap() joins the original 300 and 187 edge points by shortest diagonal.
  let capMaxOffset=0;
  if(Math.abs(ROOF_TOP-window.ANS17.roof-1.2)>.0001||Math.abs(RZ-window.ANS17.roof)>.0001||ROOF.edges.length!==74)errors.push('RF deck')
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
    if(f===3&&(Math.abs(minimum-(LV[16]+window.ANS17.low))>.0001||Math.abs(maximum-(LV[16]+window.ANS17.high))>.0001))errors.push('17F glass opening')
    if(!n||minimum<lo-.0001||maximum>hi+.0001)errors.push('glazing '+f);
    return {floor:[...GLASS_F][f]+1,minY:+minimum.toFixed(4),maxY:+maximum.toFixed(4),triangles:n,behindRim:false}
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
  for(const [x,y,w,d] of [[38.95,RZ+.04,.38,3.2],[41.05,RZ+.04,.38,3.2],[40,RZ+.05,1.72,.38]]){
    for(const dx of [-.5,.5])for(const dz of [-.5,.5]){
      if(marked.has(key(x+dx*w,y,-69.2+dz*d)))rescueMarkCorners++
    }
  }
  if(rescueMarkCorners!==12)errors.push('H');
  const textures=[...new Set([...Object.values(TX),logoTex,logoLit,posterTex,doorTex])];
  const maxTexture=Math.max(...textures.map(t=>Math.max(t.image.width,t.image.height)));
  if(maxTexture>2048)errors.push('texture size');
  // Test real camera rays against stone, roof and glass. Each region includes
  // endpoints either side of the privacy break and a sample on the sill.
  const courtyard17=(()=>{
    const cfg=window.ANS17,cg=wallMeshes[5],g=cg.geometry;
    const p=g.attributes.position,flag=g.attributes.blocked17;
    let rays=0,miss=0,clear=0,blocked=0,offPlane=0;
    for(let i=0;i<p.count;i++){
      if(Math.abs(p.getZ(i)+cfg.south)>.0001||p.getY(i)<cfg.base+cfg.low-.0001||p.getY(i)>cfg.base+cfg.high+.0001)offPlane++;
      if(flag.getX(i))blocked++;else clear++
    }
    const cast=new T.Raycaster();
    for(const x of [cfg.west+.08,10,18.18,24.5,30,40,48.02,53.3,62,cfg.privateX-.02,cfg.privateX+.02,71.5,cfg.east-.08]){
      for(const h of [cfg.low-.04,cfg.low+.005,1.62,cfg.high-.005]){
        cast.set(new T.Vector3(OX+x,cfg.base+h,OZ-cfg.south+15),new T.Vector3(0,0,-1));cast.far=15.05;
        const hit=cast.intersectObjects([cg,rim,inner],false)[0];
        const pane=h>cfg.low;
        rays++;
        if(!hit||Math.abs(hit.distance-15)>.001||hit.object!==(pane?cg:inner)||
           (pane&&flag.getX(hit.face.a)!==+(x>cfg.privateX)))miss++
      }
    }
    if(miss||offPlane||!clear||!blocked)errors.push('17F 남쪽 유리·가림 '+miss+'/'+rays);
    return {clear:clear/3,blocked:blocked/3,offPlane,rays,miss,...g.userData.court17}
  })();
  const matches={outer:outerMatches,inner:innerMatches,removedForRecess:seam195.length,lining:liningMatches,capMaxOffset:+capMaxOffset.toFixed(6)};
  return {matches,courtyard17,rescueMarkCorners,materialChecks:{faces,screen,glassCoverage,shop,media},rayTests:Object.values(records).reduce((n,r)=>n+r.length,0),rayHits:records,maxTexture,compact}
}
