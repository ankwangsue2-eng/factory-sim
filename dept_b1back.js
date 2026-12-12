// 지하 1층 뒤 마감(dept_b1back.js) — 팀장 12/12 광수 16:59 '지하 1층에 전부 다 일 시켜' · 잠금 dept:B1뒤마감
// ① B1 높이를 지나는 차 램프(땅↔지하2층 IN·OUT 나선)를 B1 층 보기에 그림 — 자료 F.passRamps(tools/dept_pack.js가 실음)
//    램프 판(차로 색) + 양옆 연석·난간 벽(콘크리트 1.1 m) + 아래 받침 벽(판 밑 ~ 바닥) + 가운데 흰 점선 + 초록 곧은 화살표(층 안과 같은 모양, 점마다 경사 높이 +4 cm)
//    보이는 높이: B1 바닥(0) ~ 천장 밑(층 높이 − 0.3 m). 그 위·아래는 1층·지하2층 몫.
// 다른 B1 일(식품관 매장·둘레 창고 ring = dept_food.js, B1 반장)과 겹치지 않게 이 파일만 고침.
(function(G){'use strict';
const COLR={road:'#A9A7A0',curb:'#CFC8BC',wall:'#D9D5CD',wallTop:'#6A645C',line:'#F4F1EA',arrow:'#1E9E55',arrowEdge:'#0F5A30'};
function is(F){return F&&F.kind==='식품관'}
function build(H){const {F}=H;if(H.nav3d===false)return;rampsHere(H)}
// ---------- ① 지나가는 램프 ----------
function rampsHere(H){const {F,A,face,obox,mark,stamp}=H;const R=F.passRamps||[];if(!R.length)return;
 const Y0=F.y,TOP=F.h-.3;/* 이 층에서 보이는 높이(층 바닥 기준) */
 for(const r of R){const P=r.pts.map(p=>[p[0],p[1],p[2]-Y0]);const n=P.length;if(n<2)continue;const hw=(r.w||10.9)/2;
  // 길이·접선
  const S=[0];for(let i=1;i<n;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const TN=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return [dx/l,dz/l]});
  const at=s=>{let i=0;while(i<n-2&&S[i+1]<s)i++;const t=Math.max(0,Math.min(1,(s-S[i])/Math.max(S[i+1]-S[i],1e-6)));const u=[TN[i][0]+(TN[i+1][0]-TN[i][0])*t,TN[i][1]+(TN[i+1][1]-TN[i][1])*t];const ul=Math.hypot(u[0],u[1])||1;return{x:P[i][0]+(P[i+1][0]-P[i][0])*t,z:P[i][1]+(P[i+1][1]-P[i][1])*t,y:P[i][2]+(P[i+1][2]-P[i][2])*t,u:[u[0]/ul,u[1]/ul]}};
  // 보이는 구간 [s0,s1]: y가 0~TOP 안
  const ins=s=>{const y=at(s).y;return y>=0&&y<=TOP};let s0=null,s1=null;const L=S[n-1];for(let s=0;s<=L;s+=.25){if(ins(s)){if(s0==null)s0=s;s1=s}}
  if(s0==null)continue;
  const step=4.0;/* 곧은 구간이라 4 m 조각(폰 삼각형 8만 안 — 층 기본 7.9만) */const Q=(p,o,y)=>[p.x-p.u[1]*o,y,p.z+p.u[0]*o];
  for(let s=s0;s<s1-1e-6;s+=step){const e=Math.min(s1,s+step);const a=at(s),b=at(e);
   // 판(윗면)
   face(A.solid,[Q(a,-hw,a.y),Q(b,-hw,b.y),Q(b,hw,b.y),Q(a,hw,a.y)],[0,1,0],COLR.road);
   // 양옆: 연석(0.15) + 난간 벽(1.1 m) + 판 밑 받침 벽(바닥까지)
   for(const sg of [-1,1]){const o=sg*hw;const nrm=[-a.u[1]*sg,0,a.u[0]*sg];
    face(A.solid,[Q(a,o,0),Q(b,o,0),Q(b,o,b.y+1.1),Q(a,o,a.y+1.1)],nrm,COLR.wall);/* 바깥 면 */
    const oi=o-sg*.2;face(A.solid,[Q(b,oi,b.y),Q(a,oi,a.y),Q(a,oi,a.y+1.1),Q(b,oi,b.y+1.1)],[-nrm[0],0,-nrm[2]],COLR.wall);/* 안쪽 면(차 쪽) */
    face(A.solid,[Q(a,oi,a.y+1.1),Q(b,oi,b.y+1.1),Q(b,o,b.y+1.1),Q(a,o,a.y+1.1)],[0,1,0],COLR.wallTop);/* 벽 위 */
    const oc=oi-sg*.3;face(A.solid,[Q(a,oc,a.y+.15),Q(b,oc,b.y+.15),Q(b,oi,b.y+.15),Q(a,oi,a.y+.15)],[0,1,0],COLR.curb)}/* 연석 윗면(옆면은 생략 — 삼각형 아낌) */
   // 가운데 흰 점선(조각마다 앞 2 m 칠·뒤 2 m 빔)
   {const w=.12,m=at(Math.min(e,s+2));face(A.paint,[Q(a,-w/2,a.y+.012),Q(m,-w/2,m.y+.012),Q(m,w/2,m.y+.012),Q(a,w/2,a.y+.012)],[0,1,0],COLR.line)}}
  // 끝 막음(보이는 구간 양 끝 — 층 바닥 아래로 내려가거나 천장 위로 올라가는 곳): 판 끝 아래 받침 벽
  for(const s of [s0,s1]){const p=at(s);if(p.y<.05)continue;const a=Q(p,-hw,0),b=Q(p,hw,0);face(A.solid,[[a[0],0,a[2]],[b[0],0,b[2]],[b[0],p.y,b[2]],[a[0],p.y,a[2]]],[p.u[0]*(s===s0?-1:1),0,p.u[1]*(s===s0?-1:1)],COLR.wall)}
  // 화살표: 가는 방향(자료 점 순서 = 차 가는 방향), 12 m마다, 차로 가운데 — 점마다 그 자리 경사 높이 +4 cm
  for(let s=s0+4;s<s1-3;s+=12){const p=at(s);const AP=(da,db)=>{const q=at(s+da*1.2);return [p.x+p.u[0]*da*1.2-p.u[1]*db*1.2,q.y+.04,p.z+p.u[1]*da*1.2+p.u[0]*db*1.2]};const AE=(da,db)=>{const v=AP(da,db);v[1]-=.003;return v};const O=.05;
   face(A.paint,[AE(-1.2-O,-.25-O),AE(.3,-.25-O),AE(.3,.25+O),AE(-1.2-O,.25+O)],[0,1,0],COLR.arrowEdge);face(A.paint,[AE(1.0+O*1.6,0),AE(.25-O*.6,.7+O*1.4),AE(.25-O*.6,-.7-O*1.4)],[0,1,0],COLR.arrowEdge);
   face(A.paint,[AP(-1.2,-.25),AP(.3,-.25),AP(.3,.25),AP(-1.2,.25)],[0,1,0],COLR.arrow);face(A.paint,[AP(1.0,0),AP(.25,.7),AP(.25,-.7)],[0,1,0],COLR.arrow)}
  {const p=at((s0+s1)/2);mark&&mark('지나가는 램프',p.x,p.y+.5,p.z,-p.u[1],p.u[0])}}}
const API={is,build,rampsHere};
(G.DEPT_EXTRA=G.DEPT_EXTRA||[]).push(API);G.DEPT_B1BACK=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
