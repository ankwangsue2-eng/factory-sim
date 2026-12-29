/* AN'S 옷장 34.1 · ci/17 · 원본 24관절 고정 정밀도 · classic */
;(function(G,W){
'use strict'
if(W.attach)return
const fast42=W.fast42
const mem44=()=>G.ANS_MEMORY39===true&&G.ANS_MEM44!==false
const N=6,NC=15
const V=(n)=>'guest_'+String(n).padStart(2,'0')
const seed=W.hash
function sourceFor(p,has){
 const q=seed(p.seed+' donor'),woman=p.누구==='여',child=p.아이,coat=p.겉옷&&p.상태!=='팔걸이',warm=p.계절==='여름',skirt=p.아래?.형==='치마'
 const choose=(l,k=q)=>{let names=l.map(v=>typeof v==='number'?V(v):v).filter(has);return names[k%names.length]}
 let body=p.제복
 if(!body){
   if(child)body=p.계절==='겨울'&&coat?p.얼굴:skirt?choose([3,5]):choose([9,12,18])
   else if(coat&&p.겉옷.형==='패딩')body=choose(woman?[6,13,11]:[2,8])
   else if(coat&&p.겉옷.형==='코트')body=choose(woman?[1,6,15,19,26]:[7,14,16])
   else if(coat)body=choose(woman?(skirt?[5,3]:[9,15,17]):[4,12,18,20])
   else if(woman)body=choose(skirt?[3,5]:warm?[9]:[9,17])
   else body=choose(warm?[12,18,4]:[4,12,18,20,27])
 }
 if(!has(body))body=has(p.몸)?p.몸:'guest_01'
 const isBoot=p.신발?.형==='부츠',isRun=p.신발?.형==='운동화'
 let shoe=child?(has(p.얼굴)?p.얼굴:body):p.제복||choose(woman?(isBoot?[1,3,6]:isRun?[9,15,17]:[5,9,15]):isBoot?[14,20]:isRun?[2,12,18]:[4,10,16],seed(p.seed+' shoe'))
 if(p.커플룩)shoe=choose(isBoot?[1,6]:isRun?[9,12]:[4,10],seed(p.커플+' shared shoes'))
 if(!has(shoe))shoe=body
 const face=has(p.얼굴)?p.얼굴:body
 // 옷에 캡이 붙어 있는 매점·식당 직원은 그 캡에 맞는 제 머리를 씀(남의 머리를 씌우면 캡을 뚫고 나왔음)
 const hair=body==='cinema'?body:has(p.머리.원형)?p.머리.원형:face
 return [body,face,hair,shoe]
}
const linear=i=>Math.pow(i/255,2.2)
function fill(color,a,i,w=0){a[i]=linear(color>>16&255);a[i+1]=linear(color>>8&255);a[i+2]=linear(color&255);a[i+3]=w}
function palette(p){
 const o=new Float32Array(NC*4),top=p.윗옷,out=p.겉옷,coat=out&&p.상태!=='팔걸이',cloth=coat?out:top
 const sw=(k,x)=>{if(!x)return;fill(x.색,o,k*4,W.patterns.indexOf(x.무늬));fill(x.배색,o,k*4+4,x.간격)}
 sw(0,cloth);sw(2,p.아래);sw(4,top)
 fill(p.머리.색,o,24,p.체형);fill(p.신발.색,o,28,p.신발.형==='운동화'?1:p.신발.형==='부츠'?2:0)
 fill(p.신발.배색,o,32,p.직원?1:0)
 fill(p.가방?.색||0,o,36,p.상태==='열림'?1:0)
 fill(p.소품?.색||0,o,40,cloth?.두께||0)
 fill(out?.색||0,o,44,(!coat&&top?.형==='반팔')?1:0)
 fill(p.가방?.배색||0,o,48,p.계절==='겨울'?1:0)
 fill(out?.배색||0,o,52,coat?1:0)
 G.ANS_CLOTH40?.palette(p,o)
 return o
}
function uniforms(T,w,h){
 const a=new Float32Array(4*w*h),map=new T.DataTexture(a,w,h,T.RGBAFormat,T.FloatType)
 map.magFilter=map.minFilter=T.NearestFilter;map.needsUpdate=true
 return {a,map}
}
function shader(original,donors){
 let v=original.vertexShader,f=original.fragmentShader
 const one=(s,r,t)=>{if(s.indexOf(r)<0)throw Error('ci/17 옷장 셰이더 접점 확인 '+r);return s.replace(r,t)}
 const varying='\nuniform highp sampler2D fabric34; varying vec3 bind34;varying vec4 tag34;\n'
 v=one(v,'attribute float iR;',varying+'attribute float iR;')
 v=one(v,'ivec2(z,int(aS+.5))','ivec2(z,int(floor(aS/6.)))')
 v=one(v,'int cls=int(aN.w',`
 int row34=int(RR+.5);
 vec4 hair34=texelFetch(fabric34,ivec2(6,row34),0);
 iA.y*=hair34.w;
 int raw34=int(aC.a*255.+.5);
 int mat34=(raw34%128)/10;
 vec4 state34=texelFetch(fabric34,ivec2(11,row34),0);
 vec4 acc34=texelFetch(fabric34,ivec2(10,row34),0);
 bool extra34=aS>=${donors*N}.0;
 bind34=p;
 int cls=int(aN.w`)
 v=one(v,'p+=d*k;',`p+=d*k;
 if(!extra34&&mat34==2&&abs(texelFetch(fabric34,ivec2(14,row34),0).x-aS)<.1){
    p.xz*=.994; p.y-=.0007;
 }
 bool cloth34=(mat34==3||mat34==4);
 bool arm34=cls==2||cls==3;
 if(!extra34 && (cloth34||mat34==7) && p.y>.38 && p.y<1.44){
   float t=acc34.w*.45*smoothstep(.42,.81,p.y)*(1.-smoothstep(1.23,1.40,p.y));
   if(arm34){
    float ax=cls==2?-.169:.169;
    float d0=(state34.w>.5?-.23:0.)*(1.-smoothstep(1.03,1.25,p.y));
    vec2 s=vec2(p.x-ax,p.z+.004);s*=1.+d0+t*8.;p.x=ax+s.x;p.z=s.y-.004;
   }else if(abs(p.x)<.36){
    p.x*=1.+t*3.;p.z*=1.+t*4.;
   }
 }
 `)
 v=one(v,'if(cls>=2){','if(cls>=2&&cls<=5){')
 v=one(v,'if(cls==2||cls==3){',`if(extra34&&cls==7){
    float u=aW.y,hi=smoothstep(.775,.927,p.y),lo=1.-smoothstep(.419,.570,p.y),seat=clamp(iA.z,0.,1.);
    float k0=(1.-hi)*(1.-seat);
    bone(0,p+d*seat,n,hi+(1.-hi)*seat,P,N);
    bone(3,p,n,k0*(1.-lo)*(1.-u),P,N);
    bone(6,p,n,k0*(1.-lo)*u,P,N);
    bone(4,p,n,k0*lo*(1.-u),P,N);
    bone(7,p,n,k0*lo*u,P,N);
 }else if(extra34&&cls==8){
    bone(14,p,n,1.,P,N);
 }else if(cls==2||cls==3){`)
 const st=v.indexOf(' if(iT.w>.5&&zone>0'),ed=v.indexOf(' vC=c;vT',st)
 if(st<0||ed<st)throw Error('ci/17 옷장 표면 인식 오류')
 v=v.slice(0,st)+`
 float idx34=floor(aS/6.);
 vec4 shoe34=texelFetch(fabric34,ivec2(7,row34),0);
 vec4 sole34=texelFetch(fabric34,ivec2(8,row34),0);
 float show34=0.;
 if(!extra34&&zone==7&&arm34&&state34.w>.5&&bind34.y<1.1){c=vec3(.80,.52,.36);}
 if(extra34){
  vec3 factor=zone==1?texelFetch(fabric34,ivec2(9,row34),0).rgb:zone==2?acc34.rgb:zone==3?state34.rgb:zone==4?texelFetch(fabric34,ivec2(12,row34),0).rgb:zone==5?texelFetch(fabric34,ivec2(13,row34),0).rgb:vec3(1.);
  c*=factor;
 }else if(zone==2||zone==6||((cloth34||zone==5)&&sole34.w<.5)){
  vec3 fc=REF(zone);float lum=dot(c,vec3(.3,.55,.15))/max(.004,dot(fc,vec3(.3,.55,.15)));
  if(zone==2)c=hair34.rgb*clamp(lum,.36,2.3);
  else if(zone==6)c=shoe34.rgb*clamp(lum,.42,1.9);
  else{c=vec3(clamp(lum,.46,1.7));show34=zone==5?2.:1.;}
 }
 tag34=vec4(float(row34),show34,extra34?aT.y*1.024:(arm34?1.:0.),extra34?-1.-floor(aT.x*64.+.5):float(zone));
 `+v.slice(ed)
 v=one(v,'mod(aS,grid.x),floor(aS/grid.x)','mod(idx34,grid.x),floor(idx34/grid.x)')
 f=one(f,'void main(){',varying+`
 float band34(float t,float d){
   float e=min(.24,fwidth(t)*.5+.012);
   return (1.-smoothstep(d-e,d+e,abs(fract(t)-.5)))*(1.-smoothstep(.28,1.,fwidth(t)));
 }
 vec3 weave34(int r,int i,vec2 p){
  vec4 A=texelFetch(fabric34,ivec2(i,r),0),B=texelFetch(fabric34,ivec2(i+1,r),0);
  vec2 uv=p/max(.003,B.w);
  float a=0.;int t=int(A.w+.5);
  if(t==1)a=band34(uv.y,.12)*.80;
  if(t==2)a=band34(uv.x,.06)*.44;
  if(t==3)a=.28*band34(uv.y,.14)+.20*band34(uv.x,.13)+.2*band34(uv.x+.245,.022);
  if(t==4)a=.76*(1.-smoothstep(.066,.128,length(fract(uv)-.5)))*(1.-smoothstep(.18,.54,fwidth(uv.y)));
  if(t==5)return A.rgb*(1.-band34(uv.x,.13)*.19);
  if(t==6)return A.rgb*(1.-band34(uv.y+.04*cos(2.*uv.x),.031)*.44+band34(uv.y+.2,.14)*.08);
  if(t==7)a=smoothstep(1.12,1.123,p.y)*.83;
  if(t==8)a=band34(uv.y+abs(fract(uv.x)-.5),.12)*.24;
  if(t==9){
   vec2 w=fract(uv+vec2(.5*mod(floor(uv.y),2.),0.))-.5;
   a=(1.-smoothstep(.105,.165,length(w)+.038*cos(5.*atan(w.y,w.x))))*.8;
  }
  return mix(A.rgb,B.rgb,clamp(a,0.,.85));
 }
 void main(){`)
 f=one(f,'vec4 t=texture2D(map,vT.xy);',`vec4 t=tag34.w<-.5?vec4(1.):texture2D(map,vT.xy);`)
 f=one(f,'vec3 c=al*',`
 int r34=int(tag34.x+.5);
 if(tag34.w< -1.5){
   int tp=int(-tag34.w-.5);
   vec2 m=vec2(bind34.x+.29*bind34.z,bind34.y)/max(.007,tag34.z);
   if(tp==1||tp==3||tp==6)al*=1.-.3*band34(m.y,tp==6?.045:.135);
   if(tp==2||tp==3||tp==5)al*=1.-.27*band34(m.x,.103);
   if(tp==4||tp==9)al=mix(al,vec3(.76,.72,.62),.6*(1.-smoothstep(.065,.12,length(fract(m)-.5))));
   if(tp==8)al*=.96+.08*cos((m.x+abs(fract(m.y)-.5))*6.28);
 }
 if(tag34.y>.5){
  vec2 s=vec2(bind34.x+.29*bind34.z,bind34.y);
  bool top=tag34.y<1.5;
  vec3 dye=weave34(r34,top?0:2,s);
  if(top){
    vec4 pack34=texelFetch(fabric34,ivec2(9,r34),0);
    bool sleeve=tag34.z>.5;
    float f=abs(bind34.x);
    if(!sleeve&&pack34.w>.5&&bind34.z>0.){
      float pl=.043+.33*max(0.,bind34.y-1.13)+.045*max(0.,1.-bind34.y);
      if(f<pl)dye=weave34(r34,4,s);
      else if(f<pl+.007)dye*=.54;
      else if(f<pl+.013)dye*=1.16;
    }
    if(sleeve&&texelFetch(fabric34,ivec2(11,r34),0).w>.5){
      if(bind34.y<1.169){dye=vec3(.845,.568,.422);al=mix(al,vec3(.99),.73);}
      else if(bind34.y<1.182)dye*=.63;
    }
  }
  al*=dye;
 }else if(abs(tag34.w-6.)<.1){
   vec4 sole=texelFetch(fabric34,ivec2(8,r34),0),shoe=texelFetch(fabric34,ivec2(7,r34),0);
   if(bind34.y<.024||abs(bind34.y-.058)<.007&&shoe.w>.5&&shoe.w<1.5)al=sole.rgb;
 }
 if(abs(tag34.w-7.)<.1&&tag34.z>.5&&bind34.y<1.14&&texelFetch(fabric34,ivec2(11,r34),0).w>.5){al=vec3(.68,.40,.27);}
 vec3 c=al*`)
 return [v,f]
}
function accessories(T){
 const out={},PI=Math.PI,v=(...a)=>new T.Vector3(...a)
 let bag
 function begin(s){bag=out[s]=[]}
 function add(j,g,tint,color){
  const o=W.part(j,g,color??(tint?0xe3e3e3:0xc19b5e));o.tint=tint;bag.push(o);g.dispose()
 }
 function orb(j,s,x,y,z,w,h,d,c,rot=0){
  const g=new T.SphereGeometry(1,14,8)
  g.scale(w,h,d);if(rot)g.rotateZ(rot);g.translate(x,y,z);add(j,g,s,c)
 }
 function line(j,s,r,P,c,n=13){
  const path=new T.CatmullRomCurve3(P.map(p=>v(...p)))
  add(j,new T.TubeGeometry(path,n,r,6,false),s,c)
 }
 function patch(j,s,x,y,z,w,h,d,c,angle=0){
  const a=new T.Shape(),r=Math.min(.021,w*.36,h*.36)
  a.moveTo(r,0);a.lineTo(w-r,0);a.quadraticCurveTo(w,0,w,r);a.lineTo(w,h-r);a.quadraticCurveTo(w,h,w-r,h)
  a.lineTo(r,h);a.quadraticCurveTo(0,h,0,h-r);a.lineTo(0,r);a.quadraticCurveTo(0,0,r,0)
  const g=new T.ExtrudeGeometry(a,{depth:d,bevelSegments:1,bevelSize:.003,bevelThickness:.002,curveSegments:3})
  g.translate(-w/2,-h/2,-d/2);g.rotateZ(angle);g.translate(x,y,z);add(j,g,s,c)
 }
 begin('크로스')
 line(1,1,.011,[[-.127,1.29,-.08],[-.122,1.38,.012],[-.104,1.33,.116],[.021,1.184,.161],[.152,1.011,.141],[.167,.948,.127]])
 patch(0,1,.146,.89,.137,.204,.153,.063,0xe7e7e7,-.09)
 patch(0,1,.146,.919,.173,.20,.079,.014,0xfafbff,-.09)
 patch(0,0,.144,.886,.187,.026,.021,.009)
 line(1,1,.009,[[-.128,1.35,-.063],[-.047,1.216,-.14],[.09,1.04,-.123],[.165,.903,.10]])
 begin('배낭')
 patch(1,1,0,1.143,-.176,.252,.352,.122)
 patch(1,1,0,1.056,-.25,.214,.137,.047,0xd1d1d1)
 line(1,4,.004,[[-.095,1.099,-.275],[0,1.109,-.277],[.095,1.099,-.275]])
 for(let d of [-1,1])line(1,1,.016,[[.08*d,1.285,-.17],[.107*d,1.391,.012],[.115*d,1.265,.117],[.124*d,1.098,.107],[.151*d,1.048,-.145]])
 begin('토트')
 for(let z of [-.032,.032])line(1,1,.008,[[.215,.974,z-.083],[.17,1.29,z-.067],[.164,1.35,z],[.201,1.243,z+.09],[.224,.974,z+.096]])
 patch(0,1,.239,.863,.055,.118,.274,.205)
 patch(0,1,.24,.961,.164,.12,.063,.014,0xc6c6c6)
 patch(0,0,.238,.943,.176,.022,.018,.008)
 begin('안경')
 for(let j of [-1,1]){
  let g=new T.TorusGeometry(.032,.00265,5,18);g.scale(1,.79,1);g.translate(.036*j,1.565,.128);add(2,g,2)
  line(2,2,.0026,[[.066*j,1.57,.128],[.078*j,1.575,.078],[.086*j,1.562,.012]],undefined,6)
 }
 line(2,2,.0026,[[-.008,1.567,.129],[0,1.571,.134],[.008,1.567,.129]],undefined,5)
 begin('모자')
 orb(2,2,0,1.662,-.004,.115,.082,.124)
 orb(2,2,0,1.642,.111,.099,.009,.075,0xcbcbcb)
 orb(2,2,0,1.744,-.004,.011,.006,.011,0xeaeaea)
 line(2,2,.006,[[-.109,1.655,-.034],[-.088,1.645,.069],[0,1.644,.119],[.088,1.645,.069],[.109,1.655,-.034]],0xaaaaaa)
 begin('목도리')
 for(let j=0;j<3;j++){
   let g=new T.TorusGeometry(.104,.031,7,22);g.scale(1.02,.97,1);g.rotateX(PI*.5);g.rotateZ((j-1)*.15);g.translate(0,1.382+j*.022,.01);add(21,g,2,j===1?0xcfcfcf:0xeaeaea)
 }
 patch(1,2,-.048,1.251,.154,.079,.295,.024,0xdfdfdf,-.116)
 for(let n=-2;n<3;n++)line(1,2,.004,[[-.063+n*.016,1.114,.155],[-.063+n*.016,1.08,.147]],0xc5c5c5,2)
 begin('팔걸이')
 // Slip over the left forearm. The local garment follows lower-arm bone 13 during a reach.
 for(let j of [-1,1]){
   const x=.171+j*.065
   patch(13,3,x,.737,.039,.081,.39,.176,j>0?0xdadada:0xececec,j*.05)
   line(13,5,.006,[[x-.035,.562,.127],[x,.553,.131],[x+.035,.558,.123]],0xdddddd,7)
 }
 orb(13,3,.174,.916,.026,.112,.082,.113)
 for(let j=0;j<3;j++)orb(13,0,.257,.838-.088*j,.13,.008,.008,.005)
 return out
}
// Keep r147's (C-B) x (A-B), float32 stores and normalization. Bind positions
// for quantization below still use the author's original precision.
function normals42(pos,ix){
 const P=pos instanceof Float32Array?pos:new Float32Array(pos),N=new Float32Array(P.length)
 for(let t=0;t<ix.length;t+=3){
  const a=ix[t]*3,b=ix[t+1]*3,c=ix[t+2]*3
  const x=P[c]-P[b],y=P[c+1]-P[b+1],z=P[c+2]-P[b+2],u=P[a]-P[b],v=P[a+1]-P[b+1],w=P[a+2]-P[b+2]
  const r=y*w-z*v,s=z*u-x*w,h=x*v-y*u
  N[a]+=r;N[a+1]+=s;N[a+2]+=h
  N[b]+=r;N[b+1]+=s;N[b+2]+=h
  N[c]+=r;N[c+1]+=s;N[c+2]+=h
 }
 for(let j=0;j<P.length;j+=3){
  const x=N[j],y=N[j+1],z=N[j+2],v=1/(Math.sqrt(x*x+y*y+z*z)||1)
  N[j]=x*v;N[j+1]=y*v;N[j+2]=z*v
 }
 return N
}
// Exact round trip through the original linear colour buffers (M uses float32).
const dyeM42=new Uint8Array([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250]),dyeW42=new Uint8Array([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,239,240,241,242,243,244,245,246,247])
function shade42(x){
 return Number.isInteger(x)&&x>=0&&x<=255?dyeW42[x]:Math.round(255*Math.pow(Math.min(1,Math.max(0,x/263))**2.2,1/2.2))
}
function pack42(g,q,vo,slot,io){
 const A=g.attributes,P=A.aP.array,C=A.aC.array,N=A.aN.array,M=A.aM.array,J=A.aJ.array,R=A.aW.array,S=A.aS.array
 const pos=q.position,ix=q.index,norm=normals42(pos,ix),col=W.color(q.색??0xffffff),tint=10*(q.tint??0),joint=q.관절
 const rgb=q.rgb42,packed=q.hex42,linear=q.color,out=g.index.array
 for(let i=0,p=0;i<pos.length;i+=3,p++){
  const j=vo+p,b=4*j,t=j*3
  let x=norm[i],y=norm[i+1],z=norm[i+2],d=1/(Math.abs(x)+Math.abs(y)+Math.abs(z)||1)
  x*=d;y*=d
  if(z<0){const ox=x;x=(1-Math.abs(y))*Math.sign(x||1);y=(1-Math.abs(ox))*Math.sign(y||1)}
  N[b]=Math.round((x+1)*127.5);N[b+1]=Math.round((y+1)*127.5)
  P[t]=Math.round(pos[i]*16000);P[t+1]=Math.round(pos[i+1]*16000);P[t+2]=Math.round(pos[i+2]*16000)
  if(packed){
   const h=packed[p];C[b]=dyeM42[h>>16&255];C[b+1]=dyeM42[h>>8&255];C[b+2]=dyeM42[h&255]
  }else if(rgb){
   C[b]=shade42(rgb[i]);C[b+1]=shade42(rgb[i+1]);C[b+2]=shade42(rgb[i+2])
  }else if(linear){
   for(let a=0;a<3;a++)C[b+a]=Math.round(255*Math.pow(linear[i+a],1/2.2))
  }else{C[b]=col>>16;C[b+1]=col>>8;C[b+2]=col}
  C[b+3]=tint;M[b]=193;M[b+2]=255;R[b]=255;J[b]=joint;S[j]=slot
 }
 for(let t=0;t<ix.length;t++)out[io+t]=vo+ix[t]
}
// Only typed arrays are retained. Never pin an actor, an atlas, or a floor.
// Pack local indices at 16 bits when possible, then restore the original
// 32-bit stream (including part order) while joining pieces.
const shared42=new Map(),limit42=(/Android|iPhone|iPad|Mobi/i.test(navigator.userAgent)?10:24)*1024*1024/* 3 MB 였을 때는 층을 열 때마다 같은 조각을 풀고 또 풀었음(12/29) */
let bytes42=0,hits42=0,miss42=0,baked42=0
// Shared hot blocks. A 16-bit colour index refers to the same point for all
// dyes of a pattern. The packed catalogue is optional and never blocks entry.
function remember42(key,b){
 if(b.size>limit42)return b
 while(shared42.size>=1152||bytes42+b.size>limit42){
  const oldest=shared42.keys().next().value
  bytes42-=shared42.get(oldest).size;shared42.delete(oldest)
 }
 bytes42+=b.size;shared42.set(key,b)
 return b
}
function recent42(k){
 const a=shared42.get(k)
 if(a){shared42.delete(k);shared42.set(k,a)}
 return a
}
// 옷본 조각을 딴 줄기가 한꺼번에 풀어 준 판(3,762 조각 = 14 MB). 오면 글자로 된 원본(5 MB)은 놓고, 조각은 여기서 베껴 씀(12/30)
let pre48=null
W.pieces48=()=>{const n=W.baked42.parts.length,at=new Uint32Array(n+1),L=[];for(let i=0;i<n;i++){const u=bytesAt42(i);L.push(u);at[i+1]=at[i]+u.length}const u=new Uint8Array(at[n]);L.forEach((b,i)=>u.set(b,at[i]));return {at,u}}
W.take48=q=>{if(q&&W.baked42&&q.at.length===W.baked42.parts.length+1){pre48=q;W.baked42.parts.length=0}}
function bytesAt42(id){
 const hit=recent42(id)
 if(hit)return hit.u
 if(pre48){const u=pre48.u.slice(pre48.at[id],pre48.at[id+1]);remember42(id,{u,size:u.length+320});return u}
 const encoded=W.baked42.parts[id]
 const b=encoded instanceof Uint8Array?encoded:Uint8Array.fromBase64?Uint8Array.fromBase64(encoded):null
 let raw=b
 if(!raw){
  const str=atob(encoded);raw=new Uint8Array(str.length)
  for(let i=0;i<raw.length;i++)raw[i]=str.charCodeAt(i)
 }
 const head=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
 const stride=raw[0],mode=raw[1],n=head.getUint32(2,true),ref=head.getUint16(6,true)
 if(!stride||stride>6||mode>2||n%stride||n>524288||ref>id)throw Error('옷본 블록 머리')
 const tmp=new Uint8Array(n)
 let p=8,j=0
 function count(v){
  if(v===15){let d;do{d=raw[p++];v+=d}while(d===255)}
  return v
 }
 while(p<raw.length){
  const tok=raw[p++],l=count(tok>>4)
  if(l<48)for(let e=p+l;p<e;)tmp[j++]=raw[p++];else{tmp.set(raw.subarray(p,p+l),j);p+=l;j+=l}
  if(p===raw.length)break
  const d=raw[p++]|raw[p++]<<8,end=j+4+count(tok&15)
  if(!d||d>j||end>n)throw Error('옷본 복사 범위')
  while(j<end){tmp[j]=tmp[j-d];j++}
 }
 if(j!==n||p!==raw.length)throw Error('옷본 길이')
 let u=tmp
 if(mode){
  u=new Uint8Array(n)
  let x=0,k=0
  for(let a=0;a<stride;a++)for(let i=a;i<n;i+=stride){
   const y=tmp[k++];u[i]=mode===2?(x+=y):y
  }
 }
 if(ref){
  const base=bytesAt42(ref-1)
  if(base.length!==n)throw Error('옷본 바탕 길이')
  for(let i=0;i<n;i++)u[i]^=base[i]
 }
 // LRU 퇴출 뒤에도 같은 압축 원본으로 복원한다. 쓴 조각만 문자열을 버린다.
 if(mem44()&&typeof encoded==='string')W.baked42.parts[id]=raw
 remember42(id,{u,size:n+320})
 return u
}
if(fast42)W.index45=id=>{
 const hit=recent42(id)
 if(hit?.ix45)return hit.ix45
 const view=new Uint16Array((hit?.u||bytesAt42(id)).buffer)
 const stored=shared42.get(id)
 if(stored)stored.ix45=view
 return view
}
function read42(row){
 const get=bytesAt42,u16=i=>new Uint16Array(get(i).buffer)
 const ix=u16(row[0]),P=new Int16Array(get(row[1]).buffer),n=P.length/3
 const A={aP:P,aD:new Int16Array(get(row[2]).buffer),aN:get(row[3]),aW:get(G.Outfit36?row[9]:row[4]),
  aM:get(row[5]),aJ:get(row[6]),aT:u16(row[7]),aC:get(row[8])}
 if(!G.ANS_CLOTH40){
  A.aT=A.aT.slice()
  for(let i=0;i<A.aT.length;i+=2)A.aT[i]&=~1023
 }
 const palette=row[10]>=0?u16(row[10]):null
 return {n,ix,data:A,palette,levels45:row}
}
function piece42(T,plan){
 const row=plan.row48||W.baked42?.rows[plan.key42]
 if(row){
  try{const b=read42(row);baked42++;return b}
  catch(e){if(plan.row48)throw e;W.baked42=null;console.warn('옷본 표를 읽지 못해 원래 재단을 사용합니다',e)}
 }
 const key=(G.ANS_CLOTH40?'1':'0')+':'+(G.Outfit36?'1':'0')+':'+plan.key42
 let b=recent42(key)
 if(b){hits42++;return b}
 miss42++
 const g=customBlock(T,plan.make42(),0),n=g.attributes.aP.count,ix=n<65536?new Uint16Array(g.index.array):g.index.array
 b={n,ix,size:ix.byteLength+1024+key.length*2,data:{}}
 for(const [id,a] of Object.entries(g.attributes))if(id!=='aS'){
  b.data[id]=a.array;b.size+=a.array.byteLength
 }
 return remember42(key,b)
}
// 옷본 한 조각에서 base 벌부터 더 성긴 벌까지가 쓰는 꼭짓점만 추림(그래픽카드에 안 그릴 점을 안 올림, 12/27).
// 같은 옷본·같은 벌은 모두가 함께 씀: keep = 남긴 점의 원래 번호, ix = 벌 번호 → 새 번호로 고친 세모 차례
const thin45=new Map()
function lean45(row,base){
 if(!base||!row||!(row[12+base]>=0))return null
 const ids=row.slice(12+base),key=row[1]+'/'+ids.join()
 let c=thin45.get(key)
 if(c)return c
 const mark=new Int32Array(bytesAt42(row[1]).length/6)
 for(const id of ids)for(const v of W.index45(id))mark[v]=1
 let n=0
 for(let i=0;i<mark.length;i++)if(mark[i])mark[i]=++n
 const keep=new Uint16Array(n),ix=new Map()
 for(let i=0;i<mark.length;i++)if(mark[i])keep[mark[i]-1]=i
 for(const id of ids)if(!ix.has(id))ix.set(id,Uint16Array.from(W.index45(id),v=>mark[v]-1))
 thin45.set(key,c={keep,ix})
 return c
}
function fitted42(T,plans,slot,base=0){
 const pieces=plans.map(p=>piece42(T,p)),cuts=pieces.map(b=>lean45(b.levels45,base))
 let n=0,k=0
 pieces.forEach((b,q)=>{if(cuts[q])n+=cuts[q].keep.length;else{n+=b.n;k+=b.ix.length}})
 const g=meshData(T,n,k),A=g.attributes,I=g.index.array
 A.aS.array.fill(slot)
 if(cuts.some(Boolean))g.userData.cuts45=cuts
 const wide45=2+(W.levels45?.length||4),parts45=g.userData.parts45=new Int32Array(wide45*pieces.length)
 let v=0,j=0
 for(let q=0;q<pieces.length;q++){
  const b=pieces[q],r=b.levels45,t=wide45*q,keep=cuts[q]?.keep,bn=keep?keep.length:b.n
  parts45[t]=v;parts45[t+1]=j;parts45[t+2]=keep?j:j+b.ix.length
  for(let l=1;l<wide45-2;l++)parts45[t+2+l]=r?r[12+l]??-1:-1
  for(const id in b.data){
   const a=A[id]
   if(id==='aC'&&b.palette){
    const dst=new Uint32Array(a.array.buffer),src=new Uint32Array(b.data.aC.buffer)
    if(keep)for(let i=0;i<bn;i++)dst[v+i]=src[b.palette[keep[i]]]
    else for(let i=0;i<bn;i++)dst[v+i]=src[b.palette[i]]
   }else if(keep){
    const dst=a.array,src=b.data[id],w=a.itemSize
    for(let i=0,to=v*w;i<bn;i++)for(let c=0,at=keep[i]*w;c<w;c++)dst[to++]=src[at++]
   }else a.array.set(b.data[id],v*a.itemSize)
  }
  if(!keep)for(let i=0;i<b.ix.length;i++)I[j++]=v+b.ix[i]
  const ink=plans[q].inks42
  if(ink){
   const c=A.aC.array
   for(let a=4*v,end=4*(v+bn);a<end;a+=4)if(c[a+3]){
    const h=ink[c[a+3]/10]
    c[a]=h>>16;c[a+1]=h>>8;c[a+2]=h;c[a+3]=0
   }
  }
  v+=bn
 }
 return g
}
// 딴 줄기(crew48.js)용: 옷본 표에 다 있는 사람들의 옷을 한 판에 이어 만듦. 한 사람씩 만든 것(fitted42)과 같은 값
if(fast42)W.cloth48=(T,{list,slot,base})=>{
 const made=list.map(parts=>{try{return fitted42(T,parts.map(([row,inks42])=>({row48:row,inks42})),slot,base)}catch(e){return null}})
 let n=0,k=0;for(const g of made)if(g){n+=g.attributes.aP.count;k+=g.index.count}
 const all=meshData(T,n,0).attributes,data={},size={},index=new Uint32Array(k);let v=0,i=0
 for(const id in all){data[id]=all[id].array;size[id]=all[id].itemSize}
 const people=made.map(g=>{
  if(!g)return null
  const c=g.attributes.aP.count,m=g.index.count
  for(const id in data)data[id].set(g.attributes[id].array,v*size[id])
  index.set(g.index.array,i)
  const q={v,n:c,i,k:m,parts45:g.userData.parts45,cuts45:g.userData.cuts45?.map(c=>c&&{ix:c.ix})||null}
  v+=c;i+=m;return q
 })
 return {base,data,size,index,people}
}
if(fast42)W.stats42=()=>({bytes:bytes42,entries:shared42.size,hits:hits42,misses:miss42,baked:baked42})

// The first active list is always built synchronously. On later FLOOR updates
// unpack only independent catalogue blocks. Never reserve a face, change a
// wardrobe profile, or leave an incomplete character in a render stream.
function warmer42(batch,ids,book){
 let owner=0,serial=0,season=null,i=0,plans=null,job=0,ids42=null,k=0
 const rosters=new WeakMap()
 const seen=new WeakSet()
 let prior=-1
 return function warm(list,frame){
  if(batch.stream37&&batch.stream37!=='FLOOR'||!W.baked42||!W.fabric42||prior===frame)return
  prior=frame
  const e=G.People6?.live,people=e?.sim?.roster
  if(!people||!people.length)return
  for(const a of list)seen.add(a)
  if(!rosters.has(people))rosters.set(people,++serial)
  if(owner!==rosters.get(people)||season!==book.season){
   owner=rosters.get(people);season=book.season;i=0;plans=ids42=null
   return
  }
  const end=performance.now()+1.6
  for(let steps=0;steps<36&&performance.now()<end;steps++){
   if(ids42){
    const id=ids42[k++]
    if(id>=0&&!shared42.has(id))bytesAt42(id)
    if(k>=ids42.length)ids42=null
   }else if(plans){
    const plan=plans[job++]
    if(plan){
     const row=W.baked42.rows[plan.key42]
     if(row){ids42=row.slice(0,11);k=0}
    }else plans=null
   }else{
    if(i>=people.length)return
    const a=people[i++],p=a.look34||ids.get(a)
    if(seen.has(a)||!p?.맞춤||p.맞춤==='K'||p.계절!==season)continue
    plans=W.fabric42(p);job=0
   }
  }
 }
}
// Display forms keep their original floating-point colours and vertex lighting.
// Only the final index stream changes. The retained vertices are source vertices.
if(fast42)W.formIndex42=function(plan){
 const row=W.baked42?.rows[plan.key42]
 if(!row)return null
 if(row[12]>=0)return new Uint16Array(bytesAt42(row[12]).buffer)
 return null
}
function staticExtras42(L){
 let n=0,k=0
 for(const o of L){n+=o.position.length/3;k+=o.index.length}
 const x=new Float64Array(3*n),normal=new Float32Array(3*n),joint=new Uint8Array(n),tint=new Uint8Array(n),rgb=new Uint8Array(3*n),ix=new Uint32Array(k)
 let v=0,j=0
 for(const o of L){
  const pos=o.position,c=W.color(o.색??0xffffff),l=pos.length/3
  x.set(pos,v*3);normal.set(normals42(pos,o.index),v*3)
  joint.fill(o.관절,v,v+l);tint.fill(o.tint??0,v,v+l)
  for(let u=0;u<pos.length;u++)rgb[3*v+u]=o.color?Math.round(255*Math.pow(o.color[u],1/2.2)):c>>(16-8*(u%3))
  for(const a of o.index)ix[j++]=a+v
  v+=l
 }
 return {x,normal,joint,tint,rgb,ix}
}
function extraBlock(T,parts){
 if(fast42)return staticExtras42(parts)
 const x=[],ix=[],normal=[],joint=[],tint=[],rgb=[]
 for(let o of parts){
  const pos=o.position,n=x.length/3
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(Array.from(o.index));g.computeVertexNormals()
  const fn=g.attributes.normal
  for(let i=0;i<pos.length;i+=3){
    x.push(pos[i],pos[i+1],pos[i+2]);joint.push(o.관절);tint.push(o.tint??0)
    const c=W.color(o.색??0xffffff)
    if(o.color)for(let a=0;a<3;a++)rgb.push(Math.round(255*Math.pow(o.color[i+a],1/2.2)))
    else rgb.push(c>>16&255,c>>8&255,c&255)
    normal.push(fn.getX(i/3),fn.getY(i/3),fn.getZ(i/3))
  }
  for(let j of o.index)ix.push(j+n)
  g.dispose()
 }
 return {x,ix,normal,joint,tint,rgb}
}
function putExtras(g,b,o,slot,k,panel41=0){
 const A=g.attributes
 for(let i=0;i<b.joint.length;i++){
  const ix=i+o
  let x=b.normal[3*i],y=b.normal[3*i+1],z=b.normal[3*i+2],d=1/(Math.abs(x)+Math.abs(y)+Math.abs(z)||1)
  x*=d;y*=d
  if(z<0){const ox=x;x=(1-Math.abs(y))*Math.sign(x||1);y=(1-Math.abs(ox))*Math.sign(y||1)}
  const a=A.aN.array
  a[4*ix]=Math.round((x+1)*127.5);a[4*ix+1]=Math.round((y+1)*127.5)
  A.aJ.array[4*ix]=b.joint[i];A.aW.array[4*ix]=255
  for(let c=0;c<3;c++){
   A.aP.array[3*ix+c]=Math.round(b.x[3*i+c]*16000)
   A.aC.array[4*ix+c]=b.rgb[3*i+c]
  }
  A.aC.array[4*ix+3]=b.tint[i]*10
  A.aM.array[4*ix]=193;A.aM.array[4*ix+2]=255
  if(panel41)a[4*ix+3]=16*panel41
  A.aS.array[ix]=slot
 }
 for(let i=0;i<b.ix.length;i++)g.index.array[k+i]=o+b.ix[i]
}
// Quantize registered geometry once. Preserve the two clothing teams' optional bind weights
// and sitting offsets in staff6's usual attribute formats.
function meshData(T,n,k){
 const g=new T.BufferGeometry()
 for(const [id,C,s,norm] of [['aP',Int16Array,3,true],['aD',Int16Array,3,true],['aN',Uint8Array,4,true],['aC',Uint8Array,4,true],
   ['aW',Uint8Array,4,true],['aM',Uint8Array,4,true],['aJ',Uint8Array,4,false],['aT',Uint16Array,2,true],['aS',Uint16Array,1,false]])
    g.setAttribute(id,new T.BufferAttribute(new C(n*s),s,norm))
 g.setIndex(new T.BufferAttribute(new Uint32Array(k),1));return g
}
function edge(l,h,y){let v=Math.max(0,Math.min(1,(y-l)/(h-l)));return v*v*(3-2*v)}
function customBlock(T,chunks,slot,base=0){
 if(fast42&&chunks[0]?.make42)return fitted42(T,chunks,slot,base)
 const n=chunks.reduce((s,o)=>s+o.position.length/3,0),k=chunks.reduce((s,o)=>s+o.index.length,0)
 const g=meshData(T,n,k),A=g.attributes,joints=A.aJ.array,weights=A.aW.array,nrm=A.aN.array,material=A.aM.array,diff=A.aD.array,uv=A.aT.array
 let vo=0,io=0
 for(let part of chunks){
   const slot40=G.ANS_CLOTH40?.slot(part)||0
   if(fast42)pack42(g,part,vo,slot,io)
   else putExtras(g,extraBlock(T,[part]),vo,slot,io)
   const pos=part.position,count=pos.length/3
   const {skinWeight,skinIndex,blend34,rough34,seat,seat34,cls,bind}=part
   for(let i=0;i<count;i++){
    const p=3*i,r=4*i,j=i+vo,b=j*4
    let cl=cls?.[i]||0
    const x=pos[p],y=pos[p+1],z=pos[p+2],leg=x<0?3:6
    function skin(q1,w1,q2=0,w2=0,q3=0,w3=0,q4=0,w4=0){
     joints[b]=q1;joints[b+1]=q2;joints[b+2]=q3;joints[b+3]=q4
     weights[b]=Math.round(255*w1);weights[b+1]=Math.round(255*w2);weights[b+2]=Math.round(255*w3);weights[b+3]=Math.round(255*w4)
    }
    if(blend34){
      const w=blend34[r+2];skin(blend34[r],1-w,blend34[r+1],w)
      cl=blend34[r+3]
    }else if(skinIndex&&skinWeight){
      for(let a=0;a<4;a++){joints[b+a]=skinIndex[r+a];weights[b+a]=Math.round(skinWeight[r+a]*255)}
    }else if(bind==='arm'){
      const w=edge(1.254,1.399,y)*(.68+.32*edge(.175,.103,Math.abs(x))),right=part.관절===9
      skin(right?22:23,w,right?9:12,1-w);cl=right?2:3
    }else if(bind==='body'){
      const hi=edge(.93,1.2,y),lo=edge(.912,.749,y)*.86,side=edge(-.078,.078,x)
      skin(0,1-hi-lo,1,hi,3,lo*(1-side),6,lo*side);cl=1
      const d=edge(.958,.76,y),v=edge(-.048,.082,z)
      diff[j*3]=x*.022*d*16000;diff[j*3+1]=(.017+.067*v)*d*16000;diff[j*3+2]=(.094*v-.012)*d*16000
    }else if(bind==='tailored'&&y>=.70){
      const u=edge(-.058,.058,x),h=edge(.765,.926,y)
      skin(0,h,3,(1-h)*(1-u),6,(1-h)*u);cl=1
    }else if(bind==='tailored'||bind==='leg'){
      const a=edge(.804,.965,y),v=edge(.563,.423,y);skin(leg,1-a-v,leg+1,v,0,a);cl=1
    }
    if(seat34||seat)for(let a=0;a<3;a++)diff[3*j+a]=Math.round(16000*(seat34||seat)[p+a])
    if(rough34)material[b]=Math.min(248,255*rough34[i])
    // 선택 교정. 4개 반올림값의 합을 255로 맞춰 월드 좌표 평행이동이 늘어나지 않게 한다.
    if(globalThis.Outfit36)globalThis.Outfit36.normalize(weights,b)
    else if(cl!==7&&cl!==8){
      const sum=weights[b]+weights[b+1]+weights[b+2]+weights[b+3]
      if(sum&&sum!==255){
        let largest=b
        for(let u=b+1;u<=b+3;u++)if(weights[u]>weights[largest])largest=u
        weights[largest]+=255-sum
      }
    }
    // Do not carry the pose of a skirt into the shins packed with it.
    let panel41=part.panel41||0
    if(panel41===1&&cl!==7)panel41=0
    if((panel41===2||panel41===8)&&(cl===2||cl===3||y>.98))panel41=0
    if(panel41===5&&y>=1.515)panel41=0
    nrm[b+3]=cl+16*panel41
    uv[2*j]=Math.max(0,part.pattern||part.fabric?.[0]||0)*1024+slot40
    uv[2*j+1]=Math.round((part.pitch||part.fabric?.[1]*1000||42)*64)
   }
   vo+=count;io+=part.index.length
 }
 return g
}
// 몸(얼굴·머리·신발·원래 옷)의 '반 점보다 작은 조각만 뺀' 세모 차례(tools/body_fine.cjs 가 구움). 꼭짓점은 그대로 함께 씀. 못 받으면 온 모양으로 그림
let fineBody45
function loadFine45(){
 return fineBody45||=!fast42?Promise.resolve(null):(async()=>{
  const v=G.packV26?.('bodyfine45.bin')||'1',r=await fetch('packs/bodyfine45.bin?v='+v);if(!r.ok)throw Error('몸 차례 '+r.status)
  const u=new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),n=new DataView(u.buffer).getUint32(0,true)
  return {...JSON.parse(new TextDecoder().decode(u.subarray(4,4+n))),u,at:4+n,all:(u.length-4-n)/2}
 })().catch(e=>{console.warn('[옷장] 몸 차례를 못 받아 온 모양으로 그림',e);return null})
}
function readFine45(f,at,n,off,out,to){let p=0;for(let i=0;i<n;i++){const w=f.u[f.at+at+i]|f.u[f.at+f.all+at+i]<<8;p+=(w>>>1)^-(w&1);out[to+i]=p+off}}
// Five bins keep connected surfaces intact: clothes, face, hair, shoes, and the fitted hairline.
// A single combined index buffer is drawn with per-bin instance counts. A WebGL2 fallback uses identical indices.
// Retain the full r147 cell layout. Only the cells referenced by the current
// draw list, including portrait donors and hair, need level-zero uploads.
// Shared37 owns the sheet across floor changes. No full-size CPU canvas.
function atlas42(T,sources,grid,tile){
 const full=tile,side=grid*tile
 const rt=new T.WebGLRenderTarget(side,side,{depthBuffer:false,stencilBuffer:false,
  minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true})
 const texture=rt.texture
 texture.flipY=false;texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter
 const tileCanvas=document.createElement('canvas')
 tileCanvas.width=tileCanvas.height=tile
 const ctx=tileCanvas.getContext('2d',{alpha:true})
 ctx.imageSmoothingQuality='high'
 const src={image:tileCanvas},xy=new T.Vector2(),view45=new T.Vector4()
 const indices=new Map(sources.map((v,i)=>[v.id,i])),need=new Set(),contexts=new WeakMap()
 const stats={uploads:0,texels:0,active:0}
 function select(people,num){
  need.clear()
  for(let i=0;i<sources.length;i++)for(let k=0;k<N;k++)if(num[N*i+k]){need.add(i);break}
  if(G.ANS_FACES38)for(const p of people){
   const t=G.ANS_FACES38.traits(p)
   if(!t.adult)continue
   if(indices.has(t.upper))need.add(indices.get(t.upper))
   if(indices.has(t.lower))need.add(indices.get(t.lower))
  }
  stats.active=need.size
 }
 // 1 m 가 기기 점 64개보다 작게 보이면 어차피 절반 크기 밉만 읽힌다 → 칸을 절반(256)으로 올려 그래픽카드 50 MB → 13 MB(12/27).
 // 다가가면(72점) 원래 크기로 다시 올림
 let calm=0
 function fit45(px){
  const want=px<(tile<full?72:64)?full/2:full
  // 한 장에 카메라가 둘이어도(가까운 창·먼 거리) 오락가락하지 않게, 줄이는 것은 이어서 40번 작게 보일 때만
  if(want===tile||!G.Fine45?.on){calm=0;return}
  if(want<tile&&stats.uploads&&++calm<40)return
  calm=0
  tile=want;rt.setSize(grid*tile,grid*tile)
  tileCanvas.width=tileCanvas.height=tile;ctx.imageSmoothingQuality='high'
 }
 function flush(renderer,camera){
  if(!need.size)return
  if(camera?.isOrthographicCamera){
   renderer.getCurrentViewport(view45);const e=camera.projectionMatrix.elements
   fit45(Math.max(Math.abs(e[0])*view45.z,Math.abs(e[5])*view45.w)*.5||Infinity)
  }else fit45(Infinity)
  let entry=contexts.get(renderer)
  const props=renderer.properties.get(texture)
  // Renderer properties are recreated on a context restore.
  if(!entry||entry.gl!==props.__webglTexture||!props.__webglTexture){
   const old=renderer.getRenderTarget(),face=renderer.getActiveCubeFace?.()||0,level=renderer.getActiveMipmapLevel?.()||0
   try{renderer.setRenderTarget(rt)}finally{renderer.setRenderTarget(old,face,level)}
   entry={gl:renderer.properties.get(texture).__webglTexture,used:new Set()}
   contexts.set(renderer,entry)
  }
  let left=0
  for(const id of need)if(!entry.used.has(id))left++
  if(!left)return
  // 확대하면 가까운 사람 수만큼(7층 밀집 22명 = 23 MB) 한 장에 올리던 것을, 미리 세는 장(GPU46)에서는 세 명씩만 올리고 나머지는 다음 장들로 넘김(12/28)
  let quota=G.GPU46?.dry?3:Infinity
  try{
   for(const i of need){
    if(entry.used.has(i))continue
    if(quota--<=0){G.GPU46.later.add(more46);more46.args=[renderer,camera];break}
    const {id,m}=sources[i]
    ctx.clearRect(0,0,tile,tile)
    ctx.drawImage(m.u.map.value.image,0,0,tile,tile)
    G.ANS_FACES38?.skin(ctx,id,0,0,tile)
    texture.generateMipmaps=--left===0
    renderer.copyTextureToTexture(xy.set(i%grid*tile,Math.floor(i/grid)*tile),src,texture)
    entry.used.add(i);stats.uploads++;stats.texels+=tile*tile
   }
  }finally{texture.generateMipmaps=true}
 }
 function more46(){flush(...more46.args)}
 function dispose(){G.GPU46?.later.delete(more46);rt.dispose();tileCanvas.width=tileCanvas.height=1;need.clear()}
 return {texture,select,flush,dispose,stats}
}
function compile(T,batch,ids,opt,fine){
 const src=batch.models
 const sources=ids.map(id=>{const m=src[id],t=m.tiers[0];if(!t?.g)throw Error('큰 원본을 읽지 못했습니다 '+id);return {id,m,t,g:t.g}})
 const d=ids.length,H=batch.cap||batch.max||400,grid=Math.ceil(Math.sqrt(d)),tile=opt.tex||512
 const sheet=fast42&&G.ANS_FACES38?atlas42(T,sources,grid,tile):null
 if(sheet)batch.wardrobe34.atlas42=sheet.stats
 const map=sheet?null:document.createElement('canvas')
 if(map)map.width=map.height=grid*tile
 const ctx=map?.getContext('2d',{alpha:true})
 if(ctx)ctx.imageSmoothingQuality='high'
 const ref=uniforms(T,8,d)
 let n=0,k=0
 for(let [i,{m,g}] of sources.entries()){
  n+=g.attributes.aP.count;k+=g.index.count
  if(ctx)ctx.drawImage(m.u.map.value.image,i%grid*tile,Math.floor(i/grid)*tile,tile,tile)
  if(ctx)G.ANS_FACES38?.skin(ctx,ids[i],i%grid*tile,Math.floor(i/grid)*tile,tile)
  m.u.ref.value.forEach((c,j)=>ref.a.set(c.toArray(),(i*8+j)*4))
 }
 const texture=sheet?.texture||new T.CanvasTexture(map);texture.flipY=false;texture.magFilter=T.LinearFilter
 const geo=new T.InstancedBufferGeometry(),g0=sources[0].g
 const attr=['aP','aD','aT','aJ','aW','aN','aC','aM']
 let cap=n,ic=k
 const bin=[],byName=new Map(),extList=new Map(),cut45=[]
 for(const {id,g} of sources){const r=fine?.models[id+'/'+g.attributes.aP.count+'/'+g.index.count];if(r)for(const q of r)for(let l=0;l<4;l++)if(q[1+2*l]>=0)ic+=q[2+2*l]}
 const parts38=accessories(T);G.ANS_FACES38?.frames(T,W,parts38)
 const extraFine=(name,b)=>fine?.models['+'+name+'/'+b.joint.length+'/'+b.ix.length]
 for(const [name,L]of Object.entries(parts38)){const b=extraBlock(T,L),r=extraFine(name,b);extList.set(name,b);if(r)for(let l=0;l<4;l++)if(r[1+2*l]>=0)ic+=r[2+2*l]}
 function rebuild(){
  const bCount=cap,iCount=ic
  for(let x of extList.values()){cap+=x.joint.length;ic+=x.ix.length}
  for(let s of attr){
   let a=g0.attributes[s]
   geo.setAttribute(s,new T.BufferAttribute(new a.array.constructor(cap*a.itemSize),a.itemSize,a.normalized))
  }
  geo.setAttribute('aS',new T.BufferAttribute(new Uint16Array(cap),1))
  geo.setAttribute('position',geo.attributes.aP)
  geo.setIndex(new T.BufferAttribute(new Uint32Array(ic),1))
  let off=0,io=0
  for(let [i,{id,g}]of sources.entries()){
   for(let s of attr){const a=g.attributes[s];geo.attributes[s].array.set(a.array,off*a.itemSize)}
   const A=g.attributes,col=A.aC.array,P=A.aP.array,J=A.aJ.array,F=g.index.array
   // Keep a connected surface in a single draw row. Splitting at an ankle by height
   // can send one end of a triangle to the next person's bone matrices.
   const vcount=A.aP.count,par=Int32Array.from({length:vcount},(_,j)=>j)
   const root=x=>{while(x!==par[x]){par[x]=par[par[x]];x=par[x]}return x}
   for(let f=0;f<F.length;f+=3){
    const x=root(F[f]);par[root(F[f+1])]=x;par[root(F[f+2])]=x
   }
   const hi=new Int32Array(vcount),lo=new Int32Array(vcount).fill(32767)
   for(let j=0;j<vcount;j++){
    const c=root(j),y=P[j*3+1]
    hi[c]=Math.max(hi[c],y);lo[c]=Math.min(lo[c],y)
   }
   const buckets=Array.from({length:N},()=>[]),slots=geo.attributes.aS.array,leg=(m,id)=>!m[id].u.ref.value[5]||m[id].u.ref.value[5].x===1
   const hasNoPants=leg(src,id)
   for(let t=0;t<vcount;t++){
    const c=root(t),zone=Math.floor((col[c*4+3]%128)/10),j=J[c*4],yl=lo[c]/16000,yh=hi[c]/16000
    let which=zone===1?5:zone===8?1:zone===2?(yh>1.665&&yl<1.60?4:2):zone===6?3:0
    if(zone===7&&j===2)which=['cook','parking','security','cinema','tech'].includes(id)?0:2
    if(zone===7&&yh<.29&&[4,5,7,8].includes(j))which=3
    if(hasNoPants&&zone===7&&[4,7].includes(j)&&yh>.34&&yh<.57&&col[4*t]>46){
     const dst=geo.attributes.aC.array,b=(off+t)*4
     dst[b]=dst[b+1]=dst[b+2]=238;dst[b+3]=50
    }
    slots[off+t]=N*i+which
   }
   for(let f=0;f<F.length;f+=3){
    const x=F[f]+off,y=F[f+1]+off,z=F[f+2]+off
    if(slots[x]!==slots[y]||slots[y]!==slots[z])throw Error('배정 경계 오류 '+id)
    buckets[slots[x]%N].push(x,y,z)
   }
   G.ANS_FACES38?.tame(id,geo.attributes.aP.array,off,vcount,col,geo.attributes.aM.array)
   byName.set(id,bin.length)
   const fr=fine?.models[id+'/'+vcount+'/'+F.length]
   if(fr&&fr.some((q,z)=>q[0]!==buckets[z].length))throw Error('몸 차례가 몸과 다름(tools/body_fine.cjs 다시) '+id)
   buckets.forEach((a,z)=>{geo.index.array.set(a,io);const own=[io*4,a.length],lv=[own,own,own,own,own];bin.push(own);io+=a.length
    if(fr)for(let l=0;l<4;l++){const at=fr[z][1+2*l],n=fr[z][2+2*l];if(at<0){lv[l+1]=lv[l];continue}readFine45(fine,at,n,off,geo.index.array,io);lv[l+1]=[io*4,n];io+=n}
    cut45.push(lv)})
   // All model-local indices stay local. Vertex attributes are read-only at this point.
   // aC differs for certain models (colour repair above), so check before sharing it.
   if(G.ANS_MEMORY39)for(const key of attr){
    const src=A[key],old=src.array,index=off*src.itemSize
    const view=geo.attributes[key].array.subarray(index,index+old.length)
    if(old.constructor===view.constructor && (key!=='aC'||old.every((x,j)=>x===view[j])))src.array=view
   }
   off+=A.aP.count
  }
  for(let [name,b]of extList){
   byName.set(name,bin.length)
   const panel41=name==='배낭'?4:name==='토트'?3:name==='크로스'?6:0
   putExtras(geo,b,off,bin.length,io,panel41);{const own=[io*4,b.ix.length],lv=[own,own,own,own,own],r=extraFine(name,b);bin.push(own);io+=b.ix.length
     if(r)for(let l=0;l<4;l++){const at=r[1+2*l],n=r[2+2*l];if(at<0){lv[l+1]=lv[l];continue}readFine45(fine,at,n,off,geo.index.array,io);lv[l+1]=[io*4,n];io+=n}
     cut45.push(lv)}off+=b.joint.length
  }
  if(off!==cap||io!==ic||!bCount||!iCount)throw Error('옷장 결합 길이 오류')
 }

 rebuild()
 // 32비트로 합친 몸 번호표는 GPU 전송 후 사본을 보유하지 않는다.
 // 다시 읽을 때만 기존의 모델별 색인과 슬롯을 원래 순서로 합친다.
 function restoreIndex44(){
  const out=new Uint32Array(ic),next=Uint32Array.from(bin,b=>b[0]/4)
  const slot=geo.attributes.aS.array
  let off=0
  // 기존 몸과 같은 순서로 fine45의 추가 색인도 원본 바이트에서 복원한다.
  function cuts(q,j,off){
   if(!q)return
   for(let l=0;l<4;l++)if(q[1+2*l]>=0)readFine45(fine,q[1+2*l],q[2+2*l],off,out,cut45[j][l+1][0]/4)
  }
  for(const {id,g} of sources){
   const f=g.index.array
   for(let t=0;t<f.length;t++){
    const v=off+f[t]
    out[next[slot[v]]++]=v
   }
   const fr=fine?.models[id+'/'+g.attributes.aP.count+'/'+f.length]
   if(fr)for(let z=0;z<fr.length;z++)cuts(fr[z],byName.get(id)+z,off)
   off+=g.attributes.aP.count
  }
  for(const [name,b] of extList){
   const start=bin[byName.get(name)][0]/4
   for(let j=0;j<b.ix.length;j++)out[start+j]=off+b.ix[j]
   cuts(extraFine(name,b),byName.get(name),off)
   off+=b.joint.length
  }
  return out
 }
 function dropIndex44(){
  const set=value=>Object.defineProperty(this,'array',{value,configurable:true,writable:true,enumerable:true})
  Object.defineProperty(this,'array',{enumerable:true,configurable:true,set,
   get(){const value=restoreIndex44();set(value);return value}})
 }
 if(mem44()){
  G.Memory39?.body44?.(geo,sources,attr)
  geo.index.onUpload(dropIndex44)
 }
 const L=bin.length,rows=uniforms(T,L,H),dyes=uniforms(T,NC,H),uniforms0=sources[0].m.u
 const face38=G.ANS_FACES38?.create(T,H,ids),base38=shader(sources[0].t.mesh.material[0],d)
 const skin38=face38?face38.shader(...base38):base38
 const [vs,fs]=G.ANS_CLOTH40?.shader(...skin38,true)||skin38
 const uniforms34={bones:uniforms0.bones,per:uniforms0.per,rest:uniforms0.rest,
   map:{value:texture},rowT:{value:rows.map},refT:{value:ref.map},fabric34:{value:dyes.map},grid:{value:new T.Vector2(grid,grid)}}
 if(face38)Object.assign(uniforms34,face38.uniforms)
 const material=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:uniforms34,defines:{PACK:1,NEAR:1},side:T.FrontSide,toneMapped:false})
 const inst=new T.InstancedBufferAttribute(Float32Array.from({length:H},(_,i)=>i),1);geo.setAttribute('iR',inst)
 geo.instanceCount=1
 const mesh=new T.Mesh(geo,material)
 mesh.name='AN’S · 옷장 34';mesh.frustumCulled=false;mesh.visible=false
 batch.mesh.add(mesh)
 // 층에 들어가면 거리 사람 몸 버퍼(21 MB)를 그래픽카드에서 내림(index.html parkOutside26). 다시 그리면 three 가 원본에서 다시 올림
 const rest45={geo,mesh,batch};W.bodies45.add(rest45)
 const counts=new Int32Array(L),starts=new Int32Array(L),num=new Int32Array(L),lens=new Int32Array(L)
 let active=0,tri=0,gl=null,multi=null,orig,had,submitted=0,hooked=false
 function draw(mode,n,type,off,instances){
   if(multi)multi.multiDrawElementsInstancedWEBGL(mode,lens,0,type,starts,0,counts,0,active)
   else for(let i=0;i<active;i++)orig.call(gl,mode,lens[i],type,starts[i],counts[i])
   submitted=multi?1:active
 }
 function restore(){if(!hooked)return;if(had)gl.drawElementsInstanced=orig;else delete gl.drawElementsInstanced;hooked=false}
 // r147은 복구할 때 같은 gl 객체의 확장과 renderer.properties를 다시 만든다.
 let properties44
 mesh.onBeforeRender=(renderer,_,camera)=>{
   restore();sheet?.flush(renderer,camera)
   if(gl!==renderer.getContext()||mem44()&&properties44!==renderer.properties){
    properties44=renderer.properties
    gl=renderer.getContext();multi=opt.multi===false?null:gl.getExtension('WEBGL_multi_draw')
   }
   had=Object.hasOwnProperty.call(gl,'drawElementsInstanced');orig=gl.drawElementsInstanced
   gl.drawElementsInstanced=draw;hooked=true;submitted=0
 }
 mesh.onAfterRender=renderer=>{
   restore()
   if(submitted){renderer.info.render.triangles+=tri-ic/3;renderer.info.render.calls+=submitted-1}
 }
 // Registered geometry comes from the actual person (including seed, age and garment state).
 // Slots sharing a mesh have the same upload, rigid part vertices are never copied into a new body.
 // three r147 uploads a geometry only once per renderer.info.render.frame.
 // The dynamic wardrobe needs a distinct stream when floor, timetable and
 // parking are drawn in one frame. Reuse the same three streams across
 // floors and the same decoded parts and skeleton for every stream.
 const dynamicCache=new WeakMap(),streams37=new Map()
 function added(people){
  const id=batch.stream37||'FLOOR'
  if(!streams37.has(id))streams37.set(id,stream37())
  for(const [k,s] of streams37)if(k!==id)s.hide()
  return streams37.get(id).upload(people)
 }
 function stream37(){
 const prev=[],geoExtras=new T.BufferGeometry()
 let dynamic=null,records=[],activeCount=0,prevCount=0
 function upload(people){
  records.length=0
  let nv=0,ni=0,changed=false
  for(let row=0;row<people.length;row++){
   let p=people[row],p0=dynamicCache.get(p)
   if(p0===undefined){
    const chunks=p.맞춤?(W.fabric42||W.fabric)(p):[]
    if(!p.맞춤)for(const slot of W.slots){const q=p[slot];if(q?.parts?.length)chunks.push(...q.parts)}
    p0=chunks.length?customBlock(T,chunks,d*N):null
    dynamicCache.set(p,p0)
   }
   if(!p0)continue
   const o=records.length
   if(prev[o]!==p0||prev[o+1]!==row)changed=true
   records.push(p0,row);nv+=p0.attributes.aP.count;ni+=p0.index.count
  }
  if(!ni){if(dynamic)dynamic.visible=false;prev.length=0;return 0}
  if(!dynamic){
    const mat=new T.ShaderMaterial({vertexShader:vs.replace(/RR=texelFetch\(rowT,.*?\.x;/,'RR=iR;'),
     fragmentShader:fs,uniforms:uniforms34,defines:{PACK:1,NEAR:1,TWO:1},side:T.DoubleSide,toneMapped:false})
    dynamic=new T.Mesh(geoExtras,mat);dynamic.name='AN’S · 등록 부품';dynamic.frustumCulled=false;batch.mesh.add(dynamic)
  }
  dynamic.visible=true
  if(!changed&&prev.length===records.length)return ni/3
  if(nv>activeCount||ni>prevCount){
    const grow=n=>Math.pow(2,Math.ceil(Math.log2(Math.max(256,n))))
    activeCount=grow(nv);prevCount=grow(ni)
    geoExtras.dispose()
    for(let k of [...attr,'aS']){
      const a=geo.attributes[k]
      geoExtras.setAttribute(k,new T.BufferAttribute(new a.array.constructor(activeCount*a.itemSize),a.itemSize,a.normalized).setUsage(T.DynamicDrawUsage))
    }
    geoExtras.setAttribute('position',geoExtras.attributes.aP)
    geoExtras.setAttribute('iR',new T.BufferAttribute(new Uint16Array(activeCount),1).setUsage(T.DynamicDrawUsage))
    geoExtras.setIndex(new T.BufferAttribute(new Uint32Array(prevCount),1).setUsage(T.DynamicDrawUsage))
  }
  prev.length=records.length
  for(let v=0,j=0,k=0;k<records.length;k+=2){
    const b=records[k],r=records[k+1]
    for(const id of [...attr,'aS']){
     const a=geoExtras.attributes[id];a.array.set(b.attributes[id].array,v*a.itemSize)
    }
    const orig=b.index.array,idx=geoExtras.index.array
    for(let l=0;l<orig.length;l++)idx[j+l]=v+orig[l]
    geoExtras.attributes.iR.array.fill(r,v,v+b.attributes.aP.count)
    v+=b.attributes.aP.count;j+=b.index.count;prev[k]=b;prev[k+1]=r
  }
  for(const a of Object.values(geoExtras.attributes)){a.updateRange.count=nv*a.itemSize;a.needsUpdate=true}
  geoExtras.index.updateRange.count=ni;geoExtras.index.needsUpdate=true;geoExtras.setDrawRange(0,ni)
  return ni/3
 }

 return {upload,hide(){if(dynamic)dynamic.visible=false},dispose(){
  if(dynamic){dynamic.removeFromParent();dynamic.material.dispose()}
  geoExtras.dispose()
 }}
 }
 const prepared=new WeakMap()
 function materialize(p){
  if(prepared.has(p))return prepared.get(p)
  const selected=sourceFor(p,x=>byName.has(x)),list=selected.map((k,i)=>byName.get(k)+i)
  const face=byName.get(selected[1]),hair=byName.get(selected[2])
  const tailor=p.맞춤
  if(tailor){
   list.length=0;list.push(face+1,face+5,face+4)
   if(tailor==='K'||p.native38){list.push(hair+2);if(face!==hair&&!p.native38)list.push(hair+4)}
   if(p.상태==='팔걸이'&&p.겉옷)list.push(byName.get('팔걸이'))
  }else{
   list.push(byName.get(selected[0])+5,p.native38?face+4:hair+4)
   if(face!==hair&&!p.native38&&selected[0]!=='cinema')list.push(face+4) // 캡 쓴 매점 직원은 얼굴 주인의 머리카락도 안 겹침
  }
  const hasExtra=new Set()
  const frame38=G.ANS_FACES38?.traits(p).frame
  if(frame38)hasExtra.add("frames38_"+frame38)
  if(!tailor)for(const attr of W.slots){
   const q=p[attr]
   if(!q)continue
   if(q.parts.length)continue
   if((attr==='가방'||attr==='소품')&&byName.has(q.형))hasExtra.add(q.형)
   else if(attr==='겉옷'&&p.상태==='팔걸이')hasExtra.add('팔걸이')
  }
  for(const name of hasExtra)list.push(byName.get(name))
  const obj={list,ink:palette(p)};obj.ink[56]=face===hair?-1000:face+4;prepared.set(p,obj);return obj
 }
 function update(people){
  if(face38)people=face38.update(people)
  num.fill(0);active=tri=0;const l45=batch.perf34?.active?batch.perf34.body45||0:0
  for(let i=0;i<people.length;i++){
   const a=materialize(people[i])
   dyes.a.set(a.ink,NC*4*i)
   for(let ix of a.list)rows.a[(L*(num[ix]++)+ix)*4]=i
  }
  for(let j=0;j<L;j++)if(num[j]&&bin[j][1]){
    const b=l45&&cut45[j]?cut45[j][l45]:bin[j];if(!b[1])continue
    starts[active]=b[0];lens[active]=b[1];counts[active]=num[j]
    tri+=b[1]*num[j];active++
  }
  sheet?.select(people,num)
  tri/=3;mesh.visible=!!active
  if(active){
   if(G.Rows46&&G.ANS_CALC46!==false){let top=1;for(let j=0;j<L;j++)if(num[j]>top)top=num[j];G.Rows46(rows.map,top);G.Rows46(dyes.map,people.length)}
   else rows.map.needsUpdate=dyes.map.needsUpdate=true
  }
  const ext=batch.perf34?.active?batch.perf34.add(people):added(people)
  return {triangles:tri+ext,calls:((multi||!gl&&opt.multi!==false)&&active?1:active)+(ext?1:0),groups:active,registeredTriangles:ext}
 }
 function dispose(){W.bodies45.delete(rest45);face38?.dispose();restore();for(const s of streams37.values())s.dispose();streams37.clear();mesh.removeFromParent();material.dispose();geo.dispose();for(let u of [ref,rows,dyes])u.map.dispose();if(sheet)sheet.dispose();else{texture.dispose();map.width=map.height=1}}
 // 재기용: 지금 어느 묶음이 세모를 얼마나 쓰나
 const list45=l=>bin.map((b,j)=>[[...byName].filter(v=>v[1]<=j).at(-1)?.[0]+'+'+(j%N),num[j],(l&&cut45[j]?cut45[j][l]:b)[1]/3]).filter(v=>v[1]).sort((a,b)=>b[1]*b[2]-a[1]*a[2]).slice(0,40)
 const plain={update,dispose,mesh,materialize,list45,parts:L,vertices:cap,get multi(){return !!multi},get submitted(){return submitted}}
 return G.ANS_Crowd34?.adapt(plain,{T,batch,meshData,customBlock,sheet,vs,fs,slot:d*N,uniforms34,geo,bin,num,rows,dyes,hide:()=>{for(const st of streams37.values())st.hide()}})||plain
}
// 아기는 기존 HERD6의 한 벌 옷과 신발만 바꾼다. 머리와 손의 원래 픽셀은 유지한다.
function babies(T,herd,key,book){
 const meshes=herd?.mesh.children.filter(m=>/^baby\d+$/.test(m.name))||[]
 const main=meshes.find(m=>m.name==='baby0')
 if(!main)return null
 const g=main.geometry,ir=g.attributes.iR,m=main.material
 const attr=()=>new T.InstancedBufferAttribute(new Float32Array(3*ir.count),3)
 const coat=attr(),legs=attr(),shoe=attr()
 g.setAttribute('wTop',coat);g.setAttribute('wLeg',legs);g.setAttribute('wShoe',shoe)
 m.vertexShader='attribute vec3 wTop,wLeg,wShoe;\n'+m.vertexShader.replace('vM=vec4(.8,',
 'if(aC.a<.5){if(aC.g>aC.r+.02&&aC.b>aC.r) vC*=p.y<.07?wLeg:wTop;else if(p.y<-.04&&aC.r>aC.b+.09)vC*=wShoe;} vM=vec4(.8,')
 m.needsUpdate=true
 const tint=(att,i,c,ref)=>att.setXYZ(i,linear(c>>16&255)/linear(ref[0]),linear(c>>8&255)/linear(ref[1]),linear(c&255)/linear(ref[2]))
 return function syncBaby(){
  let before=0,calls=0,n=0,row=0
  for(const m of meshes)if(m.visible){before+=m.geometry.index.count/3*m.geometry.instanceCount;calls++;m.visible=false}
  for(let e of herd.list)if(e.shown){
   if(e.kind==='baby'){
    const a=e.owner
    const p=W.current40(e.look34,book)||book.person(e.person34??['baby',a?.person34??key+'/'+a?.id,e.seed].join(':'),{누구:'아기'})
    tint(coat,n,(p.겉옷||p.윗옷).색,[156,175,170]);tint(legs,n,p.아래.색,[156,175,170]);tint(shoe,n,p.신발.색,[184,148,116])
    ir.array[n++]=row
   }
   row++
  }
  main.visible=!!n;g.instanceCount=n
  if(n)for(let a of [coat,legs,shoe,ir]){a.updateRange.count=n*a.itemSize;a.needsUpdate=true}
  return {triangles:n*g.index.count/3-before,calls:Number(!!n)-calls,n}
 }
}
function attach(T,batch,key,opt={}){
 if(batch.wardrobe34)return batch.wardrobe34
 if(!batch.prefetch||!batch.models)throw Error('ci/17 staffBatch 필요')
 const config=opt.cfg||G.STAFF6_CFG,book=opt.book||W.world
 const previous=batch.update,release=batch.dispose,task=batch.loaded
 const ids=new WeakMap(),actors=[]
 // 층 명부만 보고 옷을 미리 풀지 않는다. 실제 선택된 옷만 piece42에서 푼다.
 const warm=fast42&&!mem44()?warmer42(batch,ids,book):null
 let view,baby,closed=false
 const handle=batch.wardrobe34={get view(){return view},key,book,profile,stats:null,plan,
  peek:a=>a.look34||ids.get(a)||book.peek?.(W.actor(a,key,opt.id?.(a)).seed)/* 이미 정해진 차림만. 새로 정하지 않음(차례가 바뀌면 옷이 달라짐) */}
 config.keep=64;config.up=[0,0,0,0];config.down=[0,0,0,0]
 function describe(a){
   const d=W.actor(a,key,opt.id?.(a)),pick=a.work6||(a.familyBody29?V(a.familyBody29):null)||a.body6||config.pick?.(a)
   if(pick&&G.STAFF6_DATA.models[pick]){
    if(pick.startsWith('guest_')){
     d.얼굴=pick
     d.누구=G.STAFF6_DATA.models[pick].kid||[21,22,23,24].includes(+pick.slice(-2))?'아이':
      G.STAFF6_DATA.models[pick].sex==='F'||pick==='guest_26'?'여':'남'
    }else{
     d.제복=pick
     // 주차 장면의 운전대 조작용 손님 번호 0은 직원의 얼굴 번호가 아니다.
     if((key==='garage'||key==='GARAGE')&&a.crew&&G.ANS_FACES38){d.얼굴=null;d.누구='남'}
    }
   }
   return d
 }
 function plan(roster){
   const data=roster.map(describe)
   if(book===W.world)G.ANS_FACES38?.stations(data,key)
   const all=book.plan(data)
   G.ANS_FACES38?.prepare(all)
   roster.forEach((a,i)=>ids.set(a,all[i]))
   return all
 }
 function profile(a){
   if(a.look34)return W.actor40(a,book)
   let p=ids.get(a)
   const current=W.current40(p,book)
   if(current===p&&p)return p
   if(current)p=current
   else{const desc=describe(a);p=book.person(p?.seed??desc.seed,desc)}
   ids.set(a,p);return p
 }
 handle.ready=batch.loaded=Promise.all([task,batch.herd?.loaded]).then(async()=>{
   if(closed)return
   const list=Object.keys(batch.models)
   // Prime up to four original scripts in parallel. staffBatch still owns decoding and the rig.
   if(config.near&&opt.prime!==false){
    const queue=list.filter(k=>batch.models[k].near!==2&&!G.STAFF6_NEAR?.[k])
    await Promise.all(Array.from({length:4},async()=>{while(queue.length&&!closed)await config.near(queue.shift())}))
   }
   if(closed)return
   await batch.prefetch(list)
   if(closed)return
   if(G.ANS_FACES38)await G.ANS_FACES38.loadSkins(fast42?list:undefined)
   if(closed)return
   const fine45=await loadFine45();if(closed)return
   view=compile(T,batch,list,opt,fine45);baby=babies(T,batch.herd,key,book)
   // fast43의 정적 페이지가 있으면 거리도 같은 방식으로 원본 옷을 한 번만 보낸다.
   if(mem44()&&key==='street'&&batch.perf34?.restore&&!batch.stream37)batch.stream37='STREET'
   return handle
 })
 batch.update=function(list,high,clock,mid){
   if(!view||closed)return {near:0,mid:0,far:0,tiers:[0,0,0,0,0],triangles:0,calls:0}
   book.sync()
   const stat=previous.call(batch,list,high,clock,mid)
   for(let m of Object.values(batch.models)){
    const t=m.tiers[0]
    if(t.n){stat.triangles-=t.n*t.tri;stat.calls-=t.calls;t.mesh.visible=false}
   }
   if(stat.mid+stat.far||stat.tiers[1])throw Error('옷장 원본 고정 확인')
   actors.length=list.length
   for(let j=0;j<list.length;j++)actors[j]=profile(list[j])
   const v=view.update(actors),b=baby?.()
   stat.triangles+=v.triangles+(b?.triangles||0);stat.calls+=v.calls+(b?.calls||0)
   handle.stats={...v,people:actors.length,babies:b?.n||0}
   warm?.(list,clock)
   return stat
 }
 batch.dispose=function(){if(closed)return;closed=true;view?.dispose();release?.call(batch)}
 return handle
}
function bind(engine,key,opt={}){
 if(!engine?.batch?.prefetch)return engine
 const h=attach(G.THREE,engine.batch,key,opt)
 const ready=engine.api.ready.then(()=>{if(engine.sim)h.plan(engine.sim.roster)})
 engine.loaded=Promise.all([engine.loaded,h.ready,ready])
 return engine
}
W.bodies45=new Set()
Object.assign(W,{attach,bind,sourceFor})
})(window,window.ANS_WARDROBE)
