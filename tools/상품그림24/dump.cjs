sb.window.sectionFloors12=[]
const out=[]
for(const F of ['2F','3F','4F','5F','6F','7F','8F','9F','10F']){
 run(path.join(base,`packs/floor-${F}.js`))
 const f=parseInt(F),data=sb.window.sectionFloors12[f-1],C={THREE:sb.THREE,scene:new sb.THREE.Scene()},info={}
 const kit=sb.window.createFashion19(C,{f,h:0,zones:data.zones,cores:data.cores,edges:data.edges,doors:data.doors,field:noop,stamp:noop,ring:noop,pip:noop,at:noop,bounds:noop,fits:()=>true,info,retail20:true})
 kit.install20(data.retail20)
 for(const a of C.goodsAudit20){
  if(a.id.endsWith('-BK')||/휴게실|라운지/.test(a.name))continue
  const forms=Object.entries(a.forms).filter(([k,n])=>n>=5&&!/^(mannequin|silhouette)/.test(k)).map(([k])=>k)
  const k=kindOf(a.name)
  out.push({F,id:a.id,name:a.name,kind:k,g:group(k),forms,counts:a.forms})
 }
}
fs.writeFileSync('shops.json',JSON.stringify(out,null,0))
console.log(out.length)
