/* AN'S · 매장과 옷장 35 · classic script · 원점은 게임 월드 m */
;(function(G){
'use strict'
const W=G.ANS_WARDROBE, S=['봄','여름','가을','겨울'], C=()=>S.indexOf(W.season()),H=x=>W.hash(String(x))>>>0
const params=new URLSearchParams(G.location?.search||''),season=params.get('outfitSeason')
if(S.includes(season))G.ANS_SEASON=season
if(params.get('outfit35')==='0')return
const palette=[
 [0xcedbb8,0xb4b4d9,0xeab6aa,0x668da0,0xd6be8f,0xffecda,0xa66373,0x577962],
 [0xdceadf,0xf8ebc1,0x3696a4,0xff967a,0x4b79af,0xdcdffe,0x236d82,0xf4f0e0],
 [0x935233,0xbf8b56,0x887f47,0x725b54,0xb39686,0x374f55,0x753b3f,0xbdac95],
 [0x404456,0x264b48,0xded2c0,0x782d40,0x928696,0x5a7290,0x643e2f,0x354564]]
const ink=(id,n=0)=>palette[C()][(H(id)+n)&7],dye=(id,c,n=0)=>{
 let v=ink(id,n);return typeof c==='string'?(c[0]==='#'?'#':'')+v.toString(16).padStart(6,'0'):v
}
const len=()=>[.92,.76,.975,1][C()],rows=G.OUTFIT35_ROWS,rooms=new Set()
for(let r of rows)if(r[8])rooms.add(r[0]+'/'+r[7])
function cabin(key,id){return rooms.has(key+'/'+id)}
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
function stock(key,what,stock2,groups,geo){
 const x=geo.attributes.position.array,c=geo.attributes.paint2.array
 let count=0
 const base=[x.slice(),c.slice()]
 function apply(){
 count=0
 for(const g of groups){
  const q=what.get(g.row),kind=q?.상품?.[0]?.갈래,sku=stock2[g.row],id=key+'_'+g.row+'_'+g.num
  const rail=!!g.rail||sku.kind==='봉'||kind==='H'
  if(!rail&&!['S','B','F'].includes(kind)&&!/신발|구두|가방|샌들|셔츠|니트|치마|원피스|코트|재킷|청바지|블라우스/.test(sku.sku[g.num]?.[1]))continue
  const top=g.p0.y+g.Z,tint=ink(id),summer=C()===1
  g.original35=true
  for(let j=g.v;j<g.v+g.nv;j++){
   const i=4*j,y=j*3+1,h=(top-x[y])/(g.Z*2+.00001),l=(c[i]*.26+c[i+1]*.6+c[i+2]*.14)
   if(rail&&h<.123)continue
   if(rail)x[y]+=Math.max(0,top-x[y]-g.Z*.28)*(1-len())*ease((h-.14)*4)
   else if(kind==='S'||kind==='B')x[y]-=(summer?.105:C()===0?.06:C()===2?.021:0)*Math.max(0,x[y]-g.p0.y+g.Z)
   if(l<21||l>242||c[i+3]===4||c[i+3]===5)continue
   for(let b=0;b<3;b++)c[i+b]=Math.min(255,c[i+b]*.36+((tint>>>(16-b*8))&255)*(.34+.00204*l))
  }
  count++
 }
 geo.attributes.position.needsUpdate=geo.attributes.paint2.needsUpdate=true
 geo.userData.outfit35={season:W.season(),count}
 }
 apply()
 const update=()=>refresh(key,geo,()=>{x.set(base[0]);c.set(base[1]);apply()})
 update()
 geo.userData.refresh40=update
 return update
}
// 실제 착용자와 진열이 같은 옷장 ID를 고른다. 색상은 상품별로 고정한다.
const slots={옷:'윗옷',신발:'신발',가방:'가방',모자:'소품',안경:'소품',목도리:'소품'}
function pick(p,k,key,alt=0){
 const slot=k==='옷'&&C()!==1?'겉옷':slots[k]
 if(!slot)return {id:'O35_'+k,형:k,색:k==='반지'?0xe5b572:alt?0xa55238:0x1c5362}
 let candidates=W.find({칸:slot,누구:p.누구,나이:p.나이,계절:p.계절}).filter(o=>o.id.startsWith(p.누구==='남'?'wm34_':'W34_'))
 if(slot==='소품')candidates=candidates.filter(o=>W.shape(o.id).형===k)
 if(!candidates.length)return {id:'O35_'+k,형:k,색:ink(key,alt),칸:slot}
 const n=H(key),o=candidates[n%candidates.length]
 const col=o.색[(Math.floor(n/53)+alt)%o.색.length]
 return {...W.shape(o.id,{...p,색:col,상태:'착용'}),parts:[]}
}
function dressed(p,k,sku){
 let q={...p}
 if(k==='옷'){q.겉옷=null;q.상태='착용';q.소품=null;q.가방=null}
 if(['옷','신발','가방'].includes(k))q[sku.칸]=sku
 else if(slots[k]==='소품'||['시계','반지'].includes(k)&&q.소품?.형==='장갑')q.소품=null
 return q
}
function redress40(u){
 const a=u.a,wear=a.look34===u.tryOn
 u.p=W.current40(u.p)
 u.tryOn=dressed(u.p,u.kind,u.sku)
 if(a.o35)a.o35.save=W.current40(a.o35.save)
 a.look34=wear?u.tryOn:u.p
}
function profile(seed,who='여',age=36,face){
 return W.person('outfit35:'+seed,{누구:who,나이:age,얼굴:face||(who==='여'?'guest_01':'guest_02')})
}
function merged(T,parts){
 let n=0,k=0
 for(let a of parts){n+=a.position.length;k+=a.index.length}
 const p=new Float32Array(n),c=new Float32Array(n),idx=n>196605?new Uint32Array(k):new Uint16Array(k)
 let off=0,j=0
 for(let q of parts){
  p.set(q.position,off);c.set(q.color,off)
  for(let v of q.index)idx[j++]=v+off/3
  off+=q.position.length
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3))
 g.setIndex(new T.BufferAttribute(idx,1))
 g.computeVertexNormals();g.computeBoundingBox();return g
}
function display(T,r,key,i){
 const bust=r.id==='Bust',who=key==='5F'||r.option?.male?'남':'여',aid=key+'-'+(r.slot??r.id??i)
 let p=profile(aid,who,32),k=pick(p,'옷',aid)
 p={...dressed(p,'옷',k),소품:null,가방:null,신발:pick(p,'신발',aid)}
 p.머리=null
 const parts=W.fabric(p),ceramic=0xe2d7c7,cream=new T.Color(ceramic).toArray()
 function oval(x,y,z,a,b,d,tilt=0){
  const geo=new T.SphereGeometry(1,16,12).scale(a,b,d).rotateZ(tilt).translate(x,y,z)
  const position=geo.attributes.position.array
  parts.push({position,index:geo.index.array,color:Array.from(position,(v,j)=>cream[j%3])});geo.dispose()
 }
 if(bust){for(const q of parts){for(let j=1;j<q.position.length;j+=3)q.position[j]=Math.max(.829,q.position[j]);q.index=Array.from(q.index).filter((a,i,z)=>{let t=i-i%3;return [0,1,2].some(k=>q.position[z[t+k]*3+1]>.83)})}}
 const woman=who==='여'
 oval(0,1.455,0,.055,.113,.049)
 if(!bust){
  oval(0,1.584,.005,.084,.116,.095)
  for(let side of [-1,1]){
   oval(side*.22,.78,.027,.031,.092,.037)
   if(!p.겉옷)oval(side*.219,1.01,.01,.037,.207,.04,side*.018)
   for(let j of [-1,1])if(/치마|스커트|원피스/.test(p.아래?.형||p.윗옷.형))oval(j*.086,.37,0,.044,.323,.055)
  }
 }
 const g=merged(T,parts),box=g.boundingBox,h=(r.height||1.71)/(box.max.y-box.min.y)
 g.translate(0,-box.min.y,0).scale(h*(r.widthScale||1)*(woman?.9209:1),h,h)
 g.rotateY(r.angle||0);g.translate(...r.at);g.userData.id=k.id;return g
}
function forms(T,records,key){
 let old='',mesh=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.name='옷장 35 · '+key;mesh.material.uniforms={room:{value:1}}
 const stats={count:records.length,slots:records.map(r=>r.slot||r.id),ids:[],calls:1}
 function update(){
  if(old===W.season())return
  const geo=records.map((r,i)=>display(T,r,key,i))
  stats.ids=geo.map(g=>g.userData.id);stats.season=old=W.season()
  let all=merged(T,geo.map(g=>({position:g.attributes.position.array,color:g.attributes.color.array,index:g.index.array})))
  mesh.userData.parts35=geo.map(g=>{g.computeBoundingSphere();return {n:g.index.count,ball:g.boundingSphere.clone()}}) // 마네킹마다 세모 수와 감싼 공(층 보기에서 가린 것 빼기)
  geo.forEach(g=>g.dispose())
  const a=all.attributes,c=a.color,n=a.normal
  for(let j=0;j<c.count;j++){
   const l=.82+.16*n.getY(j)+.08*n.getZ(j)-.07*n.getX(j)
   c.setXYZ(j,c.getX(j)*l,c.getY(j)*l,c.getZ(j)*l)
  }
  mesh.geometry.dispose();mesh.geometry=all
  stats.triangles=all.index.count/3
 }
 update();mesh.userData.refresh40=update;mesh.onBeforeRender=update
 return {stats,mesh,update,dispose(){mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose()}}
}
function curtains(T,w,h){
 const root=new T.Group(),material=new T.MeshBasicMaterial({color:0xb09a8a,side:T.DoubleSide,vertexColors:true})
 for(let s of [-1,1]){
  const g=new T.PlaneGeometry(w/2+.022,h-.14,56,5),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i)
   p.setXYZ(i,x-s*(w/4+.011),y+h*.5+.015,.034*Math.sin(56*Math.PI*x/w)+.003*Math.cos(8*y))
  }
  g.computeVertexNormals()
  const c=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
   const l=.77+.17*g.attributes.normal.getX(i)+p.getZ(i)*2
   c[i*3]=c[i*3+1]=c[i*3+2]=l
  }
  g.setAttribute('color',new T.BufferAttribute(c,3))
  let m=new T.Mesh(g,material);m.position.x=s*w*.5;root.add(m)
 }
 root.aperture=x=>root.children.forEach(m=>m.scale.x=1-.87*clamp(x))
 return root
}
const screens=new Map()
function interior(key,id){return !!screens.get(key)?.get(id)?.opened35}
function mountRooms(T,U,root,key){
 const list=new Map()
 for(let r of rows){
  if(r[0]!==key||!r[8]||list.has(r[7]))continue
  const [,,,x,z,a,d,w,h]=r[8],m=curtains(T,w-.082,h)
  m.position.set(x-260+(d-.058)*Math.sin(a),0,z-18+(d-.058)*Math.cos(a))
  m.rotation.y=a;m.name='겹 커튼 · '+key+' / '+r[7]
  const set=m.aperture
  m.opened35=false
  m.aperture=v=>{
   if(m.opened35!==(v>.001)){m.opened35=v>.001;saved.delete(U);U.doorChange35=true}
   set(v)
  }
  root.add(m);list.set(r[7],m)
 }
 screens.set(key,list)
 U.cleanup.push({dispose(){if(screens.get(key)===list)screens.delete(key);for(let m of list.values())dispose(m)}})
}
function dispose(g){
 const mat=new Set()
 g.removeFromParent();g.traverse(m=>{m.geometry?.dispose();if(m.material)mat.add(m.material)})
 mat.forEach(m=>m.dispose())
}
const frames35=new Map()
function windowRack(T,rack,par){
 const original=rack.mannequin,finish=rack.finish,records=[]
 rack.mannequin=function(i,x,y,z,yaw,c,...v){
  const b=G.ANS_BAYS14[i]
  if(!b||b.store===6||b.id===15)return original.call(this,i,x,y,z,yaw,c,...v)
  records.push({slot:i+1,id:'street'+i,at:[x,y,z],angle:yaw,height:1.925,window:true})
 }
 rack.finish=function(...v){
  const value=finish.apply(this,v)
  if(records.length){
   const group=forms(T,records,'street')
   par.add(group.mesh);frames35.set('street',group.stats)
   const prints40=G.SeasonStore40?.sheet(par)
   if(prints40){
    for(const {at:[x,y,z],angle:a} of records){
     prints40.card(0,x+.67*Math.sin(a),y+.154,z+.67*Math.cos(a),1.18,a)
    }
    prints40.build()
   }
  }
  return value
 }
}
function getProfile(a,key){
 const d=W.actor(a,key)
 if(a.look34)return W.actor40(a)
 const choice=G.STAFF6_CFG?.pick?.(a)
 if(choice?.startsWith('guest_')){d.얼굴=choice;d.누구=G.STAFF6_DATA.models[choice]?.sex==='F'?'여':'남'}
 return W.person(d.seed,d)
}
function connect({frames,active,go,stop,release,decide,touch,book,leaveChair,queue,nextInLine,hands}){
 const key=Object.keys(frames)[0],f=frames[key],table=rows.filter(v=>v[0]===key)
 if(!touch||!table.length)return
 const nav=f.nav,open=new Set(),busy=new Set(),log=[],transactions=[],cycles=new Map(),stock=new Map()
 const count={started:0,returned:0,bought:0,hidden:0,try:0,retry:0,aborted:0,nod:0,alternate:0}
 const door=i=>screens.get(key)?.get(i)
 let t=0,next=.12,seq=0,ctx,now=0
 function note(u,stage,extra){
  const {a,r,sku}=u
  if(log.length>=2048)log.splice(0,1024)
  log.push({t:+t.toFixed(3),id:a.id,stage,kind:r[1],spot:r[2],sku:sku.id,ink:sku.색,...extra})
 }
 function point(a){return [a.x,a.y]}
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const spot=s=>[s.x,s.z,s.a]
 const available=(a,m)=>!a.v36&&a.role==='guest'&&a.f===f&&!a.o35&&!a.wc33&&!a.errand36&&!a.duty36&&!a.moment17&&!a.fam6&&(!a.party29||a.party29.lead===a)&&!a.kid6&&!a.play6&&!a.touch7&&!a.act7&&!a.cart7&&!a.hand7&&!a.showEnd&&!a.ride6&&!a.hasBag&&!a.sat6&&!a.stool&&!(a.chair>=0)&&!a.offer5&&['look','stroll','view','partyWalk'].includes(a.state)&&(!a.lastFit35||a.lastFit35<t-45)&&dist(point(a),m)<16
 function redirect(a,d){
  const A=a.o35;A.target=d;A.retries=0
  if(dist(point(a),d)<.125){a.a=d[2];arrive(a);return}
  go(a,'outfitWalk35',[...d.slice(0,3),A.u.seat?.q===d?d[3]:-1])
 }
 function block(a,u,friend=false){
  release(a)
  a.o35={u,friend,grip:hands.make(a,-1),save:a.look34,reach:a.reach6,hidden:false}
  if(!friend&&['시계','반지'].includes(u.kind)&&u.p.소품?.형==='장갑')a.look34=u.tryOn
 }
 function free(a,native=false){
  const A=a?.o35;if(!A)return
  a.look34=W.current40(A.save);a.reach6=A.reach;a.nod35=0;a.lastFit35=t;a.o35=null
  if(!native&&!f.visit36?.regroup(a))decide(a,'look')
 }
 function mask(s,on){
  if(!s)return
  if(on)stock.set(s.i,s);else stock.delete(s.i)
  if(!ctx?.view||key==='4F'&&!G.PEOPLE_TOUCH[key].rows4[s.i])return
  if(!on&&f.visit36?.stock.has(s.i))return
  ctx.view.move(s,on?'hand':'shelf')
  const piece=ctx.view.held?.get(s)
  if(piece?.mesh)piece.mesh.visible=false
 }
 function change(u,phase,delay,dest){
  const a=u.a
  u.phase=phase;u.start=t;u.until=dest?Infinity:t+delay;u.wait=t
  note(u,phase)
  if(dest)redirect(a,dest)
  else stop(a,'outfitWait35',10)
 }
 function arrive(a){
  let A=a.o35,{u,friend}=A;stop(a,'outfitWait35',10)
  a.a=A.target[2]
  if(friend){
   if(u.side==='put'){u.side='replace';u.fAt=t}
   else if(u.side==='fetch'){u.side='take';u.fAt=t}
   else if(u.side==='bring'){u.side='ready';u.fAt=t}
   else {u.side='nod';u.fAt=t;count.nod++;note(u,'일행 끄덕임')}
  }else u.until=t
 }
 function retry(a){
  const A=a.o35,u=A.u;count.retry++
  if(u.native&&!A.friend){
   const shop=a.s
   if(a.state==='approach')shop.approach--
   else if(a.state==='queue'){shop.fifo=shop.fifo.filter(v=>v!==a);nextInLine(shop)}
   a.s=null;a.chain=0;u.native=false
   if(++u.cashRetry<=1&&queue(a,null,[shop])){u.native=true;return}
   u.buy=false;settle(u);return
  }
  if(!A.friend&&u.phase==='거울로'&&u.side==='nod')releaseFriend(u)
  if(u.seat&&!A.friend){unseat(u);change(u,'거울로',0,u.front);return}
  // 단일 목표에 이미 사람이 있을 때 거울·계산대의 같은 쪽을 따라 옆으로 이동.
  let [x,z,r]=A.target,best=null,score=1e6
  const pivot=/거울|계산대/.test(u.phase)||A.friend
  for(let h of (pivot?[.52,-.52,.77,-.77,1.03,-1.03,0]:[.13,-.13,0]))for(let l of [.09,.27,.48]){
   const X=x+h*Math.cos(r)-l*Math.sin(r),Z=z-h*Math.sin(r)-l*Math.cos(r)
   if(!nav.free(X,Z,.28)||nav.nearest(X,Z,1.22)<0||nav.near(X,Z,a,.59)||!nav.line(x,z,X,Z,.18))continue
   const v=Math.hypot(a.x-X,a.y-Z)+.25*Math.abs(h)
   if(v<score){score=v;best=[X,Z,Math.atan2(x+.95*Math.sin(r)-X,z+.95*Math.cos(r)-Z)]}
  }
  if(best&&dist(point(a),best)<.23){A.target=best;arrive(a);return}
  if(!A.friend&&A.retries>=1&&u.phase==='거울로'&&u.kind!=='옷'){
   if(u.b)releaseFriend(u)
   const d=spot(u.s)
   if(nav.free(d[0],d[1],.26)&&!nav.near(d[0],d[1],a,.53)){
    u.front=d;note(u,'상품 앞에서 확인');redirect(a,d);return
   }
  }
  if(++A.retries<=3){go(a,'outfitWalk35',[...(best||A.target).slice(0,3),-1]);return}
  if(A.friend){releaseFriend(u);return}
  end(u,'중단')
 }
 function releaseFriend(u){
  if(u.alt){mask(u.alt,false);touch.release(u.alt,u.b.id);u.alt=null}
  free(u.b);u.b=null
 }
 function end(u,how,native=false){
  const {a,r,s}=u
  door(r[7])?.aperture(0);open.delete(u);busy.delete(r[3]);a.o35.hidden=false
  if(how==='구매'){
   const sale={serial:u.serial36,time:t,customer:a.id,floor:key,room:r[3],spot:s.i,item:u.sku.id,color:u.sku.색,bag:'35-'+a.id+'-'+u.n}
   transactions.push(sale);(a.purchases35??=[]).push(sale)
   if(!u.serial36&&(!native||!a.carry6&&!a.give6))a.bag35={...sale};count.bought++
   // 원래 상품 위치는 보충 전까지 빈자리다.
   if(!f.visit36?.sold(u,()=>{mask(s,false);touch.release(s,a.id);note(u,'재진열')})){u.refill=t+24;refills.push(u)}
  }else{
   mask(s,false);touch.release(s,a.id)
   if(how==='반납')count.returned++;else count.aborted++
  }
  f.visit36?.finish(u,how);note(u,how);releaseFriend(u);unseat(u);free(a,native)
 }
 const refills=[]
 function join(u,all){
  const r=u.r
  let goal=r[9]
  if(['시계','반지'].includes(u.kind)){
   const [x,z,a]=spot(u.s)
   const g=[x+.88*Math.cos(a),z-.88*Math.sin(a),a-1.34]
   if(nav.free(g[0],g[1],.28)&&nav.line(x,z,g[0],g[1],.23))goal=g
   else return
  }
  u.friendPoint=goal
  if(!goal)return
  const b=all.filter(a=>available(a,goal)&&a!==u.a).sort((a,b)=>dist(point(a),goal)-dist(point(b),goal))[0]
  if(!b)return
  u.b=b;u.pair=u.n%2?'친구':'커플';block(b,u,true)
  u.side='go';redirect(b,goal)
 }
 function begin(r,a,all,mode){
  let s=touch.spots[r[2]]
  if(!s||busy.has(r[3])||!touch.reserve(s,a.id))return false
  let p=ctx?.batch.wardrobe34?.profile(a)||getProfile(a,key)
  if(p.직원||p.아이||f.visit36?.mismatch(s,p)||!['W','M'].includes(p.맞춤)){touch.release(s,a.id);return false}
  const kind=r[1],n=++seq,sku=f.visit36?.pick(r,p,s)||pick(p,kind,key+'_'+s.fixture+'_'+s.i)
  const u={a,s,r,n,kind,p,sku,tryOn:dressed(p,kind,sku),buy:mode??(n%2===1),held:false,worn:false,front:['시계','반지'].includes(kind)?spot(s):r[6]||spot(s)}
  count.started++;busy.add(r[3]);open.add(u);block(a,u)
  change(u,'고르러',0,spot(s))
  if(f.visit36){f.visit36.begin(u);mask(s,true)}else if(r[9]&&(n%2||kind==='옷'))join(u,all)
  return true
 }
 function start(){
  let all=Array.from(active),taken=new Set(Array.from(open,u=>u.kind))
  const max=key==='1F'?2:key==='2F'?5:6
  // 선택지가 적은 상품과 색을 비교할 수 있는 매장을 먼저 연결.
  const preference=r=>key==='4F'?((r[1]==='안경'?16:0)+(r[1]==='옷'?8:0)+(r[10]>=0?3:0)+(r[6]?1:0)):0
  const order=table.slice().sort((l,r)=>(cycles.get(l)||0)-(cycles.get(r)||0)||preference(r)-preference(l)||+!!r[9]- +!!l[9]||l[2]-r[2])
  for(let r of order){
   if(open.size>=max)break
   if(f.visit36&&!f.visit36.allow(r))continue
   const s=touch.spots[r[2]]
   if(busy.has(r[3])||!s||s.who!=null||taken.has(r[1])||s.where!=='shelf')continue
   let m=spot(s),pool=all.filter(a=>available(a,m)).sort((a,b)=>dist(point(a),m)-dist(point(b),m))
   if(f.visit36)pool=f.visit36.pool(pool,r,m)
   for(let a of pool)if(begin(r,a,all)){cycles.set(r,(cycles.get(r)||0)+1);taken.add(r[1]);break}
  }
 }
 function step(u){
  let {a,b,r,s,kind,front}=u,cloth=kind==='옷'
  switch(u.phase){
   case '고르러':change(u,'고르기',1.14);break
   case '고르기':mask(s,true);u.held=true;change(u,'들기',.87);break
   case '들기':{
    if(kind==='신발'){
     const safe=v=>{
      const [x,z,r]=v.q,m=front
      const l=dist(m,v.q),dx=(m[0]-x)/(l||1),dz=(m[1]-z)/(l||1)
      return l>.92&&dx*Math.sin(r)+dz*Math.cos(r)>.23&&[.48,.6,.77].every(v=>nav.free(x+dx*v,z+dz*v,.27))
     }
     let chairs=f.rests.filter(v=>!v.owner&&!v.hall&&!v.blockedExit29&&safe(v)&&v.q[3]>=0&&nav.nearest(v.q[0],v.q[1],1.25,v.q[3],.18)>=0&&dist(v.q,spot(s))<3.8&&!nav.near(v.q[0],v.q[1],a,.65)).sort((l,r)=>dist(l.q,spot(s))-dist(r.q,spot(s)))
     if(chairs[0]){
      u.seat=chairs[0];book(a,u.seat);a.chair=u.seat.q[3]
      change(u,'신발 의자로',0,u.seat.q);break
     }
    }
    change(u,'거울로',0,front);break
   }
   case '신발 의자로':change(u,'대 보기',1.9);a.sat6=t;stop(a,'sit',11);break
   case '거울로':change(u,'대 보기',2.1);break
   case '대 보기':
    if(cloth)change(u,'입구로',0,r[8])
    else {change(u,'착용',kind==='신발'?2.5:1.33);if(u.seat)stop(a,'sit',11)}
    break
   case '입구로':case '원복 입구로':change(u,'문 열기',.78);break
   case '문 열기':change(u,'들어가기',1.85);break
   case '들어가기':change(u,'닫기',.78);break
   case '닫기':a.o35.hidden=true;count.hidden++;change(u,'갈아입기',2.68);break
   case '갈아입기':
    a.o35.hidden=false;u.worn=!u.worn;u.held=!u.worn;a.look34=u.worn?u.tryOn:u.p
    change(u,'다시 열기',.78);break
   case '다시 열기':change(u,'나오기',1.84);break
   case '나오기':change(u,'문 닫기',.78);break
   case '문 닫기':
    if(u.worn)change(u,'입고 거울로',0,front)
    else settle(u)
    break
   case '착용':
    u.worn=true;u.held=false;a.look34=u.tryOn
    if(u.seat){change(u,'일어서기',1.62);stop(a,'sit',11);a.due=t+1.72}
    else change(u,'입고 거울로',0)
    break
   case '일어서기':unseat(u);change(u,'입고 거울로',0,front);break
   case '입고 거울로':
    count.try++;change(u,'비춰 보기',3.48)
    if(b&&u.side==='nod'){
     u.fAt=t
     if(r[10]>=0&&u.n%3!==0){
      const alt=touch.spots[r[10]]
      if(alt&&alt.i!==s.i&&touch.reserve(alt,b.id)){
       u.alt=alt;u.shade=pick(u.p,kind,key+'_'+s.fixture+'_'+s.i,1);u.side='fetch';redirect(b,spot(alt))
      }
     }
    }
    break
   case '비춰 보기':
    if(f.visit36?.compare(u)){u.until=t+.25;break}
    if(u.alt&&u.side!=='ready'&&t-u.start<15){u.until=t+.25;break}
    if(u.alt&&u.side==='ready'){change(u,'색 비교',2.4);count.alternate++}
    else change(u,'결정',.75)
    break
   case '색 비교':u.side='put';redirect(b,spot(u.alt));change(u,'결정',.75);break
   case '결정':
    if(u.b&&!u.alt)releaseFriend(u)
    if(cloth)change(u,'원복 입구로',0,r[8])
    else change(u,'벗기',kind==='신발'?2.1:1.38)
    break
   case '벗기':a.look34=u.p;u.worn=false;u.held=true;settle(u);break
   case '계산대로':change(u,'포장',2.36);break
   case '포장':end(u,'구매');break
   case '제자리로':change(u,'다시 걸기',1.2);break
   case '다시 걸기':end(u,'반납');break
  }
 }
 function unseat(u){
  if(!u.seat)return
  leaveChair(u.a);release(u.a);u.seat=null
 }
 function paid(a){end(a.o35.u,'구매',true)}
 function settle(u){
  u.a.look34=u.p
  const shop=f.shops.find(s=>s.title===u.r[3]||f.p.roomNames[s.room]===u.r[3])
  if(u.buy&&shop&&!shop.food&&shop.sequence.includes('bag')&&queue(u.a,null,[shop])){
   u.native=true;u.cashRetry=0;u.wait=u.start=t;u.phase='결제 대기';u.until=Infinity;note(u,u.phase)
  }else change(u,'제자리로',0,spot(u.s))
 }
 function tick(time){
  t=time
  for(let i=refills.length-1;i>=0;i--){
   const u=refills[i];if(t<u.refill)continue
   mask(u.s,false);touch.release(u.s,u.a.id);note(u,'재진열');refills.splice(i,1)
  }
  for(let u of open){
   if(u.side==='take'&&t-u.fAt>.95){mask(u.alt,true);u.side='bring';redirect(u.b,u.friendPoint)}
   if(u.side==='replace'&&t-u.fAt>.95){releaseFriend(u);u.side=null}
   if(u.native)continue
   if(t-u.wait>56){end(u,'중단');continue}
   if(t>=u.until)step(u)
  }
  if(t>=next){next=t+4.5;start()}
 }
 function frame(clock){
  now=clock
  for(let u of open){
   const a=u.a,r=u.r,P=u.phase,z=clamp((clock-u.start)/Math.max(.01,u.until-u.start)),v=r[8]
   if(v){
    const inside=['들어가기','닫기','갈아입기','다시 열기','나오기'].includes(P),op=P==='문 열기'||P==='다시 열기'?ease(z):P==='닫기'||P==='문 닫기'?1-ease(z):P==='들어가기'||P==='나오기'?1:0
    door(r[7])?.aperture((r[5]===-2&&['대 보기','비춰 보기','색 비교'].includes(P))?1:op)
    if(inside){
     const k=P==='들어가기'?ease(z):P==='나오기'?1-ease(z):1
     a.rx=a.x+(v[3]-a.x)*k;a.ry=a.y+(v[4]-a.y)*k
     a.walk=P==='들어가기'||P==='나오기'?Math.sin(Math.PI*z):0
     a.phase=clock*5.6
     a.ra=P==='다시 열기'||P==='나오기'?v[5]:v[5]+Math.PI
    }else if(P==='문 닫기')a.ra=v[5]
   }
   if(u.native&&['pay','bag'].includes(a.state)){
    a.reach6=null;u.held=false
   }else pose(a,u,P,z,clock,hands)
   if(u.b){
    let b=u.b
    if(['nod','ready'].includes(u.side)){
     b.nod35=.155*Math.sin(Math.PI*2*(clock-u.fAt)*1.18)*ease((clock-u.fAt)*3)*ease((2.6-clock+u.fAt)*3)
     b.ra=Math.atan2(a.rx-b.rx,a.ry-b.ry)
    }
    if(u.alt)pose(b,u,u.side==='take'?'고르기':u.side==='replace'?'다시 걸기':'들기',clamp((clock-u.fAt)/.94),clock,hands,true)
   }
  }
 }
 function attach(T,scene,batch,view){
  if(ctx)ctx.view=view
  else{
   ctx={T,scene,batch,view,props:new Map(),lights:new T.Group()}
   const sun=new T.DirectionalLight(0xfff8e8,.64)
   sun.position.set(3,6,4)
   ctx.lights.add(sun,new T.HemisphereLight(0xfffbf4,0xeee0cf,.52))
   scene.add(ctx.lights)
  }
  for(let s of stock.values())mask(s,true)
 }
 function paint(list,bones){if(ctx)draw(ctx,list,bones,now)}
 function close(){
  for(let u of open)door(u.r[7])?.aperture(0)
  ctx?.lights.removeFromParent()
  if(ctx)for(let o of ctx.props.values())dispose(o)
  if(frames35.get(key)?.open===open)frames35.delete(key)
 }
 return {open,log,count,transactions,table,begin,paid,tick,frame,arrive,retry,attach,paint,close,get stock(){return stock.size}}
}
const rests={옷:[-.16,1.22,.32],신발:[-.16,.98,.36],모자:[-.14,1.16,.34],안경:[-.115,1.22,.33],목도리:[-.135,1.16,.33],가방:[-.22,1.15,.31],시계:[-.085,1.12,.34],반지:[-.06,1.19,.32]}
const fitPos={모자:[-.117,1.697,.055],안경:[-.105,1.59,.107],목도리:[-.113,1.414,.136],시계:[.035,1.147,.33],반지:[-.003,1.17,.366],가방:[-.21,1.353,.113],신발:[-.135,.47,.36]}
function pose(a,u,P,z,t,hands,friend=false){
 const A=a.o35,kind=u.kind,s=friend?u.alt:u.s
 if(!s||!A)return
 const held=friend?['bring','ready','put','replace'].includes(u.side):u.held
 const outfit=P==='대 보기',wrist=['시계','반지'].includes(kind),head=['모자','안경','목도리'].includes(kind)
 const mix=(x,y,w)=>x.map((v,i)=>v+(y[i]-v)*w)
 let p=rests[kind],d=held?p:null,other=null,touch=null
 if(outfit&&kind==='옷'){d=[-.075,1.372,.246];other=[.13,1.144,.247]}
 if(P==='고르기'||P==='다시 걸기'){
  const at=s.at,local=hands.local(a,[at[0],at[1]+Math.min(.22,s.size[1]*.36),at[2]])
  local[1]=Math.max(.52,Math.min(1.475,local[1]));local[2]=Math.min(.51,local[2]-.025)
  d=P==='다시 걸기'?mix(p,local,ease(z)):local;touch=at
 }
 if(P==='착용'||P==='벗기')d=mix(p,fitPos[kind]||p,ease(P==='착용'?z:1-z))
 if(P==='포장'){d=mix(p,[-.066,.918,.338],ease(z*1.35));other=[.095,1.035,.34]}
 if(wrist&&(P==='착용'||P==='벗기'||u.worn)){
  other=[.023,1.156,.369];if(u.worn&&P!=='벗기')d=[-.115,1.204,.38]
 }
 if(P==='비춰 보기'&&head&&z<.48)d=fitPos[kind]
 if((P==='문 열기'||P==='문 닫기')&&u.r[8])other=[.12+.22*(P==='문 열기'?z:1-z),1.26,.451]
 if(u.kind==='신발'&&!u.seat&&['착용','벗기'].includes(P))a.pose=19
 let h=A.grip
 const set=(p,dir)=>({at:hands.world(a,p),dir,grip:.64})
 const W0=d||[-.2,.79,.17]
 if(A.pose!==P){A.pose=P;A.begin=t;A.smooth=.46}
 if(d||other||A.reaching){
  let target=d||other?{...set(W0,head&&W0[1]>1.39?[.24,.9,.3]:[.38,-.16,.9]),other:other&&set(other,[-.54,-.08,.84]),look:touch||(wrist||kind==='신발'&&P!=='비춰 보기'?hands.world(a,W0):null),tag:kind}:{}
  // 재목표는 새 자세와 이동 중 손 위치에만 적용한다.
  if(A.last!==P||d||other)h.to(t,Math.max(.073,A.smooth-(t-A.begin)),target)
  A.last=P;a.reach6=h.sample(t);A.reaching=!!(d||other||a.reach6.k>.001)
  if(!A.reaching)a.reach6=null
 }
}
function install(e,key){
 if(!/^(?:[1-689]|10)F$/.test(key)||!e.batch?.prefetch)return
 if(!e.batch.wardrobe34)W.bind(e,key)
 e.api.ready.then(()=>{if(e.sim?.frames[key]?.visit36)frames35.set(key+'-36',e.sim.frames[key].visit36);if(e.sim?.outfit35){e.sim.outfit35.attach(G.THREE,e.scene,e.batch,e.shelf);frames35.set(key,e.sim.outfit35)}})
}
function object(T,k,item,person){
 let group=new T.Group(),t=item.색||0x537063
 group.name='착용 · '+k+' / '+item.id
 const gold=k==='반지'?t:0xd3a15e,edge=k==='안경'?t:0x343441
 function piece(g,c,x=0,y=0,z=0){
  let m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:c===gold?.28:.72,metalness:c===gold?.64:0,side:T.DoubleSide}))
  m.position.set(x,y,z);group.add(m);return m
 }
 function ball(x,y,z,w,h,d,c){return piece(new T.SphereGeometry(1,28,18).scale(w,h,d),c,x,y,z)}
 function tab(x,y,z,w,h,d,c){return piece(new T.BoxGeometry(w,h,d),c,x,y,z)}
 function tube(P,r,c){return piece(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(q=>new T.Vector3(...q))),24,r,8,false),c)}
 function loop(x,y,z,r,h,c){return piece(new T.TorusGeometry(r,h,10,40),c,x,y,z)}
 if(k==='옷'||k==='신발'||k==='가방'){
  const parts=W.shape(item.id,{...person,색:item.색,상태:'착용'}).parts.filter(q=>k!=='신발'||q.관절===5||item.형==='부츠'&&q.관절===4)
  const g=merged(T,parts.map(q=>{
   let color=q.color||Array.from(q.position,(x,i)=>new T.Color(q.색||t).toArray()[i%3])
   return {...q,color}
  }))
  if(k==='신발'){
   const p=g.attributes.position;let m=[]
   for(let i=0;i<g.index.count;i+=3){
    const a=g.index.array[i]
    if(p.getX(a)<0)m.push(...g.index.array.subarray(i,i+3))
   }
   if(m.length)g.setIndex(m)
  }
  let o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide}))
  group.add(o);const b=g.boundingBox
  o.position.set(-(b.max.x+b.min.x)*.5,-b.max.y,-(b.max.z+b.min.z)*.5)
  if(k==='옷'){
   o.position.y-=.053;o.scale.x=.93;o.scale.z=.49
   tube([[-.202,-.128,0],[0,-.042,0],[.202,-.128,0]],.008,0x96603e)
   tube([[0,-.048,0],[0,-.007,0],[-.023,.006,0],[-.018,.039,0],[.014,.033,0]],.0035,gold)
  }else if(k==='신발'){o.rotation.y=-1.01;const m=b.getCenter(new T.Vector3()).applyEuler(o.rotation);o.position.x=-m.x;o.position.z=-m.z}
  else{o.scale.z=.8}
 }else if(k==='쇼핑백'){
  let ivory=0xe7dbc6
  for(let s of [-1,1]){
   tab(.164*s,-.284,0,.004,.34,.14,0x89664c)
   tab(0,-.284,s*.071,.332,.34,.003,ivory)
   tube([[-.088,-.154,s*.074],[-.065,-.039,s*.022],[0,0,0],[.065,-.039,s*.022],[.088,-.154,s*.074]],.0044,0x674734)
   for(let x of [-.088,.088])loop(x,-.151,s*.074,.009,.0025,gold)
  }
  tab(0,-.451,0,.332,.006,.14,ivory);tab(0,-.243,0,.292,.207,.117,t)
  tab(0,-.409,.074,.332,.014,.002,0x734d39)
 }else if(k==='모자'){
  ball(0,.038,-.011,.122,.082,.133,t)
  ball(0,.001,.087,.117,.012,.12,t)
  const b=loop(0,.017,-.008,.122,.005,0xdbc7a6);b.rotation.x=Math.PI/2
  ball(0,.121,0,.009,.006,.009,gold)
  for(let j of [-1,1])tube([[0,.116,0],[j*.054,.104,.047],[j*.084,.068,.059],[j*.096,.026,.064]],.0017,0xd8cab4)
 }else if(k==='안경'){
  for(let j of [-1,1]){
   loop(.036*j,0,0,.032,.0038,edge).scale.y=.81
   const l=ball(.036*j,0,0,.032,.026,.002,0x6a8b91)
   l.material.transparent=true;l.material.opacity=.26;l.material.depthWrite=false
   tube([[.063*j,.012,0],[.075*j,.007,-.016],[.088*j,.005,-.086],[.085*j,-.008,-.132]],.003,edge)
   ball(.067*j,.012,0,.004,.004,.006,gold)
  }
  tube([[-.006,.006,0],[0,.009,.005],[.006,.006,0]],.002,gold)
 }else if(k==='목도리'){
  for(let i=0;i<5;i++){let m=loop(0,i*.021,0,.107+.004*Math.sin(4*i),.031,i===3?0xe4c78e:t);m.rotation.x=1.51+i*.03;m.scale.x=1.09}
  for(let s of [-1,1])for(let j=0;j<10;j++){
   const x=s*.073+(j-5)*.0108,y=-.32+.048*s+.006*Math.cos(j)
   tube([[x,.058,.094],[x*.79,-.055,.139],[x*.98,-.19,.165],[x*1.15,y,.151]],.0078,[2,7].includes(j)?0xe8c999:t)
   tube([[x*1.15,y,.151],[x*1.18,y-.035,.147]],.0026,0xe5c996)
  }
 }else if(k==='시계'){
  for(let i=-5;i<=5;i++){let m=loop(0,i*.0023,0,.031,.0031,i===-5||i===5?gold:0x543832);m.rotation.x=Math.PI/2}
  loop(0,0,.035,.021,.003,gold);ball(0,0,.034,.021,.021,.004,t)
  for(let i=0;i<12;i++)ball(.017*Math.sin(i*.5236),.017*Math.cos(i*.5236),.039,.0012,.0012,.001,0xf7eace)
  tab(.004,.004,.04,.0016,.015,.001,gold).rotation.z=-.69
  tab(-.004,.002,.04,.011,.0016,.001,gold).rotation.z=-.4
 }else if(k==='반지'){
  loop(0,0,0,.0104,.0022,gold).rotation.x=Math.PI/2
  loop(0,0,.011,.005,.0016,gold)
  piece(new T.OctahedronGeometry(.0055,0),0xbadede,0,0,.013)
 }
 return group
}
function draw(ctx,list,bones,t){
 const {T,scene,props}=ctx,used=new Set()
 for(let j=0;j<list.length;j++){
  const a=list[j],A=a.o35,u=A?.u
  if(!A&&!a.bag35)continue
  const bone=(n,x=0,y=0,z=0)=>{
   let k=j*288+n*12
   const p=i=>bones[k+i+3]+x*bones[k+i]+y*bones[k+i+1]+z*bones[k+i+2]
   return new T.Vector3(p(0),p(4),p(8))
  }
  const H=a.stature||1,yaw=a.ra
  function get(k,sku){
   const id=a.id+'-'+k+'-'+sku.id+'-'+sku.색
   let g=props.get(id)
   if(!g){g=object(T,k,sku,u?.p);props.set(id,g);scene.add(g)}
   g.scale.setScalar(1);g.rotation.set(0,yaw,0)
   used.add(id);return g
  }
  if(a.bag35||u?.phase==='포장'&&!A.friend){
   const g=get('쇼핑백',a.bag35?{id:a.bag35.item,색:a.bag35.color}:u.sku)
   g.position.copy(bone(14,0,.62,0));g.rotation.y+=1.21
  }
  if(!u||A.hidden)continue
  const friend=A.friend,k=u.kind,sku=friend?u.shade:u.sku
  if(friend&&(!u.alt||!['bring','ready','put','replace'].includes(u.side)))continue
  const held=friend||u.held,acc=['시계','반지','안경','모자','목도리'].includes(k)
  if(!friend&&u.native&&(a.state==='pay'||a.state==='bag')){
   const o=get(k,sku),approach=.49
   const dx=Math.sin(yaw),dz=Math.cos(yaw),x=a.rx+dx*approach,z=a.ry+dz*approach
   const ground=ctx.ground??(G.PEOPLE_FLOOR?.[u.r[0]]?.ground||0)
   const pack=a.state==='bag'?ease((t-a.since)/Math.max(.6,a.due-a.since)):0
   o.rotation.x=Math.PI*.5
   o.scale.setScalar((k==='옷'?.46:.78)*(1-pack*.89))
   const bound=new T.Box3().setFromObject(o),center=bound.getCenter(new T.Vector3())
   o.position.add(new T.Vector3(x-center.x,ground+(a.s?.top||.92)+.005-bound.min.y,z-center.z))
   if(pack>0)o.position.lerp(bone(14,0,.56,0).add(new T.Vector3(0,-.21,0)),pack)
   continue
  }
  if(!held&&!(u.worn&&acc))continue
  const z=clamp((t-u.start)/Math.max(.01,u.until-u.start))
  if(!friend&&u.phase==='포장'&&z>.82)continue
  const o=get(k,sku),p=bone(11,0,.72,0),v=bone(14,0,.7,0)
  if(k==='모자'){p.x+=.073*Math.cos(yaw);p.z-=.073*Math.sin(yaw)}
  if(k==='목도리')p.y-=.049
  if(k==='안경'){p.x+=.061*Math.cos(yaw);p.z-=.061*Math.sin(yaw)}
  o.position.copy(p)
  if(!friend&&acc){
   const q=k==='모자'?bone(2,0,.19,-.008):k==='안경'?bone(2,0,.117,.122):k==='목도리'?bone(1,0,.43,.016):k==='시계'?bone(14,0,.164,0):bone(14,-.009,.694,.013)
   const w=u.phase==='착용'?ease(2*z-1):u.phase==='벗기'?1-ease(2*z):u.worn?1:0
   o.position.lerp(q,w)
   if(w>0){
    const k0=j*288+(k==='시계'||k==='반지'?14:k==='목도리'?1:2)*12
    const axis=i=>new T.Vector3(bones[k0+i],bones[k0+i+4],bones[k0+i+8]).normalize()
    const b=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(axis(0),axis(1),axis(2)))
    if(k==='시계'||k==='반지')globalThis.Outfit36?.dial(T,b,axis,yaw)
    o.quaternion.slerp(b,w);o.scale.setScalar((1+(H-1)*w)*(k==='시계'?1+.10*w:1))
   }
  }
  if(!friend&&u.phase==='포장'){
   o.position.lerp(v.add(new T.Vector3(0,-.25,0)),ease(z*1.25));o.scale.setScalar(1-.76*ease(z*1.25))
  }
 }
 for(let [id,o] of props)if(!used.has(id)){dispose(o);props.delete(id)}
}

// 한 층을 다시 만들지 않아도 계절 버튼을 누른 다음 그리기에 다시 재단한다.
const saved=new WeakMap()
function refresh(key,owner,apply){
 const prev=saved.get(owner),season=W.season()
 if(prev?.season===season)return
 saved.set(owner,{key,season})
 if(prev||owner.doorChange35){if(owner.doorChange35)owner.doorChange35=false;apply(prev?.season)}
}
function reskin4(racks){
 for(let r of racks)for(let z of r.zones){
  if(!z.look35)continue
  const {key,hang,factor}=z.look35
  for(let a of z.fine[0].parts)if(a)for(let j=0;j<a.length;j+=28){
   let color=ink(key,Math.floor(j/28))
   if(a[j+15]===18||a[j+15]===15)continue
   for(let c=0;c<3;c++)a[j+12+c]=(color>>>(16-8*c)&255)/255
   if(hang&&a[j+5]>.18){const h=a[j+5];a[j+5]*=len()/factor;a[j+1]+=(h-a[j+5])*.5}
  }
  z.look35.factor=len()
 }
}
function reskin6(lots){
 for(let o of lots)if(o.look35){
  o.main=dye(o.key,'#ffffff')
  if(o.rn!==-1)for(let p of o.parts){
    p.z+=p.h;p.h*=len()/o.look35;p.z-=p.h
  }
  o.look35=len()
 }
}
function reskinWindows(active,nodes){
 for(let node of nodes){
  const g=node.geos[2]
  if(!g)continue
  g.dispose();node.geos[2]=null
 }
 active.length=0
}

const api={interior,redress40,refresh,reskin4,reskin6,reskinWindows,object,draw,connect,install,frames:frames35,cabin,mountRooms,curtains,forms,stock,windowRack,pick,profile,dressed,dye,ink,len,pose,merged,dispose,rows}
G.Outfit35=api
// PUBLIC35
})(window)
