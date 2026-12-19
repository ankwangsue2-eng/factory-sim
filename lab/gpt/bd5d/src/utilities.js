/* Poles sit on the edges of existing lanes. One run contains the crossarm pair,
   the street mains and two phone lines. Service drops end on real house walls. */
function utilityGrid(){
 use(8)
 let poles=[],spans=0,drops=0,banks=0,boxCount=0
 const primary=plan.streets[0].중심선
 function unsafe(p){
  let [x,y]=p
  return x<.46||x>263||y<.46||y>234.74||objAt(x,y,.395)||
   (x>54&&x<96&&y>92&&y<161)||plan.trees.some(t=>dist(t,p)<.827)||
   plan.b.some(h=>dist(h.gate,p)<1.51)||poles.some(u=>dist(u(),p)<9.45)
 }
 function makePole(p,a,tall,existing=false){
  let f=frame(p,a),k=poles.length,Z=tall?10.271:9.21
  f.H=Z;f.tall=tall;poles.push(f)
  if(existing)return f
  if(k%4===1)paste(f,0,.148,1.996,.172,.516,"E01")
  pipe(p,f(0,0,Z+.06),.149,0x969689,7,.081)
  for(let z of [.5,.89,1.28]){
   f.rod(0,0,z,z+.191,.158,0x41464a,6)
   f.rod(0,0,z+.193,z+.391,.158,0xc5963a,6)
  }
  f.box(0,0,Z-.226,.112,1.362,.082,iron)
  for(let j of [-.52,.52]){
   f.rod(0,j,Z-.186,Z+.027,.055,0xddd8bf,6)
   pipe(f(0,j,Z-.264),f(0,0,Z-.693),.022,iron,4,.023,false)
  }
  f.box(0,0,6.126,.129,.692,.08,iron)
  f.box(0,-.141,5.705,.229,.203,.394,0x655f53)
  f.box(0,-.249,5.702,.197,.035,.364,0xada78c)
  if(k%4===1||tall&&k%2===0){
   f.box(0,0,Z-2.191,1.36,.535,.112,iron)
   for(let s of [-1,1]){
    f.rod(.386*s,0,Z-2.127,Z-1.244,.244,0x75807b,9)
    for(let j of [-2.13,-1.95,-1.61,-1.22])f.rod(.386*s,0,Z+j,Z+j+.061,.269,0x525d5b,9)
    for(let y of [-.133,.133]){
     f.rod(.386*s,y,Z-1.17,Z-.949,.037,0x8b6d55,6)
     cable(f(.386*s,y,Z-.949),f(0,y*3.86,Z-.006),.142,.016,0x363f3e,4)
    }
   }
   banks++
  }
  if(tall||k%3===1){
   let z=tall?6.63:4.73,r=tall?2.2:.793
   pipe(f(0,0,z),f(0,r,z+.56),.045,0x565b59,6)
   f.box(0,r+.193,z+.564,.319,.711,.113,iron);f.box(0,r+.197,z+.476,.287,.654,.081,0xf4e4b8)
  }
  f.box(.126,0,1.936,.035,.235,.327,0xefe8d9)
  for(let i=0;i<4;i++)f.box(.15,0,1.856+i*.049,.016,i%2?.124:.186,.019,0x547074)
  return f
 }
 function link(f,q){
  let L=dist(f(),q());if(L>37.3||L<6)return
  for(let i=1;i<9;i++){
   let [x,y]=mid(f(),q(),i/9),h=objAt(x,y,.135);if(h&&h.wings[0][6]>5.03)return
  }
  for(let v of [-.52,.52])cable(f(0,v,f.H),q(0,v,q.H),.019*L,.014,0x524f46,7)
  for(let [v,z] of [[-.216,6.24],[.158,6.08],[.184,5.926]])cable(f(0,v,z),q(0,v,z),.026*L,.016,0x423f37,8)
  spans++
 }
 for(let [p,ang,tall]of plan.poles)makePole(p,ang,tall)
 let paired=new Set()
 for(let i=0;i<poles.length;i++){
  let f=poles[i]
  let ranked=poles.map((p,j)=>[j,dist(f(),p())]).filter(([j,l])=>i!==j&&l>6&&l<35).sort((a,b)=>a[1]-b[1])
  for(let [j,l]of ranked.slice(0,2)){
   let key1=min(i,j)*128+max(i,j)
   if(!paired.has(key1))link(f,poles[j])
   paired.add(key1)
  }
 }
 const served=new Set()
 for(let f of poles){
  let found=0;
  for(let h of plan.b.map(h=>[h,dist(f(),h.gate)]).filter(([h,d])=>d<15.62&&d>2.31&&!served.has(h.id)).sort((a,b)=>a[1]-b[1]).map(x=>x[0])){
   let side=h.shops?h.front:h.look,r=frontFrame(h,side),ang=sin(r.a)*(f()[0]-r()[0])-cos(r.a)*(f()[1]-r()[1])
   if(ang<.53||foreground(h.id))continue
   let u=h.wings[0][2+side%2]*.413*(h.number%2?-1:1),z=min(5.93,h.wings[0][6]-.17),p=r(u,.283,z)
   if([.18,.41,.65,.82].some(t=>{let [x,y]=mid(p,f(),t),q=objAt(x,y,.056);return q&&q!==h}))continue
   pipe(r(u,0,z-.447),r(u,.276,z),.028,iron,5)
   for(let j=0;j<2;j++)cable(f(0,j?.18:-.201,j?6.017:5.932),r(u,.265,z-.076*j),j?.357:.283,.012,0x4a463d,6)
   drops++;served.add(h.id);if(++found===3)break
  }
 }
 stats.infrastructure={poles:poles.length,pairs:spans,transformers:banks,service:drops+1}
}
function checkBag(){
 {
  // D02-4 put her check bag next to the play lane before joining the band.
  const k=frame([26.42,117.91,.082],-.106)
  k.box(0,0,.154,.291,.138,.293,0x7b5f47,24)
  for(let side of [-1,1]){
   const r=frame(k(),k.a+(side>0?0:PI))
   for(let j=0;j<6;j++)for(let i=0;i<6;i++)
    r.panel((i-2.5)*.048,.071,.157+(j-2.5)*.047,.047,.046,[0x936949,0xd9b579,0xd4b58f,0x4a4941][i%2+2*(j%2)])
   for(let t of [-1,1])pipe(r(t*.087,.046,.297),r(t*.063,.033,.402),.01,0x443529,5)
   pipe(r(-.064,.033,.402),r(.064,.033,.402),.01,0x443529,5)
  }
 }
}
function playDrop(){
 if(grade===2)checkBag()
 // Low-voltage lead-ins from the opposite bank of the play alley.
 for(let i of [0,1]){
  let f=yardFrame(lotByID.C2),q=yardFrame(lotByID.S2)
  let a=f(-2.993,.697,3.066),b=q(4.116,.684,2.951)
  let c=f(-2.993+.099*i,.697,5.436+.118*i),d=q(4.116+.105*i,.684,5.511+.131*i)
  pipe(a,c,.022,iron,5);pipe(b,d,.022,iron,5)
  cable(c,d,.309+.111*i,.011,0x564e43,9)
 }
}
