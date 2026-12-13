// B5 — 원본 명세와 게임이 실제로 생성한 레코드, 정점, 로고 UV 대조.
// 렌더러의 원거리 생략이나 문 애니메이션이 시작되기 전에 호출한다.
function auditArchitecture(game,SPEC,PRINT){
  const {nav:n,group,labels}=game
  const errors=[], fields={}, geometry={}, checks=[]
  const close=(x,y,e=.00004)=>Number.isFinite(x)&&Math.abs(x-y)<=e
  const same=(a,b)=>a===b||!!(a&&b&&typeof a==='object'&&typeof b==='object'&&
    Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&
    Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k])))
  function check(name,a,b){
    if(same(a,b))return
    errors.push(name+' '+JSON.stringify(a)+' ≠ '+JSON.stringify(b))
  }
  function compare(name,items,reference){
    const keys=Object.keys(reference)
    const missing=keys.filter(k=>!Object.hasOwn(items,k))
    const extra=Object.keys(items).filter(k=>!Object.hasOwn(reference,k))
    const changed=keys.filter(k=>Object.hasOwn(items,k)&&!same(items[k],reference[k]))
    fields[name]={expected:keys.length,actual:Object.keys(items).length,matched:keys.length-missing.length-changed.length,missing,extra,changed}
    if(missing.length||extra.length||changed.length)errors.push(name+' '+JSON.stringify(fields[name]))
  }
  function tally(items,key){
    const counts={}
    for(const item of items){const k=key(item);counts[k]=(counts[k]||0)+1}
    return counts
  }
  const room=new Map(n.REG.map(v=>[v.id,v.n]))
  const ko={auto:'유리 자동문(양쪽으로 미끄러져 열림)',open:'문 없는 트인 입구',staff:'직원 출입문(여닫이, 카드 리더)',fire:'방화문(철문 여닫이, 닫힌 모습, 비상구 표지)',wc:'화장실 입구(밀어 여는 문 / 장애인·다목적=미닫이)',ev:'엘리베이터 문(두 짝 옆으로 열림, 호출 버튼·층 표시)'}
  const wallRows=n.wseg.map(([cx,cz,dx,dz,length_m,thick_m,,,,,height_m])=>({cx,cz,dx,dz,length_m,thick_m,height_m}))
  const doorRows=n.doors.filter(d=>!d.skip).map(d=>{
    const parts=n.doorhw.filter(q=>q.a===d.a&&q.b===d.b&&same(q.p,d.p))
    // 주차장-11 ↔ corridor는 한쪽이 트인 유일한 경계로 문 부품이 없다.
    const bare=d.ow===1&&d.kind==='open'&&parts.length===0
    if(!bare&&parts.length!==1)errors.push('문 부품 대응 실패 '+d.p)
    const type=bare?'open':parts[0]?.type
    // The plan class is coarser than the hardware (e.g. "open" can
    // contain the automatic entrance). Check both representations.
    if(!({auto:['open'],open:['open'],staff:['card'],fire:['fire','card'],wc:['open'],ev:['ev']})[type]?.includes(d.kind))
      errors.push('문 평면 분류와 부품 불일치 '+d.p)
    return {x:d.p[0],z:d.p[1],dir:d.dir,width_m:d.w,between:[d.a,d.b].map(a=>room.get(a)??a),type,type_ko:ko[type]}
  })
  check('B5',[n.F,SPEC.floor,PRINT.floor],['B5','B5','B5'])
  for(const [key,items,expected] of [['walls',wallRows,SPEC.walls],['doors',doorRows,SPEC.doors],
    ['restroomEntries',n.wcin,PRINT.restroomEntries],['labels',labels,PRINT.labels],['hangs',n.hangs,PRINT.hangs],
    ['wallAttach',n.watt,PRINT.wallAttach],['objs',n.objs,PRINT.objs],['protect',n.protect,PRINT.protect]])compare(key,items,expected)
  const wallTypes=tally(wallRows,w=>w.thick_m+'m/h'+w.height_m)
  const doorTypes=tally(doorRows,d=>d.type),labelKinds=tally(labels,l=>l.kind)
  const hangTypes=tally(n.hangs,q=>q.n),attachTypes=tally(n.watt,q=>q.n)
  check('벽 분류',wallTypes,SPEC.wall_type_count)
  check('문 분류',doorTypes,SPEC.door_type_count)
  check('벽·입구·문 부품',[n.walls,wallRows.length,doorRows.length,n.doorhw.length],[481,481,69,68])
  const counts={labels:labels.length,labelKinds,hangs:n.hangs.length,wallAttach:n.watt.length,objs:Object.keys(n.objs).length,protect:n.protect.length}
  check('표지 수량',counts,PRINT.counts)
  check('표지 구성',counts,{labels:1236,labelKinds:{wall:891,sign:37,paint:308},hangs:68,wallAttach:85,objs:49,protect:6})
  check('매단 판 분류',hangTypes,{'구역판':24,'빈자리판':24,'진입금지':14,'EV홀판':2,'로고매단판':2,'램프출입구판':1,'층남은대수판':1})
  check('벽 부착물 분류',attachTypes,{'호출버튼':21,'문옆판':18,'카드리더':14,bench:6,'소화전함':5,pay:5,CCTV:4,'화장실판':4,'화장실골목판':2,reg:2,board:2,'출구벽표지':1,'층숫자벽':1})
  const allowed=new Set(PRINT.labels.map(l=>l.t)),unexpected=labels.filter(l=>!allowed.has(l.t))
  check('허용 목록 밖 문자',unexpected,[])

  // 명세에서 독립적으로 만든 좌표를 실제 BufferGeometry 정점과 대조한다.
  // 위치가 반올림된 게임 기록은 오차 한계를 별도 지정한다.
  const bins=new Map(), cell=v=>Math.floor(v*10), hash=(a,b,c)=>(a*128+b)*4096+c
  function probe(series,index,x,y,z,e=.00006){
    const v={series,index,x,y,z,e,hit:false};checks.push(v)
    for(let a=cell(x-e);a<=cell(x+e);a++)for(let b=cell(y-e);b<=cell(y+e);b++)for(let c=cell(z-e);c<=cell(z+e);c++){
      const id=hash(a,b,c)
      if(!bins.has(id))bins.set(id,[])
      bins.get(id).push(v)
    }
  }
  function corners(series,i,x,y,z,nx,nz,w,h,d,e=.0051){
    for(const a of [-1,1])for(const b of [-1,1])probe(series,i,x+nz*w*a/2+nx*d,y+h*b/2,z-nx*w*a/2+nz*d,e)
  }
  for(const [i,q] of SPEC.walls.entries()){
    const {cx,cz,dx,dz,length_m:L,thick_m:t,height_m:H}=q
    const m=n.wseg[i]
    if(!m)continue
    // 양 끝이 맞물리는 벽에는 좌우 다른 사선 이음이 있다. 절단면의 네 꼭짓점을 각각 예측한다.
    for(let j=0;j<4;j++){
      const u=(j>=2?.5:-.5)*L+m[6+j],v=(j%2?.5:-.5)*t
      const e=.0012+(dx&&dz?.00051*(Math.abs(u)+Math.abs(v)):0)
      for(const y of [0,H])probe('wallCorners',i,cx+dx*u-dz*v,y,cz+dz*u+dx*v,e)
    }
  }
  for(const [i,d] of SPEC.doors.entries()){
    if(d.type==='open')continue
    const [a,b]=d.dir,auto=d.type==='auto'
    // 고정 상인방/구동부의 외곽 4점. 열린 문짝의 위치와 독립적이다.
    for(const s of [-1,1])for(const k of [-1,1]){
      const u=s*(d.width_m/2+(auto?.08:.05)),v=k*(auto?.11:.12)
      probe('doorFrames',i,d.x+a*u-b*v,auto?2.62:2.30,d.z+b*u+a*v)
    }
  }
  for(const [i,p] of PRINT.hangs.entries()){
    const {x,y,z,nx,nz,n:name,w,h}=p
    if(name==='진입금지'){
      corners('noEntryBars',i,x,y,z,nx,nz,.42,.11,.016)
      for(let j=0;j<20;j++){
        const t=j*Math.PI/10
        probe('noEntryRims',i,x-nz*Math.cos(t)*.315+nx*.016,y+Math.sin(t)*.315,z+nx*Math.cos(t)*.315+nz*.016,.0051)
      }
    }else corners('hangingPlates',i,x,y,z,nx,nz,w,h,name==='빈자리판'?.035:name==='층남은대수판'?.03:.025)
  }
  for(const [i,p] of PRINT.wallAttach.entries()){
    const {x,z,n:name,ux,uz}=p
    const neighbor=(t,y,r)=>PRINT.labels.find(l=>l.kind==='wall'&&(!t||t===l.t)&&close(l.y,y)&&Math.hypot(l.x-x,l.z-z)<r)
    const match=neighbor('',1.55,.08)
    const plate=(nx,nz,y,w,h,d)=>corners('wallFixtures',i,x,y,z,nx,nz,w,h,d)
    const deck=(y,w,t,offset)=>{
      for(const a of [-1,1])for(const b of [-1,1]){
        const u=a*w/2,v=offset+b*t/2
        probe('wallFixtures',i,x+ux*u-uz*v,y,z+uz*u+ux*v,.0051)
      }
    }
    switch(name){
      case '화장실판': case '화장실골목판':plate(0,1,1.6,p.hw*2+.02,.44,.022);break
      case '문옆판':{
        if(!match){errors.push('문옆판 글씨 누락 '+i);break}
        const stair=match.t.includes(' 계단 ')
        plate(match.nx,match.nz,1.55,stair?.5:.60,stair?.20:.16,.01);break
      }
      case '소화전함':{
        const q=neighbor('소화전',1.4,.06)
        if(q)plate(q.nx,q.nz,.95,.75,1.25,.035)
        else errors.push('소화전함 글씨 누락 '+i)
        break
      }
      case '카드리더':case 'CCTV':{
        const door=n.doorhw.find(q=>q.a+'|'+q.b===p.own&&Math.hypot(x-q.p[0],z-q.p[1])<2)
        if(!door?.o){errors.push('문 법선 누락 '+i);break}
        plate(...door.o,name==='CCTV'?2.7:1.2,.12,.16,name==='CCTV'?.015:.175)
        break
      }
      case '호출버튼':{
        const door=n.doors.find(q=>!q.skip&&q.a+'|'+q.b===p.own)
        if(!door){errors.push('승강기 문 누락 '+i);break}
        const s=Math.sign((x-door.p[0])*(-uz)+(z-door.p[1])*ux)
        plate(-uz*s,ux*s,1.15,.16,.34,.015);break
      }
      case '출구벽표지':plate(1,0,1.15,4.44,2.14,.03);break
      case '층숫자벽':plate(1,0,.64,1.8,.96,.12);break
      case 'pay':case 'reg':case 'bench':case 'board':{
        // 벽 기준점에서 홀 쪽 법선으로 물체 중심이 이동한다.
        const wall=SPEC.walls.find(v=>Math.abs(v.dx*ux+v.dz*uz)>.99&&
          Math.abs((x-v.cx)*ux+(z-v.cz)*uz)<=v.length_m/2+.006&&
          close(Math.abs((x-v.cx)*uz-(z-v.cz)*ux),v.thick_m*.5,.0052))
        if(!wall){errors.push('가구 벽면 누락 '+i);break}
        const s=Math.sign(-(x-wall.cx)*uz+(z-wall.cz)*ux)
        if(name==='pay')deck(.08,.66,.50,s*.26)
        else if(name==='reg')deck(.03,.5,.40,s*.30)
        else if(name==='board')deck(.08,.8,.30,s*.16)
        else deck(.86,1.8,.04,s*.13)
        break
      }
      default:errors.push('미구현 부착물 '+name)
    }
  }
  let vertices=0
  group.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh)return
    const p=o.geometry.getAttribute('position')
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
      if(!Number.isFinite(x+y+z)){errors.push('비정상 정점 '+j);break}
      vertices++
      const bucket=bins.get(hash(cell(x),cell(y),cell(z)))
      if(bucket)for(const v of bucket)if(!v.hit&&close(x,v.x,v.e)&&close(y,v.y,v.e)&&close(z,v.z,v.e))v.hit=true
    }
  })
  for(const p of checks){
    const row=geometry[p.series]??={tested:0,matched:0,missing:[]}
    row.tested++
    if(p.hit)row.matched++
    else if(!row.missing.includes(p.index))row.missing.push(p.index)
  }
  for(const [k,row] of Object.entries(geometry))if(row.missing.length)errors.push(k+' 정점 누락 '+row.missing.join(','))
  const logo=auditAnsLogo(game,SPEC,PRINT,errors)
  return {ok:errors.length===0,errors,fields,wallTypes,doorTypes,counts,hangTypes,attachTypes,unexpectedText:unexpected.length,vertices,geometry,logo}
}

function auditAnsLogo(game,SPEC,PRINT,errors){
  const mesh=game.group.getObjectByName('ans_logo')
  const pos=mesh?.geometry.getAttribute('position'),uv=mesh?.geometry.getAttribute('uv')
  const actual={floor:0,hangingBoards:0,hangingFaces:0,verified:[],texture:'node-skip'}
  if(!mesh||!mesh.visible||pos?.count!==72||uv?.count!==72){
    errors.push('AN’S 로고 12면의 위치·UV 누락')
    return actual
  }
  // 자동문 바깥쪽이 아닌 입장 방향. 두 겹 자동문은 안쪽까지 2.4 m 이동한다.
  // 입장 법선 / 안쪽 문까지 거리. 바닥 외곽 높이 0.0105, 아이보리 0.0115, 상감 0.0125 m.
  const entrances=SPEC.doors.filter(q=>q.type==='auto')
  const inward=[[-1,0,2.4],[1,0,2.4],[1,0,0],[0,-1,0],[0,-1,0],[-1,0,0],[-1,0,2.4],[1,0,0]]
  const used=new Set()
  function match(x,y,z,right,top,w,floor){
    const h=w/4
    const vv=floor?.5:0
    const pts=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]].map(([u,v])=>[
      ...[x,y,z].map((c,k)=>c+right[k]*(u-.5)*w+top[k]*(v-.5)*h),u,vv+v*.5])
    // 두 삼각형의 모든 정점 및 UV를 검사하므로, 로고가 뒤집히거나 다른 행을 쓰면 실패한다.
    for(let j=0;j<pos.count;j+=6){
      if(used.has(j))continue
      const ok=pts.every((expected,i)=>{
        const k=j+i
        return [pos.getX(k),pos.getY(k),pos.getZ(k),uv.getX(k),uv.getY(k)].every((v,n)=>Math.abs(v-expected[n])<.00003)
      })
      if(ok){used.add(j);actual.verified.push({kind:floor?'floor':'hang',x,y,z,w,h,top,right});return true}
    }
    errors.push('로고 형상·방향·UV 불일치 '+[x,y,z].join(','))
    return false
  }
  for(const [i,d] of entrances.entries()){
    if(!inward[i]){errors.push('추가 로고 입구 '+i);continue}
    const [a,b,off]=inward[i]
    if(match(d.x+a*(off+.79),.0125,d.z+b*(off+.79),[-b,0,a],[a,0,b],1.9,true))actual.floor++
  }
  for(const p of PRINT.hangs.filter(p=>p.n==='로고매단판')){
    let both=0
    for(const s of [1,-1]){
      const a=s*p.nx,b=s*p.nz
      if(match(p.x+.04*a,p.y,p.z+.04*b,[b,0,-a],[0,1,0],2.16,false))both++
    }
    actual.hangingFaces+=both
    if(both===2)actual.hangingBoards++
  }
  if(actual.floor!==8||actual.hangingBoards!==2||used.size!==12)errors.push('바닥 로고 8곳·양면 매단 로고 2곳 미충족')
  if(typeof document!=='undefined'){
    const image=mesh.material.map?.image
    if(image?.width!==1024||image?.height!==512||!image.getContext){
      errors.push('로고 텍스처 1024 × 512 누락')
      actual.texture='fail'
      return actual
    }
    // 실제 로고와 별도 캔버스에 그린 명세 도안의 RGBA를 브라우저에서 대조한다.
    const ref=document.createElement('canvas')
    ref.width=1024;ref.height=512
    const c=ref.getContext('2d')
    function spaced(text,y,gap,base,accent){
      const glyphs=Array.from(text),widths=glyphs.map(t=>c.measureText(t).width)
      let x=(1024-widths.reduce((a,b)=>a+b,0)-gap*(glyphs.length-1))/2
      for(const [i,t] of glyphs.entries()){
        c.fillStyle=t==='’'?accent:base
        c.fillText(t,x,y)
        x+=widths[i]+gap
      }
    }
    for(const [y,text,gold] of [[0,'#2B2A28','#B89B6A'],[256,'#F4F0E8','#C9AE7C']]){
      c.font="600 150px Georgia, 'Times New Roman', 'Noto Serif KR', serif"
      spaced('AN’S',y+146,34,text,gold)
      c.fillStyle=gold;c.fillRect(272,y+170,480,5)
      c.font="600 54px 'Noto Serif KR', 'Nanum Myeongjo', serif"
      spaced('백화점',y+236,14,text,gold)
    }
    const a=c.getImageData(0,0,1024,512).data
    const b=image.getContext('2d').getImageData(0,0,1024,512).data
    let diff=0
    for(let j=0;j<a.length;j+=4)if(a[j]!==b[j]||a[j+1]!==b[j+1]||a[j+2]!==b[j+2]||a[j+3]!==b[j+3])diff++
    actual.texture={width:1024,height:512,differentPixels:diff}
    if(diff)errors.push('로고 명세와 다른 픽셀 수 '+diff)
  }
  return actual
}
