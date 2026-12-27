// Cinema occupies the former garden, below a future courtyard. All positions
// below are local to the original OX / OZ facade group. Keep the old source
// order available to the planting randomizer, so the street remains unchanged.
const oldPlanting={trees:D.trees,prisms:D.prisms}
const outsideCourt=([x,y])=>x<19||x>61||y<3||y>63
const removal={prisms:D.prisms.length,trees:D.trees.length,people:D.people.length,rails:D.rails.length}
D.prisms=D.prisms.filter(p=>p.o.some(outsideCourt))
D.rails=D.rails.filter(r=>r.p.some(outsideCourt))
D.people=D.people.filter(outsideCourt)
D.trees=D.trees.filter(outsideCourt)
for(const k in removal)removal[k]-=D[k].length
const courtPlan=window.CINEMA_PLAN
const entryPorts=courtPlan.ports.map(([x,y,w],index)=>({
 x,z:-y,w,lo:courtPlan.roof,hi:courtPlan.roof+2.6,nx:x<40?1:-1,nz:0,door:index+1,cut:0
}))
for(const lo of courtPlan.terrace){
 entryPorts.push({x:40,z:-62,w:3.6,lo,hi:lo+2.6,nx:0,nz:1,door:entryPorts.length+1,cut:0})
 if(lo>17)for(const x of [20,60])entryPorts.push({x,z:-54,w:3,lo,hi:lo+2.6,nx:x<40?1:-1,nz:0,door:entryPorts.length+1,cut:0})
}
// R19.8. These are through openings in the masonry and in the actual
// intrados. Both cuts use the same level datums as the department plates.
for(const [x,y,w,lo,H] of [[20,44,2.2,6,3.4],[60,34.5,2.2,6,3.4],[20,26,5,38.9,2.85],[60,26,5,38.9,2.85]]){
 entryPorts.push({x,z:-y,w,lo,hi:lo+H,nx:x<40?1:-1,nz:0,door:entryPorts.length+1,cut:0})
}
const archPorts198=[]
for(let f=7;f<=11;f++)for(const x of [32.5,47.5]){
 const lo=D.levels[f-1]
 archPorts198.push({x,z:-63.7,w:3.4,lo,hi:lo+2.65,nx:x<40?1:-1,nz:0,f})
}
// Split the original ruled strips at the jambs and at the floor/lintel.
// The top link reaches into the springing of the arch. Interpolate in
// elevation so the actual curved lining and its texture stay registered.
function archOpenings198(acc){
 const split=Acc()
 for(let i=1;i<D.lining.length;i++){
  const a=D.lining[i-1],b=D.lining[i]
  const zMin=Math.min(a[1],b[1]),zMax=Math.max(a[1],b[1])
  const cuts=archPorts198.filter(p=>p.nx*(40-a[0])>0&&p.lo<zMax&&p.hi>zMin)
  if(!cuts.length){
   for(const k of ['p','n','u']){
    const step=k==='u'?12:18
    split[k].push(...acc[k].slice((i-1)*step,i*step))
   }
   continue
  }
  const levels=[0,1]
  for(const p of cuts)for(const h of [p.lo,p.hi])if(h>zMin&&h<zMax)levels.push((h-a[1])/(b[1]-a[1]))
  levels.sort((a,b)=>a-b)
  function point(t,edge){
   const x=a[0]+t*(b[0]-a[0]),z=a[1]+t*(b[1]-a[1])
   const y=edge===0||edge===3?a[edge?3:2]+t*(b[edge?3:2]-a[edge?3:2]):edge===1?62:65.4
   const nx=D.archc[0]-x,ny=D.archc[1]-z,len=Math.hypot(nx,ny)
   split.p.push(x,z,-y);split.n.push(nx/len,ny/len,0);split.u.push(y/24,z/HT)
  }
  for(let j=1;j<levels.length;j++){
   const l=levels[j-1],r=levels[j],h=a[1]+(l+r)*.5*(b[1]-a[1])
   const open=cuts.some(p=>h>p.lo&&h<p.hi)
   for(const [u,v] of open?[[0,1],[2,3]]:[[0,3]]){
    point(l,u);point(r,u);point(r,v);point(l,u);point(r,v);point(l,v)
   }
  }
 }
 for(const key of ['p','n','u'])acc[key]=split[key]
}
// The actual spans belong to the shared exterior. A floor view clips
// them below its own walking surface. No box extends up to the next floor.
function gallery198(acc){
 const gold='#BA985D',metal='#514238',edge='#8D7B66',oak='#A79986',cream='#D6CAB5'
 const cube=new T.BoxGeometry().toNonIndexed(),colors=new Map()
 function block(x,y,h,w,d,t,c,a=0){
  if(!colors.has(c))colors.set(c,new T.Color(c).convertSRGBToLinear())
  const g=cube.clone().scale(w,t,d).rotateY(a).translate(x,h+t*.5,-y)
  addGeo(acc,g,colors.get(c));g.dispose()
 }
 function rail(path,h){
  for(let i=1;i<path.length;i++){
   const [x,y]=path[i-1],[u,v]=path[i],L=Math.hypot(x-u,y-v),a=Math.atan2(v-y,u-x)
   const n=Math.ceil(L/1.87)
   for(const [z,d,t,c]of [[-.26,.15,.28,edge],[-.08,.16,.044,gold],[0,.123,.124,cream],[.58,.035,.037,metal],[1.08,.072,.061,metal],[1.14,.075,.012,gold]]){
    block((x+u)/2,(y+v)/2,h+z,L+.003,d,t,c,a)
   }
   for(let j=0;j<n+(i===path.length-1);j++)block(x+(u-x)*j/n,y+(v-y)*j/n,h+.1,.044,.05,1,metal,a)
  }
 }
 for(const f of [9,10,11]){
  const z=D.levels[f-1]
  block(40,63.7,z-.32,15,3.4,.32,oak)
  for(const y of [62.078,65.322])rail([[32.5,y],[47.5,y]],z)
  for(let i=1;i<12;i++)block(32.5+1.25*i,63.7,z,.014,3.15,.01,edge)
 }
 const bow=[[37.17,28.5],[37.35,28.91],[37.59,29.29],[37.88,29.62],[38.21,29.91],[38.59,30.15],[38.99,30.32],[39.56,30.47],[40,30.5],[40.44,30.47],[41.01,30.32],[41.41,30.15],[41.79,29.91],[42.12,29.62],[42.41,29.29],[42.65,28.91],[42.83,28.5]]
 const row=[[20,28.5],...bow,[60,28.5]]
 block(40,26,38.58,40,5,.32,oak)
 for(let i=1;i<row.length-2;i++){
  const [x,a]=row[i],[u,b]=row[i+1],m=(x+u)*.5
  const points=[[x,a],[u,b],[u,28.5],[x,28.5]],color=colors.get(oak)
  for(const [h,normal]of [[38.9,1],[38.58,-1]]){
   for(const face of [[0,2,1],[0,3,2]]){
    if((face[1]===2?b:a)===28.5)continue
    for(const j of normal===1?face:face.reverse()){
     const p=points[j];acc.p.push(p[0],h,-p[1]);acc.n.push(0,normal,0);acc.c.push(color.r,color.g,color.b)
    }
   }
  }
  block(m,(a+b)*.5,38.58,Math.hypot(u-x,b-a),.07,.31,edge,Math.atan2(b-a,u-x))
 }
 rail([[20,23.58],[60,23.58]],38.9)
 rail(row.map(([x,y])=>[x,y-.08]),38.9)
 for(let i=1;i<32;i++)block(20+i*1.25,26,38.9,.019,4.76,.01,edge)
 for(const p of [...entryPorts.filter(p=>p.lo===38.9),...archPorts198]){
  const {x,lo,hi,w,nx}=p,y=-p.z,h=hi-lo
  // Carry the landing through to the corridor behind the cut. The
  // terrace model already supplies both frames at level eight.
  const Y0=p.f?61.9:y-5.4,Y1=p.f?70.6:y+5.4,Ym=(Y0+Y1)/2,L=Y1-Y0
  block(x-nx*2.86,Ym,lo-.21,5.48,L,.21,oak)
  block(x-nx*.06,y,lo-.21,.12,w,.21,oak)
  block(x-nx*2.86,Ym,hi+.15,5.48,L,.1,cream)
  block(x-nx*5.6,Ym,lo,.1,L,h+.17,'#76695C')
  for(const Y of [Y0,Y1])block(x-nx*2.86,Y,lo,5.48,.08,h+.17,'#B6A78F')
  for(let i=0;i<6;i++)block(x-nx*5.52,Y0+L*(i+.5)/6,lo+.21,.08,L/6-.06,h-.38,'#AD9D88')
  for(const i of [1,2,3,4,5])block(x-nx*i,Ym,lo,.022,L,.01,edge)
  if(p.f===8)continue
  for(const s of [-1,1]){
   const Y=y+s*(w/2+.069)
   block(x-nx*.20,Y,lo,.4,.135,h,edge)
   block(x+nx*.055,Y,lo,.165,.137,h,metal)
   block(x+nx*.142,Y,lo,.02,.064,h,gold)
  }
  block(x-nx*.20,y,hi,.4,w+.28,.14,edge)
  block(x+nx*.083,y,hi,.197,w+.28,.205,metal)
  block(x+nx*.187,y,hi+.046,.018,w+.16,.038,gold)
  if(p.f===11){
   // Scribe the head return to the rolled portion of the intrados.
   block(x+nx*.215,y,hi,.19,w+.26,.18,metal)
   block(x+nx*.316,y,hi+.04,.015,w+.16,.043,gold)
  }
 }
 cube.dispose()
}

const courtArt=__ATRIUM_NOTES__
const cellRows=courtArt.windows.map(v=>{
 const [x,z]=v.outward_normal,q=Math.hypot(x,z)
 return {x:v.plan_x-OX,z:v.plan_z-OZ,nx:-x/q,nz:-z/q,lo:v.y_m_height,hi:v.y_m_height+v.h_m,w:v.w_m,b:v.brightness_0_1,kind:v.kind,cut:0}
})
// Two 60 cm sockets would interrupt a jamb. Move them along the flat
// wall before cutting, so the diffuser, opening and spill move together.
for(const p of cellRows)if(p.kind==='dust'){
 if(p.lo===40.2&&Math.abs(p.z+27.29)<.01)p.z=-29.24
 if(p.lo===31.8&&Math.abs(p.z+52.2)<.01)p.z=-51.94
}
// Remove a small rectangular patch under each opaque insert. This prevents
// sharp corners of the curved masonry from piercing the flat glass. Every
// cut returns to the backing. The entrances have no blocking back face.
const reveals=Acc()
// Vertex ranges [first,count] of the lit wall windows inside the shared colour batch.
const cellReturns26=[]
function courtSpans(a,b,cutT){
 const result=[]
 for(const c of [...entryPorts,...cellRows]){
  const u=p=>(p[0]-c.x)*c.nz+(p[1]+c.z)*c.nx
  const v=p=>(p[0]-c.x)*c.nx-(p[1]+c.z)*c.nz
  const u0=u(a),u1=u(b),r=.5*c.w+(c.door?0:.048)
  if(Math.min(u0,u1)>=r-1e-7||Math.max(u0,u1)<=-r+1e-7)continue
  const depth=c.door?2.55:1.1
  if(Math.min(Math.abs(v(a)),Math.abs(v(b)))>depth||Math.abs(u0-u1)<1e-7)continue
  cutT((-r-u0)/(u1-u0));cutT((r-u0)/(u1-u0))
  result.push({c,r,u})
 }
 return result.sort((a,b)=>a.c.lo-b.c.lo)
}
function returnStone(a,b,q){
 const {c,r,u}=q,ax=u(a),bx=u(b)
 const back=c.door?-.15:-.129
 const wall=(p,y)=>[p[0],y,-p[1]]
 const inset=(s,y)=>[c.x+c.nz*s+c.nx*back,y,c.z-c.nx*s+c.nz*back]
 const low=c.lo-(c.door?0:.048),high=c.hi+(c.door?0:.048),first26=reveals.p.length/3
 function reveal(a,b,c,d,n){
  if(new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).cross(new T.Vector3().fromArray(c).sub(new T.Vector3().fromArray(a))).dot(new T.Vector3().fromArray(n))<0)[b,d]=[d,b]
  const clr=new T.Color(q.c.door?'#A89984':'#3A2F25').convertSRGBToLinear()
  for(const p of [a,b,c,a,c,d]){reveals.p.push(...p);reveals.c.push(clr.r,clr.g,clr.b);reveals.n.push(...n)}
 }
 for(const y of c.door?[high]:[low,high])reveal(wall(a,y),wall(b,y),inset(bx,y),inset(ax,y),[0,y===high?-1:1,0])
 for(const [p,s] of [[a,ax],[b,bx]])if(Math.abs(Math.abs(s)-r)<1e-5){
  const f=-Math.sign(s)
  reveal(wall(p,low),wall(p,high),inset(s,high),inset(s,low),[f*c.nz,0,-f*c.nx])
 }
 if(!c.door)cellReturns26.push([first26,reveals.p.length/3-first26])
 c.cut+=Math.abs(ax-bx)
}
// Six metres per texture repeat. Half-bond 1.5 x .75 m boards and 10 mm joints.
function limestone(){
 const size=768
 const stone=cvT(size,size,(g,w,h)=>{
  const pixel=w/6,sx=1.5*pixel,sy=.75*pixel,gap=.01*pixel,rand=rng(13947)
  g.fillStyle='#C8BBA3';g.fillRect(0,0,w,h)
  for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
   const x=(i+(j%2)*.5)*sx,y=j*sy
   g.fillStyle='#D8CBB4';g.fillRect(x+gap*.5,y+gap*.5,sx-gap,sy-gap)
   g.fillStyle=rand()>.5?'rgba(115,98,78,.023)':'rgba(255,242,218,.038)'
   g.fillRect(x+gap,y+gap,sx-gap*2,sy-gap*2)
   g.fillStyle='rgba(255,253,234,.34)';g.fillRect(x+gap,y+gap,sx-gap*2,.55)
   g.fillStyle='rgba(128,116,96,.19)';g.fillRect(x+gap,y+sy-gap,sx-gap*2,.5)
  }
  fleck(g,w,h,compact?11000:29500,848,.04,1.14)
 },[4,HT/6])
 stone.anisotropy=compact?2:4
 const mat=new T.MeshStandardMaterial({map:stone,roughness:.84,metalness:0,fog:false})
 mat.onBeforeCompile=sh=>{
  const wash=mat.userData.wash195
  sh.uniforms.uCoveField={value:wash.tex}
  sh.uniforms.uSpread={value:wash.u}
  sh.uniforms.uEvening=dark
  sh.vertexShader='varying vec2 vStone;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvStone=uv;')
  sh.fragmentShader='varying vec2 vStone;uniform float uEvening,uSpread;uniform sampler2D uCoveField;\n'+sh.fragmentShader.replace('#include <output_fragment>',
   'float cove=texture2D(uCoveField,vec2(vStone.x*uSpread,vStone.y)).r;\n'+
   'outgoingLight*=mix(.84,1.,smoothstep(17.,49.,vStone.y*80.))*(1.-.65*uEvening);\n'+
   'outgoingLight+=diffuseColor.rgb*vec3(1.,.525,.224)*cove*(1.20*uEvening+.003);\n#include <output_fragment>')
 }
 return mat
}
// R19.5–17. One linear irradiance field for all torchiere recesses. The
// wall UVs span the real curve, so a spill never paints over air or a shop.
function courtWash195(){
 const seg=[],ring=D.inner
 let length=0
 for(let i=0;i<ring.length;i++){
  const p=ring[i],q=ring[(i+1)%ring.length],x=p[0],z=-p[1],dx=q[0]-x,dz=-q[1]-z
  const L=Math.hypot(dx,dz)
  if(L>.0001){seg.push({x,z,u:dx/L,v:dz/L,L,s:length});length+=L}
 }
 const W=1536,H=512,field=new Uint8Array(W*H)
 const dh=HT/H,ds=length/W
 for(const r of cellRows){
  let min=Infinity,c=0
  for(const a of seg){
   const x=r.x-a.x,z=r.z-a.z,s=Math.min(a.L,Math.max(0,x*a.u+z*a.v))
   const err=(x-s*a.u)**2+(z-s*a.v)**2
   if(err<min){min=err;c=a.s+s}
  }
  const hw=r.w*.5,hh=(r.hi-r.lo)*.5,h=r.lo+hh,rho=.69+.49*r.b
  const reach=4.8*rho,ix0=Math.floor((c-hw-reach)/ds),ix1=Math.ceil((c+hw+reach)/ds)
  for(let j=Math.max(0,Math.floor((h-hh-reach)/dh));j<Math.min(H,Math.ceil((h+hh+reach)/dh));j++){
   const y=(j+.5)*dh-h,ry=Math.max(0,Math.abs(y)-hh)*.82
   for(let i=ix0;i<=ix1;i++){
    const x=(i+.5)*ds-c,rx=Math.max(0,Math.abs(x)-hw)
    const radial=Math.hypot(rx,ry)/rho
    const lobes=.64*Math.exp(-2.9*radial)+.36*Math.exp(-.39*radial*radial)
    const rim=1-.3*Math.min(1,Math.abs(x)/(hw+.76))**2
    const e=r.b*lobes*rim*(1-.08*Math.tanh(y))
    const k=j*W+(i+W)%W;field[k]=Math.min(255,field[k]+Math.round(255*e))
   }
  }
 }
 const tex=new T.DataTexture(field,W,H,T.RedFormat,T.UnsignedByteType)
 tex.wrapS=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 return {tex,u:24/length}
}
// Four small wells cross the slanted masonry-to-bronze seam. Clip only
// the two skins touched by each reveal. Preserve the eave edge and roof.
function trimPockets195(root){
 let rows=cellRows.filter(r=>r.kind==='dust'&&!r.cut)
 for(const r of rows)r.slot=0
 for(const o of root.children){
  if(o.material!==MAT.inn&&o.material!==MAT.rim)continue
  const g=o.geometry, hit=g.attributes.position, keys=Object.keys(g.attributes),attrs=keys.map(k=>g.attributes[k]),N=hit.count
  if(g.index||!rows.length)continue
  let ids=[],pieces=[]
  for(let i=0;i<N;i+=3){
   const active=rows.filter(r=>{
    let x=0,t=0,above=true,below=true,left=true,right=true,front=true,back=true
    for(let j=i;j<i+3;j++){
     const dx=hit.getX(j)-r.x,dz=hit.getZ(j)-r.z,y=hit.getY(j)
     x=dx*r.nz-dz*r.nx;t=dx*r.nx+dz*r.nz
     below&&=y<r.lo-.048;above&&=y>r.hi+.048
     left&&=x<-r.w/2-.048;right&&=x>r.w/2+.048;front&&=t>.7;back&&=t<-.7
    }
    return !(above||below||left||right||front||back)
   })
   if(!active.length){ids.push(i);continue}
   const vertex=j=>attrs.flatMap(a=>Array.from(a.array.subarray(j*a.itemSize,(j+1)*a.itemSize)))
   let polys=[[vertex(i),vertex(i+1),vertex(i+2)]]
   for(const r of active){
    const v=p=>(p[0]-r.x)*r.nz-(p[2]-r.z)*r.nx,rs=r.w/2+.048
    const next=[]
    for(let poly of polys){
     for(const side of [p=>p[1]-r.lo+.048,p=>r.hi+.048-p[1],p=>v(p)+rs,p=>rs-v(p)]){
      const keep=[],cut=[]
      for(let j=0;j<poly.length;j++){
       const a=poly[j],b=poly[(j+1)%poly.length],A=side(a),B=side(b)
       ;(A<0?keep:cut).push(a)
       if((A<0)!==(B<0)){const m=a.map((x,k)=>x+(b[k]-x)*A/(A-B));keep.push(m);cut.push(m)}
      }
      if(keep.length>=3)next.push(keep)
      poly=cut
      if(poly.length<3)break
     }
     if(poly.length>=3)r.slot++
    }
    polys=next
   }
   for(const p of polys)for(let k=1;k+1<p.length;k++)pieces.push(p[0],p[k],p[k+1])
  }
  let j=0
  attrs.forEach((a,k)=>{
   let n=a.itemSize,buf=new Float32Array((ids.length*3+pieces.length)*n),ptr=0
   for(const i of ids){buf.set(a.array.subarray(i*n,(i+3)*n),ptr);ptr+=3*n}
   for(const v of pieces)for(let h=0;h<n;h++)buf[ptr++]=v[j+h]
   g.setAttribute(keys[k],new T.BufferAttribute(buf,n));j+=n
  })
  g.computeBoundingBox();g.computeBoundingSphere()
 }
}
function buildNotes(root){
 const trim=Acc(),light=Acc(),halo=Acc(),values=[],opacity=[],aspect=[]
 const cube=new T.BoxGeometry(1,1,1).toNonIndexed(),plane=new T.PlaneGeometry(1,1).toNonIndexed()
 trimPockets195(root)
 MAT.inn.userData.wash195=courtWash195()
 let recessed=0
 for(const row of cellRows){
  const {x,z,w,b,lo,hi,nx,nz}=row,h=hi-lo,a=Math.atan2(nx,nz)
  // Both masonry sockets and the sloping edge have a solid diffuser.
  const pocket=row.cut>0||row.slot>0
  if(pocket)recessed++
  const d=row.depth195=pocket?-.108:.025
  function piece(B,u,v,Z,W,H,D,c){
   const g=(B===halo?plane:cube).clone().scale(W,H,D).rotateY(a)
   g.translate(x+u*nz+Z*nx,(lo+hi)*.5+v,z-u*nx+Z*nz)
   addGeo(B,g,c?new T.Color(c).convertSRGBToLinear():null,B===halo||B===light)
   if(B===light)for(let j=0;j<36;j++){values.push(b);aspect.push(w/h)}
   if(B===halo)for(let j=0;j<6;j++)opacity.push(b)
   g.dispose()
  }
  // Bronze inner bevel and a narrow champagne lip, real angle-dependent
  // reveal. Folded strips replace 5 separate solid profiles per opening.
  const rim=row.slot?.025:pocket?-.008:.048
  const corner=(i,s,k)=>{
   let u=(i===0||i===3?-1:1)*(w*.5+s),v=(i<2?-1:1)*(h*.5+s)
   return [x+u*nz+k*nx,(lo+hi)*.5+v,z-u*nx+k*nz]
  }
  function strip(a0,d0,a1,d1,c){
   const tint=new T.Color(c).convertSRGBToLinear()
   for(let i=0;i<4;i++){
    const j=(i+1)%4,A=corner(i,a0,d0),B=corner(j,a0,d0),C=corner(j,a1,d1),D=corner(i,a1,d1)
    const normal=new T.Vector3().fromArray(B).sub(new T.Vector3().fromArray(A)).cross(new T.Vector3().fromArray(C).sub(new T.Vector3().fromArray(A))).normalize()
    for(const p of [A,B,C,A,C,D]){trim.p.push(...p);trim.n.push(...normal.toArray());trim.c.push(tint.r,tint.g,tint.b)}
   }
  }
  strip(.048,pocket?-.129:-.025,.046,rim,'#47372D')
  strip(.046,rim,.029,rim+.004,'#C2A779')
  strip(.029,rim+.004,.010,d+.015,'#997A52')
  strip(.010,d+.015,-.002,d+.0103,'#403326')
  piece(light,0,0,d,w,h,.02)
  piece(halo,0,0,.062,w+3.2,h+3.2,1)
 }
 cube.dispose();plane.dispose()
 gallery198(reveals)
 // These frames belong to the inner wall. A floor view that leaves the wall
 // out must be able to leave them out too, after the batches are joined.
 const returns26=toGeo(reveals),frames26=toGeo(trim)
 returns26.userData.court26=cellReturns26;frames26.userData.court26=[[0,trim.p.length/3]]
 mesh(returns26,MAT.vc,root)
 mesh(frames26,MAT.vc,root)
 const glass=new T.MeshStandardMaterial({
  color:new T.Color('#B7AB91').convertSRGBToLinear(),roughness:.45,metalness:.055,
  emissive:new T.Color(0xffffff),emissiveIntensity:.006,transparent:false,fog:false
 })
 glass.onBeforeCompile=sh=>{
  sh.uniforms.uEvening=dark
  sh.vertexShader='attribute float notePower,noteAspect;varying vec4 vOpal;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOpal=vec4(uv*2.-1.,notePower,noteAspect);')
  sh.fragmentShader='varying vec4 vOpal;uniform float uEvening;\n'+sh.fragmentShader.replace('#include <output_fragment>',[
   'vec2 p=vOpal.xy; vec2 a=abs(p); float b=vOpal.z;',
   'float lip=min((1.-a.x)*vOpal.w,1.-a.y);',
   'float center=exp(-1.52*p.x*p.x-2.84*p.y*p.y);',
   'float vignette=smoothstep(.0,.26,lip);',
   'float pearl=.04*(1.-a.y)*(1.-a.x);',
   'float led=.235+.94*center+.27*vignette;',
   'vec3 edge=vec3(1.,.44,.105); vec3 core=vec3(1.,.846,.60);',
   'vec3 white=mix(edge,core,.09+.68*center+.12*b);',
   'float occlusion=(.55+.45*vignette+pearl)*(1.-.46*smoothstep(.34,1.,p.y));',
   'outgoingLight=max(vec3(0.),outgoingLight-totalEmissiveRadiance)*occlusion*(1.-.8*uEvening)+totalEmissiveRadiance*b*led*white;',
   '#include <output_fragment>'
  ].join('\n'))
 }
 const faces=toGeo(light)
 faces.setAttribute('notePower',new T.Float32BufferAttribute(values,1))
 faces.setAttribute('noteAspect',new T.Float32BufferAttribute(aspect,1))
 const front=mesh(faces,glass,root);front.name='Courtyard.lights'
 const glow=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  uniforms:{uEvening:dark},
  vertexShader:'attribute float gain;varying float k;varying vec2 coord;void main(){coord=uv*2.-1.;k=gain;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float uEvening;varying float k;varying vec2 coord;void main(){float d=dot(coord,coord);float f=max(exp(-4.2*d)-.016,0.);gl_FragColor=vec4(1.,.538,.184,k*f*.215*uEvening);}'
 })
 const gs=toGeo(halo)
 gs.setAttribute('gain',new T.Float32BufferAttribute(opacity,1))
 const veil=mesh(gs,glow,root);veil.name='Courtyard.halo';veil.visible=false
 // A diffuser uses the shadow of its own lip, not the supersampled roof map.
 function night(n){front.receiveShadow=false;glass.emissiveIntensity=n>.9?1.48:n>0?.645:.002;veil.visible=n>.9}
 if(typeof window!=='undefined')window.NOTE195={fixtures:cellRows.length,recessed,rim:cellRows.filter(r=>r.slot).length,backMm:129,frontMm:98,trimTriangles:trim.p.length/9}
 function audit(errors,wall,rim){
  const distribution={},ray=new T.Raycaster(),doorTests=[],blocked=[],rimMounts=[]
  let maxError=0,wrong=0
  for(const [i,r] of cellRows.entries()){
   distribution[r.kind]=(distribution[r.kind]||0)+1
   const verts=faces.attributes.position
   let seen=new T.Vector3(),W=0,H=0,depth=0
   for(let j=i*36;j<(i+1)*36;j++)seen.add(new T.Vector3().fromBufferAttribute(verts,j))
   seen.multiplyScalar(1/36)
   for(let j=i*36;j<(i+1)*36;j++){
    const x=verts.getX(j)-seen.x,y=verts.getY(j)-seen.y,z=verts.getZ(j)-seen.z
    W=Math.max(W,2*Math.abs(x*r.nz-z*r.nx));H=Math.max(H,2*Math.abs(y));depth=Math.max(depth,2*Math.abs(x*r.nx+z*r.nz))
    if(Math.abs(faces.attributes.notePower.getX(j)-r.b)>1e-6)wrong++
   }
   maxError=Math.max(maxError,Math.abs(r.w-W),Math.abs(r.hi-r.lo-H),Math.abs(.02-depth),
    seen.distanceTo(new T.Vector3(r.x+r.nx*r.depth195,(r.hi+r.lo)*.5,r.z+r.nz*r.depth195)))
   // Four small wells cross the rim seam. Its split polygons replace the
   // ordinary wall-only cuts. Check the entire lighting pattern independently.
   if(r.cut===0&&r.kind==='dust'){
    const p=D.inner.slice().sort((a,b)=>Math.hypot(a[0]-r.x,a[1]+r.z)-Math.hypot(b[0]-r.x,b[1]+r.z))[0]
    if(r.hi<p[2]-RIM||r.hi>p[2]-1)errors.push('테두리 창 높이 '+i)
    rimMounts.push(i)
   }else if(Math.abs(r.cut-r.w-.096)>1e-4)errors.push('점유리 개구 '+i)
   if(Math.abs(r.x-40)<10&&r.z>-14&&r.lo<=30.5)errors.push('스크린 앞 창 '+i)
   for(const u of [-.48,0,.48]){
    ray.set(new T.Vector3(OX+seen.x+r.nx*2+r.nz*r.w*u,seen.y,OZ+seen.z+r.nz*2-r.nx*r.w*u),new T.Vector3(-r.nx,0,-r.nz))
    ray.far=2.17
    const hit=ray.intersectObjects([front,wall,rim],false)[0]
    if(hit?.object!==front)blocked.push([i,u])
   }
  }
  for(const p of [...entryPorts,...archPorts198]){
   const H=+(p.hi-p.lo).toFixed(2)
   const archOpen=p.lo===D.arch.prof[0][1]&&p.nz===1
   let valid=0
   for(const u of [-.497,0,.497,.51])for(const h of [.04,H-.03,H+.06]){
    ray.set(new T.Vector3(OX+p.x+4*p.nx+p.nz*u*p.w,p.lo+h,OZ+p.z+4*p.nz-p.nx*u*p.w),new T.Vector3(-p.nx,0,-p.nz))
    ray.far=5
    const blocked=ray.intersectObject(p.f?wallMeshes[3]:wall,false).length>0
    if(blocked===(!archOpen&&(h>H||Math.abs(u)>.5)))valid++
   }
   if(valid!==12||!p.f&&Math.abs(p.cut-(archOpen?0:p.w))>1e-4)errors.push('중정 개구부 '+(p.door||p.f+'F-'+p.x)+' '+valid+'/12')
   doorTests.push({x:p.x,y:-p.z,archOpen,base:p.lo,width:p.w,height:H,valid,archEnd:p.f||null})
  }
  const expected={note1:26,note2:6,note3:2,harm:4,dust:22,fermata:1,'fermata-dot':1}
  if(vertsCount()!==62||Object.entries(expected).some(([k,n])=>distribution[k]!==n)||
     entryPorts.length!==20||archPorts198.length!==10||courtArt.meta.fire_rule_violations!==0||front.material.transparent||
     maxError>1e-5||wrong||blocked.length)errors.push('중정 점유리')
  function vertsCount(){return faces.attributes.position.count/36}
  return {windows:vertsCount(),distribution,maxError,wrong,blocked,rimMounts,doorTests,opaque:!glass.transparent,removal,
   fireRuleViolations:courtArt.meta.fire_rule_violations,nightHalo:veil.visible,emission:glass.emissiveIntensity}
 }
 return {night,audit}
}
