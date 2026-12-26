// 마트 식품 설비 그리기(지하 1층 배경에 섞여 그려짐). 자료 DATA 는 tools/market_food_pack.cjs 가 앞에 붙임.
// MarketFood26.create(T, scene, objs) → {render(vp,점수), units, hide/show(칸), door(번호,문,연 정도)…}. 단계는 화면에 보이는 크기로만.
const {sin,cos,min,max,ceil,floor,abs,hypot,atan2}=Math,CH=32,WD=24,V3=CH*3
function create(T,scene,objs,{ground=.022,redraw=()=>{}}={}){
 const D=DATA,items=D.items,MAX=4096,uni={stock:{value:null},slot:{value:null},range:{value:D.range},a0:{value:null},a1:{value:null}},slots=new Float32Array(MAX*16),slotT=new T.DataTexture(slots,4,MAX,T.RGBAFormat,T.FloatType);slotT.magFilter=slotT.minFilter=T.NearestFilter;slotT.generateMipmaps=false;uni.slot.value=slotT
 const VS=`
precision highp float;precision highp int;precision highp usampler2D;
uniform highp usampler2D stock;uniform highp sampler2D slot;uniform float range;attribute vec2 aI;varying vec3 vC,vN,vL;varying vec2 vT;varying float vM;
int s16(uint v){return int(v<<16u)>>16;}
void main(){
 int c=int(aI.x+.5),r=int(aI.y+.5),v=int(position.x+.5);uvec4 t=texelFetch(stock,ivec2((c%${WD})*${V3}+v,c/${WD}),0);
 vec4 a=texelFetch(slot,ivec2(0,r),0),b=texelFetch(slot,ivec2(1,r),0),d=texelFetch(slot,ivec2(2,r),0);
 vec4 p=vec4(vec3(float(s16(t.x&65535u)),float(s16(t.x>>16u)),float(s16(t.y&65535u)))/32767.*range,1.);
 vT=vec2(float(t.y>>16u),float(t.z&65535u))/65535.;vC=pow(vec3(float(t.z>>16u&255u),float(t.z>>24u),float(t.w&255u))/255.,vec3(2.2));
 vec2 e=vec2(float(t.w>>8u&255u),float(t.w>>16u&255u))/255.*2.-1.;vM=float(t.w>>24u);
 vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float q=max(-n.z,0.);n.x+=n.x>=0.?-q:q;n.y+=n.y>=0.?-q:q;vL=normalize(n);
 vN=normalize(vec3(dot(a.xyz,n),dot(b.xyz,n),dot(d.xyz,n)));gl_Position=projectionMatrix*modelViewMatrix*vec4(dot(a,p),dot(b,p),dot(d,p),1.);
}`,FS=`
precision highp float;uniform sampler2D a0,a1;varying vec3 vC,vN,vL;varying vec2 vT;varying float vM;
void main(){
 int m=int(vM+.5);bool clear=m>=128;int k=clear?0:m&7,g=clear?m&3:m>>3&3;float o=clear?float(m>>2&31)/31.:1.;
 vec4 x=texture2D(a0,vT),y=texture2D(a1,vT);vec3 c=vC;if(g==1){c*=pow(x.rgb,vec3(2.2));}else if(g==2)c*=pow(y.rgb,vec3(2.2));
 // 면마다의 밝기는 지하 1층 집기와 같은 값(윗면 1.03, 앞 .92, 옆 .8~.9, 밑 .67)
 vec3 N=normalize(vN),L=normalize(vL),s=L*L;float f=s.y*(L.y>0.?1.035:.67)+s.z*(L.z>0.?.93:.84)+s.x*(L.x>0.?.80:.89);if(k==4)f=1.08;
 vec3 h=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])+vec3(-.46,.76,.48));float sp=pow(max(0.,dot(N,h)),k==3||clear?38.:18.)*(k==3?.22:k==2?.13:clear?.3:k==1?.05:.02);
 c=pow(max(c,vec3(0.)),vec3(1./2.2))*f;c=pow(c,vec3(2.2))+sp;if(clear)o=min(1.,o+sp*.6);
 gl_FragColor=vec4(min(c,vec3(1.)),o);
 #include <encodings_fragment>
}`
 const group=new T.Group();group.name='B1 · 식품 설비';scene.add(group)
 const passes=[0,1].map(k=>{const g=new T.InstancedBufferGeometry(),p=new Float32Array(V3*3);for(let i=0;i<V3;i++)p[i*3]=i;g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.ShaderMaterial({uniforms:uni,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,transparent:!!k,depthWrite:!k});m.forceSinglePass=true
  const mesh=new T.Mesh(g,m);mesh.name='B1 · 식품 설비 '+(k?'유리':'몸·상품');mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=k?21:0;group.add(mesh);return {g,mesh,list:[],cap:0,a:null}})
 let ready=false,last=null,n=0,tri=0;const stats={props:0,calls:0,triangles:0}
 // ── 설비마다: 자리·상품 칸·문
 const units=new Map(),yes=objs.filter(v=>v.food26&&D.units[v.food26]);yes.forEach((v,i)=>{const U=D.units[v.food26],[x,y,fx,fy]=v.basis,a=atan2(fx,-fy),q={id:v.id,kind:v.food26,U,v,x,z:-y,a,c:cos(a),s:sin(a),off:new Uint8Array(U.slots.length),front:Uint8Array.from(U.slots,s=>s[10]),doors:U.doors.map(d=>({...d,open:0})),turn:i,r:hypot(U.w,U.h,U.d)/2,lod:1};units.set(v.id,q)})
 const world=(q,p)=>[q.x+q.c*p[0]+q.s*p[2],ground+p[1],q.z-q.s*p[0]+q.c*p[2]]
 const nameOf=(q,i)=>{const s=q.U.slots[i];return 'p_'+s[5]+'_'+(s[6]+q.turn)%3}
 // 앞이 비면 뒤가 드러남
 function reveal(q){const S=q.U.slots,top=/chest|butcher|seaIce|flowers/.test(q.kind);for(let i=0;i<S.length;i++){if(q.off[i]){q.front[i]=0;continue}const s=S[i];q.front[i]=+!S.some((o,k)=>k!==i&&!q.off[k]&&abs(o[0]-s[0])<(o[7]+s[7])*.27&&(!top?abs(o[1]-s[1])<max(o[8],s[8])*.5&&o[2]>s[2]+.01:abs(o[2]-s[2])<max(o[9],s[9])*.4&&o[1]>s[1]+.01))}}
 function put(kind,l,M){if(n>=MAX)return;slots.set(M,n*16);for(const r of items[kind].l[l]){const p=passes[r[2]].list;for(let c=0;c<r[4];c++)p.push(r[3]+c,n);tri+=r[1]}n++}
 const mat=(q,p,yaw=0,pitch=0,o=new Float32Array(12))=>{const [x,y,z]=world(q,p),a=q.a+yaw,c=cos(a),s=sin(a),k=cos(pitch),t=sin(pitch);o[0]=c;o[1]=s*t;o[2]=s*k;o[3]=x;o[4]=0;o[5]=k;o[6]=-t;o[7]=y;o[8]=-s;o[9]=c*t;o[10]=c*k;o[11]=z;return o}
 // 문짝 자리: 여닫이는 경첩에서 1.6 라디안까지(doors.js 와 같은 각), 미닫이는 정해진 거리
 const leaf=(q,d,o)=>{const lim=d.range[0]||d.range[1],hinge=d.type==='hinge';return mat(q,hinge?d.pivot:d.pivot.map((v,i)=>v+d.axis[i]*d.open*lim),hinge?d.open*1.6*Math.sign(lim):0,0,o)}
 // 칸의 상품 자리. 누인 것(pitch)은 물건 가운데를 축으로 돌아감 — 모형 원점은 밑면 가운데
 const lie=(yaw,pitch,h,o=[0,0,0])=>{const y=h/2*cos(pitch),z=h/2*sin(pitch);o[0]=z*sin(yaw);o[1]=y;o[2]=z*cos(yaw);return o}
 const seat=(q,i,o)=>{const s=q.U.slots[i];if(!s[4])return mat(q,s,s[3],0,o);const v=lie(s[3],s[4],s[9]);return mat(q,[s[0]-v[0],s[1]+s[8]/2-v[1],s[2]-v[2]],s[3],s[4],o)}
 const NEAR=[78,66],BODY=[46,40] // 1 m 가 화면 몇 점이면 가까운 모양인가(오를 때·내릴 때)
 let fine=0,body=0
 function fill(e,px){if(!ready)return;last=[e,px];n=tri=0;for(const p of passes)p.list.length=0;fine=+(px>=NEAR[fine]);body=+(px>=BODY[body])
  const bx=hypot(e[0],e[4],e[8]),by=hypot(e[1],e[5],e[9]);for(const q of units.values()){const X=q.x+260,Y=ground+q.U.h/2,Z=q.z+18,W=e[3]*X+e[7]*Y+e[11]*Z+e[15];if(W<=0||abs(e[0]*X+e[4]*Y+e[8]*Z+e[12])>W+q.r*bx||abs(e[1]*X+e[5]*Y+e[9]*Z+e[13])>W+q.r*by)continue
   const l=body?0:1;put('u_'+q.kind,l,mat(q,[0,0,0]))
   for(const d of q.doors)if(!d.off)put(d.item,l,leaf(q,d))
   for(let i=0;i<q.front.length;i++)if(q.front[i])put(nameOf(q,i),fine?0:1,seat(q,i))}
  if(n)slotT.needsUpdate=true;let calls=0;for(const p of passes){const c=p.list.length/2;p.mesh.visible=c>0;if(!c)continue;if(c>p.cap){p.cap=ceil(c*1.3)+64;p.g.dispose();p.a=new T.InstancedBufferAttribute(new Float32Array(p.cap*2),2);p.a.setUsage(T.DynamicDrawUsage);p.g.setAttribute('aI',p.a)}p.a.array.set(p.list);p.a.updateRange.count=c*2;p.a.needsUpdate=true;p.g.instanceCount=c;calls++}
  stats.props=n;stats.calls=calls;stats.triangles=tri}
 function unpack(u){const nv=D.nv,ni=D.ni,V=[];let o=0;for(let c=0;c<11;c++){const w=c<5,lo=u.subarray(o,o+nv);o+=nv;const hi=w?u.subarray(o,o+nv):null;if(w)o+=nv;const R=new Uint16Array(nv);let p=0;for(let i=0;i<nv;i++){p=p+(lo[i]|(w?hi[i]<<8:0))&(w?65535:255);R[i]=p}V.push(R)}
  const I=new Uint32Array(ni);let p=0;for(let i=0;i<ni;i++){const z=u[o+i]|u[o+i+ni]<<8|u[o+i+2*ni]<<16;p+=(z>>>1)^-(z&1);I[i]=p}
  let chunks=0;for(const k in items)for(const l of items[k].l)for(const r of l){r[3]=chunks;r[4]=ceil(r[1]/CH);chunks+=r[4]}
  const W=WD*V3,H=ceil(chunks/WD),B=new Uint32Array(W*H*4);for(const k in items)for(const l of items[k].l)for(const r of l)for(let t=0;t<r[1]*3;t++){const i=I[r[0]*3+t],c=r[3]+floor(t/V3),at=(floor(c/WD)*W+(c%WD)*V3+t%V3)*4;B[at]=(V[0][i]|V[1][i]<<16)>>>0;B[at+1]=(V[2][i]|V[3][i]<<16)>>>0;B[at+2]=(V[4][i]|V[5][i]<<16|V[6][i]<<24)>>>0;B[at+3]=(V[7][i]|V[8][i]<<8|V[9][i]<<16|V[10][i]<<24)>>>0}
  const t=new T.DataTexture(B,W,H,T.RGBAIntegerFormat,T.UnsignedIntType);t.internalFormat='RGBA32UI';t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;uni.stock.value=t}
 const loaded=(async()=>{if(typeof Image!=='undefined'&&typeof atob!=='undefined'&&!D.raw)await Promise.all(D.atlas.map(async(s,i)=>{const im=new Image();im.src=s;await im.decode();const t=new T.Texture(im);t.anisotropy=4;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;uni['a'+i].value=t}))
  unpack(D.raw||new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(D.bin),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()));ready=true;if(last)fill(...last);redraw()})()
 const again=()=>{if(last)fill(...last)}
 // 사람 장면에 얹는 묶음(손에 든 상품·담긴 상품·포장): 모양 표와 그림은 배경 것을 같이 씀. draw([[모양 이름, 3×4 행렬], …], 점수) — 없으면 그리기 0회
 function layer(to,max=160){const d=new Float32Array(max*16),t=new T.DataTexture(d,4,max,T.RGBAFormat,T.FloatType);t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;const u={...uni,slot:{value:t}},P=[0,1].map(k=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',passes[0].g.attributes.position.clone());const m=new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,transparent:!!k,depthWrite:!k}),mesh=new T.Mesh(g,m);mesh.name='식품 '+(k?'비침':'상품');mesh.frustumCulled=false;mesh.visible=false;to.add(mesh);return {g,mesh,cap:0,a:null}})
  return {stats:{calls:0,triangles:0,props:0},draw(L,px){const S=this.stats;S.calls=S.triangles=S.props=0;const I=[[],[]];if(ready)for(const [k,M] of L){if(S.props>=max||!items[k])continue;d.set(M,S.props*16);for(const r of items[k].l[px>=66?0:1]){for(let c=0;c<r[4];c++)I[r[2]].push(r[3]+c,S.props);S.triangles+=r[1]}S.props++}
    if(S.props)t.needsUpdate=true;P.forEach((p,k)=>{const c=I[k].length/2;p.mesh.visible=c>0;if(!c)return;if(c>p.cap){p.cap=ceil(c*1.3)+32;p.g.dispose();p.a=new T.InstancedBufferAttribute(new Float32Array(p.cap*2),2);p.a.setUsage(T.DynamicDrawUsage);p.g.setAttribute('aI',p.a)}p.a.array.set(I[k]);p.a.updateRange.count=c*2;p.a.needsUpdate=true;p.g.instanceCount=c;S.calls++})},
   dispose(){for(const p of P){to.remove(p.mesh);p.g.dispose();p.mesh.material.dispose()}t.dispose()}}}
 return {group,units,items,stats,loaded,data:D,passes,uniforms:uni,shaders:[VS,FS],get ready(){return ready},
  // vp = 카메라 곱(원소 16), px = 1 m 가 화면 몇 점(가로)
  render:(vp,px)=>fill(vp.elements||vp,px),
  // 칸 하나를 비우고 채움(손님이 집음·직원이 채움). i = 칸 번호
  hide(id,i){const q=units.get(id);if(!q||q.off[i])return false;q.off[i]=1;reveal(q);again();return true},
  show(id,i){const q=units.get(id);if(!q||!q.off[i])return false;q.off[i]=0;reveal(q);again();return true},
  door(id,name,open){const q=units.get(id),d=q?.doors.find(d=>d.name===name);if(!d||abs(d.open-open)<1e-4)return false;d.open=open;again();return true},
  // 움직이는 동안은 배경에서 빼고 사람 장면이 그 문짝을 그림(배경을 매번 다시 그리지 않게)
  lift(id,name,off){const d=units.get(id)?.doors.find(d=>d.name===name);if(!d||!!d.off===off)return false;d.off=off;again();return true},
  leaf(id,name){const q=units.get(id),d=q.doors.find(d=>d.name===name),M=leaf(q,d);M[3]+=260;M[11]+=18;return [d.item,M]},
  world,nameOf,layer,dispose(){scene.remove(group);for(const p of passes){p.g.dispose();p.mesh.material.dispose()}slotT.dispose();for(const u of Object.values(uni))u.value?.dispose?.()}}
}
globalThis.MarketFood26={create,data:DATA}
