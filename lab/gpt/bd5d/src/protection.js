/* Walkable elements, in metres. Audit data is emitted while constructing the full mesh.
   Surfaces and their actual handrails are recorded independently. */
let surveyEdges=null,activeLot=null,grade=0;
const frontFrame=(h,j=0)=>{
 let [u,v,w,d]=h.wings[0],a=yardFrame(h),q=frame(a(u,v),a.a+j*PI/2)
 return frame(q(0,(j%2?w:d)/2),q.a)
}
function deck(h,f,x0,x1,y0,y1,hgt,label,col=0x6b675c,t=.072){
 if(surveyEdges)surveyEdges.floors.push([h.id,label,[f(x0,y0,hgt),f(x1,y0,hgt),f(x1,y1,hgt),f(x0,y1,hgt)]])
 if(col!==null)f.box((x0+x1)/2,(y0+y1)/2,hgt-t*.5,abs(x1-x0),abs(y1-y0),t,col)
}
function solidWall(h,f,w,z){
 if(surveyEdges)surveyEdges.walls.push([h.id,'외벽',f(-w/2,0,0),f(w/2,0,0),z])
}
function rail(h,A,B,name='쇠난간',panel=false,base=.0){
 const c=h.ironCol,high=1.005;
 let P=at(A,A[2]+high),Q=at(B,B[2]+high);
 if(surveyEdges)surveyEdges.rails.push([h.id,name,P,Q])
 if(grade===0){
  // At block scale use a single fence plane. The parapets remain solid at all distances.
  g.emit([A,B,Q,P],panel?0xb3a58d:c,1);return
 }
 const len=dist(A,B)
 if(panel){
  bar(at(A,A[2]+.318),at(B,B[2]+.318),.15,.636,panel,1)
  bar(at(A,A[2]+.635),at(B,B[2]+.635),.196,.067,0xcebea3)
 }else if(grade>1){
  pipe(at(A,A[2]+.45),at(B,B[2]+.45),.016,c,4,.016,false)
  pipe(at(A,A[2]+.125),at(B,B[2]+.125),.014,c,4,.014,false)
 }
 const steps=max(1,Math.ceil(len/(grade===2?(panel?.467:.204):.84)))
 for(let i=0;i<=steps;i++){
  let k=i/steps,p=mid(A,B,k),strut=i%4===0||i===steps;
  if(grade===2||strut||panel)pipe(at(p,p[2]+(panel?.62:strut?base:.118)),mid(P,Q,k),strut?.025:.013,c,4,strut?.025:.013,false)
 }
 pipe(P,Q,.028,lum(c,1.08),grade>1?6:4,.028,false)
}
function accessWorks(h){
 if(!h.access2)return
 let [j,type,x,d,L,dir]=h.access2,r=frontFrame(h,j),X=u=>dir===1?x+u:x+L-u;
 let f=(u,v,z)=>r(X(u),v,z),floorZ=h.fl+.062,D=.016,topplate=0x827e70;
 f.box=(u,v,z,w,l,t,c)=>r.box(X(u),v,z,w,l,t,c);
 const deckAt=(u,v,y,Y,z,label)=>deck(h,f,u,v,y,Y,z,label,topplate,.094)
 const protect=(u,v,w,t,z,label)=>rail(h,f(u,v,z),f(w,t,z),label);
 const support=(x0,y,z)=>{if(grade>0)pipe(f(x0,y,.04),f(x0,y,z-.048),.044,h.ironCol,5)}
 if(type==='balcony'||type==='gallery'){
  let lab=type==='balcony'?'발코니':'2층 복도'
  deckAt(0,L,D,d,floorZ,lab)
  for(let x0 of [0,L]){
   protect(x0,D,x0,d,floorZ,lab);if(type==='gallery')support(x0,d,floorZ)
   if(grade>0)pipe(f(x0,.014,floorZ-.629),f(x0,.741,floorZ-.074),.045,h.ironCol,4)
  }
  protect(0,d,L,d,floorZ,lab)
  return
 }
 function flight(a,b,y,Y,zStart,zEnd,n){
  let dh=(zEnd-zStart)/(n+1),step=(b-a)/n
  for(let k=0;k<n;k++){
   let A=a+step*k,B=A+step,z=zStart+dh*(k+1)
   deck(h,f,A,B,y,Y,z,'계단 디딤판',0x646561,.056)
   if(grade>0)f.box(A,.5*(y+Y),z-.087,.024,Y-y,.173,h.ironCol)
  }
  for(let edge of [y,Y]){
   let A=f(a,edge,zStart+dh*.5),B=f(b,edge,zEnd-dh*.5)
   rail(h,A,B,'계단 옆면',false,-.084)
   pipe(at(A,A[2]-.074),at(B,B[2]-.074),.062,h.ironCol,4,.062,false)
  }
 }
 const turn=L-.98;
 if(type==='return'){
  let m=(D+d)/2,hz=(floorZ+.041)*.5
  flight(0,turn,m,d,.041,hz,8)
  deckAt(turn,L,D,d,hz,'꺾임참')
  protect(turn,D,L,D,hz,'꺾임참');protect(L,D,L,d,hz,'꺾임참');protect(L,d,turn,d,hz,'꺾임참')
  support(L,d,hz)
  flight(turn,.98,D,m,hz,floorZ,8)
  deckAt(0,.98,D,m,floorZ,'위참')
  protect(0,D,0,m,floorZ,'위참');protect(0,m,.98,m,floorZ,'위참')
  support(0,m,floorZ)
 }else{
  flight(0,turn,D,d,.041,floorZ,17)
  deckAt(turn,L,D,d,floorZ,'위참')
  protect(turn,d,L,d,floorZ,'위참');protect(L,d,L,D,floorZ,'위참')
  for(let y of [D+.033,d-.036])support(L-.08,y,floorZ)
 }
}
function protectRoof(h,f,w,d,z,c){
 let u=w/2,v=d/2,Z=z+.101;
 deck(h,f,-u,u,-v,v,Z,'옥상',null)
 for(let s of [-1,1]){
  rail(h,f(s*u,v,Z),f(s*u,-v,Z),'옥상 파라펫',lum(c,.851))
  rail(h,f(-u,s*v,Z),f(u,s*v,Z),'옥상 파라펫',lum(c,.851))
 }
}
function tankAccess(h,f,x,y){
 // Raised inspection walkway beside the tank. The opening has a closed swing rail.
 let a=x-1.74,b=x-.827,c=y-.614,d=y+.693,z=1.753,m=(a+b)/2
 deck(h,f,a,b,c,d,z,'물탱크 점검발판',0x65716b)
 for(let s of [a,b]){
  rail(h,f(s,c,z),f(s,d,z),'점검발판 옆면')
  if(grade>0)for(let v of [c,d])f.rod(s,v,.006,z-.07,.041,h.ironCol,5)
 }
 rail(h,f(a,c,z),f(b,c,z),'점검발판 뒤')
 rail(h,f(b,d,z),f(a,d,z),'사다리문')
 if(surveyEdges)surveyEdges.ladders.push([h.id,f(m,d,0),f(m,d,z),.35])
 if(!grade)return
 for(let t of [-1,1])f.rod(m+.245*t,d+.074,.012,z+.992,.025,h.ironCol,6)
 for(let i=1;i<7;i++)pipe(f(m-.246,d+.074,z/6*i),f(m+.246,d+.074,z/6*i),.024,h.ironCol,5)
 let arc=(i,q)=>f(m+.356*cos(PI*i/8),d+.074+.426*sin(PI*i/8),q)
 for(let i=0;i<=8;i++){
  if(i<8)for(let h0 of [.747,1.367,2.006,2.719])pipe(arc(i,h0),arc(i+1,h0),.014,h.ironCol,4,.014,false)
  if(i%2===0)pipe(arc(i,.747),arc(i,2.719),.015,h.ironCol,4,.015,false)
 }
 if(surveyEdges)surveyEdges.cages.push([h.id,f(m,d,.747),f(m,d,2.719),4,5])
}
