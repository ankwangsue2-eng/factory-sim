// From lab/gpt/a19: node checks/bridge1971.cjs [future-fixtures.json]
// Optional extra list: [{f:9,id:"chair",x:19,y:26,w:.6,d:.6,a:0}]. Plan metres, +Y north, radians.
// Runs locally. No game or dependencies are downloaded.
const path=require('path'),fs=require('fs'),zlib=require('zlib'),assert=require('assert')
const base=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(base,f),'utf8')
const T=require(path.join(base,'B5/src/three.js')),face11={E:1.571,W:-1.571,N:3.14,S:0},innerHeight=900
const linear11=k=>new T.Color(k).convertSRGBToLinear()
global.window={location:{search:''}}
const ctx=new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get:(obj,k)=>obj[k]||function(){}})
global.document={createElement:k=>({getContext:()=>ctx})}
const PLAN=eval(rd('cinema/plan.js')+'\n;PLAN'),G=window.ANS_Bridge1971
const source=rd('cinema/section12.js'),pack=rd('packs/commons.js'),slots=JSON.parse(source.match(/const slots=(\{".+?\})\[f\],T=C.THREE/)[1])
const size=JSON.parse(source.match(/shade=\[\],sizes=(\[\[.+?\]\])/)[1].replace(/([,\[])\./g,'$10.'))
for(const sub of ['cinema/plan.js','cinema/cafe12.js','cinema/section12.js']){
 const a=rd(sub).replaceAll('\r','').trim(), b=pack.replaceAll('\r','')
 for(const line of a.split('\n').filter(x=>x.includes('ANS_Bridge1971')||x.includes('routeFurniture')||x.includes('52.71,.44')||x.includes('const slots={')))assert(b.includes(line.trim()),sub+' differs from commons.js')
}
let n=0,neg=0,trials=0,endCount=0,slotsN=0
for(let f=1;f<=17;f++){
 const ends=G.ends(f)
 endCount+=ends.length
 for(const o of ends){
  for(const [dx,dy,a] of [[0,0,0],[-1.09,0,0],[1.09,0,.4],[0,-o.w/2-.05,.91],[0,o.w/2+.05,1.03]]){
   assert(!G.canPlace(f,o.x+dx,o.y+dy,.31,.31,a),o.key+' allowed test obstruction')
   neg++
  }
  for(let i of [-1,1]){assert(G.canPlace(f,o.x+1.11*i,o.y,.2,.2,0));trials++}
 }
 for(const k of slots[f]||[]){
  assert(G.canPlace(f,k.x,k.y,...size[k.t].slice(0,2),k.a),k.id);slotsN++
 }
}
assert.strictEqual(endCount,26)
const café=eval(rd('cinema/cafe12.js')+'\n;cafe12')
for(let floor=4;floor<=7;floor++){
 const C=new Proxy({THREE:T,scene:new T.Scene(),add(o){if(o.isMesh)C.scene.add(o);return o}},{get(obj,k){return obj[k]??function(){return new T.Object3D()}}})
 café(C,{floor,exterior:false})
 C.cafeLight(0,0,11)
}
for(const [k,v]of Object.entries(G.audit()))assert.strictEqual(v.forbidden.length,0,k+JSON.stringify(v.forbidden))
const list=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname,'snapshot1971.json.gz'))))
for(const [f,objects] of Object.entries(list))for(const [x,y,a,w,d,name]of objects){
 const num=parseInt(f)
 for(const z of G.ends(num)){n++}
 assert(G.canPlace(num,x,y,w,d,a),f+'F '+name+' '+x+','+y)
}
if(process.argv[2]){
 const extra=JSON.parse(fs.readFileSync(path.resolve(process.argv[2]),'utf8').replace(/^\uFEFF/,''))
 for(const {f,x,y,w,d,a=0,id}of extra){assert(Number.isInteger(f)&&f>=1&&f<=17&&G.canPlace(f,x,y,w,d,a),'BLOCKED '+f+'F '+id+' at '+[x,y])}
}
console.log(JSON.stringify({ends:endCount,assertedIntrusions:neg,clearControls:trials,comparisons:n,liveSlots:slotsN,liveCafeLevels:4},null,2))