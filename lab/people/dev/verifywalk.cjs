const step=require('./step.cjs'),fs=require('fs'),out=[]
for(let v of [5,6])for(let speed of [.6,1.124,1.20,1.60]){
 const {data,res}=step(v,speed), section=(a,b)=>data.filter(f=>f.p>=a&&f.p<b)
 let samples=section(.55,.86),peak=Math.max(...samples.map(x=>x.k)),top=samples.findIndex(x=>x.k===peak),loss=0
 for(let j=1;j<=top;j++)loss+=Math.max(0,samples[j-1].k-samples[j].k)
 const mid=section(.23,.48),mx=Math.max(...mid.map(f=>f.k)),contact=section(0,.5)
 let m=0,p=0
 for(let f of mid){if(f.k<=7)m++;else m=0;p=Math.max(m,p)}
 out.push({...res,v,unwantedDrop:loss,midMax:mx,flatTime:p/120,meanSingle:contact.reduce((s,f)=>s+f.k,0)/contact.length,footDeg:data[0].r,step:speed*60/res.avgHz,midSwing: [.60,.65,.7,.75,.80].map(p=>data.reduce((a,b)=>Math.abs(a.p-p)<Math.abs(b.p-p)?a:b).k)})
}
fs.writeFileSync('qa/walk.json',JSON.stringify(out,null,2))
for(let a of out.filter(x=>x.speed===1.124||x.v===5))console.log(a.v,a.speed,+a.unwantedDrop.toFixed(2),a.flatTime,+a.meanSingle.toFixed(2),a.midSwing.map(x=>+x.toFixed(1)))
