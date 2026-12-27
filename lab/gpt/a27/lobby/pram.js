// West lobby, local metres. A pushchair faces +Z. Centre of each hand
// on the leather handle is [±.176,1.018,-.564]. Ground plane is y=0.
function westPram(B){
 const tyre='#29282a',frame='#454344',alloy='#b39771',edge='#d3ba93',leather='#875840',
   lining='#d8c8ac',cord='#b69c79',cloth='#435f5b',fold='#314a47',hem='#70877b',
   cap='#b76140',ivory='#f2dfba',skin='#dda67d',shoe='#8b6752'
 const flat=p=>p
 let tilt=flat
 const Q=(a,b,c,d,k)=>B.quad(tilt(a),tilt(b),tilt(c),tilt(d),k),
       tri=(a,b,c,k)=>B.tri(tilt(a),tilt(b),tilt(c),k),
       rod=(a,b,r,c,n=5,R=r,end=false)=>B.rod(tilt(a),tilt(b),r,c,n,R,end)
 const tau=2*Math.PI, {cos,sin}=Math
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
 function join(A,C,c,loop=true){
  for(let i=0;i<A.length-(loop?0:1);i++){
   let j=(i+1)%A.length
   Q(A[i],A[j],C[j],C[i],typeof c==='function'?c(i):c)
  }
 }
 function disk(R,P,c){for(let i=0;i<R.length;i++)tri(P,R[i],R[(i+1)%R.length],c)}
 function hoop(x,y,z,a,b,n){
  return seq(n,i=>[x+a*cos(i*tau/n),y,z-b*sin(i*tau/n)])
 }
 function soft(x,y,z,rx,ry,rz,c,n=7){
  const r0=hoop(x,y-.47*ry,z,rx*.88,rz*.88,n),r1=hoop(x,y+.47*ry,z,rx*.88,rz*.88,n)
  disk(r0.slice().reverse(),[x,y-ry,z],c);join(r0,r1,c);disk(r1,[x,y+ry,z],c)
 }
 // Rubber tread, sidewall, wheel disc, nested offset hub, and chamfered cap.
 for(const s of [-1,1]){
  for(const f of [-1,1]){
   const n=f<0?12:10,x=s*.262,z=f*.322,r=f<0?.147:.106
   function ring(d,k){return seq(n,i=>[x+s*d,r*(1-k*cos(i*tau/n)),z+r*k*sin(i*tau/n)])}
   const inside=ring(-.023,1),outer=ring(.023,1),band=ring(.024,.68),hub=ring(.032,.28)
   disk(inside,[x-s*.024,r,z],frame)
   join(inside,outer,tyre);join(outer,band,'#343134')
   join(band,hub,(i)=>i%2?'#72726e':'#605e58')
   disk(hub,[x+s*.036,r,z],alloy)
   rod([x-s*.06,r,z],[x-s*.017,r,z],.021,frame,5)
   B.blob(x,z,.051,.11,.64)
  }
  const side=s*.208,H=[side,.499,-.011],grip=[side,1.018,-.564],elbow=[side,.759,-.294]
  // Crossing zinc-alloy chassis, steering forks, folding latch and leather grips.
  rod([side,.147,-.322],[side,.493,.132],.017,alloy,6)
  rod([s*.155,.493,.132],[s*.223,.493,.132],.022,frame,6,.024,true)
  rod([side,.106,.322],[side,.223,.301],.018,frame,5)
  rod([side,.223,.301],H,.018,alloy,6)
  rod(H,elbow,.016,frame,5);rod(elbow,grip,.014,alloy,5)
  rod([side,.17,-.293],elbow,.012,frame,5)
  rod([s*.176,.499,-.011],[s*.236,.499,-.011],.042,frame,8,.042,true)
  rod([s*.236,.499,-.011],[s*.241,.499,-.011],.026,edge,6,.023,true)
  rod([side,.606,-.065],H,.012,frame)
  rod([side,.954,-.498],grip,.017,leather)
  rod([side,.935,-.478],[side,.956,-.5],.018,edge)
  rod([side,.217,.303],[side,.248,.273],.022,frame)
  // Sling stays run from the four corners to the scissor frame.
  rod([side,.356,-.315],[s*.144,.182,-.257],.009,frame,4)
  rod([side,.325,.197],[s*.144,.182,.214],.009,frame,4)
 }
 rod([-.216,1.018,-.564],[.216,1.018,-.564],.018,leather,7,.018,true)
 rod([-.208,.147,-.322],[.208,.147,-.322],.014,frame)
 B.blob(0,.01,.32,.48,.24)
 // Sling under the seat with a folded blanket and a small kraft carrier.
 function basket(w,y,a,b){return [[-w,y,a],[w,y,a],[w,y,b],[-w,y,b]]}
 const bottom=basket(.142,.177,-.259,.214),rim=basket(.182,.305,-.296,.245)
 Q(...bottom,frame);join(bottom,rim,fold);join(rim,basket(.183,.318,-.296,.245),hem)
 B.box(.06,.31,-.132,.165,.159,.17,'#967359')
 B.box(.06,.389,-.132,.169,.012,.174,'#d5b88e')
 for(const z of [-.16,-.104]){
  rod([.02,.39,z],[.06,.436,z],.005,leather,4)
  rod([.06,.436,z],[.10,.39,z],.005,leather,4)
 }
 soft(-.082,.304,-.138,.074,.085,.122,lining)
 // Continuous seat sling with contrasting piping around padded cheek bolsters.
 const pan=[[-.26,.894,.144],[-.213,.759,.168],[-.11,.512,.165],[-.042,.476,.165],
            [.193,.471,.164],[.226,.445,.157],[.291,.335,.136],[.358,.326,.13]]
 const section=([z,y,w],i)=>{const a=i<5?.079:.023
  return [[-w-.015,y-.026,z],[-w-.015,y+a,z],[-w+.023,y+a+.009,z],
          [-w+.041,y+.023,z],[w-.041,y+.023,z],[w-.023,y+a+.009,z],
          [w+.015,y+a,z],[w+.015,y-.026,z]]}
 const rows=pan.map(section)
 for(let i=1;i<rows.length;i++)
  join(rows[i-1],rows[i],j=>j===1||j===5?cord:j===3?(i<6?lining:fold):j===2||j===4?hem:cloth)
 for(const i of [0,rows.length-1]){const [z,y]=pan[i];disk(rows[i],[0,y+.017,z],cloth)}
 // Infant in footed trousers and a knit jacket. The hood opens toward the face.
 soft(0,.74,-.121,.141,.162,.107,'#c1ac8b',8)
 const lower=hoop(0,.532,.093,.102,.095,8),waist=hoop(0,.6,.079,.11,.09,8),
       chest=hoop(0,.711,.033,.10,.079,8),neck=hoop(0,.748,.023,.061,.055,8)
 join(lower,waist,'#6b635e');join(waist,chest,ivory);join(chest,neck,lining);disk(neck,[0,.757,.022],lining)
 for(const s of [-1,1]){
  rod([s*.048,.566,.128],[s*.056,.536,.224],.045,'#665955',6,.041)
  soft(s*.056,.539,.217,.046,.044,.047,'#665955',6)
  rod([s*.056,.554,.212],[s*.063,.413,.248],.041,'#72635d',6,.033)
  soft(s*.063,.399,.272,.043,.048,.062,shoe,6)
  soft(s*.063,.374,.282,.043,.021,.067,'#5a4b43',6)
  // Reclining arms, ribbed cuffs and small hands on the grab rail.
  rod([s*.078,.696,.034],[s*.115,.623,.129],.043,ivory,6,.033)
  rod([s*.115,.623,.129],[s*.102,.649,.189],.034,lining,5,.028)
  soft(s*.114,.625,.129,.037,.037,.039,ivory,6)
  soft(s*.105,.651,.195,.026,.023,.028,skin,5)
  Q([s*.078,.721,.079],[s*.056,.721,.09],[s*.002,.62,.173],[s*.025,.606,.176],fold)
  Q([s*.078,.721,.079],[s*.056,.721,.09],[s*.056,.751,.027],[s*.078,.741,.028],fold)
  Q([s*.078,.741,.028],[s*.056,.751,.027],[s*.056,.711,-.055],[s*.078,.701,-.055],fold)
  rod([s*.164,.552,.145],[s*.147,.644,.194],.013,frame)
 }
 B.box(0,.615,.174,.039,.031,.012,alloy)
 rod([-.15,.645,.196],[.15,.645,.196],.013,leather,6,.013,true)
 rod([0,.711,.016],[0,.781,-.018],.044,skin,7,.039)
 const bib=hoop(0,.742,.013,.079,.077,8)
 join(hoop(0,.727,.023,.073,.076,8),bib,'#b76c49')
 join(bib,hoop(0,.764,.001,.062,.069,8),'#dc9161')
 tri([-.047,.741,.09],[.047,.741,.09],[.013,.681,.133],'#dc9161')
 // Small, tipped-up face, ears and cap with turned brim and pom-pom.
 // Reclining against the seat, looking up over the grab rail.
 const cp=cos(.52),sp=sin(.52)
 tilt=([x,y,z])=>[x,.8+cp*(y-.79)+sp*(z-.036),-.024+cp*(z-.036)-sp*(y-.79)]
 const chin=hoop(0,.766,.044,.058,.058,8),cheeks=hoop(0,.821,.048,.085,.085,8),
       temples=hoop(0,.866,.037,.077,.085,8)
 disk(chin,[0,.747,.048],skin);join(chin,cheeks,skin);join(cheeks,temples,skin)
 for(const s of [-1,1]){
  soft(s*.081,.812,.044,.017,.022,.012,skin,5)
  soft(s*.032,.841,.117,.0065,.006,.005,'#402f2e',5)
 }
 soft(0,.822,.131,.012,.011,.011,'#d89673',5)
 rod([-.012,.797,.116],[.012,.797,.116],.003,'#994d3b',4)
 const hat0=hoop(0,.859,.037,.089,.094,10),hat1=hoop(0,.88,.037,.093,.097,10),
       hat2=hoop(0,.926,.022,.067,.071,10)
 join(hat0,hat1,'#d28250');join(hat1,hat2,cap);disk(hat2,[0,.954,.016],cap)
 soft(-.01,.96,.013,.031,.031,.031,ivory,6)
 tilt=flat
 // Canvas hood. Each bay meets the next along a sewn rib, with a lined opening.
 const bow=(w,z,y,h,flare=0)=>seq(11,i=>{
  const a=i*Math.PI/10,p=sin(a)
  return [w*cos(a),y+h*p,z+flare*p]
 })
 const hood=[bow(.179,-.195,.665,.125,-.085),bow(.193,-.155,.669,.317,-.125),
             bow(.198,-.107,.672,.438,-.113),bow(.202,-.069,.675,.504,-.037),
             bow(.20,-.036,.677,.493,-.015),bow(.194,-.03,.678,.479,-.012)]
 const panels=['#304946','#3f6059','#587568','#476961',cord]
 for(let i=1;i<hood.length;i++)join(hood[i-1],hood[i],panels[i-1],false)
 for(const s of [-1,1]){
  const p=[s*.194,.624,-.064]
  for(let i=1;i<hood.length;i++)tri(p,hood[i-1][s<0?10:0],hood[i][s<0?10:0],panels[i-1])
  rod([s*.174,.627,-.064],[s*.209,.627,-.064],.026,alloy,6,.026,true)
 }
 for(const j of [2,3])for(let i=0;i<10;i++){
   const lift=([x,y,z])=>[x*1.004,y+.003,z]
   const a=lift(hood[j][i]),b=lift(hood[j][i+1])
   Q(a,b,[b[0],b[1],b[2]+.006],[a[0],a[1],a[2]+.006],hem)
 }
 // A parent organiser on the back of the seat. Webbing loops thread onto
 // the handle uprights, leaving the full top crossbar free for both hands.
 const pouchA=hoop(0,.613,-.336,.143,.046,8),pouchB=hoop(0,.736,-.336,.164,.059,8)
 disk(pouchA,[0,.61,-.336],fold);join(pouchA,pouchB,cloth)
 const pouchC=hoop(0,.755,-.336,.164,.059,8)
 join(pouchB,pouchC,hem);disk(pouchC,[0,.761,-.336],fold)
 for(const s of [-1,1]){
  rod([s*.147,.73,-.341],[s*.21,.814,-.352],.011,leather,4)
  rod([s*.208,.803,-.34],[s*.208,.827,-.365],.019,leather)
 }
 B.box(0,.724,-.395,.04,.055,.009,leather)
 B.box(0,.703,-.402,.032,.014,.011,edge)
}
