// Winter layers are rigid patterns attached to the existing R10 gait.
// Each accessory is batched directly into the walker's indexed skin.
function westClothes(bag,report){
 const {sin,cos,PI}=Math
 const base=[0xb75537,0x315371,0xc09143,0x267564,0x853c4c,0xe1d4bd,0x525a72,0x7f91ad]
 const outfits=[
  // top, scarf, scarf rib, bag, knit cap
  [0x914c32,0x65332a,0xd0a072,null,0x9e603c],
  [0x9c6740,0x572d28,0xdb9669,null,null],
  null,
  [0x20364a,0x813434,0xd49b6d,0xe8d6b0,null],
  [0x7b343e,0xa65a5d,0xe8b68c,null,null],
  [0x594132,0xc4b8a1,0x614632,null,null],
  [0x394f40,0xe9debf,0x913f28,0x543a28,0x262935],
  [0xd7c2a2,0x325047,0xc2a478,0x77452c,null]
 ]
 report.walkCost=0
 function pattern(fn){
  const piece=westWorkshop('pattern')
  fn(piece);const q=piece.pattern();report.walkCost+=q.idx.length/3
  return q
 }
 const looks=outfits.map((o,id)=>{
  if(!o)return
  const [cloth,wool,rib,tote,hat]=o,fit=id===1||id===7
  const coat=pattern(g=>{
   const length=[.04,.171,0,.187,.062,.185,.125,.198][id]
   const s=fit?.188:.20
   g.loft([[-length,s,.166,0,0,.75],[-length+.023,s+.003,.164,0,0,.75],[.052,.18,.13],
    [.155,.165,.121,0],[.302,.175,.148,.006],[.412,.177,.136,.008],[.453,.153,.106,.008],[.463,.088,.093,.008]],cloth,10)
   if(id===6||id===0){
    // Quilted lines wrap the jacket and leave the arms free to swing.
    for(let j=0;j<4;j++){
     const y=.01+j*.1
     g.loft([[y,.172,.143,.009],[y+.039,.188,.16,.009],[y+.096,.176,.146,.009]],cloth,9)
    }
    g.box(0,.18,.16,.009,.43,.008,0x664934)
   }else{
    g.rod([.01,-length,.165],[.01,.13,.126],.006,0x5c463a,4)
    g.rod([.01,.13,.126],[.01,.37,.144],.006,0x5c463a,4)
    for(const i of [-1,1]){
     g.tri([i*.011,.132,.138],[i*.138,.357,.106],[i*.054,.421,.134],id===3?0x304457:cloth)
     g.rod([i*.08,.038,.119],[i*.149,.08,.075],.007,0x594131,4)
    }
    for(let y of [-.081,.014,.111,.19])g.oval(-.016,y,y<.02?.145:.134,.01,.01,.009,0xd6af70,4,3)
   }
   g.loft([[.362,.135,.14,.017],[.409,.162,.156,.018],[.472,.154,.152,.021],[.501,.123,.116,.031]],wool,10)
   const t=g.local(id%2?.077:-.066,.416,.138,0,1,-.057,id%2?.071:-.099)
   t.box(0,-.118,.013,.072,.222,.023,wool)
   for(let i=0;i<2;i++)t.box(0,-.206+i*.016,.013,.074,.006,.026,rib)
   if(hat){
    const sy=.753-.005*(id%5)
    g.loft([[sy-.092,.108,.127,.017],[sy-.038,.123,.131,.017],[sy+.021,.098,.105,.014],[sy+.052,.051,.048,.005]],hat,10)
    g.loft([[sy-.097,.112,.139,.016],[sy-.059,.127,.144,.014],[sy-.044,.122,.141,.018]],hat,10)
   }
   if(fit){
    g.oval(0,.555,-.079,.102,.152,.084,id===1?0x241a20:0x8b603f,8,4)
    if(id===7){
     for(let i of [-1,1])g.oval(.086*i,.621,-.009,.03,.107,.059,0x885b3f,6,3)
     g.oval(0,.532,-.119,.077,.063,.068,0x6c453a,8,4)
    }
   }
  })
  const side=id===7?-1:1
  const load=tote?pattern(g=>bag(g,[side*.07,0,0],tote,1.58,id===3?.36:.311,id===7?.30:.251,.124,.128,side*.07)):null
  return {coat,load,side,swatch:base[id],tint:new T.Color(cloth).convertSRGBToLinear().multiplyScalar(1.17)}
 })
 function dress(q,x,z,r,dx,dy,dz){
  const c=cos(r),s=sin(r),n=rigN,p=q.p,f=q.idx
  if(3*n+p.length>rigPos.length||rigI+f.length>rigIdx.length)throw Error('B5-04 clothing capacity')
  rigCol.set(q.col,3*n)
  for(let j=0;j<p.length;j+=3){
   let k=3*rigN++,u=p[j]+dx,v=p[j+2]+dz
   rigPos[k]=x+c*u+s*v;rigPos[k+1]=dy+p[j+1];rigPos[k+2]=z-s*u+c*v
  }
  for(let i=0;i<f.length;i++)rigIdx[rigI++]=n+f[i]
 }
 return function follow(walk,id,[x,z,r,phase]){
  const look=looks[id]
  if(!look||size>32){walk(x,z,r,id,phase);return}
  const {swatch,tint,coat,load,side}=look,old=walkColor(swatch),start=rigI
  walkTint.set(swatch,tint)
  try{walk(x,z,r,id,phase)}finally{walkTint.set(swatch,old)}
  if(rigI===start)return
  const {Y,sway,legs,t}=gaitPose(phase,id)
  dress(coat,x,z,r,sway,Y,0)
  if(load){
   const arm=-legs[side>0?1:0].az*1.39,reach=arm+.35
   const y=Y+.38-.292*cos(arm-.15)-.245*cos(reach)-.063
   const f=.01+side*.021*cos(t*2*PI)+.292*sin(arm-.15)+.245*sin(reach)+.009
   dress(load,x,z,r,sway+side*.223,y,f)
  }
 }
}
