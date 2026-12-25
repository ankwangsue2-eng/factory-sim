// 지하 1층 직원 주차장 자료(구운 것)를 json 으로: 기둥(0.6×0.6 벽 상자), 파란 길, 건널목, 주차 칸, 경사로, 차로 화살표.  node tools/b1_parking_dump.cjs  → 표준 출력
// 쓰는 곳: tools/basement_lane_check.py 의 지하 1층 검사. 좌표는 세계(X, Z) — 층 자료 [x, y] → [x+260, 18−y]
const fs=require('fs'),zlib=require('zlib'),path=require('path')
const code=fs.readFileSync(path.join(__dirname,'..','lab/gpt/a26/packs/market.js'),'utf8').split('\n')
const deck=JSON.parse(code.find(l=>l.startsWith('const deck={"key"')).slice(11).replace(/;\s*$/,''))
const data=JSON.parse(code.find(l=>l.startsWith(' const data={')).split('=').slice(1).join('='))
const m=JSON.parse(zlib.gunzipSync(Buffer.from(data.pack,'base64')))
const P=o=>o.poly.map(p=>[+(p[0]+260).toFixed(3),+(18-p[1]).toFixed(3)])
const out={cols:(m.collections.wall||[]).filter(r=>r[3]===.6&&r[4]===.6).map(r=>[r[0],r[1]]),walk:[],xwalk:[],stall:[],ramp:[],arrow:[]}
for(const o of deck.objs){if(o.room!=='직원 주차장'||!o.poly)continue
 const k=o.kind==='carpark'?'stall':o.kind;if(out[k]&&k!=='cols')out[k].push({n:o.label||'',p:P(o)})}
console.log(JSON.stringify(out))
