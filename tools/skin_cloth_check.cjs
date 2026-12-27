#!/usr/bin/env node
/* 살색 옷 때문에 벗은 것처럼 보이는 사람이 있나: node tools/skin_cloth_check.cjs [사람 수=4000]
   게임이 쓰는 옷장 꾸러미를 그대로 돌려 네 계절 × (손님·아이·커플) 차림을 짓고, 윗옷·아래·겉옷 색과 그 사람 피부색의 차이(CIEDE2000, 기준은 wardrobe34-plan.js skinny27)를 셈. 하나라도 살색이면 끝값 1.
   옷본 '새로 재단' = 구워 둔 옷본(wardrobe34-collections)에 없는 색이라 그 자리에서 재단하는 벌(늘면 느려짐). --전 = 막기 전 */
const fs=require('fs'),vm=require('vm'),path=require('path'),P=path.join(__dirname,'../lab/gpt/a26/packs/'),off=process.argv.includes('--전'),N=+process.argv.find(a=>/^\d+$/.test(a))||4000
const g={console:{log(){},warn(){},info(){}},atob:s=>Buffer.from(s,'base64').toString('binary'),location:{search:''},URLSearchParams,performance,TextDecoder,addEventListener(){},document:{addEventListener(){}}};g.window=g.globalThis=g.self=g;vm.createContext(g)
for(const f of ['wardrobe34','wardrobe34-catalog','wardrobe34-plan','wardrobe34-K','wardrobe34-K-fit','wardrobe34-M','wardrobe34-W','wardrobe34-view','wardrobe34-collections'])vm.runInContext(fs.readFileSync(P+f+'.js','utf8'),g,{filename:f})
const W=g.ANS_WARDROBE;if(off)W.skin27=false
// 색 차이 셈이 맞나: Sharma 2005 표의 값 대신, 같은 색 0 · 검정/하양 100
if(W.apart27(0x123456,0x123456)!==0||Math.abs(W.apart27(0,0xffffff)-100)>.1)throw Error('색 차이 셈')
let bad=0
for(const s of W.seasons){
 g.ANS_SEASON=s;const B=W.book(),n={윗옷:0,아래:0,겉옷:0},ex=[],miss=new Set,hit=new Set;let fail=0
 for(let i=0;i<N;i++){
  let p;try{p=B.person('검사/'+i,i%8===3?{나이:3+i%12,보호자:'검사/'+(i-1)}:i%8>5?{커플:'검사커플'+(i>>3),커플룩:i%16>7,누구:i%2?'남':'여',나이:20+i%50}:{})}catch(e){fail++;continue}
  if(p.직원)continue
  for(const k in n)if(p[k]&&!(k==='겉옷'&&p.상태==='팔걸이')&&W.skinny27(p.얼굴,p[k].색,k==='윗옷')){n[k]++;if(ex.length<4)ex.push(p.얼굴+' '+k+' '+p[k].id+' #'+p[k].색.toString(16).padStart(6,'0'))}
  if(i<900&&p.맞춤)try{for(const q of W.fabric42(p))(W.baked42.rows[q.key42]?hit:miss).add(q.key42)}catch(e){}
 }
 const t=n.윗옷+n.아래+n.겉옷;bad+=t
 console.log(t?'✗':'○',s,`${N-fail}명 · 살색 윗옷 ${n.윗옷} 아래 ${n.아래} 겉옷 ${n.겉옷}`,`· 옷본 구운 것 ${hit.size} 새로 재단 ${miss.size}`,fail?'· 차림 못 지음 '+fail:'',ex.join(' / '))
}
process.exit(bad?1:0)
