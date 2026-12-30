// 층마다 받는 파일 목록(미리 받기용) 묶기: node tools/ahead_pack.cjs out/여는시간_*.json   (open_time.py 로 잰 기록에서. 영상·바깥 것 뺌, 번호(?v)는 열 때 다시 붙임)
const fs=require('fs'),path=require('path'),P=path.join(__dirname,'../lab/gpt/a26'),V={};new Function('globalThis',fs.readFileSync(P+'/packs/versions.js','utf8'))(V)
const at={},out=new Set,late=[];let mb=0/* 바깥에서 늦게(기록의 뒤쪽 6할) 부르는 파일: 바깥을 띄우는 동안 미리 받음 */
for(const f of process.argv.slice(2)){const R=JSON.parse(fs.readFileSync(f));{const q=R['바깥'];for(const u of q?.urls||[])out.add(u.split('?')[0]);if(q&&!late.length&&q.full){const n=u=>decodeURIComponent(u).split('/').slice(-2).join('/').split('?')[0];for(const u of q.urls){const t=Object.entries(q.by).find(([k])=>decodeURIComponent(k)===n('a26/'+u));if(t&&t[1][0]>q.full*.36&&!/\.(mp4|webm|mp3)/.test(u))late.push([t[1][0],u])}}}for(const k in R)if(k!=='바깥')for(const u of R[k].urls||[])(at[k]??=new Set).add(u)}
const O={},seen=new Set;for(const k of Object.keys(at)){O[k]=[];for(const u of at[k]){const p=u.split('?')[0];if(out.has(p)||/\.(mp4|webm|mp3|m4a|ogg)$/.test(p)||!fs.existsSync(P+'/'+p))continue
 O[k].push(p.startsWith('packs/')&&/\?v=/.test(u)&&V.PACKV[p.slice(6)]?p+'?v':u);if(!seen.has(p)){seen.add(p);mb+=fs.statSync(P+'/'+p).size/1e6}}}
O['바깥']=[...new Set(late.sort((a,b)=>a[0]-b[0]).map(q=>{const p=q[1].split('?')[0];return p.startsWith('packs/')&&/\?v=/.test(q[1])&&V.PACKV[p.slice(6)]?p+'?v':q[1]}))]
if(!O['바깥'].length)throw Error('바깥 기록 없음')
fs.writeFileSync(P+'/packs/ahead47.json',JSON.stringify(O));console.log('층',Object.keys(O).length,'파일',seen.size,'모두',Math.round(mb)+'MB(압축 전)')
