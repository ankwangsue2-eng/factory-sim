/* ci/23 + audit36_10. The owner of the actor remains the people engine. */
;(function(G){
'use strict'
const A=G.Audit36;if(!A?.on)return
const B=G.Audit37={
 rev:37,identity:()=>G.Identity36?.current,sim:()=>G.People6?.live?.sim,
 key:a=>a?.person34??a?.identity36??a?.origin37??a?.name36??a?.id,
 record(a){return B.identity()?.records.get(B.key(a))},
 visit(a,name){const r=B.record(a);if(r)B.identity().visit(r,name,A.now);A.emit('visit37',a,{place:name,person:B.key(a)})},
 actors:[],samples:[],rentals:new Map(),stays:new Map(),serial:0,
 wrap(obj,name,fn){const before=obj[name];obj[name]=function(...args){return fn(before?.bind(this),...args)}},
 free(f,p,r=.31){const n=f.nav;return !!p&&n.ids[n.grid(p[0],p[1])]>=0&&n.free(p[0],p[1],r)},
 near(f,p,r=.32,points=f.p.walk){let chosen=null,best=Infinity;for(const v of points||[]){const d=Math.hypot(v[0]-p[0],v[1]-p[1]);if(d<best&&B.free(f,v,r)){best=d;chosen=v}}return chosen},
 // Preserve the queue entry time. Unreachable places must not monopolise dispatch.
 skip(a,r,t){const m=a.failed37??=new Map(),n=(m.get(r)?.n||0)+1;m.set(r,{n,until:t+Math.min(35,3*n)})},
 // 줄 자리가 길 칸 한가운데가 아니어도 걸어서 닿으면 됨. 전에는 칸이 꼭 맞아야 해서 지하 1층 반납대 네 곳 맨 앞자리가 모두 '막힘' → 게임에서만 아무도 식판을 못 내고 의자에 남음(8분에 163명, 12/29)
 blocked(a,r,q,t){const n=a.f.nav;return a.failed37?.get(r)?.until>t||!(n.free(q[0],q[1],.24)&&n.nearest(q[0],q[1],1.25)>=0)},
 // asset-3cc41f2361193c.webp, including ten minutes of trailers.
 shows:[[600,175,158,5],[620,130,114,6],[640,145,128,6],[660,150,131,6]].map(([a,d,l,n])=>Array.from({length:n},(_,i)=>({in:a+i*d-10,start:a+i*d,feature:a+i*d+10,end:a+i*d+l,out:a+i*d+l+5}))),
 show(g,t=A.now){return B.shows[g-1]?.find(s=>t>=s.in&&t<s.out)},
 filmPhase(g,t=A.now){const s=B.show(g,t);return !s?'reset':t<s.start?'entry':t<s.feature?'trailer':t<s.end?'film':'exit'},
 families(f,p){
  const more=A.flags.get('weekend')==='1'||A.flags.get('weekend36')==='1'
  if(f.key==='6F'||more&&['B1','1F','7F','10F','11F'].includes(f.key))p.push({lead:'guest_26',hand:'guest_22',more:['guest_21'],speed:.78})
  if(f.key==='1F')p[1].rent37=true
 },
 // Never put a pram into an occupied cell. Keep the original steering controller.
 loan(a,g,S,harness,wide){
  const f=a.f,n=f.nav,at=[a.x,a.y]
  if(!g.plan.rent37||Math.hypot(a.x-281.44,a.y-15.4)>3.6||!g.kids.every(c=>Math.hypot(c.x-a.x,c.y-a.y)<1.95))return
  if(a.pram6&&a.rent37){
   if(S.time-a.rent37.at<18)return
   const k=a.pram6;n.remove(k.head);a.master=null;a.pram6=null;if(G.People40)a.route7=null;g.plan.pram=false
   B.rentals.delete(a.rent37.no);a.rent37.back=S.time;g.plan.rent37=false;g.priority37=false
   B.visit(a,'유모차 반납');return
  }
  if(!wide()(...at)||B.rentals.size>=4)return
  const yaw=a.a,L=.39*a.stature+.421
  for(let v of [.55,L,L+.3]){
    const x=a.x+v*Math.sin(yaw),z=a.y+v*Math.cos(yaw)
    if(!n.free(x,z,.43)||n.near(x,z,a,.52))return
  }
  const r=a.rent37={no:++B.serial,owner:B.key(a),at:S.time};B.rentals.set(r.no,r)
  g.plan.pram=true;g.plan.hand=null;harness(a,yaw);B.visit(a,'유모차 대여')
 }
}
let syncing=false
B.wrap(A,'seek',(old,t,reset=true)=>{
 if(syncing)return false
 const m=typeof t==='string'?A.convert(t):t
 if(!Number.isFinite(m)||m<0||m>=1680)return false
 syncing=true
 try{
  if(G.Day33?.seek&&G.Day33.minute!==m)G.Day33.seek(m)
  if(reset){B.rentals.clear();B.stays.clear()}
  return old(t,reset)
 }finally{syncing=false}
})
B.wrap(A,'centerList',(old,f,w,t,list)=>{
 if(f>3)return old(f,w,t,list)
 if(A.now<589||A.now>=1546)return []
 return list.filter(o=>{
  const g=o.g||o.r?.group
  if(!g||g>4||o.r?.role!=='guest')return true
  const s=B.show(g);if(!s)return false
  if(!o.r?.sitting36)return true
  const offset=((o.id*31)%97)/97
  return A.now>=s.in+offset*10&&A.now<s.end+offset*4.7
 })
})
B.wrap(A,'assign',(old,f,active)=>{
 old(f,active)
 for(const h of f.hosts||[])if(h.duty36?.includes('방재')&&h.agent){h.agent.security37=true;h.agent.watch37={camera:0,log:[],next:0}}
})
B.wrap(A,'entry36',(old,a)=>{
 a.origin37='street-'+a.id+'-'+(++B.serial)
 B.visit(a,'정문');return old(a)
})
B.wrap(A,'keep',(old,a,f,p)=>{
 const r=B.record(a),bags=a.hasBag
 if(!a.transit)return false
 if(r){B.identity().tag(r,a);B.visit(a,f.key)}
 else old(a,f,p)
 a.hasBag=!!(bags||a.carry6?.length)
 return true
})
B.wrap(A,'familySpot',(old,f,g)=>{
 if(g.plan.rent37){
  if(!g.desk37){
   let p=B.near(f,[281.44,15.4],.8)
   if(p&&Math.hypot(p[0]-281.44,p[1]-15.4)<3.5)g.desk37=p.slice()
  }
  if(g.desk37){
   const back=g.lead.rent37&&B.sim()?.clock-g.lead.rent37.at>30
   g.priority37=!!back||!g.lead.rent37&&((g.tries37=(g.tries37||0)+1)<=4)
   if(g.priority37)return [g.desk37]
   if(g.plan.pram)return []
  }
 }
 if(f.key==='6F'&&!g.plan.pram)return g.spots37??=old(f,g).filter(p=>B.free(f,p))
 return old(f,g)
})
B.wrap(A,'atFamily',(old,a,f,S,harness,wide)=>{
 const g=a.fam6
 if(g.plan.rent37)B.loan(a,g,S,harness,wide)
 if(f.key!=='6F')return old(a,f)
 if(Math.hypot(a.x-319,a.y-12)>4.3)return
 for(const [j,c] of g.kids.entries())if((j||!g.plan.hand)&&Math.hypot(c.x-a.x,c.y-a.y)<=1.6){
  G.PLAY6?.start(c,'lowShelf',S.time);B.visit(c,'보호자와 놀이대')
 }
})
A.observers.push(()=>{
 const sim=B.sim();if(!sim)return
 for(const f of Object.values(sim.frames))for(const h of f.hosts||[]){
  const w=h.agent?.watch37
  if(!w||sim.clock<w.next)continue
  w.next=sim.clock+4;w.camera=(w.camera+1)%6
  const kind=A.requests.get(f.key)
  if(kind&&kind!==w.previous){w.log.push({kind,at:A.now,desk:h.duty36});if(w.log.length>36)w.log.shift()}
  w.previous=kind
 }
})
})(globalThis)
