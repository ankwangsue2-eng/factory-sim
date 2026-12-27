// 지하 1층 직원 차: 칸 밖으로 나가거나 겹치는 차 0, 낮 60~70 %, 밤 문 닫은 뒤 15 % 아래. node tools/staff_cars_check.cjs
const fs=require('fs'),path=require('path'),zlib=require('zlib'),P=path.join(__dirname,'../lab/gpt/a26/packs/')
global.window=global;global.location={search:'?people=1'};new Function(fs.readFileSync(P+'staffcars27.js','utf8'))()
const deck=JSON.parse(fs.readFileSync(P+'market.js','utf8').split('\n').find(x=>x.startsWith('const deck={"key":"B1"')).slice(11).trim().replace(/;$/,''))
const raw=zlib.gunzipSync(fs.readFileSync(P+'cars26/base.bin')),n=raw.readUInt32LE(0),head=JSON.parse(raw.subarray(4,4+n).toString())
head.cars.forEach(c=>{c.cat=[[0],[0],[0],[0]]})
const bays=deck.objs.filter(o=>o.kind==='carpark'),L=StaffCars27.plan(bays,head);let bad=0
const box=c=>{const [w,,d]=head.cars[c.type].size,s=Math.abs(Math.sin(c.yaw)),k=Math.abs(Math.cos(c.yaw)),X=(w*k+d*s)/2,Z=(d*k+w*s)/2;return [c.x-X,c.z-Z,c.x+X,c.z+Z]}
for(const [i,c] of L.entries()){const b=box(c),o=bays[+c.id.slice(5)],q=[260+o.box[0],18-o.box[3],260+o.box[2],18-o.box[1]]
 if(b[0]<q[0]+.02||b[2]>q[2]-.02||b[1]<q[1]-.05||b[3]>q[3]+.05){bad++;console.log('칸 밖',c.num,head.cars[c.type].key,b.map(v=>v.toFixed(2)).join(),q.map(v=>v.toFixed(2)).join())}
 for(const e of L.slice(0,i)){const a=box(e);if(a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]){bad++;console.log('겹침',c.num,e.num)}}}
const at=h=>Math.round(StaffCars27.share(h*60)*L.length)
console.log('칸',L.length,'· 대수',[7,9,10,14,18,20,21,22,23,25].map(h=>h+'시 '+at(h)).join(' · '),'· 잘못',bad)
if(at(14)/L.length<.6||at(14)/L.length>.7||at(23)/L.length>.15)bad++
process.exit(bad?1:0)
