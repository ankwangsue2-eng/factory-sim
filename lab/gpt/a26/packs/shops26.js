// 곡선 매장 배치(광수 12/26: 곡선 매장엔 매대·장식장도 곡선 가구로, 상품·소품은 그대로). 몸통 모양 = curve26.js, 자리 = 아래 자료 줄(tools/shops26_make.py)
// 층 파일이 부르는 것: apply(층,집기들) 자리 옮김 · body(T,root,층) 새 몸통 · at(층,집기번호,묶음) 상품 묶음의 새 자리 · off(q) 옛 몸통 안 그림
;(function(G){
'use strict'
const DATA={} //@자료 tools/shops26_make.py 가 만듦
const {PI,cos,sin,abs}=Math
// 매장마다 재질 색. 상품이 먼저 보이게 차분한 색만
const base={wood:'#ab8a63',paint:'#cfc6b6',metal:'#a88b5e',stone:'#d6cfc2',glass:'#bcd3d6',light:'#ffe9c4',dark:'#2e2b28',velvet:'#e4dccd',cloth:'#7d6a58',back:'#b7ab98',groove:'#7f6343'}
const PAL={LIORAND:{velvet:'#d9cdb9',paint:'#c9bfa9'},VEXHOLM:{wood:'#7a553f',velvet:'#212f42',paint:'#8f8371',stone:'#c9c3b8'}}
// 이름 짝: 왼쪽 = 이 파일이 쓰는 이름, 오른쪽 = curve26.js(챗GPT) 이름. 목록에 있으면 그것을, 없으면 curve26t.js 것을 씀
const NAME={fan:'부채꼴 평대',fan2:'부채꼴 2단 평대',case2:'곡면 양면 유리 진열장',cosm:'곡면 양면 화장품 카운터',shelf2:'곡면 양면 낮은 진열장',wine:'곡선 와인 섬',rail:'곡선 행거',discRail:'원형 행거',discGlass:'원형 유리 포컬 진열장',podium:'원형 낮은 단',ring:'도넛 메이크업 바',desk:'원호 계산대',half:'반달 소품 탑',win:'곡면 쇼윈도 단'}
const mats={paint:0,back:0,groove:0,cloth:4,wood:1,metal:2,stone:3,velvet:4,dark:0,light:5}
const make=(k,o)=>G.Curve26?.list.includes(NAME[k])?G.Curve26.build(NAME[k],o):G.Curve26T.build(k,o)
const srgb=x=>x<=.0031308?x*12.92:1.055*Math.pow(x,1/2.4)-.055
function each(items,fn){for(const e of items)Array.isArray(e)?fn(e[0],e[1]):fn(e.id,e)}
function apply(F,items,queues=[]){
 const D=DATA[F];if(!D)return 0;let n=0;D.was={}
 // 새로 늘린 것: 같은 층의 매대·상품을 본떠 한 벌 더
 if(D.nw&&Array.isArray(items[0])){const m=new Map(items);for(const [id,from,near] of D.nw){const q=JSON.parse(JSON.stringify(m.get(from))),r=m.get(near);q.room=r.room;delete q.gid;items.push([id,q])}}
 each(items,(i,q)=>{
  const r=D.it[i];if(!r)return;n++
  const [x,y,a,w,d,h,g]=r,X=x-q.x,Y=y-q.y;D.was[i]=[q.x,q.y,q.a||0]
  if(/^count/.test(q.kind))for(const e of queues)if(Math.hypot(e.x-q.x,e.y-q.y)<3)move(e,D.was[i],r)   // 계산 줄 표시
  q.x=x;q.y=y;q.a=a
  if(w){q.w=w;q.d=d;q.h=h;q.shop26=g+1;const R=D.fx[g].R;if(R)q['휨']=R}
  const c=cos(a),s=sin(a),W=q.w/2,L=q.d/2
  if(q.poly)q.poly=[[-W,-L],[W,-L],[W,L],[-W,L]].map(([u,v])=>[+(x+c*u+s*v).toFixed(3),+(y+s*u-c*v).toFixed(3)])
  if(q.to)q.to=[q.to[0]+X,q.to[1]+Y];if(q['게임'])q['게임']=[260+x,18-y]
 });return n
}
// 딱딱한 것 하나를 옛 자리→새 자리만큼 같이 옮김
function move(e,o,r){
 const t=r[2]-o[2],c=cos(t),s=sin(t),f=(x,y)=>{const X=x-o[0],Y=y-o[1];return [+(r[0]+X*c-Y*s).toFixed(3),+(r[1]+X*s+Y*c).toFixed(3)]}
 ;[e.x,e.y]=f(e.x,e.y);if(e.a!==undefined)e.a+=t;if(e.poly)e.poly=e.poly.map(p=>f(...p));if(e['게임'])e['게임']=[260+e.x,18-e.y]
}
// 상판 기계 표(facility26 layout): [집기 번호, 종류, x, y, 앞x, 앞y, …]
function fac(F,rows){
 const D=DATA[F];if(!D?.was||!rows)return rows
 return rows.map(v=>{const o=D.was[v[0]],r=D.it[v[0]];if(!o)return v
  const t=r[2]-o[2],c=cos(t),s=sin(t),X=v[2]-o[0],Y=v[3]-o[1],q=v.slice();q[2]=+(r[0]+X*c-Y*s).toFixed(3);q[3]=+(r[1]+X*s+Y*c).toFixed(3);q[4]=+(v[4]*c-v[5]*s).toFixed(4);q[5]=+(v[4]*s+v[5]*c).toFixed(4);if(r[3]){q[6]=r[3];q[8]=+(r[5]-.028).toFixed(3)};return q})
}
// 상품표에도 본뜬 줄을 더함(k = 집기 번호 칸, c = 이름 칸)
function twin(F,rows,k,c){for(const [id,from] of DATA[F]?.nw||[]){const r=rows.find(v=>v[k]===from);if(r){const q=JSON.parse(JSON.stringify(r));q[k]=id;if(c)q[c]+='+';rows.push(q)}}}
const at=(F,i,n)=>DATA[F]?.gr[i]?.[n]
const off=q=>q.shop26>0
const rgb=c=>{const n=parseInt(c.slice(1),16);return [(n>>16)/255,((n>>8)&255)/255,(n&255)/255]}
const VS=`attribute vec4 tone;varying vec4 dye;varying vec2 st;varying vec3 N,P;
void main(){dye=tone;st=uv;N=normal;P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const FS=`varying vec4 dye;varying vec2 st;varying vec3 N,P;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
void main(){
 vec3 n=normalize(N),V=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));
 if(dot(n,V)<0.)n=-n;
 vec3 c=dye.rgb;float k=dye.a,a=1.;
 float f=.893+.128*n.y+.056*dot(n,vec3(.48,.65,.56));
 f*=mix(.86,1.,smoothstep(0.,.28,P.y));
 #ifdef CLEAR
  if(k>8.5){a=dye.r;c=vec3(.145,.082,.051);f=1.;}
  else{float e=pow(1.-abs(dot(n,V)),3.),s=1.-smoothstep(.02,.09,abs(fract((P.x+P.z)*.55+P.y*.3+V.x*.4)-.5));
   c=mix(vec3(.66,.80,.82),vec3(.98),.5*s+.3*n.y);f=1.;a=.055+.17*e+.07*s;}
 #else
  if(k>4.5){f=1.05;}
  else if(k>3.5){f*=.97+.03*pow(1.-abs(dot(n,V)),2.);}
  else if(k>2.5){float w=max(fwidth(st.x),fwidth(st.y));c+=(vn(st*vec2(38.,38.))-.5)*.045*(1.-smoothstep(.008,.03,w));c+=.04*pow(max(0.,dot(n,normalize(V+vec3(-.3,.9,.3)))),30.);}
  else if(k>1.5){vec3 r=reflect(-V,n);float s=pow(.5+.5*sin(dot(r,vec3(7.,3.1,2.))),4.);c=c*(.80+.42*s)+.10*pow(1.-abs(dot(n,V)),2.);}
  else if(k>.5){float w=max(fwidth(st.x),fwidth(st.y)*8.);float g=vn(vec2(st.x*2.1,st.y*46.))*.6+vn(vec2(st.x*5.,st.y*120.))*.4;c*=1.+(g-.5)*.17*(1.-smoothstep(.05,.22,w));}
 #endif
 gl_FragColor=vec4(pow(clamp(c*f,0.,1.),vec3(2.2)),a);
 #include <encodings_fragment>
}`
function body(T,root,F){
 const D=DATA[F];if(!D||!G.Curve26T)return null
 const mk=()=>({pos:[],nor:[],uv:[],tone:[],idx:[]}),solid=mk(),clear=mk(),log={fx:[],tri:0}
 D.fx.forEach((q,no)=>{
  const pal={...base,...PAL[q.s]},c=cos(q.a),s=sin(q.a),R=q.R||0
  const o={R,w:q.w,d:q.d,h:q.h,levels:q.k==='desk'?[[-q.w/2,q.w/2,q.h-.03]]:q.L?.map(l=>[-l[1]/2,l[1]/2,l[2]]),lv:q.L,...pal,...(q.o||{})}
  let b;try{b=make(q.k,o)}catch(e){console.error('곡선 가구',F,no,q.k,e.message);return}
  // 안쪽 좌표 (X,위,Z) → 도면 → 층 모형 (X,위,-Y)
  const put=(g,p,X,Y,Z)=>g.push(q.x+X*c+Z*s,Y,-(q.y+X*s-Z*c))
  for(const p of b.parts){
   const gl=p.mat==='glass',g=gl?clear:solid,n=g.pos.length/3,col=rgb(pal[p.mat]||base.paint),k=gl?8:mats[p.mat]??0
   for(let i=0;i<p.position.length;i+=3){
    put(g.pos,p,p.position[i],p.position[i+1],p.position[i+2])
    const X=p.normal[i],Z=p.normal[i+2];g.nor.push(X*c+Z*s,p.normal[i+1],-(X*s-Z*c));p.color?g.tone.push(srgb(p.color[i]),srgb(p.color[i+1]),srgb(p.color[i+2]),k):g.tone.push(col[0],col[1],col[2],k)
   }
   if(p.uv?.length)for(const t of p.uv)g.uv.push(t);else for(let i=0;i<p.position.length/3;i++)g.uv.push(p.position[i*3],p.position[i*3+1])
   for(const t of p.index)g.idx.push(n+t)
  }
  // 바닥 그늘: 가구 바닥 모양 그대로 + 0.14 m 번짐
  const disc=!R&&/^(disc|podium|ring)/.test(q.k),ring=[],M=disc?40:Math.max(6,Math.ceil(q.w/.25)),z=.021
  const P=(u,v)=>{if(!R)return [u,v];const d=q.d;if(R>0){const f=u/(R-d),r=R-(v+d/2);return [r*sin(f),R-d/2-r*cos(f)]}const f=u/-R,r=-R+v+d/2;return [r*sin(f),R-d/2+r*cos(f)]}
  const rim=m=>{const o=[];if(disc){for(let i=0;i<M;i++){const t=i/M*2*PI;o.push([(q.w/2+m)*sin(t),(q.w/2+m)*cos(t)])}return o}
   const W=q.w/2+m,L=q.d/2+m;for(let i=0;i<=M;i++)o.push(P(-W+2*W*i/M,L));for(let i=M;i>=0;i--)o.push(P(-W+2*W*i/M,-L));return o}
  if(q.k!=='part'){const A=rim(-.03),B=rim(.14),n=clear.pos.length/3,N=A.length
   for(const [L,al] of [[A,.30],[B,0]])for(const [X,Z] of L){put(clear.pos,0,X,z,Z);clear.nor.push(0,1,0);clear.uv.push(0,0);clear.tone.push(al,0,0,9)}
   for(let i=0;i<N;i++){const j=(i+1)%N;clear.idx.push(n+i,n+N+i,n+N+j,n+i,n+N+j,n+j)}
  }
  log.fx.push([no,q.k,b.tri]);log.tri+=b.tri
 })
 const made=[]
 for(const [g,name,cl] of [[solid,'곡선 가구',false],[clear,'곡선 가구 유리·그늘',true]]){
  if(!g.idx.length)continue
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(g.pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(g.nor,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));geo.setAttribute('tone',new T.Float32BufferAttribute(g.tone,4));geo.setIndex(g.pos.length/3>65535?new T.Uint32BufferAttribute(g.idx,1):new T.Uint16BufferAttribute(g.idx,1));geo.computeBoundingSphere()
  const m=new T.Mesh(geo,new T.ShaderMaterial({name:F+' · '+name,vertexShader:VS,fragmentShader:FS,defines:cl?{CLEAR:1}:{},extensions:{derivatives:true},side:T.DoubleSide,transparent:cl,depthWrite:!cl}))
  m.name=F+' · '+name;if(cl)m.renderOrder=6;m.userData.shop26=true;root.add(m);made.push(m)
 }
 log.made=made;return log
}
G.Shops26={data:DATA,apply,at,off,body,fac,twin}
})(typeof window==='undefined'?globalThis:window)
