// 지하 하역장 3D(dept_dock.js) — 광수 2026-12-13 18:12 '오케이, 오케이. 네가 잘 알아봤으니까 그렇게 해.' · 잠금 dept:하역지하
// 승인 docs/dept/승인/평면_2026-12-13_하역지하_1안_11톤.md (회의 하역지하_회의.md 5장, 그림 하역지하_1안_11톤.png)
// 자료 F.dock(= floors.json B1 truck_dock, spec.py TRUCK_DOCK, 시뮬 좌표): 마당(바닥 −6.3 = 지하1층 바닥보다 1.3 m 낮음) · 트럭 전용 램프(곧은 10 %·71 m) ·
//   도크 8(남쪽 면 11톤 6 — 맨 서쪽 = 쓰레기 압축 컨테이너, 서쪽 면 5톤 이하 2) · 윙 옆 하역 칸(천장 6.5 m) · 대기 3칸 · 피난계단 2.
// 플랫폼(바닥 −5.0)은 floors.json 방 '하역 플랫폼'(지하1층 판 안) — 바닥 칠·문은 dept_build가, 가장자리 노랑 선·도크 레벨러는 여기서.
// 도크 한 자리 = 도크 레벨러(판 + 접히는 립 + 노랑·검정 옆 띠) · 고무 범퍼 2 · 도크 쉘터(검정 옆 커튼 2 + 위 테) · 방화셔터 레일 2 · 신호등(빨강·초록) · 차륜 고임(노랑, 벽 걸이) · 바닥 유도선 2 · 도크 번호판.
// 폰 속도: 지하1층 삼각형 12만 안(층 기본 약 11.8만) — 상자는 꼭 필요한 면만, 램프는 4 m 조각.
(function(G){'use strict';
const C={yard:'#8E8C86',yardJ:'#7A7872',wall:'#C9C4BA',wallTop:'#6A645C',platE:'#B9B4A8',steel:'#7E8186',steelD:'#5E6166',rub:'#232426',yel:'#D9B23A',blk:'#2B2D30',line:'#F2F0EA',road:'#A9A7A0',stair:'#CFC8BC',door:'#A6A6A2',cont:'#4E6E5A',contD:'#3B5545'};
function is(F){return !!(F&&F.dock&&F.kind==='식품관')}
function build(H){const {F}=H;if(H.nav3d===false||!F.dock)return;const D=F.dock;const yd=D.y-F.y;/* 마당 바닥(층 바닥 기준 −1.3) */const TOP=1.2;/* 벽 자른 높이(dept_build WALLH와 같음) */
 const {A,face,obox,paintQ,paintPoly,mark,LABELS,plate,PAL}=H;
 const bx=(x0,z0,x1,z1,y0,y1,c,o)=>obox((x0+x1)/2,(z0+z1)/2,1,0,Math.abs(x1-x0),Math.abs(z1-z0),y0,y1-y0,c,Object.assign({blk:false},o||{}));
 const quadY=(pts,y,c,a)=>face(a||A.paint,pts.map(p=>[p[0],y,p[1]]),[0,1,0],c);
 // ---------- 1. 마당 바닥(콘크리트 판 — 줄눈 선은 삼각형 예산으로 뺌, 12/13 눈검사) ----------
 paintPoly([D.yard],yd,C.yard,A.paint);
 // ---------- 2. 마당 둘레 옹벽(0.3 m, 자른 높이까지) — 도크 면·램프 입구·피난계단 문은 비움 ----------
 const R_=D.ramp,rw=R_.w/2,rz=R_.pts[R_.pts.length-1][1];
 const W=[[347,-111.4,389.4,-111.1],[389.1,-111.4,389.4,-48],[362.2,-91.9,362.5,-79.4],[347,-92.2,362.5,-91.9],[347,-111.4,347.3,rz-rw],[347,rz+rw,347.3,-92.2]];
 for(const w of W)bx(w[0],w[1],w[2],w[3],yd,TOP,C.wall,{top:C.wallTop});
 // 기둥 0.8 m 4개(대기 칸 경계 2 · 서쪽 면 앞 2 — 트럭 길(Z −102.5·X 380)·후진 자리 밖) + 기둥 보호 노랑 띠 대신 아랫단 진한 띠(⑬: 기둥 노랑 금지)
 for(const [x,z] of [[366.5,-107.2],[379.5,-107.2],[371.2,-89],[371.2,-80.5]]){bx(x-.4,z-.4,x+.4,z+.4,yd,TOP,'#CFC8BC',{top:C.wallTop});bx(x-.43,z-.43,x+.43,z+.43,yd,yd+.45,'#8E8A83',{noTop:1});/* 아랫단 진한 띠(차 닿는 높이 보호 — 노랑 금지라 진한 회색) */mark('하역장 기둥',x,yd+1,z,0,1)}
 // ---------- 3. 플랫폼 가장자리(도크 면): 마당 쪽 콘크리트 면 + 노랑 끝 선, 도크 사이 벽(방화구획 — 자른 높이까지) ----------
 const docks=D.docks||[];
 const faceS=[362.5,389.4],faceW=[-79.4,-48];/* 남쪽 면 Z −48(X 범위) · 서쪽 면 X 362.5(Z 범위) */
 {const cuts=(f_)=>docks.filter(d=>d.face===f_).map(d=>[(f_==='S'?d.c[0]:d.c[1])-d.w/2,(f_==='S'?d.c[0]:d.c[1])+d.w/2]).sort((p,q)=>p[0]-q[0]);/* 문 밑 = 진한 피트 벽, 사이 = 콘크리트 */
  const run=(f_,a0,a1,F_)=>{let u=a0;for(const [p,q] of cuts(f_).concat([[a1,a1]])){if(p-u>.05)F_(u,p,C.platE);if(q>p)F_(p,q,'#55585C');u=q}};
  run('S',faceS[0],faceS[1],(a,b,c)=>face(A.solid,[[a,yd,-48],[b,yd,-48],[b,0,-48],[a,0,-48]],[0,0,-1],c));
  run('W',faceW[0],faceW[1],(a,b,c)=>face(A.solid,[[362.5,yd,b],[362.5,yd,a],[362.5,0,a],[362.5,0,b]],[1,0,0],c))}
 paintQ((faceS[0]+faceS[1])/2,-48.12,1,0,faceS[1]-faceS[0],.12,.012,C.yel);paintQ(362.62,(faceW[0]+faceW[1])/2,0,1,faceW[1]-faceW[0],.12,.012,C.yel);
 // 도크 사이 벽(문 구멍 빼고): 면마다 문 자리 정렬 → 사이 토막
 const seg=(face_,a0,a1,fixed)=>{const ds=docks.filter(d=>d.face===face_).map(d=>[(face_==='S'?d.c[0]:d.c[1])-d.w/2-.35,(face_==='S'?d.c[0]:d.c[1])+d.w/2+.35]).sort((p,q)=>p[0]-q[0]);let u=a0;
  for(const [p,q] of ds.concat([[a1,a1]])){if(p-u>.15){if(face_==='S')bx(u,fixed,p,fixed+.25,0,TOP,C.wall,{top:C.wallTop});else bx(fixed-.25,u,fixed,p,0,TOP,C.wall,{top:C.wallTop})}u=Math.max(u,q)}};
 seg('S',faceS[0],faceS[1],-48);seg('W',faceW[0],faceW[1],362.5);
 // ---------- 4. 도크 한 자리씩 ----------
 docks.forEach((d,i)=>{const S_=d.face==='S';const ux=S_?1:0,uz=S_?0:1;/* 면 따라 */const ox=S_?0:1,oz=S_?-1:0;/* 마당 쪽(바깥) */const cx=d.c[0],cz=d.c[1],hw=d.w/2;
  const P=(u,o)=>[cx+ux*u+ox*o,cz+uz*u+oz*o];
  // 레벨러: 플랫폼 안 판(2.0×2.5) + 접히는 립(마당 쪽 0.4) + 옆 노랑·검정 띠(토 가드)
  const waste=i===(D.waste_dock||0);
  if(!waste){const a=P(-1.0,0),b=P(1.0,0),c=P(1.0,-2.5),e=P(-1.0,-2.5);quadY([a,b,c,e],.014,C.steel,A.solid);for(const s of [-1,1]){const q=P(s*1.05,-1.25);paintQ(q[0],q[1],ox,oz,2.5,.1,.016,C.yel)}
   {const A0=P(-1.0,0),B0=P(1.0,0),C0=P(1.0,.42),E0=P(-1.0,.42);face(A.solid,[[A0[0],.014,A0[1]],[B0[0],.014,B0[1]],[C0[0],-.09,C0[1]],[E0[0],-.09,E0[1]]],[0,1,0],C.steelD);const q=P(0,.4);paintQ(q[0],q[1],ux,uz,2.0,.05,-.085,C.yel)}}/* 접힌 립(마당 쪽으로 기울어짐) + 노랑 끝줄 */
  // 고무 범퍼 2(플랫폼 끝 밑, 마당 쪽 0.12)
  if(!waste)for(const s of [-1,1]){const q=P(s*(hw-.15),.07);obox(q[0],q[1],ux,uz,.25,.14,-.45,.4,C.rub,{blk:false})}
  // 도크 쉘터: 검정 옆 커튼 2(0.6 깊이) + 위 테(자른 높이)
  for(const s of [-1,1]){const q=P(s*(hw+.18),.32);obox(q[0],q[1],ux,uz,.32,.6,0,TOP,C.rub,{blk:false,top:'#3A3B3E'})}
  {const q=P(0,.32);obox(q[0],q[1],ux,uz,d.w+.68,.6,TOP-.12,.12,C.rub,{blk:false,top:'#3A3B3E',noEnds:1})}
  // 방화셔터 레일 2(플랫폼 쪽, 문 양옆) + 표지
  for(const s of [-1,1]){const q=P(s*(hw+.06),-.16);plate(A.solid,q[0],TOP/2,q[1],-ox,-oz,.1,TOP,.02,'#9A9C9E');
   if(s>0)LABELS.push({t:'방화셔터',x:q[0]-ox*.08,z:q[1]-oz*.08,y:.93,h:.03,kind:'wall',nx:-ox,nz:-oz,fg:PAL.red,small:1,g:1})}
  // 신호등(운전석 쪽 쉘터 커튼 앞면 — 도크 사이가 0.3 m라 벽 대신): 검은 판 + 빨강·초록
  {const q=P(hw+.18,.64);plate(A.solid,q[0],.72,q[1],ox,oz,.22,.46,.06,C.blk);for(const [y,c] of [[.84,'#FF5A48'],[.6,'#5DFF88']])plate(A.glow,q[0]+ox*.035,y,q[1]+oz*.035,ox,oz,.15,.15,.01,c)}
  if(!waste){const q=P(-(hw+.2),.02);const yb=yd+.42,L=.34,Hh=.2,Wd=.2;/* 쐐기: 벽에서 마당 쪽으로 L, 높이 Hh(벽 쪽 높음), 폭 Wd */const Q=(u,o,y)=>[q[0]+ux*u+ox*o,y,q[1]+uz*u+oz*o];
   face(A.solid,[Q(-Wd/2,0,yb),Q(-Wd/2,L,yb),Q(-Wd/2,0,yb+Hh)],[-ux,0,-uz],C.yel);face(A.solid,[Q(Wd/2,0,yb),Q(Wd/2,0,yb+Hh),Q(Wd/2,L,yb)],[ux,0,uz],C.yel);
   face(A.solid,[Q(-Wd/2,0,yb+Hh),Q(-Wd/2,L,yb),Q(Wd/2,L,yb),Q(Wd/2,0,yb+Hh)],[ox*.5,.87,oz*.5],'#B8942E');plate(A.solid,q[0]+ox*.01,yb+Hh+.06,q[1]+oz*.01,ox,oz,.08,.12,.02,'#5E6166')}/* 차륜 고임(노랑 쐐기, 도크 옆 벽 걸이 + 걸쇠) */
  // 바닥 유도선 2(마당, 12 m) + 도크 번호판(문 위 쉘터 테 앞)
  for(const s of [-1,1]){const q=P(s*1.35,6.3);paintQ(q[0],q[1],ox,oz,12,.1,yd+.006,C.line)}
  {const q=P(0,.63);plate(A.solid,q[0],TOP-.06,q[1],ox,oz,.62,.22,.02,C.blk);LABELS.push({t:'도크 '+(i+1),x:q[0]+ox*.012,z:q[1]+oz*.012,y:TOP-.06,h:.16,adv:.13,kind:'wall',nx:ox,nz:oz,fg:'#F4F1EA',small:1,g:1})}/* 글자 하나씩(아틀라스 칸 아낌) */
  if(i===1)mark('하역 도크',cx,.5,cz,ox,oz);
 });
 // ---------- 5. 쓰레기 압축 컨테이너(도크 1 = 맨 서쪽, B1-23 쓰레기실 옆) — 12/13 눈검사로 새로: 바닥 레일 2 · 골판 몸통 · 압축기 머리 · 투입구(플랫폼 높이) ----------
 {const d=docks[D.waste_dock||0];if(d){const cx=d.c[0],zf=d.c[1],zh=zf-1.5,z0=zh-5.6;/* 압축기 머리 zf~zh, 컨테이너 zh~z0 */
  for(const s of [-1,1])bx(cx+s*.85-.1,z0-.2,cx+s*.85+.1,zf-.05,yd,yd+.16,C.steelD,{noEnds:1});/* 바닥 레일(굴리는 틀) */
  bx(cx-1.2,z0,cx+1.2,zh,yd+.16,yd+2.3,C.cont,{top:C.contD});/* 몸통 */
  for(let z=z0+.45;z<zh-.2;z+=.75)for(const s of [-1,1])plate(A.solid,cx+s*1.215,yd+1.23,z,s,0,.16,2.0,.02,C.contD);/* 골판(세로 골) */
  plate(A.solid,cx,yd+1.23,z0-.015,0,-1,2.3,2.0,.02,C.contD);/* 뒷문 테 */
  bx(cx-1.25,zh,cx+1.25,zf-.05,yd,yd+1.3,C.steelD,{top:C.steel});/* 압축기 머리(유압 — 투입구 밑) */
  {const y=0.02;face(A.solid,[[cx-1.0,y,zf-.08],[cx+1.0,y,zf-.08],[cx+1.0,y,zh+.15],[cx-1.0,y,zh+.15]],[0,1,0],'#1F2022');/* 투입구(검은 입, 플랫폼 높이) */
   face(A.solid,[[cx-1.15,yd+1.3,zf-.05],[cx-1.15,y+.35,zf-.05],[cx-1.15,y+.35,zh],[cx-1.15,yd+1.3,zh]],[-1,0,0],C.steel);face(A.solid,[[cx+1.15,yd+1.3,zh],[cx+1.15,y+.35,zh],[cx+1.15,y+.35,zf-.05],[cx+1.15,yd+1.3,zf-.05]],[1,0,0],C.steel);/* 투입구 옆 가림판 */
   face(A.solid,[[cx-1.15,y+.35,zh],[cx+1.15,y+.35,zh],[cx+1.15,yd+1.3,zh],[cx-1.15,yd+1.3,zh]],[0,0,-1],C.steel);paintQ(cx,zf-.12,1,0,2.0,.06,.025,C.yel)}/* 투입구 뒤판 + 끝 노랑 줄 */
  plate(A.solid,cx+1.26,yd+.95,zh+.7,1,0,.35,.45,.08,'#2B2D30');plate(A.glow,cx+1.31,yd+1.05,zh+.7,1,0,.1,.08,.01,'#7FC79A');/* 조작반 + 운전 표시등 */
  mark('쓰레기 압축 컨테이너',cx,yd+1.2,(z0+zh)/2,1,0)}}
 // ---------- 5b. 쓰레기 반출 길(쓰레기·분리수거 B1-23 → 플랫폼 → 도크 1 압축 컨테이너): 갈색 점선 + 작은 화살표(지하1층 대차 길과 같은 모양 — dept_b1back cartArrow) ----------
 {const d=docks[D.waste_dock||0];const W_=(F.rooms||[]).find(r=>/^쓰레기·분리수거/.test(r.n||''));const P_=(F.rooms||[]).find(r=>/^하역 플랫폼/.test(r.n||''));
  const dr=W_&&P_&&(F.doors||[]).find(q=>(q.a===W_.id&&q.b===P_.id)||(q.b===W_.id&&q.a===P_.id));
  if(d&&dr){const a=[dr.p[0]+.6,dr.p[1]],b=[d.c[0],d.c[1]+1.0];/* 화살표 끝 = 압축기 투입구(플랫폼 끝) */const col='#8A5A2B';const segs=[[a,[b[0],a[1]]],[[b[0],a[1]],b]];
   for(const [p,q] of segs){const dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz);if(L<.3)continue;const ux=dx/L,uz=dz/L;for(let t=0;t<L-.1;t+=.9){const e=Math.min(L,t+.5),m=(t+e)/2;paintQ(p[0]+ux*m,p[1]+uz*m,ux,uz,e-t,.14,.0135,col)}}
   const B_=G.DEPT_B1BACK;if(B_&&B_.cartArrow){/* 노랑 대신 갈색 화살표는 b1back 안 함수 — 여기선 같은 크기 도형 */}
   {const x=b[0],z=b[1]-.45,ux=0,uz=-1,nx=1,nz=0,P2=(u,v,y)=>[x+ux*u+nx*v,y,z+uz*u+nz*v];face(A.paint,[P2(-.45,-.09,.0145),P2(.1,-.09,.0145),P2(.1,.09,.0145),P2(-.45,.09,.0145)],[0,1,0],col);face(A.paint,[P2(.42,0,.0145),P2(.08,.23,.0145),P2(.08,-.23,.0145)],[0,1,0],col)}
   mark('쓰레기 반출 길(하역)',a[0],.05,a[1],1,0)}}
 // ---------- 6. 대기 3칸 · 윙 옆 하역 칸 · 지게차 길 칠 ----------
 const outline=(r,c)=>{const [x0,z0,x1,z1]=r;paintQ((x0+x1)/2,z0+.06,1,0,x1-x0,.1,yd+.006,c);paintQ((x0+x1)/2,z1-.06,1,0,x1-x0,.1,yd+.006,c);paintQ(x0+.06,(z0+z1)/2,0,1,z1-z0,.1,yd+.006,c);paintQ(x1-.06,(z0+z1)/2,0,1,z1-z0,.1,yd+.006,c)};
 for(const r of D.wait||[]){outline(r,C.line);const cx=(r[0]+r[2])/2,cz=(r[1]+r[3])/2;for(const s of [-1,1])bx(r[2]-1.1-.12,cz+s*.85-.25,r[2]-1.1+.12,cz+s*.85+.25,yd,yd+.12,C.yel)}/* 멈춤턱 */
 if(D.wing){const [x0,z0,x1,z1]=D.wing.r;outline(D.wing.r,C.yel);for(let x=x0+1;x<x1-.5;x+=1.2)paintQ(x,z1-1.1,1,-1,1.2,.08,yd+.007,C.yel);/* 지게차 내리는 띠(빗금) */
  const [rx0,rz0,rx1,rz1]=D.wing.roof;/* 높은 천장(6.5 m) 둘레 보 — 위에서 보면 진한 테로 구역이 보임 */for(const [a,b,c,e] of [[rx0,rz0,rx1,rz0+.4],[rx0,rz1-.4,rx1,rz1],[rx1-.4,rz0,rx1,rz1]])bx(a,b,c,e,TOP-.2,TOP,C.wallTop);mark('윙 옆 하역 칸',(x0+x1)/2,yd+.2,(z0+z1)/2,0,1)}
 // ---------- 7. 트럭 길 칠: 램프 바닥 → 동쪽 → 북동 모서리 R 12 m → 남쪽(도크 앞) · 흰 화살표 ----------
 const arrowT=(x,z,dx,dz)=>{const nx=-dz,nz=dx,P=(u,v)=>[x+dx*u+nx*v,yd+.008,z+dz*u+nz*v];face(A.paint,[P(-1.4,-.2),P(.4,-.2),P(.4,.2),P(-1.4,.2)],[0,1,0],C.line);face(A.paint,[P(1.3,0),P(.4,.6),P(.4,-.6)],[0,1,0],C.line)};
 arrowT(355,rz,1,0);arrowT(368,rz,1,0);arrowT(381,-97.5,.7071,.7071);arrowT(383,-82,0,1);arrowT(383,-68,0,1);
 for(let z=-90;z<-58;z+=4)paintQ(377.5,z+1,0,1,2,.1,yd+.006,C.line);/* 들어감·나감 가운데 점선 */
 // ---------- 8. 피난계단 2(계단실 벽·계단·방화문·유도등) ----------
 for(const s of D.stairs||[]){const [x0,z0,x1,z1]=s.r;const t=.2;const dz=s.door[1];const fl=s.to==='마당'?yd:0;/* 문 쪽 바닥 */
  const onN=Math.abs(dz-z0)<.01,onS=Math.abs(dz-z1)<.01;const dw=1.8,dxm=s.door[0];
  if(s.to!=='마당')quadY([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],fl+.006,'#B9B4A8',A.solid);/* 계단실 바닥판(판 밖 — 남동 계단은 지하1층 판 밖이라 바닥이 비어 검게 보였음, 눈검사 2차) */
  const sides=[[x0,z0,x1,z0+t,onN],[x0,z1-t,x1,z1,onS],[x0,z0,x0+t,z1,false],[x1-t,z0,x1,z1,false]];
  for(const [a,b,c,e,hasD] of sides){if(!hasD){bx(a,b,c,e,fl,TOP,C.wall,{top:C.wallTop});continue}bx(a,b,dxm-dw/2,e,fl,TOP,C.wall,{top:C.wallTop});bx(dxm+dw/2,b,c,e,fl,TOP,C.wall,{top:C.wallTop})}
  // 계단 두 줄(올라감) — 12/13 눈검사로 새로: 자른 높이(1.2 m)까지만, 디딤판 윗면·챌판 + 계단 옆판(밑받침, 바닥까지) + 꺾이는 층계참
  const L=x1-x0-2*t,n=10,run=(L-1.2)/n,wd=(z1-z0-2*t)/2;
  for(const k of [0,1]){const zz0=z0+t+k*wd,zz1=zz0+wd-.05;const base=fl+k*n*.18;let last=null,first=null;
   for(let j=0;j<n;j++){const y=fl+(k*n+j+1)*.18;if(y>TOP+.01)break;const xa=k?x1-t-1.2-j*run:x0+t+1.2+j*run,xb=k?xa-run:xa+run;
    face(A.solid,[[xa,y,zz0],[xb,y,zz0],[xb,y,zz1],[xa,y,zz1]],[0,1,0],C.stair);face(A.solid,[[xa,y-.18,zz0],[xa,y-.18,zz1],[xa,y,zz1],[xa,y,zz0]],[k?1:-1,0,0],'#B9B4A8');if(first==null)first=[xa,y-.18];last=[xb,y]}
   if(first){const zs=k?zz0:zz1,nz=k?-1:1;/* 바깥(계단실 가운데 쪽) 옆판 = 디딤 끝을 잇는 비스듬한 판 + 바닥까지 */face(A.solid,[[first[0],fl,zs],[last[0],fl,zs],[last[0],last[1],zs],[first[0],first[1],zs]],[0,0,nz],'#A8A39A');
    if(Math.abs(last[1]-TOP)<.2)face(A.solid,[[last[0],fl,zz0],[last[0],fl,zz1],[last[0],last[1],zz1],[last[0],last[1],zz0]],[k?-1:1,0,0],'#8E8A83')}}/* 자른 면(옆판 끝) */
  {const yl=fl+n*.18;if(yl<=TOP){const xl0=x1-t-1.2,xl1=x1-t;bx(xl0,z0+t,xl1,z1-t,fl,yl,C.stair,{top:C.stair})}}/* 꺾이는 층계참(자른 높이 밑일 때) */
  // 방화문(닫힘) + 비상구 유도등(문 위, 마당·플랫폼 쪽)
  const oz=onN?-1:1;bx(dxm-dw/2,dz-.03,dxm+dw/2,dz+.03,fl,fl+1.0,C.door);LABELS.push({t:'방화문',x:dxm+.5,z:dz+oz*.04,y:fl+.9,h:.03,kind:'wall',nx:0,nz:oz,fg:PAL.red,small:1,g:1});
  const ey=Math.min(TOP-.05,fl+1.15);plate(A.solid,dxm,ey,dz+oz*.08,0,oz,.4,.17,.08,'#f4f4f2');plate(A.glow,dxm,ey,dz+oz*.125,0,oz,.36,.13,.01,PAL.green);LABELS.push({t:'@run',x:dxm,z:dz+oz*.135,y:ey,h:.12,kind:'wall',nx:0,nz:oz,fg:'#ffffff',g:1});
  if(s===D.stairs[0])mark('하역 피난계단',(x0+x1)/2,fl+1,(z0+z1)/2,0,oz)}
 // ---------- 9. 트럭 전용 램프(땅 → 마당): 판 + 양옆 옹벽(자른 높이 = 판 + 1.2) + 가운데 노랑 두 줄 + 화살표 + 덮인 곳 입구 높이 제한 봉 ----------
 {const P=R_.pts.map(p=>[p[0],p[1],p[2]-F.y]);const yAt=x=>{for(let i=1;i<P.length;i++)if(x<=P[i][0]+1e-6){const a=P[i-1],b=P[i],t=(x-a[0])/(b[0]-a[0]);return a[2]+(b[2]-a[2])*t}return P[P.length-1][2]};
  const z=P[0][1],xa=P[0][0],xe=P[P.length-1][0];const xs=[xa];for(let x=xa+8;x<xe-.5;x+=8)xs.push(x);/* 곧은 길이라 8 m 조각(삼각형 아낌) */for(const p of P)if(!xs.some(q=>Math.abs(q-p[0])<.5))xs.push(p[0]);xs.push(xe);xs.sort((p,q)=>p-q);
  for(let i=0;i+1<xs.length;i++){const a=xs[i],b=xs[i+1],ya=yAt(a),yb=yAt(b);face(A.solid,[[a,ya,z-rw+.3],[b,yb,z-rw+.3],[b,yb,z+rw-.3],[a,ya,z+rw-.3]],[0,1,0],C.road);
   for(const sg of [-1,1]){const zi=z+sg*(rw-.3),zo=z+sg*rw;face(A.solid,[[a,ya,zi],[b,yb,zi],[b,yb+1.2,zi],[a,ya+1.2,zi]],[0,0,-sg],C.wall);face(A.solid,[[a,ya+1.2,zi],[b,yb+1.2,zi],[b,yb+1.2,zo],[a,ya+1.2,zo]],[0,1,0],C.wallTop)}
   for(const o of [-.1,.1]){const m=(a+b)/2;face(A.paint,[[a,ya+.012,z+o-.05],[b,yb+.012,z+o-.05],[b,yb+.012,z+o+.05],[a,ya+.012,z+o+.05]],[0,1,0],C.yel)}}
  for(const [x,dir,lz] of [[300,1,z-1.75],[320,1,z-1.75],[310,-1,z+1.75],[330,-1,z+1.75]]){const y=yAt(x)+.03,P2=(u,v)=>[x+dir*u,y+(yAt(x+dir*u)-yAt(x)),lz+v*dir];face(A.paint,[P2(-1.4,-.2),P2(.4,-.2),P2(.4,.2),P2(-1.4,.2)],[0,1,0],C.line);face(A.paint,[P2(1.3,0),P2(.4,.6),P2(.4,-.6)],[0,1,0],C.line)}
  // 덮인 곳 입구(X cover_x): 위 보(입구 테) + 높이 제한 봉(노랑·검정, 4.2 m) + 표지 '하역장 · 높이 4.2 m'
  {const x=R_.cover_x,y=yAt(x);const yl=y+D.limit;for(let k=0;k<6;k++){const z0=z-rw+.3+k*(R_.w-.6)/6,z1=z0+(R_.w-.6)/6;bx(x-.08,z0,x+.08,z1,yl,yl+.18,k%2?C.blk:C.yel)}
   for(const sg of [-1,1]){bx(x-.1,z+sg*(rw-.3)-.04,x+.1,z+sg*(rw-.3)+.04,y,yl+.18,'#8A8D90')}
   plate(A.solid,x-.12,yl+.62,z,-1,0,2.9,.78,.06,'#2B2D30');LABELS.push({t:'하역장 · 높이 '+D.limit.toFixed(1)+' m',x:x-.16,z,y:yl+.62,w:2.8,kind:'wall',nx:-1,nz:0,fg:'#F4F1EA',bg:'#2B2D30'});/* w 빠지면 글씨판 높이가 NaN이라 안 그려졌음(12/13 눈검사 ⑧) */mark('트럭 램프 높이 제한',x,yl,z,-1,0)}
  mark('트럭 전용 램프',(xa+xe)/2,yAt((xa+xe)/2)+.5,z,0,-1)}
 // ---------- 10. 일산화탄소 감지기·배기 그릴(마당 벽) ----------
 for(const [x,z,nx,nz] of [[389.1,-90,-1,0],[389.1,-62,-1,0],[370,-111.1,0,1]]){plate(A.solid,x+nx*.04,yd+1.6,z+nz*.04,nx,nz,.18,.22,.05,'#E8E6E1');plate(A.solid,x+nx*.03,yd+2.3,z+nz*.03,nx,nz,1.2,.6,.04,'#8A8D90')}
 mark('일산화탄소 감지기',389.05,yd+1.6,-90,-1,0);
}
function nav(H){}
const API={is,build,nav};
(G.DEPT_EXTRA=G.DEPT_EXTRA||[]).push(API);G.DEPT_DOCK=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
