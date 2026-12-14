// Re-derive the sign centres from the game's own counters, department signs and room edges.
// node checks/brandBuild.js --write   updates B1/placements.json. Default is a read-only check.
const fs=require('fs'),path=require('path'),assert=require('assert/strict')
const dir=path.resolve(__dirname,'../B1')
const read=p=>fs.readFileSync(path.join(dir,p),'utf8')
const T=require('../B5/src/three.js')
global.window=global
require('../B1/B1.js')
for(const mod of ['park','food','b1back','b1staff','b1wc','b1store','b1fire','light'])
  global['DEPT_'+mod.toUpperCase()]=require('../B1/dept_'+mod+'.js')
const F=DEPT_FLOORS.B1
const game=require('../B1/dept_build.js').build(T,F,{walls:false,cutWalls:true})
const footprints=DEPT_FOOD._foot().F
const signs=JSON.parse(read('B1_signs_objects.json'))
const urls=JSON.parse(read('images.json')).map(u=>decodeURIComponent(u.split('/').pop()))
const table=read('매장_브랜드표.md').split(/\r?\n/).filter(line=>line.startsWith('| B1-')).map(line=>line.split('|').map(t=>t.trim().replaceAll('*','')))
const approved=read('그림목록.md').split(/\r?\n/).filter(line=>line.startsWith('| B1 |')).map(line=>line.split('|').map(s=>s.trim()))
const pairs=table.filter(r=>r[1]!=='B1-26')
assert.equal(table.length,19)
assert.equal(pairs.length,18)
assert.equal(urls.length,36)
assert.equal(approved.length,36)
const rows=[]
function move([x,z,nx,nz],side,forward){return [x+side*nz+forward*nx,z-side*nx+forward*nz,nx,nz]}
const rnd=v=>Math.round(v*1e7)/1e7
function face([x,z,nx,nz],y,w,h){return [x,y,z,nx,nz,w,h].map(rnd)}
function brand(name,at,h,y,basis,type='hang'){
 const row=pairs.find(r=>r[3]===name)
 assert(row,name)
 const room=row[1]
 const basename=name.replace(/[^a-zA-Z0-9É가-힣 ]/gu,'').replaceAll(' ','_')
 const idx=urls.indexOf(basename+'_로고.jpg')
 assert(idx>=0&&idx%2===0&&urls[idx+1]===basename+'_음식사진.jpg',name)
 for(const role of ['로고','음식사진'])
   assert.equal(approved.filter(r=>r[2]===name&&r[3]===role&&r[5]==='✅').length,1)
 const id=idx/2
 // Face centres in the floor-local frame. Empty strip in the middle is a 64 mm mullion.
 const [x,z,dx,dz]=at,mag=Math.hypot(dx,dz),p=[x,z,dx/mag,dz/mag]
 const logo=face(move(p,-(h*4/3+.064)*.5,0),y,h,h)
 const food=face(move(p,(h+.064)*.5,0),y,h*4/3,h)
 const meta={name,room,id,basis,type,logo,food}
 if(room==='B1-05'&&type==='menu')meta.kitchen=pairs.filter(r=>r[1]===room).indexOf(row)
 rows.push(meta)
}
function zone(room,name,right,h){
 const a=F.rooms.find(r=>r.id===room)
 const label=({ 'B1-03':'수산','B1-14':'푸드홀 좌석','B1-15':'푸드홀 좌석','B1-16':'신선식품' })[room]
 const l=signs.hangs.find(r=>r.n==='구역간판 '+label&&inRoom(a,r.x,r.z))
 assert(l)
 brand(name,move([l.x,l.z,l.nx,l.nz],right*(l.w/2+h*7/6+.21),.04),h,l.y,l.n)
}
function inRoom(r,x,z){
 function ring(q){let on=false;for(let i=0,j=q.length-1;i<q.length;j=i++){
  let [a,b]=q[i],[c,d]=q[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)on=!on
 }return on}
 return r.p.some(pg=>ring(pg[0])&&!pg.slice(1).some(ring))
}
function display(room,name,kind,ix,h,y,f){
 const obj=footprints.filter(o=>o.room===room&&o.n===kind)[ix]
 assert(obj,name)
 const [ux,uz]=obj.u,[x,z]=obj.c
 brand(name,move([x,z,-uz,ux],0,f===undefined?obj.hw+.03:f),h,y,kind+' #'+(ix+1))
}
zone('B1-03','물비늘 수산',1,.79)
zone('B1-14','노을 마당',1,.81)
zone('B1-15','해돋이 마당',1,.81)
zone('B1-16','푸른장 신선마켓',1,.79)
display('B1-17','새곳간 그로서리','checkout',4,.79,2.66,.03)
display('B1-07','CRÉMOLLE','case',1,.79,2.66)
// The crossing escalator conceals the rear cases from the public side. Use the
// actual west entry edge of B1-08 instead, clear of the escalator hole.
brand('밀결 베이커리',move(edge('B1-08',[303.54,19.24],.53),-.49,0),.79,2.66,'B1-08 광장 쪽 전면')
display('B1-09','CAVELIAN','wine',1,.79,2.65)
display('B1-12','오늘찬 델리','cooler',1,.75,2.62)
// B1-06 has no counter in the current floor. Hang the pair at the narrow guest-facing edge.
function edge(room,point,offset){
 const pg=F.rooms.find(r=>r.id===room).p[0][0]
 const i=pg.findIndex(p=>p[0]===point[0]&&p[1]===point[1])
 assert(i>=0)
 let [x,z]=pg[i],[x1,z1]=pg[(i+1)%pg.length],dx=x1-x,dz=z1-z,len=Math.hypot(dx,dz)
 return move([(x+x1)/2,(z+z1)/2,dz/len,-dx/len],0,-offset)
}
brand('보드레 과자점',[295.49,19.72,0,-1],.621,2.6,'B1-06 북쪽 전면')
// The hall occupies the curved western arc facing the seating plaza.
brand('한상마루 푸드홀',edge('B1-05',[277.84,6.61],.63),1.015,3.08,'B1-05 광장 쪽 접선')
// kitchenRoom excludes the EV-side dead corner. Six built counters, no seventh floor footprint.
// The two Korean brands occupy separate bays over the same Korean counter.
// Preserve cuisine labels. The western and Asian counters get their respective matching graphics.
const kitchens=footprints.filter(r=>r.room==='B1-05'&&r.n==='stall')
assert.equal(kitchens.length,6)
const menu=[['한식','무쇠솥 곰탕','면가락 칼국수'],['분식','도롱 분식'],['일식','유즈나미 라멘'],['중식','붉은등 반점'],['양식','BUN & BRICK'],['아시안','사테라 쌀국수']]
kitchens.forEach((q,i)=>{
 const [type,...list]=menu[i],label=signs.labels.find(r=>r.t===type)
 const [x,z]=q.c,[ux,uz]=q.u,nx=-uz,nz=ux
 assert(label&&Math.hypot(label.x-x-.63*nx,label.z-z-.63*nz)<.0001,type)
 list.forEach((name,j)=>brand(name,move([x,z,nx,nz],list.length===1?0:(j?1:-1)*.847,.692),list.length===1?.631:.604,2.60,type,'menu'))
})
rows.sort((a,b)=>a.id-b.id)
rows.forEach((r,i)=>assert.equal(r.id,i))
const file=path.join(dir,'placements.json')
if(process.argv.includes('--write'))fs.writeFileSync(file,JSON.stringify(rows,null,2)+'\n')
else assert.deepEqual(rows,JSON.parse(read('placements.json')))
if(require.main===module)console.log('Game food hall counters:',kitchens.length,'· brands:',rows.length,'· texture inserts:',rows.length*2)
module.exports={T,game,F,rows,inRoom,footprints,signs,table}
