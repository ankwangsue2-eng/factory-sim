()=>{
let hits=[],auto={},bad=[]
function scan(matrix,tag){
 let e=matrix.elements,ux=e[0],uz=e[2],vx=e[8],vz=e[10],w=Math.hypot(ux,uz),d=Math.hypot(vx,vz)
 if(!w||!d||e[13]+Math.abs(e[5])/2<.052||e[13]-Math.abs(e[5])/2>2.03)return
 for(let o of doors){
 let a=cos(o.r),b=-sin(o.r),X=e[12]-o.x,Z=e[14]-o.z
 if(Math.hypot(X,Z)>(w+d)*.5+1)continue
 if(abs(a*X+b*Z)<.33+abs(ux*a+uz*b)/2+abs(vx*a+vz*b)/2&&abs(a*Z-b*X)<.31+abs(uz*a-ux*b)/2+abs(vz*a-vx*b)/2&&abs(X*ux+Z*uz)<w*w/2+.33*abs(ux*a+uz*b)+.31*abs(uz*a-ux*b)&&abs(X*vx+Z*vz)<d*d/2+.33*abs(vx*a+vz*b)+.31*abs(vz*a-vx*b))hits.push([o.i+1,tag,...[e[12],e[13],e[14],w,d].map(x=>+x.toFixed(3))])
 }}
for(let q of staticBatches.values())if(q.g===box||q.g===cyl||q.g===orb)for(let m of q.ms)scan(m,'static '+q.layer)
testDoors=true;doorStep=1;animate(0)
for(let o of doors){for(let m of o.leaves)scan(m,'door '+(o.i+1));if(o.k!=='open'&&o.open!==1)bad.push(o.i+1)}
testDoors=false
for(let j=0;j<=120;j++){
 animate(j*.05)
 for(let o of doors.filter(o=>o.k==='auto')){
 let a=auto[o.i+1]??={min:1,max:0,near:0}
 a.min=Math.min(a.min,o.open);a.max=Math.max(a.max,o.open)
 if(people.some(([x,z])=>Math.hypot(x-o.x,z-o.z)<.4)){
 a.near++;if(o.open<.99)bad.push(o.i+1)
 }}}
return {hits,bad,auto,hinges:doors.filter(o=>o.penalty).map(o=>[o.i+1,o.penalty])}
}
