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
function laundry(f,x,y,w,h){
 for(let p of [x,x+w])f.rod(p,y,0,h,.023,iron)
 cable(f(x,y,h),f(x+w,y,h),.08,.012,0xa39c8c)
 for(let j=.1;j<w-.45;j+=.56){
  let m=sin((j+.2)/w*PI),z=h-.055*m,H=.43+rand()*.32,c=pick([0xecdfd0,0xb7bccb,0x9e745e,0x667588,0xc6ab84,0xc2cfc7]);
  f.box(x+j+.2,y,z-H/2,.43,.042,H,c)
  for(let k of [-.135,.132])f.box(x+j+.2+k,y,z,.021,.065,.085,wood)
 }
}
