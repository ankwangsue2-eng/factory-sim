// 바깥(옥외 주차장·큰길) 겹침 검사. 브라우저에서: ?cars=1 로 연 뒤 이 글을 evaluate
(()=>{const box=c=>{const q=Cars26.head.cars[c.type].size;return {x:c.x,z:c.z,s:Math.sin(c.yaw),c:Math.cos(c.yaw),l:q[2]/2,w:q[0]/2,id:c.id,n:Cars26.head.cars[c.type].name}}
const sat=(a,b)=>{let m=1e9;for(const [p,q]of [[a,b],[b,a]]){const dx=q.x-p.x,dz=q.z-p.z,cs=Math.abs(p.s*q.s+p.c*q.c),sn=Math.abs(p.s*q.c-p.c*q.s);m=Math.min(m,p.l+q.l*cs+q.w*sn-Math.abs(dx*p.s+dz*p.c),p.w+q.l*sn+q.w*cs-Math.abs(dx*p.c-dz*p.s))}return m}
const L=DEPT_YARD.L,all=[...road26.stage.cars.values()],still=all.filter(c=>c.stall).map(box),bad=[],post=[...L.BOLLS.map(b=>['볼라드',b[0],b[1],.12]),...L.LAMPS.map(b=>['가로등',b[0],b[1],.28])]
for(const s of L.STALLS)if(s.t==='전기차')for(const o of [-.45,.45])post.push(['충전기',s.cx+s.hx*2.45+(s.hx?0:o),s.cz+s.hz*2.45+(s.hx?o:0),.07])
let near=9;still.forEach((a,i)=>{for(let j=i+1;j<still.length;j++){const d=sat(a,still[j]);near=Math.min(near,-d);if(d>0)bad.push(a.id+'/'+still[j].id+' '+d.toFixed(2))}
 for(const [n,x,z,r]of post){const dx=x-a.x,dz=z-a.z;if(Math.hypot(Math.max(0,Math.abs(dx*a.s+dz*a.c)-a.l),Math.max(0,Math.abs(dx*a.c-dz*a.s)-a.w))<r)bad.push(a.id+' '+n)}})
for(const c of all.filter(c=>c.stall)){const b=box(c),s=c.stall,e=Math.max(Math.abs((b.x-s.cx)*s.hx+(b.z-s.cz)*s.hz)+b.l-2.65,b.w-(s.hx?s.z1-s.z0:s.x1-s.x0)/2);if(e>.001)bad.push('칸밖 '+b.n+' '+e.toFixed(2))}
// 큰길: 6분 돌리며 앞뒤 틈
let gap=9,rb=0;const R=all.filter(c=>c.v0);for(let t=0;t<360*20;t++){traffic.tick(.05);for(const c of R){const v=c.v0,a=traffic.cars[v.lead],q=R.find(o=>o.v0===a);let d=(a.x-v.x)*v.dir;if(d<0)d+=235;d-=(Cars26.head.cars[c.type].size[2]+Cars26.head.cars[q.type].size[2])/2;gap=Math.min(gap,d);if(d<=0)rb++}}
return {세운차:still.length,겹침:bad.length,보기:bad.slice(0,8),가장가까운틈:+near.toFixed(2),도로차:R.length,도로겹침:rb,도로최소틈:+gap.toFixed(2)}})()
