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

const API={is,stalls,ceiling};
G.DEPT_PARK=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
