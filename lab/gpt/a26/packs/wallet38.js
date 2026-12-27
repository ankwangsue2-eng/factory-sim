/* 38A3 · 빠5. One record, two people, one visible wallet. */
;(function(G){
'use strict'
const query=new URLSearchParams(G.location?.search||'')
if(query.get('wallet38')==='0')return
const {sin,cos,atan2,hypot,min,max,abs,PI}=Math
// Three real right-finger vertices at 68% grip. Local bone coordinates, metres.
const fingers={"brand":[[0.030925,0.0820825,-0.0086825],[0.0308475,0.084185,-0.00202],[0.0309275,0.0826125,0.011295]],"cinema":[[0.030925,0.0820825,-0.0086825],[0.0308475,0.084185,-0.00202],[0.0309275,0.0826125,0.011295]],"clean":[[0.030925,0.0820825,-0.0086825],[0.0308475,0.084185,-0.00202],[0.0309275,0.0826125,0.011295]],"cook":[[0.0351775,0.08201,-0.0139675],[0.032885,0.091675,-0.0007925],[0.0314875,0.0865625,0.0120025]],"desk":[[0.030925,0.0820825,-0.0086825],[0.0308475,0.084185,-0.00202],[0.0309275,0.0826125,0.011295]],"guest_01":[[0.030925,0.0820825,-0.0086825],[0.0308475,0.084185,-0.00202],[0.0309275,0.0826125,0.011295]],"guest_02":[[0.0351775,0.08201,-0.0139675],[0.032885,0.091675,-0.0007925],[0.0314875,0.0865625,0.0120025]],"guest_03":[[0.030925,0.0820825,-0.0086825],[0.0308475,0.084185,-0.00202],[0.0309275,0.0826125,0.011295]],"guest_04":[[0.0351775,0.08201,-0.0139675],[0.032885,0.091675,-0.0007925],[0.0314875,0.0865625,0.0120025]],"guest_05":[[0.030925,0.0820825,-0.0086825],[0.0308475,0.084185,-0.00202],[0.0309275,0.0826125,0.011295]],"guest_06":[[0.030925,0.0820825,-0.0086825],[0.0308475,0.084185,-0.00202],[0.0309275,0.0826125,0.011295]],"guest_07":[[0.0351775,0.08201,-0.0139675],[0.032885,0.091675,-0.0007925],[0.0314875,0.0865625,0.0120025]],"guest_08":[[0.0351775,0.08201,-0.0139675],[0.032885,0.091675,-0.0007925],[0.0314875,0.0865625,0.0120025]],"guest_09":[[0.030925,0.0820825,-0.0086825],[0.0308475,0.084185,-0.00202],[0.0309275,0.0826125,0.011295]],"guest_10":[[0.0351775,0.08201,-0.0139675],[0.032885,0.091675,-0.0007925],[0.0314875,0.0865625,0.0120025]],"guest_11":[[0.03296,0.0795775,-0.0076325],[0.0296725,0.0875975,-0.001785],[0.036505,0.07963,0.0094575]],"guest_12":[[0.0351775,0.08201,-0.0139675],[0.032885,0.091675,-0.0007925],[0.0314875,0.0865625,0.0120025]],"guest_13":[[0.030925,0.0820825,-0.0086825],[0.0308475,0.084185,-0.00202],[0.0309275,0.0826125,0.011295]],"guest_14":[[0.0351775,0.08201,-0.0139675],[0.032885,0.091675,-0.0007925],[0.0314875,0.0865625,0.0120025]],"guest_15":[[0.030925,0.0820825,-0.0086825],[0.0308475,0.084185,-0.00202],[0.0309275,0.0826125,0.011295]],"guest_16":[[0.0351775,0.08201,-0.0139675],[0.032885,0.091675,-0.0007925],[0.0314875,0.0865625,0.0120025]],"guest_17":[[0.030925,0.0820825,-0.0086825],[0.0308475,0.084185,-0.00202],[0.0309275,0.0826125,0.011295]],"guest_18":[[0.0351775,0.08201,-0.0139675],[0.032885,0.091675,-0.0007925],[0.0314875,0.0865625,0.0120025]],"guest_19":[[0.030925,0.0820825,-0.0086825],[0.0308475,0.084185,-0.00202],[0.0309275,0.0826125,0.011295]],"guest_20":[[0.0351775,0.08201,-0.0139675],[0.032885,0.091675,-0.0007925],[0.0314875,0.0865625,0.0120025]],"guest_21":[[0.02575,0.0827575,-0.015855],[0.034435,0.08671,-0.0007275],[0.033455,0.0842775,0.015015]],"guest_22":[[0.025875,0.0827575,-0.015855],[0.034645,0.08671,-0.0007275],[0.033685,0.0842775,0.015015]],"guest_23":[[0.025395,0.0827575,-0.015855],[0.0339325,0.08671,-0.0007275],[0.0330375,0.0842775,0.015015]],"guest_24":[[0.025875,0.0827575,-0.015855],[0.034645,0.08671,-0.0007275],[0.033685,0.0842775,0.015015]],"guest_26":[[0.0316575,0.0820825,-0.0086825],[0.0316225,0.084185,-0.00202],[0.03168,0.0826125,0.011295]],"guest_27":[[0.034365,0.08201,-0.0139675],[0.0321525,0.091675,-0.0007925],[0.0308175,0.0865625,0.0120025]],"office":[[0.030925,0.0820825,-0.0086825],[0.0308475,0.084185,-0.00202],[0.0309275,0.0826125,0.011295]],"parking":[[0.0351775,0.08201,-0.0139675],[0.032885,0.091675,-0.0007925],[0.0314875,0.0865625,0.0120025]],"security":[[0.0351775,0.08201,-0.0139675],[0.032885,0.091675,-0.0007925],[0.0314875,0.0865625,0.0120025]],"tech":[[0.0351775,0.08201,-0.0139675],[0.032885,0.091675,-0.0007925],[0.0314875,0.0865625,0.0120025]],"valet":[[0.0351775,0.08201,-0.0139675],[0.032885,0.091675,-0.0007925],[0.0314875,0.0865625,0.0120025]]}
const claims=new WeakMap(),cases=new WeakMap(),receipts=[],visuals=new WeakMap(),sessions=new Set()
const clamp=x=>max(0,min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const apart=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const eligible=a=>a&&a.role==='guest'&&!a.kid6&&!a.host6&&!a.fam6&&!a.party29&&!a.wc33&&!a.s&&!a.pair&&!a.cart7&&!a.basket7&&!a.hand7&&!a.hands7&&!a.carrying&&!a.moment17&&!a.play6&&!a.hasBag&&!a.wallet38&&!a.recover38&&!a.pram6&&!a.wheel36&&!a.errand36&&!a.touch7&&a.home36==null
let serial=0
function report(a,h){
 const f=a?.f
 if(!f||f.key!=='1F'||!eligible(a)||cases.get(f)||G.Audit36?.drill)return false
 h=h||f.hosts.find(q=>q.duty36==='고객센터')
 if(!h?.agent||h.agent.f!==f||h.agent.recover38||h.duty36!=='고객센터')return false
 const ticket=Object.freeze({id:a.id,floor:f.key,serial:'C'+(++serial)})
 const r={owner:h.agent,reporter:a,ticket,serial:ticket.serial,step:2,desk:h,owned38:true}
 cases.set(f,r);claims.set(a,ticket);h.agent.recover38=r
 G.Audit36?.emit('found38',a,{serial:r.serial})
 return r
}
function match(r,a){
 return !!r&&r.reporter===a&&r.ticket===claims.get(a)&&r.ticket.id===a.id&&
  a.f===r.desk.agent.f&&r.step===2&&r.owner===r.desk.agent&&cases.get(a.f)===r
}
function reserve(h,t,active,go,stop,release){
 const a=h.agent,f=a.f
 if(h.duty36!=='고객센터'||G.Audit38?.registerLoss||h.guest||h.busy36||a.wallet38||G.Audit36?.leave?.(f)||G.Audit36?.drill)return false
 const nx=h.to[0],nz=h.to[1]
 if(!f.nav.free(nx,nz,.27))return false
 let r=cases.get(f)
 if(r&&(!match(r,r.reporter)||!active.includes(r.reporter))){
  if(r.owner.recover38===r)r.owner.recover38=null
  claims.delete(r.reporter);cases.delete(f);r=null
 }
 const ok=b=>b.f===f&&b.state==='stroll'&&eligible(b)&&hypot(b.x-nx,b.y-nz)<9&&
  (!f.nav.part||f.nav.same(b.x,b.y,h.to))&&!f.nav.near(nx,nz,b,.60)
 if(!r&&(!h.next38||t>=h.next38)){
  const b=active.filter(ok).sort((i,j)=>hypot(i.x-nx,i.y-nz)-hypot(j.x-nx,j.y-nz))[0]
  if(b)r=report(b,h)
 }
 if(!r||!ok(r.reporter)||r.desk!==h)return false
 const b=r.reporter
 release(b);b.record=null;b.host6=h;h.guest=b;h.does='wallet38'
 go(b,'hostTo',h.to);stop(a,'ready',10,1.25)
 return true
}
function begin(r,a,b,t,check,done){
 if(!a||!b||a.kid6||b.kid6||a===b||!r?.ticket||r.owner!==a||a.wallet38||b.wallet38||!check()||!Number.isFinite(t))return false
 const d=hypot(b.x-a.x,b.y-a.y)
 if(!(d>=.60&&d<=1.17)||a.f!==b.f)return false
 for(const old of sessions)if(old.a.f?.key===a.f?.key&&old.a.f!==a.f)close(old)
 const w={r,a,b,start:t,ticket:r.ticket,check,done,n:0,prev:-Infinity,at:null}
 a.wallet38=b.wallet38=w;sessions.add(w)
 a.a=atan2(b.x-a.x,b.y-a.y);b.a=a.a+PI
 return w
}
function meet(h,b,t,stop){
 if(h.does!=='wallet38')return false
 const r=cases.get(b.f),a=h.agent
 b.host6=null
 if(!match(r,b)||G.Audit36?.drill||!begin(r,a,b,t,()=>match(r,b),()=>{
  claims.delete(b);cases.delete(b.f);r.step=3;h.next38=t+300
  G.Audit36?.emit('claim38',b,{serial:r.serial})
 })){stop(b,'view',10,.8);return true}
 stop(a,'ready',10,3.4);stop(b,'view',10,3.4);return true
}
function close(w){
 for(const a of [w.a,w.b])if(a.wallet38===w)a.wallet38=null
 sessions.delete(w)
}
function expire(t,f){
 for(const w of sessions)if(w.a.f===f&&(t-w.start>3.18||w.a.f!==w.b.f||G.Audit36?.drill))close(w)
}
function fresh(w,t){
 return w.r.owner===w.a&&w.ticket===w.r.ticket&&w.a.wallet38===w&&w.b.wallet38===w&&
 w.a.f===w.b.f&&w.check()&&!G.Audit36?.drill&&t>=w.start&&t-w.start<=2.32
}
function prove(w,t,L,R,p){
 if(w.at!==null||!fresh(w,t)||!Number.isFinite(t)||t<=w.prev)return false
 const q=w.last
 if(t-w.prev>.15||q&&apart(q,p)>.04)w.n=0
 w.prev=t;w.last=p.slice()
 if(L?.agent!==w.a||R?.agent!==w.b||L.t!==t||R.t!==t||!(L.err<=.02&&R.err<=.02)||!p.every(Number.isFinite)){
  w.n=0;return false
 }
 if(++w.n<2)return false
 w.r.owner=w.b;w.a.recover38=null;w.b.recover38=w.r;w.at=t
 const row={serial:w.r.serial,from:w.a.id,to:w.b.id,at:t,p:p.slice(),mm:[L.err*1000,R.err*1000],tips:[L.point,R.point]}
 receipts.push(row);if(receipts.length>64)receipts.shift()
 w.done(row);return true
}
function wallet(T){
 const v=new T.Group();v.name='custody38'
 function add(x,y,z,s,h,d,c){
  const q=new T.Mesh(new T.BoxGeometry(s,h,d),new T.MeshBasicMaterial({color:c}))
  q.material.color.convertSRGBToLinear();q.position.set(x,y,z);v.add(q)
 }
 add(0,0,0,.124,.079,.032,0x753b27)
 add(0,.011,0,.122,.050,.033,0xa65d37)
 add(0,-.012,0,.122,.003,.034,0xf1c477)
 add(0,-.007,0,.021,.020,.035,0x713620)
 add(0,-.007,0,.008,.008,.036,0xefbe65)
 return v
}
function paint(T,group,list,t,B,stride,per,hand7){
 let v=visuals.get(group)
 if(v)v.visible=false
 const row=a=>a&&list[a.row6]===a?a.row6:-1
 const tx=(i,q,u)=>[0,4,8].map(k=>{
  const o=stride*i+12*q+k
  return B[o]*u[0]+B[o+1]*u[1]+B[o+2]*u[2]+B[o+3]
 })
 if(!sessions.size)return
 const visited=new Set()
 for(const lead of list){
  const w=lead.wallet38
  if(!w||visited.has(w))continue
  visited.add(w)
  const {a,b,r}=w,l=row(a),j=row(b),age=t-w.start
  if(age>3.18||age<-.26||a.f!==b.f||G.Audit36?.drill){close(w);continue}
  if(l<0||j<0){w.n=0;continue}
  const yaw=atan2(b.rx-a.rx,b.ry-a.ry),dx=cos(yaw),dz=-sin(yaw)
  const A=tx(l,22,[0,0,0]),C=tx(j,22,[0,0,0])
  const p=[(a.rx+b.rx)/2,min(A[1],C[1])-.195,(a.ry+b.ry)/2]
  const on=smooth((age-.13)/.83),off=smooth((age-(w.at===null?2.32:w.at-w.start+.32))/.77)
  const weight=on*(1-off)
  function arm(actor,i,side){
   const q=[p[0]+side*.062*dx,p[1],p[2]+side*.062*dz]
   const k=i*stride+9*12,old=B.slice(k,k+36),o=i*24
   const u=yaw+(side>0?PI:0)
   hand7(actor,i,0,q,[sin(u+.25),.04,cos(u+.25)],[cos(u),0,-sin(u)],.68*weight)
   for(let m=0;m<36;m++)B[k+m]=old[m]+(B[k+m]-old[m])*weight
   per[o+3]*=1-weight;per[o+23]*=1-weight;per[o+6]+=(.68-per[o+6])*weight
   const point=tx(i,11,[.03,.082/.137,0])
   let err=Infinity,tip=null
   if(weight>=1&&fingers[actor.body6]){
    for(const [x,y,z] of fingers[actor.body6]){
     const world=tx(i,11,[x*per[o+1],y/.137,z]),e=apart(world,q)
     if(e<err){err=e;tip=world}
    }
   }
   return {agent:actor,t,point:tip,err,grip:point,edge:q}
  }
  const L=arm(a,l,-1),R=arm(b,j,1),holder=r.owner===a?L:R,side=r.owner===a?-1:1
  // Follow the actual grasp on entry and exit. At contact the wallet is shared.
  const handCenter=[holder.grip[0]-side*.062*dx,holder.grip[1],holder.grip[2]-side*.062*dz]
  const center=p.map((y,k)=>handCenter[k]+(y-handCenter[k])*weight)
  if(!v){v=wallet(T);visuals.set(group,v);group.add(v)}
  v.position.set(...center);v.rotation.y=yaw;v.visible=true
  w.view={t,weight,center,yaw,edges:[L.edge,R.edge],tips:[L.point,R.point],errors:[L.err,R.err].map(q=>Number.isFinite(q)?q:null)}
  if(age>=.96&&age<=2.32&&w.at===null)prove(w,t,L,R,center)
  break
 }
}
G.Wallet38={report,begin,reserve,meet,expire,paint,receipts,close,
 record:f=>cases.get(f),owns:match,abort:f=>{for(const w of sessions)if(w.a.f===f)close(w)}}
})(globalThis)
