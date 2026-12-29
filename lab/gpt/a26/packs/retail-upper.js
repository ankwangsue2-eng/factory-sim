// Sky museum, cultural centre, offices and dining. Dimensions are in plan metres.
// 미디어아트관(광수 12/29 09:49·10:30): 문 없는 남쪽 벽이 정면 스크린, 의자는 모두 남쪽, 드나드는 문은 동쪽 2.4 m 하나(북쪽 문·매표 유리 칸 없앰). 장부 47
// 자리(도면 m): 긴 의자 = [가운데 x, y, 자리 수], 휠체어 = [가운데 x, y], glow = 바닥 빛 띠 길이. 층 자료 floor-11F(items)·12F(below) 4300번대와 같아야 함(검사 stair_plate_check ⑧)
// 끄기 &seat43=0: 스크린·빛 띠·어두운 벽만 옛 화면판으로(의자는 그대로)
window.Seat43=(()=>{
 const {PI,max,min}=Math,W1=.6,DEEP=.58,H=.42
 const plan={benches:[[13.15,52.85,3],[15.25,52.85,4],[12.85,54.58,5],[13.05,56.31,5]],wheels:[[11.8,52.44],[14.8,54.17]],glow:2.9}
 const on=!/[?&]seat43=0(?:&|$)/.test(globalThis.location?.search||'')
 const SCREEN={x0:8.2,x1:16.8,z0:.35,z1:3.65,X0:8.13,X1:16.87,Z0:.25,Z1:3.72,y:49.16} // 영상과 테두리(옆벽 영상 면·11층 벽 영상 위 끝에 맞춤)
 const seats=p=>p.benches.flatMap(([x,y,n])=>Array.from({length:n},(_,i)=>[x+(i-(n-1)/2)*W1,y])) // 모두 남쪽을 봄
 const lin=(T,c)=>new T.Color(c).convertSRGBToLinear()
 const mesh=(C,T,name,pos,idx,extra,mat)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));for(const [k,v,n]of extra)g.setAttribute(k,new T.Float32BufferAttribute(v,n));g.setIndex(idx);g.computeVertexNormals();const m=C.add(new T.Mesh(g,mat),true)/* 따로 그림: 층을 합칠 때 양쪽 면이 되어 뒤에서 검은 판으로 보였음 */;m.name=name;return m}
 // 정면 스크린과 앞 바닥에 비친 빛. 뒤(남쪽)에서는 안 보이는 한쪽 면
 function screen(C,T,h,tex){
  if(!on)return
  const S=SCREEN,U=x=>.04+(S.x1-x)/(S.x1-S.x0)*.92,V=z=>.12+(z-S.z0)/(S.z1-S.z0)*.63
  const wall=(x0,x1,z0,z1,y,name,mat)=>mesh(C,T,name,[x1,h+z0,-y,x0,h+z0,-y,x0,h+z1,-y,x1,h+z1,-y],[0,1,2,0,2,3],[['uv',[U(x1),V(z0),U(x0),V(z0),U(x0),V(z1),U(x1),V(z1)],2]],mat)
  wall(S.X0,S.X1,0,S.Z1,49.09,'미디어아트관 정면 벽 43',new T.MeshBasicMaterial({color:lin(T,'#161925')}))
  const film=new T.MeshBasicMaterial({map:tex});film.color.setScalar(1.6);wall(S.x0,S.x1,S.z0,S.z1,S.y,'미디어아트관 정면 스크린 43',film)
  const bar=(x0,x1,z0,z1,y1,c)=>{const m=C.box((x0+x1)/2,(49.1+y1)/2,h+z0,x1-x0,y1-49.1,z1-z0,c);m.userData.wall18='S'},line=C.glow('#FFE3B0',.8),t=.03
  for(const [a,b]of [[S.X0,S.x0],[S.x1,S.X1]])bar(a,b,S.Z0,S.Z1,49.185,'#0E1118')
  bar(S.x0,S.x1,S.Z0,S.z0,49.185,'#0E1118');bar(S.x0,S.x1,S.z1,S.Z1,49.185,'#0E1118')
  bar(S.x0,S.x0+t,S.z0,S.z1,49.19,line);bar(S.x1-t,S.x1,S.z0,S.z1,49.19,line);bar(S.x0+t,S.x1-t,S.z0,S.z0+t,49.19,line);bar(S.x0+t,S.x1-t,S.z1-t,S.z1,49.19,line)
  // 바닥 빛 띠: 멀어지며 사라짐. 계단 앞(x 9.55 서쪽)은 y 51.5 에서 끝남
  const L=plan.glow,K=[[0,1],[.48,1],[.74,.5],[1,0]],X=[[S.x0,min(L,2.4)],[9.55,min(L,2.4)],[10.4,L],[S.x1,L]],pos=[],uv=[],col=[],wash=[],idx=[]
  for(const [x,l]of X)for(const [k,a]of K){const d=k*l;pos.push(x,h+.04,-(49.1+d));uv.push(U(x),V(.1+1.2*d));col.push(a,a,a);const w=1-k;wash.push(.035*w,.056*w,.084*w)}
  for(let i=0;i<X.length-1;i++)for(let j=0;j<K.length-1;j++){const a=i*K.length+j,b=a+K.length;idx.push(a,b,b+1,a,b+1,a+1)}
  const add=o=>new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,...o}),lit=add({map:tex});lit.color.setScalar(1.7)
  mesh(C,T,'미디어아트관 스크린 빛 띠 43',pos,idx,[['uv',uv,2],['color',col,3]],lit).renderOrder=1
  mesh(C,T,'미디어아트관 스크린 빛 번짐 43',pos,idx,[['color',wash,3]],add({})).renderOrder=1
 }
 function draw(C,T,f,h){
  const sp=[],su=[],si=[]
  // 의자: 앞 의자(floor-11F.js benchFit)의 방석 모형(pad·둥근 받침·가장자리 바느질 줄)과 짜임 천·나뭇결 음영을 그대로 옮겨 씀(광수 12/29 11:18 "질감이나 이런 느낌"). 12층 보기에는 그 묶음이 없어 여기 한 벌로 두 층을 그림
  const {TA,FAB,GRAIN,coal,ink,nut,brass,shop,kit,pair}=window.Craft43(C,T,h),near=shop(),far=shop()
  plan.benches.forEach(([x,y,n],k)=>{
   const w=n*W1
   for(const [g,small]of [[near,false],[far,true]]){
    const {box,rounded,pad}=kit(g,x,y)
    for(let j=0,m=Math.max(2,Math.round(w/1.2)+1);j<m;j++){const u=(j/(m-1)-.5)*(w-.36);box(u,.01,.012,.045,.40,.158,coal);box(u,.01,0,.06,.43,.013,ink)} // 떠 있는 발
    box(0,.012,.17,w-.06,.46,.075,coal);if(!small)box(0,.243,.2,w-.06,.004,.006,'#8A744F',3.1)
    box(0,-.2705,.17,w-.004,.035,.545,nut);box(0,-.2705,.715,w-.004,.024,.012,brass,3.1) // 나무 등판, 얇은 윗선
    for(let j=0;j<n;j++){const u=(j-(n-1)/2)*W1,c=['#525168','#55536B','#4F4E64'][(j+k)%3],s=(j+k)%2*3
     if(small)box(u,.018,.245,.585,.50,.05,ink);else rounded(u,.018,.245,.592,.512,.05,ink,.03,2)
     pad(u,.02,.292,.594,.53,H-.292+.004,c,s,false,small);pad(u,-.249,.405,.59,.312,.082,c,s,true,small)}}
   const l=x-w/2,r=x+w/2,s=y-DEEP/2,b=y+DEEP/2,o=.14,c=.1,g=[[l-o,s-o,0],[r+o,s-o,0],[r+o,b+o,0],[l-o,b+o,0],[l+c,s+c,1],[r-c,s+c,1],[r-c,b-c,1],[l+c,b-c,1]],q=sp.length/3
   for(const [u,v,a]of g){sp.push(u,h+.042,-v);su.push(a,.5)}for(let i=0;i<4;i++){const j=(i+1)%4;si.push(q+i,q+j,q+4+j,q+i,q+4+j,q+4+i)}si.push(q+4,q+5,q+6,q+4,q+6,q+7)})
  pair('미디어아트관 의자 43',near,far)
  const flat=(tex,o)=>new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,...o}),sheet=(w,t)=>{const c=document.createElement('canvas');c.width=w;c.height=t;return [c,c.getContext('2d')]}
  const [sv,q]=sheet(64,4),fade=q.createLinearGradient(0,0,64,0);for(const [k,a]of [[0,0],[.2,.07],[.45,.34],[.67,.68],[1,.85]])fade.addColorStop(k,`rgba(8,9,20,${a})`);q.fillStyle=fade;q.fillRect(0,0,64,4);const shade=new T.CanvasTexture(sv);shade.encoding=T.sRGBEncoding
  mesh(C,T,'미디어아트관 의자 그림자 43',sp,si,[['uv',su,2]],flat(shade)).renderOrder=2
  // 휠체어 자리: 폭 0.9 × 길이 1.4, 스크린 쪽(남쪽) 변만 굵고 밝게. 그림은 위가 북쪽
  const [cv,x]=sheet(180,280);x.lineCap=x.lineJoin='round';x.strokeStyle=x.fillStyle='#9FB6CC';x.globalAlpha=.55;x.lineWidth=8;x.strokeRect(5,5,170,270);x.globalAlpha=.8;x.fillStyle='#E8F2FA';x.fillRect(0,260,180,20)
  x.globalAlpha=.7;x.lineWidth=9;x.translate(24,58);x.beginPath();x.arc(66,14,10,0,7);x.fill();x.strokeStyle='#C9DCE6';x.beginPath();x.moveTo(64,34);x.lineTo(68,68);x.lineTo(98,68);x.lineTo(112,100);x.moveTo(66,48);x.lineTo(92,48);x.stroke();x.beginPath();x.arc(66,80,28,-2.1,-5.85,true);x.stroke()
  const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;const mark=flat(tex,{polygonOffsetFactor:-3})
  for(const [X,Y]of plan.wheels){const g=new T.PlaneGeometry(.9,1.4);g.rotateX(-PI/2);g.translate(X,h+.043,-Y);const m=C.add(new T.Mesh(g,mark),true);m.name='미디어아트관 휠체어 자리 43';m.renderOrder=2}
  if(C.upper20Report)C.upper20Report.seat43={스크린:on,자리:seats(plan).length,휠체어:plan.wheels.length,세모:[near.i.length/3,far.i.length/3]}
 }
 return {on,plan,SCREEN,seats,draw,screen,mesh}
})()
// 미디어아트관 가구·계단이 함께 쓰는 만들기 틀: 앞 의자(floor-11F.js)의 천·나무·쇠 음영과 부풀린 방석, 깎은 상자·봉·손잡이
window.Craft43=(C,T,h)=>{
  const {PI,max,min}=Math
  const TA=PI*2,FAB=3.23,GRAIN=3.55,WOOD=3.55,WOODX=3.7,METAL=3.1,STONE=3.9,coal='#23282F',ink='#17191E',nut='#5B4438',brass='#B99764'
  const rgb=c=>{const n=parseInt(c.slice(1),16);return [(n>>16)/255,(n>>8&255)/255,(n&255)/255]},tint=(c,f)=>rgb(c).map(v=>min(1,v*f))
  const shop=()=>({p:[],n:[],c:[],i:[]})
  const kit=(g,X,Y)=>{ // u 동쪽, v 앞(남쪽), z 위
   const at=(u,v,z)=>new T.Vector3(X+u,h+z,-(Y-v))
   const push=(p,n,c,fx)=>{g.p.push(p.x,p.y,p.z);g.n.push(n.x,n.y,n.z);g.c.push(...c,fx);return g.p.length/3-1}
   const face=(pts,c,fx,out)=>{const n=pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0])).normalize();if(out&&n.dot(out)<0)n.negate();const k=pts.map(p=>push(p,n,c,fx));for(let j=1;j<k.length-1;j++)g.i.push(k[0],k[j],k[j+1])}
   const loft=(grid,c,fx,closed=true)=>{const n=grid[0].length,L=grid.length,mid=new T.Vector3();for(const r of grid)for(const q of r)mid.add(q);mid.multiplyScalar(1/(n*L))
    const k=grid.map((r,j)=>r.map((q,i)=>{const N=r[(i+1)%n].clone().sub(r[(i+n-1)%n]).cross(grid[min(j+1,L-1)][i].clone().sub(grid[max(j-1,0)][i])).normalize();if(closed&&N.dot(q.clone().sub(mid))<0)N.negate();const f=j===0?.76:j===1&&L>3?.91:j===L-1?1.035:1;return push(q,N,c.map(v=>v*f),fx)}))
    for(let j=0;j+1<L;j++)for(let i=0;i<n;i++){const m=(i+1)%n;g.i.push(k[j][i],k[j][m],k[j+1][m],k[j][i],k[j+1][m],k[j+1][i])}}
   const box=(u,v,z,W,D,H,c,fx=GRAIN)=>{const x=W/2,y=D/2,q=(a,b,e)=>at(u+a*x,v+b*y,z+e*H),V=(a,b,e)=>new T.Vector3(a,e,b);c=rgb(c)
    face([q(-1,1,0),q(1,1,0),q(1,1,1),q(-1,1,1)],c,fx,V(0,1,0));face([q(-1,-1,0),q(1,-1,0),q(1,-1,1),q(-1,-1,1)],c,fx,V(0,-1,0));face([q(-1,-1,0),q(-1,1,0),q(-1,1,1),q(-1,-1,1)],c,fx,V(-1,0,0));face([q(1,-1,0),q(1,1,0),q(1,1,1),q(1,-1,1)],c,fx,V(1,0,0));face([q(-1,1,1),q(1,1,1),q(1,-1,1),q(-1,-1,1)],c,fx,V(0,0,1))}
   const rounded=(u,v,z,W,D,Z,c,rad,n=1)=>{const R=min(W*.47,D*.47,rad),q=min(Z*.19,R*.45,.009);c=rgb(c);const grid=[[0,q],[q,0],[Z-q,0],[Z,q]].map(([t,k])=>{const r=[];for(let j=0;j<4;j++)for(let l=0;l<=n;l++){const a=PI*(j+l/n)*.5;r.push(at(u+(j===0||j===3?1:-1)*(W/2-R)+(R-k)*Math.cos(a),v+(j<2?-1:1)*(D/2-R)-(R-k)*Math.sin(a),z+t))}return r});loft(grid,c,GRAIN);face(grid.at(-1),c,GRAIN,new T.Vector3(0,1,0))}
   const pad=(u,v,z,X,Y,L,c,style,up,small)=>{
    const mm=small?12:20,pw=x=>Math.sign(x)*Math.pow(Math.abs(x),small?.33:.29)
    const pt=(i,s,l)=>{const a=i*TA/mm,px=pw(Math.cos(a))*s,py=pw(Math.sin(a))*s,y=py*Y*.5,x=px*X*.5,t=L*l+Math.sin(a*4+style)*.0026*s*(l>.7?1:.16);return up?at(u+x,v+t-.041*(y/Y+.5),z+y+Y/2):at(u+x,v-y,z+t)}
    const ring=(s,l)=>Array.from({length:mm},(_,i)=>pt(i,s,l)),col=rgb(c),grid=(small?[[.9,0],[1,.55],[.95,.92],[.6,1]]:[[.896,0],[.985,.126],[1,.51],[.98,.825],[.926,.97],[.634,1.03],[.29,up?1.05:.99]]).map(q=>ring(...q)),out=up?new T.Vector3(0,0,1):new T.Vector3(0,1,0)
    loft(grid,col,FAB);face(grid.at(-1),col.map(v=>v*1.035),FAB,out)
    if(small)return
    const rim=Array.from({length:mm},(_,j)=>pt(j,.986,.81)),r=.0046 // 가장자리 줄(파이핑)
    loft([0,1,2,3].map(q=>rim.map((p,j)=>{const t=rim[(j+1)%mm].clone().sub(rim[(j+mm-1)%mm]).normalize(),o=t.clone().cross(out).normalize(),b=q*TA/4;return p.clone().addScaledVector(o,r*Math.cos(b)).addScaledVector(out,r*Math.sin(b))})).concat([rim.map((p,j)=>{const t=rim[(j+1)%mm].clone().sub(rim[(j+mm-1)%mm]).normalize();return p.clone().addScaledVector(t.clone().cross(out).normalize(),r)})]),tint(c,1.22),FAB,false)
    if(!up){const n=Math.floor(X/.037);for(let j=0;j<n;j++){const p=((j+.5)/n-.5)*.73,e=z+L*.6;face([at(u+X*p-.0055,v+Y*.503,e),at(u+X*p+.0055,v+Y*.503,e),at(u+X*p+.0055,v+Y*.503,e+.0025),at(u+X*p-.0055,v+Y*.503,e+.0025)],tint(c,1.45),FAB,new T.Vector3(0,0,1))}} // 앞면 바늘땀
    const e=up?at(u,v+L*1.055-.0205,z+Y/2):at(u,v,z+L*.995);face(Array.from({length:8},(_,j)=>e.clone().add(up?new T.Vector3(.011*Math.cos(j*TA/8),.011*Math.sin(j*TA/8),0):new T.Vector3(.012*Math.cos(j*TA/8),0,.011*Math.sin(j*TA/8)))),tint(c,.72),FAB,out) // 가운데 단추
   }
   // 도면 자리(x, y, z)로 바로 놓는 조각: 상자(윗모서리 깎기 e) · 옆모양 판 · 봉 · 꺾인 손잡이
   const N3=(x,y,z)=>new T.Vector3(x,z,-y),P3=p=>N3(p[0],p[1],p[2]+h)
   const block=(x0,x1,y0,y1,z0,z1,c,fx,e=0)=>{const b=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],t=[[x0+e,y0+e],[x1-e,y0+e],[x1-e,y1-e],[x0+e,y1-e]],O=[[0,-1],[1,0],[0,1],[-1,0]],k=rgb(c),lit=k.map(v=>min(1,v*1.18))
    b.forEach((a,i)=>{const d=b[(i+1)%4],[ox,oy]=O[i];face([P3([...a,z0]),P3([...d,z0]),P3([...d,z1-e]),P3([...a,z1-e])],k,fx,N3(ox,oy,0));if(e)face([P3([...a,z1-e]),P3([...d,z1-e]),P3([...t[(i+1)%4],z1]),P3([...t[i],z1])],lit,fx,N3(ox,oy,1))});face(t.map(q=>P3([...q,z1])),k,fx,N3(0,0,1))}
   const plate=(L,x0,x1,c,fx)=>{const k=rgb(c),V=L.map(q=>new T.Vector2(...q)),tri=T.ShapeUtils.triangulateShape(V,[]),n=L.length
    for(const [x,s]of [[x0,-1],[x1,1]])for(const t of tri)face(t.map(i=>P3([x,...L[i]])),k,fx,N3(s,0,0))
    const cw=T.ShapeUtils.area(V)<0?1:-1;for(let i=0;i<n;i++){const a=L[i],b=L[(i+1)%n];if(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-5)continue;face([P3([x0,...a]),P3([x1,...a]),P3([x1,...b]),P3([x0,...b])],k.map(v=>min(1,v*1.2)),fx,N3(0,-(b[1]-a[1])*cw,(b[0]-a[0])*cw))}}
   const round=(o,q,A,B,r,R,c,fx,n)=>{const g0=[o,q].map(m=>Array.from({length:n},(_,i)=>{const t=(i+.5)*TA/n,d=A.clone().multiplyScalar(Math.cos(t)*r).addScaledVector(B,Math.sin(t)*R);return push(m.clone().add(d),A.clone().multiplyScalar(Math.cos(t)/r).addScaledVector(B,Math.sin(t)/R).normalize(),c,fx)}));for(let i=0;i<n;i++){const j=(i+1)%n;g.i.push(g0[0][i],g0[0][j],g0[1][j],g0[0][i],g0[1][j],g0[1][i])}}
   const rod=(p,q,r,c,fx,n=8)=>{const a=P3(p),b=P3(q),t=b.clone().sub(a).normalize(),A=t.clone().cross(Math.abs(t.y)>.9?N3(1,0,0):N3(0,0,1)).normalize(),B=t.clone().cross(A),k=rgb(c);round(a,b,A,B,r,r,k,fx,n);for(const [m,s]of [[a,-1],[b,1]])face(Array.from({length:n},(_,i)=>{const w=(i+.5)*TA/n;return m.clone().addScaledVector(A,r*Math.cos(w)).addScaledVector(B,r*Math.sin(w))}),k,fx,t.clone().multiplyScalar(s))}
   const pipe=(L,r,R,c,fx,n)=>{const S=[L[0]];for(let i=1;i<L.length-1;i++){const [a,b,d]=[L[i-1],L[i],L[i+1]],go=(u,m)=>{const l=Math.hypot(...u.map((v,j)=>v-b[j]));return b.map((v,j)=>v+(u[j]-v)*m/l)},p=go(a,.09),q=go(d,.09);for(let t=0;t<=4;t++){const w=t/4;S.push(b.map((v,j)=>(1-w)*(1-w)*p[j]+2*w*(1-w)*v+w*w*q[j]))}}S.push(L.at(-1))
    const X=N3(1,0,0),k=rgb(c),V=S.map(P3),ring=V.map((o,m)=>{const t=V[Math.min(m+1,V.length-1)].clone().sub(V[Math.max(m-1,0)]).normalize(),B=X.clone().cross(t).normalize();return Array.from({length:n},(_,i)=>{const w=(i+.5)*TA/n;return push(o.clone().addScaledVector(X,Math.cos(w)*r).addScaledVector(B,Math.sin(w)*R),X.clone().multiplyScalar(Math.cos(w)/r).addScaledVector(B,Math.sin(w)/R).normalize(),k,fx)})});for(let m=0;m+1<ring.length;m++)for(let i=0;i<n;i++){const j=(i+1)%n,a=ring[m],b=ring[m+1];g.i.push(a[i],a[j],b[j],a[i],b[j],b[i])}}
   return {box,rounded,pad,block,plate,rod,pipe}
  }
  const cloth=new T.ShaderMaterial({name:'미디어아트관 천·나무 43',side:T.DoubleSide,vertexShader:`attribute vec4 tone43;varying vec4 tint;varying vec3 surf,loc,wld;void main(){tint=tone43;surf=normal;loc=vec3(position.x,position.y-${h.toFixed(3)},position.z);vec4 P=modelMatrix*vec4(position,1.);wld=P.xyz;gl_Position=projectionMatrix*viewMatrix*P;}`,
   fragmentShader:`varying vec4 tint;varying vec3 surf,loc,wld;void main(){vec3 N=normalize(surf),P=loc,E=isOrthographic?normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])):normalize(cameraPosition-wld);float k=tint.a,fill=.893+.128*N.y+.056*dot(N,vec3(.48,.65,.56));
    float grazing=1.-clamp(dot(N,E),0.,1.);vec2 pl=vec2(P.x+P.z,P.y+.34*P.x-.62*P.z);float dx=max(length(dFdx(pl)),length(dFdy(pl))),atten=1.-smoothstep(.002,.012,dx),vein=sin(14.*pl.y+2.*sin(4.*pl.x)+.7*sin(18.*pl.y));
    if(k<3.18){fill+=.165*grazing*grazing+.195*smoothstep(.54,.95,reflect(-E,N).y)+.061*sin(pl.y*730.)*atten;}
    else if(k<3.42){float a=pl.y*740.,b=pl.x*578.,linen=sin(a+.72*sin(b))*.063+sin(b-.56*cos(a))*.052,flock=fract(sin(dot(floor(pl*327.),vec2(51.113,83.059)))*3758.545);fill+=.065*grazing+.012*vein+.012*sin(62.*pl.x+vein)+atten*(linen+.116*(flock-.5));}
    else if(k>3.8){vec2 q=abs(N.y)>.67?P.xz:vec2(P.x+P.z,P.y*1.7);vec2 c0=floor(q*160.),c1=floor(q*430.);float g0=fract(sin(dot(c0,vec2(51.113,83.059)))*3758.545),g1=fract(sin(dot(c1,vec2(37.71,91.33)))*4375.85),far=1.-smoothstep(.004,.02,dx);fill+=.035*sin(5.*q.x+2.*sin(3.1*q.y))*sin(4.3*q.y+1.7*sin(2.3*q.x))+.05*grazing+atten*.22*(g1-.5)+far*(.11*(g0-.5)+.20*step(.955,g0));}
    else{vec2 uv=abs(N.y)>.67?P.xz:pl;if(k<3.65)uv=uv.yx;float r=uv.y+.019*sin(uv.x*4.+sin(uv.y*6.))+.004*cos(13.*uv.x+uv.y*31.),f=sin(195.*r+2.8*sin(22.*r))+sin(72.*r);fill+=.034*sin(38.*r+sin(uv.x*7.))+(1.-smoothstep(.006,.031,dx))*(.035*f+.013*sin(349.*r))+.07*grazing*grazing;}
    gl_FragColor=vec4(pow(max(vec3(0.),tint.rgb*fill),vec3(2.2)),1.);
    #include <encodings_fragment>
   }`})
  const build=(g,name)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(g.p,3));q.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));q.setAttribute('tone43',new T.Float32BufferAttribute(g.c,4));q.setIndex(g.i);const m=C.add(new T.Mesh(q,cloth),true);m.name=name;return m}
  // 가까이(폭 17 m 안)는 고운 모형, 멀면 가벼운 모형
  const pair=(name,near,far,tiny)=>{const fine=build(near,name),plain=build(far,name+' 멀리'),bits=tiny&&build(tiny,name+' 홈·나사'),old=C.upper19View;for(const o of [fine,plain,bits])if(o)o.userData.keep26=true;plain.visible=false;C.upper19View=function(cam,span){old?.apply(this,arguments);fine.visible=!(span>17);plain.visible=!fine.visible;if(bits)bits.visible=!(span>7.5)/* 3 mm 홈은 멀면 점으로 자글거림 */};return [fine,plain]}
  return {TA,FAB,GRAIN,WOOD,WOODX,METAL,STONE,coal,ink,nut,brass,shop,kit,pair}
}
// 미디어아트관 서쪽 안 계단 꾸미기(광수 12/29 12:37 "미디어아트답게 계단도"). 기본 끔 — &stair43=a 물길(검은 돌 + 단을 타고 내려오는 영상 물줄기) · &stair43=b 밤나무 + 남보라 카펫. 장부 48
// 자리·폭·단 수·높이·윗면 높이(단 + .023)는 옛 계단 그대로. 동쪽(큰 전시실) 계단은 안 건드림. 숫자는 도면 m: x 동쪽, y 북쪽, z 11층 바닥에서
window.Stair43=(()=>{
 const {min,max,floor,round}=Math,q=globalThis.location?.search||'',ON=''
 const mode=/[?&]media43=0(?:&|$)/.test(q)?'':((/[?&]stair43=([ab0])(?:&|$)/.exec(q)||[])[1]||ON).replace('0','')
 const K=.175/.27,RUN=[[53.06,0],[57.53,2.1]],W0=8.112,W1=9.546,TOP=.023
 const line=y=>y<56.03?.175+(y-53.06)*K:y<57.53?2.1:2.1+(y-57.53)*2.1/2.97 // 손잡이·윗난간이 따라가는 선(옛 난간과 같음)
 const step=y=>{for(const [Y,r]of [...RUN].reverse())if(y>=Y)return r+TOP+.175*min(12,floor((y-Y)/.27+1e-6)+1);return 0}
 // 옆판·걸레받이 띠: 단 안쪽 모서리 선에서 a~b
 const band=(a,b)=>{const u=z=>[[53.06,z],[56.03,1.925+z]],Z=1.925+b,L=[[53.06,b],[56.03,Z],[max(56.04,57.53-(2.1+b-Z)/K),Z],[60.5,4.025+b]],B=[[60.5,4.025+a],[57.53,2.1+a],[53.06+2.1/K,2.1+a],[53.06-min(0,a)/K,max(0,a)]];if(a<0)B.push([53.06,0]);return [...L,...B]}
 function draw(C,T,f,h,tex,mesh){
  const END=f===12?.045:0 // 12층 장면은 바닥판 앞면이 y 60.46 까지 나와 마지막 앞판·끝선을 그 앞에 붙임
  if(!mode)return
  const {shop,kit,pair,WOODX,WOOD,FAB,METAL,STONE}=window.Craft43(C,T,h),near=shop(),far=shop(),tiny=shop(),A=mode==='a',bit=kit(tiny,0,0)
  for(const [g,fine]of [[near,true],[far,false]]){
   const {block,plate,rod,pipe}=kit(g,0,0),e=fine?.004:0
   const nose=(y,z)=>{ // 단 끝선(빛나지 않는 쇠, 미끄럼 홈, 나사)
    if(A){block(8.15,9.496,y-.0135,y+.033,z-.008,z+.002,'#6E7480',METAL,fine?.0015:0);if(fine){for(const d of [.006,.014,.022])bit.block(8.17,9.476,y+d-.012,y+d-.009,z,z+.0034,'#3E434D',METAL);for(const x of [8.2,8.8,9.4])bit.rod([x,y+.024,z],[x,y+.024,z+.0036],.0045,'#4A4F5A',METAL,8)}}
    else{block(8.112,W1,y-.0135,y+(fine?.023:.026),z-.024,z+.001,'#957A4E',METAL,fine?.002:0);if(fine){for(const d of [.011,.021])bit.block(8.132,9.526,y-.012+d,y-.008+d,z,z+.0028,'#17191E',METAL);for(let i=0;i<5;i++){const x=8.162+i*.3335;bit.rod([x,y+.0165,z],[x,y+.0165,z+.003],.004,'#6F5C3E',METAL,8)}}}}
   const rug=(y0,y1,z)=>{block(8.35,9.31,y0,y1,z-.01,z+.002,'#403D52',FAB,fine?.003:0);for(const x of [8.344,9.31])block(x,x+.006,y0,y1,z-.01,z+.0026,'#7A6645',METAL)}
   const stone=['#262934','#23262F','#292C37','#252832'],wood=['#543F35','#4E3B31','#594439']
   RUN.forEach(([Y,r],n)=>{for(let j=0;j<12;j++){
    const y=Y+j*.27-(n&&j===11?END:0),z=r+(j+1)*.175
    if(j<11){
     if(A)block(W0,W1,y-.012,y+.27,z,z+TOP,stone[(j*3+n)%4],STONE,e)
     else{block(8.112,W1,y+(fine?.0235:.02),y+.27,z,z+TOP,wood[(j+n)%3],WOODX,fine?.002:0);rug(y+.027,y+.261,z+TOP)}
     nose(y,z+TOP)
    }
    if(A)block(W0,W1-.003,y-.004,y+.007,z-.175,z,'#0C0E15',METAL)
    else{block(8.112,W1,y-.004,y+.009,z-.175,z,'#3A2D2E',WOODX);block(8.35,9.31,y-.0085,y-.004,z-.152,z-.004,'#353245',FAB);if(fine)for(const x of [8.344,9.31])block(x,x+.006,y-.009,y-.004,z-.152,z-.004,'#8A744F',METAL)}
   }})
   // 계단참
   if(A)for(let i=0;i<2;i++)block(W0,W1,56.018+i*.757,56.018+(i+1)*.757-(i?0:.004),2.1,2.123,stone[i+1],STONE,e)
   else{for(let i=0;i<5;i++)block(8.112,W1,56.053+i*.2954,56.053+(i+1)*.2954-.003,2.1,2.123,wood[i%3],WOODX,fine?.002:0);rug(56.057,57.52,2.123)}
   nose(56.03,2.123)
   // 12층 바닥 앞 끝
   nose(60.5-END,4.224);if(!A)block(8.112,W1,60.523-END,60.643,4.19,4.2245,wood[0],WOODX,fine?.002:0)
   // 벽 쪽 걸레받이, 방 쪽 옆판
   plate(band(-.02,A?.25:.30),8.111,A?8.121:8.124,A?'#0C0E15':'#33272A',A?METAL:WOOD)
   plate(band(-.235,A?.012:.228),9.552,9.562,A?'#1F222C':'#262B33',METAL)
   if(fine){
    const low=a=>[[53.06-a/K,0],[53.06+2.1/K,2.1+a],[57.53,2.1+a],[60.5,4.025+a]]
    plate([...low(-.217),...low(-.226).reverse()],9.5615,9.5635,A?'#4A4F5A':'#8A744F',METAL)
    for(let y=53.45;y<60.4;y+=.54){const z=(y<56.03?(y-53.06)*K:y<57.53?1.98:2.1+(y-57.53)*K)+(A?-.09:.02);rod([9.562,y,z],[9.565,y,z],.011,A?'#5A606D':'#8A744F',METAL,10);rod([9.565,y,z],[9.566,y,z],.005,'#17191E',METAL,6)}}
   // 난간: 기둥(발판·나사까지), 손잡이는 벽·유리에서 .05 떼어 손이 들어가게(옛것은 틈 .005, 유리를 뚫고 있었음)
   const at=(i,Y)=>Y+(i+.5)*.27,posts=(A?[0,2,4,6,8,10]:[1,5,9]).flatMap(i=>[at(i,53.06),at(i,57.53)]).concat(A?[56.45,57.1]:[56.3,57.3])
   for(const y of posts){const b=step(y),z=line(y)
    if(A){rod([9.528,y,b],[9.528,y,z+1.19],.017,'#3A3F4B',METAL,fine?10:6);if(fine){rod([9.521,y,b],[9.521,y,b+.010],.026,'#3A3F4B',METAL,14);for(const s of [-1,1])rod([9.506,y+s*.013,b+.01],[9.506,y+s*.013,b+.013],.004,'#7F8592',METAL,6)}}
    else{block(9.531,9.543,y-.025,y+.025,b,z+1.19,'#2B3038',METAL);if(fine){block(9.50,9.545,y-.04,y+.04,b,b+.006,'#2B3038',METAL,.002);for(const s of [-1,1])rod([9.514,y+s*.028,b+.006],[9.514,y+s*.028,b+.009],.0045,'#8A744F',METAL,6)}}
    if(fine){const H=z+.92-.05,c=A?'#3A3F4B':'#2B3038';rod([9.53,y,H],[9.481,y,H],.006,c,METAL,8);rod([9.481,y,H-.006],[9.481,y,H+.034],.006,c,METAL,8)}}
   if(fine)for(let y=53.33;y<60.4;y+=.99){const H=line(y)+.87,c=A?'#4A4F5A':'#2B3038';rod([8.111,y,H],[8.118,y,H],.03,c,METAL,16);for(const s of [-1,1])rod([8.118,y+s*.018,H],[8.1195,y+s*.018,H],.004,A?'#8A909D':'#8A744F',METAL,6);rod([8.118,y,H],[8.18,y,H],.006,c,METAL,8);rod([8.18,y,H-.006],[8.18,y,H+.034],.006,c,METAL,8)}
   const path=(x,u)=>[[53.06,.175],[56.03,2.1],[57.53,2.1],[60.5,4.2]].map(([y,z])=>[x,y,z+u])
   for(const x of [8.18,9.481]){pipe(path(x,.92),.019,.019,A?'#54495F':'#6A5042',WOOD,fine?14:7);for(const [y,z,s]of [[53.06,1.095,-1],[60.5,5.12,1]])rod([x,y-s*.004,z],[x,y+s*.012,z],.0205,A?'#A58C62':'#B99764',METAL,fine?14:7)}
   if(A)pipe(path(9.545,1.2),.019,.019,'#A58C62',METAL,fine?12:6);else pipe(path(9.547,1.2),.017,.0085,'#B99764',METAL,4)
  }
  const [p]=pair('미디어아트관 안 계단 43',near,far,tiny)
  if(C.upper20Report)C.upper20Report.stair43={안:mode,세모:[near.i.length/3,far.i.length/3,tiny.i.length/3]}
  if(!A||!tex)return p
  // 물길: 계단을 종이처럼 편 길이 s 를 따라 같은 그림(B21) 한 줄기. 앞판은 영상, 디딤 뒤쪽은 비친 빛(더하기)
  const CS=[.587,.568,.582,.602,.590,.602,.612,.580,.556],c=s=>{const t=min(7.999,max(0,s/1.455)),i=floor(t);return CS[i]+(CS[i+1]-CS[i])*(t-i)},P={film:[[],[],[],[]],glow:[[],[],[],[]]}
  const strip=(k,rows)=>{const [pos,uv,col,idx]=P[k],xs=[8.128,8.5,8.87,9.24,9.543],n=pos.length/3;for(const [y,z,s,w]of rows)for(const x of xs){pos.push(x,h+z,-y);uv.push(c(s)+(x-8.8)/13,.125+.0195*s);const a=w*min(1,.6+.4*s/1.3)*(x===xs[0]||x===xs[4]?.7:1);col.push(a,a,a)}
   for(let i=0;i<rows.length-1;i++)for(let j=0;j<4;j++){const a=n+i*5+j,b=a+5;idx.push(a,a+1,b+1,a,b+1,b)}}
  RUN.forEach(([Y,r],n)=>{for(let j=0;j<12;j++){const y=Y+j*.27-(n&&j===11?END:0),z=r+j*.175,s=n*6.57+.445*j,lo=!n&&!j?.036:.0235
   strip('film',[[y-.010,z+lo,s+lo,.8],[y-.010,z+.1,s+.1,1],[y-.010,z+.163,s+.163,1]])
   if(j<11)strip('glow',[0,.35,.7,1].map((t,i)=>{const d=.048+t*.212;return [y+d,z+.175+TOP+.0025,s+.175+d,[0,.23,.61,1][i]]}))}})
  strip('glow',[[56.08,.1],[56.75,.1],[57.2,.4],[57.518,1]].map(([y,w])=>[y,2.1255,5.07+y-56.03,w]))
  // 층 보기의 '천장 위 자르기'가 맨 위 두 단의 물길만 지웠음 → 돌·쇠(Craft43)와 같이 제 재질로
  const water=(k,o)=>new T.ShaderMaterial({name:'계단 물길 43',uniforms:{map:{value:tex},k:{value:k}},vertexShader:'attribute vec3 color;varying vec2 w;varying vec3 c;void main(){w=uv;c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D map;uniform float k;varying vec2 w;varying vec3 c;void main(){gl_FragColor=vec4(texture2D(map,w).rgb*c*k,1.);\n#include <encodings_fragment>\n}',polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,...o})
  const film=water(.7,{}),glow=water(.42,{transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  for(const [k,m]of [['film',film],['glow',glow]]){const [pos,uv,col,idx]=P[k],o=mesh(C,T,'미디어아트관 계단 물길 43 '+k,pos,idx,[['uv',uv,2],['color',col,3]],m);o.userData.keep26=true;if(k==='glow')o.renderOrder=1}
 }
 return {mode,draw,step,line}
})()
window.Upper20=function(C,{data:d,f,h,T,field,box,cyl,headroom}){
 const {PI,sin,cos,abs,min,max,hypot,atan2}=Math,half=PI/2
 const walnut='#77513E',ash='#C5A27F',oak='#B78758',metal='#A2ABAA',dark='#263436',brass='#B99764',white='#F4EEDF',ink='#243039',teal='#416869'
 const fabric=['#97655A','#B3AA98','#587576','#80746A','#3E555F'],light=C.glow('#FFEBC8',1.1)
 const Q=C.upper20Report={level:f,units:d.units20.length,byKind:{},pictures:0,media:0,stairs:0,ticket:0,failures:[]}
 const signs=new Map(d.halls20)
 for(const q of d.gallery20||[])signs.set(q.id,q.주제)
 for(const [X,Z,a,w,k,id]of d.doors)if(signs.has(id)){
  const title=signs.get(id).replace(/\(.*?\)/g,'').trim()
  for(const m of [-1,1])C.text(title,X-260+m*.108*sin(a),18-Z-m*.108*cos(a),h+2.556,min(w+.32,2),.23,a+(m<0?PI:0),white,f===17?'#4B3833':ink)
 }
 function local(x,y,a){
  const pt=(u,v)=>[x+cos(a)*u+sin(a)*v,y+sin(a)*u-cos(a)*v]
  const b=(u,v,z,w,d,t,c)=>box(...pt(u,v),z,w,d,t,c,a)
  const c=(u,v,z,r,t,col,n=8)=>cyl(...pt(u,v),z,r,t,col,n)
  return {pt,b,c}
 }
 const dossier=C.goodsAudit20=[],byRoom=new Map()
 let serial=0,rack22=0
 for(const [sid,k,x,y,a,w,D,n] of d.units20){
  if(!byRoom.has(sid)){
   const idx=byRoom.size,j=(idx*3+f)%5,rec={id:sid,name:signs.get(sid)||sid,design:j,forms:{},count:0,run:0,layout:[],material:[fabric[j],fabric[(j+2)%5]]}
   byRoom.set(sid,rec);dossier.push(rec)
  }
  const rec=byRoom.get(sid),mode=rec.design,seq=serial++,rot=(seq+mode)%4
  const shape21=d.shape21?.[seq]??-1
  const {b,c,pt}=local(x,y,a),tint21=(f===13&&k==='aud')?'#7D3541':f===17?['#7E533D','#47645E','#BB8C5B','#724352','#506571'][mode]:fabric[mode]
  const tone=shape21<=0?tint21:([['#60443B','#B49162','#34554F','#805049','#7F6853'],fabric][f<16?1:0])[(mode+shape21)%5]
  const veneer=[walnut,oak,ash,'#594338','#806452'][mode],edge=[brass,metal,ink,oak,teal][mode]
  let prev='',rep=0
  function stock7(n){
   rec.count++;rec.forms[n]=(rec.forms[n]||0)+1
   rep=prev===n?rep+1:1;rec.run=max(rep,rec.run);prev=n
  }
  rec.layout.push([k,x,y,a,w,D,rot,n]);stock7(k)
  function set7(u,v,z,j){
   let sel=(j+rot)%4;if(prev===['cup','cake','notebook','flask'][sel])sel=(sel+1)%4
   if(sel===0){c(u,v,z,.067,.086,white);c(u,v,z+.086,.054,.004,'#653F2D');stock7('cup')}
   if(sel===1){c(u,v,z,.083,.012,white);c(u,v,z+.012,.059,.042,'#C48044',6);c(u,v,z+.054,.023,.019,'#8B3830',6);stock7('cake')}
   if(sel===2){b(u,v,z,.155,.108,.014,tone);b(u,v,z+.014,.146,.099,.015,white);b(u-.059,v,z+.029,.013,.117,.008,edge);stock7('notebook')}
   if(sel===3){c(u,v,z,.052,.128,teal,7);c(u,v,z+.128,.026,.049,metal,7);stock7('flask')}
  }
  Q.byKind[k]=(Q.byKind[k]||0)+1
  function seat(u,v,s=1,high=false,col=tone){
   let z=high?.694:.396
   b(u,v,.04,.25,.24,z-.04,dark);b(u,v,z,.447,.414,.068,col)
   b(u,v+s*.197,z+.05,.433,.053,high?.211:shape21===2?.266:.357,col)
   if(shape21===4)for(const t of [-1,1])b(u+t*.197,v,z+.053,.036,.365,.128,veneer)
  }
  function table(W=w,L=.68,H=.74,V=0,col=f===17?walnut:f===16?'#E5DAC7':ash){
   if(shape21===1||shape21===3){
    const top=shape21===1?col:veneer
    c(0,V,.014,min(L*.742,W*.7)*.5,.048,edge,10)
    c(0,V,.062,.068,H-.113,edge,8)
    if(Math.abs(W-L)<.26)c(0,V,H-.051,min(W,L)*.5,.051,top,14)
    else b(0,V,H-.051,W,L,.051,top)
    return
   }
   if(shape21===4){
    b(0,V,.035,W*.44,L*.681,H-.109,veneer)
    b(0,V,H-.074,W,.013+L,.021,edge)
   }
   b(0,V,H-.058,W,L,.058,mode===0||mode===2?veneer:col)
   if(mode%2)b(0,V+L*.5-.01,H-.059,W,.021,.021,edge)
   for(const i of [-1,1])b(i*W*.398,V,.032,.068,L*.84,H-.09,dark)
  }
  function display(U,V,Z){
   b(U,V,Z,.059,.097,.24,metal);b(U,V,Z+.114,.413,.054,.25,ink);b(U,V+.028,Z+.13,.379,.006,.216,'#567B8E')
   b(U,V+.164,Z,.282,.118,.018,'#495354')
  }
  function sofa(v,s,num,W){
   b(0,v,.061,W-.09,.498,.245,walnut)
   b(0,v+s*.224,.298,W,.114,.512,tone)
   for(const i of [-1,1])b(i*(W-.087)/2,v,.31,.087,.534,.267,tone)
   for(let i=0;i<num;i++)b(((i+.5)/num-.5)*(W-.172),v-s*.053,.306,(W-.172)/num-.014,.406,.126,tone)
  }
  if(k==='aud'){
   seat(0,0,1);for(const s of [-1,1])b(.25*s,0,.297,.041,.46,.267,walnut)
  }else if(k==='stage'){
   b(0,0,.016,w,D,.305,walnut);b(0,0,.321,w,D,.041,ash)
   b(0,-.91,.362,w-.086,.145,2.78,'#513038');b(0,-.814,.92,4.32,.037,2.13,white)
   for(const s of [-1,1])for(let j=0;j<10;j++)b(s*(2.46+j*.297),-.807,.362,.185,.159,2.78,j%2?'#732F3A':'#853C45')
   b(-3,.22,.362,.61,.49,1.02,walnut);b(-3,.22,1.382,.69,.52,.047,brass)
   C.text('AN’S   ·   CULTURE',...pt(0,-.781),h+2,3.3,.4,a,walnut,white)
  }else if(['two','meal','high','meeting'].includes(k)){
   let tall=k==='high',H=tall?1.05:.742,m=n/2,dep=k==='meeting'?1.13:.62
   table(w,dep,H)
   for(const s of [-1,1])for(let j=0;j<m;j++){
    const u=((j+.5)/m-.5)*w
    seat(u,s*(D/2-.232),s,tall)
    if(f===16||f===17||k==='two'){if((j+seq+s)%3)set7(u,s*.16,H+.012,j+(s>0?1:0));c(u,s*.16,H,.101,.012,white);b(u+.15,s*.159,H,.046,.18,.012,brass)}
    else if(k==='meeting')b(u,s*.35,H,.209,.285,.008,white)
   }
   if(f===16||f===17){c(0,0,H,.048,.136,brass);c(0,0,H+.136,.065,.055,light)}
  }else if(k==='school'||k==='desk'||k==='manager'){
   table(w,D-.51,.746,-.25);for(let j=0;j<n;j++)seat(((j+.5)/n-.5)*w,D/2-.224)
   if(k!=='school'){display(0,-.28,.746);b(w*.335,-.249,.034,.31,.47,.659,metal);b(-w*.3,-.24,.746,.216,.296,.022,white)}
   else b(-.24,-.244,.746,.27,.23,.017,teal)
  }else if(k==='teach'||k==='demo'||k==='island'){
   table(w,D,.88,0,k==='teach'?oak:metal);b(0,0,.079,w-.15,D-.11,.74,k==='teach'?walnut:'#D7DAD4')
   if(k==='teach')display(.18,-.13,.88)
   else{b(-.416,0,.88,.562,.404,.018,dark);c(-.41,0,.898,.164,.18,metal);b(.412,0,.88,.51,.33,.018,oak);b(.414,.18,.88,.035,.035,.274,metal)}
  }else if(k==='sofa'||k==='suite'||k==='wait'){
   const pair=k==='suite'
   sofa(.272-D/2,-1,pair?n/2:n,w)
   if(pair)sofa(D/2-.272,1,n/2,w)
   if(k!=='wait'){table(w*.69,.38,.39,pair?0:D/2-.21,walnut);b(0,pair?0:D/2-.21,.391,.225,.164,.013,white)}
  }else if(k==='locker'){
   b(0,0,.03,w-.002,D,1.823,'#776B5A')
   for(let j=0;j<2;j++){
    const z=.077+j*.883
    b(0,D/2,z,w-.014,.023,.875,j?'#C1B7A4':'#D9CCBB')
    b(.078,D/2+.017,z+.49,.026,.025,.119,dark);b(-.062,D/2+.017,z+.75,.085,.008,.043,white)
    for(let i=0;i<3;i++)b(0,D/2+.016,z+.066+.026*i,.134,.006,.009,'#72695C')
   }
  }else if(k==='bench'){table(w,D,.47,0,oak)}
  else if(k==='bar'){
   b(0,-.258,.054,w-.09,.473,.93,walnut);b(0,-.258,.984,w,.556,.066,brass)
   for(let j=0;j<n;j++){const u=((j+.5)/n-.5)*w;seat(u,D/2-.237,1,true);c(u,-.194,1.05,.062,.114,white)}
  }else if(['pos','info','coffee','return','serve'].includes(k)){
   b(0,0,.05,w-.065,D-.055,.885,walnut);b(0,0,.935,w,D,.065,white)
   for(let j=0;j<Math.floor(w/.112);j++)b(.066+j*.112-w/2,.5*D-.018,.116,.032,.026,.765,oak)
   if(k==='serve'||k==='return'){
    for(let j=0;j<5;j++){c((j-2)*w*.19,0,1,.169,.079,k==='return'?white:metal);c((j-2)*w*.19,0,1.079,.146,.014,k==='return'?ash:'#BA864E')}
    b(0,0,1.486,w,D*.79,.046,metal);for(let j of [-1,1])b(w*.45*j,0,1,.034,.034,.486,metal)
   }else{
    display(-w*.246,-.084,1)
    if(k==='coffee'){b(.257,-.04,1,.511,.431,.36,ink);b(.257,.11,1.36,.536,.138,.1,metal);for(let j=0;j<4;j++)c(.64+j*.094,.13,1,.042,.13,white)}
    else b(.34,.1,1,.178,.202,.089,dark)
   }
  }else if(['rack','files','vault','books','print'].includes(k)){
   const alt22=k==='rack'&&f>=16?++rack22:0
   const H=alt22?[1.73,1.97,1.59,1.86,1.93][(alt22+f)%5]:(k==='print'?.87:1.884)+max(0,shape21)*.036
   b(0,-D/2+.017,.03,w,.034,H,veneer)
   for(const s of [-1,1])b(s*(w/2-.019),0,.036,.036,D,H,metal)
   const count22=alt22?3+(alt22+f)%3:k==='print'?2:5
   if(alt22){
    b(0,0,H+.03,w,D,.041,veneer)
    if(alt22%2)b(w*.08,-D*.5+.043,.044,.028,.012,H-.014,brass)
   }
   for(let j=0;j<count22;j++){
    let z=alt22?.09+j*(H-.083)/count22:.102+j*(.395+max(0,shape21)*.008);b(0,0,z,w,D,.035,k==='rack'?metal:ash)
    if(shape21===1||shape21===3)b(0,D*.486,z+.036,w,.016,.038,edge)
    let N=Math.floor(w/(k==='books'?.097:.27))
    prev='';rep=0;N=max(2,N-j%2)
    for(let i=0;i<N;i++){
     const pos=((i+.5)/N-.5)*(w-.079),W=(w-.079)/N-.014,k7=(mode+i+j+rot)%4
     if(k==='rack'&&k7%2)set7(pos,.024,z+.035,i+j)
     else if(k7===3){b(pos,0,z+.035,W,D*.7,.103,white);b(pos,0,z+.138,W*.84,D*.63,.04,tone);stock7('folio')}
     else if(k7===1){b(pos,0,z+.035,W,D*.74,.125,veneer);b(pos,0,z+.16,W*.87,D*.79,.073,fabric[(i+j)%5]);stock7('stack')}
     else{b(pos,0,z+.035,W,D*.71,.207+.036*((i+j+rot)%3),fabric[(i+j+mode)%5]);if(k7===2)b(pos,D*.36,z+.088,W*.76,.013,.031,white);stock7(k7===2?'file':'book')}
    }
   }
  }else if(k==='board'){b(0,0,.96,w,D,1.222,teal);b(0,D/2,.984,w-.05,.006,1.157,white)}
  else if(k==='wash'||k==='copy'||k==='water'){
   const H=k==='water'?1.183:.894;b(0,0,.046,w,D,H,metal)
   b(0,D/2,.662,w*.927,.017,.197,dark);b(0,0,H+.046,w*.94,D*.9,.027,white)
   if(k==='water')c(0,0,H+.073,.126,.283,'#9CC5CD')
   else b(0,D/2+.015,.54,w*.67,.03,.026,ink)
  }else Q.failures.push(sid+' / '+k)
 }
 if(!d.pictures20)return
 const textures=[],jobs=[]
 function atlas(name){
  let tex
  jobs.push(new Promise(resolve=>{
   tex=new T.TextureLoader().load('retail/gallery20/'+name+'.webp?v=20e',()=>resolve(),undefined,()=>{Q.failures.push(name+' 그림 불러오기 오류');resolve()})
   tex.encoding=T.sRGBEncoding;tex.anisotropy=4
  }))
  textures.push(tex)
  return new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})
 }
 function map(o,[u,v,w,t]){
  const uv=o.geometry.attributes.uv
  for(let i=0;i<4;i++)uv.setXY(i,u+(i%2)*w,v+(i<2?t:0))
  uv.needsUpdate=true
 }
 const paintings=atlas(f+'F')
 function pic(mat,x,y,z,w,t,a,uv){
  const m=C.plane(x,y,h+z,w,t,a,mat);m.geometry=m.geometry.clone();map(m,uv)
  return m
 }
 // 11F-32 여덟 점과 11F-36 열일곱 점. 두 방에 안개 낀 섬(1)을 한 점씩 걸고 12층에서는 아래 방만 같이 바꿈.
 const small42=[1,21,15,20,2,24,23,4],hall42=[1,3,8,5,6,11,7,10,9,12,13,14,18,16,17,22,19]
 function hang42(m,n){
  if(!n||!window.artTile42)return
  const {x:w,y:t}=m.scale,uv=window.artTile42(C,n,w,t)
  const face=pic(C.art42.mat,m.position.x,-m.position.z,m.position.y-h,w,t,m.rotation.y,uv)
  face.translateZ(.010) // 원래 그림의 법선 방향으로 10 mm. 틀·조명·명패에는 손대지 않음.
 }
 const room=new Map()
 for(const q of d.gallery20){
  room.set(q.id,q)
  const [border,...voids]=d.zones[d.zoneIDs.indexOf(q.id)][2]
  const pts=p=>p.map(([x,y])=>new T.Vector2(x,y))
  let shape=new T.Shape(pts(border))
  for(const cut of voids)shape.holes.push(new T.Path(pts(cut)))
  const floor=new T.ShapeGeometry(shape);floor.rotateX(-half);floor.translate(0,h+.019,0)
  C.add(new T.Mesh(floor,C.mtl(q.바닥색)))
  for(const {n,자리:[x,y]}of q.가운데){
   if(n==='진열대'){
    box(x,y,.022,.74,1.53,.733,walnut)
    box(x,y,.755,.8,1.6,.056,brass)
    box(x,y,.811,.8,1.6,.284,C.glass('#CFD9DB',.094))
   }else{
    const a=q.id.startsWith('12F-3')&&['3','4'].includes(q.id.slice(-1))?half:0
    box(x,y,.039,1.14,.35,.347,walnut,a);box(x,y,.386,1.34,.53,.081,'#B59877',a)
   }
  }
  let [x,y]=q.카메라
  cyl(x,y,2.798,.083,.144,ink);cyl(x,y,2.93,.114,.095,white)
  ;[x,y]=q.지킴이
  cyl(x,y,.027,.19,.045,metal);cyl(x,y,.072,.033,.429,dark);cyl(x,y,.501,.212,.066,teal)
 }
 const back26=[] // 창가에 등을 댄 벽 유리 진열장(뒤판이 바깥 유리에서 보임)
 for(const [key,x,y,z,A,w0,t0,uv,title,author,year,owner,tag,line,lights,how]of d.pictures20){
  // Keep the proportions of the picture itself when the plan size would squeeze it by more than a tenth.
  const own=uv[2]/uv[3],off20=abs(w0/t0/own-1)>.1,w=off20?Math.sqrt(w0*t0*own):w0,t=off20?w/own:t0
  const q=room.get(key.slice(0,6)),flat=A===null,a=flat?half:A,{pt,b,c}=local(x,y,a)
  const glass=how.includes('벽 유리'),off=flat?0:glass?0:.099,frame=glass?.032:.057
  const m=pic(paintings,...pt(0,off+.014),z,w,t,a,uv);Q.pictures++
  if(f===11&&how==='벽(액자)'&&key.startsWith('11F-32-M'))hang42(m,small42[Number(key.slice(8))-1])
  if(flat){
   m.rotation.order='YXZ';m.rotation.x=-PI*5/12
   const label=C.plane(...pt(0,.246),h+.895,.264,.106,a,C.mtl(white))
   label.rotation.order='YXZ';label.rotation.x=-PI*5/12
   C.label('flat'+key,...pt(0,.246),h+.915,.264,.106,'U',(g,W,H)=>{
    g.fillStyle=white;g.fillRect(0,0,W,H);g.fillStyle=ink;g.font='bold 12px sans-serif';g.fillText(title,4,16,W-8);g.fillText('전시용 복제',4,34,W-8)
   })
   continue
  }
  const bg=q?.벽색||'#DDDACF',L=w+frame*2
  b(0,off-.037,z-t/2-frame,L,.054,t+frame*2,glass?ash:walnut)
  b(0,off,z-t/2-frame*.49,w+frame,.022,t+frame,brass)
  if(glass){
   let panel=max(w+.171,key.includes('-K')?.537:.565)
   if(f===11&&abs(x-40)>35.5&&sin(a)*(x-40)<-.9)back26.push([x,y,a,panel])
   b(0,-.083,.03,panel,.364,.63,walnut);b(0,-.11,.66,panel,.052,1.637,bg)
   b(0,.124,.66,panel,.011,1.638,C.glass('#D7E9E9',.097))
   b(0,.001,2.298,panel,.289,.052,walnut);b(0,.089,2.272,panel-.068,.038,.026,light)
   for(let i of [-1,1])b(i*(panel/2-.011),.123,.66,.016,.016,1.633,brass)
  }else{
   const H=min(3.201,headroom(x,y)||3.201)
   if(H>z+t*.5+.061){b(0,.053,.041,L+.075,.01,H-.041,bg);b(0,.066,.044,L+.081,.017,.076,walnut)}
   const N=lights.includes('2개')?2:1
   for(let i=0;i<N;i++){
    const u=N===1?0:(i-.5)*w*.53
    // keep26: 앞벽을 낮출 때 1.2 m 높이로 납작하게 눌려 까만 팔각 판이 되던 것. 레일·받침처럼 제자리에 둠(12/24)
    for(const o of [c(u,.795,H-.194,.066,.191,dark),c(u,.795,H-.205,.058,.011,light)])o.userData.keep26=true
   }
  }
  let X,Y,Z
  if(!glass&&tag[0]!=null){[X,Y,Z]=tag;X+=.167*sin(a);Y-=.167*cos(a)}
  else{[X,Y]=pt(0,.159);Z=.847}
  if(!glass){const s26=local(X,Y,a),Z26=Z||1.2 // 12/25: 유리 앞에 글판만 떠 보이던 것 — 뒤판, 창가 방은 바닥까지 가는 기둥
   s26.b(0,-.009,Z26-.075,.21,.014,.15,walnut)
   if(Math.abs(x-40)>35.5){s26.b(0,-.02,.012,.024,.013,Z26-.08,brass);s26.b(0,-.009,.0,.17,.13,.012,dark)}
  }
  C.label('cap'+key,X,Y,h+(Z||1.2),.18,.12,a,(g,W,H)=>{
   g.fillStyle='#FAF5EA';g.fillRect(0,0,W,H);g.fillStyle=dark
   for(const [i,s]of [title,author+' · '+year,owner,'전시용 복제'].entries()){g.font=i===0?'bold 12px sans-serif':'9px sans-serif';g.fillText(s,3,12+11*i,W-6)}
  })
  if(line)b(0,.72,.024,L+.092,.028,.004,brass)
  else{
   for(let i of [-1,1]){c(i*L*.5,.706,.024,.069,.02,brass);c(i*L*.5,.706,.044,.014,.374,brass)}
   b(0,.706,.394,L,.017,.017,'#91554A')
  }
 }
 // 12/25 F4: 11층 창가 벽 유리 진열장 뒤판 — 밖 모형(tools/inside26.py posters)에만 있던 전시 안내 그림을 층 안에도 같은 자리·같은 크기·같은 모양으로.
 // 붙은 장(사이 0.2 m 안)을 한 장으로 묶고, 밖에서 볼 때 왼쪽부터 차례로. 전시 이름은 gallery20 그대로.
 if(back26.length){
  const name26=id=>(d.gallery20.find(q=>q.id===id)||{}).주제||''
  const T26=[[name26('11F-32'),'작은 전시실 3','#264A5C','#7EA4A0','#DEC496'],[name26('11F-31'),'작은 전시실 1','#5C3026','#C4784E','#EED6AA'],
   [name26('11F-36'),'큰 전시실','#284638','#708E68','#E2D6B2'],['빛과 움직임','미디어아트관','#2C284E','#7662A0','#ECBC8C']]
  const along=r=>abs(sin(r[2]))>.5?r[1]*sin(r[2]):r[0]*-cos(r[2]),runs=[] // 벽 따라 자리(밖에서 볼 때 오른쪽이 +… 왼쪽부터 = 큰 값부터)
  for(const r of back26.sort((p,q)=>Math.round((p[2]-q[2])*8)||along(q)-along(p))){
   const v=along(r),last=runs[runs.length-1]
   if(last&&abs(last.a-r[2])<.01&&last.lo-(v+r[3]/2)<.2){last.lo=v-r[3]/2;last.n++}
   else runs.push({a:r[2],x:r[0],y:r[1],v,hi:v+r[3]/2,lo:v-r[3]/2,n:1})
  }
  runs.filter(r=>r.hi-r.lo>1.2).forEach((r,i)=>{
   const [title,roomName,c0,c1,c2]=T26[i%4],W_=r.hi-r.lo,mid=(r.hi+r.lo)/2-r.v,{pt}=local(r.x,r.y,r.a),cut=title.lastIndexOf(' ')
   const A_=cut>0?title.slice(0,cut):title,B_=cut>0?title.slice(cut+1):''
   // 판은 받침 속(0.28 m)까지 내려 둠: 벽에 '걸린 것'으로 잡히면 앞벽 낮출 때 통째로 숨어 버림(첫 묶음이 그랬음). 받침 속 부분은 안 보임.
   C.label('back26|'+i,...pt(abs(sin(r.a))>.5?mid/sin(r.a):-mid,-.142),h+.28+2.017/2,W_,2.017,r.a+PI,(g,W,H0)=>{
    const H=H0*1.637/2.017;g.fillStyle=walnut;g.fillRect(0,0,W,H0)
    const u=min(W/10,H/9.1);g.fillStyle=c0;g.fillRect(0,0,W,H);g.fillStyle=c2;g.fillRect(0,H*.8,W,H*.2)
    g.beginPath();g.arc(W-u*2.7,H*.42+u*1.5,u*1.5,0,PI*2);g.fill();g.fillStyle=c1;g.fillRect(0,H*.6,W,H*.2)
    g.textBaseline='top';g.textAlign='left'
    const tx=(x,y,v,n,c)=>{g.font='bold '+n+'px sans-serif';while(n>4&&g.measureText(v).width>W-x-u*.7){n*=.94;g.font='bold '+n+'px sans-serif'}g.fillStyle=c;g.fillText(v,x,y+n*.12)}
    tx(u*.8,H*.04,'11층 하늘 미술관',u*.95,c2);tx(u*.8,H*.155,A_,u*1.35,'#FAF6EE');tx(u*.8,H*.155+u*1.75,B_,u*1.9,'#FAF6EE');tx(u*.8,H*.82,roomName,u*1.05,c0)
   })
  })
 }
 // K24 · 11·12층 하늘 미술관 큰 전시실(11F-36, 11·12층 통)·회랑(12F-36) 채우기(부장 12/19 22:45).
 // 벽 그림은 실제 작품을 베끼지 않음 — 이 코드가 씨앗 숫자로 그린 독창 추상·풍경 느낌 그림(캔버스 한 장에 구움).
 // 작가 이름 없음(AN'S 미술관 소장품). 액자·작품 조명·설명판·조각 받침·관람 의자. 12층 층 보기에서는 뚫린 곳 아래 11층 방도 같이 그림.
 if(f===11||f===12){
  const PAL24=[['#E9E2D0','#9DB0B5','#5F7A86','#34495A','#1E2A33','#C9A86A'],['#F3E6CF','#E3A86B','#C9673F','#7E3B2E','#3A2A2A','#F2D27A'],
   ['#E6EEE6','#A8C3A0','#6D9374','#3F6150','#22362E','#D8C27A'],['#EDE7F0','#B7A9CF','#7C6FA6','#4A4672','#24233D','#E7B7A8'],
   ['#F4EFE6','#D9C9A8','#A99674','#6E6352','#2F2C27','#B8452F'],['#E8F0F4','#9CC7DA','#3F8FB3','#235D7D','#122F43','#F0C35B'],
   ['#F5ECE4','#E9B9A6','#D77F6B','#9C4F4B','#4C2D35','#8FB1A0'],['#EFEFEA','#C8CDC3','#8E9A8C','#56635A','#2B3330','#D9A441']]
  const TITLE24=['새벽 능선','푸른 들판','물결 연습 I','노을 띠','겹친 산','달 아래 갈대','붉은 원','바람의 선','남쪽 바다','초록 쉼표','안개 골짜기','네모 정원',
   '가을 언덕','빛의 층','흐르는 강','조각 하늘','별빛 들판','해 질 녘 섬','고요한 호수','봄 물감','눈 덮인 봉우리','파란 리듬','들꽃 지도','저녁 길',
   '물결 연습 II','두 개의 해','소금 창고','비 온 뒤 숲','먼 섬','오후의 창','작은 우주','바위와 물','산책','마른 풀','빛 조각','강가 마을']
  const MAT24=['캔버스에 유채','캔버스에 아크릴','종이에 수채','한지에 먹·채색','나무판에 유채','캔버스에 혼합 재료']
  // [벽,벽 따라 자리,가운데 높이,폭,높이,액자] — 벽: S(y49)·N(y60.5)·E(x72)·W(x63), 문 열린 폭+0.3 m 밖
  const HANG24={
   11:[['E',50,1.1,.9,.6,1],['E',51.3,1.1,.9,.6,1],['E',52.6,1.1,.9,.6,1],['E',50,1.95,.9,.72,1],['E',51.3,1.95,.9,.72,1],['E',52.6,1.95,.9,.72,1],
    ['W',50.15,1.1,.8,.6,2],['W',51.75,1.1,.8,.6,2],['W',50.15,1.9,.8,.65,2],['W',51.75,1.9,.8,.65,2],['W',57,1.5,.7,.85,0],['W',59.55,1.5,.8,1,0],
    ['N',69.35,1.5,1.1,.8,3],['N',70.85,1.55,.9,1.1,0],['S',67.9,1.55,.9,1.1,0],['S',69.4,1.5,1.2,.85,3],['S',70.95,1.55,.9,1.1,0]],
   12:[['S',66,1.6,.8,1,2],['S',67.5,1.65,1.1,.75,0],['S',69,1.6,.8,1,2],['W',50,1.1,.75,.55,1],['W',51.35,1.1,.75,.55,1],['W',50,1.85,.75,.65,1],['W',51.35,1.85,.75,.65,1],
    ['N',65.55,1.55,.75,.95,0],['N',69.4,1.55,.9,1.1,3],['N',70.9,1.5,.9,.7,0],['E',50.1,1.5,1,.8,0],['E',51.55,1.55,.9,1.15,2],['E',53,1.5,1,.8,0],['E',57.3,1.5,.7,.9,3],['E',59.6,1.5,.7,.9,3]]}
  const SCULPT24={11:[[66.4,57.3,0]],12:[[70.25,50.75,1],[64.75,58.75,2]]}
  const BENCH24={11:[[70.2,51.3,half]],12:[]}
  const WALL24={S:[PI,null,49.05],N:[0,null,60.45],E:[PI*1.5,71.95,null],W:[half,63.05,null]}
  const all24=[...HANG24[11].map(r=>[11,...r]),...HANG24[12].map(r=>[12,...r])]
  // 손그림 32장(packs/boards26/G11·G12.webp 두 판)을 이 층에 필요한 것만 캔버스 한 장(408 칸, 가로 5칸)에 모음.
  // 판을 못 읽었을 때는 아래 코드 그림이 자리를 지킴.
  const need24=f===11?17:32,cell=408,CH=Math.ceil(need24/5)*cell
  const can=document.createElement('canvas');can.width=2048;can.height=CH
  const g=can.getContext('2d',{willReadFrequently:true})/* 예전처럼 CPU 판: 그림 점 색이 전과 똑같게 */,uv24=[],spot24=[],draw24=[]
  function rng(s){return()=>{s=(Math.imul(s^s>>>15,2246822507)+0x6D2B79F5)|0;s=Math.imul(s^s>>>13,3266489909);return ((s^=s>>>16)>>>0)/4294967296}}
  function paint(i,W,H){
   const R=rng(7919*i+241),pal=PAL24[(i*5+3)%PAL24.length],kind=(i*3+(i>>2))%8,col=k=>pal[k%pal.length]
   const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,col(0));sky.addColorStop(1,col(1));g.fillStyle=sky;g.fillRect(0,0,W,H)
   const ridge=(base,amp,c,rough)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);let y=base
    for(let x=0;x<=W;x+=W/40){y+=(R()-.5)*amp*rough;y=min(H*.95,max(H*.12,y*.85+base*.15));g.lineTo(x,y)}g.lineTo(W,H);g.fill()}
   if(kind===0){for(let k=0;k<5;k++)ridge(H*(.35+k*.12),H*.25,col(k+1),1.4);g.globalAlpha=.25;g.fillStyle=col(0);g.fillRect(0,H*.45,W,H*.06);g.globalAlpha=1}
   else if(kind===1){g.fillStyle=col(4);g.fillRect(0,0,W,H);for(let k=0;k<3;k++){g.globalAlpha=.88;g.fillStyle=col(k*2+1);const y=H*(.08+k*.31);g.shadowColor=col(k*2+1);g.shadowBlur=W*.04;g.fillRect(W*.1,y,W*.8,H*.24)}g.shadowBlur=0;g.globalAlpha=1}
   else if(kind===2){g.fillStyle=col(0);g.fillRect(0,0,W,H);for(let k=0;k<6;k++){g.fillStyle=col(1+(k%5));const r=W*(.08+R()*.22);g.beginPath();if(k%2)g.arc(R()*W,R()*H,r,0,PI*2);else g.arc(R()*W,R()*H,r,PI*R(),PI*(1+R()));g.fill()}
    g.lineWidth=W*.018;g.strokeStyle=col(4);for(let k=0;k<3;k++){g.beginPath();const y=R()*H;g.moveTo(W*.05,y);g.lineTo(W*.95,y+(R()-.5)*H*.2);g.stroke()}}
   else if(kind===3){g.fillStyle=col(2);g.fillRect(0,H*.55,W,H*.45);g.fillStyle=col(5);g.beginPath();g.arc(W*(.3+R()*.4),H*(.28+R()*.15),W*.09,0,PI*2);g.fill()
    g.strokeStyle=col(0);g.lineWidth=2;for(let k=0;k<26;k++){const y=H*(.58+R()*.4),x=R()*W;g.globalAlpha=.55;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+W*.04,y-H*.015,x+W*.09,y);g.stroke()}g.globalAlpha=1}
   else if(kind===4){g.fillStyle=col(0);g.fillRect(0,0,W,H);for(let k=0;k<14;k++){g.strokeStyle=col(1+k%5);g.lineWidth=W*(.015+R()*.05);g.lineCap='round';g.globalAlpha=.8;g.beginPath();g.moveTo(R()*W,R()*H);g.bezierCurveTo(R()*W,R()*H,R()*W,R()*H,R()*W,R()*H);g.stroke()}g.globalAlpha=1}
   else if(kind===5){for(let k=0;k<4;k++){g.fillStyle=col(k+1);g.beginPath();g.moveTo(0,H);const b=H*(.45+k*.14);g.lineTo(0,b);for(let x=0;x<=W;x+=W/16)g.lineTo(x,b+Math.sin(x/W*PI*(1.5+k*.7)+k)*H*.06);g.lineTo(W,H);g.fill()}
    for(let k=0;k<12;k++){const x=R()*W,y=H*(.5+R()*.35);g.fillStyle=col(4);g.fillRect(x-1,y,3,H*.04);g.fillStyle=col(3);g.beginPath();g.arc(x,y,W*.022,0,PI*2);g.fill()}}
   else if(kind===6){const n=g.createLinearGradient(0,0,0,H);n.addColorStop(0,col(4));n.addColorStop(1,col(3));g.fillStyle=n;g.fillRect(0,0,W,H);g.fillStyle=col(5);g.beginPath();g.arc(W*.7,H*.25,W*.07,0,PI*2);g.fill()
    g.strokeStyle=col(1);g.lineWidth=1.5;for(let k=0;k<60;k++){const x=R()*W;g.beginPath();g.moveTo(x,H);g.quadraticCurveTo(x+(R()-.5)*W*.06,H*.8,x+(R()-.5)*W*.1,H*(.55+R()*.25));g.stroke()}}
   else{const nx=3+(i%3),ny=3+(i>>1)%3;for(let a=0;a<nx;a++)for(let b=0;b<ny;b++){g.fillStyle=col(Math.floor(R()*6));g.fillRect(a*W/nx+2,b*H/ny+2,W/nx-4,H/ny-4)}}
   // 붓결·천 짜임(아주 옅게)
   const img=g.getImageData(0,0,W,H),p=img.data
   for(let k=0;k<p.length;k+=4){const n=(R()-.5)*14+((k>>2)%W%3===0?-3:0);p[k]+=n;p[k+1]+=n;p[k+2]+=n}
   g.putImageData(img,0,0)
  }
  all24.forEach((r,i)=>{
   if(i>=need24)return
   const [,,,,w,t]=r,k=min((cell-8)/w,(cell-8)/t),W=Math.round(w*k),H=Math.round(t*k),cx=(i%5)*cell+4,cy=Math.floor(i/5)*cell+4
   // 코드 그림은 판(webp)이 통째로 덮으므로 판을 못 읽었을 때만 그림(층 뜨는 시간 0.4~0.6초)
   draw24.push(()=>{g.save();g.translate(cx,cy);g.beginPath();g.rect(0,0,W,H);g.clip();paint(i,W,H);g.restore()})
   uv24.push([cx/2048,1-(cy+H)/CH,W/2048,H/CH]);spot24.push([cx,cy,W,H])
  })
  const tex24=new T.CanvasTexture(can);tex24.encoding=T.sRGBEncoding;tex24.anisotropy=4;textures.push(tex24)
  // 판 하나 = 가로 5칸, 칸 408, 칸 안 왼쪽 위 4점부터(tools/그림판24.py와 같은 자리). G11 = 0~16번, G12 = 17~31번.
  for(const [file,from,to]of [['G11',0,17],['G12',17,32]])if(from<need24)jobs.push(new Promise(done=>{
   const im=new Image()
   im.onload=()=>{for(let i=from;i<to;i++){const [x,y,W,H]=spot24[i],j=i-from,X=j%5*cell+4,Y=Math.floor(j/5)*cell+4;g.drawImage(im,X-3,Y-3,W+6,H+6,x-3,y-3,W+6,H+6)}tex24.needsUpdate=true;Q.gallery24=(Q.gallery24||0)+to-from;done()}
   im.onerror=()=>{for(let i=from;i<to;i++)draw24[i]();tex24.needsUpdate=true;Q.failures.push(file+' 그림 불러오기 오류');done()}
   im.src='packs/boards26/'+file+'.webp?v='+(globalThis.packV26?.('boards26/'+file+'.webp')||1)
  }))
  const art24=new T.MeshBasicMaterial({map:tex24,side:T.DoubleSide})
  // [바깥 틀, 안쪽 판, 틀 폭, 종이 여백] — 옆 그림과 같은 액자가 붙지 않게 그림마다 골라 둠
  const frames24=[[walnut,brass,.06,0],['#1F1E1D','#2E2C2A',.03,0],['#B8975E','#D7BC84',.07,0],['#F2EEE6','#E4DED2',.045,0],
   ['#1F1E1D','#F6F2E8',.028,.05],['#C39A6B','#F6F2E8',.034,.045],['#7A3B2A','#C99A5B',.05,0],['#4B5A50','#CDB98A',.045,0],['#D9C3A0','#B99B70',.038,0],['#8D9297','#E9ECEC',.022,0],['#35302C','#F1EADB',.04,.04],['#EFE7D8','#FBF8F0',.03,.045]]
  const pick24=[0,8,5,10,2,1,6,3,4,11,7,9,2,1,5,10,0, 8,2,5,4,10,6,0,1,9,11,5,7,3,2,8]
  function room24(L,dz,full){
   const list=HANG24[L],base=L===11?0:17
   list.forEach(([wall,s,z,w,t,fr],j)=>{
    const [a,X,Y]=WALL24[wall],x=X??s,y=Y??s,{pt,b,c}=local(x,y,a),n24=base+j,[fc,ic,fw,mat]=frames24[pick24[n24]],key=L+'-'+j,q24=(w-2*mat)/w
    b(0,.026,dz+z-t/2-fw,w+fw*2,.05,t+fw*2,fc)
    b(0,.052,dz+z-t/2-fw*.35,w+fw*.7,.012,t+fw*.7,ic)
    const work=pic(art24,...pt(0,.062),z+dz,w*q24,t*q24,a,uv24[n24]);Q.pictures++
    if(L===11)hang42(work,hall42[j])
    if(!full)return
    const top=z+t/2>1.6
    if(top||!list.some(q=>q[0]===wall&&q[1]===s&&q[2]>z)){
     const H=min(3.2,headroom(x,y)||3.2)
     const lamp=c(0,.9,H-.2,.06,.19,dark);lamp.userData.spot24=a   // 11층은 이 값으로 옆 전시실과 같은 레일·받침을 닮
     for(const o of [lamp,c(0,.9,H-.21,.052,.012,light),b(0,.9,H-.02,.05,.05,.02,metal)])o.userData.keep26=true
    }
    const n=base+j,title=TITLE24[n%TITLE24.length],X2=pt(w/2+fw+.15,.03)
    C.label('k24cap'+key,X2[0],X2[1],h+dz+z-t/2+.06,.2,.12,a,(g2,W2,H2)=>{
     g2.fillStyle='#FAF6EC';g2.fillRect(0,0,W2,H2);g2.fillStyle=ink
     ;[title,'AN’S 미술관 소장 · 2026',MAT24[n%MAT24.length],'작가 미상(가상 작품)'].forEach((s2,m2)=>{g2.font=m2?'8px sans-serif':'bold 11px sans-serif';g2.fillText(s2,3,11+m2*10,W2-6)})
    })
   })
   for(const [x,y,k]of SCULPT24[L]){
    box(x,y,dz+.02,.56,.56,.86,'#EFEBE3');box(x,y,dz+.88,.6,.6,.03,'#D9D2C6')
    const Z=h+dz+.91
    if(k===0){for(let i=0;i<4;i++)box(x,y,dz+.91+i*.2,.34-i*.06,.22-i*.03,.2,['#4E5B5E','#7A6A58','#A9937A','#C9B9A0'][i],i*.45)
     C.sphere(x,y,Z+.98,.09,.09,.09,'#B99764',12)}
    else if(k===1){cyl(x,y,dz+.91,.05,.72,'#6E6A63',10);C.sphere(x,y,Z+.86,.2,.12,.16,'#2F5E66',14);C.sphere(x+.05,y,Z+1.02,.08,.08,.08,'#C9A86A',10)}
    else{for(let i=0;i<3;i++)C.sphere(x,y,Z+.14+i*.24,.17-i*.035,.17-i*.035,.13,['#D8CFC0','#BCAF99','#9F907A'][i],12);box(x,y,dz+.91,.36,.36,.04,'#8F877D')}
    if(full){C.label('k24s'+L+k,x,y-.291,h+dz+.5,.2,.12,0,(g2,W2,H2)=>{g2.fillStyle='#FAF6EC';g2.fillRect(0,0,W2,H2);g2.fillStyle=ink;g2.font='bold 11px sans-serif';g2.fillText(['쌓인 시간','물방울 기둥','세 개의 돌'][k],3,12,W2-6);g2.font='8px sans-serif';g2.fillText('AN’S 미술관 소장 · 조각',3,24,W2-6);g2.fillText('만지지 마세요',3,34,W2-6)})}
    Q.sculptures=(Q.sculptures||0)+1
   }
   for(const [x,y,a]of BENCH24[L]){const {b}=local(x,y,a);b(0,0,dz+.03,1.3,.42,.38,walnut);b(0,0,dz+.41,1.4,.46,.07,'#B59877');Q.benches=(Q.benches||0)+1}
  }
  room24(f,0,true)
  // 12층 층 보기: 뚫린 곳 아래(11층) — 바닥·벽·진열장·의자·그림을 낮춰 그림(cutview12가 회색 밑판을 이 구멍에서 뺌)
  if(f===12){
   const dz=-4.2,slab='#CFC6B8'
   const under=(x0,y0,x1,y1,floor,wall,doors)=>{
    const pl=C.plane((x0+x1)/2,(y0+y1)/2,h+dz+.021,x1-x0,y1-y0,'U',C.mtl(floor))
    for(const [p,q,u,v]of [[x0,y0,x1,y0],[x1,y0,x1,y1],[x1,y1,x0,y1],[x0,y1,x0,y0]]){
     const L=hypot(u-p,v-q),a=atan2(v-q,u-p)
     box((p+u)/2,(q+v)/2,dz+.02,L,.08,3.86,wall,a)
    }
    for(const [x,y,w,a]of doors)box(x,y,dz+.02,w,.1,2.2,'#2B2622',a)
    return pl
   }
   under(63.04,49.04,71.96,60.46,'#8C7B64','#CFC8BE',[[63.02,55,2.4,half],[67.5,60.48,1.8,0]])
   under(8.04,49.04,16.96,60.46,'#D0D5DD','#D8CFC3',[])
   if(!window.Seat43.on)box(12.66,49.12,dz+.33,5.56,.05,2.84,'#1C2430')
   for(const [x0,y0,x1,y1]of [[65.4,51.4,69.6,58.1],[8,49,17,60.5]]){
    for(const [p,q,u,v]of [[x0,y0,x1,y0],[x1,y0,x1,y1],[x1,y1,x0,y1],[x0,y1,x0,y0]]){
     const L=hypot(u-p,v-q),a=atan2(v-q,u-p),[sx,sy]=[(q-v)/L*.02,(u-p)/L*.02]
     box((p+u)/2+sx,(q+v)/2+sy,-.34,L,.04,.33,slab,a)
    }
   }
   // 11층 큰 전시실의 진열대·의자·벽 유리 진열장(그림 대신 진열장 몸체만)
   for(const [x,y]of [[69.4,53.6],[69.4,56.4]]){box(x,y,dz+.022,.74,1.53,.733,walnut);box(x,y,dz+.755,.8,1.6,.056,brass);box(x,y,dz+.811,.8,1.6,.284,C.glass('#CFD9DB',.094))}
   box(68,58,dz+.039,1.14,.35,.347,walnut);box(68,58,dz+.386,1.34,.53,.081,'#B59877')
   // 12/25: 여러 개를 긴 검은 덩이 하나로 그려 '갈색 테 검은 판'으로 보였음 → 11층과 같이 그림마다 한 개씩, 속이 보이는 유리 진열장으로
   for(const [x,y,a,w,t]of [[71.52,54.75,-half,1.382,.792],[65.77,60.14,0,.37,.359],[65,60.14,0,.37,.359],[64.23,60.14,0,.37,.359],[64.99,49.36,PI,.37,.359],[65.76,49.36,PI,.37,.359],[66.53,49.36,PI,.37,.359],
     [63.36,58.2,half,.37,.359],[71.64,57.24,-half,.46,1.19],[71.64,58.14,-half,.56,1.055],[71.64,59,-half,.354,.417]]){
    const {b}=local(x,y,a),L=max(w+.171,.565)
    b(0,-.083,dz+.03,L,.364,.63,walnut);b(0,-.11,dz+.66,L,.052,1.637,'#D9D2C4')
    b(0,-.07,dz+1.45-t/2-.03,w+.06,.02,t+.06,walnut);b(0,-.056,dz+1.45-t/2,w,.012,t,'#CDBB98')
    b(0,.124,dz+.66,L,.011,1.638,C.glass('#D7E9E9',.097));b(0,.001,dz+2.298,L,.289,.052,walnut)
   }
   room24(11,dz,false)
  }
 }
 for(let [x0,y0,x1,y1]of d.ticket20){
  const a=x1-x0>1?(x0>40?PI:0):(x0>40?-half:half)
  const {pt,b,c}=local((x0+x1)/2,(y0+y1)/2,a)
  b(0,0,.025,1.166,.555,.899,walnut);b(0,0,.924,1.2,.6,.046,ash)
  b(-.21,0,.97,.042,.074,.23,ink);b(-.21,0,1.085,.307,.041,.217,dark)
  b(.28,.074,.97,.206,.16,.089,metal);c(0,-.535,.021,.135,.431,dark);c(0,-.535,.452,.204,.057,teal)
  C.text('매표   ·   TICKETS',...pt(0,.283),h+.686,.857,.139,a,white,walnut)
  Q.ticket++
 }
 // The two galleries share one continuous stair between floor origins.
 const dz=f===12?-4.2:0
 // 장부 42(광수 12/28 "계단 밑에 공고리가 없네"): 디딤판 밑에 콘크리트 계단판(경사 직각 두께 16 cm)·계단참 판·12층 바닥 끝 보. 검사 = tools/stair_plate_check.js
 // 계단 조각은 모두 keep26(앞벽을 낮춰 볼 때 판·디딤·난간이 따로 숨거나 눌리지 않게 한 몸으로). 폭 1.492 = 난간 유리(±0.75)와 같은 면이 되지 않게 4 mm 안쪽.
 const concrete='#B5A796',SW=1.492,RISE=.175,GO=.27,WAIST=.16/cos(atan2(RISE,GO))
 const west43=x=>x<9&&globalThis.Stair43?.mode,base43=x=>west43(x)==='a'?'#1B1E27':west43(x)?'#23262F':concrete // 서쪽 안 계단 시안을 켜면 마감은 Stair43 이 그리고 여기서는 콘크리트만
 const part=o=>{o.userData.keep26=true;return o}
 function plate(x,y,s,r){
  const pos=[],nor=[],idx=[],soffit=t=>max(r+t*RISE/GO-WAIST,r?-9:0)
  const face=(p,n)=>{const k=pos.length/3;for(const [X,t,z]of p){pos.push(X,h+dz+z,-(y+s*t));nor.push(...n)}for(let i=1;i<p.length-1;i++)idx.push(k,k+i,k+i+1)}
  const l=11*GO,lo=r?0:WAIST*GO/RISE,wing=r?0:(2.1-WAIST-soffit(l))*GO/RISE,k=1/hypot(RISE,GO),e=SW/2
  for(const d of [-1,1]){
   const X=x+d*e
   for(let j=0;j<11;j++){
    const a=j*GO,b=a+GO,top=r+(j+1)*RISE-.14 // 디딤 상자의 밑면
    face(!r&&a<lo&&b>lo?[[X,a,0],[X,lo,0],[X,b,soffit(b)],[X,b,top],[X,a,top]]:[[X,a,soffit(a)],[X,b,soffit(b)],[X,b,top],[X,a,top]],[d,0,0])
   }
   if(wing)face([[X,l,soffit(l)],[X,l+wing,2.1-WAIST],[X,l,2.1-WAIST]],[d,0,0]) // 아래 계단의 밑면이 계단참 판 밑까지 이어짐
  }
  face([[x-e,lo,soffit(lo)],[x+e,lo,soffit(lo)],[x+e,l+wing,soffit(l+wing)],[x-e,l+wing,soffit(l+wing)]],[0,-GO*k,-s*RISE*k])
  if(r){ // 위 끝: 12층 바닥 끝의 보
   face([[x-e,l,soffit(l)],[x+e,l,soffit(l)],[x+e,l,r+l*RISE/GO],[x-e,l,r+l*RISE/GO]],[0,0,-s])
   part(box(x,y+s*(l-.15),dz+3.60,SW-.008,.2,.36,base43(x)))
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(idx)
  part(C.add(new T.Mesh(g,C.mtl(base43(x))))).name='안 계단 콘크리트 계단판'
  Q.plates=(Q.plates||0)+1
 }
 function flight(x,y,s,r){
  plate(x,y,s,r)
  for(let j=0;j<12;j++){
   const z=dz+r+(j+1)*.175,V=y+s*(j*.27+.135)
   // 디딤 코 1.2 cm, 챌판은 콘크리트보다 6 mm 앞(전에는 같은 면이라 줄무늬로 번쩍임)
   if(j<11)part(box(x,V,z-.14,SW,.27,.14,base43(x)))
   if(west43(x))continue
   if(j<11){part(box(x,V-s*.006,z,SW,.282,.023,ash))}
   part(box(x,V-s*.1335,z-.175,SW-.006,.015,.175,walnut))
   if(!(j%2)||j===11)for(const dir of [-1,1])part(cyl(x+(x<9&&dir<0?-.655:.737*dir)/* 서쪽은 벽 면(x 8.08)에서 손잡이를 떼어 묻히지 않게 */,y+j*s*.27,z,.019,1.2,brass,6))
  }
  Q.stairs+=12
 }
 function rail(points){
  for(let i=1;i<points.length;i++){
   const [x,y,z]=points[i-1],[u,v,t]=points[i]
   for(const H of [.92,1.2])part(C.bar(x,y,h+dz+z+H,u,v,h+dz+t+H,H<1?.03:.021,H<1?walnut:brass,8))
  }
  for(const [x,y,z]of [points[0],points.at(-1)]){
   part(C.bar(x,y,h+dz+z+1.2,x,y,h+dz+z+.66,.023,brass))
   part(C.bar(x,y,h+dz+z+.92,x,y,h+dz+z+.78,.032,walnut))
  }
 }
 flight(8.8,53.06,1,0);flight(8.8,57.53,1,2.1);flight(66.7,51.4,1,0);flight(68.3,54.37,-1,2.1)
 for(const [x,y,w,d]of [[8.8,56.78,SW,1.5],[67.5,55.118,3.192,1.496]]){ // 계단참: 콘크리트 판 + 나무 마감(계단판과 같은 두께로 이어짐)
  part(box(x,y,dz+2.1-WAIST,w,d,WAIST,base43(x)));if(!west43(x))part(box(x,y,dz+2.1,w,d,.023,ash))
 }
 for(const i of [-1,1]){
  const x=8.8+(i<0?-.655:.737),U=66.7+.737*i,V=68.3-.737*i,y=i<0?55.831:54.4
  if(!west43(8.8))rail([[x,53.06,.175],[x,56.03,2.1],[x,57.53,2.1],[x,60.5,4.2]])
  rail([[U,51.4,.175],[U,54.37,2.1],[U,y,2.1],[V,y,2.1],[V,54.37,2.275],[V,51.4,4.2]])
  if(i<0)for(const j of [U,V])part(cyl(j,y,dz+2.1,.021,1.2,brass,6))
 }
 if(d.media20&&!window.Seat43.on){
  const media=atlas('media'),second=media.clone()
  second.transparent=true;second.depthWrite=false
  const m=C.dynamic(pic(media,12.66,49.149,1.744,5.432,2.73,PI,d.media20[0]))
  const m2=C.dynamic(pic(second,12.66,49.155,1.744,5.432,2.73,PI,d.media20[1]))
  // 11F media wall: the cutaway exposes the south back. Keep the original
  // 44 mm envelope and the north video faces, including the crossfade gap.
  const case42=(x,y,z,w,d,t,c)=>{box(x,y,z,w,d,t,c).userData.keep26=true}
  case42(12.66,49.130,.33,5.562,.026,2.842,ink)
  case42(12.66,49.112,.38,5.462,.010,2.742,brass)
  for(let j=-1;j<=1;j++)case42(12.66+j*1.794,49.103,.422,1.782,.008,2.658,'#928B7F')
  Q.media=d.media20.length;let last=-1
  C.hooks.push((dt,clock)=>{
   const time=clock/7,k=Math.floor(time)%Q.media
   if(k!==last){last=k;map(m,d.media20[k]);map(m2,d.media20[(k+1)%Q.media]);Q.frame=k}
   second.opacity=max(0,(time%1-.75)*4)
  })
 }
 if(f===11||f===12)window.Seat43.draw(C,T,f,h+dz) // 의자
 // 장부 43(광수 12/29 05:22 "미디어아트 넣는걸로" · 끄기 &media43=0): 미디어아트관 세 벽과 바닥까지 영상, 벽은 어둡게.
 // 그림은 이미 쓰는 영상 그림 B21 한 장. 문·유도등·경보기 자리는 뚫는다. 안 계단은 밑을 벽으로 막아(안쪽 창고) 그 옆벽에도 비춘다(광수 12/29 06:00). 디딤판·챌판·손잡이·계단판은 제 색. 뒤에서는 안 보이는 한쪽 면(앞벽 낮춰 보기에서 저절로 빠짐).
 if((f===11||f===12)&&!/[?&]media43=0(?:&|$)/.test(globalThis.location?.search||'')){
  let tex43
  jobs.push(new Promise(done=>{tex43=new T.TextureLoader().load('packs/boards26/B21.webp?v='+(globalThis.packV26?.('boards26/B21.webp')||1),()=>done(),undefined,()=>{Q.failures.push('B21 그림 불러오기 오류');done()})}))
  tex43.encoding=T.sRGBEncoding;tex43.anisotropy=4;tex43.wrapS=tex43.wrapT=T.MirroredRepeatWrapping;textures.push(tex43)
  const film=new T.MeshBasicMaterial({map:tex43}),water=new T.MeshBasicMaterial({map:tex43}),night=new T.MeshBasicMaterial({color:new T.Color('#161925').convertSRGBToLinear()})
  film.color.setScalar(window.Seat43.on?.8:1.25);water.color.setScalar(window.Seat43.on?.7:1.5)
  window.Seat43.screen(C,T,h+dz,tex43)
  window.Stair43.draw(C,T,f,h+dz,tex43,window.Seat43.mesh)
  const top43=f===11?3.72:7.6,S43=18.63 // 그림 한 장의 폭(m) = 서쪽 벽 11.27 + 북쪽 벽 7.36: 두 벽에 한 장이 한 번만 펼쳐짐
  const sheet=(poly,holes,at,uv,mat,side)=>{
   const V=p=>p.map(q=>new T.Vector2(...q)),s=new T.Shape(V(poly));for(const q of holes)s.holes.push(new T.Path(V(q)))
   const g=new T.ShapeGeometry(s),p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal,N=at.n
   for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i);u.setXY(i,...uv(a,b));p.setXYZ(i,...at(a,b));n.setXYZ(i,...N)}
   const m=C.add(new T.Mesh(g,mat));m.name='미디어아트관 영상 시안 43';if(side)m.userData.wall18=side
   Q.media43=(Q.media43||0)+g.index.count/3
  }
  const rect43=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]]
  // 바닥까지 뚫린 문 자리(u~v, 높이 H)를 뺀 네모
  const door43=(a,b,c,d,u,v,H)=>[[a,b],[u,b],[u,H],[v,H],[v,b],[c,b],[c,d],[a,d]]
  // [방향, 벽 자리(안쪽으로 i m), 법선, 벽 길이 a~b, 그림 가운데, 어두운 바탕, 구멍, 영상 다각형]
  const wall43=(side,at,n,U,back,film0,holes)=>{
   const put=d=>Object.assign((a,z)=>at(a,z,d),{n}),uv=(a,z)=>[U(a),v43(z)]
   sheet(back,holes,put(0),uv,night,side);sheet(film0,holes,put(.012),uv,film,side)
  }
  const Z43=z=>h+dz+z,B43=.004,F43=.03,v43=z=>.28+(z-.4)/10.47 // 벽 어두운 바탕·영상의 아래 끝(바닥 영상 .034 보다 조금 밑이라 바닥과 바로 맞닿음)
  // 그림이 이어지는 차례: 서쪽 벽과 계단 옆벽은 같은 자리에 같은 그림(위는 도시, 아래는 강물) → 북쪽 벽까지 한 장으로 쭉 → 동쪽은 그림의 어두운 끝(북동 모서리)에서 뒤집어 이음
  const uW=a=>(a-49.12)/S43,uN=a=>uW(60.39)+(a-9.545)/S43,uE=a=>uN(16.9)+(60.39+a)/S43
  // 안 계단 선: 디딤판이 y 53.06 에서 오르기 시작, 계단참 56.03~57.53. c = 선에서 얼마나 위·아래
  const K43=RISE/GO
  // 서쪽: 아래 선은 디딤판 속(계단 선에서 4 cm 밑)으로 넣어 계단과 벽 사이 맨벽이 안 남게
  {const lap=.04,yAt=z=>57.53+(z-2.1+lap)/K43,zAt=y=>2.1+(y-57.53)*K43-lap
   const poly=(t,b)=>[[49.12+t,b],[53.06+(b+lap)/K43,b],[56.03,2.97*K43-lap],[56.03,2.1-lap],[57.53,2.1-lap],...(f===12?[[60.38,zAt(60.38)],[60.38,top43-t]]:[[yAt(top43-t),top43-t]]),[49.12+t,top43-t]]
   wall43('W',(a,z,d)=>[8.098+d,Z43(z),-a],[1,0,0],uW,poly(0,B43),poly(.12,F43),[])}
  // 계단 옆벽(x 9.53, 안쪽 창고): 바닥에서 계단판 밑면까지. 창고 문은 같은 그림 위에 실금과 손잡이·작은 이름표만
  {const at=(a,z,d)=>[9.531+d,Z43(z),-a],y1=60.39
   // 윗변 = 계단판 밑면에서 c 만큼 아래로 나란히. 위 끝은 12층 바닥 끝 보(밑면 3.60) 아래에서 멈춤
   const poly=(c,b)=>{const y0=53.06+(b+WAIST+c)/K43,y2=53.06+2.1/K43,y3=57.53,ye=y3+(3.59-(2.1-WAIST-c))/K43
    return [[y0,b],[y1,b],[y1,3.59],[ye,3.59],[y3,2.1-WAIST-c],[y2,2.1-WAIST-c]]}
   const [l,r,H]=[58.78,59.58,2.05],g=.012
   wall43('S42',at,[1,0,0],uW,poly(-.02,B43),(p=>[p[0],[l-g,F43],[l-g,H+g],[r+g,H+g],[r+g,F43],...p.slice(1)])(poly(.03,F43)),[])
   sheet([[l,F43],[r,F43],[r,H],[l,H]],[],Object.assign((a,z)=>at(a,z,.012),{n:[1,0,0]}),(a,z)=>[uW(a),v43(z)],film)
   box(9.55,l+.09,dz+.95,.014,.022,.2,brass)
   C.text('창고',9.549,(l+r)/2,h+dz+1.62,.2,.09,half,'#D8D2C4','#1B2030')
   Q.store42=[l,r,H]}
  // 북쪽: 문 없이 한 벽(나가는 문은 12/29 10:30 없앰). 12층 높이에는 화장실 벽(x 13.5 동쪽)만 있고 나머지는 난간이라 11층 벽 높이에서 끝남
  wall43('N',(a,z,d)=>[a,Z43(z),-(60.39-d)],[0,0,1],uN,f===12?[[9.545,B43],[16.9,B43],[16.9,top43],[13.5,top43],[13.5,3.72],[9.545,3.72]]:rect43(9.545,B43,16.9,top43),
   f===12?[[9.545,F43],[16.89,F43],[16.89,top43-.12],[13.6,top43-.12],[13.6,3.6],[9.545,3.6]]:rect43(9.545,F43,16.89,top43-.12),[])
  // 동쪽(12층은 벽 없이 난간 → 11층 벽 높이 3.72 까지): 드나드는 문(y 53.8~56.2)·유도등, 시각경보기(y 52.9)를 비움. a = 남쪽으로 가는 자리라 부호가 바뀜
  wall43('E',(a,z,d)=>[16.9-d,Z43(z),a],[-1,0,0],uE,door43(-60.38,B43,-49.12,3.72,-56.45,-53.55,2.95),door43(-60.37,F43,-49.24,3.6,-56.55,-53.45,3.05),[rect43(-53.2,1.9,-52.6,2.8)])
  if(f===12&&!globalThis.Seat43?.on)sheet(rect43(-15.4,.42,-9.92,3.15),[],Object.assign((a,z)=>[-a,Z43(z),-49.16],{n:[0,0,-1]}),(a,z)=>[(a+15.4)/5.48,.06+(z-.42)/2.73*.88],film,'S')
  // 바닥: 같은 그림의 강물 쪽(아래 40 %). 벽과 계단 옆벽까지 닿게
  const floor43=Object.assign((a,b)=>[a,h+dz+.034,-b],{n:[0,1,0]})
  sheet([[8.09,49.1],[16.91,49.1],[16.91,60.4],[9.52,60.4],[9.52,53.07],[8.09,53.07]],[],floor43,(a,b)=>[.5+(a-12.5)/13,.02+(b-49.2)/11.2*(globalThis.Seat43?.on?.32:.4)],water)
 }
 C.readyUpper20=Promise.all(jobs)
 C.upper19Free=()=>textures.forEach(t=>t.dispose())
}
