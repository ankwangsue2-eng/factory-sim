/* 화면이 쓰는 규칙 묶음(packs/audit36~38B · people40)을 화면 없는 시험에도 그대로 읽어 줌(12/29).
   전에는 시험이 이 묶음 없이 돌아, 시험은 통과하는데 화면에서만 반납대에 못 서거나 나간 손님이 못 돌아왔음(지하 1층이 비던 까닭).
   쓰기: const rules=require('./page_rules.cjs').load() → 시뮬레이션 만든 뒤 rules.live(s,층) → 걸음마다 rules.tick(dt). 끄기: PAGE_RULES=0 */
const fs=require('fs'),path=require('path'),A26=path.join(__dirname,'..','lab/gpt/a26')
function load(){
 const G=globalThis,none={live(){},tick(){},on:false};if(process.env.PAGE_RULES==='0')return none
 const el=()=>({style:{},dataset:{},append(){},appendChild(){},setAttribute(){},addEventListener(){},getContext:()=>null})
 G.window??=G;G.location??={search:'?people=1&clock36=.3'/* 화면의 가게 시계와 같은 빠르기: 1초 = 0.3분 */,href:'',hash:''}
 G.document??={addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,createElement:el,body:el(),head:el(),documentElement:el()}
 G.addEventListener??=()=>{};G.requestAnimationFrame??=()=>0
 // 순서는 index.html 에 적힌 그대로
 const list=[...new Set([...fs.readFileSync(path.join(A26,'index.html'),'utf8').matchAll(/audit3[678]B?\/[\w-]+\.js|\bpeople40\.js/g)].map(m=>m[0]))]
 if(!list.length)throw Error('index.html 에서 규칙 묶음을 못 찾음')
 for(const f of list)try{(0,eval)(fs.readFileSync(path.join(A26,'packs',f),'utf8'))}catch(e){throw Error('규칙 묶음 '+f+' 을 못 읽음: '+e.message)}
 return {on:true,live(sim,key){G.People6={live:{sim,key,on:true}}},tick(dt){G.Audit36.clock(dt)}}
}
module.exports={load}
