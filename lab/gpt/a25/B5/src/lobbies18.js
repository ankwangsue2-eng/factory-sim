// The public seating groups use the finished wall face, in metres. Register
// each footprint through the same collision, guide, and sign hooks as the doors.
function rowLobby18(H){
 const {F,A,obox,plate,PAL,stamp,LABELS,FLOORC}=H
 const valet=F.n==='B2'
 let capacity=0
 function place(kind,x,z,nx,nz,offset=0){
  const dx=nz,dz=-nx
  const base={x:x+nx*offset,z:z+nz*offset,nx,nz,dx,dz}
  ;({pay:payStation,reg:regKiosk,board:lobbyBoard,bench})[kind](H,base)
  H.watt(kind,x,z,dx,dz,({pay:.35,reg:.30,board:.5,bench:.95})[kind])
  if(kind==='bench')capacity+=3
 }
 function wing(x,z,nx,letter,spacing){
  const detail=F.n==='B5'&&letter==='W'
  const d=detail?.08:0
  for(const k of [-1,0,1])place('bench',x,z+k*spacing,nx,0,d-.09)
  // B5 west uses its hand-modelled planters and customer group.
  if(!detail)for(const end of [-1,1])pot(H,x+nx*.48,z+end*(spacing+1.44))
  const cx=x+nx*d
  // Brass reveal and illuminated band on the floor-colour panel.
  obox(cx+nx*.014,z,0,1,3.22,.028,1.08,1.12,FLOORC[F.n],{blk:false})
  for(const y of [1.08,2.178])obox(cx+nx*.035,z,0,1,3.22,.014,y,.022,PAL.champ,{blk:false})
  for(const side of [-1,1])obox(cx+nx*.035,z+side*1.598,0,1,.024,.014,1.102,1.076,PAL.champ,{blk:false})
  LABELS.push({t:F.n+' · '+letter,x:cx+nx*.045,z,y:1.64,w:2.84,kind:'wall',nx,nz:0,fg:'#FFFAED'})
 }
 if(!valet){
  for(const [x,door,n,side] of [[268,276.85,1,'W'],[332,323.25,-1,'E']]){
   wing(x,-36.35,n,side,2.7)
   place('pay',door,-33.58,-n,0)
   place('pay',door,-32.55,-n,0)
   place('reg',door,-39.97,-n,0,-.09)
   place('board',door,-41.19,-n,0)
  }
  // #8 is deferred. Keep both original benches and the card door in the
  // isolated staff room. These seats are excluded from public capacity.
  for(const s of [{x:270.5,z:-18.04,nx:-1,nz:0,dx:0,dz:1},{x:266.7,z:-17,nx:0,nz:-1,dx:-1,dz:0}]){
   bench(H,s);H.watt('bench',s.x,s.z,s.dx,s.dz,.95)
  }
  freightBay18(H)
 }else{
  // B2 has one guest lobby and a separate valet lounge. Keep the island
  // around the desk, clear the W2 cross aisle and the north passage.
  wing(268,-35.1,1,'W',2.12)
  place('board',290.13,-47.55,0,1)
  place('reg',291.29,-47.55,0,1,-.09)
  for(const x of [292.38,293.46])place('pay',x,-47.55,0,1)
 }
 // Keep the door axes and the entire central queue between the lifts clear.
 for(const [left,right] of [[283.2,291.95],[308.05,316.8]]){
  place('bench',left,-49.60,1,0,-.09)
  place('bench',right,-49.60,-1,0,-.09)
 }
 place('bench',291.94,13.45,0,1,-.09)
 place('pay',293.69,13.45,0,1)
 return capacity
}

function freightBay18(H){
 const {A,obox,cylA,PAL,box,stamp,paintQ,LABELS}=H
 // Full 800 mm service strip along the east wall. The pipe clamps are
 // recessed behind a waist-height guard. The clear floor starts at x=268.00.
 const dark='#45535A',metal='#A8B2B2',brass='#BC9252',ink='#E8DBC1'
 box(268.0,-47.48,268.8,-41.72,.009,.096,dark,{blk:false,top:'#747878'})
 stamp(268.4,-44.6,0,1,2.88,.4)
 const tube=(p,q,r,col)=>cylA(A.solid,p,q,r,10,col)
 for(const [dx,y,r,color] of [[268.45,.45,.108,'#577B80'],[268.49,.84,.082,metal],[268.48,1.22,.068,'#B17E53']]){
  tube([dx,y,-47.48],[dx,y,-41.72],r,color)
  for(const z of [-47.1,-45.43,-43.76,-42.1]){
   tube([dx,y,z-.035],[dx,y,z+.035],r+.014,metal)
   box(dx+r,z-.025,268.8,z+.025,y-.022,.044,dark,{blk:false})
  }
 }
 for(const z of [-47.36,-44.6,-41.85])tube([268.09,.10,z],[268.09,1.06,z],.037,dark)
 tube([268.09,1.06,-47.36],[268.09,1.06,-41.85],.04,brass)
 // Nested flat-deck trolleys parked against the back wall, away from
 // the 1.8 m card door and the staff-side landing.
 for(const x of [265.25,266.58]){
  const z=-42.49
  for(const i of [-1,1]){
   for(const j of [-1,1]){
    const xx=x+i*.31,zz=z+j*.45
    tube([xx-.036,.10,zz],[xx+.036,.10,zz],.092,'#313B40')
    box(xx-.04,zz-.025,xx+.04,zz+.025,.14,.083,metal,{blk:false})
   }
   tube([x+i*.32,.25,z+.46],[x+i*.32,1.08,z+.46],.022,metal)
  }
  tube([x-.32,1.08,z+.46],[x+.32,1.08,z+.46],.025,dark)
  obox(x,z,1,0,.83,1.22,.21,.08,metal,{blk:false,top:dark})
  for(const i of [-1,1])paintQ(x+i*.49,z,0,1,1.43,.048,.012,ink)
  stamp(x,z,1,0,.43,.62)
 }
 // A wall-mounted room identifier on the north face.
 obox(266.14,-47.573,1,0,2.35,.05,1.38,.49,dark,{blk:false})
 LABELS.push({t:'화물 대차 대기실',x:266.14,y:1.62,z:-47.542,w:2.1,kind:'wall',nx:0,nz:1,fg:ink})
}

function privacyDesk18(H,x,z){
 // A continuous shallow arc without intersecting box ends. The aisle
 // between desk end and screen remains open from both sides.
 const {A,face,obox,stamp,PAL,LABELS}=H
 const arc=u=>x-1.99+.18*(u/1.91)**2
 const panel=(y0,y1,d,c)=>{
  for(let i=0;i<24;i++){
   const u=3.82*(i/24-.5),v=3.82*((i+1)/24-.5)
   const P=(s,y,k)=>[arc(s)+d*k,y,z+s]
   const a=P(u,y0,1),b=P(u,y1,1),e=P(v,y1,1),f=P(v,y0,1)
   const g=P(u,y0,-1),h=P(u,y1,-1),j=P(v,y1,-1),k=P(v,y0,-1)
   const slope=(arc(u)-arc(v))/(v-u),m=1/Math.hypot(1,slope)
   face(A.solid,[a,b,e,f],[m,0,m*slope],c)
   face(A.solid,[g,k,j,h],[-m,0,-m*slope],c)
   if(i===0)face(A.solid,[a,g,h,b],[0,0,-1],c)
   if(i===23)face(A.solid,[k,f,e,j],[0,0,1],c)
   if(y1===2.31)face(A.solid,[b,h,j,e],[0,1,0],c)
   if(y0===.10)stamp((arc(u)+arc(v))/2,z+(u+v)/2,0,1,(v-u)/2,d)
  }
 }
 panel(.01,.10,.082,'#56453D')
 panel(.10,2.25,.082,'#6D4E3A')
 panel(2.25,2.31,.082,'#C9AE7C')
 for(let s of [-1,1])for(let j=0;j<6;j++){
  const a=(1.03+.14*j)*s
  obox(arc(a)+.091,z+a,0,1,.024,.018,.10,2.15,'#B3966F',{blk:false})
 }
 obox(x-1.866,z,0,1,1.98,.086,1.26,.90,'#383633',{blk:false})
 logo(H,x-1.818,1.875,z,1,0,1.56,true)
 LABELS.push({t:'B2   주차 · 발렛 안내',x:x-1.813,z,y:1.478,w:1.58,kind:'wall',nx:1,nz:0,fg:'#EBD6B0'})
}
