// Tailored solids, not billboards. Profiles and the frontal painting share one atlas.
// 10 pivots per person, one matrix texture and one indexed draw for all visible people.
function sewCrowd(){
 let c=document.createElement('canvas');c.width=drawn.width;c.height=drawn.height;let ctx=c.getContext('2d');ctx.drawImage(drawn,0,0);
 const pixels=ctx.getImageData(0,0,c.width,c.height).data,ink=new T.Texture(drawn);ink.needsUpdate=true;ink.flipY=false;ink.anisotropy=min(4,renderer.capabilities.getMaxAnisotropy())
 let P=[],UV=[],N=[],J=[],index=[],cap=0,M=new Float32Array(16*actors.length*10),bones=new T.DataTexture(M,4,actors.length*10,T.RGBAFormat,T.FloatType)
 bones.needsUpdate=true
 function tailor(a,k,low){
  const i=a.index,[cx,side,top,jaw,hem,cuff,hand,cm,sk,hair,what]=frontsArt[i],sheet=floor(i/4),X=640*(sheet%2),Y=360*floor(sheet/2),h=cm*.01,U=h/(326-top),r=jaw-top,neck=jaw+5,sh=neck+9,hip=201,knee=258,leg=i<12?12:13.2,A=i<12?30:i>33?34:32,B=A-6;
  const hairBall=hair.includes('파마'),hat=hair.includes('중절')||hair.includes('캡'),bob=hair.includes('단발'),bag=what.includes('가방')||what==='시장 바구니'||what==='신문',cut=[13,18,20,22,23].includes(i)
  let dark=(x,y)=>{let p=(floor((Y+y)*1.9)*c.width+floor((X+x)*1.9))*4;return pixels[p]+pixels[p+1]+pixels[p+2]<716}
  // Snap the atlas sample inside the same piece of the drawing, never onto paper.
  function uv(x,y,l){
   y=cl(y,top+1.7,323.1);x=cl(x,l-54,l+54);
   for(let j=0;j<21&&!dark(x,y);j++)x+=(x<l?.86:-.86)
   if(!dark(x,y))x=l
   return [(X+mix(x,l,.037))/1280,(Y+y)/1800]
  }
  const joints=[[0,hip],[0,neck],[-A,sh],[A,sh],[-A,159],[A,159],[-leg,hip],[leg,hip],[-leg,knee],[leg,knee]]
  a.joint=joints.map(([x,y])=>V(x*U,0,(326-y)*U));a.slot=k
  // [vertical landmark, transverse radius, depth, forward bias, horizontal centre]
  function form(b,rows,n=10,mode=0){
   n=low?6:n;let start=P.length/3,startIx=index.length;
   if(low&&rows.length>4)rows=rows.filter((z,j)=>!j||j%2||j===rows.length-1)
   for(let j=0;j<rows.length;j++){
    let [y,w,d,f=0,x=0]=rows[j],up=rows[max(j-1,0)],dn=rows[min(j+1,rows.length-1)]
    for(let s=0;s<=n;s++){
     let ang=(s/n-.5)*TAU,u=sin(ang),v=cos(ang),l=x+u*w,m=f+v*d
     let tex=uv(cx+x+u*max(.35,w-1.38),y,cx+x)
     if(mode===1){
      // A continuous face from the front, a second projection on the temples and ears.
      let t=(y-top)/r;
      if(v<.43&&v>-.71)tex=uv(side-v*d-1,y,side)
      if(v<=-.71)tex=uv(cx+u*w*.92,top+min(.217,t)*r,cx)
      if(t>.47&&t<.79)m+=Math.pow(max(v,0),28)*2.37*max(0,1-abs(t-.65)*6)
     }else if(mode===2||mode===3){
      if(v<.1&&mode===2)tex=uv(cx+x+(u>0?1:-1)*w*.77,y,cx+x)
      if(mode===3)tex=uv(cx+u*9,top+r*.156,cx)
     }else if(typeof mode==='function')tex=mode(u,v,y)
     P.push(l*U,-m*U,(326-y)*U);UV.push(...tex);J.push(10*k+b)
     const dz=((dn[1]-up[1])*(u*u)+(dn[2]-up[2])*(v*v))/max(.5,dn[0]-up[0])
     N.push(u,-v,cl(dz,-2.6,2.6))
     if(s&&j){let z=P.length/3-1;index.push(z-n-2,z-1,z,z-n-2,z,z-n-1)}
    }
   }
   // Split atlas seams on triangle boundaries to avoid interpolating through a neighbouring sketch.
   if(mode===1){
    let end=index.length
    for(let z=startIx;z<end;z+=3){
     let v=index.slice(z,z+3),profile=v.filter(t=>UV[2*t]*1280-X>(cx+side)*.5).length
     if(profile===0||profile===3)continue
     for(let j=0;j<3;j++){
      let p=v[j],tx=UV[2*p]*1280-X,ty=UV[2*p+1]*1800-Y
      if((tx>(cx+side)*.5)===(profile>=2))continue
      let u=N[3*p],f=-N[3*p+1]
      let t=profile>=2?uv(side-f*R*.86-1,ty,side):uv(cx+u*R*.88,f>0?ty:top+r*.178,cx)
      index[z+j]=J.length;P.push(...P.slice(3*p,3*p+3));N.push(...N.slice(3*p,3*p+3));J.push(J[p]);UV.push(...t)
     }
    }
   }
   for(let s=1;s<n-1;s++){let b=start+(rows.length-1)*(n+1);index.push(start,start+s,start+s+1,b,b+s+1,b+s)}
  }
  function orb(b,x,y,z,w,d,H,m){
   form(b,[[y-H,.5,.5,z,x],[y-H*.58,w*.87,d*.87,z,x],[y,w,d,z,x],[y+H*.59,w*.85,d*.88,z,x],[y+H,.5,.5,z,x]],8,m)
  }
  let R=r*(hairBall?.47:hat?.364:.392),deep=R*1.035
  let H=[[0,.21,.19],[.056,.55,.5],[.155,.822,.86],[.31,.988,1],[.47,1,1.01],[.58,.961,.99],[.675,.90,.955],[.78,.811,.853],[.899,.603,.64],[.98,.351,.36],[1.009,.186,.173]]
  form(1,H.map(([b,w,d])=>[top+b*r,w*R+(bob&&b>.35?2.3:0),d*deep,b>.67?3.3:0]),20,1)
  form(0,[[jaw-9,8,8],[jaw+4,8.8,9],[neck+10,11,11]],10)
  if(hat){let y=top+(hair==='헌팅캡'?13:18);form(1,[[top,.4,.4],[top+1.5,9,10],[y-4,R*.94,17],[y-2,R,18],[y-1,R*1.24,22,1],[y,R*1.22,22,1]],16,3)}
  if(!low){
   for(let s of [-1,1]){
    if(!hairBall&&!bob)orb(1,s*R*.912,top+r*.625,-1,2.53,3.2,4.71,()=>uv(cx+11,jaw-12,cx))
    if([1,5].includes(i)){
     orb(1,s*(R-1),jaw-7,-6,6.24,7.5,11,3)
     if(i===5)orb(1,s*14,jaw+8,8,2.26,3.1,12,3)
    }
    if(bob)orb(1,s*R*.86,jaw-10,-3,5.46,11,12,3)
   }
   if(hair.includes('묶음')||hair.includes('쪽진'))orb(1,0,jaw-8,-19,7.5,7.7,hair==='묶음'?17:7.01,3)
   if(hairBall)for(let j=0;j<9;j++)orb(1,R*.911*sin(j*TAU/9),jaw-r*.66+6*cos(j*2),-R*.733*cos(j*TAU/9),5.79,5.3,6.7,3)
  }
  let coat=max(hem,193),T0=B+(i>33?1:0);
  form(0,[[neck-5,9,9],[neck+2,18,13],[sh-1,T0+1,15],[sh+13,T0,16.9,1],[sh+32,T0-.82,17],[hem-6,T0-1,16.83],[hem,T0,16],[max(hem+2,hip+7),T0*.945,15.4]],14,2)
  if(sk)form(a.sit?6:0,[[hem-7,T0-1,16.32],[hem+2,T0+1,17],[sk-3,T0+(sk>280?13:7),21,1.3],[sk,T0+(sk>280?12:6),20.99,1.52]],14,2)
  for(let s of [-1,1]){
   let b=s<0?2:3;let q=(y,w,d,f=0,x=A)=>[y,w,d,f,s*x]
   form(b,[q(sh-2,3,4,0,A-7),q(sh+1,6.5,8,0,A-4),q(sh+11,8.7,10,0,A-1),q(150,8.35,9),q(163,8.75,8.8)],8)
   form(b+2,[q(155,8.02,8.3),q(169,8.45,8.41,.8,A+1),q(cuff-2,6.6,7.2,2,A),q(cuff+1,5.52,6.7,2,A)],8)
   form(b+2,[q(cuff-2,4.1,4.83,2),q(cuff+5,5.34,6,3),q(hand-3,4.1,4.91,4),q(hand,.86,.96,5)],8)
   let w=sk&&[1,5,7,31,33].includes(i)?8:11.45;
   form(b+4,[q(hip-7,11,13,0,leg),q(hip+13,13,15,0,leg),q(245,w+1,w+2,0,leg),q(knee+4,w,w+1,1,leg)],10)
   form(b+6,[q(253,w,w+1,0,leg),q(270,w,w+2,-.7,leg),q(290,w*.87,w*1.086,-1,leg),q(308,w*.785,w*.875,-1,leg),q(315,6.67,7,0,leg)],10)
   form(b+6,[q(305,6.6,8.7,-1,leg),q(313,8.91,12.52,3,leg),q(319,10.41,17.34,8.7,leg),q(323,10.45,17,8.56,leg),q(325,9.67,15.95,8.52,leg)],10)
  }
  if(what==='배낭')form(0,[[sh,13,5,-19],[sh+10,22,9,-21],[183,23,10,-22],[188,17,7,-21]],10,(u,v,y)=>uv(side+28+u*6,y,side+24))
  if(bag){
   let l=[18,19,29,31].includes(i)?-1:1,b=l===1?5:4,w=i===7?12:16,off=l*(A+6),y=i===7?281:252;
   if(i===31)y=210
   let sample=(u,v,y)=>uv(cx+off+u*(w-1),y,cx+off)
   form(b,[[y-40,w-3,4,2,off],[y-38,w,5,2,off],[y-2,w,6,2,off],[y,w-1,5,2,off]],8,sample)
   for(let s of [-1,1])form(b,[[min(hand,y-50),1.21,1.21,2,l*A],[y-39,1.12,1.12,2,off+s*8]],6,sample)
  }
  if(i===17)form(4,[[190,2,2,3,-35],[196,2,2,7,-35],[324,2,2,10,-37]],6,()=>uv(cx-35,193,cx))
 }
 for(let [k,a] of actors.entries()){
  index=[];tailor(a,k,false);a.high=new Uint32Array(index);cap+=index.length
  index=[];tailor(a,k,true);a.low=new Uint32Array(index)
 }
 let geo=new T.BufferGeometry;
 for(let [attr,data,n]of [['position',P,3],['normal',N,3],['uv',UV,2],['joint',J,1]])geo.setAttribute(attr,new T.Float32BufferAttribute(data,n))
 let ix=new T.BufferAttribute(new Uint32Array(cap),1).setUsage(T.DynamicDrawUsage);geo.setIndex(ix)
 let shader=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{images:{value:ink},bones:{value:bones}},vertexShader:`
 uniform highp sampler2D bones;
 attribute float joint;varying vec2 uvArt;varying vec3 worldNormal;
 void main(){int j=int(joint);mat4 b=mat4(texelFetch(bones,ivec2(0,j),0),texelFetch(bones,ivec2(1,j),0),texelFetch(bones,ivec2(2,j),0),texelFetch(bones,ivec2(3,j),0));
 worldNormal=mat3(b)*normal;uvArt=uv;gl_Position=projectionMatrix*viewMatrix*b*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D images;varying vec2 uvArt;varying vec3 worldNormal;
 void main(){vec3 n=normalize(worldNormal);vec3 dye=texture2D(images,uvArt).rgb;
 float s=dot(n,vec3(-.365,-.566,.74));vec3 lit=vec3(.947,.928,.911)+vec3(.164,.153,.133)*s+.043*n.z;
 gl_FragColor=vec4(dye*lit+.013,1.);}`})
 peopleMesh=new T.Mesh(geo,shader);peopleMesh.frustumCulled=false;mobileStage.add(peopleMesh)
 stats.bodies={near:cap/3,far:actors.reduce((n,a)=>n+a.low.length/3,0),vertices:P.length/3}
 let off=0;
 return {reset(){off=0},push(a,x,y,z,d,t,small=false,portrait=false){
  let id=small?a.low:a.high;ix.array.set(id,off);off+=id.length;
  let seated=a.sit&&!portrait,walk=portrait?0:(a.gait||0),u=a.steps*PI,bob=.026*walk*abs(sin(u)),side=.02*walk*sin(u),seat=seated?a.joint[6].z-.078:0;
  let body=new T.Matrix4().makeRotationZ(d+PI/2).setPosition(x+side*cos(d+PI/2),y+side*sin(d+PI/2),z+bob-seat)
  function put(n,m){m.toArray(M,16*(a.slot*10+n))}
  function pose(parent,i,ax,ay=0,az=0){
   let p=a.joint[i],m=new T.Matrix4().makeRotationFromEuler(new T.Euler(ax,ay,az,'ZXY'));
   m.setPosition(p.clone().sub(p.clone().applyMatrix4(m)));m.premultiply(parent);put(i,m);return m
  }
  let idle=portrait?0:sin(a.index*1.68+t*1.61),tip=portrait?0:a.lean||0;
  let trunk=pose(body,0,tip+(seated?.096+.026*idle:.014*walk),0,walk*.044*sin(u))
  pose(trunk,1,-tip*.58+.039*idle,0,portrait?0:(a.look??(.154*sin(t*.93+a.index)+idle*.05)))
  for(let j=0;j<2;j++){
   let s=j?1:-1,phase=sin(u)*s,arm=portrait?0:(a.arm?.[j]??(seated?-.41:phase*walk*.438+.042*idle));
   let elbow=pose(trunk,2+j,arm,-s*(.048+(portrait?0:(a.spread||0))))
   pose(elbow,4+j,portrait?0:(a.elbow?.[j]??(seated?-.795-(.213+.21*idle)*(j?1:.1):-.074-walk*.19)))
   let thigh=pose(body,6+j,seated?-1.54:phase*walk*.458+(portrait?0:a.leg?.[j]||0),-s*(portrait?0:a.split||0))
   pose(thigh,8+j,seated?1.61:max(0,-cos(u)*s)*walk*.626+(portrait?0:a.knee?.[j]||0))
  }
 },finish(){geo.setDrawRange(0,off);ix.updateRange.count=off||-1;ix.needsUpdate=true;bones.needsUpdate=true}}
}
let crowd;
