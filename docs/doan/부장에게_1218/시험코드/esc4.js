window.__esc4=()=>{
 const C=window.B5.C,root=C.scene.parent;if(window.__g4)window.__g4.removeFromParent();
 let hid=[];root.traverse(o=>{if(/Coupled escalators/.test(o.name)){o.visible=false;hid.push(o.name)}});
 const g=window.__g4=new T.Group();g.position.set(260,0,18);let RO=13;
 const M=(c,o=1)=>new T.MeshLambertMaterial({color:new T.Color(c).convertSRGBToLinear(),transparent:o<1,opacity:o,side:T.DoubleSide,depthWrite:o>=1});
 const put=m=>{m.renderOrder=RO;m.frustumCulled=false;g.add(m);return m};
 const box=(x,y,h,w,d,H,c,o)=>{const m=new T.Mesh(new T.BoxGeometry(w,H,d),M(c,o));m.position.set(x,h+H/2,-y);return put(m)};
 const bar=(a,b,r,c)=>{const A=new T.Vector3(a[0],a[2],-a[1]),B=new T.Vector3(b[0],b[2],-b[1]),d=B.clone().sub(A);const m=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),10),M(c));m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());put(m)};
 const geo=p=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([0,1,2,0,2,3].flatMap(i=>[p[i][0],p[i][2],-p[i][1]]),3));q.computeVertexNormals();return q};
 const quad=(p,c,o)=>put(new T.Mesh(geo(p),M(c,o)));
 // pts: [[x,h]...] 4점(아래평면 시작, 비탈 시작, 비탈 끝, 끝)
 function lane(y,x0,x1,x2,x3,h0,h1,arrow){
  const hs=.765,tr=.5,pts=[[x0,h0],[x1,h0],[x2,h1],[x3,h1]];
  for(const q of [-hs,hs])for(let i=0;i<3;i++){const [a,A]=pts[i],[b,B]=pts[i+1];
   const lo=v=>h0>=0?Math.max(0,v-.95):v-.95;
   quad([[a,y+q,A],[b,y+q,B],[b,y+q,lo(B)],[a,y+q,lo(A)]],'#4A4642');
   const r=q*.9;quad([[a,y+r,A+.05],[b,y+r,B+.05],[b,y+r,B+.92],[a,y+r,A+.92]],'#BFD8DE',.28);
   bar([a,y+r,A+.95],[b,y+r,B+.95],.045,'#1B1B1D');bar([a,y+q,A],[b,y+q,B],.045,'#C29A5B')}
  quad([[x1,y-hs,h0-(h0<0?.95:0)],[x1,y+hs,h0-(h0<0?.95:0)],[x2,y+hs,h1-.95],[x2,y-hs,h1-.95]],'#3B3835');
  for(const [a,b,h] of [[x0,x1,h0],[x2,x3,h1]])quad([[a,y-tr,h+.03],[a,y+tr,h+.03],[b,y+tr,h+.03],[b,y-tr,h+.03]],'#8D9093');
  const N=Math.round(Math.abs(x2-x1)/.4),s=Math.sign(x2-x1);
  for(let i=0;i<N;i++){const a=x1+(x2-x1)*i/N,b=x1+(x2-x1)*(i+1)/N,h=h0+(h1-h0)*(i+1)/N;
   quad([[a,y-tr,h],[a,y+tr,h],[b,y+tr,h],[b,y-tr,h]],i%2?'#777B7F':'#6A6E72');
   quad([[a,y-tr,h-(h1-h0)/N],[a,y+tr,h-(h1-h0)/N],[a,y+tr,h],[a,y-tr,h]],'#4F5357');
   quad([[a,y-tr,h+.012],[a,y+tr,h+.012],[a+s*.05,y+tr,h+.012],[a+s*.05,y-tr,h+.012]],'#E6C23A')}
 }
 const arrow=(x,y,d,c)=>{quad([[x-d*.9,y-.16,.035],[x-d*.9,y+.16,.035],[x+d*.15,y+.16,.035],[x+d*.15,y-.16,.035]],c);quad([[x+d*.9,y,.035],[x+d*.1,y+.5,.035],[x+d*.1,y-.5,.035],[x+d*.9,y,.035]],c)};
 // 옛 구멍 메우기 + 새 구멍
 RO=8;box(35.5,9.05,-.02,14.4,3.4,.03,'#6E6F72');
 RO=10;const H=[[31.44,8.05,.02],[39.7,8.05,.02],[39.7,11.11,.02],[31.44,11.11,.02]];
 const hm=new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,depthFunc:T.AlwaysDepth,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'out vec4 c;void main(){c=vec4(.02,.02,.022,1.);gl_FragDepth=.99995;}'});
 put(new T.Mesh(geo(H),hm));
 RO=11;for(const [a,b] of [[0,1],[1,2],[2,3],[3,0]])quad([[H[a][0],H[a][1],0],[H[b][0],H[b][1],0],[H[b][0],H[b][1],-.6],[H[a][0],H[a][1],-.6]],'#B9AE98');
 quad([[25,5,-5],[46,5,-5],[46,14,-5],[25,14,-5]],'#8C8270');
 lane(8.82,42.54,40.10,31.44,31.44,-5,0);
 lane(10.35,28.6,31.04,39.70,39.7,-5,0);
 RO=13;
 for(const y of [8.82])for(const [a,b] of [[29,31.44]])quad([[a,y-.5,.04],[a,y+.5,.04],[b,y+.5,.04],[b,y-.5,.04]],'#8D9093');
 quad([[39.7,9.85,.04],[39.7,10.85,.04],[42.2,10.85,.04],[42.2,9.85,.04]],'#8D9093');
 const gl=(p,q)=>{quad([[...p,.03],[...q,.03],[...q,1.02],[...p,1.02]],'#BFD8DE',.3);bar([...p,1.05],[...q,1.05],.035,'#C29A5B')};
 gl([29.2,8.06],[39.7,8.06]);gl([39.7,8.06],[39.7,9.55]);gl([39.7,9.6],[42,9.6]);gl([39.7,11.11],[42,11.11]);gl([29.2,9.58],[31.4,9.58]);
 lane(10.35,29,31.44,43.56,46,0,7);lane(11.88,29,31.44,43.56,46,0,7);
 arrow(28.2,8.82,-1,'#19A35B');arrow(28.2,10.35,1,'#19A35B');arrow(28.2,11.88,-1,'#D23B33');arrow(43,10.35,-1,'#D23B33');
 box(48,10.45,6.8,4,5.1,.2,'#8F8468');box(48,22,6.8,3.8,18,.2,'#8F8468');
 const rl=(a,b)=>{quad([[...a,7.02],[...b,7.02],[...b,8.05],[...a,8.05]],'#BFD8DE',.3);bar([...a,8.08],[...b,8.08],.04,'#C29A5B')};
 rl([46,7.9],[50,7.9]);rl([50,7.9],[50,31]);rl([46.1,13],[46.1,31]);
 root.add(g);return hid.join('|')};
