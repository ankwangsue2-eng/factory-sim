function makeWest(){
 const B=westWorkshop('lounge'),A=B
 const tags=game.fvw.filter(q=>q.ya==null&&((Math.abs(q.x-267.9)<.01&&Math.abs(q.z+36.3)<.01)||(Math.abs(q.z+44.6)<.1&&Math.abs(q.x-275)<2)))
 const tag=(x,z)=>tags.slice().sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0].v
 const dir=.27,pram=[274.76,-41.34],cart=A.local(pram[0],.012,pram[1],dir)
 const totals={},measure=(k,fn)=>{
  const n=()=>B.count()
  const a=n();fn();totals[k]=n()-a
 }
 B.fixture={}
 for(let k of ['box','glow'])B.fixture[k]=(...args)=>B.cladding(0,()=>B[k](...args))
 measure('wall',()=>B.cladding(tag(268,-36.3),westWall))
 measure('side',()=>B.cladding(tag(275.25,-44.6),westSide))
 measure('garden',()=>westGarden(B))
 measure('pram',()=>westPram(cart))
 measure('details',()=>westDetails(B))
 let cast=null
 measure('guests',()=>{cast=westPeople(A,cart)})
 totals.wardrobe=cast.report.walkCost
 totals.casters=B.shadowCost()
 const finish=westStone(B,B.build());totals.stone=finish.geometry.index.count/3
 totals.gross=Object.entries(totals).reduce((a,[k,b])=>k==='casters'?a:a+b,0)
 if(totals.gross>40000)throw Error('B5-04 triangle limit '+totals.gross)
 const poses=[]
 const survey=()=>{
  const n=game.nav,ss=cast.report.lanes.filter(Boolean)
  const invalid=[],p=cast.report.people.map(o=>[o.origin[0],o.origin[2],o.role])
  p.push([pram[0],pram[1],'pushchair'])
  let count=0,toGuest=Infinity,toWalker=Infinity,toSeat=Infinity,toPot=Infinity
  const point=(x,z)=>n.code[Math.floor((z-n.z0)/n.cs)*n.W+Math.floor((x-n.x0)/n.cs)]
  const dist=(x,z,X,Z,w,d)=>Math.hypot(Math.max(0,Math.abs(x-X)-w),Math.max(0,Math.abs(z-Z)-d))
  for(const [x,z,len,r,,id] of ss){
   for(let k=0;k<=Math.ceil(len*40);k++){
    const y=z+Math.min(k/40,len)*Math.cos(r)
    for(const dx of [-.22,0,.22]){
     const value=point(x+dx,y);count++
     if(![2,6,7,8].includes(value)&&invalid.length<15)invalid.push([id,x+dx,y,value])
    }
    for(const [X,Z] of p)toGuest=Math.min(toGuest,Math.hypot(x-X,y-Z))
    for(const [X,Z,m,b,,j] of ss)if(j!==id)toWalker=Math.min(toWalker,dist(x,y,X,Z+m*Math.cos(b)*.5,0,m*.5))
    for(const s of DEPT_PARK.FURN[LEVEL])if(s.k==='bench'&&s.x<273&&s.z< -31&&s.z> -42)
     toSeat=Math.min(toSeat,dist(x,y,s.x,s.z,.211,.90))
    for(const [X,Z] of [[271.625,-38.775],[271.625,-35.975],[268.45,-40.65],[268.44,-31.40],[276.25,-44.03]])
     toPot=Math.min(toPot,Math.hypot(x-X,y-Z)-.30)
   }
  }
  const linked=cast.report.links.every(v=>v.gapM<1e-6)
  return {count,invalid,toGuest,toWalker,toSeat,toPot,linked,pass:!invalid.length&&linked&&Math.min(toGuest,toWalker)>=.6&&Math.min(toSeat,toPot)>=.3}
 }
 return {
  move(i,q,t,walk){
   cast.move(i,q,t,walk,poses)
  },
  inspect:()=>({totals,tags,poses,survey:survey(),guests:cast.report,
   furniture:DEPT_PARK.FURN[LEVEL].filter(a=>a.x<277&&a.x>267&&a.z<-31&&a.z>-45),
   door:doors.filter(d=>d.k==='auto').map(d=>d.sensors),routes:routes.slice(0,12)})
 }
}
