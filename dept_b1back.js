// 지하 1층 뒤 마감(dept_b1back.js) — 팀장 12/12 광수 16:59 '지하 1층에 전부 다 일 시켜' · 잠금 dept:B1뒤마감
// ① B1 높이를 지나는 차 램프(땅↔지하2층 IN·OUT 나선)를 B1 층 보기에 그림 — 자료 F.passRamps(tools/dept_pack.js가 실음)
//    램프 판(차로 색) + 양옆 연석·난간 벽(콘크리트 1.1 m) + 아래 받침 벽(판 밑 ~ 바닥) + 가운데 흰 점선 + 초록 곧은 화살표(층 안과 같은 모양, 점마다 경사 높이 +4 cm)
//    보이는 높이: B1 바닥(0) ~ 천장 밑(층 높이 − 0.3 m). 그 위·아래는 1층·지하2층 몫.
// 다른 B1 일(식품관 매장·둘레 창고 ring = dept_food.js, B1 반장)과 겹치지 않게 이 파일만 고침.
(function(G){'use strict';
const COLR={road:'#A9A7A0',curb:'#CFC8BC',wall:'#D9D5CD',wallTop:'#6A645C',line:'#F4F1EA',arrow:'#1E9E55',arrowEdge:'#0F5A30'};
function is(F){return F&&F.kind==='식품관'}
function build(H){const {F}=H;if(H.nav3d===false)return;rampsHere(H);loopLights(H);wasteRoute(H);blockCap(H)}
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

// ---------- 둘레 고리(보행 띠 1.8 + 대차 통로 3.0 m) 기하 — dept_food.js ring과 같은 값(반장 표 나오면 맞춤) ----------
const RINGV={WALK:1.8,CART:3.0,rampZ:-79.4,rampX:254.5,PER:3.0};
const simp=(P,tol)=>{const p=P.slice();let ch=true;while(ch&&p.length>8){ch=false;for(let i=0;i<p.length&&p.length>8;i++){const a=p[(i-1+p.length)%p.length],b=p[i],c=p[(i+1)%p.length];const dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz)||1;if(Math.abs((b[0]-a[0])*dz-(b[1]-a[1])*dx)/l<tol){p.splice(i,1);ch=true;i--}}}return p};
const pArea=p=>{let A=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];A+=a[0]*b[1]-b[0]*a[1]}return A/2};
const offP=(p,d)=>{const s=pArea(p)>0?1:-1;const n=p.length;const N=i=>{const a=p[i],b=p[(i+1)%n];const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[s*dz/l,-s*dx/l]};
 return p.map((q,i)=>{const n0=N((i-1+n)%n),n1=N(i);let mx=n0[0]+n1[0],mz=n0[1]+n1[1];const ml=Math.hypot(mx,mz)||1;mx/=ml;mz/=ml;const c=Math.max(.35,mx*n1[0]+mz*n1[1]);return[q[0]+mx*d/c,q[1]+mz*d/c]})};
function ringHole(F){const o=(F.rooms||[]).find(r=>/둘레 창고/.test(r.n||''));if(!o)return null;const h=o.p[0][1];if(!h||h.length<4)return null;return simp(h,.12)}
// ---------- ② 대차 고리 천장 줄조명(대차 통로 가운데 위, 한 줄로 이어짐) ----------
function loopLights(H){const {F,A,obox,face,mark}=H;const h0=ringHole(F);if(!h0)return;const c=offP(h0,RINGV.WALK+RINGV.CART/2);const HC=(F.h||5)-.12;const y=HC-.42;
 const keep=(x,z)=>x>RINGV.rampX+.5&&z>RINGV.rampZ+.5;/* 램프 띠 쪽은 빼고 */
 for(let i=0;i<c.length;i++){const a=c[i],b=c[(i+1)%c.length];const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.4||!keep(a[0],a[1])||!keep(b[0],b[1]))continue;const ux=dx/L,uz=dz/L,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
  obox(mx,mz,ux,uz,L+.2,.4,y,.1,'#8E8A83',{blk:false,noEnds:1});{const hl=(L+.1)/2;for(const [yy,w,up] of [[y-.005,.16,false],[y+.105,.08,true]]){const nx=-uz*w,nz=ux*w;face(A.glow,[[mx-ux*hl-nx,yy,mz-uz*hl-nz],[mx+ux*hl-nx,yy,mz+uz*hl-nz],[mx+ux*hl+nx,yy,mz+uz*hl+nz],[mx-ux*hl+nx,yy,mz-uz*hl+nz]],[0,up?1:-1,0],'#FFF8EE')}}}/* 아래 빛 면 + 위에서도 보이게 윗면 빛 줄(주차층 줄조명과 같은 모양 — 층 보기는 위에서 봄) */
 {const p=c[0];mark&&mark('대차통로 줄조명',p[0],y,p[1],1,0)}}
// ---------- ③ 쓰레기 반출 길(2안 방 표 — 반장 HANDOFF): 쓰레기·분리수거(B1-23) 문 → 고리 건너 → E2 화물 EV 뒷문(→ 1층 집하장) — 갈색 점선 + 작은 갈색 화살표 + 바닥 글씨 ----------
function wasteRoute(H){const {F,LABELS,mark,paintQ}=H;const W=(F.rooms||[]).find(r=>/쓰레기/.test(r.n||'')&&!/둘레/.test(r.n||''));const ring=(F.rooms||[]).find(r=>/둘레 창고/.test(r.n||''));if(!W||!ring)return;
 const d1=(F.doors||[]).find(q=>(q.a===W.id&&q.b===ring.id)||(q.b===W.id&&q.a===ring.id));const d2=(F.doors||[]).find(q=>/E2\.화물 EV/.test(q.a+q.b)&&(q.a===ring.id||q.b===ring.id));if(!d1||!d2)return;
 const dx0=d2.p[0]-d1.p[0],dz0=d2.p[1]-d1.p[1],L0=Math.hypot(dx0,dz0)||1;const ux=dx0/L0,uz=dz0/L0;const a=[d1.p[0]+ux*.5,d1.p[1]+uz*.5],b=[d2.p[0]-ux*.5,d2.p[1]-uz*.5];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const col='#8A5A2B';
 for(let s=0;s<L-.1;s+=.9){const e=Math.min(L,s+.5),m=(s+e)/2;paintQ(a[0]+ux*m,a[1]+uz*m,ux,uz,e-s,.14,.0135,col)}
 {const m=L/2;cartArrow(H,a[0]+ux*m,a[1]+uz*m,ux,uz,col,.75)}
 /* 바닥 글씨: 쓰레기실 문 옆 고리 보행 띠(문에서 2.4 m 옆) — 고리 따라 */const nx=-uz,nz=ux;LABELS.push({t:'쓰레기 반출',x:a[0]+ux*(L/2)+nx*2.4,z:a[1]+uz*(L/2)+nz*2.4,y:.016,w:2.4,h:.6,kind:'paint',rot:Math.atan2(nx,nz)+Math.PI/2,fg:col});
 mark&&mark('쓰레기 반출 길',(a[0]+b[0])/2,.05,(a[1]+b[1])/2,-uz,ux)}
// ---------- ④ 막음(빈 공간 — 사람 안 감, 2안 B1-27·28): 경계 벽 위 1.2 m에 짙은 덮개(층 보기 잘린 벽 윗면 색) — 텅 빈 회색 바닥 대신 '막힌 덩어리'로 보이게. 램프 띠(북 z<−79.4·서 x<254.5)는 램프가 보이게 뺌 ----------
function clipRect(P,x0,z0,x1,z1){let out=P.slice();const edges=[[p=>p[0]>=x0,(a,b)=>{const t=(x0-a[0])/(b[0]-a[0]);return[x0,a[1]+(b[1]-a[1])*t]}],[p=>p[1]>=z0,(a,b)=>{const t=(z0-a[1])/(b[1]-a[1]);return[a[0]+(b[0]-a[0])*t,z0]}],[p=>p[0]<=x1,(a,b)=>{const t=(x1-a[0])/(b[0]-a[0]);return[x1,a[1]+(b[1]-a[1])*t]}],[p=>p[1]<=z1,(a,b)=>{const t=(z1-a[1])/(b[1]-a[1]);return[a[0]+(b[0]-a[0])*t,z1]}]];
 for(const [inside,cut] of edges){const inp=out;out=[];for(let i=0;i<inp.length;i++){const a=inp[i],b=inp[(i+1)%inp.length];const ia=inside(a),ib=inside(b);if(ia)out.push(a);if(ia!==ib)out.push(cut(a,b))}if(!out.length)break}return out}
function blockCap(H){const {F,paintPoly,A,mark}=H;for(const r of (F.rooms||[])){if(!/^막음/.test(r.n||''))continue;for(const pg of r.p){const c=clipRect(pg[0],RINGV.rampX,RINGV.rampZ,1e4,1e4);if(c.length<3)continue;paintPoly([c],1.205,'#6A645C',A.solid);mark&&mark('막음 덮개',c[0][0],1.2,c[0][1],0,-1)}}}
// 작은 바닥 화살표(대차·후방 길 — 노랑, 쓰레기 길 — 갈색): 몸 0.24·머리 0.6 m 폭, 길이 1.1 m×s, 짙은 테
function cartArrow(H,x,z,dx,dz,col,s){const {A,face}=H;col=col||'#D9B23A';s=s||1;const nx=-dz,nz=dx;const P=(u,v,y)=>[x+dx*u*s+nx*v*s,y,z+dz*u*s+nz*v*s];const y=.0145,O=.04;
 face(A.paint,[P(-.6-O,-.12-O,y-.002),P(.15,-.12-O,y-.002),P(.15,.12+O,y-.002),P(-.6-O,.12+O,y-.002)],[0,1,0],'#2B2D30');face(A.paint,[P(.55+O*1.6,0,y-.002),P(.1-O*.6,.3+O*1.4,y-.002),P(.1-O*.6,-.3-O*1.4,y-.002)],[0,1,0],'#2B2D30');
 face(A.paint,[P(-.6,-.12,y),P(.15,-.12,y),P(.15,.12,y),P(-.6,.12,y)],[0,1,0],col);face(A.paint,[P(.55,0,y),P(.1,.3,y),P(.1,-.3,y)],[0,1,0],col)}
const API={is,build,rampsHere,loopLights,wasteRoute,cartArrow:(H,x,z,dx,dz)=>cartArrow(H,x,z,dx,dz,'#D9B23A',1)};
(G.DEPT_EXTRA=G.DEPT_EXTRA||[]).push(API);G.DEPT_B1BACK=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
