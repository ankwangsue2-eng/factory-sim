'use strict'
// Upgrade a finished 19.11/12 survey only once. Append rows so existing indices remain stable.
module.exports = l => {
  if(l.fitout1913)return l
  const f=l.fixtures, yard=r=>r==='B1-25'||r==='B1-26'
  if(!f.some(q=>q[0]==='B1-43'&&q[1]==='shower'&&q[3]===366.9&&q[4]===-47.22))
    f.push(['B1-43','shower','샤워 부스',366.9,-47.22,.986,1.18,0,0,1,{rooms1911:true,index:24,L:.986,D:1.18}])
  for(const q of f){
    const [r,t,name,x,z]=q
    if(r==='B1-35'&&t==='staff'&&z===26.04&&(x===352.72||x===355.24)){
      q[3]=(x===352.72?352.17:354.82)+.323
      q[4]=25.813
    }
    if(r==='B1-24'&&t==='staff'&&z===20.46)q[4]=20.94
    if(!yard(r))continue
    if(['table','chair','person'].includes(t)&&Math.abs(z-12.3)<.66)q[4]+=.7
    if(t==='walker'){
      if(x===300&&z===3.55)q[3]=298.3
      if(x===292&&z===12.7)q[3]=293.6
      if(x===306&&z===12.6)q[3]=306.4
    }
  }
  for(const q of l.light)if(q[0]==='pend'&&q[2]===12.3)q[2]=13
  require('./food1911.cjs').addWater1913(l)
  let chair=240
  const groups=[...[-2.2,.7,3.6,6.5,9.4,13].map(z=>[300,z]),...[288.2,291.8,295.4,304.6].map(x=>[x,13])]
  for(const [x,z] of groups){
    const r=x<300?'B1-25':'B1-26'
    const add=(t,n,X,Z,w,d,a=0)=>f.push([r,t,n,X,Z,w,d,a,0,t==='person'?0:1,null,null,null,'yard1913'])
    l.light.push(['pend',x,z,[]])
    for(const s of [-1,1]){
      const cx=x+.60*s
      add('table','4인 탁자 1.2×0.8',cx,z,1.2,.8)
      for(const u of [-.3,.3])for(const v of [-1,1]){
        add('chair','의자',cx+u,z+v*.625,.43,.44,v<0?0:Math.PI)
        if((++chair*73)%240<93)add('person','앉은 손님',cx+u,z+v*.625,.44,.44)
      }
    }
  }
  l.fitout1913=true
  return JSON.parse(JSON.stringify(l,(k,v)=>typeof v==='number'?+v.toFixed(5):v))
}
