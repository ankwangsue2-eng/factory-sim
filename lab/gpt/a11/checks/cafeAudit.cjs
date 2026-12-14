'use strict'
// Use the floor builder's nav.code directly. Include staff-only cells but never cut through a barrier.
// All probes are measured from the generated table/seat/counter positions.
module.exports=(nav,dining)=>{
 const {W,x0,z0,cs,code}=nav
 const {counter,queues,trays,water,tables,chairs,returns,cook,prep,warmer,kitchenX}=dining
 const errors=[],checks={}
 const ok=(name,pass)=>{checks[name]=!!pass;if(!pass)errors.push(name)}
 const round=x=>Math.round(x*1e6)/1e6
 const same=(a,b)=>Math.abs(a-b)<1e-5
 const axis=key=>Array.from(new Set(tables.map(t=>round(t[key])))).sort((a,b)=>a-b)
 const X=axis('x'),Z=axis('z'),steps=a=>a.slice(1).map((x,i)=>round(x-a[i]))
 const uniform=a=>steps(a).every(v=>same(v,a[1]-a[0]))
 const rows=Z.map(z=>tables.filter(t=>same(z,t.z)).length)
 const cols=X.map(x=>tables.filter(t=>same(x,t.x)).length)
 const filled=Z.every(z=>X.every(x=>tables.filter(t=>same(x,t.x)&&same(z,t.z)).length===1))
 ok('fullGrid',tables.length===28&&X.length===4&&Z.length===7&&filled&&uniform(X)&&uniform(Z))
 const everySide=tables.every(t=>[-1,1].every(s=>{
  const seats=chairs.filter(c=>c.id===t.id&&same(c.z,t.z+s*.39)&&c.face[1]===-s&&c.face[0]===0)
  return seats.length===4&&[-.93,-.31,.31,.93].every(offset=>seats.some(c=>same(c.x,t.x+offset)))
 }))
 ok('pairedChairs',chairs.length===224&&everySide)
 const clear={x:Infinity,z:Infinity}
 for(const a of tables)for(const b of tables){
   if(a.col+1===b.col&&a.row===b.row)clear.x=Math.min(clear.x,round(b.footprint[0]-a.footprint[2]))
   if(a.row+1===b.row&&a.col===b.col)clear.z=Math.min(clear.z,round(b.footprint[1]-a.footprint[3]))
 }
 ok('aisles',clear.x>=1.2&&clear.z>=1.2&&Number.isFinite(clear.z+clear.x))
 ok('outsideVestibule',tables.every(({footprint:[a,b,c,d]})=>c<342.95||d<37.95||a>350.4))
 ok('returnAtEntrance',same(returns[0],328.95)&&same(returns[1],24.38))
 const x=(counter.x[0]+counter.x[1])/2,z=(counter.z[0]+counter.z[1])/2
 ok('edgeCounter',same(counter.x[1],kitchenX)&&same(counter.x[1]-counter.x[0],.75)&&Math.abs(x-351)<.65&&counter.z[1]-counter.z[0]>=12-1e-6&&counter.front[0]===-1&&counter.front[1]===0)
 ok('twoQueues',queues.length===2&&queues.every((q,i)=>q.entry[0]<counter.x[0]&&q.exit[0]<counter.x[0]&&(q.entry[1]-z)*(q.exit[1]-z)>0&&Math.abs(q.exit[1]-z)<Math.abs(q.entry[1]-z)&&q.direction[1]===(i?-1:1)&&q.cells>=2))
 ok('traysAndWater',trays.length===2&&water.length===2&&queues.every((q,i)=>Math.abs(trays[i][1]-q.entry[1])<.55&&Math.abs(water[i][1]-q.exit[1])<.85&&trays[i][0]>counter.x[0]&&trays[i][0]<kitchenX&&water[i][0]>counter.x[0]&&water[i][0]<kitchenX))
 ok('kitchen',cook.length===10&&cook.every(p=>p.x>kitchenX)&&prep[0]>kitchenX&&warmer[0]>kitchenX)
 const key=(x,z)=>Math.floor((x-x0)/cs)+W*Math.floor((z-z0)/cs)
 const walk=k=>[2,5,6,7,8].includes(code[k])
 const origin=key(327.35,25.25)
 const q=walk(origin)?[origin]:[],seen=new Set(q)
 for(let i=0;i<q.length;i++){
  const k=q[i];for(let j of [k-1,k+1,k+W,k-W]){
   const x=x0+(j%W+.5)*cs,z=z0+(Math.floor(j/W)+.5)*cs
   if(x<326||z<24||x>362||z>42.1||seen.has(j)||!walk(j))continue
   q.push(j);seen.add(j)
  }
 }
 const at=([x,z])=>seen.has(key(x,z))
 const access={return:at([returns[0],returns[1]+.97]),vestibule:at([346.6,39]),vestibuleDoor:at([346.6,38]),kitchenDoor:at([kitchenX,39.4]),kitchen:at([360,30]),water:at([counter.x[0]-.7,z])}
 const queueAccess=queues.map(l=>Array.from({length:l.cells+1},(_,i)=>[l.entry[0],l.entry[1]+i/l.cells*(l.exit[1]-l.entry[1])]).every(at))
 const reachable=chairs.filter(c=>at([c.x-.68*c.face[0],c.z-.68*c.face[1]])).length
 ok('allChairsReachable',reachable===chairs.length)
 ok('queueCellsReachable',queueAccess.every(Boolean))
 ok('amenitiesReachable',Object.values(access).every(Boolean))
 return {pass:!errors.length,errors,checks,tables:tables.length,chairs:chairs.length,rows,cols,pitch:{x:steps(X)[0],z:steps(Z)[0]},clear,span:{x:X,z:Z},counter,queues,trays,water,kitchenX,toolPositions:{cook,prep,warmer},nav:{step:cs,cells:seen.size,chairAccess:reachable,queueAccess,access}}
}
