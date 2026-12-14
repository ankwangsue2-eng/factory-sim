// Run with Node >=22. Checks use the generated game records and the walk grid, not screenshots.
'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const root=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'..')
const load=s=>require(path.join(root,s))
const tests={}
function check(key,ok){if(key in tests)throw Error(key);tests[key]=Boolean(ok)}
const hash=a=>crypto.createHash('sha256').update(JSON.stringify(a)).digest('hex')
global.window=global
const T=load('B5/src/three.js')
load('B1/B1.js')
for(let i=2;i<=5;i++)load('levels/B'+i+'.js')
global.DEPT_PARK=load('B1/dept_park.js')
global.DEPT_FOOD=load('B1/dept_food.js')
for(const f of ['b1back','b1fire','b1wc','b1staff','b1store','light','mat'])load('B1/dept_'+f+'.js')
const B1=DEPT_FLOORS.B1
const nav=load('B1/dept_build.js').build(T,B1,{walls:false}).nav
const se={vest:[343,38,350.2,42],stair:[343,42,350.2,45.8],shaft:[343,45.8,350.2,48]}
const cell=(x,z)=>Math.floor((z-nav.z0)/nav.cs)*nav.W+Math.floor((x-nav.x0)/nav.cs)
const near=(x,y)=>Math.abs(x-y)<1e-6
const floors={}
const norm=q=>q.map(a=>a.join(',')).sort().join('|')
for(let i=1;i<=5;i++){
 const id='B'+i,F=DEPT_FLOORS[id],parts=F.cores.find(c=>c.id==='SE').parts
 const P=floors[id]={}
 check(id+' three parts',parts.length===3)
 for(const [k,[a,b,c,d]] of Object.entries(se)){
  const geom=parts.find(q=>q.k===k).p
  check(id+' '+k+' exact polygon',geom.length===1&&geom[0].length===1&&norm(geom[0][0])===norm([[a,b],[c,b],[c,d],[a,d]]))
  P[k]=geom[0][0]
 }
 const vl=F.vl.find(v=>v.id==='SE.계단')
 check(id+' linked levels',vl.fl.join(' ')==='B5 B4 B3 B2 B1'&&vl.p[0]===346.6&&vl.p[1]===43.9)
 const w=i===1?{walls:nav.wseg.map(([cx,cz,dx,dz,length_m,thick_m,,,,,height_m])=>({cx,cz,dx,dz,length_m,thick_m,height_m})),doors:nav.doorhw.map(d=>({x:d.p[0],z:d.p[1],width_m:nav.doors.find(q=>q.a===d.a&&q.b===d.b&&q.p[0]===d.p[0]&&q.p[1]===d.p[1])?.w,type:d.type}))}:load((i===5?'B5/src/spec/':'levels/')+id+'_walls_doors.json')
 const fire=w.doors.filter(d=>d.type==='fire'&&near(d.width_m,1.8)&&d.x>=343&&d.x<=350.2&&d.z>=38&&d.z<=42)
 P.openings=fire.map(o=>[o.x,o.z])
 check(id+' active fire doors',fire.length===2&&fire.some(q=>near(q.x,344.1)&&near(q.z,42))&&fire.some(q=>near(q.x,i===1?346.6:343)&&near(q.z,i===1?38:40)))
 const segments=w.walls.filter(o=>o.cx>342.8&&o.cx<350.5&&o.cz>=37.9&&o.cz<=48)
 const sides=[[0,343,.1],[0,350.3,.2],[0,343.1,.2],[0,350.1,.2],[1,38,.1],[1,42.1,.2],[1,45.8,.2],[1,47.9,.2]]
 for(const [axis,u,t] of sides){
  const vertical=axis===0
  check(id+' wall '+(vertical?'x':'z')+u,segments.some(o=>near(vertical?o.cx:o.cz,u)&&near(vertical?o.dx:o.dz,0)&&near(o.thick_m,t)&&near(o.height_m,1.2)))
 }
 if(i===1){
  for(const [x,z] of P.openings){
   const clear=segments.every(o=>{
    const v=Math.abs(o.dx)<1e-6
    const a=v?o.thick_m/2:o.length_m/2,b=v?o.length_m/2:o.thick_m/2
    return Math.abs(o.cx-x)>=a+.895||Math.abs(o.cz-z)>=b+.15
   })
   check('B1 door cut '+x,clear)
  }
 }
}
const inside=(ring,x,z)=>{let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){
 const [a,b]=ring[i],[c,d]=ring[j]
 if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit
}return hit}
const area=ring=>Math.abs(ring.reduce((s,[a,b],i)=>{const [c,d]=ring[(i+1)%ring.length];return s+a*d-b*c},0))/2
const dining=B1.rooms.find(o=>o.id==='B1-26').p[0][0]
const parking=B1.rooms.find(o=>o.id==='B1-27').p[0][0]
const originalDining=[[362,24],[362,42],[326,42],[326,25.23],[327.64,24]]
const removedArea=+(area(originalDining)-area(dining)).toFixed(6)
check('B1 dining notch area',near(removedArea,28.8))
const notch=dining.slice(2,6)
check('B1 dining and vestibule share outline',norm(notch)===norm(floors.B1.vest))
const region=(x,z)=>nav.REG[nav.reg[cell(x,z)]]?.id
let vestSamples=0,clearOld=0
for(let x=343.125;x<350.2;x+=.25)for(let z=38.125;z<42;z+=.25)if(!inside(dining,x,z)&&region(x,z)==='SE.부속실')vestSamples++
for(let x=340.375;x<343;x+=.25)for(let z=42.125;z<48;z+=.25)if(inside(parking,x,z)&&region(x,z)==='B1-27')clearOld++
check('B1 notch navigation',vestSamples===29*16)
check('B1 old vestibule reclaimed',clearOld===11*24)
check('B1 old partitions removed',!nav.wseg.some(([x,z,dx,dz])=>x>=340.1&&x<342.9&&z>42.25&&z<48.2))
const bays=DEPT_B1BACK.spStalls(B1)
const live=bays.filter(q=>!q.dead)
const sorted=a=>a.map(o=>Object.fromEntries(Object.entries(o).sort(([a],[b])=>a<b?-1:a>b?1:0)))
const sha256=hash(sorted(live))
check('R9 employee spaces retained',live.length===91&&sha256==='3965244e1df12d0362c0b12484d186a97ddf5f7bb3caa86be698a77761bfa580')
const entrance=nav.doors.find(d=>!d.skip&&d.a==='B1-26'&&d.b==='B1-13')
const stair=nav.links.find(l=>l.k==='stair'&&l.core==='SE')
const doorCells=[[346.6,38],[344.1,42]].map(a=>cell(...a))
const route=[cell(...entrance.p),...doorCells,cell(...stair.p)]
const permitted=j=>[2,5,6].includes(nav.code[j])&&['B1-26','SE.부속실','SE.계단'].includes(nav.REG[nav.reg[j]]?.id)
function connect(a,b){
 const d=new Map([[a,0]]),todo=[a]
 for(let i=0;i<todo.length;i++){
  const j=todo[i]
  if(j===b)return d.get(j)*nav.cs
  for(const k of [j+1,j-1,j+nav.W,j-nav.W])if(!d.has(k)&&permitted(k)){d.set(k,d.get(j)+1);todo.push(k)}
 }
 return null
}
const legs=route.slice(1).map((b,i)=>connect(route[i],b))
check('B1 walk grid both doors enabled',doorCells.every(k=>nav.code[k]===6))
check('B1 entry through vestibule to stair link',legs.every(d=>d!==null))
const failed=Object.keys(tests).filter(k=>!tests[k])
const result={pass:!failed.length,failed,tests,units:'m',floors,removedArea,vestSamples,clearOld,employeeParking:{sha256,live:live.length},walk:{grid:nav.cs,entry:entrance.p,landing:stair.p,legs}}
const out=path.join(__dirname,'stairs.json')
fs.writeFileSync(out,JSON.stringify(result,null,2))
console.log('SE',Object.keys(tests).length,'tests',failed,'walk',legs,'bays',live.length,sha256)
if(failed.length)process.exitCode=1
