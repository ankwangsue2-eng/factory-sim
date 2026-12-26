(function(){
"use strict";
// AN'S · 사람 6차 / coordinates in metres. Local +Z points forward.
// Ankle trajectory, shoulder and elbow angles, spine. One row per pose.
const PI=Math.PI,TAU=PI*2,clamp=(x,l=0,h=1)=>x<l?l:x>h?h:x,lerp=(a,b,t)=>a+(b-a)*t
const arc=x=>Math.atan2(Math.sin(x),Math.cos(x))
const POSE={IDLE:10,SIT:11,GIVE:12,CARD:13,TRAY:14,TALK:15,SIP:16,PREP:17,EAT:18,BROWSE:19,TAKE:20,BAG:21,INSPECT:22}
const STEPS=[ // forward / stride, lift in m, shoe pitch, hip height change, shoulder angle
 [.25,0,.155,-.019,-.40],[.15,0,0,-.004,-.313],[.05,0,0,.011,-.114],
 [-.05,0,0,.011,.112],[-.15,0,-.035,-.004,.31],[-.25,0,-.27,-.019,.40],
 [-.272,.048,-.43,-.004,.332],[-.134,.068,-.26,.011,.138],
 [.082,.057,-.04,.011,-.124],[.218,.034,.126,-.004,-.315]
]
const poses=STEPS.map(([z,h,r,y,a])=>[[z,h,r,y],[-a*.68,.187+Math.max(-a,0)*.345,.090,0],[a*.68,.187+Math.max(a,0)*.345,.090,0],[.033,a*.147,0,0]])
// Pre-sample periodic cubic tangents for the swing, spine and arms.
// Grounded coordinates are solved separately. Height is bounded at adjacent keys.
const STEPTABLE=(()=>{
 const v=new Float32Array(121*16)
 for(let k=0;k<=120;k++){
   const f=k/12,b=Math.floor(f),t=f-b
   for(let j=0;j<4;j++)for(let n=0;n<4;n++){
    const p=poses[(b+9)%10][j][n],q=poses[b%10][j][n],r=poses[(b+1)%10][j][n],s=poses[(b+2)%10][j][n]
    let x=q+.5*t*((r-p)+t*((2*p-5*q+4*r-s)+t*(3*(q-r)+s-p)))
    if(!j&&n===1)x=clamp(x,Math.min(q,r),Math.max(q,r))
    v[16*k+j*4+n]=x
   }
 }
 return v
})()
function sampleStep(f,ch,k){
 const x=(f-Math.floor(f))*120,i=Math.floor(x),b=i*16+ch*4+k
 return lerp(STEPTABLE[b],STEPTABLE[b+16],x-i)
}
function ease4(u){u=clamp(u);return u*u*(3-2*u)}
function ramp4(p){p=clamp(p);return p<.16?p*p/.2688:p>.84?1-(1-p)*(1-p)/.2688:(p-.08)/.84}
function stance(L,R,pitch=0,yaw=0,seat=0,nod=0){
 poses.push([[0,0,0,0],L,R,[pitch,yaw,seat,nod]])
}
const relaxed=[-.065,.16,.133,0],tray=[.21,1.26,.073,0],give=[.81,.71,.018,0]
stance(relaxed,relaxed)
stance([.22,1.1,.11,0],[.26,1.07,.11,0],.069,0,1,.1)
stance(tray,give,.122,-.04,0,.09)
stance(relaxed,[.635,1.04,.04,0],.087,-.045,0,.105)
stance(tray,tray,.025,0,0,.058)
stance([-.055,.23,.103,0],[.29,1.35,.21,.6],.01,-.086,0,.022)
stance([.22,1.22,.08,0],[.605,1.94,.01,0],.022,0,1,-.047)
stance([.28,1.25,.063,0],[.44,1.14,.105,.28],.143,.07,0,.27)
stance([.13,1.27,.084,0],[.5,1.85,.102,.23],.15,-.064,1,.22)
stance([.107,.4,.11,0],relaxed,.015,.22,0,-.075)
stance(give,tray,.124,.036,0,.106)
stance(relaxed,[.12,.17,.205,0],.015)
stance(relaxed,[.56,1.59,.22,.12],.11,0,0,.145)
const poseFloats=new Float32Array(poses.flat(2))
// Numeric wardrobe. Albedo values are stored as display RGB.
const clothes=[
 0x427264,0xb3684c,0x283d54,0xd4a265,0x62819a,0x8d4742,0xf4e9d2,0x79788d,
 0xd1bdb1,0x465e54,0x333944,0x9c785b,0x816174,0xa2b49a,0x355169,0x663d32,
 0x33404c,0x4c5664,0x294258,0x303233,0xb8a58e,0x657082,0x5e544c,0x443a41,
 0x97ad92,0xe2c8a2,0x263a47,0x7c4743,0xecd8b8,0x264943,0xf4eada,0x563f34,
 0xf0bea0,0xe1ab88,0xc78a66,0xf4c5a6,0xd09270,0x9e684b,0xf1b48e,0xb77b5a,
 0x2c201e,0x45302a,0x211e22,0x332323,0x694437,0x362d2a,0x463531,0x292529]
function dress(a,role,shop,rng){
 const uni=role!=='guest',sid=shop==='C'?0:shop==='B'?1:2
 a.look=[uni?[24,30,28][sid]:~~(rng()*16),uni?[23,19,16][sid]:16+~~(rng()*8),
   uni?.665:.335+~~(rng()*3)*.32,uni?.97:(rng()<.17?.48:.95),
   +(!uni&&rng()<.31),uni?[25,26,29][sid]:0,uni?sid+1:0,uni?(rng()<.52?2:0):~~(rng()*5),
   32+~~(rng()*8),40+~~(rng()*8),uni?0:+(rng()<.56)]
 a.stature=.89+rng()*.22;a.build=.875+rng()*.25
 a.stride=.906*(.89+.22*rng());a.swing=.87+.26*rng();a.speed=1.124*(.88+.24*rng())
 a.phase=rng();a.seed=TAU*rng()
 // Same random stream and travel speed as edition 03. Couple cadence to stature and pace.
 const variation=(a.stride/.906-1)/.11
 a.stride=1.248*Math.pow(a.speed/1.124,.46)*Math.pow(a.stature,-.42)*(1+.033*variation)
 a.lift=.94+.12*Math.cos(a.seed*4.1)
 a.sway=1+.19*Math.sin(a.seed*2.3)
 a.bob=1+.145*Math.sin(a.seed*3.7)
 a.lean=.009+.016*Math.sin(a.seed*6.3)
 a.elbow=.045*Math.sin(a.seed*1.79)
 a.span=.084*a.build*(1+.095*Math.cos(a.seed*3.8))
 a.asym=.063*Math.cos(a.seed*4.6)
}
function rawBody(T){
 const xyz=[],nor=[],part=[],idx=[],groups=[]
 const point=(x,y,z,nx,ny,nz,id,s,t,d=0)=>{xyz.push(x,y,z);nor.push(nx,ny,nz);part.push(id,s,t,d);return xyz.length/3-1}
 let fine=false
 // Cross sections have height, transverse radius, depth, forward offset and side offset.
 function tube(id,s,n,rows){
  const length=[1,1,1,1,.432,.413,.293,.256,1,.137,1,1,1,1,1,1,1,.137][id]||1
  const base=xyz.length/3
  for(let j=0;j<rows.length;j++){
   const [y,rx,rz,z=0,x=0]=rows[j],before=rows[Math.max(j-1,0)],after=rows[Math.min(rows.length-1,j+1)]
   const dy=after[0]-before[0],ny=clamp((before[1]-after[1])/(dy||.001),-2.5,2.5)
   for(let k=0;k<n;k++){
    let a=TAU*(k+(n===4?.5:0))/n,l=Math.sin(a),f=Math.cos(a)
    let u=l,h=ny,w=f
    if(fine){
      if(id===8){
        l*=1.+.124*f-.138*Math.cos(4*a+.75)*Math.max(0.,1.-Math.abs(f)*2.)
        f=Math.sign(f)*Math.pow(Math.abs(f),.78)
      }
      const sc=Math.max(.0002,Math.sqrt(rx*rz)),d=length*dy
      u=l*sc/rx;w=f*sc/rz
      h=-(u*((after[1]-before[1])*l+((after[4]||0)-(before[4]||0)))+w*((after[2]-before[2])*f+((after[3]||0)-(before[3]||0))))/(d||.001)
      h=clamp(h,-5,5)
      if(id===1&&f>.75){
        if(j===5)h+=.07
        if(j===6)h-=.08
      }
      
      const len=Math.hypot(h,u,w)||1;h/=len;u/=len;w/=len
    }
    if((id===4||id===6||id===7)&&j===rows.length-1||(id===5||id===7||id===9)&&j===0)h=0
    if(id===13){
      if(n===8){
        l=[.89,1,1,.89,-.89,-1,-1,-.89][k]
        f=[1,.858,-.858,-1,-1,-.858,.858,1][k]
      }
      u=l*.64;h=j===0?-.8:j===1?.29:1;w=f*.64
    }
    // Taper the outer shoulder at the clavicle. Centre the pelvis behind the belt.
    let yy=y,zz=z+rz*f
    if(id===0&&y>.395){yy-=.032*Math.pow(Math.abs(l),1.6)*clamp((.485-y)/.055);zz-=.005*Math.max(f,0)*Math.abs(l)}
    if(id===0&&y<.08)zz-=.008*Math.max(0,-f)
    point(x+rx*l,yy,zz,u,h,w,id,s,j/(rows.length-1))
    if(j>0){
     let b=base+(j-1)*n+k,c=base+(j-1)*n+(k+1)%n
     // The limb frame has a downward Y axis. Orient those triangles outward.
     if((id>=4&&id<=7)||id===9||id===17)idx.push(c,b,b+n,c+n,c,b+n)
     else idx.push(b,c,b+n,c,c+n,b+n)
    }
   }
  }
  // Close surfaces visible from above and below. Openings at wrists and collar are internal.
  const capTop=id===2||(rows.length===2&&(id===13||id===14||id===22))
  const capBottom=id===0&&n>=10||id===8&&fine
  for(let k=1;k<n-1;k++){
   const end=base+(rows.length-1)*n
   if(capTop)idx.push(end,end+k,end+k+1)
   if((id===9||id===17)&&rows.length>=3)idx.push(end,end+k+1,end+k)
   if(capBottom)idx.push(base,base+k+1,base+k)
  }
 }
 function sheet(id,y,x,z){
   const v=xyz.length/3
   for(const [s,t] of [[-1,-1],[-1,1],[1,1],[1,-1]])point(s*x,y,t*z,0,1,0,id,0,0)
   idx.push(v,v+1,v+2,v,v+2,v+3)
   if(id===15)idx.push(v,v+2,v+1,v,v+3,v+2)
 }
 // 0 torso, 1 face, 2 hair, 3 neck, 4/5 shin+thigh, 6/7 sleeve+forearm, 8 shoe,
 // 9 mitten, 10 nose, 11 bun, 12 skirt, 13 tray, 14 cup, 15 card, 16 shadow, 17 thumb.
 let first=0
 function body(detailed){
 fine=detailed
 if(fine){
   tube(0,0,12,[[-.074,.191,.143,-.009],[-.021,.19,.142,-.01],[.038,.164,.108,-.008],[.092,.147,.102],[.187,.14,.097],[.282,.156,.111,.002],[.353,.171,.115,.006],[.404,.191,.108,-.006],[.451,.154,.092,-.006],[.483,.069,.063]])
   tube(3,0,8,[[.447,.078,.068],[.503,.058,.055],[.577,.055,.054,.004]])
 }else{
 tube(0,0,10,[[-.071,.192,.144],[.028,.166,.109],[.18,.138,.095],[.339,.174,.115,.006],[.416,.193,.102],[.466,.117,.072],[.48,.055,.056]])
 tube(3,0,5,[[.45,.066,.058],[.58,.054,.057]])
 }
 // Head and garment template. Ears, temple locks and collar share the same batch.
 if(fine){
   tube(1,0,16,[[.011,.012,.016,.057],[.018,.038,.045,.039],[.039,.064,.066,.023],[.076,.083,.088,.01],[.101,.089,.094,.005],[.123,.09,.094],[.151,.091,.097],[.187,.082,.089],[.217,.056,.061],[.229,.008,.01]])
   tube(2,0,16,[[.052,.086,.094,-.007],[.079,.093,.101,-.005],[.129,.1,.104,-.005],[.171,.102,.111,-.006],[.201,.094,.101,-.008],[.226,.076,.086,-.009],[.245,.045,.049,-.009],[.25,.003,.003,-.009]])
   tube(10,0,8,[[.082,.006,.006,.098],[.09,.014,.012,.102],[.098,.011,.014,.104],[.139,.005,.005,.096]])
   tube(11,0,6,[[.17,.012,.012,-.077],[.207,.048,.052,-.094],[.236,.056,.056,-.099],[.263,.04,.044,-.094],[.271,.003,.003,-.086]])
   for(let s of [-1,1]){
     tube(18,s,6,[[.07,.004,.005,.001,s*.086],[.091,.015,.015,.002,s*.087],[.114,.015,.019,0,s*.088],[.129,.005,.007,-.004,s*.089]])
     tube(19,s,4,[[.094,.003,.004,.031,s*.08],[.129,.011,.018,.034,s*.083],[.165,.016,.025,.032,s*.078],[.205,.002,.003,.02,s*.076]])
   }
   tube(12,0,10,[[-.31,.203,.147,.016],[-.301,.208,.151,.016],[-.152,.193,.14],[-.048,.175,.125,-.005],[.044,.154,.113,-.003]])
   tube(20,0,8,[[.456,.092,.079],[.461,.093,.078],[.474,.076,.068],[.477,.069,.062]])
 }else{
 tube(1,0,10,[[.006,.009,.023,.058],[.031,.067,.072,.023],[.105,.096,.1,.004],[.178,.093,.094],[.222,.01,.01]])
 tube(2,0,10,[[.082,.097,.104,-.005],[.164,.108,.117,-.006],[.223,.085,.088,-.012],[.252,.004,.004,-.012]])
 tube(10,0,6,[[.085,.003,.005,.1],[.093,.016,.017,.108],[.127,.005,.005,.095]])
 tube(11,0,3,[[.18,.004,.004,-.062],[.233,.065,.061,-.078],[.267,.05,.047,-.075],[.278,.002,.003,-.075]])
 tube(12,0,8,[[-.31,.215,.153,.019],[-.18,.195,.13],[.044,.16,.123]])
 }
 for(const s of [-1,1]){
  if(fine){
   // Share the tangent and ring at each knee and elbow. Axis interpolation lives in the vertex shader.
   tube(4,s,8,[[0,.079,.093,-.003],[.23,.084,.093,-.005],[.54,.077,.082],[.84,.063,.068],[1,.061,.063]])
   tube(5,s,8,[[0,.061,.063],[.18,.063,.067,-.006,s*.001],[.41,.062,.07,-.012,-s*.002],[.81,.044,.052,-.006],[1,.043,.046,0]])
   tube(6,s,8,[[-.179,.025,.028,0,-s*.048],[-.123,.047,.053,0,-s*.026],[-.057,.061,.065,0,-s*.012],[.106,.069,.071],[.42,.061,.062],[.81,.05,.049],[1,.046,.045]])
   tube(7,s,8,[[0,.046,.045],[.205,.047,.046],[.333,.044,.043],[.68,.035,.036],[1,.028,.029]])
   tube(8,s,10,[[0,.051,.11035,.05865],[.019,.053,.111,.058],[.026,.052,.111,.058],[.051,.051,.106,.057],[.068,.048,.095,.047],[.102,.045,.055,.004],[.115,.032,.039,-.003]])
   tube(9,s,8,[[0,.028,.029],[.22,.033,.025],[.43,.032,.039,.004],[.7,.028,.038,.009],[.93,.018,.029,.014],[1,.004,.005,.017]])
   tube(17,s,6,[[.121,.012,.015,.001,-s*.018],[.29,.019,.018,.008,-s*.03],[.555,.013,.014,.027,-s*.043],[.633,.003,.004,.034,-s*.044]])
   continue
  }
  tube(4,s,5,[[0,.089,.091],[.48,.081,.078],[1,.064,.063]])
  tube(5,s,5,[[0,.064,.063],[.25,.063,.065,-.008],[.56,.055,.061,-.011],[1,.042,.046]])
  tube(6,s,5,[[-.137,.027,.024,0,-s*.03],[.02,.061,.071],[.29,.068,.07],[1,.046,.047]])
  tube(7,s,5,[[0,.046,.047],[.33,.047,.048],[1,.032,.034]])
  tube(8,s,5,[[0,.059,.122,.047],[.045,.067,.132,.043],[.1,.043,.062,-.002]])
  tube(9,s,5,[[0,.032,.034],[.44,.044,.033],[.88,.038,.028],[1,.003,.005]])
  tube(17,s,3,[[.162,.013,.019,0,-s*.022],[.63,.016,.016,.021,-s*.044]])
 }
 const lower=xyz.length/3
 tube(13,0,8,[[-.011,.199,.129],[.006,.215,.144],[.009,.001,.001]])
 const baseplate=point(0,-.011,0,0,-1,0,13,0,0)
 for(let i=0;i<8;i++)idx.push(baseplate,lower+(i+1)%8,lower+i)
 if(fine){
   tube(14,0,10,[[0,.03,.03],[.089,.038,.038],[.093,.04,.04],[.094,.001,.001]])
   tube(22,0,6,[[0,.058,.058],[.039,.086,.086],[.042,.08,.08],[.044,.001,.001]])
 }else{
   tube(14,0,5,[[0,.03,.03],[.092,.039,.039],[.093,.002,.002]])
   tube(22,0,4,[[0,.061,.061],[.043,.088,.088]])
 }
 // Spoon bowl at the end of the existing card quad. The handle becomes a
 // fine strip, with the same joint palette as a card in the hand.
 const tip=xyz.length/3
 for(const t of [[-.014,-.011],[.014,-.011],[-.012,.019],[.012,.019]])
    point(t[0],0,t[1],0,1,0,23,0,0)
 idx.push(tip,tip+2,tip+1,tip+1,tip+2,tip+3,tip+1,tip+2,tip,tip+3,tip+2,tip+1)
 // Shopping tote, two cloth loop handles. Bend into the palm in the exchange pose.
 for(const s of [-1,1]){
   let previous=-1
   for(const [x,y]of [[-.075,-.095],[-.065,-.021],[-.049,0],[.049,0],[.065,-.021],[.075,-.095]]){
     const i=xyz.length/3
     for(const edge of [-1,1])point(x+Math.sign(x)*.004*edge,y+.004*edge,s*(.034-.19*y+.0025*edge),0,.32,s,21,s,0)
     if(previous>=0)idx.push(previous,i,previous+1,i,i+1,previous+1,previous,previous+1,i,i,previous+1,i+1)
     previous=i
   }
 }
 sheet(15,0,.027,.043);sheet(16,.009,.37,.242)
 groups.push([first,idx.length-first]);first=idx.length
 }
 body(true);body(false)
 // Far tier: opaque tapered volumes, including side-on and seated legs.
 fine=false
 tube(0,0,6,[[-.068,.176,.131],[.198,.15,.103],[.411,.201,.12],[.475,.068,.057]])
 tube(3,0,4,[[.44,.071,.065],[.574,.068,.065]])
 tube(1,0,5,[[.004,.057,.076,.021],[.121,.107,.113],[.216,.067,.077]])
 tube(2,0,5,[[.078,.11,.122],[.205,.097,.104],[.246,.01,.01]])
 tube(12,0,4,[[-.301,.232,.158],[.042,.184,.127]])
 for(const s of [-1,1]){
   tube(4,s,4,[[0,.103,.106],[1,.076,.076]])
   tube(5,s,4,[[0,.076,.076],[1,.056,.057]])
   tube(6,s,3,[[-.085,.091,.096],[1,.064,.065]])
   tube(7,s,3,[[0,.064,.065],[1,.043,.043]])
   tube(9,s,3,[[0,.045,.045],[1,.024,.029]])
   tube(8,s,4,[[.0,.074,.143,.053],[.097,.065,.109,.039]])
 }
 tube(13,0,4,[[-.01,.22,.155],[.014,.22,.155]])
 tube(14,0,3,[[0,.041,.041],[.095,.035,.035]])
 sheet(16,.008,.326,.205);groups.push([first,idx.length-first])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
 g.setAttribute('part',new T.Float32BufferAttribute(part,4));g.setIndex(idx)
 groups.forEach(([a,b],i)=>g.addGroup(a,b,i));return g
}
// Procedural decoration for all outfits, built once. Every colour comes from the numeric wardrobe.
// 16 small cells, one sampler. No readback, external assets or per-character canvases.
function surfaceMarks(T){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024
 const g=canvas.getContext('2d'),cell=(i,paint)=>{
   g.save();g.translate(i%4*256,(i>>2)*256);g.beginPath();g.rect(3,3,250,250);g.clip()
   g.lineJoin=g.lineCap='round';paint();g.restore()
 }
 const path=(c,d,w)=>{
   let p=new Path2D(d)
   if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
   else{g.fillStyle=c;g.fill(p)}
 }
 const oval=(c,x,y,w,h)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()}
 const pool=(x,y,r,rgb,t)=>{
   let p=g.createRadialGradient(x,y,0,x,y,r)
   p.addColorStop(0,'rgba('+rgb+','+t+')');p.addColorStop(1,'rgba('+rgb+',0)')
   oval(p,x,y,r,r)
 }
 // Face shading on the actual curved cheeks. The eyelid has three states and no separate eyeball.
 for(let i=1;i<=3;i++)cell(i,()=>{
    for(let sign of [-1,1]){
      g.save();g.translate(128,0);g.scale(sign,1)
      pool(60,153,36,'205,76,48',.225)
      pool(41,122,24,'96,48,35',.23)
      g.restore()
    }
    pool(128,164,11,'132,60,44',.21)
 })
 const dye=n=>'#'+clothes[n].toString(16).padStart(6,'0')
 function shirt(i){
   let uniform=i>=5&&i<=7,colour=uniform?dye([25,26,29][i-5]):null
   path('#2c201d27','M26 36 Q68 65 48 147 M232 48 Q184 63 205 141',4)
   if(i===14){
    for(let j=6;j<256;j+=27){
     path('#f6eddc35','M'+j+' 4 v244 M3 '+j+' h250',5)
     path('#40271d33','M'+(j+7)+' 4 v244 M3 '+(j+7)+' h250',2)
    }
   }
   if(i===15)for(let j=59;j<201;j+=14)path('#faf5dd52','M8 '+j+' h240',4)
   path('#0000002c','M128 55 V192',2.6)
   path('#fcf7ea48','M130 55 V192',1.4)
   for(let j=56;j<190;j+=32)oval('#f8eddabc',132,j,2.45,2.45)


   if(uniform){
     path('#fff5dc59','M64 84H191 M97 142H157V165H97Z',1.3)
     oval('#b98748',81,82,2.3,2.3);oval('#b98748',175,82,2.3,2.3)
   }else{
     path('#14091230','M20 192Q139 198 240 192',6)
     path('#fff5db4a','M148 82H183V112L164 119L148 112Z',1.8)
   }
 }
 for(let k of [4,5,6,7,14,15])cell(k,()=>shirt(k))
 cell(8,()=>{
   path('#100f1563','M50 138H206L189 78H67Z')
   for(let i=0;i<4;i++){
     let t=85+i*15;path('#dbccb88c','M80 '+t+' l96 6 M80 '+(t+7)+' l96 -8',4)
   }
   path('#180f1640','M20 56Q100 80 230 56',2)
 })
 cell(9,()=>{
   for(let j=0;j<124;j++){
     let x=j*2.24
     path(j%3?'#0b06122a':'#ffa6791e','M'+x+' 2 q-24 54 -13 92 t10 161',j%5?1.1:3)
   }
 })
 cell(10,()=>{
   path('#64422a7e','M16 28H240 M15 222H240 M31 23V223 M223 23V223',2)
   path('#57352cbe','M107 145 L128 89 L149 145 M112 128 H144 M96 153H160',5)
 })
 cell(11,()=>{
   oval('#d29b62',128,128,100,100);oval('#a95729',128,128,96,96)
   oval('#fcde96',151,121,50,45);oval('#f1a639',161,113,29,28)
   for(let k=0;k<13;k++){
     let a=k*1.65;oval(k%2?'#779144':'#436239',90+36*Math.sin(a),122+61*Math.cos(a),8,7)
   }
 })
 cell(12,()=>{
   oval('#f7f4d9',128,128,122,122);oval('#6c321c',128,128,101,101)
   path('#ecd9af','M55 96 Q103 44 155 66',5)
 })
 cell(13,()=>{
   path('#1c3531','M36 5V250',38);path('#e1c67b','M116 48H173V84H116Z')
 })
 const tx=new T.CanvasTexture(canvas)
 tx.flipY=false;tx.magFilter=T.LinearFilter;tx.minFilter=T.LinearMipmapLinearFilter
 return tx
}

// World-space points of interest. The tables and people are never navigation nodes.
// The renderer owns every field in this module. It does not draw from the simulation RNG.
function sense6(a,n,salt=0){
 let h=Math.imul(a.id+197*salt,0x51e39)+Math.imul(n|0,0x45d9f3b)
 h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b)
 return ((h^(h>>>16))>>>0)/4294967296
}
function register6(f){
 const targets=[],grid=new Map(),shops=new Map()
 const kinds=new Set(['stock','counter','pop','cabinet','display','island','show','bag','art','info','pos','kiosk','service'])
 for(const [type,x,z,w,d,angle,h,shop] of f.src.items){
   if(!kinds.has(type))continue
   const y=clamp(h*.83,.81,1.49)
   const q={type,x,z,w,d,angle,y,shop,index:targets.length}
   targets.push(q)
   const k=f.nav.bin(x,z)
   if(!grid.has(k))grid.set(k,[])
   grid.get(k).push(q)
   if(shop){if(!shops.has(shop))shops.set(shop,[]);shops.get(shop).push(q)}
 }
 for(const slot of f.visits){
   const [x,z,az]=slot.q
   let best=Infinity
   for(const p of targets){
     const dx=p.x-x,dz=p.z-z,front=dx*Math.sin(az)+dz*Math.cos(az)
     if(front<=0)continue
     const cross=dx*Math.cos(az)-dz*Math.sin(az),score=front*front+cross*cross*4
     if(score<best){best=score;slot.show6=p}
   }
 }
 f.sights6={targets,shops,grid}
}
// Look ahead along the already computed flow field. No path is popped, reserved or recomputed.
function bend6(a){
 const goal=a.goal,n=a.f?.nav,f=a.field
 if(!n||!goal||!f)return 0
 let face=a.ra,x=a.x,z=a.y
 const dest=Math.hypot(goal[0]-x,goal[1]-z)
 if(dest<.93){
   const target=goal[2]
   return Number.isFinite(target)?arc(target-face)*ease4((1.02-dest)/.42):0
 }
 if(a.via?.length>1){
   const k=a.via[Math.max(0,a.via.length-4)]
   return arc(Math.atan2(n.X[k]-x,n.Y[k]-z)-face)
 }
 let u=n.ids[n.grid(x,z)],sx=x,sz=z,ax=x,az=z
 if(!(u>=0))return 0
 const {deg,X,Y,links,cost}=n
 for(let step=0;step<5&&f[u]>0;step++){
   let best=1e10,v=-1
   for(let j=8*u;j<8*u+deg[u];j++){
     const k=links[j]
     if(f[k]>=f[u])continue
     const s=f[k]+cost[k]+.035*Math.hypot(X[k]-goal[0],Y[k]-goal[1])+.2*dsq(sx-X[k],sz-Y[k])
     if(s<best){best=s;v=k}
   }
   if(v<0)break
   u=v;x=X[v];z=Y[v]
   if(step===1){ax=x;az=z}
 }
 const full=arc(Math.atan2(x-sx,z-sz)-face)
 if(Math.hypot(x-ax,z-az)<.32)return full
 const tan=arc(Math.atan2(x-ax,z-az)-face)
 return Math.abs(tan)<2.6?full*.42+tan*.58:full
}
// Visit the nearest relevant bins only. Never seek a face behind the observer or across a wall.
function encounter6(a,t,g){
 const n=a.f.nav,sx=a.x,sz=a.y,s=Math.sin(a.ra),c=Math.cos(a.ra),k=n.bin(sx,sz)
 let best=1e5,target=null
 for(let j=k-270;j<=k+270;j+=90)for(let i=j-3;i<=j+3;i++){
   const list=n.bins[i];if(!list)continue
   for(let b of list){
    if(b===a||!b.goal)continue
    let x=b.x-sx,z=b.y-sz,d=x*x+z*z
    if(d>10.24||d<.28)continue
    const along=x*s+z*c,lat=x*c-z*s
    if(along<.32||Math.abs(lat)>1.28||Math.abs(lat)>along*1.47)continue
    const dx=(b.x-b.px)*8,dz=(b.y-b.py)*8
    if(dx*s+dz*c>-.44)continue
    const ahead=along/(a.speed-dx*s-dz*c)
    if(Math.abs(lat+(dx*c-dz*s)*ahead)>1.4)continue
    if(g.peer!==b&&sense6(a,b.id,421)>.38)continue
    const v=d+(g.peer===b?-.9:0)
    if(v<best&&n.line(sx,sz,b.x,b.y,.025)){best=v;target=b}
   }
 }
 return target
}
function display6(a){
 const f=a.f,s=f.sights6,k=f.nav.bin(a.x,a.y),si=Math.sin(a.ra),co=Math.cos(a.ra)
 let best=8,obj=null
 for(let j=k-270;j<=k+270;j+=90)for(let i=j-3;i<=j+3;i++){
   const arr=s.grid.get(i);if(!arr)continue
   for(const p of arr){
     const x=p.x-a.x,z=p.z-a.y,l=x*si+z*co,r=x*co-z*si
     if(l<.18||Math.abs(r)>1.65*l)continue
     const q=l*l+r*r*1.48
     if(q<best&&f.nav.line(a.x,a.y,a.x+x*.55,a.y+z*.55,.015)){best=q;obj=p}
   }
 }
 return obj
}
function glance6(a,t,dt){
 const f=a.f,c=a.motion4||a
 const g=c.attention||(c.attention={next:-1,until:-1,peer:null,desired:0,aim:0,pitch:0,shoulder:0,look:0,kind:'path',target:0})
 if(!f?.sights6)return g
 const k=a.state,walking=!!a.goal&&a.walk>.21,fade=clamp(t-a.since)
 if(g.next<=t||g.act!==k||g.next>t+.25){
   g.act=k;g.next=t+.12
   if(g.side==null||t>g.until){
     const num=(g.index||0)+1;g.index=num
     g.until=t+.56+1.68*sense6(a,num,13)
     g.side=2*sense6(a,num,14)-1;g.choice=sense6(a,num,15);g.shelf=null
   }
   g.turn=walking?bend6(a):0
   g.peer=walking&&Math.abs(g.turn)<.85?encounter6(a,t,g):null
   if(!g.shelf&&g.choice<.35&&(!walking||Math.abs(g.turn)<.25)&&!g.peer)g.shelf=display6(a)
 }
 let kind='path',d=(g.side||0)*.073,e=.035,bias=0,mark=0
 const aim=(x,z,h,label,id)=>{
   const l=x-a.rx,m=z-a.ry
   if(l*l+m*m<.002)return
   d=clamp(arc(Math.atan2(l,m)-a.ra),-.69,.69)
   e=clamp(Math.atan2((a.sit4>.65?.52+.66*a.stature:1.56*a.stature)-h,Math.hypot(l,m))*.62,-.15,.43)
   kind=label;mark=id||0
 }
 const person=(b,label)=>{if(b)aim(b.x,b.y,(b.state==='eat'||b.state==='consult'?.52:.922*b.stature)+.635*b.stature,label,b.id)}
 const wares=o=>{if(o)aim(o.x,o.z,o.y,'display',o.index+1)}
 if(a.target){
   kind='exchange';let other=a.s?.cash||a.station?.order
   if(k.includes('pickup'))other=a.s?.cook||a.station?.pass
   if(a.handover<.22||a.handover>.83)person(other,'customer')
   else aim(a.target[0],a.target[1],a.target[2],'object')
   d+=a.pose===20?-.074:.074
 }else if(k==='chat'){
   let other=a.pair?.list.find(b=>b!==a)
   if(a.speech6?.away){kind='aside';d=(g.side<0?-1:1)*(.31+.13*g.choice);e=.13}
   else{person(other,'partner');d+=g.side*.052}
 }else if(k==='look'||k==='browse'&&a.goal&&dsq(a.goal[0]-a.rx,a.goal[1]-a.ry)<.39){
   wares(a.slot?.show6);d+=g.side*.20
   if(a.pose===22){d=.12;e=.42;kind='product'}
 }else if(k==='eat'){
   if(a.service6&&t<a.service6.end){person(a.service6.who,'server');bias=.13*Math.sign(d)}
   else if(a.mouth6?.rest&&g.choice<.54){kind='room';d=g.side*.51;e=.028}
   else{kind='dish';e=.34-.21*(a.mouth6?.lift||0);d=.105+g.side*.09}
 }else if(k==='consult'||k==='at_consult'){
   person(k==='consult'?a.slot?.agent:a.station?.owner,'consult');d+=g.side*.095
 }else if(k==='order'||k.startsWith('at_')||k==='help'){
   person(a.s?.cash||a.station?.order,'customer')
   d+=g.side*.115;e+=g.choice<.25?.19:0
 }else if(k==='line'||k==='ready'){
   const list=a.s?.fifo||a.station?.fifo,pos=list?.indexOf(a)
   if(g.choice<.24&&g.shelf)wares(g.shelf)
   else{person(pos>0?list[pos-1]:a.s?.cash||list?.[0],'queue');d+=g.side*.143}
 }else if(walking){
   if(g.peer&&g.peer.f===f){
     person(g.peer,'passer')
     d=clamp(d*1.12,-.41,.41);e+=.015
   }else if(Math.abs(g.turn)>.225){
     d=clamp(g.turn*.97,-.435,.435);kind='bend';e=.022
   }else if(g.shelf&&g.choice<.18){wares(g.shelf);d*=.56}
   else d+=clamp(g.turn,-.09,.09)
 }else if(g.shelf)wares(g.shelf)
 else{kind='idle';d=g.side*.255;e=.046+.12*g.choice}
 // Approaching the final point, first check the clear path to the feet,
 // then look up at the counter, merchandise or chair as the last step begins.
 // This uses travel time, so a slow guest does not stare sideways for two steps.
 if(a.goal&&Number.isFinite(a.goal[2])){
   const x=a.goal[0]-a.rx,z=a.goal[1]-a.ry,l=Math.sqrt(x*x+z*z),eta=l/a.speed
   const facing=arc(a.goal[2]-a.ra)
   if(eta<1.74&&Math.abs(facing)>.42&&(l<.34||Math.abs(arc(Math.atan2(x,z)-a.ra))<.47)){
     const near=ease4((.87-eta)/.26),clear=ease4((1.74-eta)/.46)
     let turn=clamp(facing,-.43,.43)
     if(near>.2&&k==='browse'&&a.slot?.show6){
       const o=a.slot.show6
       const shelf=arc(Math.atan2(o.x-a.rx,o.z-a.ry)-a.ra)
       if(shelf*facing>0)turn=clamp(.72*facing+.28*shelf,-.43,.43)
       mark=o.index+1;kind='display'
     }else kind=near>.1?'bend':'path'
     d=lerp(d,turn*near,clear)
     e=lerp(e,.108-.07*near,clear*.75)
   }
 }
 const filter=(q,r,w,v)=>q+clamp((r-q)*(1-Math.exp(-dt*w)),-v*dt,v*dt)
 g.kind=kind;g.target=mark;g.desired=d
 g.aim=filter(g.aim,clamp(d,-.56,.56),12.4,2.55)
 g.pitch=filter(g.pitch,e,8.25,1.2)
 g.shoulder=filter(g.shoulder,bias+clamp(d,-.47,.47)*(walking?(kind==='bend'?.045:.19):.29),5.4,.75)
 return g
}

// A common clock is essential. Scene cuts, repeated frames and delayed cameras
// must find the same answer as a camera that watched the entire transaction.
function beat6(a,t){
 const k=a.state,life=a.due-t,age=Math.max(0,t-a.since),key=Math.round(a.since*8)
 let mode=a.pose
 if(k!=='chat')a.speech6=null
 if(k!=='eat')a.mouth6=null
 if(k!=='look')a.look6=null
 if(k==='eat'){
    let e=a.mouth6
    if(!e||e.key!==key){
      const ahead=a.since<0?1.5*sense6(a,key,71):0
      a.mouth6=e={key,index:0,start:1.65+1.9*sense6(a,key,63)-ahead,factor:.9+.22*sense6(a,0,69)}
    }
    if(e.next==null||age>e.next){
      do{
        if(e.next!=null){e.start=e.next;e.index++}
        const j=e.index+key
        const rest=(e.index%3===Math.floor(3*sense6(a,key,72)))
        const interval=rest?8.7+3.25*sense6(a,j,65):3.57+1.96*sense6(a,j,66)
        e.next=e.start+interval*e.factor
        e.duration=2.26+.60*sense6(a,j,68)
        e.sip=(e.index+Math.floor(sense6(a,key,70)*4))%4===3
      }while(age>e.next)
    }
    const u=clamp((age-e.start)/e.duration)
    e.lift=ease4((u-.129)/.291)*ease4((.925-u)/.323)*ease4((life-2.13)/.61)
    e.scoop=ease4(u/.094)*ease4((.273-u)/.137)
    e.rest=u>=.988||u<.045
    a.gesture=u
    return e.sip?16:18
 }
 if(k==='chat'){
    let list=a.pair?.list||[a],primary=list[0]||a,side=list[1]===a?1:0
    let e=a.speech6
    if(!e||e.key!==key)a.speech6=e={key,start:.09,index:0,talker:+(sense6(primary,key,88)<.5)}
    if(e.next==null||age>e.next){
      do{
        if(e.next!=null){e.start=e.next;e.index++;e.talker^=1}
        const j=key+e.index
        const long=sense6(primary,j,91)
        e.length=1.26+2.53*long*long
        e.gap=.205+.461*sense6(primary,j,87)
        e.next=e.start+e.length+e.gap
        e.offset=.06+.24*sense6(a,j,93)
        e.gain=.077+.091*sense6(a,j,95)
      }while(age>e.next)
    }
    const u=clamp((age-e.start)/e.length),answer=e.talker===side
    const bye=life<.73,turn=answer&&age>=e.start&&u<1&&!bye
    e.away=!bye&&((answer&&u>.25+e.offset&&u<.61+e.offset)||(!answer&&u>.44-e.offset&&u<.71-e.offset))
    e.nod=bye?.139*Math.sin(PI*ease4(life/.73)):!answer?e.gain*ease4((u-.7)/.22)*ease4((e.next-age)/.34):.03*Math.sin(TAU*u)
    e.bye=bye?ease4(life/.19)*ease4((.73-life)/.19):0
    e.lift=turn?ease4(u/.22)*ease4((1-u)/.32):0
    e.intensity=.5+.5*Math.sin((1.35+.35*e.gain)*TAU*u+.3)
    a.gesture=u
    return turn||e.bye>.2&&side===0?15:10
 }
 if(k==='look'){
   let o=a.look6
   if(!o||o.key!==key){
      const span=a.due-a.since
      let start=Math.min(span*.4,.68+.84*sense6(a,key,111))
      a.look6=o={key,start,end:Math.min(span-.32,start+1.5+1.47*sense6(a,key,113)),take:sense6(a,key,115)>.15}
   }
   a.gesture=clamp((age-o.start)/(o.end-o.start))
   return o.take&&age>o.start&&age<o.end?22:19
 }
 if(k==='consult')return 11
 return mode
}

function floatMap(T,a,w,h){
 const tx=new T.DataTexture(a,w,h,T.RGBAFormat,T.FloatType)
 tx.magFilter=tx.minFilter=T.NearestFilter;tx.generateMipmaps=false;tx.needsUpdate=true
 return tx
}
function haircut(a){
 const style=a.look[7]
 if(a.look[6]>0)return style===2?(a.seed>4.56?5:2):a.seed<1.62?6:a.seed>4.16?1:0
 if(style===0&&a.seed>2.95)return 6
 if(style===4&&a.seed<2.9)return 5
 if(style===1&&a.seed<3.)return 7
 return style
}
// One solve per drawn guest. Local metres: +Y up, +Z forward. 24 row-major affine frames.
// 0 pelvis, 1 chest, 2 head, 3..8 legs, 9..14 arms, 15 skirt, 16 tray/tote,
// 17 drink, 18 card, 19 bowl, 20 contact, 21 neck, 22/23 shoulder sockets.
const LEGMAX=.844705
const JOINTS=24, ROW=JOINTS*12
function createRig(){
 const {sin,cos,abs,sqrt,max,min,floor}=Math
 // Reuse temporaries across people. Only the affine palette is persistent.
 let ptr=0
 const pool=Array.from({length:640},()=>[0,0,0])
 function v(x=0,y=0,z=0){let a=pool[ptr++];a[0]=x;a[1]=y;a[2]=z;return a}
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 const add=(a,b,t=1)=>v(a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t)
 const diff=(a,b)=>add(a,b,-1),mul=(a,t)=>v(a[0]*t,a[1]*t,a[2]*t)
 const mix=(a,b,t)=>v(lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t))
 const cross=(a,b)=>v(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
 const unit=a=>mul(a,1/sqrt(max(.000000001,dot(a,a))))
 function smooth(l,h,x){let t=clamp((x-l)/(h-l));return t*t*(3-2*t)}
 function rot(a,pitch,yaw){
   let s=sin(pitch),c=cos(pitch),z=s*a[1]+c*a[2],u=sin(yaw),w=cos(yaw)
   return v(w*a[0]+u*z,c*a[1]-s*a[2],w*z-u*a[0])
 }
 function ik(a,b,l,r,pole,arm){
   let dir=diff(b,a),d=sqrt(max(1e-9,dot(dir,dir))),axis=mul(dir,1/d)
   // Solve only on the reachable annulus. Alter the endpoint, never a bone.
   const reach=clamp(d,Math.abs(l-r)+.002,arm?l+r-.0009:LEGMAX)
   if(d!==reach){
     for(let n=0;n<3;n++)b[n]=a[n]+axis[n]*reach
     d=reach
   }
   let mid=(l*l-r*r+d*d)/(2*d),e=add(pole,axis,-dot(axis,pole))
   if(dot(e,e)<1e-7)e=add([0,-1,0],axis,axis[1])
   return add(add(a,axis,mid),unit(e),sqrt(max(0,l*l-mid*mid)))
 }
 const temps=[{},{}]
 const XX=[1,0,0],YY=[0,1,0],ZZ=[0,0,1]
 function chroma(a,i,id,w){let c=clothes[id];a[i]=(c>>16&255)/255;a[i+1]=(c>>8&255)/255;a[i+2]=(c&255)/255;a[i+3]=w}
 function solve(a,time,out,i,styles){
   ptr=0
   const H=a.stature,W=a.build,root=a.ra,co=cos(root),si=sin(root),data=a.look
   const t=time+a.seed,walk=a.walk,q=a.phase,mode=a.pose,blend=a.blend,phase=a.handover||0
   const variant=(a.seed*4.734)%1,mc=a.motion4
   // The previous solved pose belongs to this person, never to an instance slot.
   const prev=a.actor4,delta=prev?time-prev.t:1
   const continuing=delta>=0&&delta<=.22
   const carry=continuing?prev:{arms:[{},{}]}
   const dt=continuing?delta:1
   const gaze=glance6(a,time,dt)
   const poseNow=mc?.channels
   const blendIn=mc?.lastMix??1
   const turnBack=continuing?arc(carry.yaw-root):0
   const track=(v0,v1,rate)=>continuing?v0+clamp(v1-v0,-rate*dt,rate*dt):v1
   const range=(v0,v1,rate)=>continuing?v0+clamp(arc(v1-v0),-rate*dt,rate*dt):v1
   function write(j,o,x,y,z,scale=H){
     let k=i*ROW+j*12
     for(let m=0;m<3;m++){
       let b=m===0?x:m===1?y:z
       out[k+m]=(b[0]*co+b[2]*si)*scale
       out[k+4+m]=b[1]*scale
       out[k+8+m]=(b[2]*co-b[0]*si)*scale
     }
     out[k+3]=a.rx+(o[0]*co+o[2]*si)*H;out[k+7]=o[1]*H;out[k+11]=a.ry+(o[2]*co-o[0]*si)*H
   }
   function frame(j,o,p=0,y=0,scale=H){write(j,o,rot(XX,p,y),rot(YY,p,y),rot(ZZ,p,y),scale)}
   function segment(j,start,end,width){
     let line=diff(end,start),ax=unit(line)
     let u=abs(ax[0])>.999?ZZ:XX
     // Use a stable frame near a horizontal forearm.
     let x=unit(add(u,ax,-dot(u,ax))),z=cross(ax,x)
     write(j,start,mul(x,width),line,mul(z,width))
   }
   function follow(key,goal,rate){
     const last=carry[key]
     if(!continuing)return carry[key]=goal
     return carry[key]=last+clamp((goal-last)*(1-Math.exp(-dt*11)),-rate*dt,rate*dt)
   }
   // The carrying hand remains under the tray. Release both arms by the
   // final step, once the tray has been placed on the reserved tabletop.
   const approach=mode===14&&a.state==='toSeat'&&a.goal
   const setDown=approach?smooth(.66,.22,Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry)):0
   const gait=sampleStep
   function cmd(ch,k){
     let rest=poseNow?poseNow[4*ch+k]:lerp(poses[10][ch][k],poses[mode][ch][k],blend)
     return lerp(rest,gait(mc?.armPhase??q,ch,k)*(k===0&&ch!==3?a.swing*(1+(ch===1?1:-1)*(a.asym||0))*clamp(a.speed/1.124,.84,1.13):1),mode===14&&ch!==3?approach?(ch===1?setDown:1)*walk:0:mode===21&&ch===2?.19*walk:walk)
   }
   const breath=sin(time*(1.29+.48*variant)+a.seed),spring=sin(q*TAU)*walk
   const sit=a.sit4??cmd(3,2),lean=sin(t*(.841+.293*variant)+.17*sin(time*1.2))
   const line=['line','waitPair','rest','ready','bell','idle','view'].includes(a.state)
   const waiting=line&&a.role==='guest'&&!a.goal
   const tote=!!a.hasBag&&!a.target
   const slot=Math.floor(sense6(a,0,160)*5)
   const pose6=waiting?(tote?0:slot):-1
   const phone=pose6===1,armsFold=pose6===2
   const restSpan=17+17*sense6(a,0,161)
   const pattern=(time/restSpan+2*sense6(a,0,162))%2
   const restDir=sense6(a,0,163)>.5?1:-1
   const waitShift=smooth(0,.05,pattern)-smooth(1,1.05,pattern)-.5
   const counter=(line?waitShift*restDir:.34*lean)*(1-walk)*(1-sit)*(a.lift5?0:1)
   const watchLine=line?clamp(gaze.aim,-.37,.37):0
   a.waitPose6=pose6
   if(phone){gaze.pitch=max(gaze.pitch,.47);gaze.aim*=.35}
   const exch=!!(a.target&&[12,13,20].includes(mode))
   const tray=exch&&a.state.includes('pickup'),card=exch&&a.state.includes('pay'),bag=exch&&a.state.includes('bag')
   const serving=exch&&!tray&&!card&&!bag,received=mode===20,two=tray||mode===14
   const eat=mode===16||mode===18
   const dining=eat&&a.state==='eat'&&a.slot?.q
   const remain=dining?max(0,a.due-time):99
   const collect=dining?smooth(2.48,1.7,remain):0
   const clearing=dining?smooth(1.38,.27,remain):0
   const engaged=exch?(a.offer5??blend):0,free=a.free5||0
   const fold=a.fold5||0
   const presenting=exch?(a.turn5??blend):0
   const sip=a.mouth6?.lift||0
   const drink=mode===16?sip*sit:0,bite=mode===18?sip*sit:0
   const drive=clamp(gait(q,0,0)*4,-1,1)*walk,pelvis=-.105*drive+.057*counter
   let pitch=cmd(3,0)+(a.lean||0)*walk+.0075*breath+.016*abs(counter)
   if(eat)pitch=lerp(pitch,.121+.078*bite-.15*drink+.044*(a.mouth6?.scoop||0),sit)
   const chestDrive=sin(TAU*(q+.221))*.092
   let yaw=lerp(cmd(3,1),chestDrive,walk)-.063*counter+gaze.shoulder
   // Keep the support feet fixed. Offset the ribcage towards the partner,
   // away from the counter, or a little to one side of the plate.
   const bias6=sense6(a,0,164),sign6=bias6<.5?-1:1
   const relaxed6=sense6(a,0,1631)<.18
   if(line)yaw=(relaxed6?.016:sign6*(.128+.16*variant))+.53*gaze.shoulder-.071*counter
   if(a.state==='chat')yaw=sign6*(.155+.145*variant)+.51*gaze.shoulder+.049*(a.speech6?.lift||0)
   if(dining)yaw=((relaxed6?.012:sign6*(.102+.124*variant))+.34*gaze.shoulder)*(1-collect)
   if(a.speech6)pitch+=a.speech6.nod*.21+.048*a.speech6.lift
   const bow=4*sit*(1-sit)
   const nextPay=a.state==='order'||a.state==='at_order'
   const beforePay=nextPay?smooth(.82,.3,a.due-time):
      a.state==='queue'&&!a.f?.b&&a.s?.fifo[0]===a&&a.goal?smooth(.73,.18,Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry)):0
   const staff6=exch&&a.role!=='guest'
   if(exch){pitch=.026+(staff6?.214+.041*variant:.123)*presenting;yaw=(received?.112:-.125)*presenting}
   if(beforePay)pitch=lerp(pitch,.075,beforePay)
   const still=follow("pitch",pitch,exch?1.71:.69)
   pitch=lerp(still,.698,fold)
   yaw=follow("chest",yaw,1.07)*(1-.78*fold)
   // Stance, load transfer and swing are solved in that order. Leg lengths
   // are fixed. Breathing belongs above the hips, never in the support chain.
   const seq=a.four,u=seq?.tempo||0, power=seq?.power||0
   const hip=v(carry.shift=track(carry.shift,(counter*.055+.024*(a.sway||1)*spring)*(exch?1-blend:1),.195),0,-.091*(a.back5||0)+.053*(a.exit5||0)-.012*bow)
   const approach6=follow("forward6",staff6?.038*presenting:0,.23)
   hip[2]+=approach6
   const bank=.0052*spring*power
   const feet=temps
   function ankleAt(f,r){
     const piv=r>0?-.0517:.169
     const o=add(v(f.x,f.h,f.z),rot(v(0,-piv*sin(r),piv*(1-cos(r))),0,f.tw))
     const ankle=add(o,rot(v(0,.081,0),-r,f.tw))
     f.r=r;f.o=o;f.ankle=ankle
     f.h2=(hip[0]+f.base[0]-ankle[0])**2+(hip[2]+f.base[2]-ankle[2])**2
   }
   function leg2(deg){return .432*.432+.413*.413+2*.432*.413*cos(deg*PI/180)}
   // A C1 soft endpoint on pelvis reach requests, never on a planted shoe.
   function soften(d){
      const start=.8438,tail=LEGMAX-start
      return d<=start?d:start+tail*(1-Math.exp((start-d)/tail))
   }
   for(let m=0;m<2;m++){
     const s=m?1:-1,ph=q+(m?0:.5),f=a.foot?.[m],foot=feet[m]
     foot.base=rot(v(.086*s*W,bank*s,0),0,pelvis)
     if(f){
       const dx=f.x-a.rx,dz=f.y-a.ry
       foot.x=(dx*co-dz*si)/H;foot.z=(dx*si+dz*co)/H;foot.h=f.h;foot.tw=f.yaw
     }else{
       foot.x=.089*s*W;foot.z=lerp(lerp(-.024*s,gait(ph,0,0)*a.stride,walk),.337,sit)
       foot.h=gait(ph,0,1)*walk;foot.tw=0
     }
     ankleAt(foot,f?f.roll:gait(ph,0,2)*walk)
   }
   const loaded=seq?.leader||0
   const stanceLeg=feet[loaded],personal=.72*cos(3*a.seed+.8)
   let hipY=.925
   if(power>.00001){
     // 0 = new heel, .23 = end of double support, .70 = mid to terminal extension.
     const kneeDeg=5.35+personal+11.6*smooth(0,.27,u)-11.85*smooth(.27,.727,u)+12.05*smooth(.733,1,u)
     const length=soften(sqrt(leg2(kneeDeg)))
     const g=stanceLeg
     const height=g.ankle[1]+sqrt(max(.035,length*length-g.h2))-g.base[1]
     const endStep=Math.min(seq.length*.499/H,.32)
     // Above a normal shopping pace the front step reaches the 32 cm
     // projection cap. Let the rear heel lift a little earlier as the new
     // heel arrives. Fade in over speed, with no change to the route.
     const earlyLift=.012*smooth(1.26,1.54,a.speed)
     const touchdown=.0929+earlyLift+sqrt(max(.05,.8441*.8441-(endStep-.0355)**2))
     const landing=smooth(.753,1,u)
     hipY=lerp(hipY,lerp(Math.min(.922,height),touchdown,landing*.80),power)
   }
   hipY=lerp(hipY,(a.seatH||.451)/H+.069,sit)
   // During transfer the old foot rolls about its fixed ball. Solve the
   // ankle arc for the unloading knee, rather than dropping both hips.
   if(power>.01&&seq.ds>0&&(u<=seq.ds||u>.60)){
     const trail=feet[u>.60?loaded:1-loaded],ax=sin(trail.tw),az=cos(trail.tw)
     const dx=hip[0]+trail.base[0]-trail.x-.169*ax,dz=hip[2]+trail.base[2]-trail.z-.169*az
     const dy=hipY+trail.base[1],proj=dx*ax+dz*az
     if(proj>-.15){
      const A=.169*proj-.081*dy,B=.081*proj+.169*dy
      const k=u>.60?5.3+personal+13.15*smooth(.724,1,u):17.4+22.6*smooth(-.15,1,u/seq.ds)
      const D=leg2(k)-dx*dx-dy*dy-dz*dz-.169*.169-.081*.081
      const arcRoll=Math.acos(clamp(D/(2*sqrt(A*A+B*B)),-1,1))-Math.atan2(B,A)
      ankleAt(trail,lerp(trail.r,-clamp(arcRoll,0,1.08),power))
     }
   }
   let limit=hipY
   for(let m=0;m<2;m++){
     const foot=feet[m]
     if(a.foot&&!a.foot[m].on)continue
     const ceiling=foot.ankle[1]+sqrt(max(.01,LEGMAX*LEGMAX-foot.h2))-foot.base[1]
     if(ceiling<limit)limit=ceiling
   }
   hipY=hip[1]=carry.hip=track(carry.hip,max(hipY-.048,limit),.85/H)
   // Keep weight on the loaded leg during an abrupt reversal. If a toe
   // roll alone cannot reach, move the pelvis toward the pivot first.
   let offsetX=0,offsetZ=0
   if(a.foot && sit<.17){
     for(let m=0;m<2;m++)if(a.foot[m].on){
       const f=feet[m],p=f.base
       const u=hip[0]+p[0]-f.x,w=hip[2]+p[2]-f.z
       if(u*u+w*w<.086)continue
       // A pivot may point away from the intended travel vector. At that
       // angle the optimum ball roll can be much smaller than 54 degrees.
       const along=u*sin(f.tw)+w*cos(f.tw)-.169,height=hipY+p[1]
       const best=clamp(Math.atan2(.081*along+.169*height,.081*height-.169*along),.06,1.051)
       const sh=.169*(1-cos(best))+.081*sin(best)
       const dx=u-sin(f.tw)*sh,dz=w-cos(f.tw)*sh
       const dy=height-.169*sin(best)-.081*cos(best)
       const lateral=sqrt(dx*dx+dz*dz)
       const reach=sqrt(max(.01,(LEGMAX-.0001)*(LEGMAX-.0001)-dy*dy))-(along<-.255?.034:0)
       if(lateral>reach){
         const q=min(.165,lateral-reach)/lateral
         offsetX=-q*dx;offsetZ=-q*dz
       }
     }
   }
   hip[0]+=(carry.ox=track(carry.ox,offsetX,.88))
   hip[2]+=(carry.oz=track(carry.oz,offsetZ,.88))
   // The neck follows the support change with a damped chest rotation.
   if(continuing&&carry.prevPitch!=null&&dt>0){
      const v=(pitch-carry.prevPitch)/dt,z=carry.vPitch||0
      const next=z+clamp(v-z,-dt*17.8,dt*17.8)
      pitch=carry.prevPitch+dt*next
      carry.vPitch=next
   }else if(!continuing)carry.vPitch=0
   carry.prevPitch=pitch
   const roll=follow("roll",((a.motion4?.tilt||0)-.016*spring-.030*counter)*(1-sit),.32)
   function spine(u){
     let d=rot(u,pitch,0)
     return rot(v(d[0]*cos(roll)+d[1]*sin(roll),d[1]*cos(roll)-d[0]*sin(roll),d[2]),0,yaw)
   }
   write(0,hip,rot(v(1,bank/.086,0),0,pelvis),rot(v(-bank/.086,1,0),0,pelvis),rot(ZZ,0,pelvis));write(1,hip,spine(XX),spine(YY),spine(ZZ))
   const body=(x,y,z)=>add(hip,spine(v(x,y,z)))
   const focus=exch?presenting:mode===15?.81:mode===14?.55:sit>.5?.69:walk*.52
   const glance=clamp((gaze.desired-gaze.aim)*3,-1,1)
   const nod=(a.speech6?.nod||0)+.009*breath-.009*spring
   let headPitch=lerp(gaze.pitch-.62*pitch+nod,-.32,fold)
   let headYaw=clamp(gaze.aim-yaw+(gaze.kind==='path'?.24*(mc?.lead||0):0),-.68,.68)
   headPitch=carry.hp=track(carry.hp,headPitch,1.13)
   headYaw=carry.hy=range(carry.hy,headYaw,2.13)
   const headAxis=u=>spine(rot(u,headPitch,headYaw))
   write(2,body(0,.517,.007),headAxis(XX),headAxis(YY),headAxis(ZZ))
   frame(21,hip,pitch,yaw+.32*headYaw)
   // Flare the hem towards the leading thigh without displacing its waistband.
   let kneeAngle=0;frame(20,v())
   const plane=exch?arc(a.a-root):0,forward=rot(ZZ,0,plane)
   let anchor=v(.004*spring,hipY+.114+.003*breath,.371)
   if(approach){
     anchor=v(-.119*W,hipY+.128+.002*breath,.349)
     const angle=approach[2]||0
     const x=approach[0]+.501*sin(angle)-a.rx,z=approach[1]+.501*cos(angle)-a.ry
     anchor=mix(anchor,v((co*x-si*z)/H,.759/H,(si*x+co*z)/H),setDown)
   }
   if(bag||card)anchor=v(card?.136:-.136,hipY+(bag?.225:.166),.359)
   if(serving)anchor=v(.094,hipY+.116,.33)
   if(exch){
     let u=a.target[0]-a.rx,w=a.target[1]-a.ry
     let target=v((co*u-si*w)/H,(a.target[2]+(tray?.039:bag?.202:card?.038:0))/H,(si*u+co*w)/H)
     anchor=mix(anchor,target,smooth(0,1,blend))
   }
   const owner=serving?phase<.81:received===(phase>=.5)
   let prop=two&&(!exch||owner)?1:mode===21||bag&&owner?2:card&&owner?3:serving&&owner?4:eat?(mode===16?5:6):mode===22?7:0
   let orientation=approach?setDown*arc((approach[2]||0)-root):plane-(received?PI*smooth(0,1,blend):0)
   // Seat-local anchor: the bowl, cup and tray never appear at separate times.
   // Move the hands in first, then lift the tray off the table after the lean.
   if(dining){
     const u=dining[0]+.501*sin(dining[2])-a.rx,w=dining[1]+.501*cos(dining[2])-a.ry
     const seat=v((co*u-si*w)/H,.759/H,(si*u+co*w)/H)
     anchor=mix(seat,v(.004*spring,hipY+.114+.003*breath,.371),clearing)
     anchor[1]=max(.759/H,anchor[1]+.052*sin(PI*clearing))
     // Draw the loaded tray towards the waist before lifting it.
     anchor[2]-=(.135/H)*smooth(1.86,1.43,remain)*(1-.64*clearing)
     orientation=arc(dining[2]-root)*(1-clearing)
     if(collect>.6||a.sit4<.92)prop=1
   }
   const onTray=(x,y,z)=>add(anchor,rot(v(x,y,z),0,orientation),1/H)
   if(phone)prop=3
   if(tote&&prop===2)prop=0
   const plate=onTray(.043,.011,-.012),cup=onTray(-.119,.011,.016)
   const lip=add(body(0,.517,.007),headAxis(v(0,.056,.102)))
   // Utensil hand is the one nearest the bowl. Use a small arc over the rim.
   const serveSpoon=unit(mix(v(-.72,-.43,.54),v(-.84,.09,-.535),bite))
   const dip=a.mouth6?.scoop||0
   const spoonTip=mix(add(plate,v(.006,.030+.081*(1-dip),-.010)),lip,bite)
   spoonTip[1]+=.054*sin(PI*bite)
   const spoonGrip=add(spoonTip,serveSpoon,-.128)
   const sipBase=mix(cup,add(lip,v(-.036,-.066,.076)),drink)
   sipBase[1]+=.048*sin(PI*drink)
   let offPalm
   let palm,grip
   for(let m=0;m<2;m++){
     let s=m?1:-1,k=3+m*3,ph=q+(m?0:.5),f=a.foot?.[m]
     let {ankle,o,tw}=feet[m];const base=add(hip,feet[m].base)
     let r=feet[m].r
     // Use one continuous flexion peak instead of three independent height
     // keys. The free ankle follows the arc, without changing support height.
     if(f && f.swing>=0 && power>0){
       const fLocal=feet[m],t=f.swing
       const theta=t<.395 ? 40+(21+personal)*smooth(0,.395,t) : 61+personal-55.65*smooth(.395,.993,t)
       const clearance=.0023+.007*smooth(0,.19,t)*(1-smooth(.79,1,t))
       // Recover the foot first, keeping the toe clear without folding the
       // knee twice. If the ankle arc is low, reduce the shoe pitch.
       if(r<0){
         const dx=base[0]-fLocal.x-.169*sin(tw),dz=base[2]-fLocal.z-.169*cos(tw)
         const dy=base[1]-clearance,along=dx*sin(tw)+dz*cos(tw)
         const A=.169*along-.081*dy,B=.081*along+.169*dy
         const val=leg2(theta)-dx*dx-dy*dy-dz*dz-.169*.169-.081*.081
         const bound=Math.acos(clamp(val/(2*sqrt(A*A+B*B)),-1,1))-Math.atan2(B,A)
         if((r < -bound || t<.19) && along>-.11) {
            r=lerp(r,-clamp(bound,0,1.08),power*(r < -bound?1:1-smooth(.006,.19,t)))
            ankleAt(fLocal,r);o=fLocal.o;ankle=fLocal.ankle
         }
       }
       const horizontal=(base[0]-ankle[0])**2+(base[2]-ankle[2])**2
       const aim=base[1]-sqrt(max(.01,leg2(theta)-horizontal))
       const delta=max(-o[1],aim-ankle[1])
       const diff=max(delta,clearance-f.h)*power
       ankle[1]+=diff;o[1]+=diff
     }
     // At a loaded contact lift the heel around a fixed toe. The pivot is
     // still the same point on the ground even when the body turns away.
     if(f?.on&&(r<.10||!power)&&(base[0]-ankle[0])**2+(base[1]-ankle[1])**2+(base[2]-ankle[2])**2>LEGMAX*LEGMAX){
       const src=feet[m],ax=sin(tw),az=cos(tw)
       const u=(base[0]-src.x)*ax+(base[2]-src.z)*az-.169
       let lo=0,hi=clamp(Math.atan2(.081*u+.169*base[1],.081*base[1]-.169*u),.06,1.051)
       for(let pass=0;pass<8;pass++){
         const u=(lo+hi)*.5,sh=.169*(1-cos(u))+.081*sin(u)
         const square=(base[0]-src.x-ax*sh)**2+(base[1]-.169*sin(u)-.081*cos(u))**2+(base[2]-src.z-az*sh)**2
         if(square>(LEGMAX-.00005)*(LEGMAX-.00005))lo=u;else hi=u
       }
       r=-hi
       o[0]=src.x+ax*.169*(1-cos(hi));o[1]=.169*sin(hi);o[2]=src.z+az*.169*(1-cos(hi))
       ankle[0]=o[0]+ax*.081*sin(hi);ankle[1]=o[1]+.081*cos(hi);ankle[2]=o[2]+az*.081*sin(hi)
     }
     // If an avoidance turn strands the old foot, unweight it early. Release
     // it vertically and take a recovery step instead of stretching the shin.
     const horizontal=(base[0]-ankle[0])**2+(base[2]-ankle[2])**2
     const release=max(0,base[1]-ankle[1]-sqrt(max(.01,LEGMAX*LEGMAX-horizontal)))
     ankle[1]+=release;o[1]+=release
     const heel=diff(o,ankle),knee=ik(base,ankle,.432,.413,ZZ)
     o[0]=ankle[0]+heel[0];o[2]=ankle[2]+heel[2]
     kneeAngle+=.5*Math.atan2(knee[2]-base[2],base[1]-knee[1]);segment(k,base,knee,W);segment(k+1,knee,ankle,W);frame(k+2,o,-r,tw)
     let j=m+1,theta=cmd(j,0)+.012*sin(t*1.43+s),phi=theta+cmd(j,1)+(a.elbow||0)*walk+cmd(j,3)*sin(t*4.71)
     if(free>0||exch){
       const soft=exch?1:free
       theta=lerp(theta,-.088-.068*fold,soft)
       phi=lerp(phi,.148+.196*fold,soft)
     }
     if(line){theta+=.058*counter*s;phi+=.051*watchLine*s}
     if(mode===22)theta+=blendIn*sin(t*2.6)*.19
     if(mode===17)theta+=blendIn*.113*sin(t*3.6+s)
     if(a.speech6){
       const e=a.speech6
       if(m){phi+=.215*e.lift*e.intensity+.335*e.bye;theta+=.09*e.lift+.19*e.bye}
       else theta-=.113*e.lift*e.intensity
     }else if(mode===15&&m)phi+=blendIn*.12*sin(t*3.3)
     const socket=body(s*.169*W,.404+.0025*breath+.009*s*spring+.007*s*counter,-.004)
     write(22+m,socket,spine(XX),spine(YY),spine(ZZ))
     let elbow=add(socket,unit(v(s*cmd(j,2),-cos(theta),sin(theta))),.293)
     let dir=unit(v(-s*(mode===10&&walk<.01?.05:.23),-cos(phi),sin(phi)))
     let wrist=add(elbow,dir,.256),goal,aimed=forward,reach=1
     if(beforePay&&(a.role==='guest'?m:!m)){
        goal=v(.101*s,1.116/H,.352)
        aimed=unit(v(-s*.232,.1,.94))
        reach=beforePay
     }else if(approach){
        if(!m){
          goal=add(anchor,v(-.004,-.044,-.049))
          reach=1-smooth(.46,.97,setDown)
          if(reach<.05)goal=null
        }
     }else if(two){
        goal=add(anchor,rot(v(s*.141,-.011-.029*H,-.092),0,plane),1/H)
        if(exch)reach=owner&&(received||tray)?1:engaged
     }
     else if(exch&&(received===!m)){
       let rel=bag?v(.032,-.010,-.039):card?v(.005,-.012,-.040):v(.047,.041,-.016)
       goal=add(anchor,rot(rel,0,plane),1/H)
       reach=card||bag||owner&&(received||tray)?1:engaged
     }else if(eat){
       if(dining){
         // The tray changes hands with a continuous blend before rising.
         const take=max(collect,smooth(.96,.61,sit)),hold=onTray(s*.169,-.008,-.086)
         goal=m?spoonGrip:onTray(-.173,.039,-.084)
         aimed=unit(m?v(-.49,-.036,.90):v(.281,-.068,.945))
         if(mode===16){
            if(!m){goal=add(sipBase,v(-.036,.039,.005));aimed=unit(v(.7,.066,.68))}
            else goal=onTray(.158,.037,-.068)
         }
         goal=mix(goal,hold,take)
         aimed=unit(mix(aimed,v(-s*.36,.036,.94),take))
       }else{reach=blend;goal=v(.159*s,hipY+.289,.316);aimed=unit(v(-s*.32,-.044,1))}
     }else if(tote&&!m){
       goal=v(-.301*W,hipY-.158,.041-.08*drive+.014*lean)
       aimed=unit(v(.026,-.87,.43))
     }else if(phone&&m){
       goal=body(.116,.237,.312);aimed=unit(v(-.36,.32,.681))
     }else if(armsFold){
       goal=body(-s*.137,m?.232:.171,.163);aimed=unit(v(-s,.21,-.265))
     }else if(pose6===3){
       goal=body(.049*s,.071,.169+(.034*s));aimed=unit(v(-.46*s,-.58,.13))
     }else if(pose6===4&&!m){
       goal=body(-.199*W,.077,.041);aimed=unit(v(.26,-.44,.65))
     }
     if(goal){
       dir=unit(mix(dir,aimed,reach))
       wrist=mix(wrist,add(goal,dir,-.077),reach)
       
     }
     if((!goal||reach<.53)&&wrist[1]<hipY+.12&&Math.abs(wrist[2])<.25){
       let clear=.246*W*smooth(hipY+.12,hipY-.08,wrist[1])
       wrist[0]=s*max(clear,s*wrist[0]);elbow[0]=s*max(clear*.94,s*elbow[0])
       dir[0]=s*.012
     }
     // Blend in a translating pelvis frame. Reconstruct elbow from the
     // smoothed wrist so no interpolated matrix can scale a forearm.
     const old=carry.arms[m]
     // Release over a known time window even when the till switches to its
     // next transaction mid-gesture. A new order never pulls the empty hand up.
     const age=time-(a.release5??-20)
     const lower=(m||a.both5)&&age>=-.005&&age<.388
     if(lower){
       const r=1-smooth(.268,.388,age)
       wrist=mix(wrist,add(hip,v(s*.233*W,-.157,.109)),r)
       dir=unit(mix(dir,v(s*.013,-.968,.248),r))
     }
     if(continuing){
       // Brake in the reachable volume, before projecting to a locked elbow.
       const wdir=diff(wrist,socket),wlen=sqrt(dot(wdir,wdir))
       if(wlen>.533)wrist=add(socket,wdir,.533/wlen)
       const from=rot(v(old.x,old.y,old.z),0,turnBack)
       const wish=diff(wrist,hip),travel=diff(wish,from)
       // A short controlled reach has a different speed limit to a resting arm.
       if(exch)old.settle=time+.29
       const quick=lower||exch||time<(old.settle||-1)
       const speed=lower?3.48:quick?3.12:eat?1.46:free>.005?1.76:.895+1.38*walk
       const dv=rot(v(old.vx,old.vy,old.vz),0,turnBack)
       const mag=sqrt(dot(travel,travel))
       // Brake before reaching the target. Limit change of velocity as well
       // as speed, so reversing a waving hand cannot cause a one-frame snap.
       const accel=lower?(a.parcel5?30.4:26.6):quick?21.4:14.3+4.2*walk
       const stopAt=accel*dt*.65
       const vNext=sqrt(1.25*accel*mag*H+stopAt*stopAt)-stopAt
       let wt=dt>0?min((1-Math.exp(-dt*(quick?50:19)))/dt,min(speed,vNext)/(mag*H+1e-7)):0
       const difference=diff(mul(travel,wt),dv)
       const gain=min(1,dt*accel/(sqrt(dot(difference,difference))*H+1e-7))
       const vel=add(dv,difference,gain)
       wrist=add(hip,add(from,vel,dt))
       const prior=rot(v(old.dx,old.dy,old.dz),0,turnBack)
       dir=unit(mix(prior,dir,min(1,dt*10)))
     }
     const pole=v(s*.74,-.65,-.69)
     elbow=ik(socket,wrist,.293,.256,pole,true)
     if(continuing&&dt>1e-6){
        const last=rot(v(old.x,old.y,old.z),0,turnBack)
        old.vx=(wrist[0]-hip[0]-last[0])/dt;old.vy=(wrist[1]-hip[1]-last[1])/dt;old.vz=(wrist[2]-hip[2]-last[2])/dt
     }else if(!continuing){old.vx=old.vy=old.vz=0}
     old.x=wrist[0]-hip[0];old.y=wrist[1]-hip[1];old.z=wrist[2]-hip[2]
     old.dx=dir[0];old.dy=dir[1];old.dz=dir[2]
     let n=9+m*3
     segment(n,socket,elbow,lerp(1,W,.6));segment(n+1,elbow,wrist,lerp(1,W,.6))
     segment(n+2,wrist,add(wrist,dir,.137),1)
     if(m)palm=add(wrist,dir,.077);else offPalm=add(wrist,dir,.077)
     if(card&&owner&&(received===!m)){
       grip=add(wrist,dir,.115)
       grip=add(grip,v(0,.012,.011))
     }
   }
   carry.t=time;carry.yaw=root;a.actor4=carry
   frame(15,hip,-sit*kneeAngle-(1-sit)*(.033+.118*walk),pelvis*(1-sit)*.84)
   if(tote){
      anchor=add(offPalm,v(-.015,-.006,.013))
      orientation=-.19+.123*drive
   }
   frame(16,anchor,0,orientation,1)
   let ticket=anchor
   if(grip){
      const offset=diff(anchor,grip),dist=sqrt(dot(offset,offset))
      ticket=add(grip,offset,min(1,.027/(dist*H+1e-9)))
   }
   frame(18,ticket,card?-.245:0,orientation,1)
   if(phone)frame(18,add(palm,v(-.008,.035,.015)),-.846,.235,1)
   frame(19,plate,0,orientation,1)
   if(prop===5)frame(17,add(offPalm,v(.036,-.039,-.005)),-.74*drink,0,1)
   else if(prop===6){
     frame(17,cup,0,orientation,1)
     const endpoint=add(palm,serveSpoon,.128)
     const x=unit(cross(YY,serveSpoon))
     write(18,endpoint,x,cross(serveSpoon,x),serveSpoon)
   }
   else if(prop===7)frame(17,add(palm,v(-.03,-.05,.013)))
   else frame(17,prop===1?cup:anchor,0,orientation,1)
   const blink=smooth(.002,.024,abs((time*(.208+.135*variant)+.4*a.seed+.194)%1-.44))
   const offset=20*i
   chroma(styles,offset,data[0],haircut(a))
   chroma(styles,offset+4,data[1],data[4])
   chroma(styles,offset+8,data[8],W)
   chroma(styles,offset+12,data[9],blink)
   styles[offset+16]=data[2];styles[offset+17]=data[3]
   styles[offset+18]=(tote?256:0)+(phone?512:0)+sit*.25+data[10]+2*prop+16*data[6]+64*(data[6]===0&&variant>.66?(variant>.84?2:1):0)
   styles[offset+19]=.0036*glance
 }
 return solve
}

// 3 nearest-filtered reads per rigid vertex. One optional second frame at a seam.
// Garment and skin attributes are uniforms. The ID mask is compiled only when testing.
const vertexPerson=`
precision highp float;
uniform sampler2D bones;
uniform vec4 wardrobe[200];
uniform float block;
attribute float rid;
attribute vec4 part;
varying vec3 base,aux,light,bounce;
varying vec4 feature,meta;
varying vec3 ink;
#ifdef IDPASS
varying vec3 maskId;
#endif
void transform(float j,float row,vec3 p,vec3 n,out vec3 P,out vec3 N){
 vec2 addr=vec2((3.*j+.5)/72.,(row+.5)/40.);
 vec4 x=texture2D(bones,addr);
 vec4 y=texture2D(bones,addr+vec2(1./72.,0.));
 vec4 z=texture2D(bones,addr+vec2(2./72.,0.));
 vec4 h=vec4(p,1.);
 P=vec3(dot(x,h),dot(y,h),dot(z,h));
 vec3 a=vec3(x.y,y.y,z.y);
 N=normalize(vec3(dot(x.xyz,n),dot(y.xyz,n),dot(z.xyz,n))+a*n.y*(inversesqrt(max(.0001,dot(a,a)))-1.));
}
void main(){
 float row=rid+block;
 int i=int(row+.5)*5;
 vec4 top=wardrobe[i],pants=wardrobe[i+1],skin=wardrobe[i+2],hair=wardrobe[i+3],garment=wardrobe[i+4];
 float id=part.x,s=part.y,k=step(.5,s),W=skin.w,style=top.w;
 float seated=fract(garment.z)*4.;
 float shoe=mod(floor(garment.z),2.),prop=mod(floor(garment.z*.5),8.),uni=mod(floor(garment.z/16.),4.);
 float printID=mod(floor(garment.z/64.),4.);
 bool meal=prop==5.||prop==6.;
 bool tote=prop==2.||mod(floor(garment.z/256.),2.)==1.;
 bool hidden=(id==11.&&style!=2.&&style!=5.)||(id==12.&&pants.w==0.&&uni==0.&&seated<=.0001)||(id==19.&&style==7.)||
  (id==13.&&prop!=1.&&!tote&&!meal)||(id==14.&&prop!=1.&&prop<4.)||(id==15.&&prop!=3.&&prop!=6.)||
  (id==21.&&!tote)||(id==22.&&prop!=1.&&!meal)||(id==23.&&prop!=6.);
 if(hidden){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 p=position,n=normal,c=top.xyz,second=skin.xyz,p2=p;
 float j=1.,j2=0.,w=0.,ao=1.,mask=0.,boundary=1.,surface=0.;
 vec2 uv=vec2(.5);
 float cell=0.;
 vec3 apron=uni==1.?vec3(.83,.706,.54):uni==2.?vec3(.142,.213,.263):vec3(.115,.253,.218);
 meta=vec4(id,uni,hair.w,garment.w);
 feature=vec4(position,1.);
 if(id==0.||id==3.||id==12.||id==20.){
   p.x*=W;p.z*=.5+.5*W;
   if(id==0.){
     j=1.;j2=0.;w=1.-smoothstep(.03,.27,p.y);
     if(uni==0.&&pants.w==0.){float edge=1.-smoothstep(-.034,.049,p.y);p.xz*=1.+.066*edge;p.z+=.013*edge;}
     // Tuck the hem at the waist before the legs swing under it.
     float tuck=(1.-smoothstep(-.03,.103,p.y))*(pants.w>.5||uni>.5?.754:seated);
     p.xz*=1.-(pants.w>.5||uni>.5?.226:.102)*tuck;
     p.y+=.081*tuck;
     p2=p;second=apron;
     cell=uni>0.?4.+uni:printID>0.?13.+printID:4.;
     uv=vec2(.5+position.x/.414,(.5-position.y)/.6);
     mask=smoothstep(-.01,.031,position.z);
     ao-=.173*smoothstep(.12,.175,abs(position.x))*(1.-smoothstep(.032,.116,abs(p.y-.316)));
     ao-=.09*(1.-smoothstep(.022,.115,abs(p.y-.027)))+.14*smoothstep(.39,.475,p.y);
   }else if(id==3.){j=21.;surface=1.;c=skin.xyz;ao=.79-.16*smoothstep(.48,.573,p.y);}
   else if(id==12.){
     j=15.;c=pants.xyz;
     float flare=1.-smoothstep(-.26,.04,p.y);
     p.z*=1.04+.16*flare;p.x*=1.+.042*flare;
     if(uni>0.){c=apron;p.xz*=vec2(1.105,1.21);p.y*=.57;}
     // Lay the skirt over the two thighs and tuck its underside above the seat.
     float lap=clamp((.044-position.y)/.354,0.,1.);
     vec3 folded=vec3(position.x*W*1.075,.046-lap*(uni>.5?.292:.398),
          max(-.048,position.z*.91+.018-.019*smoothstep(.84,1.,lap)));
     // The last ring is the curved front edge over the lap.
     float hem=smoothstep(.972,1.,lap);
     folded.z=mix(folded.z,max(-.041,position.z*.30+.003),hem);
     folded.y-=.024*hem;
     p=mix(p,folded,seated);
     if(pants.w==0.&&uni==0.){
       // Reuse the unused skirt rings as a curved trouser seat. The thighs
       // rotate independently and would otherwise expose their open top.
       float t=clamp((position.y+.31)/.354,0.,1.);
       float width=.744+.256*smoothstep(.0,.38,t);
       j=0.;
       p=vec3(position.x*W*width*.93,-.069+.13*t,
          position.z*width*.85-.012-.009*(1.-t))*smoothstep(.015,.58,seated);
     }
     ao-=.13*smoothstep(-.12,.037,p.y);
   }else{
     p.y-=.021*smoothstep(.017,.075,p.z)*(1.-part.z);p.z+=.005*step(.01,p.z);
     c=mix(c,vec3(.994,.943,.86),uni>.5?.33:.16);
   }
 }else if(id==1.||id==2.||id==10.||id==11.||id==18.||id==19.){
    j=2.;
    if(id==1.||id==10.||id==18.){
      c=skin.xyz;second=hair.xyz;surface=1.;
      if(id==1.){
        p.x*=mix(.963+.09*fract(7.3*W),1.,smoothstep(.021,.11,p.y));
        p.z+=.0045*smoothstep(.078,.094,p.z)*(1.-smoothstep(.005,.022,abs(p.x)));
        p.z-=.002*smoothstep(.107,.118,p.y)*(1.-smoothstep(.126,.135,p.y))*step(.05,p.z);
        cell=1.;uv=vec2(.5+position.x/.224,1.-position.y/.233);mask=smoothstep(.02,.06,p.z);
        ao-=.149*(1.-smoothstep(.014,.054,p.y))+.077*smoothstep(.13,.173,p.y);
        feature.w=style;
      }else if(id==18.)c*=vec3(.966,.866,.824);
      else ao=.95;
    }else{
      c=hair.xyz;surface=2.;
      float drape=1.-part.z,front=smoothstep(-.018,.08,p.z),u=p.x/.10;
      float bob=style==3.?1.:0.,longH=style==4.?1.:0.,wave=style==6.?1.:0.;
      if(id==11.&&style==5.){p.y=(p.y-.262)*1.93+.16;p.z-=.033+(.14-p.y)*.24;p.x*=.83;}
      if(id==19.){
        p.y+=drape*((style==0.?.042:style==1.?.034*(s+1.):.012)-.05*bob-.094*longH+.017*wave);
        p.x+=s*drape*(-.003+.012*(bob+longH));
      }
      if(id==2.){
        float t=clamp((.197-p.y)/.118,0.,1.);
        float edge=style==0.?.173:style==1.?.154+.032*u:style==7.?.198:style==3.?.15:.172;
        float drop=(1.-front)*(.093*bob+.215*longH+(style==5.?.012:0.));
        float hairline=edge+.009*sin(3.1*u+style)+.0045*wave*sin(u*17.);
        p.y+=t*front*(hairline-.076)-drape*drape*drop;
        p.y+=step(part.z,.02)*(.016+.021*abs(u))*(1.-front);
        p.z-=drape*drape*drop*.24;
        p.xz*=1.-.108*t*(1.-front)*(1.-longH-bob)+.016*front;
        p.x*=1.+.107*drape*(longH+bob);
        p.x+=.012*sin(part.z*3.14)*float(style==1.);
        if(wave>.5){p.xz*=1.+.055*sin(u*13.+p.z*84.);p.y+=.018*part.z;}
        if(style==7.)p.y-=.018*part.z;
      }
      cell=9.;uv=vec2(.5+p.x*3.74+p.z*.42,.91-p.y*3.19);mask=.74;
      c*=.926+.193*max(0.,1.-abs(p.y-.183)*18.);
    }
 }else if(id>=4.&&id<=7.){
   bool arm=id>=6.,upper=id==4.||id==6.;
   float t=p.y,prox=arm?9.+3.*k:3.+3.*k;
   j=upper?prox:prox+1.;j2=upper?prox+1.:prox;
   float cut=arm?garment.x:(pants.w>.5?.305:garment.y);
   boundary=(upper?0.:.5)+.5*t-(cut>.91?1.5:cut);
   c=arm?top.xyz:pants.xyz;
   if(arm&&upper&&p.y<.06){
     w=.56*(1.-smoothstep(-.15,.06,t));j2=22.+k;
     p2=vec3(p.x,-.293*t,p.z);
   }else{
     w=.5*(upper?smoothstep(.66,1.,t):1.-smoothstep(.0,.34,t));
     if(arm&&!upper&&t>.76){
        w=smoothstep(.76,1.,t);j2=prox+2.;
        p2=vec3(p.x,(t-1.)*1.87,p.z);
     }else{
        p2=vec3(p.x,t+(upper?-1.:1.),p.z);
     }
   }
   if(arm)ao-=.11*(1.-smoothstep(0.,.48,t))*float(upper);
   else if(upper)ao-=.174*(1.-smoothstep(0.,.52,t));
   else ao-=.123*smoothstep(.78,1.,t);
   float sc=1.+.104*(1.-smoothstep(.0,.051,abs(boundary)))-.056*smoothstep(.011,.071,boundary);
   if(id==7.)sc=mix(sc,1.,smoothstep(.78,1.,t));
   if(id==4.)sc*=.918+.082*smoothstep(0.,.24,t);
   p.xz*=sc;p2.xz*=sc;
   if(boundary>0.)surface=1.;
   feature.w=boundary;
 }else if(id==8.){
   j=5.+k*3.;
   c=mix(vec3(.166,.155,.154),vec3(.94,.913,.852),shoe);
   ao-=.2*(1.-smoothstep(.018,.068,p.y));
   cell=8.;uv=vec2(.5+p.x/.146,(.166-p.z)*4.46);
   mask=smoothstep(.04,.068,p.y);
   if(p.z<-.022)c*=.88;
 }else if(id==9.||id==17.){
   j=11.+k*3.;c=skin.rgb;surface=1.;
   if(id==17.){p.x+=s*.005*part.z;p.z+=.009*part.z;}
   if(prop==1.&&p.y>0.)p.z=min(p.z,.029);
   if(tote&&id==9.&&k<.5)p.z-=.015*smoothstep(.47,1.,p.y);
   ao-=.119*(1.-smoothstep(.04,.35,p.y));
 }else if(id==16.){
   j=20.;c=vec3(.33,.274,.242);
 }else{
   if(id==13.||id==21.){
     j=16.;c=part.z<.25?vec3(.264,.148,.096):vec3(.546,.352,.219);
     if(part.z>.9)c=vec3(.653,.444,.275);
     if(tote){
       if(id==13.){
         p.y=(p.y+.011)*8.9-.246;p.xz*=vec2(.626,.393);
         c=part.z<.25?vec3(.706,.392,.193):vec3(.946,.762,.525);
         cell=10.;uv=vec2(.5+p.x/.29,(-.048-p.y)/.214);mask=1.;
       }else c=vec3(.22,.146,.114);
     }
   }else if(id==14.){
     j=17.;c=vec3(.422,.696,.619);
     if(prop==6.){c=vec3(.36,.58,.61);}
     else if(prop==7.){p*=vec3(.78,1.29,.78);c=p.y>.09?vec3(.88,.7,.33):vec3(.462,.232,.206);}
     else {cell=12.;uv=.5+p.xz*11.63;mask=step(.091,p.y);if(prop!=1.)c=vec3(.872,.923,.869);}
   }else if(id==23.||(id==15.&&prop==6.)){
     j=18.;c=vec3(.79,.805,.78);if(id==15.){p.x*=.20;p.z=p.z*1.95-.082;}
   }else if(id==15.&&garment.z>=512.){
     j=18.;p.xz*=vec2(1.38,1.72);c=(abs(p.x)<.032&&abs(p.z)<.065)?vec3(.29,.47,.57):vec3(.089,.105,.131);
   }else if(id==15.){j=18.;c=vec3(.101,.395,.381);cell=13.;uv=vec2(.5)+p.xz*vec2(16.,10.);mask=1.;}
   else{j=19.;c=vec3(.942,.89,.774);cell=11.;uv=.5+p.xz*5.62;mask=step(.041,p.y);}
 }
 vec3 world,N;
 transform(j,row,p,n,world,N);
 if(w>.0001){
    vec3 other,M;transform(j2,row,p2,n,other,M);
    world=mix(world,other,w);N=normalize(mix(N,M,w));
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 ink=vec3((vec2(mod(cell,4.),floor(cell*.25))+clamp(uv,.023,.977))*.25,mask);
 base=c;aux=second;
 #ifdef IDPASS
 maskId=vec3((row+1.)/255.,(id+1.)/255.,(j+1.)/255.);
 #endif
 float sun=dot(N,vec3(-.423,.793,.441));
 float hemi=.5+.5*N.y;
 vec3 illum=mix(vec3(.661,.636,.625),vec3(.886,.901,.948),hemi);
 illum+=vec3(1.,.904,.827)*(.219*max(0.,sun+.21)+.061*sun);
 if(surface==1.)illum+=vec3(.04,.018,.011);
 light=ao*illum;bounce=vec3(.022,.018,.016);
 #ifdef HIGH
 vec3 V=normalize(cameraPosition-world);
 float rim=1.-clamp(abs(dot(N,V)),0.,1.);
 float gleam=max(0.,dot(N,normalize(V+vec3(-.33,.72,.59))));
 gleam*=gleam;gleam*=gleam;gleam*=gleam;
 float soft=surface==1.?.044:surface==2.?.03:.007;
 bounce+=vec3(1.,.88,.76)*(.079*rim*rim*hemi+gleam*soft*ao);
 #endif
}
`
const fragmentPerson=`
precision highp float;
varying vec3 base,aux,light,bounce;
varying vec4 feature,meta;
varying vec3 ink;
uniform sampler2D marks;
#ifdef IDPASS
varying vec3 maskId;
#endif
float edge(float d){float w=max(.00008,.63*fwidth(d));return smoothstep(-w,w,d);}
float stroke(float d,float r){float aa=max(.00008,fwidth(d));return 1.-smoothstep(max(r,.64*aa)-.54*aa,max(r,.64*aa)+.54*aa,abs(d));}
void main(){
 #ifdef IDPASS
 gl_FragColor=vec4(maskId,1.);return;
 #endif
 float id=meta.x;
 vec3 p=feature.xyz;
 if(abs(id-16.)<.4){
   vec2 q=p.xz/vec2(.36,.24);
   gl_FragColor=vec4(base,.312*(1.-smoothstep(.035,1.,dot(q,q))));return;
 }
 vec3 c=base;
 #if !defined(FAR) && !defined(PLAIN)
 // The decision is uniform per surface. No atlas samples on arms, hands or plain trousers.
 if(id<2.5||abs(id-8.)<.4||abs(id-11.)<.4||abs(id-13.)<.4||abs(id-14.)<.4||abs(id-15.)<.4||abs(id-19.)<.4||abs(id-22.)<.4){
   vec4 mark=texture2D(marks,ink.xy);
   c=mix(c,mark.rgb,mark.a*ink.z);
 }
 #endif
 float x=abs(p.x);
 if(id<.5){
    float apron=meta.y;
    float bib=min(.118-x,.338-p.y);
    float straps=min(.008-abs(x-.087),.467-p.y);
    float cloth=max(.057-p.y,min(p.z-.003,max(bib,straps)));
    float aw=max(.00005,.36*fwidth(cloth));float blendIn=step(.5,apron)*smoothstep(-aw,aw,cloth);
    float seam=stroke(p.y-.043,.002)*.06;
    c=mix(c,aux*(.99+seam),blendIn);
    #ifdef HIGH
    float front=step(.026,p.z);
    float v=stroke(p.y-.389-x*.68,.0025)*front*step(x,.07);
    c=mix(c,mix(vec3(.96,.904,.825),vec3(.34,.291,.212),step(1.81,c.r+c.g+c.b)),v*.42);
    // Stitched waist pocket and enamel name badge. Do not fade through the apron.
    float badge=max(abs(p.x-.048)-.037,abs(p.y-.296)-.016);
    float admin=front*step(.5,apron);
    vec3 badgeInk=mix(vec3(.96,.852,.675),vec3(.196,.248,.193),.7*stroke(p.y-.296,.002)*step(abs(p.x-.046),.022));
    c=mix(c,badgeInk,admin*(1.-edge(badge)));
    float pocket=max(abs(p.x)-.086,abs(p.y-.114)-.043);
    c+=admin*vec3(.101,.094,.062)*stroke(pocket,.00113);
    float trim=front*step(.5,apron)*stroke(cloth-.004,.00125);
    c*=1.+.097*trim;
    c+=vec3(.46,.324,.154)*step(.5,apron)*front*(1.-edge(length(vec2(x-.087,p.y-.319))-.0049));
    #endif
 }else if(id<1.5){
   float style=feature.w;
   float hairLine=.063+.066*smoothstep(-.049,.041,p.z)+.056*smoothstep(.034,.084,p.z);
   hairLine+=.023*step(6.5,style);
   float h=min(p.y-hairLine,.053-p.z);
   c=mix(c,aux,edge(h));
   #ifndef FAR
   float visible=smoothstep(.035,.058,p.z);
   float dx=abs(p.x-meta.w)-.037;
   float ey=.117+.002*clamp(p.z*10.,0.,1.);
   float brow=p.y-.141+10.2*(x-.037)*(x-.037)+.068*(x-.038);
   float b=stroke(brow,.00284)*(1.-smoothstep(.014,.024,abs(x-.038)));
   float opening=meta.z;
   #ifdef HIGH
   float tilt=.0016*clamp(dx/.011,-1.,1.);
   float e=p.y-ey-tilt;
   float lid=stroke(e-.003+dx*dx*20.,.00125)*(1.-smoothstep(.009,.013,abs(dx)));
   float eye=1.-edge(length(vec2(dx*.943,e))-.00642);
   float lash=mix(stroke(e-.001,.00185)*(1.-smoothstep(.008,.013,abs(dx))),max(eye,lid),opening);
   float mouth=stroke(p.y-.056-9.7*x*x,.00264)*(1.-smoothstep(.017,.023,x));
   c=mix(c,vec3(.198,.115,.085),b*.84*visible);
   c=mix(c,vec3(.103,.061,.052),lash*visible);
   c+=vec3(.23,.177,.141)*(1.-smoothstep(.0003,.00193,length(vec2(dx+.0017,e-.0021))))*visible*opening;
   c=mix(c,vec3(.425,.159,.121),mouth*visible);
   c+=vec3(.033,.012,.008)*(1.-smoothstep(.002,.018,length(p.xy-vec2(0.,.044))))*visible;
   #else
   float eye=1.-edge(length(vec2(dx,p.y-ey))-.0062);
   float mouth=stroke(p.y-.056-9.7*x*x,.00264)*(1.-smoothstep(.017,.023,x));
   c=mix(c,vec3(.146,.075,.056),max(eye*opening,b*.82)*visible);
   c=mix(c,vec3(.425,.159,.121),mouth*visible);
   #endif
   #endif
 }else if(id>3.5&&id<7.5){
   float d=feature.w;
   c=mix(c,aux,edge(d));
   c*=1.-.133*stroke(d+.012,.004);
 }else if(abs(id-8.)<.4){
   c=mix(c,vec3(.322,.286,.239),1.-edge(p.y-.022));
   c*=1.-.18*stroke(p.y-.024,.0017);
 }
 gl_FragColor=vec4(c*light+bounce,1.);
}
`

function personBatch(T){
 const raw=rawBody(T),W=40,matrices=new Float32Array(ROW*W),styles=new Float32Array(20*W),solve=createRig()
 raw.setAttribute('rid',new T.InstancedBufferAttribute(Float32Array.from({length:W},(_,i)=>i),1))
 const data=floatMap(T,matrices,JOINTS*3,W)
 const u={marks:{value:surfaceMarks(T)},bones:{value:data},wardrobe:{value:styles}}
 const variants={}
 function mats(type){
   return variants[type]||(variants[type]=[0,1,2].map(i=>new T.ShaderMaterial({
    uniforms:{...u,block:{value:0}},
    defines:{...(i===0?{HIGH:1}:i===2?{FAR:1}:{}),...(type==='plain'?{PLAIN:1}:type==='ids'?{IDPASS:1}:{})},
    vertexShader:vertexPerson,fragmentShader:fragmentPerson,side:T.FrontSide,
    depthTest:true,depthWrite:true,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
    toneMapped:false
   })))
 }
 const mesh=new T.InstancedMesh(raw,mats('normal'),W)
 mesh.name='AN’S • People 06';mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false
 const costs=raw.groups.map(g=>g.count/3),[full,mid,far]=costs,counts=[0,0,0]
 if(full>2400||mid>800||far>200||4*full+36*mid>40000)throw Error('LOD geometry overflow '+costs)
 mesh.onBeforeRender=(renderer,scene,camera,g,m,group)=>{mesh.count=counts[group.materialIndex]}
 const batch={mesh,full,mid,far,data,styles,matrices,solve,update,mode:'normal',freeze:false,solveCount:0}
 function update(ordered,high,time,medium=0){
    let n=ordered.length,f=n-high-medium
    let triangles=high*full+medium*mid+f*far,calls=+(high>0)+(medium>0)+(f>0)
    if(n>W||high>4||f<0||triangles>40000||calls>3)throw Error('People budget exceeded')
    const matsNow=mats(batch.mode);mesh.material=matsNow
    counts[0]=high;counts[1]=medium;counts[2]=f
    for(let j=0,end=0;j<3;j++){
       matsNow[j].visible=counts[j]>0;matsNow[j].uniforms.block.value=end;end+=counts[j]
    }
    mesh.visible=n>0;mesh.count=n
    if(n&&!batch.freeze){
      for(let j=0;j<n;j++)solve(ordered[j],time,matrices,j,styles)
      batch.solveCount+=n
      data.needsUpdate=true
    }
    return {near:high,mid:medium,far:f,triangles,calls,fullCost:full,midCost:mid,farCost:far}
 }
 return batch
}
// Contact state lives on the actor, not the visible instanced mesh. Losing a draw slot
// must never restart a stride. Coordinates are world metres until the IK pass.
// The heel is at -.0517m, the ball at +.169. The clock starts at a
// contralateral heel strike, not at toe-off. s is the leg about to leave.
function strideFoot(a,dist,dt=1/60,dx=dist*Math.sin(a.ra),dz=dist*Math.cos(a.ra),turn=0){
 const H=a.stature, seat=a.sit4||0,si=Math.sin(a.ra),co=Math.cos(a.ra)
 const forward=(a.lift5?ease4((a.left6-.94)/.67):seat)*.337*H,spd=dist/Math.max(1e-6,dt),move=spd>.19&&seat<.22
 const speed=clamp(spd/a.speed,.02,1.05),siV=dx/Math.max(dist,1e-7),coV=dz/Math.max(dist,1e-7)
 const front=clamp(siV*si+coV*co),straight=ease4((front-.44)/.52)
 const side=H*a.span*(1-.24*a.walk)
 const tx=i=>a.rx+(i?1:-1)*side*co+si*forward,tz=i=>a.ry-(i?1:-1)*side*si+co*forward
 if(!a.foot||!a.four){
   a.foot=[0,1].map(i=>({x:tx(i),y:tz(i),angle:a.ra,on:true,yaw:0,roll:0,h:0}))
   a.four={s:-1,u:0,next:a.phase>.5?1:0,rolling:false,carry:0}
   a.phase=a.four.next*.5
 }
 const q=a.four,F=a.foot, off=i=>Math.hypot(F[i].x-tx(i),F[i].y-tz(i))
 const l=Math.min(.712*H,H*a.stride*.5)*Math.sqrt(speed)
 const strideGain=move?straight*ease4((speed-.15)/.73):0
 if(q.s<0){
    const d0=off(0),d1=off(1),r0=Math.abs(arc(a.ra-F[0].angle)),r1=Math.abs(arc(a.ra-F[1].angle))
    if(!move&&Math.max(d0,d1)<.037*H&&Math.max(r0,r1)<.32){
      for(const f of F){f.roll*=Math.max(0,1-dt*17);f.yaw=arc(f.angle-a.ra);f.on=true;f.swing=-1;f.h=0}
      q.rolling=false;q.power=0;q.carry=0
      return
    }
    if(!move||!q.rolling||Math.max(d0,d1)>.41*H&&Math.abs(d0-d1)>.12*H){
      const w=d0-d1+.09*(r0-r1)
      if(Math.abs(w)>.018)q.next=w>0?0:1
    }
    const i=q.s=q.next,b=F[i],g=F[1-i]
    q.sx=b.x;q.sz=b.y;q.tx=b.x;q.tz=b.y;q.ta=q.sa=b.angle
    q.sp=b.roll;q.px=g.roll
    q.cruise=q.rolling&&move&&g.roll>.035&&straight>.62
    q.length=move?(q.cruise?l:Math.min(l,Math.max(.23*H,l*.56+dist))):.19*H
    q.ds=q.cruise?clamp(.232+.11*(1-speed)-.83*Math.max(0,l/H-.635),.16,.32):0
    q.u=q.carry||0;q.rolling=move;q.carry=0
    q.fw=forward;q.left=false
 }
 const i=q.s,s=i?1:-1,b=F[i],g=F[1-i]
 const inc=move?Math.max(dt*1.36,dist/q.length):dt*(seat>.01?4.25:4.5)
 let rate=Math.max(inc,Math.abs(turn)/.92)
 if(off(1-i)>.39*H&&(!q.cruise||straight<.7))rate=Math.max(rate,Math.min(dt*5.2,dist/Math.max(.03*H,.48*H-off(1-i))*(1-q.u)))
 q.u+=rate
 const u=Math.min(1,q.u)
 if(!move||straight<.3){q.ds=Math.min(q.ds,Math.max(0,u-.06));q.cruise=false}
 const v=clamp((u-q.ds)/(1-q.ds)),sw=ease4(v)
 const power=q.power=q.cruise?a.walk*strideGain:0
 q.tempo=u>=1?0:u;q.leader=u>=1?i:1-i
 // Forecast a footfall relative to the hip at that instant. The first
 // few centimetres of travel belong to a toe roll at a stationary pivot.
 const step=q.length,proj=move?Math.min(l*.499,.32*H):0
 let lead=proj+Math.min(.45,1-q.u)*step
 if(!move)lead=0
 if(a.goal)lead=Math.min(lead,Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry))
 const along=clamp((si*siV+co*coV)*lead,-.177*H,.59*H)
 const cross=s*Math.max(-.035*H,s*clamp((co*siV-si*coV)*lead,-.132*H,.132*H))
 const nx=tx(i)+along*si+cross*co,nz=tz(i)+along*co-cross*si
 let ux=nx-q.tx,uz=nz-q.tz
 const w=v<.35?1:Math.min(1,dt*(v>.84?1.3:3.3)/Math.max(1e-6,Math.hypot(ux,uz)))
 q.tx+=w*ux;q.tz+=w*uz
 q.ta+=arc(a.ra+clamp(turn*3,-.20,.20)-q.ta)*Math.min(1,dt*20)
 let ax=q.tx-tx(i),az=q.tz-tz(i),radius=Math.hypot(ax,az),edge=H*(.323+Math.max(0,1-q.u)*.68+.05*seat)
 if(radius>edge){q.tx-=ax*(1-edge/radius);q.tz-=az*(1-edge/radius)}
 const bend=s*.014*H*Math.sin(PI*sw)
 // A late turn can shrink the remaining swing by several simulation ticks.
 // Pay off only the available swing arc this frame. On landing, plant at
 // the reachable point and let the following step absorb the difference.
 const stepX=lerp(q.sx,q.tx,sw)+co*bend-b.x,stepZ=lerp(q.sz,q.tz,sw)-si*bend-b.y
 const factor=Math.min(1,4.88*dt/(Math.hypot(stepX,stepZ)+1e-9))
 b.x+=factor*stepX;b.y+=factor*stepZ
 b.angle=q.sa+arc(q.ta-q.sa)*sw;b.yaw=arc(b.angle-a.ra);g.yaw=arc(g.angle-a.ra)
 let heel=clamp(.314+.22*(spd-1.124),.16,.39)*strideGain
 const dsEnd=-.85*power
 let release=lerp(q.sp,dsEnd,ease4(u/Math.max(.001,q.ds)))
 if(!power)release=q.sp
 b.roll=v<=0?release:lerp(power?dsEnd:q.sp,heel,ease4((v-.055)/.77))
 const rollBack=.184*ease4((u-.601)/.399)*power
 g.roll=q.px*(1-ease4(u/.26))-rollBack
 b.on=v<=0||u>=1;g.on=true;g.h=0
 b.swing=b.on?-1:v;g.swing=-1
 b.h=b.on?0:.0023+ease4(v/.125)*ease4((1-v)/.16)*(.0197+.017*(a.lift||1)*Math.sin(PI*v))
 a.phase=(i*.5+.5*u)%1
 if(u>=1){
   b.h=0;q.s=-1;q.next=1-i;q.carry=move?Math.min(.18,q.u-1):0
 }
}
// Rendering-only integrator. Store/queue coordinates, costs and the 125 ms routing
// ticks stay unchanged. Suppress the 4.1 cm probe as a steering instruction.
function updateMotion(a,x,y,dt,alpha,clock){
 const seg=Math.hypot(a.x-a.px,a.y-a.py),small=seg>1e-6&&seg<.049
 const fresh=!a.motion4||Math.hypot(x-a.rx,y-a.ry)>.55||clock-a.motion4.t>.32
 if(fresh){
  a.motion4={t:clock,face:a.a,run:0,tilt:0,lead:0}
  a.foot=a.four=a.actor4=null;a.walk=0;a.rx=x;a.ry=y;a.ra=a.a
 }
 const c=a.motion4,step=Math.min(.25,dt),n=Math.max(1,Math.ceil(step*30-.00001)),h=step/n
 c.t=clock
 let face=a.pa+arc(a.a-a.pa)*alpha
 if(!small||!a.goal)c.face=face
 if(a.goal&&seg>.049)c.face=Math.atan2(a.x-a.px,a.y-a.py)
 for(let k=0;k<n;k++){
   const v=1/(n-k)
   const mu=1-Math.exp(-h*(small&&a.goal?5.5:23))
   let dx=(x-a.rx)*mu*v,dz=(y-a.ry)*mu*v
   // Damp the translation when sharply reversing. The simulation body still
   // owns the lane. Limit lag and pay it back over the next recovery step.
   let d=Math.hypot(dx,dz)
   if(d>0){
     const cap=(a.speed+.255)*h
     let gain=Math.min(1,cap/d)
     if(c.dx!=null&&seg>.049){
       let dot=(c.dx*dx+c.dz*dz)/d
       if(dot<-.12)c.brake=.102
     }
     if(c.brake>0){gain*=1-.68*c.brake/.102;c.brake-=h}
     // Plant and pivot for a sharp about-face. Bound visual delay so that
     // the agent cannot move a full body width away from the simulated centre.
     const back=(Math.sin(a.ra)*dx+Math.cos(a.ra)*dz)/d
     if(back<-.17&&seg>.049){
       const spare=Math.max(0,(Math.hypot(x-a.rx,y-a.ry)-.18)/d)
       gain=Math.min(gain,Math.max(spare,h*.11/d))
     }
     if(d>.001){c.dx=dx/d;c.dz=dz/d}
     d*=gain;dx*=gain;dz*=gain
   }
   a.rx+=dx;a.ry+=dz
   const speed=d/Math.max(h,.00001)
   c.run=clamp(c.run+h*(speed>.26?1/.34:-1/.30))
   // Match the v5 world position and steering exactly. The gait envelope
   // anticipates the final planted step and eases the arms and spine first.
   const stopping=a.goal&&a.state!=='approach'&&a.state!=='gate'
   const remain=stopping?Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry):4
   const desired=speed>.26?(stopping?.26+.74*ease4(remain/(.73*a.speed)):1):0
   const strength=c.strength6||0
   c.strength6=strength+clamp(desired-strength,-h/.52,h/.61)
   a.walk=ease4(c.strength6)
   const want=arc(c.face-a.ra),rate=(150+29*ease4(c.run))*PI/180
   const yaw=clamp(want*(1-Math.exp(-h*11)),-h*rate,h*rate)
   a.ra+=yaw
   const lead=clamp(want*.83,-.31,.31)
   c.lead+=(lead-c.lead)*(1-Math.exp(-h*(Math.abs(lead)>.089?21:7)))
   c.tilt+= (clamp(yaw/Math.max(.0001,h)*.014,-.044,.044)*a.walk-c.tilt)*Math.min(1,h*6.7)
   strideFoot(a,d,h,dx,dz,yaw)
   if(c.armPhase==null||!a.walk)c.armPhase=a.phase
   else{
     const gap=arc(TAU*(a.phase-c.armPhase))/TAU
     c.armPhase=(c.armPhase+clamp(gap,-.28*h,1.13*h)+1)%1
   }
 }
}
function rng32(seed){
 let s=seed|0
 return ()=>{s=(s+0x6d2b79f5)|0;let n=Math.imul(s^s>>>15,1|s);n^=n+Math.imul(n^n>>>7,61|n);return ((n^n>>>14)>>>0)/4294967296}
}

// Plan units are metres. The geometry index tests rounded corners of oriented rectangles.
const U=.28, SX=261,SY=-63, nx=282,ny=344,steps=[1,nx,-1,-nx,nx+1,nx-1,-nx-1,1-nx]
const rad=.25,dsq=(x,y)=>x*x+y*y,sq=(a,b)=>dsq(a[0]-b[0],a[1]-b[1])
const V=(x,y)=>({x,y})
function inside(p,x,y){
 let b=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const u=p[i],v=p[j]
  if((u[1]>y)!==(v[1]>y)&&x<((v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0]))b=!b
 }
 return b
}
function buildNav(d,key){
 const objects=[],boxes=Array.from({length:90*103},()=>[]),bins=Array.from({length:90*103},()=>[])
 const bin=(x,y)=>Math.floor(x-256)+Math.floor(y+66)*90
 const [x0,y0,x1,y1]=d.limits
 function add(x,y,w,h,a,type,id){
   const c=Math.cos(a),s=Math.sin(a),k={x,y,u:w/2,v:h/2,c,s,type,id}
   objects.push(k)
   const dx=(Math.abs(w*c)+Math.abs(h*s))*.5+.76,dy=(Math.abs(w*s)+Math.abs(h*c))*.5+.76
   for(let j=Math.floor(y-dy);j<=y+dy;j++)for(let i=Math.floor(x-dx);i<=x+dx;i++)boxes[bin(i,j)]?.push(k)
 }
 for(let [k,x,y,w,h,a,,id]of d.items)add(x,y,w,h,a,k,id)
 for(const p of d.cores)for(let j=0;j<p.length;j++){
   let [x,y]=p[j],[a,b]=p[(j+1)%p.length]
   add((x+a)/2,(y+b)/2,Math.hypot(x-a,y-b),.025,Math.atan2(y-b,a-x),'core',null)
 }
 for(let i=0;i<d.chairs.length;i++){
   let [x,y,a]=d.chairs[i];add(x,y,.43,.44,a,'chair',i)
 }
 const chairs=d.chairs.length
 function free(x,y,r=.258,owner=-1){
   if(x<x0+r||y<y0+r||x>x1-r||y>y1-r)return false
   let row=boxes[bin(x,y)]
   for(let i=0;i<row.length;i++){
    const k=row[i];if(k.type==='chair'&&k.id===owner)continue
    const a=x-k.x,b=y-k.y,l=Math.abs(k.c*a-k.s*b)-k.u,t=Math.abs(k.s*a+k.c*b)-k.v
    if(l>=r||t>=r)continue
    if(l<=0||t<=0||l*l+t*t<r*r)return false
   }
   return true
 }
 function line(x,z,y,w,r=.26,id=-1){
   let n=Math.max(1,Math.ceil(Math.hypot(y-x,w-z)/.099))
   for(let i=1;i<=n;i++)if(!free(x+(y-x)*i/n,z+(w-z)*i/n,r,id))return false
   return true
 }
 const grid=(x,y)=>Math.round((x-SX)/U)+nx*Math.round((y-SY)/U),gx=i=>SX+(i%nx)*U,gy=i=>SY+Math.floor(i/nx)*U
 const total=nx*ny,mask=new Uint8Array(total),ids=new Int32Array(total),queue=new Int32Array(total)
 for(let i=0;i<total;i++){
   let x=gx(i),y=gy(i)
   if(!free(x,y,.279)||!inside(d.boundary,x,y))continue
   let busy=false;for(let j=0;j<d.cores.length;j++)if(inside(d.cores[j],x,y)){busy=true;break}
   if(!busy)mask[i]=1
 }
 let largest=[],regions=[]
 for(let k=0;k<total;k++){
   if(mask[k]!==1)continue
   let n=1;queue[0]=k;mask[k]=2
   for(let i=0;i<n;i++){
    let a=queue[i]
    for(let j=0;j<4;j++){
     let b=a+steps[j]
     if(mask[b]===1){mask[b]=2;queue[n++]=b}
    }
   }
   if(n>largest.length)largest=queue.slice(0,n)
   if(n>230)regions.push([n,gx(k).toFixed(1),gy(k).toFixed(1)])
 }
 mask.fill(0);ids.fill(-1)
 for(let i=0;i<largest.length;i++){ids[largest[i]]=i;mask[largest[i]]=1}
 const N=largest.length,X=Float32Array.from(largest,gx),Y=Float32Array.from(largest,gy)
 const links=new Int32Array(N*8),deg=new Uint8Array(N)
 for(let a=0;a<N;a++){
   let i=largest[a]
   for(let j=0;j<8;j++){
    let b=i+steps[j]
    if(!mask[b])continue
    if(j>3&&(!mask[i+steps[j-4]]||!mask[i+steps[(j-3)%4]]))continue
    if(!free((X[a]+gx(b))*.5,(Y[a]+gy(b))*.5,.266))continue
    links[8*a+deg[a]++]=ids[b]
   }
 }
 function nearest(x,y,r=.9,chair=-1,strict=true){
   let best=-1,err=r*r,k=grid(x,y),m=Math.ceil(r/U)
   if(ids[k]>=0&&(!strict||line(x,y,X[ids[k]],Y[ids[k]],.255,chair)))return ids[k]
   for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++){
     let a=ids[k+j*nx+i];if(a<0)continue
     let e=dsq(X[a]-x,Y[a]-y);if(e>err)continue
     if(strict&&!line(x,y,X[a],Y[a],.257,chair))continue
     err=e;best=a
   }
   return best
 }
 // Dial buckets keep per-destination flow fields cheap. Leave the half-metre
 // behind the chairs to their occupants. Prefer a through aisle passable both ways.
 const cache=new Map(),cost=new Uint8Array(N),buckets=Array.from({length:32},()=>[])
 for(let i=0;i<N;i++)cost[i]=free(X[i],Y[i],.665)?0:free(X[i],Y[i],.52)?1:free(X[i],Y[i],.411)?3:8
 function flow(node){
    let field=cache.get(node);if(field)return field
    if(node<0)throw Error('destination missing')
    field=distanceMap(N,links,deg,cost,X,Y,buckets,node)
    if(cache.size>=610)cache.delete(cache.keys().next().value)
    cache.set(node,field);return field
 }
 function insert(a){
   const k=bin(a.x,a.y)
   if(a.bin===k&&a.park===bins)return
   remove(a);bins[k].push(a);a.bin=k;a.park=bins
 }
 function remove(a){
   if(!a.park)return
   const list=a.park[a.bin],i=list.indexOf(a)
   if(i>=0){list[i]=list[list.length-1];list.pop()}
   a.park=null
 }
 function near(x,y,self,range=.54){
   const k=bin(x,y);let best=range*range,out=null
   for(let i=k-90;i<=k+90;i+=90)for(let j=i-1;j<=i+1;j++){
    let q=bins[j]
    for(let k=0;k<q.length;k++){
      let a=q[k];if(a===self)continue
      const t=dsq(a.x-x,a.y-y)
      if(t<best){best=t;out=a}
    }
   }
   return out
 }
 return {key,N,regions,objects,bins,bin,insert,remove,near,free,line,mask,grid,X,Y,ids,links,deg,flow,cache,nearest,cost}
}

function distanceMap(N,links,deg,cost,X,Y,buckets,node){
    const field=new Uint16Array(N);field.fill(65535)
    buckets[0].push(node);field[node]=0
    let pending=1,v=0
    while(pending){
      let bucket=buckets[v&31];if(!bucket.length){v++;continue}
      let k=bucket.pop();pending--
      if(field[k]!==v)continue
      let w=v+cost[k]+2
      for(let j=k*8,stop=j+deg[k];j<stop;j++){
       let a=links[j],val=w+((X[a]!==X[k]&&Y[a]!==Y[k])?1:0)
       if(field[a]>val){field[a]=val;buckets[val&31].push(a);pending++}
      }
    }
  return field
}
// Optional, local route preparation. Never blocks offline file: use. No external
// worker or assets required. An immediate cache miss uses the very same solver.
function routeWarmup(sim){
  if(typeof Worker==='undefined')return
  const requests=[]
  for(let f of Object.values(sim.frames)){
    let {N,links,deg,cost,X,Y}=f.nav,p=f.p
    let points=[...sim.active.filter(a=>a.f===f&&a.goal).map(a=>a.goal),
      ...f.shops.flatMap(s=>[...s.queue,...s.wait,s.pickup,s.home]),
      ...p.portals.flatMap(s=>[s.out,s.into]),...f.returns.flatMap(v=>v.line),
      ...p.desks.map(o=>o.seat),...p.walk,...p.pairs.flat(),...p.look,...p.seats]
    let pending=new Set()
    for(let q of points){
      if(!q)continue
      let node=f.route.anchor(q)
      if(!f.nav.cache.has(node))pending.add(node)
    }
    requests.push({key:f.key,N,links,deg,cost,X,Y,nodes:[...pending]})
  }
  function workerTask(e){
    let maps=e.data,buckets=Array.from({length:32},()=>[])
    let index=0
    function pump(){
      for(let p of maps){
        let {key,N,links,deg,cost,X,Y,nodes}=p
        for(let n of nodes.slice(index,index+4)){
          let field=distanceMap(N,links,deg,cost,X,Y,buckets,n)
          postMessage({key,n,field},[field.buffer])
        }
      }
      index+=4
      if(maps.some(p=>index<p.nodes.length))setTimeout(pump,3)
      else{postMessage(null);close()}
    }
    pump()
  }
  let url
  try{
    url=URL.createObjectURL(new Blob([distanceMap.toString(),'\nonmessage=',workerTask.toString()],{type:'text/javascript'}))
    let worker=new Worker(url)
    function end(){worker.terminate();URL.revokeObjectURL(url)}
    worker.onerror=e=>{e.preventDefault();end()}
    worker.onmessage=e=>{
      if(!e.data){end();return}
      const {key,n,field}=e.data,m=sim.frames[key].nav.cache
      if(!m.has(n)&&m.size<610)m.set(n,field)
    }
    worker.postMessage(requests)
  }catch(e){if(url)URL.revokeObjectURL(url)}
}

// The integration step is 125 ms. Reuse a bounded local search when a pedestrian
// blocks the descending direction. Navigation and drawing never use screen pixels.
const STEP=.125,bufferRadius=.537
function routing(n){
 const {ids,X,Y,grid,deg,links,near,free,line,nearest}=n
 const mark=new Uint32Array(n.N),parent=new Int32Array(n.N),stack=new Int32Array(1984)
 let stamp=0
 function anchor(p){
  if(p.node===undefined){
   p.node=nearest(p[0],p[1],1.25,p[3])
   if(p.node<0)throw Error('No approach '+p)
  }
  return p.node
 }
 function detour(a,start,f){
  const goal=a.goal,base=f[start],radius= a.blocked>1.35?25:11
  let end=start,head=0,tail=1,best=Infinity,escape=start,open=-10000
  stack[0]=start;mark[start]=++stamp;parent[start]=-1
  while(head<tail&&tail<1960){
   let u=stack[head++]
   for(let i=u*8,e=i+deg[u];i<e;i++){
    let v=links[i];if(mark[v]===stamp)continue
    mark[v]=stamp
    let x=X[v],y=Y[v],dd=dsq(x-a.x,y-a.y)
    if(dd>radius*radius*.08||dd<24&&near(x,y,a,.555))continue
    if(u===start&&!line(a.x,a.y,x,y,.264,a.chair))continue
    parent[v]=u;stack[tail++]=v
    let score=f[v]+Math.sqrt(dsq(x-goal[0],y-goal[1]))*.25
    let exitScore=Math.min(dd,7)-n.cost[v]*.9-(near(x,y,a,.81)?2:0)+.3*Math.sin((x+y)*5+a.seed)
    if(exitScore>open){escape=v;open=exitScore}
    if(score<best){best=score;end=v}
   }
   if((best<base-8&&head>65)||f[end]===0)break
  }
  if(a.blocked>=1.5&&best>base-1&&f[end]>0)end=escape
  if(end===start)return null
  let nodes=[]
  for(let j=end;j!==start;j=parent[j])nodes.push(j)
  return nodes
 }
 // Doorway priority. If the straight path is blocked for a full second,
 // search behind as well as ahead and commit to a short sidestep.
 function move(a){
   if(a.pivotX==null||dsq(a.x-a.pivotX,a.y-a.pivotY)>.49){
     a.pivotX=a.x;a.pivotY=a.y;a.jam=0;a.yielding=0
   }else a.jam=(a.jam||0)+STEP
   if(a.jam>1.25&&a.yielding<=0&&((a.id*13+Math.floor(8*a.jam))%11===0)){
      let best=-1e4,bearing=0
      for(let i=0;i<28;i++){
        let w=TAU*(i/28)+.07*a.seed,x=a.x,y=a.y,score=0
        for(let j=0;j<14;j++){
          x+=.09*Math.sin(w);y+=.09*Math.cos(w)
          if(!free(x,y,.265,a.chair)||near(x,y,a,bufferRadius))break
          score+=1
          if(free(x,y,.45))score+=.58
          if(!near(x,y,a,.67))score+=.58
        }
        score+=Math.sin(i*123.3+a.seed*2.12)*.18
        if(score>best){best=score;bearing=w}
      }
      if(best>.50){a.yielding=5+(a.id%4);a.bearing=bearing}
   }

   let g=a.goal,dx=g[0]-a.x,dy=g[1]-a.y,dist=Math.hypot(dx,dy),goal=anchor(g)
   let chair=a.chair,field=a.field||(a.field=n.flow(goal))
   let c=ids[grid(a.x,a.y)]
   if(!(c>=0))c=nearest(a.x,a.y,1.25,chair)
   if(c<0)throw Error('Stranded on grid '+[a.x,a.y,a.chair,a.id,a.state])
   let d=field[c]+Math.min(1,dist)
   if(d<a.best-.30){a.best=d;a.blocked=0}
   else a.blocked+=STEP
   let b=0,high=Math.min(dist,a.speed*STEP),doDirect=dist<1.35&&line(a.x,a.y,g[0],g[1],.258,chair)
   if(dist<.00001)return true
   if(a.blocked>=.5&&!a.via&&a.tryAt<=0&&dist>.215){
     a.via=detour(a,c,field);a.tryAt=a.via?Math.min(6,.38*a.via.length+.25):.3
   }
   a.tryAt-=STEP
   if(a.via){
    while(a.via.length&&dsq(a.x-X[a.via.at(-1)],a.y-Y[a.via.at(-1)])<.026)a.via.pop()
    if(!a.via.length||a.tryAt<0||a.frozen>1.125){a.via=null;a.tryAt=0}
   }
   if(!doDirect||a.via&&dist>.28){
    let u=c
    if(a.via){u=a.via.at(-1);if(u>=0)high=Math.min(high,Math.max(.055,Math.hypot(X[u]-a.x,Y[u]-a.y)))}
    else if(field[c]>0){
     for(let step=0;step<4;step++){
      let dest=-1,score=Infinity
      for(let i=u*8,e=i+deg[u];i<e;i++){
        let v=links[i]
        if(field[v]>=field[u])continue
        let l=field[v]+n.cost[v]+.035*Math.hypot(X[v]-g[0],Y[v]-g[1])+.2*dsq(a.x-X[v],a.y-Y[v])
        if(l<score){score=l;dest=v}
      }
      if(dest<0||step>0&&!line(a.x,a.y,X[dest],Y[dest],.272,chair))break
      u=dest
     }
    }
    dx=X[u]-a.x;dy=Y[u]-a.y;doDirect=false
   }
   b=Math.atan2(dx,dy)
   let nextX=a.x,nextY=a.y,scale=high
   let side=a.side
   if(a.yielding>0){a.yielding--;b=a.bearing;high=a.speed*STEP*.77;doDirect=false}
   let offsets=doDirect&&dist<.45?[0,.50,-.50]:[0,.46,-.52,.92,-.99,1.43,-1.43,1.86,-1.92,2.33,-2.35,2.83,-2.86,3.14]
   for(let i=0;i<offsets.length;i++){
     let ang=b+offsets[i]*side,v=i<3?scale:scale*.91,x=a.x+v*Math.sin(ang),y=a.y+v*Math.cos(ang)
     if(!free(x,y,.265,chair)||!free((a.x+x)*.5,(a.y+y)*.5,.261,chair))continue
     let other=near(x,y,a,bufferRadius)
     if(other){
       if(i===0&&!a.via){
        // Yield on the right for oncoming traffic. Never push a seated customer.
        let cross=(other.x-a.x)*Math.cos(ang)-(other.y-a.y)*Math.sin(ang)
        if(Math.abs(cross)>.09)side=cross<0?1:-1
       }
       continue
     }
     nextX=x;nextY=y;break
   }
   if(nextX===a.x&&nextY===a.y&&a.frozen>.25){
     for(let i=0;i<18;i++){
       let w=b+TAU*i/18,x=a.x+.041*Math.sin(w),y=a.y+.041*Math.cos(w)
       if(free(x,y,.264,chair)&&!near(x,y,a,bufferRadius)){nextX=x;nextY=y;break}
     }
   }
   let delta=dsq(nextX-a.x,nextY-a.y)
   if(delta>1e-10){
     a.a+=clamp(arc(Math.atan2(nextX-a.x,nextY-a.y)-a.a),-.74,.74)
     a.x=nextX;a.y=nextY;n.insert(a)
     a.frozen=0
     if(a.exitChair>=0&&free(a.x,a.y,.273,-1)){a.exitChair=-1;a.chair=-1}
   }else a.frozen+=STEP
   return dsq(a.x-g[0],a.y-g[1])<1e-9
 }
 return {move,anchor}
}

// The service station owns its FIFO, pager slots, staff and pass.
// A transfer removes an ID from the source grid before it can enter the other.
function simulation(D,P,count=420,seed=121921,audit=false){
 const random=rng32(seed),any=v=>v[Math.floor(random()*v.length)]
 const frames={},active=[],roster=[],stats={done:0,customers:new Set(),sales:0,face:0,offers:0,times:{},events:{},recent:[],transfer:{},swept:0,maxPhase:{},offices:{},passports:0,sample:[],replans:{},freeze:0,jump:0,wall:0,touch:0,over1:0,stall:0,peakWait:0,invalid:0,peakBodies:0,peakStep:0,held:0,pending:0,badId:0,visits:0}
 let time=0,acc=0,step=0,roles=0,clock=0
 const minute=P.minutesPerSecond,inc=(dict,key)=>dict[key]=(dict[key]||0)+1
 const gTime=k=>{
  let [l,m,h]=P.times[k],r=random()
  return (r<(m-l)/(h-l)?l+Math.sqrt(r*(h-l)*(m-l)):h-Math.sqrt((1-r)*(h-l)*(h-m)))/minute
 }
 function record(k,dt){
  let slot=stats.times[k]||(stats.times[k]={n:0,total:0,lo:Infinity,hi:0})
  slot.n++;slot.total+=dt*minute;slot.lo=Math.min(slot.lo,dt*minute);slot.hi=Math.max(slot.hi,dt*minute)
 }
 for(let key of ['B1','1F']){
   let p=P.floors[key],d=D[key],src={...d,items:d.items.concat(p.extras),chairs:d.chairs.concat(p.chairs)}
   let nav=buildNav(src,key)
   let f=frames[key]={key,nav,src,p,b:key==='B1',route:routing(nav),total:0,dirty:[],moves:[],jobs:[],pairs:[],line:[],shops:[],desks:[],open:[],returns:[],visits:[]}
   for(let q of p.counters.flatMap(v=>[...v.queue,...v.wait,v.pickup,v.staff,v.home]).filter(Boolean).concat(p.desks.map(v=>v.staff))){
     const j=nav.grid(q[0],q[1])
     for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
       let i=nav.ids[j+y*nx+x];if(i<0)continue
       const dd=dsq(nav.X[i]-q[0],nav.Y[i]-q[1])
       if(dd<.3721)nav.cost[i]=Math.max(nav.cost[i],dd<.21?10:5)
     }
   }
   f.shops=p.counters.map(o=>({...o,f,fifo:[],approach:0,waiting:[],ready:[],order:null,pass:null}))
   f.desks=p.desks.map(o=>({...o,f}))
   f.pairs=p.pairs.map(pair=>({pair,list:[]}))
   f.open=p.seats.map(q=>({q}));f.returns=p.returns.map(q=>{
     let line=[q]
     for(let j=1;j<P.returnCapacity;j++){
        let z=q[1]-.76*j*Math.cos(q[2])
        if(!nav.free(q[0],z,.285)||!nav.line(q[0],q[1],q[0],z,.269))break
        line.push([q[0],z,q[2],-1])
     }
     return {q,fifo:[],line}
   })
   f.visits=p.look.map(q=>({q}));f.moves=p.portals.map(o=>({...o,f}))
   register6(f)
 }
 function spawn(a,f,p){
   a.floor=f.key;a.f=f;f.total++;a.a=a.pa=a.ra=p[2];a.x=a.px=a.rx=p[0];a.y=a.py=a.ry=p[1]
   a.chair=p[3]??-1;a.exitChair=-1;a.foot=null;a.four=null;a.pull4=null;a.motion4=null;a.actor4=null;a.goal=null;a.frozen=a.blocked=0;a.walk=0
   f.nav.insert(a)
 }
 function make(f,role,q,s){
   let a={id:roster.length+1,role,shop:s?.id,station:s,pose:10,blend:1,state:'idle',due:Infinity,side:1,target:null,goal:null,task:null,seatH:.451}
   dress(a,role,role==='chef'?'C':role==='server'?'B':'A',random)
   spawn(a,f,q)
   active.push(a);roster.push(a)
   return a
 }
 function go(a,to,p,pose=10){
   if(!p)throw Error(to+' missing')
   a.state=to;a.goal=p;a.due=Infinity;a.pose=pose;a.target=null;a.best=Infinity;a.via=null;a.field=null
   a.frozen=a.blocked=a.tryAt=0;a.depart=time;a.blend=1
   if(a.chair<0&&p[3]>=0)a.chair=p[3]
 }
 function stop(a,k,pose=10,dt=null){
   a.state=k;a.pose=pose;a.target=null;a.blend=1;a.goal=null;a.field=null;a.since=time
   a.due=dt===null?Infinity:time+dt
 }
 function timed(a,k,pose,staff){
   let s=gTime(k)
   stop(a,k,pose,s);a.record=k
   if(staff){
     inc(stats.offices,staff.shop+'/'+k)
     a.a=Math.atan2(staff.x-a.x,staff.y-a.y);staff.a=a.a+PI
     let mid=[(a.x+staff.x)*.5,(a.y+staff.y)*.5,1.105]
     let hand=['pay','bag','pickup'].includes(k)
     stop(staff,'at_'+k,hand?(k==='pay'?20:12):15,s)
     if(hand){
      staff.target=a.target=mid
      let x=staff.x-a.x,y=staff.y-a.y
      stats.offers++
      if(Math.cos(a.a-staff.a)<-.98&&(Math.sin(a.a)*x+Math.cos(a.a)*y)>.48&&Math.hypot(x,y)<1.76)stats.face++
     }
   }
 }
 function idleStaff(a){
  stop(a,a.role==='chef'?'cook':'ready',a.role==='chef'?17:10)
 }
 function freeSlot(arr,nav,x,y,range=0,filter=null){
   if(!arr.length)return null
   let start=Math.floor(random()*arr.length),best=null,score=1e9
   for(let i=0;i<arr.length;i++){
     let v=arr[(start+i)%arr.length],p=v.q||v.seat||v
     if(v.owner||filter&&!filter(v)||nav.near(p[0],p[1],null,.56))continue
     if(!range)return v
     let s=dsq(p[0]-x,p[1]-y)+random()*range
     if(s<score){best=v;score=s}
   }
   return best
 }
 function book(a,v){a.slot=v;v.owner=a}
 function release(a){if(a.slot){a.slot.owner=null;a.slot=null}}
 function leaveChair(a){
   if(a.chair>=0){a.exitChair=a.chair}
 }
 function walk(a){
   let v=freeSlot(a.f.p.walk,a.f.nav,a.x,a.y,115, q=>dsq(q[0]-a.x,q[1]-a.y)>10)
   if(!v){stop(a,'rest',10,.75+random());return}
   book(a,v);go(a,'stroll',v,a.hasBag?21:10)
 }
 function look(a){
  let v=freeSlot(a.f.visits,a.f.nav,a.x,a.y,100,q=>dsq(q.q[0]-a.x,q.q[1]-a.y)>1.7)
  if(!v)return false
  book(a,v);go(a,'browse',v.q);return true
 }
 function consult(a){
   let v=freeSlot(a.f.desks,a.f.nav,a.x,a.y,260)
   if(!v)return false
   book(a,v);go(a,'fitting',v.seat);return true
 }
 function chat(a){
   let f=a.f
   let s=f.pairs.find(t=>t.list.length===1&&t.list[0]!==a&&dsq(t.pair[1][0]-a.x,t.pair[1][1]-a.y)<310)
   if(!s)s=f.pairs.find(t=>!t.list.length&&dsq(t.pair[0][0]-a.x,t.pair[0][1]-a.y)<260)
   if(!s)return false
   a.pair=s;go(a,'meet',s.pair[s.list.length]);s.list.push(a);return true
 }
 function queue(a,force){
   if(P.schedule==='day'&&((P.open+time*minute)%1440<P.open||(P.open+time*minute)%1440>=P.last))return false
   let s=force,best=1e6
   if(!s)for(let o of a.f.shops){
     if(o.fifo.length+o.approach>=o.queue.length)continue
     let p=o.queue[o.fifo.length],q=Math.hypot(p[0]-a.x,p[1]-a.y)+(o.fifo.length+o.approach)*3.2+random()*14
     if(q<best){s=o;best=q}
   }
   if(!s)return false
   a.s=s;a.phaseJob=0;a.hasBag=false;a.chain=1
   s.approach++;go(a,'approach',s.queue.at(-1))
   return true
 }
 function nextInLine(s){
   for(let i=0;i<s.fifo.length;i++){
    let a=s.fifo[i];if(a===s.order)continue
    let v=s.queue[i]
    if(a.goal===v||dsq(v[0]-a.x,v[1]-a.y)<1e-9&&a.state==='line')continue
    go(a,'queue',v)
   }
 }
 function lineTick(s){
   let a=s.fifo[0]
   if(!s.order&&a?.state==='line'&&(!s.f.b||s.wait.some(p=>!p.owner))){
     s.order=a
     let k=s.sequence[0]
     timed(a,k,k==='pay'?13:15,s.cash)
   }
   if(!s.pass&&s.ready.length){
     let a=s.pass=s.ready.shift()
     release(a);go(a,'collect',s.pickup)
   }
 }
 function checkOut(a){
   let s=a.s
   s.order=null;s.fifo.shift();nextInLine(s)
   if(!s.f.b){
    a.hasBag=a.state==='bag';if(a.hasBag)stats.sales++
    a.s=null;a.chain=0;return decide(a,'sold')
   }
   a.chain|=4
   let q=s.wait.find(p=>!p.owner)
   if(!q)throw Error('reserved pager lost')
   book(a,q);go(a,'findBell',q)
 }
 function findSeat(a){
  let v=freeSlot(a.f.open,a.f.nav,a.x,a.y,380)
  if(!v){stop(a,'seatWait',14,1);return}
  book(a,v);go(a,'toSeat',v.q,14)
 }
 function rackLine(o){
  o.fifo.forEach((a,i)=>{
    if(a.state==='giveBack')return
    let q=o.line[i]
    if(a.goal===q||a.state==='rackWait'&&dsq(a.x-q[0],a.y-q[1])<1e-8)return
    go(a,'return',q,14)
  })
 }
 function returnTray(a){
   let inSeat=a.chair>=0&&a.exitChair<0
   stop(a,'returnWait',inSeat?11:14)
   a.f.dirty.push(a)
 }
 function dispatch(f){
  // Wait at the reserved seat until an actual tray-return position is free.
  // FIFO prevents one customer losing out on repeated random retries.
  while(f.dirty.length){
   let a=f.dirty[0],best=1e6,rack=null
   for(let o of f.returns){
    if(o.fifo.length>=o.line.length)continue
    let q=o.line[o.fifo.length]
    let score=Math.hypot(q[0]-a.x,q[1]-a.y)+2.8*o.fifo.length
    if(score<best){best=score;rack=o}
   }
   if(!rack)return
   f.dirty.shift()
   if(a.slot){
    if(random()<.8)requestService(a,'clean')
    leaveChair(a);release(a)
   }
   a.rack=rack;rack.fifo.push(a);rackLine(rack)
  }
 }
 function requestService(a,kind){
   let f=a.f,seat=a.slot.q
   let node=f.route.anchor(seat),q=[f.nav.X[node],f.nav.Y[node],0,-1]
   if(sq(q,seat)<.55**2)return
   q[2]=Math.atan2(seat[0]-q[0],seat[1]-q[1])
   if(f.jobs.length<24)f.jobs.push({q,seat,kind,for:a.id,deadline:time+(kind==='clean'?66:32)})
 }
 function serverTick(a){
   let f=a.f,s=a.station
   while(f.jobs.length){
     let j=f.jobs.shift()
     if(time>j.deadline||j.kind==='serve'&&roster[j.for-1].state!=='eat')continue
     if(f.nav.near(j.q[0],j.q[1],a,.55))continue
     a.job=j;go(a,'serverWalk',j.q,j.kind==='serve'?14:10);return
   }
   if(dsq(a.x-s.home[0],a.y-s.home[1])>.1)go(a,'home',s.home)
   else stop(a,'idle',17,1+random()*2)
 }
 function transfer(a,main,port){
  let f=a.f,opts=f.moves.filter(q=>(q.type==='main')===main&& !q.owner)
  let best=Infinity,v=port
  if(!v)for(let q of opts){
    let k=dsq(a.x-q.out[0],a.y-q.out[1])+240*random()
    if(k<best){best=k;v=q}
  }
  if(!v||v.owner)return false
  book(a,v);go(a,'gate',v.out,a.hasBag?21:10);return true
 }
 function ride(a){
   let f=a.f,q=a.slot,main=q.type==='main'
   a.transit={from:f.key,port:q.id,type:q.type,to:main?f.key:f.b?'1F':'B1',id:a.id}
   release(a);f.nav.remove(a);f.total--;a.floor=main?'OUT':'MOVE';a.f=null
   stop(a,main?'outside':'ride',10,gTime(main?'outside':'ride'))
   inc(stats.events,'depart_'+q.type)
 }
 function enter(a){
   let t=a.transit,f=frames[t.to],q=f.moves.find(q=>q.id===t.port),p=q.into
   if(f.nav.near(p[0],p[1],null,.705)){a.due=time+STEP;return}
   if(t.id!==a.id||a.park)stats.badId++
   spawn(a,f,p)
   inc(stats.transfer,t.from+'>'+t.to+' '+t.type)
   stats.recent.unshift([a.id,t.port,t.from,t.to,time]);stats.recent.length=Math.min(stats.recent.length,12)
   if(stats.sample.length<30)stats.sample.push([a.id,t.port,t.from,t.to,time])
   a.transit=null;a.chain=0;a.hasBag=false
   if(f.b&&queue(a))return
   walk(a)
 }
 function decide(a,why){
   release(a)
   let f=a.f,r=random(),quota=(f.total-f.staff)/count,rate=clamp(.17+(quota-.5)*1.2,.02,.55)
   if(why!=='arrive'&&r<rate&&transfer(a,false))return
   if(!f.b&&random()<(why==='sold'?.25:.08)&&transfer(a,true))return
   if(random()<.15&&chat(a))return
   if(f.b){
     if(why!=='meal'&&random()<.64&&queue(a))return
   }else{
     if(random()<.19&&consult(a))return
     if(why!=='sold'&&random()<(why==='look'?.63:.30)&&queue(a))return
     if(random()<.74&&look(a))return
   }
   walk(a)
 }
 function arrive(a){
   let last=a.state
   a.a=a.goal[2];a.goal=null;a.field=null;a.via=null;a.blocked=a.frozen=0;a.pivotX=null;a.yielding=0
   let s=a.s
   switch(last){
    case 'approach':
      s.approach--;go(a,'queue',s.queue[s.fifo.length]);s.fifo.push(a);break
    case 'queue':stop(a,'line');break
    case 'findBell':timed(a,'bell',19);break
    case 'collect':timed(a,'pickup',20,s.cook);break
    case 'toSeat':
     timed(a,'eat',18);a.chain|=32
     if(random()<.34)requestService(a,'serve');break
    case 'return':if(a.rack.fifo[0]===a)timed(a,'giveBack',14);else stop(a,'rackWait',14);break
    case 'meet':
     stop(a,'waitPair',10,11)
     if(a.pair.list.length===2&&a.pair.list.every(v=>v.state==='waitPair')){
       let [u,v]=a.pair.list,dt=gTime('chat')
       for(let m of [u,v]){stop(m,'chat',15,dt);m.record='chat'}
     }
     break
    case 'browse':timed(a,'look',19);break
    case 'fitting':timed(a,'consult',11,a.slot.agent);break
    case 'stroll':timed(a,'view',10);break
    case 'gate':ride(a);break
    case 'serverWalk':{
     let k=a.job.kind
     if(k==='serve'&&roster[a.job.for-1].state!=='eat')return serverTick(a)
     if(k==='clean'&&a.f.nav.near(a.job.seat[0],a.job.seat[1],a,.44))return serverTick(a)
     timed(a,k,k==='serve'?12:17)
     if(k==='serve')a.target=[a.job.seat[0],a.job.seat[1],.94]
     break
    }
    case 'home':stop(a,'idle',17,.4+random());break
    default:throw Error('unknown destination '+last)
   }
 }
 function split(a){
  if(!a.pair)return
  let pair=a.pair;pair.list=pair.list.filter(b=>b!==a);a.pair=null
  let b=pair.list[0]
  if(b&&b.state!=='chat'){b.pair=null;pair.list=[];walk(b)}
 }
 function finished(a){
   let s=a.s,k=a.state
   if(a.record===k){record(k,time-a.since);a.record=null}
   inc(stats.events,k)
   if(k==='ride'||k==='outside')return enter(a)
   if(a.role==='server')return serverTick(a)
   if(a.role!=='guest')return idleStaff(a)
   switch(k){
    case 'order':a.chain|=2;return timed(a,s.sequence[1],13,s.cash)
    case 'pay':if(!s.f.b)return timed(a,s.sequence[1],20,s.cash)
    case 'bag':case 'help':return checkOut(a)
    case 'bell':a.chain|=8;s.ready.push(a);return stop(a,'passWait',19)
    case 'pickup':a.chain|=16;s.pass=null;a.s=null;return findSeat(a)
    case 'seatWait':return findSeat(a)
    case 'eat':return returnTray(a)
    case 'giveBack':a.rack.fifo.shift();rackLine(a.rack);a.rack=null;if(a.chain===63){stats.done++;stats.customers.add(a.id)}
       a.chain=0;return decide(a,'meal')
    case 'consult':leaveChair(a);break
    case 'waitPair':case 'chat':split(a);break
   }
   decide(a,k)
 }
 // A changed intention releases its resources. Log these separately from stalls.
 function retry(a){
   let k=a.state,s=a.s
   inc(stats.replans,k)
   if(k==='approach'){s.approach--;a.s=null;a.chain=0}
   if(k==='queue'){s.fifo=s.fifo.filter(b=>b!==a);nextInLine(s);a.s=null;a.chain=0}
   if(k==='meet')split(a)
   if(k==='fitting'||k==='toSeat')leaveChair(a)
   if(k==='collect'){return go(a,'collect',s.pickup)}
   if(k==='findBell'){return timed(a,'bell',19)}
   release(a)
   if(k==='return'){let o=a.rack,place=o.fifo.indexOf(a);o.fifo.splice(place,1);rackLine(o);a.rack=null}
   if(k==='return')return returnTray(a)
   if(k==='toSeat'){
     if(a.chair>=0&&a.f.nav.free(a.x,a.y,.26)){a.chair=a.exitChair=-1}
     if(a.chair<0)return findSeat(a)
   }
   if(a.role==='server')return serverTick(a)
   walk(a)
 }
 function tick(){
   time=(++step)*STEP
   for(let a of active){
    a.px=a.x;a.py=a.y;a.pa=a.a;a.prevChair=a.chair
    if(a.goal){
      if(a.state==='findBell'&&a.blocked>.375&&dsq(a.x-a.goal[0],a.y-a.goal[1])<.1225||a.state==='approach'&&dsq(a.x-a.goal[0],a.y-a.goal[1])<7.84||a.f.route.move(a))arrive(a)
      else{
        if(a.frozen>stats.freeze)stats.freeze=a.frozen
        if(a.frozen===10)stats.stall++
        if(a.blocked>6.75||a.frozen>3.25)retry(a)
      }
    }else if(a.due<=time)finished(a)
   }
   for(let f of [frames.B1,frames['1F']]){
    for(let o of f.shops)lineTick(o)
    if(f.b)dispatch(f)
    stats.peakBodies=Math.max(stats.peakBodies,f.total)
   }
   if(step%8===0)numeric()
   else if(frames.B1.total!==ledger.B1.total||frames['1F'].total!==ledger['1F'].total)numeric(false)
   if(audit)check()
 }
 function check(){
   let nb=0,nf=0
   for(let a of active){
     if(!a.f){if(a.park)stats.badId++;continue}
     stats.visits++
     if(a.f.b)nb++;else nf++
     let n=a.f.nav
     let delta=Math.hypot(a.px-a.x,a.py-a.y)
     stats.peakStep=Math.max(delta,stats.peakStep)
     if(!Number.isFinite(delta)||delta>.168)stats.jump++
     if(!n.free(a.x,a.y,.25,a.chair)||!n.free((a.px+a.x)/2,(a.py+a.y)/2,.25,a.prevChair>=0?a.prevChair:a.chair)){if(stats.wall<3)console.log("wall",a.id,a.state,a.chair,a.prevChair,a.x,a.y,a.px,a.py);stats.wall++}
     if(delta>0){
       let h=n.bin(a.x,a.y)
       for(let k=h-90;k<=h+90;k+=90)for(let j=k-1;j<=k+1;j++){
         let bin=n.bins[j]
         for(let o of bin){
          if(a===o||dsq(a.x-o.x,a.y-o.y)>.67)continue
          const x=a.px-o.px,y=a.py-o.py,dx=a.x-o.x-x,dy=a.y-o.y-y
          let t=clamp(-(x*dx+y*dy)/Math.max(1e-9,dx*dx+dy*dy))
          if(dsq(x+t*dx,y+t*dy)<.25){if(stats.swept<2)console.log('sweep',a.id,o.id,a.state,o.state,Math.hypot(x,y),Math.hypot(a.x-o.x,a.y-o.y));stats.swept++}
         }
       }
     }
     if(n.near(a.x,a.y,a,.5)){stats.touch++;a.hit=(a.hit||0)+1;if(a.hit===9)stats.over1++}else a.hit=0
     if(a.role==='guest'){
       if(a.waitMode!==a.state){a.waitMode=a.state;a.waitClock=time}
       stats.maxPhase[a.state]=Math.max(stats.maxPhase[a.state]||0,time-a.waitClock)
       if(!a.origin||a.origin[2]!==a.floor||dsq(a.x-a.origin[0],a.y-a.origin[1])>.07)a.origin=[a.x,a.y,a.floor,time]
       if(time-a.origin[3]>stats.held){stats.held=time-a.origin[3];stats.heldReason=[a.id,a.state,a.floor]}
       if(['returnWait','passWait','rackWait','line'].includes(a.state)){
         if(!a.waiting)a.waiting=time
         if(time-a.waiting>stats.pending){stats.pending=time-a.waiting;stats.pendingReason=[a.id,a.state,a.floor]}
       }else a.waiting=0
     }
     if(a.goal){
       if(!a.lock||dsq(a.x-a.lock[0],a.y-a.lock[1])>.15)a.lock=[a.x,a.y,time]
       if(time-a.lock[2]===30){stats.invalid++;if(audit===2&&stats.invalid<8)console.log('lock',a.id,a.state,a.x,a.y,a.goal.slice(0,2))}
       stats.peakWait=Math.max(stats.peakWait,time-a.lock[2])
     }else a.lock=null
   }
   if(step%8===0){
    stats.passports++
    if(new Set(roster.map(a=>a.floor).filter(k=>k!=='MOVE'&&k!=='OUT')).size!==22||new Set(roster.map(a=>a.id)).size!==3000||roster.some(a=>!a.floor)||Object.values(ledger).reduce((n,e)=>n+e.total,0)!==3000)stats.badId++
   }
   if(nb!==frames.B1.total||nf!==frames['1F'].total||roster.length!==3000)stats.badId++
 }
 const ledger={},activities=['walk','shop','look','rest','pay','work','eat']
 function numeric(update=true){
   for(let k in ledger){ledger[k].total=0;ledger[k].tasks={}}
   for(let a of roster){
     let m=ledger[a.floor]||(ledger[a.floor]={total:0,tasks:{}})
     if(update&&a.number&&time>=a.next){a.state=a.role==='staff'?'work':any(activities);a.next=time+3+random()*47}
     m.total++;inc(m.tasks,a.state)
   }
 }
 function init(){
   for(let f of Object.values(frames)){
    for(let s of f.shops){
      s.cash=make(f,s.id==='INFO'?'guide':'cash',s.staff,s);idleStaff(s.cash)
      if(f.b){
       s.cook=make(f,'chef',s.chef,s);idleStaff(s.cook)
       s.server=make(f,'server',s.home,s);s.server.due=2+random()*5
      }
    }
    for(let s of f.desks){s.agent=make(f,'beauty',s.staff,s);idleStaff(s.agent)}
    f.staff=f.total
   }
   roles=active.length
   for(let f of Object.values(frames)){
    const target=f.b?Math.round(count*.53):count-Math.round(count*.53)
    let left=target,guest=(q)=>{left--;return make(f,'guest',q)}
    for(let s of f.shops){
     let k=(count<100?+(s===f.shops[0])*2+1:f.b?3+~~(random()*3):s.id==='B5'?5:1+~~(random()*4))
     for(let i=0;i<Math.min(s.queue.length,k)&&left>0;i++){
      let a=guest(s.queue[i]);a.s=s;s.fifo.push(a);a.chain=1;stop(a,'line')
     }
     lineTick(s)
    }
    if(count>=100){
     for(let s of f.desks){
      let a=guest(s.seat);book(a,s);timed(a,'consult',11,s.agent);a.preseated=true
     }
     for(let o of f.pairs.slice(0,f.b?7:12)){
      let dt=.1+gTime('chat')
      for(let p of o.pair){let a=guest(p);o.list.push(a);a.pair=o;stop(a,'chat',15,dt)}
     }
     let full=f.b?f.open:f.visits,slots=Math.floor(target*(f.b?.42:.35))
     for(let j=0;j<slots&&left>0;j++){
       let v=freeSlot(full,f.nav,0,0);if(!v)break
       let a=guest(v.q);book(a,v)
       if(f.b){stop(a,'eat',18,3+random()*gTime('eat'));a.since=-1}
       else stop(a,'look',19,.25+random()*gTime('look'))
     }
    }
    for(let portal of f.moves){
      if(left<=0)break
      let a=guest(portal.into);walk(a)
    }
    while(left>0){
      let i=~~(random()*f.nav.N),x=f.nav.X[i],y=f.nav.Y[i]
      if(!f.nav.free(x,y,.39)||f.nav.near(x,y,null,.84))continue
      let a=guest([x,y,random()*TAU]);decide(a,'arrive')
    }
   }
   let others=['B5','B4','B3','B2',...Array.from({length:16},(_,i)=>(i+2)+'F')]
   while(roster.length<3000){
    let id=roster.length+1
    roster.push({id,floor:others[(id+Math.floor(id/others.length))%others.length],number:true,role:id%10?'guest':'staff',state:'',next:0})
   }
   numeric()
 }
 function interpolate(f,dt,alpha){
   for(let a of active){
    if(a.f!==f)continue
    let x=lerp(a.px,a.x,alpha),y=lerp(a.py,a.y,alpha)
    // The logical timetable is untouched. Begin rising before the reservation
    // expires. No incoming queue state can zero a partly seated pose.
    const seated=a.state==='eat'||a.state==='consult'
    // Two independent timelines: flex the spine before loading/unloading the seat.
    // One timer drives both feet, hip, arms, head and the visual chair offset.
    const arrival=seated?(a.since<0||a.preseated&&a.since===0?99:Math.max(0,clock-a.since)):99
    const leftSeat=seated?Math.max(0,a.due-clock):99
    const down=ramp4((arrival-.043)/1.12),up=ramp4((leftSeat-.126)/1.37)
    const sit=seated?Math.min(down,up):0
    const foldDown=ease4(arrival/.55)*ease4((1.18-arrival)/.55)
    const foldUp=ease4((1.64-leftSeat)/.535)*ease4((leftSeat-.06)/1.022)
    a.fold5=seated?Math.max(foldDown,foldUp):0
    a.free5=seated?Math.max(ease4((1.31-arrival)/.42),ease4((1.88-leftSeat)/.38)):0
    a.left6=leftSeat;a.lift5=seated&&leftSeat<1.65
    a.exit5=seated?foldUp:0
    a.back5=seated?foldDown:0
    if(!a.motion4||dt>.32||clock-a.motion4.t>.32)a.sit4=sit
    else a.sit4+=clamp(sit-a.sit4,-1.14*dt,1.10*dt)
    if(a.state==='returnWait'&&a.sit4<.01)a.pose=14
    // A physical chair cannot share the standing footprint. Only the visual
    // path ducks around its edge. The booked anchor and business clock stay put.
    let j=a.chair>=0?a.chair:a.pull4?.index
    if(j>=0){
       let q=f.src.chairs[j],si=Math.sin(q[2]),co=Math.cos(q[2])
       let dx=x-q[0],dz=y-q[1],edge=dx*co-dz*si,back=-dx*si-dz*co
       let distance=Math.hypot(dx,dz)
       if(distance<1.01){
         if(!a.pull4||a.pull4.index!==j)a.pull4={index:j,side:edge<0?-1:1}
         const o=a.pull4,s=a.sit4
         if(seated&&s>.95)o.side=0
         if(!o.side&&!seated&&a.goal)o.side=(a.goal[0]-x)*co-(a.goal[1]-y)*si<0?-1:1
         const away=ease4((1.01-distance)/.33)
         const side=o.side*away*ease4((.74-s)/.68)
         const lateral=-side*.115
         const depth=away*(.032+.36*ease4((.91-s)/.68))
         o.dx=co*lateral-si*depth;o.dz=-si*lateral-co*depth
         const around=f.b?side*ease4((back-.067)/.25)*Math.max(0,.19-Math.abs(edge))*ease4((edge*o.side+.12)/.12):0
         x+=co*around;y-=si*around
       }else a.pull4=null
    }
    updateMotion(a,x,y,dt,alpha,clock)
    const c=a.motion4
    const mode=beat6(a,clock)
    if(a.state==='serve'&&a.job){
       const guest=roster[a.job.for-1]
       if(!guest.service6||guest.service6.start!==a.since)
         guest.service6={start:a.since,end:a.due+.35,who:a}
    }
    if(c.mode!==mode){
      c.poseStart=clock
      c.duration=mode===22||mode===19?.25:mode===18||mode===16?.4:.30
      if(!c.channels){
        c.channels=Float64Array.from(poses[mode].flat())
        c.from=c.channels.slice()
      }else c.from.set(c.channels)
      c.mode=mode
    }
    a.pose=mode
    const t=ease4((clock-c.poseStart)/c.duration)
    if(c.lastMix!==1||t!==1){
      const p=poses[mode]
      for(let j=4;j<16;j++)c.channels[j]=lerp(c.from[j],p[j>>2][j&3],t)
    }
    c.lastMix=t
    if(a.target){
       const dur=Math.max(.01,a.due-a.since),t=clamp(clock-a.since,0,dur),u=t/dur
       const get=mode===20, transfer=a.state==='serve'?.81:.50
       const meet=dur*transfer
       const cue=clock-a.since+.104
       const ready=Math.min(.18,(meet+.104)*.29)
       if(!get){
         a.release5=a.since+meet
         a.both5=a.state.includes('pickup')
         a.parcel5=a.state.includes('bag')
       }
       const hold=mode===20||a.state==='serve'?.035:.006
       const exit=get?Math.min(.40,.44*dur):.225
       // The trunk starts first. The object stays put through the shared frame.
       a.turn5=ease4(cue/Math.min(.30,meet*.64))*ease4((meet+Math.min(.55,dur-meet)-t)/Math.min(.46,dur-meet))
       const enter=ease4((cue-ready)/Math.max(.085,Math.min(.69,meet+.104-.107)-ready))
       const retract=ease4((t-meet-hold)/exit)
       a.offer5=enter*(1-retract)
       a.blend=enter*(1-ease4((t-meet-.026)/exit))
       a.handover=u
    }else{
       a.turn5=a.offer5=0
       a.handover=0;a.blend=seated?a.sit4*(1-a.free5):1
    }
   }
 }
 function advance(dt,key='B1',draw=true){
   if(!(dt>=0)||!isFinite(dt))return
   acc+=dt
   while(acc>=STEP){tick();acc-=STEP}
   clock=Math.max(0,time+acc-STEP)
   if(draw&&frames[key])interpolate(frames[key],dt,acc/STEP)
 }
 function report(){
   return {...stats,customers:stats.customers.size,clock:time,roles,count,ledger,all:roster.length,distinct:new Set(roster.map(a=>a.id)).size}
 }
 init()
 return {frames,roster,active,advance,stats,ledger,get clock(){return clock},report,roles}
}

// Only the six Life20-compatible entry points escape the enclosing IIFE.
function createEngine(T,D,P,count=420){
 let floor='B1',sim,publicList=[],batch,more={},ms=16.7
 const leases=new Map()
 let lastFloor='',lod=new Map(),debt=0,relief=0
 const control={dpr:1.25,cap:4,auto:true,level:0,locked:null,latest:[],bad:0,hide:false,measure:null,focus:null}
 const viewPos=new T.Vector3()
 const peopleScene=new T.Scene(),projection=new T.Matrix4(),frustum=new T.Frustum(),test=new T.Sphere(new T.Vector3(),1.12)
 const ready=Promise.resolve().then(()=>{
    sim=simulation(D,P,count)
    publicList=sim.roster.map(a=>({id:a.id,role:a.role,shop:a.shop||null,get floor(){return a.floor},get state(){return a.state},get x(){return a.f===sim.frames[floor]?a.rx:null},get z(){return a.f===sim.frames[floor]?a.ry:null}}))
    batch=personBatch(T,40);peopleScene.add(batch.mesh)
    sim.advance(0)
    // Do not let the first fixed tick build every active flow field in one frame.
    for(const a of sim.active){
     if(a.f&&a.goal)a.f.nav.flow(a.f.route.anchor(a.goal))
    }
    routeWarmup(sim)
 })
 function onFloor(id=floor){
    floor=id==='F1'?'1F':id
    if(sim)sim.advance(.0,floor)
    return floor
 }
 function advance(dt){if(sim)sim.advance(dt,floor)}
 function paint(renderer,camera,filter=null,quality=null){
   if(!sim||!batch)return
   const begin=performance.now()
   let here=sim.frames[floor],phone=quality==null?(innerWidth<760||matchMedia('(pointer:coarse)').matches):quality
   let ordered=[]
   camera.updateMatrixWorld()
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   if(here)for(let a of sim.active){
      if(a.f!==here||filter&&!filter(a))continue
      test.center.set(a.rx,.88,a.ry)
      if(!frustum.intersectsSphere(test))continue
      a.range=camera.position.distanceToSquared(test.center);ordered.push(a)
   }
   if(lastFloor!==floor){leases.clear();lod.clear();lastFloor=floor}
   // Focal length in logical pixels. Render buffer scale never participates in tier selection.
   let logicalH=renderer.domElement.clientHeight||renderer.domElement.height/renderer.getPixelRatio()
   const now=control.wallAt??sim.clock
   // Keep a visible high/medium switch for at least 1.5 s. The entire near
   // pool stays at four or fewer, even on the frame of a thermal cap change.
   const focal=.5*logicalH*camera.projectionMatrix.elements[5]
   for(const a of ordered){
     const h=leases.get(a.id)
     const prev=lod.get(a.id)??0
     a.hold=h&&now<h.until&&prev===h.tier?h.tier:-1
     const z=-viewPos.set(a.rx,.86*a.stature,a.ry).applyMatrix4(camera.matrixWorldInverse).z
     const px=1.72*focal*a.stature/Math.max(.1,z)
     a.screenHeight=px
     a.rank=(a.id===control.focus?1e6:px)*(prev===2?1.2:1)
     a.tier=px>=(prev===2?240:280)?2:px>=(prev>0?80:96)?1:0
     if(a.hold===2){a.tier=2;a.rank+=1e7}
     if(a.hold===1&&a.tier===2)a.tier=1
     if(z<=0)a.rank=-a.range
   }
   ordered.sort((a,b)=>b.rank-a.rank||a.id-b.id)
   ordered.length=Math.min(40,ordered.length)
   const cap=Math.min(4,Math.max(control.cap,ordered.reduce((n,a)=>n+ +(a.hold===2),0)))
   let high=0,medium=0
   for(const a of ordered)if(a.tier===2&&++high>cap)a.tier=1
   if(control.locked)ordered=control.locked
   if(control.hide)ordered=[]
   ordered.sort((a,b)=>b.tier-a.tier||b.rank-a.rank||a.id-b.id)
   high=0
   if(!control.locked)for(const a of ordered){
     const prev=lod.get(a.id)
     if(prev!==a.tier&&(prev===2||a.tier===2))
        leases.set(a.id,{tier:a.tier,until:now+1.5-1e-8})
   }
   lod.clear()
   for(const a of ordered){
     if(a.tier===2)high++
     else if(a.tier===1)medium++
     else if(a.screenHeight>=120)control.bad++
     lod.set(a.id,a.tier)
   }
   control.latest=ordered
   const n=ordered.length
   let info=batch.update(ordered,high,control.time??sim.clock,medium)
   let prep=performance.now()-begin
   let q=renderer.info.render,r=q.calls,t=q.triangles,auto=renderer.autoClear,reset=renderer.info.autoReset
   renderer.autoClear=false;renderer.info.autoReset=false
   control.measure?.begin();renderer.render(peopleScene,camera);control.measure?.end();renderer.autoClear=auto;renderer.info.autoReset=reset
   if(q.triangles-t!==info.triangles||q.calls-r!==info.calls||q.triangles-t>40000||q.calls-r>3)throw Error('Instanced draw mismatch '+[q.triangles-t,info.triangles,q.calls-r,info.calls])
   more={...info,prep,badLOD:control.bad,dpr:renderer.getPixelRatio(),nearCap:cap,triangles:q.triangles-t,calls:q.calls-r,totalCalls:q.calls,totalTriangles:q.triangles,body:n,numeric:3000-n,phone}
 }
 function outside(renderer,camera){paint(renderer,camera)}
 function frameTime(x){
    ms=ms*.91+x*.09
    if(!control.auto ||document.hidden)return false
    // Degrade pixels first. Keep mid quality independent of measured throughput.
    debt=ms>35?debt+x:Math.max(0,debt-x*2)
    relief=ms<28?relief+x:0
    let prev=control.level
    if(debt>2400)control.level=Math.min(3,prev+1)
    else if(relief>10000)control.level=Math.max(0,prev-1)
    if(prev===control.level)return false
    control.dpr=control.level?1.1:1.25
    control.cap=[4,4,3,2][control.level];debt=relief=0
    return !prev||!control.level
 }
 function stats(){
   return {...more,floor,frameMs:+ms.toFixed(2),time:sim?.clock||0,ledger:sim?.ledger,guests:count,staff:sim?.roles,meals:sim?.stats.done,sales:sim?.stats.sales,transfers:sim?.stats.transfer,recent:sim?.stats.recent,mode:P.schedule,minute:(P.open+(sim?.clock||0)*P.minutesPerSecond)%1440}
 }
 const api={ready,onFloor,advance,outside,get roster(){return publicList},stats}
 return {api,paint,control,frameTime,resetLOD(){lod.clear();leases.clear()},get sim(){return sim},get batch(){return batch}}
}

const engine=createEngine(THREE,{"B1":{"items":[["edge",264.0,-16.905,22.17,0.112,-1.5708,0.48,""],["edge",264.03,-4.9,1.84098,0.112,-1.5382,0.48,""],["edge",264.135,-3.06,1.8461,0.112,-1.48945,0.48,""],["edge",264.27,-1.68,0.92779,0.112,-1.44109,0.48,""],["edge",264.395,-0.76,0.92914,0.112,-1.43042,0.48,""],["edge",264.63,0.605,1.84166,0.112,-1.38511,0.48,""],["edge",265.015,2.41,1.85065,0.112,-1.3363,0.48,""],["edge",265.355,3.755,0.92445,0.112,-1.29695,0.48,""],["edge",265.765,5.08,1.85,0.112,-1.25759,0.48,""],["edge",266.21,6.395,0.92698,0.112,-1.21834,0.48,""],["edge",266.72,7.68,1.83848,0.112,-1.18019,0.48,""],["edge",267.465,9.37,1.85648,0.112,-1.13124,0.48,""],["edge",268.3,11.02,1.84358,0.112,-1.07318,0.48,""],["edge",269.215,12.625,1.85219,0.112,-1.03223,0.48,""],["edge",270.205,14.185,1.8444,0.112,-0.97828,0.48,""],["edge",271.28,15.685,1.84805,0.112,-0.91972,0.48,""],["edge",272.135,16.775,0.92315,0.112,-0.87745,0.48,""],["edge",272.73,17.485,0.92957,0.112,-0.86917,0.48,""],["edge",273.66,18.515,1.84665,0.112,-0.81987,0.48,""],["edge",274.95,19.835,1.84567,0.112,-0.7739,0.48,""],["edge",276.31,21.085,1.85043,0.112,-0.71273,0.48,""],["edge",277.37,21.98,0.92455,0.112,-0.67812,0.48,""],["edge",278.47,22.825,1.85,0.112,-0.6435,0.48,""],["edge",279.975,23.89,1.83883,0.112,-0.588,0.48,""],["edge",281.535,24.88,1.85734,0.112,-0.54319,0.48,""],["edge",283.145,25.79,1.84296,0.112,-0.48549,0.48,""],["edge",284.8,26.61,1.85224,0.112,-0.43467,0.48,""],["edge",286.495,27.35,1.84773,0.112,-0.38855,0.48,""],["edge",288.22,28.0,1.84054,0.112,-0.33206,0.48,""],["edge",289.98,28.56,1.8544,0.112,-0.28423,0.48,""],["edge",291.77,29.03,1.84835,0.112,-0.22923,0.48,""],["edge",293.58,29.405,1.84968,0.112,-0.17937,0.48,""],["edge",295.405,29.69,1.84567,0.112,-0.1304,0.48,""],["edge",297.24,29.88,1.84532,0.112,-0.07594,0.48,""],["edge",298.625,29.965,0.93048,0.112,-0.03225,0.48,""],["edge",300.01,29.98,1.84,0.112,0.0,0.48,""],["edge",301.855,29.935,1.85219,0.112,0.04861,0.48,""],["edge",303.7,29.795,1.84978,0.112,0.1029,0.48,""],["edge",305.535,29.56,1.8513,0.112,0.15183,0.48,""],["edge",307.35,29.225,1.84177,0.112,0.21337,0.48,""],["edge",309.145,28.8,1.84816,0.112,0.25154,0.48,""],["edge",310.92,28.285,1.85,0.112,0.3132,0.48,""],["edge",312.665,27.68,1.84459,0.112,0.35433,0.48,""],["edge",314.38,26.99,1.85408,0.112,0.41056,0.48,""],["edge",315.645,26.415,0.92574,0.112,0.45882,0.48,""],["edge",317.275,25.545,2.77016,0.112,0.50079,0.48,""],["edge",319.27,24.39,1.84228,0.112,0.5609,0.48,""],["edge",320.805,23.36,1.85648,0.112,0.62088,0.48,""],["edge",322.285,22.245,1.85068,0.112,0.67052,0.48,""],["edge",323.705,21.065,1.84288,0.112,0.71628,0.48,""],["edge",325.385,19.485,2.77189,0.112,0.7803,0.48,""],["edge",326.675,18.165,0.92098,0.112,0.84686,0.48,""],["edge",327.57,17.11,1.84629,0.112,0.87745,0.48,""],["edge",328.72,15.665,1.84805,0.112,0.91972,0.48,""],["edge",329.8,14.165,1.85,0.112,0.9738,0.48,""],["edge",330.795,12.61,1.84361,0.112,1.02945,0.48,""],["edge",331.71,11.005,1.85238,0.112,1.07576,0.48,""],["edge",332.545,9.355,1.84743,0.112,1.12894,0.48,""],["edge",333.285,7.665,1.84396,0.112,1.18727,0.48,""],["edge",333.94,5.935,1.85658,0.112,1.23031,0.48,""],["edge",334.515,4.175,1.84765,0.112,1.27986,0.48,""],["edge",335.08,1.94,2.76586,0.112,1.35213,0.48,""],["edge",335.53,-0.325,1.85443,0.112,1.40831,0.48,""],["edge",335.775,-2.16,1.84978,0.112,1.4679,0.48,""],["edge",335.9,-3.54,0.92195,0.112,1.50567,0.48,""],["edge",335.965,-5.385,2.77088,0.112,1.54553,0.48,""],["edge",336.0,-17.38,21.22,0.112,1.5708,0.48,""],["edge",335.985,-27.99,0.03,0.112,3.14159,0.48,""],["edge",335.98,-36.295,16.61001,0.112,1.56959,0.48,""],["edge",335.77,-44.6,0.44,0.112,3.14159,0.48,""],["edge",335.55,-45.975,2.75,0.112,1.5708,0.48,""],["edge",335.615,-47.35,0.13,0.112,0.0,0.48,""],["edge",335.675,-47.38,0.06083,0.112,1.73595,0.48,""],["edge",335.545,-47.855,0.92445,0.112,1.84464,0.48,""],["edge",335.265,-48.735,0.92358,0.112,1.91309,0.48,""],["edge",334.935,-49.595,0.91924,0.112,1.9614,0.48,""],["edge",334.55,-50.435,0.93022,0.112,2.03925,0.48,""],["edge",334.1,-51.245,0.92439,0.112,2.11678,0.48,""],["edge",333.585,-52.01,0.92201,0.112,2.20996,0.48,""],["edge",333.02,-52.74,0.92455,0.112,2.24892,0.48,""],["edge",332.415,-53.435,0.91967,0.112,2.32543,0.48,""],["edge",331.76,-54.085,0.92698,0.112,2.39434,0.48,""],["edge",331.055,-54.68,0.92005,0.112,2.48722,0.48,""],["edge",330.31,-55.225,0.92655,0.112,2.53264,0.48,""],["edge",329.53,-55.72,0.92282,0.112,2.61976,0.48,""],["edge",328.715,-56.155,0.92574,0.112,2.68278,0.48,""],["edge",327.875,-56.54,0.92309,0.112,2.74097,0.48,""],["edge",327.01,-56.855,0.92049,0.112,2.84389,0.48,""],["edge",326.12,-57.1,0.9265,0.112,2.90185,0.48,""],["edge",325.215,-57.285,0.92228,0.112,2.97823,0.48,""],["edge",323.84,-57.445,1.84784,0.112,3.04946,0.48,""],["edge",321.56,-57.805,2.77505,0.112,2.94208,0.48,""],["edge",319.29,-58.245,1.84968,0.112,2.96222,0.48,""],["edge",317.015,-58.63,2.76523,0.112,2.98179,0.48,""],["edge",314.275,-59.03,2.77346,0.112,3.01142,0.48,""],["edge",311.06,-59.41,3.70168,0.112,3.03332,0.48,""],["edge",307.84,-59.71,2.76724,0.112,3.06926,0.48,""],["edge",304.61,-59.89,3.70346,0.112,3.09838,0.48,""],["edge",301.375,-59.985,2.77016,0.112,3.13076,0.48,""],["edge",298.605,-59.985,2.77016,0.112,-3.13076,0.48,""],["edge",296.295,-59.935,1.85132,0.112,-3.10377,0.48,""],["edge",293.985,-59.825,2.77406,0.112,-3.08749,0.48,""],["edge",290.3,-59.54,4.61913,0.112,-3.05054,0.48,""],["edge",287.085,-59.215,1.8444,0.112,-3.01657,0.48,""],["edge",284.34,-58.83,3.69962,0.112,-2.99511,0.48,""],["edge",281.145,-58.32,2.77188,0.112,-2.96755,0.48,""],["edge",278.875,-57.89,1.84946,0.112,-2.93465,0.48,""],["edge",277.515,-57.62,0.92396,0.112,-2.96755,0.48,""],["edge",276.14,-57.45,1.84878,0.112,-3.04408,0.48,""],["edge",274.765,-57.285,0.92228,0.112,-2.97823,0.48,""],["edge",273.86,-57.1,0.9265,0.112,-2.90185,0.48,""],["edge",272.97,-56.845,0.92655,0.112,-2.82326,0.48,""],["edge",272.105,-56.52,0.92309,0.112,-2.74097,0.48,""],["edge",271.265,-56.14,0.92136,0.112,-2.69251,0.48,""],["edge",270.45,-55.71,0.92282,0.112,-2.61976,0.48,""],["edge",269.67,-55.22,0.92087,0.112,-2.54154,0.48,""],["edge",268.93,-54.67,0.92455,0.112,-2.46347,0.48,""],["edge",268.23,-54.065,0.92698,0.112,-2.39434,0.48,""],["edge",267.57,-53.42,0.91935,0.112,-2.34081,0.48,""],["edge",266.96,-52.73,0.92455,0.112,-2.24892,0.48,""],["edge",266.4,-51.995,0.92418,0.112,-2.19482,0.48,""],["edge",265.89,-51.225,0.92439,0.112,-2.11678,0.48,""],["edge",265.445,-50.415,0.92574,0.112,-2.02961,0.48,""],["edge",265.055,-49.58,0.91788,0.112,-1.9857,0.48,""],["edge",264.72,-48.72,0.92973,0.112,-1.89935,0.48,""],["edge",264.45,-47.835,0.92179,0.112,-1.83419,0.48,""],["edge",264.325,-47.37,0.04123,0.112,-1.81577,0.48,""],["edge",264.385,-47.35,0.13,0.112,0.0,0.48,""],["edge",264.45,-45.975,2.75,0.112,-1.5708,0.48,""],["edge",264.225,-44.6,0.45,0.112,3.14159,0.48,""],["edge",264.025,-39.545,10.11012,0.112,-1.56585,0.48,""],["edge",264.05,-31.24,6.5,0.112,-1.5708,0.48,""],["edge",264.025,-27.99,0.05,0.112,3.14159,0.48,""],["wall",280.035,-16.3,0.07,0.115,0.0,1.34,"B1-12"],["wall",319.965,-16.3,0.07,0.115,0.0,1.34,"B1-12"],["wall",310.465,-44.0,19.07,0.115,3.14159,1.34,"B1-12"],["wall",289.535,-44.0,19.07,0.115,3.14159,1.34,"B1-12"],["wall",280.0,-43.965,0.07,0.115,-1.5708,1.34,"B1-12"],["wall",280.0,-16.335,0.07,0.115,-1.5708,1.34,"B1-12"],["wall",320.0,-16.335,0.07,0.115,1.5708,1.34,"B1-12"],["wall",320.0,-43.965,0.07,0.115,1.5708,1.34,"B1-12"],["wall",323.5,-5.965,0.07,0.115,-1.5708,1.34,"B1-21"],["wall",323.5,18.165,0.07,0.115,-1.5708,1.34,"B1-21"],["wall",303.0,-53.78,12.36,0.115,1.5708,1.34,"B1-48"],["wall",297.0,-53.78,12.36,0.115,-1.5708,1.34,"B1-48"],["wall",277.0,-31.035,0.07,0.115,1.5708,1.34,"B1-07"],["wall",277.0,-43.965,0.07,0.115,1.5708,1.34,"B1-07"],["wall",323.0,-43.965,0.07,0.115,-1.5708,1.34,"B1-09"],["wall",323.0,-31.035,0.07,0.115,-1.5708,1.34,"B1-09"],["wall",276.465,-6.0,0.07,0.115,3.14159,1.34,"B1-14"],["wall",267.255,-6.0,6.51,0.115,3.14159,1.34,"B1-14"],["wall",332.735,-6.0,6.49,0.115,3.14159,1.34,"B1-21"],["wall",323.535,-6.0,0.07,0.115,3.14159,1.34,"B1-21"],["wall",270.365,-2.0,12.27,0.115,0.0,1.34,"B1-14"],["wall",289.3,-53.525,11.85,0.115,1.5708,1.34,"A.EV홀"],["wall",310.7,-53.525,11.85,0.115,-1.5708,1.34,"B.EV홀"],["wall",270.71,2.0,11.58,0.115,0.0,1.34,"B1-15"],["wall",286.3,-58.255,1.73,0.115,-1.5708,1.34,"A.EV홀"],["wall",286.3,-55.005,2.85,0.115,-1.5708,1.34,"A.EV홀"],["wall",286.3,-51.15,2.24,0.115,-1.5708,1.34,"A.EV홀"],["wall",286.3,-48.16,1.12,0.115,-1.5708,1.34,"A.EV홀"],["wall",313.7,-48.16,1.12,0.115,1.5708,1.34,"B.EV홀"],["wall",313.7,-51.15,2.24,0.115,1.5708,1.34,"B.EV홀"],["wall",313.7,-55.0,2.84,0.115,1.5708,1.34,"B.EV홀"],["wall",313.7,-58.245,1.73,0.115,1.5708,1.34,"B.EV홀"],["wall",325.065,18.2,3.15,0.115,3.14159,1.34,"B1-22"],["wall",315.535,18.2,0.07,0.115,3.14159,1.34,"B1-22"],["wall",271.28,6.0,10.44,0.115,0.0,1.34,"B1-16"],["wall",275.2,-52.48,9.76,0.115,1.5708,1.34,"B1-03"],["wall",324.8,-52.475,9.75,0.115,-1.5708,1.34,"B1-04"],["wall",287.75,23.02,9.64,0.115,1.5708,1.34,"S서.장애인WC"],["wall",312.25,23.015,9.63,0.115,-1.5708,1.34,"S동.장애인WC"],["wall",268.035,-31.0,0.07,0.115,0.0,1.34,"B1-07"],["wall",276.965,-31.0,0.07,0.115,0.0,1.34,"B1-07"],["wall",276.965,-44.0,0.07,0.115,3.14159,1.34,"B1-07"],["wall",268.035,-44.0,0.07,0.115,3.14159,1.34,"B1-07"],["wall",323.035,-31.0,0.07,0.115,0.0,1.34,"B1-09"],["wall",331.965,-31.0,0.07,0.115,0.0,1.34,"B1-09"],["wall",331.965,-44.0,0.07,0.115,3.14159,1.34,"B1-09"],["wall",323.035,-44.0,0.07,0.115,3.14159,1.34,"B1-09"],["wall",272.13,10.0,8.74,0.115,0.0,1.34,"B1-17"],["wall",293.345,27.4,3.59,0.115,0.0,1.34,"B1-23"],["wall",298.2,27.4,3.6,0.115,0.0,1.34,"B1-23"],["wall",301.8,27.4,3.6,0.115,0.0,1.34,"B1-24"],["wall",306.655,27.4,3.59,0.115,0.0,1.34,"B1-24"],["wall",315.5,22.345,8.29,0.115,-1.5708,1.34,"B1-22"],["wall",284.5,22.335,8.27,0.115,1.5708,1.34,"B1-20"],["wall",276.5,18.165,0.07,0.115,1.5708,1.34,"B1-18"],["wall",276.5,10.035,0.07,0.115,1.5708,1.34,"B1-18"],["wall",267.255,-17.0,6.51,0.115,0.0,1.34,"B1-10"],["wall",271.965,-17.0,0.07,0.115,0.0,1.34,"B1-10"],["wall",328.035,-17.0,0.07,0.115,0.0,1.34,"B1-11"],["wall",332.745,-17.0,6.51,0.115,0.0,1.34,"B1-11"],["wall",268.0,-13.0,8,0.115,1.5708,1.34,"W1.계단"],["wall",264.0,-13.0,8,0.115,-1.5708,1.34,"W1.계단"],["wall",270.5,-9.71,1.42,0.115,1.5708,1.34,"W1.EV"],["wall",270.5,-13.0,2.84,0.115,1.5708,1.34,"W1.EV"],["wall",270.5,-16.29,1.42,0.115,1.5708,1.34,"W1.EV"],["wall",332.0,-13.0,8,0.115,-1.5708,1.34,"E1.계단"],["wall",336.0,-13.0,8,0.115,1.5708,1.34,"E1.계단"],["wall",329.5,-16.29,1.42,0.115,-1.5708,1.34,"E1.EV"],["wall",329.5,-13.0,2.84,0.115,-1.5708,1.34,"E1.EV"],["wall",329.5,-9.71,1.42,0.115,-1.5708,1.34,"E1.EV"],["wall",289.335,-47.6,0.07,0.115,0.0,1.34,"B1-05"],["wall",296.965,-47.6,0.07,0.115,0.0,1.34,"B1-05"],["wall",303.035,-47.6,0.07,0.115,0.0,1.34,"B1-13"],["wall",310.665,-47.6,0.07,0.115,0.0,1.34,"B1-13"],["wall",322.43,30.0,7.14,0.115,3.14159,1.34,"B1-36"],["wall",269.0,-51.165,7.13,0.115,-1.5708,1.34,"B1-03"],["wall",331.0,-51.16,7.12,0.115,1.5708,1.34,"B1-04"],["wall",283.2,-51.15,7.1,0.115,-1.5708,1.34,"A.EV"],["wall",316.8,-51.15,7.1,0.115,1.5708,1.34,"B.EV"],["wall",336.0,17.5,7,0.115,-1.5708,1.34,"B1-41"],["wall",264.0,-20.3,6.6,0.115,-1.5708,1.34,"B1-10"],["wall",272.0,-17.035,0.07,0.115,1.5708,1.34,"B1-10"],["wall",272.0,-23.565,0.07,0.115,1.5708,1.34,"B1-10"],["wall",328.0,-23.565,0.07,0.115,-1.5708,1.34,"B1-11"],["wall",328.0,-17.035,0.07,0.115,-1.5708,1.34,"B1-11"],["wall",336.0,-20.3,6.6,0.115,1.5708,1.34,"B1-11"],["wall",268.515,-9.0,3.97,0.115,3.14159,1.34,"W1.부속실"],["wall",264.735,-9.0,1.47,0.115,3.14159,1.34,"W1.부속실"],["wall",335.265,-9.0,1.47,0.115,3.14159,1.34,"E1.부속실"],["wall",331.485,-9.0,3.97,0.115,3.14159,1.34,"E1.부속실"],["wall",279.2,-54.7,6.2,0.115,-1.5708,1.34,"A.계단"],["wall",283.2,-56.25,3.1,0.115,1.5708,1.34,"A.계단"],["wall",316.8,-56.25,3.1,0.115,-1.5708,1.34,"B.계단"],["wall",320.8,-54.7,6.2,0.115,1.5708,1.34,"B.계단"],["wall",270.085,-47.6,2.17,0.115,0.0,1.34,"B1-03"],["wall",274.115,-47.6,2.17,0.115,0.0,1.34,"B1-03"],["wall",325.885,-47.6,2.17,0.115,0.0,1.34,"B1-04"],["wall",329.915,-47.6,2.17,0.115,0.0,1.34,"B1-04"],["wall",291.55,24.4,6,0.115,1.5708,1.34,"S서.계단"],["wall",308.45,24.4,6,0.115,-1.5708,1.34,"S동.계단"],["wall",278.965,18.2,0.07,0.115,3.14159,1.34,"B1-19"],["wall",274.94,18.2,3.14,0.115,3.14159,1.34,"B1-19"],["wall",279.2,-49.6,4,0.115,1.5708,1.34,"A.승강장"],["wall",320.8,-49.6,4,0.115,-1.5708,1.34,"B.승강장"],["wall",284.465,18.2,0.07,0.115,3.14159,1.34,"B1-20"],["wall",279.035,18.2,0.07,0.115,3.14159,1.34,"B1-20"],["wall",279.0,20.71,5.02,0.115,1.5708,1.34,"B1-19"],["wall",299.965,18.2,0.07,0.115,3.14159,1.34,"B1-23"],["wall",295.085,18.2,0.07,0.115,3.14159,1.34,"B1-23"],["wall",304.915,18.2,0.07,0.115,3.14159,1.34,"B1-24"],["wall",300.035,18.2,0.07,0.115,3.14159,1.34,"B1-24"],["wall",333.31,-47.6,4.62,0.115,0.0,1.34,"B1-02"],["wall",266.695,-47.6,4.61,0.115,0.0,1.34,"B1-01"],["wall",268.0,-25.8,4.4,0.115,-1.5708,1.34,"W2.EV"],["wall",270.5,-24.41,1.62,0.115,1.5708,1.34,"W2.EV"],["wall",270.5,-27.19,1.62,0.115,1.5708,1.34,"W2.EV"],["wall",329.5,-27.19,1.62,0.115,-1.5708,1.34,"E2.EV"],["wall",329.5,-24.41,1.62,0.115,-1.5708,1.34,"E2.EV"],["wall",332.0,-25.8,4.4,0.115,1.5708,1.34,"E2.EV"],["wall",264.0,-25.795,4.39,0.115,-1.5708,1.34,"B1-10"],["wall",336.0,-25.795,4.39,0.115,1.5708,1.34,"B1-11"],["wall",275.735,-53.2,1.07,0.115,0.0,1.34,"A.비상EV"],["wall",278.665,-53.2,1.07,0.115,0.0,1.34,"A.비상EV"],["wall",277.2,-57.2,4,0.115,3.14159,1.34,"A.비상EV"],["wall",275.885,-47.6,1.37,0.115,0.0,1.34,"A.승강장"],["wall",278.515,-47.6,1.37,0.115,0.0,1.34,"A.승강장"],["wall",279.935,-51.6,1.47,0.115,0.0,1.34,"A.계단"],["wall",282.465,-51.6,1.47,0.115,0.0,1.34,"A.계단"],["wall",281.2,-57.8,4,0.115,3.14159,1.34,"A.계단"],["wall",279.885,-47.6,1.37,0.115,0.0,1.34,"A.부속실"],["wall",282.515,-47.6,1.37,0.115,0.0,1.34,"A.부속실"],["wall",321.335,-53.2,1.07,0.115,0.0,1.34,"B.비상EV"],["wall",324.265,-53.2,1.07,0.115,0.0,1.34,"B.비상EV"],["wall",322.8,-57.2,4,0.115,3.14159,1.34,"B.비상EV"],["wall",321.485,-47.6,1.37,0.115,0.0,1.34,"B.승강장"],["wall",324.115,-47.6,1.37,0.115,0.0,1.34,"B.승강장"],["wall",317.535,-51.6,1.47,0.115,0.0,1.34,"B.계단"],["wall",320.065,-51.6,1.47,0.115,0.0,1.34,"B.계단"],["wall",318.8,-57.8,4,0.115,3.14159,1.34,"B.계단"],["wall",317.485,-47.6,1.37,0.115,0.0,1.34,"B.부속실"],["wall",320.115,-47.6,1.37,0.115,0.0,1.34,"B.부속실"],["wall",266.0,-44.0,4,0.115,3.14159,1.34,"B1-06"],["wall",270.0,-23.6,4,0.115,3.14159,1.34,"B1-10"],["wall",330.0,-23.6,4,0.115,3.14159,1.34,"B1-11"],["wall",276.5,-2.035,0.07,0.115,1.5708,1.34,"B1-14"],["wall",276.5,-5.965,0.07,0.115,1.5708,1.34,"B1-14"],["wall",276.5,1.965,0.07,0.115,1.5708,1.34,"B1-15"],["wall",276.5,-1.965,0.07,0.115,1.5708,1.34,"B1-15"],["wall",276.5,5.965,0.07,0.115,1.5708,1.34,"B1-16"],["wall",276.5,2.035,0.07,0.115,1.5708,1.34,"B1-16"],["wall",276.5,9.965,0.07,0.115,1.5708,1.34,"B1-17"],["wall",276.5,6.035,0.07,0.115,1.5708,1.34,"B1-17"],["wall",333.995,-44.0,3.99,0.115,3.14159,1.34,"B1-08"],["wall",332.73,-31.0,1.46,0.115,0.0,1.34,"E2.계단"],["wall",335.245,-31.0,1.45,0.115,0.0,1.34,"E2.계단"],["wall",333.985,-28.0,3.97,0.115,0.0,1.34,"E2.부속실"],["wall",264.77,-31.0,1.44,0.115,0.0,1.34,"W2.계단"],["wall",267.275,-31.0,1.45,0.115,0.0,1.34,"W2.계단"],["wall",266.025,-28.0,3.95,0.115,0.0,1.34,"W2.부속실"],["wall",288.435,21.4,1.37,0.115,0.0,1.34,"S서.부속실"],["wall",290.865,21.4,1.37,0.115,0.0,1.34,"S서.부속실"],["wall",290.915,18.2,1.27,0.115,3.14159,1.34,"S서.부속실"],["wall",288.385,18.2,1.27,0.115,3.14159,1.34,"S서.부속실"],["wall",289.65,27.4,3.8,0.115,0.0,1.34,"S서.계단"],["wall",309.135,21.4,1.37,0.115,0.0,1.34,"S동.부속실"],["wall",311.565,21.4,1.37,0.115,0.0,1.34,"S동.부속실"],["wall",311.615,18.2,1.27,0.115,3.14159,1.34,"S동.부속실"],["wall",309.085,18.2,1.27,0.115,3.14159,1.34,"S동.부속실"],["wall",310.35,27.4,3.8,0.115,0.0,1.34,"S동.계단"],["wall",268.0,-45.8,3.6,0.115,1.5708,1.34,"W2.화물"],["wall",332.0,-45.8,3.6,0.115,-1.5708,1.34,"E2.화물"],["wall",293.3,21.6,3.5,0.115,0.0,1.34,"S서.EV"],["wall",294.465,18.2,1.17,0.115,3.14159,1.34,"S서.EV"],["wall",292.135,18.2,1.17,0.115,3.14159,1.34,"S서.EV"],["wall",306.7,21.6,3.5,0.115,0.0,1.34,"S동.EV"],["wall",307.865,18.2,1.17,0.115,3.14159,1.34,"S동.EV"],["wall",305.535,18.2,1.17,0.115,3.14159,1.34,"S동.EV"],["wall",264.05,-32.745,3.49,0.115,-1.5708,1.34,"W2.계단"],["wall",291.55,19.8,3.2,0.115,-1.5708,1.34,"S서.EV"],["wall",295.05,19.9,3.4,0.115,1.5708,1.34,"S서.EV"],["wall",304.95,19.9,3.4,0.115,-1.5708,1.34,"S동.EV"],["wall",308.45,19.8,3.2,0.115,1.5708,1.34,"S동.EV"],["wall",287.25,18.2,1,0.115,3.14159,1.34,"S서.장애인WC"],["wall",284.995,18.2,0.99,0.115,3.14159,1.34,"S서.장애인WC"],["wall",315.005,18.2,0.99,0.115,3.14159,1.34,"S동.장애인WC"],["wall",312.75,18.2,1,0.115,3.14159,1.34,"S동.장애인WC"],["wall",284.75,-47.6,3.1,0.115,0.0,1.34,"A.EV"],["wall",284.75,-54.7,3.1,0.115,3.14159,1.34,"A.EV"],["wall",315.25,-47.6,3.1,0.115,0.0,1.34,"B.EV"],["wall",315.25,-54.7,3.1,0.115,3.14159,1.34,"B.EV"],["wall",286.335,-47.6,0.07,0.115,0.0,1.34,"A.EV홀"],["wall",289.265,-47.6,0.07,0.115,0.0,1.34,"A.EV홀"],["wall",310.735,-47.6,0.07,0.115,0.0,1.34,"B.EV홀"],["wall",313.665,-47.6,0.07,0.115,0.0,1.34,"B.EV홀"],["wall",268.0,-28.435,0.87,0.115,1.5708,1.34,"W2.부속실"],["wall",268.0,-30.565,0.87,0.115,1.5708,1.34,"W2.부속실"],["wall",264.05,-29.5,3,0.115,-1.5708,1.34,"W2.부속실"],["wall",332.0,-30.565,0.87,0.115,-1.5708,1.34,"E2.부속실"],["wall",332.0,-28.435,0.87,0.115,-1.5708,1.34,"E2.부속실"],["wall",335.97,-29.5,3,0.115,1.5708,1.34,"E2.부속실"],["wall",270.5,-6.435,0.87,0.115,1.5708,1.34,"W1.부속실"],["wall",270.5,-8.565,0.87,0.115,1.5708,1.34,"W1.부속실"],["wall",264.0,-7.5,3,0.115,-1.5708,1.34,"W1.부속실"],["wall",329.5,-8.565,0.87,0.115,-1.5708,1.34,"E1.부속실"],["wall",329.5,-6.435,0.87,0.115,-1.5708,1.34,"E1.부속실"],["wall",264.45,-47.1275,0.445,0.115,-1.5708,1.34,"W2.화물"],["wall",264.45,-44.8225,0.445,0.115,-1.5708,1.34,"W2.화물"],["wall",335.55,-44.8225,0.445,0.115,1.5708,1.34,"E2.화물"],["wall",335.55,-47.1275,0.445,0.115,1.5708,1.34,"E2.화물"],["wall",300.0,28.69,2.58,0.115,1.5708,1.34,"B1-49"],["wall",269.25,-28.0,2.5,0.115,3.14159,1.34,"W2.EV"],["wall",330.75,-28.0,2.5,0.115,3.14159,1.34,"E2.EV"],["wall",336.0,-7.885,2.23,0.115,1.5708,1.34,"E1.부속실"],["wall",336.0,13.44,1.12,0.115,-1.5708,1.34,"B1-40"],["wall",300.465,29.98,0.93,0.115,0.0,1.34,"B1-50"],["wall",299.545,29.98,0.91,0.115,0.0,1.34,"B1-49"],["wall",264.4,-44.3,0.6,0.115,-1.5708,1.34,"W2.화물"],["wall",335.6,-44.3,0.6,0.115,1.5708,1.34,"E2.화물"],["wall",264.4,-47.475,0.25,0.115,-1.5708,1.34,"W2.화물"],["wall",335.6,-47.475,0.25,0.115,1.5708,1.34,"E2.화물"],["wall",264.0,-5.91,0.18,0.115,-1.5708,1.34,"B1-14"],["wall",264.425,-47.35,0.05,0.115,0.0,1.34,"W2.화물"],["wall",264.425,-44.6,0.05,0.115,3.14159,1.34,"W2.화물"],["wall",335.575,-44.6,0.05,0.115,3.14159,1.34,"E2.화물"],["wall",335.575,-47.35,0.05,0.115,0.0,1.34,"E2.화물"],["wall",264.025,-27.99,0.05,0.115,3.14159,1.34,"B1-10"],["wall",298.05,-47.6,2.1,0.115,0.0,1.34,"B1-48"],["wall",301.95,-47.6,2.1,0.115,0.0,1.34,"B1-48"],["wall",264.0,-43.7,0.6,0.115,-1.5708,1.34,"B1-06"],["wall",264.0,-41.9,0.6,0.115,-1.5708,1.34,"B1-06"],["wall",264.05,-41.225,0.75,0.115,-1.5708,1.34,"W3.직원"],["wall",264.05,-39.375,0.75,0.115,-1.5708,1.34,"W3.직원"],["wall",266.0,-41.6,4,0.115,0.0,1.34,"W3.직원"],["wall",266.015,-39.0,3.97,0.115,0.0,1.34,"W3.직원"],["wall",268.0,-43.7,0.6,0.115,-1.5708,1.34,"B1-07"],["wall",268.0,-36.6,11.2,0.115,-1.5708,1.34,"B1-07"],["wall",336.0,-43.7,0.6,0.115,-1.5708,1.34,"B1-08"],["wall",336.0,-41.9,0.6,0.115,-1.5708,1.34,"B1-08"],["wall",335.95,-41.225,0.75,0.115,-1.5708,1.34,"E3.직원"],["wall",335.95,-39.375,0.75,0.115,-1.5708,1.34,"E3.직원"],["wall",334.0,-41.6,4,0.115,3.14159,1.34,"E3.직원"],["wall",333.985,-39.0,3.97,0.115,3.14159,1.34,"E3.직원"],["wall",332.0,-43.7,0.6,0.115,-1.5708,1.34,"B1-09"],["wall",332.0,-36.6,11.2,0.115,-1.5708,1.34,"B1-09"],["stock",280.57,-36,0.95,4,0,1.01,"B1-12"],["stock",319.43,-36,0.95,4,0,1.01,"B1-12"],["counter",282.95,-19.75,0.7,2,0,0.935,"B1-12"],["stock",284.09,-22.8,0.38,2,0,1.01,"B1-12"],["counter",285,-19.75,0.7,2,0,0.935,"B1-12"],["stock",286.14,-22.8,0.38,2,0,1.01,"B1-12"],["counter",287.05,-19.75,0.7,2,0,0.935,"B1-12"],["stock",288.19,-22.8,0.38,2,0,1.01,"B1-12"],["counter",289.1,-19.75,0.7,2,0,0.935,"B1-12"],["stock",290.24,-22.8,0.38,2,0,1.01,"B1-12"],["counter",291.15,-19.914,0.7,2,0,0.935,"B1-12"],["stock",292.29,-22.8,0.38,2,0,1.01,"B1-12"],["counter",293.2,-19.914,0.7,2,0,0.935,"B1-12"],["stock",294.34,-22.8,0.38,2,0,1.01,"B1-12"],["counter",295.25,-19.914,0.7,2,0,0.935,"B1-12"],["stock",296.39,-22.8,0.38,2,0,1.01,"B1-12"],["counter",297.3,-19.914,0.7,2,0,0.935,"B1-12"],["stock",298.44,-22.8,0.38,2,0,1.01,"B1-12"],["counter",299.35,-19.914,0.7,2,0,0.935,"B1-12"],["stock",300.49,-22.8,0.38,2,0,1.01,"B1-12"],["counter",301.4,-19.914,0.7,2,0,0.935,"B1-12"],["stock",302.54,-22.8,0.38,2,0,1.01,"B1-12"],["counter",303.45,-19.914,0.7,2,0,0.935,"B1-12"],["stock",304.59,-22.8,0.38,2,0,1.01,"B1-12"],["counter",305.5,-19.914,0.7,2,0,0.935,"B1-12"],["stock",306.64,-22.8,0.38,2,0,1.01,"B1-12"],["counter",307.55,-19.914,0.7,2,0,0.935,"B1-12"],["stock",308.69,-22.8,0.38,2,0,1.01,"B1-12"],["counter",309.6,-19.75,0.7,2,0,0.935,"B1-12"],["stock",310.74,-22.8,0.38,2,0,1.01,"B1-12"],["counter",311.65,-19.75,0.7,2,0,0.935,"B1-12"],["stock",312.79,-22.8,0.38,2,0,1.01,"B1-12"],["counter",313.7,-19.75,0.7,2,0,0.935,"B1-12"],["stock",314.84,-22.8,0.38,2,0,1.01,"B1-12"],["counter",315.75,-19.75,0.7,2,0,0.935,"B1-12"],["partition",281.35,-19.75,2.5,0.1,0,1.52,"B1-12"],["partition",318.86,-19.75,2.08,0.1,0,1.52,"B1-12"],["stock",284.48,-16.68,1.8,0.6,0,1.01,"B1-12"],["stock",315.52,-16.68,1.8,0.6,0,1.01,"B1-12"],["stock",286.48,-16.68,1.8,0.6,0,1.01,"B1-12"],["stock",313.52,-16.68,1.8,0.6,0,1.01,"B1-12"],["stock",288.48,-16.68,1.8,0.6,0,1.01,"B1-12"],["stock",311.52,-16.68,1.8,0.6,0,1.01,"B1-12"],["stock",290.48,-16.68,1.8,0.6,0,1.01,"B1-12"],["stock",309.52,-16.68,1.8,0.6,0,1.01,"B1-12"],["stock",294.4,-16.87,2.8,0.95,0,1.01,"B1-12"],["stock",305.6,-16.87,2.8,0.95,0,1.01,"B1-12"],["stock",298.375,-43.37,1.25,0.9,0,1.01,"B1-12"],["stock",297.125,-43.37,1.25,0.9,0,1.01,"B1-12"],["stock",295.875,-43.37,1.25,0.9,0,1.01,"B1-12"],["stock",294.625,-43.37,1.25,0.9,0,1.01,"B1-12"],["stock",293.375,-43.37,1.25,0.9,0,1.01,"B1-12"],["stock",292.125,-43.37,1.25,0.9,0,1.01,"B1-12"],["stock",290.875,-43.37,1.25,0.9,0,1.01,"B1-12"],["stock",289.625,-43.37,1.25,0.9,0,1.01,"B1-12"],["stock",288.375,-43.37,1.25,0.9,0,1.01,"B1-12"],["stock",287.125,-43.37,1.25,0.9,0,1.01,"B1-12"],["stock",285.875,-43.37,1.25,0.9,0,1.01,"B1-12"],["stock",284.625,-43.37,1.25,0.9,0,1.01,"B1-12"],["stock",283.375,-43.37,1.25,0.9,0,1.01,"B1-12"],["stock",283.45,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",284.35,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",283.45,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",284.35,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",283.45,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",284.35,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",283.45,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",284.35,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",283.45,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",284.35,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",283.45,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",284.35,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",283.45,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",284.35,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",283.45,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",284.35,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",283.45,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",284.35,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",283.45,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",284.35,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",286.75,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",287.65,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",286.75,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",287.65,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",286.75,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",287.65,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",286.75,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",287.65,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",286.75,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",287.65,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",286.75,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",287.65,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",286.75,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",287.65,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",286.75,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",287.65,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",286.75,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",287.65,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",286.75,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",287.65,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",290.05,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",290.95,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",290.05,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",290.95,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",290.05,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",290.95,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",290.05,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",290.95,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",290.05,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",290.95,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",290.05,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",290.95,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",290.05,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",290.95,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",290.05,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",290.95,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",290.05,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",290.95,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",290.05,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",290.95,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",293.35,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",294.25,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",293.35,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",294.25,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",293.35,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",294.25,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",293.35,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",294.25,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",293.35,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",294.25,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",293.35,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",294.25,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",293.35,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",294.25,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",293.35,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",294.25,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",293.35,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",294.25,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",293.35,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",294.25,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",296.65,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",297.55,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",296.65,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",297.55,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",296.65,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",297.55,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",296.65,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",297.55,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",296.65,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",297.55,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",296.65,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",297.55,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",296.65,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",297.55,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",296.65,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",297.55,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",296.65,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",297.55,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",296.65,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",297.55,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",302.45,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",303.35,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",302.45,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",303.35,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",302.45,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",303.35,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",302.45,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",303.35,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",302.45,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",303.35,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",302.45,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",303.35,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",302.45,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",303.35,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",302.45,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",303.35,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",302.45,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",303.35,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",302.45,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",303.35,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",305.75,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",306.65,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",305.75,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",306.65,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",305.75,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",306.65,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",305.75,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",306.65,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",305.75,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",306.65,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",305.75,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",306.65,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",305.75,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",306.65,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",305.75,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",306.65,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",305.75,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",306.65,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",305.75,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",306.65,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",309.05,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",309.95,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",309.05,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",309.95,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",309.05,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",309.95,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",309.05,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",309.95,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",309.05,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",309.95,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",309.05,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",309.95,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",309.05,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",309.95,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",309.05,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",309.95,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",309.05,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",309.95,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",309.05,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",309.95,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",312.35,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",313.25,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",312.35,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",313.25,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",312.35,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",313.25,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",312.35,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",313.25,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",312.35,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",313.25,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",312.35,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",313.25,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",312.35,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",313.25,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",312.35,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",313.25,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",312.35,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",313.25,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",312.35,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",313.25,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",315.65,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",316.55,-39.9,0.9,1.2,0,1.01,"B1-12"],["stock",315.65,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",316.55,-38.7,0.9,1.2,0,1.01,"B1-12"],["stock",315.65,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",316.55,-37.5,0.9,1.2,0,1.01,"B1-12"],["stock",315.65,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",316.55,-36.3,0.9,1.2,0,1.01,"B1-12"],["stock",315.65,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",316.55,-35.1,0.9,1.2,0,1.01,"B1-12"],["stock",315.65,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",316.55,-31.9,0.9,1.2,0,1.01,"B1-12"],["stock",315.65,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",316.55,-30.7,0.9,1.2,0,1.01,"B1-12"],["stock",315.65,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",316.55,-29.5,0.9,1.2,0,1.01,"B1-12"],["stock",315.65,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",316.55,-28.3,0.9,1.2,0,1.01,"B1-12"],["stock",315.65,-27.1,0.9,1.2,0,1.01,"B1-12"],["stock",316.55,-27.1,0.9,1.2,0,1.01,"B1-12"],["counter",325.85,15.6,0.7,2,0,0.935,"B1-21"],["stock",329.67795,-5.595,1,0.45,0,1.01,"B1-21"],["stock",335.39708,-3.61461,0.99994,0.45,0,1.01,"B1-21"],["stock",335.44259,-4.70233,1,0.45,0,1.01,"B1-21"],["stock",324.11629,17.795,1,0.45,0,1.01,"B1-21"],["stock",329.71703,13.37953,0.99976,0.45,0,1.01,"B1-21"],["stock",330.29553,12.46067,1,0.45,0,1.01,"B1-21"],["stock",330.84728,11.51835,0.99973,0.45,0,1.01,"B1-21"],["stock",331.37578,10.56105,1,0.45,0,1.01,"B1-21"],["stock",331.87004,9.59533,0.99989,0.45,0,1.01,"B1-21"],["stock",332.33593,8.60412,0.99975,0.45,0,1.01,"B1-21"],["stock",333.30174,6.22052,0.99995,0.45,0,1.01,"B1-21"],["stock",333.63394,5.27972,0.9999,0.45,0,1.01,"B1-21"],["stock",333.9666,4.24595,1,0.45,0,1.01,"B1-21"],["stock",334.26339,3.19773,0.99935,0.45,0,1.01,"B1-21"],["stock",334.51813,2.14046,1,0.45,0,1.01,"B1-21"],["stock",334.73506,1.16427,1,0.45,0,1.01,"B1-21"],["stock",334.94575,0.10087,0.99986,0.45,0,1.01,"B1-21"],["stock",335.1208,-0.98026,0.99976,0.45,0,1.01,"B1-21"],["stock",335.25658,-2.05604,1,0.45,0,1.01,"B1-21"],["stock",333.17567,-4.44,0.5,1.2,0,1.01,"B1-21"],["stock",332.67567,-4.44,0.5,1.2,0,1.01,"B1-21"],["stock",333.17567,-3.24,0.5,1.2,0,1.01,"B1-21"],["stock",332.67567,-3.24,0.5,1.2,0,1.01,"B1-21"],["stock",333.17567,-2.04,0.5,1.2,0,1.01,"B1-21"],["stock",332.67567,-2.04,0.5,1.2,0,1.01,"B1-21"],["stock",333.17567,-0.84,0.5,1.2,0,1.01,"B1-21"],["stock",332.67567,-0.84,0.5,1.2,0,1.01,"B1-21"],["stock",330.97567,-3.44,0.5,1.2,0,1.01,"B1-21"],["stock",330.47567,-3.44,0.5,1.2,0,1.01,"B1-21"],["stock",330.97567,-2.24,0.5,1.2,0,1.01,"B1-21"],["stock",330.47567,-2.24,0.5,1.2,0,1.01,"B1-21"],["stock",330.97567,-1.04,0.5,1.2,0,1.01,"B1-21"],["stock",330.47567,-1.04,0.5,1.2,0,1.01,"B1-21"],["stock",330.97567,0.16,0.5,1.2,0,1.01,"B1-21"],["stock",330.47567,0.16,0.5,1.2,0,1.01,"B1-21"],["stock",330.97567,1.36,0.5,1.2,0,1.01,"B1-21"],["stock",330.47567,1.36,0.5,1.2,0,1.01,"B1-21"],["stock",330.97567,3.76,0.5,1.2,0,1.01,"B1-21"],["stock",330.47567,3.76,0.5,1.2,0,1.01,"B1-21"],["stock",330.97567,4.96,0.5,1.2,0,1.01,"B1-21"],["stock",330.47567,4.96,0.5,1.2,0,1.01,"B1-21"],["stock",330.97567,6.16,0.5,1.2,0,1.01,"B1-21"],["stock",330.47567,6.16,0.5,1.2,0,1.01,"B1-21"],["stock",328.77567,-3.44,0.5,1.2,0,1.01,"B1-21"],["stock",328.27567,-3.44,0.5,1.2,0,1.01,"B1-21"],["stock",328.77567,-2.24,0.5,1.2,0,1.01,"B1-21"],["stock",328.27567,-2.24,0.5,1.2,0,1.01,"B1-21"],["stock",328.77567,-1.04,0.5,1.2,0,1.01,"B1-21"],["stock",328.27567,-1.04,0.5,1.2,0,1.01,"B1-21"],["stock",328.77567,0.16,0.5,1.2,0,1.01,"B1-21"],["stock",328.27567,0.16,0.5,1.2,0,1.01,"B1-21"],["stock",328.77567,1.36,0.5,1.2,0,1.01,"B1-21"],["stock",328.27567,1.36,0.5,1.2,0,1.01,"B1-21"],["stock",328.77567,3.76,0.5,1.2,0,1.01,"B1-21"],["stock",328.27567,3.76,0.5,1.2,0,1.01,"B1-21"],["stock",328.77567,4.96,0.5,1.2,0,1.01,"B1-21"],["stock",328.27567,4.96,0.5,1.2,0,1.01,"B1-21"],["stock",328.77567,6.16,0.5,1.2,0,1.01,"B1-21"],["stock",328.27567,6.16,0.5,1.2,0,1.01,"B1-21"],["stock",328.77567,7.36,0.5,1.2,0,1.01,"B1-21"],["stock",328.27567,7.36,0.5,1.2,0,1.01,"B1-21"],["stock",326.57567,-3.44,0.5,1.2,0,1.01,"B1-21"],["stock",326.07567,-3.44,0.5,1.2,0,1.01,"B1-21"],["stock",326.57567,-2.24,0.5,1.2,0,1.01,"B1-21"],["stock",326.07567,-2.24,0.5,1.2,0,1.01,"B1-21"],["stock",326.57567,-1.04,0.5,1.2,0,1.01,"B1-21"],["stock",326.07567,-1.04,0.5,1.2,0,1.01,"B1-21"],["stock",326.57567,0.16,0.5,1.2,0,1.01,"B1-21"],["stock",326.07567,0.16,0.5,1.2,0,1.01,"B1-21"],["stock",326.57567,1.36,0.5,1.2,0,1.01,"B1-21"],["stock",326.07567,1.36,0.5,1.2,0,1.01,"B1-21"],["stock",326.57567,3.76,0.5,1.2,0,1.01,"B1-21"],["stock",326.07567,3.76,0.5,1.2,0,1.01,"B1-21"],["stock",326.57567,4.96,0.5,1.2,0,1.01,"B1-21"],["stock",326.07567,4.96,0.5,1.2,0,1.01,"B1-21"],["stock",326.57567,6.16,0.5,1.2,0,1.01,"B1-21"],["stock",326.07567,6.16,0.5,1.2,0,1.01,"B1-21"],["stock",326.57567,7.36,0.5,1.2,0,1.01,"B1-21"],["stock",326.07567,7.36,0.5,1.2,0,1.01,"B1-21"],["stock",332.9,-17.55,1.2,0.7,0,1.01,"B1-11"],["stock",334.2,-17.55,1.2,0.7,0,1.01,"B1-11"],["stock",335.3,-17.45,0.8,0.5,0,1.01,"B1-11"],["stock",332.65,-22.48,0.8,2.8,0,1.01,"B1-11"],["counter",331.85,-19,0.7,2,0,0.935,"B1-11"],["stock",329.4,-21.45,0.95,3.7,0,1.01,"B1-11"],["stock",331,-17.45,0.8,0.6,0,1.01,"B1-11"],["stock",334.06,-48.31,1.4,0.7,0,1.01,"B1-02"],["counter",295.75,-49.5,0.7,1.8,0,0.935,"B1-05"],["stock",294.80061,-59.28832,1.2,0.6,0,1.01,"B1-05"],["stock",292.11928,-59.12242,1.19996,0.6,0,1.01,"B1-05"],["stock",290.92496,-59.01465,1.2,0.6,0,1.01,"B1-05"],["stock",289.78,-58.6536,0.6,1.2,0,1.01,"B1-05"],["stock",289.78,-57.4536,0.6,1.2,0,1.01,"B1-05"],["stock",289.78,-56.2536,0.6,1.2,0,1.01,"B1-05"],["stock",289.78,-55.0536,0.6,1.2,0,1.01,"B1-05"],["stock",289.78,-53.8536,0.6,1.2,0,1.01,"B1-05"],["stock",289.78,-52.6536,0.6,1.2,0,1.01,"B1-05"],["stock",289.78,-51.4536,0.6,1.2,0,1.01,"B1-05"],["stock",289.78,-50.2536,0.6,1.2,0,1.01,"B1-05"],["stock",289.78,-49.0536,0.6,1.2,0,1.01,"B1-05"],["stock",296.52,-53.6464,0.6,1.2,0,1.01,"B1-05"],["stock",296.52,-54.8464,0.6,1.2,0,1.01,"B1-05"],["stock",296.52,-56.0464,0.6,1.2,0,1.01,"B1-05"],["stock",296.52,-57.2464,0.6,1.2,0,1.01,"B1-05"],["stock",296.52,-58.4464,0.6,1.2,0,1.01,"B1-05"],["stock",296.22621,-59.35198,1.2,0.6,0,1.01,"B1-05"],["stock",291.88,-56.92339,1.2,0.9,0,1.01,"B1-05"],["stock",291.88,-56.02339,1.2,0.9,0,1.01,"B1-05"],["stock",293.08,-56.92339,1.2,0.9,0,1.01,"B1-05"],["stock",293.08,-56.02339,1.2,0.9,0,1.01,"B1-05"],["stock",294.28,-56.92339,1.2,0.9,0,1.01,"B1-05"],["stock",294.28,-56.02339,1.2,0.9,0,1.01,"B1-05"],["stock",291.88,-53.92339,1.2,0.9,0,1.01,"B1-05"],["stock",291.88,-53.02339,1.2,0.9,0,1.01,"B1-05"],["stock",293.08,-53.92339,1.2,0.9,0,1.01,"B1-05"],["stock",293.08,-53.02339,1.2,0.9,0,1.01,"B1-05"],["stock",291.88,-50.92339,1.2,0.9,0,1.01,"B1-05"],["stock",291.88,-50.02339,1.2,0.9,0,1.01,"B1-05"],["stock",293.08,-50.92339,1.2,0.9,0,1.01,"B1-05"],["stock",293.08,-50.02339,1.2,0.9,0,1.01,"B1-05"],["counter",304.25,-49.5,0.7,1.8,0,0.935,"B1-13"],["stock",308.57607,-59.07514,1.2,0.6,0,1.01,"B1-13"],["stock",305.89266,-59.25311,1.19998,0.6,0,1.01,"B1-13"],["stock",304.69439,-59.30581,1.2,0.6,0,1.01,"B1-13"],["stock",303.48,-59.06742,0.6,1.2,0,1.01,"B1-13"],["stock",303.48,-57.86742,0.6,1.2,0,1.01,"B1-13"],["stock",303.48,-56.66742,0.6,1.2,0,1.01,"B1-13"],["stock",303.48,-55.46742,0.6,1.2,0,1.01,"B1-13"],["stock",303.48,-54.26742,0.6,1.2,0,1.01,"B1-13"],["stock",310.22,-48.83258,0.6,1.2,0,1.01,"B1-13"],["stock",310.22,-50.03258,0.6,1.2,0,1.01,"B1-13"],["stock",310.22,-51.23258,0.6,1.2,0,1.01,"B1-13"],["stock",310.22,-52.43258,0.6,1.2,0,1.01,"B1-13"],["stock",310.22,-53.63258,0.6,1.2,0,1.01,"B1-13"],["stock",310.22,-54.83258,0.6,1.2,0,1.01,"B1-13"],["stock",310.22,-56.03258,0.6,1.2,0,1.01,"B1-13"],["stock",310.22,-57.23258,0.6,1.2,0,1.01,"B1-13"],["stock",310.22,-58.43258,0.6,1.2,0,1.01,"B1-13"],["stock",305.57722,-56.88279,1.2,0.9,0,1.01,"B1-13"],["stock",305.57722,-55.98279,1.2,0.9,0,1.01,"B1-13"],["stock",306.77722,-56.88279,1.2,0.9,0,1.01,"B1-13"],["stock",306.77722,-55.98279,1.2,0.9,0,1.01,"B1-13"],["stock",307.97722,-56.88279,1.2,0.9,0,1.01,"B1-13"],["stock",307.97722,-55.98279,1.2,0.9,0,1.01,"B1-13"],["stock",306.17722,-53.88279,1.2,0.9,0,1.01,"B1-13"],["stock",306.17722,-52.98279,1.2,0.9,0,1.01,"B1-13"],["stock",307.37722,-53.88279,1.2,0.9,0,1.01,"B1-13"],["stock",307.37722,-52.98279,1.2,0.9,0,1.01,"B1-13"],["stock",306.17722,-50.88279,1.2,0.9,0,1.01,"B1-13"],["stock",306.17722,-49.98279,1.2,0.9,0,1.01,"B1-13"],["stock",307.37722,-50.88279,1.2,0.9,0,1.01,"B1-13"],["stock",307.37722,-49.98279,1.2,0.9,0,1.01,"B1-13"],["table",329.3,26.35,1.2,0.8,0,0.746,"B1-35"],["table",330.5,26.35,1.2,0.8,0,0.746,"B1-35"],["table",331.7,26.35,1.2,0.8,0,0.746,"B1-35"],["table",332.9,26.35,1.2,0.8,0,0.746,"B1-35"],["table",335.3,26.35,1.2,0.8,0,0.746,"B1-35"],["table",328.1,29.25,1.2,0.8,0,0.746,"B1-35"],["table",329.3,29.25,1.2,0.8,0,0.746,"B1-35"],["table",330.5,29.25,1.2,0.8,0,0.746,"B1-35"],["table",331.7,29.25,1.2,0.8,0,0.746,"B1-35"],["table",332.9,29.25,1.2,0.8,0,0.746,"B1-35"],["table",335.3,29.25,1.2,0.8,0,0.746,"B1-35"],["return",282.2,-10.2,2.4,0.8,0,1.01,"B1-25"],["water",281.4,4.8,0.8,1.6,0,1.01,"B1-25"],["kiosk",281.3,-7,0.6,0.8,0,1.43,"B1-25"],["kiosk",281.3,-5.4,0.6,0.8,0,1.43,"B1-25"],["return",317.8,-10.2,2.4,0.8,0,1.01,"B1-26"],["water",318.6,4.8,0.8,1.6,0,1.01,"B1-26"],["partition",284.4,-8.3,0.06,4.4,0,1.52,"B1-25"],["partition",287.25,-8.3,0.06,4.4,0,1.52,"B1-25"],["partition",291.9,-8.3,0.06,4.4,0,1.52,"B1-25"],["partition",294.75,-8.3,0.06,4.4,0,1.52,"B1-25"],["partition",302.4,-8.3,0.06,4.4,0,1.52,"B1-26"],["partition",305.25,-8.3,0.06,4.4,0,1.52,"B1-26"],["partition",309.9,-8.3,0.06,4.4,0,1.52,"B1-26"],["partition",312.75,-8.3,0.06,4.4,0,1.52,"B1-26"],["partition",285.826,-8.3,2.787,0.06,0,1.52,"B1-25"],["partition",288.674,-8.3,2.787,0.06,0,1.52,"B1-25"],["partition",290.1,-8.3,0.06,4.4,0,1.52,"B1-25"],["partition",293.326,-8.3,2.787,0.06,0,1.52,"B1-25"],["partition",296.174,-8.3,2.787,0.06,0,1.52,"B1-25"],["partition",297.6,-8.3,0.06,4.4,0,1.52,"B1-25"],["partition",311.326,-8.3,2.787,0.06,0,1.52,"B1-26"],["partition",314.174,-8.3,2.787,0.06,0,1.52,"B1-26"],["partition",315.6,-8.3,0.06,4.4,0,1.52,"B1-26"],["partition",303.826,-8.3,2.787,0.06,0,1.52,"B1-26"],["partition",306.674,-8.3,2.787,0.06,0,1.52,"B1-26"],["partition",308.1,-8.3,0.06,4.4,0,1.52,"B1-26"],["table",284,-2.2,1.2,0.8,0,0.746,"B1-25"],["table",285.2,-2.2,1.2,0.8,0,0.746,"B1-25"],["table",287.6,-2.2,1.2,0.8,0,0.746,"B1-25"],["table",288.8,-2.2,1.2,0.8,0,0.746,"B1-25"],["table",291.2,-2.2,1.2,0.8,0,0.746,"B1-25"],["table",292.4,-2.2,1.2,0.8,0,0.746,"B1-25"],["table",294.8,-2.2,1.2,0.8,0,0.746,"B1-25"],["table",296,-2.2,1.2,0.8,0,0.746,"B1-25"],["table",304,-2.2,1.2,0.8,0,0.746,"B1-26"],["table",305.2,-2.2,1.2,0.8,0,0.746,"B1-26"],["table",307.6,-2.2,1.2,0.8,0,0.746,"B1-26"],["table",308.8,-2.2,1.2,0.8,0,0.746,"B1-26"],["table",311.2,-2.2,1.2,0.8,0,0.746,"B1-26"],["table",312.4,-2.2,1.2,0.8,0,0.746,"B1-26"],["table",314.8,-2.2,1.2,0.8,0,0.746,"B1-26"],["table",316,-2.2,1.2,0.8,0,0.746,"B1-26"],["table",284,0.7,1.2,0.8,0,0.746,"B1-25"],["table",285.2,0.7,1.2,0.8,0,0.746,"B1-25"],["table",287.6,0.7,1.2,0.8,0,0.746,"B1-25"],["table",288.8,0.7,1.2,0.8,0,0.746,"B1-25"],["table",291.2,0.7,1.2,0.8,0,0.746,"B1-25"],["table",292.4,0.7,1.2,0.8,0,0.746,"B1-25"],["table",294.8,0.7,1.2,0.8,0,0.746,"B1-25"],["table",296,0.7,1.2,0.8,0,0.746,"B1-25"],["table",304,0.7,1.2,0.8,0,0.746,"B1-26"],["table",305.2,0.7,1.2,0.8,0,0.746,"B1-26"],["table",307.6,0.7,1.2,0.8,0,0.746,"B1-26"],["table",308.8,0.7,1.2,0.8,0,0.746,"B1-26"],["table",311.2,0.7,1.2,0.8,0,0.746,"B1-26"],["table",312.4,0.7,1.2,0.8,0,0.746,"B1-26"],["table",314.8,0.7,1.2,0.8,0,0.746,"B1-26"],["table",316,0.7,1.2,0.8,0,0.746,"B1-26"],["table",284,3.6,1.2,0.8,0,0.746,"B1-25"],["table",285.2,3.6,1.2,0.8,0,0.746,"B1-25"],["table",287.6,3.6,1.2,0.8,0,0.746,"B1-25"],["table",288.8,3.6,1.2,0.8,0,0.746,"B1-25"],["table",291.2,3.6,1.2,0.8,0,0.746,"B1-25"],["table",292.4,3.6,1.2,0.8,0,0.746,"B1-25"],["table",294.8,3.6,1.2,0.8,0,0.746,"B1-25"],["table",296,3.6,1.2,0.8,0,0.746,"B1-25"],["table",304,3.6,1.2,0.8,0,0.746,"B1-26"],["table",305.2,3.6,1.2,0.8,0,0.746,"B1-26"],["table",307.6,3.6,1.2,0.8,0,0.746,"B1-26"],["table",308.8,3.6,1.2,0.8,0,0.746,"B1-26"],["table",311.2,3.6,1.2,0.8,0,0.746,"B1-26"],["table",312.4,3.6,1.2,0.8,0,0.746,"B1-26"],["table",314.8,3.6,1.2,0.8,0,0.746,"B1-26"],["table",316,3.6,1.2,0.8,0,0.746,"B1-26"],["table",307.6,6.5,1.2,0.8,0,0.746,"B1-26"],["table",308.8,6.5,1.2,0.8,0,0.746,"B1-26"],["table",307.6,9.4,1.2,0.8,0,0.746,"B1-26"],["table",308.8,9.4,1.2,0.8,0,0.746,"B1-26"],["table",284,13,1.2,0.8,0,0.746,"B1-25"],["table",285.2,13,1.2,0.8,0,0.746,"B1-25"],["table",307.6,13,1.2,0.8,0,0.746,"B1-26"],["table",308.8,13,1.2,0.8,0,0.746,"B1-26"],["table",311.2,13,1.2,0.8,0,0.746,"B1-26"],["table",312.4,13,1.2,0.8,0,0.746,"B1-26"],["table",314.8,13,1.2,0.8,0,0.746,"B1-26"],["table",316,13,1.2,0.8,0,0.746,"B1-26"],["stock",268.6,-52.23,0.45,0.89,0,1.01,"B1-01"],["stock",268.6,-51.326,0.45,0.89,0,1.01,"B1-01"],["stock",268.6,-50.422,0.45,0.89,0,1.01,"B1-01"],["stock",268.6,-49.518,0.45,0.89,0,1.01,"B1-01"],["stock",268.6,-48.614,0.45,0.89,0,1.01,"B1-01"],["stock",266.55,-48.36,0.91,0.56,0,1.01,"B1-01"],["stock",331.4,-52.23,0.45,0.89,0,1.01,"B1-02"],["stock",331.4,-51.326,0.45,0.89,0,1.01,"B1-02"],["stock",331.4,-50.422,0.45,0.89,0,1.01,"B1-02"],["stock",331.4,-49.518,0.45,0.89,0,1.01,"B1-02"],["stock",331.4,-48.614,0.45,0.89,0,1.01,"B1-02"],["stock",297.48,-58.4,0.6,1.78,0,1.01,"B1-48"],["stock",297.48,-56.606,0.6,1.78,0,1.01,"B1-48"],["stock",297.48,-54.812,0.6,1.78,0,1.01,"B1-48"],["stock",297.48,-53.018,0.6,1.78,0,1.01,"B1-48"],["stock",297.48,-51.224,0.6,1.78,0,1.01,"B1-48"],["stock",297.48,-49.43,0.6,1.78,0,1.01,"B1-48"],["stock",302.52,-58.4,0.6,1.78,0,1.01,"B1-48"],["stock",302.52,-56.606,0.6,1.78,0,1.01,"B1-48"],["stock",302.52,-54.812,0.6,1.78,0,1.01,"B1-48"],["stock",302.52,-53.018,0.6,1.78,0,1.01,"B1-48"],["stock",302.52,-51.224,0.6,1.78,0,1.01,"B1-48"],["stock",302.52,-49.43,0.6,1.78,0,1.01,"B1-48"],["stock",296.98,27.81,0.88,0.43,0,1.01,"B1-49"],["stock",297.874,27.81,0.88,0.43,0,1.01,"B1-49"],["stock",298.768,27.81,0.88,0.43,0,1.01,"B1-49"],["stock",292.26,27.81,0.88,0.43,0,1.01,"B1-49"],["stock",300.97,27.81,0.88,0.43,0,1.01,"B1-50"],["stock",301.864,27.81,0.88,0.43,0,1.01,"B1-50"],["stock",302.758,27.81,0.88,0.43,0,1.01,"B1-50"],["stock",306.88,27.81,0.88,0.43,0,1.01,"B1-50"],["stock",307.774,27.81,0.88,0.43,0,1.01,"B1-50"],["partition",272.1,-49.41,2.22,0.082,0,1.52,"B1-03"],["partition",272.1,-52.752,0.082,6.588,0,1.52,"B1-03"],["stock",269.458,-48.58,0.56,1.51,0,1.01,"B1-03"],["stock",274.742,-48.58,0.56,1.51,0,1.01,"B1-03"],["stock",274.223,-56.615,1.43,0.38,0,1.01,"B1-03"],["partition",327.9,-49.41,2.22,0.082,0,1.52,"B1-04"],["partition",327.9,-52.752,0.082,6.588,0,1.52,"B1-04"],["stock",330.542,-48.58,0.56,1.51,0,1.01,"B1-04"],["stock",325.258,-48.58,0.56,1.51,0,1.01,"B1-04"],["stock",325.777,-56.615,1.43,0.38,0,1.01,"B1-04"],["partition",285.573,23,1.85,0.082,0,1.52,"S서.장애인WC"],["stock",287.295,20.16,0.56,0.91,0,1.01,"S서.장애인WC"],["stock",284.93,19.55,0.53,1.05,0,1.01,"S서.장애인WC"],["stock",287.295,24.89,0.56,0.91,0,1.01,"S서.장애인WC"],["stock",287.285,26.12,0.59,1.14,0,1.01,"S서.장애인WC"],["partition",314.427,23,1.85,0.082,0,1.52,"S동.장애인WC"],["stock",312.705,20.16,0.56,0.91,0,1.01,"S동.장애인WC"],["stock",315.07,19.55,0.53,1.05,0,1.01,"S동.장애인WC"],["stock",312.705,24.89,0.56,0.91,0,1.01,"S동.장애인WC"],["stock",312.715,26.12,0.59,1.14,0,1.01,"S동.장애인WC"],["pop",286.205,-10.225,1.985,0.55,3.14159,0.958,"B1-25"],["cook",285.825,-8.635,2.69,0.55,3.14159,0.88,"B1-25"],["gate",284.8325,-10.225,0.76,0.55,3.14159,0.88,"B1-25"],["pop",289.055,-10.225,1.985,0.55,3.14159,0.958,"B1-25"],["cook",288.675,-8.635,2.69,0.55,3.14159,0.88,"B1-25"],["gate",287.6825,-10.225,0.76,0.55,3.14159,0.88,"B1-25"],["pop",293.705,-10.225,1.985,0.55,3.14159,0.958,"B1-25"],["cook",293.325,-8.635,2.69,0.55,3.14159,0.88,"B1-25"],["gate",292.3325,-10.225,0.76,0.55,3.14159,0.88,"B1-25"],["pop",296.555,-10.225,1.985,0.55,3.14159,0.958,"B1-25"],["cook",296.175,-8.635,2.69,0.55,3.14159,0.88,"B1-25"],["gate",295.1825,-10.225,0.76,0.55,3.14159,0.88,"B1-25"],["pop",304.205,-10.225,1.985,0.55,3.14159,0.958,"B1-26"],["cook",303.825,-8.635,2.69,0.55,3.14159,0.88,"B1-26"],["gate",302.8325,-10.225,0.76,0.55,3.14159,0.88,"B1-26"],["pop",307.055,-10.225,1.985,0.55,3.14159,0.958,"B1-26"],["cook",306.675,-8.635,2.69,0.55,3.14159,0.88,"B1-26"],["gate",305.6825,-10.225,0.76,0.55,3.14159,0.88,"B1-26"],["pop",311.705,-10.225,1.985,0.55,3.14159,0.958,"B1-26"],["cook",311.325,-8.635,2.69,0.55,3.14159,0.88,"B1-26"],["gate",310.3325,-10.225,0.76,0.55,3.14159,0.88,"B1-26"],["pop",314.555,-10.225,1.985,0.55,3.14159,0.958,"B1-26"],["cook",314.175,-8.635,2.69,0.55,3.14159,0.88,"B1-26"],["gate",313.1825,-10.225,0.76,0.55,3.14159,0.88,"B1-26"],["pop",285.445,-6.375,1.985,0.55,0,0.958,"B1-25"],["cook",285.825,-7.965,2.69,0.55,0,0.88,"B1-25"],["gate",286.8175,-6.375,0.76,0.55,0,0.88,"B1-25"],["pop",288.295,-6.375,1.985,0.55,0,0.958,"B1-25"],["cook",288.675,-7.965,2.69,0.55,0,0.88,"B1-25"],["gate",289.6675,-6.375,0.76,0.55,0,0.88,"B1-25"],["pop",292.945,-6.375,1.985,0.55,0,0.958,"B1-25"],["cook",293.325,-7.965,2.69,0.55,0,0.88,"B1-25"],["gate",294.3175,-6.375,0.76,0.55,0,0.88,"B1-25"],["pop",295.795,-6.375,1.985,0.55,0,0.958,"B1-25"],["cook",296.175,-7.965,2.69,0.55,0,0.88,"B1-25"],["gate",297.1675,-6.375,0.76,0.55,0,0.88,"B1-25"],["pop",303.445,-6.375,1.985,0.55,0,0.958,"B1-26"],["cook",303.825,-7.965,2.69,0.55,0,0.88,"B1-26"],["gate",304.8175,-6.375,0.76,0.55,0,0.88,"B1-26"],["pop",306.295,-6.375,1.985,0.55,0,0.958,"B1-26"],["cook",306.675,-7.965,2.69,0.55,0,0.88,"B1-26"],["gate",307.6675,-6.375,0.76,0.55,0,0.88,"B1-26"],["pop",310.945,-6.375,1.985,0.55,0,0.958,"B1-26"],["cook",311.325,-7.965,2.69,0.55,0,0.88,"B1-26"],["gate",312.3175,-6.375,0.76,0.55,0,0.88,"B1-26"],["pop",313.795,-6.375,1.985,0.55,0,0.958,"B1-26"],["cook",314.175,-7.965,2.69,0.55,0,0.88,"B1-26"],["gate",315.1675,-6.375,0.76,0.55,0,0.88,"B1-26"],["service",275.97,-3.62,2.74,0.7,-1.5708,0.958,"B1-14"],["gate",275.97,-5.37,0.76,0.7,-1.5708,0.88,"B1-14"],["service",275.97,0.38,2.74,0.7,-1.5708,0.958,"B1-15"],["gate",275.97,-1.37,0.76,0.7,-1.5708,0.88,"B1-15"],["service",275.97,4.38,2.74,0.7,-1.5708,0.958,"B1-16"],["gate",275.97,2.63,0.76,0.7,-1.5708,0.88,"B1-16"],["service",275.97,8.38,2.74,0.7,-1.5708,0.958,"B1-17"],["gate",275.97,6.63,0.76,0.7,-1.5708,0.88,"B1-17"],["service",275.97,12.48,2.56,0.7,-1.5708,0.958,"B1-18"],["gate",275.97,10.82,0.76,0.7,-1.5708,0.88,"B1-18"],["service",278.1,18.67,1.4,0.7,3.14159,0.958,"B1-19"],["gate",277.02,18.67,0.76,0.7,3.14159,0.88,"B1-19"],["service",282.13,18.67,4.14,0.7,3.14159,0.958,"B1-20"],["gate",279.68,18.67,0.76,0.7,3.14159,0.88,"B1-20"],["cook",265.93,-5.295,0.72,0.67,0,0.88,"B1-14"],["cook",266.815,-5.295,1,1,0,0.88,"B1-14"],["cook",267.84,-5.295,1,1,0,0.88,"B1-14"],["cook",268.815,-5.295,0.9,0.67,0,0.88,"B1-14"],["cook",269.84,-5.295,1.1,0.67,0,0.88,"B1-14"],["cook",271.015,-5.295,1.2,0.67,0,0.88,"B1-14"],["cook",272.24,-5.295,1.2,0.67,0,0.88,"B1-14"],["cook",273.1305,-5.295,0.531,0.67,0,0.88,"B1-14"],["cook",273.721,-5.295,0.6,0.6,0,0.88,"B1-14"],["cook",273.7,-2.65,1.1,0.68,3.14159,0.88,"B1-14"],["cook",272.525,-2.65,1.2,0.68,3.14159,0.88,"B1-14"],["cook",271.6,-2.65,0.6,0.68,3.14159,0.88,"B1-14"],["cook",270.825,-2.65,0.9,0.68,3.14159,0.88,"B1-14"],["cook",269.75,-2.65,1.2,0.68,3.14159,0.88,"B1-14"],["cook",268.495,-2.65,1.26,0.82,3.14159,0.88,"B1-14"],["cook",267.525,-2.65,0.63,0.78,3.14159,0.88,"B1-14"],["cook",266.685,-2.65,1,0.68,3.14159,0.88,"B1-14"],["cook",266.51,-1.34,0.92,0.68,0,0.88,"B1-15"],["cook",267.745,-1.34,1.5,0.75,0,0.88,"B1-15"],["cook",268.84,-1.34,0.64,0.68,0,0.88,"B1-15"],["cook",269.685,-1.34,1,1,0,0.88,"B1-15"],["cook",270.69,-1.34,0.96,0.75,0,0.88,"B1-15"],["cook",271.645,-1.34,0.9,0.68,0,0.88,"B1-15"],["cook",272.72,-1.34,1.2,0.68,0,0.88,"B1-15"],["cook",273.77,-1.34,0.85,0.68,0,0.88,"B1-15"],["cook",273.8,1.35,0.9,0.67,3.14159,0.88,"B1-15"],["cook",272.725,1.35,1.2,0.67,3.14159,0.88,"B1-15"],["cook",271.8,1.35,0.6,0.67,3.14159,0.88,"B1-15"],["cook",271.025,1.35,0.9,0.67,3.14159,0.88,"B1-15"],["cook",269.95,1.35,1.2,0.67,3.14159,0.88,"B1-15"],["cook",268.695,1.35,1.26,0.82,3.14159,0.88,"B1-15"],["cook",267.725,1.35,0.63,0.78,3.14159,0.88,"B1-15"],["cook",266.885,1.35,1,0.67,3.14159,0.88,"B1-15"],["cook",267.8,2.66,1.2,0.68,0,0.88,"B1-16"],["cook",268.975,2.66,1.1,0.68,0,0.88,"B1-16"],["cook",269.76,2.66,0.42,0.81,0,0.88,"B1-16"],["cook",270.205,2.66,0.42,0.81,0,0.88,"B1-16"],["cook",270.945,2.66,1.01,0.68,0,0.88,"B1-16"],["cook",271.925,2.66,0.9,0.68,0,0.88,"B1-16"],["cook",273.025,2.66,1.25,0.68,0,0.88,"B1-16"],["cook",273.65,5.35,1.2,0.69,3.14159,0.88,"B1-16"],["cook",272.725,5.35,0.6,0.69,3.14159,0.88,"B1-16"],["cook",271.95,5.35,0.9,0.69,3.14159,0.88,"B1-16"],["cook",270.875,5.35,1.2,0.69,3.14159,0.88,"B1-16"],["cook",269.62,5.35,1.26,0.82,3.14159,0.88,"B1-16"],["cook",268.65,5.35,0.63,0.78,3.14159,0.88,"B1-16"],["cook",267.81,5.35,1,0.69,3.14159,0.88,"B1-16"],["cook",268.79,6.64,0.72,0.72,0,0.88,"B1-17"],["cook",269.535,6.64,0.72,0.72,0,0.88,"B1-17"],["cook",270.28,6.64,0.72,0.75,0,0.88,"B1-17"],["cook",271.11,6.64,0.89,0.74,0,0.88,"B1-17"],["cook",272.18,6.64,1.2,0.65,0,0.88,"B1-17"],["cook",273.43,6.64,1.25,0.65,0,0.88,"B1-17"],["cook",273.65,9.34,1.2,0.65,3.14159,0.88,"B1-17"],["cook",272.725,9.34,0.6,0.65,3.14159,0.88,"B1-17"],["cook",271.95,9.34,0.9,0.65,3.14159,0.88,"B1-17"],["cook",270.875,9.34,1.2,0.65,3.14159,0.88,"B1-17"],["cook",269.62,9.34,1.26,0.82,3.14159,0.88,"B1-17"],["cook",269.965,10.64,0.91,0.9,0,0.88,"B1-18"],["cook",270.9,10.64,0.91,0.9,0,0.88,"B1-18"],["cook",271.745,10.64,0.73,0.74,0,0.88,"B1-18"],["cook",272.345,10.64,0.42,0.81,0,0.88,"B1-18"],["cook",272.79,10.64,0.42,0.81,0,0.88,"B1-18"],["cook",273.415,10.64,0.78,0.81,0,0.88,"B1-18"],["cook",274.06,15.72,1.38,0.65,3.14159,0.88,"B1-18"],["cook",272.9975,15.72,0.695,0.65,3.14159,0.88,"B1-18"],["cook",275.94,14.46,1.2,0.69,1.5708,0.88,"B1-18"],["cook",275.94,15.385,0.6,0.69,1.5708,0.88,"B1-18"],["cook",275.94,16.34,1.26,0.8,1.5708,0.88,"B1-18"],["cook",275.94,17.445,0.9,0.69,1.5708,0.88,"B1-18"],["cook",276.14,18.69,0.64,0.68,3.14159,0.88,"B1-19"],["cook",275.44,18.69,0.71,0.72,3.14159,0.88,"B1-19"],["cook",278.52,19.755,0.75,0.62,1.5708,0.88,"B1-19"],["cook",278.52,20.53,0.75,0.62,1.5708,0.88,"B1-19"],["cook",278.52,21.245,0.63,0.62,1.5708,0.88,"B1-19"],["cook",278.52,21.885,0.6,0.62,1.5708,0.88,"B1-19"],["cook",279.6,22.36,1.26,0.8,-1.5708,0.88,"B1-20"],["cook",279.6,21.14,1.13,0.74,-1.5708,0.88,"B1-20"],["cook",279.6,20.185,0.73,0.74,-1.5708,0.88,"B1-20"],["cook",283.92,20.077,0.914,0.762,1.5708,0.88,"B1-20"],["cook",283.92,20.769,0.42,0.81,1.5708,0.88,"B1-20"],["cook",283.92,21.214,0.42,0.81,1.5708,0.88,"B1-20"],["cook",283.92,21.974,1.05,0.7,1.5708,0.88,"B1-20"],["cook",283.92,23.124,1.2,0.7,1.5708,0.88,"B1-20"],["cook",283.92,24.049,0.6,0.7,1.5708,0.88,"B1-20"],["cook",283.92,24.689,0.63,0.7,1.5708,0.88,"B1-20"],["cook",270.47,-41.43,1.8,0.97,-1.5708,0.88,"B1-07"],["cook",270.47,-39.61,1.8,0.97,-1.5708,0.88,"B1-07"],["cook",270.47,-37.79,1.8,0.97,-1.5708,0.88,"B1-07"],["cook",270.47,-35.97,1.8,0.97,-1.5708,0.88,"B1-07"],["cook",270.47,-34.335,1.421,0.97,-1.5708,0.88,"B1-07"],["gate",270.47,-33.23,0.76,0.97,1.5708,0.88,"B1-07"],["cook",272.32,-43.365,1.8,0.87,0,0.88,"B1-07"],["cook",274.18,-43.365,1.8,0.87,0,0.88,"B1-07"],["cook",274.02,-39.965,2.27,0.95,0,0.88,"B1-07"],["cook",274.02,-40.935,2.27,0.95,3.14159,0.88,"B1-07"],["cook",274.02,-36.765,2.27,0.95,0,0.88,"B1-07"],["cook",274.02,-37.735,2.27,0.95,3.14159,0.88,"B1-07"],["cook",274.02,-33.38,1.82,0.71,3.14159,0.88,"B1-07"],["gate",272.73,-33.38,0.76,0.71,3.14159,0.88,"B1-07"],["cook",329.53,-41.43,1.8,0.97,1.5708,0.88,"B1-09"],["cook",329.53,-39.61,1.8,0.97,1.5708,0.88,"B1-09"],["cook",329.53,-37.79,1.8,0.97,1.5708,0.88,"B1-09"],["cook",329.53,-35.97,1.8,0.97,1.5708,0.88,"B1-09"],["cook",329.53,-34.335,1.421,0.97,1.5708,0.88,"B1-09"],["gate",329.53,-33.23,0.76,0.97,1.5708,0.88,"B1-09"],["cook",327.68,-43.365,1.8,0.87,0,0.88,"B1-09"],["cook",325.82,-43.365,1.8,0.87,0,0.88,"B1-09"],["cook",325.98,-39.965,2.27,0.95,0,0.88,"B1-09"],["cook",325.98,-40.935,2.27,0.95,3.14159,0.88,"B1-09"],["cook",325.98,-36.765,2.27,0.95,0,0.88,"B1-09"],["cook",325.98,-37.735,2.27,0.95,3.14159,0.88,"B1-09"],["cook",325.98,-33.38,1.82,0.71,3.14159,0.88,"B1-09"],["gate",324.69,-33.38,0.76,0.71,3.14159,0.88,"B1-09"],["cook",264.87,-43.42,1.2,0.72,0,0.88,"B1-06"],["cook",265.995,-43.42,1,0.72,0,0.88,"B1-06"],["cook",266.99,-43.42,0.94,0.72,0,0.88,"B1-06"],["cook",332.835,-43.42,1.19,0.72,0,0.88,"B1-08"],["cook",333.955,-43.42,1,1,0,0.88,"B1-08"],["cook",334.935,-43.42,0.91,0.9,0,0.88,"B1-08"],["cook",316.205,24.9525,1.245,1.092,-1.5708,0.88,"B1-22"],["cook",316.12,23.88,0.82,0.83,-1.5708,0.88,"B1-22"],["cook",316.12,23.08,0.73,0.83,-1.5708,0.88,"B1-22"],["cook",316.12,22.15,1.08,0.83,-1.5708,0.88,"B1-22"],["cook",316.12,21.26,0.65,0.83,-1.5708,0.88,"B1-22"],["cook",316.12,20.49,0.84,0.89,-1.5708,0.88,"B1-22"],["cook",316.12,19.24,1.61,1,-1.5708,0.88,"B1-22"],["cook",318.04,23.995,0.528,0.62,-1.5708,0.88,"B1-22"],["cook",318.04,24.53,0.51,0.6,-1.5708,0.88,"B1-22"],["cook",318.17,19.65,1.89,0.9,-1.5708,0.88,"B1-22"],["cook",318.17,21.21,1.2,0.76,-1.5708,0.88,"B1-22"],["cook",318.17,22.29,0.93,0.75,-1.5708,0.88,"B1-22"],["gate",318.17,23.15,0.76,0.7,1.5708,0.88,"B1-22"],["cook",320.499,19.765,0.997,1.06,-1.5708,0.88,"B1-22"],["cook",320.499,20.775,0.997,1.06,-1.5708,0.88,"B1-22"],["cook",323.42,20.38,2.43,0.6,2.38761,0.88,"B1-22"],["cook",324.19,18.61,1.23,0.52,0,0.88,"B1-22"],["cook",298.29,20.19,1.8,0.9,1.5708,0.88,"B1-23"],["cook",298.29,22.01,1.8,0.9,1.5708,0.88,"B1-23"],["cook",298.29,23.6,1.33,0.74,1.5708,0.88,"B1-23"],["cook",298.29,24.88,1.17,0.72,1.5708,0.88,"B1-23"],["gate",298.29,25.86,0.76,0.72,1.5708,0.88,"B1-23"],["cook",299.046,26.818,1.22,0.754,3.14159,0.88,"B1-23"],["cook",301.71,20.19,1.8,0.9,-1.5708,0.88,"B1-24"],["cook",301.71,22.01,1.8,0.9,-1.5708,0.88,"B1-24"],["cook",301.71,23.6,1.33,0.74,-1.5708,0.88,"B1-24"],["cook",301.71,24.88,1.17,0.72,-1.5708,0.88,"B1-24"],["gate",301.71,25.86,0.76,0.72,1.5708,0.88,"B1-24"],["cook",300.954,26.818,1.22,0.754,3.14159,0.88,"B1-24"],["cook",292.06,24.46,4.08,0.62,-1.5708,0.88,"B1-23"],["cook",295.12,23.83,1.94,0.9,-1.5708,0.88,"B1-23"],["cook",293.47,22.11,1.71,0.64,0,0.88,"B1-23"],["table",305.06,22.95,0.7,0.66,0,0.746,"B1-24"],["table",307.24,22.95,0.7,0.66,0,0.746,"B1-24"],["table",305.06,25.79,0.7,0.66,0,0.746,"B1-24"],["table",307.24,25.79,0.7,0.66,0,0.746,"B1-24"],["gate",282.95,-21.13,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",285,-21.13,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",287.05,-21.13,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",289.1,-21.13,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",291.15,-21.294,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",293.2,-21.294,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",295.25,-21.294,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",297.3,-21.294,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",299.35,-21.294,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",301.4,-21.294,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",303.45,-21.294,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",305.5,-21.294,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",307.55,-21.294,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",309.6,-21.13,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",311.65,-21.13,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",313.7,-21.13,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",315.75,-21.13,0.76,0.7,-1.5708,0.88,"B1-12"],["gate",300,-30.38,0.76,1.2,-1.5708,0.88,"B1-12"],["gate",327.075,9.42,0.76,0.95,-1.5708,0.88,"B1-21"],["gate",325.85,14.22,0.76,0.7,-1.5708,0.88,"B1-21"],["gate",331.85,-20.38,0.76,0.7,-1.5708,0.88,"B1-11"],["gate",295.75,-48.22,0.76,0.7,1.5708,0.88,"B1-05"],["gate",304.25,-48.22,0.76,0.7,1.5708,0.88,"B1-13"],["cook",295.3,-52.85,0.45,0.4,-1.5708,0.88,"B1-05"],["cook",304.7,-52.85,0.45,0.4,1.5708,0.88,"B1-13"],["cook",327.77,12.82,0.45,0.4,-1.5708,0.88,"B1-21"],["cook",268.31,-38.94,0.45,0.4,-1.5708,0.88,"B1-07"],["cook",331.69,-38.94,0.45,0.4,1.5708,0.88,"B1-09"],["cook",298.97,22.08,0.45,0.4,-1.5708,0.88,"B1-23"],["cook",300.87,19.64,0.75,0.6,0,0.88,"B1-24"],["table",299.4,-2.2,1.2,0.8,0,0.746,"B1-26"],["table",300.6,-2.2,1.2,0.8,0,0.746,"B1-26"],["table",299.4,0.7,1.2,0.8,0,0.746,"B1-26"],["table",300.6,0.7,1.2,0.8,0,0.746,"B1-26"],["table",299.4,3.6,1.2,0.8,0,0.746,"B1-26"],["table",300.6,3.6,1.2,0.8,0,0.746,"B1-26"],["table",299.4,6.02,1.2,0.8,0,0.746,"B1-26"],["table",300.6,6.02,1.2,0.8,0,0.746,"B1-26"],["table",299.4,13,1.2,0.8,0,0.746,"B1-26"],["table",300.6,13,1.2,0.8,0,0.746,"B1-26"],["table",287.6,13,1.2,0.8,0,0.746,"B1-25"],["table",288.8,13,1.2,0.8,0,0.746,"B1-25"],["table",291.2,13,1.2,0.8,0,0.746,"B1-25"],["table",292.4,13,1.2,0.8,0,0.746,"B1-25"],["table",294.8,13,1.2,0.8,0,0.746,"B1-25"],["table",296,13,1.2,0.8,0,0.746,"B1-25"],["table",304,13,1.2,0.8,0,0.746,"B1-26"],["table",305.2,13,1.2,0.8,0,0.746,"B1-26"],["escal",295.4,9.1,13.6,2.86,0,0.67,"ESC-C"],["escal",277.0,-20.5,4.0,15,0,0.66,"ESC-W"],["escal",323.0,-20.5,4.0,15,0,0.66,"ESC-E"]],"chairs":[[283.7,-2.825,0,"B1-25"],[283.7,-1.575,3.14159,"B1-25"],[284.3,-2.825,0,"B1-25"],[284.3,-1.575,3.14159,"B1-25"],[284.9,-2.825,0,"B1-25"],[284.9,-1.575,3.14159,"B1-25"],[285.5,-2.825,0,"B1-25"],[285.5,-1.575,3.14159,"B1-25"],[287.3,-2.825,0,"B1-25"],[287.3,-1.575,3.14159,"B1-25"],[287.9,-2.825,0,"B1-25"],[287.9,-1.575,3.14159,"B1-25"],[288.5,-2.825,0,"B1-25"],[288.5,-1.575,3.14159,"B1-25"],[289.1,-2.825,0,"B1-25"],[289.1,-1.575,3.14159,"B1-25"],[290.9,-2.825,0,"B1-25"],[290.9,-1.575,3.14159,"B1-25"],[291.5,-2.825,0,"B1-25"],[291.5,-1.575,3.14159,"B1-25"],[292.1,-2.825,0,"B1-25"],[292.1,-1.575,3.14159,"B1-25"],[292.7,-2.825,0,"B1-25"],[292.7,-1.575,3.14159,"B1-25"],[294.5,-2.825,0,"B1-25"],[294.5,-1.575,3.14159,"B1-25"],[295.1,-2.825,0,"B1-25"],[295.1,-1.575,3.14159,"B1-25"],[295.7,-2.825,0,"B1-25"],[295.7,-1.575,3.14159,"B1-25"],[296.3,-2.825,0,"B1-25"],[296.3,-1.575,3.14159,"B1-25"],[303.7,-2.825,0,"B1-26"],[303.7,-1.575,3.14159,"B1-26"],[304.3,-2.825,0,"B1-26"],[304.3,-1.575,3.14159,"B1-26"],[304.9,-2.825,0,"B1-26"],[304.9,-1.575,3.14159,"B1-26"],[305.5,-2.825,0,"B1-26"],[305.5,-1.575,3.14159,"B1-26"],[307.3,-2.825,0,"B1-26"],[307.3,-1.575,3.14159,"B1-26"],[307.9,-2.825,0,"B1-26"],[307.9,-1.575,3.14159,"B1-26"],[308.5,-2.825,0,"B1-26"],[308.5,-1.575,3.14159,"B1-26"],[309.1,-2.825,0,"B1-26"],[309.1,-1.575,3.14159,"B1-26"],[310.9,-2.825,0,"B1-26"],[310.9,-1.575,3.14159,"B1-26"],[311.5,-2.825,0,"B1-26"],[311.5,-1.575,3.14159,"B1-26"],[312.1,-2.825,0,"B1-26"],[312.1,-1.575,3.14159,"B1-26"],[312.7,-2.825,0,"B1-26"],[312.7,-1.575,3.14159,"B1-26"],[314.5,-2.825,0,"B1-26"],[314.5,-1.575,3.14159,"B1-26"],[315.1,-2.825,0,"B1-26"],[315.1,-1.575,3.14159,"B1-26"],[315.7,-2.825,0,"B1-26"],[315.7,-1.575,3.14159,"B1-26"],[316.3,-2.825,0,"B1-26"],[316.3,-1.575,3.14159,"B1-26"],[283.7,0.075,0,"B1-25"],[283.7,1.325,3.14159,"B1-25"],[284.3,0.075,0,"B1-25"],[284.3,1.325,3.14159,"B1-25"],[284.9,0.075,0,"B1-25"],[284.9,1.325,3.14159,"B1-25"],[285.5,0.075,0,"B1-25"],[285.5,1.325,3.14159,"B1-25"],[287.3,0.075,0,"B1-25"],[287.3,1.325,3.14159,"B1-25"],[287.9,0.075,0,"B1-25"],[287.9,1.325,3.14159,"B1-25"],[288.5,0.075,0,"B1-25"],[288.5,1.325,3.14159,"B1-25"],[289.1,0.075,0,"B1-25"],[289.1,1.325,3.14159,"B1-25"],[290.9,0.075,0,"B1-25"],[290.9,1.325,3.14159,"B1-25"],[291.5,0.075,0,"B1-25"],[291.5,1.325,3.14159,"B1-25"],[292.1,0.075,0,"B1-25"],[292.1,1.325,3.14159,"B1-25"],[292.7,0.075,0,"B1-25"],[292.7,1.325,3.14159,"B1-25"],[294.5,0.075,0,"B1-25"],[294.5,1.325,3.14159,"B1-25"],[295.1,0.075,0,"B1-25"],[295.1,1.325,3.14159,"B1-25"],[295.7,0.075,0,"B1-25"],[295.7,1.325,3.14159,"B1-25"],[296.3,0.075,0,"B1-25"],[296.3,1.325,3.14159,"B1-25"],[303.7,0.075,0,"B1-26"],[303.7,1.325,3.14159,"B1-26"],[304.3,0.075,0,"B1-26"],[304.3,1.325,3.14159,"B1-26"],[304.9,0.075,0,"B1-26"],[304.9,1.325,3.14159,"B1-26"],[305.5,0.075,0,"B1-26"],[305.5,1.325,3.14159,"B1-26"],[307.3,0.075,0,"B1-26"],[307.3,1.325,3.14159,"B1-26"],[307.9,0.075,0,"B1-26"],[307.9,1.325,3.14159,"B1-26"],[308.5,0.075,0,"B1-26"],[308.5,1.325,3.14159,"B1-26"],[309.1,0.075,0,"B1-26"],[309.1,1.325,3.14159,"B1-26"],[310.9,0.075,0,"B1-26"],[310.9,1.325,3.14159,"B1-26"],[311.5,0.075,0,"B1-26"],[311.5,1.325,3.14159,"B1-26"],[312.1,0.075,0,"B1-26"],[312.1,1.325,3.14159,"B1-26"],[312.7,0.075,0,"B1-26"],[312.7,1.325,3.14159,"B1-26"],[314.5,0.075,0,"B1-26"],[314.5,1.325,3.14159,"B1-26"],[315.1,0.075,0,"B1-26"],[315.1,1.325,3.14159,"B1-26"],[315.7,0.075,0,"B1-26"],[315.7,1.325,3.14159,"B1-26"],[316.3,0.075,0,"B1-26"],[316.3,1.325,3.14159,"B1-26"],[283.7,2.975,0,"B1-25"],[283.7,4.225,3.14159,"B1-25"],[284.3,2.975,0,"B1-25"],[284.3,4.225,3.14159,"B1-25"],[284.9,2.975,0,"B1-25"],[284.9,4.225,3.14159,"B1-25"],[285.5,2.975,0,"B1-25"],[285.5,4.225,3.14159,"B1-25"],[287.3,2.975,0,"B1-25"],[287.3,4.225,3.14159,"B1-25"],[287.9,2.975,0,"B1-25"],[287.9,4.225,3.14159,"B1-25"],[288.5,2.975,0,"B1-25"],[288.5,4.225,3.14159,"B1-25"],[289.1,2.975,0,"B1-25"],[289.1,4.225,3.14159,"B1-25"],[290.9,2.975,0,"B1-25"],[290.9,4.225,3.14159,"B1-25"],[291.5,2.975,0,"B1-25"],[291.5,4.225,3.14159,"B1-25"],[292.1,2.975,0,"B1-25"],[292.1,4.225,3.14159,"B1-25"],[292.7,2.975,0,"B1-25"],[292.7,4.225,3.14159,"B1-25"],[294.5,2.975,0,"B1-25"],[294.5,4.225,3.14159,"B1-25"],[295.1,2.975,0,"B1-25"],[295.1,4.225,3.14159,"B1-25"],[295.7,2.975,0,"B1-25"],[295.7,4.225,3.14159,"B1-25"],[296.3,2.975,0,"B1-25"],[296.3,4.225,3.14159,"B1-25"],[303.7,2.975,0,"B1-26"],[303.7,4.225,3.14159,"B1-26"],[304.3,2.975,0,"B1-26"],[304.3,4.225,3.14159,"B1-26"],[304.9,2.975,0,"B1-26"],[304.9,4.225,3.14159,"B1-26"],[305.5,2.975,0,"B1-26"],[305.5,4.225,3.14159,"B1-26"],[307.3,2.975,0,"B1-26"],[307.3,4.225,3.14159,"B1-26"],[307.9,2.975,0,"B1-26"],[307.9,4.225,3.14159,"B1-26"],[308.5,2.975,0,"B1-26"],[308.5,4.225,3.14159,"B1-26"],[309.1,2.975,0,"B1-26"],[309.1,4.225,3.14159,"B1-26"],[310.9,2.975,0,"B1-26"],[310.9,4.225,3.14159,"B1-26"],[311.5,2.975,0,"B1-26"],[311.5,4.225,3.14159,"B1-26"],[312.1,2.975,0,"B1-26"],[312.1,4.225,3.14159,"B1-26"],[312.7,2.975,0,"B1-26"],[312.7,4.225,3.14159,"B1-26"],[314.5,2.975,0,"B1-26"],[314.5,4.225,3.14159,"B1-26"],[315.1,2.975,0,"B1-26"],[315.1,4.225,3.14159,"B1-26"],[315.7,2.975,0,"B1-26"],[315.7,4.225,3.14159,"B1-26"],[316.3,2.975,0,"B1-26"],[316.3,4.225,3.14159,"B1-26"],[307.3,5.875,0,"B1-26"],[307.3,7.125,3.14159,"B1-26"],[307.9,5.875,0,"B1-26"],[307.9,7.125,3.14159,"B1-26"],[308.5,5.875,0,"B1-26"],[308.5,7.125,3.14159,"B1-26"],[309.1,5.875,0,"B1-26"],[309.1,7.125,3.14159,"B1-26"],[307.3,8.775,0,"B1-26"],[307.3,10.025,3.14159,"B1-26"],[307.9,8.775,0,"B1-26"],[307.9,10.025,3.14159,"B1-26"],[308.5,8.775,0,"B1-26"],[308.5,10.025,3.14159,"B1-26"],[309.1,8.775,0,"B1-26"],[309.1,10.025,3.14159,"B1-26"],[283.7,12.375,0,"B1-25"],[283.7,13.625,3.14159,"B1-25"],[284.3,12.375,0,"B1-25"],[284.3,13.625,3.14159,"B1-25"],[284.9,12.375,0,"B1-25"],[284.9,13.625,3.14159,"B1-25"],[285.5,12.375,0,"B1-25"],[285.5,13.625,3.14159,"B1-25"],[307.3,12.375,0,"B1-26"],[307.3,13.625,3.14159,"B1-26"],[307.9,12.375,0,"B1-26"],[307.9,13.625,3.14159,"B1-26"],[308.5,12.375,0,"B1-26"],[308.5,13.625,3.14159,"B1-26"],[309.1,12.375,0,"B1-26"],[309.1,13.625,3.14159,"B1-26"],[310.9,12.375,0,"B1-26"],[310.9,13.625,3.14159,"B1-26"],[311.5,12.375,0,"B1-26"],[311.5,13.625,3.14159,"B1-26"],[312.1,12.375,0,"B1-26"],[312.1,13.625,3.14159,"B1-26"],[312.7,12.375,0,"B1-26"],[312.7,13.625,3.14159,"B1-26"],[314.5,12.375,0,"B1-26"],[314.5,13.625,3.14159,"B1-26"],[315.1,12.375,0,"B1-26"],[315.1,13.625,3.14159,"B1-26"],[315.7,12.375,0,"B1-26"],[315.7,13.625,3.14159,"B1-26"],[316.3,12.375,0,"B1-26"],[316.3,13.625,3.14159,"B1-26"],[305.06,22.338,0,"B1-24"],[305.06,23.562,0,"B1-24"],[307.24,22.338,0,"B1-24"],[307.24,23.562,0,"B1-24"],[305.06,25.178,0,"B1-24"],[305.06,26.402,0,"B1-24"],[307.24,25.178,0,"B1-24"],[307.24,26.402,0,"B1-24"],[299.1,-2.825,0,"B1-26"],[299.1,-1.575,3.14159,"B1-26"],[299.7,-2.825,0,"B1-26"],[299.7,-1.575,3.14159,"B1-26"],[300.3,-2.825,0,"B1-26"],[300.3,-1.575,3.14159,"B1-26"],[300.9,-2.825,0,"B1-26"],[300.9,-1.575,3.14159,"B1-26"],[299.1,0.075,0,"B1-26"],[299.1,1.325,3.14159,"B1-26"],[299.7,0.075,0,"B1-26"],[299.7,1.325,3.14159,"B1-26"],[300.3,0.075,0,"B1-26"],[300.3,1.325,3.14159,"B1-26"],[300.9,0.075,0,"B1-26"],[300.9,1.325,3.14159,"B1-26"],[299.1,2.975,0,"B1-26"],[299.1,4.225,3.14159,"B1-26"],[299.7,2.975,0,"B1-26"],[299.7,4.225,3.14159,"B1-26"],[300.3,2.975,0,"B1-26"],[300.3,4.225,3.14159,"B1-26"],[300.9,2.975,0,"B1-26"],[300.9,4.225,3.14159,"B1-26"],[299.1,5.395,0,"B1-26"],[299.1,6.645,3.14159,"B1-26"],[299.7,5.395,0,"B1-26"],[299.7,6.645,3.14159,"B1-26"],[300.3,5.395,0,"B1-26"],[300.3,6.645,3.14159,"B1-26"],[300.9,5.395,0,"B1-26"],[300.9,6.645,3.14159,"B1-26"],[299.1,12.375,0,"B1-26"],[299.1,13.625,3.14159,"B1-26"],[299.7,12.375,0,"B1-26"],[299.7,13.625,3.14159,"B1-26"],[300.3,12.375,0,"B1-26"],[300.3,13.625,3.14159,"B1-26"],[300.9,12.375,0,"B1-26"],[300.9,13.625,3.14159,"B1-26"],[287.3,12.375,0,"B1-25"],[287.3,13.625,3.14159,"B1-25"],[287.9,12.375,0,"B1-25"],[287.9,13.625,3.14159,"B1-25"],[288.5,12.375,0,"B1-25"],[288.5,13.625,3.14159,"B1-25"],[289.1,12.375,0,"B1-25"],[289.1,13.625,3.14159,"B1-25"],[290.9,12.375,0,"B1-25"],[290.9,13.625,3.14159,"B1-25"],[291.5,12.375,0,"B1-25"],[291.5,13.625,3.14159,"B1-25"],[292.1,12.375,0,"B1-25"],[292.1,13.625,3.14159,"B1-25"],[292.7,12.375,0,"B1-25"],[292.7,13.625,3.14159,"B1-25"],[294.5,12.375,0,"B1-25"],[294.5,13.625,3.14159,"B1-25"],[295.1,12.375,0,"B1-25"],[295.1,13.625,3.14159,"B1-25"],[295.7,12.375,0,"B1-25"],[295.7,13.625,3.14159,"B1-25"],[296.3,12.375,0,"B1-25"],[296.3,13.625,3.14159,"B1-25"],[303.7,12.375,0,"B1-26"],[303.7,13.625,3.14159,"B1-26"],[304.3,12.375,0,"B1-26"],[304.3,13.625,3.14159,"B1-26"],[304.9,12.375,0,"B1-26"],[304.9,13.625,3.14159,"B1-26"],[305.5,12.375,0,"B1-26"],[305.5,13.625,3.14159,"B1-26"]],"zones":[["B1-01","청소·미화 창고(서)","staff",[[269,-47.6],[269,-54.7],[268.97,-54.7],[268.57,-54.38],[267.89,-53.75],[267.25,-53.09],[266.67,-52.37],[266.13,-51.62],[265.65,-50.83],[265.24,-50],[264.87,-49.16],[264.57,-48.28],[264.39,-47.6],[269,-47.6]]],["B1-02","방재 분실(소방 장비)(동)","staff",[[331,-54.7],[331,-47.6],[335.62,-47.6],[335.42,-48.3],[335.11,-49.17],[334.76,-50.02],[334.34,-50.85],[333.86,-51.64],[333.31,-52.38],[332.73,-53.1],[332.1,-53.77],[331.42,-54.4],[331.03,-54.7],[331,-54.7]]],["B1-03","손님 화장실 A(서)","wc",[[269,-47.6],[275.2,-47.6],[275.2,-57.36],[274.31,-57.21],[273.41,-56.99],[272.53,-56.7],[271.68,-56.34],[270.85,-55.94],[270.05,-55.48],[269.29,-54.96],[269,-54.73],[269,-47.6]]],["B1-04","손님 화장실 B(동)","wc",[[324.8,-47.6],[331,-47.6],[331,-54.72],[330.69,-54.96],[329.93,-55.49],[329.13,-55.95],[328.3,-56.36],[327.45,-56.72],[326.57,-56.99],[325.67,-57.21],[324.8,-57.35],[324.8,-47.6]]],["A.비상EV","비상용 EV(A)","ev",[[275.2,-57.2],[275.2,-53.2],[279.2,-53.2],[279.2,-57.2],[275.2,-57.2]]],["A.승강장","비상용 EV 승강장(A)","lobby",[[275.2,-53.2],[275.2,-47.6],[279.2,-47.6],[279.2,-53.2],[275.2,-53.2]]],["A.계단","특별피난계단(A) B5~RF","stair",[[279.2,-57.8],[279.2,-51.6],[283.2,-51.6],[283.2,-57.8],[279.2,-57.8]]],["A.부속실","계단 부속실(A)","lobby",[[279.2,-51.6],[279.2,-47.6],[283.2,-47.6],[283.2,-51.6],[279.2,-51.6]]],["A.EV","손님 EV 2대(A) B5~13F","ev",[[283.2,-54.7],[283.2,-47.6],[286.3,-47.6],[286.3,-54.7],[283.2,-54.7]]],["A.DSPS","설비 샤프트 DS·PS(A) + 곡벽 뒤 배관 공간","pipe",[[286.3,-59.12],[286.17,-59.1],[282.51,-58.56],[279.78,-58.08],[277.97,-57.7],[277.06,-57.54],[275.22,-57.36],[275.2,-57.36],[275.2,-57.2],[279.2,-57.2],[279.2,-57.8],[283.2,-57.8],[283.2,-54.7],[286.3,-54.7],[286.3,-59.12]]],["A.EV홀","EV홀(A)","hall",[[286.3,-47.6],[289.3,-47.6],[289.3,-59.45],[288,-59.33],[286.3,-59.12],[286.3,-47.6]]],["B.비상EV","비상용 EV(B)","ev",[[320.8,-57.2],[320.8,-53.2],[324.8,-53.2],[324.8,-57.2],[320.8,-57.2]]],["B.승강장","비상용 EV 승강장(B)","lobby",[[320.8,-53.2],[320.8,-47.6],[324.8,-47.6],[324.8,-53.2],[320.8,-53.2]]],["B.계단","특별피난계단(B) B5~RF","stair",[[316.8,-57.8],[316.8,-51.6],[320.8,-51.6],[320.8,-57.8],[316.8,-57.8]]],["B.부속실","계단 부속실(B)","lobby",[[316.8,-51.6],[316.8,-47.6],[320.8,-47.6],[320.8,-51.6],[316.8,-51.6]]],["B.EV","손님 EV 2대(B) B5~13F","ev",[[313.7,-54.7],[313.7,-47.6],[316.8,-47.6],[316.8,-54.7],[313.7,-54.7]]],["B.DSPS","설비 샤프트 DS·PS(B) + 곡벽 뒤 배관 공간","pipe",[[316.8,-54.7],[316.8,-57.8],[320.8,-57.8],[320.8,-57.2],[324.8,-57.2],[324.8,-57.35],[324.76,-57.36],[322.92,-57.53],[320.2,-58.08],[318.38,-58.41],[315.65,-58.85],[313.7,-59.11],[313.7,-54.7],[316.8,-54.7]]],["B.EV홀","EV홀(B)","hall",[[310.7,-47.6],[313.7,-47.6],[313.7,-59.11],[312.9,-59.21],[310.7,-59.45],[310.7,-47.6]]],["B1-05","한결 발효식품(김치·장·젓갈)","shop",[[289.3,-47.6],[297,-47.6],[297,-59.96],[295.37,-59.9],[292.6,-59.75],[289.3,-59.45],[289.3,-47.6]]],["B1-48","마켓 보충 창고(푸른장)","store",[[297,-47.6],[303,-47.6],[303,-59.96],[302.76,-59.97],[299.99,-60],[297.22,-59.97],[297,-59.96],[297,-47.6]]],["B1-13","다온 차·건강식품(차·꿀·홍삼)","shop",[[303,-47.6],[310.7,-47.6],[310.7,-59.45],[309.22,-59.61],[306.46,-59.81],[303,-59.96],[303,-47.6]]],["W2.화물","화물 EV(W2) B5~15F","ev",[[264.4,-44],[268,-44],[268,-47.6],[264.4,-47.6],[264.4,-47.35],[264.45,-47.35],[264.45,-44.6],[264.4,-44.6],[264.4,-44]]],["E2.화물","화물 EV(E2) B2~15F","ev",[[335.6,-47.6],[332,-47.6],[332,-44],[335.6,-44],[335.6,-44.6],[335.55,-44.6],[335.55,-47.35],[335.6,-47.35],[335.6,-47.6]]],["B1-06","수산 손질실","kitchen",[[264,-41.6],[264,-44],[268,-44],[268,-41.6],[264,-41.6]]],["B1-07","물비늘 수산","shop",[[268,-44],[268,-31],[277,-31],[277,-44],[268,-44]]],["B1-08","반찬 조리실","kitchen",[[332,-41.6],[332,-44],[336,-44],[336,-41.6],[332,-41.6]]],["B1-09","오늘찬 델리","shop",[[323,-44],[323,-31],[332,-31],[332,-44],[323,-44]]],["W2.계단","특별피난계단(W2) B5~12F","stair",[[268,-31],[268,-39],[264.03,-39],[264.05,-34.49],[264.05,-31],[268,-31]]],["W2.부속실","계단 부속실(W2)","lobby",[[268,-28],[268,-31],[264.05,-31],[264.05,-28],[268,-28]]],["W2.EV","손님 EV(W2) B5~12F","ev",[[268,-28],[268,-23.6],[270.5,-23.6],[270.5,-28],[268,-28]]],["E2.계단","특별피난계단(E2) B5~12F","stair",[[332,-39],[332,-31],[335.97,-31],[335.98,-39],[332,-39]]],["E2.부속실","계단 부속실(E2)","lobby",[[332,-31],[332,-28],[335.97,-28],[335.97,-31],[332,-31]]],["E2.EV","손님 EV(E2) B5~12F","ev",[[329.5,-28],[329.5,-23.6],[332,-23.6],[332,-28],[329.5,-28]]],["B1-10","고객 물품 보관함","service",[[264.05,-28],[264.05,-27.99],[264,-27.99],[264,-23.6],[264,-17],[272,-17],[272,-23.6],[268,-23.6],[268,-28],[264.05,-28]]],["B1-11","수유실·유모차 대여","service",[[332,-28],[332,-23.6],[328,-23.6],[328,-17],[336,-17],[336,-23.6],[336,-27.99],[335.97,-27.99],[335.97,-28],[332,-28]]],["W1.계단","특별피난계단(W1) B5~10F","stair",[[268,-9],[268,-17],[264,-17],[264,-9],[268,-9]]],["W1.부속실","계단 부속실(W1)","lobby",[[270.5,-6],[270.5,-9],[264,-9],[264,-6],[270.5,-6]]],["W1.EV","손님 EV 2대(W1) B5~10F","ev",[[268,-17],[268,-9],[270.5,-9],[270.5,-17],[268,-17]]],["E1.계단","특별피난계단(E1) B5~10F","stair",[[336,-17],[332,-17],[332,-9],[336,-9],[336,-17]]],["E1.부속실","계단 부속실(E1)","lobby",[[336,-9],[329.5,-9],[329.5,-6],[335.98,-6],[336,-6.77],[336,-9]]],["E1.EV","손님 EV 2대(E1) B5~10F","ev",[[329.5,-17],[329.5,-9],[332,-9],[332,-17],[329.5,-17]]],["B1-12","푸른장 마켓(신선·그로서리·계산대)","shop",[[280,-44],[280,-16.3],[320,-16.3],[320,-44],[280,-44]]],["B1-14","한상마루 주방 1 · 무쇠솥 곰탕","stall",[[276.5,-2],[276.5,-6],[264,-6],[264,-5.82],[264.06,-3.98],[264.21,-2.14],[264.23,-2],[276.5,-2]]],["B1-15","한상마루 주방 2 · 면가락 칼국수","stall",[[276.5,2],[276.5,-2],[264.23,-2],[264.33,-1.22],[264.46,-0.3],[264.8,1.51],[264.92,2],[276.5,2]]],["B1-16","한상마루 주방 3 · 도롱 분식","stall",[[276.5,6],[276.5,2],[264.92,2],[265.23,3.31],[265.48,4.2],[266.05,5.96],[266.06,6],[276.5,6]]],["B1-17","한상마루 주방 4 · 유즈나미 라멘","stall",[[276.5,10],[276.5,6],[266.06,6],[266.37,6.83],[267.07,8.53],[267.76,10],[276.5,10]]],["B1-18","한상마루 주방 5 · 붉은등 반점","stall",[[276.5,18.2],[276.5,10],[267.76,10],[267.86,10.21],[268.74,11.83],[269.69,13.42],[270.72,14.95],[271.84,16.42],[272.43,17.13],[273.03,17.84],[273.37,18.2],[276.5,18.2]]],["B1-19","한상마루 주방 6 · 사테라 쌀국수","stall",[[279,18.2],[273.37,18.2],[274.29,19.19],[275.61,20.48],[277.01,21.69],[277.73,22.27],[279,23.22],[279,18.2]]],["B1-20","한상마루 주방 7 · BUN & BRICK","stall",[[284.5,18.2],[279,18.2],[279,23.22],[279.21,23.38],[280.74,24.4],[282.33,25.36],[283.96,26.22],[284.5,26.47],[284.5,18.2]]],["B1-21","CAVELIAN 와인","shop",[[323.5,-6],[323.5,18.2],[326.64,18.2],[326.98,17.82],[328.16,16.4],[329.28,14.93],[330.32,13.4],[331.27,11.82],[332.15,10.19],[332.94,8.52],[333.63,6.81],[334.25,5.06],[334.78,3.29],[335.38,0.59],[335.68,-1.24],[335.87,-3.08],[335.93,-4],[335.98,-6],[323.5,-6]]],["B1-22","밀결 베이커리·커피","shop",[[315.5,18.2],[315.5,26.49],[316.06,26.21],[318.49,24.88],[320.05,23.9],[321.56,22.82],[323.01,21.67],[324.4,20.46],[326.37,18.51],[326.64,18.2],[315.5,18.2]]],["S서.장애인WC","장애인 화장실(S서)","wc",[[287.75,18.2],[284.5,18.2],[284.5,26.47],[285.64,27],[287.35,27.7],[287.75,27.84],[287.75,18.2]]],["S서.부속실","계단 부속실(S서)","lobby",[[287.75,18.2],[287.75,21.4],[291.55,21.4],[291.55,18.2],[287.75,18.2]]],["S서.계단","특별피난계단(S서)","stair",[[287.75,21.4],[287.75,27.4],[291.55,27.4],[291.55,21.4],[287.75,21.4]]],["S서.EV","손님 EV(S서)","ev",[[291.55,18.2],[291.55,21.6],[295.05,21.6],[295.05,18.2],[291.55,18.2]]],["S동.장애인WC","장애인 화장실(S동)","wc",[[315.5,18.2],[312.25,18.2],[312.25,27.83],[313.53,27.36],[315.23,26.62],[315.5,26.49],[315.5,18.2]]],["S동.부속실","계단 부속실(S동)","lobby",[[308.45,18.2],[308.45,21.4],[312.25,21.4],[312.25,18.2],[308.45,18.2]]],["S동.계단","특별피난계단(S동)","stair",[[308.45,21.4],[308.45,27.4],[312.25,27.4],[312.25,21.4],[308.45,21.4]]],["S동.EV","손님 EV(S동)","ev",[[304.95,18.2],[304.95,21.6],[308.45,21.6],[308.45,18.2],[304.95,18.2]]],["B1-23","보드레 과자점","shop",[[295.05,21.6],[291.55,21.6],[291.55,27.4],[300,27.4],[300,18.2],[295.05,18.2],[295.05,21.6]]],["B1-24","CRÉMOLLE 디저트","shop",[[308.45,21.6],[304.95,21.6],[304.95,18.2],[300,18.2],[300,27.4],[308.45,27.4],[308.45,21.6]]],["B1-49","보드레 보충 창고","store",[[287.75,27.4],[287.75,27.84],[289.09,28.3],[290.87,28.82],[291.55,28.98],[292.67,29.24],[294.49,29.57],[296.32,29.81],[298.16,29.95],[299.09,29.98],[300,29.98],[300,27.4],[291.55,27.4],[287.75,27.4]]],["B1-50","CRÉMOLLE 보충 창고","store",[[300.93,29.98],[302.78,29.89],[304.62,29.7],[306.45,29.42],[308.25,29.03],[308.45,28.98],[310.04,28.57],[311.8,28],[312.25,27.83],[312.25,27.4],[308.45,27.4],[300,27.4],[300,29.98],[300.93,29.98]]],["C","복도","walk",[[336,-6.77],[335.98,-6],[335.93,-4],[336,-6.77]]],["W3.직원","직원 EV(W3) B1~15F","ev",[[264.05,-39],[264.05,-41.6],[268,-41.6],[268,-39],[264.05,-39]]],["E3.직원","직원 EV(E3) B1~15F","ev",[[332,-39],[332,-41.6],[335.95,-41.6],[335.95,-39],[332,-39]]]],"entries":[["A.비상EV",277.2,-53.2,1.8,"ev"],["A.EV",286.3,-52.925,1.25,"ev"],["A.EV",286.3,-49.375,1.25,"ev"],["W2.화물",264.45,-45.975,1.8,"ev"],["W2.EV",270.5,-25.8,1.1,"ev"],["W1.EV",270.5,-11,1.1,"ev"],["W1.EV",270.5,-15,1.1,"ev"],["S서.EV",293.3,18.2,1.1,"ev"],["B.비상EV",322.8,-53.2,1.8,"ev"],["B.EV",313.7,-52.925,1.25,"ev"],["B.EV",313.7,-49.375,1.25,"ev"],["E2.화물",335.55,-45.975,1.8,"ev"],["E2.EV",329.5,-25.8,1.1,"ev"],["E1.EV",329.5,-11,1.1,"ev"],["E1.EV",329.5,-15,1.1,"ev"],["S동.EV",306.7,18.2,1.1,"ev"],["B1-01",265.89,-51.225,0.9,"staff"],["B1-02",334.1,-51.245,0.9,"staff"],["B1-03",272.1,-47.6,1.8,"wc"],["B1-04",327.9,-47.6,1.8,"wc"],["A.승강장",277.2,-47.6,1.2,"fire"],["A.계단",281.2,-51.6,1,"fire"],["A.부속실",281.2,-47.6,1.2,"fire"],["A.DSPS",286.3,-56.91,0.9,"staff"],["B.승강장",322.8,-47.6,1.2,"fire"],["B.계단",318.8,-51.6,1,"fire"],["B.부속실",318.8,-47.6,1.2,"fire"],["B.DSPS",313.7,-56.9,0.9,"staff"],["B1-05",293.31918,-59.78432,1.2,"staff"],["B1-48",301.00994,-59.98895,1.8,"staff"],["B1-12",300,-44,1.8,"staff"],["B1-13",307.17812,-59.75796,1.2,"staff"],["B1-06",264.015,-42.8,1.2,"staff"],["B1-06",268,-42.8,1.2,"staff"],["B1-08",335.985,-42.8,1.2,"staff"],["B1-08",332,-42.8,1.2,"staff"],["W2.계단",266.02,-31,1,"fire"],["W2.부속실",268,-29.5,1.2,"fire"],["E2.계단",333.99,-31,1,"fire"],["E2.부속실",332,-29.5,1.2,"fire"],["W1.계단",266,-9,1,"fire"],["W1.부속실",270.5,-7.5,1.2,"fire"],["E1.계단",334,-9,1,"fire"],["E1.부속실",329.5,-7.5,1.2,"fire"],["B1-14",264.03653,-4.69962,1.2,"staff"],["B1-15",264.59292,0.40762,1.2,"staff"],["B1-16",265.70184,4.88497,1.2,"staff"],["B1-17",266.79586,7.86423,1.2,"staff"],["B1-18",270.28478,14.30351,1.2,"staff"],["B1-19",276.15474,20.95081,1.2,"staff"],["B1-20",281.66933,24.96111,1.2,"staff"],["B1-21",333.36058,7.47769,1.2,"staff"],["B1-22",320.97437,23.23886,1.2,"staff"],["S서.장애인WC",286.12,18.2,1.2,"slide"],["S서.부속실",289.65,18.2,1.2,"fire"],["S서.계단",289.65,21.4,1,"fire"],["S동.장애인WC",313.88,18.2,1.2,"slide"],["S동.부속실",310.35,18.2,1.2,"fire"],["S동.계단",310.35,21.4,1,"fire"],["B1-49",293.77978,29.44122,1.2,"staff"],["B1-49",295.77,27.4,1.2,"staff"],["B1-50",305.73828,29.5289,1.2,"staff"],["B1-50",304.23,27.4,1.2,"staff"],["B1-35",326.8224,24.6132,1.2,"staff"],["A.EV홀",287.8,-47.6,2.8,"open"],["B.EV홀",312.2,-47.6,2.8,"open"],["B1-05",293.15,-47.6,7.5,"open"],["B1-13",306.85,-47.6,7.5,"open"],["B1-07",277,-37.5,12.8,"open"],["B1-09",323,-37.5,12.8,"open"],["B1-10",272,-20.3,6.4,"open"],["B1-10",271.22,-17,1.36,"open"],["B1-11",328,-20.3,6.4,"open"],["B1-11",328.78,-17,1.36,"open"],["B1-12",280,-41.7,3,"open"],["B1-12",320,-41.7,3,"open"],["B1-12",300,-16.3,4,"open"],["B1-14",273.47,-6,5.86,"open"],["B1-15",276.5,0,3.8,"open"],["B1-16",276.5,4,3.8,"open"],["B1-17",276.5,8,3.8,"open"],["B1-18",276.5,14.1,8,"open"],["B1-19",277.72,18.2,2.36,"open"],["B1-20",281.75,18.2,5.3,"open"],["B1-21",323.5,-0.676,4,"open"],["B1-21",323.5,11.424,4,"open"],["B1-22",319.53,18.2,7.86,"open"],["B1-23",297.525,18.2,4.75,"open"],["B1-24",302.475,18.2,4.75,"open"],["B1-14",276.5,-4,3.8,"open"],["B1-48",300,-47.6,1.8,"staff"],["W3.직원",264.05,-40.3,1.1,"ev"],["E3.직원",335.95,-40.3,1.1,"ev"]],"facilities":[["B1-25","return",282.2,-10.2,2.4,0.8,0],["B1-26","return",317.8,-10.2,2.4,0.8,0],["B1-25","front",286.205,-10.225,1.985,0.55,3.14159],["B1-25","front",289.055,-10.225,1.985,0.55,3.14159],["B1-25","front",293.705,-10.225,1.985,0.55,3.14159],["B1-25","front",296.555,-10.225,1.985,0.55,3.14159],["B1-26","front",304.205,-10.225,1.985,0.55,3.14159],["B1-26","front",307.055,-10.225,1.985,0.55,3.14159],["B1-26","front",311.705,-10.225,1.985,0.55,3.14159],["B1-26","front",314.555,-10.225,1.985,0.55,3.14159],["B1-25","front",285.445,-6.375,1.985,0.55,0],["B1-25","front",288.295,-6.375,1.985,0.55,0],["B1-25","front",292.945,-6.375,1.985,0.55,0],["B1-25","front",295.795,-6.375,1.985,0.55,0],["B1-26","front",303.445,-6.375,1.985,0.55,0],["B1-26","front",306.295,-6.375,1.985,0.55,0],["B1-26","front",310.945,-6.375,1.985,0.55,0],["B1-26","front",313.795,-6.375,1.985,0.55,0],["B1-14","service",275.97,-3.62,2.74,0.7,-1.5708],["B1-15","service",275.97,0.38,2.74,0.7,-1.5708],["B1-16","service",275.97,4.38,2.74,0.7,-1.5708],["B1-17","service",275.97,8.38,2.74,0.7,-1.5708],["B1-18","service",275.97,12.48,2.56,0.7,-1.5708],["B1-19","service",278.1,18.67,1.4,0.7,3.14159],["B1-20","service",282.13,18.67,4.14,0.7,3.14159]],"shops":[["B1-14","무쇠솥 곰탕"],["B1-15","면가락 칼국수"],["B1-16","도롱 분식"],["B1-17","유즈나미 라멘"],["B1-18","붉은등 반점"],["B1-19","사테라 쌀국수"],["B1-20","BUN & BRICK"]],"cores":[[[275.2,-57.2],[275.2,-53.2],[279.2,-53.2],[279.2,-57.2],[275.2,-57.2]],[[279.2,-57.8],[279.2,-51.6],[283.2,-51.6],[283.2,-57.8],[279.2,-57.8]],[[279.2,-51.6],[279.2,-47.6],[283.2,-47.6],[283.2,-51.6],[279.2,-51.6]],[[283.2,-54.7],[283.2,-47.6],[286.3,-47.6],[286.3,-54.7],[283.2,-54.7]],[[286.3,-59.12],[286.17,-59.1],[282.51,-58.56],[279.78,-58.08],[277.97,-57.7],[277.06,-57.54],[275.22,-57.36],[275.2,-57.36],[275.2,-57.2],[279.2,-57.2],[279.2,-57.8],[283.2,-57.8],[283.2,-54.7],[286.3,-54.7],[286.3,-59.12]],[[320.8,-57.2],[320.8,-53.2],[324.8,-53.2],[324.8,-57.2],[320.8,-57.2]],[[316.8,-57.8],[316.8,-51.6],[320.8,-51.6],[320.8,-57.8],[316.8,-57.8]],[[316.8,-51.6],[316.8,-47.6],[320.8,-47.6],[320.8,-51.6],[316.8,-51.6]],[[313.7,-54.7],[313.7,-47.6],[316.8,-47.6],[316.8,-54.7],[313.7,-54.7]],[[316.8,-54.7],[316.8,-57.8],[320.8,-57.8],[320.8,-57.2],[324.8,-57.2],[324.8,-57.35],[324.76,-57.36],[322.92,-57.53],[320.2,-58.08],[318.38,-58.41],[315.65,-58.85],[313.7,-59.11],[313.7,-54.7],[316.8,-54.7]],[[264.4,-44],[268,-44],[268,-47.6],[264.4,-47.6],[264.4,-47.35],[264.45,-47.35],[264.45,-44.6],[264.4,-44.6],[264.4,-44]],[[335.6,-47.6],[332,-47.6],[332,-44],[335.6,-44],[335.6,-44.6],[335.55,-44.6],[335.55,-47.35],[335.6,-47.35],[335.6,-47.6]],[[268,-31],[268,-39],[264.03,-39],[264.05,-34.49],[264.05,-31],[268,-31]],[[268,-28],[268,-31],[264.05,-31],[264.05,-28],[268,-28]],[[268,-28],[268,-23.6],[270.5,-23.6],[270.5,-28],[268,-28]],[[332,-39],[332,-31],[335.97,-31],[335.98,-39],[332,-39]],[[332,-31],[332,-28],[335.97,-28],[335.97,-31],[332,-31]],[[329.5,-28],[329.5,-23.6],[332,-23.6],[332,-28],[329.5,-28]],[[268,-9],[268,-17],[264,-17],[264,-9],[268,-9]],[[270.5,-6],[270.5,-9],[264,-9],[264,-6],[270.5,-6]],[[268,-17],[268,-9],[270.5,-9],[270.5,-17],[268,-17]],[[336,-17],[332,-17],[332,-9],[336,-9],[336,-17]],[[336,-9],[329.5,-9],[329.5,-6],[335.98,-6],[336,-6.77],[336,-9]],[[329.5,-17],[329.5,-9],[332,-9],[332,-17],[329.5,-17]],[[287.75,18.2],[284.5,18.2],[284.5,26.47],[285.64,27],[287.35,27.7],[287.75,27.84],[287.75,18.2]],[[287.75,18.2],[287.75,21.4],[291.55,21.4],[291.55,18.2],[287.75,18.2]],[[287.75,21.4],[287.75,27.4],[291.55,27.4],[291.55,21.4],[287.75,21.4]],[[291.55,18.2],[291.55,21.6],[295.05,21.6],[295.05,18.2],[291.55,18.2]],[[315.5,18.2],[312.25,18.2],[312.25,27.83],[313.53,27.36],[315.23,26.62],[315.5,26.49],[315.5,18.2]],[[308.45,18.2],[308.45,21.4],[312.25,21.4],[312.25,18.2],[308.45,18.2]],[[308.45,21.4],[308.45,27.4],[312.25,27.4],[312.25,21.4],[308.45,21.4]],[[304.95,18.2],[304.95,21.6],[308.45,21.6],[308.45,18.2],[304.95,18.2]],[[264.05,-39],[264.05,-41.6],[268,-41.6],[268,-39],[264.05,-39]],[[332,-39],[332,-41.6],[335.95,-41.6],[335.95,-39],[332,-39]]],"portals":[["ESC-W",277.0,-12.18,"escalator"],["ESC-E",323.0,-12.18,"escalator"],["EV-W",293.3,17.43,"elevator"],["EV-E",306.7,17.43,"elevator"]],"plates":[],"limits":[264,-16.2,336,29.9],"boundary":[[264,-27.99],[264,-5.82],[264.06,-3.98],[264.21,-2.14],[264.33,-1.22],[264.46,-0.3],[264.8,1.51],[265.23,3.31],[265.48,4.2],[266.05,5.96],[266.37,6.83],[267.07,8.53],[267.86,10.21],[268.74,11.83],[269.69,13.42],[270.72,14.95],[271.84,16.42],[272.43,17.13],[273.03,17.84],[274.29,19.19],[275.61,20.48],[277.01,21.69],[277.73,22.27],[279.21,23.38],[280.74,24.4],[282.33,25.36],[283.96,26.22],[285.64,27],[287.35,27.7],[289.09,28.3],[290.87,28.82],[292.67,29.24],[294.49,29.57],[296.32,29.81],[298.16,29.95],[299.09,29.98],[300.93,29.98],[302.78,29.89],[304.62,29.7],[306.45,29.42],[308.25,29.03],[310.04,28.57],[311.8,28],[313.53,27.36],[315.23,26.62],[316.06,26.21],[318.49,24.88],[320.05,23.9],[321.56,22.82],[323.01,21.67],[324.4,20.46],[326.37,18.51],[326.98,17.82],[328.16,16.4],[329.28,14.93],[330.32,13.4],[331.27,11.82],[332.15,10.19],[332.94,8.52],[333.63,6.81],[334.25,5.06],[334.78,3.29],[335.38,0.59],[335.68,-1.24],[335.87,-3.08],[335.93,-4],[336,-6.77],[336,-27.99],[335.97,-27.99],[335.99,-44.6],[335.55,-44.6],[335.55,-47.35],[335.68,-47.35],[335.67,-47.41],[335.42,-48.3],[335.11,-49.17],[334.76,-50.02],[334.34,-50.85],[333.86,-51.64],[333.31,-52.38],[332.73,-53.1],[332.1,-53.77],[331.42,-54.4],[330.69,-54.96],[329.93,-55.49],[329.13,-55.95],[328.3,-56.36],[327.45,-56.72],[326.57,-56.99],[325.67,-57.21],[324.76,-57.36],[322.92,-57.53],[320.2,-58.08],[318.38,-58.41],[315.65,-58.85],[312.9,-59.21],[309.22,-59.61],[306.46,-59.81],[302.76,-59.97],[299.99,-60],[297.22,-59.97],[295.37,-59.9],[292.6,-59.75],[288,-59.33],[286.17,-59.1],[282.51,-58.56],[279.78,-58.08],[277.97,-57.7],[277.06,-57.54],[275.22,-57.36],[274.31,-57.21],[273.41,-56.99],[272.53,-56.7],[271.68,-56.34],[270.85,-55.94],[270.05,-55.48],[269.29,-54.96],[268.57,-54.38],[267.89,-53.75],[267.25,-53.09],[266.67,-52.37],[266.13,-51.62],[265.65,-50.83],[265.24,-50],[264.87,-49.16],[264.57,-48.28],[264.33,-47.39],[264.32,-47.35],[264.45,-47.35],[264.45,-44.6],[264,-44.6],[264.05,-34.49],[264.05,-27.99],[264,-27.99]]},"1F":{"items":[["edge",299.53,-59.995,0.92005,0.112,-3.13072,0.48,""],["edge",298.605,-59.985,0.93005,0.112,-3.13084,0.48,""],["edge",297.68,-59.975,0.92005,0.112,-3.13072,0.48,""],["edge",296.755,-59.95,0.93086,0.112,-3.09861,0.48,""],["edge",295.83,-59.915,0.92049,0.112,-3.109,0.48,""],["edge",294.91,-59.875,0.92136,0.112,-3.0873,0.48,""],["edge",293.99,-59.825,0.92136,0.112,-3.0873,0.48,""],["edge",293.065,-59.775,0.93134,0.112,-3.08788,0.48,""],["edge",292.14,-59.71,0.92347,0.112,-3.05485,0.48,""],["edge",291.22,-59.635,0.92266,0.112,-3.06565,0.48,""],["edge",290.3,-59.555,0.92439,0.112,-3.04408,0.48,""],["edge",289.38,-59.465,0.92439,0.112,-3.04408,0.48,""],["edge",288.46,-59.375,0.92439,0.112,-3.04408,0.48,""],["edge",287.54,-59.27,0.92779,0.112,-3.01189,0.48,""],["edge",286.625,-59.155,0.91662,0.112,-3.0213,0.48,""],["edge",285.71,-59.03,0.93059,0.112,-2.99058,0.48,""],["edge",284.795,-58.895,0.91924,0.112,-2.9997,0.48,""],["edge",283.88,-58.765,0.92914,0.112,-3.00122,0.48,""],["edge",282.965,-58.63,0.92071,0.112,-2.98894,0.48,""],["edge",282.055,-58.48,0.92396,0.112,-2.96755,0.48,""],["edge",281.145,-58.315,0.92574,0.112,-2.95691,0.48,""],["edge",280.235,-58.155,0.92228,0.112,-2.97823,0.48,""],["edge",279.325,-57.985,0.92962,0.112,-2.93576,0.48,""],["edge",278.42,-57.795,0.91984,0.112,-2.93354,0.48,""],["edge",277.515,-57.62,0.92396,0.112,-2.96755,0.48,""],["edge",276.6,-57.505,0.92266,0.112,-3.06565,0.48,""],["edge",275.68,-57.415,0.92655,0.112,-3.02259,0.48,""],["edge",274.765,-57.285,0.92228,0.112,-2.97823,0.48,""],["edge",273.86,-57.1,0.9265,0.112,-2.90185,0.48,""],["edge",272.97,-56.845,0.92655,0.112,-2.82326,0.48,""],["edge",272.105,-56.52,0.92309,0.112,-2.74097,0.48,""],["edge",271.265,-56.14,0.92136,0.112,-2.69251,0.48,""],["edge",270.45,-55.71,0.92282,0.112,-2.61976,0.48,""],["edge",269.67,-55.22,0.92087,0.112,-2.54154,0.48,""],["edge",268.93,-54.67,0.92455,0.112,-2.46347,0.48,""],["edge",268.23,-54.065,0.92698,0.112,-2.39434,0.48,""],["edge",267.57,-53.42,0.91935,0.112,-2.34081,0.48,""],["edge",266.96,-52.73,0.92455,0.112,-2.24892,0.48,""],["edge",266.4,-51.995,0.92418,0.112,-2.19482,0.48,""],["edge",265.89,-51.225,0.92439,0.112,-2.11678,0.48,""],["edge",265.445,-50.415,0.92574,0.112,-2.02961,0.48,""],["edge",265.055,-49.58,0.91788,0.112,-1.9857,0.48,""],["edge",264.72,-48.72,0.92973,0.112,-1.89935,0.48,""],["edge",264.45,-47.835,0.92179,0.112,-1.83419,0.48,""],["edge",264.245,-46.935,0.92574,0.112,-1.75548,0.48,""],["edge",264.105,-46.02,0.92655,0.112,-1.6898,0.48,""],["edge",264.025,-45.1,0.92136,0.112,-1.62509,0.48,""],["edge",264.0,-44.18,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-43.255,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-42.33,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-41.405,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-40.48,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-39.56,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-38.635,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-37.71,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-36.785,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-35.86,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-34.94,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-34.015,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-33.09,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-32.165,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-31.24,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-30.315,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-29.39,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-28.47,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-27.545,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-26.62,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-25.695,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-24.77,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-23.845,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-22.92,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-22.0,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-21.075,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-20.15,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-19.225,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-18.3,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-17.375,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-16.45,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-15.53,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-14.605,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-13.68,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-12.755,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-11.83,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-10.91,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-9.985,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-9.06,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-8.135,0.93,0.112,-1.5708,0.48,""],["edge",264.0,-7.21,0.92,0.112,-1.5708,0.48,""],["edge",264.0,-6.285,0.93,0.112,-1.5708,0.48,""],["edge",264.015,-5.36,0.92049,0.112,-1.5382,0.48,""],["edge",264.045,-4.44,0.92049,0.112,-1.5382,0.48,""],["edge",264.095,-3.52,0.92266,0.112,-1.49486,0.48,""],["edge",264.17,-2.6,0.92347,0.112,-1.48406,0.48,""],["edge",264.27,-1.68,0.92779,0.112,-1.44109,0.48,""],["edge",264.395,-0.76,0.92914,0.112,-1.43042,0.48,""],["edge",264.54,0.155,0.92396,0.112,-1.39675,0.48,""],["edge",264.71,1.06,0.91782,0.112,-1.3734,0.48,""],["edge",264.905,1.96,0.92418,0.112,-1.34156,0.48,""],["edge",265.12,2.86,0.9265,0.112,-1.33105,0.48,""],["edge",265.355,3.755,0.92445,0.112,-1.29695,0.48,""],["edge",265.62,4.64,0.92347,0.112,-1.26274,0.48,""],["edge",265.905,5.52,0.92655,0.112,-1.25246,0.48,""],["edge",266.21,6.395,0.92698,0.112,-1.21834,0.48,""],["edge",266.54,7.255,0.91548,0.112,-1.19029,0.48,""],["edge",266.89,8.105,0.92309,0.112,-1.17017,0.48,""],["edge",267.265,8.95,0.92612,0.112,-1.13613,0.48,""],["edge",267.66,9.79,0.93038,0.112,-1.12638,0.48,""],["edge",268.075,10.615,0.91706,0.112,-1.08276,0.48,""],["edge",268.515,11.425,0.92661,0.112,-1.0637,0.48,""],["edge",268.975,12.23,0.92785,0.112,-1.03962,0.48,""],["edge",269.45,13.025,0.92439,0.112,-1.02481,0.48,""],["edge",269.95,13.8,0.92087,0.112,-0.97075,0.48,""],["edge",270.465,14.565,0.92358,0.112,-0.9858,0.48,""],["edge",271.0,15.32,0.92801,0.112,-0.92298,0.48,""],["edge",271.56,16.055,0.92005,0.112,-0.91643,0.48,""],["edge",272.135,16.775,0.92315,0.112,-0.87745,0.48,""],["edge",272.73,17.485,0.92957,0.112,-0.86917,0.48,""],["edge",273.34,18.18,0.92022,0.112,-0.83152,0.48,""],["edge",273.97,18.855,0.92655,0.112,-0.80829,0.48,""],["edge",274.62,19.515,0.92634,0.112,-0.77776,0.48,""],["edge",275.28,20.16,0.91935,0.112,-0.77001,0.48,""],["edge",275.96,20.785,0.92849,0.112,-0.7168,0.48,""],["edge",276.66,21.39,0.92195,0.112,-0.70863,0.48,""],["edge",277.37,21.98,0.92455,0.112,-0.67812,0.48,""],["edge",278.095,22.55,0.92005,0.112,-0.65437,0.48,""],["edge",278.835,23.105,0.93005,0.112,-0.63275,0.48,""],["edge",279.59,23.64,0.92087,0.112,-0.60005,0.48,""],["edge",280.355,24.15,0.9181,0.112,-0.57592,0.48,""],["edge",281.135,24.64,0.92439,0.112,-0.54599,0.48,""],["edge",281.93,25.12,0.93295,0.112,-0.54042,0.48,""],["edge",282.735,25.575,0.91706,0.112,-0.48803,0.48,""],["edge",283.55,26.005,0.9259,0.112,-0.48297,0.48,""],["edge",284.375,26.42,0.92136,0.112,-0.44909,0.48,""],["edge",285.215,26.81,0.93107,0.112,-0.42041,0.48,""],["edge",286.065,27.18,0.92309,0.112,-0.40062,0.48,""],["edge",286.92,27.53,0.92477,0.112,-0.37649,0.48,""],["edge",287.785,27.855,0.92358,0.112,-0.3423,0.48,""],["edge",288.655,28.155,0.91706,0.112,-0.32175,0.48,""],["edge",289.535,28.43,0.9272,0.112,-0.28423,0.48,""],["edge",290.425,28.69,0.9272,0.112,-0.28423,0.48,""],["edge",291.32,28.93,0.9265,0.112,-0.23974,0.48,""],["edge",292.22,29.14,0.92195,0.112,-0.21867,0.48,""],["edge",293.125,29.325,0.92574,0.112,-0.18468,0.48,""],["edge",294.035,29.49,0.92396,0.112,-0.17405,0.48,""],["edge",294.945,29.63,0.91788,0.112,-0.13111,0.48,""],["edge",295.86,29.75,0.92779,0.112,-0.1297,0.48,""],["edge",296.78,29.85,0.92347,0.112,-0.08674,0.48,""],["edge",297.7,29.92,0.92195,0.112,-0.06513,0.48,""],["edge",298.625,29.965,0.93048,0.112,-0.03225,0.48,""],["edge",299.55,29.985,0.92005,0.112,-0.01087,0.48,""],["edge",300.47,29.985,0.92005,0.112,0.01087,0.48,""],["edge",301.395,29.96,0.93086,0.112,0.04298,0.48,""],["edge",302.32,29.915,0.92136,0.112,0.05429,0.48,""],["edge",303.24,29.845,0.92439,0.112,0.09752,0.48,""],["edge",304.16,29.75,0.92542,0.112,0.10827,0.48,""],["edge",305.075,29.63,0.92071,0.112,0.15265,0.48,""],["edge",305.99,29.49,0.93059,0.112,0.15102,0.48,""],["edge",306.9,29.325,0.91984,0.112,0.20806,0.48,""],["edge",307.8,29.13,0.92195,0.112,0.21867,0.48,""],["edge",308.7,28.92,0.9265,0.112,0.23974,0.48,""],["edge",309.595,28.69,0.92179,0.112,0.2634,0.48,""],["edge",310.48,28.43,0.92347,0.112,0.30805,0.48,""],["edge",311.36,28.145,0.92655,0.112,0.31834,0.48,""],["edge",312.235,27.845,0.92358,0.112,0.3423,0.48,""],["edge",313.1,27.525,0.92114,0.112,0.36639,0.48,""],["edge",313.955,27.175,0.92704,0.112,0.41056,0.48,""],["edge",314.805,26.805,0.92704,0.112,0.41056,0.48,""],["edge",315.645,26.415,0.92574,0.112,0.45882,0.48,""],["edge",316.47,25.995,0.9259,0.112,0.48297,0.48,""],["edge",317.285,25.56,0.92179,0.112,0.49762,0.48,""],["edge",318.09,25.11,0.92282,0.112,0.52183,0.48,""],["edge",318.88,24.635,0.92114,0.112,0.5609,0.48,""],["edge",319.66,24.145,0.92114,0.112,0.5609,0.48,""],["edge",320.43,23.63,0.93231,0.112,0.61776,0.48,""],["edge",321.185,23.09,0.92418,0.112,0.62402,0.48,""],["edge",321.92,22.535,0.91831,0.112,0.66964,0.48,""],["edge",322.645,21.96,0.93236,0.112,0.67139,0.48,""],["edge",323.36,21.375,0.91548,0.112,0.70033,0.48,""],["edge",324.055,20.77,0.92763,0.112,0.73201,0.48,""],["edge",324.73,20.14,0.91935,0.112,0.77001,0.48,""],["edge",325.39,19.49,0.93338,0.112,0.7854,0.48,""],["edge",326.045,18.835,0.91924,0.112,0.7854,0.48,""],["edge",326.675,18.165,0.92098,0.112,0.84686,0.48,""],["edge",327.28,17.47,0.92195,0.112,0.86217,0.48,""],["edge",327.87,16.76,0.92455,0.112,0.89268,0.48,""],["edge",328.45,16.035,0.93236,0.112,0.89941,0.48,""],["edge",329.01,15.3,0.91608,0.112,0.94039,0.48,""],["edge",329.545,14.55,0.92655,0.112,0.96184,0.48,""],["edge",330.065,13.785,0.92358,0.112,0.9858,0.48,""],["edge",330.56,13.005,0.92439,0.112,1.02481,0.48,""],["edge",331.035,12.215,0.91924,0.112,1.03411,0.48,""],["edge",331.495,11.41,0.93536,0.112,1.06889,0.48,""],["edge",331.935,10.595,0.91706,0.112,1.08276,0.48,""],["edge",332.35,9.775,0.92136,0.112,1.12171,0.48,""],["edge",332.745,8.94,0.92612,0.112,1.13613,0.48,""],["edge",333.12,8.09,0.93231,0.112,1.17436,0.48,""],["edge",333.465,7.235,0.91181,0.112,1.20047,0.48,""],["edge",333.785,6.37,0.93301,0.112,1.2321,0.48,""],["edge",334.095,5.495,0.92358,0.112,1.2285,0.48,""],["edge",334.385,4.62,0.92049,0.112,1.2731,0.48,""],["edge",334.65,3.735,0.9272,0.112,1.28657,0.48,""],["edge",334.885,2.84,0.92418,0.112,1.34156,0.48,""],["edge",335.095,1.94,0.92418,0.112,1.34156,0.48,""],["edge",335.29,1.04,0.91782,0.112,1.3734,0.48,""],["edge",335.455,0.13,0.93215,0.112,1.40917,0.48,""],["edge",335.605,-0.785,0.92228,0.112,1.40743,0.48,""],["edge",335.73,-1.7,0.92542,0.112,1.46253,0.48,""],["edge",335.825,-2.62,0.92439,0.112,1.47328,0.48,""],["edge",335.9,-3.54,0.92195,0.112,1.50567,0.48,""],["edge",335.945,-4.46,0.92049,0.112,1.5382,0.48,""],["edge",335.975,-5.385,0.93048,0.112,1.53855,0.48,""],["edge",335.995,-6.31,0.92005,0.112,1.55993,0.48,""],["edge",336.0,-7.23,0.92,0.112,1.5708,0.48,""],["edge",336.0,-8.155,0.93,0.112,1.5708,0.48,""],["edge",336.0,-9.08,0.92,0.112,1.5708,0.48,""],["edge",336.0,-10.005,0.93,0.112,1.5708,0.48,""],["edge",336.0,-10.93,0.92,0.112,1.5708,0.48,""],["edge",336.0,-11.85,0.92,0.112,1.5708,0.48,""],["edge",336.0,-12.775,0.93,0.112,1.5708,0.48,""],["edge",336.0,-13.7,0.92,0.112,1.5708,0.48,""],["edge",336.0,-14.625,0.93,0.112,1.5708,0.48,""],["edge",336.0,-15.55,0.92,0.112,1.5708,0.48,""],["edge",336.0,-16.475,0.93,0.112,1.5708,0.48,""],["edge",336.0,-17.4,0.92,0.112,1.5708,0.48,""],["edge",336.0,-18.32,0.92,0.112,1.5708,0.48,""],["edge",336.0,-19.245,0.93,0.112,1.5708,0.48,""],["edge",336.0,-20.17,0.92,0.112,1.5708,0.48,""],["edge",336.0,-21.095,0.93,0.112,1.5708,0.48,""],["edge",336.0,-22.02,0.92,0.112,1.5708,0.48,""],["edge",336.0,-22.945,0.93,0.112,1.5708,0.48,""],["edge",336.0,-23.87,0.92,0.112,1.5708,0.48,""],["edge",336.0,-24.79,0.92,0.112,1.5708,0.48,""],["edge",336.0,-25.715,0.93,0.112,1.5708,0.48,""],["edge",336.0,-26.64,0.92,0.112,1.5708,0.48,""],["edge",336.0,-27.565,0.93,0.112,1.5708,0.48,""],["edge",336.0,-28.49,0.92,0.112,1.5708,0.48,""],["edge",336.0,-29.415,0.93,0.112,1.5708,0.48,""],["edge",336.0,-30.34,0.92,0.112,1.5708,0.48,""],["edge",336.0,-31.26,0.92,0.112,1.5708,0.48,""],["edge",336.0,-32.185,0.93,0.112,1.5708,0.48,""],["edge",336.0,-33.11,0.92,0.112,1.5708,0.48,""],["edge",336.0,-34.035,0.93,0.112,1.5708,0.48,""],["edge",336.0,-34.96,0.92,0.112,1.5708,0.48,""],["edge",335.995,-35.88,0.92005,0.112,1.58167,0.48,""],["edge",335.99,-36.805,0.93,0.112,1.5708,0.48,""],["edge",335.99,-37.73,0.92,0.112,1.5708,0.48,""],["edge",335.99,-38.655,0.93,0.112,1.5708,0.48,""],["edge",335.99,-39.58,0.92,0.112,1.5708,0.48,""],["edge",335.99,-40.505,0.93,0.112,1.5708,0.48,""],["edge",335.99,-41.43,0.92,0.112,1.5708,0.48,""],["edge",335.99,-42.35,0.92,0.112,1.5708,0.48,""],["edge",335.99,-43.275,0.93,0.112,1.5708,0.48,""],["edge",335.99,-44.2,0.92,0.112,1.5708,0.48,""],["edge",335.965,-45.12,0.92136,0.112,1.62509,0.48,""],["edge",335.885,-46.04,0.92655,0.112,1.6898,0.48,""],["edge",335.75,-46.955,0.92396,0.112,1.74484,0.48,""],["edge",335.545,-47.855,0.92445,0.112,1.84464,0.48,""],["edge",335.265,-48.735,0.92358,0.112,1.91309,0.48,""],["edge",334.935,-49.595,0.91924,0.112,1.9614,0.48,""],["edge",334.55,-50.435,0.93022,0.112,2.03925,0.48,""],["edge",334.1,-51.245,0.92439,0.112,2.11678,0.48,""],["edge",333.585,-52.01,0.92201,0.112,2.20996,0.48,""],["edge",333.02,-52.74,0.92455,0.112,2.24892,0.48,""],["edge",332.415,-53.435,0.91967,0.112,2.32543,0.48,""],["edge",331.76,-54.085,0.92698,0.112,2.39434,0.48,""],["edge",331.055,-54.68,0.92005,0.112,2.48722,0.48,""],["edge",330.31,-55.225,0.92655,0.112,2.53264,0.48,""],["edge",329.53,-55.72,0.92282,0.112,2.61976,0.48,""],["edge",328.715,-56.155,0.92574,0.112,2.68278,0.48,""],["edge",327.875,-56.54,0.92309,0.112,2.74097,0.48,""],["edge",327.01,-56.855,0.92049,0.112,2.84389,0.48,""],["edge",326.12,-57.1,0.9265,0.112,2.90185,0.48,""],["edge",325.215,-57.285,0.92228,0.112,2.97823,0.48,""],["edge",324.3,-57.41,0.92542,0.112,3.03332,0.48,""],["edge",323.38,-57.495,0.92266,0.112,3.06565,0.48,""],["edge",322.465,-57.62,0.92763,0.112,2.94631,0.48,""],["edge",321.56,-57.8,0.91782,0.112,2.9442,0.48,""],["edge",320.655,-57.985,0.92962,0.112,2.93576,0.48,""],["edge",319.745,-58.16,0.92396,0.112,2.96755,0.48,""],["edge",318.835,-58.325,0.92574,0.112,2.95691,0.48,""],["edge",317.925,-58.485,0.92228,0.112,2.97823,0.48,""],["edge",317.015,-58.635,0.92228,0.112,2.97823,0.48,""],["edge",316.105,-58.78,0.92071,0.112,2.98894,0.48,""],["edge",315.19,-58.91,0.92779,0.112,3.01189,0.48,""],["edge",314.27,-59.035,0.92914,0.112,3.00122,0.48,""],["edge",313.355,-59.155,0.91662,0.112,3.0213,0.48,""],["edge",312.44,-59.265,0.92655,0.112,3.02259,0.48,""],["edge",311.52,-59.375,0.92655,0.112,3.02259,0.48,""],["edge",310.6,-59.47,0.92347,0.112,3.05485,0.48,""],["edge",309.68,-59.56,0.92542,0.112,3.03332,0.48,""],["edge",308.76,-59.64,0.92195,0.112,3.07647,0.48,""],["edge",307.84,-59.705,0.92266,0.112,3.06565,0.48,""],["edge",306.92,-59.775,0.92266,0.112,3.06565,0.48,""],["edge",305.995,-59.83,0.93086,0.112,3.09861,0.48,""],["edge",305.07,-59.875,0.92136,0.112,3.0873,0.48,""],["edge",304.15,-59.915,0.92049,0.112,3.109,0.48,""],["edge",303.225,-59.95,0.93086,0.112,3.09861,0.48,""],["edge",302.3,-59.975,0.92005,0.112,3.13072,0.48,""],["edge",301.375,-59.985,0.93005,0.112,3.13084,0.48,""],["edge",300.45,-59.995,0.92005,0.112,3.13072,0.48,""],["wall",279.2,-52.77945,10.3589,0.2,1.5708,1.62,""],["wall",320.8,-52.77945,10.3589,0.2,1.5708,1.62,""],["wall",284.75,-54.7,3.1,0.2,0.0,1.62,""],["wall",315.25,-54.7,3.1,0.2,3.14159,1.62,""],["wall",283.2,-51.15,7.1,0.2,-1.5708,1.62,""],["wall",316.8,-51.15,7.1,0.2,-1.5708,1.62,""],["wall",284.75,-51.15,3.1,0.2,0.0,1.62,""],["wall",315.25,-51.15,3.1,0.2,3.14159,1.62,""],["wall",275.75,-51.6,1.1,0.2,0.0,1.62,""],["wall",324.25,-51.6,1.1,0.2,3.14159,1.62,""],["wall",278.65,-51.6,1.1,0.2,0.0,1.62,""],["wall",321.35,-51.6,1.1,0.2,3.14159,1.62,""],["wall",279.85,-49.8,1.3,0.2,0.0,1.62,""],["wall",320.15,-49.8,1.3,0.2,3.14159,1.62,""],["wall",282.55,-49.8,1.3,0.2,0.0,1.62,""],["wall",317.45,-49.8,1.3,0.2,3.14159,1.62,""],["wall",275.85,-47.6,1.3,0.2,0.0,1.62,""],["wall",324.15,-47.6,1.3,0.2,3.14159,1.62,""],["wall",279.2,-47.6,2.6,0.2,0.0,1.62,""],["wall",320.8,-47.6,2.6,0.2,3.14159,1.62,""],["wall",284.1,-47.6,4.4,0.2,0.0,1.62,""],["wall",315.9,-47.6,4.4,0.2,3.14159,1.62,""],["wall",286.3,-51.15,2.3,0.2,-1.5708,1.62,""],["wall",313.7,-51.15,2.3,0.2,-1.5708,1.62,""],["wall",286.3,-48.175,1.15,0.2,-1.5708,1.62,""],["wall",313.7,-48.175,1.15,0.2,-1.5708,1.62,""],["wall",266.195,-47.6,3.61,0.2,0.0,1.62,""],["wall",333.805,-47.6,3.61,0.2,3.14159,1.62,""],["wall",264.4,-46.1495,2.901,0.2,-1.5708,1.62,""],["wall",335.6,-46.1495,2.901,0.2,-1.5708,1.62,""],["wall",268.0,-47.3,0.6,0.1,-1.5708,1.62,""],["wall",332.0,-47.3,0.6,0.1,-1.5708,1.62,""],["wall",268.0,-44.9495,0.501,0.2,-1.5708,1.62,""],["wall",332.0,-44.9495,0.501,0.2,-1.5708,1.62,""],["wall",264.65,-31.0,1.3,0.2,0.0,1.62,""],["wall",335.35,-31.0,1.3,0.2,3.14159,1.62,""],["wall",267.35,-31.0,1.3,0.2,0.0,1.62,""],["wall",332.65,-31.0,1.3,0.2,3.14159,1.62,""],["wall",268.0,-34.5505,8.701,0.2,-1.5708,1.62,""],["wall",332.0,-34.5505,8.701,0.2,-1.5708,1.62,""],["wall",268.0,-28.4,0.8,0.2,-1.5708,1.62,""],["wall",332.0,-28.4,0.8,0.2,-1.5708,1.62,""],["wall",266.0,-17.0,4.0,0.2,0.0,1.62,""],["wall",334.0,-17.0,4.0,0.2,3.14159,1.62,""],["wall",264.65,-9.0,1.3,0.2,0.0,1.62,""],["wall",335.35,-9.0,1.3,0.2,3.14159,1.62,""],["wall",267.35,-9.0,1.3,0.2,0.0,1.62,""],["wall",332.65,-9.0,1.3,0.2,3.14159,1.62,""],["wall",268.0,-12.35,9.3,0.2,-1.5708,1.62,""],["wall",332.0,-12.35,9.3,0.2,-1.5708,1.62,""],["wall",268.0,-6.15,0.3,0.2,-1.5708,1.62,""],["wall",332.0,-6.15,0.3,0.2,-1.5708,1.62,""],["wall",269.25,-23.6,2.5,0.2,0.0,1.62,""],["wall",330.75,-23.6,2.5,0.2,3.14159,1.62,""],["wall",269.25,-14.3,2.5,0.2,0.0,1.62,""],["wall",330.75,-14.3,2.5,0.2,3.14159,1.62,""],["wall",269.25,-10.6,2.5,0.2,0.0,1.62,""],["wall",330.75,-10.6,2.5,0.2,3.14159,1.62,""],["wall",269.25,-8.0,2.5,0.2,0.0,1.62,""],["wall",330.75,-8.0,2.5,0.2,3.14159,1.62,""],["wall",268.0,-25.8,4.4,0.2,1.5708,1.62,""],["wall",332.0,-25.8,4.4,0.2,1.5708,1.62,""],["wall",267.25,-28.0,6.5,0.2,0.0,1.62,""],["wall",332.75,-28.0,6.5,0.2,3.14159,1.62,""],["wall",270.5,-27.175,1.65,0.2,-1.5708,1.62,""],["wall",329.5,-27.175,1.65,0.2,-1.5708,1.62,""],["wall",270.5,-24.425,1.65,0.2,-1.5708,1.62,""],["wall",329.5,-24.425,1.65,0.2,-1.5708,1.62,""],["wall",270.5,-13.65,1.3,0.2,-1.5708,1.62,""],["wall",329.5,-13.65,1.3,0.2,-1.5708,1.62,""],["wall",270.5,-10.875,2.05,0.2,-1.5708,1.62,""],["wall",329.5,-10.875,2.05,0.2,-1.5708,1.62,""],["wall",270.5,-8.375,0.75,0.2,-1.5708,1.62,""],["wall",329.5,-8.375,0.75,0.2,-1.5708,1.62,""],["wall",270.1995,-44.6,2.201,0.2,0.0,1.62,""],["wall",329.8005,-44.6,2.201,0.2,3.14159,1.62,""],["wall",275.35,-44.6,3.3,0.2,0.0,1.62,""],["wall",324.65,-44.6,3.3,0.2,3.14159,1.62,""],["wall",269.65,-31.0,3.3,0.2,0.0,1.62,""],["wall",330.35,-31.0,3.3,0.2,3.14159,1.62,""],["wall",275.35,-31.05,3.3,0.1,0.0,1.62,""],["wall",324.65,-31.05,3.3,0.1,3.14159,1.62,""],["wall",267.65,-6.0,7.3,0.2,0.0,1.62,""],["wall",332.35,-6.0,7.3,0.2,3.14159,1.62,""],["wall",279.5,16.25,7.5,0.2,-1.5708,1.62,""],["wall",320.5,16.25,7.5,0.2,-1.5708,1.62,""],["wall",282.0,20.0,5.0,0.2,0.0,1.62,""],["wall",318.0,20.0,5.0,0.2,3.14159,1.62,""],["wall",284.5,16.2,4.0,0.2,-1.5708,1.62,""],["wall",315.5,16.2,4.0,0.2,-1.5708,1.62,""],["wall",280.2,14.9,0.8,0.106,0.0,1.62,""],["wall",282.0,14.9,0.8,0.106,0.0,1.62,""],["wall",282.4,17.35,4.9,0.106,-1.5708,1.62,""],["wall",281.1,19.8,2.6,0.106,3.14159,1.62,""],["wall",279.8,17.35,4.9,0.106,1.5708,1.62,""],["wall",287.75,24.62127,6.44253,0.2,-1.5708,1.62,""],["wall",312.25,24.62127,6.44253,0.2,-1.5708,1.62,""],["wall",289.65,26.4,3.8,0.2,0.0,1.62,""],["wall",310.35,26.4,3.8,0.2,3.14159,1.62,""],["wall",288.35,18.2,1.2,0.2,0.0,1.62,""],["wall",311.65,18.2,1.2,0.2,3.14159,1.62,""],["wall",291.55,18.2,2.4,0.2,0.0,1.62,""],["wall",308.45,18.2,2.4,0.2,3.14159,1.62,""],["wall",294.45,18.275,1.2,0.15,0.0,1.62,""],["wall",305.55,18.275,1.2,0.15,3.14159,1.62,""],["wall",288.35,20.6,1.2,0.2,0.0,1.62,""],["wall",311.65,20.6,1.2,0.2,3.14159,1.62,""],["wall",290.95,20.6,1.2,0.2,0.0,1.62,""],["wall",309.05,20.6,1.2,0.2,3.14159,1.62,""],["wall",291.55,21.35,6.3,0.2,-1.5708,1.62,""],["wall",308.45,21.35,6.3,0.2,-1.5708,1.62,""],["wall",291.55,26.15,0.5,0.2,-1.5708,1.62,""],["wall",308.45,26.15,0.5,0.2,-1.5708,1.62,""],["wall",293.3,21.2,3.5,0.2,0.0,1.62,""],["wall",306.7,21.2,3.5,0.2,3.14159,1.62,""],["wall",295.05,14.425,1.55,0.2,-1.5708,1.62,""],["wall",304.95,14.425,1.55,0.2,-1.5708,1.62,""],["wall",295.05,23.92193,11.44385,0.2,-1.5708,1.62,""],["wall",304.95,23.92193,11.44385,0.2,-1.5708,1.62,""],["wall",317.5,-42.0,4.0,0.2,-1.5708,1.62,""],["wall",292.0,-42.0,4.0,0.2,-1.5708,1.62,""],["wall",308.0,-42.0,4.0,0.2,-1.5708,1.62,""],["wall",319.9,-42.0,4.0,0.2,-1.5708,1.62,""],["wall",317.9,-44.0,0.8,0.2,0.0,1.62,""],["wall",319.6,-44.0,0.8,0.2,0.0,1.62,""],["wall",281.2,-57.8,4.0,0.2,0.0,1.62,""],["wall",318.8,-57.8,4.0,0.2,3.14159,1.62,""],["wall",275.2,-52.407,9.614,0.11,-1.5708,1.62,""],["wall",274.7,-47.6,1.0,0.11,3.14159,1.62,""],["wall",272.6,-47.6,0.4,0.11,3.14159,1.62,""],["wall",272.4,-52.09589,8.99178,0.11,1.5708,1.62,""],["wall",269.0,-51.13155,7.06311,0.11,1.5708,1.62,""],["wall",271.7395,-47.6,1.279,0.11,3.14159,1.62,""],["wall",269.35,-47.6,0.7,0.11,3.14159,1.62,""],["wall",327.6,-52.1014,9.0028,0.11,-1.5708,1.62,""],["wall",327.4,-47.6,0.4,0.11,3.14159,1.62,""],["wall",325.3,-47.6,1.0,0.11,3.14159,1.62,""],["wall",324.8,-52.405,9.61,0.11,1.5708,1.62,""],["wall",331.0,-51.13013,7.06026,0.11,-1.5708,1.62,""],["wall",330.65,-47.6,0.7,0.11,3.14159,1.62,""],["wall",328.2605,-47.6,1.279,0.11,3.14159,1.62,""],["wall",283.2,-58.21872,0.79543,0.16,1.5708,1.62,""],["wall",284.91459,-58.666,2.77083,0.16,0.0,1.62,""],["wall",286.3,-57.958,1.416,0.16,-1.5708,1.62,""],["wall",286.3,-55.5355,1.629,0.16,-1.5708,1.62,""],["wall",313.7,-55.5355,1.629,0.16,1.5708,1.62,""],["wall",313.7,-57.9605,1.421,0.16,1.5708,1.62,""],["wall",315.09538,-58.671,2.79076,0.16,0.0,1.62,""],["wall",316.8,-58.22068,0.79935,0.16,-1.5708,1.62,""],["wall",289.3,-59.05388,0.70777,0.16,1.5708,1.62,""],["wall",269.05,-44.6,0.1,0.16,-0.0,1.62,""],["wall",268.0,-44.65,0.1,0.16,1.5708,1.62,""],["wall",266.2,-44.6,3.6,0.16,-3.14159,1.62,""],["wall",264.4,-44.65,0.1,0.16,-1.5708,1.62,""],["wall",268.0,-38.95,0.1,0.16,-1.5708,1.62,""],["wall",266.025,-39.0,3.95,0.16,-0.0,1.62,""],["wall",268.0,-40.3,2.6,0.16,-1.5708,1.62,""],["wall",267.8,-41.6,0.4,0.16,-3.14159,1.62,""],["wall",265.275,-41.6,2.45,0.16,-3.14159,1.62,""],["wall",264.225,-44.6,0.35,0.16,-0.0,1.62,""],["wall",268.5,-41.6,1.0,0.16,-0.0,1.62,""],["wall",269.0,-43.1,3.0,0.16,-1.5708,1.62,""],["wall",268.975,-44.6,0.05,0.16,-3.14159,1.62,""],["wall",268.025,-44.6,0.05,0.16,-3.14159,1.62,""],["wall",331.975,-44.6,0.05,0.16,-3.14159,1.62,""],["wall",331.025,-44.6,0.05,0.16,-3.14159,1.62,""],["wall",331.0,-43.1,3.0,0.16,1.5708,1.62,""],["wall",331.5,-41.6,1.0,0.16,-0.0,1.62,""],["wall",335.775,-44.6,0.35,0.16,-0.0,1.62,""],["wall",332.0,-38.95,0.1,0.16,1.5708,1.62,""],["wall",335.6,-44.65,0.1,0.16,1.5708,1.62,""],["wall",333.8,-44.6,3.6,0.16,-3.14159,1.62,""],["wall",332.0,-44.65,0.1,0.16,-1.5708,1.62,""],["wall",330.95,-44.6,0.1,0.16,-0.0,1.62,""],["wall",334.725,-41.6,2.45,0.16,-3.14159,1.62,""],["wall",332.2,-41.6,0.4,0.16,-3.14159,1.62,""],["wall",332.0,-40.3,2.6,0.16,1.5708,1.62,""],["wall",333.975,-39.0,3.95,0.16,-0.0,1.62,""],["cabinet",268.385,-32.33,1.197,0.506,1.5708,1.89,"B3"],["cabinet",268.385,-33.53,1.197,0.506,1.5708,1.89,"B3"],["cabinet",268.385,-34.73,1.197,0.506,1.5708,1.89,"B3"],["cabinet",268.385,-35.93,1.197,0.506,1.5708,1.89,"B3"],["cabinet",268.385,-37.13,1.197,0.506,1.5708,1.89,"B3"],["cabinet",268.385,-38.33,1.197,0.506,1.5708,1.89,"B3"],["art",274.72,-37.8,1.237,0.104,1.5708,1.89,"B3"],["side",269.565,-44.19,1.188,0.48,0.0,1.35,"B3"],["side",269.24,-31.39,1.2,0.48,3.14159,1.35,"B3"],["side",270.5,-31.39,1.18,0.48,3.14159,1.35,"B3"],["island",270.72,-44.19,1.05,0.6,0.0,0.87,"B3"],["bag",271.195,-33.55,1.966,1.42,1.5708,0.87,"B3"],["bag",271.195,-35.519,1.966,1.42,1.5708,0.87,"B3"],["bag",271.195,-37.488,1.966,1.42,1.5708,0.87,"B3"],["bag",271.195,-39.457,1.966,1.42,1.5708,0.87,"B3"],["bag",271.195,-41.426,1.966,1.42,1.5708,0.87,"B3"],["island",274.22,-35.3186,1.652,0.63,-1.5708,0.87,"B3"],["island",274.22,-36.9729,1.652,0.63,-1.5708,0.87,"B3"],["island",274.22,-38.6271,1.652,0.63,-1.5708,0.87,"B3"],["island",274.22,-40.2814,1.652,0.63,-1.5708,0.87,"B3"],["display",274.87,-39.184,0.713,0.59,1.5708,1.35,"B3"],["display",274.87,-39.9,0.713,0.59,1.5708,1.35,"B3"],["display",274.87,-40.616,0.713,0.59,1.5708,1.35,"B3"],["display",274.87,-34.984,0.713,0.59,1.5708,1.35,"B3"],["display",274.87,-35.7,0.713,0.59,1.5708,1.35,"B3"],["display",274.87,-36.416,0.713,0.59,1.5708,1.35,"B3"],["cabinet",331.615,-32.33,1.197,0.506,-1.5708,1.89,"B4"],["cabinet",331.615,-33.53,1.197,0.506,-1.5708,1.89,"B4"],["cabinet",331.615,-34.73,1.197,0.506,-1.5708,1.89,"B4"],["cabinet",331.615,-35.93,1.197,0.506,-1.5708,1.89,"B4"],["cabinet",331.615,-37.13,1.197,0.506,-1.5708,1.89,"B4"],["cabinet",331.615,-38.33,1.197,0.506,-1.5708,1.89,"B4"],["art",325.28,-37.8,1.237,0.104,-1.5708,1.89,"B4"],["side",330.435,-44.19,1.188,0.48,0.0,1.35,"B4"],["side",330.76,-31.39,1.2,0.48,-3.14159,1.35,"B4"],["side",329.5,-31.39,1.18,0.48,-3.14159,1.35,"B4"],["island",329.28,-44.19,1.05,0.6,0.0,0.87,"B4"],["bag",328.805,-33.55,1.966,1.42,-1.5708,0.87,"B4"],["bag",328.805,-35.519,1.966,1.42,-1.5708,0.87,"B4"],["bag",328.805,-37.488,1.966,1.42,-1.5708,0.87,"B4"],["bag",328.805,-39.457,1.966,1.42,-1.5708,0.87,"B4"],["bag",328.805,-41.426,1.966,1.42,-1.5708,0.87,"B4"],["island",325.78,-35.3186,1.652,0.63,1.5708,0.87,"B4"],["island",325.78,-36.9729,1.652,0.63,1.5708,0.87,"B4"],["island",325.78,-38.6271,1.652,0.63,1.5708,0.87,"B4"],["island",325.78,-40.2814,1.652,0.63,1.5708,0.87,"B4"],["display",325.13,-39.184,0.713,0.59,-1.5708,1.35,"B4"],["display",325.13,-39.9,0.713,0.59,-1.5708,1.35,"B4"],["display",325.13,-40.616,0.713,0.59,-1.5708,1.35,"B4"],["display",325.13,-34.984,0.713,0.59,-1.5708,1.35,"B4"],["display",325.13,-35.7,0.713,0.59,-1.5708,1.35,"B4"],["display",325.13,-36.416,0.713,0.59,-1.5708,1.35,"B4"],["pos",269.82,-16.075,1.29,0.7,1.5708,0.87,"B5"],["cabinet",270.276,-23.23,0.897,0.44,0.0,1.89,"B5"],["cabinet",265.805,-27.63,0.589,0.44,0.0,1.89,"B5"],["cabinet",266.397,-27.63,0.589,0.44,0.0,1.89,"B5"],["cabinet",266.989,-27.63,0.589,0.44,0.0,1.89,"B5"],["cabinet",267.64,-26.87,0.897,0.44,-1.5708,1.89,"B5"],["cabinet",267.64,-25.97,0.897,0.44,-1.5708,1.89,"B5"],["cabinet",267.64,-25.07,0.897,0.44,-1.5708,1.89,"B5"],["cabinet",267.64,-24.17,0.897,0.44,-1.5708,1.89,"B5"],["cabinet",268.475,-23.23,0.897,0.44,0.0,1.89,"B5"],["cabinet",269.375,-23.23,0.897,0.44,0.0,1.89,"B5"],["cabinet",267.6385,-17.37,0.674,0.44,3.14159,1.89,"B5"],["cabinet",266.9615,-17.37,0.674,0.44,3.14159,1.89,"B5"],["art",268.57,-17.557,1.143,0.066,3.14159,1.89,"B5"],["island",269.853,-19.945,1.187,0.646,3.14159,0.87,"B5"],["island",268.663,-19.945,1.187,0.646,3.14159,0.87,"B5"],["island",267.473,-19.945,1.187,0.646,3.14159,0.87,"B5"],["island",267.473,-19.295,1.187,0.646,0.0,0.87,"B5"],["island",268.663,-19.295,1.187,0.646,0.0,0.87,"B5"],["island",269.853,-19.295,1.187,0.646,0.0,0.87,"B5"],["pos",330.18,-16.075,1.29,0.7,-1.5708,0.87,"B6"],["cabinet",329.724,-23.23,0.897,0.44,0.0,1.89,"B6"],["cabinet",334.195,-27.63,0.589,0.44,0.0,1.89,"B6"],["cabinet",333.603,-27.63,0.589,0.44,0.0,1.89,"B6"],["cabinet",333.011,-27.63,0.589,0.44,0.0,1.89,"B6"],["cabinet",332.36,-26.87,0.897,0.44,1.5708,1.89,"B6"],["cabinet",332.36,-25.97,0.897,0.44,1.5708,1.89,"B6"],["cabinet",332.36,-25.07,0.897,0.44,1.5708,1.89,"B6"],["cabinet",332.36,-24.17,0.897,0.44,1.5708,1.89,"B6"],["cabinet",331.525,-23.23,0.897,0.44,0.0,1.89,"B6"],["cabinet",330.625,-23.23,0.897,0.44,0.0,1.89,"B6"],["cabinet",332.3615,-17.37,0.674,0.44,-3.14159,1.89,"B6"],["cabinet",333.0385,-17.37,0.674,0.44,-3.14159,1.89,"B6"],["art",331.43,-17.557,1.143,0.066,-3.14159,1.89,"B6"],["island",330.147,-19.945,1.187,0.646,-3.14159,0.87,"B6"],["island",331.337,-19.945,1.187,0.646,-3.14159,0.87,"B6"],["island",332.527,-19.945,1.187,0.646,-3.14159,0.87,"B6"],["island",332.527,-19.295,1.187,0.646,0.0,0.87,"B6"],["island",331.337,-19.295,1.187,0.646,0.0,0.87,"B6"],["island",330.147,-19.295,1.187,0.646,0.0,0.87,"B6"],["pos",274.65,2.555,1.29,0.7,1.5708,0.87,"B7"],["cabinet",266.756,-5.623,0.801,0.445,0.0,1.89,"B7"],["side",267.562,-5.623,0.801,0.445,0.0,1.35,"B7"],["side",268.368,-5.623,0.801,0.445,0.0,1.35,"B7"],["side",269.174,-5.623,0.801,0.445,0.0,1.35,"B7"],["side",269.98,-5.623,0.801,0.445,0.0,1.35,"B7"],["side",270.786,-5.623,0.801,0.445,0.0,1.35,"B7"],["cabinet",265.95,-5.623,0.801,0.445,0.0,1.89,"B7"],["art",273.06,1.47,1.066,0.076,1.5708,1.89,"B7"],["cabinet",265.038,1.13,0.898,0.415,1.78024,1.89,"B7"],["cabinet",265.23,2.03,0.898,0.415,1.79769,1.89,"B7"],["cabinet",265.45,2.93,0.898,0.415,1.81514,1.89,"B7"],["cabinet",265.685,3.83,0.898,0.415,1.85005,1.89,"B7"],["cabinet",265.95,4.73,0.898,0.415,1.88496,1.89,"B7"],["cabinet",266.255,5.62,0.898,0.415,1.90241,1.89,"B7"],["cabinet",266.565,6.5,0.898,0.415,1.93732,1.89,"B7"],["cabinet",275.98,-5.61,0.897,0.45,0.0,1.89,"B7"],["side",275.08,-5.61,0.897,0.45,0.0,1.35,"B7"],["side",276.4682,8.0412,0.897,0.392,-2.52898,1.35,"B7"],["side",275.7318,8.5588,0.897,0.392,-2.52898,1.35,"B7"],["side",271.29,11.69,0.897,0.392,-2.52898,1.35,"B7"],["island",274.18,-5.51,0.83,0.6,0.0,0.87,"B7"],["island",275.35,6.35,1.05,0.6,1.5708,0.87,"B7"],["island",267.795,-3.56,1.187,0.646,4.71239,0.87,"B7"],["island",268.445,-3.56,1.187,0.646,1.5708,0.87,"B7"],["island",267.795,-1.165,1.187,0.646,4.71239,0.87,"B7"],["island",267.795,0.025,1.187,0.646,4.71239,0.87,"B7"],["island",267.795,1.215,1.187,0.646,4.71239,0.87,"B7"],["island",267.795,2.405,1.187,0.646,4.71239,0.87,"B7"],["island",267.795,3.595,1.187,0.646,4.71239,0.87,"B7"],["island",268.445,3.595,1.187,0.646,1.5708,0.87,"B7"],["island",268.445,2.405,1.187,0.646,1.5708,0.87,"B7"],["island",268.445,1.215,1.187,0.646,1.5708,0.87,"B7"],["island",268.445,0.025,1.187,0.646,1.5708,0.87,"B7"],["island",268.445,-1.165,1.187,0.646,1.5708,0.87,"B7"],["island",270.31,-3.295,1.187,0.646,4.71239,0.87,"B7"],["island",270.31,-2.105,1.187,0.646,4.71239,0.87,"B7"],["island",270.31,-0.915,1.187,0.646,4.71239,0.87,"B7"],["island",270.31,0.275,1.187,0.646,4.71239,0.87,"B7"],["island",270.96,0.275,1.187,0.646,1.5708,0.87,"B7"],["island",270.96,-0.915,1.187,0.646,1.5708,0.87,"B7"],["island",270.96,-2.105,1.187,0.646,1.5708,0.87,"B7"],["island",270.96,-3.295,1.187,0.646,1.5708,0.87,"B7"],["island",270.31,2.68,1.187,0.646,4.71239,0.87,"B7"],["island",270.31,3.87,1.187,0.646,4.71239,0.87,"B7"],["island",270.31,5.06,1.187,0.646,4.71239,0.87,"B7"],["island",270.31,6.25,1.187,0.646,4.71239,0.87,"B7"],["island",270.31,7.44,1.187,0.646,4.71239,0.87,"B7"],["island",270.96,7.44,1.187,0.646,1.5708,0.87,"B7"],["island",270.96,6.25,1.187,0.646,1.5708,0.87,"B7"],["island",270.96,5.06,1.187,0.646,1.5708,0.87,"B7"],["island",270.96,3.87,1.187,0.646,1.5708,0.87,"B7"],["island",270.96,2.68,1.187,0.646,1.5708,0.87,"B7"],["island",272.825,-3.295,1.187,0.646,4.71239,0.87,"B7"],["island",272.825,-2.105,1.187,0.646,4.71239,0.87,"B7"],["island",272.825,-0.915,1.187,0.646,4.71239,0.87,"B7"],["island",272.825,0.275,1.187,0.646,4.71239,0.87,"B7"],["island",273.475,0.275,1.187,0.646,1.5708,0.87,"B7"],["island",273.475,-0.915,1.187,0.646,1.5708,0.87,"B7"],["island",273.475,-2.105,1.187,0.646,1.5708,0.87,"B7"],["island",273.475,-3.295,1.187,0.646,1.5708,0.87,"B7"],["island",272.825,3.98,1.187,0.646,4.71239,0.87,"B7"],["island",272.825,5.17,1.187,0.646,4.71239,0.87,"B7"],["island",272.825,6.36,1.187,0.646,4.71239,0.87,"B7"],["island",272.825,7.55,1.187,0.646,4.71239,0.87,"B7"],["island",273.475,7.55,1.187,0.646,1.5708,0.87,"B7"],["island",273.475,6.36,1.187,0.646,1.5708,0.87,"B7"],["island",273.475,5.17,1.187,0.646,1.5708,0.87,"B7"],["island",273.475,3.98,1.187,0.646,1.5708,0.87,"B7"],["pos",325.35,2.555,1.29,0.7,-1.5708,0.87,"B8"],["cabinet",333.244,-5.623,0.801,0.445,0.0,1.89,"B8"],["side",332.438,-5.623,0.801,0.445,0.0,1.35,"B8"],["side",331.632,-5.623,0.801,0.445,0.0,1.35,"B8"],["side",330.826,-5.623,0.801,0.445,0.0,1.35,"B8"],["side",330.02,-5.623,0.801,0.445,0.0,1.35,"B8"],["side",329.214,-5.623,0.801,0.445,0.0,1.35,"B8"],["cabinet",334.05,-5.623,0.801,0.445,0.0,1.89,"B8"],["art",326.94,1.47,1.066,0.076,-1.5708,1.89,"B8"],["cabinet",334.962,1.13,0.898,0.415,-1.78024,1.89,"B8"],["cabinet",334.77,2.03,0.898,0.415,-1.79769,1.89,"B8"],["cabinet",334.55,2.93,0.898,0.415,-1.81514,1.89,"B8"],["cabinet",334.315,3.83,0.898,0.415,-1.85005,1.89,"B8"],["cabinet",334.05,4.73,0.898,0.415,-1.88496,1.89,"B8"],["cabinet",333.745,5.62,0.898,0.415,-1.90241,1.89,"B8"],["cabinet",333.435,6.5,0.898,0.415,-1.93732,1.89,"B8"],["cabinet",324.02,-5.61,0.897,0.45,0.0,1.89,"B8"],["side",324.92,-5.61,0.897,0.45,0.0,1.35,"B8"],["side",323.5318,8.0412,0.897,0.392,2.52898,1.35,"B8"],["side",324.2682,8.5588,0.897,0.392,2.52898,1.35,"B8"],["side",328.71,11.69,0.897,0.392,2.52898,1.35,"B8"],["island",325.82,-5.51,0.83,0.6,0.0,0.87,"B8"],["island",324.65,6.35,1.05,0.6,-1.5708,0.87,"B8"],["island",332.205,-3.56,1.187,0.646,-4.71239,0.87,"B8"],["island",331.555,-3.56,1.187,0.646,-1.5708,0.87,"B8"],["island",332.205,-1.165,1.187,0.646,-4.71239,0.87,"B8"],["island",332.205,0.025,1.187,0.646,-4.71239,0.87,"B8"],["island",332.205,1.215,1.187,0.646,-4.71239,0.87,"B8"],["island",332.205,2.405,1.187,0.646,-4.71239,0.87,"B8"],["island",332.205,3.595,1.187,0.646,-4.71239,0.87,"B8"],["island",331.555,3.595,1.187,0.646,-1.5708,0.87,"B8"],["island",331.555,2.405,1.187,0.646,-1.5708,0.87,"B8"],["island",331.555,1.215,1.187,0.646,-1.5708,0.87,"B8"],["island",331.555,0.025,1.187,0.646,-1.5708,0.87,"B8"],["island",331.555,-1.165,1.187,0.646,-1.5708,0.87,"B8"],["island",329.69,-3.295,1.187,0.646,-4.71239,0.87,"B8"],["island",329.69,-2.105,1.187,0.646,-4.71239,0.87,"B8"],["island",329.69,-0.915,1.187,0.646,-4.71239,0.87,"B8"],["island",329.69,0.275,1.187,0.646,-4.71239,0.87,"B8"],["island",329.04,0.275,1.187,0.646,-1.5708,0.87,"B8"],["island",329.04,-0.915,1.187,0.646,-1.5708,0.87,"B8"],["island",329.04,-2.105,1.187,0.646,-1.5708,0.87,"B8"],["island",329.04,-3.295,1.187,0.646,-1.5708,0.87,"B8"],["island",329.69,2.68,1.187,0.646,-4.71239,0.87,"B8"],["island",329.69,3.87,1.187,0.646,-4.71239,0.87,"B8"],["island",329.69,5.06,1.187,0.646,-4.71239,0.87,"B8"],["island",329.69,6.25,1.187,0.646,-4.71239,0.87,"B8"],["island",329.69,7.44,1.187,0.646,-4.71239,0.87,"B8"],["island",329.04,7.44,1.187,0.646,-1.5708,0.87,"B8"],["island",329.04,6.25,1.187,0.646,-1.5708,0.87,"B8"],["island",329.04,5.06,1.187,0.646,-1.5708,0.87,"B8"],["island",329.04,3.87,1.187,0.646,-1.5708,0.87,"B8"],["island",329.04,2.68,1.187,0.646,-1.5708,0.87,"B8"],["island",327.175,-3.295,1.187,0.646,-4.71239,0.87,"B8"],["island",327.175,-2.105,1.187,0.646,-4.71239,0.87,"B8"],["island",327.175,-0.915,1.187,0.646,-4.71239,0.87,"B8"],["island",327.175,0.275,1.187,0.646,-4.71239,0.87,"B8"],["island",326.525,0.275,1.187,0.646,-1.5708,0.87,"B8"],["island",326.525,-0.915,1.187,0.646,-1.5708,0.87,"B8"],["island",326.525,-2.105,1.187,0.646,-1.5708,0.87,"B8"],["island",326.525,-3.295,1.187,0.646,-1.5708,0.87,"B8"],["island",327.175,3.98,1.187,0.646,-4.71239,0.87,"B8"],["island",327.175,5.17,1.187,0.646,-4.71239,0.87,"B8"],["island",327.175,6.36,1.187,0.646,-4.71239,0.87,"B8"],["island",327.175,7.55,1.187,0.646,-4.71239,0.87,"B8"],["island",326.525,7.55,1.187,0.646,-1.5708,0.87,"B8"],["island",326.525,6.36,1.187,0.646,-1.5708,0.87,"B8"],["island",326.525,5.17,1.187,0.646,-1.5708,0.87,"B8"],["island",326.525,3.98,1.187,0.646,-1.5708,0.87,"B8"],["pos",278.93,13.75,0.79,0.7,3.14159,0.87,"B9"],["island",276.4336,15.5588,1.187,0.646,3.75246,0.87,"B9"],["island",276.8064,16.0912,1.187,0.646,0.61087,0.87,"B9"],["cabinet",279.123,16.605,0.721,0.446,-1.5708,1.89,"B9"],["cabinet",279.123,17.329,0.721,0.446,-1.5708,1.89,"B9"],["cabinet",279.123,18.053,0.721,0.446,-1.5708,1.89,"B9"],["cabinet",279.123,18.777,0.721,0.446,-1.5708,1.89,"B9"],["cabinet",279.123,19.501,0.721,0.446,-1.5708,1.89,"B9"],["cabinet",280.96,20.383,0.86,0.437,0.0,1.89,"B9"],["cabinet",281.823,20.383,0.86,0.437,0.0,1.89,"B9"],["cabinet",282.686,20.383,0.86,0.437,0.0,1.89,"B9"],["cabinet",283.549,20.383,0.86,0.437,0.0,1.89,"B9"],["cabinet",284.175,21.01,0.784,0.37,-1.5708,1.89,"B9"],["cabinet",285.01,21.793,0.572,0.437,0.0,1.89,"B9"],["cabinet",285.585,21.793,0.572,0.437,0.0,1.89,"B9"],["cabinet",286.16,21.793,0.572,0.437,0.0,1.89,"B9"],["cabinet",286.735,21.793,0.572,0.437,0.0,1.89,"B9"],["cabinet",287.377,22.427,0.704,0.437,-1.5708,1.89,"B9"],["cabinet",287.377,23.134,0.704,0.437,-1.5708,1.89,"B9"],["cabinet",287.377,23.841,0.704,0.437,-1.5708,1.89,"B9"],["cabinet",287.377,24.548,0.704,0.437,-1.5708,1.89,"B9"],["cabinet",287.377,25.255,0.704,0.437,-1.5708,1.89,"B9"],["cabinet",273.7805,17.7447,0.883,0.348,2.26893,1.89,"B9"],["cabinet",273.211,17.066,0.883,0.348,2.26893,1.89,"B9"],["cabinet",272.6415,16.3873,0.883,0.348,2.26893,1.89,"B9"],["cabinet",280.2981,23.5366,0.897,0.34,2.54818,1.89,"B9"],["cabinet",279.5519,23.0334,0.897,0.34,2.54818,1.89,"B9"],["art",275.612,16.531,1.234,0.085,-2.53073,1.89,"B9"],["pos",321.07,13.75,0.79,0.7,-3.14159,0.87,"B10"],["island",323.5664,15.5588,1.187,0.646,-3.75246,0.87,"B10"],["island",323.1936,16.0912,1.187,0.646,-0.61087,0.87,"B10"],["cabinet",320.877,16.605,0.721,0.446,1.5708,1.89,"B10"],["cabinet",320.877,17.329,0.721,0.446,1.5708,1.89,"B10"],["cabinet",320.877,18.053,0.721,0.446,1.5708,1.89,"B10"],["cabinet",320.877,18.777,0.721,0.446,1.5708,1.89,"B10"],["cabinet",320.877,19.501,0.721,0.446,1.5708,1.89,"B10"],["cabinet",319.04,20.383,0.86,0.437,0.0,1.89,"B10"],["cabinet",318.177,20.383,0.86,0.437,0.0,1.89,"B10"],["cabinet",317.314,20.383,0.86,0.437,0.0,1.89,"B10"],["cabinet",316.451,20.383,0.86,0.437,0.0,1.89,"B10"],["cabinet",315.825,21.01,0.784,0.37,1.5708,1.89,"B10"],["cabinet",314.99,21.793,0.572,0.437,0.0,1.89,"B10"],["cabinet",314.415,21.793,0.572,0.437,0.0,1.89,"B10"],["cabinet",313.84,21.793,0.572,0.437,0.0,1.89,"B10"],["cabinet",313.265,21.793,0.572,0.437,0.0,1.89,"B10"],["cabinet",312.623,22.427,0.704,0.437,1.5708,1.89,"B10"],["cabinet",312.623,23.134,0.704,0.437,1.5708,1.89,"B10"],["cabinet",312.623,23.841,0.704,0.437,1.5708,1.89,"B10"],["cabinet",312.623,24.548,0.704,0.437,1.5708,1.89,"B10"],["cabinet",312.623,25.255,0.704,0.437,1.5708,1.89,"B10"],["cabinet",326.2195,17.7447,0.883,0.348,-2.26893,1.89,"B10"],["cabinet",326.789,17.066,0.883,0.348,-2.26893,1.89,"B10"],["cabinet",327.3585,16.3873,0.883,0.348,-2.26893,1.89,"B10"],["cabinet",319.7019,23.5366,0.897,0.34,-2.54818,1.89,"B10"],["cabinet",320.4481,23.0334,0.897,0.34,-2.54818,1.89,"B10"],["art",324.388,16.531,1.234,0.085,2.53073,1.89,"B10"],["pos",318.83805,14.41319,1.29,0.7,-2.44346,0.87,"B12"],["cabinet",318.05,19.58,0.897,0.443,3.14159,1.89,"B12"],["cabinet",317.15,19.58,0.897,0.443,3.14159,1.89,"B12"],["cabinet",316.25,19.58,0.897,0.443,3.14159,1.89,"B12"],["cabinet",320.115,16.649,0.751,0.443,-1.5708,1.89,"B12"],["cabinet",320.115,17.403,0.751,0.443,-1.5708,1.89,"B12"],["cabinet",320.115,18.157,0.751,0.443,-1.5708,1.89,"B12"],["cabinet",320.115,18.911,0.751,0.443,-1.5708,1.89,"B12"],["cabinet",320.115,15.888,0.751,0.443,-1.5708,1.89,"B12"],["art",319.349,19.54,0.968,0.094,3.14159,1.89,"B12"],["island",316.26,16.83,1.2,0.8,1.5708,0.87,"B12"],["island",318.27,17.48,1.2,0.8,1.5708,0.87,"B12"],["pos",290.14,-42.08,1.29,0.7,3.14159,0.87,"B15"],["cabinet",282.881,-41.21,0.897,0.45,1.5708,1.89,"B15"],["cabinet",282.881,-42.11,0.897,0.45,1.5708,1.89,"B15"],["cabinet",282.881,-43.01,0.897,0.45,1.5708,1.89,"B15"],["cabinet",283.61,-40.38,0.857,0.45,3.14159,1.89,"B15"],["cabinet",284.47,-40.38,0.857,0.45,3.14159,1.89,"B15"],["cabinet",285.33,-40.38,0.857,0.45,3.14159,1.89,"B15"],["cabinet",286.19,-40.38,0.857,0.45,3.14159,1.89,"B15"],["cabinet",287.05,-40.38,0.857,0.45,3.14159,1.89,"B15"],["art",287.93,-40.555,0.8,0.1,3.14159,1.89,"B15"],["display",291.348,-40.82,0.68,0.57,3.14159,1.35,"B15"],["pos",309.86,-42.08,1.29,0.7,-3.14159,0.87,"B16"],["cabinet",317.119,-41.21,0.897,0.45,-1.5708,1.89,"B16"],["cabinet",317.119,-42.11,0.897,0.45,-1.5708,1.89,"B16"],["cabinet",317.119,-43.01,0.897,0.45,-1.5708,1.89,"B16"],["cabinet",316.39,-40.38,0.857,0.45,-3.14159,1.89,"B16"],["cabinet",315.53,-40.38,0.857,0.45,-3.14159,1.89,"B16"],["cabinet",314.67,-40.38,0.857,0.45,-3.14159,1.89,"B16"],["cabinet",313.81,-40.38,0.857,0.45,-3.14159,1.89,"B16"],["cabinet",312.95,-40.38,0.857,0.45,-3.14159,1.89,"B16"],["art",312.07,-40.555,0.8,0.1,-3.14159,1.89,"B16"],["film",280.0077,4.1963,0.3929,0.112,-1.53159,1.58,""],["film",280.03855,4.5886,0.39472,0.112,-1.45323,1.58,""],["film",280.10015,4.98,0.39829,0.112,-1.3765,1.58,""],["film",280.1924,5.36985,0.40351,0.112,-1.30087,1.58,""],["film",280.31525,5.7576,0.41053,0.112,-1.22771,1.58,""],["film",280.46845,6.1427,0.4189,0.112,-1.15735,1.58,""],["film",280.65175,6.52445,0.42854,0.112,-1.08972,1.58,""],["film",280.8649,6.9023,0.43956,0.112,-1.02546,1.58,""],["film",281.10755,7.2757,0.45149,0.112,-0.96443,1.58,""],["film",281.3793,7.644,0.4643,0.112,-0.90662,1.58,""],["film",281.67975,8.0067,0.47801,0.112,-0.85216,1.58,""],["film",282.0085,8.36325,0.49227,0.112,-0.80048,1.58,""],["film",282.365,8.71305,0.50692,0.112,-0.75205,1.58,""],["film",282.74865,9.0556,0.52199,0.112,-0.70634,1.58,""],["film",283.1589,9.39035,0.53724,0.112,-0.66308,1.58,""],["film",283.59515,9.7168,0.55272,0.112,-0.62233,1.58,""],["film",284.0567,10.0344,0.56802,0.112,-0.58361,1.58,""],["film",284.5428,10.3427,0.58342,0.112,-0.5473,1.58,""],["film",285.0527,10.64125,0.59851,0.112,-0.51254,1.58,""],["film",285.5857,10.92955,0.61361,0.112,-0.47954,1.58,""],["film",286.14095,11.20715,0.6281,0.112,-0.44805,1.58,""],["film",286.7175,11.47365,0.64237,0.112,-0.41824,1.58,""],["film",287.31455,11.72865,0.65622,0.112,-0.38936,1.58,""],["film",287.9312,11.9717,0.66955,0.112,-0.36181,1.58,""],["film",288.56645,12.20245,0.68229,0.112,-0.33528,1.58,""],["film",289.2193,12.42055,0.69445,0.112,-0.30977,1.58,""],["film",289.8888,12.6257,0.7061,0.112,-0.28511,1.58,""],["film",290.5739,12.81755,0.71691,0.112,-0.26115,1.58,""],["film",291.2735,12.99575,0.72707,0.112,-0.23784,1.58,""],["film",291.98655,13.1601,0.73652,0.112,-0.21537,1.58,""],["film",292.712,13.31035,0.74527,0.112,-0.19321,1.58,""],["film",293.4487,13.44625,0.75308,0.112,-0.17174,1.58,""],["film",294.19545,13.5676,0.7601,0.112,-0.15055,1.58,""],["film",294.95115,13.67415,0.76633,0.112,-0.12968,1.58,""],["film",295.71465,13.7658,0.77171,0.112,-0.10933,1.58,""],["film",296.48475,13.8424,0.77617,0.112,-0.08902,1.58,""],["film",297.2603,13.9038,0.77986,0.112,-0.06904,1.58,""],["film",298.04005,13.94995,0.78245,0.112,-0.04922,1.58,""],["film",298.8228,13.98075,0.78434,0.112,-0.02946,1.58,""],["film",299.6074,13.99615,0.78524,0.112,-0.00981,1.58,""],["film",300.3926,13.99615,0.78524,0.112,0.00981,1.58,""],["film",301.1772,13.98075,0.78434,0.112,0.02946,1.58,""],["film",301.95995,13.94995,0.78245,0.112,0.04922,1.58,""],["film",302.7397,13.9038,0.77986,0.112,0.06904,1.58,""],["film",303.51525,13.8424,0.77617,0.112,0.08902,1.58,""],["film",304.28535,13.7658,0.77171,0.112,0.10933,1.58,""],["film",305.04885,13.67415,0.76633,0.112,0.12968,1.58,""],["film",305.80455,13.5676,0.7601,0.112,0.15055,1.58,""],["film",306.5513,13.44625,0.75308,0.112,0.17174,1.58,""],["film",307.288,13.31035,0.74527,0.112,0.19321,1.58,""],["film",308.01345,13.1601,0.73652,0.112,0.21537,1.58,""],["film",308.7265,12.99575,0.72707,0.112,0.23784,1.58,""],["film",309.4261,12.81755,0.71691,0.112,0.26115,1.58,""],["film",310.1112,12.6257,0.7061,0.112,0.28511,1.58,""],["film",310.7807,12.42055,0.69445,0.112,0.30977,1.58,""],["film",311.43355,12.20245,0.68229,0.112,0.33528,1.58,""],["film",312.0688,11.9717,0.66955,0.112,0.36181,1.58,""],["film",312.68545,11.72865,0.65622,0.112,0.38936,1.58,""],["film",313.2825,11.47365,0.64237,0.112,0.41824,1.58,""],["film",313.85905,11.20715,0.6281,0.112,0.44805,1.58,""],["film",314.4143,10.92955,0.61361,0.112,0.47954,1.58,""],["film",314.9473,10.64125,0.59851,0.112,0.51254,1.58,""],["film",315.4572,10.3427,0.58342,0.112,0.5473,1.58,""],["film",315.9433,10.0344,0.56802,0.112,0.58361,1.58,""],["film",316.40485,9.7168,0.55272,0.112,0.62233,1.58,""],["film",316.8411,9.39035,0.53724,0.112,0.66308,1.58,""],["film",317.25135,9.0556,0.52199,0.112,0.70634,1.58,""],["film",317.635,8.71305,0.50692,0.112,0.75205,1.58,""],["film",317.9915,8.36325,0.49227,0.112,0.80048,1.58,""],["film",318.32025,8.0067,0.47801,0.112,0.85216,1.58,""],["film",318.6207,7.644,0.4643,0.112,0.90662,1.58,""],["film",318.89245,7.2757,0.45149,0.112,0.96443,1.58,""],["film",319.1351,6.9023,0.43956,0.112,1.02546,1.58,""],["film",319.34825,6.52445,0.42854,0.112,1.08972,1.58,""],["film",319.53155,6.1427,0.4189,0.112,1.15735,1.58,""],["film",319.68475,5.7576,0.41053,0.112,1.22771,1.58,""],["film",319.8076,5.36985,0.40351,0.112,1.30087,1.58,""],["film",319.89985,4.98,0.39829,0.112,1.3765,1.58,""],["film",319.96145,4.5886,0.39472,0.112,1.45323,1.58,""],["film",319.9923,4.1963,0.3929,0.112,1.53159,1.58,""],["film",320.0,-17.8,43.6,0.112,1.5708,1.58,""],["film",300.0,-39.6,40.0,0.112,3.14159,1.58,""],["film",280.0,-17.8,43.6,0.112,-1.5708,1.58,""],["info",300,16.26,4.2,0.85,0,0.91,"INFO"],["show",294,-51.92,2.73,5.51,-0.5,0.711,"B13"],["show",300,-53.44,2.73,5.51,0.0,0.711,"B13"],["show",306,-51.92,2.73,5.51,0.5,0.711,"B13"],["escal",277.0,-20.5,4.0,15,0,0.66,"ESC-W"],["escal",323.0,-20.5,4.0,15,0,0.66,"ESC-E"]],"chairs":[],"zones":[["B13","람보르기니 쇼룸","showroom",[[289.04,-59.4317],[289.84,-59.51],[290.76,-59.6],[291.68,-59.67],[292.6,-59.75],[293.53,-59.8],[294.45,-59.85],[295.37,-59.9],[296.29,-59.93],[297.22,-59.97],[298.14,-59.98],[299.07,-59.99],[299.99,-60],[300.91,-59.99],[301.84,-59.98],[302.76,-59.97],[303.69,-59.93],[304.61,-59.9],[305.53,-59.85],[306.46,-59.81],[307.38,-59.74],[308.3,-59.67],[309.22,-59.61],[310.14,-59.51],[310.96,-59.4387],[310.7,-58.7],[310.7,-47.6],[289.3,-47.6],[289.3,-58.7]]],["B23","방재센터·보안실·청소창고","staff",[[264.39,-47.6],[264.39,-47.6125],[264.57,-48.28],[264.87,-49.16],[265.24,-50],[265.65,-50.83],[266.13,-51.62],[266.67,-52.37],[267.25,-53.09],[267.89,-53.75],[268.57,-54.38],[269,-54.7264],[269,-47.6]]],["B3","VALDREN","lux",[[277.0,-31.0],[268.0,-31.0],[268.0,-41.6],[269.0,-41.6],[269.0,-44.6],[277.0,-44.6]]],["B5","paleyne","cos",[[264,-28],[268,-28],[268,-23.6],[272,-23.6],[272,-14.3],[268,-14.3],[268,-17],[264,-17]]],["B7","ONYVÈRE","cos",[[264,-6],[276.89,-6],[276.8,4.57],[277.82,7.56],[269.62,13.3048],[269.21,12.63],[268.74,11.83],[268.29,11.02],[267.86,10.21],[267.46,9.37],[267.07,8.53],[266.71,7.68],[266.37,6.83],[266.05,5.96],[265.76,5.08],[265.48,4.2],[265.23,3.31],[265.01,2.41],[264.8,1.51],[264.62,0.61],[264.46,-0.3],[264.33,-1.22],[264.21,-2.14],[264.13,-3.06],[264.06,-3.98],[264.03,-4.9],[264,-5.82]]],["B9","QUIVELLE","cos",[[279.58,10.21],[280.84,11.35],[279.5,12.5],[279.5,20],[284.5,20],[284.5,21.4],[287.75,21.4],[287.75,27.8425],[287.35,27.7],[286.49,27.36],[285.64,27],[284.79,26.62],[283.96,26.22],[283.14,25.79],[282.33,25.36],[281.53,24.88],[280.74,24.4],[279.97,23.9],[279.21,23.38],[278.46,22.83],[277.73,22.27],[277.01,21.69],[276.31,21.09],[275.61,20.48],[274.95,19.84],[274.29,19.19],[273.65,18.52],[273.03,17.84],[272.43,17.13],[271.84,16.42],[271.5,15.9768]]],["B11","고객센터·수유실","service",[[280.84,11.35],[284.5,14.2],[284.5,20],[279.5,20],[279.5,12.5]]],["B12","정문 팝업","popup",[[320.5,12.5],[320.5,20],[315.5,20],[315.5,14.2],[319.16,11.35]]],["B8","FERNOLÉ","cos",[[336,-5.82],[335.97,-4.9],[335.94,-3.98],[335.87,-3.06],[335.79,-2.14],[335.67,-1.22],[335.54,-0.3],[335.38,0.61],[335.2,1.51],[334.99,2.41],[334.77,3.31],[334.52,4.2],[334.24,5.08],[333.95,5.96],[333.63,6.83],[333.29,7.68],[332.93,8.53],[332.54,9.37],[332.14,10.21],[331.71,11.02],[331.26,11.83],[330.79,12.63],[330.38,13.3048],[322.18,7.56],[323.2,4.57],[323.11,-6],[336,-6]]],["B10","TALVÉO","cos",[[328.5,15.9768],[328.16,16.42],[327.57,17.13],[326.97,17.84],[326.35,18.52],[325.71,19.19],[325.05,19.84],[324.39,20.48],[323.69,21.09],[322.99,21.69],[322.27,22.27],[321.54,22.83],[320.79,23.38],[320.03,23.9],[319.26,24.4],[318.47,24.88],[317.67,25.36],[316.86,25.79],[316.04,26.22],[315.21,26.62],[314.36,27],[313.51,27.36],[312.65,27.7],[312.25,27.8425],[312.25,21.4],[315.5,21.4],[315.5,20],[320.5,20],[320.5,12.5],[319.16,11.35],[320.42,10.21]]],["B6","HALVIQUE","lux",[[336,-17],[332,-17],[332,-14.3],[328,-14.3],[328,-23.6],[332,-23.6],[332,-28],[336,-28]]],["B4","ORLAVIN","lux",[[332.0,-31.0],[323.0,-31.0],[323.0,-44.6],[331.0,-44.6],[331.0,-41.6],[332.0,-41.6]]],["B24","전시 준비·반입 창고","staff",[[331,-47.6],[331,-54.7264],[331.43,-54.38],[332.11,-53.75],[332.75,-53.09],[333.33,-52.37],[333.87,-51.62],[334.35,-50.83],[334.76,-50],[335.13,-49.16],[335.43,-48.28],[335.61,-47.6125],[335.61,-47.6]]],["B14","상담·계약","lounge",[[292,-44],[308,-44],[308,-40],[292,-40]]],["B15","팝업존 서","popup",[[282.5,-44],[292,-44],[292,-40],[282.5,-40]]],["B16","팝업존 동","popup",[[317.5,-40],[308,-40],[308,-44],[317.5,-44]]],["B17","서쪽 EV 홀","hall",[[286.3,-58.7],[289.3,-58.7],[289.3,-47.6],[286.3,-47.6]]],["B18","동쪽 EV 홀","hall",[[313.7,-47.6],[310.7,-47.6],[310.7,-58.7],[313.7,-58.7]]],["B1","정문 홀","hall",[[295.05,13.6],[304.95,13.6],[304.95,30],[295.05,30]]],["S24W","직원 EV 홀(서)","staff",[[269.0,-41.6],[264.05,-41.6],[264.05,-44.6],[269.0,-44.6]]],["S24E","직원 EV 홀(동)","staff",[[335.95,-41.6],[331.0,-41.6],[331.0,-44.6],[335.95,-44.6]]]],"entries":[["door",273.5,-47.6,1.4,"wc"],["door",326.5,-47.6,1.4,"wc"],["door",270.4,-47.6,1.4,"wc"],["door",329.6,-47.6,1.4,"wc"],["door",277.2,-51.6,1.8,"ev"],["door",322.8,-51.6,1.8,"ev"],["door",281.2,-49.8,1.4,"fire"],["door",318.8,-49.8,1.4,"fire"],["door",277.2,-47.6,1.4,"fire"],["door",322.8,-47.6,1.4,"fire"],["door",281.2,-47.6,1.4,"fire"],["door",318.8,-47.6,1.4,"fire"],["door",286.3,-56.8,0.9,"card"],["door",313.7,-56.8,0.9,"card"],["door",286.3,-52.925,1.25,"ev"],["door",313.7,-52.925,1.25,"ev"],["door",286.3,-49.375,1.25,"ev"],["door",313.7,-49.375,1.25,"ev"],["door",268.5,-47.6,0.9,"card"],["door",331.5,-47.6,0.9,"card"],["door",268,-46.1,1.8,"ev"],["door",332,-46.1,1.8,"ev"],["door",266,-31,1.4,"fire"],["door",334,-31,1.4,"fire"],["door",268,-29.5,1.4,"fire"],["door",332,-29.5,1.4,"fire"],["door",266,-9,1.4,"fire"],["door",334,-9,1.4,"fire"],["door",268,-7,1.4,"fire"],["door",332,-7,1.4,"fire"],["door",270.5,-25.8,1.1,"ev"],["door",329.5,-25.8,1.1,"ev"],["door",270.5,-12.45,1.1,"ev"],["door",329.5,-12.45,1.1,"ev"],["door",270.5,-9.3,1.1,"ev"],["door",329.5,-9.3,1.1,"ev"],["door",272.5,-44.6,2.4,"open"],["door",327.5,-44.6,2.4,"open"],["door",272.5,-31,2.4,"open"],["door",327.5,-31,2.4,"open"],["door",272.5,-6,2.4,"open"],["door",327.5,-6,2.4,"open"],["door",273.72,10.43239,2.4,"open"],["door",326.28,10.43239,2.4,"open"],["door",281.1,14.9,1,"open"],["door",289.65,18.2,1.4,"fire"],["door",310.35,18.2,1.4,"fire"],["door",293.3,18.2,1.1,"ev"],["door",306.7,18.2,1.1,"ev"],["door",289.65,20.6,1.4,"fire"],["door",310.35,20.6,1.4,"fire"],["door",291.55,25.2,1.4,"fire"],["door",308.45,25.2,1.4,"fire"],["door",295.05,16.7,3,"auto"],["door",304.95,16.7,3,"auto"],["door",286.125,18.2,1.04,"slide"],["door",313.875,18.2,1.04,"slide"],["door",318.75,-44,0.9,"card"],["door",277,-37.8,3.6,"open"],["door",323,-37.8,3.6,"open"],["door",272,-18.95,3,"open"],["door",328,-18.95,3,"open"],["door",276.845,-0.715,3,"open"],["door",323.155,-0.715,3,"open"],["door",275.54,13.0934,3,"open"],["door",324.46,13.0934,3,"open"],["door",282.67,12.775,2.7,"open"],["door",317.33,12.775,2.7,"open"],["door",287.25,-44,3.0,"open"],["door",312.75,-44,3.0,"open"],["door",300,-44,5,"open"],["door",300,-47.6,5,"open"],["door",287.8,-47.6,2.8,"open"],["door",312.2,-47.6,2.8,"open"],["door",268.5,-44.6,0.9,"card"],["door",267.05,-41.6,1.1,"ev"],["door",331.5,-44.6,0.9,"card"],["door",332.95,-41.6,1.1,"ev"],["outside",266.29,-51.84,2.5,"s"],["outside",333.69,-51.87,2.5,"s"],["outside",290.64,28.75,1.9000000000000001,"x"],["outside",264.05,-7.5,1.9000000000000001,"x"],["outside",335.95,-7.5,1.9000000000000001,"x"],["outside",264.05,-29.5,1.9000000000000001,"x"],["outside",335.95,-29.5,1.9000000000000001,"x"],["outside",270.52,14.64,4.2,"g"],["outside",329.48,14.64,4.2,"g"],["outside",309.36,28.75,1.9000000000000001,"x"]],"facilities":[["B5","desk",269.82,-16.075,1.29,0.7,1.5707963267948966],["B6","desk",330.18,-16.075,1.29,0.7,-1.5707963267948966],["B7","desk",274.65,2.555,1.29,0.7,1.5707963267948966],["B8","desk",325.35,2.555,1.29,0.7,-1.5707963267948966],["B9","desk",278.93,13.75,0.79,0.7,3.141592653589793],["B10","desk",321.07,13.75,0.79,0.7,-3.141592653589793],["B12","desk",318.8380542226928,14.413189601438722,1.29,0.7,-2.443460952792061],["B15","desk",290.14000000000004,-42.08,1.29,0.7,3.141592653589793],["B16","desk",309.85999999999996,-42.08,1.29,0.7,-3.141592653589793],["INFO","info",300,16.26,4.2,0.85,0]],"shops":[["B3","VALDREN"],["B4","ORLAVIN"],["B5","paleyne"],["B6","HALVIQUE"],["B7","ONYVÈRE"],["B8","FERNOLÉ"],["B9","QUIVELLE"],["B10","TALVÉO"],["B12","정문 팝업"],["B15","팝업존 서"],["B16","팝업존 동"],["INFO","안내 데스크"]],"cores":[[[264.39,-47.6],[264.39,-47.6125],[264.57,-48.28],[264.87,-49.16],[265.24,-50],[265.65,-50.83],[266.13,-51.62],[266.67,-52.37],[267.25,-53.09],[267.89,-53.75],[268.57,-54.38],[269,-54.7264],[269,-47.6]],[[331,-47.6],[331,-54.7264],[331.43,-54.38],[332.11,-53.75],[332.75,-53.09],[333.33,-52.37],[333.87,-51.62],[334.35,-50.83],[334.76,-50],[335.13,-49.16],[335.43,-48.28],[335.61,-47.6125],[335.61,-47.6]],[[269.0,-41.6],[264.05,-41.6],[264.05,-44.6],[269.0,-44.6]],[[335.95,-41.6],[331.0,-41.6],[331.0,-44.6],[335.95,-44.6]],[[272.4,-56.645],[272.53,-56.7],[273.41,-56.99],[274.31,-57.21],[275.2,-57.357],[275.22,-57.36],[275.375,-57.379],[275.352,-57.344],[275.269,-57.281],[275.251,-57.214],[275.2,-57.214],[275.2,-47.6],[272.4,-47.6]],[[269.0,-47.6],[269.0,-54.726],[269.29,-54.96],[270.05,-55.48],[270.85,-55.94],[271.68,-56.34],[272.4,-56.645],[272.4,-47.6]],[[324.737,-57.238],[324.728,-57.279],[324.634,-57.36],[324.625,-57.375],[324.76,-57.36],[324.8,-57.353],[325.67,-57.21],[326.57,-56.99],[327.45,-56.72],[327.6,-56.656],[327.6,-47.6],[324.8,-47.6],[324.8,-57.21]],[[327.6,-56.656],[328.3,-56.36],[329.13,-55.95],[329.93,-55.49],[330.69,-54.96],[331.0,-54.722],[331.0,-47.6],[327.6,-47.6]],[[275.2,-57.2],[279.2,-57.2],[279.2,-51.6],[275.2,-51.6]],[[324.8,-51.6],[320.8,-51.6],[320.8,-57.2],[324.8,-57.2]],[[279.2,-57.8],[283.2,-57.8],[283.2,-49.8],[279.2,-49.8]],[[320.8,-49.8],[316.8,-49.8],[316.8,-57.8],[320.8,-57.8]],[[283.2,-51.15],[286.3,-51.15],[286.3,-47.6],[283.2,-47.6]],[[316.8,-47.6],[313.7,-47.6],[313.7,-51.15],[316.8,-51.15]],[[283.2,-54.7],[286.3,-54.7],[286.3,-51.15],[283.2,-51.15]],[[316.8,-51.15],[313.7,-51.15],[313.7,-54.7],[316.8,-54.7]],[[283.2,-54.7],[283.2,-58.666],[286.3,-58.666],[286.3,-54.7]],[[313.7,-54.7],[313.7,-58.671],[316.8,-58.671],[316.8,-54.7]],[[264.4,-47.6],[268,-47.6],[268,-44.6],[264.4,-44.6]],[[335.6,-44.6],[332,-44.6],[332,-47.6],[335.6,-47.6]],[[264.05,-39],[268,-39],[268,-31],[264.05,-31]],[[335.95,-31],[332,-31],[332,-39],[335.95,-39]],[[264.05,-17],[268,-17],[268,-9],[264.05,-9]],[[335.95,-9],[332,-9],[332,-17],[335.95,-17]],[[268,-10.6],[270.5,-10.6],[270.5,-8],[268,-8]],[[332,-8],[329.5,-8],[329.5,-10.6],[332,-10.6]],[[268,-14.3],[270.5,-14.3],[270.5,-10.6],[268,-10.6]],[[332,-10.6],[329.5,-10.6],[329.5,-14.3],[332,-14.3]],[[268,-28],[270.5,-28],[270.5,-23.6],[268,-23.6]],[[332,-23.6],[329.5,-23.6],[329.5,-28],[332,-28]],[[275,-28],[279,-28],[279,-13],[275,-13]],[[325,-13],[321,-13],[321,-28],[325,-28]],[[284.5,18.2],[287.75,18.2],[287.75,21.4],[284.5,21.4]],[[315.5,21.4],[312.25,21.4],[312.25,18.2],[315.5,18.2]],[[287.75,20.6],[291.55,20.6],[291.55,26.4],[287.75,26.4]],[[312.25,26.4],[308.45,26.4],[308.45,20.6],[312.25,20.6]],[[291.55,18.2],[295.05,18.2],[295.05,21.2],[291.55,21.2]],[[308.45,21.2],[304.95,21.2],[304.95,18.2],[308.45,18.2]],[[317.5,-44],[320,-44],[320,-40],[317.5,-40]],[[268.0,-39.0],[268.0,-41.6],[264.05,-41.6],[264.05,-39.0]],[[335.95,-39.0],[335.95,-41.6],[332.0,-41.6],[332.0,-39.0]],[[280.0,4.0],[280.0154,4.3926],[280.0617,4.7846],[280.1386,5.1754],[280.2462,5.5643],[280.3843,5.9509],[280.5526,6.3345],[280.7509,6.7144],[280.9789,7.0902],[281.2362,7.4612],[281.5224,7.8268],[281.8371,8.1866],[282.1799,8.5399],[282.5501,8.8862],[282.9472,9.225],[283.3706,9.5557],[283.8197,9.8779],[284.2937,10.1909],[284.7919,10.4945],[285.3135,10.788],[285.8579,11.0711],[286.424,11.3432],[287.011,11.6041],[287.6181,11.8532],[288.2443,12.0902],[288.8886,12.3147],[289.55,12.5264],[290.2276,12.725],[290.9202,12.9101],[291.6268,13.0814],[292.3463,13.2388],[293.0777,13.3819],[293.8197,13.5106],[294.5712,13.6246],[295.3311,13.7237],[296.0982,13.8079],[296.8713,13.8769],[297.6493,13.9307],[298.4308,13.9692],[299.2148,13.9923],[300.0,14.0],[300.7852,13.9923],[301.5692,13.9692],[302.3507,13.9307],[303.1287,13.8769],[303.9018,13.8079],[304.6689,13.7237],[305.4288,13.6246],[306.1803,13.5106],[306.9223,13.3819],[307.6537,13.2388],[308.3732,13.0814],[309.0798,12.9101],[309.7724,12.725],[310.45,12.5264],[311.1114,12.3147],[311.7557,12.0902],[312.3819,11.8532],[312.989,11.6041],[313.576,11.3432],[314.1421,11.0711],[314.6865,10.788],[315.2081,10.4945],[315.7063,10.1909],[316.1803,9.8779],[316.6294,9.5557],[317.0528,9.225],[317.4499,8.8862],[317.8201,8.5399],[318.1629,8.1866],[318.4776,7.8268],[318.7638,7.4612],[319.0211,7.0902],[319.2491,6.7144],[319.4474,6.3345],[319.6157,5.9509],[319.7538,5.5643],[319.8614,5.1754],[319.9383,4.7846],[319.9846,4.3926],[320.0,4.0],[320,-39.6],[280,-39.6]]],"portals":[["ESC-W",277.0,-12.18,"escalator"],["ESC-E",323.0,-12.18,"escalator"],["EV-W",293.3,17.43,"elevator"],["EV-E",306.7,17.43,"elevator"],["MAIN-2",290.99,27.82,"main"],["MAIN-9",309.01,27.82,"main"]],"plates":[],"limits":[264,-60,336,30],"boundary":[[299.99,-60],[299.07,-59.99],[298.14,-59.98],[297.22,-59.97],[296.29,-59.93],[295.37,-59.9],[294.45,-59.85],[293.53,-59.8],[292.6,-59.75],[291.68,-59.67],[290.76,-59.6],[289.84,-59.51],[288.92,-59.42],[288,-59.33],[287.08,-59.21],[286.17,-59.1],[285.25,-58.96],[284.34,-58.83],[283.42,-58.7],[282.51,-58.56],[281.6,-58.4],[280.69,-58.23],[279.78,-58.08],[278.87,-57.89],[277.97,-57.7],[277.06,-57.54],[276.14,-57.47],[275.22,-57.36],[274.31,-57.21],[273.41,-56.99],[272.53,-56.7],[271.68,-56.34],[270.85,-55.94],[270.05,-55.48],[269.29,-54.96],[268.57,-54.38],[267.89,-53.75],[267.25,-53.09],[266.67,-52.37],[266.13,-51.62],[265.65,-50.83],[265.24,-50],[264.87,-49.16],[264.57,-48.28],[264.33,-47.39],[264.16,-46.48],[264.05,-45.56],[264,-44.64],[264,-43.72],[264,-42.79],[264,-41.87],[264,-40.94],[264,-40.02],[264,-39.1],[264,-38.17],[264,-37.25],[264,-36.32],[264,-35.4],[264,-34.48],[264,-33.55],[264,-32.63],[264,-31.7],[264,-30.78],[264,-29.85],[264,-28.93],[264,-28.01],[264,-27.08],[264,-26.16],[264,-25.23],[264,-24.31],[264,-23.38],[264,-22.46],[264,-21.54],[264,-20.61],[264,-19.69],[264,-18.76],[264,-17.84],[264,-16.91],[264,-15.99],[264,-15.07],[264,-14.14],[264,-13.22],[264,-12.29],[264,-11.37],[264,-10.45],[264,-9.52],[264,-8.6],[264,-7.67],[264,-6.75],[264,-5.82],[264.03,-4.9],[264.06,-3.98],[264.13,-3.06],[264.21,-2.14],[264.33,-1.22],[264.46,-0.3],[264.62,0.61],[264.8,1.51],[265.01,2.41],[265.23,3.31],[265.48,4.2],[265.76,5.08],[266.05,5.96],[266.37,6.83],[266.71,7.68],[267.07,8.53],[267.46,9.37],[267.86,10.21],[268.29,11.02],[268.74,11.83],[269.21,12.63],[269.69,13.42],[270.21,14.18],[270.72,14.95],[271.28,15.69],[271.84,16.42],[272.43,17.13],[273.03,17.84],[273.65,18.52],[274.29,19.19],[274.95,19.84],[275.61,20.48],[276.31,21.09],[277.01,21.69],[277.73,22.27],[278.46,22.83],[279.21,23.38],[279.97,23.9],[280.74,24.4],[281.53,24.88],[282.33,25.36],[283.14,25.79],[283.96,26.22],[284.79,26.62],[285.64,27],[286.49,27.36],[287.35,27.7],[288.22,28.01],[289.09,28.3],[289.98,28.56],[290.87,28.82],[291.77,29.04],[292.67,29.24],[293.58,29.41],[294.49,29.57],[295.4,29.69],[296.32,29.81],[297.24,29.89],[298.16,29.95],[299.09,29.98],[300.01,29.99],[300.93,29.98],[301.86,29.94],[302.78,29.89],[303.7,29.8],[304.62,29.7],[305.53,29.56],[306.45,29.42],[307.35,29.23],[308.25,29.03],[309.15,28.81],[310.04,28.57],[310.92,28.29],[311.8,28],[312.67,27.69],[313.53,27.36],[314.38,26.99],[315.23,26.62],[316.06,26.21],[316.88,25.78],[317.69,25.34],[318.49,24.88],[319.27,24.39],[320.05,23.9],[320.81,23.36],[321.56,22.82],[322.28,22.25],[323.01,21.67],[323.71,21.08],[324.4,20.46],[325.06,19.82],[325.72,19.16],[326.37,18.51],[326.98,17.82],[327.58,17.12],[328.16,16.4],[328.74,15.67],[329.28,14.93],[329.81,14.17],[330.32,13.4],[330.8,12.61],[331.27,11.82],[331.72,11],[332.15,10.19],[332.55,9.36],[332.94,8.52],[333.3,7.66],[333.63,6.81],[333.94,5.93],[334.25,5.06],[334.52,4.18],[334.78,3.29],[334.99,2.39],[335.2,1.49],[335.38,0.59],[335.53,-0.33],[335.68,-1.24],[335.78,-2.16],[335.87,-3.08],[335.93,-4],[335.96,-4.92],[335.99,-5.85],[336,-6.77],[336,-7.69],[336,-8.62],[336,-9.54],[336,-10.47],[336,-11.39],[336,-12.31],[336,-13.24],[336,-14.16],[336,-15.09],[336,-16.01],[336,-16.94],[336,-17.86],[336,-18.78],[336,-19.71],[336,-20.63],[336,-21.56],[336,-22.48],[336,-23.41],[336,-24.33],[336,-25.25],[336,-26.18],[336,-27.1],[336,-28.03],[336,-28.95],[336,-29.88],[336,-30.8],[336,-31.72],[336,-32.65],[336,-33.57],[336,-34.5],[336,-35.42],[335.99,-36.34],[335.99,-37.27],[335.99,-38.19],[335.99,-39.12],[335.99,-40.04],[335.99,-40.97],[335.99,-41.89],[335.99,-42.81],[335.99,-43.74],[335.99,-44.66],[335.94,-45.58],[335.83,-46.5],[335.67,-47.41],[335.42,-48.3],[335.11,-49.17],[334.76,-50.02],[334.34,-50.85],[333.86,-51.64],[333.31,-52.38],[332.73,-53.1],[332.1,-53.77],[331.42,-54.4],[330.69,-54.96],[329.93,-55.49],[329.13,-55.95],[328.3,-56.36],[327.45,-56.72],[326.57,-56.99],[325.67,-57.21],[324.76,-57.36],[323.84,-57.46],[322.92,-57.53],[322.01,-57.71],[321.11,-57.89],[320.2,-58.08],[319.29,-58.24],[318.38,-58.41],[317.47,-58.56],[316.56,-58.71],[315.65,-58.85],[314.73,-58.97],[313.81,-59.1],[312.9,-59.21],[311.98,-59.32],[311.06,-59.43],[310.14,-59.51],[309.22,-59.61],[308.3,-59.67],[307.38,-59.74],[306.46,-59.81],[305.53,-59.85],[304.61,-59.9],[303.69,-59.93],[302.76,-59.97],[301.84,-59.98],[300.91,-59.99]],"cinema":[[280.0,4.0],[280.0154,4.3926],[280.0617,4.7846],[280.1386,5.1754],[280.2462,5.5643],[280.3843,5.9509],[280.5526,6.3345],[280.7509,6.7144],[280.9789,7.0902],[281.2362,7.4612],[281.5224,7.8268],[281.8371,8.1866],[282.1799,8.5399],[282.5501,8.8862],[282.9472,9.225],[283.3706,9.5557],[283.8197,9.8779],[284.2937,10.1909],[284.7919,10.4945],[285.3135,10.788],[285.8579,11.0711],[286.424,11.3432],[287.011,11.6041],[287.6181,11.8532],[288.2443,12.0902],[288.8886,12.3147],[289.55,12.5264],[290.2276,12.725],[290.9202,12.9101],[291.6268,13.0814],[292.3463,13.2388],[293.0777,13.3819],[293.8197,13.5106],[294.5712,13.6246],[295.3311,13.7237],[296.0982,13.8079],[296.8713,13.8769],[297.6493,13.9307],[298.4308,13.9692],[299.2148,13.9923],[300.0,14.0],[300.7852,13.9923],[301.5692,13.9692],[302.3507,13.9307],[303.1287,13.8769],[303.9018,13.8079],[304.6689,13.7237],[305.4288,13.6246],[306.1803,13.5106],[306.9223,13.3819],[307.6537,13.2388],[308.3732,13.0814],[309.0798,12.9101],[309.7724,12.725],[310.45,12.5264],[311.1114,12.3147],[311.7557,12.0902],[312.3819,11.8532],[312.989,11.6041],[313.576,11.3432],[314.1421,11.0711],[314.6865,10.788],[315.2081,10.4945],[315.7063,10.1909],[316.1803,9.8779],[316.6294,9.5557],[317.0528,9.225],[317.4499,8.8862],[317.8201,8.5399],[318.1629,8.1866],[318.4776,7.8268],[318.7638,7.4612],[319.0211,7.0902],[319.2491,6.7144],[319.4474,6.3345],[319.6157,5.9509],[319.7538,5.5643],[319.8614,5.1754],[319.9383,4.7846],[319.9846,4.3926],[320.0,4.0],[320,-39.6],[280,-39.6]]}},{
 "units": "m, yaw radians towards +z, minutes",
 "minutesPerSecond": 0.8,
 "open": 630,
 "last": 1170,
 "close": 1200,
 "schedule": "continuous",
 "returnCapacity": 6,
 "times": {
  "order": [
   0.7,
   1,
   1.5
  ],
  "bell": [
   2,
   3,
   5
  ],
  "eat": [
   20,
   35,
   70
  ],
  "pay": [
   0.32,
   0.45,
   0.67
  ],
  "pickup": [
   0.38,
   0.5,
   0.72
  ],
  "bag": [
   0.35,
   0.52,
   0.7
  ],
  "giveBack": [
   0.49,
   0.8,
   1
  ],
  "consult": [
   5,
   10,
   15
  ],
  "help": [
   1,
   2,
   4
  ],
  "look": [
   1.7,
   3.5,
   6
  ],
  "chat": [
   2,
   4,
   7
  ],
  "view": [
   0.7,
   2,
   3.2
  ],
  "serve": [
   0.7,
   1.5,
   2.2
  ],
  "clean": [
   1,
   2,
   3
  ],
  "ride": [
   1.6,
   2.5,
   3.4
  ],
  "outside": [
   3,
   5,
   8
  ]
 },
 "floors": {
  "B1": {
   "counters": [
    {
     "id": "B1-14",
     "title": "무쇠솥 곰탕",
     "counter": [
      275.97,
      -3.62,
      2.74,
      0.7,
      -1.5708
     ],
     "sequence": [
      "order",
      "pay",
      "bell",
      "pickup",
      "eat",
      "giveBack"
     ],
     "wait": [
      [
       278.64001,
       -3.92,
       -1.5708,
       -1
      ],
      [
       280.32001,
       -3.92,
       -1.5708,
       -1
      ],
      [
       280.60001,
       -3.08,
       -1.5708,
       -1
      ],
      [
       281.418,
       -3.50998,
       -1.5708,
       -1
      ]
     ],
     "staff": [
      275.312,
      -3.2,
      1.57079,
      -1
     ],
     "queue": [
      [
       276.628,
       -3.2,
       -1.5708,
       -1
      ],
      [
       277.418,
       -3.19999,
       -1.5708,
       -1
      ],
      [
       278.208,
       -3.19999,
       -1.5708,
       -1
      ],
      [
       278.998,
       -3.19999,
       -1.5708,
       -1
      ],
      [
       279.788,
       -3.19999,
       -1.5708,
       -1
      ]
     ],
     "chef": [
      275.312,
      -4.04,
      1.57079,
      -1
     ],
     "pickup": [
      276.628,
      -4.04,
      -1.5708,
      -1
     ],
     "home": [
      277.79999,
      -2.52,
      -1.5708,
      -1
     ]
    },
    {
     "id": "B1-15",
     "title": "면가락 칼국수",
     "counter": [
      275.97,
      0.38,
      2.74,
      0.7,
      -1.5708
     ],
     "sequence": [
      "order",
      "pay",
      "bell",
      "pickup",
      "eat",
      "giveBack"
     ],
     "wait": [
      [
       279.20001,
       0,
       -1.5708,
       -1
      ],
      [
       280.04001,
       0,
       -1.5708,
       -1
      ],
      [
       280.88,
       0.56,
       -1.5708,
       -1
      ],
      [
       281.72,
       0.56,
       -1.5708,
       -1
      ]
     ],
     "staff": [
      275.312,
      0.8,
      1.57079,
      -1
     ],
     "queue": [
      [
       276.628,
       0.8,
       -1.5708,
       -1
      ],
      [
       277.418,
       0.80001,
       -1.5708,
       -1
      ],
      [
       278.208,
       0.80001,
       -1.5708,
       -1
      ],
      [
       278.998,
       0.80001,
       -1.5708,
       -1
      ],
      [
       279.788,
       0.80001,
       -1.5708,
       -1
      ]
     ],
     "chef": [
      275.312,
      -0.04,
      1.57079,
      -1
     ],
     "pickup": [
      276.628,
      -0.04,
      -1.5708,
      -1
     ],
     "home": [
      277.51999,
      1.68,
      -1.5708,
      -1
     ]
    },
    {
     "id": "B1-16",
     "title": "도롱 분식",
     "counter": [
      275.97,
      4.38,
      2.74,
      0.7,
      -1.5708
     ],
     "sequence": [
      "order",
      "pay",
      "bell",
      "pickup",
      "eat",
      "giveBack"
     ],
     "wait": [
      [
       279.20001,
       3.92,
       -1.5708,
       -1
      ],
      [
       280.32001,
       4.2,
       -1.5708,
       -1
      ],
      [
       280.60001,
       5.04,
       -1.5708,
       -1
      ],
      [
       281.44,
       3.64,
       -1.5708,
       -1
      ]
     ],
     "staff": [
      275.312,
      4.8,
      1.57079,
      -1
     ],
     "queue": [
      [
       276.628,
       4.8,
       -1.5708,
       -1
      ],
      [
       277.418,
       4.80001,
       -1.5708,
       -1
      ],
      [
       278.208,
       4.80001,
       -1.5708,
       -1
      ],
      [
       278.998,
       4.80001,
       -1.5708,
       -1
      ],
      [
       279.788,
       4.80001,
       -1.5708,
       -1
      ]
     ],
     "chef": [
      275.312,
      3.96,
      1.57079,
      -1
     ],
     "pickup": [
      276.628,
      3.96,
      -1.5708,
      -1
     ],
     "home": [
      277.51999,
      5.6,
      -1.5708,
      -1
     ]
    },
    {
     "id": "B1-17",
     "title": "유즈나미 라멘",
     "counter": [
      275.97,
      8.38,
      2.74,
      0.7,
      -1.5708
     ],
     "sequence": [
      "order",
      "pay",
      "bell",
      "pickup",
      "eat",
      "giveBack"
     ],
     "wait": [
      [
       279.20001,
       7.84,
       -1.5708,
       -1
      ],
      [
       280.32001,
       8.12,
       -1.5708,
       -1
      ],
      [
       280.60001,
       8.96,
       -1.5708,
       -1
      ],
      [
       281.418,
       8.49002,
       -1.5708,
       -1
      ]
     ],
     "staff": [
      275.312,
      8.8,
      1.57079,
      -1
     ],
     "queue": [
      [
       276.628,
       8.8,
       -1.5708,
       -1
      ],
      [
       277.418,
       8.80001,
       -1.5708,
       -1
      ],
      [
       278.208,
       8.80001,
       -1.5708,
       -1
      ],
      [
       278.998,
       8.80001,
       -1.5708,
       -1
      ],
      [
       279.788,
       8.80001,
       -1.5708,
       -1
      ]
     ],
     "chef": [
      275.312,
      7.96,
      1.57079,
      -1
     ],
     "pickup": [
      276.628,
      7.96,
      -1.5708,
      -1
     ],
     "home": [
      277.51999,
      9.52,
      -1.5708,
      -1
     ]
    },
    {
     "id": "B1-18",
     "title": "붉은등 반점",
     "counter": [
      275.97,
      12.48,
      2.56,
      0.7,
      -1.5708
     ],
     "sequence": [
      "order",
      "pay",
      "bell",
      "pickup",
      "eat",
      "giveBack"
     ],
     "wait": [
      [
       279.20001,
       12.04,
       -1.5708,
       -1
      ],
      [
       280.04001,
       12.04,
       -1.5708,
       -1
      ],
      [
       280.638,
       12.59002,
       -1.5708,
       -1
      ],
      [
       281.44,
       12.6,
       -1.5708,
       -1
      ]
     ],
     "staff": [
      275.312,
      12.9,
      1.57079,
      -1
     ],
     "queue": [
      [
       276.628,
       12.9,
       -1.5708,
       -1
      ],
      [
       277.418,
       12.90001,
       -1.5708,
       -1
      ],
      [
       278.208,
       12.90001,
       -1.5708,
       -1
      ],
      [
       278.998,
       12.90001,
       -1.5708,
       -1
      ],
      [
       279.788,
       12.90001,
       -1.5708,
       -1
      ]
     ],
     "chef": [
      275.312,
      12.06,
      1.57079,
      -1
     ],
     "pickup": [
      276.628,
      12.06,
      -1.5708,
      -1
     ],
     "home": [
      277.51999,
      13.72,
      -1.5708,
      -1
     ]
    },
    {
     "id": "B1-19",
     "title": "사테라 쌀국수",
     "counter": [
      278.1,
      18.67,
      1.4,
      0.7,
      3.14159
     ],
     "sequence": [
      "order",
      "pay",
      "bell",
      "pickup",
      "eat",
      "giveBack"
     ],
     "wait": [
      [
       276.95999,
       15.68,
       0,
       -1
      ],
      [
       278.64001,
       14.28,
       0,
       -1
      ],
      [
       276.95999,
       14.56,
       0,
       -1
      ],
      [
       277.79999,
       12.04,
       0,
       -1
      ]
     ],
     "staff": [
      277.94,
      19.328,
      3.14159,
      -1
     ],
     "queue": [
      [
       277.94,
       18.012,
       0,
       -1
      ],
      [
       277.94,
       17.222,
       0,
       -1
      ],
      [
       277.94,
       16.432,
       0,
       -1
      ],
      [
       277.94001,
       15.642,
       0,
       -1
      ],
      [
       277.94001,
       14.852,
       0,
       -1
      ]
     ],
     "chef": [
      277.38,
      19.328,
      3.14159,
      -1
     ],
     "pickup": [
      277.38,
      18.012,
      0,
      -1
     ],
     "home": [
      278.64001,
      16.8,
      0,
      -1
     ]
    },
    {
     "id": "B1-20",
     "title": "BUN & BRICK",
     "counter": [
      282.13,
      18.67,
      4.14,
      0.7,
      3.14159
     ],
     "sequence": [
      "order",
      "pay",
      "bell",
      "pickup",
      "eat",
      "giveBack"
     ],
     "wait": [
      [
       281.72,
       15.68,
       0,
       -1
      ],
      [
       281.72,
       14.84,
       0,
       -1
      ],
      [
       282.24001,
       14.002,
       0,
       -1
      ],
      [
       282.28,
       13.16,
       0,
       -1
      ]
     ],
     "staff": [
      282.55,
      19.328,
      3.14159,
      -1
     ],
     "queue": [
      [
       282.55,
       18.012,
       0,
       -1
      ],
      [
       282.55,
       17.222,
       0,
       -1
      ],
      [
       282.55001,
       16.432,
       0,
       -1
      ],
      [
       282.55001,
       15.642,
       0,
       -1
      ],
      [
       282.55001,
       14.852,
       0,
       -1
      ]
     ],
     "chef": [
      281.71,
      19.328,
      3.14159,
      -1
     ],
     "pickup": [
      281.71,
      18.012,
      0,
      -1
     ],
     "home": [
      283.39999,
      17.08,
      0,
      -1
     ]
    }
   ],
   "seats": [
    [
     283.7,
     -2.883,
     0,
     0
    ],
    [
     283.7,
     -1.517,
     3.14159,
     1
    ],
    [
     284.3,
     -2.883,
     0,
     2
    ],
    [
     284.3,
     -1.517,
     3.14159,
     3
    ],
    [
     284.9,
     -2.883,
     0,
     4
    ],
    [
     284.9,
     -1.517,
     3.14159,
     5
    ],
    [
     285.5,
     -2.883,
     0,
     6
    ],
    [
     285.5,
     -1.517,
     3.14159,
     7
    ],
    [
     287.3,
     -2.883,
     0,
     8
    ],
    [
     287.3,
     -1.517,
     3.14159,
     9
    ],
    [
     287.9,
     -2.883,
     0,
     10
    ],
    [
     287.9,
     -1.517,
     3.14159,
     11
    ],
    [
     288.5,
     -2.883,
     0,
     12
    ],
    [
     288.5,
     -1.517,
     3.14159,
     13
    ],
    [
     289.1,
     -2.883,
     0,
     14
    ],
    [
     289.1,
     -1.517,
     3.14159,
     15
    ],
    [
     290.9,
     -2.883,
     0,
     16
    ],
    [
     290.9,
     -1.517,
     3.14159,
     17
    ],
    [
     291.5,
     -2.883,
     0,
     18
    ],
    [
     291.5,
     -1.517,
     3.14159,
     19
    ],
    [
     292.1,
     -2.883,
     0,
     20
    ],
    [
     292.1,
     -1.517,
     3.14159,
     21
    ],
    [
     292.7,
     -2.883,
     0,
     22
    ],
    [
     292.7,
     -1.517,
     3.14159,
     23
    ],
    [
     294.5,
     -2.883,
     0,
     24
    ],
    [
     294.5,
     -1.517,
     3.14159,
     25
    ],
    [
     295.1,
     -2.883,
     0,
     26
    ],
    [
     295.1,
     -1.517,
     3.14159,
     27
    ],
    [
     295.7,
     -2.883,
     0,
     28
    ],
    [
     295.7,
     -1.517,
     3.14159,
     29
    ],
    [
     296.3,
     -2.883,
     0,
     30
    ],
    [
     296.3,
     -1.517,
     3.14159,
     31
    ],
    [
     303.7,
     -2.883,
     0,
     32
    ],
    [
     303.7,
     -1.517,
     3.14159,
     33
    ],
    [
     304.3,
     -2.883,
     0,
     34
    ],
    [
     304.3,
     -1.517,
     3.14159,
     35
    ],
    [
     304.9,
     -2.883,
     0,
     36
    ],
    [
     304.9,
     -1.517,
     3.14159,
     37
    ],
    [
     305.5,
     -2.883,
     0,
     38
    ],
    [
     305.5,
     -1.517,
     3.14159,
     39
    ],
    [
     307.3,
     -2.883,
     0,
     40
    ],
    [
     307.3,
     -1.517,
     3.14159,
     41
    ],
    [
     307.9,
     -2.883,
     0,
     42
    ],
    [
     307.9,
     -1.517,
     3.14159,
     43
    ],
    [
     308.5,
     -2.883,
     0,
     44
    ],
    [
     308.5,
     -1.517,
     3.14159,
     45
    ],
    [
     309.1,
     -2.883,
     0,
     46
    ],
    [
     309.1,
     -1.517,
     3.14159,
     47
    ],
    [
     310.9,
     -2.883,
     0,
     48
    ],
    [
     310.9,
     -1.517,
     3.14159,
     49
    ],
    [
     311.5,
     -2.883,
     0,
     50
    ],
    [
     311.5,
     -1.517,
     3.14159,
     51
    ],
    [
     312.1,
     -2.883,
     0,
     52
    ],
    [
     312.1,
     -1.517,
     3.14159,
     53
    ],
    [
     312.7,
     -2.883,
     0,
     54
    ],
    [
     312.7,
     -1.517,
     3.14159,
     55
    ],
    [
     314.5,
     -2.883,
     0,
     56
    ],
    [
     314.5,
     -1.517,
     3.14159,
     57
    ],
    [
     315.1,
     -2.883,
     0,
     58
    ],
    [
     315.1,
     -1.517,
     3.14159,
     59
    ],
    [
     315.7,
     -2.883,
     0,
     60
    ],
    [
     315.7,
     -1.517,
     3.14159,
     61
    ],
    [
     316.3,
     -2.883,
     0,
     62
    ],
    [
     316.3,
     -1.517,
     3.14159,
     63
    ],
    [
     283.7,
     0.017,
     0,
     64
    ],
    [
     283.7,
     1.383,
     3.14159,
     65
    ],
    [
     284.3,
     0.017,
     0,
     66
    ],
    [
     284.3,
     1.383,
     3.14159,
     67
    ],
    [
     284.9,
     0.017,
     0,
     68
    ],
    [
     284.9,
     1.383,
     3.14159,
     69
    ],
    [
     285.5,
     0.017,
     0,
     70
    ],
    [
     285.5,
     1.383,
     3.14159,
     71
    ],
    [
     287.3,
     0.017,
     0,
     72
    ],
    [
     287.3,
     1.383,
     3.14159,
     73
    ],
    [
     287.9,
     0.017,
     0,
     74
    ],
    [
     287.9,
     1.383,
     3.14159,
     75
    ],
    [
     288.5,
     0.017,
     0,
     76
    ],
    [
     288.5,
     1.383,
     3.14159,
     77
    ],
    [
     289.1,
     0.017,
     0,
     78
    ],
    [
     289.1,
     1.383,
     3.14159,
     79
    ],
    [
     290.9,
     0.017,
     0,
     80
    ],
    [
     290.9,
     1.383,
     3.14159,
     81
    ],
    [
     291.5,
     0.017,
     0,
     82
    ],
    [
     291.5,
     1.383,
     3.14159,
     83
    ],
    [
     292.1,
     0.017,
     0,
     84
    ],
    [
     292.1,
     1.383,
     3.14159,
     85
    ],
    [
     292.7,
     0.017,
     0,
     86
    ],
    [
     292.7,
     1.383,
     3.14159,
     87
    ],
    [
     294.5,
     0.017,
     0,
     88
    ],
    [
     294.5,
     1.383,
     3.14159,
     89
    ],
    [
     295.1,
     0.017,
     0,
     90
    ],
    [
     295.1,
     1.383,
     3.14159,
     91
    ],
    [
     295.7,
     0.017,
     0,
     92
    ],
    [
     295.7,
     1.383,
     3.14159,
     93
    ],
    [
     296.3,
     0.017,
     0,
     94
    ],
    [
     296.3,
     1.383,
     3.14159,
     95
    ],
    [
     303.7,
     0.017,
     0,
     96
    ],
    [
     303.7,
     1.383,
     3.14159,
     97
    ],
    [
     304.3,
     0.017,
     0,
     98
    ],
    [
     304.3,
     1.383,
     3.14159,
     99
    ],
    [
     304.9,
     0.017,
     0,
     100
    ],
    [
     304.9,
     1.383,
     3.14159,
     101
    ],
    [
     305.5,
     0.017,
     0,
     102
    ],
    [
     305.5,
     1.383,
     3.14159,
     103
    ],
    [
     307.3,
     0.017,
     0,
     104
    ],
    [
     307.3,
     1.383,
     3.14159,
     105
    ],
    [
     307.9,
     0.017,
     0,
     106
    ],
    [
     307.9,
     1.383,
     3.14159,
     107
    ],
    [
     308.5,
     0.017,
     0,
     108
    ],
    [
     308.5,
     1.383,
     3.14159,
     109
    ],
    [
     309.1,
     0.017,
     0,
     110
    ],
    [
     309.1,
     1.383,
     3.14159,
     111
    ],
    [
     310.9,
     0.017,
     0,
     112
    ],
    [
     310.9,
     1.383,
     3.14159,
     113
    ],
    [
     311.5,
     0.017,
     0,
     114
    ],
    [
     311.5,
     1.383,
     3.14159,
     115
    ],
    [
     312.1,
     0.017,
     0,
     116
    ],
    [
     312.1,
     1.383,
     3.14159,
     117
    ],
    [
     312.7,
     0.017,
     0,
     118
    ],
    [
     312.7,
     1.383,
     3.14159,
     119
    ],
    [
     314.5,
     0.017,
     0,
     120
    ],
    [
     314.5,
     1.383,
     3.14159,
     121
    ],
    [
     315.1,
     0.017,
     0,
     122
    ],
    [
     315.1,
     1.383,
     3.14159,
     123
    ],
    [
     315.7,
     0.017,
     0,
     124
    ],
    [
     315.7,
     1.383,
     3.14159,
     125
    ],
    [
     316.3,
     0.017,
     0,
     126
    ],
    [
     316.3,
     1.383,
     3.14159,
     127
    ],
    [
     283.7,
     2.917,
     0,
     128
    ],
    [
     283.7,
     4.283,
     3.14159,
     129
    ],
    [
     284.3,
     2.917,
     0,
     130
    ],
    [
     284.3,
     4.283,
     3.14159,
     131
    ],
    [
     284.9,
     2.917,
     0,
     132
    ],
    [
     284.9,
     4.283,
     3.14159,
     133
    ],
    [
     285.5,
     2.917,
     0,
     134
    ],
    [
     285.5,
     4.283,
     3.14159,
     135
    ],
    [
     287.3,
     2.917,
     0,
     136
    ],
    [
     287.3,
     4.283,
     3.14159,
     137
    ],
    [
     287.9,
     2.917,
     0,
     138
    ],
    [
     287.9,
     4.283,
     3.14159,
     139
    ],
    [
     288.5,
     2.917,
     0,
     140
    ],
    [
     288.5,
     4.283,
     3.14159,
     141
    ],
    [
     289.1,
     2.917,
     0,
     142
    ],
    [
     289.1,
     4.283,
     3.14159,
     143
    ],
    [
     290.9,
     2.917,
     0,
     144
    ],
    [
     290.9,
     4.283,
     3.14159,
     145
    ],
    [
     291.5,
     2.917,
     0,
     146
    ],
    [
     291.5,
     4.283,
     3.14159,
     147
    ],
    [
     292.1,
     2.917,
     0,
     148
    ],
    [
     292.1,
     4.283,
     3.14159,
     149
    ],
    [
     292.7,
     2.917,
     0,
     150
    ],
    [
     292.7,
     4.283,
     3.14159,
     151
    ],
    [
     294.5,
     2.917,
     0,
     152
    ],
    [
     294.5,
     4.283,
     3.14159,
     153
    ],
    [
     295.1,
     2.917,
     0,
     154
    ],
    [
     295.1,
     4.283,
     3.14159,
     155
    ],
    [
     295.7,
     2.917,
     0,
     156
    ],
    [
     295.7,
     4.283,
     3.14159,
     157
    ],
    [
     296.3,
     2.917,
     0,
     158
    ],
    [
     296.3,
     4.283,
     3.14159,
     159
    ],
    [
     303.7,
     2.917,
     0,
     160
    ],
    [
     303.7,
     4.283,
     3.14159,
     161
    ],
    [
     304.3,
     2.917,
     0,
     162
    ],
    [
     304.3,
     4.283,
     3.14159,
     163
    ],
    [
     304.9,
     2.917,
     0,
     164
    ],
    [
     304.9,
     4.283,
     3.14159,
     165
    ],
    [
     305.5,
     2.917,
     0,
     166
    ],
    [
     305.5,
     4.283,
     3.14159,
     167
    ],
    [
     307.3,
     2.917,
     0,
     168
    ],
    [
     307.3,
     4.283,
     3.14159,
     169
    ],
    [
     307.9,
     2.917,
     0,
     170
    ],
    [
     307.9,
     4.283,
     3.14159,
     171
    ],
    [
     308.5,
     2.917,
     0,
     172
    ],
    [
     308.5,
     4.283,
     3.14159,
     173
    ],
    [
     309.1,
     2.917,
     0,
     174
    ],
    [
     309.1,
     4.283,
     3.14159,
     175
    ],
    [
     310.9,
     2.917,
     0,
     176
    ],
    [
     310.9,
     4.283,
     3.14159,
     177
    ],
    [
     311.5,
     2.917,
     0,
     178
    ],
    [
     311.5,
     4.283,
     3.14159,
     179
    ],
    [
     312.1,
     2.917,
     0,
     180
    ],
    [
     312.1,
     4.283,
     3.14159,
     181
    ],
    [
     312.7,
     2.917,
     0,
     182
    ],
    [
     312.7,
     4.283,
     3.14159,
     183
    ],
    [
     314.5,
     2.917,
     0,
     184
    ],
    [
     314.5,
     4.283,
     3.14159,
     185
    ],
    [
     315.1,
     2.917,
     0,
     186
    ],
    [
     315.1,
     4.283,
     3.14159,
     187
    ],
    [
     315.7,
     2.917,
     0,
     188
    ],
    [
     315.7,
     4.283,
     3.14159,
     189
    ],
    [
     316.3,
     2.917,
     0,
     190
    ],
    [
     316.3,
     4.283,
     3.14159,
     191
    ],
    [
     307.3,
     5.817,
     0,
     192
    ],
    [
     307.3,
     7.183,
     3.14159,
     193
    ],
    [
     307.9,
     5.817,
     0,
     194
    ],
    [
     307.9,
     7.183,
     3.14159,
     195
    ],
    [
     308.5,
     5.817,
     0,
     196
    ],
    [
     308.5,
     7.183,
     3.14159,
     197
    ],
    [
     309.1,
     5.817,
     0,
     198
    ],
    [
     309.1,
     7.183,
     3.14159,
     199
    ],
    [
     307.3,
     8.717,
     0,
     200
    ],
    [
     307.3,
     10.083,
     3.14159,
     201
    ],
    [
     307.9,
     8.717,
     0,
     202
    ],
    [
     307.9,
     10.083,
     3.14159,
     203
    ],
    [
     308.5,
     8.717,
     0,
     204
    ],
    [
     308.5,
     10.083,
     3.14159,
     205
    ],
    [
     309.1,
     8.717,
     0,
     206
    ],
    [
     309.1,
     10.083,
     3.14159,
     207
    ],
    [
     283.7,
     12.317,
     0,
     208
    ],
    [
     283.7,
     13.683,
     3.14159,
     209
    ],
    [
     284.3,
     12.317,
     0,
     210
    ],
    [
     284.3,
     13.683,
     3.14159,
     211
    ],
    [
     284.9,
     12.317,
     0,
     212
    ],
    [
     284.9,
     13.683,
     3.14159,
     213
    ],
    [
     285.5,
     12.317,
     0,
     214
    ],
    [
     285.5,
     13.683,
     3.14159,
     215
    ],
    [
     307.3,
     12.317,
     0,
     216
    ],
    [
     307.3,
     13.683,
     3.14159,
     217
    ],
    [
     307.9,
     12.317,
     0,
     218
    ],
    [
     307.9,
     13.683,
     3.14159,
     219
    ],
    [
     308.5,
     12.317,
     0,
     220
    ],
    [
     308.5,
     13.683,
     3.14159,
     221
    ],
    [
     309.1,
     12.317,
     0,
     222
    ],
    [
     309.1,
     13.683,
     3.14159,
     223
    ],
    [
     310.9,
     12.317,
     0,
     224
    ],
    [
     310.9,
     13.683,
     3.14159,
     225
    ],
    [
     311.5,
     12.317,
     0,
     226
    ],
    [
     311.5,
     13.683,
     3.14159,
     227
    ],
    [
     312.1,
     12.317,
     0,
     228
    ],
    [
     312.1,
     13.683,
     3.14159,
     229
    ],
    [
     312.7,
     12.317,
     0,
     230
    ],
    [
     312.7,
     13.683,
     3.14159,
     231
    ],
    [
     314.5,
     12.317,
     0,
     232
    ],
    [
     314.5,
     13.683,
     3.14159,
     233
    ],
    [
     315.1,
     12.317,
     0,
     234
    ],
    [
     315.1,
     13.683,
     3.14159,
     235
    ],
    [
     315.7,
     12.317,
     0,
     236
    ],
    [
     315.7,
     13.683,
     3.14159,
     237
    ],
    [
     316.3,
     12.317,
     0,
     238
    ],
    [
     316.3,
     13.683,
     3.14159,
     239
    ],
    [
     305.06,
     22.28,
     0,
     240
    ],
    [
     307.24,
     22.28,
     0,
     242
    ],
    [
     305.06,
     25.12,
     0,
     244
    ],
    [
     307.24,
     25.12,
     0,
     246
    ],
    [
     299.1,
     -2.883,
     0,
     248
    ],
    [
     299.1,
     -1.517,
     3.14159,
     249
    ],
    [
     299.7,
     -2.883,
     0,
     250
    ],
    [
     299.7,
     -1.517,
     3.14159,
     251
    ],
    [
     300.3,
     -2.883,
     0,
     252
    ],
    [
     300.3,
     -1.517,
     3.14159,
     253
    ],
    [
     300.9,
     -2.883,
     0,
     254
    ],
    [
     300.9,
     -1.517,
     3.14159,
     255
    ],
    [
     299.1,
     0.017,
     0,
     256
    ],
    [
     299.1,
     1.383,
     3.14159,
     257
    ],
    [
     299.7,
     0.017,
     0,
     258
    ],
    [
     299.7,
     1.383,
     3.14159,
     259
    ],
    [
     300.3,
     0.017,
     0,
     260
    ],
    [
     300.3,
     1.383,
     3.14159,
     261
    ],
    [
     300.9,
     0.017,
     0,
     262
    ],
    [
     300.9,
     1.383,
     3.14159,
     263
    ],
    [
     299.1,
     2.917,
     0,
     264
    ],
    [
     299.1,
     4.283,
     3.14159,
     265
    ],
    [
     299.7,
     2.917,
     0,
     266
    ],
    [
     299.7,
     4.283,
     3.14159,
     267
    ],
    [
     300.3,
     2.917,
     0,
     268
    ],
    [
     300.3,
     4.283,
     3.14159,
     269
    ],
    [
     300.9,
     2.917,
     0,
     270
    ],
    [
     300.9,
     4.283,
     3.14159,
     271
    ],
    [
     299.1,
     5.337,
     0,
     272
    ],
    [
     299.1,
     6.703,
     3.14159,
     273
    ],
    [
     299.7,
     5.337,
     0,
     274
    ],
    [
     299.7,
     6.703,
     3.14159,
     275
    ],
    [
     300.3,
     5.337,
     0,
     276
    ],
    [
     300.3,
     6.703,
     3.14159,
     277
    ],
    [
     300.9,
     5.337,
     0,
     278
    ],
    [
     300.9,
     6.703,
     3.14159,
     279
    ],
    [
     299.1,
     12.317,
     0,
     280
    ],
    [
     299.1,
     13.683,
     3.14159,
     281
    ],
    [
     299.7,
     12.317,
     0,
     282
    ],
    [
     299.7,
     13.683,
     3.14159,
     283
    ],
    [
     300.3,
     12.317,
     0,
     284
    ],
    [
     300.3,
     13.683,
     3.14159,
     285
    ],
    [
     300.9,
     12.317,
     0,
     286
    ],
    [
     300.9,
     13.683,
     3.14159,
     287
    ],
    [
     287.3,
     12.317,
     0,
     288
    ],
    [
     287.3,
     13.683,
     3.14159,
     289
    ],
    [
     287.9,
     12.317,
     0,
     290
    ],
    [
     287.9,
     13.683,
     3.14159,
     291
    ],
    [
     288.5,
     12.317,
     0,
     292
    ],
    [
     288.5,
     13.683,
     3.14159,
     293
    ],
    [
     289.1,
     12.317,
     0,
     294
    ],
    [
     289.1,
     13.683,
     3.14159,
     295
    ],
    [
     290.9,
     12.317,
     0,
     296
    ],
    [
     290.9,
     13.683,
     3.14159,
     297
    ],
    [
     291.5,
     12.317,
     0,
     298
    ],
    [
     291.5,
     13.683,
     3.14159,
     299
    ],
    [
     292.1,
     12.317,
     0,
     300
    ],
    [
     292.1,
     13.683,
     3.14159,
     301
    ],
    [
     292.7,
     12.317,
     0,
     302
    ],
    [
     292.7,
     13.683,
     3.14159,
     303
    ],
    [
     294.5,
     12.317,
     0,
     304
    ],
    [
     294.5,
     13.683,
     3.14159,
     305
    ],
    [
     295.1,
     12.317,
     0,
     306
    ],
    [
     295.1,
     13.683,
     3.14159,
     307
    ],
    [
     295.7,
     12.317,
     0,
     308
    ],
    [
     295.7,
     13.683,
     3.14159,
     309
    ],
    [
     296.3,
     12.317,
     0,
     310
    ],
    [
     296.3,
     13.683,
     3.14159,
     311
    ],
    [
     303.7,
     12.317,
     0,
     312
    ],
    [
     303.7,
     13.683,
     3.14159,
     313
    ],
    [
     304.3,
     12.317,
     0,
     314
    ],
    [
     304.3,
     13.683,
     3.14159,
     315
    ],
    [
     304.9,
     12.317,
     0,
     316
    ],
    [
     304.9,
     13.683,
     3.14159,
     317
    ],
    [
     305.5,
     12.317,
     0,
     318
    ],
    [
     305.5,
     13.683,
     3.14159,
     319
    ]
   ],
   "desks": [],
   "look": [],
   "pairs": [
    [
     [
      285.35999,
      15.12,
      1.44351,
      -1
     ],
     [
      286.41141,
      15.25456,
      -1.69808,
      -1
     ]
    ],
    [
     [
      312.23999,
      -4.48,
      1.1288,
      -1
     ],
     [
      313.19812,
      -4.02659,
      -2.0128,
      -1
     ]
    ],
    [
     [
      325.67999,
      -10.92,
      0.69328,
      -1
     ],
     [
      326.3574,
      -10.10469,
      -2.44832,
      -1
     ]
    ],
    [
     [
      276.67999,
      -7.56,
      -2.00271,
      -1
     ],
     [
      275.71733,
      -8.00372,
      1.13889,
      -1
     ]
    ],
    [
     [
      328.20001,
      14.56,
      -3.13783,
      -1
     ],
     [
      328.19603,
      13.50001,
      0.00376,
      -1
     ]
    ],
    [
     [
      278.64001,
      -6.44,
      0.43856,
      -1
     ],
     [
      279.09013,
      -5.48031,
      -2.70304,
      -1
     ]
    ],
    [
     [
      320.35999,
      5.88,
      1.15645,
      -1
     ],
     [
      321.33029,
      6.30675,
      -1.98515,
      -1
     ]
    ],
    [
     [
      318.39999,
      8.12,
      3.08694,
      -1
     ],
     [
      318.45789,
      7.06158,
      -0.05465,
      -1
     ]
    ],
    [
     [
      317.28,
      5.04,
      -2.90047,
      -1
     ],
     [
      317.02688,
      4.01066,
      0.24112,
      -1
     ]
    ],
    [
     [
      319.51999,
      13.16,
      2.04444,
      -1
     ],
     [
      320.46329,
      12.6765,
      -1.09715,
      -1
     ]
    ],
    [
     [
      304.67999,
      -4.76,
      0.94503,
      -1
     ],
     [
      305.53914,
      -4.13914,
      -2.19656,
      -1
     ]
    ],
    [
     [
      291.79999,
      -13.44,
      2.34468,
      -1
     ],
     [
      292.5581,
      -14.18086,
      -0.79691,
      -1
     ]
    ],
    [
     [
      297.95999,
      17.08,
      0.07896,
      -1
     ],
     [
      298.0436,
      18.1367,
      -3.06263,
      -1
     ]
    ],
    [
     [
      301.32001,
      16.24,
      0.9239,
      -1
     ],
     [
      302.16584,
      16.87888,
      -2.21769,
      -1
     ]
    ]
   ],
   "walk": [
    [
     308.32001,
     -14.56,
     -2.96302,
     -1
    ],
    [
     279.76001,
     -9.8,
     0.9182,
     -1
    ],
    [
     285.07999,
     -11.2,
     0.56516,
     -1
    ],
    [
     297.67999,
     12.32,
     2.43447,
     -1
    ],
    [
     280.60001,
     17.08,
     -2.9598,
     -1
    ],
    [
     297.12,
     -5.6,
     -1.90959,
     -1
    ],
    [
     282,
     -1.68,
     -1.14146,
     -1
    ],
    [
     285.64001,
     16.8,
     0.81861,
     -1
    ],
    [
     310.84,
     10.36,
     0.67955,
     -1
    ],
    [
     309.72,
     -3.64,
     -0.92044,
     -1
    ],
    [
     285.64001,
     11.48,
     0.16339,
     -1
    ],
    [
     317.28,
     2.52,
     0.19143,
     -1
    ],
    [
     299.64001,
     -4.48,
     -2.65678,
     -1
    ],
    [
     296.28,
     -12.04,
     2.46444,
     -1
    ],
    [
     303.84,
     17.64,
     -0.68905,
     -1
    ],
    [
     298.79999,
     15.12,
     -2.3585,
     -1
    ],
    [
     304.67999,
     10.36,
     -0.92495,
     -1
    ],
    [
     310.84,
     -14.28,
     -2.03634,
     -1
    ],
    [
     320.64001,
     -3.64,
     0.94549,
     -1
    ],
    [
     331.84,
     -3.08,
     2.21015,
     -1
    ],
    [
     281.72,
     7,
     -1.45534,
     -1
    ],
    [
     324.84,
     4.2,
     0.19907,
     -1
    ],
    [
     301.04001,
     14.56,
     1.7639,
     -1
    ],
    [
     314.20001,
     11.48,
     -1.91222,
     -1
    ],
    [
     313.07999,
     7,
     0.84025,
     -1
    ],
    [
     299.64001,
     -14.56,
     -3.09788,
     -1
    ],
    [
     293.48001,
     -2.24,
     0.79868,
     -1
    ],
    [
     293.76001,
     28,
     2.63832,
     -1
    ],
    [
     290.67999,
     11.2,
     2.57889,
     -1
    ],
    [
     321.76001,
     11.2,
     1.87038,
     -1
    ],
    [
     284.51999,
     -13.16,
     -1.45522,
     -1
    ],
    [
     320.64001,
     -12.04,
     0.3707,
     -1
    ],
    [
     320.35999,
     17.92,
     0.79313,
     -1
    ],
    [
     284.51999,
     10.36,
     -0.53344,
     -1
    ],
    [
     292.92001,
     -4.48,
     -0.31041,
     -1
    ],
    [
     286.20001,
     -1.4,
     -0.32106,
     -1
    ],
    [
     312.23999,
     10.36,
     -0.38259,
     -1
    ],
    [
     323.16,
     14,
     -1.92555,
     -1
    ],
    [
     319.79999,
     -8.12,
     2.70358,
     -1
    ],
    [
     315.04001,
     6.72,
     0.47968,
     -1
    ],
    [
     287.32001,
     6.72,
     2.21794,
     -1
    ],
    [
     283.95999,
     2.24,
     0.60936,
     -1
    ],
    [
     301.60001,
     -7.84,
     1.42389,
     -1
    ],
    [
     327.35999,
     8.12,
     0.3805,
     -1
    ],
    [
     289,
     -13.44,
     -0.60303,
     -1
    ],
    [
     332.67999,
     1.96,
     2.03099,
     -1
    ],
    [
     313.92001,
     17.08,
     0.71376,
     -1
    ],
    [
     284.23999,
     -5.04,
     1.67027,
     -1
    ],
    [
     324.56,
     5.6,
     0.59596,
     -1
    ],
    [
     296.84,
     18.48,
     -1.4459,
     -1
    ],
    [
     312.23999,
     8.96,
     2.53309,
     -1
    ],
    [
     329.32001,
     8.68,
     1.90887,
     -1
    ],
    [
     293.76001,
     2.8,
     0.35818,
     -1
    ],
    [
     311.95999,
     5.88,
     -1.39702,
     -1
    ],
    [
     292.92001,
     -12.04,
     2.1167,
     -1
    ],
    [
     296,
     6.16,
     1.07662,
     -1
    ],
    [
     326.23999,
     -13.16,
     -2.53354,
     -1
    ],
    [
     328.48001,
     -6.72,
     2.85902,
     -1
    ],
    [
     279.76001,
     -12.6,
     1.1026,
     -1
    ],
    [
     313.64001,
     -13.16,
     2.10976,
     -1
    ],
    [
     327.64001,
     -9.24,
     0.32727,
     -1
    ],
    [
     310.84,
     7.84,
     1.99154,
     -1
    ],
    [
     326.79999,
     -11.76,
     0.72147,
     -1
    ],
    [
     302.72,
     6.72,
     2.92794,
     -1
    ],
    [
     289.28,
     -15.4,
     -1.14883,
     -1
    ],
    [
     334.35999,
     -5.04,
     2.41141,
     -1
    ],
    [
     305.23999,
     24.36,
     0.18258,
     -1
    ],
    [
     277.23999,
     -8.68,
     -2.67103,
     -1
    ],
    [
     290.12,
     0.56,
     0.64829,
     -1
    ],
    [
     297.12,
     25.76,
     1.63313,
     -1
    ],
    [
     322.88,
     12.32,
     -1.12629,
     -1
    ],
    [
     300.20001,
     -15.68,
     2.85703,
     -1
    ],
    [
     302.44,
     2.24,
     0.95353,
     -1
    ],
    [
     304.12,
     22.12,
     -1.84375,
     -1
    ],
    [
     310,
     7,
     1.09866,
     -1
    ],
    [
     303.28,
     -12.04,
     -1.63959,
     -1
    ],
    [
     310.84,
     -15.68,
     -2.1065,
     -1
    ],
    [
     287.32001,
     10.64,
     1.39741,
     -1
    ],
    [
     304.12,
     14.84,
     2.91721,
     -1
    ],
    [
     320.64001,
     8.12,
     2.73891,
     -1
    ],
    [
     282.56,
     -0.28,
     -0.30917,
     -1
    ],
    [
     315.88,
     -4.76,
     2.70879,
     -1
    ],
    [
     314.76001,
     2.24,
     1.97876,
     -1
    ],
    [
     305.79999,
     -12.88,
     -0.66654,
     -1
    ],
    [
     321.76001,
     9.8,
     -1.90016,
     -1
    ],
    [
     297.39999,
     -3.92,
     -2.84486,
     -1
    ],
    [
     311.95999,
     15.12,
     0.1791,
     -1
    ],
    [
     277.23999,
     -5.32,
     -2.72564,
     -1
    ],
    [
     299.64001,
     -7.84,
     0.24056,
     -1
    ],
    [
     317.84,
     0.28,
     2.89486,
     -1
    ],
    [
     315.32001,
     8.96,
     1.68295,
     -1
    ],
    [
     322.60001,
     -3.08,
     -3.1414,
     -1
    ],
    [
     298.51999,
     -5.32,
     1.92398,
     -1
    ],
    [
     286.48001,
     8.68,
     -1.20365,
     -1
    ]
   ],
   "portals": [
    {
     "id": "ESC-W",
     "type": "escalator",
     "out": [
      276.57,
      -12.18,
      3.14159,
      -1
     ],
     "into": [
      277.43,
      -12.18,
      0,
      -1
     ]
    },
    {
     "id": "ESC-E",
     "type": "escalator",
     "out": [
      322.57,
      -12.18,
      3.14159,
      -1
     ],
     "into": [
      323.43,
      -12.18,
      0,
      -1
     ]
    },
    {
     "id": "EV-W",
     "type": "elevator",
     "out": [
      292.87,
      17.43,
      3.14159,
      -1
     ],
     "into": [
      293.73,
      17.43,
      0,
      -1
     ]
    },
    {
     "id": "EV-E",
     "type": "elevator",
     "out": [
      306.27,
      17.43,
      3.14159,
      -1
     ],
     "into": [
      307.13,
      17.43,
      0,
      -1
     ]
    }
   ],
   "returns": [
    [
     281.535,
     -10.95,
     0,
     -1
    ],
    [
     281.535,
     -9.45,
     3.14159,
     -1
    ],
    [
     282.865,
     -10.95,
     0,
     -1
    ],
    [
     282.865,
     -9.45,
     3.14159,
     -1
    ],
    [
     317.135,
     -10.95,
     0,
     -1
    ],
    [
     317.135,
     -9.45,
     3.14159,
     -1
    ],
    [
     318.465,
     -10.95,
     0,
     -1
    ],
    [
     318.465,
     -9.45,
     3.14159,
     -1
    ]
   ],
   "extras": [],
   "chairs": []
  },
  "1F": {
   "counters": [
    {
     "id": "B3",
     "title": "VALDREN",
     "counter": [
      276.12,
      -38.92,
      1.42,
      0.6,
      0
     ],
     "sequence": [
      "pay",
      "bag"
     ],
     "wait": [],
     "staff": [
      276.12,
      -39.528,
      0,
      -1
     ],
     "queue": [
      [
       276.12,
       -38.312,
       3.14159,
       -1
      ],
      [
       276.12,
       -37.522,
       3.14159,
       -1
      ],
      [
       276.12,
       -36.732,
       3.14159,
       -1
      ],
      [
       276.12,
       -35.942,
       3.14159,
       -1
      ],
      [
       276.12,
       -35.152,
       3.14159,
       -1
      ]
     ]
    },
    {
     "id": "B4",
     "title": "ORLAVIN",
     "counter": [
      323.72,
      -38.92,
      1.42,
      0.6,
      0
     ],
     "sequence": [
      "pay",
      "bag"
     ],
     "wait": [],
     "staff": [
      323.72,
      -39.528,
      0,
      -1
     ],
     "queue": [
      [
       323.72,
       -38.312,
       3.14159,
       -1
      ],
      [
       323.72,
       -37.522,
       3.14159,
       -1
      ],
      [
       323.72,
       -36.732,
       3.14159,
       -1
      ],
      [
       323.72,
       -35.942,
       3.14159,
       -1
      ],
      [
       323.72,
       -35.152,
       3.14159,
       -1
      ]
     ]
    },
    {
     "id": "B5",
     "title": "paleyne",
     "counter": [
      269.82,
      -16.075,
      1.29,
      0.7,
      1.5708
     ],
     "sequence": [
      "pay",
      "bag"
     ],
     "wait": [],
     "staff": [
      269.162,
      -16.075,
      1.5708,
      -1
     ],
     "queue": [
      [
       270.478,
       -16.075,
       -1.5708,
       -1
      ],
      [
       271.268,
       -16.075,
       -1.5708,
       -1
      ],
      [
       272.058,
       -16.075,
       -1.5708,
       -1
      ],
      [
       272.848,
       -16.075,
       -1.5708,
       -1
      ],
      [
       273.638,
       -16.075,
       -1.5708,
       -1
      ]
     ]
    },
    {
     "id": "B6",
     "title": "HALVIQUE",
     "counter": [
      330.18,
      -16.075,
      1.29,
      0.7,
      -1.5708
     ],
     "sequence": [
      "pay",
      "bag"
     ],
     "wait": [],
     "staff": [
      330.838,
      -16.075,
      -1.5708,
      -1
     ],
     "queue": [
      [
       329.522,
       -16.075,
       1.5708,
       -1
      ],
      [
       328.732,
       -16.075,
       1.5708,
       -1
      ],
      [
       327.942,
       -16.075,
       1.5708,
       -1
      ],
      [
       327.152,
       -16.075,
       1.5708,
       -1
      ],
      [
       326.362,
       -16.075,
       1.5708,
       -1
      ]
     ]
    },
    {
     "id": "B7",
     "title": "ONYVÈRE",
     "counter": [
      274.65,
      2.555,
      1.29,
      0.7,
      1.5708
     ],
     "sequence": [
      "pay",
      "bag"
     ],
     "wait": [],
     "staff": [
      273.992,
      2.555,
      1.5708,
      -1
     ],
     "queue": [
      [
       275.308,
       2.555,
       -1.5708,
       -1
      ],
      [
       276.098,
       2.555,
       -1.5708,
       -1
      ],
      [
       276.888,
       2.555,
       -1.5708,
       -1
      ],
      [
       277.678,
       2.555,
       -1.5708,
       -1
      ],
      [
       278.468,
       2.555,
       -1.5708,
       -1
      ]
     ]
    },
    {
     "id": "B8",
     "title": "FERNOLÉ",
     "counter": [
      325.35,
      2.555,
      1.29,
      0.7,
      -1.5708
     ],
     "sequence": [
      "pay",
      "bag"
     ],
     "wait": [],
     "staff": [
      326.008,
      2.555,
      -1.5708,
      -1
     ],
     "queue": [
      [
       324.692,
       2.555,
       1.5708,
       -1
      ],
      [
       323.902,
       2.555,
       1.5708,
       -1
      ],
      [
       323.112,
       2.555,
       1.5708,
       -1
      ],
      [
       322.322,
       2.555,
       1.5708,
       -1
      ],
      [
       321.532,
       2.555,
       1.5708,
       -1
      ]
     ]
    },
    {
     "id": "B9",
     "title": "QUIVELLE",
     "counter": [
      278.93,
      13.75,
      0.79,
      0.7,
      3.14159
     ],
     "sequence": [
      "pay",
      "bag"
     ],
     "wait": [],
     "staff": [
      278.93,
      14.408,
      3.14159,
      -1
     ],
     "queue": [
      [
       278.93,
       13.092,
       0,
       -1
      ],
      [
       278.93,
       12.302,
       0,
       -1
      ],
      [
       278.93,
       11.512,
       0,
       -1
      ],
      [
       278.93,
       10.722,
       0,
       -1
      ],
      [
       278.93,
       9.932,
       0,
       -1
      ]
     ]
    },
    {
     "id": "B10",
     "title": "TALVÉO",
     "counter": [
      321.07,
      13.75,
      0.79,
      0.7,
      -3.14159
     ],
     "sequence": [
      "pay",
      "bag"
     ],
     "wait": [],
     "staff": [
      321.07,
      14.408,
      -3.14159,
      -1
     ],
     "queue": [
      [
       321.07,
       13.092,
       0,
       -1
      ],
      [
       321.07,
       12.302,
       0,
       -1
      ],
      [
       321.07,
       11.512,
       0,
       -1
      ],
      [
       321.07,
       10.722,
       0,
       -1
      ],
      [
       321.07,
       9.932,
       0,
       -1
      ]
     ]
    },
    {
     "id": "B12",
     "title": "정문 팝업",
     "counter": [
      318.83805,
      14.41319,
      1.29,
      0.7,
      -2.44346
     ],
     "sequence": [
      "pay",
      "bag"
     ],
     "wait": [],
     "staff": [
      319.26101,
      14.91725,
      -2.44346,
      -1
     ],
     "queue": [
      [
       318.4151,
       13.90913,
       0.69813,
       -1
      ],
      [
       317.9073,
       13.30396,
       0.69813,
       -1
      ],
      [
       317.3995,
       12.69878,
       0.69813,
       -1
      ],
      [
       316.89169,
       12.09361,
       0.69813,
       -1
      ],
      [
       316.38389,
       11.48843,
       0.69813,
       -1
      ]
     ]
    },
    {
     "id": "B15",
     "title": "팝업존 서",
     "counter": [
      290.14,
      -42.08,
      1.29,
      0.7,
      3.14159
     ],
     "sequence": [
      "pay",
      "bag"
     ],
     "wait": [],
     "staff": [
      290.14,
      -41.422,
      3.14159,
      -1
     ],
     "queue": [
      [
       290.14,
       -42.738,
       0,
       -1
      ],
      [
       290.14,
       -43.528,
       0,
       -1
      ],
      [
       290.14,
       -44.318,
       0,
       -1
      ],
      [
       290.14,
       -45.108,
       0,
       -1
      ],
      [
       290.14,
       -45.898,
       0,
       -1
      ]
     ]
    },
    {
     "id": "B16",
     "title": "팝업존 동",
     "counter": [
      309.86,
      -42.08,
      1.29,
      0.7,
      -3.14159
     ],
     "sequence": [
      "pay",
      "bag"
     ],
     "wait": [],
     "staff": [
      309.86,
      -41.422,
      -3.14159,
      -1
     ],
     "queue": [
      [
       309.86,
       -42.738,
       0,
       -1
      ],
      [
       309.86,
       -43.528,
       0,
       -1
      ],
      [
       309.86,
       -44.318,
       0,
       -1
      ],
      [
       309.86,
       -45.108,
       0,
       -1
      ],
      [
       309.86,
       -45.898,
       0,
       -1
      ]
     ]
    },
    {
     "id": "INFO",
     "title": "안내 데스크",
     "counter": [
      300,
      16.26,
      4.2,
      0.85,
      0
     ],
     "sequence": [
      "help"
     ],
     "wait": [],
     "staff": [
      300,
      15.527,
      0,
      -1
     ],
     "queue": [
      [
       300,
       16.993,
       3.14159,
       -1
      ],
      [
       300,
       17.783,
       3.14159,
       -1
      ],
      [
       300,
       18.573,
       3.14159,
       -1
      ],
      [
       300,
       19.363,
       3.14159,
       -1
      ],
      [
       300,
       20.153,
       3.14159,
       -1
      ]
     ]
    },
    {
     "id": "B13",
     "title": "전시 라운지",
     "counter": [
      300,
      -47,
      1.42,
      0.6,
      0
     ],
     "sequence": [
      "pay",
      "bag"
     ],
     "wait": [],
     "staff": [
      300,
      -47.608,
      0,
      -1
     ],
     "queue": [
      [
       300,
       -46.392,
       3.14159,
       -1
      ],
      [
       300,
       -45.602,
       3.14159,
       -1
      ],
      [
       300,
       -44.812,
       3.14159,
       -1
      ],
      [
       300,
       -44.022,
       3.14159,
       -1
      ],
      [
       300,
       -43.232,
       3.14159,
       -1
      ]
     ]
    }
   ],
   "seats": [],
   "desks": [
    {
     "id": "B5",
     "seat": [
      270.85999,
      -17.92,
      -1.5708,
      0
     ],
     "staff": [
      269.62999,
      -17.92,
      1.5708,
      -1
     ],
     "sequence": [
      "consult"
     ]
    },
    {
     "id": "B7",
     "seat": [
      276.0515,
      9.01369,
      -2.52898,
      1
     ],
     "staff": [
      275.4236,
      8.12027,
      0.61261,
      -1
     ],
     "sequence": [
      "consult"
     ]
    },
    {
     "id": "B8",
     "seat": [
      325.82,
      -4.85,
      3.14159,
      2
     ],
     "staff": [
      325.82,
      -6.15,
      0,
      -1
     ],
     "sequence": [
      "consult"
     ]
    },
    {
     "id": "B9",
     "seat": [
      277.85999,
      13.72,
      -1.5708,
      3
     ],
     "staff": [
      276.62999,
      13.72,
      1.5708,
      -1
     ],
     "sequence": [
      "consult"
     ]
    },
    {
     "id": "B10",
     "seat": [
      321.98001,
      13.72,
      1.5708,
      4
     ],
     "staff": [
      323.21001,
      13.72,
      -1.5708,
      -1
     ],
     "sequence": [
      "consult"
     ]
    }
   ],
   "look": [
    [
     269.088,
     -32.33,
     -1.57079,
     -1
    ],
    [
     269.088,
     -33.53,
     -1.57079,
     -1
    ],
    [
     269.088,
     -34.73,
     -1.57079,
     -1
    ],
    [
     269.088,
     -35.93,
     -1.57079,
     -1
    ],
    [
     269.088,
     -37.13,
     -1.57079,
     -1
    ],
    [
     269.088,
     -38.33,
     -1.57079,
     -1
    ],
    [
     269.565,
     -43.5,
     3.14159,
     -1
    ],
    [
     270.5,
     -32.08,
     0,
     -1
    ],
    [
     270.72,
     -43.44,
     3.14159,
     -1
    ],
    [
     272.355,
     -33.55,
     -1.57079,
     -1
    ],
    [
     272.355,
     -35.519,
     -1.57079,
     -1
    ],
    [
     272.355,
     -37.488,
     -1.57079,
     -1
    ],
    [
     272.355,
     -39.457,
     -1.57079,
     -1
    ],
    [
     272.355,
     -41.426,
     -1.57079,
     -1
    ],
    [
     274.22,
     -34.0426,
     3.14159,
     -1
    ],
    [
     273.455,
     -36.9729,
     1.57079,
     -1
    ],
    [
     273.455,
     -38.6271,
     1.57079,
     -1
    ],
    [
     273.455,
     -40.2814,
     1.57079,
     -1
    ],
    [
     330.912,
     -32.33,
     1.57079,
     -1
    ],
    [
     330.912,
     -33.53,
     1.57079,
     -1
    ],
    [
     330.912,
     -34.73,
     1.57079,
     -1
    ],
    [
     330.912,
     -35.93,
     1.57079,
     -1
    ],
    [
     330.912,
     -37.13,
     1.57079,
     -1
    ],
    [
     330.912,
     -38.33,
     1.57079,
     -1
    ],
    [
     330.435,
     -43.5,
     3.14159,
     -1
    ],
    [
     329.5,
     -32.08,
     0,
     -1
    ],
    [
     329.28,
     -43.44,
     3.14159,
     -1
    ],
    [
     327.645,
     -33.55,
     1.57079,
     -1
    ],
    [
     327.645,
     -35.519,
     1.57079,
     -1
    ],
    [
     327.645,
     -37.488,
     1.57079,
     -1
    ],
    [
     327.645,
     -39.457,
     1.57079,
     -1
    ],
    [
     327.645,
     -41.426,
     1.57079,
     -1
    ],
    [
     325.78,
     -34.0426,
     -3.14159,
     -1
    ],
    [
     326.545,
     -36.9729,
     -1.57079,
     -1
    ],
    [
     326.545,
     -38.6271,
     -1.57079,
     -1
    ],
    [
     326.545,
     -40.2814,
     -1.57079,
     -1
    ],
    [
     270.276,
     -22.56,
     3.14159,
     -1
    ],
    [
     265.805,
     -26.96,
     3.14159,
     -1
    ],
    [
     266.989,
     -26.96,
     3.14159,
     -1
    ],
    [
     266.97,
     -25.07,
     1.57079,
     -1
    ],
    [
     267.64,
     -23.2715,
     3.14159,
     -1
    ],
    [
     267.6385,
     -18.04,
     0,
     -1
    ],
    [
     266.1745,
     -17.37,
     1.57079,
     -1
    ],
    [
     269.853,
     -20.718,
     0,
     -1
    ],
    [
     268.663,
     -20.718,
     0,
     -1
    ],
    [
     267.473,
     -20.718,
     0,
     -1
    ],
    [
     266.4295,
     -19.295,
     1.5708,
     -1
    ],
    [
     270.8965,
     -19.295,
     -1.5708,
     -1
    ],
    [
     329.724,
     -22.56,
     3.14159,
     -1
    ],
    [
     334.195,
     -26.96,
     3.14159,
     -1
    ],
    [
     333.011,
     -26.96,
     3.14159,
     -1
    ],
    [
     333.03,
     -25.07,
     -1.57079,
     -1
    ],
    [
     332.36,
     -23.2715,
     -3.14159,
     -1
    ],
    [
     332.3615,
     -18.04,
     0,
     -1
    ],
    [
     333.8255,
     -17.37,
     -1.57079,
     -1
    ],
    [
     330.147,
     -20.718,
     0,
     -1
    ],
    [
     331.337,
     -20.718,
     0,
     -1
    ],
    [
     332.527,
     -20.718,
     0,
     -1
    ],
    [
     333.5705,
     -19.295,
     -1.5708,
     -1
    ],
    [
     330.147,
     -18.522,
     3.14159,
     -1
    ],
    [
     266.756,
     -4.9505,
     3.14159,
     -1
    ],
    [
     268.368,
     -4.9505,
     3.14159,
     -1
    ],
    [
     269.98,
     -4.9505,
     3.14159,
     -1
    ],
    [
     271.6365,
     -5.623,
     -1.5708,
     -1
    ],
    [
     265.0995,
     -5.623,
     1.5708,
     -1
    ],
    [
     265.68113,
     0.9933,
     -1.36135,
     -1
    ],
    [
     266.08797,
     2.77094,
     -1.32645,
     -1
    ],
    [
     266.57532,
     4.52682,
     -1.25663,
     -1
    ],
    [
     267.17883,
     6.26437,
     -1.20427,
     -1
    ],
    [
     275.98,
     -4.935,
     3.14159,
     -1
    ],
    [
     275.08,
     -6.285,
     0,
     -1
    ],
    [
     277.20331,
     7.52456,
     -0.95818,
     -1
    ],
    [
     270.91855,
     11.16148,
     0.61261,
     -1
    ],
    [
     274.18,
     -4.76,
     3.14159,
     -1
    ],
    [
     276.1,
     6.35,
     -1.57079,
     -1
    ],
    [
     267.022,
     -3.56,
     1.5708,
     -1
    ],
    [
     269.218,
     -3.56,
     -1.57079,
     -1
    ],
    [
     267.022,
     -1.165,
     1.5708,
     -1
    ],
    [
     267.022,
     0.025,
     1.5708,
     -1
    ],
    [
     267.022,
     1.215,
     1.5708,
     -1
    ],
    [
     267.795,
     4.6385,
     -3.14159,
     -1
    ],
    [
     269.218,
     3.595,
     -1.57079,
     -1
    ],
    [
     269.218,
     2.405,
     -1.57079,
     -1
    ],
    [
     269.218,
     1.215,
     -1.57079,
     -1
    ],
    [
     269.218,
     0.025,
     -1.57079,
     -1
    ],
    [
     269.218,
     -1.165,
     -1.57079,
     -1
    ],
    [
     271.733,
     0.275,
     -1.57079,
     -1
    ],
    [
     271.733,
     -0.915,
     -1.57079,
     -1
    ],
    [
     271.733,
     -2.105,
     -1.57079,
     -1
    ],
    [
     271.733,
     -3.295,
     -1.57079,
     -1
    ],
    [
     270.31,
     1.6365,
     0,
     -1
    ],
    [
     269.537,
     5.06,
     1.5708,
     -1
    ],
    [
     269.537,
     6.25,
     1.5708,
     -1
    ],
    [
     269.537,
     7.44,
     1.5708,
     -1
    ],
    [
     271.733,
     7.44,
     -1.57079,
     -1
    ],
    [
     271.733,
     6.25,
     -1.57079,
     -1
    ],
    [
     271.733,
     5.06,
     -1.57079,
     -1
    ],
    [
     271.733,
     3.87,
     -1.57079,
     -1
    ],
    [
     271.733,
     2.68,
     -1.57079,
     -1
    ],
    [
     272.825,
     -4.3385,
     0,
     -1
    ],
    [
     274.248,
     0.275,
     -1.57079,
     -1
    ],
    [
     274.248,
     -0.915,
     -1.57079,
     -1
    ],
    [
     274.248,
     -2.105,
     -1.57079,
     -1
    ],
    [
     274.248,
     -3.295,
     -1.57079,
     -1
    ],
    [
     272.825,
     8.5935,
     -3.14159,
     -1
    ],
    [
     274.248,
     7.55,
     -1.57079,
     -1
    ],
    [
     274.248,
     6.36,
     -1.57079,
     -1
    ],
    [
     274.248,
     5.17,
     -1.57079,
     -1
    ],
    [
     274.248,
     3.98,
     -1.57079,
     -1
    ],
    [
     333.244,
     -4.9505,
     3.14159,
     -1
    ],
    [
     331.632,
     -4.9505,
     3.14159,
     -1
    ],
    [
     330.02,
     -4.9505,
     3.14159,
     -1
    ],
    [
     328.3635,
     -5.623,
     1.5708,
     -1
    ],
    [
     334.9005,
     -5.623,
     -1.5708,
     -1
    ],
    [
     334.31887,
     0.9933,
     1.36135,
     -1
    ],
    [
     333.91203,
     2.77094,
     1.32645,
     -1
    ],
    [
     333.42468,
     4.52682,
     1.25663,
     -1
    ],
    [
     332.82117,
     6.26437,
     1.20427,
     -1
    ],
    [
     324.02,
     -4.935,
     3.14159,
     -1
    ],
    [
     323.90325,
     7.51268,
     -0.61261,
     -1
    ],
    [
     323.89675,
     9.08732,
     2.52898,
     -1
    ],
    [
     329.08145,
     11.16148,
     -0.61261,
     -1
    ],
    [
     323.9,
     6.35,
     1.57079,
     -1
    ],
    [
     332.978,
     -3.56,
     -1.5708,
     -1
    ],
    [
     330.782,
     -3.56,
     1.57079,
     -1
    ],
    [
     332.978,
     -1.165,
     -1.5708,
     -1
    ],
    [
     332.978,
     0.025,
     -1.5708,
     -1
    ],
    [
     332.978,
     1.215,
     -1.5708,
     -1
    ],
    [
     332.205,
     4.6385,
     3.14159,
     -1
    ],
    [
     330.782,
     3.595,
     1.57079,
     -1
    ],
    [
     330.782,
     2.405,
     1.57079,
     -1
    ],
    [
     330.782,
     1.215,
     1.57079,
     -1
    ],
    [
     330.782,
     0.025,
     1.57079,
     -1
    ],
    [
     330.782,
     -1.165,
     1.57079,
     -1
    ],
    [
     328.267,
     0.275,
     1.57079,
     -1
    ],
    [
     328.267,
     -0.915,
     1.57079,
     -1
    ],
    [
     328.267,
     -2.105,
     1.57079,
     -1
    ],
    [
     328.267,
     -3.295,
     1.57079,
     -1
    ],
    [
     329.69,
     1.6365,
     0,
     -1
    ],
    [
     330.463,
     5.06,
     -1.5708,
     -1
    ],
    [
     330.463,
     6.25,
     -1.5708,
     -1
    ],
    [
     330.463,
     7.44,
     -1.5708,
     -1
    ],
    [
     328.267,
     7.44,
     1.57079,
     -1
    ],
    [
     328.267,
     6.25,
     1.57079,
     -1
    ],
    [
     328.267,
     5.06,
     1.57079,
     -1
    ],
    [
     328.267,
     3.87,
     1.57079,
     -1
    ],
    [
     328.267,
     2.68,
     1.57079,
     -1
    ],
    [
     327.175,
     -4.3385,
     0,
     -1
    ],
    [
     325.752,
     0.275,
     1.57079,
     -1
    ],
    [
     325.752,
     -0.915,
     1.57079,
     -1
    ],
    [
     325.752,
     -2.105,
     1.57079,
     -1
    ],
    [
     325.752,
     -3.295,
     1.57079,
     -1
    ],
    [
     327.175,
     8.5935,
     3.14159,
     -1
    ],
    [
     325.752,
     7.55,
     1.57079,
     -1
    ],
    [
     325.752,
     6.36,
     1.57079,
     -1
    ],
    [
     325.752,
     5.17,
     1.57079,
     -1
    ],
    [
     325.752,
     3.98,
     1.57079,
     -1
    ],
    [
     275.99022,
     14.9256,
     0.61087,
     -1
    ],
    [
     277.24978,
     16.7244,
     -2.53072,
     -1
    ],
    [
     278.45,
     16.605,
     1.57079,
     -1
    ],
    [
     278.45,
     18.053,
     1.57079,
     -1
    ],
    [
     278.45,
     19.501,
     1.57079,
     -1
    ],
    [
     280.96,
     21.0515,
     3.14159,
     -1
    ],
    [
     282.686,
     21.0515,
     3.14159,
     -1
    ],
    [
     284.175,
     21.852,
     3.14159,
     -1
    ],
    [
     285.585,
     22.4615,
     3.14159,
     -1
    ],
    [
     286.735,
     22.4615,
     3.14159,
     -1
    ],
    [
     286.7085,
     23.841,
     1.57079,
     -1
    ],
    [
     286.7085,
     25.255,
     1.57079,
     -1
    ],
    [
     274.25851,
     17.3436,
     -0.87266,
     -1
    ],
    [
     273.11951,
     15.9862,
     -0.87266,
     -1
    ],
    [
     280.6448,
     23.0226,
     -0.59341,
     -1
    ],
    [
     278.80701,
     22.53096,
     0.97738,
     -1
    ],
    [
     324.00978,
     14.9256,
     -0.61087,
     -1
    ],
    [
     322.75022,
     16.7244,
     2.53072,
     -1
    ],
    [
     321.55,
     16.605,
     -1.57079,
     -1
    ],
    [
     321.55,
     18.053,
     -1.57079,
     -1
    ],
    [
     321.55,
     19.501,
     -1.57079,
     -1
    ],
    [
     319.04,
     21.0515,
     3.14159,
     -1
    ],
    [
     317.314,
     21.0515,
     3.14159,
     -1
    ],
    [
     315.825,
     21.852,
     -3.14159,
     -1
    ],
    [
     314.415,
     22.4615,
     3.14159,
     -1
    ],
    [
     313.265,
     22.4615,
     3.14159,
     -1
    ],
    [
     313.2915,
     23.841,
     -1.57079,
     -1
    ],
    [
     313.2915,
     25.255,
     -1.57079,
     -1
    ],
    [
     325.74149,
     17.3436,
     0.87266,
     -1
    ],
    [
     326.88049,
     15.9862,
     0.87266,
     -1
    ],
    [
     319.3552,
     23.0226,
     0.59341,
     -1
    ],
    [
     321.19299,
     22.53096,
     -0.97738,
     -1
    ],
    [
     318.05,
     18.9085,
     0,
     -1
    ],
    [
     316.25,
     18.9085,
     0,
     -1
    ],
    [
     319.4435,
     16.649,
     1.57079,
     -1
    ],
    [
     319.4435,
     18.157,
     1.57079,
     -1
    ],
    [
     317.11,
     16.83,
     -1.57079,
     -1
    ],
    [
     318.27,
     16.43,
     0,
     -1
    ],
    [
     283.556,
     -41.21,
     -1.57079,
     -1
    ],
    [
     282.206,
     -42.11,
     1.5708,
     -1
    ],
    [
     283.556,
     -43.01,
     -1.57079,
     -1
    ],
    [
     282.7315,
     -40.38,
     1.57079,
     -1
    ],
    [
     285.33,
     -41.055,
     0,
     -1
    ],
    [
     287.05,
     -41.055,
     0,
     -1
    ],
    [
     316.444,
     -41.21,
     1.57079,
     -1
    ],
    [
     316.444,
     -43.01,
     1.57079,
     -1
    ],
    [
     314.67,
     -41.055,
     0,
     -1
    ],
    [
     312.95,
     -41.055,
     0,
     -1
    ],
    [
     292.46344,
     -49.10735,
     2.64159,
     -1
    ],
    [
     300,
     -50.235,
     3.14159,
     -1
    ],
    [
     307.53656,
     -49.10735,
     -2.64159,
     -1
    ]
   ],
   "pairs": [
    [
     [
      322.60001,
      -32.76,
      -2.61221,
      -1
     ],
     [
      322.06471,
      -33.6749,
      0.52938,
      -1
     ]
    ],
    [
     [
      275.56,
      -29.96,
      -1.99867,
      -1
     ],
     [
      274.59556,
      -30.39984,
      1.14292,
      -1
     ]
    ],
    [
     [
      327.64001,
      12.88,
      0.55464,
      -1
     ],
     [
      328.19825,
      13.78109,
      -2.58695,
      -1
     ]
    ],
    [
     [
      291.23999,
      -49,
      -0.74232,
      -1
     ],
     [
      290.52343,
      -48.21889,
      2.39927,
      -1
     ]
    ],
    [
     [
      303.84,
      15.4,
      0.90635,
      -1
     ],
     [
      304.67449,
      16.05362,
      -2.23524,
      -1
     ]
    ],
    [
     [
      325.12,
      -10.64,
      -2.68249,
      -1
     ],
     [
      324.65026,
      -11.59024,
      0.4591,
      -1
     ]
    ],
    [
     [
      265.48001,
      -24.92,
      0.62669,
      -1
     ],
     [
      266.10167,
      -24.06143,
      -2.5149,
      -1
     ]
    ],
    [
     [
      281.72,
      22.68,
      0.03007,
      -1
     ],
     [
      281.75187,
      23.73952,
      -3.11152,
      -1
     ]
    ],
    [
     [
      321.20001,
      5.32,
      1.81712,
      -1
     ],
     [
      322.22802,
      5.06153,
      -1.32448,
      -1
     ]
    ],
    [
     [
      280.88,
      -45.64,
      -1.29093,
      -1
     ],
     [
      279.86125,
      -45.3472,
      1.85066,
      -1
     ]
    ],
    [
     [
      297.67999,
      -56.84,
      -2.79107,
      -1
     ],
     [
      297.316,
      -57.83555,
      0.35052,
      -1
     ]
    ],
    [
     [
      300.76001,
      23.8,
      -2.1966,
      -1
     ],
     [
      299.90089,
      23.1791,
      0.94499,
      -1
     ]
    ],
    [
     [
      306.64001,
      15.68,
      2.69098,
      -1
     ],
     [
      307.10166,
      14.72581,
      -0.45061,
      -1
     ]
    ],
    [
     [
      326.51999,
      -26.6,
      -0.44663,
      -1
     ],
     [
      326.06215,
      -25.64398,
      2.69497,
      -1
     ]
    ],
    [
     [
      323.72,
      10.36,
      -2.2334,
      -1
     ],
     [
      322.8843,
      9.70792,
      0.90819,
      -1
     ]
    ],
    [
     [
      327.64001,
      -28.28,
      -2.54855,
      -1
     ],
     [
      327.0476,
      -29.159,
      0.59304,
      -1
     ]
    ],
    [
     [
      304.95999,
      -48.16,
      2.57387,
      -1
     ],
     [
      305.52997,
      -49.05371,
      -0.56773,
      -1
     ]
    ],
    [
     [
      271.64001,
      -25.2,
      -2.56826,
      -1
     ],
     [
      271.06503,
      -26.0905,
      0.57334,
      -1
     ]
    ],
    [
     [
      299.35999,
      25.48,
      -1.0563,
      -1
     ],
     [
      298.43721,
      26.00162,
      2.08529,
      -1
     ]
    ],
    [
     [
      277.79999,
      -42,
      0.88527,
      -1
     ],
     [
      278.62052,
      -41.32893,
      -2.25633,
      -1
     ]
    ],
    [
     [
      323.16,
      -10.08,
      -0.79467,
      -1
     ],
     [
      322.40355,
      -9.33745,
      2.34692,
      -1
     ]
    ]
   ],
   "walk": [
    [
     323.72,
     -49.28,
     1.50422,
     -1
    ],
    [
     333.51999,
     -30.24,
     1.19918,
     -1
    ],
    [
     296.84,
     25.76,
     0.08651,
     -1
    ],
    [
     275.28,
     -8.96,
     -1.15079,
     -1
    ],
    [
     274.44,
     -14,
     -2.71701,
     -1
    ],
    [
     290.12,
     -57.68,
     -2.7282,
     -1
    ],
    [
     274.44,
     -7.56,
     1.08492,
     -1
    ],
    [
     295.72,
     -49.28,
     1.49196,
     -1
    ],
    [
     327.64001,
     -6.72,
     -2.10071,
     -1
    ],
    [
     285.35999,
     23.8,
     -2.55118,
     -1
    ],
    [
     326.51999,
     -32.48,
     -2.4299,
     -1
    ],
    [
     301.88,
     -52.08,
     -1.92579,
     -1
    ],
    [
     297.39999,
     -54.6,
     2.43167,
     -1
    ],
    [
     313.07999,
     -55.72,
     -1.04894,
     -1
    ],
    [
     302.16,
     -49.56,
     -0.32124,
     -1
    ],
    [
     295.44,
     17.64,
     2.1715,
     -1
    ],
    [
     297.39999,
     17.08,
     -0.96352,
     -1
    ],
    [
     280.04001,
     -48.44,
     1.44987,
     -1
    ],
    [
     273.60001,
     -24.36,
     -0.30068,
     -1
    ],
    [
     274.16,
     -42,
     -1.35108,
     -1
    ],
    [
     302.16,
     -54.32,
     -2.20344,
     -1
    ],
    [
     322.88,
     20.44,
     -1.38982,
     -1
    ],
    [
     330.16,
     -7.28,
     1.98237,
     -1
    ],
    [
     296,
     28.56,
     1.61729,
     -1
    ],
    [
     288.44,
     13.16,
     1.71783,
     -1
    ],
    [
     326.79999,
     -43.4,
     1.51188,
     -1
    ],
    [
     269.67999,
     -28.84,
     1.67697,
     -1
    ],
    [
     284.23999,
     -44.8,
     1.49888,
     -1
    ],
    [
     279.20001,
     -38.64,
     -1.13913,
     -1
    ],
    [
     327.35999,
     -20.44,
     -1.74864,
     -1
    ],
    [
     272.76001,
     12.88,
     0.85795,
     -1
    ],
    [
     310.28,
     -56,
     -1.46912,
     -1
    ],
    [
     308.60001,
     -57.68,
     -2.73806,
     -1
    ],
    [
     278.92001,
     -35.84,
     2.37668,
     -1
    ],
    [
     297.12,
     15.12,
     -1.25613,
     -1
    ],
    [
     271.35999,
     -29.12,
     -3.05965,
     -1
    ],
    [
     312.23999,
     15.68,
     1.89061,
     -1
    ],
    [
     312.51999,
     -43.4,
     2.06004,
     -1
    ],
    [
     316.16,
     15.12,
     2.14096,
     -1
    ],
    [
     324,
     12.6,
     0.1463,
     -1
    ],
    [
     283.39999,
     11.48,
     0.89466,
     -1
    ],
    [
     281.44,
     9.8,
     0.23016,
     -1
    ],
    [
     281.72,
     17.92,
     -2.08037,
     -1
    ],
    [
     287.04001,
     -45.36,
     3.04339,
     -1
    ],
    [
     299.92001,
     -40.6,
     2.26554,
     -1
    ],
    [
     303.56,
     28,
     1.75192,
     -1
    ],
    [
     291.51999,
     -52.64,
     -3.06209,
     -1
    ],
    [
     306.92001,
     -59.08,
     -1.6506,
     -1
    ],
    [
     295.16,
     -45.92,
     2.66992,
     -1
    ],
    [
     267.44,
     -29.68,
     1.55346,
     -1
    ],
    [
     272.76001,
     -19.88,
     -2.58227,
     -1
    ],
    [
     288.72,
     -41.16,
     -2.67851,
     -1
    ],
    [
     279.20001,
     -46.76,
     1.68776,
     -1
    ],
    [
     321.48001,
     -38.08,
     1.34661,
     -1
    ],
    [
     322.60001,
     -1.68,
     -1.787,
     -1
    ],
    [
     273.60001,
     -20.72,
     -1.42242,
     -1
    ],
    [
     301.32001,
     -44.8,
     0.40425,
     -1
    ],
    [
     321.48001,
     -3.08,
     1.69341,
     -1
    ],
    [
     328.48001,
     -26.6,
     -1.24941,
     -1
    ],
    [
     320.64001,
     -10.92,
     -1.20463,
     -1
    ],
    [
     295.16,
     -42.28,
     -2.76094,
     -1
    ],
    [
     273.04001,
     -46.48,
     1.26715,
     -1
    ],
    [
     306.92001,
     -55.72,
     1.61462,
     -1
    ],
    [
     310.84,
     -52.08,
     1.70781,
     -1
    ],
    [
     307.76001,
     -56.84,
     1.84937,
     -1
    ],
    [
     271.92001,
     -11.76,
     1.6361,
     -1
    ],
    [
     320.64001,
     -33.04,
     -0.98143,
     -1
    ],
    [
     278.92001,
     7.84,
     -0.52427,
     -1
    ],
    [
     323.72,
     -42.28,
     2.12222,
     -1
    ],
    [
     314.48001,
     13.44,
     -0.97885,
     -1
    ],
    [
     302.72,
     27.16,
     1.94572,
     -1
    ],
    [
     311.67999,
     17.36,
     0.12069,
     -1
    ],
    [
     313.64001,
     15.4,
     1.79092,
     -1
    ],
    [
     276.67999,
     -43.68,
     -1.28291,
     -1
    ],
    [
     302.72,
     18.2,
     -1.57768,
     -1
    ],
    [
     311.12,
     -54.32,
     -1.77847,
     -1
    ],
    [
     281.44,
     12.6,
     3.0815,
     -1
    ],
    [
     326.79999,
     -47.04,
     -2.77007,
     -1
    ],
    [
     315.04001,
     24.36,
     0.32263,
     -1
    ],
    [
     312.51999,
     12.88,
     2.69911,
     -1
    ],
    [
     298.79999,
     24.36,
     -2.66771,
     -1
    ],
    [
     289,
     -52.64,
     2.15249,
     -1
    ],
    [
     304.95999,
     17.64,
     1.45744,
     -1
    ],
    [
     277.23999,
     -30.24,
     -0.55398,
     -1
    ],
    [
     292.64001,
     -53.48,
     -1.9154,
     -1
    ],
    [
     273.04001,
     -27.44,
     0.77892,
     -1
    ],
    [
     328.76001,
     -24.92,
     0.93934,
     -1
    ],
    [
     287.04001,
     17.08,
     0.46141,
     -1
    ],
    [
     296,
     22.68,
     2.75226,
     -1
    ],
    [
     334.35999,
     -23.52,
     -1.48607,
     -1
    ],
    [
     297.39999,
     -49.56,
     1.01124,
     -1
    ],
    [
     324.84,
     -29.68,
     2.7624,
     -1
    ],
    [
     278.92001,
     -7.28,
     2.81115,
     -1
    ],
    [
     325.95999,
     12.32,
     -1.16052,
     -1
    ]
   ],
   "portals": [
    {
     "id": "ESC-W",
     "type": "escalator",
     "out": [
      276.57,
      -12.18,
      3.14159,
      -1
     ],
     "into": [
      277.43,
      -12.18,
      0,
      -1
     ]
    },
    {
     "id": "ESC-E",
     "type": "escalator",
     "out": [
      322.57,
      -12.18,
      3.14159,
      -1
     ],
     "into": [
      323.43,
      -12.18,
      0,
      -1
     ]
    },
    {
     "id": "EV-W",
     "type": "elevator",
     "out": [
      292.87,
      17.43,
      3.14159,
      -1
     ],
     "into": [
      293.73,
      17.43,
      0,
      -1
     ]
    },
    {
     "id": "EV-E",
     "type": "elevator",
     "out": [
      306.27,
      17.43,
      3.14159,
      -1
     ],
     "into": [
      307.13,
      17.43,
      0,
      -1
     ]
    },
    {
     "id": "MAIN-W",
     "type": "main",
     "out": [
      298.22,
      28.97,
      0,
      -1
     ],
     "into": [
      299.08,
      28.97,
      -3.14159,
      -1
     ]
    },
    {
     "id": "MAIN-E",
     "type": "main",
     "out": [
      300.92,
      28.97,
      0,
      -1
     ],
     "into": [
      301.78,
      28.97,
      -3.14159,
      -1
     ]
    }
   ],
   "returns": [],
   "extras": [
    [
     "pos",
     276.12,
     -38.92,
     1.42,
     0.6,
     0,
     0.88,
     "B3"
    ],
    [
     "pos",
     323.72,
     -38.92,
     1.42,
     0.6,
     0,
     0.88,
     "B4"
    ],
    [
     "pos",
     300,
     -47,
     1.42,
     0.6,
     0,
     0.88,
     "B13"
    ],
    [
     "pos",
     270.23999,
     -17.92,
     0.92,
     0.52,
     1.5708,
     0.88,
     "B5"
    ],
    [
     "pos",
     277.23999,
     13.72,
     0.92,
     0.52,
     1.5708,
     0.88,
     "B9"
    ],
    [
     "pos",
     322.60001,
     13.72,
     0.92,
     0.52,
     -1.5708,
     0.88,
     "B10"
    ]
   ],
   "chairs": [
    [
     270.85999,
     -17.92,
     -1.5708,
     "B5"
    ],
    [
     276.0515,
     9.01369,
     -2.52898,
     "B7"
    ],
    [
     325.82,
     -4.85,
     3.14159,
     "B8"
    ],
    [
     277.85999,
     13.72,
     -1.5708,
     "B9"
    ],
    [
     321.98001,
     13.72,
     1.5708,
     "B10"
    ]
   ]
  }
 }
},420);
// Hosts call outside once per frame. Use wall time, not the simulation clock which may run at 5x.
const paintFrame=engine.api.outside
let lastFrame=-1
engine.api.outside=function(renderer,camera){
  const at=performance.now(),delta=at-lastFrame
  if(lastFrame>=0&&delta>0&&delta<800)engine.frameTime(delta)
  engine.control.wallAt=at*.001;lastFrame=at
  paintFrame(renderer,camera)
}
window.PEOPLE=engine.api
})();
