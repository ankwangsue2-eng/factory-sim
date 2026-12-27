/* Private 34.1 + W2 M2 K2, original wardrobe and optional 34 culling arm.
   This file is only read by the 36 frame. */
;(()=>{
window.ANS_CROWDPERF34=false
;/* wardrobe34.js */
/* AN'S 옷장 34.1 | 공통 등록부 | classic script | m, +Y up, +Z front */
;(function(G){
'use strict'
if(G.ANS_WARDROBE){if(G.ANS_WARDROBE.version===34)return;throw Error('ANS_WARDROBE 이름 충돌')}
const slots=['윗옷','아래','겉옷','신발','가방','소품','머리'],who=['여','남','아이','아기'],seasons=['봄','여름','가을','겨울']
const patterns=['민무늬','가로줄','세로줄','체크','도트','골지','누빔','배색','헤링본','잔꽃']
const db=new Map(),styles=new Map()
function check(v,s){if(!v)throw new TypeError('옷장34 · '+s)}
function color(x){
 if(typeof x==='string'&&/^(#|0x)?[0-9a-f]{6}$/i.test(x))x=parseInt(x.replace(/^#/,''),16)
 check(Number.isInteger(x)&&x>=0&&x<=16777215,'색은 #RRGGBB 또는 정수')
 return x
}
function one(x,valid,label){
 const a=Array.isArray(x)?x:[x]
 check(a.length&&a.every(v=>valid.includes(v)),label+' '+a)
 return Object.freeze(Array.from(new Set(a)))
}
function season(){const v=G.ANS_SEASON??'겨울';check(seasons.includes(v),'계절 '+v);return v}
function hash(s){
 let a=2166136261
 for(let c of String(s))a=Math.imul(a^c.charCodeAt(0),16777619)
 a=Math.imul(a^(a>>>16),0x7feb352d);a=Math.imul(a^(a>>>15),0x846ca68b);return (a^(a>>>16))>>>0
}
function add(o){
 check(o&&typeof o.id==='string'&&/^[a-zA-Z0-9가-힣][a-zA-Z0-9가-힣._-]{0,79}$/.test(o.id),'id')
 const id=o.id
 if(db.get(id)===o)return o
 check(!db.has(id),'중복 id '+id)
 check(slots.includes(o.칸),id+' 칸')
 const age=o.나이||[0,120]
 check(Array.isArray(age)&&age.length===2&&age.every(Number.isInteger)&&0<=age[0]&&age[0]<=age[1]&&age[1]<=120,id+' 나이')
 check(Array.isArray(o.색)&&o.색.length,id+' 색')
 check(typeof o.모양==='function',id+' 모양 함수')
 const item=Object.freeze({...o,누구:one(o.누구,who,'누구'),나이:Object.freeze(age.slice()),계절:one(o.계절,seasons,'계절'),색:Object.freeze(Array.from(new Set(o.색.map(color))))})
 db.set(id,item)
 return item
}
function find({칸,누구,나이,계절=season()}={}){
 return Array.from(db.values()).filter(o=>(!칸||o.칸===칸)&&(!누구||o.누구.includes(누구))&&(나이==null||o.나이[0]<=나이&&나이<=o.나이[1])&&o.계절.includes(계절)).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
}
function part(joint,g,col,move=[0,0,0]){
 check(g?.attributes?.position,'부분에 BufferGeometry 필요')
 const p=Array.from(g.attributes.position.array,(v,i)=>v+move[i%3])
 const ix=g.index?Array.from(g.index.array):Array.from({length:p.length/3},(_,i)=>i)
 return {관절:joint,position:p,index:ix,색:color(col)}
}
function validate(p,id){
 check(p&&Number.isInteger(p.관절)&&[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,21,22,23].includes(p.관절),id+' 관절')
 const x=p.position,i=p.index
 check(x?.length>0&&x.length%3===0&&x.every(v=>Number.isFinite(v)&&Math.abs(v)<=3),id+' position(m)')
 check(i?.length>0&&i.length%3===0&&i.every(v=>Number.isInteger(v)&&v>=0&&v<x.length/3),id+' index')
 if(p.색!=null)color(p.색)
 if(p.color)check(p.color.length===x.length&&p.color.every(v=>v>=0&&v<=1),id+' color')
 return p
}
function shape(id,arg={}){
 const item=db.get(id);check(item,'없는 옷 '+id)
 const seed=arg.seed??0,k=hash(String(seed)+'/'+id)
 const ctx=Object.freeze({id,칸:item.칸,누구:arg.누구??item.누구[0],나이:arg.나이??item.나이[0],계절:arg.계절??season(),상태:arg.상태??'착용',색:color(arg.색??item.색[k%item.색.length]),seed,THREE:G.THREE,part})
 const raw=item.모양(ctx)
 check(raw&&typeof raw==='object',id+' 모양 반환값')
 const q=Array.isArray(raw)?{parts:raw}:raw,무늬=q.무늬??'민무늬',형=q.형||'기본'
 check(patterns.includes(무늬),id+' 무늬')
 const 두께=q.두께??0,간격=q.간격??.04
 check(Number.isFinite(두께)&&두께>=0&&두께<=(형==='패딩'?.025:.015),id+' 두께(m)')
 check(Number.isFinite(간격)&&간격>=.003&&간격<=1,id+' 간격(m)')
 const parts=q.parts||[];check(Array.isArray(parts),id+' parts')
 for(const p of parts)validate(p,id)
 return {...q,id,칸:item.칸,형,무늬,간격,두께,색:ctx.색,배색:color(q.배색??0xece3cf),parts}
}
function surface(o){return ()=>({...o})}
const api={version:34,add,find,get:id=>db.get(id),get list(){return Array.from(db.values())},get size(){return db.size},shape,part,surface,season,hash,color,
 slots:Object.freeze(slots),seasons:Object.freeze(seasons),patterns:Object.freeze(patterns),who:Object.freeze(who)}
G.ANS_WARDROBE=api
})(typeof window==='undefined'?globalThis:window)

;
/* wardrobe34-catalog.js */
/* 34.1 기본 원단. 제작 창의 별도 등록 파일과 함께 사용합니다. */
;(function(W){
'use strict'
if(W.get('base34_01'))return
const all=W.seasons,ages=W.who,adult=['여','남'],kids=['아이','아기'],live=['여','남','아이']
const pal=s=>s.split(' ').map(v=>parseInt(v,16))
const ink='252731 464a54 34445a 584640 787470 b39982 c0bcb5 f0e5cb',denim='2a3549 556e87 293e52 374a66 383941 59594d 705045 a99179 50384e 764c48 31504f 1f252e c5af90 657364'
const p1='d28d84 ceb1a7 769482 659093 ebd9aa 97abbe dfc8ae c4815a 804151 b7aba1 b196bb ede0ca 334957'
const p2='f9f0dc 90bbca 2c6178 175e72 617789 e4c087 609d93 a1b8a1 de8577 f2e1c1 a24742 354967 b7b8c2'
const p3='763c37 884e37 a06444 b48454 947157 526048 363d3c 6c3839 473443 275156 65655d 9d8a75 c9ae85 243348'
const p4='202329 303540 28354a 5d5350 7c7162 514342 a08c78 706a69 b7a797 ded4be 573749 773838 304c47 785432 515465 a08492'
const shoes='241f22 302b29 45342f 52352a 634338 6c4930 814f32 724039 492c37 893e4c 9e624c 3e403b 424b43 2a4544 233948 273047 495362 705e52 655954 897961 877775 857768 727276 b29977 b39182 9b877f a3a29a ccbf9f d1bcae ddd1c1 e9e4d4 f6edde'
let count=0
function add(칸,형,누구,계절,p,무늬='민무늬',배색=0xebe1c9,간격=.046,두께=0,extra={}){
 const id='base34_'+String(++count).padStart(2,'0')
 W.add({id,칸,누구,계절,나이:[0,110],색:pal(p),모양:W.surface({형,무늬,배색,간격,두께,...extra})})
}
const b=['봄'],u=['여름'],f=['가을'],d=['겨울'],cool=['봄','가을','겨울']
for(const [q,p] of [[b,p1],[u,p2],[f,p3],[d,p4]]){
 add('윗옷',q===u?'반팔':'니트',ages,q,p)
 add('윗옷',q===u?'반팔':'니트',ages,q,p,'가로줄',q===d?0xb1a397:0xecdfcc,.052)
 add('윗옷',q===u?'반팔':'셔츠',ages,q,p,q===f?'체크':q===d?'골지':'세로줄',q===f?0xe5bc83:0xe8dac3,q===f?.062:.021)
 add('윗옷',q===u?'반팔':'블라우스',['여','아이','아기'],q,p,q===u?'도트':q===d?'골지':'잔꽃',0xf4dfc6,.035)
 add('윗옷',q===u?'반팔':'니트',ages,q,p,'배색',0x414a59,.121)
}
add('아래','바지',ages,all,denim)
add('아래','바지',ages,all,ink,'세로줄',0x92897d,.02)
add('아래','바지',ages,['봄','여름'],ink+' '+p1)
add('아래','치마',['여','아이'],all,denim,'체크',0xb19881,.057)
add('아래','치마',['여','아이'],all,ink+' '+denim)
add('겉옷','가디건',live,b,p1,'골지',0xf4ebd7,.011,.004)
add('겉옷','가디건',ages,f,p3,'배색',0xba9f80,.055,.006)
add('겉옷','코트',adult,f,p3,'헤링본',0xb28b62,.021,.009)
add('겉옷','코트',adult,d,p4,'민무늬',0xd2aa78,.052,.013)
add('겉옷','패딩',ages,d,p4,'누빔',0xd0bda6,.082,.017)
add('겉옷','패딩',kids,d,p1+' '+p3,'누빔',0xe2d2c0,.065,.018)
add('겉옷','코트',ages,d,p4,'체크',0xc7b6a1,.067,.010)
for(const h of ['운동화','단화','부츠'])add('신발',h,ages,h==='부츠'?cool:all,shoes,'민무늬',h==='운동화'?0xe7dfce:0x352a23)
for(const h of ['토트','크로스','배낭'])add('가방',h,live,all,denim+' '+p3,'민무늬',0xc59d66)
add('소품','안경',live,all,'352e2b 473e3d 554331 302c32 925952 bfa685')
add('소품','목도리',live,['겨울','가을'],p4+' '+p1,'체크',0xc8ac85)
add('소품','모자',ages,all,ink+' '+p3,'배색')
const hair='20191a 2c2121 382522 281d18 3f302a 19191c 30272b 3f312c 3b281d 482e28 573f37 5a483c'
for(const [u,list] of [['여',[1,3,5,6,9,11,13,15,17,19,26]],['남',[2,4,7,8,10,12,14,16,18,20,27]],['아이',[22,24]]])for(const n of list)
 add('머리','기본',[u],all,hair,'민무늬',0,.04,0,{원형:'guest_'+String(n).padStart(2,'0')})
add('머리','기본',['아기'],all,'362621 2d2320 503d35','민무늬',0,.04,0,{원형:'baby'})
})(window.ANS_WARDROBE)

;
/* wardrobe34-plan.js */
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
 if(crew.includes(a.work6)||jobs[a.work6])return jobs[a.work6]||a.work6
 if(nonuniform(a.role))return null
 return a.role==='employee'?'office':a.role==='chef'?'cook':a.role==='server'||a.station?.food?'cinema':a.role==='patrol'?(a.kind6==='보안'?'security':'clean'):a.role==='host'&&a.kind6==='serve'?'cook':a.role==='desk'?'desk':'brand'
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
 const face=eligible||(isBaby?'baby':id(draw(pool,H(uid+'|face'))))
 const partner=!isStaff&&o.커플!=null&&String(o.커플)!==''?String(o.커플):null
 const match=!!(partner&&(o.커플룩??(H(partner+'|twins')%4===0)))
 return {seed:uid,누구:sex,나이:age,얼굴:face,제복:job,직원:isStaff,아이:isKid,아기:isBaby,커플:partner,커플룩:match,보호자:o.보호자??null,실내:o.실내!==false,체형:1+(H(uid+'|frame')%61-30)*.001,몸:o.몸||job||face}
}
const tones=[0x1c1b20,0x282528,0x383331,0x433630,0x443836,0x302830,0x34292d,0x28333a,0x222932,0x454649,0x514440,0x55473b,0x5a3d35,0x36262b,0x3c332d,0x45403f]
const trims=[0x635245,0x4a433f,0x7d7369,0x49333a,0x41291e,0x253447,0xba976c,0x5d3722,0x32302e,0x492c25,0x555154,0x403c36,0x524332,0x282935,0x936751,0x787671]
function signature(p){
 // Keys use visible colours, never actor IDs, variant numbers or bag-only differences.
 const s=p.신발
 const shoes=p.직원?[s.색,s.배색].join('.'):s.색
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
 const outer=!p.직원&&(season==='겨울'||(season==='가을'&&w<75)||(season==='봄'&&w<37))
 p.상태=outer?(p.실내&&!p.아기?(season==='겨울'?(w<25?'팔걸이':w<64?'열림':'착용'):w%3?'열림':'착용'):'착용'):'착용'
 if(p.직원){
  p.윗옷=p.아래=p.겉옷=p.가방=null
  p.신발=pick('신발',attempt)
  const a=(n('shoe')+attempt*97)%256
  Object.assign(p.신발,{형:'단화',색:tones[a%16],배색:trims[a>>4]})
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
 W.partner?.(p,attempt)
 p.시도=attempt
 return p
}
function book(){
 const ids=new Map(),clothes=new Map(),face=new Map(),full=new Set(),pairs=new Map(),source=new Map()
 let season=W.season(),collision=0
 function put(t){
  const old=ids.get(t.seed);if(old)return old
  if(t.커플룩&&pairs.get(t.커플)?.length>=2)throw Error('커플은 두 사람만 '+t.커플)
  const mate=t.커플룩&&pairs.get(t.커플)?.[0]
  for(let a=0;a<1536;a++){
   const p=variant(t,season,a)
   if(mate){for(const k of ['윗옷','아래','겉옷','신발'])p[k]=mate[k];p.상태=mate.상태}
   let sig=signature(p)
   if(face.has(sig.head)){
    const width=p.체형
    for(let j=1;j<=61&&face.has(sig.head);j++){p.체형=.97+((Math.round((width-.97)*1000)+j)%61)*.001;sig=signature(p)}
   }
   const used=[clothes.get(sig.key),clothes.get(sig.worn)]
   if(face.has(sig.head)||full.has(sig.full)||used.some(x=>x&&x!==mate)){
    collision++
    if(mate){t={...t,머리:undefined,체형:.97+((a+13)%61)*.001};if(a>0&&a%5===0)t={...t,얼굴:id(draw(t.누구==='여'?F:M,H(t.seed+'alt'+a)))}}
    continue
   }
   for(const k of W.slots)if(p[k])Object.freeze(p[k])
   Object.freeze(p);ids.set(p.seed,p);source.set(p.seed,t);face.set(sig.head,p);full.add(sig.full)
   if(!mate){clothes.set(sig.key,p);clothes.set(sig.worn,p)}
   if(p.커플룩){if(!pairs.has(p.커플))pairs.set(p.커플,[]);pairs.get(p.커플).push(p)}
   return p
  }
  throw Error('중복 없는 차림 소진 · '+t.seed)
 }
 function sorted(input){return Array.from(input).sort((a,b)=>a.seed<b.seed?-1:a.seed>b.seed?1:0)}
 function sync(){
  const next=W.season()
  if(next!==season){const before=sorted(source.values());season=next;ids.clear();clothes.clear();face.clear();full.clear();pairs.clear();collision=0;for(let t of before)put(t)}
 }
 return {get size(){return ids.size},get season(){return season},get collisions(){return collision},
  person(seed,arg={}){sync();if(seed==null)throw Error('사람 번호 필요');return ids.get(String(seed))||put(identity(seed,arg))},
  plan(input){sync();const seen=new Set(),people=input.map(v=>{
    const o=typeof v==='object'?v:{seed:v},k=o.seed??o.id
    if(k==null||seen.has(String(k)))throw Error('사람 번호 누락 또는 중복 '+k)
    seen.add(String(k));return identity(k,o)
   });for(const t of sorted(people))put(t);return people.map(p=>ids.get(p.seed))},
  all(){sync();return Array.from(ids.values())},sync}
}
function actor(a,key,clientId){
 const uid=clientId??a.person34??a.uid34??a.globalId??(key+'/'+a.id)
 const member=a.party29,cp=member?.kind==='couple'?key+'/'+member.id:null
 const job=station(a),explicit=a.work6?.startsWith?.('guest_')?a.work6:null
 const kid=!!(a.age29>0&&a.age29<15||a.familyBody29||explicit&&K.includes(+explicit.slice(-2)))
 const k=kid?(explicit||id(a.familyBody29||23)):null
 const face=job?null:k||explicit||(Number.isInteger(a.face6)?id(1+a.face6):null)
 const sex=k?'아이':job?(['brand','desk','clean','cinema'].includes(job)?'여':'남'):face?(F.includes(+face.slice(-2))||face==='guest_26'?'여':'남'):null
 return {seed:uid,누구:sex,얼굴:face,제복:job,나이:a.age29>0?a.age29:k?({guest_21:5,guest_22:7}[k]||10):undefined,커플:cp,보호자:a.guardian34??a.fam6?.lead?.id??a.party29?.list?.[0]?.id,실내:a.indoor34!==false}
}
W.signature=signature;W.book=book;W.actor=actor;W.world=book()
W.person=(seed,arg)=>W.world.person(seed,arg)
W.plan=L=>W.world.plan(L)
})(window,window.ANS_WARDROBE)

;
/* wardrobe34-view.js */
/* AN'S 옷장 34.1 · ci/17 · 원본 24관절 고정 정밀도 · classic */
;(function(G,W){
'use strict'
if(W.attach)return
const N=6,NC=15
const V=(n)=>'guest_'+String(n).padStart(2,'0')
const seed=W.hash
function sourceFor(p,has){
 const q=seed(p.seed+' donor'),woman=p.누구==='여',child=p.아이,coat=p.겉옷&&p.상태!=='팔걸이',warm=p.계절==='여름',skirt=p.아래?.형==='치마'
 const choose=(l,k=q)=>{let names=l.map(v=>typeof v==='number'?V(v):v).filter(has);return names[k%names.length]}
 let body=p.제복
 if(!body){
   if(child)body=p.계절==='겨울'&&coat?p.얼굴:skirt?choose([3,5]):choose([9,12,18])
   else if(coat&&p.겉옷.형==='패딩')body=choose(woman?[6,13,11]:[2,8])
   else if(coat&&p.겉옷.형==='코트')body=choose(woman?[1,6,15,19,26]:[7,14,16])
   else if(coat)body=choose(woman?(skirt?[5,3]:[9,15,17]):[4,12,18,20])
   else if(woman)body=choose(skirt?[3,5]:warm?[9]:[9,17])
   else body=choose(warm?[12,18,4]:[4,12,18,20,27])
 }
 if(!has(body))body=has(p.몸)?p.몸:'guest_01'
 const isBoot=p.신발?.형==='부츠',isRun=p.신발?.형==='운동화'
 let shoe=child?(has(p.얼굴)?p.얼굴:body):p.제복||choose(woman?(isBoot?[1,3,6]:isRun?[9,15,17]:[5,9,15]):isBoot?[14,20]:isRun?[2,12,18]:[4,10,16],seed(p.seed+' shoe'))
 if(p.커플룩)shoe=choose(isBoot?[1,6]:isRun?[9,12]:[4,10],seed(p.커플+' shared shoes'))
 if(!has(shoe))shoe=body
 const face=has(p.얼굴)?p.얼굴:body
 const hair=has(p.머리.원형)?p.머리.원형:face
 return [body,face,hair,shoe]
}
const linear=i=>Math.pow(i/255,2.2)
function fill(color,a,i,w=0){a[i]=linear(color>>16&255);a[i+1]=linear(color>>8&255);a[i+2]=linear(color&255);a[i+3]=w}
function palette(p){
 const o=new Float32Array(NC*4),top=p.윗옷,out=p.겉옷,coat=out&&p.상태!=='팔걸이',cloth=coat?out:top
 const sw=(k,x)=>{if(!x)return;fill(x.색,o,k*4,W.patterns.indexOf(x.무늬));fill(x.배색,o,k*4+4,x.간격)}
 sw(0,cloth);sw(2,p.아래);sw(4,top)
 fill(p.머리.색,o,24,p.체형);fill(p.신발.색,o,28,p.신발.형==='운동화'?1:p.신발.형==='부츠'?2:0)
 fill(p.신발.배색,o,32,p.직원?1:0)
 fill(p.가방?.색||0,o,36,p.상태==='열림'?1:0)
 fill(p.소품?.색||0,o,40,cloth?.두께||0)
 fill(out?.색||0,o,44,(!coat&&top?.형==='반팔')?1:0)
 fill(p.가방?.배색||0,o,48,p.계절==='겨울'?1:0)
 fill(out?.배색||0,o,52,coat?1:0)
 return o
}
function uniforms(T,w,h){
 const a=new Float32Array(4*w*h),map=new T.DataTexture(a,w,h,T.RGBAFormat,T.FloatType)
 map.magFilter=map.minFilter=T.NearestFilter;map.needsUpdate=true
 return {a,map}
}
function shader(original,donors){
 let v=original.vertexShader,f=original.fragmentShader
 const one=(s,r,t)=>{if(s.indexOf(r)<0)throw Error('ci/17 옷장 셰이더 접점 확인 '+r);return s.replace(r,t)}
 const varying='\nuniform highp sampler2D fabric34; varying vec3 bind34;varying vec4 tag34;\n'
 v=one(v,'attribute float iR;',varying+'attribute float iR;')
 v=one(v,'ivec2(z,int(aS+.5))','ivec2(z,int(floor(aS/6.)))')
 v=one(v,'int cls=int(aN.w',`
 int row34=int(RR+.5);
 vec4 hair34=texelFetch(fabric34,ivec2(6,row34),0);
 iA.y*=hair34.w;
 int raw34=int(aC.a*255.+.5);
 int mat34=(raw34%128)/10;
 vec4 state34=texelFetch(fabric34,ivec2(11,row34),0);
 vec4 acc34=texelFetch(fabric34,ivec2(10,row34),0);
 bool extra34=aS>=${donors*N}.0;
 bind34=p;
 int cls=int(aN.w`)
 v=one(v,'p+=d*k;',`p+=d*k;
 if(!extra34&&mat34==2&&abs(texelFetch(fabric34,ivec2(14,row34),0).x-aS)<.1){
    p.xz*=.994; p.y-=.0007;
 }
 bool cloth34=(mat34==3||mat34==4);
 bool arm34=cls==2||cls==3;
 if(!extra34 && (cloth34||mat34==7) && p.y>.38 && p.y<1.44){
   float t=acc34.w*.45*smoothstep(.42,.81,p.y)*(1.-smoothstep(1.23,1.40,p.y));
   if(arm34){
    float ax=cls==2?-.169:.169;
    float d0=(state34.w>.5?-.23:0.)*(1.-smoothstep(1.03,1.25,p.y));
    vec2 s=vec2(p.x-ax,p.z+.004);s*=1.+d0+t*8.;p.x=ax+s.x;p.z=s.y-.004;
   }else if(abs(p.x)<.36){
    p.x*=1.+t*3.;p.z*=1.+t*4.;
   }
 }
 `)
 v=one(v,'if(cls>=2){','if(cls>=2&&cls<=5){')
 v=one(v,'if(cls==2||cls==3){',`if(extra34&&cls==7){
    float u=aW.y,hi=smoothstep(.775,.927,p.y),lo=1.-smoothstep(.419,.570,p.y),seat=clamp(iA.z,0.,1.);
    float k0=(1.-hi)*(1.-seat);
    bone(0,p+d*seat,n,hi+(1.-hi)*seat,P,N);
    bone(3,p,n,k0*(1.-lo)*(1.-u),P,N);
    bone(6,p,n,k0*(1.-lo)*u,P,N);
    bone(4,p,n,k0*lo*(1.-u),P,N);
    bone(7,p,n,k0*lo*u,P,N);
 }else if(extra34&&cls==8){
    bone(14,p,n,1.,P,N);
 }else if(cls==2||cls==3){`)
 const st=v.indexOf(' if(iT.w>.5&&zone>0'),ed=v.indexOf(' vC=c;vT',st)
 if(st<0||ed<st)throw Error('ci/17 옷장 표면 인식 오류')
 v=v.slice(0,st)+`
 float idx34=floor(aS/6.);
 vec4 shoe34=texelFetch(fabric34,ivec2(7,row34),0);
 vec4 sole34=texelFetch(fabric34,ivec2(8,row34),0);
 float show34=0.;
 if(!extra34&&zone==7&&arm34&&state34.w>.5&&bind34.y<1.1){c=vec3(.80,.52,.36);}
 if(extra34){
  vec3 factor=zone==1?texelFetch(fabric34,ivec2(9,row34),0).rgb:zone==2?acc34.rgb:zone==3?state34.rgb:zone==4?texelFetch(fabric34,ivec2(12,row34),0).rgb:zone==5?texelFetch(fabric34,ivec2(13,row34),0).rgb:vec3(1.);
  c*=factor;
 }else if(zone==2||zone==6||((cloth34||zone==5)&&sole34.w<.5)){
  vec3 fc=REF(zone);float lum=dot(c,vec3(.3,.55,.15))/max(.004,dot(fc,vec3(.3,.55,.15)));
  if(zone==2)c=hair34.rgb*clamp(lum,.36,2.3);
  else if(zone==6)c=shoe34.rgb*clamp(lum,.42,1.9);
  else{c=vec3(clamp(lum,.46,1.7));show34=zone==5?2.:1.;}
 }
 tag34=vec4(float(row34),show34,extra34?aT.y*1.024:(arm34?1.:0.),extra34?-1.-floor(aT.x*64.+.5):float(zone));
 `+v.slice(ed)
 v=one(v,'mod(aS,grid.x),floor(aS/grid.x)','mod(idx34,grid.x),floor(idx34/grid.x)')
 f=one(f,'void main(){',varying+`
 float band34(float t,float d){
   float e=min(.24,fwidth(t)*.5+.012);
   return (1.-smoothstep(d-e,d+e,abs(fract(t)-.5)))*(1.-smoothstep(.28,1.,fwidth(t)));
 }
 vec3 weave34(int r,int i,vec2 p){
  vec4 A=texelFetch(fabric34,ivec2(i,r),0),B=texelFetch(fabric34,ivec2(i+1,r),0);
  vec2 uv=p/max(.003,B.w);
  float a=0.;int t=int(A.w+.5);
  if(t==1)a=band34(uv.y,.12)*.80;
  if(t==2)a=band34(uv.x,.06)*.44;
  if(t==3)a=.28*band34(uv.y,.14)+.20*band34(uv.x,.13)+.2*band34(uv.x+.245,.022);
  if(t==4)a=.76*(1.-smoothstep(.066,.128,length(fract(uv)-.5)))*(1.-smoothstep(.18,.54,fwidth(uv.y)));
  if(t==5)return A.rgb*(1.-band34(uv.x,.13)*.19);
  if(t==6)return A.rgb*(1.-band34(uv.y+.04*cos(2.*uv.x),.031)*.44+band34(uv.y+.2,.14)*.08);
  if(t==7)a=smoothstep(1.12,1.123,p.y)*.83;
  if(t==8)a=band34(uv.y+abs(fract(uv.x)-.5),.12)*.24;
  if(t==9){
   vec2 w=fract(uv+vec2(.5*mod(floor(uv.y),2.),0.))-.5;
   a=(1.-smoothstep(.105,.165,length(w)+.038*cos(5.*atan(w.y,w.x))))*.8;
  }
  return mix(A.rgb,B.rgb,clamp(a,0.,.85));
 }
 void main(){`)
 f=one(f,'vec4 t=texture2D(map,vT.xy);',`vec4 t=tag34.w<-.5?vec4(1.):texture2D(map,vT.xy);`)
 f=one(f,'vec3 c=al*',`
 int r34=int(tag34.x+.5);
 if(tag34.w< -1.5){
   int tp=int(-tag34.w-.5);
   vec2 m=vec2(bind34.x+.29*bind34.z,bind34.y)/max(.007,tag34.z);
   if(tp==1||tp==3||tp==6)al*=1.-.3*band34(m.y,tp==6?.045:.135);
   if(tp==2||tp==3||tp==5)al*=1.-.27*band34(m.x,.103);
   if(tp==4||tp==9)al=mix(al,vec3(.76,.72,.62),.6*(1.-smoothstep(.065,.12,length(fract(m)-.5))));
   if(tp==8)al*=.96+.08*cos((m.x+abs(fract(m.y)-.5))*6.28);
 }
 if(tag34.y>.5){
  vec2 s=vec2(bind34.x+.29*bind34.z,bind34.y);
  bool top=tag34.y<1.5;
  vec3 dye=weave34(r34,top?0:2,s);
  if(top){
    vec4 pack34=texelFetch(fabric34,ivec2(9,r34),0);
    bool sleeve=tag34.z>.5;
    float f=abs(bind34.x);
    if(!sleeve&&pack34.w>.5&&bind34.z>0.){
      float pl=.043+.33*max(0.,bind34.y-1.13)+.045*max(0.,1.-bind34.y);
      if(f<pl)dye=weave34(r34,4,s);
      else if(f<pl+.007)dye*=.54;
      else if(f<pl+.013)dye*=1.16;
    }
    if(sleeve&&texelFetch(fabric34,ivec2(11,r34),0).w>.5){
      if(bind34.y<1.169){dye=vec3(.845,.568,.422);al=mix(al,vec3(.99),.73);}
      else if(bind34.y<1.182)dye*=.63;
    }
  }
  al*=dye;
 }else if(abs(tag34.w-6.)<.1){
   vec4 sole=texelFetch(fabric34,ivec2(8,r34),0),shoe=texelFetch(fabric34,ivec2(7,r34),0);
   if(bind34.y<.024||abs(bind34.y-.058)<.007&&shoe.w>.5&&shoe.w<1.5)al=sole.rgb;
 }
 if(abs(tag34.w-7.)<.1&&tag34.z>.5&&bind34.y<1.14&&texelFetch(fabric34,ivec2(11,r34),0).w>.5){al=vec3(.68,.40,.27);}
 vec3 c=al*`)
 return [v,f]
}
function accessories(T){
 const out={},PI=Math.PI,v=(...a)=>new T.Vector3(...a)
 let bag
 function begin(s){bag=out[s]=[]}
 function add(j,g,tint,color){
  const o=W.part(j,g,color??(tint?0xe3e3e3:0xc19b5e));o.tint=tint;bag.push(o);g.dispose()
 }
 function orb(j,s,x,y,z,w,h,d,c,rot=0){
  const g=new T.SphereGeometry(1,14,8)
  g.scale(w,h,d);if(rot)g.rotateZ(rot);g.translate(x,y,z);add(j,g,s,c)
 }
 function line(j,s,r,P,c,n=13){
  const path=new T.CatmullRomCurve3(P.map(p=>v(...p)))
  add(j,new T.TubeGeometry(path,n,r,6,false),s,c)
 }
 function patch(j,s,x,y,z,w,h,d,c,angle=0){
  const a=new T.Shape(),r=Math.min(.021,w*.36,h*.36)
  a.moveTo(r,0);a.lineTo(w-r,0);a.quadraticCurveTo(w,0,w,r);a.lineTo(w,h-r);a.quadraticCurveTo(w,h,w-r,h)
  a.lineTo(r,h);a.quadraticCurveTo(0,h,0,h-r);a.lineTo(0,r);a.quadraticCurveTo(0,0,r,0)
  const g=new T.ExtrudeGeometry(a,{depth:d,bevelSegments:1,bevelSize:.003,bevelThickness:.002,curveSegments:3})
  g.translate(-w/2,-h/2,-d/2);g.rotateZ(angle);g.translate(x,y,z);add(j,g,s,c)
 }
 begin('크로스')
 line(1,1,.011,[[-.127,1.29,-.08],[-.122,1.38,.012],[-.104,1.33,.116],[.021,1.184,.161],[.152,1.011,.141],[.167,.948,.127]])
 patch(0,1,.146,.89,.137,.204,.153,.063,0xe7e7e7,-.09)
 patch(0,1,.146,.919,.173,.20,.079,.014,0xfafbff,-.09)
 patch(0,0,.144,.886,.187,.026,.021,.009)
 line(1,1,.009,[[-.128,1.35,-.063],[-.047,1.216,-.14],[.09,1.04,-.123],[.165,.903,.10]])
 begin('배낭')
 patch(1,1,0,1.143,-.176,.252,.352,.122)
 patch(1,1,0,1.056,-.25,.214,.137,.047,0xd1d1d1)
 line(1,4,.004,[[-.095,1.099,-.275],[0,1.109,-.277],[.095,1.099,-.275]])
 for(let d of [-1,1])line(1,1,.016,[[.08*d,1.285,-.17],[.107*d,1.391,.012],[.115*d,1.265,.117],[.124*d,1.098,.107],[.151*d,1.048,-.145]])
 begin('토트')
 for(let z of [-.032,.032])line(1,1,.008,[[.215,.974,z-.083],[.17,1.29,z-.067],[.164,1.35,z],[.201,1.243,z+.09],[.224,.974,z+.096]])
 patch(0,1,.239,.863,.055,.118,.274,.205)
 patch(0,1,.24,.961,.164,.12,.063,.014,0xc6c6c6)
 patch(0,0,.238,.943,.176,.022,.018,.008)
 begin('안경')
 for(let j of [-1,1]){
  let g=new T.TorusGeometry(.032,.00265,5,18);g.scale(1,.79,1);g.translate(.036*j,1.565,.128);add(2,g,2)
  line(2,2,.0026,[[.066*j,1.57,.128],[.078*j,1.575,.078],[.086*j,1.562,.012]],undefined,6)
 }
 line(2,2,.0026,[[-.008,1.567,.129],[0,1.571,.134],[.008,1.567,.129]],undefined,5)
 begin('모자')
 orb(2,2,0,1.662,-.004,.115,.082,.124)
 orb(2,2,0,1.642,.111,.099,.009,.075,0xcbcbcb)
 orb(2,2,0,1.744,-.004,.011,.006,.011,0xeaeaea)
 line(2,2,.006,[[-.109,1.655,-.034],[-.088,1.645,.069],[0,1.644,.119],[.088,1.645,.069],[.109,1.655,-.034]],0xaaaaaa)
 begin('목도리')
 for(let j=0;j<3;j++){
   let g=new T.TorusGeometry(.104,.031,7,22);g.scale(1.02,.97,1);g.rotateX(PI*.5);g.rotateZ((j-1)*.15);g.translate(0,1.382+j*.022,.01);add(21,g,2,j===1?0xcfcfcf:0xeaeaea)
 }
 patch(1,2,-.048,1.251,.154,.079,.295,.024,0xdfdfdf,-.116)
 for(let n=-2;n<3;n++)line(1,2,.004,[[-.063+n*.016,1.114,.155],[-.063+n*.016,1.08,.147]],0xc5c5c5,2)
 begin('팔걸이')
 // Slip over the left forearm. The local garment follows lower-arm bone 13 during a reach.
 for(let j of [-1,1]){
   const x=.171+j*.065
   patch(13,3,x,.737,.039,.081,.39,.176,j>0?0xdadada:0xececec,j*.05)
   line(13,5,.006,[[x-.035,.562,.127],[x,.553,.131],[x+.035,.558,.123]],0xdddddd,7)
 }
 orb(13,3,.174,.916,.026,.112,.082,.113)
 for(let j=0;j<3;j++)orb(13,0,.257,.838-.088*j,.13,.008,.008,.005)
 return out
}
function extraBlock(T,parts){
 const x=[],ix=[],normal=[],joint=[],tint=[],rgb=[]
 for(let o of parts){
  const pos=o.position,n=x.length/3
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(Array.from(o.index));g.computeVertexNormals()
  const fn=g.attributes.normal
  for(let i=0;i<pos.length;i+=3){
    x.push(pos[i],pos[i+1],pos[i+2]);joint.push(o.관절);tint.push(o.tint??0)
    const c=W.color(o.색??0xffffff)
    if(o.color)for(let a=0;a<3;a++)rgb.push(Math.round(255*Math.pow(o.color[i+a],1/2.2)))
    else rgb.push(c>>16&255,c>>8&255,c&255)
    normal.push(fn.getX(i/3),fn.getY(i/3),fn.getZ(i/3))
  }
  for(let j of o.index)ix.push(j+n)
  g.dispose()
 }
 return {x,ix,normal,joint,tint,rgb}
}
function putExtras(g,b,o,slot,k){
 const A=g.attributes
 for(let i=0;i<b.joint.length;i++){
  const ix=i+o
  let x=b.normal[3*i],y=b.normal[3*i+1],z=b.normal[3*i+2],d=1/(Math.abs(x)+Math.abs(y)+Math.abs(z)||1)
  x*=d;y*=d
  if(z<0){const ox=x;x=(1-Math.abs(y))*Math.sign(x||1);y=(1-Math.abs(ox))*Math.sign(y||1)}
  const a=A.aN.array
  a[4*ix]=Math.round((x+1)*127.5);a[4*ix+1]=Math.round((y+1)*127.5)
  A.aJ.array[4*ix]=b.joint[i];A.aW.array[4*ix]=255
  for(let c=0;c<3;c++){
   A.aP.array[3*ix+c]=Math.round(b.x[3*i+c]*16000)
   A.aC.array[4*ix+c]=b.rgb[3*i+c]
  }
  A.aC.array[4*ix+3]=b.tint[i]*10
  A.aM.array[4*ix]=193;A.aM.array[4*ix+2]=255
  A.aS.array[ix]=slot
 }
 for(let i=0;i<b.ix.length;i++)g.index.array[k+i]=o+b.ix[i]
}
// Quantize registered geometry once. Preserve the two clothing teams' optional bind weights
// and sitting offsets in staff6's usual attribute formats.
function meshData(T,n,k){
 const g=new T.BufferGeometry()
 for(const [id,C,s,norm] of [['aP',Int16Array,3,true],['aD',Int16Array,3,true],['aN',Uint8Array,4,true],['aC',Uint8Array,4,true],
   ['aW',Uint8Array,4,true],['aM',Uint8Array,4,true],['aJ',Uint8Array,4,false],['aT',Uint16Array,2,true],['aS',Uint16Array,1,false]])
    g.setAttribute(id,new T.BufferAttribute(new C(n*s),s,norm))
 g.setIndex(new T.BufferAttribute(new Uint32Array(k),1));return g
}
function edge(l,h,y){let v=Math.max(0,Math.min(1,(y-l)/(h-l)));return v*v*(3-2*v)}
function customBlock(T,chunks,slot){
 const n=chunks.reduce((s,o)=>s+o.position.length/3,0),k=chunks.reduce((s,o)=>s+o.index.length,0)
 const g=meshData(T,n,k),A=g.attributes,joints=A.aJ.array,weights=A.aW.array,nrm=A.aN.array,material=A.aM.array,diff=A.aD.array,uv=A.aT.array
 let vo=0,io=0
 for(let part of chunks){
   const block=extraBlock(T,[part])
   putExtras(g,block,vo,slot,io)
   const {skinWeight,skinIndex,blend34,rough34,seat,seat34,cls,bind}=part
   for(let i=0;i<block.joint.length;i++){
    const p=3*i,r=4*i,j=i+vo,b=j*4
    let cl=cls?.[i]||0
    const x=block.x[p],y=block.x[p+1],z=block.x[p+2],leg=x<0?3:6
    function skin(q1,w1,q2=0,w2=0,q3=0,w3=0,q4=0,w4=0){
     joints[b]=q1;joints[b+1]=q2;joints[b+2]=q3;joints[b+3]=q4
     weights[b]=Math.round(255*w1);weights[b+1]=Math.round(255*w2);weights[b+2]=Math.round(255*w3);weights[b+3]=Math.round(255*w4)
    }
    if(blend34){
      const w=blend34[r+2];skin(blend34[r],1-w,blend34[r+1],w)
      cl=blend34[r+3]
    }else if(skinIndex&&skinWeight){
      for(let a=0;a<4;a++){joints[b+a]=skinIndex[r+a];weights[b+a]=Math.round(skinWeight[r+a]*255)}
    }else if(bind==='arm'){
      const w=edge(1.254,1.399,y)*(.68+.32*edge(.175,.103,Math.abs(x))),right=part.관절===9
      skin(right?22:23,w,right?9:12,1-w);cl=right?2:3
    }else if(bind==='body'){
      const hi=edge(.93,1.2,y),lo=edge(.912,.749,y)*.86,side=edge(-.078,.078,x)
      skin(0,1-hi-lo,1,hi,3,lo*(1-side),6,lo*side);cl=1
      const d=edge(.958,.76,y),v=edge(-.048,.082,z)
      diff[j*3]=x*.022*d*16000;diff[j*3+1]=(.017+.067*v)*d*16000;diff[j*3+2]=(.094*v-.012)*d*16000
    }else if(bind==='tailored'&&y>=.70){
      const u=edge(-.058,.058,x),h=edge(.765,.926,y)
      skin(0,h,3,(1-h)*(1-u),6,(1-h)*u);cl=1
    }else if(bind==='tailored'||bind==='leg'){
      const a=edge(.804,.965,y),v=edge(.563,.423,y);skin(leg,1-a-v,leg+1,v,0,a);cl=1
    }
    if(seat34||seat)for(let a=0;a<3;a++)diff[3*j+a]=Math.round(16000*(seat34||seat)[p+a])
    if(rough34)material[b]=Math.min(248,255*rough34[i])
    nrm[b+3]=cl
    uv[2*j]=Math.max(0,part.pattern||part.fabric?.[0]||0)*1024
    uv[2*j+1]=Math.round((part.pitch||part.fabric?.[1]*1000||42)*64)
   }
   vo+=block.joint.length;io+=block.ix.length
 }
 return g
}
// Five bins keep connected surfaces intact: clothes, face, hair, shoes, and the fitted hairline.
// A single combined index buffer is drawn with per-bin instance counts. A WebGL2 fallback uses identical indices.
function compile(T,batch,ids,opt){
 const src=batch.models
 const sources=ids.map(id=>{const m=src[id],t=m.tiers[0];if(!t?.g)throw Error('큰 원본을 읽지 못했습니다 '+id);return {id,m,t,g:t.g}})
 const d=ids.length,H=batch.cap||batch.max||400,grid=Math.ceil(Math.sqrt(d)),tile=opt.tex||512
 const map=document.createElement('canvas');map.width=map.height=grid*tile
 const ctx=map.getContext('2d',{alpha:true});ctx.imageSmoothingQuality='high'
 const ref=uniforms(T,8,d)
 let n=0,k=0
 for(let [i,{m,g}] of sources.entries()){
  n+=g.attributes.aP.count;k+=g.index.count
  ctx.drawImage(m.u.map.value.image,i%grid*tile,Math.floor(i/grid)*tile,tile,tile)
  m.u.ref.value.forEach((c,j)=>ref.a.set(c.toArray(),(i*8+j)*4))
 }
 const texture=new T.CanvasTexture(map);texture.flipY=false;texture.magFilter=T.LinearFilter
 const geo=new T.InstancedBufferGeometry(),g0=sources[0].g
 const attr=['aP','aD','aT','aJ','aW','aN','aC','aM']
 let cap=n,ic=k
 const bin=[],byName=new Map(),extList=new Map()
 for(const [name,L]of Object.entries(accessories(T)))extList.set(name,extraBlock(T,L))
 function rebuild(){
  const bCount=cap,iCount=ic
  for(let x of extList.values()){cap+=x.joint.length;ic+=x.ix.length}
  for(let s of attr){
   let a=g0.attributes[s]
   geo.setAttribute(s,new T.BufferAttribute(new a.array.constructor(cap*a.itemSize),a.itemSize,a.normalized))
  }
  geo.setAttribute('aS',new T.BufferAttribute(new Uint16Array(cap),1))
  geo.setAttribute('position',geo.attributes.aP)
  geo.setIndex(new T.BufferAttribute(new Uint32Array(ic),1))
  let off=0,io=0
  for(let [i,{id,g}]of sources.entries()){
   for(let s of attr){const a=g.attributes[s];geo.attributes[s].array.set(a.array,off*a.itemSize)}
   const A=g.attributes,col=A.aC.array,P=A.aP.array,J=A.aJ.array,F=g.index.array
   // Keep a connected surface in a single draw row. Splitting at an ankle by height
   // can send one end of a triangle to the next person's bone matrices.
   const vcount=A.aP.count,par=Int32Array.from({length:vcount},(_,j)=>j)
   const root=x=>{while(x!==par[x]){par[x]=par[par[x]];x=par[x]}return x}
   for(let f=0;f<F.length;f+=3){
    const x=root(F[f]);par[root(F[f+1])]=x;par[root(F[f+2])]=x
   }
   const hi=new Int32Array(vcount),lo=new Int32Array(vcount).fill(32767)
   for(let j=0;j<vcount;j++){
    const c=root(j),y=P[j*3+1]
    hi[c]=Math.max(hi[c],y);lo[c]=Math.min(lo[c],y)
   }
   const buckets=Array.from({length:N},()=>[]),slots=geo.attributes.aS.array,leg=(m,id)=>!m[id].u.ref.value[5]||m[id].u.ref.value[5].x===1
   const hasNoPants=leg(src,id)
   for(let t=0;t<vcount;t++){
    const c=root(t),zone=Math.floor((col[c*4+3]%128)/10),j=J[c*4],yl=lo[c]/16000,yh=hi[c]/16000
    let which=zone===1?5:zone===8?1:zone===2?(yh>1.665&&yl<1.60?4:2):zone===6?3:0
    if(zone===7&&j===2)which=['cook','parking','security','cinema','tech'].includes(id)?0:2
    if(zone===7&&yh<.29&&[4,5,7,8].includes(j))which=3
    if(hasNoPants&&zone===7&&[4,7].includes(j)&&yh>.34&&yh<.57&&col[4*t]>46){
     const dst=geo.attributes.aC.array,b=(off+t)*4
     dst[b]=dst[b+1]=dst[b+2]=238;dst[b+3]=50
    }
    slots[off+t]=N*i+which
   }
   for(let f=0;f<F.length;f+=3){
    const x=F[f]+off,y=F[f+1]+off,z=F[f+2]+off
    if(slots[x]!==slots[y]||slots[y]!==slots[z])throw Error('배정 경계 오류 '+id)
    buckets[slots[x]%N].push(x,y,z)
   }
   byName.set(id,bin.length)
   for(const a of buckets){geo.index.array.set(a,io);bin.push([io*4,a.length]);io+=a.length}
   off+=A.aP.count
  }
  for(let [name,b]of extList){
   byName.set(name,bin.length)
   putExtras(geo,b,off,bin.length,io);bin.push([io*4,b.ix.length]);io+=b.ix.length;off+=b.joint.length
  }
  if(off!==cap||io!==ic||!bCount||!iCount)throw Error('옷장 결합 길이 오류')
 }

 rebuild()
 const L=bin.length,rows=uniforms(T,L,H),dyes=uniforms(T,NC,H),uniforms0=sources[0].m.u
 const [vs,fs]=shader(sources[0].t.mesh.material[0],d)
 const uniforms34={bones:uniforms0.bones,per:uniforms0.per,rest:uniforms0.rest,
   map:{value:texture},rowT:{value:rows.map},refT:{value:ref.map},fabric34:{value:dyes.map},grid:{value:new T.Vector2(grid,grid)}}
 const material=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:uniforms34,defines:{PACK:1,NEAR:1},side:T.FrontSide,toneMapped:false})
 const inst=new T.InstancedBufferAttribute(Float32Array.from({length:H},(_,i)=>i),1);geo.setAttribute('iR',inst)
 geo.instanceCount=1
 const mesh=new T.Mesh(geo,material)
 mesh.name='AN’S · 옷장 34';mesh.frustumCulled=false;mesh.visible=false
 batch.mesh.add(mesh)
 const counts=new Int32Array(L),starts=new Int32Array(L),num=new Int32Array(L),lens=new Int32Array(L)
 let active=0,tri=0,gl=null,multi=null,orig,had,submitted=0,hooked=false
 function draw(mode,n,type,off,instances){
   if(multi)multi.multiDrawElementsInstancedWEBGL(mode,lens,0,type,starts,0,counts,0,active)
   else for(let i=0;i<active;i++)orig.call(gl,mode,lens[i],type,starts[i],counts[i])
   submitted=multi?1:active
 }
 function restore(){if(!hooked)return;if(had)gl.drawElementsInstanced=orig;else delete gl.drawElementsInstanced;hooked=false}
 mesh.onBeforeRender=renderer=>{
   restore()
   if(gl!==renderer.getContext()){
    gl=renderer.getContext();multi=opt.multi===false?null:gl.getExtension('WEBGL_multi_draw')
   }
   had=Object.hasOwnProperty.call(gl,'drawElementsInstanced');orig=gl.drawElementsInstanced
   gl.drawElementsInstanced=draw;hooked=true;submitted=0
 }
 mesh.onAfterRender=renderer=>{
   restore()
   if(submitted){renderer.info.render.triangles+=tri-ic/3;renderer.info.render.calls+=submitted-1}
 }
 // Registered geometry comes from the actual person (including seed, age and garment state).
 // Slots sharing a mesh have the same upload, rigid part vertices are never copied into a new body.
 const dynamicCache=new WeakMap(),prev=[],geoExtras=new T.BufferGeometry()
 let dynamic=null,records=[],activeCount=0,prevCount=0
 function added(people){
  records.length=0
  let nv=0,ni=0,changed=false
  for(let row=0;row<people.length;row++){
   let p=people[row],p0=dynamicCache.get(p)
   if(p0===undefined){
    const chunks=p.맞춤?W.fabric(p):[]
    if(!p.맞춤)for(const slot of W.slots){const q=p[slot];if(q?.parts?.length)chunks.push(...q.parts)}
    p0=chunks.length?customBlock(T,chunks,d*N):null
    dynamicCache.set(p,p0)
   }
   if(!p0)continue
   const o=records.length
   if(prev[o]!==p0||prev[o+1]!==row)changed=true
   records.push(p0,row);nv+=p0.attributes.aP.count;ni+=p0.index.count
  }
  if(!ni){if(dynamic)dynamic.visible=false;prev.length=0;return 0}
  if(!dynamic){
    const mat=new T.ShaderMaterial({vertexShader:vs.replace(/RR=texelFetch\(rowT,.*?\.x;/,'RR=iR;'),
     fragmentShader:fs,uniforms:uniforms34,defines:{PACK:1,NEAR:1,TWO:1},side:T.DoubleSide,toneMapped:false})
    dynamic=new T.Mesh(geoExtras,mat);dynamic.name='AN’S · 등록 부품';dynamic.frustumCulled=false;batch.mesh.add(dynamic)
  }
  dynamic.visible=true
  if(!changed&&prev.length===records.length)return ni/3
  if(nv>activeCount||ni>prevCount){
    const grow=n=>Math.pow(2,Math.ceil(Math.log2(Math.max(256,n))))
    activeCount=grow(nv);prevCount=grow(ni)
    geoExtras.dispose()
    for(let k of [...attr,'aS']){
      const a=geo.attributes[k]
      geoExtras.setAttribute(k,new T.BufferAttribute(new a.array.constructor(activeCount*a.itemSize),a.itemSize,a.normalized).setUsage(T.DynamicDrawUsage))
    }
    geoExtras.setAttribute('position',geoExtras.attributes.aP)
    geoExtras.setAttribute('iR',new T.BufferAttribute(new Uint16Array(activeCount),1).setUsage(T.DynamicDrawUsage))
    geoExtras.setIndex(new T.BufferAttribute(new Uint32Array(prevCount),1).setUsage(T.DynamicDrawUsage))
  }
  prev.length=records.length
  for(let v=0,j=0,k=0;k<records.length;k+=2){
    const b=records[k],r=records[k+1]
    for(const id of [...attr,'aS']){
     const a=geoExtras.attributes[id];a.array.set(b.attributes[id].array,v*a.itemSize)
    }
    const orig=b.index.array,idx=geoExtras.index.array
    for(let l=0;l<orig.length;l++)idx[j+l]=v+orig[l]
    geoExtras.attributes.iR.array.fill(r,v,v+b.attributes.aP.count)
    v+=b.attributes.aP.count;j+=b.index.count;prev[k]=b;prev[k+1]=r
  }
  for(const a of Object.values(geoExtras.attributes)){a.updateRange.count=nv*a.itemSize;a.needsUpdate=true}
  geoExtras.index.updateRange.count=ni;geoExtras.index.needsUpdate=true;geoExtras.setDrawRange(0,ni)
  return ni/3
 }

 const prepared=new WeakMap()
 function materialize(p){
  if(prepared.has(p))return prepared.get(p)
  const selected=sourceFor(p,x=>byName.has(x)),list=selected.map((k,i)=>byName.get(k)+i)
  const face=byName.get(selected[1]),hair=byName.get(selected[2])
  const tailor=p.맞춤
  if(tailor){
   list.length=0;list.push(face+1,face+5,face+4)
   if(tailor==='K'){list.push(hair+2);if(face!==hair)list.push(hair+4)}
   if(p.상태==='팔걸이'&&p.겉옷)list.push(byName.get('팔걸이'))
  }else{
   list.push(byName.get(selected[0])+5,hair+4)
   if(face!==hair)list.push(face+4)
  }
  const hasExtra=new Set()
  if(!tailor)for(const attr of W.slots){
   const q=p[attr]
   if(!q)continue
   if(q.parts.length)continue
   if((attr==='가방'||attr==='소품')&&byName.has(q.형))hasExtra.add(q.형)
   else if(attr==='겉옷'&&p.상태==='팔걸이')hasExtra.add('팔걸이')
  }
  for(const name of hasExtra)list.push(byName.get(name))
  const obj={list,ink:palette(p)};obj.ink[56]=face===hair?-1000:face+4;prepared.set(p,obj);return obj
 }
 function update(people){
  num.fill(0);active=tri=0
  for(let i=0;i<people.length;i++){
   const a=materialize(people[i])
   dyes.a.set(a.ink,NC*4*i)
   for(let ix of a.list)rows.a[(L*(num[ix]++)+ix)*4]=i
  }
  for(let j=0;j<L;j++)if(num[j]&&bin[j][1]){
    starts[active]=bin[j][0];lens[active]=bin[j][1];counts[active]=num[j]
    tri+=bin[j][1]*num[j];active++
  }
  tri/=3;mesh.visible=!!active
  if(active)rows.map.needsUpdate=dyes.map.needsUpdate=true
  const ext=batch.perf34?.active?batch.perf34.add(people):added(people)
  return {triangles:tri+ext,calls:((multi||!gl&&opt.multi!==false)&&active?1:active)+(ext?1:0),groups:active,registeredTriangles:ext}
 }
 function dispose(){restore();if(dynamic){dynamic.removeFromParent();dynamic.material.dispose();geoExtras.dispose()}mesh.removeFromParent();material.dispose();geo.dispose();for(let u of [ref,rows,dyes])u.map.dispose();texture.dispose();map.width=map.height=1}
 const plain={update,dispose,mesh,materialize,parts:L,vertices:cap,get multi(){return !!multi},get submitted(){return submitted}}
 return G.ANS_Crowd34?.adapt(plain,{T,batch,meshData,customBlock,vs,fs,slot:d*N,uniforms34,geo,bin,num,rows,dyes,hide:()=>{if(dynamic)dynamic.visible=false}})||plain
}
// 아기는 기존 HERD6의 한 벌 옷과 신발만 바꾼다. 머리와 손의 원래 픽셀은 유지한다.
function babies(T,herd,key,book){
 const meshes=herd?.mesh.children.filter(m=>/^baby\d+$/.test(m.name))||[]
 const main=meshes.find(m=>m.name==='baby0')
 if(!main)return null
 const g=main.geometry,ir=g.attributes.iR,m=main.material
 const attr=()=>new T.InstancedBufferAttribute(new Float32Array(3*ir.count),3)
 const coat=attr(),legs=attr(),shoe=attr()
 g.setAttribute('wTop',coat);g.setAttribute('wLeg',legs);g.setAttribute('wShoe',shoe)
 m.vertexShader='attribute vec3 wTop,wLeg,wShoe;\n'+m.vertexShader.replace('vM=vec4(.8,',
 'if(aC.a<.5){if(aC.g>aC.r+.02&&aC.b>aC.r) vC*=p.y<.07?wLeg:wTop;else if(p.y<-.04&&aC.r>aC.b+.09)vC*=wShoe;} vM=vec4(.8,')
 m.needsUpdate=true
 const tint=(att,i,c,ref)=>att.setXYZ(i,linear(c>>16&255)/linear(ref[0]),linear(c>>8&255)/linear(ref[1]),linear(c&255)/linear(ref[2]))
 return function syncBaby(){
  let before=0,calls=0,n=0,row=0
  for(const m of meshes)if(m.visible){before+=m.geometry.index.count/3*m.geometry.instanceCount;calls++;m.visible=false}
  for(let e of herd.list)if(e.shown){
   if(e.kind==='baby'){
    const a=e.owner
    const p=e.look34||book.person(e.person34??['baby',a?.person34??key+'/'+a?.id,e.seed].join(':'),{누구:'아기'})
    tint(coat,n,(p.겉옷||p.윗옷).색,[156,175,170]);tint(legs,n,p.아래.색,[156,175,170]);tint(shoe,n,p.신발.색,[184,148,116])
    ir.array[n++]=row
   }
   row++
  }
  main.visible=!!n;g.instanceCount=n
  if(n)for(let a of [coat,legs,shoe,ir]){a.updateRange.count=n*a.itemSize;a.needsUpdate=true}
  return {triangles:n*g.index.count/3-before,calls:Number(!!n)-calls,n}
 }
}
function attach(T,batch,key,opt={}){
 if(batch.wardrobe34)return batch.wardrobe34
 if(!batch.prefetch||!batch.models)throw Error('ci/17 staffBatch 필요')
 const config=opt.cfg||G.STAFF6_CFG,book=opt.book||W.world
 const previous=batch.update,release=batch.dispose,task=batch.loaded
 const ids=new WeakMap(),actors=[]
 let view,baby,closed=false
 const handle=batch.wardrobe34={get view(){return view},key,book,profile,stats:null,plan}
 config.keep=64;config.up=[0,0,0,0];config.down=[0,0,0,0]
 function describe(a){
   const d=W.actor(a,key,opt.id?.(a)),pick=a.work6||(a.familyBody29?V(a.familyBody29):null)||a.body6||config.pick?.(a)
   if(pick&&G.STAFF6_DATA.models[pick]){
    if(pick.startsWith('guest_')){
     d.얼굴=pick
     d.누구=G.STAFF6_DATA.models[pick].kid||[21,22,23,24].includes(+pick.slice(-2))?'아이':
      G.STAFF6_DATA.models[pick].sex==='F'||pick==='guest_26'?'여':'남'
    }else d.제복=pick
   }
   return d
 }
 function plan(roster){
   const data=roster.map(describe),all=book.plan(data)
   roster.forEach((a,i)=>ids.set(a,all[i]))
   return all
 }
 function profile(a){
   if(a.look34)return a.look34
   let p=ids.get(a)
   if(!p||p.계절!==book.season){const desc=describe(a);p=book.person(desc.seed,desc);ids.set(a,p)}
   return p
 }
 handle.ready=batch.loaded=Promise.all([task,batch.herd?.loaded]).then(async()=>{
   if(closed)return
   const list=Object.keys(batch.models)
   // Prime up to four original scripts in parallel. staffBatch still owns decoding and the rig.
   if(config.near&&opt.prime!==false){
    const queue=list.filter(k=>batch.models[k].near!==2&&!G.STAFF6_NEAR?.[k])
    await Promise.all(Array.from({length:4},async()=>{while(queue.length&&!closed)await config.near(queue.shift())}))
   }
   if(closed)return
   await batch.prefetch(list)
   if(closed)return
   view=compile(T,batch,list,opt);baby=babies(T,batch.herd,key,book)
   return handle
 })
 batch.update=function(list,high,clock,mid){
   if(!view||closed)return {near:0,mid:0,far:0,tiers:[0,0,0,0,0],triangles:0,calls:0}
   book.sync()
   const stat=previous.call(batch,list,high,clock,mid)
   for(let m of Object.values(batch.models)){
    const t=m.tiers[0]
    if(t.n){stat.triangles-=t.n*t.tri;stat.calls-=t.calls;t.mesh.visible=false}
   }
   if(stat.mid+stat.far||stat.tiers[1])throw Error('옷장 원본 고정 확인')
   actors.length=list.length
   for(let j=0;j<list.length;j++)actors[j]=profile(list[j])
   const v=view.update(actors),b=baby?.()
   stat.triangles+=v.triangles+(b?.triangles||0);stat.calls+=v.calls+(b?.calls||0)
   handle.stats={...v,people:actors.length,babies:b?.n||0}
   return stat
 }
 batch.dispose=function(){if(closed)return;closed=true;view?.dispose();release?.call(batch)}
 return handle
}
function bind(engine,key,opt={}){
 if(!engine?.batch?.prefetch)return engine
 const h=attach(G.THREE,engine.batch,key,opt)
 const ready=engine.api.ready.then(()=>{if(engine.sim)h.plan(engine.sim.roster)})
 engine.loaded=Promise.all([engine.loaded,h.ready,ready])
 return engine
}
Object.assign(W,{attach,bind,sourceFor})
})(window,window.ANS_WARDROBE)

;
/* wardrobe34-W.js */
/* AN'S 34 · 여성 손님. 패턴 좌표는 ci/17의 기준 자세, mm. 정점마다 같은 관절과 착석 변형을 유지한다. */
;(function(root){
'use strict'
const {PI,sin,cos,abs,max,min,sqrt,pow,round,hypot}=Math,tau=2*PI
const clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(x,y,t)=>x+(y-x)*t,sm=(l,h,x)=>{const t=clamp((x-l)/(h-l));return t*t*(3-2*t)}
const mul=(v,s)=>v.map(x=>x*s), sub=(v,w)=>v.map((x,i)=>x-w[i]),add=(v,w)=>v.map((x,i)=>x+w[i]),unit=v=>mul(v,1/(hypot(...v)||1))
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],both=[-1,1]
const rgb=h=>typeof h==='number'?[h>>16&255,h>>8&255,h&255]:Array.isArray(h)?h:rgb(parseInt(h.replace('#',''),16))
const dim=(h,k=1)=>rgb(h).map(x=>min(255,x*k)),tint=(a,b,t)=>rgb(a).map((x,i)=>mix(x,rgb(b)[i],t))
const gold=0xc59d66,pearl=0xf8eddb,ink=0x262027,seam=c=>dim(c,.70),lite=c=>tint(c,0xfff2df,.21)
const bind=j=>[j,j,0,0],body=(x,y)=>[0,1,sm(937,1110,y),0],neck=bind(21),head=bind(2)
const arm=s=>(x,y)=>[s<0?22:23,s<0?9:12,sm(1380,1277,y),s<0?2:3]
const leg=s=>(x,y)=>{let a=s<0?3:6;return y>760?[0,a,sm(945,787,y),0]:y>230?[a,a+1,sm(561,426,y),0]:[a+1,a+2,sm(161,111,y),0]}
function cloth(){
 const P=[],I=[],C=[],J=[],D=[],R=[]
 function pt(v,col,b=body,r=.81,delta=null){
   const j=typeof b==='function'?b(...v):b
   P.push(...v);C.push(...rgb(col));J.push(...j);R.push(r);D.push(...(delta||j.slice(4,7).concat([0,0,0]).slice(0,3)));if(j.length>4)J.length-=j.length-4
   return R.length-1
 }
 function link(A,closed=true,flip=false){
   for(let l=1;l<A.length;l++){const a=A[l-1],b=A[l]
    for(let i=0;i<a.length-(closed?0:1);i++){const k=(i+1)%a.length
     if(flip)I.push(a[i],b[i],a[k],a[k],b[i],b[k]);else I.push(a[i],a[k],b[i],a[k],b[k],b[i])
    }}
 }
 // 행은 밑단에서 위로, 한 바퀴는 앞 중앙에서 오른쪽으로
 function lathe(rows,n,col,b=body,custom=null,r=.81){
   const A=rows.map(([y,w,d,z=0,x=0,g=1],l)=>Array.from({length:n},(_,i)=>{
    let a=i*tau/n,u=sin(a),v=cos(a),p=[x+w*u,y,z+d*v],c=dim(col,g)
    if(custom){const q=custom(p,a,l,i,c,u,v);if(q){p=q.p||p;c=q.c||c;if(q.index!=null)return q.index}}
    return pt(p,c,b,r)
   }));link(A);return A
 }
 function oval([x,y,z],w,h,d,c,b=body,n=10,m=6,r=.77,tilt=0){
  const A=Array.from({length:m+1},(_,i)=>{const a=PI*(i/m-.5),rad=max(.012,cos(a)),t=sin(a);return [y+h*t,w*rad,d*rad,z,x+tilt*t,.94+.06*t]})
  lathe(A,n,c,b,null,r)
 }
 function panel(rows,c,b=body,r=.82,flip=false){
   link(rows.map((L,i)=>L.map((v,k)=>pt(v,typeof c==='function'?c(v,i,k):c,b,r))),false,flip)
 }
 function cord(path,rad,c,b=body,n=5,r=.75){
   let u=null
   const A=path.map((p,i)=>{
    const t=unit(sub(path[min(path.length-1,i+1)],path[max(0,i-1)]))
    if(!u)u=abs(t[2])<.9?[0,0,1]:[1,0,0]
    const v=unit(cross(t,u));u=unit(cross(v,t))
    const w=Array.isArray(rad)?rad[i]:rad
    return Array.from({length:n},(_,j)=>{const a=j*tau/n;return pt(add(p,add(mul(u,w*cos(a)),mul(v,w*sin(a)))),c,b,r)})
   });link(A)
 }
 function box([x,y,z],w,h,d,c,b=body,r=.77,bevel=2){
   const g=min(bevel,h*.25,d*.3,w*.3)
   lathe([[-h/2,.05,.05],[-h/2,.92,.95],[-h/2+g,1,1],[h/2-g,1,1],[h/2,.92,.95],[h/2,.05,.05]].map(([t,a,v])=>[y+t,a*w/2,v*d/2,z,x]),8,c,b,(p,t,l,i,a,u,v)=>{p[0]=x+(p[0]-x)*(abs(u)>.1?pow(abs(u),-.78):1);p[2]=z+(p[2]-z)*(abs(v)>.1?pow(abs(v),-.78):1)},r)
 }
 function btn(x,y,z,c,b=body,w=5){oval([x,y,z],w,w,2.4,c,b,8,3,.32)}
 return {P,C,I,J,D,R,pt,link,lathe,oval,panel,cord,box,btn}
}
function at(rows,y){
 const i=rows.findIndex(r=>r[0]>=y)
 if(i<0)return rows[rows.length-1]
 if(!i)return rows[0]
 const a=rows[i-1],b=rows[i],t=(y-a[0])/(b[0]-a[0])
 return a.map((v,j)=>mix(v,b[j]??0,t))
}
const full=[20,79]
// 몸판과 안단. 같은 단면에서 단추와 주머니의 깊이를 구한다.
function upper(g,s,c,ctx,outer=false,inside=null){
 const {lathe,panel,btn,cord,oval}=g,a=s.style,p=/down/.test(a),leather=/hide/.test(a),trim=/trim/.test(a)
 const belt=/belt|wrap|trench/.test(a),formal=/lapel|trench|coat|jacket|hide|suit/.test(a),shirt=/shirt|linen|blouse|tie|polo/.test(a),rib=/knit|rib|high/.test(a),high=/high|down|roll/.test(a)
 const open=outer&&(ctx.상태==='열림'||/open|cardi|summer/.test(a)),n=32,t=s.thick,mat=leather?.43:rib?.94:.80,hem=s.hem,fall=hem<866,w=s.fit||0,h=fall?878:hem
 // 160.9 cm 성인 여성. 반폭에 원본 W0가 곱해지는 점을 기울기에도 적용한다.
 const grade=.9209*Math.tan(23.5*PI/180),line=x=>1420-(x-62)*grade
 const base=[[777,178,117,-4],[850,174,112,-6],[916,163,107,-3],[981,143,95,0],
 [1030,128,88,4],[1074,121,84,7],[1117,124,87,8],[1150,132,94,7],[1183,139,104,7],[1222,147,111,5],
 [1250,150,109,4],[1298,152,99,0],[1325,154,93,-2],[1351,157,82,-3],[1367,159,79,-2],
 [1378,154,70,0],...[146,133,118,103,89,76,62].map(x=>[line(x),x,60+.15*(x-62),2]),[1424,62,65,3]]
 function form(y){
  const v=at(base,y),drop=sm(1350,1180,y)
  const ease=sm(1380,1310,y)*(.72*t+(w+(belt?0:4))*drop)
  const pad=p?5*pow((1-cos((y-h)*tau/76))*.5,.62)-5:0
  return [y,v[1]+ease+pad*sm(1330,1230,y),v[2]+ease+pad*sm(1350,1250,y),v[3]]
 }
 let Y=[h,h+5,h+17,...base.map(x=>x[0]).filter(y=>y>h+18)]
 if(p)for(let y=h+76;y<1340;y+=76)Y.push(y-38,y-10,y-3,y,y+3,y+10)
 if(s.pattern==='배색')Y.push(1259,1261)
 if(s.pattern==='가로줄')for(let y=832;y<1360;y+=s.step)if(y>h+6)Y.push(y,y-.6)
 Y=[...new Set(Y)].sort((a,b)=>a-b)
 const rows=Y.map((y,i)=>[...form(y),0,i===0?.80:i===1?.98:p&&y<1345?.92+.08*(1-cos((y-h)*tau/76))*.5:1])
 const wrap=outer&&/trench|double|over/.test(a),dark=seam(c),edge=trim?pearl:lite(c),clothC=inside||pearl
 const vEnd=formal?1120:shirt?1284:/vneck|cardi/.test(a)?1180:high?1450:1352
 const gap=y=>high?0:open?38+sm(1110,1365,y)*38:sm(vEnd-10,1400,y)*(formal?79:57)
 const surf=(y,x,z=0,back=false)=>{const [,w,d,o]=form(y);return [x,y,o+(back?-1:1)*(d*sqrt(max(.01,1-(x/w)**2))+z)]}
 lathe(rows,n,c,body,(v,q,i,k,co,u,z)=>{
   const y=v[1],side=pow(abs(u),1.7)
   const waist=sm(1240,1100,y)*sm(867,1004,y),darts=(1.1+2.5*side)*sin(q*10+5*u*(y-980)/280)
   const dr=sm(1340,1190,y)*sm(1270,960,y)*(2.1*sin(q*9+y*.012)+1.1*sin(15*q-y*.018))+waist*darts+2.25*side*waist*sin((y-913)/13+2*z)
   v[1]+=waist*2.9*u*cos(q*3)+sm(1090,914,y)*(-4+6*z-3*cos(q*4))
   v[0]+=dr*u;v[2]+=dr*z
   if(a==='sleeveless'&&y>1115){
    // 민소매는 팔둘레를 파서 어깨와 덧겹치지 않게 재단한다.
    const limit=103+21*sm(1266,1154,y)+6*sm(1183,1117,y)
    v[0]=Math.sign(u)*min(abs(v[0]),limit+2*(1-z*z))
   }
   if(i===0)v[1]+=1.5*sin(q*8)
   co=pattern(s,dim(co,1+.016*dr),y,q)
   if(z>.45&&abs(v[0])<gap(y)&&outer)co=clothC
   return {c:co}
 },mat)
 function ribbon(y,hh,col,w=2){lathe([y,y+hh*.18,y+hh*.9,y+hh].map((j,i)=>{let [_,a,d,z]=form(j);return [j,a+w,d+w,z,0,i===0?.89:1]}),n,col,body)}
 if(!fall&&!open)ribbon(h+1,rib?34:trim?18:6,trim?edge:dim(c,.92),5)
 if(belt){ribbon(1011,36,dim(c,.89),7)
   const x=/wrap/.test(a)?66:5,v=surf(1028,x,10)
   if(/wrap/.test(a)){
    oval(v,17,17,10,dim(c,.86));for(let k of both)cord([v,surf(993,x+10*k,14),surf(943,x+20*k,11),surf(888-15*k,x+25*k,9)],[9,9,8,6],c)
   }else{
    cord([[-24,14],[-24,-14],[24,-14],[24,14],[-24,14]].map(([dx,dy])=>surf(1028+dy,x+dx,12)),2.6,gold,body,6,.35)
    cord([surf(1028,x,13),surf(1028,x+23,12)],2.2,gold)
    for(const k of both)panel([1007,1051].map(y=>[82,95].map(x=>surf(y,x*k,11))),dim(c,.88),body,mat,k<0)
   }
 }
 if(outer||shirt||a.includes('button')){
   const x=wrap?35:0
   if(!open)panel([h+3,...[933,1000,1055,1110,1179,1234,1292,1344].filter(y=>y>h+8&&y<vEnd-3),min(1350,max(vEnd,h+80))].map(j=>[surf(j,x-6,6),surf(j,x+6,6)]),p?dark:dim(c,.91))
   const col=trim||/tweed/.test(a)?gold:/blouse|tie/.test(a)?pearl:dim(c,.49)
   for(let j=min(1321,vEnd-17);j>=h+18;j-=wrap?90:shirt?62:p?93:75){
     if((belt&&abs(j-1029)<33)||/zip|open/.test(a))continue
     for(let x of wrap?[-47,47]:[open?gap(j)+11:0])btn(...surf(j,x,9),col,body,wrap?7.2:shirt?4.3:6)
   }
   if(/zip/.test(a)){const [x,y,z]=surf(1313,0,9);cord([[x,y,z],[x+5,y-28,z+9]],3,gold)}
 }
 if(outer||shirt||/vneck/.test(a)){
  const innerY=[open?h+2:vEnd,...[970,1010,1080,1150,1200,1255,1299,1340,1362,1386,1403,1420].filter(y=>y>(open?h+2:vEnd))]
  if(innerY.length>1){
   const Z=innerY.map(y=>{const w=max(2,min(gap(y)+5,form(y)[1]*.86));return [-1,-.5,0,.5,1].map(k=>surf(y,k*w,6))})
   panel(Z,outer?clothC:dim(c,.82))
   for(const k of both)cord(Z.map(r=>k<0?r[0]:r[4]),trim?6:3.1,trim?pearl:dim(c,.79))
  }
  for(let k of both){
   const patch=(arr,col)=>panel(arr.map(([y,a,b,d])=>[surf(y,k*a,d),surf(y,k*b,d+1)]),col,body,mat,k<0)
   if(formal&&!p){
    const x=open?42:3
    patch([[1115,x,x+6,12],[1199,x+18,73,14],[1267,54,112,14],[1316,68,127,11],[1334,72,93,9]],trim?pearl:lite(c))
    patch([[1304,85,112,16],[1340,64,132,14],[1384,55,111,12],[1418,49,63,12]],trim?dim(pearl,.96):dim(c,.99))
   }else if(shirt){
    patch([[1300,72,76,13],[1348,39,89,13],[1385,18,86,11],[1417,38,64,14]],trim?pearl:lite(c))
   }else if(open)patch([[h+3,38,56,10],[max(h+12,1000),38,56,11],[1110,38,56,10],[1210,51,72,12],[1310,71,90,12],[1376,76,92,9]],trim?pearl:dim(c,.81))
  }
 }
 if(/tie/.test(a)){
   for(const k of both){
     cord([[0,1336,116],[k*39,1357,108],[k*54,1343,107],[k*31,1326,118],[0,1336,116]],8,lite(c))
     panel([[1228+12*k,18,39],[1275,10,34],[1336,1,12]].map(([y,x,v])=>[surf(y,k*x,13),surf(y,k*v,14)]),lite(c),body,mat,k<0)
   }oval([0,1336,117],13,13,10,dim(c,.84))
 }
 const rc=high?c:outer?clothC:trim?pearl:c
 if(high)lathe([[1352,93,92,1],[1385,85,85],[1395,86,84],[1404,81,78],[1433,78,76],[1437,70,69],[1432,65,65]],28,rc,neck,(p,q,l)=>({c:dim(rc,l===2?.85:1)}))
 else lathe([[1384,82,76],[1406,74,68],[1416,69,65],[1414,65,67]],28,rc,neck)
 if(/trench/.test(a))for(let k of both)panel([[1281,12,141],[1305,19,155],[1355,35,152],[1376,56,132]].map(([y,x,d])=>[0,.4,.7,1].map(q=>surf(y,k*mix(x,d,q),7,true))),dim(c,.91),body,mat,k>0)
 if(outer&&!a.includes('summer')||a.includes('pocket')){
  for(let k of both){
   const y=outer?max(927,h+62):1240,x=outer?100:74
   const formP=(yy,xx,d)=>surf(yy,k*xx,d)
   if(/trench|hide|down/.test(a)){
    const line=[-43,-25,0,25,43].map(u=>formP(y+u,x+u*.46,10))
    cord(line,5,dark);cord(line.map(([x,y,z])=>[x+k*6,y,z+1]),3.8,dim(c,1.02))
    if(leather)btn(...line[4],gold)
   }else{
    const w=outer?35:29,h2=outer?39:34
    panel([[-h2,.72],[-h2+6,1],[0,1],[h2,1]].map(([dy,l])=>[-1,-.5,0,.5,1].map(t=>formP(y+dy,x+w*l*t,8))),dim(c,.93),body,mat,k<0)
    cord([-1,-.5,0,.5,1].map(t=>formP(y+h2,x+w*t,10)),trim?4:2,trim?edge:dark)
    if(/tweed|jacket/.test(a))btn(...formP(y+h2-9,x,12),gold)
   }
  }
 }
 if(rib&&!outer){for(let k of [-2,-1,0,1,2]){
    const x=k*37
    if(a.includes('cable'))for(const b of both)cord(Array.from({length:24},(_,i)=>surf(1010+i*14,x+b*6*sin(i*.86),6)),2.3,lite(c))
    else if(k)cord([h+35,1050,1110,1180,1220,1260,1310,1350].filter(y=>y>h+25).map(y=>surf(y,x,4)),1.6,dim(c,.91))
 }}
 if(!p){
   for(const k of both){
    const seamline=[h+8,...[945,987,1040,1097,1150,1210,1287,1340].filter(y=>y>h+13)]
    const back=seamline.map(y=>surf(y,k*(56+17*sm(1110,960,y)+14*sm(1140,1340,y)),3.5,true))
    cord(back,1.3,dim(c,.87),body,4)
   }
 }
 if(fall)skirt(g,{...s,hem,waist:893,style:'over '+a,fl:179+s.thick+(885-hem)*.10},c,true)
 for(const k of both)sleeve(g,k,s,c,ctx)
}
function pattern(s,c,y,a){
 if(s.pattern==='가로줄'&&Math.floor((y-832)/s.step)%2===0)return tint(c,s.accent||0x2b4055,.72)
 if(s.pattern==='배색'&&y>1260)return tint(c,s.accent||pearl,.68)
 if(s.pattern==='세로줄')return dim(c,1-.14*pow(cos(a*12),8))
 return c
}
const skin=0xe3b9a6
function sleeve(g,k,s,c,ctx){
 const b=(x,y)=>[k<0?22:23,k<0?9:12,sm(1330,1145,y),k<0?2:3],x=169*k,p=/down/.test(s.style),cuff=/shirt|trench|roll|trim/.test(s.style)
 const h=s.sleeve,t=s.thick,short=h>=1090
 const bodyR=[[763,21,27],[810,24,29],[858,27,32],[933,34,39],[980,36,41],[1040,33,39],[1120,36,42],[1190,38,43],[1230,40,47],[1265,41,49],[1290,42,51],[1305,43,53],[1326,43,54],[1346,41,49],[1365,35,42],[1377,23,31],[1387,1,1]]
 const radius=196+min(s.thick,25)*.71,join=1420-(146-62)*.9209*Math.tan(23.5*PI/180)
 // 어깨 바깥쪽은 목선과 기울기가 같은 베지에 곡선을 타고 수직 접선으로 끝난다.
 function cap(l){
  const u=1-l,m=.9209*Math.tan(23.5*PI/180)
  const start=h>=1320?106:146,edge=start*u*u*u+3*(start+31)*u*u*l+3*radius*u*l*l+radius*l*l*l
  const y0=join+(146-start)*m,y=y0*u*u*u+3*(y0-31*m)*u*u*l+3*1341*u*l*l+1305*l*l*l
  const inner=h>=1320?106+3*sm(0,.78,l):146-37*sm(0,.78,l)
  return [y,(edge-inner)/2,(54+.34*t)*sqrt(max(.001,1-((y-1305)/(join-1305))**2)),-3,k*(edge+inner)/2,1]
 }
 const row=(y,w=0,f=1)=>{
   const [,u,d]=at(bodyR,y),blend=sm(1152,1305,y),R=mix(u+w,(radius-109)/2,blend)
   return [y,R,mix(d+w,54+.34*t,blend),-4+blend,k*mix(169,(109+radius)/2,blend),f]
 }
 if(h>819&&h<1320)g.lathe([...bodyR.filter(v=>v[0]<h-1).map(([y])=>row(y,-1)),row(h,-2),row(h+14,-4)],16,skin,b,null,1.01)
 const cuts=[h,h+3,h+15,...bodyR.map(r=>r[0]).filter(v=>v>h+17)]
 if(p)for(let j=h+78;j<1325;j+=78)cuts.push(j-38,j-8,j,j+8)
 if(s.pattern==='가로줄')for(let j=832;j<1340;j+=s.step)if(j>h+5)cuts.push(j,j-.5)
 const sleeveY=[...new Set(cuts)].sort((a,b)=>a-b)
 const width=y=>6*sm(839,790,y)+(1-sm(1333,1377,y))*(max(5,t)+(short?6:0)+(cuff||/puff/.test(s.style)?sm(h+124,h+41,y)*sm(h+15,h+44,y)*9:0)-(p?5*pow((cos((y-h)*tau/78)+1)/2,3):0))
 const rr=sleeveY.filter(y=>y<1305).map(y=>row(y,width(y)*(.95-.30*sm(1050,1280,y)),p?1-.11*pow((cos((y-h)*tau/78)+1)/2,4):1))
 for(let l=10;l>=0;l--)rr.push(cap(l/10))
 if(h<1320){
  rr.unshift(row(h+3,max(4,width(h)-2),.72))
  g.lathe(rr,16,c,b,(v,q,i,j,col,u,z)=>{
    const y=v[1],m=1.7*sin(q*5+y*.019)*sm(1310,1140,y)
    v[0]+=m*u;v[2]+=m*z
    if(y<1140)v[1]+=2.5*sin(q*3+y*.025)*sm(1160,1015,y)*sm(h,h+46,y)
    return {c:pattern(s,dim(col,1+m*.02),y,q)}
  },/hide/.test(s.style)?.43:.85)
  const hh=cuff?28:13
  g.lathe([row(h,width(h)+1,.9),row(h+2,width(h)+3),row(h+hh,width(h+hh)+3),row(h+hh+2,width(h+hh)+1,.88)],16,/trim/.test(s.style)?pearl:dim(c,.94),b)
  if(cuff)g.btn(x+k*row(h+14,width(h+14))[1]*.69,h+14,row(h+14,width(h+14))[2]*.75,gold,b,4)
 }else{
  const A=bodyR.filter(a=>a[0]<1305).map(([y])=>row(y,-1)).concat(rr)
  g.lathe(A,16,skin,b,null,1.01)
 }
}
// 치마의 윗부분은 골반을 따르고 아랫부분은 양쪽 다리 사이를 잇는다. D는 앉았을 때 골반 기준 좌표로의 변화량.
function drape(over){
 return (x,y,z)=>{
   const d=max(0,925-y),v=clamp(z/(over?143:124),-1,1),a=sm(0,128,d),turn=sm(330,455,d)
   const lift=mix(y-925,(-24*min(1,d/380)+v*(over?135:113)),a)
   const Y=mix(lift,-108-max(0,d-444)*.91+v*18,turn)
   const Z=mix(z,(d+.97*max(0,v)*112+min(0,v)*60),a)
   const fz=mix(Z,409+v*(over?159:138)-max(0,d-440)*.065,turn)
   return [3,6,sm(-92,92,x),7,-x*.062*a,Y+925-y,fz-z]
 }
}
function skirt(g,s,c,over=false){
 const {lathe,cord,panel}=g,h=s.hem,top=s.waist||1010,a=s.style,pleat=/pleat/.test(a),f=s.fl||202,n=pleat?60:40,p=/down/.test(a),b=drape(over)
 const ys=[h,h+4,h+13,...[230,311,381,422,459,498,530,571,622,698,762,802,837,870,909,949,985].filter(y=>y>h+16&&y<top-3),top]
 if(p)for(let i=h+76;i<top-6;i+=76)ys.push(i-34,i-8,i,i+8)
 const dims=y=>{
   const u=clamp((879-y)/(879-h)),t=sm(885,1010,y),e=over?170+.79*s.thick+(s.fit||0):174
   const pad=p?-7*pow(.5+.5*cos((y-h)*tau/76),5):0
   return [y,mix(e,f,u*(.55+.45*u))-27*t+pad,mix(over?109+.76*s.thick+(s.fit||0):113,f*.714,u*(.65+.35*u))-19*t+pad,1,0,1]
 }
 const A=[...new Set(ys)].sort((a,b)=>a-b).map(dims)
 function fold(y,q){return (pleat?8*cos(q*15)+3*sin(q*30):6.5*sin(q*9+y*.003)+3.5*sin(q*6)+2*sin(q*17-y*.007))*(.2+.8*sm(962,h,y))}
 lathe(A,n,c,b,(v,q,i,j,col,u,z)=>{
   const y=v[1],r=fold(y,q)
   v[0]+=u*r;v[2]+=z*r
   if(i<3)v[1]+=3.8*sin(q*6)+2.8*sin(9*q+.7)
   return {c:dim(col,(i===0?.72:i===1?.91:1)*(1+r*.015)*(p?1-.13*pow(.5+.5*cos((y-h)*tau/76),5):1))}
 })
 if(!over)lathe([top-32,top-28,top-4,top].map(y=>{const r=dims(y);r[1]+=4;r[2]+=4;return r}),32,dim(c,.88),b)
 if(over||/button|wrap|denim/.test(a)){
  function front(y,x){const [,w,d]=dims(y),q=Math.asin(x/w);return [x,y,(d+fold(y,q))*cos(q)+6]}
  const off=/wrap|double|trench/.test(a)?35:0
  panel(A.map(([y])=>[front(y,off-4),front(y,off+4)]),dim(c,p?.58:.82),b)
  if(!p&&!/open/.test(a))for(let y=831;y>h+65;y-=91)for(let x of off>0&&over?[-47,47]:[off])g.btn(...front(y,x).map((v,i)=>i===2?v+4:v),/denim/.test(a)?gold:dim(c,.47),b,over?6:4.5)
 }
 if(/trim/.test(a))cord(Array.from({length:n+1},(_,i)=>{const y=h+16,q=i*tau/n,r=fold(y,q)+4,[,w,d]=dims(y);return [(w+r)*sin(q),y,(d+r)*cos(q)]}),3,pearl,b)
}
function lower(g,s,c,ctx,cover=0,shoeH=0){
 const a=s.style,h=s.hem,sk=s.kind==='치마',w=s.fl,shorts=/short/.test(a),denim=/denim/.test(a),ankle=max(72,shoeH-15)
 const socks=ctx.계절==='겨울'||ctx.계절==='가을'&&sk,co=socks?0x393138:skin
 if(sk)skirt(g,s,c)
 for(const k of both){
  const b=leg(k),x=k*86
  const calf=[[63,29,39],[120,33,38],[176,35,41],[243,41,47],[315,49,53],[371,51,54],[428,47,51],[487,48,53],[545,52,59],[603,57,68],[716,68,78],[792,72,83]]
  const limit=sk?h+15:shorts?h+20:h+12
  if(limit>ankle&&(!cover||cover>ankle)) {
   const stop=min(cover?cover+32:1000,limit)
   const A=[ankle,...calf.map(r=>r[0]).filter(y=>y>ankle+3&&y<stop-3),stop].map(y=>{let [_,u,d]=at(calf,y);return [y,u-7*sm(154,88,y),d-9*sm(154,88,y),y<450?-3:0,x]})
   g.lathe(A,16,co,b,null,socks?.91:1.01)
  }
  if(sk)continue
  const ys=[h,h+5,h+19,...[160,210,315,402,452,484,508,554,638,717,777,814,844,891,935,979,1007].filter(y=>y>h+20)]
  const rows=ys.map(y=>{
   const v=sm(811,981,y),u=clamp((831-y)/(831-h)),e=/bootcut/.test(a)?15*sm(351,h,y):0
   let r=mix(81,w,u**.62)+e
   if(/taper|jog/.test(a))r-=sm(265,h,y)*7
   return [y,r+v*5,r*1.1+9+v*9,(y<481?-4:1),x-k*(v*21+sm(633,813,y)*4),1]
  })
  g.lathe(rows,20,c,b,(v,q,i,j,col,u,z)=>{
    const y=v[1],f=(2*sin(q*5+y*.014)+1.6*sin(q*8-y*.004))*sm(880,660,y)
    v[0]+=f*u;v[2]+=f*z
    if(y>=778){
      const join=sm(764,859,y),edge=mix(171,151,sm(906,1007,y)),depth=mix(109,97,sm(911,1007,y))
      const half=clamp(v[0]*k/edge),z0=Math.sign(z||1)*depth*sqrt(max(0,1-half*half))
      v[2]=mix(v[2],z0,join*sm(.02,.48,abs(z)))
      if(k*v[0]<0)v[0]*=.23
    }
    return {c:dim(col,(1+.03*f)*(i===0?.8:i===1?.94:1)*(denim?1+.09*sm(680,730,y)*z:.99))}
  })
  const rim=rows.slice(0,3).map((r,i)=>[r[0]+1,r[1]+3,r[2]+3,r[3],r[4],i===0?.8:1])
  g.lathe(rim,20,/turn/.test(a)?lite(c):dim(c,.93),b)
  for(const side of (denim?[-1,1]:[1]))g.cord(rows.slice(1,-1).map(([y,u,d,z,x])=>denim?[x+k*(u+2),y,z+side*5]:[x,y,z+d+2]),denim?1.4:1,denim?tint(c,gold,.52):dim(c,.82),b,4)
  if(/cargo/.test(a)){
    const r=at(rows,655)
    g.box([k*(81+r[1]),655,-2],15,116,104,dim(c,.94),b)
    g.box([k*(87+r[1]),701,-2],15,33,111,dim(c,.84),b)
  }
 }
 if(!sk){
  g.cord([[0,847,97],[0,879,112],[0,903,114],[0,937,111],[0,983,109]],1.2,dim(c,.85))
  g.lathe([[818,154,41],[841,163,75],[856,167,96],[879,170,110],[903,172,111],[963,161,105],[988,153,100],[992,157,105],[1012,153,101]],32,c,body)
  g.lathe([[983,162,109],[1008,156,104]],32,dim(c,.86),body)
  g.btn(0,996,109,gold)
  for(let k of both)g.cord([[k*145,918,69],[k*122,944,84],[k*90,975,95]],2.7,seam(c))
 }
}
// 신발 한 쌍. 뒤축과 발볼을 따로 잡고 바닥 접점은 y=0으로 고정한다.
function shoes(g,s,c,ctx){
 const a=s.style,sport=/run|court|slip/.test(a),sandal=/sandal/.test(a),boot=s.kind==='부츠',th=s.fit||17,top=s.hem||106
 const sole=sport?0xece6dc:/wood/.test(a)?0xa5734b:dim(c,.52),upper=sandal?skin:c
 for(let k of both){
  const x=86*k,b=bind(k<0?5:8),B=leg(k),r=sport?.84:sandal?1.01:.55
  function foot(rows,col,f=b,m=.75){
    g.lathe(rows.map(([y,w,z0,z1,l=1])=>[y,w,(z1-z0)/2,(z1+z0)/2,x,l]),20,col,f,(p,q,i,j,col,u,v)=>{
     p[0]+=u*(5*v+(/square/.test(a)?6*sm(.45,.85,v):0)-(/point/.test(a)?9*sm(.25,.94,v):0))+k*2*v
     if(v<0)p[0]-=v*2*k
    },m)
  }
  const toe=/point/.test(a)?207:sport?201:190
  foot([[0,2,40,43],[0,51,-71,toe-7],[4,55,-78,toe],[th-3,56,-77,toe],[th,54,-75,toe-2]],sole)
  foot([[th-4,56,-79,toe],[th-1,56,-79,toe]],sport?dim(sole,.82):dim(c,.86))
  const closed=sport||boot,round=sandal?0:9
  const soleTop=[[th+.4,52,-74,toe-3],[th+15,53,-71,toe-4],[th+26,49,-69,toe-11],[th+36+round,44,-65,toe-38],[th+48+round,41,-62,closed?117:91],[th+63,40,-57,77],[th+74,39,-52,59],[th+78,38,-48,50]]
  if(!sandal){
    const cut=/flat|mary|bow|point/.test(a)&&ctx.계절!=='겨울'
    // 발등과 갑피는 경계를 공유하며 같은 위치에 두 벌을 쌓지 않는다.
    foot(soleTop.slice(0,cut?5:8),c,b,r)
    if(cut)foot(soleTop.slice(4),skin,b,1.01)
  }else{
    // 각 끈의 옆선은 발등 패널과 같은 모서리에 붙는다. 앞코와 뒤꿈치는 열린다.
    const rows=soleTop.map(([y,w,z0,z1])=>Array.from({length:20},(_,j)=>{
     const u=sin(j*tau/20),v=cos(j*tau/20)
     return [x+u*(w+5*v)+k*2*max(v,0),y,(z0+z1)/2+v*(z1-z0)/2]
    }))
    for(let i=0;i<7;i++)for(let j=0;j<20;j++){
     let l=(j+1)%20
     const band=i===3&&/strap/.test(a)&&j>=4&&j<16||i>=1&&i<=3&&(j===2||j===17)||i===2&&(j<3||j>=17)||i===4&&(j<5||j>=15)
     const r=band?(i===4&&/duo/.test(a)?lite(c):c):skin
     g.panel([[rows[i][j],rows[i][l]],[rows[i+1][j],rows[i+1][l]]],r,b,band?.62:1.01)
    }
    if(/strap/.test(a)){
     foot(soleTop.slice(6).map(([y,w,z0,z1],i)=>[y+3*i,w+5,z0-9,z1+9]),c,b,.63)
     g.box([x+k*46,th+76,5],6,11,15,gold,b)
    }
  }
  if(sandal)continue
  if(boot){
    const wide=/wide|fur/.test(a)?11:0
    const A=[76,104,131,...[166,196,246,295,367].filter(y=>y<top-15),top-12,top-4,top].map(y=>{
      let t=sm(112,350,y),w=43+14*t+wide+4*cos((y-80)*.047)*sm(300,140,y)
      return [y,w,w+11,-4,x]
    })
    g.lathe(A,18,c,B,null,.54)
    g.lathe(A.slice(-3).map(([y,w,d,z,x])=>[y,w+3,d+3,z,x]),18,/fur/.test(a)?pearl:dim(c,.8),B)
    g.cord(A.map(([y,w,d,z])=>[x+k*w,y,z]),1.8,lite(c),B,5)
    if(/buckle/.test(a)){g.lathe([[133,49,64,-4,x],[150,49,63,-4,x]],16,dim(c,.82),B);g.box([x+k*46,142,1],7,21,26,gold,B)}
  }else if(sport){
   if(!/slip/.test(a))for(let i=0;i<4;i++)g.cord([[-25,0],[0,9],[25,0]].map(([u,v])=>[x+u,th+46+i*5+v,127-i*14]),2.8,pearl,b,5)
   g.oval([x,th+60,-58],34,18,9,dim(c,.83),b,10,4)
   for(let m of both)g.cord([[x+m*50,th+24,93],[x+m*48,th+32,18],[x+m*39,th+53,-36]],4.5,/run/.test(a)?s.accent:lite(c),b)
  }else{
   if(/mary|loafer/.test(a)){
    g.cord([[x-46,th+29,108],[x-27,th+42,112],[x,th+49,112],[x+29,th+42,112],[x+46,th+29,108]],/loafer/.test(a)?9:5,dim(c,.86),b)
    g.box([x+(/mary/.test(a)?k*32:0),th+(/mary/.test(a)?46:61),96],22,6,12,gold,b)
   }else if(/bow/.test(a))for(let m of both)g.oval([x+m*12,th+43,140],14,6,8,lite(c),b,8,4)
  }
 }
}

function bag(g,s,c,ctx){
 const a=s.style,pack=s.kind==='배낭',tote=s.kind==='토트',front=!pack&&!tote&&!/back/.test(a),face=front?1:-1
 const X=pack?0:tote?53:34,Y=pack?1140:tote?1100:1124,Z=face*(pack?203:tote?179:191),b=front?(x,y,z)=>{let u=sm(1285,1130,y)*sm(107,153,z);return [1,1,0,1,-16*u,93*u,4*u]}:bind(1)
 const w=s.fl,h=s.hem,d=pack?69:tote?47:38,soft=/soft|round|saddle|half|bucket/.test(a)
 const pt=(x,y,z)=>[X+x,Y+y,Z+z*face],hardware=/silver/.test(a)?0xd3d0bf:gold
 const r=/weave|canvas|sport/.test(a)?.92:.54
 const wall=[[-1,.15,.1],[-.99,.75,.7],[-.9,.94,.94],[-.65,1,1],[.05,1,1],[.70,1,.97],[.9,.95,.88],[1,.84,.69],[1,.25,.1],[1,.01,.01]]
 g.lathe(wall.map(([y,f,l])=>[Y+y*h,w*f*(/shop|bucket/.test(a)?1+.13*y:1),d*l,Z,X]),20,c,b,(p,q,i,j,co,u,v)=>{
   const y=wall[i][0];if(!soft){p[0]=X+(p[0]-X)*(abs(u)>.01?pow(abs(u),-.63):1);p[2]=Z+(p[2]-Z)*(abs(v)>.01?pow(abs(v),-.63):1)}
   if(/half/.test(a))p[1]+=26*u*u
   if(/weave/.test(a))return {c:dim(c,1+.09*cos(10*q)*cos(PI*i))}
 },r)
 // 쇄골 옆을 감아 겨드랑이 아래로 돌아가는 한 줄. 앞뒤의 봉제점을 가방에 묶는다.
 const ridge=[[121,1300,-104],[126,1368,-75],[126,1393,-45],[125,1403,-19],[125,1404,4],[125,1399,36],[125,1380,70],[123,1343,98],[117,1286,118]]
 const passage=[[114,1162,117],[125,1127,89],[136,1100,57],[137,1095,32],[137,1095,1],[137,1095,-28],[135,1100,-55],[122,1110,-85],[100,1110,-108]]
 const route=(A,k=1)=>A.map(([x,y,z])=>[x*k,y,z])
 const belt=(points,width,co)=>g.cord(points,points.map(([x,y,z])=>width*(1-.48*sm(1180,1115,y)*sm(80,42,abs(z))-.43*sm(1335,1396,y))),co,b,8,.67)
 if(pack){
   g.box(pt(0,-48,d),1.58*w,96,47,dim(c,.91),b,.8,8)
   g.cord([pt(-w*.72,-16,d+22),pt(0,-16,d+22),pt(w*.72,-16,d+22)],3.5,hardware,b)
   g.cord([pt(-28,h-4,0),pt(-22,h+30,0),pt(22,h+30,0),pt(28,h-4,0)],7,c,b)
   for(let k of both)belt([pt(k*w*.66,h*.72,-12),[103*k,1262,-136],...route(ridge,k),[k*111,1226,130],...route(passage,k),pt(k*w*.68,-h*.41,-12)],5.1,dim(c,.87))
 }else{
   const narrow=/chain/.test(a),edge=narrow?hardware:dim(c,.87)
   const strap=tote?[pt(-w*.53,h-23,d*.89),[56,1285,-141],...ridge,[111,1226,130],...passage,pt(w*.52,h-22,d*.85)]:
     front?[pt(-w+12,h-16,5),[-108,1222,168],...route(ridge,-1).reverse(),[-61,1245,-151],[7,1187,-153],[74,1125,-141],...passage.slice().reverse(),pt(w*.83,13,-3)]:
     [pt(-w+12,h-16,5),[-93,1250,-149],...route(ridge,-1),[-70,1252,173],[0,1217,180],[75,1173,174],...passage,pt(w*.83,13,-3)]
   belt(strap,narrow?3.5:4.6,edge)
   for(let k of both)g.oval(pt(k*(tote?w*.52:w*.83),h-18,d*.9),7,9,4,hardware,b,8,4,.34)
   if(/flap|saddle|chain|silver/.test(a)){
    const A=[-.34,-.22,.68,.87].map(y=>[-.86,-.56,0,.56,.86].map(x=>pt(x*w,y*h+x*x*(soft?32:8),d+8-10*x*x)))
    g.panel(A,lite(c),b,.63,face<0)
    g.box(pt(0,-h*.25,d+10),33,18,7,hardware,b,.38)
   }else if(!tote)g.cord([pt(-.78*w,h,0),pt(0,h+2,0),pt(.78*w,h,0)],2.6,hardware,b)
   if(/quilt|weave/.test(a))for(const k of both)for(let j=-2;j<=2;j++){
    const path=[];for(let i=-9;i<=9;i++){const xx=i/10,y=xx*k+j*.56;if(abs(y)<.82)path.push(pt(xx*w,y*h,d+1.8-6*xx*xx))}
    if(path.length>1)g.cord(path,1.25,dim(c,.78),b,4)
   }
   if(tote)for(let k of both)g.cord([pt(k*w*.52,-.84*h,d),pt(k*w*.52,0,d+2),pt(k*w*.52,h-20,d)],5.4,dim(c,.8),b)
 }
}
function accessory(g,s,c,ctx){
 const a=s.style
 if(/scarf|muffler/.test(a)){
  const wide=/wide/.test(a),b=bind(1),Y=wide?1332:1353
  g.lathe([[Y,94,107],[Y+8,106,114],[Y+24,112,121],[Y+38,108,118],[Y+49,108,120],[1429,99,104],[1437,78,82],[1435,61,61]],32,c,neck,(v,q,i)=>{v[1]+=7*sin(q+.9*i);return {c:dim(c,i===3?.87:1)}})
  for(const k of both){
   const x=k*32,len=wide?266:179,h=Y-len+k*24
   const A=Array.from({length:12},(_,j)=>{const t=j/11;return [-1,-.6,0,.6,1].map(u=>[x*(1.6-.66*t)+u*(wide?38:29)+5*cos(t*5),mix(h,Y+51,t),147-30*pow(abs(t-.54)*2,2)+5*sin(u*5)+k*5])})
   g.panel(A,(_,i,j)=>dim(c,(j%2?.96:1)*(i===1?.72:1)),b)
   for(let i=0;i<5;i++){const p=A[0][i];g.cord([p,add(p,[k*2,-22-i%2*8,1])],2.5,c,b)}
  }
 }
 if(/glove/.test(a)){
  for(let k of both){
   const x=k*169,b=arm(k)
   g.lathe([[770,34,42,-4,x],[776,37,43,-4,x],[807,39,43,-4,x],[812,38,42,-4,x]],16,/scarf/.test(a)?dim(c,.72):c,b)
  }
 }
 if(/parasol/.test(a)){
  // 실내에서는 접은 양산을 손목 고리로 건다. 아래쪽은 손 방향과 무관하게 수직으로 떨어진다.
  const b=[14,14,0,8],x=261,z=32
  g.cord(Array.from({length:19},(_,i)=>[169+38*sin(tau*i/18),797,40*cos(tau*i/18)-4]),3,dim(c,.65),arm(1))
  g.cord([[206,796,-4],[227,762,6],[261,731,32]],3.5,dim(c,.65),b)
  g.lathe([[613,8,8,z,x],[708,11,11,z,x],[723,13,13,z,x],[732,6,6,z,x]],10,0x74503a,b)
  g.lathe([[373,5,5,z,x],[396,17,17,z,x],[523,23,23,z,x],[587,28,28,z,x],[608,15,15,z,x]],20,c,b,(v,q,i,j,col,u,t)=>{const w=j%2?3:-2;v[0]+=w*u;v[2]+=w*t;return {c:dim(c,j%2?1:.83)}})
  for(let y of [401,563])g.lathe([[y,28-(y===401?7:0),28-(y===401?7:0),z,x],[y+12,28-(y===401?7:0),28-(y===401?7:0),z,x]],16,lite(c),b)
  g.cord([[x,378,z],[x,354,z]],4,ink,b)
 }
 if(/brooch/.test(a)){
  for(let i=0;i<6;i++)g.oval([81+cos(i*PI/3)*10,1287+sin(i*PI/3)*10,116],7,7,4,c,bind(1),8,4,.4)
  g.btn(81,1287,121,gold,bind(1),6)
 }
}
const fibres={"01": "hgb3/z8Nv/+AAOn/Pw3D/4MA2/8/Dcr/egDQ/z8N2P96AMb/Pw3o/4cAwv8/Dfv/dADA/z8NDwCDAMH/Pw0kAKYAx/8/DTcAzQDJ/z8NOwDNAMv/Pw1AALEAzf8/DUQApADQ/z8NRwCQANL/Pw1LAJsA1f8/DU4AnADY/z8NUQCMANv/Pw1UAIgA3v8/DVYAiADi/z8NWACTAOX/Pw1aAJYA6P8/DVwAmwDs/z8NXQCYAPD/Pw1eAJ0A8/8/DV4ApgD3/z8NXgCwAPr/Pw1eAKEA/v8/DV4AoQACAD8NXQCdAAUAPw1cAJYACAA/DVoAjAAMAD8NWACHAA8APw1WAH4AEgA/DVQAbwAVAD8NUQCYABgAPw1OAIcAGwA/DUsAmQAeAD8NRwCZACAAPw1DAIAAIgA/DT8ASwAlAD8NOwBkACYAPw03AJsALAA/DSQAcQAtAD8NDwB6AC0APw37/4EAJgA/Dej/igAeAD8N1/+DABIAPw3L/4MABQA/DcP/hwD3/z8Nv/+AAAIANA2a/4sA6/80DaD/iwDW/zQNq/+AAMb/NA2//3oAtv80DdT/hwCw/zQN8f96AKv/NA0OAHwArv80DSwAqQC3/zQNSACXALr/NA1OAJIAvv80DVQAkQDB/zQNWgCQAMX/NA1gAJgAyf80DWUAjQDN/zQNaQCYANL/NA1uAJ0A1/80DXIAlADc/zQNdQCDAOH/NA14AIEA5v80DXsAhwDr/zQNfQCTAPH/NA1/AIoA9v80DYAAjAD8/zQNgQCHAAIANA2BAIEABwA0DYEAegANADQNgAB4ABIANA1/AHgAGAA0DX0AigAdADQNegBrACIANA13AKEAJwA0DXQAkwAsADQNcQCQADEANA1uAIwANgA0DWkAkAA6ADQNZQCLAD4ANA1gAJYAQgA0DVoAkwBFADQNVACiAEkANA1OAKwATAA0DUgAnwBUADQNLACHAFYANA0OAHoAVQA0DfD/igBMADQN1f99AD0ANA2+/3QALAA0Daz/gAAYADQNoP+LAAIANA2a/4wAAQAkDXj/lgDm/yQNgP+cAMz/JA2P/4MAt/8kDaf/egCk/yQNxP+DAJr/JA3o/5YAlP8kDQ8AkACb/yQNNAC9AKT/JA1ZAJMAqP8kDWEAlgCs/yQNaQCTALH/JA1wAJMAtv8kDXcAlgC7/yQNfgCRAMD/JA2EAJUAxv8kDYoAmADM/yQNjgCWANL/JA2TAJUA2P8kDZcAlADf/yQNmwBnAOb/JA2eAHkA7P8kDaAAgQDz/yQNoQCDAPr/JA2iAI0AAQAkDaIAkwAIACQNogBiAA8AJA2hAFgAFgAkDaAAfQAdACQNnABrACQAJA2YAHoAKgAkDZUArQAwACQNkwCBADcAJA2PAHAAPAAkDYoAawBCACQNhAB0AEgAJA1+AJIATQAkDXcAjgBSACQNcAB9AFYAJA1pAIoAWgAkDWEAiABeACQNWQCUAGkAJA01AJUAbQAkDQ8AiwBmACQN6f+HAGAAJA3E/4MATAAkDaf/fQA4ACQNjP+XABwAJA2D/5kAAQAkDXj/lwAAABENZP+XAOD/EQ1s/5sAwv8RDX7/lgCo/xENmP+LAJL/EQ26/4sAiP8RDeT/kACD/xENEACPAIj/EQ07AMIAlP8RDWUAkACY/xENbgCWAJ3/EQ13AJEAov8RDYAAkQCo/xENiACPAK7/EQ2PAJYAtP8RDZYAlgC7/xENnQCKAML/EQ2iAJEAyf8RDagAlgDQ/xENrACRANj/EQ2wAJgA4P8RDbMAlwDo/xENtgCWAPD/EQ24AJcA+P8RDbkAjQAAABENuQBzAAkAEQ25AGwAEQARDbgAZAAZABENtgBqACEAEQ2xAIUAKQARDa4AhwAwABENrABrADgAEQ2oAH0APwARDaIAkABGABENnQCPAE0AEQ2WAJUAUwARDY8AlQBZABENiACYAF8AEQ1/AJUAZAARDXcAhwBpABENbgCbAG0AEQ1lAJYAeAARDTsAlQB/ABENEACQAHoAEQ3k/5YAbgARDbv/iwBYABENmf+YAEAAEQ18/5AAIAARDXH/igAAABENZP+RAAAA+gxU/5sA2//6DFz/kQC5//oMcP+WAJr/+gyM/5YAhP/6DLT/kAB1//oM4f+WAHP/+gwSAJQAd//6DEIAxwCE//oMcADAAIn/+gx6AKwAj//6DIQAtQCV//oMjgCWAJv/+gyXAKEAov/6DKAAlQCp//oMpwCwALH/+gyuAJMAuf/6DLUAlgDB//oMuwCRAMn/+gzAAJMA0v/6DMQAnADb//oMyACYAOT/+gzKAKMA7v/6DMwAtgD3//oMzgB2AAAA+gzOAEkACgD6DM4ARQATAPoMzQB9ABwA+gzKALoAJQD6DMMAzQAuAPoMwwCTADcA+gzAAIsAPwD6DLsAkABIAPoMtQCSAFAA+gyuAJUAVwD6DKcApgBeAPoMoAB5AGUA+gyXAJMAbAD6DI4AjAByAPoMhQCHAHcA+gx7AIwAfAD6DHAAiwCJAPoMQgCZAJAA+gwSAJcAiwD6DOH/kAB7APoMtP+HAGQA+gyO/5cASAD6DG//lgAlAPoMYf+PAAAA+gxU/48AAADgDEv/kADX/+AMVP+TALH/4Axp/5EAjv/gDIb/lgB4/+AMsv+SAGX/4Azh/5EAZP/gDBUAkQBn/+AMSAC1AHf/4Ax4ALkAfP/gDIIAzQCC/+AMjQDNAIn/4AyWAM0AkP/gDKEAywCY/+AMqADNAKD/4AyzALUAqP/gDLoAtgCx/+AMwgCWALr/4AzHALAAw//gDMwAuwDN/+AMzwDNANf/4AzWAG0A4f/gDNkAnwDr/+AM2wCHAPX/4AzcAJYAAADgDNsAzQAKAOAM1gDNACgA4AzSAM0AMgDgDNIAhQA8AOAMzgCTAEUA4AzIALkATgDgDMIAqwBXAOAMuwCgAGAA4AyzAJgAaADgDKsAkABvAOAMogCNAHYA4AyZAHMAfQDgDI4ApgCDAOAMhACdAIgA4Ax5AJIAlwDgDEgAnwCcAOAMFQCDAJoA4Azh/5cAhgDgDLL/kgBvAOAMiP+PAE4A4Axo/5YAKADgDFj/hgAAAOAMS/+QAP//wwxG/5AA0//DDE//kACq/8MMZf+WAIX/wwyD/5EAbf/DDLH/lQBZ/8MM4f+XAFb/wwwXAJYAWf/DDE0AlwBr/8MMfwCYAHH/wwyKAJwAeP/DDJUAtQB//8MMoACXAIb/wwypAJ8Ajv/DDLIAuwCX/8MMuwCqAKD/wwzCAM0Aqv/DDMoAnwC0/8MMzgDNAL7/wwzWAGwAVADDDMoAiQBeAMMMwgDNAGcAwwy7AM0AbwDDDLIAqAB3AMMMqgCTAH8AwwygAIsAhgDDDJUATACNAMMMigCRAJIAwwx/AJQApADDDE0AlgCnAMMMFwCbAKYAwwzh/5sAkQDDDLH/jwB4AMMMhP+bAFQAwwxk/4oAKwDDDFL/fQD//8MMRv+PAAwApQxG/5gA4v+lDE//kAC6/6UMZf+XAJb/pQyE/5AAf/+lDLH/kABr/6UM4v+QAGf/pQwYAJAAa/+lDE4AfwB9/6UMgACbAIL/pQyLAJ0Aif+lDJYAjQCQ/6UMoQCQAJf/pQyqAK8An/+lDLMAsACn/6UMuwDHAGkApQzEAHcAcgClDLwAhAB6AKUMtAC/AIIApQyrAJUAiQClDKEAdgCQAKUMlgCHAJcApQyLAHIAnAClDIAAiwCuAKUMTgCdALAApQwYAJcArwClDOH/nQCbAKUMsf+PAIMApQyE/5sAYAClDGT/kAA3AKUMUP+AAAwApQxG/5AAFQCEDEv/lwDs/4QMVf+KAMb/hAxr/5IAov+EDIn/iwCM/4QMtf+HAHj/hAzl/4oAdP+EDBoAlwB4/4QMUACSAIr/hAyAAJMAj/+EDIwAkwCV/4QMlwCTAJz/hAyiAIwAo/+EDKgAzQCAAIQMtAB7AIgAhAyrAIAAjwCEDKIAkACVAIQMlwBzAJwAhAyMAHwAoQCEDIEAaACyAIQMUACEALQAhAwaAJsAswCEDOX/lgCgAIQMtf+LAIgAhAyJ/5YAZgCEDGn/jwA/AIQMVv+AABUAhAxL/5cAEgB0DFH/kADq/3QMW/+LAMX/dAxw/5AAo/90DI7/igCN/3QMuv+AAHv/dAzp/4oAd/90DB0AkAB6/3QMUgCPAKkAdAxRAGgAqwB0DB0AlgCrAHQM6P+LAJcAdAy5/4oAgAB0DI//iwBgAHQMb/+SADoAdAxc/4AAEgB0DFH/kAALAGMMWP+LAOb/Ywxi/4MAxP9jDHf/kACk/2MMk/+KAI//Ywy+/4AAfv9jDOz/iwB6/2MMHwCXAH7/YwxSAI4AlwBjDFIAhgCaAGMMHwCGAJkAYwzs/4oAhwBjDL7/hwBxAGMMlP+KAFQAYwx1/5YAMABjDGP/fQALAGMMWP+KAAgAUgxf/4cA5f9SDGn/fADE/1IMff+QAKb/UgyZ/4oAk/9SDML/gwCC/1IM7/+LAH//UgwhAJAAg/9SDFEAzQCNAFIMUQDNAJEAUgwhAJAAjwBSDO//kAB+AFIMwv+DAGkAUgyb/5AATQBSDHv/igArAFIMbP98AAgAUgxf/4MACABCDGj/gADm/0IMcf95AMb/QgyF/4oAqP9CDKD/hwCW/0IMyP+DAIb/Qgz0/4sAg/9CDCQAhgCOAEIMJACTAIoAQgz0/4cAewBCDMj/gwBmAEIMof+LAEsAQgyC/4MAKgBCDHT/eQAIAEIMaP+AAAgAOQxs/4AA5v85DHX/egDH/zkMiP+KAKr/OQyj/4MAmP85DMv/gQCH/zkM9v+MAIT/OQwmAM0AjQA5DCYAzQCJADkM9v+DAHoAOQzK/3wAZQA5DKX/hwBKADkMhv+DACoAOQx4/3wACAA5DGz/gAAIADEMb/+BAOb/MQx4/3MAx/8xDIz/igCq/zEMpv+AAJj/MQzO/4AAiAAxDPj/agB6ADEMzf+AAGQAMQyo/4YASgAxDIn/gAAqADEMfP+DAAgAMQxv/4AACAAgDHb/gwDm/yAMf/90AMf/IAyS/4oAqv8gDKz/gACZ/yAM0/98AHkAIAzS/4MAYwAgDK7/kABKACAMj/+DACkAIAyD/4QACAAgDHb/gwAFABAMfv+DAOT/EAyG/3QAxf8QDJn/igCo/xAMsv+DAJb/EAzZ/7UAeAAQDNj/dABhABAMtP+KAEgAEAyW/5AAJwAQDIr/gAAFABAMfv+DAAQACAyC/4MA4v8IDIr/dADE/wgMnf+KAKb/CAy1/4cAXwAIDLj/fQBGAAgMmf+QACUACAyO/4MABAAIDIL/gAADAAAMh/+AAOH/AAyO/3QAwv8ADKH/igCl/wAMuf+HAF0AAAy8/3oARAAADJ7/iwAkAAAMkv+HAAMAAAyH/4EAAADxC5D/fADe//ELmP90AMD/8Qup/4cAo//xC8L/zQBAAPELqP98ACEA8Qua/4MAAADxC5D/fQD//+kLlv95AN7/6Quc/3QAwP/pC67/hwA/AOkLrf96ACAA6Quf/4MA///pC5b/egD//+ILm/96AN//4gui/3QAwf/iC7P/mAA+AOILs/+QACAA4guk/4MA///iC5v/egAAAEgNEACLAGv/1gzd/20Adf/dDMz/ZAB+/+IMvf96AIj/5gyv/2sAlP/rDKL/ZACg//AMlv90AK3/8wyM/20Auv/2DIP/ZQDI//gMfP92ANb/+gx2/2UA5P/8DHL/WgDy//wMcP9lAAAA/Qxv/20ADgD8DHD/cQAcAPwMcv9cACoA+gx2/3QAOAD4DHz/dABGAPYMg/9kAFMA8wyM/04AYADvDJb/ZABrAOwMov9QAHcA5wyw/2IAggDhDL7/ZACMANsMzv9iAJQA1wze/3QAYv+pDNb/TgBg/7AMxP9kAGb/swyz/3YAb/+3DKT/ZQB6/7kMlv9aAIf/wAyJ/3QAlf/CDH3/egCl/8UMc/9rALT/xAxq/3IAxv/IDGP/ZQDY/8oMXv9OAOv/ywxb/2IA/v/KDFn/ZQARAMgMWf90ACQAyQxd/3oANgDJDGP/ZQBIAMgMav9tAFsAwwxz/2QAawDBDH7/YgB6AL4Miv9rAIYAvQyZ/2QAlQC3DKf/dgCeALIMuP9rAKkArAzI/3oAsACqDNn/dABe/3sMz/9QAGj/hAy+/2QAbP+EDKz/awB2/4cMnf9rAIb/iAyS/2sAkP+QDIP/egCc/5IMdf+FAK//lAxs/2sAvv+RDGD/WgDR/5UMVv9tAOX/mAxP/3IA+/+ZDEz/VgATAJcMS/9aACsAlAxJ/3YAQACXDFD/ewBUAJcMWf9tAGkAlwxg/4EAfACQDGz/ZACPAI8Mdf9rAJsAjQyE/04AqQCPDJH/ZAC1AIcMn/9iAL4Agwyv/2sAxwB9DL7/gwDGAH4M0v97AEj/PwzS/3QATP9JDMD/YgBY/0YMsv9rAF3/Rwyg/4oAZf9FDI//igB2/1AMg/99AIP/UQxy/4QAkf9SDF7/igCq/0wMV/+DAMH/UgxL/3QA2f9VDD7/bQD1/1cMQP9iAA8AUwxE/1YAKABPDEL/awA+AFMMTv9cAFUAVQxP/30AZgBVDFz/cQB7AEwMYP+DAIgATQxt/20AmgBMDHX/cgCnAFEMgv92AK0ASAyV/3QAtwBEDKX/fQC/AD8MuP+PAMIAQwzN/4oAQ/8SDN7/egBL/xwMyv+IAFb/GAy7/3oAWP8XDKj/fQBe/xQMlP99AHX/IQyF/2UAgf8gDHD/cgCS/yEMW/+IAKv/GQxU/30Axf8fDEr/egDe/yMMPf+IAPr/JgxA/3QAEgAgDD3/hAAoABsMR/9tAD8AIQxG/4EAUQAjDFH/bQBmACQMU/+BAHYAGQxd/4oAggAbDGv/gQCTABsMdf9yAKEAIgyC/3oArwAYDJT/fQCyABQMq/9tALoAEAzC/3QAxwAXDNb/egBE/+QL/f99AEP/8Avm/4UAS//pC9T/awBM/+cLvv9tAFL/4guo/3IAZ//xC5L/WgB1//ALev9rAIb/8Atj/3oAov/lC1v/ZQC8/+wLS/90ANn/8QtJ/2IA8//0C0P/cgALAO0LSP9tACEA5wtJ/30ANgDuC0//gwBIAPILWP90AF0A9AtZ/4gAbwDmC2X/jwCCAOkLcP90AIwA6guF/2QAnwD0C5L/awCtAOgLq/9tALIA5QvH/1oAugDhC+P/WADAAOsL+/90AFX/qAstAGsAUP+0CxYAbQBW/6sLAABaAFL/qAvo/3IAVv+gC87/bQBj/7ELsf9kAHH/rwuW/3oAi/+vC4X/awCi/6ALc/96AL3/qQtq/2sA1v+vC2D/bQDv/7ILXP9tAAYAqQte/1wAHACiC1z/ZAAyAKsLXf9yAEcAsAtl/30AXACyC3D/YgBvAKILgv9lAIYApwuR/3YAmQCoC6f/bQCfALYLxP9OAKkAqQvh/1oAsQCmC/7/ZACqAKILGgBiAKYAsAsxAG0Acv97C0YAawBt/4gLMABOAGn/fAsaAE4AZv94CwEAZQBv/24L6P9YAHP/gQvL/2sAgf9+C7H/awCV/34Lnf9lAKn/bQuK/3EAwv92C4P/WgDX/30Le/9rAOz/gQtz/20AAAB2C3X/TgAUAG4Ldv9aACkAeAt7/1oAQgB+C3r/awBYAIILiP99AGoAbwud/2sAfgB1C7L/YgCNAHcLy/9rAI8AiAvo/0YAlQB5CwIAUACbAHcLGwBlAJAAcwswAGIAiwCEC0QAawCF/04LTgBrAIL/Wws4AE4AdP9OCyQAUABx/0gLCQBOAHr/PQvv/zYAf/9SC9P/XACT/00LwP9OAKH/TQur/1wAsf85C5n/awDH/0QLlv9iANj/SwuN/04A6f9QC4j/UAD7/0ILfv9kABAAOguB/1YAJgBGC4P/WgA7AEwLkf9cAFQAUQuZ/3IAZgA8C67/YgB2AEQLxP9iAIQARgvc/2UAgQBZC/b/QgCHAEoLDABOAIsASAshAFAAhQBECzQAQgCCAFcLSABlAJL/2gzp/1oAmf/hDNz/UACg/+YM0P9kAKj/6wzE/1gAsP/vDLr/UAC5//QMsf9iAMP/9wyp/1oAzf/6DKL/UADX//wMnP9iAOH//gyY/1YA6/8ADZX/RgD2/wANk/9QAAAAAQ2S/1oACwAADZP/WgAVAAANlf9OAB8A/gyY/1wAKgD8DJz/YgA0APoMov9QAD0A9wyp/z4ARwDzDLH/UABQAPAMu/9CAFgA6wzF/1AAYADlDND/UABoAN8M3f9OAG4A2wzq/2IAi/+tDOP/PgCK/7UM1f9QAI7/twzI/2QAlf+7DLz/VgCd/70MsP9OAKf/xAyn/2IAsf/GDJ3/ZAC9/8kMlf9YAMj/yQyO/1wA1f/MDIj/UADj/84MhP9CAPD/zwyC/1AA/v/ODIH/UAAMAMwMgf9iABoAzQyE/2UAKADNDIj/UAA2AMwMjv9aAEMAxwyV/1AATwDFDJ7/TgBaAMIMqP9aAGMAwgyz/1AAbgC7DL//YgB1ALYMy/9WAH0AsAzY/2QAggCvDOb/YgCI/38M3v9CAI//iAzR/1AAk/+IDMP/WgCa/4sMtv9YAKb/jAyu/1YArf+UDKL/ZQC2/5YMl/9tAMT/mAyQ/1oAz/+VDIb/TgDd/5kMfv9aAOz/nAx4/1wA/P+eDHb/QgAOAJsMdv9OACAAmQx0/2QAMACbDHn/ZQA+AJsMgf9aAE4AmwyG/2sAXACUDI//UABqAJMMl/9aAHMAkQyj/z4AfQCTDK3/UACGAIsMuP9OAI0AhwzE/1YAkwCBDNH/awCTAIIM4P9lAHj/Qwzg/2IAe/9NDNL/TgCE/0oMx/9YAIf/Swy5/3IAjf9KDKv/dACa/1QMov9lAKP/VQyU/20Arv9WDIX/dADA/1AMf/9rANH/Vgx2/2IA4/9ZDGv/WgD4/1wMbf9OAAsAVwxw/0IAHgBTDG//WgAuAFcMeP9OAD8AWQx5/2UATABaDIP/WgBbAFAMhv9rAGQAUQyR/1oAcgBQDJf/XAB8AFUMof9kAIAATAyw/2IAhwBIDL3/ZQCNAEMMzP92AJAARwzc/3QAdP8WDOr/ZAB6/yAM2v9xAIL/HAzO/2QAg/8bDL//awCI/xgMsP9rAJn/JQyj/1YAov8kDJP/XACu/yUMgv9tAMH/HQx9/2oA1P8jDHX/ZADn/ycMav9tAPv/Kgxt/1wADgAkDGr/bQAeAB8Mc/9aAC8AJQxy/2sAPAAnDHr/WgBLACkMfP9rAFcAHQyE/3QAYQAfDI//awBtAB8Ml/9cAHcAJgyh/2QAggAcDK//awCEABgMwv9aAIoAFAzU/1wAkwAbDOT/ZAB1/+gLAgBrAHT/9Avw/20Aev/tC+L/WgB6/+wL0P9aAH//5gu//1wAj//1C67/TgCZ//QLm/9YAKb/9AuI/2QAuv/pC4L/UADO//ALdv9iAOP/9Qt0/04A9v/4C2//XAAIAPELc/9aABkA7At0/2sAKADyC3n/awA1APYLgP9iAEUA+AuA/20AUgDqC4r/dABgAO4Lkv9iAGgA7guk/1AAdgD4C67/VgCAAOwLwv9aAIQA6QvY/04AiQDlC+7/QgCOAO8LAQBiAIL/rAsoAFoAfv+4CxYAWgCC/68LBQBOAH//rAvx/1wAgv+kC93/WgCM/7ULxv9QAJb/swux/2QAqf+zC6P/WAC6/6QLlf9lAM//rQuO/1oA4f+zC4b/WgDz/7YLg/9aAAQArQuE/04AFACmC4P/UAAlAK8LhP9cADQAtAuK/2UARAC3C5P/UABSAKYLof9WAGMAqwut/2QAcQCsC7//WgB2ALoL1f8+AH0ArQvs/0IAgwCqCwMAUAB+AKYLGQBOAHsAtAssAFoAl/9/CzwAVgCT/4wLKwBCAJD/gAsZAD4Ajv98CwYAUACV/3ML8v9CAJj/hgva/1oAov+CC8b/WgCx/4ILtv9QAMD/cQuo/1wA0v96C6L/RgDi/4ELm/9aAPH/hQuW/1oAAAB6C5f/PgAPAHILmP9CAB4AfAub/0IAMQCCC5v/VgBBAIYLpv9lAE8AdAu3/1gAXQB5C8f/UABpAHsL2/9WAGoAjAvx/zYAbgB9CwYAQgByAHsLGgBQAGoAdwsrAE4AZwCICzoAWACl/1ILQgBaAKP/XwsxAD4Amf9SCyEAQgCW/0wLDAA+AJz/QQv3/zIAof9WC+H/TgCv/1IL0v8+ALr/UQvC/04Axv89C7T/WADW/0gLsf9QAOL/Twuq/z4A7/9UC6b/QgD9/0cLnv9QAAwAPgug/0IAHABKC6L/TgArAFALrf9OAD4AVQu0/1wASwBAC8T/UABYAEgL1f9OAGEASgvo/1AAYABdC/3/MgBkAE4LDgA+AGcATAsfAEIAYgBICy4ANgBgAFwLPQBQAF7/sgzE/4gAXv+yDMP/iABe/7IMxP96AEr/VAzD/5AATf9UDLj/jwBE/1QMv/99AEb/DQzU/5YASv8NDMj/lAA//w0Mz/+DAEb/ygsKAIgASf/KC///gwBA/8oLBgB2AH7/cws4AHIAfv9zCzcAdAB+/3MLNwB0AF7/sgzE/4MAfv9zCzcAdABm/7YMrP9rAGb/tgys/2sAZv+2DKz/YgBW/1IMqf90AFr/Ugye/3QAUf9SDKX/ZABN/wcMvf96AFH/Bwyw/3QARv8HDLj/awBH/7wL8f9rAEr/vAvm/2sAQf+8C+3/YgB4/1cLGABaAHj/VwsYAGIAeP9XCxgAXABm/7YMrP9rAHj/VwsYAFwAc/+6DJf/iABz/7oMlv+IAHP/ugyX/3oAaP9PDJn/kABs/08Mjv+PAGL/TwyV/30AV//+C6v/lgBb//4Lnv+UAFH//gum/4MAVf+rC9X/iABY/6sLyv+EAE//qwvR/3YAcf86C/P/cgBx/zoL8v90AHH/Ogvz/3QAc/+6DJf/gwBx/zoL8/90AIf/wgyG/3oAh//CDIX/egCH/8IMhv9rAHX/WgyH/4MAeP9aDHz/gQBv/1oMg/9tAGv/DQyO/4QAb/8NDIL/gwBl/w0Miv90AGX/wQuq/3YAaP/BC5//dABf/8ELpv9rAH7/WAvO/2QAfv9YC87/awB+/1gLzv9rAIf/wgyG/3QAfv9YC87/ZQCd/8UMd/+DAJ3/xQx3/4MAnP/FDHf/dACI/10McP+KAIz/XQxl/4oAgv9dDGv/dgCI/xIMb/+PAI3/Egxi/44Agv8SDGr/fQCA/8cLhP+DAIT/xwt5/4EAe//HC4D/dACS/2QLrf9tAJL/ZAut/3IAkf9kC63/cgCd/8UMd/99AJH/ZAut/3EAsv/GDGr/gwCy/8YMaf+DALL/xgxp/3QAqP9ZDFr/igCs/1kMUP+KAKP/WQxW/3oAqv8IDFn/kACu/wgMTP+PAKP/CAxU/30Anv+5C27/gwCi/7kLY/+BAJn/uQtq/3QAsP9SC5v/bQCw/1ILm/9yAK//Ugub/3IAsv/GDGn/fQCw/1ILm/9xAMr/ygxe/3YAyv/KDF7/dgDK/8oMXv9rAM3/YAxN/4MA0P9gDEL/fQDH/2AMSf9tAMr/DgxL/4MAzv8ODD7/gwDE/w4MRv90ALz/ugtd/3QAwP+6C1L/dAC3/7oLWf9rAMr/TwuO/2QAyv9PC47/awDK/08Ljv9qAMr/ygxe/3QAyv9PC47/ZQDj/8wMWP+IAOT/zAxX/4gA4//MDFj/egDr/2AMRv+QAO//YAw7/48A5v9gDEL/fQDm/w0MQP+WAOr/DQwz/5QA4P8NDDv/gwDi/7oLWv+IAOb/ugtP/4QA3P+6C1b/dgDi/0oLgv9yAOL/SguC/3QA4v9KC4L/dADj/8wMWP+DAOL/SguC/3QA/v/LDFb/awD+/8sMVv9rAP7/ywxW/2IACgBgDEX/dAAOAGAMOv90AAUAYAxA/2QADAAPDEf/egAQAA8MOv90AAUADwxC/2sACQC6C1r/awANALoLT/9rAAQAugtW/2IA/P9OC3r/WgD8/04Lev9iAPz/Tgt6/2IA/v/LDFb/awD8/04Lev9cABgAygxa/4gAGADKDFr/iAAYAMoMWv96ADEAXgxC/5AANQBeDDj/jwAsAF4MPv99ADIAEAxO/5YANgAQDEH/lAArABAMSf+DACoAwwtb/4gALgDDC1D/gwAlAMMLV/90ABkAWgt7/3IAGQBaC3v/dAAZAFoLe/90ABgAygxa/4MAGQBaC3v/dAAyAMoMYP96ADIAygxf/3oAMgDKDGD/bQBWAGAMUv+DAFkAYAxH/4MAUABgDE7/cgBOABMMWf+IAFIAEwxM/4gARwATDFT/dABDAMMLY/96AEcAwwtY/3oAPgDDC1//awA4AFwLhP9qADgAXAuE/2sAOABcC4T/awAyAMoMX/90ADgAXAuE/2sATADIDGj/gwBMAMgMaP+BAEwAyAxo/3QAbwBdDGH/igBzAF0MVv+IAGoAXQxd/3QAZgAPDFn/jgBqAA8MTP+KAF8ADwxU/3oAWgDBC23/gQBeAMELYv99AFUAwQtp/3IAWABQC5b/awBYAFALlv9tAFgAUAuW/20ATADIDGj/fQBYAFALlv9tAGUAwwx1/4QAZQDDDHX/gwBkAMMMdf90AIUAVgxo/44AiABWDF7/jAB/AFYMZP96AHkAAwxl/5QAfQADDFj/jwByAAMMYP+BAHcAsAuE/4MAegCwC3n/gwBxALALgP90AHIAPguz/20AcgA+C7L/dAByAD4Ls/90AGUAwwx1/4EAcgA+C7P/cgB5AMAMiP90AHkAwAyH/3QAeQDADIj/agCZAFcMdv99AJ0AVwxr/3oAlABXDHL/awCRAAkMef+DAJUACQxs/30AigAJDHT/bQCaALwLn/90AJ0AvAuU/3IAlAC8C5v/ZQCFAFQL1f9iAIUAVAvU/2UAhQBUC9T/ZAB5AMAMh/9xAIUAVAvU/2QAiQC+DJz/iACJAL4MnP+IAIgAvgyc/3oArQBcDIz/kACwAFwMgv+PAKcAXAyI/30AowASDJf/lgCnABIMiv+WAJwAEgyS/4MArQDMC8L/iACwAMwLt/+EAKcAzAu+/3oAhgByC/n/dACGAHIL+f90AIYAcgv5/3QAiQC+DJz/gwCGAHIL+f90AJwAtQyx/3EAnAC1DLD/cQCcALUMsP9kALkATwyo/3oAvABPDJ3/dgCzAE8MpP9qALMABAy0/30AtwAEDKf/egCsAAQMr/9rALIAuAvn/3EAtgC4C9z/bQCsALgL4/9kAIcAUwsYAGIAhwBTCxgAZACHAFMLGABiAJwAtQyw/2sAhwBTCxgAYgCsAK4Mx/+IAK0ArgzH/4UArACuDMf/dgDAAEgMwP+PAMQASAy1/44AugBIDLz/egC9APwLzv+WAMEA/AvB/5AAtgD8C8n/gwC1AK4LCwCEALgArgsAAIMArwCuCwcAdACJAEILNABxAIkAQgs0AHQAiQBCCzQAdACsAK4Mx/+DAIkAQgs0AHQAgv/lDFIAdACC/+UMUgB0AIL/5QxSAGsAWf9qDD8AegBa/2oMPAB6AFf/agw+AGsASP/hCy8AgQBJ/+ELKgCDAEb/4QstAHIAQv9yCz8AdABE/3ILPAB0AEH/cgs+AGsAaP9DCxwAawBo/0MLHABrAGj/QwscAGQAgv/lDFIAcQBo/0MLHABqAKr/5wxBAHoAqv/nDEAAYgCq/+cMQABrAKr/5wxAAHQAqv/nDEAAawCq/+cMQABrAIb/qgxSAH0Akv+qDEUAYgCR/6oMOgB0AIL/qgwzAHEAfP+qDDoAbQB//6oMTgBtAHP/Yww4AIMAgv9jDCoAagCA/2MMHwB6AG7/YwwYAHQAZv9jDB8AdABp/2MMNAB2AGj/HAwsAIoAef8cDBoAdAB3/xwMCwCEAGL/HAwCAIEAWP8cDAsAegBc/xwMJwCDAGH/uQtGAH0AeP+5Cy4AdAB1/7kLGwB6AFn/uQsOAHoATf+5CxsAbQBS/7kLQACDAGf/eAtGAHIAe/94CzMAcQB4/3gLIwB0AGD/eAsZAHQAVf94CyMAZABa/3gLQACBAHj/WwsfAGUAgP9bCxUAawB//1sLDQBrAHX/WwsIAGsAcP9bCw0AWgBy/1sLHAB6AIv/RgsKAGIAi/9GCwoAZQCL/0YLCgBrAIv/RgsKAGIAi/9GCwoAWACL/0YLCgB0AKr/5wxAAG0Ai/9GCwoAZACU/+UMZAB9AJT/5QxkAH0AlP/lDGQAbQBf/2UMUwCDAGH/ZQxMAIMAXP9lDFAAdABN/90LRQCIAFD/3Qs5AIoASf/dC0AAegBR/24LVAB9AFT/bgtLAH0ATf9uC1EAbQB8/z8LLgBtAHz/PwsuAHQAfP8/Cy4AawCU/+UMZAB6AHz/PwsuAG0Apv/nDFMAdACm/+cMUgBcAKb/5wxSAGsApv/nDFIAbQCm/+cMUgBrAKb/5wxSAGsAfP+mDGQAegCI/6YMVwBaAIb/pgxMAG0AeP+mDEUAawBy/6YMTABrAHT/pgxgAGsAYv9fDEoAfQBx/18MPABkAG//XwwxAHQAXf9fDCoAcgBW/18MMQBtAFn/XwxGAHQAVf8YDD4AgwBn/xgMLABxAGX/GAwdAIEAT/8YDBQAegBG/xgMHQB0AEr/GAw5AH0AU/+1C1gAdgBq/7ULQABtAGf/tQstAHQAS/+1CyAAdAA//7ULLQBrAET/tQtSAH0AX/90C1gAawBz/3QLRQBrAHD/dAs1AG0AWP90CysAbQBN/3QLNQBiAFL/dAtSAHoAdf9XCzEAZAB9/1cLJwBlAHz/VwsfAGsAcv9XCxoAZQBu/1cLHwBWAG//VwsuAHQAif9BCxwAXACK/0ELHABiAIr/QQscAGUAif9BCxwAYgCJ/0ELHABQAIn/QQscAG0Apv/nDFIAawCJ/0ELHABiAIT/5Qx2AIMAhP/lDHYAgwCE/+UMdgB0AE//YQxlAIoAUf9hDF4AigBM/2EMYgB6AEj/2QtXAI8AS//ZC0sAkABE/9kLUgCBAE//agtmAIMAUv9qC10AhQBL/2oLYwB0AHD/OwtAAHQAcP87C0AAegBw/zsLQABtAIT/5Qx2AIEAcP87C0AAdACW/+cMZQBxAJb/5wxkAFoAlv/nDGQAZACW/+cMZABrAJX/5wxkAGQAlf/nDGQAZABq/6MMdgB0AHb/owxpAFoAdP+jDF4AawBm/6MMVwBqAF//owxeAGUAYv+jDHIAZQBT/1sMXAB6AGL/WwxOAGIAYP9bDEMAcgBO/1sMPABrAEb/WwxDAGsASv9bDFgAbQBM/xQMUAB9AF3/FAw+AGsAW/8UDC8AegBG/xQMJgB0AD3/FAwvAHIAQf8UDEsAegBQ/7ALagByAGf/sAtSAGsAZP+wCz8AcQBI/7ALMgBtADz/sAs/AGQAQf+wC2QAdgBd/3ALagBrAHH/cAtXAGUAbv9wC0cAawBW/3ALPQBrAEv/cAtHAFoAUP9wC2QAdABv/1MLQwBcAHf/Uws5AGQAdv9TCzEAZABs/1MLLABkAGj/UwsxAFAAav9TC0AAbQB9/z0LLgBaAH3/PQsuAFwAff89Cy4AYgB9/z0LLgBaAHz/PQsuAFAAfP89Cy4AawCW/+cMZABlAH3/PQsuAFwAbgDlDFIAdABuAOUMUgB0AG4A5QxSAGsAvABqDD8AegC8AGoMPAB6ALoAagw+AGsAxADhCy8AgQDFAOELKgCDAMIA4QstAHIApwByCz8AdACoAHILPAB0AKYAcgs+AGsAjABDCxwAawCMAEMLHABrAIwAQwscAGQAbgDlDFIAcQCMAEMLHABqAFYA5wxBAHoAVgDnDEAAYgBWAOcMQABrAFYA5wxAAHQAVgDnDEAAawBWAOcMQABrAIIAqgxSAH0AjgCqDEUAYgCNAKoMOgB0AH4AqgwzAHEAeACqDDoAbQB6AKoMTgBtAJkAYww4AIMAqABjDCoAagCmAGMMHwB6AJQAYwwYAHQAjABjDB8AdACPAGMMNAB2AKAAHAwsAIoAsgAcDBoAdACwABwMCwCEAJoAHAwCAIEAkQAcDAsAegCVABwMJwCDAJwAuQtGAH0AswC5Cy4AdACwALkLGwB6AJQAuQsOAHoAiAC5CxsAbQCNALkLQACDAI8AeAtGAHIAowB4CzMAcQChAHgLIwB0AIgAeAsZAHQAfgB4CyMAZACCAHgLQACBAH0AWwsfAGUAhQBbCxUAawCEAFsLDQBrAHoAWwsIAGsAdgBbCw0AWgB4AFsLHAB6AG8ARgsKAGIAbwBGCwoAZQBvAEYLCgBrAG8ARgsKAGIAbwBGCwoAWABvAEYLCgB0AFYA5wxAAG0AbwBGCwoAZABoAOUMZAB9AGgA5QxkAH0AaADlDGQAbQCqAGUMUwCDAKwAZQxMAIMApwBlDFAAdACxAN0LRQCIALQA3Qs5AIoArQDdC0AAegCeAG4LVAB9AKAAbgtLAH0AmgBuC1EAbQCIAD8LLgBtAIgAPwsuAHQAiAA/Cy4AawBoAOUMZAB6AIgAPwsuAG0AZgDnDFMAdABmAOcMUgBcAGYA5wxSAGsAZgDnDFIAbQBmAOcMUgBrAGYA5wxTAGsAjACmDGQAegCYAKYMVwBaAJYApgxMAG0AiACmDEUAawCBAKYMTABrAIQApgxgAGsAnQBfDEoAfQCrAF8MPABkAKoAXwwxAHQAmABfDCoAcgCQAF8MMQBtAJMAXwxGAHQAogAYDD4AgwCzABgMLABxALEAGAwdAIEAnAAYDBQAegCTABgMHQB0AJcAGAw5AH0AogC1C1gAdgC5ALULQABtALYAtQstAHQAmgC1CyAAdACOALULLQBrAJMAtQtSAH0AmwB0C1gAawCvAHQLRQBrAK0AdAs1AG0AlAB0CysAbQCKAHQLNQBiAI4AdAtSAHoAjgBXCzEAZACWAFcLJwBlAJYAVwsfAGsAiwBXCxoAZQCHAFcLHwBWAIkAVwsuAHQAgQBBCxwAXACCAEELHABiAIIAQQscAGUAgQBBCxwAYgCBAEELHABQAIEAQQscAG0AZgDnDFIAawCBAEELHABiAGwA5Qx2AIMAbADlDHYAgwBsAOUMdgB0AK4AYQxlAIoAsABhDF4AigCrAGEMYgB6AMEA2QtXAI8AwwDZC0sAkAC8ANkLUgCBALAAagtmAIMAsgBqC10AhQCsAGoLYwB0AJAAOwtAAHQAkAA7C0AAegCQADsLQABtAGwA5Qx2AIEAkAA7C0AAdABqAOcMZQBxAGoA5wxkAFoAagDnDGQAZABqAOcMZABrAGkA5wxkAGQAaQDnDGUAZACNAKMMdgB0AJkAowxpAFoAmACjDF4AawCJAKMMVwBqAIMAowxeAGUAhgCjDHIAZQChAFsMXAB6ALAAWwxOAGIArgBbDEMAcgCcAFsMPABrAJQAWwxDAGsAmABbDFgAbQCsABQMUAB9AL4AFAw+AGsAvAAUDC8AegCmABQMJgB0AJ0AFAwvAHIAoQAUDEsAegCzALALagByAMoAsAtSAGsAxwCwCz8AcQCrALALMgBtAJ8AsAs/AGQApACwC2QAdgCuAHALagBrAMEAcAtXAGUAvwBwC0cAawCmAHALPQBrAJwAcAtHAFoAoABwC2QAdACcAFMLQwBcAKUAUws5AGQApABTCzEAZACaAFMLLABkAJUAUwsxAFAAlwBTC0AAbQCJAD0LLgBaAIkAPQsuAFwAiQA9Cy4AYgCJAD0LLgBaAIgAPQsuAFAAiAA9Cy4AawBqAOcMZABlAIkAPQsuAFwAMQABAAAAMQAyAAEAMgACAAEAMgAzAAIAMwADAAIAMwA0AAMANAAEAAMANAA1AAQANQAFAAQANQA2AAUANgAGAAUANgA3AAYANwAHAAYANwA4AAcAOAAIAAcAOAA5AAgAOQAJAAgAOQA6AAkAOgAKAAkAOgA7AAoAOwALAAoAOwA8AAsAPAAMAAsAPAA9AAwAPQANAAwAPQA+AA0APgAOAA0APgA/AA4APwAPAA4APwBAAA8AQAAQAA8AQABBABAAQQARABAAQQBCABEAQgASABEAQgBDABIAQwATABIAQwBEABMARAAUABMARABFABQARQAVABQARQBGABUARgAWABUARgBHABYARwAXABYARwBIABcASAAYABcASABJABgASQAZABgASQBKABkASgAaABkASgBLABoASwAbABoASwBMABsATAAcABsATABNABwATQAdABwATQBOAB0ATgAeAB0ATgBPAB4ATwAfAB4ATwBQAB8AUAAgAB8AUABRACAAUQAhACAAUQBSACEAUgAiACEAUgBTACIAUwAjACIAUwBUACMAVAAkACMAVABVACQAVQAlACQAVQBWACUAVgAmACUAVgBXACYAVwAnACYAVwBYACcAWAAoACcAWABZACgAWQApACgAWQBaACkAWgAqACkAWgBbACoAWwArACoAWwBcACsAXAAsACsAXABdACwAXQAtACwAXQBeAC0AXgAuAC0AXgBfAC4AXwAvAC4AXwBgAC8AYAAwAC8AYABhADAAYgAyADEAYgBjADIAYwAzADIAYwBkADMAZAA0ADMAZABlADQAZQA1ADQAZQBmADUAZgA2ADUAZgBnADYAZwA3ADYAZwBoADcAaAA4ADcAaABpADgAaQA5ADgAaQBqADkAagA6ADkAagBrADoAawA7ADoAawBsADsAbAA8ADsAbABtADwAbQA9ADwAbQBuAD0AbgA+AD0AbgBvAD4AbwA/AD4AbwBwAD8AcABAAD8AcABxAEAAcQBBAEAAcQByAEEAcgBCAEEAcgBzAEIAcwBDAEIAcwB0AEMAdABEAEMAdAB1AEQAdQBFAEQAdQB2AEUAdgBGAEUAdgB3AEYAdwBHAEYAdwB4AEcAeABIAEcAeAB5AEgAeQBJAEgAeQB6AEkAegBKAEkAegB7AEoAewBLAEoAewB8AEsAfABMAEsAfAB9AEwAfQBNAEwAfQB+AE0AfgBOAE0AfgB/AE4AfwBPAE4AfwCAAE8AgABQAE8AgACBAFAAgQBRAFAAgQCCAFEAggBSAFEAggCDAFIAgwBTAFIAgwCEAFMAhABUAFMAhACFAFQAhQBVAFQAhQCGAFUAhgBWAFUAhgCHAFYAhwBXAFYAhwCIAFcAiABYAFcAiACJAFgAiQBZAFgAiQCKAFkAigBaAFkAigCLAFoAiwBbAFoAiwCMAFsAjABcAFsAjACNAFwAjQBdAFwAjQCOAF0AjgBeAF0AjgCPAF4AjwBfAF4AjwCQAF8AkABgAF8AkACRAGAAkQBhAGAAkQCSAGEAkwBjAGIAkwCUAGMAlABkAGMAlACVAGQAlQBlAGQAlQCWAGUAlgBmAGUAlgCXAGYAlwBnAGYAlwCYAGcAmABoAGcAmACZAGgAmQBpAGgAmQCaAGkAmgBqAGkAmgCbAGoAmwBrAGoAmwCcAGsAnABsAGsAnACdAGwAnQBtAGwAnQCeAG0AngBuAG0AngCfAG4AnwBvAG4AnwCgAG8AoABwAG8AoAChAHAAoQBxAHAAoQCiAHEAogByAHEAogCjAHIAowBzAHIAowCkAHMApAB0AHMApAClAHQApQB1AHQApQCmAHUApgB2AHUApgCnAHYApwB3AHYApwCoAHcAqAB4AHcAqACpAHgAqQB5AHgAqQCqAHkAqgB6AHkAqgCrAHoAqwB7AHoAqwCsAHsArAB8AHsArACtAHwArQB9AHwArQCuAH0ArgB+AH0ArgCvAH4ArwB/AH4ArwCwAH8AsACAAH8AsACxAIAAsQCBAIAAsQCyAIEAsgCCAIEAsgCzAIIAswCDAIIAswC0AIMAtACEAIMAtAC1AIQAtQCFAIQAtQC2AIUAtgCGAIUAtgC3AIYAtwCHAIYAtwC4AIcAuACIAIcAuAC5AIgAuQCJAIgAuQC6AIkAugCKAIkAugC7AIoAuwCLAIoAuwC8AIsAvACMAIsAvAC9AIwAvQCNAIwAvQC+AI0AvgCOAI0AvgC/AI4AvwCPAI4AvwDAAI8AwACQAI8AwADBAJAAwQCRAJAAwQDCAJEAwgCSAJEAwgDDAJIAxACUAJMAxADFAJQAxQCVAJQAxQDGAJUAxgCWAJUAxgDHAJYAxwCXAJYAxwDIAJcAyACYAJcAyADJAJgAyQCZAJgAyQDKAJkAygCaAJkAygDLAJoAywCbAJoAywDMAJsAzACcAJsAzADNAJwAzQCdAJwAzQDOAJ0AzgCeAJ0AzgDPAJ4AzwCfAJ4AzwDQAJ8A0ACgAJ8A0ADRAKAA0QChAKAA0QDSAKEA0gCiAKEA0gDTAKIA0wCjAKIA0wDUAKMA1ACkAKMA1ADVAKQA1QClAKQA1QDWAKUA1gCmAKUA1gDXAKYA1wCnAKYA1wDYAKcA2ACoAKcA2ADZAKgA2QCpAKgA2QDaAKkA2gCqAKkA2gDbAKoA2wCrAKoA2wDcAKsA3ACsAKsA3ADdAKwA3QCtAKwA3QDeAK0A3gCuAK0A3gDfAK4A3wCvAK4A3wDgAK8A4ACwAK8A4ADhALAA4QCxALAA4QDiALEA4gCyALEA4gDjALIA4wCzALIA4wDkALMA5AC0ALMA5ADlALQA5QC1ALQA5QDmALUA5gC2ALUA5gDnALYA5wC3ALYA5wDoALcA6AC4ALcA6ADpALgA6QC5ALgA6QDqALkA6gC6ALkA6gDrALoA6wC7ALoA6wDsALsA7AC8ALsA7ADtALwA7QC9ALwA7QDuAL0A7gC+AL0A7gDvAL4A7wC/AL4A7wDwAL8A8ADAAL8A8ADxAMAA8QDBAMAA8QDyAMEA8gDCAMEA8gDzAMIA8wDDAMIA8wD0AMMA9QDFAMQA9QD2AMUA9gDGAMUA9gD3AMYA9wDHAMYA9wD4AMcA+ADIAMcA+AD5AMgA+QDJAMgA+QD6AMkA+gDKAMkA+gD7AMoA+wDLAMoA+wD8AMsA/ADMAMsA/AD9AMwA/QDNAMwA/QD+AM0A/gDOAM0A/gD/AM4A/wDPAM4A/wAAAc8AAAHQAM8AAAEBAdAAAQHRANAAAQECAdEAAgHSANEAAgEDAdIAAwHTANIAAwEEAdMABAHUANMABAEFAdQABQHVANQABQEGAdUABgHWANUABgEHAdYABwHXANYABwEIAdcACAHYANcACAEJAdgACQHZANgACQEKAdkACgHaANkACgELAdoACwHbANoACwEMAdsADAHcANsADAENAdwADQHdANwADQEOAd0ADgHeAN0ADwHhAOAADwEQAeEAEAHiAOEAEAERAeIAEQHjAOIAEQESAeMAEgHkAOMAEgETAeQAEwHlAOQAEwEUAeUAFAHmAOUAFAEVAeYAFQHnAOYAFQEWAecAFgHoAOcAFgEXAegAFwHpAOgAFwEYAekAGAHqAOkAGAEZAeoAGQHrAOoAGQEaAesAGgHsAOsAGgEbAewAGwHtAOwAGwEcAe0AHAHuAO0AHAEdAe4AHQHvAO4AHQEeAe8AHgHwAO8AHgEfAfAAHwHxAPAAHwEgAfEAIAHyAPEAIAEhAfIAIQHzAPIAIQEiAfMAIgH0APMAIgEjAfQAJAH2APUAJAElAfYAJQH3APYAJQEmAfcAJgH4APcAJgEnAfgAJwH5APgAJwEoAfkAKAH6APkAKAEpAfoAKQH7APoAKQEqAfsAKgH8APsAKgErAfwAKwH9APwAKwEsAf0ALAH+AP0ALAEtAf4ALQH/AP4ALQEuAf8ALgEAAf8ALgEvAQABLwEBAQABLwEwAQEBMAECAQEBMAExAQIBMQEDAQIBMQEyAQMBMgEEAQMBMgEzAQQBMwEFAQQBNAEGAQUBNAE1AQYBNQEHAQYBNQE2AQcBNgEIAQcBNwEUARMBNwE4ARQBOAEVARQBOAE5ARUBOQEWARUBOQE6ARYBOgEXARYBOgE7ARcBOwEYARcBOwE8ARgBPAEZARgBPAE9ARkBPQEaARkBPQE+ARoBPgEbARoBPgE/ARsBPwEcARsBPwFAARwBQAEdARwBQAFBAR0BQQEeAR0BQQFCAR4BQgEfAR4BQgFDAR8BQwEgAR8BQwFEASABRAEhASABRAFFASEBRQEiASEBRQFGASIBRgEjASIBRgFHASMBSAElASQBSAFJASUBSQEmASUBSQFKASYBSgEnASYBSgFLAScBSwEoAScBSwFMASgBTAEpASgBTAFNASkBTQEqASkBTQFOASoBTgErASoBTgFPASsBTwEsASsBTwFQASwBUAEtASwBUAFRAS0BUQEuAS0BUQFSAS4BUgEvAS4BUgFTAS8BUwEwAS8BUwFUATABVAExATABVAFVATEBVQEyATEBVQFWATIBVgEzATIBVwE5ATgBVwFYATkBWAE6ATkBWAFZAToBWQE7AToBWQFaATsBWgE8ATsBWgFbATwBWwE9ATwBWwFcAT0BXAE+AT0BXAFdAT4BXQE/AT4BXQFeAT8BXgFAAT8BXgFfAUABXwFBAUABXwFgAUEBYAFCAUEBYAFhAUIBYQFDAUIBYQFiAUMBYgFEAUMBYgFjAUQBYwFFAUQBYwFkAUUBZAFGAUUBZAFlAUYBZQFHAUYBZQFmAUcBZwFJAUgBZwFoAUkBaAFKAUkBaAFpAUoBaQFLAUoBaQFqAUsBagFMAUsBagFrAUwBawFNAUwBawFsAU0BbAFOAU0BbAFtAU4BbQFPAU4BbQFuAU8BbgFQAU8BbgFvAVABbwFRAVABbwFwAVEBcAFSAVEBcAFxAVIBcQFTAVIBcQFyAVMBcgFUAVMBcgFzAVQBcwFVAVQBdAFaAVkBdAF1AVoBdQFbAVoBdQF2AVsBdgFcAVsBdgF3AVwBdwFdAVwBdwF4AV0BeAFeAV0BeAF5AV4BeQFfAV4BeQF6AV8BegFgAV8BegF7AWABewFhAWABewF8AWEBfAFiAWEBfAF9AWIBfQFjAWIBfQF+AWMBfgFkAWMBfgF/AWQBfwFlAWQBfwGAAWUBgAFmAWUBgAGBAWYBggFoAWcBggGDAWgBgwFpAWgBgwGEAWkBhAFqAWkBhAGFAWoBhQFrAWoBhQGGAWsBhgFsAWsBhgGHAWwBhwFtAWwBhwGIAW0BiAFuAW0BiAGJAW4BiQFvAW4BigF7AXoBigGLAXsBiwF8AXsBiwGMAXwBjAF9AXwBjAGNAX0BjQF+AX0BjQGOAX4BjgF/AX4BjgGPAX8BjwGAAX8BjwGQAYABkAGBAYABkAGRAYEBkgGDAYIBkgGTAYMBkwGEAYMBkwGUAYQBlAGFAYQBlAGVAYUBlQGGAYUBlQGWAYYBlgGHAYYBlgGXAYcBlwGIAYcBlwGYAYgBmAGJAYgBmAGZAYkBmgGLAYoBmgGbAYsBmwGMAYsBmwGcAYwBnAGNAYwBnAGdAY0BnQGOAY0BnQGeAY4BngGPAY4BngGfAY8BnwGQAY8BnwGgAZABoAGRAZABoAGhAZEBogGTAZIBogGjAZMBowGUAZMBowGkAZQBpAGVAZQBpAGlAZUBpQGWAZUBpQGmAZYBpgGXAZYBpgGnAZcBpwGYAZcBpwGoAZgBqAGZAZgBqAGpAZkBqgGbAZoBqgGrAZsBqwGcAZsBqwGsAZwBrAGdAZwBrAGtAZ0BrQGeAZ0BrQGuAZ4BrgGfAZ4BrgGvAZ8BrwGgAZ8BrwGwAaABsAGhAaABsAGxAaEBsgGjAaIBsgGzAaMBswGkAaMBswG0AaQBtAGlAaQBtAG1AaUBtQGmAaUBtQG2AaYBtgGnAaYBtgG3AacBtwGoAacBtwG4AagBuAGpAagBuQGsAasBuQG6AawBugGtAawBugG7Aa0BuwGuAa0BuwG8Aa4BvAGvAa4BvAG9Aa8BvQGwAa8BvQG+AbABvgGxAbABvgG/AbEBwAGzAbIBwAHBAbMBwQG0AbMBwQHCAbQBwgG1AbQBwgHDAbUBwwG2AbUBwwHEAbYBxAG3AbYBxAHFAbcBxQG4AbcBxQHGAbgBxwG6AbkBxwHIAboByAG7AboByAHJAbsByQG8AbsByQHKAbwBygG9AbwBygHLAb0BywG+Ab0BywHMAb4BzAG/Ab4BzAHNAb8BzgHBAcABzgHPAcEBzwHCAcEBzwHQAcIB0AHDAcIB0AHRAcMB0QHEAcMB0QHSAcQB0gHFAcQB0wHJAcgB0wHUAckB1AHKAckB1AHVAcoB1QHLAcoB1QHWAcsB1gHMAcsB1gHXAcwB1wHNAcwB1wHYAc0B2QHPAc4B2QHaAc8B2gHQAc8B2gHbAdAB2wHRAdAB2wHcAdEB3AHSAdEB3AHdAdIB3gHVAdQB3gHfAdUB3wHWAdUB3wHgAdYB4AHXAdYB4AHhAdcB4QHYAdcB4QHiAdgB4wHaAdkB4wHkAdoB5AHbAdoB5AHlAdsB5QHcAdsB5QHmAdwB5gHdAdwB5gHnAd0B6AHfAd4B6AHpAd8B6QHgAd8B6QHqAeAB6gHhAeAB6gHrAeEB6wHiAeEB6wHsAeIB7QHkAeMB7QHuAeQB7gHlAeQB7gHvAeUB7wHmAeUB7wHwAeYB8AHnAeYB8QHqAekB8QHyAeoB8gHrAeoB8gHzAesB8wHsAesB8wH0AewB9QHuAe0B9QH2Ae4B9gHvAe4B9gH3Ae8B9wHwAe8B9wH4AfAB+QHyAfEB+QH6AfIB+gHzAfIB+gH7AfMB+wH0AfMB+wH8AfQB/QH2AfUB/QH+AfYB/gH3AfYB/gH/AfcB/wH4AfcB/wEAAvgBAQL7AfoBAQICAvsBAgL8AfsBAgIDAvwBBAL+Af0BBAIFAv4BBQL/Af4BBQIGAv8BBgIAAv8BBwICAgECBwIIAgICCAIDAgICCAIJAgMCCgIFAgQCCgILAgUCCwIGAgUCCwIMAgYCDQIIAgcCDQIOAggCDgIJAggCDgIPAgkCEAIAAAEAEAIBAAIAEAICAAMAEAIDAAQAEAIEAAUAEAIFAAYAEAIGAAcAEAIHAAgAEAIIAAkAEAIJAAoAEAIKAAsAEAILAAwAEAIMAA0AEAINAA4AEAIOAA8AEAIPABAAEAIQABEAEAIRABIAEAISABMAEAITABQAEAIUABUAEAIVABYAEAIWABcAEAIXABgAEAIYABkAEAIZABoAEAIaABsAEAIbABwAEAIcAB0AEAIdAB4AEAIeAB8AEAIfACAAEAIgACEAEAIhACIAEAIiACMAEAIjACQAEAIkACUAEAIlACYAEAImACcAEAInACgAEAIoACkAEAIpACoAEAIqACsAEAIrACwAEAIsAC0AEAItAC4AEAIuAC8AEAIvADAAEQISAioCEgIrAioCEgITAisCEwIsAisCEwIUAiwCFAItAiwCFAIVAi0CFQIuAi0CFQIWAi4CFgIvAi4CFgIXAi8CFwIwAi8CFwIYAjACGAIxAjACGAIZAjECGQIyAjECGQIaAjICGgIzAjICGgIbAjMCGwI0AjMCGwIcAjQCHAI1AjQCHAIdAjUCHQI2AjUCHQIeAjYCHgI3AjYCHgIfAjcCHwI4AjcCHwIgAjgCIAI5AjgCIAIhAjkCIQI6AjkCIQIiAjoCIgI7AjoCIgIjAjsCIwI8AjsCIwIkAjwCJAI9AjwCJAIlAj0CJQI+Aj0CJQImAj4CJgI/Aj4CJgInAj8CJwJAAj8CJwIoAkACKAJBAkACKAIpAkECKQJCAkECKgIrAkMCKwJEAkMCKwIsAkQCLAJFAkQCLAItAkUCLQJGAkUCLQIuAkYCLgJHAkYCLgIvAkcCLwJIAkcCLwIwAkgCMAJJAkgCMAIxAkkCMQJKAkkCMQIyAkoCMgJLAkoCMgIzAksCMwJMAksCMwI0AkwCNAJNAkwCNAI1Ak0CNQJOAk0CNQI2Ak4CNgJPAk4CNgI3Ak8CNwJQAk8CNwI4AlACOAJRAlACOAI5AlECOQJSAlECOQI6AlICOgJTAlICOgI7AlMCOwJUAlMCOwI8AlQCPAJVAlQCPAI9AlUCPQJWAlUCPQI+AlYCPgJXAlYCPgI/AlcCPwJYAlcCPwJAAlgCQAJZAlgCQAJBAlkCQQJaAlkCQQJCAloCQgJbAloCQwJEAlwCRAJdAlwCRAJFAl0CRQJeAl0CRQJGAl4CRgJfAl4CRgJHAl8CRwJgAl8CRwJIAmACSAJhAmACSAJJAmECSQJiAmECSQJKAmICSgJjAmICSgJLAmMCSwJkAmMCSwJMAmQCTAJlAmQCTAJNAmUCTQJmAmUCTQJOAmYCTgJnAmYCTgJPAmcCTwJoAmcCTwJQAmgCUAJpAmgCUAJRAmkCUQJqAmkCUQJSAmoCUgJrAmoCUgJTAmsCUwJsAmsCUwJUAmwCVAJtAmwCVAJVAm0CVQJuAm0CVQJWAm4CVgJvAm4CVgJXAm8CVwJwAm8CVwJYAnACWAJxAnACWAJZAnECWQJyAnECWQJaAnICWgJzAnICWgJbAnMCWwJ0AnMCXAJdAnUCXQJ2AnUCXQJeAnYCXgJ3AnYCXgJfAncCXwJ4AncCXwJgAngCYAJ5AngCYAJhAnkCYQJ6AnkCYQJiAnoCYgJ7AnoCYgJjAnsCYwJ8AnsCYwJkAnwCZAJ9AnwCZAJlAn0CZQJ+An0CZQJmAn4CZgJ/An4CZgJnAn8CZwKAAn8CZwJoAoACaAKBAoACaAJpAoECaQKCAoECaQJqAoICagKDAoICagJrAoMCawKEAoMCawJsAoQCbAKFAoQCbAJtAoUCbQKGAoUCbQJuAoYCbgKHAoYCbgJvAocCbwKIAocCbwJwAogCcAKJAogCcAJxAokCcQKKAokCcQJyAooCcgKLAooCcgJzAosCcwKMAosCcwJ0AowCdAKNAowCdQJ2Ao4CdgKPAo4CdgJ3Ao8CdwKQAo8CdwJ4ApACeAKRApACeAJ5ApECeQKSApECeQJ6ApICegKTApICegJ7ApMCewKUApMCewJ8ApQCfAKVApQCfAJ9ApUCfQKWApUCfQJ+ApYCfgKXApYCfgJ/ApcCfwKYApcCfwKAApgCgAKZApgCgAKBApkCgQKaApkCgQKCApoCggKbApoCggKDApsCgwKcApsCgwKEApwChAKdApwChAKFAp0ChQKeAp0ChQKGAp4ChgKfAp4ChgKHAp8ChwKgAp8ChwKIAqACiAKhAqACiAKJAqECiQKiAqECiQKKAqICigKjAqICigKLAqMCiwKkAqMCiwKMAqQCjAKlAqQCjAKNAqUCjQKmAqUCjgKPAqcCjwKoAqcCjwKQAqgCkAKpAqgCkAKRAqkCkQKqAqkCkQKSAqoCkgKrAqoCkgKTAqsCkwKsAqsCkwKUAqwClAKtAqwClAKVAq0ClQKuAq0ClQKWAq4ClgKvAq4ClgKXAq8ClwKwAq8ClwKYArACmAKxArACmAKZArECmQKyArECmQKaArICmgKzArICmgKbArMCmwK0ArMCmwKcArQCnAK1ArQCnAKdArUCnQK2ArUCnQKeArYCngK3ArYCngKfArcCnwK4ArcCnwKgArgCoAK5ArgCoAKhArkCoQK6ArkCoQKiAroCogK7AroCogKjArsCowK8ArsCowKkArwCpAK9ArwCpAKlAr0CpQK+Ar0CpQKmAr4CpgK/Ar4CpwKoAsACqALBAsACqAKpAsECqQLCAsECqQKqAsICqgLDAsICqgKrAsMCqwLEAsMCqwKsAsQCrALFAsQCrAKtAsUCrQLGAsUCrQKuAsYCrgLHAsYCrgKvAscCrwLIAscCrwKwAsgCsALJAsgCsAKxAskCsQLKAskCsQKyAsoCsgLLAsoCsgKzAssCswLMAssCswK0AswCtALNAswCtAK1As0CtQLOAs0CtQK2As4CtgLPAs4CtgK3As8CtwLQAs8CtwK4AtACuALRAtACuAK5AtECuQLSAtECuQK6AtICugLTAtICugK7AtMCuwLUAtMCuwK8AtQCvALVAtQCvAK9AtUCvQLWAtUCvQK+AtYCvgLXAtYCvgK/AtcCvwLYAtcCwALBAtkCwQLaAtkCwQLCAtoCwgLbAtoCwgLDAtsCwwLcAtsCwwLEAtwCxALdAtwCxALFAt0CxQLeAt0CxQLGAt4CxgLfAt4CxgLHAt8CxwLgAt8CxwLIAuACyALhAuACyALJAuECyQLiAuECyQLKAuICygLjAuICygLLAuMCywLkAuMCywLMAuQCzALlAuQCzALNAuUCzQLmAuUCzQLOAuYCzgLnAuYCzgLPAucCzwLoAucCzwLQAugC0ALpAugC0ALRAukC0QLqAukC0QLSAuoC0gLrAuoC0gLTAusC0wLsAusC0wLUAuwC1ALtAuwC1ALVAu0C1QLuAu0C1QLWAu4C1gLvAu4C1gLXAu8C1wLwAu8C1wLYAvAC2ALxAvACCwPzAvICCwMMA/MCDAP0AvMCDAMNA/QCDQP1AvQCDQMOA/UCDgP2AvUCDgMPA/YCDwP3AvYCDwMQA/cCEAP4AvcCEAMRA/gCEQP5AvgCEQMSA/kCEgP6AvkCEgMTA/oCEwP7AvoCEwMUA/sCFAP8AvsCFAMVA/wCFQP9AvwCFQMWA/0CFgP+Av0CFgMXA/4CFwP/Av4CFwMYA/8CGAMAA/8CGAMZAwADGQMBAwADGQMaAwEDGgMCAwEDGgMbAwIDGwMDAwIDGwMcAwMDHAMEAwMDHAMdAwQDHQMFAwQDHQMeAwUDHgMGAwUDHgMfAwYDHwMHAwYDHwMgAwcDIAMIAwcDIAMhAwgDIQMJAwgDIQMiAwkDIgMKAwkDIgMjAwoDJAMMAwsDJAMlAwwDJQMNAwwDJQMmAw0DJgMOAw0DJgMnAw4DJwMPAw4DJwMoAw8DKAMQAw8DKAMpAxADKQMRAxADKQMqAxEDKgMSAxEDKgMrAxIDKwMTAxIDKwMsAxMDLAMUAxMDLAMtAxQDLQMVAxQDLQMuAxUDLgMWAxUDLgMvAxYDLwMXAxYDLwMwAxcDMAMYAxcDMAMxAxgDMQMZAxgDMQMyAxkDMgMaAxkDMgMzAxoDMwMbAxoDMwM0AxsDNAMcAxsDNAM1AxwDNQMdAxwDNQM2Ax0DNgMeAx0DNgM3Ax4DNwMfAx4DNwM4Ax8DOAMgAx8DOAM5AyADOQMhAyADOQM6AyEDOgMiAyEDOgM7AyIDOwMjAyIDOwM8AyMDPQMlAyQDPQM+AyUDPgMmAyUDPgM/AyYDPwMnAyYDPwNAAycDQAMoAycDQANBAygDQQMpAygDQQNCAykDQgMqAykDQgNDAyoDQwMrAyoDQwNEAysDRAMsAysDRANFAywDRQMtAywDRQNGAy0DRgMuAy0DRgNHAy4DRwMvAy4DRwNIAy8DSAMwAy8DSANJAzADSQMxAzADSQNKAzEDSgMyAzEDSgNLAzIDSwMzAzIDSwNMAzMDTAM0AzMDTANNAzQDTQM1AzQDTQNOAzUDTgM2AzUDTgNPAzYDTwM3AzYDTwNQAzcDUAM4AzcDUANRAzgDUQM5AzgDUQNSAzkDUgM6AzkDUgNTAzoDUwM7AzoDUwNUAzsDVAM8AzsDVANVAzwDVgM+Az0DVgNXAz4DVwM/Az4DVwNYAz8DWANAAz8DWANZA0ADWQNBA0ADWQNaA0EDWgNCA0EDWgNbA0IDWwNDA0IDWwNcA0MDXANEA0MDXANdA0QDXQNFA0QDXQNeA0UDXgNGA0UDXgNfA0YDXwNHA0YDXwNgA0cDYANIA0cDYANhA0gDYQNJA0gDYQNiA0kDYgNKA0kDYgNjA0oDYwNLA0oDYwNkA0sDZANMA0sDZANlA0wDZQNNA0wDZQNmA00DZgNOA00DZgNnA04DZwNPA04DZwNoA08DaANQA08DaANpA1ADaQNRA1ADaQNqA1EDagNSA1EDagNrA1IDawNTA1IDawNsA1MDbANUA1MDbANtA1QDbQNVA1QDbQNuA1UDbwNXA1YDbwNwA1cDcANYA1cDcANxA1gDcQNZA1gDcQNyA1kDcgNaA1kDcgNzA1oDcwNbA1oDcwN0A1sDdANcA1sDdAN1A1wDdQNdA1wDdQN2A10DdgNeA10DdgN3A14DdwNfA14DdwN4A18DeANgA18DeAN5A2ADeQNhA2ADeQN6A2EDegNiA2EDegN7A2IDewNjA2IDewN8A2MDfANkA2MDfAN9A2QDfQNlA2QDfQN+A2UDfgNmA2UDfgN/A2YDfwNnA2YDfwOAA2cDgANoA2cDgAOBA2gDgQNpA2gDgQOCA2kDggNqA2kDggODA2oDgwNrA2oDgwOEA2sDhANsA2sDhAOFA2wDhQNtA2wDhQOGA20DhgNuA20DhgOHA24DiANwA28DiAOJA3ADiQNxA3ADiQOKA3EDigNyA3EDigOLA3IDiwNzA3IDiwOMA3MDjAN0A3MDjAONA3QDjQN1A3QDjQOOA3UDjgN2A3UDjgOPA3YDjwN3A3YDjwOQA3cDkAN4A3cDkAORA3gDkQN5A3gDkQOSA3kDkgN6A3kDkgOTA3oDkwN7A3oDkwOUA3sDlAN8A3sDlAOVA3wDlQN9A3wDlQOWA30DlgN+A30DlgOXA34DlwN/A34DlwOYA38DmAOAA38DmAOZA4ADmQOBA4ADmQOaA4EDmgOCA4EDmgObA4IDmwODA4IDmwOcA4MDnAOEA4MDnAOdA4QDnQOFA4QDnQOeA4UDngOGA4UDngOfA4YDnwOHA4YDnwOgA4cDoQOJA4gDoQOiA4kDogOKA4kDogOjA4oDowOLA4oDowOkA4sDpAOMA4sDpAOlA4wDpQONA4wDpQOmA40DpgOOA40DpgOnA44DpwOPA44DpwOoA48DqAOQA48DqAOpA5ADqQORA5ADqQOqA5EDqgOSA5EDqgOrA5IDqwOTA5IDqwOsA5MDrAOUA5MDrAOtA5QDrQOVA5QDrQOuA5UDrgOWA5UDrgOvA5YDrwOXA5YDrwOwA5cDsAOYA5cDsAOxA5gDsQOZA5gDsQOyA5kDsgOaA5kDsgOzA5oDswObA5oDswO0A5sDtAOcA5sDtAO1A5wDtQOdA5wDtQO2A50DtgOeA50DtgO3A54DtwOfA54DtwO4A58DuAOgA58DuAO5A6ADugOiA6EDugO7A6IDuwOjA6IDuwO8A6MDvAOkA6MDvAO9A6QDvQOlA6QDvQO+A6UDvgOmA6UDvgO/A6YDvwOnA6YDvwPAA6cDwAOoA6cDwAPBA6gDwQOpA6gDwQPCA6kDwgOqA6kDwgPDA6oDwwOrA6oDwwPEA6sDxAOsA6sDxAPFA6wDxQOtA6wDxQPGA60DxgOuA60DxgPHA64DxwOvA64DxwPIA68DyAOwA68DyAPJA7ADyQOxA7ADyQPKA7EDygOyA7EDygPLA7IDywOzA7IDywPMA7MDzAO0A7MDzAPNA7QDzQO1A7QDzQPOA7UDzgO2A7UDzgPPA7YDzwO3A7YDzwPQA7cD0AO4A7cD0APRA7gD0QO5A7gD0QPSA7kDEgIRAvICEwISAvMCFAITAvQCFQIUAvUCFgIVAvYCFwIWAvcCGAIXAvgCGQIYAvkCGgIZAvoCGwIaAvsCHAIbAvwCHQIcAv0CHgIdAv4CHwIeAv8CIAIfAgADIQIgAgEDIgIhAgIDIwIiAgMDJAIjAgQDJQIkAgUDJgIlAgYDJwImAgcDKAInAggDKQIoAgkDQgIpAgoDWwJCAiMDdAJbAjwDjQJ0AlUDpgKNAm4DvwKmAocD2AK/AqAD8QLYArkD8ALxAtID7wLwAtED7gLvAtAD7QLuAs8D7ALtAs4D6wLsAs0D6gLrAswD6QLqAssD6ALpAsoD5wLoAskD5gLnAsgD5QLmAscD5ALlAsYD4wLkAsUD4gLjAsQD4QLiAsMD4ALhAsID3wLgAsED3gLfAsAD3QLeAr8D3ALdAr4D2wLcAr0D2gLbArwD2QLaArsDwALZAroDpwLAAqEDjgKnAogDdQKOAm8DXAJ1AlYDQwJcAj0DKgJDAiQDEQIqAgsDEgLyAvMCEwLzAvQCFAL0AvUCFQL1AvYCFgL2AvcCFwL3AvgCGAL4AvkCGQL5AvoCGgL6AvsCGwL7AvwCHAL8Av0CHQL9Av4CHgL+Av8CHwL/AgADIAIAAwEDIQIBAwIDIgICAwMDIwIDAwQDJAIEAwUDJQIFAwYDJgIGAwcDJwIHAwgDKAIIAwkDKQIJAwoDQgIKAyMDWwIjAzwDdAI8A1UDjQJVA24DpgJuA4cDvwKHA6AD2AKgA7kD8QK5A9ID8ALSA9ED7wLRA9AD7gLQA88D7QLPA84D7ALOA80D6wLNA8wD6gLMA8sD6QLLA8oD6ALKA8kD5wLJA8gD5gLIA8cD5QLHA8YD5ALGA8UD4wLFA8QD4gLEA8MD4QLDA8ID4ALCA8ED3wLBA8AD3gLAA78D3QK/A74D3AK+A70D2wK9A7wD2gK8A7sD2QK7A7oDwAK6A6EDpwKhA4gDjgKIA28DdQJvA1YDXAJWAz0DQwI9AyQDKgIkAwsDEQILA/IC1gPUA9MD1gPXA9QD1wPVA9QD1wPYA9UD2APTA9UD2APWA9MD2QPXA9YD2QPaA9cD2gPYA9cD2gPbA9gD2wPWA9gD2wPZA9YD3APaA9kD3APdA9oD3QPbA9oD3QPeA9sD3gPZA9sD3gPcA9kD3wPdA9wD3wPgA90D4APeA90D4APhA94D4QPcA94D4QPfA9wD4gPTA9QD4gPUA9UD4gPVA9MD4wPgA98D4wPhA+AD4wPfA+ED5wPlA+QD5wPoA+UD6APmA+UD6APpA+YD6QPkA+YD6QPnA+QD6gPoA+cD6gPrA+gD6wPpA+gD6wPsA+kD7APnA+kD7APqA+cD7QPrA+oD7QPuA+sD7gPsA+sD7gPvA+wD7wPqA+wD7wPtA+oD8APuA+0D8APxA+4D8QPvA+4D8QPyA+8D8gPtA+8D8gPwA+0D8wPkA+UD8wPlA+YD8wPmA+QD9APxA/AD9APyA/ED9APwA/ID+AP2A/UD+AP5A/YD+QP3A/YD+QP6A/cD+gP1A/cD+gP4A/UD+wP5A/gD+wP8A/kD/AP6A/kD/AP9A/oD/QP4A/oD/QP7A/gD/gP8A/sD/gP/A/wD/wP9A/wD/wMABP0DAAT7A/0DAAT+A/sDAQT/A/4DAQQCBP8DAgQABP8DAgQDBAAEAwT+AwAEAwQBBP4DBAT1A/YDBAT2A/cDBAT3A/UDBQQCBAEEBQQDBAIEBQQBBAMECQQHBAYECQQKBAcECgQIBAcECgQLBAgECwQGBAgECwQJBAYEDAQKBAkEDAQNBAoEDQQLBAoEDQQOBAsEDgQJBAsEDgQMBAkEDwQNBAwEDwQQBA0EEAQOBA0EEAQRBA4EEQQMBA4EEQQPBAwEEgQQBA8EEgQTBBAEEwQRBBAEEwQUBBEEFAQPBBEEFAQSBA8EFQQGBAcEFQQHBAgEFQQIBAYEFgQTBBIEFgQUBBMEFgQSBBQEGgQYBBcEGgQbBBgEGwQZBBgEGwQcBBkEHAQXBBkEHAQaBBcEHQQbBBoEHQQeBBsEHgQcBBsEHgQfBBwEHwQaBBwEHwQdBBoEIAQeBB0EIAQhBB4EIQQfBB4EIQQiBB8EIgQdBB8EIgQgBB0EIwQhBCAEIwQkBCEEJAQiBCEEJAQlBCIEJQQgBCIEJQQjBCAEJgQXBBgEJgQYBBkEJgQZBBcEJwQkBCMEJwQlBCQEJwQjBCUEKwQpBCgEKwQsBCkELAQqBCkELAQtBCoELQQoBCoELQQrBCgELgQsBCsELgQvBCwELwQtBCwELwQwBC0EMAQrBC0EMAQuBCsEMQQvBC4EMQQyBC8EMgQwBC8EMgQzBDAEMwQuBDAEMwQxBC4ENAQyBDEENAQ1BDIENQQzBDIENQQ2BDMENgQxBDMENgQ0BDEENwQoBCkENwQpBCoENwQqBCgEOAQ1BDQEOAQ2BDUEOAQ0BDYEPAQ6BDkEPAQ9BDoEPQQ7BDoEPQQ+BDsEPgQ5BDsEPgQ8BDkEPwQ9BDwEPwRABD0EQAQ+BD0EQARBBD4EQQQ8BD4EQQQ/BDwEQgRABD8EQgRDBEAEQwRBBEAEQwREBEEERAQ/BEEERARCBD8ERQRDBEIERQRGBEMERgREBEMERgRHBEQERwRCBEQERwRFBEIESAQ5BDoESAQ6BDsESAQ7BDkESQRGBEUESQRHBEYESQRFBEcETQRLBEoETQROBEsETgRMBEsETgRPBEwETwRKBEwETwRNBEoEUAROBE0EUARRBE4EUQRPBE4EUQRSBE8EUgRNBE8EUgRQBE0EUwRRBFAEUwRUBFEEVARSBFEEVARVBFIEVQRQBFIEVQRTBFAEVgRUBFMEVgRXBFQEVwRVBFQEVwRYBFUEWARTBFUEWARWBFMEWQRKBEsEWQRLBEwEWQRMBEoEWgRXBFYEWgRYBFcEWgRWBFgEXgRcBFsEXgRfBFwEXwRdBFwEXwRgBF0EYARbBF0EYAReBFsEYQRfBF4EYQRiBF8EYgRgBF8EYgRjBGAEYwReBGAEYwRhBF4EZARiBGEEZARlBGIEZQRjBGIEZQRmBGMEZgRhBGMEZgRkBGEEZwRlBGQEZwRoBGUEaARmBGUEaARpBGYEaQRkBGYEaQRnBGQEagRbBFwEagRcBF0EagRdBFsEawRoBGcEawRpBGgEawRnBGkEbwRtBGwEbwRwBG0EcARuBG0EcARxBG4EcQRsBG4EcQRvBGwEcgRwBG8EcgRzBHAEcwRxBHAEcwR0BHEEdARvBHEEdARyBG8EdQRzBHIEdQR2BHMEdgR0BHMEdgR3BHQEdwRyBHQEdwR1BHIEeAR2BHUEeAR5BHYEeQR3BHYEeQR6BHcEegR1BHcEegR4BHUEewRsBG0EewRtBG4EewRuBGwEfAR5BHgEfAR6BHkEfAR4BHoEgAR+BH0EgASBBH4EgQR/BH4EgQSCBH8EggR9BH8EggSABH0EgwSBBIAEgwSEBIEEhASCBIEEhASFBIIEhQSABIIEhQSDBIAEhgSEBIMEhgSHBIQEhwSFBIQEhwSIBIUEiASDBIUEiASGBIMEiQSHBIYEiQSKBIcEigSIBIcEigSLBIgEiwSGBIgEiwSJBIYEjAR9BH4EjAR+BH8EjAR/BH0EjQSKBIkEjQSLBIoEjQSJBIsEkQSPBI4EkQSSBI8EkgSQBI8EkgSTBJAEkwSOBJAEkwSRBI4ElASSBJEElASVBJIElQSTBJIElQSWBJMElgSRBJMElgSUBJEElwSVBJQElwSYBJUEmASWBJUEmASZBJYEmQSUBJYEmQSXBJQEmgSYBJcEmgSbBJgEmwSZBJgEmwScBJkEnASXBJkEnASaBJcEnQSOBI8EnQSPBJAEnQSQBI4EngSbBJoEngScBJsEngSaBJwEogSgBJ8EogSjBKAEowShBKAEowSkBKEEpASfBKEEpASiBJ8EpQSjBKIEpQSmBKMEpgSkBKMEpgSnBKQEpwSiBKQEpwSlBKIEqASmBKUEqASpBKYEqQSnBKYEqQSqBKcEqgSlBKcEqgSoBKUEqwSpBKgEqwSsBKkErASqBKkErAStBKoErQSoBKoErQSrBKgErgSfBKAErgSgBKEErgShBJ8ErwSsBKsErwStBKwErwSrBK0EswSxBLAEswS0BLEEtASyBLEEtAS1BLIEtQSwBLIEtQSzBLAEtgS0BLMEtgS3BLQEtwS1BLQEtwS4BLUEuASzBLUEuAS2BLMEuQS3BLYEuQS6BLcEugS4BLcEugS7BLgEuwS2BLgEuwS5BLYEvAS6BLkEvAS9BLoEvQS7BLoEvQS+BLsEvgS5BLsEvgS8BLkEvwSwBLEEvwSxBLIEvwSyBLAEwAS9BLwEwAS+BL0EwAS8BL4ExATCBMEExATFBMIExQTDBMIExQTGBMMExgTBBMMExgTEBMEExwTFBMQExwTIBMUEyATGBMUEyATJBMYEyQTEBMYEyQTHBMQEygTIBMcEygTLBMgEywTJBMgEywTMBMkEzATHBMkEzATKBMcEzQTLBMoEzQTOBMsEzgTMBMsEzgTPBMwEzwTKBMwEzwTNBMoE0ATBBMIE0ATCBMME0ATDBMEE0QTOBM0E0QTPBM4E0QTNBM8E1QTTBNIE1QTWBNME1gTUBNME1gTXBNQE1wTSBNQE1wTVBNIE2ATWBNUE2ATZBNYE2QTXBNYE2QTaBNcE2gTVBNcE2gTYBNUE2wTZBNgE2wTcBNkE3ATaBNkE3ATdBNoE3QTYBNoE3QTbBNgE3gTcBNsE3gTfBNwE3wTdBNwE3wTgBN0E4ATbBN0E4ATeBNsE4QTSBNME4QTTBNQE4QTUBNIE4gTfBN4E4gTgBN8E4gTeBOAE5gTkBOME5gTnBOQE5wTlBOQE5wToBOUE6ATjBOUE6ATmBOME6QTnBOYE6QTqBOcE6gToBOcE6gTrBOgE6wTmBOgE6wTpBOYE7ATqBOkE7ATtBOoE7QTrBOoE7QTuBOsE7gTpBOsE7gTsBOkE7wTtBOwE7wTwBO0E8ATuBO0E8ATxBO4E8QTsBO4E8QTvBOwE8gTjBOQE8gTkBOUE8gTlBOME8wTwBO8E8wTxBPAE8wTvBPEE9wT1BPQE9wT4BPUE+AT2BPUE+AT5BPYE+QT0BPYE+QT3BPQE+gT4BPcE+gT7BPgE+wT5BPgE+wT8BPkE/AT3BPkE/AT6BPcE/QT7BPoE/QT+BPsE/gT8BPsE/gT/BPwE/wT6BPwE/wT9BPoEAAX+BP0EAAUBBf4EAQX/BP4EAQUCBf8EAgX9BP8EAgUABf0EAwX0BPUEAwX1BPYEAwX2BPQEBAUBBQAFBAUCBQEFBAUABQIFCwUGBQUFCwUMBQYFDAUHBQYFDAUNBQcFDQUIBQcFDQUOBQgFDgUJBQgFDgUPBQkFDwUKBQkFDwUQBQoFEAUFBQoFEAULBQUFEQUMBQsFEQUSBQwFEgUNBQwFEgUTBQ0FEwUOBQ0FEwUUBQ4FFAUPBQ4FFAUVBQ8FFQUQBQ8FFQUWBRAFFgULBRAFFgURBQsFFwUSBREFFwUYBRIFGAUTBRIFGAUZBRMFGQUUBRMFGQUaBRQFGgUVBRQFGgUbBRUFGwUWBRUFGwUcBRYFHAURBRYFHAUXBREFHQUYBRcFHQUeBRgFHgUZBRgFHgUfBRkFHwUaBRkFHwUgBRoFIAUbBRoFIAUhBRsFIQUcBRsFIQUiBRwFIgUXBRwFIgUdBRcFIwUeBR0FIwUkBR4FJAUfBR4FJAUlBR8FJQUgBR8FJQUmBSAFJgUhBSAFJgUnBSEFJwUiBSEFJwUoBSIFKAUdBSIFKAUjBR0FKQUkBSMFKQUqBSQFKgUlBSQFKgUrBSUFKwUmBSUFKwUsBSYFLAUnBSYFLAUtBScFLQUoBScFLQUuBSgFLgUjBSgFLgUpBSMFLwUqBSkFLwUwBSoFMAUrBSoFMAUxBSsFMQUsBSsFMQUyBSwFMgUtBSwFMgUzBS0FMwUuBS0FMwU0BS4FNAUpBS4FNAUvBSkFNQUFBQYFNQUGBQcFNQUHBQgFNQUIBQkFNQUJBQoFNQUKBQUFNgUwBS8FNgUxBTAFNgUyBTEFNgUzBTIFNgU0BTMFNgUvBTQFOgU4BTcFOgU7BTgFOwU5BTgFOwU8BTkFPAU3BTkFPAU6BTcFPQU7BToFPQU+BTsFPgU8BTsFPgU/BTwFPwU6BTwFPwU9BToFQAU+BT0FQAVBBT4FQQU/BT4FQQVCBT8FQgU9BT8FQgVABT0FQwVBBUAFQwVEBUEFRAVCBUEFRAVFBUIFRQVABUIFRQVDBUAFRgU3BTgFRgU4BTkFRgU5BTcFRwVEBUMFRwVFBUQFRwVDBUUFTgVJBUgFTgVPBUkFTwVKBUkFTwVQBUoFUAVLBUoFUAVRBUsFUQVMBUsFUQVSBUwFUgVNBUwFUgVTBU0FUwVIBU0FUwVOBUgFVAVPBU4FVAVVBU8FVQVQBU8FVQVWBVAFVgVRBVAFVgVXBVEFVwVSBVEFVwVYBVIFWAVTBVIFWAVZBVMFWQVOBVMFWQVUBU4FWgVVBVQFWgVbBVUFWwVWBVUFWwVcBVYFXAVXBVYFXAVdBVcFXQVYBVcFXQVeBVgFXgVZBVgFXgVfBVkFXwVUBVkFXwVaBVQFYAVbBVoFYAVhBVsFYQVcBVsFYQViBVwFYgVdBVwFYgVjBV0FYwVeBV0FYwVkBV4FZAVfBV4FZAVlBV8FZQVaBV8FZQVgBVoFZgVhBWAFZgVnBWEFZwViBWEFZwVoBWIFaAVjBWIFaAVpBWMFaQVkBWMFaQVqBWQFagVlBWQFagVrBWUFawVgBWUFawVmBWAFbAVnBWYFbAVtBWcFbQVoBWcFbQVuBWgFbgVpBWgFbgVvBWkFbwVqBWkFbwVwBWoFcAVrBWoFcAVxBWsFcQVmBWsFcQVsBWYFcgVtBWwFcgVzBW0FcwVuBW0FcwV0BW4FdAVvBW4FdAV1BW8FdQVwBW8FdQV2BXAFdgVxBXAFdgV3BXEFdwVsBXEFdwVyBWwFeAVIBUkFeAVJBUoFeAVKBUsFeAVLBUwFeAVMBU0FeAVNBUgFeQVzBXIFeQV0BXMFeQV1BXQFeQV2BXUFeQV3BXYFeQVyBXcFfQV7BXoFfQV+BXsFfgV8BXsFfgV/BXwFfwV6BXwFfwV9BXoFgAV+BX0FgAWBBX4FgQV/BX4FgQWCBX8FggV9BX8FggWABX0FgwWBBYAFgwWEBYEFhAWCBYEFhAWFBYIFhQWABYIFhQWDBYAFhgWEBYMFhgWHBYQFhwWFBYQFhwWIBYUFiAWDBYUFiAWGBYMFiQV6BXsFiQV7BXwFiQV8BXoFigWHBYYFigWIBYcFigWGBYgFkQWMBYsFkQWSBYwFkgWNBYwFkgWTBY0FkwWOBY0FkwWUBY4FlAWPBY4FlAWVBY8FlQWQBY8FlQWWBZAFlgWLBZAFlgWRBYsFlwWSBZEFlwWYBZIFmAWTBZIFmAWZBZMFmQWUBZMFmQWaBZQFmgWVBZQFmgWbBZUFmwWWBZUFmwWcBZYFnAWRBZYFnAWXBZEFnQWYBZcFnQWeBZgFngWZBZgFngWfBZkFnwWaBZkFnwWgBZoFoAWbBZoFoAWhBZsFoQWcBZsFoQWiBZwFogWXBZwFogWdBZcFowWeBZ0FowWkBZ4FpAWfBZ4FpAWlBZ8FpQWgBZ8FpQWmBaAFpgWhBaAFpgWnBaEFpwWiBaEFpwWoBaIFqAWdBaIFqAWjBZ0FqQWkBaMFqQWqBaQFqgWlBaQFqgWrBaUFqwWmBaUFqwWsBaYFrAWnBaYFrAWtBacFrQWoBacFrQWuBagFrgWjBagFrgWpBaMFrwWqBakFrwWwBaoFsAWrBaoFsAWxBasFsQWsBasFsQWyBawFsgWtBawFsgWzBa0FswWuBa0FswW0Ba4FtAWpBa4FtAWvBakFtQWwBa8FtQW2BbAFtgWxBbAFtgW3BbEFtwWyBbEFtwW4BbIFuAWzBbIFuAW5BbMFuQW0BbMFuQW6BbQFugWvBbQFugW1Ba8FuwWLBYwFuwWMBY0FuwWNBY4FuwWOBY8FuwWPBZAFuwWQBYsFvAW2BbUFvAW3BbYFvAW4BbcFvAW5BbgFvAW6BbkFvAW1BboFwAW+Bb0FwAXBBb4FwQW/Bb4FwQXCBb8FwgW9Bb8FwgXABb0FwwXBBcAFwwXEBcEFxAXCBcEFxAXFBcIFxQXABcIFxQXDBcAFxgXEBcMFxgXHBcQFxwXFBcQFxwXIBcUFyAXDBcUFyAXGBcMFyQXHBcYFyQXKBccFygXIBccFygXLBcgFywXGBcgFywXJBcYFzAW9Bb4FzAW+Bb8FzAW/Bb0FzQXKBckFzQXLBcoFzQXJBcsF1AXPBc4F1AXVBc8F1QXQBc8F1QXWBdAF1gXRBdAF1gXXBdEF1wXSBdEF1wXYBdIF2AXTBdIF2AXZBdMF2QXOBdMF2QXUBc4F2gXVBdQF2gXbBdUF2wXWBdUF2wXcBdYF3AXXBdYF3AXdBdcF3QXYBdcF3QXeBdgF3gXZBdgF3gXfBdkF3wXUBdkF3wXaBdQF4AXbBdoF4AXhBdsF4QXcBdsF4QXiBdwF4gXdBdwF4gXjBd0F4wXeBd0F4wXkBd4F5AXfBd4F5AXlBd8F5QXaBd8F5QXgBdoF5gXhBeAF5gXnBeEF5wXiBeEF5wXoBeIF6AXjBeIF6AXpBeMF6QXkBeMF6QXqBeQF6gXlBeQF6gXrBeUF6wXgBeUF6wXmBeAF7AXnBeYF7AXtBecF7QXoBecF7QXuBegF7gXpBegF7gXvBekF7wXqBekF7wXwBeoF8AXrBeoF8AXxBesF8QXmBesF8QXsBeYF8gXtBewF8gXzBe0F8wXuBe0F8wX0Be4F9AXvBe4F9AX1Be8F9QXwBe8F9QX2BfAF9gXxBfAF9gX3BfEF9wXsBfEF9wXyBewF+AXzBfIF+AX5BfMF+QX0BfMF+QX6BfQF+gX1BfQF+gX7BfUF+wX2BfUF+wX8BfYF/AX3BfYF/AX9BfcF/QXyBfcF/QX4BfIF/gXOBc8F/gXPBdAF/gXQBdEF/gXRBdIF/gXSBdMF/gXTBc4F/wX5BfgF/wX6BfkF/wX7BfoF/wX8BfsF/wX9BfwF/wX4Bf0FAwYBBgAGAwYEBgEGBAYCBgEGBAYFBgIGBQYABgIGBQYDBgAGBgYEBgMGBgYHBgQGBwYFBgQGBwYIBgUGCAYDBgUGCAYGBgMGCQYHBgYGCQYKBgcGCgYIBgcGCgYLBggGCwYGBggGCwYJBgYGDAYKBgkGDAYNBgoGDQYLBgoGDQYOBgsGDgYJBgsGDgYMBgkGDwYABgEGDwYBBgIGDwYCBgAGEAYNBgwGEAYOBg0GEAYMBg4GFwYSBhEGFwYYBhIGGAYTBhIGGAYZBhMGGQYUBhMGGQYaBhQGGgYVBhQGGgYbBhUGGwYWBhUGGwYcBhYGHAYRBhYGHAYXBhEGHQYYBhcGHQYeBhgGHgYZBhgGHgYfBhkGHwYaBhkGHwYgBhoGIAYbBhoGIAYhBhsGIQYcBhsGIQYiBhwGIgYXBhwGIgYdBhcGIwYeBh0GIwYkBh4GJAYfBh4GJAYlBh8GJQYgBh8GJQYmBiAGJgYhBiAGJgYnBiEGJwYiBiEGJwYoBiIGKAYdBiIGKAYjBh0GKQYkBiMGKQYqBiQGKgYlBiQGKgYrBiUGKwYmBiUGKwYsBiYGLAYnBiYGLAYtBicGLQYoBicGLQYuBigGLgYjBigGLgYpBiMGLwYqBikGLwYwBioGMAYrBioGMAYxBisGMQYsBisGMQYyBiwGMgYtBiwGMgYzBi0GMwYuBi0GMwY0Bi4GNAYpBi4GNAYvBikGNQYwBi8GNQY2BjAGNgYxBjAGNgY3BjEGNwYyBjEGNwY4BjIGOAYzBjIGOAY5BjMGOQY0BjMGOQY6BjQGOgYvBjQGOgY1Bi8GOwY2BjUGOwY8BjYGPAY3BjYGPAY9BjcGPQY4BjcGPQY+BjgGPgY5BjgGPgY/BjkGPwY6BjkGPwZABjoGQAY1BjoGQAY7BjUGQQYRBhIGQQYSBhMGQQYTBhQGQQYUBhUGQQYVBhYGQQYWBhEGQgY8BjsGQgY9BjwGQgY+Bj0GQgY/Bj4GQgZABj8GQgY7BkAGRgZEBkMGRgZHBkQGRwZFBkQGRwZIBkUGSAZDBkUGSAZGBkMGSQZHBkYGSQZKBkcGSgZIBkcGSgZLBkgGSwZGBkgGSwZJBkYGTAZKBkkGTAZNBkoGTQZLBkoGTQZOBksGTgZJBksGTgZMBkkGTwZNBkwGTwZQBk0GUAZOBk0GUAZRBk4GUQZMBk4GUQZPBkwGUgZDBkQGUgZEBkUGUgZFBkMGUwZQBk8GUwZRBlAGUwZPBlEGWgZVBlQGWgZbBlUGWwZWBlUGWwZcBlYGXAZXBlYGXAZdBlcGXQZYBlcGXQZeBlgGXgZZBlgGXgZfBlkGXwZUBlkGXwZaBlQGYAZbBloGYAZhBlsGYQZcBlsGYQZiBlwGYgZdBlwGYgZjBl0GYwZeBl0GYwZkBl4GZAZfBl4GZAZlBl8GZQZaBl8GZQZgBloGZgZhBmAGZgZnBmEGZwZiBmEGZwZoBmIGaAZjBmIGaAZpBmMGaQZkBmMGaQZqBmQGagZlBmQGagZrBmUGawZgBmUGawZmBmAGbAZnBmYGbAZtBmcGbQZoBmcGbQZuBmgGbgZpBmgGbgZvBmkGbwZqBmkGbwZwBmoGcAZrBmoGcAZxBmsGcQZmBmsGcQZsBmYGcgZtBmwGcgZzBm0GcwZuBm0GcwZ0Bm4GdAZvBm4GdAZ1Bm8GdQZwBm8GdQZ2BnAGdgZxBnAGdgZ3BnEGdwZsBnEGdwZyBmwGeAZzBnIGeAZ5BnMGeQZ0BnMGeQZ6BnQGegZ1BnQGegZ7BnUGewZ2BnUGewZ8BnYGfAZ3BnYGfAZ9BncGfQZyBncGfQZ4BnIGfgZ5BngGfgZ/BnkGfwZ6BnkGfwaABnoGgAZ7BnoGgAaBBnsGgQZ8BnsGgQaCBnwGggZ9BnwGggaDBn0GgwZ4Bn0GgwZ+BngGhAZUBlUGhAZVBlYGhAZWBlcGhAZXBlgGhAZYBlkGhAZZBlQGhQZ/Bn4GhQaABn8GhQaBBoAGhQaCBoEGhQaDBoIGhQZ+BoMG", "03": "TwMOAD8Nwv96AAEAPw3F/4MA9f8/Dc3/dADr/z8N2v9uAOL/Pw3o/4MA3v8/Dfz/awDc/z8NEAB0AN3/Pw0kAIEA4v8/DTYAiADk/z8NOgB5AOb/Pw0+AGcA6P8/DUIAZQDq/z8NRgBlAO3/Pw1KAGUA7/8/DU0AeADy/z8NUACFAPX/Pw1SAKYA+P8/DVUAigD7/z8NVwCvAP7/Pw1YAG0AAQA/DVoAfwAEAD8NWwB5AAgAPw1cAIQACwA/DVwAeAAOAD8NXACEABIAPw1cAKAAFQA/DVwAjAAYAD8NWwBvABsAPw1aAJkAHgA/DVgArQAiAD8NVwB/ACUAPw1VAHEAKAA/DVIAigAqAD8NUACIAC0APw1NAIcAMAA/DUoAjwAyAD8NRgB7ADQAPw1CAIEANgA/DT4AfwA4AD8NOgCAADoAPw02AHoAPwA/DSQAeQBBAD8NEAB4AEAAPw37/3QAOgA/Den/eAAzAD8N2P99ACcAPw3N/4MAGwA/DcX/fQAOAD8Nwv96ABAANA2e/4MA/v80DaL/fQDu/zQNrv94AOH/NA3A/24A1P80Ddb/eADO/zQN8v96AMr/NA0OAH0Azv80DSsAfQDV/zQNRgCUANf/NA1NAJAA2v80DVMAgwDc/zQNWAB9AOD/NA1eAIkA4/80DWMAjQDm/zQNaACOAOr/NA1sAHsA7v80DXAAhgDy/zQNcwCCAPb/NA11AMEA+v80DXgAsQD+/zQNegCxAAMANA18AM0ABwA0DX0AmQAMADQNfQCaABAANA19ALYAFAA0DX4AvgAZADQNfQCZAB0ANA18AIkAIgA0DXoAsAAmADQNeQCIACoANA12AJAALgA0DXMAkAAyADQNcACOADYANA1sAI4AOgA0DWgAlwA9ADQNYwCHAEAANA1eAIEARAA0DVgAgwBGADQNUwB8AEkANA1NAIcASwA0DUYAhABTADQNLACHAFMANA0OAHgAUwA0DfH/eABMADQN1v94AEAANA2//3IAMgA0Da7/egAiADQNov9+ABAANA2e/4MAEwAlDX3/iAD//yUNgv+DAOz/JQ2R/30A2/8lDaf/fQDO/yUNxf99AMj/JQ3p/3oAxP8lDQ4AmQDI/yUNNAB9AM//JQ1YAHEA0v8lDWAAawDV/yUNZwBoANj/JQ1vAEwA3P8lDXYAOgDf/yUNfAA3AOP/JQ2CADgA5/8lDYgAQADs/yUNjQBMAPD/JQ2SAFcA9f8lDZUAaAD6/yUNmQBrAP//JQ2cAHEABAAlDZ0AcgAJACUNnQCBAA4AJQ2dAHMAEwAlDZ4AbQAYACUNoABiAB0AJQ2fAFYAIgAlDZ4AUAAnACUNnABaACwAJQ2ZAEwAMQAlDZUAWgA2ACUNkgBXADoAJQ2NAFcAPgAlDYgAWABDACUNggBcAEcAJQ18AFwASgAlDXYAVwBOACUNbwB7AFEAJQ1nAGgAVAAlDWAAgwBXACUNWACDAF8AJQ00AH0AYQAlDQ4AfwBeACUN6f9+AFgAJQ3F/3oASQAlDaj/cgA6ACUNkP99ACcAJQ2C/4gAEwAlDX3/gwAKABINav+DAPL/Eg1v/34A3P8SDYD/gwDG/xINmP+DALn/Eg28/4MAr/8SDeT/gwCu/xINEACLALD/Eg07AIMAuf8SDWMAhgC8/xINbAB7AMD/Eg11AH8AxP8SDX0AgwDI/xINhQCDAMz/Eg2NAF0A0f8SDZQAfgDW/xINmgB2ANv/Eg2gAFgA4P8SDaUAgADm/xINqgCLAOz/Eg2tAH8A8v8SDbAAcQD4/xINswCWAP7/Eg21AIMABAASDbUAfwAKABINswCBABAAEg2yAIAAFgASDbMAiAAcABINswB/ACIAEg2wAHoAKAASDa0AbgAuABINqgBqADMAEg2lAIMAOQASDaAAgwA+ABINmgBMAEMAEg2UAIYASAASDY0AfgBMABINhQCLAFAAEg19AE8AVAASDXUANwBYABINbABUAFsAEg1jAFQAZAASDTsAfwBpABINEAB5AGMAEg3l/4MAXQASDbv/gwBLABINm/99ADoAEg1+/4MAIgASDXD/fQAKABINav+DAAIA/AxW/4UA5P/8DF7/fgDJ//wMcv+DAK///AyM/4MAoP/8DLb/gwCR//wM4f99AJL//AwSAH4Ak//8DEIAhQCe//wMbwB/AKL//Ax5AIcAp//8DIMAgACs//wMjACDALH//AyVAIUAtv/8DJ4AgAC8//wMpQCAAML//AysAJEAyP/8DLMAVwDP//wMuACQANb//Ay8AKsA3f/8DMAAtwDk//wMxAC3AOv//AzGAKEA8//8DMgAwgD6//wMygCjAAIA/AzLAIMACQD8DMgAmAARAPwMxwCHABgA/AzGAJwAHwD8DMUAZwAmAPwMwgBUAC4A/Ay9AJsANAD8DLkAiAA7APwMsgCHAEEA/AysAH0ARwD8DKUATABNAPwMngBoAFMA/AyVAIgAWAD8DIwAcwBcAPwMgwB5AGEA/Ax5AIUAZQD8DG8AhABvAPwMQgB5AHUA/AwSAIkAcQD8DOH/iABmAPwMtP99AFIA/AyP/4MAPAD8DG//eQAfAPwMYP+DAAIA/AxW/4MAAgDjDE3/gwDf/+MMVv99AL//4wxr/30Aov/jDIj/gwCP/+MMs/+CAH7/4wzh/34AfP/jDBQAfQB+/+MMSAB5AI3/4wx3AIMAkv/jDIIAfQCX/+MMjQB+AJz/4wyXAHMAov/jDJ8AqwCp/+MMqQCUALD/4wyxAH0At//jDLgAewC+/+MMwACBAMb/4wzGAIYAzv/jDMsAfwDW/+MMzwB3AN//4wzTAHEA5//jDNYAawDw/+MM2ACFAPn/4wzaAIgAAgDjDNoAhQAKAOMM1wCLABMA4wzWAHMAHADjDNYAZgAkAOMM0wB5AC0A4wzPAHEANQDjDMsAgAA9AOMMxQCjAEUA4wzAAGoATADjDLkAcwBTAOMMsQCOAFoA4wypAJkAYQDjDKAAfQBnAOMMlwB0AGwA4wyNAJcAcQDjDIIAVAB2AOMMdwBkAIIA4wxHAIMAiQDjDBQAjACEAOMM4f+HAHYA4wyy/3oAYADjDIr/eQBFAOMMaf+DACQA4wxY/34AAgDjDE3/fwABAMcMR/+DANr/xwxQ/4MAt//HDGb/gwCX/8cMhf+DAID/xwyw/4UAb//HDOH/gwBr/8cMFwCDAG7/xwxNAIAAf//HDH4AkgCE/8cMigB+AIr/xwyVAIcAkP/HDJ8AdgCX/8cMqADAAJ7/xwyxAK0Apv/HDLsAiQCu/8cMwwB0ALb/xwzKAIEAv//HDM8AsQDI/8cM1gB2ANH/xwzaAIcA2v/HDNsAzQAoAMcM2gDNADEAxwzaAIMAOwDHDNYAzQBEAMcM0ABkAEwAxwzKAFYAVQDHDMMAeQBdAMcMuwDCAGQAxwyyAIEAawDHDKkAjQByAMcMnwB+AHgAxwyVAH0AfgDHDIoAiQCDAMcMfgBmAJEAxwxMAHgAlwDHDBcAiACTAMcM4f+DAIIAxwyw/4cAagDHDIb/gwBMAMcMZP+DACgAxwxS/34AAQDHDEf/fwABAKkMRv+FANf/qQxP/4gAsv+pDGb/fwCQ/6kMhf+GAHb/qQyw/4MAZP+pDOH/gwBg/6kMGAB/AGX/qQxOAIYAdv+pDH8AYgB7/6kMiwCWAIL/qQyWAIcAiP+pDKAAgQCP/6kMqQCwAJf/qQy0AGEAn/+pDLwAhgCo/6kMxADKAFEAqQzLAFkAWgCpDMQAkQBjAKkMvACtAGsAqQyyAMIAcgCpDKkAtwB6AKkMoACNAIAAqQyWAFwAhgCpDIsAbwCMAKkMfwBwAJsAqQxNAIQAoACpDBgAfgCeAKkM4v+KAIoAqQyx/34AcQCpDIb/hQBRAKkMZP9+ACoAqQxR/30AAQCpDEb/fgABAIkMSf+DANf/iQxS/4MAsP+JDGj/gwCO/4kMiP+DAHT/iQyy/4MAYf+JDOP/gwBe/4kMGQCDAGL/iQxPAIMAdP+JDIAAewB5/4kMjACNAH//iQyXAFsAhv+JDKEAUgCN/4kMqQDNAJX/iQy0AJIAbgCJDLQAYAB1AIkMqwBQAH0AiQyhAHUAhACJDJcAjQCKAIkMjACZAJAAiQyAAFoAnwCJDE4AeQCkAIkMGQB+AKEAiQzj/4MAjgCJDLP/fQB0AIkMiP+DAFQAiQxm/4MAKwCJDFT/eQABAIkMSf+DAAEAeQxO/4MA1/95DFf/gwCw/3kMbf+AAI7/eQyM/4MAdP95DLb/fgBi/3kM5v+DAF7/eQwcAIgAYv95DFAAiwCeAHkMUACDAKQAeQwcAIMAoAB5DOb/gwCNAHkMtv94AHMAeQyN/4MAUwB5DGv/hwArAHkMWf99AAEAeQxO/4MA//9pDFT/fQDW/2kMXf99ALH/aQxz/4MAj/9pDJH/gwB2/2kMuv+DAGT/aQzq/4MAYP9pDB4AfgBk/2kMUgCMAJgAaQxRAHkAnwBpDB4AhQCaAGkM6v+DAIgAaQy6/3gAbwBpDJL/gwBPAGkMcP+DACgAaQxf/30A//9pDFT/gwD//1kMW/99ANf/WQxj/3oAtP9ZDHj/gwCT/1kMlv+DAHz/WQy+/3oAav9ZDO3/gwBm/1kMIACAAGr/WQxSAGsAkQBZDFIAZQCYAFkMIACFAJIAWQzt/4MAggBZDL7/dABqAFkMlv93AEsAWQx2/30AJgBZDGX/fQD//1kMW/99AP7/SAxi/30A2f9IDGr/eAC3/0gMf/99AJj/SAyc/30Agv9IDMP/eABx/0gM8P+DAG3/SAwiAIQAcv9IDFEAzQCLAEgMUQDNAJEASAwiAH0AiwBIDPD/eAB8AEgMw/96AGQASAyc/3kASABIDHz/eAAkAEgMbP96AP7/SAxi/30A/v9ADGb/egDZ/0AMbv94ALj/QAyD/3oAmf9ADJ7/fQCE/0AMxv90AHP/QAzy/4MAcP9ADCMAfwCJAEAMUgDNAI4AQAwjAHgAiQBADPL/eAB6AEAMxf99AGMAQAyf/34ARwBADH//eAAjAEAMcP96AP7/QAxm/3oA/v84DGr/egDa/zgMcv94ALn/OAyG/3gAmv84DKL/egCG/zgMyf90AHX/OAz0/3oAcv84DCQAhQCMADgMJAByAIcAOAz0/3cAeQA4DMj/fQBiADgMov+HAEYAOAyD/3gAIgA4DHT/eAD+/zgMav96AP7/KAxy/3gA2v8oDHn/dQC6/ygMjv94AJv/KAyo/3QAiP8oDM//cgCFACgM+v/NAHgAKAzN/30AYAAoDKn/gwBFACgMiv9/ACIAKAx7/3gA/v8oDHL/eAD+/xgMef94ANv/GAyB/3UAuv8YDJT/egCc/xgMrv9yAIn/GAzV/3EAeAAYDNP/fQBfABgMsP96AEQAGAyQ/4MAIgAYDIH/egD+/xgMef91AP7/EAx9/3QA2/8QDIX/cgC7/xAMmP96AJz/EAyx/3gAiv8QDNj/cgB3ABAM1v+BAF4AEAyz/3EARAAQDJT/gwAiABAMhf99AP7/EAx9/3QA/v8IDIH/dADb/wgMif9yALz/CAyc/30Anf8IDLT/fQBdAAgMt/9yAEMACAyZ/4MAIgAIDIn/fQD+/wgMgf90AP7/+QuK/3IA3P/5C5L/bgC9//kLpP99AJ//+Qu7/3oAWwD5C77/cgBBAPkLov90ACEA+QuS/3gA/v/5C4r/cwD+//ILkP9yANz/8guW/2sAvf/yC6j/egCg//ILwP94AFsA8gvE/80AQADyC6f/cgAgAPILlv94AP7/8guQ/3MA/v/qC5X/cgDd/+oLnP9rAL7/6gut/3oAPwDqC63/dQAgAOoLm/94AP7/6guV/3MA/v/cC6D/cwDe/9wLp/90AL//3Au5/80APQDcC7r/zQAfANwLpv96AP7/3Aug/3IA/v/VC6z/zQAeANULrv/NAAAASA0QAIMA7v8fDaj/bQDu/x8NqP9ZAO7/Hw2o/20A7v8fDaj/aADu/x8NqP9lAO7/Hw2o/2gABAAEDYb/cwBAAAQNYv9XACoABA0n/3MA8f8EDSD/ZQDF/wQNUv9lAPH/BA2E/2sABACbDGD/eABIAJsMN/9dAC4Amwz0/ncA7v+bDOz+awC8/5sMJf9oAO7/mwxe/3MADAAZDFP/fQBNABkMLP9lADQAGQzt/nkA9/8ZDOX+bgDI/xkMG/9tAPf/GQxQ/3kAEwCQC0P/dABSAJALHf9gADoAkAvg/nQA/v+QC9j+aADQ/5ALDP9lAP7/kAtA/3gAIAAfCyz/bgBaAB8LCf9dAEQAHwvQ/m0ADQAfC8n+ZQDi/x8L+f5gAA0AHwsq/3MAIwC6CgT/ZQBIALoK7v5ZADoAugrK/mUAFgC6CsX+YAD8/7oK5P5ZABYAugoD/20ABgCXCu7+YAAGAJcK7v5dAAYAlwru/mAABgCXCu7+XQAGAJcK7v5XAAYAlwru/mgA7v8fDaj/aAAGAJcK7v5gAAAAQg3Q/20ABgBCDcz/XQAEAEINxv9lAP3/Qg3F/2AA+v9CDcv/YAD+/0IN0P9oAAEAMw3i/20AJAAzDcr/WQAeADMNnv9rAOz/Mw2X/2AA2/8zDb//YAD2/zMN4P9rAAIAIg3x/3QAPwAiDcf/YAA1ACINe/9zAN7/Ig1u/2UAwP8iDbT/aADv/yIN7v9zAAEADg31/3kASgAODcX/YAA+AA4Nbf95ANb/Dg1e/2sAs/8ODa//bQDr/w4N8v94AAEAAg31/3QASwACDcT/XQA+AAINa/90ANX/Ag1c/2UAsP8CDa3/aADq/wIN8v90AAAA6wzr/20ARQDrDL//VwA5AOsMbv9zANf/6wxg/2AAtf/rDKr/YADr/+sM6P9tAAAA0QzQ/2gALgDRDLP/TwAmANEMfv9tAOX/0Qx1/1kAzv/RDKb/XQDy/9EMzv9rAAAAtgyy/2AAEgC2DKb/TwAPALYMkf9oAPX/tgyN/1cA7P+2DKH/WQD6/7YMsf9lAAAAQg3L/2UAAAC2DKH/YACK/60MdQBrAIr/rQxzAGsAif+tDHUAYABw/2AMYABuAHD/YAxQAGsAa/9gDF4AZQB7/w4MVQB0AHv/DgxLAG0AeP8ODFQAbQB2/9ALVgBrAHb/0AtRAGAAdP/QC1UAZQBe/7ALWgBgAF7/sAtaAFcAXv+wC1oAYACK/60MdABoAF7/sAtaAF0AjP+hDIEAaACN/6EMfwBoAIv/oQyAAF0AeP9/DGoAawB5/38MZgBrAHb/fwxoAF0AYf9mDEUAcwBi/2YMQwBzAF//ZgxEAGUAXP9YDCEAZQBc/1gMIABgAFz/WAwhAFkAZP9EDAoAVwBk/0QMCgBZAGT/RAwKAFkAjP+hDIAAZQBk/0QMCgBZAHYArQx1AGsAdgCtDHMAawB1AK0MdQBgAJAAYAxgAG4AkABgDFAAawCMAGAMXgBlAIUADgxVAHQAhQAODEsAbQCCAA4MVABtAIoA0AtWAGsAigDQC1EAYACIANALVQBlAKIAsAtaAGAAogCwC1oAVwCiALALWgBgAHYArQx0AGgAogCwC1oAXQB0AKEMgQBoAHUAoQx/AGgAcwChDIAAXQCIAH8MagBrAIkAfwxmAGsAhgB/DGgAXQCfAGYMRQBzAKAAZgxDAHMAngBmDEQAZQCkAFgMIQBlAKQAWAwgAGAAowBYDCEAWQCcAEQMCgBXAJwARAwKAFkAnABEDAoAWQB0AKEMgABlAJwARAwKAFkA7v8fDaj/cwDu/x8NqP9zAO7/Hw2o/2UAHQC5DEb/eAAqALkMFP93AAQAuQw8/2gALwCxCyT/egA8ALEL9v54ABgAsQsb/3MASQDzCgH/bgBUAPMK2f5rADUA8wr5/m0AKQCNCvL+YAApAI0K8v5gACkAjQry/msA7v8fDaj/bQApAI0K8v5lAO7/Hw2o/2sA7v8fDaj/bQDu/x8NqP9dAO//uwxK/3MA/f+7DBj/bQDW/7sMQP9gAOv/tAs4/3MA+P+0Cwv/bQDU/7QLL/9rAAsA9gof/2YAFgD2Cvj+ZQD4//YKGP9oAPT/kAr6/lcA9P+QCvr+XQD0/5AK+v5mAO7/Hw2o/2YA9P+QCvr+YADu/x8NqP9oAO7/Hw2o/2sA7v8fDaj/XQD+/78MNP9tAAwAvwwC/2sA5f+/DCr/YAASALwLE/9zAB4AvAvm/msA+/+8Cwr/awAwAP4K5/5jADsA/gq//mAAHAD+Ct/+aAAFAJUK2P5PAAUAlQrY/l0ABQCVCtj+ZQDu/x8NqP9lAAUAlQrY/l0A7v8fDaj/cwDu/x8NqP9zAO7/Hw2o/2UACgDFDFH/eQAYAMUMHv9zAPH/xQxH/2gALQDFCzb/eQA6AMULCP9zABcAxQst/3QAQAAHCxz/aABLAAcL9P5rAC0ABwsU/3MAEQCcCgL/VwARAJwKAv9oABEAnAoC/20A7v8fDaj/bQARAJwKAv9lAO7/Hw2o/20A7v8fDaj/bQDu/x8NqP9gAOj/yAw8/3MA9v/IDAr/bQDP/8gMMv9lAPH/ygso/3MA/v/KC/r+bQDb/8oLH/9zAPf/DQsG/2AAAgANC9/+aADk/w0L//5tAOb/oArm/lcA5v+gCub+ZgDm/6AK5v5lAO7/Hw2o/2gA5v+gCub+YADu/x8NqP9lAO7/Hw2o/2gA7v8fDaj/WQAYAMcMPv9tACYAxwwM/2YA///HDDT/YAAyAMkLGv9rAD8AyQvs/mgAHADJCxH/bQA9AAwL8f5dAEgADAvJ/mUAKQAMC+n+aAAhAJ8K5v5XACEAnwrl/mAAIQCfCub+XgDu/x8NqP9lACEAnwrm/l0A7v8fDaj/cwDu/x8NqP9zAO7/Hw2o/2UA///EDFD/eQANAMQMHv9zAOb/xAxG/2gAAADDCz3/dAAMAMMLD/9zAOn/wws0/3kAFAAGCyb/ZQAfAAYL/v5zAAAABgse/3MABQCaCgL/YAAFAJoKAv9rAAUAmgoC/2UA7v8fDaj/bQAFAJoKAv9lADEAAQAAADEAMgABADIAAgABADIAMwACADMAAwACADMANAADADQABAADADQANQAEADUABQAEADUANgAFADYABgAFADYANwAGADcABwAGADcAOAAHADgACAAHADgAOQAIADkACQAIADkAOgAJADoACgAJADoAOwAKADsACwAKADsAPAALADwADAALADwAPQAMAD0ADQAMAD0APgANAD4ADgANAD4APwAOAD8ADwAOAD8AQAAPAEAAEAAPAEAAQQAQAEEAEQAQAEEAQgARAEIAEgARAEIAQwASAEMAEwASAEMARAATAEQAFAATAEQARQAUAEUAFQAUAEUARgAVAEYAFgAVAEYARwAWAEcAFwAWAEcASAAXAEgAGAAXAEgASQAYAEkAGQAYAEkASgAZAEoAGgAZAEoASwAaAEsAGwAaAEsATAAbAEwAHAAbAEwATQAcAE0AHQAcAE0ATgAdAE4AHgAdAE4ATwAeAE8AHwAeAE8AUAAfAFAAIAAfAFAAUQAgAFEAIQAgAFEAUgAhAFIAIgAhAFIAUwAiAFMAIwAiAFMAVAAjAFQAJAAjAFQAVQAkAFUAJQAkAFUAVgAlAFYAJgAlAFYAVwAmAFcAJwAmAFcAWAAnAFgAKAAnAFgAWQAoAFkAKQAoAFkAWgApAFoAKgApAFoAWwAqAFsAKwAqAFsAXAArAFwALAArAFwAXQAsAF0ALQAsAF0AXgAtAF4ALgAtAF4AXwAuAF8ALwAuAF8AYAAvAGAAMAAvAGAAYQAwAGIAMgAxAGIAYwAyAGMAMwAyAGMAZAAzAGQANAAzAGQAZQA0AGUANQA0AGUAZgA1AGYANgA1AGYAZwA2AGcANwA2AGcAaAA3AGgAOAA3AGgAaQA4AGkAOQA4AGkAagA5AGoAOgA5AGoAawA6AGsAOwA6AGsAbAA7AGwAPAA7AGwAbQA8AG0APQA8AG0AbgA9AG4APgA9AG4AbwA+AG8APwA+AG8AcAA/AHAAQAA/AHAAcQBAAHEAQQBAAHEAcgBBAHIAQgBBAHIAcwBCAHMAQwBCAHMAdABDAHQARABDAHQAdQBEAHUARQBEAHUAdgBFAHYARgBFAHYAdwBGAHcARwBGAHcAeABHAHgASABHAHgAeQBIAHkASQBIAHkAegBJAHoASgBJAHoAewBKAHsASwBKAHsAfABLAHwATABLAHwAfQBMAH0ATQBMAH0AfgBNAH4ATgBNAH4AfwBOAH8ATwBOAH8AgABPAIAAUABPAIAAgQBQAIEAUQBQAIEAggBRAIIAUgBRAIIAgwBSAIMAUwBSAIMAhABTAIQAVABTAIQAhQBUAIUAVQBUAIUAhgBVAIYAVgBVAIYAhwBWAIcAVwBWAIcAiABXAIgAWABXAIgAiQBYAIkAWQBYAIkAigBZAIoAWgBZAIoAiwBaAIsAWwBaAIsAjABbAIwAXABbAIwAjQBcAI0AXQBcAI0AjgBdAI4AXgBdAI4AjwBeAI8AXwBeAI8AkABfAJAAYABfAJAAkQBgAJEAYQBgAJEAkgBhAJMAYwBiAJMAlABjAJQAZABjAJQAlQBkAJUAZQBkAJUAlgBlAJYAZgBlAJYAlwBmAJcAZwBmAJcAmABnAJgAaABnAJgAmQBoAJkAaQBoAJkAmgBpAJoAagBpAJoAmwBqAJsAawBqAJsAnABrAJwAbABrAJwAnQBsAJ0AbQBsAJ0AngBtAJ4AbgBtAJ4AnwBuAJ8AbwBuAJ8AoABvAKAAcABvAKAAoQBwAKEAcQBwAKEAogBxAKIAcgBxAKIAowByAKMAcwByAKMApABzAKQAdABzAKQApQB0AKUAdQB0AKUApgB1AKYAdgB1AKYApwB2AKcAdwB2AKcAqAB3AKgAeAB3AKgAqQB4AKkAeQB4AKkAqgB5AKoAegB5AKoAqwB6AKsAewB6AKsArAB7AKwAfAB7AKwArQB8AK0AfQB8AK0ArgB9AK4AfgB9AK4ArwB+AK8AfwB+AK8AsAB/ALAAgAB/ALAAsQCAALEAgQCAALEAsgCBALIAggCBALIAswCCALMAgwCCALMAtACDALQAhACDALQAtQCEALUAhQCEALUAtgCFALYAhgCFALYAtwCGALcAhwCGALcAuACHALgAiACHALgAuQCIALkAiQCIALkAugCJALoAigCJALoAuwCKALsAiwCKALsAvACLALwAjACLALwAvQCMAL0AjQCMAL0AvgCNAL4AjgCNAL4AvwCOAL8AjwCOAL8AwACPAMAAkACPAMAAwQCQAMEAkQCQAMEAwgCRAMIAkgCRAMIAwwCSAMQAlACTAMQAxQCUAMUAlQCUAMUAxgCVAMYAlgCVAMYAxwCWAMcAlwCWAMcAyACXAMgAmACXAMgAyQCYAMkAmQCYAMkAygCZAMoAmgCZAMoAywCaAMsAmwCaAMsAzACbAMwAnACbAMwAzQCcAM0AnQCcAM0AzgCdAM4AngCdAM4AzwCeAM8AnwCeAM8A0ACfANAAoACfANAA0QCgANEAoQCgANEA0gChANIAogChANIA0wCiANMAowCiANMA1ACjANQApACjANQA1QCkANUApQCkANUA1gClANYApgClANYA1wCmANcApwCmANcA2ACnANgAqACnANgA2QCoANkAqQCoANkA2gCpANoAqgCpANoA2wCqANsAqwCqANsA3ACrANwArACrANwA3QCsAN0ArQCsAN0A3gCtAN4ArgCtAN4A3wCuAN8ArwCuAN8A4ACvAOAAsACvAOAA4QCwAOEAsQCwAOEA4gCxAOIAsgCxAOIA4wCyAOMAswCyAOMA5ACzAOQAtACzAOQA5QC0AOUAtQC0AOUA5gC1AOYAtgC1AOYA5wC2AOcAtwC2AOcA6AC3AOgAuAC3AOgA6QC4AOkAuQC4AOkA6gC5AOoAugC5AOoA6wC6AOsAuwC6AOsA7AC7AOwAvAC7AOwA7QC8AO0AvQC8AO0A7gC9AO4AvgC9AO4A7wC+AO8AvwC+AO8A8AC/APAAwAC/APAA8QDAAPEAwQDAAPEA8gDBAPIAwgDBAPIA8wDCAPMAwwDCAPMA9ADDAPUAxQDEAPUA9gDFAPYAxgDFAPYA9wDGAPcAxwDGAPcA+ADHAPgAyADHAPgA+QDIAPkAyQDIAPkA+gDJAPoAygDJAPoA+wDKAPsAywDKAPsA/ADLAPwAzADLAPwA/QDMAP0AzQDMAP0A/gDNAP4AzgDNAP4A/wDOAP8AzwDOAP8AAAHPAAAB0ADPAAABAQHQAAEB0QDQAAEBAgHRAAIB0gDRAAIBAwHSAAMB0wDSAAMBBAHTAAQB1ADTAAQBBQHUAAUB1QDUAAUBBgHVAAYB1gDVAAYBBwHWAAcB1wDWAAcBCAHXAAgB2ADXAAgBCQHYAAkB2QDYAAkBCgHZAAoB2gDZAAoBCwHaAAsB2wDaAAsBDAHbAAwB3ADbAAwBDQHcAA0B3QDcAA0BDgHdAA4B3gDdAA4BDwHeAA8B3wDeAA8BEAHfABAB4ADfABABEQHgABEB4QDgABEBEgHhABIB4gDhABIBEwHiABMB4wDiABMBFAHjABQB5ADjABQBFQHkABUB5QDkABUBFgHlABYB5gDlABYBFwHmABcB5wDmABcBGAHnABgB6ADnABgBGQHoABkB6QDoABkBGgHpABoB6gDpABoBGwHqABsB6wDqABsBHAHrABwB7ADrABwBHQHsAB0B7QDsAB0BHgHtAB4B7gDtAB4BHwHuAB8B7wDuAB8BIAHvACAB8ADvACABIQHwACEB8QDwACEBIgHxACIB8gDxACIBIwHyACMB8wDyACMBJAHzACQB9ADzACQBJQH0ACYB9gD1ACYBJwH2ACcB9wD2ACcBKAH3ACgB+AD3ACgBKQH4ACkB+QD4ACkBKgH5ACoB+gD5ACoBKwH6ACsB+wD6ACsBLAH7ACwB/AD7ACwBLQH8AC0B/QD8AC0BLgH9AC4B/gD9AC4BLwH+AC8B/wD+AC8BMAH/ADABAAH/ADABMQEAATEBAQEAATEBMgEBATIBAgEBATIBMwECATMBAwECATMBNAEDATQBBAEDATQBNQEEATUBBQEEATUBNgEFATYBBgEFATYBNwEGATcBBwEGATcBOAEHATgBCAEHATgBOQEIATkBCQEIATkBOgEJAToBCgEJATsBEgERATsBPAESATwBEwESATwBPQETAT0BFAETAT0BPgEUAT4BFQEUAT4BPwEVAT8BFgEVAT8BQAEWAUABFwEWAUABQQEXAUEBGAEXAUEBQgEYAUIBGQEYAUIBQwEZAUMBGgEZAUMBRAEaAUQBGwEaAUQBRQEbAUUBHAEbAUUBRgEcAUYBHQEcAUYBRwEdAUcBHgEdAUcBSAEeAUgBHwEeAUgBSQEfAUkBIAEfAUkBSgEgAUoBIQEgAUoBSwEhAUsBIgEhAUsBTAEiAUwBIwEiAUwBTQEjAU0BJAEjAU0BTgEkAU4BJQEkAU4BTwElAVABJwEmAVABUQEnAVEBKAEnAVEBUgEoAVIBKQEoAVIBUwEpAVMBKgEpAVMBVAEqAVQBKwEqAVQBVQErAVUBLAErAVUBVgEsAVYBLQEsAVYBVwEtAVcBLgEtAVcBWAEuAVgBLwEuAVgBWQEvAVkBMAEvAVkBWgEwAVoBMQEwAVoBWwExAVsBMgExAVsBXAEyAVwBMwEyAVwBXQEzAV0BNAEzAV0BXgE0AV4BNQE0AV4BXwE1AV8BNgE1AWABQAE/AWABYQFAAWEBQQFAAWEBYgFBAWIBQgFBAWIBYwFCAWMBQwFCAWMBZAFDAWQBRAFDAWQBZQFEAWUBRQFEAWUBZgFFAWYBRgFFAWYBZwFGAWcBRwFGAWcBaAFHAWgBSAFHAWgBaQFIAWkBSQFIAWkBagFJAWoBSgFJAWoBawFKAWsBSwFKAWsBbAFLAWwBTAFLAWwBbQFMAW0BTQFMAW0BbgFNAW4BTgFNAW4BbwFOAW8BTwFOAW8BcAFPAXEBUQFQAXEBcgFRAXIBUgFRAXIBcwFSAXMBUwFSAXMBdAFTAXQBVAFTAXQBdQFUAXUBVQFUAXUBdgFVAXYBVgFVAXYBdwFWAXcBVwFWAXcBeAFXAXgBWAFXAXgBeQFYAXkBWQFYAXkBegFZAXoBWgFZAXoBewFaAXsBWwFaAXsBfAFbAXwBXAFbAXwBfQFcAX0BXQFcAX0BfgFdAX4BXgFdAX8BZAFjAX8BgAFkAYABZQFkAYABgQFlAYEBZgFlAYEBggFmAYIBZwFmAYIBgwFnAYMBaAFnAYMBhAFoAYQBaQFoAYQBhQFpAYUBagFpAYUBhgFqAYYBawFqAYYBhwFrAYcBbAFrAYcBiAFsAYgBbQFsAYgBiQFtAYkBbgFtAYkBigFuAYoBbwFuAYoBiwFvAYsBcAFvAYsBjAFwAY0BcgFxAY0BjgFyAY4BcwFyAY4BjwFzAY8BdAFzAY8BkAF0AZABdQF0AZABkQF1AZEBdgF1AZEBkgF2AZIBdwF2AZIBkwF3AZMBeAF3AZMBlAF4AZQBeQF4AZUBhgGFAZUBlgGGAZYBhwGGAZYBlwGHAZcBiAGHAZcBmAGIAZgBiQGIAZgBmQGJAZkBigGJAZkBmgGKAZoBiwGKAZoBmwGLAZsBjAGLAZsBnAGMAZ0BjgGNAZ0BngGOAZ4BjwGOAZ4BnwGPAZ8BkAGPAZ8BoAGQAaABkQGQAaABoQGRAaEBkgGRAaEBogGSAaIBkwGSAaIBowGTAaMBlAGTAaMBpAGUAaUBlgGVAaUBpgGWAaYBlwGWAaYBpwGXAacBmAGXAacBqAGYAagBmQGYAagBqQGZAakBmgGZAakBqgGaAaoBmwGaAaoBqwGbAasBnAGbAasBrAGcAa0BngGdAa0BrgGeAa4BnwGeAa4BrwGfAa8BoAGfAa8BsAGgAbABoQGgAbABsQGhAbEBogGhAbEBsgGiAbIBowGiAbIBswGjAbMBpAGjAbMBtAGkAbUBpgGlAbUBtgGmAbYBpwGmAbYBtwGnAbcBqAGnAbcBuAGoAbgBqQGoAbgBuQGpAbkBqgGpAbkBugGqAboBqwGqAboBuwGrAbsBrAGrAbsBvAGsAb0BrgGtAb0BvgGuAb4BrwGuAb4BvwGvAb8BsAGvAb8BwAGwAcABsQGwAcABwQGxAcEBsgGxAcEBwgGyAcIBswGyAcIBwwGzAcMBtAGzAcMBxAG0AcUBtgG1AcUBxgG2AcYBtwG2AcYBxwG3AccBuAG3AccByAG4AcgBuQG4AcgByQG5AckBugG5AckBygG6AcoBuwG6AcoBywG7AcsBvAG7AcsBzAG8Ac0BvgG9Ac0BzgG+Ac4BvwG+Ac4BzwG/Ac8BwAG/Ac8B0AHAAdABwQHAAdAB0QHBAdEBwgHBAdEB0gHCAdIBwwHCAdIB0wHDAdMBxAHDAdQBxgHFAdQB1QHGAdUBxwHGAdUB1gHHAdYByAHHAdYB1wHIAdcByQHIAdcB2AHJAdgBygHJAdgB2QHKAdkBywHKAdkB2gHLAdoBzAHLAdoB2wHMAdwBzgHNAdwB3QHOAd0BzwHOAd0B3gHPAd4B0AHPAd4B3wHQAd8B0QHQAd8B4AHRAeAB0gHRAeAB4QHSAeEB0wHSAeEB4gHTAeMB1gHVAeMB5AHWAeQB1wHWAeQB5QHXAeUB2AHXAeUB5gHYAeYB2QHYAeYB5wHZAecB2gHZAecB6AHaAegB2wHaAegB6QHbAeoB3QHcAeoB6wHdAesB3gHdAesB7AHeAewB3wHeAewB7QHfAe0B4AHfAe0B7gHgAe4B4QHgAe8B5QHkAe8B8AHlAfAB5gHlAfAB8QHmAfEB5wHmAfEB8gHnAfIB6AHnAfIB8wHoAfMB6QHoAfMB9AHpAfUB6wHqAfUB9gHrAfYB7AHrAfYB9wHsAfcB7QHsAfcB+AHtAfgB7gHtAfgB+QHuAfoB8QHwAfoB+wHxAfsB8gHxAfsB/AHyAfwB8wHyAfwB/QHzAf0B9AHzAf0B/gH0Af8B9gH1Af8BAAL2AQAC9wH2AQACAQL3AQEC+AH3AQECAgL4AQIC+QH4AQICAwL5AQQC+wH6AQQCBQL7AQUC/AH7AQUCBgL8AQYC/QH8AQYCBwL9AQcC/gH9AQcCCAL+AQkCAAL/AQkCCgIAAgoCAQIAAgoCCwIBAgsCAgIBAgsCDAICAgwCAwICAg0CBgIFAg0CDgIGAg4CBwIGAg4CDwIHAg8CCAIHAg8CEAIIAhECCgIJAhECEgIKAhICCwIKAhICEwILAhMCDAILAhMCFAIMAhUCDgINAhUCFgIOAhYCDwIOAhYCFwIPAhcCEAIPAhcCGAIQAhkCEgIRAhkCGgISAhoCEwISAhoCGwITAhsCFAITAhsCHAIUAh0CFgIVAh0CHgIWAh4CFwIWAh4CHwIXAh8CGAIXAh8CIAIYAiECGgIZAiECIgIaAiICGwIaAiICIwIbAiMCHAIbAiQCHwIeAiQCJQIfAiUCIAIfAiUCJgIgAicCIgIhAicCKAIiAigCIwIiAigCKQIjAioCJQIkAioCKwIlAisCJgIlAisCLAImAi0CKAInAi4CLAIrAi8CAAABAC8CAQACAC8CAgADAC8CAwAEAC8CBAAFAC8CBQAGAC8CBgAHAC8CBwAIAC8CCAAJAC8CCQAKAC8CCgALAC8CCwAMAC8CDAANAC8CDQAOAC8CDgAPAC8CDwAQAC8CEAARAC8CEQASAC8CEgATAC8CEwAUAC8CFAAVAC8CFQAWAC8CFgAXAC8CFwAYAC8CGAAZAC8CGQAaAC8CGgAbAC8CGwAcAC8CHAAdAC8CHQAeAC8CHgAfAC8CHwAgAC8CIAAhAC8CIQAiAC8CIgAjAC8CIwAkAC8CJAAlAC8CJQAmAC8CJgAnAC8CJwAoAC8CKAApAC8CKQAqAC8CKgArAC8CKwAsAC8CLAAtAC8CLQAuAC8CLgAvAC8CLwAwADYCMQIwAjYCNwIxAjcCMgIxAjcCOAIyAjgCMwIyAjgCOQIzAjkCNAIzAjkCOgI0AjoCNQI0AjoCOwI1AjsCMAI1AjsCNgIwAjwCNwI2AjwCPQI3Aj0COAI3Aj0CPgI4Aj4COQI4Aj4CPwI5Aj8COgI5Aj8CQAI6AkACOwI6AkACQQI7AkECNgI7AkECPAI2AkICPQI8AkICQwI9AkMCPgI9AkMCRAI+AkQCPwI+AkQCRQI/AkUCQAI/AkUCRgJAAkYCQQJAAkYCRwJBAkcCPAJBAkcCQgI8AkgCQwJCAkgCSQJDAkkCRAJDAkkCSgJEAkoCRQJEAkoCSwJFAksCRgJFAksCTAJGAkwCRwJGAkwCTQJHAk0CQgJHAk0CSAJCAk4CSQJIAk4CTwJJAk8CSgJJAk8CUAJKAlACSwJKAlACUQJLAlECTAJLAlECUgJMAlICTQJMAlICUwJNAlMCSAJNAlMCTgJIAlQCTwJOAlQCVQJPAlUCUAJPAlUCVgJQAlYCUQJQAlYCVwJRAlcCUgJRAlcCWAJSAlgCUwJSAlgCWQJTAlkCTgJTAlkCVAJOAloCVQJUAloCWwJVAlsCVgJVAlsCXAJWAlwCVwJWAlwCXQJXAl0CWAJXAl0CXgJYAl4CWQJYAl4CXwJZAl8CVAJZAl8CWgJUAmACMAIxAmACMQIyAmACMgIzAmACMwI0AmACNAI1AmACNQIwAmECWwJaAmECXAJbAmECXQJcAmECXgJdAmECXwJeAmECWgJfAmgCYwJiAmgCaQJjAmkCZAJjAmkCagJkAmoCZQJkAmoCawJlAmsCZgJlAmsCbAJmAmwCZwJmAmwCbQJnAm0CYgJnAm0CaAJiAm4CaQJoAm4CbwJpAm8CagJpAm8CcAJqAnACawJqAnACcQJrAnECbAJrAnECcgJsAnICbQJsAnICcwJtAnMCaAJtAnMCbgJoAnQCbwJuAnQCdQJvAnUCcAJvAnUCdgJwAnYCcQJwAnYCdwJxAncCcgJxAncCeAJyAngCcwJyAngCeQJzAnkCbgJzAnkCdAJuAnoCdQJ0AnoCewJ1AnsCdgJ1AnsCfAJ2AnwCdwJ2AnwCfQJ3An0CeAJ3An0CfgJ4An4CeQJ4An4CfwJ5An8CdAJ5An8CegJ0AoACewJ6AoACgQJ7AoECfAJ7AoECggJ8AoICfQJ8AoICgwJ9AoMCfgJ9AoMChAJ+AoQCfwJ+AoQChQJ/AoUCegJ/AoUCgAJ6AoYCgQKAAoYChwKBAocCggKBAocCiAKCAogCgwKCAogCiQKDAokChAKDAokCigKEAooChQKEAooCiwKFAosCgAKFAosChgKAAowChwKGAowCjQKHAo0CiAKHAo0CjgKIAo4CiQKIAo4CjwKJAo8CigKJAo8CkAKKApACiwKKApACkQKLApEChgKLApECjAKGApICYgJjApICYwJkApICZAJlApICZQJmApICZgJnApICZwJiApMCjQKMApMCjgKNApMCjwKOApMCkAKPApMCkQKQApMCjAKRApcClQKUApcCmAKVApgClgKVApgCmQKWApkClAKWApkClwKUApoCmAKXApoCmwKYApsCmQKYApsCnAKZApwClwKZApwCmgKXAp0CmwKaAp0CngKbAp4CnAKbAp4CnwKcAp8CmgKcAp8CnQKaAqACngKdAqACoQKeAqECnwKeAqECogKfAqICnQKfAqICoAKdAqMClAKVAqMClQKWAqMClgKUAqQCoQKgAqQCogKhAqQCoAKiAqgCpgKlAqgCqQKmAqkCpwKmAqkCqgKnAqoCpQKnAqoCqAKlAqsCqQKoAqsCrAKpAqwCqgKpAqwCrQKqAq0CqAKqAq0CqwKoAq4CrAKrAq4CrwKsAq8CrQKsAq8CsAKtArACqwKtArACrgKrArECrwKuArECsgKvArICsAKvArICswKwArMCrgKwArMCsQKuArQCpQKmArQCpgKnArQCpwKlArUCsgKxArUCswKyArUCsQKzArkCtwK2ArkCugK3AroCuAK3AroCuwK4ArsCtgK4ArsCuQK2ArwCugK5ArwCvQK6Ar0CuwK6Ar0CvgK7Ar4CuQK7Ar4CvAK5Ar8CvQK8Ar8CwAK9AsACvgK9AsACwQK+AsECvAK+AsECvwK8AsICwAK/AsICwwLAAsMCwQLAAsMCxALBAsQCvwLBAsQCwgK/AsUCtgK3AsUCtwK4AsUCuAK2AsYCwwLCAsYCxALDAsYCwgLEAsoCyALHAsoCywLIAssCyQLIAssCzALJAswCxwLJAswCygLHAs0CywLKAs0CzgLLAs4CzALLAs4CzwLMAs8CygLMAs8CzQLKAtACzgLNAtAC0QLOAtECzwLOAtEC0gLPAtICzQLPAtIC0ALNAtMC0QLQAtMC1ALRAtQC0gLRAtQC1QLSAtUC0ALSAtUC0wLQAtYCxwLIAtYCyALJAtYCyQLHAtcC1ALTAtcC1QLUAtcC0wLVAtsC2QLYAtsC3ALZAtwC2gLZAtwC3QLaAt0C2ALaAt0C2wLYAt4C3ALbAt4C3wLcAt8C3QLcAt8C4ALdAuAC2wLdAuAC3gLbAuEC3wLeAuEC4gLfAuIC4ALfAuIC4wLgAuMC3gLgAuMC4QLeAuQC4gLhAuQC5QLiAuUC4wLiAuUC5gLjAuYC4QLjAuYC5ALhAucC2ALZAucC2QLaAucC2gLYAugC5QLkAugC5gLlAugC5ALmAuwC6gLpAuwC7QLqAu0C6wLqAu0C7gLrAu4C6QLrAu4C7ALpAu8C7QLsAu8C8ALtAvAC7gLtAvAC8QLuAvEC7ALuAvEC7wLsAvIC8ALvAvIC8wLwAvMC8QLwAvMC9ALxAvQC7wLxAvQC8gLvAvUC8wLyAvUC9gLzAvYC9ALzAvYC9wL0AvcC8gL0AvcC9QLyAvgC6QLqAvgC6gLrAvgC6wLpAvkC9gL1AvkC9wL2AvkC9QL3Av0C+wL6Av0C/gL7Av4C/AL7Av4C/wL8Av8C+gL8Av8C/QL6AgAD/gL9AgADAQP+AgED/wL+AgEDAgP/AgID/QL/AgIDAAP9AgMDAQMAAwMDBAMBAwQDAgMBAwQDBQMCAwUDAAMCAwUDAwMAAwYDBAMDAwYDBwMEAwcDBQMEAwcDCAMFAwgDAwMFAwgDBgMDAwkD+gL7AgkD+wL8AgkD/AL6AgoDBwMGAwoDCAMHAwoDBgMIAw4DDAMLAw4DDwMMAw8DDQMMAw8DEAMNAxADCwMNAxADDgMLAxEDDwMOAxEDEgMPAxIDEAMPAxIDEwMQAxMDDgMQAxMDEQMOAxQDEgMRAxQDFQMSAxUDEwMSAxUDFgMTAxYDEQMTAxYDFAMRAxcDFQMUAxcDGAMVAxgDFgMVAxgDGQMWAxkDFAMWAxkDFwMUAxoDCwMMAxoDDAMNAxoDDQMLAxsDGAMXAxsDGQMYAxsDFwMZAx8DHQMcAx8DIAMdAyADHgMdAyADIQMeAyEDHAMeAyEDHwMcAyIDIAMfAyIDIwMgAyMDIQMgAyMDJAMhAyQDHwMhAyQDIgMfAyUDIwMiAyUDJgMjAyYDJAMjAyYDJwMkAycDIgMkAycDJQMiAygDJgMlAygDKQMmAykDJwMmAykDKgMnAyoDJQMnAyoDKAMlAysDHAMdAysDHQMeAysDHgMcAywDKQMoAywDKgMpAywDKAMqAzADLgMtAzADMQMuAzEDLwMuAzEDMgMvAzIDLQMvAzIDMAMtAzMDMQMwAzMDNAMxAzQDMgMxAzQDNQMyAzUDMAMyAzUDMwMwAzYDNAMzAzYDNwM0AzcDNQM0AzcDOAM1AzgDMwM1AzgDNgMzAzkDNwM2AzkDOgM3AzoDOAM3AzoDOwM4AzsDNgM4AzsDOQM2AzwDLQMuAzwDLgMvAzwDLwMtAz0DOgM5Az0DOwM6Az0DOQM7A0EDPwM+A0EDQgM/A0IDQAM/A0IDQwNAA0MDPgNAA0MDQQM+A0QDQgNBA0QDRQNCA0UDQwNCA0UDRgNDA0YDQQNDA0YDRANBA0cDRQNEA0cDSANFA0gDRgNFA0gDSQNGA0kDRANGA0kDRwNEA0oDSANHA0oDSwNIA0sDSQNIA0sDTANJA0wDRwNJA0wDSgNHA00DPgM/A00DPwNAA00DQAM+A04DSwNKA04DTANLA04DSgNMAw==", "05": "8gL8/z8Nv/9xAO7/Pw3D/3gA4v8/Dcr/dwDY/z8N1/99AM//Pw3n/3gAy/8/Dfv/eADJ/z8NDwB0AMr/Pw0kAHYAz/8/DTcAhADR/z8NPAB+ANP/Pw1AAHsA1f8/DUQAgADX/z8NSACAANr/Pw1LAIoA3P8/DU8AhADf/z8NUgB7AOL/Pw1UAHQA5f8/DVcAcwDo/z8NWQB0AOv/Pw1bAHYA7v8/DVwAeADy/z8NXgB4APX/Pw1eAHYA+P8/DV8AdAD8/z8NXwB4AP//Pw1fAHgAAgA/DV4AdgAGAD8NXgB3AAkAPw1cAIsADAA/DVsAigAQAD8NWQCAABMAPw1XAH0AFgA/DVQAWwAYAD8NUgCIABsAPw1PAIAAHgA/DUsAdwAgAD8NSAB3ACIAPw1EAH0AJQA/DUAAbQAnAD8NPAB3ACgAPw03AHkALgA/DSQAeAAvAD8NDwB4AC4APw37/3gAKAA/Dej/dgAhAD8N1/9zABUAPw3L/3AACQA/DcL/dAD8/z8Nv/93AP7/NA2Z/3gA6/80DZ//eADa/zQNqv94AMz/NA2+/3gAvv80DdT/eAC6/zQN8f94ALT/NA0OAHsAt/80DSwAegC//zQNSABkAML/NA1OAF0AxP80DVUAZQDI/zQNWgBsAMv/NA1gAHMAzv80DWUAfwDS/zQNagCDANb/NA1uAIgA2v80DXIAhgDe/zQNdgCIAOL/NA15AIkA5/80DXwAkQDr/zQNfgCHAPD/NA2AAFMA9P80DYEAeAD5/zQNgQCVAP7/NA2CAJwAAgA0DYEApgAHADQNgACnAAwANA1/AJYAEAA0DX0ArQAVADQNfACOABoANA14AK4AHgA0DXYAfQAiADQNcgB4ACYANA1tAIUAKgA0DWkAeQAuADQNZAB9ADEANA1gAHsANAA0DVoAawA3ADQNVQCEADoANA1OAH0APAA0DUgAgQBEADQNLACiAEUANA0OAIEARAA0DfD/fwA9ADQN1P99ADAANA2+/3gAIgA0Dav/eAAQADQNoP90AP7/NA2Z/38A/v8kDXj/eQDl/yQNgP99AM3/JA2O/3gAuv8kDaf/eACo/yQNxP94AJ//JA3o/34Amf8kDQ8AeQCf/yQNNQB9AKj/JA1ZAHYArP8kDWEAewCw/yQNaQB4ALT/JA1xAHwAuP8kDXgAewC9/yQNfgB5AML/JA2EAHgAx/8kDYoAewDN/yQNjwCKANL/JA2UAI8A2P8kDZgAgQDe/yQNmwB7AOX/JA2eAHoA6/8kDaAAegDy/yQNogB0APj/JA2jAHQA/v8kDaMAfwAFACQNowBoAAwAJA2iAGUAEgAkDaAAeAAYACQNngB5AB4AJA2aAIgAJAAkDZUAZQAqACQNkQBlADAAJA2OAHcANgAkDYoAaQA7ACQNhAB4AEAAJA1+AG8ARQAkDXgAdQBJACQNcQBvAE0AJA1pAHgAUQAkDWEAfgBVACQNWQB/AF8AJA01AHYAYwAkDQ8AeQBcACQN6f9+AFYAJA3D/3kARAAkDaf/dgAxACQNjf99ABgAJA2B/30A/v8kDXj/eQD+/xENY/9+AOD/EQ1s/38AxP8RDX3/fgCr/xENmP94AJb/EQ26/3kAjP8RDeT/eQCI/xENEAB2AIz/EQ08AIkAmP8RDWUAeACc/xENbwBrAKD/EQ14AH8Apf8RDYAAcQCr/xENiQB6ALD/EQ2QAIAAtv8RDZYAqAC9/xENnQCtAMP/EQ2kAHgAyv8RDakAeADR/xENrgB4ANj/EQ2yAHYA4P8RDbUAdgDn/xENtwB1AO//EQ25AHQA9/8RDboAfQD+/xENugB1AAYAEQ26AHYADgARDbkAbwAWABENtwBXAB0AEQ20AFUAJAARDa4AXAAsABENqwBzADMAEQ2oAHwAOgARDaQAhQBAABENngB5AEcAEQ2XAG4ATQARDZAAfwBSABENiACdAFgAEQ2AAHgAXAARDXgAawBhABENbwB3AGUAEQ1lAIMAcAARDTwAeAB2ABENEAB5AHIAEQ3k/30AZgARDbr/dQBSABENmP99ADoAEQ18/30AHQARDW7/dQD+/xENY/92AP//+gxT/3kA3f/6DFz/fgC9//oMb/94AKD/+gyM/3gAi//6DLP/eQB+//oM4f95AHz/+gwSAHgAgP/6DEMAfQCM//oMcQCOAJH/+gx7AGsAlv/6DIUAmgCb//oMjgCrAKH/+gyWAMQAqP/6DJ0AzQCu//oMpgDGALX/+gyvAJoAvf/6DLYAfQDE//oMvACPAMz/+gzBAH0A1P/6DMUAfADd//oMyQCDAOX/+gzMAEMA7v/6DM4AcQD2//oMzwBzAP//+gzPAH4ACAD6DM8AbAAQAPoMzgB7ABkA+gzMAFAAIgD6DMcAdQAqAPoMwgCBADIA+gzAAH8AOgD6DLwAdgBCAPoMtgB2AEkA+gyvAHgAUAD6DKgAfABXAPoMoAB7AF0A+gyYAHQAYwD6DI8AgABoAPoMhQCGAG4A+gx7AHIAcgD6DHEAZgB+APoMQwCAAIUA+gwSAH0AgAD6DOH/eQBxAPoMtP99AFwA+gyO/38AQgD6DG7/fQAhAPoMX/90AP//+gxT/3gA/v/gDEv/eADY/+AMU/94ALX/4Axo/3kAlP/gDIb/eAB//+AMsv91AG7/4Azh/30Abf/gDBUAeABw/+AMSQB7AH7/4Ax6AHYAg//gDIUAdQCJ/+AMjwB3AI//4AyaAHkAlv/gDKMAeACd/+AMrAB4AKT/4AyxAM0ArP/gDLoAuwC0/+AMwQC8AMb/4AzPAFAAz//gDNMAWQDY/+AM1wB0AOL/4AzaAI4A6//gDNwAewD1/+AM3AC3AP7/4AzdAKYALgDgDNEAlgA3AOAMzgCFAEAA4AzJAHEASADgDMMAaABQAOAMvABZAFgA4AyzAM0AYADgDKoAvQBnAOAMogCkAG4A4AyZAKEAdADgDI8AcwB5AOAMhQBeAH4A4Ax6AG0AjQDgDEkAfgCQAOAMFQBqAI8A4Azh/3QAfQDgDLL/egBnAOAMiP9/AEgA4Axn/3cAJADgDFf/dAD+/+AMS/94APz/xAxG/3kA0//EDE//eQCt/8QMZP92AIr/xAyD/3gAdP/EDLH/eQBg/8QM4f94AF7/xAwXAHgAYf/EDE0AeABy/8QMfwB0AHf/xAyKAG8Aff/EDJUAdACE/8QMoABoAIv/xAyqAHkAk//EDLMAegCb/8QMvAB2AKT/xAzEAHsArP/EDMsAfwBWAMQMxABeAF4AxAy8AHcAZgDEDLAAzQBuAMQMqAC8AHUAxAygAIAAfADEDJUAYACCAMQMigB0AIcAxAx/AHUAmADEDE0AfQCaAMQMFwCAAJoAxAzh/38AhgDEDLH/eABvAMQMhP9+AE0AxAxk/3gAJgDEDFP/egD8/8QMRv94AP//pQxG/3gA1f+lDE//eQCu/6UMZf95AIr/pQyE/3kAc/+lDLH/eQBg/6UM4v94AFz/pQwYAHkAX/+lDE4AeABx/6UMgABAAHf/pQyLAHAAff+lDJYAeACE/6UMoQB6AIv/pQyrAH0Ak/+lDLQAdwCb/6UMvACKAKT/pQzEAJQAYwClDLoAvgBrAKUMtAB5AHMApQyrAHgAegClDKEAcACBAKUMlgCHAIgApQyLAGAAjQClDIAATACeAKUMTgB7AKEApQwYAH0AoAClDOL/eQCMAKUMsf99AHQApQyE/3oAUQClDGT/eQApAKUMU/95AP//pQxG/3gA/f+FDE3/fgDS/4UMVv94AKz/hQxs/3gAiP+FDIr/eQBx/4UMtv94AF3/hQzm/3gAWf+FDBsAeABd/4UMUAB0AG//hQyBAH0AdP+FDIwAeAB7/4UMlwBwAIL/hQyiAHQAif+FDKsASgCZ/4UMvQBqAHgAhQyiAFkAfwCFDJcAaACFAIUMjABzAIsAhQyBAHgAnACFDFAAcwCeAIUMGwCAAJ0AhQzm/34AiQCFDLb/dgByAIUMiv9+AE8AhQxr/3kAJwCFDFr/dAD9/4UMTf94AP3/dAxT/3kA1f90DF3/eACw/3QMcv94AI3/dAyP/3gAd/90DLv/eABk/3QM6v92AGD/dAweAHkAZP90DFIAhwCWAHQMUgB/AJgAdAweAH4AmAB0DOn/fwCEAHQMu/94AG0AdAyQ/4QATAB0DHD/eAAmAHQMYf9zAP3/dAxT/3kA/v9kDFr/eQDX/2QMY/91ALT/ZAx4/3gAlP9kDJX/eACA/2QMv/94AG7/ZAzt/3kAav9kDCAAeQBu/2QMUgCYAIwAZAxSAH0AjwBkDCAAdACOAGQM7f91AHwAZAy//4IAZgBkDJb/fgBIAGQMdv99ACQAZAxn/3gA/v9kDFr/fwD+/1MMYv92ANr/Uwxr/3AAuf9TDH//eQCa/1MMm/94AIf/UwzE/3kAdv9TDPD/eQBz/1MMIgB5AHf/UwxRAMwAhABTDFEAzQCIAFMMIgB1AIYAUwzw/3kAdQBTDMT/eABfAFMMnf90AEMAUwx+/34AIQBTDG7/eAD+/1MMYv9+AP7/Qgxq/3AA2/9CDHP/cgC7/0IMh/95AJ3/Qgyi/3gAi/9CDMr/eAB6/0IM9f90AHf/QgwlAKQAhQBCDCUAowCBAEIM9f90AHIAQgzK/3kAXABCDKT/fQBBAEIMhf90ACAAQgx2/3MA/v9CDGr/eAD+/zoMbv91ANv/Ogx3/3MAvP86DIv/eACe/zoMpf94AIz/OgzN/3QAe/86DPj/uACAADoM9/94AHEAOgzM/3gAXAA6DKf/dQBBADoMiP94ACAAOgx6/3MA/v86DG7/eAD+/zIMcv94ANv/Mgx6/3MAvP8yDI7/dgCe/zIMqP94AIz/MgzQ/3gAcQAyDM//cwBbADIMqv9vAEEAMgyL/3oAIAAyDH3/dAD+/zIMcv90AP3/IQx4/3oA2/8hDIH/cwC8/yEMlP94AJ7/IQyu/3gAjf8hDNX/eABxACEM1P90AFoAIQyw/3kAQAAhDJH/dAAfACEMhP95AP3/IQx4/3QA/f8RDID/eQDb/xEMiP90AL3/EQyb/3gAn/8RDLT/dACN/xEM3P/NAFkAEQy2/34AQAARDJj/eQAfABEMiv90AP3/EQyA/3kA/v8JDIX/eQDc/wkMjP90AL7/CQyf/3gAoP8JDLf/dABZAAkMuv9/AEAACQyb/3kAHwAJDI7/cwD+/wkMhf94AAEAAQyJ/3QA3v8BDJH/dADA/wEMo/94AKL/AQy7/30AXQABDL7/dgBDAAEMoP95ACIAAQyT/3gAAQABDIn/fQAFAPELk/93AOL/8Qua/3QAw//xC6v/eABHAPELqv98ACcA8Qud/3gABQDxC5P/eAAAAOoLmP9zAN//6guf/3gAwf/qC7D/eAA/AOoLsP93ACEA6gug/3QAAADqC5j/eAD9/+ILnv93AN3/4guk/3gAwP/iC7b/sAA5AOILtv+0ABwA4guk/3gA/f/iC57/fQAAAEgNEAB4AAwAIwzE/3cADAAjDMT/YgAMACMMxP92AAwAIwzE/3IADAAjDMT/bAAMACMMxP9yABoA7Qud/3gAQADtC4j/YQAxAO0LZP94AA4A7Qtg/24A8//tC37/bAAOAO0LnP9zAC4AtwuS/38AYAC3C3T/YgBNALcLRv99AB4AtwtA/3IA+f+3C2j/bgAeALcLkP94AE0AgAuH/4YAggCAC2f/bABuAIALNf+DADsAgAsu/3cAFACAC1n/dQA7AIALhP+DAGQAXAt9/38AlQBcC2H/ZwCCAFwLM/99AFQAXAst/3IAMABcC1T/bgBUAFwLe/+BAHQAHQt1/3YAmgAdC17/YgCLAB0LOv9zAGcAHQs1/2wASwAdC1T/ZwBnAB0Lc/94AHMAAgt0/24AjwACC2T/YQCEAAILSv9uAGoAAgtG/2gAVQACC1z/YQBqAAILc/92AFwA5gps/2cAXQDmCmz/YgBcAOYKbP9oAFwA5gps/2IAWwDmCmz/YQBcAOYKbP9yAAwAIwzE/3AAXADmCmz/ZwCK/8YMdQBzAIr/xgxzAHMAif/GDHUAZwB2/3IMYAB3AHb/cgxQAHMAcf9yDF4AbACB/xcMVQB/AIH/FwxLAHYAfv8XDFQAcwB8/9MLVgBzAHz/0wtRAGcAev/TC1UAbgBk/68LWgBoAGT/rwtaAFsAZP+vC1oAaQCK/8YMdABwAGT/rwtaAGYAjP+5DIEAcACN/7kMfwBuAIv/uQyAAGYAeP+TDGoAcwB5/5MMZgBzAHb/kwxoAGIAYf94DEUAfABi/3gMQwB4AF//eAxEAGwAXP9oDCEAbABc/2gMIABpAFz/aAwhAGEAZP9SDAoAYQBk/1IMCgBiAGT/UgwKAGEAjP+5DIAAbABk/1IMCgBhAHYAxgx1AHMAdgDGDHMAcwB1AMYMdQBnAIoAcgxgAHcAigByDFAAcwCGAHIMXgBsAH8AFwxVAH8AfwAXDEsAdgB8ABcMVABzAIQA0wtWAHMAhADTC1EAZwCDANMLVQBuAJwArwtaAGgAnACvC1oAWwCcAK8LWgBpAHYAxgx0AHAAnACvC1oAZgB0ALkMgQBwAHUAuQx/AG4AcwC5DIAAZgCIAJMMagBzAIkAkwxmAHMAhgCTDGgAYgCfAHgMRQB8AKAAeAxDAHgAngB4DEQAbACkAGgMIQBsAKQAaAwgAGkAowBoDCEAYQCcAFIMCgBhAJwAUgwKAGIAnABSDAoAYQB0ALkMgABsAJwAUgwKAGEADAAjDMT/eAAMACMMxP99AAwAIwzE/2wAPgDIC4X/fwBIAMgLZv99AC4AyAt//24AegBiC2j/hgCEAGILRP+CAGcAYgth/3gAmwAAC2D/dQCiAAALSP9yAI8AAAtb/3MAfwDcCnD/aAB/ANwKcP9oAH8A3Apw/3MADAAjDMT/dgB/ANwKcP9sAAwAIwzE/3IADAAjDMT/cwAMACMMxP9mABcAyguI/3cAIADKC2n/dgAHAMoLgv9oADYAZgt6/30AQABmC1b/eAAjAGYLc/9zAF4ABAt9/24AZAAEC2X/aQBSAAQLeP9uAEoA3gp4/18ASgDeCnj/YgBJAN4KeP9uAAwAIwzE/24ASgDeCnj/ZwAMACMMxP9yAAwAIwzE/3IADAAjDMT/YgAkAM4LdP92AC0AzgtV/3MAFADOC27/ZgBbAG4LV/98AGUAbgsz/3UASABuC1D/cwCAAAwLRf9oAIYADAst/2gAdAAMC0D/cABbAOUKVv9ZAFsA5QpW/2YAWwDlClb/bgAMACMMxP9uAFsA5QpW/2YADAAjDMT/eAAMACMMxP99AAwAIwzE/2wALQDTC47/gQA2ANMLb/99AB0A0wuI/24AdwB4C3n/gwCBAHgLVf99AGQAeAty/30AjgAWC3v/bgCVABYLY/9yAIIAFgt2/3wAZwDsCoD/YQBnAOwKgP9yAGcA7AqA/3YADAAjDMT/dgBnAOwKgP9uAAwAIwzE/3MADAAjDMT/dgAMACMMxP9nAA8A1gt8/3gAGADWC1z/dQD//9YLdv9oAD0AfQtq/30ARwB9C0b/dwAqAH0LY/94AEcAHAtj/2cATgAcC0z/cAA7ABwLXv92ADwA8Apk/1sAPADwCmT/bgA8APAKZP9uAAwAIwzE/3IAPADwCmT/aQAMACMMxP9uAAwAIwzE/3IADAAjDMT/YQA5ANYLff9zAEIA1gte/24AKQDWC3f/YgB+AHwLXv9zAIgAfAs6/3IAawB8C1f/cwCNABsLUP9hAJQAGws4/24AgQAbC0v/cAB3AO8KZP9bAHcA7wpj/2wAdwDvCmT/ZgAMACMMxP9sAHcA7wpk/2YADAAjDMT/eAAMACMMxP98AAwAIwzE/2wAJADSC47/gQAuANILbv94ABQA0guI/24ATAB2C3//fwBWAHYLWv99ADkAdgt3/4IAZwAUC4T/bABtABQLbP94AFoAFAt//3gAWwDqCoD/aABbAOoKgP9zAFsA6gqA/2wADAAjDMT/dQBbAOoKgP9uADEAAQAAADEAMgABADIAAgABADIAMwACADMAAwACADMANAADADQABAADADQANQAEADUABQAEADUANgAFADYABgAFADYANwAGADcABwAGADcAOAAHADgACAAHADgAOQAIADkACQAIADkAOgAJADoACgAJADoAOwAKADsACwAKADsAPAALADwADAALADwAPQAMAD0ADQAMAD0APgANAD4ADgANAD4APwAOAD8ADwAOAD8AQAAPAEAAEAAPAEAAQQAQAEEAEQAQAEEAQgARAEIAEgARAEIAQwASAEMAEwASAEMARAATAEQAFAATAEQARQAUAEUAFQAUAEUARgAVAEYAFgAVAEYARwAWAEcAFwAWAEcASAAXAEgAGAAXAEgASQAYAEkAGQAYAEkASgAZAEoAGgAZAEoASwAaAEsAGwAaAEsATAAbAEwAHAAbAEwATQAcAE0AHQAcAE0ATgAdAE4AHgAdAE4ATwAeAE8AHwAeAE8AUAAfAFAAIAAfAFAAUQAgAFEAIQAgAFEAUgAhAFIAIgAhAFIAUwAiAFMAIwAiAFMAVAAjAFQAJAAjAFQAVQAkAFUAJQAkAFUAVgAlAFYAJgAlAFYAVwAmAFcAJwAmAFcAWAAnAFgAKAAnAFgAWQAoAFkAKQAoAFkAWgApAFoAKgApAFoAWwAqAFsAKwAqAFsAXAArAFwALAArAFwAXQAsAF0ALQAsAF0AXgAtAF4ALgAtAF4AXwAuAF8ALwAuAF8AYAAvAGAAMAAvAGAAYQAwAGIAMgAxAGIAYwAyAGMAMwAyAGMAZAAzAGQANAAzAGQAZQA0AGUANQA0AGUAZgA1AGYANgA1AGYAZwA2AGcANwA2AGcAaAA3AGgAOAA3AGgAaQA4AGkAOQA4AGkAagA5AGoAOgA5AGoAawA6AGsAOwA6AGsAbAA7AGwAPAA7AGwAbQA8AG0APQA8AG0AbgA9AG4APgA9AG4AbwA+AG8APwA+AG8AcAA/AHAAQAA/AHAAcQBAAHEAQQBAAHEAcgBBAHIAQgBBAHIAcwBCAHMAQwBCAHMAdABDAHQARABDAHQAdQBEAHUARQBEAHUAdgBFAHYARgBFAHYAdwBGAHcARwBGAHcAeABHAHgASABHAHgAeQBIAHkASQBIAHkAegBJAHoASgBJAHoAewBKAHsASwBKAHsAfABLAHwATABLAHwAfQBMAH0ATQBMAH0AfgBNAH4ATgBNAH4AfwBOAH8ATwBOAH8AgABPAIAAUABPAIAAgQBQAIEAUQBQAIEAggBRAIIAUgBRAIIAgwBSAIMAUwBSAIMAhABTAIQAVABTAIQAhQBUAIUAVQBUAIUAhgBVAIYAVgBVAIYAhwBWAIcAVwBWAIcAiABXAIgAWABXAIgAiQBYAIkAWQBYAIkAigBZAIoAWgBZAIoAiwBaAIsAWwBaAIsAjABbAIwAXABbAIwAjQBcAI0AXQBcAI0AjgBdAI4AXgBdAI4AjwBeAI8AXwBeAI8AkABfAJAAYABfAJAAkQBgAJEAYQBgAJEAkgBhAJMAYwBiAJMAlABjAJQAZABjAJQAlQBkAJUAZQBkAJUAlgBlAJYAZgBlAJYAlwBmAJcAZwBmAJcAmABnAJgAaABnAJgAmQBoAJkAaQBoAJkAmgBpAJoAagBpAJoAmwBqAJsAawBqAJsAnABrAJwAbABrAJwAnQBsAJ0AbQBsAJ0AngBtAJ4AbgBtAJ4AnwBuAJ8AbwBuAJ8AoABvAKAAcABvAKAAoQBwAKEAcQBwAKEAogBxAKIAcgBxAKIAowByAKMAcwByAKMApABzAKQAdABzAKQApQB0AKUAdQB0AKUApgB1AKYAdgB1AKYApwB2AKcAdwB2AKcAqAB3AKgAeAB3AKgAqQB4AKkAeQB4AKkAqgB5AKoAegB5AKoAqwB6AKsAewB6AKsArAB7AKwAfAB7AKwArQB8AK0AfQB8AK0ArgB9AK4AfgB9AK4ArwB+AK8AfwB+AK8AsAB/ALAAgAB/ALAAsQCAALEAgQCAALEAsgCBALIAggCBALIAswCCALMAgwCCALMAtACDALQAhACDALQAtQCEALUAhQCEALUAtgCFALYAhgCFALYAtwCGALcAhwCGALcAuACHALgAiACHALgAuQCIALkAiQCIALkAugCJALoAigCJALoAuwCKALsAiwCKALsAvACLALwAjACLALwAvQCMAL0AjQCMAL0AvgCNAL4AjgCNAL4AvwCOAL8AjwCOAL8AwACPAMAAkACPAMAAwQCQAMEAkQCQAMEAwgCRAMIAkgCRAMIAwwCSAMQAlACTAMQAxQCUAMUAlQCUAMUAxgCVAMYAlgCVAMYAxwCWAMcAlwCWAMcAyACXAMgAmACXAMgAyQCYAMkAmQCYAMkAygCZAMoAmgCZAMoAywCaAMsAmwCaAMsAzACbAMwAnACbAMwAzQCcAM0AnQCcAM0AzgCdAM4AngCdAM4AzwCeAM8AnwCeAM8A0ACfANAAoACfANEAoQCgANEA0gChANIAogChANIA0wCiANMAowCiANMA1ACjANQApACjANQA1QCkANUApQCkANUA1gClANYApgClANYA1wCmANcApwCmANcA2ACnANgAqACnANgA2QCoANkAqQCoANkA2gCpANoAqgCpANoA2wCqANsAqwCqANsA3ACrANwArACrANwA3QCsAN0ArQCsAN0A3gCtAN4ArgCtAN4A3wCuAN8ArwCuAN8A4ACvAOAAsACvAOAA4QCwAOEAsQCwAOEA4gCxAOIAsgCxAOIA4wCyAOMAswCyAOMA5ACzAOQAtACzAOQA5QC0AOUAtQC0AOUA5gC1AOYAtgC1AOYA5wC2AOcAtwC2AOcA6AC3AOgAuAC3AOgA6QC4AOkAuQC4AOkA6gC5AOoAugC5AOoA6wC6AOsAuwC6AOsA7AC7AOwAvAC7AOwA7QC8AO0AvQC8AO0A7gC9AO4AvgC9AO4A7wC+AO8AvwC+AO8A8AC/APAAwAC/APAA8QDAAPEAwQDAAPEA8gDBAPIAwgDBAPIA8wDCAPMAwwDCAPMA9ADDAPUAxQDEAPUA9gDFAPYAxgDFAPYA9wDGAPcAxwDGAPcA+ADHAPgAyADHAPgA+QDIAPkAyQDIAPkA+gDJAPoAygDJAPoA+wDKAPsAywDKAPsA/ADLAPwAzADLAPwA/QDMAP0AzQDMAP0A/gDNAP4AzgDNAP4A/wDOAP8AzwDOAP8AAAHPAAAB0ADPAAABAQHQAAEB0QDQAAEBAgHRAAIBAwHSAAMB0wDSAAQB1ADTAAQBBQHUAAUB1QDUAAYB1wDWAAYBBwHXAAcB2ADXAAcBCAHYAAgB2QDYAAgBCQHZAAkB2gDZAAkBCgHaAAoB2wDaAAoBCwHbAAsB3ADbAAsBDAHcAAwB3QDcAA0B4gDhAA0BDgHiAA4B4wDiAA4BDwHjAA8B5ADjAA8BEAHkABAB5QDkABABEQHlABEB5gDlABEBEgHmABIB5wDmABIBEwHnABMB6ADnABMBFAHoABQB6QDoABQBFQHpABUB6gDpABUBFgHqABYB6wDqABYBFwHrABcB7ADrABcBGAHsABgB7QDsABgBGQHtABkB7gDtABkBGgHuABoB7wDuABoBGwHvABsB8ADvABsBHAHwABwB8QDwABwBHQHxAB0B8gDxAB0BHgHyAB4B8wDyAB4BHwHzAB8B9ADzAB8BIAH0ACEB9gD1ACEBIgH2ACIB9wD2ACIBIwH3ACMB+AD3ACMBJAH4ACQB+QD4ACQBJQH5ACUB+gD5ACUBJgH6ACYB+wD6ACYBJwH7ACcB/AD7ACcBKAH8ACgB/QD8ACgBKQH9ACkB/gD9ACkBKgH+ACoB/wD+ACoBKwH/ACsBAAH/ACsBLAEAASwBAQEAASwBLQEBAS0BAgEBAS0BLgECAS4BAwECAS4BLwEDAS8BBAEDAS8BMAEEATABBQEEATABMQEFATIBEgERATIBMwESATMBEwESATMBNAETATQBFAETATQBNQEUATUBFQEUATUBNgEVATYBFgEVATYBNwEWATcBFwEWATcBOAEXATgBGAEXATgBOQEYATkBGQEYATkBOgEZAToBGgEZAToBOwEaATsBGwEaATsBPAEbATwBHAEbATwBPQEcAT0BHQEcAT0BPgEdAT4BHgEdAT4BPwEeAT8BHwEeAT8BQAEfAUABIAEfAUABQQEgAUIBIgEhAUIBQwEiAUMBIwEiAUMBRAEjAUQBJAEjAUQBRQEkAUUBJQEkAUUBRgElAUYBJgElAUYBRwEmAUcBJwEmAUcBSAEnAUgBKAEnAUgBSQEoAUkBKQEoAUkBSgEpAUoBKgEpAUoBSwEqAUsBKwEqAUsBTAErAUwBLAErAUwBTQEsAU0BLQEsAU0BTgEtAU4BLgEtAU4BTwEuAU8BLwEuAU8BUAEvAVABMAEvAVABUQEwAVEBMQEwAVIBNAEzAVIBUwE0AVMBNQE0AVMBVAE1AVQBNgE1AVQBVQE2AVUBNwE2AVUBVgE3AVYBOAE3AVYBVwE4AVcBOQE4AVcBWAE5AVgBOgE5AVgBWQE6AVkBOwE6AVkBWgE7AVoBPAE7AVoBWwE8AVsBPQE8AVsBXAE9AVwBPgE9AVwBXQE+AV0BPwE+AV0BXgE/AV4BQAE/AV4BXwFAAV8BQQFAAV8BYAFBAWEBQwFCAWEBYgFDAWIBRAFDAWIBYwFEAWMBRQFEAWMBZAFFAWQBRgFFAWQBZQFGAWUBRwFGAWUBZgFHAWYBSAFHAWYBZwFIAWcBSQFIAWcBaAFJAWgBSgFJAWgBaQFKAWkBSwFKAWkBagFLAWoBTAFLAWoBawFMAWsBTQFMAWsBbAFNAWwBTgFNAWwBbQFOAW0BTwFOAW4BUQFQAW8BVgFVAW8BcAFWAXABVwFWAXABcQFXAXEBWAFXAXEBcgFYAXIBWQFYAXIBcwFZAXMBWgFZAXMBdAFaAXQBWwFaAXQBdQFbAXUBXAFbAXUBdgFcAXYBXQFcAXYBdwFdAXcBXgFdAXcBeAFeAXgBXwFeAXgBeQFfAXkBYAFfAXkBegFgAXsBYgFhAXsBfAFiAXwBYwFiAXwBfQFjAX0BZAFjAX0BfgFkAX4BZQFkAX4BfwFlAX8BZgFlAX8BgAFmAYABZwFmAYABgQFnAYEBaAFnAYEBggFoAYIBaQFoAYMBdAFzAYMBhAF0AYQBdQF0AYQBhQF1AYUBdgF1AYUBhgF2AYYBdwF2AYYBhwF3AYcBeAF3AYcBiAF4AYgBeQF4AYgBiQF5AYkBegF5AYkBigF6AYsBfAF7AYsBjAF8AYwBfQF8AYwBjQF9AY0BfgF9AY0BjgF+AY4BfwF+AY4BjwF/AY8BgAF/AY8BkAGAAZABgQGAAZABkQGBAZEBggGBAZEBkgGCAZMBhAGDAZMBlAGEAZQBhQGEAZQBlQGFAZUBhgGFAZUBlgGGAZYBhwGGAZYBlwGHAZcBiAGHAZcBmAGIAZgBiQGIAZgBmQGJAZkBigGJAZkBmgGKAZsBjAGLAZsBnAGMAZwBjQGMAZwBnQGNAZ0BjgGNAZ0BngGOAZ4BjwGOAZ4BnwGPAZ8BkAGPAZ8BoAGQAaABkQGQAaABoQGRAaEBkgGRAaEBogGSAaMBlAGTAaMBpAGUAaQBlQGUAaQBpQGVAaUBlgGVAaUBpgGWAaYBlwGWAaYBpwGXAacBmAGXAacBqAGYAagBmQGYAagBqQGZAakBmgGZAakBqgGaAasBnAGbAasBrAGcAawBnQGcAawBrQGdAa0BngGdAa0BrgGeAa4BnwGeAa4BrwGfAa8BoAGfAa8BsAGgAbABoQGgAbABsQGhAbEBogGhAbIBpQGkAbIBswGlAbMBpgGlAbMBtAGmAbQBpwGmAbQBtQGnAbUBqAGnAbUBtgGoAbYBqQGoAbYBtwGpAbcBqgGpAbcBuAGqAbkBrAGrAbkBugGsAboBrQGsAboBuwGtAbsBrgGtAbsBvAGuAbwBrwGuAbwBvQGvAb0BsAGvAb0BvgGwAb4BsQGwAb8BtAGzAb8BwAG0AcABtQG0AcABwQG1AcEBtgG1AcEBwgG2AcIBtwG2AcIBwwG3AcMBuAG3AcMBxAG4AcUBugG5AcUBxgG6AcYBuwG6AcYBxwG7AccBvAG7AccByAG8AcgBvQG8AcgByQG9AckBvgG9AcoBwQHAAcoBywHBAcsBwgHBAcsBzAHCAcwBwwHCAcwBzQHDAc0BxAHDAc0BzgHEAc8BxgHFAc8B0AHGAdABxwHGAdAB0QHHAdEByAHHAdEB0gHIAdIByQHIAdIB0wHJAdQBywHKAdQB1QHLAdUBzAHLAdUB1gHMAdYBzQHMAdYB1wHNAdcBzgHNAdcB2AHOAdkB0AHPAdkB2gHQAdoB0QHQAdoB2wHRAdsB0gHRAdsB3AHSAdwB0wHSAdwB3QHTAd4B1gHVAd4B3wHWAd8B1wHWAd8B4AHXAeAB2AHXAeAB4QHYAeIB2gHZAeIB4wHaAeMB2wHaAeMB5AHbAeQB3AHbAeQB5QHcAeUB3QHcAeYB3wHeAeYB5wHfAecB4AHfAecB6AHgAegB4QHgAegB6QHhAeoB4wHiAeoB6wHjAesB5AHjAesB7AHkAewB5QHkAewB7QHlAe4B5wHmAe4B7wHnAe8B6AHnAe8B8AHoAfAB6QHoAfAB8QHpAfIB6wHqAfIB8wHrAfMB7AHrAfMB9AHsAfQB7QHsAfUB8AHvAfUB9gHwAfYB8QHwAfYB9wHxAfgB8wHyAfgB+QHzAfkB9AHzAfkB+gH0AfsB9gH1AfsB/AH2AfwB9wH2AfwB/QH3Af4B+QH4Af4B/wH5Af8B+gH5Af8BAAL6AQEC/AH7AQECAgL8AQIC/QH8AQICAwL9AQQCAAABAAQCAQACAAQCAgADAAQCAwAEAAQCBAAFAAQCBQAGAAQCBgAHAAQCBwAIAAQCCAAJAAQCCQAKAAQCCgALAAQCCwAMAAQCDAANAAQCDQAOAAQCDgAPAAQCDwAQAAQCEAARAAQCEQASAAQCEgATAAQCEwAUAAQCFAAVAAQCFQAWAAQCFgAXAAQCFwAYAAQCGAAZAAQCGQAaAAQCGgAbAAQCGwAcAAQCHAAdAAQCHQAeAAQCHgAfAAQCHwAgAAQCIAAhAAQCIQAiAAQCIgAjAAQCIwAkAAQCJAAlAAQCJQAmAAQCJgAnAAQCJwAoAAQCKAApAAQCKQAqAAQCKgArAAQCKwAsAAQCLAAtAAQCLQAuAAQCLgAvAAQCLwAwAAsCBgIFAgsCDAIGAgwCBwIGAgwCDQIHAg0CCAIHAg0CDgIIAg4CCQIIAg4CDwIJAg8CCgIJAg8CEAIKAhACBQIKAhACCwIFAhECDAILAhECEgIMAhICDQIMAhICEwINAhMCDgINAhMCFAIOAhQCDwIOAhQCFQIPAhUCEAIPAhUCFgIQAhYCCwIQAhYCEQILAhcCEgIRAhcCGAISAhgCEwISAhgCGQITAhkCFAITAhkCGgIUAhoCFQIUAhoCGwIVAhsCFgIVAhsCHAIWAhwCEQIWAhwCFwIRAh0CGAIXAh0CHgIYAh4CGQIYAh4CHwIZAh8CGgIZAh8CIAIaAiACGwIaAiACIQIbAiECHAIbAiECIgIcAiICFwIcAiICHQIXAiMCHgIdAiMCJAIeAiQCHwIeAiQCJQIfAiUCIAIfAiUCJgIgAiYCIQIgAiYCJwIhAicCIgIhAicCKAIiAigCHQIiAigCIwIdAikCJAIjAikCKgIkAioCJQIkAioCKwIlAisCJgIlAisCLAImAiwCJwImAiwCLQInAi0CKAInAi0CLgIoAi4CIwIoAi4CKQIjAi8CKgIpAi8CMAIqAjACKwIqAjACMQIrAjECLAIrAjECMgIsAjICLQIsAjICMwItAjMCLgItAjMCNAIuAjQCKQIuAjQCLwIpAjUCBQIGAjUCBgIHAjUCBwIIAjUCCAIJAjUCCQIKAjUCCgIFAjYCMAIvAjYCMQIwAjYCMgIxAjYCMwIyAjYCNAIzAjYCLwI0AjoCOAI3AjoCOwI4AjsCOQI4AjsCPAI5AjwCNwI5AjwCOgI3Aj0COwI6Aj0CPgI7Aj4CPAI7Aj4CPwI8Aj8COgI8Aj8CPQI6AkACPgI9AkACQQI+AkECPwI+AkECQgI/AkICPQI/AkICQAI9AkMCQQJAAkMCRAJBAkQCQgJBAkQCRQJCAkUCQAJCAkUCQwJAAkYCNwI4AkYCOAI5AkYCOQI3AkcCRAJDAkcCRQJEAkcCQwJFAksCSQJIAksCTAJJAkwCSgJJAkwCTQJKAk0CSAJKAk0CSwJIAk4CTAJLAk4CTwJMAk8CTQJMAk8CUAJNAlACSwJNAlACTgJLAlECTwJOAlECUgJPAlICUAJPAlICUwJQAlMCTgJQAlMCUQJOAlQCUgJRAlQCVQJSAlUCUwJSAlUCVgJTAlYCUQJTAlYCVAJRAlcCSAJJAlcCSQJKAlcCSgJIAlgCVQJUAlgCVgJVAlgCVAJWAlwCWgJZAlwCXQJaAl0CWwJaAl0CXgJbAl4CWQJbAl4CXAJZAl8CXQJcAl8CYAJdAmACXgJdAmACYQJeAmECXAJeAmECXwJcAmICYAJfAmICYwJgAmMCYQJgAmMCZAJhAmQCXwJhAmQCYgJfAmUCYwJiAmUCZgJjAmYCZAJjAmYCZwJkAmcCYgJkAmcCZQJiAmgCWQJaAmgCWgJbAmgCWwJZAmkCZgJlAmkCZwJmAmkCZQJnAm0CawJqAm0CbgJrAm4CbAJrAm4CbwJsAm8CagJsAm8CbQJqAnACbgJtAnACcQJuAnECbwJuAnECcgJvAnICbQJvAnICcAJtAnMCcQJwAnMCdAJxAnQCcgJxAnQCdQJyAnUCcAJyAnUCcwJwAnYCdAJzAnYCdwJ0AncCdQJ0AncCeAJ1AngCcwJ1AngCdgJzAnkCagJrAnkCawJsAnkCbAJqAnoCdwJ2AnoCeAJ3AnoCdgJ4An4CfAJ7An4CfwJ8An8CfQJ8An8CgAJ9AoACewJ9AoACfgJ7AoECfwJ+AoECggJ/AoICgAJ/AoICgwKAAoMCfgKAAoMCgQJ+AoQCggKBAoQChQKCAoUCgwKCAoUChgKDAoYCgQKDAoYChAKBAocChQKEAocCiAKFAogChgKFAogCiQKGAokChAKGAokChwKEAooCewJ8AooCfAJ9AooCfQJ7AosCiAKHAosCiQKIAosChwKJAo8CjQKMAo8CkAKNApACjgKNApACkQKOApECjAKOApECjwKMApICkAKPApICkwKQApMCkQKQApMClAKRApQCjwKRApQCkgKPApUCkwKSApUClgKTApYClAKTApYClwKUApcCkgKUApcClQKSApgClgKVApgCmQKWApkClwKWApkCmgKXApoClQKXApoCmAKVApsCjAKNApsCjQKOApsCjgKMApwCmQKYApwCmgKZApwCmAKaAqACngKdAqACoQKeAqECnwKeAqECogKfAqICnQKfAqICoAKdAqMCoQKgAqMCpAKhAqQCogKhAqQCpQKiAqUCoAKiAqUCowKgAqYCpAKjAqYCpwKkAqcCpQKkAqcCqAKlAqgCowKlAqgCpgKjAqkCpwKmAqkCqgKnAqoCqAKnAqoCqwKoAqsCpgKoAqsCqQKmAqwCnQKeAqwCngKfAqwCnwKdAq0CqgKpAq0CqwKqAq0CqQKrArECrwKuArECsgKvArICsAKvArICswKwArMCrgKwArMCsQKuArQCsgKxArQCtQKyArUCswKyArUCtgKzArYCsQKzArYCtAKxArcCtQK0ArcCuAK1ArgCtgK1ArgCuQK2ArkCtAK2ArkCtwK0AroCuAK3AroCuwK4ArsCuQK4ArsCvAK5ArwCtwK5ArwCugK3Ar0CrgKvAr0CrwKwAr0CsAKuAr4CuwK6Ar4CvAK7Ar4CugK8AsICwAK/AsICwwLAAsMCwQLAAsMCxALBAsQCvwLBAsQCwgK/AsUCwwLCAsUCxgLDAsYCxALDAsYCxwLEAscCwgLEAscCxQLCAsgCxgLFAsgCyQLGAskCxwLGAskCygLHAsoCxQLHAsoCyALFAssCyQLIAssCzALJAswCygLJAswCzQLKAs0CyALKAs0CywLIAs4CvwLAAs4CwALBAs4CwQK/As8CzALLAs8CzQLMAs8CywLNAtMC0QLQAtMC1ALRAtQC0gLRAtQC1QLSAtUC0ALSAtUC0wLQAtYC1ALTAtYC1wLUAtcC1QLUAtcC2ALVAtgC0wLVAtgC1gLTAtkC1wLWAtkC2gLXAtoC2ALXAtoC2wLYAtsC1gLYAtsC2QLWAtwC2gLZAtwC3QLaAt0C2wLaAt0C3gLbAt4C2QLbAt4C3ALZAt8C0ALRAt8C0QLSAt8C0gLQAuAC3QLcAuAC3gLdAuAC3ALeAuQC4gLhAuQC5QLiAuUC4wLiAuUC5gLjAuYC4QLjAuYC5ALhAucC5QLkAucC6ALlAugC5gLlAugC6QLmAukC5ALmAukC5wLkAuoC6ALnAuoC6wLoAusC6QLoAusC7ALpAuwC5wLpAuwC6gLnAu0C6wLqAu0C7gLrAu4C7ALrAu4C7wLsAu8C6gLsAu8C7QLqAvAC4QLiAvAC4gLjAvAC4wLhAvEC7gLtAvEC7wLuAvEC7QLvAg==", "06": "Awj8/z8Nwf9+AO7/Pw3D/4cA4v8/Dcv/jADX/z8N1/+GAM//Pw3o/4gAyv8/Dfv/igDH/z8NDwCHAMr/Pw0kAIUAz/8/DTcAoQDR/z8NOwCZANP/Pw0/AJQA1f8/DUMAjgDX/z8NRwCTANr/Pw1LAJYA3P8/DU4AmQDf/z8NUQCVAOL/Pw1UAIcA5f8/DVcAlQDo/z8NWACOAOv/Pw1aAJQA7v8/DVsAhQDy/z8NXQB7APX/Pw1eAHwA+P8/DV4AggD8/z8NXgCOAP//Pw1eAI0AAgA/DV4AggAGAD8NXQB9AAkAPw1cAIgADAA/DVoAmwAQAD8NWACgABIAPw1WAIUAFgA/DVQAZwAYAD8NUQBnABsAPw1OAJkAHgA/DUoAwwAgAD8NRwBzACIAPw1DAJkAJQA/DT8AxwAnAD8NOwCDACgAPw03AIcALgA/DSQAiQAwAD8NDwCOAC0APw37/4MAKAA/Dej/kAAhAD8N1/+GABUAPw3M/4MACQA/DcL/jgD8/z8Nwf9+APj/Mw2d/44A5/8zDZ7/jgDY/zMNrP+IAMj/Mw28/40Av/8zDdb/jQC4/zMN8f+OALf/Mw0OAIcAuf8zDSwAjAC//zMNRwCKAMH/Mw1NAJIAxP8zDVQAkQDG/zMNWACSAMn/Mw1eAJEAzf8zDWQAkwDQ/zMNagCTANT/Mw1uAJQA1/8zDXIAjADb/zMNdgCGAN//Mw15AIIA4/8zDXwAgwDn/zMNfgB7AOz/Mw1/AHUA8P8zDYEAdgD0/zMNgQB8APj/Mw2CAHQA/f8zDYEAdAABADMNgQCOAAYAMw1/AJQACgAzDXwAmAAOADMNeACdABIAMw14AIIAFgAzDXYAmAAaADMNbwCRAB4AMw1uAIcAIQAzDWoAkwAkADMNZACMACgAMw1eAJAAKwAzDVoAgQAtADMNVABnADAAMw1MAL0AMgAzDUgAjQA5ADMNLACOADwAMw0OAIwAOQAzDfD/iQAxADMN1v+CACkAMw28/4MAGQAzDaz/hwAKADMNnf+SAPj/Mw2d/4gAAwAkDXz/iwDp/yQNff+IANL/JA2O/48Avv8kDan/hgCw/yQNxv9+AKT/JA3o/4wAo/8kDQ8AiwCk/yQNNQCPAK7/JA1YAI0Asv8kDWEAjQC2/yQNaAB9ALr/JA1sAJMAvv8kDXUAjwDC/yQNfACPAMj/JA2EAIcAzf8kDYgAiwDS/yQNjwCZANj/JA2UAIsA3f8kDZgAiQDj/yQNlACVAOr/JA2eAJYA8P8kDaAAjAD2/yQNogCBAPz/JA2jAIEAAwAkDaMAhgAJACQNowCFAA8AJA2iAJ4AFgAkDaAAbgAcACQNngCAACIAJA2bAJEAKAAkDZIAqAAuACQNlACWADMAJA2PAHgAOQAkDYoAjgA+ACQNhACQAEMAJA1+AHgARwAkDXgAqQBMACQNcACIAFAAJA1pAGwAUwAkDWEAWQBXACQNWQBiAGEAJA01ALAAYwAkDQ8AggBiACQN6P+HAFUAJA3F/40ASQAkDaT/kAAyACQNkP+KABwAJA19/5IAAwAkDXz/jAAAABANZ/+QAN7/EA1q/5AAv/8QDYD/iQCl/xANmP+NAI7/EA26/40Agf8QDeT/jQB//xANEACLAIL/EA07AI0AkP8QDWEAmgCU/xANagCZAJn/EA12AIEAnv8QDX4AhQCk/xANhgCKAKr/EA2QAJQAsf8QDZYAjgC4/xANmwB+AL//EA2gAIoAx/8QDaEAhgDO/xANrQCOANb/EA2xAHkA3v8QDbQAiADn/xANswCHAO//EA2wAIgA+P8QDbEAjwAAABANsgCMAAkAEA2xAJYAEQAQDbIAjgAaABANtgCKACIAEA20AHoAKgAQDbEAiwAyABANrQB6ADoAEA2nAHkAQQAQDaMAbwBIABANnQB3AE8AEA2WAJEAVgAQDZAAkwBcABANhACJAGIAEA2AAIgAZwAQDXcAmABsABANbgCMAHAAEA1lAI4AfwAQDTwAkwCAABANEACLAH4AEA3k/4gAcQAQDbv/jQBdABANlv+OAEAAEA1+/40AIgAQDWr/kQAAABANZ/+LAPz/+QxW/44A1P/5DFv/jACw//kMb/+OAJL/+QyO/40Adv/5DLP/jABr//kM4v+MAGL/+QwSAI4Aav/5DEIAhwB4//kMcACLAH3/+Qx2AJoAg//5DIAAkgCK//kMiQCjAJD/+QySAJwAmP/5DJ4AjQCf//kMpwCOAKj/+QyvAJYAsP/5DLUAkwC5//kMuQCNAML/+Qy+AI8Ay//5DL0AsADV//kMwACxAN7/+QzLAGwA6P/5DM0AhgDy//kMzgCSAPz/+QzPAI4ABgD5DM4AiQAQAPkMzQCPABoA+QzLAHcAJAD5DMAAjAAtAPkMxQBrADcA+QzAAGUAQAD5DLsAowBIAPkMtQB1AFEA+QyvAIYAWQD5DKgAlABhAPkMoACKAGgA+QyXAJEAbwD5DIkAoQB1APkMgACHAHsA+Qx7AJkAgAD5DHAAhwCQAPkMQwCPAJIA+QwSAIgAkAD5DOH/iQCBAPkMtP+HAGkA+QyM/4sASAD5DHD/lQAkAPkMWv+PAPz/+QxW/48A/f/fDE7/jADT/98MVP+JAKz/3wxn/44AjP/fDIn/jQBx/98Msf+MAGP/3wzi/40AWv/fDBUAjgBi/98MSACLAHH/3wx5AH4Ad//fDIQAjQB9/98MjwCIAIT/3wyUAIoAi//fDKIAjgCS/98MpQCeAJv/3wytAKoAo//fDLUAqACs/98MuwCvALb/3wzBALUAv//fDMYAqgDJ/98M0gA7ANP/3wzWAGMA3v/fDNkAWwDo/98M2wBkAPP/3wzdAIMA/f/fDN0AbAAIAN8M3QCRABMA3wzbAIAAHQDfDNkAjQAnAN8M1ACIADIA3wzLAIgAPADfDMoAlABFAN8MwQCbAE4A3wzCAGQAWADfDLUAnwBgAN8MrQCvAGgA3wynAIwAcADfDJ4AiAB3AN8MlACOAH4A3wyPAGwAhADfDIQAnQCKAN8MeQCOAJoA3wxJAI0AngDfDBUAjwCaAN8M4f+PAIoA3wyx/5AAcADfDIf/jABOAN8Maf+OACgA3wxS/48A/f/fDE7/jwD+/8IMSf+NANH/wgxP/4gApf/CDGL/jwCC/8IMhf+OAGf/wgyw/44AVv/CDOL/kQBN/8IMFwCPAFX/wgxNAIkAZv/CDH8AbABs/8IMigCAAHL/wgyTAJsAev/CDJoApgCC/8IMqgBkAIr/wgyzAIYAk//CDLwAhACc/8IMwwCLAKb/wgzKAIUAsP/CDMsAkwC7/8IMzwCZAEwAwgzRAIAAVgDCDMoAkgBgAMIMwwBRAGkAwgy8AFwAcgDCDLMAmwB7AMIMpACuAIMAwgyaAKUAigDCDJAArwCRAMIMigBzAJcAwgx/AJAAqQDCDE0AjgCuAMIMFwCMAKcAwgzi/4UAmADCDK//jQB6AMIMhf+HAFYAwgxl/44ALADCDE3/jQD+/8IMSf+PAAkAowxJ/5AA3f+jDE//iwC0/6MMY/+PAJP/owyF/44Aef+jDLD/jQBo/6MM4v+UAGD/owwYAJAAaP+jDE0AhgB4/6MMgABxAH7/owyLAJQAhP+jDJYAcgCL/6MMnACJAJL/owyrAIcAmv+jDLQAfACj/6MMtgCVAKz/owzEAIEAv/+jDM8ApQBmAKMMxABsAG4Aowy8AIMAdwCjDLQAXQB/AKMMpwBrAIYAowyhAH8AjQCjDJYAoQCUAKMMiwB8AJoAowyAAFcAqwCjDE4AeACxAKMMGACTAKgAowzj/48AmwCjDK//jAB+AKMMhv+QAFwAowxl/4cANACjDE3/hQAJAKMMSf+NAP7/ggxQ/40A1v+CDFX/jACw/4IMaf+PAJL/ggyL/40Aef+CDLX/jgBq/4IM5v+DAGL/ggwbAIwAav+CDE8AiwB4/4IMgQCLAH7/ggyMAJkAg/+CDJcAiwCK/4IMoQCVAJH/ggyrAI0AmP+CDLQAiACg/4IMvQCHAKj/ggzFAHYAcwCCDKIAbwB6AIIMlwB1AH8AggyMAHYAhQCCDIAAigCUAIIMUACYAJsAggwbAIgAkgCCDOb/lACGAIIMtP+NAGsAggyL/4cASwCCDGv/jQAnAIIMVP+HAP7/ggxQ/4oA/v9xDFb/jADX/3EMWv+JALL/cQxv/4wAlP9xDJH/jQB7/3EMuf+NAG3/cQzq/4cAZf9xDB0AiwBs/3EMUQB+AJIAcQxQAKsAmABxDB0AhACQAHEM6v+PAIQAcQy4/5AAaQBxDJH/hwBKAHEMcf+TACYAcQxa/44A/v9xDFb/jQD+/2AMXf+QANj/YAxg/44AtP9gDHb/jwCX/2AMlv+NAH3/YAy9/44Acv9gDO3/igBo/2AMHwCNAHD/YAxSAKAAjgBgDFIAkACUAGAMHwCJAIwAYAzt/4wAgQBgDLz/lQBmAGAMlv+NAEgAYAx3/5IAJQBgDGH/jgD+/2AMXf+NAP7/UAxl/4UA2f9QDGf/igC3/1AMfv+DAJr/UAyc/4wAgP9QDMH/jAB2/1AM8P+NAGz/UAwhAI8AkABQDCEAigCIAFAM8P+MAH0AUAzB/5UAYwBQDJz/kgBGAFAMff+KACQAUAxp/4oA/v9QDGX/hwD+/z8Mbf+AANr/Pwxv/4kAuP8/DIb/igCc/z8Mov+MAIP/PwzG/48AeP8/DPT/iQBx/z8MJACPAIwAPwwkAIkAhAA/DPX/jAB6AD8Mxv+TAGAAPwyj/5EARAA/DIX/hwAjAD8Mcf+KAP7/Pwxt/4AA/v82DHH/gADa/zYMc/+KALn/NgyK/4wAnf82DKX/jQCE/zYMyf+MAHn/Ngz3/4wAgwA2DPf/jAB4ADYMyf+TAF8ANgym/40AQwA2DIj/hAAiADYMdf+LAP7/Ngxx/34A/v8uDHT/fgDa/y4Mdv+OALn/LgyN/4wAnf8uDKj/jACF/y4MzP+MAIIALgz6/38AeAAuDMz/lABeAC4Mqf+KAEMALgyL/4MAIgAuDHj/jgD+/y4MdP9+AP7/HQx6/3UA2v8dDH3/igC6/x0MlP+KAJ7/HQyu/4sAh/8dDNP/jQB3AB0M0v+NAF4AHQyv/4YAQgAdDJL/gQAiAB0Mf/+PAP7/HQx6/3cA/f8MDIH/egDa/wwMhv+DALr/DAyc/4oAnf8MDLT/gwCI/wwM2/+kAFwADAy2/4MAQQAMDJj/gwAhAAwMh/+MAP3/DAyB/3cA/f8EDIX/fgDa/wQMiv+AALr/BAyg/4gAnf8EDLf/gwBbAAQMuf+DAEEABAyc/4MAIAAEDIv/hwD9/wQMhf9+AP3//AuJ/4AA2v/8C47/hQC7//wLpP+GAJz//Au6/34AWgD8C7z/gQBAAPwLoP+FACAA/AuP/4kA/f/8C4n/fgD9/+0Lkf+DANv/7QuY/3sAu//tC6z/jQBAAO0LqP+GAB8A7QuY/4sA/f/tC5H/ggD9/+ULlv+HANv/5Que/3sAvP/lC7H/jQA/AOULrf+GAB8A5Que/40A/f/lC5b/hgD9/90Lm/+IANv/3Quj/40AHgDdC6P/jQD9/90Lm/+IAAAASA0QAJMAav/eDOD/YwBy/+IMz/9pAHr/5gy//3cAhP/qDLD/bQCP/+4Mo/9pAJr/8QyX/3oApv/0DI3/fQCz//YMhP9rAMD/+Ax8/3MAz//6DHb/WgDe//wMcv9wAO3//Axw/3UA/P/8DG//cAALAPwMcP9zABoA+wxy/3MAKgD6DHb/agA4APkMfP9nAEYA9gyE/24AUwD0DI3/VABeAPEMl/9rAGkA7gyj/18AdADqDLH/eQB9AOYMwP9qAIgA4gzQ/2YAkADeDOD/ewBb/7YM4/9aAGD/ugzQ/2YAYv+6DL7/aQBq/70Mrf9wAHj/wAye/2gAgf/FDI//eACP/8UMgv9wAJ7/xgx2/2oArv/HDGv/eQDD/8sMZP9tANb/zQxf/1QA6v/NDFv/YwD9/8oMWv9eABIAyQxb/3YAJgDKDF7/eAA4AMoMZP9nAEwAyQxs/3YAXQDGDHX/bQBtAMYMgP93AHoAxAyO/10AiQDDDJz/bACaALwMrP93AJ0Augy+/2sApQC4DND/ZwCuALcM4/94AE3/jgzq/3MAVv+RDNf/VgBT/44MxP9dAFf/kAyw/3MAaf+SDKH/aABz/5gMjP9+AH3/lQx6/4AAlP+WDG//dwCn/5UMY/9mAMP/nAxc/3MA2v+eDFL/ZwDy/50MUP92AAcAmAxQ/2wAHgCWDFH/cQA2AJkMUv98AE0AmgxV/3UAYACZDF//ZgB0AJUMZ/9zAIIAmAx2/2gAjACXDIf/WQCWAJcMmP9sAKQAjwyo/3sAoQCPDL//cgCrAI4M0/94ALUAkAzo/34AOP9lDPP/awA1/2gM3v9mADf/YgzK/2QANP9kDLL/fgBM/2MMov97AFT/awyK/4sAav9mDHn/jgB+/2YMZv+MAKD/ZAxl/4gAu/9tDFz/bgDW/3AMWP9xAO7/bgxG/3cACQBmDEn/XQAkAGQMPv9uAD0AaAxA/3oAUgBpDEr/dwBlAGoMVf93AHMAZAxm/4EAfABqDHr/cwCKAGoMiP9nAJ0AbAyW/38AvABiDKL/iwC8AGMMv/9/AM0AZAzY/48AxgBpDPT/igAr/z0M+/96ACn/QAzl/3oAOv82DND/dAA+/zcMuf+JAEr/NQyi/4MAZ/8/DJX/bABz/zcMfP92AIj/Ngxp/4AAmf8yDEv/ewC5/z4MSP9sANH/QQwx/4YA8P8+DDz/ewAJADQMOv95ACAAMQxF/3MANAA4DE3/fQBBADkMYv9zAFoAOgxc/4QAagA0DGn/kQCDADwMbv+AAIwAPAyG/3QArABADI//eADJADUMov99AMYAOAzD/24A0QA6DOD/gwDFAEIM/f+CAC3/HwwDAIAAMf8hDOv/eQBL/xUM2f9vAEn/FQzA/30ATf8TDKb/dABk/x0Mkf9uAHD/Ewx3/3MAf/8RDFr/gACb/w0MTf92ALX/Gww4/3gA0/8eDDb/XwDs/xsMLv+BAAQADgxI/3oAGwAKDED/jgAtABMMUf+FAD8AFAxc/3sAUgAWDGT/hwB0AA8MXP9+AIgAGgxr/4IAmwAaDID/cgCyACAMk/9sAMQAEwyv/3cAugAXDND/ZwC8ABsM6v90AMkAJQwDAHYARP/3CxcAcwBG//gL/v9pAFr/6Qvp/2UASP/oC83/aABI/+ULrv9tAF3/8QuU/2MAaP/kC3b/bACD/+ELZf9sAJz/2wtW/30At//sC0z/aADN//ALO/9uAOj/6wtL/1wA/v/cC07/ZwAWANgLPP9uADAA4gs5/3wASQDkC0X/fwBmAOcLTP9zAHQA3gts/3AAkwDsC3f/fACiAO0Lk/9yAK0A9Auu/2kAtADmC87/dACoAOsL6P9eAK8A8Qv//10ArAD+CxIAcQBu/88LJgBtAGT/0AsQAGUAaP+9C/j/XwBV/7wL2/9tAFn/twu8/28AaP/EC6D/bwCD/7ULj/9vAJz/sQuE/2wAsv+pC3z/aQDA/70LbP9iAM7/wgtU/2wA4/+8C0//cwD5/6oLSP9dABIApQtD/2YAKgCxC0//VQBHALQLVP9wAF8Atwtm/4AAZgCuC4v/bwCBAL4Lmf97AIsAwAuy/3EAjgDIC8z/YACYALgL4v9gAKkAwAv4/24AmwDHCwwAbACeANcLIABYAIH/pwsuAGgAdP+nCxgAVABy/5EL/P9MAHH/jwvf/1wAif+JC8n/RgCI/5cLrv9pAKL/hguk/2MApv+BC43/dQC0/3gLf/9iAMX/jgt4/2MA0f+TC2f/SQDj/4wLYP9aAPj/eAtk/0gADwByC1z/aAAmAIALZv9pADgAgwt7/2UAUQCIC4L/dwBbAH0Lm/9lAHIAkAuo/3cAgwCTC7v/bQB7AJ0L1P9JAJAAiwvl/1AAmACUC/r/bACGAJ4LDABjAIAAsAseAGgAkf/iDOv/UgCX/+cM3v9ZAJ3/6gzR/2UApP/uDMb/XACs//IMu/9ZALT/9gyy/2cAvf/4DKr/agDH//oMov9aANH//Ayc/2IA3P/+DJj/TQDn/wANlf9fAPL/AA2T/2MA/f8ADZL/XwAIAAANk/9hABQAAA2V/2MAHwD+DJj/WQAqAP0MnP9XADQA+gyi/14APQD4DKr/RgBGAPUMsv9aAE0A8gy7/1AAVgDuDMb/ZgBcAOoM0v9ZAGQA5gze/1UAawDiDOz/aACG/7oM7v9LAIr/vgzf/1cAi/++DND/WQCR/8EMw/9fAJv/xAy3/1gAov/JDKv/ZgCs/8kMof9eALj/ygyX/1kAw//LDI//ZgDT/88Miv9dAOH/0QyF/0cA7//RDIP/VAD+/84Mgf9QAA0AzQyC/2MAHADODIX/ZgAqAM4Miv9XADgAzQyQ/2MARQDKDJf/XABRAMoMoP9lAFoAyAyq/04AZQDHDLb/WwByAMAMwv9lAHQAvgzQ/1oAegC8DN//VwCBALwM7f9mAHz/kgzz/2IAgv+VDOT/SACA/5IM1f9OAIP/lAzG/2IAkP+WDLn/WACY/5wMqf9qAJ//mgyb/20AsP+aDJL/ZQC+/5kMif9VANP/oAyD/2IA5P+iDHz/VwD1/6EMev9jAAUAnAx6/1wAFgCaDHr/YAAoAJ4Me/9qADkAngx+/2MARwCeDIX/VwBWAJkMjP9iAGAAnAyY/1gAZwCbDKX/SwBvAJsMsv9cAHkAkwzA/2gAdwCTDNH/YAB/AJIM4f9mAIYAlAzy/2sAbP9qDPr/WgBq/2wM6v9VAGz/Zgza/1QAav9oDMf/awB7/2gMu/9pAIH/cAyn/3YAkf9qDJr/eACg/2oMi/93ALn/aAyK/3MAzf9xDIP/XgDh/3QMgP9fAPP/cgxy/2QABgBqDHT/TgAbAGgMa/9dAC0AbAxt/2cAPQBtDHX/ZQBLAG4Mfv9lAFUAaAyL/20AXABuDJv/YgBmAG4Mpv9XAHQAcAyw/2wAiwBmDLr/dgCLAGcM0f9rAJgAaAzl/3oAkgBtDPz/dQBj/0EMAQBnAGH/RAzw/2cAbv86DN//YwBw/zsMzf90AHn/Ogy7/3AAj/9DDLD/WwCY/zsMnP9kAKf/OgyN/2wAtP82DHb/aQDM/0IMc/9cAN7/Rgxh/3IA9P9CDGr/aAAHADgMaP9mABcANQxx/2IAJgA8DHf/agAwAD0MiP9gAEIAPgyD/3AATwA4DI3/ewBhAEAMkv9tAGgAQAyk/2MAfwBEDKv/ZgCUADkMuv9qAJIAPAzU/10AmwA+DOv/bwCSAEYMAgBuAGT/IwwHAG0AZ/8lDPT/ZgB6/xkM5v9eAHj/GQzS/2oAfP8XDL7/YwCM/yEMrf9dAJX/GAyY/2AAoP8VDIL/bQC1/xEMd/9jAMj/Hwxm/2YA3v8jDGX/UQDx/x8MXv9tAAMAEgx0/2cAFAAPDG3/eAAiABcMev9xAC4AGAyD/2gAPQAaDIn/cwBWABMMg/9rAGUAHgyP/24AcwAfDJ//YACEACQMrv9cAJEAFwzF/2UAiQAbDN//VwCMAB8M9P9jAJUAKQwHAGMAdf/7CxcAYAB2//wLAwBZAIX/7Qvy/1UAeP/sC9z/WAB4/+kLxP9cAIj/9Quw/1QAj//oC5j/XACj/+ULiv9cALb/3wt+/2oAyv/wC3b/WADa//QLaf9dAO7/7wt2/04A///gC3j/VwAQANwLaf9eACQA5gto/2kANgDoC3H/awBLAOsLdv9iAFYA4guQ/18AbQDwC5j/agB4APELrv9gAIAA+AvE/1kAhQDqC93/YwB8AO8L8v9QAIIA9QsEAE4AfwACDBMAXwCU/9MLIwBcAI3/1AsSAFUAkP/BC/7/UACC/8AL5/9cAIT/uwvP/14Aj//IC7j/XgCk/7kLrP9eALb/tQui/1wAxv+uC5z/WADR/8ELj/9SANv/xgt8/1wA6//AC3n/YQD7/64Lc/9OAA0AqQtv/1cAIAC1C3n/RwA0ALgLff9eAEYAuwuL/20ATACyC6j/XgBgAMILs/9oAGcAxAvH/18AagDNC9v/UQBwALwL7f9RAH0AxAv+/10AcwDLCw4AXAB1ANsLHgBKAKL/qwspAFgAmP+rCxcARwCX/5ULAQA/AJb/kwvr/00AqP+NC9n/OQCn/5sLxP9ZALr/igu8/1IAvf+FC6n/YwDI/3wLn/9SANT/kgua/1QA3f+XC4z/PgDr/5ALhv9LAPr/fAuK/zwACwB2C4P/WAAcAIQLi/9ZACkAhwuc/1UAPACMC6H/ZQBEAIELtf9VAFQAlAu//2QAYQCXC87/XABbAKEL4v89AGsAjwvv/0MAcACYCwAAXABjAKILDgBTAF8AtAsdAFgAWf+/DNH/fgBa/78M0P9+AFn/vwzR/3IAOP9hDPD/igA//2EM2v+IACz/YQzo/3kAPP8QDP7/gABD/xAM6P9+ADD/EAz2/3IAeP+5CxgAbQB4/7kLGABwAHj/uQsYAG8AWf+/DNH/egB4/7kLGABuAF3/wAy8/4IAXf/ADLz/ggBd/8AMvP91ACv/Wgzh/44AMv9aDMv/jAAf/1oM2P98AD7//Qvb/4QARf/9C8X/ggAy//0L0/91AHP/kAv7/3AAc/+QC/v/cwBy/5AL+/9zAF3/wAy8/34Ac/+QC/v/cgBn/8MMqv+GAGj/wwyp/4YAZ//DDKn/eQAw/1kMv/+TADf/WQyp/5EAJP9ZDLb/gABP//oLzv+JAFb/+gu4/4YARP/6C8X/eQBv/4oL3P9zAG//igvb/3cAbv+KC9v/dwBn/8MMqf+CAG//igvb/3UAdv/HDJn/dwB2/8cMmP93AHb/xwyZ/2wARv9hDJj/ggBN/2EMgv+AADr/YQyQ/3MARf/+C7v/eQBM//4Lpf93ADr//guy/2wAiv+aC8T/ZwCK/5oLxP9qAIr/mgvE/2oAdv/HDJn/cwCK/5oLxP9pAIb/ywyK/4kAh//LDIn/iQCG/8sMiv98AFr/YQyC/5YAYf9hDGz/lQBO/2EMev+DAFr/DgyY/4wAYf8ODIL/iQBO/w4MkP98AJH/rAuq/3YAkf+sC6r/egCR/6wLqv95AIb/ywyK/4UAkf+sC6r/eACV/8wMe/91AJX/zAx6/3QAlP/MDHr/agBy/10Mhf+AAHn/XQxv/34AZv9dDH3/cABz//wLZv93AHr//AtQ/3UAZ//8C17/agCo/44Lnv9lAKj/jgud/2gAqP+OC53/aACU/8wMev9yAKj/jgud/2cAqP/NDG7/hwCo/80Mbv+GAKj/zQxu/3oAhP9aDHX/lACL/1oMX/+SAHj/Wgxt/4IAmf/xC1b/iQCg//ELQP+HAI7/8QtN/3oAr/95C4X/cwCv/3kLhP93AK7/eQuF/3cAqP/NDG7/gwCv/3kLhf92ALz/0Axl/4AAvf/QDGT/gAC8/9AMZf90AK7/Xwxg/4wAtv9fDEr/iwCj/18MV/97AKb/+gtI/4IArv/6CzL/gACb//oLP/90AL7/hQt3/24Av/+FC3b/cgC+/4ULd/9yALz/0Axl/3wAvv+FC3f/cQDT/9MMYP+AANP/0wxg/4AA0//TDGD/cwDd/2YMWv+MAOT/ZgxE/4oA0f9mDFL/ewC7/w4MRf+CAML/Dgwv/4AAsP8ODD3/cwDP/6gLaf9uAM//qAtp/3EAzv+oC2n/cQDT/9MMYP97AM7/qAtp/3AA6P/TDF3/hwDo/9MMXP+HAOj/0wxc/3sA8f9lDEn/lAD4/2UMM/+SAOb/ZQxB/4IA5P8LDEv/igDr/wsMNf+HANj/CwxD/3sA4P+kC1r/dADg/6QLWv94AOD/pAta/3cA6P/TDFz/gwDg/6QLWv93AP7/0QxZ/3MA/v/RDFn/cwD9/9EMWf9pAP7/YAxO/34ABgBgDDj/fQDz/2AMRf9vAAwA8AtQ/3YAEwDwCzr/dAAAAPALR/9pAPj/gAtU/2QA+P+AC1P/ZwD4/4ALU/9nAP7/0QxZ/3EA+P+AC1P/ZgAUANAMWf+JABQA0AxZ/4kAFADQDFn/fAAcAFYMSv+WACMAVgw0/5UAEABWDEL/gwAhAPMLWf+MACgA8wtD/4kAFgDzC1D/fAATAHALUv92ABMAcAtS/3oAEgBwC1L/eQAUANAMWf+FABMAcAtS/3gAKgDRDF7/eAAqANEMXv94ACoA0Qxe/20AQgBeDFj/gwBJAF4MQv+CADYAXgxQ/3MALAD6C1X/egAzAPoLP/94ACEA+gtM/20ALACFC2L/aAAsAIULYv9rACwAhQti/2oAKgDRDF7/dAAsAIULYv9qAD4A0Axn/4YAPgDQDGf/hgA+ANAMZ/95AGMAYwxc/5IAagBjDEb/kABYAGMMU/+AAD8AAgxb/4gARwACDEX/hgA0AAIMU/95AEAAngt7/3MAQACeC3r/dwBAAJ4Le/92AD4A0Axn/4IAQACeC3r/dQBRAM4McP+CAFIAzgxw/4IAUQDODHD/dgBqAF4Ma/+OAHEAXgxV/40AXgBeDGL/fQBrAAAMY/+FAHIAAAxN/4IAXwAADFv/dgBcAJQLhf9wAF0AlAuE/3MAXACUC4T/cwBRAM4McP9+AFwAlAuE/3MAZgDMDHr/fQBnAMwMef99AGYAzAx6/3IAcwBaDHP/iQB6AFoMXf+HAGcAWgxq/3gAkwACDHj/gACaAAIMYv99AIcAAgxv/3IAcgCKC5n/bAByAIoLmP9vAHIAiguZ/28AZgDMDHr/egByAIoLmf9uAHYAywyI/4gAdgDLDIf/iAB2AMsMiP97AIoAXwyD/5UAkgBfDG3/kwB/AF8Mev+DAKAAAAyN/4sApwAADHf/iACUAAAMhf97AHAAjgu5/3UAcACOC7j/eQBwAI4Luf94AHYAywyI/4QAcACOC7n/dwCFAMkMmP9xAIUAyQyY/3EAhQDJDJj/ZgClAGIMov97AKwAYgyM/3oAmQBiDJr/bACuAAkMlf9zALUACQx//3EAowAJDI3/ZgCEAKYLzP9iAIQApgvM/2UAhACmC8z/ZACFAMkMmP9tAIQApgvM/2MAlADDDKr/iQCUAMMMqv+JAJMAwwyq/3sAwwBZDLb/lgDKAFkMoP+UALgAWQyt/4MAsgAMDLr/iwC6AAwMpP+JAKcADAyx/3sAjwClC+P/dQCPAKUL4v95AI4ApQvi/3kAkwDDDKr/hACPAKUL4v94AJwAwAy9/3sAnADADL3/ewCcAMAMvf9vAMAAWgzG/4YAxwBaDLD/hAC0AFoMvf92AMAABwzr/30AxwAHDNX/ewC1AAcM4v9vAJoAowv6/2oAmwCjC/r/bQCaAKML+v9tAJwAwAy9/3cAmgCjC/r/bACnAL0M0v+EAKcAvQzR/4MApwC9DNH/dwDYAFoM1/+QAN8AWgzB/44AzABaDM7/fwC4AAkMDgCGAL8ACQz4/4QArAAJDAUAdwCQAJwLEAByAJEAnAsPAHUAkACcCw8AdACnAL0M0f+AAJAAnAsPAHMAhv8BDSoAcgCG/wENKgBuAIb/AQ0pAG4Ahv8BDSkAcgCG/wENKgBoAIb/AQ0qAGYAbP/NDF4AdQBy/80MWwBoAHL/zQxKAHEAbP/NDEYAbgBk/80MUgBmAGb/zQxbAGcAT/+mDGQAeQBW/6YMXwBnAFb/pgxJAHQAT/+mDEQAcABE/6YMVABnAEj/pgxfAG4AWP9xDD4AewBg/3EMOQBrAGD/cQwgAHcAWP9xDBoAdwBL/3EMLABrAE//cQw5AHoAUf9KDE4AcwBa/0oMSQBmAFr/SgwwAHEAUf9KDCoAdABF/0oMPABlAEj/SgxJAHgAPP8VDGgAaABD/xUMZABlAEP/FQxOAGwAPP8VDEkAcQAx/xUMWQBlADT/FQxkAHQAUf/uC0YAYwBX/+4LQwBjAFf/7gsyAGsAUf/uCy4AbQBJ/+4LOgBmAEv/7gtDAHAAZP+6CzAAYABk/7oLMABfAGT/ugsvAG0AZP+6Cy8AZABk/7oLLwBoAGT/ugswAGgAhv8BDSoAbQBk/7oLLwBmAHb/BQ0iAHMAdv8FDSIAcgB2/wUNIgBoAEP/mAw/AHkARf+YDDYAcwBA/5gMOwBsACv/KwxUAG4ALf8rDEoAdwAp/ysMUABxAE//vgsoAGYAT/++CygAZwBP/74LKABjAHb/BQ0iAG8AT/++CygAZQBi//gMNgBqAGL/+Aw2AGoAYv/4DDYAYAAs/4sMTwBzACz/iwxMAGoAK/+LDE0AZQAu/x8MZABpAC7/HwxgAGUALf8fDGIAXAA9/7ILOwBYAD3/sgs7AGAAPf+yCzsAWQBi//gMNgBnAD3/sgs7AFsAhv8BDS8AgQCG/wENLwB9AIb/AQ0uAH0Ahv8BDS4AgQCG/wENLgB2AIb/AQ0vAHQAbP/LDCUAhgB4/8sMHwB2AHj/ywwBAIEAbP/LDPv/fABb/8sMEABzAGD/ywwfAHUAbP+iDBkAigB7/6IMEQB0AHv/ogzq/4QAbP+iDOL/fwBW/6IM/f90AFz/ogwRAH0ATv9sDEUAjQBg/2wMOwB6AGD/bAwPAIgATv9sDAUAiAA0/2wMJQB5ADz/bAw7AIsAPv9DDEUAggBQ/0MMOwB0AFD/QwwOAIAAPv9DDAUAhQAk/0MMJQBzACz/Qww7AIkAWP8NDBkAdgBo/w0MEQByAGj/DQzq/3sAWP8NDOL/gQBC/w0M/f9yAEn/DQwRAIUAV//kCyUAcABj/+QLHwBwAGP/5AsCAHoAV//kC/v/ewBG/+QLEABzAEv/5AsfAH8AZP+uCy8AbgBk/64LLwBsAGT/rgsuAHwAZP+uCy4AcgBk/64LLgB2AGT/rgsvAHYAhv8BDS8AfABk/64LLgBzAHb/BQ0nAIoAdv8FDScAigB2/wUNJwB9AF3/lAwLAJIAYf+UDPv/iwBY/5QMBQCCADv/JAwLAIUAPv8kDPv/kAA1/yQMBQCIAE//sgsnAHoAT/+yCycAewBP/7ILJwB3AHb/BQ0nAIYAT/+yCycAegBi//gMOwB4AGL/+Aw6AHgAYv/4DDsAbgBH/4gMGACDAEf/iAwTAHoARf+IDBYAcwA9/xcMGAB4AD3/FwwSAHMAO/8XDBYAaAA9/6YLOgBjAD3/pgs6AG0APf+mCzoAZQBi//gMOwB1AD3/pgs6AGcAhv8BDdb/fwCG/wEN1v97AIb/AQ3V/3sAhv8BDdX/fwCG/wEN1f9zAIb/AQ3W/3IAeP/LDPn/gwCH/8sM8v9zAIf/ywzP/38AeP/LDMj/ewBk/8sM4P9yAGr/ywzy/3MAX/+jDB8AhwBy/6MMFQBzAHL/owzo/4IAX/+jDN//fQBE/6MM//9zAEz/owwVAHsAVP9sDAgAiwBq/2wM/P94AGr/bAzI/4YAVP9sDL3/hgA1/2wM4v93AD7/bAz8/4kAYf9EDPj/gAB4/0QM7f9zAHj/RAy4/34AYf9EDK3/ggBC/0QM0v9xAEv/RAzt/4cAS/8ODBoAdABe/w4MEQBwAF7/Dgzj/3gAS/8ODNr/fwAw/w4M+v9wADj/DgwRAIMAUP/mCxEAbgBe/+YLCQBuAF7/5gvn/3gAUP/mC+D/egA8/+YL+P9yAEL/5gsJAH0AZP+wC9D/bABk/7AL0P9qAGT/sAvP/3oAZP+wC8//bwBk/7ALz/90AGT/sAvQ/3QAhv8BDdX/egBk/7ALz/9yAHb/BQ3O/2wAdv8FDc7/bAB2/wUNzv9jAEb/lAz//3IASv+UDOz/bQA//5QM+P9mAEX/JAzq/2gASv8kDNj/cAA+/yQM4/9rAE//tAvI/2AAT/+0C8j/YgBP/7QLyP9eAHb/BQ3O/2kAT/+0C8j/YABi//gM4f92AGL/+Azh/3YAYv/4DOH/bAAv/4gMDACAAC//iAwFAHcALf+IDAgAcQBI/xgM9/92AEj/GAzw/3EARf8YDPT/ZgA9/6gL2/9iAD3/qAvb/2sAPf+oC9v/YwBi//gM4f9zAD3/qAvb/2UAhv8BDcP/cwCG/wENwv9vAIb/AQ3C/28Ahv8BDcL/cwCG/wENwv9pAIb/AQ3C/2gAbv/MDOL/dwB6/8wM3P9pAHr/zAy+/3MAbv/MDLj/bwBd/8wMzf9oAGL/zAzc/2kAav+lDMf/ewB5/6UMv/9oAHn/pQyY/3YAav+lDJD/cgBT/6UMrP9oAFr/pQy//3AAaf9wDNT/fQB7/3AMy/9tAHv/cAye/3kAaf9wDJX/eQBP/3AMtf9sAFf/cAzL/3wATf9JDPD/dABg/0kM5v9oAGD/SQy6/3IATf9JDLD/dgA0/0kM0P9nADv/SQzm/3sAVv8UDM//agBm/xQMx/9mAGb/FAyh/20AVv8UDJn/cwBA/xQMtP9mAEf/FAzH/3cAYP/tC7n/ZABs/+0Ls/9lAGz/7QuW/20AYP/tC4//bgBQ/+0LpP9oAFX/7Quz/3IAZP+5C8z/YwBk/7kLzP9gAGT/uQvM/24AZP+5C8z/ZgBk/7kLzP9qAGT/uQvM/2oAhv8BDcL/bgBk/7kLzP9nAHb/BQ27/4cAdv8FDbr/hwB2/wUNu/97AGf/lwyl/48Aav+XDJX/iABh/5cMn/9/ADf/KgzI/4IAO/8qDLn/jQAy/yoMwv+GAE//vQvE/3gAT/+9C8T/egBP/70LxP91AHb/BQ27/4MAT/+9C8T/dwBi//gMzv9rAGL/+AzO/2sAYv/4DM7/YwBQ/4sMs/90AFD/iwyt/2wATv+LDLD/ZgA5/x4M1v9rADn/HgzQ/2YAN/8eDNP/XQA9/7AL2P9ZAD3/sAvY/2IAPf+wC9j/WgBi//gMzv9oAD3/sAvY/10Ahv8BDZb/iQCG/wENlf+EAIb/AQ2V/4QAhv8BDZX/iQCG/wENlf98AIb/AQ2V/3sAfv/KDIP/jgCE/8oMf/98AIT/ygxu/4kAfv/KDGr/gwB2/8oMd/97AHj/ygx//3wAdf+gDKH/kgB9/6AMnP97AH3/oAyG/4wAdf+gDIL/hgBr/6AMkf97AG7/oAyc/4QAVf9pDLD/lQBd/2kMq/+AAF3/aQyR/5AAVf9pDIz/kABI/2kMnv+AAEz/aQyr/5MAYv9ADJL/igBq/0AMjP97AGr/QAxy/4cAYv9ADG3/jABW/0AMf/96AFn/QAyM/5EAYv8IDJj/fQBp/wgMk/94AGn/CAx9/4IAYv8IDHj/iQBX/wgMiP94AFr/CAyT/40AVv/fC7H/dgBc/98Lrv93AFz/3wuc/4EAVv/fC5n/gwBO/98Lpf97AFD/3wuu/4YAZP+oC4r/cwBk/6gLiv9yAGT/qAuJ/4MAZP+oC4n/eABk/6gLiv99AGT/qAuK/30Ahv8BDZX/gwBk/6gLiv96AHb/BQ2O/3gAdv8FDY3/eAB2/wUNjv9tAFn/kgyf/34AW/+SDJb/eABW/5IMm/9xAFj/Hwx3/3MAWv8fDG7/fQBW/x8Mc/92AE//rAuC/2oAT/+sC4L/bABP/6wLgv9oAHb/BQ2O/3QAT/+sC4L/agBi//gMof9/AGL/+Ayh/38AYv/4DKH/dABD/4YMr/+LAEP/hgys/4AAQv+GDK7/eQBb/xMMh/9+AFv/EwyE/3oAWv8TDIX/bgA9/6ALlv9pAD3/oAuW/3MAPf+gC5b/agBi//gMof97AD3/oAuW/20AegABDTgAbgB6AAENNwBrAHoAAQ03AGsAegABDTcAbgB6AAENNwBlAHoAAQ03AGMAmQDNDGYAcgCfAM0MYgBlAJ8AzQxRAG4AmQDNDE4AagCRAM0MWgBjAJMAzQxiAGUArQCmDFMAdQC0AKYMTgBkALQApgw4AHEArQCmDDMAbACiAKYMQwBjAKUApgxOAGsApAByDEIAeACtAHIMPABoAK0AcgwiAHMApAByDB0AcwCYAHIMLwBoAJwAcgw8AHYAugBLDGAAbwDDAEsMWgBjAMMASwxBAG0AugBLDDsAcQCuAEsMTgBjALIASwxaAHQAwAAXDFwAZQDIABcMVwBiAMgAFwxBAGkAwAAXDDwAbgC2ABcMTABiALkAFwxXAHIAqgDwCzgAYACwAPALNQBgALAA8AskAGgAqgDwCyAAagCiAPALLABjAKQA8As1AGwAnAC8C0IAXgCcALwLQgBdAJwAvAtCAGoAnAC8C0EAYgCcALwLQgBlAJwAvAtCAGUAegABDTcAagCcALwLQgBjAIoABQ0/AH4AigAFDT8AfgCKAAUNPwBzALEAmAw+AIYAswCYDDQAfwCvAJgMOgB3ANsALAxlAHoA3AAsDFwAgwDYACwMYQB9ALEAwAtKAHAAsQDAC0kAcgCxAMALSQBuAIoABQ0/AHsAsQDAC0kAcACeAPgMQwBmAJ4A+AxDAGYAngD4DEMAXgDIAIwMPwBvAMgAjAw7AGcAxwCMDD0AYgDYACAMZgBmANgAIAxiAGIA1wAgDGQAWQDDALQLTgBVAMMAtAtOAF0AwwC0C04AVwCeAPgMQwBjAMMAtAtOAFkAegABDSsAiAB6AAENKwCDAHoAAQ0rAIMAegABDSoAiAB6AAENKwB8AHoAAQ0rAHsAjgDKDBYAjQCaAMoMEAB8AJoAygzy/4gAjgDKDOz/gwB+AMoMAQB6AIMAygwQAHsAkwChDCMAkQCjAKEMGwB7AKMAoQz0/4wAkwChDOz/hgB9AKEMCAB7AIQAoQwbAIQAvABpDEsAlQDOAGkMQgCAAM4AaQwVAJAAvABpDAwAjwCiAGkMKwCAAKoAaQxCAJMAuwBADDUAigDNAEAMKwB7AM0AQAz//4cAuwBADPX/jAChAEAMFQB5AKgAQAwrAJEApwAJDBwAfAC2AAkMFAB4ALYACQzu/4EApwAJDOb/iACRAAkMAQB4AJcACQwUAIwArwDfCzcAdQC6AN8LMQB2ALoA3wsUAIAArwDfCw0AggCeAN8LIgB6AKMA3wsxAIYAnACpCyMAcwCcAKkLIwByAJwAqQsiAIMAnACpCyIAdwCcAKkLIwB9AJwAqQsjAHwAegABDSsAggCcAKkLIwB6AIoABQ0zAIIAigAFDTIAggCKAAUNMgB2AKwAkgwsAIoArwCSDBwAgwCmAJIMJgB7ALsAIAwPAH4AvgAgDP//iAC1ACAMCQCBALEArQsqAHMAsQCtCyoAdQCxAK0LKgBxAIoABQ0yAH4AsQCtCyoAcwCeAPgMNwB/AJ4A+Aw3AH8AngD4DDcAcwDCAIYMKgCKAMIAhgwkAIAAwACGDCgAeQC4ABQMDgB+ALgAFAwIAHkAtgAUDAsAbgDDAKALLwBpAMMAoAsvAHMAwwCgCy8AagCeAPgMNwB7AMMAoAsvAGwAegABDc//dAB6AAENzv9xAHoAAQ3O/3EAegABDc7/dAB6AAENzv9qAHoAAQ3O/2kAjADMDAsAeQCaAMwMBABqAJoAzAzh/3QAjADMDNr/cQB4AMwM8/9pAH4AzAwEAGoApwClDB4AfAC6AKUMFABpALoApQzn/3cApwClDN7/cwCNAKUM/v9pAJQApQwUAHEAoABwDPr/fwC2AHAM7/9uALYAcAy6/3sAoABwDK//ewCBAHAM1f9tAIoAcAzv/30AoABIDAIAdQC3AEgM9/9pALcASAzC/3MAoABIDLf/eACBAEgM3P9oAIoASAz3/3sAuwAUDCAAawDOABQMFwBnAM4AFAzp/24AuwAUDOD/dACgABQMAABnAKgAFAwXAHgAqwDsC///ZQC6AOwL+P9mALoA7AvV/24AqwDsC87/cACXAOwL5/9pAJ0A7Av4/3MAnAC4C9H/YwCcALgL0f9iAJwAuAvR/3AAnAC4C9D/ZwCcALgL0f9rAJwAuAvR/2sAegABDc7/cACcALgL0f9oAIoABQ3W/28AigAFDdb/bwCKAAUN1v9lALYAlwwAAHUAugCXDO3/cACvAJcM+f9pAMYAKgwKAGsAywAqDPj/cwDAACoMAwBuALEAvAvZ/2MAsQC8C9j/ZACxALwL2P9hAIoABQ3W/2wAsQC8C9j/YwCeAPgM2v9sAJ4A+Aza/2wAngD4DNr/YwDMAIsM/f91AMwAiwz2/20AygCLDPr/ZwDEAB4MCABsAMQAHgwBAGgAwQAeDAQAXgDDALAL3f9aAMMAsAvd/2MAwwCwC93/WwCeAPgM2v9qAMMAsAvd/10AegABDdL/fgB6AAEN0v96AHoAAQ3S/3oAegABDdL/fgB6AAEN0v9zAHoAAQ3S/3EAkADLDNL/ggCcAMsMzP9zAJwAywyu/30AkADLDKj/eQB/AMsMvf9xAIQAywzM/3IAjQCjDL7/hgCdAKMMtv9yAJ0AowyQ/4AAjQCjDIj/ewB3AKMMo/9xAH4Aowy2/3oAogBtDOb/iQC0AG0M3P92ALQAbQyw/4QAogBtDKb/hACIAG0Mxv92AJAAbQzc/4cAtwBFDO7/fwDJAEUM5f9xAMkARQy4/3wAtwBFDK//gQCeAEUMz/9wAKUARQzl/4YAoAAPDMH/cwCwAA8Muf9vALAADwyS/3cAoAAPDIr/fQCKAA8Mpv9uAJEADwy5/4EAogDmC8X/bQCtAOYLv/9tAK0A5guh/3cAogDmC5v/eACRAOYLsP9xAJYA5gu//3sAnACxC9X/awCcALEL1f9pAJwAsQvV/3kAnACxC9T/bgCcALEL1f9zAJwAsQvV/3MAegABDdL/eACcALEL1f9wAIoABQ3a/4sAigAFDdr/igCKAAUN2v9+AJcAlQy7/5MAmgCVDKv/jACRAJUMtf+CAL8AJQzG/4YAwwAlDLb/kAC5ACUMwP+JALEAtQvd/3sAsQC1C9z/fACxALUL3f94AIoABQ3a/4YAsQC1C93/ewCeAPgM3v91AJ4A+Aze/3UAngD4DN7/awCtAIgMuf9/AK0AiAy0/3YAqwCIDLb/bwC9ABkMxP90AL0AGQy//28AugAZDML/ZQDDAKkL4f9gAMMAqQvh/2oAwwCpC+H/YgCeAPgM3v9yAMMAqQvh/2QAegABDYL/ggB6AAENgf9+AHoAAQ2B/34AegABDYH/ggB6AAENgf93AHoAAQ2B/3UAgQDLDIz/hwCHAMsMif93AIcAywx4/4IAgQDLDHT/fgB5AMsMgP91AHsAywyJ/3cAlQCiDLH/jACcAKIMrf92AJwAogyW/4YAlQCiDJL/gACKAKIMov92AI0Aogyt/34ApABrDKH/jgCtAGsMm/97AK0AawyC/4oApABrDHz/iQCYAGsMjv97AJwAawyb/4wAlABDDIr/gwCdAEMMhf91AJ0AQwxr/4IAlABDDGb/hgCIAEMMeP90AIwAQwyF/4sAqAAMDKr/dwCwAAwMpv9zALAADAyQ/3sAqAAMDIv/ggCeAAwMm/9zAKEADAym/4YAqwDjC67/cQCxAOMLq/9yALEA4wua/3sAqwDjC5b/fQCjAOMLov90AKUA4wur/4AAnACtC3n/bgCcAK0Lef9tAJwArQt4/30AnACtC3j/cwCcAK0Lef93AJwArQt5/3cAegABDYH/fQCcAK0Lef90AIoABQ2J/24AigAFDYn/bgCKAAUNif9jAK8Akwyx/3MAsACTDKj/bgCsAJMMrv9nAK0AIwyU/2oArgAjDIv/cgCqACMMkP9sALEAsQuA/2IAsQCxC4D/YwCxALELgP9gAIoABQ2J/2oAsQCxC4D/YgCeAPgMjf96AJ4A+AyN/3oAngD4DI3/bwDFAIcMsv+EAMUAhwyv/3sAxACHDLD/cwCqABcMlf95AKoAFwyR/3MAqQAXDJP/aQDDAKULhf9kAMMApQuF/24AwwClC4X/ZgCeAPgMjf92AMMApQuF/2gAMQABAAAAMQAyAAEAMgACAAEAMgAzAAIAMwADAAIAMwA0AAMANAAEAAMANAA1AAQANQAFAAQANQA2AAUANgAGAAUANgA3AAYANwAHAAYANwA4AAcAOAAIAAcAOAA5AAgAOQAJAAgAOQA6AAkAOgAKAAkAOgA7AAoAOwALAAoAOwA8AAsAPAAMAAsAPAA9AAwAPQANAAwAPQA+AA0APgAOAA0APgA/AA4APwAPAA4APwBAAA8AQAAQAA8AQABBABAAQQARABAAQQBCABEAQgASABEAQgBDABIAQwATABIAQwBEABMARAAUABMARABFABQARQAVABQARQBGABUARgAWABUARgBHABYARwAXABYARwBIABcASAAYABcASABJABgASQAZABgASQBKABkASgAaABkASgBLABoASwAbABoASwBMABsATAAcABsATABNABwATQAdABwATQBOAB0ATgAeAB0ATgBPAB4ATwAfAB4ATwBQAB8AUAAgAB8AUABRACAAUQAhACAAUQBSACEAUgAiACEAUgBTACIAUwAjACIAUwBUACMAVAAkACMAVABVACQAVQAlACQAVQBWACUAVgAmACUAVgBXACYAVwAnACYAVwBYACcAWAAoACcAWABZACgAWQApACgAWQBaACkAWgAqACkAWgBbACoAWwArACoAWwBcACsAXAAsACsAXABdACwAXQAtACwAXQBeAC0AXgAuAC0AXgBfAC4AXwAvAC4AXwBgAC8AYAAwAC8AYABhADAAYgAyADEAYgBjADIAYwAzADIAYwBkADMAZAA0ADMAZABlADQAZQA1ADQAZQBmADUAZgA2ADUAZgBnADYAZwA3ADYAZwBoADcAaAA4ADcAaABpADgAaQA5ADgAaQBqADkAagA6ADkAagBrADoAawA7ADoAawBsADsAbAA8ADsAbABtADwAbQA9ADwAbQBuAD0AbgA+AD0AbgBvAD4AbwA/AD4AbwBwAD8AcABAAD8AcABxAEAAcQBBAEAAcQByAEEAcgBCAEEAcgBzAEIAcwBDAEIAcwB0AEMAdABEAEMAdAB1AEQAdQBFAEQAdQB2AEUAdgBGAEUAdgB3AEYAdwBHAEYAdwB4AEcAeABIAEcAeAB5AEgAeQBJAEgAeQB6AEkAegBKAEkAegB7AEoAewBLAEoAewB8AEsAfABMAEsAfAB9AEwAfQBNAEwAfQB+AE0AfgBOAE0AfgB/AE4AfwBPAE4AfwCAAE8AgABQAE8AgACBAFAAgQBRAFAAgQCCAFEAggBSAFEAggCDAFIAgwBTAFIAgwCEAFMAhABUAFMAhACFAFQAhQBVAFQAhQCGAFUAhgBWAFUAhgCHAFYAhwBXAFYAhwCIAFcAiABYAFcAiACJAFgAiQBZAFgAiQCKAFkAigBaAFkAigCLAFoAiwBbAFoAiwCMAFsAjABcAFsAjACNAFwAjQBdAFwAjQCOAF0AjgBeAF0AjgCPAF4AjwBfAF4AjwCQAF8AkABgAF8AkACRAGAAkQBhAGAAkQCSAGEAkwBjAGIAkwCUAGMAlABkAGMAlACVAGQAlQBlAGQAlQCWAGUAlgBmAGUAlgCXAGYAlwBnAGYAlwCYAGcAmABoAGcAmACZAGgAmQBpAGgAmQCaAGkAmgBqAGkAmgCbAGoAmwBrAGoAmwCcAGsAnABsAGsAnACdAGwAnQBtAGwAnQCeAG0AngBuAG0AngCfAG4AnwBvAG4AnwCgAG8AoABwAG8AoAChAHAAoQBxAHAAoQCiAHEAogByAHEAogCjAHIAowBzAHIAowCkAHMApAB0AHMApAClAHQApQB1AHQApQCmAHUApgB2AHUApgCnAHYApwB3AHYApwCoAHcAqAB4AHcAqACpAHgAqQB5AHgAqQCqAHkAqgB6AHkAqgCrAHoAqwB7AHoAqwCsAHsArAB8AHsArACtAHwArQB9AHwArQCuAH0ArgB+AH0ArgCvAH4ArwB/AH4ArwCwAH8AsACAAH8AsACxAIAAsQCBAIAAsQCyAIEAsgCCAIEAsgCzAIIAswCDAIIAswC0AIMAtACEAIMAtAC1AIQAtQCFAIQAtQC2AIUAtgCGAIUAtgC3AIYAtwCHAIYAtwC4AIcAuACIAIcAuAC5AIgAuQCJAIgAuQC6AIkAugCKAIkAugC7AIoAuwCLAIoAuwC8AIsAvACMAIsAvAC9AIwAvQCNAIwAvQC+AI0AvgCOAI0AvgC/AI4AvwCPAI4AvwDAAI8AwACQAI8AwADBAJAAwQCRAJAAwQDCAJEAwgCSAJEAwgDDAJIAxACUAJMAxADFAJQAxQCVAJQAxQDGAJUAxgCWAJUAxgDHAJYAxwCXAJYAxwDIAJcAyACYAJcAyADJAJgAyQCZAJgAyQDKAJkAygCaAJkAygDLAJoAywCbAJoAywDMAJsAzACcAJsAzADNAJwAzQCdAJwAzQDOAJ0AzgCeAJ0AzgDPAJ4AzwCfAJ4AzwDQAJ8A0ACgAJ8A0ADRAKAA0QChAKAA0QDSAKEA0gCiAKEA0gDTAKIA0wCjAKIA0wDUAKMA1ACkAKMA1ADVAKQA1QClAKQA1QDWAKUA1gCmAKUA1gDXAKYA1wCnAKYA1wDYAKcA2ACoAKcA2ADZAKgA2QCpAKgA2QDaAKkA2gCqAKkA2gDbAKoA2wCrAKoA2wDcAKsA3ACsAKsA3ADdAKwA3QCtAKwA3QDeAK0A3gCuAK0A3gDfAK4A3wCvAK4A3wDgAK8A4ACwAK8A4ADhALAA4QCxALAA4QDiALEA4gCyALEA4gDjALIA4wCzALIA4wDkALMA5AC0ALMA5ADlALQA5QC1ALQA5QDmALUA5gC2ALUA5gDnALYA5wC3ALYA5wDoALcA6AC4ALcA6ADpALgA6QC5ALgA6QDqALkA6gC6ALkA6gDrALoA6wC7ALoA6wDsALsA7AC8ALsA7ADtALwA7QC9ALwA7QDuAL0A7gC+AL0A7gDvAL4A7wC/AL4A7wDwAL8A8ADAAL8A8ADxAMAA8QDBAMAA8QDyAMEA8gDCAMEA8gDzAMIA8wDDAMIA8wD0AMMA9QDFAMQA9QD2AMUA9gDGAMUA9gD3AMYA9wDHAMYA9wD4AMcA+ADIAMcA+AD5AMgA+QDJAMgA+QD6AMkA+gDKAMkA+gD7AMoA+wDLAMoA+wD8AMsA/ADMAMsA/AD9AMwA/QDNAMwA/QD+AM0A/gDOAM0A/gD/AM4A/wDPAM4A/wAAAc8AAAHQAM8AAAEBAdAAAQHRANAAAQECAdEAAgHSANEAAgEDAdIAAwHTANIAAwEEAdMABAHUANMABAEFAdQABQHVANQABQEGAdUABgHWANUABgEHAdYABwHXANYABwEIAdcACAHYANcACAEJAdgACQHZANgACQEKAdkACgHaANkACgELAdoACwHbANoACwEMAdsADAHcANsADAENAdwADQHdANwADQEOAd0ADgHeAN0ADgEPAd4ADwHfAN4ADwEQAd8AEAHgAN8AEAERAeAAEQHhAOAAEQESAeEAEgHiAOEAEgETAeIAEwHjAOIAEwEUAeMAFAHkAOMAFAEVAeQAFQHlAOQAFQEWAeUAFgHmAOUAFgEXAeYAFwHnAOYAFwEYAecAGAHoAOcAGAEZAegAGQHpAOgAGQEaAekAGgHqAOkAGgEbAeoAGwHrAOoAGwEcAesAHAHsAOsAHAEdAewAHQHtAOwAHQEeAe0AHgHuAO0AHgEfAe4AHwHvAO4AHwEgAe8AIAHwAO8AIAEhAfAAIQHxAPAAIQEiAfEAIgHyAPEAIgEjAfIAIwHzAPIAIwEkAfMAJAH0APMAJAElAfQAJgH2APUAJgEnAfYAJwH3APYAJwEoAfcAKAH4APcAKAEpAfgAKQH5APgAKQEqAfkAKgH6APkAKgErAfoAKwH7APoAKwEsAfsALAH8APsALAEtAfwALQH9APwALQEuAf0ALgH+AP0ALgEvAf4ALwH/AP4ALwEwAf8AMAEAAf8AMAExAQABMQEBAQABMQEyAQEBMgECAQEBMgEzAQIBMwEDAQIBMwE0AQMBNAEEAQMBNAE1AQQBNQEFAQQBNQE2AQUBNgEGAQUBNgE3AQYBNwEHAQYBNwE4AQcBOAEIAQcBOQEVARQBOQE6ARUBOgEWARUBOgE7ARYBOwEXARYBOwE8ARcBPAEYARcBPAE9ARgBPQEZARgBPQE+ARkBPgEaARkBPgE/ARoBPwEbARoBPwFAARsBQAEcARsBQAFBARwBQQEdARwBQQFCAR0BQgEeAR0BQgFDAR4BQwEfAR4BQwFEAR8BRAEgAR8BRAFFASABRQEhASABRQFGASEBRgEiASEBRgFHASIBRwEjASIBRwFIASMBSAEkASMBSAFJASQBSQElASQBSQFKASUBSwEnASYBSwFMAScBTAEoAScBTAFNASgBTQEpASgBTQFOASkBTgEqASkBTgFPASoBTwErASoBTwFQASsBUAEsASsBUAFRASwBUQEtASwBUQFSAS0BUgEuAS0BUgFTAS4BUwEvAS4BUwFUAS8BVAEwAS8BVAFVATABVQExATABVQFWATEBVgEyATEBVgFXATIBVwEzATIBVwFYATMBWAE0ATMBWAFZATQBWQE1ATQBWQFaATUBWgE2ATUBWwE4ATcBXAE8ATsBXAFdATwBXQE9ATwBXQFeAT0BXgE+AT0BXgFfAT4BXwE/AT4BXwFgAT8BYAFAAT8BYAFhAUABYQFBAUABYQFiAUEBYgFCAUEBYgFjAUIBYwFDAUIBYwFkAUMBZAFEAUMBZAFlAUQBZQFFAUQBZQFmAUUBZgFGAUUBZgFnAUYBZwFHAUYBZwFoAUcBaAFIAUcBaAFpAUgBaQFJAUgBaQFqAUkBagFKAUkBagFrAUoBbAFMAUsBbAFtAUwBbQFNAUwBbQFuAU0BbgFOAU0BbgFvAU4BbwFPAU4BbwFwAU8BcAFQAU8BcAFxAVABcQFRAVABcQFyAVEBcgFSAVEBcgFzAVIBcwFTAVIBcwF0AVMBdAFUAVMBdAF1AVQBdQFVAVQBdQF2AVUBdgFWAVUBdgF3AVYBdwFXAVYBdwF4AVcBeAFYAVcBeAF5AVgBeQFZAVgBeQF6AVkBegFaAVkBegF7AVoBfAFhAWABfAF9AWEBfQFiAWEBfQF+AWIBfgFjAWIBfgF/AWMBfwFkAWMBfwGAAWQBgAFlAWQBgAGBAWUBgQFmAWUBgQGCAWYBggFnAWYBggGDAWcBgwFoAWcBgwGEAWgBhAFpAWgBhAGFAWkBhQFqAWkBhQGGAWoBhgFrAWoBhgGHAWsBiAFtAWwBiAGJAW0BiQFuAW0BiQGKAW4BigFvAW4BigGLAW8BiwFwAW8BiwGMAXABjAFxAXABjAGNAXEBjQFyAXEBjQGOAXIBjgFzAXIBjgGPAXMBjwF0AXMBkAGBAYABkAGRAYEBkQGCAYEBkQGSAYIBkgGDAYIBkgGTAYMBkwGEAYMBkwGUAYQBlAGFAYQBlAGVAYUBlQGGAYUBlQGWAYYBlgGHAYYBlgGXAYcBmAGJAYgBmAGZAYkBmQGKAYkBmQGaAYoBmgGLAYoBmgGbAYsBmwGMAYsBmwGcAYwBnAGNAYwBnAGdAY0BnQGOAY0BnQGeAY4BngGPAY4BngGfAY8BoAGRAZABoAGhAZEBoQGSAZEBoQGiAZIBogGTAZIBogGjAZMBowGUAZMBowGkAZQBpAGVAZQBpAGlAZUBpQGWAZUBpQGmAZYBpgGXAZYBpgGnAZcBqAGZAZgBqAGpAZkBqQGaAZkBqQGqAZoBqgGbAZoBqgGrAZsBqwGcAZsBqwGsAZwBrAGdAZwBrAGtAZ0BrQGeAZ0BrQGuAZ4BrgGfAZ4BrwGiAaEBrwGwAaIBsAGjAaIBsAGxAaMBsQGkAaMBsQGyAaQBsgGlAaQBsgGzAaUBswGmAaUBswG0AaYBtAGnAaYBtAG1AacBtgGpAagBtgG3AakBtwGqAakBtwG4AaoBuAGrAaoBuAG5AasBuQGsAasBuQG6AawBugGtAawBugG7Aa0BuwGuAa0BuwG8Aa4BvQGwAa8BvQG+AbABvgGxAbABvgG/AbEBvwGyAbEBvwHAAbIBwAGzAbIBwAHBAbMBwQG0AbMBwQHCAbQBwgG1AbQBwgHDAbUBxAG3AbYBxAHFAbcBxQG4AbcBxQHGAbgBxgG5AbgBxgHHAbkBxwG6AbkBxwHIAboByAG7AboByAHJAbsByQG8AbsBygG/Ab4BygHLAb8BywHAAb8BywHMAcABzAHBAcABzAHNAcEBzQHCAcEBzQHOAcIBzgHDAcIBzgHPAcMB0AHFAcQB0AHRAcUB0QHGAcUB0QHSAcYB0gHHAcYB0gHTAccB0wHIAccB0wHUAcgB1AHJAcgB1QHLAcoB1QHWAcsB1gHMAcsB1gHXAcwB1wHNAcwB1wHYAc0B2AHOAc0B2AHZAc4B2QHPAc4B2QHaAc8B2wHRAdAB2wHcAdEB3AHSAdEB3AHdAdIB3QHTAdIB3QHeAdMB3gHUAdMB3gHfAdQB4AHXAdYB4AHhAdcB4QHYAdcB4QHiAdgB4gHZAdgB4gHjAdkB4wHaAdkB4wHkAdoB5QHcAdsB5QHmAdwB5gHdAdwB5gHnAd0B5wHeAd0B5wHoAd4B6AHfAd4B6AHpAd8B6gHiAeEB6gHrAeIB6wHjAeIB6wHsAeMB7AHkAeMB7AHtAeQB7gHmAeUB7gHvAeYB7wHnAeYB7wHwAecB8AHoAecB8AHxAegB8QHpAegB8gHrAeoB8gHzAesB8wHsAesB8wH0AewB9AHtAewB9AH1Ae0B9gHvAe4B9gH3Ae8B9wHwAe8B9wH4AfAB+AHxAfAB+AH5AfEB+gHzAfIB+gH7AfMB+wH0AfMB+wH8AfQB/AH1AfQB/AH9AfUB/gH3AfYB/gH/AfcB/wH4AfcB/wEAAvgBAAL5AfgBAQL8AfsBAQICAvwBAgL9AfwBAgIDAv0BBAL/Af4BBAIFAv8BBQIAAv8BBQIGAgACBwICAgECBwIIAgICCAIDAgICCAIJAgMCCgIFAgQCCgILAgUCCwIGAgUCDAIJAggCDAINAgkCDgIAAAEADgIBAAIADgICAAMADgIDAAQADgIEAAUADgIFAAYADgIGAAcADgIHAAgADgIIAAkADgIJAAoADgIKAAsADgILAAwADgIMAA0ADgINAA4ADgIOAA8ADgIPABAADgIQABEADgIRABIADgISABMADgITABQADgIUABUADgIVABYADgIWABcADgIXABgADgIYABkADgIZABoADgIaABsADgIbABwADgIcAB0ADgIdAB4ADgIeAB8ADgIfACAADgIgACEADgIhACIADgIiACMADgIjACQADgIkACUADgIlACYADgImACcADgInACgADgIoACkADgIpACoADgIqACsADgIrACwADgIsAC0ADgItAC4ADgIuAC8ADgIvADAADwIQAigCEAIpAigCEAIRAikCEQIqAikCEQISAioCEgIrAioCEgITAisCEwIsAisCEwIUAiwCFAItAiwCFAIVAi0CFQIuAi0CFQIWAi4CFgIvAi4CFgIXAi8CFwIwAi8CFwIYAjACGAIxAjACGAIZAjECGQIyAjECGQIaAjICGgIzAjICGgIbAjMCGwI0AjMCGwIcAjQCHAI1AjQCHAIdAjUCHQI2AjUCHQIeAjYCHgI3AjYCHgIfAjcCHwI4AjcCHwIgAjgCIAI5AjgCIAIhAjkCIQI6AjkCIQIiAjoCIgI7AjoCIgIjAjsCIwI8AjsCIwIkAjwCJAI9AjwCJAIlAj0CJQI+Aj0CJQImAj4CJgI/Aj4CJgInAj8CJwJAAj8CKAIpAkECKQJCAkECKQIqAkICKgJDAkICKgIrAkMCKwJEAkMCKwIsAkQCLAJFAkQCLAItAkUCLQJGAkUCLQIuAkYCLgJHAkYCLgIvAkcCLwJIAkcCLwIwAkgCMAJJAkgCMAIxAkkCMQJKAkkCMQIyAkoCMgJLAkoCMgIzAksCMwJMAksCMwI0AkwCNAJNAkwCNAI1Ak0CNQJOAk0CNQI2Ak4CNgJPAk4CNgI3Ak8CNwJQAk8CNwI4AlACOAJRAlACOAI5AlECOQJSAlECOQI6AlICOgJTAlICOgI7AlMCOwJUAlMCOwI8AlQCPAJVAlQCPAI9AlUCPQJWAlUCPQI+AlYCPgJXAlYCPgI/AlcCPwJYAlcCPwJAAlgCQAJZAlgCQQJCAloCQgJbAloCQgJDAlsCQwJcAlsCQwJEAlwCRAJdAlwCRAJFAl0CRQJeAl0CRQJGAl4CRgJfAl4CRgJHAl8CRwJgAl8CRwJIAmACSAJhAmACSAJJAmECSQJiAmECSQJKAmICSgJjAmICSgJLAmMCSwJkAmMCSwJMAmQCTAJlAmQCTAJNAmUCTQJmAmUCTQJOAmYCTgJnAmYCTgJPAmcCTwJoAmcCTwJQAmgCUAJpAmgCUAJRAmkCUQJqAmkCUQJSAmoCUgJrAmoCUgJTAmsCUwJsAmsCUwJUAmwCVAJtAmwCVAJVAm0CVQJuAm0CVQJWAm4CVgJvAm4CVgJXAm8CVwJwAm8CVwJYAnACWAJxAnACWAJZAnECWQJyAnECWgJbAnMCWwJ0AnMCWwJcAnQCXAJ1AnQCXAJdAnUCXQJ2AnUCXQJeAnYCXgJ3AnYCXgJfAncCXwJ4AncCXwJgAngCYAJ5AngCYAJhAnkCYQJ6AnkCYQJiAnoCYgJ7AnoCYgJjAnsCYwJ8AnsCYwJkAnwCZAJ9AnwCZAJlAn0CZQJ+An0CZQJmAn4CZgJ/An4CZgJnAn8CZwKAAn8CZwJoAoACaAKBAoACaAJpAoECaQKCAoECaQJqAoICagKDAoICagJrAoMCawKEAoMCawJsAoQCbAKFAoQCbAJtAoUCbQKGAoUCbQJuAoYCbgKHAoYCbgJvAocCbwKIAocCbwJwAogCcAKJAogCcAJxAokCcQKKAokCcQJyAooCcgKLAooCcwJ0AowCdAKNAowCdAJ1Ao0CdQKOAo0CdQJ2Ao4CdgKPAo4CdgJ3Ao8CdwKQAo8CdwJ4ApACeAKRApACeAJ5ApECeQKSApECeQJ6ApICegKTApICegJ7ApMCewKUApMCewJ8ApQCfAKVApQCfAJ9ApUCfQKWApUCfQJ+ApYCfgKXApYCfgJ/ApcCfwKYApcCfwKAApgCgAKZApgCgAKBApkCgQKaApkCgQKCApoCggKbApoCggKDApsCgwKcApsCgwKEApwChAKdApwChAKFAp0ChQKeAp0ChQKGAp4ChgKfAp4ChgKHAp8ChwKgAp8ChwKIAqACiAKhAqACiAKJAqECiQKiAqECiQKKAqICigKjAqICigKLAqMCiwKkAqMCjAKNAqUCjQKmAqUCjQKOAqYCjgKnAqYCjgKPAqcCjwKoAqcCjwKQAqgCkAKpAqgCkAKRAqkCkQKqAqkCkQKSAqoCkgKrAqoCkgKTAqsCkwKsAqsCkwKUAqwClAKtAqwClAKVAq0ClQKuAq0ClQKWAq4ClgKvAq4ClgKXAq8ClwKwAq8ClwKYArACmAKxArACmAKZArECmQKyArECmQKaArICmgKzArICmgKbArMCmwK0ArMCmwKcArQCnAK1ArQCnAKdArUCnQK2ArUCnQKeArYCngK3ArYCngKfArcCnwK4ArcCnwKgArgCoAK5ArgCoAKhArkCoQK6ArkCoQKiAroCogK7AroCogKjArsCowK8ArsCowKkArwCpAK9ArwCpQKmAr4CpgK/Ar4CpgKnAr8CpwLAAr8CpwKoAsACqALBAsACqAKpAsECqQLCAsECqQKqAsICqgLDAsICqgKrAsMCqwLEAsMCqwKsAsQCrALFAsQCrAKtAsUCrQLGAsUCrQKuAsYCrgLHAsYCrgKvAscCrwLIAscCrwKwAsgCsALJAsgCsAKxAskCsQLKAskCsQKyAsoCsgLLAsoCsgKzAssCswLMAssCswK0AswCtALNAswCtAK1As0CtQLOAs0CtQK2As4CtgLPAs4CtgK3As8CtwLQAs8CtwK4AtACuALRAtACuAK5AtECuQLSAtECuQK6AtICugLTAtICugK7AtMCuwLUAtMCuwK8AtQCvALVAtQCvAK9AtUCvQLWAtUCvgK/AtcCvwLYAtcCvwLAAtgCwALZAtgCwALBAtkCwQLaAtkCwQLCAtoCwgLbAtoCwgLDAtsCwwLcAtsCwwLEAtwCxALdAtwCxALFAt0CxQLeAt0CxQLGAt4CxgLfAt4CxgLHAt8CxwLgAt8CxwLIAuACyALhAuACyALJAuECyQLiAuECyQLKAuICygLjAuICygLLAuMCywLkAuMCywLMAuQCzALlAuQCzALNAuUCzQLmAuUCzQLOAuYCzgLnAuYCzgLPAucCzwLoAucCzwLQAugC0ALpAugC0ALRAukC0QLqAukC0QLSAuoC0gLrAuoC0gLTAusC0wLsAusC0wLUAuwC1ALtAuwC1ALVAu0C1QLuAu0C1QLWAu4C1gLvAu4CCQPxAvACCQMKA/ECCgPyAvECCgMLA/ICCwPzAvICCwMMA/MCDAP0AvMCDAMNA/QCDQP1AvQCDQMOA/UCDgP2AvUCDgMPA/YCDwP3AvYCDwMQA/cCEAP4AvcCEAMRA/gCEQP5AvgCEQMSA/kCEgP6AvkCEgMTA/oCEwP7AvoCEwMUA/sCFAP8AvsCFAMVA/wCFQP9AvwCFQMWA/0CFgP+Av0CFgMXA/4CFwP/Av4CFwMYA/8CGAMAA/8CGAMZAwADGQMBAwADGQMaAwEDGgMCAwEDGgMbAwIDGwMDAwIDGwMcAwMDHAMEAwMDHAMdAwQDHQMFAwQDHQMeAwUDHgMGAwUDHgMfAwYDHwMHAwYDHwMgAwcDIAMIAwcDIAMhAwgDIgMKAwkDIgMjAwoDIwMLAwoDIwMkAwsDJAMMAwsDJAMlAwwDJQMNAwwDJQMmAw0DJgMOAw0DJgMnAw4DJwMPAw4DJwMoAw8DKAMQAw8DKAMpAxADKQMRAxADKQMqAxEDKgMSAxEDKgMrAxIDKwMTAxIDKwMsAxMDLAMUAxMDLAMtAxQDLQMVAxQDLQMuAxUDLgMWAxUDLgMvAxYDLwMXAxYDLwMwAxcDMAMYAxcDMAMxAxgDMQMZAxgDMQMyAxkDMgMaAxkDMgMzAxoDMwMbAxoDMwM0AxsDNAMcAxsDNAM1AxwDNQMdAxwDNQM2Ax0DNgMeAx0DNgM3Ax4DNwMfAx4DNwM4Ax8DOAMgAx8DOAM5AyADOQMhAyADOQM6AyEDOwMjAyIDOwM8AyMDPAMkAyMDPAM9AyQDPQMlAyQDPQM+AyUDPgMmAyUDPgM/AyYDPwMnAyYDPwNAAycDQAMoAycDQANBAygDQQMpAygDQQNCAykDQgMqAykDQgNDAyoDQwMrAyoDQwNEAysDRAMsAysDRANFAywDRQMtAywDRQNGAy0DRgMuAy0DRgNHAy4DRwMvAy4DRwNIAy8DSAMwAy8DSANJAzADSQMxAzADSQNKAzEDSgMyAzEDSgNLAzIDSwMzAzIDSwNMAzMDTAM0AzMDTANNAzQDTQM1AzQDTQNOAzUDTgM2AzUDTgNPAzYDTwM3AzYDTwNQAzcDUAM4AzcDUANRAzgDUQM5AzgDUQNSAzkDUgM6AzkDUgNTAzoDVAM8AzsDVANVAzwDVQM9AzwDVQNWAz0DVgM+Az0DVgNXAz4DVwM/Az4DVwNYAz8DWANAAz8DWANZA0ADWQNBA0ADWQNaA0EDWgNCA0EDWgNbA0IDWwNDA0IDWwNcA0MDXANEA0MDXANdA0QDXQNFA0QDXQNeA0UDXgNGA0UDXgNfA0YDXwNHA0YDXwNgA0cDYANIA0cDYANhA0gDYQNJA0gDYQNiA0kDYgNKA0kDYgNjA0oDYwNLA0oDYwNkA0sDZANMA0sDZANlA0wDZQNNA0wDZQNmA00DZgNOA00DZgNnA04DZwNPA04DZwNoA08DaANQA08DaANpA1ADaQNRA1ADaQNqA1EDagNSA1EDagNrA1IDawNTA1IDawNsA1MDbQNVA1QDbQNuA1UDbgNWA1UDbgNvA1YDbwNXA1YDbwNwA1cDcANYA1cDcANxA1gDcQNZA1gDcQNyA1kDcgNaA1kDcgNzA1oDcwNbA1oDcwN0A1sDdANcA1sDdAN1A1wDdQNdA1wDdQN2A10DdgNeA10DdgN3A14DdwNfA14DdwN4A18DeANgA18DeAN5A2ADeQNhA2ADeQN6A2EDegNiA2EDegN7A2IDewNjA2IDewN8A2MDfANkA2MDfAN9A2QDfQNlA2QDfQN+A2UDfgNmA2UDfgN/A2YDfwNnA2YDfwOAA2cDgANoA2cDgAOBA2gDgQNpA2gDgQOCA2kDggNqA2kDggODA2oDgwNrA2oDgwOEA2sDhANsA2sDhAOFA2wDhgNuA20DhgOHA24DhwNvA24DhwOIA28DiANwA28DiAOJA3ADiQNxA3ADiQOKA3EDigNyA3EDigOLA3IDiwNzA3IDiwOMA3MDjAN0A3MDjAONA3QDjQN1A3QDjQOOA3UDjgN2A3UDjgOPA3YDjwN3A3YDjwOQA3cDkAN4A3cDkAORA3gDkQN5A3gDkQOSA3kDkgN6A3kDkgOTA3oDkwN7A3oDkwOUA3sDlAN8A3sDlAOVA3wDlQN9A3wDlQOWA30DlgN+A30DlgOXA34DlwN/A34DlwOYA38DmAOAA38DmAOZA4ADmQOBA4ADmQOaA4EDmgOCA4EDmgObA4IDmwODA4IDmwOcA4MDnAOEA4MDnAOdA4QDnQOFA4QDnQOeA4UDnwOHA4YDnwOgA4cDoAOIA4cDoAOhA4gDoQOJA4gDoQOiA4kDogOKA4kDogOjA4oDowOLA4oDowOkA4sDpAOMA4sDpAOlA4wDpQONA4wDpQOmA40DpgOOA40DpgOnA44DpwOPA44DpwOoA48DqAOQA48DqAOpA5ADqQORA5ADqQOqA5EDqgOSA5EDqgOrA5IDqwOTA5IDqwOsA5MDrAOUA5MDrAOtA5QDrQOVA5QDrQOuA5UDrgOWA5UDrgOvA5YDrwOXA5YDrwOwA5cDsAOYA5cDsAOxA5gDsQOZA5gDsQOyA5kDsgOaA5kDsgOzA5oDswObA5oDswO0A5sDtAOcA5sDtAO1A5wDtQOdA5wDtQO2A50DtgOeA50DtgO3A54DuAOgA58DuAO5A6ADuQOhA6ADuQO6A6EDugOiA6EDugO7A6IDuwOjA6IDuwO8A6MDvAOkA6MDvAO9A6QDvQOlA6QDvQO+A6UDvgOmA6UDvgO/A6YDvwOnA6YDvwPAA6cDwAOoA6cDwAPBA6gDwQOpA6gDwQPCA6kDwgOqA6kDwgPDA6oDwwOrA6oDwwPEA6sDxAOsA6sDxAPFA6wDxQOtA6wDxQPGA60DxgOuA60DxgPHA64DxwOvA64DxwPIA68DyAOwA68DyAPJA7ADyQOxA7ADyQPKA7EDygOyA7EDygPLA7IDywOzA7IDywPMA7MDzAO0A7MDzAPNA7QDzQO1A7QDzQPOA7UDzgO2A7UDzgPPA7YDzwO3A7YDzwPQA7cDEAIPAvACEQIQAvECEgIRAvICEwISAvMCFAITAvQCFQIUAvUCFgIVAvYCFwIWAvcCGAIXAvgCGQIYAvkCGgIZAvoCGwIaAvsCHAIbAvwCHQIcAv0CHgIdAv4CHwIeAv8CIAIfAgADIQIgAgEDIgIhAgIDIwIiAgMDJAIjAgQDJQIkAgUDJgIlAgYDJwImAgcDQAInAggDWQJAAiEDcgJZAjoDiwJyAlMDpAKLAmwDvQKkAoUD1gK9Ap4D7wLWArcD7gLvAtAD7QLuAs8D7ALtAs4D6wLsAs0D6gLrAswD6QLqAssD6ALpAsoD5wLoAskD5gLnAsgD5QLmAscD5ALlAsYD4wLkAsUD4gLjAsQD4QLiAsMD4ALhAsID3wLgAsED3gLfAsAD3QLeAr8D3ALdAr4D2wLcAr0D2gLbArwD2QLaArsD2ALZAroD1wLYArkDvgLXArgDpQK+Ap8DjAKlAoYDcwKMAm0DWgJzAlQDQQJaAjsDKAJBAiIDDwIoAgkDEALwAvECEQLxAvICEgLyAvMCEwLzAvQCFAL0AvUCFQL1AvYCFgL2AvcCFwL3AvgCGAL4AvkCGQL5AvoCGgL6AvsCGwL7AvwCHAL8Av0CHQL9Av4CHgL+Av8CHwL/AgADIAIAAwEDIQIBAwIDIgICAwMDIwIDAwQDJAIEAwUDJQIFAwYDJgIGAwcDJwIHAwgDQAIIAyEDWQIhAzoDcgI6A1MDiwJTA2wDpAJsA4UDvQKFA54D1gKeA7cD7wK3A9AD7gLQA88D7QLPA84D7ALOA80D6wLNA8wD6gLMA8sD6QLLA8oD6ALKA8kD5wLJA8gD5gLIA8cD5QLHA8YD5ALGA8UD4wLFA8QD4gLEA8MD4QLDA8ID4ALCA8ED3wLBA8AD3gLAA78D3QK/A74D3AK+A70D2wK9A7wD2gK8A7sD2QK7A7oD2AK6A7kD1wK5A7gDvgK4A58DpQKfA4YDjAKGA20DcwJtA1QDWgJUAzsDQQI7AyIDKAIiAwkDDwIJA/AC1APSA9ED1APVA9ID1QPTA9ID1QPWA9MD1gPRA9MD1gPUA9ED1wPVA9QD1wPYA9UD2APWA9UD2APZA9YD2QPUA9YD2QPXA9QD2gPYA9cD2gPbA9gD2wPZA9gD2wPcA9kD3APXA9kD3APaA9cD3QPRA9ID3QPSA9MD3QPTA9ED3gPbA9oD3gPcA9sD3gPaA9wD4gPgA98D4gPjA+AD4wPhA+AD4wPkA+ED5APfA+ED5APiA98D5QPjA+ID5QPmA+MD5gPkA+MD5gPnA+QD5wPiA+QD5wPlA+ID6APmA+UD6APpA+YD6QPnA+YD6QPqA+cD6gPlA+cD6gPoA+UD6wPfA+AD6wPgA+ED6wPhA98D7APpA+gD7APqA+kD7APoA+oD8APuA+0D8APxA+4D8QPvA+4D8QPyA+8D8gPtA+8D8gPwA+0D8wPxA/AD8wP0A/ED9APyA/ED9AP1A/ID9QPwA/ID9QPzA/AD9gP0A/MD9gP3A/QD9wP1A/QD9wP4A/UD+APzA/UD+AP2A/MD+QPtA+4D+QPuA+8D+QPvA+0D+gP3A/YD+gP4A/cD+gP2A/gD/gP8A/sD/gP/A/wD/wP9A/wD/wMABP0DAAT7A/0DAAT+A/sDAQT/A/4DAQQCBP8DAgQABP8DAgQDBAAEAwT+AwAEAwQBBP4DBAQCBAEEBAQFBAIEBQQDBAIEBQQGBAMEBgQBBAMEBgQEBAEEBwT7A/wDBwT8A/0DBwT9A/sDCAQFBAQECAQGBAUECAQEBAYEDAQKBAkEDAQNBAoEDQQLBAoEDQQOBAsEDgQJBAsEDgQMBAkEDwQNBAwEDwQQBA0EEAQOBA0EEAQRBA4EEQQMBA4EEQQPBAwEEgQQBA8EEgQTBBAEEwQRBBAEEwQUBBEEFAQPBBEEFAQSBA8EFQQJBAoEFQQKBAsEFQQLBAkEFgQTBBIEFgQUBBMEFgQSBBQEGgQYBBcEGgQbBBgEGwQZBBgEGwQcBBkEHAQXBBkEHAQaBBcEHQQbBBoEHQQeBBsEHgQcBBsEHgQfBBwEHwQaBBwEHwQdBBoEIAQeBB0EIAQhBB4EIQQfBB4EIQQiBB8EIgQdBB8EIgQgBB0EIwQXBBgEIwQYBBkEIwQZBBcEJAQhBCAEJAQiBCEEJAQgBCIEKAQmBCUEKAQpBCYEKQQnBCYEKQQqBCcEKgQlBCcEKgQoBCUEKwQpBCgEKwQsBCkELAQqBCkELAQtBCoELQQoBCoELQQrBCgELgQsBCsELgQvBCwELwQtBCwELwQwBC0EMAQrBC0EMAQuBCsEMQQlBCYEMQQmBCcEMQQnBCUEMgQvBC4EMgQwBC8EMgQuBDAENgQ0BDMENgQ3BDQENwQ1BDQENwQ4BDUEOAQzBDUEOAQ2BDMEOQQ3BDYEOQQ6BDcEOgQ4BDcEOgQ7BDgEOwQ2BDgEOwQ5BDYEPAQ6BDkEPAQ9BDoEPQQ7BDoEPQQ+BDsEPgQ5BDsEPgQ8BDkEPwQzBDQEPwQ0BDUEPwQ1BDMEQAQ9BDwEQAQ+BD0EQAQ8BD4ERARCBEEERARFBEIERQRDBEIERQRGBEMERgRBBEMERgREBEEERwRFBEQERwRIBEUESARGBEUESARJBEYESQREBEYESQRHBEQESgRIBEcESgRLBEgESwRJBEgESwRMBEkETARHBEkETARKBEcETQRBBEIETQRCBEMETQRDBEEETgRLBEoETgRMBEsETgRKBEwEUgRQBE8EUgRTBFAEUwRRBFAEUwRUBFEEVARPBFEEVARSBE8EVQRTBFIEVQRWBFMEVgRUBFMEVgRXBFQEVwRSBFQEVwRVBFIEWARWBFUEWARZBFYEWQRXBFYEWQRaBFcEWgRVBFcEWgRYBFUEWwRPBFAEWwRQBFEEWwRRBE8EXARZBFgEXARaBFkEXARYBFoEYAReBF0EYARhBF4EYQRfBF4EYQRiBF8EYgRdBF8EYgRgBF0EYwRhBGAEYwRkBGEEZARiBGEEZARlBGIEZQRgBGIEZQRjBGAEZgRkBGMEZgRnBGQEZwRlBGQEZwRoBGUEaARjBGUEaARmBGMEaQRdBF4EaQReBF8EaQRfBF0EagRnBGYEagRoBGcEagRmBGgEbgRsBGsEbgRvBGwEbwRtBGwEbwRwBG0EcARrBG0EcARuBGsEcQRvBG4EcQRyBG8EcgRwBG8EcgRzBHAEcwRuBHAEcwRxBG4EdARyBHEEdAR1BHIEdQRzBHIEdQR2BHMEdgRxBHMEdgR0BHEEdwRrBGwEdwRsBG0EdwRtBGsEeAR1BHQEeAR2BHUEeAR0BHYEfAR6BHkEfAR9BHoEfQR7BHoEfQR+BHsEfgR5BHsEfgR8BHkEfwR9BHwEfwSABH0EgAR+BH0EgASBBH4EgQR8BH4EgQR/BHwEggSABH8EggSDBIAEgwSBBIAEgwSEBIEEhAR/BIEEhASCBH8EhQR5BHoEhQR6BHsEhQR7BHkEhgSDBIIEhgSEBIMEhgSCBIQEigSIBIcEigSLBIgEiwSJBIgEiwSMBIkEjASHBIkEjASKBIcEjQSLBIoEjQSOBIsEjgSMBIsEjgSPBIwEjwSKBIwEjwSNBIoEkASOBI0EkASRBI4EkQSPBI4EkQSSBI8EkgSNBI8EkgSQBI0EkwSHBIgEkwSIBIkEkwSJBIcElASRBJAElASSBJEElASQBJIEmASWBJUEmASZBJYEmQSXBJYEmQSaBJcEmgSVBJcEmgSYBJUEmwSZBJgEmwScBJkEnASaBJkEnASdBJoEnQSYBJoEnQSbBJgEngScBJsEngSfBJwEnwSdBJwEnwSgBJ0EoASbBJ0EoASeBJsEoQSVBJYEoQSWBJcEoQSXBJUEogSfBJ4EogSgBJ8EogSeBKAEpgSkBKMEpgSnBKQEpwSlBKQEpwSoBKUEqASjBKUEqASmBKMEqQSnBKYEqQSqBKcEqgSoBKcEqgSrBKgEqwSmBKgEqwSpBKYErASqBKkErAStBKoErQSrBKoErQSuBKsErgSpBKsErgSsBKkErwSjBKQErwSkBKUErwSlBKMEsAStBKwEsASuBK0EsASsBK4EtASyBLEEtAS1BLIEtQSzBLIEtQS2BLMEtgSxBLMEtgS0BLEEtwS1BLQEtwS4BLUEuAS2BLUEuAS5BLYEuQS0BLYEuQS3BLQEugS4BLcEugS7BLgEuwS5BLgEuwS8BLkEvAS3BLkEvAS6BLcEvQSxBLIEvQSyBLMEvQSzBLEEvgS7BLoEvgS8BLsEvgS6BLwEwgTABL8EwgTDBMAEwwTBBMAEwwTEBMEExAS/BMEExATCBL8ExQTDBMIExQTGBMMExgTEBMMExgTHBMQExwTCBMQExwTFBMIEyATGBMUEyATJBMYEyQTHBMYEyQTKBMcEygTFBMcEygTIBMUEywS/BMAEywTABMEEywTBBL8EzATJBMgEzATKBMkEzATIBMoE0ATOBM0E0ATRBM4E0QTPBM4E0QTSBM8E0gTNBM8E0gTQBM0E0wTRBNAE0wTUBNEE1ATSBNEE1ATVBNIE1QTQBNIE1QTTBNAE1gTUBNME1gTXBNQE1wTVBNQE1wTYBNUE2ATTBNUE2ATWBNME2QTNBM4E2QTOBM8E2QTPBM0E2gTXBNYE2gTYBNcE2gTWBNgE3gTcBNsE3gTfBNwE3wTdBNwE3wTgBN0E4ATbBN0E4ATeBNsE4QTfBN4E4QTiBN8E4gTgBN8E4gTjBOAE4wTeBOAE4wThBN4E5ATiBOEE5ATlBOIE5QTjBOIE5QTmBOME5gThBOME5gTkBOEE5wTbBNwE5wTcBN0E5wTdBNsE6ATlBOQE6ATmBOUE6ATkBOYE7ATqBOkE7ATtBOoE7QTrBOoE7QTuBOsE7gTpBOsE7gTsBOkE7wTtBOwE7wTwBO0E8ATuBO0E8ATxBO4E8QTsBO4E8QTvBOwE8gTwBO8E8gTzBPAE8wTxBPAE8wT0BPEE9ATvBPEE9ATyBO8E9QTpBOoE9QTqBOsE9QTrBOkE9gTzBPIE9gT0BPME9gTyBPQE/QT4BPcE/QT+BPgE/gT5BPgE/gT/BPkE/wT6BPkE/wQABfoEAAX7BPoEAAUBBfsEAQX8BPsEAQUCBfwEAgX3BPwEAgX9BPcEAwX+BP0EAwUEBf4EBAX/BP4EBAUFBf8EBQUABf8EBQUGBQAFBgUBBQAFBgUHBQEFBwUCBQEFBwUIBQIFCAX9BAIFCAUDBf0ECQUEBQMFCQUKBQQFCgUFBQQFCgULBQUFCwUGBQUFCwUMBQYFDAUHBQYFDAUNBQcFDQUIBQcFDQUOBQgFDgUDBQgFDgUJBQMFDwUKBQkFDwUQBQoFEAULBQoFEAURBQsFEQUMBQsFEQUSBQwFEgUNBQwFEgUTBQ0FEwUOBQ0FEwUUBQ4FFAUJBQ4FFAUPBQkFFQUQBQ8FFQUWBRAFFgURBRAFFgUXBREFFwUSBREFFwUYBRIFGAUTBRIFGAUZBRMFGQUUBRMFGQUaBRQFGgUPBRQFGgUVBQ8FGwUWBRUFGwUcBRYFHAUXBRYFHAUdBRcFHQUYBRcFHQUeBRgFHgUZBRgFHgUfBRkFHwUaBRkFHwUgBRoFIAUVBRoFIAUbBRUFIQUcBRsFIQUiBRwFIgUdBRwFIgUjBR0FIwUeBR0FIwUkBR4FJAUfBR4FJAUlBR8FJQUgBR8FJQUmBSAFJgUbBSAFJgUhBRsFJwX3BPgEJwX4BPkEJwX5BPoEJwX6BPsEJwX7BPwEJwX8BPcEKAUiBSEFKAUjBSIFKAUkBSMFKAUlBSQFKAUmBSUFKAUhBSYFLAUqBSkFLAUtBSoFLQUrBSoFLQUuBSsFLgUpBSsFLgUsBSkFLwUtBSwFLwUwBS0FMAUuBS0FMAUxBS4FMQUsBS4FMQUvBSwFMgUwBS8FMgUzBTAFMwUxBTAFMwU0BTEFNAUvBTEFNAUyBS8FNQUpBSoFNQUqBSsFNQUrBSkFNgUzBTIFNgU0BTMFNgUyBTQFOgU4BTcFOgU7BTgFOwU5BTgFOwU8BTkFPAU3BTkFPAU6BTcFPQU7BToFPQU+BTsFPgU8BTsFPgU/BTwFPwU6BTwFPwU9BToFQAU+BT0FQAVBBT4FQQU/BT4FQQVCBT8FQgU9BT8FQgVABT0FQwU3BTgFQwU4BTkFQwU5BTcFRAVBBUAFRAVCBUEFRAVABUIFSwVGBUUFSwVMBUYFTAVHBUYFTAVNBUcFTQVIBUcFTQVOBUgFTgVJBUgFTgVPBUkFTwVKBUkFTwVQBUoFUAVFBUoFUAVLBUUFUQVMBUsFUQVSBUwFUgVNBUwFUgVTBU0FUwVOBU0FUwVUBU4FVAVPBU4FVAVVBU8FVQVQBU8FVQVWBVAFVgVLBVAFVgVRBUsFVwVSBVEFVwVYBVIFWAVTBVIFWAVZBVMFWQVUBVMFWQVaBVQFWgVVBVQFWgVbBVUFWwVWBVUFWwVcBVYFXAVRBVYFXAVXBVEFXQVYBVcFXQVeBVgFXgVZBVgFXgVfBVkFXwVaBVkFXwVgBVoFYAVbBVoFYAVhBVsFYQVcBVsFYQViBVwFYgVXBVwFYgVdBVcFYwVeBV0FYwVkBV4FZAVfBV4FZAVlBV8FZQVgBV8FZQVmBWAFZgVhBWAFZgVnBWEFZwViBWEFZwVoBWIFaAVdBWIFaAVjBV0FaQVkBWMFaQVqBWQFagVlBWQFagVrBWUFawVmBWUFawVsBWYFbAVnBWYFbAVtBWcFbQVoBWcFbQVuBWgFbgVjBWgFbgVpBWMFbwVqBWkFbwVwBWoFcAVrBWoFcAVxBWsFcQVsBWsFcQVyBWwFcgVtBWwFcgVzBW0FcwVuBW0FcwV0BW4FdAVpBW4FdAVvBWkFdQVFBUYFdQVGBUcFdQVHBUgFdQVIBUkFdQVJBUoFdQVKBUUFdgVwBW8FdgVxBXAFdgVyBXEFdgVzBXIFdgV0BXMFdgVvBXQFegV4BXcFegV7BXgFewV5BXgFewV8BXkFfAV3BXkFfAV6BXcFfQV7BXoFfQV+BXsFfgV8BXsFfgV/BXwFfwV6BXwFfwV9BXoFgAV+BX0FgAWBBX4FgQV/BX4FgQWCBX8FggV9BX8FggWABX0FgwV3BXgFgwV4BXkFgwV5BXcFhAWBBYAFhAWCBYEFhAWABYIFiAWGBYUFiAWJBYYFiQWHBYYFiQWKBYcFigWFBYcFigWIBYUFiwWJBYgFiwWMBYkFjAWKBYkFjAWNBYoFjQWIBYoFjQWLBYgFjgWMBYsFjgWPBYwFjwWNBYwFjwWQBY0FkAWLBY0FkAWOBYsFkQWFBYYFkQWGBYcFkQWHBYUFkgWPBY4FkgWQBY8FkgWOBZAFmQWUBZMFmQWaBZQFmgWVBZQFmgWbBZUFmwWWBZUFmwWcBZYFnAWXBZYFnAWdBZcFnQWYBZcFnQWeBZgFngWTBZgFngWZBZMFnwWaBZkFnwWgBZoFoAWbBZoFoAWhBZsFoQWcBZsFoQWiBZwFogWdBZwFogWjBZ0FowWeBZ0FowWkBZ4FpAWZBZ4FpAWfBZkFpQWgBZ8FpQWmBaAFpgWhBaAFpgWnBaEFpwWiBaEFpwWoBaIFqAWjBaIFqAWpBaMFqQWkBaMFqQWqBaQFqgWfBaQFqgWlBZ8FqwWmBaUFqwWsBaYFrAWnBaYFrAWtBacFrQWoBacFrQWuBagFrgWpBagFrgWvBakFrwWqBakFrwWwBaoFsAWlBaoFsAWrBaUFsQWsBasFsQWyBawFsgWtBawFsgWzBa0FswWuBa0FswW0Ba4FtAWvBa4FtAW1Ba8FtQWwBa8FtQW2BbAFtgWrBbAFtgWxBasFtwWyBbEFtwW4BbIFuAWzBbIFuAW5BbMFuQW0BbMFuQW6BbQFugW1BbQFugW7BbUFuwW2BbUFuwW8BbYFvAWxBbYFvAW3BbEFvQW4BbcFvQW+BbgFvgW5BbgFvgW/BbkFvwW6BbkFvwXABboFwAW7BboFwAXBBbsFwQW8BbsFwQXCBbwFwgW3BbwFwgW9BbcFwwWTBZQFwwWUBZUFwwWVBZYFwwWWBZcFwwWXBZgFwwWYBZMFxAW+Bb0FxAW/Bb4FxAXABb8FxAXBBcAFxAXCBcEFxAW9BcIFyAXGBcUFyAXJBcYFyQXHBcYFyQXKBccFygXFBccFygXIBcUFywXJBcgFywXMBckFzAXKBckFzAXNBcoFzQXIBcoFzQXLBcgFzgXMBcsFzgXPBcwFzwXNBcwFzwXQBc0F0AXLBc0F0AXOBcsF0QXFBcYF0QXGBccF0QXHBcUF0gXPBc4F0gXQBc8F0gXOBdAF1gXUBdMF1gXXBdQF1wXVBdQF1wXYBdUF2AXTBdUF2AXWBdMF2QXXBdYF2QXaBdcF2gXYBdcF2gXbBdgF2wXWBdgF2wXZBdYF3AXaBdkF3AXdBdoF3QXbBdoF3QXeBdsF3gXZBdsF3gXcBdkF3wXTBdQF3wXUBdUF3wXVBdMF4AXdBdwF4AXeBd0F4AXcBd4F5wXiBeEF5wXoBeIF6AXjBeIF6AXpBeMF6QXkBeMF6QXqBeQF6gXlBeQF6gXrBeUF6wXmBeUF6wXsBeYF7AXhBeYF7AXnBeEF7QXoBecF7QXuBegF7gXpBegF7gXvBekF7wXqBekF7wXwBeoF8AXrBeoF8AXxBesF8QXsBesF8QXyBewF8gXnBewF8gXtBecF8wXuBe0F8wX0Be4F9AXvBe4F9AX1Be8F9QXwBe8F9QX2BfAF9gXxBfAF9gX3BfEF9wXyBfEF9wX4BfIF+AXtBfIF+AXzBe0F+QX0BfMF+QX6BfQF+gX1BfQF+gX7BfUF+wX2BfUF+wX8BfYF/AX3BfYF/AX9BfcF/QX4BfcF/QX+BfgF/gXzBfgF/gX5BfMF/wX6BfkF/wUABvoFAAb7BfoFAAYBBvsFAQb8BfsFAQYCBvwFAgb9BfwFAgYDBv0FAwb+Bf0FAwYEBv4FBAb5Bf4FBAb/BfkFBQYABv8FBQYGBgAGBgYBBgAGBgYHBgEGBwYCBgEGBwYIBgIGCAYDBgIGCAYJBgMGCQYEBgMGCQYKBgQGCgb/BQQGCgYFBv8FCwYGBgUGCwYMBgYGDAYHBgYGDAYNBgcGDQYIBgcGDQYOBggGDgYJBggGDgYPBgkGDwYKBgkGDwYQBgoGEAYFBgoGEAYLBgUGEQbhBeIFEQbiBeMFEQbjBeQFEQbkBeUFEQblBeYFEQbmBeEFEgYMBgsGEgYNBgwGEgYOBg0GEgYPBg4GEgYQBg8GEgYLBhAGFgYUBhMGFgYXBhQGFwYVBhQGFwYYBhUGGAYTBhUGGAYWBhMGGQYXBhYGGQYaBhcGGgYYBhcGGgYbBhgGGwYWBhgGGwYZBhYGHAYaBhkGHAYdBhoGHQYbBhoGHQYeBhsGHgYZBhsGHgYcBhkGHwYTBhQGHwYUBhUGHwYVBhMGIAYdBhwGIAYeBh0GIAYcBh4GJAYiBiEGJAYlBiIGJQYjBiIGJQYmBiMGJgYhBiMGJgYkBiEGJwYlBiQGJwYoBiUGKAYmBiUGKAYpBiYGKQYkBiYGKQYnBiQGKgYoBicGKgYrBigGKwYpBigGKwYsBikGLAYnBikGLAYqBicGLQYhBiIGLQYiBiMGLQYjBiEGLgYrBioGLgYsBisGLgYqBiwGNQYwBi8GNQY2BjAGNgYxBjAGNgY3BjEGNwYyBjEGNwY4BjIGOAYzBjIGOAY5BjMGOQY0BjMGOQY6BjQGOgYvBjQGOgY1Bi8GOwY2BjUGOwY8BjYGPAY3BjYGPAY9BjcGPQY4BjcGPQY+BjgGPgY5BjgGPgY/BjkGPwY6BjkGPwZABjoGQAY1BjoGQAY7BjUGQQY8BjsGQQZCBjwGQgY9BjwGQgZDBj0GQwY+Bj0GQwZEBj4GRAY/Bj4GRAZFBj8GRQZABj8GRQZGBkAGRgY7BkAGRgZBBjsGRwZCBkEGRwZIBkIGSAZDBkIGSAZJBkMGSQZEBkMGSQZKBkQGSgZFBkQGSgZLBkUGSwZGBkUGSwZMBkYGTAZBBkYGTAZHBkEGTQZIBkcGTQZOBkgGTgZJBkgGTgZPBkkGTwZKBkkGTwZQBkoGUAZLBkoGUAZRBksGUQZMBksGUQZSBkwGUgZHBkwGUgZNBkcGUwZOBk0GUwZUBk4GVAZPBk4GVAZVBk8GVQZQBk8GVQZWBlAGVgZRBlAGVgZXBlEGVwZSBlEGVwZYBlIGWAZNBlIGWAZTBk0GWQZUBlMGWQZaBlQGWgZVBlQGWgZbBlUGWwZWBlUGWwZcBlYGXAZXBlYGXAZdBlcGXQZYBlcGXQZeBlgGXgZTBlgGXgZZBlMGXwYvBjAGXwYwBjEGXwYxBjIGXwYyBjMGXwYzBjQGXwY0Bi8GYAZaBlkGYAZbBloGYAZcBlsGYAZdBlwGYAZeBl0GYAZZBl4GZAZiBmEGZAZlBmIGZQZjBmIGZQZmBmMGZgZhBmMGZgZkBmEGZwZlBmQGZwZoBmUGaAZmBmUGaAZpBmYGaQZkBmYGaQZnBmQGagZoBmcGagZrBmgGawZpBmgGawZsBmkGbAZnBmkGbAZqBmcGbQZhBmIGbQZiBmMGbQZjBmEGbgZrBmoGbgZsBmsGbgZqBmwGcgZwBm8GcgZzBnAGcwZxBnAGcwZ0BnEGdAZvBnEGdAZyBm8GdQZzBnIGdQZ2BnMGdgZ0BnMGdgZ3BnQGdwZyBnQGdwZ1BnIGeAZ2BnUGeAZ5BnYGeQZ3BnYGeQZ6BncGegZ1BncGegZ4BnUGewZvBnAGewZwBnEGewZxBm8GfAZ5BngGfAZ6BnkGfAZ4BnoGgwZ+Bn0GgwaEBn4GhAZ/Bn4GhAaFBn8GhQaABn8GhQaGBoAGhgaBBoAGhgaHBoEGhwaCBoEGhwaIBoIGiAZ9BoIGiAaDBn0GiQaEBoMGiQaKBoQGigaFBoQGigaLBoUGiwaGBoUGiwaMBoYGjAaHBoYGjAaNBocGjQaIBocGjQaOBogGjgaDBogGjgaJBoMGjwaKBokGjwaQBooGkAaLBooGkAaRBosGkQaMBosGkQaSBowGkgaNBowGkgaTBo0GkwaOBo0GkwaUBo4GlAaJBo4GlAaPBokGlQaQBo8GlQaWBpAGlgaRBpAGlgaXBpEGlwaSBpEGlwaYBpIGmAaTBpIGmAaZBpMGmQaUBpMGmQaaBpQGmgaPBpQGmgaVBo8GmwaWBpUGmwacBpYGnAaXBpYGnAadBpcGnQaYBpcGnQaeBpgGngaZBpgGngafBpkGnwaaBpkGnwagBpoGoAaVBpoGoAabBpUGoQacBpsGoQaiBpwGogadBpwGogajBp0GowaeBp0GowakBp4GpAafBp4GpAalBp8GpQagBp8GpQamBqAGpgabBqAGpgahBpsGpwaiBqEGpwaoBqIGqAajBqIGqAapBqMGqQakBqMGqQaqBqQGqgalBqQGqgarBqUGqwamBqUGqwasBqYGrAahBqYGrAanBqEGrQZ9Bn4GrQZ+Bn8GrQZ/BoAGrQaABoEGrQaBBoIGrQaCBn0GrgaoBqcGrgapBqgGrgaqBqkGrgarBqoGrgasBqsGrganBqwGsgawBq8GsgazBrAGswaxBrAGswa0BrEGtAavBrEGtAayBq8GtQazBrIGtQa2BrMGtga0BrMGtga3BrQGtwayBrQGtwa1BrIGuAa2BrUGuAa5BrYGuQa3BrYGuQa6BrcGuga1BrcGuga4BrUGuwavBrAGuwawBrEGuwaxBq8GvAa5BrgGvAa6BrkGvAa4BroGwAa+Br0GwAbBBr4GwQa/Br4GwQbCBr8Gwga9Br8GwgbABr0GwwbBBsAGwwbEBsEGxAbCBsEGxAbFBsIGxQbABsIGxQbDBsAGxgbEBsMGxgbHBsQGxwbFBsQGxwbIBsUGyAbDBsUGyAbGBsMGyQa9Br4GyQa+Br8GyQa/Br0GygbHBsYGygbIBscGygbGBsgG0QbMBssG0QbSBswG0gbNBswG0gbTBs0G0wbOBs0G0wbUBs4G1AbPBs4G1AbVBs8G1QbQBs8G1QbWBtAG1gbLBtAG1gbRBssG1wbSBtEG1wbYBtIG2AbTBtIG2AbZBtMG2QbUBtMG2QbaBtQG2gbVBtQG2gbbBtUG2wbWBtUG2wbcBtYG3AbRBtYG3AbXBtEG3QbYBtcG3QbeBtgG3gbZBtgG3gbfBtkG3wbaBtkG3wbgBtoG4AbbBtoG4AbhBtsG4QbcBtsG4QbiBtwG4gbXBtwG4gbdBtcG4wbeBt0G4wbkBt4G5AbfBt4G5AblBt8G5QbgBt8G5QbmBuAG5gbhBuAG5gbnBuEG5wbiBuEG5wboBuIG6AbdBuIG6AbjBt0G6QbkBuMG6QbqBuQG6gblBuQG6gbrBuUG6wbmBuUG6wbsBuYG7AbnBuYG7AbtBucG7QboBucG7QbuBugG7gbjBugG7gbpBuMG7wbqBukG7wbwBuoG8AbrBuoG8AbxBusG8QbsBusG8QbyBuwG8gbtBuwG8gbzBu0G8wbuBu0G8wb0Bu4G9AbpBu4G9AbvBukG9QbwBu8G9Qb2BvAG9gbxBvAG9gb3BvEG9wbyBvEG9wb4BvIG+AbzBvIG+Ab5BvMG+Qb0BvMG+Qb6BvQG+gbvBvQG+gb1Bu8G+wbLBswG+wbMBs0G+wbNBs4G+wbOBs8G+wbPBtAG+wbQBssG/Ab2BvUG/Ab3BvYG/Ab4BvcG/Ab5BvgG/Ab6BvkG/Ab1BvoGAAf+Bv0GAAcBB/4GAQf/Bv4GAQcCB/8GAgf9Bv8GAgcAB/0GAwcBBwAHAwcEBwEHBAcCBwEHBAcFBwIHBQcABwIHBQcDBwAHBgcEBwMHBgcHBwQHBwcFBwQHBwcIBwUHCAcDBwUHCAcGBwMHCQf9Bv4GCQf+Bv8GCQf/Bv0GCgcHBwYHCgcIBwcHCgcGBwgHDgcMBwsHDgcPBwwHDwcNBwwHDwcQBw0HEAcLBw0HEAcOBwsHEQcPBw4HEQcSBw8HEgcQBw8HEgcTBxAHEwcOBxAHEwcRBw4HFAcSBxEHFAcVBxIHFQcTBxIHFQcWBxMHFgcRBxMHFgcUBxEHFwcLBwwHFwcMBw0HFwcNBwsHGAcVBxQHGAcWBxUHGAcUBxYHHwcaBxkHHwcgBxoHIAcbBxoHIAchBxsHIQccBxsHIQciBxwHIgcdBxwHIgcjBx0HIwceBx0HIwckBx4HJAcZBx4HJAcfBxkHJQcgBx8HJQcmByAHJgchByAHJgcnByEHJwciByEHJwcoByIHKAcjByIHKAcpByMHKQckByMHKQcqByQHKgcfByQHKgclBx8HKwcmByUHKwcsByYHLAcnByYHLActBycHLQcoBycHLQcuBygHLgcpBygHLgcvBykHLwcqBykHLwcwByoHMAclByoHMAcrByUHMQcsBysHMQcyBywHMgctBywHMgczBy0HMwcuBy0HMwc0By4HNAcvBy4HNAc1By8HNQcwBy8HNQc2BzAHNgcrBzAHNgcxBysHNwcyBzEHNwc4BzIHOAczBzIHOAc5BzMHOQc0BzMHOQc6BzQHOgc1BzQHOgc7BzUHOwc2BzUHOwc8BzYHPAcxBzYHPAc3BzEHPQc4BzcHPQc+BzgHPgc5BzgHPgc/BzkHPwc6BzkHPwdABzoHQAc7BzoHQAdBBzsHQQc8BzsHQQdCBzwHQgc3BzwHQgc9BzcHQwc+Bz0HQwdEBz4HRAc/Bz4HRAdFBz8HRQdABz8HRQdGB0AHRgdBB0AHRgdHB0EHRwdCB0EHRwdIB0IHSAc9B0IHSAdDBz0HSQcZBxoHSQcaBxsHSQcbBxwHSQccBx0HSQcdBx4HSQceBxkHSgdEB0MHSgdFB0QHSgdGB0UHSgdHB0YHSgdIB0cHSgdDB0gHTgdMB0sHTgdPB0wHTwdNB0wHTwdQB00HUAdLB00HUAdOB0sHUQdPB04HUQdSB08HUgdQB08HUgdTB1AHUwdOB1AHUwdRB04HVAdSB1EHVAdVB1IHVQdTB1IHVQdWB1MHVgdRB1MHVgdUB1EHVwdLB0wHVwdMB00HVwdNB0sHWAdVB1QHWAdWB1UHWAdUB1YHXAdaB1kHXAddB1oHXQdbB1oHXQdeB1sHXgdZB1sHXgdcB1kHXwddB1wHXwdgB10HYAdeB10HYAdhB14HYQdcB14HYQdfB1wHYgdgB18HYgdjB2AHYwdhB2AHYwdkB2EHZAdfB2EHZAdiB18HZQdZB1oHZQdaB1sHZQdbB1kHZgdjB2IHZgdkB2MHZgdiB2QHbQdoB2cHbQduB2gHbgdpB2gHbgdvB2kHbwdqB2kHbwdwB2oHcAdrB2oHcAdxB2sHcQdsB2sHcQdyB2wHcgdnB2wHcgdtB2cHcwduB20Hcwd0B24HdAdvB24HdAd1B28HdQdwB28HdQd2B3AHdgdxB3AHdgd3B3EHdwdyB3EHdwd4B3IHeAdtB3IHeAdzB20HeQd0B3MHeQd6B3QHegd1B3QHegd7B3UHewd2B3UHewd8B3YHfAd3B3YHfAd9B3cHfQd4B3cHfQd+B3gHfgdzB3gHfgd5B3MHfwd6B3kHfweAB3oHgAd7B3oHgAeBB3sHgQd8B3sHgQeCB3wHggd9B3wHggeDB30Hgwd+B30HgweEB34HhAd5B34HhAd/B3kHhQeAB38HhQeGB4AHhgeBB4AHhgeHB4EHhweCB4EHhweIB4IHiAeDB4IHiAeJB4MHiQeEB4MHiQeKB4QHigd/B4QHigeFB38HiweGB4UHiweMB4YHjAeHB4YHjAeNB4cHjQeIB4cHjQeOB4gHjgeJB4gHjgePB4kHjweKB4kHjweQB4oHkAeFB4oHkAeLB4UHkQeMB4sHkQeSB4wHkgeNB4wHkgeTB40HkweOB40HkweUB44HlAePB44HlAeVB48HlQeQB48HlQeWB5AHlgeLB5AHlgeRB4sHlwdnB2gHlwdoB2kHlwdpB2oHlwdqB2sHlwdrB2wHlwdsB2cHmAeSB5EHmAeTB5IHmAeUB5MHmAeVB5QHmAeWB5UHmAeRB5YHnAeaB5kHnAedB5oHnQebB5oHnQeeB5sHngeZB5sHngecB5kHnwedB5wHnwegB50HoAeeB50HoAehB54HoQecB54HoQefB5wHogegB58HogejB6AHowehB6AHowekB6EHpAefB6EHpAeiB58HpQeZB5oHpQeaB5sHpQebB5kHpgejB6IHpgekB6MHpgeiB6QHqgeoB6cHqgerB6gHqwepB6gHqwesB6kHrAenB6kHrAeqB6cHrQerB6oHrQeuB6sHrgesB6sHrgevB6wHrweqB6wHrwetB6oHsAeuB60HsAexB64HsQevB64HsQeyB68HsgetB68HsgewB60HswenB6gHsweoB6kHswepB6cHtAexB7AHtAeyB7EHtAewB7IHuwe2B7UHuwe8B7YHvAe3B7YHvAe9B7cHvQe4B7cHvQe+B7gHvge5B7gHvge/B7kHvwe6B7kHvwfAB7oHwAe1B7oHwAe7B7UHwQe8B7sHwQfCB7wHwge9B7wHwgfDB70Hwwe+B70HwwfEB74HxAe/B74HxAfFB78HxQfAB78HxQfGB8AHxge7B8AHxgfBB7sHxwfCB8EHxwfIB8IHyAfDB8IHyAfJB8MHyQfEB8MHyQfKB8QHygfFB8QHygfLB8UHywfGB8UHywfMB8YHzAfBB8YHzAfHB8EHzQfIB8cHzQfOB8gHzgfJB8gHzgfPB8kHzwfKB8kHzwfQB8oH0AfLB8oH0AfRB8sH0QfMB8sH0QfSB8wH0gfHB8wH0gfNB8cH0wfOB80H0wfUB84H1AfPB84H1AfVB88H1QfQB88H1QfWB9AH1gfRB9AH1gfXB9EH1wfSB9EH1wfYB9IH2AfNB9IH2AfTB80H2QfUB9MH2QfaB9QH2gfVB9QH2gfbB9UH2wfWB9UH2wfcB9YH3AfXB9YH3AfdB9cH3QfYB9cH3QfeB9gH3gfTB9gH3gfZB9MH3wfaB9kH3wfgB9oH4AfbB9oH4AfhB9sH4QfcB9sH4QfiB9wH4gfdB9wH4gfjB90H4wfeB90H4wfkB94H5AfZB94H5AffB9kH5Qe1B7YH5Qe2B7cH5Qe3B7gH5Qe4B7kH5Qe5B7oH5Qe6B7UH5gfgB98H5gfhB+AH5gfiB+EH5gfjB+IH5gfkB+MH5gffB+QH6gfoB+cH6gfrB+gH6wfpB+gH6wfsB+kH7AfnB+kH7AfqB+cH7QfrB+oH7QfuB+sH7gfsB+sH7gfvB+wH7wfqB+wH7wftB+oH8AfuB+0H8AfxB+4H8QfvB+4H8QfyB+8H8gftB+8H8gfwB+0H8wfnB+gH8wfoB+kH8wfpB+cH9AfxB/AH9AfyB/EH9AfwB/IH+Af2B/UH+Af5B/YH+Qf3B/YH+Qf6B/cH+gf1B/cH+gf4B/UH+wf5B/gH+wf8B/kH/Af6B/kH/Af9B/oH/Qf4B/oH/Qf7B/gH/gf8B/sH/gf/B/wH/wf9B/wH/wcACP0HAAj7B/0HAAj+B/sHAQj1B/YHAQj2B/cHAQj3B/UHAgj/B/4HAggACP8HAgj+BwAI", "09": "wAb2/z8Nv/+EAOr/Pw3D/4sA3/8/Dcr/fADW/z8N2P90AM7/Pw3o/4YAyv8/Dfv/dADI/z8NDwCAAMn/Pw0kAKIAzv8/DTcAzQDQ/z8NOwDNANL/Pw1AAL8A1P8/DUQAtQDW/z8NRwCqANj/Pw1LAKAA2v8/DU4ApwDd/z8NUQCcAN//Pw1UAJMA4v8/DVYAoADl/z8NWACkAOj/Pw1aAKIA6v8/DVwApgDt/z8NXQCnAPD/Pw1eAKsA9P8/DV4ArgD2/z8NXgCtAPr/Pw1eALAA/P8/DV4ApQAAAD8NXQCgAAIAPw1cALQABQA/DVoAqwAIAD8NWACeAAsAPw1WAJoADgA/DVQAogAQAD8NUQCMABMAPw1OAKUAFQA/DUsAngAXAD8NRwCsABkAPw1DAJwAGwA/DT8AfQAdAD8NOwCKAB8APw03AM0AJAA/DSQApAAkAD8NDwCAACQAPw37/4AAHgA/Dej/hgAYAD8N1/+GAA4APw3L/4cAAgA/DcP/hgD2/z8Nv/+EAAMANA2a/4sA7/80DaD/kADc/zQNq/+AAM3/NA2+/3wAvv80DdT/hgC5/zQN8f+AALP/NA0OAIAAt/80DSwAjwC//zQNSAC2AML/NA1OAJsAxf80DVQApADI/zQNWgCbAMz/NA1gAJMA0P80DWUAjADT/zQNaQCYANj/NA1uAJsA3P80DXIAmwDg/zQNdQCZAOX/NA14AJgA6v80DXsAoADv/zQNfQCnAPT/NA1/AJcA+f80DYAAkAD+/zQNgQCRAAMANA2BAJQACAA0DYEAkQANADQNgAB/ABIANA1/AI8AFwA0DXwAlAAcADQNegChACEANA13AJwAJgA0DXUAgwAqADQNcgCRAC4ANA1uALcAMwA0DWoAqgA3ADQNZQChADoANA1gAKQAPgA0DVoAnABBADQNVACTAEQANA1OAH8ARwA0DUgAeQBPADQNLAC4AFAANA0OAIMATwA0DfD/hwBHADQN1f98ADoANA2+/3QAKgA0Daz/hQAXADQNof+QAAMANA2a/4sAAwAkDXj/kwDq/yQNgP+bANL/JA2P/4YAvv8kDaf/fACs/yQNxP+GAKT/JA3o/5AAnv8kDQ8AkwCk/yQNNADEAK3/JA1ZAJcAsf8kDWEAmAC0/yQNaQCYALn/JA1wAJgAvf8kDXcAnwDC/yQNfgCVAMf/JA2EAJQAzP8kDYkAqwDS/yQNjwCdANf/JA2TAKwA3f8kDZcAggDj/yQNmwB5AOr/JA2eAIcA8P8kDaAAmQD2/yQNoQCaAP3/JA2iAI0AAwAkDaMAZwAKACQNogBuABAAJA2hAIgAFwAkDZ4AiQAdACQNmgB4ACMAJA2ZAHYAKQAkDZcAmwAvACQNkwCCADUAJA2PAJQAOgAkDYoAqwBAACQNhACUAEUAJA1+AJsASgAkDXcAqgBOACQNcACeAFIAJA1pAI4AVgAkDWEAigBZACQNWQCYAGQAJA01AJkAZwAkDQ8AiwBhACQN6f+AAFsAJA3E/4AASAAkDaf/hQA2ACQNjf+cAB0AJA2E/40AAwAkDXj/nwACABENZP+bAOT/EQ1s/5oAx/8RDX7/lwCu/xENmP+LAJr/EQ26/5AAkP8RDeT/jQCM/xENEACTAJD/EQ07AL8Am/8RDWUAlQCf/xENbgCXAKT/EQ13AJcAqf8RDYAAlwCu/xENiACdALT/EQ2PAJYAuv8RDZYAkgDA/xENnACgAMf/EQ2jAJoAzv8RDagAmADV/xENrACcANz/EQ2wAJQA5P8RDbQAlQDr/xENtgCeAPP/EQ24AJ0A+/8RDbkAfwACABENugB7AAoAEQ25AHgAEgARDbgAfAAaABENtABdACEAEQ2xAHYAKQARDbAAjgAwABENrAB+ADcAEQ2oAH0APgARDaMAjQBFABENnQCgAEsAEQ2WAIoAUQARDY8AkwBXABENiACgAFwAEQ1/AK0AYQARDXcAngBmABENbgCTAGoAEQ1lAJMAdQARDTwAlAB7ABENEACMAHYAEQ3k/5cAawARDbr/kABWABENmf+YAD8AEQ18/4kAIQARDXH/kwACABENZP+fAAIA+gxT/5oA3v/6DFz/mgC9//oMcP+fAJ//+gyL/5QAi//6DLT/kwB7//oM4f+UAHr/+gwSAJgAff/6DEIAzACK//oMcADAAI//+gx6AMoAlP/6DIUAnACa//oMjADNAKD/+gyXAIkAp//6DJ4AywCu//oMpwCUALX/+gyvAJsAvf/6DLUAmwDF//oMuwCWAM3/+gy+AM0A1f/6DMQAYgDe//oMyACfAOf/+gzLAI8A8P/6DM0AoQD4//oMzgCUAAIA+gzOAIcACgD6DM4AbQATAPoMzACUABwA+gzIAJ8AJQD6DMYAkwAuAPoMxACCADYA+gzAAJkAPgD6DLsAlgBGAPoMtQCbAE4A+gyvAKMAVQD6DKcAnwBcAPoMnwCyAGMA+gyXAHYAaQD6DI4AmwBuAPoMhQCNAHQA+gx7AI8AeAD6DHAAlwCFAPoMQgCeAIwA+gwSAJ8AhwD6DOH/jQB4APoMtP+LAGIA+gyO/5MARgD6DG//mwAkAPoMYP+QAAIA+gxT/5sAAgDgDEv/lADa/+AMVP+aALb/4Axp/5oAlP/gDIb/mgB//+AMsv+aAGz/4Azh/5MAa//gDBUAmQBu/+AMSACtAH3/4Ax4AM0Ag//gDIMAzQCI/+AMjADNAI//4AyZAJ8Alv/gDJ8AzQCd/+AMqQDNAKX/4AyzALwArf/gDLoAswC1/+AMwADNAL7/4AzIAF8Ax//gDM4AggDQ/+AM0gB5ANr/4AzWAI8A5P/gDNgAyADu/+AM2gDFADIA4AzSALMAPADgDM4AoQBFAOAMyAChAE4A4AzCAJYAVgDgDLsAhwBeAOAMswC6AGYA4AyqALoAbQDgDKIAkAB0AOAMmQB/AHoA4AyPAJYAgADgDIQAkACGAOAMeQCUAJQA4AxIAJwAmQDgDBUAmACWAOAM4f+bAIQA4Ayy/5QAbADgDIn/kwBOAOAMaP+bACgA4AxW/40AAgDgDEv/mwABAMQMRv+aANb/xAxP/5MAr//EDGX/mgCL/8QMhP+aAHT/xAyx/5QAYf/EDOH/mABd/8QMFwCaAGD/xAxNAJUAcv/EDH8AlwB4/8QMigCgAH7/xAyVAGwAhf/EDJ8AugCM/8QMqQClAJT/xAyyAK0AnP/EDLsAqACl/8QMwwCOAK7/xAzKAHoAUwDEDMoAjwBcAMQMwwCiAGUAxAy8AI8AbgDEDLMAiQB2AMQMqgCiAH0AxAygAJgAhADEDJUAdQCKAMQMigCiAJAAxAx/AI0AoADEDE0AngCkAMQMFwCMAKIAxAzh/5MAjgDEDLH/mwB1AMQMhf+bAFQAxAxk/5QAKwDEDFH/hQABAMQMRv+aAAIApQxG/5QA1v+lDE//kACt/6UMZv+UAIf/pQyE/5oAbv+lDLH/lwBa/6UM4v+QAFb/pQwYAJQAWv+lDE4AmwBs/6UMgACTAHL/pQyLAI8Aef+lDJYAfgCA/6UMoQCYAIj/pQyrAJUAkP+lDLQAqgCZ/6UMvACkAKL/pQzEAHMAawClDLwAyQB0AKUMtADEAHwApQyrAIEAhAClDKEAlACLAKUMlgCjAJIApQyLAGgAmAClDIAAngCpAKUMTgCVAKwApQwYAJ8AqwClDOL/nwCWAKUMsf+UAH0ApQyF/5oAWQClDGT/lwAuAKUMUP+HAAIApQxG/5sAFACFDEz/kgDr/4UMVf+LAMb/hQxs/5MAo/+FDIr/jQCM/4UMtf+FAHr/hQzl/40Adf+FDBsAlAB5/4UMUACcAIr/hQyAAJMAkP+FDIwAkwCW/4UMlwCZAJ3/hQyiAJQAfQCFDLQAngCEAIUMqwCTAIsAhQyiAF0AkgCFDJcAlwCYAIUMjAB/AJ4AhQyAAGgArgCFDFAAlgCwAIUMGwCXALAAhQzl/40AnACFDLX/jQCEAIUMiv+LAGQAhQxp/5oAPQCFDFf/hgAUAIUMTP+QABEAdQxS/40A6f91DFz/hQDG/3UMcf+TAKX/dQyP/40Ajv91DLr/gAB8/3UM6f+NAHj/dQwdAJQAfP91DFIAmwCkAHUMUQB2AKcAdQwdAIsApgB1DOn/iwCTAHUMuv+GAHwAdQyQ/4cAXQB1DG//mgA4AHUMXf+FABEAdQxS/4wACgBkDFj/hgDl/2QMYv9+AMT/ZAx3/5AApf9kDJT/jQCR/2QMvv+DAID/ZAzs/5AAfP9kDB8AlACA/2QMUgCbAJMAZAxSAHYAlgBkDB8AjACVAGQM7P+NAIQAZAy+/4UAbgBkDJX/iwBRAGQMdf+QAC4AZAxj/4MACgBkDFj/hQAHAFMMYP+FAOT/Uwxp/3gAxf9TDH7/iwCo/1MMmv+NAJT/UwzD/4UAhP9TDPD/jQCA/1MMIQCaAIX/UwxRAM0AigBTDFEAzQCOAFMMIQCPAIsAUwzw/40AewBTDML/hwBmAFMMm/+XAEsAUwx8/4cAKgBTDGv/fgAHAFMMYP+AAAcAQwxo/4AA5f9DDHH/fADH/0MMhf+HAKr/Qwyg/4cAmP9DDMj/hQCI/0MM9P+LAIT/QwwkAIwAiwBDDCQAjQCHAEMM9P+HAHgAQwzI/4AAYwBDDKL/iwBJAEMMg/+GACkAQwxz/4AABwBDDGj/hQAHADoMbP+AAOb/Ogx1/3wAx/86DIn/hwCr/zoMpP+FAJn/OgzL/4QAif86DPb/hQCFADoM9v+EAHcAOgzK/4AAYgA6DKX/hwBIADoMhv+FACgAOgx3/4QABwA6DGz/hQAHADIMcP+FAOb/Mgx5/3wAyP8yDIz/hwCr/zIMpv+AAJr/MgzO/4AAhAAyDPn/bwB3ADIMzf+HAGIAMgyo/40ASAAyDIr/gAAoADIMe/+EAAcAMgxw/4UABgAiDHf/hQDl/yIMf/98AMf/IgyT/4cAqv8iDKz/fgCZ/yIM1P98AHYAIgzS/4UAYQAiDK7/jQBIACIMj/+HACcAIgyC/4QABgAiDHf/hgAEABEMf/+FAOL/EQyH/3wAxP8RDJr/hgCn/xEMsv+FAJb/EQza/8sAdAARDNj/gwBeABEMtf+GAEUAEQyW/5AAJQARDIn/hQAEABEMf/+FAAIACQyD/4UA4f8JDIv/fADD/wkMnf+GAKb/CQy2/4cAXAAJDLj/fgBEAAkMmv+NACQACQyN/4cAAgAJDIP/gAACAAEMh/+AAOH/AQyP/3wAw/8BDKH/hwCm/wEMuf+HAFoAAQy8/3wAQgABDJ7/jQAiAAEMkv+HAAIAAQyH/4AAAQDyC5H/fgDh//ILmP98AMT/8guq/4cAqP/yC8L/zQA/APILqP+AACEA8gub/4UAAQDyC5H/fAABAOoLlv98AOL/6gud/3wAxf/qC67/hwA+AOoLrv98ACAA6gug/4UAAQDqC5b/fAABAOMLnP98AOL/4wui/3wAxv/jC7P/iwA8AOMLs/+GACAA4wul/4UAAQDjC5z/fAAAAEgNEACMAGH/vwzX/24AbP/IDMj/UAB3/9AMuf9kAIT/2gyr/2gAk//hDJ//XACh/+gMlP91AK//7QyK/1wAvf/yDIL/ZADL//YMe/9oANn/+Qx2/1wA5v/8DHL/XAD0//0McP9cAAIA/Qxv/3gADwD9DHD/bgAcAPwMcv9uACoA+Qx2/24AOAD2DHv/fwBGAPIMgv9mAFQA7gyK/14AYgDoDJT/aABwAOEMnv9QAH4A2Qyq/1wAiwDRDLj/bwCWAMkMxv9oAKEAvwzV/3gAU/92DM3/bgBe/34Mvf9cAGD/gwyr/24AbP+MDJz/aAB3/5MMjf9oAIH/mgyA/3UAlP+cDHb/XACi/6AMa/9mALT/pAxi/3gAx/+pDFr/ZADc/6oMVv9sAPH/qgxR/1gABgCqDFD/WAAaAKoMT/94AC4AqwxT/3gAQQCnDFn/bgBVAKQMYP9/AGUAoAxr/2gAdgCeDHT/cQCJAJkMfv9sAJkAkwyJ/1gAsACKDJL/bAC+AIUMoP9kAMoAfgyw/2QA0wB3DML/dQBB/y4M0P9sAE7/NAzB/1wAU/81DK//dQBe/z4Mnv9oAGz/RQyO/2QAev9MDH3/eACJ/0sMaf+FAKD/Twxf/2wAs/9SDE3/XADL/1gMQ/9mAOL/WAwz/2QA/P9WDDT/ZAAUAFYMOv9cACoAWAw7/3gAOwBaDEn/aABMAFUMUv9vAFoAUgxb/2wAaQBNDGP/XAB7AE8MZv9uAIsASgxv/1wAoABFDHb/aACwADsMhP94ALQAOQyb/2gAvQA0DK//hQC7AC4Mx/94AEP/zQva/3UAT//QC8j/XABN/84Lsv9uAFf/1wue/4AAZP/cC4r/hwB0/+QLd/94AIP/3wth/4AAmP/iC1D/kwCw/+QLRv+FAMj/7QtC/2QA3//rCz7/aAD1/+gLRP9aAAkA5gtC/2gAHADqC0P/bgAvAO4LQ/91AEMA6AtC/38AVADkC0n/bABrAOALSv91AHwA5gtX/2gAhgDhC27/UgCUAN0LgP91AJsA0QuW/24AqADTC6j/eAC5ANELu/+MAL0AzgvS/4UAN/+FC8z/fwA2/4YLtf9uAD7/gAua/3UARP+KC4P/fwBV/44Lbv94AGz/lgtg/3gAh/+OC1T/eACe/5ALTP+FALb/kgtI/4UAy/+cC0f/gADe/5kLPv+HAPD/lAs4/3UAAwCTCyz/eAAXAJgLLv9oAC0AnQsm/38AQQCWCyv/fwBTAJILOf9/AGcAjQtC/4cAegCXC1P/fACJAJILZv9uAJ4Ajwt0/3gArgCCC4P/ZADAAIcLmv9oAM8Ahwux/4UA0gCGC8r/fwAo/zwLtf9/ACz/PAuZ/38AOv8yC3z/aABI/zwLaP9QAFr/QAtV/24Abv9JC0b/cQCE/zwLNP9sAJX/Pwsj/3gAq/9ACxz/XAC+/0wLFP9uANL/RwsO/1wA5v9BC//+fAD8/z8LBP9uABEARQsN/3UAJwBMCxL/hwA8AEQLG/+HAE8AQAso/4UAagA7Cyn/igCDAEgLOf91AJgAQwtI/1gAsgBBC1f/aADIADMLZv9uAMwAOwuG/1wA0QA8C5//WADNAD0Lt/94ADj/2wqc/2wAPf/YCoH/dQBG/8sKZ/9cAE3/1QpP/1oAVP/YCjb/bgBk/+EKI/9oAG7/0AoH/38AhP/SCvr+bACW/9IK6/51AK7/4Arr/lwAxv/aCun+bgDd/9IK5/5uAPX/zwrq/lAADgDXCvD+UgApAOAK7f54AEYA1grv/n0AZADSCvj+ZACCAM0KAf9kAJoA3goX/3UAqQDaCjD/aAC1ANkKSP9aALkAygpe/1oAxADWCnP/bwDCANoKif9sAMcA3Qqc/1gAN/+TCpv/aAA2/44KgP9uADn/fQpl/1IAPf+HCkr/aABO/4kKNv9NAFn/kwof/2gAcv9/Chj/WACE/4AKC/9sAJj/gAoC/2gArf+QCvz+XADD/4gK9v5kANj/fwrl/lwA8/98Ct3+aAASAIUK2f5cADIAjwrg/lgAVgCECuH+aABzAIAK8v5oAIYAewoO/2QAngCPCiD/eACtAIsKNv9sALAAiwpP/1AAwAB7CmD/WADHAIkKcv9uAM4AjwqF/2gA0QCUCpn/XAAm/0oKmf9kACf/RAp9/0MAKP8vCmD/XAA5/zoKS/9QAEj/Owo4/1wAWv9FCij/ZgBy/y4KIv9QAIH/LgoU/1wAj/8uCgL/dQCm/z8K+v5mALz/Ngrt/kUA1/8sCuP+UgD2/ygK2v5cABgAMgrf/lIAOAA+Cuj+QABXADIK8/5cAHEALgoE/24AhgApChj/ZACfAEAKJP9cALMAPAo0/1wAwgA9Ckb/UgDSACwKV/9QANwAPQpq/2YA2ABFCoH/RQDcAEwKlv9kAIr/wwzk/1wAk//NDNj/QwCa/9QMzP9QAKX/3gzC/1IAr//lDLj/TQC6/+wMr/9cAMT/8Qyn/1AAzv/2DKH/UADZ//oMnP9SAOP//gyX/1AA7f8ADZT/RQD3/wENk/9QAAEAAQ2S/2QACwABDZP/XAAVAAANlP9aAB8A/QyX/1wAKQD6DJz/ZgA0APYMof9SAD4A8gyn/1AASADsDK//UgBSAOUMuP9AAF0A3QzB/1AAZwDVDMz/XABvAM0M1/9SAHcAwwzj/2QAgP97DNz/WgCI/4IM0P9QAIn/hwzC/1wAkv+QDLb/UgCa/5cMqv9SAKL/ngyf/2QAsP+gDJj/UAC7/6QMj/9SAMj/qAyI/2QA1v+tDIL/UADl/64Mfv9YAPX/rgx7/0MABACuDHr/QwAUAK4Mef9kACIArwx8/2QAMACrDIH/XAA/AKgMhv9oAEsApAyP/1IAWACjDJb/XABmAJ0Mnv9aAHIAlwym/0MAggCODK7/WACMAIkMuP9QAJUAggzF/1AAnAB7DNT/XABy/zIM3/9YAHz/OAzT/1AAgP85DMT/XACI/0MMt/9SAJP/SQyr/1AAnf9QDJ3/ZACo/08Mjv9sALn/UwyF/1gAx/9WDHf/UADZ/1wMb/9SAOr/XAxj/1AA/f9bDGT/UAAOAFoMaP9QAB8AXAxp/2QALABeDHT/WAA4AFkMe/9cAEMAVgyC/1oATQBSDIn/UABbAFQMi/9cAGcATgyS/1AAdgBJDJj/UgCDAD8Mov9kAIUAPQy1/1gAjAA4DMX/bACKADMM2P9kAHT/0Qvm/1wAff/VC9n/UAB8/9ILx/9cAIP/2wu3/2wAjP/gC6f/bgCZ/+kLmP9kAKP/4wuH/2wAs//mC3r/eADF/+gLcv9sANf/8Qtu/1AA6P/vC2v/WAD4/+wLcP9DAAcA6gtu/1IAFQDuC3D/WgAjAPILcP9cADEA7Atu/2gAPgDoC3T/WABPAOQLdf9cAFwA6gt//1IAYwDlC5H/QwBtAOELn/9cAHMA1guw/1wAfADYC8D/ZACJANULzv9xAIwA0gvg/24Aa/+JC9z/aABq/4oLyf9cAHD/hAu0/1wAdf+OC6L/aACB/5ILkv9kAJL/mwuG/2QApv+SC33/ZAC4/5QLdv9uAMn/lgtz/2wA2f+gC3P/bADm/50LbP9uAPT/mQtm/2QAAgCXC17/ZAARAJwLXv9SACEAoQtZ/2wAMACaC1z/aAA9AJYLaP9oAEwAkgtu/24AWgCbC3z/ZgBmAJYLiv9cAHQAkwuW/2QAgQCHC6L/UACOAIsLtP9SAJkAiwvG/24AmwCKC9r/aABg/0ALyf9mAGP/QAu0/2gAbf82C53/UgB4/0ALjf9DAIX/RAt9/1oAlP9NC3L/XACk/0ALY/9aALH/QwtW/2QAwf9EC1D/UADP/1ALSv9cAN7/SwtF/1AA7f9GCzr/ZgD9/0MLPv9aAAwASQtF/1wAHQBQC0n/bgAsAEgLUP9vADoARAta/24ATgA/C1v/bwBhAEwLaP9cAHEARwt0/0MAhABFC3//UgCUADgLi/9cAJcAPwuk/1AAmgBBC7j/QwCYAEELy/9kAGz/4Aq2/1oAcP/cCqH/XgB2/88KjP9QAHz/2Qp5/0UAgf/cCmX/WgCN/+UKVv9SAJT/1ApA/2gApP/WCjb/WACx/9YKKv9kAMT/5Aoq/1AA1f/eCij/XADm/9cKJv9cAPj/1Aop/0AACgDcCi7/QwAfAOQKK/9kADQA2got/2YASgDXCjT/UABgANIKO/9SAHIA4gpN/1wAfQDeCmD/UgCGAN0Kc/9FAIkAzgqF/0MAkQDaCpX/XACQAN4Kpv9aAJMA4Qq2/0MAa/+XCrX/UgBq/5IKoP9cAG3/gQqK/0MAcP+LCnX/UgB8/44KZf83AIT/lwpT/1IAl/+DCk3/QwCk/4QKQ/9aALP/hAo8/1IAwv+UCjf/UADT/4wKMv9QAOL/hAol/1AA9/+ACh//UgANAIkKHP9QACUAlAoh/0MAPwCICiL/WABVAIQKMP9SAGMAfwpG/1AAdQCUClP/ZACAAI8KZf9aAIIAjwp5/0AAjgB/Cob/QwCUAI4Klf9aAJgAkwqk/1IAmgCZCrP/UABe/04KtP9QAF//SAqd/zMAYP80Cof/RQBt/z4Kdv9AAHj/Pwpm/1AAhf9JClr/UgCX/zIKVf9DAKL/MwpK/1AArP8yCjz/XAC9/0MKNv9SAM7/Ogor/zcA4v8wCiT/QwD5/ywKHP9FABEANwog/0MAKgBDCif/MgBAADYKMP9QAFQAMgo+/1wAYwAtCk3/UAB2AEQKV/9QAIQAQApj/1AAjwBBCnH/QwCbADAKf/9AAKMAQQqO/1IAoABJCqD/NwCjAFAKsf9QAFz/gAy9/3gAXP+ADL3/eABc/4AMvf9sAEz/3wvJ/4AAUP/fC77/fwBG/98Lxf9uACv/aAuu/4UAL/9oC6L/hQAk/2gLqf91ADP/8wqP/3gANv/zCoT/dQAt//MKi/9oACP/Tgp8/2QAI/9OCnz/aAAj/04KfP9oAFz/gAy9/3UAI/9OCnz/aABi/4kMpf+HAGP/iQyk/4cAYv+JDKT/eABa/+ILtP+RAF3/4guq/5EAVP/iC7D/fwA0/2ELkP+YADj/YQuD/5MALf9hC4v/hQBC/+IKaf+HAEb/4gpf/4UAPf/iCmX/eAAu/zcKWP9xAC7/NwpX/3UALv83Clf/dQBi/4kMpP+FAC7/NwpX/3UAcP+UDI//bgBx/5QMj/9uAHD/lAyP/2QAXv/rC5n/dQBi/+sLj/91AFn/6wuV/2QASf9vC3D/eABN/28LZP91AEL/bwtr/2gAVf/zCkX/bABY//MKOv9oAE//8wpB/1wAQP9LCjn/XABA/0sKOP9cAED/Swo4/1wAcP+UDI//aABA/0sKOP9cAIH/nQx+/4cAgf+dDH7/hwCB/50Mfv94AHT/9wt8/5EAeP/3C3H/jgBv//cLeP9/AHH/ewtX/5MAdf97C0r/kwBr/3sLUv+AAGr/AQsm/4cAbv8BCxz/hQBl/wELIv94AFr/Ywoj/28AWv9jCiP/dQBa/2MKI/91AIH/nQx+/4UAWv9jCiP/dQCW/6AMbf98AJb/oAxt/3gAlv+gDG3/bgCO//MLWP+FAJH/8wtN/4AAiP/zC1T/bgCU/3MLRP+HAJj/cws4/4cAjf9zCz//dQB8//EKCf94AH//8Qr+/ngAdv/xCgX/bgB3/0YKFv9oAHf/RgoW/2wAd/9GChb/bACW/6AMbf91AHf/RgoW/2gArv+mDF//gACu/6YMX/9/AK7/pgxf/3UAr//2C0j/jACy//YLPf+HAKn/9gtD/3UAr/9wC0L/jgCz/3ALNf+MAKj/cAs9/3wAkf/rCvb+fwCU/+sK6/5/AIv/6wrx/m8Aj/82CgT/bgCP/zYKBP9uAI//NgoE/24Arv+mDF//fwCP/zYKBP9uAMr/rAxW/4UAy/+sDFb/hQDK/6wMVv91AMz//wtC/4wAz///Czj/jADG//8LPv94AMb/fAs8/5MAyv98Cy//kQC//3wLN/9/ALX/+Qr2/oUAuP/5Cuv+gACv//kK8v51AKr/SArx/m4Aqv9ICvH+dQCq/0gK8f5xAMr/rAxW/38Aqv9ICvH+cQDo/6wMUv91AOj/rAxR/3UA6P+sDFL/aADq//sLRP9/AO3/+ws6/38A5P/7C0D/bADj/3cLJ/+AAOf/dwsa/38A3P93CyL/bgDa//MK8P51AN3/8wrl/nEA1P/zCuz+aADK/0QK3f5kAMr/RArd/mYAyv9ECt3+ZgDo/6wMUv9uAMr/RArd/mQABQCsDFD/hwAFAKwMT/+HAAUArAxQ/3gACgD6C0X/kwAOAPoLO/+RAAUA+gtB/38ABQB3CyD/mQAJAHcLFP+TAP7/dwsc/4UA+//1CvL+hwD+//UK6P6FAPX/9Qru/ngA9f9KCtX+cQD1/0oK1f51APX/SgrV/nUABQCsDFD/hQD1/0oK1f51ACEArgxQ/24AIQCuDFD/bgAgAK4MUP9kACoAAQxG/3gALQABDDv/eAAkAAEMQv9oACEAgAsk/38AJQCACxf/eAAaAIALH/9sABYA/Qr7/m4AGgD9CvD+bgARAP0K9/5kACQAUgrV/lwAJABSCtX+ZAAkAFIK1f5kACEArgxQ/24AJABSCtX+XgA+AKoMU/+HAD4AqgxT/4cAPgCqDFP/eABBAPoLSv+RAEQA+gs//44AOwD6C0b/fAA2AHYLK/+TADoAdgsf/5MAMAB2Cyb/gAA0APEKBP+GADcA8Qr5/oUALgDxCgD/dQBRADkK5/5uAFEAOQrn/nUAUQA5Cuf+dQA+AKoMU/+AAFEAOQrn/nUAWACmDF7/fwBYAKYMXv9/AFgApgxe/24AVQD2C1H/hwBYAPYLRv+FAE8A9gtN/3UAUQBzCzP/jABWAHMLJv+HAEsAcwsu/3gAXgDsCgn/fwBiAOwK/v54AFgA7AoF/24AdgA3CgD/aAB2ADcKAP9uAHYANwoA/24AWACmDF7/eAB2ADcKAP9sAG8Aogxt/38AbwCiDGz/fwBvAKIMbf9uAHEA9QtW/4cAdAD1C0v/hwBrAPULUv91AG8AdwtN/4wAcwB3C0D/igBoAHcLSP94AIwA/Aoc/38AkAD8ChH/fACGAPwKGP9uAJcAUQoY/2wAlwBRChj/bgCXAFEKGP9uAG8Aogxt/3gAlwBRChj/bgCEAJwMff+HAIQAnAx8/4cAhACcDH3/eACKAPQLbv+OAI0A9Atj/4wAhAD0C2r/fACPAHgLZf+TAJQAeAtY/5EAiQB4C2D/fwCpAP4KNv+FAKwA/gos/4UAowD+CjL/dQCxAFwKMf9uALEAXAox/3UAsABcCjH/dQCEAJwMff+AALEAXAox/3UAngCUDIv/bwCeAJQMi/9vAJ0AlAyL/2YAmgDqC4z/eACeAOoLgv94AJQA6guI/2gArwBuC3T/fwCzAG4LZ/98AKgAbgtv/24AvQDzCk7/bgDAAPMKRP9uALcA8wpK/2QAyQBJCkn/XADJAEkKSP9kAMkASQpJ/2QAngCUDIv/bgDJAEkKSf9kALsAiQya/4cAuwCJDJn/hwC7AIkMmf94AKUA4gul/5MAqQDiC5r/kQCgAOILof9/AMoAYQuE/5kAzgBhC3f/kwDDAGELf/+FAMIA4Qpt/4cAxQDhCmL/hgC8AOEKaf94ANkANgpk/3EA2QA2CmP/dQDZADYKY/91ALsAiQyZ/4UA2QA2CmP/dQDMAIEMsP91AMwAgQyv/3UAzACBDK//aACxAOMLvf9/ALUA4wuy/3gArADjC7n/bADZAGwLqv9/AN0AbAue/38A0gBsC6b/bgDFAPMKk/91AMkA8wqI/28AwADzCo//ZgDaAFIKgf9kANoAUgqB/2QA2gBSCoH/ZADMAIEMr/9uANoAUgqB/2QAjf/qDFIAdQCN/+oMUgB1AI3/6gxSAGgAPf8LDCYAeAA+/wsMIQB8ADv/CwwkAGwADv9OC2MAfwAQ/04LXQB/AAr/TgtgAHEAI/+mCsEAdQAl/6YKvAB1ACD/pgq/AGgALv8OCuoAaAAu/w4K6gBsAC7/DgrqAGQAjf/qDFIAbgAu/w4K6gBoAKr/7AxAAHwAqv/sDEAAZACq/+wMQABuAKr/7AxAAHUAqv/sDEAAbgCq/+wMQABuAIf/bwxqAH8AmP9vDFoAXACW/28MTQB1AIL/bwxFAG4AeP9vDE0AbgB8/28MZQBuAFr/Agw0AIUAdf8CDBkAaABy/wIMAwB8AFD/Agz0/3UAQf8CDAMAdQBI/wIMLAB4AE7/pAtbAIwAcv+kCzwAdQBu/6QLJACFAEH/pAsTAH8ALv+kCyQAfAA2/6QLUgCFAC3/HQuEAH8AV/8dC2cAdQBS/x0LUAB8AB7/HQtAAHgACP8dC1AAbgAS/x0LfACFAED/sgrDAG8AaP+yCqkAbgBj/7IKlAB1ADL/sgqGAHUAHf+yCpQAZAAm/7IKvAB/ADv/WQrmAGgAVv9ZCs4AbABS/1kKuwBuADH/WQquAGwAI/9ZCrsAWgAp/1kK4AB4AFb/EArYAFwAVv8QCtgAZgBW/xAK2ABsAFb/EArYAGQAVf8QCtgAUgBV/xAK2AB1AKr/7AxAAG4AVv8QCtgAZACv/+oMZAB/AK//6gxkAH8Ar//qDGQAbgAq/wcMPACFAC7/BwwvAIUAJP8HDDgAdQAs/0oLegCHADH/SgtrAIcAI/9KC3QAeABC/6IK1wB/AEf/ogrKAH8AOv+iCtIAbgAa/woK/ABuABr/Cgr8AHEAGv8KCvwAaACv/+oMZAB4ABr/Cgr8AG4Atv/sDFIAdQC2/+wMUgBcALb/7AxSAGgAtv/sDFIAbgC2/+wMUgBoALb/7AxSAGgAcf9rDHwAeACC/2sMbABcAID/awxfAG4Aa/9rDFcAbgBi/2sMXwBsAGb/awx3AGwAMf/+C0YAfwBM//4LKwBkAEn//gsVAHUAJ//+CwYAbwAY//4LFQBuAB///gs+AHEAOv+gC20AhQBf/6ALTgBuAFr/oAs2AH8ALv+gCyUAfAAa/6ALNgB1ACP/oAtkAH8AP/8YC5YAeABp/xgLeQBuAGT/GAtiAHUAMf8YC1IAdQAa/xgLYgBoACT/GAuOAH8ATP+uCtUAbgB0/64KuwBsAG//rgqmAG4APv+uCpgAbgAp/64KpgBcADL/rgrOAHgAJP9VCvgAZAA//1UK4ABoADz/VQrNAGgAG/9VCsAAaAAM/1UKzQBSABL/VQryAHUALP8MCuoAXAAs/wwK6gBkACz/DArqAGYALP8MCuoAXAAs/wwK6gBSACz/DArqAG4Atv/sDFIAaAAs/wwK6gBkAI7/6gx2AIUAjv/qDHYAhQCO/+oMdgB1AB7/AgxOAIwAIv8CDEEAjAAY/wIMSgB4ADr/RguMAI4AQP9GC30AkQAy/0YLhgB/AB//ngrpAIUAJP+eCtwAhwAX/54K5AB1ABL/BQoOAXUAEv8FCg4BeAAS/wUKDgFuAI7/6gx2AH8AEv8FCg4BdQCV/+wMZQBuAJX/7AxkAFoAlf/sDGQAZACV/+wMZABoAJT/7AxkAGQAlP/sDGQAZABL/2YMjgB1AFz/Zgx+AFoAWv9mDHEAaABF/2YMaQBoADz/ZgxxAGYAQP9mDIkAZgAp//oLWAB4AEX/+gs9AFwAQf/6CycAbwAf//oLGABsABD/+gsnAGwAF//6C1AAbgBO/5wLfwB/AHL/nAtgAGwAbv+cC0gAeABC/5wLNwB1AC7/nAtIAG8ANv+cC3YAeABC/xQLqABxAGz/FAuLAGgAZ/8UC3QAbgAz/xQLZABuAB3/FAt0AGQAJv8UC6AAeAAs/6oK5wBoAFT/qgrNAGgAT/+qCrgAaAAe/6oKqgBsAAn/qgq4AFwAEv+qCuAAdQD+/lEKCgFcABn/UQryAGQAFv9RCt8AZAD0/lEK0gBkAOb+UQrfAFAA7P5RCgQBbgAj/wgK/ABaACT/CAr8AFwAJP8ICvwAZAAj/wgK/ABcACP/CAr8AFAAI/8ICvwAaACV/+wMZABmACP/CAr8AFwAcP/qDIgAjABw/+oMiACMAG//6gyIAH0AM//+C2AAkQA2//4LUwCTAC3//gtcAH8AHf9BC54AmQAi/0ELjwCZABT/QQuYAIcABP+ZCvsAjAAJ/5kK7gCMAPv+mQr2AHwAJ/8BCiABfwAn/wEKIAF/ACf/AQogAXUAb//qDIgAhwAn/wEKIAF8AHb/7Ax3AGwAdv/sDHYAUgB2/+wMdgBcAHb/7Ax2AGQAdv/sDHYAXAB2/+wMdgBcAE//YgygAG4AYP9iDJAAUgBe/2IMgwBkAEn/Ygx7AGQAQP9iDIMAZABE/2IMmwBkAD7/9gtqAHUAWf/2C08AXABW//YLOQBsADT/9gsqAGgAJf/2CzkAZgAs//YLYgBoAEz/mAuRAHgAcP+YC3IAaABs/5gLWgB1AD//mAtJAG4ALP+YC1oAbAA0/5gLiAB1ABv/EAu6AG4ARf8QC50AZABA/xALhgBsAAz/EAt2AGwA9v4QC4YAXAD//hALsgBvAA3/pgr5AGQANf+mCt8AZAAw/6YKygBkAP/+pgq8AGYA6v6mCsoAWADz/qYK8gBuAAL/TQocAVwAHf9NCgQBXAAa/00K8QBcAPn+TQrkAFwA6v5NCvEAUADw/k0KFgFsADn/AwoOAVIAOf8DCg4BWgA5/wMKDgFcADn/AwoOAVIAOf8DCg4BUAA5/wMKDgFkAHb/7Ax2AF4AOf8DCg4BWgB5AOoMUgB1AHkA6gxSAHUAeQDqDFIAaAC9AG0MHAB4AL4AbQwZAHwAvABtDBsAbAC4AOQLAgB/ALkA5Av+/38AtwDkCwAAcQDAAAAL4/91AMEAAAvg/3UAvwAAC+L/aADxADMKpv9oAPEAMwqm/2wA8QAzCqb/ZAB5AOoMUgBuAPEAMwqm/2gAVgDsDEEAfABWAOwMQABkAFYA7AxAAG4AVgDsDEAAdQBWAOwMQABuAFYA7AxBAG4AggCuDFUAfwCOAK4MSABcAI0Argw9AHUAfgCuDDYAbgB4AK4MPQBuAHoArgxSAG4AmQBmDAwAhQCkAGYMAABoAKMAZgz3/3wAlQBmDPH/dQCPAGYM9/91AJIAZgwJAHgAoAAeDPT/jACrAB4M5v91AKoAHgza/4UAnAAeDNP/fwCXAB4M2v98AJkAHgzw/4UAmQDJCwIAfwCnAMkL7/91AKUAyQvg/3wAlADJC9b/eACMAMkL4P9uAI8AyQv8/4UAoAAkC+j/bwCuACQL2P9uAKwAJAvK/3UAmwAkC8L/dQCUACQLyv9kAJcAJAvj/38AvgA8Crr/aADGADwKsP9sAMUAPAqo/24AuwA8CqL/bAC2ADwKqP9aALgAPAq3/3gAyQA1CpT/XADJADUKlP9mAMkANQqU/2wAyQA1CpT/ZADJADUKlP9SAMkANQqU/3UAVgDsDEAAbgDJADUKlP9kAHMA6gxkAH8AcwDqDGQAfwBzAOoMZABuAKsAaAwwAIUArQBoDCoAhQCpAGgMLgB1AKUA3wsXAIcApwDfCw4AhwCiAN8LEwB4ALcA/Ar4/38AuAD8CvD/fwC0APwK9f9uAO0ALwq4/24A7QAvCrj/cQDtAC8KuP9oAHMA6gxkAHgA7QAvCrj/bgBmAOwMUwB1AGYA7AxSAFwAZgDsDFIAaABmAOwMUgBuAGYA7AxSAGgAZgDsDFMAaACMAKoMZwB4AJgAqgxaAFwAlgCqDE8AbgCIAKoMSABuAIEAqgxPAGwAhACqDGQAbACdAGIMHgB/AKgAYgwSAGQApgBiDAkAdQCZAGIMAwBvAJMAYgwJAG4AlgBiDBsAcQCiABoMBgCFAK0AGgz4/24ArAAaDOz/fwCeABoM5f98AJgAGgzs/3UAmwAaDAIAfwCeAMULFAB4AK0AxQsBAG4AqwDFC/L/dQCZAMUL6P91AJIAxQvy/2gAlQDFCw4AfwCsACAL+v9uALoAIAvq/2wAuAAgC9z/bgCnACAL1P9uAKAAIAvc/1wAowAgC/X/eADPADgKzP9kANgAOArC/2gA1gA4Crr/aADMADgKtP9oAMcAOAq6/1IAyQA4Csn/dQDbADEKpv9cANwAMQqm/2QA3AAxCqb/ZgDbADEKpv9cANsAMQqm/1IA2wAxCqb/bgBmAOwMUgBoANsAMQqm/2QAdwDqDHYAhQB3AOoMdgCFAHcA6gx2AHUArwBkDEIAjACxAGQMPACMAK0AZAxAAHgAtADbCykAjgC2ANsLIACRALIA2wslAH8AyAD4CgoAhQDKAPgKAgCHAMYA+AoHAHUA9AArCsr/dQD0ACsKyv94APQAKwrK/24AdwDqDHYAfwD0ACsKyv91AGoA7AxlAG4AagDsDGQAWgBqAOwMZABkAGoA7AxkAGgAaQDsDGQAZABpAOwMZQBkAI0Apwx5AHUAmQCnDGwAWgCYAKcMYQBoAIkApwxaAGgAgwCnDGEAZgCFAKcMdgBmAKEAXgwwAHgArABeDCQAXACrAF4MGwBvAJ0AXgwVAGwAmABeDBsAbACaAF4MLQBuAKwAFgwYAH8AtwAWDAoAbAC2ABYM/v94AKkAFgz3/3UAowAWDP7/bwClABYMFAB4ALAAwAsmAHEAvgDACxMAaAC8AMALBABuAKsAwAv6/24AowDACwQAZACmAMALIAB4AL4AHAsMAGgAzAAcC/z/aADKABwL7v9oALkAHAvm/2wAsgAcC+7/XAC1ABwLBwB1AN0ANAre/1wA5gA0CtT/ZADlADQKzP9kANoANArG/2QA1QA0Csz/UADXADQK2/9uAOMALQq4/1oA4wAtCrj/XADjAC0KuP9kAOMALQq4/1wA4gAtCrj/UADiAC0KuP9oAGoA7AxkAGYA4wAtCrj/XAAxAAEAAAAxADIAAQAyAAIAAQAyADMAAgAzAAMAAgAzADQAAwA0AAQAAwA0ADUABAA1AAUABAA1ADYABQA2AAYABQA2ADcABgA3AAcABgA3ADgABwA4AAgABwA4ADkACAA5AAkACAA5ADoACQA6AAoACQA6ADsACgA7AAsACgA7ADwACwA8AAwACwA8AD0ADAA9AA0ADAA9AD4ADQA+AA4ADQA+AD8ADgA/AA8ADgA/AEAADwBAABAADwBAAEEAEABBABEAEABBAEIAEQBCABIAEQBCAEMAEgBDABMAEgBDAEQAEwBEABQAEwBEAEUAFABFABUAFABFAEYAFQBGABYAFQBGAEcAFgBHABcAFgBHAEgAFwBIABgAFwBIAEkAGABJABkAGABJAEoAGQBKABoAGQBKAEsAGgBLABsAGgBLAEwAGwBMABwAGwBMAE0AHABNAB0AHABNAE4AHQBOAB4AHQBOAE8AHgBPAB8AHgBPAFAAHwBQACAAHwBQAFEAIABRACEAIABRAFIAIQBSACIAIQBSAFMAIgBTACMAIgBTAFQAIwBUACQAIwBUAFUAJABVACUAJABVAFYAJQBWACYAJQBWAFcAJgBXACcAJgBXAFgAJwBYACgAJwBYAFkAKABZACkAKABZAFoAKQBaACoAKQBaAFsAKgBbACsAKgBbAFwAKwBcACwAKwBcAF0ALABdAC0ALABdAF4ALQBeAC4ALQBeAF8ALgBfAC8ALgBfAGAALwBgADAALwBgAGEAMABiADIAMQBiAGMAMgBjADMAMgBjAGQAMwBkADQAMwBkAGUANABlADUANABlAGYANQBmADYANQBmAGcANgBnADcANgBnAGgANwBoADgANwBoAGkAOABpADkAOABpAGoAOQBqADoAOQBqAGsAOgBrADsAOgBrAGwAOwBsADwAOwBsAG0APABtAD0APABtAG4APQBuAD4APQBuAG8APgBvAD8APgBvAHAAPwBwAEAAPwBwAHEAQABxAEEAQABxAHIAQQByAEIAQQByAHMAQgBzAEMAQgBzAHQAQwB0AEQAQwB0AHUARAB1AEUARAB1AHYARQB2AEYARQB2AHcARgB3AEcARgB3AHgARwB4AEgARwB4AHkASAB5AEkASAB5AHoASQB6AEoASQB6AHsASgB7AEsASgB7AHwASwB8AEwASwB8AH0ATAB9AE0ATAB9AH4ATQB+AE4ATQB+AH8ATgB/AE8ATgB/AIAATwCAAFAATwCAAIEAUACBAFEAUACBAIIAUQCCAFIAUQCCAIMAUgCDAFMAUgCDAIQAUwCEAFQAUwCEAIUAVACFAFUAVACFAIYAVQCGAFYAVQCGAIcAVgCHAFcAVgCHAIgAVwCIAFgAVwCIAIkAWACJAFkAWACJAIoAWQCKAFoAWQCKAIsAWgCLAFsAWgCLAIwAWwCMAFwAWwCMAI0AXACNAF0AXACNAI4AXQCOAF4AXQCOAI8AXgCPAF8AXgCPAJAAXwCQAGAAXwCQAJEAYACRAGEAYACRAJIAYQCTAGMAYgCTAJQAYwCUAGQAYwCUAJUAZACVAGUAZACVAJYAZQCWAGYAZQCWAJcAZgCXAGcAZgCXAJgAZwCYAGgAZwCYAJkAaACZAGkAaACZAJoAaQCaAGoAaQCaAJsAagCbAGsAagCbAJwAawCcAGwAawCcAJ0AbACdAG0AbACdAJ4AbQCeAG4AbQCeAJ8AbgCfAG8AbgCfAKAAbwCgAHAAbwCgAKEAcAChAHEAcAChAKIAcQCiAHIAcQCiAKMAcgCjAHMAcgCjAKQAcwCkAHQAcwCkAKUAdAClAHUAdAClAKYAdQCmAHYAdQCmAKcAdgCnAHcAdgCnAKgAdwCoAHgAdwCoAKkAeACpAHkAeACpAKoAeQCqAHoAeQCqAKsAegCrAHsAegCrAKwAewCsAHwAewCsAK0AfACtAH0AfACtAK4AfQCuAH4AfQCuAK8AfgCvAH8AfgCvALAAfwCwAIAAfwCwALEAgACxAIEAgACxALIAgQCyAIIAgQCyALMAggCzAIMAggCzALQAgwC0AIQAgwC0ALUAhAC1AIUAhAC1ALYAhQC2AIYAhQC2ALcAhgC3AIcAhgC3ALgAhwC4AIgAhwC4ALkAiAC5AIkAiAC5ALoAiQC6AIoAiQC6ALsAigC7AIsAigC7ALwAiwC8AIwAiwC8AL0AjAC9AI0AjAC9AL4AjQC+AI4AjQC+AL8AjgC/AI8AjgC/AMAAjwDAAJAAjwDAAMEAkADBAJEAkADBAMIAkQDCAJIAkQDCAMMAkgDEAJQAkwDEAMUAlADFAJUAlADFAMYAlQDGAJYAlQDGAMcAlgDHAJcAlgDHAMgAlwDIAJgAlwDIAMkAmADJAJkAmADJAMoAmQDKAJoAmQDKAMsAmgDLAJsAmgDLAMwAmwDMAJwAmwDMAM0AnADNAJ0AnADNAM4AnQDOAJ4AnQDOAM8AngDPAJ8AngDPANAAnwDQAKAAnwDQANEAoADRAKEAoADRANIAoQDSAKIAoQDSANMAogDTAKMAogDTANQAowDUAKQAowDUANUApADVAKUApADVANYApQDWAKYApQDWANcApgDXAKcApgDXANgApwDYAKgApwDYANkAqADZAKkAqADZANoAqQDaAKoAqQDaANsAqgDbAKsAqgDbANwAqwDcAKwAqwDcAN0ArADdAK0ArADdAN4ArQDeAK4ArQDeAN8ArgDfAK8ArgDfAOAArwDgALAArwDgAOEAsADhALEAsADhAOIAsQDiALIAsQDiAOMAsgDjALMAsgDjAOQAswDkALQAswDkAOUAtADlALUAtADlAOYAtQDmALYAtQDmAOcAtgDnALcAtgDnAOgAtwDoALgAtwDoAOkAuADpALkAuADpAOoAuQDqALoAuQDqAOsAugDrALsAugDrAOwAuwDsALwAuwDsAO0AvADtAL0AvADtAO4AvQDuAL4AvQDuAO8AvgDvAL8AvgDvAPAAvwDwAMAAvwDwAPEAwADxAMEAwADxAPIAwQDyAMIAwQDyAPMAwgDzAMMAwgDzAPQAwwD1AMUAxAD1APYAxQD2AMYAxQD2APcAxgD3AMcAxgD3APgAxwD4AMgAxwD4APkAyAD5AMkAyAD5APoAyQD6AMoAyQD6APsAygD7AMsAygD7APwAywD8AMwAywD8AP0AzAD9AM0AzAD9AP4AzQD+AM4AzQD+AP8AzgD/AM8AzgD/AAABzwAAAdAAzwAAAQEB0AABAdEA0AABAQIB0QACAdIA0QACAQMB0gADAdMA0gADAQQB0wAEAdQA0wAEAQUB1AAFAdUA1AAFAQYB1QAGAdYA1QAGAQcB1gAHAdcA1gAHAQgB1wAIAdgA1wAIAQkB2AAJAdkA2AAJAQoB2QAKAdoA2QAKAQsB2gALAdsA2gAMAeIA4QAMAQ0B4gANAeMA4gANAQ4B4wAOAeQA4wAOAQ8B5AAPAeUA5AAPARAB5QAQAeYA5QAQAREB5gARAecA5gARARIB5wASAegA5wASARMB6AATAekA6AATARQB6QAUAeoA6QAUARUB6gAVAesA6gAVARYB6wAWAewA6wAWARcB7AAXAe0A7AAXARgB7QAYAe4A7QAYARkB7gAZAe8A7gAZARoB7wAaAfAA7wAaARsB8AAbAfEA8AAbARwB8QAcAfIA8QAcAR0B8gAdAfMA8gAdAR4B8wAeAfQA8wAeAR8B9AAgAfYA9QAgASEB9gAhAfcA9gAhASIB9wAiAfgA9wAiASMB+AAjAfkA+AAjASQB+QAkAfoA+QAkASUB+gAlAfsA+gAlASYB+wAmAfwA+wAmAScB/AAnAf0A/AAnASgB/QAoAf4A/QAoASkB/gApAf8A/gApASoB/wAqAQAB/wAqASsBAAErAQEBAAErASwBAQEsAQIBAQEsAS0BAgEtAQMBAgEtAS4BAwEuAQQBAwEuAS8BBAEvAQUBBAEvATABBQEwAQYBBQExARABDwExATIBEAEyAREBEAEyATMBEQEzARIBEQEzATQBEgE0ARMBEgE0ATUBEwE1ARQBEwE1ATYBFAE2ARUBFAE2ATcBFQE3ARYBFQE3ATgBFgE4ARcBFgE4ATkBFwE5ARgBFwE5AToBGAE6ARkBGAE6ATsBGQE7ARoBGQE7ATwBGgE8ARsBGgE8AT0BGwE9ARwBGwE9AT4BHAE+AR0BHAE+AT8BHQE/AR4BHQE/AUABHgFAAR8BHgFAAUEBHwFCASEBIAFCAUMBIQFDASIBIQFDAUQBIgFEASMBIgFEAUUBIwFFASQBIwFFAUYBJAFGASUBJAFGAUcBJQFHASYBJQFHAUgBJgFIAScBJgFIAUkBJwFJASgBJwFJAUoBKAFKASkBKAFKAUsBKQFLASoBKQFLAUwBKgFMASsBKgFMAU0BKwFNASwBKwFNAU4BLAFOAS0BLAFOAU8BLQFPAS4BLQFPAVABLgFQAS8BLgFQAVEBLwFRATABLwFSATQBMwFSAVMBNAFTATUBNAFTAVQBNQFUATYBNQFUAVUBNgFVATcBNgFVAVYBNwFWATgBNwFWAVcBOAFXATkBOAFXAVgBOQFYAToBOQFYAVkBOgFZATsBOgFZAVoBOwFaATwBOwFaAVsBPAFbAT0BPAFbAVwBPQFcAT4BPQFcAV0BPgFdAT8BPgFdAV4BPwFeAUABPwFeAV8BQAFfAUEBQAFfAWABQQFhAUMBQgFhAWIBQwFiAUQBQwFiAWMBRAFjAUUBRAFjAWQBRQFkAUYBRQFkAWUBRgFlAUcBRgFlAWYBRwFmAUgBRwFmAWcBSAFnAUkBSAFnAWgBSQFoAUoBSQFoAWkBSgFpAUsBSgFpAWoBSwFqAUwBSwFqAWsBTAFrAU0BTAFrAWwBTQFsAU4BTQFtAVQBUwFtAW4BVAFuAVUBVAFuAW8BVQFvAVYBVQFvAXABVgFwAVcBVgFwAXEBVwFxAVgBVwFxAXIBWAFyAVkBWAFyAXMBWQFzAVoBWQFzAXQBWgF0AVsBWgF0AXUBWwF1AVwBWwF1AXYBXAF2AV0BXAF2AXcBXQF3AV4BXQF3AXgBXgF4AV8BXgF4AXkBXwF5AWABXwF5AXoBYAF7AWIBYQF7AXwBYgF8AWMBYgF8AX0BYwF9AWQBYwF9AX4BZAF+AWUBZAF+AX8BZQF/AWYBZQF/AYABZgGAAWcBZgGAAYEBZwGBAWgBZwGBAYIBaAGCAWkBaAGDAXQBcwGDAYQBdAGEAXUBdAGEAYUBdQGFAXYBdQGFAYYBdgGGAXcBdgGGAYcBdwGHAXgBdwGHAYgBeAGIAXkBeAGIAYkBeQGJAXoBeQGJAYoBegGLAXwBewGLAYwBfAGMAX0BfAGMAY0BfQGNAX4BfQGNAY4BfgGOAX8BfgGOAY8BfwGPAYABfwGPAZABgAGQAYEBgAGQAZEBgQGRAYIBgQGRAZIBggGTAYQBgwGTAZQBhAGUAYUBhAGUAZUBhQGVAYYBhQGVAZYBhgGWAYcBhgGWAZcBhwGXAYgBhwGXAZgBiAGYAYkBiAGYAZkBiQGZAYoBiQGZAZoBigGbAYwBiwGbAZwBjAGcAY0BjAGcAZ0BjQGdAY4BjQGdAZ4BjgGeAY8BjgGeAZ8BjwGfAZABjwGfAaABkAGgAZEBkAGgAaEBkQGhAZIBkQGhAaIBkgGjAZQBkwGjAaQBlAGkAZUBlAGkAaUBlQGlAZYBlQGlAaYBlgGmAZcBlgGmAacBlwGnAZgBlwGnAagBmAGoAZkBmAGoAakBmQGpAZoBmQGpAaoBmgGrAZwBmwGrAawBnAGsAZ0BnAGsAa0BnQGtAZ4BnQGtAa4BngGuAZ8BngGuAa8BnwGvAaABnwGvAbABoAGwAaEBoAGwAbEBoQGxAaIBoQGyAaUBpAGyAbMBpQGzAaYBpQGzAbQBpgG0AacBpgG0AbUBpwG1AagBpwG1AbYBqAG2AakBqAG2AbcBqQG3AaoBqQG3AbgBqgG5AawBqwG5AboBrAG6Aa0BrAG6AbsBrQG7Aa4BrQG7AbwBrgG8Aa8BrgG8Ab0BrwG9AbABrwG9Ab4BsAG+AbEBsAG/AbQBswG/AcABtAHAAbUBtAHAAcEBtQHBAbYBtQHBAcIBtgHCAbcBtgHCAcMBtwHDAbgBtwHDAcQBuAHFAboBuQHFAcYBugHGAbsBugHGAccBuwHHAbwBuwHHAcgBvAHIAb0BvAHIAckBvQHJAb4BvQHKAcABvwHKAcsBwAHLAcEBwAHLAcwBwQHMAcIBwQHMAc0BwgHNAcMBwgHNAc4BwwHOAcQBwwHOAc8BxAHQAcYBxQHQAdEBxgHRAccBxgHRAdIBxwHSAcgBxwHSAdMByAHTAckByAHTAdQByQHVAcwBywHVAdYBzAHWAc0BzAHWAdcBzQHXAc4BzQHXAdgBzgHYAc8BzgHYAdkBzwHaAdEB0AHaAdsB0QHbAdIB0QHbAdwB0gHcAdMB0gHcAd0B0wHdAdQB0wHdAd4B1AHfAdYB1QHfAeAB1gHgAdcB1gHgAeEB1wHhAdgB1wHhAeIB2AHiAdkB2AHiAeMB2QHkAdsB2gHkAeUB2wHlAdwB2wHlAeYB3AHmAd0B3AHmAecB3QHnAd4B3QHoAeEB4AHoAekB4QHpAeIB4QHpAeoB4gHqAeMB4gHqAesB4wHsAeUB5AHsAe0B5QHtAeYB5QHtAe4B5gHuAecB5gHuAe8B5wHwAekB6AHwAfEB6QHxAeoB6QHxAfIB6gHyAesB6gHyAfMB6wH0Ae0B7AH0AfUB7QH1Ae4B7QH1AfYB7gH2Ae8B7gH2AfcB7wH4AfIB8QH4AfkB8gH5AfMB8gH5AfoB8wH7AfUB9AH7AfwB9QH8AfYB9QH8Af0B9gH9AfcB9gH+AfkB+AH+Af8B+QH/AfoB+QH/AQAC+gEBAvwB+wEBAgIC/AECAv0B/AECAgMC/QEEAv8B/gEEAgUC/wEFAgAC/wEFAgYCAAIHAgAAAQAHAgEAAgAHAgIAAwAHAgMABAAHAgQABQAHAgUABgAHAgYABwAHAgcACAAHAggACQAHAgkACgAHAgoACwAHAgsADAAHAgwADQAHAg0ADgAHAg4ADwAHAg8AEAAHAhAAEQAHAhEAEgAHAhIAEwAHAhMAFAAHAhQAFQAHAhUAFgAHAhYAFwAHAhcAGAAHAhgAGQAHAhkAGgAHAhoAGwAHAhsAHAAHAhwAHQAHAh0AHgAHAh4AHwAHAh8AIAAHAiAAIQAHAiEAIgAHAiIAIwAHAiMAJAAHAiQAJQAHAiUAJgAHAiYAJwAHAicAKAAHAigAKQAHAikAKgAHAioAKwAHAisALAAHAiwALQAHAi0ALgAHAi4ALwAHAi8AMAAIAgkCIQIJAiICIQIJAgoCIgIKAiMCIgIKAgsCIwILAiQCIwILAgwCJAIMAiUCJAIMAg0CJQINAiYCJQINAg4CJgIOAicCJgIOAg8CJwIPAigCJwIPAhACKAIQAikCKAIQAhECKQIRAioCKQIRAhICKgISAisCKgISAhMCKwITAiwCKwITAhQCLAIUAi0CLAIUAhUCLQIVAi4CLQIVAhYCLgIWAi8CLgIWAhcCLwIXAjACLwIXAhgCMAIYAjECMAIYAhkCMQIZAjICMQIZAhoCMgIaAjMCMgIaAhsCMwIbAjQCMwIbAhwCNAIcAjUCNAIcAh0CNQIdAjYCNQIdAh4CNgIeAjcCNgIeAh8CNwIfAjgCNwIfAiACOAIgAjkCOAIhAiICOgIiAjsCOgIiAiMCOwIjAjwCOwIjAiQCPAIkAj0CPAIkAiUCPQIlAj4CPQIlAiYCPgImAj8CPgImAicCPwInAkACPwInAigCQAIoAkECQAIoAikCQQIpAkICQQIpAioCQgIqAkMCQgIqAisCQwIrAkQCQwIrAiwCRAIsAkUCRAIsAi0CRQItAkYCRQItAi4CRgIuAkcCRgIuAi8CRwIvAkgCRwIvAjACSAIwAkkCSAIwAjECSQIxAkoCSQIxAjICSgIyAksCSgIyAjMCSwIzAkwCSwIzAjQCTAI0Ak0CTAI0AjUCTQI1Ak4CTQI1AjYCTgI2Ak8CTgI2AjcCTwI3AlACTwI3AjgCUAI4AlECUAI4AjkCUQI5AlICUQI6AjsCUwI7AlQCUwI7AjwCVAI8AlUCVAI8Aj0CVQI9AlYCVQI9Aj4CVgI+AlcCVgI+Aj8CVwI/AlgCVwI/AkACWAJAAlkCWAJAAkECWQJBAloCWQJBAkICWgJCAlsCWgJCAkMCWwJDAlwCWwJDAkQCXAJEAl0CXAJEAkUCXQJFAl4CXQJFAkYCXgJGAl8CXgJGAkcCXwJHAmACXwJHAkgCYAJIAmECYAJIAkkCYQJJAmICYQJJAkoCYgJKAmMCYgJKAksCYwJLAmQCYwJLAkwCZAJMAmUCZAJMAk0CZQJNAmYCZQJNAk4CZgJOAmcCZgJOAk8CZwJPAmgCZwJPAlACaAJQAmkCaAJQAlECaQJRAmoCaQJRAlICagJSAmsCagJTAlQCbAJUAm0CbAJUAlUCbQJVAm4CbQJVAlYCbgJWAm8CbgJWAlcCbwJXAnACbwJXAlgCcAJYAnECcAJYAlkCcQJZAnICcQJZAloCcgJaAnMCcgJaAlsCcwJbAnQCcwJbAlwCdAJcAnUCdAJcAl0CdQJdAnYCdQJdAl4CdgJeAncCdgJeAl8CdwJfAngCdwJfAmACeAJgAnkCeAJgAmECeQJhAnoCeQJhAmICegJiAnsCegJiAmMCewJjAnwCewJjAmQCfAJkAn0CfAJkAmUCfQJlAn4CfQJlAmYCfgJmAn8CfgJmAmcCfwJnAoACfwJnAmgCgAJoAoECgAJoAmkCgQJpAoICgQJpAmoCggJqAoMCggJqAmsCgwJrAoQCgwJsAm0ChQJtAoYChQJtAm4ChgJuAocChgJuAm8ChwJvAogChwJvAnACiAJwAokCiAJwAnECiQJxAooCiQJxAnICigJyAosCigJyAnMCiwJzAowCiwJzAnQCjAJ0Ao0CjAJ0AnUCjQJ1Ao4CjQJ1AnYCjgJ2Ao8CjgJ2AncCjwJ3ApACjwJ3AngCkAJ4ApECkAJ4AnkCkQJ5ApICkQJ5AnoCkgJ6ApMCkgJ6AnsCkwJ7ApQCkwJ7AnwClAJ8ApUClAJ8An0ClQJ9ApYClQJ9An4ClgJ+ApcClgJ+An8ClwJ/ApgClwJ/AoACmAKAApkCmAKAAoECmQKBApoCmQKBAoICmgKCApsCmgKCAoMCmwKDApwCmwKDAoQCnAKEAp0CnAKFAoYCngKGAp8CngKGAocCnwKHAqACnwKHAogCoAKIAqECoAKIAokCoQKJAqICoQKJAooCogKKAqMCogKKAosCowKLAqQCowKLAowCpAKMAqUCpAKMAo0CpQKNAqYCpQKNAo4CpgKOAqcCpgKOAo8CpwKPAqgCpwKPApACqAKQAqkCqAKQApECqQKRAqoCqQKRApICqgKSAqsCqgKSApMCqwKTAqwCqwKTApQCrAKUAq0CrAKUApUCrQKVAq4CrQKVApYCrgKWAq8CrgKWApcCrwKXArACrwKXApgCsAKYArECsAKYApkCsQKZArICsQKZApoCsgKaArMCsgKaApsCswKbArQCswKbApwCtAKcArUCtAKcAp0CtQKdArYCtQKeAp8CtwKfArgCtwKfAqACuAKgArkCuAKgAqECuQKhAroCuQKhAqICugKiArsCugKiAqMCuwKjArwCuwKjAqQCvAKkAr0CvAKkAqUCvQKlAr4CvQKlAqYCvgKmAr8CvgKmAqcCvwKnAsACvwKnAqgCwAKoAsECwAKoAqkCwQKpAsICwQKpAqoCwgKqAsMCwgKqAqsCwwKrAsQCwwKrAqwCxAKsAsUCxAKsAq0CxQKtAsYCxQKtAq4CxgKuAscCxgKuAq8CxwKvAsgCxwKvArACyAKwAskCyAKwArECyQKxAsoCyQKxArICygKyAssCygKyArMCywKzAswCywKzArQCzAK0As0CzAK0ArUCzQK1As4CzQK1ArYCzgK2As8CzgK3ArgC0AK4AtEC0AK4ArkC0QK5AtIC0QK5AroC0gK6AtMC0gK6ArsC0wK7AtQC0wK7ArwC1AK8AtUC1AK8Ar0C1QK9AtYC1QK9Ar4C1gK+AtcC1gK+Ar8C1wK/AtgC1wK/AsAC2ALAAtkC2ALAAsEC2QLBAtoC2QLBAsIC2gLCAtsC2gLCAsMC2wLDAtwC2wLDAsQC3ALEAt0C3ALEAsUC3QLFAt4C3QLFAsYC3gLGAt8C3gLGAscC3wLHAuAC3wLHAsgC4ALIAuEC4ALIAskC4QLJAuIC4QLJAsoC4gLKAuMC4gLKAssC4wLLAuQC4wLLAswC5ALMAuUC5ALMAs0C5QLNAuYC5QLNAs4C5gLOAucC5gLOAs8C5wLPAugC5wICA+oC6QICAwMD6gIDA+sC6gIDAwQD6wIEA+wC6wIEAwUD7AIFA+0C7AIFAwYD7QIGA+4C7QIGAwcD7gIHA+8C7gIHAwgD7wIIA/AC7wIIAwkD8AIJA/EC8AIJAwoD8QIKA/IC8QIKAwsD8gILA/MC8gILAwwD8wIMA/QC8wIMAw0D9AINA/UC9AINAw4D9QIOA/YC9QIOAw8D9gIPA/cC9gIPAxAD9wIQA/gC9wIQAxED+AIRA/kC+AIRAxID+QISA/oC+QISAxMD+gITA/sC+gITAxQD+wIUA/wC+wIUAxUD/AIVA/0C/AIVAxYD/QIWA/4C/QIWAxcD/gIXA/8C/gIXAxgD/wIYAwAD/wIYAxkDAAMZAwEDAAMZAxoDAQMbAwMDAgMbAxwDAwMcAwQDAwMcAx0DBAMdAwUDBAMdAx4DBQMeAwYDBQMeAx8DBgMfAwcDBgMfAyADBwMgAwgDBwMgAyEDCAMhAwkDCAMhAyIDCQMiAwoDCQMiAyMDCgMjAwsDCgMjAyQDCwMkAwwDCwMkAyUDDAMlAw0DDAMlAyYDDQMmAw4DDQMmAycDDgMnAw8DDgMnAygDDwMoAxADDwMoAykDEAMpAxEDEAMpAyoDEQMqAxIDEQMqAysDEgMrAxMDEgMrAywDEwMsAxQDEwMsAy0DFAMtAxUDFAMtAy4DFQMuAxYDFQMuAy8DFgMvAxcDFgMvAzADFwMwAxgDFwMwAzEDGAMxAxkDGAMxAzIDGQMyAxoDGQMyAzMDGgM0AxwDGwM0AzUDHAM1Ax0DHAM1AzYDHQM2Ax4DHQM2AzcDHgM3Ax8DHgM3AzgDHwM4AyADHwM4AzkDIAM5AyEDIAM5AzoDIQM6AyIDIQM6AzsDIgM7AyMDIgM7AzwDIwM8AyQDIwM8Az0DJAM9AyUDJAM9Az4DJQM+AyYDJQM+Az8DJgM/AycDJgM/A0ADJwNAAygDJwNAA0EDKANBAykDKANBA0IDKQNCAyoDKQNCA0MDKgNDAysDKgNDA0QDKwNEAywDKwNEA0UDLANFAy0DLANFA0YDLQNGAy4DLQNGA0cDLgNHAy8DLgNHA0gDLwNIAzADLwNIA0kDMANJAzEDMANJA0oDMQNKAzIDMQNKA0sDMgNLAzMDMgNLA0wDMwNNAzUDNANNA04DNQNOAzYDNQNOA08DNgNPAzcDNgNPA1ADNwNQAzgDNwNQA1EDOANRAzkDOANRA1IDOQNSAzoDOQNSA1MDOgNTAzsDOgNTA1QDOwNUAzwDOwNUA1UDPANVAz0DPANVA1YDPQNWAz4DPQNWA1cDPgNXAz8DPgNXA1gDPwNYA0ADPwNYA1kDQANZA0EDQANZA1oDQQNaA0IDQQNaA1sDQgNbA0MDQgNbA1wDQwNcA0QDQwNcA10DRANdA0UDRANdA14DRQNeA0YDRQNeA18DRgNfA0cDRgNfA2ADRwNgA0gDRwNgA2EDSANhA0kDSANhA2IDSQNiA0oDSQNiA2MDSgNjA0sDSgNjA2QDSwNkA0wDSwNkA2UDTANmA04DTQNmA2cDTgNnA08DTgNnA2gDTwNoA1ADTwNoA2kDUANpA1EDUANpA2oDUQNqA1IDUQNqA2sDUgNrA1MDUgNrA2wDUwNsA1QDUwNsA20DVANtA1UDVANtA24DVQNuA1YDVQNuA28DVgNvA1cDVgNvA3ADVwNwA1gDVwNwA3EDWANxA1kDWANxA3IDWQNyA1oDWQNyA3MDWgNzA1sDWgNzA3QDWwN0A1wDWwN0A3UDXAN1A10DXAN1A3YDXQN2A14DXQN2A3cDXgN3A18DXgN3A3gDXwN4A2ADXwN4A3kDYAN5A2EDYAN5A3oDYQN6A2IDYQN6A3sDYgN7A2MDYgN7A3wDYwN8A2QDYwN8A30DZAN9A2UDZAN9A34DZQN/A2cDZgN/A4ADZwOAA2gDZwOAA4EDaAOBA2kDaAOBA4IDaQOCA2oDaQOCA4MDagODA2sDagODA4QDawOEA2wDawOEA4UDbAOFA20DbAOFA4YDbQOGA24DbQOGA4cDbgOHA28DbgOHA4gDbwOIA3ADbwOIA4kDcAOJA3EDcAOJA4oDcQOKA3IDcQOKA4sDcgOLA3MDcgOLA4wDcwOMA3QDcwOMA40DdAONA3UDdAONA44DdQOOA3YDdQOOA48DdgOPA3cDdgOPA5ADdwOQA3gDdwOQA5EDeAORA3kDeAORA5IDeQOSA3oDeQOSA5MDegOTA3sDegOTA5QDewOUA3wDewOUA5UDfAOVA30DfAOVA5YDfQOWA34DfQOWA5cDfgOYA4ADfwOYA5kDgAOZA4EDgAOZA5oDgQOaA4IDgQOaA5sDggObA4MDggObA5wDgwOcA4QDgwOcA50DhAOdA4UDhAOdA54DhQOeA4YDhQOeA58DhgOfA4cDhgOfA6ADhwOgA4gDhwOgA6EDiAOhA4kDiAOhA6IDiQOiA4oDiQOiA6MDigOjA4sDigOjA6QDiwOkA4wDiwOkA6UDjAOlA40DjAOlA6YDjQOmA44DjQOmA6cDjgOnA48DjgOnA6gDjwOoA5ADjwOoA6kDkAOpA5EDkAOpA6oDkQOqA5IDkQOqA6sDkgOrA5MDkgOrA6wDkwOsA5QDkwOsA60DlAOtA5UDlAOtA64DlQOuA5YDlQOuA68DlgOvA5cDlgOvA7ADlwOxA5kDmAOxA7IDmQOyA5oDmQOyA7MDmgOzA5sDmgOzA7QDmwO0A5wDmwO0A7UDnAO1A50DnAO1A7YDnQO2A54DnQO2A7cDngO3A58DngO3A7gDnwO4A6ADnwO4A7kDoAO5A6EDoAO5A7oDoQO6A6IDoQO6A7sDogO7A6MDogO7A7wDowO8A6QDowO8A70DpAO9A6UDpAO9A74DpQO+A6YDpQO+A78DpgO/A6cDpgO/A8ADpwPAA6gDpwPAA8EDqAPBA6kDqAPBA8IDqQPCA6oDqQPCA8MDqgPDA6sDqgPDA8QDqwPEA6wDqwPEA8UDrAPFA60DrAPFA8YDrQPGA64DrQPGA8cDrgPHA68DrgPHA8gDrwPIA7ADrwPIA8kDsAMJAggC6QIKAgkC6gILAgoC6wIMAgsC7AINAgwC7QIOAg0C7gIPAg4C7wIQAg8C8AIRAhAC8QISAhEC8gITAhIC8wIUAhMC9AIVAhQC9QIWAhUC9gIXAhYC9wIYAhcC+AIZAhgC+QIaAhkC+gIbAhoC+wIcAhsC/AIdAhwC/QIeAh0C/gIfAh4C/wIgAh8CAAM5AiACAQNSAjkCGgNrAlICMwOEAmsCTAOdAoQCZQO2Ap0CfgPPArYClwPoAs8CsAPnAugCyQPmAucCyAPlAuYCxwPkAuUCxgPjAuQCxQPiAuMCxAPhAuICwwPgAuECwgPfAuACwQPeAt8CwAPdAt4CvwPcAt0CvgPbAtwCvQPaAtsCvAPZAtoCuwPYAtkCugPXAtgCuQPWAtcCuAPVAtYCtwPUAtUCtgPTAtQCtQPSAtMCtAPRAtICswPQAtECsgO3AtACsQOeArcCmAOFAp4CfwNsAoUCZgNTAmwCTQM6AlMCNAMhAjoCGwMIAiECAgMJAukC6gIKAuoC6wILAusC7AIMAuwC7QINAu0C7gIOAu4C7wIPAu8C8AIQAvAC8QIRAvEC8gISAvIC8wITAvMC9AIUAvQC9QIVAvUC9gIWAvYC9wIXAvcC+AIYAvgC+QIZAvkC+gIaAvoC+wIbAvsC/AIcAvwC/QIdAv0C/gIeAv4C/wIfAv8CAAMgAgADAQM5AgEDGgNSAhoDMwNrAjMDTAOEAkwDZQOdAmUDfgO2An4DlwPPApcDsAPoArADyQPnAskDyAPmAsgDxwPlAscDxgPkAsYDxQPjAsUDxAPiAsQDwwPhAsMDwgPgAsIDwQPfAsEDwAPeAsADvwPdAr8DvgPcAr4DvQPbAr0DvAPaArwDuwPZArsDugPYAroDuQPXArkDuAPWArgDtwPVArcDtgPUArYDtQPTArUDtAPSArQDswPRArMDsgPQArIDsQO3ArEDmAOeApgDfwOFAn8DZgNsAmYDTQNTAk0DNAM6AjQDGwMhAhsDAgMIAgID6QLNA8sDygPNA84DywPOA8wDywPOA88DzAPPA8oDzAPPA80DygPQA84DzQPQA9EDzgPRA88DzgPRA9IDzwPSA80DzwPSA9ADzQPTA9ED0APTA9QD0QPUA9ID0QPUA9UD0gPVA9AD0gPVA9MD0APWA9QD0wPWA9cD1APXA9UD1APXA9gD1QPYA9MD1QPYA9YD0wPZA8oDywPZA8sDzAPZA8wDygPaA9cD1gPaA9gD1wPaA9YD2APeA9wD2wPeA98D3APfA90D3APfA+AD3QPgA9sD3QPgA94D2wPhA98D3gPhA+ID3wPiA+AD3wPiA+MD4APjA94D4APjA+ED3gPkA+ID4QPkA+UD4gPlA+MD4gPlA+YD4wPmA+ED4wPmA+QD4QPnA+UD5APnA+gD5QPoA+YD5QPoA+kD5gPpA+QD5gPpA+cD5APqA9sD3APqA9wD3QPqA90D2wPrA+gD5wPrA+kD6APrA+cD6QPvA+0D7APvA/AD7QPwA+4D7QPwA/ED7gPxA+wD7gPxA+8D7APyA/AD7wPyA/MD8APzA/ED8APzA/QD8QP0A+8D8QP0A/ID7wP1A/MD8gP1A/YD8wP2A/QD8wP2A/cD9AP3A/ID9AP3A/UD8gP4A/YD9QP4A/kD9gP5A/cD9gP5A/oD9wP6A/UD9wP6A/gD9QP7A+wD7QP7A+0D7gP7A+4D7AP8A/kD+AP8A/oD+QP8A/gD+gMABP4D/QMABAEE/gMBBP8D/gMBBAIE/wMCBP0D/wMCBAAE/QMDBAEEAAQDBAQEAQQEBAIEAQQEBAUEAgQFBAAEAgQFBAMEAAQGBAQEAwQGBAcEBAQHBAUEBAQHBAgEBQQIBAMEBQQIBAYEAwQJBAcEBgQJBAoEBwQKBAgEBwQKBAsECAQLBAYECAQLBAkEBgQMBP0D/gMMBP4D/wMMBP8D/QMNBAoECQQNBAsECgQNBAkECwQRBA8EDgQRBBIEDwQSBBAEDwQSBBMEEAQTBA4EEAQTBBEEDgQUBBIEEQQUBBUEEgQVBBMEEgQVBBYEEwQWBBEEEwQWBBQEEQQXBBUEFAQXBBgEFQQYBBYEFQQYBBkEFgQZBBQEFgQZBBcEFAQaBBgEFwQaBBsEGAQbBBkEGAQbBBwEGQQcBBcEGQQcBBoEFwQdBA4EDwQdBA8EEAQdBBAEDgQeBBsEGgQeBBwEGwQeBBoEHAQiBCAEHwQiBCMEIAQjBCEEIAQjBCQEIQQkBB8EIQQkBCIEHwQlBCMEIgQlBCYEIwQmBCQEIwQmBCcEJAQnBCIEJAQnBCUEIgQoBCYEJQQoBCkEJgQpBCcEJgQpBCoEJwQqBCUEJwQqBCgEJQQrBCkEKAQrBCwEKQQsBCoEKQQsBC0EKgQtBCgEKgQtBCsEKAQuBB8EIAQuBCAEIQQuBCEEHwQvBCwEKwQvBC0ELAQvBCsELQQzBDEEMAQzBDQEMQQ0BDIEMQQ0BDUEMgQ1BDAEMgQ1BDMEMAQ2BDQEMwQ2BDcENAQ3BDUENAQ3BDgENQQ4BDMENQQ4BDYEMwQ5BDcENgQ5BDoENwQ6BDgENwQ6BDsEOAQ7BDYEOAQ7BDkENgQ8BDoEOQQ8BD0EOgQ9BDsEOgQ9BD4EOwQ+BDkEOwQ+BDwEOQQ/BDAEMQQ/BDEEMgQ/BDIEMARABD0EPARABD4EPQRABDwEPgREBEIEQQREBEUEQgRFBEMEQgRFBEYEQwRGBEEEQwRGBEQEQQRHBEUERARHBEgERQRIBEYERQRIBEkERgRJBEQERgRJBEcERARKBEgERwRKBEsESARLBEkESARLBEwESQRMBEcESQRMBEoERwRNBEsESgRNBE4ESwROBEwESwROBE8ETARPBEoETARPBE0ESgRQBEEEQgRQBEIEQwRQBEMEQQRRBE4ETQRRBE8ETgRRBE0ETwRVBFMEUgRVBFYEUwRWBFQEUwRWBFcEVARXBFIEVARXBFUEUgRYBFYEVQRYBFkEVgRZBFcEVgRZBFoEVwRaBFUEVwRaBFgEVQRbBFkEWARbBFwEWQRcBFoEWQRcBF0EWgRdBFgEWgRdBFsEWAReBFwEWwReBF8EXARfBF0EXARfBGAEXQRgBFsEXQRgBF4EWwRhBFIEUwRhBFMEVARhBFQEUgRiBF8EXgRiBGAEXwRiBF4EYARmBGQEYwRmBGcEZARnBGUEZARnBGgEZQRoBGMEZQRoBGYEYwRpBGcEZgRpBGoEZwRqBGgEZwRqBGsEaARrBGYEaARrBGkEZgRsBGoEaQRsBG0EagRtBGsEagRtBG4EawRuBGkEawRuBGwEaQRvBG0EbARvBHAEbQRwBG4EbQRwBHEEbgRxBGwEbgRxBG8EbARyBGMEZARyBGQEZQRyBGUEYwRzBHAEbwRzBHEEcARzBG8EcQR3BHUEdAR3BHgEdQR4BHYEdQR4BHkEdgR5BHQEdgR5BHcEdAR6BHgEdwR6BHsEeAR7BHkEeAR7BHwEeQR8BHcEeQR8BHoEdwR9BHsEegR9BH4EewR+BHwEewR+BH8EfAR/BHoEfAR/BH0EegSABH4EfQSABIEEfgSBBH8EfgSBBIIEfwSCBH0EfwSCBIAEfQSDBHQEdQSDBHUEdgSDBHYEdASEBIEEgASEBIIEgQSEBIAEggSIBIYEhQSIBIkEhgSJBIcEhgSJBIoEhwSKBIUEhwSKBIgEhQSLBIkEiASLBIwEiQSMBIoEiQSMBI0EigSNBIgEigSNBIsEiASOBIwEiwSOBI8EjASPBI0EjASPBJAEjQSQBIsEjQSQBI4EiwSRBI8EjgSRBJIEjwSSBJAEjwSSBJMEkASTBI4EkASTBJEEjgSUBIUEhgSUBIYEhwSUBIcEhQSVBJIEkQSVBJMEkgSVBJEEkwSZBJcElgSZBJoElwSaBJgElwSaBJsEmASbBJYEmASbBJkElgScBJoEmQScBJ0EmgSdBJsEmgSdBJ4EmwSeBJkEmwSeBJwEmQSfBJ0EnASfBKAEnQSgBJ4EnQSgBKEEngShBJwEngShBJ8EnASiBKAEnwSiBKMEoASjBKEEoASjBKQEoQSkBJ8EoQSkBKIEnwSlBJYElwSlBJcEmASlBJgElgSmBKMEogSmBKQEowSmBKIEpASqBKgEpwSqBKsEqASrBKkEqASrBKwEqQSsBKcEqQSsBKoEpwStBKsEqgStBK4EqwSuBKwEqwSuBK8ErASvBKoErASvBK0EqgSwBK4ErQSwBLEErgSxBK8ErgSxBLIErwSyBK0ErwSyBLAErQSzBLEEsASzBLQEsQS0BLIEsQS0BLUEsgS1BLAEsgS1BLMEsAS2BKcEqAS2BKgEqQS2BKkEpwS3BLQEswS3BLUEtAS3BLMEtQS7BLkEuAS7BLwEuQS8BLoEuQS8BL0EugS9BLgEugS9BLsEuAS+BLwEuwS+BL8EvAS/BL0EvAS/BMAEvQTABLsEvQTABL4EuwTBBL8EvgTBBMIEvwTCBMAEvwTCBMMEwATDBL4EwATDBMEEvgTEBMIEwQTEBMUEwgTFBMMEwgTFBMYEwwTGBMEEwwTGBMQEwQTHBLgEuQTHBLkEugTHBLoEuATIBMUExATIBMYExQTIBMQExgTMBMoEyQTMBM0EygTNBMsEygTNBM4EywTOBMkEywTOBMwEyQTPBM0EzATPBNAEzQTQBM4EzQTQBNEEzgTRBMwEzgTRBM8EzATSBNAEzwTSBNME0ATTBNEE0ATTBNQE0QTUBM8E0QTUBNIEzwTVBNME0gTVBNYE0wTWBNQE0wTWBNcE1ATXBNIE1ATXBNUE0gTYBMkEygTYBMoEywTYBMsEyQTZBNYE1QTZBNcE1gTZBNUE1wTdBNsE2gTdBN4E2wTeBNwE2wTeBN8E3ATfBNoE3ATfBN0E2gTgBN4E3QTgBOEE3gThBN8E3gThBOIE3wTiBN0E3wTiBOAE3QTjBOEE4ATjBOQE4QTkBOIE4QTkBOUE4gTlBOAE4gTlBOME4ATmBOQE4wTmBOcE5ATnBOUE5ATnBOgE5QToBOME5QToBOYE4wTpBNoE2wTpBNsE3ATpBNwE2gTqBOcE5gTqBOgE5wTqBOYE6ATuBOwE6wTuBO8E7ATvBO0E7ATvBPAE7QTwBOsE7QTwBO4E6wTxBO8E7gTxBPIE7wTyBPAE7wTyBPME8ATzBO4E8ATzBPEE7gT0BPIE8QT0BPUE8gT1BPME8gT1BPYE8wT2BPEE8wT2BPQE8QT3BPUE9AT3BPgE9QT4BPYE9QT4BPkE9gT5BPQE9gT5BPcE9AT6BOsE7AT6BOwE7QT6BO0E6wT7BPgE9wT7BPkE+AT7BPcE+QQCBf0E/AQCBQMF/QQDBf4E/QQDBQQF/gQEBf8E/gQEBQUF/wQFBQAF/wQFBQYFAAUGBQEFAAUGBQcFAQUHBfwEAQUHBQIF/AQIBQMFAgUIBQkFAwUJBQQFAwUJBQoFBAUKBQUFBAUKBQsFBQULBQYFBQULBQwFBgUMBQcFBgUMBQ0FBwUNBQIFBwUNBQgFAgUOBQkFCAUOBQ8FCQUPBQoFCQUPBRAFCgUQBQsFCgUQBREFCwURBQwFCwURBRIFDAUSBQ0FDAUSBRMFDQUTBQgFDQUTBQ4FCAUUBQ8FDgUUBRUFDwUVBRAFDwUVBRYFEAUWBREFEAUWBRcFEQUXBRIFEQUXBRgFEgUYBRMFEgUYBRkFEwUZBQ4FEwUZBRQFDgUaBRUFFAUaBRsFFQUbBRYFFQUbBRwFFgUcBRcFFgUcBR0FFwUdBRgFFwUdBR4FGAUeBRkFGAUeBR8FGQUfBRQFGQUfBRoFFAUgBRsFGgUgBSEFGwUhBRwFGwUhBSIFHAUiBR0FHAUiBSMFHQUjBR4FHQUjBSQFHgUkBR8FHgUkBSUFHwUlBRoFHwUlBSAFGgUmBSEFIAUmBScFIQUnBSIFIQUnBSgFIgUoBSMFIgUoBSkFIwUpBSQFIwUpBSoFJAUqBSUFJAUqBSsFJQUrBSAFJQUrBSYFIAUsBfwE/QQsBf0E/gQsBf4E/wQsBf8EAAUsBQAFAQUsBQEF/AQtBScFJgUtBSgFJwUtBSkFKAUtBSoFKQUtBSsFKgUtBSYFKwUxBS8FLgUxBTIFLwUyBTAFLwUyBTMFMAUzBS4FMAUzBTEFLgU0BTIFMQU0BTUFMgU1BTMFMgU1BTYFMwU2BTEFMwU2BTQFMQU3BTUFNAU3BTgFNQU4BTYFNQU4BTkFNgU5BTQFNgU5BTcFNAU6BTgFNwU6BTsFOAU7BTkFOAU7BTwFOQU8BTcFOQU8BToFNwU9BS4FLwU9BS8FMAU9BTAFLgU+BTsFOgU+BTwFOwU+BToFPAVFBUAFPwVFBUYFQAVGBUEFQAVGBUcFQQVHBUIFQQVHBUgFQgVIBUMFQgVIBUkFQwVJBUQFQwVJBUoFRAVKBT8FRAVKBUUFPwVLBUYFRQVLBUwFRgVMBUcFRgVMBU0FRwVNBUgFRwVNBU4FSAVOBUkFSAVOBU8FSQVPBUoFSQVPBVAFSgVQBUUFSgVQBUsFRQVRBUwFSwVRBVIFTAVSBU0FTAVSBVMFTQVTBU4FTQVTBVQFTgVUBU8FTgVUBVUFTwVVBVAFTwVVBVYFUAVWBUsFUAVWBVEFSwVXBVIFUQVXBVgFUgVYBVMFUgVYBVkFUwVZBVQFUwVZBVoFVAVaBVUFVAVaBVsFVQVbBVYFVQVbBVwFVgVcBVEFVgVcBVcFUQVdBVgFVwVdBV4FWAVeBVkFWAVeBV8FWQVfBVoFWQVfBWAFWgVgBVsFWgVgBWEFWwVhBVwFWwVhBWIFXAViBVcFXAViBV0FVwVjBV4FXQVjBWQFXgVkBV8FXgVkBWUFXwVlBWAFXwVlBWYFYAVmBWEFYAVmBWcFYQVnBWIFYQVnBWgFYgVoBV0FYgVoBWMFXQVpBWQFYwVpBWoFZAVqBWUFZAVqBWsFZQVrBWYFZQVrBWwFZgVsBWcFZgVsBW0FZwVtBWgFZwVtBW4FaAVuBWMFaAVuBWkFYwVvBT8FQAVvBUAFQQVvBUEFQgVvBUIFQwVvBUMFRAVvBUQFPwVwBWoFaQVwBWsFagVwBWwFawVwBW0FbAVwBW4FbQVwBWkFbgV0BXIFcQV0BXUFcgV1BXMFcgV1BXYFcwV2BXEFcwV2BXQFcQV3BXUFdAV3BXgFdQV4BXYFdQV4BXkFdgV5BXQFdgV5BXcFdAV6BXgFdwV6BXsFeAV7BXkFeAV7BXwFeQV8BXcFeQV8BXoFdwV9BXsFegV9BX4FewV+BXwFewV+BX8FfAV/BXoFfAV/BX0FegWABXEFcgWABXIFcwWABXMFcQWBBX4FfQWBBX8FfgWBBX0FfwWIBYMFggWIBYkFgwWJBYQFgwWJBYoFhAWKBYUFhAWKBYsFhQWLBYYFhQWLBYwFhgWMBYcFhgWMBY0FhwWNBYIFhwWNBYgFggWOBYkFiAWOBY8FiQWPBYoFiQWPBZAFigWQBYsFigWQBZEFiwWRBYwFiwWRBZIFjAWSBY0FjAWSBZMFjQWTBYgFjQWTBY4FiAWUBY8FjgWUBZUFjwWVBZAFjwWVBZYFkAWWBZEFkAWWBZcFkQWXBZIFkQWXBZgFkgWYBZMFkgWYBZkFkwWZBY4FkwWZBZQFjgWaBZUFlAWaBZsFlQWbBZYFlQWbBZwFlgWcBZcFlgWcBZ0FlwWdBZgFlwWdBZ4FmAWeBZkFmAWeBZ8FmQWfBZQFmQWfBZoFlAWgBZsFmgWgBaEFmwWhBZwFmwWhBaIFnAWiBZ0FnAWiBaMFnQWjBZ4FnQWjBaQFngWkBZ8FngWkBaUFnwWlBZoFnwWlBaAFmgWmBaEFoAWmBacFoQWnBaIFoQWnBagFogWoBaMFogWoBakFowWpBaQFowWpBaoFpAWqBaUFpAWqBasFpQWrBaAFpQWrBaYFoAWsBacFpgWsBa0FpwWtBagFpwWtBa4FqAWuBakFqAWuBa8FqQWvBaoFqQWvBbAFqgWwBasFqgWwBbEFqwWxBaYFqwWxBawFpgWyBYIFgwWyBYMFhAWyBYQFhQWyBYUFhgWyBYYFhwWyBYcFggWzBa0FrAWzBa4FrQWzBa8FrgWzBbAFrwWzBbEFsAWzBawFsQW3BbUFtAW3BbgFtQW4BbYFtQW4BbkFtgW5BbQFtgW5BbcFtAW6BbgFtwW6BbsFuAW7BbkFuAW7BbwFuQW8BbcFuQW8BboFtwW9BbsFugW9Bb4FuwW+BbwFuwW+Bb8FvAW/BboFvAW/Bb0FugXABb4FvQXABcEFvgXBBb8FvgXBBcIFvwXCBb0FvwXCBcAFvQXDBbQFtQXDBbUFtgXDBbYFtAXEBcEFwAXEBcIFwQXEBcAFwgXLBcYFxQXLBcwFxgXMBccFxgXMBc0FxwXNBcgFxwXNBc4FyAXOBckFyAXOBc8FyQXPBcoFyQXPBdAFygXQBcUFygXQBcsFxQXRBcwFywXRBdIFzAXSBc0FzAXSBdMFzQXTBc4FzQXTBdQFzgXUBc8FzgXUBdUFzwXVBdAFzwXVBdYF0AXWBcsF0AXWBdEFywXXBdIF0QXXBdgF0gXYBdMF0gXYBdkF0wXZBdQF0wXZBdoF1AXaBdUF1AXaBdsF1QXbBdYF1QXbBdwF1gXcBdEF1gXcBdcF0QXdBdgF1wXdBd4F2AXeBdkF2AXeBd8F2QXfBdoF2QXfBeAF2gXgBdsF2gXgBeEF2wXhBdwF2wXhBeIF3AXiBdcF3AXiBd0F1wXjBd4F3QXjBeQF3gXkBd8F3gXkBeUF3wXlBeAF3wXlBeYF4AXmBeEF4AXmBecF4QXnBeIF4QXnBegF4gXoBd0F4gXoBeMF3QXpBeQF4wXpBeoF5AXqBeUF5AXqBesF5QXrBeYF5QXrBewF5gXsBecF5gXsBe0F5wXtBegF5wXtBe4F6AXuBeMF6AXuBekF4wXvBeoF6QXvBfAF6gXwBesF6gXwBfEF6wXxBewF6wXxBfIF7AXyBe0F7AXyBfMF7QXzBe4F7QXzBfQF7gX0BekF7gX0Be8F6QX1BcUFxgX1BcYFxwX1BccFyAX1BcgFyQX1BckFygX1BcoFxQX2BfAF7wX2BfEF8AX2BfIF8QX2BfMF8gX2BfQF8wX2Be8F9AX6BfgF9wX6BfsF+AX7BfkF+AX7BfwF+QX8BfcF+QX8BfoF9wX9BfsF+gX9Bf4F+wX+BfwF+wX+Bf8F/AX/BfoF/AX/Bf0F+gUABv4F/QUABgEG/gUBBv8F/gUBBgIG/wUCBv0F/wUCBgAG/QUDBgEGAAYDBgQGAQYEBgIGAQYEBgUGAgYFBgAGAgYFBgMGAAYGBvcF+AUGBvgF+QUGBvkF9wUHBgQGAwYHBgUGBAYHBgMGBQYOBgkGCAYOBg8GCQYPBgoGCQYPBhAGCgYQBgsGCgYQBhEGCwYRBgwGCwYRBhIGDAYSBg0GDAYSBhMGDQYTBggGDQYTBg4GCAYUBg8GDgYUBhUGDwYVBhAGDwYVBhYGEAYWBhEGEAYWBhcGEQYXBhIGEQYXBhgGEgYYBhMGEgYYBhkGEwYZBg4GEwYZBhQGDgYaBhUGFAYaBhsGFQYbBhYGFQYbBhwGFgYcBhcGFgYcBh0GFwYdBhgGFwYdBh4GGAYeBhkGGAYeBh8GGQYfBhQGGQYfBhoGFAYgBhsGGgYgBiEGGwYhBhwGGwYhBiIGHAYiBh0GHAYiBiMGHQYjBh4GHQYjBiQGHgYkBh8GHgYkBiUGHwYlBhoGHwYlBiAGGgYmBiEGIAYmBicGIQYnBiIGIQYnBigGIgYoBiMGIgYoBikGIwYpBiQGIwYpBioGJAYqBiUGJAYqBisGJQYrBiAGJQYrBiYGIAYsBicGJgYsBi0GJwYtBigGJwYtBi4GKAYuBikGKAYuBi8GKQYvBioGKQYvBjAGKgYwBisGKgYwBjEGKwYxBiYGKwYxBiwGJgYyBi0GLAYyBjMGLQYzBi4GLQYzBjQGLgY0Bi8GLgY0BjUGLwY1BjAGLwY1BjYGMAY2BjEGMAY2BjcGMQY3BiwGMQY3BjIGLAY4BggGCQY4BgkGCgY4BgoGCwY4BgsGDAY4BgwGDQY4Bg0GCAY5BjMGMgY5BjQGMwY5BjUGNAY5BjYGNQY5BjcGNgY5BjIGNwY9BjsGOgY9Bj4GOwY+BjwGOwY+Bj8GPAY/BjoGPAY/Bj0GOgZABj4GPQZABkEGPgZBBj8GPgZBBkIGPwZCBj0GPwZCBkAGPQZDBkEGQAZDBkQGQQZEBkIGQQZEBkUGQgZFBkAGQgZFBkMGQAZGBkQGQwZGBkcGRAZHBkUGRAZHBkgGRQZIBkMGRQZIBkYGQwZJBjoGOwZJBjsGPAZJBjwGOgZKBkcGRgZKBkgGRwZKBkYGSAZRBkwGSwZRBlIGTAZSBk0GTAZSBlMGTQZTBk4GTQZTBlQGTgZUBk8GTgZUBlUGTwZVBlAGTwZVBlYGUAZWBksGUAZWBlEGSwZXBlIGUQZXBlgGUgZYBlMGUgZYBlkGUwZZBlQGUwZZBloGVAZaBlUGVAZaBlsGVQZbBlYGVQZbBlwGVgZcBlEGVgZcBlcGUQZdBlgGVwZdBl4GWAZeBlkGWAZeBl8GWQZfBloGWQZfBmAGWgZgBlsGWgZgBmEGWwZhBlwGWwZhBmIGXAZiBlcGXAZiBl0GVwZjBl4GXQZjBmQGXgZkBl8GXgZkBmUGXwZlBmAGXwZlBmYGYAZmBmEGYAZmBmcGYQZnBmIGYQZnBmgGYgZoBl0GYgZoBmMGXQZpBmQGYwZpBmoGZAZqBmUGZAZqBmsGZQZrBmYGZQZrBmwGZgZsBmcGZgZsBm0GZwZtBmgGZwZtBm4GaAZuBmMGaAZuBmkGYwZvBmoGaQZvBnAGagZwBmsGagZwBnEGawZxBmwGawZxBnIGbAZyBm0GbAZyBnMGbQZzBm4GbQZzBnQGbgZ0BmkGbgZ0Bm8GaQZ1BnAGbwZ1BnYGcAZ2BnEGcAZ2BncGcQZ3BnIGcQZ3BngGcgZ4BnMGcgZ4BnkGcwZ5BnQGcwZ5BnoGdAZ6Bm8GdAZ6BnUGbwZ7BksGTAZ7BkwGTQZ7Bk0GTgZ7Bk4GTwZ7Bk8GUAZ7BlAGSwZ8BnYGdQZ8BncGdgZ8BngGdwZ8BnkGeAZ8BnoGeQZ8BnUGegaABn4GfQaABoEGfgaBBn8GfgaBBoIGfwaCBn0GfwaCBoAGfQaDBoEGgAaDBoQGgQaEBoIGgQaEBoUGggaFBoAGggaFBoMGgAaGBoQGgwaGBocGhAaHBoUGhAaHBogGhQaIBoMGhQaIBoYGgwaJBocGhgaJBooGhwaKBogGhwaKBosGiAaLBoYGiAaLBokGhgaMBn0GfgaMBn4GfwaMBn8GfQaNBooGiQaNBosGigaNBokGiwaUBo8GjgaUBpUGjwaVBpAGjwaVBpYGkAaWBpEGkAaWBpcGkQaXBpIGkQaXBpgGkgaYBpMGkgaYBpkGkwaZBo4GkwaZBpQGjgaaBpUGlAaaBpsGlQabBpYGlQabBpwGlgacBpcGlgacBp0GlwadBpgGlwadBp4GmAaeBpkGmAaeBp8GmQafBpQGmQafBpoGlAagBpsGmgagBqEGmwahBpwGmwahBqIGnAaiBp0GnAaiBqMGnQajBp4GnQajBqQGngakBp8GngakBqUGnwalBpoGnwalBqAGmgamBqEGoAamBqcGoQanBqIGoQanBqgGogaoBqMGogaoBqkGowapBqQGowapBqoGpAaqBqUGpAaqBqsGpQarBqAGpQarBqYGoAasBqcGpgasBq0GpwatBqgGpwatBq4GqAauBqkGqAauBq8GqQavBqoGqQavBrAGqgawBqsGqgawBrEGqwaxBqYGqwaxBqwGpgayBq0GrAayBrMGrQazBq4GrQazBrQGrga0Bq8Grga0BrUGrwa1BrAGrwa1BrYGsAa2BrEGsAa2BrcGsQa3BqwGsQa3BrIGrAa4BrMGsga4BrkGswa5BrQGswa5BroGtAa6BrUGtAa6BrsGtQa7BrYGtQa7BrwGtga8BrcGtga8Br0Gtwa9BrIGtwa9BrgGsga+Bo4Gjwa+Bo8GkAa+BpAGkQa+BpEGkga+BpIGkwa+BpMGjga/BrkGuAa/BroGuQa/BrsGuga/BrwGuwa/Br0GvAa/BrgGvQY=", "13": "kgb2/z8NwP+FAOf/Pw3E/5EA2f8/Dcv/fgDO/z8N2P91AMP/Pw3o/4wAv/8/Dfv/cgC9/z8NDwCCAL7/Pw0kAIwAxP8/DTYAzQDG/z8NOwDNAMj/Pw0/AM0Ay/8/DUMApgDN/z8NRwCIAND/Pw1KAIgA0/8/DU4AhQDW/z8NUQCMANn/Pw1UAIYA3P8/DVYAhADg/z8NWACFAOT/Pw1aAIAA5/8/DVsAgADr/z8NXACGAO7/Pw1dAIYA8v8/DV4AkAD2/z8NXgCZAPr/Pw1eAJgA/v8/DV0AjQABAD8NXACRAAUAPw1bAIYACAA/DVoAiwAMAD8NWACFAA8APw1WAIoAEwA/DVMAgQAWAD8NUACXABkAPw1OAIEAHAA/DUoArQAfAD8NRwB1ACEAPw1DAFQAJAA/DT8AzQAmAD8NOwDNACgAPw02AM0ALgA/DSQAoAAvAD8NDwB/AC4APw37/4MAKAA/Dej/iwAfAD8N2P+MABIAPw3M/4sABQA/DcP/jAD2/z8NwP+KAAAANA2a/4oA6v80DaD/igDV/zQNrP+DAMT/NA2//3oAs/80DdX/igCs/zQN8f+DAKf/NA0OAIUAq/80DSwAtQC0/zQNRwDBALf/NA1OAIgAu/80DVQAjwC+/zQNWgCHAML/NA1fAIYAxv80DWQAigDL/zQNaQCcAND/NA1tAJ4A1P80DXEAnADa/zQNdQCTAN//NA14AI4A5P80DXoAhgDq/zQNfQCFAO//NA1+AHUA9f80DYAAbgD7/zQNgAB2AAAANA2BAHEABgA0DYAAbAAMADQNgABSABIANA1+AG0AFwA0DXsAZgAdADQNeQCGACIANA13AJYAKAA0DXUAgAAsADQNcQCWADIANA1tAIMANgA0DWkAgwA7ADQNZACHAD8ANA1fAJUAQwA0DVoAmwBGADQNVACcAEoANA1OAIwATQA0DUcAjwBWADQNLAB7AFcANA0OAHUAVgA0DfH/gwBNADQN1f99AD4ANA2+/3UALAA0Daz/iwAXADQNov+PAAAANA2a/4UAAAAkDXn/gwDk/yQNgP+LAMr/JA2Q/4wAtP8kDaf/fwCh/yQNxP+MAJf/JA3o/4UAkv8kDQ8AigCY/yQNNADJAKL/JA1YAI8Apv8kDWAAiACq/yQNaACIAK7/JA1wAIYAs/8kDXcAjQC4/yQNfgCHAL7/JA2EAIsAxP8kDYkAkADK/yQNjgCQAND/JA2SAKAA1v8kDZcAjADd/yQNmgCCAOT/JA2dAH0A6/8kDZ8AhgDy/yQNoQCKAPn/JA2iAIUAAAAkDaIAfAAHACQNogBHAA4AJA2gAHYAFgAkDZ0AbAAcACQNmgBxACMAJA2aAIYAKgAkDZcAggAwACQNkwBaADcAJA2OAGwAPQAkDYkAbQBDACQNhAB6AEgAJA1+AH4ATQAkDXcAcgBSACQNcAB6AFcAJA1oAIYAWwAkDWAAkgBfACQNWACGAGoAJA01AJYAbgAkDQ8AhQBoACQN6f9+AGAAJA3E/4IATAAkDaj/iQA3ACQNjv+QABwAJA2E/4kAAAAkDXn/igAAABENZf+FAN7/EQ1t/4sAwP8RDX7/jwCk/xENmP+KAJD/EQ27/4oAhP8RDeT/iwCB/xENEACLAIX/EQ07AMoAkf8RDWQAjQCV/xENbgCLAJr/EQ13AIgAoP8RDX8AigCl/xENhwCIAKv/EQ2PAJEAsv8RDZYAjAC5/xENnACQAMD/EQ2iAJMAx/8RDacAhwDP/xENrACMANf/EQ2wAIcA3/8RDbMAiADn/xENtQCDAO//EQ23AIoA9/8RDbgAiAAAABENuQCFAAgAEQ24AGUAEAARDbYAXAAZABENsgBeACEAEQ2xAKcAKQARDbAAdQAxABENrABnADgAEQ2nAGUAQAARDaIAkQBHABENnACMAE4AEQ2WAIEAVAARDY4ApwBaABENhgCsAGAAEQ1/AKcAZQARDXcAhQBqABENbgCHAG8AEQ1kAIsAegARDTsAkwCBABENEACJAHsAEQ3k/48AcAARDbv/jwBZABENmf+VAEEAEQ18/4UAIAARDXD/iwAAABENZf+MAP//+gxU/4sA2v/6DFz/iwC3//oMcP+LAJf/+gyL/4sAg//6DLX/igBy//oM4f+RAHH/+gwSAIwAdP/6DEIAygCC//oMbgDNAIf/+gx6ALoAjP/6DIIAzQCS//oMjgCXAJn/+gyWAJ8AoP/6DJ4ArgCn//oMpwClAK//+gyuAJkAt//6DLUAhgC///oMugCGAMj/+gzAAJYA0f/6DMQAjwDa//oMxwCNAOP/+gzKAKoA7P/6DMwAXgD2//oMzQBYAP//+gzOAHkACQD6DM0AjgASAPoMywB9ABwA+gzGAMYAJQD6DMcAbwAuAPoMxAB/ADcA+gzAAIcAPwD6DLoAkgBIAPoMtQCTAFAA+gyuAIEAVwD6DKcApQBfAPoMnwCPAGYA+gyXAIYAbAD6DI4AhgByAPoMhACGAHgA+gx6AIkAfQD6DHAAiwCJAPoMQgCVAJEA+gwSAIEAjAD6DOH/fAB8APoMtP+GAGUA+gyO/4MASAD6DG//jAAkAPoMX/9+AP//+gxU/4wA///hDEv/hgDW/+EMVf+FALD/4Qxp/4sAjf/hDIb/hgB3/+EMsv+LAGT/4Qzh/4sAYv/hDBUAiwBk/+EMSAC1AHX/4Qx4AKcAe//hDIIAyQCB/+EMjgCxAIf/4QyWAM0Ajv/hDKIAcwCe/+EMrwDNAKf/4Qy6AJ4AsP/hDMEAoQC5/+EMxwChAML/4QzMALMAzP/hDNIAXwDW/+EM1QCBAOD/4QzYAIoA6v/hDNoAlgD1/+EM2gDNAP//4QzaAM0AFADhDNUAzQAeAOEM1ADKACgA4QzVAJEAMgDhDNIAjAA8AOEMzQCWAEYA4QzIAIwATwDhDMEAhQBYAOEMugCVAGAA4QyzAIEAaADhDKsAewBwAOEMogCPAHcA4QyYAIoAfgDhDI4AlQCEAOEMhACGAIkA4Qx4AI4AmADhDEgAlgCfAOEMFQCMAJoA4Qzh/4sAiADhDLL/jwBvAOEMif+MAE8A4Qxo/4YAKADhDFb/hgD//+EMS/+PAP//xAxG/4kA0v/EDFD/hQCq/8QMZv+LAIX/xAyE/4sAbP/EDLH/iwBY/8QM4f+GAFT/xAwXAIsAWP/EDE0AlQBq/8QMfwCRAHD/xAyKAJUAd//EDJUAlAB+/8QMoABXAIb/xAyoAM0Ajv/EDLMAjQCW/8QMugCwAKD/xAzDAK8Aqf/EDMcAzQCz/8QM0AClAEoAxAzRAIcAVADEDMgAzQBeAMQMwQDGAGcAxAy6AL4AcADEDLIAlwB4AMQMqQCcAIAAxAygAE0AhwDEDJUAkgCNAMQMigCSAJMAxAx/AHcApADEDE0AkACoAMQMFwB6AKYAxAzh/4sAkgDEDLH/iwB3AMQMhv+DAFQAxAxk/48AKwDEDFH/iwD//8QMRv+QAP//pgxG/4MA0P+mDFD/hgCm/6YMZv+JAH//pgyF/4sAZP+mDLH/jwBP/6YM4v+PAEr/pgwYAIYAT/+mDE4AjQBi/6YMgAB5AGn/pgyLAIkAcP+mDJYAQwB3/6YMoQCQAH//pgyqAHwAiP+mDLQAjQCR/6YMvACIAJr/pgzEAJ4ApP+mDMoAtwBZAKYMyACaAGMApgzEAF8AbACmDLwAiAB2AKYMtAB/AH4ApgyqAJUAhgCmDKEAkQCOAKYMlgBHAJUApgyLAIwAmwCmDIAAZQCtAKYMTgCMALEApgwYAIMArwCmDOH/iQCZAKYMsf+PAH4ApgyF/4oAWQCmDGT/jwAtAKYMUf+MAP//pgxG/48A/v+GDEv/hQDP/4YMVf+GAKT/hgxr/4oAfP+GDIn/igBg/4YMtP+FAEv/hgzl/4oARv+GDBoAiwBL/4YMUACNAF//hgyAAHwAZf+GDIwAdwBs/4YMlwCYAHT/hgyhAIwAfP+GDKsAjwCF/4YMtACUAI7/hgy9AIUAmP+GDMEAxwBlAIYMxQCKAG8Ahgy8AIwAeACGDLQAlACBAIYMqwB8AIkAhgyhAHwAkQCGDJcAgACYAIYMjABLAJ4AhgyBAIAAsACGDE8AiwC0AIYMGgB+ALIAhgzl/4YAnACGDLX/kQCAAIYMiv+GAFsAhgxo/5AALgCGDFb/jAD+/4YMS/+PAP//dQxR/4UA0f91DFr/gwCn/3UMcP+KAIH/dQyO/4oAZv91DLn/gwBS/3UM6P+KAE3/dQwdAIwAUv91DFEAgACqAHUMUQCJAK8AdQwdAHoArAB1DOj/hQCXAHUMuf+JAHwAdQyP/4UAWAB1DG7/jwAsAHUMXP+JAP//dQxR/4oA//9lDFf/iQDV/2UMYf9+AK7/ZQx2/4oAi/9lDJP/iwBz/2UMvf+DAGD/ZQzs/4sAXP9lDB8AigBg/2UMUgB0AJwAZQxSAH8AogBlDB8AhQCfAGUM6/+QAIsAZQy9/4MAcgBlDJT/iwBRAGUMdP+KACkAZQxi/4MA//9lDFf/iQD//1QMXv+FANj/VAxo/34Atf9UDHz/jACV/1QMmf+LAH7/VAzC/4MAbf9UDO//jwBp/1QMIQCKAG7/VAxRAM0AkABUDFEAzQCWAFQMIQCPAJIAVAzv/4sAgABUDMH/iQBoAFQMmv+PAEsAVAx6/4wAJgBUDGn/gwD//1QMXv+FAP//Qwxn/4kA2v9DDG//fQC4/0MMhP+FAJj/Qwyf/4wAhP9DDMf/hQBy/0MM8/+MAG//QwwjAI0AiwBDDFIAzQCRAEMMIwCPAIwAQwzz/4wAfABDDMb/gwBlAEMMoP+BAEgAQwyB/4kAJABDDHL/iQD//0MMZ/+KAP//Owxr/4UA2v87DHP/ewC5/zsMiP+JAJr/Owyi/4YAhf87DMr/iQB0/zsM9f+GAHD/OwwlAM0AjwA7DCUAzQCKADsM9f+DAHsAOwzJ/4kAZAA7DKT/gQBHADsMhf+DACQAOwx2/4oA//87DGv/igD//zMMb/+FANr/Mwx3/3sAuf8zDIv/iQCa/zMMpf+JAIb/MwzN/4MAdf8zDPj/lQCJADMM+P99AHoAMwzM/4YAYwAzDKf/hQBHADMMiP+DACQAMwx5/4oA//8zDG//igD//yIMdv+LANv/Igx+/30Auv8iDJL/iQCb/yIMq/9+AIj/IgzT/3sAegAiDNH/hgBiACIMrf+LAEcAIgyO/4UAIwAiDID/iQD//yIMdv+FAP//Egx9/4UA3P8SDIX/fQC7/xIMmP+JAJz/Egyx/4MAiv8SDNj/fQB4ABIM1v+EAGAAEgy0/4oARQASDJX/jwAjABIMh/+FAP//Egx9/4kA//8KDIL/iQDc/woMif99ALz/Cgyc/44Anf8KDLT/iQBeAAoMt/9+AEQACgyY/48AIgAKDIv/iwD//woMgv+DAP//AgyG/4MA3P8CDI3/fQC9/wIMoP+MAJ7/Agy4/4sAXQACDLv/fQBDAAIMnf+PACIAAgyP/4sA//8CDIb/fgAAAPMLj/9+AN7/8wuW/3kAv//zC6j/iwCh//MLwP+gAFsA8wvF/80AQQDzC6f/fgAhAPMLmP+JAAAA8wuP/38AAADrC5X/fgDe/+sLnP95AMD/6wut/4sAQADrC6z/fQAhAOsLnf+JAAAA6wuV/3sAAADkC5r/fgDf/+QLof95AMD/5Aux/4wAPgDkC7H/iQAgAOQLov+DAAAA5Aua/3sAHwDVC7D/zQAAAEgNEACPAF7/wQzZ/2oAaP/KDMn/UgBy/9IMuv9dAH//2wys/2oAjP/iDKD/YwCa/+gMlP95AKj/7QyK/2MAt//yDIL/agDG//YMe/9qANT/+Qx2/2MA4v/7DHL/UgDx//wMcP9jAP///Axv/3kADgD8DHD/cgAcAPsMcv9qACoA+Qx2/3IAOQD2DHv/fwBHAPIMgv9qAFYA7gyK/2oAZADoDJT/agBxAOEMn/9SAH8A2gyr/2MAiwDTDLj/egCVAMoMx/9yAJ4AwQzW/3oAS/97DNP/cgBU/4IMxP9dAFb/iAyx/3gAYv+SDKL/agBs/5gMkP90AHr/ngyB/3oAjv+fDHX/XQCg/6UMaf9mALP/qAxg/3IAxv+sDFn/agDb/60MVP9yAPD/rQxS/1QAAwCuDFL/WgAXAK4MUv96ACkArgxW/3QAOwCqDFr/dABNAKgMYP9/AFsApAxp/2oAbACjDHL/cgB8AJwMe/9rAIYAlwyJ/1IAlACPDJX/YwCfAIsMpf9kAKgAhAy2/2MAswB7DMj/eABH/zYM1P9qAE7/OwzC/2MAUf8+DK3/egBe/0gMm/9qAGj/TgyG/2oAeP9TDHT/egCI/1IMYf+FAKD/VwxZ/2sAtv9bDFD/ZgDM/2AMSf9dAOD/Xgw//2MA9f9eDED/YwAIAF8MQ/9aABsAYQw9/3IALABhDEX/YwA+AFwMRP9yAE4AWgxM/3IAWgBXDFr/YwBsAFgMYf94AHoAUQxu/2oAigBMDHv/ZgCcAEQMif95AKQAQwyf/2sAtAA9DLL/gwC0ADYMyv9yAEL/2QvZ/3IATf/bC8T/agBO/9sLq/90AFv/5wuW/4MAa//rC4L/iwCB//ALdf96AJH/6gtj/4UApP/wC1f/jwC3//QLTP+DAMv/+wtH/2QA3f/2Czz/cgDw//QLPv9dAAIA9gs4/3IAFAD6Czz/bAAlAPsLQf9yADcA8wtF/34ARwDyC1D/ZgBcAPALVP9rAG8A9Qte/2sAfQDtC3H/WgCSAOgLfv90AJwA3wuV/2sAqwDjC6j/egC4AN8Lvv+FALcA2QvX/4MAP/+UC87/gwBD/5QLtf9yAFL/kQue/3QAWP+eC4n/dABp/6ELd/95AHn/pgtl/4EAjv+dC1j/egCg/6MLTP+KALT/pwtG/4MAxf+vC0D/hQDX/6gLOv9/AOn/pQs2/3kA+/+nCzP/egAOAKwLOf9rACMArgs1/4UANwClCzr/hQBJAKQLR/96AGIAogtK/4oAdgCqC1r/fgCKAKILaP94AJ8Angt4/3oApwCUC4//XQC0AJsLpv9qAL4AmAu8/4MAwQCTC9H/fgA5/04Lt/99AED/TAuc/4MASP9HC4D/YwBZ/1ULcf9SAGT/Vwtc/3AAdP9cC0v/cgCG/08LN/9rAJX/Vgsr/3IAqv9ZCyb/YwC7/2ILIP9yAM//Wgsb/2MA4f9WCw//eQD3/1gLFP9rAAwAXwsc/3IAJABiCxn/iwA8AFcLHP+PAFIAVgsp/4YAbQBUCy//jwCEAGALRP90AJcAVgtT/10AqQBTC2b/ZgC3AEkLd/9rALgAUwuU/10AwABSC6j/WgC/AE4Lu/94ADz/8gqa/2oAO//tCn7/cgBC/+QKYv9dAE3/8wpO/10AV//0Cjj/cgBo//gKKf9wAHb/6AoT/3oAiP/vCgr/agCY//IK/P54AK7//Qr8/mMAxP/yCvP+awDa/+wK5/5sAPT/7wrr/lQADwD4CvH+WgAtAPsK7v56AEkA7gr0/n4AYgDuCgT/agCAAO0KDf9rAJYA/Aok/3IApADyCjj/agCwAO8KTP9UALoA5Qpd/1QAxADzCnT/dADGAPQKh/9rAMYA8Qqa/1oANv+sCpb/agA3/6UKe/9yAEP/mgpj/1IARv+qCkv/YwBV/6oKOf9JAF3/rgok/2sAcf+aChr/WwB//6IKCv9rAJD/pQr7/nAAqP+xCvf+agDA/6QK7v5dANn/nQrl/l0A9/+gCuL+agAWAKoK4/5jADUArwrq/mMAVACgCu/+cgBwAKAK/P5jAIYAoAoQ/2QAnACyCh//eACtAKcKMf9qALUApApH/10AvACaClr/XQDDAKwKbP9qAMcArQqA/2oAxwCrCpT/ZgAz/2cKlf9jADr/Xgp8/0kAOv9QCmT/ZgBG/2EKUf9SAEv/YAo8/2YAVv9kCir/agBq/00KH/9SAHn/VQoP/10AjP9YCgD/eQCk/2QK9P5mAMD/Vgrv/lIA3v9OCur+VAD8/1EK3v5kAB0AXQrk/lQAPABiCu7+PgBcAFEK8P5jAHUAUgr//nIAiABSChL/ZACbAGcKIP9SAKoAXAoy/2MAtgBaCkL/XQC+AE8KVf9SAMoAZApn/2MAyQBmCn3/PwDSAGYKlP9jAIj/xQzm/1QAj//ODNn/PwCX/9YMzf9RAKD/3wzC/1QAqv/mDLj/UgC1/+wMsP9jAL//8Qyo/1IAyv/2DKH/VADV//oMnP9UAN///QyX/1IA6v//DJT/PwD1/wANk/9SAAAAAA2S/2MACgAADZP/XQAVAP8MlP9aACAA/QyX/10AKgD6DJz/agA1APYMof9UAD8A8gyo/1QASgDsDK//VABUAOYMuP8/AF4A3gzB/1IAZwDXDMz/ZABuAM4M2P9dAHUAxQzk/2YAev9/DOH/XQCB/4YM1f9JAIL/jAzG/2MAi/+WDLr/VACT/5wMrP9jAJ3/ogyg/2MArP+kDJf/UgC5/6kMjf9UAMf/rAyG/10A1f+xDID/VADl/7EMff9dAPT/sQx7/0kAAgCyDHv/SQARALMMe/9jAB4Asgx+/2EALACuDIL/YwA5AKwMhv9qAEQAqAyO/1QAUACnDJT/XQBcAKEMnP9aAGMAmwym/z8AbQCTDLD/UgB2AI8MvP9SAHwAiAzK/1IAhAB/DNn/YwB3/zoM4v9UAHz/PwzU/1IAf/9CDMP/YwCI/0wMtf9aAI//Ugyk/1QAm/9YDJb/ZACn/1YMh/9wALn/XAyB/1oAyf9fDHr/VADZ/2QMdP9LAOj/Ywxs/1IA+P9iDG3/UgAGAGMMb/9JABQAZQxr/10AIABlDHH/UgAuAGAMcP9dADoAXgx3/10AQwBbDIL/UgBQAFwMh/9jAFoAVQyR/1QAZgBQDJz/UgBzAEgMpv9jAHkARwy4/1oAhQBBDMf/awCGADoM2v9dAHT/3Qvm/10AfP/fC9X/VAB8/98Lwv9jAIb/6wuw/2sAkv/vC6H/cgCi//QLl/9jAK7/7guJ/2wAvP/0C3//eQDK//gLdv9rANn//wty/1IA5v/6C2n/XQD0//gLa/9JAAEA+gtm/10ADgD+C2r/XQAbAP8Lbv9dACkA9wtx/2oANQD2C3r/UgBEAPQLfP9aAFIA+QuF/1oAXADxC5T/SQBsAOwLnv9jAHQA5Auw/1oAfwDnC7//ZgCIAOML0f9wAIgA3Qvk/2sAcf+YC93/awB0/5gLyv9dAH//lQu4/2MAhP+iC6f/YwCQ/6ULmP9jAJz/qguK/2sArP+hC4D/YwC5/6cLd/9yAMf/qwty/2sA1f+zC23/cADi/6wLaP9qAO//qQtl/2MA/f+rC2P/ZgAKALALaP9dABoAsgtk/2wAKACpC2j/bAA2AKgLc/9mAEgApgt1/3IAWACuC4L/agBmAKYLjf9jAHYAogua/2YAfACYC6v/UQCGAJ8Lvv9UAIwAnAvP/2sAjwCXC+D/ZgBt/1ILy/9mAHL/UAu1/2sAeP9LC5//UgCE/1kLlP8/AI3/WwuD/10AmP9gC3X/XQCl/1MLZv9aALH/Wgtc/10AwP9eC1n/UgDN/2YLVP9dANz/XgtP/1IA6f9aC0b/YwD5/1wLSv9aAAkAYwtR/10AGwBmC07/dAAsAFsLUP90AD0AWgtb/3IAUQBYC2D/eABhAGQLcP9jAHAAWgt8/0kAfQBXC4v/VACIAE0LmP9dAIgAVwuv/1EAjgBWC7//SQCOAFILzv9jAG//9gq0/1oAbv/xCp7/XQB0/+gKiP9JAHz/9wp4/0kAg//4Cmf/XQCQ//wKW/9dAJr/7ApK/2MAqP/zCkL/WgCz//YKN/9jAMT/AQs3/1IA1P/2CjD/XQDk//EKJv9dAPf/8woq/0YACwD8Ci7/SQAhAAALLP9jADYA8gox/2oASQDyCj7/VABfAPEKRf9aAG8AAAtX/10AeQD2Cmb/VACCAPMKdv9GAIoA6QqE/0kAkQD4Cpb/YwCSAPgKpf9aAJIA9Qq0/0kAa/+wCrH/VABs/6kKm/9dAHT/ngqJ/0YAdv+uCnb/UgCC/64KaP87AIj/sgpX/1oAlv+eCk//SQCh/6YKQv9aAK3/qQo2/10Av/+1CjP/VADQ/6gKLf9JAOP/ogol/0kA+f+kCiP/VAAQAK4KJP9SACcAswop/1IAPgCkCi3/XQBTAKQKN/9SAGMApApH/1IAdAC2ClP/YwCAAKsKYf9UAIYAqApy/0kAiwCeCoH/SQCQALAKkP9UAJMAsQqf/1QAkwCwCq//UgBo/2sKsP9SAG7/Ygqd/zsAbf9UCor/UgB3/2UKe/8/AHr/ZApq/1QAgv9oClz/VACR/1EKU/8/AJz/WQpG/0kAqv9cCjr/YwC8/2kKMf9SANH/Wgot/z8A5v9SCin/RgD9/1UKIP9SABYAYQok/0YALABmCiz/MgBEAFYKLf9SAFcAVgo5/10AZQBWCkj/UgBzAGsKVP8/AH4AYApi/1IAhwBeCm//UQCMAFMKfv8+AJYAaAqM/1IAlQBqCp3/MgCbAGoKr/9SAFD/hAzD/4UAUP+EDMP/hQBQ/4QMw/95AE3/6gvG/48AUP/qC7v/jwBH/+oLwv96ADz/dwu1/5MAQP93C6j/kQA2/3cLsP9/ADn/BAuP/4MAPP8EC4T/gwAz/wQLi/94ADT/YQp7/3IANP9hCnr/dAAz/2EKe/9yAFD/hAzD/38AM/9hCnv/cgBW/44Mqv+DAFb/jgyq/4MAVv+ODKr/dABT/+4LrP+LAFb/7guh/4sATf/uC6j/eQBJ/3ULlv+PAE3/dQuJ/48AQv91C5H/fgBG//8KZ/+BAEr//wpc/38AQP//CmL/cgA7/14KW/9rADv/Xgpa/3IAO/9eClr/cgBW/44Mqv9+ADv/Xgpa/3IAaP+YDJT/egBo/5gMk/96AGj/mAyT/2wAYv/6C5D/gwBm//oLhf+DAF3/+guM/3IAX/+GC3b/igBj/4YLav+FAFj/hgty/3gAWP8TC0b/egBc/xMLO/96AFP/EwtC/2sASP94Cj7/agBI/3gKPv9rAEj/eAo+/2sAaP+YDJP/eQBI/3gKPv9rAH3/oAx//4oAff+gDH7/igB9/6AMf/96AH//Agx0/5EAgv8CDGn/kQB5/wIMcP9+AH//igtd/5UAg/+KC1D/lQB4/4oLWP+DAHD/Fwsw/4YAc/8XCyX/hQBq/xcLLP96AFj/gAol/3IAWP+ACiX/eQBX/4AKJf94AH3/oAx//4MAWP+ACiX/eACT/6QMbP9rAJP/pAxr/2sAk/+kDGv/YwCb/wAMW/90AJ7/AAxQ/3IAlf8ADFf/ZACT/4MLRv96AJj/gws5/3gAjf+DC0H/agCA/wULGf9rAIP/BQsO/2sAev8FCxX/YwBt/18KEP9dAG3/XwoP/2EAbP9fCg//XQCT/6QMa/9qAG3/XwoP/10Arv+qDF7/iwCu/6oMXf+KAK7/qgxd/3oAtv8EDFL/kwC6/wQMSP+RALD/BAxO/34AqP+GC0D/mQCs/4YLNP+VAKL/hgs8/4MAlv8ICwz/igCZ/wgLAf+FAJD/CAsI/3oAh/9cCvv+cgCH/1wK+/55AIb/XAr7/nkArv+qDF3/gwCG/1wK+/54AMv/rwxW/3oAzP+vDFb/egDL/68MVv9rAMz/DAxJ/4MA0P8MDD//gQDG/wwMRf9yAMD/kQs2/4YAxP+RCyr/gwC5/5ELMv90ALb/FwsI/3oAuv8XC/3+eQCx/xcLBP9rAKj/cQrr/mYAqP9xCuv+agCn/3EK6/5qAMv/rwxW/3gAqP9xCuv+agDo/68MUv+DAOj/rwxS/4MA6P+vDFL/dADn/wYMRP+MAOr/Bgw6/4sA4f8GDED/egDg/4oLKv+RAOT/igsd/48A2f+KCyX/fgDY/w4L9/6DANv/Dgvt/n8A0v8OC/P+dADP/2oK4v5wAM//agri/nIAz/9qCuL+cgDo/68MUv9/AM//agri/nIAAwCwDFH/gwADALAMUf+DAAMAsAxR/3gABQAIDD//jwAIAAgMNP+LAP//CAw6/3oA//+MCy3/kQADAIwLIP+PAPj/jAso/38A9/8SC/b+gwD6/xIL6/6BAPH/Egvy/nQA+/9vCt3+cgD7/28K3P5yAPv/bwrd/nIAAwCwDFH/fwD7/28K3f5yAB4AsQxS/3oAHgCxDFH/eQAdALEMUv9rACAADgw//4EAIwAODDT/fwAaAA4MOv9wABcAkwsy/4UAGwCTCyb/gwAQAJMLLv9yABQAFQv8/nkAGAAVC/L+eAAOABUL+P5rACgAcArg/mYAKQBwCuD+agAoAHAK4P5qAB0AsQxS/3QAKABwCuD+agA4AK0MVf+LADkArQxV/4sAOACtDFX/egA0AAUMR/+TADcABQw8/5EALgAFDEP/fgAtAIgLOP+ZADIAiAsr/5UAJwCICzP/gwA4AAcLBP+KADwABwv5/oUAMgAHCwD/egBUAFcK6/5yAFQAVwrq/nkAVABXCuv+eQA4AK0MVf+DAFQAVwrr/ngAUACpDF//cABQAKkMX/9sAFAAqQxf/2MARwAEDFP/eABKAAQMSf90AEEABAxP/2YATQCHC0D/egBSAIcLM/95AEcAhws7/2oAZAAJCxH/awBoAAkLBv9rAF8ACQsN/2MAegBiCv3+XQB6AGIK/f5jAHkAYgr9/mMAUACpDF//awB6AGIK/f5hAGYApgxs/4oAZgCmDGv/igBmAKYMbP96AGEABQxh/5EAZQAFDFb/kQBbAAUMXf9+AHEAkAtY/5UAdQCQC0v/lQBqAJALU/+DAIkAHQss/4YAjQAdCyH/hQCEAB0LKP95AJYAfgoV/3IAlgB+ChT/eACWAH4KFP94AGYApgxs/4MAlgB+ChT/dAB6AKAMev9+AHoAoAx5/30AegCgDHr/cgB9AP4Ldv+FAIEA/gtr/4MAeAD+C3L/cgCSAIcLav+LAJYAhwtd/4YAjACHC2X/eQChABMLQf96AKQAEws2/3oAmwATCzz/bACsAHcKLf9qAKwAdwot/2sArAB3Ci3/awB6AKAMev95AKwAdwot/2sAjACXDIv/gQCMAJcMiv+BAIwAlwyK/3IAlwD1C4r/iwCaAPULf/+LAJEA9QuG/3kAqAB+C33/jwCsAH4LcP+MAKEAfgt4/30AswAGC1b/fwC3AAYLS/9+AK4ABgtS/3IAvgBfCkX/awC/AF8KRf9yAL4AXwpF/3IAjACXDIr/fgC+AF8KRf9yAJ0Ajgye/4UAnQCODJ7/hQCdAI4Mnv95AKsA8Auf/48ArgDwC5T/jwClAPALm/96ALsAdguS/5UAvwB2C4X/kQC1AHYLjf9/AL0A/gp0/4UAwQD+Cmn/gwC3AP4KcP94AMgAXQpg/3IAyABdCmD/dADIAF0KYP90AJ0Ajgye/4EAyABdCmD/cgCqAIYMtv90AKoAhgy1/3QAqgCGDLb/agCyAPILvv9+ALYA8guz/30ArQDyC7r/awDCAIELuv+BAMYAgQuu/38AuwCBC7b/cgDHAA8Ll/90AMoADwuM/3IAwQAPC5P/agDLAHwKff9jAMsAfAp9/2YAywB8Cn3/ZgCqAIYMtv9yAMsAfAp9/2QAkf/jDFIAeACR/+MMUgB4AJH/4wxSAGoAVv9pDBwAegBX/2kMGQB9AFX/aQwbAGsAO//iCwIAfwA8/+IL/v+BADr/4gsAAHIAMv8OC+P/eAAz/w4L4P95ADH/Dgvi/2oAGP9VCqb/agAY/1UKpv9rABj/VQqm/2MAkf/jDFIAcgAY/1UKpv9qAKr/5QxBAH0Aqv/lDEAAYwCq/+UMQABrAKr/5QxAAHQAqv/lDEAAawCq/+UMQABsAIb/qQxVAH8Ak/+pDEgAYwCR/6kMPQB0AIL/qQw2AHIAfP+pDD0AcgB//6kMUgByAHP/YgwMAIUAfv9iDAAAagB8/2IM9/99AG//Ygzx/3kAaf9iDPf/eABs/2IMCQB6AGj/HAz0/4sAc/8cDOb/eQBx/xwM2v+FAGT/HAzT/4EAXv8cDNr/fgBh/xwM8P+FAGX/xgsCAH4Ac//GC+//dABx/8YL4P99AGD/xgvW/3oAWP/GC+D/cABb/8YL/P+DAFb/Lgvo/3IAZP8uC9j/cgBi/y4Lyv90AFH/LgvC/3gASv8uC8r/YwBN/y4L4/+BADf/Xwq6/2oAQP9fCrD/awA+/18KqP9rADT/Xwqi/2sAL/9fCqj/XQAx/18Kt/96ADH/VwqU/2MAMf9XCpT/agAx/1cKlP9rADH/VwqU/2MAMf9XCpT/WgAx/1cKlP90AKr/5QxAAHIAMf9XCpT/ZgCj/+MMZAB+AKP/4wxkAH4Ao//jDGQAcgBc/2QMMACDAF7/ZAwqAIMAWv9kDC4AdABA/94LFwCLAEL/3gsOAIsAPv/eCxMAegBB/woL+P9+AEL/Cgvw/38APv8KC/X/cgAt/1EKuP9yAC3/UQq4/3IALf9RCrj/agCj/+MMZAB6AC3/UQq4/3IApv/lDFMAeQCm/+UMUgBdAKb/5QxSAGoApv/lDFIAcgCm/+UMUgBqAKb/5QxSAGoAfP+lDGcAegCI/6UMWgBdAIf/pQxPAHIAeP+lDEgAawBx/6UMTwBrAHT/pQxkAGsAYv9eDB4AfwBu/14MEgBkAGz/XgwJAHkAX/9eDAMAcgBZ/14MCQByAFv/XgwbAHIAVf8YDAYAhQBg/xgM+P9yAF//GAzs/38AUv8YDOX/fQBM/xgM7P95AE7/GAwCAH8AVv/CCxQAegBl/8ILAQByAGP/wgvy/3kAUf/CC+j/eABK/8IL8v9rAE3/wgsOAH4ATv8qC/r/bABc/yoL6v9rAFr/Kgvc/3IASf8qC9T/cgBC/yoL3P9jAEX/Kgv1/3oANP9bCsz/YwA9/1sKwv9qADz/Wwq6/2oAMf9bCrT/agAs/1sKuv9aAC7/WwrJ/3gAL/9TCqb/XQAw/1MKpv9jADD/Uwqm/2YAL/9TCqb/YQAv/1MKpv9UAC//Uwqm/3IApv/lDFIAawAv/1MKpv9jAJL/4wx2AIUAkv/jDHYAhQCS/+MMdgB5AEz/YAxCAIsATv9gDDwAiwBK/2AMQAB6ADz/2gspAJEAPv/aCyAAkQA5/9oLJQCBAD7/BgsKAIMAQP8GCwIAhgA8/wYLBwB5ACD/TArK/3kAIP9MCsr/egAg/0wKyv9yAJL/4wx2AH8AIP9MCsr/eACW/+UMZQByAJb/5QxkAF0Alv/lDGQAZACW/+UMZABrAJX/5QxkAGQAlf/lDGQAZgBq/6IMeQB0AHb/ogxsAFoAdP+iDGEAawBl/6IMWgBqAF//ogxhAGYAYv+iDHYAZgBT/1oMMAB6AF7/WgwkAGMAXf9aDBsAcgBP/1oMFQBrAEn/WgwbAGsATP9aDC0AbABM/xQMGAB/AFf/FAwKAGsAVv8UDP7/egBI/xQM9/94AEL/FAz+/3IARf8UDBQAegBU/74LJgByAGL/vgsTAGsAYP++CwQAcgBP/74L+v9yAEf/vgsEAGYASv++CyAAegBM/yYLDABqAFr/Jgv8/2oAWP8mC+7/awBH/yYL5v9rAED/Jgvu/10AQ/8mCwcAeAAu/1cK3v9dADf/VwrU/2MANv9XCsz/ZAAr/1cKxv9jACf/VwrM/1IAKf9XCtv/cgAj/04KuP9aACP/Tgq4/10AI/9OCrj/YwAj/04KuP9dACL/Tgq4/1IAIv9OCrj/awCW/+UMZABmACP/Tgq4/10AfQDjDFIAeAB9AOMMUgB4AH0A4wxSAGoAuQBpDBwAegC6AGkMGQB9ALgAaQwbAGsAtwDiCwIAfwC3AOIL/v+BALYA4gsAAHIAxAAOC+P/eADFAA4L4P95AMMADgvi/2oA8ABVCqb/agDwAFUKpv9rAPAAVQqm/2MAfQDjDFIAcgDwAFUKpv9qAFYA5QxBAH0AVgDlDEAAYwBWAOUMQABrAFYA5QxAAHQAVgDlDEAAawBWAOUMQABsAIIAqQxVAH8AjgCpDEgAYwCNAKkMPQB0AH4AqQw2AHIAeACpDD0AcgB6AKkMUgByAJkAYgwMAIUApABiDAAAagCjAGIM9/99AJUAYgzx/3kAjwBiDPf/eACSAGIMCQB6AKAAHAz0/4sAqwAcDOb/eQCqABwM2v+FAJwAHAzT/4EAlwAcDNr/fgCZABwM8P+FAJkAxgsCAH4ApwDGC+//dAClAMYL4P99AJQAxgvW/3oAjADGC+D/cACPAMYL/P+DAKAALgvo/3IArgAuC9j/cgCsAC4Lyv90AJsALgvC/3gAlAAuC8r/YwCXAC4L4/+BAL4AXwq6/2oAxgBfCrD/awDFAF8KqP9rALsAXwqi/2sAtgBfCqj/XQC4AF8Kt/96AMkAVwqU/2MAyQBXCpT/agDJAFcKlP9rAMkAVwqU/2MAyQBXCpT/WgDJAFcKlP90AFYA5QxAAHIAyQBXCpT/ZgB3AOMMZAB+AHcA4wxkAH4AdwDjDGQAcgCoAGQMMACDAKkAZAwqAIMApQBkDC4AdACkAN4LFwCLAKYA3gsOAIsAoQDeCxMAegC7AAoL+P9+ALwACgvw/38AuAAKC/X/cgDtAFEKuP9yAO0AUQq4/3IA7QBRCrj/agB3AOMMZAB6AO0AUQq4/3IAZgDlDFMAeQBmAOUMUgBdAGYA5QxSAGoAZgDlDFIAcgBmAOUMUgBqAGYA5QxTAGoAjAClDGcAegCYAKUMWgBdAJYApQxPAHIAiAClDEgAawCBAKUMTwBrAIQApQxkAGsAnQBeDB4AfwCoAF4MEgBkAKYAXgwJAHkAmQBeDAMAcgCTAF4MCQByAJYAXgwbAHIAogAYDAYAhQCtABgM+P9yAKwAGAzs/38AngAYDOX/fQCYABgM7P95AJsAGAwCAH8AngDCCxQAegCtAMILAQByAKsAwgvy/3kAmQDCC+j/eACSAMIL8v9rAJUAwgsOAH4ArAAqC/r/bAC6ACoL6v9rALgAKgvc/3IApwAqC9T/cgCgACoL3P9jAKMAKgv1/3oAzwBbCsz/YwDYAFsKwv9qANYAWwq6/2oAzABbCrT/agDHAFsKuv9aAMkAWwrJ/3gA2wBTCqb/XQDcAFMKpv9jANwAUwqm/2YA2wBTCqb/YQDbAFMKpv9UANsAUwqm/3IAZgDlDFIAawDbAFMKpv9jAHoA4wx2AIUAegDjDHYAhQB6AOMMdgB5AKwAYAxCAIsArQBgDDwAiwCpAGAMQAB6ALMA2gspAJEAtQDaCyAAkQCwANoLJQCBAM0ABgsKAIMAzgAGCwIAhgDKAAYLBwB5APQATArK/3kA9ABMCsr/egD0AEwKyv9yAHoA4wx2AH8A9ABMCsr/eABqAOUMZQByAGoA5QxkAF0AagDlDGQAZABqAOUMZABrAGkA5QxkAGQAaQDlDGUAZgCNAKIMeQB0AJkAogxsAFoAmACiDGEAawCJAKIMWgBqAIMAogxhAGYAhQCiDHYAZgChAFoMMAB6AKwAWgwkAGMAqwBaDBsAcgCdAFoMFQBrAJgAWgwbAGsAmgBaDC0AbACsABQMGAB/ALcAFAwKAGsAtgAUDP7/egCpABQM9/94AKMAFAz+/3IApQAUDBQAegCwAL4LJgByAL4AvgsTAGsAvAC+CwQAcgCrAL4L+v9yAKMAvgsEAGYApgC+CyAAegC+ACYLDABqAMwAJgv8/2oAygAmC+7/awC5ACYL5v9rALIAJgvu/10AtQAmCwcAeADdAFcK3v9dAOYAVwrU/2MA5QBXCsz/ZADaAFcKxv9jANUAVwrM/1IA1wBXCtv/cgDjAE4KuP9aAOMATgq4/10A4wBOCrj/YwDjAE4KuP9dAOIATgq4/1IA4gBOCrj/awBqAOUMZABmAOMATgq4/10AMQABAAAAMQAyAAEAMgACAAEAMgAzAAIAMwADAAIAMwA0AAMANAAEAAMANAA1AAQANQAFAAQANQA2AAUANgAGAAUANgA3AAYANwAHAAYANwA4AAcAOAAIAAcAOAA5AAgAOQAJAAgAOQA6AAkAOgAKAAkAOgA7AAoAOwALAAoAOwA8AAsAPAAMAAsAPAA9AAwAPQANAAwAPQA+AA0APgAOAA0APgA/AA4APwAPAA4APwBAAA8AQAAQAA8AQABBABAAQQARABAAQQBCABEAQgASABEAQgBDABIAQwATABIAQwBEABMARAAUABMARABFABQARQAVABQARQBGABUARgAWABUARgBHABYARwAXABYARwBIABcASAAYABcASABJABgASQAZABgASQBKABkASgAaABkASgBLABoASwAbABoASwBMABsATAAcABsATABNABwATQAdABwATQBOAB0ATgAeAB0ATgBPAB4ATwAfAB4ATwBQAB8AUAAgAB8AUABRACAAUQAhACAAUQBSACEAUgAiACEAUgBTACIAUwAjACIAUwBUACMAVAAkACMAVABVACQAVQAlACQAVQBWACUAVgAmACUAVgBXACYAVwAnACYAVwBYACcAWAAoACcAWABZACgAWQApACgAWQBaACkAWgAqACkAWgBbACoAWwArACoAWwBcACsAXAAsACsAXABdACwAXQAtACwAXQBeAC0AXgAuAC0AXgBfAC4AXwAvAC4AXwBgAC8AYAAwAC8AYABhADAAYgAyADEAYgBjADIAYwAzADIAYwBkADMAZAA0ADMAZABlADQAZQA1ADQAZQBmADUAZgA2ADUAZgBnADYAZwA3ADYAZwBoADcAaAA4ADcAaABpADgAaQA5ADgAaQBqADkAagA6ADkAagBrADoAawA7ADoAawBsADsAbAA8ADsAbABtADwAbQA9ADwAbQBuAD0AbgA+AD0AbgBvAD4AbwA/AD4AbwBwAD8AcABAAD8AcABxAEAAcQBBAEAAcQByAEEAcgBCAEEAcgBzAEIAcwBDAEIAcwB0AEMAdABEAEMAdAB1AEQAdQBFAEQAdQB2AEUAdgBGAEUAdgB3AEYAdwBHAEYAdwB4AEcAeABIAEcAeAB5AEgAeQBJAEgAeQB6AEkAegBKAEkAegB7AEoAewBLAEoAewB8AEsAfABMAEsAfAB9AEwAfQBNAEwAfQB+AE0AfgBOAE0AfgB/AE4AfwBPAE4AfwCAAE8AgABQAE8AgACBAFAAgQBRAFAAgQCCAFEAggBSAFEAggCDAFIAgwBTAFIAgwCEAFMAhABUAFMAhACFAFQAhQBVAFQAhQCGAFUAhgBWAFUAhgCHAFYAhwBXAFYAhwCIAFcAiABYAFcAiACJAFgAiQBZAFgAiQCKAFkAigBaAFkAigCLAFoAiwBbAFoAiwCMAFsAjABcAFsAjACNAFwAjQBdAFwAjQCOAF0AjgBeAF0AjgCPAF4AjwBfAF4AjwCQAF8AkABgAF8AkACRAGAAkQBhAGAAkQCSAGEAkwBjAGIAkwCUAGMAlABkAGMAlACVAGQAlQBlAGQAlQCWAGUAlgBmAGUAlgCXAGYAlwBnAGYAlwCYAGcAmABoAGcAmACZAGgAmQBpAGgAmQCaAGkAmgBqAGkAmgCbAGoAmwBrAGoAmwCcAGsAnABsAGsAnACdAGwAnQBtAGwAnQCeAG0AngBuAG0AngCfAG4AnwBvAG4AnwCgAG8AoABwAG8AoAChAHAAoQBxAHAAoQCiAHEAogByAHEAogCjAHIAowBzAHIAowCkAHMApAB0AHMApAClAHQApQB1AHQApQCmAHUApgB2AHUApgCnAHYApwB3AHYApwCoAHcAqAB4AHcAqACpAHgAqQB5AHgAqQCqAHkAqgB6AHkAqgCrAHoAqwB7AHoAqwCsAHsArAB8AHsArACtAHwArQB9AHwArQCuAH0ArgB+AH0ArgCvAH4ArwB/AH4ArwCwAH8AsACAAH8AsACxAIAAsQCBAIAAsQCyAIEAsgCCAIEAsgCzAIIAswCDAIIAswC0AIMAtACEAIMAtAC1AIQAtQCFAIQAtQC2AIUAtgCGAIUAtgC3AIYAtwCHAIYAtwC4AIcAuACIAIcAuAC5AIgAuQCJAIgAuQC6AIkAugCKAIkAugC7AIoAuwCLAIoAuwC8AIsAvACMAIsAvAC9AIwAvQCNAIwAvQC+AI0AvgCOAI0AvgC/AI4AvwCPAI4AvwDAAI8AwACQAI8AwADBAJAAwQCRAJAAwQDCAJEAwgCSAJEAwgDDAJIAxACUAJMAxADFAJQAxQCVAJQAxQDGAJUAxgCWAJUAxgDHAJYAxwCXAJYAxwDIAJcAyACYAJcAyADJAJgAyQCZAJgAyQDKAJkAygCaAJkAygDLAJoAywCbAJoAywDMAJsAzACcAJsAzADNAJwAzQCdAJwAzQDOAJ0AzgCeAJ0AzgDPAJ4AzwCfAJ4AzwDQAJ8A0ACgAJ8A0ADRAKAA0QChAKAA0QDSAKEA0gCiAKEA0gDTAKIA0wCjAKIA0wDUAKMA1ACkAKMA1ADVAKQA1QClAKQA1QDWAKUA1gCmAKUA1gDXAKYA1wCnAKYA1wDYAKcA2ACoAKcA2ADZAKgA2QCpAKgA2QDaAKkA2gCqAKkA2gDbAKoA2wCrAKoA2wDcAKsA3ACsAKsA3ADdAKwA3QCtAKwA3QDeAK0A3gCuAK0A3gDfAK4A3wCvAK4A3wDgAK8A4ACwAK8A4ADhALAA4QCxALAA4QDiALEA4gCyALEA4gDjALIA4wCzALIA4wDkALMA5AC0ALMA5ADlALQA5QC1ALQA5QDmALUA5gC2ALUA5gDnALYA5wC3ALYA5wDoALcA6AC4ALcA6ADpALgA6QC5ALgA6QDqALkA6gC6ALkA6gDrALoA6wC7ALoA6wDsALsA7AC8ALsA7ADtALwA7QC9ALwA7QDuAL0A7gC+AL0A7gDvAL4A7wC/AL4A7wDwAL8A8ADAAL8A8ADxAMAA8QDBAMAA8QDyAMEA8gDCAMEA8gDzAMIA8wDDAMIA8wD0AMMA9QDFAMQA9QD2AMUA9gDGAMUA9gD3AMYA9wDHAMYA9wD4AMcA+ADIAMcA+AD5AMgA+QDJAMgA+QD6AMkA+gDKAMkA+gD7AMoA+wDLAMoA+wD8AMsA/ADMAMsA/AD9AMwA/QDNAMwA/QD+AM0A/gDOAM0A/gD/AM4A/wDPAM4A/wAAAc8AAAHQAM8AAAEBAdAAAQHRANAAAgHTANIAAgEDAdMAAwHUANMAAwEEAdQABAHVANQABAEFAdUABQHWANUABQEGAdYABgHXANYABgEHAdcABwHYANcABwEIAdgACAHZANgACAEJAdkACQHaANkACQEKAdoACgHbANoACgELAdsACwHcANsACwEMAdwADAHdANwADQHfAN4ADQEOAd8ADgHgAN8ADgEPAeAADwHhAOAADwEQAeEAEAHiAOEAEAERAeIAEQHjAOIAEQESAeMAEgHkAOMAEgETAeQAEwHlAOQAEwEUAeUAFAHmAOUAFAEVAeYAFQHnAOYAFQEWAecAFgHoAOcAFgEXAegAFwHpAOgAFwEYAekAGAHqAOkAGAEZAeoAGQHrAOoAGQEaAesAGgHsAOsAGgEbAewAGwHtAOwAGwEcAe0AHAHuAO0AHAEdAe4AHQHvAO4AHQEeAe8AHgHwAO8AHgEfAfAAHwHxAPAAHwEgAfEAIAHyAPEAIAEhAfIAIQHzAPIAIQEiAfMAIgH0APMAIgEjAfQAJAH2APUAJAElAfYAJQH3APYAJQEmAfcAJgH4APcAJgEnAfgAJwH5APgAJwEoAfkAKAH6APkAKAEpAfoAKQH7APoAKQEqAfsAKgH8APsAKgErAfwAKwH9APwAKwEsAf0ALAH+AP0ALAEtAf4ALQH/AP4ALQEuAf8ALgEAAf8ALgEvAQABLwEBAQABLwEwAQEBMQEyAQIBMgEDAQIBMgEzAQMBMwEEAQMBMwE0AQQBNAEFAQQBNAE1AQUBNQEGAQUBNgETARIBNgE3ARMBNwEUARMBNwE4ARQBOAEVARQBOAE5ARUBOQEWARUBOQE6ARYBOgEXARYBOgE7ARcBOwEYARcBOwE8ARgBPAEZARgBPAE9ARkBPQEaARkBPQE+ARoBPgEbARoBPgE/ARsBPwEcARsBPwFAARwBQAEdARwBQAFBAR0BQQEeAR0BQQFCAR4BQgEfAR4BQgFDAR8BQwEgAR8BQwFEASABRAEhASABRAFFASEBRQEiASEBRQFGASIBRgEjASIBRgFHASMBSAElASQBSAFJASUBSQEmASUBSQFKASYBSgEnASYBSgFLAScBSwEoAScBSwFMASgBTAEpASgBTAFNASkBTQEqASkBTQFOASoBTgErASoBTgFPASsBTwEsASsBTwFQASwBUAEtASwBUAFRAS0BUQEuAS0BUQFSAS4BUgEvAS4BUgFTAS8BUwEwAS8BUwFUATABVAExATABVAFVATEBVQEyATEBVQFWATIBVgEzATIBVgFXATMBVwE0ATMBVwFYATQBWAE1ATQBWQE4ATcBWQFaATgBWgE5ATgBWgFbATkBWwE6ATkBWwFcAToBXAE7AToBXAFdATsBXQE8ATsBXQFeATwBXgE9ATwBXgFfAT0BXwE+AT0BXwFgAT4BYAE/AT4BYAFhAT8BYQFAAT8BYQFiAUABYgFBAUABYgFjAUEBYwFCAUEBYwFkAUIBZAFDAUIBZAFlAUMBZQFEAUMBZQFmAUQBZgFFAUQBZgFnAUUBZwFGAUUBZwFoAUYBaAFHAUYBaAFpAUcBagFJAUgBagFrAUkBawFKAUkBawFsAUoBbAFLAUoBbAFtAUsBbQFMAUsBbQFuAUwBbgFNAUwBbgFvAU0BbwFOAU0BbwFwAU4BcAFPAU4BcAFxAU8BcQFQAU8BcQFyAVABcgFRAVABcgFzAVEBcwFSAVEBcwF0AVIBdAFTAVIBdAF1AVMBdQFUAVMBdQF2AVQBdgFVAVQBdgF3AVUBdwFWAVUBdwF4AVYBeAFXAVYBeAF5AVcBeQFYAVcBegFbAVoBegF7AVsBewFcAVsBewF8AVwBfAFdAVwBfAF9AV0BfQFeAV0BfQF+AV4BfgFfAV4BfgF/AV8BfwFgAV8BfwGAAWABgAFhAWABgAGBAWEBgQFiAWEBgQGCAWIBggFjAWIBggGDAWMBgwFkAWMBgwGEAWQBhAFlAWQBhAGFAWUBhQFmAWUBhQGGAWYBhgFnAWYBhgGHAWcBhwFoAWcBhwGIAWgBiAFpAWgBiAGJAWkBigFrAWoBigGLAWsBiwFsAWsBiwGMAWwBjAFtAWwBjAGNAW0BjQFuAW0BjQGOAW4BjgFvAW4BjgGPAW8BjwFwAW8BjwGQAXABkAFxAXABkAGRAXEBkQFyAXEBkgGDAYIBkgGTAYMBkwGEAYMBkwGUAYQBlAGFAYQBlAGVAYUBlQGGAYUBlQGWAYYBlgGHAYYBlgGXAYcBlwGIAYcBlwGYAYgBmAGJAYgBmAGZAYkBmgGLAYoBmgGbAYsBmwGMAYsBmwGcAYwBnAGNAYwBnAGdAY0BnQGOAY0BnQGeAY4BngGPAY4BngGfAY8BnwGQAY8BnwGgAZABoAGRAZABoAGhAZEBogGTAZIBogGjAZMBowGUAZMBowGkAZQBpAGVAZQBpAGlAZUBpQGWAZUBpQGmAZYBpgGXAZYBpgGnAZcBpwGYAZcBpwGoAZgBqAGZAZgBqAGpAZkBqgGbAZoBqgGrAZsBqwGcAZsBqwGsAZwBrAGdAZwBrAGtAZ0BrQGeAZ0BrQGuAZ4BrgGfAZ4BrgGvAZ8BrwGgAZ8BrwGwAaABsAGhAaABsAGxAaEBsgGjAaIBsgGzAaMBswGkAaMBswG0AaQBtAGlAaQBtAG1AaUBtQGmAaUBtQG2AaYBtgGnAaYBtgG3AacBtwGoAacBtwG4AagBuAGpAagBuAG5AakBugGrAaoBugG7AasBuwGsAasBuwG8AawBvAGtAawBvAG9Aa0BvQGuAa0BvQG+Aa4BvgGvAa4BvgG/Aa8BvwGwAa8BvwHAAbABwAGxAbABwQGzAbIBwQHCAbMBwgG0AbMBwgHDAbQBwwG1AbQBwwHEAbUBxAG2AbUBxAHFAbYBxQG3AbYBxQHGAbcBxgG4AbcBxgHHAbgBxwG5AbgBxwHIAbkByQG7AboByQHKAbsBygG8AbsBygHLAbwBywG9AbwBywHMAb0BzAG+Ab0BzAHNAb4BzQG/Ab4BzQHOAb8BzgHAAb8BzgHPAcAB0AHDAcIB0AHRAcMB0QHEAcMB0QHSAcQB0gHFAcQB0gHTAcUB0wHGAcUB0wHUAcYB1AHHAcYB1AHVAccB1QHIAccB1QHWAcgB1wHKAckB1wHYAcoB2AHLAcoB2AHZAcsB2QHMAcsB2QHaAcwB2gHNAcwB2gHbAc0B2wHOAc0B2wHcAc4B3AHPAc4B3QHSAdEB3QHeAdIB3gHTAdIB3gHfAdMB3wHUAdMB3wHgAdQB4AHVAdQB4AHhAdUB4QHWAdUB4QHiAdYB4wHYAdcB4wHkAdgB5AHZAdgB5AHlAdkB5QHaAdkB5QHmAdoB5gHbAdoB5gHnAdsB5wHcAdsB6AHfAd4B6AHpAd8B6QHgAd8B6QHqAeAB6gHhAeAB6gHrAeEB6wHiAeEB6wHsAeIB7QHkAeMB7QHuAeQB7gHlAeQB7gHvAeUB7wHmAeUB7wHwAeYB8AHnAeYB8AHxAecB8gHpAegB8gHzAekB8wHqAekB8wH0AeoB9AHrAeoB9AH1AesB9QHsAesB9QH2AewB9wHuAe0B9wH4Ae4B+AHvAe4B+AH5Ae8B+QHwAe8B+QH6AfAB+gHxAfAB+wH0AfMB+wH8AfQB/AH1AfQB/AH9AfUB/QH2AfUB/QH+AfYB/wH4AfcB/wEAAvgBAAL5AfgBAAIBAvkBAQL6AfkBAQICAvoBAwL8AfsBAwIEAvwBBAL9AfwBBAIFAv0BBQL+Af0BBQIGAv4BBwIAAv8BBwIIAgACCAIBAgACCAIJAgECCQICAgECCQIKAgICCwIEAgMCCwIMAgQCDAIFAgQCDAINAgUCDQIGAgUCDQIOAgYCDwIIAgcCDwIQAggCEAIJAggCEAIRAgkCEQIKAgkCEgINAgwCEgITAg0CEwIOAg0CEwIUAg4CFQIQAg8CFQIWAhACFgIRAhACFgIXAhECGAITAhICGAIZAhMCGQIUAhMCGQIaAhQCGwIaAhkCHAIAAAEAHAIBAAIAHAICAAMAHAIDAAQAHAIEAAUAHAIFAAYAHAIGAAcAHAIHAAgAHAIIAAkAHAIJAAoAHAIKAAsAHAILAAwAHAIMAA0AHAINAA4AHAIOAA8AHAIPABAAHAIQABEAHAIRABIAHAISABMAHAITABQAHAIUABUAHAIVABYAHAIWABcAHAIXABgAHAIYABkAHAIZABoAHAIaABsAHAIbABwAHAIcAB0AHAIdAB4AHAIeAB8AHAIfACAAHAIgACEAHAIhACIAHAIiACMAHAIjACQAHAIkACUAHAIlACYAHAImACcAHAInACgAHAIoACkAHAIpACoAHAIqACsAHAIrACwAHAIsAC0AHAItAC4AHAIuAC8AHAIvADAAHQIeAjYCHgI3AjYCHgIfAjcCHwI4AjcCHwIgAjgCIAI5AjgCIAIhAjkCIQI6AjkCIQIiAjoCIgI7AjoCIgIjAjsCIwI8AjsCIwIkAjwCJAI9AjwCJAIlAj0CJQI+Aj0CJQImAj4CJgI/Aj4CJgInAj8CJwJAAj8CJwIoAkACKAJBAkACKAIpAkECKQJCAkECKQIqAkICKgJDAkICKgIrAkMCKwJEAkMCKwIsAkQCLAJFAkQCLAItAkUCLQJGAkUCLQIuAkYCLgJHAkYCLgIvAkcCLwJIAkcCLwIwAkgCMAJJAkgCMAIxAkkCMQJKAkkCMQIyAkoCMgJLAkoCMgIzAksCMwJMAksCMwI0AkwCNAJNAkwCNAI1Ak0CNQJOAk0CNgI3Ak8CNwJQAk8CNwI4AlACOAJRAlACOAI5AlECOQJSAlECOQI6AlICOgJTAlICOgI7AlMCOwJUAlMCOwI8AlQCPAJVAlQCPAI9AlUCPQJWAlUCPQI+AlYCPgJXAlYCPgI/AlcCPwJYAlcCPwJAAlgCQAJZAlgCQAJBAlkCQQJaAlkCQQJCAloCQgJbAloCQgJDAlsCQwJcAlsCQwJEAlwCRAJdAlwCRAJFAl0CRQJeAl0CRQJGAl4CRgJfAl4CRgJHAl8CRwJgAl8CRwJIAmACSAJhAmACSAJJAmECSQJiAmECSQJKAmICSgJjAmICSgJLAmMCSwJkAmMCSwJMAmQCTAJlAmQCTAJNAmUCTQJmAmUCTQJOAmYCTgJnAmYCTwJQAmgCUAJpAmgCUAJRAmkCUQJqAmkCUQJSAmoCUgJrAmoCUgJTAmsCUwJsAmsCUwJUAmwCVAJtAmwCVAJVAm0CVQJuAm0CVQJWAm4CVgJvAm4CVgJXAm8CVwJwAm8CVwJYAnACWAJxAnACWAJZAnECWQJyAnECWQJaAnICWgJzAnICWgJbAnMCWwJ0AnMCWwJcAnQCXAJ1AnQCXAJdAnUCXQJ2AnUCXQJeAnYCXgJ3AnYCXgJfAncCXwJ4AncCXwJgAngCYAJ5AngCYAJhAnkCYQJ6AnkCYQJiAnoCYgJ7AnoCYgJjAnsCYwJ8AnsCYwJkAnwCZAJ9AnwCZAJlAn0CZQJ+An0CZQJmAn4CZgJ/An4CZgJnAn8CZwKAAn8CaAJpAoECaQKCAoECaQJqAoICagKDAoICagJrAoMCawKEAoMCawJsAoQCbAKFAoQCbAJtAoUCbQKGAoUCbQJuAoYCbgKHAoYCbgJvAocCbwKIAocCbwJwAogCcAKJAogCcAJxAokCcQKKAokCcQJyAooCcgKLAooCcgJzAosCcwKMAosCcwJ0AowCdAKNAowCdAJ1Ao0CdQKOAo0CdQJ2Ao4CdgKPAo4CdgJ3Ao8CdwKQAo8CdwJ4ApACeAKRApACeAJ5ApECeQKSApECeQJ6ApICegKTApICegJ7ApMCewKUApMCewJ8ApQCfAKVApQCfAJ9ApUCfQKWApUCfQJ+ApYCfgKXApYCfgJ/ApcCfwKYApcCfwKAApgCgAKZApgCgQKCApoCggKbApoCggKDApsCgwKcApsCgwKEApwChAKdApwChAKFAp0ChQKeAp0ChQKGAp4ChgKfAp4ChgKHAp8ChwKgAp8ChwKIAqACiAKhAqACiAKJAqECiQKiAqECiQKKAqICigKjAqICigKLAqMCiwKkAqMCiwKMAqQCjAKlAqQCjAKNAqUCjQKmAqUCjQKOAqYCjgKnAqYCjgKPAqcCjwKoAqcCjwKQAqgCkAKpAqgCkAKRAqkCkQKqAqkCkQKSAqoCkgKrAqoCkgKTAqsCkwKsAqsCkwKUAqwClAKtAqwClAKVAq0ClQKuAq0ClQKWAq4ClgKvAq4ClgKXAq8ClwKwAq8ClwKYArACmAKxArACmAKZArECmQKyArECmgKbArMCmwK0ArMCmwKcArQCnAK1ArQCnAKdArUCnQK2ArUCnQKeArYCngK3ArYCngKfArcCnwK4ArcCnwKgArgCoAK5ArgCoAKhArkCoQK6ArkCoQKiAroCogK7AroCogKjArsCowK8ArsCowKkArwCpAK9ArwCpAKlAr0CpQK+Ar0CpQKmAr4CpgK/Ar4CpgKnAr8CpwLAAr8CpwKoAsACqALBAsACqAKpAsECqQLCAsECqQKqAsICqgLDAsICqgKrAsMCqwLEAsMCqwKsAsQCrALFAsQCrAKtAsUCrQLGAsUCrQKuAsYCrgLHAsYCrgKvAscCrwLIAscCrwKwAsgCsALJAsgCsAKxAskCsQLKAskCsQKyAsoCsgLLAsoCswK0AswCtALNAswCtAK1As0CtQLOAs0CtQK2As4CtgLPAs4CtgK3As8CtwLQAs8CtwK4AtACuALRAtACuAK5AtECuQLSAtECuQK6AtICugLTAtICugK7AtMCuwLUAtMCuwK8AtQCvALVAtQCvAK9AtUCvQLWAtUCvQK+AtYCvgLXAtYCvgK/AtcCvwLYAtcCvwLAAtgCwALZAtgCwALBAtkCwQLaAtkCwQLCAtoCwgLbAtoCwgLDAtsCwwLcAtsCwwLEAtwCxALdAtwCxALFAt0CxQLeAt0CxQLGAt4CxgLfAt4CxgLHAt8CxwLgAt8CxwLIAuACyALhAuACyALJAuECyQLiAuECyQLKAuICygLjAuICygLLAuMCywLkAuMCzALNAuUCzQLmAuUCzQLOAuYCzgLnAuYCzgLPAucCzwLoAucCzwLQAugC0ALpAugC0ALRAukC0QLqAukC0QLSAuoC0gLrAuoC0gLTAusC0wLsAusC0wLUAuwC1ALtAuwC1ALVAu0C1QLuAu0C1QLWAu4C1gLvAu4C1gLXAu8C1wLwAu8C1wLYAvAC2ALxAvAC2ALZAvEC2QLyAvEC2QLaAvIC2gLzAvIC2gLbAvMC2wL0AvMC2wLcAvQC3AL1AvQC3ALdAvUC3QL2AvUC3QLeAvYC3gL3AvYC3gLfAvcC3wL4AvcC3wLgAvgC4AL5AvgC4ALhAvkC4QL6AvkC4QLiAvoC4gL7AvoC4gLjAvsC4wL8AvsC4wLkAvwC5AL9AvwCFwP/Av4CFwMYA/8CGAMAA/8CGAMZAwADGQMBAwADGQMaAwEDGgMCAwEDGgMbAwIDGwMDAwIDGwMcAwMDHAMEAwMDHAMdAwQDHQMFAwQDHQMeAwUDHgMGAwUDHgMfAwYDHwMHAwYDHwMgAwcDIAMIAwcDIAMhAwgDIQMJAwgDIQMiAwkDIgMKAwkDIgMjAwoDIwMLAwoDIwMkAwsDJAMMAwsDJAMlAwwDJQMNAwwDJQMmAw0DJgMOAw0DJgMnAw4DJwMPAw4DJwMoAw8DKAMQAw8DKAMpAxADKQMRAxADKQMqAxEDKgMSAxEDKgMrAxIDKwMTAxIDKwMsAxMDLAMUAxMDLAMtAxQDLQMVAxQDLQMuAxUDLgMWAxUDLgMvAxYDMAMYAxcDMAMxAxgDMQMZAxgDMQMyAxkDMgMaAxkDMgMzAxoDMwMbAxoDMwM0AxsDNAMcAxsDNAM1AxwDNQMdAxwDNQM2Ax0DNgMeAx0DNgM3Ax4DNwMfAx4DNwM4Ax8DOAMgAx8DOAM5AyADOQMhAyADOQM6AyEDOgMiAyEDOgM7AyIDOwMjAyIDOwM8AyMDPAMkAyMDPAM9AyQDPQMlAyQDPQM+AyUDPgMmAyUDPgM/AyYDPwMnAyYDPwNAAycDQAMoAycDQANBAygDQQMpAygDQQNCAykDQgMqAykDQgNDAyoDQwMrAyoDQwNEAysDRAMsAysDRANFAywDRQMtAywDRQNGAy0DRgMuAy0DRgNHAy4DRwMvAy4DRwNIAy8DSQMxAzADSQNKAzEDSgMyAzEDSgNLAzIDSwMzAzIDSwNMAzMDTAM0AzMDTANNAzQDTQM1AzQDTQNOAzUDTgM2AzUDTgNPAzYDTwM3AzYDTwNQAzcDUAM4AzcDUANRAzgDUQM5AzgDUQNSAzkDUgM6AzkDUgNTAzoDUwM7AzoDUwNUAzsDVAM8AzsDVANVAzwDVQM9AzwDVQNWAz0DVgM+Az0DVgNXAz4DVwM/Az4DVwNYAz8DWANAAz8DWANZA0ADWQNBA0ADWQNaA0EDWgNCA0EDWgNbA0IDWwNDA0IDWwNcA0MDXANEA0MDXANdA0QDXQNFA0QDXQNeA0UDXgNGA0UDXgNfA0YDXwNHA0YDXwNgA0cDYANIA0cDYANhA0gDYgNKA0kDYgNjA0oDYwNLA0oDYwNkA0sDZANMA0sDZANlA0wDZQNNA0wDZQNmA00DZgNOA00DZgNnA04DZwNPA04DZwNoA08DaANQA08DaANpA1ADaQNRA1ADaQNqA1EDagNSA1EDagNrA1IDawNTA1IDawNsA1MDbANUA1MDbANtA1QDbQNVA1QDbQNuA1UDbgNWA1UDbgNvA1YDbwNXA1YDbwNwA1cDcANYA1cDcANxA1gDcQNZA1gDcQNyA1kDcgNaA1kDcgNzA1oDcwNbA1oDcwN0A1sDdANcA1sDdAN1A1wDdQNdA1wDdQN2A10DdgNeA10DdgN3A14DdwNfA14DdwN4A18DeANgA18DeAN5A2ADeQNhA2ADeQN6A2EDewNjA2IDewN8A2MDfANkA2MDfAN9A2QDfQNlA2QDfQN+A2UDfgNmA2UDfgN/A2YDfwNnA2YDfwOAA2cDgANoA2cDgAOBA2gDgQNpA2gDgQOCA2kDggNqA2kDggODA2oDgwNrA2oDgwOEA2sDhANsA2sDhAOFA2wDhQNtA2wDhQOGA20DhgNuA20DhgOHA24DhwNvA24DhwOIA28DiANwA28DiAOJA3ADiQNxA3ADiQOKA3EDigNyA3EDigOLA3IDiwNzA3IDiwOMA3MDjAN0A3MDjAONA3QDjQN1A3QDjQOOA3UDjgN2A3UDjgOPA3YDjwN3A3YDjwOQA3cDkAN4A3cDkAORA3gDkQN5A3gDkQOSA3kDkgN6A3kDkgOTA3oDlAN8A3sDlAOVA3wDlQN9A3wDlQOWA30DlgN+A30DlgOXA34DlwN/A34DlwOYA38DmAOAA38DmAOZA4ADmQOBA4ADmQOaA4EDmgOCA4EDmgObA4IDmwODA4IDmwOcA4MDnAOEA4MDnAOdA4QDnQOFA4QDnQOeA4UDngOGA4UDngOfA4YDnwOHA4YDnwOgA4cDoAOIA4cDoAOhA4gDoQOJA4gDoQOiA4kDogOKA4kDogOjA4oDowOLA4oDowOkA4sDpAOMA4sDpAOlA4wDpQONA4wDpQOmA40DpgOOA40DpgOnA44DpwOPA44DpwOoA48DqAOQA48DqAOpA5ADqQORA5ADqQOqA5EDqgOSA5EDqgOrA5IDqwOTA5IDqwOsA5MDrQOVA5QDrQOuA5UDrgOWA5UDrgOvA5YDrwOXA5YDrwOwA5cDsAOYA5cDsAOxA5gDsQOZA5gDsQOyA5kDsgOaA5kDsgOzA5oDswObA5oDswO0A5sDtAOcA5sDtAO1A5wDtQOdA5wDtQO2A50DtgOeA50DtgO3A54DtwOfA54DtwO4A58DuAOgA58DuAO5A6ADuQOhA6ADuQO6A6EDugOiA6EDugO7A6IDuwOjA6IDuwO8A6MDvAOkA6MDvAO9A6QDvQOlA6QDvQO+A6UDvgOmA6UDvgO/A6YDvwOnA6YDvwPAA6cDwAOoA6cDwAPBA6gDwQOpA6gDwQPCA6kDwgOqA6kDwgPDA6oDwwOrA6oDwwPEA6sDxAOsA6sDxAPFA6wDxgOuA60DxgPHA64DxwOvA64DxwPIA68DyAOwA68DyAPJA7ADyQOxA7ADyQPKA7EDygOyA7EDygPLA7IDywOzA7IDywPMA7MDzAO0A7MDzAPNA7QDzQO1A7QDzQPOA7UDzgO2A7UDzgPPA7YDzwO3A7YDzwPQA7cD0AO4A7cD0APRA7gD0QO5A7gD0QPSA7kD0gO6A7kD0gPTA7oD0wO7A7oD0wPUA7sD1AO8A7sD1APVA7wD1QO9A7wD1QPWA70D1gO+A70D1gPXA74D1wO/A74D1wPYA78D2APAA78D2APZA8AD2QPBA8AD2QPaA8ED2gPCA8ED2gPbA8ID2wPDA8ID2wPcA8MD3APEA8MD3APdA8QD3QPFA8QD3QPeA8UDHgIdAv4CHwIeAv8CIAIfAgADIQIgAgEDIgIhAgIDIwIiAgMDJAIjAgQDJQIkAgUDJgIlAgYDJwImAgcDKAInAggDKQIoAgkDKgIpAgoDKwIqAgsDLAIrAgwDLQIsAg0DLgItAg4DLwIuAg8DMAIvAhADMQIwAhEDMgIxAhIDMwIyAhMDNAIzAhQDNQI0AhUDTgI1AhYDZwJOAi8DgAJnAkgDmQKAAmEDsgKZAnoDywKyApMD5ALLAqwD/QLkAsUD/AL9At4D+wL8At0D+gL7AtwD+QL6AtsD+AL5AtoD9wL4AtkD9gL3AtgD9QL2AtcD9AL1AtYD8wL0AtUD8gLzAtQD8QLyAtMD8ALxAtID7wLwAtED7gLvAtAD7QLuAs8D7ALtAs4D6wLsAs0D6gLrAswD6QLqAssD6ALpAsoD5wLoAskD5gLnAsgD5QLmAscDzALlAsYDswLMAq0DmgKzApQDgQKaAnsDaAKBAmIDTwJoAkkDNgJPAjADHQI2AhcDHgL+Av8CHwL/AgADIAIAAwEDIQIBAwIDIgICAwMDIwIDAwQDJAIEAwUDJQIFAwYDJgIGAwcDJwIHAwgDKAIIAwkDKQIJAwoDKgIKAwsDKwILAwwDLAIMAw0DLQINAw4DLgIOAw8DLwIPAxADMAIQAxEDMQIRAxIDMgISAxMDMwITAxQDNAIUAxUDNQIVAxYDTgIWAy8DZwIvA0gDgAJIA2EDmQJhA3oDsgJ6A5MDywKTA6wD5AKsA8UD/QLFA94D/ALeA90D+wLdA9wD+gLcA9sD+QLbA9oD+ALaA9kD9wLZA9gD9gLYA9cD9QLXA9YD9ALWA9UD8wLVA9QD8gLUA9MD8QLTA9ID8ALSA9ED7wLRA9AD7gLQA88D7QLPA84D7ALOA80D6wLNA8wD6gLMA8sD6QLLA8oD6ALKA8kD5wLJA8gD5gLIA8cD5QLHA8YDzALGA60DswKtA5QDmgKUA3sDgQJ7A2IDaAJiA0kDTwJJAzADNgIwAxcDHQIXA/4C4gPgA98D4gPjA+AD4wPhA+AD4wPkA+ED5APfA+ED5APiA98D5QPjA+ID5QPmA+MD5gPkA+MD5gPnA+QD5wPiA+QD5wPlA+ID6APmA+UD6APpA+YD6QPnA+YD6QPqA+cD6gPlA+cD6gPoA+UD6wPpA+gD6wPsA+kD7APqA+kD7APtA+oD7QPoA+oD7QPrA+gD7gPfA+AD7gPgA+ED7gPhA98D7wPsA+sD7wPtA+wD7wPrA+0D8wPxA/AD8wP0A/ED9APyA/ED9AP1A/ID9QPwA/ID9QPzA/AD9gP0A/MD9gP3A/QD9wP1A/QD9wP4A/UD+APzA/UD+AP2A/MD+QP3A/YD+QP6A/cD+gP4A/cD+gP7A/gD+wP2A/gD+wP5A/YD/AP6A/kD/AP9A/oD/QP7A/oD/QP+A/sD/gP5A/sD/gP8A/kD/wPwA/ED/wPxA/ID/wPyA/ADAAT9A/wDAAT+A/0DAAT8A/4DBAQCBAEEBAQFBAIEBQQDBAIEBQQGBAMEBgQBBAMEBgQEBAEEBwQFBAQEBwQIBAUECAQGBAUECAQJBAYECQQEBAYECQQHBAQECgQIBAcECgQLBAgECwQJBAgECwQMBAkEDAQHBAkEDAQKBAcEDQQLBAoEDQQOBAsEDgQMBAsEDgQPBAwEDwQKBAwEDwQNBAoEEAQBBAIEEAQCBAMEEAQDBAEEEQQOBA0EEQQPBA4EEQQNBA8EFQQTBBIEFQQWBBMEFgQUBBMEFgQXBBQEFwQSBBQEFwQVBBIEGAQWBBUEGAQZBBYEGQQXBBYEGQQaBBcEGgQVBBcEGgQYBBUEGwQZBBgEGwQcBBkEHAQaBBkEHAQdBBoEHQQYBBoEHQQbBBgEHgQcBBsEHgQfBBwEHwQdBBwEHwQgBB0EIAQbBB0EIAQeBBsEIQQSBBMEIQQTBBQEIQQUBBIEIgQfBB4EIgQgBB8EIgQeBCAEJgQkBCMEJgQnBCQEJwQlBCQEJwQoBCUEKAQjBCUEKAQmBCMEKQQnBCYEKQQqBCcEKgQoBCcEKgQrBCgEKwQmBCgEKwQpBCYELAQqBCkELAQtBCoELQQrBCoELQQuBCsELgQpBCsELgQsBCkELwQtBCwELwQwBC0EMAQuBC0EMAQxBC4EMQQsBC4EMQQvBCwEMgQjBCQEMgQkBCUEMgQlBCMEMwQwBC8EMwQxBDAEMwQvBDEENwQ1BDQENwQ4BDUEOAQ2BDUEOAQ5BDYEOQQ0BDYEOQQ3BDQEOgQ4BDcEOgQ7BDgEOwQ5BDgEOwQ8BDkEPAQ3BDkEPAQ6BDcEPQQ7BDoEPQQ+BDsEPgQ8BDsEPgQ/BDwEPwQ6BDwEPwQ9BDoEQAQ+BD0EQARBBD4EQQQ/BD4EQQRCBD8EQgQ9BD8EQgRABD0EQwQ0BDUEQwQ1BDYEQwQ2BDQERARBBEAERARCBEEERARABEIESARGBEUESARJBEYESQRHBEYESQRKBEcESgRFBEcESgRIBEUESwRJBEgESwRMBEkETARKBEkETARNBEoETQRIBEoETQRLBEgETgRMBEsETgRPBEwETwRNBEwETwRQBE0EUARLBE0EUAROBEsEUQRPBE4EUQRSBE8EUgRQBE8EUgRTBFAEUwROBFAEUwRRBE4EVARFBEYEVARGBEcEVARHBEUEVQRSBFEEVQRTBFIEVQRRBFMEWQRXBFYEWQRaBFcEWgRYBFcEWgRbBFgEWwRWBFgEWwRZBFYEXARaBFkEXARdBFoEXQRbBFoEXQReBFsEXgRZBFsEXgRcBFkEXwRdBFwEXwRgBF0EYAReBF0EYARhBF4EYQRcBF4EYQRfBFwEYgRgBF8EYgRjBGAEYwRhBGAEYwRkBGEEZARfBGEEZARiBF8EZQRWBFcEZQRXBFgEZQRYBFYEZgRjBGIEZgRkBGMEZgRiBGQEagRoBGcEagRrBGgEawRpBGgEawRsBGkEbARnBGkEbARqBGcEbQRrBGoEbQRuBGsEbgRsBGsEbgRvBGwEbwRqBGwEbwRtBGoEcARuBG0EcARxBG4EcQRvBG4EcQRyBG8EcgRtBG8EcgRwBG0EcwRxBHAEcwR0BHEEdARyBHEEdAR1BHIEdQRwBHIEdQRzBHAEdgRnBGgEdgRoBGkEdgRpBGcEdwR0BHMEdwR1BHQEdwRzBHUEewR5BHgEewR8BHkEfAR6BHkEfAR9BHoEfQR4BHoEfQR7BHgEfgR8BHsEfgR/BHwEfwR9BHwEfwSABH0EgAR7BH0EgAR+BHsEgQR/BH4EgQSCBH8EggSABH8EggSDBIAEgwR+BIAEgwSBBH4EhASCBIEEhASFBIIEhQSDBIIEhQSGBIMEhgSBBIMEhgSEBIEEhwR4BHkEhwR5BHoEhwR6BHgEiASFBIQEiASGBIUEiASEBIYEjASKBIkEjASNBIoEjQSLBIoEjQSOBIsEjgSJBIsEjgSMBIkEjwSNBIwEjwSQBI0EkASOBI0EkASRBI4EkQSMBI4EkQSPBIwEkgSQBI8EkgSTBJAEkwSRBJAEkwSUBJEElASPBJEElASSBI8ElQSTBJIElQSWBJMElgSUBJMElgSXBJQElwSSBJQElwSVBJIEmASJBIoEmASKBIsEmASLBIkEmQSWBJUEmQSXBJYEmQSVBJcEnQSbBJoEnQSeBJsEngScBJsEngSfBJwEnwSaBJwEnwSdBJoEoASeBJ0EoAShBJ4EoQSfBJ4EoQSiBJ8EogSdBJ8EogSgBJ0EowShBKAEowSkBKEEpASiBKEEpASlBKIEpQSgBKIEpQSjBKAEpgSkBKMEpgSnBKQEpwSlBKQEpwSoBKUEqASjBKUEqASmBKMEqQSaBJsEqQSbBJwEqQScBJoEqgSnBKYEqgSoBKcEqgSmBKgErgSsBKsErgSvBKwErwStBKwErwSwBK0EsASrBK0EsASuBKsEsQSvBK4EsQSyBK8EsgSwBK8EsgSzBLAEswSuBLAEswSxBK4EtASyBLEEtAS1BLIEtQSzBLIEtQS2BLMEtgSxBLMEtgS0BLEEtwS1BLQEtwS4BLUEuAS2BLUEuAS5BLYEuQS0BLYEuQS3BLQEugSrBKwEugSsBK0EugStBKsEuwS4BLcEuwS5BLgEuwS3BLkEvwS9BLwEvwTABL0EwAS+BL0EwATBBL4EwQS8BL4EwQS/BLwEwgTABL8EwgTDBMAEwwTBBMAEwwTEBMEExAS/BMEExATCBL8ExQTDBMIExQTGBMMExgTEBMMExgTHBMQExwTCBMQExwTFBMIEyATGBMUEyATJBMYEyQTHBMYEyQTKBMcEygTFBMcEygTIBMUEywS8BL0EywS9BL4EywS+BLwEzATJBMgEzATKBMkEzATIBMoE0ATOBM0E0ATRBM4E0QTPBM4E0QTSBM8E0gTNBM8E0gTQBM0E0wTRBNAE0wTUBNEE1ATSBNEE1ATVBNIE1QTQBNIE1QTTBNAE1gTUBNME1gTXBNQE1wTVBNQE1wTYBNUE2ATTBNUE2ATWBNME2QTXBNYE2QTaBNcE2gTYBNcE2gTbBNgE2wTWBNgE2wTZBNYE3ATNBM4E3ATOBM8E3ATPBM0E3QTaBNkE3QTbBNoE3QTZBNsE4QTfBN4E4QTiBN8E4gTgBN8E4gTjBOAE4wTeBOAE4wThBN4E5ATiBOEE5ATlBOIE5QTjBOIE5QTmBOME5gThBOME5gTkBOEE5wTlBOQE5wToBOUE6ATmBOUE6ATpBOYE6QTkBOYE6QTnBOQE6gToBOcE6gTrBOgE6wTpBOgE6wTsBOkE7ATnBOkE7ATqBOcE7QTeBN8E7QTfBOAE7QTgBN4E7gTrBOoE7gTsBOsE7gTqBOwE8gTwBO8E8gTzBPAE8wTxBPAE8wT0BPEE9ATvBPEE9ATyBO8E9QTzBPIE9QT2BPME9gT0BPME9gT3BPQE9wTyBPQE9wT1BPIE+AT2BPUE+AT5BPYE+QT3BPYE+QT6BPcE+gT1BPcE+gT4BPUE+wT5BPgE+wT8BPkE/AT6BPkE/AT9BPoE/QT4BPoE/QT7BPgE/gTvBPAE/gTwBPEE/gTxBO8E/wT8BPsE/wT9BPwE/wT7BP0EAwUBBQAFAwUEBQEFBAUCBQEFBAUFBQIFBQUABQIFBQUDBQAFBgUEBQMFBgUHBQQFBwUFBQQFBwUIBQUFCAUDBQUFCAUGBQMFCQUHBQYFCQUKBQcFCgUIBQcFCgULBQgFCwUGBQgFCwUJBQYFDAUKBQkFDAUNBQoFDQULBQoFDQUOBQsFDgUJBQsFDgUMBQkFDwUABQEFDwUBBQIFDwUCBQAFEAUNBQwFEAUOBQ0FEAUMBQ4FFwUSBREFFwUYBRIFGAUTBRIFGAUZBRMFGQUUBRMFGQUaBRQFGgUVBRQFGgUbBRUFGwUWBRUFGwUcBRYFHAURBRYFHAUXBREFHQUYBRcFHQUeBRgFHgUZBRgFHgUfBRkFHwUaBRkFHwUgBRoFIAUbBRoFIAUhBRsFIQUcBRsFIQUiBRwFIgUXBRwFIgUdBRcFIwUeBR0FIwUkBR4FJAUfBR4FJAUlBR8FJQUgBR8FJQUmBSAFJgUhBSAFJgUnBSEFJwUiBSEFJwUoBSIFKAUdBSIFKAUjBR0FKQUkBSMFKQUqBSQFKgUlBSQFKgUrBSUFKwUmBSUFKwUsBSYFLAUnBSYFLAUtBScFLQUoBScFLQUuBSgFLgUjBSgFLgUpBSMFLwUqBSkFLwUwBSoFMAUrBSoFMAUxBSsFMQUsBSsFMQUyBSwFMgUtBSwFMgUzBS0FMwUuBS0FMwU0BS4FNAUpBS4FNAUvBSkFNQUwBS8FNQU2BTAFNgUxBTAFNgU3BTEFNwUyBTEFNwU4BTIFOAUzBTIFOAU5BTMFOQU0BTMFOQU6BTQFOgUvBTQFOgU1BS8FOwU2BTUFOwU8BTYFPAU3BTYFPAU9BTcFPQU4BTcFPQU+BTgFPgU5BTgFPgU/BTkFPwU6BTkFPwVABToFQAU1BToFQAU7BTUFQQURBRIFQQUSBRMFQQUTBRQFQQUUBRUFQQUVBRYFQQUWBREFQgU8BTsFQgU9BTwFQgU+BT0FQgU/BT4FQgVABT8FQgU7BUAFRgVEBUMFRgVHBUQFRwVFBUQFRwVIBUUFSAVDBUUFSAVGBUMFSQVHBUYFSQVKBUcFSgVIBUcFSgVLBUgFSwVGBUgFSwVJBUYFTAVKBUkFTAVNBUoFTQVLBUoFTQVOBUsFTgVJBUsFTgVMBUkFTwVNBUwFTwVQBU0FUAVOBU0FUAVRBU4FUQVMBU4FUQVPBUwFUgVDBUQFUgVEBUUFUgVFBUMFUwVQBU8FUwVRBVAFUwVPBVEFWgVVBVQFWgVbBVUFWwVWBVUFWwVcBVYFXAVXBVYFXAVdBVcFXQVYBVcFXQVeBVgFXgVZBVgFXgVfBVkFXwVUBVkFXwVaBVQFYAVbBVoFYAVhBVsFYQVcBVsFYQViBVwFYgVdBVwFYgVjBV0FYwVeBV0FYwVkBV4FZAVfBV4FZAVlBV8FZQVaBV8FZQVgBVoFZgVhBWAFZgVnBWEFZwViBWEFZwVoBWIFaAVjBWIFaAVpBWMFaQVkBWMFaQVqBWQFagVlBWQFagVrBWUFawVgBWUFawVmBWAFbAVnBWYFbAVtBWcFbQVoBWcFbQVuBWgFbgVpBWgFbgVvBWkFbwVqBWkFbwVwBWoFcAVrBWoFcAVxBWsFcQVmBWsFcQVsBWYFcgVtBWwFcgVzBW0FcwVuBW0FcwV0BW4FdAVvBW4FdAV1BW8FdQVwBW8FdQV2BXAFdgVxBXAFdgV3BXEFdwVsBXEFdwVyBWwFeAVzBXIFeAV5BXMFeQV0BXMFeQV6BXQFegV1BXQFegV7BXUFewV2BXUFewV8BXYFfAV3BXYFfAV9BXcFfQVyBXcFfQV4BXIFfgV5BXgFfgV/BXkFfwV6BXkFfwWABXoFgAV7BXoFgAWBBXsFgQV8BXsFgQWCBXwFggV9BXwFggWDBX0FgwV4BX0FgwV+BXgFhAVUBVUFhAVVBVYFhAVWBVcFhAVXBVgFhAVYBVkFhAVZBVQFhQV/BX4FhQWABX8FhQWBBYAFhQWCBYEFhQWDBYIFhQV+BYMFiQWHBYYFiQWKBYcFigWIBYcFigWLBYgFiwWGBYgFiwWJBYYFjAWKBYkFjAWNBYoFjQWLBYoFjQWOBYsFjgWJBYsFjgWMBYkFjwWNBYwFjwWQBY0FkAWOBY0FkAWRBY4FkQWMBY4FkQWPBYwFkgWQBY8FkgWTBZAFkwWRBZAFkwWUBZEFlAWPBZEFlAWSBY8FlQWGBYcFlQWHBYgFlQWIBYYFlgWTBZIFlgWUBZMFlgWSBZQFnQWYBZcFnQWeBZgFngWZBZgFngWfBZkFnwWaBZkFnwWgBZoFoAWbBZoFoAWhBZsFoQWcBZsFoQWiBZwFogWXBZwFogWdBZcFowWeBZ0FowWkBZ4FpAWfBZ4FpAWlBZ8FpQWgBZ8FpQWmBaAFpgWhBaAFpgWnBaEFpwWiBaEFpwWoBaIFqAWdBaIFqAWjBZ0FqQWkBaMFqQWqBaQFqgWlBaQFqgWrBaUFqwWmBaUFqwWsBaYFrAWnBaYFrAWtBacFrQWoBacFrQWuBagFrgWjBagFrgWpBaMFrwWqBakFrwWwBaoFsAWrBaoFsAWxBasFsQWsBasFsQWyBawFsgWtBawFsgWzBa0FswWuBa0FswW0Ba4FtAWpBa4FtAWvBakFtQWwBa8FtQW2BbAFtgWxBbAFtgW3BbEFtwWyBbEFtwW4BbIFuAWzBbIFuAW5BbMFuQW0BbMFuQW6BbQFugWvBbQFugW1Ba8FuwW2BbUFuwW8BbYFvAW3BbYFvAW9BbcFvQW4BbcFvQW+BbgFvgW5BbgFvgW/BbkFvwW6BbkFvwXABboFwAW1BboFwAW7BbUFwQW8BbsFwQXCBbwFwgW9BbwFwgXDBb0FwwW+Bb0FwwXEBb4FxAW/Bb4FxAXFBb8FxQXABb8FxQXGBcAFxgW7BcAFxgXBBbsFxwWXBZgFxwWYBZkFxwWZBZoFxwWaBZsFxwWbBZwFxwWcBZcFyAXCBcEFyAXDBcIFyAXEBcMFyAXFBcQFyAXGBcUFyAXBBcYFzAXKBckFzAXNBcoFzQXLBcoFzQXOBcsFzgXJBcsFzgXMBckFzwXNBcwFzwXQBc0F0AXOBc0F0AXRBc4F0QXMBc4F0QXPBcwF0gXQBc8F0gXTBdAF0wXRBdAF0wXUBdEF1AXPBdEF1AXSBc8F1QXTBdIF1QXWBdMF1gXUBdMF1gXXBdQF1wXSBdQF1wXVBdIF2AXJBcoF2AXKBcsF2AXLBckF2QXWBdUF2QXXBdYF2QXVBdcF4AXbBdoF4AXhBdsF4QXcBdsF4QXiBdwF4gXdBdwF4gXjBd0F4wXeBd0F4wXkBd4F5AXfBd4F5AXlBd8F5QXaBd8F5QXgBdoF5gXhBeAF5gXnBeEF5wXiBeEF5wXoBeIF6AXjBeIF6AXpBeMF6QXkBeMF6QXqBeQF6gXlBeQF6gXrBeUF6wXgBeUF6wXmBeAF7AXnBeYF7AXtBecF7QXoBecF7QXuBegF7gXpBegF7gXvBekF7wXqBekF7wXwBeoF8AXrBeoF8AXxBesF8QXmBesF8QXsBeYF8gXtBewF8gXzBe0F8wXuBe0F8wX0Be4F9AXvBe4F9AX1Be8F9QXwBe8F9QX2BfAF9gXxBfAF9gX3BfEF9wXsBfEF9wXyBewF+AXzBfIF+AX5BfMF+QX0BfMF+QX6BfQF+gX1BfQF+gX7BfUF+wX2BfUF+wX8BfYF/AX3BfYF/AX9BfcF/QXyBfcF/QX4BfIF/gX5BfgF/gX/BfkF/wX6BfkF/wUABvoFAAb7BfoFAAYBBvsFAQb8BfsFAQYCBvwFAgb9BfwFAgYDBv0FAwb4Bf0FAwb+BfgFBAb/Bf4FBAYFBv8FBQYABv8FBQYGBgAGBgYBBgAGBgYHBgEGBwYCBgEGBwYIBgIGCAYDBgIGCAYJBgMGCQb+BQMGCQYEBv4FCgbaBdsFCgbbBdwFCgbcBd0FCgbdBd4FCgbeBd8FCgbfBdoFCwYFBgQGCwYGBgUGCwYHBgYGCwYIBgcGCwYJBggGCwYEBgkGDwYNBgwGDwYQBg0GEAYOBg0GEAYRBg4GEQYMBg4GEQYPBgwGEgYQBg8GEgYTBhAGEwYRBhAGEwYUBhEGFAYPBhEGFAYSBg8GFQYTBhIGFQYWBhMGFgYUBhMGFgYXBhQGFwYSBhQGFwYVBhIGGAYWBhUGGAYZBhYGGQYXBhYGGQYaBhcGGgYVBhcGGgYYBhUGGwYMBg0GGwYNBg4GGwYOBgwGHAYZBhgGHAYaBhkGHAYYBhoGIwYeBh0GIwYkBh4GJAYfBh4GJAYlBh8GJQYgBh8GJQYmBiAGJgYhBiAGJgYnBiEGJwYiBiEGJwYoBiIGKAYdBiIGKAYjBh0GKQYkBiMGKQYqBiQGKgYlBiQGKgYrBiUGKwYmBiUGKwYsBiYGLAYnBiYGLAYtBicGLQYoBicGLQYuBigGLgYjBigGLgYpBiMGLwYqBikGLwYwBioGMAYrBioGMAYxBisGMQYsBisGMQYyBiwGMgYtBiwGMgYzBi0GMwYuBi0GMwY0Bi4GNAYpBi4GNAYvBikGNQYwBi8GNQY2BjAGNgYxBjAGNgY3BjEGNwYyBjEGNwY4BjIGOAYzBjIGOAY5BjMGOQY0BjMGOQY6BjQGOgYvBjQGOgY1Bi8GOwY2BjUGOwY8BjYGPAY3BjYGPAY9BjcGPQY4BjcGPQY+BjgGPgY5BjgGPgY/BjkGPwY6BjkGPwZABjoGQAY1BjoGQAY7BjUGQQY8BjsGQQZCBjwGQgY9BjwGQgZDBj0GQwY+Bj0GQwZEBj4GRAY/Bj4GRAZFBj8GRQZABj8GRQZGBkAGRgY7BkAGRgZBBjsGRwZCBkEGRwZIBkIGSAZDBkIGSAZJBkMGSQZEBkMGSQZKBkQGSgZFBkQGSgZLBkUGSwZGBkUGSwZMBkYGTAZBBkYGTAZHBkEGTQYdBh4GTQYeBh8GTQYfBiAGTQYgBiEGTQYhBiIGTQYiBh0GTgZIBkcGTgZJBkgGTgZKBkkGTgZLBkoGTgZMBksGTgZHBkwGUgZQBk8GUgZTBlAGUwZRBlAGUwZUBlEGVAZPBlEGVAZSBk8GVQZTBlIGVQZWBlMGVgZUBlMGVgZXBlQGVwZSBlQGVwZVBlIGWAZWBlUGWAZZBlYGWQZXBlYGWQZaBlcGWgZVBlcGWgZYBlUGWwZZBlgGWwZcBlkGXAZaBlkGXAZdBloGXQZYBloGXQZbBlgGXgZPBlAGXgZQBlEGXgZRBk8GXwZcBlsGXwZdBlwGXwZbBl0GZgZhBmAGZgZnBmEGZwZiBmEGZwZoBmIGaAZjBmIGaAZpBmMGaQZkBmMGaQZqBmQGagZlBmQGagZrBmUGawZgBmUGawZmBmAGbAZnBmYGbAZtBmcGbQZoBmcGbQZuBmgGbgZpBmgGbgZvBmkGbwZqBmkGbwZwBmoGcAZrBmoGcAZxBmsGcQZmBmsGcQZsBmYGcgZtBmwGcgZzBm0GcwZuBm0GcwZ0Bm4GdAZvBm4GdAZ1Bm8GdQZwBm8GdQZ2BnAGdgZxBnAGdgZ3BnEGdwZsBnEGdwZyBmwGeAZzBnIGeAZ5BnMGeQZ0BnMGeQZ6BnQGegZ1BnQGegZ7BnUGewZ2BnUGewZ8BnYGfAZ3BnYGfAZ9BncGfQZyBncGfQZ4BnIGfgZ5BngGfgZ/BnkGfwZ6BnkGfwaABnoGgAZ7BnoGgAaBBnsGgQZ8BnsGgQaCBnwGggZ9BnwGggaDBn0GgwZ4Bn0GgwZ+BngGhAZ/Bn4GhAaFBn8GhQaABn8GhQaGBoAGhgaBBoAGhgaHBoEGhwaCBoEGhwaIBoIGiAaDBoIGiAaJBoMGiQZ+BoMGiQaEBn4GigaFBoQGigaLBoUGiwaGBoUGiwaMBoYGjAaHBoYGjAaNBocGjQaIBocGjQaOBogGjgaJBogGjgaPBokGjwaEBokGjwaKBoQGkAZgBmEGkAZhBmIGkAZiBmMGkAZjBmQGkAZkBmUGkAZlBmAGkQaLBooGkQaMBosGkQaNBowGkQaOBo0GkQaPBo4GkQaKBo8G", "15": "7QL5/z8Nv/9pAOz/Pw3D/24A4P8/Dcr/bQDW/z8N2P90AM3/Pw3o/28Ayf8/Dfv/bQDH/z8NDwBuAMj/Pw0kAHMAzv8/DTcAjADP/z8NPACJANH/Pw1AAIAA0/8/DUQAdgDW/z8NSAB6ANj/Pw1LAHkA2v8/DU4AfQDd/z8NUgB/AOD/Pw1UAH0A4/8/DVcAegDm/z8NWQB5AOn/Pw1bAHkA7P8/DVwAdQDv/z8NXQBvAPP/Pw1eAGUA9v8/DV8AcwD5/z8NXwB3AP3/Pw1fAHEAAAA/DV4AcQADAD8NXQBwAAYAPw1cAHQACgA/DVsAfwANAD8NWQB4ABAAPw1XAHcAEgA/DVQAaQAVAD8NUgCHABgAPw1OAIgAGwA/DUsAjQAdAD8NSACOAB8APw1EAIYAIQA/DUAAbAAjAD8NPACBACUAPw03AFUAKwA/DSQAdwArAD8NDwBzACsAPw37/3EAJQA/Dej/cwAdAD8N1/9rABIAPw3L/2kABgA/DcP/awD5/z8Nv/9uAP//NA2Z/28A7P80DaD/cwDa/zQNqv90AMz/NA2+/3MAvf80DdT/bwC5/zQN8f9tALT/NA0OAHQAtv80DSwAfgC+/zQNSAB3AMH/NA1OAHUAxP80DVQAcgDH/zQNWgBzAMr/NA1gAHMAzv80DWUAcwDS/zQNagB3ANb/NA1uAHEA2v80DXIAbQDe/zQNdgBpAOP/NA15AGoA5/80DXwAiQDs/zQNfgCFAPH/NA1/AI8A9v80DYAAngD6/zQNgQCNAP//NA2BAJUABAA0DYEArAAJADQNgAClAA4ANA1/AIgAEwA0DX0AlgAXADQNewCsABwANA15AGoAIAA0DXUAiAAlADQNcQCVACkANA1tAHEALQA0DWkAcgAwADQNZACcADQANA1gAIAAOAA0DVoAgAA6ADQNVAB9AD0ANA1OAHYAQAA0DUgAdgBIADQNLAB0AEkANA0OAHcASAA0DfD/dwBAADQN1P9zADMANA2+/3QAJQA0Daz/bwASADQNoP9tAP//NA2Z/3cA/v8kDXj/dQDl/yQNgP91AM7/JA2O/24Au/8kDaf/cwCp/yQNxP9vAKH/JA3o/3EAm/8kDQ8AbgCh/yQNNQB3AKr/JA1ZAHsArf8kDWEAcQCx/yQNaQB3ALX/JA1wAHMAuf8kDXgAcAC+/yQNfgBqAMP/JA2EAGsAyP8kDYoAgwDN/yQNjwCMANP/JA2SAK0A2f8kDZUAvgDf/yQNmgCvAOX/JA2eAJUA6/8kDaAAdQDx/yQNogBnAPj/JA2jAHUA/v8kDaMAiQAEACQNoQCsAAoAJA2iAF8AEQAkDaAAhAAXACQNngB0AB0AJA2bAHUAIwAkDZYAVQApACQNkQCDAC4AJA2NAHAANAAkDYoAeAA5ACQNhABtAD4AJA1+AFEAQgAkDXgAcwBHACQNcAB0AEsAJA1pAF8ATgAkDWEAbgBSACQNWQBzAFwAJA01AG8AYAAkDQ8AawBZACQN6f93AFQAJA3D/3MAQQAkDaf/bwAvACQNjv91ABYAJA2B/3MA/v8kDXj/cwD+/xENZP90AOD/EQ1s/3UAw/8RDX7/cwCq/xENmP9vAJb/EQ26/3MAjP8RDeT/cQCH/xENEABzAIz/EQ08AIQAl/8RDWUAbQCb/xENbgBsAKD/EQ14AHEApf8RDYAAbACq/xENiAB2ALD/EQ2QAGgAtv8RDZcAdgC8/xENnQCWAMP/EQ2jAJ4Ayv8RDakAdADR/xENrQBzANj/EQ2xAG8A3/8RDbQAcwDn/xENtwBwAO//EQ25AGgA9v8RDbkApAD+/xENugCFAAYAEQ26AGYADgARDbkAaAAWABENtwB7AB0AEQ2zAKAAJQARDa8AbAAsABENqgBwADMAEQ2oAF0AOgARDaMAlgBAABENnQB0AEcAEQ2XAJEATQARDZAAkQBTABENiACGAFgAEQ2AAHgAXQARDXgAbABhABENbgB1AGYAEQ1lAG8AcAARDTwAcwB2ABENEABxAHIAEQ3k/3MAZgARDbr/bQBSABENmP9zADoAEQ18/3UAHQARDW7/cwD+/xENZP90AP7/+gxT/3MA2//6DFz/ewC7//oMcP9zAJ7/+gyM/3EAif/6DLP/cwB8//oM4f91AHn/+gwSAHMAff/6DEMAdwCK//oMcQBwAI7/+gx7AHwAk//6DIUAcACZ//oMjgCwAJ//+gyVAMwApf/6DJ0AzQCs//oMpgC8ALP/+gytAK8Au//6DLYAiQDD//oMuQC5AMv/+gy9AMAA0//6DMUAUADb//oMyABaAOT/+gzLAGIA7f/6DM0AbQD2//oMzgBuAP7/+gzPAHEABwD6DM4AbQAQAPoMzQB4ABgA+gzLAGwAIQD6DMcAkwAqAPoMwQCpADIA+gzAAGwAOgD6DLsAagBCAPoMtgBnAEkA+gyvAGsAUAD6DKgAlQBXAPoMoABmAF4A+gyYAHgAZAD6DI4AkgBpAPoMhQBeAG4A+gx7AGwAcwD6DHEAZgB/APoMQwB6AIYA+gwSAHcAgQD6DOH/bwByAPoMtP93AFwA+gyO/3UAQgD6DG7/dwAhAPoMXv9sAP7/+gxT/3MA/v/hDEv/cwDY/+EMVP93ALX/4Qxo/3cAlP/hDIb/dwB//+EMsv9uAG7/4Qzh/3sAbf/hDBUAcwBw/+EMSQBwAH7/4Qx5AG4Ag//hDIQAbgCJ/+EMjwBvAI//4QyZAHQAlv/hDKMAiACd/+EMrACAAKT/4QyxAM0ArP/hDLgAzQC0/+EMwwC2AL3/4QzJAHQAxv/hDM4AXADP/+EM0wCXANj/4QzWAKQA6//hDNwAigA3AOEMzgCEAEAA4QzJAGcASADhDMMAeABQAOEMvABwAFgA4Qy0AJ4AYADhDKsAogBnAOEMogCIAG4A4QyZAKAAdADhDI8AaQB5AOEMhABaAH4A4Qx5AHoAjQDhDEkAeQCQAOEMFQBuAI8A4Qzh/20AfQDhDLL/dwBnAOEMh/93AEgA4Qxo/3MAJADhDFf/bgD+/+EMS/9zAPz/xAxG/28A0//EDE//cwCt/8QMZP93AIr/xAyD/3sAdP/EDLH/cwBh/8QM4f9zAF//xAwXAHEAYv/EDE0AcwBy/8QMfwBtAHj/xAyKAGoAfv/EDJUAbwCF/8QMoABxAIz/xAyqAGwAk//EDLMAdgCb/8QMvACAAKT/xAzEAFYAVQDEDMMAjwBdAMQMvABCAGUAxAyzAGAAbQDEDKkAtQB0AMQMoACJAHsAxAyVAHYAgQDEDIoAYgCGAMQMfwB/AJcAxAxNAIMAmQDEDBcAdQCYAMQM4f93AIUAxAyw/3MAbgDEDIT/dwBMAMQMZP9zACYAxAxS/3gA/P/EDEb/cQD+/6YMRv91ANP/pgxP/3MArP+mDGX/cwCI/6YMhP9zAHL/pgyx/28AXv+mDOL/cwBb/6YMGABxAF7/pgxOAHEAb/+mDIAASwB1/6YMiwB1AHz/pgyWAG4Agv+mDKEAbwCK/6YMqgCFAJL/pgy0AFoAmv+mDLwAqgBqAKYMsgCyAHIApgyrAHoAegCmDKEAYACAAKYMlgBsAIcApgyLAGoAjACmDIAAZQCeAKYMTgB4AKAApgwYAHMAnwCmDOL/cwCLAKYMsf91AHQApgyE/3MAUACmDGT/dQAoAKYMU/93AP7/pgxG/24A/v+GDEz/bwDT/4YMVv9uAKz/hgxs/3MAiP+GDIr/cQBy/4YMtv9vAF7/hgzm/24AWv+GDBsAcwBe/4YMUABrAHD/hgyAAFoAdf+GDIwAZwB8/4YMlwBnAIL/hgyiAHQAcgCGDKsAlAB5AIYMogCEAIAAhgyXAHoAhgCGDIwAVQCMAIYMgQByAJ0AhgxQAHwAoACGDBsAcwCeAIYM5v91AIoAhgy2/24AcwCGDIr/dQBQAIYMav9vACgAhgxa/24A/v+GDEz/bwD+/3UMU/9zANX/dQxc/24Ar/91DHH/dQCM/3UMj/9uAHb/dQy6/3EAZP91DOn/bgBg/3UMHgBuAGP/dQxSAFwAlwB1DFEAfACaAHUMHgB5AJkAdQzp/3cAhQB1DLr/bgBuAHUMj/95AE0AdQxw/24AJgB1DGD/aQD+/3UMU/9vAP3/ZQxZ/3MA1/9lDGP/bQC0/2UMeP9zAJT/ZQyU/3MAf/9lDL//bwBt/2UM7f9uAGr/ZQwgAHUAbf9lDFIAvACNAGUMUgB+AJAAZQwgAG0AjwBlDOz/bgB8AGUMv/91AGYAZQyV/3cASABlDHb/cwAkAGUMZv9tAP3/ZQxZ/3MA/v9UDGH/bgDa/1QMav9rALn/VAx+/3EAmv9UDJr/cwCH/1QMxP9vAHb/VAzw/24Acv9UDCIAbgCFAFQMUQDNAIgAVAwiAGYAhgBUDPD/cwB1AFQMxP9vAGAAVAyc/20ARABUDH3/dwAhAFQMbf9zAP7/VAxh/3cA/v9DDGn/awDb/0MMcv9pALv/QwyG/3EAnf9DDKH/bgCK/0MMyv9vAHr/Qwz0/24Ad/9DDCUAcwCFAEMMJQB5AIIAQwz0/28AcgBDDMn/dABcAEMMo/93AEIAQwyE/24AIABDDHX/bQD+/0MMaf9zAP7/Owxt/2kA2/87DHb/aQC7/zsMiv9uAJ7/Owyk/24Ai/87DMz/bwB7/zsM9/99AIAAOwz3/28AcQA7DMz/bgBcADsMpv9vAEEAOwyI/28AIAA7DHn/aQD+/zsMbf9zAP7/Mwxx/3MA2/8zDHr/awC8/zMMjf9zAJ7/Mwyn/28AjP8zDM//cwB/ADMM+v+2AHEAMwzO/2sAWwAzDKn/ZgBBADMMi/91ACAAMwx8/2sA/v8zDHH/bgD+/yIMeP90ANv/IgyA/2sAvP8iDJT/bwCe/yIMrf9vAI3/IgzU/3MAcQAiDNP/bwBbACIMr/9xAEEAIgyQ/2kAHwAiDIP/dAD+/yIMeP9uAP3/EgyA/3UA3P8SDIj/bQC9/xIMmv9zAJ//Egyz/24Ajf8SDNv/oABwABIM2v+pAFkAEgy2/3cAQAASDJf/bgAfABIMiv9uAP3/EgyA/3QA/v8KDIT/dADc/woMjP9zAL3/Cgye/3MAoP8KDLb/bwBZAAoMuf93AEAACgyb/3EAHwAKDI3/awD+/woMhP91AP//AgyI/28A3f8CDJD/cwC//wIMov9zAKH/Agy6/28AWgACDL3/bQBBAAIMn/9zACEAAgyS/3UA//8CDIj/cwD///MLkv9tAN7/8wuZ/3QAwP/zC6v/dQCk//MLxP++AD8A8wup/3QAIADzC5r/bwD///MLkv9zAP3/6wuY/20A3f/rC57/dwDA/+sLr/91ADsA6wuv/20AHQDrC57/awD9/+sLmP9zAP3/5Aud/20A3v/kC6P/dwDB/+QLtP93ADkA5Au0/3QAHQDkC6P/bgD9/+QLnf9zAAAASA0QAHMADAAjDMT/gQAMACMMxP9rAAwAIwzE/4EADAAjDMT/ewAMACMMxP91AAwAIwzE/3sAGgD0C53/hABAAPQLiP9pADEA9Atk/4QADgD0C2D/dwDz//QLfv91AA4A9Auc/38ALgDEC5L/iABgAMQLdP9rAE0AxAtG/4gAHgDEC0D/fAD5/8QLaP94AB4AxAuQ/4QATQCUC4f/jwCCAJQLZ/93AG4AlAs1/44AOwCUCy7/gwAUAJQLWf+AADsAlAuE/44AZAB1C33/iwCVAHULYf9vAIIAdQsz/4gAVAB1Cy3/fAAwAHULVP93AFQAdQt7/4wAdAA+C3X/gQCaAD4LXv9rAIsAPgs6/38AZwA+CzX/dQBLAD4LVP9uAGcAPgtz/4QAcwAmC3T/eACPACYLZP9rAIQAJgtK/3gAagAmC0b/cwBVACYLXP9rAGoAJgtz/4EAXAAOC2z/bgBdAA4LbP9rAFwADgts/3MAXAAOC2z/bQBbAA4LbP9pAFwADgts/3sADAAjDMT/eABcAA4LbP9uAIr/xQx1AH0Aiv/FDHMAfQCJ/8UMdQBuAHb/cQxgAIQAdv9xDFAAfABx/3EMXgB1AIH/FgxVAIkAgf8WDEsAgQB+/xYMVAB/AHv/0wtWAHwAe//TC1EAbgB6/9MLVQB3AFX/sAtaAHMAVf+wC1oAZQBV/7ALWgB0AIr/xQx0AHgAVf+wC1oAbgCM/7gMgQB4AI3/uAx/AHgAi/+4DIAAbgB4/5IMagB8AHn/kgxmAHwAdv+SDGgAbQBh/3gMRQCFAGL/eAxDAIQAX/94DEQAdQBc/2gMIQB1AFz/aAwgAHQAXP9oDCEAawBk/1IMCgBpAGT/UgwKAGsAZP9SDAoAaQCM/7gMgAB1AGT/UgwKAGkAdgDFDHUAfQB2AMUMcwB9AHUAxQx1AG4AigBxDGAAhACKAHEMUAB8AIYAcQxeAHUAfwAWDFUAiQB/ABYMSwCBAHwAFgxUAH8AhQDTC1YAfACFANMLUQBuAIMA0wtVAHcAqwCwC1oAcwCrALALWgBlAKoAsAtaAHQAdgDFDHQAeACrALALWgBuAHQAuAyBAHgAdQC4DH8AeABzALgMgABuAIgAkgxqAHwAiQCSDGYAfACGAJIMaABtAJ8AeAxFAIUAoAB4DEMAhACeAHgMRAB1AKQAaAwhAHUApABoDCAAdACjAGgMIQBrAJwAUgwKAGkAnABSDAoAawCcAFIMCgBpAHQAuAyAAHUAnABSDAoAaQAMACMMxP+EAAwAIwzE/4cADAAjDMT/dQA+ANILhf+IAEgA0gtm/4gALgDSC3//dwB6AHkLaP+SAIQAeQtE/40AZwB5C2H/hACbACMLYP+AAKIAIwtI/3wAjwAjC1v/fQB/AAQLcP9zAH8ABAtw/3MAfwAEC3D/fAAMACMMxP+BAH8ABAtw/3UADAAjDMT/fAAMACMMxP9/AAwAIwzE/24AFwDUC4j/gQAgANQLaf+AAAcA1AuC/28ANgB8C3r/iABAAHwLVv+EACMAfAtz/30AXgAmC33/dwBkACYLZf90AFIAJgt4/3gASgAGC3j/ZgBKAAYLeP9tAEkABgt4/3gADAAjDMT/eABKAAYLeP9uAAwAIwzE/3sADAAjDMT/fAAMACMMxP9tACQA2At0/4AALQDYC1X/fAAUANgLbv9uAFsAhAtX/4UAZQCECzP/gABIAIQLUP98AIAALwtF/3MAhgAvCy3/cwB0AC8LQP94AFsADAtW/2QAWwAMC1b/bgBbAAwLVv93AAwAIwzE/3cAWwAMC1b/bgAMACMMxP+EAAwAIwzE/4cADAAjDMT/dQAtAN0Ljv+MADYA3Qtv/4cAHQDdC4j/dwB3AI4Lef+OAIEAjgtV/4gAZACOC3L/iACOADgLe/93AJUAOAtj/3wAggA4C3b/hQBnABMLgP9pAGcAEwuA/3sAZwATC4D/gQAMACMMxP+BAGcAEwuA/3cADAAjDMT/fwAMACMMxP+BAAwAIwzE/28ADwDgC3z/hAAYAOALXP+AAP//4At2/3MAPQCTC2r/iABHAJMLRv+EACoAkwtj/4QARwA+C2P/bgBOAD4LTP94ADsAPgte/4EAPAAYC2T/ZQA8ABgLZP94ADwAGAtk/3gADAAjDMT/ewA8ABgLZP9zAAwAIwzE/3cADAAjDMT/ewAMACMMxP9rADkA4At9/38AQgDgC17/eAApAOALd/9tAH4Akgte/38AiACSCzr/fABrAJILV/9/AI0APQtQ/2kAlAA9Czj/dwCBAD0LS/94AHcAFwtk/2UAdwAXC2P/dQB3ABcLZP9uAAwAIwzE/3UAdwAXC2T/bgAMACMMxP+EAAwAIwzE/4UADAAjDMT/dQAkANwLjv+MAC4A3Atu/4QAFADcC4j/dwBMAIwLf/+JAFYAjAta/4gAOQCMC3f/jQBnADYLhP91AG0ANgts/4QAWgA2C3//hABbABILgP9zAFsAEguA/30AWwASC4D/dQAMACMMxP+AAFsAEguA/3cAMQABAAAAMQAyAAEAMgACAAEAMgAzAAIAMwADAAIAMwA0AAMANAAEAAMANAA1AAQANQAFAAQANQA2AAUANgAGAAUANgA3AAYANwAHAAYANwA4AAcAOAAIAAcAOAA5AAgAOQAJAAgAOQA6AAkAOgAKAAkAOgA7AAoAOwALAAoAOwA8AAsAPAAMAAsAPAA9AAwAPQANAAwAPQA+AA0APgAOAA0APgA/AA4APwAPAA4APwBAAA8AQAAQAA8AQABBABAAQQARABAAQQBCABEAQgASABEAQgBDABIAQwATABIAQwBEABMARAAUABMARABFABQARQAVABQARQBGABUARgAWABUARgBHABYARwAXABYARwBIABcASAAYABcASABJABgASQAZABgASQBKABkASgAaABkASgBLABoASwAbABoASwBMABsATAAcABsATABNABwATQAdABwATQBOAB0ATgAeAB0ATgBPAB4ATwAfAB4ATwBQAB8AUAAgAB8AUABRACAAUQAhACAAUQBSACEAUgAiACEAUgBTACIAUwAjACIAUwBUACMAVAAkACMAVABVACQAVQAlACQAVQBWACUAVgAmACUAVgBXACYAVwAnACYAVwBYACcAWAAoACcAWABZACgAWQApACgAWQBaACkAWgAqACkAWgBbACoAWwArACoAWwBcACsAXAAsACsAXABdACwAXQAtACwAXQBeAC0AXgAuAC0AXgBfAC4AXwAvAC4AXwBgAC8AYAAwAC8AYABhADAAYgAyADEAYgBjADIAYwAzADIAYwBkADMAZAA0ADMAZABlADQAZQA1ADQAZQBmADUAZgA2ADUAZgBnADYAZwA3ADYAZwBoADcAaAA4ADcAaABpADgAaQA5ADgAaQBqADkAagA6ADkAagBrADoAawA7ADoAawBsADsAbAA8ADsAbABtADwAbQA9ADwAbQBuAD0AbgA+AD0AbgBvAD4AbwA/AD4AbwBwAD8AcABAAD8AcABxAEAAcQBBAEAAcQByAEEAcgBCAEEAcgBzAEIAcwBDAEIAcwB0AEMAdABEAEMAdAB1AEQAdQBFAEQAdQB2AEUAdgBGAEUAdgB3AEYAdwBHAEYAdwB4AEcAeABIAEcAeAB5AEgAeQBJAEgAeQB6AEkAegBKAEkAegB7AEoAewBLAEoAewB8AEsAfABMAEsAfAB9AEwAfQBNAEwAfQB+AE0AfgBOAE0AfgB/AE4AfwBPAE4AfwCAAE8AgABQAE8AgACBAFAAgQBRAFAAgQCCAFEAggBSAFEAggCDAFIAgwBTAFIAgwCEAFMAhABUAFMAhACFAFQAhQBVAFQAhQCGAFUAhgBWAFUAhgCHAFYAhwBXAFYAhwCIAFcAiABYAFcAiACJAFgAiQBZAFgAiQCKAFkAigBaAFkAigCLAFoAiwBbAFoAiwCMAFsAjABcAFsAjACNAFwAjQBdAFwAjQCOAF0AjgBeAF0AjgCPAF4AjwBfAF4AjwCQAF8AkABgAF8AkACRAGAAkQBhAGAAkQCSAGEAkwBjAGIAkwCUAGMAlABkAGMAlACVAGQAlQBlAGQAlQCWAGUAlgBmAGUAlgCXAGYAlwBnAGYAlwCYAGcAmABoAGcAmACZAGgAmQBpAGgAmQCaAGkAmgBqAGkAmgCbAGoAmwBrAGoAmwCcAGsAnABsAGsAnACdAGwAnQBtAGwAnQCeAG0AngBuAG0AngCfAG4AnwBvAG4AnwCgAG8AoABwAG8AoAChAHAAoQBxAHAAoQCiAHEAogByAHEAogCjAHIAowBzAHIAowCkAHMApAB0AHMApAClAHQApQB1AHQApQCmAHUApgB2AHUApgCnAHYApwB3AHYApwCoAHcAqAB4AHcAqACpAHgAqQB5AHgAqQCqAHkAqgB6AHkAqgCrAHoAqwB7AHoAqwCsAHsArAB8AHsArACtAHwArQB9AHwArQCuAH0ArgB+AH0ArgCvAH4ArwB/AH4ArwCwAH8AsACAAH8AsACxAIAAsQCBAIAAsQCyAIEAsgCCAIEAsgCzAIIAswCDAIIAswC0AIMAtACEAIMAtAC1AIQAtQCFAIQAtQC2AIUAtgCGAIUAtgC3AIYAtwCHAIYAtwC4AIcAuACIAIcAuAC5AIgAuQCJAIgAuQC6AIkAugCKAIkAugC7AIoAuwCLAIoAuwC8AIsAvACMAIsAvAC9AIwAvQCNAIwAvQC+AI0AvgCOAI0AvgC/AI4AvwCPAI4AvwDAAI8AwACQAI8AwADBAJAAwQCRAJAAwQDCAJEAwgCSAJEAwgDDAJIAxACUAJMAxADFAJQAxQCVAJQAxQDGAJUAxgCWAJUAxgDHAJYAxwCXAJYAxwDIAJcAyACYAJcAyADJAJgAyQCZAJgAyQDKAJkAygCaAJkAygDLAJoAywCbAJoAywDMAJsAzACcAJsAzADNAJwAzQCdAJwAzQDOAJ0AzgCeAJ0AzgDPAJ4AzwCfAJ4AzwDQAJ8A0ACgAJ8A0ADRAKAA0QChAKAA0QDSAKEA0gCiAKEA0gDTAKIA0wCjAKIA0wDUAKMA1ACkAKMA1ADVAKQA1QClAKQA1QDWAKUA1gCmAKUA1gDXAKYA1wCnAKYA1wDYAKcA2ACoAKcA2ADZAKgA2QCpAKgA2QDaAKkA2gCqAKkA2gDbAKoA2wCrAKoA2wDcAKsA3ACsAKsA3ADdAKwA3QCtAKwA3QDeAK0A3gCuAK0A3gDfAK4A3wCvAK4A3wDgAK8A4ACwAK8A4ADhALAA4QCxALAA4QDiALEA4gCyALEA4gDjALIA4wCzALIA4wDkALMA5AC0ALMA5ADlALQA5QC1ALQA5QDmALUA5gC2ALUA5gDnALYA5wC3ALYA5wDoALcA6AC4ALcA6ADpALgA6QC5ALgA6QDqALkA6gC6ALkA6gDrALoA6wC7ALoA6wDsALsA7AC8ALsA7ADtALwA7QC9ALwA7QDuAL0A7gC+AL0A7gDvAL4A7wC/AL4A7wDwAL8A8ADAAL8A8ADxAMAA8QDBAMAA8QDyAMEA8gDCAMEA8gDzAMIA8wDDAMIA8wD0AMMA9QDFAMQA9QD2AMUA9gDGAMUA9gD3AMYA9wDHAMYA9wD4AMcA+ADIAMcA+AD5AMgA+QDJAMgA+QD6AMkA+gDKAMkA+gD7AMoA+wDLAMoA+wD8AMsA/ADMAMsA/AD9AMwA/QDNAMwA/QD+AM0A/gDOAM0A/gD/AM4A/wDPAM4A/wAAAc8AAAHQAM8AAAEBAdAAAQHRANAAAQECAdEAAgEDAdIABAHUANMABQHVANQABQEGAdUABgHWANUABgEHAdYABwHXANYABwEIAdcACAHYANcACAEJAdgACQHZANgACgHbANoACwHjAOIACwEMAeMADAHkAOMADAENAeQADQHlAOQADQEOAeUADgHmAOUADgEPAeYADwHnAOYADwEQAecAEAHoAOcAEAERAegAEQHpAOgAEQESAekAEgHqAOkAEgETAeoAEwHrAOoAEwEUAesAFAHsAOsAFAEVAewAFQHtAOwAFQEWAe0AFgHuAO0AFgEXAe4AFwHvAO4AFwEYAe8AGAHwAO8AGAEZAfAAGQHxAPAAGQEaAfEAGgHyAPEAGgEbAfIAGwHzAPIAGwEcAfMAHAH0APMAHAEdAfQAHgH2APUAHgEfAfYAHwH3APYAHwEgAfcAIAH4APcAIAEhAfgAIQH5APgAIQEiAfkAIgH6APkAIgEjAfoAIwH7APoAIwEkAfsAJAH8APsAJAElAfwAJQH9APwAJQEmAf0AJgH+AP0AJgEnAf4AJwH/AP4AJwEoAf8AKAEAAf8AKAEpAQABKQEBAQABKQEqAQEBKgECAQEBKgErAQIBKwEDAQIBKwEsAQMBLAEEAQMBLAEtAQQBLQEFAQQBLgEPAQ4BLgEvAQ8BLwEQAQ8BLwEwARABMAERARABMAExAREBMQESAREBMQEyARIBMgETARIBMgEzARMBMwEUARMBMwE0ARQBNAEVARQBNAE1ARUBNQEWARUBNQE2ARYBNgEXARYBNgE3ARcBNwEYARcBNwE4ARgBOAEZARgBOAE5ARkBOQEaARkBOQE6ARoBOgEbARoBOgE7ARsBOwEcARsBOwE8ARwBPAEdARwBPAE9AR0BPgEfAR4BPgE/AR8BPwEgAR8BPwFAASABQAEhASABQAFBASEBQQEiASEBQQFCASIBQgEjASIBQgFDASMBQwEkASMBQwFEASQBRAElASQBRAFFASUBRQEmASUBRQFGASYBRgEnASYBRgFHAScBRwEoAScBRwFIASgBSAEpASgBSAFJASkBSQEqASkBSQFKASoBSgErASoBSgFLASsBSwEsASsBSwFMASwBTAEtASwBTQExATABTQFOATEBTgEyATEBTgFPATIBTwEzATIBTwFQATMBUAE0ATMBUAFRATQBUQE1ATQBUQFSATUBUgE2ATUBUgFTATYBUwE3ATYBUwFUATcBVAE4ATcBVAFVATgBVQE5ATgBVQFWATkBVgE6ATkBVgFXAToBVwE7AToBVwFYATsBWAE8ATsBWAFZATwBWQE9ATwBWQFaAT0BWwE/AT4BWwFcAT8BXAFAAT8BXAFdAUABXQFBAUABXQFeAUEBXgFCAUEBXgFfAUIBXwFDAUIBXwFgAUMBYAFEAUMBYAFhAUQBYQFFAUQBYQFiAUUBYgFGAUUBYgFjAUYBYwFHAUYBYwFkAUcBZAFIAUcBZAFlAUgBZQFJAUgBZQFmAUkBZgFKAUkBZwFPAU4BZwFoAU8BaAFQAU8BaAFpAVABaQFRAVABaQFqAVEBagFSAVEBagFrAVIBawFTAVIBawFsAVMBbAFUAVMBbAFtAVQBbQFVAVQBbQFuAVUBbgFWAVUBbgFvAVYBbwFXAVYBbwFwAVcBcAFYAVcBcAFxAVgBcQFZAVgBcQFyAVkBcgFaAVkBcgFzAVoBdAFcAVsBdAF1AVwBdQFdAVwBdQF2AV0BdgFeAV0BdgF3AV4BdwFfAV4BdwF4AV8BeAFgAV8BeAF5AWABeQFhAWABeQF6AWEBegFiAWEBegF7AWIBewFjAWIBfAFtAWwBfAF9AW0BfQFuAW0BfQF+AW4BfgFvAW4BfgF/AW8BfwFwAW8BfwGAAXABgAFxAXABgAGBAXEBgQFyAXEBgQGCAXIBggFzAXIBggGDAXMBhAF1AXQBhAGFAXUBhQF2AXUBhQGGAXYBhgF3AXYBhgGHAXcBhwF4AXcBhwGIAXgBiAF5AXgBiAGJAXkBiQF6AXkBiQGKAXoBigF7AXoBigGLAXsBjAF9AXwBjAGNAX0BjQF+AX0BjQGOAX4BjgF/AX4BjgGPAX8BjwGAAX8BjwGQAYABkAGBAYABkAGRAYEBkQGCAYEBkQGSAYIBkgGDAYIBkgGTAYMBlAGFAYQBlAGVAYUBlQGGAYUBlQGWAYYBlgGHAYYBlgGXAYcBlwGIAYcBlwGYAYgBmAGJAYgBmAGZAYkBmQGKAYkBmQGaAYoBmgGLAYoBmwGNAYwBmwGcAY0BnAGOAY0BnAGdAY4BnQGPAY4BnQGeAY8BngGQAY8BngGfAZABnwGRAZABnwGgAZEBoAGSAZEBoAGhAZIBoQGTAZIBoQGiAZMBowGVAZQBowGkAZUBpAGWAZUBpAGlAZYBpQGXAZYBpQGmAZcBpgGYAZcBpgGnAZgBpwGZAZgBpwGoAZkBqAGaAZkBqAGpAZoBqgGdAZwBqgGrAZ0BqwGeAZ0BqwGsAZ4BrAGfAZ4BrAGtAZ8BrQGgAZ8BrQGuAaABrgGhAaABrgGvAaEBrwGiAaEBrwGwAaIBsQGkAaMBsQGyAaQBsgGlAaQBsgGzAaUBswGmAaUBswG0AaYBtAGnAaYBtAG1AacBtQGoAacBtQG2AagBtgGpAagBtwGsAasBtwG4AawBuAGtAawBuAG5Aa0BuQGuAa0BuQG6Aa4BugGvAa4BugG7Aa8BuwGwAa8BuwG8AbABvQGyAbEBvQG+AbIBvgGzAbIBvgG/AbMBvwG0AbMBvwHAAbQBwAG1AbQBwAHBAbUBwQG2AbUBwgG4AbcBwgHDAbgBwwG5AbgBwwHEAbkBxAG6AbkBxAHFAboBxQG7AboBxQHGAbsBxgG8AbsBxgHHAbwByAG+Ab0ByAHJAb4ByQG/Ab4ByQHKAb8BygHAAb8BygHLAcABywHBAcABywHMAcEBzQHEAcMBzQHOAcQBzgHFAcQBzgHPAcUBzwHGAcUBzwHQAcYB0AHHAcYB0AHRAccB0gHJAcgB0gHTAckB0wHKAckB0wHUAcoB1AHLAcoB1AHVAcsB1QHMAcsB1QHWAcwB1wHOAc0B1wHYAc4B2AHPAc4B2AHZAc8B2QHQAc8B2QHaAdAB2gHRAdAB2gHbAdEB3AHTAdIB3AHdAdMB3QHUAdMB3QHeAdQB3gHVAdQB3gHfAdUB3wHWAdUB4AHZAdgB4AHhAdkB4QHaAdkB4QHiAdoB4gHbAdoB4gHjAdsB5AHdAdwB5AHlAd0B5QHeAd0B5QHmAd4B5gHfAd4B5gHnAd8B6AHhAeAB6AHpAeEB6QHiAeEB6QHqAeIB6gHjAeIB6gHrAeMB7AHlAeQB7AHtAeUB7QHmAeUB7QHuAeYB7gHnAeYB7gHvAecB8AHqAekB8AHxAeoB8QHrAeoB8QHyAesB8wHtAewB8wH0Ae0B9AHuAe0B9AH1Ae4B9QHvAe4B9gHxAfAB9gH3AfEB9wHyAfEB9wH4AfIB+QH0AfMB+QH6AfQB+gH1AfQB+gH7AfUB/AH3AfYB/AH9AfcB/QH4AfcB/QH+AfgB/wEAAAEA/wEBAAIA/wECAAMA/wEDAAQA/wEEAAUA/wEFAAYA/wEGAAcA/wEHAAgA/wEIAAkA/wEJAAoA/wEKAAsA/wELAAwA/wEMAA0A/wENAA4A/wEOAA8A/wEPABAA/wEQABEA/wERABIA/wESABMA/wETABQA/wEUABUA/wEVABYA/wEWABcA/wEXABgA/wEYABkA/wEZABoA/wEaABsA/wEbABwA/wEcAB0A/wEdAB4A/wEeAB8A/wEfACAA/wEgACEA/wEhACIA/wEiACMA/wEjACQA/wEkACUA/wElACYA/wEmACcA/wEnACgA/wEoACkA/wEpACoA/wEqACsA/wErACwA/wEsAC0A/wEtAC4A/wEuAC8A/wEvADAABgIBAgACBgIHAgECBwICAgECBwIIAgICCAIDAgICCAIJAgMCCQIEAgMCCQIKAgQCCgIFAgQCCgILAgUCCwIAAgUCCwIGAgACDAIHAgYCDAINAgcCDQIIAgcCDQIOAggCDgIJAggCDgIPAgkCDwIKAgkCDwIQAgoCEAILAgoCEAIRAgsCEQIGAgsCEQIMAgYCEgINAgwCEgITAg0CEwIOAg0CEwIUAg4CFAIPAg4CFAIVAg8CFQIQAg8CFQIWAhACFgIRAhACFgIXAhECFwIMAhECFwISAgwCGAITAhICGAIZAhMCGQIUAhMCGQIaAhQCGgIVAhQCGgIbAhUCGwIWAhUCGwIcAhYCHAIXAhYCHAIdAhcCHQISAhcCHQIYAhICHgIZAhgCHgIfAhkCHwIaAhkCHwIgAhoCIAIbAhoCIAIhAhsCIQIcAhsCIQIiAhwCIgIdAhwCIgIjAh0CIwIYAh0CIwIeAhgCJAIfAh4CJAIlAh8CJQIgAh8CJQImAiACJgIhAiACJgInAiECJwIiAiECJwIoAiICKAIjAiICKAIpAiMCKQIeAiMCKQIkAh4CKgIlAiQCKgIrAiUCKwImAiUCKwIsAiYCLAInAiYCLAItAicCLQIoAicCLQIuAigCLgIpAigCLgIvAikCLwIkAikCLwIqAiQCMAIAAgECMAIBAgICMAICAgMCMAIDAgQCMAIEAgUCMAIFAgACMQIrAioCMQIsAisCMQItAiwCMQIuAi0CMQIvAi4CMQIqAi8CNQIzAjICNQI2AjMCNgI0AjMCNgI3AjQCNwIyAjQCNwI1AjICOAI2AjUCOAI5AjYCOQI3AjYCOQI6AjcCOgI1AjcCOgI4AjUCOwI5AjgCOwI8AjkCPAI6AjkCPAI9AjoCPQI4AjoCPQI7AjgCPgI8AjsCPgI/AjwCPwI9AjwCPwJAAj0CQAI7Aj0CQAI+AjsCQQIyAjMCQQIzAjQCQQI0AjICQgI/Aj4CQgJAAj8CQgI+AkACRgJEAkMCRgJHAkQCRwJFAkQCRwJIAkUCSAJDAkUCSAJGAkMCSQJHAkYCSQJKAkcCSgJIAkcCSgJLAkgCSwJGAkgCSwJJAkYCTAJKAkkCTAJNAkoCTQJLAkoCTQJOAksCTgJJAksCTgJMAkkCTwJNAkwCTwJQAk0CUAJOAk0CUAJRAk4CUQJMAk4CUQJPAkwCUgJDAkQCUgJEAkUCUgJFAkMCUwJQAk8CUwJRAlACUwJPAlECVwJVAlQCVwJYAlUCWAJWAlUCWAJZAlYCWQJUAlYCWQJXAlQCWgJYAlcCWgJbAlgCWwJZAlgCWwJcAlkCXAJXAlkCXAJaAlcCXQJbAloCXQJeAlsCXgJcAlsCXgJfAlwCXwJaAlwCXwJdAloCYAJeAl0CYAJhAl4CYQJfAl4CYQJiAl8CYgJdAl8CYgJgAl0CYwJUAlUCYwJVAlYCYwJWAlQCZAJhAmACZAJiAmECZAJgAmICaAJmAmUCaAJpAmYCaQJnAmYCaQJqAmcCagJlAmcCagJoAmUCawJpAmgCawJsAmkCbAJqAmkCbAJtAmoCbQJoAmoCbQJrAmgCbgJsAmsCbgJvAmwCbwJtAmwCbwJwAm0CcAJrAm0CcAJuAmsCcQJvAm4CcQJyAm8CcgJwAm8CcgJzAnACcwJuAnACcwJxAm4CdAJlAmYCdAJmAmcCdAJnAmUCdQJyAnECdQJzAnICdQJxAnMCeQJ3AnYCeQJ6AncCegJ4AncCegJ7AngCewJ2AngCewJ5AnYCfAJ6AnkCfAJ9AnoCfQJ7AnoCfQJ+AnsCfgJ5AnsCfgJ8AnkCfwJ9AnwCfwKAAn0CgAJ+An0CgAKBAn4CgQJ8An4CgQJ/AnwCggKAAn8CggKDAoACgwKBAoACgwKEAoEChAJ/AoEChAKCAn8ChQJ2AncChQJ3AngChQJ4AnYChgKDAoIChgKEAoMChgKCAoQCigKIAocCigKLAogCiwKJAogCiwKMAokCjAKHAokCjAKKAocCjQKLAooCjQKOAosCjgKMAosCjgKPAowCjwKKAowCjwKNAooCkAKOAo0CkAKRAo4CkQKPAo4CkQKSAo8CkgKNAo8CkgKQAo0CkwKRApACkwKUApEClAKSApEClAKVApIClQKQApIClQKTApAClgKHAogClgKIAokClgKJAocClwKUApMClwKVApQClwKTApUCmwKZApgCmwKcApkCnAKaApkCnAKdApoCnQKYApoCnQKbApgCngKcApsCngKfApwCnwKdApwCnwKgAp0CoAKbAp0CoAKeApsCoQKfAp4CoQKiAp8CogKgAp8CogKjAqACowKeAqACowKhAp4CpAKiAqECpAKlAqICpQKjAqICpQKmAqMCpgKhAqMCpgKkAqECpwKYApkCpwKZApoCpwKaApgCqAKlAqQCqAKmAqUCqAKkAqYCrAKqAqkCrAKtAqoCrQKrAqoCrQKuAqsCrgKpAqsCrgKsAqkCrwKtAqwCrwKwAq0CsAKuAq0CsAKxAq4CsQKsAq4CsQKvAqwCsgKwAq8CsgKzArACswKxArACswK0ArECtAKvArECtAKyAq8CtQKzArICtQK2ArMCtgK0ArMCtgK3ArQCtwKyArQCtwK1ArICuAKpAqoCuAKqAqsCuAKrAqkCuQK2ArUCuQK3ArYCuQK1ArcCvQK7AroCvQK+ArsCvgK8ArsCvgK/ArwCvwK6ArwCvwK9AroCwAK+Ar0CwALBAr4CwQK/Ar4CwQLCAr8CwgK9Ar8CwgLAAr0CwwLBAsACwwLEAsECxALCAsECxALFAsICxQLAAsICxQLDAsACxgLEAsMCxgLHAsQCxwLFAsQCxwLIAsUCyALDAsUCyALGAsMCyQK6ArsCyQK7ArwCyQK8AroCygLHAsYCygLIAscCygLGAsgCzgLMAssCzgLPAswCzwLNAswCzwLQAs0C0ALLAs0C0ALOAssC0QLPAs4C0QLSAs8C0gLQAs8C0gLTAtAC0wLOAtAC0wLRAs4C1ALSAtEC1ALVAtIC1QLTAtIC1QLWAtMC1gLRAtMC1gLUAtEC1wLVAtQC1wLYAtUC2ALWAtUC2ALZAtYC2QLUAtYC2QLXAtQC2gLLAswC2gLMAs0C2gLNAssC2wLYAtcC2wLZAtgC2wLXAtkC3wLdAtwC3wLgAt0C4ALeAt0C4ALhAt4C4QLcAt4C4QLfAtwC4gLgAt8C4gLjAuAC4wLhAuAC4wLkAuEC5ALfAuEC5ALiAt8C5QLjAuIC5QLmAuMC5gLkAuMC5gLnAuQC5wLiAuQC5wLlAuIC6ALmAuUC6ALpAuYC6QLnAuYC6QLqAucC6gLlAucC6gLoAuUC6wLcAt0C6wLdAt4C6wLeAtwC7ALpAugC7ALqAukC7ALoAuoC", "17": "iwj3/z8Nwf93AOj/Pw3E/3gA2/8/Dcz/eADQ/z8N2P9yAMb/Pw3o/34Awf8/Dfv/dwC+/z8NDwB3AMH/Pw0kAIIAxv8/DTYAzQDI/z8NOwDNAMr/Pw0/AM0Azf8/DUMAzQDP/z8NRwC8ANL/Pw1KAJUA1f8/DU4AjQDY/z8NUQCBANv/Pw1UAIYA3v8/DVYAhgDi/z8NWACCAOX/Pw1aAIMA6P8/DVwAgwDs/z8NXQB/APD/Pw1eAH0A8/8/DV4AfwD3/z8NXgB4APr/Pw1eAHYA/v8/DV4AdwACAD8NXQB3AAUAPw1cAHwACQA/DVoAmAAMAD8NWACpABAAPw1WAKYAEwA/DVQArAAWAD8NUQBwABkAPw1OAEUAHAA/DUsAkQAeAD8NRgB1ACEAPw1DAFkAIwA/DT8AugAlAD8NOwCPACcAPw03AL0ALQA/DSQAmwAvAD8NDwB8AC0APw37/4IAJwA/Dej/cgAfAD8N1/9zABIAPw3M/3MABgA/DcP/agD3/z8Nwf9vAPb/NA2d/30A4/80DZ//eADS/zQNrv94AMH/NA28/3gAtv80DdX/eACw/zQN8f94AK3/NA0OAHcAsP80DSwArgC3/zQNRgDNALn/NA1NAMsAvP80DVQAkwC//zQNWgCFAML/NA1fAIQAxv80DWQAiADJ/zQNaQB7AM3/NA1sAHMA0f80DXAAdQDV/zQNdAB2ANr/NA14AHYA3v80DXsAegDj/zQNfQB+AOf/NA1/AH0A7P80DYAAfQDx/zQNgQB6APb/NA2BAHYA+v80DYEAdwD//zQNgAB3AAQANA1/AHgACAA0DX0AgAANADQNewCAABEANA14AH0AFgA0DXUAeAAaADQNcgB4AB4ANA1uAHkAIgA0DWkAjgAlADQNZACUACkANA1fAKMALAA0DVoAVwAvADQNVAB0ADIANA1OAI8ANAA0DUgAnAA8ADQNLAC/AD4ANA0OAHgAPQA0DfD/cwAzADQN1v94ACoANA28/34AGQA0Daz/fgAJADQNnv9oAPb/NA2d/3cACAAkDX3/eADr/yQNfv94ANH/JA2T/3gAuf8kDab/eACq/yQNxv94AJv/JA3o/3UAm/8kDQ8AeACc/yQNNACyAKj/JA1YAH0ArP8kDWEAfACw/yQNaAChALT/JA1wAJcAuv8kDXcAeQC//yQNfgB8AMT/JA2EAHcAyv8kDYgAigDQ/yQNiwCVANf/JA2RAHgA3f8kDZcAeQDk/yQNmgB0AOv/JA2dAGgA8v8kDaAAaQD5/yQNoQBtAAEAJA2iAG4ACAAkDaIAdAAPACQNogB+ABYAJA2hAH8AHgAkDaAAigAkACQNnQCAACwAJA2aAH0AMgAkDZcAdgA5ACQNkwB4AD8AJA2OAHgARQAkDYoAeQBLACQNhAB3AFEAJA1+AHsAVgAkDXcAeABbACQNcAB/AGAAJA1oAH4AZAAkDWEAhQBoACQNWACTAHQAJA01AJ8AdAAkDQ8AcwB0ACQN6P91AGgAJA3F/3gAVwAkDaX/fgA/ACQNkP+CACUAJA1+/20ACAAkDX3/cwACABENaf98AN7/EQ1q/3gAvv8RDX7/dwCj/xENmf94AI3/EQ28/30Aff8RDeT/dQB6/xENEAB1AH3/EQ07AMcAjP8RDWIAzQCR/xENbAC8AJb/EQ11AMQAnP8RDX8AigCi/xENhwB3AKj/EQ2PAHUAr/8RDZYAfQC2/xENnACMAL7/EQ2iAHgAxv8RDacAfQDO/xENqQCLANb/EQ2uAH4A3/8RDbMAeQDo/xENtQB7APH/EQ23AH0A+v8RDbgAeAACABENuQBuAAsAEQ24AIwAFAARDbcAfAAdABENtQBuACYAEQ2zAGEALgARDbAAfAA3ABENrACEAD8AEQ2nAGcARwARDaIAeABOABENnABsAFYAEQ2WAHgAXAARDY8AcgBjABENhwCaAGkAEQ1/AI0AbwARDXYAmwB0ABENbgB3AHkAEQ1kAHQAhwARDTwAewCJABENEAByAIcAEQ3k/3gAeQARDbv/bwBkABENmP9zAEYAEQ1+/3wAJgARDWv/bQACABENaf93AP7/+wxY/3gA0//7DF7/eACs//sMcP9zAIv/+wyO/3gAb//7DLP/dwBg//sM4f94AFv/+wwSAH4AYf/7DEIAdQBx//sMbwC5AHb/+wx6AIcAfP/7DIMArwCD//sMiwDNAIr/+wyTAM0Akv/7DJ0AzQCa//sMpgCmAKP/+wyuAHgArP/7DLUAeAC2//sMugCPAL//+wzAAH4Ayf/7DMMAbADT//sMxAB6AN7/+wzKAIoA6P/7DMwAfQDz//sMzACiAP7/+wzOAFwACAD7DM4AUAATAPsMzAByAB0A+wzKAIkAKAD7DMgAiwAyAPsMxABtADwA+wzAAG4ARQD7DLoAeABPAPsMtQBuAFgA+wyuAHwAYAD7DKcAdQBpAPsMnwCQAHAA+wyXAI0AeAD7DI4AhwB+APsMhAByAIUA+wx6AHIAigD7DHAAdwCbAPsMQwB9AJ8A+wwSAH0AmwD7DOH/eACLAPsMtP94AHAA+wyN/3IATgD7DHD/eAAoAPsMW/9xAP7/+wxY/3gAAQDhDFD/eADU/+EMVv94AKv/4Qxp/3gAiP/hDIn/eABq/+EMsP91AFz/4Qzi/3gAUv/hDBUAeABc/+EMSAB4AGz/4Qx4AKoAcv/hDIQAfgB4/+EMjgBzAH//4QyYAHoAh//hDKIAlgCP/+EMqgCUAJj/4QyzAH0Aq//hDL4AzQC1/+EMxADMAL//4QzMAJwA1P/hDNIAogDf/+EM2AAyAOr/4QzaADgA9v/hDNwATAABAOEM3ACHAAwA4QzcAIMAFwDhDNoAeAAiAOEM2ABzAC0A4QzVAJgAOADhDNIAhABDAOEMzQBzAE0A4QzIAJ0AVwDhDMIAfQBgAOEMuwB5AGoA4QyzAIIAcgDhDKoAqQB7AOEMoQCYAIIA4QyYAI8AiQDhDIwAuQCQAOEMgwCtAJYA4Qx4AKIAqADhDEkAbgCuAOEMFQB4AKUA4Qzi/24AlwDhDLD/fQB6AOEMif99AFYA4Qxp/3EALgDhDFP/eAABAOEMUP94AP//xAxK/3gAz//EDFH/eACj/8QMZP94AH7/xAyG/3gAX//EDK//eABQ/8QM4v94AEX/xAwXAHUAT//EDEwAfABg/8QMfwB7AGb/xAyKAHYAbf/EDJUAeAB0/8QMoAB/AH3/xAyqAIsAhf/EDLMAgACP/8QMuwBHAJj/xAzDAIsAo//EDMoAfQCt/8QM0QB6ALj/xAzWAIkAxP/EDNsAZADP/8QM2wCsAFAAxAzRAFsAWgDEDMoAgABlAMQMwwDNAG4AxAy6AMAAeADEDLAAyQCBAMQMqADEAIkAxAycAM0AkADEDJUAqACYAMQMigB9AJ4AxAx/AHgAsADEDE0AfgC4AMQMFwBzAK4AxAzi/30AoADEDK//fAB/AMQMhv94AFoAxAxl/34ALgDEDE//egD//8QMSv94AAUApgxK/34A2v+mDE7/eACy/6YMZP96AJH/pgyH/3gAdP+mDLD/eABm/6YM4/94AF3/pgwYAHgAZf+mDE0AeQB1/6YMgAB3AHr/pgyLAHUAgf+mDJYAeACI/6YMoQB0AI//pgyqAHUAl/+mDLQAdQCg/6YMvAB7AKj/pgzEAHUAsv+mDMwAeQC7/6YM0gB4AMX/pgzXAK4A0P+mDNkATgBrAKYMvADNAHMApgy0AG0AewCmDKoAfwCDAKYMoQBvAIoApgyWAJcAkACmDIsAcACWAKYMgAB4AKYApgxNAHUArgCmDBgAfgCmAKYM4v94AJgApgyv/3gAegCmDIb/fgBYAKYMZf91ADEApgxP/3gABQCmDEr/dwACAIYMT/99ANj/hgxU/3oAsv+GDGn/egCT/4YMi/94AHf/hgyz/3wAav+GDOb/eABh/4YMGgB4AGr/hgxPAG8AeP+GDIEAdAB9/4YMjABsAIP/hgyXAJAAiv+GDKEAfQCR/4YMqwCMAJn/hgy0AHsAof+GDL0AaQCp/4YMxQB0AGoAhgy0AD4AcgCGDKcAzQB5AIYMoQB0AIAAhgyXAJwAhgCGDIwAeACLAIYMgQB1AJoAhgxPAGoAogCGDBoAeACbAIYM5f99AI0Ahgyz/3UAcQCGDIv/eABRAIYMaf91ACsAhgxU/3gAAgCGDE//dwACAHUMVf94ANj/dQxZ/3gAtP91DG7/eACU/3UMkP96AHn/dQy3/3gAbf91DOn/eABj/3UMHQBzAGz/dQxQAFsAmAB1DFEAawCfAHUMHQBzAJkAdQzp/34AiwB1DLf/dQBvAHUMkP93AFAAdQxu/3UAKgB1DFr/eAACAHUMVf91AAIAZQxc/3cA2f9lDF//cwC1/2UMdP9zAJf/ZQyV/3gAe/9lDLv/dQBw/2UM7P99AGf/ZQwfAHUAb/9lDFIAYwCUAGUMUgB3AJwAZQwfAHMAlQBlDOz/eACIAGUMu/94AGwAZQyV/3MATgBlDHT/egApAGUMYP9+AAIAZQxc/3cAAgBUDGL/dwDa/1QMZv94ALj/VAx7/3gAmv9UDJr/eAB//1QMwP94AHP/VAzv/3MAbP9UDCEAeABz/1QMUgCdAJEAVAxRAM0AlwBUDCEAeACRAFQM7/96AIQAVAzA/3UAaQBUDJr/cwBMAFQMev99ACgAVAxn/4AAAgBUDGL/dwACAEQMav95ANz/RAxt/3wAuv9EDIL/eACc/0QMoP94AIP/RAzF/3gAdv9EDPP/eABy/0QMIwBzAJMARAwjAH0AjABEDPP/fgCAAEQMxf94AGYARAyh/3MASgBEDIL/ggAnAEQMb/99AAIARAxq/3MAAgA7DG7/eADc/zsMcv99ALr/OwyG/3gAnv87DKT/cwCF/zsMyP9zAHf/Owz1/3oAdP87DCUAzQCRADsMJQDIAIsAOwz2/34AfwA7DMj/dQBlADsMpP9zAEkAOwyF/34AJgA7DHP/fQACADsMbv9zAAIAMwxy/3gA3P8zDHX/eAC7/zMMif96AJ7/Mwyn/3gAhv8zDMv/eAB4/zMM+P+mAIoAMwz4/3gAfgAzDMv/dQBkADMMp/9yAEgAMwyJ/4IAJgAzDHf/eAACADMMcv93AAIAIgx4/3UA3f8iDHz/fQC8/yIMkP94AJ//Igyt/3gAif8iDNL/cwB9ACIM0P94AGQAIgyu/3UASAAiDI//ggAmACIMfv93AAIAIgx4/3gAAQASDH//dwDd/xIMhf9zAL3/EgyY/3gAn/8SDLP/eACK/xIM2P+MAHsAEgzW/2cAYgASDLT/dwBHABIMlv+DACUAEgyF/3MAAQASDH//fgABAAoMg/93AN3/CgyJ/3UAvf8KDJz/eACf/woMtf9zAGEACgy3/3gARgAKDJr/gwAlAAoMif9zAAEACgyD/30AAQACDIf/dwDe/wIMjf94AL7/Agyg/3gAn/8CDLj/ewBhAAIMu/97AEYAAgye/4MAJQACDI3/dwABAAIMh/94AAEA8wuP/3MA3//zC5f/eAC///MLqP94AKL/8wvC/80ARADzC6f/fQAkAPMLlv99AAEA8wuP/3gAAgDrC5T/dwDf/+sLnP92AMD/6wus/30ARADrC6z/dwAkAOsLnP99AAIA6wuU/3gAAgDkC5n/eADg/+QLof9yAMD/5Auy/6gARADkC7L/rwAkAOQLof99AAIA5AuZ/38AAABIDRAAegBg/9oM4v9oAGn/4AzQ/1UAcv/lDL//fwB9/+oMsP9tAIf/7Qyj/4IAk//wDJf/egCg//QMjP9qAK7/9gyE/2oAvf/5DHz/cwDM//oMdv9tAN3//Axy/24A7f/8DHD/aAD+//wMb/+CAA4A/Axw/3UAHgD8DHL/fQAuAPoMdv9/AD4A+Qx8/24ATgD2DIT/bgBdAPQMjP9TAGwA8AyX/24AeQDtDKP/eACEAOkMsP9oAI8A5gy//4MAmADgDND/aAChANsM4v94AFX/rgzr/1wAU/+zDNX/aABb/7gMwP9bAGP/vQys/2MAbv+8DJv/gwB7/78Mi/94AIr/wAx8/4cAnv/GDHL/bQCw/8YMaf9mAMP/yAxi/3IA1v/IDFz/eADq/8oMWv9oAP7/ygxZ/38AEgDIDFr/cwAlAMYMXv9jADoAxQxi/3gATQDHDGr/ggBhAMYMc/9uAHAAxAx//1wAhgC+DIz/bgCSAL4Mnf9VAKIAuwyu/3MAqQC6DML/bgC3ALMM1/99ALYArwzs/2gAUf+CDPT/YgBK/4YM2/9tAFD/igzC/3IAW/+QDKv/bgBn/4wMl/94AHX/jQyE/3AAgP+ODHD/eACS/5QMYv+MAKr/lAxe/3gAvv+VDFf/dQDR/5QMUv91AOf/mAxS/2gA/P+YDEr/eAASAJQMTP9yACoAkQxL/28AQgCQDFP/eABdAJYMWP9/AHMAlQxn/24AhwCUDHj/cwCSAIwMkv9oAKEAjgyk/28AowCNDLv/YwCzAI4MzP+DALUAhwzh/3MAwgCDDPX/bgA2/1UM9v9bADz/WQzb/2YAO/9dDL//agA//2MMo/99AFD/WwyQ/4wAXf9cDHz/mQB8/1oMev+MAIb/ZAxm/5oAof9iDGj/ggCu/2MMVf+KAMX/YQxR/30A3P9lDEf/cAD1/2YMMf9yABUAYAws/3MANgBcDDP/bgBWAFsMP/94AHIAZAxQ/3gAhwBkDGj/cwCRAGQMhP94AKYAWgyV/4wArQBeDKr/ggDCAF4Muf+GAMoAYgzM/4gA4QBaDN7/lQDaAFgM9P+QABr/KQzx/38AJf8sDNP/jAAv/y8Muv+CAE7/Ngys/3gAW/8rDJv/ggBr/yoMjv99AHj/KAyA/3gAiP8zDHT/dQCV/zAMYv9uAKD/MAxD/30Avv8tDET/eADa/zMMPf9/APn/Mwwt/4cAGgAsDED/fwA1ACcMVf94AFUAJgxV/5EAbwAyDGL/jACMADMMav+MAJ8ANAx8/3oAuwAoDIb/hwDOAC8Ml/99AMoAMAyw/2MAywA2DMX/bgDMAC0M2v9qAL8ALAzv/4MANf8IDPf/eAAy/woM3P9yADv/DQzF/30AVf8UDLb/XABO/wcMnv9zAF3/BQyP/2oAWv8BDHH/hwB5/w4Mbv9zAIn/Cgxa/3gAm/8KDEL/cwDB/wYMTf9oAOD/DQxO/3MA/v8ODED/jwAdAAUMUv+DAD8A/wtJ/5QAWgD+C1n/fQB8AA0MV/+MAJUADwxk/3gApAAQDHj/bwC/AAMMhP9uAMYACwya/28AyQANDLD/bQDUABUMwv94AMAADAze/3cAvgALDPX/aABH/9sLCABjADv/3Qvw/2oAQv/gC9n/ZgA9/+cLwP94AET/1gut/1wAQv/TC5L/cwBX/84Lg/9yAG3/3Qtx/3MAi//YC2n/eACj/9gLV/9yAMf/0wtd/1kA5v/aC1X/YwAFANsLUv9iACYA0QtK/2gASADKC0j/dQBeAMkLXP9mAIMA3AtV/3gAlADeC2n/hwCkAN8Le/94AKsA0QuT/3MAsADbC6n/aACyAN8Lwf9iALwA6QvW/20AxwDfC/H/cgDFAN8LDgBzAFz/rwsZAG4AUP+wCwMAVQBD/7IL7P9uAEr/ugvW/2IAUP+mC8H/agBe/6ILrv9yAHf/mwuh/24AiP+sC4//cgCc/6YLfv9zAK3/pQti/3IAy/+fC1b/VQDo/6gLQf9uAAoAqQtJ/1UAJwCdC07/YgA9AJQLXv9uAE4AlAtw/30AYgCqC3j/aABpAK0Ljv9yAHIArwuf/1wAjACfC6b/cgClAKwLtv94AKYAsQvR/2IAvgC9C+z/dwC4ALILDABZALwAswswAHIAbf+CCyEAYgBj/4MLDQBgAGb/hQv4/1wAef+NC+X/VQB9/3UL0/9UAIL/cAvA/2YAev9oC6L/eACX/3sLl/9mAKD/dAt5/20Atf9zC2H/bQDU/2wLXf9VAO7/dgtK/2MACQB3C2D/TQAcAGkLcP9VACsAXwt+/0MAPwBfC3z/aABQAHgLg/9jAF8AfAuP/3gAbAB/C6D/agCIAG0Lqv9qAIwAfAvF/00AmwCCC97/XACWAJEL+/9TAJEAhQsWAG0AggCHCysAaACK/94M7f9VAJD/5Azf/0MAl//pDNL/agCf/+4Mxv9bAKb/8Qy7/20Ar//0DLL/aAC5//cMqf9bAMP/+gyi/1kAzv/8DJz/YgDa//4MmP9bAOb/AA2V/1sA8v8ADZP/VQD+/wANkv9tAAoAAA2T/2IAFgD/DJX/aAAiAP4MmP9oAC4A/Ayc/1sAOgD6DKL/WwBFAPgMqf9DAFAA9Ayy/1sAWgDxDLv/ZgBiAO0Mxv9VAGoA6gzS/24AcQDkDN7/VQB3AN8M7f9mAIH/sgz0/00AgP+3DOL/VQCG/7wM0v9LAIz/wQzD/1MAlP/ADLX/bgCe/8MMqP9mAKn/xAyd/3AAuP/KDJX/WwDF/8oMjf9TANP/zAyI/2AA4f/MDIP/YwDw/84Mgv9VAP//zgyB/2oADQDMDIL/YgAcAMoMhP9TACsAyQyI/2MAOQDLDI7/bQBIAMoMlf9bAFMAyAyf/00AYwDCDKn/WwBsAMEMtv9DAHgAvwzE/2IAfQC+DNT/WwCHALcM5P9oAIYAswz1/1UAf/+GDPz/UwB6/4oM6P9bAH7/jgzU/2AAhv+UDML/WwCP/5AMsv9jAJn/kQyi/1wAof+RDJP/ZgCv/5gMiP9zAMD/mAyE/2MAz/+ZDH//YgDd/5gMe/9iAO7/mwx7/1UA/f+cDHX/ZgANAJgMdv9cACAAlQx1/1wAMQCUDHz/YgBEAJkMgP9oAFUAmQyM/1sAZACYDJr/YgBsAJAMrv9VAHcAkgy8/1wAeQCRDM7/UwCEAJIM2/9uAIYAigzs/2IAkACHDPz/WwBq/1kM/P9KAG//XQzn/1MAbv9hDNH/WwBx/2cMu/9oAH7/Xwys/3MAiP9gDJz/fwCe/14Mm/9zAKb/aAyL/4IAuv9mDI3/bQDE/2cMfv9zANT/ZQx6/2gA5f9pDHL/XAD4/2oMYf9gABAAZAxe/2IAKABgDGP/WwBAAF8MbP9mAFQAaAx6/2MAZABoDIz/YABsAGgMo/9mAHsAXgyw/3cAgABiDMH/bQCPAGIMzf9uAJYAZgzb/3IApgBeDOr/fQCiAFsM+/94AFX/LQz4/2gAXv8wDOH/dQBm/zMMzf9tAHz/OgzC/2MAhv8vDLT/bQCS/y4Mq/9oAJz/LAyg/2IAp/82DJb/YgCx/zQMiP9bALn/NAxv/2gAz/8xDHD/ZgDk/zcMav9qAPv/Nwxe/3IAEwAwDG3/agAnACoMff9mAD8AKgx+/3gAUgA2DIj/dQBnADcMjv9zAHYAOAyc/2YAiwAsDKT/bwCYADIMsv9oAJYANAzG/1MAlgA6DNb/WwCXADEM5v9ZAI0AMAz3/24Aav8MDP7/ZgBo/w4M6P9cAG7/EQzW/2gAgv8YDMr/TQB8/woMt/9iAIf/CQys/1kAhf8FDJT/cACc/xIMkf9iAKj/DgyC/2IAtv8ODG//YADR/woMeP9VAOj/EQx4/2IA//8SDG3/eAAVAAkMfP9uAC8AAwx0/3gAQgACDIH/aABbABEMf/9zAG4AEwyJ/2IAegATDJn/XACNAAcMo/9bAJIADwy0/1wAlQARDMb/WwCdABkM1P9mAI4ADwzq/2IAjQAPDPz/VQB3/98LCwBTAG7/4Qv4/1kAc//kC+b/UwBw/+sL0v9jAHX/2gvD/00AdP/XC67/YgCD/9ILov9gAJP/4QuU/2IAqf/cC43/ZgC7/9wLf/9gANb/1wuE/0oA7P/eC33/UwAEAN8Le/9NABwA1Qt1/1UANQDNC3P/YgBGAM0Lg/9UAGEA4At+/2MAbQDiC47/bwB6AOMLnP9jAH4A1Quv/2IAggDfC8D/VQCEAOML0/9TAIsA7Qvj/1sAkwDjC/n/YACSAOMLEABiAIb/swsZAFsAfv+0CwcAQwB0/7YL9f9bAHn/vgvj/1MAfv+qC9P/WQCI/6YLxP9cAJr/nwu5/1sAp/+wC6z/XAC2/6oLnv9iAML/qQuI/1wA2P+jC37/QwDv/6wLbv9bAAcArQt0/0MAHQChC3j/UwAtAJgLhf9bADoAmAuT/2gASACuC5r/VQBOALELq/9gAFQAswu4/00AaACjC77/XAB6ALALyv9jAHsAtQvg/00AjQDBC/X/YgCIALYLDgBKAIsAtwsrAFwAk/+GCx8AUwCM/4cLDwBNAI7/iQv+/0sAnP+RC/D/QwCf/3kL4f9DAKP/dAvS/1MAnf9sC7r/YwCy/38Lsf9TALn/eAua/1sAyP93C4f/WwDf/3ALhP9DAPP/egt1/1MABgB6C4b/QQAVAG0Lkv9DACAAYwue/zgALgBiC5z/VQA7AHwLov9TAEYAgAur/2IAUACDC7n/WQBkAHELwP9bAGgAgAvW/0EAcwCGC+r/TQBvAJULAABDAGwAiQsWAFsAYACLCyYAVQBN/7gM1v93AE3/uAzV/3UATf+4DNX/agA8/20M7f99AEL/bQzb/3oAMv9tDOb/bQA4/yIM2v+CAED/IgzC/38AK/8iDNH/cgA//9YLCQBzAEX/1gv3/3IANf/WCwIAaABc/4sLDgBjAFz/iwsOAGgAXP+LCw4AaABN/7gM1f9yAFz/iwsOAGgAV/++DL//jABX/74Mvv+MAFf/vgy+/38APv92DMD/lABE/3YMrv+UADT/dgy5/38ALf8nDM7/nAA1/ycMtv+ZACD/JwzF/4gAQv/iC+X/igBI/+IL0v+IADn/4gve/30AXv+cC/b/eABe/5wL9v99AF7/nAv2/3oAV/++DL7/iABe/5wL9v94AGX/wwyq/4MAZf/DDKr/gwBl/8MMqv93AFD/dgyn/4wAVv92DJX/iABH/3YMoP94ADv/Lgy+/5EAQ/8uDKb/kAAu/y4Mtf9/ADf/3Qu//4IAPf/dC63/fwAu/90LuP9zAG//nAvg/28Ab/+cC+D/cwBu/5wL4P9zAGX/wwyq/38Ab/+cC+D/cgBv/8MMlv+HAG//wwyV/4cAbv/DDJb/eABQ/3IMlf+MAFb/cgyD/4wARv9yDI7/eABZ/x4Mpf+UAGH/HgyN/5EATP8eDJz/ggA+/8kLq/+CAET/yQuY/4IANP/JC6T/dQCC/3QLz/9yAIL/dAvO/3MAgv90C8//cwBv/8MMlv+CAIL/dAvP/3MAgP/GDIX/jACA/8YMhP+MAID/xgyF/38AZP9yDIn/lABq/3IMdv+UAFr/cgyC/38Abv8aDIn/mwB2/xoMcf+ZAGL/GgyA/4cAQf/GC53/iABH/8YLiv+HADj/xguW/30Afv9rC7X/eAB+/2sLtf94AH7/awu1/3gAgP/GDIT/hwB+/2sLtf94AJX/yQx4/3gAlf/JDHj/eACV/8kMeP9tAH//dgx0/38Ahf92DGL/fwB2/3YMbf9uAIL/JwyD/4YAiv8nDGv/gwB1/ycMev9zAFb/ywuJ/3UAW//LC3b/cwBM/8sLgv9qAIn/fQud/2gAif99C53/agCI/30Lnf9qAJX/yQx4/3MAif99C53/aACr/80Mbv+QAKv/zQxu/5AAqv/NDG7/ggCh/3oMaf+YAKf/egxX/5QAl/96DGL/ggCE/y0Mev+dAIz/LQxi/5sAd/8tDHH/igB9/90Lb/+MAIP/3Qtd/4oAdP/dC2j/fwCQ/5ILfP94AJD/kgt7/30AkP+SC3z/fQCr/80Mbv+MAJD/kgt8/30Avf/ODGT/eAC+/84MY/94AL3/zgxj/24AsP96DFz/fwC2/3oMSv9/AKf/egxV/24Akv8mDGf/hwCa/yYMT/+DAIX/Jgxe/3MApf/UC17/eACr/9QLTP91AJz/1AtX/20Ar/9/C23/aACv/38LbP9tAK7/fwtt/2oAvf/ODGP/dQCv/38Lbf9qANP/zwxc/4wA0//PDFz/jADT/88MXP99AMH/eQxi/5QAx/95DFD/kQC3/3kMW/9/ALz/IAxO/5sAxP8gDDb/mQCv/yAMRf+HAMT/xwtr/4gAyv/HC1j/hwC7/8cLZP99AMv/bQta/3cAy/9tC1n/eADL/20LWv94ANP/zwxc/4cAy/9tC1r/eADp/9AMWf+HAOr/0AxZ/4cA6f/QDFn/eADT/3kMUP+MANj/eQw+/4wAyf95DEn/eADr/yoMQ/+UAPP/Kgwr/5EA3v8qDDr/ggDU/8gLV/+DANr/yAtF/4IAy//IC1D/dwDq/3ULR/9yAOr/dQtG/3UA6f91C0b/cwDp/9AMWf+CAOn/dQtG/3MA///RDFr/gwD//9EMWf+DAP//0QxZ/3MA+v99DEn/igAAAH0MN/+IAPH/fQxC/3gA//8qDEP/kQAGACoMK/+PAPL/Kgw6/38A/v/cC1f/fwAEANwLRP9/APX/3AtQ/3MACQCJC1j/bgAJAIkLV/9zAAkAiQtY/3IA///RDFn/fwAJAIkLWP9yABUAzwxb/4wAFQDPDFv/jAAVAM8MW/9/ACMAeAxC/5QAKAB4DDD/lAAZAHgMPP9/AAwAJwxU/5wAFAAnDDz/mgD//ycMS/+IADIA0QtW/4sAOADRC0P/iAAoANELTv99ACAAgQts/3gAIACBC2z/fQAgAIELbP99ABUAzwxb/4gAIACBC2z/eAArAM0MXf9zACsAzQxd/3MAKgDNDF3/aAA8AHMMP/96AEIAcwwt/3gAMgBzDDj/agA2AB0MUv+CAD0AHQw6/38AKQAdDEn/cgBbAL0LUv9yAGEAvQs//3IAUgC9C0v/aAAxAGULfP9jADEAZQt7/2gAMQBlC3z/aAArAM0MXf9yADEAZQt8/2YAQADNDGP/kABAAM0MY/+QAEAAzQxj/38ATQByDEv/mABTAHIMOP+UAEQAcgxE/4IAbgAiDGL/nQB2ACIMSv+bAGIAIgxZ/4gAaQDAC2D/jABvAMALTf+KAGAAwAtZ/38AQQBmC4b/eABBAGYLhv99AEEAZguG/30AQADNDGP/iwBBAGYLhv99AFUAzQxt/30AVQDNDG3/fQBUAM0Mbf9wAG4Aewxe/4MAdAB7DEv/ggBkAHsMV/9yAJAAKAx0/4oAmAAoDFv/hwCDACgMav94AHwA0wtp/3gAggDTC1b/eAByANMLYv9uAE4AgAuU/2oATgCAC5T/bgBOAIALlP9uAFUAzQxt/3gATgCAC5T/bQBpAMwMev+MAGkAzAx5/4sAaADMDHn/fQCQAHwMfv+RAJYAfAxs/5EAhwB8DHf/fQCYAC4MfP+ZAKAALgxk/5UAiwAuDHP/hgCcAOELev+HAKIA4Qtn/4cAkgDhC3L/eABmAJYLmf9zAGYAlguY/3gAZQCWC5n/eABpAMwMef+HAGYAlguZ/3gAfgDHDIf/iAB+AMcMhv+IAH0AxwyG/3gAnwByDJ//kAClAHIMjf+PAJUAcgyY/30ApAAsDIb/mACsACwMbv+UAJcALAx9/4MAoQDQC6T/hwCnANALkv+DAJgA0Aud/3gAgQCGC6P/cwCCAIYLov94AIEAhguj/3gAfgDHDIb/gwCBAIYLo/93AI4AxAyX/4IAjgDEDJf/fwCOAMQMl/9zAKkAcgys/4cArwByDJr/hwCgAHIMpf9zAL4AHwyh/4wAxQAfDIn/jACxAB8MmP96ALYA0guz/30AvADSC6D/fQCsANILrP9yAIsAewu9/24AiwB7C73/cACLAHsLvf9wAI4AxAyX/30AiwB7C73/bgCgAMIMqv+PAKAAwgyq/48AoADCDKr/fwCzAHQMuv+VALgAdAyn/5QAqQB0DLP/ggDUACYMw/+cANwAJgyq/5sAxwAmDLn/iAC0ANELwv+MALoA0Quw/4gAqwDRC7v/fQCfAH4L1/94AJ8AfgvX/30AnwB+C9f/fQCgAMIMqv+KAJ8AfgvX/3oAqADADMD/cgCoAMAMwP9yAKcAwAzA/2YAwAB2DNT/eADGAHYMwv93ALcAdgzN/2gA2AAsDNj/fQDgACwMwP94AMwALAzP/24AxgDgC9b/bgDMAOALxP9uALwA4AvP/2MAnQCaC/j/YgCeAJoL+P9jAJ0Amgv4/2MAqADADMD/bgCdAJoL+P9iALYAuQzX/48AtgC5DNf/jwC2ALkM1/9/ANcAbQz0/5UA3QBtDOL/lADNAG0M7f+CAMwAKgzi/5wA1AAqDMr/mwDAACoM2f+IAMwA4AsEAIwA0gDgC/L/iADDAOAL/f99AJQAmgsXAHgAlACaCxYAfQCUAJoLFwB9ALYAuQzX/4oAlACaCxcAegCG//oMXACMAIb/+gxcAIcAhv/6DFwAhwCG//oMXACMAIb/+gxcAH0Ahv/6DFwAegBs/8QMQgCQAHH/xAw+AH0Acf/EDC0AjABs/8QMKQCGAGT/xAw1AHgAZv/EDD4AfQBp/5wMPQCUAHD/nAw4AH0AcP+cDCIAjwBp/5wMHgCIAF7/nAwtAH0AYf+cDDgAhwBD/2UMaACZAEz/ZQxjAIIATP9lDEoAlABD/2UMRACUADf/ZQxWAIIAOv9lDGMAmAA6/zwMXgCMAEP/PAxYAH0AQ/88DD8AiAA6/zwMOQCQAC7/PAxMAHgAMv88DFgAlABV/wYMOgB9AF3/Bgw1AHgAXf8GDB8AggBV/wYMGgCMAEv/BgwqAHgATv8GDDUAkABS/90LUgB1AFf/3QtOAHgAV//dCz0AggBS/90LOgCDAEr/3QtGAHgATP/dC04AiABk/6gLWABzAGT/qAtYAHIAZP+oC1gAhABk/6gLWAB4AGT/qAtYAH8AZP+oC1gAfQCG//oMXACEAGT/qAtYAHgAdv/+DFQAjAB2//4MVACMAHb//gxUAH8AXv+tDCYAlABf/60MHgCMAFv/rQwiAHgAJ/9cDFgAkQAo/1wMTgCUACT/XAxVAJEATP/8CykAiABO//wLIQCRAEr//AsmAIQAT/+rC1AAfQBP/6sLUAB+AE//qwtQAHgAdv/+DFQAiABP/6sLUAB6AGL/8gxoAH8AYv/yDGgAfwBi//IMaABzAFr/oQw2AIcAWv+hDDMAfQBZ/6EMNQBzABH/UQxoAI8AEf9RDGUAgwAQ/1EMZgB4AEX/8As6AHgARf/wCzcAeABE//ALOABqAD3/oAtkAGgAPf+gC2QAcgA9/6ALZABoAGL/8gxoAH0APf+gC2QAbQCG//oM/v9/AIb/+gz+/3gAhv/6DP3/eACG//oM/f9/AIb/+gz9/3IAhv/6DP7/cAB0/8UMKgCDAID/xQwkAHIAgP/FDAcAfwB0/8UMAAB4AGP/xQwWAHAAaP/FDCQAcgBX/54MSACHAGb/ngxAAHIAZv+eDBoAggBX/54MEgB9AED/ngwtAHIAR/+eDEAAeABU/2gMKACMAGb/aAweAHcAZv9oDPL/hwBU/2gM6P+HADr/aAwIAHUAQf9oDB4AiABc/0EMIgB/AG7/QQwZAHAAbv9BDOz/fQBc/0EM4/+CAEL/QQwCAG4ASv9BDBkAhwBD/wwMRwByAFL/DAw/AG4AUv8MDBgAeABD/wwMEAB/AC3/DAwsAG4AM/8MDD8AggBP/+QLMwBtAFv/5AstAG0AW//kCw8AdwBP/+QLCQB4AD7/5AseAHAAQ//kCy0AfQBk/7AL+/9oAGT/sAv7/2gAZP+wC/v/eABk/7AL+/9uAGT/sAv7/3MAZP+wC/v/cgCG//oM/f94AGT/sAv7/28Adv/+DPb/bgB2//4M9v9uAHb//gz2/2IAUP+vDC0AcwBT/68MHwBtAEv/rwwnAGAASv9gDAAAcgBO/2AM7/9zAET/YAz6/3IANv8CDC8AagA5/wIMIQByADH/AgwpAGgAT/+zC/T/YgBP/7ML8/9iAE//swv0/2AAdv/+DPb/agBP/7ML8/9iAGL/8gwJAHMAYv/yDAkAcwBi//IMCQBqAEz/oww7AHgATP+jDDYAcgBL/6MMOQBqADT/VAwOAIIANP9UDAcAeAAy/1QMCgBvAC7/9gs9AG4ALv/2CzgAbgAs//YLOwBiAD3/qAsHAGAAPf+oCwcAaAA9/6gLBwBiAGL/8gwJAHIAPf+oCwcAYgCG//oM+P96AIb/+gz4/3gAhv/6DPf/eACG//oM9/96AIb/+gz3/28Ahv/6DPj/bgBs/8YMDAB/AHr/xgwFAG8Aev/GDOL/eABs/8YM2/93AFf/xgz0/24AXf/GDAUAbgBp/54M8/+EAHz/ngzq/24AfP+eDLz/fwBp/54Ms/94AE7/ngzT/24AVv+eDOr/eABf/2kMDwCHAHX/aQwEAHMAdf9pDM//ggBf/2kMxP+CAD//aQzq/3MASP9pDAQAhwBE/0IMIwB9AFr/QgwYAG4AWv9CDOT/eABE/0IM2f9/ACX/Qgz+/20ALv9CDBgAgwBW/w0M+v9vAGn/DQzw/20Aaf8NDMP/cwBW/w0Muf94ADv/DQzZ/20AQ/8NDPD/fwBd/+YL7v9oAGz/5gvm/2oAbP/mC8T/cwBd/+YLvP9zAEn/5gvV/24AT//mC+b/eABk/7EL//9oAGT/sQv//2YAZP+xC/7/dQBk/7EL/v9qAGT/sQv//3AAZP+xC///cACG//oM+P91AGT/sQv//24Adv/+DPD/kQB2//4M8P+QAHb//gzw/4IAWf+vDNr/mQBc/68Myv+MAFP/rwzU/3gAQv9hDPr/lABG/2EM5v+YADr/YQzy/5QAUf8EDNP/jABV/wQMw/+UAEv/BAzN/4cAT/+1C/f/fwBP/7UL9/9/AE//tQv3/3gAdv/+DPD/jABP/7UL9/9+AGL/8gwEAHIAYv/yDAMAcgBi//IMAwBoAFX/pAzo/3gAVf+kDOL/bgBT/6QM5f9oACz/VQwGAH8ALP9VDP//cwAp/1UMAgBtAEr/+Avh/20ASv/4C9v/agBH//gL3v9gAD3/qgsLAFwAPf+qCwsAZgA9/6oLCwBcAGL/8gwDAG4APf+qCwsAYgCG//oMuf+MAIb/+gy5/4cAhv/6DLn/hwCG//oMuf+MAIb/+gy5/38Ahv/6DLn/fQB8/8QMu/+UAIj/xAy1/38AiP/EDJj/jAB8/8QMkf+HAGz/xAym/30AcP/EDLX/fwBs/5sM4v+YAHz/mwza/30AfP+bDLP/kQBs/5sMq/+KAFb/mwzG/30AXf+bDNr/iABR/2QM5f+bAGP/ZAzb/4MAY/9kDK//lABR/2QMpf+UADf/ZAzF/4MAP/9kDNv/mQBh/zwMx/+PAHP/PAy+/30Ac/88DJH/jABh/zwMiP+RAEf/PAyo/30AT/88DL7/mABZ/wUM2f9/AGj/BQzR/3gAaP8FDKr/hABZ/wUMov+MAEL/BQy+/3gASf8FDNH/kQBS/9wL6P94AF7/3Avh/3gAXv/cC8T/gwBS/9wLvv+HAEL/3AvT/30ARv/cC+H/igBk/6YLrv9zAGT/pguu/3MAZP+mC67/hwBk/6YLrv94AGT/pguu/38AZP+mC67/fwCG//oMuf+HAGT/pguu/30Adv/+DLL/dQB2//4Msf9zAHb//gyx/2oAZv+tDL7/fQBq/60MsP9zAGL/rQy4/2MAQ/9cDLv/eABG/1wMqv99ADz/XAy0/3gASP/7C8j/cgBL//sLuv94AEP/+wvC/24AT/+qC6f/aABP/6oLpv9oAE//qgum/2MAdv/+DLH/cgBP/6oLpv9oAGL/8gzF/4IAYv/yDMX/ggBi//IMxf9zAGP/oQzM/4gAY/+hDMf/fwBh/6EMyf91AC3/UAzI/5EALf9QDML/hwAr/1AMxf99AED/7wvW/3gAQP/vC9H/eAA//+8L1P9tAD3/ngu6/2gAPf+eC7r/cwA9/54Luv9qAGL/8gzF/38APf+eC7r/bgCG//oMg/9wAIb/+gyD/20Ahv/6DIL/bQCG//oMgv9wAIb/+gyD/2YAhv/6DIP/YwBz/8cMsv9zAHj/xwyu/2YAeP/HDJ3/cABz/8cMmv9tAGv/xwym/2MAbf/HDK7/ZgBm/6AMn/94AG3/oAya/2MAbf+gDIT/cwBm/6AMf/9uAFv/oAyP/2MAXv+gDJr/bgBz/2wMjf99AHz/bAyI/2gAfP9sDG7/eABz/2wMaf94AGf/bAx7/2gAav9sDIj/eABd/0UMq/9yAGb/RQym/2MAZv9FDIz/bwBd/0UMh/9zAFH/RQyZ/2MAVf9FDKb/eABS/xIMqP9mAFr/Egyj/2IAWv8SDI3/agBS/xIMiP9wAEj/EgyY/2IAS/8SDKP/cwBh/+sLhf9iAGf/6wuB/2IAZ//rC3D/agBh/+sLbP9tAFn/6wt5/2MAXP/rC4H/bgBk/7gLjv9gAGT/uAuO/1wAZP+4C43/bQBk/7gLjf9iAGT/uAuN/2gAZP+4C47/ZgCG//oMg/9tAGT/uAuO/2MAdv/+DHv/gwB2//4Me/+CAHb//gx7/3MAVv+xDJb/igBX/7EMjv+CAFP/sQyT/28AX/9kDIH/hwBh/2QMd/+IAFz/ZAx9/4cAS/8IDIz/fwBN/wgMhP+HAEn/CAyJ/3gAT/+7C4b/cgBP/7sLhv9zAE//uwuG/3AAdv/+DHv/fwBP/7sLhv9yAGL/8gyP/2gAYv/yDI//aABi//IMj/9cAFL/pQym/24AUv+lDKT/ZgBR/6UMpf9gAEr/WAyR/3MASv9YDI3/agBJ/1gMj/9jAET//Quc/2IARP/9C5n/YgBD//0Lm/9VAD3/sAua/1UAPf+wC5n/XAA9/7ALmf9VAGL/8gyP/2MAPf+wC5n/WQB6APoMUgCQAHoA+gxSAIoAegD6DFEAigB6APoMUQCQAHoA+gxSAIIAegD6DFIAfwCPAMQMNwCUAJUAxAwzAIIAlQDEDCIAkACPAMQMHwCKAIcAxAwrAH8AiQDEDDMAggCaAJoMTACaAKEAmgxIAH8AoQCaDDIAlACaAJoMLQCMAI8Amgw9AH8AkgCaDEgAjADDAGQMaQCdAMwAZAxkAIcAzABkDEoAmQDDAGQMRACZALcAZAxXAIcAugBkDGQAmwC7ADoMTACRAMQAOgxHAH8AxAA6DC0AjwC7ADoMKACUAK8AOgw6AH8AswA6DEcAmQCuAAQMRACCALUABAw/AH0AtQAEDCkAhwCuAAQMJACQAKMABAw0AH0ApgAEDD8AlAC0ANoLYQB4ALkA2gteAHgAuQDaC00AhwC0ANoLSQCIAKwA2gtVAH8ArgDaC14AjACcAKQLSAB4AJwApAtHAHMAnACkC0cAiACcAKQLRwB9AJwApAtHAIIAnACkC0cAggB6APoMUgCIAJwApAtHAH8AigD+DFkAggCKAP4MWQCCAIoA/gxZAHMAoACsDD8AiACiAKwMNwB/AJ4ArAw8AG4A2QBbDF4AhwDaAFsMVACIANYAWwxaAIcAuwD6C0kAfQC8APoLQQCHALgA+gtGAHgAsQCoC08AcgCxAKgLTwBzALEAqAtPAG4AigD+DFkAfQCxAKgLTwByAJ4A8gxeAIQAngDyDF4AhACeAPIMXgB4AKQAoAxAAIwApACgDD4AggCjAKAMPwB4AO4ATwxfAJQA7gBPDFsAiADtAE8MXQB/AMIA7gtKAH0AwgDuC0cAfQDBAO4LSQBuAMMAnAtTAGoAwwCcC1MAdwDDAJwLUwBtAJ4A8gxeAIIAwwCcC1MAbwB6APoM/v9zAHoA+gz+/28AegD6DP3/bwB6APoM/f9zAHoA+gz9/2gAegD6DP7/aACSAMYMOwB4AJ0Axgw1AGgAnQDGDBgAcwCSAMYMEQBuAIEAxgwmAGgAhgDGDDUAaACsAKAMQQB9ALwAoAw5AGgAvACgDBIAdwCsAKAMCgByAJYAoAwmAGgAnQCgDDkAbwCiAGsMHwB/ALQAawwVAG0AtABrDOn/eACiAGsM3/94AIgAawz//20AkABrDBUAfQCqAEQMMABzALwARAwnAGgAvABEDPr/cgCqAEQM8f94AJAARAwRAGYAmABEDCcAfQDAABAMRgBoANAAEAw+AGYA0AAQDBgAbgDAABAMEABzAKoAEAwrAGMAsAAQDD4AeACsAOkLIABiALgA6QsaAGMAuADpC/3/bQCsAOkL9/9uAJsA6QsMAGgAoADpCxoAcgCcALYLBABiAJwAtgsEAGAAnAC2CwMAbgCcALYLAwBjAJwAtgsEAGgAnAC2CwQAaAB6APoM/f9uAJwAtgsEAGYAigD+DAUAdwCKAP4MBQB3AIoA/gwFAGoAtwCwDDwAfQC6ALAMLgBzALIAsAw2AGYArwBjDA8AeACzAGMM/v99AKkAYwwJAHgAyQAHDDYAcgDMAAcMKAB4AMQABwwwAG4AsQC6CwsAaACxALoLCwBoALEAugsLAGYAigD+DAUAcgCxALoLCwBoAJ4A8gwJAGoAngDyDAkAagCeAPIMCQBiALsApQw7AHAAuwClDDYAaAC5AKUMOABiAMUAWAwNAHUAxQBYDAcAbgDCAFgMCgBmANAA/As1AGMA0AD8CzAAYwDOAPwLMgBbAMMArgsQAFUAwwCuCw8AYgDDAK4LEABZAJ4A8gwJAGgAwwCuCxAAWwB6APoMAgCHAHoA+gwCAIIAegD6DAIAggB6APoMAgCHAHoA+gwCAHgAegD6DAIAeACRAMQM+v+MAJ8AxAzz/3gAnwDEDND/hwCRAMQMyf+CAHwAxAzi/3gAggDEDPP/eACPAJwM8f+RAKIAnAzn/3gAogCcDLr/jACPAJwMsP+EAHQAnAzR/3gAfACcDOf/ggCuAGYMHgCUAMQAZgwTAH8AxABmDN//kACuAGYM1P+QAI4AZgz5/38AlwBmDBMAlAC8AD4MHACIANIAPgwRAHgA0gA+DNz/hwC8AD4M0v+MAJ0APgz3/3gApgA+DBEAkQCjAAgM8P94ALYACAzn/3UAtgAIDLn/fwCjAAgMsP+HAIgACAzQ/3MAkAAIDOf/jACnAN8L/v9zALUA3wv2/3MAtQDfC9T/fwCnAN8LzP+CAJIA3wvl/3gAmADfC/b/hACcAKoLAQBwAJwAqgsBAG4AnACqCwEAggCcAKoLAABzAJwAqgsBAHgAnACqCwEAeAB6APoMAgCCAJwAqgsBAHgAigD+DAoAkACKAP4MCgCQAIoA/gwKAIIAnQCuDN//mQCgAK4Mz/+MAJcArgzZ/3gAywBeDBMAlADQAF4M//+YAMMAXgwMAJQAqwD+C+D/jACuAP4L0P+UAKUA/gva/4cAsQCuCwkAfgCxAK4LCAB/ALEArgsIAHgAigD+DAoAjACxAK4LCAB9AJ4A8gwOAH0AngDyDA4AfQCeAPIMDgByAKAAogze/4MAoACiDNj/eACeAKIM2/9yAOAAUgwQAIwA4ABSDAkAfwDdAFIMDAB4ALIA8gve/3UAsgDyC9j/cwCwAPIL2/9oAMMAogsNAGYAwwCiCw0AbwDDAKILDQBmAJ4A8gwOAHgAwwCiCw0AaAB6APoMqP+CAHoA+gyn/38AegD6DKf/fwB6APoMp/+CAHoA+gyn/3UAegD6DKf/cwCFAMUMyv+IAJEAxQzE/3UAkQDFDKb/ggCFAMUMoP9+AHQAxQy1/3MAeQDFDMT/cwCeAJ0M7v+MAK0AnQzm/3MArQCdDL//hwCeAJ0Mt/+CAIgAnQzS/3MAjgCdDOb/fwClAGcM0/+QALcAZwzK/3gAtwBnDJ3/jAClAGcMlP+LAIsAZwy0/3gAkwBnDMr/jACYAD8Mxf+DAKsAPwy8/3MAqwA/DI//ggCYAD8Mhv+HAH8APwym/3MAhgA/DLz/jACxAAoM6f93AMEACgzh/3IAwQAKDLv/egCxAAoMs/+CAJsACgzO/3IAogAKDOH/hwCtAOIL3/9vALgA4gvY/3AAuADiC7v/eACtAOILtf99AJwA4gvK/3MAoQDiC9j/ggCcAK0Lov9uAJwArQui/20AnACtC6L/fQCcAK0Lof9yAJwArQui/3gAnACtC6L/dwB6APoMp/99AJwArQui/3MAigD+DK//bgCKAP4Mr/9uAIoA/gyv/2IApACuDN7/cwCnAK4M0P9tAJ8ArgzZ/1wArwBfDLn/cgCzAF8MqP9zAKkAXwyy/3IAwQAADOP/agDEAAAM1f9yALwAAAze/2gAsQCxC6r/YgCxALELqf9iALEAsQuq/2AAigD+DK//agCxALELqv9iAJ4A8gyz/3gAngDyDLP/eACeAPIMs/9uAKgAogze/38AqACiDNj/dQCmAKIM2/9uAMQAUwy3/4cAxABTDLH/fQDCAFMMtP9zAMgA9Avi/3IAyAD0C93/cgDGAPQL4P9jAMMApQuu/2IAwwClC67/bQDDAKULrv9jAJ4A8gyz/3MAwwClC67/ZgB6APoMmP94AHoA+gyX/3MAegD6DJf/cwB6APoMl/94AHoA+gyX/20AegD6DJf/agCPAMYMq/99AJUAxgyo/20AlQDGDJb/eACPAMYMk/9yAIcAxgyf/2oAigDGDKj/bQCRAJ8Mjf9/AJgAnwyJ/2oAmACfDHL/eACRAJ8Mbv9zAIYAnwx+/2oAigCfDIn/cwCSAGoMnP+DAJsAagyW/28AmwBqDHz/fwCSAGoMd/9/AIYAagyJ/28AiQBqDJb/ggCuAEMMtv94ALYAQwyw/2oAtgBDDJf/dQCuAEMMkf94AKEAQwyk/2gApQBDDLD/fwCkAA8Mlf9tAKwADwyQ/2gArAAPDHr/cACkAA8Mdv94AJoADwyF/2gAnQAPDJD/eACdAOgLhP9mAKIA6AuA/2gAogDoC2//cACdAOgLbP9yAJUA6At4/2oAlwDoC4D/cwCcALQLof9jAJwAtAug/2IAnAC0C6D/cgCcALQLoP9oAJwAtAug/20AnAC0C6D/bQB6APoMl/9yAJwAtAug/2gAigD+DJ//jwCKAP4Mnv+MAIoA/gyf/38AowCwDJH/lQCkALAMif+MAKAAsAyO/3gArQBiDKP/kQCvAGIMmf+UAKoAYgyg/5QAqgAGDIj/iACrAAYMgP+UAKgABgyF/4QAsQC4C6j/fQCxALgLqP9/ALEAuAuo/3gAigD+DJ//iACxALgLqP99AJ4A8gyj/24AngDyDKP/bgCeAPIMo/9jAKYApAyT/3MApgCkDJD/bQClAKQMkf9jAMIAVgyk/3gAwgBWDKD/cgDBAFYMov9oALEA+guK/2gAsQD6C4f/aACwAPoLiP9bAMMArAus/1sAwwCsC6z/YgDDAKwLrP9bAJ4A8gyj/2oAwwCsC6z/XAAxAAEAAAAxADIAAQAyAAIAAQAyADMAAgAzAAMAAgAzADQAAwA0AAQAAwA0ADUABAA1AAUABAA1ADYABQA2AAYABQA2ADcABgA3AAcABgA3ADgABwA4AAgABwA4ADkACAA5AAkACAA5ADoACQA6AAoACQA6ADsACgA7AAsACgA7ADwACwA8AAwACwA8AD0ADAA9AA0ADAA9AD4ADQA+AA4ADQA+AD8ADgA/AA8ADgA/AEAADwBAABAADwBAAEEAEABBABEAEABBAEIAEQBCABIAEQBCAEMAEgBDABMAEgBDAEQAEwBEABQAEwBEAEUAFABFABUAFABFAEYAFQBGABYAFQBGAEcAFgBHABcAFgBHAEgAFwBIABgAFwBIAEkAGABJABkAGABJAEoAGQBKABoAGQBKAEsAGgBLABsAGgBLAEwAGwBMABwAGwBMAE0AHABNAB0AHABNAE4AHQBOAB4AHQBOAE8AHgBPAB8AHgBPAFAAHwBQACAAHwBQAFEAIABRACEAIABRAFIAIQBSACIAIQBSAFMAIgBTACMAIgBTAFQAIwBUACQAIwBUAFUAJABVACUAJABVAFYAJQBWACYAJQBWAFcAJgBXACcAJgBXAFgAJwBYACgAJwBYAFkAKABZACkAKABZAFoAKQBaACoAKQBaAFsAKgBbACsAKgBbAFwAKwBcACwAKwBcAF0ALABdAC0ALABdAF4ALQBeAC4ALQBeAF8ALgBfAC8ALgBfAGAALwBgADAALwBgAGEAMABiADIAMQBiAGMAMgBjADMAMgBjAGQAMwBkADQAMwBkAGUANABlADUANABlAGYANQBmADYANQBmAGcANgBnADcANgBnAGgANwBoADgANwBoAGkAOABpADkAOABpAGoAOQBqADoAOQBqAGsAOgBrADsAOgBrAGwAOwBsADwAOwBsAG0APABtAD0APABtAG4APQBuAD4APQBuAG8APgBvAD8APgBvAHAAPwBwAEAAPwBwAHEAQABxAEEAQABxAHIAQQByAEIAQQByAHMAQgBzAEMAQgBzAHQAQwB0AEQAQwB0AHUARAB1AEUARAB1AHYARQB2AEYARQB2AHcARgB3AEcARgB3AHgARwB4AEgARwB4AHkASAB5AEkASAB5AHoASQB6AEoASQB6AHsASgB7AEsASgB7AHwASwB8AEwASwB8AH0ATAB9AE0ATAB9AH4ATQB+AE4ATQB+AH8ATgB/AE8ATgB/AIAATwCAAFAATwCAAIEAUACBAFEAUACBAIIAUQCCAFIAUQCCAIMAUgCDAFMAUgCDAIQAUwCEAFQAUwCEAIUAVACFAFUAVACFAIYAVQCGAFYAVQCGAIcAVgCHAFcAVgCHAIgAVwCIAFgAVwCIAIkAWACJAFkAWACJAIoAWQCKAFoAWQCKAIsAWgCLAFsAWgCLAIwAWwCMAFwAWwCMAI0AXACNAF0AXACNAI4AXQCOAF4AXQCOAI8AXgCPAF8AXgCPAJAAXwCQAGAAXwCQAJEAYACRAGEAYACRAJIAYQCTAGMAYgCTAJQAYwCUAGQAYwCUAJUAZACVAGUAZACVAJYAZQCWAGYAZQCWAJcAZgCXAGcAZgCXAJgAZwCYAGgAZwCYAJkAaACZAGkAaACZAJoAaQCaAGoAaQCaAJsAagCbAGsAagCbAJwAawCcAGwAawCcAJ0AbACdAG0AbACdAJ4AbQCeAG4AbQCeAJ8AbgCfAG8AbgCfAKAAbwCgAHAAbwCgAKEAcAChAHEAcAChAKIAcQCiAHIAcQCiAKMAcgCjAHMAcgCjAKQAcwCkAHQAcwCkAKUAdAClAHUAdAClAKYAdQCmAHYAdQCmAKcAdgCnAHcAdgCnAKgAdwCoAHgAdwCoAKkAeACpAHkAeACpAKoAeQCqAHoAeQCqAKsAegCrAHsAegCrAKwAewCsAHwAewCsAK0AfACtAH0AfACtAK4AfQCuAH4AfQCuAK8AfgCvAH8AfgCvALAAfwCwAIAAfwCwALEAgACxAIEAgACxALIAgQCyAIIAgQCyALMAggCzAIMAggCzALQAgwC0AIQAgwC0ALUAhAC1AIUAhAC1ALYAhQC2AIYAhQC2ALcAhgC3AIcAhgC3ALgAhwC4AIgAhwC4ALkAiAC5AIkAiAC5ALoAiQC6AIoAiQC6ALsAigC7AIsAigC7ALwAiwC8AIwAiwC8AL0AjAC9AI0AjAC9AL4AjQC+AI4AjQC+AL8AjgC/AI8AjgC/AMAAjwDAAJAAjwDAAMEAkADBAJEAkADBAMIAkQDCAJIAkQDCAMMAkgDEAJQAkwDEAMUAlADFAJUAlADFAMYAlQDGAJYAlQDGAMcAlgDHAJcAlgDHAMgAlwDIAJgAlwDIAMkAmADJAJkAmADJAMoAmQDKAJoAmQDKAMsAmgDLAJsAmgDLAMwAmwDMAJwAmwDMAM0AnADNAJ0AnADNAM4AnQDOAJ4AnQDOAM8AngDPAJ8AngDPANAAnwDQAKAAnwDQANEAoADRAKEAoADRANIAoQDSAKIAoQDSANMAogDTAKMAogDTANQAowDUAKQAowDUANUApADVAKUApADVANYApQDWAKYApQDWANcApgDXAKcApgDXANgApwDYAKgApwDYANkAqADZAKkAqADZANoAqQDaAKoAqQDaANsAqgDbAKsAqgDbANwAqwDcAKwAqwDcAN0ArADdAK0ArADdAN4ArQDeAK4ArQDeAN8ArgDfAK8ArgDfAOAArwDgALAArwDgAOEAsADhALEAsADhAOIAsQDiALIAsQDiAOMAsgDjALMAsgDjAOQAswDkALQAswDkAOUAtADlALUAtADlAOYAtQDmALYAtQDmAOcAtgDnALcAtgDnAOgAtwDoALgAtwDoAOkAuADpALkAuADpAOoAuQDqALoAuQDqAOsAugDrALsAugDrAOwAuwDsALwAuwDsAO0AvADtAL0AvADtAO4AvQDuAL4AvQDuAO8AvgDvAL8AvgDvAPAAvwDwAMAAvwDwAPEAwADxAMEAwADxAPIAwQDyAMIAwQDyAPMAwgDzAMMAwgDzAPQAwwD1AMUAxAD1APYAxQD2AMYAxQD2APcAxgD3AMcAxgD3APgAxwD4AMgAxwD4APkAyAD5AMkAyAD5APoAyQD6AMoAyQD6APsAygD7AMsAygD7APwAywD8AMwAywD8AP0AzAD9AM0AzAD9AP4AzQD+AM4AzQD+AP8AzgD/AM8AzgD/AAABzwAAAdAAzwAAAQEB0AABAdEA0AABAQIB0QACAdIA0QACAQMB0gADAdMA0gAEAQUB1QAFAdYA1QAFAQYB1gAGAdcA1gAHAdkA2AAHAQgB2QAIAdoA2QAIAQkB2gAJAdsA2gAJAQoB2wAKAdwA2wAKAQsB3AALAd0A3AALAQwB3QAMAd4A3QAMAQ0B3gANAd8A3gANAQ4B3wAOAeAA3wAOAQ8B4AAPAeEA4AAPARAB4QAQAeIA4QAQAREB4gARAeMA4gARARIB4wASAeQA4wASARMB5AATAeUA5AATARQB5QAUAeYA5QAUARUB5gAVAecA5gAVARYB5wAWAegA5wAWARcB6AAXAekA6AAXARgB6QAYAeoA6QAYARkB6gAZAesA6gAZARoB6wAaAewA6wAaARsB7AAbAe0A7AAbARwB7QAcAe4A7QAcAR0B7gAdAe8A7gAdAR4B7wAeAfAA7wAeAR8B8AAfAfEA8AAfASAB8QAgAfIA8QAgASEB8gAhAfMA8gAhASIB8wAiAfQA8wAiASMB9AAkAfYA9QAkASUB9gAlAfcA9gAlASYB9wAmAfgA9wAmAScB+AAnAfkA+AAnASgB+QAoAfoA+QAoASkB+gApAfsA+gApASoB+wAqAfwA+wAqASsB/AArAf0A/AArASwB/QAsAf4A/QAsAS0B/gAtAf8A/gAtAS4B/wAuAQAB/wAuAS8BAAEvAQEBAAEvATABAQEwAQIBAQEwATEBAgExAQMBAgExATIBAwEzATQBBAE0AQUBBAE0ATUBBQE1AQYBBQE1ATYBBgE3ATgBBwE5ARMBEgE5AToBEwE6ARQBEwE6ATsBFAE7ARUBFAE7ATwBFQE8ARYBFQE8AT0BFgE9ARcBFgE9AT4BFwE+ARgBFwE+AT8BGAE/ARkBGAE/AUABGQFAARoBGQFAAUEBGgFBARsBGgFBAUIBGwFCARwBGwFCAUMBHAFDAR0BHAFDAUQBHQFEAR4BHQFEAUUBHgFFAR8BHgFFAUYBHwFGASABHwFGAUcBIAFHASEBIAFHAUgBIQFIASIBIQFIAUkBIgFJASMBIgFJAUoBIwFLASUBJAFLAUwBJQFMASYBJQFMAU0BJgFNAScBJgFNAU4BJwFOASgBJwFOAU8BKAFPASkBKAFPAVABKQFQASoBKQFQAVEBKgFRASsBKgFRAVIBKwFSASwBKwFSAVMBLAFTAS0BLAFTAVQBLQFUAS4BLQFUAVUBLgFVAS8BLgFVAVYBLwFWATABLwFWAVcBMAFXATEBMAFXAVgBMQFYATIBMQFYAVkBMgFZATMBMgFZAVoBMwFaATQBMwFaAVsBNAFbATUBNAFbAVwBNQFcATYBNQFcAV0BNgFdATcBNgFdAV4BNwFeATgBNwFfAT0BPAFfAWABPQFgAT4BPQFgAWEBPgFhAT8BPgFhAWIBPwFiAUABPwFiAWMBQAFjAUEBQAFjAWQBQQFkAUIBQQFkAWUBQgFlAUMBQgFlAWYBQwFmAUQBQwFmAWcBRAFnAUUBRAFnAWgBRQFoAUYBRQFoAWkBRgFpAUcBRgFpAWoBRwFqAUgBRwFqAWsBSAFrAUkBSAFrAWwBSQFsAUoBSQFsAW0BSgFuAUwBSwFuAW8BTAFvAU0BTAFvAXABTQFwAU4BTQFwAXEBTgFxAU8BTgFxAXIBTwFyAVABTwFyAXMBUAFzAVEBUAFzAXQBUQF0AVIBUQF0AXUBUgF1AVMBUgF1AXYBUwF2AVQBUwF2AXcBVAF3AVUBVAF3AXgBVQF4AVYBVQF4AXkBVgF5AVcBVgF5AXoBVwF6AVgBVwF6AXsBWAF7AVkBWAF7AXwBWQF8AVoBWQF8AX0BWgF9AVsBWgF+AWEBYAF+AX8BYQF/AWIBYQF/AYABYgGAAWMBYgGAAYEBYwGBAWQBYwGBAYIBZAGCAWUBZAGCAYMBZQGDAWYBZQGDAYQBZgGEAWcBZgGEAYUBZwGFAWgBZwGFAYYBaAGGAWkBaAGGAYcBaQGHAWoBaQGHAYgBagGIAWsBagGIAYkBawGJAWwBawGJAYoBbAGKAW0BbAGKAYsBbQGMAW8BbgGMAY0BbwGNAXABbwGNAY4BcAGOAXEBcAGOAY8BcQGPAXIBcQGPAZABcgGQAXMBcgGQAZEBcwGRAXQBcwGRAZIBdAGSAXUBdAGSAZMBdQGTAXYBdQGUAYUBhAGUAZUBhQGVAYYBhQGVAZYBhgGWAYcBhgGWAZcBhwGXAYgBhwGXAZgBiAGYAYkBiAGYAZkBiQGZAYoBiQGZAZoBigGaAYsBigGaAZsBiwGcAY0BjAGcAZ0BjQGdAY4BjQGdAZ4BjgGeAY8BjgGeAZ8BjwGfAZABjwGfAaABkAGgAZEBkAGgAaEBkQGhAZIBkQGhAaIBkgGiAZMBkgGiAaMBkwGkAZUBlAGkAaUBlQGlAZYBlQGlAaYBlgGmAZcBlgGmAacBlwGnAZgBlwGnAagBmAGoAZkBmAGoAakBmQGpAZoBmQGpAaoBmgGqAZsBmgGqAasBmwGsAZ0BnAGsAa0BnQGtAZ4BnQGtAa4BngGuAZ8BngGuAa8BnwGvAaABnwGvAbABoAGwAaEBoAGwAbEBoQGxAaIBoQGxAbIBogGyAaMBogGyAbMBowG0AaUBpAG0AbUBpQG1AaYBpQG1AbYBpgG2AacBpgG2AbcBpwG3AagBpwG3AbgBqAG4AakBqAG4AbkBqQG5AaoBqQG5AboBqgG6AasBqgG6AbsBqwG8Aa0BrAG8Ab0BrQG9Aa4BrQG9Ab4BrgG+Aa8BrgG+Ab8BrwG/AbABrwG/AcABsAHAAbEBsAHAAcEBsQHBAbIBsQHBAcIBsgHCAbMBsgHDAbYBtQHDAcQBtgHEAbcBtgHEAcUBtwHFAbgBtwHFAcYBuAHGAbkBuAHGAccBuQHHAboBuQHHAcgBugHIAbsBugHIAckBuwHKAb0BvAHKAcsBvQHLAb4BvQHLAcwBvgHMAb8BvgHMAc0BvwHNAcABvwHNAc4BwAHOAcEBwAHOAc8BwQHPAcIBwQHPAdABwgHRAcQBwwHRAdIBxAHSAcUBxAHSAdMBxQHTAcYBxQHTAdQBxgHUAccBxgHUAdUBxwHVAcgBxwHVAdYByAHWAckByAHWAdcByQHYAcsBygHYAdkBywHZAcwBywHZAdoBzAHaAc0BzAHaAdsBzQHbAc4BzQHbAdwBzgHcAc8BzgHcAd0BzwHdAdABzwHeAdMB0gHeAd8B0wHfAdQB0wHfAeAB1AHgAdUB1AHgAeEB1QHhAdYB1QHhAeIB1gHiAdcB1gHiAeMB1wHkAdkB2AHkAeUB2QHlAdoB2QHlAeYB2gHmAdsB2gHmAecB2wHnAdwB2wHnAegB3AHoAd0B3AHpAeAB3wHpAeoB4AHqAeEB4AHqAesB4QHrAeIB4QHrAewB4gHsAeMB4gHsAe0B4wHuAeUB5AHuAe8B5QHvAeYB5QHvAfAB5gHwAecB5gHwAfEB5wHxAegB5wHxAfIB6AHzAeoB6QHzAfQB6gH0AesB6gH0AfUB6wH1AewB6wH1AfYB7AH2Ae0B7AH2AfcB7QH4Ae8B7gH4AfkB7wH5AfAB7wH5AfoB8AH6AfEB8AH6AfsB8QH7AfIB8QH8AfUB9AH8Af0B9QH9AfYB9QH9Af4B9gH+AfcB9gH+Af8B9wEAAvkB+AEAAgEC+QEBAvoB+QEBAgIC+gECAvsB+gECAgMC+wEEAv0B/AEEAgUC/QEFAv4B/QEFAgYC/gEGAv8B/gEGAgcC/wEIAgECAAIIAgkCAQIJAgICAQIJAgoCAgIKAgMCAgIKAgsCAwIMAgYCBQIMAg0CBgINAgcCBgINAg4CBwIPAgkCCAIPAhACCQIQAgoCCQIQAhECCgIRAgsCCgISAg0CDAISAhMCDQITAg4CDQITAhQCDgIVAhACDwIVAhYCEAIWAhECEAIWAhcCEQIYAhMCEgIYAhkCEwIZAhQCEwIZAhoCFAIbAgAAAQAbAgEAAgAbAgIAAwAbAgMABAAbAgQABQAbAgUABgAbAgYABwAbAgcACAAbAggACQAbAgkACgAbAgoACwAbAgsADAAbAgwADQAbAg0ADgAbAg4ADwAbAg8AEAAbAhAAEQAbAhEAEgAbAhIAEwAbAhMAFAAbAhQAFQAbAhUAFgAbAhYAFwAbAhcAGAAbAhgAGQAbAhkAGgAbAhoAGwAbAhsAHAAbAhwAHQAbAh0AHgAbAh4AHwAbAh8AIAAbAiAAIQAbAiEAIgAbAiIAIwAbAiMAJAAbAiQAJQAbAiUAJgAbAiYAJwAbAicAKAAbAigAKQAbAikAKgAbAioAKwAbAisALAAbAiwALQAbAi0ALgAbAi4ALwAbAi8AMAAcAh0CNQIdAjYCNQIdAh4CNgIeAjcCNgIeAh8CNwIfAjgCNwIfAiACOAIgAjkCOAIgAiECOQIhAjoCOQIhAiICOgIiAjsCOgIiAiMCOwIjAjwCOwIjAiQCPAIkAj0CPAIkAiUCPQIlAj4CPQIlAiYCPgImAj8CPgImAicCPwInAkACPwInAigCQAIoAkECQAIoAikCQQIpAkICQQIpAioCQgIqAkMCQgIqAisCQwIrAkQCQwIrAiwCRAIsAkUCRAIsAi0CRQItAkYCRQItAi4CRgIuAkcCRgIuAi8CRwIvAkgCRwIvAjACSAIwAkkCSAIwAjECSQIxAkoCSQIxAjICSgIyAksCSgIyAjMCSwIzAkwCSwIzAjQCTAI0Ak0CTAI1AjYCTgI2Ak8CTgI2AjcCTwI3AlACTwI3AjgCUAI4AlECUAI4AjkCUQI5AlICUQI5AjoCUgI6AlMCUgI6AjsCUwI7AlQCUwI7AjwCVAI8AlUCVAI8Aj0CVQI9AlYCVQI9Aj4CVgI+AlcCVgI+Aj8CVwI/AlgCVwI/AkACWAJAAlkCWAJAAkECWQJBAloCWQJBAkICWgJCAlsCWgJCAkMCWwJDAlwCWwJDAkQCXAJEAl0CXAJEAkUCXQJFAl4CXQJFAkYCXgJGAl8CXgJGAkcCXwJHAmACXwJHAkgCYAJIAmECYAJIAkkCYQJJAmICYQJJAkoCYgJKAmMCYgJKAksCYwJLAmQCYwJLAkwCZAJMAmUCZAJMAk0CZQJNAmYCZQJOAk8CZwJPAmgCZwJPAlACaAJQAmkCaAJQAlECaQJRAmoCaQJRAlICagJSAmsCagJSAlMCawJTAmwCawJTAlQCbAJUAm0CbAJUAlUCbQJVAm4CbQJVAlYCbgJWAm8CbgJWAlcCbwJXAnACbwJXAlgCcAJYAnECcAJYAlkCcQJZAnICcQJZAloCcgJaAnMCcgJaAlsCcwJbAnQCcwJbAlwCdAJcAnUCdAJcAl0CdQJdAnYCdQJdAl4CdgJeAncCdgJeAl8CdwJfAngCdwJfAmACeAJgAnkCeAJgAmECeQJhAnoCeQJhAmICegJiAnsCegJiAmMCewJjAnwCewJjAmQCfAJkAn0CfAJkAmUCfQJlAn4CfQJlAmYCfgJmAn8CfgJnAmgCgAJoAoECgAJoAmkCgQJpAoICgQJpAmoCggJqAoMCggJqAmsCgwJrAoQCgwJrAmwChAJsAoUChAJsAm0ChQJtAoYChQJtAm4ChgJuAocChgJuAm8ChwJvAogChwJvAnACiAJwAokCiAJwAnECiQJxAooCiQJxAnICigJyAosCigJyAnMCiwJzAowCiwJzAnQCjAJ0Ao0CjAJ0AnUCjQJ1Ao4CjQJ1AnYCjgJ2Ao8CjgJ2AncCjwJ3ApACjwJ3AngCkAJ4ApECkAJ4AnkCkQJ5ApICkQJ5AnoCkgJ6ApMCkgJ6AnsCkwJ7ApQCkwJ7AnwClAJ8ApUClAJ8An0ClQJ9ApYClQJ9An4ClgJ+ApcClgJ+An8ClwJ/ApgClwKAAoECmQKBApoCmQKBAoICmgKCApsCmgKCAoMCmwKDApwCmwKDAoQCnAKEAp0CnAKEAoUCnQKFAp4CnQKFAoYCngKGAp8CngKGAocCnwKHAqACnwKHAogCoAKIAqECoAKIAokCoQKJAqICoQKJAooCogKKAqMCogKKAosCowKLAqQCowKLAowCpAKMAqUCpAKMAo0CpQKNAqYCpQKNAo4CpgKOAqcCpgKOAo8CpwKPAqgCpwKPApACqAKQAqkCqAKQApECqQKRAqoCqQKRApICqgKSAqsCqgKSApMCqwKTAqwCqwKTApQCrAKUAq0CrAKUApUCrQKVAq4CrQKVApYCrgKWAq8CrgKWApcCrwKXArACrwKXApgCsAKYArECsAKZApoCsgKaArMCsgKaApsCswKbArQCswKbApwCtAKcArUCtAKcAp0CtQKdArYCtQKdAp4CtgKeArcCtgKeAp8CtwKfArgCtwKfAqACuAKgArkCuAKgAqECuQKhAroCuQKhAqICugKiArsCugKiAqMCuwKjArwCuwKjAqQCvAKkAr0CvAKkAqUCvQKlAr4CvQKlAqYCvgKmAr8CvgKmAqcCvwKnAsACvwKnAqgCwAKoAsECwAKoAqkCwQKpAsICwQKpAqoCwgKqAsMCwgKqAqsCwwKrAsQCwwKrAqwCxAKsAsUCxAKsAq0CxQKtAsYCxQKtAq4CxgKuAscCxgKuAq8CxwKvAsgCxwKvArACyAKwAskCyAKwArECyQKxAsoCyQKyArMCywKzAswCywKzArQCzAK0As0CzAK0ArUCzQK1As4CzQK1ArYCzgK2As8CzgK2ArcCzwK3AtACzwK3ArgC0AK4AtEC0AK4ArkC0QK5AtIC0QK5AroC0gK6AtMC0gK6ArsC0wK7AtQC0wK7ArwC1AK8AtUC1AK8Ar0C1QK9AtYC1QK9Ar4C1gK+AtcC1gK+Ar8C1wK/AtgC1wK/AsAC2ALAAtkC2ALAAsEC2QLBAtoC2QLBAsIC2gLCAtsC2gLCAsMC2wLDAtwC2wLDAsQC3ALEAt0C3ALEAsUC3QLFAt4C3QLFAsYC3gLGAt8C3gLGAscC3wLHAuAC3wLHAsgC4ALIAuEC4ALIAskC4QLJAuIC4QLJAsoC4gLKAuMC4gLLAswC5ALMAuUC5ALMAs0C5QLNAuYC5QLNAs4C5gLOAucC5gLOAs8C5wLPAugC5wLPAtAC6ALQAukC6ALQAtEC6QLRAuoC6QLRAtIC6gLSAusC6gLSAtMC6wLTAuwC6wLTAtQC7ALUAu0C7ALUAtUC7QLVAu4C7QLVAtYC7gLWAu8C7gLWAtcC7wLXAvAC7wLXAtgC8ALYAvEC8ALYAtkC8QLZAvIC8QLZAtoC8gLaAvMC8gLaAtsC8wLbAvQC8wLbAtwC9ALcAvUC9ALcAt0C9QLdAvYC9QLdAt4C9gLeAvcC9gLeAt8C9wLfAvgC9wLfAuAC+ALgAvkC+ALgAuEC+QLhAvoC+QLhAuIC+gLiAvsC+gLiAuMC+wLjAvwC+wIWA/4C/QIWAxcD/gIXA/8C/gIXAxgD/wIYAwAD/wIYAxkDAAMZAwEDAAMZAxoDAQMaAwIDAQMaAxsDAgMbAwMDAgMbAxwDAwMcAwQDAwMcAx0DBAMdAwUDBAMdAx4DBQMeAwYDBQMeAx8DBgMfAwcDBgMfAyADBwMgAwgDBwMgAyEDCAMhAwkDCAMhAyIDCQMiAwoDCQMiAyMDCgMjAwsDCgMjAyQDCwMkAwwDCwMkAyUDDAMlAw0DDAMlAyYDDQMmAw4DDQMmAycDDgMnAw8DDgMnAygDDwMoAxADDwMoAykDEAMpAxEDEAMpAyoDEQMqAxIDEQMqAysDEgMrAxMDEgMrAywDEwMsAxQDEwMsAy0DFAMtAxUDFAMtAy4DFQMvAxcDFgMvAzADFwMwAxgDFwMwAzEDGAMxAxkDGAMxAzIDGQMyAxoDGQMyAzMDGgMzAxsDGgMzAzQDGwM0AxwDGwM0AzUDHAM1Ax0DHAM1AzYDHQM2Ax4DHQM2AzcDHgM3Ax8DHgM3AzgDHwM4AyADHwM4AzkDIAM5AyEDIAM5AzoDIQM6AyIDIQM6AzsDIgM7AyMDIgM7AzwDIwM8AyQDIwM8Az0DJAM9AyUDJAM9Az4DJQM+AyYDJQM+Az8DJgM/AycDJgM/A0ADJwNAAygDJwNAA0EDKANBAykDKANBA0IDKQNCAyoDKQNCA0MDKgNDAysDKgNDA0QDKwNEAywDKwNEA0UDLANFAy0DLANFA0YDLQNGAy4DLQNGA0cDLgNIAzADLwNIA0kDMANJAzEDMANJA0oDMQNKAzIDMQNKA0sDMgNLAzMDMgNLA0wDMwNMAzQDMwNMA00DNANNAzUDNANNA04DNQNOAzYDNQNOA08DNgNPAzcDNgNPA1ADNwNQAzgDNwNQA1EDOANRAzkDOANRA1IDOQNSAzoDOQNSA1MDOgNTAzsDOgNTA1QDOwNUAzwDOwNUA1UDPANVAz0DPANVA1YDPQNWAz4DPQNWA1cDPgNXAz8DPgNXA1gDPwNYA0ADPwNYA1kDQANZA0EDQANZA1oDQQNaA0IDQQNaA1sDQgNbA0MDQgNbA1wDQwNcA0QDQwNcA10DRANdA0UDRANdA14DRQNeA0YDRQNeA18DRgNfA0cDRgNfA2ADRwNhA0kDSANhA2IDSQNiA0oDSQNiA2MDSgNjA0sDSgNjA2QDSwNkA0wDSwNkA2UDTANlA00DTANlA2YDTQNmA04DTQNmA2cDTgNnA08DTgNnA2gDTwNoA1ADTwNoA2kDUANpA1EDUANpA2oDUQNqA1IDUQNqA2sDUgNrA1MDUgNrA2wDUwNsA1QDUwNsA20DVANtA1UDVANtA24DVQNuA1YDVQNuA28DVgNvA1cDVgNvA3ADVwNwA1gDVwNwA3EDWANxA1kDWANxA3IDWQNyA1oDWQNyA3MDWgNzA1sDWgNzA3QDWwN0A1wDWwN0A3UDXAN1A10DXAN1A3YDXQN2A14DXQN2A3cDXgN3A18DXgN3A3gDXwN4A2ADXwN4A3kDYAN6A2IDYQN6A3sDYgN7A2MDYgN7A3wDYwN8A2QDYwN8A30DZAN9A2UDZAN9A34DZQN+A2YDZQN+A38DZgN/A2cDZgN/A4ADZwOAA2gDZwOAA4EDaAOBA2kDaAOBA4IDaQOCA2oDaQOCA4MDagODA2sDagODA4QDawOEA2wDawOEA4UDbAOFA20DbAOFA4YDbQOGA24DbQOGA4cDbgOHA28DbgOHA4gDbwOIA3ADbwOIA4kDcAOJA3EDcAOJA4oDcQOKA3IDcQOKA4sDcgOLA3MDcgOLA4wDcwOMA3QDcwOMA40DdAONA3UDdAONA44DdQOOA3YDdQOOA48DdgOPA3cDdgOPA5ADdwOQA3gDdwOQA5EDeAORA3kDeAORA5IDeQOTA3sDegOTA5QDewOUA3wDewOUA5UDfAOVA30DfAOVA5YDfQOWA34DfQOWA5cDfgOXA38DfgOXA5gDfwOYA4ADfwOYA5kDgAOZA4EDgAOZA5oDgQOaA4IDgQOaA5sDggObA4MDggObA5wDgwOcA4QDgwOcA50DhAOdA4UDhAOdA54DhQOeA4YDhQOeA58DhgOfA4cDhgOfA6ADhwOgA4gDhwOgA6EDiAOhA4kDiAOhA6IDiQOiA4oDiQOiA6MDigOjA4sDigOjA6QDiwOkA4wDiwOkA6UDjAOlA40DjAOlA6YDjQOmA44DjQOmA6cDjgOnA48DjgOnA6gDjwOoA5ADjwOoA6kDkAOpA5EDkAOpA6oDkQOqA5IDkQOqA6sDkgOsA5QDkwOsA60DlAOtA5UDlAOtA64DlQOuA5YDlQOuA68DlgOvA5cDlgOvA7ADlwOwA5gDlwOwA7EDmAOxA5kDmAOxA7IDmQOyA5oDmQOyA7MDmgOzA5sDmgOzA7QDmwO0A5wDmwO0A7UDnAO1A50DnAO1A7YDnQO2A54DnQO2A7cDngO3A58DngO3A7gDnwO4A6ADnwO4A7kDoAO5A6EDoAO5A7oDoQO6A6IDoQO6A7sDogO7A6MDogO7A7wDowO8A6QDowO8A70DpAO9A6UDpAO9A74DpQO+A6YDpQO+A78DpgO/A6cDpgO/A8ADpwPAA6gDpwPAA8EDqAPBA6kDqAPBA8IDqQPCA6oDqQPCA8MDqgPDA6sDqgPDA8QDqwPFA60DrAPFA8YDrQPGA64DrQPGA8cDrgPHA68DrgPHA8gDrwPIA7ADrwPIA8kDsAPJA7EDsAPJA8oDsQPKA7IDsQPKA8sDsgPLA7MDsgPLA8wDswPMA7QDswPMA80DtAPNA7UDtAPNA84DtQPOA7YDtQPOA88DtgPPA7cDtgPPA9ADtwPQA7gDtwPQA9EDuAPRA7kDuAPRA9IDuQPSA7oDuQPSA9MDugPTA7sDugPTA9QDuwPUA7wDuwPUA9UDvAPVA70DvAPVA9YDvQPWA74DvQPWA9cDvgPXA78DvgPXA9gDvwPYA8ADvwPYA9kDwAPZA8EDwAPZA9oDwQPaA8IDwQPaA9sDwgPbA8MDwgPbA9wDwwPcA8QDwwPcA90DxAMdAhwC/QIeAh0C/gIfAh4C/wIgAh8CAAMhAiACAQMiAiECAgMjAiICAwMkAiMCBAMlAiQCBQMmAiUCBgMnAiYCBwMoAicCCAMpAigCCQMqAikCCgMrAioCCwMsAisCDAMtAiwCDQMuAi0CDgMvAi4CDwMwAi8CEAMxAjACEQMyAjECEgMzAjICEwM0AjMCFANNAjQCFQNmAk0CLgN/AmYCRwOYAn8CYAOxApgCeQPKArECkgPjAsoCqwP8AuMCxAP7AvwC3QP6AvsC3AP5AvoC2wP4AvkC2gP3AvgC2QP2AvcC2AP1AvYC1wP0AvUC1gPzAvQC1QPyAvMC1APxAvIC0wPwAvEC0gPvAvAC0QPuAu8C0APtAu4CzwPsAu0CzgPrAuwCzQPqAusCzAPpAuoCywPoAukCygPnAugCyQPmAucCyAPlAuYCxwPkAuUCxgPLAuQCxQOyAssCrAOZArICkwOAApkCegNnAoACYQNOAmcCSAM1Ak4CLwMcAjUCFgMdAv0C/gIeAv4C/wIfAv8CAAMgAgADAQMhAgEDAgMiAgIDAwMjAgMDBAMkAgQDBQMlAgUDBgMmAgYDBwMnAgcDCAMoAggDCQMpAgkDCgMqAgoDCwMrAgsDDAMsAgwDDQMtAg0DDgMuAg4DDwMvAg8DEAMwAhADEQMxAhEDEgMyAhIDEwMzAhMDFAM0AhQDFQNNAhUDLgNmAi4DRwN/AkcDYAOYAmADeQOxAnkDkgPKApIDqwPjAqsDxAP8AsQD3QP7At0D3AP6AtwD2wP5AtsD2gP4AtoD2QP3AtkD2AP2AtgD1wP1AtcD1gP0AtYD1QPzAtUD1APyAtQD0wPxAtMD0gPwAtID0QPvAtED0APuAtADzwPtAs8DzgPsAs4DzQPrAs0DzAPqAswDywPpAssDygPoAsoDyQPnAskDyAPmAsgDxwPlAscDxgPkAsYDxQPLAsUDrAOyAqwDkwOZApMDegOAAnoDYQNnAmEDSANOAkgDLwM1Ai8DFgMcAhYD/QLhA98D3gPhA+ID3wPiA+AD3wPiA+MD4APjA94D4APjA+ED3gPkA+ID4QPkA+UD4gPlA+MD4gPlA+YD4wPmA+ED4wPmA+QD4QPnA+UD5APnA+gD5QPoA+YD5QPoA+kD5gPpA+QD5gPpA+cD5APqA+gD5wPqA+sD6APrA+kD6APrA+wD6QPsA+cD6QPsA+oD5wPtA94D3wPtA98D4APtA+AD3gPuA+sD6gPuA+wD6wPuA+oD7APyA/AD7wPyA/MD8APzA/ED8APzA/QD8QP0A+8D8QP0A/ID7wP1A/MD8gP1A/YD8wP2A/QD8wP2A/cD9AP3A/ID9AP3A/UD8gP4A/YD9QP4A/kD9gP5A/cD9gP5A/oD9wP6A/UD9wP6A/gD9QP7A/kD+AP7A/wD+QP8A/oD+QP8A/0D+gP9A/gD+gP9A/sD+AP+A+8D8AP+A/AD8QP+A/ED7wP/A/wD+wP/A/0D/AP/A/sD/QMDBAEEAAQDBAQEAQQEBAIEAQQEBAUEAgQFBAAEAgQFBAMEAAQGBAQEAwQGBAcEBAQHBAUEBAQHBAgEBQQIBAMEBQQIBAYEAwQJBAcEBgQJBAoEBwQKBAgEBwQKBAsECAQLBAYECAQLBAkEBgQMBAoECQQMBA0ECgQNBAsECgQNBA4ECwQOBAkECwQOBAwECQQPBAAEAQQPBAEEAgQPBAIEAAQQBA0EDAQQBA4EDQQQBAwEDgQUBBIEEQQUBBUEEgQVBBMEEgQVBBYEEwQWBBEEEwQWBBQEEQQXBBUEFAQXBBgEFQQYBBYEFQQYBBkEFgQZBBQEFgQZBBcEFAQaBBgEFwQaBBsEGAQbBBkEGAQbBBwEGQQcBBcEGQQcBBoEFwQdBBsEGgQdBB4EGwQeBBwEGwQeBB8EHAQfBBoEHAQfBB0EGgQgBBEEEgQgBBIEEwQgBBMEEQQhBB4EHQQhBB8EHgQhBB0EHwQlBCMEIgQlBCYEIwQmBCQEIwQmBCcEJAQnBCIEJAQnBCUEIgQoBCYEJQQoBCkEJgQpBCcEJgQpBCoEJwQqBCUEJwQqBCgEJQQrBCkEKAQrBCwEKQQsBCoEKQQsBC0EKgQtBCgEKgQtBCsEKAQuBCwEKwQuBC8ELAQvBC0ELAQvBDAELQQwBCsELQQwBC4EKwQxBCIEIwQxBCMEJAQxBCQEIgQyBC8ELgQyBDAELwQyBC4EMAQ2BDQEMwQ2BDcENAQ3BDUENAQ3BDgENQQ4BDMENQQ4BDYEMwQ5BDcENgQ5BDoENwQ6BDgENwQ6BDsEOAQ7BDYEOAQ7BDkENgQ8BDoEOQQ8BD0EOgQ9BDsEOgQ9BD4EOwQ+BDkEOwQ+BDwEOQQ/BD0EPAQ/BEAEPQRABD4EPQRABEEEPgRBBDwEPgRBBD8EPARCBDMENARCBDQENQRCBDUEMwRDBEAEPwRDBEEEQARDBD8EQQRHBEUERARHBEgERQRIBEYERQRIBEkERgRJBEQERgRJBEcERARKBEgERwRKBEsESARLBEkESARLBEwESQRMBEcESQRMBEoERwRNBEsESgRNBE4ESwROBEwESwROBE8ETARPBEoETARPBE0ESgRQBE4ETQRQBFEETgRRBE8ETgRRBFIETwRSBE0ETwRSBFAETQRTBEQERQRTBEUERgRTBEYERARUBFEEUARUBFIEUQRUBFAEUgRYBFYEVQRYBFkEVgRZBFcEVgRZBFoEVwRaBFUEVwRaBFgEVQRbBFkEWARbBFwEWQRcBFoEWQRcBF0EWgRdBFgEWgRdBFsEWAReBFwEWwReBF8EXARfBF0EXARfBGAEXQRgBFsEXQRgBF4EWwRhBF8EXgRhBGIEXwRiBGAEXwRiBGMEYARjBF4EYARjBGEEXgRkBFUEVgRkBFYEVwRkBFcEVQRlBGIEYQRlBGMEYgRlBGEEYwRpBGcEZgRpBGoEZwRqBGgEZwRqBGsEaARrBGYEaARrBGkEZgRsBGoEaQRsBG0EagRtBGsEagRtBG4EawRuBGkEawRuBGwEaQRvBG0EbARvBHAEbQRwBG4EbQRwBHEEbgRxBGwEbgRxBG8EbARyBHAEbwRyBHMEcARzBHEEcARzBHQEcQR0BG8EcQR0BHIEbwR1BGYEZwR1BGcEaAR1BGgEZgR2BHMEcgR2BHQEcwR2BHIEdAR6BHgEdwR6BHsEeAR7BHkEeAR7BHwEeQR8BHcEeQR8BHoEdwR9BHsEegR9BH4EewR+BHwEewR+BH8EfAR/BHoEfAR/BH0EegSABH4EfQSABIEEfgSBBH8EfgSBBIIEfwSCBH0EfwSCBIAEfQSDBIEEgASDBIQEgQSEBIIEgQSEBIUEggSFBIAEggSFBIMEgASGBHcEeASGBHgEeQSGBHkEdwSHBIQEgwSHBIUEhASHBIMEhQSLBIkEiASLBIwEiQSMBIoEiQSMBI0EigSNBIgEigSNBIsEiASOBIwEiwSOBI8EjASPBI0EjASPBJAEjQSQBIsEjQSQBI4EiwSRBI8EjgSRBJIEjwSSBJAEjwSSBJMEkASTBI4EkASTBJEEjgSUBJIEkQSUBJUEkgSVBJMEkgSVBJYEkwSWBJEEkwSWBJQEkQSXBIgEiQSXBIkEigSXBIoEiASYBJUElASYBJYElQSYBJQElgScBJoEmQScBJ0EmgSdBJsEmgSdBJ4EmwSeBJkEmwSeBJwEmQSfBJ0EnASfBKAEnQSgBJ4EnQSgBKEEngShBJwEngShBJ8EnASiBKAEnwSiBKMEoASjBKEEoASjBKQEoQSkBJ8EoQSkBKIEnwSlBKMEogSlBKYEowSmBKQEowSmBKcEpASnBKIEpASnBKUEogSoBJkEmgSoBJoEmwSoBJsEmQSpBKYEpQSpBKcEpgSpBKUEpwStBKsEqgStBK4EqwSuBKwEqwSuBK8ErASvBKoErASvBK0EqgSwBK4ErQSwBLEErgSxBK8ErgSxBLIErwSyBK0ErwSyBLAErQSzBLEEsASzBLQEsQS0BLIEsQS0BLUEsgS1BLAEsgS1BLMEsAS2BLQEswS2BLcEtAS3BLUEtAS3BLgEtQS4BLMEtQS4BLYEswS5BKoEqwS5BKsErAS5BKwEqgS6BLcEtgS6BLgEtwS6BLYEuAS+BLwEuwS+BL8EvAS/BL0EvAS/BMAEvQTABLsEvQTABL4EuwTBBL8EvgTBBMIEvwTCBMAEvwTCBMMEwATDBL4EwATDBMEEvgTEBMIEwQTEBMUEwgTFBMMEwgTFBMYEwwTGBMEEwwTGBMQEwQTHBMUExATHBMgExQTIBMYExQTIBMkExgTJBMQExgTJBMcExATKBLsEvATKBLwEvQTKBL0EuwTLBMgExwTLBMkEyATLBMcEyQTPBM0EzATPBNAEzQTQBM4EzQTQBNEEzgTRBMwEzgTRBM8EzATSBNAEzwTSBNME0ATTBNEE0ATTBNQE0QTUBM8E0QTUBNIEzwTVBNME0gTVBNYE0wTWBNQE0wTWBNcE1ATXBNIE1ATXBNUE0gTYBNYE1QTYBNkE1gTZBNcE1gTZBNoE1wTaBNUE1wTaBNgE1QTbBMwEzQTbBM0EzgTbBM4EzATcBNkE2ATcBNoE2QTcBNgE2gTgBN4E3QTgBOEE3gThBN8E3gThBOIE3wTiBN0E3wTiBOAE3QTjBOEE4ATjBOQE4QTkBOIE4QTkBOUE4gTlBOAE4gTlBOME4ATmBOQE4wTmBOcE5ATnBOUE5ATnBOgE5QToBOME5QToBOYE4wTpBOcE5gTpBOoE5wTqBOgE5wTqBOsE6ATrBOYE6ATrBOkE5gTsBN0E3gTsBN4E3wTsBN8E3QTtBOoE6QTtBOsE6gTtBOkE6wTxBO8E7gTxBPIE7wTyBPAE7wTyBPME8ATzBO4E8ATzBPEE7gT0BPIE8QT0BPUE8gT1BPME8gT1BPYE8wT2BPEE8wT2BPQE8QT3BPUE9AT3BPgE9QT4BPYE9QT4BPkE9gT5BPQE9gT5BPcE9AT6BPgE9wT6BPsE+AT7BPkE+AT7BPwE+QT8BPcE+QT8BPoE9wT9BO4E7wT9BO8E8AT9BPAE7gT+BPsE+gT+BPwE+wT+BPoE/AQCBQAF/wQCBQMFAAUDBQEFAAUDBQQFAQUEBf8EAQUEBQIF/wQFBQMFAgUFBQYFAwUGBQQFAwUGBQcFBAUHBQIFBAUHBQUFAgUIBQYFBQUIBQkFBgUJBQcFBgUJBQoFBwUKBQUFBwUKBQgFBQULBQkFCAULBQwFCQUMBQoFCQUMBQ0FCgUNBQgFCgUNBQsFCAUOBf8EAAUOBQAFAQUOBQEF/wQPBQwFCwUPBQ0FDAUPBQsFDQUTBREFEAUTBRQFEQUUBRIFEQUUBRUFEgUVBRAFEgUVBRMFEAUWBRQFEwUWBRcFFAUXBRUFFAUXBRgFFQUYBRMFFQUYBRYFEwUZBRcFFgUZBRoFFwUaBRgFFwUaBRsFGAUbBRYFGAUbBRkFFgUcBRoFGQUcBR0FGgUdBRsFGgUdBR4FGwUeBRkFGwUeBRwFGQUfBRAFEQUfBREFEgUfBRIFEAUgBR0FHAUgBR4FHQUgBRwFHgUkBSIFIQUkBSUFIgUlBSMFIgUlBSYFIwUmBSEFIwUmBSQFIQUnBSUFJAUnBSgFJQUoBSYFJQUoBSkFJgUpBSQFJgUpBScFJAUqBSgFJwUqBSsFKAUrBSkFKAUrBSwFKQUsBScFKQUsBSoFJwUtBSsFKgUtBS4FKwUuBSwFKwUuBS8FLAUvBSoFLAUvBS0FKgUwBSEFIgUwBSIFIwUwBSMFIQUxBS4FLQUxBS8FLgUxBS0FLwU1BTMFMgU1BTYFMwU2BTQFMwU2BTcFNAU3BTIFNAU3BTUFMgU4BTYFNQU4BTkFNgU5BTcFNgU5BToFNwU6BTUFNwU6BTgFNQU7BTkFOAU7BTwFOQU8BToFOQU8BT0FOgU9BTgFOgU9BTsFOAU+BTwFOwU+BT8FPAU/BT0FPAU/BUAFPQVABTsFPQVABT4FOwVBBTIFMwVBBTMFNAVBBTQFMgVCBT8FPgVCBUAFPwVCBT4FQAVJBUQFQwVJBUoFRAVKBUUFRAVKBUsFRQVLBUYFRQVLBUwFRgVMBUcFRgVMBU0FRwVNBUgFRwVNBU4FSAVOBUMFSAVOBUkFQwVPBUoFSQVPBVAFSgVQBUsFSgVQBVEFSwVRBUwFSwVRBVIFTAVSBU0FTAVSBVMFTQVTBU4FTQVTBVQFTgVUBUkFTgVUBU8FSQVVBVAFTwVVBVYFUAVWBVEFUAVWBVcFUQVXBVIFUQVXBVgFUgVYBVMFUgVYBVkFUwVZBVQFUwVZBVoFVAVaBU8FVAVaBVUFTwVbBVYFVQVbBVwFVgVcBVcFVgVcBV0FVwVdBVgFVwVdBV4FWAVeBVkFWAVeBV8FWQVfBVoFWQVfBWAFWgVgBVUFWgVgBVsFVQVhBVwFWwVhBWIFXAViBV0FXAViBWMFXQVjBV4FXQVjBWQFXgVkBV8FXgVkBWUFXwVlBWAFXwVlBWYFYAVmBVsFYAVmBWEFWwVnBWIFYQVnBWgFYgVoBWMFYgVoBWkFYwVpBWQFYwVpBWoFZAVqBWUFZAVqBWsFZQVrBWYFZQVrBWwFZgVsBWEFZgVsBWcFYQVtBWgFZwVtBW4FaAVuBWkFaAVuBW8FaQVvBWoFaQVvBXAFagVwBWsFagVwBXEFawVxBWwFawVxBXIFbAVyBWcFbAVyBW0FZwVzBUMFRAVzBUQFRQVzBUUFRgVzBUYFRwVzBUcFSAVzBUgFQwV0BW4FbQV0BW8FbgV0BXAFbwV0BXEFcAV0BXIFcQV0BW0FcgV4BXYFdQV4BXkFdgV5BXcFdgV5BXoFdwV6BXUFdwV6BXgFdQV7BXkFeAV7BXwFeQV8BXoFeQV8BX0FegV9BXgFegV9BXsFeAV+BXwFewV+BX8FfAV/BX0FfAV/BYAFfQWABXsFfQWABX4FewWBBX8FfgWBBYIFfwWCBYAFfwWCBYMFgAWDBX4FgAWDBYEFfgWEBXUFdgWEBXYFdwWEBXcFdQWFBYIFgQWFBYMFggWFBYEFgwWJBYcFhgWJBYoFhwWKBYgFhwWKBYsFiAWLBYYFiAWLBYkFhgWMBYoFiQWMBY0FigWNBYsFigWNBY4FiwWOBYkFiwWOBYwFiQWPBY0FjAWPBZAFjQWQBY4FjQWQBZEFjgWRBYwFjgWRBY8FjAWSBZAFjwWSBZMFkAWTBZEFkAWTBZQFkQWUBY8FkQWUBZIFjwWVBYYFhwWVBYcFiAWVBYgFhgWWBZMFkgWWBZQFkwWWBZIFlAWdBZgFlwWdBZ4FmAWeBZkFmAWeBZ8FmQWfBZoFmQWfBaAFmgWgBZsFmgWgBaEFmwWhBZwFmwWhBaIFnAWiBZcFnAWiBZ0FlwWjBZ4FnQWjBaQFngWkBZ8FngWkBaUFnwWlBaAFnwWlBaYFoAWmBaEFoAWmBacFoQWnBaIFoQWnBagFogWoBZ0FogWoBaMFnQWpBaQFowWpBaoFpAWqBaUFpAWqBasFpQWrBaYFpQWrBawFpgWsBacFpgWsBa0FpwWtBagFpwWtBa4FqAWuBaMFqAWuBakFowWvBaoFqQWvBbAFqgWwBasFqgWwBbEFqwWxBawFqwWxBbIFrAWyBa0FrAWyBbMFrQWzBa4FrQWzBbQFrgW0BakFrgW0Ba8FqQW1BbAFrwW1BbYFsAW2BbEFsAW2BbcFsQW3BbIFsQW3BbgFsgW4BbMFsgW4BbkFswW5BbQFswW5BboFtAW6Ba8FtAW6BbUFrwW7BbYFtQW7BbwFtgW8BbcFtgW8Bb0FtwW9BbgFtwW9Bb4FuAW+BbkFuAW+Bb8FuQW/BboFuQW/BcAFugXABbUFugXABbsFtQXBBbwFuwXBBcIFvAXCBb0FvAXCBcMFvQXDBb4FvQXDBcQFvgXEBb8FvgXEBcUFvwXFBcAFvwXFBcYFwAXGBbsFwAXGBcEFuwXHBZcFmAXHBZgFmQXHBZkFmgXHBZoFmwXHBZsFnAXHBZwFlwXIBcIFwQXIBcMFwgXIBcQFwwXIBcUFxAXIBcYFxQXIBcEFxgXMBcoFyQXMBc0FygXNBcsFygXNBc4FywXOBckFywXOBcwFyQXPBc0FzAXPBdAFzQXQBc4FzQXQBdEFzgXRBcwFzgXRBc8FzAXSBdAFzwXSBdMF0AXTBdEF0AXTBdQF0QXUBc8F0QXUBdIFzwXVBdMF0gXVBdYF0wXWBdQF0wXWBdcF1AXXBdIF1AXXBdUF0gXYBckFygXYBcoFywXYBcsFyQXZBdYF1QXZBdcF1gXZBdUF1wXdBdsF2gXdBd4F2wXeBdwF2wXeBd8F3AXfBdoF3AXfBd0F2gXgBd4F3QXgBeEF3gXhBd8F3gXhBeIF3wXiBd0F3wXiBeAF3QXjBeEF4AXjBeQF4QXkBeIF4QXkBeUF4gXlBeAF4gXlBeMF4AXmBeQF4wXmBecF5AXnBeUF5AXnBegF5QXoBeMF5QXoBeYF4wXpBdoF2wXpBdsF3AXpBdwF2gXqBecF5gXqBegF5wXqBeYF6AXxBewF6wXxBfIF7AXyBe0F7AXyBfMF7QXzBe4F7QXzBfQF7gX0Be8F7gX0BfUF7wX1BfAF7wX1BfYF8AX2BesF8AX2BfEF6wX3BfIF8QX3BfgF8gX4BfMF8gX4BfkF8wX5BfQF8wX5BfoF9AX6BfUF9AX6BfsF9QX7BfYF9QX7BfwF9gX8BfEF9gX8BfcF8QX9BfgF9wX9Bf4F+AX+BfkF+AX+Bf8F+QX/BfoF+QX/BQAG+gUABvsF+gUABgEG+wUBBvwF+wUBBgIG/AUCBvcF/AUCBv0F9wUDBv4F/QUDBgQG/gUEBv8F/gUEBgUG/wUFBgAG/wUFBgYGAAYGBgEGAAYGBgcGAQYHBgIGAQYHBggGAgYIBv0FAgYIBgMG/QUJBgQGAwYJBgoGBAYKBgUGBAYKBgsGBQYLBgYGBQYLBgwGBgYMBgcGBgYMBg0GBwYNBggGBwYNBg4GCAYOBgMGCAYOBgkGAwYPBgoGCQYPBhAGCgYQBgsGCgYQBhEGCwYRBgwGCwYRBhIGDAYSBg0GDAYSBhMGDQYTBg4GDQYTBhQGDgYUBgkGDgYUBg8GCQYVBhAGDwYVBhYGEAYWBhEGEAYWBhcGEQYXBhIGEQYXBhgGEgYYBhMGEgYYBhkGEwYZBhQGEwYZBhoGFAYaBg8GFAYaBhUGDwYbBusF7AUbBuwF7QUbBu0F7gUbBu4F7wUbBu8F8AUbBvAF6wUcBhYGFQYcBhcGFgYcBhgGFwYcBhkGGAYcBhoGGQYcBhUGGgYgBh4GHQYgBiEGHgYhBh8GHgYhBiIGHwYiBh0GHwYiBiAGHQYjBiEGIAYjBiQGIQYkBiIGIQYkBiUGIgYlBiAGIgYlBiMGIAYmBiQGIwYmBicGJAYnBiUGJAYnBigGJQYoBiMGJQYoBiYGIwYpBicGJgYpBioGJwYqBigGJwYqBisGKAYrBiYGKAYrBikGJgYsBh0GHgYsBh4GHwYsBh8GHQYtBioGKQYtBisGKgYtBikGKwYxBi8GLgYxBjIGLwYyBjAGLwYyBjMGMAYzBi4GMAYzBjEGLgY0BjIGMQY0BjUGMgY1BjMGMgY1BjYGMwY2BjEGMwY2BjQGMQY3BjUGNAY3BjgGNQY4BjYGNQY4BjkGNgY5BjQGNgY5BjcGNAY6BjgGNwY6BjsGOAY7BjkGOAY7BjwGOQY8BjcGOQY8BjoGNwY9Bi4GLwY9Bi8GMAY9BjAGLgY+BjsGOgY+BjwGOwY+BjoGPAZFBkAGPwZFBkYGQAZGBkEGQAZGBkcGQQZHBkIGQQZHBkgGQgZIBkMGQgZIBkkGQwZJBkQGQwZJBkoGRAZKBj8GRAZKBkUGPwZLBkYGRQZLBkwGRgZMBkcGRgZMBk0GRwZNBkgGRwZNBk4GSAZOBkkGSAZOBk8GSQZPBkoGSQZPBlAGSgZQBkUGSgZQBksGRQZRBkwGSwZRBlIGTAZSBk0GTAZSBlMGTQZTBk4GTQZTBlQGTgZUBk8GTgZUBlUGTwZVBlAGTwZVBlYGUAZWBksGUAZWBlEGSwZXBlIGUQZXBlgGUgZYBlMGUgZYBlkGUwZZBlQGUwZZBloGVAZaBlUGVAZaBlsGVQZbBlYGVQZbBlwGVgZcBlEGVgZcBlcGUQZdBlgGVwZdBl4GWAZeBlkGWAZeBl8GWQZfBloGWQZfBmAGWgZgBlsGWgZgBmEGWwZhBlwGWwZhBmIGXAZiBlcGXAZiBl0GVwZjBl4GXQZjBmQGXgZkBl8GXgZkBmUGXwZlBmAGXwZlBmYGYAZmBmEGYAZmBmcGYQZnBmIGYQZnBmgGYgZoBl0GYgZoBmMGXQZpBmQGYwZpBmoGZAZqBmUGZAZqBmsGZQZrBmYGZQZrBmwGZgZsBmcGZgZsBm0GZwZtBmgGZwZtBm4GaAZuBmMGaAZuBmkGYwZvBj8GQAZvBkAGQQZvBkEGQgZvBkIGQwZvBkMGRAZvBkQGPwZwBmoGaQZwBmsGagZwBmwGawZwBm0GbAZwBm4GbQZwBmkGbgZ0BnIGcQZ0BnUGcgZ1BnMGcgZ1BnYGcwZ2BnEGcwZ2BnQGcQZ3BnUGdAZ3BngGdQZ4BnYGdQZ4BnkGdgZ5BnQGdgZ5BncGdAZ6BngGdwZ6BnsGeAZ7BnkGeAZ7BnwGeQZ8BncGeQZ8BnoGdwZ9BnsGegZ9Bn4GewZ+BnwGewZ+Bn8GfAZ/BnoGfAZ/Bn0GegaABnEGcgaABnIGcwaABnMGcQaBBn4GfQaBBn8GfgaBBn0GfwaFBoMGggaFBoYGgwaGBoQGgwaGBocGhAaHBoIGhAaHBoUGggaIBoYGhQaIBokGhgaJBocGhgaJBooGhwaKBoUGhwaKBogGhQaLBokGiAaLBowGiQaMBooGiQaMBo0GigaNBogGigaNBosGiAaOBowGiwaOBo8GjAaPBo0GjAaPBpAGjQaQBosGjQaQBo4GiwaRBoIGgwaRBoMGhAaRBoQGggaSBo8GjgaSBpAGjwaSBo4GkAaZBpQGkwaZBpoGlAaaBpUGlAaaBpsGlQabBpYGlQabBpwGlgacBpcGlgacBp0GlwadBpgGlwadBp4GmAaeBpMGmAaeBpkGkwafBpoGmQafBqAGmgagBpsGmgagBqEGmwahBpwGmwahBqIGnAaiBp0GnAaiBqMGnQajBp4GnQajBqQGngakBpkGngakBp8GmQalBqAGnwalBqYGoAamBqEGoAamBqcGoQanBqIGoQanBqgGogaoBqMGogaoBqkGowapBqQGowapBqoGpAaqBp8GpAaqBqUGnwarBqYGpQarBqwGpgasBqcGpgasBq0GpwatBqgGpwatBq4GqAauBqkGqAauBq8GqQavBqoGqQavBrAGqgawBqUGqgawBqsGpQaxBqwGqwaxBrIGrAayBq0GrAayBrMGrQazBq4GrQazBrQGrga0Bq8Grga0BrUGrwa1BrAGrwa1BrYGsAa2BqsGsAa2BrEGqwa3BrIGsQa3BrgGsga4BrMGsga4BrkGswa5BrQGswa5BroGtAa6BrUGtAa6BrsGtQa7BrYGtQa7BrwGtga8BrEGtga8BrcGsQa9BrgGtwa9Br4GuAa+BrkGuAa+Br8GuQa/BroGuQa/BsAGugbABrsGugbABsEGuwbBBrwGuwbBBsIGvAbCBrcGvAbCBr0GtwbDBpMGlAbDBpQGlQbDBpUGlgbDBpYGlwbDBpcGmAbDBpgGkwbEBr4GvQbEBr8GvgbEBsAGvwbEBsEGwAbEBsIGwQbEBr0GwgbIBsYGxQbIBskGxgbJBscGxgbJBsoGxwbKBsUGxwbKBsgGxQbLBskGyAbLBswGyQbMBsoGyQbMBs0GygbNBsgGygbNBssGyAbOBswGywbOBs8GzAbPBs0GzAbPBtAGzQbQBssGzQbQBs4GywbRBs8GzgbRBtIGzwbSBtAGzwbSBtMG0AbTBs4G0AbTBtEGzgbUBsUGxgbUBsYGxwbUBscGxQbVBtIG0QbVBtMG0gbVBtEG0wbZBtcG1gbZBtoG1wbaBtgG1wbaBtsG2AbbBtYG2AbbBtkG1gbcBtoG2QbcBt0G2gbdBtsG2gbdBt4G2wbeBtkG2wbeBtwG2QbfBt0G3AbfBuAG3QbgBt4G3QbgBuEG3gbhBtwG3gbhBt8G3AbiBuAG3wbiBuMG4AbjBuEG4AbjBuQG4QbkBt8G4QbkBuIG3wblBtYG1wblBtcG2AblBtgG1gbmBuMG4gbmBuQG4wbmBuIG5AbtBugG5wbtBu4G6AbuBukG6AbuBu8G6QbvBuoG6QbvBvAG6gbwBusG6gbwBvEG6wbxBuwG6wbxBvIG7AbyBucG7AbyBu0G5wbzBu4G7QbzBvQG7gb0Bu8G7gb0BvUG7wb1BvAG7wb1BvYG8Ab2BvEG8Ab2BvcG8Qb3BvIG8Qb3BvgG8gb4Bu0G8gb4BvMG7Qb5BvQG8wb5BvoG9Ab6BvUG9Ab6BvsG9Qb7BvYG9Qb7BvwG9gb8BvcG9gb8Bv0G9wb9BvgG9wb9Bv4G+Ab+BvMG+Ab+BvkG8wb/BvoG+Qb/BgAH+gYAB/sG+gYABwEH+wYBB/wG+wYBBwIH/AYCB/0G/AYCBwMH/QYDB/4G/QYDBwQH/gYEB/kG/gYEB/8G+QYFBwAH/wYFBwYHAAcGBwEHAAcGBwcHAQcHBwIHAQcHBwgHAgcIBwMHAgcIBwkHAwcJBwQHAwcJBwoHBAcKB/8GBAcKBwUH/wYLBwYHBQcLBwwHBgcMBwcHBgcMBw0HBwcNBwgHBwcNBw4HCAcOBwkHCAcOBw8HCQcPBwoHCQcPBxAHCgcQBwUHCgcQBwsHBQcRBwwHCwcRBxIHDAcSBw0HDAcSBxMHDQcTBw4HDQcTBxQHDgcUBw8HDgcUBxUHDwcVBxAHDwcVBxYHEAcWBwsHEAcWBxEHCwcXB+cG6AYXB+gG6QYXB+kG6gYXB+oG6wYXB+sG7AYXB+wG5wYYBxIHEQcYBxMHEgcYBxQHEwcYBxUHFAcYBxYHFQcYBxEHFgccBxoHGQccBx0HGgcdBxsHGgcdBx4HGwceBxkHGwceBxwHGQcfBx0HHAcfByAHHQcgBx4HHQcgByEHHgchBxwHHgchBx8HHAciByAHHwciByMHIAcjByEHIAcjByQHIQckBx8HIQckByIHHwclByMHIgclByYHIwcmByQHIwcmBycHJAcnByIHJAcnByUHIgcoBxkHGgcoBxoHGwcoBxsHGQcpByYHJQcpBycHJgcpByUHJwctBysHKgctBy4HKwcuBywHKwcuBy8HLAcvByoHLAcvBy0HKgcwBy4HLQcwBzEHLgcxBy8HLgcxBzIHLwcyBy0HLwcyBzAHLQczBzEHMAczBzQHMQc0BzIHMQc0BzUHMgc1BzAHMgc1BzMHMAc2BzQHMwc2BzcHNAc3BzUHNAc3BzgHNQc4BzMHNQc4BzYHMwc5ByoHKwc5BysHLAc5BywHKgc6BzcHNgc6BzgHNwc6BzYHOAdBBzwHOwdBB0IHPAdCBz0HPAdCB0MHPQdDBz4HPQdDB0QHPgdEBz8HPgdEB0UHPwdFB0AHPwdFB0YHQAdGBzsHQAdGB0EHOwdHB0IHQQdHB0gHQgdIB0MHQgdIB0kHQwdJB0QHQwdJB0oHRAdKB0UHRAdKB0sHRQdLB0YHRQdLB0wHRgdMB0EHRgdMB0cHQQdNB0gHRwdNB04HSAdOB0kHSAdOB08HSQdPB0oHSQdPB1AHSgdQB0sHSgdQB1EHSwdRB0wHSwdRB1IHTAdSB0cHTAdSB00HRwdTB04HTQdTB1QHTgdUB08HTgdUB1UHTwdVB1AHTwdVB1YHUAdWB1EHUAdWB1cHUQdXB1IHUQdXB1gHUgdYB00HUgdYB1MHTQdZB1QHUwdZB1oHVAdaB1UHVAdaB1sHVQdbB1YHVQdbB1wHVgdcB1cHVgdcB10HVwddB1gHVwddB14HWAdeB1MHWAdeB1kHUwdfB1oHWQdfB2AHWgdgB1sHWgdgB2EHWwdhB1wHWwdhB2IHXAdiB10HXAdiB2MHXQdjB14HXQdjB2QHXgdkB1kHXgdkB18HWQdlB2AHXwdlB2YHYAdmB2EHYAdmB2cHYQdnB2IHYQdnB2gHYgdoB2MHYgdoB2kHYwdpB2QHYwdpB2oHZAdqB18HZAdqB2UHXwdrBzsHPAdrBzwHPQdrBz0HPgdrBz4HPwdrBz8HQAdrB0AHOwdsB2YHZQdsB2cHZgdsB2gHZwdsB2kHaAdsB2oHaQdsB2UHagdwB24HbQdwB3EHbgdxB28HbgdxB3IHbwdyB20HbwdyB3AHbQdzB3EHcAdzB3QHcQd0B3IHcQd0B3UHcgd1B3AHcgd1B3MHcAd2B3QHcwd2B3cHdAd3B3UHdAd3B3gHdQd4B3MHdQd4B3YHcwd5B3cHdgd5B3oHdwd6B3gHdwd6B3sHeAd7B3YHeAd7B3kHdgd8B20Hbgd8B24Hbwd8B28HbQd9B3oHeQd9B3sHegd9B3kHeweBB38HfgeBB4IHfweCB4AHfweCB4MHgAeDB34HgAeDB4EHfgeEB4IHgQeEB4UHggeFB4MHggeFB4YHgweGB4EHgweGB4QHgQeHB4UHhAeHB4gHhQeIB4YHhQeIB4kHhgeJB4QHhgeJB4cHhAeKB4gHhweKB4sHiAeLB4kHiAeLB4wHiQeMB4cHiQeMB4oHhweNB34HfweNB38HgAeNB4AHfgeOB4sHigeOB4wHiweOB4oHjAeVB5AHjweVB5YHkAeWB5EHkAeWB5cHkQeXB5IHkQeXB5gHkgeYB5MHkgeYB5kHkweZB5QHkweZB5oHlAeaB48HlAeaB5UHjwebB5YHlQebB5wHlgecB5cHlgecB50HlwedB5gHlwedB54HmAeeB5kHmAeeB58HmQefB5oHmQefB6AHmgegB5UHmgegB5sHlQehB5wHmwehB6IHnAeiB50HnAeiB6MHnQejB54HnQejB6QHngekB58HngekB6UHnwelB6AHnwelB6YHoAemB5sHoAemB6EHmwenB6IHoQenB6gHogeoB6MHogeoB6kHowepB6QHowepB6oHpAeqB6UHpAeqB6sHpQerB6YHpQerB6wHpgesB6EHpgesB6cHoQetB6gHpwetB64HqAeuB6kHqAeuB68HqQevB6oHqQevB7AHqgewB6sHqgewB7EHqwexB6wHqwexB7IHrAeyB6cHrAeyB60HpwezB64HrQezB7QHrge0B68Hrge0B7UHrwe1B7AHrwe1B7YHsAe2B7EHsAe2B7cHsQe3B7IHsQe3B7gHsge4B60Hsge4B7MHrQe5B7QHswe5B7oHtAe6B7UHtAe6B7sHtQe7B7YHtQe7B7wHtge8B7cHtge8B70Htwe9B7gHtwe9B74HuAe+B7MHuAe+B7kHswe/B48HkAe/B5AHkQe/B5EHkge/B5IHkwe/B5MHlAe/B5QHjwfAB7oHuQfAB7sHugfAB7wHuwfAB70HvAfAB74HvQfAB7kHvgfEB8IHwQfEB8UHwgfFB8MHwgfFB8YHwwfGB8EHwwfGB8QHwQfHB8UHxAfHB8gHxQfIB8YHxQfIB8kHxgfJB8QHxgfJB8cHxAfKB8gHxwfKB8sHyAfLB8kHyAfLB8wHyQfMB8cHyQfMB8oHxwfNB8sHygfNB84HywfOB8wHywfOB88HzAfPB8oHzAfPB80HygfQB8EHwgfQB8IHwwfQB8MHwQfRB84HzQfRB88HzgfRB80HzwfVB9MH0gfVB9YH0wfWB9QH0wfWB9cH1AfXB9IH1AfXB9UH0gfYB9YH1QfYB9kH1gfZB9cH1gfZB9oH1wfaB9UH1wfaB9gH1QfbB9kH2AfbB9wH2QfcB9oH2QfcB90H2gfdB9gH2gfdB9sH2AfeB9wH2wfeB98H3AffB90H3AffB+AH3QfgB9sH3QfgB94H2wfhB9IH0wfhB9MH1AfhB9QH0gfiB98H3gfiB+AH3wfiB94H4AfpB+QH4wfpB+oH5AfqB+UH5AfqB+sH5QfrB+YH5QfrB+wH5gfsB+cH5gfsB+0H5wftB+gH5wftB+4H6AfuB+MH6AfuB+kH4wfvB+oH6QfvB/AH6gfwB+sH6gfwB/EH6wfxB+wH6wfxB/IH7AfyB+0H7AfyB/MH7QfzB+4H7QfzB/QH7gf0B+kH7gf0B+8H6Qf1B/AH7wf1B/YH8Af2B/EH8Af2B/cH8Qf3B/IH8Qf3B/gH8gf4B/MH8gf4B/kH8wf5B/QH8wf5B/oH9Af6B+8H9Af6B/UH7wf7B/YH9Qf7B/wH9gf8B/cH9gf8B/0H9wf9B/gH9wf9B/4H+Af+B/kH+Af+B/8H+Qf/B/oH+Qf/BwAI+gcACPUH+gcACPsH9QcBCPwH+wcBCAII/AcCCP0H/AcCCAMI/QcDCP4H/QcDCAQI/gcECP8H/gcECAUI/wcFCAAI/wcFCAYIAAgGCPsHAAgGCAEI+wcHCAIIAQgHCAgIAggICAMIAggICAkIAwgJCAQIAwgJCAoIBAgKCAUIBAgKCAsIBQgLCAYIBQgLCAwIBggMCAEIBggMCAcIAQgNCAgIBwgNCA4ICAgOCAkICAgOCA8ICQgPCAoICQgPCBAICggQCAsICggQCBEICwgRCAwICwgRCBIIDAgSCAcIDAgSCA0IBwgTCOMH5AcTCOQH5QcTCOUH5gcTCOYH5wcTCOcH6AcTCOgH4wcUCA4IDQgUCA8IDggUCBAIDwgUCBEIEAgUCBIIEQgUCA0IEggYCBYIFQgYCBkIFggZCBcIFggZCBoIFwgaCBUIFwgaCBgIFQgbCBkIGAgbCBwIGQgcCBoIGQgcCB0IGggdCBgIGggdCBsIGAgeCBwIGwgeCB8IHAgfCB0IHAgfCCAIHQggCBsIHQggCB4IGwghCB8IHgghCCIIHwgiCCAIHwgiCCMIIAgjCB4IIAgjCCEIHggkCBUIFggkCBYIFwgkCBcIFQglCCIIIQglCCMIIgglCCEIIwgpCCcIJggpCCoIJwgqCCgIJwgqCCsIKAgrCCYIKAgrCCkIJggsCCoIKQgsCC0IKggtCCsIKggtCC4IKwguCCkIKwguCCwIKQgvCC0ILAgvCDAILQgwCC4ILQgwCDEILggxCCwILggxCC8ILAgyCDAILwgyCDMIMAgzCDEIMAgzCDQIMQg0CC8IMQg0CDIILwg1CCYIJwg1CCcIKAg1CCgIJgg2CDMIMgg2CDQIMwg2CDIINAg9CDgINwg9CD4IOAg+CDkIOAg+CD8IOQg/CDoIOQg/CEAIOghACDsIOghACEEIOwhBCDwIOwhBCEIIPAhCCDcIPAhCCD0INwhDCD4IPQhDCEQIPghECD8IPghECEUIPwhFCEAIPwhFCEYIQAhGCEEIQAhGCEcIQQhHCEIIQQhHCEgIQghICD0IQghICEMIPQhJCEQIQwhJCEoIRAhKCEUIRAhKCEsIRQhLCEYIRQhLCEwIRghMCEcIRghMCE0IRwhNCEgIRwhNCE4ISAhOCEMISAhOCEkIQwhPCEoISQhPCFAISghQCEsISghQCFEISwhRCEwISwhRCFIITAhSCE0ITAhSCFMITQhTCE4ITQhTCFQITghUCEkITghUCE8ISQhVCFAITwhVCFYIUAhWCFEIUAhWCFcIUQhXCFIIUQhXCFgIUghYCFMIUghYCFkIUwhZCFQIUwhZCFoIVAhaCE8IVAhaCFUITwhbCFYIVQhbCFwIVghcCFcIVghcCF0IVwhdCFgIVwhdCF4IWAheCFkIWAheCF8IWQhfCFoIWQhfCGAIWghgCFUIWghgCFsIVQhhCFwIWwhhCGIIXAhiCF0IXAhiCGMIXQhjCF4IXQhjCGQIXghkCF8IXghkCGUIXwhlCGAIXwhlCGYIYAhmCFsIYAhmCGEIWwhnCDcIOAhnCDgIOQhnCDkIOghnCDoIOwhnCDsIPAhnCDwINwhoCGIIYQhoCGMIYghoCGQIYwhoCGUIZAhoCGYIZQhoCGEIZghsCGoIaQhsCG0IaghtCGsIaghtCG4IawhuCGkIawhuCGwIaQhvCG0IbAhvCHAIbQhwCG4IbQhwCHEIbghxCGwIbghxCG8IbAhyCHAIbwhyCHMIcAhzCHEIcAhzCHQIcQh0CG8IcQh0CHIIbwh1CHMIcgh1CHYIcwh2CHQIcwh2CHcIdAh3CHIIdAh3CHUIcgh4CGkIagh4CGoIawh4CGsIaQh5CHYIdQh5CHcIdgh5CHUIdwh9CHsIegh9CH4Iewh+CHwIewh+CH8IfAh/CHoIfAh/CH0IegiACH4IfQiACIEIfgiBCH8IfgiBCIIIfwiCCH0IfwiCCIAIfQiDCIEIgAiDCIQIgQiECIIIgQiECIUIggiFCIAIggiFCIMIgAiGCIQIgwiGCIcIhAiHCIUIhAiHCIgIhQiICIMIhQiICIYIgwiJCHoIewiJCHsIfAiJCHwIegiKCIcIhgiKCIgIhwiKCIYIiAg=", "19": "eAb4/z8Nvv9/AOv/Pw3C/4QA3/8/Dcr/fADW/z8N1/94AM3/Pw3n/4cAyv8/Dfv/eADI/z8NDwCBAMj/Pw0kAIQAzv8/DTcAxwDP/z8NPADGANH/Pw1AAMcA0/8/DUQAvgDV/z8NSACgANj/Pw1LAJYA2v8/DU8AigDd/z8NUgCQAN//Pw1VAI8A4v8/DVcAiQDl/z8NWQCJAOj/Pw1bAI8A6/8/DVwAigDu/z8NXgCZAPH/Pw1fAIIA9P8/DV8AigD4/z8NXwCCAPv/Pw1fAIYA/v8/DV8AkgABAD8NXgCfAAQAPw1cAIoABwA/DVsAiQAKAD8NWQCMAA0APw1XAIsAEAA/DVUAjQATAD8NUgCKABUAPw1PAI8AGAA/DUsAjgAaAD8NSACWABwAPw1EAJYAHgA/DUAAnwAgAD8NPAB7ACIAPw03AE0AJwA/DSQAzQAoAD8NDwCFACcAPw37/4MAIgA/Dej/igAaAD8N1v+FABAAPw3L/4MABAA/DcL/hgD4/z8Nvv+DAAAANA2Z/4QA7P80DZ//kADZ/zQNqv+DAMv/NA2+/3wAvP80DdT/hwC3/zQN8f98ALL/NA0OAHkAtf80DSwAmAC9/zQNSADNAMD/NA1OAL0Aw/80DVUAowDG/zQNWgCpAMr/NA1gAIwAzf80DWUAjADR/zQNagCOANX/NA1uAJEA2v80DXIAigDe/zQNdgCJAOL/NA15AIYA5/80DXwAhwDs/zQNfgCJAPH/NA2AAIsA9v80DYEAkQD7/zQNggCQAAAANA2CAIQABQA0DYIAhAAKADQNgQBvAA8ANA2AAHAAFAA0DX4AfgAZADQNfACZAB4ANA15AIkAIgA0DXUAhQAnADQNcQCEACsANA1uAIMALwA0DWoAiwAzADQNZQCSADYANA1gAJYAOgA0DVsAkwA9ADQNVQCTAEAANA1PAJYAQwA0DUgAkQBLADQNLAB/AEwANA0OAH8ASwA0DfD/kABDADQN1P9/ADYANA29/3gAJgA0Daz/fwAUADQNn/+JAAAANA2Z/5AAAAAkDXf/kQDn/yQNf/+VAM//JA2O/4UAvP8kDaf/fACq/yQNxP+FAKH/JA3o/5EAnP8kDQ8AigCi/yQNNQCkAKv/JA1YAM0Arv8kDWAAzQCy/yQNaADAALb/JA1xAI0Au/8kDXgAmwC//yQNfgClAMT/JA2FAIwAyv8kDYoAiwDP/yQNkACMANX/JA2UAIkA2/8kDZgAkgDh/yQNnACQAOf/JA2eAJYA7f8kDaAAdwD0/yQNogBfAPr/JA2jAFcAAAAkDaMAVwAHACQNowBnAA0AJA2iAG8AFAAkDaAAYwAaACQNngBvACAAJA2aAGMAJgAkDZUAlgAsACQNkgCKADIAJA2PAIQANwAkDYoAhgA8ACQNhQB5AEIAJA1+AGwARgAkDXgAcgBLACQNcQCAAE8AJA1pAIsAUgAkDWEAkQBWACQNWQCGAGAAJA01AI8AZAAkDQ8AigBdACQN6f+KAFgAJA3D/4cARQAkDaf/fAAzACQNjP+SABoAJA2B/5IAAAAkDXf/lQAAABENY/+RAOH/EQ1r/5EAxv8RDX3/kQCt/xENmP+KAJn/EQ26/4oAj/8RDeT/igCK/xENEACQAI//EQ08AKsAmv8RDWUAvwCe/xENbQDNAKP/EQ12AM0AqP8RDYAApwCt/xENiACRALL/EQ2PALEAuP8RDZcAjQC+/xENngCdAMX/EQ2kAHYAzP8RDagApwDT/xENrgCKANr/EQ2yAI4A4f8RDbUAjgDp/xENuACCAPD/EQ25AIYA+P8RDboAfwAAABENuwB5AAcAEQ26AHUADwARDbkAZgAXABENtwBwAB4AEQ20AHcAJQARDa4AZwAtABENrACIADQAEQ2pAGYAOgARDaQAawBBABENngBpAEcAEQ2YAHcATQARDZAAjQBTABENiQCJAFgAEQ2AAJcAXQARDXgAnQBhABENbwCFAGUAEQ1lAJYAcAARDTwAjgB2ABENEACKAHIAEQ3k/4oAZgARDbr/hgBSABENmP+UADsAEQ17/5IAHgARDW7/igAAABENY/+KAP//+gxT/5IA3f/6DFz/kgC9//oMb/+QAKD/+gyM/5EAi//6DLP/kAB9//oM4f+QAHv/+gwSAJEAf//6DEMAoACL//oMcQCWAJD/+gx7AJsAlf/6DIUAsACa//oMjADNAKD/+gyYAJ4Ap//6DJ4AzQCu//oMpADNALX/+gyuALcAvP/6DLYAoADE//oMuwCyAMz/+gzBAJAA1P/6DMUAmwDd//oMyAC/AOX/+gzMAD0A7v/6DM4AbwD2//oMzwB/AP//+gzPAHkACAD6DM8AfgARAPoMzgBvABoA+gzLAIYAIgD6DMYApAAqAPoMwQDNADMA+gzBAHIAOwD6DLwAgwBCAPoMtgCdAEoA+gywAJAAUQD6DKgAlABYAPoMoACvAF4A+gyYAGcAZAD6DI8AmgBqAPoMhQB+AG8A+gx7AHsAdAD6DHEAfwB/APoMQwCWAIYA+gwSAJEAggD6DOH/lQByAPoMtP+HAF0A+gyO/5YAQgD6DG7/jAAiAPoMYP+JAP//+gxT/5AA/v/hDEr/igDY/+EMU/+KALX/4Qxo/5IAlP/hDIb/jAB//+EMsv+OAG3/4Qzh/5EAbf/hDBUAkABw/+EMSQCPAH7/4Qx6AIsAg//hDIUAjQCJ/+EMkACMAI//4QyaAKUAlv/hDKIAwACd/+EMrACTAKT/4Qy0AMAArP/hDLwAtgC0/+EMwQDNAL3/4QzHAK8Axv/hDM8AcgDP/+EM0wCGANj/4QzXAJ0A4v/hDNkAxQDr/+EM3AC2APX/4QzaAM0A/v/hDNsAzQAuAOEM0gCfADcA4QzPAJ4AQADhDMkAkQBIAOEMwwBzAFEA4Qy7AMEAWADhDLQAmgBgAOEMrACoAGcA4QyjAI8AbgDhDJoAhQB0AOEMkABvAHoA4QyFAJYAfwDhDHoAhACNAOEMSQCYAJEA4QwVAH8AjwDhDOH/kAB9AOEMsv+VAGcA4QyI/5EASADhDGf/kAAkAOEMWP+HAP7/4QxK/44A/v/EDEb/igDU/8QMT/+KAK7/xAxk/4wAi//EDIP/jAB2/8QMsf+RAGL/xAzh/5AAYP/EDBcAjgBj/8QMTQCbAHT/xAx/AJUAef/EDIoAfAB//8QMlQCZAIb/xAygAIYAjf/EDKoAlQCV/8QMswCNAJ3/xAy8AKAApf/EDMIAvQCu/8QMyADNAFcAxAzEAHIAXwDEDLwAfwBnAMQMswCbAG8AxAyqAJkAdgDEDKAAeQB9AMQMlQCUAIMAxAyKAIAAiADEDH8ApQCYAMQMTQCPAJsAxAwXAJUAmgDEDOH/kwCHAMQMsf+JAHAAxAyE/5cATgDEDGT/jAAnAMQMU/+DAP7/xAxG/4kA/f+mDEb/kwDS/6YMT/+QAKr/pgxl/5EAhf+mDIT/kABu/6YMsf+KAFr/pgzi/4oAVv+mDBgAkABa/6YMTgCSAGz/pgyAAE8Acf+mDIsAhgB4/6YMlgB1AH//pgyhAIEAhv+mDKsAgACO/6YMtACKAJf/pgy9AF8AbACmDLQAgQB0AKYMqwCTAHwApgyhAKcAgwCmDJYAhgCJAKYMiwCHAI8ApgyAAIMAoACmDE4AmgCjAKYMGACPAKIApgzi/5UAjgCmDLH/jAB1AKYMhP+SAFEApgxk/4kAKQCmDFP/hQD9/6YMRv+JAP3/hgxN/5EA0f+GDFf/kACp/4YMbP+QAIT/hgyK/4oAbP+GDLf/hwBY/4YM5v+JAFT/hgwbAI8AWP+GDFAAigBq/4YMgQCQAHD/hgyMAKQAdv+GDJcAZAB9/4YMogCFAIX/hgyrAJEAdQCGDKsAgwB9AIYMogCOAIQAhgyXAKQAigCGDIwAnwCQAIYMgQCDAKIAhgxQAJYApACGDBsAlACjAIYM5v+WAI4Ahgy2/4kAdgCGDIr/lgBSAIYMa/+JACkAhgxa/4MA/f+GDE3/igD9/3UMU/+KANP/dQxd/4kArf91DHL/kACK/3UMkP+KAHP/dQy7/34AYP91DOr/igBc/3UMHgCJAF//dQxSAHcAmQB1DFIAkgCcAHUMHgCQAJsAdQzq/5IAhwB1DLv/iwBwAHUMkP+SAE4AdQxw/44AJgB1DGH/fwD9/3UMU/+RAP3/ZQxa/4oA1/9lDGT/hgC0/2UMef+JAJP/ZQyV/4oAfv9lDMD/gwBt/2UM7f+KAGn/ZQwgAJIAbf9lDFIAmwCNAGUMUgCJAJAAZQwgAH8AjwBlDO3/hgB9AGUMv/+GAGYAZQyW/4kASABlDHf/kQAkAGUMaP9/AP3/ZQxa/5AA/v9UDGL/hwDa/1QMbP9/ALn/VAyA/4kAmv9UDJv/iwCH/1QMxP+FAHb/VAzx/4oAc/9UDCIAkAB3/1QMUQDNAIQAVAxRAM0AiABUDCIAhACGAFQM8f+QAHUAVAzE/4QAXwBUDJ3/iQBDAFQMfv+KACEAVAxv/3wA/v9UDGL/hQD+/0MMa/+FANv/Qwx0/3wAu/9DDIj/igCd/0MMov+HAIv/QwzK/4UAev9DDPX/hgB3/0MMJQDNAIUAQwwlAM0AgQBDDPX/hgByAEMMyv+FAFwAQwyk/5AAQQBDDIX/hQAgAEMMd/98AP7/Qwxr/4EA/v87DG7/fwDb/zsMd/94ALz/OwyL/4kAnv87DKX/hQCM/zsMzf+DAHv/Owz4/80AgAA7DPj/hABxADsMzP9/AFwAOwyn/4cAQQA7DIn/hAAgADsMe/9/AP7/Owxu/38A/v8zDHL/fwDb/zMMe/94ALz/MwyO/4kAnv8zDKj/gQCM/zMM0P+BAHEAMwzP/38AWwAzDKr/hQBBADMMjP+BACAAMwx+/4MA/v8zDHL/gwD9/yIMef+DANv/IgyB/3gAvP8iDJT/igCe/yIMrv+BAIz/IgzV/3wAcQAiDNT/gQBaACIMsP+KAEAAIgyR/4EAHwAiDIT/hQD9/yIMef+EAP3/EgyB/4QA2/8SDIn/eAC8/xIMnP+KAJ//Egy0/4UAWQASDLb/iwBAABIMmP+KAB4AEgyL/4MA/f8SDIH/hAD9/woMhf+FANv/CgyN/3gAvf8KDJ//igCf/woMt/+HAFgACgy6/38APwAKDJz/kAAeAAoMj/+FAP3/CgyF/4MA/f8CDIn/gwDc/wIMkf94AL7/Agyj/4oAoP8CDLv/hwBWAAIMvv94AD4AAgyg/5AAHgACDJP/hwD9/wIMif9/APz/8wuT/38A3P/zC5r/eAC///MLrP+GADsA8wuq/38AHQDzC5v/hQD8//MLk/98APz/6wuZ/3wA3f/rC5//eADA/+sLsP+GADoA6wuw/3wAHADrC6D/hQD8/+sLmf98APz/5Aue/3wA3f/kC6T/ewDA/+QLtv/NADkA5Au2/80AHADkC6X/hwD8/+QLnv98AAAASA0QAIoAaP/FDNv/YwBy/84Myv9TAHz/1gy7/2MAif/fDKz/aACW/+UMn/9xAKP/6wyU/34AsP/wDIr/ZwC+//UMgv9oAMv/+Ax7/3AA2P/7DHb/aADl//0Mcv9LAPL//gxw/2cA////DG//dwAMAP4McP9wABkA/Qxy/2EAJgD7DHb/cQA0APgMe/94AEAA9QyC/2cATQDxDIr/YwBaAOsMlP9nAGcA5Qye/14AcwDeDKr/YwB+ANgMuP9/AIgAzwzI/3AAlADFDNj/eABS/4EM1/9wAFr/iAzE/2EAXv+PDLH/eABt/5oMoP9nAHb/ngyN/38Ag/+jDH3/eACX/6UMcf9hAKj/qwxn/2oAuv+vDF//YQDL/7IMWP9uAN3/sQxT/3EA7/+yDFL/VgAAALQMUv9YABEAtAxS/3AAIgCzDFX/ZwAzAK8MWP93AEMArgxe/4AAUgCrDGf/aABiAKkMcP9hAHIAogx6/2cAfACcDIn/TQCLAJYMl/9hAJUAkwyp/2MAnwCKDLz/cQCmAIEM0P94AFD/PgzU/1gAUv9DDL7/YwBa/0kMqP9xAGn/VAyV/2oAcv9XDH//ZwCC/1oMbv9+AJL/Wgxd/4QApf9iDFL/cQC6/2UMT/9uAMz/aAxJ/2AA3P9lDD7/ZwDu/2YMQf9WAP7/aQxC/1gADwBqDD7/cAAgAGgMQ/9hADIAYwxB/3EAQwBjDEn/fgBRAGIMWf9qAGYAYgxf/3cAdgBYDG3/bgCFAFQMf/9nAJYATwyQ/3cAngBPDKb/ZwCsAEYMu/94AK0APQzS/2gASv/kC9P/aABU/+YLvP9wAFb/6gui/3cAZP/4C47/igBw//gLef+KAIX/+gtv/4AAlf/2C2L/hwCl/wAMWP+RALb/AwxQ/4UAxv8GDEz/cQDU/wAMQP9+AOb/AQxB/2cA9v8FDDj/eAAIAAgMPP9wABsABQxC/2cAMAD9C0L/eABEAAAMTP9nAFgA/wtV/2cAbAACDGL/agB8APYLdf9hAJAA9AuE/34AlwDvC5z/cACkAPQLr/+AALAA6wvE/4UArgDjC9r/iQBF/6ALyv+EAEn/oQuw/3gAWP+kC5z/eABi/7ILiv9jAG//sAt3/3gAe/+xC2b/hACO/6sLXP94AJz/twtR/4oArv+5C07/eAC8/7wLRP+EAM7/sws//3gA3/+1Czz/eADy/7oLNv+FAAcAvgs5/3gAHgC6Czn/hAA0ALELPv+JAEgAtQtO/3kAYAC2C1X/kQByALoLaP+AAIgArQty/4QAmgCrC4P/fwCgAKgLmv9eAKwAsAuu/2gAsgCnC8D/fwC6AJ8L0f9/AET/XAu2/34ASP9cC5v/eABP/10LhP9jAGL/bQt5/1YAav9pC2T/cAB6/2kLVv9nAIf/YAtF/2oAlv9tC0D/agCm/3ALN/9qALX/cgss/3AAyf9nCyL/WADd/2gLGf9wAPX/cAsf/3EADQBzCyT/cQAoAHALH/+RAEAAZQsm/4oAVwBqCzX/iQBvAGwLQv+RAIAAcwtX/3cAlQBkC1//ZwCjAGMLcf9nALIAYAuB/3cAswBrC5v/XgC3AGMLq/9nALgAXAu6/2oARf8CC5r/YQBC//8Kf/9qAEv//wpp/14AU/8QC1v/aABg/woLSP9uAGv/CAs3/3AAeP/8CiT/cACG/wsLHP9qAJX/DQsL/34Arf8QCwj/cADE/wIL+v5hAN3/Awvt/mcA+v8MC/T+WAAWABEL/P5WADQADAv4/ngATwD/Cv/+dwBkAAcLE/9wAH4ACgsc/3cAkAATCzD/cACfAAILO/9wAKYAAgtQ/00AsgAAC1//WAC4ABALd/9wAL0ACAuH/2oAvAABC5n/WAA9/78Kkf9oAD7/ugp5/2gARv+4CmT/TQBL/8sKUf9YAFf/wgpA/1YAXv/ACi3/bgBy/7EKIf9WAH//wgoP/2cAj//ECvz+fgCq/8YK9v5wAMX/tgrs/lMA4f+3CuP+XgAAAMEK5P5hAB4Axgrp/lYAPADCCun+cABXALMK9P53AG4AvAoA/2EAfwDAChH/ZwCUAMwKHf9oAKEAuAos/2cArwC6Cjz/bgCxALkKUv9YALoAzApm/2oAuwDECnv/ZwC+AL4Kkf9wADz/ewqV/2oAQ/90CoD/VgBB/3EKa/9qAE7/hgpa/00AT/97CkX/ZwBX/3gKMP9nAGz/Zgoj/00Ae/94ChD/YQCS/3oKAP9wAKr/fArw/mcAyv9pCuz+SwDo/2sK6f5WAAYAdgrh/mgAJAB8Cub+VgA+AHcK8f5EAFoAZgrx/mEAbwByCv7+eACCAHcKCv9hAI4AhAoc/00AnwBvCin/ZwCsAHIKOv9hALQAcQpP/0sAvwCICmT/VgC/AIAKff8/AMYAegqX/2EAj//JDOf/UwCX/9IM2v8/AJ7/2gzO/1MAqP/jDMP/VgCy/+oMuP9gALv/7wyv/2cAxf/0DKj/VgDP//kMof9WANn//Qyc/14A4/8ADZj/VgDs/wINlP8/APb/Aw2T/1MAAAADDZL/YQAJAAMNk/9eABMAAg2U/00AHAAADZf/YAAmAP0MnP9nADAA+Qyh/1YAOQD1DKj/UwBDAO8Mr/9WAEwA6Qy4/00AVQDiDMH/UwBeANwMzP9nAGUA0wzY/14AbQDJDOX/ZwB//4YM5P9eAIX/jQzW/00AiP+UDMb/YQCT/54Muf9WAJr/ogyq/2cApP+nDJ3/ZwCy/6kMlP9NAL//sAyM/1YAzP+zDIX/TQDZ/7YMgP9YAOb/tQx8/2AA8/+3DHv/SwAAALgMe/9LAA0AuQx7/14AGQC3DH7/VgAmALMMgP9hADIAsgyF/2gAPACwDIz/VgBIAK0Mk/9NAFQApgya/1YAXAChDKf/PwBnAJoMsv9NAG4AmAzA/1MAdgCPDM//YAB7AIUM3/9hAH7/Qgzi/0sAf/9HDND/UwCF/00Mv/9hAJD/WAyw/1YAl/9bDJ//VgCj/14Mkf9nAK//XgyE/24Avf9mDHv/XgDM/2oMef9YANr/bAx0/00A5v9pDGv/VgDz/2oMbv9EAP//bgxu/0sACwBvDGz/WAAXAGwMb/9NACUAZwxu/2EAMgBnDHT/ZwA8AGYMgP9WAEsAZgyG/2EAWABcDJH/WABiAFgMn/9WAG8AUwys/2EAdQBTDL7/VgB/AEoMzv9nAIAAQgzh/1YAef/oC+H/VgCB/+sLz/9YAIL/7wu7/2EAjf/8C6r/cQCW//wLmv9xAKX//guS/2oAsf/6C4j/cAC9/wQMgP94AMn/Bwx6/3AA1f8KDHb/YQDg/wQMbf9nAOz/BQxu/1MA+f8KDGf/YQAGAAwMav9YABQACQxv/1YAJAABDG7/YQAyAAQMdv9TAEEABAx+/1YAUAAGDIj/VgBcAPsLl/9NAGoA+Auj/2cAcAD0C7b/WAB6APgLxf9qAIIA8AvV/3AAgADnC+f/cAB2/6QL2v9wAHj/pQvG/2MAhP+oC7b/YQCL/7YLp/9TAJT/tAuY/2cAnv+2C4v/cACs/68Lg/9jALb/uwt7/3EAw/++C3j/ZwDO/8ALcP9wANv/uAts/2EA6P+5C2n/YwD2/78LZf9wAAUAwgto/2EAFgC+C2f/bgAmALULbP9wADUAuQt4/2cARwC6C33/dwBUAL8LjP9qAGUAsQuU/3AAcgCwC6L/ZwB2AKwLtP9NAH8AtAvE/1YAhACsC9L/aACKAKQL4P9nAHX/YQvK/2cAeP9gC7X/ZwB9/2ELov9TAIv/cQua/0EAkf9tC4n/WACd/20Lfv9WAKb/ZAtx/1YAsv9xC23/VgC9/3QLZv9WAMn/dgtd/14A1/9sC1X/SwDm/20LTv9YAPj/dAtT/14ACgB4C1f/YQAdAHQLU/93ADAAaQtY/3EAQABvC2T/cABSAHALbv94AF4Adwt//2EAbgBoC4X/VgB5AGcLlP9WAIQAZAuh/2EAhABwC7X/SwCHAGcLwf9WAIgAYAvO/1gAdf8HC7T/TQBz/wQLn/9WAHr/AwuO/00AgP8VC4L/VgCJ/w4Lc/9YAJL/DQtm/14Am/8AC1f/XgCm/xALUP9WALD/EgtD/2cAw/8UC0D/WADU/wYLNf9NAOb/Bwss/1YA+/8QCzH/SwAQABULN/9LACcAEQs0/2EAOgADCzr/YQBKAAsLSf9eAF4ADgtR/2EAawAYC2D/XgB2AAYLaf9eAHoABwt6/z8AhAAFC4b/SwCIABQLmP9eAIwADAul/1YAjAAGC7T/SwBw/8MKrf9WAHD/vgqa/1YAdv+8Cor/PwB6/88Ke/9LAIP/xwpt/0EAiP/ECl7/WACW/7UKVP9LAKD/xgpG/1YArP/ICjf/ZwDB/8oKM/9YANT/ugoq/z8A6f+7CiP/SwAAAMUKJP9NABYAywoo/0sALQDGCij/XgBAALcKMf9hAFIAwAo6/00AXgDFCkj/VgBuANAKUf9WAHcAvQpd/1YAgQC+Cmr/WACDAL0Ke/9LAIoA0AqL/1gAiwDICpv/VgCNAMIKrf9eAG//gAqw/1YAdP95Cp//RABz/3YKj/9WAHz/igqC/z8Aff+ACnH/VgCD/3wKYf9WAJL/agpW/z8Anv99Ckf/TQCv/34KO/9eAMH/gQou/1YA2P9uCiv/PADu/28KKP9BAAUAegoi/1YAGwCBCib/SwAuAHwKLv80AEIAawov/00AUgB2Cjn/YQBhAHsKQv9NAGkAiApQ/z8AdQBzClv/VgB/AHYKaP9NAIUAdgp4/z8AjQCMCon/RACOAIQKnf80AJIAfgqy/00AV/+LDMT/iQBX/4sMxP+JAFf/iwzE/3gAUv/1C8L/kgBV//ULt/+RAEz/9Qu+/38ARP+FC7b/lgBI/4ULqf+VAD3/hQux/4QAQf8TC4//hwBF/xMLhP+FADz/EwuL/3gAPv92Cn7/cQA//3YKff94AD7/dgp+/3gAV/+LDMT/hAA+/3YKfv93AF//lgyo/3AAX/+WDKj/cABf/5YMqP9hAFj//guk/3cAW//+C5r/dwBS//4LoP9nAFH/jwuU/3gAVf+PC4f/eABL/48Lj/9oAE//JAtu/24AU/8kC2T/agBK/yQLav9hAED/jQpg/14AQP+NCmD/YQBA/40KYP9hAF//lgyo/2oAQP+NCmD/YQBy/58Mkf+JAHL/nwyQ/4kAcv+fDJH/eABv/wkMiP+SAHP/CQx9/5IAav8JDIT/fwBr/5oLeP+WAG//mgtr/5YAZP+aC3P/hABc/ywLUv+JAGD/LAtH/4UAV/8sC03/eABN/5wKSP9xAE3/nApH/3gATf+cCkf/eABy/58Mkf+EAE3/nApH/3cAhf+lDHr/eACF/6UMev94AIX/pQx6/24Ahf8JDGr/gwCI/wkMX/+AAH//CQxl/3AAf/+VC2H/hQCD/5ULVP+EAHj/lQtc/3cAb/8lC0H/eABz/yULNv94AGr/JQs9/2oAWv+MCi3/ZwBa/4wKLf9qAFr/jAot/2gAhf+lDHr/dwBa/4wKLf9oAJz/qgxo/4QAnP+qDGj/hACb/6oMaP93AJ3/DAxb/4sAof8MDFD/igCY/wwMV/94AJL/kAtY/5IAlv+QC0v/kQCL/5ALU/9/AH3/FAsr/4QAgP8UCyD/gAB3/xQLJ/93AG3/cgoS/3AAbf9yChL/cQBt/3IKEv9xAJv/qgxo/4AAbf9yChL/cAC2/7EMXf+EALb/sQxc/4QAtf+xDF3/dwCz/xMMWP+LALf/EwxN/4oArv8TDFT/eACi/5wLTv+SAKb/nAtB/5EAm/+cC0n/gACU/yQLHP+EAJf/JAsR/4AAjv8kCxj/dwCK/4AK+/5wAIr/gAr7/nEAiv+ACvv+cQC2/7EMXf+AAIr/gAr7/nAA0P+0DFb/eADQ/7QMVv94AND/tAxW/24Ax/8XDEz/gwDK/xcMQf+AAMH/FwxI/3AAu/+iC0D/hQC//6ILM/+EALT/ogs7/3cAtP8sCwn/eAC3/ywL/v54AK7/LAsF/2oAr/+SCur+ZwCv/5IK6v5qAK//kgrq/mgA0P+0DFb/dwCv/5IK6v5oAOj/tAxS/4kA6P+0DFL/iQDo/7QMUv94AOH/EQxG/5IA5P8RDDz/kgDb/xEMQv9/ANr/mwsy/5YA3v+bCyb/lgDU/5sLLf+EANb/JAv7/okA2v8kC/D+hQDR/yQL9/54ANr/hQrh/nEA2v+FCuD+eADa/4UK4f54AOj/tAxS/4QA2v+FCuH+dwAAALYMUP9wAAAAtgxQ/3AAAAC2DFD/YQD7/xYMQf93AP//Fgw3/3cA9v8WDD3/ZwD2/58LMf94APr/nwsk/3gA7/+fCyz/agD2/ygLAf9wAPn/KAv2/moA8P8oC/3+YQAFAIgK4P5eAAUAiArg/mEABQCICuD+YQAAALYMUP9qAAUAiArg/mEAGAC3DFD/iQAZALcMT/+JABgAtwxQ/3gAEgAYDD3/kgAWABgMM/+RAA0AGAw5/38ADgCgCzX/lgASAKALKP+VAAcAoAsw/4QAGAAmCwn/hwAcACYL/v6FABMAJgsF/3gALgCDCuT+cQAuAIMK5P54AC4Agwrk/ngAGAC3DE//hAAuAIMK5P53ADAAsgxU/34AMACyDFT/fgAwALIMVP9wACgADwxD/4QALAAPDDj/hAAjAA8MP/9xACwAlQs8/4kAMACVCzD/hwAlAJULOP94AEIAGAsP/34ARgAYCwT/eAA8ABgLC/9wAFQAcQru/mgAVABxCu3+bgBUAHEK7v5qADAAsgxU/3gAVABxCu7+agBGALAMXv+DAEYAsAxe/4MARQCwDF7/dwBEABEMTf+KAEcAEQxC/4kAPgARDEn/eABQAJwLT/+RAFQAnAtC/4sASgCcC0r/fgBqACgLJP+AAG0AKAsZ/4AAZAAoCx//cQBzAI4K/v5wAHMAjgr9/nAAcwCOCv7+cABGALAMXv9/AHMAjgr+/nAAWwCtDGr/hQBcAK0Mav+FAFsArQxq/3gAYgAUDGL/kQBmABQMV/+PAFwAFAxe/34AcgCkC2b/lQB2AKQLWf+SAGsApAth/4AAhAA0Czv/hACIADQLMP+EAH4ANAs3/3cAjACeChH/cACMAJ4KEf93AIwAngoR/3cAWwCtDGr/gACMAJ4KEf9xAHIApQx2/3cAcwClDHb/dwByAKUMdv9oAHsABgx7/38AfgAGDHD/fwB1AAYMd/9uAI8Akgtx/4MAkwCSC2T/gACIAJILbP9wAJsAHwtG/3cAngAfCzv/cQCVAB8LQv9nAKAAfgom/2MAoAB+Cib/ZwCgAH4KJv9nAHIApQx2/3EAoAB+Cib/ZwCFAJ0Miv+JAIUAnQyK/4kAhQCdDIr/fgCQAAIMjv+VAJQAAgyE/5IAigACDIr/fwCjAI0Lgv+YAKcAjQt2/5YAnQCNC37/hACqABYLXf+JAK0AFgtT/4cApAAWC1n/eAC1AHQKPP9yALUAdAo8/3gAtAB0Cjz/eACFAJ0Miv+EALUAdAo8/3gAkwCWDKL/cQCUAJYMof9wAJMAlgyi/2cAoQAADKb/eACkAAAMm/94AJsAAAyh/2gAswCPC5//fwC3AI8Lkv9+AKwAjwua/3AAtgAiC33/cAC6ACILc/9wALAAIgt5/2cAugCLClv/YQC6AIsKW/9jALoAiwpb/2EAkwCWDKL/cAC6AIsKW/9hAKAAjQy7/4cAoACNDLv/hwCgAI0Mu/94AKwA/gvG/5EAsAD+C7v/kQCnAP4Lwv9+ALcAkAvC/5YAuwCQC7b/kgCwAJALvf+DAMMAJguX/4cAxwAmC43/hAC+ACYLk/94AMIAngp7/3EAwgCeCnv/dwDBAJ4Ke/93AKAAjQy7/4QAwgCeCnv/dwCS//UMUgB4AJL/9QxSAHcAkv/1DFIAagBQ/3QMHAB+AFD/dAwZAH4AT/90DBsAcAA+/+YLAgCAAD//5gv+/4MAPf/mCwAAcQA4/xoL4/93ADj/Ggvg/3gANv8aC+L/agAU/3EKpv9qABT/cQqm/24AFP9xCqb/YwCS//UMUgBxABT/cQqm/2gAqv/3DEEAfgCq//cMQABhAKr/9wxAAHAAqv/3DEAAdwCq//cMQABwAKr/9wxAAHAAhv+3DFUAgACT/7cMSABhAJH/tww9AHcAgv+3DDYAcQB8/7cMPQBwAH//twxSAHAAc/9tDAwAhQB+/20MAABoAHz/bQz3/38Ab/9tDPH/eABp/20M9/93AGz/bQwJAHgAaP8jDPT/igBz/yMM5v94AHH/Iwza/4UAZP8jDNP/gABe/yMM2v9/AGH/Iwzw/4UAZf/HCwIAfwBz/8cL7/93AHH/xwvg/34AYP/HC9b/fgBY/8cL4P9wAFv/xwv8/4QAVv83C+j/cQBk/zcL2P9wAGL/NwvK/3cAUf83C8L/dwBK/zcLyv9nAE3/Nwvj/4AAN/9+Crr/ZwBA/34KsP9uAD7/fgqo/3AANP9+CqL/bgAv/34KqP9YADH/fgq3/34AMf9zCpT/YQAx/3MKlP9nADH/cwqU/2oAMf9zCpT/YwAx/3MKlP9WADH/cwqU/3cAqv/3DEAAcAAx/3MKlP9nAKT/9QxkAH8ApP/1DGQAfwCk//UMZABwAFb/cAwwAIQAWP9wDCoAhABU/3AMLgB3AEP/4gsXAIkARf/iCw4AigBA/+ILEwB4AEb/Fgv4/38ASP8WC/D/gABE/xYL9f9wACj/bAq4/3AAKP9sCrj/dwAo/2wKuP9qAKT/9QxkAHgAKP9sCrj/cACm//cMUwB4AKb/9wxSAGEApv/3DFIAaACm//cMUgBwAKb/9wxSAGgApv/3DFIAagB8/7QMZwB5AIj/tAxaAF4Ah/+0DE8AcAB4/7QMSABwAHH/tAxPAGoAdP+0DGQAagBi/2kMHgCAAG7/aQwSAGcAbP9pDAkAeABf/2kMAwBxAFn/aQwJAHAAW/9pDBsAdwBV/x8MBgCFAGD/Hwz4/3EAX/8fDOz/gABS/x8M5f9+AEz/Hwzs/3gATv8fDAIAgABW/8MLFAB4AGX/wwsBAHAAY//DC/L/eABR/8ML6P94AEr/wwvy/2oATf/DCw4AfwBO/zML+v9wAFz/Mwvq/3AAWv8zC9z/cABJ/zML1P9wAEL/Mwvc/2EARf8zC/X/fgA0/3oKzP9jAD3/egrC/2gAPP96Crr/aAAx/3oKtP9oACz/egq6/1YALv96Csn/eAAv/24Kpv9eADD/bgqm/2MAMP9uCqb/ZwAv/24Kpv9hAC//bgqm/1YAL/9uCqb/cACm//cMUgBqAC//bgqm/2EAk//1DHYAhQCT//UMdgCEAJP/9Qx2AHgARv9rDEIAigBI/2sMPACKAET/awxAAH4AP//eCykAkQBA/94LIACSADz/3gslAIMARP8SCwoAhABG/xILAgCHAEH/EgsHAHgAHP9oCsr/eAAc/2gKyv94ABv/aArK/3AAk//1DHYAgAAc/2gKyv93AJb/9wxlAHAAlv/3DGQAWACW//cMZABnAJb/9wxkAGoAlf/3DGQAZwCV//cMZABnAGr/sAx5AHcAdv+wDGwAWAB0/7AMYQBqAGX/sAxaAGgAX/+wDGEAZwBi/7AMdgBnAFP/ZAwwAHgAXv9kDCQAYQBd/2QMGwBxAE//ZAwVAHAASf9kDBsAbgBM/2QMLQBwAEz/GwwYAIAAV/8bDAoAbgBW/xsM/v9+AEj/Gwz3/3gAQv8bDP7/cQBF/xsMFAB5AFT/vwsmAHEAYv+/CxMAagBg/78LBABxAE//vwv6/3AAR/+/CwQAZwBK/78LIAB4AEz/LwsMAGgAWv8vC/z/aABY/y8L7v9qAEf/Lwvm/2oAQP8vC+7/XgBD/y8LBwB4AC7/dQre/2EAN/91CtT/YwA2/3UKzP9nACv/dQrG/2cAJ/91Csz/VgAp/3UK2/9wACP/agq4/1gAI/9qCrj/YQAj/2oKuP9hACP/agq4/14AIv9qCrj/TQAi/2oKuP9qAJb/9wxkAGcAI/9qCrj/YAB+APUMUgB4AH4A9QxSAHcAfgD1DFIAagCzAHQMHAB+ALQAdAwZAH4AsgB0DBsAcAC6AOYLAgCAALoA5gv+/4MAuADmCwAAcQDKABoL4/93AMoAGgvg/3gAyAAaC+L/agDsAHEKpv9qAOwAcQqm/24A7ABxCqb/YwB+APUMUgBxAOwAcQqm/2gAVgD3DEEAfgBWAPcMQABhAFYA9wxAAHAAVgD3DEAAdwBWAPcMQABwAFYA9wxAAHAAggC3DFUAgACOALcMSABhAI0Atww9AHcAfgC3DDYAcQB4ALcMPQBwAHoAtwxSAHAAmQBtDAwAhQCkAG0MAABoAKMAbQz3/38AlQBtDPH/eACPAG0M9/93AJIAbQwJAHgAoAAjDPT/igCrACMM5v94AKoAIwza/4UAnAAjDNP/gACXACMM2v9/AJkAIwzw/4UAmQDHCwIAfwCnAMcL7/93AKUAxwvg/34AlADHC9b/fgCMAMcL4P9wAI8Axwv8/4QAoAA3C+j/cQCuADcL2P9wAKwANwvK/3cAmwA3C8L/dwCUADcLyv9nAJcANwvj/4AAvgB+Crr/ZwDGAH4KsP9uAMUAfgqo/3AAuwB+CqL/bgC2AH4KqP9YALgAfgq3/34AyQBzCpT/YQDJAHMKlP9nAMkAcwqU/2oAyQBzCpT/YwDJAHMKlP9WAMkAcwqU/3cAVgD3DEAAcADJAHMKlP9nAHgA9QxkAH8AeAD1DGQAfwB4APUMZABwAKEAcAwwAIQAowBwDCoAhACfAHAMLgB3AKcA4gsXAIkAqADiCw4AigCkAOILEwB4AMAAFgv4/38AwgAWC/D/gAC+ABYL9f9wAOgAbAq4/3AA6ABsCrj/dwDoAGwKuP9qAHgA9QxkAHgA6ABsCrj/cABmAPcMUwB4AGYA9wxSAGEAZgD3DFIAaABmAPcMUgBwAGYA9wxSAGgAZgD3DFMAagCMALQMZwB5AJgAtAxaAF4AlgC0DE8AcACIALQMSABwAIEAtAxPAGoAhAC0DGQAagCdAGkMHgCAAKgAaQwSAGcApgBpDAkAeACZAGkMAwBxAJMAaQwJAHAAlgBpDBsAdwCiAB8MBgCFAK0AHwz4/3EArAAfDOz/gACeAB8M5f9+AJgAHwzs/3gAmwAfDAIAgACeAMMLFAB4AK0AwwsBAHAAqwDDC/L/eACZAMML6P94AJIAwwvy/2oAlQDDCw4AfwCsADML+v9wALoAMwvq/3AAuAAzC9z/cACnADML1P9wAKAAMwvc/2EAowAzC/X/fgDPAHoKzP9jANgAegrC/2gA1gB6Crr/aADMAHoKtP9oAMcAegq6/1YAyQB6Csn/eADbAG4Kpv9eANwAbgqm/2MA3ABuCqb/ZwDbAG4Kpv9hANsAbgqm/1YA2wBuCqb/cABmAPcMUgBqANsAbgqm/2EAewD1DHYAhQB7APUMdgCEAHsA9Qx2AHgApQBrDEIAigCnAGsMPACKAKMAawxAAH4AtgDeCykAkQC4AN4LIACSALMA3gslAIMA0gASCwoAhADUABILAgCHAM8AEgsHAHgA8ABoCsr/eADwAGgKyv94AO8AaArK/3AAewD1DHYAgADwAGgKyv93AGoA9wxlAHAAagD3DGQAWABqAPcMZABnAGoA9wxkAGoAaQD3DGQAZwBpAPcMZQBnAI0AsAx5AHcAmQCwDGwAWACYALAMYQBqAIkAsAxaAGgAgwCwDGEAZwCFALAMdgBnAKEAZAwwAHgArABkDCQAYQCrAGQMGwBxAJ0AZAwVAHAAmABkDBsAbgCaAGQMLQBwAKwAGwwYAIAAtwAbDAoAbgC2ABsM/v9+AKkAGwz3/3gAowAbDP7/cQClABsMFAB5ALAAvwsmAHEAvgC/CxMAagC8AL8LBABxAKsAvwv6/3AAowC/CwQAZwCmAL8LIAB4AL4ALwsMAGgAzAAvC/z/aADKAC8L7v9qALkALwvm/2oAsgAvC+7/XgC1AC8LBwB4AN0AdQre/2EA5gB1CtT/YwDlAHUKzP9nANoAdQrG/2cA1QB1Csz/VgDXAHUK2/9wAOMAagq4/1gA4wBqCrj/YQDjAGoKuP9hAOMAagq4/14A4gBqCrj/TQDiAGoKuP9qAGoA9wxkAGcA4wBqCrj/YAAxAAEAAAAxADIAAQAyAAIAAQAyADMAAgAzAAMAAgAzADQAAwA0AAQAAwA0ADUABAA1AAUABAA1ADYABQA2AAYABQA2ADcABgA3AAcABgA3ADgABwA4AAgABwA4ADkACAA5AAkACAA5ADoACQA6AAoACQA6ADsACgA7AAsACgA7ADwACwA8AAwACwA8AD0ADAA9AA0ADAA9AD4ADQA+AA4ADQA+AD8ADgA/AA8ADgA/AEAADwBAABAADwBAAEEAEABBABEAEABBAEIAEQBCABIAEQBCAEMAEgBDABMAEgBDAEQAEwBEABQAEwBEAEUAFABFABUAFABFAEYAFQBGABYAFQBGAEcAFgBHABcAFgBHAEgAFwBIABgAFwBIAEkAGABJABkAGABJAEoAGQBKABoAGQBKAEsAGgBLABsAGgBLAEwAGwBMABwAGwBMAE0AHABNAB0AHABNAE4AHQBOAB4AHQBOAE8AHgBPAB8AHgBPAFAAHwBQACAAHwBQAFEAIABRACEAIABRAFIAIQBSACIAIQBSAFMAIgBTACMAIgBTAFQAIwBUACQAIwBUAFUAJABVACUAJABVAFYAJQBWACYAJQBWAFcAJgBXACcAJgBXAFgAJwBYACgAJwBYAFkAKABZACkAKABZAFoAKQBaACoAKQBaAFsAKgBbACsAKgBbAFwAKwBcACwAKwBcAF0ALABdAC0ALABdAF4ALQBeAC4ALQBeAF8ALgBfAC8ALgBfAGAALwBgADAALwBgAGEAMABiADIAMQBiAGMAMgBjADMAMgBjAGQAMwBkADQAMwBkAGUANABlADUANABlAGYANQBmADYANQBmAGcANgBnADcANgBnAGgANwBoADgANwBoAGkAOABpADkAOABpAGoAOQBqADoAOQBqAGsAOgBrADsAOgBrAGwAOwBsADwAOwBsAG0APABtAD0APABtAG4APQBuAD4APQBuAG8APgBvAD8APgBvAHAAPwBwAEAAPwBwAHEAQABxAEEAQABxAHIAQQByAEIAQQByAHMAQgBzAEMAQgBzAHQAQwB0AEQAQwB0AHUARAB1AEUARAB1AHYARQB2AEYARQB2AHcARgB3AEcARgB3AHgARwB4AEgARwB4AHkASAB5AEkASAB5AHoASQB6AEoASQB6AHsASgB7AEsASgB7AHwASwB8AEwASwB8AH0ATAB9AE0ATAB9AH4ATQB+AE4ATQB+AH8ATgB/AE8ATgB/AIAATwCAAFAATwCAAIEAUACBAFEAUACBAIIAUQCCAFIAUQCCAIMAUgCDAFMAUgCDAIQAUwCEAFQAUwCEAIUAVACFAFUAVACFAIYAVQCGAFYAVQCGAIcAVgCHAFcAVgCHAIgAVwCIAFgAVwCIAIkAWACJAFkAWACJAIoAWQCKAFoAWQCKAIsAWgCLAFsAWgCLAIwAWwCMAFwAWwCMAI0AXACNAF0AXACNAI4AXQCOAF4AXQCOAI8AXgCPAF8AXgCPAJAAXwCQAGAAXwCQAJEAYACRAGEAYACRAJIAYQCTAGMAYgCTAJQAYwCUAGQAYwCUAJUAZACVAGUAZACVAJYAZQCWAGYAZQCWAJcAZgCXAGcAZgCXAJgAZwCYAGgAZwCYAJkAaACZAGkAaACZAJoAaQCaAGoAaQCaAJsAagCbAGsAagCbAJwAawCcAGwAawCcAJ0AbACdAG0AbACdAJ4AbQCeAG4AbQCeAJ8AbgCfAG8AbgCfAKAAbwCgAHAAbwCgAKEAcAChAHEAcAChAKIAcQCiAHIAcQCiAKMAcgCjAHMAcgCjAKQAcwCkAHQAcwCkAKUAdAClAHUAdAClAKYAdQCmAHYAdQCmAKcAdgCnAHcAdgCnAKgAdwCoAHgAdwCoAKkAeACpAHkAeACpAKoAeQCqAHoAeQCqAKsAegCrAHsAegCrAKwAewCsAHwAewCsAK0AfACtAH0AfACtAK4AfQCuAH4AfQCuAK8AfgCvAH8AfgCvALAAfwCwAIAAfwCwALEAgACxAIEAgACxALIAgQCyAIIAgQCyALMAggCzAIMAggCzALQAgwC0AIQAgwC0ALUAhAC1AIUAhAC1ALYAhQC2AIYAhQC2ALcAhgC3AIcAhgC3ALgAhwC4AIgAhwC4ALkAiAC5AIkAiAC5ALoAiQC6AIoAiQC6ALsAigC7AIsAigC7ALwAiwC8AIwAiwC8AL0AjAC9AI0AjAC9AL4AjQC+AI4AjQC+AL8AjgC/AI8AjgC/AMAAjwDAAJAAjwDAAMEAkADBAJEAkADBAMIAkQDCAJIAkQDCAMMAkgDEAJQAkwDEAMUAlADFAJUAlADFAMYAlQDGAJYAlQDGAMcAlgDHAJcAlgDHAMgAlwDIAJgAlwDIAMkAmADJAJkAmADJAMoAmQDKAJoAmQDKAMsAmgDLAJsAmgDLAMwAmwDMAJwAmwDMAM0AnADNAJ0AnADNAM4AnQDOAJ4AnQDOAM8AngDPAJ8AngDPANAAnwDQAKAAnwDQANEAoADRAKEAoADRANIAoQDSAKIAoQDSANMAogDTAKMAogDTANQAowDUAKQAowDUANUApADVAKUApADVANYApQDWAKYApQDWANcApgDXAKcApgDXANgApwDYAKgApwDYANkAqADZAKkAqADZANoAqQDaAKoAqQDaANsAqgDbAKsAqgDbANwAqwDcAKwAqwDcAN0ArADdAK0ArADdAN4ArQDeAK4ArQDeAN8ArgDfAK8ArgDfAOAArwDgALAArwDgAOEAsADhALEAsADhAOIAsQDiALIAsQDiAOMAsgDjALMAsgDjAOQAswDkALQAswDkAOUAtADlALUAtADlAOYAtQDmALYAtQDmAOcAtgDnALcAtgDnAOgAtwDoALgAtwDoAOkAuADpALkAuADpAOoAuQDqALoAuQDqAOsAugDrALsAugDrAOwAuwDsALwAuwDsAO0AvADtAL0AvADtAO4AvQDuAL4AvQDuAO8AvgDvAL8AvgDvAPAAvwDwAMAAvwDwAPEAwADxAMEAwADxAPIAwQDyAMIAwQDyAPMAwgDzAMMAwgDzAPQAwwD1AMUAxAD1APYAxQD2AMYAxQD2APcAxgD3AMcAxgD3APgAxwD4AMgAxwD4APkAyAD5AMkAyAD5APoAyQD6AMoAyQD6APsAygD7AMsAygD7APwAywD8AMwAywD8AP0AzAD9AM0AzAD9AP4AzQD+AM4AzQD+AP8AzgD/AM8AzgD/AAABzwAAAdAAzwAAAQEB0AABAdEA0AABAQIB0QACAdIA0QACAQMB0gADAdMA0gADAQQB0wAEAdQA0wAEAQUB1AAFAdUA1AAFAQYB1QAGAdYA1QAGAQcB1gAHAdcA1gAHAQgB1wAIAdgA1wAIAQkB2AAJAdkA2AAJAQoB2QAKAdoA2QAKAQsB2gALAdsA2gALAQwB2wAMAdwA2wAMAQ0B3AANAd0A3AAOAeIA4QAOAQ8B4gAPAeMA4gAPARAB4wAQAeQA4wAQAREB5AARAeUA5AARARIB5QASAeYA5QASARMB5gATAecA5gATARQB5wAUAegA5wAUARUB6AAVAekA6AAVARYB6QAWAeoA6QAWARcB6gAXAesA6gAXARgB6wAYAewA6wAYARkB7AAZAe0A7AAZARoB7QAaAe4A7QAaARsB7gAbAe8A7gAbARwB7wAcAfAA7wAcAR0B8AAdAfEA8AAdAR4B8QAeAfIA8QAeAR8B8gAfAfMA8gAfASAB8wAgAfQA8wAgASEB9AAiAfYA9QAiASMB9gAjAfcA9gAjASQB9wAkAfgA9wAkASUB+AAlAfkA+AAlASYB+QAmAfoA+QAmAScB+gAnAfsA+gAnASgB+wAoAfwA+wAoASkB/AApAf0A/AApASoB/QAqAf4A/QAqASsB/gArAf8A/gArASwB/wAsAQAB/wAsAS0BAAEtAQEBAAEtAS4BAQEuAQIBAQEuAS8BAgEvAQMBAgEvATABAwEwAQQBAwEwATEBBAExAQUBBAExATIBBQEyAQYBBQEzARMBEgEzATQBEwE0ARQBEwE0ATUBFAE1ARUBFAE1ATYBFQE2ARYBFQE2ATcBFgE3ARcBFgE3ATgBFwE4ARgBFwE4ATkBGAE5ARkBGAE5AToBGQE6ARoBGQE6ATsBGgE7ARsBGgE7ATwBGwE8ARwBGwE8AT0BHAE9AR0BHAE9AT4BHQE+AR4BHQE+AT8BHgE/AR8BHgE/AUABHwFAASABHwFAAUEBIAFBASEBIAFBAUIBIQFDASMBIgFDAUQBIwFEASQBIwFEAUUBJAFFASUBJAFFAUYBJQFGASYBJQFGAUcBJgFHAScBJgFHAUgBJwFIASgBJwFIAUkBKAFJASkBKAFJAUoBKQFKASoBKQFKAUsBKgFLASsBKgFLAUwBKwFMASwBKwFMAU0BLAFNAS0BLAFNAU4BLQFOAS4BLQFOAU8BLgFPAS8BLgFPAVABLwFQATABLwFQAVEBMAFRATEBMAFSATYBNQFSAVMBNgFTATcBNgFTAVQBNwFUATgBNwFUAVUBOAFVATkBOAFVAVYBOQFWAToBOQFWAVcBOgFXATsBOgFXAVgBOwFYATwBOwFYAVkBPAFZAT0BPAFZAVoBPQFaAT4BPQFaAVsBPgFbAT8BPgFbAVwBPwFcAUABPwFcAV0BQAFdAUEBQAFdAV4BQQFeAUIBQQFeAV8BQgFgAUQBQwFgAWEBRAFhAUUBRAFhAWIBRQFiAUYBRQFiAWMBRgFjAUcBRgFjAWQBRwFkAUgBRwFkAWUBSAFlAUkBSAFlAWYBSQFmAUoBSQFmAWcBSgFnAUsBSgFnAWgBSwFoAUwBSwFoAWkBTAFpAU0BTAFpAWoBTQFqAU4BTQFqAWsBTgFrAU8BTgFrAWwBTwFsAVABTwFtAVQBUwFtAW4BVAFuAVUBVAFuAW8BVQFvAVYBVQFvAXABVgFwAVcBVgFwAXEBVwFxAVgBVwFxAXIBWAFyAVkBWAFyAXMBWQFzAVoBWQFzAXQBWgF0AVsBWgF0AXUBWwF1AVwBWwF1AXYBXAF2AV0BXAF2AXcBXQF3AV4BXQF3AXgBXgF4AV8BXgF4AXkBXwF6AWEBYAF6AXsBYQF7AWIBYQF7AXwBYgF8AWMBYgF8AX0BYwF9AWQBYwF9AX4BZAF+AWUBZAF+AX8BZQF/AWYBZQF/AYABZgGAAWcBZgGAAYEBZwGBAWgBZwGCAXMBcgGCAYMBcwGDAXQBcwGDAYQBdAGEAXUBdAGEAYUBdQGFAXYBdQGFAYYBdgGGAXcBdgGGAYcBdwGHAXgBdwGHAYgBeAGIAXkBeAGIAYkBeQGKAXsBegGKAYsBewGLAXwBewGLAYwBfAGMAX0BfAGMAY0BfQGNAX4BfQGNAY4BfgGOAX8BfgGOAY8BfwGPAYABfwGPAZABgAGQAYEBgAGQAZEBgQGSAYMBggGSAZMBgwGTAYQBgwGTAZQBhAGUAYUBhAGUAZUBhQGVAYYBhQGVAZYBhgGWAYcBhgGWAZcBhwGXAYgBhwGXAZgBiAGYAYkBiAGYAZkBiQGaAYsBigGaAZsBiwGbAYwBiwGbAZwBjAGcAY0BjAGcAZ0BjQGdAY4BjQGdAZ4BjgGeAY8BjgGeAZ8BjwGfAZABjwGfAaABkAGgAZEBkAGgAaEBkQGiAZMBkgGiAaMBkwGjAZQBkwGjAaQBlAGkAZUBlAGkAaUBlQGlAZYBlQGlAaYBlgGmAZcBlgGmAacBlwGnAZgBlwGnAagBmAGoAZkBmAGoAakBmQGqAZsBmgGqAasBmwGrAZwBmwGrAawBnAGsAZ0BnAGsAa0BnQGtAZ4BnQGtAa4BngGuAZ8BngGuAa8BnwGvAaABnwGvAbABoAGwAaEBoAGxAaQBowGxAbIBpAGyAaUBpAGyAbMBpQGzAaYBpQGzAbQBpgG0AacBpgG0AbUBpwG1AagBpwG1AbYBqAG2AakBqAG2AbcBqQG4AasBqgG4AbkBqwG5AawBqwG5AboBrAG6Aa0BrAG6AbsBrQG7Aa4BrQG7AbwBrgG8Aa8BrgG8Ab0BrwG9AbABrwG+AbMBsgG+Ab8BswG/AbQBswG/AcABtAHAAbUBtAHAAcEBtQHBAbYBtQHBAcIBtgHCAbcBtgHCAcMBtwHEAbkBuAHEAcUBuQHFAboBuQHFAcYBugHGAbsBugHGAccBuwHHAbwBuwHHAcgBvAHIAb0BvAHJAcABvwHJAcoBwAHKAcEBwAHKAcsBwQHLAcIBwQHLAcwBwgHMAcMBwgHMAc0BwwHOAcUBxAHOAc8BxQHPAcYBxQHPAdABxgHQAccBxgHQAdEBxwHRAcgBxwHRAdIByAHTAcoByQHTAdQBygHUAcsBygHUAdUBywHVAcwBywHVAdYBzAHWAc0BzAHWAdcBzQHYAc8BzgHYAdkBzwHZAdABzwHZAdoB0AHaAdEB0AHaAdsB0QHbAdIB0QHcAdUB1AHcAd0B1QHdAdYB1QHdAd4B1gHeAdcB1gHeAd8B1wHgAdkB2AHgAeEB2QHhAdoB2QHhAeIB2gHiAdsB2gHiAeMB2wHkAd0B3AHkAeUB3QHlAd4B3QHlAeYB3gHmAd8B3gHmAecB3wHoAeEB4AHoAekB4QHpAeIB4QHpAeoB4gHqAeMB4gHqAesB4wHsAeUB5AHsAe0B5QHtAeYB5QHtAe4B5gHuAecB5gHuAe8B5wHwAekB6AHwAfEB6QHxAeoB6QHxAfIB6gHyAesB6gHzAe4B7QHzAfQB7gH0Ae8B7gH0AfUB7wH2AfEB8AH2AfcB8QH3AfIB8QH3AfgB8gH5AfQB8wH5AfoB9AH6AfUB9AH6AfsB9QH8AfcB9gH8Af0B9wH9AfgB9wH9Af4B+AH/AfoB+QH/AQAC+gEAAvsB+gEAAgEC+wECAgAAAQACAgEAAgACAgIAAwACAgMABAACAgQABQACAgUABgACAgYABwACAgcACAACAggACQACAgkACgACAgoACwACAgsADAACAgwADQACAg0ADgACAg4ADwACAg8AEAACAhAAEQACAhEAEgACAhIAEwACAhMAFAACAhQAFQACAhUAFgACAhYAFwACAhcAGAACAhgAGQACAhkAGgACAhoAGwACAhsAHAACAhwAHQACAh0AHgACAh4AHwACAh8AIAACAiAAIQACAiEAIgACAiIAIwACAiMAJAACAiQAJQACAiUAJgACAiYAJwACAicAKAACAigAKQACAikAKgACAioAKwACAisALAACAiwALQACAi0ALgACAi4ALwACAi8AMAADAgQCHAIEAh0CHAIEAgUCHQIFAh4CHQIFAgYCHgIGAh8CHgIGAgcCHwIHAiACHwIHAggCIAIIAiECIAIIAgkCIQIJAiICIQIJAgoCIgIKAiMCIgIKAgsCIwILAiQCIwILAgwCJAIMAiUCJAIMAg0CJQINAiYCJQINAg4CJgIOAicCJgIOAg8CJwIPAigCJwIPAhACKAIQAikCKAIQAhECKQIRAioCKQIRAhICKgISAisCKgISAhMCKwITAiwCKwITAhQCLAIUAi0CLAIUAhUCLQIVAi4CLQIVAhYCLgIWAi8CLgIWAhcCLwIXAjACLwIXAhgCMAIYAjECMAIYAhkCMQIZAjICMQIZAhoCMgIaAjMCMgIaAhsCMwIbAjQCMwIcAh0CNQIdAjYCNQIdAh4CNgIeAjcCNgIeAh8CNwIfAjgCNwIfAiACOAIgAjkCOAIgAiECOQIhAjoCOQIhAiICOgIiAjsCOgIiAiMCOwIjAjwCOwIjAiQCPAIkAj0CPAIkAiUCPQIlAj4CPQIlAiYCPgImAj8CPgImAicCPwInAkACPwInAigCQAIoAkECQAIoAikCQQIpAkICQQIpAioCQgIqAkMCQgIqAisCQwIrAkQCQwIrAiwCRAIsAkUCRAIsAi0CRQItAkYCRQItAi4CRgIuAkcCRgIuAi8CRwIvAkgCRwIvAjACSAIwAkkCSAIwAjECSQIxAkoCSQIxAjICSgIyAksCSgIyAjMCSwIzAkwCSwIzAjQCTAI0Ak0CTAI1AjYCTgI2Ak8CTgI2AjcCTwI3AlACTwI3AjgCUAI4AlECUAI4AjkCUQI5AlICUQI5AjoCUgI6AlMCUgI6AjsCUwI7AlQCUwI7AjwCVAI8AlUCVAI8Aj0CVQI9AlYCVQI9Aj4CVgI+AlcCVgI+Aj8CVwI/AlgCVwI/AkACWAJAAlkCWAJAAkECWQJBAloCWQJBAkICWgJCAlsCWgJCAkMCWwJDAlwCWwJDAkQCXAJEAl0CXAJEAkUCXQJFAl4CXQJFAkYCXgJGAl8CXgJGAkcCXwJHAmACXwJHAkgCYAJIAmECYAJIAkkCYQJJAmICYQJJAkoCYgJKAmMCYgJKAksCYwJLAmQCYwJLAkwCZAJMAmUCZAJMAk0CZQJNAmYCZQJOAk8CZwJPAmgCZwJPAlACaAJQAmkCaAJQAlECaQJRAmoCaQJRAlICagJSAmsCagJSAlMCawJTAmwCawJTAlQCbAJUAm0CbAJUAlUCbQJVAm4CbQJVAlYCbgJWAm8CbgJWAlcCbwJXAnACbwJXAlgCcAJYAnECcAJYAlkCcQJZAnICcQJZAloCcgJaAnMCcgJaAlsCcwJbAnQCcwJbAlwCdAJcAnUCdAJcAl0CdQJdAnYCdQJdAl4CdgJeAncCdgJeAl8CdwJfAngCdwJfAmACeAJgAnkCeAJgAmECeQJhAnoCeQJhAmICegJiAnsCegJiAmMCewJjAnwCewJjAmQCfAJkAn0CfAJkAmUCfQJlAn4CfQJlAmYCfgJmAn8CfgJnAmgCgAJoAoECgAJoAmkCgQJpAoICgQJpAmoCggJqAoMCggJqAmsCgwJrAoQCgwJrAmwChAJsAoUChAJsAm0ChQJtAoYChQJtAm4ChgJuAocChgJuAm8ChwJvAogChwJvAnACiAJwAokCiAJwAnECiQJxAooCiQJxAnICigJyAosCigJyAnMCiwJzAowCiwJzAnQCjAJ0Ao0CjAJ0AnUCjQJ1Ao4CjQJ1AnYCjgJ2Ao8CjgJ2AncCjwJ3ApACjwJ3AngCkAJ4ApECkAJ4AnkCkQJ5ApICkQJ5AnoCkgJ6ApMCkgJ6AnsCkwJ7ApQCkwJ7AnwClAJ8ApUClAJ8An0ClQJ9ApYClQJ9An4ClgJ+ApcClgJ+An8ClwJ/ApgClwKAAoECmQKBApoCmQKBAoICmgKCApsCmgKCAoMCmwKDApwCmwKDAoQCnAKEAp0CnAKEAoUCnQKFAp4CnQKFAoYCngKGAp8CngKGAocCnwKHAqACnwKHAogCoAKIAqECoAKIAokCoQKJAqICoQKJAooCogKKAqMCogKKAosCowKLAqQCowKLAowCpAKMAqUCpAKMAo0CpQKNAqYCpQKNAo4CpgKOAqcCpgKOAo8CpwKPAqgCpwKPApACqAKQAqkCqAKQApECqQKRAqoCqQKRApICqgKSAqsCqgKSApMCqwKTAqwCqwKTApQCrAKUAq0CrAKUApUCrQKVAq4CrQKVApYCrgKWAq8CrgKWApcCrwKXArACrwKXApgCsAKYArECsAKZApoCsgKaArMCsgKaApsCswKbArQCswKbApwCtAKcArUCtAKcAp0CtQKdArYCtQKdAp4CtgKeArcCtgKeAp8CtwKfArgCtwKfAqACuAKgArkCuAKgAqECuQKhAroCuQKhAqICugKiArsCugKiAqMCuwKjArwCuwKjAqQCvAKkAr0CvAKkAqUCvQKlAr4CvQKlAqYCvgKmAr8CvgKmAqcCvwKnAsACvwKnAqgCwAKoAsECwAKoAqkCwQKpAsICwQKpAqoCwgKqAsMCwgKqAqsCwwKrAsQCwwKrAqwCxAKsAsUCxAKsAq0CxQKtAsYCxQKtAq4CxgKuAscCxgKuAq8CxwKvAsgCxwKvArACyAKwAskCyAKwArECyQKxAsoCyQKyArMCywKzAswCywKzArQCzAK0As0CzAK0ArUCzQK1As4CzQK1ArYCzgK2As8CzgK2ArcCzwK3AtACzwK3ArgC0AK4AtEC0AK4ArkC0QK5AtIC0QK5AroC0gK6AtMC0gK6ArsC0wK7AtQC0wK7ArwC1AK8AtUC1AK8Ar0C1QK9AtYC1QK9Ar4C1gK+AtcC1gK+Ar8C1wK/AtgC1wK/AsAC2ALAAtkC2ALAAsEC2QLBAtoC2QLBAsIC2gLCAtsC2gLCAsMC2wLDAtwC2wLDAsQC3ALEAt0C3ALEAsUC3QLFAt4C3QLFAsYC3gLGAt8C3gLGAscC3wLHAuAC3wLHAsgC4ALIAuEC4ALIAskC4QLJAuIC4QLJAsoC4gLKAuMC4gL9AuUC5AL9Av4C5QL+AuYC5QL+Av8C5gL/AucC5gL/AgAD5wIAA+gC5wIAAwED6AIBA+kC6AIBAwID6QICA+oC6QICAwMD6gIDA+sC6gIDAwQD6wIEA+wC6wIEAwUD7AIFA+0C7AIFAwYD7QIGA+4C7QIGAwcD7gIHA+8C7gIHAwgD7wIIA/AC7wIIAwkD8AIJA/EC8AIJAwoD8QIKA/IC8QIKAwsD8gILA/MC8gILAwwD8wIMA/QC8wIMAw0D9AINA/UC9AINAw4D9QIOA/YC9QIOAw8D9gIPA/cC9gIPAxAD9wIQA/gC9wIQAxED+AIRA/kC+AIRAxID+QISA/oC+QISAxMD+gITA/sC+gITAxQD+wIUA/wC+wIUAxUD/AIWA/4C/QIWAxcD/gIXA/8C/gIXAxgD/wIYAwAD/wIYAxkDAAMZAwEDAAMZAxoDAQMaAwIDAQMaAxsDAgMbAwMDAgMbAxwDAwMcAwQDAwMcAx0DBAMdAwUDBAMdAx4DBQMeAwYDBQMeAx8DBgMfAwcDBgMfAyADBwMgAwgDBwMgAyEDCAMhAwkDCAMhAyIDCQMiAwoDCQMiAyMDCgMjAwsDCgMjAyQDCwMkAwwDCwMkAyUDDAMlAw0DDAMlAyYDDQMmAw4DDQMmAycDDgMnAw8DDgMnAygDDwMoAxADDwMoAykDEAMpAxEDEAMpAyoDEQMqAxIDEQMqAysDEgMrAxMDEgMrAywDEwMsAxQDEwMsAy0DFAMtAxUDFAMtAy4DFQMvAxcDFgMvAzADFwMwAxgDFwMwAzEDGAMxAxkDGAMxAzIDGQMyAxoDGQMyAzMDGgMzAxsDGgMzAzQDGwM0AxwDGwM0AzUDHAM1Ax0DHAM1AzYDHQM2Ax4DHQM2AzcDHgM3Ax8DHgM3AzgDHwM4AyADHwM4AzkDIAM5AyEDIAM5AzoDIQM6AyIDIQM6AzsDIgM7AyMDIgM7AzwDIwM8AyQDIwM8Az0DJAM9AyUDJAM9Az4DJQM+AyYDJQM+Az8DJgM/AycDJgM/A0ADJwNAAygDJwNAA0EDKANBAykDKANBA0IDKQNCAyoDKQNCA0MDKgNDAysDKgNDA0QDKwNEAywDKwNEA0UDLANFAy0DLANFA0YDLQNGAy4DLQNGA0cDLgNIAzADLwNIA0kDMANJAzEDMANJA0oDMQNKAzIDMQNKA0sDMgNLAzMDMgNLA0wDMwNMAzQDMwNMA00DNANNAzUDNANNA04DNQNOAzYDNQNOA08DNgNPAzcDNgNPA1ADNwNQAzgDNwNQA1EDOANRAzkDOANRA1IDOQNSAzoDOQNSA1MDOgNTAzsDOgNTA1QDOwNUAzwDOwNUA1UDPANVAz0DPANVA1YDPQNWAz4DPQNWA1cDPgNXAz8DPgNXA1gDPwNYA0ADPwNYA1kDQANZA0EDQANZA1oDQQNaA0IDQQNaA1sDQgNbA0MDQgNbA1wDQwNcA0QDQwNcA10DRANdA0UDRANdA14DRQNeA0YDRQNeA18DRgNfA0cDRgNfA2ADRwNhA0kDSANhA2IDSQNiA0oDSQNiA2MDSgNjA0sDSgNjA2QDSwNkA0wDSwNkA2UDTANlA00DTANlA2YDTQNmA04DTQNmA2cDTgNnA08DTgNnA2gDTwNoA1ADTwNoA2kDUANpA1EDUANpA2oDUQNqA1IDUQNqA2sDUgNrA1MDUgNrA2wDUwNsA1QDUwNsA20DVANtA1UDVANtA24DVQNuA1YDVQNuA28DVgNvA1cDVgNvA3ADVwNwA1gDVwNwA3EDWANxA1kDWANxA3IDWQNyA1oDWQNyA3MDWgNzA1sDWgNzA3QDWwN0A1wDWwN0A3UDXAN1A10DXAN1A3YDXQN2A14DXQN2A3cDXgN3A18DXgN3A3gDXwN4A2ADXwN4A3kDYAN6A2IDYQN6A3sDYgN7A2MDYgN7A3wDYwN8A2QDYwN8A30DZAN9A2UDZAN9A34DZQN+A2YDZQN+A38DZgN/A2cDZgN/A4ADZwOAA2gDZwOAA4EDaAOBA2kDaAOBA4IDaQOCA2oDaQOCA4MDagODA2sDagODA4QDawOEA2wDawOEA4UDbAOFA20DbAOFA4YDbQOGA24DbQOGA4cDbgOHA28DbgOHA4gDbwOIA3ADbwOIA4kDcAOJA3EDcAOJA4oDcQOKA3IDcQOKA4sDcgOLA3MDcgOLA4wDcwOMA3QDcwOMA40DdAONA3UDdAONA44DdQOOA3YDdQOOA48DdgOPA3cDdgOPA5ADdwOQA3gDdwOQA5EDeAORA3kDeAORA5IDeQOTA3sDegOTA5QDewOUA3wDewOUA5UDfAOVA30DfAOVA5YDfQOWA34DfQOWA5cDfgOXA38DfgOXA5gDfwOYA4ADfwOYA5kDgAOZA4EDgAOZA5oDgQOaA4IDgQOaA5sDggObA4MDggObA5wDgwOcA4QDgwOcA50DhAOdA4UDhAOdA54DhQOeA4YDhQOeA58DhgOfA4cDhgOfA6ADhwOgA4gDhwOgA6EDiAOhA4kDiAOhA6IDiQOiA4oDiQOiA6MDigOjA4sDigOjA6QDiwOkA4wDiwOkA6UDjAOlA40DjAOlA6YDjQOmA44DjQOmA6cDjgOnA48DjgOnA6gDjwOoA5ADjwOoA6kDkAOpA5EDkAOpA6oDkQOqA5IDkQOqA6sDkgOsA5QDkwOsA60DlAOtA5UDlAOtA64DlQOuA5YDlQOuA68DlgOvA5cDlgOvA7ADlwOwA5gDlwOwA7EDmAOxA5kDmAOxA7IDmQOyA5oDmQOyA7MDmgOzA5sDmgOzA7QDmwO0A5wDmwO0A7UDnAO1A50DnAO1A7YDnQO2A54DnQO2A7cDngO3A58DngO3A7gDnwO4A6ADnwO4A7kDoAO5A6EDoAO5A7oDoQO6A6IDoQO6A7sDogO7A6MDogO7A7wDowO8A6QDowO8A70DpAO9A6UDpAO9A74DpQO+A6YDpQO+A78DpgO/A6cDpgO/A8ADpwPAA6gDpwPAA8EDqAPBA6kDqAPBA8IDqQPCA6oDqQPCA8MDqgPDA6sDqgPDA8QDqwMEAgMC5AIFAgQC5QIGAgUC5gIHAgYC5wIIAgcC6AIJAggC6QIKAgkC6gILAgoC6wIMAgsC7AINAgwC7QIOAg0C7gIPAg4C7wIQAg8C8AIRAhAC8QISAhEC8gITAhIC8wIUAhMC9AIVAhQC9QIWAhUC9gIXAhYC9wIYAhcC+AIZAhgC+QIaAhkC+gIbAhoC+wI0AhsC/AJNAjQCFQNmAk0CLgN/AmYCRwOYAn8CYAOxApgCeQPKArECkgPjAsoCqwPiAuMCxAPhAuICwwPgAuECwgPfAuACwQPeAt8CwAPdAt4CvwPcAt0CvgPbAtwCvQPaAtsCvAPZAtoCuwPYAtkCugPXAtgCuQPWAtcCuAPVAtYCtwPUAtUCtgPTAtQCtQPSAtMCtAPRAtICswPQAtECsgPPAtACsQPOAs8CsAPNAs4CrwPMAs0CrgPLAswCrQOyAssCrAOZArICkwOAApkCegNnAoACYQNOAmcCSAM1Ak4CLwMcAjUCFgMDAhwC/QIEAuQC5QIFAuUC5gIGAuYC5wIHAucC6AIIAugC6QIJAukC6gIKAuoC6wILAusC7AIMAuwC7QINAu0C7gIOAu4C7wIPAu8C8AIQAvAC8QIRAvEC8gISAvIC8wITAvMC9AIUAvQC9QIVAvUC9gIWAvYC9wIXAvcC+AIYAvgC+QIZAvkC+gIaAvoC+wIbAvsC/AI0AvwCFQNNAhUDLgNmAi4DRwN/AkcDYAOYAmADeQOxAnkDkgPKApIDqwPjAqsDxAPiAsQDwwPhAsMDwgPgAsIDwQPfAsEDwAPeAsADvwPdAr8DvgPcAr4DvQPbAr0DvAPaArwDuwPZArsDugPYAroDuQPXArkDuAPWArgDtwPVArcDtgPUArYDtQPTArUDtAPSArQDswPRArMDsgPQArIDsQPPArEDsAPOArADrwPNAq8DrgPMAq4DrQPLAq0DrAOyAqwDkwOZApMDegOAAnoDYQNnAmEDSANOAkgDLwM1Ai8DFgMcAhYD/QIDAv0C5ALIA8YDxQPIA8kDxgPJA8cDxgPJA8oDxwPKA8UDxwPKA8gDxQPLA8kDyAPLA8wDyQPMA8oDyQPMA80DygPNA8gDygPNA8sDyAPOA8wDywPOA88DzAPPA80DzAPPA9ADzQPQA8sDzQPQA84DywPRA88DzgPRA9IDzwPSA9ADzwPSA9MD0APTA84D0APTA9EDzgPUA8UDxgPUA8YDxwPUA8cDxQPVA9ID0QPVA9MD0gPVA9ED0wPZA9cD1gPZA9oD1wPaA9gD1wPaA9sD2APbA9YD2APbA9kD1gPcA9oD2QPcA90D2gPdA9sD2gPdA94D2wPeA9kD2wPeA9wD2QPfA90D3APfA+AD3QPgA94D3QPgA+ED3gPhA9wD3gPhA98D3APiA+AD3wPiA+MD4APjA+ED4APjA+QD4QPkA98D4QPkA+ID3wPlA9YD1wPlA9cD2APlA9gD1gPmA+MD4gPmA+QD4wPmA+ID5APqA+gD5wPqA+sD6APrA+kD6APrA+wD6QPsA+cD6QPsA+oD5wPtA+sD6gPtA+4D6wPuA+wD6wPuA+8D7APvA+oD7APvA+0D6gPwA+4D7QPwA/ED7gPxA+8D7gPxA/ID7wPyA+0D7wPyA/AD7QPzA/ED8APzA/QD8QP0A/ID8QP0A/UD8gP1A/AD8gP1A/MD8AP2A+cD6AP2A+gD6QP2A+kD5wP3A/QD8wP3A/UD9AP3A/MD9QP7A/kD+AP7A/wD+QP8A/oD+QP8A/0D+gP9A/gD+gP9A/sD+AP+A/wD+wP+A/8D/AP/A/0D/AP/AwAE/QMABPsD/QMABP4D+wMBBP8D/gMBBAIE/wMCBAAE/wMCBAMEAAQDBP4DAAQDBAEE/gMEBAIEAQQEBAUEAgQFBAMEAgQFBAYEAwQGBAEEAwQGBAQEAQQHBPgD+QMHBPkD+gMHBPoD+AMIBAUEBAQIBAYEBQQIBAQEBgQMBAoECQQMBA0ECgQNBAsECgQNBA4ECwQOBAkECwQOBAwECQQPBA0EDAQPBBAEDQQQBA4EDQQQBBEEDgQRBAwEDgQRBA8EDAQSBBAEDwQSBBMEEAQTBBEEEAQTBBQEEQQUBA8EEQQUBBIEDwQVBBMEEgQVBBYEEwQWBBQEEwQWBBcEFAQXBBIEFAQXBBUEEgQYBAkECgQYBAoECwQYBAsECQQZBBYEFQQZBBcEFgQZBBUEFwQdBBsEGgQdBB4EGwQeBBwEGwQeBB8EHAQfBBoEHAQfBB0EGgQgBB4EHQQgBCEEHgQhBB8EHgQhBCIEHwQiBB0EHwQiBCAEHQQjBCEEIAQjBCQEIQQkBCIEIQQkBCUEIgQlBCAEIgQlBCMEIAQmBCQEIwQmBCcEJAQnBCUEJAQnBCgEJQQoBCMEJQQoBCYEIwQpBBoEGwQpBBsEHAQpBBwEGgQqBCcEJgQqBCgEJwQqBCYEKAQuBCwEKwQuBC8ELAQvBC0ELAQvBDAELQQwBCsELQQwBC4EKwQxBC8ELgQxBDIELwQyBDAELwQyBDMEMAQzBC4EMAQzBDEELgQ0BDIEMQQ0BDUEMgQ1BDMEMgQ1BDYEMwQ2BDEEMwQ2BDQEMQQ3BDUENAQ3BDgENQQ4BDYENQQ4BDkENgQ5BDQENgQ5BDcENAQ6BCsELAQ6BCwELQQ6BC0EKwQ7BDgENwQ7BDkEOAQ7BDcEOQQ/BD0EPAQ/BEAEPQRABD4EPQRABEEEPgRBBDwEPgRBBD8EPARCBEAEPwRCBEMEQARDBEEEQARDBEQEQQREBD8EQQREBEIEPwRFBEMEQgRFBEYEQwRGBEQEQwRGBEcERARHBEIERARHBEUEQgRIBEYERQRIBEkERgRJBEcERgRJBEoERwRKBEUERwRKBEgERQRLBDwEPQRLBD0EPgRLBD4EPARMBEkESARMBEoESQRMBEgESgRQBE4ETQRQBFEETgRRBE8ETgRRBFIETwRSBE0ETwRSBFAETQRTBFEEUARTBFQEUQRUBFIEUQRUBFUEUgRVBFAEUgRVBFMEUARWBFQEUwRWBFcEVARXBFUEVARXBFgEVQRYBFMEVQRYBFYEUwRZBFcEVgRZBFoEVwRaBFgEVwRaBFsEWARbBFYEWARbBFkEVgRcBE0ETgRcBE4ETwRcBE8ETQRdBFoEWQRdBFsEWgRdBFkEWwRhBF8EXgRhBGIEXwRiBGAEXwRiBGMEYARjBF4EYARjBGEEXgRkBGIEYQRkBGUEYgRlBGMEYgRlBGYEYwRmBGEEYwRmBGQEYQRnBGUEZARnBGgEZQRoBGYEZQRoBGkEZgRpBGQEZgRpBGcEZARqBGgEZwRqBGsEaARrBGkEaARrBGwEaQRsBGcEaQRsBGoEZwRtBF4EXwRtBF8EYARtBGAEXgRuBGsEagRuBGwEawRuBGoEbARyBHAEbwRyBHMEcARzBHEEcARzBHQEcQR0BG8EcQR0BHIEbwR1BHMEcgR1BHYEcwR2BHQEcwR2BHcEdAR3BHIEdAR3BHUEcgR4BHYEdQR4BHkEdgR5BHcEdgR5BHoEdwR6BHUEdwR6BHgEdQR7BHkEeAR7BHwEeQR8BHoEeQR8BH0EegR9BHgEegR9BHsEeAR+BG8EcAR+BHAEcQR+BHEEbwR/BHwEewR/BH0EfAR/BHsEfQSDBIEEgASDBIQEgQSEBIIEgQSEBIUEggSFBIAEggSFBIMEgASGBIQEgwSGBIcEhASHBIUEhASHBIgEhQSIBIMEhQSIBIYEgwSJBIcEhgSJBIoEhwSKBIgEhwSKBIsEiASLBIYEiASLBIkEhgSMBIoEiQSMBI0EigSNBIsEigSNBI4EiwSOBIkEiwSOBIwEiQSPBIAEgQSPBIEEggSPBIIEgASQBI0EjASQBI4EjQSQBIwEjgSUBJIEkQSUBJUEkgSVBJMEkgSVBJYEkwSWBJEEkwSWBJQEkQSXBJUElASXBJgElQSYBJYElQSYBJkElgSZBJQElgSZBJcElASaBJgElwSaBJsEmASbBJkEmASbBJwEmQScBJcEmQScBJoElwSdBJsEmgSdBJ4EmwSeBJwEmwSeBJ8EnASfBJoEnASfBJ0EmgSgBJEEkgSgBJIEkwSgBJMEkQShBJ4EnQShBJ8EngShBJ0EnwSlBKMEogSlBKYEowSmBKQEowSmBKcEpASnBKIEpASnBKUEogSoBKYEpQSoBKkEpgSpBKcEpgSpBKoEpwSqBKUEpwSqBKgEpQSrBKkEqASrBKwEqQSsBKoEqQSsBK0EqgStBKgEqgStBKsEqASuBKwEqwSuBK8ErASvBK0ErASvBLAErQSwBKsErQSwBK4EqwSxBKIEowSxBKMEpASxBKQEogSyBK8ErgSyBLAErwSyBK4EsAS2BLQEswS2BLcEtAS3BLUEtAS3BLgEtQS4BLMEtQS4BLYEswS5BLcEtgS5BLoEtwS6BLgEtwS6BLsEuAS7BLYEuAS7BLkEtgS8BLoEuQS8BL0EugS9BLsEugS9BL4EuwS+BLkEuwS+BLwEuQS/BL0EvAS/BMAEvQTABL4EvQTABMEEvgTBBLwEvgTBBL8EvATCBLMEtATCBLQEtQTCBLUEswTDBMAEvwTDBMEEwATDBL8EwQTHBMUExATHBMgExQTIBMYExQTIBMkExgTJBMQExgTJBMcExATKBMgExwTKBMsEyATLBMkEyATLBMwEyQTMBMcEyQTMBMoExwTNBMsEygTNBM4EywTOBMwEywTOBM8EzATPBMoEzATPBM0EygTQBM4EzQTQBNEEzgTRBM8EzgTRBNIEzwTSBM0EzwTSBNAEzQTTBMQExQTTBMUExgTTBMYExATUBNEE0ATUBNIE0QTUBNAE0gTYBNYE1QTYBNkE1gTZBNcE1gTZBNoE1wTaBNUE1wTaBNgE1QTbBNkE2ATbBNwE2QTcBNoE2QTcBN0E2gTdBNgE2gTdBNsE2ATeBNwE2wTeBN8E3ATfBN0E3ATfBOAE3QTgBNsE3QTgBN4E2wThBN8E3gThBOIE3wTiBOAE3wTiBOME4ATjBN4E4ATjBOEE3gTkBNUE1gTkBNYE1wTkBNcE1QTlBOIE4QTlBOME4gTlBOEE4wTpBOcE5gTpBOoE5wTqBOgE5wTqBOsE6ATrBOYE6ATrBOkE5gTsBOoE6QTsBO0E6gTtBOsE6gTtBO4E6wTuBOkE6wTuBOwE6QTvBO0E7ATvBPAE7QTwBO4E7QTwBPEE7gTxBOwE7gTxBO8E7ATyBPAE7wTyBPME8ATzBPEE8ATzBPQE8QT0BO8E8QT0BPIE7wT1BOYE5wT1BOcE6AT1BOgE5gT2BPME8gT2BPQE8wT2BPIE9AT9BPgE9wT9BP4E+AT+BPkE+AT+BP8E+QT/BPoE+QT/BAAF+gQABfsE+gQABQEF+wQBBfwE+wQBBQIF/AQCBfcE/AQCBf0E9wQDBf4E/QQDBQQF/gQEBf8E/gQEBQUF/wQFBQAF/wQFBQYFAAUGBQEFAAUGBQcFAQUHBQIFAQUHBQgFAgUIBf0EAgUIBQMF/QQJBQQFAwUJBQoFBAUKBQUFBAUKBQsFBQULBQYFBQULBQwFBgUMBQcFBgUMBQ0FBwUNBQgFBwUNBQ4FCAUOBQMFCAUOBQkFAwUPBQoFCQUPBRAFCgUQBQsFCgUQBREFCwURBQwFCwURBRIFDAUSBQ0FDAUSBRMFDQUTBQ4FDQUTBRQFDgUUBQkFDgUUBQ8FCQUVBRAFDwUVBRYFEAUWBREFEAUWBRcFEQUXBRIFEQUXBRgFEgUYBRMFEgUYBRkFEwUZBRQFEwUZBRoFFAUaBQ8FFAUaBRUFDwUbBRYFFQUbBRwFFgUcBRcFFgUcBR0FFwUdBRgFFwUdBR4FGAUeBRkFGAUeBR8FGQUfBRoFGQUfBSAFGgUgBRUFGgUgBRsFFQUhBRwFGwUhBSIFHAUiBR0FHAUiBSMFHQUjBR4FHQUjBSQFHgUkBR8FHgUkBSUFHwUlBSAFHwUlBSYFIAUmBRsFIAUmBSEFGwUnBfcE+AQnBfgE+QQnBfkE+gQnBfoE+wQnBfsE/AQnBfwE9wQoBSIFIQUoBSMFIgUoBSQFIwUoBSUFJAUoBSYFJQUoBSEFJgUsBSoFKQUsBS0FKgUtBSsFKgUtBS4FKwUuBSkFKwUuBSwFKQUvBS0FLAUvBTAFLQUwBS4FLQUwBTEFLgUxBSwFLgUxBS8FLAUyBTAFLwUyBTMFMAUzBTEFMAUzBTQFMQU0BS8FMQU0BTIFLwU1BTMFMgU1BTYFMwU2BTQFMwU2BTcFNAU3BTIFNAU3BTUFMgU4BSkFKgU4BSoFKwU4BSsFKQU5BTYFNQU5BTcFNgU5BTUFNwVABTsFOgVABUEFOwVBBTwFOwVBBUIFPAVCBT0FPAVCBUMFPQVDBT4FPQVDBUQFPgVEBT8FPgVEBUUFPwVFBToFPwVFBUAFOgVGBUEFQAVGBUcFQQVHBUIFQQVHBUgFQgVIBUMFQgVIBUkFQwVJBUQFQwVJBUoFRAVKBUUFRAVKBUsFRQVLBUAFRQVLBUYFQAVMBUcFRgVMBU0FRwVNBUgFRwVNBU4FSAVOBUkFSAVOBU8FSQVPBUoFSQVPBVAFSgVQBUsFSgVQBVEFSwVRBUYFSwVRBUwFRgVSBU0FTAVSBVMFTQVTBU4FTQVTBVQFTgVUBU8FTgVUBVUFTwVVBVAFTwVVBVYFUAVWBVEFUAVWBVcFUQVXBUwFUQVXBVIFTAVYBVMFUgVYBVkFUwVZBVQFUwVZBVoFVAVaBVUFVAVaBVsFVQVbBVYFVQVbBVwFVgVcBVcFVgVcBV0FVwVdBVIFVwVdBVgFUgVeBVkFWAVeBV8FWQVfBVoFWQVfBWAFWgVgBVsFWgVgBWEFWwVhBVwFWwVhBWIFXAViBV0FXAViBWMFXQVjBVgFXQVjBV4FWAVkBV8FXgVkBWUFXwVlBWAFXwVlBWYFYAVmBWEFYAVmBWcFYQVnBWIFYQVnBWgFYgVoBWMFYgVoBWkFYwVpBV4FYwVpBWQFXgVqBToFOwVqBTsFPAVqBTwFPQVqBT0FPgVqBT4FPwVqBT8FOgVrBWUFZAVrBWYFZQVrBWcFZgVrBWgFZwVrBWkFaAVrBWQFaQVvBW0FbAVvBXAFbQVwBW4FbQVwBXEFbgVxBWwFbgVxBW8FbAVyBXAFbwVyBXMFcAVzBXEFcAVzBXQFcQV0BW8FcQV0BXIFbwV1BXMFcgV1BXYFcwV2BXQFcwV2BXcFdAV3BXIFdAV3BXUFcgV4BXYFdQV4BXkFdgV5BXcFdgV5BXoFdwV6BXUFdwV6BXgFdQV7BWwFbQV7BW0FbgV7BW4FbAV8BXkFeAV8BXoFeQV8BXgFegWDBX4FfQWDBYQFfgWEBX8FfgWEBYUFfwWFBYAFfwWFBYYFgAWGBYEFgAWGBYcFgQWHBYIFgQWHBYgFggWIBX0FggWIBYMFfQWJBYQFgwWJBYoFhAWKBYUFhAWKBYsFhQWLBYYFhQWLBYwFhgWMBYcFhgWMBY0FhwWNBYgFhwWNBY4FiAWOBYMFiAWOBYkFgwWPBYoFiQWPBZAFigWQBYsFigWQBZEFiwWRBYwFiwWRBZIFjAWSBY0FjAWSBZMFjQWTBY4FjQWTBZQFjgWUBYkFjgWUBY8FiQWVBZAFjwWVBZYFkAWWBZEFkAWWBZcFkQWXBZIFkQWXBZgFkgWYBZMFkgWYBZkFkwWZBZQFkwWZBZoFlAWaBY8FlAWaBZUFjwWbBZYFlQWbBZwFlgWcBZcFlgWcBZ0FlwWdBZgFlwWdBZ4FmAWeBZkFmAWeBZ8FmQWfBZoFmQWfBaAFmgWgBZUFmgWgBZsFlQWhBZwFmwWhBaIFnAWiBZ0FnAWiBaMFnQWjBZ4FnQWjBaQFngWkBZ8FngWkBaUFnwWlBaAFnwWlBaYFoAWmBZsFoAWmBaEFmwWnBaIFoQWnBagFogWoBaMFogWoBakFowWpBaQFowWpBaoFpAWqBaUFpAWqBasFpQWrBaYFpQWrBawFpgWsBaEFpgWsBacFoQWtBX0FfgWtBX4FfwWtBX8FgAWtBYAFgQWtBYEFggWtBYIFfQWuBagFpwWuBakFqAWuBaoFqQWuBasFqgWuBawFqwWuBacFrAWyBbAFrwWyBbMFsAWzBbEFsAWzBbQFsQW0Ba8FsQW0BbIFrwW1BbMFsgW1BbYFswW2BbQFswW2BbcFtAW3BbIFtAW3BbUFsgW4BbYFtQW4BbkFtgW5BbcFtgW5BboFtwW6BbUFtwW6BbgFtQW7BbkFuAW7BbwFuQW8BboFuQW8Bb0FugW9BbgFugW9BbsFuAW+Ba8FsAW+BbAFsQW+BbEFrwW/BbwFuwW/Bb0FvAW/BbsFvQXGBcEFwAXGBccFwQXHBcIFwQXHBcgFwgXIBcMFwgXIBckFwwXJBcQFwwXJBcoFxAXKBcUFxAXKBcsFxQXLBcAFxQXLBcYFwAXMBccFxgXMBc0FxwXNBcgFxwXNBc4FyAXOBckFyAXOBc8FyQXPBcoFyQXPBdAFygXQBcsFygXQBdEFywXRBcYFywXRBcwFxgXSBc0FzAXSBdMFzQXTBc4FzQXTBdQFzgXUBc8FzgXUBdUFzwXVBdAFzwXVBdYF0AXWBdEF0AXWBdcF0QXXBcwF0QXXBdIFzAXYBdMF0gXYBdkF0wXZBdQF0wXZBdoF1AXaBdUF1AXaBdsF1QXbBdYF1QXbBdwF1gXcBdcF1gXcBd0F1wXdBdIF1wXdBdgF0gXeBdkF2AXeBd8F2QXfBdoF2QXfBeAF2gXgBdsF2gXgBeEF2wXhBdwF2wXhBeIF3AXiBd0F3AXiBeMF3QXjBdgF3QXjBd4F2AXkBd8F3gXkBeUF3wXlBeAF3wXlBeYF4AXmBeEF4AXmBecF4QXnBeIF4QXnBegF4gXoBeMF4gXoBekF4wXpBd4F4wXpBeQF3gXqBeUF5AXqBesF5QXrBeYF5QXrBewF5gXsBecF5gXsBe0F5wXtBegF5wXtBe4F6AXuBekF6AXuBe8F6QXvBeQF6QXvBeoF5AXwBcAFwQXwBcEFwgXwBcIFwwXwBcMFxAXwBcQFxQXwBcUFwAXxBesF6gXxBewF6wXxBe0F7AXxBe4F7QXxBe8F7gXxBeoF7wX1BfMF8gX1BfYF8wX2BfQF8wX2BfcF9AX3BfIF9AX3BfUF8gX4BfYF9QX4BfkF9gX5BfcF9gX5BfoF9wX6BfUF9wX6BfgF9QX7BfkF+AX7BfwF+QX8BfoF+QX8Bf0F+gX9BfgF+gX9BfsF+AX+BfwF+wX+Bf8F/AX/Bf0F/AX/BQAG/QUABvsF/QUABv4F+wUBBvIF8wUBBvMF9AUBBvQF8gUCBv8F/gUCBgAG/wUCBv4FAAYJBgQGAwYJBgoGBAYKBgUGBAYKBgsGBQYLBgYGBQYLBgwGBgYMBgcGBgYMBg0GBwYNBggGBwYNBg4GCAYOBgMGCAYOBgkGAwYPBgoGCQYPBhAGCgYQBgsGCgYQBhEGCwYRBgwGCwYRBhIGDAYSBg0GDAYSBhMGDQYTBg4GDQYTBhQGDgYUBgkGDgYUBg8GCQYVBhAGDwYVBhYGEAYWBhEGEAYWBhcGEQYXBhIGEQYXBhgGEgYYBhMGEgYYBhkGEwYZBhQGEwYZBhoGFAYaBg8GFAYaBhUGDwYbBhYGFQYbBhwGFgYcBhcGFgYcBh0GFwYdBhgGFwYdBh4GGAYeBhkGGAYeBh8GGQYfBhoGGQYfBiAGGgYgBhUGGgYgBhsGFQYhBhwGGwYhBiIGHAYiBh0GHAYiBiMGHQYjBh4GHQYjBiQGHgYkBh8GHgYkBiUGHwYlBiAGHwYlBiYGIAYmBhsGIAYmBiEGGwYnBiIGIQYnBigGIgYoBiMGIgYoBikGIwYpBiQGIwYpBioGJAYqBiUGJAYqBisGJQYrBiYGJQYrBiwGJgYsBiEGJgYsBicGIQYtBigGJwYtBi4GKAYuBikGKAYuBi8GKQYvBioGKQYvBjAGKgYwBisGKgYwBjEGKwYxBiwGKwYxBjIGLAYyBicGLAYyBi0GJwYzBgMGBAYzBgQGBQYzBgUGBgYzBgYGBwYzBgcGCAYzBggGAwY0Bi4GLQY0Bi8GLgY0BjAGLwY0BjEGMAY0BjIGMQY0Bi0GMgY4BjYGNQY4BjkGNgY5BjcGNgY5BjoGNwY6BjUGNwY6BjgGNQY7BjkGOAY7BjwGOQY8BjoGOQY8Bj0GOgY9BjgGOgY9BjsGOAY+BjwGOwY+Bj8GPAY/Bj0GPAY/BkAGPQZABjsGPQZABj4GOwZBBj8GPgZBBkIGPwZCBkAGPwZCBkMGQAZDBj4GQAZDBkEGPgZEBjUGNgZEBjYGNwZEBjcGNQZFBkIGQQZFBkMGQgZFBkEGQwZMBkcGRgZMBk0GRwZNBkgGRwZNBk4GSAZOBkkGSAZOBk8GSQZPBkoGSQZPBlAGSgZQBksGSgZQBlEGSwZRBkYGSwZRBkwGRgZSBk0GTAZSBlMGTQZTBk4GTQZTBlQGTgZUBk8GTgZUBlUGTwZVBlAGTwZVBlYGUAZWBlEGUAZWBlcGUQZXBkwGUQZXBlIGTAZYBlMGUgZYBlkGUwZZBlQGUwZZBloGVAZaBlUGVAZaBlsGVQZbBlYGVQZbBlwGVgZcBlcGVgZcBl0GVwZdBlIGVwZdBlgGUgZeBlkGWAZeBl8GWQZfBloGWQZfBmAGWgZgBlsGWgZgBmEGWwZhBlwGWwZhBmIGXAZiBl0GXAZiBmMGXQZjBlgGXQZjBl4GWAZkBl8GXgZkBmUGXwZlBmAGXwZlBmYGYAZmBmEGYAZmBmcGYQZnBmIGYQZnBmgGYgZoBmMGYgZoBmkGYwZpBl4GYwZpBmQGXgZqBmUGZAZqBmsGZQZrBmYGZQZrBmwGZgZsBmcGZgZsBm0GZwZtBmgGZwZtBm4GaAZuBmkGaAZuBm8GaQZvBmQGaQZvBmoGZAZwBmsGagZwBnEGawZxBmwGawZxBnIGbAZyBm0GbAZyBnMGbQZzBm4GbQZzBnQGbgZ0Bm8GbgZ0BnUGbwZ1BmoGbwZ1BnAGagZ2BkYGRwZ2BkcGSAZ2BkgGSQZ2BkkGSgZ2BkoGSwZ2BksGRgZ3BnEGcAZ3BnIGcQZ3BnMGcgZ3BnQGcwZ3BnUGdAZ3BnAGdQY="}
// 원본 9명의 머리카락(구역 20)만 반 mm로 보관. 얼굴·눈썹·귀와 머리 뼈는 건드리지 않는다.
const locks=new Map()
function hair(g,s,c,ctx){
 const id=s.base
 if(!locks.has(id)){
   const bin=atob(fibres[id]),q=new DataView(Uint8Array.from(bin,t=>t.charCodeAt(0)).buffer)
   locks.set(id,Array.from({length:bin.length/2},(_,i)=>q.getInt16(i*2,true)))
 }
 const data=locks.get(id),count=data[0],i0=g.R.length,a=s.style
 for(let i=0;i<count;i++){
  let off=i*4+1,x=data[off]*.5,y=data[off+1]*.5,z=data[off+2]*.5,l=data[off+3]/120
  const f=sm(1580,1410,y),b=sm(-50,-89,z),low=sm(1540,1425,y),crown=sm(1600,1700,y)
  const wave=s.wave*f*sin((y-1340)*.039+x*.018)
  x=x*(1+(s.width-1)*f)+wave+low*s.sweep
  z+=s.wave*f*.63*cos((y+x*.6)*.036)-max(0,s.len-1)*29*b
  if(y<1530)y-= (s.len-1)*(1530-y)
  if(/high/.test(a)){y+=b*56;z-=b*13}
  if(/soft|volume/.test(a)){x*=1+.07*crown;y+=crown*8}
  if(/curl/.test(a))z+=sm(1450,1370,y)*cos(x*.064)*9
  if(/clip/.test(a))x+=5*f
  if(/silver/.test(a))l*=1+.12*sin(x*.26+z*.17)
  g.pt([x,y,z],dim(c,clamp(l,.63,1.65)),head,.68)
 }
 for(let i=1+count*4;i<data.length;i++)g.I.push(i0+data[i])
 if(/knot|bun/.test(a)){
   const y=/high/.test(a)?1656:1511,z=/high/.test(a)?-76:-105
   g.oval([0,y,z],58,51,46,c,head,18,10,.7)
   for(let j=0;j<4;j++)g.cord(Array.from({length:13},(_,i)=>{let t=PI*i/12;return [56*cos(t),y+24-j*13+8*cos(t),z-44*sin(t)]}),5,dim(c,1.1-j*.075),head)
 }
 if(/tail/.test(a)){
  const high=/high/.test(a),h=high?1630:1534
  for(let j=-1;j<=1;j++)g.cord([[j*10,h,-68],[j*14,h-14,-102],[j*16,h-36,-134],[j*17,h-78,-153],[j*18+6,h-129,-157],[j*15+20,h-182,-143],[j*11+26,h-204,-153]],[17,14,21,20,18,13,3],dim(c,1+j*.12),head,9)
  g.oval([0,h-22,-108],36,22,18,dim(c,.72),head)
 }
 if(/clip/.test(a)){
   g.cord([[84,1585,52],[90,1594,20],[91,1606,-15]],4.5,gold,head)
   g.oval([89,1590,35],5,6,5,pearl,head,8,4)
 }
 if(/band/.test(a))g.cord(Array.from({length:23},(_,i)=>{const a=i*PI/22;return [94*cos(a),1551+152*sin(a),14+22*sin(a)]}),7,0x563b34,head,7)
}
// 공통 등록부의 parts는 미터 단위. 경계 정점도 관절 혼합값과 착석 보정을 따로 갖는다.
function pieces(g){
 const m=new Map()
 for(let i=0;i<g.I.length;i+=3){
   const off=g.I[i]*4,j=g.J,cl=j[off+3]
   let k=j[off+(j[off+2]>.5?1:0)]
   if(cl===7&&g.P[g.I[i]*3+1]>889)k=0
   if((cl===2||cl===3)&&g.P[g.I[i]*3+1]<1036)k=(cl===2?10:13)
   if(!m.has(k))m.set(k,{map:new Map(),part:{관절:k,position:[],color:[],index:[],blend34:[],seat34:[],rough34:[]}})
   const {map,part:q}=m.get(k)
   for(let a=i;a<i+3;a++){
    const v=g.I[a]
    if(!map.has(v)){
     map.set(v,map.size)
     for(let j=0;j<3;j++){q.position.push(g.P[3*v+j]/1000);q.color.push(clamp(g.C[3*v+j]/255)**2.2);q.seat34.push(g.D[3*v+j]/1000)}
     q.blend34.push(...g.J.slice(4*v,4*v+4));q.rough34.push(g.R[v])
    }
    q.index.push(map.get(v))
   }
 }
 return Array.from(m.values(),v=>v.part)
}
function model(s,ctx,e={}){
 const g=cloth(),c=ctx.색
 switch(s.code){
 case 'O':case 'T':upper(g,s,c,ctx,s.code==='O',e.이너);break
 case 'B':lower(g,s,c,ctx,e.덮임,e.신발);break
 case 'G':bag(g,s,c,ctx);break
 case 'H':hair(g,s,c,ctx);break
 case 'S':shoes(g,s,c,ctx);break
 case 'A':accessory(g,s,c,ctx);break
 }
 return g
}
function build(s,ctx){
 let g=model(s,ctx)
 if(ctx.상태==='팔걸이'&&s.code==='O'){
  // 소매를 안쪽에 접어 왼쪽 아래팔에 걸친다.
  for(let i=0;i<g.R.length;i++){
   const x=g.P[3*i],y=g.P[3*i+1],z=g.P[3*i+2],d=1140-y
   g.P.splice(i*3,3,184+z*.38+Math.sign(d)*min(62,abs(d)*.39),978-hypot(33,d*.61),-2+x*.63)
   g.J.splice(i*4,4,10+3,13,0,0);g.D.fill(0,3*i,3*i+3)
  }
 }
 return {형:s.kind,무늬:s.pattern,간격:s.step*.001,두께:s.thick*.001,배색:s.accent,원형:s.base?'guest_'+s.base:undefined,parts:pieces(g),세모:g.I.length/3,전체옷감34:true}
}
// 같은 손님의 옷은 이동 순서와 카메라에 상관없이 유지한다. 명부를 한 번 만들면 겹치는 차림을 건너뛴다.
const getS=o=>o&&spec.get(o.id)
function signature(L){
 const o=getS(L.O),b=getS(L.B)
 const mask=o&&o.hem<=b.hem+9
 return [L.O||L.T,mask?null:L.B,L.S].map(v=>v?v.id+'-'+v.색:'').join('/')
}
function roster(명부,계절=W.season()){
 const used=new Set(),byId=new Map()
 for(const {id,나이} of [...명부].sort((a,b)=>String(a.id)<String(b.id)?-1:String(a.id)>String(b.id)?1:0)){
  if(id==null||byId.has(id))throw Error('명부에 손님 번호가 없거나 겹칩니다')
  byId.set(id,choose(id,나이,계절,used))
 }
 return byId
}
function choose(id,나이,계절=W.season(),used=new Set(),fixed={}){
 if(!(Number.isInteger(나이)&&나이>=20&&나이<=79&&W.seasons.includes(계절)))throw RangeError('성인 여성 20~79세, 사계절')
 const pool={}
 for(let code of Object.keys(slots))pool[code]=W.find({칸:slots[code],누구:'여',나이,계절}).filter(o=>spec.has(o.id))
 for(let tr=0;tr<128;tr++){
  let seed=[id,계절,tr].join('/'),n=k=>W.hash(seed+'/'+k),L={id,나이,계절}
  const pick=(k,ok=()=>true,force=0)=>{
   const f=force||fixed[k],P=pool[k].filter(o=>(!f||idFor(k,f)===o.id)&&ok(getS(o)))
   if(!P.length)throw Error('대상에 맞는 품목 없음 '+[id,나이,계절,k,f])
   const o=P[n(k)%P.length],색=o.색[(fixed[k+'c']??n(k+'색'))%o.색.length]
   return L[k]={id:o.id,색}
  }
  const t=pick('T'),top=getS(t)
  if(계절==='겨울'||fixed.O||fixed.O!==0&&n('겉')%100<({봄:60,여름:18,가을:79})[계절]||/sleeveless/.test(top.style))pick('O',s=>!/sleeveless/.test(top.style)||/shirt/.test(s.style))
  const o=getS(L.O)
  const b=pick('B',s=>!o||o.hem>850||s.kind==='바지'&&s.fl<79||s.kind==='치마'&&s.fl<=230||top.match||fixed.B,top.match)
  if(top.match)b.색=t.색
  const bottom=getS(b)
  pick('S',s=>!!fixed.S||!(s.kind==='부츠'&&bottom.kind==='바지'&&s.hem>230&&bottom.fl>60))
  pick('G');pick('H')
  if(fixed.A||fixed.A!==0&&n('소품')%100<({봄:16,여름:24,가을:34,겨울:65})[계절])pick('A')
  const key=signature(L)
  if(!used.has(key)){used.add(key);return L}
 }
 throw Error('옷 조합 소진')
}
function ensemble(L){
 let list=[],o=getS(L.O),b=getS(L.B),sh=getS(L.S)
 for(let k of ['T','B','O','S','G','A','H']){
   if(!L[k]||k==='T'&&L.O)continue
   const s=getS(L[k]),ctx={...L[k],계절:L.계절,나이:L.나이,상태:L[k].상태||'착용'}
   const param={이너:L.T.색,덮임:o&&o.hem<850?o.hem:0,신발:sh.kind==='부츠'?sh.hem:0}
   let g=model(s,ctx,param)
   if(L.G&&(k==='T'||k==='O')){
    // 가방끈이 지나는 허리 옆에서는 옷 안쪽에 주름을 잡고 겨드랑이 쪽 소매에 여유를 준다.
    for(let j=0;j<g.R.length;j++){
     const q=j*3,u=g.P[q],y=g.P[q+1],x=abs(u),w=sm(1008,1072,y)*sm(1206,1121,y)
     if(!w||x<70)continue
     const cls=g.J[j*4+3]
     if(cls===0)g.P[q]=Math.sign(u)*mix(x,min(129,x*.999),w)
     if(cls===2||cls===3)g.P[q]=Math.sign(u)*mix(x,x+.65*max(0,151-x),w)
    }
   }
   if(k==='B'){
     const cover=o||getS(L.T),v=cover.hem,deep=v<860
     // 겉에서 보이지 않는 허리 안쪽을 정리한다. 두 겹이 같은 깊이에 그려지지 않는다.
     const hidden=deep?max(s.hem+8,v+42):min(1050,v+40)
     for(let j=0;j<g.R.length;j++){
       let t=sm(v-12,hidden,g.P[3*j+1])
       if(deep&&g.P[3*j+1]>hidden)t=1
       const f=deep?.29:.14
       g.P[j*3]*=1-t*f;g.P[j*3+2]*=1-t*(f+.12)
     }
     if(deep&&s.hem<v){
       const I=g.I;g.I=[]
       for(let j=0;j<I.length;j+=3)if(min(...I.slice(j,j+3).map(x=>g.P[3*x+1]))<=hidden)g.I.push(I[j],I[j+1],I[j+2])
     }else if(deep&&s.hem>=v&&s.kind==='치마'){
       const I=g.I;g.I=[]
       for(let j=0;j<I.length;j+=3)if(g.J[I[j]*4+3]!==7)g.I.push(I[j],I[j+1],I[j+2])
     }
   }
   list.push({k,s,g})
 }
 return list
}
const W=root.ANS_WARDROBE
if(!W||W.version!==34)throw Error('wardrobe34.js 34 필요')
if(W.get('W34_T01'))return
const slots={T:'윗옷',B:'아래',O:'겉옷',S:'신발',G:'가방',H:'머리',A:'소품'}
const palette={
 flower:'f5ece0 f2c9c4 aac8dc a0bcab dcbfcc e4d3b9 35445c 82505b',
 spring:'c5d6cc f3e6cb f4ddde 9bb3ca d3d0e3 bb846c 445161 876865',
 marine:'f6f3e9 274362 83b9cd 88a797 ca846d d7be8f 35585b 492f39',
 cool:'f2eada beccdb 89b0a6 c9b7b8 dec7a5 a9b7c2 5c7582 434c67',
 earth:'c8a67c 945d44 b88146 735b46 656a47 7e4850 344959 d9c6a9',
 wool:'e6d9cb b8aca2 895958 48536c 344c47 5a4646 725269 2b2c32',
 calm:'20242d 323e57 554647 56615f 867973 b09a80 d9c6ac c3b8a8',
 jean:'31405a 526986 87a1b7 242d3e 393a41 b7c7cb 424954 627486',
 coat:'baa386 c9b994 e3d9c5 736456 5e675e 334154 322e33 8b5354',
 down:'22252c e6dfd5 4c515a 2f4242 384354 7f5c61 877866 aeb1b4',
 leather:'30282a 744838 8e6240 282a30 643743 bc9a79 3c4b45 e0d5c2',
 shoe:'e8e4d9 282c32 424d68 88746b d6c6af 908e89 9b6659 334440',
 hair:'211d1f 332822 483328 5b4336 423735 302c2b 6b4932 553a33',
 ash:'372f31 55483f 665754 857a71 b1a39a 766966 4b4644 9d9690',
 gem:'814247 a46649 334761 376758 cab080 e1d1b7 877184 463638'}
const spec=new Map(),idFor=(k,j)=>'W34_'+k+String(j).padStart(2,'0')
function table(code,src){
 const 칸=slots[code]
 src.trim().split('\n').forEach((line,i)=>{
  const [name,seasons,age,pal,kind,style,pattern,aa,bb,cc='0',dd='0',ee='0',ff='0']=line.split(/ +/)
  const id=idFor(code,i+1),s={id,code,name,kind,style,pattern,hem:+aa,fl:+bb,fit:+cc,sleeve:+bb,thick:'TO'.includes(code)?+dd:0,step:+ee||32,accent:0xdcc6a4}
  if(code==='H')Object.assign(s,{step:32,base:aa,len:+bb,width:+cc,wave:+dd,sweep:+ee})
  if(code==='T'&&/dress/.test(style))s.match=+ff
  spec.set(id,s)
  const ageRange=age==='*'?full:age.split('-').map(Number)
  W.add({id,이름:name.replaceAll('_',' '),칸,누구:'여',나이:ageRange,계절:[...seasons].map(v=>W.seasons[+v-1]),색:palette[pal].split(' ').map(x=>parseInt(x,16)),모양:ctx=>build(s,ctx),...(s.match?{짝:idFor('B',s.match)}:{})})
 })
}
// 이름, 계절, 나이, 팔레트, 형, 재단, 무늬, 밑단, 소매끝, 여유, 두께, 무늬 간격, 연결할 치맛단
table('T',`
리본_블라우스 1 20-59 flower 블라우스 blouse-tie 민무늬 967 802 3 4
브이넥_얇은_니트 13 * spring 니트 vneck-knit 골지 926 801 2 5 11
잔꽃_셔링_블라우스 12 * flower 블라우스 blouse-puff 잔꽃 933 969 6 4 34
단가라_보트넥 13 * marine 니트 knit-trim 가로줄 930 881 3 5 31
옥스퍼드_포켓셔츠 13 20-69 cool 블라우스 shirt-pocket 세로줄 908 792 4 5 26
진주단추_니트 13 35-79 spring 니트 knit-button-trim 골지 924 817 1 6 14
면_반팔티 12 * marine 반팔 tee 민무늬 935 1152 5 4
피케_반팔 2 * marine 반팔 polo-trim 배색 917 1128 6 4
린넨_오픈칼라 2 * cool 반팔 linen-pocket 민무늬 907 1082 7 4
퍼프소매_도트 2 20-54 flower 반팔 blouse-puff 도트 962 1165 1 3 31
민소매_이너 2 20-64 cool 반팔 sleeveless 민무늬 966 1322 0 3
린넨_셔츠원피스 2 * marine 블라우스 dress-shirt-belt 민무늬 983 1098 0 4 32 17
꽃무늬_랩원피스 12 20-69 flower 블라우스 dress-wrap-vneck 잔꽃 986 1150 0 4 35 18
배색_반팔니트 2 * spring 반팔 knit-trim 가로줄 945 1114 0 5 39
보송한_케이블니트 34 * earth 니트 knit-cable 민무늬 904 797 4 9
가을_체크셔츠 3 * earth 블라우스 shirt-pocket 체크 884 786 5 6 44
스웨이드톤_타이 3 30-79 earth 블라우스 blouse-tie 세로줄 947 804 3 6 19
골지_반목니트 34 * wool 니트 high-rib 골지 963 798 0 7 12
울_폴로니트 34 35-79 wool 니트 polo-button 골지 924 826 2 7 14
베이직_목폴라 4 * wool 니트 high-knit 민무늬 942 783 1 8
캐시미어_라운드 4 * spring 니트 knit-trim 골지 915 789 4 8 15
니트_원피스 34 * wool 니트 dress-high-rib 골지 982 790 0 8 12 19
하프집업_스웨터 4 20-64 down 니트 high-zip-button 배색 891 785 5 9
울_헤링본_셔츠 34 40-79 wool 블라우스 shirt-trim 헤링본 911 805 2 8 28`)
table('B',`
스트레이트_데님 1234 * jean 바지 denim 민무늬 103 65
롤업_청바지 123 20-59 jean 바지 denim-turn 민무늬 171 67
턱_슬랙스 134 * calm 바지 taper 민무늬 116 62
와이드_슬랙스 1234 * calm 바지 wide 세로줄 94 84 0 0 19
린넨_통바지 2 * cool 바지 wide 민무늬 166 83
8부_밴딩팬츠 12 * calm 바지 taper-turn 민무늬 225 68
세미_부츠컷 13 20-59 jean 바지 denim-bootcut 민무늬 99 62
버뮤다_반바지 2 20-54 cool 바지 short-turn 민무늬 561 78
카고_팬츠 123 20-44 calm 바지 cargo-jog 민무늬 149 69
체크_울바지 34 * wool 바지 wide 체크 104 75 0 0 39
기모_슬림 4 * calm 바지 taper 민무늬 98 50
코듀로이_팬츠 34 30-79 earth 바지 cord 골지 113 73 0 0 10
잔주름_미디 13 * calm 치마 pleat 민무늬 382 247
데님_앞단추 123 20-54 jean 치마 denim-button 민무늬 494 208
체크_플리츠 134 20-64 wool 치마 pleat 체크 544 242 0 0 53
새틴_랩스커트 123 * flower 치마 wrap 민무늬 287 230
린넨_플레어 12 * marine 치마 button 민무늬 339 278
잔꽃_플레어 12 20-69 flower 치마 flare 잔꽃 301 264 0 0 35
골지_펜슬 34 * wool 치마 pencil 골지 350 192 0 0 12
배색_울_미디 34 35-79 calm 치마 trim 헤링본 406 222 0 0 27`)
table('O',`
더블_트렌치 13 * coat 코트 trench-double 민무늬 468 780 3 12
하프_트렌치 1 * spring 코트 trench 민무늬 715 811 3 10
배색_숏가디건 13 20-59 spring 가디건 cardi-trim 골지 936 804 3 7 14
롱_오픈가디건 13 * flower 가디건 cardi-open 민무늬 651 844 5 8
봄_트위드 1 * spring 가디건 jacket-tweed-trim 체크 893 835 1 10 23
간절기_야상 13 20-69 calm 가디건 zip-pocket 민무늬 756 793 5 11
시스루_셔츠 2 20-64 cool 가디건 summer-shirt-open 세로줄 899 959 7 4 25
린넨_재킷 2 * marine 가디건 summer-jacket-open 민무늬 884 927 5 6
얇은_그물가디건 2 * spring 가디건 summer-cardi 골지 911 857 3 4 13
체크_테일러드 3 * earth 코트 suit-jacket 체크 802 800 2 11 49
가죽_라이더 3 20-59 leather 가디건 hide-zip 민무늬 932 790 1 10
브이넥_울가디건 3 * wool 가디건 cardi-button 골지 878 789 6 10 17
스웨이드_블루종 3 * earth 가디건 high-zip 민무늬 909 780 4 11
헤링본_재킷 34 * wool 코트 jacket-double 헤링본 785 789 4 12 22
캐시미어_롱코트 4 * coat 코트 coat-belt 민무늬 284 776 5 15
더블_울코트 4 * wool 코트 coat-double 헤링본 478 775 4 15 21
누빔_숏패딩 4 20-65 down 패딩 down-zip 누빔 866 777 2 24 76
벨트_롱패딩 4 * down 패딩 down-belt-zip 누빔 323 774 2 25 76
경량_하프패딩 34 35-79 down 패딩 down-button 누빔 657 790 2 17 76
배색_무스탕 4 20-69 leather 코트 hide-trim-jacket 배색 743 787 3 14`)
table('S',`
리본_발레플랫 12 20-54 leather 단화 bow 민무늬 90 0 11
스트랩_메리제인 123 20-64 leather 단화 mary-square 민무늬 98 0 15
금속장식_로퍼 134 * leather 단화 loafer 민무늬 103 0 21
스퀘어_로퍼 13 * shoe 단화 loafer-square 민무늬 106 0 26
슬링백_플랫 12 * leather 단화 point-flat 민무늬 92 0 14
코트_스니커즈 1234 * shoe 운동화 court 민무늬 104 0 24
배색_러닝화 1234 * shoe 운동화 run 배색 107 0 32
캔버스_슬립온 123 * shoe 운동화 slip 민무늬 94 0 19
교차끈_샌들 2 * leather 단화 sandal-strap 민무늬 87 0 13
배색_슬라이드 2 20-59 cool 단화 sandal-duo 민무늬 83 0 22
나무굽_샌들 2 * shoe 단화 sandal-wood-strap 민무늬 90 0 29
첼시_부츠 34 * leather 부츠 chelsea 민무늬 185 0 24
버클_앵클부츠 34 * leather 부츠 buckle 민무늬 225 0 27
롱_라이딩부츠 34 20-64 leather 부츠 wide-buckle 민무늬 408 0 25
퍼_부츠 4 * coat 부츠 fur 민무늬 244 0 30
통넓은_하프부츠 4 * leather 부츠 wide 민무늬 325 0 21`)
table('G',`
소가죽_숄더토트 1234 * leather 토트 shop 민무늬 117 127
캔버스_쇼퍼 123 * cool 토트 canvas-shop 배색 154 144
라탄_바구니 12 * coat 토트 weave-bucket 민무늬 129 139
스웨이드_호보 34 * earth 토트 soft-half 민무늬 92 137
누빔_토트 34 * wool 토트 quilt 민무늬 121 109
미니_버킷 1234 20-59 leather 토트 bucket-soft 민무늬 90 81
새들_크로스 1234 * leather 크로스 saddle-soft 민무늬 80 106
체인_미니백 1234 20-59 gem 크로스 chain-flap 민무늬 61 88
퀼팅_플랩 134 * leather 크로스 quilt-flap 민무늬 76 115
반달_슬링 1234 * calm 크로스 soft-half 민무늬 70 133
여행용_파우치 1234 * marine 크로스 sport-back 민무늬 83 103
은장_카메라백 1234 * gem 크로스 silver 민무늬 69 95
미니_백팩 1234 20-59 leather 배낭 round 민무늬 107 102
경량_배낭 1234 * calm 배낭 sport-soft 민무늬 151 133
각진_백팩 134 * leather 배낭 square 민무늬 152 121
직조_크로스 12 * spring 크로스 weave-soft 민무늬 80 117`)
table('H',`
턱선_단발 1234 * hair 단발 short 민무늬 01 .90 1 0 0
안쪽_C컬 1234 * hair 단발 curl 민무늬 01 1.28 1.07 4 0
핀_비대칭보브 1234 20-64 hair 단발 clip 민무늬 01 1.14 .97 2 10
낮은_시뇽 1234 * hair 올림 bun 민무늬 05 1 1 0 0
높은_번 1234 20-54 hair 올림 high-bun 민무늬 03 .75 1 0 0
반묶음_단발 1234 20-59 hair 단발 knot 민무늬 01 1.21 .94 0 0
높은_포니테일 1234 20-54 hair 묶음 high-tail 민무늬 03 .82 1 0 0
낮은_포니테일 1234 * hair 묶음 tail 민무늬 15 .96 1 0 -4
중간길이_직모 1234 20-64 hair 중단발 straight 민무늬 19 .86 .98 0 0
레이어드_웨이브 1234 20-59 hair 긴머리 curl 민무늬 09 1.05 1 9 0
긴_생머리 1234 20-54 hair 긴머리 straight 민무늬 13 1.44 1.03 0 0
머리띠_중단발 1234 20-49 hair 중단발 band 민무늬 13 .85 1.01 4 0
옆가르마_긴머리 1234 20-54 hair 긴머리 clip 민무늬 19 1.39 .98 3 14
쇄골_S컬 1234 20-69 hair 중단발 curl 민무늬 13 .97 1.06 9 -6
볼륨_쇼트 1234 35-79 hair 짧은머리 volume 민무늬 17 .83 .95 2 0
옆핀_웨이브 1234 35-79 hair 짧은머리 clip-curl 민무늬 17 1.15 1 5 5
은빛_보브 1234 55-79 ash 단발 silver 민무늬 01 .82 1.05 2 0
자연스러운_숏펌 1234 45-79 ash 짧은머리 soft 민무늬 06 1 1 4 -2
볼륨_셋팅펌 1234 50-79 ash 짧은머리 volume-curl 민무늬 17 1.33 1.09 6 0
단정한_뒤묶음 1234 45-79 ash 올림 silver 민무늬 15 .86 1 0 0`)
table('A',`
접은_양산 2 * flower 양산 parasol 민무늬 0 0
얇은_머플러 13 * gem 목도리 muffler 민무늬 0 0
울_목도리 4 * wool 목도리 scarf-wide 체크 0 0 0 0 35
니트_장갑 4 * calm 장갑 glove 골지 0 0
목도리와_장갑 4 * gem 목도리 scarf-glove 민무늬 0 0
꽃_브로치 13 * gem 브로치 brooch 민무늬 0 0`)
// 선택 연결부. ci/17의 같은 뼈 텍스처와 셰이더를 쓰고 원본 파일과 원본 기하는 변경하지 않는다.
function shader(source){
 const drapeGL=`
 if(cls==7){
  float L=aW.y,leg=1.-smoothstep(.775,.927,p.y),knee=1.-smoothstep(.419,.570,p.y);
  float S=clamp(iA.z,0.,1.),T=(1.-S)*leg;
  bone(0,p,n,(1.-S)*(1.-leg),P,N);
  bone(3,p,n,T*(1.-knee)*(1.-L),P,N);
  bone(6,p,n,T*(1.-knee)*L,P,N);
  bone(4,p,n,T*knee*(1.-L),P,N);
  bone(7,p,n,T*knee*L,P,N);
  bone(0,p+d,normalize(n+vec3(0.,.73*n.z*leg*(1.-knee),0.)),S,P,N);
 }else if(cls==8){
  int row=int(iA.x+.5);
  vec3 wrist=vec3(texelFetch(bones,ivec2(42,row),0).w,texelFetch(bones,ivec2(43,row),0).w,texelFetch(bones,ivec2(44,row),0).w);
  vec3 hip=vec3(texelFetch(bones,ivec2(0,row),0).w,texelFetch(bones,ivec2(1,row),0).w,texelFetch(bones,ivec2(2,row),0).w);
  bone(0,p+vec3(-.169,.145,.004),n,1.,P,N);P+=wrist-hip;
 }else `
 const patternGL=`
 vec4 t=vec4(1.);
 if(vT.z<9.){t=texture2D(map,vT.xy);if(vT.z>.5&&t.a<.3)discard;}
 else{
  vec2 q=vT.xy;int i=int(vT.z+.5)-10;
  float aa=1.-smoothstep(.32,.88,max(fwidth(q.x),fwidth(q.y)));
  vec2 u=abs(fract(q)-.5);float a=0.;
  if(i==3)a=-.29*step(.34,u.x)-.27*step(.34,u.y)+.32*step(.47,max(u.x,u.y));
  if(i==4)a=.51*(1.-smoothstep(.095,.16,length(u)));
  if(i==5)a=.105*cos(q.x*6.283);
  if(i==8)a=.16*cos(6.283*(u.x*2.8+q.y));
  if(i==9){vec2 v=fract(q)-.5;float d=length(v),h=.18+.055*cos(5.*atan(v.y,v.x));vec3 fl=mix(vec3(1.24,.78,.86),vec3(.76,.44,.53),step(.43,fract(floor(q.x)*.17+floor(q.y)*.33)));
   t.rgb=mix(vec3(1.),fl,(1.-smoothstep(h-.03,h+.03,d))*aa);if(d<.057)t.rgb=mix(vec3(1.),vec3(1.05,.83,.56),aa);}
  t.rgb*=1.+aa*a;
 }`
 const vs=source.vertexShader.replace('if(cls>=2){','if(cls>=2&&cls<=5){').replace('if(cls==2||cls==3){',drapeGL+'if(cls==2||cls==3){').replace('vC=c;vT=vec3(tri?vec2(.003):aT,float(z-zone*10));',`
  vC=c;vT=vec3(tri?vec2(.003):aT,float(z-zone*10));
  if(z>=90){vT=vec3(aT,float(z-80));if(z==100)vC=iS.rgb;if(z==101)vT=vec3(0.,0.,10.);}`)
 const fabric=vs.replace('vec3 P=vec3(0.),N=vec3(0.);',`  // 몸 너비가 달라져도 목 옆에서 소매산까지의 앞면 경사를 유지한다.
  if(p.y>1.285&&(cls==2||cls==3||cls==0&&aJ.x==0.)&&aC.a*255.>89.){
    float u=smoothstep(1.285,1.37,p.y);
    p.y+=(.9209-iA.y)*.434812375*max(0.,abs(p.x)-.062)*u;
  }
  vec3 P=vec3(0.),N=vec3(0.);`).replace('vN=N;vX=P;vM=aM;',`
  // 팔꿈치가 많이 접히면 안쪽 천과 살이 팔을 반으로 나누는 면의 양쪽에 놓이도록 한다.
  // 손목이 꺾이면 소매와 장갑의 시보리를 아래팔 쪽으로 조금 당긴다.
  if((cls==2||cls==3)&&p.y<1.26){
    int j=cls==2?27:36;int r=int(iA.x+.5);
    vec4 ex=texelFetch(bones,ivec2(j+3,r),0),ey=texelFetch(bones,ivec2(j+4,r),0),ez=texelFetch(bones,ivec2(j+5,r),0);
    vec3 E=vec3(ex.w,ey.w,ez.w),F=normalize(vec3(ex.y,ey.y,ez.y));
    if(p.y<.927&&aC.a*255.<99.5){
      vec3 D=normalize(vec3(texelFetch(bones,ivec2(j+6,r),0).y,texelFetch(bones,ivec2(j+7,r),0).y,texelFetch(bones,ivec2(j+8,r),0).y));
      float fold=1.-smoothstep(.39,.958,dot(D,F));
      P-=F*fold*.040*(1.-smoothstep(.789,.927,p.y));
    }
    if(p.y>.806){
      vec3 U=normalize(vec3(texelFetch(bones,ivec2(j,r),0).y,texelFetch(bones,ivec2(j+1,r),0).y,texelFetch(bones,ivec2(j+2,r),0).y));
      float t=1.036-p.y;
      vec3 axis=normalize(U+F)*sign(t);
      float w=(1.-smoothstep(-.72,-.26,dot(U,F)))*(1.-smoothstep(.175,.222,abs(t)));
      P+=axis*w*max(0.,abs(t)*.137-dot(P-E,axis));
    }
  }
  // 같은 쪽 손바닥과 치맛자락 사이를 접어 넣는다. 착석 시에는 무릎 위를 눌러 준다.
  if((cls==7||cls==0&&(aJ.x==0.||aJ.x==3.||aJ.x==6.))&&aC.a*255.>89.&&aC.a*255.<99.5&&p.y>.44&&p.y<1.02){
    bool left=p.x>0.;int hand=left?42:33;int r=int(iA.x+.5);
    vec4 a=texelFetch(bones,ivec2(hand,r),0),b=texelFetch(bones,ivec2(hand+1,r),0),c=texelFetch(bones,ivec2(hand+2,r),0);
    vec3 W=vec3(a.w,b.w,c.w),f=vec3(a.y,b.y,c.y);
    vec3 X=normalize(vec3(texelFetch(bones,ivec2(0,r),0).x,texelFetch(bones,ivec2(1,r),0).x,texelFetch(bones,ivec2(2,r),0).x))*sign(p.x);
    float q=clamp(dot(P-W,f)/max(.001,dot(f,f)),-.79,1.05);
    vec3 delta=P-W-q*f;
    float dx=dot(delta,X),sep=length((delta-X*dx)*vec3(1.,mix(1.,.61,smoothstep(.81,1.05,q)),1.));
    float w=(1.-smoothstep(.044,cls==7?.108:.151,sep))*smoothstep(.038,.107,abs(p.x))*(1.-iA.z);
    P-=X*min(.122,max(0.,dx+.030+.034*smoothstep(-.01,.86,q)+.012*(1.-smoothstep(-.58,-.16,q))))*w;
    float lap=(1.-smoothstep(.074,.144,length(delta.xz)))*iA.z;
    P.y-=min(.134,max(0.,delta.y+.039))*lap;
  }
  vN=N;vX=P;vM=aM;`)
 const fs=source.fragmentShader.replace('vec4 t=texture2D(map,vT.xy);if(vT.z>.5&&t.a<.3)discard;',patternGL)
 if(!vs.includes('cls==7')||!vs.includes('z>=90')||!fs.includes('int i=int(vT.z'))throw Error('ci/17과 다른 셰이더')
 return {vertexShader:fabric,fragmentShader:fs}
}
const fields={aP:3,aD:3,aJ:4,aW:4,aN:4,aC:4,aM:4,aT:2}
function native(T,source,L){
 const G=new T.InstancedBufferGeometry(),A=source.attributes,I=source.index.array,arr={},idx=[],remap=new Map()
 for(let k in fields)arr[k]=[]
 const glove=/glove/.test(getS(L.A)?.style||''),glc=glove?dim(L.A.색,.72):null
 function read(k,i,j){const a=A[k],v=a.array[i*a.itemSize+j];return !a.normalized?v:v/(a.array instanceof Int16Array?32767:a.array instanceof Uint16Array?65535:255)}
 function transfer(i){
  if(remap.has(i))return remap.get(i)
  const o=arr.aP.length/3
  for(let k in fields)for(let j=0;j<fields[k];j++)arr[k].push(read(k,i,j))
  if(glove&&read('aP',i,1)*2.04794<.86){for(let j=0;j<3;j++)arr.aC[o*4+j]=glc[j]/268;arr.aC[o*4+3]=101/255}
  remap.set(i,o);return o
 }
 const keep=i=>{const z=round(read('aC',i,3)*255);return z===10||z===80}
 for(let i=0;i<I.length;i+=3)if(keep(I[i])&&keep(I[i+1])&&keep(I[i+2]))idx.push(transfer(I[i]),transfer(I[i+1]),transfer(I[i+2]))
 const counts={원본:idx.length/3}
 for(let {s,g} of ensemble(L)){
  counts[s.id]=g.I.length/3
  const shift=arr.aP.length/3,ng=new T.BufferGeometry()
  ng.setAttribute('position',new T.Float32BufferAttribute(g.P,3));ng.setIndex(g.I);ng.computeVertexNormals()
  const N=ng.attributes.normal.array
  for(let i=0;i<g.R.length;i++){
    const j=4*i,q=3*i,J=g.J,R=g.R[i],x=g.P[q],y=g.P[q+1],z=g.P[q+2]
    arr.aJ.push(J[j],J[j+1],0,0);arr.aW.push(1-J[j+2],J[j+2],0,0)
    let nx=N[q],ny=N[q+1],nz=N[q+2],norm=abs(nx)+abs(ny)+abs(nz)||1;nx/=norm;ny/=norm
    if(nz<0){let a=nx;nx=(1-abs(ny))*(nx>=0?1:-1);ny=(1-abs(a))*(ny>=0?1:-1)}
    arr.aN.push(nx*.5+.5,ny*.5+.5,0,J[j+3]/255)
    for(let h=0;h<3;h++){
      arr.aP.push(g.P[q+h]*16/32767);arr.aD.push(g.D[q+h]*16/32767);arr.aC.push(g.C[q+h]/285)
    }
    arr.aC.push((R>1?100:90+W.patterns.indexOf(s.pattern))/255)
    arr.aT.push((x+z*.37)/s.step,y/s.step)
    arr.aM.push(min(.96,R),R<.41?.42:0,1,0)
  }
  for(let x of g.I)idx.push(shift+x)
  ng.dispose()
 }
 G.setIndex(idx)
 for(let k in arr)G.setAttribute(k,new T.Float32BufferAttribute(arr[k],fields[k]))
 G.setAttribute('position',G.attributes.aP)
 G.setAttribute('iR',new T.InstancedBufferAttribute(new Float32Array(1),1));G.instanceCount=1
 G.userData.세모=counts
 return G
}
function make(T,base,L){
 const src=[].concat(base.material)[0],cfg=shader(src),G=native(T,base.geometry,L)
 const mat=new T.ShaderMaterial({...cfg,uniforms:src.uniforms,defines:{NEAR:1,TWO:1},side:T.DoubleSide,toneMapped:false})
 const m=new T.Mesh(G,mat);m.frustumCulled=false;m.name='W34 '+L.id
 return m
}
function lap(seatH,H){return [-1,1].map(k=>({k:1,dir:[-k*.19,-.28,.94],wrist:[k*.133,seatH/H+.181,.234]}))}
root.ANS_WEAR34_W={lap,roster,signature,choose,make,shader,native,ensemble,spec,build,model,getS}})(typeof window==='undefined'?globalThis:window)

;
/* wardrobe34-M.js */
/* AN'S 남성 사계절과 커플룩 · ci/18 · 원본 staff6의 차렷 자세, +Z가 얼굴 쪽.
   모형 작성은 mm, 결과는 m. 체격·자세는 실행 중 원본의 24개 관절로만 조정한다.
   새 상표와 거리별 축약 단계가 없다. */
;(function(G){
'use strict'
const {PI,sin,cos,abs,min,max,pow,sqrt,round,atan2}=Math, tau=2*PI, sides=[-1,1]
const clamp=(x,a=0,b=1)=>max(a,min(x,b)), mix=(a,b,t)=>a+(b-a)*t, smooth=(l,h,x)=>{const a=clamp((x-l)/(h-l));return a*a*(3-2*a)}
const vsub=(a,b)=>a.map((x,i)=>x-b[i]),vadd=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,s)=>a.map(x=>x*s)
function unit(a){return mul(a,1/(Math.hypot(...a)||1))}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
function hex(a){return typeof a==='string'?Number.parseInt(a.replace('#',''),16):a}
const rgb=a=>[(a>>16)&255,(a>>8)&255,a&255],pack=(r,g,b)=>(clamp(round(r),0,255)<<16)|(clamp(round(g),0,255)<<8)|clamp(round(b),0,255)
function tint(c,f){return pack(...rgb(c).map(x=>x*f))}
function blend(a,b,t){let q=rgb(b);return pack(...rgb(a).map((x,i)=>mix(x,q[i],t)))}
const boneHand=s=>s<0?11:14,boneFoot=s=>s<0?5:8
function weights(x,y,z,r){
 if(typeof r==='number')return [r,1]
 const p=abs(x),L=x>0
 if(r==='arm'||r==='armSkin'){
  const a=L?12:9,h=L?23:22,f=r==='armSkin'?1:smooth(1375,1237,y)
  return [h,1-f,a,f]
 }
 if(r==='leg'){
  let n=L?6:3
  if(y<570){let w=smooth(566,421,y);return [n,1-w,n+1,w]}
  let t=smooth(955,815,y);return [0,1-t,n,t]
 }
 if(r==='neck')return [21,1]
 if(r==='coat'&&y<932){
  const f=smooth(922,775,y),l=smooth(-90,90,x)
  return [0,1-f,3,f*(1-l),6,f*l]
 }
 const t=smooth(948,1170,y)
 return [0,1-t,1,t]
}
class Mesh{
 constructor(id){this.id=id;this.p=[];this.c=[];this.j=[];this.w=[];this.a=[];this.d=[];this.i=[];this.m=[]}
 point(pt,color,region='body',mat=0){
  const [x,y,z]=pt,t=this.p.length/3
  this.p.push(x*.001,y*.001,z*.001);this.c.push(color);this.m.push(mat)
  const q=weights(x,y,z,region)
  for(let k=0;k<8;k+=2){this.j.push(q[k]||0);this.w.push(q[k+1]||0)}
  const arm=region==='arm'||region==='armSkin'
  this.a.push(arm?(x>0?3:2):region==='coat'||region==='leg'?1:0)
  const b=region==='coat'?smooth(1040,867,y):0
  // 앉으면 앞단은 양 허벅지 위를 덮고 뒷단은 몸 아래로 접힌다.
  const front=smooth(-72,78,z),under=smooth(925,787,y),around=smooth(845,914,y)*smooth(1015,923,y)
  this.d.push(.019*b*clamp(x/95,-1,1), b*(.022*(1-under)+.107*front*(1-under)+.019*around*front),b*(.022*front-.005*under+.060*(1-front)*under-.043*front*under*smooth(831,629,y)))
  return t
 }
 tri(a,b,c,rev=false){
  if(a===b||a===c||b===c)return
  if(rev)this.i.push(c,b,a);else this.i.push(a,b,c)
 }
 quad(a,b,c,d,rev=false){this.tri(a,b,c,rev);this.tri(a,c,d,rev)}
 grid(n,m,fn,wrap=false,rev=false){
  let prev=[]
  for(let y=0;y<=m;y++){
   let v=[]
   for(let x=0;x<n+(!wrap?1:0);x++)v.push(this.point(...fn(x/n,y/m,x,y)))
   if(y)for(let x=0;x<n;x++){let q=(x+1)%v.length;this.quad(prev[x],prev[q],v[q],v[x],rev)}
   prev=v
  }
 }
 // 각 단의 [높이, 반폭, 반깊이, 가로중심, 앞뒤중심, 명도].
 rings(rows,n,c,r='body',opt={}){
  const base=this.p.length/3
  this.grid(n,rows.length-1,(u,v,j,k)=>{
   const [y,w,d,x=0,z=0,a=1]=rows[k],t=tau*u
   let P=[x+sin(t)*w,y,z+cos(t)*d]
   let col=typeof c==='function'?c(t,k,P):c
   if(opt.warp)P=opt.warp(P,t,k)
   return [P,tint(col,a),r,opt.mat||0]
  },true)
  if(opt.cap)for(let side of [0,1]){
   if(opt.cap===1&&side===1||opt.cap===2&&side===0)continue
   let j=side*(rows.length-1),[y,,,x=0,z=0]=rows[j],b=base+n*j,id=this.point((r==='arm'&&side&&opt.warp)?[x-Math.sign(x)*25,y-17,z]:[x,y,z],tint(this.c[b],.72),r,opt.mat)
   for(let i=0;i<n;i++)this.tri(id,b+i,b+(i+1)%n,!side)
  }
 }
 oval(x,y,z,a,b,d,c,r,n=10,h=6,mat=0){
  const rows=[];for(let i=0;i<=h;i++){let t=(i/h-.5)*3.09;rows.push([y+sin(t)*b,a*cos(t),d*cos(t),x,z])}
  this.rings(rows,n,c,r,{cap:3,mat})
 }
 poly(pts,c,r,flip=false,mat=0){
  const a=pts.map(x=>this.point(x,c,r,mat))
  for(let i=2;i<a.length;i++)this.tri(a[0],a[i-1],a[i],flip)
 }
 box(x,y,z,w,h,d,c,r,mat=0){
  let p=[]
  for(let k=0;k<8;k++)p.push([x+(k&1?1:-1)*w*.5,y+(k&2?1:-1)*h*.5,z+(k&4?1:-1)*d*.5])
  for(let f of [[4,5,7,6],[1,0,2,3],[0,4,6,2],[5,1,3,7],[6,7,3,2],[0,1,5,4]])this.poly(f.map(i=>p[i]),c,r,false,mat)
 }
 pipe(path,w,c,r,n=5,mat=0){
  let L=null
  this.grid(n,path.length-1,(u,v,i,j)=>{
   let P=path[j],D=unit(vsub(path[min(j+1,path.length-1)],path[max(j-1,0)]))
   if(i===0){
    if(!L)L=unit(cross(D,abs(D[2])>.88?[0,1,0]:[0,0,1]))
    else L=unit(cross(cross(D,L),D))
   }
   const R=cross(D,L),a=u*tau,s=Array.isArray(w)?w[j]:w
   return [vadd(P,vadd(mul(L,s*sin(a)),mul(R,s*cos(a)))),c,r,mat]
  },true)
 }
 finish(){
  let v=this.p.length/3,N=new Float32Array(v*3),P=new Float32Array(this.p),ii=[]
  for(let i=0;i<this.i.length;i+=3){
   const a=this.i[i]*3,b=this.i[i+1]*3,c=this.i[i+2]*3
   let x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],u=P[c]-P[a],w=P[c+1]-P[a+1],l=P[c+2]-P[a+2]
   let X=y*l-z*w,Y=z*u-x*l,Z=x*w-y*u
   if(X*X+Y*Y+Z*Z<1e-22)continue
   ii.push(a/3,b/3,c/3)
   for(let k of [a,b,c]){N[k]+=X;N[k+1]+=Y;N[k+2]+=Z}
  }
  for(let k=0;k<N.length;k+=3){
   const l=Math.hypot(N[k],N[k+1],N[k+2]);if(l){N[k]/=l;N[k+1]/=l;N[k+2]/=l}else N[k+1]=1
  }
  return {id:this.id,position:P,normal:N,index:Uint32Array.from(ii),color:Uint32Array.from(this.c),joint:Uint8Array.from(this.j),weight:Float32Array.from(this.w),cls:Uint8Array.from(this.a),seat:Float32Array.from(this.d),material:Uint8Array.from(this.m),tri:ii.length/3}
 }
}
const offwhite=0xf1ede2,ink=0x222632,metal=0xc4b697,smoke=0x5b5550,brass=0xbd8b4d
function interp(rows,y){
 let k=0;while(k<rows.length-2&&rows[k+1][0]<y)k++
 const u=rows[k],v=rows[k+1],t=clamp((y-u[0])/(v[0]-u[0]))
 return u.map((a,i)=>mix(a,v[i],t))
}
// 같은 체형 위의 어깨 경사. 봉제선 안쪽에서 둥근 소매 머리로 연결한다.
// 기준 자세의 목점에서 같은 기울기로 내려와, 수직인 소매까지 접선이 연속인 원호.
function capProfile(fat,female=false){
 const a=23.5*PI/180,tan=Math.tan(a),e=female?-.049:0
 const neck=54*(1+e),top=1416+.34*fat,rad=60+.72*fat,cx=148*(1+e)
 const tx=cx+rad*sin(a),ty=top-tan*(tx-neck),cy=ty-rad*cos(a)
 function span(y){
  if(y>=ty)return neck+(top-y)/tan
  return cx+sqrt(max(0,rad*rad-(y-cy)**2))
 }
 return {neck,top,rad,cx,tx,ty,cy,span,a}
}
function upper(g,q,c,env){
 const st=q.kind,has=v=>st.split('.').includes(v)
 const outer=q.slot==='겉옷',pad=has('pad'),thin=has('thin'),fat=env.reference?0:pad?23:outer?(thin?8:14):has('heavy')?6:1
 const knit=has('knit'),shirt=has('shirt'),coat=has('coat'),button=has('button')||shirt,zip=has('zip'),sweat=has('sweat'),vest=has('vest')
 const light=blend(c,offwhite,.25),dark=tint(c,.72),edge=blend(c,ink,.31),rib=tint(c,.845)
 const contrast=hex(env.accent||offwhite),lining=env.inner==null?offwhite:hex(env.inner)
 const ff=env.female?1:0
 const hem=q.len,should=1406+(pad?5:0),r='coat',loose=has('loose')?7:0
 const base=[
  [558,201,125,0],[682,190,120,0],[813,177,116,0],[908,171,106,0],[980,162,99,0],[1050,151,96,4],
  [1140,153,104,7],[1230,163,111+ff*5,7],[1286,168,108,4],[1337,172,102,1],
  [1353,169,96,1],[1377.345,146,87,1],[1398.217,98,75,2],[1413,64,62,3],[1425,50,53,4]]
 const rows=base.map(([y,w,d,z])=>{let weight=1-.75*smooth(1330,1425,y);return [y,(w+(fat+loose)*weight)*(1-.053*ff),d+(fat+loose*.7)*weight,0,z]})
 const profile=capProfile(fat,env.female)
 const lower=has('band')||sweat||knit||has('bomber')
 const ribH=lower?44:shirt?10:coat?17:14
 const bands=pad?Math.round((1343-hem)/q.pitch):0
 const lift=y=>pad?mix(-6,1,Math.sin(PI*clamp(((y-hem)/(1343-hem)*bands)%1))**.44):0
 function row(y){
  let [,w,d,x,z]=interp(rows,y)
  if(y>=1250){
   const h=profile,top=h.span(max(y,h.cy)),blendY=smooth(1250,h.cy,y)
   const width=mix(w,top,blendY)
   return [y,width,d,0,z]
  }
  const f=smooth(hem+ribH,hem+ribH+41,y),p=lower?mix(-5,4,f):0
  const wHip=1-smooth(907,1050,y),u=(1-smooth(728,944,y))*smooth(520,671,y)
  return [y,w+p+lift(y)+wHip*6+u*4,d+p+lift(y)+wHip*9+u*8,x,z]
 }
 function surf(x,y,e=0,back=false){
  const [,a,b,,z]=row(y)
  return [x,y,z+(back?-1:1)*(b*sqrt(max(.004,1-(x/a)**2))+e+2)]
 }
 const front=(x,y,e=0)=>surf(x,y,e),back=(x,y,e=0)=>surf(x,y,e,true)
 const stops=new Set([hem,hem+5,hem+ribH,hem+ribH+4,hem+ribH+29,hem+ribH+47,hem+ribH+61,hem+ribH+86,911,965,1004,1042,1086,1124,1168,1208,1244,1286,1310,1337,1353,1377.345,1398.217,1413,1425])
 if(pad)for(let i=0;i<bands;i++)for(let a of [0,.11,.52,.89])stops.add(hem+(1343-hem)*(i+a)/bands)
 if(has('stripe')||has('check'))for(let y=hem+20;y<1324;y+=has('check')?51:38)for(let j of [0,3,13,16])stops.add(y+j)
 for(let k=0;k<=10;k++)stops.add(profile.cy+profile.rad*sin((PI*.5-profile.a)*k/10))
 for(let x=profile.neck;x<profile.tx;x+=12)stops.add(profile.top-(x-profile.neck)*Math.tan(profile.a))
 const ys=[...stops].filter(y=>y>=hem&&y<=1425).sort((a,b)=>a-b).filter((y,i,a)=>!i||y-a[i-1]>.6)
 const rings=ys.map(row)
 function pattern(t,j,p){
  const y=p[1],v=y-hem
  if(lower&&v<=ribH)return rib
  let z=c
  if(has('check')){
   const stripe=abs(p[0]/54-round(p[0]/54))<.125||((v-20)%51+51)%51<13
   z=stripe?blend(c,contrast,.36):c
  }
  if(has('stripe')&&v>=20&&(v-20)%38<13)z=blend(c,contrast,.78)
  if(has('rugby')&&((y-hem)/91|0)%2===1)z=blend(c,contrast,.89)
  if(has('yoke')&&y>1260)z=blend(c,ink,.39)
  if(has('panel')&&abs(sin(t))>.92)z=blend(c,ink,.34)
  if(pad)z=tint(z,1+.028*lift(y))
  if(has('cable'))z=tint(z,1+.06*cos(t*17+.6*sin(y*.12)))
  if(v<7)z=tint(z,.86)
  return tint(z,1+.016*cos(t*7+y*.032)+.015*cos(t*17-y*.019))
 }
 const gridN=has('check')||has('cable')?44:32
 g.rings(rings,gridN,pattern,r,{warp:([x,y,z],t,j)=>{
  const f=clamp((y-hem)/25)*clamp((1260-y)/160)
  let dr=f*(sin(t*8+.012*y)*1.8+sin(t*14-y*.026)*1.6+sin(t*4+y*.054)*1.7)
  if(has('cable'))dr+=f*1.7*cos(t*17+.6*sin(y*.12))
  let gy=(!pad&&y<hem+175?sin(2*t+y*.021)*3:0)+(shirt?16*sin(t)**2*clamp((hem+95-y)/95):0)
  return [x+sin(t)*dr,y+gy,z+cos(t)*dr]
 }})
 // 허리 밑단과 안단을 연결한다.
 const [h,hw,hd,,hz]=rings[0]
 g.rings([[h-1,hw-10,hd-8,0,hz],[h,hw,hd,0,hz]],gridN,dark,r)
 function panel(pts,col,z=4,B=false){let f=B?back:front
  g.poly(pts.map(p=>f(p[0],p[1],z+(p[2]||0))),col,r,false,1)}
 function seam(pts,w,col,z=5,B=false){let f=B?back:front;g.pipe(pts.map(p=>f(p[0],p[1],z)),w,col,r,4)}
 function snap(x,y,hue=metal,size=5.2,z=10){
  const p=front(x,y,z);g.oval(...p,size,size,2.4,hue,r,8,4,2)
  if(size>=6)g.pipe([[x-2,y,p[2]+2.4],[x+2,y,p[2]+2.4]],.93,edge,r,4)
 }
 function pocket(s,y,ww,style){
  let x=s*(style===1?86:91),dx=s*ww/2
  if(style===0){
    let path=[[x-12*s,y-66],[x,y-33],[x+19*s,y+11]]
    seam(path,5,edge,8);seam(path,2.4,light,11)
  }else{
    const hh=style===1?77:style===3?38:65
    let T=[[x-dx,y],[x+dx,y],[x+dx*.94,y-hh+7],[x+.67*dx,y-hh],[x-.77*dx,y-hh],[x-dx,y-hh+8]]
    g.grid(5,3,(u,v)=>[front(x+dx*(2*u-1),y-hh+hh*v,6),tint(c,1.032),r,1])
    seam(T.concat([T[0]]),1.25,edge,8)
    if(style>1){panel([[x-dx,y+3],[x+dx,y+3],[x+dx,y-14],[x,y-22],[x-dx,y-14]],tint(c,.92),10);snap(x,y-12,metal,3.5,14)}
    else seam([[x-dx,y-7],[x,y-7],[x+dx,y-7]],1.6,light,9)
  }
 }
 let vcut=has('lapel')?1192:has('cardigan')||has('vneck')?1210:has('ziphalf')?1262:shirt||has('polo')||has('henley')?1343:1397
 if(outer||has('vneck')||shirt||has('polo')||has('henley')){
  g.grid(6,6,(u,v)=>[front((u*2-1)*max(1,64*v),mix(vcut,1411,v),5),outer?lining:has('vneck')?offwhite:blend(c,ink,.18),r,1])
 }
 if(button||zip||has('ziphalf')||has('polo')||has('henley')){
  let start=button||zip?hem+7:has('ziphalf')?1157:1224
  let n=max(4,Math.ceil((vcut-start)/28))
  g.grid(3,n,(u,v)=>[front((u-.5)*(zip?12:25),mix(start,vcut+3,v),6),zip?edge:tint(c,.977),r,1])
  let path=Array.from({length:n+1},(_,j)=>[zip?1:10,mix(start,vcut,j/n)])
  seam(path,zip||has('ziphalf')?2.25:1,zip||has('ziphalf')?blend(metal,ink,.44):edge,9)
  if(zip||has('ziphalf')){
   const p=front(0,vcut-10,14)
   g.box(...p,7,17,4,metal,r,2);g.box(p[0]+1,p[1]-11,p[2]+1,5,16,3,dark,r)
  }else if(has('double')){
   for(let y=vcut-53;y>hem+174;y-=92)for(let s of sides)snap(44*s,y,0x3a3028,8)
  }else{
   const bY=has('lapel')?108:coat?93:shirt?75:59
   for(let y=vcut-13;y>start+11;y-=bY){if(has('lapel')&&y<990)break;snap(-2,y,shirt||has('polo')?offwhite:0x3d342d,shirt?4.6:6.4)}
  }
 }
 const neckH=has('high')?1469:has('stand')||has('ziphalf')?1443:1429
 const neckW=has('high')?61:pad?83:68
 // 목과 상의가 서로 다른 관절을 따라가도 안쪽 깃이 벌어진 틈을 받친다.
 g.rings([[1348,69,71,0,1],[1378,70,73,0,2],[1399,neckW+6,67,0,4],[1412,neckW+1,65,0,5],[neckH-5,neckW-2,60,0,8],[neckH,neckW,60,0,8],[neckH+1,neckW-7,55,0,8]],24,has('trim')?contrast:rib,21)
 if(has('lapel')||shirt||has('polo')||has('field')||has('collar')){
  const formal=has('lapel'),pc=has('trim')?contrast:blend(c,light,.23)
  for(const s of sides){
   let mirror=ls=>ls.map(([x,y,z])=>[s*x,y,z||0])
   if(formal){
    panel(mirror([[7,vcut-2],[116,1349],[82,1357],[69,1390],[50,1367]]),tint(c,1.09),11)
    seam(mirror([[8,vcut],[52,1264],[116,1349]]),1.8,edge,13)
    panel(mirror([[51,1413],[96,1377],[81,1354],[43,1372]]),pc,15)
   }else{
    panel(mirror([[7,1382],[44,1416],[79,1381],[53,1316]]),pc,12)
    seam(mirror([[7,1382],[53,1316],[82,1381]]),1.55,edge,13)
   }
  }
 }else if(has('cardigan')||has('vneck')||has('ziphalf')){
  for(let s of sides)seam([[0,vcut],[s*22,mix(vcut,1397,.4)],[s*55,1407]],has('ziphalf')?6:9,rib,10)
 }
 if(has('chest'))pocket(1,1263,75,1)
 if(has('twin'))for(let s of sides)pocket(s,1271,81,2)
 if(has('lapel'))seam([[56,1258],[93,1268],[136,1273]],4,tint(c,1.14),6)
 if(outer&&!has('cape'))for(let s of sides)pocket(s,max(hem+175,1024),79,has('flap')?2:has('patch')?1:0)
 if(has('hood')){
  g.rings([[1128,21,24,0,-130],[1163,86,43,0,-117],[1231,132,56,0,-109],[1345,148,65,0,-94],[1415,116,69,0,-54],[1436,100,63,0,-36],[1445,92,58,0,-24]],20,edge,r,{cap:1})
  for(let s of sides){
   const L=[[49*s,1412],[39*s,1351],[30*s,1252+s*16]]
   seam(L,2.7,contrast,16);const p=front(30*s,1252+s*16,16);g.box(...p,5,15,5,metal,r,2)
  }
 }
 if(has('belt')){
  let a=row(1026),b=row(1062);a[1]+=6;a[2]+=8;b[1]+=6;b[2]+=8
  g.rings([a,b],28,rib,r);g.box(...front(3,1045,15),51,36,6,metal,r,2);g.box(...front(3,1045,19),42,26,6,c,r)
 }
 if(has('kangaroo')){
  g.grid(10,4,(u,v)=>[front((u-.5)*(236-96*v),hem+60+138*v,8),tint(c,1.05),r])
  for(let s of sides)seam([[117*s,hem+62],[94*s,hem+130],[68*s,hem+197]],4,rib,10)
 }
 // 등판과 중앙 솔기, 밑단 상침.
 if(outer||shirt)seam([[-121,1312],[-66,1304],[0,1297],[66,1304],[121,1312]],1.9,rib,4,true)
 if(coat||has('lapel'))seam(Array.from({length:12},(_,i)=>[0,mix(hem+4,1296,i/11)]),1.45,edge,6,true)
 if(!pad)for(let s of sides)for(let w=0;w<2;w++){
   let y=hem+ribH+42+41*w
   if(!has('stripe')&&!has('check')&&(!coat||w===0)){
    const v=4*sin(q.no+s*5)+s*4
    seam([[s*130,y+18],[s*96,y+11+v],[s*64,y+6+v],[s*46,y+6+v]],1.2,blend(c,edge,.55),3.6)
   }
 }
 // 소매를 줄인 경우 소매와 맨팔은 끝에서만 만난다.
 const short=has('short'),elbow=has('roll'),bottom=short?(has('loose')?1066:1118):elbow?1026:vest?793:790
 for(const s of sides){
  const R=(y,w,d,z=0,b=1)=>[y,w,d,169*s,-4+z,b]
  if(short||elbow){
   const bare=[[764,20,29],[781,23,28],[807,24,29],[868,27,31],[923,32,37],[970,33,38],[992,34,39],[1012,34,39],[1033,33,38],[1051,34,38],[1074,35,39],[1100,37,42],[1143,39,43],[1180,41,43]]
   g.rings(bare.filter(t=>t[0]<bottom-5).concat([interp(bare,bottom-2),[bottom+9,26,28],[bottom+27,20,24]]).map(t=>R(...t)),16,env.skin,'armSkin',{cap:3})
  }
  const wide=(vest?1:fat*.62+(fat>20?2:0))+loose*.34-ff*2, armC=vest?lining:c, puff=pad&&!vest
  const path=[[774,30,35],[812,32,37],[847,35,39],[874,33,37],[922,40,43],[960,41,45],[983,39,43],[1000,43,46],[1018,40,43],[1036,43,45],[1054,41,44],[1070,43,46],[1090,42,47],[1112,45,49],[1170,48,51],[1222,48,52],[1280,48,53],[1319,47,54],[1347,44,50],[1366,37,43],[1379,24,30],[1388,4,8]]
  let bends=[bottom,bottom+5,bottom+(short?15:31),bottom+(short?18:37),bottom+(short?24:48),...path.map(b=>b[0]).filter(y=>y>bottom+51)]
  if(puff)for(let i=0;i<5;i++)for(let k of [0,.12,.5,.88])bends.push(833+(i+k)*98)
  const arm=[...new Set(bends)].sort((a,b)=>a-b).filter((y,i,a)=>!i||y-a[i-1]>1).map(y=>{
   let [,a,b]=interp(path,y)
   let k=puff&&y>=833&&y<1323?-6+7*abs(sin(PI*(y-833)/98))**.6:0
   let width=wide*(1-smooth(1366,1395,y)*.89)+k+(y<bottom+(short?15:32)?-1.8:0)
   return R(y,a+width,b+width,0,1+k*.02)
  })
  g.rings(arm,20,(ang,j,p)=>{
    const y=p[1]
    if(y<bottom+(short?16:33))return has('trim')?contrast:tint(armC,.846)
    if(has('rugby')&&((y-hem)/91|0)%2===1)return contrast
    if(has('panel')&&abs(sin(ang))>.93)return edge
    return tint(armC,1+.017*sin(3*ang+y*.016))
  },'arm',{cap:3,warp:([x,y,z],t)=>{
   const b=smooth(1260,1388,y),a=clamp((y-bottom)/45)*clamp((1232-y)/220)*1.55
   // 소매산을 어깨판 안으로 말아 중립 자세의 어깨 외곽을 가리지 않게 한다.
   const ny=y-17*b+cos(t*2+y*.015)*a*1.4
   const nx=x-s*b*25+sin(t)*a*sin(y*.073+t)
   const limit=profile.span(max(profile.cy,ny))-5
   const inset=smooth(1240,1315,y)
   return [s*mix(abs(nx),min(abs(nx),limit),inset),ny,z+a*sin(y*.094-t)]
  }})
  const [cy,ax,az]=arm[0]
  if(short||elbow)g.rings([R(cy,ax,az),R(cy+5,ax-5,az-5),R(cy+12,ax-5,az-5)],20,rib,'arm')
  if(!short&&!puff){
   g.oval((169+ax)*s,cy+18,0,2,4,4,has('trim')?contrast:metal,'arm',7,4,2)
   if(shirt||coat||has('lapel'))for(let u of [35,49])g.oval((170+ax)*s,cy+u,-7,3,4,4,0x44332a,'arm',7,4,2)
  }
 }
}
function bottom(g,q,c,env){
 const test=x=>q.kind.split('.').includes(x),jean=test('denim'),short=test('short'),roll=test('roll'),jog=test('jog'),cargo=test('cargo')
 const high=env.shoe&&/boot|ankle/.test(env.shoe.kind)?env.shoe.len:0,hem=q.len,wide=q.fit||0,cuff=roll?32:jog?48:13,lg=blend(c,offwhite,jean?.192:.094),dk=tint(c,.75)
 const th=env.female?.965:1
 g.rings([[851,136*th,83],[877,158*th,91],[907,166*th,98],[937,163*th,98],[962,159*th,94],[973,154*th,92]],28,c,'body',{cap:3})
 const waist=test('belt')?0x4b372c:dk
 g.rings([[931,164*th,99],[936,165*th,101],[959,161*th,98],[964,159*th,96]],28,waist,0)
 g.box(0,948,101,36,22,4,test('belt')?metal:dk,0,2)
 g.pipe([[0,943,100],[6,900,97],[10,866,85]],1.5,lg,0)
 for(let s of sides){
  const R=(y,a,b,z=0)=>[y,a*th,b,s*86,z]
  if(short){
   let l=[R(74,28,38),R(111,30,39),R(169,32,41),R(256,40,47,-5),R(335,50,59,-10),
    R(383,49,58,-7),R(422,47,55,-3),R(446,46,53),R(467,46,54),R(486,47,55,4),
    R(504,48,56,4),R(524,49,57),R(548,52,59),R(607,55,63),R(661,61,68),R(732,64,69)]
   const end=hem+32;g.rings(l.filter(a=>a[0]<hem-6).concat([interp(l,hem-3),R(hem+8,35,39),R(end,29,34)]),18,env.skin,'leg',{cap:3})
  }
  const h=[[52,51,53,2],[98,53,55,2],[124,57,59,4],[148,56,58,2],[174,57,61,1],[211,55,59,0],[295,58,64,-4],[354,60,68,-6],[410,59,70,-2],[429,59,67,-2],[448,61,68,-1],[468,60,69,1],[486,61,71,3],[505,61,71,3],[524,62,72,2],[542,64,73,2],[562,63,71,1],[612,65,73,0],[695,70,78,0],[760,77,85,-1],[808,79,91,-3],[872,84,92,-4],[910,83,97,-1],[940,77,94,0]]
  let ys=[hem,hem+6,hem+cuff,hem+cuff+6,hem+cuff+17,...h.map(a=>a[0]).filter(y=>y>hem+cuff+20)]
  function section(y){
    let [,a,b,z]=interp(h,y),dw=(1-smooth(612,929,y))*wide
    if(y<=hem+cuff){if(roll)dw+=4;if(jog)dw-=13}
    if(short)dw+=4
    let p=R(y,a+dw,b+dw,z)
    p[3]-=s*6*smooth(760,907,y)
    return p
  }
  g.rings(ys.map(section),20,(t,j,p)=>{
    let y=p[1]
    if(y<hem+cuff)return roll?lg:dk
    if(test('line')&&abs(sin(t)-s)<.03)return offwhite
    const worn=jean?.11*max(0,cos(t))*sin(clamp((y-250)/720)*PI):0
    return tint(c,1+worn+.032*sin(4*t+y*.022)+.014*sin(t*11+y*.004))
  },'leg',{cap:3,warp:([x,y,z],t)=>{
    const f=clamp((y-hem)/22)*(clamp(1-abs(y-495)/112)+.6*clamp(1-abs(y-165)/84)+.55*clamp(1-abs(y-836)/77))
    let w=sin(t*2+y*.082)*2.6*f
    return [x+sin(t)*w,y+sin(t+y*.036)*f*5,z+cos(t)*w]
  }})
  const edge=ys.filter(y=>y<=858).map(y=>{let [,a,b,x,z]=section(y);return [x+s*(a+1),y,z+1]})
  g.pipe(edge,jean?1.4:1.05,jean?blend(c,brass,.46):dk,'leg',4)
  if(test('press'))g.pipe(ys.filter(y=>y<848).map(y=>{let [,a,b,x,z]=section(y);return [x,y,z+b+1]}),1.7,lg,'leg',4)
  const x=84*s
  g.pipe([[s*77,934,89],[s*112,897,85],[s*145,851,53]],2,jean?0xbe975e:dk,'leg',4)
  g.box(x,947,89,12,39,9,c,0)
  if(cargo){
   let y=max(hem+106,693)
   g.box(148*s,y,6,24+wide,117,124,c,'leg')
   g.box((157+wide*.5)*s,y+46,8,15,31,127,dk,'leg')
   g.oval((167+wide*.5)*s,y+46,7,3.6,6,6,metal,'leg',7,4,2)
  }else if(jean){
   g.poly([[s*39,874,-91],[s*126,871,-88],[s*120,796,-88],[s*82,775,-89],[s*43,800,-92]],tint(c,.94),'leg')
   g.pipe([[s*44,857,-93],[s*85,832,-96],[s*123,854,-92]],1.7,blend(c,brass,.6),'leg',5)
  }
 }
 // 밑단에 완전히 가려진 허리띠와 포켓을 안으로 넣고 장화 위에 바짓단이 뜨지 않게 좁힌다.
 for(let k=0;k<g.p.length;k+=3){
  const y=g.p[k+1]*1000,l=smooth(786,872,y),v=(1-smooth(712,855,y))*(1-smooth(790,850,env.outer?.len??910))
  g.p[k]*=1-l*.096-v*.032
  g.p[k+2]*=1-l*.303-v*.079
  if(y>849&&Math.abs(g.p[k])<.016)g.p[k+1]+=.019*(1-l)
  if(high&&y<high+48){
   const p=1-smooth(high-4,high+42,y),x=g.p[k],axis=x>0?.086:-.086
   g.p[k]=axis+(x-axis)*(1-p*.49);g.p[k+2]=g.p[k+2]*(1-p*.5)-.005*p
  }
 }
}
function shoes(g,q,c,E){
 const is=v=>q.kind.split('.').includes(v)
 const sand=is('sand'),boot=is('boot'),formal=is('formal'),loafer=is('loafer'),sneak=is('sneak'),trail=is('trail')
 const sole=formal||boot?0x28211f:trail?0x3b3939:is('gum')?0xb18154:offwhite
 for(const s of sides){
  const J=boneFoot(s),x=s*86,skin=E.skin,w=E.female?.91:1,a=E.female?.95:1
  const h=trail?34:formal?15:is('high')?39:24,len=E.female?124:131
  const form=(y,f,d,z,b=1)=>[y,56*f*w,d*len,x,z*a,b]
  function warp([xx,y,z],t,j){
   const f=(z+81)/272
   return [x+(xx-x)*(1+.108*f-.052*cos(2*t)+.095*clamp((z-80)/80))+s*4*sin(f*4.6),
      y+clamp((z-131)/57)**2*(trail?11:6),z]
  }
  g.rings([form(0,.89,.987,52,.65),form(4,1,1,52),form(h-6,1.015,1,52),form(h,1.01,.996,52,.92)],22,sole,J,{warp,cap:3})
  g.rings([form(h-7,1.015,1.001,52),form(h-4,1.02,1.002,52)],22,tint(sole,.77),J,{warp})
  if(formal)g.box(x,8,-39,77,15,64,0x281e1c,J)
  if(sand){
   g.rings([form(h,.85,.94,50),form(h+22,.9,.94,50),form(h+38,.82,.8,33),form(h+58,.62,.49,-1),form(h+74,.5,.3,-1)],18,skin,J,{cap:3,warp})
   for(let i=0;i<5;i++)g.oval(x+s*(i*16-31),h+17,157-abs(i)*4,10-i*.68,14,21,skin,J,8,4)
   for(let z of (is('slide')?[84]:[16,107])){
    const d=is('slide')?81:40,H=z<50?87:50
    g.grid(14,1,(u,v)=>[[x+sin((u-.5)*PI)*56*w,h+4+cos((u-.5)*PI)*H,z+d*(v-.5)],c,J])
    g.box(x+s*41,h+H*.77,z-1,12,8,20,metal,J,2)
   }
   if(!is('slide'))g.pipe([[x-48,h+9,15],[x-45,78,-49],[x,91,-64],[x+45,78,-49],[x+48,h+9,15]],8,c,J,8)
   continue
  }
  let rows=[form(h,.975,.981,51),form(h+16,.959,.98,50),form(h+30,.92,.927,44),form(h+45,.88,.728,20),form(h+61,.825,.604,1),form(h+74,.79,.48,-9),form(h+81,.76,.41,-12)]
  if(boot||is('ankle'))rows.push(form(122,.81,.385,-6),form(q.len-22,.87,.402,-6),form(q.len-6,.9,.412,-6),form(q.len,.86,.4,-6))
  g.rings(rows,22,c,J,{warp,cap:3})
  if(boot){
   g.rings([form(q.len-22,.89,.412,-6),form(q.len-5,.91,.422,-6)],20,is('fur')?0xcebaa3:tint(c,.74),J)
   for(let y=5;y<100;y+=23)g.box(x,y===5?3:2,y+34,88,5,10,0x252525,J)
   if(is('chelsea'))for(const p of sides)g.box(x+p*46,(q.len+132)/2,-10,6,q.len-98,39,tint(c,.47),J)
  }
  if(loafer){
    g.pipe([[x-45,h+21,83],[x-37,h+54,74],[x,h+62,76],[x+37,h+54,74],[x+45,h+21,83]],6,tint(c,.8),J)
    g.box(x,h+62,75,33,6,12,is('bit')?metal:blend(c,ink,.5),J,2)
  }else if(!is('slip')&&!is('chelsea')){
    const N=boot?7:formal?3:5
    for(let i=0;i<N;i++){
      const y=h+45+9*i,z=115-13*i
      g.pipe([[x-27,y-3,z+1],[x,y+4,z-5],[x+27,y-3,z-7]],formal?1.8:2.7,sneak?offwhite:trail?0xd4b275:tint(c,.54),J,5)
    }
  }
  if(sneak||trail){
   g.box(x,h+52,-72,49,36,8,E.accent,J)
   for(const p of sides)g.poly([[x+p*51,h+1,46],[x+p*52,h+14,-30],[x+p*46,h+49,-18],[x+p*49,h+32,36]],is('mix')?E.accent:tint(c,.9),J)
  }
  if(formal||trail||loafer)g.pipe([[x-39,h+26,99],[x-29,h+32,134],[x,h+31,158],[x+29,h+32,134],[x+39,h+26,99]],1.72,blend(c,offwhite,.28),J)
  if(!boot)g.rings([[82,31,43,x,0],[127,33,43,x,-1],[161,33,43,x,0],[192,34,44,x,0]],16,E.bare?skin:is('white')?offwhite:0x373c46,'leg')
 }
}
function bag(g,q,c,E){
 const st=q.kind,back=st.includes('back'),hand=st.includes('hand'),J=hand?14:1,z=back?(E.outer?.kind.includes("hood")?-235:-192):hand?4:173,x=back?0:hand?201:49,w=q.fit,d=back?74:hand?48:39,h=q.len
 const y=back?1152:hand?504:1080,edge=tint(c,.66),alt=blend(c,offwhite,.4)
 function packBody(cx,cy,cz,a,b,t,C){
  const L=[[cy-b, a*.87,t*.83,cx,cz,.86],[cy-b+13,a*.99,t,cx,cz],[cy+b-22,a,t,cx,cz],[cy+b-6,a*.98,t*.93,cx,cz],[cy+b,a*.9,t*.84,cx,cz,.98]]
  g.rings(L,20,C,J,{cap:3,warp:([xx,Y,zz],u,i)=>[cx+(xx-cx)*pow(max(.0001,abs(sin(u))),-.53),Y,cz+(zz-cz)*pow(max(.0001,abs(cos(u))),-.54)]})
 }
 if(back){
  for(let s of sides){
   const path=[[s*105,1038,z],[s*152,1054,-48],[s*128,1147,E.outer?89:78],[s*106,1255,E.outer?124:108],[s*104,1365,E.outer?86:78],[s*107,1407,1],[s*104,1377,-91],[s*96,1277,z+2]]
   g.grid(2,path.length-1,(u,v,i,j)=>[vadd(path[j],[(u-.5)*31,0,0]),edge,J])
   g.pipe(path,5,tint(c,1.1),J)
  }
  g.pipe([[-49,y+h-8,z],[ -36,y+h+38,z],[36,y+h+38,z],[49,y+h-8,z]],7,edge,J,7)
 }else if(hand){
  for(let t of sides)g.pipe([[x+24*t+29,y+h-12,z-61],[x+19+19*t,y+h+27,z-48],[x-59,712,z-29],[x-59,712,z+29],[x+19+19*t,y+h+27,z+49],[x+24*t+29,y+h-12,z+64]],6,edge,J,7)
 }else{
  let path=[[-110,1361,-95],[-105,1412,0],[-106,1377,67],[-67,1302,E.outer?128:117],[-19,1234,E.outer?147:129],[38,1162,149],[125,1086,151]]
  g.grid(3,path.length-1,(u,v,i,j)=>[vadd(path[j],[(u-.5)*22,(u-.5)*14,0]),c,J])
  g.pipe(path,3.3,edge,J)
  g.box(-58,1282,136,24,16,6,metal,J,2)
 }
 if(hand){
  packBody(x+30,y,z,d,h,w,c)
  g.box(x+78,y+h-20,z,5,8,w*1.75,edge,J)
  g.box(x+78,y+20,z,6,22,33,metal,J,2)
 }else{
  packBody(x,y,z,w,h,d,c)
  const sign=back?-1:1,Z=z+sign*d
  if(st.includes('pocket'))packBody(x,y-34,Z,w*.79,h*.41,26,blend(c,ink,.22))
  g.pipe([[x-w*.8,y+h*.45,Z],[x,y+h*.43,Z+sign*4],[x+w*.8,y+h*.45,Z]],3,alt,J)
  g.box(x+w*.54,y+h*.4,Z+sign*5,8,21,4,metal,J,2)
  if(st.includes('strap'))for(let s of sides)g.box(x+s*w*.63,y,Z+sign*4,14,h*1.62,7,edge,J)
 }
}
function hair(g,q,c,E){
 const [part,fringe,lift,side,curl,partLine]=q.hair
 const wave=curl*.8,dk=tint(c,.74)
 // 관자놀이·이마선·뒷목을 이어 귀 바로 위에서 짧아지는 머리
 function hairPos(t,v){
   let f=cos(t),s=sin(t),front=smooth(.08,.72,f)
   let a=1521+59*(f+1)*.5+9*f+front*(51-fringe+partLine*24*Math.exp(-((s-part)**2)/.032))
   a-=side*(1-front)*.52+sin(7*t+part)*2.4
   a+=front*(1-partLine)*sin(t*2+part)*max(6,fringe*.42)+min(0,side)*(-1.32)*(1-front)
   const top=1698+lift+3.8*sin(2*t+part+1.5)*sin(PI*v)
   let y=mix(a,top,Math.sin(v*PI*.498))
   // 가르마 높이, 옆머리 눌림과 웨이브를 서로 다르게 만든다.
   const quiff=q.no===6||q.no===8||q.no===12
   const comb=quiff?sin(PI*v)*front:0
   y+=comb*(12+sin(t)*12*Math.sign(part))+(q.no===4?8*partLine*sin(t*3)*front:0)*(1-v)
   if(q.no===2||q.no===7||q.no===11||q.no===14)y+=4*(1-front)*(1-v)
   if(q.no===10||q.no===13)y+=3.6*sin(12*t+v*7)*sin(PI*v)

   let b=sqrt(max(.0001,1-((y-1594)/(top+2-1594))**2))
   b+=front*.16*(1-v)**1.3+(curl*.033*cos(t*10+v*3)+.014*sin(t*27-1.4*v))*sin(PI*v)
   const z=9+f*(f>0?112:105)*b+(1-v)*front*1.8
   return [s*(84+side*.42)*b+v*part*11+comb*part*20,y,z]
 }
 g.grid(36,11,(u,v,i,k)=>{
   const t=u*tau
   return [hairPos(t,v),tint(c,(k<2?.83:1)+.062*cos(12*t-v*4)+.08*sin(21*t+v*2)),2]
 },true)
 g.oval(0,1665+lift,8,55,36,71,c,2,16,7)
 g.oval(0,1560,3,70,68,79,dk,2,18,9)
 for(let s of sides)g.oval(s*74,1578-side*.28,28,9,38+side*.2,20,c,2,8,5)
 const n=q.no===11?9:18
 for(let i=0;i<n;i++){
  let t=-1.38+(2.76*(i+.5))/n,sign=sin(t)>part?1:-1
  const width=q.no===11?.078:.145
  let dir=partLine?-sign:(part>0?1:-1)
  g.grid(4,7,(u,v)=>{
    let a=t+dir*(q.no===6||q.no===8?.87:.427)*v+width*(2*u-1)*(.3+.7*sin(PI*v))+.084*wave*cos(PI*3*v+i)
    let p=hairPos(a,.009+v*.74),w=sin(u*PI)
    let thick=sin(PI*v)*(4+7*w+4*wave*sin(i+v*9))
    p[1]+=mix(-(.55+.35*cos(i*2.2))*fringe*.52,3,v)+thick*.35
    p[0]+=sin(a)*thick;p[2]+=cos(a)*(2+thick)
    return [p,tint(c,.875+.147*w+.074*sin(9*i)+.047*cos(v*8)),2]
  })
 }
 // 모자의 안쪽으로만 모발을 눌러 이마선은 유지한다.
 if(E.hat)for(let i=0;i<g.p.length;i+=3){
  const w=smooth(1.584,1.625,g.p[i+1])
  g.p[i]*=1-.2*w;g.p[i+2]=.009+(g.p[i+2]-.009)*(1-.24*w)
  if(g.p[i+1]>1.621)g.p[i+1]=1.621+(g.p[i+1]-1.621)*.59
 }
}
function accessory(g,q,c,E){
 const f=q.kind,dk=tint(c,.72),lt=blend(c,offwhite,.24)
 if(f==='cap'||f==='bucket'||f==='beanie'||f==='hat'){
  const B=f==='beanie',C=f==='cap',H=f==='hat',R=E.female?106:99
  g.rings([[1616,R,121,0,11],[1625,R+1,123,0,10],[1640,R+1,122,0,10],[1678,R-7,113,0,9],[1709,H?84:72,H?98:92,0,3],[1721,52,62,0,0],[B?1751:1727,16,22,0,-2]],26,c,2,{cap:3})
  g.rings([[1613,R+3,123,0,11],[1620,R+4,124,0,11],[B?1664:1638,R+4,124,0,11]],26,H?0x43382f:dk,2)
  if(C){
   g.oval(0,1615,124,97,6,69,dk,2,24,6);g.oval(0,1728,0,8,6,8,dk,2)
   for(let j=0;j<6;j++){const t=tau*j/6
    g.pipe([[sin(t)*101,1634,10+cos(t)*124],[sin(t)*94,1681,9+cos(t)*116],[sin(t)*63,1715,5+cos(t)*86],[0,1729,0]],1.1,lt,2,5)}
  }else if(B)for(let i=0;i<30;i++){
    let t=tau*i/30;g.pipe([[sin(t)*(R+4),1616,11+cos(t)*124],[sin(t)*(R+4),1662,11+cos(t)*124]],1.4,lt,2,4)
  }
  else g.rings([[H?1606:1594,H?150:134,H?165:155,0,12],[1618,R,121,0,11]],30,c,2,{mat:1})
 }else if(f.startsWith('scarf')){
  let check=f.includes('Check')
  g.rings([[1356,114,102,0,10],[1367,128,112,0,9],[1401,134,116,0,8],[1413,126,104,0,8],[1433,116,99,0,7],[1455,96,91,0,6],[1461,83,80,0,7],[1451,52,57,0,9]],28,(a,i)=>i===3?dk:c,21,{warp:([x,y,z],a,k)=>[x,y+6*sin(2*a+k*.25)+6*sin(a),z]})
  for(let t=0;t<2;t++){
   let end=q.len-171*t
   g.grid(8,24,(u,v,i,j)=>{
    const x=(u-.5)*92+(t?42:-34)+(t?-34:26)*v+6*sin(v*5),y=1378-(1-v)*end
    const z=150+6*cos(u*8)-31*v**5+t*14
    return [[x,y,z],check?(i===2||i===6?dk:j%6<2?lt:c):j===1?dk:c,'body',1]
   })
   for(let j=0;j<9;j++){const x=(j-4)*10+(t?42:-34),y=1378-end
     g.pipe([[x,y+3,150+t*14],[x+4,y-23-6*sin(j*3),152+t*14]],2.5,c,'body',4)}
  }
 }else if(f==='glove'||f==='wool'){
  for(let s of sides){
    const x=s*169
    g.rings([[759,29,37,x,-4],[765,33,39,x,-4],[802,34,40,x,-4],[813,34,39,x,-4]],16,dk,10+(s>0?3:0))
    g.oval(x*s*s,734,0,30,58,48,c,boneHand(s),14,8)
    for(let j=0;j<4;j++)g.oval(x-s*(12+3*sin(j)),678+4*abs(j-1),-29+j*19,12,45-3*abs(j-1),13,c,boneHand(s),9,5)
    g.oval(x-s*14,716,34,14,35,17,c,boneHand(s),10,5)
    for(let j=0;j<3;j++)g.pipe([[x+s*27,714,j*11-11],[x+s*29,740,j*11-11],[x+s*23,753,j*11-11]],1.1,lt,boneHand(s),4)
  }
 }else if(f==='glasses'){
  for(let s of sides){
   let p=[]
   for(let j=0;j<=20;j++){let t=tau*j/20;p.push([s*36+sin(t)*28,1551+cos(t)*21,125-3*sin(t)*s])}
   g.pipe(p,2.1,c,2,6,2);g.pipe([[s*62,1553,122],[s*75,1555,81],[s*77,1550,19]],2,c,2,6,2)
  }
  g.pipe([[-9,1553,126],[0,1558,129],[9,1553,126]],2,c,2,6,2)
 }
}
const W=G.ANS_WARDROBE
if(!W||W.version!==34)throw Error('wardrobe34.js 34.1을 먼저 읽으세요')
if(G.ANS_WEAR34_M&&W.get('wm34_T01'))return
const palette={
 breeze:'f6f2df c2d8e6 87acaf dbb9a8 cdcbbb 6d8d80 435975 38383e',
 pier:'fff4dc 9abbca c59780 36526e 8fa290 a1bac4 d3c49c 733f42',
 tee:'fcf8ec bcc4c9 353a40 476080 407664 b36850 e4b46e 77808b',
 ocean:'162e4c 1d5268 8d353e 60765e e4ddcb 764f47 95acae 373d46',
 earth:'c6a579 413b3c 803a31 796350 576352 484f60 8c7962 b98452',
 wool:'d8c8b2 9c7762 575b60 333947 774142 405954 a68e6b 715d65',
 down:'1d242b 2f4051 38493b 772f35 665849 c8c3b5 465a70 6c7672',
 winter:'2d2f34 4e413b ac8154 3b4659 6f6e6c d0bda6 4b5648 5f3335',
 denim:'304563 415c7d 516c82 203149 2a2d33 8199b3 6c777d 25394f',
 pant:'28313d 5e6369 4a433c 7a7166 293956 373735 56614e b5a285',
 cotton:'e1d5ba a69984 7e8b80 757362 575e67 525159 394858 9aa8b5',
 sneaker:'f5f3eb e1dccc 222930 5c6770 465565 bcb6ab 8e7265 50675a',
 leather:'3c302b 212326 593828 885637 482b26 4a4b4e 756051 4d413e',
 hair:'201d1d 292221 342723 49312a 332f30 57483c',
 salt:'39393a 484649 5e5b5a 787573 959595 74665c',
 soft:'545454 838281 77787c aea7a2 bbb7b0 565253'
}
for(let k in palette)palette[k]=palette[k].split(' ').map(hex)
const inventory=[],lookup={},slots={T:'윗옷',B:'아래',O:'겉옷',S:'신발',G:'가방',H:'머리',A:'소품'}
const seas=['봄','여름','가을','겨울']
function items(slot,text){
 for(let line of text.trim().split('\n')){
  let [name,kind,age,season,pal,len='0',fit='0',form='기본']=line.split(' ')
  const no=inventory.filter(q=>q.code===slot).length+1,k=slot+('0'+no).slice(-2)
  const q={code:slot,no,key:k,id:'wm34_'+k,name,slot:slots[slot],kind,age:age.split('-').map(Number),
   season:[...season].map(v=>seas[Number(v)-1]),pal:palette[pal],len:+len,fit:+fit,pitch:+fit||92,form}
  if(!q.pal||!q.season.every(Boolean)||q.age.length!==2)throw Error(line)
  inventory.push(q);lookup[k]=q
 }
}
items('T',`
옥스퍼드셔츠 shirt.chest 20-79 123 breeze 875 0 블라우스
잔체크셔츠 shirt.check.chest 25-79 13 pier 867 0 블라우스
맨투맨 sweat.band 20-60 13 tee 893 0 니트
브이넥면니트 knit.vneck 30-79 13 breeze 904 0 니트
헨리넥긴팔 henley 20-69 13 pier 888 0 니트
세일러줄무늬 stripe.band 20-69 123 ocean 899 0 니트
반팔라운드 short 20-79 12 tee 894 0 반팔
루즈포켓반팔 loose.short.chest 20-44 2 breeze 850 0 반팔
피케폴로 polo.short.trim 20-79 2 ocean 880 0 반팔
골지반팔니트 short.knit.vneck 27-79 2 pier 895 0 반팔
린넨반팔셔츠 shirt.short.chest 24-79 2 breeze 863 0 반팔
롤업린넨셔츠 shirt.roll 20-79 12 pier 879 0 블라우스
럭비반팔 polo.short.rugby 20-55 2 ocean 866 0 반팔
오픈카라반팔 shirt.short.twin 20-69 2 tee 878 0 반팔
데님워크셔츠 shirt.twin.yoke 20-65 13 denim 857 0 블라우스
촘촘한짜임니트 heavy.cable.knit 25-79 134 wool 899 0 니트
반집업니트 knit.ziphalf 30-79 34 earth 884 0 니트
가을후드티 sweat.hood.kangaroo 20-49 134 ocean 859 0 니트
기모럭비셔츠 polo.rugby.band 20-69 34 earth 889 0 니트
플란넬셔츠 shirt.twin.check 20-79 34 wool 854 0 블라우스
터틀넥니트 high.knit 20-79 34 wool 884 0 니트
모크넥스웨터 high.heavy.cable 30-79 4 winter 898 0 니트
양기모맨투맨 heavy.sweat.yoke 20-65 4 down 871 0 니트
긴팔배색폴로 polo.band.trim 38-79 134 wool 878 0 니트`)
items('B',`
면치노 belt.press 20-79 123 cotton 104 1 바지
워싱일자청바지 denim 20-79 1234 denim 82 2 바지
슬림정장바지 press.belt 25-79 134 pant 89 -5 바지
발목롤업데님 denim.roll 20-54 123 denim 156 5 바지
테이퍼드밴딩 jog 22-79 123 cotton 110 1 바지
카고면바지 cargo 20-65 13 pant 97 9 바지
버뮤다반바지 short.press 24-79 2 cotton 557 5 바지
카고반바지 short.cargo 20-69 2 pant 501 7 바지
청반바지 short.denim.roll 20-44 2 denim 599 6 바지
배색운동반바지 short.line 20-66 2 ocean 563 8 바지
여름린넨바지 press 25-79 12 cotton 147 7 바지
코듀로이팬츠 belt 25-79 34 earth 88 7 바지
겨울울슬랙스 press.belt 27-79 34 pant 74 4 바지
기모조거팬츠 jog.line 20-58 34 down 125 1 바지
방한카고팬츠 jog.cargo 22-79 4 winter 115 9 바지
기모생지데님 denim.belt 20-79 34 denim 96 -1 바지`)
items('O',`
후드바람막이 thin.zip.hood.panel 20-64 13 breeze 861 0 가디건
봄가디건 cardigan.button.knit.patch 20-79 13 pier 871 0 가디건
얇은재킷 thin.lapel.button 25-79 123 ocean 816 0 코트
숏블루종 bomber.zip.stand 20-74 13 earth 868 0 가디건
데님재킷 collar.button.twin 20-59 13 denim 888 0 가디건
가벼운필드재킷 thin.field.zip.twin.flap 32-79 13 cotton 802 0 코트
여름린넨재킷 thin.lapel.patch.button 20-79 12 cotton 833 0 코트
가을체크재킷 check.lapel.button.flap 30-79 3 earth 807 0 코트
집업후드 zip.hood.band 20-54 13 ocean 846 0 가디건
가을트렌치코트 coat.lapel.double.button.belt 25-79 13 cotton 614 0 코트
스웨이드재킷 collar.zip.yoke 25-79 3 earth 859 0 가디건
아웃도어조끼 vest.zip.stand.panel 38-79 123 earth 884 0 가디건
울가디건 knit.heavy.cardigan.button 32-79 34 wool 860 0 가디건
울싱글코트 coat.lapel.flap.button 22-79 4 winter 621 0 코트
울더블코트 coat.lapel.double.flap.button 28-79 4 wool 573 0 코트
후드숏패딩 pad.zip.hood 20-54 4 down 820 103 패딩
롱패딩 pad.zip.stand 20-79 4 down 567 111 패딩
경량누빔패딩 pad.zip.stand 35-79 34 winter 840 57 패딩
배색방한파카 pad.zip.yoke.hood.flap 20-79 4 ocean 754 126 패딩
맥코트 coat.collar.button 35-79 34 winter 672 0 코트`)
items('S',`
캔버스화 sneak.gum 20-69 123 sneaker 112 0 운동화
흰밑창스니커즈 sneak.white 20-79 1234 sneaker 119 0 운동화
배색러닝화 sneak.mix.high 20-79 1234 sneaker 123 0 운동화
페니로퍼 formal.loafer 23-79 123 leather 105 0 단화
끈더비구두 formal 24-79 134 leather 112 0 단화
발등밴드샌들 sand 20-79 2 leather 91 0 단화
가죽슬라이드 sand.slide 20-65 2 cotton 86 0 단화
여름슬립온 sneak.slip.gum 20-79 12 cotton 108 0 단화
하이탑스니커즈 sneak.ankle.white 20-54 134 sneaker 166 0 운동화
트레킹화 trail.mix 25-79 134 earth 134 0 운동화
장식로퍼 formal.loafer.bit 28-79 13 leather 103 0 단화
앵클워커 boot.ankle 20-74 34 leather 168 0 부츠
첼시부츠 boot.chelsea 23-79 34 leather 192 0 부츠
털안감방한화 boot.fur 25-79 4 winter 198 0 부츠
방한하이커 boot.trail.fur 20-79 4 down 214 0 부츠
가벼운워킹화 slip.sneak.mix 38-79 1234 pant 98 0 운동화`)
items('G',`
데이백 back.pocket 20-79 1234 ocean 167 116 배낭
노트북백팩 back.strap 20-65 1234 down 189 123 배낭
나들이배낭 back.strap.pocket 25-79 1234 earth 180 129 배낭
가죽메신저백 cross.strap 20-79 134 leather 87 123 크로스
미니슬링백 cross 20-65 1234 pant 66 86 크로스
캔버스사코슈 cross.pocket 20-69 123 cotton 103 101 크로스
서류가방 hand 27-79 1234 leather 130 161 토트
면에코백 hand.cloth 20-79 123 cotton 154 117 토트
미니토트 hand.mini 20-79 1234 ocean 107 108 토트
스포츠크로스백 cross.pocket.strap 20-79 1234 down 79 126 크로스`)
items('H',`
시스루앞머리 hair 20-39 1234 hair
짧은투블록 hair 20-49 1234 hair
육대사가르마 hair 20-55 1234 hair
쉼표앞머리 hair 20-44 1234 hair
부드러운웨이브 hair 20-59 1234 hair
단정한포마드 hair 24-64 1234 hair
짧은스포츠 hair 20-69 1234 hair
옆으로넘긴머리 hair 25-69 1234 hair
긴댄디컷 hair 20-45 1234 hair
잔물결펌 hair 38-69 1234 salt
반백크롭 hair 45-79 1234 salt
은빛옆가르마 hair 55-79 1234 soft
자연스런회색곱슬 hair 52-79 1234 salt
짧은백발 hair 60-79 1234 soft`)
items('A',`
야구모자 cap 20-79 1234 ocean 0 0 모자
버킷모자 bucket 20-79 123 cotton 0 0 모자
여름챙모자 hat 32-79 12 cotton 0 0 모자
겨울비니 beanie 20-79 34 wool 0 0 모자
차분한목도리 scarf 20-79 4 wool 326 0 목도리
체크목도리 scarfCheck 20-79 4 earth 407 0 목도리
가죽장갑 glove 20-79 4 leather 0 0 장갑
털장갑 wool 20-79 4 wool 0 0 장갑
가는안경 glasses 20-79 1234 leather 0 0 안경`)
const cuts=[[.08,42,4,2,.3,1],[-.6,16,-3,-6,0,0],[-.32,15,9,1,.35,1],[.34,36,7,5,.48,1],[.03,24,11,13,1,1],[-.65,-3,12,6,.1,1],[.6,9,-8,-4,0,0],[.58,13,3,6,.3,0],[-.11,43,4,17,.26,0],[.34,22,7,9,1.27,1],[.5,7,-9,0,.15,0],[-.47,4,4,4,.26,1],[.25,17,4,10,1.53,0],[.5,3,-10,-3,.08,0]]
const heads=['guest_02','guest_08','guest_04','guest_18','guest_12','guest_14','guest_02','guest_10','guest_08','guest_07','guest_20','guest_07','guest_10','guest_16']
// 기본 등록부가 요구하는 관절별 삼각형에 원본의 부드러운 관절 가중치도 함께 보낸다.
function toParts(V){
 const groups=new Map()
 for(let t=0;t<V.index.length;t+=3){
  const tally=new Map()
  for(let h=0;h<3;h++){
   let n=V.index[t+h],j=V.joint[4*n],y=V.position[3*n+1],a=V.cls[n]
   if(a===2||a===3){j=(a===2?9:12)+(y<1.036?1:0);tally.set(j,1+(tally.get(j)||0))}
   else for(let d=0;d<4;d++)if(V.weight[n*4+d]){j=V.joint[n*4+d];tally.set(j,V.weight[n*4+d]+(tally.get(j)||0))}
  }
  let J=0,best=-1;for(let [n,w] of tally)if(w>best){best=w;J=n}
  if(!groups.has(J))groups.set(J,{관절:J,position:[],normal:[],index:[],color:[],skinIndex:[],skinWeight:[],cls:[],seat:[],색:0xffffff,used:new Map()})
  let S=groups.get(J)
  for(let h=0;h<3;h++){
   let n=V.index[t+h]
   if(!S.used.has(n)){
    S.used.set(n,S.position.length/3);S.cls.push(V.cls[n])
    for(let k=0;k<3;k++){
     S.position.push(V.position[3*n+k]);S.normal.push(V.normal[3*n+k]);S.seat.push(V.seat[3*n+k])
     const v=(V.color[n]>>(8*(2-k))&255)/255
     S.color.push(v<.04045?v/12.92:pow((v+.055)/1.055,2.4))
    }
    for(let k=0;k<4;k++){S.skinIndex.push(V.joint[n*4+k]);S.skinWeight.push(V.weight[n*4+k])}
   }
   S.index.push(S.used.get(n))
  }
 }
 return Array.from(groups.values(),p=>{delete p.used;return p})
}
const build={T:upper,B:bottom,O:upper,S:shoes,G:bag,H:hair,A:accessory}
function generate(q,color,args={}){
 const g=new Mesh(q.id),env=Object.assign({skin:0xe9b89d,female:false,accent:q.accent,inner:offwhite,bare:false},args)
 build[q.code](g,q,hex(color??q.pal[0]),env)
 return g.finish()
}
function meta(q){
 const kind=q.kind
 let pattern=kind.includes('pad')?'누빔':kind.includes('check')||kind.includes('Check')?'체크':/stripe|rugby/.test(kind)?'가로줄':/cable|knit/.test(kind)?'골지':/panel|trim|yoke|mix/.test(kind)?'배색':'민무늬'
 return {형:q.form,무늬:pattern,간격:pattern==='체크'?.051:pattern==='골지'?.012:pattern==='누빔'?q.pitch/1000:.038,
  두께:q.code==='O'?(q.form==='패딩'?.024:q.kind.includes('thin')?.008:.014):q.code==='T'?.004:0,배색:q.accent,
  ...(q.code==='H'?{원형:heads[q.no-1]}:{})}
}
for(let q of inventory){
 if(q.code==='H')q.hair=cuts[q.no-1]
 q.accent=({T:0xebe1cc,O:0xe4ded0,S:0x90623e,A:0xe1cb9e})[q.code]||offwhite
 q.who=['남']
 q.model=ctx=>generate(q,ctx.색,{female:ctx.누구==='여'})
 W.add({id:q.id,이름:q.name,칸:q.slot,누구:q.who,나이:q.age,계절:q.season,색:q.pal,제작:'wear34_M',커플겸용:q.code!=='H',
  모양:ctx=>{const v=q.model(ctx);return {...meta(q),parts:toParts(v),세모:v.tri,교체:true}}})
}
// 표의 순서대로 연령과 어울리는 색을 맞춘 계절별 견본. 항목 뒤 소수점은 색 번호(0부터).
const layouts=[
[
 '22 08 1 T03.4 B04.0 S01.0 G01.1 O01.2',
 '24 18 2 T01.1 B02.5 S02.0 O05.3',
 '26 02 3 T06.0 B01.0 S03.2 G05.1',
 '29 12 4 T01.0 B03.2 S04.0 O03.3',
 '33 04 5 T05.1 B01.6 S02.1 G08.2 O02.0',
 '37 14 6 T01.0 B11.6 S01.1 O04.0',
 '42 10 7 T04.2 B03.3 S05.1 O06.2 G07.1',
 '47 07 8 T15.5 B01.3 S03.0 G02.1',
 '52 20 10 T02.2 B02.0 S11.0 O03.0',
 '57 16 11 T04.1 B05.3 S10.2 O12.4',
 '65 07 12 T24.1 B01.1 S16.4 G03.1 O02.4',
 '73 10 14 T01.0 B03.4 S04.3 O06.0 A03.1'
],[
 '21 18 1 T08.1 B09.2 S01.0 G05.5 A01.0',
 '24 08 2 T07.0 B10.1 S03.0',
 '26 12 3 T13.0 B07.0 S06.0',
 '29 02 4 T11.3 B07.4 S08.0 G06.1',
 '32 04 5 T09.1 B11.0 S04.0',
 '35 14 6 T14.0 B08.6 S06.3 G03.2 A02.0',
 '41 20 7 T12.1 B11.1 S02.0 G08.0',
 '47 07 8 T10.2 B08.0 S07.4',
 '51 10 10 T09.3 B01.0 S08.2 A03.1',
 '56 16 11 T01.0 B11.6 S04.2 O07.1',
 '64 20 12 T07.4 B07.0 S16.5 G05.1',
 '72 07 13 T11.1 B11.6 S06.0 A03.0'
],[
 '23 02 1 T18.3 B02.3 S09.0 G01.0',
 '24 08 9 T03.0 B04.2 S03.1 O09.2',
 '26 18 3 T15.2 B06.4 S12.6 G03.4',
 '29 04 6 T16.0 B03.4 S13.1 O10.0',
 '34 12 5 T05.3 B12.0 S04.2 O11.3',
 '39 14 7 T17.5 B02.1 S02.1 G10.3',
 '42 10 8 T01.0 B03.2 S05.3 O08.1 G07.0',
 '48 20 10 T20.2 B12.1 S10.5 G02.1',
 '52 16 11 T19.4 B01.4 S16.2 O12.2',
 '58 07 12 T04.3 B01.6 S11.2 O13.4',
 '66 20 13 T17.0 B02.3 S16.6 G09.4 O20.3',
 '74 10 14 T24.1 B13.2 S10.1 O18.1'
],[
 '22 18 2 T23.1 B14.4 S09.0 O16.1 G02.1',
 '24 08 9 T21.4 B16.0 S15.1 O17.0 A04.4',
 '26 02 3 T18.1 B14.3 S12.5 O19.3 G01.4',
 '29 04 4 T21.0 B13.0 S13.0 O14.2 A05.3',
 '32 12 5 T22.3 B16.4 S13.4 O15.1 A07.1',
 '37 14 6 T16.3 B13.2 S05.1 O20.1 G07.0 A06.5',
 '43 20 7 T20.2 B15.1 S15.5 O19.1 A08.3',
 '46 10 8 T22.0 B13.1 S12.0 O17.2 G04.0',
 '51 16 10 T21.2 B16.3 S14.3 O18.3 A05.0',
 '58 07 12 T17.0 B15.5 S14.1 O14.3 G09.6 A06.2',
 '65 20 13 T22.6 B13.3 S13.2 O15.5 A07.2',
 '73 07 14 T21.1 B15.0 S15.4 O18.1 A04.2'
]]
const Mcode=i=>String(i).padStart(2,'0')
const styleKey=o=>o.id+'#'+o.color.toString(16).padStart(6,'0')
function item(q,n){return {id:q.id,key:q.key,slot:q.slot,color:q.pal[n%q.pal.length]}}
function original(age,n){let group=age<33?[2,8,12,18]:age<52?[4,14,20,2]:[7,10,16,20];return 'guest_'+Mcode(group[n%group.length])}
function outfit(age,base,season,articles,sex='남',id=null){
 const core=articles.filter(v=>['T','O','B','S'].includes(v.key[0])).sort((a,b)=>a.key.localeCompare(b.key))
 const visible=core.filter(v=>v.key[0]!=='T'||!core.some(x=>x.key[0]==='O'))
 return {id,age,base,season,sex,articles,signature:visible.map(styleKey).join('/'),full:core.map(styleKey).join('/')}
}
function sample(s,i){
 const season=typeof s==='number'?seas[s]:s,lines=layouts[seas.indexOf(season)],values=lines[i].split(' ')
 const age=+values.shift(),base='guest_'+values.shift(),h='H'+Mcode(values.shift()),articles=values.map(token=>{
  const [id,col]=token.split('.');return item(lookup[id],Number(col))
 })
 articles.push(item(lookup[h],i));return outfit(age,base,season,articles,'남',i+1)
}
const coupleIndices=[0,2,4,6,8,10],femaleBases=['guest_09','guest_01','guest_03','guest_05','guest_17','guest_06']
function couple(n,season=W.season(),options={}){
 if(!Number.isInteger(n)||n<1||n>6)throw Error('커플 번호 1~6')
 const k=n-1,a=sample(season,coupleIndices[k])
 // 같은 옷, 다른 두 사람. 각자의 원래 얼굴과 머리는 서로 교환하지 않는다.
 const person=sample(0,coupleIndices[k])
 a.age=person.age;a.base=options.male||person.base
 a.articles=a.articles.filter(v=>v.key[0]!=='H').concat(person.articles.find(v=>v.key[0]==='H'))
 a.id='pair'+n+'M';a.couple=n
 const b=outfit(a.age,options.female||femaleBases[k],season,a.articles.filter(x=>x.key[0]!=='H').map(x=>({...x})),'여','pair'+n+'F')
 b.couple=n;return [a,b]
}
// 같은 손님 열쇠는 같은 시즌 동안 유지한다. 색이 다른 머리나 가방은 중복 판정에서 제외한다.
function wardrobe({season=W.season(),seed=34,reserve=true}={}){
 if(!seas.includes(season))throw Error('계절 확인')
 const cache=new Map(),seen=new Set(),used=new Set(),when=new Map()
 if(reserve)for(let i=1;i<=6;i++)seen.add(couple(i,season)[0].signature)
 function draw(age,key,code,h){
  const k=code+age
  if(!when.has(k))when.set(k,inventory.filter(q=>q.code===code&&q.age[0]<=age&&age<=q.age[1]&&q.season.includes(season)))
  const ls=when.get(k);if(!ls.length)throw Error(k+' 의상 범위')
  const j=W.hash(key+code+h)
  return item(ls[j%ls.length],Math.floor(j/ls.length))
 }
 function guest(id,age,body){
  if(id===undefined||id===null||!Number.isInteger(age)||age<20||age>79)throw Error('고유 손님 번호와 만 20~79세 나이가 필요합니다')
  let name=String(id);if(cache.has(name))return cache.get(name)
  const key=seed+'/'+season+'/'+name+'/',h=W.hash(key),identity=seed+'/'+name+'/identity'
  for(let v=0;v<4096;v++){
   let arr=['T','B','S'].map(code=>draw(age,key,code,v));arr.push(draw(age,identity,'H',0))
   const outer=season==='겨울'||season==='봄'&&h%4!==0||season==='가을'&&h%5!==0
   if(outer)arr.push(draw(age,key,'O',v))
   if(h%5<2)arr.push(draw(age,key,'G',v))
   if(h%3===0){
    const acc=draw(age,key,'A',v)
    const busy=/^A0[78]$/.test(acc.key)&&arr.some(x=>/^G0[789]$/.test(x.key))
    if(!busy)arr.push(acc)
   }
   const a=outfit(age,body||original(age,W.hash(identity)),season,arr,'남',id)
   if(seen.has(a.signature))continue
   seen.add(a.signature);cache.set(name,a);return a
  }
  throw Error('사용하지 않은 조합 부족')
 }
 function pair(n,a,b,options={}){
  if(a==null||b==null||String(a)===String(b)||used.has(n)||cache.has(String(a))||cache.has(String(b)))throw Error('커플 번호 또는 손님 중복')
  const p=couple(n,season,options)
  if(!reserve&&seen.has(p[0].signature))throw Error('같은 옷의 손님이 이미 있습니다')
  p[0].id=a;p[1].id=b;used.add(n);seen.add(p[0].signature)
  cache.set(String(a),p[0]);cache.set(String(b),p[1]);return p
 }
 return {guest,pair,get:id=>cache.get(String(id)),get size(){return cache.size},season}
}
function assemble(person,args={}){
 const first=slot=>person.articles.find(o=>o.key[0]===slot)
 const outer=first('O'),shirt=first('T'),shoe=first('S')
 // 겉옷 안은 드러나는 앞목과 조끼 소매만 만든다.
 const pieces=person.articles.filter(v=>!(outer&&v.key[0]==='T'))
 return pieces.map(v=>{
  let q=lookup[v.key]
  return generate(q,v.color,{hat:person.articles.some(x=>lookup[x.key].form==='모자'),shoe:shoe&&lookup[shoe.key],outer:outer&&lookup[outer.key],female:person.sex==='여',accent:q.accent,inner:shirt?.color,bare:!!shoe&&lookup[shoe.key].kind.includes('sand'),...args})
 })
}
// 건물 하나에 하나만 만든다. 층이 바뀌어도 같은 손님은 같은 옷을 입는다.
function bySeason(seed=34){
 const cache=new Map()
 function now(){const s=W.season();if(!cache.has(s))cache.set(s,wardrobe({season:s,seed}));return cache.get(s)}
 function pair(n,a,b,options={}){
  const store=now(),A=store.get(a),B=store.get(b)
  if(A&&B&&A.couple===n&&B.couple===n&&A.sex==='남'&&B.sex==='여')return [A,B]
  return store.pair(n,a,b,options)
 }
 return {guest:(...args)=>now().guest(...args),pair,get:id=>now().get(id),clear(){cache.clear()}}
}
const extra={seasons:seas,sample,couple,wardrobe,assemble,bySeason}
// 기본 34.1 등록만 사용해도 된다. 아래는 L0 관절 자료를 그대로 받는 전용 착용 도구.
// 새 몸을 만들지 않는다. 원본 얼굴·목·손의 인덱스와 텍스처를 공유한다.
function knitView(T,batch,style,row=0,original=false){
 const M=batch.models[style.base],tier=M?.tiers[0]
 if(!tier?.g)throw Error('먼저 prefetch '+style.base)
 const group=new T.Group(),idx=new T.InstancedBufferAttribute(new Float32Array([row]),1)
 const source=tier.g,attr=source.attributes,C=attr.aC.array,N=attr.aN.array,P=attr.aP.array,ii=source.index.array
 const old=tier.mesh.material[0],staff=G.STAFF6_DATA.models[style.base]
 let partCount=0,bodyCount=0
 const isGlove=style.articles.some(v=>v.key==='A07'||v.key==='A08'),isMale=style.sex==='남'
 function add(g,textured,key){
  const u={...M.u}
  let f=old.fragmentShader,vs=old.vertexShader
  // 손가방은 왼손 손잡이에서 아래로 늘어지고 손목을 돌려도 뒤집히지 않는다.
  if(textured&&!original&&style.articles.some(v=>/^G0[789]$/.test(v.key))){
   // 손잡이는 왼손에만 들어간다. 기존 몸에 있는 손가락 쥐기 값을 이 사람에게만 적용한다.
   vs=vs.replace('vec3 p=aP*','iE.w=max(iE.w,.96);vec3 p=aP*')
  }
  if(!textured)vs=vs.replace('N=normalize(N);P+=',`if(aM.a>.95){
   vec3 H=vec3(0.),D=vec3(0.);vec3 grip=vec3(.142,.712,.004);
   float rot=iB.w;
   vec2 off=vec2(-.027*iA.y,.008);
   grip.x=.169+(off.x*cos(rot)+off.y*sin(rot))/iA.y;
   grip.z=off.y*cos(rot)-off.x*sin(rot)-.004;
   bone(14,grip,n,1.,H,D);
   int r=int(iA.x+.5);vec3 X=vec3(texelFetch(bones,ivec2(0,r),0).x,0.,texelFetch(bones,ivec2(2,r),0).x);
   float len=max(.1,length(X));vec3 Y=vec3(0.,len,0.),Z=vec3(-X.z,0.,X.x);
   vec3 d1=p-vec3(.142,.712,.004);P=H+X*d1.x+Y*d1.y+Z*d1.z;N=X*n.x+Y*n.y+Z*n.z;
  } N=normalize(N);P+=`)
  if(!textured)f=f.replace('vM.z*li+vM.w','vM.z*li+min(.051,vM.w)').replace(/vec4 t=texture2D\(map,vT\.xy\);/,'vec4 t=vec4(1.);')
  // 원본 관절은 쓰기 금지. 손을 아래로 둔 중립 자세에서만 팔꿈치와 손목 간격을 줄인다.
  // 잡은 손가락·장갑·손잡이까지 같은 양으로 이동한다. 들거나 내민 팔은 원래 동작을 따른다.
  if(!original)vs=vs.replace('N=normalize(N);P+=',`
  {
   int side=0;int joint=int(aJ.x+.5);
   if(cls==2||cls==4)side=-1;
   else if(cls==3||cls==5)side=1;
   else if(joint==10||joint==11)side=-1;
   else if(joint==13||joint==14)side=1;
   if(side!=0){
    int ar=int(iA.x+.5);int j0=side<0?27:36;
    vec3 X=vec3(texelFetch(bones,ivec2(3,ar),0).x,texelFetch(bones,ivec2(4,ar),0).x,texelFetch(bones,ivec2(5,ar),0).x);
    vec3 A=vec3(texelFetch(bones,ivec2(j0,ar),0).w,texelFetch(bones,ivec2(j0+1,ar),0).w,texelFetch(bones,ivec2(j0+2,ar),0).w);
    vec3 W=vec3(texelFetch(bones,ivec2(j0+6,ar),0).w,texelFetch(bones,ivec2(j0+7,ar),0).w,texelFetch(bones,ivec2(j0+8,ar),0).w);
    float sz=max(.01,length(X));
    float hang=smoothstep(.444,.515,(A.y-W.y)/sz);
    float gap=dot(W-A,X)*float(side)/(sz*sz);
    float follow=1.-smoothstep(.105,.194,gap);
    float adj=clamp(gap-.037,0.,.046)*follow*hang;
    P-=float(side)*X*adj*(1.-smoothstep(.891,1.328,p.y));
   }
  }
  N=normalize(N);P+=`)
  const mat=new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:f,side:T.DoubleSide,defines:{NEAR:1,TWO:1},toneMapped:false})
  g.setAttribute('iR',idx);g.instanceCount=1
  const o=new T.Mesh(g,mat);o.frustumCulled=false;o.name=key;group.add(o)
 }
 const head=new T.InstancedBufferGeometry()
 for(let [n,v] of Object.entries(attr))if(n!=='iR')head.setAttribute(n,v)
 const index=[]
 for(let k=0;k<ii.length;k+=3){
  const v=ii[k],zone=(C[v*4+3]&127)/10|0,cls=N[v*4+3]
  if(original||zone===8||zone===1&&(cls===0||!isGlove)||!isMale&&zone===2)index.push(v,ii[k+1],ii[k+2])
 }
 head.setIndex(index);bodyCount=index.length/3
 add(head,true,'staff6/'+style.base)
 if(!original){
  const tone=staff.ref[1]||[.81,.56,.42],skin=pack(...tone.map(a=>255*pow(a,.455)))
  const cloth=assemble(style,{skin}),cnt=cloth.reduce((a,x)=>a+x.position.length/3,0)
  const L=new T.InstancedBufferGeometry(),I=[],ps=new Float32Array(cnt*3),deltas=new Float32Array(cnt*3),js=new Uint8Array(cnt*4),ws=new Float32Array(cnt*4)
  const normals=new Uint8Array(4*cnt),cols=new Uint8Array(4*cnt),mt=new Uint8Array(4*cnt)
  let offset=0
  for(const item of cloth){
   const {position:p,seat,normal,joint,weight,material,index:i,cls,color}=item
   let n=p.length/3
   js.set(joint,offset*4);ws.set(weight,offset*4)
   for(let j of i)I.push(offset+j)
   for(let j=0;j<n;j++){
    const o=4*(j+offset),l=j*3,O=(j+offset)*3
    for(let k=0;k<3;k++){ps[O+k]=p[l+k]*(16000/32767);deltas[O+k]=seat[l+k]*(16000/32767)}
    const x=normal[l],y=normal[l+1],z=normal[l+2],den=abs(x)+abs(y)+abs(z)||1
    let u=x/den,v=y/den
    if(z<0){const t=u;u=(1-abs(v))*Math.sign(t||1);v=(1-abs(t))*Math.sign(v||1)}
    normals[o]=round(127.5*(u+1));normals[o+1]=round(127.5*(v+1));normals[o+3]=cls[j]
    for(let k=0;k<3;k++)cols[o+k]=round(((color[j]>>(8*(2-k)))&255)*.927)
    cols[o+3]=70;mt[o]=material[j]===2?112:224;mt[o+1]=material[j]===2?122:0;mt[o+2]=220;mt[o+3]=/^wm34_G0[789]$/.test(item.id)?255:13
   }
   offset+=n
  }
  const set=(n,a,c,b=false)=>L.setAttribute(n,new T.BufferAttribute(a,c,b))
  set('aP',ps,3);set('aD',deltas,3);set('aT',new Uint16Array(cnt*2),2,true)
  set('aJ',js,4);set('aW',ws,4);set('aN',normals,4,true);set('aC',cols,4,true);set('aM',mt,4,true)
  L.setAttribute('position',L.attributes.aP);L.setIndex(I);partCount=I.length/3
  add(L,false,'wear34_M')
 }
 return {group,bodyCount,partCount,tri:bodyCount+partCount,setRow(i){idx.array[0]=i;idx.needsUpdate=true},dispose(){
   group.parent?.remove(group)
   for(const mesh of group.children){
    if(mesh.geometry===head)for(let n in attr)if(n!=='iR')head.deleteAttribute(n)
    mesh.geometry.dispose();mesh.material.dispose()
   }
 }}
}
extra.view=knitView
G.ANS_WEAR34_M={version:34,revision:2,capProfile,inventory,lookup,generate,meta,toParts,season:()=>W.season(),...extra}
})(typeof window==='undefined'?globalThis:window)

;
/* wardrobe34-K.js */
/* AN'S 34 K · family / service. Load after wardrobe34.js. Positions in bind metres. */
;(function(G){
'use strict'
const W=G.ANS_WARDROBE
if(!W||W.version!==34)throw Error('wardrobe34.js 먼저')
if(G.ANS_WEAR34_K)return
const seasons=W.seasons, S=['봄','여름','가을','겨울'],index={},ledger=[],jobs={},clamp=(a,b=0,c=1)=>Math.max(b,Math.min(c,a)), PI=Math.PI
const milk=0xf7edd8, ink=0x233348, brass=0xd2a35d, white=0xf7f4e9
const rgb=h=>[h>>16,(h>>8)&255,h&255],mix=(a,b,t)=>rgb(a).reduce((s,v,i)=>(s<<8)+Math.round(v*(1-t)+rgb(b)[i]*t),0)
const hex=s=>typeof s==='number'?s:parseInt(s,16)
const palette=s=>Array.isArray(s)?s:s.split(' ').map(hex)
const cat={
 c:['아이',2,18,'어린이·학생'], t:['아이',2,8,'유아·저학년'], y:['아이',9,18,'초등·중고등'], m:['아이',13,18,'중고등'],
 b:['아기',0,2,'유모차·아기띠'], p:['여',19,49,'임산부'], e:[['여','남'],60,110,'어르신'],
 u:[['여','남'],18,85,'직원'], a:[['여','남'],19,59,'보호자']
}
const all='0123',slot=['윗옷','아래','겉옷','신발','머리','가방','소품']
const sw=['민무늬','가로줄','세로줄','체크','도트','골지','누빔','배색','헤링본','잔꽃']
// Materials and pieces use the same recipe in the common register and the fitting adapter.
function add(key,which,who,s,name,type,pal,trim,pat=0,pitch=40,mm=0,options={}){
 const [누구,l,h,대상]=cat[who],id='k34_'+key,칸=slot[which],계절=[...s].map(i=>S[+i])
 const desc={형:type,무늬:sw[pat],간격:pitch/1000,두께:mm/1000,배색:hex(trim),재단:key,...options}
 const row={key,id,which,who,계절,name,desc,색:palette(pal)}
 const entry=W.add({id,칸,누구,나이:[l,h],계절,색:row.색,대상,이름:name,직종:options.job||null,
  모양:ctx=>({...desc,parts:extras(row,ctx)})})
 index[key]=row;row.item=entry;ledger.push(row)
}
const P='6a9e93 d27d72 e4b872 6282ad 9482a8',L='f3efe0 d8e7ed f3d4cc d5e5c5 e7daed',D='334b68 36484a 705047 4b445c 64615a',A='a34d37 8c713c 42573f 744052 465e77',Y='d79436 982f48 2d6c80 445f9c 5d8064',B='b9dad3 f0c693 d1c8e0 ecbeb4 a6c5dc'
// Tops. Each recipe specifies a neckline, hem and sleeve in bind space.
add('sail',0,'c','01','바다 줄무늬 티','반팔',L,'315781',1,50,1,{neck:'sail',arm:1.152})
add('pique',0,'c','01','피케 폴로','반팔',P,milk,0,32,2,{neck:'polo',arm:1.104,placket:3})
add('seed',0,'t','01','씨앗 둥근깃','블라우스',L,'b46557',4,34,2,{neck:'round',arm:1.125,placket:3})
add('petal',0,'c','01','꽃잎 퍼프소매','블라우스',L,'9f4b58',9,45,2,{neck:'petal',puff:true,arm:1.126})
add('camp',0,'y','12','캠프 오픈칼라','반팔',P,white,2,29,2,{neck:'camp',arm:1.085,placket:6,pocket:1})
add('pocket',0,'c','1','가슴주머니 반팔','반팔',Y,milk,7,60,1,{neck:'crew',arm:1.15,pocket:1})
add('mint',0,'c','01','배색 야구 티','니트',L,'3f776e',0,38,2,{neck:'crew',raglan:true,arm:.956})
add('check',0,'c','02','잔체크 셔츠','블라우스',L,'526d75',3,48,3,{neck:'polo',arm:.794,placket:6,pocket:1})
add('sweat',0,'c','02','시보리 맨투맨','니트',P,milk,0,31,5,{neck:'crew',band:true,arm:.79})
add('school',0,'y','023','셔츠 겹친 조끼','니트',D,white,5,15,5,{neck:'v',raglan:true,band:true,arm:.79})
add('stripe',0,'c','02','두 줄 럭비 셔츠','니트',A,milk,1,96,4,{neck:'polo',placket:3,band:true,arm:.792})
add('waffle',0,'t','023','와플 단추 티','니트',P,milk,3,16,5,{neck:'crew',placket:3,arm:.79})
add('hood',0,'c','023','포켓 후드','니트',Y,'eee7cf',0,30,6,{neck:'hood',pocket:3,band:true,arm:.79})
add('fair',0,'c','23','눈송이 요크 니트','니트',A,milk,9,39,7,{neck:'high',yoke:true,band:true,arm:.79})
add('turtle',0,'c','23','골지 목폴라','니트',L,'d4b592',5,12,6,{neck:'high',arm:.79})
add('half',0,'c','23','반집업 스웨터','니트',Y,'e3cbb2',7,50,7,{neck:'zip',half:true,arm:.788})
add('oxford',0,'y','023','옥스퍼드 남방','블라우스',L,'8ea3b2',2,13,3,{neck:'polo',placket:6,arm:.79})
// Hem lengths refer to the 1.70 m reference skeleton, never to the person's age.
const trousers=[
 ['denim','c',all,'접어 입은 청바지','365778 66819b 253951',.116,.055,8,'turn'],
 ['cargo','c','012','건빵바지','738368 c3aa7f 485e66',.171,.068,0,'cargo'],
 ['chino','c',all,'면 치노','b69c78 a5afa4 536477',.141,.054,0,'crease'],
 ['pleat','y','012','두 턱 통바지',D,.115,.079,2,'wide'],
 ['track','c',all,'옆선 체육복',D,.128,.053,0,'line'],
 ['jog','c','023','발목 시보리',A,.144,.049,5,'jog'],
 ['seven','c','01','칠부 나들이 바지',P,.332,.061,0,'turn'],
 ['bermuda','c','1','무릎 반바지','bc9763 365675 819687',.479,.077,0,'short'],
 ['twill','y','023','학생 능직바지','455164 3b3b42 313b48',.106,.060,8,'crease'],
 ['bib','t','012','멜빵 면바지','538a86 456187 b4704b',.194,.063,0,'bib'],
 ['snow','c','3','방한 누빔바지',D,.108,.067,6,'snow'],
 ['cord','c','23','골덴 일자바지',A,.102,.065,5,'cord'],
 ['ankle','y','01','복사뼈 기장 바지',D,.21,.057,0,'line']]
for(const [k,w,s,n,p,end,cuff,pat,leg] of trousers)add(k,1,w,s,n,'바지',p,'e8d9bf',pat,pat===6?65:pat===5?10:23,pat===6?8:3,{end,cuff,leg})
const coats=[
 ['card','02','브이 가디건','가디건',P,milk,5,5,'v',.902,'button'],
 ['wind','01','얇은 바람막이','가디건',P,white,7,3,'zip',.91,'zip'],
 ['rain','01','후드 비옷','코트','e2a839 858ec0 398482',milk,0,5,'hood',.831,'snap'],
 ['jean','02','트러커 청재킷','코트','53769a 3b5672 76929f','e1cb9b',8,7,'camp',.926,'truck'],
 ['field','02','사파리 재킷','코트','687553 a27a55 4e6261',brass,0,9,'polo',.844,'field'],
 ['varsity','02','배색 야구 점퍼','가디건','3d5778 87624d 7e3246',milk,0,9,'rib',.921,'baseball'],
 ['duffle','23','고리단추 떡볶이 코트','코트','a13e43 c59557 3b526d','e3be88',8,13,'hood',.803,'toggle'],
 ['fleece','23','양털 반목 재킷','코트',L,'526755',5,12,'zip',.893,'fleece'],
 ['quilt','23','마름모 누빔','패딩',A,brass,6,13,'round',.871,'snap'],
 ['down','3','포근한 가로 패딩','패딩',Y,milk,0,20,'high',.844,'puff'],
 ['long','3','긴 후드 패딩','패딩','9387b1 324e5b a46878 404f68','eee5d8',0,21,'hood',.764,'puff'],
 ['pea','23','더블 반코트','코트',D,brass,8,13,'lapel',.837,'double']]
for(const [k,s,n,t,p,r,pat,d,neck,hem,open] of coats)add(k,2,'c',s,n,t,p,r,pat,pat===6?68:pat===5?12:24,d,{neck,hem,open,arm:.787})
const footwear=[
 ['trainer',all,'두 줄 운동화','운동화',L,'395f86',.106,'lace'],['velcro','012','찍찍이 운동화','운동화',P,milk,.096,'velcro'],
 ['deck','01','캔버스 단화','단화',Y,milk,.083,'toe'],['slip','01','슬립온','단화',P,'f1e9db',.088,'slip'],
 ['strap','01','발등 끈 단화','단화','693e40 805e45 344156',brass,.085,'strap'],['loafer','012','학생 로퍼','단화',D,'bba47f',.09,'loafer'],
 ['hiker','023','등산화','부츠',A,'f5d287',.162,'hike'],['high','023','높은 운동화','운동화',D,white,.147,'high'],
 ['rainboot','01','고무 장화','부츠',Y,'f6deaa',.294,'rain'],['fur','3','털 안감 부츠','부츠','986647 735b4e a97f67',milk,.215,'fur'],
 ['ice','3','눈길 방한화','부츠',D,'e5b760',.188,'snow'],['runner',all,'배색 러닝화','운동화',D,'a4c7b3',.12,'runner']]
for(const [k,s,n,t,p,r,h,f] of footwear)add(k,3,'c',s,n,t,p,r,0,40,3,{rise:h,shoe:f})
const hairPalette='211b1b 382623 473329 2c2221 563a2f 1e2024'
for(const [n,w,name,style] of [[21,'t','짧은 앞머리','crop'],[22,'t','양갈래','pair'],[23,'y','단정한 가르마','side'],[24,'y','높은 묶음','tail'],[11,'y','학생 단발','bob'],[3,'m','긴 옆가르마','part'],[2,'m','이마 보이는 짧은 머리','short'],[12,'m','가벼운 앞머리','fringe'],[26,'p','낮게 묶은 머리','low'],[27,'a','짧은 옆가르마','side'],[6,'e','은빛 웨이브','wave'],[16,'e','은빛 짧은 머리','silver'],[20,'e','회갈색 머리','grey'],[7,'e','회색 가르마','salt']]){
 add('h'+n,4,w,all,name,'기본',w==='e'?'63544d 8a817e 595656 423832 9f9591':hairPalette,ink,0,40,0,{원형:'guest_'+String(n).padStart(2,'0'),hair:style})
}
for(const [k,s,n,t,p,r,kind] of [
 ['pack',all,'반달 소풍 가방','배낭',P,milk,'day'],['satchel','023','덮개 책가방','배낭',A,brass,'school'],
 ['roll','012','돌돌 말린 배낭','배낭',D,'bb9060','roll'],['mini',all,'작은 두 포켓 가방','배낭',Y,milk,'mini'],
 ['side',all,'앞 포켓 사선 가방','크로스',D,'dfb373','side'],['pouch','012','둥근 보조 가방','크로스',P,milk,'pouch'],
 ['cap','012','챙 야구모자','모자',D,white,'cap'],['sun','01','여름 벙거지','모자',L,'567766','sun'],
 ['beret','02','가을 베레모','모자',A,milk,'beret'],['knit','23','골지 비니','모자',Y,milk,'knit'],
 ['pom','3','방울 모자','모자',D,'eac383','pom'],['bucket','01','배색 나들이 모자','모자',Y,white,'bucket'],
 ['muff','3','두 줄 목도리','목도리',Y,milk,'muff']])add(k,['배낭','크로스'].includes(t)?5:6,'c',s,n,t,p,r,0,40,0,{kind})
for(let i=0;i<4;i++){
 const s=String(i),n=S[i],r=[0xad635e,0x416d85,0x926331,0x994035][i]
 add('baby'+i,0,'b',s,n+[' 꽃자수 우주복',' 가로줄 여름 내의',' 체크 멜빵 우주복',' 누빔 우주복'][i],i===1?'반팔':'니트',B,r,[9,1,3,6][i],26,[3,1,4,9][i],{infant:i,원형:'baby'})
 add('bLeg'+i,1,'b',s,n+' 발목 밴드 바지','바지',i===1?L:B,r,i===3?6:0,32,3,{원형:'baby'})
 add('bootie'+i,3,'b',s,n+' 덧신',i===3?'부츠':'단화',i===3?A:L,r,0,32,2,{원형:'baby'})
}
add('bHair',4,'b',all,'아기 잔머리','기본',hairPalette,ink,0,40,0,{원형:'baby'})
add('bWrap',2,'b','023','여밈 아기 겉싸개','가디건',B,milk,5,9,5,{원형:'baby'})
for(const w of ['p','e','a']){
 const n=cat[w][3]+' ',p=w==='e'?A:P
 for(let i=0;i<4;i++){
 const kind=w==='p'?['핀턱 튜닉','잔꽃 스목','랩 니트','기모 긴 니트']:w==='e'?['단추 셔츠','시원한 폴로','반목 스웨터','보온 풀오버']:['봄 셔츠','피케 티','단추 니트','폴라 티']
 add(w+'T'+i,0,w,String(i),n+kind[i],i===1?'반팔':!i?'블라우스':'니트',i<2?L:p,w==='p'?0xa55860:0x49657b,w==='p'?[2,9,5,0][i]:[2,0,8,5][i],i===1?39:18,i+2,{neck:w==='p'?['petal','round','v','high'][i]:['polo','polo','v','high'][i],arm:i===1?1.117:.789,placket:i<2?3:0,belly:w==='p',hem:w==='p'?.848:.917})
 }
 add(w+'P',1,w,all,n+(w==='p'?'넓은 허리 밴드':'부드러운 일자바지'),'바지',D,brass,8,20,2,{end:.115,cuff:.059,leg:'crease'})
 add(w+'S',3,w,'012',n+'쿠션 단화','단화',D,milk,0,40,3,{rise:.104,shoe:w==='e'?'velcro':'loafer'})
 add(w+'B',3,w,'3',n+'방한 발목화','부츠',A,milk,0,40,4,{rise:.151,shoe:'hike'})
 for(let i of [0,2,3])add(w+'O'+i,2,w,String(i),n+['가벼운 가디건','','울 재킷','보온 외투'][i],i===3?'패딩':i===0?'가디건':'코트',i===0?P:i===2?A:D,brass,i===0?5:i===2?8:0,18,[4,0,10,17][i],{neck:i===3?'high':i===0?'v':'polo',arm:.791,open:i===3?'puff':'button',hem:w==='p'?.848:w==='e'?.926:.872,belly:w==='p'})
}
add('aHair',4,'a',all,'보호자 단발','기본',hairPalette,ink,0,40,0,{원형:'guest_26'})
// Every service line has one cut per season. Identity belongs to the actor.
const uniform=[
 ['shop','매장','brand',0x29384a,0xb08855,0xebe6dc,'lapel','double','loafer'],
 ['info','안내','desk',0x176366,0xf0be81,0xf2e9d9,'v','scarf','strap'],
 ['guard','보안','security',0x253548,0xb39b5b,0xa3baca,'polo','guard','high'],
 ['care','미화','clean',0x477d82,0xe4dfb2,0xc8dedc,'round','apron','velcro'],
 ['chef','주방','cook',0xf5f0df,0x693732,0xf5f0df,'chef','chef','slip'],
 ['valet','발렛','valet',0x74314a,0xd6ac67,0xefe6d7,'lapel','vest','loafer'],
 ['ship','배송','tech',0x2b485e,0xf3a746,0x5c8196,'zip','safety','runner']]
for(const [job,title,base,dark,accent,light,neck,open,shoe] of uniform){
 const pant=job==='care'?0x284954:job==='valet'?0x312833:0x232e3b
 jobs[job]={title,base,dark,accent,light}
 for(let i of [1,3]){
 const key=job+i, n=title+' '+S[i]+' ',s=i===1?'01':'23',summer=i===1
 const main=summer&&!['info','valet','care','ship'].includes(job)?light:dark
 add(key+'T',0,'u',s,n+['재킷 셔츠','안내 블라우스','견장 셔츠','앞치마 튜닉','두 줄 조리복','조끼 셔츠','작업 반집업'][uniform.findIndex(x=>x[0]===job)],summer?'반팔':'니트',[main],accent,0,40,summer?2:5,{job,base,neck,open,light,arm:summer?1.097:.793,hem:.907})
 if(!summer)add(key+'O',2,'u',s,n+'긴팔 보온복',job==='ship'||job==='guard'?'패딩':'코트',[dark],accent,job==='ship'?6:0,65,job==='ship'||job==='guard'?16:10,{job,base,neck,open,light,arm:.789,hem:.874})
 add(key+'P',1,'u',s,n+'근무 바지','바지',[pant],accent,0,36,2,{job,leg:job==='ship'?'cargo':'crease',end:.113,cuff:.058})
 add(key+'S',3,'u',s,n+'근무화',summer?'단화':'부츠',[job==='chef'||job==='care'?0xd9ddd6:0x292a2e],job==='ship'?accent:0x777169,0,36,2,{job,shoe:summer?shoe:job==='care'?'velcro':'high',rise:summer?.095:.137})
 }
 if(['chef','guard','ship','valet','care'].includes(job))add(job+'Hat',6,'u',all,title+' 근무모','모자',[dark],accent,0,40,0,{job,kind:({chef:'chef',guard:'guard',valet:'pilot',ship:'cap',care:'band'})[job]})
 add(job+'H',4,'u',all,title+' 근무 머리','기본',hairPalette,ink,0,40,0,{job,원형:base})
}
// Closed ring strips. Each loop runs from +Z towards +X, progressing upwards.
// A part's binding is extra information for ci/17. Standard readers use its closest joint.
const tau=2*PI, sin=Math.sin,cos=Math.cos,abs=Math.abs, pow=(x,b)=>Math.sign(x)*Math.pow(abs(x),b)
const sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d],unit=v=>{let l=Math.hypot(...v)||1;return v.map(x=>x/l)}
function tailor(){
 const list=[]
 function hull(J,C,loops,bind='',fabric=null){
  const n=loops[0].length,position=loops.flat(2),index=[]
  for(let l=1;l<loops.length;l++)for(let i=0;i<n;i++){
   const a=(l-1)*n+i,b=(l-1)*n+(i+1)%n
   index.push(a,b,b+n,a,b+n,a+n)
  }
  for(const e of [0,1]){
   const a=e?(loops.length-1)*n:0,c=position.length/3
   for(let k=0;k<3;k++){let x=0;for(let i=0;i<n;i++)x+=position[(a+i)*3+k];position.push(x/n)}
   for(let i=0;i<n;i++){let x=a+i,y=a+(i+1)%n;if(e)index.push(c,x,y);else index.push(c,y,x)}
  }
  const q={관절:J,position,index,색:C,bind}
  if(fabric)q.fabric=[sw.indexOf(fabric.무늬),fabric.간격,fabric.배색]
  list.push(q);return q
 }
 function lathe(j,c,rows,n=16,bind='',exp=1,fabric=null,warp=null){
  const loops=rows.map(([y,w,d,x=0,z=0],i)=>Array.from({length:n},(_,k)=>{
   const a=tau*k/n,u=pow(sin(a),exp),v=pow(cos(a),exp),p=[x+w*u,y,z+d*v]
   return warp?warp(p,u,v,i):p
  }))
  // Hollow lining. The base and visor wrap the hair instead of closing through the head.
  if(j===2&&rows[0][1]>.075){
   const visor=rows[0][4]>.09
   if(visor)for(const row of loops)for(const p of row)p[2]=.125+(p[2]-.048)*.56
   else{
    const inner=loops.slice().reverse().map(r=>r.map(([x,y,z])=>{
     const u=Math.max(.01,Math.hypot(x,z)),shrink=1-Math.min(.08,.0028/u)
     return [x*shrink,y,z*shrink]
    }))
    let l=loops.concat(inner)
    if(rows.at(-1)[1]<.077){
     // The solid crown terminates well above the forehead.

     for(const p of inner[0])p[1]-=.0014
     const p=hull(j,c,loops,bind,fabric),q=hull(j,c,inner,bind,fabric)
     list.pop()
     const start=loops.length*n
     p.position.splice(start*3,3)
     p.index.splice(p.index.length-n*6,n*3)
     p.index=p.index.map(k=>k>start?k-1:k)
     p.position.push(...q.position.slice(0,-3));p.index.push(...q.index.slice(0,-3*n).map(k=>k+start+1))
     for(let i=0;i<n;i++){
      const a=i,b=(i+1)%n,r=2*start+1-n
      p.index.push(a,r+a,r+b,a,r+b,b)
     }
     return p
    }
    const q=hull(j,c,l,bind,fabric),off=(l.length-1)*n
    q.position.splice(-6);q.index.splice(-6*n)
    for(let a=0;a<n;a++){const b=(a+1)%n;q.index.push(a,a+off,b+off,a,b+off,b)}
    return q
   }
  }
  return hull(j,c,loops,bind,fabric)
 }
 function box(j,c,x,y,z,w,h,d,b='',round=.16,n=12){
  const r=Math.min(h*.24,w*.15)*round
  return lathe(j,c,[[y-h/2,w*.41,d*.45,x,z],[y-h/2+r,w/2,d/2,x,z],[y+h/2-r,w/2,d/2,x,z],[y+h/2,w*.41,d*.45,x,z]],n,b,.38)
 }
 function oval(j,c,x,y,z,w,h,d,b='',n=10){
  return lathe(j,c,[-1.48,-.82,-.29,.29,.82,1.48].map(a=>[y+sin(a)*h,w*cos(a),d*cos(a),x,z]),n,b)
 }
 function cord(j,c,path,r,b='',n=6,flat=1){
  let u
  const loops=path.map((p,i)=>{
   const t=unit(sub(path[Math.min(path.length-1,i+1)],path[Math.max(i-1,0)]))
   if(!u)u=abs(t[2])<.89?[0,0,1]:[1,0,0]
   const v=unit(cross(t,u));u=unit(cross(v,t))
   return Array.from({length:n},(_,k)=>p.map((x,l)=>x+(v[l]*sin(k*tau/n)+u[l]*cos(k*tau/n)*flat)*r))
  })
  return hull(j,c,loops,b)
 }
 return {list,hull,lathe,box,oval,cord}
}
function extras(row,ctx){
 const {list,lathe,box,oval,cord}=tailor(),g=row.desc,k=g.kind,c=ctx.색,t=g.배색,v=mix(c,ink,.27)
 const y=ctx.나이<=6?.064:ctx.나이<=10?.044:g.job?.023:.014,scale=ctx.나이<=10?1+(y-.011)*2.8:1
 if(g.형==='모자'){
  const h=(a,w,d,z=0)=>[a+y,w*scale*(ctx.나이<8?1.071:1.029),d*scale*(ctx.나이<8?1.125:1.056),0,z]
  if(k==='chef'){
   lathe(2,c,[h(1.591,.102,.119),h(1.66,.106,.124),h(1.68,.119,.138),h(1.728,.12,.14),h(1.746,.098,.117)],32,'',1,null,(p,u,v,i)=>{let f=i>1?1+.024*cos(14*Math.atan2(u,v)):1;return [p[0]*f,p[1],p[2]*f]})
   lathe(2,v,[h(1.644,.107,.126),h(1.65,.107,.126)],26)
  }else if(k==='band'){
   lathe(2,c,[h(1.589,.104,.12),h(1.63,.106,.128),h(1.644,.102,.125)],26)
   oval(2,t,.08,1.627,-.083,.028,.016,.022)
  }else if(k==='beret'){
   lathe(2,c,[h(1.61,.1,.118),h(1.632,.117,.128),h(1.669,.13,.14),h(1.705,.105,.11),h(1.729,.017,.018)],24,'',1,null,p=>[p[0]+.024*(p[1]-1.62-y)*9,p[1]-.19*p[0],p[2]])
   oval(2,v,.024,1.73+y,0,.012,.012,.012)
  }else{
   const knit=k==='pom'||k==='knit',uniform=k==='guard'||k==='pilot',sun=k==='sun'||k==='bucket'
   lathe(2,c,[h(1.598,.101,.119),h(1.622,.108,.128),h(1.661,uniform?.119:.1,.125),h(1.69,uniform?.114:.081,uniform?.132:.097),h(knit?1.753:1.723,uniform?.106:.025,uniform?.124:.034)],24)
   lathe(2,knit?v:uniform?ink:c,[h(1.596,.107,.127),h(1.604,.111,.132),h(knit?1.645:1.625,.11,.13)],24)
   if(sun)lathe(2,c,[h(1.565,.161,.183),h(1.573,.163,.185),h(1.607,.107,.128)],28)
   if(!knit&&!sun)lathe(2,uniform?ink:v,[h(1.585,.099,.065,.113),h(1.593,.104,.066,.113)],22,'',.86,null,p=>[p[0],p[1]+.13*(.18-p[2]),p[2]])
   if(k==='pom')oval(2,t,0,1.763+y,0,.036,.035,.036)
   if(uniform)box(2,t,0,1.643,.13,.043,.012,.008)
   if(sun||knit)lathe(2,t,[h(1.612,.112,.134),h(1.62,.112,.134)],24)
  }
 }
 if(k==='muff'){
  lathe(21,c,[[1.329,.119,.126],[1.372,.128,.131],[1.426,.106,.101],[1.447,.093,.092]],22)
  box(1,c,-.035,1.28,.144,.074,.204,.028,'body')
  for(let i of [0,1])box(1,t,-.035,1.202+i*.016,.16,.074,.008,.005,'body')
 }
 if(row.which===5&&ctx.상태!=='팔걸이'){
  const gradeStrap=u=>1.409-(u-.066)*.40
  const back=g.형==='배낭',little=k==='mini'||k==='pouch',x=back?0:.072,z=back?-.175:.164,h=back?1.155:1.014
  if(back){
   for(let s of [-1,1])cord(1,v,[[s*.092,1.04,-.19],[s*.155,1.061,-.037],[s*.117,1.156,.117],[s*.093,1.3,.128],[s*.11,gradeStrap(.11),.056],[s*.111,gradeStrap(.111),-.048],[s*.1,1.306,-.154]],.017,'body',8,.5)
   cord(1,v,[[-.042,1.288,z],[-.028,1.336,z],[.028,1.336,z],[.042,1.288,z]],.009,'body')
  }else cord(1,v,[[-.106,1.338,-.111],[-.102,1.389,-.032],[-.099,1.379,.069],[-.038,1.277,.146],[.034,1.154,.151],[.078,1.055,.166]],.015,'body',8,.36)
  const w=little?.185:back?.257:.214,hh=little?.152:back?.297:.141,d=back?.131:.081,a=back?-1:1
  box(1,c,x,h,z,w,hh,d,'body',.86,18)
  box(1,v,x,h-hh*.18,z+a*d*.49,w*.84,hh*.44,.042,'body',.48)
  box(1,t,x,h-hh*.05,z+a*(d*.5+.023),w*.75,.009,.006,'body')
  if(k==='roll')oval(1,mix(c,t,.35),0,h+.132,z,.136,.043,.064,'body')
  if(k==='school'||k==='mini')for(let s of [-1,1])box(1,t,x+s*w*.25,h+.023,z+a*(d*.5+.021),.025,.055,.014,'body')
 }
 return list
}
// No shell beneath a closed jacket. Its inset, neckline and sleeves share one skinned surface.
// K2. Slope is measured after build and stature are applied. The end is a tangent arc.
// Original hip, hand, shoulder sockets, head and face remain the engine's own data.
const grades={
 guest_21:[110,.8876,25.6],guest_22:[120,.8817,27],guest_23:[139,.8994,32.5],
 guest_24:[139,.8817,31.7],guest_26:[160.9,.8994,36.6],guest_27:[173.6,1,45.4]
}
function shoulder(set,opt={}){
 const m=G.STAFF6_DATA?.models?.[set.person]||G.STAFF6_FAMILY?.models?.[set.person]
 const [cm,w,width]=grades[set.person]||[m?.h||170,m?.W0||1,null]
 const h=opt.stature||cm/170,B=opt.build||w
 const g=set.outer||set.top,thick=g.형==='패딩'?.025:.015
 const d=Math.min(g.두께,thick/Math.max(1,h*B,h))
 const angle=PI*23.5/180,slope=Math.tan(angle),neck=.066
 const base=width?width*.005/(w*cm/170)-.0105:.211
 const edge=base+.50*d,rad=Math.min(.057,(edge-.145)*B*.83),xc=edge*B-rad
 const tangent=(xc+rad*sin(angle))/B,top=1.411+.16*d
 const y=x=>top-(x-neck)*slope*B
 const yc=y(tangent)-rad*cos(angle)
 const arc=t=>[(xc+rad*sin(t))/B,yc+rad*cos(t)]
 return {d,h,B,neck,edge,rad,xc,tangent,yc,top,y,arc,angle,base}
}
// Refit only the cloth vertices of the existing seated infant. Never move the skeleton or skin.
function babyY(x,y,z){
 const a=abs(x),slope=Math.tan(PI*23.5/180),xc=.0665,r=.047
 const t=xc+r*sin(PI*23.5/180),neck=.05,yn=.2685,y0=yn-(t-neck)*slope-r*cos(PI*23.5/180)
 if(a<.039||a>.114||y<.196)return y
 const ref=[[.039,.272],[.046,.272],[.05125,.2676875],[.0775,.2596875],[.096,.245],[.103,.232],[.110,.22],[.114,.201]]
 const j=Math.max(1,ref.findIndex(k=>k[0]>=a)),[l,h]=ref[j-1],[u,v]=ref[j]
 const before=h+(v-h)*(a-l)/(u-l)
 const target=a<t?yn-(a-neck)*slope:y0+Math.sqrt(Math.max(0,r*r-(a-xc)**2))
 const factor=clamp((a-.039)/.011)*clamp((y-.196)/.031)*clamp((.062-abs(z))/.038)
 return y+(target-before)*factor
}

function bodice(T,set,opt){
 const grade=shoulder(set,opt)
 const {lathe,box,cord,oval}=T,g=set.outer||set.top,c=g.색,a=g.배색,inner=set.top.색,d=grade.d
 const job=g.job,summer=set.season==='여름'||set.season==='봄',neck=g.neck,op=g.open,bel=g.belly
 const trim=mix(c,ink,.31),pale=mix(c,white,.52),rib=mix(c,ink,.2)
 const cuff=g.arm||.79,hem=g.hem||.91,bar=g.band||op==='baseball',puff=op==='puff'
 const w0=opt.carrier?.149:.154+d*.75,R=opt.carrier?.11:.112+d*.85
 const belly=y=>bel?.104*Math.exp(-(((y-1.066)/.15)**2)):0
 const scale=y=>1-.078*Math.exp(-(((y-1.088)/.099)**2))+(bel?.13*Math.exp(-(((y-1.024)/.164)**2)):0)
 function row(y,w=w0*scale(y),dep=R,z=-.004){let q=belly(y);return [y,w,dep+q*.5,0,z+q*.5]}
 const lower=hem+(bar?.028:.012)
 let rows=[row(hem,w0*(bar?1.016:1.072),R*1.008),row(lower,w0*1.044,R)]
 if(puff){
  const m=Math.max(4,Math.round((1.339-lower)/.082)),s=(1.339-lower)/m
  for(let j=0;j<m;j++)for(let f of [.19,.53,.84,1]){
   const y=lower+(j+f)*s,r=sin(f*PI)*.011
   rows.push(row(y,w0*(.94+Math.max(0,1-y)*.34)+r,R-.004+r))
  }
 }else for(let y of [.884,.921,.952,1.005,1.063,1.125,1.18,1.236,1.296,1.332])if(y>lower+.004)rows.push(row(y,Math.max(w0*scale(y),y>1.2?w0*1.035:0),R*(y>1.2?1.048:1)))
 for(const u of [.163,.155,.145,.135,.125,.115,.105,.095,.086,.076,grade.neck]){
  const y=grade.y(u)
  if(y>rows.at(-1)[0]+.001)rows.push(row(y,u,.053+(R*.873-.053)*(u-grade.neck)/(.163-grade.neck)))
 }
 const exp=.85,front=(x,y,e=.005)=>{
  const i=rows.findIndex(r=>r[0]>=y),v=rows[i<0?rows.length-1:i],u=rows[Math.max(0,(i<0?rows.length-1:i)-1)]
  const t=clamp((y-u[0])/(v[0]-u[0]||1)),l=k=>u[k]+t*(v[k]-u[k])
  return l(4)+l(2)*Math.pow(Math.max(.012,1-(abs(x)/l(1))**(2/exp)),exp/2)+e
 }
 const pt=(x,y,e)=>[x,y,front(x,y,e)]
 const strip=(col,ps,r=.005,e=.006,flat=.57)=>cord(1,col,ps.map(p=>pt(...p,e)),r,'body',8,flat)
 function panel(col,x0,x1,y0,y1,off=.004){
  const n=6,Q=[]
  const ys=[y0,...rows.map(r=>r[0]).filter(y=>y>y0+.003&&y<y1-.003),y1]
  for(let y of ys){
   let h=typeof x0==='function'?x0(y):x0,l=typeof x1==='function'?x1(y):x1
   const ring=[]
   for(let k=0;k<=n;k++)ring.push(pt(h+(l-h)*k/n,y,off))
   for(let k=n;k>=0;k--)ring.push(pt(h+(l-h)*k/n,y,off-.004))
   Q.push(ring)
  }
  T.hull(1,col,Q,'body')
 }
 const button=(x,y,C=a,r=.008)=>oval(1,C,x,y,front(x,y,.011),r,r,.005,'body',8)
 lathe(1,c,rows,32,'body',exp,g.yoke?null:g).k2='torso'
 if(g.yoke)lathe(1,c,[row(1.228,.16,R*1.07),row(1.299,.163,R*1.069),row(1.333,.161,R*1.062)],28,'body',exp,g)
 if(bar)lathe(1,rib,[row(hem-.004,w0*1.015,R*1.008),row(lower,w0*1.049,R*1.013)],24,'body',exp)
 if(bel){lathe(1,trim,[row(1.207,w0*1.06,R*1.07),row(1.231,w0*1.055,R*1.066)],24,'body',exp);for(let s of [-1,1])oval(1,a,-.063+s*.014,1.218,front(-.065,1.216,.018),.019,.012,.009,'body')}
 for(let s of [-1,1]){
  const j=s<0?9:12,x=.169*s,b='arm',ar=.042+d*.45
  const sr=(y,k=1,o=0,z=0)=>[y,ar*k,(ar+.006)*k,x+o*s,-.004+z]
  const sh=g.raglan?a:op==='baseball'?a:job&&summer&&['valet','care','ship','info'].includes(job)?g.light:c
  let sl=[sr(cuff,.864),sr(cuff+.019,.952)]
  if(puff){
   for(let i=0;i<6;i++)for(let f of [.16,.51,.87,1])sl.push(sr(cuff+.02+(i+f)*(1.308-cuff-.02)/6,1+.15*sin(f*PI)))
  }else for(let y of [.868,.936,.966,.991,1.015,1.036,1.057,1.08,1.106,1.169,1.223,1.277,1.314])if(y>cuff+.022)sl.push(sr(y,g.puff?1.25:1+(y-1)*.18))
  // A section through the outer meridian. Curved to a vertical tangent before the arm.
  const tip=grade.edge, stop=grade.yc,start=Math.min(1.255,stop-.031)
  sl=sl.filter(r=>r[0]<start)
  const full=tip-.169
  sl.push([start,full*.977,ar+.008,x,-.004])
  const sections=[]
  for(let i=0;i<=9;i++){
   const t=PI*.5+(grade.angle-PI*.5)*i/9,[u,y]=grade.arc(t)
   const w=(u-.169)*.49+full*.51
   sl.push([y,w,(ar+.009)*(1-.15*i/9),s*(u-w),-.004])
   sections.push([u,y])
  }
  for(let i=1;i<=7;i++){
   const a=i/7,u=grade.tangent+(.106-grade.tangent)*a
   const w=(sl.at(-1)[1]*(1-a*.22))*(1-.19*a)
   const y=grade.y(u)
   sl.push([y,w,(ar+.008)*(.85-.58*a),s*(u-w),-.004])
   sections.push([u,y])
  }
  const cloth=lathe(j,sh,sl,20,b,1,g.raglan||job||op==='baseball'?null:g)
  cloth.k2='sleeve'
  lathe(j,job==='guard'||op==='baseball'||neck==='polo'||g.band?a:mix(sh,ink,.175),[sr(cuff-.004,.908),sr(cuff+.011,.99),sr(cuff+.027,1.034)],16,b)
  if(cuff>.842){
   // The summer forearm is a continuation of the original wrist, with the body's own skin swatch.
   lathe(j,opt.skin,[sr(.771,.52,-.002),sr(.79,.594),sr(.839,.67),sr(.952,.812),sr(1.003,.826),sr(1.036,.78),sr(1.075,.79),sr(1.135,.824),sr(1.2,.831)].filter((r,i)=>i<3||r[0]<cuff+.081),16,b)
  }
  if(job==='ship'||job==='guard'){
   lathe(j,job==='ship'?0xe8e7cd:a,[sr(1.182,1.073),sr(1.211,1.073)],16,b)
   if(job==='guard')cord(1,ink,[[s*.079,grade.y(.079)+.001,.003],[s*.122,grade.y(.122)+.001,.003],[s*.156,grade.y(.156)+.001,.003]],.007,'body',8,3)
  }
 }
 const bandcol=neck==='polo'||neck==='camp'?job?trim:a:neck==='v'&&!job?inner:rib
 lathe(21,bandcol,[[1.378,.089,.079],[1.403,.086,.074],['zip','high','chef','hood'].includes(neck)?[1.453,.076,.069]:[1.421,.071,.065]],22,'neck')
 if(neck==='hood')oval(1,trim,0,1.341,-.107,.147,.111,.078,'body',18)
 if(['v','camp','lapel','polo','sail','round','petal'].includes(neck)){
  let lap=neck==='lapel'||neck==='v'||neck==='sail',end=lap?1.217:1.308
  if(lap)panel(job?white:inner,y=>-.003-(y-end)*.365,y=>.003+(y-end)*.365,end,1.396)
  for(let s of [-1,1]){
   if(neck==='petal'||neck==='round')oval(1,a,s*.04,1.365,.079,.046,.032,.022,'body')
   else if(lap)strip(job==='info'?a:neck==='sail'?a:trim,[[.072*s,1.384],[s*.081,1.355],[s*.055,1.331],[s*.066,1.32],[s*.012,1.231],[0,end]],.014,.009)
   else strip(bandcol,[[s*.066,1.396],[s*.059,1.365],[s*.041,1.325],[s*.021,1.36],[s*.004,1.375]],.015,.008)
  }
 }
 if(op==='scarf'){
  for(let s of [-1,1])strip(a,[[.056*s,1.387],[-.021,1.351],[-.028+s*.022,1.295]],.017,.02)
  button(-.021,1.347,milk,.013)
 }
 const start=Math.max(hem+.037,g.half?1.219:0),end=neck==='lapel'||neck==='v'?1.201:1.347
 if(op||g.placket||g.half){
  let z=['zip','puff','fleece','safety'].includes(op)||g.half
  let stop=!op&&g.placket===3?1.217:start
  if(op!=='apron'&&op!=='chef'){
   panel(z?mix(ink,c,.27):trim,-.008,.008,stop,end,.006)
   if(z){strip(milk,rows.filter(r=>r[0]>stop&&r[0]<end).map(r=>[0,r[0]]).concat([[0,end],[0,end+.008]]),.002,.011);box(1,a,.003,end-.022,front(0,end-.022,.014),.012,.039,.009,'body')}
   else if(op==='toggle')for(let y of [1.03,1.159,1.286]){strip(ink,[[-.06,y],[0,y],[.06,y]],.006,.01);oval(1,a,0,y,front(0,y,.016),.034,.009,.009,'body')}
   else for(let x of op==='double'?[-.048,.048]:[0])for(let j=0;j<(g.placket||4);j++)button(x,stop+.016+(end-stop-.028)*j/((g.placket||4)-1),job?a:op?mix(a,ink,.27):milk)
  }
 }
 if(op==='chef'){
  panel(mix(c,ink,.08),-.061,.061,hem+.02,1.356)
  strip(a,[[-.063,hem+.025],[-.063,1.15],[-.063,1.316],[.039,1.38]],.004,.012)
  for(let s of [-1,1])for(let j=0;j<5;j++)button(s*.048,.987+j*.08,0x493d32)
 }
 if(op==='safety'){
  for(let s of [-1,1]){panel(a,s<0?-.116:.074,s<0?-.074:.116,hem+.07,1.354,.008);panel(0xdfe2d4,s<0?-.106:.084,s<0?-.084:.106,hem+.07,1.354,.012)}
  for(let y of [1.034,1.091])lathe(1,y<1.08?a:0xe8e4d8,[row(y,w0*.977,R+.006),row(y+.026,w0*.977,R+.006)],24,'body',exp)
 }
 if(op==='apron'){
  panel(trim,-.122,.122,hem+.008,1.231,.009)
  for(let s of [-1,1])strip(trim,[[s*.1,1.201],[s*.09,1.294],[s*.109,1.361]],.023,.011)
  panel(a,-.127,.127,1.106,1.121,.016)
 }
 if(job&&job!=='chef'){
  panel(white,.042,.109,1.239,1.27,.019)
  panel(a,.047,.056,1.244,1.267,.024);panel(ink,.061,.101,1.25,1.256,.024)
 }
 if(g.pocket===1||op==='truck'||op==='guard'||op==='field')for(let s of g.pocket===1?[1]:[-1,1]){
  let x=.079*s;panel(trim,x-.037,x+.037,1.142,1.226,.007);panel(job?ink:pale,x-.038,x+.038,1.207,1.226,.012)
 }
 if(g.pocket===3||op==='apron')panel(rib,-.096,.096,hem+.031,1.072,.017)
 else if(op&&op!=='chef')for(let s of [-1,1])strip(trim,[[s*.104,hem+.142],[s*.092,hem+.111],[s*.067,hem+.058]],.009,.012)
}
function lower(T,set,opt){
 const {lathe,box,cord,oval}=T,g=set.bottom,F=set.shoes,c=g.색,f=F.색,a=g.배색,r=F.배색
 const end=Math.max(g.end,F.rise-.015),b=g.cuff,sole=['loafer','strap','hike'].includes(F.shoe)?mix(f,ink,.58):0xe9e5da
 // One continuous trouser mesh. Above the inseam both leg loops share a single waistband.
 const pants={관절:0,position:[],index:[],색:c,bind:'tailored',fabric:[sw.indexOf(g.무늬),g.간격,g.배색]}
 const vertex=(...p)=>{pants.position.push(...p);return pants.position.length/3-1}
 const join=(a,b,rev=false)=>{
  for(let i=0;i<a.length;i++){
   const u=(i+1)%a.length
   if(rev)pants.index.push(a[i],b[u],a[u],a[i],b[i],b[u])
   else pants.index.push(a[i],a[u],b[u],a[i],b[u],b[i])
  }
 }
 const cap=(ring,x,y,z,reverse)=>{
  const a=vertex(x,y,z)
  ring.forEach((k,i)=>{const t=ring[(i+1)%ring.length];pants.index.push(...(reverse?[a,t,k]:[a,k,t]))})
 }
 let upper=[]
 for(let y of [.789,.822,.87,.901,.934]){
  const w=y<.8?.156:y<.9?.153:.143,d=y<.8?.091:y<.9?.097:.088
  const a=Array.from({length:32},(_,i)=>{
   let z=i*PI/16,u=pow(sin(z),.878),v=pow(cos(z),.878)
   return vertex(w*u,y-(y===.789?.009*(1-abs(u)):0),d*v-.004)
  })
  if(upper.length)join(upper.at(-1),a)
  upper.push(a)
 }
 cap(upper.at(-1),0,.934,-.004,false)
 const center=[-.048,-.004,.04].map(z=>vertex(0,.762,z))
 T.list.push(pants)
 for(let s of [-1,1]){
  const j=s<0?3:6,x=.086*s,J=j+2,l='leg',boot=F.rise>.13
  const row=(y,w,z=0,d=1.13)=>[y,w,w*d,x,z]
  const profile=[row(end,b),row(end+.023,b*1.012)]
  for(let y of [.153,.194,.235,.318,.398,.421,.443,.468,.493,.518,.544,.564,.634,.702,.758,.799,.832,.858,.895,.913])if(y>end+.026){
   const w=y>.87?.058:y>.81?.067:y<.421?b*(1+.11*sin((y-.132)*11)):y<.565?Math.max(b,.061):Math.max(.059+(y-.564)*.067,b)
   profile.push(row(y,w,y>.7?-.004:.002,1.16))
  }
  let prev
  for(const [y,w,d,xx,z] of profile.filter(q=>q[0]<.785)){
   const ring=Array.from({length:20},(_,i)=>{
    const angle=(-.355+i*.10)*PI
    return vertex(xx+s*w*pow(sin(angle),.888),y,z+d*pow(cos(angle),.888))
   })
   if(prev)join(prev,ring,s<0)
   else cap(ring,x,y,z,s>0)
   prev=ring
  }
  const ring=Array.from({length:17},(_,i)=>upper[0][(32+s*i)%32]).concat(center)
  join(prev,ring,s<0)

  if(['turn','jog','snow','short','bib'].includes(g.leg))lathe(j,mix(c,white,g.leg==='turn'?.27:.095),[row(end-.005,b*1.04),row(end+.035,b*1.079)],18,l,.885)
  if(g.leg==='cargo'){
   box(j,mix(c,ink,.14),x+s*.069,.682,0,.024,.123,.119,l)
   box(j,mix(c,milk,.18),x+s*.077,.728,0,.021,.031,.126,l)
  }
  if(g.leg==='line'||g.leg==='crease'){
   const path=profile.filter(q=>q[0]<.77).map(([y,w,d,xx,z])=>g.leg==='line'?[xx+s*w,y,z]:[xx,y,z+d])
   cord(j,g.leg==='line'?a:mix(c,ink,.28),path,g.leg==='line'?.007:.0025,l)
  }
  if(g.leg==='bib'&&!set.outer){
   const band=[[s*.074,.908,.107],[s*.068,1.115,.121],[s*.102,1.301,.102],[s*.116,1.38,.051],[s*.108,1.365,-.088],[s*.068,.911,-.121]]
   cord(1,c,band,.02,'body',8,.52);oval(1,brass,s*.074,1.105,.136,.01,.01,.005,'body')
  }
  if(end>F.rise-.002){
   let trim=Math.min(.225,end+.008)
   if(end>.273)lathe(j,opt.skin,[row(.155,.041),row(.25,.044),row(.325,.052),row(.41,.049),row(.492,.049),row(.56,.051)].filter(q=>q[0]<=end+.08),16,l)
   lathe(j,white,[row(.073,.036),row(.101,.038),row(Math.max(.108,trim),.04)],16,l)
   if(trim>.138)lathe(j,r,[row(trim-.024,.04),row(trim-.014,.041)],16,l)
  }
  const rise=F.rise, form=F.shoe,wide=form==='runner'?.064:.06,front=.055,seg=20
  const shoe=(y,w,d,z=front)=>[y,w,d,x,z]
  lathe(J,sole,[shoe(.001,wide*.94,.124),shoe(.011,wide,.132),shoe(.026,wide,.131),shoe(.032,wide*.95,.13)],seg,'',.75)
  lathe(J,f,[shoe(.029,wide*.982,.131),shoe(.049,wide*.966,.127),shoe(.067,wide*.91,.119,.049),shoe(.081,wide*.872,.086,.024),shoe(.096,wide*.846,.066,.001)],seg,'',.77)
  if(boot){
   lathe(j+1,f,[row(.08,.058,0,1.18),row(.11,.056),row(rise-.014,Math.max(b,.054)+.006),row(rise,Math.max(b,.054)+.009)],18,'shin')
   lathe(j+1,form==='fur'?milk:r,[row(rise-.023,Math.max(b,.054)+.011),row(rise+.003,Math.max(b,.054)+.012)],18,'shin')
  }
  if(form==='toe'||form==='runner')oval(J,r,x,.052,.146,.052,.022,.043)
  if(form==='loafer'||form==='strap'||form==='slip')box(J,r,x,.081,.072,.09,form==='slip'?.007:.012,.023)
  if(['velcro','lace','snow','high','runner','hike'].includes(form)){
   for(let i=0;i<(form==='velcro'?2:4);i++){
    const z=.048+.018*i,y=.099-.0055*i
    cord(J,r,[[x-.039,y-.012,z],[x,y,z+.005],[x+.039,y-.012,z]],form==='velcro'?.008:.0035)
   }
   if(form==='runner'||form==='high')for(let m of [0,.026])cord(J,r,[[x+s*.057,.037,.082+m],[x+s*.054,.067,.039+m]],.005)
  }
 }
 if(g.leg==='bib'&&!set.outer)box(1,c,0,1.01,.12,.17,.22,.029,'body')
}
function resolve(spec={}){
 const season=spec.season||W.season(),i=S.indexOf(season),age=spec.age??(spec.job?32:({b:1,e:70,p:31,a:35,c:8}[spec.group]??8)),seed=spec.id??1,job=spec.job,who=spec.job?'u':spec.group||(age<=1?'b':age<=18?'c':age>=60?'e':'a')
 if(i<0)throw Error('계절')
 if((who==='c'||who==='b')&&spec.guardian==null)throw Error('어린이에게 보호자 번호가 필요합니다')
 const choose=(a,k)=>a[W.hash(seed+'/'+k)%a.length]
 let keys=[],person=spec.body
 if(job){
  if(!jobs[job])throw Error('직종 '+job)
  let b=job+(i<2?1:3)
  keys=[b+'T',b+'P',i>=2?b+'O':null,b+'S',job+'H',null,index[job+'Hat']?job+'Hat':null]
  person=person||jobs[job].base
 }else if(who==='b'){
  keys=['baby'+i,'bLeg'+i,i===3?'bWrap':null,'bootie'+i,'bHair'];person='baby'
 }else if(who==='c'){
  const p=spec.pick||[],group=age<=8?'t':'y'
  for(let n=0;n<7;n++){
   let options=ledger.filter(row=>row.which===n&&[group,'c'].includes(row.who)&&row.계절.includes(season)&&age>=row.item.나이[0]&&age<=row.item.나이[1])
   if(n===2&&i===1||n===5&&W.hash('bag'+seed)%3===1||n===6&&W.hash('cap'+seed)%2)options=[]
   keys.push(n in p?p[n]:choose(options,'item'+n)?.key)
  }
  if(!p[4]){
   const sex=spec.sex||choose(['M','F'],'profile')
   const face=age<=6?'h21':age<=8?'h22':age<=12?(sex==='M'?'h23':choose(['h24','h11'],'face')):(sex==='M'?choose(['h2','h12'],'face'):'h3')
   const existing=person&&Object.values(index).find(o=>o.which===4&&o.desc.원형===person)
   keys[4]=existing?.key||face
  }
  person=person||index[keys[4]].desc.원형
 }else{
  let ref=who==='e'?choose(['h6','h7','h16','h20'],'elder'):who==='p'?'h26':spec.sex==='M'?'h27':'aHair'
  keys=[who+'T'+i,who+'P',i===1?null:who+'O'+i,who+(i===3?'B':'S'),ref]
  person=person||index[ref].desc.원형
 }
 const out={seed,season,age,person,job,who,guardian:spec.guardian,carrier:!!spec.carrier,unit:spec.unit,ids:[]}
 keys.forEach((key,j)=>{
  if(!key)return
  const row=index[key]
  if(!row||row.which!==j||!row.계절.includes(season))throw Error('K34 '+season+' '+key)
  const 색=spec.colors?.[j]??choose(row.색,'dye'+j)
  const form=W.shape(row.id,{seed,나이:age,계절:season,색,상태:spec.state||'착용'})
  out[['top','bottom','outer','shoes','hair','bag','hat'][j]]=form
  out.ids.push(row.id)
 })
 return out
}
function cut(set,opt={}){
 const T=tailor()
 if(set.who==='b')return []
 const opts={skin:0xd9ab8d,carrier:set.carrier,...opt}
 bodice(T,set,opts);lower(T,set,opts)
 if(set.person==='guest_21'&&!set.hat){
  const h=set.hair.색
  T.lathe(2,h,[[1.638,.124,.149,0,.012],[1.681,.119,.128,0,.012],[1.709,.105,.114,0,.009],[1.737,.079,.086,0,.004],[1.755,.032,.035,0,.004]],24)
 }
 if(set.bag&&!set.carrier)T.list.push(...set.bag.parts)
 if(set.hat)for(const p of set.hat.parts){
  if(p.관절===2&&['guest_21','guest_22'].includes(set.person)){
   const f=set.person==='guest_21'?1.063:1.032
   T.list.push({...p,position:p.position.map((v,i)=>i%3===1?v+.004:v*f)})
  }else T.list.push(p)
 }
 return T.list
}
// Resolve a complete family/staff list once, before animation starts.
// Fixed source faces stay on their own rig. Staff take turns through available originals.
const variants=['brand','security','desk','guest_12','guest_01','guest_02','guest_03','guest_27','clean','guest_26','tech','guest_07','guest_06','guest_20','office','cinema','guest_04','guest_05']
function signature(q){
 return [q.person,q.unit||'',q.carrier?1:0,...['top','bottom','outer','shoes','hair','bag','hat'].map(k=>{
  const p=q[k];return !p?'-':(k==='hair'?q.person:p.id)+'#'+p.색
 })].join('/')
}
function roster(specs,season=W.season()){
 const people=new Map(),used=new Set(),byJob={},out=new Map()
 for(const spec of specs){
  if(spec.id==null||people.has(spec.id))throw Error('고유 사람 번호 필요')
  people.set(spec.id,spec)
 }
 for(const spec of [...specs].sort((a,b)=>String(a.id)<String(b.id)?-1:1)){
  const minor=spec.group==='b'||spec.group==='c'||(spec.age??20)<19&&!spec.job
  if(minor){
   const adult=people.get(spec.guardian)
   if(!adult||adult===spec||adult.group==='b'||adult.group==='c'||(adult.age??0)<19)throw Error('같은 명단에 성인 보호자 필요 '+spec.id)
  }
  let body=spec.body
  if(!body&&spec.job){
   const pool=[...new Set([jobs[spec.job].base,...variants])],n=byJob[spec.job]||0
   body=pool[n%pool.length];byJob[spec.job]=n+1
  }
  if(!body&&spec.group==='p')body=chooseBody(['guest_26','guest_01','guest_03','guest_05'],spec.id)
  if(!body&&spec.age>=60)body=chooseBody(spec.sex==='F'?['guest_06','guest_17']:spec.sex==='M'?['guest_16','guest_07','guest_20']:['guest_06','guest_07','guest_16','guest_20'],spec.id)
  const look=resolve({...spec,body,season})
  const hair=look.hair.색
  let key=signature(look)
  for(let attempt=1;used.has(key)&&attempt<8192;attempt++){
   const h=W.hash([spec.id,attempt].join('.'))
   if(look.who==='b'){
    look.top.색=mix(look.top.색,h&0xffffff,.075)
   }else{
    const shade=rgb(hair).map((v,i)=>clamp(v+((h>>>(i*8))%25)-12,9,204))
    look.hair.색=shade.reduce((a,b)=>a*256+b,0)
   }
   key=signature(look)
  }
  if(used.has(key))throw Error('외양 조합 소진 '+spec.id)
  used.add(key);out.set(spec.id,look)
 }
 return out
}
function chooseBody(list,id){return list[W.hash(String(id)+'-body')%list.length]}

const counts=parts=>parts.reduce((n,p)=>n+p.index.length/3,0)
G.ANS_WEAR34_K={version:34,revision:2,shoulder,babyY,roster,signature,ledger,index,jobs,resolve,cut,counts,tailor,mix,slot}
})(typeof window==='undefined'?globalThis:window)

;
/* wardrobe34-collections.js */
/* AN’S 34.1 · 선택 연결. 여자 W · 남자 M(B판 이후) · 가족/제복 K 원본 파일은 각 담당 배포본을 함께 읽는다.
   상품 명부에는 가벼운 사양만 남기고, 실제로 그릴 때만 제작자의 재단 함수를 호출한다. */
;(function(G,W){
'use strict'
const jobs={brand:'shop',desk:'info',security:'guard',clean:'care',cook:'chef',valet:'valet',parking:'ship'}
const cols={T:'윗옷',B:'아래',O:'겉옷',S:'신발',G:'가방',H:'머리',A:'소품'}
const km={top:'윗옷',bottom:'아래',outer:'겉옷',shoes:'신발',hair:'머리',bag:'가방',hat:'소품'}
const loose=o=>o?{...o,parts:[]}:null
function partner(p,n){
 const A=G.ANS_WEAR34_W,B=G.ANS_WEAR34_M,K=G.ANS_WEAR34_K
 if(p.커플룩||p.아기)return
 const k=p.seed+'.'+n,age=p.나이,s=p.계절
 // 원래 직종이 지정된 제복만 적용한다. 다른 직종은 원형을 그대로 쓴다.
 if(p.직원||p.아이){
  if(!K||p.직원&&!jobs[p.제복]||p.아이&&(age<2||age>18))return
  const detail={id:k,age,season:s,body:p.얼굴,job:jobs[p.제복],group:p.아이?'c':'u',guardian:p.보호자}
  if(p.아이&&detail.guardian==null)return
  const d=K.resolve(detail)
  if(!d.top||!d.bottom||!d.shoes)return
  const hair=p.머리,shoe=p.신발
  for(let [j,l] of Object.entries(km))p[l]=loose(d[j])
  p.머리=hair
  if(p.아이&&p.소품?.형==='모자'&&['guest_21','guest_23'].includes(hair.원형))p.소품=null
  if(p.직원){p.신발.색=shoe.색;p.신발.배색=shoe.배색}
  p.상태='착용';p.맞춤='K';p.세트=detail
  return
 }
 if(age<20||age>79)return
 const female=p.누구==='여'
 if(female?!A?.choose:!B?.assemble)return
 const lookup=female?A.spec:B.lookup,items={}
 if(female){
  const outfit=A.choose(k,age,s)
  for(let [key,slot] of Object.entries(cols)){
   const i=outfit[key]
   if(!i)continue
   const o=lookup.get(i.id)
   items[slot]={...i,칸:slot,형:o.kind,무늬:o.pattern,간격:o.step/1000,두께:o.thick/1000,배색:o.accent,원형:o.base?'guest_'+o.base:undefined,parts:[]}
  }
 }else{
  const outfit=B.wardrobe({season:s,reserve:false}).guest(k,age,p.얼굴)
  for(let item of outfit.articles){
   const q=lookup[item.key]
   items[item.slot]={id:item.id,색:item.color,칸:item.slot,...B.meta(q),parts:[]}
  }
 }
 const choices=W.find({칸:'머리',누구:p.누구,나이:age,계절:s}).filter(o=>o.id.startsWith(female?'W34_H':'wm34_H')&&o.계절.length===4)
 if(!choices.length||!items.윗옷||!items.아래||!items.신발)return
 const h=choices[W.hash(p.seed+' haircut')%choices.length],x=female?lookup.get(h.id):lookup[h.id.slice(-3)]
 items.머리={id:h.id,칸:'머리',형:x.kind||'기본',원형:(female?x.base&&'guest_'+x.base:B.meta(x).원형)||p.얼굴,색:p.머리.색,parts:[]}
 for(let key of W.slots)p[key]=items[key]||null
 if(!p.겉옷)p.상태='착용'
 if(p.상태==='팔걸이')p.가방=null
 p.맞춤=female?'W':'M'
}
function fabric(p){
 const A=G.ANS_WEAR34_W,B=G.ANS_WEAR34_M,K=G.ANS_WEAR34_K
 if(p.맞춤==='K'){
   const d=K.resolve(p.세트)
   for(let [j,k] of Object.entries(km))if(d[j]&&p[k]){
    d[j].색=p[k].색
    if(j==='shoes')d[j].배색=p[k].배색
   }
   if(!p.소품)d.hat=null
   else if(p.아이&&d.hat?.형==='모자')for(const part of d.hat.parts){
     if(part.관절===2)for(let j=1;j<part.position.length;j+=3)part.position[j]+=.022
   }
   return K.cut(d)
 }
 let L={id:p.seed,나이:p.나이,계절:p.계절,articles:[],age:p.나이,sex:p.누구,base:p.얼굴,season:p.계절}
 for(let [key,k] of Object.entries(cols)){
  if(!p[k]||key==='O'&&p.상태==='팔걸이')continue
  L[key]={id:p[k].id,색:p[k].색,상태:key==='O'?p.상태:'착용'}
  L.articles.push({id:p[k].id,key:p[k].id.slice(-3),slot:k,color:p[k].색})
 }
 if(p.맞춤==='W')return A.ensemble(L).map(({g,s})=>({
   관절:0,position:g.P.map(v=>v*.001),index:g.I,color:g.C.map(v=>Math.min(1,Math.max(0,v/263))**2.2),
   blend34:g.J,seat34:g.D.map(v=>v*.001),rough34:g.R,pattern:W.patterns.indexOf(s.pattern),pitch:s.step
 }))
 return B.assemble(L).map(v=>{
   const color=new Float32Array(v.color.length*3)
   for(let j=0;j<v.color.length;j++)for(let i=0;i<3;i++)color[j*3+i]=((v.color[j]>>(16-i*8)&255)/260)**2.2
   return {관절:0,position:v.position,index:v.index,color,skinIndex:v.joint,skinWeight:v.weight,cls:v.cls,seat:v.seat}
 })
}
W.partner=partner;W.fabric=fabric
})(window,window.ANS_WARDROBE)

;/* AN'S · crowdperf34 · ci/19 · THREE r147 / wardrobe34.1
   Exact sample rejection, one shared dictionary of vertices, full resolution at all times.
   A flag set to false or 0 selects the original wardrobe on the next paint. */
;(function(G,W){
'use strict'
if(!W||W.version!==34)throw Error('옷장 34 먼저 로드')
if(G.ANS_Crowd34)return
const on=()=>G.ANS_CROWDPERF34!==false&&G.ANS_CROWDPERF34!==0
const K=Symbol('34')
function bind(e){
 if(!e?.batch||e[K])return e
 e[K]=true
 const batch=e.batch,paint=e.paint
 e.paint=function(renderer,camera,...other){
  const m=batch.perf34
  if(!m)return paint.call(this,renderer,camera,...other)
  m.context=on()?{renderer,camera}:null
  try{return paint.call(this,renderer,camera,...other)}finally{m.context=null}
 }
 return e
}
// Clothes are stored once. Row numbers can change while the camera pans.
// Positions, compressed normals, bone weights and triangle order are never resampled.
const attributes=['aP','aD','aN','aC','aW','aM','aJ','aT','aS']
function vat(o){
 const {T,batch,meshData,customBlock,vs,fs,slot,uniforms34:U}=o
 const cache=new Map(),pending=[],seen=[],sizes=[]
 let g,draw,cap=0,limit=0,used=0,links=0,base=0,last=0,tick=0
 const size=(n,q)=>Math.ceil(n/q)*q
 const table=new Float32Array(4*batch.cap)
 const lookup=new T.DataTexture(table,batch.cap,1,T.RGBAFormat,T.FloatType)
 lookup.needsUpdate=true
 const mat=new T.ShaderMaterial({vertexShader:vs.replace(/RR=texelFetch\(rowT,.*?\.x;/,'RR=texelFetch(wardRow,ivec2(int(iR+.5),0),0).x;')
  .replace('attribute float iR;','uniform highp sampler2D wardRow;\nattribute float iR;'),
  fragmentShader:fs,uniforms:{...U,wardRow:{value:lookup}},defines:{PACK:1,NEAR:1,TWO:1},side:T.DoubleSide,toneMapped:false})
 function shape(p){
  let parts=p.맞춤?W.fabric(p):[]
  if(!p.맞춤)for(const name of W.slots)if(p[name]?.parts?.length)parts.push(...p[name].parts)
  if(!parts.length)return {p,n:0,count:0}
  const t=customBlock(T,parts,slot),n=t.attributes.aP.count
  const src=t.index.array,ix=n<65536?new Uint16Array(src):src
  return {p,n,count:ix.length,ix,tmp:t,work:null}
 }
 function plan(actors){
  ++tick;pending.length=0;seen.length=0
  let nv=0,ni=0,active=0
  for(let i=0;i<actors.length;i++){
    let p=actors[i],a=cache.get(p)
    if(!a){
      a=shape(p);cache.set(p,a)
      if(a.n){pending.push(a);nv+=a.n;ni+=a.count}
    }
    a.used=tick
    if(!a.n)continue
    seen.push(a);a.row=i;active+=a.count
  }
  if(!active){if(draw)draw.visible=false;return}
  if(!g||used+nv>cap||links+ni>limit||last+pending.length>batch.cap){
    // Remove absent garments only on a capacity miss. A camera move cannot rebuild a body.
    nv=ni=0
    for(const [p,a] of cache){
      if(a.used!==tick){cache.delete(p);continue}
      nv+=a.n;ni+=a.count
    }
    const ncap=Math.max(cap,size(nv,8192)),nl=Math.max(limit,size(ni,49152))
    const growing=ncap>cap||nl>limit
    const fresh=growing?meshData(T,ncap,nl):g
    if(growing){
      fresh.setAttribute('iR',new T.BufferAttribute(new Uint16Array(ncap),1))
      fresh.setAttribute('position',fresh.attributes.aP)
      fresh.index.setUsage(T.DynamicDrawUsage)
      if(!draw){
       draw=new T.Mesh(fresh,mat);draw.renderOrder=1;draw.name='AN’S · 군중34 옷';draw.frustumCulled=false;batch.mesh.add(draw)
      }else{draw.geometry=fresh;g.dispose()}
    }
    pending.length=0
    for(let a of cache.values())if(a.n)pending.push(a)
    used=links=last=0
    cap=ncap;limit=nl
    write(fresh,pending,g);g=fresh
  }else if(pending.length)write(g,pending,g)
  draw.visible=true
  let changed=false
  for(let a of seen)if(table[4*a.i]!==a.row){table[4*a.i]=a.row;changed=true}
  if(changed)lookup.needsUpdate=true
 }
 function write(dst,list,old){
  let low=used
  // Map iteration follows insertion order, so in-place compaction always moves data to the left.
  for(const a of list){
   const src=a.tmp||old,from=a.tmp?0:a.v
   for(const id of attributes){
     const target=dst.attributes[id],fromArray=src.attributes[id].array,k=target.itemSize
     target.array.set(fromArray.subarray(from*k,(from+a.n)*k),used*k)
   }
   a.v=used;a.i=last++;a.tmp=null
   dst.attributes.iR.array.fill(a.i,used,used+a.n)
   used+=a.n;links+=a.count
  }
  for(const id of [...attributes,'iR']){
    const x=dst.attributes[id];x.updateRange.offset=low*x.itemSize
    x.updateRange.count=(used-low)*x.itemSize;x.needsUpdate=true
  }
  sizes.length=0
 }
 function update(actors,project,count){
  plan(actors)
  if(!seen.length)return 0
  const out=g.index.array
  let k=0,change=seen.length!==sizes.length||!!project||!!base
  for(let j=0;j<seen.length;j++){
   const a=seen[j],ix=a.ix
   if(sizes[j]!==a.i)change=true
   sizes[j]=a.i
   if(project){
     if(!a.work)a.work=segments(g,ix,0,a.count,a.v,true)
     k=project.clip(a.work,a.row,ix,a.v,out,k)
   }else if(change){
     const v=a.v
     for(let i=0;i<ix.length;i++)out[k++]=ix[i]+v
   }else k+=ix.length
  }
  base=!!project;sizes.length=seen.length
  if(change&&k){g.index.updateRange.offset=0;g.index.updateRange.count=k;g.index.needsUpdate=true}
  g.setDrawRange(0,k);draw.visible=!!k
  count.costume=k/3
  count.retained=cache.size;count.vertices=used
  return k/3
 }
 function hide(){if(draw)draw.visible=false}
 function release(){
  if(draw)draw.removeFromParent();g?.dispose();lookup.dispose();mat.dispose();cache.clear()
 }
 return {update,hide,release}
}
// A run is always part of the source index order. Never move vertices, change normals
// or retriangulate a surface. Reject a whole run only if a conservative envelope is empty.
const STRIDE=12, RUN=48
function segments(g,ix,first,n,offset,extra){
 const A=g.attributes,V=A.aP.array,D=A.aD.array,J=A.aJ.array,Q=A.aW.array,N=A.aN.array,C=A.aC.array,S=A.aS.array
 const result=new Float32Array(Math.ceil(n/(3*RUN))*STRIDE)
 let at=0
 for(let start=first;start<first+n;start+=3*RUN){
   const end=Math.min(start+3*RUN,first+n)
   let x0=1e4,y0=1e4,z0=1e4,x1=-1e4,y1=-1e4,z1=-1e4,mask=0,rot=0,margin=0,flags=0
   for(let i=start;i<end;i++){
    let q=ix[i]+offset,v=q*3,k=q*4,t=N[k+3],j=J[k],a=Q[k],b=Q[k+1],c=Q[k+2],d=Q[k+3]
    if(t>6||j>23||a+b+c+d!==255||((t===2||t===3)&&(c||d))){mask=0;break}
    if(a)mask|=1<<j
    if(t===2||t===3){if(b)mask|=1<<(t+22)}
    else {if(b)mask|=1<<J[k+1];if(c)mask|=1<<J[k+2];if(d)mask|=1<<J[k+3]}
    if(t>=4){
     const side=t===5?2:1
     rot|=side
     if(t===6)flags|=1
     if(V[v+1]>12780)flags|=2
    }else rot|=4
    if((t===2||t===3)&&a&&V[v+1]<16360){mask=0;break}
    const x=V[v]/16000,y=V[v+1]/16000,z=V[v+2]/16000
    const moving=t===1||t>=4
    const dx=moving?D[v]/16000:0,dy=moving?D[v+1]/16000:0,dz=moving?D[v+2]/16000:0
    let pad=0
    if(!extra){
      const zone=Math.floor((C[k+3]%128)/10)
      if(zone===2)pad=.003
      if(zone===3||zone===4||zone===7){
        if(t===2||t===3)pad=.23*Math.max(Math.abs(x-(t===2?-.169:.169)),Math.abs(z+.004))
        else if(y>.375&&y<1.445)pad=.045*Math.max(Math.abs(x),Math.abs(z))
        if(t===1)pad=.045*Math.max(Math.abs(x),Math.abs(z),Math.abs(x+dx),Math.abs(z+dz))
      }
    }
    margin=Math.max(margin,N[k+2]/60000)
    x0=Math.min(x0,x,x+dx);x1=Math.max(x1,x,x+dx)
    y0=Math.min(y0,y,y+dy);y1=Math.max(y1,y,y+dy)
    z0=Math.min(z0,z,z+dz);z1=Math.max(z1,z,z+dz)
    if(pad) {
      x0=Math.min(x0,Math.min(x,x+dx)-pad);x1=Math.max(x1,Math.max(x,x+dx)+pad)
      z0=Math.min(z0,Math.min(z,z+dz)-pad);z1=Math.max(z1,Math.max(z,z+dz)+pad)
      if(pad===.003)y0=Math.min(y0,Math.min(y,y+dy)-.001)
    }
   }
   if(rot>2&&rot!==4)mask=0
   result[at]=start;result[at+1]=end;result[at+2]=mask&0xffffff;result[at+3]=((mask>>>24)<<2)|(rot&3)
   result[at+4]=(x0+x1)/2;result[at+5]=(y0+y1)/2;result[at+6]=(z0+z1)/2
   result[at+7]=(x1-x0)/2+.000012;result[at+8]=(y1-y0)/2+.000012;result[at+9]=(z1-z0)/2+.000012
   result[at+10]=margin;result[at+11]=flags
   at+=STRIDE
 }
 return result
}
// Project interval boxes for the current bones, not bind-pose spheres.
// The guard accounts for subpixel quantization, normal offsets and matrix roundoff.
// Near the sample boundary the original indices always win.
function projector34(o,gl){
 const {T,batch,uniforms34:U,dyes}=o,cap=batch.cap
 let per,mat
 const rest=U.rest.value
 const m=new T.Matrix4(),vp=new T.Vector4(),sp=gl.getParameter(gl.SUBPIXEL_BITS)
 const aa=gl.getContextAttributes()?.antialias!==false
 const buf=new Float64Array(cap*24*8),ready=new Uint8Array(cap),styles=new Float64Array(cap*8)
 let W,H,X,Y,Z,O,Ux,Uy,Uz,Oy,unit,guard
 const dyn={clip,skip:0,blocks:0}
 function frame(r,c){
  // rows31 replaces image.data with a growing subarray at 16, 32, 64, ... actors.
  per=U.per.value.full31||U.per.value.image.data;mat=U.bones.value.full31||U.bones.value.image.data
  if(!c.isOrthographicCamera||r.xr?.isPresenting||!sp||r.getContext()!==gl||!r.getCurrentViewport)return null
  const target=r.getRenderTarget()
  if((!target&&aa)||target?.samples>0||target?.isWebGLMultisampleRenderTarget)return null
  r.getCurrentViewport(vp)
  W=vp.z;H=vp.w
  if(W<=0||H<=0||!Number.isInteger(W)||!Number.isInteger(H)||vp.x%1||vp.y%1)return null
  m.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
  const q=m.elements
  if(q[3]||q[7]||q[11]||Math.fround(q[15])!==1)return null
  X=q[0]*W*.5;Y=q[4]*W*.5;Z=q[8]*W*.5;O=(1+q[12])*W*.5-.5
  Ux=q[1]*H*.5;Uy=q[5]*H*.5;Uz=q[9]*H*.5;Oy=(1+q[13])*H*.5-.5
  unit=Math.max(Math.hypot(X,Y,Z),Math.hypot(Ux,Uy,Uz))
  // The coordinate limit is wider than a26. Outside the tested bounds, issue all indices.
  const world=Math.max(Math.abs(c.position.x),Math.abs(c.position.y),Math.abs(c.position.z),512)
  if(world>2048||!Number.isFinite(unit)||unit<.00001)return null
  guard=Math.pow(2,-Math.min(12,sp))+.0006+unit*(.00075+world*0.0000018)
  ready.fill(0);dyn.skip=0;dyn.blocks=0
  return dyn
 }
 function prepare(row){
  let k=row*24,rid=row*8
  const wid=per[k+1]*dyes.a[row*60+27],eye=per[k+4],height=per[k+5]
  if(!(wid>.38&&wid<2.5&&per[k]===row&&per[k+2]>=0&&per[k+2]<=1&&per[k+6]>=0&&per[k+6]<=1&&per[k+7]>=0&&per[k+7]<=1&&eye>0&&height>0)){
    ready[row]=2;return
  }
  ready[row]=1
  styles[rid]=wid;styles[rid+1]=1/wid
  for(let i=0;i<2;i++){
   const turn=per[k+(i?15:3)]
   styles[rid+2+i*2]=Math.cos(turn);styles[rid+3+i*2]=Math.sin(turn)
  }
  styles[rid+6]=per[k+23]
  for(let j=0;j<24;j++){
   let a=wid,b=1,h=rest[4*j+3]
   if(j===2){a=eye;h*=height}
   else if(j===3||j===4||j===6||j===7){a=1;b=1/wid}
   else if(j===9||j===10||j===12||j===13){const d=1+.6*(wid-1);a/=d;b=1/d}
   const p=4*j,x=rest[p],y=rest[p+1],z=rest[p+2]
   const t=(k+j)*12,e=(k+j)*8
   const a0=mat[t],a1=mat[t+1],a2=mat[t+2],a3=mat[t+3]
   const b0=mat[t+4],b1=mat[t+5],b2=mat[t+6],b3=mat[t+7]
   const c0=mat[t+8],c1=mat[t+9],c2=mat[t+10],c3=mat[t+11]
   buf[e]=(a0*X+b0*Y+c0*Z)*a
   buf[e+1]=(a1*X+b1*Y+c1*Z)*h
   buf[e+2]=(a2*X+b2*Y+c2*Z)*b
   buf[e+3]=a3*X+b3*Y+c3*Z+O-buf[e]*x-buf[e+1]*y-buf[e+2]*z
   buf[e+4]=(a0*Ux+b0*Uy+c0*Uz)*a
   buf[e+5]=(a1*Ux+b1*Uy+c1*Uz)*h
   buf[e+6]=(a2*Ux+b2*Uy+c2*Uz)*b
   buf[e+7]=a3*Ux+b3*Uy+c3*Uz+Oy-buf[e+4]*x-buf[e+5]*y-buf[e+6]*z
  }
 }
 function miss(b,i,row){
  const j=row*8,flags=b[i+11]|0,arm=(b[i+3]|0)>>>2,hand=b[i+3]&3
  let M=b[i+2]|0
  if(!(M|arm)||flags&1&&styles[j+6]!==0)return false
  let x=b[i+4],y=b[i+5],z=b[i+6],dx=b[i+7],dy=b[i+8],dz=b[i+9]
  if(hand){
   const left=hand===2,Xa=left?.169:-.169,s=styles[j+(left?5:3)],c=styles[j+(left?4:2)]
   const u=(x-Xa)*styles[j],v=z+.004
   if(flags&2){
    const rad=Math.hypot(Math.abs(u)+dx*styles[j],Math.abs(v)+dz)
    dx=rad*styles[j+1];dz=rad;x=Xa;z=-.004
   }else{
    let ex=dx*Math.abs(c)+dz*Math.abs(s)*styles[j+1]
    dz=dx*Math.abs(s)*styles[j]+dz*Math.abs(c)
    dx=ex;x=Xa+(c*u+s*v)*styles[j+1];z=c*v-s*u-.004
   }
  }
  let l=Infinity,h=-Infinity,t=Infinity,v=-Infinity
  const offset=row*192
  while(M){
   const joint=31-Math.clz32(M&-M),r=offset+8*joint
   M&=M-1
   const u=buf[r]*x+buf[r+1]*y+buf[r+2]*z+buf[r+3]
   const f=buf[r+4]*x+buf[r+5]*y+buf[r+6]*z+buf[r+7]
   const a=Math.abs(buf[r])*dx+Math.abs(buf[r+1])*dy+Math.abs(buf[r+2])*dz
   const d=Math.abs(buf[r+4])*dx+Math.abs(buf[r+5])*dy+Math.abs(buf[r+6])*dz
   if(u-a<l)l=u-a;if(u+a>h)h=u+a
   if(f-d<t)t=f-d;if(f+d>v)v=f+d
  }
  if(arm){
    if(arm===3)return false
    const j0=(row*24+(arm===1?9:12))*12,j1=j0+12
    const h0=Math.hypot(mat[j0+1],mat[j0+5],mat[j0+9]),h1=Math.hypot(mat[j1+1],mat[j1+5],mat[j1+9])
    if(h0<1e-6||h1<1e-6)return false
    const ex=mat[j1+3],ey=mat[j1+7],ez=mat[j1+11],a=h0/.293
    const u=X*ex+Y*ey+Z*ez+O,f=Ux*ex+Uy*ey+Uz*ez+Oy
    const rad=Math.hypot((Math.abs(x-(arm===1?-.169:.169))+dx)*styles[j],Math.abs(z+.004)+dz)*a*unit
    const low=Math.min(0,1.036-y-dy)*a/h0,hi=Math.max(0,1.036-y+dy)*a/h1
    const add=(Math.abs(1.036-y)<.085+dy?.043*a*unit:0)+rad
    const x0=low*(X*mat[j0+1]+Y*mat[j0+5]+Z*mat[j0+9])
    const y0=low*(Ux*mat[j0+1]+Uy*mat[j0+5]+Uz*mat[j0+9])
    const x1=hi*(X*mat[j1+1]+Y*mat[j1+5]+Z*mat[j1+9])
    const y1=hi*(Ux*mat[j1+1]+Uy*mat[j1+5]+Uz*mat[j1+9])
    l=Math.min(l,u+Math.min(0,x0,x1)-add);h=Math.max(h,u+Math.max(0,x0,x1)+add)
    t=Math.min(t,f+Math.min(0,y0,y1)-add);v=Math.max(v,f+Math.max(0,y0,y1)+add)
  }
  const safety=guard+unit*b[i+10]
  // Exclude only when no physical sample centre is in the dilated rectangle.
  return h+safety<0||l-safety>W-1||v+safety<0||t-safety>H-1||
    Math.ceil(l-safety)>h+safety||Math.ceil(t-safety)>v+safety
 }
 function clip(b,row,src,base,out,k){
   if(!ready[row])prepare(row)
   dyn.blocks+=b.length/STRIDE
   for(let i=0;i<b.length;i+=STRIDE){
    if(ready[row]===1&&miss(b,i,row)){dyn.skip++;continue}
    for(let p=b[i]|0,last=b[i+1]|0;p<last;p++)out[k++]=src[p]+base
   }
   return k
 }
 return {frame}
}
// Preserve the ordinal order of every source draw and every instance.
// WebGL_multi_draw lets one compact index stream address the same shared vertex buffers.
function body34(plain,o,gl,ext){
 const {T,batch,bin,num,rows,geo,uniforms34:U,vs,fs}=o,mesh=plain.mesh
 const saved=[mesh.geometry,mesh.material,mesh.onBeforeRender,mesh.onAfterRender]
 const src=geo.index.array,dst=new T.BufferGeometry(),maps=[]
 for(const [id,a] of Object.entries(geo.attributes))if(id!=='iR')dst.setAttribute(id,a)
 const L=bin.length,N=128*batch.cap
 const table=new Float32Array(N*4),tx=new T.DataTexture(table,128,batch.cap,T.RGBAFormat,T.FloatType)
 tx.needsUpdate=true
 const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms:{...U,rowT:{value:tx}},
   vertexShader:'#extension GL_ANGLE_multi_draw : require\n#define attribute in\n#define varying out\n#define PACK 1\n#define NEAR 1\nuniform highp mat4 projectionMatrix, viewMatrix;\n'+
    vs.replace(/float RR=iR;/,'float RR=0.;').replace(/RR=texelFetch\(rowT,.*?\.x;/,'RR=texelFetch(rowT,ivec2(gl_DrawID%128,gl_DrawID/128),0).x;'),
   fragmentShader:'precision highp float;\nprecision highp int;\n#define NEAR 1\n#define PACK 1\n#define varying in\n#define texture2D texture\nout highp vec4 shade34;\n#define gl_FragColor shade34\nuniform vec3 cameraPosition;\n'+fs,
   side:T.FrontSide,toneMapped:false})
 const counts=new Int32Array(N),offsets=new Int32Array(N)
 let live=false,calls=0,prior,had,armed=false,sent=0,capacity=0
 function reset(){
   if(!armed)return
   if(had)gl.drawElements=prior;else delete gl.drawElements
   armed=false
 }
 function issue(mode,n,type,off){
   reset()
   ext.multiDrawElementsWEBGL(mode,counts,0,type,offsets,0,calls)
   sent=1
 }
 function before(){
   reset();sent=0;prior=gl.drawElements
   had=Object.prototype.hasOwnProperty.call(gl,'drawElements')
   gl.drawElements=issue;armed=true
 }
 function restore(){
   if(!live)return
   reset();live=false
   ;[mesh.geometry,mesh.material,mesh.onBeforeRender,mesh.onAfterRender]=saved
 }
 function update(project,n){
  let need=0,pieces=0
  for(let i=0;i<L;i++)if(num[i]&&bin[i][1]){
    need+=bin[i][1]*num[i];pieces+=num[i]
    if(!maps[i])maps[i]=segments(geo,src,bin[i][0]/4,bin[i][1],0,i>=o.slot)
  }
  if(!need||pieces>N||need>24*1024*1024){restore();return null}
  if(need>capacity){
    if(capacity)dst.dispose()
    capacity=Math.ceil(need/98304)*98304
    dst.setIndex(new T.BufferAttribute(new Uint32Array(capacity),1).setUsage(T.DynamicDrawUsage))
  }
  const out=dst.index.array
  calls=0;let k=0
  for(let i=0;i<L;i++)if(num[i]&&bin[i][1]){
   for(let j=0;j<num[i];j++){
     const row=rows.a[(L*j+i)*4],prior=k
     k=project.clip(maps[i],row,src,0,out,k)
     if(k===prior)continue
     counts[calls]=k-prior;offsets[calls]=prior*4;table[calls*4]=row
     calls++
   }
  }
  tx.needsUpdate=true
  dst.setDrawRange(0,k)
  if(k){dst.index.updateRange.offset=0;dst.index.updateRange.count=k;dst.index.needsUpdate=true}
  mesh.geometry=dst;mesh.material=material;mesh.onBeforeRender=before;mesh.onAfterRender=reset
  mesh.visible=!!k;live=true;sent=0
  return k/3
 }
 return {get sent(){return sent},get live(){return live},update,restore,dispose(){restore();dst.dispose();material.dispose();tx.dispose()}}
}
function adapt(plain,o){
 const {T,batch,bin,num,rows,geo,uniforms34:U}=o
 const clothes=vat(o)
 let projector,body,project,ctx,ext,gl,wasFast=false
 const self=batch.perf34={
   context:null,active:false,stats:null,
   add(people){return clothes.update(people,project,self.stats)}
 }
 const oldUpdate=plain.update,oldRelease=plain.dispose
 function stop(){clothes.hide();body?.restore();self.active=false;wasFast=false}
 function update(actors){
   ctx=self.context
   if(!ctx||!on()){stop();self.stats=null;return oldUpdate(actors)}
   const {renderer:r,camera:c}=ctx
   if(gl!==r.getContext()){
     gl=r.getContext();ext=gl.getExtension('WEBGL_multi_draw')
     projector=projector34(o,gl)
   }
   const stage=G.ANS_CROWDPERF34
   project=stage==='pool'?null:projector.frame(r,c)
   const stats=self.stats={costume:0,active:actors.length}
   self.active=true;o.hide()
   const q=oldUpdate(actors)
   stats.unfiltered=q.triangles-q.registeredTriangles
   if(project&&ext&&stage!=='cloth'&&stats.unfiltered){
      if(!body)body=body34(plain,o,gl,ext)
      const t=body.update(project,actors.length)
      if(t!=null){
        q.triangles=t+q.registeredTriangles
        q.calls=Number(t>0)+Number(q.registeredTriangles>0)
      }
   }else body?.restore()
   stats.body=q.triangles-q.registeredTriangles
   stats.blocks=project?.blocks||0;stats.skip=project?.skip||0
   return q
 }
 function dispose(){stop();body?.dispose();clothes.release();delete batch.perf34;oldRelease()}
 return {update,dispose,mesh:plain.mesh,materialize:plain.materialize,parts:plain.parts,vertices:plain.vertices,
   get multi(){return body?.live||plain.multi},get submitted(){return body?.live?body.sent:plain.submitted}}
}
const baseBind=W.bind
W.bind=function(e,...opts){const res=baseBind.call(W,e,...opts);bind(e);return res}
G.ANS_Crowd34={bind,adapt,version:34}
})(window,window.ANS_WARDROBE)

})();
