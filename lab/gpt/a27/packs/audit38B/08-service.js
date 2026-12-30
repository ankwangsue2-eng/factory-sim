;(function(G){
'use strict'
const A=G.Audit36,B=G.Audit37,C=G.Audit38B;if(!C)return
const {abs,min,max,sin,cos,atan2,hypot,PI}=Math
const trees=new WeakMap(),date=A.flags.get('date')||'2026-12-26'
C.winter=/-12-\d\d$|-01-0[1-6]$/.test(date)
C.tree=(T,scene,g)=>{
 if(trees.has(scene))return trees.get(scene)
 const o=new T.Group();o.name='입구 중앙 안내대 겨울 장식';scene.add(o);trees.set(scene,o)
 // Branches are clear of the ground. The trunk rests on the existing circular plinth.
 o.position.set(300,g+1.06,15.3865)
 const parts=[],mats=new Map()
 function add(geom,col,x,y,z){
  if(!mats.has(col))mats.set(col,new T.MeshStandardMaterial({color:col,roughness:.61}))
  const p=new T.Mesh(geom,mats.get(col));p.position.set(x,y,z);o.add(p);parts.push(geom)
 }
 add(new T.CylinderGeometry(.108,.14,.45,12),0x7f5442,0,.225,0)
 for(let i=0;i<5;i++)add(new T.ConeGeometry(.93-i*.143,1.03-i*.032,18),[0x134336,0x175442,0x18644d,0x22745b,0x288265][i],0,.69+i*.397,0)
 const ball=new T.IcosahedronGeometry(1,1),tints=[0xcd3543,0xf5ce73,0xffeed6,0xb27038]
 const m=new T.InstancedMesh(ball,new T.MeshStandardMaterial({metalness:.31,roughness:.25}),82)
 for(let i=0;i<82;i++){
  const u=i/82,rad=.848-.72*u,r=i*2.39996,scale=i%4?.039:.062
  m.setColorAt(i,new T.Color(tints[i%4]));m.setMatrixAt(i,new T.Matrix4().makeScale(scale,scale,scale).setPosition(sin(r)*rad,.316+u*2.125,cos(r)*rad))
 }
 o.add(m);add(new T.OctahedronGeometry(.163),0xffce6a,0,2.791,0)
 o.userData.free38=()=>{for(let p of parts)p.dispose();for(let p of mats.values())p.dispose();ball.dispose();m.material.dispose();m.dispose?.();scene.remove(o)}
 return o
}
B.wrap(A,'dressFloor',(old,T,scene,s,g)=>{old(T,scene,s,g);/* 안내대 위 큰 나무: 안내 직원 자리와 겹치고 여름에도 나와서 끔(12/27 눈검사). 겨울 장식은 ?tree38=1 일 때만 */if(C.winter&&(G.ANS_SEASON||'여름')==='겨울'&&/[?&]tree38=1(&|$)/.test(G.location?.search||'')&&s.frames['1F'])C.tree(T,scene,g)})
B.wrap(A,'dispose36',(old,scene)=>{trees.get(scene)?.userData.free38();trees.delete(scene);return old(scene)})
const speech=C.chats=new Map(),found=C.claims=new Map(),cases=new Set()
C.resetters.push(()=>{speech.clear();cases.clear();found.clear()})
;(G.Left46??=[]).push(k=>{for(const [id,p] of speech)if(p.a.f?.key===k)speech.delete(id)})// 하던 말이 떠난 층 사람을 붙잡고 있던 것(12/31)
const langTag={en:'en-US',zh:'zh-CN',ja:'ja-JP',vi:'vi-VN',ko:'ko-KR'}
C.say=(a,lang,line)=>{
 const voice=G.speechSynthesis,tag=langTag[lang]
 A.notify(Math.floor(A.now*10),a.f.key,'talk38',line)
 if(A.flags.get('voice38')!=='1'||!G.SpeechSynthesisUtterance||!voice||voice.pending)return false
 const v=voice.getVoices().find(v=>v.localService&&v.lang.replace('_','-').toLowerCase().startsWith(tag.slice(0,2)))
 if(!v)return false
 const u=new G.SpeechSynthesisUtterance(line);u.voice=v;u.lang=tag;voice.speak(u);return true
}
C.talk=(a,b,t,d)=>{
 const lang=a.locale36,q=B.translations[lang]
 if(!q||!b||!a.f||a.f!==b.f)return
 const p={a,b,lang,t,d:max(.4,d),lines:[q[0],'안내 데스크를 찾으십니다.','이쪽으로 오세요.',q[1]],step:-1}
 speech.set(B.key(a),p)
}
const prior=C.timed
C.timed=(a,k,t,d,b)=>{
 prior(a,k,t,d,b)
 if(b&&a.locale36&&['consult','help','order'].includes(k))C.talk(a,b,t,d)
 if(k==='pay'&&b){
  A.freeHand(a);const cup=a.carry6?.find(q=>q.how==='cup'&&!q.off)
  if(cup)a.xs6=-cup.side
  a.payment38={b,t,d,side:a.xs6||1}
 }
 if(k==='bag'&&b&&C.winter&&a.new6){
  const id=a.new6.id37??=++B.serial
  a.new6.gift38=id
  a.gift38=b.gift38={a,b,t,d,id,box:a.new6,side:a.new6.side}
 }
}
C.dialog=(t,p)=>{
 const {a,b,lang,lines}=p,u=(t-p.t)/p.d
 if(u<0||u>=1||a.f!==b.f){
  for(const o of [a,b])if(o.speech6?.by38)o.speech6=null
  speech.delete(B.key(a));return
 }
 const j=Math.floor(u*4),s=j===0?a:b,l=j===0||j===3?lang:'ko'
 if(j!==p.step){p.step=j;C.log('talk',{id:B.key(s),turn:j,text:lines[j],voice:C.say(s,l,lines[j]),lang:l})}
 for(const o of [a,b]){
  const active=o===s
  o.speech6={by38:true,lift:active?.71:.06,intensity:active?.76:.15,nod:(active?.043:.081)*sin(6.8*t),bye:j===3&&active?.19:0}
 }
}
const model=(u,r)=>u.map((x,i)=>x+r[i])
C.register=(owner,item,at)=>{
 if(!item||!owner||!owner.carry6?.includes(item))return
 const id=item.id37??=++B.serial
 if(found.has(id))return
 const claim={id,item,owner:B.key(owner),at,stage:'reported',kind:item.kind}
 found.set(id,claim);return claim
}
C.reclaim=(a,staff,id,token,t)=>{
 const q=found.get(id)
 if(!q||q.stage!=='desk'||q.owner!==B.key(a)||id!==token||q.staff!==staff||a.f!==staff.f||hypot(a.x-staff.x,a.y-staff.y)>1.28)return false
 q.stage='handoff';q.t=t;q.a=a;return true
}
const point=(a,b)=>[.5*(a.x+b.x),1.047,.5*(a.y+b.y)]
B.wrap(A,'call',(old,kind,k)=>{
 const ok=old(kind,k)
 if(!ok||!['lost','found','aid'].includes(kind))return ok
 const f=k||G.People6?.live?.key,v=B.sim()?.active||[],a=v.find(a=>a.f?.key===f&&a.event37?.kind===kind&&a.event37.at===A.now)
 if(!a)return ok
 const item=kind==='found'?a.carry6?.find(o=>o.how==='hand'&&!o.off):null
 const q={a,kind,start:A.now,claim:C.register(a,item,A.now),ev:a.event37}
 if(q.claim)a.claim38=q.claim.id
 cases.add(q);return ok
})
C.incident=(q,t)=>{
 const {a,ev,kind,claim}=q
 if(!a.f||A.now-q.start>45){if(!claim||claim.stage==='reported')cases.delete(q);return}
 if(!ev.assisted)return
 const b=q.b||B.sim()?.active.find(o=>B.key(o)===ev.by&&o.f===a.f)
 if(!b||b.f!==a.f||hypot(b.x-a.x,b.y-a.y)>1.54)return
 q.b=b;q.t??=t;const age=t-q.t
 if(!b.goal&&!a.goal){b.a=atan2(a.x-b.x,a.y-b.y);a.a=b.a+PI}
 if(kind==='found'){
  if(!claim||hypot(a.x-b.x,a.y-b.y)>1.28||a.goal||b.goal)return
  const s=claim
  if(s.stage==='reported'){
   s.staff=b;s.stage='desk';s.item.off=true
   C.log('check-item',{id:s.id,owner:s.owner,staff:B.key(b)})
  }
  if(s.stage==='desk'&&age>=1)C.reclaim(a,b,s.id,a.claim38,t)
  if(s.stage==='handoff'&&t-s.t>=1.65){
   s.item.off=false;s.stage='returned';a.claim38=null;s.a=null;s.staff=null;cases.delete(q)
   C.log('returned',{id:s.id,owner:s.owner})
  }
 }else{
  if(kind==='lost'&&!a.fam6?.kids?.every(c=>c.f===a.f&&hypot(c.x-a.x,c.y-a.y)<1.85))return
  b.alert38={kind,to:a,end:t+.34}
  if(age>3){C.log(kind==='lost'?'family-check':'aid-contact',{who:B.key(a),staff:B.key(b)});cases.delete(q)}
 }
}
A.observers.push(()=>{
 const s=B.sim();if(!s||A.drill)return
 for(const p of speech.values())C.dialog(s.clock,p)
 for(const q of cases)C.incident(q,s.clock)
})
C.otherTouch=(a,m,t,u)=>{
 for(const q of cases){
  if(!q.b||q.a!==a&&q.b!==a)continue
  const h=q.claim,back=q.b===a
  if(h?.stage==='handoff'&&m===1){
   const r=(t-h.t)/1.65
   return {p:point(q.a,q.b),dir:[0,-.28,.96],w:C.ease(3*r)*C.ease(3*(1-r)),tag:'return'}
  }
  if(back&&a.alert38?.end>t&&m===1){
   const y=a.alert38.kind==='aid'?.96:1.15
   return {p:C.world(a,[.14,y,.37]),dir:[0,-.32,.94],w:.74,tag:'help'}
  }
 }
}
B.wrap(A,'props36',(old,a,j,M,part,g,n,t)=>{
 old(a,j,M,part,g,n,t)
 for(const s of found.values()){
  if(G.Audit39?.claims)continue
  if(s.stage!=='desk'&&s.stage!=='handoff')continue
  const holder=s.stage==='handoff'&&t-s.t>=.825?s.a:s.staff
  if(a!==holder)continue
  const [x,y,z]=C.palm(j,M,n,1,.097)
  part(x,y-.19,z,.206,.256,.122,a.ra,0xaa683b)
  for(let k of [-1,1])part(x+k*.036*cos(a.ra),y-.039,z-k*.036*sin(a.ra),.009,.096,.014,a.ra,0x57382d)
 }
 if(G.Audit39?.ribbon)return G.Audit39.ribbon(a,j,M,part,g,n,t)
 const q=a.gift38
 if(q&&q.t<=t&&t<=q.t+q.d&&a===(t<q.t+q.d*.5?q.b:q.a)){
  const v=a.contact37?.find(e=>e?.time===t&&e?.token),p=v?.tip
  if(p){
   const [x,y,z]=p
   part(x,g+y-.086,z,.173,.143,.112,a.ra,0xb73541)
   part(x,g+y-.086,z,.023,.145,.116,a.ra,0xf8d895)
   part(x,g+y-.013,z,.177,.006,.02,a.ra,0xf8d895)
  }
 }
})
})(globalThis)
