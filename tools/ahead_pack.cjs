// 층마다 받는 파일 목록(미리 받기용) 묶기: node tools/ahead_pack.cjs out/여는시간_*.json   (open_time.py 로 잰 기록에서. 영상·바깥 것 뺌, 번호(?v)는 열 때 다시 붙임)
const fs=require('fs'),path=require('path'),P=path.join(__dirname,'../lab/gpt/a26'),V={};new Function('globalThis',fs.readFileSync(P+'/packs/versions.js','utf8'))(V)
const at={},out=new Set;let mb=0
for(const f of process.argv.slice(2)){const R=JSON.parse(fs.readFileSync(f));for(const u of R['바깥']?.urls||[])out.add(u.split('?')[0]);for(const k in R)if(k!=='바깥')for(const u of R[k].urls||[])(at[k]??=new Set).add(u)}
const O={},seen=new Set;for(const k of Object.keys(at)){O[k]=[];for(const u of at[k]){const p=u.split('?')[0];if(out.has(p)||/\.(mp4|webm|mp3|m4a|ogg)$/.test(p)||!fs.existsSync(P+'/'+p))continue
 O[k].push(p.startsWith('packs/')&&/\?v=/.test(u)&&V.PACKV[p.slice(6)]?p+'?v':u);if(!seen.has(p)){seen.add(p);mb+=fs.statSync(P+'/'+p).size/1e6}}}
fs.writeFileSync(P+'/packs/ahead47.json',JSON.stringify(O));console.log('층',Object.keys(O).length,'파일',seen.size,'모두',Math.round(mb)+'MB(압축 전)')
