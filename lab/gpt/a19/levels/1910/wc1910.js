 function wcFix(o,b){
  const [l,n,r,s]=b,mir=o.core==='B',male=/남자/.test(o.n)
  const orientation=mir?-1:1, origin=[(l+r)/2,(s+n)/2],small={blk:false}
  const wood=fin(PAL.walnut,'칸막이'),metal=PAL.champ,stone=PAL.marble
  const Q=WCSTAT[o.id]={n:o.n,sex:male?'m':'f',guest:true,stall:male?4:6,uri:male?6:0,sink:male?3:4,S:r-l,L:s-n,doorClear:.82,screen:s-1.9,vanity:l+.4,span:1.9,fixtures:[]}
  const basin=(x,z,face)=>{
   obox(x,z,1,0,.56,.86,.1,.71,wood,small)
   obox(x,z,1,0,.63,.877,.81,.046,stone,small)
   obox(x-face*.31,z,1,0,.04,.805,1.11,.91,'#95A9B1',small)
   obox(x-face*.28,z,1,0,.025,.8,2.05,.026,'#FFEDC8',{acc:A.glow,blk:false})
   Q.fixtures.push({kind:'sink',x,z,d:-1,dx:face})
   if(!OBJS['거울'])mark('거울',x,1.5,z,face,0)
  }
  function dryer(x,z,s){
   obox(x,z,1,0,.19,.296,.91,.44,'#DDDEE1',small)
   obox(x+s*.098,z,1,0,.025,.25,1.02,.095,'#373F46',small)
   obox(x+s*.11,z,1,0,.026,.18,1.047,.022,'#73C9AC',{blk:false,acc:A.glow})
   mark('손건조기',x,1.1,z,s,0)
  }
  if(o.core==='S'){
   Object.assign(Q,{sex:'family',stall:1,uri:0,sink:1})
   Q.fixtures.push({kind:'toilet',x:l+.62,z:s-.72,d:-1})
   basin(r-.49,s-.92,-1)
   for(const z of [s-.34,s-1.1]){
    cylA(A.solid,[l+.24,.78,z],[l+1.1,.78,z],.026,8,metal)
    cylA(A.solid,[l+.25,.09,z],[l+.25,.78,z],.024,8,metal)
   }
   obox(l+.125,s-1.27,1,0,.05,.13,.9,.18,'#BD322A',small)
   mark('비상벨',l+.125,.99,s-1.27,1,0)
   return
  }
  dryer(mir?r-.236:l+.236,male?-51.26:-52.14,orientation)
  if(!male)dryer(mir?l+.236:r-.236,-49.24,-orientation)
  const d=(male?-1:1)*orientation
  const back=d>0?r-.11:l+.11,seat=back-d*.48,front=back-d*1.30
  const first=male?-59.4:-59, N=Q.stall, dw=.82,post=(1.2-dw)/2
  Object.assign(Q,{first,front,seat,d,post,doorWidth:dw})
  for(let i=0;i<=N;i++)wcWall18(back-d*.64,first+i*1.2,1.29,.035,2.1,wood,origin,false)
  stamp(back-d*.64,first+N*.6,1,0,.65,N*.6)
  for(let i=0;i<N;i++){
   const z=first+.6+i*1.2,hinge=z-dw/2
   Q.fixtures.push({kind:'toilet',x:seat,z,d})
   obox(back-d*.083,z+.38,1,0,.095,.126,.84,.19,'#E3DBCD',small)
   obox(back-d*.14,z+.38,1,0,.022,.079,.884,.085,'#BF392A',small)
   mark('비상벨',back-d*.14,.926,z+.38,-d,0)
   for(const side of [-1,1])obox(front,z+side*(.6-post/2),1,0,.046,post,0,2.07,wood,small)
   obox(front,z,1,0,.056,1.2,2.07,.03,metal,small)
   captureWC18({k:'cabin',p:[front,z],pivot:[front,hinge],initial:false,sign:d,w:dw},()=>{
    obox(front,z,1,0,.036,dw,.012,2.055,wood,small)
    for(const side of [-1,1])obox(front+side*.036,z+.32,1,0,.044,.03,.865,.227,metal,small)
    plate(A.glow,front-d*.023,1.968,z,-d,0,.145,.035,.004,i%3===1?'#C9574A':'#7FC79A')
   })
   if(!OBJS['화장실'])mark('화장실',seat,1,z,0,1)
  }
  const x=mir?r-(male?.46:.50):l+(male?.46:.50)
  for(let i=0;i<Q.sink;i++)basin(x,-48.6-i*.9,orientation)
  if(male)for(let i=0;i<6;i++){
   const z=-50.2-i*.8, x=mir?l+.4:r-.4
   Q.fixtures.push({kind:'urinal',x,z,d:-orientation})
   if(i<5)obox(x,z-.4,1,0,.62,.03,.29,1.035,'#D8CFC0',small)
   obox(x+orientation*.18,z,1,0,.05,.19,1.09,.16,metal,small)
  }
 }
