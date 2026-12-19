// node checks/bridge1971.cjs [future-fixtures.json]
// Optional extra list: [{f:9,id:"chair",x:19,y:26,w:.6,d:.6,a:0}]. Metres, +y north, radians.
// The 19.8 deck, garden, cafe and kiosks are rebuilt locally for every check.
const path=require('path'),fs=require('fs'),zlib=require('zlib'),assert=require('assert')
const base=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(base,f),'utf8').replace(/\r/g,'')
const T=require(path.join(base,'B5/src/three.js')),face11={E:Math.PI/2,W:-Math.PI/2,N:Math.PI,S:0},innerHeight=900
const linear11=k=>new T.Color(k).convertSRGBToLinear(),noop=()=>{}
global.window={location:{search:''}}
const ctx=new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get:(obj,k)=>obj[k]||noop})
global.document={fonts:{load:async()=>[]},createElement:k=>({getContext:()=>ctx})}
const PLAN=eval(rd('cinema/plan.js')+'\n;PLAN'),G=window.ANS_Bridge1971
const source=rd('cinema/section12.js'),slots=JSON.parse(source.match(/const slots=(\{".+?\})\[f\],T=C.THREE/)[1])
const size=JSON.parse(source.match(/shade=\[\],sizes=(\[\[.+?\]\])/)[1].replace(/([,\[])\./g,'$10.'))
const regenerate=process.argv[2]==='--snapshot',filename=path.join(__dirname,'snapshot1971.json.gz')
const snapshot=JSON.parse(zlib.gunzipSync(fs.readFileSync(filename)))
const pack=rd('packs/commons.js')
if(!regenerate)for(const sub of ['cinema/plan.js','cinema/cafe12.js','cinema/yard12.js','cinema/section12.js']){
 const a=rd(sub).split('const sectionFloors12=')[0].trim()
 const lines=a.split('\n').filter(x=>/ANS_Bridge1971|const Z=\[\[2,|routeFurniture|display198|const slots=\{|const bistro=|const benches=|ROOF4\.trees|trees:\[23\.25/.test(x))
 assert(lines.length>0,sub+' lacks source markers')
 for(const line of lines)assert(pack.includes(line.trim()),sub+' differs from commons.js: '+line.slice(0,96))
}
// This prefix contains only the fixed shop inventory and 331 fixed 2F cinema seats.
// All movable ring displays and all fixtures on the changed terraces follow the prefix.
const fixed={"2":483,"4":172,"5":171,"6":107,"7":103,"8":151,"9":132,"10":129,"11":36}, list={}, ends=[], names={}, errors=[]
let slotsN=0,neg=0,trials=0,n=0
const round=v=>+v.toFixed(7)
function add(f,x,y,a,w,d,name){
 assert([x,y,a,w,d].every(Number.isFinite)&&w>0&&d>0,'invalid fixture: '+name)
 list[f].push([round(x),round(y),round(a),round(w),round(d),name])
}
for(const [f,n0] of Object.entries(fixed)){
 list[f]=snapshot[f].slice(0,n0)
 assert.strictEqual(list[f].length,n0)
 assert(!list[f].some(o=>/^\S+ \d+F-[PBR]/.test(o[5])),'stale ring fixture '+f)
}
assert.strictEqual(list[2].filter(o=>o[5]==='고정 객석').length,331)
for(let f=1;f<=17;f++){
 for(const o of G.ends(f)){
  ends.push({f,...o})
  for(const [dx,dy,a] of [[0,0,0],[-1.09,0,0],[1.09,0,.4],[0,-o.w/2-.05,.91],[0,o.w/2+.05,1.03]]){
   assert(!G.canPlace(f,o.x+dx,o.y+dy,.31,.31,a),o.key+' allowed test obstruction')
   neg++
  }
  for(const s of [-1,1]){assert(G.canPlace(f,o.x+1.11*s,o.y,.2,.2,0),o.key+' rejected control');trials++}
 }
 for(const k of slots[f]||[]){
  const [w,d]=size[k.t]
  if(!G.canPlace(f,k.x,k.y,w,d,k.a))errors.push('slot '+k.id+' at '+[k.x,k.y])
  if(list[f])add(f,k.x,k.y,k.a,w,d,(k.t?'기획전 ':'벤치 ')+k.id)
  slotsN++
 }
}
assert.strictEqual(ends.length,38)
assert.strictEqual(new Set(ends.map(e=>e.key)).size,38)
for(let f=4;f<=7;f++)for(const [x,y,w] of PLAN.ports){
 if(f!==4&&y!==54)continue
 for(const side of [-1,1]){
  const u=x<40?(side<0?19:23.5):(side<0?56.5:61)
  assert(G.ends(f).some(o=>o.x===u&&o.y===y&&o.w===w),'missing '+[f,u,y,w])
 }
}
// Instrument ordinary vertex emission. Nested chair, table and lamp calls
// own separate local bounds, so an open passage between them stays open.
let code=rd('cinema/cafe12.js'),tag,rows
const kinds={plant:'화분',chair:'의자',stool:'바 의자',table:'탁자',four:'4인석',booth:'반원 소파',couch:'소파',counter:'계산대',cupRack:'컵 선반',coffee:'커피 기계',set:'좌석 세트',stack:'책장',cabinet:'술장',niche:'장식 벽감',bar:'창가 바'}
for(const [fn,label]of Object.entries(kinds)){
 const token='function '+fn+'('
 assert(code.includes(token),'cafe12.js needs a new probe for '+fn)
 code=code.replace(token,'function '+fn+'(...args){const parent=tag;tag={label:'+JSON.stringify(label)+',box:[Infinity,Infinity,-Infinity,-Infinity,Infinity]};if(active)rows.push(tag);try{return measured_'+fn+'(...args)}finally{tag=parent}}\n  function measured_'+fn+'(')
}
const vertex='buf.p.push(ox+x*cs-y*sn,z+h,-oy-x*sn-y*cs)'
assert(code.includes(vertex))
code=code.replace(vertex,vertex+';if(tag&&active){const a=tag.box,u=ox+x*cs-y*sn,v=oy+x*sn+y*cs;a[0]=Math.min(a[0],u);a[1]=Math.min(a[1],v);a[2]=Math.max(a[2],u);a[3]=Math.max(a[3],v);a[4]=Math.min(a[4],z)}')
const cafe=eval(code+'\n;cafe12')
for(let floor=4;floor<=7;floor++){
 rows=[]
 const C=new Proxy({THREE:T,pending:[],scene:new T.Scene(),add(o){if(o.isMesh)C.scene.add(o);return o}},{get(obj,k){return obj[k]??function(){return new T.Object3D()}}})
 cafe(C,{floor,exterior:false})
 C.cafeLight(0,0,11)
 const m=C.cafeMetrics[floor]
 assert(m.indoor+m.outdoor===m.seats.length)
 names[floor]=[m.indoor,m.outdoor]
 for(const {label,box:[x,y,u,v,h]}of rows){
  if(h>2.25||u-x<.0001||v-y<.0001)continue
  add(floor,(x+u)/2,(y+v)/2,0,u-x,v-y,'카페 '+label)
 }
 for(const [x,y,w,d] of m.display198.tables){
  if(!list[floor].some(o=>/^카페 /.test(o[5])&&Math.hypot(o[0]-x,o[1]-y)<.04))add(floor,x,y,0,w,d,'카페 긴 탁자')
 }
}
for(const [k,v]of Object.entries(G.audit()))if(v.forbidden.length)errors.push(k+' '+JSON.stringify(v.forbidden))
const fireKit12=eval('"use strict";\n'+rd('cinema/service.js')+'\n;fireKit12')
const yard=eval(rd('cinema/yard12.js')+'\n;yard12')
const sky=eval(source.slice(source.indexOf('function terrace195A(C){'),source.indexOf('// R19.5 C · The slot is permanent'))+'\n;terrace195A')
const C={THREE:T,scene:new T.Group(),layer:noop,add:noop,yardScreen:noop,bar:noop,cyl:noop,glow:noop,box:noop,tally:noop,exit:noop,text:noop,portal195:noop,refresh:noop}
const Y=yard(C,{plan:PLAN}),D=sky(C).data
assert(D.walkTest&&D.wheelTest,'8F blocked path')
for(const {x,r,y,t,kind}of Y.navBlocks)if(/벤치|화단|화분/.test(kind))add(4,(x+r)/2,(y+t)/2,0,r-x,t-y,'정원 '+kind)
for(const {x,y,type}of Y.seats)if(type==='빈백'||type==='동반')add(4,x,y,0,type==='빈백'?.89:.44,type==='빈백'?.89:.455,'정원 '+type)
assert.strictEqual(Y.seats.filter(o=>o.type==='빈백').length,100)
for(const [k,w,d,label] of [['planters',.5,2.398,'화단'],['bistro',2.182,2.182,'야외 테이블'],['benches',4,.615,'벤치'],['islands',3,3,'라운지 섬'],['front',.72,.85,'앞좌석'],['rear',.45,.45,'스툴'],['buddy',.4,.4,'동반석'],['sides',.3,.4,'탁자'],['lanterns',.30,.30,'랜턴'],['boards',.60,.18,'안내판'],['olives',1,1,'올리브']]){
 for(const [x,y] of D[k])add(8,x,y,0,w,d,'하늘 마당 '+label)
}
add(8,D.water[0],60.2,0,.54,2.54,'하늘 마당 물·분리수거')
for(const [x,y,s] of D.joins)add(8,x+.75*s,y-.75,0,1.5,1.5,'하늘 마당 반송 화분')
// Largest projection gap of the two oriented rectangles (negative means overlap).
function separation(o,[x,y,a,w,d]){
 const u=x-o.x,v=y-o.y,c=Math.cos(a),s=Math.sin(a),a1=Math.abs(c),a2=Math.abs(s),b=o.w/2
 return Math.max(Math.abs(u)-1-w*a1/2-d*a2/2,Math.abs(v)-b-w*a2/2-d*a1/2,Math.abs(u*c+v*s)-w/2-a1-b*a2,Math.abs(v*c-u*s)-d/2-a2-b*a1)
}
const summary=[]
for(const o of ends){
 const q=list[o.f],sorted=q.map(r=>[separation(o,r),r]).sort((a,b)=>a[0]-b[0])
 const bad=sorted.filter(([g])=>g<-.00001)
 for(const [g,r] of bad)errors.push(o.key+' intrusion '+round(-g)+' m '+r.join(','))
 const [gap,r]=sorted[0];n+=q.length
 summary.push([o.key,o.x,o.y,o.w,q.length,bad.length,round(gap),r[5],r[0],r[1]])
}
for(const [f,q]of Object.entries(list))for(const [x,y,a,w,d,label]of q)if(!G.canPlace(+f,x,y,w,d,a))errors.push('blocked '+f+'F '+label+' at '+[x,y])
if(regenerate&&process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify({summary,names,errors},null,2))
assert.strictEqual(errors.length,0,errors.join('\n'))
if(regenerate)fs.writeFileSync(filename,zlib.gzipSync(JSON.stringify(list),{level:9}))
else assert.deepStrictEqual(list,snapshot,'source fixtures differ from snapshot1971.json.gz')
if(!regenerate&&process.argv[2]){
 const extra=JSON.parse(fs.readFileSync(path.resolve(process.argv[2]),'utf8').replace(/^\uFEFF/,''))
 for(const {f,x,y,w,d,a=0,id}of extra)assert(Number.isInteger(f)&&f>=1&&f<=17&&G.canPlace(f,x,y,w,d,a),'BLOCKED '+f+'F '+id+' at '+[x,y])
}
console.log(JSON.stringify({ends:ends.length,assertedIntrusions:neg,clearControls:trials,comparisons:n,liveSlots:slotsN,liveCafeLevels:4,liveYard:true,liveSky:D.walkTest,wheelTest:D.wheelTest,contacts:errors.length,minClearance:Math.min(...summary.map(r=>r[6]))},null,2))
