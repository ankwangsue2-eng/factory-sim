// Sky museum, cultural centre, offices and dining. Dimensions are in plan metres.
window.Upper20=function(C,{data:d,f,h,T,field,box,cyl,headroom}){
 const {PI,sin,cos,abs,min,max,hypot,atan2}=Math,half=PI/2
 const walnut='#77513E',ash='#C5A27F',oak='#B78758',metal='#A2ABAA',dark='#263436',brass='#B99764',white='#F4EEDF',ink='#243039',teal='#416869'
 const fabric=['#97655A','#B3AA98','#587576','#80746A','#3E555F'],light=C.glow('#FFEBC8',1.1)
 const Q=C.upper20Report={level:f,units:d.units20.length,byKind:{},pictures:0,media:0,stairs:0,ticket:0,failures:[]}
 const signs=new Map(d.halls20)
 for(const q of d.gallery20||[])signs.set(q.id,q.주제)
 for(const [X,Z,a,w,k,id]of d.doors)if(signs.has(id)){
  const title=signs.get(id).replace(/\(.*?\)/g,'').trim()
  for(const m of [-1,1])C.text(title,X-260+m*.108*sin(a),18-Z-m*.108*cos(a),h+2.556,min(w+.32,2),.23,a+(m<0?PI:0),white,f===17?'#4B3833':ink)
 }
 function local(x,y,a){
  const pt=(u,v)=>[x+cos(a)*u+sin(a)*v,y+sin(a)*u-cos(a)*v]
  const b=(u,v,z,w,d,t,c)=>box(...pt(u,v),z,w,d,t,c,a)
  const c=(u,v,z,r,t,col,n=8)=>cyl(...pt(u,v),z,r,t,col,n)
  return {pt,b,c}
 }
 const dossier=C.goodsAudit20=[],byRoom=new Map()
 let serial=0,rack22=0
 for(const [sid,k,x,y,a,w,D,n] of d.units20){
  if(!byRoom.has(sid)){
   const idx=byRoom.size,j=(idx*3+f)%5,rec={id:sid,name:signs.get(sid)||sid,design:j,forms:{},count:0,run:0,layout:[],material:[fabric[j],fabric[(j+2)%5]]}
   byRoom.set(sid,rec);dossier.push(rec)
  }
  const rec=byRoom.get(sid),mode=rec.design,seq=serial++,rot=(seq+mode)%4
  const shape21=d.shape21?.[seq]??-1
  const {b,c,pt}=local(x,y,a),tint21=(f===13&&k==='aud')?'#7D3541':f===17?['#7E533D','#47645E','#BB8C5B','#724352','#506571'][mode]:fabric[mode]
  const tone=shape21<=0?tint21:([['#60443B','#B49162','#34554F','#805049','#7F6853'],fabric][f<16?1:0])[(mode+shape21)%5]
  const veneer=[walnut,oak,ash,'#594338','#806452'][mode],edge=[brass,metal,ink,oak,teal][mode]
  let prev='',rep=0
  function stock7(n){
   rec.count++;rec.forms[n]=(rec.forms[n]||0)+1
   rep=prev===n?rep+1:1;rec.run=max(rep,rec.run);prev=n
  }
  rec.layout.push([k,x,y,a,w,D,rot,n]);stock7(k)
  function set7(u,v,z,j){
   let sel=(j+rot)%4;if(prev===['cup','cake','notebook','flask'][sel])sel=(sel+1)%4
   if(sel===0){c(u,v,z,.067,.086,white);c(u,v,z+.086,.054,.004,'#653F2D');stock7('cup')}
   if(sel===1){c(u,v,z,.083,.012,white);c(u,v,z+.012,.059,.042,'#C48044',6);c(u,v,z+.054,.023,.019,'#8B3830',6);stock7('cake')}
   if(sel===2){b(u,v,z,.155,.108,.014,tone);b(u,v,z+.014,.146,.099,.015,white);b(u-.059,v,z+.029,.013,.117,.008,edge);stock7('notebook')}
   if(sel===3){c(u,v,z,.052,.128,teal,7);c(u,v,z+.128,.026,.049,metal,7);stock7('flask')}
  }
  Q.byKind[k]=(Q.byKind[k]||0)+1
  function seat(u,v,s=1,high=false,col=tone){
   let z=high?.694:.396
   b(u,v,.04,.25,.24,z-.04,dark);b(u,v,z,.447,.414,.068,col)
   b(u,v+s*.197,z+.05,.433,.053,high?.211:shape21===2?.266:.357,col)
   if(shape21===4)for(const t of [-1,1])b(u+t*.197,v,z+.053,.036,.365,.128,veneer)
  }
  function table(W=w,L=.68,H=.74,V=0,col=f===17?walnut:f===16?'#E5DAC7':ash){
   if(shape21===1||shape21===3){
    const top=shape21===1?col:veneer
    c(0,V,.014,min(L*.742,W*.7)*.5,.048,edge,10)
    c(0,V,.062,.068,H-.113,edge,8)
    if(Math.abs(W-L)<.26)c(0,V,H-.051,min(W,L)*.5,.051,top,14)
    else b(0,V,H-.051,W,L,.051,top)
    return
   }
   if(shape21===4){
    b(0,V,.035,W*.44,L*.681,H-.109,veneer)
    b(0,V,H-.074,W,.013+L,.021,edge)
   }
   b(0,V,H-.058,W,L,.058,mode===0||mode===2?veneer:col)
   if(mode%2)b(0,V+L*.5-.01,H-.059,W,.021,.021,edge)
   for(const i of [-1,1])b(i*W*.398,V,.032,.068,L*.84,H-.09,dark)
  }
  function display(U,V,Z){
   b(U,V,Z,.059,.097,.24,metal);b(U,V,Z+.114,.413,.054,.25,ink);b(U,V+.028,Z+.13,.379,.006,.216,'#567B8E')
   b(U,V+.164,Z,.282,.118,.018,'#495354')
  }
  function sofa(v,s,num,W){
   b(0,v,.061,W-.09,.498,.245,walnut)
   b(0,v+s*.224,.298,W,.114,.512,tone)
   for(const i of [-1,1])b(i*(W-.087)/2,v,.31,.087,.534,.267,tone)
   for(let i=0;i<num;i++)b(((i+.5)/num-.5)*(W-.172),v-s*.053,.306,(W-.172)/num-.014,.406,.126,tone)
  }
  if(k==='aud'){
   seat(0,0,1);for(const s of [-1,1])b(.25*s,0,.297,.041,.46,.267,walnut)
  }else if(k==='stage'){
   b(0,0,.016,w,D,.305,walnut);b(0,0,.321,w,D,.041,ash)
   b(0,-.91,.362,w-.086,.145,2.78,'#513038');b(0,-.814,.92,4.32,.037,2.13,white)
   for(const s of [-1,1])for(let j=0;j<10;j++)b(s*(2.46+j*.297),-.807,.362,.185,.159,2.78,j%2?'#732F3A':'#853C45')
   b(-3,.22,.362,.61,.49,1.02,walnut);b(-3,.22,1.382,.69,.52,.047,brass)
   C.text('AN’S   ·   CULTURE',...pt(0,-.781),h+2,3.3,.4,a,walnut,white)
  }else if(['two','meal','high','meeting'].includes(k)){
   let tall=k==='high',H=tall?1.05:.742,m=n/2,dep=k==='meeting'?1.13:.62
   table(w,dep,H)
   for(const s of [-1,1])for(let j=0;j<m;j++){
    const u=((j+.5)/m-.5)*w
    seat(u,s*(D/2-.232),s,tall)
    if(f===16||f===17||k==='two'){if((j+seq+s)%3)set7(u,s*.16,H+.012,j+(s>0?1:0));c(u,s*.16,H,.101,.012,white);b(u+.15,s*.159,H,.046,.18,.012,brass)}
    else if(k==='meeting')b(u,s*.35,H,.209,.285,.008,white)
   }
   if(f===16||f===17){c(0,0,H,.048,.136,brass);c(0,0,H+.136,.065,.055,light)}
  }else if(k==='school'||k==='desk'||k==='manager'){
   table(w,D-.51,.746,-.25);for(let j=0;j<n;j++)seat(((j+.5)/n-.5)*w,D/2-.224)
   if(k!=='school'){display(0,-.28,.746);b(w*.335,-.249,.034,.31,.47,.659,metal);b(-w*.3,-.24,.746,.216,.296,.022,white)}
   else b(-.24,-.244,.746,.27,.23,.017,teal)
  }else if(k==='teach'||k==='demo'||k==='island'){
   table(w,D,.88,0,k==='teach'?oak:metal);b(0,0,.079,w-.15,D-.11,.74,k==='teach'?walnut:'#D7DAD4')
   if(k==='teach')display(.18,-.13,.88)
   else{b(-.416,0,.88,.562,.404,.018,dark);c(-.41,0,.898,.164,.18,metal);b(.412,0,.88,.51,.33,.018,oak);b(.414,.18,.88,.035,.035,.274,metal)}
  }else if(k==='sofa'||k==='suite'||k==='wait'){
   const pair=k==='suite'
   sofa(.272-D/2,-1,pair?n/2:n,w)
   if(pair)sofa(D/2-.272,1,n/2,w)
   if(k!=='wait'){table(w*.69,.38,.39,pair?0:D/2-.21,walnut);b(0,pair?0:D/2-.21,.391,.225,.164,.013,white)}
  }else if(k==='locker'){
   b(0,0,.03,w-.002,D,1.823,'#776B5A')
   for(let j=0;j<2;j++){
    const z=.077+j*.883
    b(0,D/2,z,w-.014,.023,.875,j?'#C1B7A4':'#D9CCBB')
    b(.078,D/2+.017,z+.49,.026,.025,.119,dark);b(-.062,D/2+.017,z+.75,.085,.008,.043,white)
    for(let i=0;i<3;i++)b(0,D/2+.016,z+.066+.026*i,.134,.006,.009,'#72695C')
   }
  }else if(k==='bench'){table(w,D,.47,0,oak)}
  else if(k==='bar'){
   b(0,-.258,.054,w-.09,.473,.93,walnut);b(0,-.258,.984,w,.556,.066,brass)
   for(let j=0;j<n;j++){const u=((j+.5)/n-.5)*w;seat(u,D/2-.237,1,true);c(u,-.194,1.05,.062,.114,white)}
  }else if(['pos','info','coffee','return','serve'].includes(k)){
   b(0,0,.05,w-.065,D-.055,.885,walnut);b(0,0,.935,w,D,.065,white)
   for(let j=0;j<Math.floor(w/.112);j++)b(.066+j*.112-w/2,.5*D-.018,.116,.032,.026,.765,oak)
   if(k==='serve'||k==='return'){
    for(let j=0;j<5;j++){c((j-2)*w*.19,0,1,.169,.079,k==='return'?white:metal);c((j-2)*w*.19,0,1.079,.146,.014,k==='return'?ash:'#BA864E')}
    b(0,0,1.486,w,D*.79,.046,metal);for(let j of [-1,1])b(w*.45*j,0,1,.034,.034,.486,metal)
   }else{
    display(-w*.246,-.084,1)
    if(k==='coffee'){b(.257,-.04,1,.511,.431,.36,ink);b(.257,.11,1.36,.536,.138,.1,metal);for(let j=0;j<4;j++)c(.64+j*.094,.13,1,.042,.13,white)}
    else b(.34,.1,1,.178,.202,.089,dark)
   }
  }else if(['rack','files','vault','books','print'].includes(k)){
   const alt22=k==='rack'&&f>=16?++rack22:0
   const H=alt22?[1.73,1.97,1.59,1.86,1.93][(alt22+f)%5]:(k==='print'?.87:1.884)+max(0,shape21)*.036
   b(0,-D/2+.017,.03,w,.034,H,veneer)
   for(const s of [-1,1])b(s*(w/2-.019),0,.036,.036,D,H,metal)
   const count22=alt22?3+(alt22+f)%3:k==='print'?2:5
   if(alt22){
    b(0,0,H+.03,w,D,.041,veneer)
    if(alt22%2)b(w*.08,-D*.5+.043,.044,.028,.012,H-.014,brass)
   }
   for(let j=0;j<count22;j++){
    let z=alt22?.09+j*(H-.083)/count22:.102+j*(.395+max(0,shape21)*.008);b(0,0,z,w,D,.035,k==='rack'?metal:ash)
    if(shape21===1||shape21===3)b(0,D*.486,z+.036,w,.016,.038,edge)
    let N=Math.floor(w/(k==='books'?.097:.27))
    prev='';rep=0;N=max(2,N-j%2)
    for(let i=0;i<N;i++){
     const pos=((i+.5)/N-.5)*(w-.079),W=(w-.079)/N-.014,k7=(mode+i+j+rot)%4
     if(k==='rack'&&k7%2)set7(pos,.024,z+.035,i+j)
     else if(k7===3){b(pos,0,z+.035,W,D*.7,.103,white);b(pos,0,z+.138,W*.84,D*.63,.04,tone);stock7('folio')}
     else if(k7===1){b(pos,0,z+.035,W,D*.74,.125,veneer);b(pos,0,z+.16,W*.87,D*.79,.073,fabric[(i+j)%5]);stock7('stack')}
     else{b(pos,0,z+.035,W,D*.71,.207+.036*((i+j+rot)%3),fabric[(i+j+mode)%5]);if(k7===2)b(pos,D*.36,z+.088,W*.76,.013,.031,white);stock7(k7===2?'file':'book')}
    }
   }
  }else if(k==='board'){b(0,0,.96,w,D,1.222,teal);b(0,D/2,.984,w-.05,.006,1.157,white)}
  else if(k==='wash'||k==='copy'||k==='water'){
   const H=k==='water'?1.183:.894;b(0,0,.046,w,D,H,metal)
   b(0,D/2,.662,w*.927,.017,.197,dark);b(0,0,H+.046,w*.94,D*.9,.027,white)
   if(k==='water')c(0,0,H+.073,.126,.283,'#9CC5CD')
   else b(0,D/2+.015,.54,w*.67,.03,.026,ink)
  }else Q.failures.push(sid+' / '+k)
 }
 if(!d.pictures20)return
 const textures=[],jobs=[]
 function atlas(name){
  let tex
  jobs.push(new Promise(resolve=>{
   tex=new T.TextureLoader().load('retail/gallery20/'+name+'.webp?v=20e',()=>resolve(),undefined,()=>{Q.failures.push(name+' 그림 불러오기 오류');resolve()})
   tex.encoding=T.sRGBEncoding;tex.anisotropy=4
  }))
  textures.push(tex)
  return new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})
 }
 function map(o,[u,v,w,t]){
  const uv=o.geometry.attributes.uv
  for(let i=0;i<4;i++)uv.setXY(i,u+(i%2)*w,v+(i<2?t:0))
  uv.needsUpdate=true
 }
 const paintings=atlas(f+'F')
 function pic(mat,x,y,z,w,t,a,uv){
  const m=C.plane(x,y,h+z,w,t,a,mat);m.geometry=m.geometry.clone();map(m,uv)
  return m
 }
 const room=new Map()
 for(const q of d.gallery20){
  room.set(q.id,q)
  const [border,...voids]=d.zones[d.zoneIDs.indexOf(q.id)][2]
  const pts=p=>p.map(([x,y])=>new T.Vector2(x,y))
  let shape=new T.Shape(pts(border))
  for(const cut of voids)shape.holes.push(new T.Path(pts(cut)))
  const floor=new T.ShapeGeometry(shape);floor.rotateX(-half);floor.translate(0,h+.019,0)
  C.add(new T.Mesh(floor,C.mtl(q.바닥색)))
  for(const {n,자리:[x,y]}of q.가운데){
   if(n==='진열대'){
    box(x,y,.022,.74,1.53,.733,walnut)
    box(x,y,.755,.8,1.6,.056,brass)
    box(x,y,.811,.8,1.6,.284,C.glass('#CFD9DB',.094))
   }else{
    const a=q.id.startsWith('12F-3')&&['3','4'].includes(q.id.slice(-1))?half:0
    box(x,y,.039,1.14,.35,.347,walnut,a);box(x,y,.386,1.34,.53,.081,'#B59877',a)
   }
  }
  let [x,y]=q.카메라
  cyl(x,y,2.798,.083,.144,ink);cyl(x,y,2.93,.114,.095,white)
  ;[x,y]=q.지킴이
  cyl(x,y,.027,.19,.045,metal);cyl(x,y,.072,.033,.429,dark);cyl(x,y,.501,.212,.066,teal)
 }
 for(const [key,x,y,z,A,w,t,uv,title,author,year,owner,tag,line,lights,how]of d.pictures20){
  const q=room.get(key.slice(0,6)),flat=A===null,a=flat?half:A,{pt,b,c}=local(x,y,a)
  const glass=how.includes('벽 유리'),off=flat?0:glass?0:.099,frame=glass?.032:.057
  const m=pic(paintings,...pt(0,off+.014),z,w,t,a,uv);Q.pictures++
  if(flat){
   m.rotation.order='YXZ';m.rotation.x=-PI*5/12
   const label=C.plane(...pt(0,.246),h+.895,.264,.106,a,C.mtl(white))
   label.rotation.order='YXZ';label.rotation.x=-PI*5/12
   C.label('flat'+key,...pt(0,.246),h+.915,.264,.106,'U',(g,W,H)=>{
    g.fillStyle=white;g.fillRect(0,0,W,H);g.fillStyle=ink;g.font='bold 12px sans-serif';g.fillText(title,4,16,W-8);g.fillText('전시용 복제',4,34,W-8)
   })
   continue
  }
  const bg=q?.벽색||'#DDDACF',L=w+frame*2
  b(0,off-.037,z-t/2-frame,L,.054,t+frame*2,glass?ash:walnut)
  b(0,off,z-t/2-frame*.49,w+frame,.022,t+frame,brass)
  if(glass){
   let panel=max(w+.171,key.includes('-K')?.537:.565)
   b(0,-.083,.03,panel,.364,.63,walnut);b(0,-.11,.66,panel,.052,1.637,bg)
   b(0,.124,.66,panel,.011,1.638,C.glass('#D7E9E9',.097))
   b(0,.001,2.298,panel,.289,.052,walnut);b(0,.089,2.272,panel-.068,.038,.026,light)
   for(let i of [-1,1])b(i*(panel/2-.011),.123,.66,.016,.016,1.633,brass)
  }else{
   const H=min(3.201,headroom(x,y)||3.201)
   if(H>z+t*.5+.061){b(0,.053,.041,L+.075,.01,H-.041,bg);b(0,.066,.044,L+.081,.017,.076,walnut)}
   const N=lights.includes('2개')?2:1
   for(let i=0;i<N;i++){
    const u=N===1?0:(i-.5)*w*.53
    c(u,.795,H-.194,.066,.191,dark);c(u,.795,H-.205,.058,.011,light)
   }
  }
  let X,Y,Z
  if(!glass&&tag[0]!=null){[X,Y,Z]=tag;X+=.167*sin(a);Y-=.167*cos(a)}
  else{[X,Y]=pt(0,.159);Z=.847}
  C.label('cap'+key,X,Y,h+(Z||1.2),.18,.12,a,(g,W,H)=>{
   g.fillStyle='#FAF5EA';g.fillRect(0,0,W,H);g.fillStyle=dark
   for(const [i,s]of [title,author+' · '+year,owner,'전시용 복제'].entries()){g.font=i===0?'bold 12px sans-serif':'9px sans-serif';g.fillText(s,3,12+11*i,W-6)}
  })
  if(line)b(0,.72,.024,L+.092,.028,.004,brass)
  else{
   for(let i of [-1,1]){c(i*L*.5,.706,.024,.069,.02,brass);c(i*L*.5,.706,.044,.014,.374,brass)}
   b(0,.706,.394,L,.017,.017,'#91554A')
  }
 }
 for(let [x0,y0,x1,y1]of d.ticket20){
  const a=x1-x0>1?(x0>40?PI:0):(x0>40?-half:half)
  const {pt,b,c}=local((x0+x1)/2,(y0+y1)/2,a)
  b(0,0,.025,1.166,.555,.899,walnut);b(0,0,.924,1.2,.6,.046,ash)
  b(-.21,0,.97,.042,.074,.23,ink);b(-.21,0,1.085,.307,.041,.217,dark)
  b(.28,.074,.97,.206,.16,.089,metal);c(0,-.535,.021,.135,.431,dark);c(0,-.535,.452,.204,.057,teal)
  C.text('매표   ·   TICKETS',...pt(0,.283),h+.686,.857,.139,a,white,walnut)
  Q.ticket++
 }
 // The two galleries share one continuous stair between floor origins.
 const dz=f===12?-4.2:0
 function flight(x,y,s,r){
  for(let j=0;j<12;j++){
   const z=dz+r+(j+1)*.175,V=y+s*(j*.27+.135)
   if(j<11){box(x,V,z-.14,1.5,.271,.14,'#B5A796');box(x,V,z,1.502,.27,.023,ash)}
   box(x,V-s*.128,z-.175,1.5,.015,.175,walnut)
   if(!(j%2)||j===11)for(const dir of [-1,1])cyl(x+.737*dir,y+j*s*.27,z,.019,1.2,brass,6)
  }
  Q.stairs+=12
 }
 function rail(points){
  for(let i=1;i<points.length;i++){
   const [x,y,z]=points[i-1],[u,v,t]=points[i]
   for(const H of [.92,1.2])C.bar(x,y,h+dz+z+H,u,v,h+dz+t+H,H<1?.03:.021,H<1?walnut:brass,8)
  }
  for(const [x,y,z]of [points[0],points.at(-1)]){
   C.bar(x,y,h+dz+z+1.2,x,y,h+dz+z+.66,.023,brass)
   C.bar(x,y,h+dz+z+.92,x,y,h+dz+z+.78,.032,walnut)
  }
 }
 flight(8.8,53.06,1,0);flight(8.8,57.53,1,2.1);flight(66.7,51.4,1,0);flight(68.3,54.37,-1,2.1)
 box(8.8,56.78,dz+1.982,1.5,1.5,.141,ash);box(67.5,55.12,dz+1.982,3.2,1.5,.141,ash)
 for(const i of [-1,1]){
  const x=8.8+.737*i,U=66.7+.737*i,V=68.3-.737*i,y=i<0?55.831:54.4
  rail([[x,53.06,.175],[x,56.03,2.1],[x,57.53,2.1],[x,60.5,4.2]])
  rail([[U,51.4,.175],[U,54.37,2.1],[U,y,2.1],[V,y,2.1],[V,54.37,2.275],[V,51.4,4.2]])
  if(i<0)for(const j of [U,V])cyl(j,y,dz+2.1,.021,1.2,brass,6)
 }
 if(d.media20){
  const media=atlas('media'),second=media.clone()
  second.transparent=true;second.depthWrite=false
  const m=C.dynamic(pic(media,12.66,49.149,1.744,5.432,2.73,PI,d.media20[0]))
  const m2=C.dynamic(pic(second,12.66,49.155,1.744,5.432,2.73,PI,d.media20[1]))
  box(12.66,49.121,.33,5.562,.044,2.842,ink)
  Q.media=d.media20.length;let last=-1
  C.hooks.push((dt,clock)=>{
   const time=clock/7,k=Math.floor(time)%Q.media
   if(k!==last){last=k;map(m,d.media20[k]);map(m2,d.media20[(k+1)%Q.media]);Q.frame=k}
   second.opacity=max(0,(time%1-.75)*4)
  })
 }
 C.readyUpper20=Promise.all(jobs)
 C.upper19Free=()=>textures.forEach(t=>t.dispose())
}
