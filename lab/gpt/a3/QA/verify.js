()=>{
 const issues=[],cuts=[],types={},classes={},collisions=new Set,wallContacts=[],details=[],eq=(u,v)=>Math.abs(u-v)<.00001,assert=(b,s)=>{if(!b)issues.push(s)}
 const boxdist=(x,z,w)=>{let X=x-w.cx,Z=z-w.cz,l=Math.hypot(w.dx,w.dz)
 return Math.hypot(Math.max(0,abs(X*w.dx+Z*w.dz)/l-w.length_m/2),Math.max(0,abs(Z*w.dx-X*w.dz)/l-w.thick_m/2))}
 let batch=[...staticBatches.values()].find(b=>b.layer==='walls')
 assert(batch.total===481&&walls.length===SPEC.walls.length,'wall count')
 for(let [i,w] of SPEC.walls.entries()){
 let e=batch.ms[i].elements,L=Math.hypot(e[0],e[2]),d=Math.hypot(w.dx,w.dz),h=e[5],t=Math.hypot(e[8],e[10])
 assert(eq(e[12],w.cx)&&eq(e[14],w.cz)&&eq(e[13],w.height_m/2)&&eq(h,w.height_m)&&eq(L,w.length_m)&&eq(e[0]/L,w.dx/d)&&eq(e[2]/L,w.dz/d)&&eq(t,w.thick_m),'wall '+(i+1))
 let k=+t.toFixed(3)+'m/h'+h;classes[k]=(classes[k]||0)+1
 }
 for(let k in SPEC.wall_type_count)assert(classes[k]===SPEC.wall_type_count[k],k)
 assert(doors.length===69&&doors.length===SPEC.doors.length,'door count')
 for(let [i,q] of SPEC.doors.entries()){
 let o=doors[i],e=o.m.elements,L=Math.hypot(e[0],e[2]),[a,b]=q.dir
 assert(eq(e[12],q.x)&&eq(e[14],q.z)&&eq(L,q.width_m)&&eq(e[0]/L,a)&&eq(e[2]/L,b)&&o.k===q.type&&o.between.join()===q.between.join(),'door '+(i+1))
 assert(o.leaves.length===(['open','wc'].includes(o.k)?0:['auto','ev'].includes(o.k)?2:1),'leaf '+i)
 types[o.k]=(types[o.k]||0)+1
 let min=99
 for(let j=-30;j<=30;j++){
 let x=q.x-b*j*.01,z=q.z+a*j*.01
 for(let [k,w] of SPEC.walls.entries()){
 let gap=boxdist(x,z,w);min=Math.min(min,gap)
 if(gap<.34)collisions.add('door '+(i+1))
 if(!j&&gap<q.width_m/2-.003)cuts.push([i+1,k+1,gap])
 }}
 details.push([i+1,o.k,q.between,L,min])
 }
 for(let k in SPEC.door_type_count)assert(types[k]===SPEC.door_type_count[k],k)
 let paths=walks.map(([x,z,l,r])=>[x,z,x,z+l*cos(r)])
 for(let o of doors.filter(d=>d.k==='auto'))paths.push([o.x-sin(o.r)*1.7,o.z-cos(o.r)*1.7,o.x+sin(o.r)*1.7,o.z+cos(o.r)*1.7])
 for(let [i,[x,z,u,v]] of paths.entries())for(let j=0;j<=300;j++){
 for(let [k,w] of SPEC.walls.entries())if(boxdist(x+(u-x)*j/300,z+(v-z)*j/300,w)<.34)collisions.add('person '+i+' wall '+(k+1))
 }
 for(let [i,[x,z,r]] of parked.concat(Array.from({length:281},(_,i)=>[280.35,-44+i*.1,0])).entries()){
 let X=abs(sin(r))>.5?2.23:1.08,Z=X===1.08?2.23:1.08
 for(let [k,w] of SPEC.walls.entries()){
 let a=x-w.cx,b=z-w.cz,l=w.length_m/2,t=w.thick_m/2
 if(abs(a)<X+abs(w.dx)*l+abs(w.dz)*t&&abs(b)<Z+abs(w.dz)*l+abs(w.dx)*t&&abs(a*w.dx+b*w.dz)<l+abs(w.dx)*X+abs(w.dz)*Z&&abs(a*w.dz-b*w.dx)<t+abs(w.dz)*X+abs(w.dx)*Z)collisions.add('car '+i+' wall '+(k+1))
 }}
 assert(slots.length===265&&pillars.length===58&&stairs.length===9&&escalators.length===2,'plan')
 let knees=0,feet=0
 for(let j=0;j<=1000;j++){
 let t=j/1000,u=Math.max(0,2*t-1),az=t<.5?.289-1.156*t:-.289+.578*u*u*(3-2*u),ay=.082+.083*sin(pi*u)**2,d=1.006-.023*cos(4*pi*t)-ay,L=Math.hypot(d,az),f=sqrt(.478**2-L*L/4)
 if(!(f>0&&d>0))knees++
 if(t<=.5&&abs(ay-.026-.056)>1e-6)feet++
 }
 return {issues,types,classes,collisions:[...collisions],cuts,knees,feet,stairs:stairs.length,escalators,slots:slots.length,cols:pillars.length,parked:parked.length,surfaces:floorParts.length,details}
}
