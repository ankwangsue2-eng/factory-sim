window.__sp=(full)=>{
 const C=window.B5.C,root=C.scene.parent;if(window.__gs)window.__gs.removeFromParent();
 const g=window.__gs=new T.Group();g.position.set(260,0,18);
 const M=(c,o=1)=>new T.MeshLambertMaterial({color:new T.Color(c).convertSRGBToLinear(),transparent:o<1,opacity:o,side:T.DoubleSide});
 const box=(x0,x1,y0,y1,z0,z1,c)=>{const m=new T.Mesh(new T.BoxGeometry(x1-x0,z1-z0,y1-y0),M(c));m.position.set((x0+x1)/2,(z0+z1)/2,-(y0+y1)/2);m.frustumCulled=false;g.add(m)};
 const bar=(a,b,r,c)=>{const A=new T.Vector3(a[0],a[2],-a[1]),B=new T.Vector3(b[0],b[2],-b[1]),d=B.clone().sub(A);if(d.length()<.01)return;const m=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),8),M(c));m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());m.frustumCulled=false;g.add(m)};
 const r=7/42,st='#E4D9C2',ed='#8E7B58',wd='#805D40',sl='#787C7D';let z=0;
 const L=47.7,R=50.25,S=48.6,N=51.9,w=1.0,out=[];
 const tread=(x0,x1,y0,y1,ax,s)=>{box(x0,x1,y0,y1,z-.16,z,st);const e=.035;
  if(ax=='y')box(x0+.03,x1-.03,s>0?y0:y1-e,s>0?y0+e:y1,z,z+.006,ed);else box(s>0?x0:x1-e,s>0?x0+e:x1,y0+.03,y1-.03,z,z+.006,ed)};
 const land=(x0,x1,y0,y1)=>{if(z>0)box(x0,x1,y0,y1,z-.16,z,st)};
 const seg=[['W',L,L+w],['N'],['E'],['S']];
 const rail=(a,b)=>{bar([a[0],a[1],a[2]+1.0],[b[0],b[1],b[2]+1.0],.025,wd);bar([a[0],a[1],a[2]+.5],[b[0],b[1],b[2]+.5],.012,sl);for(const p of [a,b])bar(p,[p[0],p[1],p[2]+1.0],.018,sl)};
 const il=L+w,ir=R-w,is=S+w,in_=N-w;
 const go=k=>{const z0=z;
  if(k==0){for(let i=0;i<5;i++){z+=r;tread(L,il,is+i*.26,is+(i+1)*.26,'y',1)}z+=r;land(L,il,in_,N);rail([il,is,z0],[il,in_,z])}
  if(k==1){const d=(ir-il)/2;for(let i=0;i<2;i++){z+=r;tread(il+i*d,il+(i+1)*d,in_,N,'x',1)}z+=r;land(ir,R,in_,N);rail([il,in_,z0],[ir,in_,z])}
  if(k==2){for(let i=0;i<5;i++){z+=r;tread(ir,R,in_-(i+1)*.26,in_-i*.26,'y',-1)}z+=r;land(ir,R,S,is);rail([ir,in_,z0],[ir,is,z])}
  if(k==3){const d=(ir-il)/2;for(let i=0;i<2;i++){z+=r;tread(ir-(i+1)*d,ir-i*d,S,is,'x',-1)}z+=r;land(L,il,S,is);rail([ir,is,z0],[il,is,z])}
  out.push([k,+z0.toFixed(2),+z.toFixed(2)])};
 box(L,R,S,N,0,.01,'#CFC2AA');
 const n=full?9:3;for(let i=0;i<n;i++)go(i%4);
 if(!full){const d=(ir-il)/2;} 
 if(full)for(const q of [[47.6,47.7,48.5,52]])0;
 root.add(g);return JSON.stringify(out)};
