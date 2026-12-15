// AN'S portraits. All identity decisions are made once, independently of LOD and animation.
const FACE_SEED=191215, STAFF_IDS=['brand','desk','security','cleaner','tech','valet','park','cook','cinema','office']
const LOOKUP={
 shape:['둥근형','갸름형','각진형','긴형'],
 eye:['아몬드','둥근 눈','가늘고 긴 눈','반달눈','수평형'],
 brow:['일자','완만한 아치','각진 눈썹','높은 아치','내려간 눈썹'],
 nose:['작고 둥근 코','곧은 코','높은 콧대','넓은 코','좁은 콧대'],
 mouth:['잔잔한 미소','활짝 웃음','차분한 입매','한쪽 미소','옅은 미소'],
 glasses:['없음','골드 원형','검정 사각','로즈 타원','브라운 뿔테','실버 반무테'],
 beard:['없음','짧은 턱수염','콧수염과 턱수염','옅은 수염 자국'],
 hairName:['검정','짙은 갈색','흑갈색'],tone:['밝은색','밝은 중간색','중간색','약간 어두운색'],
 femaleHair:['단정한 로번','옆가르마 단발','시스루뱅 포니테일','중단발 웨이브','숏컷','일자 앞머리 보브','올림머리','긴 가르마 생머리'],
 maleHair:['옆가르마','댄디컷','올백','웨이브 펌','짧은 크롭','가르마펌','이마 넓은 숏컷','내린 앞머리']
}
function faceRandom(seed){
 let x=seed>>>0
 return ()=>{x=(x+0x6D2B79F5)>>>0;let t=x;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}
}
const faceKey=s=>[s.shape,s.eye,s.eyeSize,+s.lid,s.slant,s.brow,s.weight,s.nose,s.mouth,s.full,s.lipWidth].join('.')
function describeFace(s){
 const d=LOOKUP
 return [d.shape[s.shape],d.eye[s.eye]+' · '+['작게','보통','크게'][s.eyeSize]+' · '+(s.lid?'유쌍':'무쌍')+' · '+['처진 꼬리','일자','올린 꼬리'][s.slant],d.brow[s.brow]+' · '+['얇게','보통','두껍게'][s.weight],d.nose[s.nose],d.mouth[s.mouth]+' · '+['작은 입','보통','넓은 입'][s.lipWidth]+' · '+['얇은 입술','보통','도톰한 입술'][s.full],d.tone[s.tone],(s.cap?{cook:'위생모',park:'짧은 머리와 모자',cinema:'묶은 머리와 모자'}[s.cap]:(s.male?d.maleHair:d.femaleHair)[s.style])+' · '+d.hairName[s.hairName]+(s.grey>.05?' · 새치':''),d.glasses[s.glasses],d.beard[s.beard]]
}
function generatePeople(seed=FACE_SEED){
 const r=faceRandom(seed),pick=a=>a[Math.floor(a.length*r())],rng=n=>Math.floor(r()*n)
 const shuffle=a=>{for(let j=a.length-1;j>0;j--){let n=rng(j+1);[a[n],a[j]]=[a[j],a[n]]}return a}
 function bag(counts){return shuffle(counts.flatMap((n,i)=>Array(n).fill(i)))}
 let used=new Set,all=[]
 const customers=bag([11,13,11,8,5]),women=bag([4,4,3,1]),sex=bag([28,20])
 const haircut=[bag([4,4,4,4,3,3,3,3]),bag([3,3,2,3,2,2,2,3])]
 const ash=[0x211c1f,0x503329,0x322424]
 const palette=[0xffe2cf,0xf7d1b6,0xe9b995,0xce9573]
 const jobs=[// male, age range, cut, glasses, chin, skin, shape
  [0,24,1,0,0,0,1],[0,32,6,3,0,1,0],[1,36,2,0,0,2,2],
  [0,53,0,0,0,2,0],[1,49,4,0,1,3,2],[1,25,5,0,0,1,3],
  [1,55,0,2,0,2,3],[0,40,0,0,0,1,2],[0,21,2,0,0,0,0],[1,31,1,4,0,1,1]]
 const deck=bag([12,12,12,12]),tones=bag([11,18,13,6]),cuts=bag([2,2,2,0,2,2,2,0]),light=bag([3,5,3,1]),form=bag([3,3,3,3])
 const eyewear=bag([8,1,0,1,1,1]),beards=bag([15,2,1,2])
 for(let i=0;i<70;i++){
  let staff=i>=60,uniform=i>=48&&!staff,j=i-(staff?60:uniform?48:0),job=staff?jobs[j]:null
  const male=!!(staff?job[0]:uniform?0:sex[j])
  const age=staff?job[1]+rng(4):20+10*(uniform?women[j]:customers[j])+rng(10)
  const shape=staff?job[6]:uniform?form[j]:deck[j]
  const tone=staff?job[5]:uniform?light[j]:tones[j]
  const style=staff?job[2]:uniform?cuts[j]:haircut[+male].pop()
  const cap=staff&&[6,7,8].includes(j)?STAFF_IDS[j]:false
  let glasses=staff?job[3]:uniform?eyewear[j]:r()<(age>=50?.52:.27)?1+rng(5):0
  let beard=staff?job[4]:male?beards.pop():0
  const hairName=rng(3),grey=age<40?0:age<50?r()*.15:age<60?.18+r()*.34:.45+.44*r()
  // Enforce real differences in the underlying features even if hair, glasses,
  // skin and age are stripped from the identity.
  let s
  for(let attempt=0;attempt<512;attempt++){
   const a=faceRandom(Math.floor(r()*4294967296)),v=()=>a()-.5,ageFactor=smooth(28,68,age)
   const eye=rng(5),eyeSize=rng(3),slant=rng(3),lid=r()<(male?.42:.67),brow=rng(5),weight=male?pick([1,1,2,2,0]):rng(3)
   const nose=rng(5),full=rng(3),lipWidth=rng(3),mouth=staff&&j===8?1:staff&&[2,4].includes(j)?2:pick([0,1,2,3,4,0,4])
   const width=[1.047,.954,1.028,.957][shape]+(male?.009:-.006)+v()*.026
   s={index:i,code:(staff?'S':uniform?'U':'C')+String(j+1).padStart(2,'0'),job:staff?STAFF_IDS[j]:null,group:staff?'staff':uniform?'uniform':'customer',
      seed:Math.floor(a()*0xffffffff),variant:a(),male,age,ageFactor,shape,tone,skin:palette[tone],width,
      height:[.935,.992,1.014,1.104][shape]+v()*.033,
      jaw:[1.095,.87,1.255,1.011][shape]+(male?.042:0)+v()*.042,
      eye,eyeY:231+v()*6,spacing:(male?32:31)+v()*4.5+([1,-.6,.6,-1][shape]),eyeSize,slant,lid,brow,weight,arch:v()*3,
      nose,ridge:[.77,1.04,1.3,.98,1.12][nose]+v()*.1,
      noseWidth:[.91,1.01,.97,1.29,.80][nose]+v()*.07,
      mouth,full,lipWidth,lipY:296+v()*6,style,hair:ash[hairName],hairName,grey,glasses,beard,cap}
   const key=faceKey(s)
   if(used.has(key))continue
   if(all.some(q=>q.male===s.male&&q.group===s.group&&['shape','eye','eyeSize','slant','lid','brow','weight','nose','mouth','full','lipWidth'].filter(k=>q[k]!==s[k]).length<5))continue
   used.add(key);break
  }
  if(!s||used.size!==i+1)throw Error('Unable to generate a distinct face')
  all.push(s)
 }
 return all
}
const STAFF_FACES=Object.fromEntries(generatePeople().slice(60).map(s=>[s.job,s]))

;
// All features are painted in the same physical plane (millimetres) and
// projected back onto a continuous shaped head. One albedo per identity.
function faceInk(s,lod){
 const n=[3,1.5,.75][lod],rand=faceRandom(s.seed^871423)
 const a=s.ageFactor,m=s.male,fade=smooth(34,66,s.age),base=col(s.skin)
 const hex='#'+s.skin.toString(16).padStart(6,'0'),dark=m?'#291e20':'#392021'
 const hair='#'+s.hair.toString(16).padStart(6,'0')
 const img=texture(192*n,240*n,(c,w,h)=>{
  c.fillStyle=hex;c.fillRect(0,0,w,h)
  c.scale(n,n);c.translate(96,-114)
  c.lineCap='round';c.lineJoin='round'
  function wash(x,y,rx,ry,color,alpha){
    c.save();c.translate(x,y);c.scale(rx,ry);c.globalAlpha=alpha
    const q=c.createRadialGradient(0,0,0,0,0,1)
    q.addColorStop(0,color);q.addColorStop(1,color+'00')
    c.fillStyle=q;c.beginPath();c.arc(0,0,1,0,tau);c.fill();c.restore()
  }
  function pen(ink,w,d,opacity=1){
    c.globalAlpha=opacity
    const path=new Path2D(d)
    if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke(path)}else{c.fillStyle=ink;c.fill(path)}
    c.globalAlpha=1
  }
  function oval(x,y,rx,ry,color,alpha=1){
   c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill();c.globalAlpha=1
  }
  function ramp(y0,y1,...colors){
   let q=c.createLinearGradient(0,y0,0,y1)
   colors.forEach((x,i)=>q.addColorStop(i/(colors.length-1),x));return q
  }
  wash(0,190,64,102,'#fff5d6',.18)
  wash(0,251,69,84,'#fff1d8',.13)
  wash(0,324,30,19,'#fff3df',.28)
  wash(0,309,21,6,'#894422',.14)
  for(let sign of [-1,1]){
   c.save();c.scale(sign,1)
   wash(69,240,30,122,'#884d3a',.19)
   wash(43,262,27,18,'#da694c',m?.11:.188)
   wash(39,249,17,6,'#fdf5dc',.28)
   wash(47,286,27,20,'#b5624c',.03+.096*a)
   wash(12,257,8,22,'#935239',.14)
   wash(27,281,14,25,'#b96f55',.075*a)
   c.save();c.translate(s.spacing,s.eyeY+sign*(s.variant-.5)*1.4)
   const lean=[.116,-.018,-.184][s.slant]+(s.eye===3?.036:0)
   const stretch=[.922,1,1.1][s.eyeSize]*(m?1.008:1)
   const open=[1,1.21,.735,.819,.96][s.eye]*[.89,1,1.095][s.eyeSize]*(m?.90:1)*(1-.142*a)*(s.mouth===1?.85:1)
   // Brows have an independent skeleton, individual hairs and tapered ends.
   const B=[[-16,-17,-16,-14],[-14,-19,-21,-13],[-13,-18,-22,-11],[-14,-20,-25,-14],[-18,-21,-17,-10]][s.brow]
   const thick=[2.8,4.65,6.65][s.weight]+(m?.94:0)
   let [b1,b2,b3,b4]=B.map((v,i)=>v+s.arch-(s.lid?1.5:0)+a*1.4+(m?1.2:.34))
   const tint=col(hair).lerp(col(0x938982),s.grey*.39)
   const bc='#'+tint.getHexString()
   wash(0,-10,24,12,'#965644',.16)
   pen(bc,0,'M-18 '+b1+' Q-10 '+(b2-thick*.59)+' 5 '+(b3-thick*.21)+' Q12 '+(b3-thick*.20)+' 21 '+b4+' Q11 '+(b3+thick*.7)+' 6 '+(b3+thick*.68)+' Q-4 '+(b2+thick*.69)+' -16 '+(b1+thick*.64)+' Q-18 '+(b1+1)+' -18 '+b1,.7)
   for(let j=0;j<22;j++){
    const u=j/22,x=-17+u*35,br=(1-u)**2*b1+2*(1-u)*u*(b2-.8)+u*u*b3+smooth(.64,1,u)*(b4-b3)*.88
    const hh=thick*(.78+rand()*.28)*(1-u*.60)
    pen(bc,.35+.47*rand(),'M'+x+' '+(br+hh*.7)+' q'+(.8+2.4*u)+' '+(-hh*.83)+' '+(2+6*u)+' '+(-hh*.9+u*u*4.1),.29+rand()*.31)
   }
   c.rotate(lean)
   c.scale(stretch,open)
   const corner=[-.8,-.3,.3,1.8,.27][s.eye]
   const peak=[-7.2,-8.25,-6.56,-6.85,-6.5][s.eye]
   const floor=[5.75,6.2,4.82,3.62,5.2][s.eye]
   const top='M-15 1.1 C-9 '+peak+' 4 '+(peak-1.6)+' 15.8 '+corner
   const low=' C8 '+(floor+1.0)+' -8 '+floor+' -15 1.1'
   const sclera=new Path2D(top+low+'Z')
   wash(0,-4,20,10,'#7f4232',.19)
   wash(-1,5,20,5,'#a8614b',.11+.1*a)
   if(s.lid){
    pen('#7d4535',1.05,'M-13 -3.2 C-7 -12.1 6 -13.7 15 -3.7',.62)
    pen('#fff5d9',.72,'M-12 -2.9 Q1 -15.9 13 -4.4',.71)
   }else pen('#885143',.74,'M-7 -6 Q5 -11 14 -3',.29)
   c.save();c.clip(sclera)
   c.fillStyle=ramp(-6,5,'#ba8d79','#f9eee5','#fff7ed');c.fillRect(-17,-12,36,25)
   const ix=(.1-s.variant)*.85,iy=-.61
   c.translate(ix,iy);c.scale(1/stretch,1/open)
   const radius=5.14+(m?0:.51)+.34*s.eyeSize
   oval(0,0,radius,radius,'#322326')
   oval(0,0,radius*.86,radius*.9,ramp(-4,5,'#241c21','#503429',s.variant>.6?'#ac7242':'#8c5a3c'))
   oval(0,-.3,radius*.56,radius*.61,'#17151a')
   for(let j=0;j<8;j++){
    let a0=(j+1)*PI/9;pen('#e1b16a',.4,'M'+(3.6*cos(a0))+' '+(3.6*sin(a0))+'l'+cos(a0)+' '+sin(a0),.43)
   }
   oval(-sign*2.17,-2.0,m?.91:1.23,m?.88:1.13,'#fffdf3',.98)
   oval(sign*2.44,1.28,.57,.57,'#fff2c4',.79)
   c.restore()
   pen('#713932',.8,'M15.8 '+corner+low,.72)
   pen('#ffefe6',.75,'M-10 4.1 Q-2 6.9 6 4.7',.82)
   pen(dark,0,top+' Q11 '+(peak-2.15)+' 1 '+(peak-1.05)+' Q-8 '+(peak-.37)+' -15 1.1',.87)
   pen(dark,m?1.24:1.46,top,.93)
   if(!m){
     pen('#281d1b',0,'M2 '+(peak+.6)+' Q12 -6 18.3 '+(corner-2.6)+' Q17 '+(corner+1.6)+' 11 '+(corner-.9)+'Z',.91)
     for(let j=0;j<4;j++)pen('#3b2726',.6,'M'+(10+j*1.55)+' '+(-3.4+.89*j)+'q2.4 -.22 3.2 -2.9',.7)
   }
   pen('#8f4a33',.82,'M-12 5 Q-5 11 9 6.8',.21+.22*a)
   if(a>.1){
     pen('#81412c',.85,'M-14 7Q-3 15 11 8',a*.34)
     for(let j of [-1,0,1])pen('#854f37',.96,'M16 1.4 q3 .2 8 '+(j*4+1.45),.34*a)
   }
   c.restore()
   if(fade>0){
    pen('#9c5f42',1.18,'M13 274 Q25 281 29 302',.26*fade)
    pen('#fff2d6',1.68,'M15 274 Q27 284 31 299',.26*fade)
    pen('#9a6346',1.28,'M23 298 Q24 304 27 308',.26*fade)
    for(let j=0;j<9;j++)oval(42+rand()*14,248+rand()*23,.5+rand()*.53,.54+rand()*.39,'#995132',fade*rand()*.21)
   }
   c.restore()
  }
  if(fade>.11){
   for(let j of [0,1,2]){let y=194-j*6
    pen('#a57155',.93,'M-29 '+y+'q13 2 29 .1 t27 .19',.175*fade)}
   pen('#7e4632',.7,'M-2 211q1 -4 .6 -8',fade*.27)
  }
  c.save();c.translate(0,268);c.scale(s.noseWidth,s.ridge*.42+.58)
  wash(0,3,16,7,'#944830',.31)
  wash(-2,-8,5.7,22,'#fff4dd',.37)
  wash(-.7,-2,6.9,5.1,'#ffeeda',.52)
  for(let sign of [-1,1]){
    c.save();c.scale(sign,1)
    pen('#8d4634',.91,'M10 -3 C15 3 12 6 9 6.1',.55)
    pen('#66322a',0,'M3.7 5.4 Q6 1.54 10 4.95 Q7 4 3.7 5.4',.86)
    pen('#6e392c',.92,'M3.9 5 Q6.4 2.8 9.5 4.7',.71)
    c.restore()
  }
  pen('#a85f45',.85,'M-3 6.1Q0 8.1 3 6.1',.55)
  c.restore()
  wash(-2,282,3.6,6.5,'#aa6042',.21)
  // Moustache, sideburn and chin fields remain attached to the lower jaw.
  if(s.beard){
    let ink='#412e27',goatee=s.beard===2,light=s.beard===3,b=s.beard===1
    for(let sign of [-1,1]){
     c.save();c.scale(sign,1)
     if(!goatee)wash(42,308,23,43,ink,light?.12:.22)
     wash(9,324,42,24,ink,light?.12:.23)
     wash(13,287,15,6,ink,light?.14:goatee?.32:.19)
     for(let j=0;j<(light?420:880);j++){
       let x=rand()*66,y=270+rand()*69
       let ok=(y>308&&abs(x)<25&&(y>315||abs(x)<11))||(y>280+.11*x&&y<289+.06*x&&x<24)
       if(!goatee&&y>332-.75*x+5*sin(x/15)&&x>13)ok=true
       if(!ok)continue
       pen(rand()<s.grey?'#efe1cc':ink,rand()*.56+.27,'M'+x+' '+y+'l'+(rand()*.84+.27)+' '+(light?1.36:2+rand()*2),light?.26:.46)
     }
     c.restore()
    }
  }
  c.save();c.translate(0,s.lipY)
  const wide=s.mouth===1,grin=[3.14,4.86,.12,2.25,1.31][s.mouth],endL=-grin,endR=s.mouth===3?-4.7:endL
  c.scale([.865,1,1.125][s.lipWidth]*(wide?1.025:1),[.82,1,1.21][s.full]*(m?.84:1.03))
  const line='M-21 '+endL+' C-13 '+(endL+.88)+' -5 -1.27 0 .08 C5 -.93 14 '+(endR+1.18)+' 21 '+endR
  const upper=' C8 -3.3 7.4 -6 0 -4.13 C-7.66 -6.2 -10 -2.4 -21 '+endL
  const open=wide?4.7:.23
  const low='M-21 '+endL+' Q-1 '+(16+open)+' 21 '+endR+' Q0 '+(open*2)+' -21 '+endL
  const palette=m?['#8c4c3b','#9d594b','#dd9481']:s.variant>.56?['#923e3e','#c85d5e','#f19a88']:['#9c4543','#b74b46','#f3987e']
  pen(ramp(-6,2,palette[2],palette[1],palette[0]),0,line+upper,m?.79:.96)
  pen(ramp(-3,9,palette[0],palette[1],palette[2]),0,low,m?.72:.96)
  pen('#562627',1.1,line,.83)
  if(wide){
   pen('#632a25',0,line+' Q.1 15.3 -21 '+endL)
   pen('#fff7e8',0,'M-16 -2.52Q0 1.98 16 -2.55 Q1 10.65 -16 -2.52',.99)
  }
  pen('#fff2d8',1.19,'M-6 '+(wide?6.6:4.5)+'q3 .9 7 .19',.63)
  for(let sign of [-1,1])wash(sign*21,sign<0?endL:endR,4.4,3.2,'#8f452f',.35)
  c.restore()
 })
 return img
}

;
// A single coloured, indexed surface for crown, locks, nape and tied hair.
// The style, mass and part are continuous in 3D, including the back of the head.
function fitHair(p,s,lod=0){
 const hi=lod===0,mid=lod===1,L=(a,b,c)=>hi?a:mid?b:c
 const male=!!s.male,id=s.style|0,cap=s.cap||false,v=sat(s.variant??.52),w=s.width||1
 const flip=v<.5?-1:1, variation=abs(v*2-1), sw=(a,b)=>male?a[id]:b[id]
 const grey=sat(s.grey||0),base=col(s.hair??0x30201f),silver=col(0xbeb5ac)
 const phase=((s.seed||1)%607)*.03142+v
 const part=flip*sw([.51,.84,.03,.28,.05,.11,.36,.54],[.16,.49,.05,.145,.65,.023,.18,.01])*(.76+.52*variation)
 const fall=!cap&&!male&&[1,3,5,7].includes(id),unkempt=!cap&&male&&id===3
 const knot=!cap&&!male&&(id===0||id===6),tail=cap==='cinema'||(!cap&&!male&&id===2)
 const slick=!cap&&(male&&(id===2||id===6)||!male&&id===6)
 const short=!cap&&male&&(id===4||id===6)
 const rx=cap?81*w:sw([84,87,83,91,80,88,81.5,86],[87,93,86,94,90,94,85,90])*w
 const rz=cap?104:sw([116,120,114,121,114,120,118,122],[115,119,116,120,118,121,114,119])
 const rise=cap?90:sw([111,106,118,121,98,116,97,111],[110,110,110,116,112,109,106,108])+5*(variation-.5)
 const pos=[],indices=[],colors=[]
 function pigment(power=1,white=0){
   return base.clone().lerp(silver,sat(white)).multiplyScalar(power)
 }
 // Each cross section is welded circumferentially. Pigment is carried in the
 // vertices, so a complete hair style consumes a single material / draw.
 function patch(n,m,point,closed=true){
   const off=pos.length/3,z=closed?n:n+1
   for(let i=0;i<=m;i++)for(let j=0;j<z;j++){
     const [a,c]=point(j/n,i/m,i,j)
     pos.push(a.x,a.y,a.z);colors.push(c.r,c.g,c.b)
     if(i<m&&j<n){
       let k=off+i*z+j,l=off+i*z+(j+1)%z
       indices.push(k,k+z,l,l,k+z,l+z)
     }
   }
 }
 function lock(points,width,gain=1,depth=.41,n=L(13,7,5),bands=L(5,4,3),white=0,normal=null,ends=.035){
   const path=new T.CatmullRomCurve3(points.map(vec)),rnd=points.length*.8+width+phase
   let center,d,side,target,prev,w0,shine
   patch(bands,n,(u,t,i,j)=>{
     if(j===0){
       center=path.getPoint(t);d=path.getTangent(t)
       target=normal?normal.clone():V(center.x,(center.y-82)*.86,center.z-7).normalize()
       side=target.clone().cross(d).normalize()
       if(side.lengthSq()<.1)side=(prev||X).clone()
       if(prev&&side.dot(prev)<0)side.negate()
       if(prev)side.lerp(prev,.18).normalize()
       target=d.clone().cross(side).normalize()
       side=target.clone().cross(d).normalize();prev=side
       w0=width*(ends+(1-ends)*pow(max(0,sin(PI*t)),.57))
       shine=.87+.19*sin(PI*t)+1.02*bell(t-.42-.021*sin(rnd),.081)+.38*bell(t-.305,.081)
     }
     const h=u*tau,x=cos(h),y=sin(h)
     const q=center.clone().addScaledVector(target,x*w0*depth).addScaledVector(side,y*w0)
     return [q,pigment(gain*shine*(.79+.24*x+.09*sin(3*h+rnd)),white)]
   })
 }
 function fringe(a){
   const u=abs(a),pre=smooth(.68,1.25,u),lapse=smooth(1.51,2.7,u),sweep=sin(a*flip),dist=abs(a-part)
   if(cap)return 137-76*smooth(.28,1.52,u)-66*smooth(1.58,2.77,u)
   let h,side,back
   if(male){
     h=[
      114+28*bell(dist,.41)+5*sweep,
      108+16*sweep+4*sin(a*8),
      139+6*cos(a*4),
      108+3*sin(a*9)+3*cos(a*14+phase),
      133+3*cos(a*6),
      102+26*bell(dist,.26)+5*sweep,
      145-8*bell(a,.475)+2*sweep,
      101+6*cos(a*7+v)+7*sweep
     ][id]
     side=short?81:73;back=short?6:1
     h-=6*bell(u-.98,.11)
   }else{
     h=[
       148-72*smooth(.07,1.3,abs(a-part*.8)),
       108+22*bell(dist,.34)+10*sweep,
       129-31*smooth(.13,.85,u),
       100+36*bell(dist,.46),
       114+17*bell(dist,.32)+21*sweep,
       101+4*cos(6*a),
       145-22*smooth(.08,.91,u),
       142-54*smooth(.025,.92,dist)
     ][id]
     side=fall?56:74;back=fall?-17:-5
   }
   h=mix(h,side,pre)-(male?20:16)*bell(u-1.233,male?.163:.128)+3.7*bell(u-1.53,.13)
   return mix(h,back,lapse)+(.9+2.2*variation)*sin(7*a+phase)+1.5*cos(11*a)
 }
 function scalp(a,t){
   a=atan2(sin(a),cos(a))
   const h=fringe(a),k=Math.acos(max(-1,min(1,(h-82)/rise)))*t,st=sin(k),ct=cos(k),e=cos(a)
   const ca=sin(a),ad=atan2(sin(a-part),cos(a-part)),off=.021*sin(8*a+3*t+v)+.014*cos(13*a-8*t+phase)
   const volume=cap?0:(male||fall?10:4)*bell(ad+flip*.46,.67)*bell(t-.55,.34)*st
   const curl=unkempt?7*sin(13*a+6*t+phase)*bell(t-.45,.53)*st:0
   const wave=1+(cap?.31:short?.4:.82)*off+(lod===2?.042:lod===1?.012:0)
   const dive=cap?0:3.3*bell(ad,.091)*smooth(.21,.5,t)
   const back=e>=0?rz:cap?92:fall?112:102
   return V(((rx*wave+curl)*st-dive)*ca+mix(-3*flip,0,t),
    82+rise*ct+2*cos(3*a)*st*st+volume+curl-dive,
    4+e*((back*wave+curl)*st-dive)+volume)
 }
 const m=L(17,8,5)
 patch(L(50,23,15),m,(u,v,i)=>{
   const a=u*tau,t=max(.002,min(1,i/(m-1))),q=scalp(a,t)
   if(i===m){q.x*=.8;q.z*=.77;q.y+=4}
   let r=.76+.081*sin(a*21+t*6)+.124*cos(a*10-5*t)+.12*cos(a*6+6*t)+.12*bell(t-.45,.19)
   r+=(.63+.2*cos(a*18+t*5))*bell(t-.56-.068*cos(3*a),.132)*(.7-.3*sin(a))
   let salt=grey*(.15+.16*abs(sin(a))**5+.03*sin(a*11+3*t)+.035*bell(t-.68,.23))
   return [q,pigment(r*(i===m?.45:1),salt)]
 })
 // Hairline and directional fibres. Their roots start near the part, fan
 // out over the parietal ridge and taper as they fold behind the ear.
 if(lod!==2&&!cap)for(const side of [-1,1]){
   const count=L(fall?11:15,4,0)
   for(let j=0;j<count;j++){
     let f=(j+.20*sin(2.05*j+side+phase))/count
     const start=part*(1-.55*f)+flip*.035*sin(PI*f),pts=[]
     for(let y=0;y<=12;y++){
       const u=y/12
       let a=start+side*(u*(male?2.36:fall?1.61:2.86)+.086*sin(PI*u))
       let t=(.997-.91*f)*(1-u)+.98*u-(male?.112:.067)*sin(PI*u)
       if(slick){
         a=side*(.05+f*1.49+u*(2.76-f*1.37))
         t=(male&&id===6?.941:1)-(.77-.54*f)*sin(PI*u)
       }
       if(fall){
         a=start+side*(u*(1.05+f*1.36)+.12*sin(PI*u))
         t=(.995-.80*f)*(1-u)+.995*u-.086*sin(PI*u)
       }
       let q=scalp(a,t),out=q.clone().sub(V(0,80,5)).normalize()
       q.addScaledVector(out,(male?2.05:1.5)*sin(PI*u)+(hi?.55:.12));pts.push(q)
     }
     let width=mid?4:((j+2)%5===0?5.6:j%2?1.1:1.95)
     let value=[.81,1.74,.74,1.13,.64,1.95,.90,1.38][(j+(side===1?2:0))%8]
     let salt=grey*(.06+.12*sin(f*PI)+.45*((j+(side>0?0:1))%4===1))
     lock(pts,width,value,.42,L(13,7,4),L(4,3,3),salt)
   }
 }
 if(hi&&!cap&&!slick&&!short&&!(male&&id===3)&&!(!male&&id===5)){
   lock([scalp(part,.997),scalp(part,.86),scalp(part+.096*flip,.58),scalp(part+.30*flip,.37),scalp(part+.72*flip,.24),scalp(part+1.17*flip,.14)],1.45,3.21,.25,13,4,grey*.13)
 }
 // Develop a point on the frontal swept surface by horizontal coordinate
 // and height. No tracing planes are used. Tapered tips project in profile.
 function forPoint(x,y,d=0){
   const ux=x/rx,uy=(y-82)/rise
   let z=4+rz*sqrt(max(.06,1-ux*ux-uy*uy))
   return V(x,y,z+d-(!male&&id===1?8:!male&&id===5?5:3.1)*smooth(138,100,y))
 }
 function foreArc(row,width,power=1,accent=true,skew=1){
   const pts=row.map(([x,y,z])=>forPoint(skew*x*w,y,z))
   lock(pts,width,power,.59,L(14,8,5),L(7,5,3),grey*.112)
   if(hi&&accent){
     const curve=pts.map((v,j)=>v.clone().add(V(1.9*skew,0,width*.59*pow(max(0,sin(j/(pts.length-1)*PI)),.56)+.7)))
     lock(curve,max(.9,width*.116),1.65,.51,12,4,grey*.34)
   }
 }
 if(lod!==2&&!cap){
  if(male){
    if(id===0){
      foreArc([[43,155,-3],[20,144,5],[-6,121,6],[-23,111,6],[-49,107,5],[-67,97,0]],7,1.19,true,flip)
      foreArc([[49,162,-4],[20,154,8],[-15,135,7],[-48,117,6],[-60,104,2]],7,.79,false,flip)
    }else if(id===1||id===7){
      const N=L(id===1?8:11,5,0)
      for(let j=0;j<N;j++){
       const h=j/(N-1),x=112*h-56,end=id===1?99+x*.24:93+5*sin(3*j+phase)+.06*abs(x)
       let d=id===1?19:-9
       foreArc([[x*.42+d*.7,168,-5],[x*.62+d,145,5],[x*.81+d*.88,123,7],[x+d*.60,(end+128)*.5,8],[x,end+(abs(x)>48?5:0),5]],.73*112/N,.77+.13*((j*3)%4),j%2===0,flip)
      }
    }else if(id===2){
      for(let j=-2;j<=2;j++)foreArc([[j*18,143-abs(j)*3,-1],[j*19,156,8],[j*16-3,179,5],[j*10-7,193,0]],9.3,.92+abs(j)*.15,true,flip)
    }else if(id===3){
      const N=L(10,6,3)
      for(let j=0;j<N;j++){
       let x=(j/(N-1)-.5)*120,z=6*sin(j+phase),d=sin(j*2)*9
       foreArc([[x*.54-12,173,-3],[x*.52+5,158,14],[x*.92+12,142+z,8],[x-.5*d,121+z,12],[x+4+d,102+z,5]],hi?10:14,.92+.18*cos(j*11),true,flip)
      }
      for(let side of [-1,1])for(let j=0;j<L(7,2,0);j++){
        let a=side*(.16+j*.24),t=.29+.06*sin(phase+j)
        const wind=[scalp(a,t-.18),scalp(a+.2,t),scalp(a-.06,t+.24),scalp(a+.22,t+.42)]
        lock(wind,11,.96+.19*sin(j),1,L(10,5,4),L(6,4,3),grey*.26)
      }
    }else if(id===4&&hi){
      for(let j=-7;j<=7;j++){
       let x=j*.102,pts=[scalp(x,.98),scalp(x-.04,.82),scalp(x+.045,.66),scalp(x+.04,.52)]
       lock(pts,3.2,.79+.5*cos(j),.74,7,4,grey*.29)
      }
    }else if(id===5){
      for(let side of [-1,1]){
       foreArc([[0,177,-2],[21,164,7],[37,140,13],[39,117,11],[29,94,7]],11,.85,true,side)
       foreArc([[12,171,-1],[39,155,9],[51,132,9],[55,110,8],[61,92,1]],10,.95,true,side)
       foreArc([[6,168,5],[14,150,10],[26,126,8],[29,106,7],[21,102,6]],4,.85,false,side)
      }
    }
  }else{
    if(id===1||id===4){
      foreArc([[41,162,-3],[26,151,6],[3,122,8],[-23,108,9],[-45,100,8],[-62,81,6]],id===1?7.5:10,1.09,true,flip)
      foreArc([[48,151,-1],[38,144,4],[18,129,6],[-4,114,7],[-32,108,6],[-47,103,4]],4,.76,true,flip)
      if(id===4)foreArc([[41,172,-1],[9,155,10],[-19,133,9],[-39,119,8],[-53,96,5]],13,.97,true,flip)
    }
    if(id===2||id===5){
      const n=id===5?L(10,5,0):L(7,4,0)
      for(let j=0;j<n;j++){
       let x=(j/(n-1)-.5)*112+(id===2?3.4*sin(phase+j*3.54):0)
       let end=99+4*sin(.13*x+phase)-.002*x*x+(id===2?5.8*sin(j*1.5+phase)-.3:0)
       let adjust=id===2?9+6.5*sin(j*2.26+phase):0,wth=id===5?98/n:((j%2?3.8:5.1)+(mid?2:0))
       foreArc([[x*.33,165,-5],[x*.67+adjust*.64,148,6],[x*.88+adjust,121,6],[x+adjust*.38+2,end+8,6],[x,end,3]],wth,.92+.25*sin(phase+j*3),hi&&j%2===0,flip)
      }
    }
    if(id===3||id===7){
      for(let side of [-1,1]){
       const sign=side===flip?1:-1
       foreArc([[17*sign,158,-5],[28+7*sign,141,6],[45,121,9],[55,102,7],[64,76,5]],7.4,.82,true,side)
      }
    }
  }
 }

 // Back and side curtains for bobs and loose hair. The inner lip turns in so
 // the cut ends have thickness in profile, even beside the neckline.
 if(fall){
   const long=id===7,waves=id===3,bob=id===1
   const length=[0,196,0,269,0,195,0,345][id]
   function curtain(u,t){
     let a=(bob?.845:id===5?.878:id===7?.855:.856)
     a+=(bob?.19:0)*flip*cos(PI*u)+.07*sin(t*PI)
     a+=id!==5?(.043+.08*waves)*sin(2.3*PI*t+.31*flip):0
     a=mix(a,tau-a,u)
     const si=sin(a),co=cos(a),back=smooth(-.03,-1,co)
     const ty=length*t
     let f=(.686+.31*smooth(0,72,ty))-.058*bell(ty-173,61)+.052*sin(a*7+phase)*t
     let zf=(.71+.30*smooth(0,64,ty))-.022*t
     const wave=waves?(9*sin(t*4.3*PI+si+.3*phase)+4*cos(t*6*PI+cos(a*3)+phase))*smooth(.12,.47,t):0
     let y=151-ty+t*t*((bob||id===5?20:long?-17:5)*back+9*flip*si*bob+3*sin(7*a)+1.75*cos(17*a))
     let x=(rx*f+wave+3*bell(t-.63,.19)-11*smooth(.71,1,t)*(bob||id===5)+5*long*t)*si
     if(abs(co)<.46){x=Math.sign(x)*max(abs(x),86*w*sqrt(1-co*co)*bell(y-47,55))}
     let z=6+(co>0?113:119)*zf*co+(wave*.71-6*long*t)*co+4*sin(3*a+phase)*t
     if(long||waves){
       const edge=smooth(-41,-120,y)
       z+=edge*45*co;x+=edge*15*si
     }
     return V(x,y,z)
   }
   const n=L(36,18,10),m=L(17,9,4)
   patch(n,m+1,(u,t,i)=>{
     const f=min(1,i/m),pt=curtain(u,f)
     if(i>m){pt.x*=.88;pt.z*=.82;pt.y+=4}
     let tone=.89+.17*cos(u*61+4*f+phase)+.13*cos(u*115-3*f)+.26*bell(f-.47,.09)
     if(i>m)tone*=.3
     return [pt,pigment(tone,grey*(.19+.09*cos(26*u)))]
   },false)
   for(const side of [0,1]){
     patch(1,m,(u,t)=>{
       const q=curtain(side,t)
       if(u){q.x*=.83;q.z*=.81;q.y+=t*3}
       return [q,pigment(u?.39:.77,grey*.1)]
     },false)
   }
   if(lod!==2)for(const sign of [0,1]){
    const n=L(id===5?11:15,id===5?3:4,0)
    for(let j=0;j<n;j++){
      let s0=.5*(j/n)**1.37,q=[]
      for(let i=0;i<=14;i++){
        const t=.08+.92*i/14
        let u=s0+.007*sin(t*6+s0*4+phase),a=curtain(sign?1-u:u,t)
        a.x*=1.018;a.z*=1.018
        q.push(a)
      }
      const salt=grey*(.085+.47*(j%4===1))
      lock(q,mid?5:j%3===1?5.5:2.6,.76+.47*cos(4*j+phase)+.39,.55,L(13,7,5),4,salt)
    }
    const signX=sign?-1:1,lo=id===7?-163:id===3?-96:id===5?-23:-35
    let front=[[60,107,72],[72,82,70],[74,46,60],[75,11,64],[73,lo*.46,68],[67,lo,77]]
    if(waves)front=[[61,113,73],[72,82,72],[65,30,70],[89,-11,72],[88,-42,87],[73,-73,89],[85,-104,101]]
    if(long)front=[[61,116,71],[75,85,64],[74,27,53],[68,-14,69],[73,-81,110],[85,-134,123],[83,-175,114]]
    lock(front.map(([x,y,z])=>[x*w*signX,y,z]),10.5,1.01,.89,L(17,8,4),L(7,4,3),grey*.27)
    if(hi)lock(front.map(([x,y,z])=>[(x-3)*w*signX,y,z+8]),1.79,1.86,.68,16,4,grey*.03)
   }
 }
 if(!male&&!fall&&!cap&&lod!==2){
   for(let side of [-1,1]){
     let path=[[63,120,63],[74,105,53],[77,83,37],[76,65,29],[76,43,26],[72,22,29]]
     if(id===4)path=[[55,122,74],[71,103,70],[76,80,57],[74,59,50],[71,24,52]]
     if(id===6)path.push([71,5,38],[70,-12,46],[67,-18,41])
     lock(path.map(([x,y,z])=>[x*w*side,y,z]),id===4?8:3.1,.92,.83,L(16,7,4),L(5,4,3),grey*.39)
     if(hi)lock(path.map(([x,y,z],j)=>[(x+3*sin(j*1.55))*w*side,y,z+3]),1.15,1.81,.6,13,4,grey*.16)
   }
 }
 if(knot){
   const high=id===6,y=high?168:24,z=high?-62:-88,r=high?44:37+4*variation
   const center=V(0,y,z)
   function node(a,b){
     const size=r*(1+.066*cos(6*a+2*b)+.042*sin(5*a-3*b))
     return V(sin(b)*cos(a)*size*1.17,sin(b)*sin(a)*size,-cos(b)*size*.88).add(center)
   }
   patch(L(19,12,7),L(12,7,5),(u,t)=>{
     const b=PI*mix(.006,.994,t)
     return [node(u*tau,b),pigment(.80+.21*cos(6*u*tau+2*b)+.13*sin(b*6),grey*.18)]
   })
   if(lod!==2)for(let i=0;i<L(15,6,0);i++){
     const a=tau*i/L(15,6,1)
     const pts=Array.from({length:11},(_,j)=>node(a+.74*j/10,.02+j*.225))
     lock(pts,i%2?2.2:6.2,i%2?1.67:.74,.61,L(11,5,3),4,grey*(.11+.13*sin(a)),V(0,0,-1))
   }
 }
 if(tail){
   const y=cap?0:40
   const pts=[[0,47+y,-86],[0,58+y,-119],[6,42+y,-147],[4,-5+y,-155],[-3,-52+y,-144],[-5,-90+y,-146],[6,-131+y,-159]]
   lock(pts,32,1,.97,L(18,12,7),L(16,10,6),grey*.12,V(0,0,-1),.42)
   if(lod!==2)for(let j=0;j<L(13,5,0);j++){
     let a=j*2.4
     lock(pts.map(([x,y,z],k)=>[x+(11+18*sin(k*.51))*sin(a+k*.23),y+7*cos(k+a),z+(8+16*sin(k*.49))*cos(a+k*.24)]),
       6+3*cos(j),.88+.43*sin(j),.78,L(14,7,4),4,grey*.16,V(0,0,-1))
   }
 }
 const geometry=geo(pos,indices,null,colors),finish=mat(0xffffff,.68,0,{side:T.DoubleSide,vertexColors:true})
 const object=add(p,geometry,finish,'Swept hair')
 object.castShadow=true
 return object
}

;
// All dimensions are millimetres. Rims, bridge, lugs and temple bends form one
// indexed mesh. Clear openings leave the iris and the eyelid unobstructed.
function fitFrames(p,s,lod,surf){
 const type=s.glasses|0
 if(type<1||type>5)return null
 const hi=lod===0,far=lod>=2,L=(a,b,c)=>hi?a:far?c:b
 const width=s.width||1,eyeY=s.eyeY||232,spacing=s.spacing||32
 // Radius X/Y, corner exponent, brow lift, wire radius, body and trim.
 const [rw,rh,n,lift,wire,pig,gold]=[
   [],[24.1,21.3,2.09,.48,1.11,0x80552e,0xf1c781],
   [25.3,15.7,3.98,.64,1.69,0x2d3036,0xafaaa2],
   [25,18.1,2.46,1.86,1.14,0x8b5142,0xeead91],
   [25.3,19.9,2.88,1.88,2.18,0x3c241c,0xb97139],
   [25.7,16.6,3.43,1.57,1.21,0x4d535a,0xe7ecef]
 ][type]
 const variation=sin((s.seed||0)*.03867+.7),acetate=type===2||type===4,half=type===5
 const rx=rw*(s.male?1.045:1)*(.702+.298*width)+.5*variation,ry=rh+.54*variation
 const cx=max(rx+7.25,mix(spacing,33.3*width,.58))
 const cy=296-eyeY-3.9+.28*variation
 const tint=col(pig),metallic=col(gold)
 const px=[],ix=[],colors=[]
 const glassDepth=(x,y)=>surf(x,296-y)+8
 // Follow the face wrap. The lower rim is pulled forward over the cheeks.
 const z0=max(110.5,glassDepth(0,cy+6)+5.6,glassDepth(9,cy-6)+3.45)
 function front(x,y){
   const z=z0-.00285*x*x+.060*(cy-y)
   return max(glassDepth(x,y)+2.45,z)
 }
 // A closed or capped wire. Ring vertices are shared all the way around.
 function wireMesh(pts,style,steps,loop=false,temple=false){
  const m=pts.length,l=steps,first=px.length/3
  for(let i=0;i<m;i++){
    const h=pts[i],prev=pts[loop?(i+m-1)%m:max(0,i-1)],next=pts[loop?(i+1)%m:min(m-1,i+1)]
    const t=next.clone().sub(prev).normalize()
    let u=temple?Y.clone().addScaledVector(t,-t.y):Z.clone().cross(t)
    if(u.lengthSq()<.0002)u=X.clone().addScaledVector(t,-t.x)
    u.normalize()
    const v=t.clone().cross(u).normalize()
    const [a,b,c]=style(i/(loop?m:m-1),h,i)
    const row=first+i*l,after=first+((i+1)%m)*l
    for(let j=0;j<l;j++){
     let angle=tau*j/l,sa=sin(angle),ca=cos(angle)
     const p0=h.clone().addScaledVector(u,a*ca).addScaledVector(v,b*sa)
     px.push(p0.x,p0.y,p0.z)
     const color=c.clone().multiplyScalar(.76+.29*sa+.18*(ca*u.y+sa*v.y))
     if(!far&&abs(sa-.9)<.13)color.lerp(metallic,acetate?.054:.27)
     colors.push(color.r,color.g,color.b)
     if(i+1<m||loop){
       const k=(j+1)%l
       ix.push(row+j,row+k,after+j,row+k,after+k,after+j)
     }
    }
  }
  if(!loop)for(let j=1;j<l-1;j++){
   const end=first+(m-1)*l
   ix.push(first,first+j+1,first+j,end,end+j,end+j+1)
  }
 }
 function curve(points,n,profile,temple=false,k=L(5,4,3)){
  const path=new T.CatmullRomCurve3(points.map(vec))
  wireMesh(path.getPoints(n),profile,k,false,temple)
 }
 function rim(side,a){
   const x=cos(a),y=sin(a),d=pow(pow(abs(x),n)+pow(abs(y),n),-1/n)
   const dx=rx*x*d*(1+(type===4?.086:type===3?.048:.012)*y)
   const dy=ry*y*d+lift*x
   const xx=side*(cx+dx),yy=cy+dy
   return V(xx,yy,front(xx,yy))
 }
 const bridge=rim(1,PI-(acetate?.28:.23))
 const bmid=cy+(acetate?7.8:7)
 const reach=bridge.x
 const points=Array.from({length:L(13,7,4)},(_,i)=>{
   const t=i/L(12,6,3)*2-1
   const x=reach*t,h=mix(bmid,bridge.y,t*t)
   return V(x,h,front(x,h)+(acetate?2:2.8)*(1-t*t))
 })
 wireMesh(points,(u,q)=>[wire*(acetate?.95:.93)*(1.27-.35*sin(PI*u)),wire*1.12,tint],L(6,4,3))
 for(const side of [-1,1]){
   const m=half?L(26,15,8):L(42,25,13)
   const pts=Array.from({length:m},(_,i)=>rim(side,half?mix(-.226,PI+.27,i/(m-1)):tau*i/m))
   wireMesh(pts,(t,q)=>{
    const height=(q.y-cy)/ry,outer=(abs(q.x)-cx)/rx
    const r=wire*(1+(acetate?.21:.064)*height+(type===4?.14:0)*outer)*(far?1.27:1)
    let c=tint.clone()
    if(type===4)c.lerp(metallic,.47*pow(abs(sin(t*16.3+side*.34)*cos(t*21+.04*q.y)),3))
    if(!acetate)c.lerp(metallic,.14+.18*smooth(-1,1,height))
    if(hi){
     const shine=bell(outer+.39*side,.20)*smooth(.46,.98,height)+bell(outer-.4*side,.15)*smooth(-.39,-.93,height)
     c.lerp(metallic,shine*(acetate?.18:.72))
    }
    return [r,r*(acetate?1.33:1.07),c]
   },L(6,4,3),!half)
   const hinge=rim(side,acetate?.54:.38)
   const e=max(hinge.x*side+6,67.5*width),j=hinge.y
   const lug=V(side*e,j,hinge.z-2.4)
   const pivot=V(side*(e+2.5),j-.27,hinge.z-10)
   const tr=acetate?1.89:1.28
   curve([hinge,V((hinge.x+lug.x)*.50,j+.34,hinge.z+.28),lug,pivot],L(7,4,2),
     (u,h)=>[tr*(1.21+.32*sin(PI*u)),tr*.86,tint.clone().lerp(metallic,u>.49&&u<.75?.74:.10)],true)
   // Raised at the ear, then hooked down behind it.
   const outer=max(e+3,78*width),ey=296-s.eyeY+16+.28*s.arch
   const temple=[pivot,[side*outer,mix(j,ey,.20),67],[side*(outer+1.6),mix(j,ey,.65),31],[side*(outer-.5),ey+2,15],[side*(outer-2),ey+2.7,-3],[side*(outer-3),ey-5,-16],[side*(outer-4),ey-14,-30],[side*(outer-6),ey-25,-35]]
   curve(temple,L(19,9,4),(u,h)=>{
     const end=smooth(.58,.84,u)
     const r=mix(acetate?2.27:1.34,2.96,end)*(1+.32*bell(u-.07,.06)-.52*smooth(.89,1,u))
     return [r,r*.62,tint.clone().lerp(metallic,(1-end)*(acetate?.045:.12)+.58*bell(u-.115,.019))]
   },true)
   if(!hi)continue
   // Tiny metal hinge screw and an oval nose pad, both seated on the frame.
   const pin=hinge.clone().lerp(lug,.48).add(V(0,.32,1.95))
   curve([pin.clone().add(V(-1.45,0,0)),pin,pin.clone().add(V(1.45,0,0))],4,
     u=>[.45+.24*sin(PI*u),.45+.24*sin(PI*u),metallic],false,5)
   const from=rim(side,PI+.12),padX=side*(9+.12*(cx-rx-7))
   const touch=V(padX,cy-6,glassDepth(padX,cy-6)+.58)
   curve([from,from.clone().lerp(touch,.6).add(V(side*1.6,-.4,.42)),touch],5,
     ()=>[.68,.68,acetate?tint:metallic],false,4)
   curve([touch.clone().add(V(-1*side,4,-.45)),touch,touch.clone().add(V(side*1.15,-3.2,.67))],7,
     u=>[1.65*sqrt(.04+sin(PI*u)),1.52*sqrt(.04+sin(PI*u)),col(acetate?0x886252:0xe1bda0)],false,5)
 }
 const obj=add(p,geo(px,ix,null,colors),mat(0xffffff,.52,.12,{vertexColors:true}),'Eyewear')
 obj.castShadow=false
 return obj
}
;
// The pinna is a closed shell. Its rim, scapha and concha share vertices.
// The upper rim leans away from the skull and back, the lobe returns inward.
function fitEars(parent,s,lod=0){
 const w=s.width,age=s.ageFactor
 const top=296-s.eyeY+19+.28*s.arch,base=225+(274-225)*s.height
 const bottom=296-base-1.8*age,cy=(top+bottom)*.5,ry=(top-bottom)*.5
 const rx=73*w,rz=(s.male?17.4:16.4)+.6*age
 // Tuck the hair behind the shell, retaining the loose locks in front.
 const hair=parent.getObjectByName('Swept hair')
 if(hair){
  const a=hair.geometry.attributes.position,fall=!s.male&&[1,3,5,7].includes(s.style)&&!s.cap
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
   const d=((y-cy)/(ry+6))**2+((z-4+(y-cy)*.20)/(rz+6))**2
   const t=smooth(2.22,.86,d)*(1-smooth(17,25,z))
   const lift=fall?smooth(89,29,abs(y-cy))*smooth(-47,21,z)*smooth(rx-21,rx-2,abs(x)):0
   // Loose hair must pass behind the helix, rejoining the collar lower down.
   if(fall&&abs(x)>rx-46){
    let sweep=smooth(123,71,y)*smooth(-131,17,y)*smooth(rx-46,rx-17,abs(x))*smooth(-46,10,z)
    a.setZ(i,mix(z,-23+.13*z,sweep))
   }
   if(abs(x)>rx-21){
    let xp=mix(abs(x),Math.min(abs(x),rx-4),t)
    if(lift)xp=mix(xp,Math.min(xp,rx-2+.25*(xp-rx)),lift)
    a.setX(i,Math.sign(x)*xp)
   }
  }
  a.needsUpdate=true;hair.geometry.computeVertexNormals()
 }
 const skin=col(s.skin),rose=skin.clone().multiply(col(0xf5b5a1))
 const n=[28,14,8][lod]
 // Relative radius, lateral depth, colour strength, warmth.
 const contours=[
  [0,5,.66,.62],[.27,5.55,.70,.58],[.44,8.45,.88,.3],[.535,9.6,.94,.24],
  [.685,6.9,.78,.46],[.77,7.4,.81,.39],[.845,10.25,.99,.17],
  [.925,10.15,.98,.21],[1,6.2,.9,.25],[.968,1.6,.81,.26],
  [.76,-3,.79,.2],[.44,-11,.78,.2],[0,-16,.75,.2]
 ]
 const rows=[contours,[0,2,4,6,8,10,12].map(i=>contours[i]),[0,7,9,12].map(i=>contours[i])][lod]
 const pos=[],idx=[],rgb=[]
 for(let d of [-1,1]){
  const off=pos.length/3
  for(let k=0;k<rows.length;k++){
   const [r,x0,lit,blush]=rows[k]
   for(let i=0;i<n;i++){
    let a=tau*i/n,b=cos(a)*r,u=sin(a)*r
    let lobe=smooth(-.38,-.85,b),fr=smooth(.05,.70,u)
    const y=cy+ry*b-6.2*lobe*u*u,z=5+rz*u*(1+.19*b+.19*lobe)-5.4*b+1.25*lobe-1.3*bell(b+.22,.17)*fr
    const trag=bell(u-.58,.22)*bell(b+.12,.19)
    const canal=bell(u-.29,.26)*bell(b+.17,.24)
    const fork=bell(u+.26-.35*b,.18)*bell(b-.36,.27)
    const cross=bell(b-.19+u*.16,.117)*bell(u-.19,.46)
    let lateral=mix(x0,2.3+.78*x0+1.85*bell(x0-6,2.1),lobe)-7.55*u+2.8*b-2.42*lobe
    lateral+=3.02*trag-2.09*canal+1.36*fork+1.52*cross
    if(x0<0)lateral=x0-7.55*u+2.8*b
    pos.push(d*(rx+lateral),y,z)
    let c=skin.clone().lerp(rose,blush*(1-lobe*.76)).multiplyScalar(mix(lit,.92,lobe)+.04*trag-.26*canal+.11*fork+.11*cross)
    rgb.push(c.r,c.g,c.b)
    if(k===rows.length-1)continue
    let j=off+k*n+i,t=off+k*n+(i+1)%n
    if(k>0)idx.push(j,d>0?j+n:t,d>0?t:j+n)
    if(k<rows.length-2)idx.push(t,d>0?j+n:t+n,d>0?t+n:j+n)
   }
  }
 }
 const g=geo(pos,idx,null,rgb),normal=g.attributes.normal
 for(let d of [0,1])for(let k of [0,rows.length-1]){
  let start=(d*rows.length+k)*n,v=V()
  for(let i=0;i<n;i++)v.add(V().fromBufferAttribute(normal,start+i))
  v.normalize()
  for(let i=0;i<n;i++)normal.setXYZ(start+i,v.x,v.y,v.z)
 }
 return add(parent,g,mat(0xffffff,.74,0,{vertexColors:true,side:T.DoubleSide}),'Ears')
}
;
// Head space: y=296 minus the drawing ordinate. Nose projects towards +Z.
function portraitHead(s,lod=0){
 const p=group(null,'head '+s.code),hi=lod===0,mid=lod===1,L=(a,b,c)=>[a,b,c][lod]
 const m=s.male, z0=8, y0=296, cap=!!s.cap,age=s.ageFactor
 const rows=[[126,1,6,4],[132,29,53,-45],[143,47,73,-63],[154,58,83,-71],[173,66,94,-80],[190,71,98,-84],[203,73,99,-83],[211,73,98,-83],[217,73,96,-82],[224,73,94,-80],[228,73,93,-78],[232,73,93,-78],[237,72.6,93,-76],[242,72.2,94,-74],[251,71,95,-71],[258,69,95,-65],[263,68,95,-62],[268,66,94,-59],[272,64.7,93,-55],[276,63.4,93,-50],[281,62,93,-47],[287,60,93,-42],[293,57.5,92,-35],[297,55,91,-32],[301,52.8,90,-28],[307,49,88,-21],[314,42,85,-12],[322,32,84,10],[330,22,83,29],[337,12,80,52],[340,5,76,62],[340.6,.1,71,70]].map(([y,r,f,b])=>{
  let jaw=smooth(245,315,y),chin=smooth(295,339,y),angle=smooth(277,314,y)*smooth(333,308,y)
  let w=r*mix(s.width,s.jaw,jaw)
  if(s.shape===2)w+=2.2*angle
  if(s.shape===0)w+=4.22*bell(y-290,26)+3.1*bell(y-323,12)
  if(s.shape===1)w-=.65*angle
  if(s.shape===3)w+=1.32*bell(y-308,18)
  if(y<=335)w+=age*1.75*bell(y-302,18)
  return [y,w,f+(m?2.1:.39)*chin+age*jaw,b-(m?6:0)*jaw]
 })
 function surf(x,y){
   let [,r,f,b]=section(rows,y),t=sqrt(max(0,1-(x/r)**2)),ax=abs(x)
   const noseX=x/s.noseWidth,lipY=y-s.lipY,lips=[.75,.98,1.18][s.full]
   return b+(f-b)*.5*(1+pow(t,m?.84:.77))+
    ((4.9-1.9*age)*bell(ax-39,19)*bell(y-258,20)-4.55*bell(ax-s.spacing,17)*bell(y-s.eyeY,10)+
    (13*bell(noseX,m?10:9)*bell(y-254,25)+9*bell(noseX,10.5)*bell(y-268,8.5))*s.ridge+
    4.1*bell(abs(noseX)-10,6)*bell(y-273,5)+
    lips*(3*bell(x,20)*bell(lipY+2,3.8)+2.9*bell(x,18)*bell(lipY-5,4))-
    2.4*bell(x,21)*bell(lipY-15,5)+(m?2.14:1.14)*bell(ax-s.spacing,27)*bell(y-211,11))*smooth(.1,.66,t)
 }
 // Ease the mandible where cheek turns into the lower jaw.
 for(let k=0;k<2;k++){
  let ww=rows.map(a=>a[1])
  for(let j=15;j<rows.length-1;j++){
   const step=(rows[j][0]-rows[j-1][0])/(rows[j+1][0]-rows[j-1][0])
   rows[j][1]=mix(ww[j],mix(ww[j-1],ww[j+1],step),.66)
  }
 }
 const albedo=faceInk(s,lod)
 let fm=mat(0xffffff,1,0,{map:albedo,emissiveMap:albedo,emissive:0xffffff,emissiveIntensity:.335})
 fm.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=0.68;')}
 const subset=hi?rows:mid?sample(rows,2):[0,4,7,11,14,17,21,25,28,31].map(i=>rows[i])
 const face=loft(p,fm,subset,L(64,28,12),(q,a,i,y,x)=>{
   q[1]-=(s.height-1)*max(0,y-225)
   if(cos(a)>0)q[2]=surf(x,y)+z0
   if(cap&&y<218){let k=1-.27*smooth(187,136,y)-.085*smooth(218,189,y);q[2]*=k;q[0]*=k}
   q[3]=(96+(cos(a)>0?x:Math.sign(x)*91))/192
   q[4]=1-(y-114)/240
 },0,y0,z0)
 face.name='Complexion';face.receiveShadow=false
 if(hi){
  const edge=darkOutline(face,1.08,0x744938).material
  edge.vertexShader=edge.vertexShader.replace('*w;', '*w*(1.-smoothstep(55.,69.,abs(position.x))*smoothstep(4.,24.,position.y));')
 }
 const other=group(null,'Hair, ear and frame parts')
 fitHair(other,s,lod)
 fitEars(other,s,lod)
 if(s.glasses)fitFrames(other,s,lod,surf)
 // Geometry is fixed to one skull and moves as a single rigid part.
 let list=[];other.traverse(o=>{if(o.isMesh)list.push(o)})
 let joined=collect(other,list,false)
 const trims=add(p,joined,mat(0xffffff,.64,0,{side:T.DoubleSide,vertexColors:true}),'Hair · ears · eyewear')
 trims.receiveShadow=false
 for(let o of list){o.geometry.dispose();o.material.dispose()}
 p.userData.portrait=s.code;p.userData.faceTraits=s
 return p
}
function staffHead(id,lod,img,override){
 const s=override||STAFF_FACES[id]
 if(!s)throw Error('Unknown role '+id)
 return portraitHead(s,lod)
}

