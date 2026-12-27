// 푸드홀에서 움직이는 것(쟁반·그릇·물컵·숟가락·의자·진동벨) 그리기. 자료: tools/food_pack.cjs 가 만든 FOODS6_DATA.
// props6 와 같은 방법: 세모 32개 조각을 표 하나에 두고 찍음 → 불투명 1번 + 비치는 것 1번. 단계는 화면에 보이는 크기로만 고름(의자·쟁반 모두 같은 잣대).
// 먹으면 줄어드는 모습은 모양을 바꾸지 않고 점마다 적힌 차례표와 '남은 양' 하나로 셰이더가 정함.
function createFoods6(T,D,{max=1400,linear=false}={}){
 const chair38=new URLSearchParams(globalThis.location?.search||'').get('chair38')!=='0'
 const contact38=chair38?'#define CONTACT38 1':''
 const CH=32,WD=20,V3=CH*3,{min,max:mx,ceil,floor}=Math,items=D.items,uni={stock:{value:null},slot:{value:null},range:{value:D.range},bowl:{value:new T.Vector3(...D.bowl)},map:{value:null}}
 const slots=new Float32Array(max*16),slotT=new T.DataTexture(slots,4,max,T.RGBAFormat,T.FloatType);slotT.magFilter=slotT.minFilter=T.NearestFilter;slotT.generateMipmaps=false;uni.slot.value=slotT
 const VS=`
precision highp float;precision highp int;precision highp usampler2D;
uniform highp usampler2D stock;uniform highp sampler2D slot;uniform float range;uniform vec3 bowl;
attribute vec2 aI;varying vec3 vC,vN;varying vec2 vT;varying float vM;varying float vA;
int s16(uint v){return int(v<<16u)>>16;}
void main(){
 int c=int(aI.x+.5),r=int(aI.y+.5),v=int(position.x+.5);
 uvec4 t=texelFetch(stock,ivec2((c%${WD})*${V3}+v,c/${WD}),0);
 vec4 a=texelFetch(slot,ivec2(0,r),0),b=texelFetch(slot,ivec2(1,r),0),d=texelFetch(slot,ivec2(2,r),0),k=texelFetch(slot,ivec2(3,r),0);
 vec4 p=vec4(vec3(float(s16(t.x&65535u)),float(s16(t.x>>16u)),float(s16(t.y&65535u)))/32767.*range,1.);
 vT=vec2(float(t.y>>16u),float(t.z&65535u))/65535.;vC=pow(vec3(float(t.z>>16u&255u),float(t.z>>24u),float(t.w&255u))/255.,vec3(2.2));
 vec2 e=vec2(float(t.w>>8u&255u),float(t.w>>16u&255u))/255.*2.-1.;int m=int(t.w>>24u);vM=float(m);vA=k.x;bool gone=false;
 if(m>=192){p.y*=k.w;p.xz*=mix(.88,1.,k.w);gone=k.w<.03;vM=float(m-64);} // 컵의 물: k.w = 남은 물
 else if(m>=8&&m<128){int q=m/8;vM=float(m-q*8);              // k = 남은 양, 그릇 깊이, 바닥 폭, 다 먹었나
  if(q==15)gone=k.w<.5;else if(q==14)gone=k.w>.5||k.x<.03;else if(q>=12)gone=k.x<(q==12?.35:.7);
  else{if(q>1)gone=k.x<=float(q-2)*.092+.05;float u=max(k.x,.10);p.xz=bowl.xz+(p.xz-bowl.xz)*mix(k.z,1.,u);p.y-=k.y*(1.-u);if(q==1&&k.x<=0.)gone=true;}}
 if(m==154)vC=vec3(.512,.691,.734);
 if(m==218)vC=vec3(.312,.527,.645);
 if(m==5)vC*=k.xyz; // 색 바꾸는 물건(가방·진동벨 불빛)
 vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float q=max(-n.z,0.);n.x+=n.x>=0.?-q:q;n.y+=n.y>=0.?-q:q;
 vN=normalize(vec3(dot(a.xyz,n),dot(b.xyz,n),dot(d.xyz,n)));
 gl_Position=gone?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(dot(a,p),dot(b,p),dot(d,p),1.);
 ${contact38}
 #ifdef CONTACT38
 if(m==6)gl_Position.z-=.000002*gl_Position.w;
 #endif
}`,OUT=linear?'c':'mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c))',FS=`
precision highp float;uniform sampler2D map;varying vec3 vC,vN;varying vec2 vT;varying float vM;varying float vA;
void main(){
 vec3 N=vN*inversesqrt(max(1.e-7,dot(vN,vN)));if(!gl_FrontFacing)N=-N;vec3 c=vC;float o=1.;vec3 pic=pow(texture2D(map,vT).rgb,vec3(2.2));if(vM<4.5&&vT.x<.985)c*=pic;vec3 base=c;
 if(vM>6.5&&vM<7.5){}                                  // 의자: 층 그림과 같은 밝기가 이미 들어 있음
 ${contact38}
 #ifdef CONTACT38
 else if(vM>5.5&&vM<6.5){
  // A radial contact has no bright diagonal, regardless of the winding of the two faces.
  float r=length((vT-.49949)*2.002);
  o=.32*(1.-smoothstep(.38,.92,r))*clamp(vA,0.,1.);
  if(o<.002)discard;
  c=vec3(.024,.018,.013);
 }
 #else
 else if(vM>5.5&&vM<6.5){vec2 b=abs(vT-.5)*2.;o=.35*(1.-smoothstep(.55,1.,max(b.x,b.y)))*(1.-.37*length(b))*vA;}
 #endif // 바닥 그늘
 else{
  vec3 li=mix(vec3(.5648,.5040,.4185),vec3(.66,.6252,.5970),.5+.5*N.y)+vec3(.6,.5684,.5270)*max(0.,dot(N,vec3(-.4649,.7597,.4847)))+vec3(.2168,.2168,.24)*max(0.,dot(N,vec3(.7120,.4691,.5251)))+vec3(.5,.4110,.3430)*max(0.,dot(N,vec3(.3821,.7393,-.5545)));
  bool clear=vM>127.5;float s=clear?.22:vM<.5?0.:vM<1.5?.03:vM<2.5?.07:vM<3.5?.14:vM<4.5?.3:.04;
  vec3 h=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])+vec3(-.4649,.7597,.4847));
  c=base*li+(vM>3.5&&vM<4.5?vC*2.+.1:vec3(1.))*s*pow(max(0.,dot(N,h)),vM>1.5?40.:14.);if(clear){
   if(abs(vM-154.)<.51)c=mix(base,c,.13);
   o=clamp((vM-128.)/63.+.10,0.,1.);
  }
 }
 gl_FragColor=vec4(${OUT},o);
}`
 const group=new T.Group();group.name='AN’S • 푸드홀'
 const passes=[0,1].map(k=>{const g=new T.InstancedBufferGeometry(),p=new Float32Array(V3*3);for(let i=0;i<V3;i++)p[i*3]=i;g.setAttribute('position',new T.BufferAttribute(p,3))
  const m=new T.ShaderMaterial({uniforms:uni,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,toneMapped:false,transparent:!!k,depthWrite:!k});m.forceSinglePass=true
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=k?-1:-2;group.add(mesh);return {g,mesh,a:null,list:[],cap:0}})
 function commit(p){const n=p.list.length/2;p.mesh.visible=n>0;if(!n)return 0
  if(n>p.cap){p.cap=ceil(n*1.4)+64;p.g.dispose();p.a=new T.InstancedBufferAttribute(new Float32Array(p.cap*2),2);p.a.setUsage(T.DynamicDrawUsage);p.g.setAttribute('aI',p.a)}
  p.a.array.set(p.list);p.a.updateRange.count=n*2;p.a.needsUpdate=true;p.g.instanceCount=n;return 1}
 let ready=false
 function fill(u){const nv=D.nv,ni=D.ni,V=[];let o=0
  for(let c=0;c<11;c++){const w=c<5,lo=u.subarray(o,o+nv);o+=nv;const hi=w?u.subarray(o,o+nv):null;if(w)o+=nv;const R=new Uint16Array(nv);let p=0;for(let i=0;i<nv;i++){p=p+(lo[i]|(w?hi[i]<<8:0))&(w?65535:255);R[i]=p}V.push(R)}
  const I=new Uint32Array(ni);let p=0;for(let i=0;i<ni;i++){const z=u[o+i]|u[o+i+ni]<<8|u[o+i+2*ni]<<16;p+=(z>>>1)^-(z&1);I[i]=p}
  // The four legs ended at 374 mm (381 on the third mesh), below the 382 mm base.
  // Move their top ring only, in the per-load decoded copy. Never mutate packed data.
  if(chair38)for(const level of items.chair?.l||[])for(const [a,n,pass] of level)if(pass===0){
   for(let j=a*3;j<(a+n)*3;j++){
    const i=I[j],y=V[1][i]*D.range/32767
    if(V[10][i]===7&&V[5][i]<65&&(Math.abs(y-.374)<.0003||Math.abs(y-.381)<.0003))
     V[1][i]=Math.round(.384*32767/D.range)
   }
  }
  let chunks=0;const had={};for(const k in items)for(const l of items[k].l)for(const r of l){const id=r[0]+'/'+r[1];r[4]=ceil(r[1]/CH);if(id in had){r[3]=had[id];continue}had[id]=r[3]=chunks;chunks+=r[4]}   // 같은 차례를 쓰는 벌은 한 자리
  const W=WD*V3,H=ceil(chunks/WD),B=new Uint32Array(W*H*4)
  for(const k in items)for(const l of items[k].l)for(const r of l)for(let t=0;t<r[1]*3;t++){const i=I[r[0]*3+t],c=r[3]+floor(t/V3),at=(floor(c/WD)*W+(c%WD)*V3+t%V3)*4
   B[at]=(V[0][i]|V[1][i]<<16)>>>0;B[at+1]=(V[2][i]|V[3][i]<<16)>>>0;B[at+2]=(V[4][i]|V[5][i]<<16|V[6][i]<<24)>>>0;B[at+3]=(V[7][i]|V[8][i]<<8|V[9][i]<<16|V[10][i]<<24)>>>0}
  const t=new T.DataTexture(B,W,H,T.RGBAIntegerFormat,T.UnsignedIntType);t.internalFormat='RGBA32UI';t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;uni.stock.value=t;api.table={B,W,H};ready=true}
 const UP=[0,0],DOWN=[0,0],stats={props:0,calls:0,triangles:0};let n=0,tri=0,px=0,l45=0,E=null,mark=0
 const api={mesh:group,items,passes,slots,uniforms:uni,shaders:[VS,FS],stats,get ready(){return ready},
  // pxm = 1 m 가 화면 몇 점인지, view = 카메라 곱(화면 밖은 안 그림)
  begin(pxm,view){n=tri=0;px=pxm;l45=globalThis.Fine45?.level(D.err,pxm)||0;   // 화면에 비친 오차가 반 점(기기 점)보다 작은 벌(tools/food_fine.cjs, 12/27). 끄기 &fine45=0
   group.userData.px45=pxm;E=view?.elements||null;for(const p of passes)p.list.length=0;return ready},
  get right(){if(!E)return 0;return Math.atan2(-E[8],E[0])}, // 화면 오른쪽을 보는 각(김을 늘 화면 쪽으로)
  sees(x,y,z,r=.6){if(!E)return true;const w=E[3]*x+E[7]*y+E[11]*z+E[15],m=1+r*(Math.hypot(E[0],E[4],E[8]))/w,q=1+r*(Math.hypot(E[1],E[5],E[9]))/w;return w>0&&Math.abs((E[0]*x+E[4]*y+E[8]*z+E[12])/w)<m&&Math.abs((E[1]*x+E[5]*y+E[9]*z+E[13])/w)<q},
  lod(o,size,key='lod'){o[key]=0;return 0},
  /* kind = 물건 이름(하나 또는 여럿: 같은 자리에 겹쳐 그림), M = 3×4 줄 차례 12칸, k = [남은 양, 깊이, 폭, 물/다 먹음] */
  put(kinds,l,M,k0=1,k1=0,k2=1,k3=0){if(n>=max)return;const o=n*16;for(let i=0;i<12;i++)slots[o+i]=M[i];slots[o+12]=k0;slots[o+13]=k1;slots[o+14]=k2;slots[o+15]=k3
   for(const kind of kinds)for(const r of items[kind].l[l45]||items[kind].l[0]){const p=passes[r[2]].list;for(let c=0;c<r[4];c++)p.push(r[3]+c,n);tri+=r[1]}n++},
  end(){if(n){if(typeof rows31==='function')rows31(slotT,n);else slotT.needsUpdate=true}let c=0;for(const p of passes)c+=commit(p);stats.props=n;stats.calls=c;stats.triangles=tri;return stats},
  dispose(){for(const p of passes){p.g.dispose();p.mesh.material.dispose()}slotT.dispose();uni.stock.value?.dispose();uni.map.value?.dispose()}}
 api.loaded=typeof stock31==='function'?stock31(T,D,uni,fill,false):(async()=>{if(D.atlas&&typeof Image!=='undefined'){const im=new Image();im.src=D.atlas;await im.decode();const t=new T.Texture(im);t.anisotropy=4;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;uni.map.value=t}
  if(D.raw){fill(D.raw);return}const raw=Uint8Array.from(atob(D.bin),c=>c.charCodeAt(0));fill(new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()))})()
 return api
}
if(typeof module!=='undefined')module.exports={createFoods6}
