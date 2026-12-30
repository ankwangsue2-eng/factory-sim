// 손에 들고 몸에 거는 물건(쇼핑백·컵·전화·숄더백·백팩·외투…). 자료: tools/props_pack.cjs 가 만든 PROPS6_DATA(그림 한 장 + 모양 한 덩어리).
// 그리기: 모든 물건·모든 단계를 세모 32개짜리 조각으로 잘라 표(텍스처) 하나에 두고 조각을 찍음 → 불투명 1번 + 비치는 것 1번. 품질은 화면에 보이는 크기로만 고름.
// 관절 행렬은 엔진이 푼 것(matrices, 24관절 3×4)을 그대로 읽음. 필요한 것: ROW(=288), sense6(a,n,salt).
const CHUNK7=32,WIDE7=20,NONE7=[]
// 지나치게 큰 물건을 안 그린 기록. 이름마다 한 번만 콘솔에 남김: window.Big6.list
const Big6=globalThis.Big6||(globalThis.Big6={list:[],n:0,seen:new Set()})
function big6(name,size,at,a){Big6.n++;if(Big6.seen.has(name))return;Big6.seen.add(name);const r={name,크기:size.map(v=>+(+v).toFixed(2)),자리:at.map(v=>+(+v).toFixed(2)),사람:a?[a.id,a.role,a.state,a.cue29?.name||'']:null,층:globalThis.People6?.live?.key,시각:globalThis.Day33?.minute};Big6.list.push(r);console.warn('[큰 물건 막음]',JSON.stringify(r))}
Big6.log=big6
function createProps6(T,D,{max=960}={}){
 const {sin,cos,min,max:mx,hypot,sqrt,PI,atan2,exp,floor,ceil,abs}=Math,V3=CHUNK7*3
 const api={},group=new T.Group();group.name='AN’S • 손에 든 것';const kinds=Object.keys(D.items),IT={};let ready=false,stats={props:0,calls:0,triangles:0}
 const slots=new Float32Array(max*16),slotT=new T.DataTexture(slots,4,max,T.RGBAFormat,T.FloatType);slotT.magFilter=slotT.minFilter=T.NearestFilter;slotT.generateMipmaps=false
 const uni={stock:{value:null},slot:{value:slotT},map:{value:null},range:{value:D.range},slab:{value:new T.Vector2(-1,-1)}},VS=`
precision highp float;precision highp int;precision highp usampler2D;
uniform highp usampler2D stock;uniform highp sampler2D slot;uniform float range;uniform vec2 slab;
attribute vec2 aI;varying vec3 vC,vN;varying vec2 vT;varying float vM;
int s16(uint v){return int(v<<16u)>>16;}
void main(){
 int c=int(aI.x+.5),r=int(aI.y+.5),v=int(position.x+.5);
 uvec4 t=texelFetch(stock,ivec2((c%${WIDE7})*${V3}+v,c/${WIDE7}),0);
 vec4 a=texelFetch(slot,ivec2(0,r),0),b=texelFetch(slot,ivec2(1,r),0),d=texelFetch(slot,ivec2(2,r),0),k=texelFetch(slot,ivec2(3,r),0);
 vec4 p=vec4(vec3(float(s16(t.x&65535u)),float(s16(t.x>>16u)),float(s16(t.y&65535u)))/32767.*range,1.);
 vT=vec2(float(t.y>>16u),float(t.z&65535u))/65535.;
 vec3 g=pow(vec3(float(t.z>>16u&255u),float(t.z>>24u),float(t.w&255u))/255.,vec3(2.2));
 vec2 e=vec2(float(t.w>>8u&255u),float(t.w>>16u&255u))/255.*2.-1.;vM=float(t.w>>24u);
 vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float q=max(-n.z,0.);n.x+=n.x>=0.?-q:q;n.y+=n.y>=0.?-q:q;
 if(k.w>0.&&abs(vM-4.)>.5)g=mix(g,k.rgb*clamp(dot(g,vec3(.3,.55,.15))/k.w,.3,1.8),1.); // 색 바꾸기(쇠붙이는 그대로)
 // 본디 1 m 짜리 단위 판(M07_slab)이 줄여지지 않은 채(세 변 모두 0.45 m 넘게) 그려지는 장은 버림: 복도의 새하얀 큰 상자(12/27)
 if(aI.x>slab.x-.5&&aI.x<slab.y+.5&&min(length(vec3(a.x,b.x,d.x)),min(length(vec3(a.y,b.y,d.y)),length(vec3(a.z,b.z,d.z))))>.45){gl_Position=vec4(2.,2.,2.,1.);return;}
 vC=g;vN=normalize(vec3(dot(a.xyz,n),dot(b.xyz,n),dot(d.xyz,n)));
 gl_Position=projectionMatrix*viewMatrix*vec4(dot(a,p),dot(b,p),dot(d,p),1.);
}`,FS=`
precision highp float;uniform sampler2D map;varying vec3 vC,vN;varying vec2 vT;varying float vM;
void main(){
 vec4 t=texture2D(map,vT);vec3 al=vC*pow(t.rgb,vec3(2.2)),N=normalize(vN);if(!gl_FrontFacing)N=-N;
 // 빛은 사람 몸(staff6)과 같은 값
 vec3 li=mix(vec3(.5648,.5040,.4185),vec3(.66,.6252,.5970),.5+.5*N.y)+vec3(.6,.5684,.5270)*max(0.,dot(N,vec3(-.4649,.7597,.4847)))+vec3(.2168,.2168,.24)*max(0.,dot(N,vec3(.7120,.4691,.5251)))+vec3(.5,.4110,.3430)*max(0.,dot(N,vec3(.3821,.7393,-.5545)));
 float glow=step(4.5,vM)*step(vM,5.5),clear=step(127.5,vM);
 vec3 c=al*mix(li,vec3(1.15),glow);
 float s=vM<.5?0.:vM<1.5?.03:vM<2.5?.07:vM<3.5?.14:.3;if(clear>.5)s=.25;
 vec3 h=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])+vec3(-.4649,.7597,.4847));
 c+=(vM>3.5&&vM<4.5?al*2.+.1:vec3(1.))*s*(1.-glow)*pow(max(0.,dot(N,h)),vM>1.5?40.:14.);
 gl_FragColor=vec4(mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)),clear>.5?clamp((vM-128.)/127.+.12,0.,1.):1.);
}`
 const passes=[0,1].map(k=>{const g=new T.InstancedBufferGeometry(),p=new Float32Array(V3*3);for(let i=0;i<V3;i++)p[i*3]=i;g.setAttribute('position',new T.BufferAttribute(p,3))
  const m=new T.ShaderMaterial({uniforms:uni,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,toneMapped:false,transparent:!!k,depthWrite:!k});m.forceSinglePass=true
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=k;group.add(mesh);return {g,mesh,a:null,list:[],old:-1,cap:0}})
 function commit(p){const n=p.list.length/2;p.mesh.visible=n>0;if(!n)return 0
  if(n>p.cap){p.cap=ceil(n*1.5)+32;p.g.dispose();p.a=new T.InstancedBufferAttribute(new Float32Array(p.cap*2),2);p.a.setUsage(T.DynamicDrawUsage);p.g.setAttribute('aI',p.a)}
  let same=p.old===n;const A=p.a.array;if(same)for(let i=0;i<n*2;i++)if(A[i]!==p.list[i]){same=false;break}
  if(!same){A.set(p.list);p.a.updateRange.count=n*2;p.a.needsUpdate=true}p.old=n;p.g.instanceCount=n;return n}
 // ── 자료 풀기
 function unpack(u){const nv=D.nv,ni=D.ni,V=[];let o=0;for(let c=0;c<11;c++){const w=c<5,lo=u.subarray(o,o+nv);o+=nv;const hi=w?u.subarray(o,o+nv):null;if(w)o+=nv;const R=new Uint16Array(nv);let p=0;for(let i=0;i<nv;i++){p=p+(lo[i]|(w?hi[i]<<8:0))&(w?65535:255);R[i]=p}V.push(R)}
  const I=new Uint32Array(ni);let p=0;for(let i=0;i<ni;i++){const z=u[o+i]|u[o+i+ni]<<8|u[o+i+2*ni]<<16;p+=(z>>>1)^-(z&1);I[i]=p}
  let chunks=0;for(const k of kinds)for(const l of D.items[k].l)for(const v of l)for(const r of v.runs){r[5]=chunks;r[6]=ceil(r[1]/CHUNK7);chunks+=r[6]}
  const W=WIDE7*V3,H=ceil(chunks/WIDE7),B=new Uint32Array(W*H*4)
  for(const k of kinds){let lum=0,n=0;for(const l of D.items[k].l)for(const v of l)for(const r of v.runs)for(let t=0;t<r[1]*3;t++){const i=I[r[0]*3+t],at=(floor((r[5]+floor(t/V3))/WIDE7)*W+((r[5]+floor(t/V3))%WIDE7)*V3+t%V3)*4
     B[at]=(V[0][i]|V[1][i]<<16)>>>0;B[at+1]=(V[2][i]|V[3][i]<<16)>>>0;B[at+2]=(V[4][i]|V[5][i]<<16|V[6][i]<<24)>>>0;B[at+3]=(V[7][i]|V[8][i]<<8|V[9][i]<<16|V[10][i]<<24)>>>0
     if(l===D.items[k].l[0]&&V[10][i]!==4){lum+=.3*(V[5][i]/255)**2.2+.55*(V[6][i]/255)**2.2+.15*(V[7][i]/255)**2.2;n++}}
   const q=D.items[k];IT[k]={...q,id:k,lum:q.lum??lum/mx(1,n),h:mx(q.max[1]-q.min[1],q.max[0]-q.min[0]),mid:q.max.map((v,i)=>(v+q.min[i])/2)}}
  return {B,W,H,chunks}}
 function fill(u){const s=unpack(u),t=new T.DataTexture(s.B,s.W,s.H,T.RGBAIntegerFormat,T.UnsignedIntType);t.internalFormat='RGBA32UI';t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;uni.stock.value=t;stats.bytes=s.B.byteLength;api.table=s;ready=true}
 const loaded=(typeof stock31==='function'&&typeof Image!=='undefined')?stock31(T,D,uni,fill,true):
  (async()=>{if(typeof Image==='undefined'||D.raw){if(D.raw)fill(D.raw);return}
   const im=new Image();im.src=D.atlas;await im.decode();const t=new T.Texture(im);t.flipY=false;t.anisotropy=4;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;uni.map.value=t
   const raw=Uint8Array.from(atob(D.bin),c=>c.charCodeAt(0));fill(new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()))})()
 // ── 한 사람 것 자리 잡기: out = 3×4 (줄마다 4칸)
 const nrm=a=>{const l=hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lp=(a,b,t)=>a+(b-a)*t
 const col=(M,o,c)=>[M[o+c],M[o+4+c],M[o+8+c]]
 function write(n,X,Y,Z,P,H,anchor,tint){const o=n*16;for(let i=0;i<3;i++){slots[o+i*4]=X[i]*H;slots[o+i*4+1]=Y[i]*H;slots[o+i*4+2]=Z[i]*H;slots[o+i*4+3]=P[i]-H*(X[i]*anchor[0]+Y[i]*anchor[1]+Z[i]*anchor[2])}
  if(tint){slots[o+12]=tint[0];slots[o+13]=tint[1];slots[o+14]=tint[2];slots[o+15]=tint[3]}else slots[o+15]=0}
 // 끈에 매달린 것의 흔들림: 거는 점이 빨라지고 느려진 만큼 뒤처졌다 돌아옴
 function swing(m,P,t,len,damp){const dt=m.t==null?1:t-m.t;if(!(dt>0)&&m.t!=null)return m;if(dt>.25||m.t==null){m.t=t;m.p=P.slice();m.v=[0,0];m.a=[0,0];m.w=[0,0];return m}
  const v=[(P[0]-m.p[0])/dt,(P[2]-m.p[2])/dt],n=mx(1,ceil(dt*60)),h=dt/n
  for(let i=0;i<2;i++){let acc=min(6,mx(-6,(v[i]-m.v[i])/dt));m.v[i]+=(v[i]-m.v[i])*min(1,dt*14);for(let k=0;k<n;k++){m.w[i]+=(-9.8/len*m.a[i]-acc/len-damp*m.w[i])*h;m.a[i]=min(.17,mx(-.17,m.a[i]+m.w[i]*h))}}
  m.p=P.slice();m.t=t;return m}
 function hang(n,P,yaw,m,lean,H,anchor,tint){const down=nrm([m.a[0]+lean[0],-1,m.a[1]+lean[1]]),Y=[-down[0],-down[1],-down[2]];let X=[cos(yaw),0,-sin(yaw)];const d=X[0]*Y[0]+X[1]*Y[1]+X[2]*Y[2];X=nrm([X[0]-Y[0]*d,X[1]-Y[1]*d,X[2]-Y[2]*d]);write(n,X,Y,crs(X,Y),P,H,anchor,tint)}
 function support38(n,it,floor,s){
  const k=n*16
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,y0=Infinity
  const [x,z,w,d,r]=s?.counter||[0,0,0,0,0],c=cos(r),u=sin(r)
  for(let i=0;i<8;i++){
   const a=(i&1?it.max:it.min)[0],b=(i&2?it.max:it.min)[1],e=(i&4?it.max:it.min)[2]
   const dot=j=>slots[k+j]*a+slots[k+j+1]*b+slots[k+j+2]*e+slots[k+j+3]
   y0=min(y0,dot(4))
   if(!w)continue
   const l=dot(0)-x,h=dot(8)-z,q=c*l-u*h,v=u*l+c*h
   x0=min(x0,q);x1=mx(x1,q);z0=min(z0,v);z1=mx(z1,v)
  }
  const over=w&&x0<w/2+.012&&x1>-w/2-.012&&z0<d/2+.012&&z1>-d/2-.012
  const base=over?(api.ground||0)+(s.top??.95)+.014:floor+.004
  if(base>y0)slots[k+7]+=base-y0
  return !!over
 }
 if(globalThis.Audit37)globalThis.Audit37.bounds38=q=>IT[q.kind]
 if(globalThis.Audit37)globalThis.Audit37.bagDepth=q=>-(IT[q.kind]?.min[1]||0)
 function place(n,q,a,M,j,t){
  if(q.how==='set'){write(n,q.X,[0,1,0],q.Z,q.P,q.H,[0,0,0],q.tint);return}// 손에서 놓아 어딘가(차 짐칸 등)에 둔 것: 자리·방향을 밖에서 정함
  const k0=j*ROW,H=a.stature,it=IT[q.kind]
  if(q.how==='give'){// 주고받는 중인 봉투: 엔진이 정한 자리(관절 16) 또는 '건네기' 동작의 자리. 계산대 위에서는 바닥이 상판에 안 묻히게 올림
   const g=a.give8?.t===t?a.give8:null,c=k0+16*12,Z=col(M,c,2),P=g?g.P.slice():col(M,c,3),yaw=g?g.yaw:atan2(Z[0],Z[2]),S=a.station?.counter?a.station:a.s,W=q.H||H
   if(S?.counter){const [bx,bz,bw,bd,ba]=S.counter,p=P[0]-bx,r=P[2]-bz,far=hypot(mx(0,abs(cos(ba)*p-sin(ba)*r)-bw/2),mx(0,abs(sin(ba)*p+cos(ba)*r)-bd/2)),k=1-min(1,mx(0,(far-.05)/.25)),up=(globalThis.Audit38?.support?.(a.f?.key||S.f?.key,S,P[0],P[2],yaw,it,W)??S.top??.95)+(api.ground||0)+.012-(P[1]+it.min[1]*W);if(up>0)P[1]+=up*k*k*(3-2*k)}
   hang(n,P,yaw,{a:[0,0]},[0,0],W,[0,0,0],q.tint)
   support38(n,it,api.ground||0,S)
   P[1]=slots[n*16+7];a.last8={t,P,yaw,station:S}
   return}
  const s=q.side,B=s>0?12:9,hand=k0+(B+2)*12,ra=a.ra,ri=[cos(ra),0,-sin(ra)],fo=[sin(ra),0,cos(ra)],m=q.m||(q.m={}),W=a.build||1
  const wrist=col(M,hand,3),D0=nrm(col(M,hand,1)),bx=nrm(col(M,hand,0)),palm=bx.map(v=>-s*v),at=(y,p)=>wrist.map((v,i)=>v+H*(D0[i]*y+palm[i]*p))
  if(q.how==='hand'){// 손가락에 걸어 듦. 넓은 면이 옆을 보게(다리에 안 부딪힘). 앉으면 바닥에 내려놓음, 쟁반을 들면 팔꿈치 안쪽
   const sit=a.sit4??a.draw?.sit??0,two=a.pose===14||a.draw?.prop===1||a.lift48?.t===t&&a.lift48.s.includes(s)/* 비 오는 마당에서 우산·잔을 든 팔 */||!!a.target&&a.xs6===s||!!a.play6&&!a.goal,F=m.t==null?1:min(1,mx(0,t-m.t)*5);const rest=min(1,mx(0,(sit-.15)/.69));m.sit=rest*rest*(3-2*rest);m.two=lp(m.two??+(two&&sit<.5),+(two&&sit<.5),F)
   let P=at(.088,.016);const deep=(q.n||0)*.113;P=P.map((v,i)=>v+ri[i]*s*deep*H)
   if(m.two>.001){const e=col(M,k0+(B+1)*12,3),f=col(M,k0+(B+1)*12,1);P=P.map((v,i)=>lp(v,e[i]+f[i]*.35+ri[i]*s*.05*H-(i===1?.035*H:0),m.two))}
   swing(m,P,t,.34,4.2);// 앉으면 길을 막지 않게: 밥 먹을 때는 식탁 밑 발 옆, 쉴 때는 의자 앞면에 붙여 종아리 옆
   const eat=a.state==='eat'||a.state==='stand',gx=s*(eat?.20:.245)+(q.n||0)*s*.10,gz=eat?.42:.17,g=[a.rx+(ri[0]*gx+fo[0]*gz)*H,(q.floor||0)+(a.lift6||0)-it.min[1]*H,a.ry+(ri[2]*gx+fo[2]*gz)*H];if(m.sit>.001)P=P.map((v,i)=>lp(v,g[i],m.sit))
   const o=1-m.sit,nn=(q.n||0)*.30,lean=[(ri[0]*s*(.045+nn)+fo[0]*(q.n?.10:0))*o,(ri[2]*s*(.045+nn)+fo[2]*(q.n?.10:0))*o];let yaw=ra+PI/2*(s>0?1:-1)+(q.turn||0)
   if(q.fresh6){q.fresh6=false;const g=a.last8;if(g&&t-g.t<.7){q.f8={...g,t};q.station38=g.station;if(abs(atan2(sin(yaw-g.yaw),cos(yaw-g.yaw)))>PI/2){q.turn=(q.turn||0)+PI;yaw+=PI}}}
   if(q.f8){const g=q.f8,u=min(1,(t-g.t)/.72),e=u*u*(3-2*u);if(u>=1)q.f8=null;P=P.map((v,i)=>lp(g.P[i],v,e));yaw=g.yaw+atan2(sin(yaw-g.yaw),cos(yaw-g.yaw))*e} // 건네받은 자리에서 손에 걸린 자리로 이어짐
   if(m.pos36&&t>m.stamp36&&t-m.stamp36<.2){
    const D=hypot(...P.map((v,i)=>v-m.pos36[i])),u=min(1,(t-m.stamp36)*1.75/(D||1))
    P=P.map((v,i)=>lp(m.pos36[i],v,u))
   }
   P=globalThis.Audit38B?.handle(a,q,m,P,g,t,sit)||P
   m.pos36=P.slice();m.stamp36=t
   const floor38=(q.floor??api.ground??0)+(a.lift6||0)
   hang(n,P,yaw,{a:[m.a[0]*o,m.a[1]*o]},lean,H,[0,0,0],q.tint)
   const station=a.s?.counter?a.s:q.station38
   if(!support38(n,it,floor38,station)&&!q.f8)q.station38=null
   if(m.sit>.99)slots[n*16+7]=floor38-it.min[1]*H+.004
   return}
  if(q.how==='shoulder'){
   const joint=col(M,k0+12*(s>0?23:22),3),up=nrm(col(M,k0+12,1))
   const P=joint.map((v,i)=>v+H*(up[i]*.053-ri[i]*s*.022*W-fo[i]*.012))
   globalThis.Audit38B?.bench?.(a,q,P,H,it.min[1],t)
   swing(m,P,t,.4,6)
   const lean=[ri[0]*s*.14*W-fo[0]*.095,ri[2]*s*.14*W-fo[2]*.095]
   hang(n,P,ra+PI/2*(s>0?1:-1),{a:[m.a[0]*.26,m.a[1]*.26]},lean,H,(it.a.shoulder||[0,-.005,0]).slice(0,3),q.tint);return}
  if(q.how==='back'){const c=k0+12,O=col(M,c,3),X=nrm(col(M,c,0)),Y=nrm(col(M,c,1)),Z=nrm(col(M,c,2)),P=O.map((v,i)=>v+H*(Y[i]*.342-Z[i]*.081));globalThis.Audit38B?.bench?.(a,q,P,H,it.min[1],t);swing(m,P,t,.5,6)
   // 착석 중에는 등받이 뒤에 배낭을 끼우지 않고 몸 옆 바닥에 놓는다.
   const u=min(1,mx(0,((a.sit4||0)-.05)/.87)),tuck=u*u*(3-2*u)
   if(tuck>0){
    const r=ri,front=fo,sg=a.carry6?.some(v=>v.side===1&&v.how!=='back')?-1:1
    const local=[a.rx+(r[0]*sg*.332+front[0]*.137)*H,(api.ground||0)+(a.lift6||0)+(-it.min[1]+(it.a.back?.[1]??-.145))*H+.004,a.ry+(r[2]*sg*.332+front[2]*.137)*H]
    const side=min(1,tuck*2)
    for(let i=0;i<3;i++)P[i]=lp(P[i],local[i],i===1?tuck*tuck:side)
    if(tuck>=.999){write(n,r,[0,1,0],front,P,H,it.a.back||[0,-.145,.144],q.tint);return}
   }
   // 등에 붙어 있되 걸을 때 아래쪽이 조금 떴다 붙음
   const f=min(.05,mx(-.015,-(m.a[0]*fo[0]+m.a[1]*fo[2])*.35)),y=nrm(Y.map((v,i)=>v+Z[i]*f)),z=nrm(crs(X,y));write(n,X,y,z,P,H,it.a.back||[0,-.145,.144],q.tint);return}
  const table=a.state==='eat',G6=q.floor??api.ground??0
  // 밥 먹을 때: 외투는 의자 등받이에 걸치고, 컵은 식탁 위 쟁반 옆에 둠(팔에 걸친 채면 식탁을 뚫음)
  if(table&&q.how==='forearm'){write(n,fo.map(v=>-v),[0,1,0],ri,[a.rx-fo[0]*.235*H,G6+.90,a.ry-fo[2]*.235*H],H,[0,0,0],q.tint);return}
  if(table&&q.how==='cup'){write(n,ri,[0,1,0],fo,[a.rx+(ri[0]*s*.285+fo[0]*.43)*H,G6+.745-it.min[1]*H,a.ry+(ri[2]*s*.285+fo[2]*.43)*H],H,[0,0,0],q.tint);return}
  if(q.how==='forearm'){const c=k0+(B+1)*12,E=col(M,c,3),L=col(M,c,1),up6=mx(0,.55-hypot(L[0],L[2])/(hypot(L[0],L[1],L[2])||1))*2,z0=nrm([L[0]+fo[0]*up6*H,L[1]*.35*(1-min(1,up6)),L[2]+fo[2]*up6*H]),P=E.map((v,i)=>v+L[i]*.52+(i===1?.030*H:0));swing(m,P,t,.45,3)
   const side=nrm(crs([0,1,0],z0)),w=(m.a[0]*side[0]+m.a[1]*side[2])*.7,x=nrm(side.map((v,i)=>v*cos(w)+(i===1?sin(w):0)));write(n,x,crs(z0,x),z0,P,H,[0,0,0],q.tint);return}
  if(q.how==='cup'){const r=.038,P=at(.082,.006+r),y=nrm([D0[0]*-.04,1,D0[2]*-.04]),x=nrm(crs(y,[D0[0],0,D0[2]]));write(n,x,y,crs(x,y),P,H,[0,0,0],q.tint);return}
  if(q.how==='phone'){const hd=col(M,k0+24,3),up=col(M,k0+24,1),P=at(.098,.012),z=nrm(hd.map((v,i)=>v+up[i]*.09-P[i])),d=D0[0]*z[0]+D0[1]*z[1]+D0[2]*z[2],y=nrm(D0.map((v,i)=>v-z[i]*d));write(n,crs(y,z),y,z,P,H,[0,-.012,-.006],q.tint);return}
  if(q.how==='umbrella'){const P=at(.082,.02);swing(m,P,t,.3,4);hang(n,P,ra,m,[fo[0]*.32,fo[2]*.32],H,[0,0,0],q.tint)}
 }
 // 화면에 보이는 물건 크기(점)로만 단계를 고름. 오를 때·내릴 때 문턱이 달라 안 깜빡임
 const UP=[0,0],DOWN=[0,0],UPF=[0,0],DOWNF=[0,0]
 /* people = 이번에 그리는 사람(엔진이 관절을 푼 차례 그대로), matrices = 그 행렬. a.carry6 = carry6(a,…) 결과 */
 // free = 사람 몸에 안 붙은 것(moving.js): 자리 행렬 M 을 그대로 씀. 바퀴(wheel_*)는 roll 만큼 따로 돌림. px = 1 m 가 몇 점인가
 // 큰 물건 막기: 그리기 직전 줄(slots)에서 실제 크기를 재서, 그 종류의 본디 크기보다 1.35배 넘게 커졌거나(손에 든 단위 판은 0.6 m) 숫자가 깨졌으면 그 장은 안 그리고 이름을 남김(Big6.list)
 const UNIT=/^M0[5-9]_/
 function tooBig(n,q,it,held,a){const o=n*16,e=[0,1,2].map(c=>hypot(slots[o+c],slots[o+4+c],slots[o+8+c])),d=e.map((v,c)=>v*(it.max[c]-it.min[c]))
  const ok=UNIT.test(q.kind)?held?mx(...d)<=.6:!(q.kind==='M07_slab'&&min(...d)>.45)&&mx(...d)<4:mx(...e)<=1.35
  if(ok&&Number.isFinite(slots[o+3]+slots[o+7]+slots[o+11]))return false
  big6('손에 든 것/'+q.kind+'/'+(q.how||(q.free?'묶음':'놓임')),d,[slots[o+3],slots[o+7],slots[o+11]],a);return true}
 function loose(q,n,px){const it=IT[q.kind];if(!it)return 0;const M=q.M,o=n*16,big=px*it.h*(q.size?mx(...q.size):1);let l=q.lod??2;while(l>0&&big>=UPF[l-1])l--;while(l<2&&big<DOWNF[l])l++;q.lod=l
  slots.set(M,o);if(tooBig(n,q,it,false))return 0
  const c=q.tint;if(c){slots[o+12]=c[0];slots[o+13]=c[1];slots[o+14]=c[2];slots[o+15]=c[3]||.6}else slots[o+15]=0
  const f45=globalThis.Fine45?.level(D.err,px*(q.size?mx(...q.size):1))||0,v=it.l[f45].find(v=>v.variant===(q.variant||''))||it.l[f45][0];let used=1,tri=0
  for(const r of v.runs){let k=n;if(r[3]&&q.roll&&n+used<max){k=n+used++;const w=k*16,p=r[4],cs=cos(q.roll),sn=sin(q.roll);// 축(+x) 둘레로 돌림
    for(let i=0;i<3;i++){const a=M[i*4],b=M[i*4+1],d=M[i*4+2];slots[w+i*4]=a;slots[w+i*4+1]=b*cs+d*sn;slots[w+i*4+2]=d*cs-b*sn;slots[w+i*4+3]=M[i*4+3]+a*p[0]+b*p[1]+d*p[2]-(a*p[0]+(b*cs+d*sn)*p[1]+(d*cs-b*sn)*p[2])}slots[w+15]=0}
   const p=passes[r[2]];for(let c=0;c<r[6];c++)p.list.push(r[5]+c,k);tri+=r[1]}
  loose.tri=tri;return used}
 function update(people,matrices,t,{hide=2.2,free=null,px=60}={}){
  for(const p of passes)p.list.length=0;let n=0,tri=0;if(!ready){for(const p of passes)p.mesh.visible=false;return stats}
  for(let j=0;j<people.length&&n<max;j++){const a=people[j];let L=a.carry6||NONE7;if(a.draw?.phone)L=[...L,a.phone7||(a.phone7={kind:'A09_phone',how:'phone',side:1})];if(a.new6&&(a.give8?.t===t||a.target&&a.draw?.prop===2)){const g=a.sack6||(a.sack6={how:'give'});Object.assign(g,{kind:a.new6.kind,tint:a.new6.tint,H:a.new6.H});L=[...L,g];a.got6=null}
   else if(a.new6&&a.role==='guest'&&a.state==='act'&&a.last8&&t-a.last8.t<1.6)L=[...L,a.got6||(a.got6={...a.new6,fresh6:true})] // 건네받고 동작이 끝날 때까지도 손에 있음
   if(globalThis.Audit39?.claimItems)L=globalThis.Audit39.claimItems(a,L,j,matrices,ROW,t)
   if(!L.length)continue;const px=(a.screenHeight||100)/1.72
   for(const q of L){const it=IT[q.kind];if(!it||n>=max||q.off)continue;const see=px*it.h*a.stature;if(see<hide)continue
    let l=q.lod??2;while(l>0&&see>=UP[l-1])l--;while(l<2&&see<DOWN[l])l++;q.lod=l
    const f45=globalThis.Fine45?.level(D.err,px*(q.how==='give'&&q.H||a.stature))||0/* 화면에 비친 오차가 반 점(기기 점)보다 작은 벌만 고름(index.html Fine45) */;slots.fill(0,n*16,n*16+16);place(n,q,a,matrices,j,t);if(tooBig(n,q,it,true,a)){q.slot=null;continue}if(q.tint&&!q.tint[3])slots[n*16+15]=it.lum||.6/* 물건 원래 밝기: 0 이면 색 바꾸기가 꺼져 가방이 모두 한 색이었음 */;const v=it.l[f45].find(v=>v.variant===(q.variant||''))||it.l[f45][0];for(const r of v.runs){const p=passes[r[2]];for(let c=0;c<r[6];c++)p.list.push(r[5]+c,n);tri+=r[1]}
    q.slot=n;n++}}
  stats.free=0;if(free)for(const q of free){if(n>=max)break;const k=loose(q,n,px);if(k){n+=k;tri+=loose.tri;stats.free++}}
  if(n){if(typeof rows31==='function')rows31(slotT,n);else slotT.needsUpdate=true}let calls=0;for(const p of passes)if(commit(p))calls++;stats.props=n;stats.calls=calls;stats.triangles=tri;return stats}
 loaded.then(()=>{const r=(D.items.M07_slab?.l||[]).flat().flatMap(v=>v.runs);if(r.length&&r[0][6])uni.slab.value.set(min(...r.map(v=>v[5])),mx(...r.map(v=>v[5]+v[6]-1)))})
 Object.assign(api,{show48:n=>{if(typeof rows31==='function')rows31(slotT,n);else slotT.needsUpdate=true},mesh:group,update,loaded,stats,items:IT,passes,slots,uniforms:uni,shaders:[VS,FS],dispose(){for(const p of passes){p.g.dispose();p.mesh.material.dispose()}slotT.dispose();uni.stock.value?.dispose();uni.map.value?.dispose()}})
 return api
}
// ───── 누가 무엇을 드나 ─────
const LIN7=h=>[h>>16&255,h>>8&255,h&255].map(v=>(v/255)**2.2)
// 매장 층마다 받는 봉투 비율. 식품관 = 식품 봉투·장바구니·케이크·와인
const BAGS7={B1:[['A03_grocery',.46],['A04_fold_tote',.30],['A05_cake',.14],['A06_wine',.10]],'1F':[['A02_paper_small',.58],['A01_paper_large',.42]],'10F':[['A02_paper_small',.62],['A01_paper_large',.30],['A04_fold_tote',.08]],shop:[['A01_paper_large',.60],['A02_paper_small',.40]]}
const COAT7=[0x23242a,0x2d3648,0x8d7c68,0x5d5e63,0xb39f86,0x3b322c],PURSE7=[0x232326,0x3b2a22,0x7d5a3d,0xb9a78e,0x6d2432,0x4a4d55],PACK7=[0x212225,0x2b3750,0x4c5058,0x5a4a3b,0x39463c]
/* a = 사람, floor = 'B1'·'1F'…, minutes = 백화점에 머문 시간(분). 같은 사람·같은 입장이면 늘 같은 답.
   bag:true = 방금 계산을 마침(짐이 꼭 있음). female 은 몸 모형(a.face6 → bodies[])으로 엔진이 넘겨줌. 앞 층에서 산 것도 들고 다니므로 산 층은 섞음 */
// 이번에 산 봉투 하나: 가게마다 봉투 색이 하나로 정해져 있음. 든 손은 짐이 적은 쪽
const SACK7=[0xf1ece2,0x26272b,0x6e1f2c,0x25375a,0xb38d55,0xdcb9b6,0x31503f,0x8f949b,0xe0cfae,0x56426a,0xc8643c,0x7fa3b5]
const sackOf=id=>{let h=7;for(const c of String(id))h=h*31+c.charCodeAt(0)>>>0;return [...LIN7(SACK7[h%SACK7.length]),0]}
function newBag6(a,floor,ground){
 const s=a.s,u=k=>sense6(a,Math.round((a.seed||0)*1000)+(a.buys6=(a.buys6||0)+1),760+k),took=s?.takeout,L=a.carry6||[]
 const load=d=>bags6(a,d)+(L.some(q=>q.strap&&q.side===d)?.5:0)/* 가방끈 잡은 손은 놓고 받을 수 있음(가방은 어깨에 그대로) */,sides=[-1,1].filter(d=>!full6(a,d)),side=sides.sort((p,q)=>load(p)-load(q))[0]??(full6(a,1)?-1:1),n=Math.min(3,bags6(a,side))
 if(took)return {kind:u(1)<.5?'A08_iced':'A07_coffee',how:'cup',side}
 const title=s?.title||'',kind=floor==='B1'?(/CRÉMOLLE|밀결|보드레/.test(title)?'A05_cake':/CAVELIAN/.test(title)?'A06_wine':'A03_grocery'):u(1)<.55?'A01_paper_large':'A02_paper_small'
 return {kind,how:'hand',side,floor:ground,turn:(u(2)-.5)*.3,n:n||undefined,tint:/^A0[12]/.test(kind)?sackOf(floor+(s?.room??s?.id)):undefined}
}
function carry6(a,{floor='1F',minutes=null,female=a.stature<.99,rain=0,ground=0,bag=false}={}){
 if(bag==='next'){const q=newBag6(a,floor,ground);return globalThis.Audit36?.slot?.(a,q)||q} // 건네받을 봉투(직원 손에 있을 때부터 이 봉투를 그림)
 if(bag&&!a.carry6)a.carry6=carry6(a,{floor,minutes:minutes??0,female,rain,ground}) // 짐이 아직 없는 사람(주차장으로 돌아온 손님)은 메는 가방·외투부터 정함
 if(bag){const q=a.new6||newBag6(a,floor,ground);globalThis.Audit36?.slot?.(a,q);a.new6=null;return (a.carry6||[]).concat({...q,fresh6:true})} // 산 만큼 늘어남. 들고 있던 것은 그대로
 const u=k=>sense6(a,Math.round((a.seed||0)*1000),700+k),out=[],pickOf=(L,r)=>{for(const [k,w] of L)if((r-=w)<=0)return k;return L[0][0]}
 const tone=(L,k,id)=>{const c=LIN7(L[Math.floor(u(k)*L.length)]);return [...c,id]}
 if(a.role!=='guest')return out
 const min=minutes??u(1)*150,kid=a.stature<.8
 if(kid)return out
 const student=u(2)<(female?.13:.24)&&(a.look?.[6]===0),free={1:true,'-1':true} // 1 왼손, -1 오른손
 if(student)out.push({kind:'A12_backpack',how:'back',side:0,tint:tone(PACK7,3,0)})
 else if(female&&u(4)<.6/(1-.13))out.push({kind:'A11_shoulder',how:'shoulder',side:1,tint:tone(PURSE7,5,0),strap:u(6)<.4})
 // 짐: 30분 넘은 손님 65%, 그 전에는 9%(빈 장바구니를 가져온 식품관 손님은 22%)
 if(u(7)<(min>=30?.65:floor==='B1'?.22:.09)){
  const from=u(8)<.62?floor:['B1','1F','shop'][Math.floor(u(9)*3)],L=BAGS7[from]||BAGS7.shop,k=min<30&&floor==='B1'?'A04_fold_tote':pickOf(L,u(10))
  out.push({kind:k,how:'hand',side:-1,floor:ground,turn:(u(11)-.5)*.3,tint:/^A0[12]/.test(k)?sackOf(u(18)):undefined});free[-1]=false
  if(min>=90&&u(12)<.34)out.push({kind:u(13)<.6?'A02_paper_small':pickOf(BAGS7[floor]||BAGS7.shop,u(14)),how:'hand',side:u(15)<.5&&!out.some(q=>q.strap)?1:-1,floor:ground,turn:.12,n:1,tint:sackOf(u(19))})
  if(out.some(q=>q.how==='hand'&&q.side===1))free[1]=false
 }
 if(out.some(q=>q.strap))free[1]=false
 // 커피 12%·외투 10%: 빈손이 있는 사람에게만 가므로, 두 손이 찬 몫만큼 확률을 올려 전체 비율을 맞춤
 const hand=free[1]?1:free[-1]?-1:0
 if(hand){const r=u(16);if(r<.128)out.push({kind:u(17)<.45?'A08_iced':'A07_coffee',how:'cup',side:hand});else if(r<.248)out.push({kind:'A13_overcoat',how:'forearm',side:hand,tint:tone(COAT7,18,0)});else if(rain&&r<.248+.5*rain)out.push({kind:'A10_umbrella',how:'umbrella',side:hand})}
 return out
}
// 카드·봉투를 주고받는 손: 외투나 컵을 안 든 손. 두 손이 다 찼으면 봉투 든 손(봉투는 팔꿈치 안쪽으로 밀림). -1 오른손, 1 왼손, 0 = 두 손으로 받음(쟁반)
const full6=(a,s)=>!!a.carry6?.some(q=>!q.off&&q.side===s&&(q.how==='cup'||q.how==='forearm'||q.how==='umbrella')),bags6=(a,s)=>(a.carry6||[]).filter(q=>q.how==='hand'&&q.side===s).length
function xside6(a){
 if(!a.target||a.role!=='guest'||a.pose===14||a.state==='pickup'&&!a.cup6){a.xk6=null;return a.xs6=0}
 if(a.xk6!==a.since){const w=a.state==='pay'?1:-1,free=s=>!full6(a,s)&&!bags6(a,s);a.xk6=a.since;a.xs6=a.state!=='pay'&&a.new6?a.new6.side/* 받을 것이 갈 손 */:free(w)?w:free(-w)?-w:full6(a,w)?-w:w}
 return a.xs6
}
/* 든 것 때문에 팔이 있어야 할 자리(사람 기준, 키 배율로 나눈 값). a.hold6 = [오른손, 왼손], rig.js 가 그대로 씀.
   busy = 밥 먹기·주고받기·쟁반·전화·물건 만지기처럼 손을 쓰는 중(그 손은 0 으로 풀림). busy 는 참/거짓 또는 [오른손, 왼손] */
function hold6(a,t,busy=false){
 const L=a.carry6;if(!L?.length)return a.hold6=null
 const out=a.hold6||(a.hold6=[null,null]),w=Math.sin((a.phase||0)*2*Math.PI)*(a.walk||0),W=a.build||1
 for(let m=0;m<2;m++){const s=m?1:-1,mine=L.filter(q=>q.side===s),q=mine.find(q=>q.how==='cup'||q.how==='forearm')||mine.find(q=>q.how==='hand')||mine.find(q=>q.strap);if(!q){out[m]=null;continue}
  const h=out[m]?.q===q?out[m]:out[m]={q,k:0,t},b=Array.isArray(busy)?busy[m]:busy,want=b||a.draw?.sit>.4&&q.how!=='cup'?0:1,f=Math.min(1,Math.max(0,t-h.t)*4);h.t=t;h.k+=(want-h.k)*f;if(h.k<.004)h.k=0
  const deep={M01_basket:.145,A01_paper_large:.028,A03_grocery:.078,A05_cake:.092,A04_fold_tote:.062}[q.kind]||.015
  const [p,d]=q.how==='cup'?[[s*.165,1.085+.008*w,.375+.012*w],[-s*.24,.10,.96]]:q.how==='forearm'?[[s*.045,1.035+.006*w,.345],[-s*.62,.03,.78]]:q.how==='hand'?[[s*(.205*W+.035+deep),.652+.004*w,.035-s*.055*w],[-s*.03,-.995,.10]]:[[s*.150,1.262,.135],[-s*.16,.80,-.10]]
  const l=Math.hypot(...d);h.dir=d.map(v=>v/l);h.tip=p;h.wrist=p.map((v,i)=>v-h.dir[i]*.137)}
 return out}
if(typeof module!=='undefined')module.exports={createProps6,carry6,hold6,xside6}
