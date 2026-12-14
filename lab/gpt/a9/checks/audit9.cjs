// Run in a fresh Node process. No DOM, downloaded dependencies, or renderer required.
// Rebuild the game floor from the archived inputs and compare unrounded records.
// A separate pass checks the employee lot, which does not use the public-lot schema.
'use strict'
const fs=require('fs'),path=require('path'),crypto=require('crypto')
const T=require('../B5/src/three.js')
const read=name=>JSON.parse(fs.readFileSync(path.resolve(__dirname,'../B1/'+name),'utf8'))
const expectedW=read('B1_walls_doors.json'),expectedS=read('B1_signs_objects.json')
global.window=global
require('../B1/B1.js')
global.DEPT_PARK=require('../B1/dept_park.js')
global.DEPT_FOOD=require('../B1/dept_food.js')
require('../B1/dept_b1back.js')
require('../B1/dept_b1fire.js')
require('../B1/dept_b1store.js')
require('../B1/dept_b1staff.js')
require('../B1/dept_b1wc.js')
require('../B1/dept_light.js')
const build=require('../B1/dept_build.js').build
const floor=DEPT_FLOORS.B1,options={walls:false,cutWalls:true}
const source=JSON.stringify(floor)
const g=build(T,floor,options),nav=g.nav
const errors=[],groups={}
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
const ordered=q=>Array.isArray(q)?q.map(ordered):q&&typeof q==='object'?Object.fromEntries(Object.keys(q).sort().map(k=>[k,ordered(q[k])])):q
const key=q=>JSON.stringify(ordered(q))
function test(ok,what){if(!ok)errors.push(what)}
function compare(kind,expected,actual){
 const diffs=[]
 let same=0
 for(let i=0;i<Math.max(expected.length,actual.length);i++){
  if(i<expected.length&&i<actual.length&&key(expected[i])===key(actual[i]))same++
  else diffs.push({index:i,expected:expected[i],actual:actual[i]})
 }
 const group=groups[kind]={expected:expected.length,actual:actual.length,matched:same,changed:diffs.length,
   expectedSHA256:hash(key(expected)),actualSHA256:hash(key(actual))}
 if(diffs.length)group.first=diffs.slice(0,3)
 test(!diffs.length,kind)
}
const walls=nav.wseg.map(([cx,cz,dx,dz,length_m,thick_m,,,,,height_m])=>({cx,cz,dx,dz,length_m,thick_m,height_m}))
compare('walls',expectedW.walls,walls)
const reg=nav.REG.filter(x=>x.t==='room'),names=new Map(nav.REG.filter(x=>x.id).map(x=>[x.id,x.n]))
const roomName=id=>names.get(id)||id.split('.').pop()
const active=nav.doors.filter(v=>!v.skip),types={cold:'cold',staff:'직원 출입문(여닫이, 카드 리더)',fire:'방화문(철문 여닫이, 닫힌 모습, 비상구 표지)',ev:'엘리베이터 문(두 짝 옆으로 열림, 호출 버튼·층 표시)',wc:'화장실 입구(밀어 여는 문 / 장애인·다목적=미닫이)',open:'문 없는 트인 입구'}
const used=new Set()
const doors=nav.doorhw.map(({a,b,p,type})=>{
 const found=active.filter(q=>q.a===a&&q.b===b&&q.p[0]===p[0]&&q.p[1]===p[1])
 test(found.length===1&&!used.has(found[0]),'door identity '+a+' '+b)
 if(found.length!==1)return null
 const d=found[0]
 used.add(d)
 return {x:p[0],z:p[1],width_m:d.w,dir:d.dir,between:[roomName(a),roomName(b)],type,type_ko:types[type]}
})
test(used.size===active.length,'door coverage')
compare('doors',expectedW.doors,doors)
compare('labels',expectedS.labels,g.labels)
compare('hangs',expectedS.hangs,nav.hangs)
compare('wallAttach',expectedS.wallAttach,nav.watt)
compare('objs',Object.entries(expectedS.objs).sort(([a],[b])=>a<b?-1:a>b?1:0),Object.entries(nav.objs).sort(([a],[b])=>a<b?-1:a>b?1:0))
compare('protect',expectedS.protect,nav.protect)
compare('restroomEntries',expectedS.restroomEntries,nav.wcin)
const code=q=>({id:q.id,n:q.n,c:q.c})
compare('rooms',floor.rooms.map(code),reg.map(code))
const typesById={}
for(const q of reg)typesById[q.c]=(typesById[q.c]||0)+1
const lotRoom=reg.find(q=>q.n.startsWith('직원 주차장'))
const bays=DEPT_B1BACK.spStalls(floor).filter(s=>!s.dead)
const byKind={}
for(const q of bays){
 let t=q.t||'일반'
 byKind[t]=(byKind[t]||0)+1
 test(q.x0<q.x1&&q.z0<q.z1&&(t!=='경차'||q.x1-q.x0<2.5),'staff stall width')
}
test(lotRoom?.id==='B1-27'&&bays.length===91&&key(byKind)===key({'일반':74,'경차':9,'장애인':3,'전기차':5}),'employee lot')
test(bays.every((q,i)=>bays.slice(i+1).every(s=>Math.min(q.x1,s.x1)-Math.max(q.x0,s.x0)<=1e-6||Math.min(q.z1,s.z1)-Math.max(q.z0,s.z0)<=1e-6)),'employee stalls overlap')
const codeCounts={}
for(const q of nav.code)codeCounts[q]=(codeCounts[q]||0)+1
const parts=[]
g.group.traverse(o=>{
 if(o.isMesh){let p=o.geometry.getAttribute('position')
 const n=(o.geometry.index||p).count/3
 parts.push({name:o.name||'',triangles:n,positionSHA256:hash(Buffer.from(p.array.buffer,p.array.byteOffset,p.array.byteLength))})}
})
const tri=parts.reduce((k,v)=>k+v.triangles,0)
test(g.stat.tris===tri,'game mesh triangle total')
const report={
 passed:!errors.length,errors,groups,options,
 game:{level:floor.n,y:floor.y,h:floor.h,sourceSHA256:hash(source),rooms:reg.length,roomTypes:typesById,
    doorRecords:nav.doors.length,skipped:nav.doors.length-active.length,active:active.length,
    triangles:tri,meshes:parts,nav:{step:nav.cs,width:nav.W,height:nav.H,counts:codeCounts,sha256:hash(Buffer.from(nav.code))}},
 employeeLot:{id:lotRoom.id,live:bays.length,types:byKind,baysSHA256:hash(key(bays))},
 crossingsFromGame:nav.zebras.length
}
fs.writeFileSync(path.resolve(__dirname,'audit9.json'),JSON.stringify(report,null,2)+'\n')
console.log('B1 game',Object.entries(groups).map(([k,v])=>k+' '+v.matched+'/'+v.expected).join(', '),'errors',errors.length)
if(errors.length){console.error(errors.slice(0,10));process.exitCode=1}
