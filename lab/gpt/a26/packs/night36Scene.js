// 세부 동작은 Motions30 E에서 뽑는다. 손의 실제 접촉점을 원점으로 소품을 놓는다.
;(function(G){
'use strict'
const {sin,cos,PI,max,min,hypot,abs}=Math,cap=x=>min(1,max(0,x)),ease=x=>(x=cap(x),x*x*(3-2*x))
const pin=at=>({at,weight:1,reach:.12}),mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const ink=0x203443,metal=0xb3bfc4,wood=0xb88550,paper=0xf6f1e1,sage=0x568d80,red=0xbd503b
function pose(q,h=1.7,sex='M'){
 const M=G.Motions30,c=q.c,u=q.u,a=G.Night36.actions[c],dur=M.info[a.clip].duration
 const lift=sin(PI*u),w=sin(PI*2*u),rise=ease(u*3)*ease((1-u)*3),out=ease((u-.12)/.33),back=ease((.88-u)/.33)
 let R=[-.16,1.02,.34],L=[.18,.98,.29],look=[0,1,.45]
 if(['봉인','수령'].includes(c)){
   if(c==='봉인'){R=[-.155,1.025,.305+.155*out*back];L=[.20,.96,.18]}
   else{L=[.155,1.025,.305+.155*out*back];R=[-.20,.96,.18]}
 }else if(c==='순찰'||c==='태그'){
   R=[-.182,1.01,.31];L=c==='태그'?[.17,1.085,.30+.125*lift]:[.22,.92,.23];look=c==='태그'?L:[0,1.19,2.4]
 }else if(c==='인사'||c==='배웅'||c==='개점'){
   R=[-.04,.92,.238];L=[.038,.94,.238];look=[0,1.62-.67*lift,.95]
 }else if(c==='유리'){
   R=[-.185+.13*sin(4*PI*u),1.10+.128*cos(6*PI*u),.394];L=[.19,.952,.21];look=R
 }else if(c==='청소'||c==='적재'){
   R=c==='적재'?[-.21,1.006,.298]:[-.209,.955,.327];L=[-R[0],R[1],R[2]];look=[0,.57,1.5]
 }else if(c==='영화'){
   R=[-.12,1.077,.29+.07*w];L=[.055,.94,.372+.07*w];look=[.18,.1,.9]
 }else if(c==='옷'||c==='탈의'){
   R=[-.163,1.003+.175*rise,.263+.138*rise];L=[.163,R[1],R[2]];look=[0,1.17,.45]
 }else if(c==='출입'||c==='퇴근'||c==='소등'){
   R=[-.162,1.034,.253+.171*rise];L=[.22,.912,.12];look=R
 }else if(c==='인계'||c==='안내'){
   R=[-.139,1.096+.105*lift,.229];L=[.18,.926,.17];look=[0,1.47,.86]
 }else if(c==='가격'||c==='돈통'||c==='진열'||c==='덮개'){
   R=[-.135-.10*w,1.033+.042*lift,.338+.059*lift];L=[.164+.09*w,1.018,.338];look=R
 }else if(c==='시식'||c==='조리'){
   R=[-.21,1.006,.339];L=[.21,1.006,.339]
 }else{
   R=[-.104+.035*lift,1.063+.032*w,.32];L=[.133,1.06,.31]
 }
 // 출입구를 통과하는 후반 보행은 Day33이 맡는다. 정지 자세 구간만 사용한다.
 const phase=({access30:.598,holdOpen30:.46,passCart30:.30,sofa30:.04})[a.clip]||1
 let o=M.sample(a.clip,dur*u*phase,{height:h,sex,walk:true,targets:{R:pin(R),L:pin(L),look}})
 return o
}
function garment(g,x,y,z,cloth){
 const {box}=g
 box(cloth,x,y,z,.334,.37,.066)
 for(let d of [-1,1]){
  box(cloth,x+d*.189,y+.028,z,.082,.335,.067,0,0,d*.205)
  box(0xf3d9aa,x+d*.042,y+.128,z+.036,.035,.126,.011,0,0,-d*.49)
 }
 for(let i=0;i<3;i++)box(0xe8c38d,x,y+.01-i*.054,z+.036,.012,.012,.01)
}
function objects(q,o){
 const R=o.hands.R.contact,L=o.hands.L.contact,M=mix(R,L,.5),[x,y,z]=R,c=q.c,u=q.u
 const g=G.Supply33.shapes(),{box,tube,bar,ball}=g
 const radio=(x,y,z)=>{
  box(ink,x,y,z,.059,.126,.044);bar(ink,[x-.02,y+.043,z],[x-.02,y+.133,z],.005)
  box(sage,x,y+.03,z-.023,.045,.023,.004)
 }
 if(c==='인계'||c==='안내')radio(x,y,z)
 if(c==='청소'||c==='적재'){
   const load=c==='적재'
   bar(ink,R,L,.018)
   for(let d of [-1,1]){
    bar(metal,[d*.209,.955,.327],[d*.209,.28,.66],.014)
    for(let z1 of [.5,.858]){
     tube(ink,d*.199,.076,z1,.073,.048,0,PI/2);tube(metal,d*.199,.076,z1,.031,.052,0,PI/2)
    }
   }
   box(ink,0,.174,.676,.462,.085,.51)
   box(load?0x475965:0x117572,0,.396,.685,.437,.378,.457)
   box(load?wood:0xb4dcd3,0,.591,.686,.455,.04,.474)
   if(!load){box(metal,0,.045,.994,.548,.055,.115);box(0x6c9ba7,0,.023,.99,.494,.044,.135);tube(0xe8b652,.108,.639,.57,.052,.062)}
   else {box(wood,0,.696,.687,.411,.164,.351);box(paper,0,.779,.687,.057,.005,.349)}
 }
 if(c==='유리')box(0x67bac1,x,y,z+.008,.136,.148,.017,0,0,.21*sin(PI*4*u))
 if(c==='출입'||c==='퇴근'||c==='가격'||c==='소등'){
   box(paper,x,y,z,.086,.054,.007);box(c==='가격'?red:sage,x,y+.011,z-.005,.079,.013,.004)
   for(let j=0;j<6;j++)box(ink,x-.03+.009*j,y-.011,z-.005,.004,.014,.003)
 }
 if(c==='탈의'||c==='옷')garment(g,M[0],M[1]-.149,M[2],c==='옷'?0x994e43:ink)
 if(c==='시식'||c==='조리'||c==='진열'){
   const [X,Y,Z]=M
   box(0xd7c1a3,X,Y,Z,.427,.027,.256)
   for(let j=-1;j<=1;j++)for(let i of [-1,1]){
    const a=X+j*.114,b=Z+i*.056
    if(c==='진열'){box(j===1?0x618881:wood,a,Y+.071,b,.084,.115,.082);box(paper,a,Y+.076,b-.043,.058,.021,.004)}
    else{tube(paper,a,Y+.033,b,.043,.038);ball(j===0?red:0xeac063,a,Y+.055,b,.066,.043,.069)}
   }
 }
 if(c==='점검'||c==='조회'||c==='교대'||c==='교번'){
   box(ink,...M,.254,.024,.177,.47);box(0x88b6c1,M[0],M[1]+.012,M[2]+.005,.232,.005,.154,.47)
 }
 if(c==='돈통'){
   box(ink,M[0],M[1]-.035,M[2],.382,.076,.207)
   for(let i=-1;i<=1;i++)box(i?0xabc599:0xc2b192,M[0]+i*.11,M[1]+.014,M[2],.093,.016,.163)
 }
 if(c==='봉인'&&u<.5||c==='수령'&&u>=.5){
   const H=c==='봉인'?R:L
   box(0xe2bd78,...H,.156,.012,.102);box(red,H[0],H[1]+.008,H[2],.024,.008,.102)
 }
 if(c==='폐기'){ball(0x32454b,x,y-.23,z,.339,.441,.32);bar(ink,R,[x,y-.063,z],.026)}
 if(c==='분리'){box(wood,...M,.34,.08,.22);for(let j of [-1,1])box(0x315a4c,M[0]+j*.094,M[1],M[2],.022,.09,.228)}
 if(c==='덮개')box(0xd4d0bf,...M,L[0]-x+.044,.03,.239)
 if(c==='순찰'||c==='태그'){
   bar(ink,[x,y,z-.08],[x,y-.038,z+.118],.033)
   bar(metal,[x,y-.035,z+.10],[x,y-.05,z+.155],.045)
   bar(0xffe7a8,[x,y-.049,z+.158],[x,y-.05,z+.164],.041)
   if(c==='태그')box(0x273645,...L,.069,.116,.022)
 }
 if(c==='영화'){
   let a=mix(R,L,1+(L[1]-.045)/(R[1]-L[1]||.14))
   a=[min(.27,max(-.27,a[0])),.04,min(.99,max(.57,a[2]))]
   bar(metal,R,L,.014);bar(metal,L,a,.014);box(sage,...a,.408,.058,.142)
 }
 return g.list
}
// 매장별 전원을 하나의 전면 합성으로 처리한다. 화면 좌표를 바닥 평면으로 역투영한다.
function veil(T){
 const uniform={world:{value:new T.Matrix4()},elev:{value:0},base:{value:1},n:{value:0},boxes:{value:Array.from({length:32},()=>new T.Vector4())},power:{value:new Float32Array(32)},torch:{value:new T.Vector4(0,0,0,0)}}
 const geom=new T.PlaneGeometry(2,2),scene=new T.Scene()
 const vert='uniform mat4 world;uniform float elev;varying vec2 p;void main(){vec4 a=world*vec4(position.xy,-1.,1.);vec4 b=world*vec4(position.xy,1.,1.);vec3 org=a.xyz/a.w;vec3 dir=b.xyz/b.w-org;p=(org+dir*((elev-org.y)/(abs(dir.y)<.00001?-.00001:dir.y))).xz;gl_Position=vec4(position.xy,0.,1.);}'
 const frag='varying vec2 p;uniform int n;uniform vec4 boxes[32],torch;uniform float power[32],base;void main(){float f=base;for(int i=0;i<32;i++){if(i>=n)break;vec4 b=boxes[i];vec2 d=min(p-b.xy,b.zw-p);f=mix(f,power[i],smoothstep(-.23,.23,min(d.x,d.y)));}vec2 v=p-torch.xy;float along=dot(v,torch.zw);float e=abs(dot(v,torch.wz*vec2(1.,-1.)));float spot=smoothstep(.05,.42,along)*(1.-smoothstep(2.5,3.7,along))*(1.-smoothstep(.02,.12+.29*max(0.,along),e));gl_FragColor=vec4(mix(vec3(.019,.045,.099),vec3(1.,.85,.52),spot),mix((1.-f)*.80,.17,spot));}'
 const mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:uniform,transparent:true,depthTest:false,depthWrite:false})
 const mesh=new T.Mesh(geom,mat);mesh.frustumCulled=false;scene.add(mesh)
 function paint(R,camera,h,L,F,guards){
  const U=uniform
  U.base.value=L.base;U.elev.value=h+.45;U.n.value=0
  U.world.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
  for(let [id,regions] of F.zones||[]){
   let power=L.zones.find(x=>x.id===id)?.v??L.base
   for(const [x,y,X,Y]of regions){
    if(U.n.value>=32)break
    const i=U.n.value++
    U.boxes.value[i].set(260+x,18-Y,260+X,18-y);U.power.value[i]=power
   }
  }
  // The surveyed 11F A.고객 EV 1 entrance faces east at (286.3, -49.375).
  // This is the last region so neighbouring closed shops stay dark.
  if(L.deskBLD&&U.n.value<32){
   const i=U.n.value++
   U.boxes.value[i].set(266.42,-51.68,268.93,-48.93);U.power.value[i]=.68
  }
  if(L.lobbyBLD&&U.n.value<32){
   const i=U.n.value++
   U.boxes.value[i].set(286.31,-50.77,290.36,-47.92);U.power.value[i]=L.lobbyBLD
  }
  const g=guards.find(q=>q.c==='순찰'||q.c==='태그')
  if(g)U.torch.value.set(g.x,g.z,sin(g.yaw),cos(g.yaw));else U.torch.value.set(0,0,0,0)
  if(g||L.base<.999||L.zones.some(x=>x.v<.999))R.render(scene,camera)
 }
 return {paint,dispose(){mat.dispose();geom.dispose()},uniform}
}
// G62. West security room B23, directly opposite the north screen of
// the three at 268.58. Stand beside the existing chair, not on its seat.
function deskBLD(props,a,batch,j,m,h){
 const g=G.Supply33.shapes(),{tube,box,bar}=g,M=G.Motions30
 const q=a.trip33,pos=[q.x,h,q.z],u=cap((m-1508)/8),k=a.stature||1
 const rise=ease(u*7)*ease((1-u)*7)
 const watch=ease((u-.40)*18)*ease((.60-u)*18)
 const sip=(.5-.5*cos(PI*6*u))**2*(1-watch)
 const rest=[-.162,.838-h+.064,.399]
 let p=rest
 if(u>0&&u<1&&M){
  const lift=mix(rest,[-.075,(1.126+.187*sip)*k,(.273-.100*sip)*k],rise)
  const R=[lift[0]-.057,lift[1],lift[2]],L=[.15,(1.014+.08*watch)*k,.244]
  const o=M.sample('tray30',M.info.tray30.duration*u,{stature:k,walk:true,seed37:q.id,
    targets:{R:pin(R),L:pin(L),look:mix(lift,[0,1.22,.9],watch)}})
  M.write(batch,j,o,pos,q.yaw,a,ease(15*u)*ease((1-u)*15),false)
  // Anchor the sleeve to the solved palm. The rim cannot sink into the desk.
  const H=o.hands.R.contact
  p=mix(rest,[H[0]+.057,max(rest[1],H[1]),H[2]],rise)
 }
 const [x,y,z]=p
 tube(paper,x,y-.052,z,.046,.024)
 tube(0xba542e,x,y-.004,z,.055,.081)
 tube(ink,x,y+.01,z,.0555,.012)
 tube(paper,x,y+.043,z,.059,.015)
 tube(0x763b23,x,y+.052,z,.052,.005)
 // A small portion and the chopsticks follow the actual cup.
 const left=1-u
 for(let r=0;r<5;r++){
  const d=(r-2)*.012
  bar(0xe7bc65,[x+d,y+.054,z-.022],[x+d*.7,y+.054+.012*left,z+.022],.001+.003*left)
 }
 for(const v of [-1,1])bar(wood,[x+.035+v*.004,y+.055,z+.014],[x+.065+v*.005,y+.172,z+.046],.0025)
 props.add(g.list,pos,q.yaw)
 const led=G.Supply33.shapes()
 led.box(watch>.12?0xf6bd60:0x67a990,268.525,1.293,-51.155,.004,.008,.062)
 props.add(led.list)
}

// 건물 G8 조회 · G9 켜기 · G61 깜짝. 손 자리는 몸 앞 m(오른쪽 -x), 물건은 풀린 손바닥에 놓음.
function crewBLD(props,a,batch,j,q,h){
 const M=G.Motions30,u=q.uBLD,k=a.stature||1,on=(l,r,w=.05)=>ease((u-l)/w)*ease((r-u)/w)
 if(!M)return
 let R=[-.20,.90,.13],L=[.20,.90,.13],look=[0,1.42,1.4],clip='help30',lift=0
 const to=(r,l,w)=>{if(r)R=mix(R,r,w);if(l)L=mix(L,l,w)}
 if(q.sceneBLD==='esc'){
  const key=on(.08,.42,.07),see=on(.40,.70),good=on(.70,.92,.06)
  clip='tap30';R=[-.17,1.0,.24];L=[.22,.912,.14]
  to([-.10+.02*sin(12*PI*u),.86,.42],null,key);to([-.20,1.33,.33],null,good);
  look=mix(mix(look,[-.10,.84,.44],key),[-.9,1.75,1.3],see)
 }else if(q.sceneBLD==='meet'){
  const lead=q.mateBLD===0,talk=on(.05,.40),up=on(.86,.95,.03),hands=on(.70,.95,.05),beat=lead?.05*sin(26*PI*u):0
  if(lead){to([-.17,1.17+beat,.34],[.10,1.08,.27],talk);look=mix(look,[0,1.10,.3],talk*(.5+.5*sin(14*PI*u)))}
  else {to([-.05,.94,.21],[.05,.95,.21],talk);look=[0,1.42-.10*ease(sin(16*PI*u+q.mateBLD))*talk,1.4]}
  to([-.05,1.02,.52],[.12,.92,.16],hands*(1-up));to([-.17,1.86,.20],[.13,1.05,.2],up)
  look=mix(look,[0,1.0,.6],hands*(1-up))
 }else{
  const lit=1-ease((u-.30)/.02),jump=on(.24,.44,.025),sigh=on(.44,.60,.04),fix=on(.62,.92,.05)
  to([-.17,1.12,.36],null,lit);to([-.27,1.40,.24],[.27,1.42,.24],jump);to([-.21,1.0,.26],[.02,1.24,.17],sigh)
  to([-.15,1.36+.03*sin(18*PI*u),.50],[.15,1.36-.03*sin(18*PI*u),.50],fix)
  look=mix(mix([0,1.62,.8],[0,1.05,.6],sigh),[0,1.40,.7],fix);lift=-.22*jump+.17*fix
  clip='carry30'
 }
 const pos=[q.x+lift*sin(q.yaw),h,q.z+lift*cos(q.yaw)]
 const o=M.sample(clip,M.info[clip].duration*(.35+.1*u),{stature:k,walk:true,seed37:q.id,targets:{R:pin(R.map(v=>v*k)),L:pin(L.map(v=>v*k)),look:look.map(v=>v*k)}})
 // 허리 굽혀 인사하는 동안은 원래 인사 자세(salute38)가 나오게 손 자세를 놓음
 M.write(batch,j,o,pos,q.yaw,a,ease(u*18)*ease((1-u)*18)*(q.sceneBLD==='meet'?1-on(.40,.68,.03):1),false)
 const g=G.Supply33.shapes(),[x,y,z]=o.hands.R.contact
 if(q.sceneBLD==='esc'){
  // 열쇠 상자(발판 옆 기둥)와 열쇠. 불은 10:20 에 빨강에서 초록으로
  g.bar(metal,[x,y,z+.012],[x,y,z+.05],.006);g.box(0xe8b652,x,y,z+.006,.028,.036,.007)
 }else if(q.sceneBLD==='scare'){
  const [X,Y,Z]=u>.6?[-.19,.93,-.02]:[x,y,z]
  g.bar(ink,[X,Y,Z-.08],[X,Y-.02,Z+.118],.033);g.bar(metal,[X,Y-.018,Z+.10],[X,Y-.03,Z+.155],.045);g.bar(0xffe7a8,[X,Y-.03,Z+.158],[X,Y-.031,Z+.164],.041)
 }else if(q.mateBLD===0&&u<.42){
  const [l,b,d]=o.hands.L.contact
  g.box(ink,l,b+.012,d,.19,.012,.25,.35);g.box(paper,l,b+.02,d,.165,.004,.22,.35)
 }
 props.add(g.list,pos,q.yaw)
}

// A single phone remains in the visitor's hand, even on the approach.
// Motions30 supplies the palm after its fixed-length arm solve.
function photoBLD(props,a,batch,j,m,h){
 const q=a.trip33,M=G.Motions30
 if(!q?.cameraBLD||!M)return
 const pose=ease((m-891)/3)*ease((899-m)/2.7),click=G.MomBLD.wave(m-895,1.6)
 const R=mix([-.21,.893,.157],[-.068,1.338-.047*click,.345],pose)
 const L=mix([.2,.911,.127],[.068,1.338-.047*click,.345],pose)
 const o=M.sample('tablet30',.4*M.info.tablet30.duration,{walk:true,stature:a.stature||1,
  targets:{R:pin(R),L:pin(L),look:[0,1.372-.22*(q.salute38||0),.76]}})
 const origin=[q.x,h+q.lift,q.z]
 M.write(batch,j,o,origin,q.yaw,a,1,true)
 const g=G.Supply33.shapes(),[x,y,z]=o.hands.R.contact
 g.box(ink,x+.068,y,z,.145,.075,.012)
 g.box(0x607889,x+.068,y,z-.007,.126,.064,.002)
 g.box(click>.55?0xe8d29b:metal,x+.113,y+.018,z+.008,.015,.015,.005)
 props.add(g.list,origin,q.yaw)
}

function view(A,T,bodies){
 const N=A.night36,props=G.Supply33.view(T,bodies),shade=veil(T)
 const {shapes}=G.Supply33,tag=(p,a,c)=>{let g=shapes();g.box(ink,.17,1.085,.474,.121,.146,.042);g.box(c,.17,1.10,.451,.073,.046,.006);g.bar(metal,[.17,.02,.485],[.17,1.07,.485],.017);return g.list}
 function draw(k,m,batch,draw,h,visible){
   props.start()
   if(k==='OUT'&&G.MomBLD){
    for(let j=0;j<draw.length;j++)photoBLD(props,draw[j],batch,j,m,h)
    props.end();return
   }
   const f=N.F[k]
   if(!f){props.end();return}
   for(let j=0;j<draw.length;j++){
     const a=draw[j],q=a.trip33
     if(q?.deskBLD){deskBLD(props,a,batch,j,m,h);continue}
     if(q?.poleBLD){ // 켜기 열쇠함: 직원이 걸어오는 동안부터 돌아갈 때까지 줄 옆에 서 있음
      const g=shapes(),[x,z,r]=q.poleBLD
      g.box(ink,-.10,.86,.45,.10,.15,.05);g.bar(metal,[-.10,0,.46],[-.10,.86,.46],.018);g.box(ink,-.10,.012,.46,.2,.024,.2);g.box(m>=620?0x78ffbb:0xe05a45,-.10,.905,.423,.05,.018,.005)
      if(visible(x,z))props.add(g.list,[x,h,z],r)
     }
     if(q?.sceneBLD){crewBLD(props,a,batch,j,q,h);continue}
     if(!q?.night36||!q.c||['식사','휴게','근무'].includes(q.c))continue
     const pos=[q.x,h+(q.lift||0),q.z],sex=G.STAFF6_DATA?.models?.[a.body6]?.sex||'M'
     const o=pose(q,(a.stature||1)*1.70,sex)
     G.Motions30.write(batch,j,o,pos,q.yaw,a,1,!!q.walk)
     if(q.c!=='적재'&&(q.c!=='옷'||q.u<.78))props.add(objects(q,o),pos,q.yaw)
   }
   const list=N.frame(m)[k]||[]
   if(f.clean&&f.clean.length===3&&list.some(v=>v.c==='유리')){
    // 고정 유리 칸막이와 닦는 천의 면을 동일한 좌표계로 유지한다. 닦는 동안에만(전에는 온종일 복도 한가운데 검은 ㄷ자 틀로 서 있었음, 12/27)
    const [x,z,theta]=f.clean,yaw=theta+PI/2
    if(visible(x,z)){
     const b=shapes()
     for(let i of [-1,1]){
      b.bar(metal,[i*.383-.13,.04,.413],[i*.383-.13,1.52,.413],.014)
      b.box(ink,i*.383-.13,.025,.413,.088,.047,.202)
     }
     for(let y of [.54,1.52])b.box(metal,-.13,y,.413,.77,.022,.022)
     b.box(0xb6dfe0,-.13,.596,.413,.76,.095,.008)
     b.box(0xc1dada,.189,1.294,.413,.015,.28,.005,.0,0,-.32)
     props.add(b.list,[x,h,z],yaw)
    }
   }
   if(m<420||m>=1200){
    for(let i of f.tags){
      const p=f.patrol[i],q=f.patrol[i+1];if(!q||!visible(p[0],p[1]))continue
      const yaw=Math.atan2(q[0]-p[0],q[1]-p[1]),checked=list.some(v=>v.c==='태그'&&v.tag===i&&v.u>.48)
      props.add(tag(p,yaw,checked?0x75ffae:0xdeb355),[p[0],h,p[1]],yaw)
    }
   }
   // 새 옷을 받침 위 공중에 따로 그리지 않음: 마네킹은 늘 옷을 입고 있어 빈 자리에 옷만 떠 보였음(6층 바닥의 검은 얼룩, 12/27)
   if(k==='1F')for(let line of Object.values(f.cards)){
    for(let [x,z,yaw] of line){
     if(!visible(x,z))continue
     const g=shapes(),active=list.some(v=>v.x===x&&v.z===z&&v.u>.38&&v.u<.72)
     g.bar(metal,[-.162,0,.463],[-.162,1.006,.463],.023)
     g.box(ink,-.162,1.034,.463,.126,.165,.062);g.box(active?0x78ffbb:0x80bfcd,-.162,1.084,.430,.093,.021,.006)
     props.add(g.list,[x,h,z],yaw)
    }
   }
   const w=N.freight.read(k,m)
   if(w&&visible(w.x,w.z)){
    const s=shapes()
    G.Supply33.trolley(s,0,0,0)
    s.box(0x354545,-.124,.37,0,.221,.403,.482);s.box(sage,.123,.37,0,.22,.403,.482)
    for(let i=0;i<3;i++)s.box(wood,.132,.586+i*.046,0,.204,.037,.38)
    s.box(0xdeb661,-.125,.592,0,.235,.027,.482)
    props.add(s.list,[w.x,h,w.z],w.yaw)
   }
   props.end()
 }
 // 불 끈 가게라도 안에 손님·직원이 있는 동안은 어둠막을 안 씌움. 다 나가면 3초 뒤 서서히 끔(12/27 장부 37: 16층 바에 손님이 앉은 채 남색 막이 덮여 안개 낀 듯 뿌옜음). 검사 tools/lights_open_check.cjs
 const seen37=new Map();let at37=0
 function lit(k,m,v){
  const list=G.People6?.live?.key===k&&G.Day33?.crowd?.(k,m)?G.People6.live.sim?.active:null,t=performance.now(),dt=min(1,(t-at37)/1000);at37=t
  for(const z of v.zones){
   if(z.v>=1||z.id===k)continue
   const box=N.F[k].zones.find(q=>q[0]===z.id)?.[1]||[],key=k+z.id,s=seen37.get(key)||{t:-1e9,e:-1}
   if(list?.some(a=>a.f?.key===k&&box.some(([x,y,X,Y])=>a.x>260+x&&a.x<260+X&&a.y>18-Y&&a.y<18-y)))s.t=t
   const on=t-s.t<3000?1:0;s.e=s.e<0?on:on?min(1,s.e+dt):max(0,s.e-dt*.5);seen37.set(key,s);z.v+=(1-z.v)*s.e
  }
 }
 function light(k,m,R,camera,h){
   if(k!=='OUT'&&N.F[k]){
    const v=N.lights(k,m)
    if(G.MomBLD&&k.endsWith('F')){
     const i=parseInt(k),w=G.MomBLD.light(i,m)
     if(m>=555&&m<620)v.base=.35+.55*w
     if(m>=1200&&m<1325&&!v.zones.some(z=>z.v===1))v.base=Math.max(.12,.58*w)
     if(i===1&&(m>=1270||m<540))v.deskBLD=true
     if(i===11&&m>=1200&&m<1459)v.lobbyBLD=w
    }
    lit(k,m,v)
    shade.paint(R,camera,h,v,N.F[k],N.frame(m)[k]||[])
   }
 }
 return {draw,light,props,shade,dispose(){props.dispose();shade.dispose()}}
}
// 녹음 파일 없이도 매일 영업표에 맞는 한국어 문장을 읽는다. 무음일 때도 안내문을 남긴다.
function sound(A){
 if(!G.document||!G.Audio)return
 const txt='오늘 매장 영업을 마쳤습니다. 식당가와 영화관을 이용하실 고객님은 야간 출입구를 이용해 주세요. 감사합니다.'
 const box=document.createElement('div'),notice=document.createElement('div'),button=document.createElement('button')
 box.id='night36-sound'
 box.style.cssText='position:fixed;bottom:max(12px,env(safe-area-inset-bottom));left:12px;z-index:720;max-width:min(340px,80vw);font:14px/1.5 system-ui;color:#f8ede0;pointer-events:none;'
 notice.setAttribute('role','status');notice.style.cssText='background:#0c221ee8;padding:12px 15px;border-left:3px solid #d7bb83;border-radius:6px;margin-bottom:8px'
 button.style.cssText='color:inherit;font:inherit;background:#0c221ed9;border:1px solid #c8b08487;border-radius:16px;padding:5px 13px;pointer-events:auto;cursor:pointer'
 notice.hidden=true;box.append(notice,button);document.body.append(box)
 const audio=new Audio('packs/night36.mp3?v='+(G.packV26?.('night36.mp3')||'37'));audio.preload='none';audio.volume=.3
 let on=false,played=-1,inWindow=false,speech
 function set(){button.textContent=on?'방송 끄기':'방송 듣기';button.setAttribute('aria-pressed',String(on))}
 function hush(){audio.pause();if(speech&&G.speechSynthesis?.speaking)G.speechSynthesis.cancel();speech=null}
 function sync(){
   const m=A.minute,id=Math.floor((A.now-240)/1440),now=m>=1200&&m<1236
   const message=now?(G.MomBLD?'♫  영업 마감  ·  ':'')+txt:G.MomBLD?.notice(m)||''
   inWindow=now
   if(notice.textContent!==message){notice.textContent=message;notice.hidden=!message}
   if(!now){if(played!==-1){hush();played=-1}return}
   if(!on||A.paused||document.hidden){if(!audio.paused)audio.pause();return}
   if(played!==id){
    played=id;audio.currentTime=0
    if(G.SpeechSynthesisUtterance&&G.speechSynthesis){
     speech=new SpeechSynthesisUtterance(txt);speech.lang='ko-KR';speech.rate=1.02;G.speechSynthesis.speak(speech)
    }
   }
   if(audio.paused&&!audio.ended)audio.play().catch(()=>{on=false;set()})
 }
 button.onclick=()=>{
   on=!on;set()
   if(!on){hush();played=-1;return}
   if(!inWindow){audio.muted=true;audio.play().then(()=>{audio.pause();audio.currentTime=0;audio.muted=false}).catch(()=>{audio.muted=false;on=false;set()})}
   sync()
 }
 set();sync()
 return {sync,dispose(){hush();box.remove()}}
}
G.Night36Scene={pose,objects,view,veil,sound}
if(typeof module==='object'&&module.exports)module.exports=G.Night36Scene
})(globalThis)
