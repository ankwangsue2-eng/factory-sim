// 안과 밖 경사로 맞춤 검사(광수 12/25 "보이든 안 보이든 안이랑 바깥이랑 오차 없이"): 바깥 땅 모형의 경사로 구덩이(packs/building.js
// IN_HOLE·RAMP_HOLE·STAFF_HOLE + 깊이)와 지하 모형의 같은 경사로(packs/B2.js rampList IN·OUT, packs/market.js 직원 램프)를 자료로 견줌.
//   node tools/ramp_out_check.js [-v]     → 끝줄 "어긋남 N건"  (브라우저 없음)
//  ① 폭·자리: 구덩이 폭 선이 지하 경사로 두 옆선과 5 cm 넘게 다름
//  ② 땅 닿는 곳: 구덩이가 땅 높이가 되는 끝과 지하 경사로 높이 0 점이 30 cm 넘게 다름
//  ③ 터널 입구 깊이: 구덩이 깊은 끝의 깊이와 그 자리 지하 경사로 판 깊이가 10 cm 넘게 다름
const fs=require('fs'),path=require('path'),A=path.join(__dirname,'..','lab/gpt/a26/packs/')
const VB=process.argv.includes('-v'),b=fs.readFileSync(A+'building.js','utf8')
const hole=n=>{const m=b.match(new RegExp('const '+n+'=R\\(([-\\d.]+),([-\\d.]+),([-\\d.]+),([-\\d.]+)\\),(\\w+)=([\\d.]+)'));if(!m)throw new Error(n+' 못 읽음');return{x0:+m[1],x1:+m[2],z0:+m[3],z1:+m[4],D:+m[6]}}
global.window={};eval(fs.readFileSync(A+'B2.js','utf8').split('\n')[1]);const RL=window.DEPT_FLOORS.B2.park.rampList
const ramp=id=>RL.find(r=>r.id===id)
// 경사로 가운데 줄에서 (축 값 → 높이): 곧은 구간만 씀
const prof=(r,ax,v)=>{const p=r.pts;for(let i=0;i<p.length-1;i++){const a=p[i][ax],c=p[i+1][ax];if((a-v)*(c-v)<=0&&a!==c){const t=(v-a)/(c-a);return p[i][2]+(p[i+1][2]-p[i][2])*t}}return null}
const bad=[],say=(n,k,s)=>{bad.push(n+' '+k+': '+s)}
function one(name,h,r,ax /*0 = 동서로 달림, 1 = 남북*/,gEnd /*땅 쪽 끝 축 값*/,tEnd /*터널 쪽 끝*/){
 const p=r.pts,g=p.find(q=>Math.abs(q[2])<1e-6),c=ax?g[0]:g[1],w=r.w/2,lo=ax?h.x0:h.z0,hi=ax?h.x1:h.z1
 if(Math.abs(lo-(c-w))>.05||Math.abs(hi-(c+w))>.05)say(name,'폭·자리',`밖 ${lo}~${hi} · 안 ${(c-w).toFixed(2)}~${(c+w).toFixed(2)}`)
 if(Math.abs(g[ax]-gEnd)>.3)say(name,'땅 닿는 곳',`밖 ${ax?'z':'x'} ${gEnd} · 안 ${ax?'z':'x'} ${g[ax]} (${Math.abs(g[ax]-gEnd).toFixed(2)} m)`)
 const d=prof(r,ax,tEnd);if(d==null)say(name,'터널 입구','지하 경사로가 그 자리를 안 지남');else if(Math.abs(-d-h.D)>.1)say(name,'터널 입구 깊이',`밖 ${h.D} m · 안 ${(-d).toFixed(2)} m (${ax?'z':'x'} ${tEnd})`)
 if(VB)console.log(name,'밖',JSON.stringify(h),'안 땅점',g,'터널 자리 깊이',d)}
{const h=hole('IN_HOLE');one('들어감(북서)',h,ramp('IN'),0,h.x0,h.x1)}
{const h=hole('RAMP_HOLE');one('나감(남서)',h,ramp('OUT'),1,h.z1,h.z0)}
// 직원 램프(지하 1층): 구운 면(market.js data.pack · faces.prop)에서 북쪽 옹벽 안면(z 64.5, 밑줄 = 판 높이)과 동쪽 끝벽(x 371.38)을 읽음. 높이는 지하 1층 바닥(−5 m) 기준
{const h=hole('STAFF_HOLE'),zlib=require('zlib'),L=fs.readFileSync(A+'market.js','utf8').split('\n').find(l=>l.startsWith(' const data={'))
 const pr=JSON.parse(zlib.gunzipSync(Buffer.from(JSON.parse(L.split('=').slice(1).join('=')).pack,'base64'))).faces.prop
 const end=pr.filter(([p,q,r,n])=>n[0]===1&&[p,q,r].every(v=>Math.abs(v[0]-371.381)<.01&&v[2]>64)),side=pr.filter(([p,q,r,n])=>n[2]===1&&[p,q,r].every(v=>Math.abs(v[2]-64.5)<.01&&v[0]>329))
 if(!end.length||!side.length)say('직원(남동)','자료','market.js 구운 면에서 못 찾음');else{
  const zs=end.flatMap(t=>t.slice(0,3).map(v=>v[2])),z0=Math.min(...zs),z1=Math.max(...zs),V=side.flatMap(t=>t.slice(0,3)),xa=Math.min(...V.map(v=>v[0])),xb=Math.max(...V.map(v=>v[0]))
  const ya=Math.min(...V.filter(v=>v[0]===xa).map(v=>v[1])),yb=Math.min(...V.filter(v=>v[0]===xb).map(v=>v[1])),g=(yb-ya)/(xb-xa),yAt=x=>ya+(x-xa)*g,xG=xa+(5-ya)/g
  if(Math.abs(z0-h.z0)>.05||Math.abs(z1-h.z1)>.05)say('직원(남동)','폭·자리',`밖 ${h.z0}~${h.z1} · 안 ${z0}~${z1}`)
  {const yOut=5-h.D*(h.x1-xb)/(h.x1-h.x0),d=Math.abs(yb-yOut);/* 지하 모형이 끝나는 자리(x 371.38)에서 두 판 높이 차 */if(d>.1)say('직원(남동)','끝 이음 높이',`밖 ${yOut.toFixed(2)} · 안 ${yb} (x ${xb.toFixed(2)})`);else if(VB)console.log('직원 끝 이음 높이 차',d.toFixed(3),'m (10 cm 안)')}
  const dIn=5-yAt(h.x0);if(Math.abs(dIn-h.D)>.1)say('직원(남동)','터널 입구 깊이',`밖 ${h.D} m · 안 ${dIn.toFixed(2)} m (x ${h.x0})`)
  if(VB)console.log('직원 밖',JSON.stringify(h),'안 폭',z0,z1,'판',[xa,ya,xb,yb],'땅점',xG,'x0 깊이',dIn)}}
for(const s of bad)console.log('X',s)
console.log(`어긋남 ${bad.length}건`)
