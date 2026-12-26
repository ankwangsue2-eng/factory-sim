// 계산대마다 "건네는 자리" 고르기: node tools/people_tills.cjs <잰 폴더…>  (잰 폴더 = tools/people_tills.py 가 남긴 <층>_계산대.json 들)
// → lab/people/tills.json {층:{계산대 id:{h:진짜 상판 높이, cost:[[옆자리, 걸리는 정도, 그 길에 놓인 낮은 물건까지 친 높이],…]}}}. 쓰는 곳: tools/people_floor.cjs
// 걸리는 정도 = 그 자리에서 두 사람이 팔을 뻗을 길(±20 cm) 안에 상판보다 3 cm 넘게 솟은 물건(모니터·단말·견본)의 높이 합. 170 cm 위 간판은 뺌
'use strict';const fs=require('fs'),path=require('path'),OUT=path.join(__dirname,'../lab/people/tills.json'),all=fs.existsSync(OUT)?JSON.parse(fs.readFileSync(OUT)):{}
for(const dir of process.argv.slice(2))for(const f of fs.readdirSync(dir).filter(f=>/_계산대\.json$/.test(f))){
 const fl=f.split('_')[0],J=JSON.parse(fs.readFileSync(path.join(dir,f))),R={}
 for(const [id,o] of Object.entries(J)){
  if(!o.g||Math.max(...o.g)<0)continue
  const [,,w,d]=o.counter,n=o.nu,at=(i,j)=>o.g[j*n+i],U=i=>(i+.5)*.04-w/2-.2,V=j=>(j+.5)*.04-d/2-.2,hist={}
  for(let j=0;j<o.nv;j++)for(let i=0;i<n;i++)if(Math.abs(U(i))<w/2-.02&&Math.abs(V(j))<d/2-.02){const h=at(i,j);if(h>60&&h<130)hist[h]=(hist[h]||0)+1}
  const sum=Object.values(hist).reduce((a,b)=>a+b,0),most=Object.keys(hist).sort((a,b)=>hist[b]-hist[a])[0],h=+(hist[most]>sum*.33?most:Object.keys(hist).sort((a,b)=>a-b).find(k=>hist[k]>sum*.09))||0;if(!h)continue
  const cost=[];for(let u=-w/2+.1;u<=w/2-.1+1e-6;u+=.04){let c=0,t=h;for(let j=0;j<o.nv;j++)if(Math.abs(V(j))<d/2)for(let i=0;i<n;i++){const k=1-Math.abs(U(i)-u)/.2,y=at(i,j);if(k>0&&y>h+3&&y<170)c+=k*Math.min(40,y-h);if(k>.68&&y>t&&y<h+21)t=y}cost.push([+u.toFixed(2),Math.round(c),t/100])}
  R[id]={h:h/100,cost}
 }
 if(Object.keys(R).length)all[fl]={...all[fl],...R};console.log(fl,Object.entries(R).map(([k,r])=>k+' '+r.h+' '+r.cost.slice().sort((a,b)=>a[1]-b[1]).slice(0,3).map(c=>c.join(':')).join(' ')).join(' | ').slice(0,900))
}
fs.writeFileSync(OUT,JSON.stringify(all))
