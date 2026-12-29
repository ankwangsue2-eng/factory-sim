// 미디어아트관(11·12층 두 층 뚫린 방) 위 빈 공간 시안 셋 — 광수 12/29 21:54 "그 위층 공간이 활용이 없어". 기본 끔: 주소 뒤 &up43=a / b / c 일 때만 이 묶음을 받음(index.html floorPacks26). 회의록 docs/회의/미디어아트관_위공간_1229.md
// a 구름 다락(12층에서 들어가 눕고 앉아 내려다보는 다락 객석) · b 빛 물고기 떼(천장 고리 길에 매달려 도는 종이 등) · c 하늘 시계(매장 시각을 가리키는 매단 큰 고리)
// 자리는 모두 의자(y 52.6~56.6)·계단(x 9.55 서쪽)·스크린(남쪽)을 비운 북쪽 절반. 숫자는 도면 m: x 동쪽, y 북쪽, z 11층 바닥에서(12층 바닥 4.2, 12층 천장 7.4)
window.Up43=(()=>{
 const {PI,sin,cos,min,max,abs,hypot,floor}=Math,TA=PI*2
 const key=(/[?&]up43=([abc])(?:&|$)/.exec(globalThis.location?.search||'')||[])[1]||''
 const DECK=4.2,CEIL=7.4,DOOR=[57.95,59.75] // a: 동쪽 난간을 튼 드나드는 자리 1.8 m
 // 12층 난간(commons.js)을 나누는 줄: a 안만 동쪽 줄에 틈
 const gap=(f,x,y,u,v)=>key==='a'&&f===12&&x===17&&u===17&&min(y,v)<50?[[17,min(y,v),17,DOOR[0]],[17,DOOR[1],17,max(y,v)]]:[[x,y,u,v]]
 const rgb=c=>{const n=parseInt(c.slice(1),16);return [(n>>16)/255,(n>>8&255)/255,(n&255)/255]}
 // ── 함께 쓰는 만들기 틀: 삼각형 모으기(색은 화면 색, 네 번째 = 스스로 빛나는 정도)
 const bag=()=>({p:[],n:[],c:[],i:[]})
 const put=(g,p,n,c,e)=>{g.p.push(...p);g.n.push(...n);g.c.push(...c,e);return g.p.length/3-1}
 const face=(g,P,n,c,e=0)=>{const k=P.map(p=>put(g,p,n,c,e));for(let i=1;i<k.length-1;i++)g.i.push(k[0],k[i],k[i+1])}
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)}
 // 길(three 좌표)을 따라가는 둥근 봉. closed = 고리
 const sweep=(g,L,r,c,n=8,closed=false,e=0)=>{const N=L.length,R=L.map((q,i)=>{const t=unit(sub(L[closed?(i+1)%N:min(i+1,N-1)],L[closed?(i+N-1)%N:max(i-1,0)])),A=unit(cross(abs(t[1])>.95?[1,0,0]:[0,1,0],t)),B=cross(t,A);return Array.from({length:n},(_,j)=>{const w=(j+.5)*TA/n,d=A.map((v,k)=>v*cos(w)+B[k]*sin(w));return put(g,q.map((v,k)=>v+d[k]*r),d,c,e)})})
  for(let i=0;i<(closed?N:N-1);i++)for(let j=0;j<n;j++){const a=R[i],b=R[(i+1)%N],m=(j+1)%n;g.i.push(a[j],a[m],b[m],a[j],b[m],b[j])}
  if(!closed)for(const [i,s]of [[0,-1],[N-1,1]]){const t=unit(sub(L[min(i+1,N-1)],L[max(i-1,0)])).map(v=>v*s);face(g,R[i].map(k=>g.p.slice(k*3,k*3+3)),t,c,e)}}
 const ball=(g,q,r,c,e=0,n=14,m=9)=>{const k=Array.from({length:m+1},(_,j)=>Array.from({length:n},(_,i)=>{const a=i*TA/n,b=j*PI/m,d=[sin(b)*cos(a),cos(b),sin(b)*sin(a)];return put(g,q.map((v,x)=>v+d[x]*r),d,c,e)}));for(let j=0;j<m;j++)for(let i=0;i<n;i++){const o=(i+1)%n;g.i.push(k[j][i],k[j][o],k[j+1][o],k[j][i],k[j+1][o],k[j+1][i])}}
 const solid=T=>new T.ShaderMaterial({name:'위 공간 43 쇠·빛',side:T.DoubleSide,vertexShader:'attribute vec4 tone43;varying vec4 c;varying vec3 n,w;void main(){c=tone43;n=mat3(modelMatrix)*normal;vec4 P=modelMatrix*vec4(position,1.);w=P.xyz;gl_Position=projectionMatrix*viewMatrix*P;}',
  fragmentShader:`varying vec4 c;varying vec3 n,w;void main(){vec3 N=normalize(n),E=isOrthographic?normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])):normalize(cameraPosition-w);if(dot(N,E)<0.)N=-N;float g=1.-clamp(dot(N,E),0.,1.),fill=.84+.17*N.y+.07*dot(N,vec3(.48,.65,.56))+.20*g*g+.30*smoothstep(.55,.95,reflect(-E,N).y);
   vec3 q=mix(c.rgb*fill,c.rgb*(1.12-.22*g),c.a);gl_FragColor=vec4(pow(max(vec3(0.),q),vec3(2.2))*(1.+.35*c.a),1.);
   #include <encodings_fragment>
  }`})
 const build=(C,T,g,name,mat)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(g.p,3));q.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));q.setAttribute('tone43',new T.Float32BufferAttribute(g.c,4));q.setIndex(g.i);const m=C.add(new T.Mesh(q,mat),true);m.name=name;m.userData.keep26=true;return m}
 const out={key,gap,parts:[],tris:0}
 const keep=(o,n)=>{o.userData.keep26=true;out.parts.push(o);out.tris+=n;return o}

 // ══ a 구름 다락 ══ 12층 바닥과 같은 높이로 북쪽에서 내민 다락. 동쪽 복도에서 턱 없이 들어감. 앞줄 눕는 구름 방석 2인 × 2 + 휠체어 1, 뒷줄 긴 의자 7자리 = 12명
 // 버팀: 북쪽 12층 바닥 끝에서 내민 쇠 갈비 4 + 앞쪽 매단 봉 3(천장 보). 밑면에 스프링클러 3·감지기 1(다락이 위 헤드를 가리므로). 유리 난간 1.24(12층과 같음)
 const LOBE=[11.6,13.3,15],X0=10.5,X1=17,BACK=60.38
 const front=x=>57.55-.17*(x>15.85?-1:cos(TA*(x-LOBE[0])/1.7))
 const edge=(()=>{const L=[[X0,BACK],[X0,58.45]],q=[11.2,front(11.2)];for(let i=1;i<=8;i++){const t=i/8;L.push([X0*(1-t)*(1-t)+2*t*(1-t)*X0+t*t*q[0],58.45*(1-t)*(1-t)+2*t*(1-t)*57.5+t*t*q[1]])}for(let x=11.34;x<16.9;x+=.14)L.push([x,front(x)]);L.push([X1,front(X1)]);return L})()
 function loft(C,T,h){
  const {shop,kit,pair,FAB,WOOD,METAL,GRAIN}=window.Craft43(C,T,h),near=shop(),far=shop(),V=(x,y,z)=>[x,h+z,-y]
  for(const [g,fine]of [[near,true],[far,false]]){
   const K=kit(g,0,0),flat=(L,z,c,fx,up)=>{const tri=T.ShapeUtils.triangulateShape(L.map(q=>new T.Vector2(...q)),[]),k=L.map(q=>put(g,V(...q,z),[0,up,0],rgb(c),fx));for(const t of tri)g.i.push(...t.map(i=>k[i]))}
   const side=(L,z0,z1,c,fx,o=0)=>{for(let i=1;i<L.length;i++){const [a,b]=[L[i-1],L[i]],n=unit([b[1]-a[1],0,b[0]-a[0]].map((v,j)=>j===0?v:v));face(g,[V(...a,z0),V(...b,z0),V(...b,z1),V(...a,z1)].map(p=>[p[0]+n[0]*o,p[1],p[2]+n[2]*o]),n,rgb(c),fx)}}
   const plan=[...edge,[X1,BACK]],inner=d=>edge.map(([x,y],i)=>{const a=edge[max(i-1,0)],b=edge[min(i+1,edge.length-1)],n=unit([a[1]-b[1],b[0]-a[0]]);return [min(X1,x+n[0]*d),min(BACK,y+n[1]*d)]})
   flat(plan,DECK,'#5F4A3C',WOOD,1);flat([...inner(.2),[X1,BACK]],DECK+.006,'#45425F',FAB,1) // 가장자리 나무 띠 + 짙은 남보라 카펫
   flat(plan,3.95,'#20222B',METAL,-1);side(edge,3.95,4.03,'#1A1C24',METAL);side(edge,4.075,DECK,'#5F4A3C',WOOD)
   K.block(X0,13.49,BACK,60.5,3.95,DECK,'#5F4A3C',WOOD)
   K.block(X1-.05,X1+.03,...DOOR,DECK,DECK+.012,'#A58C62',METAL) // 들어가는 자리 바닥 쇠띠
   for(const x of [10.9,12.45,14.15,16.4]){const y=max(57.95,front(x)+.25);K.block(x-.05,x+.05,y,BACK,3.83,3.95,'#2B2E38',METAL);K.block(x-.05,x+.05,59.3,BACK,3.70,3.83,'#2B2E38',METAL)} // 내민 쇠 갈비
   if(fine)for(const x of [11.7,13.3,15.3]){K.rod([x,59,3.95],[x,59,3.86],.012,'#C9CCD2',METAL,8);K.rod([x,59,3.862],[x,59,3.855],.032,'#C9CCD2',METAL,10)}
   if(fine)K.rod([14.4,58.6,3.95],[14.4,58.6,3.90],.05,'#E8E8E4',METAL,14)
   // 매단 봉: 바닥판 고리 → 천장 보. 손 닿는 1.3 m 는 난간 바깥 줄에 있음
   for(const x of [10.52,12.45,14.15]){const y=x<11?58.75:front(x)-.03;K.rod([x,y,3.9],[x,y,CEIL],.014,'#8F95A1',METAL,fine?10:6);K.rod([x,y,4.0],[x,y,4.12],.028,'#5A606D',METAL,fine?10:6);K.block(x-.07,x+.07,y-.07,y+.07,CEIL-.02,CEIL,'#5A606D',METAL)}
   // 난간: 유리는 따로. 아래 홈 쇠, 위 손잡이(나무), 기둥
   const L=inner(.05).slice(0),H=DECK+1.22,tone=rgb('#8C6A43')
   sweep(g,L.map(q=>V(...q,H)),.024,tone,fine?10:6,false,METAL);sweep(g,L.map(q=>V(...q,DECK+.035)),.02,rgb('#3A3F4B'),4,false,METAL)
   {let s=9;for(let i=1;i<L.length;i++){s+=hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);if(s>1.1||i===L.length-1){s=0;K.rod([...L[i],DECK],[...L[i],H],.011,'#6B707C',METAL,fine?8:5)}}}
   // 앞줄: 구름 눕는 방석(2인) — 떠 있는 받침 + 부푼 앉는 방석 둘 + 등 방석 + 작은 베개
   for(const [i,x]of LOBE.slice(0,2).entries()){const {rounded,pad,box}=kit(g,x,58.12),z=DECK+.006,tint=['#D9D6E6','#CFCDE0'][i]
    box(0,0,z,1.24,.78,.07,'#23262F',METAL);rounded(0,0,z+.07,1.44,.98,.06,'#6A5243',.12,fine?4:2)
    for(const s of [-1,1]){pad(s*.358,.04,z+.128,.735,.98,.2,tint,s+2,false,!fine);pad(s*.358,-.33,z+.30,.72,.36,.17,tint,s+3,true,!fine)}
    pad(-.42,-.13,z+.33,.36,.2,.1,'#E0A47C',1,true,!fine);pad(.42,-.13,z+.33,.36,.2,.1,'#7FA8A6',2,true,!fine)}
   // 뒷줄: 북쪽 벽·난간에 붙인 긴 의자 7자리(높이 .45)
   {const n=7,w=.61,cx=12.95,{box,rounded,pad}=kit(g,cx,60.06),z=DECK+.006
    for(const u of [-1.95,-.65,.65,1.95])box(u,.0,z,.05,.38,.15,'#23262F',METAL)
    rounded(0,0,z+.15,n*w,.52,.06,'#5B4438',.05,2);box(0,-.27,z+.17,n*w,.035,.62,'#5B4438',WOOD)
    for(let j=0;j<n;j++){const u=(j-(n-1)/2)*w,c=['#8A86A8','#827F9F','#908CAF'][j%3];pad(u,.02,z+.21,.6,.5,.22,c,j%2,false,!fine);pad(u,-.235,z+.40,.6,.34,.09,c,j%2,true,!fine)}}
  }
  const [p,q]=pair('위 공간 43 a 구름 다락',near,far);keep(p,near.i.length/3);keep(q,0)
  // 빛: 다락 앞면 아래 빛 줄, 작은 둥근 등 셋, 휠체어 자리 표시
  const L=bag(),line=rgb('#FFE3B0')
  for(let i=1;i<edge.length;i++){const [a,b]=[edge[i-1],edge[i]],n=unit([b[1]-a[1],0,b[0]-a[0]]);face(L,[V(...a,4.03),V(...b,4.03),V(...b,4.075),V(...a,4.075)],n,line,1)}
  for(const [x,y]of [[12.45,57.98],[10.86,58.75],[14.13,57.98]]){sweep(L,[V(x,y,DECK+.006),V(x,y,DECK+.05)],.07,rgb('#8C6A43'),14);ball(L,V(x,y,DECK+.16),.115,rgb('#FFE9C6'),1)}
  {const [x0,x1,y0,y1]=[14.55,15.45,57.72,59.12],z=DECK+.014,c=rgb('#A9BED2');for(const [a,b,u,v]of [[x0,y0,x1,y0+.07],[x0,y1-.03,x1,y1],[x0,y0,x0+.03,y1],[x1-.03,y0,x1,y1]])face(L,[V(a,b,z),V(u,b,z),V(u,v,z),V(a,v,z)],[0,1,0],c,.6)}
  keep(build(C,T,L,'위 공간 43 a 빛',solid(T)),L.i.length/3)
  const cv=document.createElement('canvas');cv.width=128;cv.height=160;{const x=cv.getContext('2d');x.lineCap=x.lineJoin='round';x.lineWidth=11;x.strokeStyle=x.fillStyle='#DCE9F2';x.translate(-14,16);x.beginPath();x.arc(66,10,11,0,7);x.fill();x.beginPath();x.moveTo(64,34);x.lineTo(68,72);x.lineTo(100,72);x.lineTo(116,108);x.moveTo(66,50);x.lineTo(94,50);x.stroke();x.beginPath();x.arc(68,86,32,-2.1,-5.85,true);x.stroke()}
  const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;const mg=new T.PlaneGeometry(.44,.55);mg.rotateX(-PI/2);mg.translate(15,h+DECK+.016,-58.45)
  keep(C.add(new T.Mesh(mg,paint(T,tex)),true),2).name='위 공간 43 a 휠체어 자리'
  // 가구 밑 그늘(가장자리로 흐려짐)
  {const p=[],u=[],id=[];for(const [cx,cy,w,d]of [...LOBE.slice(0,2).map(x=>[x,58.12,1.44,.98]),[12.95,60.06,4.27,.52]]){const o=p.length/3,e=.17;for(const [m,a]of [[e,0],[-.12,1]])for(const [i,j]of [[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(...V(cx+i*(w/2+m),min(BACK,cy+j*(d/2+m)),DECK+.012));u.push(a,0)}for(let i=0;i<4;i++){const j=(i+1)%4;id.push(o+i,o+j,o+4+j,o+i,o+4+j,o+4+i)}id.push(o+4,o+5,o+6,o+4,o+6,o+7)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(id)
   const m=keep(C.add(new T.Mesh(g,new T.ShaderMaterial({name:'위 공간 43 그늘',transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){gl_FragColor=vec4(.012,.012,.03,.62*u.x*u.x);\n#include <encodings_fragment>\n}'})),true),id.length/3);m.name='위 공간 43 a 그늘';m.renderOrder=1}
  // 유리
  const G=bag(),I=edge.map(([x,y],i)=>{const a=edge[max(i-1,0)],b=edge[min(i+1,edge.length-1)],n=unit([a[1]-b[1],b[0]-a[0]]);return [min(X1,x+n[0]*.05),min(BACK,y+n[1]*.05)]})
  for(let i=1;i<I.length;i++){const [a,b]=[I[i-1],I[i]];face(G,[V(...a,DECK+.05),V(...b,DECK+.05),V(...b,DECK+1.2),V(...a,DECK+1.2)],unit([b[1]-a[1],0,b[0]-a[0]]),[.62,.72,.78],0)}
  const glass=new T.ShaderMaterial({name:'위 공간 43 유리',side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:'varying vec3 n,w;void main(){n=normal;vec4 P=modelMatrix*vec4(position,1.);w=P.xyz;gl_Position=projectionMatrix*viewMatrix*P;}',fragmentShader:`varying vec3 n,w;void main(){vec3 E=isOrthographic?normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])):normalize(cameraPosition-w);float g=1.-abs(dot(normalize(n),E));gl_FragColor=vec4(.42,.52,.58,.07+.16*g*g);\n#include <encodings_fragment>\n}`})
  const m=keep(build(C,T,G,'위 공간 43 a 유리',glass),G.i.length/3);m.renderOrder=3
 }
 const paint=(T,tex)=>new T.ShaderMaterial({name:'위 공간 43 그림',uniforms:{map:{value:tex}},transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D map;varying vec2 u;void main(){vec4 q=texture2D(map,u);if(q.a<.02)discard;gl_FragColor=q;\n#include <encodings_fragment>\n}'})

 // ══ b 빛 물고기 떼 ══ 종이 등 물고기 78마리가 천장의 타원 고리 길 넷에 가는 줄로 매달려 한 방향으로 천천히 돎. 줄 길이가 차례로 짧아져, 돌면 떼가 아래에서 위로 헤엄쳐 오르는 것처럼 보임
 // 고리 길 넷은 같은 각속도(모터 하나). 가장 낮은 배 z 3.2(손 안 닿음), 12층 난간에서 1.2 m 밖. 청소·점검은 전동 윈치로 의자 없는 북쪽 바닥에 내려서 함
 function fish(C,T,h){
  const O=[13.4,58],RX=2.35,RY=1.2,ROAD=[1,.84,.68,.52],TOP=7.05,N=78,rand=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4317)
  const b=bag(),uv=[]
  // 몸: 코 -.5 → 꼬리 .42, 여덟 모 종이 등. uv = (몸길이 자리, 위아래)
  const R=[[-.5,.012],[-.43,.062],[-.3,.112],[-.1,.135],[.12,.105],[.3,.056],[.42,.024]],n=8,vtx=(p,q)=>{const k=put(b,p,q,[1,1,1],0);uv.push(p[0],p[1]);return k}
  const rings=R.map(([s,r],i)=>Array.from({length:n},(_,j)=>{const a=(j+.5)*TA/n,sl=i<3?.55:-.35;return vtx([s,sin(a)*r+(s<0?.01:0),cos(a)*r*.58],unit([-sl,sin(a),cos(a)]))}))
  for(let i=0;i+1<R.length;i++)for(let j=0;j<n;j++){const m=(j+1)%n;b.i.push(rings[i][j],rings[i][m],rings[i+1][m],rings[i][j],rings[i+1][m],rings[i+1][j])}
  const fin=(L,q)=>{const k=L.map(p=>vtx(p,q));for(let i=1;i<k.length-1;i++)b.i.push(k[0],k[i],k[i+1])}
  fin([[.40,0,0],[.52,.09,0],[.70,.17,0],[.63,.06,0],[.58,0,0]],[0,0,1]);fin([[.40,0,0],[.52,-.09,0],[.70,-.17,0],[.63,-.06,0],[.58,0,0]],[0,0,1])
  fin([[-.22,.12,0],[-.06,.215,0],[.10,.185,0],[.16,.09,0]],[0,0,1]);fin([[.08,-.10,0],[.2,-.17,0],[.24,-.06,0]],[0,0,1])
  for(const s of [-1,1])fin([[-.24,-.03,s*.062],[-.06,-.09,s*.19],[-.02,-.05,s*.15],[-.14,-.03,s*.07]],[0,1,0])
  const A=[],B=[]
  // 서로 안 닿게: 같은 각속도라 사이가 돌 때만 조금 바뀜 → 도는 자리 여덟에서 다 재고, 닿으면 자리를 다시 뽑음
  const spot=(q,t)=>[q[1]*cos(q[0]+t),q[2]*sin(q[0]+t)],near=(p,ps,q,qs)=>{if(abs(p[3]-q[3])>.19*(ps+qs)+.03)return false;for(let i=0;i<8;i++){const w=i*TA/8,a=spot(p,w),b=spot(q,w),d=[a[0]-b[0],a[1]-b[1]],e=[-p[1]*sin(p[0]+w),p[2]*cos(p[0]+w)],l=hypot(...e);if(abs(d[0]*e[0]+d[1]*e[1])/l<.6*(ps+qs)&&abs(d[0]*e[1]-d[1]*e[0])/l<.13*(ps+qs)+.02)return true}return false}
  out.bump=0
  for(let i=0;i<N;i++){const u=(i+.5)/N,arm=i%3,big=i===2||i===37||i===64,size=big?1.1:.54+.26*rand();let q,n=0
   do{const k=ROAD[min(3,max(0,floor(u*4)+(n>30?floor(rand()*4)-1:rand()<.3?1:0)))],w=.2+n*.02;q=[u*TA*1.15+arm*TA/3+(rand()-.5)*w,RX*k,RY*k,min(6.45,max(3.35,3.4+2.95*u+(rand()-.5)*(.25+n*.01)))]}while(++n<160&&B.some((s,j)=>near(q,size,A[j],s[0])))
   if(n>=160)out.bump++
   A.push(q);B.push([size,[.05,.36,.62,.9][(arm+(rand()<.35?1:0))%4]+rand()*.06,rand()*TA,0])}
  const time={value:0},inst=(g,L)=>{for(const [k,v]of L)g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(v.flat()),4));g.instanceCount=N;g.boundingSphere=new T.Sphere(new T.Vector3(O[0],h+5.2,-O[1]),4.2);return g}
  const road=`uniform float t;attribute vec4 at43,is43;const vec2 O=vec2(${O.map(v=>v.toFixed(3))});vec3 seat(out vec2 way){float a=at43.x+t*.085;way=normalize(vec2(-at43.y*sin(a),at43.z*cos(a)));return vec3(O.x+at43.y*cos(a),${h.toFixed(3)}+at43.w+.035*sin(t*.7+is43.z),-(O.y+at43.z*sin(a)));}`
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(b.i);inst(g,[['at43',A],['is43',B]])
  const paper=new T.ShaderMaterial({name:'위 공간 43 종이 물고기',side:T.DoubleSide,uniforms:{t:time},vertexShader:road+`varying vec2 u;varying vec3 n,w;varying float hue,wide;void main(){vec2 f;vec3 q=seat(f);u=uv;hue=is43.y;wide=abs(position.z);
    vec3 p=position;float s=p.x+.5;p.z+=sin(t*2.3+is43.z-s*3.6)*.075*s*s;p*=is43.x;
    // 코(-x)가 가는 쪽을 봄. way = 도면 (동, 북) → three (x, -z)
    vec3 X=vec3(-f.x,0.,f.y),Y=vec3(0.,1.,0.),Z=cross(X,Y);n=X*normal.x+Y*normal.y+Z*normal.z;vec4 P=modelMatrix*vec4(q+X*p.x+Y*p.y+Z*p.z,1.);w=P.xyz;gl_Position=projectionMatrix*viewMatrix*P;}`,
   fragmentShader:`varying vec2 u;varying vec3 n,w;varying float hue,wide;void main(){vec3 N=normalize(n),E=isOrthographic?normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])):normalize(cameraPosition-w);float g=abs(dot(N,E));
    vec3 a=vec3(1.,.77,.46),b=vec3(1.,.60,.44),c=vec3(.47,.87,.82),d=vec3(.77,.70,1.);vec3 q=hue<.2?a:hue<.5?c:hue<.75?b:d;
    float body=step(u.x,.42)*step(abs(u.y-.005),.14),lamp=exp(-10.*(u.x+.1)*(u.x+.1));                       // 뱃속 등불
    q=mix(q*.74,mix(q,vec3(1.,.96,.86),.72)*1.12,lamp*(.25+.75*g))*(.80+.20*g)+.05*N.y;
    float px=max(fwidth(u.x),1e-4),rib=9e9;for(int i=0;i<5;i++){float s=i==0?-.43:i==1?-.3:i==2?-.1:i==3?.12:.3;rib=min(rib,abs(u.x-s));}
    q*=1.-.42*(1.-smoothstep(.006,.006+px,rib))*step(u.x,.4)*(1.-smoothstep(.02,.06,px));                      // 대나무 살
    if(u.x>.42)q*=.80+.18*sin(u.y*120.)*(1.-smoothstep(.01,.03,px));
    if(wide>.02&&distance(u,vec2(-.40,.022))<.017)q=vec3(.10,.10,.16);
    gl_FragColor=vec4(pow(max(q,vec3(0.)),vec3(2.2))*1.18,1.);
    #include <encodings_fragment>
   }`})
  const m=keep(C.add(new T.Mesh(g,paper),true),b.i.length/3*N);m.name='위 공간 43 b 빛 물고기'
  const lg=new T.InstancedBufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,1,0],3));inst(lg,[['at43',A],['is43',B]])
  const wire=new T.ShaderMaterial({name:'위 공간 43 줄',transparent:true,depthWrite:false,uniforms:{t:time},vertexShader:road+`void main(){vec2 f;vec3 q=seat(f);q.y=mix(q.y+.12*is43.x,${(h+TOP).toFixed(3)},position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,fragmentShader:'void main(){gl_FragColor=vec4(.42,.45,.52,.20);\n#include <encodings_fragment>\n}'})
  keep(C.add(new T.LineSegments(lg,wire),true),0).name='위 공간 43 b 줄'
  // 천장 고리 길과 매단 봉·윈치
  const r=bag(),ring=k=>Array.from({length:56},(_,i)=>[O[0]+RX*k*cos(i*TA/56),h+TOP,-(O[1]+RY*k*sin(i*TA/56))]),iron=rgb('#5B606C')
  for(const k of ROAD)sweep(r,ring(k),.012,iron,6,true)
  for(const a of [0,PI/2,PI,PI*1.5]){const e=k=>[O[0]+RX*k*cos(a),h+TOP+.03,-(O[1]+RY*k*sin(a))];sweep(r,[e(.5),e(1)],.010,iron,6);sweep(r,[e(.86),[e(.86)[0],h+CEIL,e(.86)[2]]],.01,iron,6)}
  keep(build(C,T,r,'위 공간 43 b 고리 길',solid(T)),r.i.length/3)
  C.hooks.push((dt,clock)=>{time.value=clock%7391})
 }

 // ══ c 하늘 시계 ══ 지름 3.8 m. 눕힌 숫자판 고리(12가 북쪽) 위에서 해 구슬 = 시, 달 구슬 = 분이 매장 시각을 가리키고, 영상 빛이 흐르는 고리 둘이 동서 축으로 천천히 뒤집힘
 // 버팀: 동서 축 양 끝의 멍에를 천장 보에서 쇠줄 둘씩(본줄 + 안전줄)로 매닮 → 도는 고리와 줄이 안 부딪침. 12층 난간에서 1.2 m 밖. 전동 윈치로 북쪽 빈 바닥까지 내려 점검
 function clock(C,T,h,tex){
  const O=[13.6,57.35,5.35],SIZE=1.2,UP=(CEIL-O[2])/SIZE,at=(x,y,z)=>[x,z,-y],R0=1.12,R1=1.43,g=bag(),brass=rgb('#C29A5B'),dark=rgb('#2A2E3D'),steel=rgb('#8F95A1')
  const root=C.add(new T.Group(),true);root.name='위 공간 43 c 하늘 시계';root.position.set(O[0],h+O[2],-O[1]);root.scale.setScalar(SIZE);root.userData.keep26=true;out.parts.push(root)
  const add=(o,n,p=root)=>{o.userData.live11=o.userData.keep26=true;p.add(o);out.tris+=n;return o}
  const metal=solid(T),mk=(b,name,p)=>{const m=build(C,T,b,name,metal);m.parent.remove(m);return add(m,b.i.length/3,p)}
  const circle=(r,z,n=72)=>Array.from({length:n},(_,i)=>at(r*sin(i*TA/n),r*cos(i*TA/n),z))
  for(const r of [R0,R1])sweep(g,circle(r,0),.022,brass,8,true)
  for(let i=0;i<72;i++){const p=(r,a,z)=>at(r*sin(a),r*cos(a),z),a=i*TA/72,b=(i+1)*TA/72;face(g,[p(R0,a,-.018),p(R1,a,-.018),p(R1,b,-.018),p(R0,b,-.018)],[0,-1,0],dark)}
  for(const s of [-1,1]){sweep(g,[at(s*.16,0,0),at(s*1.71,0,0)],.016,brass,8);sweep(g,[at(s*1.66,0,0),at(s*1.72,0,0)],.05,dark,12);for(const d of [-.05,.05])sweep(g,[at(s*1.69,d,.03),at(s*1.69,d,UP)],.007,steel,6);sweep(g,[at(s*1.69,0,UP-.14),at(s*1.69,0,UP)],.085,dark,12)}
  ball(g,[0,0,0],.17,rgb('#FFE2AE'),1,20,12);sweep(g,circle(.175,0,28),.012,brass,6,true)
  mk(g,'위 공간 43 c 뼈대')
  // 숫자판
  const S=1024,cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d'),px=S/2/R1;x.translate(S/2,S/2)
  x.fillStyle='#20253A';x.beginPath();x.arc(0,0,R1*px,0,TA);x.arc(0,0,R0*px,0,TA,true);x.fill()
  for(let i=0;i<60;i++){x.save();x.rotate(i*TA/60);x.fillStyle=i%5?'#7C86A6':'#F2CF8E';x.fillRect(i%5?-2:-4,-(R0+(i%5?.035:.055))*px,i%5?4:8,(i%5?.03:.05)*px);x.restore()}
  x.fillStyle='#FFE9C2';x.font=`700 ${.2*px}px 'Noto Sans KR','Noto Sans CJK KR',sans-serif`;x.textAlign='center';x.textBaseline='middle'
  for(let i=1;i<=12;i++){const a=i*TA/12,r=(R0+.185)*px;x.fillText(String(i),r*sin(a),-r*cos(a)+4)}
  const face43=new T.CanvasTexture(cv);face43.encoding=T.sRGBEncoding;face43.anisotropy=8;const plate=new T.RingGeometry(R0,R1,72,1);{const p=plate.attributes.position,u=plate.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/R1/2,.5+p.getY(i)/R1/2)}plate.rotateX(-PI/2)
  add(new T.Mesh(plate,paint(T,face43)),144).name='위 공간 43 c 숫자판'
  // 바늘: 해(시)·달(분). 북쪽(12)에서 시계 방향
  const hand=(r,ballR,z,w,c,e,name)=>{const b=bag();sweep(b,[at(0,.17,z),at(0,r,z)],w,brass,8);ball(b,at(0,r,z),ballR,rgb(c),e,18,11);if(ballR>.09)for(let i=0;i<12;i++){const a=i*TA/12;sweep(b,[at((ballR+.02)*sin(a),r+(ballR+.02)*cos(a),z),at((ballR+.075)*sin(a),r+(ballR+.075)*cos(a),z)],.009,rgb('#FFCB6B'),5,false,1)}return mk(b,name)}
  const sun=hand(.74,.115,.05,.017,'#FFC24E',1,'위 공간 43 c 해 구슬(시)'),moon=hand(.98,.065,.10,.011,'#E9F0FF',1,'위 공간 43 c 달 구슬(분)')
  // 영상이 흐르는 고리 둘: 넓이 .23, 두께 .02. 안팎은 빛, 옆은 놋쇠
  const time={value:0},flow=new T.ShaderMaterial({name:'위 공간 43 빛 고리',side:T.DoubleSide,uniforms:{map:{value:tex},t:time},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D map;uniform float t;varying vec2 u;void main(){vec3 q=texture2D(map,vec2(u.x*2.+t*.012,.30+u.y*.22)).rgb;float e=smoothstep(.5,.40,abs(u.y-.5)),run=pow(.5+.5*sin((u.x*2.-t*.05)*6.28318),6.);gl_FragColor=vec4(q*1.75*e+vec3(1.,.72,.38)*(.10+.55*run)*e+vec3(.03,.035,.06),1.);\n#include <encodings_fragment>\n}'})
  const hoop=(r,W,name)=>{const G=new T.Group();G.name=name;add(G,0);const p=[],u=[],id=[],n=96;for(const q of [r,r+.016])for(let i=0;i<=n;i++){const a=i*TA/n,o=p.length/3;p.push(q*cos(a),q*sin(a),-W/2,q*cos(a),q*sin(a),W/2);u.push(i/n,0,i/n,1);if(i<n)id.push(o,o+1,o+3,o,o+3,o+2)}
   const m=new T.BufferGeometry();m.setAttribute('position',new T.Float32BufferAttribute(p,3));m.setAttribute('uv',new T.Float32BufferAttribute(u,2));m.setIndex(id);add(new T.Mesh(m,flow),id.length/3,G).name=name+' 빛'
   const b=bag();for(const s of [-1,1])sweep(b,Array.from({length:n},(_,i)=>[(r+.008)*cos(i*TA/n),(r+.008)*sin(i*TA/n),s*W/2]),.014,brass,6,true);for(const s of [-1,1])sweep(b,[[s*(r-.03),0,0],[s*(r+.05),0,0]],.034,dark,12);mk(b,name+' 테',G);return G}
  const one=hoop(1.485,.19,'위 공간 43 c 고리 1'),two=hoop(1.57,.19,'위 공간 43 c 고리 2')
  const turn=(dt,s)=>{time.value=s%7391;one.rotation.x=.62+s*.05;two.rotation.x=2.25-s*.034;const m=globalThis.Day33?.minute;const M=Number.isFinite(m)?m:600+s/60;sun.rotation.y=-(M%720)/720*TA;moon.rotation.y=-(M%60)/60*TA}
  turn(0,0);C.hooks.push(turn)
 }
 function draw(C,T,f,h,tex){
  if(!key)return
  out.parts=[];out.tris=0
  ;({a:loft,b:fish,c:clock})[key](C,T,h,tex)
  out.draws=0;for(const p of out.parts)p.traverse(o=>{if(o.geometry)out.draws++})
  if(C.upper20Report)C.upper20Report.up43={안:key,세모:out.tris,그리기:out.draws}
 }
 return Object.assign(out,{draw,edge,DOOR})
})()
