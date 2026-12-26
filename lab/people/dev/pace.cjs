const fs=require('fs')
for (let ver of [5,6]){
 const lib=require('./load.cjs')(ver),m=lib.build()
 let rows=m.active.map(a=>[a.speed,a.stature*a.stride*.5,a.speed*120/a.stride/a.stature])
 let result=rows[0].map((_,k)=>{
   const x=rows.map(r=>r[k]).sort((a,b)=>a-b)
   return [x[22],x[229],x[436],x.reduce((a,b)=>a+b)/x.length]
 })
 fs.writeFileSync('qa/pace-'+ver+'.json',JSON.stringify(result))
 console.log(ver,rows.length,result)
}
