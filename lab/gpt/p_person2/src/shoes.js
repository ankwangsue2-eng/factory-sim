// Local ankle origin. Y up, Z forward, one unit per reference pixel.
function makeShoe(T,side,lod=0){
 const g=new T.Group(),pos=[],col=[],idx=[],palette=new Map(),fine=lod===0
 const mx=(a,b,t)=>a+(b-a)*t
 function vert(p,c){
   if(!palette.has(c))palette.set(c,new T.Color(c).toArray())
   col.push(...palette.get(c));pos.push(...p);return pos.length/3-1
 }
 function grid(rows,loop=false,flip=false){
   const n=rows[0].length
   for(let j=1;j<rows.length;j++)for(let i=0;i<n-(loop?0:1);i++){
     const k=(i+1)%n,a=rows[j-1][i],b=rows[j][i],c=rows[j-1][k],d=rows[j][k]
     if(flip)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c)
   }
 }
 function cap(points,color,up=false){
   const ids=points.map(p=>vert(p,color))
   // Join opposite edges of the footprint, retaining the curved shank.
   const n=ids.length
   for(let j=0;j<n/2;j++){
     let i=ids[(n-j)%n],k=ids[j],l=ids[j+1],m=ids[n-1-j]
     if(i!==k)up?idx.push(i,l,k):idx.push(i,k,l)
     if(l!==m)up?idx.push(i,m,l):idx.push(i,l,m)
   }
 }
 function around(a){return a.map(q=>[q,1]).concat(a.slice(1,-1).reverse().map(q=>[q,-1]))}
 // z, width, outsole height, seam height, top-panel half width, vamp height, lateral offset.
 const table=[
  [-59,0,-74,-3,0,-3,0],[-56,14,-74,-4,11,-3,0],
  [-46,26,-73,-7,21,-4,0],[-29,32,-72,-13,28,-3,0],
  [-5,33,-71,-21,29,0,0],[17,32,-73,-28,28,-2,1],
  [39,33,-79,-36,27,-5,2],[54,35,-85,-39,27,-4,2],
  [72,38,-91,-44,29,-17,2],[95,40,-95,-51,31,-33,1],
  [116,40,-95,-58,30,-44,0],[134,37,-94,-62,27,-49,-1],
  [147,30,-92,-65,21,-53,-3],[155,21,-90,-67,12,-59,-5],
  [159,12,-88,-67,5,-64,-6],[161,0,-87,-67,0,-67,-6]]
 if(lod===2){
   const a=around([[-58,0,-73,-4],[-28,31,-72,-13],[19,32,-74,-31],
                   [70,37,-91,-41],[126,39,-95,-57],[158,0,-88,-63]])
   const outsole=a.map(([[z,w,b],s])=>[s*w,b,z])
   const edge=a.map(([[z,w,b,h],s])=>[s*w*.91,h,z])
   grid([outsole.map(p=>vert(p,0x17161a)),edge.map(p=>vert(p,0x333237))],true)
   cap(outsole,0x151417);cap(edge,0x34343a,true)
   grid([-47,8].map(y=>Array.from({length:5},(_,i)=>{
     const a=i*2*Math.PI/5;return vert([Math.cos(a)*(y>0?22:26),y,Math.sin(a)*(y>0?26:41)+(y>0?0:10)],y>0?0xf6cbb1:0xca987f)
   })),true)
   const crest=[[33,21,-27],[56,29,-7],[120,31,-41],[146,13,-59]]
   grid(crest.map(([z,x,y])=>[vert([-x,Math.max(-72,y-36),z],0x242329),vert([0,y,z],0x414044),vert([x,Math.max(-72,y-36),z],0x242329)]))
   const h=[[-21,-52],[21,-52],[27,7],[-27,7]]
   grid([-95,-69].map(y=>h.map(([x,z])=>vert([x,y,z],0x1b1a1e))),true)
   cap(h.map(([x,z])=>[x,-95,z]),0x131317)
 }else{
   const ids=fine?table.map((_,i)=>i):[0,2,4,6,7,9,11,13,15]
   const outline=around(ids.map(i=>table[i]))
   const at=(q,x,y,s=0)=>[q[6]*side+x,y,q[0]+s]
   const bands=fine?[[.96,0,0x171619],[1.018,1.7,0x111014],[1.019,6.8,0x353437],[1.007,8.7,0x504f50],[.968,10,0x171619]]:[[1,0,0x121116],[1,9,0x2e2d30]]
   const rings=bands.map(([k,y,c])=>outline.map(([q,s])=>vert(at(q,q[1]*s*k,q[2]+y,(q[0]-52)*(k-1)*.43),c)))
   cap(outline.map(([q,s])=>at(q,q[1]*s*bands[0][0],q[2],(q[0]-52)*(bands[0][0]-1)*.43)),0x151419)
   grid(rings,true)
   // Heel block and separate outsole with a low arch above the ground.
   const heel=around(fine?[[-58,0],[-55,14],[-46,25],[-30,29],[-9,30],[7,29],[11,25],[11.5,0]]:[[-56,0],[-35,28],[8,27],[9,0]])
   const hr=(fine?[[.92,-95,0x100f13],[.966,-92,0x18171a],[.967,-90,0x343337],[1,-73,0x28272a],[.99,-69,0x151517]]:[[.94,-95,0x17161a],[.98,-68,0x2a2a2d]])
   grid(hr.map(([k,y,c])=>heel.map(([[z,w],s])=>vert([s*w*k,y,z],c))),true)
   cap(heel.map(([[z,w],s])=>[s*w*hr[0][0],-95,z]),0x151419)
   // Stocking and vamp share the same boundary with the upper.
   const upper=(fine?[[0,.968,0x1b1a1b],[.16,.981,0x242428],[.52,1.028,0x343337],[.84,1.055,0x373639],[.96,1.02,0x222126],[1,1,0x161519]]:[[0,1,0x19191b],[.62,1.07,0x343437],[1,1,0x262529]])
   grid(upper.map(([u,k,c])=>outline.map(([q,s])=>{
     const [z,w,b,h,r]=q,bottom=b+bands.at(-1)[1]
     return vert(at(q,s*mx(w,r,Math.pow(u,2.6))*k,mx(bottom,h,u),(z-52)*(bands.at(-1)[0]-1)*.43*(1-u)),c)
   })),true)
   const rear=ids.filter(i=>i<7), fore=ids.filter(i=>i>=7)
   const top=(q,t,raise=0)=>at(q,q[4]*t,q[3]+(q[5]-q[3])*Math.pow(Math.max(0,1-t*t),.72)+raise)
   const parts=fine?[-1,-.95,-.82,-.59,-.33,0,.33,.59,.82,.95,1]:[-1,-.58,0,.58,1]
   const rowAt=(i)=>parts.map(t=>top(table[i],t))
   const collar=rear.map(i=>top(table[i],1)).concat(rowAt(7).reverse(),rear.slice(1).reverse().map(i=>top(table[i],-1)))
   grid(fore.map(i=>parts.map(t=>vert(top(table[i],t),Math.abs(t)>.94?0x1a191c:Math.abs(t)>.8?0x464548:0x353539))))
   // Narrow edge binding. Curved ankle aperture lofts to the base of the leg.
   const cuff=(fine?[[0,0x18171b],[.12,0xaa735e],[.35,0xeabca4],[.75,0xf4ccb2],[1,0xf6cbb1]]:[[0,0xcb9982],[1,0xf6cbb1]])
   grid(cuff.map(([u,c])=>collar.map(([x,y,z])=>{
     let a=Math.atan2(x/28,z/41),xx=Math.sin(a)*23,zz=Math.cos(a)*27
     return vert([mx(x,xx,u),mx(y,10,u),mx(z,zz,u)],c)
   })),true)
   if(fine){
     // Welt piping around the front of the moccasin.
     grid([[1,0,0x151418],[.99,1,0x37373c],[.976,1.7,0x635f5f],[.96,-.55,0x1f1e23]].map(([k,r,c])=>outline.map(([q,s])=>vert(top(q,k*s,r),c))),true)
     // Folded edge along tongue returns into both quarters.
     grid([[-4,-6,0x161518],[-2,-.7,0x29292d],[0,1.6,0x5e5b5b],[2,0,0x222226]].map(([z,dy,c])=>parts.map(t=>{
       const p=top(table[7],t,dy);p[2]+=z;return vert(p,c)
     })))
     // Short quarter seams over the heel counter.
     for(const s of [-1,1]){
       const q=table[3]
       grid(upper.map(([u,k,c])=>[-.86,.86].map((d,j)=>vert(at(q,s*(mx(q[1],q[4],u**2.6)*k+.57),mx(q[2]+10,q[3],u),d),j?0x464344:0x17171b))),false,s===-1)
     }
   }
   // Curved saddle over the vamp, folded edges, recessed penny slot.
   function saddle(z,t,y){
     const j=z>=95?9:z>=72?8:7,a=table[j],b=table[j+1],q=a.map((v,i)=>mx(v,b[i],(z-a[0])/(b[0]-a[0])))
     const x=Math.min(1,Math.abs(t))
     let p=top(q,Math.sign(t)*x,y)
     if(Math.abs(t)>1){p[0]+=Math.sign(t)*6.5;p[1]-=8}
     return p
   }
   const strap=fine?[-1.22,-1,-.89,-.7,-.44,-.22,0,.22,.44,.7,.89,1,1.22]:[-1.18,-.85,-.48,0,.48,.85,1.18]
   const straps=fine?[[70,-4,0x151418],[70,2.8,0x17171a],[72,4,0x47464a],[81,4,0x3c3b40],[89,4,0x434246],[95,4,0x414044],[97,3,0x1c1a1f],[97,-3,0x19181a]]:[[71,-3,0x17171a],[71,3.4,0x404044],[97,3,0x29282c],[97,-3,0x1e1e20]]
   grid(straps.map(([z,y,c])=>strap.map(t=>vert(saddle(z,t,y),c))))
   if(fine)grid([81,83,86,87].map((z,i)=>[-.45,-.25,0,.25,.45].map(t=>vert(saddle(z,t,5.25),[0x19191b,0x0b0b0d,0x141418,0x686461][i]))))
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 // The two ends of the loft meet at a single point.
 const tris=[]
 for(let i=0;i<idx.length;i+=3){
   const a=new T.Vector3().fromArray(pos,3*idx[i]),b=new T.Vector3().fromArray(pos,3*idx[i+1]),c=new T.Vector3().fromArray(pos,3*idx[i+2])
   if(b.sub(a).cross(c.sub(a)).lengthSq()>1e-9)tris.push(idx[i],idx[i+1],idx[i+2])
 }
 geo.setIndex(tris);geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:.015,side:T.DoubleSide})
 const m=new T.Mesh(geo,mat)
 m.name='Loafer';m.castShadow=m.receiveShadow=true;g.add(m);g.name='loafer-'+(side>0?'L':'R')
 return g
}
