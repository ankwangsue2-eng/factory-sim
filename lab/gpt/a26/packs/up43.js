// 미디어아트관(11·12층 두 층 뚫린 방) 위 빈 공간 시안 — 기본 끔: 주소 뒤 &up43=b~e 일 때만 이 묶음을 받음(index.html floorPacks26). 회의록 docs/회의/미디어아트관_위공간_1229.md
// b 빛 물고기 떼 · c 하늘 시계 = 첫 시안(허공에 매단 것만). d 물고기 둘레길 · e 샘의 방 = 광수 12/29 22:52 "1, 2층 다 쓸 수 있도록 하고 물고기나 이렇게 같이": 12층 바닥을 넓혀 위층도 전시실로 씀. a(구석 다락)는 떨어져 지움
// d·e: 11층 보기에서는 위층 바닥판·가구를 안 그림(층을 잘라 보는 방식). 의자·스크린·물길 계단은 자리까지 그대로. 숫자는 도면 m: x 동쪽, y 북쪽, z 11층 바닥에서(12층 바닥 4.2, 12층 천장 7.4)
window.Up43=(()=>{
 const {PI,sin,cos,min,max,abs,hypot,floor}=Math,TA=PI*2
 const key=(/[?&]up43=([b-e])(?:&|$)/.exec(globalThis.location?.search||'')||[])[1]||''
 const DECK=4.2,CEIL=7.4,UNDER=3.72,NORTH=[11.65,13.45],EAST=[50.3,52.1] // 위층 드나드는 틈 둘(1.8 m씩): 북쪽 = 계단 끝·매표대 옆, 동쪽 = 승강기 쪽 복도
 // 12층 난간(commons.js)을 나누는 줄: d·e 만 틈 둘
 const gap=(f,x,y,u,v)=>{if(f===12&&/[de]/.test(key)){if(x===17&&u===17)return [[17,min(y,v),17,EAST[0]],[17,EAST[1],17,max(y,v)]];if(y===60.5&&v===60.5)return [[max(x,u),y,NORTH[1],y],[NORTH[0],y,min(x,u),y]]}return [[x,y,u,v]]}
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

 const paint=(T,tex)=>new T.ShaderMaterial({name:'위 공간 43 그림',uniforms:{map:{value:tex}},transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D map;varying vec2 u;void main(){vec4 q=texture2D(map,u);if(q.a<.02)discard;gl_FragColor=q;\n#include <encodings_fragment>\n}'})

 // ══ b 빛 물고기 떼 ══ 종이 등 물고기 78마리가 천장의 타원 고리 길 넷에 가는 줄로 매달려 한 방향으로 천천히 돎. 줄 길이가 차례로 짧아져, 돌면 떼가 아래에서 위로 헤엄쳐 오르는 것처럼 보임
 // 고리 길 넷은 같은 각속도(모터 하나). 가장 낮은 배 z 3.2(손 안 닿음), 12층 난간에서 1.2 m 밖. 청소·점검은 전동 윈치로 의자 없는 북쪽 바닥에 내려서 함
 function body(){
  const b=bag(),uv=[]
  // 몸: 코 -.5 → 꼬리 .42, 여덟 모 종이 등. uv = (몸길이 자리, 위아래)
  const R=[[-.5,.012],[-.43,.062],[-.3,.112],[-.1,.135],[.12,.105],[.3,.056],[.42,.024]],n=8,vtx=(p,q)=>{const k=put(b,p,q,[1,1,1],0);uv.push(p[0],p[1]);return k}
  const rings=R.map(([s,r],i)=>Array.from({length:n},(_,j)=>{const a=(j+.5)*TA/n,sl=i<3?.55:-.35;return vtx([s,sin(a)*r+(s<0?.01:0),cos(a)*r*.58],unit([-sl,sin(a),cos(a)]))}))
  for(let i=0;i+1<R.length;i++)for(let j=0;j<n;j++){const m=(j+1)%n;b.i.push(rings[i][j],rings[i][m],rings[i+1][m],rings[i][j],rings[i+1][m],rings[i+1][j])}
  const fin=(L,q)=>{const k=L.map(p=>vtx(p,q));for(let i=1;i<k.length-1;i++)b.i.push(k[0],k[i],k[i+1])}
  fin([[.40,0,0],[.52,.09,0],[.70,.17,0],[.63,.06,0],[.58,0,0]],[0,0,1]);fin([[.40,0,0],[.52,-.09,0],[.70,-.17,0],[.63,-.06,0],[.58,0,0]],[0,0,1])
  fin([[-.22,.12,0],[-.06,.215,0],[.10,.185,0],[.16,.09,0]],[0,0,1]);fin([[.08,-.10,0],[.2,-.17,0],[.24,-.06,0]],[0,0,1])
  for(const s of [-1,1])fin([[-.24,-.03,s*.062],[-.06,-.09,s*.19],[-.02,-.05,s*.15],[-.14,-.03,s*.07]],[0,1,0])
  return [b,uv]
 }
 const HEAD='attribute vec4 at43,is43;uniform float t;'
 // still = 가만히 놓인 물고기: at43 = (x, y, z, 보는 쪽)
 const swim=(O,h)=>HEAD+`vec3 seat(out vec2 way){float a=at43.x+t*.085;way=normalize(vec2(-at43.y*sin(a),at43.z*cos(a)));return vec3(${O[0].toFixed(3)}+at43.y*cos(a),${h.toFixed(3)}+at43.w+.035*sin(t*.7+is43.z),-(${O[1].toFixed(3)}+at43.z*sin(a)));}`,still=h=>HEAD+`vec3 seat(out vec2 way){way=vec2(cos(at43.w),sin(at43.w));return vec3(at43.x,${h.toFixed(3)}+at43.z,-at43.y);}`
 const inst=(T,g,L,at,R)=>{for(const [k,v]of L)g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(v.flat()),4));g.instanceCount=L[0][1].length;g.boundingSphere=new T.Sphere(new T.Vector3(...at),R);return g}
 // 물고기 묶음 한 번 그리기
 const shoal=(C,T,road,time,A,B,at,R,name,wag=1)=>{const [b,uv]=body(),g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(b.i);inst(T,g,[['at43',A],['is43',B]],at,R)
  const paper=new T.ShaderMaterial({name:'위 공간 43 종이 물고기',side:T.DoubleSide,uniforms:{t:time},vertexShader:road+`varying vec2 u;varying vec3 n,w;varying float hue,wide;void main(){vec2 f;vec3 q=seat(f);u=uv;hue=is43.y;wide=abs(position.z);
    vec3 p=position;float s=p.x+.5;p.z+=sin(t*2.3+is43.z-s*3.6)*${(.075*wag).toFixed(3)}*s*s;p*=is43.x;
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
  const m=keep(C.add(new T.Mesh(g,paper),true),b.i.length/3*A.length);m.name=name;return m}
 function fish(C,T,h,{O=[13.4,58],RX=2.35,RY=1.2,ROAD=[1,.84,.68,.52],N=78,seed=911,Z=[3.4,2.95],BIG=[2,37,64],S=[.54,.26],TOP=7.05}={}){
  const rand=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(seed)
  const A=[],B=[]
  // 서로 안 닿게: 같은 각속도라 사이가 돌 때만 조금 바뀜 → 도는 자리 여덟에서 다 재고, 닿으면 자리를 다시 뽑음
  const spot=(q,t)=>[q[1]*cos(q[0]+t),q[2]*sin(q[0]+t)],near=(p,ps,q,qs)=>{if(abs(p[3]-q[3])>.19*(ps+qs)+.03)return false;for(let i=0;i<8;i++){const w=i*TA/8,a=spot(p,w),b=spot(q,w),d=[a[0]-b[0],a[1]-b[1]],e=[-p[1]*sin(p[0]+w),p[2]*cos(p[0]+w)],l=hypot(...e);if(abs(d[0]*e[0]+d[1]*e[1])/l<.6*(ps+qs)&&abs(d[0]*e[1]-d[1]*e[0])/l<.13*(ps+qs)+.02)return true}return false}
  out.bump=0
  for(let i=0;i<N;i++){const u=(i+.5)/N,arm=i%3,big=BIG.includes(i),size=big?1.1:S[0]+S[1]*rand();let q,n=0
   do{const k=ROAD[min(ROAD.length-1,max(0,floor(u*ROAD.length)+(n>30?floor(rand()*4)-1:rand()<.3?1:0)))],w=.2+n*.02;q=[u*TA*1.15+arm*TA/3+(rand()-.5)*w,RX*k,RY*k,min(Z[0]+Z[1]+.1,max(Z[0]-.05,Z[0]+Z[1]*u+(rand()-.5)*(.25+n*.01)))]}while(++n<160&&B.some((s,j)=>near(q,size,A[j],s[0])))
   if(n>=160)out.bump++
   A.push(q);B.push([size,[.05,.36,.62,.9][(arm+(rand()<.35?1:0))%4]+rand()*.06,rand()*TA,0])}
  const time={value:0},road=swim(O,h),mid=[O[0],h+5.2,-O[1]]
  shoal(C,T,road,time,A,B,mid,4.2,'위 공간 43 빛 물고기')
  const lg=new T.InstancedBufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,1,0],3));inst(T,lg,[['at43',A],['is43',B]],mid,4.2)
  const wire=new T.ShaderMaterial({name:'위 공간 43 줄',transparent:true,depthWrite:false,uniforms:{t:time},vertexShader:road+`void main(){vec2 f;vec3 q=seat(f);q.y=mix(q.y+.12*is43.x,${(h+TOP).toFixed(3)},position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,fragmentShader:'void main(){gl_FragColor=vec4(.42,.45,.52,.20);\n#include <encodings_fragment>\n}'})
  keep(C.add(new T.LineSegments(lg,wire),true),0).name='위 공간 43 물고기 줄'
  // 천장 고리 길과 매단 봉·윈치
  const r=bag(),ring=k=>Array.from({length:56},(_,i)=>[O[0]+RX*k*cos(i*TA/56),h+TOP,-(O[1]+RY*k*sin(i*TA/56))]),iron=rgb('#5B606C')
  for(const k of ROAD)sweep(r,ring(k),.012,iron,6,true)
  for(const a of [0,PI/2,PI,PI*1.5]){const e=k=>[O[0]+RX*k*cos(a),h+TOP+.03,-(O[1]+RY*k*sin(a))];sweep(r,[e(ROAD.at(-1)),e(1)],.010,iron,6);sweep(r,[e(.86),[e(.86)[0],h+CEIL,e(.86)[2]]],.01,iron,6)}
  keep(build(C,T,r,'위 공간 43 고리 길',solid(T)),r.i.length/3)
  C.hooks.push((dt,clock)=>{time.value=clock%7391})
 }

 // ══ c 하늘 시계 ══ 지름 3.8 m. 눕힌 숫자판 고리(12가 북쪽) 위에서 해 구슬 = 시, 달 구슬 = 분이 매장 시각을 가리키고, 영상 빛이 흐르는 고리 둘이 동서 축으로 천천히 뒤집힘
 // 버팀: 동서 축 양 끝의 멍에를 천장 보에서 쇠줄 둘씩(본줄 + 안전줄)로 매닮 → 도는 고리와 줄이 안 부딪침. 12층 난간에서 1.2 m 밖. 전동 윈치로 북쪽 빈 바닥까지 내려 점검
 function clock(C,T,h,tex,{O=[13.6,57.35,5.35],SIZE=1.2}={}){
  const UP=(CEIL-O[2])/SIZE,at=(x,y,z)=>[x,z,-y],R0=1.12,R1=1.43,g=bag(),brass=rgb('#C29A5B'),dark=rgb('#2A2E3D'),steel=rgb('#8F95A1')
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

 // ══ d·e 가 함께 쓰는 위층 만들기 ══
 const FLOOR=(T,style,tex)=>new T.ShaderMaterial({name:'위 공간 43 위층 바닥',side:T.DoubleSide,vertexShader:'varying vec3 w;void main(){vec4 P=modelMatrix*vec4(position,1.);w=P.xyz;gl_Position=projectionMatrix*viewMatrix*P;}',
  fragmentShader:`varying vec3 w;float r(vec2 p){return fract(sin(dot(p,vec2(51.113,83.059)))*3758.545);}void main(){vec2 p=vec2(w.x,-w.z);float px=max(length(vec2(dFdx(p.x),dFdy(p.x))),1e-4),soft=1.-smoothstep(.004,.03,px);vec3 q;`+(style==='wood'?
   // 마루: 폭 .16 널, 길이 1.9, 줄마다 어긋남
   `float row=floor(p.y/.16),x=p.x/1.9+r(vec2(row,3.)),k=r(vec2(row,floor(x)));vec2 e=vec2(fract(x)*1.9,fract(p.y/.16)*.16);float d=min(min(e.x,1.9-e.x),min(e.y,.16-e.y));q=mix(vec3(.545,.415,.310),vec3(.615,.475,.360),k);
    q*=1.+soft*(.05*sin(p.y*210.+3.*sin(p.x*2.3+k*20.))+.04*sin(p.y*67.+k*30.+2.*sin(p.x*1.1)));q*=1.-.30*(1.-smoothstep(.0025,.0025+px,d))*(1.-smoothstep(.02,.06,px));`:
   // 짙은 물빛 돌: .9 m 판, 잔 알갱이
   `vec2 c=floor(p/.9),e=abs(fract(p/.9)-.5)*.9;float d=.45-max(e.x,e.y),k=r(c);q=mix(vec3(.150,.178,.262),vec3(.182,.212,.300),k);q+=soft*(.05*(r(floor(p*150.))-.5)+.10*step(.985,r(floor(p*60.)+7.)));q+=.02*sin(p.x*1.7+2.*sin(p.y*1.1));q=mix(vec3(.36,.38,.46),q,smoothstep(.003,.003+px,d)*.75+.25);`)+
   `gl_FragColor=vec4(pow(max(q,vec3(0.)),vec3(2.2)),1.);
   #include <encodings_fragment>
  }`})
 const GLASS=T=>new T.ShaderMaterial({name:'위 공간 43 유리',side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:'varying vec3 n,w;void main(){n=normal;vec4 P=modelMatrix*vec4(position,1.);w=P.xyz;gl_Position=projectionMatrix*viewMatrix*P;}',fragmentShader:`varying vec3 n,w;void main(){vec3 E=isOrthographic?normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])):normalize(cameraPosition-w);float g=1.-abs(dot(normalize(n),E));gl_FragColor=vec4(.42,.52,.58,.06+.17*g*g);\n#include <encodings_fragment>\n}`})
 // 위층 하나를 짓는 자리: 바닥판(둘레 L, 구멍 holes) · 옆면 · 난간 · 유리 · 그늘 · 빛을 모아 한 번씩만 그림
 function site(C,T,h,style){
  const {shop,kit,pair,FAB,WOOD,METAL,GRAIN}=window.Craft43(C,T,h),near=shop(),far=shop(),light=bag(),glass=bag(),shade={p:[],u:[],i:[]},V=(x,y,z)=>[x,h+z,-y],Z=DECK+.004
  const each=fn=>{fn(near,true);fn(far,false)}
  const out2=(a,b)=>unit([b[1]-a[1],0,b[0]-a[0]]) // 길 오른쪽(바깥, 허공 쪽)
  const slab=(L,holes=[])=>{const v=q=>new T.Vector2(...q),all=[...L,...holes.flat()],tri=T.ShapeUtils.triangulateShape(L.map(v),holes.map(H=>H.map(v))),g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(all.flatMap(q=>V(...q,DECK)),3));g.setIndex(tri.flat());keep(C.add(new T.Mesh(g,FLOOR(T,style)),true),tri.length).name='위 공간 43 위층 바닥'
   each(g=>{const k=all.map(q=>put(g,V(...q,UNDER),[0,-1,0],rgb('#1B1D26'),METAL));for(const t of tri)g.i.push(...t.map(i=>k[i]))})}
  // 허공 가장자리: 옆면(나무 띠·빛 줄·짙은 쇠), 난간(H 높이 유리, 손잡이, 기둥)
  const brink=(L,{closed=false,H=1.24,grip=0,glow='#FFE3B0'}={})=>{const M=closed?[...L,L[0]]:L,off=d=>M.map((q,i)=>{const a=M[i?i-1:closed?M.length-2:0],b=M[i<M.length-1?i+1:closed?1:i],n=unit([a[1]-b[1],b[0]-a[0]]);return [q[0]+n[0]*d,q[1]+n[1]*d]}),I=off(.06)
   for(let i=1;i<M.length;i++){const [a,b]=[M[i-1],M[i]],n=out2(a,b),q=(z0,z1)=>[V(...a,z0),V(...b,z0),V(...b,z1),V(...a,z1)];each(g=>{face(g,q(DECK-.13,DECK),n,rgb('#6A4E3A'),WOOD);face(g,q(UNDER,DECK-.18),n,rgb('#1A1C24'),METAL)});face(light,q(DECK-.18,DECK-.13),n,rgb(glow),1)
    const [c,d]=[I[i-1],I[i]];face(glass,[V(...c,DECK+.05),V(...d,DECK+.05),V(...d,DECK+H-.03),V(...c,DECK+H-.03)],n,[.6,.7,.8],0)}
   const lift=(P,z)=>(closed?P.slice(0,-1):P).map(q=>V(...q,z))
   each((g,fine)=>{const K=kit(g,0,0);sweep(g,lift(I,DECK+H),grip?.018:.024,rgb('#8C6A43'),fine?10:6,closed,METAL);sweep(g,lift(I,DECK+.03),.02,rgb('#3A3F4B'),4,closed,METAL);if(grip)sweep(g,lift(off(.12),DECK+grip),.022,rgb('#6A4E3A'),fine?10:6,closed,WOOD)
    let s=9;for(let i=1;i<I.length;i++){s+=hypot(I[i][0]-I[i-1][0],I[i][1]-I[i-1][1]);if(s>1.15||i===I.length-1&&!closed){s=0;K.rod([...I[i],DECK],[...I[i],DECK+H],.011,'#6B707C',METAL,fine?8:5)}}})}
  // 가구 밑 그늘: 가운데 (x, y), 크기 w × d, 돌림
  const dim=(x,y,w,d,a=0)=>{const o=shade.p.length/3,e=.17,c=cos(a),s=sin(a);for(const [m,k]of [[e,0],[-min(.12,w*.3,d*.3),1]])for(const [i,j]of [[-1,-1],[1,-1],[1,1],[-1,1]]){const u=i*(w/2+m),v=j*(d/2+m);shade.p.push(...V(x+u*c-v*s,y+u*s+v*c,DECK+.012));shade.u.push(k,0)}for(let i=0;i<4;i++){const j=(i+1)%4;shade.i.push(o+i,o+j,o+4+j,o+i,o+4+j,o+4+i)}shade.i.push(o+4,o+5,o+6,o+4,o+6,o+7)}
  // 가구 하나를 제자리에서 만들어 돌려 놓기: fn(kit, 고운가), 앞(v+) = 남쪽을 a 만큼 시계 반대로
  const put2=(x,y,a,fn)=>each((g,fine)=>{const q=shop();fn(kit(q,0,0),fine);const c=cos(a),s=sin(a),o=g.p.length/3;for(let i=0;i<q.p.length;i+=3){const [X,Y,W]=[q.p[i],q.p[i+1],q.p[i+2]],[n,m,l]=[q.n[i],q.n[i+1],q.n[i+2]];g.p.push(x+X*c+W*s,Y,-y-X*s+W*c);g.n.push(n*c+l*s,m,-n*s+l*c)}for(const v of q.c)g.c.push(v);for(const v of q.i)g.i.push(v+o)})
  const lamp=(x,y,z,r,c='#FFE9C6')=>ball(light,V(x,y,z),r,rgb(c),1,12,8)
  // 등불 장식장(북쪽 벽, 앞은 남쪽): 폭 w, 칸 n × 단 m. 돌려주는 값 = 물고기 놓을 자리
  const cabinet=(x0,x1,y,n,m)=>{const D=.40,H=2.02,c=(x0+x1)/2,w=x1-x0,at=[],Y0=y-D;dim(c,y-D/2,w,D)
   each((g,fine)=>{const K=kit(g,0,0),b=(a,d,e,f,z0,z1,q,fx=WOOD)=>K.block(a,d,e,f,DECK+z0,DECK+z1,q,fx,fine?.004:0);b(x0,x1,Y0+.03,y,0,.10,'#23262F',METAL);b(x0,x1,y-.03,y,.10,H,'#2C2A3A',METAL);b(x0-.02,x1+.02,Y0-.01,y,H,H+.05,'#6A4E3A')
    for(let i=0;i<=n;i++){const x=x0+w*i/n;b(max(x0,x-.018),min(x1,x+.018),Y0,y-.03,.10,H,'#6A4E3A')}
    for(let j=0;j<=m-1;j++){const z=.10+j*(H-.10)/m;b(x0,x1,Y0+.01,y-.03,z,z+.025,'#7C5C43')}})
   for(let j=0;j<m;j++){const z=.10+j*(H-.10)/m;for(let i=0;i<n;i++){const u=x0+w*(i+.5)/n;at.push([u,y-D/2,DECK+z+.055+(H-.10)/m*.42]);const e=w/n/2-.05,l=z+(H-.10)/m-.03;face(light,[V(u-e,y-.036,DECK+z+.05),V(u+e,y-.036,DECK+z+.05),V(u+e,y-.036,DECK+l),V(u-e,y-.036,DECK+l)],[0,0,1],rgb('#5B4A63'),1);face(light,[V(u-e,y-.06,DECK+l),V(u+e,y-.06,DECK+l),V(u+e,y-.04,DECK+l-.012),V(u-e,y-.04,DECK+l-.012)],[0,0,1],rgb('#FFE3B0'),1)}}
   face(glass,[V(x0,Y0-.004,DECK+.1),V(x1,Y0-.004,DECK+.1),V(x1,Y0-.004,DECK+H),V(x0,Y0-.004,DECK+H)],[0,0,1],[.6,.7,.8],0);return at}
  const stool=(x,y,H=.45,c='#8A86A8')=>{dim(x,y,.34,.34);put2(x,y,0,(K,fine)=>{const z=Z;for(let i=0;i<4;i++){const a=PI/4+i*PI/2;K.rod([cos(a)*.17,sin(a)*.17,z],[cos(a)*.11,sin(a)*.11,z+H-.09],.011,'#3A3F4B',METAL,fine?8:5)}if(H>.6)K.block(-.13,.13,-.135,-.115,z+.24,z+.26,'#8C6A43',METAL);K.rounded(0,0,z+H-.10,.35,.35,.035,'#5B4438',.17,fine?4:2);K.pad(0,0,z+H-.068,.35,.35,.075,c,0,false,!fine)})}
  const done=(tag)=>{const [p,q]=pair('위 공간 43 '+tag,near,far);keep(p,near.i.length/3);keep(q,0);keep(build(C,T,light,'위 공간 43 빛',solid(T)),light.i.length/3)
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(shade.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(shade.u,2));g.setIndex(shade.i)
   const s=keep(C.add(new T.Mesh(g,new T.ShaderMaterial({name:'위 공간 43 그늘',transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){gl_FragColor=vec4(.012,.012,.03,.55*u.x*u.x);\n#include <encodings_fragment>\n}'})),true),shade.i.length/3);s.name='위 공간 43 그늘';s.renderOrder=1
   const m=keep(build(C,T,glass,'위 공간 43 유리',GLASS(T)),glass.i.length/3);m.renderOrder=3}
  return {near,far,light,glass,kit,each,V,Z,FAB,WOOD,METAL,GRAIN,slab,brink,dim,put2,lamp,cabinet,stool,done}
 }
 const HUE=[.05,.36,.62,.9],bow=(x,y,r,a,b,n=8)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [x+r*cos(t),y+r*sin(t)]})
 const wheel=(C,T,h,x,y,a=0)=>{const cv=document.createElement('canvas');cv.width=180;cv.height=280;const k=cv.getContext('2d');k.lineCap=k.lineJoin='round';k.strokeStyle=k.fillStyle='#DCE9F2';k.lineWidth=8;k.globalAlpha=.75;k.strokeRect(5,5,170,270);k.fillRect(0,0,180,16);k.lineWidth=9;k.translate(24,68);k.beginPath();k.arc(66,14,10,0,7);k.fill();k.beginPath();k.moveTo(64,34);k.lineTo(68,68);k.lineTo(98,68);k.lineTo(112,100);k.moveTo(66,48);k.lineTo(92,48);k.stroke();k.beginPath();k.arc(66,80,28,-2.1,-5.85,true);k.stroke()
  const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;const g=new T.PlaneGeometry(.9,1.4);g.rotateX(-PI/2);g.rotateY(a);g.translate(x,h+DECK+.014,-y);keep(C.add(new T.Mesh(g,paint(T,tex)),true),2).name='위 공간 43 휠체어 자리'} // 굵은 변 = 보는 쪽(돌리기 전 북쪽)

 // ══ d 물고기 둘레길 ══ 허공은 물길 계단 옆 한 덩이(5.4 × 4.1 m)만 남기고 나머지를 위층 바닥으로(새 바닥 약 63 m²). 계단이 물고기 떼 옆을 지나 오르고, 위에서는 물고기를 눈높이에서 돌아봄
 // 아래 = 영상 보는 방. 위 = 종이 물고기 만드는 공방(책상 2, 12자리) → 말리는 줄 → 등불 장식장 → 물고기 앞 자리 5 + 휠체어 1. 만든 물고기를 떼에 매다는 것이 위층에 가는 까닭
 // 버팀: 바닥판 두께 .48(보 높이 포함)이 네 벽 보에 걸침, 허공 북서 모서리만 천장 보에서 쇠봉으로 매닮(11층에 새 기둥 없음)
 const VOID=[9.65,15.1,54.2,58.3]
 function ring(C,T,f,h){
  const [X0,X1,Y0,Y1]=VOID
  fish(C,T,h,{O:[12.5,56.25],RX:1.75,RY:1.18,N:60,seed:77,Z:[3.15,3.15],BIG:[2,31]})
  if(f!==12)return
  const S=site(C,T,h,'wood'),{V,Z,WOOD,METAL,each,kit}=S,E=[[X0,60.5],[X0,Y1],...bow(X1-1.35,Y1-1.35,1.35,PI/2,0,10),...bow(X1-1.35,Y0+1.35,1.35,0,-PI/2,10),[8.08,Y0]] // 허공 쪽이 오른손
  S.slab([[8.08,49],[17,49],[17,60.5],...E]);S.brink(E)
  each((g,fine)=>{const K=kit(g,0,0);K.rod([X0+.1,Y1+.1,UNDER],[X0+.1,Y1+.1,CEIL],.016,'#8F95A1',METAL,fine?10:6);K.block(X0,X0+.2,Y1,Y1+.2,CEIL-.02,CEIL,'#5A606D',METAL)
   // 물고기 앞 긴 턱(잔·그림 놓는 자리)
   K.block(10.2,13.6,Y0-.40,Y0-.12,DECK+1.0,DECK+1.04,'#7C5C43',WOOD,fine?.006:0);for(const x of [10.35,11.9,13.45])K.rod([x,Y0-.14,DECK],[x,Y0-.14,DECK+1.0],.016,'#3A3F4B',METAL,fine?8:5)})
  for(let i=0;i<5;i++)S.stool(10.5+i*.7,Y0-.66,.7,['#7FA8A6','#C98F6C'][i%2])
  wheel(C,T,h,14.42,Y0-.86)
  const A=[],B=[],lay=(x,y,z,a,s,q)=>{A.push([x,y,z,a]);B.push([s,HUE[q%4]+.02,q*1.7,0])}
  // 공방 책상 둘
  for(const [n,x]of [10.95,14.0].entries()){const y=51.05,z=Z;S.dim(x,y,2.1,.86)
   S.put2(x,y,0,(K,fine)=>{K.rounded(0,0,z+.70,2.12,.88,.045,'#B08A62',.2,fine?5:2);for(const u of [-.86,.86])for(const v of [-.3,.3])K.rod([u,v,z],[u*.96,v*.9,z+.70],.02,'#3A3F4B',METAL,fine?8:5)
    for(const [u,v,w,d,c]of [[-.72,.2,.3,.22,'#F1EADB'],[-.1,-.22,.3,.22,'#F1EADB'],[.62,.2,.3,.22,'#F1EADB'],[.18,.24,.26,.18,'#F0C9A0'],[-.42,-.24,.22,.18,'#A9D6D0']])K.block(u-w/2,u+w/2,v-d/2,v+d/2,z+.745,z+.750,c,WOOD)
    if(fine)for(const [u,c]of [[-.02,'#C98F6C'],[.10,'#7FA8A6'],[.86,'#8A86A8']]){K.rod([u,.02,z+.745],[u,.02,z+.82],.03,c,METAL,10);K.rod([u,.02,z+.80],[u+.02,.03,z+.93],.004,'#E8D9B8',WOOD,5);K.rod([u,.01,z+.80],[u-.025,0,z+.91],.004,'#6A4E3A',WOOD,5)}})
   S.lamp(x-.32,y+.03,DECK+.83,.055);S.lamp(x+.42,y-.02,DECK+.83,.055)
   for(const [i,[u,v,a]]of [[-.74,-.24,.4],[.3,-.2,2.8],[.68,-.26,.2],[-.3,.24,3.4]].entries())lay(x+u,y+v,DECK+.80,a,.27,i+n)
   for(const u of [-.7,0,.7])for(const s of [-1,1])S.stool(x+u,y+s*.76,.45,['#8A86A8','#7FA8A6','#C98F6C'][(u>0?2:u<0?0:1)])}
  // 말리는 줄: 서쪽 벽 앞, 기둥 둘 사이 줄 둘에 물고기 여섯(소화전 앞은 비움)
  each((g,fine)=>{const K=kit(g,0,0);for(const y of [49.45,52]){K.rod([8.55,y,DECK],[8.55,y,DECK+1.95],.02,'#6A4E3A',WOOD,fine?10:6);K.rod([8.3,y,DECK+1.9],[8.8,y,DECK+1.9],.014,'#6A4E3A',WOOD,fine?8:5);K.rod([8.33,y,DECK+.02],[8.77,y,DECK+.02],.022,'#3A3F4B',METAL,fine?8:5)}for(const x of [8.36,8.74])K.rod([x,49.45,DECK+1.9],[x,52,DECK+1.9],.005,'#D9CDB4',WOOD,5)})
  S.dim(8.55,50.72,.3,2.3);for(let i=0;i<6;i++)lay(i%2?8.74:8.36,49.8+i*.38,DECK+1.70,i%2?PI/2:-PI/2,.40+.05*(i%3),i)
  // 장식장
  for(const [i,q]of S.cabinet(13.62,16.86,60.37,4,3).entries())lay(...q,i%3?PI:0,.58,i+(i/4|0))
  shoal(C,T,still(h),{value:0},A,B,[12.5,h+5,-55],8,'위 공간 43 놓인 물고기',.5)
  S.done('물고기 둘레길')
 }

 // ══ e 샘의 방 ══ 위층을 거의 다 바닥으로(약 87 m²) 깔고 지름 3.1 m 둥근 구멍 하나만 뚫음. 유리 어항처럼 두른 구멍으로 물고기 기둥이 두 층을 꿰뚫음
 // 계단 물길이 어디서 오나 → 위층 가운데 '샘'(바닥에 비춘 빛 못) 위에 하늘 시계가 돌고, 샘물이 바닥을 흘러 계단으로 떨어짐. 물을 거슬러 올라가 샘을 보는 것이 위층에 가는 까닭
 // 위 = 샘 둘레 긴 의자(17자리 + 휠체어 1) + 열두 달 등불 장식장. 유리는 바닥에서 2.2 m(손 못 넣음). 도는 시계 고리는 앉은 자리에서 .8 m 떨어짐, 못 안쪽은 못 들어감
 const HOLE=[13,56.8,1.55],WELL=[12.9,51.75,1.75]
 function spring(C,T,f,h,tex){
  fish(C,T,h,{O:HOLE,RX:.98,RY:.98,ROAD:[1,.62],N:46,seed:1203,Z:[2.75,4.0],BIG:[],S:[.50,.16]})
  if(f!==12)return
  const S=site(C,T,h,'stone'),{V,Z,WOOD,METAL,FAB,each,kit}=S,E=[[9.65,60.5],[9.65,54.4],[8.08,54.4]],[hx,hy,hr]=HOLE,[wx,wy,wr]=WELL,R=bow(hx,hy,hr,TA,TA/48,47)
  S.slab([[8.08,49],[17,49],[17,60.5],...E],[R]);S.brink(E);S.brink(R,{closed:true,H:2.2,grip:.92,glow:'#9FE6DF'})
  // 샘과 물줄기: 같은 영상 그림을 바닥에 비춤(더하는 빛, 턱 없음)
  const time={value:0},P={p:[],u:[],k:[],i:[]},add=(x,y,u,v,k)=>{P.p.push(...V(x,y,DECK+.010));P.u.push(u,v);P.k.push(k);return P.k.length-1}
  {const N=64,rs=[0,.35,.7,.92,1],ids=rs.map((r,j)=>Array.from({length:N+1},(_,i)=>{const a=i*TA/N;return add(wx+wr*r*cos(a),wy+wr*r*sin(a),i/N,-1-r,j===4?0:j===3?.75:1)}));for(let j=0;j<4;j++)for(let i=0;i<N;i++)P.i.push(ids[j][i],ids[j][i+1],ids[j+1][i+1],ids[j][i],ids[j+1][i+1],ids[j+1][i])}
  const a0=PI*.80,B3=(a,b,c,d,n)=>Array.from({length:n+1},(_,i)=>{const t=i/n,m=1-t;return [0,1].map(k=>m*m*m*a[k]+3*m*m*t*b[k]+3*m*t*t*c[k]+t*t*t*d[k])}),way=[...B3([wx+wr*.86*cos(a0),wy+wr*.86*sin(a0)],[10.9,53.4],[10.45,53.9],[10.45,55.2],16),...B3([10.45,55.2],[10.45,57],[10.6,57.6],[10.45,58.8],14).slice(1),...B3([10.45,58.8],[10.38,59.7],[10.2,60.12],[9.66,60.16],12).slice(1)]
  {let s=0,last;way.forEach((q,i)=>{const a=way[max(i-1,0)],b=way[min(i+1,way.length-1)],n=unit([a[1]-b[1],b[0]-a[0]]),w=.33-.09*max(0,(i-28)/14);if(i)s+=hypot(q[0]-a[0],q[1]-a[1]);const row=[-1,-.55,.55,1].map(e=>add(q[0]+n[0]*w*e,q[1]+n[1]*w*e,s,(e+1)/2,abs(e)===1?0:min(1,.3+i/5)));if(last)for(let j=0;j<3;j++)P.i.push(last[j],last[j+1],row[j+1],last[j],row[j+1],row[j]);last=row})}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(P.u,2));g.setAttribute('k43',new T.Float32BufferAttribute(P.k,1));g.setIndex(P.i)
  const water=new T.ShaderMaterial({name:'위 공간 43 샘물',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{map:{value:tex},t:time},vertexShader:'attribute float k43;varying vec2 u;varying float k;void main(){u=uv;k=k43;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D map;uniform float t;varying vec2 u;varying float k;void main(){vec3 q;if(u.y<-.5){float r=-1.-u.y,a=u.x*6.28318+t*.05+r*1.6;vec2 p=r*vec2(cos(a),sin(a));q=texture2D(map,vec2(.60+p.x*.20,.34+p.y*.26)).rgb*1.5;float w=pow(.5+.5*sin(r*22.-t*1.3),5.);q+=vec3(.20,.50,.50)*w*(1.-r)*.9+vec3(.95,.72,.42)*.22*exp(-9.*r*r);}
    else{float s=u.x-t*.35;q=texture2D(map,vec2(.52+.10*sin(s*.21)+u.y*.05,.16+.10*sin(s*.33)+.06*u.y)).rgb*1.3;float w=pow(.5+.5*sin(s*2.1+u.y*5.+1.6*sin(s*.9+u.y*3.)),4.)+.7*pow(.5+.5*sin(s*3.3-u.y*7.+sin(s*1.3)),7.);q+=vec3(.24,.62,.62)*(.20+.42*w);}
    gl_FragColor=vec4(q*k*.95,1.);
    #include <encodings_fragment>
   }`})
  const o=keep(C.add(new T.Mesh(g,water),true),P.i.length/3);o.name='위 공간 43 샘물';o.renderOrder=1;C.hooks.push((dt,s)=>{time.value=s%7391})
  each((q,fine)=>sweep(q,Array.from({length:72},(_,i)=>V(wx+(wr+.03)*cos(i*TA/72),wy+(wr+.03)*sin(i*TA/72),DECK+.004)),.012,rgb('#C29A5B'),fine?6:4,true,METAL))
  // 샘 둘레 긴 의자: 21칸 가운데 물 나가는 곳 2칸·휠체어 2칸을 비움. 가운데를 보고 앉음
  const n=21,br=wr+.36
  for(let i=0;i<n;i++){const a=(i+.5)*TA/n,da=x=>abs(((a-x+PI)%TA+TA)%TA-PI);if(da(a0)<.24||da(PI*.12)<.28)continue
   const x=wx+br*cos(a),y=wy+br*sin(a),c=['#6F7FA6','#6A789E','#7486AC'][i%3];S.dim(x,y,.56,.36,a+PI/2)
   S.put2(x,y,a-PI/2,(K,fine)=>{K.box(0,0,Z,.42,.24,.16,'#23262F',METAL);K.rounded(0,0,Z+.16,.60,.44,.06,'#5B4438',.05,fine?3:2);K.pad(0,0,Z+.215,.60,.45,.215,c,i%2,false,!fine)})}
  wheel(C,T,h,wx+(br+.22)*cos(PI*.12),wy+(br+.22)*sin(PI*.12),PI*.12+PI/2)
  // 열두 달 등불
  const A=[],B=[],at=S.cabinet(13.62,16.86,60.37,6,2);at.forEach((q,i)=>{A.push([q[0],q[1],q[2]+.05,PI]);B.push([.50,HUE[[3,3,1,1,1,0,0,0,2,2,2,3][(i<6?i+6:i-6)]]+.02,i*1.3,0])}) // 윗단 1~6월, 아랫단 7~12월
  shoal(C,T,still(h),{value:0},A,B,[15.2,h+5,-60],3,'위 공간 43 놓인 물고기',.5)
  {const cv=document.createElement('canvas');cv.width=768;cv.height=128;const k=cv.getContext('2d');k.fillStyle='#FFE9C2';k.font="700 40px 'Noto Sans KR','Noto Sans CJK KR',sans-serif";k.textAlign='center';k.textBaseline='middle';for(let i=0;i<12;i++)k.fillText((i+1)+'월',64+128*(i%6),i<6?34:98);const m=new T.CanvasTexture(cv);m.encoding=T.sRGBEncoding;m.anisotropy=4
   const p=[],u=[],id=[],w=3.24/6;for(let i=0;i<12;i++){const x=13.62+w*(i%6+.5),z=DECK+(i<6?.10+.96:.10)+.035,o=i*4,U=(i%6)/6,W=i<6?.5:0;p.push(...V(x-.2,59.965,z),...V(x+.2,59.965,z),...V(x+.2,59.985,z+.13),...V(x-.2,59.985,z+.13));u.push(U,W,U+1/6,W,U+1/6,W+.5,U,W+.5);id.push(o,o+1,o+2,o,o+2,o+3)}
   const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));q.setIndex(id);keep(C.add(new T.Mesh(q,paint(T,m)),true),24).name='위 공간 43 달 이름'}
  S.done('샘의 방')
  clock(C,T,h,tex,{O:[wx,wy,DECK+1.82],SIZE:.72})
 }
 function draw(C,T,f,h,tex){
  if(!key)return
  out.parts=[];out.tris=0
  ;({b:()=>fish(C,T,h),c:()=>clock(C,T,h,tex),d:()=>ring(C,T,f,h,tex),e:()=>spring(C,T,f,h,tex)})[key]()
  out.draws=0;for(const p of out.parts)p.traverse(o=>{if(o.geometry)out.draws++})
  if(C.upper20Report)C.upper20Report.up43={안:key,세모:out.tris,그리기:out.draws}
 }
 return Object.assign(out,{draw})
})()
