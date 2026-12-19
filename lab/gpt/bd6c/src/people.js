// Five bespoke figures in three levels of detail, alongside the 33 legacy residents.
// Sculpted features and garment weave have independent materials from the legacy atlas.
// Up to 14 pivots per fitted figure (10 for legacy figures), one matrix texture and one indexed draw for all visible people.
function sewCrowd(){
 const stride=14
 let c=document.createElement('canvas');c.width=drawn.width;c.height=drawn.height;let ctx=c.getContext('2d');ctx.drawImage(drawn,0,0);
 const pixels=ctx.getImageData(0,0,c.width,c.height).data,ink=new T.Texture(drawn);ink.needsUpdate=true;ink.flipY=false;ink.anisotropy=min(4,renderer.capabilities.getMaxAnisotropy())
 let P=[],UV=[],N=[],J=[],tints=[],joint2=[],index=[],cap=0,M=new Float32Array(16*actors.length*stride),bones=new T.DataTexture(M,4,actors.length*stride,T.RGBAFormat,T.FloatType)
 bones.needsUpdate=true
 function tailor(a,k,low){
  const i=a.index,[cx,side,top,jaw,hem,cuff,hand,cm,sk,hair,what]=frontsArt[i],sheet=floor(i/4),X=640*(sheet%2),Y=360*floor(sheet/2),h=cm*.01,U=h/(326-top),r=jaw-top,neck=jaw+5,sh=neck+9,hip=201,knee=258,kid=i<12,student=i>=30&&i<=33,young=kid||student,elder=i>=12&&i<18,
  woman=!young&&[12,13,16,18,19,20,21,22,23,35,37].includes(i),grand=woman&&elder,
  leg=kid?11.87:student?12.46:13.21,A=kid?26.95+i%4*.52:student?29.36:grand?28.2:woman?29.41+i%3*.41:i>33?34:32.2+i%3*.556,B=A-6;
  let bend=elder?(grand?.132:i===17?.178:.102):i===34?.048:0
  a.bend=bend;a.pace=.945+.026*(i%5);a.shape=young?(kid?'아이':'학생'):grand?'할머니':elder?'할아버지':woman?'여성':'남성'
  const grey=[12,13,16,34,36].includes(i),wave=hair.includes('웨이브')
  function pig(hex,L=1,alpha=1){return [((hex>>16)&255)*L/255,((hex>>8)&255)*L/255,(hex&255)*L/255,alpha]}
  const hairCol=grey?({12:0x6c6964,13:0x928b84,16:0xaea69c,34:0x514b44,36:0x57504d})[i]:[0x302720,0x382822,0x2d2623,0x453328,0x27231f][i%5]
  function fabric(y){
   let arr=[0,0,0],n=0
   for(let j=-4;j<=4;j+=2)for(let dx of [7,10,14,-7,-10,-14]){
    let t=(floor((Y+y+j)*1.9)*c.width+floor((X+cx+dx)*1.9))*4
    if(pixels[t]+pixels[t+1]+pixels[t+2]>714)continue
    for(let v=0;v<3;v++)arr[v]+=pixels[t+v];n++
   }
   return arr.map(x=>x/max(n,1)/255)
  }
  let jacketCloth=fabric(sh+21),lowerCloth=fabric(sk?(sk+hem)/2:230),sole=fabric(319),satchel=[0x674736,0x48596d,0x394f47,0x63443a][i%4]
  function tintAt(b,mode,y,u,v,n){
   if(mode===2&&v<.125){
    let cloth=sk&&y>hem+7||y>208?lowerCloth:jacketCloth
    let l=1.013+.053*sin(11*u+(y-sh)*.029)+.044*cos(17*u)+.04*cos((y+4*u)*.132)
    if(abs(u)<.12)l*=.943
    if(y>185&&y<207)l*=.941
    return [...cloth.map(v=>v*l),min(.895,(.125-v)*2.18)]
   }
   if(b>7&&y>309&&v<0)return [...sole,.84]
   if(mode===6)return pig(satchel,1+.038*cos(y*.234)+.051*v,.943)
   if(mode===7)return pig(0xd3b387,1,.96)
   if(mode===8)return pig(0x3a2a1f,.867,.923)
   if(mode===5)return pig(i===14?0x6b6761:i===15?0x645140:0x7e5336,1+.053*sin(y),.956)
   if(mode===3)return pig(hairCol,.954+.15*sin(u*6.21+y*.212),.87)
   if(mode===4)return pig(0xd3a37d,1,.64)
   if(mode===1&&v<-.322)return pig(hairCol,.97,.92)
   return [0,0,0,0]
  }
  function soften(b,y){
   let pair=b===4||b===5?[b-2,159]:b===8||b===9?[b-2,knee]:b===2||b===3?[0,sh+1]:b===6||b===7?[0,hip]:b===1?[0,neck]:null
   if(!pair)return [stride*k+b,0]
   let span=(b===6||b===7)?14:b===1?6:11
   return [stride*k+pair[0],cl(.43-(y-pair[1])/(span*1.85),0,.83)]
  }
  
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
      if(v<=-.71)tex=uv(cx+u*w*.537,top+min(.176,t)*r,cx)
      if(t>.47&&t<.79)m+=Math.pow(max(v,0),28)*2.37*max(0,1-abs(t-.65)*6)
     }else if(mode===2||mode===3){
      if(v<.1&&mode===2)tex=uv(cx+x+u*w*.628,y,cx+x)
      if(mode===3)tex=uv(cx+u*9,top+r*.156,cx)
     }else if(typeof mode==='function')tex=mode(u,v,y)
     if(mode===1&&v<0)m-=(-v)*R*.11*sin(PI*cl((y-top)/r,0,1))
     if(!young&&b===0&&mode===2&&y<hip&&v<0)m-=max(0,(hip-y)/96)*.66
     tints.push(...tintAt(b,mode,y,u,v,n));joint2.push(...soften(b,y))
     P.push(l*U,-m*U,(326-y)*U);UV.push(...tex);J.push(stride*k+b)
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
      index[z+j]=J.length;P.push(...P.slice(3*p,3*p+3));N.push(...N.slice(3*p,3*p+3));J.push(J[p]);UV.push(...t);tints.push(...tints.slice(4*p,4*p+4));joint2.push(...joint2.slice(2*p,2*p+2))
     }
    }
   }
   for(let s=1;s<n-1;s++){let b=start+(rows.length-1)*(n+1);index.push(start,start+s,start+s+1,b,b+s+1,b+s)}
  }
  function orb(b,x,y,z,w,d,H,m){
   form(b,[[y-H,.5,.5,z,x],[y-H*.58,w*.87,d*.87,z,x],[y,w,d,z,x],[y+H*.59,w*.85,d*.88,z,x],[y+H,.5,.5,z,x]],8,m)
  }
  let R=r*(hairBall?.427:hat?.365:.384)*(kid?1.025:1),deep=R*(kid?1.14:1.172)
  let H=[[0,.21,.19],[.056,.55,.5],[.155,.822,.86],[.31,.988,1],[.47,1,1.01],[.58,.961,.99],[.675,.90,.955],[.78,.811,.853],[.899,.603,.64],[.98,.351,.36],[1.009,.186,.173]]
  form(1,H.map(([b,w,d])=>[top+b*r,w*R+(bob&&b>.35?2.3:0),d*deep,max(0,(b-.63)*11)]),24,1)
  form(0,[[jaw-9,8,8],[jaw+4,8.8,9],[neck+10,11,11]],10)
  if(hat){let y=top+(hair==='헌팅캡'?13:18);form(1,[[top,.4,.4],[top+1.5,9,10],[y-4,R*.94,17],[y-2,R,18],[y-1,R*1.421,26,1],[y+.341,R*1.42,26,1]],20,5)}
  // A rounded back, parting, nape and temple locks. The hair surface has its own normals and stroke colour.
  const perm=hairBall||wave,plait=i===5,twin=i===1||plait,tie=hair.includes('묶음')||hair.includes('쪽진')
  if(!hat){
   let base=J.length,n=low?10:36,bands=low?5:12,part=(i%2?1:-1)*(.078+.034*(i%3))
   for(let row=0;row<=bands;row++){
    let t=row/bands
    for(let j=0;j<=n;j++){
     let a=TAU*(j/n-.5),face=cos(a),front=cl((face+.04)*1.09,0,1)
     let reach=face<0?(bob||wave?2.77:tie?2.263:perm?2.59:2.483):(bob||wave?2.44:1.998)
     let end=mix(reach,1.021+(kid?.142:0)+.095*sin(a*4+i*1.1)+.062*cos(i*1.24),Math.pow(front,.61))
     let b=.018+t*(end+.043*sin(8*a+i)),s=sin(b),z=cos(b),sweep=a+part*(1-t)*(.8+.2*face)+.047*sin(i+3*t+a*2)
     let ridge=sin(a*(perm?9.:15.)+6.*t+sin(4.*a+i)*.66)
     let wavy=(perm?.058:.018)*ridge*sin(t*PI)+.017*cos(a*7-3*t)
     let radius=R*(1.051+(perm?.087:0)+wavy)
     let l=radius*sin(sweep)*s,m=deep*(1.048+(perm?.07:0)+wavy)*cos(sweep)*s-1.07-1.2*t
     let y=top+r*.453-z*r*(perm?.509:.479)
     if(t>.69&&face<.18&&(bob||wave)){
      let f=(t-.69)/.31;y+=f*(bob?3.66:1.93);l+=sin(a)*f*(bob?4.1:1);m+=min(0,face)*f*5.7
     }
     let id=J.length
     P.push(l*U,-m*U,(326-y)*U);J.push(stride*k+1);joint2.push(stride*k+1,0)
     N.push(sin(sweep)*s,-cos(sweep)*s,z);UV.push(...uv(cx+sin(a)*5,top+r*(.15+.044*t),cx))
     tints.push(...pig(hairCol,1.047+.176*ridge+.102*cos(5*a+i)+.19*z-(t>.91?.081:0),.948))
     if(row&&j)index.push(id-n-2,id-1,id,id-n-2,id,id-n-1)
    }
   }
   for(let s=1;s<n-1;s++)index.push(base,base+s,base+s+1)
   if(!low&&perm){
    let n=hairBall?20:13
    for(let j=0;j<n;j++){
     let a=j*TAU/n,relief=3.68+.7*sin(i+7*j),fr=cos(a)
     let y=top+r*(fr>.44?.21:.39+.067*cos(j*7.11))
     orb(1,R*.999*sin(a),y,deep*(fr>.45?.695:1.019)*fr-1.7,relief,4.07,4.55,3)
     if(fr<.16){
      orb(1,R*.993*sin(a+.086),jaw-15+2*cos(3*j),deep*1.09*fr-3.52,4.54,5.04,5.84,3)
      if(hairBall)orb(1,R*.936*sin(a-.03),jaw-24+2*sin(3*j),deep*1.125*fr-3.3,4.84,5.21,5.74,3)
     }
    }
   }
  }
  if(!low){
   for(let s of [-1,1]){
    if(!hairBall&&!bob)orb(1,s*R*.925,top+r*.628,.21,2.21,3.06,4.22,4)
    if(twin){
     orb(1,s*(R-1.22),jaw-9,-8,5.724,7.17,9.72,3)
     if(plait)for(let j=0;j<6;j++)orb(1,s*(R+.32+1.21*cos(j*PI)),jaw-4+j*4.292,-5+j*2.53,3.16-j*.156,3.747,3.49,3)
    }
    if(bob||wave)orb(1,s*R*.918,jaw-11,-6,4.44,10,11.726,3)
   }
   if(tie){
    let bun=hair.includes('쪽진')
    orb(1,0,jaw-10,-R*1.39,bun?10.3:6.1,7.22,bun?7.979:6.51,3)
    if(!bun)form(1,[[jaw-10,3.53,4,-R*1.095],[jaw-5,5.984,5,-R*1.29],[jaw+5,6.06,5.432,-R*1.39,1.044],[jaw+12,4.332,4.3,-R*1.319,2.251],[jaw+17,2.35,2.62,-R*1.218,4]],10,3)
   }
  }
  const coat=max(hem,193),T0=B+(i>33?1:0),W=T0+(woman?1.24:0)
  // Cloth envelope. Young characters only use the straight school and play pattern.
  let jacket
  if(young)jacket=[[neck-5,8,8],[neck+2,15.76,12.173],[sh+1,W+.85,14.91],[sh+14,W,15.09],[sh+32,W,15.74],[190,W,15.42],[207,W-.49,15.28]]
  else if(woman){
   const y=grand?168:159+i%3*2.2,room=grand?1.63:i===21?.671:0
   jacket=[[neck-5,9,8.3],[neck+1,15.38,11.23,-.53],[sh-1,W-.86,14.17,-.42],[sh+6,W+.81,15.20,-.51],[sh+17,W+.16,17.18,.66],[sh+26,W-.44,17.21,1.03],[y-6,W-2.02+room,15.48+room,.45],[y,W-2.46+room,14.837+room,.15],[y+12,W-.86,15.81+room,-.27],[192,W+1.7,17.634,-.42],[202,W+1.88,17.42,-.49],[208,W+1.212,16.44,-.49]]
  }else{
   let belly=[26,27,34,36,15,17].includes(i)?3.425:1.27
   jacket=[[neck-6,9,8],[neck+3,18,13,-.48],[sh,W+.79,16.01,-1.2],[sh+9,W+1.43,17.61,-.61],[sh+30,W,17.18,.36],[161,W-.831,17.09+.61*belly,.31*belly],[184,W+.105,17.01+belly,.64*belly],[199,W+.49,16.78+.35*belly,.34*belly],[208,W-.131,15.81,.314]]
  }
  form(0,jacket,16,2)
  if(sk)form(a.sit?6:0,[[hem-7,W-.21,16.52],[hem+2,W+.98,17],[max(hem+9,204),W+2.96,18.39,-.34],[sk-3,W+(sk>280?13:7),20.68,1.3],[sk,W+(sk>280?12:6),20.71,1.52]],16,2)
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
  if(what==='배낭'){
   form(0,[[sh+1,13,4,-18],[sh+8,19,8,-21],[sh+18,21,9,-22],[176,21,10,-22],[186,18,7,-21],[189,15,5,-20]],12,6)
   if(!low){
    form(0,[[149,13,1,-31],[152,16,3,-31],[174,16,4,-31],[178,13,1,-30]],10,6)
    form(0,[[151,14,.55,-34],[153,14,.55,-34]],8,8)
    form(0,[[129,5,1,-31],[133,5,1,-31]],6,7)
    for(let s of [-1,1])form(0,[[sh,2.3,5,5,14*s],[sh+13,2.6,2,14,17*s],[158,2.3,2,12,16*s],[179,2,3,2,23*s]],6,6)
   }
  }
  if(bag&&i!==7){
   let l=[18,19,29,31].includes(i)?-1:1,b=l===1?5:4,w=i===7?12:16,off=l*(A+6),y=i===7?281:252;
   if(i===31)y=210
   let sample=(u,v,y)=>uv(cx+off+u*(w-1),y,cx+off)
   form(b,[[y-40,w-3,4,2,off],[y-38,w,5,2,off],[y-2,w,6,2,off],[y,w-1,5,2,off]],8,sample)
   for(let s of [-1,1])form(b,[[min(hand,y-50),1.21,1.21,2,l*A],[y-39,1.12,1.12,2,off+s*8]],6,sample)
  }
  if(i===17)form(4,[[190,2,2,3,-35],[196,2,2,7,-35],[324,2,2,10,-37]],6,()=>uv(cx-35,193,cx))
 }
 // The five fitted figures use true solids throughout, including the far silhouettes.
 const textile=weave1991(),made=[],pilots=[1,30,20,13,24];
 function fit(a,k,lod){
  let slot=stride*k;a.boneCount=stride;
  index=[];
  function pigment(c,l=1,alpha=1){return [((c>>16)&255)*l/255,((c>>8)&255)*l/255,(c&255)*l/255,alpha]}
  function point(b,x,y,z,nx,ny,nz,c,u=0,v=0,s=0,w=0){
   const j=J.length;
   P.push(x,-z,y); N.push(nx,-nz,-ny); J.push(slot+b);joint2.push(slot+s,w);UV.push(u,v);tints.push(...c);
   return j
  }
  function triangle(a,b,c){index.push(a,b,c)}
  tailor1991({i:a.index,a,k,lod,pigment,point,triangle});
  return new Uint32Array(index)
 }
 for(let [k,a] of actors.entries()){
  if(pilots.includes(a.index)){
   a.handmade=true;a.high=fit(a,k,0);a.mid=fit(a,k,1);a.low=fit(a,k,2);
   made.push({id:a.id,index:a.index,triangles:[a.high.length/3,a.mid.length/3,a.low.length/3]});
  }else{
   index=[];tailor(a,k,false);a.high=new Uint32Array(index);
   index=[];tailor(a,k,true);a.low=new Uint32Array(index);
  }
  cap+=a.high.length;
 }
 stats.fitted=made;
 if(!P.every(Number.isFinite)||!N.every(Number.isFinite)||!tints.every(Number.isFinite)||!UV.every(Number.isFinite))throw new Error('Bad garment vertex')
 
 let geo=new T.BufferGeometry;
 for(let [attr,data,n]of [['position',P,3],['normal',N,3],['uv',UV,2],['joint',J,1],['jointMix',joint2,2],['pigment',tints,4]])geo.setAttribute(attr,new T.Float32BufferAttribute(data,n))
 let ix=new T.BufferAttribute(new Uint32Array(cap),1).setUsage(T.DynamicDrawUsage);geo.setIndex(ix)
 let shader=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{images:{value:ink},cloth:{value:textile},bones:{value:bones}},vertexShader:`
 uniform highp sampler2D bones;
 attribute vec4 pigment;attribute vec2 jointMix;varying vec4 bodyTint;attribute float joint;varying vec2 uvArt;varying vec3 worldNormal;
 void main(){int j=int(joint);mat4 b=mat4(texelFetch(bones,ivec2(0,j),0),texelFetch(bones,ivec2(1,j),0),texelFetch(bones,ivec2(2,j),0),texelFetch(bones,ivec2(3,j),0));
 bodyTint=pigment;
 if(jointMix.y>0.001){
  int k=int(jointMix.x);mat4 b2=mat4(texelFetch(bones,ivec2(0,k),0),texelFetch(bones,ivec2(1,k),0),texelFetch(bones,ivec2(2,k),0),texelFetch(bones,ivec2(3,k),0));
  b=b*(1.-jointMix.y)+b2*jointMix.y;
 }
 worldNormal=mat3(b)*normal;uvArt=uv;gl_Position=projectionMatrix*viewMatrix*b*vec4(position,1.);}`,
 fragmentShader:`varying vec4 bodyTint;uniform sampler2D images;uniform highp sampler2DArray cloth;
 varying vec2 uvArt;varying vec3 worldNormal;
 void main(){
  vec3 n=normalize(worldNormal);
  float nl=dot(n,vec3(-.365,-.566,.74));
  vec3 dye=bodyTint.rgb;
  if(bodyTint.a<.9999){
   dye=mix(texture2D(images,uvArt).rgb,dye,bodyTint.a);
  }else if(bodyTint.a>1.5){
   dye*=texture(cloth,vec3(uvArt,bodyTint.a-2.)).rgb*1.4;
  }
  vec3 bright=vec3(.911,.892,.888)+vec3(.217,.206,.187)*nl+.060*n.z;
  if(bodyTint.a>.9999){
   float facing=abs((mat3(viewMatrix)*n).z);
   bright=vec3(.936,.922,.915)+vec3(.18,.173,.155)*nl+.043*n.z;
   bright*=1.-.30*pow(1.-facing,3.0);
  }
  gl_FragColor=vec4(dye*bright+.013,1.);
 }`})
 peopleMesh=new T.Mesh(geo,shader);peopleMesh.frustumCulled=false;mobileStage.add(peopleMesh)
 stats.bodies={near:cap/3,far:actors.reduce((n,a)=>n+a.low.length/3,0),vertices:P.length/3}
 let off=0,lux=0; const mBody=new T.Matrix4,poses6=Array.from({length:stride},()=>new T.Matrix4),rot6=new T.Euler,d6=V(0,0,0),p6=V(0,0,0);

 return {reset(){off=0;lux=0},push(a,x,y,z,d,t,small=false,portrait=false){
  let id=small?a.low:a.high;
  if(a.handmade&&!small&&!portrait&&!a.studio6){
   let px=camera.isPerspectiveCamera?camera.projectionMatrix.elements[5]*canvas.height*.5/max(.25,hypot(camera.position.x-x,camera.position.y-y)):canvas.width/view[5];
   if(px*a.scale<29)id=a.low;
   else if(px*a.scale<153||lux>=2)id=a.mid;
   else lux++
  }
  ix.array.set(id,off);off+=id.length;
  let seated=a.sit&&!portrait,walk=portrait?0:(a.gait||0),u=a.steps*PI*a.pace,bob=-.011*walk*cos(2*u)-.004*walk,side=.018*walk*sin(u+.12),seat=seated?a.joint[6].z-.078:0;
  // New fittings solve each two-link leg against the pavement. The heel rolls
  // down after contact, then the sole pivots on its toe until the next swing.
  let solve=a.handmade&&!seated&&!a.knee&&!a.leg&&!portrait;
  if(solve)bob=(-.017-.050*sin(u)**2)*walk*a.scale;
  let body=mBody.makeRotationZ(d+PI/2).setPosition(x+side*cos(d+PI/2),y+side*sin(d+PI/2),z+bob-seat)
  function put(n,m){m.toArray(M,16*(a.slot*stride+n))}
  function pose(parent,i,ax,ay=0,az=0){
   let p=a.joint[i],m=poses6[i].makeRotationFromEuler(rot6.set(ax,ay,az,'ZXY'));
   m.setPosition(d6.copy(p).sub(p6.copy(p).applyMatrix4(m)));m.premultiply(parent);put(i,m);return m
  }
  let idle=portrait?0:sin(a.index*1.68+t*1.61),tip=(portrait&&a.handmade?0:a.bend||0)+(portrait?0:a.lean||0);
  let trunk=pose(body,0,tip+(seated?.096+.026*idle:.043*walk+.018*walk*cos(2*u)),.036*walk*sin(u)+.009*idle,.086*walk*sin(u+.191))
  pose(trunk,1,-tip*.58+.039*idle,0,portrait?0:(a.look??(.154*sin(t*.93+a.index)+idle*.05)))
  let frontSwing=0,backSwing=0;
  for(let j=0;j<2;j++){
   let s=j?1:-1,phase=sin(u)*s,arm=portrait?0:(a.arm?.[j]??(seated?-.41:-sin(u-.19)*s*walk*.357+.052*idle-.093));
   let carrying=a.handmade&&a.index===24&&j===1
   let flex=portrait?0:(a.elbow?.[j]??(seated?-.795-(.213+.21*idle)*(j?1:.1):-.151-walk*(.269+.156*sin(u-.19)*s)))
   if(a.handmade&&!portrait&&!seated){
    let swing=sin(u-.11)*s*walk
    arm=a.arm?.[j]??(carrying?.02-.211*swing:.028-.337*swing+.021*idle+.048*walk)
    flex=a.elbow?.[j]??(carrying?-.059:-.097-.122*walk-.094*swing)
   }
   let elbow=pose(trunk,2+j,arm,-s*((a.handmade?portrait?0:carrying?.043:.018:.048)+(portrait?0:(a.spread||0))))
   let hand=pose(elbow,4+j,flex)
   if(carrying)pose(hand,12,portrait?0:-.85*(arm+flex+tip)-.043*walk)
   let hip=seated?-1.54:phase*walk*.401-.083*walk+(portrait?0:a.leg?.[j]||0),
       knee=seated?1.61:(.071+.733*max(0,-cos(u+.119)*s))*walk+(portrait?0:a.knee?.[j]||0),foot=0
   if(solve&&walk>0){
    let p=a.joint,L=p[6].z-p[8].z,R=p[8].z-p[10].z,ankle=p[10].z,
        scale=a.scale,f=cos(u)*s,swing=max(0,-f),
        reach=walk*(.34*scale)*(f>=0?.14*phase+.86*Math.asin(phase)*2/PI:phase),
        roll=walk*((phase>0?.342:-.182)*phase**6+.29*swing*max(0,.55+phase)),
        pin=(roll>0?-.156:.052)*scale,raise=.058*scale*swing*swing*walk,
        zGoal=L+R+bob-raise-(ankle*(cos(roll)-1)-sin(roll)*pin),
        yGoal=reach+ankle*sin(roll)+pin*(1-cos(roll))
    knee=Math.acos(cl((yGoal*yGoal+zGoal*zGoal-L*L-R*R)/(2*L*R),-1,1))
    hip=Math.atan2(yGoal,zGoal)-Math.atan2(R*sin(knee),L+R*cos(knee))
    foot=roll-hip-knee
   }
   let thigh=pose(body,6+j,hip,-s*(portrait?0:a.split||0))
   let shin=pose(thigh,8+j,knee)
   if(a.handmade){
    pose(shin,10+j,foot)
    frontSwing=min(frontSwing,hip);backSwing=max(backSwing,hip)
   }
  }
  if(a.handmade&&(a.index===1||a.index===20)){
   // Independent faces of a hanging garment pick up the leading and trailing leg.
   for(let j=0;j<2;j++){
    let g=pose(body,12+j,(j?backSwing:frontSwing)*.89)
    if(!portrait&&a.split){g.scale(d6.set(1+1.46*abs(a.split),1,1));put(12+j,g)}
   }
  }
 },finish(){geo.setDrawRange(0,off);ix.updateRange.count=off||-1;ix.needsUpdate=true;bones.needsUpdate=true}}
}
let crowd;
