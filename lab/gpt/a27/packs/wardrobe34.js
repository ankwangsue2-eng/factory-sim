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
function season(){const v=G.ANS_SEASON??'여름';check(seasons.includes(v),'계절 '+v);return v}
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
 const ctx=Object.freeze({id,칸:item.칸,누구:arg.누구??item.누구[0],나이:arg.나이??item.나이[0],계절:arg.계절??season(),상태:arg.상태??'착용',색:color(arg.색??item.색[k%item.색.length]),seed,THREE:G.THREE,part,겉만:arg.겉만===true/* 이름표만 필요할 때: 맞춤 옷본(W·M)이 모양을 안 만듦 */})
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
api.fast42=new URLSearchParams(G.location?.search||'').get('fine45')!=='0'
G.ANS_WARDROBE=api
})(typeof window==='undefined'?globalThis:window)
