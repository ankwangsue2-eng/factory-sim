// 지하 층을 화면 없이(브라우저 없이) 만들어 벽·문·칸·보행로·횡단보도를 뽑음. node 층뽑기.cjs B3 out.json [옮김.cjs 절대경로]  (VS=0.5 = 부속실 0.5 m 늘림)
const fs=require('fs'),A=__dirname+'/../../../a26/';global.window=global
const T=global.THREE=require(A+'B5/src/three.js');global.FLOORVIEW=undefined
const F=process.argv[2],L=fs.readFileSync(A+'packs/parking.js','utf8').split('\n')
const ev=(a,b)=>(0,eval)(L.slice(a-1,b).join('\n').replace(/\.slice\(0,1[0-9]\)/g,'.slice(0,999)').replace(/typeof module!=='undefined'&&module\.exports/g,'false').replace("if(typeof module!=='undefined'&&module.exports)module.exports=API;else ",''))
const stub=n=>new Proxy(function(){},{get:(t,k)=>k===Symbol.iterator?function*(){}:k===Symbol.toPrimitive?()=>0:k==='directory'?()=>[]:k==='length'?0:k==='forEach'||k==='map'?()=>[]:stub(n),apply:()=>stub(n)});for(const k of ['ANS_ART','DirectionBoards','B5Atlas'])global[k]=stub(k);
global['seIslands']=[];
global.DEPT_FLOORS={};(0,eval)(L[0].replace('const floorSource','globalThis.floorSource'));(0,eval)(fs.readFileSync(A+`packs/${F}.js`,'utf8'))
;(0,eval)(L.slice(3,92).join('\n').replace('const EXIT20','globalThis.EXIT20')+'\n'+(L[92].includes('}')?'}':''));
ev(971,2271);ev(2279,3313);ev(3323,3369);ev(3381,6338)
const plan=DEPT_FLOORS[F];if(process.argv[4])require(process.argv[4])(plan)
;(async()=>{const g=await DEPT_BUILD.build(T,plan,{walls:F!=='B2',cameraWalls:true,full:true,frame:()=>Promise.resolve()});const n=g.nav
const c=DEPT_BUILD.check?DEPT_BUILD.check(n):null
const o={F,rooms:plan.rooms.map(r=>({id:r.id,n:r.n,c:r.c,p:r.p})),planKeys:Object.keys(plan),bandQ:n.bandQ,xw:n.xw,stalls:n.stalls,doors:n.doors,noEntry:n.noEntry,plac:n.placements,code:null,x0:n.x0,z0:n.z0,cs:n.cs,W:n.W,H:n.H,C:DEPT_BUILD.C||n.C,park:{oneway:plan.park.oneway,cols:plan.park.cols,drop:plan.park.dropoff1910,ramps:(plan.park.rampList||[]).map(r=>({id:r.id,w:r.w,kind:r.kind,pts:r.pts}))},core:plan.core||plan.cores,check:c&&{ok:c.ok,bad:(c.items||[]).filter(q=>!q.ok)},navKeys:Object.keys(n),walls:n.walls,objs:n.objs,watt:n.watt,hangs:n.hangs,seats:n.lobbySeats,fire:plan.park.fire18,lamps:plan.lamps1910,panels:plan.panels1910,decor:plan.decor1911,esc:n.escRail,prot:n.protect}
o.code=Buffer.from(Uint8Array.from(n.code)).toString('base64');fs.writeFileSync(process.argv[3],JSON.stringify(o));console.log(F,'방',o.rooms.length,'띠',o.bandQ.length,'건널목',o.xw.length,'칸',o.stalls.length,'문',o.doors.length,'검사',JSON.stringify(o.check).slice(0,500))})()
