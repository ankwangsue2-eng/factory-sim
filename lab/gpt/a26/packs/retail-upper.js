// Sky museum, cultural centre, offices and dining. Dimensions are in plan metres.
// 미디어아트관 = 문 없는 남쪽 벽이 정면 스크린, 의자는 모두 남쪽(광수 12/29 09:49). 기본 끔 — 주소에 &seat43=a(두 줄 11자리) · &seat43=b(세 줄 16자리). 둘 다 휠체어 2.
// 의자 자리는 아직 임시(광수가 문 하나로 합칠지 정하는 중). 자리 숫자는 여기 한 곳(도면 m): 긴 의자 = [가운데 x, y, 자리 수], 휠체어 = [가운데 x, y], glow = 바닥 빛 띠 길이. 근거 = 인테리어·배치 전문가 글(장부 43)
window.Seat43=(()=>{
 const {PI,max,min,round}=Math,W1=.6,DEEP=.58,H=.42
 const PLAN={
  a:{benches:[[13.15,52.85,3],[15.25,52.85,4],[12.55,54.58,4]],wheels:[[11.8,52.44],[14.2,54.17]],glow:2.9},
  b:{benches:[[12.55,51.55,4],[15.25,51.55,5],[12.85,53.28,5],[14.05,55.01,2]],wheels:[[11.8,54.6],[12.75,54.6]],glow:1.9}}
 const ON='' // 고른 안('a'|'b')을 늘 켤 때. python3 tools/seat43_on.py a|b 가 층 자료와 함께 바꿈
 const key=(/[?&]seat43=([ab0])(?:&|$)/.exec(globalThis.location?.search||'')||[])[1]||ON,plan=PLAN[key]
 const OLD=[[10.5,53.65,12.9,54.1],[10.5,55.5,12.9,55.95]] // 앞 의자 둘(층 자료 237·238)
 const SCREEN={x0:8.2,x1:16.8,z0:.35,z1:3.65,X0:8.13,X1:16.87,Z0:.25,Z1:3.72,y:49.16} // 영상과 테두리(옆벽 영상 면·11층 벽 영상 위 끝에 맞춤)
 const seats=p=>p.benches.flatMap(([x,y,n])=>Array.from({length:n},(_,i)=>[x+(i-(n-1)/2)*W1,y])) // 모두 남쪽을 봄
 const lin=(T,c)=>new T.Color(c).convertSRGBToLinear()
 const mesh=(C,T,name,pos,idx,extra,mat)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));for(const [k,v,n]of extra)g.setAttribute(k,new T.Float32BufferAttribute(v,n));g.setIndex(idx);g.computeVertexNormals();const m=C.add(new T.Mesh(g,mat),true)/* 따로 그림: 층을 합칠 때 양쪽 면이 되어 뒤에서 검은 판으로 보였음 */;m.name=name;return m}
 // 정면 스크린과 앞 바닥에 비친 빛. 뒤(남쪽)에서는 안 보이는 한쪽 면
 function screen(C,T,h,tex){
  if(!plan)return
  const S=SCREEN,U=x=>.04+(S.x1-x)/(S.x1-S.x0)*.92,V=z=>.12+(z-S.z0)/(S.z1-S.z0)*.63
  const wall=(x0,x1,z0,z1,y,name,mat)=>mesh(C,T,name,[x1,h+z0,-y,x0,h+z0,-y,x0,h+z1,-y,x1,h+z1,-y],[0,1,2,0,2,3],[['uv',[U(x1),V(z0),U(x0),V(z0),U(x0),V(z1),U(x1),V(z1)],2]],mat)
  wall(S.X0,S.X1,0,S.Z1,49.09,'미디어아트관 정면 벽 43',new T.MeshBasicMaterial({color:lin(T,'#161925')}))
  const film=new T.MeshBasicMaterial({map:tex});film.color.setScalar(1.6);wall(S.x0,S.x1,S.z0,S.z1,S.y,'미디어아트관 정면 스크린 43',film)
  const bar=(x0,x1,z0,z1,y1,c)=>{const m=C.box((x0+x1)/2,(49.1+y1)/2,h+z0,x1-x0,y1-49.1,z1-z0,c);m.userData.wall18='S'},line=C.glow('#FFE3B0',.8),t=.03
  for(const [a,b]of [[S.X0,S.x0],[S.x1,S.X1]])bar(a,b,S.Z0,S.Z1,49.185,'#0E1118')
  bar(S.x0,S.x1,S.Z0,S.z0,49.185,'#0E1118');bar(S.x0,S.x1,S.z1,S.Z1,49.185,'#0E1118')
  bar(S.x0,S.x0+t,S.z0,S.z1,49.19,line);bar(S.x1-t,S.x1,S.z0,S.z1,49.19,line);bar(S.x0+t,S.x1-t,S.z0,S.z0+t,49.19,line);bar(S.x0+t,S.x1-t,S.z1-t,S.z1,49.19,line)
  // 바닥 빛 띠: 멀어지며 사라짐. 계단 앞(x 9.55 서쪽)은 y 51.5 에서 끝남
  const L=plan.glow,K=[[0,1],[.48,1],[.74,.5],[1,0]],X=[[S.x0,min(L,2.4)],[9.55,min(L,2.4)],[10.4,L],[S.x1,L]],pos=[],uv=[],col=[],wash=[],idx=[]
  for(const [x,l]of X)for(const [k,a]of K){const d=k*l;pos.push(x,h+.04,-(49.1+d));uv.push(U(x),V(.1+1.2*d*(L<2.5?1.35:1)));col.push(a,a,a);const w=1-k;wash.push(.035*w,.056*w,.084*w)}
  for(let i=0;i<X.length-1;i++)for(let j=0;j<K.length-1;j++){const a=i*K.length+j,b=a+K.length;idx.push(a,b,b+1,a,b+1,a+1)}
  const add=o=>new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,...o}),lit=add({map:tex});lit.color.setScalar(1.7)
  mesh(C,T,'미디어아트관 스크린 빛 띠 43',pos,idx,[['uv',uv,2],['color',col,3]],lit).renderOrder=1
  mesh(C,T,'미디어아트관 스크린 빛 번짐 43',pos,idx,[['color',wash,3]],add({})).renderOrder=1
 }
 function draw(C,T,f,h){
  if(!plan)return
  const pos=[],col=[],idx=[],sp=[],su=[],si=[],P={}
  const paint=(c,k)=>{const q=P[c]??=lin(T,c);return [q.r*k,q.g*k,q.b*k]}
  // 윗모서리를 조금 깎은 상자(방석이 푹신해 보이게)
  const quad=(p,c,k)=>{const n=pos.length/3;for(const [x,y,z]of p){pos.push(x,h+z,-y);col.push(...paint(c,k))}idx.push(n,n+1,n+2,n,n+2,n+3)}
  const box=(x0,x1,y0,y1,z0,z1,side,top,e=0)=>{
   const b=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],t=[[x0+e,y0+e],[x1-e,y0+e],[x1-e,y1-e],[x0+e,y1-e]],m=z1-e*.8
   ;[1,.86,.74,.8].forEach((k,i)=>{const j=(i+1)%4;quad([[...b[i],z0],[...b[j],z0],[...b[j],m],[...b[i],m]],side,k);if(e)quad([[...b[i],m],[...b[j],m],[...t[j],z1],[...t[i],z1]],top,.8+.12*k)})
   quad(t.map(q=>[...q,z1]),top,1)}
  for(const [x,y,n]of plan.benches){
   const l=x-n*W1/2,r=x+n*W1/2,s=y-DEEP/2,b=y+DEEP/2-.1
   box(l+.05,r-.05,s+.05,b+.05,0,.06,'#141824','#141824');box(l,r,s,b,.06,.3,'#363E50','#363E50');box(l+.02,r-.02,s+.03,b,.3,.4,'#5D677C','#5D677C')
   for(let i=0;i<n;i++)box(l+i*W1+.005,l+(i+1)*W1-.005,s,b,.3,H,'#363E50','#6F7A90',.03)
   box(l,r,b,b+.1,.06,.72,'#4C566B','#4C566B');box(l,r,b,b+.1,.72,.74,'#C2A878','#C2A878')
   const o=.16,c=.08,g=[[l-o,s-o,0],[r+o,s-o,0],[r+o,b+.1+o,0],[l-o,b+.1+o,0],[l+c,s+c,1],[r-c,s+c,1],[r-c,b+.1-c,1],[l+c,b+.1-c,1]],k=sp.length/3
   for(const [u,v,a]of g){sp.push(u,h+.042,-v);su.push(a,.5)}for(let i=0;i<4;i++){const j=(i+1)%4;si.push(k+i,k+j,k+4+j,k+i,k+4+j,k+4+i)}si.push(k+4,k+5,k+6,k+4,k+6,k+7)}
  mesh(C,T,'미디어아트관 의자 43',pos,idx,[['color',col,3]],new T.MeshBasicMaterial({vertexColors:true}))
  const flat=(tex,o)=>new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,...o}),sheet=(w,t)=>{const c=document.createElement('canvas');c.width=w;c.height=t;return [c,c.getContext('2d')]}
  const [sv,q]=sheet(64,4),fade=q.createLinearGradient(0,0,64,0);for(const [k,a]of [[0,0],[.2,.07],[.45,.34],[.67,.68],[1,.85]])fade.addColorStop(k,`rgba(8,9,20,${a})`);q.fillStyle=fade;q.fillRect(0,0,64,4)
  mesh(C,T,'미디어아트관 의자 그림자 43',sp,si,[['uv',su,2]],flat(new T.CanvasTexture(sv))).renderOrder=2
  // 휠체어 자리: 폭 0.9 × 길이 1.4, 스크린 쪽(남쪽) 변만 굵고 밝게. 그림은 위가 북쪽
  const [cv,x]=sheet(180,280);x.lineCap=x.lineJoin='round';x.strokeStyle=x.fillStyle='#9FB6CC';x.globalAlpha=.55;x.lineWidth=8;x.strokeRect(5,5,170,270);x.globalAlpha=.8;x.fillStyle='#E8F2FA';x.fillRect(0,260,180,20)
  x.globalAlpha=.7;x.lineWidth=9;x.translate(24,58);x.beginPath();x.arc(66,14,10,0,7);x.fill();x.strokeStyle='#C9DCE6';x.beginPath();x.moveTo(64,34);x.lineTo(68,68);x.lineTo(98,68);x.lineTo(112,100);x.moveTo(66,48);x.lineTo(92,48);x.stroke();x.beginPath();x.arc(66,80,28,-2.1,-5.85,true);x.stroke()
  const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;const mark=flat(tex,{polygonOffsetFactor:-3})
  for(const [X,Y]of plan.wheels){const g=new T.PlaneGeometry(.9,1.4);g.rotateX(-PI/2);g.translate(X,h+.043,-Y);const m=C.add(new T.Mesh(g,mark),true);m.name='미디어아트관 휠체어 자리 43';m.renderOrder=2}
  if(C.upper20Report)C.upper20Report.seat43={안:key,자리:seats(plan).length,휠체어:plan.wheels.length,세모:(idx.length+si.length)/3}
 }
 // 12층에서 내려다보는 11층 속(inside-11F-open) 자료에서 옛 의자와 옛 화면판 세모만 뺌
 function open(g,T){if(!plan)return;const P=g.attributes.position,I=g.index.array,k=[],B=[...OLD.map(([a,b,c,d])=>[a-.25,b-.25,c+.25,d+.25,.55]),[9.7,49.085,15.6,49.24,3.4]];for(let i=0;i<I.length;i+=3)if(!B.some(([a,b,c,d,t])=>[0,1,2].every(j=>{const n=I[i+j],x=P.getX(n),y=-P.getZ(n);return P.getY(n)<t&&x>a&&x<c&&y>b&&y<d})))k.push(I[i],I[i+1],I[i+2]);g.setIndex(new T.BufferAttribute(new Uint32Array(k),1))}
 // 층 자료에서 옛 의자 둘을 빼고(그리기는 draw 하나), 11층 사람 자리(의자 줄 76~83, 쉼 자리 18~25)를 새 자리로 바꿈. 걷는 길은 엔진이 이 줄에서 그때 셈
 function floor(id,data,people){
  if(!plan||id!=='11F'&&id!=='12F')return
  const u=data?.['unit'+parseInt(id)];for(const k of ['items','below'])if(u?.[k])u[k]=u[k].filter(q=>!(q[1].room==='미디어아트관'&&q[1].kind==='bench'))
  if(id!=='11F'||!people||people.seat43)return;people.seat43=key
  const {D,F}=people,old=D.chairs.flatMap((c,i)=>OLD.some(([a,b,p,q])=>c[0]-260>a&&c[0]-260<p&&18-c[1]>b&&18-c[1]<q)?[i]:[]),rest=old.map(i=>F.rests.findIndex(q=>q[3]===i))
  if(!old.length)return // 사람 자료를 새 의자로 이미 다시 만든 뒤
  if(old.length!==8||rest.includes(-1)){console.warn('[의자 43] 옛 자리를 못 찾음',old.length);return}
  const r=v=>round(v*1e3)/1e3
  seats(plan).forEach(([x,y],i)=>{const j=old[i]??D.chairs.length,X=r(260+x),Z=r(18-y)
   D.chairs[j]=[X,Z,0,-1,.44,DEEP,0,H,W1];F.upper.chairs[j]=H;F.sit9[j]={slide:0,k:0,pre:[],go:[0,.6,0,.52],q:[0,.045]};F.rests[rest[i]??F.rests.length]=[X,r(Z+.045),0,j]})
 }
 return {key,plan,PLAN,SCREEN,seats,draw,screen,open,floor}
})()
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
 // 11F-32 여덟 점과 11F-36 열일곱 점. 두 방에 안개 낀 섬(1)을 한 점씩 걸고 12층에서는 아래 방만 같이 바꿈.
 const small42=[1,21,15,20,2,24,23,4],hall42=[1,3,8,5,6,11,7,10,9,12,13,14,18,16,17,22,19]
 function hang42(m,n){
  if(!n||!window.artTile42)return
  const {x:w,y:t}=m.scale,uv=window.artTile42(C,n,w,t)
  const face=pic(C.art42.mat,m.position.x,-m.position.z,m.position.y-h,w,t,m.rotation.y,uv)
  face.translateZ(.010) // 원래 그림의 법선 방향으로 10 mm. 틀·조명·명패에는 손대지 않음.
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
 const back26=[] // 창가에 등을 댄 벽 유리 진열장(뒤판이 바깥 유리에서 보임)
 for(const [key,x,y,z,A,w0,t0,uv,title,author,year,owner,tag,line,lights,how]of d.pictures20){
  // Keep the proportions of the picture itself when the plan size would squeeze it by more than a tenth.
  const own=uv[2]/uv[3],off20=abs(w0/t0/own-1)>.1,w=off20?Math.sqrt(w0*t0*own):w0,t=off20?w/own:t0
  const q=room.get(key.slice(0,6)),flat=A===null,a=flat?half:A,{pt,b,c}=local(x,y,a)
  const glass=how.includes('벽 유리'),off=flat?0:glass?0:.099,frame=glass?.032:.057
  const m=pic(paintings,...pt(0,off+.014),z,w,t,a,uv);Q.pictures++
  if(f===11&&how==='벽(액자)'&&key.startsWith('11F-32-M'))hang42(m,small42[Number(key.slice(8))-1])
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
   if(f===11&&abs(x-40)>35.5&&sin(a)*(x-40)<-.9)back26.push([x,y,a,panel])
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
    // keep26: 앞벽을 낮출 때 1.2 m 높이로 납작하게 눌려 까만 팔각 판이 되던 것. 레일·받침처럼 제자리에 둠(12/24)
    for(const o of [c(u,.795,H-.194,.066,.191,dark),c(u,.795,H-.205,.058,.011,light)])o.userData.keep26=true
   }
  }
  let X,Y,Z
  if(!glass&&tag[0]!=null){[X,Y,Z]=tag;X+=.167*sin(a);Y-=.167*cos(a)}
  else{[X,Y]=pt(0,.159);Z=.847}
  if(!glass){const s26=local(X,Y,a),Z26=Z||1.2 // 12/25: 유리 앞에 글판만 떠 보이던 것 — 뒤판, 창가 방은 바닥까지 가는 기둥
   s26.b(0,-.009,Z26-.075,.21,.014,.15,walnut)
   if(Math.abs(x-40)>35.5){s26.b(0,-.02,.012,.024,.013,Z26-.08,brass);s26.b(0,-.009,.0,.17,.13,.012,dark)}
  }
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
 // 12/25 F4: 11층 창가 벽 유리 진열장 뒤판 — 밖 모형(tools/inside26.py posters)에만 있던 전시 안내 그림을 층 안에도 같은 자리·같은 크기·같은 모양으로.
 // 붙은 장(사이 0.2 m 안)을 한 장으로 묶고, 밖에서 볼 때 왼쪽부터 차례로. 전시 이름은 gallery20 그대로.
 if(back26.length){
  const name26=id=>(d.gallery20.find(q=>q.id===id)||{}).주제||''
  const T26=[[name26('11F-32'),'작은 전시실 3','#264A5C','#7EA4A0','#DEC496'],[name26('11F-31'),'작은 전시실 1','#5C3026','#C4784E','#EED6AA'],
   [name26('11F-36'),'큰 전시실','#284638','#708E68','#E2D6B2'],['빛과 움직임','미디어아트관','#2C284E','#7662A0','#ECBC8C']]
  const along=r=>abs(sin(r[2]))>.5?r[1]*sin(r[2]):r[0]*-cos(r[2]),runs=[] // 벽 따라 자리(밖에서 볼 때 오른쪽이 +… 왼쪽부터 = 큰 값부터)
  for(const r of back26.sort((p,q)=>Math.round((p[2]-q[2])*8)||along(q)-along(p))){
   const v=along(r),last=runs[runs.length-1]
   if(last&&abs(last.a-r[2])<.01&&last.lo-(v+r[3]/2)<.2){last.lo=v-r[3]/2;last.n++}
   else runs.push({a:r[2],x:r[0],y:r[1],v,hi:v+r[3]/2,lo:v-r[3]/2,n:1})
  }
  runs.filter(r=>r.hi-r.lo>1.2).forEach((r,i)=>{
   const [title,roomName,c0,c1,c2]=T26[i%4],W_=r.hi-r.lo,mid=(r.hi+r.lo)/2-r.v,{pt}=local(r.x,r.y,r.a),cut=title.lastIndexOf(' ')
   const A_=cut>0?title.slice(0,cut):title,B_=cut>0?title.slice(cut+1):''
   // 판은 받침 속(0.28 m)까지 내려 둠: 벽에 '걸린 것'으로 잡히면 앞벽 낮출 때 통째로 숨어 버림(첫 묶음이 그랬음). 받침 속 부분은 안 보임.
   C.label('back26|'+i,...pt(abs(sin(r.a))>.5?mid/sin(r.a):-mid,-.142),h+.28+2.017/2,W_,2.017,r.a+PI,(g,W,H0)=>{
    const H=H0*1.637/2.017;g.fillStyle=walnut;g.fillRect(0,0,W,H0)
    const u=min(W/10,H/9.1);g.fillStyle=c0;g.fillRect(0,0,W,H);g.fillStyle=c2;g.fillRect(0,H*.8,W,H*.2)
    g.beginPath();g.arc(W-u*2.7,H*.42+u*1.5,u*1.5,0,PI*2);g.fill();g.fillStyle=c1;g.fillRect(0,H*.6,W,H*.2)
    g.textBaseline='top';g.textAlign='left'
    const tx=(x,y,v,n,c)=>{g.font='bold '+n+'px sans-serif';while(n>4&&g.measureText(v).width>W-x-u*.7){n*=.94;g.font='bold '+n+'px sans-serif'}g.fillStyle=c;g.fillText(v,x,y+n*.12)}
    tx(u*.8,H*.04,'11층 하늘 미술관',u*.95,c2);tx(u*.8,H*.155,A_,u*1.35,'#FAF6EE');tx(u*.8,H*.155+u*1.75,B_,u*1.9,'#FAF6EE');tx(u*.8,H*.82,roomName,u*1.05,c0)
   })
  })
 }
 // K24 · 11·12층 하늘 미술관 큰 전시실(11F-36, 11·12층 통)·회랑(12F-36) 채우기(부장 12/19 22:45).
 // 벽 그림은 실제 작품을 베끼지 않음 — 이 코드가 씨앗 숫자로 그린 독창 추상·풍경 느낌 그림(캔버스 한 장에 구움).
 // 작가 이름 없음(AN'S 미술관 소장품). 액자·작품 조명·설명판·조각 받침·관람 의자. 12층 층 보기에서는 뚫린 곳 아래 11층 방도 같이 그림.
 if(f===11||f===12){
  const PAL24=[['#E9E2D0','#9DB0B5','#5F7A86','#34495A','#1E2A33','#C9A86A'],['#F3E6CF','#E3A86B','#C9673F','#7E3B2E','#3A2A2A','#F2D27A'],
   ['#E6EEE6','#A8C3A0','#6D9374','#3F6150','#22362E','#D8C27A'],['#EDE7F0','#B7A9CF','#7C6FA6','#4A4672','#24233D','#E7B7A8'],
   ['#F4EFE6','#D9C9A8','#A99674','#6E6352','#2F2C27','#B8452F'],['#E8F0F4','#9CC7DA','#3F8FB3','#235D7D','#122F43','#F0C35B'],
   ['#F5ECE4','#E9B9A6','#D77F6B','#9C4F4B','#4C2D35','#8FB1A0'],['#EFEFEA','#C8CDC3','#8E9A8C','#56635A','#2B3330','#D9A441']]
  const TITLE24=['새벽 능선','푸른 들판','물결 연습 I','노을 띠','겹친 산','달 아래 갈대','붉은 원','바람의 선','남쪽 바다','초록 쉼표','안개 골짜기','네모 정원',
   '가을 언덕','빛의 층','흐르는 강','조각 하늘','별빛 들판','해 질 녘 섬','고요한 호수','봄 물감','눈 덮인 봉우리','파란 리듬','들꽃 지도','저녁 길',
   '물결 연습 II','두 개의 해','소금 창고','비 온 뒤 숲','먼 섬','오후의 창','작은 우주','바위와 물','산책','마른 풀','빛 조각','강가 마을']
  const MAT24=['캔버스에 유채','캔버스에 아크릴','종이에 수채','한지에 먹·채색','나무판에 유채','캔버스에 혼합 재료']
  // [벽,벽 따라 자리,가운데 높이,폭,높이,액자] — 벽: S(y49)·N(y60.5)·E(x72)·W(x63), 문 열린 폭+0.3 m 밖
  const HANG24={
   11:[['E',50,1.1,.9,.6,1],['E',51.3,1.1,.9,.6,1],['E',52.6,1.1,.9,.6,1],['E',50,1.95,.9,.72,1],['E',51.3,1.95,.9,.72,1],['E',52.6,1.95,.9,.72,1],
    ['W',50.15,1.1,.8,.6,2],['W',51.75,1.1,.8,.6,2],['W',50.15,1.9,.8,.65,2],['W',51.75,1.9,.8,.65,2],['W',57,1.5,.7,.85,0],['W',59.55,1.5,.8,1,0],
    ['N',69.35,1.5,1.1,.8,3],['N',70.85,1.55,.9,1.1,0],['S',67.9,1.55,.9,1.1,0],['S',69.4,1.5,1.2,.85,3],['S',70.95,1.55,.9,1.1,0]],
   12:[['S',66,1.6,.8,1,2],['S',67.5,1.65,1.1,.75,0],['S',69,1.6,.8,1,2],['W',50,1.1,.75,.55,1],['W',51.35,1.1,.75,.55,1],['W',50,1.85,.75,.65,1],['W',51.35,1.85,.75,.65,1],
    ['N',65.55,1.55,.75,.95,0],['N',69.4,1.55,.9,1.1,3],['N',70.9,1.5,.9,.7,0],['E',50.1,1.5,1,.8,0],['E',51.55,1.55,.9,1.15,2],['E',53,1.5,1,.8,0],['E',57.3,1.5,.7,.9,3],['E',59.6,1.5,.7,.9,3]]}
  const SCULPT24={11:[[66.4,57.3,0]],12:[[70.25,50.75,1],[64.75,58.75,2]]}
  const BENCH24={11:[[70.2,51.3,half]],12:[]}
  const WALL24={S:[PI,null,49.05],N:[0,null,60.45],E:[PI*1.5,71.95,null],W:[half,63.05,null]}
  const all24=[...HANG24[11].map(r=>[11,...r]),...HANG24[12].map(r=>[12,...r])]
  // 손그림 32장(packs/boards26/G11·G12.webp 두 판)을 이 층에 필요한 것만 캔버스 한 장(408 칸, 가로 5칸)에 모음.
  // 판을 못 읽었을 때는 아래 코드 그림이 자리를 지킴.
  const need24=f===11?17:32,cell=408,CH=Math.ceil(need24/5)*cell
  const can=document.createElement('canvas');can.width=2048;can.height=CH
  const g=can.getContext('2d',{willReadFrequently:true})/* 예전처럼 CPU 판: 그림 점 색이 전과 똑같게 */,uv24=[],spot24=[],draw24=[]
  function rng(s){return()=>{s=(Math.imul(s^s>>>15,2246822507)+0x6D2B79F5)|0;s=Math.imul(s^s>>>13,3266489909);return ((s^=s>>>16)>>>0)/4294967296}}
  function paint(i,W,H){
   const R=rng(7919*i+241),pal=PAL24[(i*5+3)%PAL24.length],kind=(i*3+(i>>2))%8,col=k=>pal[k%pal.length]
   const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,col(0));sky.addColorStop(1,col(1));g.fillStyle=sky;g.fillRect(0,0,W,H)
   const ridge=(base,amp,c,rough)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);let y=base
    for(let x=0;x<=W;x+=W/40){y+=(R()-.5)*amp*rough;y=min(H*.95,max(H*.12,y*.85+base*.15));g.lineTo(x,y)}g.lineTo(W,H);g.fill()}
   if(kind===0){for(let k=0;k<5;k++)ridge(H*(.35+k*.12),H*.25,col(k+1),1.4);g.globalAlpha=.25;g.fillStyle=col(0);g.fillRect(0,H*.45,W,H*.06);g.globalAlpha=1}
   else if(kind===1){g.fillStyle=col(4);g.fillRect(0,0,W,H);for(let k=0;k<3;k++){g.globalAlpha=.88;g.fillStyle=col(k*2+1);const y=H*(.08+k*.31);g.shadowColor=col(k*2+1);g.shadowBlur=W*.04;g.fillRect(W*.1,y,W*.8,H*.24)}g.shadowBlur=0;g.globalAlpha=1}
   else if(kind===2){g.fillStyle=col(0);g.fillRect(0,0,W,H);for(let k=0;k<6;k++){g.fillStyle=col(1+(k%5));const r=W*(.08+R()*.22);g.beginPath();if(k%2)g.arc(R()*W,R()*H,r,0,PI*2);else g.arc(R()*W,R()*H,r,PI*R(),PI*(1+R()));g.fill()}
    g.lineWidth=W*.018;g.strokeStyle=col(4);for(let k=0;k<3;k++){g.beginPath();const y=R()*H;g.moveTo(W*.05,y);g.lineTo(W*.95,y+(R()-.5)*H*.2);g.stroke()}}
   else if(kind===3){g.fillStyle=col(2);g.fillRect(0,H*.55,W,H*.45);g.fillStyle=col(5);g.beginPath();g.arc(W*(.3+R()*.4),H*(.28+R()*.15),W*.09,0,PI*2);g.fill()
    g.strokeStyle=col(0);g.lineWidth=2;for(let k=0;k<26;k++){const y=H*(.58+R()*.4),x=R()*W;g.globalAlpha=.55;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+W*.04,y-H*.015,x+W*.09,y);g.stroke()}g.globalAlpha=1}
   else if(kind===4){g.fillStyle=col(0);g.fillRect(0,0,W,H);for(let k=0;k<14;k++){g.strokeStyle=col(1+k%5);g.lineWidth=W*(.015+R()*.05);g.lineCap='round';g.globalAlpha=.8;g.beginPath();g.moveTo(R()*W,R()*H);g.bezierCurveTo(R()*W,R()*H,R()*W,R()*H,R()*W,R()*H);g.stroke()}g.globalAlpha=1}
   else if(kind===5){for(let k=0;k<4;k++){g.fillStyle=col(k+1);g.beginPath();g.moveTo(0,H);const b=H*(.45+k*.14);g.lineTo(0,b);for(let x=0;x<=W;x+=W/16)g.lineTo(x,b+Math.sin(x/W*PI*(1.5+k*.7)+k)*H*.06);g.lineTo(W,H);g.fill()}
    for(let k=0;k<12;k++){const x=R()*W,y=H*(.5+R()*.35);g.fillStyle=col(4);g.fillRect(x-1,y,3,H*.04);g.fillStyle=col(3);g.beginPath();g.arc(x,y,W*.022,0,PI*2);g.fill()}}
   else if(kind===6){const n=g.createLinearGradient(0,0,0,H);n.addColorStop(0,col(4));n.addColorStop(1,col(3));g.fillStyle=n;g.fillRect(0,0,W,H);g.fillStyle=col(5);g.beginPath();g.arc(W*.7,H*.25,W*.07,0,PI*2);g.fill()
    g.strokeStyle=col(1);g.lineWidth=1.5;for(let k=0;k<60;k++){const x=R()*W;g.beginPath();g.moveTo(x,H);g.quadraticCurveTo(x+(R()-.5)*W*.06,H*.8,x+(R()-.5)*W*.1,H*(.55+R()*.25));g.stroke()}}
   else{const nx=3+(i%3),ny=3+(i>>1)%3;for(let a=0;a<nx;a++)for(let b=0;b<ny;b++){g.fillStyle=col(Math.floor(R()*6));g.fillRect(a*W/nx+2,b*H/ny+2,W/nx-4,H/ny-4)}}
   // 붓결·천 짜임(아주 옅게)
   const img=g.getImageData(0,0,W,H),p=img.data
   for(let k=0;k<p.length;k+=4){const n=(R()-.5)*14+((k>>2)%W%3===0?-3:0);p[k]+=n;p[k+1]+=n;p[k+2]+=n}
   g.putImageData(img,0,0)
  }
  all24.forEach((r,i)=>{
   if(i>=need24)return
   const [,,,,w,t]=r,k=min((cell-8)/w,(cell-8)/t),W=Math.round(w*k),H=Math.round(t*k),cx=(i%5)*cell+4,cy=Math.floor(i/5)*cell+4
   // 코드 그림은 판(webp)이 통째로 덮으므로 판을 못 읽었을 때만 그림(층 뜨는 시간 0.4~0.6초)
   draw24.push(()=>{g.save();g.translate(cx,cy);g.beginPath();g.rect(0,0,W,H);g.clip();paint(i,W,H);g.restore()})
   uv24.push([cx/2048,1-(cy+H)/CH,W/2048,H/CH]);spot24.push([cx,cy,W,H])
  })
  const tex24=new T.CanvasTexture(can);tex24.encoding=T.sRGBEncoding;tex24.anisotropy=4;textures.push(tex24)
  // 판 하나 = 가로 5칸, 칸 408, 칸 안 왼쪽 위 4점부터(tools/그림판24.py와 같은 자리). G11 = 0~16번, G12 = 17~31번.
  for(const [file,from,to]of [['G11',0,17],['G12',17,32]])if(from<need24)jobs.push(new Promise(done=>{
   const im=new Image()
   im.onload=()=>{for(let i=from;i<to;i++){const [x,y,W,H]=spot24[i],j=i-from,X=j%5*cell+4,Y=Math.floor(j/5)*cell+4;g.drawImage(im,X-3,Y-3,W+6,H+6,x-3,y-3,W+6,H+6)}tex24.needsUpdate=true;Q.gallery24=(Q.gallery24||0)+to-from;done()}
   im.onerror=()=>{for(let i=from;i<to;i++)draw24[i]();tex24.needsUpdate=true;Q.failures.push(file+' 그림 불러오기 오류');done()}
   im.src='packs/boards26/'+file+'.webp?v='+(globalThis.packV26?.('boards26/'+file+'.webp')||1)
  }))
  const art24=new T.MeshBasicMaterial({map:tex24,side:T.DoubleSide})
  // [바깥 틀, 안쪽 판, 틀 폭, 종이 여백] — 옆 그림과 같은 액자가 붙지 않게 그림마다 골라 둠
  const frames24=[[walnut,brass,.06,0],['#1F1E1D','#2E2C2A',.03,0],['#B8975E','#D7BC84',.07,0],['#F2EEE6','#E4DED2',.045,0],
   ['#1F1E1D','#F6F2E8',.028,.05],['#C39A6B','#F6F2E8',.034,.045],['#7A3B2A','#C99A5B',.05,0],['#4B5A50','#CDB98A',.045,0],['#D9C3A0','#B99B70',.038,0],['#8D9297','#E9ECEC',.022,0],['#35302C','#F1EADB',.04,.04],['#EFE7D8','#FBF8F0',.03,.045]]
  const pick24=[0,8,5,10,2,1,6,3,4,11,7,9,2,1,5,10,0, 8,2,5,4,10,6,0,1,9,11,5,7,3,2,8]
  function room24(L,dz,full){
   const list=HANG24[L],base=L===11?0:17
   list.forEach(([wall,s,z,w,t,fr],j)=>{
    const [a,X,Y]=WALL24[wall],x=X??s,y=Y??s,{pt,b,c}=local(x,y,a),n24=base+j,[fc,ic,fw,mat]=frames24[pick24[n24]],key=L+'-'+j,q24=(w-2*mat)/w
    b(0,.026,dz+z-t/2-fw,w+fw*2,.05,t+fw*2,fc)
    b(0,.052,dz+z-t/2-fw*.35,w+fw*.7,.012,t+fw*.7,ic)
    const work=pic(art24,...pt(0,.062),z+dz,w*q24,t*q24,a,uv24[n24]);Q.pictures++
    if(L===11)hang42(work,hall42[j])
    if(!full)return
    const top=z+t/2>1.6
    if(top||!list.some(q=>q[0]===wall&&q[1]===s&&q[2]>z)){
     const H=min(3.2,headroom(x,y)||3.2)
     const lamp=c(0,.9,H-.2,.06,.19,dark);lamp.userData.spot24=a   // 11층은 이 값으로 옆 전시실과 같은 레일·받침을 닮
     for(const o of [lamp,c(0,.9,H-.21,.052,.012,light),b(0,.9,H-.02,.05,.05,.02,metal)])o.userData.keep26=true
    }
    const n=base+j,title=TITLE24[n%TITLE24.length],X2=pt(w/2+fw+.15,.03)
    C.label('k24cap'+key,X2[0],X2[1],h+dz+z-t/2+.06,.2,.12,a,(g2,W2,H2)=>{
     g2.fillStyle='#FAF6EC';g2.fillRect(0,0,W2,H2);g2.fillStyle=ink
     ;[title,'AN’S 미술관 소장 · 2026',MAT24[n%MAT24.length],'작가 미상(가상 작품)'].forEach((s2,m2)=>{g2.font=m2?'8px sans-serif':'bold 11px sans-serif';g2.fillText(s2,3,11+m2*10,W2-6)})
    })
   })
   for(const [x,y,k]of SCULPT24[L]){
    box(x,y,dz+.02,.56,.56,.86,'#EFEBE3');box(x,y,dz+.88,.6,.6,.03,'#D9D2C6')
    const Z=h+dz+.91
    if(k===0){for(let i=0;i<4;i++)box(x,y,dz+.91+i*.2,.34-i*.06,.22-i*.03,.2,['#4E5B5E','#7A6A58','#A9937A','#C9B9A0'][i],i*.45)
     C.sphere(x,y,Z+.98,.09,.09,.09,'#B99764',12)}
    else if(k===1){cyl(x,y,dz+.91,.05,.72,'#6E6A63',10);C.sphere(x,y,Z+.86,.2,.12,.16,'#2F5E66',14);C.sphere(x+.05,y,Z+1.02,.08,.08,.08,'#C9A86A',10)}
    else{for(let i=0;i<3;i++)C.sphere(x,y,Z+.14+i*.24,.17-i*.035,.17-i*.035,.13,['#D8CFC0','#BCAF99','#9F907A'][i],12);box(x,y,dz+.91,.36,.36,.04,'#8F877D')}
    if(full){C.label('k24s'+L+k,x,y-.291,h+dz+.5,.2,.12,0,(g2,W2,H2)=>{g2.fillStyle='#FAF6EC';g2.fillRect(0,0,W2,H2);g2.fillStyle=ink;g2.font='bold 11px sans-serif';g2.fillText(['쌓인 시간','물방울 기둥','세 개의 돌'][k],3,12,W2-6);g2.font='8px sans-serif';g2.fillText('AN’S 미술관 소장 · 조각',3,24,W2-6);g2.fillText('만지지 마세요',3,34,W2-6)})}
    Q.sculptures=(Q.sculptures||0)+1
   }
   for(const [x,y,a]of BENCH24[L]){const {b}=local(x,y,a);b(0,0,dz+.03,1.3,.42,.38,walnut);b(0,0,dz+.41,1.4,.46,.07,'#B59877');Q.benches=(Q.benches||0)+1}
  }
  room24(f,0,true)
  // 12층 층 보기: 뚫린 곳 아래(11층) — 바닥·벽·진열장·의자·그림을 낮춰 그림(cutview12가 회색 밑판을 이 구멍에서 뺌)
  if(f===12){
   const dz=-4.2,slab='#CFC6B8'
   const under=(x0,y0,x1,y1,floor,wall,doors)=>{
    const pl=C.plane((x0+x1)/2,(y0+y1)/2,h+dz+.021,x1-x0,y1-y0,'U',C.mtl(floor))
    for(const [p,q,u,v]of [[x0,y0,x1,y0],[x1,y0,x1,y1],[x1,y1,x0,y1],[x0,y1,x0,y0]]){
     const L=hypot(u-p,v-q),a=atan2(v-q,u-p)
     box((p+u)/2,(q+v)/2,dz+.02,L,.08,3.86,wall,a)
    }
    for(const [x,y,w,a]of doors)box(x,y,dz+.02,w,.1,2.2,'#2B2622',a)
    return pl
   }
   under(63.04,49.04,71.96,60.46,'#8C7B64','#CFC8BE',[[63.02,55,2.4,half],[67.5,60.48,1.8,0]])
   under(8.04,49.04,16.96,60.46,'#D0D5DD','#D8CFC3',[])
   if(!window.Seat43.plan)box(12.66,49.12,dz+.33,5.56,.05,2.84,'#1C2430')
   for(const [x0,y0,x1,y1]of [[65.4,51.4,69.6,58.1],[8,49,17,60.5]]){
    for(const [p,q,u,v]of [[x0,y0,x1,y0],[x1,y0,x1,y1],[x1,y1,x0,y1],[x0,y1,x0,y0]]){
     const L=hypot(u-p,v-q),a=atan2(v-q,u-p),[sx,sy]=[(q-v)/L*.02,(u-p)/L*.02]
     box((p+u)/2+sx,(q+v)/2+sy,-.34,L,.04,.33,slab,a)
    }
   }
   // 11층 큰 전시실의 진열대·의자·벽 유리 진열장(그림 대신 진열장 몸체만)
   for(const [x,y]of [[69.4,53.6],[69.4,56.4]]){box(x,y,dz+.022,.74,1.53,.733,walnut);box(x,y,dz+.755,.8,1.6,.056,brass);box(x,y,dz+.811,.8,1.6,.284,C.glass('#CFD9DB',.094))}
   box(68,58,dz+.039,1.14,.35,.347,walnut);box(68,58,dz+.386,1.34,.53,.081,'#B59877')
   // 12/25: 여러 개를 긴 검은 덩이 하나로 그려 '갈색 테 검은 판'으로 보였음 → 11층과 같이 그림마다 한 개씩, 속이 보이는 유리 진열장으로
   for(const [x,y,a,w,t]of [[71.52,54.75,-half,1.382,.792],[65.77,60.14,0,.37,.359],[65,60.14,0,.37,.359],[64.23,60.14,0,.37,.359],[64.99,49.36,PI,.37,.359],[65.76,49.36,PI,.37,.359],[66.53,49.36,PI,.37,.359],
     [63.36,58.2,half,.37,.359],[71.64,57.24,-half,.46,1.19],[71.64,58.14,-half,.56,1.055],[71.64,59,-half,.354,.417]]){
    const {b}=local(x,y,a),L=max(w+.171,.565)
    b(0,-.083,dz+.03,L,.364,.63,walnut);b(0,-.11,dz+.66,L,.052,1.637,'#D9D2C4')
    b(0,-.07,dz+1.45-t/2-.03,w+.06,.02,t+.06,walnut);b(0,-.056,dz+1.45-t/2,w,.012,t,'#CDBB98')
    b(0,.124,dz+.66,L,.011,1.638,C.glass('#D7E9E9',.097));b(0,.001,dz+2.298,L,.289,.052,walnut)
   }
   room24(11,dz,false)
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
 // 장부 42(광수 12/28 "계단 밑에 공고리가 없네"): 디딤판 밑에 콘크리트 계단판(경사 직각 두께 16 cm)·계단참 판·12층 바닥 끝 보. 검사 = tools/stair_plate_check.js
 // 계단 조각은 모두 keep26(앞벽을 낮춰 볼 때 판·디딤·난간이 따로 숨거나 눌리지 않게 한 몸으로). 폭 1.492 = 난간 유리(±0.75)와 같은 면이 되지 않게 4 mm 안쪽.
 const concrete='#B5A796',SW=1.492,RISE=.175,GO=.27,WAIST=.16/cos(atan2(RISE,GO))
 const part=o=>{o.userData.keep26=true;return o}
 function plate(x,y,s,r){
  const pos=[],nor=[],idx=[],soffit=t=>max(r+t*RISE/GO-WAIST,r?-9:0)
  const face=(p,n)=>{const k=pos.length/3;for(const [X,t,z]of p){pos.push(X,h+dz+z,-(y+s*t));nor.push(...n)}for(let i=1;i<p.length-1;i++)idx.push(k,k+i,k+i+1)}
  const l=11*GO,lo=r?0:WAIST*GO/RISE,wing=r?0:(2.1-WAIST-soffit(l))*GO/RISE,k=1/hypot(RISE,GO),e=SW/2
  for(const d of [-1,1]){
   const X=x+d*e
   for(let j=0;j<11;j++){
    const a=j*GO,b=a+GO,top=r+(j+1)*RISE-.14 // 디딤 상자의 밑면
    face(!r&&a<lo&&b>lo?[[X,a,0],[X,lo,0],[X,b,soffit(b)],[X,b,top],[X,a,top]]:[[X,a,soffit(a)],[X,b,soffit(b)],[X,b,top],[X,a,top]],[d,0,0])
   }
   if(wing)face([[X,l,soffit(l)],[X,l+wing,2.1-WAIST],[X,l,2.1-WAIST]],[d,0,0]) // 아래 계단의 밑면이 계단참 판 밑까지 이어짐
  }
  face([[x-e,lo,soffit(lo)],[x+e,lo,soffit(lo)],[x+e,l+wing,soffit(l+wing)],[x-e,l+wing,soffit(l+wing)]],[0,-GO*k,-s*RISE*k])
  if(r){ // 위 끝: 12층 바닥 끝의 보
   face([[x-e,l,soffit(l)],[x+e,l,soffit(l)],[x+e,l,r+l*RISE/GO],[x-e,l,r+l*RISE/GO]],[0,0,-s])
   part(box(x,y+s*(l-.15),dz+3.60,SW-.008,.2,.36,concrete))
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(idx)
  part(C.add(new T.Mesh(g,C.mtl(concrete)))).name='안 계단 콘크리트 계단판'
  Q.plates=(Q.plates||0)+1
 }
 function flight(x,y,s,r){
  plate(x,y,s,r)
  for(let j=0;j<12;j++){
   const z=dz+r+(j+1)*.175,V=y+s*(j*.27+.135)
   // 디딤 코 1.2 cm, 챌판은 콘크리트보다 6 mm 앞(전에는 같은 면이라 줄무늬로 번쩍임)
   if(j<11){part(box(x,V,z-.14,SW,.27,.14,concrete));part(box(x,V-s*.006,z,SW,.282,.023,ash))}
   part(box(x,V-s*.1335,z-.175,SW-.006,.015,.175,walnut))
   if(!(j%2)||j===11)for(const dir of [-1,1])part(cyl(x+(x<9&&dir<0?-.655:.737*dir)/* 서쪽은 벽 면(x 8.08)에서 손잡이를 떼어 묻히지 않게 */,y+j*s*.27,z,.019,1.2,brass,6))
  }
  Q.stairs+=12
 }
 function rail(points){
  for(let i=1;i<points.length;i++){
   const [x,y,z]=points[i-1],[u,v,t]=points[i]
   for(const H of [.92,1.2])part(C.bar(x,y,h+dz+z+H,u,v,h+dz+t+H,H<1?.03:.021,H<1?walnut:brass,8))
  }
  for(const [x,y,z]of [points[0],points.at(-1)]){
   part(C.bar(x,y,h+dz+z+1.2,x,y,h+dz+z+.66,.023,brass))
   part(C.bar(x,y,h+dz+z+.92,x,y,h+dz+z+.78,.032,walnut))
  }
 }
 flight(8.8,53.06,1,0);flight(8.8,57.53,1,2.1);flight(66.7,51.4,1,0);flight(68.3,54.37,-1,2.1)
 for(const [x,y,w,d]of [[8.8,56.78,SW,1.5],[67.5,55.118,3.192,1.496]]){ // 계단참: 콘크리트 판 + 나무 마감(계단판과 같은 두께로 이어짐)
  part(box(x,y,dz+2.1-WAIST,w,d,WAIST,concrete));part(box(x,y,dz+2.1,w,d,.023,ash))
 }
 for(const i of [-1,1]){
  const x=8.8+(i<0?-.655:.737),U=66.7+.737*i,V=68.3-.737*i,y=i<0?55.831:54.4
  rail([[x,53.06,.175],[x,56.03,2.1],[x,57.53,2.1],[x,60.5,4.2]])
  rail([[U,51.4,.175],[U,54.37,2.1],[U,y,2.1],[V,y,2.1],[V,54.37,2.275],[V,51.4,4.2]])
  if(i<0)for(const j of [U,V])part(cyl(j,y,dz+2.1,.021,1.2,brass,6))
 }
 if(d.media20&&!window.Seat43.plan){
  const media=atlas('media'),second=media.clone()
  second.transparent=true;second.depthWrite=false
  const m=C.dynamic(pic(media,12.66,49.149,1.744,5.432,2.73,PI,d.media20[0]))
  const m2=C.dynamic(pic(second,12.66,49.155,1.744,5.432,2.73,PI,d.media20[1]))
  // 11F media wall: the cutaway exposes the south back. Keep the original
  // 44 mm envelope and the north video faces, including the crossfade gap.
  const case42=(x,y,z,w,d,t,c)=>{box(x,y,z,w,d,t,c).userData.keep26=true}
  case42(12.66,49.130,.33,5.562,.026,2.842,ink)
  case42(12.66,49.112,.38,5.462,.010,2.742,brass)
  for(let j=-1;j<=1;j++)case42(12.66+j*1.794,49.103,.422,1.782,.008,2.658,'#928B7F')
  Q.media=d.media20.length;let last=-1
  C.hooks.push((dt,clock)=>{
   const time=clock/7,k=Math.floor(time)%Q.media
   if(k!==last){last=k;map(m,d.media20[k]);map(m2,d.media20[(k+1)%Q.media]);Q.frame=k}
   second.opacity=max(0,(time%1-.75)*4)
  })
 }
 if(f===11||f===12)window.Seat43.draw(C,T,f,h+dz) // 의자(기본 끔)
 // 장부 43(광수 12/29 05:22 "미디어아트 넣는걸로" · 끄기 &media43=0): 미디어아트관 세 벽과 바닥까지 영상, 벽은 어둡게.
 // 그림은 이미 쓰는 영상 그림 B21 한 장. 문·유도등·경보기 자리는 뚫는다. 안 계단은 밑을 벽으로 막아(안쪽 창고) 그 옆벽에도 비춘다(광수 12/29 06:00). 디딤판·챌판·손잡이·계단판은 제 색. 뒤에서는 안 보이는 한쪽 면(앞벽 낮춰 보기에서 저절로 빠짐).
 if((f===11||f===12)&&!/[?&]media43=0(?:&|$)/.test(globalThis.location?.search||'')){
  let tex43
  jobs.push(new Promise(done=>{tex43=new T.TextureLoader().load('packs/boards26/B21.webp?v='+(globalThis.packV26?.('boards26/B21.webp')||1),()=>done(),undefined,()=>{Q.failures.push('B21 그림 불러오기 오류');done()})}))
  tex43.encoding=T.sRGBEncoding;tex43.anisotropy=4;tex43.wrapS=tex43.wrapT=T.MirroredRepeatWrapping;textures.push(tex43)
  const film=new T.MeshBasicMaterial({map:tex43}),water=new T.MeshBasicMaterial({map:tex43}),night=new T.MeshBasicMaterial({color:new T.Color('#161925').convertSRGBToLinear()})
  film.color.setScalar(window.Seat43.plan?.8:1.25);water.color.setScalar(window.Seat43.plan?.7:1.5)
  window.Seat43.screen(C,T,h+dz,tex43)
  const top43=f===11?3.72:7.6,S43=18.63 // 그림 한 장의 폭(m) = 서쪽 벽 11.27 + 북쪽 벽 7.36: 두 벽에 한 장이 한 번만 펼쳐짐
  const sheet=(poly,holes,at,uv,mat,side)=>{
   const V=p=>p.map(q=>new T.Vector2(...q)),s=new T.Shape(V(poly));for(const q of holes)s.holes.push(new T.Path(V(q)))
   const g=new T.ShapeGeometry(s),p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal,N=at.n
   for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i);u.setXY(i,...uv(a,b));p.setXYZ(i,...at(a,b));n.setXYZ(i,...N)}
   const m=C.add(new T.Mesh(g,mat));m.name='미디어아트관 영상 시안 43';if(side)m.userData.wall18=side
   Q.media43=(Q.media43||0)+g.index.count/3
  }
  const rect43=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]]
  // 바닥까지 뚫린 문 자리(u~v, 높이 H)를 뺀 네모
  const door43=(a,b,c,d,u,v,H)=>[[a,b],[u,b],[u,H],[v,H],[v,b],[c,b],[c,d],[a,d]]
  // [방향, 벽 자리(안쪽으로 i m), 법선, 벽 길이 a~b, 그림 가운데, 어두운 바탕, 구멍, 영상 다각형]
  const wall43=(side,at,n,U,back,film0,holes)=>{
   const put=d=>Object.assign((a,z)=>at(a,z,d),{n}),uv=(a,z)=>[U(a),v43(z)]
   sheet(back,holes,put(0),uv,night,side);sheet(film0,holes,put(.012),uv,film,side)
  }
  const Z43=z=>h+dz+z,B43=.004,F43=.03,v43=z=>.28+(z-.4)/10.47 // 벽 어두운 바탕·영상의 아래 끝(바닥 영상 .034 보다 조금 밑이라 바닥과 바로 맞닿음)
  // 그림이 이어지는 차례: 서쪽 벽과 계단 옆벽은 같은 자리에 같은 그림(위는 도시, 아래는 강물) → 북쪽 벽까지 한 장으로 쭉 → 동쪽은 그림의 어두운 끝(북동 모서리)에서 뒤집어 이음
  const uW=a=>(a-49.12)/S43,uN=a=>uW(60.39)+(a-9.545)/S43,uE=a=>uN(16.9)+(60.39+a)/S43
  // 안 계단 선: 디딤판이 y 53.06 에서 오르기 시작, 계단참 56.03~57.53. c = 선에서 얼마나 위·아래
  const K43=RISE/GO
  // 서쪽: 아래 선은 디딤판 속(계단 선에서 4 cm 밑)으로 넣어 계단과 벽 사이 맨벽이 안 남게
  {const lap=.04,yAt=z=>57.53+(z-2.1+lap)/K43,zAt=y=>2.1+(y-57.53)*K43-lap
   const poly=(t,b)=>[[49.12+t,b],[53.06+(b+lap)/K43,b],[56.03,2.97*K43-lap],[56.03,2.1-lap],[57.53,2.1-lap],...(f===12?[[60.38,zAt(60.38)],[60.38,top43-t]]:[[yAt(top43-t),top43-t]]),[49.12+t,top43-t]]
   wall43('W',(a,z,d)=>[8.098+d,Z43(z),-a],[1,0,0],uW,poly(0,B43),poly(.12,F43),[])}
  // 계단 옆벽(x 9.53, 안쪽 창고): 바닥에서 계단판 밑면까지. 창고 문은 같은 그림 위에 실금과 손잡이·작은 이름표만
  {const at=(a,z,d)=>[9.531+d,Z43(z),-a],y1=60.39
   // 윗변 = 계단판 밑면에서 c 만큼 아래로 나란히. 위 끝은 12층 바닥 끝 보(밑면 3.60) 아래에서 멈춤
   const poly=(c,b)=>{const y0=53.06+(b+WAIST+c)/K43,y2=53.06+2.1/K43,y3=57.53,ye=y3+(3.59-(2.1-WAIST-c))/K43
    return [[y0,b],[y1,b],[y1,3.59],[ye,3.59],[y3,2.1-WAIST-c],[y2,2.1-WAIST-c]]}
   const [l,r,H]=[58.78,59.58,2.05],g=.012
   wall43('S42',at,[1,0,0],uW,poly(-.02,B43),(p=>[p[0],[l-g,F43],[l-g,H+g],[r+g,H+g],[r+g,F43],...p.slice(1)])(poly(.03,F43)),[])
   sheet([[l,F43],[r,F43],[r,H],[l,H]],[],Object.assign((a,z)=>at(a,z,.012),{n:[1,0,0]}),(a,z)=>[uW(a),v43(z)],film)
   box(9.55,l+.09,dz+.95,.014,.022,.2,brass)
   C.text('창고',9.549,(l+r)/2,h+dz+1.62,.2,.09,half,'#D8D2C4','#1B2030')
   Q.store42=[l,r,H]}
  // 북쪽: 나가는 문(x 11.6~13.4)과 유도등 자리를 비움. 12층 높이에는 화장실 벽(x 13.5 동쪽)만 있고 나머지는 난간이라 11층 벽 높이에서 끝남(전에는 허공에 떠 12층 복도를 가렸음). 서쪽 끝은 계단 옆벽까지
  wall43('N',(a,z,d)=>[a,Z43(z),-(60.39-d)],[0,0,1],uN,f===12?[[9.545,B43],[11.35,B43],[11.35,2.95],[13.65,2.95],[13.65,B43],[16.9,B43],[16.9,top43],[13.5,top43],[13.5,3.72],[9.545,3.72]]:door43(9.545,B43,16.9,top43,11.35,13.65,2.95),
   f===12?[[9.545,F43],[11.25,F43],[11.25,3.05],[13.75,3.05],[13.75,F43],[16.89,F43],[16.89,top43-.12],[13.6,top43-.12],[13.6,3.6],[9.545,3.6]]:door43(9.545,F43,16.89,top43-.12,11.25,13.75,3.05),[])
  // 동쪽(12층은 벽 없이 난간 → 11층 벽 높이 3.72 까지): 들어가는 문(y 53.8~56.2)·유도등, 시각경보기(y 52.9)를 비움. a = 남쪽으로 가는 자리라 부호가 바뀜
  wall43('E',(a,z,d)=>[16.9-d,Z43(z),a],[-1,0,0],uE,door43(-60.38,B43,-49.12,3.72,-56.45,-53.55,2.95),door43(-60.37,F43,-49.24,3.6,-56.55,-53.45,3.05),[rect43(-53.2,1.9,-52.6,2.8)])
  if(f===12&&!globalThis.Seat43?.plan)sheet(rect43(-15.4,.42,-9.92,3.15),[],Object.assign((a,z)=>[-a,Z43(z),-49.16],{n:[0,0,-1]}),(a,z)=>[(a+15.4)/5.48,.06+(z-.42)/2.73*.88],film,'S')
  // 바닥: 같은 그림의 강물 쪽(아래 40 %). 벽과 계단 옆벽까지 닿게
  const floor43=Object.assign((a,b)=>[a,h+dz+.034,-b],{n:[0,1,0]})
  sheet([[8.09,49.1],[16.91,49.1],[16.91,60.4],[9.52,60.4],[9.52,53.07],[8.09,53.07]],[],floor43,(a,b)=>[.5+(a-12.5)/13,.02+(b-49.2)/11.2*(globalThis.Seat43?.plan?.32:.4)],water)
 }
 C.readyUpper20=Promise.all(jobs)
 C.upper19Free=()=>textures.forEach(t=>t.dispose())
}
