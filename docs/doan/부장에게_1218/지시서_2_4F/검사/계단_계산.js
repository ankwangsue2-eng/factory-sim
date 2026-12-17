// 쓰는 법: node 계단_계산.js <a19 폴더> <plan_4F.json>  — 새 칸을 지금 stair1910.js 에 넣어 디딤판·단 높이를 셈(원본 안 고침)
const fs=require('fs');globalThis.window=globalThis;eval(fs.readFileSync(process.argv[2]+'/src/stair1910.js','utf8'))
const nc=JSON.parse(fs.readFileSync(process.argv[3])).plan.skeleton.map(s=>[s.kind,s.id,s.name,s.poly[0][0].slice(0,-1)])
for(const f of ['2F','3F','4F'])for(const P of Stair1910.retail(f,nc)){
 for(const d of ['up','down'])if(P[d])console.log(f,P.id,d==='up'?'위로':'아래로','디딤판',P[d].going.toFixed(3),'단 높이',P[d].dy.toFixed(3),P[d].pass?'통과':'실패')
 if(!P.up&&P.id==='SE')console.log(f,'SE 위로 가는 계단 없음')}
