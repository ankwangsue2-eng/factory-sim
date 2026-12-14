// R13 gate and elevators. Run node checks/gate13.cjs from a13.
// Geometry, placement and animation tests with real Three r147 and pack11.
// Images, DOM and Canvas output are stubbed; see the comparison photos for textures.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('path')
const wp=__dirname,root=fs.existsSync(path.join(wp,'../cinema/kit.js'))?path.resolve(wp,'..'):path.resolve('lab/gpt/a13')
const T=require(path.join(root,'B5/src/three.js'))
const read=k=>fs.readFileSync(path.join(root,'cinema/'+k+'.js'),'utf8')
const s=read('service'),f=read('foyer')
const bytes=fs.readFileSync(path.join(root,'cinema/art/logo_1.jpg'))
const ceiling={fillText(){},measureText:v=>({width:String(v).length*12}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(4*w*h)})}
const ctx=new Proxy(ceiling,{get:(a,k)=>a[k]||function(){return ctx}})
const document={createElement:t=>({width:32,height:32,getContext:()=>ctx})}
class Image{constructor(){this.width=2048;this.height=864}set src(v){if(this.onload)setTimeout(()=>this.onload(),0)}decode(){return Promise.resolve()}}
const wc=read('wc13')
let wcok=true
try{new Function(wc)}catch(e){wcok=false}
const api=new Function('T','document','Image','window','cinemaAssets',[
  'const V=T.Vector3;',read('plan'),read('kit'),read('finish12'),read('batch'),f,s,wc,
  'return {GATE13,kit11,buildEntry,buildService,pack11,terraceService12,glazedLifts13}'
].join('\n'))(T,document,Image,{},{"logo_1.jpg":'data:image/jpeg;base64,'+bytes.toString('base64')})
const {kit11,GATE13,buildEntry,buildService,pack11,terraceService12,glazedLifts13}=api
const result={three:T.REVISION,realWC:wcok,checks:[],cuts:{}}
const check=(truth,name)=>{assert(truth,name);result.checks.push(name)}
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const approx=(a,b)=>Math.abs(a-b)<1e-5
const round=n=>Math.round(1e4*n)/1e4
const active=['EV-G1','EV-G2']
const triangles=c=>{let n=0;c.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3});return n}
async function test(){
for(let k of ['gate','1F','exterior','roof4','roof6']){
  const C=kit11(k.startsWith('roof')?'roof':k)
  const gate=k==='gate',entry=k==='1F',h=gate?-5:0
  let audit
  if(entry||k==='exterior')buildEntry(C,!entry)
  if(k.startsWith('roof'))terraceService12(C,{floor:Number(k.at(-1))})
  if(k!=='exterior')audit=buildService(C)
  const info=result.cuts[k]={tris:triangles(C.scene),stats:C.stats}
  if(audit){
    info.lifts=audit.elevators.map(o=>({id:o.id,available:o.landings,stops:o.stops.map(x=>x[0]),world:o.world?.map(round)}))
    check(audit.elevators.filter(o=>o.id.startsWith('EV-C')).every(o=>equal(o.stops.map(v=>v[0]),[0,10.75,17])),k+' EV-C1,C2 no B1 stop')
  }
  if(gate||entry){
    const sb=info.lifts.filter(q=>active.includes(q.id));
    check(sb.length===2&&sb.every(q=>equal(q.available,[h])&&equal(q.stops,[-5,0])),k+' two glass landings only')
    check(equal(sb.map(q=>q.world),[[295,14.2,296.9,16.4],[303.1,14.2,305,16.4]]),k+' final world coordinates incl. 0.3 m north shift')
    check(approx(sb[1].world[0]-sb[0].world[2],6.2),k+' central clear 6.20 m')
    check(19.2-sb[0].world[3]>=2.4,k+' B1 dessert frontage clear >=2.4 m')
    check(equal(audit.escalators.map(q=>[q.y,q.rise,q.heading,q.span]),[[8.25,5,'down',1.3],[9.55,5,'up',1.3]]),k+' escalator pair aligned')
    if(gate){
      check(!C.stats.gateSofas&&!C.stats.gateTimetables&&C.stats.gateLogo===1&&C.groups.gate.children.filter(q=>q.name==='CINEMA · B1').length===1,'CINEMA single use')
      check(!audit.staff13&&!C.doors.some(o=>o.id==='B1-Staff'||o.id==='B1-Stock'),'no B1 staff suites')
      check(audit.fire.filter(o=>o.type==='ABC').length===3&&audit.fire.filter(o=>o.type==='cabinet').length===1,'3 ABC + 1 hydrant moved')
      check(!audit.elevators.filter(o=>o.id.startsWith('EV-C')).some(o=>o.landings.length),'removed old landings')
      C.serviceNight(true);C.serviceNight(false)
    }else{
      const area=([a,b,c,d])=>(c-a)*(d-b)
      info.staff=audit.staff13
      check(approx(area(info.staff.office),16.5)&&approx(area(info.staff.stock),10.5),'1F preserves 16.5 + 10.5 m2')
      check(info.staff.office[1]>57.5&&info.staff.office[0]>50.5,'1F service returns clear of WC and core')
      check(C.doors.filter(o=>o.id==='1F-Staff'||o.id==='1F-Stock').length===2,'1F staff and stock doors')
    }
    let renderable=C.groups[gate?'gate':'entry']
    const p=renderable.children.filter(o=>o.userData.articulated&&Math.abs(o.position.x-36.86)<.15&&Math.abs(o.position.z+2.7)<.03)
    check(p.length>0,k+' physical lift door center')
    const first=p[0],start=first.position.z
    check(audit.callLift('EV-G1',h)===true&&audit.callLift('EV-G1',17)===false,k+' call bound to modeled landing')
    for(let j=0;j<30;j++)for(let a of C.hooks)a(1/30,j/30)
    check(Math.abs(first.position.z-start)>.42,k+' curved door retracts into sidelights')
    for(let j=30;j<170;j++)for(let a of C.hooks)a(1/30,j/30)
    check(approx(first.position.z,start),k+' curved door closes')
  }
  let ok=true;
  C.scene.traverse(o=>{if(!o.isMesh)return;if(![...o.position,...o.scale,...o.geometry.attributes.position.array].every(Number.isFinite))ok=false})
  check(ok,k+' geometry finite')
  await Promise.all(C.pending)
  await pack11(C,Object.keys(C.groups),k==='exterior')
  info.packed=triangles(C.scene)
  C.free?.()
}
// Connected-shaft test. Build both cuts in one root, with a single moving cabin.
const C=kit11('all'),audit=buildService(C)
const initial=C.groups.entry.children.find(o=>o.userData.articulated&&approx(o.scale.x,1.42)&&approx(o.scale.z,1.62))
check(!!initial,'connected landed car found')
const original=initial.position.y
check(C.stats.glassLiftLandings===4&&C.stats.glassLifts===2,'one cabin per connected shaft')
const lift=C.liftCars12['EV-G1']
check(audit.callLift('EV-G1',-5),'1F to B1 dispatch')
const step=n=>{for(let j=0;j<n;j++)for(let a of C.hooks)a(1/30)}
step(75);check(approx(lift.h,-2.5)&&lift.open===0,'1.0 m/s car travels with doors closed')
step(107);check(approx(initial.position.y,original-5)&&approx(lift.open,1),'physical car reaches B1 and opens')
check(audit.callLift('EV-G1',0),'B1 to 1F dispatch')
step(18);check(lift.h===-5&&lift.open>0,'waits until landing leaves close')
step(195);check(approx(initial.position.y,original)&&approx(lift.open,1),'physical car returns to 1F and opens')
console.log(result.checks.join('\n'));fs.writeFileSync(path.join(wp,'gate13.json'),JSON.stringify(result,null,2))
}
test().catch(e=>{console.error(e);process.exitCode=1})
