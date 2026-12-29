// 샘의 방 = 미디어아트관(11·12층 두 층 뚫린 방)의 위층 — 광수 12/30 00:08 확정(시안 e). 끄기 = 주소 뒤 &up43=0. 장부 49 · 회의록 docs/회의/미디어아트관_위공간_1229.md
// 12층 바닥을 넓혀(허공은 물길 계단 자리와 지름 3.1 m 둥근 구멍만) 위층도 전시실로 씀. 유리로 두른 구멍으로 종이 물고기 기둥이 두 층을 꿰뚫고,
// 위층 가운데 '샘'(바닥에 비춘 빛 못) 위에 하늘 시계(해 = 시, 달 = 분)가 돌고, 샘물이 바닥을 흘러 물길 계단으로 떨어짐.
// 자리는 도면 m: x 동쪽, y 북쪽, z 11층 바닥에서(12층 바닥 4.2, 12층 천장 7.4). 사람 자리·난간·막힘은 층 자료 floor-12F.js 의 '샘의 방' 물건 4400번대와 spring43 — 숫자를 바꾸면 같이(검사 tools/stair_plate_check.js ⑨)
// 11층 새 천장(밑면 3.72·스프링클러·감지기·등)은 floor-11F.js 가 그림. 폐점 뒤(20:35~)에는 등불이 꺼져 가고 물고기·샘·고리가 멈춤, 시곗바늘만 감
window.Spring43=(()=>{
 const {PI,sin,cos,min,max,abs,hypot,floor}=Math,TA=PI*2
 const on=!/[?&]up43=0(?:&|$)/.test(globalThis.location?.search||'')
 const DECK=4.2,CEIL=7.4,UNDER=3.72,HOLE=[13,56.8,1.55],WELL=[12.9,51.75,1.75],GAPS={N:[11.65,13.45],E:[50.3,52.1]} // 위층 드나드는 틈 둘(1.8 m씩): 북쪽 = 계단 끝·매표대 옆, 동쪽 = 승강기 쪽 복도
 const SEAT={n:21,r:WELL[2]+.45,out:PI*.80,wheel:PI*.12} // 샘 둘레 21칸 가운데 물 나가는 곳 2칸·휠체어 2칸을 비운 18자리
 const seats=()=>Array.from({length:SEAT.n},(_,i)=>(i+.5)*TA/SEAT.n).filter(a=>{const da=x=>abs(((a-x+PI)%TA+TA)%TA-PI);return !(da(SEAT.out)<.24||da(SEAT.wheel)<.28)})
 // 12층 난간(commons.js)을 나누는 줄: 틈 둘
 const gap=(f,x,y,u,v)=>{if(on&&f===12){if(x===17&&u===17)return [[17,min(y,v),17,GAPS.E[0]],[17,GAPS.E[1],17,max(y,v)]];if(y===60.5&&v===60.5)return [[max(x,u),y,GAPS.N[1],y],[GAPS.N[0],y,min(x,u),y]]}return [[x,y,u,v]]}
 // 끈 화면(&up43=0): 사람 자료에서 위층 자리와 계단을 빼고 옛 허공을 막음
 const people=(k,d)=>{if(on||!d||!/^1[12]F$/.test(k)||d.off43)return;d.off43=1;const F=d.F,in43=q=>q[0]>268&&q[0]<277&&q[1]>-42.5&&q[1]<-31
  F.portals=F.portals.filter(o=>!o.stair);if(k==='11F')return
  for(const n of ['look','rests'])F[n].forEach((q,i)=>{if(in43(q))((F.only||={})[n]||={})[i]='X'})
  F.walk=F.walk.filter(q=>!in43(q));F.pairs=F.pairs.filter(p=>!p.some(in43));F.patrol=F.patrol.filter(p=>!in43(p.q));F.wheels=[];d.D.cores.push([[277,-31],[277,-42.5],[268,-42.5],[268,-31]])}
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
 // 쇠·빛 한 재질: 색은 화면 색, tone43.w = 스스로 빛나는 정도, tag43 = 움직이는 조각(1·2 = 빛 고리, 3 = 시, 4 = 분)
 const SPIN='uniform vec4 turn;uniform vec3 ctr;attribute float tag43;vec3 spin(vec3 p,float d){if(tag43<.5)return p;float a=tag43<1.5?turn.x:tag43<2.5?turn.y:tag43<3.5?turn.z:turn.w,c=cos(a),s=sin(a);p=tag43<2.5?vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c):vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);return p+ctr*d;}'
 const solid=(T,u)=>new T.ShaderMaterial({name:'샘의 방 쇠·빛',side:T.DoubleSide,uniforms:u,vertexShader:SPIN+'attribute vec4 tone43;varying vec4 c;varying vec3 n,w;void main(){c=tone43;n=spin(normal,0.);w=(modelMatrix*vec4(spin(position,1.),1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:`uniform float k;varying vec4 c;varying vec3 n,w;void main(){vec3 N=normalize(n),E=isOrthographic?normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])):normalize(cameraPosition-w);if(dot(N,E)<0.)N=-N;float g=1.-clamp(dot(N,E),0.,1.),fill=.84+.17*N.y+.07*dot(N,vec3(.48,.65,.56))+.20*g*g+.30*smoothstep(.55,.95,reflect(-E,N).y);
   vec3 q=mix(c.rgb*fill,c.rgb*(1.12-.22*g)*mix(.30,1.,k),c.a);gl_FragColor=vec4(pow(max(vec3(0.),q),vec3(2.2))*(1.+.35*c.a*k),1.);
   #include <encodings_fragment>
  }`})
 const build=(C,T,g,name,mat)=>{const q=new T.BufferGeometry(),n=g.p.length/3;q.setAttribute('position',new T.Float32BufferAttribute(g.p,3));q.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));q.setAttribute('tone43',new T.Float32BufferAttribute(g.c,4));if(g.t){while(g.t.length<n)g.t.push(0);q.setAttribute('tag43',new T.Float32BufferAttribute(g.t,1))}q.setIndex(g.i);const m=C.add(new T.Mesh(q,mat),true);m.name=name;return m}
 // 바닥에 놓인 세모를 모두 위를 보게
 const upright=(p,id)=>{for(let i=0;i<id.length;i+=3){const [a,b,c]=[id[i]*3,id[i+1]*3,id[i+2]*3];if((p[b+2]-p[a+2])*(p[c]-p[a])-(p[b]-p[a])*(p[c+2]-p[a+2])<0){const t=id[i+1];id[i+1]=id[i+2];id[i+2]=t}}return id}
 const report={켬:on,세모:0,그리기:0,부딪힘:0}
 const keep=(o,n)=>{o.userData.keep26=true;report.세모+=n;report.그리기+=n?1:0;return o}
 const paint=(T,tex)=>new T.ShaderMaterial({name:'샘의 방 그림',uniforms:{map:{value:tex}},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D map;varying vec2 u;void main(){vec4 q=texture2D(map,u);if(q.a<.02)discard;gl_FragColor=q;\n#include <encodings_fragment>\n}'})
 const bow=(x,y,r,a,b,n=8)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [x+r*cos(t),y+r*sin(t)]})
 const HUE=[.05,.36,.62,.9] // 물고기 네 빛깔: 노을빛·물빛·살구·보랏빛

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

 // 종이 등 물고기 46마리: 천장 고리 길 둘에 가는 줄로 매달려 같은 각속도로 천천히 돎(모터 하나, 점검은 구멍 아래 빈 바닥으로 내려서). 12층은 장식장에 놓인 열두 마리도 한 번에 그림
 const ROAD=[1,.62],RX=.98,TOP=7.05,N=46
 function fish(C,T,h,light,flow,glow,placed){
  const O=HOLE,RY=RX,Z=[2.75,4.0],S=[.50,.16],rand=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(1203),A=[],B=[]
  // 서로 안 닿게: 같은 각속도라 사이가 돌 때만 조금 바뀜 → 도는 자리 여덟에서 다 재고, 닿으면 자리를 다시 뽑음
  const spot=(q,t)=>[q[1]*cos(q[0]+t),q[2]*sin(q[0]+t)],near=(p,ps,q,qs)=>{if(abs(p[3]-q[3])>.19*(ps+qs)+.03)return false;for(let i=0;i<8;i++){const w=i*TA/8,a=spot(p,w),b=spot(q,w),d=[a[0]-b[0],a[1]-b[1]],e=[-p[1]*sin(p[0]+w),p[2]*cos(p[0]+w)],l=hypot(...e);if(abs(d[0]*e[0]+d[1]*e[1])/l<.6*(ps+qs)&&abs(d[0]*e[1]-d[1]*e[0])/l<.13*(ps+qs)+.02)return true}return false}
  report.부딪힘=0
  for(let i=0;i<N;i++){const u=(i+.5)/N,arm=i%3,size=S[0]+S[1]*rand();let q,n=0
   do{const k=ROAD[min(ROAD.length-1,max(0,floor(u*ROAD.length)+(n>30?floor(rand()*4)-1:rand()<.3?1:0)))],w=.2+n*.02;q=[u*TA*1.15+arm*TA/3+(rand()-.5)*w,RX*k,RY*k,min(Z[0]+Z[1]+.1,max(Z[0]-.05,Z[0]+Z[1]*u+(rand()-.5)*(.25+n*.01)))]}while(++n<160&&B.some((s,j)=>near(q,size,A[j],s[0])))
   if(n>=160)report.부딪힘++
   A.push(q);B.push([size,[.05,.36,.62,.9][(arm+(rand()<.35?1:0))%4]+rand()*.06,rand()*TA,0])}

  const at=[...A,...placed.map(q=>q[0])],is=[...B,...placed.map(q=>q[1])]
  const road=`uniform float t;attribute vec4 at43,is43;vec3 seat(out vec2 way){if(is43.w>.5){way=vec2(cos(at43.w),sin(at43.w));return vec3(at43.x,${h.toFixed(3)}+at43.z,-at43.y);}float a=at43.x+t*.085;way=normalize(vec2(-at43.y*sin(a),at43.z*cos(a)));return vec3(${O[0].toFixed(3)}+at43.y*cos(a),${h.toFixed(3)}+at43.w+.035*sin(t*.7+is43.z),-(${O[1].toFixed(3)}+at43.z*sin(a)));}`
  const inst=(g,n)=>{for(const [k,v]of [['at43',at],['is43',is]])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(v.slice(0,n).flat()),4));g.instanceCount=n;g.boundingSphere=new T.Sphere(new T.Vector3(O[0]+(placed.length?1:0),h+5,-O[1]-(placed.length?1.5:0)),placed.length?5:4);return g}
  const [b,uv]=body(),g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(b.i);inst(g,at.length)
  const time=flow
  const paper=new T.ShaderMaterial({name:'샘의 방 종이 물고기',side:T.DoubleSide,uniforms:{t:time,k:glow},vertexShader:road+`varying vec2 u;varying vec3 n,w;varying float hue,wide;void main(){vec2 f;vec3 q=seat(f);u=uv;hue=is43.y;wide=abs(position.z);
    vec3 p=position;float s=p.x+.5;p.z+=sin(t*2.3+is43.z-s*3.6)*mix(.075,.037,is43.w)*s*s;p*=is43.x;
    // 코(-x)가 가는 쪽을 봄. way = 도면 (동, 북) → three (x, -z)
    vec3 X=vec3(-f.x,0.,f.y),Y=vec3(0.,1.,0.),Z=cross(X,Y);n=X*normal.x+Y*normal.y+Z*normal.z;vec4 P=modelMatrix*vec4(q+X*p.x+Y*p.y+Z*p.z,1.);w=P.xyz;gl_Position=projectionMatrix*viewMatrix*P;}`,
   fragmentShader:`uniform float k;varying vec2 u;varying vec3 n,w;varying float hue,wide;void main(){vec3 N=normalize(n),E=isOrthographic?normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])):normalize(cameraPosition-w);float g=abs(dot(N,E));
    vec3 a=vec3(1.,.77,.46),b=vec3(1.,.60,.44),c=vec3(.47,.87,.82),d=vec3(.77,.70,1.);vec3 q=hue<.2?a:hue<.5?c:hue<.75?b:d;
    float body=step(u.x,.42)*step(abs(u.y-.005),.14),lamp=exp(-10.*(u.x+.1)*(u.x+.1));                       // 뱃속 등불
    q=mix(q*.74,mix(q,vec3(1.,.96,.86),.72)*1.12,lamp*(.25+.75*g)*k)*(.80+.20*g)+.05*N.y;
    float px=max(fwidth(u.x),1e-4),rib=9e9;for(int i=0;i<5;i++){float s=i==0?-.43:i==1?-.3:i==2?-.1:i==3?.12:.3;rib=min(rib,abs(u.x-s));}
    q*=1.-.42*(1.-smoothstep(.006,.006+px,rib))*step(u.x,.4)*(1.-smoothstep(.02,.06,px));                      // 대나무 살
    if(u.x>.42)q*=.80+.18*sin(u.y*120.)*(1.-smoothstep(.01,.03,px));
    if(wide>.02&&distance(u,vec2(-.40,.022))<.017)q=vec3(.10,.10,.16);
    gl_FragColor=vec4(pow(max(q,vec3(0.)),vec3(2.2))*1.18*mix(.34,1.,k),1.);
    #include <encodings_fragment>
   }`})
  keep(C.add(new T.Mesh(g,paper),true),b.i.length/3*at.length).name='샘의 방 빛 물고기'
  const lg=new T.InstancedBufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,1,0],3));inst(lg,N)
  const wire=new T.ShaderMaterial({name:'샘의 방 줄',transparent:true,depthWrite:false,uniforms:{t:flow},vertexShader:road+`void main(){vec2 f;vec3 q=seat(f);q.y=mix(q.y+.12*is43.x,${(h+TOP).toFixed(3)},position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,fragmentShader:'void main(){gl_FragColor=vec4(.42,.45,.52,.20);\n#include <encodings_fragment>\n}'})
  keep(C.add(new T.LineSegments(lg,wire),true),1).name='샘의 방 물고기 줄'
  const ring=k=>Array.from({length:56},(_,i)=>[O[0]+RX*k*cos(i*TA/56),h+TOP,-(O[1]+RX*k*sin(i*TA/56))]),iron=rgb('#5B606C')
  for(const k of ROAD)sweep(light,ring(k),.012,iron,6,true)
  for(const a of [0,PI/2,PI,PI*1.5]){const e=k=>[O[0]+RX*k*cos(a),h+TOP+.03,-(O[1]+RX*k*sin(a))];sweep(light,[e(ROAD.at(-1)),e(1)],.010,iron,6);sweep(light,[e(.86),[e(.86)[0],h+CEIL,e(.86)[2]]],.01,iron,6)}
 }
 // 위층 바닥: 짙은 물빛 돌 .9 m 판, 잔 알갱이
 const STONE=T=>new T.ShaderMaterial({name:'샘의 방 위층 바닥',side:T.DoubleSide,vertexShader:'varying vec3 w;void main(){vec4 P=modelMatrix*vec4(position,1.);w=P.xyz;gl_Position=projectionMatrix*viewMatrix*P;}',
  fragmentShader:`varying vec3 w;float r(vec2 p){return fract(sin(dot(p,vec2(51.113,83.059)))*3758.545);}void main(){vec2 p=vec2(w.x,-w.z);float px=max(length(vec2(dFdx(p.x),dFdy(p.x))),1e-4),soft=1.-smoothstep(.004,.03,px);vec3 q;
   vec2 c=floor(p/.9),e=abs(fract(p/.9)-.5)*.9;float d=.45-max(e.x,e.y),k=r(c);q=mix(vec3(.150,.178,.262),vec3(.182,.212,.300),k);q+=soft*(.05*(r(floor(p*150.))-.5)+.10*step(.985,r(floor(p*60.)+7.)));q+=.02*sin(p.x*1.7+2.*sin(p.y*1.1));q=mix(vec3(.36,.38,.46),q,smoothstep(.003,.003+px,d)*.75+.25);
   gl_FragColor=vec4(pow(max(q,vec3(0.)),vec3(2.2)),1.);
   #include <encodings_fragment>
  }`})
 const GLASS=T=>new T.ShaderMaterial({name:'샘의 방 유리',transparent:true,depthWrite:false,vertexShader:'varying vec3 n,w;void main(){n=normal;vec4 P=modelMatrix*vec4(position,1.);w=P.xyz;gl_Position=projectionMatrix*viewMatrix*P;}',fragmentShader:`varying vec3 n,w;void main(){vec3 E=isOrthographic?normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])):normalize(cameraPosition-w);float g=1.-abs(dot(normalize(n),E));gl_FragColor=vec4(.42,.52,.58,.06+.17*g*g);\n#include <encodings_fragment>\n}`})
 function site(C,T,h,light){
  const {shop,kit,pair,FAB,WOOD,METAL,GRAIN}=window.Craft43(C,T,h),near=shop(),far=shop(),glass=bag(),shade={p:[],u:[],i:[]},V=(x,y,z)=>[x,h+z,-y],Z=DECK+.004
  const jobs=[],each=fn=>{fn(far,false);jobs.push(fn)} // 고운 모형은 가까이 볼 때(또는 층이 열리고 3초 뒤 한가할 때) 만듦: 층 여는 시간을 안 늘림
  const out2=(a,b)=>unit([b[1]-a[1],0,b[0]-a[0]]) // 길 오른쪽(바깥, 허공 쪽)
  const slab=(L,holes)=>{const v=q=>new T.Vector2(...q),all=[...L,...holes.flat()],tri=T.ShapeUtils.triangulateShape(L.map(v),holes.map(H=>H.map(v))),g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(all.flatMap(q=>V(...q,DECK)),3));g.setIndex(tri.flat());keep(C.add(new T.Mesh(g,STONE(T)),true),tri.length).name='샘의 방 위층 바닥'}
  // 허공 가장자리: 옆면(나무 띠·빛 줄·짙은 쇠), 난간(H 높이 유리, 손잡이, 기둥)
  const brink=(L,{closed=false,H=1.24,grip=0,glow='#FFE3B0'}={})=>{const M=closed?[...L,L[0]]:L,off=d=>M.map((q,i)=>{const a=M[i?i-1:closed?M.length-2:0],b=M[i<M.length-1?i+1:closed?1:i],n=unit([a[1]-b[1],b[0]-a[0]]);return [q[0]+n[0]*d,q[1]+n[1]*d]}),I=off(.06)
   for(let i=1;i<M.length;i++){const [a,b]=[M[i-1],M[i]],n=out2(a,b),q=(z0,z1)=>[V(...a,z0),V(...b,z0),V(...b,z1),V(...a,z1)];each(g=>{face(g,q(DECK-.13,DECK),n,rgb('#6A4E3A'),WOOD);face(g,q(UNDER,DECK-.18),n,rgb('#1A1C24'),METAL)});face(light,q(DECK-.18,DECK-.13),n,rgb(glow),1)
    const [c,d]=[I[i-1],I[i]];face(glass,[V(...c,DECK+.05),V(...d,DECK+.05),V(...d,DECK+H-.03),V(...c,DECK+H-.03)],n,[.6,.7,.8],0)}
   const lift=(P,z)=>(closed?P.slice(0,-1):P).map(q=>V(...q,z))
   each((g,fine)=>{const K=kit(g,0,0);sweep(g,lift(I,DECK+H),grip?.018:.024,rgb('#8C6A43'),fine?10:6,closed,METAL);sweep(g,lift(I,DECK+.03),.02,rgb('#3A3F4B'),4,closed,METAL);if(grip)sweep(g,lift(off(.12),DECK+grip),.022,rgb('#6A4E3A'),fine?10:6,closed,WOOD)
    let s=9;for(let i=1;i<I.length;i++){s+=hypot(I[i][0]-I[i-1][0],I[i][1]-I[i-1][1]);if(s>1.15||i===I.length-1&&!closed){s=0;K.rod([...I[i],DECK],[...I[i],DECK+H],.011,'#6B707C',METAL,fine?8:5)}}})}
  // 가구 밑 그늘: 가운데 (x, y), 크기 w × d, 돌림
  const dim=(x,y,w,d,a=0)=>{const o=shade.p.length/3,e=.17,c=cos(a),s=sin(a);for(const [m,k]of [[e,0],[-min(.12,w*.3,d*.3),1]])for(const [i,j]of [[-1,-1],[1,-1],[1,1],[-1,1]]){const u=i*(w/2+m),v=j*(d/2+m);shade.p.push(...V(x+u*c-v*s,y+u*s+v*c,DECK+.012));shade.u.push(k,0)}for(let i=0;i<4;i++){const j=(i+1)%4;shade.i.push(o+i,o+j,o+4+j,o+i,o+4+j,o+4+i)}shade.i.push(o+4,o+5,o+6,o+4,o+6,o+7)}
  // 가구 하나를 제자리에서 만들어 돌려 놓기: fn(kit, 고운가), 앞(v+) = 남쪽을 a 만큼 시계 반대로. id 가 같으면 한 번 만든 모양을 옮겨 씀
  const made=new Map,put2=(x,y,a,id,fn)=>each((g,fine)=>{const k=id+fine;let q=made.get(k);if(!q){made.set(k,q=shop());fn(kit(q,0,0),fine)}const c=cos(a),s=sin(a),o=g.p.length/3;for(let i=0;i<q.p.length;i+=3){const [X,Y,W]=[q.p[i],q.p[i+1],q.p[i+2]],[n,m,l]=[q.n[i],q.n[i+1],q.n[i+2]];g.p.push(x+X*c+W*s,Y,-y-X*s+W*c);g.n.push(n*c+l*s,m,-n*s+l*c)}for(const v of q.c)g.c.push(v);for(const v of q.i)g.i.push(v+o)})
  // 등불 장식장(북쪽 벽, 앞은 남쪽): 폭 w, 칸 n × 단 m. 돌려주는 값 = 물고기 놓을 자리
  const cabinet=(x0,x1,y,n,m)=>{const D=.40,H=2.02,c=(x0+x1)/2,w=x1-x0,at=[],Y0=y-D;dim(c,y-D/2,w,D)
   each((g,fine)=>{const K=kit(g,0,0),b=(a,d,e,f,z0,z1,q,fx=WOOD)=>K.block(a,d,e,f,DECK+z0,DECK+z1,q,fx,fine?.004:0);b(x0,x1,Y0+.03,y,0,.10,'#23262F',METAL);b(x0,x1,y-.03,y,.10,H,'#2C2A3A',METAL);b(x0-.02,x1+.02,Y0-.01,y,H,H+.05,'#6A4E3A')
    for(let i=0;i<=n;i++){const x=x0+w*i/n;b(max(x0,x-.018),min(x1,x+.018),Y0,y-.03,.10,H,'#6A4E3A')}
    for(let j=0;j<=m-1;j++){const z=.10+j*(H-.10)/m;b(x0,x1,Y0+.01,y-.03,z,z+.025,'#7C5C43')}})
   for(let j=0;j<m;j++){const z=.10+j*(H-.10)/m;for(let i=0;i<n;i++){const u=x0+w*(i+.5)/n;at.push([u,y-D/2,DECK+z+.055+(H-.10)/m*.42]);const e=w/n/2-.05,l=z+(H-.10)/m-.03;face(light,[V(u-e,y-.036,DECK+z+.05),V(u+e,y-.036,DECK+z+.05),V(u+e,y-.036,DECK+l),V(u-e,y-.036,DECK+l)],[0,0,1],rgb('#5B4A63'),1);face(light,[V(u-e,y-.06,DECK+l),V(u+e,y-.06,DECK+l),V(u+e,y-.04,DECK+l-.012),V(u-e,y-.04,DECK+l-.012)],[0,0,1],rgb('#FFE3B0'),1)}}
   face(glass,[V(x0,Y0-.004,DECK+.1),V(x1,Y0-.004,DECK+.1),V(x1,Y0-.004,DECK+H),V(x0,Y0-.004,DECK+H)],[0,0,1],[.6,.7,.8],0);return at}
  const done=()=>{const [p,q]=pair('샘의 방 가구',far,far),old=C.upper19View;keep(p,far.i.length/3);keep(q,0)
   const refine=()=>{if(!jobs.length)return;for(const fn of jobs.splice(0))fn(near,true);const g=p.geometry;for(const [k,v,n]of [['position',near.p,3],['normal',near.n,3],['tone43',near.c,4]])g.setAttribute(k,new T.Float32BufferAttribute(v,n));g.setIndex(near.i);g.computeBoundingSphere();if(g.boundingBox)g.computeBoundingBox();report.세모+=(near.i.length-far.i.length)/3;near.p=near.n=near.c=near.i=null}
   C.upper19View=function(cam,span){if(!(span>17))refine();old?.apply(this,arguments)};let n=0;C.hooks.push(()=>{if(n>=0&&++n>90){n=-1;(globalThis.requestIdleCallback||setTimeout)(refine)}})
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(shade.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(shade.u,2));g.setIndex(upright(shade.p,shade.i))
   const s=keep(C.add(new T.Mesh(g,new T.ShaderMaterial({name:'샘의 방 그늘',transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){gl_FragColor=vec4(.012,.012,.03,.55*u.x*u.x);\n#include <encodings_fragment>\n}'})),true),shade.i.length/3);s.name='샘의 방 그늘';s.renderOrder=1
   for(let i=0,n=glass.i.length;i<n;i+=3)glass.i.push(glass.i[i],glass.i[i+2],glass.i[i+1]) // 비치는 양면 재질은 three 가 두 번 그리고 셰이더도 셋 만들어, 뒷면을 모양에 넣고 한 면 재질로
   const m=keep(build(C,T,glass,'샘의 방 유리',GLASS(T)),glass.i.length/3);m.renderOrder=3}
  return {glass,kit,each,V,Z,FAB,WOOD,METAL,GRAIN,slab,brink,dim,put2,cabinet,done}
 }

 // 하늘 시계: 지름 2.2 m. 눕힌 숫자판(12가 북쪽) 위에서 해 구슬 = 시, 달 구슬 = 분이 화면 시각을 가리키고, 영상 빛이 흐르는 고리 둘이 동서 축으로 뒤집힘
 // 버팀: 동서 축 양 끝의 멍에를 천장 보에서 쇠줄 둘씩(본줄 + 안전줄)로 매닮 → 도는 고리와 줄이 안 부딪침. 가장 낮은 곳도 바닥에서 .73 m. 샘 위를 지나 앉으러 가는 길(반지름 1.25~1.72)은 고리에 안 닿음
 const SIZE=.69,AXIS=1.82,R0=1.12,R1=1.43
 function clock(C,T,h,light,u,tex){
  const K=SIZE,ctr=u.ctr.value,UP=(CEIL-DECK-AXIS)/K,at=(x,y,z)=>[ctr.x+K*x,ctr.y+K*z,ctr.z-K*y],lo=(x,y,z)=>[K*x,K*z,-K*y],brass=rgb('#C29A5B'),dark=rgb('#2A2E3D'),steel=rgb('#8F95A1'),g=light
  const circle=(r,z,n=72)=>Array.from({length:n},(_,i)=>at(r*sin(i*TA/n),r*cos(i*TA/n),z))
  for(const r of [R0,R1])sweep(g,circle(r,0),.022*K,brass,6,true)
  for(const s of [-1,1]){sweep(g,[at(s*.16,0,0),at(s*1.71,0,0)],.016*K,brass,6);sweep(g,[at(s*1.66,0,0),at(s*1.72,0,0)],.05*K,dark,10);for(const d of [-.05,.05])sweep(g,[at(s*1.69,d,.03),at(s*1.69,d,UP)],.007*K,steel,5);sweep(g,[at(s*1.69,0,UP-.14),at(s*1.69,0,UP)],.085*K,dark,10)}
  ball(g,at(0,0,0),.17*K,rgb('#FFE2AE'),1,16,10);sweep(g,circle(.175,0,28),.012*K,brass,5,true)
  const tag=(id,fn)=>{while(g.t.length<g.p.length/3)g.t.push(0);fn();while(g.t.length<g.p.length/3)g.t.push(id)}
  const hand=(r,R,z,w,c)=>{sweep(g,[lo(0,.17,z),lo(0,r,z)],w*K,brass,6);ball(g,lo(0,r,z),R*K,rgb(c),1,14,9);if(R>.09)for(let i=0;i<12;i++){const a=i*TA/12;sweep(g,[lo((R+.02)*sin(a),r+(R+.02)*cos(a),z),lo((R+.075)*sin(a),r+(R+.075)*cos(a),z)],.009*K,rgb('#FFCB6B'),4,false,1)}}
  tag(3,()=>hand(.74,.115,.05,.017,'#FFC24E'));tag(4,()=>hand(.98,.065,.10,.011,'#E9F0FF'))
  const P=[],U=[],G=[],I=[],n=96,W=.19
  for(const [id,r]of [[1,1.485],[2,1.57]]){
   tag(id,()=>{for(const s of [-1,1])sweep(g,Array.from({length:72},(_,i)=>[K*(r+.008)*cos(i*TA/72),K*(r+.008)*sin(i*TA/72),K*s*W/2]),.014*K,brass,5,true);for(const s of [-1,1])sweep(g,[[K*s*(r-.03),0,0],[K*s*(r+.05),0,0]],.034*K,dark,8)})
   for(const q of [r,r+.016])for(let i=0;i<=n;i++){const a=i*TA/n,o=P.length/3;P.push(K*q*cos(a),K*q*sin(a),-K*W/2,K*q*cos(a),K*q*sin(a),K*W/2);U.push(i/n,0,i/n,1);G.push(id,id);if(i<n)I.push(o,o+1,o+3,o,o+3,o+2)}}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.setAttribute('tag43',new T.Float32BufferAttribute(G,1));q.setIndex(I);q.boundingSphere=new T.Sphere(ctr.clone(),2)
  keep(C.add(new T.Mesh(q,new T.ShaderMaterial({name:'샘의 방 빛 고리',side:T.DoubleSide,uniforms:{...u,map:{value:tex}},vertexShader:SPIN+'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(spin(position,1.),1.);}',fragmentShader:'uniform sampler2D map;uniform float t,k;varying vec2 u;void main(){vec3 q=texture2D(map,vec2(u.x*2.+t*.012,.30+u.y*.22)).rgb;float e=smoothstep(.5,.40,abs(u.y-.5)),run=pow(.5+.5*sin((u.x*2.-t*.05)*6.28318),6.);gl_FragColor=vec4((q*1.75*e+vec3(1.,.72,.38)*(.10+.55*run)*e)*k+vec3(.03,.035,.06),1.);\n#include <encodings_fragment>\n}'})),true),I.length/3).name='샘의 방 빛 고리'
 }
 // 글자 그림 한 장: 위 = 숫자판, 가운데 줄 = 열두 달, 아래 = 휠체어 자리
 function sheet(C,T,h){
  const S=1024,HH=1440,cv=document.createElement('canvas');cv.width=S;cv.height=HH;const x=cv.getContext('2d'),px=S/2/R1,p=[],u=[],id=[],quad=(L,[a,b,c,d])=>{const o=p.length/3;L.forEach(q=>p.push(...q));u.push(a/S,1-d/HH,c/S,1-d/HH,c/S,1-b/HH,a/S,1-b/HH);id.push(o,o+1,o+2,o,o+2,o+3)},V=(X,Y,z)=>[X,h+DECK+z,-Y]
  x.save();x.translate(S/2,S/2)
  x.fillStyle='#20253A';x.beginPath();x.arc(0,0,R1*px,0,TA);x.arc(0,0,R0*px,0,TA,true);x.fill()
  for(let i=0;i<60;i++){x.save();x.rotate(i*TA/60);x.fillStyle=i%5?'#7C86A6':'#F2CF8E';x.fillRect(i%5?-2:-4,-(R0+(i%5?.035:.055))*px,i%5?4:8,(i%5?.03:.05)*px);x.restore()}
  x.fillStyle='#FFE9C2';x.font=`700 ${.2*px}px 'Noto Sans KR','Noto Sans CJK KR',sans-serif`;x.textAlign='center';x.textBaseline='middle'
  for(let i=1;i<=12;i++){const a=i*TA/12,r=(R0+.185)*px;x.fillText(String(i),r*sin(a),-r*cos(a)+4)}
  x.restore();x.fillStyle='#FFE9C2';x.font="700 40px 'Noto Sans KR','Noto Sans CJK KR',sans-serif";for(let i=0;i<12;i++)x.fillText((i+1)+'월',64+128*(i%6),1024+(i<6?34:98))
  x.save();x.translate(0,1152);x.lineCap=x.lineJoin='round';x.strokeStyle=x.fillStyle='#DCE9F2';x.lineWidth=8;x.globalAlpha=.75;x.strokeRect(5,5,170,270);x.fillRect(0,0,180,16);x.lineWidth=9;x.translate(24,68);x.beginPath();x.arc(66,14,10,0,7);x.fill();x.beginPath();x.moveTo(64,34);x.lineTo(68,68);x.lineTo(98,68);x.lineTo(112,100);x.moveTo(66,48);x.lineTo(92,48);x.stroke();x.beginPath();x.arc(66,80,28,-2.1,-5.85,true);x.stroke();x.restore()
  const [wx,wy]=WELL,r=R1*SIZE,b=SEAT.r+.22,a=SEAT.wheel;quad([V(wx-r,wy-r,AXIS),V(wx+r,wy-r,AXIS),V(wx+r,wy+r,AXIS),V(wx-r,wy+r,AXIS)],[0,0,S,S])
  for(let i=0;i<12;i++){const X=13.62+.54*(i%6+.5),z=(i<6?1.06:.10)+.035,m=128*(i%6),n=1024+(i<6?0:64);quad([V(X-.2,59.965,z),V(X+.2,59.965,z),V(X+.2,59.985,z+.13),V(X-.2,59.985,z+.13)],[m,n,m+128,n+64])}
  {const t=a+PI/2,c=cos(t),s=sin(t),q=(U,W)=>V(wx+b*cos(a)+U*c-W*s,wy+b*sin(a)+U*s+W*c,.014);quad([q(-.45,-.7),q(.45,-.7),q(.45,.7),q(-.45,.7)],[0,1152,180,1432])} // 굵은 변 = 샘 쪽
  const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=8;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(id);const m=keep(C.add(new T.Mesh(g,paint(T,tex)),true),id.length/3);m.name='샘의 방 숫자판·달 이름·휠체어 자리';m.renderOrder=1
 }
 function draw(C,T,f,h,tex){
  if(!on)return
  report.세모=report.그리기=0
  const flow={value:0},glow={value:1},u={t:flow,k:glow,turn:{value:new T.Vector4()},ctr:{value:new T.Vector3(WELL[0],h+DECK+AXIS,-WELL[1])}},light={...bag(),t:[]},placed=[]
  if(f===12){
   const S=site(C,T,h,light),{V,Z,WOOD,METAL}=S,[hx,hy,hr]=HOLE,[wx,wy,wr]=WELL,E=[[9.65,60.5],[9.65,54.4],[8.08,54.4]],R=bow(hx,hy,hr,TA,TA/48,47)
   S.slab([[8.08,49],[17,49],[17,60.5],...E],[R]);S.brink(E);S.brink(R,{closed:true,H:2.2,grip:.92,glow:'#9FE6DF'})
  // 샘과 물줄기: 같은 영상 그림을 바닥에 비춤(더하는 빛, 턱 없음)
  const P={p:[],u:[],k:[],i:[]},add=(x,y,u,v,k)=>{P.p.push(...V(x,y,DECK+.010));P.u.push(u,v);P.k.push(k);return P.k.length-1}
  {const N=64,rs=[0,.35,.7,.92,1],ids=rs.map((r,j)=>Array.from({length:N+1},(_,i)=>{const a=i*TA/N;return add(wx+wr*r*cos(a),wy+wr*r*sin(a),i/N,-1-r,j===4?0:j===3?.75:1)}));for(let j=0;j<4;j++)for(let i=0;i<N;i++)P.i.push(ids[j][i],ids[j][i+1],ids[j+1][i+1],ids[j][i],ids[j+1][i+1],ids[j+1][i])}
  const a0=PI*.80,B3=(a,b,c,d,n)=>Array.from({length:n+1},(_,i)=>{const t=i/n,m=1-t;return [0,1].map(k=>m*m*m*a[k]+3*m*m*t*b[k]+3*m*t*t*c[k]+t*t*t*d[k])}),way=[...B3([wx+wr*.86*cos(a0),wy+wr*.86*sin(a0)],[10.9,53.4],[10.45,53.9],[10.45,55.2],16),...B3([10.45,55.2],[10.45,57],[10.6,57.6],[10.45,58.8],14).slice(1),...B3([10.45,58.8],[10.38,59.7],[10.2,60.12],[9.66,60.16],12).slice(1)]
  {let s=0,last;way.forEach((q,i)=>{const a=way[max(i-1,0)],b=way[min(i+1,way.length-1)],n=unit([a[1]-b[1],b[0]-a[0]]),w=.33-.09*max(0,(i-28)/14);if(i)s+=hypot(q[0]-a[0],q[1]-a[1]);const row=[-1,-.55,.55,1].map(e=>add(q[0]+n[0]*w*e,q[1]+n[1]*w*e,s,(e+1)/2,abs(e)===1?0:min(1,.3+i/5)));if(last)for(let j=0;j<3;j++)P.i.push(last[j],last[j+1],row[j+1],last[j],row[j+1],row[j]);last=row})}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(P.u,2));g.setAttribute('k43',new T.Float32BufferAttribute(P.k,1));g.setIndex(upright(P.p,P.i))
  const water=new T.ShaderMaterial({name:'샘의 방 샘물',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{map:{value:tex},t:flow,k:glow},vertexShader:'attribute float k43;varying vec2 u;varying float e;void main(){u=uv;e=k43;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D map;uniform float t,k;varying vec2 u;varying float e;void main(){vec3 q;if(u.y<-.5){float r=-1.-u.y,a=u.x*6.28318+t*.05+r*1.6;vec2 p=r*vec2(cos(a),sin(a));q=texture2D(map,vec2(.60+p.x*.20,.34+p.y*.26)).rgb*1.5;float w=pow(.5+.5*sin(r*22.-t*1.3),5.);q+=vec3(.20,.50,.50)*w*(1.-r)*.9+vec3(.95,.72,.42)*.22*exp(-9.*r*r);}
    else{float s=u.x-t*.35;q=texture2D(map,vec2(.52+.10*sin(s*.21)+u.y*.05,.16+.10*sin(s*.33)+.06*u.y)).rgb*1.3;float w=pow(.5+.5*sin(s*2.1+u.y*5.+1.6*sin(s*.9+u.y*3.)),4.)+.7*pow(.5+.5*sin(s*3.3-u.y*7.+sin(s*1.3)),7.);q+=vec3(.24,.62,.62)*(.20+.42*w);}
    gl_FragColor=vec4(q*e*k*.95,1.);
    #include <encodings_fragment>
   }`})
  const o=keep(C.add(new T.Mesh(g,water),true),P.i.length/3);o.name='샘의 방 샘물';o.renderOrder=1
  S.each((q,fine)=>sweep(q,Array.from({length:72},(_,i)=>V(wx+(wr+.03)*cos(i*TA/72),wy+(wr+.03)*sin(i*TA/72),DECK+.004)),.012,rgb('#C29A5B'),fine?6:4,true,METAL))
   seats().forEach((a,i)=>{const x=wx+SEAT.r*cos(a),y=wy+SEAT.r*sin(a),j=Math.round(a/TA*SEAT.n-.5),c=['#6F7FA6','#6A789E','#7486AC'][j%3];S.dim(x,y,.56,.36,a+PI/2)
    S.put2(x,y,a-PI/2,j%3+'/'+j%2,(K,fine)=>{K.box(0,0,Z,.42,.24,.16,'#23262F',METAL);K.rounded(0,0,Z+.16,.60,.44,.06,'#5B4438',.05,fine?3:2);K.pad(0,0,Z+.215,.60,.45,.215,c,j%2,false,!fine)})})
   S.cabinet(13.62,16.86,60.37,6,2).forEach((q,i)=>placed.push([[q[0],q[1],q[2]+.05,PI],[.50,HUE[[3,3,1,1,1,0,0,0,2,2,2,3][(i<6?i+6:i-6)]]+.02,i*1.3,1]])) // 열두 달 등불: 윗단 1~6월, 아랫단 7~12월
   clock(C,T,h,light,u,tex);sheet(C,T,h);S.done()
  }
  fish(C,T,h,light,flow,glow,placed)
  const m=keep(build(C,T,light,'샘의 방 쇠·빛',solid(T,u)),light.i.length/3);m.geometry.computeBoundingSphere();if(f===12)m.geometry.boundingSphere.set(new T.Vector3(12.8,h+5,-55),8)
  // 시각: 바늘은 늘 화면 시각. 폐점 뒤 층 불이 꺼지면 물고기·샘·고리가 천천히 서고 등불은 희미하게, 방의 영상(벽·바닥·스크린·물길)도 같이 어두워짐
  let run=0,films=null
  const tick=(dt,s,first)=>{const D=globalThis.Day33,M=Number.isFinite(D?.minute)?D.minute:600+s/60,L=D?.floor?.(f+'F').lights??1,want=max(.06,min(1,(L-.1)/.9)),g=glow.value,k=first||abs(want-g)>.5&&dt>1?want:g+(want-g)*min(1,dt*.8)
   glow.value=abs(k-want)<.004?want:k;run+=min(dt,.2)*max(0,min(1,(glow.value-.1)/.5));flow.value=run%7391
   u.turn.value.set(.62+run*.05,2.25-run*.034,-(M%720)/720*TA,-(M%60)/60*TA)
   if(!first&&(!films||films.k!==glow.value)){if(!films||films.n<40&&!films.L.length){const L=new Map;C.scene.traverse(o=>{for(const m of [].concat(o.material||[]))if(m.map===tex&&m.color)L.set(m,m.color.clone());else if(/^계단 물길 43/.test(m.name||'')&&m.uniforms?.k)L.set(m,m.uniforms.k.value)});films={L:[...L],n:(films?.n||0)+1}}
    films.k=glow.value;const e=.10+.90*(glow.value-.06)/.94;for(const [m,v]of films.L)v.isColor?m.color.copy(v).multiplyScalar(e):m.uniforms.k.value=v*e}
  }
  tick(0,0,true);C.hooks.push(tick)
  if(C.upper20Report)C.upper20Report.spring43=report
 }
 return {on,DECK,UNDER,HOLE,WELL,GAPS,SEAT,seats,gap,people,draw,report}
})()
