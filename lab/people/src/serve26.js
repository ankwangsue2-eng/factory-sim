// 정육·수산에서 직원이 담아 건네주기: 손님이 앞에 서서 가리킴 → 직원이 진열대에서 하나 꺼냄 → 저울 → 종이에 쌈 → 건네줌 → 바구니·카트·손.
// 물건은 things.js 장부로만 옮김('case' 진열대 → 직원 손 → 대 위 → 손님 손 → 바구니). 비면 직원이 밑 냉장고에서 꺼내 채움.
// store6.js 를 고치지 않고 그 앞에서 먼저 답함: serve26(store) 를 ext 로 넘기면 plan·arrive·frame… 이 여기를 거쳐 감.
const SERVE26={on:false,/* 화면에서 확인한 뒤 켬 */ask:.38,fish:.8,butcher:{deck:1.114,lay:-.27,scale:[.46,-.27,1.25],gate:.93,size:[.215,.058,.16],wrap:'p_wrapM_0'},seaIce:{gate:1.07,size:[.112,.062,.27],wrap:'p_wrapF_0'}}
function serve26(store,{ground=0,on=SERVE26.on}={}){
 if(!on)return store.ext
 const {X,things:T,hands:H}=store,{sin,cos,atan2,hypot,PI,min,max}=Math,G=ground,cfg=SERVE26,scripts=new Map(),hosts=[],stat={served:0,filled:0,late:0};let S=null,f=null,now=0
 const run=(a,g)=>scripts.set(a,{g,at:now}),view=()=>store.view?.give?store.view:null
 const say=(a,k)=>{S.stop(a,k,10);a.hands7=true},done=a=>{a.hands7=false}
 const box=a=>a.basket7||a.cart7||a.park7||null
 const used=(a,s)=>!!a.carry6?.some(q=>q.side===s&&(q.how==='hand'||q.how==='cup'||q.how==='forearm'||q.how==='umbrella')||q.strap&&s===q.side)||a.hand7?.side===s
 const hand=(a,side)=>a.hand8&&a.hand8.side===side?a.hand8:a.hand8=H.make(a,side)
 // 진열대 틀: u 옆, y 바닥에서, v 앞(손님 쪽)
 const P=(h,u,y,v)=>[h.at[0]+cos(h.at[2])*u+sin(h.at[2])*v,G+y,h.at[1]-sin(h.at[2])*u+cos(h.at[2])*v]
 const add=(p,q)=>p.map((v,i)=>v+q[i]),flat={dir:[0,-.25,.97],grip:.35}
 const free=h=>!h.cust&&!h.busy&&h.agent&&h.agent.state==='ready'&&hypot(h.agent.x-h.q[0],h.agent.y-h.q[1])<.02&&h.stock.size>1
 function choose(a,ware){let b=null,bd=45;for(const h of hosts)if(h.ware===ware&&free(h)&&!f.nav.near(h.to[0],h.to[1],a,.6)){const d=hypot(h.to[0]-a.x,h.to[1]-a.y);if(d<bd){bd=d;b=h}}return b}
 function start(a,h){a.serve26=h;h.cust=a;S.go(a,'xServe',[...h.to],a.hasBag?21:10);return true}
 function drop(a){const h=a.serve26;if(h?.cust===a&&!h.busy)h.cust=null;a.serve26=null}
 // ───── 직원
 function* sell(h){const c=h.agent,a=h.cust,w=cfg[h.ware],meat=h.ware==='butcher';h.busy=true;say(c,'xServing');c.a=h.q[2];yield .9
  const L=[...h.stock].sort((p,q)=>q[3]-p[3]||0),s=L[~~(S.random()*L.length)],size=[s[4],s[5],s[6]],p=P(h,s[1],s[2]+s[5]/2,s[3]),c1=hand(c,-1),face={front:.36,top:meat?.62:.95}
  const into=add(p,[0,s[5]*.5+.012,0]),lift=P(h,s[1]*.6,w.gate,-.50)
  c1.to(now,.5,{at:lift,...flat,tag:'꺼냄'});yield .52;c1.to(now,.45,{at:into,dir:[0,-.5,.87],grip:.4,tag:'꺼냄'});yield .47
  const g=T.take('case','goods','hand:'+c.id,{size,name:s[7],key:{at:p.slice(),yaw:h.at[2],size}});if(!g){h.busy=false;h.cust=null;a.serve26=null;done(c);return}
  h.stock.delete(s);h.out.push(s);const V=view(),k='p_'+s[7]+'_'+s[9];if(V){V.food(h.unit,s[0],false);V.give(g.key,k,size)}g.seen=!!V
  g.hold={a:c,h:c1,off:[0,size[1]*.5+.012,0]};c1.to(now,.42,{at:P(h,s[1]*.5,w.gate+.04,-.52),dir:[0,-.2,.98],grip:.45,tag:'꺼냄'});yield .44
  const place=function*(u,y,v,t=.5){c1.to(now,t,{at:P(h,u,y+g.size[1]+.012,v),dir:[0,-.35,.94],grip:.45,tag:'올림'});yield t+.02}
  const rest=(u,y,v)=>{g.hold=null;g.pos=P(h,u,y+g.size[1]/2,v);T.move(g,'hand:'+c.id,'belt:serve'+h.unit)},grab=()=>{T.move(g,'belt:serve'+h.unit,'hand:'+c.id);g.hold={a:c,h:c1,off:[0,g.size[1]*.5+.012,0]}}
  let spot
  if(meat){// 저울에 올림 → 종이 위로 옮겨 쌈
   const [su,sv,sy]=w.scale;c1.to(now,.4,{at:P(h,su*.55,1.36,-.56),dir:[0,-.1,.99],grip:.45,tag:'저울'});yield .42;yield* place(su,sy,sv);rest(su,sy,sv);c1.to(now,.3,{at:P(h,su-.05,1.40,sv-.16),...flat});yield 1.0
   T.shift('paper','종이');h.sheet=[-.12,w.deck,w.lay];c1.to(now,.3,{at:P(h,su,sy+g.size[1]+.012,sv),dir:[0,-.35,.94],grip:.45,tag:'저울'});yield .32;grab();yield* place(-.12,w.deck+.004,w.lay,.55);rest(-.12,w.deck+.004,w.lay);spot=[-.12,w.deck,w.lay]
  }else{// 얼음대 뒤 끝에 종이를 받쳐 두 손으로 쌈
   T.shift('paper','종이');h.sheet=[0,.955,-.44];yield* place(0,.96,-.44,.5);rest(0,.96,-.44);spot=[0,.955,-.44]}
  const q=P(h,...spot),W=g.size[0]/2+.05;for(let i=0;i<3;i++){const e=W-(i%2)*.035;c1.to(now,.26,{at:P(h,spot[0]-e,spot[1]+.05+(i===1?.05:0),spot[2]-.02),dir:[.25,-.35,.9],grip:.3,other:{at:P(h,spot[0]+e,spot[1]+.05+(i===1?.05:0),spot[2]-.02),dir:[-.25,-.35,.9],grip:.3},tag:'쌈'});yield .30
   if(i===1){const old=g.key;g.size=w.size.slice();g.key={at:g.pos.slice(),yaw:h.at[2],size:g.size};if(V){V.unlist(old);V.give(g.key,w.wrap,g.size)}g.pos=P(h,spot[0],spot[1]+g.size[1]/2,spot[2]);h.sheet=null;T.shift('종이','싼 종이')}}
  // 건네줌
  const u=-.05,y=meat?w.deck:1.10,v=meat?.03:-.02;c1.to(now,.34,{at:add(g.pos,[0,g.size[1]*.5+.012,0]),dir:[0,-.35,.94],grip:.4,tag:'건넴'});yield .36;grab();yield* place(u,y+.02,v,.6);h.at7=P(h,u,y+.02+g.size[1]/2,v);h.give=g
  let n=0;while(h.give&&n++<60)yield .1;if(h.give){stat.late++;h.give=null}
  c1.to(now,.55);yield .57;done(c);h.busy=false;h.cust=null;stat.served++
  S.stop(c,'ready',10,h.out.length>=3?1.5:4)}
 // 빈 칸 채우기: 허리를 숙여 밑 칸에서 하나 꺼내 놓음
 function* fill(h){const c=h.agent;h.busy=true;say(c,'xServing');const c1=hand(c,-1),V=view()
  while(h.out.length){const s=h.out.shift(),size=[s[4],s[5],s[6]],p=P(h,s[1],s[2]+s[5]/2,s[3]);c1.to(now,.7,{at:P(h,-.12,.46,-.56),dir:[0,-.6,.8],grip:.4,tag:'채움'});yield .75
   const g=T.take('store','goods','hand:'+c.id,{size,name:s[7],key:{at:p.slice(),yaw:h.at[2],size}});if(V)V.give(g.key,'p_'+s[7]+'_'+s[9],size);g.seen=!!V;g.hold={a:c,h:c1,off:[0,size[1]*.5+.012,0]}
   c1.to(now,.6,{at:P(h,s[1]*.6,cfg[h.ware].gate+.03,-.52),...flat,tag:'채움'});yield .62;c1.to(now,.45,{at:add(p,[0,size[1]*.5+.012,0]),dir:[0,-.5,.87],grip:.4,tag:'채움'});yield .47
   g.hold=null;g.seen=false;T.put(g,'hand:'+c.id,'case');if(V){V.drop(g.key);V.food(h.unit,s[0],true)}h.stock.add(s);stat.filled++;c1.to(now,.35,{at:P(h,s[1]*.6,cfg[h.ware].gate+.03,-.52),...flat});yield .36;if(h.cust)break}
  c1.to(now,.5);yield .52;done(c);h.busy=false;S.stop(c,'ready',10,4)}
 // ───── 손님
 function* buy(a,h){say(a,'xServe');a.a=h.to[2];const b=box(a),side=!used(a,1)&&b?.kind==='basket'?1:!used(a,-1)?-1:1,h1=hand(a,side);yield .5
  while(h.busy&&h.sheet===undefined)yield .1
  const look=P(h,-.1,h.ware==='butcher'?1.20:1.05,.40);h1.to(now,.55,{at:look,dir:[0,-.2,.98],grip:.2,tag:'가리킴'});yield 1.3;h1.to(now,.5);yield .5
  let n=0;while(!h.give&&n++<200)yield .1;const g=h.give;if(!g){done(a);a.serve26=null;S.decide(a,'look');return}
  const o=[0,g.size[1]*.5+.014,0];h1.to(now,.6,{at:add(h.at7,o),dir:[0,-.3,.95],grip:.45,tag:'받음'});yield .64
  const c=h.agent;T.move(g,'hand:'+c.id,'hand:'+a.id);g.hold={a,h:h1,off:o};h.give=null;yield .15;h1.to(now,.55,{at:H.world(a,[side*.10,1.10,.36]),dir:[0,-.2,.98],grip:.45,tag:'받음'});yield .6
  // 바구니·카트·손: 매대에서 집은 것과 같은 길
  const at=h1.tip(),s={at:add(at,[0,-o[1],0]),yaw:g.key.yaw,size:g.size,g7:g,i:-1,fixture:h.unit};g.hold=null;done(a);a.serve26=null;a.got26=true;view()?.lend(s,g.key)
  X.moved(s,'bag',{id:a.id,side,end:b?'bag':'carry'});if(a.hand7)a.hand8=null;else h1.to(now,.45);S.decide(a,'look')}
 // ───── store6 앞에서 먼저 답함
 const wrap=(k,mine)=>{const old=X[k];X[k]=(...v)=>mine(...v)||old?.(...v)}
 function hook(){
  wrap('plan',(a,why)=>{if(why==='arrive')a.got26=false;if(a.serve26&&!a.serve26.parked26){const h=a.serve26;if(a.park7&&h.cust===a)return start(a,h);drop(a)}
   if(a.role!=='guest'||a.got26||a.s||a.hand7||a.touch7)return false;const b=box(a),t=a.trip,room=t?.room
   if(b&&a.park7)return false
   if(b&&t&&room===X.market&&b.items.length<b.cap&&S.random()<cfg.ask){const h=choose(a,'butcher');if(!h)return false
    if(b.kind!=='cart')return start(a,h);const s=h.park26||(h.park26={x:h.to[0],z:h.to[1],a:h.to[2],size:[.1,.1,.1]});if(!X.fits(a,s)||!s.park7)return false
    a.serve26=h;h.cust=a;S.go(a,'xPark',s.park7);return true}
   if(!b&&t?.buy&&room===hosts.find(h=>h.ware==='seaIce')?.room&&(!used(a,-1)||!used(a,1))&&!a.hasBag&&S.random()<cfg.fish){const h=choose(a,'seaIce');if(h)return start(a,h)}
   return false})
  wrap('arrive',(a,k)=>{if(k!=='xServe')return false;const h=a.serve26;if(!h||!h.agent||h.agent.state!=='ready'||h.busy){drop(a);S.decide(a,'look');return true}h.give=null;run(h.agent,sell(h));run(a,buy(a,h));return true})
  wrap('retry',(a,k)=>{if((k==='xServe'||k==='xPark')&&a.serve26){drop(a);if(k==='xServe'){S.decide(a,'look');return true}}return false})
  wrap('finished',(a,k)=>{if(a.role!=='host'||a.station?.kind!=='serve')return false;const h=a.station;if(h.busy)return true;if(k==='ready'&&!h.cust&&h.out?.length>=3){run(a,fill(h));return true}return false})
  const tick=X.tick;X.tick=t=>{for(const h of hosts){const a=h.cust;if(a&&!h.busy&&(a.serve26!==h||a.f!==f))h.cust=null}tick?.(t)}
  const frame=X.frame;X.frame=t=>{now=t;for(const [a,q] of [...scripts]){let n=0;while(scripts.get(a)===q&&now>=q.at&&n++<20){const r=q.g.next();if(r.done){if(scripts.get(a)===q)scripts.delete(a);break}q.at=max(q.at,now-.05)+(r.value||0)}}
   const V=view();if(V)V.extra=hosts.filter(h=>h.sheet).map(h=>{const [u,y,v]=h.sheet,p=P(h,u,y+.001,v),c=cos(h.at[2]),s=sin(h.at[2]);return ['p_sheet_0',[c,0,s,p[0],0,1,0,p[1],-s,0,c,p[2]]]})
   frame?.(t)}
  const setup=X.setup;X.setup=()=>{setup?.();f=Object.values(S.frames)[0];let n=0;for(const h of f.hosts)if(h.kind==='serve'&&h.pool?.length){h.stock=new Set(h.pool);h.out=[];h.sheet=null;n+=h.pool.length;hosts.push(h)}T.stock('case',n);T.stock('종이',0)}
 }
 hook();X.serveStat=stat
 return s=>{S=s;return store.ext(s)}}
if(typeof module!=='undefined')module.exports={serve26,SERVE26}
