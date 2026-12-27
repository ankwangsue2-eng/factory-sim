# Runs inside the A10 build after west.install. Only in-memory renderer code
# changes. The original floor plans, game source, surveys and audits are intact.
def apply_r11_parking():
    # B5-04 has an independent stone overlay. Carry through the same floor
    # illuminance as the base slab while preserving the existing contact shader.
    inject_west('float ao=texture2D(wField,(vec2(wFloor.x,-wFloor.y)+vec2(-242.5,71.))/vec2(132.3,162.9)).r;',
       '''vec3 lobby12=texture2D(wField,(vec2(wFloor.x,-wFloor.y)+vec2(-242.5,71.))/vec2(132.3,162.9)).rgb;
    float ao=lobby12.r;
    stone*=vec3(.89,.9,.91)+1.35*max(vec3(0.),lobby12-vec3(.1384,.1812,.1746));''')
    a='for(const pg of (P.islands||[])){'
    b='for(let j=Math.max(0,cj(b_[1]))'
    assert build.count(a)==1
    u=build.index(a)+len(a)
    v=build.index(b,u)
    body=build[u:v]
    assert 'paintPoly(pg,.0105,' in body and 'const b_=bb(pg);' in body
    body=body.replace('const b_=bb(pg);','')
    inject_west(a+build[u:v],read('se11.js')+'\n'+a+'const b_=bb(pg);if(!paintSE(pg,b_)){\n'+body+'}\n')
    inject_west('rampSignsHere();', 'rampSignsHere();\n DirectionBoards.place({A,plate,face,V3,LABELS,RSIGN,watt,mark});')
    inject_west('B2:[566,102,31,600,43,147,117,99,41,41]', 'B2:[566,102,31,610,43,147,122,100,41,41]')
    inject_west('B4:[490,68, 9,883,35,309,83,47,17,13]', 'B4:[490,68, 9,909,35,309,96,48,17,13]')
    inject_west('stops:80,wall:600,sign:43', 'stops:80,wall:610,sign:43')
    inject_west('stops:112,wall:883,sign:35', 'stops:112,wall:909,sign:35')
    inject_west("check('표지 수량',counts,PRINT.counts)", """const directionCount=LEVEL==='B2'?5:LEVEL==='B4'?13:0
  if(directionCount)counts.exitDir=attachTypes['출구방향표지']||0
  check('표지 수량',counts,PRINT.counts)""")
    inject_west("protect:valet?5:6})","protect:(valet?5:6)+directionCount,...(directionCount?{exitDir:directionCount}:{})})")
    inject_west("'층숫자벽':2}:", "'층숫자벽':2,'출구방향표지':5}:")
    inject_west("'층숫자벽':1})", "'층숫자벽':1,...(directionCount?{'출구방향표지':directionCount}:{})})")
    inject_west("case '출구벽표지':plate", """case '출구방향표지':{
        const j=PRINT.wallAttach.slice(0,i).filter(v=>v.n===name).length
        const ref=PRINT.exitDir[j],d=ref.arrow==='right'?1:-1
        plate(-uz,ux,ref.y,ref.w,ref.h,.03)
        probe('directionArrow',i,x+d*1.125*ux-uz*.045,ref.y,z+d*1.125*uz+ux*.045,.0051)
        break
      }
      case '출구벽표지':plate""")
    inject_west('fleetStats.saved=fleetStats.source-fleetStats.submitted',
                'fleetStats.saved=fleetStats.source-fleetStats.submitted\n sliceParking()')
    inject_west('await DirectionBoards.fit()',"""await DirectionBoards.fit()
 const q11=window.b5Quality
 q11.seIslands=seIslands
 const expected={B5:'',B4:'S',B3:'NS',B2:'NS'}[LEVEL]
 if(seIslands.map(i=>i.side).sort().join('')!==expected||seIslands.some(i=>i.bars<5||i.area<=0)){
  q11.errors.push('SE 빗금 도면 불일치');q11.pass=false
 }""")
    inject_west('function buildFixtures(){', """function buildFixtures(){
 let spare=LEVEL==='B5'?[]:null""")
    inject_west('function turn(x,z,rows,n=20,shape=1){',"""function turn(x,z,rows,n=20,shape=1){
  const rings=[]""")
    inject_west('prev=row\n  }\n }\n function tube(a,b,r,s,c,n=7){', """prev=row
   if(spare)rings.push(row)
  }
  if(spare)profileLOD(rings,P,spare)
 }
 function tube(a,b,r,s,c,n=7){
  const start=I.length""")
    inject_west('I.push(i,i+1,h,h,i+1,h+1)\n  }\n }', """I.push(i,i+1,h,h,i+1,h+1)
  }
  if(spare)spare.push(...I.slice(start))
 }""")
    inject_west('obj.name=name;obj.receiveShadow=true;obj.castShadow=true',"""obj.name=name;obj.receiveShadow=true;obj.castShadow=true
  if(spare){
   ceramicLOD={g,full:g.index.array.slice(),far:Uint16Array.from(spare),active:false}
   if(g.attributes.position.count>65535)throw Error('fixture LOD capacity')
   g.index.setUsage(T.DynamicDrawUsage)
   spare=null
  }""")
    parts.insert(-1,'const seIslands=[];\n'+read('slices11.js')+';\n'+read('ceramics11.js'))
apply_r11_parking()
