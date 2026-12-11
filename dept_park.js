// 손님 직접 주차층 공통 틀(dept_park.js) — 2026-12-11 본계정. 9차 도안 B3·B4·B5(손님 직접 주차) 같은 틀.
// dept_build.js가 층을 만들 때 부름(DEPT_PARK.is(F)가 참인 층만 — B2 발렛·매장층은 손대지 않음).
// 층마다 다른 것은 층 색(FLOORC)·램프 문 자리·방 이름뿐 — 이 파일 함수는 층 이름을 보지 않고 자료(F)만 봄.
// H = dept_build.js가 넘기는 도구 묶음(obox·box·cylA·cone·plate·face·paintQ·stamp·mark·LABELS·fin …, 같은 격자·같은 3D 모으개).
// 삼각형 아끼기(폰 속도, 층 하나 8만 이하): 칸마다 되풀이되는 것(멈춤턱·주차 유도등)은 면 수를 최소로, 작은 것은 fine 묶음(멀리서 숨김).
(function(G){'use strict';
const is=F=>!!(F&&F.park&&F.kind==='주차'&&/직접/.test(F.t||''));

// ---------- 칸마다: 멈춤턱(차콜 고무 + 노란 반사 띠 2) ----------
function stalls(H){const {A,obox,face,mark,STALLS}=H;
 for(const q of STALLS){const f=q.f,sd=[-f[1],f[0]];const back=[q.c[0]-f[0]*q.depth/2,q.c[1]-f[1]*q.depth/2];const p0=[back[0]+f[0]*.55,back[1]+f[1]*.55];
  obox(p0[0],p0[1],sd[0],sd[1],1.5,.16,0,.11,'#4a4c4f',{blk:false,top:'#56585b',noEnds:1});
  for(const g of [-.45,.45]){const cx=p0[0]+sd[0]*g+f[0]*.082,cz=p0[1]+sd[1]*g+f[1]*.082;const P=(u,y)=>[cx+sd[0]*u,y,cz+sd[1]*u];face(A.fine,[P(-.11,.035),P(.11,.035),P(.11,.085),P(-.11,.085)],[f[0],0,f[1]],H.PAL.yellow)}
  mark('멈춤턱',p0[0],.05,p0[1],f[0],f[1])}}

// ---------- 천장: 줄 조명(차로 따라 한 줄) · 스프링클러 관+헤드 · 북쪽 큰 덕트 · 칸마다 주차 유도등 ----------
function ceiling(H){const {A,PAL,F,obox,box,face,cylA,cone,paintQ,mark,OBJS,AISLE_SEG,STALLS,overRamp}=H;const HC=F.h-.12;
 const quad=(a,c,ux,uz,L,Wd,y,up,col)=>{const nx=-uz,nz=ux,hl=L/2,hw=Wd/2;const P=(u,v)=>[c[0]+ux*u+nx*v,y,c[1]+uz*u+nz*v];face(a,[P(-hl,-hw),P(hl,-hw),P(hl,hw),P(-hl,hw)],[0,up?1:-1,0],col)};
 for(const sg of AISLE_SEG){const a=sg[0],b=sg[1];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<2)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  // 줄 조명: 따뜻한 회색 알루미늄 몸통(폭 0.4) + 아래 확산판(빛) + 윗면 가운데 빛 줄(위에서 보이게) + 3 m마다 매단 봉 · 바닥에 비친 밝은 띠
  obox(m[0],m[1],dx,dz,L-1,.4,HC-.42,.1,H.fin('#8E8A83','천장'),{acc:A.solid,blk:false,noEnds:1});
  quad(A.glow,m,dx,dz,L-1.1,.32,HC-.425,false,'#FFF8EE');quad(A.glow,m,dx,dz,L-1.2,.16,HC-.317,true,'#FFF8EE');
  for(let u=1.5;u<L-.8;u+=4.5){const x=a[0]+dx*u,z=a[1]+dz*u;cylA(A.fine,[x,HC-.32,z],[x,HC,z],.008,3,PAL.steel)}
  paintQ(m[0],m[1],dx,dz,L-.6,2.6,.0072,'#C9C4BA');paintQ(m[0],m[1],dx,dz,L-.8,1.3,.0074,'#E9E4DA');if(!OBJS['줄조명'])mark('줄조명',m[0],HC-.4,m[1],-dz,dx);
  // 스프링클러: 줄 조명 옆 0.85 m 빨강 대신 천장색 관(정돈) + 3 m마다 놋쇠 헤드(깔때기) — 기준서 3-5 '배관은 조용하게'
  {const so=.85,q=[m[0]-dz*so,m[1]+dx*so];obox(q[0],q[1],dx,dz,L-1,.065,HC-.2,.065,PAL.ceil2,{acc:A.mep,blk:false,noEnds:1});
   for(let u=1.5;u<L-.5;u+=3){const h=[a[0]+dx*u-dz*so,a[1]+dz*u+dx*so];cone(A.fine,[h[0],HC-.2,h[1]],[h[0],HC-.31,h[1]],.012,.045,5,'#b89b6a',false)}
   if(!OBJS['스프링클러'])mark('스프링클러',q[0],HC-.25,q[1],-dz,dx)}}
 // 덕트(은색 사각 0.6×0.35): 북쪽 큰 차로 천장 밑 한 줄 — 3 m마다 이음 테, 6 m마다 흰 디퓨저, 매단 봉
 for(const sg of AISLE_SEG){const a=sg[0],b=sg[1];if(Math.abs(a[1]-b[1])>.1||a[1]>0)continue;const z=a[1]+1.9,xa=Math.min(a[0],b[0]),xb=Math.max(a[0],b[0]);if(xb-xa<4)continue;
  box(xa,z-.3,xb,z+.3,HC-.42,.35,PAL.ceil2,{acc:A.mep,blk:false,top:PAL.ceil});
  for(let x=xa+1.5;x<xb;x+=3)box(x-.025,z-.32,x+.025,z+.32,HC-.44,.39,PAL.ceil2,{acc:A.fine,blk:false});
  for(let x=xa+3;x<xb;x+=6)box(x-.3,z-.3,x+.3,z+.3,HC-.49,.07,'#f4f5f6',{acc:A.fine,blk:false});
  for(let x=xa+.75;x<xb;x+=3)cylA(A.fine,[x,HC-.07,z],[x,HC,z],.01,3,PAL.steel);mark('덕트',(xa+xb)/2,HC-.3,z,0,1)}
 // 주차 유도등(칸마다): 칸 앞 줄 레일 + 차콜 몸통 + 아래 빛(빈칸 초록·장애인 파랑) + 몸통 둘레 빛 테(위에서 보임)
 for(const q of STALLS){if(overRamp(q.c[0],q.c[1]))continue;const p=[q.front[0]-q.f[0]*.35,q.front[1]-q.f[1]*.35],sd=[-q.f[1],q.f[0]];
  obox(p[0],p[1],sd[0],sd[1],q.wid,.06,HC-.2,.05,'#9aa0a6',{blk:false,acc:A.solid,noEnds:1});
  box(p[0]-.09,p[1]-.09,p[0]+.09,p[1]+.09,HC-.3,.1,'#2b2d30',{blk:false,top:'#3a3c40',acc:A.fine});
  const lc=q.t==='장애인'?'#6FA0FF':'#5DFF98';quad(A.fineG,p,1,0,.15,.15,HC-.305,false,lc);quad(A.fineG,p,1,0,.24,.24,HC-.29,true,lc);
  if(!OBJS['만차등'])mark('만차등',p[0],HC-.3,p[1],q.f[0],q.f[1])}}



// ---------- 백화점 로고 AN'S(안스 백화점, 광수 1안 2026-12-11) — 공용: 텍스처 한 장(위 = 밝은 바탕용, 아래 = 진한 바탕용)을 모든 층이 같이 씀 ----------
// 모양: 세리프 대문자 AN'S(글자 사이 넓게), 아포스트로피만 샴페인 금색, 아래 가는 금색 선 + 작은 '백화점'(광수 고침). 가로:세로 = 4:1.
// 쓰는 법: logo(H,x,y,z,nx,nz,폭,dark) — 판 앞면(보는 쪽 n)에 붙임. 층을 다 만든 뒤 dept_build가 finish(T,group)로 한 그리기에 묶음.
let LQ=null;
function begin(){LQ={p:[],uv:[]}}
function logo(H,x,y,z,nx,nz,w,dark){if(!LQ)begin();const h=w/4,rx=nz,rz=-nx,fx=x+nx*.004,fz=z+nz*.004;const v0=dark?0:.5,v1=dark?.5:1;
 const P=(a,b)=>[fx+rx*a*w/2,y+b*h/2,fz+rz*a*w/2];const q=[[P(-1,-1),[0,v0]],[P(1,-1),[1,v0]],[P(1,1),[1,v1]],[P(-1,-1),[0,v0]],[P(1,1),[1,v1]],[P(-1,1),[0,v1]]];
 for(const [p,uv] of q){LQ.p.push(...p);LQ.uv.push(...uv)}}
function logoTex(T){if(T.__ansLogoM)return T.__ansLogoM;let map=null;
 if(typeof document!=='undefined'){const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const g=cv.getContext('2d');
  const row=(y0,main,gold)=>{g.textBaseline='alphabetic';g.font="600 150px Georgia, 'Times New Roman', 'Noto Serif KR', serif";const L=['A','N','\u2019','S'],sp=34;const ws=L.map(c=>g.measureText(c).width);const tot=ws.reduce((a,b)=>a+b,0)+sp*(L.length-1);let x=512-tot/2;
   L.forEach((c,i)=>{g.fillStyle=c==='\u2019'?gold:main;g.fillText(c,x,y0+150);x+=ws[i]+sp});g.fillStyle=gold;g.fillRect(512-230,y0+176,460,4);
   g.font="500 40px 'Noto Serif KR', 'Nanum Myeongjo', serif";g.fillStyle=main;const t='백화점';const sp2=10;const w2=[...t].map(c=>g.measureText(c).width);const tw=w2.reduce((a,b)=>a+b,0)+sp2*(t.length-1);let x2=512-tw/2;[...t].forEach((c,i)=>{g.fillText(c,x2,y0+232);x2+=w2[i]+sp2})};
  row(0,'#2B2A28','#B89B6A');row(256,'#F4F0E8','#C9AE7C');map=new T.CanvasTexture(cv);if(T.sRGBEncoding)map.encoding=T.sRGBEncoding;map.anisotropy=4}
 return T.__ansLogoM=new T.MeshBasicMaterial({map,color:map?0xffffff:0x2B2A28,alphaTest:.35,fog:false,toneMapped:false,name:'ans_logo'})}
function logoCanvas(T){const m=logoTex(T);return m.map&&m.map.image}
function finish(T,group){if(!LQ||!LQ.p.length){LQ=null;return}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(LQ.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(LQ.uv,2));g.computeBoundingSphere();
 const m=new T.Mesh(g,logoTex(T));m.name='ans_logo';m.renderOrder=3;m.matrixAutoUpdate=false;m.updateMatrix();group.add(m);LQ=null}

// ---------- 공통 작은 도구 ----------
// 기운 막대(난간 손잡이·데크·트러스): 아래 가운데 선 P0→P1, 폭 w(수평 옆 방향), 높이 h(위로) — 윗면·양옆·밑면 8삼각형
function beam(H,a,P0,P1,w,h,col,ends){const {face}=H;const dx=P1[0]-P0[0],dz=P1[2]-P0[2],l=Math.hypot(dx,dz)||1;const sx=-dz/l*w/2,sz=dx/l*w/2;
 const Q=(P,s,y)=>[P[0]+sx*s,P[1]+y,P[2]+sz*s];const nU=[0,1,0];
 face(a,[Q(P0,-1,h),Q(P1,-1,h),Q(P1,1,h),Q(P0,1,h)],nU,col);face(a,[Q(P0,1,0),Q(P1,1,0),Q(P1,1,h),Q(P0,1,h)],[sx,0,sz],col);face(a,[Q(P0,-1,0),Q(P1,-1,0),Q(P1,-1,h),Q(P0,-1,h)],[-sx,0,-sz],col);face(a,[Q(P0,-1,0),Q(P1,-1,0),Q(P1,1,0),Q(P0,1,0)],[0,-1,0],col);
 if(ends){face(a,[Q(P0,-1,0),Q(P0,1,0),Q(P0,1,h),Q(P0,-1,h)],[-dx/l,0,-dz/l],col);face(a,[Q(P1,-1,0),Q(P1,1,0),Q(P1,1,h),Q(P1,-1,h)],[dx/l,0,dz/l],col)}}
// 양면 판(유리 등): 네 점(바닥 선 두 점 + 높이) 앞뒤 두 장
function sheet2(H,a,pts,n,col){H.face(a,pts,n,col);H.face(a,pts,[-n[0],-n[1],-n[2]],col)}
const bbox=pg=>{let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const r of pg)for(const p of r){x0=Math.min(x0,p[0]);z0=Math.min(z0,p[1]);x1=Math.max(x1,p[0]);z1=Math.max(z1,p[1])}return[x0,z0,x1,z1]};

// ---------- 에스컬레이터 한 쌍(층마다 아래층 → 위층, 오름·내림 나란히) — 코어 'esc' 자리마다 ----------
// 긴 쪽 u(0 = 아래 승강장 끝), 짧은 쪽 v. 30° 기울기, 아래·위 승강장 2.2 m, 디딤판 폭 1.0 m(전체 1.6 m) 두 대.
function escalators(H){const {A,PAL,F,REG,mark,OBJS,paintQ,face,obox,cylA,fin}=H;const Hh=F.h;
 for(const o of REG){if(o.t!=='core'||o.k!=='esc')continue;const b=bbox(o.q.p[0]);const ax=(b[2]-b[0])<(b[3]-b[1]);/* 긴 쪽이 z면 ax */
  const U=ax?b[3]-b[1]:b[2]-b[0],Vw=ax?b[2]-b[0]:b[3]-b[1];
  // 아래 끝 = 큰 로비(서·동 큰 로비) 쪽 끝 — 9차: z 작은 쪽(W2 홀, 큰 로비 옆)
  const W3=(u,v,y)=>ax?[b[0]+v,y,b[1]+u]:[b[0]+u,y,b[1]+v];const UX=ax?[0,1]:[1,0],VX=ax?[1,0]:[0,1];
  const LB=2.2,u0=.5,Lr=Hh/Math.tan(Math.PI/6),uI0=u0+LB,uI1=uI0+Lr,uE=Math.min(U-.3,uI1+2.2);
  const yL=u=>u<=uI0?0:u>=uI1?Hh:(u-uI0)*Math.tan(Math.PI/6);
  const prof=[u0,uI0,uI1,uE];/* 꺾이는 점 */
  for(const [k,vc] of [[0,Vw/2-.85],[1,Vw/2+.85]]){const up=k===0;
   // 디딤판(계단처럼 꺾인 면): 기운 구간 0.2 m 단, 디딤판 짙은 회색 + 앞 끝 노란 띠(실제 안전 띠)
   const n=Math.ceil(Hh/.2),rs=Hh/n,td=Lr/n;const sw=.5;
   for(let i=0;i<n;i++){const ua=uI0+i*td,ub=ua+td,y0=i*rs,y1=(i+1)*rs;
    face(A.solid,[W3(ua,vc-sw,y0),W3(ua,vc+sw,y0),W3(ua,vc+sw,y1),W3(ua,vc-sw,y1)],[-UX[0],0,-UX[1]],'#3a3c40');
    face(A.solid,[W3(ua,vc-sw,y1),W3(ub,vc-sw,y1),W3(ub,vc+sw,y1),W3(ua,vc+sw,y1)],[0,1,0],'#55585c');
    face(A.fine,[W3(ua,vc-sw,y1+.004),W3(ua+.05,vc-sw,y1+.004),W3(ua+.05,vc+sw,y1+.004),W3(ua,vc+sw,y1+.004)],[0,1,0],PAL.yellow)}
   // 승강장 판(빗살 판 스테인리스) + 평평한 디딤판 2장
   for(const [ua,ub,y] of [[u0,uI0,0],[uI1,uE,Hh]]){face(A.solid,[W3(ua,vc-.62,y+.012),W3(ub,vc-.62,y+.012),W3(ub,vc+.62,y+.012),W3(ua,vc+.62,y+.012)],[0,1,0],PAL.steel);
    const uc=y?ua+.02:ub-.02;face(A.fine,[W3(uc-.03,vc-sw,y+.016),W3(uc+.03,vc-sw,y+.016),W3(uc+.03,vc+sw,y+.016),W3(uc-.03,vc+sw,y+.016)],[0,1,0],PAL.yellow)}/* 빗살 끝 노란 선 */
   // 양옆: 스커트(스테인리스 0.1) · 유리 난간 0.9 m · 검은 손잡이 · 바깥 트러스 덮개(아이보리) — 구간마다(아래 평 · 기움 · 위 평)
   for(const sd of [-1,1]){const vs=vc+sd*.56,vt=vc+sd*.8;
    for(let i=0;i<3;i++){const ua=prof[i],ub=prof[i+1];const A0=W3(ua,vs,yL(ua)),B0=W3(ub,vs,yL(ub));
     beam(H,A.metal,A0,B0,.08,.12,PAL.steel);/* 데크(스커트 위 덮개) */
     sheet2(H,A.glassA,[W3(ua,vs,yL(ua)+.12),W3(ub,vs,yL(ub)+.12),W3(ub,vs,yL(ub)+.95),W3(ua,vs,yL(ua)+.95)],[VX[0]*sd,0,VX[1]*sd],'#C9D3D1');
     beam(H,A.solid,W3(ua,vs,yL(ua)+.95),W3(ub,vs,yL(ub)+.95),.08,.05,'#1d1f22');/* 손잡이(고무) */
     if(i>0){/* 트러스 바깥 덮개: 기움·위 평 구간 밑 1.1 m 띠 */const yb=u=>Math.max(0,yL(u)-1.1);face(A.solid,[W3(ua,vt,yb(ua)),W3(ub,vt,yb(ub)),W3(ub,vt,yL(ub)+.1),W3(ua,vt,yL(ua)+.1)],[VX[0]*sd,0,VX[1]*sd],'#EDE8DF');
      face(A.solid,[W3(ua,vt,yb(ua)),W3(ub,vt,yb(ub)),W3(ub,vt+(-sd)*1.6,yb(ub)),W3(ua,vt+(-sd)*1.6,yb(ua))],[0,-1,0],'#D9D4CB')}}
    // 손잡이 끝 둥글게 돌아 내려옴(아래·위 끝)
    for(const [ue,ds] of [[u0,-1],[uE,1]]){const y=yL(ue)+.95;const c=W3(ue+ds*.02,vs,y-.2);cylA(A.solid,W3(ue,vs,y),W3(ue+ds*.16,vs,y-.2),.035,5,'#1d1f22');cylA(A.solid,W3(ue+ds*.16,vs,y-.2),W3(ue+ds*.05,vs,.5+yL(ue)),.035,5,'#1d1f22');void c}
    face(A.solid,[W3(uI1,vt,Hh-1.1),W3(uE,vt,Hh-1.1),W3(uE,vt,Hh+.1),W3(uI1,vt,Hh+.1)],[VX[0]*sd,0,VX[1]*sd],'#EDE8DF')}
   // 아래 승강장 앞 비상 멈춤 단추 기둥(빨강 단추) · 방향 표시등(오름 초록 화살·내림 금지 원)은 앞 판에
   {const p=W3(u0+.15,vc+.72,0);obox(p[0],p[2],UX[0],UX[1],.12,.12,0,1.0,PAL.steel,{blk:false});const q=W3(u0+.08,vc+.72,.9);H.plate(A.glow,q[0],.9,q[2],-UX[0],-UX[1],.06,.06,.02,'#FF3B30')}
   // 위 끝 단면(위층 바닥 끝 판, 두께 0.3) — 위층에 닿는 곳
   if(k===1)face(A.solid,[W3(uE,0,Hh-.3),W3(uE,Vw,Hh-.3),W3(uE,Vw,Hh),W3(uE,0,Hh)],[UX[0],0,UX[1]],'#B8B3A9')}
  // 위층 바닥 가장자리(위 승강장 뒤 0.3 m 판 + 밑면): 에스컬레이터 위 끝이 위층 바닥에 닿아 보이게
  {const ua=uI1-.2;face(A.solid,[W3(ua,0,Hh),W3(uE,0,Hh),W3(uE,Vw,Hh),W3(ua,Vw,Hh)],[0,1,0],'#E8E3DA');face(A.solid,[W3(ua,0,Hh-.3),W3(ua,Vw,Hh-.3),W3(ua,Vw,Hh),W3(ua,0,Hh)],[-UX[0],0,-UX[1]],'#B8B3A9');face(A.solid,[W3(ua,0,Hh-.3),W3(uE,0,Hh-.3),W3(uE,Vw,Hh-.3),W3(ua,Vw,Hh-.3)],[0,-1,0],'#E4E1DB')}
  // 바닥: 에스컬레이터 둘레 밝은 대리석 + 아래 승강장 앞 짙은 돌 띠 없음(밝게)
  paintQ(...(()=>{const c=W3(U/2,Vw/2,0);return[c[0],c[2]]})(),UX[0],UX[1],U-.1,Vw-.1,.007,fin('#E8E3DA','바닥'));
  if(!OBJS['에스컬레이터']){const c=W3(uI0+Lr*.35,Vw/2,0);mark('에스컬레이터',c[0],1.8,c[2],VX[0],VX[1])}}}

// ---------- 로비 입구(로비 ↔ 주차장 문): 유리 자동문 — 깊이가 되면 2겹(바람막이 전실 2.4 m), 아니면 1겹 ----------
// doorDetail 대신 그림(참 돌려주면 dept_build 기본 문 꾸밈 안 함). ox,oz = 주차장(보는 쪽), 안쪽 = -o
function door(H,d,dx,dz,ox,oz,A_,B_){const {A,PAL,obox,box,face,plate,stamp,mark,OBJS,regAt,at,blk,reg,REG,fin,paintQ,cylA}=H;
 const lob=[A_,B_].find(o=>o&&o.t==='room'&&o.c==='lobby'),cor=d.a==='corridor'||d.b==='corridor';if(!lob||!cor)return false;
 const hw=d.w/2,HD=2.3,ix=-ox,iz=-oz;
 // 깊이 재기: 문 폭+0.6 전체가 로비 안·막힘 없음인 깊이
 const free=(dep)=>{for(let v=-hw-.3;v<=hw+.3;v+=.2){const x=d.p[0]+dx*v+ix*dep,z=d.p[1]+dz*v+iz*dep;const k=at(x,z);if(k<0||reg[k]!==lob.ix||blk[k])return false}return true};
 let D=0;for(let s=.4;s<=6;s+=.2){if(!free(s))break;D=s}
 const two=D>=2.4+1.9;const DV=2.4;
 const doorSet=(off,inner)=>{const c=[d.p[0]+ix*off,d.p[1]+iz*off];
  for(const s of [-1,1])obox(c[0]+dx*(hw+.04)*s,c[1]+dz*(hw+.04)*s,dx,dz,.08,.14,0,HD,fin(PAL.champ,'문'),{blk:false});/* 샴페인 문틀 */
  obox(c[0],c[1],dx,dz,d.w+.16,.22,HD,.32,PAL.charcoal,{blk:false,top:'#3a3c40'});/* 위 상자(구동부) */
  {const q=[c[0]+ox*.115,c[1]+oz*.115];plate(A.solid,q[0],HD+.16,q[1],ox,oz,d.w*.6,.03,.01,PAL.champ)}/* 샴페인 줄(로고 자리는 디자인 회의 뒤) */
  for(const s of [-1,1]){const lc=[c[0]+dx*hw/2*s,c[1]+dz*hw/2*s];const P=(u,y)=>[lc[0]+dx*u,y,lc[1]+dz*u];
   obox(lc[0],lc[1],dx,dz,hw-.03,.05,0,.06,PAL.steel,{blk:false,acc:A.solid});obox(lc[0],lc[1],dx,dz,hw-.03,.05,HD-.06,.06,PAL.steel,{blk:false,acc:A.solid});
   for(const e of [-1,1])obox(lc[0]+dx*(hw/2-.03)*e,lc[1]+dz*(hw/2-.03)*e,dx,dz,.04,.05,0,HD,PAL.steel,{blk:false});/* 문짝 테 */
   sheet2(H,A.glassA,[P(-hw/2+.03,.06),P(hw/2-.03,.06),P(hw/2-.03,HD-.06),P(-hw/2+.03,HD-.06)],[ox,0,oz],'#C9D3D1');
   const q=[lc[0]-dx*s*(hw/2-.18)+ox*.03,lc[1]-dz*s*(hw/2-.18)+oz*.03];plate(A.solid,q[0],1.05,q[1],ox,oz,.03,.5,.02,PAL.steel)}/* 세로 손잡이 */
  {const q=[c[0]+ox*.13,c[1]+oz*.13];obox(q[0],q[1],dx,dz,.16,.06,HD+.02,.05,'#E4E1DB',{blk:false})}/* 감지기 */
  paintQ(c[0],c[1],dx,dz,d.w,.14,.013,PAL.steel)/* 바닥 레일 */};
 doorSet(0,false);
 if(two){doorSet(DV,true);
  for(const s of [-1,1]){const sx=d.p[0]+dx*(hw+.2)*s,sz=d.p[1]+dz*(hw+.2)*s;const P=(t,y)=>[sx+ix*t,y,sz+iz*t];
   sheet2(H,A.glassA,[P(.1,.05),P(DV-.1,.05),P(DV-.1,HD+.3),P(.1,HD+.3)],[dx*s,0,dz*s],'#C9D3D1');/* 옆 유리벽 */
   const m=[sx+ix*DV/2,sz+iz*DV/2];obox(m[0],m[1],ix,iz,DV,.06,0,.08,fin(PAL.champ,'문'),{blk:false});obox(m[0],m[1],ix,iz,DV,.06,HD+.3,.06,PAL.champ,{blk:false});stamp(m[0],m[1],ix,iz,DV/2,.03,0)}
  const mc=[d.p[0]+ix*DV/2,d.p[1]+iz*DV/2];paintQ(mc[0],mc[1],dx,dz,d.w+.3,DV-.3,.011,fin('#CFC8BC','바닥'));paintQ(mc[0],mc[1],dx,dz,d.w-.1,DV-.7,.012,'#BDB5A9')/* 전실 바닥 돌 + 매트 */;
}
 if(!OBJS[two?'자동문_2겹':'자동문_1겹'])mark(two?'자동문_2겹':'자동문_1겹',d.p[0],1.3,d.p[1],ox,oz);
 return true}

// ---------- 로비 물건(로비 방마다): 대리석 바닥 · 큰 로비 = 정산기 2·주차 등록기 1·의자·카트 보관·층 안내 기둥 / 작은 로비 = 정산기 1 ----------
// 벽 따라 자리 찾기: 물건 깊이 + 앞 1.9 m가 그 방 안·막힘 없음, 문에서 1.2 m 떨어짐 — 놓은 뒤 막힘 찍음(다음 물건은 피함)
function wallSpots(H,o,dep,wid){const {WSEG,regAt,at,blk,reg,DOORS}=H;const out=[];
 for(const w of WSEG){const [mx,mz,dx,dz,L,t]=w;for(const sg of [1,-1]){const nx=-dz*sg,nz=dx*sg;if(regAt(mx+nx*(t/2+.3),mz+nz*(t/2+.3))!==o.ix)continue;
   for(let u=-L/2+wid/2+.1;u<=L/2-wid/2-.1;u+=.25){const bx=mx+dx*u+nx*t/2,bz=mz+dz*u+nz*t/2;let ok=true;
    for(let a=-wid/2;a<=wid/2&&ok;a+=.2)for(let b=.1;b<=dep+1.9&&ok;b+=.2){const k=at(bx+dx*a+nx*b,bz+dz*a+nz*b);if(k<0||reg[k]!==o.ix||blk[k])ok=false}
    if(!ok)continue;if(DOORS.some(d=>!d.skip&&Math.hypot(d.p[0]-bx,d.p[1]-bz)<d.w/2+wid/2+1.2))continue;out.push({x:bx,z:bz,dx,dz,nx,nz})}}}
 return out}
function payStation(H,s){const {A,PAL,obox,plate,mark,OBJS,LABELS,stamp,face}=H;const {x,z,dx,dz,nx,nz}=s;const c=[x+nx*.26,z+nz*.26];const P=(u,o,y)=>[c[0]+dx*u+nx*o,y,c[1]+dz*u+nz*o];
 obox(c[0],c[1],dx,dz,.66,.5,0,.08,'#1f2124',{blk:false,top:'#2a2c2f'});obox(c[0],c[1],dx,dz,.6,.44,.08,1.1,'#E4E0D8',{blk:false,top:'#D9D4CB'});/* 받침 + 아이보리 몸통 */
 for(const e of [-1,1])obox(c[0]+dx*.3*e,c[1]+dz*.3*e,dx,dz,.03,.45,.08,1.72,PAL.champ,{blk:false});/* 샴페인 옆 띠 */
 // 기운 윗부분(화면) — 앞으로 15° 기운 판
 {const t=.15;const y0=1.18,y1=1.62;const f0=P(0,.2,y0),f1=P(0,.2-t*(y1-y0)/.45*.45,y1);void f1;
  obox(c[0]-nx*.05,c[1]-nz*.05,dx,dz,.6,.34,1.18,.5,PAL.charcoal,{blk:false,top:'#3a3c40'});const sc=P(0,.125,1.42);plate(A.glow,sc[0],1.42,sc[2],nx,nz,.44,.32,.01,'#2B3440');plate(A.glow,sc[0]+nx*.004,1.52,sc[2]+nz*.004,nx,nz,.36,.05,.005,'#F4E6CF');void f0}
 obox(c[0]-nx*.05,c[1]-nz*.05,dx,dz,.6,.34,1.68,.22,PAL.charcoal,{blk:false});const hd=P(0,.125,1.78);
 LABELS.push({t:'주차 위치 확인 · 정산',x:hd[0]+nx*.008,z:hd[2]+nz*.008,y:1.79,w:.48,kind:'wall',nx,nz,fg:PAL.ivory,small:1});
 // 앞면 아래: 카드 투입구(초록 불)·지폐 투입구·영수증·스피커 판
 const fr=(u,y,w,h,col,a)=>{const q=P(u,.225,y);plate(a||A.solid,q[0],y,q[2],nx,nz,w,h,.01,col)};
 fr(-.12,1.05,.14,.05,'#111214');fr(-.12,1.08,.1,.012,'#7FC79A',A.glow);fr(.12,1.05,.16,.04,'#111214');fr(0,.86,.2,.03,'#111214');fr(0,.55,.3,.2,'#CFC8BC');fr(0,.3,.44,.03,'#A6A6A2');
 stamp(c[0],c[1],dx,dz,.33,.25);if(!OBJS['정산기'])mark('정산기',c[0],1.1,c[1],nx,nz)}
function regKiosk(H,s){const {A,PAL,obox,plate,cylA,mark,OBJS,LABELS,stamp}=H;const {x,z,dx,dz,nx,nz}=s;const c=[x+nx*.3,z+nz*.3];
 obox(c[0],c[1],dx,dz,.5,.4,0,.03,PAL.steel,{blk:false});obox(c[0],c[1],dx,dz,.14,.1,.03,1.0,PAL.charcoal,{blk:false});/* 받침판 + 기둥 */
 obox(c[0],c[1],dx,dz,.5,.12,1.0,.36,PAL.charcoal,{blk:false,top:'#3a3c40'});const sc=[c[0]+nx*.062,c[1]+nz*.062];plate(A.glow,sc[0],1.18,sc[1],nx,nz,.42,.28,.01,'#2B3440');
 LABELS.push({t:'차 번호 4자리',x:sc[0]+nx*.008,z:sc[1]+nz*.008,y:1.24,w:.3,kind:'wall',nx,nz,fg:PAL.ivory,small:1});plate(A.glow,sc[0]+nx*.004,1.11,sc[1]+nz*.004,nx,nz,.3,.06,.005,'#F4E6CF');
 obox(c[0]+nx*.02,c[1]+nz*.02,dx,dz,.5,.16,.92,.08,PAL.champ,{blk:false});/* 샴페인 받침 테 + 영수증 구멍 */plate(A.solid,c[0]+nx*.1,.96,c[1]+nz*.1,nx,nz,.12,.02,.01,'#111214');
 stamp(c[0],c[1],dx,dz,.25,.2);if(!OBJS['주차등록기'])mark('주차등록기',c[0],1.0,c[1],nx,nz)}
function bench(H,s){const {A,PAL,obox,box,mark,OBJS,stamp}=H;const {x,z,dx,dz,nx,nz}=s;const c=[x+nx*.3,z+nz*.3];
 for(const e of [-.75,.75]){obox(c[0]+dx*e,c[1]+dz*e,dx,dz,.06,.42,0,.42,PAL.steel,{blk:false});}/* 다리(판형) */
 for(let i=0;i<4;i++){const o=-.15+i*.1;obox(c[0]+nx*o,c[1]+nz*o,dx,dz,1.8,.085,.42,.04,'#5B4636',{blk:false,top:'#6a5241'})}/* 월넛 좌판 살 */
 obox(c[0]-nx*.17,c[1]-nz*.17,dx,dz,1.8,.04,.48,.38,'#5B4636',{blk:false});/* 등판 */
 stamp(c[0],c[1],dx,dz,.95,.25);if(!OBJS['로비의자'])mark('로비의자',c[0],.5,c[1],nx,nz)}
function cartBay(H,s){const {A,PAL,obox,cylA,mark,OBJS,stamp,plate,face}=H;const {x,z,dx,dz,nx,nz}=s;const c=[x+nx*.55,z+nz*.55];const P=(u,o,y)=>[c[0]+dx*u+nx*o,y,c[1]+dz*u+nz*o];
 // 보관대: 스테인리스 ㄷ자 난간(앞 열림) + 위 작은 판
 for(const u of [-.42,.42]){cylA(A.solid,P(u,-.5,0),P(u,-.5,.95),.025,6,PAL.steel);cylA(A.solid,P(u,.5,0),P(u,.5,.95),.025,6,PAL.steel);cylA(A.solid,P(u,-.5,.95),P(u,.5,.95),.025,6,PAL.steel);cylA(A.solid,P(u,-.5,.45),P(u,.5,.45),.02,5,PAL.steel)}
 cylA(A.solid,P(-.42,-.5,.95),P(.42,-.5,.95),.025,6,PAL.steel);
 // 겹쳐 넣은 카트 3대(앞뒤로 0.2 m씩 밀려 손잡이가 다 보임): 열린 철망 바구니(밑판·옆판 4장 + 위 테·모서리 봉) · 아이 의자 판 · 손잡이(샴페인 덮개) · 받침 틀 · 바퀴 4
 for(let i=0;i<3;i++){const o=-.2+i*.2;const Q=(u,v,y)=>P(u,o+v,y);const WI='#B9BDC1',RIM=PAL.steel;
  const bt=[[-.26,-.36],[.26,-.36],[.26,.34],[-.26,.34]],tp=[[-.3,-.42],[.3,-.42],[.3,.42],[-.3,.42]];const yb=.5,yt=.88;
  face(A.solid,bt.map(([u,v])=>Q(u,v,yb)),[0,1,0],WI);for(let k=0;k<4;k++){const a=bt[k],b=bt[(k+1)%4],c2=tp[(k+1)%4],d2=tp[k];const mu=(a[0]+b[0])/2,mv=(a[1]+b[1])/2;const nn=[dx*mu*0+nx*0,0,0];void nn;
   const out=[ (dx*mu+nx*mv),0,(dz*mu+nz*mv)];sheet2(H,A.solid,[Q(a[0],a[1],yb),Q(b[0],b[1],yb),Q(c2[0],c2[1],yt),Q(d2[0],d2[1],yt)],out,WI);cylA(A.fine,Q(d2[0],d2[1],yt),Q(c2[0],c2[1],yt),.012,4,RIM);cylA(A.fine,Q(a[0],a[1],yb),Q(d2[0],d2[1],yt),.01,3,RIM)}
  face(A.solid,[Q(-.27,.39,.6),Q(.27,.39,.6),Q(.27,.4,.86),Q(-.27,.4,.86)].map(p=>p),[nx,0,nz],'#A9ADB0');/* 아이 의자 판(접힘) */
  cylA(A.solid,Q(-.3,.5,.98),Q(.3,.5,.98),.022,6,PAL.champ);for(const u of [-.27,.27])cylA(A.fine,Q(u,.42,.88),Q(u,.5,.98),.012,4,RIM);/* 손잡이 */
  for(const u of [-.22,.22]){cylA(A.fine,Q(u,-.36,.12),Q(u,.36,.12),.014,4,RIM);cylA(A.fine,Q(u,.36,.12),Q(u,.4,.5),.012,4,RIM);cylA(A.fine,Q(u,-.36,.12),Q(u,-.32,.5),.012,4,RIM)}/* 받침 틀 */
  for(const [u,v] of [[-.22,-.32],[.22,-.32],[-.22,.32],[.22,.32]]){const w=Q(u,v,.06);obox(w[0],w[2],nx,nz,.1,.035,0,.12,'#1d1f22',{blk:false})}}
 stamp(c[0],c[1],dx,dz,.5,.55);if(!OBJS['카트보관대'])mark('카트보관대',c[0],.7,c[1],nx,nz)}
function lobbyBoard(H,s){const {A,PAL,F,FLOORC,obox,plate,mark,OBJS,LABELS,stamp}=H;const {x,z,dx,dz,nx,nz}=s;const c=[x+nx*.2,z+nz*.2];
 obox(c[0],c[1],dx,dz,.9,.3,0,.06,PAL.charcoal,{blk:false});obox(c[0],c[1],dx,dz,.8,.16,.06,1.9,'#5B4636',{blk:false,top:'#6a5241'});/* 월넛 기둥형 안내판 */
 const f=[c[0]+nx*.081,c[1]+nz*.081];plate(A.solid,f[0],1.35,f[1],nx,nz,.68,1.0,.01,PAL.charcoal);plate(A.solid,f[0]+nx*.002,1.95,f[1]+nz*.002,nx,nz,.68,.012,.005,PAL.champ);
 LABELS.push({t:'층 안내',x:f[0]+nx*.006,z:f[1]+nz*.006,y:1.77,w:.5,kind:'wall',nx,nz,fg:PAL.ivory,bg:PAL.charcoal,small:1});
 const FL=[['RF','옥상 정원'],['13F','문화홀'],['7F','식당가'],['1F','명품·화장품'],['B1','식품관'],[F.n,'주차장']];FL.forEach(([a,b2],q)=>{const y=1.62-q*.105;const cur=a===F.n;plate(A.glow,f[0]+nx*.003,y,f[1]+nz*.003,nx,nz,.6,.085,.005,cur?FLOORC[F.n]:'#3A3836');
  LABELS.push({t:a+'  '+b2+(cur?'  (지금)':''),x:f[0]+nx*.008,z:f[1]+nz*.008,y,w:.56,kind:'wall',nx,nz,fg:PAL.ivory,small:1})});
 stamp(c[0],c[1],dx,dz,.45,.15);if(!OBJS['로비안내판'])mark('로비안내판',c[0],1.3,c[1],nx,nz)}
function lobby(H){const {A,REG,F,paintPoly,paintQ,fin,mark,OBJS,regAt,pool}=H;const area=pg=>{let s=0;for(const r of pg){let a=0;for(let k=0;k<r.length;k++){const p=r[k],q=r[(k+1)%r.length];a+=p[0]*q[1]-q[0]*p[1]}s+=Math.abs(a)/2}return s};
 const lobs=REG.filter(o=>o.t==='room'&&o.c==='lobby');
 for(const o of lobs){for(const pg of o.r.p){paintPoly(pg,.007,fin('#E8E3DA','바닥'));/* 밝은 대리석 */
   const b=bbox(pg);for(const ax of [0,1]){const a0=ax?b[1]:b[0],a1=ax?b[3]:b[2];for(let t=Math.ceil(a0/1.2)*1.2;t<a1;t+=1.2){let st=null;const c0=ax?b[0]:b[1],c1=ax?b[2]:b[3];for(let q=c0;q<=c1+.01;q+=.2){const on=q<=c1&&regAt(ax?q:t,ax?t:q)===o.ix;if(on&&st===null)st=q;if((!on||q>c1)&&st!==null){const L=q-st;if(L>.3){const m=(st+q-.2)/2;paintQ(ax?m:t,ax?t:m,ax?1:0,ax?0:1,L-.2,.015,.0075,'#D9D3C8')}st=null}}}}}
   if(!OBJS['로비바닥']){const b=bbox(o.r.p[0]);mark('로비바닥',(b[0]+b[2])/2,.2,(b[1]+b[3])/2,1,0)}}
 // 큰 로비(서·동 이름 묶음)마다: 가장 넓은 조각에 물건, 나머지 조각엔 정산기만 없음
 const groups={};for(const o of lobs){const g=o.n.replace(/-\d+$/,'');(groups[g]||(groups[g]=[])).push(o)}
 for(const g in groups){const big=/큰 로비/.test(g);const os=groups[g].slice().sort((p,q)=>area(q.r.p[0])-area(p.r.p[0]));
  const list=big?[['pay',.6,.7],['pay',.6,.7],['reg',.4,.6],['board',.35,1.0],['bench',.6,1.9],['cart',1.15,1.0]]:[['pay',.6,.7]];
  for(const [k,dep,wid] of list){let put=false;for(const o of os){const sp=wallSpots(H,o,dep,wid);if(!sp.length)continue;const s=sp[Math.floor(sp.length/2)];
    ({pay:payStation,reg:regKiosk,board:lobbyBoard,bench:bench,cart:cartBay})[k](H,s);put=true;break}}}
 // 로비 천장 매입등 빛(바닥에 따뜻한 빛 웅덩이)
 for(const o of lobs)for(const pg of o.r.p){const b=bbox(pg);for(let x=b[0]+1.2;x<b[2]-.6;x+=2.4)for(let z=b[1]+1.2;z<b[3]-.6;z+=2.4)if(regAt(x,z)===o.ix)pool(x,z,.9,.06)}}

// 로고 판(자리는 층마다 디자인 회의로 정함 — 아직 안 씀): 판 + 테 + 로고. dark=진한 바탕(차콜 판·아이보리 글자)
function logoPlate(H,x,y,z,nx,nz,w,dark){const h=w*.3;H.plate(H.A.solid,x,y,z,nx,nz,w,h,.03,dark?H.PAL.charcoal:'#F4F1EA');H.plate(H.A.solid,x-nx*.005,y,z-nz*.005,nx,nz,w+.04,h+.04,.02,H.PAL.champ);logo(H,x+nx*.016,y,z+nz*.016,nx,nz,w*.9,!!dark);if(!H.OBJS['로고'])H.mark('로고',x,y,z,nx,nz)}
const API={is,stalls,ceiling,escalators,door,lobby,begin,logo,finish,logoPlate,logoTex,logoCanvas,payStation,regKiosk,bench,cartBay,lobbyBoard,wallSpots,beam,sheet2};
G.DEPT_PARK=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
