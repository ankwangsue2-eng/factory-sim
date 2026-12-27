async ([floors,PORT,outside])=>{
 // 안쪽(층 모형)과 바깥(건물 겉)을 같은 높이로 얇게 잘라 선으로 뽑음. 견주기는 tools/glass_fit_check.py 가 함.
 for(const [k,v] of [['innerWidth',1500],['innerHeight',600],['devicePixelRatio',1]])Object.defineProperty(window,k,{get:()=>v,configurable:true});resize()
 const O=JYP_DATA.outer.map(p=>[p[0],p[1]]),I=JYP_DATA.inner.map(p=>[p[0],p[1]]),HS=[.6,1.5,2.4,3.3,2.05,2.2,2.55,2.7,2.85,3]
 const near=(()=>{ // 곡선 둘레 2.5 m 칸
  const s=new Set();for(const R of [O,I])for(let i=0;i<R.length;i++){const [a,b]=R[i],[c,d]=R[(i+1)%R.length],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/.5));for(let k=0;k<=n;k++){const x=a+(c-a)*k/n,y=b+(d-b)*k/n;for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++)s.add(Math.round(x+u)+','+Math.round(y+v))}}
  return (x,y)=>s.has(Math.round(x)+','+Math.round(y))})()
 const post=(n,o)=>fetch(PORT+'/'+n+'.json',{method:'POST',mode:'no-cors',body:JSON.stringify(o)})
 const M=new T.Matrix4(),IM=new T.Matrix4(),v=new T.Vector3(),r2=q=>Math.round(q*1000)/1000
 function slice(root,levels,withFloor,C){
  // levels: [[이름, 바닥 높이]…] → {이름:{names:[…],cut:{높이:[[x,y,X,Y,이름번호,유리?]…]},floor:[[세모]…]}}
  root.updateMatrixWorld(true);const out={};for(const [k] of levels)out[k]={names:[],cut:Object.fromEntries(HS.map(h=>[h,[]])),floor:[]}
  const idx={}
  // 합친 덩이(R11 …)는 보는 각도에서 등진 면을 그리기 목록에서 뺀다 → 원래 목록 전부로 잰다
  const whole=new Map();for(const a of C?.packed||[]){const l=[];for(const r of a.ranges)if(C.groups[r.layer].visible&&!r.dark)for(let i=r.start;i<r.start+r.L;i++)l.push(a.indices[i]);whole.set(a.mesh,l)}
  root.traverse(o=>{if(!o.isMesh)return;for(let p=whole.has(o)?o.parent:o;p;p=p.parent)if(!p.visible)return
   const g=o.geometry,P=g.attributes.position;if(!P||!P.count)return
   const m=[].concat(o.material)[0],clear=!!(m&&(m.transparent&&m.opacity<.7||/glass|유리|cw/i.test(o.name)))
   let path=o.name;for(let p=o.parent;p&&p!==root&&!path;p=p.parent)path=p.name
   const W=whole.get(o),X=W?{count:W.length,getX:i=>W[i]}:g.index,s=W?0:g.drawRange.start,e=W?W.length:Math.min(X?X.count:P.count,s+g.drawRange.count)
   for(let c=0;c<(o.isInstancedMesh?o.count:1);c++){M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(c,IM);M.multiply(IM)}
    for(let t=s;t+2<e;t+=3){const w=[];for(let j=0;j<3;j++){v.fromBufferAttribute(P,X?X.getX(t+j):t+j).applyMatrix4(M);w.push([v.x-260,18-v.z,v.y])}
     const lo=Math.min(w[0][2],w[1][2],w[2][2]),hi=Math.max(w[0][2],w[1][2],w[2][2])
     for(const [k,lv] of levels){if(hi<lv-.35||lo>lv+4.3)continue
      const O_=out[k];let q=idx[k+path+clear];if(q===undefined){q=O_.names.length;O_.names.push((path||'이름없음')+(clear?' [유리]':''));idx[k+path+clear]=q}
      if(withFloor&&hi<lv+.07&&lo>lv-.12){
       const x0=Math.min(w[0][0],w[1][0],w[2][0]),x1=Math.max(w[0][0],w[1][0],w[2][0]),y0=Math.min(w[0][1],w[1][1],w[2][1]),y1=Math.max(w[0][1],w[1][1],w[2][1]),a=Math.abs((w[1][0]-w[0][0])*(w[2][1]-w[0][1])-(w[2][0]-w[0][0])*(w[1][1]-w[0][1]))
       if(a>.004&&(x1-x0+y1-y0>6||near((x0+x1)/2,(y0+y1)/2)))O_.floor.push([...w.flatMap(p=>[r2(p[0]),r2(p[1])]),q])}
      for(const h of HS){const H=lv+h;if(lo>=H||hi<=H)continue;const z=[]
       for(let j=0;j<3;j++){const a=w[j],b=w[(j+1)%3];if((a[2]>H)!==(b[2]>H)){const u=(H-a[2])/(b[2]-a[2]);z.push(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u)}}
       if(z.length===4&&(near(z[0],z[1])||near(z[2],z[3])||near((z[0]+z[2])/2,(z[1]+z[3])/2))&&Math.hypot(z[2]-z[0],z[3]-z[1])>.004)O_.cut[h].push([...z.map(r2),q])}}}}})
  return out}
 const L=JYP_DATA.levels
 if(outside){const u=slice(building.root.parent,L.slice(0,17).map((h,i)=>[(i+1)+'F',i?h:.29/* 밖 모형의 1층 바닥 높이 */]),false);for(const k in u)await post('out_'+k,u[k])
  await post('curve',{ports:ANS_PORTS26(),doors:ANS_DOORS26().map(d=>({s0:d.s0,s1:d.s1,top:d.top-ANS_LIFT26,w:d.w,k:d.k})),bays26:ANS_BAYS14.map(b=>({s0:b.s0,s1:b.s1,id:b.id})),cells:(window.NOTE195?.cells||[]).map(c=>[c.x,-c.z,c.lo,c.hi,c.w]),outer:JYP_DATA.outer,inner:JYP_DATA.inner,levels:L,bay17:ANS17.bay,passage:JYP_DATA.passage,arch:JYP_DATA.arch,bays:window.ANS_BAYS14?.rows||null,storefront:Object.keys(window).filter(k=>/ANS|BAY|FACADE|WINDOW/.test(k))})}
 const got=[]
 for(const k of floors){
  const q=await enterFloor(k);if(!q){await post('in_'+k,{err:'못 들어감'});continue}
  q.setInside?.(false);const n=parseInt(k),lv=L[n-1];q.pose([300,lv+1,-15,0,1.2,100]);q.render(9.9,true);await boot.frame();await new Promise(r=>setTimeout(r,1500));q.render(9.9,true)
  await post('in_'+k,Object.assign(slice(q.C.scene,[[k,lv]],true,q.C)[k],{holes:window.ANS_HOLES26?.level===n?window.ANS_HOLES26:null}));got.push(k)}
 if(typeof lower!=='undefined'&&lower)leaveB5()
 return got
}
