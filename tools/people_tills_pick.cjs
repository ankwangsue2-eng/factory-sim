// 건네는 자리 고르기(people_floor.cjs 가 씀): pick(기록, 원하는 옆자리, 음식 가게인지, 손님이 설 수 있나(u), 직원이 설 수 있나(u))
// → [[손님 u, 직원 u], 받는 자리면 [손님 u, 조리 u]]. 손이 만나는 곳 = 둘 가운데라서 그 가운데 자리의 걸리는 정도로 고름
'use strict';const K=90,SKEW=170 // 옆으로 1 m 옮기는 값, 둘이 1 m 비껴 서는 값
const at=(r,u)=>{let b=null;for(const c of r.cost)if(!b||Math.abs(c[0]-u)<Math.abs(b[0]-u))b=c;return b[1]+(Math.abs(b[0]-u)>.06?200:0)}
function lane(r,want,okC,okS){const L=[],cs=[],ss=[],e=r.cost.at(-1)[0]+.06;for(let u=-e;u<=e+1e-6;u+=.05){if(okC(u))cs.push(u);if(okS(u))ss.push(u)}
 for(const c of cs)for(const s of ss){const m=(c+s)/2,d=Math.abs(c-s);if(d>.5)continue;L.push([at(r,m)+K*Math.abs(m-want)+SKEW*d,c,s])}
 return L.sort((a,b)=>a[0]-b[0])}
module.exports=(r,u,food,okC,okS)=>{
 const A=lane(r,food?-u:u,okC,okS);if(!food)return A[0]?[A[0].slice(1)]:null
 const B=lane(r,u,okC,okS);let best=null,bs=1e9
 for(const a of A){if(a[0]>=bs)break;for(const b of B){if(a[0]+b[0]>=bs)break;if(b[1]-a[1]>=.72&&b[2]-a[2]>=.62){bs=a[0]+b[0];best=[a.slice(1),b.slice(1)]}}}
 return best
}
module.exports.at=at
module.exports.top=(r,k)=>{const m=(k[0]+k[1])/2;let b=r.cost[0];for(const c of r.cost)if(Math.abs(c[0]-m)<Math.abs(b[0]-m))b=c;return b[2]}
// 산 물건을 담을 봉투를 펴 놓을 옆자리: 두 사람 사이에서 26~34 cm 옆 가운데 가장 빈 곳
module.exports.bag=(r,k)=>{const m=(k[0]+k[1])/2,e=r.cost.at(-1)[0];let b=null;for(const d of [-.30,.30,-.26,.26,-.34,.34]){if(Math.abs(m+d)>e+.02)continue;const c=at(r,m+d);if(!b||c<b[1]-5)b=[d,c]}return b?b[0]:-.30}
