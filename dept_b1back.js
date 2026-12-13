// 지하 1층 뒤 마감(dept_b1back.js) — 팀장 12/12 광수 16:59 '지하 1층에 전부 다 일 시켜' · 잠금 dept:B1뒤마감
// ① B1 높이를 지나는 차 램프(땅↔지하2층 IN·OUT 나선)를 B1 층 보기에 그림 — 자료 F.passRamps(tools/dept_pack.js가 실음)
//    램프 판(차로 색) + 양옆 연석·난간 벽(콘크리트 1.1 m) + 아래 받침 벽(판 밑 ~ 바닥) + 가운데 흰 점선 + 초록 곧은 화살표(층 안과 같은 모양, 점마다 경사 높이 +4 cm)
//    보이는 높이: B1 바닥(0) ~ 천장 밑(층 높이 − 0.3 m). 그 위·아래는 1층·지하2층 몫.
// 다른 B1 일(식품관 매장·둘레 창고 ring = dept_food.js, B1 반장)과 겹치지 않게 이 파일만 고침.
(function(G){'use strict';
const COLR={road:'#A9A7A0',curb:'#CFC8BC',wall:'#D9D5CD',wallTop:'#6A645C',line:'#F4F1EA',arrow:'#1E9E55',arrowEdge:'#0F5A30'};
function is(F){return F&&F.kind==='식품관'}
function build(H){const {F}=H;if(H.nav3d===false)return;rampsHere(H);loopLights(H);wasteRoute(H);blockCap(H);staffPark(H)}
function nav(H){staffParkNav(H)}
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
const untangle=P=>{/* 띄운 고리가 꺾인 홈(직원 EV 문 길 등)에서 스스로 꼬여 생긴 작은 고리(흰 삼각형)를 잘라냄 — 광수 12/13 ⑦ */let p=P.slice(),go=true,g=0;const X=(a,b,c,d)=>{const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],den=r[0]*s[1]-r[1]*s[0];if(Math.abs(den)<1e-9)return null;const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/den,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den;return t>1e-6&&t<1-1e-6&&u>1e-6&&u<1-1e-6?[a[0]+r[0]*t,a[1]+r[1]*t]:null};
 while(go&&g++<200&&p.length>4){go=false;const n=p.length;for(let i=0;i<n&&!go;i++)for(let k=2;k<=Math.min(14,n-2)&&!go;k++){const j=(i+k)%n,q=X(p[i],p[(i+1)%n],p[j],p[(j+1)%n]);if(!q)continue;const keep=[];for(let m=0;m<n-k;m++)keep.push(p[(j+1+m)%n]);keep.push(q);p=keep;go=true}}return p};
const offP0=(p,d)=>{const s=pArea(p)>0?1:-1;const n=p.length;const N=i=>{const a=p[i],b=p[(i+1)%n];const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[s*dz/l,-s*dx/l]};
 return p.map((q,i)=>{const n0=N((i-1+n)%n),n1=N(i);let mx=n0[0]+n1[0],mz=n0[1]+n1[1];const ml=Math.hypot(mx,mz)||1;mx/=ml;mz/=ml;const c=Math.max(.35,mx*n1[0]+mz*n1[1]);return[q[0]+mx*d/c,q[1]+mz*d/c]})};
const mergeShort=(P,m)=>{/* 0.7 m보다 짧은 변(문 길 홈의 잔 계단)은 두 끝을 가운데 한 점으로 — 띄운 선이 톱니처럼 꺾이지 않게 */let p=P.slice(),ch=true;while(ch&&p.length>6){ch=false;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(Math.hypot(b[0]-a[0],b[1]-a[1])<m){p.splice(i,1,[(a[0]+b[0])/2,(a[1]+b[1])/2]);p.splice((i+1)%(p.length),1);ch=true;break}}}return p};
const offP=(p,d)=>untangle(offP0(mergeShort(p,.7),d));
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
 const onZ=(x,z)=>!!(H.onZebra&&H.onZebra(x,z,.75))/* 건널목·정지선 위는 끊음(13일 ㉖ 덧 — 건널목이 두 문을 곧게 이어 점선이 줄무늬 위를 가로질렀음) */;for(let s=0;s<L-.1;s+=.9){const e=Math.min(L,s+.5),m=(s+e)/2;if(!onZ(a[0]+ux*m,a[1]+uz*m))paintQ(a[0]+ux*m,a[1]+uz*m,ux,uz,e-s,.14,.0135,col)}
 {const m=L/2;if(!onZ(a[0]+ux*m,a[1]+uz*m))cartArrow(H,a[0]+ux*m,a[1]+uz*m,ux,uz,col,.75)}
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

// ---------- ⑤ 직원 주차 3안(광수 12/12 18:43 '3안ㄱㄱ', 승인 docs/dept/승인/평면_2026-12-12_B1직원주차_3안.md) ----------
// 방 '직원 주차장(직원 전용 램프 포함)'(spec.py) 안: 직원 전용 램프(F.staffRamp — 남동 땅 ↔ 지하1층, 두 방향 6.5 m) · 카드 차단기 · 칸 줄 3(장애인 3·경차·전기차 5) · 한 방향 고리 차로(램프 발 → 남쪽 차로 서 → 서쪽 통로 북 → 북쪽 차로 동 → 동쪽 통로 남 → 램프) · 북쪽 직원 보행 띠(직원 출입문 → 고리) · 줄조명·화살표·과속방지턱·진입금지
// 1안(광수 12/13 11:43 '1안 주차보행로하고 주차선 있는 곳 다 둘러', 승인 docs/dept/승인/평면_2026-12-13_B1직원주차_보행띠_1안.md): 칸 깊이 5.0·차로 5.0·보행 띠 1.8 m — 칸 줄 앞마다 띠, 가운데 블록 둘레 띠, 건널목 같은 간격
const SPK={A:[40.5,45.5],BA:[45.5,47.3],L1:[47.3,52.3],BB1:[52.3,54.1],B1:[54.1,59.1],B2:[59.1,64.1],BB2:[64.1,65.9],L2:[65.9,71.0],WA:[254.5,260.5],EA:[322.0,330.0],SW:2.7,BW:1.8,WEND:[269.4,271.2],EEND:[320.2,322.0],ANO:[326,362]};
function spRoom(F){return (F.rooms||[]).find(r=>/^직원 주차장/.test(r.n||''))}
const spIx=(H,r)=>{const o=H.ROOM&&H.ROOM.get(r.id);return o?o.ix:-9};
function spStalls(F){const r=spRoom(F);if(!r)return[];const S=[];const W=SPK.SW;let X1=-1e9;for(const p of r.p[0][0])X1=Math.max(X1,p[0]);const door=(F.doors||[]).find(d=>d.a===r.id||d.b===r.id);const gx=door?door.p[0]:317.4;
 const row=(x0,x1,z0,z1,f)=>{const n=Math.floor((x1-x0+1e-6)/W);const w=(x1-x0)/n;for(let k=0;k<n;k++){const a=x0+k*w;if(f.skip&&f.skip(a,a+w))continue;S.push({x0:a,x1:a+w,z0,z1,fz:f.fz})}};
 /* 북쪽 줄(앞 = 남): 직원 문 정면 1.8 m 길 틈 · SE 계단 옆(벽이 z 42까지 내려옴, x 326~362)은 칸 없음 */row(256.0,gx-SPK.BW/2,SPK.A[0],SPK.A[1],{fz:1});row(gx+SPK.BW/2,SPK.ANO[0],SPK.A[0],SPK.A[1],{fz:1});row(SPK.ANO[1],X1-.3,SPK.A[0],SPK.A[1],{fz:1});
 /* 가운데 등 맞댄 두 줄 — 서쪽 끝 띠(SW 부속실 문 앞 x 269.4~271.2)·동쪽 끝 띠(x 320.2~322) 비움, B2 서쪽 자투리(SW 계단 남쪽)는 칸 */row(SPK.WEND[1],SPK.EEND[0],SPK.B1[0],SPK.B1[1],{fz:-1});row(SPK.WA[1],SPK.WEND[0],SPK.B2[0],SPK.B2[1],{fz:1});row(SPK.WEND[1],SPK.EEND[0],SPK.B2[0],SPK.B2[1],{fz:1});
 row(SPK.EA[1],X1-.3,SPK.B1[0],SPK.B1[1],{fz:-1});/* 동쪽 한 줄(램프 옆은 빗금) *//* 동쪽 한 줄(램프 옆은 빗금) */  /* 피난계단(SW·SE 코어) 위에 그려진 칸 뺌(광수 12/13 — 계단 위에 주차 칸) — 코어 부품 네모와 겹치는 칸만 */{const cb=[];for(const c of (F.cores||[]))for(const q of c.parts){let a=[1e9,1e9,-1e9,-1e9];for(const pg of q.p)for(const p of pg[0]){a[0]=Math.min(a[0],p[0]);a[1]=Math.min(a[1],p[1]);a[2]=Math.max(a[2],p[0]);a[3]=Math.max(a[3],p[1])}cb.push(a)}for(let i=S.length-1;i>=0;i--){const q=S[i];if(cb.some(a=>q.x0<a[2]-.02&&q.x1>a[0]+.02&&q.z0<a[3]-.02&&q.z1>a[1]+.02))S.splice(i,1)}/* 뺀 자리 옆 자투리(칸 폭 안 되는 틈, 0.6~2.45 m)는 빗금(SE 피난계단 2안 12/13 — 계단 옆 빈 아스팔트 조각 0) */for(const a of cb){const zs=[...new Set(S.filter(q=>q.z0<a[3]-.02&&q.z1>a[1]+.02).map(q=>q.z0+','+q.z1+','+q.fz))];for(const k of zs){const [z0,z1,fz]=k.split(',').map(Number);const R_=S.filter(q=>q.z0===z0&&q.z1===z1);const L_=R_.filter(q=>q.x1<=a[0]+.02).reduce((m,q)=>Math.max(m,q.x1),-1e9),Rt=R_.filter(q=>q.x0>=a[2]-.02).reduce((m,q)=>Math.min(m,q.x0),1e9);for(const [g0,g1] of [[L_,a[0]],[a[2],Rt]])if(g1-g0>=.6&&g1-g0<2.45)S.push({x0:g0,x1:g1,z0,z1,fz,dead:1})}}}
 // 종류: 장애인 = 직원 출입문(보행 띠 틈) 가장 가까운 북쪽 줄 3칸(3.3 m 이상으로 넓힘 — 이웃 둘 합침), 전기차 5 = 동쪽 줄 끝, 경차 ≤10 % = 서쪽 끝
 const nA=S.filter(q=>q.fz===1&&q.z0===SPK.A[0]).sort((p,q)=>Math.abs((p.x0+p.x1)/2-gx)-Math.abs((q.x0+q.x1)/2-gx));
 const dis=[];for(const q of nA){if(dis.length>=3)break;const nb=S.find(o=>o!==q&&o.z0===q.z0&&!o.t&&!o.dead&&Math.abs(o.x0-q.x1)<.01&&!dis.includes(o));if(!nb||q.t)continue;q.x1=q.x0+3.4;nb.x0=q.x1;nb.t='';q.t='장애인';dis.push(q)}
 /* 합친 짝: 장애인 칸 3.3 m 이상 되게 이웃 칸을 깎음(나머지 깎인 칸은 2.4 m 미만이면 빗금) */for(const q of S)if(!q.t&&q.x1-q.x0<2.4)q.dead=1;
 const live=S.filter(q=>!q.dead);const ev=live.filter(q=>!q.t&&q.z0===SPK.B1[0]&&q.x0>=SPK.EA[1]).sort((p,q)=>q.x0-p.x0).slice(0,5);for(const q of ev)q.t='전기차';
 const nC=Math.floor(live.length*.1);const cm=live.filter(q=>!q.t&&q.z0===SPK.B2[0]).sort((p,q)=>p.x0-q.x0).slice(0,nC);
 /* 경차 칸 = 진짜 경차 크기(광수 12/13 11:07 '경차 크기가 아닌데 경차라고 적힌 게 있다'): 서쪽 끝 이어진 일반 칸 자리를 폭 2.3~2.49 m(일반형 2.5 m 미만 — 경차만 들어감, 법 경형 2.0×3.6 이상)로 다시 나눔 → 같은 길이에 칸 +1. 경차 ≤10 % 지킴 */
 {const runs=[];for(const q of cm.slice().sort((p,q)=>p.x0-q.x0)){const r_=runs[runs.length-1];if(r_&&Math.abs(r_[r_.length-1].x1-q.x0)<.02)r_.push(q);else runs.push([q])}let done=0;
  for(const run of runs){if(done>=nC)break;const a=run[0].x0,b=run[run.length-1].x1,L=b-a,z0=run[0].z0,z1=run[0].z1,fz=run[0].fz;let k=Math.min(Math.ceil(L/2.49-1e-6),nC-done),g=0,wK=0,wG=0;
   for(;k>0;k--){for(g=0;g<=run.length;g++){wK=g?2.4:L/k;if(!g&&wK>=2.0&&wK<2.5)break;if(g){wG=(L-k*wK)/g;if(wG>=2.7&&wG<=3.2)break}}if(g<=run.length)break}/* 경차 k칸(폭 2.0~2.49) + 남는 길이 = 일반 칸 g(폭 2.7~3.2) */
   if(k<=0)continue;for(const q of run)S.splice(S.indexOf(q),1);for(let i=0;i<k;i++)S.push({x0:a+i*wK,x1:a+(i+1)*wK,z0,z1,fz,t:'경차'});for(let i=0;i<g;i++)S.push({x0:a+k*wK+i*wG,x1:a+k*wK+(i+1)*wG,z0,z1,fz});done+=k}}
 return S}
// 보행 띠·건널목 자료(1안): bands = [x0,x1,z0,z1,차로 쪽(+1 남·-1 북·0 없음)], xw = {x,z,ax(건너는 방향),L,W,why}
function spWalk(F){const r=spRoom(F);if(!r)return{bands:[],xw:[],gx:317.4};let X1=-1e9;for(const p of r.p[0][0])X1=Math.max(X1,p[0]);const door=(F.doors||[]).find(d=>(d.a===r.id||d.b===r.id)&&/B1-13/.test(d.a+d.b));const gx=door?door.p[0]:317.4,dz=door?door.p[1]:30.7;const h=SPK.BW/2,xe=X1-.3;
 const bands=[[256.0,SPK.ANO[0],SPK.BA[0],SPK.BA[1],1],[SPK.ANO[1],xe,SPK.BA[0],SPK.BA[1],1],/* 북쪽 줄 앞 */
  [SPK.WEND[0],SPK.EEND[1],SPK.BB1[0],SPK.BB1[1],-1],[SPK.EA[1],xe,SPK.BB1[0],SPK.BB1[1],-1],/* 가운데 블록·동쪽 줄 북쪽 앞 */
  [SPK.WA[1],SPK.EEND[1],SPK.BB2[0],SPK.BB2[1],1],/* 가운데 블록 남쪽 앞 */
  [SPK.WEND[0],SPK.WEND[1],SPK.BB1[1],SPK.BB2[0],0],[SPK.EEND[0],SPK.EEND[1],SPK.BB1[1],SPK.BB2[0],0],/* 블록 양 끝(서 = SW 부속실 문 앞) */
  [gx-h,gx+h,dz,SPK.BA[0],0]];/* 직원 문 → 북쪽 줄 틈 → 띠 */
 const zL=(SPK.L1[0]+SPK.L1[1])/2,LL=SPK.L1[1]-SPK.L1[0];const xw=[];
 const wx=(SPK.WEND[0]+SPK.WEND[1])/2;for(const [x,why] of [[wx,'블록 서쪽 끝'],[(wx+gx)/2,'가운데'],[gx,'직원 문 정면'],[(SPK.ANO[1]+xe)/2,'동쪽 줄']])xw.push({x:+x.toFixed(2),z:zL,ax:'z',L:LL,W:SPK.BW,why});/* 북쪽 차로 건널목 = 같은 간격(서쪽 끝 ~ 문 사이 둘로 나눔) + 동쪽 줄 */
 xw.push({x:(SPK.EA[0]+SPK.EA[1])/2,z:(SPK.BB1[0]+SPK.BB1[1])/2,ax:'x',L:SPK.EA[1]-SPK.EA[0],W:SPK.BW,why:'동쪽 통로'});
 return{bands,xw,gx,dz,door}}
// 검사(dept_check B1): 칸마다 띠에 닿음(앞 쪽 띠) · 띠 끝마다 다른 띠·건널목·문 · 직원 문 건널목 정렬 0.2 m · 건널목 양 끝 띠 위
function spCheck(F){const S=spStalls(F).filter(q=>!q.dead),W_=spWalk(F);const bad=[];const inB=(x,z,e)=>W_.bands.some(b=>x>=b[0]-e&&x<=b[1]+e&&z>=b[2]-e&&z<=b[3]+e);
 for(const q of S){const cx=(q.x0+q.x1)/2,fz=q.fz>0?q.z1+.3:q.z0-.3;if(!inB(cx,fz,.05))bad.push(`칸 (${cx.toFixed(1)},${q.z0}) 앞 띠 없음`)}
 for(const x of W_.xw){const e=x.L/2+.3;const ends=x.ax==='z'?[[x.x,x.z-e],[x.x,x.z+e]]:[[x.x-e,x.z],[x.x+e,x.z]];for(const [a,b] of ends)if(!inB(a,b,.05))bad.push(`건널목 ${x.why} 끝 (${a.toFixed(1)},${b.toFixed(1)}) 띠 밖`)}
 if(!W_.xw.some(x=>x.ax==='z'&&Math.abs(x.x-W_.gx)<=.2))bad.push('직원 문 정면 건널목 없음');
 const xs=W_.xw.filter(x=>x.ax==='z'&&x.why!=='동쪽 줄').map(x=>x.x).sort((a,b)=>a-b);const gaps=xs.slice(1).map((v,i)=>v-xs[i]);if(gaps.length&&Math.max(...gaps)-Math.min(...gaps)>1.0)bad.push('건널목 간격 다름 '+gaps.map(v=>v.toFixed(1)).join('/'));
 return{ok:!bad.length,name:'지하1층 직원 주차 보행 띠 1안(칸마다 띠·건널목 양 끝 띠·문 정면·같은 간격)',detail:bad.length?bad.slice(0,6).join(' / '):`칸 ${S.length} · 띠 ${W_.bands.length} · 건널목 ${W_.xw.length}(간격 ${gaps.map(v=>v.toFixed(1)).join('/')} m)`}}
function staffPark(H){const {F,A,face,obox,paintQ,mark,LABELS,cylA,box}=H;const r=spRoom(F);const R=F.staffRamp;if(!r||!R)return;const HC=(F.h||5)-.12;
 // 칸
 const S=spStalls(F);const LN='#F4F1EA';
 for(const q of S){const cx=(q.x0+q.x1)/2,cz=(q.z0+q.z1)/2,w=q.x1-q.x0,d=q.z1-q.z0;
  if(q.dead){for(let k=0;k<3;k++)paintQ(q.x0+w*(k+.5)/3,cz,.5,.866,d*.9,.12,.0118,'#D9B23A');continue}
  if(q.t==='장애인')paintQ(cx,cz,1,0,w-.1,d-.1,.0112,'#3A5F8F');else if(q.t==='전기차')paintQ(cx,cz,1,0,w-.1,d-.1,.0112,'#5E8F76');
  for(const x of (S.some(o=>o!==q&&!o.dead&&o.z0===q.z0&&Math.abs(o.x0-q.x1)<.02)?[q.x0]:[q.x0,q.x1]))paintQ(x,cz,0,1,d,.12,.0125,LN);/* 이웃과 같은 선은 한 번만(삼각형 아낌) */paintQ(cx,q.fz>0?q.z0:q.z1,1,0,w,.12,.0125,LN);/* 칸 선(앞은 트임) */
  const bz=q.fz>0?q.z0+.55:q.z1-.55;{const fz_=q.fz>0?1:-1,zf=bz+fz_*.075;face(A.solid,[[cx-.8,.12,bz-.075],[cx+.8,.12,bz-.075],[cx+.8,.12,bz+.075],[cx-.8,.12,bz+.075]],[0,1,0],'#D9B23A');0}/* 멈춤턱(차 뒷바퀴) — 윗면·앞면만(삼각형 아낌) */
  if(q.t==='장애인')LABELS.push({t:'@wheel',x:cx,z:cz,y:.013,h:.9,kind:'paint',rot:q.fz>0?Math.PI:0,fg:'#F4F1EA'});else if(q.t==='전기차')LABELS.push({t:'@ev',x:cx,z:cz,y:.013,h:.9,kind:'paint',rot:q.fz>0?Math.PI:0,fg:'#F4F1EA'});else if(q.t==='경차')LABELS.push({t:'경차',x:cx,z:cz,y:.013,h:.45,kind:'paint',rot:q.fz>0?Math.PI:0,fg:'#F4F1EA'})}/* 경차 = 바닥 글씨(지하 2~5층과 같은 글씨, 옛 회색 막대 없앰) */
 mark('직원주차 칸',(S[0].x0+S[0].x1)/2,0,(S[0].z0+S[0].z1)/2,0,1);{const d=S.find(q=>q.t==='장애인');if(d)mark('직원주차 장애인칸',(d.x0+d.x1)/2,0,(d.z0+d.z1)/2,0,1)}
 // 기둥(칸 줄 등 자리, 3칸마다 — 10.8 m 안팎) + 기둥 번호 없음
 const CC='#EDE8DF';for(const z of [SPK.A[0]-.05,(SPK.B1[1]+SPK.B2[0])/2])for(let x=262;x<370;x+=10.8){if(z!==SPK.A[0]-.05&&(x>SPK.EA[0]-.5&&x<SPK.EA[1]+.5))continue;obox(x,z,1,0,.6,.6,0,HC,CC,{noTop:1})}
 mark('직원주차 기둥',262,1,SPK.A[0],0,1);
 // SE 계단 옆 북쪽 줄 빈 자리(벽이 z 42까지 내려와 칸 못 둠, x 326~362 — 계단 몸통 빼고) = 노란 빗금(차·사람 안 섬, 빈 바닥 0)
 for(const [x0,x1] of [[SPK.ANO[0],340.2],[350.2,SPK.ANO[1]]]){const z0=42.15,z1=SPK.BA[0]-.1;paintQ((x0+x1)/2,z0+.04,1,0,x1-x0,.12,.0118,'#D9B23A');paintQ((x0+x1)/2,z1-.04,1,0,x1-x0,.12,.0118,'#D9B23A');for(let x=x0+.6;x<x1-.3;x+=1.2)paintQ(x,(z0+z1)/2,.5,.866,(z1-z0)*1.1,.12,.0118,'#D9B23A')}
 // 보행 띠 1안 + 건널목(spWalk — 그림과 검사가 같은 자료)
 {const W_=spWalk(F);const BC='#A9CBE3',WL='#F4F1EA';
  for(const b of W_.bands){paintQ((b[0]+b[1])/2,(b[2]+b[3])/2,1,0,b[1]-b[0],b[3]-b[2],.011,BC);if(b[4])paintQ((b[0]+b[1])/2,b[4]>0?b[3]-.04:b[2]+.04,1,0,b[1]-b[0],.07,.0118,WL)}/* 하늘색 띠 + 차로 쪽 흰 테 */
  for(const x of W_.xw){const L=x.L,n=Math.max(2,Math.floor(L/.9));for(let k=0;k<n;k++){const u=-L/2+(k+.5)*L/n;if(x.ax==='z')paintQ(x.x,x.z+u,1,0,x.W,.45,.0115,BC);else paintQ(x.x+u,x.z,0,1,x.W,.45,.0115,BC)}/* 줄무늬 = 차 가는 방향과 나란 */
   for(const sg of [-1,1]){const o=x.W/2+1.0;if(x.ax==='z')paintQ(x.x+sg*o,x.z,0,1,L,.3,.0125,WL);else paintQ(x.x,x.z+sg*o,1,0,L,.3,.0125,WL)}}/* 정지선 양쪽 */
  mark('직원주차 보행띠',W_.gx,0,SPK.BA[0],0,1);mark('직원주차 건널목',W_.gx,0,(SPK.L1[0]+SPK.L1[1])/2,0,1)}
 // 차로 줄조명(고리 한 줄) — 주차층 줄조명과 같은 모양
 const lite=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0);const ux=(x1-x0)/L,uz=(z1-z0)/L,mx=(x0+x1)/2,mz=(z0+z1)/2;obox(mx,mz,ux,uz,L,.4,HC-.42,.1,'#8E8A83',{blk:false,noEnds:1});const hl=L/2-.05;for(const [yy,w,up] of [[HC-.425,.16,false],[HC-.315,.08,true]]){const nx=-uz*w,nz=ux*w;face(A.glow,[[mx-ux*hl-nx,yy,mz-uz*hl-nz],[mx+ux*hl-nx,yy,mz+uz*hl-nz],[mx+ux*hl+nx,yy,mz+uz*hl+nz],[mx-ux*hl+nx,yy,mz-uz*hl+nz]],[0,up?1:-1,0],'#FFF8EE')}};
 const zl1=(SPK.L1[0]+SPK.L1[1])/2,zl2=(SPK.L2[0]+SPK.L2[1])/2,xw=(SPK.WA[0]+SPK.WA[1])/2,xe=(SPK.EA[0]+SPK.EA[1])/2;
 lite(xw,zl1,373.5,zl1);lite(xw,zl2,329.5,zl2);lite(xw,zl1,xw,zl2);lite(xe,zl1,xe,zl2);mark('직원주차 줄조명',300,HC-.4,zl1,0,1);
 // 화살표(블록 가운데, 한 방향 고리) + 과속방지턱(남쪽 차로 가운데) + 동쪽 막다른 차로(양방향) 표시 없음
 const arw=H.arrow;arw(292,zl2,-1,0,.016,1.2);arw(xw,(zl1+zl2)/2,0,-1,.016,1.2);arw(291,zl1,1,0,.016,1.2);arw(xe,(zl1+zl2)/2,0,1,.016,1.2);
 {const n_=12,W_=SPK.L2[1]-SPK.L2[0]-.3;for(let k=0;k<n_;k++){const v=-W_/2+(k+.5)*W_/n_;obox(304,zl2+v,1,0,.35,W_/n_,0,.05,k%2?'#2B2D30':'#D9B23A',{blk:false})}mark('직원주차 과속방지턱',304,0,zl2,1,0)}
 // 진입금지: 북쪽 차로 서쪽 끝(서쪽 통로에서 거꾸로 못 들어가게) 바닥 글씨 대신 매단 원판
 noEntryDisc(H,SPK.WA[1]+1.2,zl1,1,0);
 // 직원 전용 램프(F.staffRamp) — 판·난간 벽·받침 벽·가운데 실선·화살표 2(올라감·내려감), 차단기 2(들어감·나감)
 staffRamp(H,R);
 // 램프 옆 빗금(동쪽 줄 뒤 Z 59.1~64.4 — 램프 벽과 칸 사이)
 {let X1=-1e9;for(const p of r.p[0][0])X1=Math.max(X1,p[0]);for(let x=SPK.EA[1]+.6;x<X1-.6;x+=1.2)paintQ(x,(SPK.B2[0]+64.5)/2,.5,.866,(64.5-SPK.B2[0])*1.1,.12,.0118,'#D9B23A')/* 램프 벽(z 64.5)까지 */}}
function noEntryDisc(H,x,z,fx,fz){const {A,face,obox,hangRec,F}=H;const y=2.35,R_=.3,N=16,HC=(F.h||5)-.12;hangRec&&hangRec('진입금지',x,y,z,fx,fz,.62,.62);const Q=(t,v,d)=>[x+(-fz)*Math.cos(t)*v+fx*d,y+Math.sin(t)*v,z+fx*Math.cos(t)*v+fz*d];
 for(let i=0;i<N;i++){const t0=i/N*Math.PI*2,t1=(i+1)/N*Math.PI*2;face(A.solid,[Q(0,0,.012),Q(t1,R_,.012),Q(t0,R_,.012)].reverse(),[fx,0,fz],'#C8102E');face(A.solid,[Q(0,0,-.012),Q(t0,R_,-.012),Q(t1,R_,-.012)].reverse(),[-fx,0,-fz],'#8E9196')}
 {const B=(u,v)=>[x+(-fz)*u+fx*.016,y+v,z+fx*u+fz*.016];face(A.solid,[B(-.21,-.055),B(.21,-.055),B(.21,.055),B(-.21,.055)].reverse(),[fx,0,fz],'#FFFFFF')}
 obox(x,z,1,0,.018,.018,y+R_,HC-(y+R_),'#9EA3A8',{blk:false})}
function staffRamp(H,R){const {F,A,face,obox,mark,stamp,cylA,LABELS}=H;const P=R.pts;const TOP=(F.h||5)-.3;const hw=(R.w||6.5)/2;
 const n=P.length;const at=x=>{for(let i=0;i<n-1;i++)if(x<=P[i+1][0]||i===n-2){const t=Math.max(0,Math.min(1,(x-P[i][0])/(P[i+1][0]-P[i][0])));return P[i][2]+(P[i+1][2]-P[i][2])*t}};
 const z0=P[0][1]-hw,z1=P[0][1]+hw,xA=P[0][0],xB=P[n-1][0];
 const xs=[xA];for(const p of P.slice(1))xs.push(p[0]);/* 꺾이는 점마다 */const xsVis=[];for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1];const ya=at(a),yb=at(b);if(ya>=TOP)break;const bb=yb>TOP?a+(b-a)*(TOP-ya)/(yb-ya):b;xsVis.push([a,bb])}
 const COLR2={road:'#A9A7A0',wall:'#D9D5CD',top:'#6A645C'};
 for(const [a,b] of xsVis){const ya=at(a),yb=at(b);
  face(A.solid,[[a,ya,z0],[a,ya,z1],[b,yb,z1],[b,yb,z0]],[0,1,0],COLR2.road);
  // 북쪽 난간 벽(차 쪽·바깥·위) + 판 밑 받침(바닥까지)
  const zw=z0;face(A.solid,[[a,0,zw-.2],[b,0,zw-.2],[b,yb+1.1,zw-.2],[a,ya+1.1,zw-.2]],[0,0,-1],COLR2.wall);face(A.solid,[[b,yb,zw],[a,ya,zw],[a,ya+1.1,zw],[b,yb+1.1,zw]],[0,0,1],COLR2.wall);face(A.solid,[[a,ya+1.1,zw-.2],[a,ya+1.1,zw],[b,yb+1.1,zw],[b,yb+1.1,zw-.2]],[0,1,0],COLR2.top);
  // 가운데 노랑 실선(두 방향)
  face(A.paint,[[a,ya+.012,P[0][1]-.06],[a,ya+.012,P[0][1]+.06],[b,yb+.012,P[0][1]+.06],[b,yb+.012,P[0][1]-.06]],[0,1,0],'#D9B23A')}
 // 막힘(사람 안 감): 램프 판 전체
 stamp((xA+xB)/2,P[0][1],1,0,(xB-xA)/2,hw);
 // 화살표: 남쪽 차선 = 내려옴(서쪽으로), 북쪽 차선 = 올라감(동쪽으로) — 점마다 경사 높이 +4 cm
 const arr=(x,z,dx)=>{const C='#1E9E55',E='#0F5A30',s=1.2;const AP=(da,db,e)=>{const xx=x+dx*da*s;return [xx,at(xx)+.04-(e?.003:0),z+db*s]};
  face(A.paint,[AP(-1.2-.05,-.3,1),AP(.3,-.3,1),AP(.3,.3,1),AP(-1.2-.05,.3,1)].map(p=>p),[0,1,0],E);face(A.paint,[AP(1.08,0,1),AP(.22,.77,1),AP(.22,-.77,1)],[0,1,0],E);
  face(A.paint,[AP(-1.2,-.25),AP(.3,-.25),AP(.3,.25),AP(-1.2,.25)],[0,1,0],C);face(A.paint,[AP(1.0,0),AP(.25,.7),AP(.25,-.7)],[0,1,0],C)};
 for(const x of [337,349]){arr(x,P[0][1]+hw/2,-1);arr(x+4,P[0][1]-hw/2,1)}
 // 아래 끝 바닥 칠 '직원 전용' + 정지선
 face(A.paint,[[xA-.4,.012,z0+.2],[xA-.4,.012,z1-.2],[xA-.1,.012,z1-.2],[xA-.1,.012,z0+.2]],[0,1,0],'#F4F1EA');
 LABELS.push({t:'직원 전용',x:xA-2.6,z:P[0][1]+hw/2,y:.016,w:2.6,h:.6,kind:'paint',rot:-Math.PI/2,fg:'#F4F1EA'});
 // 카드 차단기 2(들어감 = 남쪽 차선, 나감 = 북쪽 차선): 받침 함 + 노랑·검정 팔 + 카드 읽개 기둥
 const gx=R.gate?R.gate[0]:xA-2.5;for(const [zc,side] of [[P[0][1]+hw/2,1],[P[0][1]-hw/2,-1]]){const zb=zc+side*(hw/2-.3);
  obox(gx,zb,1,0,.35,.35,0,1.0,'#D8D4CC',{top:'#6A645C'});obox(gx,zb,1,0,.37,.37,1.0,.06,'#2B2D30',{blk:false});
  const zl=zb-side*.2,z2=zc-side*(hw/2-.4);for(let k=0;k<6;k++){const a=zl+(z2-zl)*k/6,b=zl+(z2-zl)*(k+1)/6;obox(gx,(a+b)/2,0,1,Math.abs(b-a),.07,.9,.07,k%2?'#2B2D30':'#F4F1EA',{blk:false})}
  const kx=gx+side*1.2,kz=zb;obox(kx,kz,1,0,.18,.18,0,1.1,'#5b5f63');obox(kx-side*.1,kz,1,0,.04,.22,.95,.3,'#2B2D30',{blk:false});obox(kx-side*.125,kz,1,0,.012,.12,1.1,.08,'#7FC79A',{blk:false,acc:A.glow})}
 mark('직원램프 차단기',gx,1,P[0][1]+hw/2,-1,0);
 if(H.rampSign)H.rampSign(xA-.3,P[0][1],-1,0,'exit');/* 램프 출구 표지(주차장 쪽만 — 입구 면은 뺌, 광수 12/12 21:39) */
 // 위 끝(땅) — 층 천장 위로 사라지는 곳: 보이는 끝 받침 벽
 {const [,b]=xsVis[xsVis.length-1];const yb=at(b);face(A.solid,[[b,0,z0],[b,0,z1],[b,yb,z1],[b,yb,z0]],[1,0,0],COLR2.wall)}
 // 주차장 → 둘레 고리 직원 문 카드 리더(광수 12/13 06:22 '직원 주차→들어가는 문' 그림 72 ④): 주차장 쪽 벽, 문 옆(문 폭 끝 + 0.45 m), 높이 1.2 m — 받침판 + 검은 읽는 면 + 초록 불
 {const r=spRoom(F);if(r)for(const d of (H.DOORS||[])){if(d.skip)continue;const oth=d.a===r.id?d.b:d.b===r.id?d.a:null;if(oth!=='B1-13')continue;let n=null;for(const c of [[0,1],[0,-1],[1,0],[-1,0]]){if(H.regAt&&H.regAt(d.p[0]+c[0]*.6,d.p[1]+c[1]*.6)===spIx(H,r)&&H.regAt(d.p[0]-c[0]*.6,d.p[1]-c[1]*.6)!==spIx(H,r)){n=c;break}}if(!n)continue;
  const t=[-n[1],n[0]],u=(d.w||1.8)/2+.45,wt=.11;const c=[d.p[0]+t[0]*u+n[0]*(wt+.02),d.p[1]+t[1]*u+n[1]*(wt+.02)];
  obox(c[0],c[1],t[0],t[1],.12,.04,1.05,.2,'#D8D4CC',{blk:false,top:'#C9C4BA'});face(A.solid,[[c[0]+n[0]*.021-t[0]*.045,1.09,c[1]+n[1]*.021-t[1]*.045],[c[0]+n[0]*.021+t[0]*.045,1.09,c[1]+n[1]*.021+t[1]*.045],[c[0]+n[0]*.021+t[0]*.045,1.21,c[1]+n[1]*.021+t[1]*.045],[c[0]+n[0]*.021-t[0]*.045,1.21,c[1]+n[1]*.021-t[1]*.045]],[n[0],0,n[1]],'#2B2D30');
  face(A.glow,[[c[0]+n[0]*.022-t[0]*.02,1.225,c[1]+n[1]*.022-t[1]*.02],[c[0]+n[0]*.022+t[0]*.02,1.225,c[1]+n[1]*.022+t[1]*.02],[c[0]+n[0]*.022+t[0]*.02,1.24,c[1]+n[1]*.022+t[1]*.02],[c[0]+n[0]*.022-t[0]*.02,1.24,c[1]+n[1]*.022-t[1]*.02]],[n[0],0,n[1]],'#7FC79A');
  H.watt&&H.watt('카드리더',c[0],c[1],t[0],t[1],.06);mark('카드리더',c[0],1.15,c[1],n[0],n[1])}}
 mark('직원 전용 램프',(xA+xB)/2,at((xA+xB)/2)+.5,P[0][1],0,-1)}
function staffParkNav(H){}
const API={is,build,spStalls,spWalk,spCheck,staffPark,rampsHere,loopLights,wasteRoute,cartArrow:(H,x,z,dx,dz)=>cartArrow(H,x,z,dx,dz,'#D9B23A',1)};
(G.DEPT_EXTRA=G.DEPT_EXTRA||[]).push(API);G.DEPT_B1BACK=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
