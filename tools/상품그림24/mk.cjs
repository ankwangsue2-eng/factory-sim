// 사용: node mk.cjs <본문.cjs> → 샌드박스 머리(goods_audit24 앞부분) + 본문 = run.cjs
const fs=require('fs');const base=require('path').resolve(__dirname,'../../lab/gpt/a24')
const src=fs.readFileSync(base+'/tools/goods_audit24.cjs','utf8')
let head=src.split("sb.window.sectionFloors12=[]")[0].replace(/const base=path\.resolve\([^\n]*\n/,"const base='"+base+"',floors=[]\n")
fs.writeFileSync(process.argv[3]||'run.cjs',head+fs.readFileSync(process.argv[2],'utf8'))
