// 쓰는 법: node 계단_계산.js <a19 폴더> <2F14F 폴더> [층 ...]  — 새 도면 계단 칸을 지금 stair1910.js 에 넣어 디딤판·단 높이를 셈(원본 안 고침)
// 층을 안 주면 2F~14F 중 skeleton 이 있는 층 전부(11·12층 미술관 도면은 skeleton 이 없어 1층 뼈대 = 10층 뼈대를 씀)
const fs=require('fs');globalThis.window=globalThis;eval(fs.readFileSync(process.argv[2]+'/src/stair1910.js','utf8'))
const W=process.argv[3],FL=process.argv.slice(4).length?process.argv.slice(4):['2F','3F','4F','5F','6F','7F','8F','9F','10F','11F','12F','13F','14F']
const load=f=>JSON.parse(fs.readFileSync(`${W}/${f}/plan_${f}.json`)).plan
for(const f of FL){
 let sk=load(f).skeleton; if(!sk) sk=load('10F').skeleton
 const nc=sk.map(s=>[s.kind,s.id,s.name,s.poly[0][0].slice(0,-1)])
 const ids=new Set(nc.filter(c=>c[0]==='stair').map(c=>c[1]))
 for(const P of Stair1910.retail(f,nc)){
  for(const d of ['up','down'])if(P[d])console.log(f,P.id,d==='up'?'위로':'아래로','디딤판',P[d].going.toFixed(3),'단 높이',P[d].dy.toFixed(3),P[d].pass?'통과':'실패')
  if(!P.up)console.log(f,P.id,'위로 가는 계단 없음(코드)')
 }
 console.log(f,'도면 계단',[...ids].join(' '))
}
