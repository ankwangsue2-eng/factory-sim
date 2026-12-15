// The only eligible regions are measured parking islands adjoining the SE core.
// Clip the entire stripe, including both ends. The light stall line is 100 mm.
// Preserve its outer half at each shared edge, plus 0.2 mm for float precision.
function paintSE(pg,b){
 const [l,z0,r,z1]=b,north=Math.abs(z1-37.89)<1e-4,south=Math.abs(z0-48.11)<1e-4
 if(Math.abs(l-344.9)>.0001||Math.abs(r-350.09)>.0001||(!north&&!south))return false
 const step=pg[0].find(([x,z])=>x>l+.01&&x<r-.01&&z<z1-.01)
 const near=(P.stalls||[]).map(st=>bb(st.p)).filter(([x,y,u,v])=>x<r&&u>l&&y<z1+.051&&v>z0-.051)
 const z=z0+(near.some(a=>Math.abs(a[3]-z0)<.001)?.0502:0)
 const e=z1-(near.some(a=>Math.abs(a[1]-z1)<.001)?.0502:0)
 const loop=t=>step?[[l+t,z+t],[r-t,z+t],[r-t,e-t],[step[0]+t,e-t],[step[0]+t,step[1]-t],[l+t,step[1]-t]]:
                      [[l+t,z+t],[r-t,z+t],[r-t,e-t],[l+t,e-t]]
 const stroke=.15,outer=loop(0),inner=loop(stroke)
 for(const [x,y,u,v] of near)if(x<r&&u>l&&y-.05<e&&v+.05>z)throw Error('SE 주차선 경계 '+F.n)
 paintPoly([outer],.0105,'#BDB7AC')
 paintPoly([outer,inner],.013,PAL.yellow)
 const rect=(x,y,u,v)=>[[x,y],[u,y],[u,v],[x,v]]
 const domains=step?[rect(l+stroke,z+stroke,r-stroke,step[1]-stroke),
                      rect(step[0]+stroke,step[1]-stroke,r-stroke,e-stroke)]:[inner]
 function clip(poly,limit,sign){
  let out=[]
  for(let i=0;i<poly.length;i++){
   const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length]
   const a=sign*(x-y-limit),b=sign*(u-v-limit)
   if(a>=0)out.push([x,y])
   if((a<0)!==(b<0))out.push([x+(u-x)*a/(a-b),y+(v-y)*a/(a-b)])
  }
  return out
 }
 const half=.06*Math.SQRT2,center=.5*(l+r-z-e)
 let bars=0,area=0
 for(let k=Math.floor((l-e-center)/.9);k<=Math.ceil((r-z-center)/.9);k++){
  const c=center+k*.9;let drawn=false
  for(const domain of domains){
   const pts=clip(clip(domain,c-half,1),c+half,-1)
   if(pts.length<3)continue
   const a=pts.reduce((s,[x,y],i)=>s+(x-l)*(pts[(i+1)%pts.length][1]-z)-(y-z)*(pts[(i+1)%pts.length][0]-l),0)/2
   if(a<=1e-7)continue
   paintPoly([pts],.012,PAL.yellow);drawn=true;area+=a
  }
  if(drawn)bars++
 }
 seIslands.push({side:north?'N':'S',bounds:[l,z,r,e],outline:outer,adjacent:near,bars,area})
 return true
}
