// Low court pump. Units in mm, ankle origin, +Z toward the toe.
// Each continuous ring follows the same last from heel through vamp to toe.
// The open throat and instep meet at a shared row of points.
function makePumps(side,lod=0){
 const root=new T.Group()
 root.name='Court pump · '+(side===1?'L':'R')
 const fine=lod===0,mid=lod===1
 const cos=Math.cos,sin=Math.sin,PI=Math.PI
 const mix=(a,b,t)=>a+(b-a)*t,morph=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
 const ink=new Map()
 function surface(name,roughness){
   const P=[],C=[],I=[]
   const put=(p,shade,ao=1)=>{
     if(!ink.has(shade))ink.set(shade,new T.Color(shade))
     const c=ink.get(shade)
     P.push(...p); C.push(c.r*ao,c.g*ao,c.b*ao)
     return P.length/3-1
   }
   // Clockwise from the heel, first on +X, then on -X.
   function strip(rows){
     for(let j=1;j<rows.length;j++){
       const a=rows[j-1],b=rows[j]
       for(let i=0;i<a.length;i++){
         const k=(i+1)%a.length
         I.push(a[i],b[i],a[k],a[k],b[i],b[k])
       }
     }
   }
   function bottom(points){
     const ids=points.map(p=>put(p,0x131215)),n=ids.length
     for(let j=0;j<n/2;j++){
       const l=ids[(n-j)%n],r=ids[j],rr=ids[j+1],ll=ids[n-1-j]
       if(l!==r)I.push(l,r,rr)
       if(ll!==rr)I.push(l,rr,ll)
     }
   }
   function finish(){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(P,3))
     g.setAttribute('color',new T.Float32BufferAttribute(C,3))
     g.setIndex(I);g.computeVertexNormals()
     const m=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness:.012,side:T.DoubleSide})
     const model=new T.Mesh(g,m)
     model.name=name
     model.castShadow=model.receiveShadow=true
     root.add(model)
   }
   return {put,strip,bottom,finish}
 }
 function circuit(table,ids){
   const forward=ids.map(j=>[table[j],1])
   return forward.concat(forward.slice(1,-1).reverse().map(([row])=>[row,-1]))
 }
 const leather=surface('Black calfskin · court shoe',.34),hose=surface('Stocking · instep',.82)
 const H=[
   // outsole Z, half width, Y; sidewall Z,X,Y; crest Z,X,Y; bound opening Z,X,Y
   [-59,0,-64,  -60,0,-39,  -56,0,-8,   -49,0,2],
   [-57,12,-64, -58,13,-39, -54,12,-8,  -47,10,1],
   [-51,22,-64, -52,23,-40, -49,22,-10, -42,19,-1],
   [-41,28,-64, -42,30,-41, -40,29,-14, -34,26,-4],
   [-28,31,-64, -28,33,-42, -28,33,-18, -23,30,-10],
   [-12,32,-64, -12,34,-43, -12,34,-22, -11,32,-15],
   [4,32,-65,    4,34,-46,    3,35,-28,   2,32,-21],
   [19,31,-69,  19,33,-49,   18,34,-33,  16,31,-27],
   [33,31,-75,  33,33,-55,   32,33,-40,  30,30,-34],
   [48,32,-83,  48,35,-62,   46,34,-46,  43,30,-40],
   [63,35,-90,  63,38,-69,   60,36,-52,  55,31,-45],
   [78,38,-94,  78,40,-73,   75,39,-57,  66,32,-46],
   [94,40,-95,  94,42,-75,   90,40,-60,  76,33,-49],
   [109,41,-95,109,43,-76,  102,40,-60,  85,32,-51],
   [124,41,-95,124,43,-76,  112,39,-60,  92,30,-53],
   [138,39,-94,138,41,-76,  121,37,-59,  97,27,-55],
   [150,34,-92,150,36,-75,  129,32,-58, 101,22,-56],
   [159,26,-90,159,28,-74,  136,24,-57, 104,16,-57],
   [165,15,-88,165,16,-73,  140,14,-56, 106,9,-58],
   [167,0,-87, 168,0,-73,   141,0,-56,  107,0,-58.5]
 ]
 const ids=fine?H.map((_,i)=>i):mid?[0,2,4,6,8,10,12,14,16,18,19]:[0,3,6,9,12,16,19]
 const last=circuit(H,ids)
 // The big toe sits towards the other foot. A smaller outward shift at
 // the waist rounds the outside quarter without widening the heel.
 function offset(z){
   const k=Math.max(0,Math.min(1,(z-73)/95))
   return side*(1.5*Math.exp(-(((z-48)/39)**2))-6.4*k*k*(3-2*k))
 }
 function point(z,w,y,s){return [s*w+offset(z),y,z]}
 const sole=(row,s,x,y,z)=>point(row[0]+z*(row[0]-53)/114,row[1]*x,row[2]+y,s)
 const stack=fine?[[.971,0,-.65,0x141417],[1.011,.9,.26,0x232226],[1.014,3.6,.44,0x2f2d31],[1.003,4.35,.09,0x19191d],[.979,4.95,-.61,0x151416]]:[[.983,0,-.38,0x171619],[1,4.95,0,0x202024]]
 leather.strip(stack.map(([x,y,z,c])=>last.map(([r,s])=>leather.put(sole(r,s,x,y,z),c))))
 leather.bottom(last.map(([r,s])=>sole(r,s,...stack[0])))
 const cap=last.map(([r,s])=>{
   const base=sole(r,s,...stack[stack.length-1])
   const edge=point(r[3],r[4],r[5],s)
   const crest=point(r[6],r[7],r[8],s)
   const rim=point(r[9],r[10],r[11],s)
   const tip=Math.max(0,Math.min(1,(r[0]-100)/60))
   const mid=morph(edge,crest,.49)
   mid[0]+=s*(.94+1.3*tip)
   mid[1]+=1.98*tip;mid[2]+=5.55*tip
   const fore=morph(edge,mid,.4),after=morph(mid,crest,.5)
   fore[0]+=s*.29*tip;fore[1]+=.72*tip;fore[2]+=1.32*tip
   after[1]+=1.36*tip;after[2]+=.69*tip
   const sweep=morph(crest,rim,.56)
   sweep[1]+=tip*1.52
   const trim=morph(crest,rim,.9)
   trim[1]+=1.0;trim[0]+=.55*s
   const bound=rim.slice();bound[1]+=.82
   const lip=[rim[0]-.95*s*Math.min(1,r[10]/9),rim[1]-.62,rim[2]-.012*(rim[2]-12)]
   return [base,morph(base,edge,.14),edge,fore,mid,after,crest,sweep,trim,bound,lip]
 })
 const shades=[0x19181c,0x29272b,0x29282b,0x2b2a2f,0x2e2d32,0x302f33,0x333136,0x29282d,0x211e23,0x39353a,0x171519]
 const rows=fine?[0,1,2,3,4,5,6,7,8,9,10]:mid?[0,2,4,6,9,10]:[0,2,6,10]
 leather.strip(rows.map(i=>cap.map(ps=>leather.put(ps[i],shades[i]))))
 // Heel is inset from the quarter, slightly tapered, with a ground-level lift.
 const heel=[[ -56,0 ],[-54,12],[-48,21],[-39,26],[-26,27],[-13,26],[-5,24],[-1,20],[0,0]]
 const heelPath=circuit(heel,fine?[0,1,2,3,4,5,6,7,8]:mid?[0,2,4,7,8]:[0,3,7,8])
 const heelRows=fine?[[.79,-95,0x17151a],[.82,-94,0x29272b],[.82,-91,0x302e32],[.81,-90,0x17151a],[.855,-83,0x242226],[.92,-70,0x28262a],[1,-65,0x1d1c20],[1,-62,0x141316]]:[[.82,-95,0x18171a],[1,-62,0x242226]]
 const heelPoint=(z,w,s,k,y)=>[s*w*k,y,(z+26)*k-26]
 leather.strip(heelRows.map(([k,y,c])=>heelPath.map(([[z,w],s])=>leather.put(heelPoint(z,w,s,k,y),c))))
 leather.bottom(heelPath.map(([[z,w],s])=>heelPoint(z,w,s,...heelRows[0])))
 leather.finish()
 // Follow the exposed foot back towards an ellipse within the calf.
 // The positive Z rise flattens out towards the toes. The uppermost ring
 // overlaps the animated stocking rather than leaving a moving seam.
 const fabric=fine?[[0,0xc08d77],[.048,0xe9b79c],[.18,0xf5c9ae],[.39,0xf7ceb3],[.62,0xf9d3bb],[.80,0xf4c9af],[.96,0xf3c7ae],[1,0xf3c7ae]]:mid?[[0,0xd5a38a],[.32,0xf9d1b6],[.7,0xf7cdb5],[1,0xf2c7af]]:[[0,0xe7b9a2],[1,0xf5ceb6]]
 hose.strip(fabric.map(([t,color])=>cap.map((ps,j)=>{
   const p=ps[10],s=last[j][1],r=last[j][0]
   const a=Math.atan2(s*r[10]/32,r[9]/(r[9]>0?90:49))
   const c=cos(a),u=Math.max(0,c),front=u*u
   const x=mix(p[0],23.8*sin(a),t)+s*Math.min(1,r[10]/18)*sin(PI*t)*.8
   const y=mix(p[1],17,t**(1+.18*front))
   const z=mix(p[2],28*c,1-(1-t)**(1.12+.63*front))
   return hose.put([x,y,z],color,.96+.04*u)
 })))
 hose.finish()
 // Blend the last section into the stocking on the shin. The ankle is
 // slightly oval, and carries the same warm front light as the leg mesh.
 const instep=root.children[1].geometry
 const attr=instep.attributes,a=attr.position,ns=attr.normal,cs=attr.color
 const flesh=new T.Color(0xf4c9b2),lit=new T.Color(0xffe2c9)
 for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
   const s=Math.min(1,Math.max(0,(y+21)/28))
   if(!s)continue
   const t=s*s*(3-2*s)
   const normal=new T.Vector3(x/(26*26),0,z/(32*32)).normalize()
   const tip=new T.Vector3().fromBufferAttribute(ns,i).lerp(normal,t).normalize()
   ns.setXYZ(i,tip.x,tip.y,tip.z)
   const c=flesh.clone().lerp(lit,.48*Math.max(0,normal.z)).multiplyScalar(.91)
   cs.setXYZ(i,mix(cs.getX(i),c.r,t),mix(cs.getY(i),c.g,t),mix(cs.getZ(i),c.b,t))
 }
 return root
}
