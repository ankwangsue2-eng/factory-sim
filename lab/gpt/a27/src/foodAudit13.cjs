// R13 | Rebuild both B1 surveys only after testing the emitted mesh, not the drawing alone.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
module.exports=({nav:n,labels},T,verify)=>{
 const floor=global.DEPT_FLOORS.B1, f=global.DEPT_FOOD, room=id=>n.REG.find(q=>q.id===id)?.n||id
 const file=name=>path.join(__dirname,'../B1/B1_'+name+'.json'), read=name=>JSON.parse(fs.readFileSync(file(name)))
 const serial=o=>JSON.parse(JSON.stringify(o))
 const count=(items,id)=>items.reduce((bag,x)=>{const k=id(x);bag[k]=(bag[k]||0)+1;return bag},{})
 const walls=n.wseg.map(([cx,cz,dx,dz,length_m,thick_m,,,,,height_m])=>({cx,cz,dx,dz,length_m,thick_m,height_m}))
 const types={cold:'cold',staff:'직원 출입문(여닫이, 카드 리더)',wc:'수유실 입구',wc13:'화장실 입구(가림벽 안쪽)',fire:'방화문(철문 여닫이, 닫힌 모습, 비상구 표지)',open:'문 없는 트인 입구',ev:'엘리베이터 문(두 짝 옆으로 열림, 호출 버튼·층 표시)'}
 const entries=[]
 const doors=n.doors.filter(d=>!d.skip).map(d=>{
   const key=q=>q.a===d.a&&q.b===d.b,hw=n.doorhw.find(key)
   const src=floor.doors.find(key),type=src.wc13?'wc13':hw?.type
   assert(types[type],'unknown hardware '+d.a)
   const [x,z]=d.p
   if(src.wc13){
     assert.deepEqual(d.p,src.p)
     assert.equal(d.w,1.4)
     assert(!hw,'stale hardware '+d.a)
     entries.push({id:d.a,room:room(d.a),p:d.p,dir:d.dir,w:d.w,leaf:'open'})
   }
   return {x,z,width_m:d.w,dir:d.dir,between:[room(d.a),room(d.b)],type,type_ko:types[type]}
 })
 const survey=serial({floor:'B1',note:'R13 식품관. 화장실 안쪽 비품과 남녀 칸막이는 wc13, 영화관 에스컬레이터와 유리 EV는 cinema에서 추가. m 단위.',door_type_count:count(doors,d=>d.type),wall_type_count:count(walls,w=>w.thick_m+'m/h'+w.height_m),walls,doors})
 const signs=serial({floor:'B1',note:'R13 식품관 바탕. 화장실 내부와 입구 표지는 wc13에서 생성하며 18개 매장 그림은 placements.json에 기록.',counts:{labels:labels.length,labelKinds:count(labels,q=>q.kind),hangs:n.hangs.length,wallAttach:n.watt.length,objs:Object.keys(n.objs).length,protect:n.protect.length},logo:read('signs_objects').logo,labels,hangs:n.hangs,wallAttach:n.watt,objs:n.objs,protect:n.protect,restroomEntries:entries})
 assert.equal(entries.length,9)
 assert.deepEqual(Object.keys(n.wc),[])
 const e2=n.doors.find(d=>!d.skip&&d.a==='E2.화물 EV')
 assert.equal(e2.b,'corridor')
 assert.deepEqual(e2.p,[332.68,-41.6])
 assert.equal(e2.w,1.2)
 const label=labels.find(q=>q.t.startsWith('화물용')&&q.x>=332&&q.x<336&&q.z<-41.6&&q.z>-42)
 assert(label&&label.nz<-.999)
 const walls13=walls.filter(w=>w.thick_m===.1&&w.dx<-.96&&w.dz>.2&&w.cx>328&&w.cx<329&&w.cz<-39&&w.cz>-41)
 assert.equal(walls13.length,1)
 const wall=walls13[0]
 // Survey coordinates are on the corridor side of the 100 mm partition.
 for(const [x,z] of [[325.5,-39.11],[332,-40.67]]){
  const d=(z-wall.cz)*wall.dx-(x-wall.cx)*wall.dz
  assert(Math.abs(d-.05)<.002,'freight wall: '+d)
 }
 const gate=(q)=>q.c[0]>=283&&q.c[0]<=320&&q.c[1]>=4&&q.c[1]<=14.5
 const restored=f._foot().F.filter(gate)
 const tables=restored.filter(q=>q.n==='식탁')
 assert.equal(tables.length,4)
 assert.equal(restored.filter(q=>q.n==='의자').length,16)
 assert.equal(global.__hallSeats['B1-14'].seats,98)
 assert.equal(global.__hallSeats['B1-15'].seats,114)
 const report={source:'R13 • 좌표_B1_17F, 고칠것 1~5, 247, 254, 262',doors:doors.length,walls:walls.length,entries:entries.map(({id,p,w})=>({id,p,w})),foodHall:{tables:tables.map(t=>t.c),seats:16,totals:global.__hallSeats},freight:{door:e2.p,width:e2.w,wall:[[325.5,-39.11],[332,-40.67]],corridorOpening:[[325.5,-39.11],[325.2,-40.89]],turningBay:'X 332..333.6'},sampled:[]}
 function mesh(group){
   const regions=[]
   function clear(key,x,z,l,w,y0=.095,y1=1.95){
     const box=new T.Box3(new T.Vector3(x-l/2,y0,z-w/2),new T.Vector3(x+l/2,y1,z+w/2))
     regions.push({key,box})
   }
   for(const e of entries)clear(e.id,...e.p,Math.abs(e.dir[0])>.9?1.38:.38,Math.abs(e.dir[1])>.9?1.38:.38)
   // Nothing from the old bathrooms, including middle walls, remains in the new volumes.
   for(const [name,x,z,l,w] of [['A',272.1,-51.1,5.68,6.50],['B',327.9,-51.1,5.68,6.50],['west',266,-22.5,3.5,10.4],['east',341,18,8.5,11.48],['extra',328.75,-37.5,6.2,2.72]])clear('wc-'+name,x,z,l,w,.12,2.74)
   for(const [key,x,z,l,w]of [['west glass EV',295.8,15.3,2.2,2.2],['east glass EV',304.2,15.3,2.2,2.2],['night curtain',298.5,4.032,31,.15],['glass EV lobby',300,15.3,6.19,2.2],['cinema escalators',291.75,9.1,13.5,2.6],['escalator landing',300,9.1,3,2.6],['old cinema EVs',316.2,6.7,4.4,3],['rounded walk',300,17.61,10,2.4 ]])clear(key,x,z,l,w,.095,key.endsWith('glass EV')?4.95:1.95)
   for(let x=325.05;x<332.01;x+=.2)clear('E2 corridor '+x,x,-40.01-(x-325.5)*.24,.2,1.45)
   clear('E2 turning bay',332.21,-42.04,1.1,.37)
   const tri=new T.Triangle(),bound=new T.Box3()
   let checked=0
   const seats=new Set()
   for(const obj of group.children){
    const pos=obj.geometry.attributes.position
    for(let j=0;j<pos.count;j+=3){
     tri.a.fromBufferAttribute(pos,j);tri.b.fromBufferAttribute(pos,j+1);tri.c.fromBufferAttribute(pos,j+2)
     bound.setFromPoints([tri.a,tri.b,tri.c])
     assert(Number.isFinite(bound.min.x+bound.min.y+bound.min.z),'invalid B1 geometry')
     checked++
     if(bound.max.y<.09||bound.min.y>4.95)continue
     for(const {key,box} of regions){
       if(box.intersectsBox(bound)&&box.intersectsTriangle(tri))throw Error('old geometry in '+key+' '+JSON.stringify(bound))
     }
     if(bound.max.y>.65&&bound.max.y<.85&&bound.min.y===bound.max.y&&bound.max.x-bound.min.x>1.15){
      for(const t of tables)if(Math.abs((bound.min.x+bound.max.x)*.5-t.c[0])<.01&&Math.abs((bound.min.z+bound.max.z)*.5-t.c[1])<.01)seats.add(t.c[0])
     }
    }
   }
   assert.equal(seats.size,4,'tabletops in packed snapshot')
   Object.assign(report,{packedTriangles:checked,verifiedTables:seats.size,checkedVolumes:regions.length,obstructions:0,sampled:regions.map(r=>r.key).filter(k=>!k.startsWith('E2 corridor '))})
   for(const [key,data] of [['walls_doors',survey],['signs_objects',signs]]){
     if(verify)assert.deepEqual(read(key),data)
     else fs.writeFileSync(file(key),JSON.stringify(data)+'\n')
   }
 }
 return {survey,signs,mesh,report}
}

