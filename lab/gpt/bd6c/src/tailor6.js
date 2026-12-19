// 봉덕동 1991. Five garment patterns measured in the original sheets' 1344 x 756 grid.
// The repeat tiles describe threads and dye only. No part of a drawing wraps around a limb.
function weave1991(){
 const S=192,A=8,sheet=document.createElement('canvas');sheet.width=sheet.height=S;
 let ctx=sheet.getContext('2d'),buf=new Uint8Array(A*S*S*4),state=1414741;
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 function line(c,w,...path){
  ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();for(let j=0;j<path.length;j+=2)ctx.lineTo(path[j],path[j+1]);ctx.stroke()
 }
 function dot(x,y,w,c,d=w,a=0){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,d,a,0,TAU);ctx.fill()}
 function stripe(x,w,c){ctx.fillStyle=c;ctx.fillRect(x,0,w,S);ctx.fillRect(0,x,S,w)}
 for(let n=0;n<A;n++){
  ctx.fillStyle='#b8b8b8';ctx.fillRect(0,0,S,S);
  if(n===0){
   // Mirrored knit over-under, twined cable down the middle of each rib.
   for(let x=0;x<S;x+=48){
    line('#989799',3,x+3,0,x+3,S);line('#d4d2cd',2,x+7,0,x+7,S)
    for(let y=-32;y<S+32;y+=32){
     line('#a19f9e',3,x+16,y,x+24,y+18,x+32,y);line('#c6c7c9',3,x+18,y,x+27,y+14,x+33,y)
     line('#aca9a6',4,x+13,y+16,x+23,y+31,x+36,y+16)
     line('#cbc9c4',2,x+13,y+12,x+23,y+27,x+36,y+12)
    }
    line('#999999',2,x+43,0,x+43,S);
   }
  }else if(n===1){
   for(let x=0;x<S;x+=16){line('#939394',3,x,0,x,S);line('#d1d1d0',2,x+5,0,x+5,S)}
  }else if(n===2){
   // Schoolgirl's brushed tartan, the loom directions follow each fold.
   ctx.fillStyle='#8a9697';ctx.fillRect(0,0,S,S)
   stripe(23,57,'#414960af');stripe(75,49,'#73907da0');stripe(122,40,'#ac958590')
   stripe(48,6,'#af5c49db');stripe(32,3,'#decfa399');stripe(64,4,'#e0cb9e90');stripe(138,3,'#d7c2a484')
   stripe(86,6,'#1b223183');stripe(150,8,'#2633387c')
  }else if(n===3){
   stripe(6,38,'#958e8c82');stripe(56,2,'#e1e0dc');stripe(69,4,'#e7e6dd')
   stripe(141,2,'#cacbce');stripe(158,2,'#b3bbbc');stripe(170,3,'#b4babd')
  }else if(n<7){
   let pale=n===5,rounder=n===6;ctx.fillStyle=pale?'#bab9b5':rounder?'#696e7b':'#888791';ctx.fillRect(0,0,S,S)
   function bloom(x,y,r,main,edge){
    for(let j=0;j<(rounder?9:5);j++){
     let a=j*TAU/(rounder?9:5)+.241;
     dot(x+cos(a)*r*.61,y+sin(a)*r*.61,r*.41,main,r*(rounder?.212:.302),a)
     dot(x+cos(a)*r*.42,y+sin(a)*r*.42,r*.22,edge,r*.125,a)
    }
    dot(x,y,r*.23,edge)
   }
   for(let j=0;j<4;j++)for(let k=0;k<4;k++){
    let x=24+j*48,y=23+k*48,r=(j+k)%2;
    let dx=rounder?0:rand()*12-6,dy=rounder?0:rand()*12-6
    if(!r){bloom(x+dx,y+dy,rounder?22:14,pale?'#bc9081':rounder?'#ebaea7':'#deaca6',pale?'#d5ab9d':'#b3958b')}
    else {bloom(x+dx,y+dy,rounder?9:7,pale?'#a09b7b':'#bdb5b5',pale?'#cfb69d':'#ccc0b8')}
    if(!rounder){
     dot(x+12,y-8,6,pale?'#959775':'#998996',2.8,-.73);dot(x+8,y-13,4,pale?'#9f9b84':'#95888c',2,-1.66)
     dot(x-9,y+10,5,pale?'#a59e7e':'#918e98',2,-1.32);dot(x-14,y+7,5,pale?'#9c9c7b':'#9eac9c',2,-.84)
    }
   }
  }else{
   for(let y=-12;y<S+8;y+=8)for(let j=0;j<S;j+=12)line('#adadad',1.2,j,y,j+6,y+3,j+12,y)
  }
  const d=ctx.getImageData(0,0,S,S).data
  for(let j=0;j<d.length;j+=4){
   let p=(rand()-.5)*(n===0?20:10)+(((j>>2)&1)?1:-1)*3;
   d[j]+=p;d[j+1]+=p;d[j+2]+=p;
  }
  buf.set(d,n*S*S*4)
 }
 const t=new T.DataArrayTexture(buf,S,S,A)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
 t.generateMipmaps=true;t.anisotropy=min(4,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true
 return t
}

// x runs across the shoulders; y is a row in the reference elevation; z projects forward.
// Positive depth points to the camera. Joint ids match the existing GPU palette.
function tailor1991({i,a,k,lod,pigment,point,triangle}){
 const child=i===1,student=i===30,apron=i===20,gran=i===13,office=i===24,suit=office||student
 const fine=lod===0,mid=lod===1,far=lod===2,L=(x,y,z)=>[x,y,z][lod]
 const [top,chin,height,shoulder,A,elbow,wrist,hip,B,knee,skin]=({
  1:[129,230,128,267,56,347,429,405,25,525,0xf1c5a6],
  30:[118,208,168,248,55,324,412,404,26,531,0xe6b698],
  20:[111,210,155,247,57,323,406,401,28,528,0xe2ab89],
  13:[118,215,152,251,58,323,407,400,28,531,0xd5a17e],
  24:[115,204,169,247,60,322,413,404,26,530,0xe8b495]
 })[i]
 const U=height*.01/(686-top),G=chin-top
 const joint=[[0,hip],[0,chin+10],[-A,shoulder],[A,shoulder],[-A,elbow],[A,elbow],[-B,hip],[B,hip],[-B,knee],[B,knee],[-B,648],[B,648],[office?68:0,office?438:hip],[0,hip]]
 a.joint=joint.map(([x,y],i)=>V(x*U,i===12&&office?-7*U:0,(686-y)*U));a.slot=k
 a.bend=gran?.073:0;a.pace=1;a.shape=child?'아이':student?'학생':gran?'할머니':office?'남성':'여성'
 function vertex(x,y,z,nx,ny,nz,rgba,uv=[0,0]){return point(1,G*x*U,(686-top-y*G)*U,z*G*U,nx,ny,nz,rgba,uv[0],uv[1],1,0)}
 sculptHead6({i,lod,pigment,vertex,triangle})
 const sides=[-1,1],pow=Math.pow,sp=(x,e)=>abs(x)<1e-9?0:Math.sign(x)*pow(abs(x),e),bell=(x,s)=>Math.exp(-x*x/(s*s)),smooth=(a,b,v)=>{let q=cl((v-a)/(b-a),0,1);return q*q*(3-2*q)}
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],norm=t=>{let d=hypot(...t)||1;return [t[0]/d,t[1]/d,t[2]/d]},cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
 const blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
 function emit(part,p,n,c){
  let [x,y,z,shade=1,u=0,v=0,tile=1]=p,b=part,pair=b,w=0
  if(typeof part==='function'){[b,pair=b,w=0]=part(x,y,z)}
  return point(b,U*x,U*(686-y),U*z,n[0],n[1],n[2],pigment(c,shade,tile),u,v,pair,w)
 }
 // Single vertex topology through cuffs, knees and elbows. Seam copies share normals.
 function net(part,c,nu,nv,fn,closed=false,invert=1,cap=0){
  let p=[],ids=[],du,dv
  for(let j=0;j<=nv;j++){let row=[];for(let h=0;h<=nu;h++)row.push(fn(h/nu,j/nv,j,h))
   if(closed&&hypot(...sub(row[0],row[nu]))>.0001)throw new Error('Open cloth seam '+i+' / '+j)
   p.push(row)}
  for(let j=0;j<=nv;j++){
   let row=[];ids.push(row)
   for(let h=0;h<=nu;h++){
    let pt=p[j][h]
    du=sub(p[j][h<nu?h+1:closed?1:h],p[j][h?h-1:closed?nu-1:h]);dv=sub(p[min(nv,j+1)][h],p[max(0,j-1)][h])
    let n=norm(cross(du,dv));if(hypot(...n)<.0001)n=[0,j?1:-1,0]
    if(invert<0)n=n.map(z=>-z)
    let id=emit(part,pt,n,typeof c==='function'?c(pt,j,h):c);row.push(id)
    if(j&&h){let s=ids[j-1][h-1],t=ids[j-1][h],r=row[h-1];triangle(s,r,id);triangle(s,id,t)}
   }
  }
  if(cap){
   for(let w of [0,nv])if((w?2:1)&cap){
    let strip=ids[w];for(let t=1;t<nu-1;t++)triangle(strip[0],strip[t],strip[t+1])
   }
  }
 }
 function tube(b,col,pts,r=.77,n=4){
  let len=pts.length-1,sections=[],prev
  for(let j=0;j<=len;j++){
   let pt=pts[j],t=norm(sub(pts[min(len,j+1)],pts[max(0,j-1)]));
   let e=prev||((abs(t[2])<.84)?[0,0,1]:[0,1,0]),v=norm(cross(t,e)),u=norm(cross(v,t))
   prev=u;let size=pt[3]??r;sections.push([u,v,size])
  }
  net(b,col,n,len,(q,t,j)=>{let [u,v,d]=sections[j],s=sin(q*TAU)*d,c=cos(q*TAU)*d;return [0,1,2].map(k=>pts[j][k]+c*u[k]+s*v[k])},true,1,3)
 }
 function oval(b,col,x,y,z,w,h,d,n=8,m=4){
  net(b,col,n,m,(u,v)=>{let a=TAU*u,t=PI*(v-.5)*.988;return [x+sin(a)*w*cos(t),y+h*sin(t),z+d*cos(a)*cos(t)]},true,1,3)
 }
 // Horizontal rings [row,half width,front,back,centre x]. Superelliptic sections for cloth and leather.
 function ring(b,col,rows,n,ex=.99,fx=null,cap=3){
  net(b,col,n,rows.length-1,(u,t,j,h)=>{
   let [y,w,f,r,x=0]=rows[j],angle=TAU*(u-.5),s=sin(angle),c=cos(angle)
   let p=[x+sp(s,ex)*w,y,(f+r)*.5+sp(c,ex)*(f-r)*.5,1,0,0,1]
   if(fx)fx(p,angle,s,c,j,u,h)
   return p
  },true,1,cap)
 }
 function rowAt(rows,y){
  let j=1;while(j+1<rows.length&&rows[j][0]<y)j++
  let a=rows[j-1],b=rows[j],q=cl((y-a[0])/(b[0]-a[0]),0,1)
  return [mix(a[1],b[1],q),mix(a[2],b[2],q),mix(a[3],b[3],q)]
 }
 function panelSurface(rows,ex,flip=1){
  return function(x,y,d=0){
   let [w,f,r]=rowAt(rows,y),cs=pow(max(.001,1-pow(abs(x/w),2/ex)),ex*.5)
   return [x,y,(f+r)*.5+flip*((f-r)*.5*cs+d)]
  }
 }
 function stroke(b,fn,c,pts,d=.9,r=.68,n=4){
  const samples=[]
  for(let j=0;j<pts.length;j++){
   let [x,y,o=0]=pts[j]
   if(j&&fine){
    let [x0,y0,d0=0]=pts[j-1],k=Math.ceil(max(abs(x-x0)/7,abs(y-y0)/13))
    for(let q=1;q<k;q++)samples.push(fn(mix(x0,x,q/k),mix(y0,y,q/k),d+mix(d0,o,q/k)))
   }
   samples.push(fn(x,y,d+o))
  }
  tube(b,c,samples,r,n)
 }
 function facing(b,fn,col,rows,s=1,d=2,bow=0,n=L(7,4,2),flip=1,selvage=false,pat=null){
  if(fine){
   let list=[rows[0]]
   for(let j=1;j<rows.length;j++){
    let a=rows[j-1],b=rows[j],k=Math.ceil(abs(b[0]-a[0])/14)
    for(let t=1;t<k;t++)list.push(a.map((x,l)=>mix(x,b[l],t/k)))
    list.push(b)
   }
   rows=list
  }
  function sample(u,j){
   let [y,l,r,a=0,h=0]=rows[j],x=s*mix(l,r,u)
   let p=fn(x,y,d+mix(a,h,u)+bow*sin(PI*u))
   if(pat)p.push(1,x/pat[1],y/pat[2],pat[0])
   return p
  }
  net(b,col,n,rows.length-1,(u,t,j)=>sample(u,j),false,s*flip)
  if(selvage&&fine)for(let k of [0,1])net(b,col,1,rows.length-1,(u,t,j)=>{
   let p=sample(k,j);p[2]-=flip*(abs(d)+abs(bow)+2)*u;p[3]=.69;return p
  },false,k?s:-s)
 }
 function seam(b,col,fn,rows,s,d=3,r=.70){
  for(let h of [1,2])stroke(b,fn,col,rows.map(q=>[s*q[h],q[0],q[h+2]||0]),d,r)
 }
 const coat=child?0xa75245:student?0x26324a:office?0x78777a:gran?0x99998a:0x743951
 const coatLight=child?0xb65f4e:student?0x34415c:office?0x868486:gran?0xacaa99:0x85495e
 const ink=child?0x723529:student?0x151b2e:office?0x373437:gran?0x595849:0x482334
 const blouse=child?0xf4e8d8:student?0xf4f2f3:office?0xf8f4ef:gran?0xe8d5b8:0xeee1c9
 const trousers=student?0x403e3d:office?0x797779:gran?0x423a4a:0x423a48
 const vest=gran||apron
 const limb=child?69:student?69:office?69:gran?72:73
 const shirtY=child?235:student?205:office?202:gran?212:207
 // Separate neck and shirt stand. The turned-back collar closes around the neck.
 if(!far)ring(0,skin,[[chin-G*.27,16,14,-18],[chin-4,16.8,15,-17.5],[shirtY+9,18.7,18,-20],[shoulder,22,22,-21]],L(18,10,6),.96,(p,a,s,c,j)=>{p[3]=[.62,.78,.89,.80][j]})
 const topY=child?238:student?206:office?204:gran?215:212
 let coatRows=child?
 [[238,18,22,-22],[244,34,26,-27],[251,50,31,-33],[260,55,34,-35],[282,56,38,-39],[320,53,40,-41],[347,52,41,-40],[370,54,42,-41],[390,57,42,-42],[398,55,41,-42],[401,55,41,-42],[412,55,40,-41],[415,54,39,-40]]:
 student?[[206,18,19,-22],[215,35,27,-31],[226,54,34,-36],[235,59,36,-39],[241,61,37,-41],[250,61,38,-42],[267,57,42,-42],[289,56,44,-42],[307,54,43,-41],[336,51,42,-39],[375,54,43,-42],[403,55,44,-43],[421,56,44,-42],[429,54,43,-41]]:
 office?[[204,18,20,-22],[214,33,27,-31],[224,55,34,-38],[231,61,37,-42],[236,63,39,-43],[250,62,42,-46],[271,59,44,-45],[291,57,46,-45],[315,54,46,-43],[337,52,47,-42],[351,53,49,-42],[381,56,51,-44],[423,58,50,-46],[437,58,49,-45],[439,57,48,-43]]:
 gran?[[215,18,20,-21],[221,34,27,-30],[229,54,31,-38],[234,56,35,-41],[243,56,38,-43],[267,55,42,-46],[290,55,49,-48],[307,56,51,-48],[319,55,50,-47],[335,53,47,-46],[355,54,48,-46],[379,58,49,-48],[399,60,49,-49],[415,60,48,-48],[420,59,47,-47]]:
 [[212,18,21,-22],[218,33,26,-28],[228,53,33,-40],[232,55,36,-42],[241,55,37,-43],[259,54,41,-45],[277,53,47,-45],[292,54,51,-45],[304,54,51,-44],[318,53,47,-43],[331,52,46,-42],[338,54,47,-43],[344,52,45,-43],[349,48,43,-43],[373,54,46,-46],[398,60,47,-48],[410,61,47,-49]]
 function drapeBone(x,y,z){
  const base=smooth(hip-16,hip+31,y),m=smooth(.01,apron&&z>0?20:38,abs(z))
  return [0,z>0?12:13,base*(.067+(apron&&z>0?.93:.90)*m)]
 }
 // No hidden high-detail primitives at distance. Keep the fitted outlines, gait
 // and silhouette of each bag, with untextured area averages for tiny motifs.
 if(far){
  ring(0,skin,[[chin-21,17,16,-18],[shoulder,20,23,-21]],6,.93,null,0)
  ring(0,coat,[[topY,19,22,-22],[shoulder-11,59,37,-38],[shoulder+46,57,vest?51:45,-45],[350,51,45,-42],coatRows.at(-1)],8,.8)
  net(0,blouse,2,2,(u,v,j)=>[(2*u-1)*[20,24,1][j],[topY+6,shoulder,shoulder+55][j],[32,43,52][j]])
  if(suit)net(0,0x5a2c37,1,1,(u,v)=>[(2*u-1)*7,topY+21+77*v,39+16*v])
  for(let s of sides){
   let b=s===1?3:2,c=b+4,X=limb*s,step=vest?30*s:26*s
   const arm=(x,y,z)=>[b,b+2,smooth(elbow-11,elbow+15,y)]
   ring(arm,vest?blouse:coat,[[shoulder-11,13,19,-19,A*s],[elbow-5,16,20,-19,X],[wrist,13,20,-9,X]],6,.79)
   ring(b+2,skin,[[wrist-3,8,16,-2,X],[wrist+22,9,18,-3,X],[wrist+38,5,13,1,X-3*s]],5,.93,null,2)
   const joint=(x,y,z)=>[c,c+2,smooth(knee-24,knee+17,y)]
   ring(joint,child?skin:vest?0x2f2936:trousers,
    [[hip-2,child?19:27,37,-36,B*s],[knee,child?17:vest?29:21,child?18:30,child?-17:-32,step],[child?603:vest?641:655,child?15:19,child?14:21,child?-16:-24,step]],6,.82)
   if(!suit)ring(c+2,child?0xf0e6d5:skin,[[child?593:637,15,15,-18,step],[665,12,17,-12,step]],5,.85,null,0)
   ring(c+4,student?0xe4ddcf:child?0x60667a:vest?0x3c3839:0x262427,
    [[645,13,20,-20,step],[670,18,53,-24,step],[685,18,55,-24,step]],6,.62)
  }
  if(child||apron){
   ring(drapeBone,child?0x384047:0x627083,child?
    [[408,52,40,-41],[436,60,47,-47],[516,72,59,-58]]:
    [[345,51,47,-46],[415,65,54,-52],[495,70,56,-51]],8,.94,null,0)
  }
  if(student)ring(0,0x35415a,[[242,25,-40,-65],[273,44,-30,-88],[366,46,-36,-94],[381,31,-41,-84]],8,.54)
  if(office)ring(12,0x322c2a,[[445,9,30,-28,69],[452,12,56,-46,69],[534,12,57,-47,69]],6,.21)
  return
 }

 let throat=child?13:gran?18:apron?15:13
 let endY=coatRows.at(-1)[0],exp=.9,front=panelSurface(coatRows,exp),back=panelSurface(coatRows,exp,-1)
 function torso(p,a,s,c,j,u){
  let x=p[0],y=p[1],waist=bell(y-(vest?334:349),31),deep=pow(abs(s),3),knee=bell(y-endY,50)
  let pinch=sin(11*a+y*.015)*1.06+sin(16*a+.9)*.6,
      pleat=.91*sin(10*a+sin(y*.025))+.5*sin(19*a-y*.03),
      volume=deep*pinch*waist+pleat*(.35*deep+.52*waist+.3*knee)
  p[2]+=volume*c;p[0]+=volume*s
  p[1]+=throat*max(c,0)**1.6*bell(y-topY,17)
  p[3]=1+volume*.074-.13*bell(y-topY,30)-deep*(.067+.188*bell(y-293,48))-.041*waist
  p[3]-=.119*bell(y-endY+2,5)+.059*bell(y-endY+23,4)
  if(student)p[3]-=.15*bell(abs(x)-39,11)*bell(y-261,54)
  if(suit)p[3]-=.11*bell(abs(x)-30+.31*(y-238),7)*bell(y-273,39)
  if(suit){
   p[3]-=.075*bell(x,9)*knee
   p[1]-=knee*(student?(c>0?bell(x,11)*13:bell(x,6)*6)+4*s*s:5*s*s)
  }else{
   p[2]+=c*bell(x,7)*bell(y-300,23)*.37
   p[1]-=knee*(3*s*s+bell(x,7)*2)
  }
  if(!far){
   let band=y>endY-19&&!suit;
   p[4]=u*(band?6:5);p[5]=y/(band?41:53);p[6]=suit?9:band?3:2
  }
 }
 // Keep layers in different primitives so the knitted hem does not interpolate material ids.
 const torsoPart=(x,y,z)=>[0,x>0?7:6,smooth(hip-18,hip+54,y)*.46*(suit||gran?1:0)]
 if(!suit&&!far){
  let split=coatRows.length-2
  while(split>1&&coatRows[split-1][0]>=endY-23)split--
  for(let j of [0,1])ring(torsoPart,coat,j?coatRows.slice(split):coatRows.slice(0,split+1),L(36,18,8),exp,(p,...args)=>{torso(p,...args);p[6]=j?3:2;p[4]=args[4]*(j?6:5);p[5]=p[1]/(j?41:53)},j?2:1)
 }else ring(torsoPart,coat,coatRows,L(36,18,9),exp,torso)
 let shirtEnd=child?285:gran?292:apron?284:student?313:293
 let insert=[[topY,-17,17],[topY+5,-22,22],[topY+15,-24,24],[topY+30,child?-14:-21,child?14:21],[shirtEnd-12,-7,7],[shirtEnd,-.88,.88]]
 if(suit)insert=[[topY,-17,17],[topY+7,-24,24],[topY+27,-23,23],[topY+43,-19,19],[shirtEnd-18,-7,7],[shirtEnd,-.8,.8]]
 const inset=(x,y,d)=>{let p=front(x,y,d);p[1]+=throat*max(0,1-abs(x/23)**1.35)*bell(y-topY,21);return p}
 facing(0,inset,blouse,insert,1,2,1,L(12,7,2),1,false,gran?[7,46,46]:null)
 if(!far){
  // collar-band visible over the jacket from the rear
  ring(0,blouse,[[shirtY-3,17.5,16,-19],[shirtY-1,18.6,17,-20],[shirtY+6,21,19,-22],[shirtY+13,22,20,-23]],L(19,10,6),.9,(p,a,s,c,j)=>{p[1]+=max(0,c)*(throat+3-j*1.8);p[3]=.91})
  if(fine&&!suit)stroke(0,front,0x947963,[[0,topY+throat+4],[0,topY+27],[0,shirtEnd-3]],3.8,.56)
 }
 function button(b,fn,x,y,d,rad,col,metal=false){
  let [X,Y,Z]=fn(x,y,d);
  oval(b,ink,X,Y+.7,Z,rad*1.09,rad*1.09,1.2,L(9,6,4),L(4,3,2))
  if(fine){
   oval(b,col,X,Y,Z+1.1,rad*.86,rad*.86,1.34,10,4)
   if(metal)oval(b,0xeccf90,X-.61,Y-.87,Z+2.27,rad*.42,rad*.29,.21,6,3)
   else for(let s of sides)oval(b,ink,X+rad*.256*s,Y,Z+2.44,rad*.142,rad*.147,.14,5,3)
  }
 }
 if(suit){
  const tie=student?0x562335:0x713543
  let knot=[[topY+15,-5,5],[topY+20,-7,7],[topY+30,-3.5,3.5]]
  let ends=[[topY+27,-3,3],[topY+38,-5,5],[shirtEnd-30,-9,9],[shirtEnd-9,student?-5:-10,student?5:10],[shirtEnd,student?-1:-3,student?1:3]]
  facing(0,front,0x421627,knot,1,5,2,L(5,3,1),1,true)
  facing(0,front,tie,ends,1,4,1,L(5,3,1),1,true)
  if(fine){
   stroke(0,front,0x44212b,[[-3,topY+28],[-2,topY+31],[0,topY+40]],5.32,.55)
   stroke(0,front,0x945861,[[2,topY+35],[7,shirtEnd-20],[4,shirtEnd-8]],4.99,.54)
  }
 }
 for(let s of sides){
  if(!apron&&!far){
   let turn=child?[[236,14,18],[240,12,25],[247,7,32],[253,0,30],[257,4,27],[262,14,21],[263,18,20]]:
      gran?[[215,14,18],[221,10,23],[228,6,26],[235,1,25],[243,9,24],[248,19,22]]:
      [[topY,15,18],[topY+8,9,22],[topY+16,1,21],[topY+24,8,20],[topY+35,14,15]]
   facing(0,front,blouse,turn,s,5.9,.93,L(6,3,2),1,true,gran?[7,38,38]:null)
   if(fine)seam(0,0x897364,front,turn,s,6.29,.55)
  }
  if(suit){
   let turn=office?[[205,19,21],[215,19,29],[227,21,37],[236,19,41],[240,19,29]]:[[207,19,21],[218,20,29],[229,18,34],[237,18,36],[240,18,24]]
   let lapel=office?[[235,20,43],[241,18,46],[260,13,39],[285,4,28],[306,-3,16],[321,-8,4],[336,-17,-15]]:[[239,18,31],[247,16,38],[265,12,31],[287,7,20],[302,4,10],[317,0,.6]]
   if(office&&s===-1)lapel=[[235,20,43],[241,18,46],[260,13,39],[285,4,28],[303,-1,18],[313,5,12]]
   const shade=office&&s>0?8.1:6.12
   if(!far){
    facing(0,front,coatLight,turn,s,shade-.6,.7,L(6,3),1,true)
    facing(0,front,coatLight,lapel,s,shade,1,L(8,4),1,true)
    seam(0,ink,front,lapel,s,shade+.22,L(.88,.65))
    if(fine){seam(0,ink,front,turn,s,shade,.65)
     stroke(0,front,ink,[[turn.at(-1)[2]*s,turn.at(-1)[0]],[(student?33:43)*s,235]],shade+.51,.86)
     stroke(0,front,ink,[[(student?24:31)*s,244],[(student?28:36)*s,244]],shade+1,.58)}
   }
  }else if(!far){
   let keyline=vest?[[topY+1,18,24],[topY+8,21,29],[topY+24,23,29],[topY+39,19,26],[shirtEnd-10,5,12],[shirtEnd,.2,4]]:[[241,24,28],[251,24,31],[268,13,18],[285,0,5]]
   facing(0,front,coatLight,keyline,s,3.41,.31,4,1,true,[3,35,31])
   if(fine)seam(0,ink,front,keyline,s,3.82,.56)
  }
 }
 if(!suit){
  let z=apron?344:endY
  if(!far){
   let bottom=apron?z:z-34
   let ribbon=[[shirtEnd-4,-3,3],[shirtEnd+5,-6,6],[shirtEnd+23,-6,6],[bottom,-6,6]]
   facing(0,front,coatLight,ribbon,1,3.36,.58,L(5,3,2),1,true,[3,52,43])
   if(fine)seam(0,ink,front,ribbon,1,3.71,.59)
   if(!apron){
    let vent=[[bottom,0,5],[bottom+14,2,8],[endY-1,6,12]]
    for(let s of sides){
     facing(torsoPart,front,coatLight,vent,s,2.57,.57,3,1,true,[3,46,46])
     if(fine)stroke(torsoPart,front,ink,vent.map(q=>[q[1]*s,q[0]]),3.12,.66)
    }
   }
  }
  if(fine){
   for(let yy=topY+24;yy<shirtEnd-1;yy+=20)button(0,front,0,yy,4.02,1.88,blouse)
   for(let yy=shirtEnd+8;yy<z-18;yy+=gran?27:child?28:24)button(0,front,0,yy,4.71,gran?3.93:3.3,coatLight)
   if(!apron)button(torsoPart,front,9,z-10,3.08,3,coatLight)
  }
 }else if(!far){
  let slit=student?[[1,316],[0,342],[1,379],[2,398],[4,411]]:[[-16,336],[-19,359],[-19,380],[-19,407],[-19,433]]
  stroke(torsoPart,front,ink,slit,2.04,L(.92,.69))
  if(office){
   for(let y of [302,340,374])for(let s of sides){
    let x=(y===302?32:y===340?26:24)*s
    if(s===-1&&y===340)x=-13
    if(x<0&&y===374)continue
    button(0,front,x,y,2.12,3.81,0x575456)
   }
  }else{
   button(0,front,1,328,2.52,3.77,0xc19c5b,true);button(0,front,-6,363,2.35,3.28,0xc19c5b,true)
  }
  if(fine){
   stroke(0,back,office?0x595655:0x1b1e2f,[[0,topY+9],[0,250],[0,290],[0,335],[0,371],[0,407],[0,endY-6]],.76,.51)
   let ys=student?275:270
   facing(0,front,coatLight,[[ys,27,51],[ys+6,27,51]],1,1.41,.21,6,1,true)
   stroke(0,front,ink,[[27,ys],[52,ys-3],[52,ys+4],[27,ys+7]],2.05,.61)
  }
 }
 if(!far&&!apron){
  for(let s of sides){
   let rows=suit?[[359,32,51],[365,32,51],[373,33,50],[375,34,50]]:child?[[361,26,51],[368,26,51],[391,27,50],[395,31,46]]:[[360,27,52],[367,27,52],[398,28,51],[401,33,46]]
   facing(torsoPart,front,coatLight,rows,s,2.49,.71,L(7,4),1,true,suit?null:[2,47,57])
   stroke(torsoPart,front,ink,[[s*rows[0][1],rows[0][0]],[s*(rows[0][1]+9),rows[0][0]+.4],[s*rows[0][2],rows[0][0]]],3.41,.88)
   if(fine){
    seam(torsoPart,ink,front,rows,s,2.68,.56)
    if(!suit)stroke(torsoPart,front,ink,[[s*rows[1][1],rows[1][0]],[s*(rows[1][1]+9),rows[1][0]+.4],[s*rows[1][2],rows[1][0]]],3.44,.57)
    else{
     stroke(torsoPart,front,ink,[[34*s,375],[42*s,375],[50*s,375]],3.46,.76)
     if(student){
      facing(torsoPart,front,coat,[[372,33,50],[381,34,50],[406,35,50],[409,38,47]],s,1.21,.27,5)
      stroke(torsoPart,front,ink,[[34*s,375],[35*s,406],[38*s,409],[47*s,409],[50*s,405],[50*s,376]],1.92,.56)
     }
    }
   }
  }
 }
 // Limbs are knitted across the joint rather than open tubes stacked at the elbow.
 for(let s of sides){
  const b=s<0?2:3,arm=(x,y,z)=>y<shoulder+8?[b,0,.66*smooth(shoulder+8,shoulder-14,y)]:[b,b+2,smooth(elbow-22,elbow+19,y)]
  const wide=office?3:student?1:0
  const sleeveCol=vest?blouse:coat
  let shoulderTop=child?254:office?229:student?233:gran?233:230,
   f=vest?16:15,e=gran?.82:.95
  let armRings=[
   [shoulderTop-2,3.2,5,-7,s*(A-7)],
   [shoulderTop+4,9.7,14,-16,s*(A-3)],
   [shoulderTop+11,12.71+wide*.5,20,-21,s*(A-1)],
   [shoulderTop+27,13.86+wide,22,-23,s*(A+1)],
   [shoulderTop+48,14.4+wide,21,-21,s*(A+4)],
   [elbow-21,14+wide,18,-19,s*(limb-3)],
   [elbow-14,15+wide,19,-20,s*(limb-2.5)],
   [elbow-8,14.3+wide,19,-18,s*(limb-2)],
   [elbow-2,13.9+wide,17,-18,s*(limb-1)],
   [elbow+5,14.36+wide,19,-19,s*(limb-.83)],
   [elbow+12,14+wide,20,-16,s*limb],
   [elbow+17,13.92+wide,19,-15,s*(limb+.4)],
   [elbow+28,13.41+wide,21,-14,s*(limb+1.1)],
   [wrist-25,13.66+wide,22,-10,s*(limb+.19)],
   [wrist-18,13.3+wide,22,-8,s*limb],
   [wrist-12,12.6+wide,21,-8,s*(limb-.4)],
   [wrist-(suit?3:9),suit?11.4:9.62,19,-6,s*(limb-.74)]
  ]
  ring(arm,sleeveCol,armRings,L(16,9,6),e,(p,q,ss,c,j,u)=>{
   let y=p[1],fold=bell(y-elbow,21),w=bell(y-wrist+17,14),
    v=(sin(2*q*s+1.84*j+.51)+.49*sin(4*q*s-1.88*j))*fold*1.24+sin(q*7)*1.07*w
   p[1]+=(3.53*ss*s-1.67*c)*fold+.57*sin(q*6)*w
   p[0]+=v*ss;p[2]+=v*c;p[3]=.973+.095*v-.11*bell(y-shoulderTop,9)-.17*max(0,-s*ss)-.09*w
   if(!far){p[4]=u*(gran?2:3);p[5]=y/(gran?44:58);p[6]=gran?7:child?2:suit?9:1}
  })
  const x=s*(limb-.7)
  if(!far){
   let band=suit?[[wrist-6,10,18,-5,x],[wrist+1,10,20,-5,x],[wrist+2,9.89,19,-4,x]]:
   [[wrist-13,10.26,19.8,-6,x],[wrist-11,10.6,20,-6,x],[wrist,9.91,19,-5,x],[wrist+1,9.85,18,-4,x]]
   ring(b+2,suit?blouse:sleeveCol,band,L(14,8),.92,(p,q,s,c,j,u)=>{
    if(!suit){p[4]=u*2;p[5]=p[1]/38;p[6]=3}p[3]=j===0?.76:.98
   })
   if(suit&&fine){
    for(let m=0;m<3;m++)oval(b+2,0x313139,x+13.2*s,wrist-9-6*m,-.7,1.5,2.2,2.1,8,4)
    tube(b+2,ink,[[-8,wrist-3,16],[0,wrist-3,20],[8,wrist-3,16],[11.43,wrist-3,8],[11,wrist-3,-.55]].map(([u,y,z])=>[x+s*u,y,z]),.57)
   }
  }
  sculptHand(b+2,s,x,wrist,7)
 }
 function sculptHand(b,s,x,y,z){
  const grip=office&&s>0
  const skinLit=child?0xf2c4a2:gran?0xd29f81:0xe8b492
  let q=(py,w,pa,pb,dx=0)=>[y+py,w,z+pa,z-pb,x+dx*s]
  ring(b,skin,[q(-9,6.42,7,7),q(1,7.13,8,8),q(7,8,8,8),q(15,8.9,9.4,10,-.39),q(22,8.12,10.2,10,-1),q(26,7.71,8,8,-1.24),q(27,5,7,6,-1.9)],L(12,8),.77,(p,q,s,c,j)=>p[3]=[.71,.82,.97,1,.98,.93,.95][j])
  if(mid){
   ring(b,skinLit,[q(21,8,10,10),q(31,7.5,9,9,-.5),q(grip?33:38,4,8,7,-4),q(grip?35:40,.4,5,4,-6)],6)
  }else for(let n=0;n<4;n++){
   let az=[29,11,-8,-26][n]*rad,off=7.8-n*5,d=child?.92:1,size=[2.72,2.72,2.53,2.22][n],length=[16,18,16,13][n]*d
   let root=[x+s*(3.24-abs(n-1.2)*.86),y+21+n*.12,z+off]
   let palm=(t,l,r)=>[root[0]+s*l,root[1]+length*t,root[2]+sin(az)*t*2.11,r]
   let pts=grip?[palm(-.18,0,size),palm(.31,.66,size),palm(.67,-.5,size),palm(.74,-4,size*.93),palm(.58,-8,size*.81),palm(.43,-9,size*.33)]:
    [palm(-.2,0,size),palm(.31,.18,size),palm(.66,-1.62,size*.98),palm(.9,-3.41,size*.87),palm(1,-4.61,size*.65),palm(1.07,-5.43,.38)]
   tube(b,skinLit,pts,size,7)
   if(!grip){
    let tip=pts.at(-3)
    oval(b,0xf2c6ae,tip[0]+s*1.64,tip[1]-.64,tip[2],.74,1.6,1.26,6,3)
   }
  }
  tube(b,skin,[[x-3*s,y+9,z+4,4.1],[x-7*s,y+15,z+8,3.7],[x-9*s,y+20,z+11,3.6],[x-8*s,y+25,z+12,2.8],[x-7*s,y+27,z+12,1.3]],3,L(8,5))
 }
 // Trousers are cut as separate tubular panels with one continuous blend through the knee.
 const thigh=(x,y,z)=>[0,x<0?6:7,smooth(hip-20,hip+39,y)]
 if(!child){
  let slacks=[[hip-25,42,33,-34],[hip-13,47,38,-40],[hip+12,49,39,-39],[hip+28,47,33,-36],[hip+36,32,22,-29]]
  ring(thigh,trousers,slacks,L(17,12,6),.84,(p,q,s,c,j,u)=>{
   p[3]=.78
   if(vest&&!far){p[4]=u*4;p[5]=p[1]/45;p[6]=gran?8:6}
  })
 }
 for(let s of sides){
  let b=s<0?6:7,bone=(x,y,z)=>y<hip+26?[b,0,.87*smooth(hip+26,hip-21,y)]:[b,b+2,smooth(knee-25,knee+24,y)]
  const q=(y,w,f,r,at=B)=>[y,w,f,r,s*at]
  let leg=child?
    [q(425,19,21,-23),q(457,19.77,21,-22),q(490,19,20,-20),q(509,18,20,-18),q(527,17,19,-16),q(538,16.42,17,-16,26),q(553,16,15.5,-17,26),q(569,16.61,14.5,-19,26),q(590,15.61,13.7,-17.3,26),q(600,13,12,-14,26),q(607,9.4,9.63,-12,26)]:
   suit?
    [q(hip-15,20,31,-29,23),q(hip,24,31,-33,23),q(hip+15,25.4,29,-30,23),q(hip+37,25.4,30,-32,25),q(470,25,31,-34),q(504,22,29,-30),q(514,21.35,28,-28),q(526,20.83,28,-26),q(532,20,28,-25),q(541,19.87,26,-27),q(553,20,25,-30),q(575,20.55,24,-30,26),q(610,19.32,22,-26,26),q(622,18.65,21,-24,26),q(634,18.49,21,-24,26),q(649,18.78,22,-23,26),q(office?656:653,18,22,-23,26)]:
    [q(hip-14,20,32,-31),q(hip,24,33,-34,25),q(hip+17,28,36,-36,27),q(hip+33,30,40,-40,31),q(470,31,38,-39,32),q(493,30.39,36,-35,31.5),q(506,29.53,34,-34,31),q(522,28,33,-31,31),q(534,27,33,-30,31),q(542,27.52,32,-31,31),q(556,27.33,32,-32,31),q(588,26.81,29,-32,31),q(610,25.5,27,-31,31),q(621,24.84,26.61,-29,31),q(629,21,23.41,-24,31),q(633,17.23,19,-20,31)]
  if(mid)leg=leg.filter((p,j)=>!j||j%2||j===leg.length-1)
  let wrinkles=(p,a,x,z,j,u)=>{
   let y=p[1]
   let v=sin(7*a+.73*s+y*.04)*(.45+.51*bell(y-535,26))
       +sin(11*a+s*3.23)*.51+sin(3*a+j*2.63)*1.96*bell(y-528,20)
       +sin(a*4+j*4.25)*2.14*bell(y-628,15)
   if(!child){
    if(suit)v+=1.18*bell(x,.10)
    p[0]+=v*x;p[2]+=v*z;p[1]+=(5.53*x*s+3.74*z)*bell(y-531,26)
    p[3]=.95+.076*v+.051*abs(z)-.18*max(0,-x*s)-.24*bell(y-(vest?428:435),29)
    if(vest)p[3]+=.025
    if(!far){p[4]=u*(suit?3:4);p[5]=y/(gran?45:apron?41:69);p[6]=suit?9:gran?8:6}
   }else{
    p[3]=.99-.195*bell(y-503,31)-.053*bell(y-529,11)-.042*max(0,-x*s)
   }
  }
  ring(bone,child?skin:trousers,leg,L(19,10,6),suit?.87:.95,wrinkles)
  if(suit&&fine){
   let line1=[],line2=[]
   for(let j=2;j<leg.length;j++){
    let [y,w,f,r,at]=leg[j]
    let pt=[at,y,f];wrinkles(pt,0,0,1,j,0);pt[2]+=.74
    line1.push(pt.slice(0,3))
    let t=[at+w*s,y,(f+r)*.5];wrinkles(t,PI*.5*s,s,0,j,0);t[0]+=.61*s
    line2.push(t.slice(0,3))
   }
   tube(bone,office?0x656366:0x342f32,line1,.49)
   tube(bone,office?0x575556:0x312e30,line2,.48)
  }
  const footX=(child?26.15:vest?30:26.3)*s
  const ankleBlend=(x,y,z)=>[b+2,b+4,smooth(637,662,y)]
  if(!suit){
   if(child){
    // Fold-down school socks and double ribbed cuff.
    ring(ankleBlend,0xefe7d7,[q(593,16.57,14.77,-18.5,26),q(596,16.35,14.66,-18.51,26),q(604,15.43,14.52,-18.38,26),q(623,12,13,-15,26),q(636,11.1,12.58,-14.33,26),q(644,11.66,13,-15,26),q(652,12,16,-15,26),q(664,13,17,-14,26)],L(16,9,6),.98,(p,a,x,z,j,u)=>{p[3]=[.81,1,.97,1,.98,.93,.91,.82][j];if(!far){p[4]=u*2;p[5]=p[1]/45;p[6]=3}})
   }else{
    ring(ankleBlend,skin,[q(627,13,14,-15,31),q(639,12,14,-15,31),q(647,11,13,-13,31),q(656,12.3,14,-13,31),q(666,10.2,15,-13,31),q(670,8,12,-11,31)],L(13,9,6),.98,(p,a,x,z,j)=>p[3]=[.58,.69,.93,1,.78][j])
    ring(b+2,gran?0x2c2633:0x2e2732,[q(630,17.8,21,-22,31),q(634,16.85,20,-21,31),q(641,15,16.97,-18,31),q(642,14.8,16,-17,31)],L(14,8,6),.93,(p,a,x,z,j,u)=>{if(!far){p[4]=u*2;p[5]=p[1]/39;p[6]=3}})
   }
  }
  shoe(b+4,s,footX)
 }
 function shoe(b,s,x){
  let canvasShoe=student||child
  let rubber=canvasShoe?0xe2d8c6:0x403535,hide=child?0x354255:student?0xe6ded0:office?0x27262b:0x3d3b3e
  let z0=child?-.8:vest?-1:0,fy=vest?6:0
  const turn=office?.152:student?.137:child?.070:.164
  function shoeAt(x0,y,z){return [x+x0+s*turn*z,y,z+z0-x0*turn*s]}
  let sole=[[-23,.012,655+fy],[-20,10,648+fy],[-16,14,646+fy],[-6,15,645+fy],[4,15.33,643+fy],[13,15.66,643+fy],[25,17.48,649+fy],[34,18.66,657+fy],[43,18.36,662+fy],[49,16.27,665+fy],[54,9.56,668+fy],[56,.012,672]]
  if(mid)sole=sole.filter((p,j)=>j===0||j%2===1||j===8||j===10)
  const edge=canvasShoe?678:680,heel=office?681:684
  function point(t,z,w,height){
   let y=edge-(edge-height)*pow(max(0,1-t*t),.59)
   return shoeAt(t*w,y,z)
  }
  function upper(start,end,pig){
   net(b,pig,L(14,8),end-start,(u,v,j)=>{
    j+=start
    let [z,w,H]=sole[j],pt=point(2*u-1,z,w,H)
    pt[3]=.97-.17*pow(abs(2*u-1),4)+.062*bell(z-37,7)+.11*bell(z-3,11)
    return pt
   })
  }
  // Toe cap and quarter share one boundary, with no coplanar decal over the shoe.
  let at=canvasShoe?sole.findIndex(q=>q[0]>=(child?43:34)):sole.length-1
  upper(0,at,hide);if(canvasShoe)upper(at,sole.length-1,0xebe2d0)
  function widthBand(q,j){
   let [z,w,H]=sole[j],bottom=z<0?heel:686
   return [w*(q===0?.97:q===4?.94:1.025),[edge-2,edge-1,edge+1.14,bottom-1.35,bottom][q]]
  }
  for(let d of sides){
   net(b,rubber,L(4,3,1),sole.length-1,(u,v,j)=>{
    let k=4*round(u*L(4,3,1))/L(4,3,1),[w,y]=widthBand(round(k),j)
    let p=shoeAt(w*d,y,sole[j][0]);p[3]=k<1.4?.8:k<2.8?1:.86;return p
   },false,d)
  }
  net(b,rubber,1,sole.length-1,(u,v,j)=>shoeAt((u*2-1)*widthBand(4,j)[0],widthBand(4,j)[1],sole[j][0]),false,-1)
  for(let [d,j]of [[-1,0],[1,sole.length-1]]){
   let [z,w,h]=sole[j]
   net(b,hide,2,1,(u,v)=>shoeAt(w*(u*2-1),mix(h,edge+2,v),z),false,d)
  }
  function panel(z,w,h,t){let p=point(t,z,w,h);p[1]-=.61;return p}
  if(canvasShoe&&fine)tube(b,0xad9d88,Array.from({length:15},(_,j)=>panel(...sole[at],j/7-1)),.62)
  if(office){
   // Short stacked heel under the back of the business shoe.
   let ht=sole.slice(0,fine?5:3)
   net(b,0x211e1f,3,ht.length-1,(u,v,j,p)=>{
    let [z,w]=ht[j],left=p<2?-1:1;return shoeAt(w*left,[679,686,686,679][p],z)
   },false,-1)
  }
  if(fine){
   for(let d of sides){
    tube(b,canvasShoe?0x958875:0x221f20,sole.map(([z,w])=>shoeAt(w*1.038*d,edge+.24,z)),.55)
    tube(b,canvasShoe?0x93877a:0x272326,sole.slice(0,8).map(([z,w,h])=>panel(z,w,h,d*(z<8?.86:.62))),.6)
   }
   if(!vest){
    let n=office?3:4
    for(let r=0;r<n;r++){
     let z=9+6*r
     for(let d of sides){
      let pts=[]
      for(let j=0;j<=5;j++){
       let f=j/5,zz=z+5*f
       let t=cl((zz-13)/21,0,1)
       let g=panel(zz,16+t*2,643+14*t*t,d*(f*2-1)*.525)
       g[1]-=1.11+(d*.63);pts.push(g)
      }
      tube(b,office?0x4e4949:0xfbedd9,pts,office?.76:.97,5)
     }
    }
   }else{
    tube(b,0x292629,Array.from({length:12},(_,j)=>panel(25,17.48,649+fy,(j/11*2-1)*.94)),.86)
   }
  }
 }
 // Pleats hang on two blended thighs and rotate with every step, never sampled from the drawing.
 if(child||apron){
  let bib=apron
  let tie=apron?347:408, bottom=apron?499:520
  let drape=bib?[[344,50.5,47,-47],[354,54,49,-47],[370,58,50,-47],[395,62,53,-49],[418,66,55,-53],[439,67,54,-50],[471,68,53,-47],[495,69,54,-47],[499,69,53,-47]]:
    [[402,47,32,-32],[416,53,36,-36],[422,57,43,-43],[436,60,47,-47],[463,64,51,-51],[485,67,52,-52],[513,72,56,-55],[520,72,57,-56]]
  let part=drapeBone
  function pleat(p,a,s,c,j,u){
    let f=cl((p[1]-tie)/(bottom-tie),0,1),fold=bib?1.2*cos(a*7+sin(f*3))-.6*cos(a*17):cos(a*18)*1.89+sin(a*36)*.45
    p[0]+=s*fold;p[2]+=c*fold;p[1]-=s*s*f*(bib?9:13)
    p[3]=1+fold*(bib?.065:.093)-.21*bell(f,.11)-.08*bell(f-.99,.03)
    if(!far){
     p[4]=u*(bib?5:8);p[5]=p[1]/(bib?64:45);p[6]=bib?5:4
    }
  }
  if(bib){
   net(part,0x657183,L(54,23,8),drape.length-1,(u,t,j)=>{
    let [y,w,f,r]=drape[j],a=(2*u-1)*(1.689+.43*(1-t)),s=sin(a),c=cos(a),p=[sp(s,.91)*w,y,(f+r)/2+sp(c,.91)*(f-r)/2]
    pleat(p,a,s,c,j,(a/TAU+.5));return p
   })
   if(!far){
    let fn=panelSurface(drape,.91)
    for(let s of sides){
     let rows=[[384,25,54],[389,25,54],[425,26,56],[429,30,53]]
     facing(part,fn,0x697688,rows,s,2.54,.17,L(7,4),1,true,[5,61,64])
     stroke(part,fn,0x39434f,[[25*s,384],[39*s,384],[55*s,384]],3.15,.81)
     if(fine)seam(part,0x4e5666,fn,rows,s,3.55,.69)
    }
   }
   ring(0,0x536177,[[343,52,47,-46],[345,54,49,-48],[352,55,51,-48],[353,54,50,-47]],L(38,18,8),.91)
   for(let f of sides){
    let pos=f===1?front:back
    if(!far)for(let s of sides){
     let bow=[[347,0,5],[350,2,12],[358,6,18],[368,13,22],[374,15,19]]
     facing(0,pos,0x69788a,bow,s,9.6,1.68,4,f,true)
     let strip=[[350,2,8],[364,4,11],[388,6,14],[405,8,15],[410,8,15]]
     let step=f===1?11:7
     facing(0,pos,0x657286,strip,s,step,2,3,f,true)
     if(fine){seam(0,0x384253,pos,bow,s,10.09,.71);seam(0,0x303845,pos,strip,s,step+.48,.6)}
    }
    let p=pos(0,349,10)
    oval(0,0x455162,p[0],p[1],p[2],5.6,4.8,4.4,L(10,7,4),L(6,4,2))
   }
  }else{
   ring(part,0x55565a,drape,L(108,36,10),1,pleat,0)
   if(fine){
    for(let t=-9;t<9;t++){
     let a=TAU*(t+.5)/18,s=sin(a),c=cos(a)
     let pts=drape.map(([y,w,f,r],j)=>{
      let p=[s*w,y,(f+r)/2+c*(f-r)/2]
      pleat(p,a,s,c,j,a/TAU+.5)
      return [p[0]+.44*s,p[1],p[2]+.44*c]
     })
     tube(part,0x21252c,pts,.57,4)
    }
   }
  }
 }
 // Sewn canvas pack. Two return straps follow the shoulder pitch, with separate buckles.
 if(student){
  const sack=0x35415a,edge=0x1b2334,metal=0x8e8172
  let rows=[[244,24,-41,-57],[248,34,-33,-71],[257,41.1,-30,-81],[273,44,-32,-87],[302,46.2,-33,-90],[333,47,-36,-91],[365,46,-37,-92],[375,44,-37,-91],[380,36,-41,-84],[382,19,-44,-74]]
  let side=panelSurface(rows,.59,-1)
  ring(0,sack,rows,L(25,14,7),.59,(p,q,s,c,j)=>p[3]=1-.12*abs(s)+sin(7*q+j)*.036)
  let pocket=[[307,28,-78,-92],[311,34,-81,-101],[317,36,-78,-105],[351,36,-76,-106],[362,34,-79,-105],[368,29,-78,-101],[370,18,-76,-98]]
  if(!far){
   ring(0,0x3b4862,pocket,L(19,12,6),.42,(p,a,s,c,j)=>p[3]=j===1?1.12:j===2||j===5?.83:1)
   tube(0,edge,[[-13,247,-53],[-8,234,-55],[6,234,-55],[12,247,-53]],3.5,L(8,4))
   for(let s of sides){
    let pts=rows.map(([y,w,f,r],j)=>side(w*.83*s,y,1.5))
    if(fine)tube(0,edge,pts,1.45,6)
    tube(0,edge,[[43*s,334,-57],[48*s,347,-25],[49*s,348,5],[51*s,324,26],[51*s,298,32],[50*s,274,32],[49*s,247,29],[46*s,230,18],[42*s,220,2],[36*s,219,-16],[32*s,228,-37],[26*s,254,-55]],L(4.7,5),L(8,5))
    let strap=[[45*s,292,35],[48*s,271,35],[46*s,249,28],[43*s,232,22],[40*s,223,13],[36*s,218,-4],[32*s,219,-16],[30*s,225,-29],[24*s,249,-52]]
    tube(0,sack,strap,7.12,L(10,6))
    if(fine){
     tube(0,edge,strap.map(([x,y,z])=>[x-6.54*s,y,z+.91]),.78)
     tube(0,edge,strap.map(([x,y,z])=>[x+6.54*s,y,z+.91]),.78)
     tube(0,edge,[[46*s,288,35],[47*s,306,35],[49*s,331,29]],3.02,6)
     let clasp=[[40*s,287,40],[50*s,287,40],[50*s,295,39],[40*s,295,39],[40*s,287,40]]
     tube(0,metal,clasp,1.12,5)
     tube(0,edge,[[45*s,294,41],[47*s,308,41],[49*s,333,39]],2.21)
    }
   }
   if(fine){
    tube(0,edge,[[-34,321,-103],[0,321,-107],[34,321,-103]],1.44,6)
    tube(0,edge,[[26,321,-106],[26,325,-107],[27,337,-108]],1.26,5)
    tube(0,edge,[[-36,276,-85],[-23,264,-88],[-7,262,-89],[15,263,-87],[33,272,-85]],1.53,5)
    for(let s of sides)tube(0,edge,[[47*s,321,-53],[47*s,330,-69],[44*s,328,-81]],.78)
   }
  }
 }
 // Moulded leather satchel, the front flap and side gussets are separate volumes.
 if(office){
  const col=0x292624,trim=0x171616,x=limb-1,b=12
  tube(b,trim,[[x,455,-18],[x,439,-16],[x,437,-11],[x,437,23],[x,439,29],[x,455,31]],3.7,L(9,6))
  let bag=[[449,7,50,-43,x],[451,10,55,-45,x],[457,11.53,58,-47,x],[486,11,59,-48,x],[528,12,59,-48,x],[534,11,58,-46,x],[536,9,56,-45,x]]
  ring(b,col,bag,L(24,14,6),.24,(p,a,s,c,j)=>p[3]=.95+.07*s+.07*cos(a*8)-.13*(j===1||j===5))
  if(!far){
   let lid=[[450,6,49,-42,x+5],[452,7,55,-46,x+6],[459,3,58,-48,x+11],[489,2.65,58,-48,x+12],[494,2.5,57,-47,x+12],[496,2.21,54,-44,x+12]]
   ring(b,0x383230,lid,L(20,12),.25)
   let buckle=[[490,1.7,11,-2,x+15],[492,1.8,12,-3,x+15],[504,1.7,12,-3,x+15],[506,1.5,10,-1,x+15]]
   ring(b,0xaca89c,buckle,L(10,7),.3)
   oval(b,0x47413c,x+17,499,4.6,1.14,2.45,2.22,7,3)
   if(fine){
    for(let s of sides){
     let z=5.5+52.4*s
     tube(b,trim,[[x,457,z],[x+1,487,z],[x,519,z],[x+1,534,z]],1.41,6)
     tube(b,0x463f36,[[x+5,457,z-.9*s],[x+6,486,z+.6*s],[x+6,527,z+.5*s],[x+5,531,z-.94*s]],.75,6)
     let a=5.5+23*s
     ring(b,0x9d927d,[[447,3,a+4,a-4,x],[450,4,a+4,a-4,x],[453,4,a+4,a-4,x]],8,.54)
    }
    tube(b,0x756750,[[x+16.6,496,-2],[x+16.9,496,4],[x+16.6,496,11]],.81,5)
    ring(b,0xd3c6a9,[[499,1.18,6,3,x+17.6],[501,.95,6,3,x+17.6]],7,.6)
    tube(b,trim,[[x+13,453,52],[x+15,458,56],[x+15,492,56],[x+15,496,53],[x+15,496,-42],[x+15,492,-45],[x+15,458,-45],[x+13,453,-42]],.94,6)
   }
  }
 }
}
