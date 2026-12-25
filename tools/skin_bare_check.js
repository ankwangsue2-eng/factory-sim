#!/usr/bin/env node
// 방 안에서 보이는 벽 면인데 마감판이 안 붙는 토막(맨벽 세로 줄)을 찾는다. 브라우저 없이: node tools/skin_bare_check.js [층 …]  (기본 2~7·10층)
// 층 자료의 벽(edges)과 방(rooms)에 commons.js skinEnds26 을 그대로 돌려, 벽 면마다 모든 방의 판을 합친 뒤 8 cm 넘게 비는 곳을 셈(턱 옆 6 cm는 옆 판이 덮음).
// 다른 벽 몸통에 묻힌 곳(모서리)과 문 자리(doors)는 뺌.
const fs=require('fs'),path=require('path'),A=path.join(__dirname,'../lab/gpt/a26/packs/');global.window=global;window.sectionFloors12=[]
const c=fs.readFileSync(A+'commons.js','utf8'),g={};eval(c.slice(c.indexOf(' g.skinJoin26='),c.indexOf(' g.wallJoin26=')))
const V=process.argv.includes('-v'),floors=process.argv.slice(2).filter(a=>a[0]!=='-');let bad=0
for(const F of floors.length?floors:['2F','3F','4F','5F','6F','7F','10F']){
 const s=fs.readFileSync(A+'floor-'+F+'.js','utf8');eval(s.slice(0,s.indexOf('\n')));const P=window.sectionFloors12[parseInt(F)-1]
 const U=P[Object.keys(P).find(k=>/^unit/.test(k))]||{},edges=P.edges,doors=P.doors||[]
 let rooms=P.rooms||U.rooms;if(rooms&&!Array.isArray(rooms))rooms=Object.entries(rooms).flatMap(([id,r])=>r.rings.map(c=>[id,r.name,c[0]])) // 2~5층은 {번호: {name, rings}} 꼴
 if(!rooms||!edges){console.log(`- ${F} 방·벽 자료 없음`);continue}
 const cov=new Map(),R=rooms.map(([id,name,ring])=>{const inside=(a,b)=>{let r=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [u,v]=ring[j],[X,Y]=ring[i];if((v>b)!=(Y>b)&&a<(X-u)*(b-v)/(Y-v)+u)r=!r}return r};return {id,name,inside}})
 for(const r of R){const e=g.skinEnds26(edges,r.inside);for(const [k,v] of e){if(!cov.has(k))cov.set(k,[]);cov.get(k).push([v[0],v[1],r.id])}
  for(const [x,y,a,w] of e.extra){}}
 const inWall=(x,y,skip)=>edges.some(([X,Z,a,L,q],i)=>{if(i===skip||q<.04)return false;const dx=x-(X-260),dy=y-(18-Z),t=dx*Math.cos(a)+dy*Math.sin(a),n=-dx*Math.sin(a)+dy*Math.cos(a);return Math.abs(t)<L/2+.012&&Math.abs(n)<q/2+.012})
 const atDoor=(x,y)=>doors.some(d=>Math.hypot(d[0]-260-x,18-d[1]-y)<(d[3]||1.2)/2+.12)
 let n=0
 edges.forEach(([X,Z,a,L,q],i)=>{if(q<.04||L<.02)return;const xx=X-260,yy=18-Z
  for(const s of [-1,1]){const A=s===1?a:a+Math.PI,u=Math.sin(A),v=-Math.cos(A),ca=Math.cos(A),sa=Math.sin(A),iv=cov.get(i*2+(s>0?1:0))||[];let run=null
   const end=t=>{if(run&&t-run[0]>.08){n++;if(V||n<=12)console.log(`  ${F} 벽 ${i} (${(xx+ca*(run[0]+t)/2).toFixed(2)}, ${(yy+sa*(run[0]+t)/2).toFixed(2)}) 맨벽 ${(t-run[0]).toFixed(2)} m · 벽 길이 ${L.toFixed(2)} 두께 ${q} · 방 ${run[1]}`)}run=null}
   for(let t=-L/2+.005;t<L/2;t+=.02){const px=xx+ca*t+u*(q/2+.012),py=yy+sa*t+v*(q/2+.012)
    const room=R.find(r=>r.inside(xx+ca*t+u*.158,yy+sa*t+v*.158)&&r.inside(px,py))
    const bare=room&&!iv.some(([l,r])=>t>=l-.012&&t<=r+.012)&&!inWall(px,py,i)&&!atDoor(px,py)
    if(bare){if(!run)run=[t,room.id+' '+room.name]}else end(t)}
   end(L/2)}})
 console.log(`${n?'X':'O'} ${F} 맨벽 토막 ${n}곳`);bad+=n
}
console.log(`맨벽 모두 ${bad}곳`);process.exitCode=bad?1:0
