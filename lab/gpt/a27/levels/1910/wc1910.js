 // 19.11 • Keep each bank against ONE long wall. Cubicle leaves use actual
 // hinge geometry; the profile meshes are built once by buildFixtures().
 function wcFix(o,b){
  const [l,n,r,s]=b,mir=o.core==='B',male=/남자/.test(o.n)
  const orientation=mir?-1:1,origin=[(l+r)/2,(s+n)/2],small={blk:false}
  const wood=fin(PAL.walnut,'칸막이'),metal=PAL.champ,stone=PAL.marble
  const Q=WCSTAT[o.id]={n:o.n,sex:male?'m':'f',guest:true,stall:male?4:8,uri:male?4:0,sink:male?3:4,S:r-l,L:s-n,fixtures:[],cubicles:[],papers:0}
  const plane=(x,z,y,nx,nz,w,h,color,acc=A.solid)=>plate(acc,x,y,z,nx,nz,w,h,.008,color)
  function basin(x,z,face,w=.82){
   // Floating walnut cabinet and two-surface marble top, individual towel
   // niche, soap pump and warm edge-lit mirror. Ceramic is a revolved profile.
   obox(x-face*.02,z,1,0,.53,w-.012,.14,.67,wood,small)
   obox(x,z,1,0,.61,w-.003,.81,.046,stone,small)
   plane(x+face*.25,z,.61,face,0,w*.8,.017,metal)
   plane(x+face*.25,z,.47,face,0,w*.73,.107,'#44392D')
   plane(x+face*.255,z,.46,face,0,w*.56,.032,'#F8F1E3')
   obox(x-face*.286,z,1,0,.033,w-.026,1.11,.91,'#95A9B1',small)
   obox(x-face*.26,z,1,0,.024,w-.029,2.02,.026,'#FFEDC8',{acc:A.glow,blk:false})
   const sx=x-face*.151,sz=z-w*.35
   cyl(sx,sz,.039,.856,.12,'#A36A3D',{seg:6,blk:false})
   cyl(sx,sz,.018,.976,.036,metal,{seg:5,blk:false})
   obox(sx+face*.021,sz,1,0,.075,.018,1.012,.012,metal,small)
   stamp(x,z,1,0,.305,w/2)
   Q.fixtures.push({kind:'sink',x,z,d:-1,dx:face,w})
   mark('거울',x,1.5,z,face,0)
  }
  // A spindle through a paper roll, two cheek brackets and a torn tail.
  function roll(x,z,face){
   obox(x,z,1,0,.19,.025,.616,.135,metal,small)
   for(const e of [-1,1])obox(x+e*.082,z+face*.049,1,0,.012,.092,.625,.076,metal,small)
   cylA(A.solid,[x-.072,.657,z+face*.085],[x+.072,.657,z+face*.085],.065,8,'#FAF6EE',true)
   cylA(A.solid,[x-.093,.657,z+face*.085],[x+.093,.657,z+face*.085],.016,6,'#8C7760',true)
   obox(x,z+face*.149,1,0,.13,.006,.544,.111,'#E9E2D9',small)
   mark('휴지걸이',x,.65,z,0,face);Q.papers++
  }
  function dryer(x,z){
   obox(x,z,1,0,.265,.18,.91,.44,'#DDDEE1',small)
   obox(x,z-.098,1,0,.25,.025,1.02,.095,'#373F46',small)
   obox(x,z-.11,1,0,.18,.026,1.047,.022,'#73C9AC',{blk:false,acc:A.glow})
   mark('손건조기',x,1.1,z,0,-1)
  }
  if(o.core==='S'){
   Object.assign(Q,{sex:'family',stall:1,uri:0,sink:1,doorClear:1.5})
   Q.fixtures.push({kind:'toilet',x:l+.62,z:s-.72,d:-1})
   basin(r-.49,s-.92,-1)
   for(const z of [s-.34,s-1.1]){
    cylA(A.solid,[l+.24,.78,z],[l+1.1,.78,z],.026,8,metal)
    cylA(A.solid,[l+.25,.09,z],[l+.25,.78,z],.024,8,metal)
   }
   roll(l+.83,s-.115,-1)
   stamp(l+.61,s-.72,1,0,.44,.225)
   obox(l+.125,s-1.27,1,0,.05,.13,.9,.18,'#BD322A',small)
   mark('비상벨',l+.125,.99,s-1.27,1,0)
   return
  }
  const d=(male?-1:1)*orientation
  const back=d>0?r-.112:l+.112,seat=back-d*.44,front=back-d*1.31
  const first=n+.24,N=Q.stall,pitch=male?1.04:.925,dw=.716,post=(pitch-dw)/2
  const screen=s-1.68,vanity=back-d*.318
  const aisle=(r-l)-.112-.1-1.31-.039
  const bowlClear=Math.hypot(front-seat,dw/2)-.20-Math.hypot(dw,.021)
  Object.assign(Q,{first,front,seat,d,post,pitch,doorWidth:dw,doorClear:bowlClear,screen,vanity,span:1.68,aisle})
  for(let i=0;i<=N;i++)wcWall18(back-d*.652,first+i*pitch,1.305,.035,2.1,wood,origin,false)
  stamp(back-d*.652,first+N*pitch*.5,1,0,.655,N*pitch*.5)
  for(let i=0;i<N;i++){
   const z=first+(i+.5)*pitch,hinge=z-dw/2
   Q.fixtures.push({kind:'toilet',x:seat,z,d})
   roll(back-d*.686,z+pitch/2-.033,-1)
   obox(back-d*.06,z+.294,1,0,.095,.126,.84,.19,'#E3DBCD',small)
   obox(back-d*.12,z+.294,1,0,.022,.079,.884,.085,'#BF392A',small)
   mark('비상벨',back-d*.14,.926,z+.294,-d,0)
   for(const side of [-1,1])obox(front,z+side*(pitch-post)/2,1,0,.046,post,0,2.07,wood,small)
   obox(front,z,1,0,.056,pitch,2.07,.03,metal,small)
   captureWC18({k:'cabin',p:[front,z],pivot:[front,hinge],initial:false,sign:d,w:dw},()=>{
    obox(front,z,1,0,.036,dw-.008,.085,1.985,wood,small)
    for(const side of [-1,1])obox(front+side*.028,z+.265,1,0,.022,.03,.865,.227,metal,small)
    plate(A.glow,front-d*.023,1.968,z,-d,0,.145,.035,.004,'#7FC79A')
   })
   Q.cubicles.push({z0:z-pitch/2,z1:z+pitch/2,hinge,front,back,door:dw})
   mark('화장실',seat,1,z,-d,0)
  }
  // Room width is 3.10m. Offset the privacy screen to preserve a continuous
  // 1.53m minimum aisle to the back, with a full 1.6m vestibule inside the door.
  wcWall18(back-d*.657,screen,1.312,.08,2.08,wood,origin,true)
  obox(back-d*1.316,screen,1,0,.022,.092,.015,2.066,metal,small)
  for(let i=0;i<5;i++)obox(back-d*(.13+i*.238),screen+.044,1,0,.019,.018,.12,1.87,'#957B5B',small)
  const sw=male?.71:.636
  for(let i=0;i<Q.sink;i++)basin(vanity,screen-.12-(i+.5)*sw,-d,sw)
  dryer(back-d*.975,screen-.132)
  if(male)for(let i=0;i<Q.uri;i++){
   const z=first+N*pitch+.51+i*.82,x=back-d*.255
   Q.fixtures.push({kind:'urinal',x,z,d:-d})
   for(const sg of i===0?[-1,1]:[1]){
    obox(back-d*.27,z+sg*.41,1,0,.535,.029,.29,1.33,wood,small)
    obox(back-d*.539,z+sg*.41,1,0,.017,.035,.29,1.33,metal,small)
   }
   obox(back-d*.045,z,1,0,.06,.19,1.09,.16,metal,small)
   plane(back-d*.081,z,1.169,-d,0,.08,.045,'#233541')
   obox(back-d*.08,z,1,0,.16,.76,1.35,.04,stone,small)
   stamp(back-d*.26,z,1,0,.258,.40)
   mark('소변기',x,.8,z,-d,0)
  }
 }
