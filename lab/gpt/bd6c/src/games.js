// Four simultaneous games. The state of each child is unique. Distances and jump velocity are in metres and seconds.
const bands={kids:[1,5,7],beat:0,level:0,clock:0,base:0},chalkGame={kids:[0,3],cell:0,step:-1,clock:0},it={kids:[2,6,8],hunter:2,wait:0},peek={kids:[4,9,10,11],seeker:4,phase:'흩어지기',clock:0}
const yardSpots=[[20.42,118.35],[19.18,118.06],[18.71,116.05],[21.11,119.27],[21.08,120.78],[19.78,121.24],[22.14,121.38],[25.34,119.136],[25.29,120.91],[24.33,121.55],[25.64,122.31],[17.43,118.62],[22.58,118.48],[24.64,118.16]]
let yards=yardSpots.map(()=>[]),cord,stone,ropeAxis,ropeDir,ropeScale,ropeStart,ropeRotation,ropeMatrix
for(let [i,j]of [[0,1],[1,2],[0,3],[1,11],[3,4],[4,5],[4,6],[3,12],[12,13],[13,7],[7,8],[8,9],[8,10]]){
 let d=dist(yardSpots[i],yardSpots[j]);yards[i].push([j,d]);yards[j].push([i,d])
}
function gameProps(){
 ropeAxis=V(1,0,0);ropeDir=V();ropeScale=V();ropeStart=V();ropeRotation=new T.Quaternion;ropeMatrix=new T.Matrix4()
 let old=g;g=new Batch('rope');pipe([0,0,0],[1,0,0],.011,0x322428,5)
 cord=new T.InstancedMesh(g.geom(),paint,6);cord.frustumCulled=false;mobileStage.add(cord)
 g=new Batch('stone');frame([0,0,0],.63).box(0,0,.025,.118,.085,.037,0x98432e)
 stone=new T.Mesh(g.geom(),paint);mobileStage.add(stone);g=old
}
function arc(u,h){return 4*h*u*(1-u)}
function bodyAt(a,p,d,j=0){
 if(!p||obstacle(...p)||nearest(a,p,.37))return false
 a.steps+=dist(a.pos,p)/.547;a.pos=at(p,.082);a.jump=j;a.dir=d;return true
}
function giveRole(a,task){a.task=task;a.game=true;a.walk=true}
function playBand(dt){
 let B=bands,[l,r,c]=B.kids.map(i=>actors[i]),z=[.235,.371,.489][min(B.level,2)]
 let seats=[[26.73,119.29],[29.76,119.435],[28.2,118.45]],rate=[.676,.596,.544][B.level]
 giveRole(c,'고무줄 뛰기');giveRole(l,'고무줄 잡기');giveRole(r,'고무줄 잡기')
 if(B.switching){
  let ok=true
  for(let [a,i]of [[l,0],[r,1],[c,2]]){
   a.jump=0;a.leg=a.knee=a.arm=null;a.spread=0;a.split=0
   if(!stride(a,seats[i],dt,1.14,true))ok=false
  }
  if(ok){B.switching=false;B.clock=0;B.beat=B.level=0;B.hit=false}
  else z=.039
 }else{
  for(let a of [l,r]){a.gait=0;a.split=.163;face(a,angle(a.pos,c.pos),dt);a.look=.041*sin(B.clock*7)}
  // Jump with feet together, open, cross to the other side and back. Catch a strand and rotate.
  const offsets=[-.816,-.015,.029,.688,.027,-.061,-.816]
  B.clock+=dt;let q=B.beat,u=min(1,B.clock/rate),air=cl((u-.14)/.777,0,1)
  let start=offsets[q],end=offsets[q+1],y=mix(start,end,air*air*(3-2*air))
  let p=[28.176+.194*sin((q+air)*PI/3),119.356+y],h=.357+B.level*.107
  if(q===0&&u<.25&&!B.trial)B.trial=.865+rand()*.24
  if(B.hit)h=.158
  let j=arc(air,h*(B.trial||1))
  bodyAt(c,p,-PI*.5+.127*sin((q+air)*.91),j);c.gait=0;c.split=[1,4].includes(q)?.43*sin(PI*air):.034;c.knee=[j*.89,j*.93]
  c.spread=.188+1.02*j;c.arm=[-j,-.29-j*.52];c.lean=.197*max(0,1-abs(u-.16)*5)
  if(u>=1){
   B.clock=0;B.beat++;actLog.bandJumps++
   if(B.beat===6||B.hit){
    let failed=B.hit;B.beat=0;B.level++;B.trial=0
    if(failed||B.level>2){B.kids.push(B.kids.shift());B.switching=true;actLog.bandSwitch++;if(failed)actLog.miss++}
    else actLog.bandRaised++
   }else if(B.level>0&&rand()<.079&&[2,3,5].includes(B.beat))B.hit=true
  }
 }
 B.left=l.index;B.right=r.index;B.jumper=c.index;B.height=z
}
// Only the adapter touches WebGL. These values describe the very same ropes
// and chalk stone as the CPU simulation, including on a stopped frame.
function flushGames(){
 if(actors.length<12||bands.left==null)return
 if(!cord)gameProps()
 let B=bands,l=actors[B.left],r=actors[B.right],c=actors[B.jumper],z=B.height
 let q=chalkGame.stone
 stone.visible=!!q
 if(q)stone.position.set(q[0],q[1],q[2])
 cord.count=0
 function string(x,y,h,X,Y,H){
  ropeStart.set(x,y,h);ropeDir.set(X-x,Y-y,H-h)
  let length=ropeDir.length()
  ropeRotation.setFromUnitVectors(ropeAxis,ropeDir.normalize())
  ropeScale.set(length,1,1)
  cord.setMatrixAt(cord.count++,ropeMatrix.compose(ropeStart,ropeRotation,ropeScale))
 }
 for(let side=-1;side<=1;side+=2){
  let v=side*.124,x1=l.pos[0],y1=l.pos[1]+v,x2=r.pos[0],y2=r.pos[1]+v,h=.07+z
  let X=(x1+x2)*.5,Y=(y1+y2)*.5,H=h-.026
  if(B.hit&&!B.switching){X=c.pos[0];Y=c.pos[1]+v*.61;H=.13+c.jump}
  string(x1,y1,h,X,Y,H);string(X,Y,H,x2,y2,h)
 }
 cord.instanceMatrix.needsUpdate=true
}
let chalkF=frame([30.59,118.727,.075],.071)
const columns=[0,1,1,2,3,3,4,5],lanesY=[0,-.292,.292,0,-.292,.292,0,0]
function chalkPos(n){return chalkF(.489*columns[n],lanesY[n])}
function resetHop(H){
 let path=[],skip=columns[H.cell],paired=[1,3],base=chalkF(-.455,0)
 for(let i=0;i<6;i++){
  if(i===skip&&!paired.includes(i))continue
  let double=paired.includes(i)&&i!==skip,side=i===skip?-lanesY[H.cell]:0
  path.push({p:chalkF(i*.489,side),double,i})
 }
 let turn=path.at(-1),back=path.slice(0,-1).reverse(),pickup=back.findIndex(x=>x.i<=skip+1)
 if(pickup<0)pickup=back.length-1
 H.path=[{p:base},...path,{...turn,turn:true},...back.map((x,j)=>({...x,pick:j===pickup})),{p:base,end:true}]
 H.step=0;H.clock=0;H.floor=false;let bias=rand()-.5,offset=.486*bias
 H.target=chalkF(columns[H.cell]*.489+offset,lanesY[H.cell]+.094*sin(24*bias))
 H.fail=abs(offset)>.184
}
function hop(dt){
 let H=chalkGame,[a,b]=H.kids.map(i=>actors[i]),base=chalkF(-.455,0),bench=chalkF(2.94,-.73)
 giveRole(b,'사방치기 차례 기다리기');giveRole(a,'사방치기')
 if(!H.path){
  for(let c of [a,b]){c.leg=c.knee=c.arm=null;c.jump=c.spread=c.split=c.lean=0}
  let ra=stride(a,base,dt,1.37,true),rb=stride(b,bench,dt,1.29,true)
  if((ra||dist(a.pos,base)<.163)&&(rb||dist(b.pos,bench)<.141))resetHop(H)
  H.stone=null;return
 }
 H.clock+=dt;let q=H.step,T=H.path[q],u=min(1,H.clock/(q===0?1.18:T.pick?.974:T.turn?.694:.517))
 face(b,angle(b.pos,a.pos),dt);b.gait=0;b.arm=[-.13,.15*sin(H.clock*3)]
 let d=(q>H.path.findIndex(q=>q.turn)?PI:0)+.071

 if(!q){
  a.gait=0;a.dir=.071;a.arm=[.14,-1.02+1.58*sin(u*TAU)];a.lean=.29*sin(u*PI)
  let v=cl((u-.38)/.556,0,1),p=mid(at(a.pos,.81),at(H.target,.086),v);p[2]+=arc(v,.456)
  H.stone=p
 }else{
  let v=cl(u/(T.pick?.487:.86),0,1),j=arc(v,.183+(T.turn?.09:0))
  let p=mid(H.path[q-1].p,T.p,v*v*(3-2*v));if(T.turn)d+=v*PI
  bodyAt(a,p,d,j);a.gait=0;a.leg=T.double||T.end?[0,0]:[0,-.431];a.knee=T.double||T.end?[j,j]:[j,1.37];a.split=T.double?.423:0
  a.spread=.47+j;a.lean=T.pick?1.114*max(0,sin((u-.487)*PI*1.95)):.113;a.arm=[-.298,-.53-a.lean*.314]
  if(T.pick&&u>.74&&!H.floor){H.floor=true;actLog.recovered++}
  H.stone=H.floor?at(a.pos,.754-a.lean*.49):at(H.target,.087)
 }
 if(u>=1){
  H.clock=0;if(!q){actLog.throws++;if(!H.fail)actLog.skipped++}else actLog.hops++
  H.step++
  if(T.end||!q&&H.fail){
   if(H.fail)actLog.miss++
   else H.cell=(H.cell+1)%8
   if(H.fail||!H.cell){H.kids.reverse();actLog.turns++}
   H.path=null
  }
 }
}
function tag(dt){
 let g=it,chaser=actors[g.hunter],others=g.kids.filter(i=>i!==g.hunter).map(i=>actors[i])
 g.wait-=dt
 let target=others.sort((a,b)=>dist(a.pos,chaser.pos)-dist(b.pos,chaser.pos))[0]
 giveRole(chaser,'술래잡기 · 술래')
 for(let a of others){
  giveRole(a,'술래잡기 · 도망');a.arm=undefined;a.lean=.103;a.spread=.091
  if(!a.runTo||dist(a.runTo,a.pos)<.38||rand()<dt*1.84){
   let best=-Infinity
   for(let i=0;i<9;i++){
    let q=[32.855+rand()*1.78,120.65+rand()*4.06],d=dist(q,chaser.pos)-.143*dist(q,a.pos)
    if(d>best){best=d;a.runTo=q}
   }
  }
  stride(a,a.runTo,dt,1.83+rand()*.27,true)
 }
 if(g.wait>0){rest(chaser,dt);return}
 let d=dist(chaser.pos,target.pos);chaser.arm=d<1.125?[-1.34,-.73]:null;chaser.lean=.153
 if(d<.61){
  g.hunter=target.index;target.runTo=null;g.wait=.945;actLog.tags++;return
 }
 stride(chaser,target.pos,dt,2.31,true)
}
function seekRoute(a,j){
 let i=yardSpots.map((p,i)=>[i,dist(a.pos,p)]).sort((l,r)=>l[1]-r[1])[0][0]
 a.hidePath=route(yards,i,j);a.goalSpot=j
}
function hideStep(a,dt){
 if(!a.hidePath?.length){rest(a,dt);return true}
 let goal=yardSpots[a.hidePath[0]]
 if(stride(a,goal,dt,1.91,true)||dist(a.pos,goal)<.125||a.stuck>1.4&&dist(a.pos,goal)<.56)a.hidePath.shift()
 return !a.hidePath.length
}
function hide(dt){
 let g=peek,watch=actors[g.seeker],others=g.kids.filter(i=>i!==g.seeker).map(i=>actors[i])
 if(g.phase==='흩어지기'){
  let avail=[2,5,6,9,10]
  for(let a of others){
   a.found=false;let j=avail.splice(floor(rand()*avail.length),1)[0];seekRoute(a,j);giveRole(a,'숨을 곳 찾기')
  }
  watch.lean=0;watch.found=false;watch.knee=watch.arm=null;giveRole(watch,'술래 · 세기');seekRoute(watch,0);g.phase='세기';g.clock=0;actLog.countdowns++
 }
 g.clock+=dt
 for(let a of others){
  if(a.found){a.arm=[-2.23,-.238];a.lean=0;continue}
  a.lean=.1
  if(hideStep(a,dt)){
   a.lean=.642;a.knee=[.46,.46];a.arm=[-.441,-.512]
   if(a.task!=='숨기'){a.task='숨기';actLog.hides++}
  }else{a.knee=null;a.arm=null}
 }
 if(g.phase==='세기'){
  if(hideStep(watch,dt)||g.clock>=5.25){
   if(watch.hidePath.length){watch.hidePath=[];rest(watch,dt)}
   face(watch,-PI/2,dt);watch.arm=[-1.826,-1.826];watch.elbow=[-1.922,-1.922]
   if(g.clock>9.6){g.phase='찾기';g.clock=0;g.first=null;watch.task='술래 · 찾기';watch.arm=watch.elbow=null}
  }
 }else{
  if(hideStep(watch,dt)){
   let candidates=others.filter(a=>!a.found)
   if(candidates.length)seekRoute(watch,pick(candidates).goalSpot)
  }
  for(let a of others)if(!a.found&&dist(watch.pos,a.pos)<2.014&&underEye(watch.pos,a.pos)){
   if(!g.first)g.first=a.index;a.found=true;a.task='들켰다';a.knee=null;actLog.found++
  }
  if(others.every(a=>a.found)||g.clock>32){
   g.phase='흩어지기';g.seeker=g.first||pick(others).index;actLog.seekerChanges++
  }
 }
}
