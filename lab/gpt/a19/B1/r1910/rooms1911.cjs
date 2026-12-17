'use strict'
// B1 R19.11. Store the actual plan footprints, not a second set of visual offsets.
// Yaw in radians. Local +Z is the opening side. Cabinet dimensions include pulls.
module.exports = function roomPlan1911(layout){
  const {fixtures,rooms}=layout, N=Math.PI,S=0,E=-Math.PI/2,W=Math.PI/2
  const touched = {
    '01':'*','02':'rack','03':'*','04':'*','10':'locker','30':'locker','31':'rack','33':'*','34':'*',
    '38':'*','40':'*','41':'*','42':'*','43':'*','44':'rack','45':'*','46':'*','47':'*','48':'rack',
    '49':'*','50':'*','30a':'*','30b':'*'
  }
  const managed=r=>r.endsWith('.장애인WC')?'*':r.startsWith('B1-')?touched[r.slice(3)]:null
  const kept=fixtures.filter(([r,t])=>!(managed(r)==='*'||managed(r)===t))
  const seq={}, list=[], snap=x=>Number(x.toFixed(5))
  function put(id,t,n,x,z,L,D,a,properties={}){
    const r=id.includes('.')?id:'B1-'+id, cross=Math.abs(Math.sin(a))>.5
    const index=seq[r+t]=(seq[r+t]||0)+1
    const meta={rooms1911:true,index,L:snap(L),D:snap(D),...properties}
    const f=[r,t,n,snap(x),snap(z),snap(cross?D:L),snap(cross?L:D),snap(a),0,t==='turn'||t==='grab'?0:1,meta]
    list.push(f);return f
  }
  function row(id,style,x,z,L,D,n,a,t='rack',step=0){
    const stride=step||L+.014
    const vertical=Math.abs(Math.sin(a))>.5
    for(let j=0;j<n;j++) put(id,t,style,x+(vertical?0:stride*j),z+(vertical?stride*j:0),L,D,a,{bay:j,run:n})
  }
  function bank(id,x,z,n,a){row(id,id==='10'?'고객 보관함':'탈의실 사물함',x,z,.886,id==='10'?.59:.50,n,a,'locker',.9)}
  function pair(id,x,z,n,vertical=false){
    const d=id==='10'?.3:.255
    if(vertical){bank(id,x-d,z,n,W);bank(id,x+d,z,n,E)}
    else{bank(id,x,z-d,n,N);bank(id,x,z+d,n,S)}
  }
  // North neck and open south part of the L-shaped public room use separate axes.
  // No modules across the return at (268,-23.6) or in either opening.
  // Cold and ambient sections share a wall but have separate header plates.
  bank('10',264.47,-26.91,4,E)
  bank('10',264.47,-23.31,6,E)
  bank('10',267.53,-26.91,3,W)
  bank('10',267.77,-17.47,3,N)
  bank('10',269.07,-23.13,2,S)
  pair('10',266.65,-20.3,4)
  // Staff lounge. Keep the rest area and both washroom doors free.
  for(const x of [271.0,273.42,275.84,278.26])pair('30',x,-78.16,15,true)
  bank('30',280.58,-78.16,15,W)
  for(const z of [-76.94,-74.42]) pair('30',264.42,z,5)
  bank('30',264.42,-78.96,5,S)
  bank('30',264.42,-72.37,5,N)
  // Women: split the locker islands across the two opposite entrances.
  for(const z of [-30.84,-20.34]){
    bank('38',341.16,z,8,E);bank('38',356.57,z,8,W)
    for(let i=0;i<6;i++) pair('38',343.155+2.284*i,z,8,true)
  }
  // Men: the west wall widens towards the south.
  for(const [z,x,n] of [[-1.57,342.32,15],[13.57,339.62,18]])bank('40',x,z,n,z<0?S:N)
  for(const [z,x,n] of [[.91,342.32,15],[3.36,342.32,15],[8.64,340.52,17],[11.09,340.52,17]])pair('40',x,z,n)
  // Storage. Front of each pair opens towards an aisle. Short curved stockrooms
  // have a single flat run beyond the cross-aisle, never stacked into a turn.
  row('01','미화 용품',268.60,-52.23,.89,.45,5,W)
  put('01','machine','청소 대차',266.55,-48.36,.91,.56,N)
  row('02','소방 장비',331.40,-52.23,.89,.45,5,E)
  for(const q of kept)if(q[0]==='B1-02'&&['office','chair'].includes(q[1])){
    q[3]=334.06;q[4]=q[1]==='office'?-48.31:-49.02
  }
  row('31','서류 보관',281.42,-78.48,.89,.45,14,E)
  row('31','서류 보관',291.58,-78.48,.89,.45,14,W)
  row('31','서류 보관',283.50,-79.00,.89,.45,8,S)
  for(const [x,a] of [[297.48,E],[302.52,W]])row('48','마켓 보충',x,-58.40,1.78,.6,6,a)
  row('49','보드레',296.98,27.81,.88,.43,3,S)
  row('49','보드레',292.26,27.81,.88,.43,1,S)
  row('50','크레몰',300.97,27.81,.88,.43,3,S)
  row('50','크레몰',306.88,27.81,.88,.43,2,S)
  for(const [x,a] of [[310.48,E],[339.52,W]])row('33','저온 식자재',x,-77.94,1.78,.6,7,a)
  for(let i=0;i<9;i++){
    const x=313.15+2.895*i
    for(const s of [-1,1])row('33',i<4?'냉동 식자재':'냉장 식자재',x+s*.31,-76.35,1.78,.60,i<4?6:7,s<0?W:E)
  }
  for(const z of [-78.585,-48.815])row('34','상온 팔레트',343.34,z,2.68,1.1,6,z<-70?S:N)
  for(const z of [-74.2,-69.9,-65.6,-61.3,-57.0,-52.7])
    for(const s of [-1,1])row('34','상온 팔레트',343.82,z+s*.56,2.68,1.1,5,s<0?N:S)
  for(const x of [362.58,365.70,368.82,371.94])for(const s of [-1,1]){
    row('44','온라인 피킹',x+s*.31,-33.84,1.78,.60,7,s<0?W:E)
    row('44','온라인 피킹',x+s*.31,-18.62,1.78,.60,x<367?5:7,s<0?W:E)
  }
  // Rolling containers face the longitudinal aisle. Maintain one transverse
  // route from the side entrance and a clear lane to the dispatch door.
  for(const z of [12.52,15.55,19.90,22.98,26.06,29.58]){
    for(const side of z<13?[1]:z>29?[-1]:[-1,1]){
      row('47','출고 롤테이너',z>22?363.32:362.23,z+side*.36,.78,.69,z>22?5:6,side<0?N:S,'pallet',.81)
      row('47','출고 롤테이너',369.95,z+side*.36,.78,.69,5,side<0?N:S,'pallet',.81)
    }
  }
  function basin(id,x,z,L,a,count,style='세면'){
    put(id,'basin',style,x,z,L,.56,a,{count})
  }
  function screen(id,x,z,L,a=S,n='시선 가림막',D=.082){put(id,'partition',n,x,z,L,D,a)}
  function wc(id,x,z,a,sex,L=.984,D=1.5){
    const f=put(id,'wcstall',sex+' 대변기 칸',x,z,L,D,a,{sex})
    put(id,'toilet','양변기',x+Math.sin(a)*(D/2-.418),z-Math.cos(a)*(D/2-.418),.41,.736,a,{inside:f[10].index})
  }
  function ur(id,x,z,a){put(id,'urinal','소변기',x,z,.68,.458,a)}
  // Staff WC entrances are offset from both rows, including the aisle at the
  // screen. Washbasins on the back of the screen face into the open floor.
  for(let j=0;j<11;j++)wc('41',337.425+j,14.92,S,'여')
  for(const x of [337.13,344.88])for(let i=0;i<4;i++)wc('41',x+i*.94,20.08,N,'여',.925)
  screen('41',342.42,19.21,1.87)
  basin('41',342.42,18.876,1.86,N,3)
  for(let j=0;j<6;j++)wc('42',349.97+j,14.92,S,'남')
  for(let j=0;j<4;j++)ur('42',349.78+j*.78,20.597,N)
  basin('42',353.71,20.53,2.27,N,3)
  screen('42',356.03,19.22,1.62)
  for(const id of ['30a','30b']){
    const xb=id==='30a'?254.5:258.25
    for(const i of [0,1])wc(id,xb+.9+i, -78.475,S,id==='30a'?'여':'남')
    if(id==='30a'){
      screen(id,256.38,-74.58,1.13)
      basin(id,254.94,-75.43,1.54,E,2)
    }else{
      screen(id,260.29,-74.10,1.33,E)
      ur(id,261.60,-76.76,W)
      basin(id,258.71,-74.604,1.64,E,2)
    }
  }
  // Guest WC: both rooms are curved on the north. Women occupy the long side.
  for(const [id,cx,direction] of [['03',272.1,1],['04',327.9,-1]]){
    screen(id,cx,-49.41,2.22,S,'남녀 안내 가림막')
    screen(id,cx,-52.752,6.588,E,'남녀 나눔벽')
    for(const sign of [-1,1]){
      const dir=direction*sign
      const female=sign>0
      const xf=cx+dir*.745,a=dir>0?E:W
      for(let i=0;i<(female?6:3);i++)wc(id,xf,-50.112-i*.982,a,female?'여':'남',.965,1.38)
      basin(id,cx+dir*2.642,-48.58,1.51,dir<0?E:W,2)
      if(!female)for(let j=0;j<3;j++)ur(id,cx+dir*.31,-52.98-j*.729,a)
      else {
        // A short wall vanity at the deep end, outside the door swings.
        put(id,'work','파우더 선반',cx+dir*2.123,-56.615,1.43,.38,S)
        put(id,'seat','파우더 스툴',cx+dir*2.123,-56.096,.405,.405,N)
      }
    }
  }
  for(const [id,cx,dir] of [['S서.장애인WC',286.125,-1],['S동.장애인WC',313.875,1]]){
    const a=dir<0?E:W
    screen(id,cx+dir*.552,23.0,1.85)
    put(id,'toilet','무장애 양변기',cx+dir*1.076,21.38,.43,.752,a,{accessible:true})
    put(id,'turn','휠체어 회전공간',cx,20.16,1.5,1.5,S)
    basin(id,cx-dir*1.17,20.16,.91,a+Math.PI,1,'휠체어 세면')
    put(id,'work','접이식 교환대',cx+dir*1.195,19.55,1.05,.53,a)
    put(id,'toilet','가족 양변기',cx+dir*1.076,24.08,.41,.73,a)
    put(id,'toilet','유아 변기',cx+dir*1.11,25.25,.355,.63,a,{child:true})
    basin(id,cx-dir*1.17,24.89,.91,a+Math.PI,1,'유아 세면')
    put(id,'shelf','미화 용품장',cx-dir*1.16,26.12,1.14,.59,a+Math.PI)
  }
  for(const [id,start,end] of [['43',-48,-36],['45',-6,4]]){
    const z=(start+end)/2
    for(let i=0;i<12;i++){
      if(id!=='43'||i!==5)put(id,'shower','샤워 부스',361.9+i,start+.78,.986,1.18,S)
      put(id,'shower','샤워 부스',361.9+i,end-.78,.986,1.18,N)
    }
    for(const x of [364.09,366.53,368.97])for(const s of [-1,1])basin(id,x,z+s*.29,2.413,s<0?N:S,3)
    screen(id,361.73,z,2.0,E)
    if(id==='43')for(let j=0;j<6;j++)put(id,'machine','세탁·건조기',374.25,z-1.9+j*.76,.725,.72,W)
  }
  for(const z of [4.556,11.444])for(let i=0;i<17;i++)put('46','machine','세탁·건조기',361.32+i*.762,z,.725,.72,z<8?S:N)
  for(const x of [363.41,365.84,368.27,370.70])for(const s of [-1,1])basin('46',x,8+s*.29,2.413,s<0?N:S,3)
  fixtures.splice(0,fixtures.length,...kept,...list)
  return layout
}
