// EV6 driver. Character geometry and skinning adapted from AN'S B5/src/driver17.js.
// Metres, +Y vertical, +Z forward. pose(0..1) boards, pose(1..0,steering,angle,true) exits.
// door(t) returns the unsigned opening angle. Use -door(t) as hinge.rotation.y.
function makeRider(T,fit={}){
 // Preserve the EV6 driver's physical scale. Warp the world-space motion to the
 // selected vehicle before solving the limbs, so hands and shoes follow the car.
 const {abs,min,max,cos,sin,sqrt,PI,pow}=Math
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clip=(x,l=0,h=1)=>max(l,min(h,x))
 const lerp=(a,b,t)=>a+(b-a)*t,turn=2*PI
 const root=new T.Group();root.name='Guest · driver'
 const b={},bones=[],p=[],idx=[],col=[],ji=[],jw=[],palette=new Map()
 const suit=0x273b51,lapel=0x394e70,edge=0x1b2b42,white=0xfff8ec,
       gold=0xd2a259,tie=0x903443,shirt=0xe1e8ec,cloth=0x343844,fold=0x232734,
       hair=0x241c20,strand=0x3b2a26,skin=0xe7ad87,shade=0xbf805f,shoe=0x452c25
 let part
 function bone(name){
   const a=b[name]=new T.Bone();a.name=name
   part=bones.length;bones.push(a)
 }
 function vertex(x,y,z,c){
   if(!palette.has(c))palette.set(c,new T.Color(c).convertSRGBToLinear().multiplyScalar(1.22).toArray())
   const k=p.length/3
   p.push(x,y,z);col.push(...palette.get(c));ji.push(part,0,0,0);jw.push(1,0,0,0)
   return k
 }
 function join(rows,cap=true){
   const A=rows[0],B=rows[rows.length-1],n=A.length
   for(let j=1;j<rows.length;j++){
     const a=rows[j-1],d=rows[j]
     for(let k=0;k<n;k++){
       const m=(k+1)%n
       idx.push(a[k],a[m],d[m],a[k],d[m],d[k])
     }
   }
   if(cap)for(let j=1;j<n-1;j++)idx.push(A[0],A[j+1],A[j],B[0],B[j],B[j+1])
 }
 // Rows from the bottom up: y, half-width, half-depth, z, x, colour, roundness.
 function loft(rows,c,n=10){
   join(rows.map(([y,w,d,z=0,x=0,t=c,e=1])=>Array.from({length:n},(_,i)=>{
      const a=i*turn/n,u=sin(a),v=cos(a),warp=s=>Math.sign(s)*pow(abs(s),e)
      return vertex(x+w*warp(u),y,z+d*warp(v),t)
   })))
 }
 function oval(x,y,z,w,h,d,c,n=8,s=4){
   const r=[]
   for(let j=0;j<=s;j++){
     const a=PI*(.04+.92*j/s)
     r.push([y-h*cos(a),w*sin(a),d*sin(a),z,x])
   }
   loft(r,c,n)
 }
 function poly(c,...points){
   const k=points.map(a=>vertex(...a,c))
   for(let j=1;j<k.length-1;j++)idx.push(k[0],k[j],k[j+1])
 }
 // A taperable bent tube in the current bone's local coordinates.
 function trim(c,r,points,n=5){
   const a=points.map(q=>V(...q)),axis=a[a.length-1].clone().sub(a[0]).normalize()
   const u=abs(axis.x)<.85?V(1,0,0):V(0,0,1),v=u.clone().cross(axis).normalize()
   u.copy(axis).cross(v)
   join(a.map((o,j)=>Array.from({length:n},(_,i)=>{
     const k=turn*i/n,w=(points[j][3]??r),g=o.clone().addScaledVector(u,sin(k)*w).addScaledVector(v,cos(k)*w)
     return vertex(g.x,g.y,g.z,c)
   })))
 }
 // Valet jacket. Tailored fronts stay short enough to clear the bucket seat.
 bone('coat')
 const hemStart=p.length/3
 loft([[-.053,.192,.152,0,0,edge,.64],[-.038,.192,.152,0,0,suit,.64],
   [.019,.183,.131,0,0,suit,.72],[.134,.141,.109],[.227,.159,.112,.009],
   [.316,.182,.119,.01],[.367,.199,.111,.009],[.392,.193,.102,.005],
   [.415,.152,.09,.005],[.445,.073,.075]],suit,16)
 loft([[.405,.063,.059,.006],[.448,.052,.053,.014],[.536,.047,.053,.026]],shade)
 loft([[.408,.086,.079,.012],[.427,.077,.072,.014],[.459,.066,.067,.015]],white,12)
 poly(shirt,[-.075,.417,.106],[-.05,.322,.138],[.05,.322,.138],[.075,.417,.106],[0,.436,.11])
 poly(shirt,[-.05,.322,.138],[0,.196,.134],[.05,.322,.138])
 poly(tie,[0,.413,.132],[-.023,.248,.151],[0,.219,.147],[.023,.248,.151])
 loft([[.378,.011,.008,.135],[.402,.019,.011,.133],[.413,.015,.009,.13]],tie,6)
 trim(gold,.003,[[-.016,.288,.154],[.016,.29,.154]])
 for(const s of [-1,1]){
   poly(white,[s*.001,.41,.14],[s*.036,.37,.143],[s*.072,.417,.108],[s*.037,.436,.094])
   poly(lapel,[s*.07,.441,.089],[s*.138,.376,.098],[s*.107,.365,.118],[s*.041,.324,.143],[s*.059,.385,.132])
   poly(lapel,[s*.074,.366,.132],[s*.138,.338,.114],[s*.005,.173,.129],[s*.039,.323,.146])
   trim(edge,.002,[[s*.135,.335,.11],[s*.065,.252,.118],[s*.014,.181,.122]])
   trim(edge,.005,[[s*.068,.087,.12],[s*.112,.096,.101],[s*.145,.105,.055]])
 }
 poly(white,[.074,.303,.135],[.093,.32,.127],[.105,.309,.125],[.13,.32,.112],[.13,.309,.111])
 trim(edge,.004,[[.069,.302,.134],[.109,.303,.124],[.138,.308,.104]])
 for(const [y,z] of [[.156,.113],[.079,.122],[.005,.141]])oval(.006,y,z,.0085,.009,.004,gold,7,3)
 // Pelvic hem follows the hips, with a gradual weight transition to the
 // folding jacket so the short tail cannot lift away from the waistband.
 bone('pelvis')
 for(let i=hemStart;i<p.length/3;i++){
   const blend=clip((.169-p[3*i+1])/.167)
   if(blend>0){
     ji[4*i+1]=part;jw[4*i]=1-blend;jw[4*i+1]=blend
   }
 }
 // Head is separately aimable. Continuous jaw, cheek and brow contours.
 bone('face')
 loft([[-.115,.038,.04,.037,0,shade],[-.104,.057,.071,.022],[-.079,.074,.09,.009],
   [-.052,.083,.099,.003],[-.017,.089,.098,.004],[.01,.087,.091,.002],
   [.033,.086,.101,.002],[.073,.081,.093],[.102,.067,.073],[.118,.035,.052]],skin,16)
 for(const s of [-1,1]){
   oval(.086*s,-.016,-.003,.018,.034,.022,skin,7)
   oval(.095*s,-.013,.001,.009,.02,.014,shade,6,3)
   const X=.035*s
   oval(X,-.003,.088,.019,.006,.005,0xffe9d0,8,3)
   oval(X,-.002,.093,.006,.005,.003,0x36231f,7,3)
   oval(X-.002,0,.096,.0019,.0019,.0007,white,5,3)
   trim(hair,.0025,[[.016*s,-.002,.096,.0013],[.031*s,.003,.097],[.045*s,.003,.091],[.055*s,.001,.084,.0012]])
   trim(strand,.0045,[[.016*s,.016,.105,.0025],[.037*s,.019,.099],[.049*s,.02,.094],[.062*s,.014,.082,.0016]])
   trim(shade,.0016,[[.009*s,-.036,.107],[.013*s,-.033,.108],[.012*s,-.031,.108]])
 }
 loft([[-.039,.008,.01,.101,0,shade],[-.032,.014,.016,.105],[-.019,.009,.011,.105],[.018,.007,.01,.095]],skin,8)
 trim(0xa35a4c,.0023,[[-.023,-.061,.101,.001],[-.011,-.062,.103],[0,-.061,.104],[.012,-.062,.103],[.024,-.059,.1,.001]])
 // Sculpted cap with a swept fringe. Hairline falls behind both ears.
 const cap=[]
 for(const [t,r] of [[0,.859],[.16,.98],[.41,1.025],[.65,.96],[.83,.801],[.96,.52],[1,.13]]){
   const row=[]
   for(let k=0;k<18;k++){
     const a=k*turn/18,u=sin(a),v=cos(a),h=-.067+.139*pow((v+1)/2,1.1)-.011*u
     row.push(vertex(.098*r*u+.01*t,lerp(h,.151,t),-.006+.115*r*v-.005*t,hair))
   }
   cap.push(row)
 }
 join(cap)
 for(const s of [-1,1])trim(hair,.012,[[s*.084,-.019,.031,.006],[s*.087,.039,.042],[s*.072,.085,.064,.021]],7)
 for(let j=0;j<6;j++){
   const h=j*.009,z=-j*.007
   trim(j%2?hair:0x312321,.016,[[-.067,.074+h,.062+z,.006],[-.029,.092+h,.099+z,.023],
   [.02,.084+h,.108+z,.02],[.059,.072+h,.092+z,.016],[.087,.038+h,.052+z,.004]],7)
 }
 trim(strand,.0035,[[-.026,.108,.121],[.007,.098,.126],[.042,.088,.116],[.071,.072,.097,.001]])
 for(const s of [-1,1]){
   bone('sleeve'+s)
   loft([[-.329,.044,.045],[-.303,.056,.053],[-.26,.057,.056],[-.158,.065,.063],[-.052,.063,.073],
         [.005,.059,.066],[.044,.042,.051],[.055,.021,.025]],suit)
   bone('arm'+s)
   loft([[-.292,.043,.043,0,0,edge],[-.275,.045,.045],[-.204,.048,.053],[-.138,.054,.058],
         [-.096,.056,.056],[-.048,.058,.057],[-.028,.057,.057,0,0,edge],[.006,.05,.055],[.03,.037,.04],[.043,.027,.025]],suit)
   loft([[-.307,.037,.037],[-.29,.04,.041],[-.28,.041,.042]],white,9)
   loft([[-.262,.046,.047],[-.257,.046,.047]],gold,10)
   for(let j=0;j<3;j++)oval(s*.044,-.24+j*.018,-.013,.004,.006,.006,gold,5,3)
   if(s===1){
     loft([[-.288,.041,.042],[-.275,.041,.042]],shoe,9)
     oval(.04,-.282,0,.006,.018,.018,gold,8,3)
     oval(.046,-.282,0,.003,.014,.014,0xf4e4bd,8,3)
   }
   // Hand centre is the contact reference. Softly curled fingers wrap the grip.
   bone('hand'+s)
   loft([[-.024,.017,.03],[.004,.022,.038],[.043,.023,.03],[.085,.027,.029]],skin,8)
   for(let i=0;i<4;i++){
     const z=(i-1.5)*.016,h=.061-.006*(i===0?2:i===3?1:0)
     trim(skin,.0083,[[0,-.013,z],[0,-.037,z],[-s*.009,-h,z],[-s*.019,-h-.003,z,.005]],5)
   }
   trim(skin,.012,[[0,.035,.014],[-s*.016,.018,.034],[-s*.024,-.006,.034,.01],[-s*.025,-.017,.026,.008]],6)

   bone('thigh'+s)
   loft([[-.45,.058,.061],[-.414,.073,.071],[-.372,.071,.072],[-.301,.077,.078],
         [-.217,.082,.092],[-.094,.083,.088],[-.033,.084,.092],[.03,.08,.086],[.068,.059,.064]],cloth,11)
   bone('shin'+s)
   loft([[-.432,.058,.065,.008,0,fold],[-.407,.061,.068,.008],[-.38,.058,.063,.007],[-.35,.058,.062],
         [-.229,.065,.069,-.009],[-.154,.069,.074,-.009],[-.084,.064,.07],[-.037,.068,.069],
         [-.01,.07,.075],[.025,.065,.064],[.052,.041,.046]],cloth,11)
   bone('shoe'+s)
   loft([[-.079,.053,.133,.051,0,0x1d1920,.62],[-.065,.056,.135,.05,0,0x241d1f,.64],
         [-.059,.056,.135,.052,0,0x724a32,.62],[-.054,.055,.134,.05,0,shoe,.64],
         [-.023,.055,.122,.043,0,shoe,.77],[-.005,.049,.095,.018],[.017,.048,.071,-.004],[.047,.042,.059,-.006]],shoe,12)
   for(let j=0;j<4;j++)trim(0x271e1f,.003,[[-.028,.009-j*.007,.056+j*.013],[0,.018-j*.009,.063+j*.014],[.028,.011-j*.008,.057+j*.013]],4)
 }
 const geo=new T.BufferGeometry()
 function att(n,a,k){geo.setAttribute(n,new T.Float32BufferAttribute(a,k))}
 att('position',p,3);att('color',col,3);att('skinWeight',jw,4)
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ji,4));geo.setIndex(idx);geo.computeVertexNormals()
 const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x070707,shininess:17})
 const mesh=new T.SkinnedMesh(geo,m),rig=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()))
 mesh.name='Guest | driver';mesh.add(...bones);mesh.bind(rig,new T.Matrix4())
 mesh.frustumCulled=false;root.add(mesh)
 const shadowG=new T.BufferGeometry(),sv=new Float32Array(36),uv=[],sf=[],al=new Float32Array(12)
 for(let i=0;i<12;i+=4){uv.push(-1,-1,-1,1,1,1,1,-1);sf.push(i,i+1,i+2,i,i+2,i+3)}
 shadowG.setAttribute('position',new T.BufferAttribute(sv,3).setUsage(T.DynamicDrawUsage))
 shadowG.setAttribute('opacity',new T.BufferAttribute(al,1).setUsage(T.DynamicDrawUsage))
 shadowG.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shadowG.setIndex(sf)
 const shadeMat=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'attribute float opacity;varying vec3 contact17;void main(){contact17=vec3(uv,opacity);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 contact17;void main(){float q=dot(contact17.xy,contact17.xy);gl_FragColor=vec4(.035,.05,.076,contact17.z*max(0.,exp(-4.*q)-.018));}'})
 const shadows=new T.Mesh(shadowG,shadeMat);shadows.frustumCulled=false;shadows.name='Guest | contacts';root.add(shadows)
 function contact(i,x,z,w,d,yaw,a){
   const c=cos(yaw),s=sin(yaw)
   for(let j=0;j<4;j++){
     const u=j>1?w:-w,v=(j===1||j===2)?d:-d,k=i*4+j
     sv[k*3]=x+u*c+v*s;sv[k*3+1]=.011;sv[k*3+2]=z+v*c-u*s;al[k]=a
   }
 }
 function align(obj,a,z,len){
   obj.position.copy(a)
   const axis=a.clone().sub(z),length=axis.length()
   obj.scale.y=length/len;obj.quaternion.setFromUnitVectors(up,axis.normalize())
 }
 // A shared two-link IK solver. The guide vector chooses the knee/elbow side.
 function link(a,z,pole,r){
   const ax=z.clone().sub(a),d=ax.length();ax.normalize()
   pole.addScaledVector(ax,-pole.dot(ax))
   if(pole.lengthSq()<1e-8)pole.set(.0001,0,.0001)
   return a.clone().lerp(z,.5).addScaledVector(pole.normalize(),sqrt(max(.00003,r*r-d*d*.25)))
 }
 const up=V(0,1,0),axis=V(...(fit.steeringAxis??fit.wheelAxis??[0,.30774,-.95147])).normalize()
 const H=V(...(fit.hinge??fit.frontHinge??[.847,.72,.88])),wheel=V(...(fit.steering??[.388,.981,.545]))
 const seat=V(...(fit.seat??[.392,.57,.083]))
 const outside=V(...(fit.outer??[.898,.886,-.007])),inside=V(...(fit.inner??[.678,.79,.310]))
 const roof=fit.roof??(fit.height??1.55)-.16, sill=fit.sill??.338, floor=fit.floor??.307
 const gripX=fit.innerX??Math.min(inside.x-.055,H.x-.226)
 const edgeZ=fit.edgeZ??outside.z-.19, rimR=fit.wheelRadius??.15
 const endZ=Math.min(seat.z,wheel.z-.41),endX=seat.x
 const dx=outside.x-.898,dz=outside.z+.007,dy=seat.y-.57
 const stepX=Math.max(dx, (fit.width??1.88)/2-.94)
 const aperture=clip(roof-1.385,-.15,.32),maxOpen=fit.frontDoor??67
 const footEnd=fit.toeZ!=null?Math.min(wheel.z+.28,fit.toeZ-.204):wheel.z+.27
 const reachZ=inside.z-.31-(endZ-.083)
 const hingeLift=clip((sill-.32)*.58,0,.12)
 const edgeH=clip(outside.y+.022,.84,1.10)
 const openDx=(outside.x+.068-H.x)*cos(maxOpen*PI/180)-(edgeZ-H.z)*sin(maxOpen*PI/180)+H.x-1.885
 const steerBasis=V(0,-axis.z,axis.y).normalize()
 const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 const door=t=>maxOpen*PI/180*smooth((t-.30)/.17)*(1-smooth((t-.84)/.16))
 const stats=root.userData.rider={triangles:idx.length/3+6,draws:2,hands:[],feet:[],hip:[],head:[]}
 // Monotone piecewise cubic trajectory. The pelvis starts at walking speed,
 // slows during the grasp and turns in towards the cushion below the roof rail.
 function track(rows){
   const n=rows.length-1
   const slope=(i,j)=>(rows[i+1][j]-rows[i][j])/(rows[i+1][0]-rows[i][0])
   const tangent=rows.map((r,i)=>r.map((v,j)=>{
     if(i===0)return slope(0,j)
     if(i===n)return 0
     const a=slope(i-1,j),c=slope(i,j)
     return a*c<=0?0:2*a*c/(a+c)
   }))
   return t=>{
     let i=0
     while(i<n-1&&t>rows[i+1][0])i++
     const a=rows[i],c=rows[i+1],h=c[0]-a[0],u=clip((t-a[0])/h)
     return a.slice(1).map((v,k)=>lerp(v,c[k+1],smooth(u))+u*(1-u)*h*((1-u)*tangent[i][k+1]-u*tangent[i+1][k+1]))
   }
 }
 // t, hip x/y/z, torso pitch, yaw, roll, head counterturn
 const spine=track([
   [0,1.337,.904,-1.777,.041,-.016,0,-.085],
   [.147,1.317,.906,-.913,.041,-.11,0,-.3],
   [.22,1.32,.9,-.49,.087,-.49,.012,-.21],
   [.30,1.318,.876,-.485,.304,-.873,.084,-.07],
   [.35,1.337,.881,-.413,.24,-.461,.08,-.12],
   [.406,1.476,.87,-.182,.164,.059,.051,-.27],
   [.47,1.46,.871,.055,.115,.24,.051,-.49],
   [.524,1.322,.754,.108,.435,-.22,.425,-.59],
   [.56,1.198,.729,.117,.54,-.24,.758,-.34],
   [.607,1.035,.705,.15,.446,-.14,.77,-.15],
   [.667,.781,.703,.142,.244,.082,.665,.02],
   [.712,.575,.674,.132,.225,.222,.464,.033],
   [.76,.461,.649,.117,.316,.346,-.016,.235],
   [.837,.463,.649,.106,.326,.346,-.458,.415],
   [.878,.433,.649,.096,.276,.247,-.317,.493],
   [.945,.394,.649,.083,-.083,.077,-.054,.226],
   [1,.392,.649,.083,-.160,0,0,0]
 ])
 // Descending t: return to the door, release the pull, lead with the eyes,
 // pivot away on the planted foot and walk forward towards the rear of the bay.
 const departure=track([
   [0,1.336,.904,-1.56,.041,3.231,0,-.053],
   [.064,1.429,.906,-1.097,.052,3.31,-.012,-.079],
   [.128,1.574,.899,-.746,.069,2.734,.015,.36],
   [.186,1.498,.891,-.518,.071,1.556,.022,.438],
   [.239,1.37,.898,-.495,.073,.404,.022,.44],
   [.271,1.332,.889,-.489,.181,-.522,.073,.315],
   [.30,1.318,.876,-.485,.304,-.873,.084,-.07]
 ])
 let previous=[]
 function pose(phase,steeringWheelRadians=0,actualDoorRad,exiting=false){
   const t=clip(phase),angle=actualDoorRad??door(t)
   if(previous[0]===t&&previous[1]===steeringWheelRadians&&previous[2]===angle&&previous[3]===exiting)return root
   previous=[t,steeringWheelRadians,angle,exiting]
   const e=(a,c)=>smooth((t-a)/(c-a))
   const held=pt=>pt.sub(H).applyAxisAngle(up,-angle).add(H)
   // Handle measurements refer to the grip surface, not the centre of a palm.
   const outer=held(V(outside.x+.032,outside.y+.009,outside.z-.008))
   const pull=held(V(inside.x-.051,inside.y,inside.z))
   const away=exiting&&t<.30
   const walking=away?1-e(.118,.225):1-e(.16,.22)
   const cycle=away?PI*(1-t/.064):t*3*PI/.22
   const brace=e(.49,.614)*(1-e(.694,.785))
   const slide=e(.52,.742),sit=e(.657,.78),reach=(away?e(.254,.30):e(.22,.30))*(1-e(.369,.414)),close=e(.748,.838)*(1-e(.944,1))
   let [x,y,z,pitch,yaw,roll,watch]=(away?departure:spine)(t)
   const seated=e(.531,.750),stepShift=e(.331,.459)*(1-e(.468,.625))
   const vertical=e(.463,.641)
   x+=lerp(stepX,endX-.392,seated)+.45*stepShift*(openDx-stepX)
   z+=lerp(dz,endZ-.083,e(.372,.691))+.39*reachZ*close
   y+=dy*vertical+.26*hingeLift*brace
   // Low sedans require more bend, high roof rails permit a more upright entry.
   const dip=clip(aperture-.82*dy,-.087,.19)
   roll-=dip*.86*brace; pitch-=dip*.29*brace
   roll+=.08*close*clip(reachZ/.12)
   pitch+=.14*close*clip(reachZ/.10)
   // Move clear of the swept rear edge while the door starts opening.
   const aside=e(.308,.398)*(1-e(.421,.472))
   x+=aside*(.145+.3*clip(H.z-.925,0,.14));z-=aside*.125
   z-=.040*e(.478,.523)*(1-e(.56,.64))
   yaw-=clip((outside.z+.007)*.64,-.12,.12)*reach
   // Lean into the inside pull instead of stretching the wrist.
   // Turn the upper body to place the shoulder ahead of the ribs during
   // the door pull. This keeps the hair away from the sloped A-pillar.
   const pullTurn=e(.695,.767)*(1-e(.875,.982))
   const crouch=clip((1.46-roof)/.137)
   yaw=lerp(yaw,-.462,pullTurn*crouch)
   roll=lerp(roll,-.066,pullTurn*crouch)
   pitch=lerp(pitch,.185,pullTurn*crouch)
   watch+=.43*pullTurn*crouch
   if(close>0){
     const shoulder=V(.166,.361,.003).applyEuler(new T.Euler(pitch,yaw,roll,'YXZ')).add(V(x,y,z))
     const to=pull.clone().sub(shoulder),d=to.length()
     const armSpan=.656+.057*crouch
     if(d>armSpan){
       const f=clip((d-armSpan)/d,0,.32)*smooth(close)
       x+=to.x*f;z+=to.z*f;y+=clip(to.y*f,-.026,.026)
     }
   }
   const turnOut=away?1-e(.175,.296):0,gaitYaw=turnOut*yaw
   const hip=V(x+.014*sin(cycle)*walking*(away?-1:1),y-.013*cos(cycle*2)*walking,z)
   // Follow the curved side aperture with a smooth waist drop.
   const guide=V(0,.624,.032).applyEuler(new T.Euler(pitch,yaw+.038*cos(cycle)*walking,roll,'YXZ')).add(hip)
   const clear=e(.439,.55)*(1-e(.727,.867))
   const ceiling=roof-.171+.055*smooth((H.x-.09-guide.x)/.3)
   hip.y-=Math.max(0,guide.y-ceiling)*clear
   const coat=b.coat
   coat.position.copy(hip);coat.rotation.set(pitch,yaw+.038*cos(cycle)*walking,roll,'YXZ')
   b.pelvis.position.copy(hip);b.pelvis.rotation.set(pitch*.21,yaw*(.402+.598*turnOut),0,'YXZ')
   const body=(x,y,z)=>V(x,y,z).applyQuaternion(coat.quaternion).add(hip)
   const head=b.face
   head.position.copy(body(0,.624,.032))
   head.position.z-=.027*crouch*e(.675,.727)*(1-e(.827,.93))
   head.rotation.set(.058*walking+.254*reach+.4*brace+.097*close+.04*sit,yaw+watch,roll*.42,'YXZ')
   stats.hip=hip.toArray();stats.head=head.position.toArray();stats.reach=0;stats.pull=0
   contact(2,hip.x-.05,hip.z,.461,.521,0,.34*(1-slide))
   for(let j=0;j<2;j++){
     const inner=j===0,s=inner?-1:1
     // Alternating planted feet. Inside foot clears the sill before the pelvis
     // moves sideways. The second foot follows as the driver sits back.
     const start=inner?.49:.654,end=inner?.71:.832
     let lift=0
     const foot=V(1.337+s*.089,.0795,inner?-1.978:-1.562)
     function step(a,c,u,v,h=.073){
       const f=e(a,c)
       foot.x=lerp(foot.x,u,f);foot.z=lerp(foot.z,v,f)
       lift+=h*sin(PI*f)
     }
     if(inner){
       step(0,.073,1.221,-1.116);step(.147,.22,1.205,-.379,.06)
       step(.392,.482,1.188,.111,.064)
     }else{
       step(.073,.147,1.407,-.695);step(.30,.392,1.577,-.327,.055)
       step(.41,.531,1.296,.041,.063)
     }
     if(away){
       lift=0
       if(inner){
         step(.295,.241,1.417,-.392,.035)
         step(.186,.128,1.662,-.922,.064)
         foot.x+=.186*sin(PI*e(.186,.128))
         step(.064,0,1.378,-1.77,.067)
       }else{
         step(.241,.186,1.449,-.709,.046)
         step(.128,.064,1.294,-1.31,.076)
       }
     }
     foot.x+=stepX+(inner?0:.48)*(openDx-stepX)*e(.30,.408)
     foot.z+=dz
     const cross=e(start,end),sweep=sin(PI*cross)
     foot.y+=lift
     foot.lerp(V(endX+s*.111,floor+.095,footEnd+(inner?.013:-.035)),cross)
     foot.y+=sweep*((inner?.322+.295*(1-cross)*(1-cross):.299)+hingeLift)
     foot.z+=sweep*(inner?-.115:-.029)
     const joint=hip.clone().add(V(s*.091,0,0).applyAxisAngle(up,gaitYaw))
     const pole=V(s*(.03+.125*sit+(away?.29*e(.068,.126)*(1-e(.157,.201)):0))-.22*reach-(inner?.21:.145)*sweep,.28*slide+(inner?.27:.69)*sweep,1).applyAxisAngle(up,gaitYaw)
     // Lift the outside knee to the side of the steering rim, then plant the shoe.
     if(!inner)pole.x+=.69*sweep
     else pole.x-=.044*e(.698,.731)*(1-e(.738,.76))
     const knee=link(joint,foot,pole,.432-.0105*slide)
     align(b['thigh'+s],joint,knee,.432);align(b['shin'+s],knee,foot,.425)
     const boot=b['shoe'+s]
     let toe=-.39*reach-(inner?.17:.31)*sweep+s*.058
     if(away)toe=inner?
       -.448+.97*e(.295,.235)+.47*e(.235,.186)+1.884*e(.186,.128)+.26*e(.092,.01):
       -.332+.49*e(.289,.241)+1.835*e(.241,.186)+.877*e(.189,.133)+.435*e(.128,.064)
     boot.position.copy(foot);boot.rotation.set(2.11*lift-.19*sweep-.215*cross,toe,0,'YXZ')
     stats.feet[j]=foot.toArray()
     contact(j,foot.x+.042*sin(toe),foot.z+.042*cos(toe),.145,.304,toe,.8*(1-cross)*clip(1-lift*13-.91*sweep))
     const shoulder=body(.166*s,.361,.003)
     if(!inner&&close>0){
       const f=pull.clone().sub(shoulder),r=f.length()
       if(r>.655)shoulder.addScaledVector(f,smooth(close)*Math.min(.036,r-.655)/r)
     }
     const swing=-s*.337*cos(cycle)*walking
     const grip=V(s*.238,shoulder.y-hip.y-(.615+.029*walking)*cos(swing),.061+.54*sin(swing))
       .applyAxisAngle(up,gaitYaw).add(hip)
     const rim=V(s*.94,0,0).addScaledVector(steerBasis,.340).normalize().multiplyScalar(rimR)
       .applyAxisAngle(axis,clip(steeringWheelRadians,-.67,.67)).add(wheel)
     if(inner){
       grip.lerp(shoulder.clone().add(V(-.083,-.563,-.087).applyAxisAngle(up,gaitYaw)),(away?e(.232,.289):e(.17,.276))*(1-e(.41,.505)))
       const support=e(.468,.688)
       grip.lerp(rim,support)
       grip.y+=.177*sin(PI*support);grip.z+=.075*sin(PI*support)
     }else{
       grip.lerp(hip.clone().add(V(.227,.17,.363)),e(.443,.53))
       grip.lerp(outer,reach)
       // Wrap the wrist around the door's rear edge, then pull from inside.
       const wrap=e(.369,.409)*(1-e(.548,.607))
       if(wrap>0){
         const edgeGrip=held(V(lerp(outside.x+.068,gripX,e(.406,.464)),edgeH,edgeZ-.09+.171*e(.445,.506)))
         grip.lerp(edgeGrip,wrap)
       }
       grip.lerp(rim,e(.574,.723))
       // Keep the knuckles on the inner side while moving away from the trailing edge.
       if(t>.446 && t<.686){
         const normal=V(cos(angle),0,sin(angle))
         const clearance=grip.clone().sub(H).dot(normal)+H.x-gripX
         if(clearance>0)grip.addScaledVector(normal,-clearance*e(.446,.465))
       }
       grip.lerp(pull,close)
     }
     const to=grip.clone().sub(shoulder),length=to.length()
     if(length>.687)grip.copy(shoulder).addScaledVector(to,.687/length)
     if(!inner&&reach===1&&t<=.369)stats.reach=outer.distanceTo(grip)
     if(!inner&&close===1)stats.pull=pull.distanceTo(grip)
     const elbow=link(shoulder,grip,V(s*(.59+.3*reach-.236*brace-.324*walking-.4*sit),-.49-1.48*sit,-1-.25*reach-.534*brace).applyAxisAngle(up,gaitYaw),.334)
     const wrist=grip.clone().lerp(elbow,.187)
     align(b['sleeve'+s],shoulder,elbow,.30)
     align(b['arm'+s],elbow,wrist,.296)
     const palm=b['hand'+s];palm.position.copy(grip)
     palm.quaternion.setFromUnitVectors(up,wrist.clone().sub(grip).normalize())
     if(!inner && reach>0){
       const q=new T.Quaternion().setFromEuler(new T.Euler(-1.26,-angle,0,'YXZ'))
       palm.quaternion.slerp(q,reach)
     }
     stats.hands[j]=grip.toArray()
   }
   shadows.visible=t<.826;stats.draws=shadows.visible?2:1
   if(shadows.visible)for(const a of ['position','opacity'])shadowG.attributes[a].needsUpdate=true
   return root
 }
 function dispose(){
   root.removeFromParent();rig.dispose();geo.dispose();m.dispose();shadowG.dispose();shadeMat.dispose()
 }
 pose(0)
 return {root,pose,door,dispose}
}
