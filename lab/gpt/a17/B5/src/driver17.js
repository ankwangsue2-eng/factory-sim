/*
 * R17 driver, metres in the car frame (+Y up, +Z ahead). The caller owns the
 * clock, the actual door rotation and all interlocks. Reverse t to get out.
 * pose(t,side,doorRadians,steeringWheelRadians=0) returns the actor root.
 * seat, wheel, hinge, handle, pull use unsigned X; side is -1 or +1.
 * seat is the hip joint centre, NOT the bottom of the cushion.
 * Optional handleAt(side,radians) and pullAt(side,radians) return a signed
 * local point for compound door hinges. No car geometry is added here.
 */
function makeDriver17(T,carRoot,spec){
 const {abs,min,max,cos,sin,sqrt,PI,pow}=Math
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clip=(x,l=0,h=1)=>max(l,min(h,x))
 const lerp=(a,b,t)=>a+(b-a)*t,turn=2*PI
 const root=new T.Group();root.name='R17 valet driver';carRoot.add(root)
 const b={},bones=[],p=[],idx=[],col=[],ji=[],jw=[],palette=new Map()
 const suit=spec.jacketColor??0x253551,lapel=0x394e70,edge=0x1b2b42,white=0xfff8ec,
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
 mesh.name='R17 | driver';mesh.add(...bones);mesh.bind(rig,new T.Matrix4())
 mesh.frustumCulled=false;root.add(mesh)
 const shadowG=new T.BufferGeometry(),sv=new Float32Array(36),uv=[],sf=[],al=new Float32Array(12)
 for(let i=0;i<12;i+=4){uv.push(-1,-1,-1,1,1,1,1,-1);sf.push(i,i+1,i+2,i,i+2,i+3)}
 shadowG.setAttribute('position',new T.BufferAttribute(sv,3).setUsage(T.DynamicDrawUsage))
 shadowG.setAttribute('opacity',new T.BufferAttribute(al,1).setUsage(T.DynamicDrawUsage))
 shadowG.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shadowG.setIndex(sf)
 const shadeMat=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'attribute float opacity;varying vec3 contact17;void main(){contact17=vec3(uv,opacity);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 contact17;void main(){float q=dot(contact17.xy,contact17.xy);gl_FragColor=vec4(.035,.05,.076,contact17.z*max(0.,exp(-4.*q)-.018));}'})
 const shadows=new T.Mesh(shadowG,shadeMat);shadows.frustumCulled=false;shadows.name='R17 | contacts';root.add(shadows)
 function contact(i,x,z,w,d,yaw,a){
   const c=cos(yaw),s=sin(yaw)
   for(let j=0;j<4;j++){
     const u=j>1?w:-w,v=(j===1||j===2)?d:-d,k=i*4+j
     sv[k*3]=x+u*c+v*s;sv[k*3+1]=.029;sv[k*3+2]=z+v*c-u*s;al[k]=a
   }
 }
 const sidePoint=(a,s)=>V(abs(a[0])*s,a[1],a[2]),up=V(0,1,0)
 const h=spec.handle,seat=spec.seat,wheel=spec.wheel
 const radius=spec.wheelRadius??.167
 const steeringAxis=V(...(spec.steerAxis??[0,-.29,.957])).normalize()
 const width=spec.width??(max(abs(h[0]),abs(spec.hinge[0]))*2+.12)
 const metrics=root.userData.driver17={triangles:idx.length/3+6,draws:2,reach:0,hip:[],hands:[[],[]],feet:[[],[]]}
 function carriedPoint(sign,angle,local){
   const ax=sidePoint(spec.hinge,sign),pt=sidePoint(local,sign)
   const axis=spec.axis?V(...spec.axis):V(0,-1,0)
   // Under X reflection the rotation axis is an axial vector.
   axis.y*=sign;axis.z*=sign
   return pt.sub(ax).applyAxisAngle(axis.normalize(),angle).add(ax)
 }
 const rear=(spec.hull3||spec.hull||[]).reduce((z,p)=>min(z,p[p.length-1]),Infinity)
 function doorPoint(sign,angle,inside){
   const fn=inside?spec.pullAt:spec.handleAt
   if(fn){
     const a=fn(sign,angle)
     if(a)return a.isVector3?a.clone():V(...a)
   }
   return carriedPoint(sign,angle,inside&&spec.pull?spec.pull:h)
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
 let previous=[]
 function pose(t,side=1,angle=0,steeringWheelRadians=0){
   side=side<0?-1:1;t=clip(t);angle=abs(angle)
   if(previous[0]===t&&previous[1]===side&&previous[2]===angle&&previous[3]===steeringWheelRadians)return root
   previous=[t,side,angle,steeringWheelRadians]
   const ease=(a,z)=>{const f=clip((t-a)/(z-a));return f*f*(3-2*f)}
   const walking=1-ease(.177,.259),phase=turn*t/.194
   const lifted=abs(spec.axis?.[0]??0)>.34
   // Dihedral and scissor doors rise past shoulder height. Take a short
   // step backwards and release the handle as the gas spring takes over.
   const reach=lifted?1-ease(.362,.426):1
   const retreat=lifted?ease(.316,.391)*(1-ease(.468,.548)):0
   const grasp=ease(.20,.31)*(1-ease(.462,.545))
   const turnAway=clip(angle/.99)*grasp
   const swingOut=clip((angle-.39)/.73)*grasp
   const brace=ease(.46,.574)*(1-ease(.595,.755))
   const slide=ease(.535,.699),sit=ease(.47,.685-(spec.sitLead??0)),settle=ease(.614,.76)
   const close=(lifted?ease(.836,.896):ease(.678,.78))*(1-ease(.916,.996))
   const hand=doorPoint(side,angle,false),pull=doorPoint(side,angle,true)
   const walkX=max(abs(h[0])+.368,width*.5+.286),walkZ=h[2]-.22
   const endX=walkX+.035
   const sway=.015*sin(phase)*walking
   const hop=.016*abs(sin(phase))*walking
   const approach=clip(t/.242)
   const z=lerp(walkZ-1.02,walkZ,approach)-.043*ease(.318,.439)+.314*swingOut*(lifted?0:1)-.199*retreat
   const squat=clip( .787-h[1],0,.23 )*.59
   const hip=V(side*lerp(walkX+sway+.097*swingOut+.096*retreat,abs(seat[0]),slide),
        lerp(.911+hop-(.049+squat)*grasp,seat[1],sit),
        lerp(z,seat[2],ease(.474,.695))-.155*brace)
   const yaw=-side*(1.148*grasp-1.147*turnAway+.281*brace-.21*close)+.054*cos(phase)*walking
   const room=(spec.roofY??(seat[1]+.795))-seat[1]
   const recline=-(spec.seatLean??clip(.232+(.78-room)*1.9,.207,.51))
   const torsoFit=clip((room-.176)/(.623*cos(recline)+.032*sin(-recline)),.866,.997)
   const clear=ease(.573,.636)*(1-ease(.671,.727))*clip((.528-wheel[2]+seat[2])*.98,0,.186)
   const pitch=.033*walking+(.394+.31*squat)*grasp+.167*turnAway+.811*brace+recline*settle-clear
   const coat=b.coat
   coat.position.copy(hip);coat.rotation.set(pitch,yaw,side*(.089*grasp-.26*turnAway+.202*brace-.133*close),'YXZ')
   coat.scale.y=lerp(1,torsoFit,sit)-(spec.doorDrop??0)*ease(.555,.60)*(1-ease(.719,.77))
   b.pelvis.position.copy(hip)
   b.pelvis.rotation.set(pitch*.21,yaw*.402,0,'YXZ')
   const bodyPoint=(x,y,z)=>V(x,y*coat.scale.y,z).applyQuaternion(coat.quaternion).add(hip)
   const head=b.face
   const tuck=(spec.railDrop??0)*ease(.631,.688)*(1-ease(.711,.756))
   const neck=bodyPoint(0,.624-tuck,.032)
   const gap=max(0,neck.y+.175-(spec.roofY??(seat[1]+.795)))
   const duck=clip((width*.5+.035-abs(neck.x))/.20)*gap
   if(duck>0){
     const bend=min(.128,duck)
     coat.scale.y*=1-.8*bend
     neck.copy(bodyPoint(0,.624-.62*bend-tuck,.032+.039*brace))
   }
   head.position.copy(neck)
   head.rotation.set(.058*walking+.303*grasp+.41*brace+.051*settle,yaw+side*(-.034*grasp+.63*swingOut-.125*brace+.531*close),side*.047*brace,'YXZ')
   metrics.hip=hip.toArray();metrics.reach=0
   contact(2,hip.x-.05,hip.z,.469,.528,0,.39*(1-slide))
   for(const s of [-1,1]){
     const inner=s===-side,j=s<0?0:1
     const crossed=inner?ease(.487,.681):ease(.594,.765)
     const sweep=sin(PI*crossed)
     const stance=inner?ease(.271,.341):ease(.35,.467)
     // Contact points are constant through each support phase.
     const stepA=inner?ease(0,.101):ease(.099,.199),stepB=inner?ease(.193,.25):0
     const stepZ=walkZ-1.02+(inner?-.105:.146)+(inner?.706:.797)*stepA+.531*stepB-.043*stance
     const foot=V(side*lerp(walkX,endX,stance)+s*.102,.091,stepZ)
     const rotate=inner?0:stance
     // Keep the outside foot planted until the inner arm and the seat take
     // the load. Outside heel lifts only once the body is supported.
     const follow=inner?0:ease(.595,.68)
     foot.z=lerp(foot.z,min(walkZ+.238,seat[2]-.282),rotate)+.177*follow
     foot.x-=side*(.041*rotate+.138*follow)
     const lift=sin(PI*stepA)+.78*sin(PI*stepB)+.64*sin(PI*stance)+.36*sin(PI*follow)
     foot.z-=.135*retreat;foot.x+=side*.061*retreat;foot.y+=.091*lift
     const heelY=spec.ankleY??clip(seat[1]-.112,.312,.32)
     foot.lerp(V(side*abs(seat[0])+s*.117,heelY,seat[2]+(inner?.678:.642)),crossed)
     foot.y+=sweep*max(.26,(spec.sillY??.349)+.024)
     foot.z+=sweep*(inner?.002:.079)
     const joint=hip.clone().add(V(s*.091,0,0))
     const pole=V(s*(.03+.13*settle)+side*((inner?.42:.18)*sweep-.4*grasp+.33*turnAway),.28*slide+(inner?.19:.929)*sweep,1)
     const knee=link(joint,foot,pole,.432)
     align(b['thigh'+s],joint,knee,.432);align(b['shin'+s],knee,foot,.425)
     const boot=b['shoe'+s],toe=side*(-.615*grasp+.47*turnAway-.483*sweep-.113*brace)+s*.074
     boot.position.copy(foot);boot.rotation.set(.21*lift-.42*sweep-.24*crossed,toe,0,'YXZ')
     metrics.feet[j]=foot.toArray()
     contact(j,foot.x+.042*sin(toe),foot.z+.042*cos(toe),.145,.304,toe,.811*(1-crossed)*clip(1-lift-.9*sweep))
     // The outer arm opens and closes the door. The inner arm reaches
     // the steering wheel first and supports the weight shift into the seat.
     const shoulder=bodyPoint(.166*s,.361,.003)
     const swing=-s*side*.511*cos(phase)*walking
     const grip=V(hip.x+s*.242,shoulder.y-.61*cos(swing),hip.z+.063+.55*sin(swing))
     // During a large turn feed the rim through the fingers rather than crossing both wrists.
     const wheelOffset=V(s*.94,.34*steeringAxis.z,-.34*steeringAxis.y)
     wheelOffset.normalize().multiplyScalar(radius).applyAxisAngle(steeringAxis,clip(steeringWheelRadians,-.67,.67))
     const rim=sidePoint(wheel,side).add(wheelOffset)
     if(inner){
       grip.lerp(shoulder.clone().add(V(-side*.105,-.562,-.04)),grasp)
       grip.lerp(rim,ease(.463,.636))
       const support=sin(PI*ease(.463,.636))
       grip.y+=.231*support;grip.z+=.086*support
     }else{
       grip.lerp(hip.clone().add(V(side*.229,.18,.407)),ease(.419,.551))
       grip.lerp(hand,grasp*reach)
       // Let go and take the wrist behind the actual trailing edge of the
       // opening door before reaching across its inside face.
       const wrap=lifted?0:ease(.463,.509)*(1-ease(.556,.616))
       if(wrap>0){
         const z=Number.isFinite(rear)?rear-.105:h[2]-.387
         const release=carriedPoint(side,angle,[abs(h[0])+.046-.327*ease(.502,.546),h[1]+.076,z])
         release.y-=.118*clip((.91-angle)/.468)
         grip.lerp(release,wrap)
       }
       grip.lerp(rim,ease(.546,.709))
       grip.lerp(pull,close)
     }
     const to=grip.clone().sub(shoulder),length=to.length()
     if(length>.687)grip.copy(shoulder).addScaledVector(to,.687/length)
     if(!inner&&grasp*reach>.999)metrics.reach=hand.distanceTo(grip)
     const elbow=link(shoulder,grip,V(s*(.59+.6*grasp-.774*brace),-.49-1.48*settle,-1-.25*grasp-.534*brace),.334)
     const wrist=grip.clone().lerp(elbow,.187)
     align(b['sleeve'+s],shoulder,elbow,.3)
     align(b['arm'+s],elbow,wrist,.296)
     const palm=b['hand'+s]
     palm.position.copy(grip)
     palm.quaternion.setFromUnitVectors(up,wrist.clone().sub(grip).normalize())
     metrics.hands[j]=grip.toArray()
   }
   shadows.visible=t<.766;metrics.draws=shadows.visible?2:1
   if(shadows.visible)for(const a of ['position','opacity'])shadowG.attributes[a].needsUpdate=true
   return root
 }
 function dispose(){
   root.removeFromParent();rig.dispose();geo.dispose();m.dispose();shadowG.dispose();shadeMat.dispose()
 }
 pose(0,1,0)
 return {root,pose,dispose}
}

