'use strict'
// Cross-check the unpacked triangles against both white stall lines and the actual SE core.
module.exports=group=>{
 const all=global.DEPT_B1BACK.spStalls(global.DEPT_FLOORS.B1),live=all.filter(q=>!q.dead)
 const row=live.filter(q=>q.z0===42.5&&q.z1===47.8)
 const left=Math.max(...row.filter(q=>q.x1<343).map(q=>q.x1))
 const right=Math.min(...row.filter(q=>q.x0>350.2).map(q=>q.x0))
 const z0=42.5,z1=47.8
 const stripes=[],lines=[],control=[]
 const near=(a,b)=>Math.abs(a-b)<.0001
 const errors=[]
 const check=(ok,m)=>{if(!ok)errors.push(m)}
 for(const obj of group.children){
   if(!obj.geometry)continue
   const p=obj.geometry.attributes.position.array,idx=obj.geometry.index?.array
   const colors=obj.geometry.attributes.color?.array
   for(let i=0;i<(idx?idx.length:p.length/3);i+=3){
     const a=3*(idx?idx[i]:i),b=3*(idx?idx[i+1]:i+1),c=3*(idx?idx[i+2]:i+2)
     const y=p[a+1]
     if((!near(y,.0118)&&!near(y,.0125))||p[b+1]!==y||p[c+1]!==y)continue
     const v=[a,b,c].map(j=>[p[j],p[j+2]]),color=colors?.slice(a,a+3).join()
     const mean=j=>v.reduce((s,q)=>s+q[j],0)/3
     if(near(y,.0118)&&mean(0)>310&&mean(0)<315&&mean(1)>z0&&mean(1)<z1)control.push(color)
     if(mean(0)<left-2.7||mean(0)>right+2.7||mean(1)<z0-.1||mean(1)>z1+.1)continue
     if(near(y,.0118))stripes.push({v,color})
     if(near(y,.0125))lines.push(v)
   }
 }
 check(live.length===91&&near(left,338.6744186046512)&&near(right,352.45348837209303),'stall positions')
 const sides=[]
 for(const [name,x0,x1,edge] of [['west',left+.06,343,left],['east',350.2,right-.06,right]]){
   const hasWhite=lines.filter(v=>v.every(([x])=>near(Math.abs(x-edge),.06)))
   check(hasWhite.length===2,name+' white stall edge')
   const tris=stripes.filter(({v})=>name==='west'?v[0][0]<346.6:v[0][0]>=346.6)
   const points=tris.flatMap(t=>t.v)
   const ext=(i,m)=>m(...points.map(v=>v[i]))
   const bb=[ext(0,Math.min),ext(1,Math.min),ext(0,Math.max),ext(1,Math.max)]
   check(points.length>0&&bb.every((v,i)=>near(v,[x0,z0,x1,z1][i])),name+' complete bounds')
   check(tris.every(t=>t.color&&control.includes(t.color)),name+' original paint')
   const n=Math.ceil((x1-x0+z1-z0)/.9)
   const bands=Array.from({length:n},(_,j)=>(x1+x0-z1-z0)/2+(j-(n-1)/2)*.9)
   const strips=bands.map(()=>[])
   for(const {v} of tris){
     const k=bands.findIndex(q=>v.every(([x,z])=>Math.abs(x-z-q)<.06*Math.SQRT2+.0001))
     check(k>=0,name+' 45 degrees and clipping')
     if(k>=0)strips[k].push(...v)
   }
   check(strips.every(s=>s.length&&near(Math.max(...s.map(([x,z])=>x-z))-Math.min(...s.map(([x,z])=>x-z)),.12*Math.SQRT2)),name+' stripe width')
   check(strips.every((s,i)=>s.some(([x,z])=>near(x,x0)||near(z,z0))&&s.some(([x,z])=>near(x,x1)||near(z,z1))),name+' corner-to-corner')
   const area=tris.reduce((t,{v:[a,b,c]})=>t+Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2,0)
   sides.push({name,box:bb.map(x=>+x.toFixed(5)),stripes:n,triangles:tris.length,area:+area.toFixed(4)})
 }
 return {pass:!errors.length,errors,sides,units:'m',bayCount:live.length,lineCenters:[left,right],width:.12,pitchAlongX:.9,angle:45}
}
