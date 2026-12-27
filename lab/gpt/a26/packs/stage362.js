// 같은 staffBatch의 관절 행렬과 Cinema6의 원래 소품을 쓴다. 관객과 물건을 별도 시간으로 재생하지 않는다.
;(function(G){
'use strict'
const {sin,cos,PI,min,max,abs,hypot,atan2}=Math
const ease=x=>(x=max(0,min(1,x)),x*x*(3-2*x)),mix=(a,b,u)=>a+(b-a)*u
const pin=at=>({at,weight:1,reach:.12})
const hues=[1,2,3,4,5,7,9,10]
function carry(q,sex='M'){
 let u=q.c==='인수'?ease(q.u):q.c==='인도'?ease(1-q.u):1
 const x=.194,z=.415-.103*u,y=.907+.101*u,M=G.Motions30
 let clip=G.Night36.actions['조리'].clip
 return M.sample(clip,M.info[clip].duration*.55,{sex,height:1.70,walk:true,targets:{L:pin([x,y,z]),R:pin([-x,y,z]),look:[0,1.19,1.4]}})
}
function view(A,T,bodies){
 const B=A.night362,F=B.screen,C=G.Cinema6
 const parts=C.fittings(T,120),p=G.Supply33.view(T,bodies),shape=G.Supply33.shapes
 bodies.add(parts.root)
 const old=new Set
 for(let g of A.journey?.groups||[])if(g.visits?.includes('cinema')||g.visits?.length===1&&g.visits[0]==='show')for(let q of g.members)old.add(q.id)
 const cargo=[]
 for(let {rows,r,a} of B.plans){
   let transfer=rows.findIndex(v=>v[2]==='인수'),end=rows.findIndex(v=>v[2]==='인도')
   if(transfer<0||end<0)continue
   let v=rows[transfer],w=rows[end];cargo.push({id:r.id,t0:rows[transfer-1]?.[0]||a,t1:w[0],v,w})
 }
 function collect(k,m,list,h,Ctx){
  for(let i=list.length-1;i>=0;i--)if(old.has(list[i].id))list.splice(i,1)
  if(!['B2','B1','1F','2F','3F','13F'].includes(k))return
  const frames=F.preview(k,m,Ctx)
  for(let o of frames){
   const role=o.r.role,staff=role!=='guest',body=staff?role==='cleaner'?'clean':role==='seller'?'cinema':'brand':'guest_'+String(o.r.washroom==='F'?[1,3,5,9][o.g-1]||1:hues[o.id%8]).padStart(2,'0')
   const elev=o.floor==='1F'?o.h-h:o.h
   list.push({id:o.id,body,staff,act:o.sit>.9?'film':'view',walk:o.speed>0,x:o.x+260,z:18-o.y,yaw:o.yaw,lift:elev,screen362:o})
  }
 }
 function pose(draw,h,m){
  for(let a of draw){
   let q=a.trip33,o=q?.screen362
   if(q?.move362){
     if(q.walk){a.phase=q.path362/1.225%1;a.speed=q.speed362}
     if(q.sitting)a.seatH=.45
   }
   if(!o)continue
   C.direct(a,o,m*60,o.floor==='1F'?h:0,a.screenHeight)
   if(o.k==='clap'||o.k==='present'){
    let t=m*60,w=o.k==='clap'?.111*(1+cos(t*13))*.5:.089
    a.hold6=[-1,1].map(s=>({k:1,wrist:[s*(.062+w),o.k==='clap'?.884:1.11,.28+.042*sin(t*3+s)],dir:[-s*.44,.2,.87]}))
    a.attention.pitch=o.k==='clap'?-.08:.08*sin(t*2)
   }
   if(o.k==='serve'){
    let u=o.u,x=.196-.086*ease(u*3),z=.334+.153*ease(u*2)
    a.hold6=[{k:1,wrist:[-x,1.066+.11*sin(u*PI*2),z],dir:[.2,.05,.97]},null]
   }
   if(o.k==='scan'&&!o.item){
     a.hold6=[{k:1,wrist:[-.12,1.04,.35],dir:[.4,.24,.88]},null];a.assets=[['ticket',0]]
   }
  }
 }
 function box(q,pos,theta,width=.388){
   let s=shape(),c=q===236?0x335e69:0x965b41
   s.box(c,0,-.057,0,width-.032,.196,.293)
   s.box(0xe0daca,0,.048,0,width-.022,.032,.302)
   s.box(0x2a3540,0,-.056,.149,.102,.053,.009)
   for(let j of [-1,1]){s.bar(0x242e37,[j*width/2,0,-.067],[j*width/2,0,.067],.012)
    for(let d of [-1,1])s.box(c,j*(width/2-.008),-.022,d*.067,.034,.054,.02)}
   p.add(s.list,pos,theta)
 }
 const hand=(M,j,i)=>{const k=j*288+(i?14:11)*12;return [0,4,8].map(z=>M[k+z+3]+M[k+z+1]*.614)}
 function draw(k,m,batch,draw,h,visible){
  parts.reset();p.start()
  const time=m*60,orders=new Map()
  for(let j=0;j<draw.length;j++){
    let a=draw[j],q=a.trip33,o=q?.screen362
    if(q?.meta362?.crate&&q.k!=='EV'){
     let v=carry(q,G.STAFF6_DATA?.models?.[a.body6]?.sex||'M')
     const pos=[q.x,h+q.lift,q.z]
     G.Motions30.write(batch,j,v,pos,q.yaw,a,1,!!q.walk)
     let x=v.hands.R.contact,y=v.hands.L.contact,b=x.map((e,i)=>(e+y[i])/2),w=hypot(y[0]-x[0],y[2]-x[2])
     box(q.staffId,[pos[0]+b[0]*cos(q.yaw)+b[2]*sin(q.yaw),pos[1]+b[1],pos[2]+b[2]*cos(q.yaw)-b[0]*sin(q.yaw)],q.yaw-atan2(y[2]-x[2],y[0]-x[0]),w)
    }
    if(!o)continue
    if(o.order){let d=orders.get(o.order)||{};d[o.r.role]=j;orders.set(o.order,d)}
    for(let [v,i,rest] of a.assets){
      if(v==='pop'&&o.k==='receive')continue
      parts.place(v,batch.matrices,j,i,a.ra,h+a.lift6,rest&&a)
    }
  }
  for(let x of cargo){
    for(let [station,stock] of [[x.v,time<x.t0],[x.w,time>=x.t1]]){
     if(station[1]!==k)continue
     let [X,Z]=B.D.store[station[3]][0],a=station[4],u=X+.415*sin(a),v=Z+.415*cos(a)
     let s=shape();s.box(0x859292,0,.735,0,.45,.032,.354)
     for(let i of [-1,1])for(let j of [-1,1])s.box(0x425862,i*.184,.365,j*.136,.023,.73,.023)
     if(x.id===236)p.add(s.list,[u,h,v],a)
     if(stock&&(x.id===236?time<cargo.find(q=>q.id===232).t0:time>=x.t1))box(x.id,[u,h+.907,v],a)
    }
  }
  for(let [order,index] of orders){
    const x=order.lane?28.96:24.8,start=order.a,end=order.end,u=ease((time-start)/(order.b-start)),slide=ease((time-order.b)/(end-order.b))
    const g=shape(),a=index.seller==null?[315.88,1.088,18-x-.17]:hand(batch.matrices,index.seller,0),b=index.guest==null?[314.73,1.048,18-x-.217]:hand(batch.matrices,index.guest,1)
    const t=ease((u-.64)/.36),xyz=a.map((v,i)=>mix(mix(v,[315.42,1.077,18-x-.217][i],t),b[i],slide))
    // 대기 줄에서 컵을 꺼내 한 통을 채운 뒤 같은 통을 카운터 위로 밀어 보낸다.
    const M=new Float32Array(288)
    for(let i=0;i<3;i++)M[14*12+i*4+3]=xyz[i]
    if(u>=.64)parts.place('pop',M,0,1,mix(-PI/2,PI/2,slide))
    else {
     g.tube(0xb2473f,0,0,0,.082,.16)
     g.tube(0xffedcc,0,.07,0,.087,.013)
     for(let n=0;n<16;n++){
      let w=n*2.4,r=.0185*Math.sqrt(n),drop=ease((u*24-n)/2)
      if(drop>0)g.ball(0xffd178,r*sin(w),.30-.2*drop,r*cos(w),.021,.018,.02)
     }
     p.add(g.list,xyz,0)
    }
  }
  p.end()
 }
 return {collect,pose,draw,dispose(){p.dispose();parts.clear();bodies.remove(parts.root)}}
}
G.Stage362={view,carry}
})(globalThis)
