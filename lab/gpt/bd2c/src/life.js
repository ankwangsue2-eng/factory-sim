/* 1991 yard sets. Heights and distances are metres. */
function platform(f,W=2.01){
 for(let x of [-W*.414,W*.414])for(let y of [-.481,.481])f.box(x,y,.225,.125,.113,.441,wood)
 for(let j=0;j<12;j++)f.box(0,(j-5.5)*.098,.418,W,.091,.072,tint(0xab7643,.131),24)
 for(let y of [-.543,.532])f.box(0,y,.326,W,.073,.114,oak)
 let p=f(.21,-.04,.458)
 pipe(p,at(p,p[2]+.121),.142,0xa13d25,12,.24)
 pipe(at(p,p[2]+.124),at(p,p[2]+.131),.193,0x6d231b,12)
 for(let j=0;j<16;j++)pot(f(.106+.161*rand(),-.116+.166*rand(),.586),.035,pick([0xe2c891,0xe3ba6e,0xeee0ca]),.047)
}
function basin(f,x,y){
 f.box(x,y,.12,.95,.649,.159,0x908675)
 f.rod(x-.25,y-.236,.068,.886,.035,iron)
 pipe(f(x-.25,y-.236,.85),f(x-.25,y+.061,.85),.033,iron);
 f.rod(x-.25,y+.061,.767,.866,.039,iron)
 f.box(x-.25,y-.103,.945,.194,.042,.042,0x75362d)
 let q=f(x+.074,y,.2);
 pipe(q,at(q,q[2]+.194),.232,0xb53a29,17,.301);
 f.rod(x+.074,y,.386,.417,.317,0xcc4c33,15);f.rod(x+.074,y,.418,.421,.286,0x6d413c,15)
}
function jarLine(f,x,y,n,low=0){
 f.box(x,y,low+.088,n*.461+.11,.684,.163,0xa18468,23)
 for(let j=0;j<n;j++)stamp(f(x+.461*(j-(n-1)/2),y,low+.172),.158+.073*rand(),pick([0x644232,0x63412c,0x724535,0x755244,0x493733]))
}
function peppers(f,x,y,z=0){
 patch(f,x,y,z+.013,1.79,1.129,0xc99552,7)
 for(let j of [-1,1])patch(f,x+j*.847,y,z+.016,.021,1.13,oak)
 for(let j=0;j<116;j++){
  let a=frame(f(x+rand()*1.58-.79,y+rand()-.5,z+.048+rand()*.024),PI*rand())
  pipe(a(-.09),a(.072),.006,tint(0xbd321c,.21),4,.029,false)
  pipe(a(.061),a(.089,0,.011),.014,0x66602e,4,.01,false)
 }
}
function antenna(f,x,y,z){
 f.rod(x,y,z,z+2.99,.032,iron,6)
 pipe(f(x-.69,y,z+2.95),f(x+.64,y,z+2.95),.026,iron,5)
 for(let j=0;j<7;j++)pipe(f(x-.629+.19*j,y-.489+.03*j,z+2.95),f(x-.629+.19*j,y+.489-.03*j,z+2.95),.017,iron,4)
}
function coal(f,x,y,z,count,ash=false){
 for(let j=0;j<count;j++){
  let u=x+.153*(j%5),v=y+.153*floor(j/5),m=ash?1+(j%2):3+j%3;
  for(let i=0;i<m;i++)f.rod(u,v,z+i*.142,z+i*.142+.138,.074,tint(ash?0xc6b3a4:0x302d2b,.143),9)
  patch(f,u,v,z+m*.142,.15,.15,ash?0xd6c7b9:0x42403a,29)
 }
}
function cat(p,a,c){
 let f=frame(p,a)
 pipe(f(-.189,0,.188),f(.138,0,.195),.104,c,8,.103)
 pipe(f(.13,0,.194),f(.193,0,.347),.103,c,8,.084)
 for(let s of [-1,1]){
  pipe(f(.181,s*.057,.332),f(.178,s*.068,.405),.039,c,4,.003);
  for(let x of [-.132,.116])f.rod(x,s*.054,.003,.17,.032,c,6);
  f.box(.28,s*.044,.308,.011,.022,.016,0x241e18)
 }
 pipe(f(-.18,0,.178),f(-.263,0,.414),.024,c,6)
 pipe(f(-.263,0,.414),f(-.35,.033,.449),.022,c,6,.016)
 shadeDisk(p,.467,.289)
}
function waterTower(f,x,y){
 f.box(x,y,.184,1.337,1.35,.37,0x928679,23);
 let body=[0x537987,0x486980,0x60827e,0x5486a0,0x7b827e][activeLot.number%5]
 f.rod(x,y,.371,1.606,.612,body,16)
 pipe(f(x,y,1.578),f(x,y,1.718),.606,lum(body,1.12),16,.339);
 f.rod(x,y,1.718,1.795,.293,0x364447)
 for(let j of [.47,.865,1.202,1.541])f.rod(x,y,j,j+.05,.637,lum(body,1.23),16)
 f.rod(x-.696,y,.016,1.739,.037,iron)
 pipe(f(x-.696,y,1.72),f(x-.293,y,1.72),.033,iron)
}
function furnish(h){
 let f=yardFrame(h),g0=gateFrame(h),[x,y,w,d,e,k,H]=h.wings[0],u=h.id,v=h.court;
 if(u==='C1'){
  jarLine(f,-1.861,3.182,6);basin(f,.43,3.101)
  for(let j=0;j<4;j++)plant(f(3.221,2.288+.352*j,.041),.148)
  laundry(f,-2.37,2.478,2.34,1.761)
  // The replacement translucent corrugated awning, borne by two pipe standards.
  for(let x0 of [-3.24,-.98])f.rod(x0,3.458,.013,2.018,.032,iron)
  for(let i=0;i<12;i++){
   let x0=-3.376+.217*i
   g.emit([f(x0,1.39,2.425),f(x0,3.48,2.03),f(x0+.218,3.48,2.03),f(x0+.218,1.39,2.425)],0x9fae93,31,[[0,0],[1,0],[1,1],[0,1]])
  }
 }else if(u==='C2'){
  jarLine(f,1.342,3.544,6);basin(f,3.385,2.597)
  peppers(f,.154,2.558,.046)
  for(let j=0;j<4;j++)plant(f(-3.507,2.328+.387*j,.048),.16)
 }else if(u==='M2'){
  jarLine(f,-2.762,1.689,3)
  basin(f,-.555,.836)
  laundry(f,-2.896,4.286,2.295,1.766)
  for(let j=0;j<3;j++)plant(f(-.539,1.673+.468*j,.047))
 }else if(u==='M1'){
  jarLine(f,2.368,2.697,3);peppers(f,.038,2.394,.051)
 }else if(u==='E2'||u==='E5'||u==='S1'||u==='E1'){
  let [cx,cy,cw,cd]=v;
  jarLine(f,cx-cw*.241,cy+cd*.269,3);basin(f,cx+cw*.29,cy-.391)
  coal(f,cx+cw*.215,cy+cd*.376,.051,10)
  if(u==='E5'||u==='E1')laundry(f,cx-1.48,cy-.641,2.223,1.687)
  if(u==='E2')for(let j=0;j<7;j++)plant(f(-1.97+j*.466,.692,.039))
 }else if(u==='N1'){
  jarLine(f,-1.408,4.754,5);basin(f,-.08,4.427);peppers(f,1.714,3.243,.047)
 }else if(u==='E4'||u==='W3'||u==='S2')jarLine(f,-1.718,2.396,4)
 if(u!=='E3'&&u!=='S2')coal(g0,-h.gate[3]/2-.812,.193,.043,4,true)
}
const setOne=frame([23.21,119.824,.046],.062),setTwo=frame([32.253,148.547,.043],-.476)
function neighbours(){
 use(5)
 platform(setOne,1.784);platform(setTwo,2.113)
 let h=frame([26.73,119.29,.046],.045);
 for(let t of [.295,.354])pipe(h(0,0,t),h(3.029,0,t+.015),.014,0x342725,5)
 let chalk=frame([30.59,118.727,.075],.071)
 for(let j=0;j<8;j++){
  let y=[0,-.292,.292,0,-.292,.292,0,0][j],x=[0,1,1,2,3,3,4,5][j]*.489;
  for(let k of [-1,1]){patch(chalk,x,y+.264*k,.002,.486,.03,0xede6d3);patch(chalk,x+.243*k,y,.002,.032,.534,0xede6d3)}
 }
 let q=frame([33.146,121.166,.081],-.1)
 for(let j=0;j<4;j++){let a=frame(q((rand()-.5)*.485,(rand()-.5)*.446,.001*j),rand()*3);patch(a,0,0,.008,.156,.156,pick([0xb44932,0xe5b34a,0x426783,0xd3c3a1]));patch(a,.015,0,.01,.017,.16,0xe7d9bd)}
 bicycle(frame([30.986,120.296,.047],.05),0x4a6e67)
 bicycle(frame([34.586,140.486,.051],1.535),0x663733)
 bicycle(frame([17.019,135.883,.046],.147),0x305464)
 pushcart(frame([36.546,137.95,.045],1.494))
 dog([24.362,118.917,.045],.31);cat([32.21,134.82,.049],2.53,0x715339);cat([31.364,147.218,.051],1.187,0x393536)
 for(let [x,y,a,l]of [[27.27,120.105,.07,8],[17.56,119.451,.05,5],[23.36,130.283,.12,5],[38.962,135.438,-.093,5]]){
  let f=frame([x,y,.045],a)
  for(let j=0;j<l;j++)plant(f(j*.365,rand()*.063,0),.132+rand()*.064)
 }
}

function dog(p,a){
 let f=frame(p,a),c=0xae6936,b=0x78422a
 pipe(f(-.223,0,.286),f(.181,0,.295),.112,c,8,.132)
 for(let i of [-1,1])for(let j of [-1,1]){
  let x=.172*i
  pipe(f(x,j*.071,.039),f(x,j*.071,.294),.034,c,6,.053)
  f.box(x+.019,j*.071,.028,.106,.069,.057,0xe2c5a1)
 }
 pipe(f(.149,0,.302),f(.226,0,.485),.112,c,9,.137)
 pipe(f(.225,0,.483),f(.218,0,.552),.137,c,9,.087)
 for(let s of [-1,1]){
  pipe(f(.195,.084*s,.504),f(.195,.109*s,.629),.06,b,5,.01)
  f.box(.328,.061*s,.496,.025,.027,.024,dk)
 }
 pipe(f(.282,0,.437),f(.414,0,.426),.085,0xe4bd88,7,.042)
 f.box(.421,0,.44,.038,.067,.043,dk)
 for(let j=0;j<10;j++){
  let q=k=>f(-.23-.119*sin(k*.43),0,.391-.141*cos(k*.43))
  pipe(q(j),q(j+1),.034,c,6)
 }
 // Contact is blended on the moving shadow layer.
}
