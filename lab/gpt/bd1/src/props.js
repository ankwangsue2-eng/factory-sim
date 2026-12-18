// Street-scale details for the two featured alleys.
function spokeWheel(f,x,y,z,R,motor=false){
 let t=R*(motor?.077:.044);
 for(let i=0;i<20;i++){
  let p=j=>f(x+R*cos(j*PI/10),y,z+R*sin(j*PI/10))
  pipe(p(i),p(i+1),t,0x2f2d29,6,t,false)
  if(i%2===0)pipe(f(x,y,z),p(i),.006,0x989992,4,.006,false)
 }
 pipe(f(x,y-.06,z),f(x,y+.06,z),motor?.057:.028,iron,7)
}
function bicycle(f,c){
 for(let x of [-.555,.555])spokeWheel(f,x,0,.335,.317);
 const P=[[-.55,.337],[-.18,.305],[.304,.57],[.321,.82],[-.239,.74],[-.24,.901],[.561,.33],[.244,.99]]
 for(let [i,j] of [[0,1],[1,2],[3,4],[0,4],[4,1],[4,5],[6,3],[3,7]])pipe(f(P[i][0],0,P[i][1]),f(P[j][0],0,P[j][1]),.022,c,6)
 f.box(-.26,0,.916,.225,.164,.072,0x4e3428);f.box(-.509,0,.699,.409,.178,.019,iron);f.box(.247,0,.985,.045,.49,.038,0x9d9b8a)
 for(let s of [-1,1]){f.box(-.185,s*.113,.305+s*.073,.077,.094,.029,dk);f.box(.18,.239*s,.988,.13,.035,.045,dk)}
 pipe(f(-.18,-.027,.305),f(-.18,.047,.305),.092,iron,10);
 let m=0x706156;f.box(.525,0,.711,.32,.304,.025,m);
 for(let j=0;j<4;j++){let z=.735+j*.052;for(let k of [-1,1]){f.box(.525,k*.153,z,.327,.011,.012,m);f.box(.525+.159*k,0,z,.012,.314,.014,m)}}
 for(let i=0;i<=5;i++)for(let k of [-1,1])f.box(.369+i*.062,k*.152,.831,.012,.015,.233,m)
 pipe(f(-.27,0,.324),f(-.34,.18,0),.015,iron,6)
}

function pushcart(f){
 for(let i of [-1,1]){
  spokeWheel(f,0,i*.467,.378,.35,true)
  f.box(0,i*.402,.73,1.54,.052,.458,0x936139,1)
  for(let j=-2;j<=2;j++)f.box(.334*j,i*.436,.73,.048,.041,.477,0x4d4b3c)
  f.box(.791,.276*i,.487,2.71,.06,.077,wood)
  f.box(2.086,.276*i,.488,.249,.071,.082,dk)
  f.box(.656,i*.29,.265,.064,.067,.482,iron)
 }
 for(let j of [-.727,.727])f.box(j,0,.736,.064,.793,.443,0x926746,1)
 f.box(0,0,.527,1.48,.79,.086,wood)
 for(let j=0;j<2;j++){
  for(let v=0;v<3;v++)for(let w=0;w<3;w++)pot(f(-.621+.218*w+j*.671,-.24+.237*v,.552),.124,0x514d43,.405);
 }
}
function props(tf){
 use(42)
 bicycle(frame(tf(-12.37,-.122,.184),tf.a+.048),0x36565d);
 bicycle(frame(tf(-8.94,-.401,.176),tf.a-.106),0x833528)
 {let p=tf(-.57,-.772,.19);pipe(p,at(p,.705),.224,0x65735b,9,.277);pipe(at(p,.7),at(p,.759),.291,0x465848,10)}
 for(let q of [-13.92,-10.38,-7.16,-.99]){
  let u=tf(q,-.56,.192);for(let j=0;j<21;j++){let f=frame([u[0]+(rand()-.5)*.997,u[1]+(rand()-.5)*1.437,.19+j*.0003],rand()*PI);patch(f,0,0,0,rand()*.092+.045,.057,pick([0xcc9045,0x963c1b,0xdda639]))}
 }
 // Drain grates, bicycle, coal cart, brick step, autumn leaves.
 bicycle(frame([29.06,122.58,.044],-.197),0x304445)
 pushcart(frame([35.897,120.11,.046],-1.6))
 let step=frame([30.53,122.624,.048],-.16)
 for(let j=0;j<3;j++)step.box(0,.16*j,.132-j*.045,1.49,.185,.26-j*.09,0x928b7c)
 let u=frame([35.28,122.81,0],1.351)
 for(let k=-4;k<=4;k++){u.box(k*.938,0,.053,.911,.222,.06,0x7d807c);u.box(k*.938,.142,.059,.93,.048,.083,0x9d9e91)
  if(k%3===0)for(let j=-4;j<=4;j++)u.box(k*.938+j*.09,0,.084,.042,.162,.013,0x3d4241)}
 for(let i=0;i<107;i++){
  let p=i<41?[21.47+rand()*2.56,119.94+rand()*1.723]:[34.28+rand()*1.22,117.9+rand()*5.342]
  let f=frame(at(p,.046),rand()*TAU);
  g.emit([f(-.069,0,0),f(-.028,.053,.005),f(.074,0,.01),f(.007,-.047,.004)],pick([0xb26830,0xe0a447,0xca962d,0x966839]))
 }
 // Produce in front of the storefront opposite the junction, and a pole-mounted hydrant.
 let q=frame([143.47,54.17,.066]);q.rod(0,0,0,.65,.093,0x9a3327,10);q.rod(0,0,.58,.73,.114,0xb53424,10)
 pipe(q(-.19,0,.498),q(.19,0,.498),.096,red,8)
 let a=frame([146.2,49.89,.094],-PI/2)
 for(let j of [-1.16,-.59,-.027,.539]){
  a.box(j,.237,.347,.506,.328,.674,0x9b6941);
  for(let z of [.16,.36,.596,.716])a.box(j,.24,z,.541,.367,.066,0xd0a161)
  for(let k=0;k<8;k++)a.box(j-.213+k*.061,.188,.89+rand()*.03,.052,.195,.387,pick([0x743a28,0xb4924f,0x406a77,0x815c6d,0xf0dfb6]))
 }
}
