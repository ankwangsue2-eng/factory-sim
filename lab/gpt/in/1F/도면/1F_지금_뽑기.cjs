// 1층의 지금 자리를 게임 코드(a26, 읽기만)에서 바로 뽑음: node 1F_지금_뽑기.cjs 1 — 뼈대는 a26/tools/audit_doors19.cjs, 1층 만드는 순서는 commons.js createCinema와 같게 고침
'use strict'
// Geometry and camera test. Uses real r147, mocked 2D labels, no browser or external requests.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const root="/home/claude/factory-sim/lab/gpt/a26",read=f=>fs.readFileSync(path.join(root,f),'utf8')
const T=global.T=require(path.join(root,'B5/src/three.js'))
global.window=global;global.V=T.Vector3;global.innerWidth=720;global.innerHeight=900
require(path.join(root,'src/source/jyp_data.js'))
global.FACADE_JSON=JSON.parse(read('src/source/외부_facade.json'))
const fake=new Proxy({measureText:x=>({width:x.length*36}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(255)}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}})
global.document={querySelector:()=>null,fonts:{load:async()=>[]},head:{appendChild(){}},createElement:()=>({getContext:()=>fake})}
global.Image=class{width=900;height=800;decode(){return Promise.resolve()}set src(v){this.onload?.()}}
global.cinemaAssets={};global.reel12=JSON.parse(read('cinema/video/playlist.json'))
global.day=0;global.state={light:0};global.S=new T.Scene();global.SIM={THREE:T,scene:S}
global.cin11={street:{scene:new T.Scene()},deck:{scene:new T.Scene()}}
global.R={shadowMap:{}}
global.building={root:new T.Group(),wallMeshes:Array.from({length:5},()=>new T.Mesh(new T.BoxGeometry())),night(){}}
global.ambient=new T.Group();global.sun=new T.Group()
let time=100
global.performance={now:()=>time}
Function(read('src/source/floorview.js'))()
Function(read('src/stair1910.js')+';window.Stair1910=typeof Stair1910==="undefined"?window.Stair1910:Stair1910')()
global.lifts18=Function(read('src/lift18.js')+';return lifts18')()
// Load the corrected CAD records without invoking the full build.
global.D=new T.Scene()
for(const file of ['facade_fit','show18','retail18','safety18']){
 if(fs.existsSync(path.join(root,'src',file+'.js')))Function(read('src/'+file+'.js'))()
}
// 19.8 • These are the same final CAD records loaded by the viewer. Replaying
// the 18.x conversion on the already updated plans would adjust them twice.
Function(read('src/engine.js').split('const T=THREE')[0])()
global.sectionFloors12=global.floors18=[]
for(let n=1;n<=17;n++){
 Function(read('packs/floor-'+n+'F.js'))()
 assert.equal(typeof floors18[n-1]?.h,'number','floor pack '+n)
}
const parts='plan kit finish12 batch projection foyer passages person nav halls street wc13 decor13 service section12 yard12 cafe12 guests12 cutview12'.split(' ').map(k=>k==='section12'?read('cinema/section12.js').split('const sectionFloors12=')[0]+'const sectionFloors12=globalThis.floors18;':read('cinema/'+k+'.js'))
const [make,prep,section,pack,roof]=new Function(parts.join('\n')+'\nreturn [kit11,(C,f)=>{if(f===8)terrace195A(Object.assign(cin11.deck,{THREE:T}));if(f===1){C.ground199=true;buildEntry(C);cinema199(C);buildHalls(C);buildService(C);try{C.nav=buildNav(C);auditCine199(C)}catch(e){console.log(e.stack)}}else if(f<4){buildEntry(C);passages(C);buildHalls(C);buildStreet(C);buildService(C)}else if(f<=7){buildRoof(C,{floor:f});buildService(C)}section12(C,f+"F")},sectionWorld12,pack11,buildRoof]')()
check(make,prep,T).catch(e=>{console.error(e);process.exitCode=1})
async function check(make,prep,T){
global.sectionFloors12=global.floors18
// Recreate the floor builder with its real product functions. Substitute
// only the 2D atlas pixels, keeping each sheet's actual dimensions and UVs.
if(fs.existsSync(path.join(root,'retail/catalogue.json'))){
 const retail=JSON.parse(read('retail/catalogue.json'))
 Function(read('retail/art19.js').replace('__PLATES19__',JSON.stringify({...retail.groups,audit:Object.keys(retail.index)})))()
 const previous=global.Image
 global.Image=class{decode(){return Promise.resolve()}set src(name){Object.assign(this,{width:retail.index[name].width,height:retail.index[name].height})}}
 for(const [name,manifest] of Object.entries(retail.index))R19Art.receive(name,manifest,name)
 await R19Art.open('audit')
 global.Image=previous
 for(const file of ['prodkit','tables','vending19','cafe19','case19','fashion19','upper']){
  if(fs.existsSync(path.join(root,'retail',file+'.js')))Function(read('retail/'+file+'.js'))()
 }
}

const result=[],{sin,cos,abs,hypot}=Math
const round=v=>+v.toFixed(4)
for(let f=1;f<=17;f++){
 if(process.argv.length>2&&!process.argv.slice(2).includes(String(f)))continue
 const C=make(f>=4?'roof':'1F');C.floor12=f
 prep(C,f)
 const strip=(q,w)=>{if(q==='parts'||q==='leaves'||q==='o'||q==='mat'||q==='m'||q==='pose'||q==='occ')return undefined;if(typeof w==='function')return undefined;if(w&&(w.isObject3D||w.isMaterial||w.isBufferGeometry||w.isTexture))return undefined;return w}
 const J=o=>{const seen=[];try{return JSON.parse(JSON.stringify(o,function(q,w){w=strip(q,w);if(w&&typeof w==='object'){if(seen.includes(w)&&!Array.isArray(w))return undefined;seen.push(w)}return w})??'null')}catch(e){return 'ERR '+e.message}}
 const out={};for(const k of ['obstacles','doors','seats','wheelchairSeats','halls','hallMetrics','fireSchedule12','wheelchairRoutes1912','screenRoutes1910','navBlocks','retailHatches1911','retailSigns195','wc13','autoWC193','esc20','staff21','stats','cine199','service','fire12','passages199','heating','landings19','screens','edge25','lifts18'])out[k]=J(C[k])
 out.fashion=J({report:C.fashion19?.report});out.section=J(C.section12);out.data=sectionFloors12[0]
 try{out.shafts=J(lifts18.survey('1F'))}catch(e){out.shafts=e.message}
 out.bays=J((global.ANS_BAYS14||[]).map(b=>({wall:b.door.wall,id:b.id})))

 const keep='obstacles,doors,seats,wheelchairSeats,halls,fireSchedule12,navBlocks,retailSigns195,wc13,esc20,staff21,data,shafts,bays,section,cine199'.split(','),o={설명:'게임 a26 1층을 화면 없이(node) 그대로 만들어 뽑은 자리. 평면 x·y(m), 게임 X=260+x, Z=18-y. 만든 것 = 1F_지금_뽑기.cjs'}
 for(const k of keep)o[k]=out[k]
 fs.writeFileSync(path.join(__dirname,'1F_지금.json'),JSON.stringify(o,(k,v)=>typeof v==='number'?+v.toFixed(4):v));console.log('1F_지금.json',o.navBlocks.length,'진열',o.seats.length,'객석');return
}
}
