/* ci/15 · B1. Ingredients stay in their original lots through plating and closing. */
(function(G){
'use strict'
const S=G.Supply33,{smooth,mix,shapes,cap}=S,{PI,sin,cos,min,max,floor}=Math
const titles={wash:'흐르는 물에 씻기',raw:'날것 전용 칼질',cut:'채소 썰기',trim:'정육 다듬기',fillet:'생선 손질',dough:'반죽 밀기',proof:'발효',bake:'우유롤 굽기',broth:'육수 끓이기',rice:'밥 뜸들이기',noodle:'면 삶아 건지기',grill:'철판 굽기',simmer:'양념 졸이기',wok:'볶기',toast:'굽기',fry:'튀김 건지기',sauce:'소스 채우기',pack:'용기에 담기',plate:'그릇에 담기',burger:'버거 쌓기',mix:'섞기',scoop:'젤라토 뜨기',skewer:'꼬치 끼우기',cup:'음료 따르기',restock:'주방 재료 보충'}
const props={wash:'basket',raw:'redKnife',cut:'knife',trim:'trimKnife',fillet:'fishKnife',dough:'roller',proof:'cloth',bake:'breadTray',broth:'ladle',rice:'paddle',noodle:'strainer',grill:'spatula',simmer:'spoon',wok:'wok',toast:'turner',fry:'spider',sauce:'squeeze',pack:'box',plate:'bowl',burger:'bun',mix:'whisk',scoop:'scoop',skewer:'stick',cup:'cup',restock:'tub'}
function install(s){
 const K=new Map,day=s.base,a=s.stock
 const key=(m,p)=>m.id+'/'+p
 function order(id,n=1,receipt,at=s.now){
  let m=K.get(id)||K.get('B1/'+id)
  if(!m||!Number.isSafeInteger(n)||n<=0||!receipt)return false
  const last=m.orders.get(receipt);if(last)return last===n
  if(at!==s.now||at<m.open||at>=m.close||m.breaks.some(([x,y])=>at>=x&&at<y)||m.closed)return false
  if(m.ready<n){if(!prepare(m,n-m.ready,'즉시조리')){m.lost+=n;return false}}
  const bill=Object.fromEntries(m.skus.map(k=>[k,n]))
  if(!s.book.take(s.now,a.place(key(m,'준비')),'sold:'+m.id,bill,receipt))return false
  m.ready-=n;m.sold+=n;m.orders.set(receipt,n)
  s.emit('meal',{id:m.id,n,receipt,dish:m.dish,used:bill,off:m.discount||0})
  if(m.ready<=1&&at<m.close-30)prepare(m,Math.min(4,remaining(m)),'소량 보충')
  return true
 }
 function remaining(m){
  return min(...m.skus.map(k=>a.count(key(m,'창고'),k)+a.count(key(m,'냉장고'),k)))
 }
 function prepJob(m,step,at,length,extra={}){
  const job=s.job(step,'B1',m.id,at,length,{station:m.station,dish:m.dish,site:m.id,cook:true,
   material:m.skus[0],equipment:m.station.id,prop:props[step],...extra})
  return job
 }
 function prepare(m,n,why){
  if(n<=0||remaining(m)<n||m.closed)return false
  const seq=++m.turn,ref=m.id+'/'+day+'/'+seq+'/'
  let restocked=false
  for(let item of m.skus){
   const p=key(m,'창고'),r=key(m,'냉장고')
   let qty=a.count(r,item)
   if(qty<n){
    const delta=min(a.count(p,item),n-qty+2)
    if(!a.move(p,r,item,delta,ref+'창고/'+item))throw Error('supply stock')
    restocked=true
   }
   if(!a.move(r,key(m,'조리대'),item,n,ref+'투입/'+item))throw Error('prep stock')
   m.used[item]=(m.used[item]||0)+n
  }
  m.fetch+=+restocked;m.fridge++
  const bill=Object.fromEntries(m.skus.map(x=>[x,n]))
  if(!s.book.take(s.now,a.place(key(m,'조리대')),a.place(key(m,'준비')),bill,why))throw Error('kitchen line')
  m.ready+=n;m.made+=n
  if(why==='소량 보충'||why==='즉시조리'){
   const t=max(s.now,m.busy||0)
   if(t+10<m.close&&(!m.breaks.some(([x,y])=>t+10>=x&&t<y))){
    if(restocked)prepJob(m,'restock',t,4.8)
    prepJob(m,m.steps.at(-1),t+(restocked?4.8:0),4.9);m.busy=t+10
   }
  }
  s.emit('cooked',{id:m.id,n,why,refill:restocked,ingredients:bill,dish:m.dish});return true
 }
 function wave(m,t,n,why){
  const count=m.steps.length,span=min(6.1,(m.open-t-.3)/(count+1)),dt=why==='개점'?span:5.3
  prepJob(m,'restock',t,dt)
  m.steps.forEach((step,i)=>prepJob(m,step,t+dt*(i+1),dt,{sequence:i}))
  const end=t+(count+1)*dt
  m.busy=Math.max(m.busy||0,end)
  s.at(end,'prep',()=>{let count=min(n,remaining(m));if(count&&!prepare(m,count,why))s.errors.push('prep '+m.id)})
 }
 for(let [i,d]of (s.opt.menu33||G.MenuB133).entries()){
  const h=s.opt.hours?.('B1',d.id)||{},open=day+(h.open??630),close=day+(h.lastOrder??h.close??d.cutoff)
  const m={...d,open,close,closing:day+(h.close??1200),breaks:(h.breaks||[]).map(r=>r.map(x=>day+x)),skus:d.ingredients.map(x=>x.slice(1)),total:d.popup?12:26,orders:new Map,turn:0,made:0,ready:0,used:{},sold:0,waste:0,lost:0,fetch:0,fridge:0,busy:0}
  K.set(d.id,m)
  for(let line of d.ingredients)s.reserve(line[0],d.id,'B1',line.slice(1),m.total)
  let begin=max(day+560,open-(d.popup?37:56)+(i%5)*1.32)
  if(begin>=open-3)throw Error('prep window '+d.id)
  wave(m,begin,d.popup?4:8,'개점')
  for(let [start,end]of m.breaks){
   const t=max(start,end-5.3*(m.steps.length+1)-.5)
   if(t+5.3*(m.steps.length+1)<=end){
    const prev=m.busy;wave(m,t,3,'준비 시간');m.busy=prev
   }
  }
  if(s.opt.simulate){
   const orders=d.popup?6+floor(s.rand()*5):14+floor(s.rand()*10)
   for(let j=0;j<orders;j++){
    const t=open+3+(close-open-7)*(j+.61*s.rand())/orders
    s.at(t,'order',()=>order(d.id,1,d.id+'/test/'+j))
   }
  }
 }
 const report=()=>[...K.values()].map(m=>['B1',m.name,m.dish,S.clock(m.open)+'–'+S.clock(m.close),m.made,m.sold,m.ready,m.waste,Object.entries(m.used).map(([k,n])=>k+' '+n).join(' · '),m.skus.map(k=>k+' '+m.total).join(' · '),m.fridge,m.fetch,m.lost])
 s.kitchen={order,price:(site,price)=>Math.round(price*(100-(K.get(site)?.discount||0))/100),shops:K,report,remaining,frame(f,t){if(f!=='B1')return []
  return [...K.values()].filter(m=>t>=m.open-65&&t<m.closing+20).map(m=>({site:m.id,dish:m.dish,station:m.station,ready:m.ready,sold:m.sold,board:m.steps.includes('fillet')?'blue':m.steps.includes('trim')?'red':'green'}))}}
}
function cell(k,t,o={}){
 const wristCap=(o.height||1.7)*.834, g=shapes(),{tube,bar,ball,box}=g,u=cap(t/2.2),y=o.top??.95,z=.429,v=sin(PI*u),s=sin(PI*4*u),r=cos(PI*4*u),a=smooth((u-.18)/.68)
 let R=[-.154,y+.132,.339],L=[.152,y+.131,.35]
 const steel=0xa5b0af,black=0x242c35,cream=0xf3ebd4,wood=0xc8894c,leaf=0x70a243,tomato=0xb63b26
 const broth=/broth|noodle|simmer|rice/.test(k),thin=/trim|fillet|raw/.test(k)
 const colour=/떡|볶음|닭강정|분식/.test(o.dish||'')?0xce4823:/생선|연어/.test(o.dish||'')?0xe68b78:/쓴|국|탕|밥/.test(o.dish||'')?0xe9d6a2:0xb16b39
 function board(c){box(c,0,y+.011,z,.431,.023,.241);box(0xecdfbd,.189,y+.024,.424,.015,.002,.076)}
 function heat(){
  for(let j=0;j<9;j++){const b=j*PI*2/9
   ball(j%2?0xffbc48:0xed6d22,.089*cos(b),y+.028,z+.089*sin(b),.015,.02+.008*sin(19*u+j),.014)}
 }
 function steam(h){for(let j=0;j<8;j++){let q=(.42*j+u*1.76)%1,b=.013*sin(PI*q)
  ball(0xe0e8e3,.06*sin(j)+q*.036,y+h+.14*q,z+.054*cos(j),b,b*1.35,b)}}
 function bowl(x,z0,h,r,c){
  tube(cream,x,h+.033,z0,r,.061);tube(0x395b66,x,h+.054,z0,r+.002,.006);tube(c,x,h+.066,z0,r*.9,.013)
  for(let i=0;i<6;i++)ball(i%2?leaf:0xe4a554,x+.044*sin(i*1.04),h+.079,z0+.048*cos(i*1.04),.02,.009,.014)}
 if(!o.live||o.station?.portable){box(steel,0,y-.023,.51,.94,.046,.52)
  for(let b of [-1,1])for(let w of [.291,.728])box(black,b*.407,(y-.05)/2,w,.041,y-.05,.041)}
 if(thin||k==='cut'){
  const fish=k==='fillet'||/생선/.test(o.dish||'')
  board(fish?0x397591:thin?0xb03c3a:0x428667)
  const c=fish?0xe79274:thin?0x9e4538:0x9dbe59
  const n=8,step=Math.min(n-1,floor(n*u))
  // Same eight solids from intact to fanned out. No mesh switch between stages.
  for(let j=0;j<n;j++){
   const f=smooth(u*n-j)
   box(c,-.131+.036*j-.015*f,y+.048,z+f*(j%2?.024:-.015),.036-.004*f,.05,.112,0,f*(j%2?.084:-.07))
   if(thin)box(0xeac8b2,-.131+j*.036-.015*f,y+.074,z+f*(j%2?.024:-.015),.022,.002,.054,0,.27)
  }
  const x=-.145+u*.283,h=y+.134+.038*cos(u*n*2*PI)
  R=[x,h,.32];L=[.154+.024*u,y+.093,.471]
  box(black,...R,.021,.031,.115);box(steel,x,h-.029,.456,.006,.077,.172)
 }else if(k==='wash'){
  box(0x476474,0,y+.049,z,.388,.071,.254);box(0x80b4bc,0,y+.086,z,.348,.006,.205)
  bar(steel,[0,y,.564],[0,y+.257,.564],.014);bar(steel,[0,y+.25,.564],[0,y+.25,z],.014)
  bar(0xaddddf,[0,y+.249,z],[.008*s,y+.095,z],.008)
  R=[-.084+.022*s,y+.145+.026*r,z-.031];L=[R[0]+.167,R[1]+.007,z-.01]
  for(let i=0;i<6;i++)ball(i%2?leaf:0x95c659,R[0]+.016+.028*i,R[1],z-.015*sin(i),.027,.021,.033)
 }else if(k==='dough'){
  board(wood);ball(0xffe2aa,0,y+.043,z,.139,.026-.009*a,.063+.043*a)
  R=[-.175,y+.105,z+.074*s];L=[.175,R[1],R[2]]
  bar(wood,R,L,.019);tube(0xd99e61,0,R[1],R[2],.044,.281,0,PI/2)
 }else if(k==='bake'||k==='proof'){
  let run=.319+.162*a
  R=[-.176,y+.079,run];L=[.176,R[1],run]
  box(black,0,y+.062,run,.361,.032,.243)
  for(let i=0;i<6;i++){
    const x=(i%3-1)*.111,b=run+(i>=3?.053:-.053)
    ball(k==='proof'?0xf5daa0:0xd28a3b,x,y+.101,b,.049,.029+.01*a,.044)
    for(let j of [-1,1])bar(0xfce3ab,[x+.011*j,y+.128+.01*a,b-.023],[x+.026*j,y+.125+.01*a,b+.021],.004)
  }
  if(k==='bake'){box(black,0,y+.177,.638,.485,.046,.298);box(0xd55823,0,y+.147,.652,.389,.013,.129);steam(.13)}
 }else if(broth||/grill|fry|wok|toast|mix/.test(k)){
  const tall=broth?.172:.084,burn=k!=='mix',h=y+tall+.027
  if(burn)heat()
  tube(black,0,y+.035+tall*.5,z,.14,tall);tube(steel,0,h,z,.145,.014);tube(k==='rice'?0xf8ead1:broth?0xb87b3f:0x563c2a,0,h+.009,z,.132,.017)
  L=[.209,h-.015,.412];bar(black,[.108,h-.014,z],L,.019)
  for(let i=0;i<7;i++)ball(i%2?colour:leaf,.072*cos(i+.3*u),h+.023+(.024+.015*s)*(i%2),z+.077*sin(i+.4*u),.025,.016,.026)
  if(burn)steam(tall+.075)
  let head=[-.041+.041*s,h+.034+(k==='noodle'||k==='fry'?.091*v:.012*r),z+.048*r]
  R=[-.162+.041*s,min(wristCap,h+.132+.023*r),.316+.035*r];bar(wood,R,head,.011)
  if(k==='noodle'||k==='fry'){tube(steel,...head,.047,.024)
   for(let i=0;i<6;i++)bar(0xffd994,[head[0]-.023+i*.008,head[1]+.016,head[2]],[head[0]-.019+i*.008,h+.022,head[2]+.027],.003)}
  else if(k==='wok'||k==='grill'||k==='toast')box(steel,...head,.062,.008,.07)
  else ball(steel,...head,.035,.019,.032)
 }else if(k==='sauce'||k==='cup'){
  const h=y+.181
  R=[-.119+.073*v,h+.028*v,.392];L=[.138,y+.096,z]
  tube(k==='cup'?0xc3aa78:0x768b93,.057,y+.074,z,.084,.146);tube(k==='cup'?0xdba15e:tomato,.057,y+.143,z,.078,.026*a)
  bar(cream,[R[0]-.065,R[1]+.087,.38],R,.036);bar(tomato,R,[.012,R[1]-.039,z],.011)
  bar(0xb56638,[.012,R[1]-.039,z],[.025,y+.146,z],.004*v)
 }else if(k==='skewer'){
  board(wood);R=[-.179+.093*a,y+.1,.403];L=[.151,y+.096,.42];bar(0xefbe7c,R,[.18,y+.1,.435],.004)
  for(let j=0;j<5;j++)box(j%2?cream:tomato,.012+.03*j+.02*(1-a),y+.1,.426,.028,.04,.039)
 }else if(k==='scoop'){
  R=[-.138+.131*a,min(wristCap,y+.181+.08*v),.38];L=[.086,y+.094,.404];tube(0xb47739,...L,.037,.127)
  bar(steel,R,[R[0]+.075,R[1]-.018,.408],.009);ball(0xe6acc1,R[0]+.09,R[1]-.028,.408,.046,.046,.046)
 }else if(k==='restock'){
  R=[-.202,y+.101+.041*v,.281+.145*a];L=[.202,R[1],R[2]]
  box(0x688d8c,0,R[1]-.012,R[2],.403,.159,.246);box(cream,0,R[1]+.069,R[2],.407,.013,.25)
 }else{
  const h=y+.012;R=[-.187+.171*a,y+.107+.095*v,.371];L=[.202,y+.066,z]
  if(k==='burger'){for(let j=0;j<4;j++)tube([wood,leaf,0x6d3823,0xffaf3e][j],.072,h+.014+j*.019,z,.084,.019);ball(0xe6aa53,lerp0(-.1,.072,a),R[1],z,.085,.035,.086)}
  else{
   if(k==='pack'){box(cream,.082,h+.016,z,.246,.039,.163);for(let i=0;i<4;i++)box(i%2?leaf:colour,.002+i*.054,h+.046,z,.043,.031,.117)}
   else bowl(.084,z,h,.119,colour)
   const end=[R[0]+.098,R[1]-.027,z];bar(steel,R,end,.007);bar(steel,[R[0],R[1]-.015,.369],[end[0]-.009,end[1]-.007,z],.006);ball(colour,...end,.026,.014,.023)
  }
 }
 function lerp0(a,b,u){return a+(b-a)*u}
 const h=o.height||1.7
 const pin=at=>({at,grip:.8,reach:.099,weight:1,item:props[k]})
 let pose=G.Motions30.sample('tablet',2.6+u*.311,{height:h,sex:o.sex||'M',walk:true,targets:{R:pin(R),L:pin(L),look:[0,y+.046,.431]}})
 pose.tools=[]
 // Cook body provides the apron and toque. Food service gloves follow both palms.
 for(let p of Object.values(pose.hands)){
  const base=mix(p.wrist,p.position,.09),tip=mix(p.wrist,p.position,.84)
  bar(0xe5eeec,base,tip,.037*h/1.7);ball(0xf7fbf7,...tip,.039,.031,.04)
 }
 return {key:k,pose,parts:g.list,R,L}
}
for(let k in titles)S.extensions[k]=cell
Object.assign(S.names,titles)
G.Kitchen33={install,props,titles,cell}
})(globalThis)
