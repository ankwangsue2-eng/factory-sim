// Keep all master vertices. Stream only consecutive, potentially visible ranges
// into one index per immutable game mesh. A union of the main and shadow views
// preserves off-screen occluders. Index order matters for coplanar floor paint.
let staticSlices=null
function sliceParking(){
 if(LEVEL!=='B5')return
 const omit=boot.debug&&new URLSearchParams(location.search).has('fullmeshes')
 if(omit)return
 adjustCeramics()
 if(!staticSlices){
  staticSlices=[]
  for(const o of game.group.children){
   const g=o.geometry,p=g?.attributes.position
   if(!p||p.count<3000||p.count%3||o.matrixAutoUpdate||o.isInstancedMesh||
      o.userData.entries||g.index||g.groups.length||g.drawRange.start||isFinite(g.drawRange.count))continue
   const spans=[],step=24*3
   // The wall shader can raise any vertex into the ceiling. Keep the full
   // vertical interval (including ramps), measured XZ and a small margin.
   for(let i=0;i<p.count;i+=step){
    const end=Math.min(i+step,p.count),box=new T.Box3()
    let x0=Infinity,z0=x0,y0=-1,x1=-Infinity,z1=x1,y1=plan.h+.4
    for(let j=i;j<end;j++){
     const x=p.getX(j),z=p.getZ(j),y=p.getY(j)
     if(x<x0)x0=x;if(x>x1)x1=x
     if(z<z0)z0=z;if(z>z1)z1=z
     if(y<y0)y0=y;if(y>y1)y1=y
    }
    box.min.set(x0-.05,y0-.05,z0-.05)
    box.max.set(x1+.05,y1+.05,z1+.05)
    spans.push({i,end,box,shown:false})
   }
   const id=new T.BufferAttribute(p.count>65535?new Uint32Array(p.count):new Uint16Array(p.count),1)
   id.setUsage(T.DynamicDrawUsage);g.setIndex(id)
   staticSlices.push({o,g,p,spans,id})
  }
 }
 sun.target.updateWorldMatrix(true,false);sun.updateWorldMatrix(true,false)
 sun.shadow.updateMatrices(sun)
 const light=sun.shadow.getFrustum()
 let source=0,submitted=0
 for(const {o,g,p,spans,id} of staticSlices){
  if(!o.visible)continue
  source+=p.count/3
  let changed=false
  for(const s of spans){
   const next=frustum.intersectsBox(s.box)||!!(o.castShadow&&light.intersectsBox(s.box))
   if(next!==s.shown){s.shown=next;changed=true}
  }
  if(changed||!isFinite(g.drawRange.count)){
   let k=0
   for(const {i,end,shown} of spans)if(shown)for(let j=i;j<end;j++)id.array[k++]=j
   g.setDrawRange(0,k)
   if(k){id.updateRange.count=k;id.needsUpdate=true}
  }
  submitted+=g.drawRange.count/3
 }
 fleetStats.static={meshes:staticSlices.length,source,submitted,saved:source-submitted}
}
