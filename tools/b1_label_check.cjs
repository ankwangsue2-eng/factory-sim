// 지하 1층 주차 칸 바닥 글씨 방향 검사: 지하 2~5층 규칙 '차로에서 읽힘'. node tools/b1_label_check.cjs
// 게임이 쓰는 꾸러미(packs/market.js)를 풀어 글씨 자료 + 게임 안 돌림 함수(lane27)를 그대로 돌리고, 따로 있는 칸 자료(carpark)의 자리에서 셈한 차로 쪽)와 견줌. 자료의 fv 는 모두 (0,-1) 이라 못 믿음 → 등을 맞댄 칸이 있으면 그 반대쪽(같은 줄은 모두 같음), 없으면 차로 화살표에 가까운 쪽이 차로.
const fs=require('fs'),path=require('path'),zlib=require('zlib'),dir=path.join(__dirname,'..','lab/gpt/a26/packs')
const src=fs.readFileSync(path.join(dir,'market.js'),'utf8'),L=src.split('\n')
const data=JSON.parse(L.find(x=>x.trim().startsWith('const data={"walls"')).trim().slice(11).replace(/;?$/,''))
const deck=JSON.parse(L.find(x=>x.startsWith('const deck={"key":"B1"')).slice(11).trim().replace(/;$/,''))
const a=L.findIndex(x=>x.startsWith('async function unpackFood'));const b=L.findIndex((x,i)=>i>a&&x.startsWith(' }'))
const V=class{constructor(...a){Object.assign(this,a)}},T=new Proxy({},{get:()=>V})
const unpack=new Function(L.slice(a,b+1).join('\n')+';return unpackFood')()
const turn=src.match(/const lane27=(.+)/),apply=turn?eval('('+turn[1]+')'):r=>r
unpack(T,data.pack).then(m=>{
 const slots=deck.objs.filter(o=>o.kind==='carpark'),bad=[];let n=0
 const ways=deck.objs.filter(o=>o.kind==='arrow'&&Math.abs(o.fv[0])>.9).map(o=>(o.box[1]+o.box[3])/2),cars=slots.filter(o=>/[A-C]-\d/.test(o.label))
 const touch=(s,y)=>cars.some(o=>o!==s&&o.box[0]<s.box[2]-.3&&o.box[2]>s.box[0]+.3&&Math.min(Math.abs(o.box[1]-y),Math.abs(o.box[3]-y))<.2)
 const lane=s=>{const [,lo,,hi]=s.box;const row=cars.filter(o=>Math.abs(o.box[1]-lo)<.3);if(row.some(o=>touch(o,o.box[3])))return -1;if(row.some(o=>touch(o,o.box[1])))return 1;const d=y=>Math.min(...ways.map(w=>Math.abs(w-y)));return d(lo)<d(hi)?-1:1}
 for(const r0 of m.labels){if(r0[9]!=='floor'||!/^([A-Z]-\d\d|♿|EV|경차|VIP|임산부)$/.test(r0[0]))continue
  const r=apply(r0),x=r[1]-260,y=18-r[2],s=slots.find(o=>x>o.box[0]&&x<o.box[2]&&y>o.box[1]&&y<o.box[3]);n++
  if(!s){bad.push(r[0]+' 칸 밖');continue}
  // 글씨 위쪽 = 차로 반대쪽. a=0 이면 위쪽이 북(y+)
  const up=[Math.sin(r[6]),Math.cos(r[6])];if(up[1]*lane(s)>-.99)bad.push(r[0]+' ('+r[1].toFixed(1)+','+r[2].toFixed(1)+')')
 }
 const park=fs.readFileSync(path.join(dir,'parking.js'),'utf8'),rule=(park.match(/LABELS\.push\(\{t:num,[^}]*rot:Math\.atan2\(f\[0\],f\[1\]\)/)||[]).length
 console.log(`지하 1층 칸 글씨 ${n}개 · 차로에서 거꾸로 ${bad.length}개${bad.length?' : '+bad.slice(0,8).join(' '):''} · 지하 2~5층 규칙 ${rule?'그대로':'바뀜!'}`)
 process.exit(bad.length||!rule||n<90?1:0)
}).catch(e=>{console.error(e);process.exit(1)})
