// AN'S 직원 모형(p_body) × 사람 엔진 6차 관절. personBatch(T)와 같은 꼴: staffBatch(T).update(ordered,high,time,medium)
// 필요한 것: 엔진의 createRig·floatMap·rawBody·surfaceMarks·vertexPerson·fragmentPerson·ROW·JOINTS, window.STAFF6_DATA
function staffBatch(T,opt={}){
 const {sqrt,min,max,floor,abs,sin,cos}=Math,W=opt.max||120,D=window.STAFF6_DATA,cfg=Object.assign({up:[620,300,110,44],down:[560,262,95,37],guestTint:true,pick:null,lip:[.080,.082],tray:[.222,-.012,-.135],swing:.15,rest:.055,only:null,tex:1024,own:.42,hem:.8,bag:[.070,.026],wrist:35,staff:null,far:256,height:.03,spoon:.092,phone:[.80,.092,.030,.022,0],budget:180000},opt,window.STAFF6_OPT||{})
 window.STAFF6_CFG=cfg;const old=personBatch(T),solve=createRig(),matrices=new Float32Array(ROW*W),styles=new Float32Array(20*W),data=floatMap(T,matrices,JOINTS*3,W),ward=floatMap(T,styles,5,W) // 관절 계산은 엔진 createRig 그대로
 const group=new T.Group;group.name='AN’S • Staff 6';old.mesh.visible=false;group.add(old.mesh)
 // 기준 자세: 원점과 길이(엔진 rig.js). w<0 = 아래로 뻗은 팔다리
 const R=[[0,.925,0,1],[0,.925,0,1],[0,1.442,.007,1],[-.086,.925,0,-1/.432],[-.086,.493,0,-1/.413],[-.086,0,0,1],[.086,.925,0,-1/.432],[.086,.493,0,-1/.413],[.086,0,0,1],
  [-.169,1.329,-.004,-1/.293],[-.169,1.036,-.004,-1/.256],[-.169,.78,-.004,-1/.137],[.169,1.329,-.004,-1/.293],[.169,1.036,-.004,-1/.256],[.169,.78,-.004,-1/.137],
  [0,0,0,1],[0,0,0,1],[0,0,0,1],[0,0,0,1],[0,0,0,1],[0,0,0,1],[0,.925,0,1],[-.169,1.329,-.004,1],[.169,1.329,-.004,1]]
 const per=new Float32Array(W*24),perT=floatMap(T,per,6,W)
 const rest={value:new Float32Array(R.flat())},bones={value:data}
 const VS=`
precision highp float;precision highp int;
uniform highp sampler2D bones;uniform vec4 rest[24];uniform vec3 ref[8];
attribute vec3 aP,aD;attribute vec4 aJ,aW,aN,aC,aM;attribute vec2 aT;
#ifdef PACK
attribute float aS;uniform highp sampler2D rowT,refT;uniform vec2 grid;
#define REF(z) texelFetch(refT,ivec2(z,int(aS+.5)),0).rgb
#else
#define REF(z) ref[z]
#endif
attribute float iR;uniform highp sampler2D per;vec4 iA,iE,iT,iB,iS,iH; // 사람마다 6칸(per 표): iA 줄,너비,앉음,비틈R  iE 팔꿈치R,L 쥠R,L  iT 윗옷+색바꿈 iB 아래옷+비틈L iS 살 iH 머리
varying vec3 vC,vN,vX;varying vec4 vM;varying vec3 vT;
vec3 unoct(vec2 e){e=e*2.-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-n.z,0.);n.x+=n.x>=0.?-t:t;n.y+=n.y>=0.?-t:t;return normalize(n);}
void bone(int j,vec3 p,vec3 n,float w,inout vec3 P,inout vec3 N){
 int r=int(iA.x+.5);vec4 x=texelFetch(bones,ivec2(j*3,r),0),y=texelFetch(bones,ivec2(j*3+1,r),0),z=texelFetch(bones,ivec2(j*3+2,r),0),o=rest[j];
 float B=iA.y,a=B,b=1.;
 if(j==2)a=1.;else if(j==3||j==4||j==6||j==7){a=1.;b=1./B;}else if(j==9||j==10||j==12||j==13){float q=mix(1.,B,.6);a=B/q;b=1./q;}
 vec4 l=vec4((p.x-o.x)*a,(p.y-o.y)*o.w,(p.z-o.z)*b,1.);
 P+=w*vec3(dot(x,l),dot(y,l),dot(z,l));
 vec3 ay=vec3(x.y,y.y,z.y);vec3 m=vec3(n.x,0.,n.z);
 N+=w*(vec3(dot(x.xyz,m),dot(y.xyz,m),dot(z.xyz,m))+ay*(n.y*sign(o.w)*inversesqrt(max(1e-6,dot(ay,ay)))));}
// 팔: 두 뼈를 섞지 않고 팔꿈치에서 둥글게 휜 중심선을 따라 소매를 놓음(꺾임·뿔 없음)
void arm(int j,vec3 p,vec3 n,float w,inout vec3 P,inout vec3 N){
 int r=int(iA.x+.5);vec4 a=texelFetch(bones,ivec2(j*3,r),0),b=texelFetch(bones,ivec2(j*3+1,r),0),c=texelFetch(bones,ivec2(j*3+2,r),0);
 vec4 d=texelFetch(bones,ivec2(j*3+3,r),0),e=texelFetch(bones,ivec2(j*3+4,r),0),f=texelFetch(bones,ivec2(j*3+5,r),0),o=rest[j];
 vec3 Y=vec3(a.y,b.y,c.y),Q=vec3(d.y,e.y,f.y),E=vec3(d.w,e.w,f.w);float h=length(Y)/.293,s=1.036-p.y;const float R=.085;
 vec3 U=normalize(Y),F=normalize(Q),C,T;float t=clamp((s+R)/(2.*R),0.,1.);
 if(s<=-R)C=E+U*s*h;else if(s>=R)C=E+F*s*h;else C=E+h*R*(t*t*F-(1.-t)*(1.-t)*U);
 T=normalize(mix(U,F,t));vec3 L=mix(normalize(vec3(a.x,b.x,c.x)),normalize(vec3(d.x,e.x,f.x)),t);L=normalize(L-T*dot(L,T));vec3 Z=cross(T,L);
 P+=w*(C+h*(L*((p.x-o.x)*iA.y)+Z*(p.z-o.z)));N+=w*(L*n.x+Z*n.z-T*n.y);}
void main(){
 float RR=iR;
 #ifdef PACK
 RR=texelFetch(rowT,ivec2(int(aS+.5),int(iR+.5)),0).x;if(RR<-.5){gl_Position=vec4(2.,2.,2.,1.);return;}
 #endif
 {int r=int(RR+.5);iA=texelFetch(per,ivec2(0,r),0);iE=texelFetch(per,ivec2(1,r),0);iT=texelFetch(per,ivec2(2,r),0);iB=texelFetch(per,ivec2(3,r),0);iS=texelFetch(per,ivec2(4,r),0);iH=texelFetch(per,ivec2(5,r),0);}
 vec3 p=aP*(32767./16000.),n=unoct(aN.xy),d=aD*(32767./16000.);
 int cls=int(aN.w*255.+.5);
 float k=cls==1?iA.z:cls==4?iE.z:cls==5?iE.w:0.;
 bool tri=cls==6;if(tri){cls=4;k=iE.z;vec2 q=floor(aT*65535.+.5);float a=floor(q.x/1024.),b=floor(q.y/1024.);d=mix(d*k,(vec3(q-vec2(a,b)*1024.,a+b*64.)/1023.-.5)*.2,iH.w);k=1.;} // 오른손: 쥔 모양 ↔ 엄지·검지로 집은 모양
 p+=d*k;
 if(cls>=2){ // 아래팔이 도는 만큼 소매와 손을 비틂(손바닥 방향)
  bool R=cls==2||cls==4;float t=(R?iA.w:iB.w)*smoothstep(1.02,.80,aP.y*2.0479);if(cls<4)t=clamp(t,-1.2,1.2);
  if(abs(t)>.001){float s=sin(t),c=cos(t),ox=(R?-.169:.169);vec2 q=vec2((p.x-ox)*iA.y,p.z+.004);q=vec2(q.x*c+q.y*s,q.y*c-q.x*s);p.x=ox+q.x/iA.y;p.z=q.y-.004;n.xz=vec2(n.x*c+n.z*s,n.z*c-n.x*s);}}
 vec3 P=vec3(0.),N=vec3(0.);
 if(cls==2||cls==3){arm(cls==2?9:12,p,n,aW.y,P,N);if(aW.x>0.)bone(int(aJ.x+.5),p,n,aW.x,P,N);}else{
 bone(int(aJ.x+.5),p,n,aW.x,P,N);
 if(aW.y>0.)bone(int(aJ.y+.5),p,n,aW.y,P,N);
 if(aW.z>0.)bone(int(aJ.z+.5),p,n,aW.z,P,N);
 if(aW.w>0.)bone(int(aJ.w+.5),p,n,aW.w,P,N);}
 N=normalize(N);P+=N*(aN.z*255./60.*.001);
 vN=N;vX=P;vM=aM;
 vec3 c=pow(aC.rgb,vec3(2.2))*1.3;int z=int(aC.a*255.+.5);if(z>127)z-=128;int zone=z/10;
 if(iT.w>.5&&zone>0&&zone<6){vec3 to=zone==1?iS.rgb:zone==2?iH.rgb:zone==3||zone==4?iT.rgb:iB.rgb;vec3 f=REF(zone);float lum=dot(c,vec3(.3,.55,.15))/max(.004,dot(f,vec3(.3,.55,.15)));c=to*clamp(lum,.25,1.7);}
 if(iT.w>.5&&zone==8)c*=mix(vec3(1.),clamp(iS.rgb/REF(1),vec3(.35),vec3(1.4)),.85);
 vC=c;vT=vec3(tri?vec2(.003):aT,float(z-zone*10));
 #ifdef PACK
 vT.xy=(vec2(mod(aS,grid.x),floor(aS/grid.x))+clamp(vT.xy,.0025,.9975))/grid;
 #endif

 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
 const L=(h,i,x,y,z)=>{const c=[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255].map(v=>v<.04045?v/12.92:((v+.055)/1.055)**2.4*1),l=Math.hypot(x,y,z);return {c:'vec3('+c.map(v=>(v*i).toFixed(4))+')',d:'vec3('+[x/l,y/l,z/l].map(v=>v.toFixed(4))+')'}}
 const l1=L(0xfff9f1,.60,-2350,3840,2450),l2=L(0xf4f4ff,.24,2800,1845,2065),l3=L(0xffead7,.50,1323,2560,-1920),sk=L(0xfff9f4,.66,0,1,0).c,gr=L(0xf9ecdf,.60,0,1,0).c
 const FS=`
precision highp float;uniform sampler2D map;varying vec3 vC,vN,vX;varying vec4 vM;varying vec3 vT;
void main(){
 vec4 t=texture2D(map,vT.xy);if(vT.z>.5&&t.a<.3)discard;
 vec3 al=vC*pow(t.rgb,vec3(2.2)),N=normalize(vN);
 #ifdef TWO
 if(!gl_FrontFacing)N=-N;
 #endif
 vec3 li=mix(${gr},${sk},.5+.5*N.y)+${l1.c}*max(0.,dot(N,${l1.d}))+${l2.c}*max(0.,dot(N,${l2.d}))+${l3.c}*max(0.,dot(N,${l3.d}));
 vec3 c=al*(vM.z*li+vM.w);
 #ifdef NEAR
 vec3 V=normalize(cameraPosition-vX),h=normalize(V+${l1.d});float r=max(.2,vM.x),e=2./(r*r*r*r);
 c+=vM.z*mix(vec3(.04),al,vM.y)*${l1.c}*(e+2.)*.125*pow(max(0.,dot(N,h)),e)*max(0.,dot(N,${l1.d}));
 #endif
 gl_FragColor=vec4(mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)),1.);
}`
 // 물건(쟁반·컵·카드·그릇·쇼핑백·바닥 그림자)은 엔진 모양을 그대로 빌림
 const raw=rawBody(T),part=raw.attributes.part,ix=raw.index.array,keep=new Set([13,14,16,22]),pi=[],pg=[]
 for(const gi of [0,1,2]){const g=raw.groups[gi],a=pi.length;for(let i=g.start;i<g.start+g.count;i+=3)if(keep.has(part.getX(ix[i])))pi.push(ix[i],ix[i+1],ix[i+2]);pg.push([a,pi.length-a])}
 // 숟가락·쇼핑백 끈·휴대폰(카드)은 새로 만든 모양. 자리는 엔진 관절 18·16에 그대로 탐
 const xt={position:[],normal:[],part:[]},pt=(p,n,id,s=0,t=0)=>{xt.position.push(...p);const l=Math.hypot(...n)||1;xt.normal.push(n[0]/l,n[1]/l,n[2]/l);xt.part.push(id,s,t,0);return raw.attributes.position.count+xt.position.length/3-1}
 const net=(R,flip,closed,out)=>{for(let i=1;i<R.length;i++)for(let k=0;k<R[0].length-(closed?0:1);k++){const n=R[0].length,a=R[i-1][k],b=R[i-1][(k+1)%n],c=R[i][k],d=R[i][(k+1)%n];out.push(...(flip?[a,b,c,b,d,c]:[a,c,b,b,c,d]))}}
 function spoon(out,n,m){const P=(u,v,o)=>{const q=u*u,w=.0195*(1+.10*Math.cos(v)),z=.0285;return [w*u*sin(v),-.0068*(1-q)-(o?.0014*(1-.6*q):0)+.0010*u*u*max(0,Math.cos(v)),z*u*Math.cos(v)]}
  for(const o of [0,1]){const R=[];for(let i=0;i<=m;i++){const r=[],u=max(.02,i/m);for(let k=0;k<n;k++){const v=k/n*2*Math.PI;r.push(pt(P(u,v,o),o?[-u*sin(v)*.8,-1,-u*Math.cos(v)*.6].map(x=>x*1).map((x,i)=>i===1?x:-x):[-u*sin(v)*.75,1,-u*Math.cos(v)*.5],23))}R.push(r)}net(R,!!o,true,out)}
  const R=[];for(const [z,w,y] of [[-.026,.0052,-.0004],[-.040,.0032,.0022],[-.075,.0030,.0052],[-.120,.0044,.0060],[-.158,.0060,.0040],[-.166,.0036,.0034]])R.push([[-w,.0009,-.5,1],[w,.0009,.5,1],[w,-.0011,.5,-1],[-w,-.0011,-.5,-1]].map(([x,h,a,b])=>pt([x,y+h,z],[a,b,0],23)));net(R,true,true,out);out.push(R[5][0],R[5][1],R[5][2],R[5][0],R[5][2],R[5][3])}
 function cord(out,n){for(const s of [-1,1]){const C=[[-.080,-.100,.050],[-.074,-.055,.034],[-.062,-.020,.017],[-.046,-.004,.007],[0,0,.0035],[.046,-.004,.007],[.062,-.020,.017],[.074,-.055,.034],[.080,-.100,.050]],R=[]
  C.forEach((c,i)=>{const a=C[max(0,i-1)],b=C[min(8,i+1)],t=[b[0]-a[0],b[1]-a[1],s*(b[2]-a[2])],l=Math.hypot(...t),u=[-t[1]/l,t[0]/l,0],q=Math.hypot(u[0],u[1]);u[0]/=q;u[1]/=q;const v=[(t[1]*u[2]-t[2]*u[1])/l,(t[2]*u[0]-t[0]*u[2])/l,(t[0]*u[1]-t[1]*u[0])/l],r=[];for(let k=0;k<n;k++){const g=k/n*2*Math.PI,x=[0,1,2].map(e=>u[e]*Math.cos(g)+v[e]*sin(g));r.push(pt([c[0]+x[0]*.0034,c[1]+x[1]*.0034,s*c[2]+x[2]*.0034],x,21,s))}R.push(r)});net(R,false,true,out)}}
 function slab(out){const w=.027,h=.043,c=.004,O=[[w,-h+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c],[-w+c,-h],[w-c,-h]],A=O.map(p=>pt([p[0],.0006,p[1]],[0,1,0],15)),B=O.map(p=>pt([p[0],-.0006,p[1]],[0,-1,0],15)),D2=O.map(p=>pt([p[0],.0006,p[1]],[p[0],0,p[1]],15)),E2=O.map(p=>pt([p[0],-.0006,p[1]],[p[0],0,p[1]],15))
  for(let k=1;k<7;k++){out.push(A[0],A[k+1],A[k],B[0],B[k],B[k+1])}net([D2,E2],true,true,out);const Q=[[-.0245,-.0395],[-.0245,.0395],[.0245,.0395],[.0245,-.0395]].map(p=>pt([p[0],.0009,p[1]],[0,1,0],15,0,1));out.push(Q[0],Q[1],Q[2],Q[0],Q[2],Q[3])}
 function base(out,n){const c=pt([0,.0015,0],[0,-1,0],14),q=[];for(let k=0;k<n;k++)q.push(pt([.03*sin(k/n*2*Math.PI),.0015,.03*Math.cos(k/n*2*Math.PI)],[0,-1,0],14));for(let k=0;k<n;k++)out.push(c,q[(k+1)%n],q[k])} // 엔진 컵은 바닥이 뚫려 있음
 {const add=[[],[],[]];base(add[0],10);base(add[1],5);spoon(add[0],14,4);cord(add[0],6);slab(add[0]);spoon(add[1],8,2);cord(add[1],3);slab(add[1]);const all=[],g2=[];pg.forEach(([a,n],i)=>{const st=all.length;for(let k=a;k<a+n;k++)all.push(pi[k]);for(const k of add[i])all.push(k);g2.push([st,all.length-st])});pi.length=0;for(const k of all)pi.push(k);g2.forEach((g,i)=>pg[i]=g)
  for(const k in xt){const o=raw.attributes[k],a=new Float32Array(o.array.length+xt[k].length);a.set(o.array);a.set(xt[k],o.array.length);raw.setAttribute(k,new T.BufferAttribute(a,o.itemSize))}}
 raw.setIndex(pi);raw.clearGroups();pg.forEach(([a,n],i)=>raw.addGroup(a,n,i))
 raw.setAttribute('rid',new T.InstancedBufferAttribute(Float32Array.from({length:W},(_,i)=>i),1))
 const pv=vertexPerson.replace('uniform vec4 wardrobe[200];','uniform highp sampler2D ward;').replace('/40.)','/'+W+'.)').replace('int i=int(row+.5)*5;','int i=int(row+.5);').replace(/wardrobe\[i(?:\+(\d))?\]/g,(m,k)=>'texelFetch(ward,ivec2('+(k||0)+',i),0)')
 const sw=(s,a,b)=>{if(!s.includes(a))console.warn('staff6: 엔진 셰이더가 바뀜',a);return s.replace(a,b)}
 const own6=code=>[['(id==15.&&prop!=3.&&prop!=6.)','(id==15.&&prop!=3.)'],['id==23.||(id==15.&&prop==6.)','id==23.'],['p.xz*=vec2(1.38,1.72);','p*=vec3(1.38,7.,1.72);'],['(abs(p.x)<.032&&abs(p.z)<.065)?vec3(.29,.47,.57)','part.z>.5?vec3(.66,.78,.88)']].reduce((s,[a,b])=>sw(s,a,b),code)
 const pm=[0,1,2].map(i=>{const m=old.mesh.material[i].clone();m.vertexShader=pv;m.uniforms={marks:old.mesh.material[0].uniforms.marks,bones,ward:{value:ward},block:{value:0}};m.vertexShader=own6(m.vertexShader);return m})
 const props=new T.InstancedMesh(raw,pm,W),pc=[0,0,0];props.frustumCulled=false;props.name='props';props.onBeforeRender=(r,s,c,g,m,q)=>{props.count=pc[q.materialIndex]};group.add(props)
 const M={},far6=[null,null,null,{n:0,parts:[]},{n:0,parts:[]}],IDS=Object.keys(D.models).filter(i=>!cfg.only||cfg.only.includes(i));let ready=false,ease=1
 const inflate=async u=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
 const un16=(u,C)=>{const N=u.length/2,n=N/C,r=new Int16Array(N);for(let c=0;c<C;c++)for(let i=0;i<n;i++){const s=c*n+i;r[i*C+c]=u[s]|u[s+N]<<8}return r}
 const un8=(u,C)=>{const n=u.length/C,r=new Uint8Array(u.length);for(let c=0;c<C;c++)for(let i=0;i<n;i++)r[i*C+c]=u[c*n+i];return r}
 let bytes=0
 // three의 그리기 한 번을 '몸마다 몇 명씩'으로 바꿔치기. 세모·그리기 수도 실제 값으로 맞춤
 const multi6=(()=>{try{return !!document.createElement('canvas').getContext('webgl2').getExtension('WEBGL_multi_draw')}catch(e){return false}})()
 function pack6(F,K){let gl=null,ext=null;const o=new Int32Array(F.S),c=new Int32Array(F.S),m=new Int32Array(F.S)
  F.mesh.onBeforeRender=rr=>{if(gl!==rr.getContext()){gl=rr.getContext();ext=cfg.multi===false?null:gl.getExtension('WEBGL_multi_draw')}
   gl.drawElementsInstanced=(mode,n,type)=>{let k=0;for(let i=0;i<F.S;i++)if(F.num[i]){o[k]=F.off[i];c[k]=F.cnt[i];m[k++]=F.num[i]}
    if(ext)ext.multiDrawElementsInstancedWEBGL(mode,c,0,type,o,0,m,0,k);else for(let i=0;i<k;i++)WebGL2RenderingContext.prototype.drawElementsInstanced.call(gl,mode,c[i],type,o[i],m[i]);F.calls=ext?1:k}}
  F.mesh.onAfterRender=rr=>{delete gl.drawElementsInstanced;rr.info.render.triangles+=F.tris-K/3;rr.info.render.calls+=F.calls-1}
  F.many=()=>cfg.multi!==false&&multi6}
 const mk=(u,two,l,pack)=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,side:two?T.DoubleSide:T.FrontSide,defines:{...(two?{TWO:1}:{}),...(l<3?{NEAR:1}:{}),...(pack?{PACK:1}:{})},toneMapped:false})
 far6.canvas=document.createElement('canvas');far6.canvas.width=6*cfg.far;far6.canvas.height=Math.ceil(IDS.length/6)*cfg.far;far6.cv=far6.canvas.getContext('2d');far6.cv.imageSmoothingQuality='high';far6.ref=new Float32Array(IDS.length*32)
 const loaded=(async()=>{const bin=Uint8Array.from(atob(D.bin),c=>c.charCodeAt(0))
  for(const id of IDS){const src=D.models[id],im=new Image;im.src=src.atlas;await im.decode();let img=im;if(cfg.tex<im.width){img=document.createElement('canvas');img.width=img.height=cfg.tex;const g=img.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,cfg.tex,cfg.tex)}const map=new T.Texture(img);map.flipY=false;map.anisotropy=4;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;bytes+=img.width*img.height*5.33
   const u={bones,rest,per:{value:perT},map:{value:map},ref:{value:src.ref.map(c=>new T.Vector3(...c))}}
   M[id]={W0:src.W0,wide:src.wide||0,Q:IDS.indexOf(id),tiers:[]}
   const Q=IDS.indexOf(id);far6.cv.drawImage(im,Q%6*cfg.far,floor(Q/6)*cfg.far,cfg.far,cfg.far);for(let z=0;z<8;z++)far6.ref.set([...src.ref[z],1],(Q*8+z)*4)
   let near0=null
   for(let l=0;l<src.lods.length;l++){const s=src.lods[l],B={};for(const k in s.b)B[k]=await inflate(bin.subarray(s.b[k][0],s.b[k][0]+s.b[k][1]))
    const n=B.I.length/3,I=s.nv>65535?new Uint32Array(n):new Uint16Array(n);let p=0;for(let i=0;i<n;i++){const z=B.I[i]|B.I[i+n]<<8|B.I[i+2*n]<<16;p+=(z>>>1)^-(z&1);I[i]=p}
    const A=s.ref===0?near0:{aP:[un16(B.P,3),3,true],aD:[un16(B.D,3),3,true],aT:[new Uint16Array(un16(B.UV,2).buffer),2,true],aJ:[un8(B.J,4),4,false],aW:[un8(B.W,4),4,true],aN:[un8(B.N,4),4,true],aC:[un8(B.C,4),4,true],aM:[un8(B.MT,4),4,true]}
    M[id].tiers.push({n:0,tri:(s.front+s.dbl)/3})
    if(l>2){far6[l].parts.push({A,I,Q,nv:s.nv});continue} // 먼 단계는 모아서 한 덩어리로
    const g=new T.InstancedBufferGeometry;g.setIndex(new T.BufferAttribute(I,1));bytes+=I.byteLength
    for(const k in A){if(!A[k].gpu){A[k].gpu=new T.BufferAttribute(...A[k]);bytes+=A[k][0].byteLength}g.setAttribute(k,A[k].gpu)}if(l===0)near0=A
    g.setAttribute('position',g.attributes.aP);const inst=new T.InstancedBufferAttribute(new Float32Array(W),1);inst.setUsage(T.DynamicDrawUsage);g.setAttribute('iR',inst)
    const mats=[];if(s.front){g.addGroup(0,s.front,0);mats.push(mk(u,false,l))}g.addGroup(s.front,s.dbl,mats.length);mats.push(mk(u,true,l))
    const mesh=new T.Mesh(g,mats);mesh.frustumCulled=false;mesh.visible=false;mesh.name=id+l;group.add(mesh)
    Object.assign(M[id].tiers[l],{mesh,g,inst,calls:mats.length})}}
  // 먼 단계(110픽셀 아래): 모든 몸을 한 덩어리로 두고 한 번에 그림(WEBGL_multi_draw). 없는 폰은 같은 상태에서 몸마다 나눠 그림
  {const S=IDS.length,map=new T.CanvasTexture(far6.canvas);map.flipY=false;map.generateMipmaps=false;map.minFilter=T.LinearFilter;bytes+=far6.canvas.width*far6.canvas.height*4;const refT=floatMap(T,far6.ref,8,S)
   for(const l of [3,4]){const F=far6[l],N=F.parts.reduce((n,p)=>n+p.nv,0),K=F.parts.reduce((n,p)=>n+p.I.length,0),I=N>65535?new Uint32Array(K):new Uint16Array(K),g=new T.InstancedBufferGeometry,slot=new Uint8Array(N);let v=0,q=0;F.off=new Int32Array(S);F.cnt=new Int32Array(S);F.num=new Int32Array(S)
    for(const p of F.parts){for(let i=0;i<p.I.length;i++)I[q+i]=p.I[i]+v;slot.fill(p.Q,v,v+p.nv);p.at=v;F.off[p.Q]=q*I.BYTES_PER_ELEMENT;F.cnt[p.Q]=p.I.length;v+=p.nv;q+=p.I.length}
    for(const k in F.parts[0].A){const [a0,c,nm]=F.parts[0].A[k],a=new a0.constructor(N*c);for(const p of F.parts)a.set(p.A[k][0],p.at*c);g.setAttribute(k,new T.BufferAttribute(a,c,nm));bytes+=a.byteLength}
    g.setIndex(new T.BufferAttribute(I,1));g.setAttribute('aS',new T.BufferAttribute(slot,1));g.setAttribute('position',g.attributes.aP);g.setAttribute('iR',new T.InstancedBufferAttribute(Float32Array.from({length:W},(_,i)=>i),1));bytes+=I.byteLength+N
    F.S=S;F.H=min(W,160);F.rows=new Float32Array(S*F.H*4).fill(-1);F.rowT=floatMap(T,F.rows,S,F.H);F.used=F.H
    F.g=g;F.mesh=new T.Mesh(g,mk({bones,rest,per:{value:perT},map:{value:map},ref:{value:Array.from({length:8},()=>new T.Vector3)},rowT:{value:F.rowT},refT:{value:refT},grid:{value:new T.Vector2(6,far6.canvas.height/cfg.far)}},true,l,true));F.mesh.frustumCulled=false;F.mesh.visible=false;F.mesh.name='far'+l;group.add(F.mesh);F.parts=null;g.instanceCount=1;pack6(F,K)}}
  ready=true;batch.bytes=bytes})()
 // 누구에게 어떤 몸: 직원 = 매장별, 손님 = 옷 색을 바꾼 몸 (cfg.pick으로 바꿀 수 있음)
 const JOB={판매:'brand',안내:'desk',보안:'security',미화:'clean',시설:'tech',발렛:'valet',주차:'parking',조리:'cook',매점:'cinema',사무:'office'} // a.work6='보안'처럼 적으면 그 옷
 const STAFF=cfg.staff||[['cook'],['cinema'],['brand','desk','office']],has=IDS.filter(i=>D.models[i].sex),gs=x=>has.filter(i=>D.models[i].sex===x),F=gs('F').length?gs('F'):IDS,G=gs('M').length?gs('M'):IDS
 function model(a){if(window.STAFF_FORCE&&a.body6!==window.STAFF_FORCE||a.body6&&a.work6!==a.work7)a.body6=a.wear6=a.paint6=null;if(a.body6)return a.body6;a.work7=a.work6;let id=window.STAFF_FORCE||JOB[a.work6]||cfg.pick&&cfg.pick(a);if(!id&&a.role!=='guest'){const L=STAFF[(a.look[6]||1)-1];id=L[a.id%L.length]}
  if(!id){const L=a.stature+.05*Math.sin(a.seed*9)>1?G:F;id=L[floor(a.seed*7.3)%L.length]}
  if(!M[id])id=IDS[0];a.build=M[id].W0*(1+(a.build-1)*.35);
  // 키: 몸(나이·성별)마다 평균 키 ±3%. 보폭은 엔진과 같은 식으로 맞춤
  const h=D.models[id].h;if(h&&cfg.height!==false&&!window.STAFF_FORCE){const old=a.stature,q=h/170*(1+cfg.height*(2*hash(a,31)-1));a.stature=q;const k=(old/q)**.42;a.stride*=k;if(a.stride6)a.stride6*=k}
  return a.body6=id}
 const lin=(a,o,s,k)=>{for(let i=0;i<3;i++)a[o+i]=s[k+i]**2.2}
 // 손님 옷 색: 한국 겨울 차림. 검정·남색·베이지·회색 80%, 포인트 20%. 살·머리는 한국 사람 범위
 const HEX=a=>a.map(h=>[h>>16&255,h>>8&255,h&255].map(v=>(v/255)**2.2)),
  TOPS=HEX([0x232326,0x2b2c30,0x1f2a3f,0x28354d,0x8f8d89,0x63646a,0xb9aa94,0xd3c7b3,0xe6dfd2,0x7b6a58]),POP=HEX([0x6d2f35,0x8a5a3c,0x5f7690,0xb08a96,0xa98544,0x59616f,0x7a4a50,0x3f5a4b]),
  BOT=HEX([0x202124,0x28292d,0x1f293b,0x33425a,0x55565b,0x8b7c69,0xa89a84,0x3a332e]),SKN=HEX([0xf3d3bb,0xefcab0,0xe9c1a4,0xe3b797,0xdcae8d]),HAR=HEX([0x1c1817,0x211b19,0x2a211d,0x17171a,0x3a2a22])
 const hash=(a,k)=>{const x=sin((a.id+1)*12.9898+k*78.233)*43758.5453;return x-floor(x)}
 function wear(a){if(a.wear6)return a.wear6;const p=(L,k)=>L[floor(hash(a,k)*L.length)];const own=D.models[a.body6]&&D.models[a.body6].paint&&hash(a,21)<cfg.own?D.models[a.body6].ref:null;const j6=(c,k)=>{const g=.86+.28*hash(a,k),w=.96+.08*hash(a,k+1);return [c[0]*g*w,c[1]*g,c[2]*g/w]};return a.wear6=[...j6(own?(own[4].every(v=>v===1)?own[3]:own[4]):hash(a,1)<.8?p(TOPS,2):p(POP,2),11),...j6(own?own[5]:p(BOT,3),13),...p(SKN,4),...(hash(a,5)<.09&&a.stature>.96?HEX([0x8b8885])[0]:p(HAR,5))]}
 // 쟁반을 든 동안 보폭을 줄임(그림만. 동선·속도는 그대로)
 function carry(a,time){if(a.stride6==null)a.stride6=a.stride;const on=a.state==='toSeat'||a.pose===14,f=min(1,max(0,time-(a.c6??-9))*4);a.c6=time;a.k6=(a.k6||0)+((on?1:0)-(a.k6||0))*f;a.stride=a.stride6*(1-.24*a.k6)}
 // 엔진이 푼 뒤 팔만 다듬음: 팔꿈치가 옆으로 벌어지지 않게 아래로, 늘어뜨린 손은 몸 가까이, 쟁반은 두 손으로
 const X=[0,0,0],FX=[0,0,0]
 const v3=()=>[0,0,0],get=(j,q,o)=>{const k=j*ROW+q*12;o[0]=matrices[k+3];o[1]=matrices[k+7];o[2]=matrices[k+11];return o},move=(j,q,x,y,z)=>{const k=j*ROW+q*12;matrices[k+3]+=x;matrices[k+7]+=y;matrices[k+11]+=z}
 const S=v3(),Wr=v3(),O=v3(),E=v3(),B=v3()
 function limb6(j,q,s,e,X,w,H){let x=e[0]-s[0],y=e[1]-s[1],z=e[2]-s[2];const l=sqrt(x*x+y*y+z*z),ax=x/l,ay=y/l,az=z/l,d=X[0]*ax+X[2]*az;let ux=X[0]-ax*d,uy=-ay*d,uz=X[2]-az*d;const m=sqrt(ux*ux+uy*uy+uz*uz)+1e-9;ux/=m;uy/=m;uz/=m
  const k=j*ROW+q*12,g=w*H,vx=ay*uz-az*uy,vy=az*ux-ax*uz,vz=ax*uy-ay*ux
  matrices[k]=ux*g;matrices[k+4]=uy*g;matrices[k+8]=uz*g;matrices[k+1]=x;matrices[k+5]=y;matrices[k+9]=z;matrices[k+2]=vx*g;matrices[k+6]=vy*g;matrices[k+10]=vz*g;matrices[k+3]=s[0];matrices[k+7]=s[1];matrices[k+11]=s[2]}
 // 손바닥 쪽(X) 방향까지 세 방향 다 정해서 손을 놓음
 function limb7(j,q,s,e,X,H){let x=e[0]-s[0],y=e[1]-s[1],z=e[2]-s[2];const l=sqrt(x*x+y*y+z*z),ax=x/l,ay=y/l,az=z/l,d=X[0]*ax+X[1]*ay+X[2]*az;let ux=X[0]-ax*d,uy=X[1]-ay*d,uz=X[2]-az*d;const m=sqrt(ux*ux+uy*uy+uz*uz)+1e-9;ux/=m;uy/=m;uz/=m
  const k=j*ROW+q*12;matrices[k]=ux*H;matrices[k+4]=uy*H;matrices[k+8]=uz*H;matrices[k+1]=x;matrices[k+5]=y;matrices[k+9]=z;matrices[k+2]=(ay*uz-az*uy)*H;matrices[k+6]=(az*ux-ax*uz)*H;matrices[k+10]=(ax*uy-ay*ux)*H;matrices[k+3]=s[0];matrices[k+7]=s[1];matrices[k+11]=s[2]}
 // 어깨와 손목 사이에서 팔꿈치 자리
 function elbow6(m,S,W3,H,co,si,hip,f6,o){const s=m?1:-1;let x=W3[0]-S[0],y=W3[1]-S[1],z=W3[2]-S[2],d=sqrt(x*x+y*y+z*z)+1e-9;const l=.293*H,r=.256*H,dd=min(d,l+r-.0008);x/=d;y/=d;z/=d
  const up=SM(.02,.30,(W3[1]-hip)/H),ou=s*(.42-.22*up+.5*f6),bk=-.55+.25*up;let px=ou*co+bk*si,py=-1,pz=bk*co-ou*si;const dt=px*x+py*y+pz*z;px-=x*dt;py-=y*dt;pz-=z*dt;const pl=sqrt(px*px+py*py+pz*pz)+1e-9
  const mid=(l*l-r*r+dd*dd)/(2*dd),hh=sqrt(max(0,l*l-mid*mid))/pl;o[0]=S[0]+x*mid+px*hh;o[1]=S[1]+y*mid+py*hh;o[2]=S[2]+z*mid+pz*hh}
 // 손목이 한계보다 꺾이면 손을 아래팔 쪽으로 돌려 놓음(손바닥 방향은 유지)
 function wrist6(j,m,lim){const A=9+m*3,f=j*ROW+(A+1)*12,h=f+12;let fx=matrices[f+1],fy=matrices[f+5],fz=matrices[f+9],hx=matrices[h+1],hy=matrices[h+5],hz=matrices[h+9];const lf=sqrt(fx*fx+fy*fy+fz*fz)+1e-9,lh=sqrt(hx*hx+hy*hy+hz*hz)+1e-9;fx/=lf;fy/=lf;fz/=lf;hx/=lh;hy/=lh;hz/=lh
  const c=fx*hx+fy*hy+fz*hz,ang=Math.acos(min(1,max(-1,c)));if(ang<=lim)return;let ax=hy*fz-hz*fy,ay=hz*fx-hx*fz,az=hx*fy-hy*fx;const la=sqrt(ax*ax+ay*ay+az*az);if(la<1e-5)return;ax/=la;ay/=la;az/=la;const t=ang-lim,co=cos(t),si=sin(t)
  for(let q=0;q<3;q++){const x=matrices[h+q],y=matrices[h+4+q],z=matrices[h+8+q],d=(ax*x+ay*y+az*z)*(1-co);matrices[h+q]=x*co+(ay*z-az*y)*si+ax*d;matrices[h+4+q]=y*co+(az*x-ax*z)*si+ay*d;matrices[h+8+q]=z*co+(ax*y-ay*x)*si+az*d}}

 const U7=[0,0,0],V7=[0,0,0],lerp6=(a,b,t)=>a+(b-a)*t
 const SM=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
 function tune(a,j,time){const H=a.stature,co=cos(a.ra),si=sin(a.ra),W1=a.build;X[0]=co;X[2]=-si
  const g=styles[j*20+18],prop=floor(g/2)%8,tote=floor(g/256)%2,phone=g>=512,k0=j*ROW,hip=matrices[k0+7]
  // 윗옷은 가슴을 따라 돎: 골반 틀을 가슴 쪽으로 돌려 앞섶이 배에서 꺾이지 않게(다리·발은 그대로)
  {const q=k0+12,sit=a.sit4||0;let d=Math.atan2(matrices[q+2],matrices[q+10])-Math.atan2(matrices[k0+2],matrices[k0+10]);d=Math.atan2(sin(d),cos(d))*cfg.hem*(1-sit);const c=cos(d),z=sin(d);for(let i=0;i<3;i++){const u=matrices[k0+i],w=matrices[k0+8+i];matrices[k0+i]=c*u+z*w;matrices[k0+8+i]=c*w-z*u}}
  const eat6=a.state==='eat'&&(prop===5||prop===6||prop===1),kt0=k0+16*12
  if(prop===1||eat6){const ax=matrices[kt0],ay=matrices[kt0+4],az=matrices[kt0+8],n=ax*ax+ay*ay+az*az,ox=matrices[kt0+3],oy=matrices[kt0+7],oz=matrices[kt0+11]
   const mir=(x,y,z,pt,o)=>{const d=2*((x-(pt?ox:0))*ax+(y-(pt?oy:0))*ay+(z-(pt?oz:0))*az)/n;o[0]=x-d*ax;o[1]=y-d*ay;o[2]=z-d*az;return o}
   for(const q of eat6&&prop!==1?[17,18,19]:[17,19]){const k=k0+q*12;for(let c=0;c<4;c++){mir(matrices[k+c],matrices[k+4+c],matrices[k+8+c],c===3,E);const g=c===0?-1:1;for(let i=0;i<3;i++)matrices[k+4*i+c]=E[i]*g}}
   if(eat6){const kr=k0+11*12,kl=k0+14*12;for(let c=0;c<4;c++){mir(matrices[kr+c],matrices[kr+4+c],matrices[kr+8+c],c===3,E);mir(matrices[kl+c],matrices[kl+4+c],matrices[kl+8+c],c===3,B);for(let i=0;i<3;i++){matrices[kl+4*i+c]=E[i]*(c===0?-1:1);matrices[kr+4*i+c]=B[i]*(c===0?-1:1)}}
    // 한 입과 한 입 사이에는 숟가락을 그릇 가까이 내려 둠
    if(prop===6&&a.mouth6){const dn=-cfg.rest*H*(1-SM(0,.4,a.mouth6.lift))*(1-(a.mouth6.scoop||0));move(j,18,0,dn,0);move(j,11,0,dn,0)}}}
  // 쟁반: 두 손이 양옆 가장자리를 잡음(엄지 위, 손가락 아래). 내려놓을 때와 주고받을 때는 엔진 손으로 돌아감
  let two=0;{const on=prop===1&&!a.target&&(a.sit4||0)<.05?1:0,f=min(1,max(0,time-(a.y6??-9))*5);a.y6=time;a.z6=(a.z6||0)+(on-(a.z6||0))*f;two=a.z6;if(a.state==='toSeat'&&a.goal)two*=SM(.62,1.15,Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry))
   if(two>.002){get(j,16,O);const cx=(O[0]-a.rx)*co-(O[2]-a.ry)*si;for(const q of [16,17,19])move(j,q,-cx*co*two,-.02*two,cx*si*two)
    get(j,16,O);const kt=k0+16*12;for(let m=0;m<2;m++){const s=m?1:-1,q=11+m*3,kh=k0+q*12;get(j,q,Wr);const d=[-s*.16,.05,1],tx=s*cfg.tray[0],ty=cfg.tray[1],tz=cfg.tray[2];let n=0
     for(let i=0;i<3;i++){const c=kt+4*i;E[i]=O[i]+matrices[c]*tx+matrices[c+1]*ty+matrices[c+2]*tz;B[i]=matrices[c]*d[0]+matrices[c+1]*d[1]+matrices[c+2]*d[2];n+=B[i]*B[i]}n=.137*H/sqrt(n)
     move(j,q,(E[0]-Wr[0])*two,(E[1]-Wr[1])*two,(E[2]-Wr[2])*two);get(j,q,Wr);for(let i=0;i<3;i++)E[i]=Wr[i]+matrices[kh+1+4*i]*(1-two)+B[i]*n*two;limb6(j,q,Wr,E,X,1,H)}}}
  // 숟가락·컵이 정말 입에 닿게: 엔진은 조금 모자란 곳에서 멈추므로 남은 거리만큼 손과 물건을 함께 옮김
  if((prop===5||prop===6)&&a.mouth6&&a.state==='eat'){const w=SM(.55,.93,a.mouth6.lift);if(w>0){const kh=k0+24,q=prop===5?17:18,kq=k0+q*12
    for(let i=0;i<3;i++){const lip=matrices[kh+4*i+3]+matrices[kh+4*i+1]*cfg.lip[0]+matrices[kh+4*i+2]*cfg.lip[1];E[i]=lip-(matrices[kq+4*i+3]+(q===17?.09*matrices[kq+4*i+1]-.034*matrices[kq+4*i+2]:0))}
    const l=sqrt(E[0]*E[0]+E[1]*E[1]+E[2]*E[2]),g=w*min(1,.12/(l+1e-6));for(const y of [q,prop===5?14:11])move(j,y,E[0]*g,E[1]*g,E[2]*g)}}
  // 숟가락: 엄지·검지로 집은 손. 뜨는 끝이 엔진의 길을 그대로 가고, 손은 아래팔과 가장 덜 꺾이는 쪽에서 자루를 잡음
  const gr=D.models[a.body6].grip,on7=eat6&&prop===6&&gr?1:0;a.t7=on7?(a.t7||0)+(1-(a.t7||0))*min(1,max(0,time-(a.u7??-9))*6):0;a.u7=time
  if(on7){const w=a.t7,b=SM(.05,.95,a.mouth6?a.mouth6.lift:0),bx=.36+.26*b,by=-.72+.80*b,bz=.45-1.15*b,l=Math.hypot(bx,by,bz),dx=(co*bx+si*bz)/l,dy=by/l,dz=(co*bz-si*bx)/l;get(j,18,O);get(j,22,S);get(j,11,Wr)
   const cb=-gr[4],sb=sqrt(max(1e-6,1-cb*cb)),cg=gr[3]/sb,sg=gr[5]/sb;let fx=co*.3+si*.9,fy=.2,fz=co*.9-si*.3,hx,hy,hz,ux,uy,uz,vx,vy,vz,qx,qy,qz
   for(let t=0;t<4;t++){let q=fx*dx+fy*dy+fz*dz;let ex=fx-dx*q,ey=fy-dy*q,ez=fz-dz*q;q=sqrt(ex*ex+ey*ey+ez*ez)+1e-6;hx=cb*dx+sb*ex/q;hy=cb*dy+sb*ey/q;hz=cb*dz+sb*ez/q
    q=dx*hx+dy*hy+dz*hz;ex=(dx-hx*q)/sb;ey=(dy-hy*q)/sb;ez=(dz-hz*q)/sb;ux=cg*ex-sg*(hy*ez-hz*ey);uy=cg*ey-sg*(hz*ex-hx*ez);uz=cg*ez-sg*(hx*ey-hy*ex);vx=hy*uz-hz*uy;vy=hz*ux-hx*uz;vz=hx*uy-hy*ux
    qx=O[0]-dx*cfg.spoon-H*(ux*gr[0]-hx*gr[1]+vx*gr[2]);qy=O[1]-dy*cfg.spoon-H*(uy*gr[0]-hy*gr[1]+vy*gr[2]);qz=O[2]-dz*cfg.spoon-H*(uz*gr[0]-hz*gr[1]+vz*gr[2])
    elbow6(0,S,[qx,qy,qz],H,co,si,hip,0,E);fx=qx-E[0];fy=qy-E[1];fz=qz-E[2];q=sqrt(fx*fx+fy*fy+fz*fz)+1e-6;fx/=q;fy/=q;fz/=q}
   const kh=k0+132;for(let i=0;i<3;i++){const g=[hx,hy,hz][i],c=[ux,uy,uz][i],t=[qx,qy,qz][i]-Wr[i];FX[i]=X[i]*(1-w)+c*w;B[i]=matrices[kh+1+4*i]*(1-w)+g*.137*H*w;E[i]=t*w}
   move(j,11,E[0],E[1],E[2]);get(j,11,Wr);for(let i=0;i<3;i++)E[i]=Wr[i]+B[i];limb7(j,11,Wr,E,FX,H)}
  // 휴대폰: 화면이 눈을 보고, 손바닥이 뒤를 받침
  if(phone){const kh=k0+14*12,kd=k0+24;get(j,14,Wr);let nx=matrices[kd+3]+matrices[kd+1]*.10+matrices[kd+2]*.08,ny=matrices[kd+7]+matrices[kd+5]*.10+matrices[kd+6]*.08,nz=matrices[kd+11]+matrices[kd+9]*.10+matrices[kd+10]*.08
   nx-=Wr[0]+matrices[kh+1]*.8;ny-=Wr[1]+matrices[kh+5]*.8+.03;nz-=Wr[2]+matrices[kh+9]*.8;let q=sqrt(nx*nx+ny*ny+nz*nz);nx/=q;ny/=q;nz/=q;let lx=-nx*ny,ly=1-ny*ny,lz=-nz*ny;q=sqrt(lx*lx+ly*ly+lz*lz);lx/=q;ly/=q;lz/=q
   const mx=ny*lz-nz*ly,my=nz*lx-nx*lz,mz=nx*ly-ny*lx,sg=(mx*co-mz*si)<0?1:-1,c=cfg.phone[0],d=sqrt(1-c*c)*sg;FX[0]=-nx;FX[1]=-ny;FX[2]=-nz;E[0]=Wr[0]+(lx*c+mx*d)*.137*H;E[1]=Wr[1]+(ly*c+my*d)*.137*H;E[2]=Wr[2]+(lz*c+mz*d)*.137*H;limb7(j,14,Wr,E,FX,H)}
  // 팔짱: 손을 반대쪽 위팔에 얹음(엔진 자세는 손이 배 앞 공중에 뜸)
  const fo=a.waitPose6===2&&!a.goal&&!a.target&&!tote&&prop===0?1:0,ff=min(1,max(0,time-(a.g6??-9))*4);a.g6=time;a.f6=(a.f6||0)+(fo-(a.f6||0))*ff
  if(a.f6>.002)for(let m=0;m<2;m++){const s=m?1:-1,w=a.f6,kc=k0+12,kh=k0+(11+m*3)*12,lx=-s*.050*W1,ly=m?.262:.222,lz=m?.178:.150;get(j,11+m*3,Wr);let n=0;const d=[-s*.90,.16,-.40];FX[0]=X[0]*(1-w)+s*si*w;FX[2]=X[2]*(1-w)+s*co*w /* 손바닥이 몸 쪽, 엄지가 위 */
    for(let i=0;i<3;i++){const c=kc+4*i;E[i]=matrices[c+3]+matrices[c]*lx+matrices[c+1]*ly+matrices[c+2]*lz;B[i]=matrices[c]*d[0]+matrices[c+1]*d[1]+matrices[c+2]*d[2];n+=B[i]*B[i]}n=.137*H/sqrt(n)
    move(j,11+m*3,(E[0]-Wr[0])*w,(E[1]-Wr[1])*w,(E[2]-Wr[2])*w);get(j,11+m*3,Wr);for(let i=0;i<3;i++)E[i]=Wr[i]+matrices[kh+1+4*i]*(1-w)+B[i]*n*w;limb6(j,11+m*3,Wr,E,FX,1,H)}
  {for(let m=0;m<2;m++){const s=m?1:-1,A=9+m*3;get(j,22+m,S);get(j,A+2,Wr)
   let lw=0;const bag=tote&&!m
   const free=!(a.f6>.1)&&!(phone&&m)&&two<.5
   if(free){const lx=(Wr[0]-a.rx)*co-(Wr[2]-a.ry)*si,out=s*lx-.169*W1*H,lo=SM(.10,-.06,(Wr[1]-hip)/H);if(out>0&&lo>0){const dx=-s*out*(bag?.12:.65)*lo;move(j,A+2,co*dx,0,-si*dx);get(j,A+2,Wr)}
    if(lo>0){const q=s*((Wr[0]-a.rx)*co-(Wr[2]-a.ry)*si),need=min(.262,M[a.body6].wide+(bag?.075:.030))*H;if(q<need){const dx=s*(need-q)*lo;move(j,A+2,co*dx,0,-si*dx);get(j,A+2,Wr)}}
    // 걸을 때 팔을 더 흔듦
    if(a.walk>.05&&lo>.3){const lz=(Wr[0]-S[0])*si+(Wr[2]-S[2])*co,dz=(lz-.03*H)*(bag?-.4:cfg.swing)*a.walk*lo;move(j,A+2,si*dz,abs(dz)*.18,co*dz);get(j,A+2,Wr)}
    // 쉬는 팔: 앞으로 뜬 손을 내리고 팔꿈치를 거의 폄
    if(lo>0){lw=lo;const lz=(Wr[0]-S[0])*si+(Wr[2]-S[2])*co,dz=(min(lz,.045*H)-lz)*lo*(1-a.walk);move(j,A+2,si*dz,0,co*dz);get(j,A+2,Wr);const vx=Wr[0]-S[0],vy=Wr[1]-S[1],vz=Wr[2]-S[2],dg=sqrt(vx*vx+vy*vy+vz*vz),fw=(vx*si+vz*co)/H,el=(bag?10:lerp6(17+5*sin(a.seed*5+m),13+17*SM(-.06,.17,fw),a.walk))*.01745,k=(H*sqrt(.151385+.150016*cos(el))/dg-1)*lo;move(j,A+2,vx*k,vy*k,vz*k);get(j,A+2,Wr)}}
   // 팔꿈치 다시 풀기
   elbow6(m,S,Wr,H,co,si,hip,a.f6||0,E)
   const w=1+(W1-1)*.6;limb6(j,A,S,E,X,w,H);limb6(j,A+1,E,Wr,X,w,H)
   // 쉬는 손은 아래팔과 한 줄
   if(lw>0){const kh=k0+(A+2)*12,fx=Wr[0]-E[0],fy=Wr[1]-E[1],fz=Wr[2]-E[2],n=.137/.256,u=lw*.92;B[0]=Wr[0]+matrices[kh+1]*(1-u)+fx*n*u;B[1]=Wr[1]+matrices[kh+5]*(1-u)+fy*n*u;B[2]=Wr[2]+matrices[kh+9]*(1-u)+fz*n*u;limb6(j,A+2,Wr,B,X,1,H)}
   wrist6(j,m,cfg.wrist*.01745)}}
  if(on7){const kh=k0+132,ks=k0+216,h=1/H;get(j,11,Wr);const L=(x,y,z,i)=>(matrices[kh+4*i]*x-matrices[kh+1+4*i]*(y/.137)+matrices[kh+2+4*i]*z);for(let i=0;i<3;i++){B[i]=L(gr[3],gr[4],gr[5],i)*h;E[i]=Wr[i]+L(gr[0],gr[1],gr[2],i)}
   // 뜨는 쪽이 하늘을 봄
   let q=B[1],x=-B[0]*q,y=1-q*q,z=-B[2]*q;const n=sqrt(x*x+y*y+z*z)+1e-6;x/=n;y/=n;z/=n;const U=[x,y,z],V=[y*B[2]-z*B[1],z*B[0]-x*B[2],x*B[1]-y*B[0]];for(let i=0;i<3;i++){matrices[ks+4*i]=V[i];matrices[ks+4*i+1]=U[i];matrices[ks+4*i+2]=B[i];matrices[ks+4*i+3]=E[i]+B[i]*cfg.spoon-U[i]*.005}}
  if(phone){const kh=k0+168,ks=k0+216,c=cfg.phone[0],d=sqrt(1-c*c),h=1/H;get(j,14,Wr);for(let i=0;i<3;i++){const n=-matrices[kh+4*i]*h,f=matrices[kh+4*i+1]/(.137*H),t=matrices[kh+4*i+2]*h;U7[i]=f*c+t*d;V7[i]=n;E[i]=Wr[i]+f*cfg.phone[1]*H+n*cfg.phone[2]*H+U7[i]*cfg.phone[3]+t*cfg.phone[4]}
   const w=[V7[1]*U7[2]-V7[2]*U7[1],V7[2]*U7[0]-V7[0]*U7[2],V7[0]*U7[1]-V7[1]*U7[0]];for(let i=0;i<3;i++){matrices[ks+4*i]=w[i];matrices[ks+4*i+1]=V7[i];matrices[ks+4*i+2]=U7[i];matrices[ks+4*i+3]=E[i]}}
  // 쇼핑백: 끈을 굽힌 손가락에 걸고, 넓은 면이 다리와 나란히
  if(tote){const kh=k0+132,kc=k0+192;get(j,11,Wr);let fx=matrices[kh+2],fz=matrices[kh+10],q=sqrt(fx*fx+fz*fz)+1e-6;fx/=q;fz/=q;if(fx*si+fz*co<0){fx=-fx;fz=-fz}
   for(let i=0;i<3;i++)matrices[kc+4*i+3]=Wr[i]+matrices[kh+4*i+1]*(cfg.bag[0]/.137)+matrices[kh+4*i]*cfg.bag[1];matrices[kc]=fx;matrices[kc+4]=0;matrices[kc+8]=fz;matrices[kc+1]=0;matrices[kc+5]=1;matrices[kc+9]=0;matrices[kc+2]=-fz;matrices[kc+6]=0;matrices[kc+10]=fx}}
 function update(ordered,high,time,medium=0){
  if(!ready){old.mode=batch.mode;old.freeze=batch.freeze;return old.update(ordered,high,time,medium)}
  const n=ordered.length;if(n>W)throw Error('People budget exceeded')
  old.mesh.visible=false
  for(const id of IDS)for(const t of M[id].tiers)t.n=0
  for(const l of [3,4]){const F=far6[l];F.rows.fill(-1,0,F.used*F.S*4);F.n=F.tris=0;F.num.fill(0)}
  let tris=0,calls=0;const seen=[0,0,0,0,0]
  for(let j=0;j<n;j++){const a=ordered[j],id=model(a)
   if(!batch.freeze){carry(a,time);solve(a,time,matrices,j,styles);tune(a,j,time)}
   const px=(a.screenHeight||0)/ease;let l=a.tier6??4;while(l>0&&px>=cfg.up[l-1])l--;while(l<4&&px<cfg.down[l])l++;a.tier6=l;seen[l]++ // 화면 키만 보고 정함. 오를 때와 내릴 때 문턱이 달라 깜빡이지 않음
   const t=M[id].tiers[l];if(l>2){const F=far6[l];if(t.n<F.H){F.rows[(t.n*F.S+M[id].Q)*4]=j;F.num[M[id].Q]=++t.n;F.tris+=t.tri;if(t.n>F.n)F.n=t.n}}else t.inst.array[t.n++]=j;const o=j*24,s=j*20,g=styles[s+18],prop=floor(g/2)%8,seated=(g%1)*4,tote=floor(g/256)%2,phone=g>=512
   const two6=a.z6||0;const clasp=!a.goal&&!tote&&(a.waitPose6===2||a.waitPose6===3||a.waitPose6===4)&&!a.target;const h=a.hand6||(a.hand6=[0,0,0,0]),ex=a.target?1:0,both=prop===1&&!(seated>.6&&a.state==='eat')
   const P2=!!(a.state==='eat'&&!both),sp=P2&&(prop===6),cp=P2&&prop===5,arms6=clasp&&a.waitPose6===2 // [오른손 쥠, 왼손 쥠, 오른손 비틂, 왼손 비틂] 비틂 + = 오른손 손등 위
   const goal=[tote?1:sp?1:cp?.3:prop===7?.35:two6>.5?.85:both?.3:0,phone?.15:cp?1:sp?.35:prop===7?.85:two6>.5?.85:both?.3:0,
    two6>.5?-.25:both||ex?-1.15:prop===3?-.7:sp?0:cp?.45:arms6?0:clasp||a.state==='cook'?1.2:.12,two6>.5?.25:both||ex?1.15:phone?0:prop===3?.7:cp?0:sp?-.6:arms6?0:clasp||a.state==='cook'?-1.2:-.12]
   const f=batch.freeze?0:min(1,max(0,time-(a.t6??-9))*9);a.t6=time;for(let k=0;k<4;k++)h[k]+=(goal[k]-h[k])*f
   per[o]=j;per[o+1]=styles[s+11];per[o+2]=seated;per[o+3]=h[2];per[o+4]=0;per[o+5]=0;per[o+6]=h[0];per[o+7]=h[1]
   let c=wear(a);if(D.models[id].paint&&a.role==='guest'&&!a.paint6){const f=D.models[id].ref,v=.90+.16*hash(a,6);c=a.wear6=c.slice();for(let i=0;i<3;i++){c[6+i]=f[1][i]*(v+(1-v)*.25*i);c[9+i]=f[2][i]*(.85+.3*hash(a,7))}a.paint6=1}for(let q=0;q<4;q++)for(let i=0;i<3;i++)per[o+8+q*4+i]=c[q*3+i];per[o+11]=a.role==='guest'&&cfg.guestTint?1:0;per[o+15]=h[3];per[o+23]=a.t7||0}
  for(const id of IDS)M[id].tiers.forEach((t,l)=>{if(t.mesh)t.mesh.visible=t.n>0;if(!t.n)return;tris+=t.n*t.tri;if(l>2)return;t.g.instanceCount=t.n;calls+=t.calls;t.inst.updateRange.count=t.n;t.inst.needsUpdate=true})
  for(const l of [3,4]){const F=far6[l];F.mesh.visible=F.n>0;F.used=max(F.n,1);if(F.n){F.rowT.needsUpdate=true;calls+=F.many()?1:F.num.reduce((n,x)=>n+(x>0),0)}}
  // 세모가 몫을 넘으면 문턱 전체를 천천히 올림(누구를 고를지 순위를 매기지 않음 → 화면을 밀어도 사람이 안 바뀜)
  ease=tris>cfg.budget?min(3,ease*1.04):tris<cfg.budget*.6?max(1,ease/1.01):ease
  if(n&&!batch.freeze){batch.solveCount+=n;data.needsUpdate=true}
  perT.needsUpdate=ward.needsUpdate=true
  pc[0]=high;pc[1]=medium;pc[2]=n-high-medium;props.visible=n>0;props.count=n;pm[1].uniforms.block.value=high;pm[2].uniforms.block.value=high+medium
  for(let i=0;i<3;i++){pm[i].visible=pc[i]>0;if(pc[i]){calls++;tris+=pc[i]*pg[i][1]/3}}
  return {near:seen[0]+seen[1],mid:seen[2],far:seen[3]+seen[4],tiers:seen,triangles:tris,calls,fullCost:M[IDS[0]].tiers[1].tri,midCost:M[IDS[0]].tiers[2].tri,farCost:M[IDS[0]].tiers[3].tri}}
 const batch={mesh:group,full:old.full,mid:old.mid,far:old.far,data,styles,matrices,solve,update,max:W,mode:'normal',freeze:false,solveCount:0,loaded,models:M,props}
 return batch}
