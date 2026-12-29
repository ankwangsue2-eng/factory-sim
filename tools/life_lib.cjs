// 사람 이어지기(life27) 시험 틀: 게임이 쓰는 층 자료·사람 엔진 원본으로 층 하나를 연 것과 같은 상태를 만듦. 화면·옷장은 없음. 화면이 쓰는 규칙 묶음(audit36~38B·people40)은 page_rules.cjs 로 읽음
if(process.env.DAY27)globalThis.DAY27=process.env.DAY27!=='0'
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),A26=path.join(ROOT,'lab/gpt/a26/packs'),SRC=path.join(ROOT,'lab/people/src')
const read=f=>fs.readFileSync(path.join(A26,f+'.js'),'utf8'),win=(f,w={})=>{new Function('window',read(f))(w);return w}
const M=win('people-body').STAFF6_DATA.models,FOLK=Object.keys(M).filter(k=>M[k].sex&&!M[k].kid).map(k=>M[k].sex)
const PLAY={start:(w,n)=>({camera:6,wave:4,showClothes:9,tryShoes:13.2,taste:7,bow:3,giveBag:5,lowShelf:8,guide:6})[n]}
const js=['body','attention','rig','shader','render','reach','touch','foodview','serve26','retail6','things','moving','hands','store6','push','machine','doors','foods6','foodhall','table6','props6','nav','motion','seats9','family6','party','sim','people','daybook','life27'].filter(n=>fs.existsSync(path.join(SRC,n+'.js'))).map(n=>fs.readFileSync(path.join(SRC,n+'.js'),'utf8').replace(/if\(typeof module!=='undefined'\)module\.exports=.*$/m,'')).join('\n')
const E=new Function(js+'\nreturn {simulation,createTouch,carry6,createStore6,createFoodhall,serve26,Life27:typeof Life27==="undefined"?null:Life27}')()
// 게임에서 옷 입어 보기(outfit36)가 하는 일은 빼고 '일행이 있는 층' 표시만 흉내 냄 → 2~6층·위층에도 손님의 45 % 가 게임처럼 일행으로 나옴(NOPARTY=1 이면 뺌)
if(!process.env.NOPARTY)globalThis.Outfit36={make:()=>({staff(){},tick(){},frame(){},regroup:()=>false,leash:()=>false,follow:()=>false})}
const copy=o=>Array.isArray(o)?o.map(copy):ArrayBuffer.isView(o)?o.slice():o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,copy(v)])):o // 함수가 든 자료(8~10층 손 자리표)도 베낌
globalThis.location??={search:'?people=1&clock36=.3&life27=1',href:'',hash:''}
require(path.join(A26,'night36-data.js')) // 식당이 쉬는 때 손님 수(audit36 entry)에 씀
const RULES=require('./page_rules.cjs').load()
const cache={}
function load(FL){return cache[FL]??=(()=>{const data=win('people-'+FL).PEOPLE_FLOOR[FL];let touch=null;try{touch=win('people-touch-'+FL).PEOPLE_TOUCH[FL]}catch(e){}return {data,touch}})()}
function open(FL,{seed=121921,audit=true,crowd=false}={}){ // seed 는 게임과 같이 층마다 늘 같은 값
 const {data:src,touch:TD}=load(FL),data=structuredClone(src),store=TD&&data.F.gear?E.createStore6(data.F,{ground:data.ground,floor:FL}):null
 const q={F:data.F,guests:data.guests};if(crowd){Object.assign(q,{P:data.P,D:data.D});globalThis.Audit36?.entry(FL,q);E.Life27?.crowd(FL,q)} // 게임(game.js open)과 같은 차례: 영업시각 → 일정표
 let tc=null;const strict=true,carry=(a,bag)=>E.carry6(a,{floor:FL,bag,ground:data.ground,female:FOLK[a.face6]==='F'})
 const s=E.simulation({[FL]:data.D},{...data.P,floors:{[FL]:data.F}},q.guests,seed,audit,globalThis.LIFT27||null,FOLK,{family:false,touch:TD?tc=E.createTouch(copy(TD),{onMove:(...v)=>store?.X.moved(...v)}):null,carry,ext:store?(FL==='1F'?store.ext:E.serve26(store,{ground:data.ground})):undefined,play:PLAY,food:data.F.gear&&!data.F.retail?E.createFoodhall({[FL]:data.D},{...data.P,floors:{[FL]:data.F}},{ground:data.ground,female:a=>FOLK[a.face6]==='F'}):null})
 const f=s.frames[FL];let last=0;RULES.live(s,FL)
 const run=sec=>{for(let i=0,n=Math.round(sec*20);i<n;i++){RULES.tick(1/20);s.advance(1/20,FL,true);if(tc){tc.advance(s.clock);for(const [id,q] of tc.acts)s.roster[id-1].reach6=q.sample(s.clock,{});if(s.clock-last>4){last=s.clock;for(const q of tc.needs(s.clock,40))tc.fill(q)}}}}
 return {key:FL,s,f,tc,store,run,data}
}
// 진짜 옷장(wardrobe34): 옷이 바뀌는지·새 옷을 만들다 오류가 나는지까지 보려면
let closet=null
function wardrobe(){if(closet)return closet;const vm=require('vm');globalThis.window??=globalThis;for(const f of ['people-body','wardrobe34','wardrobe34-catalog','wardrobe34-plan','wardrobe34-W','wardrobe34-M','wardrobe34-K','wardrobe34-collections'])vm.runInThisContext(read(f),{filename:f+'.js'});return closet=globalThis.ANS_WARDROBE}
// 진짜 번호 장부(identity36.js)를 붙임. dress=true 면 옷장까지
function ledger(dress=false){const W=dress?wardrobe():null,w={location:{search:''}};globalThis.Identity36=null;new Function('globalThis','window','module',read('identity36').replace(/\}\)\(globalThis\)\s*$/,'})(globalThis)'))(globalThis,globalThis,undefined);const I=globalThis.Identity36;if(W?.world&&W.book)W.world=W.book();/* 번호 장부가 새것이면 옷장 책도 새것(앞 씨앗의 커플이 남아 있으면 '커플은 두 사람만' 오류) */I.current=I.create(null,{W,J:null});return I.current}
module.exports={open,E,FOLK,ledger,wardrobe}
