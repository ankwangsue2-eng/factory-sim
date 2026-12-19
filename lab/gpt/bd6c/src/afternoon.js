const customerNode={B202:3923,B194:3926,B193:3929,B237:3917}
function setupVillage(){
 for(let [i,x,y,d] of [[1,26.73,119.29,6],[5,29.76,119.435,181],[7,28.176,118.54,90],[0,30.14,118.69,10],[3,33.47,119.68,181],[2,33.04,121.24,76],[6,34.26,123.96,-104],[8,33.85,122.15,-71],[4,20.42,118.35,-88],[9,19.18,118.06,-65],[10,21.11,119.27,97],[11,22.58,118.48,31]])spawn(i,[x,y,.078],d*rad,'골목 친구')
 for(let [id,i,j] of [['S1',12,13],['N2',14,16]]){
  let h=lotByID[id],[key,x,y,a]=h.yardItems.find(z=>z[0]==='bench'),f=frame(yardFrame(h)(x,y,.04),h.r[2]+a*PI/2)
  for(let [who,side,other]of [[i,-1,j],[j,1,i]]){
   let q=spawn(who,f(side*.527,.375,.459),f.a-PI/2-side*.732,'평상 이야기');q.sit=true;q.partner=other
  }
 }
 for(let [i,key]of [[34,'B202'],[35,'B194'],[36,'B193'],[37,'B237']]){
  let id=paths[named[key]][0][0],p=nodes[id],u=nodes[customerNode[key]]
  let a=spawn(i,at(p,.107),angle(p,u),'가게 지기');a.shop=key;a.merchant={shop:key,stall:id,dir:a.dir,next:211+(i-34)*126}
 }
 for(let j of [0,1]){
  let b=traffic.find(b=>b.stop?.n===j),a=spawn(j?30:22,at(nodes[named['BS'+(j+1)]],.18),j?PI:0,'버스 대기');a.station=j
  let r=spawn(j?18:24,b.pos,b.dir,'버스 안');r.riding=b
 }
 for(let i of [31,26,25,28]){
  let a=spawn(i,at(usherPos(filmLine.length),.077),PI-.167,'극장 줄');a.inLine=true;a.walk=true;filmLine.push(a)
 }
 for(let [i,start,end,dt] of [[15,'M1','p4',.638],[17,'W4','W3',.558],[19,'N1','N2',1.2],[20,'E5','p6',2.16],[27,'P414','BS1',4.42],[29,'P157','P158',.81],[33,'east2','east',4.92]])
  newGuest(i,start,end,i===33?'극장 가는 길':i===27?'버스 타러 가는 길':'이웃집 방문',dt)
 for(let [id,start,k,dt] of [[21,2081,'B194',.26],[23,1919,'B202',2.64],[32,2100,'B193',2.84]]){
  let a=newGuest(id,start,customerNode[k],'장 보러 가는 길',dt);a.visit=actors.find(o=>o.shop===k)
 }
 actors.sort((a,b)=>a.index-b.index)
}
function personFrame(dt,t){
 if(!actors[0].game&&actors.length===5){for(let a of actors){a.gait=.95;a.steps+=dt*1.6}return}
 walkClock=t
 for(let i=0;i<max(1,Math.ceil(dt/.05));i++){
  let s=min(.05,max(0,dt-.05*i))
  playBand(s);hop(s);tag(s);hide(s)
  for(let a of actors)if(!a.game)dropIn(a,s,t)
 }
}
