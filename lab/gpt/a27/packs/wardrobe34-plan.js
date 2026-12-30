/* AN'S · 34 · person has a stable public ID, never the roster row or random motion phase */
;(function(G,W){
'use strict'
if(W.book)return
const H=W.hash,F=[1,3,5,6,9,11,13,15,17,19],M=[2,4,7,8,10,12,14,16,18,20],K=[21,22,23,24]
const id=n=>'guest_'+String(n).padStart(2,'0'),draw=(l,h)=>l[h%l.length]
const crew=['brand','desk','office','clean','tech','cook','cinema','security','valet','parking']
const jobs={판매:'brand',안내:'desk',보안:'security',미화:'clean',시설:'tech',발렛:'valet',주차:'parking',조리:'cook',매점:'cinema',사무:'office'}
const nonuniform=s=>s==='guest'||!s
function station(a){
 if(a.uniform38)return a.uniform38
 if(crew.includes(a.work6)||jobs[a.work6])return jobs[a.work6]||a.work6
 if(nonuniform(a.role))return null
 return a.role==='employee'?'office':a.role==='chef'?'cook':a.role==='server'||a.station?.food?'cinema':a.role==='patrol'?(a.kind6==='보안'?'security':'clean'):a.role==='host'&&a.kind6==='serve'?'cook':a.role==='desk'?'desk':'brand'
}
// 살색 옷 막기(12/27): 윗옷·아래·겉옷 색이 그 사람 피부색과 비슷하면 웃통을 벗은 것처럼 보임 → 같은 옷의 다른 색으로.
// 피부색은 얼굴 그림(people-near-guest_NN 의 옆얼굴·목)에서 잰 값. 옷 색표와 구워 둔 옷본의 색 열쇠는 그대로 둠. 검사 tools/skin_cloth_check.cjs
const skins27='e7bfa6 daaa8b e7bca2 daa787 e4b89b e1b79b d7a07f dca88a e9bea4 d89c7a cca78e c6987d e5bea7 e2af90 e5b89c d59d7b e1b79c d7a382 e4b79b d9a180 ebc4a7 e8c6ab e4b99c ecccb4 e4b89b ecc5a9 e0b291'.split(' ').map(v=>parseInt(v,16))
const lab27=new Map(),near27=new Map()
function toLab27(h){
 if(lab27.has(h))return lab27.get(h)
 const [r,g,b]=[h>>16,h>>8&255,h&255].map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4),f=t=>t>216/24389?Math.cbrt(t):(24389/27*t+16)/116
 const x=f((.4124564*r+.3575761*g+.1804375*b)/.95047),y=f(.2126729*r+.7151522*g+.072175*b),z=f((.0193339*r+.119192*g+.9503041*b)/1.08883),q=[116*y-16,500*(x-y),200*(y-z)]
 lab27.set(h,q);return q
}
function apart27(p,q){// CIEDE2000
 const [L,a,b]=toLab27(p),[M,c,d]=toLab27(q),R=Math.PI/180,m7=((Math.hypot(a,b)+Math.hypot(c,d))/2)**7,G0=.5*(1-Math.sqrt(m7/(m7+25**7)))
 const a1=a*(1+G0),a2=c*(1+G0),C1=Math.hypot(a1,b),C2=Math.hypot(a2,d),ang=(y,x)=>x||y?(Math.atan2(y,x)/R+360)%360:0,h1=ang(b,a1),h2=ang(d,a2)
 let dh=C1*C2?h2-h1:0;if(dh>180)dh-=360;else if(dh<-180)dh+=360
 let h=C1*C2?(h1+h2)/2:h1+h2;if(C1*C2&&Math.abs(h1-h2)>180)h+=h1+h2<360?180:-180
 const dH=2*Math.sqrt(C1*C2)*Math.sin(dh*R/2),Lm=(L+M)/2,Cm=(C1+C2)/2,t=1-.17*Math.cos((h-30)*R)+.24*Math.cos(2*h*R)+.32*Math.cos((3*h+6)*R)-.2*Math.cos((4*h-63)*R)
 const x=(M-L)/(1+.015*(Lm-50)**2/Math.sqrt(20+(Lm-50)**2)),y=(C2-C1)/(1+.045*Cm),z=dH/(1+.015*Cm*t),c7=Cm**7,rt=-Math.sin(60*Math.exp(-(((h-275)/25)**2))*R)*2*Math.sqrt(c7/(c7+25**7))
 return Math.sqrt(x*x+y*y+z*z+rt*y*z)
}
// 윗옷은 빛 받은 살이 그림보다 밝아서 제 얼굴색만 보면 놓침(지하 1층 살구색 반팔) → 모든 피부색과 견줌. 커플룩은 두 사람이 같은 색을 나눠 입으므로 역시 모두와
function skinny27(face,ink,all=false){
 const n=all?0:+String(face).slice(-2)||0,key=n+'/'+ink
 if(!near27.has(key)){// 살구·베이지·연갈색 계열(색 각도 25~80도, 채도 11 이상)이면서 CIEDE2000 10.5 미만(더 또렷한 살구·갈색은 14 미만). 색 계열을 안 보고 18 로 하면 흰색·크림·회색 옷까지 걸림
  const s=skins27[n-1],e=Math.min(...(n&&s?[s]:skins27).map(v=>apart27(v,ink))),[,a,b]=toLab27(ink),h=Math.atan2(b,a)*180/Math.PI,c=Math.hypot(a,b)
  near27.set(key,h>25&&h<80&&c>11&&(e<10.5||e<14&&h>30&&h<78&&c>14))}
 return near27.get(key)
}
function dress27(p,tag){
 for(const slot of ['윗옷','아래','겉옷']){
  const it=p[slot],all=slot==='윗옷'||p.커플룩;if(!it||!skinny27(p.얼굴,it.색,all))continue
  const list=(W.get(it.id)?.색||[]).filter(c=>!skinny27(p.얼굴,c,all))
  p[slot]={...it,전27:it.색,색:draw(list.length?list:[0xd8e7ed,0xb9c9b4,0x8fa9bd],H(tag+slot+'skin27'))}
 }
}
const cache=new Map()
function candidates(k,u,age,s){
 const key=[W.size,k,u,age,s].join('/')
 if(!cache.has(key))cache.set(key,W.find({칸:k,누구:u,나이:age,계절:s}).filter(o=>!/^(W34_|wm34_|k34_)/.test(o.id)))
 return cache.get(key)
}
function identity(seed,o={}){
 const uid=String(seed),n=H(uid+'|identity'),job=o.제복||station(o),isStaff=!!job
 const eligible=o.얼굴||null,sex=o.누구||(o.나이<3?'아기':o.나이<15?'아이':eligible?(F.includes(+eligible.slice(-2))?'여':'남'):n%2?'남':'여')
 const age=o.나이??(sex==='아기'?1:sex==='아이'?[5,7,10,10][n%4]:isStaff?20+n%37:16+n%61)
 const isKid=sex==='아이',isBaby=sex==='아기'
 const pool=isKid?K:sex==='여'?F:M
 // 같은 제복의 성인도 연령과 성별에 맞는 원형에서 시작한다. 11·12는 얼굴 보정표가 없는 원형.
 const facePool=isStaff&&G.ANS_FACES38?.crewFace?G.ANS_FACES38.crewFace(sex,age):pool
 const face=eligible||(isBaby?'baby':id(draw(facePool,H(uid+'|face'))))
 const partner=!isStaff&&o.커플!=null&&String(o.커플)!==''?String(o.커플):null
 const match=!!(partner&&(o.커플룩??(H(partner+'|twins')%4===0)))
 return {seed:uid,누구:sex,나이:age,얼굴:face,제복:job,직원:isStaff,아이:isKid,아기:isBaby,커플:partner,커플룩:match,보호자:o.보호자??null,실내:o.실내!==false,체형:1+(H(uid+'|frame')%61-30)*.001,몸:o.몸||job||face}
}
const tones=[0x1c1b20,0x282528,0x383331,0x433630,0x443836,0x302830,0x34292d,0x28333a,0x222932,0x454649,0x514440,0x55473b,0x5a3d35,0x36262b,0x3c332d,0x45403f]
const trims=[0x635245,0x4a433f,0x7d7369,0x49333a,0x41291e,0x253447,0xba976c,0x5d3722,0x32302e,0x492c25,0x555154,0x403c36,0x524332,0x282935,0x936751,0x787671]
// 원형 번호와 얼굴, 배역 번호는 중복 판정에 쓰지 않는다.
// 겉옷을 벗거나 가방을 내려놓아도 같은 조합이 되지 않게 두 상태를 함께 예약한다.
function outfit38(p,outer){
 const shoe=p.신발,bag=p.가방,coat=outer&&p.상태!=='팔걸이'&&p.겉옷
 const top=p.직원?p.제복:(coat||p.윗옷)?.색
 const bottom=p.직원?p.제복:p.아래?.색
 const basic=[top,bottom,shoe?.색].join('/')
 return [basic,shoe?.형||'',shoe?.배색||0,bag?.형||'',bag?.색||0,bag?.배색||0].join('|')
}
function uniformShade(n){
 // 16개 기본색 사이를 남색·갈색·회색 계열에서만 넓힌다. 같은 제복은 갑피 색부터 다르다.
 const v=tones[n&15],r=n>>4
 return v+((r&3)*6<<16)+((r>>2&3)*5<<8)+(r>>4&3)*6
}
function signature(p){
 // Keys use visible colours, never actor IDs, variant numbers or bag-only differences.
 const s=p.신발
 const shoes=p.직원&&!G.ANS_FACES38?.crewFace?[s.색,s.배색].join('.'):s.색
 const top=p.직원?p.제복:p.윗옷.색,leg=p.직원?p.제복:p.아래.색
 const out=p.겉옷&&p.상태!=='팔걸이'?p.겉옷.색:top
 const key=[top,leg,shoes].join('/')
 const worn=[out,leg,shoes].join('/')
 const full=[p.얼굴,p.머리.원형,p.머리.색,top,leg,out,shoes,p.가방?.형||'',p.가방?.색||0].join('/')
 return {key,worn,full,head:[p.얼굴,p.머리.원형,p.머리.색,p.체형].join('/')}
}
function variant(t,season,attempt,summerId){
 const p={...t,계절:season},u=p.누구
 const n=tag=>H(p.seed+'|'+tag),base=(p.커플룩?'pair:'+p.커플:p.seed)+'|'+season+'|'
 const pick=(slot,nonce=0,stable=false)=>{
  let list=candidates(slot,u,p.나이,season)
  if(p.커플룩&&['윗옷','아래','겉옷','신발'].includes(slot))list=list.filter(o=>o.누구.includes('여')&&o.누구.includes('남')&&o.나이[0]<=15&&o.나이[1]>=90)
  if(!p.직원&&slot==='신발'){
   const best=list.filter(o=>(o.id==='base34_35')===(season==='겨울'))
   if(best.length)list=best
  }
  if(!list.length)return null
  const r=(stable?p.seed+'|':base)+slot+'/'+nonce
  const it=draw(list,H(r)),색=draw(it.색,H(r+'ink'))
  return W.shape(it.id,{...p,색})
 }
 const h=pick('머리',0,true)
 if(!h)throw Error('머리 등록 없음 '+u)
 if(p.나이>=60&&n('gray')%3!==0)h.색=draw([0x534a43,0x7a6f67,0x918479,0xb5a9a3],n('silver'))
 h.원형=h.원형||p.얼굴
 if(p.아이&&[21,23].includes(Number(p.얼굴.slice(-2))))h.원형=p.얼굴
 p.머리=h
 const w=H(base+'indoors')%100
 const outer=!p.직원&&season!=='여름'
 p.상태=outer?(p.실내&&!p.아기?(season==='겨울'?(w<31?'열림':'착용'):w%3?'열림':'착용'):'착용'):'착용'
 if(p.직원){
  p.윗옷=p.아래=p.겉옷=p.가방=null
  p.신발=pick('신발',attempt)
  const extra=G.ANS_FACES38?.crewFace
  const a=extra?(n('shoe')+attempt*97)%1024:(n('shoe')+attempt*97)%256
  Object.assign(p.신발,{형:'단화',색:extra?uniformShade(a):tones[a%16],배색:trims[a>>4&15]})
 }else{
  p.윗옷=pick('윗옷',Math.floor(attempt/9));p.아래=pick('아래',Math.floor(attempt/3))
  p.겉옷=outer?pick('겉옷',Math.floor(attempt/5)):null
  p.신발=pick('신발',attempt)
  p.가방=n('bag')%100<(p.아이?34:u==='여'?72:43)?pick('가방'):null
 }
 if(!p.신발||!p.직원&&(!p.아래||!p.윗옷))throw Error('윗옷·아래·신발 등록 확인 '+u)
 if(p.상태==='팔걸이'&&p.가방?.형==='토트')p.가방=null
 p.소품=n('acc')%100<(p.직원?20:season==='겨울'?65:31)?pick('소품'):null
 if(p.직원&&p.소품?.형!=='안경')p.소품=null
 if(p.아이&&[21,23].includes(Number(h.원형.slice(-2)))&&p.소품?.형==='모자')p.소품=null
 if(p.아기)p.소품=null
 if(!p.직원&&season==='겨울'){
  const scarf=candidates('소품',u,p.나이,season).find(q=>W.shape(q.id,{겉만:true}).형==='목도리')
  if(scarf)p.소품=W.shape(scarf.id,{...p,색:draw(scarf.색,H(base+'scarf'))})
 }
 const light40=!p.직원&&season==='여름'?{...p}:null
 W.partner?.(p,attempt)
 // Do this after W/M/K have chosen the complete look, before its signature is reserved.
 if(light40){
  p.겉옷=null
  p.상태='착용'
  const winter=q=>q&&/목도리|머플러|스카프|장갑|귀마개|털모자|패딩|부츠|방한|기모/.test([q.형,q.이름].join(' '))
  if(winter(p.신발)||winter(p.윗옷)){
   // Fall back to the entire compatible summer set, never mix custom and base shoe meshes.
   Object.assign(p,light40);delete p.맞춤;delete p.세트
  }
  if(winter(p.소품))p.소품=null
 }
 if(W.skin27!==false)dress27(p,base+attempt)
 p.시도=attempt
 return p
}
function book(){
 const managed40=new WeakSet(),visible38=new Set(),ids=new Map(),clothes=new Map(),face=new Map(),full=new Set(),pairs=new Map(),source=new Map()
 let season=W.season(),partner40=W.partner,collision=0
 function put(t){
  const old=ids.get(t.seed);if(old)return old
  if(t.커플룩&&pairs.get(t.커플)?.length>=2)throw Error('커플은 두 사람만 '+t.커플)
  const mate=t.커플룩&&pairs.get(t.커플)?.[0]
  for(let a=0;a<1536;a++){
   const p=variant(t,season,a)
   if(mate){
    for(const k of ['윗옷','아래','겉옷','신발']){
     const a=p[k],b=mate[k]
     // Keep each tailor's own pattern and skeleton. Matching couples share the visible palette.
     p[k]=season==='여름'&&p.맞춤!==mate.맞춤&&a&&b?{...a,색:b.색,배색:b.배색}:b
    }
    p.상태=mate.상태
   }
   let sig=signature(p)
   if(face.has(sig.head)){
    const width=p.체형
    for(let j=1;j<=61&&face.has(sig.head);j++){p.체형=.97+((Math.round((width-.97)*1000)+j)%61)*.001;sig=signature(p)}
   }
   // 가방만 다르고 머리·외투·목도리가 같은 두 사람도 다시 고른다. 커플과 제복은 예외.
   const key38=!p.직원&&!p.아이&&!p.아기&&!p.커플룩&&[p.얼굴,p.머리.원형,p.겉옷?.색??p.윗옷.색,p.소품?.형,p.소품?.색].join('/')
   if(key38&&a<48&&visible38.has(key38)){collision++;continue}
   const keys=[sig.key,sig.worn]
   if(G.ANS_FACES38?.crewFace)keys.push(outfit38(p,false),outfit38(p,true))
   const used=keys.map(k=>clothes.get(k))
   if(face.has(sig.head)||full.has(sig.full)||used.some(x=>x&&x!==mate)){
    collision++
    if(mate){t={...t,머리:undefined,체형:.97+((a+13)%61)*.001};if(a>0&&a%5===0)t={...t,얼굴:id(draw(t.누구==='여'?F:M,H(t.seed+'alt'+a)))}}
    continue
   }
   if(key38)visible38.add(key38)
   for(const k of W.slots)if(p[k])Object.freeze(p[k])
   Object.freeze(p);managed40.add(p);ids.set(p.seed,p);source.set(p.seed,t);face.set(sig.head,p);full.add(sig.full)
   if(!mate)for(const k of keys)clothes.set(k,p)
   if(p.커플룩){if(!pairs.has(p.커플))pairs.set(p.커플,[]);pairs.get(p.커플).push(p)}
   return p
  }
  throw Error('중복 없는 차림 소진 · '+t.seed)
 }
 function sorted(input){return Array.from(input).sort((a,b)=>a.seed<b.seed?-1:a.seed>b.seed?1:0)}
 function sync(){
  const next=W.season()
  // Keep only identity descriptors for people on other floors. Build clothing on next use.
  if(next!==season||partner40!==W.partner){season=next;partner40=W.partner;visible38.clear();ids.clear();clothes.clear();face.clear();full.clear();pairs.clear();collision=0}
 }
 return {peek:seed=>ids.get(String(seed)),managed40:p=>managed40.has(p),get size(){return source.size},get season(){return season},get collisions(){return collision},
  person(seed,arg={}){sync();if(seed==null)throw Error('사람 번호 필요');return ids.get(String(seed))||put(source.get(String(seed))||identity(seed,arg))},
  plan(input){sync();const seen=new Set(),people=input.map(v=>{
    const o=typeof v==='object'?v:{seed:v},k=o.seed??o.id
    if(k==null||seen.has(String(k)))throw Error('사람 번호 누락 또는 중복 '+k)
    seen.add(String(k));return identity(k,o)
   });for(const t of sorted(people))put(source.get(t.seed)||t);return people.map(p=>ids.get(p.seed))},
  all(){sync();if(ids.size!==source.size)for(const t of sorted(source.values()))put(t);return Array.from(ids.values())},sync}
}
function actor(a,key,clientId){
 const uid=clientId??a.person34??a.uid34??a.globalId??(key+'/'+a.id)
 const member=a.party29,cp=member?.kind==='couple'?key+'/'+member.id:null
 const job=station(a),explicit=a.work6?.startsWith?.('guest_')?a.work6:null
 const kid=!!(a.age29>0&&a.age29<15||a.familyBody29||explicit&&K.includes(+explicit.slice(-2)))
 const k=kid?(explicit||id(a.familyBody29||23)):null
 const face=job?null:k||explicit||(Number.isInteger(a.face6)?id(1+a.face6):null)
 const rosterSex=a.sex33||a.sex
 const sex=k?'아이':rosterSex==='F'?'여':rosterSex==='M'?'남':job?(['brand','desk','clean','cinema'].includes(job)?'여':'남'):face?(F.includes(+face.slice(-2))||face==='guest_26'?'여':'남'):null
 return {seed:uid,누구:sex,얼굴:face,제복:job,나이:a.age29>0?a.age29:k?({guest_21:5,guest_22:7}[k]||10):undefined,커플:cp,보호자:a.guardian34??a.fam6?.lead?.id??a.party29?.list?.[0]?.id,실내:a.indoor34!==false}
}
W.skinny27=skinny27;W.apart27=apart27;W.skin27=new URLSearchParams(G.location?.search||'').get('skin27')!=='0'/* 견줘 볼 때 끄기 &skin27=0 */;W.outfit38=outfit38;W.signature=signature;W.book=book;W.actor=actor;W.world=book()
W.person=(seed,arg)=>W.world.person(seed,arg)
// A fitting stays in the visitor's hands. The base garments around it change with the season.
W.current40=(p,book=W.world)=>p&&p.seed!=null&&(book.managed40?.(p)||p.계절!==W.season())?book.person(p.seed,p):p
W.actor40=(a,book=W.world)=>{
 const orig=a.look34,change=a.o35,u=change?.u
 if(u&&u.p?.계절!==W.season()&&u.a===a&&G.Outfit35?.redress40)G.Outfit35.redress40(u)
 return W.current40(a.look34||orig,book)
}
W.plan=L=>W.world.plan(L)
})(window,window.ANS_WARDROBE)
