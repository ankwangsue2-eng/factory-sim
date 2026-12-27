/* AN’S 34.1 · 선택 연결. 여자 W · 남자 M(B판 이후) · 가족/제복 K 원본 파일은 각 담당 배포본을 함께 읽는다.
   상품 명부에는 가벼운 사양만 남기고, 실제로 그릴 때만 제작자의 재단 함수를 호출한다. */
;(function(G,W){
'use strict'
const jobs={brand:'shop',desk:'info',security:'guard',clean:'care',cook:'chef',valet:'valet',parking:'ship'}
const cols={T:'윗옷',B:'아래',O:'겉옷',S:'신발',G:'가방',H:'머리',A:'소품'}
const km={top:'윗옷',bottom:'아래',outer:'겉옷',shoes:'신발',hair:'머리',bag:'가방',hat:'소품'}
const loose=o=>o?{...o,parts:[]}:null
const hair40=new Map()
function partner(p,n){
 const A=G.ANS_WEAR34_W,B=G.ANS_WEAR34_M,K=G.ANS_WEAR34_K
 if(p.아기||p.커플룩&&p.계절!=='여름')return
 // The 16–19 and couple actors share the adult rig. Only fit the garment to a catalogue size.
 const s=p.계절,light=s==='여름'&&!p.아이&&!p.직원
 const age=light?Math.min(79,Math.max(20,p.나이)):p.나이
 const k=(light&&p.커플룩?'pair:'+p.커플:p.seed)+'.'+n
 // 원래 직종이 지정된 제복만 적용한다. 다른 직종은 원형을 그대로 쓴다.
 if(p.직원||p.아이){
  if(!K||p.직원&&!jobs[p.제복]||p.아이&&(age<2||age>18))return
  const detail={id:k,age,season:s,body:p.얼굴,job:jobs[p.제복],group:p.아이?'c':'u',guardian:p.보호자}
  if(p.아이&&detail.guardian==null)return
  const d=K.resolve({...detail,names40:true})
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
 const key40=(female?'W':'M')+age
 if(!hair40.has(key40))hair40.set(key40,W.find({칸:'머리',누구:p.누구,나이:age,계절:s}).filter(o=>o.id.startsWith(female?'W34_H':'wm34_H')&&o.계절.length===4))
 const choices=hair40.get(key40)
 if(!choices.length||!items.윗옷||!items.아래||!items.신발)return
 const h=choices[W.hash(p.seed+' haircut')%choices.length],x=female?lookup.get(h.id):lookup[h.id.slice(-3)]
 items.머리={id:h.id,칸:'머리',형:x.kind||'기본',원형:(female?x.base&&'guest_'+x.base:B.meta(x).원형)||p.얼굴,색:p.머리.색,parts:[]}
 for(let key of W.slots)p[key]=items[key]||null
 if(!p.겉옷)p.상태='착용'
 if(p.상태==='팔걸이')p.가방=null
 p.맞춤=female?'W':'M'
}
// A garment's panel belongs to its geometry, not to the actor's floor or camera.
function cut41(k){
 if(!k)return 0
 const type=k.style||k.kind||''
 if(k.code==='O'&&(k.hem??k.len)<775)return k.len>540&&k.len<590?8:2
 if(k.code==='H')return 5
 if(k.code==='B'&&k.kind==='치마')return 1
 if(k.code!=='G')return 0
 if(type.startsWith('hand'))return 7
 if(k.kind==='토트'||k.kind==='배낭'||/back/.test(type))return 4
 return 6
}
function fabric(p){
 const A=G.ANS_WEAR34_W,B=G.ANS_WEAR34_M,K=G.ANS_WEAR34_K
 if(p.맞춤==='K'){
   const d=K.resolve(p.세트)
   for(let [j,k] of Object.entries(km))if(d[j]&&p[k]){
    d[j].색=p[k].색
    if(j==='shoes')d[j].배색=p[k].배색
   }
   if(!p.겉옷)d.outer=null
   if(!p.소품)d.hat=null
   else if(p.아이&&d.hat?.형==='모자')for(const part of d.hat.parts){
     if(part.관절===2)for(let j=1;j<part.position.length;j+=3)part.position[j]+=.022
   }
   const suit=K.cut(d)
   if(d.bag&&!d.carrier)for(const piece of suit)if(d.bag.parts.includes(piece))
    piece.panel41=d.bag.형==='배낭'?4:6
   return suit
 }
 const sizeAge=p.계절==='여름'?Math.min(79,Math.max(20,p.나이)):p.나이
 let L={id:p.seed,나이:sizeAge,계절:p.계절,articles:[],age:sizeAge,sex:p.누구,base:p.얼굴,season:p.계절}
 for(let [key,k] of Object.entries(cols)){
  if(key==='H'&&p.native38)continue
  if(!p[k]||key==='O'&&p.상태==='팔걸이')continue
  L[key]={id:p[k].id,색:p[k].색,상태:key==='O'?p.상태:'착용'}
  L.articles.push({id:p[k].id,key:p[k].id.slice(-3),slot:k,color:p[k].색})
 }
 if(p.맞춤==='W')return A.ensemble(L).map(({g,s})=>({
   panel41:cut41(s),관절:0,position:g.P.map(v=>v*.001),index:g.I,color:g.C.map(v=>Math.min(1,Math.max(0,v/263))**2.2),
   slot40:s.code,blend34:g.J,seat34:g.D.map(v=>v*.001),rough34:g.R,pattern:W.patterns.indexOf(s.pattern),pitch:s.step
 }))
 return B.assemble(L).map(v=>{
   const color=new Float32Array(v.color.length*3)
   for(let j=0;j<v.color.length;j++)for(let i=0;i<3;i++)color[j*3+i]=((v.color[j]>>(16-i*8)&255)/260)**2.2
   return {panel41:cut41(B.lookup[v.id.slice(-3)]),관절:0,slot40:v.id.slice(-3)[0],position:v.position,index:v.index,color,skinIndex:v.joint,skinWeight:v.weight,cls:v.cls,seat:v.seat}
 })
}
W.partner=partner;W.fabric=fabric
})(window,window.ANS_WARDROBE)
