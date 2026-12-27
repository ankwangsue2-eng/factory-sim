;(function(G){
'use strict'
const E=G.Audit38,A=G.Audit36
if(!E)return
const {cos,sin,abs,min,max,hypot}=Math
const clamp=t=>min(1,max(0,t))
const point=(x,z,x0,z0,x1,z1)=>{
 const a=x1-x0,b=z1-z0,u=clamp(((x-x0)*a+(z-z0)*b)/(a*a+b*b||1))
 return hypot(x-x0-u*a,z-z0-u*b)
}
// Distance between two closed segments including an interior crossing.
E.gap=(x,z,u,v,a,b,c,d)=>{
 const i=u-x,j=v-z,k=c-a,l=d-b,det=i*l-j*k
 if(abs(det)>1e-12){
  const p=((a-x)*l-(b-z)*k)/det,q=((a-x)*j-(b-z)*i)/det
  if(p>=0&&p<=1&&q>=0&&q<=1)return 0
 }
 return min(point(x,z,a,b,c,d),point(u,v,a,b,c,d),point(a,b,x,z,u,v),point(c,d,x,z,u,v))
}
E.queueStep=(a,x,z)=>{
 // 휠체어 본인은 이동 후보마다 inBounds에서 검사한다. 여기서는 다가오는 사람 차례다.
 const room=A.wheel43?.(a.f)
 if(room&&!a.wheel36&&G.Audit37?.wheelStep43?.(a,x,z,room)===false)return false
 // 11F café only. A tray projects 40 cm beyond its carrier while turning
 // behind a payer. Patrols can cross here even when the queue is empty.
 if(a.f?.key==='11F'&&!a.wc33&&!a.ride6&&!A?.drill&&
    (a.role==='guest'&&a.tray||a.role==='patrol'&&a.state==='stroll')){
  const b=a.f.nav.near(x,z,a,.82),carrier=a.tray?a:b
  const front=carrier?.eatery6?.queue?.[0]
  if(b&&carrier?.tray&&carrier.role==='guest'&&front&&
     hypot(carrier.x-front[0],carrier.y-front[1])<2.1&&
     (b.role==='guest'||b.role==='patrol'||b.role==='cash')){
   // Permit a step away from someone who is already inside the margin.
   const gap=hypot(a.x-b.x,a.y-b.y)
   return point(b.x,b.y,a.x,a.y,x,z)+1e-6>=min(.76,gap)
  }
 }
 if(a.role!=='server'||!a.f||a.wc33||a.ride6||A.drill)return true
 const from=a.x,to=a.y,margin=a.tray8?.68:.59
 for(const s of a.f.shops||[]){
  const n=min(s.queue?.length||0,(s.fifo?.length||0)+(s.order?1:0))
  for(let j=0;j<n;j++){
   const [u,v]=s.queue[j],[p,q]=s.queue[min(j+1,n-1)]
   if(max(x,from)<min(u,p)-1||min(x,from)>max(u,p)+1||max(z,to)<min(v,q)-1||min(z,to)>max(v,q)+1)continue
   const r=point(from,to,u,v,p,q)
   if(r<margin){
    if(point(x,z,u,v,p,q)+1e-6<r||E.gap(from,to,x,z,u,v,p,q)<r-.003)return false
   }else if(E.gap(from,to,x,z,u,v,p,q)<margin)return false
  }
 }
 return true
}
E.bowls={"tray":[-0.21501,-0.05801,0.21501,0.22999],"dish_gomtang":[-0.13114,-0.01505,0.04516,0.16304],"dish_kalguksu":[-0.13715,-0.02113,0.05116,0.16912],"dish_ramen":[-0.13715,-0.02113,0.05116,0.16912],"dish_jajang":[-0.13715,-0.02113,0.05116,0.16912],"dish_jjamppong":[-0.13715,-0.02113,0.05116,0.16912],"dish_pho":[-0.13114,-0.01505,0.04516,0.16304],"dish_grill":[-0.14718,-0.03124,0.06116,0.17927],"dish_donkatsu":[-0.14718,-0.03124,0.06116,0.17927],"dish_naengmyeon":[-0.13715,-0.02113,0.05116,0.16912],"dish_tteokbokki":[-0.14718,-0.03124,0.06116,0.17927],"dish_gimbap":[-0.14718,-0.03124,0.06116,0.17927],"dish_burger":[-0.14718,-0.03124,0.06116,0.17927],"dish_sushi":[-0.14718,-0.03124,0.06116,0.17927],"dish_dimsum":[-0.14718,-0.03124,0.06116,0.17927],"dish_pasta":[-0.14718,-0.03124,0.06116,0.17927],"dish_pizza":[-0.14792,-0.03201,0.06193,0.18],"dish_sotbap":[-0.14718,-0.03124,0.06116,0.17927],"dish_cake":[-0.14718,-0.03124,0.06116,0.17927],"dish_skewers":[-0.13821,-0.02358,0.05219,0.17161],"dish_skewers_1":[-0.13821,-0.02358,0.05219,0.17161],"dish_skewers_2":[-0.13821,-0.02358,0.05219,0.17161],"dish_skewers_3":[-0.13821,-0.02358,0.05219,0.17161],"dish_bibimbap":[-0.1396,-0.0226,0.05361,0.17059],"dish_bibimbap_1":[-0.1396,-0.0226,0.05361,0.17059],"dish_bibimbap_2":[-0.1396,-0.0226,0.05361,0.17059],"dish_bibimbap_3":[-0.1396,-0.0226,0.05361,0.17059]}
// Include the resting water glass and spoon offsets used by table6.
const bounds=name=>{
 const b=E.bowls[name]||[-.166,-.05,.10,.206]
 return name==='tray'?b:[b[0],min(b[1],.06259),max(b[2],.24562),max(b[3],.14141)]
}
function rect(q,k,d){
 const [x,z,a]=q,cs=cos(a),sn=sin(a),[l,n,r,h]=bounds(k)
 return [x+sn*(d+(n+h)*.5)+cs*(l+r)*.5,z+cs*(d+(n+h)*.5)-sn*(l+r)*.5,cs,sn,(r-l)/2,(h-n)/2]
}
function apart(a,b){
 let gap=-1e3
 for(const c of [a,b])for(const sign of [-1,1]){
  const x=sign===1?c[2]:c[3],z=sign===1?-c[3]:c[2]
  const radius=v=>abs(x*v[2]-z*v[3])*v[4]+abs(x*v[3]+z*v[2])*v[5]
  gap=max(gap,abs((a[0]-b[0])*x+(a[1]-b[1])*z)-radius(a)-radius(b))
 }
 return gap
}
E.apart=apart
E.layout=(rows,d)=>{
 const o=rows.map(({q,id,dish,tray})=>({q,id,key:tray?'tray':'dish_'+dish,d})).sort((a,b)=>a.id-b.id)
 for(const a of o)a.rect=rect(a.q,a.key,d)
 for(let t=0;t<12;t++){
  let changed=false
  for(let j=0;j<o.length;j++)for(let i=0;i<j;i++){
   const a=o[i],b=o[j]
   if(abs(a.q[0]-b.q[0])>1.85||abs(a.q[1]-b.q[1])>1.85)continue
   const gap=apart(a.rect,b.rect)
   if(gap>=.022)continue
   let step=min(.012,(.024-gap)*.55)
   // A lateral separating axis can mask the improvement for the first few mm.
   // Test both people together before accepting a local minimum.
   if(apart(rect(a.q,a.key,max(.30,a.d-step)),rect(b.q,b.key,max(.30,b.d-step)))<=gap+.00001){
    for(let dg=.004;dg<=.116;dg+=.004){
      const da=max(.30,a.d-dg),db=max(.30,b.d-dg),ra=rect(a.q,a.key,da),rb=rect(b.q,b.key,db)
      if(apart(ra,rb)<.022)continue
      a.d=da;b.d=db;a.rect=ra;b.rect=rb;changed=true;break
    }
    continue
   }
   for(const v of [a,b]){
    const next=max(.30,v.d-step),r=rect(v.q,v.key,next),other=a===v?b:a
    if(apart(r,other.rect)>apart(v.rect,other.rect)+1e-6){v.rect=r;v.d=next;changed=true}
   }
  }
  if(!changed)break
 }
 return o
}
E.arrange=(rows,d)=>{
 const ans=E.layout(rows,d)
 for(const a of ans)a.q.reach38=a.d
 return ans
}
})(globalThis)
