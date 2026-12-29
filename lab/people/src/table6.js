// 위층 식당(7층·11층·14층·16층)의 음식 그리기: 가게마다 다른 음식, 쟁반·컵·숟가락은 푸드홀과 같은 자료(FOODS6_DATA).
// 사람이 하는 일(sim.js)은 바꾸지 않고, 그 상태를 읽어 물건만 그림: 직원이 나름 → 식탁에 놓음 → 먹을수록 줄어듦 → 떠난 자리에 남은 그릇 → 직원이 치움.
// 지하 1층 푸드홀은 foodhall.js 가 따로 맡음(주문부터 반납까지 장부가 있음). 여기 음식 이름은 간판(retail/매장_브랜드표.md)에 맞춤.
const TABLE6={'7F-01':['naengmyeon'],'7F-02':['sushi'],'7F-03':['dimsum'],'7F-05':['ramen'],'7F-08':['bibimbap'],'7F-29':['pasta'],'7F-32':['sotbap'],'7F-34':['grill'],'7F-35':['pizza','pizza','pasta'],'7F-39':['cake'],
 '아트 카페':['cake'],'직원 식당':['gomtang','bibimbap','donkatsu','jajang'],R:['pasta','grill','sushi'],C:['cake'],B:['cake','pizza']},HOT6=/ramen|dimsum|pasta|sotbap|gomtang|jajang|kalguksu/
function createTable6({ground=0}={}){
 const {sin,cos,min,max,hypot,floor,PI}=Math,A6=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)},ln=(a,b,t)=>a+(b-a)*t
 const at=(x,y,z,a=0,o=new Float32Array(12))=>{const c=cos(a),s=sin(a);o[0]=c;o[1]=0;o[2]=s;o[3]=x;o[4]=0;o[5]=1;o[6]=0;o[7]=y;o[8]=-s;o[9]=0;o[10]=c;o[11]=z;return o}
 const bone=(M,k,p,o=new Float32Array(12))=>{for(let c=0;c<3;c++){const l=hypot(M[k+c],M[k+4+c],M[k+8+c])||1;for(let r=0;r<3;r++)o[r*4+c]=M[k+r*4+c]/l}for(let r=0;r<3;r++)o[r*4+3]=M[k+r*4+3]+o[r*4]*p[0]+o[r*4+1]*p[1]+o[r*4+2]*p[2];return o}
 const off=(M,p,o=new Float32Array(12))=>{o.set(M);for(let r=0;r<3;r++)o[r*4+3]=M[r*4+3]+M[r*4]*p[0]+M[r*4+1]*p[1]+M[r*4+2]*p[2];return o}
 const blend=(A,B,t,lift=0)=>{if(t<=0)return A;if(t>=1)return B;const o=new Float32Array(12);for(let i=0;i<12;i++)o[i]=ln(A[i],B[i],t);for(let c=0;c<3;c++){const l=hypot(o[c],o[4+c],o[8+c])||1;o[c]/=l;o[4+c]/=l;o[8+c]/=l}o[7]+=lift*sin(PI*t);return o}
 const seatAt=(q,y)=>at(q[0]+(q.reach38??.387)*sin(q[2]),y+ground,q[1]+(q.reach38??.387)*cos(q[2]),q[2]),left=new Map(),D6=[-.043,.019,.074],size=.43
 const shopOf=a=>{if(a.slot?.shop)return a.slot.shop;const s=a.s?.food?a.s:a.eatery6;if(s)return s;let b=null,bd=1e9;for(const o of a.f?.shops||[])if(o.food){const d=hypot(o.counter[0]-a.x,o.counter[1]-a.y);if(d<bd){bd=d;b=o}}return b}
 function meal(a){const s=shopOf(a),k=TABLE6[s?.title]||['bibimbap'];return {dish:k[((a.id*48271+(stamp++)*16807)>>>4)%k.length],id:a.id,amt:1,water:1,tray:!s?.table,t0:0}}let stamp=0
 // meal27 = 층을 떠났다 돌아온 손님이 먹던 음식과 남은 양(life27.js)
 const hold=a=>{if(a.meal27){const q=a.meal27,m=a.food8=meal(a);a.meal27=null;if(q.dish)m.dish=q.dish;m.from=m.amt=q.amt;m.water=q.water;if(a.state==='eat'){m.since=a.since;m.at=a.due-(m.end=Math.max(20,a.due));m.t0=0}else if(q.amt<.35)m.fin=1}return a.food8||(a.food8=meal(a))}
 const api={mess:left,last:null,sim:null}
 // 앉은 손님·나르는 직원의 그릇을 관절에서 읽은 자리에
 api.draw=(R,people,M,clock,ROW=288)=>{if(!R.ready)return R.end();const I=R.items;api.last=R.stats
  const diners38=[]
  for(const a of api.sim?.active||people)if(a.state==='eat'&&a.slot?.q&&a.chair>=0){
    const m=hold(a);diners38.push({q:a.slot.q,id:a.id,dish:m.dish,tray:m.tray})
  }
  globalThis.Audit38?.arrange?.(diners38,.387)
  const DISH=(k,amt)=>{const n='dish_'+k;if(!I[n]?.stages)return n;const s=amt>.83?0:amt>.5?1:amt>.16?2:3;return s?n+'_'+s:n}
  function full(m,B,cup,spoon,extra=true){if(!R.sees(B[3],B[7],B[11]))return;const l=R.lod(m,size),n=DISH(m.dish,m.amt),d=I[n];R.put(m.tray?['tray',n]:[n],l,m.tray?B:off(B,[0,-.0175,0]),m.amt,d.deep||0,d.narrow||1,m.fin||0)
   if(extra){const c=m.tray?0:-.0175;R.put(['cup'],l,cup||off(B,[I.cup.at[0],I.cup.at[1]+c,I.cup.at[2]]),1,0,1,m.water);R.put(['spoon'],l,spoon||off(B,[I.spoon.at[0]+(m.tray?0:.085),I.spoon.at[1]+c,I.spoon.at[2]-(m.tray?0:.10)]))}
   const hot=HOT6.test(m.dish)&&m.t0?1-(clock-m.t0)/90:0;if(l<2&&hot>.05&&m.amt>.3)for(let i=0;i<3;i++){const f=(clock*.38+i*.333+m.id*.37)%1,X=off(B,[D6[0]+.02*sin(f*5+m.id+i*3),D6[1]+.05+f*.12,D6[2]]),z=.8+f,o=at(X[3],X[7],X[11],R.right);for(const c of [0,4,8,1,5,9])o[c]*=z;R.put(['steam'],l,o,.9*sin(PI*f)*hot)}}
  for(let j=0;j<people.length;j++){const a=people[j],k=j*ROW,pr=a.draw?.prop||0,eater=a.role==='guest'||a.role==='employee'
   if(eater){
    if(a.state==='eat'&&a.slot?.q&&a.chair>=0){const m=hold(a),q=a.slot.q
     if(m.since!==a.since){m.since=a.since;m.from=a.since<0?.4+.6*((a.id*37%100)/100):m.amt;m.at=clock;m.t0=a.since<0?0:clock;m.water=min(m.water,.4+.6*m.from);m.end=max(20,a.due-clock)}
     const u=min(1,(clock-m.at)/m.end);m.amt=max(m.dish==='cake'?.0:.06,m.from*(1-u*.97));m.water=min(m.water,ln(1,.25,u));if(pr===6||pr===5)m.pt??=clock;else m.pt=null
     let E=seatAt(q,.744);if(m.tray&&clock-m.at<.5&&a.since>=0)E=blend(bone(M,k+16*12,[0,-.008,-.086]),E,A6((clock-m.at)/.45))
     let cup=null,spoon=null;if(pr===5)cup=blend(off(E,[I.cup.at[0],I.cup.at[1]-(m.tray?0:.0175),I.cup.at[2]]),bone(M,k+17*12,[0,0,0]),1)
     if(pr===6){const w=bone(M,k+18*12,[0,0,0]);spoon=new Float32Array(12);for(let r=0;r<3;r++){spoon[r*4]=w[r*4+2];spoon[r*4+1]=w[r*4+1];spoon[r*4+2]=-w[r*4];spoon[r*4+3]=w[r*4+3]-w[r*4+2]*.144}}
     full(m,E,cup,spoon);a.last8q=q;left.delete(q);continue}
    if((a.state==='billWait'||a.state==='returnWait'&&pr!==1)&&a.food8&&a.slot?.q){a.food8.fin=1;full(a.food8,seatAt(a.slot.q,.744));continue}
    if(pr===1){const m=hold(a);full(m,bone(M,k+16*12,[0,-.008,-.086]));continue}
   }else if(a.state==='serve'&&(a.ticket||a.job)){// 식탁에 내려놓기
    const L=a.ticket?[a.ticket,...(a.ticket.more||[])].map(t=>t.a):[],h=A6(((a.handover||0)-.42)/.34);if(!L.length){const g=a.job?.seat;if(g){const m=a.food8||(a.food8=meal(a));full({...m,tray:false},blend(bone(M,k+16*12,[0,.02,-.086]),seatAt(g,.744),h),null,null,false)}continue}
    L.forEach((g,i)=>{const q=g.slot?.q;if(!q)return;const m=hold(g);full(m,globalThis.Audit38B?.place(g,a,bone(M,k+16*12,[0,.02,-.086]),seatAt(q,.744),a.handover||0,blend)||blend(bone(M,k+16*12,[i*.05,.02+i*.03,-.086]),seatAt(q,.744),h,.03))});a.food8=null;continue
   }else if(pr===1){const g=a.ticket?.a,m=g&&g.state==='menu'?hold(g):a.food8||(a.food8=meal(a));full(m.tray?m:{...m,tray:true},bone(M,k+16*12,[0,-.008,-.086]));continue}
   if(a.food8&&eater&&a.state!=='menu'&&!a.tray){// 자리를 뜸: 그릇이 식탁에 남음
    if(a.last8q&&!a.food8.tray)left.set(a.last8q,{m:Object.assign(a.food8,{fin:1}),t:clock,f:a.f});a.food8=null;a.last8q=null}
   if(!eater&&!pr&&a.food8)a.food8=null
   if(a.state==='clean'&&a.job?.seat){const r=left.get(a.job.seat);if(r&&!r.go)r.go=clock}
  }
  for(const [q,r] of left){if(clock-r.t>80||r.go&&clock-r.go>1.6||r.t>clock){left.delete(q);continue}full(r.m,seatAt(q,.744))}
  return R.end()}
 return api
}
if(typeof module!=='undefined')module.exports={createTable6,TABLE6}
