#!/usr/bin/env node
// 중정 벽 옆(복도 쪽)에 네모(box)로 적힌 층 자료의 긴 의자·화분이 벽 속에 묻히지 않게 한 규칙으로 밀어 놓음(8~13층. 2~7층은 게임이 COURT26.fit 으로 놓음)
//  벽 두께 = 중정 선에서 복도 쪽으로: 돌벽 층(11~13층) 0.25 m, 통유리 층(8~10층) 창살 0.04 m. 물건은 그 두께 + 틈(돌벽 3 cm, 유리 0)보다 멀어야 함
//  북쪽(12시) 물건은 +y 로, 옆(서·동) 물건은 벽에서 멀어지는 x 로만 옮김(돌리지 않음). 좌우(x=40) 짝은 더 많이 옮긴 쪽 값으로 똑같이
// 쓰기: node tools/court_furn_fit.js          바꿀 것만 보여 줌
//       node tools/court_furn_fit.js --write   packs/floor-<층>F.js 의 그 네모 숫자만 고쳐 씀(다른 글자는 그대로). 고친 층은 사람 자리표도 다시 구울 것(node tools/people_floor.cjs <층>F --make)
const fs=require('fs'),path=require('path'),A=path.join(__dirname,'../lab/gpt/a26/'),W=process.argv.includes('--write');global.window=global
const cut=(s,at)=>{let i=s.indexOf('{',at),d=0,q=false,j=i;for(;j<s.length;j++){const c=s[j];if(q){if(c==='\\')j++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{')d++;else if(c==='}'&&!--d)break}return JSON.parse(s.slice(i,j+1))}
const idx=fs.readFileSync(A+'index.html','utf8');window.JYP_DATA=cut(idx,idx.indexOf('window.JYP_DATA='))
const cs=fs.readFileSync(A+'packs/commons.js','utf8');(0,eval)(cs.slice(cs.indexOf('const PLAN = '),cs.indexOf('function buildRoofYard')).replace('const PLAN','var PLAN').replace('const COURT26','var COURT26'))
const C=COURT26,THICK={8:.04,9:.04,10:.04,11:.25,12:.25,13:.25},GAP={8:0,9:0,10:0,11:.03,12:.03,13:.03},r2=v=>Math.round(v*100)/100
const dist=b=>Math.min(...[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]],[(b[0]+b[2])/2,b[1]],[(b[0]+b[2])/2,b[3]],[b[0],(b[1]+b[3])/2],[b[2],(b[1]+b[3])/2]].map(p=>C.find(...p)[1]))
let moved=0
for(const f of [8,9,10,11,12,13]){
 const file=A+'packs/floor-'+f+'F.js';let t=fs.readFileSync(file,'utf8');const o=cut(t,t.indexOf('={',t.indexOf('window.sectionFloors12['))+1),u=o['unit'+f],need=THICK[f]+GAP[f],L=[]
 for(const row of u.items||[]){const q=Array.isArray(row)?row[1]:row,b=q.box;if(!b||q.poly||!/복도/.test(q.room||'')||!/^(bench|bench2|bench3|plant|steel|locker|equip|recy)$/.test(q.kind))continue
  const d=dist(b);if(d<-.3||d>=need-.0005)continue
  const north=(b[1]+b[3])/2>55&&Math.abs((b[0]+b[2])/2-40)<17.5,dir=north?[0,1]:[(b[0]+b[2])/2<40?-1:1,0];let s=0
  for(let i=0;i<60&&dist([b[0]+dir[0]*s,b[1]+dir[1]*s,b[2]+dir[0]*s,b[3]+dir[1]*s])<need;i++)s+=.01
  L.push({q,b,d,dir,s})}
 for(const a of L){const m=L.find(o=>o!==a&&o.q.kind===a.q.kind&&Math.abs(80-o.b[2]-a.b[0])<.011&&Math.abs(o.b[1]-a.b[1])<.011&&Math.abs(o.b[3]-a.b[3])<.011);a.pair=!!m;if(m)a.s=m.s=Math.max(a.s,m.s)}
 console.log(`${f}층 · 벽 두께 ${THICK[f]} + 틈 ${GAP[f]} · 옮길 것 ${L.length}`)
 for(const a of L){const n=a.b.map((v,i)=>r2(v+a.dir[i%2]*a.s)),from='"box":['+a.b.join(',')+']',to='"box":['+n.join(',')+']',k=t.split(from).length-1
  console.log(`   ${a.q.kind} ${a.q.room} [${a.b}] 벽선에서 ${a.d.toFixed(2)} → ${a.dir[1]?'북':'옆'}으로 ${a.s.toFixed(2)} → [${n}]${a.pair?'':' · 짝 없음'}${k===1?'':' · 글자를 못 찾음('+k+')'}`)
  if(k!==1){process.exitCode=1;continue}
  if(W){t=t.replace(from,to);moved++}}
 if(W&&L.length)fs.writeFileSync(file,t)
}
console.log(W?`고쳐 씀 ${moved}개`:'(보기만 — 고쳐 쓰려면 --write)')
