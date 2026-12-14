(async()=>{
 const C=B5.C,h=1.8,out={},box=new THREE.Box3()
 const chain=o=>{let s=[];while(o&&o!==C.scene){s.push(o.name||o.type);o=o.parent}return s.reverse().join('/')}
 C.scene.traverse(o=>{
  if(!o.isMesh||!o.visible)return
  let p=o;while(p){if(!p.visible)return;p=p.parent}
  box.setFromObject(o)
  if(box.min.y<h+.01&&box.max.y>h){
   const k=chain(o)+(o.isInstancedMesh?'[inst '+o.count+']':'')+(o.isSkinnedMesh?'[skin]':'')
   const tri=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3
   out[k]=(out[k]||0)+tri
  }
 })
 return {groups:Object.keys(C.groups),n:Object.keys(out).length,list:Object.entries(out).sort((a,b)=>b[1]-a[1]).slice(0,80)}
})()
