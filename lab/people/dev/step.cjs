const fs=require('fs')
const bin=(arr)=>[Math.min(...arr),arr.reduce((a,b)=>a+b,0)/arr.length,Math.max(...arr)].map(x=>+x.toFixed(3))
function record(ver,spd=1.124,hz=120,rng=()=>.5){
 const m=require('./load.cjs')(ver),a={rx:0,ry:0,ra:0,a:0,blend:1,walk:1,pose:10},s=m.createRig(),out=new Float32Array(288),sty=new Float32Array(20)
 m.dress(a,'guest','',rng)
 const k=spd/a.speed;a.speed=spd;if(k!==1)a.stride*=Math.pow(k,.55)
 let frames=[],cycles=[]
 const P=(j,r=0)=>[0,4,8].map(d=>(out[j*12+3+d]+out[j*12+1+d]*r-(d==8?a.ry:0))/a.stature)
 const knee=j=>{
   const b=P(j),k=P(j+1),t=P(j+1,1),h=P(j+2)
   const d=Math.hypot(...t.map((v,n)=>v-b[n]))
   const bend=Math.acos(Math.min(1,(d*d-.432*.432-.413*.413)/(.864*.413)))*180/Math.PI
   return {flex:bend,pitch:Math.asin(out[(j+2)*12+6]/a.stature)*180/Math.PI,sole:h[1],base:b,ank:t,knee:k,z:h[2],gap:Math.min(...[-.0517,.169].map(z=>h[1]+out[(j+2)*12+6]*z/a.stature))}
 }
 for(let i=0;i<6*hz;i++){
   const dt=1/hz,d=a.speed*dt;a.ry+=d;m.strideFoot(a,d,dt);s(a,i*dt,out,0,sty)
   if(i<2*hz)continue
   const R=knee(6),L=knee(3),fk=(a.phase%1+1)%1
   let rec={i,p:fk,y:P(0)[1],z:P(0)[2],head:P(2)[1],k:R.flex,l:L.flex,g:R.gap,h:L.gap,r:R.pitch,t:L.pitch,on:a.foot[1].on,both:a.foot[0].on&&a.foot[1].on,W:R.z,ank:R.ank,hip:R.base,sk:L.z,sy:L.sole}
   if(frames.length&&fk<frames.at(-1).p)cycles.push(i)
   frames.push(rec)
 }
 const data=frames.filter(f=>f.i>=cycles.at(-2)&&f.i<cycles.at(-1))
 const at=(l,r,key)=>bin(data.filter(x=>x.p>=l&&x.p<r).map(x=>x[key]))
 let early=at(.03,.21,'k'),late=at(.26,.48,'k'),swing=at(.62,.94,'k')
 let main=data.filter(x=>x.on)
 const res={speed:spd,avgHz:120*hz/(cycles.at(-1)-cycles.at(-2)),y:at(0,1,'y'),heel:data[0]?.k,load:early[2],min:late[0],peak:swing[2],pct:100*main.filter(f=>f.k<=7).length/main.length,ds:data.filter(f=>f.both).length*.5/hz}
 return {data,res}
}
module.exports=record
if(require.main===module){
 for(let v of [5,6]){
 const {data,res}=record(v);console.log(v,res);fs.writeFileSync('qa/stride-'+v+'.json',JSON.stringify({data,res}))
 if(v===5){console.log('phase   hipY    right     left     rPitch   lPitch   gap     lGap    footZ    lZ')
 for(let i=0;i<data.length*.525;i+=2){
 let f=data[i];console.log(['p','y','k','l','r','t','g','h','W','sk'].map(k=>f[k].toFixed(3).padStart(7)).join(' '))}}
 }
}
