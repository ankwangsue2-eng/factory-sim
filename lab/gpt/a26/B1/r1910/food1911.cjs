// 19.11 B1. Explicit local dimensions are retained after the world footprint so that
// equipment and clearances are independently auditable even in the curved rooms.
module.exports = layout => {
  if(layout.fixtures.some(q=>q[1]==='food1911'))return layout
  const E=-Math.PI/2,W=-E,N=Math.PI,S=0, f=layout.fixtures
  const original=f.slice()
  const id=n=>'B1-'+String(n).padStart(2,'0')
  f.splice(0,f.length,...original.filter(([r,t,n,x,z])=>{
    const i=parseInt(r.slice(3))
    if(!r.startsWith('B1-'))return true
    if([6,7,8,9,14,15,16,17,18,19,20,22,23,24].includes(i))return ['poster','menu','queue'].includes(t)
    if([25,26].includes(i)&&z>=-10.6&&z<=-6)return !['counter','hot','showcase','kfridge','range','staff'].includes(t)
    if(i===35&&t==='range')return false
    return true
  }))
  const put=(r,n,x,z,L,D,a=0,k=0)=>{
    let w=Math.abs(Math.cos(a))*L+Math.abs(Math.sin(a))*D,d=Math.abs(Math.sin(a))*L+Math.abs(Math.cos(a))*D
    f.push([id(r),'food1911',n,x,z,w,d,a,0,n==='gate'?0:1,L,D,k])
  }
  const staff=(r,x,z,a=0)=>f.push([id(r),'staff','직원',x,z,.5,.5,a,0,0])
  // Counter opening. The runtime controls both leaves and the lifting top.
  const gate=(r,x,z,D,a)=>put(r,'gate',x,z,.76,D,a)
  const line=(r,x,z,a,d,devices)=>{
    for(let part of devices){
      let [n,L,D=d,k=0]=part,dist=L/2
      put(r,n,x+Math.cos(a)*dist,z+Math.sin(a)*dist,L,D,a,k)
      x+=Math.cos(a)*(L+.025);z+=Math.sin(a)*(L+.025)
    }
  }
  for(let m of f.filter(q=>q[1]==='menu'&&q[2].includes('/P'))){
    let r=parseInt(m[0].slice(3)),p=+m[2].match(/\/P(\d\d)/)[1],x=m[3],a=p<=8?N:S,s=p<=8?-1:1
    m[2]=m[2].replace('계절팝업',p===12?'따끈붕어빵':'꿀호떡방')
    put(r,'front',x-.38*s,-8.3+s*1.925,1.985,.55,a,p)
    put(r,'popup',x,-8.3+s*.335,2.69,.55,a,p)
    gate(r,x+.9925*s,-8.3+s*1.925,.55,a)
    for(let o of [-.71,.235])staff(r,x+o*s,-8.3+s*1.125,a)
  }
  // Centre queues on their displays; preserve the approach on both sides of each flap.
  for(const q of f){
    let [r,t,n,x,z]=q
    if((r==='B1-25'||r==='B1-26')&&t==='person'&&n.includes('줄 선'))q[3]+=z<-8.30?.28:-.28
    if(r==='B1-12'&&t==='impulse')q[4]=-22.8
    if(r==='B1-11'&&t==='bench')q[4]=-22.48
  }
  // Hot line, pastry, clean-side equipment. Rows have differing lengths to follow the service corridor.
  for(let r=14;r<=20;r++){
    let [x,z,L]=[[275.97,-4,3.5],[275.97,0,3.5],[275.97,4,3.5],[275.97,8,3.5],[275.97,12.1,3.32],[277.72,18.67,2.16],[281.75,18.67,4.9]][r-14]
    let a=r<19?E:N,u=Math.cos(a),v=Math.sin(a),m=(L-.76)/2
    put(r,'service',x-.38*u,z-.38*v,L-.76,.7,a,r)
    gate(r,x+m*u,z+m*v,.7,a)
    staff(r,x-.16*u+.84*v,z-.33*v-.84*u,a)
  }
  const wet=[['sink',1.2],['washer',.6],['sink',.9],['prep',1.2]]
  const cold=[['cold',1.26,.82],['freezer',.63,.78]]
  line(14,265.57,-5.295,S,.67,[['dry',.72],['broth',1,1,1],['broth',1,1,2],['burner',.9],['rice',1.1],['allium',1.2],['kimchi',1.2],['cups',.531],['toryeom',.6,.6]])
  line(14,274.25,-2.65,N,.68,[['bowls',1.1],...wet,...cold,['dry',1]])
  line(15,266.05,-1.34,S,.68,[['flour',.92],['dough',1.5,.75],['roller',.64],['broth',1,1,2],['noodles',.96,.75,12],['burner',.9],['allium',1.2],['kimchi',.85]])
  line(15,274.25,1.35,N,.67,[['bowls',.9],...wet,...cold,['dry',1]])
  line(16,267.2,2.66,S,.68,[['burner',1.2],['rice',1.1],['fryer',.42,.81],['fryer',.42,.81],['snack',1.01],['stock',.9],['spicy',1.25]])
  line(16,274.25,5.35,N,.69,[...wet,...cold,['rollprep',1]])
  line(17,268.43,6.64,S,.65,[['broth',.72,.72,1],['broth',.72,.72,3],['noodles',.72,.75,6],['grill',.89,.74],['ramen',1.2],['bowls',1.25]])
  line(17,274.25,9.34,N,.65,[...wet,['cold',1.26,.82]])
  line(18,269.51,10.64,S,.75,[['wok',.91,.9],['wok',.91,.9],['noodles',.73,.74,6],['fryer',.42,.81],['fryer',.42,.81],['broth',.78,.81,4]])
  line(18,274.75,15.72,N,.65,[['veg',1.38],['roller',.695]])
  line(18,275.94,13.86,W,.69,[['sink',1.2],['washer',.6],['cold',1.26,.8],['bowls',.9]])
  line(19,276.46,18.69,N,.6,[['noodles',.64,.68,6],['broth',.71,.72,2]])
  line(19,278.52,19.38,W,.62,[['pho',.75],['sink',.75],['cold',.63],['bowls',.6]])
  line(20,279.6,22.99,E,.74,[['cold',1.26,.8],['veg',1.13],['toast',.73]])
  line(20,283.92,19.62,W,.7,[['griddle',.914,.762],['fryer',.42,.81],['fryer',.42,.81],['warmer',1.05],['sink',1.2],['washer',.6],['freezer',.63]])
  // Fresh counter line. No shelving along the rear service lane.
  for(const [r,x,a] of [[7,270.47,E],[9,329.53,W]]){
    const s=r===7?1:-1
    for(let j=0;j<4;j++)put(r,r===7?'ice':'deli',x,-41.43+j*1.82,1.8,.97,a,j)
    put(r,'weigh',x,-34.335,1.421,.97,a)
    gate(r,x,-33.23,.97,W)
    for(let z of [-40.5,-37.75,-34.39])staff(r,x-s*1.04,z,a)
    for(let j=0;j<2;j++)put(r,r===7?'tank':'deli',x+s*(1.85+j*1.86),-43.365,1.8,.87,S,4+j)
    for(let z of [-40.45,-37.25])for(let j=0;j<2;j++)put(r,r===7?'ice':'deli',x+s*3.55,z+(j?-.485:.485),2.27,.95,j?N:S,6+j)
    put(r,'shopPOS',x+s*3.55,-33.38,1.82,.71,N)
    gate(r,x+s*3.55-1.29,-33.38,.71,N)
    staff(r,x+s*3.55,-32.54,N)
  }
  line(6,264.27,-43.42,S,.72,[['sink',1.2],['sink',1],['iceMachine',.94]])
  line(6,267.8,-39.61,N,.71,[['cold',1.26,.8],['board',1.23],['crate',.82]])
  line(8,332.24,-43.42,S,.72,[['burner',1.19],['broth',1,1,3],['wok',.91,.9]])
  line(8,335.74,-39.61,N,.71,[['cold',1.26,.8],['veg',1.02],['sink',1]])
  // Bakery, pâtisserie and ice cream bar.
  put(22,'sheeter',316.205,24.9525,1.245,1.092,E)
  line(22,316.12,24.29,E,.83,[['cold',.82],['sink',.73],['prep',1.08],['mixer',.65],['proof',.84,.89],['deck',1.61,1]])
  put(22,'rack',318.04,23.995,.528,.62,E)
  put(22,'rack',318.04,24.53,.51,.6,E)
  put(22,'cake',318.17,19.65,1.89,.9,E)
  put(22,'shopPOS',318.17,21.21,1.2,.76,E)
  put(22,'coffee',318.17,22.29,.93,.75,E)
  gate(22,318.17,23.15,.7,W)
  staff(22,317.39,19.77,E);staff(22,317.39,21.48,E)
  for(let j of [-1,1])put(22,'bread',320.499,20.27+j*.505,.997,1.06,E)
  put(22,'breadWall',323.42,20.38,2.43,.6,Math.PI*.76)
  put(22,'trays',324.19,18.61,1.23,.52,S)
  for(let [r,x,s,a] of [[23,298.29,1,W],[24,301.71,-1,E]]){
    for(let j=0;j<2;j++)put(r,r===23?'cake':'gelato',x,20.19+j*1.82,1.8,.9,a,j)
    put(r,'shopPOS',x,23.6,1.33,.74,a)
    put(r,r===23?'wrap':'coffee',x,24.88,1.17,.72,a)
    gate(r,x,25.86,.72,W)
    put(r,'cold',x+s*.756,26.818,1.22,.754,N)
    staff(r,x+s*.91,20.46,a);staff(r,x+s*.91,23.6,a)
  }
  put(23,'cookie',292.06,24.46,4.08,.62,E)
  put(23,'cookie',295.12,23.83,1.94,.9,E,1)
  put(23,'wrap',293.47,22.11,1.71,.64,S)
  for(let z of [22.95,25.79])for(let x of [305.06,307.24]){
    f.push([id(24),'table','디저트 탁자',x,z,.7,.66,0,1,1])
    for(let s of [-1,1])f.push([id(24),'chair','디저트 의자',x,z+s*.612,.44,.44,0,1,1])
  }
  // Staff cafeteria. Cooking, dishwash and bulk storage stay separate.
  line(35,351.52,24.98,S,1.07,[...Array.from({length:4},(_,j)=>['tilt',1.3,1,j+1]),['steamRice',.81],['steamRice',.81],['steamRice',.81],['proof',1.13]])
  line(35,357.85,29.55,N,.79,[['griddle',1.2],['fryer',.81],['veg',1.25],['prep',1.63],['bowls',1.05]])
  line(35,351.61,30.4,S,.79,[['cups',1.13],['rice',.86],['kimchi',1.21],['allium',1.2],['prep',1.43]])
  line(35,351.64,34.01,S,.8,[['sink',2.23,.8,3],['conveyor',3.4],['uv',.91],['uv',.91]])
  line(35,361.31,27.29,W,.81,[['sink',2.23,.8,3],['prep',2.12],['dry',1.65],['dry',1.65],['cold',1.26]])
  line(35,357,40.51,N,2,[['walkin',2.4,2,1],['walkin',2.4,2,2]])
  line(35,361.22,37.76,W,.91,[['dry',1.33],['dry',1.33]])
  put(35,'spinner',354.4,37.21,.71,.71)
  put(35,'flour',357.15,37.2,1.1,.76)
  put(35,'veg',358.4,37.2,1.24,.76)
  for(let z of [27.28,33.25])put(35,'trayCart',348.91,z,.7,.54,W)
  for(let z of [31.2,36.86])put(35,'return',348.91,z,1.1,.54,W)
  for(let [x,z,a] of [[352.72,26.04,N],[355.24,26.04,N],[358.76,26.04,N],[354.12,28.62,S],[353.92,31.38,N],[355.06,34.97,N],[360.28,30.73,E],[358.18,36.22,S]])staff(35,x,z,a)
  staff(35,350.72,28.23,W);staff(35,350.72,32.47,W)
  for(const [r,t,n,x,z,w,d] of original)if(t==='counter'||t==='tasting'){
    const i=Number(r.slice(3))
    if(i===5||i===13)gate(i,x,z+d/2+.38,w,W)
    if(i===11||i===12||i===21||i===35)gate(i,x,z-d/2-.38,w,E)
  }
  return layout
}

// 19.13 · staff side only. X,Z, clear cabinet width/depth, local +Z toward staff.
module.exports.addWater1913 = l => {
  const E=-Math.PI/2,W=-E
  const additions=[
    ['05',295.30,-52.85,.45,.40,E],['13',304.70,-52.85,.45,.40,W],
    ['21',327.77,12.82,.45,.40,E],['07',268.31,-38.94,.45,.40,E],
    ['09',331.69,-38.94,.45,.40,W],['23',298.97,22.08,.45,.40,E],
    ['24',300.87,19.64,.75,.60,0]
  ]
  for(const [id,x,z,L,D,a]of additions){
    const r='B1-'+id
    if(!l.fixtures.some(q=>q[0]===r&&q[2]==='handwash'))
      l.fixtures.push([r,'food1911','handwash',x,z,a?D:L,a?L:D,a,0,1,L,D,id==='24'?1:0])
  }
  return l
}
