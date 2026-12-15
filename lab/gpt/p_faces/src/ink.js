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

