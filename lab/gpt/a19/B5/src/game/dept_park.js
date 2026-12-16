// 손님 직접 주차층 공통 틀(dept_park.js) — 2026-12-11 본계정. 9차 도안 B3·B4·B5(손님 직접 주차) 같은 틀.
// dept_build.js가 층을 만들 때 부름(DEPT_PARK.is(F)가 참인 층만 — B2 발렛·매장층은 손대지 않음).
// 층마다 다른 것은 층 색(FLOORC)·램프 문 자리·방 이름뿐 — 이 파일 함수는 층 이름을 보지 않고 자료(F)만 봄.
// H = dept_build.js가 넘기는 도구 묶음(obox·box·cylA·cone·plate·face·paintQ·stamp·mark·LABELS·fin …, 같은 격자·같은 3D 모으개).
// 삼각형 아끼기(폰 속도, 층 하나 8만 이하): 칸마다 되풀이되는 것(멈춤턱·주차 유도등)은 면 수를 최소로, 작은 것은 fine 묶음(멀리서 숨김).
(function(G){'use strict';
// G = window(브라우저)·globalThis(node)
const is=F=>!!(F&&F.park&&F.kind==='주차'&&/직접/.test(F.t||''));

// ---------- 칸마다: 멈춤턱(차콜 고무 + 노란 반사 띠 2) ----------
function stalls(H){const {A,obox,face,mark,STALLS}=H;
 for(const q of STALLS){const f=q.f,sd=[-f[1],f[0]];const back=[q.c[0]-f[0]*q.depth/2,q.c[1]-f[1]*q.depth/2];const p0=[back[0]+f[0]*.55,back[1]+f[1]*.55];
  obox(p0[0],p0[1],sd[0],sd[1],1.5,.16,0,.11,'#4a4c4f',{blk:false,top:'#56585b',noEnds:1});
  for(const g of [-.45,.45]){const cx=p0[0]+sd[0]*g+f[0]*.082,cz=p0[1]+sd[1]*g+f[1]*.082;const P=(u,y)=>[cx+sd[0]*u,y,cz+sd[1]*u];face(A.fine,[P(-.11,.035),P(.11,.035),P(.11,.085),P(-.11,.085)],[f[0],0,f[1]],H.PAL.yellow)}
  mark('멈춤턱',p0[0],.05,p0[1],f[0],f[1])}}

// ---------- 천장 줄 조명·스프링클러 망(광수 12/12 07:58 '스프링클러 줄 왜 다 끊어져 있어, 싹 다 연결해') ----------
// 원인: 차로 줄(AISLE_SEG)마다 따로 그리면서 양 끝을 0.5 m씩 잘랐고(L-1), 둘레 차로 앞 9 m에서 끝나는 줄은 이어 줄 생각이 없었고, 관 옆 거리 방향이 줄 방향(앞뒤)에 따라 뒤집혀 서로 만나지 않았음.
// 고침: ① 같은 줄(같은 축·같은 자리)은 하나로 합침 ② 줄 끝 앞 12 m 안에 직각 줄이 있고 그 사이가 차로(벽·램프 아님)면 그 줄까지 늘림 ③ 관은 줄 조명 옆 0.85 m(가로 줄 = +z, 세로 줄 = +x 한 쪽으로 고정)
//  ④ 관 끝은 직각 관에 닿는 자리로 맞춰 T자·ㄱ자·十자 이음(이음쇠), 닿을 관이 없는 끝은 막음 캡. 결과(관·이음·캡)는 nav.ceil에 남겨 검사 ㊽㊾가 봄.
function ceilNet(H,SEG){const {at,code,reg,C,overRamp}=H;const free=(x,z)=>{if(overRamp&&overRamp(x,z))return false;const k=at(x,z);if(k<0)return false;const c=code[k];return reg[k]===0&&c!==C.BLK&&c!==C.NONE};
 const clear=(ax,c,a,b)=>{const lo=Math.min(a,b),hi=Math.max(a,b);for(let t=lo;t<=hi;t+=.25){const x=ax?c:t,z=ax?t:c;if(!free(x,z))return false}return true};/* ax 0 = 가로(x 따라), 1 = 세로(z 따라) */
 let R=[];for(const sg of SEG){const [a,b]=sg;const hz=Math.abs(a[1]-b[1])<.3,vt=Math.abs(a[0]-b[0])<.3;if(!hz&&!vt)continue;const ax=hz?0:1;const c=ax?(a[0]+b[0])/2:(a[1]+b[1])/2;const lo=Math.min(a[ax],b[ax]),hi=Math.max(a[ax],b[ax]);if(hi-lo<2)continue;R.push({ax,c,lo,hi})}
 for(let ch=true;ch;){ch=false;for(let i=0;i<R.length&&!ch;i++)for(let j=i+1;j<R.length&&!ch;j++){const p=R[i],q=R[j];if(p.ax!==q.ax||Math.abs(p.c-q.c)>.3)continue;const g=Math.max(p.lo,q.lo)-Math.min(p.hi,q.hi);if(g>3||(g>0&&!clear(p.ax,p.c,Math.min(p.hi,q.hi),Math.max(p.lo,q.lo))))continue;p.lo=Math.min(p.lo,q.lo);p.hi=Math.max(p.hi,q.hi);R.splice(j,1);ch=true}}
 // ② 끝 늘리기: 직각 줄 가운데 선까지(조명은 그 몸통 옆면까지 — 겹쳐 반짝임 0)
 for(const r of R)for(const e of ['lo','hi']){const v=r[e],dir=e==='hi'?1:-1;let best=null;for(const q of R){if(q.ax===r.ax)continue;if(r.c<q.lo-1||r.c>q.hi+1)continue;const d=(q.c-v)*dir;if(d<-.6||d>12)continue;if(d>0&&!clear(r.ax,r.c,v,q.c))continue;if(!best||Math.abs(d)<Math.abs(best-v))best=q.c}if(best!=null){r[e]=best;r['t'+e]=1}}
 for(const q of R)for(const r of R){if(q.ax===r.ax)continue;if(q.c>r.lo-1&&q.c<r.lo){r.lo=Math.min(r.lo,q.c)}}
 /* 차로 폭이 바뀌어 옆으로 비켜 이어지는 두 줄(끝끼리 4 m 안, 옆으로 10 m 안): 가운데에서 직각으로 꺾어 잇는 짧은 줄(ㄱ·ㄴ) */
 for(const p of R)for(const q of R){if(p===q||p.ax!==q.ax||p.thi||q.tlo)continue;const off=Math.abs(p.c-q.c);if(off<.3||off>10)continue;const g=q.lo-p.hi;if(g<-1||g>4)continue;const m=(p.hi+q.lo)/2;
  if(!clear(p.ax,p.c,p.hi,m)||!clear(q.ax,q.c,m,q.lo)||!clear(1-p.ax,m,p.c,q.c))continue;p.hi=m;q.lo=m;p.thi=1;q.tlo=1;R.push({ax:1-p.ax,c:m,lo:Math.min(p.c,q.c),hi:Math.max(p.c,q.c),tlo:1,thi:1})}/* 직각 줄이 끝 바로 밖 1 m 안에 지나가면 그 줄까지 */
 // ③④ 관
 const so=.85;const P=R.map(r=>({ax:r.ax,c:r.c+so,lo:r.lo+(r.tlo?so:0),hi:r.hi+(r.thi?so:0)}));
 for(const p of P)for(const e of ['lo','hi']){const v=p[e],dir=e==='hi'?1:-1;let best=null;for(const q of P){if(q.ax===p.ax)continue;if(p.c<q.lo-1.2||p.c>q.hi+1.2)continue;const d=(q.c-v)*dir;if(d<-2||d>2)continue;if(best==null||Math.abs(q.c-v)<Math.abs(best-v))best=q.c}if(best!=null){p[e]=best;p['j'+e]=1}}
 for(const p of P)for(const q of P){if(q.ax===p.ax)continue;for(const e of ['lo','hi']){if(!q['j'+e])continue;if(Math.abs(q[e]-p.c)<.01&&q.c>=p.lo-1.2&&q.c<=p.hi+1.2){if(q.c<p.lo)p.lo=q.c;if(q.c>p.hi)p.hi=q.c}}}/* 이어 붙은 관이 이 관 끝 너머에 닿으면 이 관을 그 자리까지 */
 const J=[],CAP=[];const xz=(p,t)=>p.ax?[p.c,t]:[t,p.c];
 for(const p of P)for(const q of P){if(p.ax!==0||q.ax!==1)continue;const x=q.c,z=p.c;if(x<p.lo-.01||x>p.hi+.01||z<q.lo-.01||z>q.hi+.01)continue;const ends=(Math.abs(x-p.lo)<.01||Math.abs(x-p.hi)<.01?1:0)+(Math.abs(z-q.lo)<.01||Math.abs(z-q.hi)<.01?1:0);J.push([+x.toFixed(2),+z.toFixed(2),ends===2?'ㄱ':ends===1?'T':'十'])}
 for(const p of P)for(const t of [p.lo,p.hi]){const [x,z]=xz(p,t);if(!J.some(j=>Math.abs(j[0]-x)<.02&&Math.abs(j[1]-z)<.02))CAP.push([+x.toFixed(2),+z.toFixed(2)])}
 return {L:R,P,J,CAP}}
// 줄조명이 글씨·로고 판을 가리는 구간: 판 점 → 카메라 쪽 선이 조명 높이(HC−0.425~HC−0.31)에서 조명 폭(0.4 m + 여유) 안에 드는 줄 위 구간 [lo, hi, 이름] (검사 tools/dept_geom_check.js 60과 같은 셈)
const CAMD=(()=>{const v=[46,50,48],l=Math.hypot(...v);return v.map(q=>q/l)})();/* 폰 층 보기 기본 각도(dept_gate_browser CAM) */
function camDirs(p){const out=[CAMD];for(const el of [35,45,55])for(const sd of [-.3,0,.3]){const c=Math.cos(el*Math.PI/180),sn=Math.sin(el*Math.PI/180);const hx=p.fx+p.ux*sd,hz=p.fz+p.uz*sd,hl=Math.hypot(hx,hz)||1;out.push([hx/hl*c,sn,hz/hl*c])}return out}
function lightGaps(PR,r,HC,Y,HW){const YS=Y||[HC-.425,HC-.31],hw_=HW||.25;const G=[];for(const p of PR){let lo=1e9,hi=-1e9;for(const d of camDirs(p))for(let u=-p.hw;u<=p.hw+1e-6;u+=.15)for(let y=p.y0;y<=p.y1+1e-6;y+=.15)for(const yl of YS){if(yl<=y)continue;const t=(yl-y)/d[1];const qx=p.x+p.ux*u+d[0]*t,qz=p.z+p.uz*u+d[2]*t;const perp=r.ax?qx:qz,al=r.ax?qz:qx;if(Math.abs(perp-r.c)<hw_&&al>r.lo-.2&&al<r.hi+.2){lo=Math.min(lo,al);hi=Math.max(hi,al)}}
  if(hi>=lo)G.push([lo-.4,hi+.4,p.n])}
 G.sort((a,b)=>a[0]-b[0]);const M=[];for(const g of G){const l=M[M.length-1];if(l&&g[0]<=l[1]+.3){l[1]=Math.max(l[1],g[1]);l[2]+=' '+g[2]}else M.push(g.slice())}return M}
function ceilDraw(H,net){const {A,PAL,F,obox,box,face,cylA,cone,mark,OBJS}=H;const HC=F.h-.12;const RED='#B92620',BR='#D4B05A',IRON='#252930';
 /* 스프링클러 헤드(하향식, 85+ 보강 · 삼각형 최적화): 주철 그루브드 분기 새들+은색 볼트 바 + 빨강 니플 + 크롬 에스커션 + 황동 몸통·프레임·빨강 감열구 + 6각 황동 디플렉터 */
 const head=(x,z,ax)=>{const yc=HC-.2+.0325,y0=yc-.032,y1=HC-.222,y2=HC-.248,y3=HC-.322;
  const ux=ax?0:1,uz=ax?1:0,nx=-uz,nz=ux;
  // 배관 위 그루브드 분기 티 새들(주철 + 관통 은색 볼트 러그 바 → A.metal)
  cylA(A.mep,[x-ux*.065,yc,z-uz*.065],[x+ux*.065,yc,z+uz*.065],.058,6,IRON,false);
  obox(x,z,ux,uz,.044,.150,yc-.015,.030,PAL.steel,{acc:A.fine,blk:false});
  // 수직 분기 니플 + 크롬 에스커션 칼라(A.metal)
  cylA(A.mep,[x,y0,z],[x,y1,z],.025,4,RED,false);
  cylA(A.fine,[x,y1,z],[x,y2,z],.045,6,PAL.steel,true);
  // 황동 몸통 + 빨강 감열 유리구 + 양옆 황동 프레임 암 + 6각 황동 디플렉터
  cone(A.fine,[x,y2,z],[x,y2-.034,z],.026,.015,5,BR,false);
  cylA(A.mep,[x,y2-.030,z],[x,y3+.004,z],.010,3,'#E22B2B',false);
  for(const sg of [-1,1])cylA(A.fine,[x+nx*.020*sg,y2-.016,z+nz*.020*sg],[x+nx*.024*sg,y3+.004,z+nz*.024*sg],.006,3,BR,false);
  const r=.064,P6=[];for(let k=0;k<6;k++){const t=k/6*Math.PI*2;P6.push([x+Math.cos(t)*r,y3,z+Math.sin(t)*r])}
  for(let k=1;k<5;k++){face(A.fine,[P6[0],P6[k],P6[k+1]],[0,1,0],'#E2C26C');face(A.fine,[P6[0],P6[k+1],P6[k]],[0,-1,0],'#8E7A4E')}};
 const quad=(a,c,ux,uz,L,Wd,y,up,col)=>{const nx=-uz,nz=ux,hl=L/2,hw=Wd/2;const P=(u,v)=>[c[0]+ux*u+nx*v,y,c[1]+uz*u+nz*v];face(a,[P(-hl,-hw),P(hl,-hw),P(hl,hw),P(-hl,hw)],[0,up?1:-1,0],col)};
 const near=(x,z,ax)=>net.L.some(q=>q.ax!==ax&&Math.abs((ax?z:x)-q.c)<.4);
 for(const r of net.L){const L=r.hi-r.lo;if(L<.5)continue;const ux=r.ax?0:1,uz=r.ax?1:0;const m=r.ax?[r.c,(r.lo+r.hi)/2]:[(r.lo+r.hi)/2,r.c];const yo=r.ax?.004:0;/* 十자로 겹치는 곳 반짝임 막게 세로 줄 4 mm 아래 */
  /* 글씨·로고 판 앞 끊음(눈검사 12/12 B3~B5 '줄조명이 층 숫자·AN'S 로고 판을 가로질러 가림'): 판 위 점에서 카메라 쪽(폰 기본 각도 + 판 정면 위 35~55°)으로 그은 선이 조명 높이에서 조명 폭 안에 들면 그 구간(+0.4 m) 조명을 끊음 */
  const gaps=lightGaps(H.PROTECT||[],r,HC);if(gaps.length)(net.GAP||(net.GAP=[])).push(...gaps.map(g=>({ax:r.ax,c:r.c,lo:+g[0].toFixed(2),hi:+g[1].toFixed(2),n:g[2]})));
  const pieces=[];{let a=r.lo;for(const g of gaps){if(g[0]>a+.3)pieces.push([a,g[0],a===r.lo?0:1,1]);a=Math.max(a,g[1])}if(r.hi>a+.3)pieces.push([a,r.hi,a===r.lo?0:1,0])}
  for(const [p0,p1,c0,c1] of pieces){const Lp=p1-p0;const mp=r.ax?[r.c,(p0+p1)/2]:[(p0+p1)/2,r.c];
   obox(mp[0],mp[1],ux,uz,Lp,.4,HC-.42-yo,.1,H.fin('#8E8A83','천장'),{acc:A.solid,blk:false,noEnds:(c0||c1)?0:1,tid:0});
   quad(A.glow,mp,ux,uz,Lp-.1,.32,HC-.425-yo,false,'#FFF8EE');quad(A.glow,mp,ux,uz,Lp-.1,.16,HC-.317+yo,true,'#FFF8EE')}/* 1단계 회귀 원복: 줄조명 콘크리트 tid 분리 + 원래 3D 조명선 복원 */
  for(let u=r.lo+1.5;u<r.hi-.8;u+=6){const x=r.ax?r.c:u,z=r.ax?u:r.c;if(near(x,z,r.ax)||gaps.some(g=>u>g[0]-.2&&u<g[1]+.2))continue;cylA(A.fine,[x,HC-.32,z],[x,HC,z],.008,3,PAL.steel)}
  if(!OBJS['줄조명'])mark('줄조명',m[0],HC-.4,m[1],-uz,ux)}
 for(const p of net.P){const L=p.hi-p.lo;if(L<.3)continue;const ux=p.ax?0:1,uz=p.ax?1:0;
  /* 스프링클러 관도 글씨·로고 판 앞 구간은 천장 속으로(그리지 않음 — 망 자료는 그대로 이어짐, 눈검사 12/12 'B3 글자 아래를 흰 막대가 가로지름') */
  const pg=lightGaps(H.PROTECT||[],p,HC,[HC-.31,HC-.135],.15);if(pg.length)(net.PGAP||(net.PGAP=[])).push(...pg.map(g=>({ax:p.ax,c:p.c,lo:+g[0].toFixed(2),hi:+g[1].toFixed(2),n:g[2]})));
  const inG=u=>pg.some(g=>u>g[0]-.1&&u<g[1]+.1);const pcs=[];{let a=p.lo;for(const g of pg){if(g[0]>a+.2)pcs.push([a,g[0]]);a=Math.max(a,g[1])}if(p.hi>a+.2)pcs.push([a,p.hi])}
  const yc=HC-.2+.0325;
  for(const [p0,p1] of pcs){const a=p.ax?[p.c,yc,p0]:[p0,yc,p.c],b=p.ax?[p.c,yc,p1]:[p1,yc,p.c];cylA(A.mep,a,b,.044,8,RED)}/* 소방 주배관(8각 에나멜 강관 DN100, 빨강) */
  for(let u=p.lo+1.5;u<p.hi-.5;u+=3){if(inG(u))continue;const x=p.ax?p.c:u,z=p.ax?u:p.c;head(x,z,p.ax);if(!OBJS['스프링클러'])mark('스프링클러',x,HC-.22,z,-uz,ux)}
  for(let u=p.lo+1.0;u<p.hi-.6;u+=9){if(inG(u))continue;const x=p.ax?p.c:u,z=p.ax?u:p.c;
   // 천장 클레비스 행거 + 주철 그루브드 커플링 링 + 흰색 소방배관 식별 띠
   cylA(A.mep,[x-ux*.034,yc,z-uz*.034],[x+ux*.034,yc,z+uz*.034],.056,6,IRON,false);
   cylA(A.fine,[x+ux*.18,yc,z+uz*.18],[x+ux*.30,yc,z+uz*.30],.047,6,'#EBE6DC',false);
   cylA(A.fine,[x,yc+.05,z],[x,HC,z],.009,3,PAL.steel)}
  if(!OBJS['스프링클러']){const m=p.ax?[p.c,(p.lo+p.hi)/2]:[(p.lo+p.hi)/2,p.c];mark('스프링클러',m[0],HC-.25,m[1],-uz,ux)}}
 for(const j of net.J){const yc=HC-.2+.0325;
  /* 관이음(T·ㄱ·十, 85+ 보강): 주철 8각 빨강 이음쇠 허브 + 빅토릭 그루브드 커플링(진회색) + 양쪽 은색 플랜지 볼트 러그(A.metal) + 천장 클레비스 행거 + 압력계/시험밸브 */
  const hasX=net.P.some(p=>p.ax===0&&Math.abs(p.c-j[1])<.02&&j[0]>=p.lo-.02&&j[0]<=p.hi+.02);
  const hasZ=net.P.some(p=>p.ax===1&&Math.abs(p.c-j[0])<.02&&j[1]>=p.lo-.02&&j[1]<=p.hi+.02);
  cylA(A.mep,[j[0],yc-.058,j[1]],[j[0],yc+.058,j[1]],.064,8,RED,true);
  if(hasX){
   cylA(A.mep,[j[0]-.16,yc,j[1]],[j[0]+.16,yc,j[1]],.058,8,RED,true);
   for(const sg of [-1,1]){
    const cx=j[0]+sg*.145;
    cylA(A.mep,[cx-.030,yc,j[1]],[cx+.030,yc,j[1]],.070,8,IRON,true);
    for(const bs of [-1,1])obox(cx,j[1]+bs*.076,1,0,.048,.026,yc-.018,.036,PAL.steel,{acc:A.fine,blk:false});
   }
  }
  if(hasZ){
   cylA(A.mep,[j[0],yc,j[1]-.16],[j[0],yc,j[1]+.16],.058,8,RED,true);
   for(const sg of [-1,1]){
    const cz=j[1]+sg*.145;
    cylA(A.mep,[j[0],yc,cz-.030],[j[0],yc,cz+.030],.070,8,IRON,true);
    for(const bs of [-1,1])obox(j[0]+bs*.076,cz,0,1,.048,.026,yc-.018,.036,PAL.steel,{acc:A.fine,blk:false});
   }
  }
  // 상단 강철 클레비스 행거 + 육각 너트 + 천장 앵커 플레이트
  cylA(A.fine,[j[0],yc+.058,j[1]],[j[0],HC,j[1]],.011,4,PAL.steel);
  cylA(A.fine,[j[0],yc+.052,j[1]],[j[0],yc+.084,j[1]],.032,6,PAL.steel,true);
  obox(j[0],j[1],1,0,.12,.12,HC-.02,.02,PAL.steel,{acc:A.fine,blk:false});
  // 관이음 측상단 황동 압력계(소방 배관 수압 지시계 — 흰 눈금판 + 주철 베젤 + 황동 니플)
  const gx=j[0]+.09,gz=j[1]-.09;
  cylA(A.fine,[j[0],yc+.01,j[1]],[gx,yc+.09,gz],.014,6,BR,true);
  cylA(A.mep,[gx-.014,yc+.11,gz-.014],[gx+.014,yc+.11,gz+.014],.056,8,IRON,true);
  cylA(A.fine,[gx+.011,yc+.11,gz+.011],[gx+.018,yc+.11,gz+.018],.044,8,'#F4F1EA',true);
  if(!OBJS['관이음'])mark('관이음',j[0],HC-.2,j[1],1,0)}
 for(const c of net.CAP){const p=net.P.find(p=>{const [x,z]=p.ax?[p.c,null]:[null,p.c];return p.ax?Math.abs(p.c-c[0])<.02&&(Math.abs(p.lo-c[1])<.02||Math.abs(p.hi-c[1])<.02):Math.abs(p.c-c[1])<.02&&(Math.abs(p.lo-c[0])<.02||Math.abs(p.hi-c[0])<.02)});if(!p)continue;const ux=p.ax?0:1,uz=p.ax?1:0;const sg=(p.ax?c[1]:c[0])>(p.lo+p.hi)/2?1:-1;
  cylA(A.mep,[c[0],HC-.2+.0325,c[1]],[c[0]+ux*sg*.08,HC-.2+.0325,c[1]+uz*sg*.08],.056,8,RED,true);cylA(A.mep,[c[0]+ux*sg*.01,HC-.2+.0325,c[1]+uz*sg*.01],[c[0]+ux*sg*.045,HC-.2+.0325,c[1]+uz*sg*.045],.064,8,IRON,true);if(!OBJS['관막음'])mark('관막음',c[0],HC-.17,c[1],ux*sg,uz*sg)}/* 끝 막음 캡(빨강 + 주철 클램프) */}
// ---------- 천장: 줄 조명(차로 따라 한 줄) · 스프링클러 관+헤드 · 북쪽 큰 덕트 · 칸마다 주차 유도등 ----------
function ceiling(H){const {A,PAL,F,obox,box,face,cylA,cone,paintQ,mark,OBJS,AISLE_SEG,STALLS,overRamp}=H;const HC=F.h-.12;
 const quad=(a,c,ux,uz,L,Wd,y,up,col)=>{const nx=-uz,nz=ux,hl=L/2,hw=Wd/2;const P=(u,v)=>[c[0]+ux*u+nx*v,y,c[1]+uz*u+nz*v];face(a,[P(-hl,-hw),P(hl,-hw),P(hl,hw),P(-hl,hw)],[0,up?1:-1,0],col)};
 {const net=ceilNet(H,AISLE_SEG);ceilDraw(H,net);H.CEIL&&H.CEIL(net)}/* 줄 조명·스프링클러 = 하나로 이어진 망(ceilNet) */
 // 덕트(은색 사각 0.6×0.35): 북쪽 큰 차로 천장 밑 한 줄 — 3 m마다 이음 테, 6 m마다 흰 디퓨저, 매단 봉
 if(false)/* 천장 덕트 뺌(광수 12/12 06:47 — 층 보기에서 비스듬히 보면 차로를 가로막는 흰 띠처럼 보여 길이 끊겨 보였음) */for(const sg of AISLE_SEG){const a=sg[0],b=sg[1];if(Math.abs(a[1]-b[1])>.1||a[1]>0)continue;const z=a[1]+1.9,xa=Math.min(a[0],b[0]),xb=Math.max(a[0],b[0]);if(xb-xa<4)continue;
  box(xa,z-.3,xb,z+.3,HC-.42,.35,PAL.ceil2,{acc:A.mep,blk:false,top:PAL.ceil});
  for(let x=xa+1.5;x<xb;x+=3)box(x-.025,z-.32,x+.025,z+.32,HC-.44,.39,PAL.ceil2,{acc:A.fine,blk:false});
  for(let x=xa+3;x<xb;x+=6)box(x-.3,z-.3,x+.3,z+.3,HC-.49,.07,'#f4f5f6',{acc:A.fine,blk:false});
  for(let x=xa+.75;x<xb;x+=3)cylA(A.fine,[x,HC-.07,z],[x,HC,z],.01,3,PAL.steel);mark('덕트',(xa+xb)/2,HC-.3,z,0,1)}
 // 주차 유도등(칸마다): 칸 앞 줄 레일 + 차콜 몸통 + 아래 빛(빈칸 초록·장애인 파랑) + 몸통 둘레 빛 테(위에서 보임)
 for(const q of STALLS){if(overRamp(q.c[0],q.c[1]))continue;const p=[q.front[0]-q.f[0]*.35,q.front[1]-q.f[1]*.35],sd=[-q.f[1],q.f[0]];
  obox(p[0],p[1],sd[0],sd[1],q.wid,.06,HC-.2,.05,'#9aa0a6',{blk:false,acc:A.solid,noEnds:1});
  box(p[0]-.07,p[1]-.07,p[0]+.07,p[1]+.07,HC-.3,.1,'#2b2d30',{blk:false,top:'#3a3c40',acc:A.fine});
  {const PG=G.DEPT_PGUIDE;if(PG)PG.light(p[0],HC-.35,p[1],q.t,q.c);else{const lc=q.t==='장애인'?'#6FA0FF':'#5DFF98';quad(A.fineG,p,1,0,.15,.15,HC-.305,false,lc);quad(A.fineG,p,1,0,.24,.24,HC-.29,true,lc)}}/* 빛 = dept_pguide 유도등(칸마다 색 바뀜 — 빈칸 초록·차 있음 빨강·장애인 파랑), 없으면 옛 고정 빛 */
  if(!OBJS['만차등'])mark('만차등',p[0],HC-.3,p[1],q.f[0],q.f[1])}}



// ---------- 백화점 로고 AN'S(안스 백화점, 광수 1안 2026-12-11) — 공용: 텍스처 한 장(위 = 밝은 바탕용, 아래 = 진한 바탕용)을 모든 층이 같이 씀 ----------
// 모양: 세리프 대문자 AN'S(글자 사이 넓게), 아포스트로피만 샴페인 금색, 아래 가는 금색 선 + 작은 '백화점'(광수 고침). 가로:세로 = 4:1.
// 쓰는 법: logo(H,x,y,z,nx,nz,폭,dark) — 판 앞면(보는 쪽 n)에 붙임. 층을 다 만든 뒤 dept_build가 finish(T,group)로 한 그리기에 묶음.
let LQ=null,TWO=null;
function begin(H){if(H&&H.F){FURN[H.F.n]=[];MATS[H.F.n]=[];PROPS[H.F.n]=[]}LQ={p:[],uv:[]};EQ=null;TWO=new Set();LEAVES=[]}/* 앞 층 만들기(검사 checkFloor 등 finish 없이 끝난 것)의 에스컬레이터 줄이 남아 디딤판이 겹쳐 쌓이던 것 막음(Duet 12-11) */
function logo(H,x,y,z,nx,nz,w,dark){if(!LQ)begin();const h=w/4,rx=nz,rz=-nx,fx=x+nx*.004,fz=z+nz*.004;const v0=dark?0:.5,v1=dark?.5:1;
 const P=(a,b)=>[fx+rx*a*w/2,y+b*h/2,fz+rz*a*w/2];const q=[[P(-1,-1),[0,v0]],[P(1,-1),[1,v0]],[P(1,1),[1,v1]],[P(-1,-1),[0,v0]],[P(1,1),[1,v1]],[P(-1,1),[0,v1]]];
 for(const [p,uv] of q){LQ.p.push(...p);LQ.uv.push(...uv)}}
function logoFloor(H,x,z,fx,fz,w,dark,y){if(!LQ)begin();const h=w/4,rx=-fz,rz=fx,yy=y||.014;const v0=dark?0:.5,v1=dark?.5:1;/* 바닥 상감: 들어오는 사람이 바로 읽게(글자 위쪽 = 걷는 쪽 f) */
 const P=(a,b)=>[x+rx*a*w/2+fx*b*h/2,yy,z+rz*a*w/2+fz*b*h/2];const q=[[P(-1,-1),[0,v0]],[P(1,-1),[1,v0]],[P(1,1),[1,v1]],[P(-1,-1),[0,v0]],[P(1,1),[1,v1]],[P(-1,1),[0,v1]]];
 for(const [p,uv] of q){LQ.p.push(...p);LQ.uv.push(...uv)}}
function logoTex(T){if(T.__ansLogoM)return T.__ansLogoM;let map=null;
 if(typeof document!=='undefined'){const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const g=cv.getContext('2d');
  const row=(y0,main,gold)=>{g.textBaseline='alphabetic';g.font="600 150px Georgia, 'Times New Roman', 'Noto Serif KR', serif";const L=['A','N','\u2019','S'],sp=34;const ws=L.map(c=>g.measureText(c).width);const tot=ws.reduce((a,b)=>a+b,0)+sp*(L.length-1);let x=512-tot/2;
   L.forEach((c,i)=>{g.fillStyle=c==='\u2019'?gold:main;g.fillText(c,x,y0+146);x+=ws[i]+sp});g.fillStyle=gold;g.fillRect(512-240,y0+170,480,5);
   g.font="600 54px 'Noto Serif KR', 'Nanum Myeongjo', serif";g.fillStyle=main;const t='백화점';const sp2=14;const w2=[...t].map(c=>g.measureText(c).width);const tw=w2.reduce((a,b)=>a+b,0)+sp2*(t.length-1);let x2=512-tw/2;[...t].forEach((c,i)=>{g.fillText(c,x2,y0+236);x2+=w2[i]+sp2})};
  row(0,'#2B2A28','#B89B6A');row(256,'#F4F0E8','#C9AE7C');map=new T.CanvasTexture(cv);if(T.sRGBEncoding)map.encoding=T.sRGBEncoding;map.anisotropy=4}
 return T.__ansLogoM=new T.MeshBasicMaterial({side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,map,color:map?0xffffff:0x2B2A28,alphaTest:.35,fog:false,toneMapped:false,name:'ans_logo'})}
function logoCanvas(T){const m=logoTex(T);return m.map&&m.map.image}
function finish(T,group,M){if(M)escSteps(T,group,M);leafBuild(T,group,M);if(!LQ||!LQ.p.length){LQ=null;return}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(LQ.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(LQ.uv,2));g.computeBoundingSphere();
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

// ---------- 에스컬레이터 한 쌍 — 교차형(X자, 광수 2026-12-11) · 자동운전 ----------
// 코어 'esc' 자리(긴 쪽 u, 짧은 쪽 v)마다 그 층 → 위층 오름 1 + 위층 → 그 층 내림 1. 30°, 승강장 2.2 m, 디딤판 폭 1.0 m(전체 1.6 m).
// 교차형: 층 번호 k(B5=0, B4=1 …)의 짝·홀에 따라 오름은 v쪽 k%2, 아래 끝 = k%2 ? 끝 B : 끝 A, 내림은 반대쪽 v·반대 끝 →
//  오르는 사람은 위층에서 내리자마자 몸만 돌려 바로 옆(같은 끝·다른 v)에서 다음 오름을 탐. 내림도 같음. 두 대는 X자로 엇갈림.
// 자동운전: 기본 멈춤. DEPT_ESC.call(id) 또는 DEPT_ESC.near(id, 사람 수) → 그 방향으로 움직이고, 마지막 부름 뒤 STOP_AFTER(시뮬 분, SIM.now()) 지나면 멈춤.
//  디딤판은 따로 한 덩어리(층마다 1 그리기) — 움직일 때만 매 화면 위치를 다시 씀(SIM.G.dt × 0.5 m/s). DEPT_ESC.test(true)는 시험용 모두 켬.
const FLOORK=['B5','B4','B3','B2','B1','1F','2F','3F','4F','5F','6F','7F','8F','9F','10F','11F','12F','13F','14F','15F','16F','17F','RF'];
let EQ=null;
const ESC=G.DEPT_ESC||(G.DEPT_ESC={units:{},STOP_AFTER:1.0,SPEED:.5,_test:false,
 call(id){const u=this.units[id];if(!u)return false;u.last=this._now();u.run=true;return true},
 near(id,n){if(n>0)return this.call(id);return false},
 test(on){this._test=!!on;for(const k in this.units)this.units[k].run=!!on||this.units[k].run},
 _now(){return G.SIM&&G.SIM.now?G.SIM.now():0},
 running(id){const u=this.units[id];if(!u)return false;if(this._test)return true;if(u.run&&this._now()-u.last>this.STOP_AFTER)u.run=false;return u.run}});
function escalators(H){const {A,PAL,F,REG,mark,OBJS,paintQ,face,obox,cylA,fin,sArrow}=H;const Hh=F.h;const kf=Math.max(0,FLOORK.indexOf(F.n)),par=kf%2;
 for(const o of REG){if(o.t!=='core'||o.k!=='esc')continue;const b=bbox(o.q.p[0]);const ax=(b[2]-b[0])<(b[3]-b[1]);
  let U=ax?b[3]-b[1]:b[2]-b[0],Vw=ax?b[2]-b[0]:b[3]-b[1];
  let W0=(u,v,y)=>ax?[b[0]+v,y,b[1]+u]:[b[0]+u,y,b[1]+v];let UX0=ax?[0,1]:[1,0],VX=ax?[1,0]:[0,1],ORG=[b[0],b[1]];
  /* 비스듬한 에스컬레이터(지하1 ESC-S 등, 평면 esc.ax가 축과 안 맞음): 자료 끝0·ax·폭으로 기운 틀(본계정 B1 12/12) — 축에 맞는 것은 옛 틀 그대로 */
  const E0=o.q&&o.q.esc,ROT=!!(E0&&E0.ax&&Math.abs(E0.ax[0])>.01&&Math.abs(E0.ax[1])>.01);
  if(ROT){const a=E0.ax,L=Math.hypot(a[0],a[1]);UX0=[a[0]/L,a[1]/L];VX=[-UX0[1],UX0[0]];U=E0.len;Vw=E0.w;const e0=E0.ends[0];ORG=[e0[0]-VX[0]*Vw/2,e0[1]-VX[1]*Vw/2];
   W0=(u,v,y)=>[ORG[0]+UX0[0]*u+VX[0]*v,y,ORG[1]+UX0[1]*u+VX[1]*v]}
  const LB=2.2,u0=.5,Lr=Hh/Math.tan(Math.PI/6),uI0=u0+LB,uI1=uI0+Lr,uE=Math.min(U-.3,uI1+2.2),FL=1.0/* 승강장 안 평평하게 도는 디딤판 길이 */;
  const yL=u=>u<=uI0?0:u>=uI1?Hh:(u-uI0)*Math.tan(Math.PI/6);
  const prof=[u0,uI0,uI1,uE];
  // 방향은 평면 자료(코어 부분 esc.well — 평면 그림 화살표와 같은 값, 0e67207)를 따름. 자료 없으면 옛 짝·홀 규칙
  const E=o.q&&o.q.esc,WL=E&&E.well;let sides;
  if(WL&&WL.up&&WL.down&&E.lanes&&E.ends){const vOf=ln=>{const of=E.lanes[ln].off;return (of[0]*VX[0]+of[1]*VX[1])>0?Vw/2+.85:Vw/2-.85};const mirOf=lo=>{const e=E.ends[lo];const u=(e[0]-ORG[0])*UX0[0]+(e[1]-ORG[1])*UX0[1];return u>U/2};
   sides=[[vOf(WL.up.lane),true,mirOf(WL.up.lo)],[vOf(WL.down.lane),false,mirOf(WL.down.lo)]]}
  else sides=[[Vw/2-.85,0===par,0===par?par===1:par===0],[Vw/2+.85,1===par,1===par?par===1:par===0]];
  for(const [vc,up,mir] of sides){/* up = 오름 · mir = 아래 끝이 u 큰 쪽(뒤집음) */
   const W3=(u,v,y)=>W0(mir?U-u:u,v,y);const UX=mir?[-UX0[0],-UX0[1]]:UX0;const id=o.id+(up?'.up':'.down');
   if(!ESC.units[id])ESC.units[id]={id,run:false,last:-1e9,pos:0};
   (EQ||(EQ=[])).push({id,W3,UX,vc,uI0,uI1,FL,yL,up,Hh});
   // 승강장 판(빗살 판 스테인리스) — 움직이는 디딤판(따로 덩어리)이 빗살 밑으로 들어감
   for(const [ua,ub,y] of [[u0,uI0-FL,0],[uI1+FL,uE,Hh]]){face(A.solid,[W3(ua,vc-.62,y+.012),W3(ub,vc-.62,y+.012),W3(ub,vc+.62,y+.012),W3(ua,vc+.62,y+.012)],[0,1,0],PAL.steel);
    const uc=y?ua+.02:ub-.02;face(A.fine,[W3(uc-.03,vc-.5,y+.016),W3(uc+.03,vc-.5,y+.016),W3(uc+.03,vc+.5,y+.016),W3(uc-.03,vc+.5,y+.016)],[0,1,0],PAL.yellow)}/* 빗살 끝 노란 선 */
   // 디딤판 밑 어두운 홈(평평한 곳·기운 곳 밑바닥) — 디딤판 사이로 보이는 속
   face(A.solid,[W3(uI0-FL,vc-.5,.004),W3(uI0,vc-.5,.004),W3(uI0,vc+.5,.004),W3(uI0-FL,vc+.5,.004)],[0,1,0],'#1d1f22');
   // 양옆: 데크(스테인리스) · 유리 난간 0.9 m · 검은 손잡이 · 바깥 트러스 덮개(아이보리)
   for(const sd of [-1,1]){const vs=vc+sd*.56,vt=vc+sd*.8;
    for(let i=0;i<3;i++){const ua=prof[i],ub=prof[i+1];
     beam(H,A.metal,W3(ua,vs,yL(ua)),W3(ub,vs,yL(ub)),.08,.12,PAL.steel);
     sheet2(H,A.glassA,[W3(ua,vs,yL(ua)+.12),W3(ub,vs,yL(ub)+.12),W3(ub,vs,yL(ub)+.95),W3(ua,vs,yL(ua)+.95)],[VX[0]*sd,0,VX[1]*sd],'#C9D3D1');
     beam(H,A.solid,W3(ua,vs,yL(ua)+.95),W3(ub,vs,yL(ub)+.95),.08,.05,'#1d1f22');
     if(i>0){const yb=u=>Math.max(0,yL(u)-1.1);face(A.solid,[W3(ua,vt,yb(ua)),W3(ub,vt,yb(ub)),W3(ub,vt,yL(ub)+.1),W3(ua,vt,yL(ua)+.1)],[VX[0]*sd,0,VX[1]*sd],'#EDE8DF');
      face(A.solid,[W3(ua,vt,yb(ua)),W3(ub,vt,yb(ub)),W3(ub,vt-sd*1.6,yb(ub)),W3(ua,vt-sd*1.6,yb(ua))],[0,-1,0],'#D9D4CB')}}
    for(const [ue,ds] of [[u0,-1],[uE,1]]){const y=yL(ue)+.95;cylA(A.solid,W3(ue,vs,y),W3(ue+ds*.16,vs,y-.2),.035,5,'#1d1f22');cylA(A.solid,W3(ue+ds*.16,vs,y-.2),W3(ue+ds*.05,vs,.5+yL(ue)),.035,5,'#1d1f22')}
    face(A.solid,[W3(uI1,vt,Hh-1.1),W3(uE,vt,Hh-1.1),W3(uE,vt,Hh+.1),W3(uI1,vt,Hh+.1)],[VX[0]*sd,0,VX[1]*sd],'#EDE8DF')}
   // 입구·출구 표시등(손잡이 끝 아래 앞판): 타는 쪽 = 초록 화살표(도형), 내리는 쪽 = 빨간 X(도형) · 타는 쪽 바닥 앞 센서 기둥(낮은 스테인리스 + 검은 창)
   {const enterLow=up;/* 오름은 아래 끝에서 탐, 내림은 위 끝에서 탐 */
    for(const [ue,ds,isEnter] of [[u0,-1,enterLow],[uE,1,!enterLow]]){const y=yL(ue)+.62;const nx=UX[0]*ds,nz=UX[1]*ds;/* 광수 12/12 12:11 '표시가 세워져 길막하는 거 아니야' — 옛 판(0.9 m 폭, 디딤판 입구 가로막음)을 없애고 실제처럼 양옆 난간 끝(데크 앞면) 작은 표시등으로 */
     for(const sd of [-1,1]){const p=W3(ue+ds*.06,vc+sd*.56,y);
      H.plate(A.solid,p[0],y,p[2],nx,nz,.12,.16,.03,PAL.charcoal);
      if(isEnter)sArrow(A.glow,p[0]+nx*.02,y,p[2]+nz*.02,nx,nz,90,.1,'#7FC79A');
      else{const rx=nz,rz=-nx;for(const a of [1,-1]){const q=(t,v)=>[p[0]+nx*.02+rx*(t*.04+v*.01*a),y+t*.04*a-v*.01,p[2]+nz*.02+rz*(t*.04+v*.01*a)];face(A.glow,[q(-1,-1),q(1,-1),q(1,1),q(-1,1)],[nx,0,nz],'#C9574A')}}}
     if(isEnter){const sp=W3(ue+ds*.35,vc+.72,yL(ue));obox(sp[0],sp[2],UX[0],UX[1],.1,.1,yL(ue),.55,PAL.steel,{blk:false});H.plate(A.solid,sp[0]+nx*.051,yL(ue)+.45,sp[2]+nz*.051,nx,nz,.06,.08,.01,'#1d1f22')}}}/* 센서 기둥 */
   // 바닥 흐름 화살표(도형, 광수 12/11 — 위에서 봐도 오름·내림 구분): 이 층 바닥 끝(아래 끝) 앞 홀 바닥에 칠 — 오름 = 에스컬레이터 쪽으로(타는 곳), 내림 = 밖으로(내리는 곳)
   {/* 광수 12/12 12:58 '바닥 흰 화살표는 잘 안 보여' · 13:02 '너무 크고, 내려가는 곳은 올라가는 곳이 아니라고 표시하는 게 일반적' — 어두운 바탕 판(1.2×0.8 m) 위에: 타는 곳 = 초록 화살표, 내리는 곳 = 빨간 진입금지(빨간 원+흰 가로 막대, 승강기 이용자 준수사항 '운행 반대 방향 탑승 금지') */const sg=up?1:-1;const AP=(a,b,y)=>W3(-1.0+sg*a,vc+b,y);
    face(A.paint,[AP(-.6,-.4,.012),AP(.6,-.4,.012),AP(.6,.4,.012),AP(-.6,.4,.012)],[0,1,0],'#2E3236');
    if(up){const ac='#4CC27E';face(A.paint,[AP(-.45,-.12,.016),AP(.1,-.12,.016),AP(.1,.12,.016),AP(-.45,.12,.016)],[0,1,0],ac);face(A.paint,[AP(.45,0,.016),AP(.1,.3,.016),AP(.1,-.3,.016)],[0,1,0],ac)}
    else{const N=16,R=.3;for(let i=0;i<N;i++){const t0=i/N*Math.PI*2,t1=(i+1)/N*Math.PI*2;face(A.paint,[AP(0,0,.016),AP(Math.cos(t0)*R,Math.sin(t0)*R,.016),AP(Math.cos(t1)*R,Math.sin(t1)*R,.016)],[0,1,0],'#D2453B')}
     face(A.paint,[AP(-.06,-.2,.02),AP(.06,-.2,.02),AP(.06,.2,.02),AP(-.06,.2,.02)],[0,1,0],'#F4F2EC')}}

   // 비상 멈춤 단추(빨강) — 타는 쪽 끝
   {const ue=up?u0:uE,ds=up?-1:1;const p=W3(ue+ds*.15,vc-.72,yL(ue));obox(p[0],p[2],UX[0],UX[1],.12,.12,yL(ue),1.0,PAL.steel,{blk:false});const q=W3(ue+ds*.21,vc-.72,yL(ue)+.9);H.plate(A.glow,q[0],yL(ue)+.9,q[2],UX[0]*ds,UX[1]*ds,.06,.06,.02,'#FF3B30')}
   // 위층 바닥 조각은 그리지 않음(광수 12/11 — 층 보기에서 위층 바닥이 공중에 떠 타는 곳을 가렸음). 위 끝은 스테인리스 승강장 판 + 얇은 테두리만
   {const ua=uI1+FL-.05;for(const [p0,p1] of [[[ua,vc-.85],[uE,vc-.85]],[[ua,vc+.85],[uE,vc+.85]],[[uE,vc-.85],[uE,vc+.85]]])beam(H,A.solid,W3(p0[0],p0[1],Hh-.04),W3(p1[0],p1[1],Hh-.04),.05,.08,'#B8B3A9')}
   /* 위 끝 승강장 밑 받침(아이보리 마감 벽 상자, 바닥 → 위층 높이) — 층 보기에서 위 승강장이 공중에 떠 보였음(눈검사 #9). 이 줄(v)만, 길 격자는 안 막음 */
   {const a0=W3(uI1+.3,vc-.82,0),a1=W3(uE,vc+.82,0);if(ROT){const c=W3((uI1+.3+uE)/2,vc,0);obox(c[0],c[2],UX[0],UX[1],uE-uI1-.3,1.64,0,Hh-.02,'#EDE8DF',{blk:false,top:'#D9D4CB'})}else H.box(Math.min(a0[0],a1[0]),Math.min(a0[2],a1[2]),Math.max(a0[0],a1[0]),Math.max(a0[2],a1[2]),0,Hh-.02,'#EDE8DF',{blk:false,top:'#D9D4CB'})}}
  paintQ(...(()=>{const c=W0(U/2,Vw/2,0);return[c[0],c[2]]})(),UX0[0],UX0[1],U-.1,Vw-.1,.007,fin('#E8E3DA','바닥'));
  if(!OBJS['에스컬레이터']){const c=W0(U/2,Vw/2,0);mark('에스컬레이터',c[0],1.8,c[2],VX[0],VX[1])}}}
// 움직이는 디딤판 덩어리(층마다 하나): 디딤판 0.4 m 간격, 앞 끝 u_s에서 뒤로 0.4 m 디딤판 + 뒤 끝 챌판 + 앞 노란 띠
function escSteps(T,group,M){if(!EQ||!EQ.length){EQ=null;return}const list=EQ;EQ=null;const SD=.4;
 const per=list.map(e=>{const span=(e.uI1+e.FL)-(e.uI0-e.FL);return Object.assign(e,{span,n:Math.floor(span/SD)})});
 const nv=per.reduce((a,e)=>a+e.n*18,0);const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3);
 const C=h=>{const c=new T.Color(h);return c.convertSRGBToLinear?c.convertSRGBToLinear():c};const cT=C('#55585c'),cR=C('#3a3c40'),cY=C('#D9B23A');
 let o=0;const quad=(P,nr,c)=>{/* 거울(내림 쪽 u 뒤집음)이면 감김이 뒤집혀 위에서 안 보였음 — 법선 쪽으로 감김 맞춤 */{const a=P[0],b=P[1],d=P[2];const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];if((uy*vz-uz*vy)*nr[0]+(uz*vx-ux*vz)*nr[1]+(ux*vy-uy*vx)*nr[2]<0)P=[P[0],P[3],P[2],P[1]]}for(const k of [0,1,2,0,2,3]){const p=P[k];pos[o*3]=p[0];pos[o*3+1]=p[1];pos[o*3+2]=p[2];nor[o*3]=nr[0];nor[o*3+1]=nr[1];nor[o*3+2]=nr[2];col[o*3]=c.r;col[o*3+1]=c.g;col[o*3+2]=c.b;o++}};
 const fill=()=>{o=0;for(const e of per){const st=ESC.units[e.id];const a0=e.uI0-e.FL;for(let i=0;i<e.n;i++){let s=((i*SD+(st?st.pos:0))%e.span+e.span)%e.span;const us=a0+s;/* 앞 끝 */
   const y1=e.yL(us),y0=e.yL(us-SD),ub=Math.max(a0,us-SD);const vc=e.vc,w=.5;const nT=[0,1,0],nR=[-e.UX[0],0,-e.UX[1]];
   quad([e.W3(ub,vc-w,y1),e.W3(ub,vc+w,y1),e.W3(us,vc+w,y1),e.W3(us,vc-w,y1)],nT,cT);
   quad([e.W3(ub,vc-w,Math.min(y0,y1)),e.W3(ub,vc+w,Math.min(y0,y1)),e.W3(ub,vc+w,y1),e.W3(ub,vc-w,y1)],nR,cR);
   quad([e.W3(us-.05,vc-w,y1+.004),e.W3(us-.05,vc+w,y1+.004),e.W3(us,vc+w,y1+.004),e.W3(us,vc-w,y1+.004)],nT,cY)}}};
 fill();const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.computeBoundingSphere();
 const m=new T.Mesh(g,M.solid);m.name='esc_steps';m.matrixAutoUpdate=false;m.updateMatrix();
 m.onBeforeRender=()=>{const S=G.SIM;const dt=S&&S.G?S.G.dt||0:0;let moved=false;for(const e of per){const u=ESC.units[e.id];if(!u||!ESC.running(e.id)||!dt)continue;u.pos+=(e.up?1:-1)*ESC.SPEED*Math.cos(Math.PI/6)*dt*(e.up?1:1);moved=true}
  if(moved){fill();g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true}};
 group.add(m)}

// ---------- 로비 입구(로비 ↔ 주차장 문): 유리 자동문 — 깊이가 되면 2겹(바람막이 전실 2.4 m), 아니면 1겹 ----------
// doorDetail 대신 그림(참 돌려주면 dept_build 기본 문 꾸밈 안 함). ox,oz = 주차장(보는 쪽), 안쪽 = -o
// 유리 자동문 한 벌(샴페인 틀·차콜 구동부·유리 두 짝·감지기·바닥 레일) — 로비 문(door)과 1층 바깥 손님 출입구(dept_1f.js)가 같이 씀(Duet2 12/12)
function autoDoor(H,d,dx,dz,ox,oz,off){const {A,PAL,obox,plate,paintQ,fin}=H;const hw=d.w/2,HD=2.3,ix=-ox,iz=-oz;off=off||0;
const c=[d.p[0]+ix*off,d.p[1]+iz*off];
  for(const s of [-1,1])obox(c[0]+dx*(hw+.04)*s,c[1]+dz*(hw+.04)*s,dx,dz,.08,.14,0,HD,fin(PAL.champ,'문'),{blk:false,noTop:1});/* 샴페인 문틀(위는 구동부 상자가 덮음) */
  obox(c[0],c[1],dx,dz,d.w+.16,.22,HD,.32,PAL.charcoal,{blk:false,top:'#3a3c40'});/* 위 상자(구동부) */
  {const q=[c[0]+ox*.115,c[1]+oz*.115];plate(A.solid,q[0],HD+.16,q[1],ox,oz,d.w*.6,.03,.01,PAL.champ)}/* 샴페인 줄(로고 자리는 디자인 회의 뒤) */
  for(const s of [-1,1]){const lc=[c[0]+dx*hw/2*s,c[1]+dz*hw/2*s];const P=(u,y)=>[lc[0]+dx*u,y,lc[1]+dz*u];
   /* AI 움직임(?ai=1일 때만, dept_ai_core.js): 움직이는 문짝(가로·세로 테·유리·손잡이)만 따로 모아 setDoor로 밀어 엶 — 꺼져 있으면 예전과 똑같이 정적 병합(모양·삼각형 같음) */
   const LF=leafAcc(H,d,off,s,dx,dz,hw);const aS=LF?LF.s:A.solid,aG=LF?LF.g:A.glassA;
   obox(lc[0],lc[1],dx,dz,hw-.03,.05,0,.06,PAL.steel,{blk:false,acc:aS,noEnds:1});obox(lc[0],lc[1],dx,dz,hw-.03,.05,HD-.06,.06,PAL.steel,{blk:false,acc:aS,noEnds:1,noTop:1});/* 가로 테: 끝면은 세로 테에 묻힘, 위 테 윗면은 구동부 밑 */
   for(const e of [-1,1])obox(lc[0]+dx*(hw/2-.03)*e,lc[1]+dz*(hw/2-.03)*e,dx,dz,.04,.05,0,HD,PAL.steel,{blk:false,noTop:1,acc:LF?aS:undefined});/* 문짝 테(윗면 = 구동부 밑) */
   sheet2(H,aG,[P(-hw/2+.03,.06),P(hw/2-.03,.06),P(hw/2-.03,HD-.06),P(-hw/2+.03,HD-.06)],[ox,0,oz],'#C9D3D1');
   const q=[lc[0]-dx*s*(hw/2-.18)+ox*.03,lc[1]-dz*s*(hw/2-.18)+oz*.03];plate(aS,q[0],1.05,q[1],ox,oz,.03,.5,.02,PAL.steel)}/* 세로 손잡이 */
  {const q=[c[0]+ox*.13,c[1]+oz*.13];obox(q[0],q[1],dx,dz,.16,.06,HD+.02,.05,'#E4E1DB',{blk:false})}/* 감지기 */
  paintQ(c[0],c[1],dx,dz,d.w,.14,.013,PAL.steel)/* 바닥 레일 */}
// ---------- 움직이는 자동문 문짝(AI 움직임 1단계, 12/14 소장님계정) ----------
// ?ai=1(window.DEPT_AI.on)일 때만 문짝을 따로 모아 finish에서 메시 2개(테 = 금속 재질 · 유리)로 만듦. setDoor(key, side, u) — key = 문 가운데 'x,z'(소수 둘째), side 0 = 주차장 쪽 문(off 0) · 1 = 안쪽 문(전실 끝), u 0 닫힘 ~ 1 열림.
// 문짝은 문 폭 방향(dx,dz)으로만 미끄러짐(바깥으로, 최대 반폭-0.05) — 꼭짓점 원래 자리 + 밀린 거리. 할당 없이 고침(Zero-GC).
let LEAVES=[],LEAFM=null;const aiOn=()=>!!(G.DEPT_AI&&G.DEPT_AI.on);
const doorKey=p=>p[0].toFixed(2)+','+p[1].toFixed(2);
function leafAcc(H,d,off,s,dx,dz,hw){if(!aiOn())return null;const L={key:doorKey(d.p),side:off>0?1:0,s,ax:dx*s,az:dz*s,max:hw-.05,u:0,s_:{p:[],n:[],c:[],ti:[],u:[]},g_:{p:[],n:[],c:[],ti:[],u:[]}};L.s=L.s_;L.g=L.g_;LEAVES.push(L);return L}
function leafBuild(T,group,M){const list=LEAVES;LEAVES=[];LEAFM=null;if(!list.length||!M)return;const out={map:new Map(),parts:[]};
 for(const [k,mat,ro] of [['s',M.metal||M.solid,0],['g',M.glass||M.solid,2]]){let nv=0;for(const L of list)nv+=L[k].p.length/3;if(!nv)continue;const pos=new Float32Array(nv*3),base=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3);let o=0;
  for(const L of list){const a=L[k];L[k+'0']=o;pos.set(a.p,o*3);nor.set(a.n,o*3);col.set(a.c,o*3);o+=a.p.length/3;L[k+'1']=o}base.set(pos);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.computeBoundingSphere();g.boundingSphere.radius+=3;
  const m=new T.Mesh(g,mat);m.name=k==='s'?'ai_door_leaf':'ai_door_glass';m.frustumCulled=false;m.matrixAutoUpdate=false;m.updateMatrix();if(ro)m.renderOrder=ro;group.add(m);out.parts.push({k,g,pos,base})}
 for(const L of list){const id=L.key+'|'+L.side;if(!out.map.has(id))out.map.set(id,[]);out.map.get(id).push(L);delete L.s_;delete L.g_;delete L.s;delete L.g}LEAFM=out}
function setDoor(key,side,u){if(!LEAFM)return false;const ls=LEAFM.map.get(key+'|'+side);if(!ls)return false;u=u<0?0:u>1?1:u;
 for(let i=0;i<ls.length;i++){const L=ls[i];if(L.u===u)continue;L.u=u;const sh=u*L.max,ox=L.ax*sh,oz=L.az*sh;for(let j=0;j<LEAFM.parts.length;j++){const P=LEAFM.parts[j];const v0=L[P.k+'0'],v1=L[P.k+'1'];const pos=P.pos,b=P.base;for(let v=v0;v<v1;v++){pos[v*3]=b[v*3]+ox;pos[v*3+1]=b[v*3+1];pos[v*3+2]=b[v*3+2]+oz}P.g.attributes.position.needsUpdate=true}}return true}
const leafInfo=()=>LEAFM?{doors:[...LEAFM.map.keys()],leaves:[...LEAFM.map.values()].reduce((a,l)=>a+l.length,0),verts:LEAFM.parts.map(p=>p.pos.length/3)}:null;
function door(H,d,dx,dz,ox,oz,A_,B_){const {A,PAL,obox,box,face,plate,stamp,mark,OBJS,regAt,at,blk,reg,REG,fin,paintQ,cylA}=H;
 const lob=[A_,B_].find(o=>o&&((o.t==='room'&&o.c==='lobby')||(o.t==='core'&&o.k==='hall'&&!/화장실/.test(o.n||'')))),cor=d.a==='corridor'||d.b==='corridor';if(!lob||!cor)return false;/* 엘리베이터 홀 입구도 로비와 같은 유리 자동문(회의 로비문 결론 ③ — 회색 양문 X) */
 const hw=d.w/2,HD=2.3,ix=-ox,iz=-oz;
 // 깊이 재기: 문 폭+0.6 전체가 로비 안·막힘 없음인 깊이
 const free=(dep)=>{for(let v=-hw-.3;v<=hw+.3;v+=.2){const x=d.p[0]+dx*v+ix*dep,z=d.p[1]+dz*v+iz*dep;const k=at(x,z);if(k<0||reg[k]!==lob.ix||blk[k])return false}return true};
 let D=0;for(let s=.4;s<=6;s+=.2){if(!free(s))break;D=s}
 if(!TWO)TWO=new Set();const two=D>=2.4+1.9&&!TWO.has(lob.id);if(two)TWO.add(lob.id);/* 바람막이 전실(2겹)은 로비 하나에 한 곳만(주 출입구) — 입구 여러 개인 B2 로비가 모두 2겹이면 삼각형 8만 넘음(12/12 자동문 빠진 곳 채움) */const DV=2.4;d._lobby={two,DV:two?DV:0,ix,iz,ox,oz,room:lob.id};
 const doorSet=(off)=>autoDoor(H,d,dx,dz,ox,oz,off);
 doorSet(0,false);
 if(two){doorSet(DV,true);
  for(const s of [-1,1]){const sx=d.p[0]+dx*(hw+.2)*s,sz=d.p[1]+dz*(hw+.2)*s;const P=(t,y)=>[sx+ix*t,y,sz+iz*t];
   sheet2(H,A.glassA,[P(.1,.05),P(DV-.1,.05),P(DV-.1,HD+.3),P(.1,HD+.3)],[dx*s,0,dz*s],'#C9D3D1');/* 옆 유리벽 */
   const m=[sx+ix*DV/2,sz+iz*DV/2];obox(m[0],m[1],ix,iz,DV,.06,0,.08,fin(PAL.champ,'문'),{blk:false});obox(m[0],m[1],ix,iz,DV,.06,HD+.3,.06,PAL.champ,{blk:false});stamp(m[0],m[1],ix,iz,DV/2,.03,0)}
  const mc=[d.p[0]+ix*DV/2,d.p[1]+iz*DV/2];paintQ(mc[0],mc[1],dx,dz,d.w+.3,DV-.3,.011,fin('#CFC8BC','바닥'));paintQ(mc[0],mc[1],dx,dz,d.w-.1,DV-.7,.012,'#BDB5A9')/* 전실 바닥 돌 + 매트 */;
}
 if(!OBJS[two?'자동문_2겹':'자동문_1겹'])mark(two?'자동문_2겹':'자동문_1겹',d.p[0],1.3,d.p[1],ox,oz);
 doorMat(H,d,lob,dx,dz,ix,iz,two?DV:0);
 return true}
// 출입문 안쪽 로고 매트(광수 12/13 11:03 '있는 곳·없는 곳 섞임' → 주차장→로비·EV 홀 손님 자동문 모두 같은 매트): 문(2겹이면 안쪽 문) 뒤 0.3 m부터 깊이 0.98 m,
//  샴페인 테 2.08×0.98 + 아이보리 바탕 + AN'S 글자(바닥 칠 3장 — 삼각형 6). 매트 네 귀퉁이·가운데가 그 방 안·안 막힘일 때만(안 되면 폭을 문 폭까지 줄여 다시). 기록 MATS(검사).
const MATS={};
function doorMat(H,d,lob,dx,dz,ix,iz,off){const {PAL,paintQ,regAt,at,blk,reg,mark,OBJS,F}=H;const dep=off+.3+.49;const x=d.p[0]+ix*dep,z=d.p[1]+iz*dep;
 const fits=w=>{for(const a of [-1,0,1])for(const b of [-1,0,1]){const qx=x+dx*w/2*a*.98+ix*.47*b,qz=z+dz*w/2*a*.98+iz*.47*b;const k=at(qx,qz);if(k<0||reg[k]!==lob.ix||blk[k])return false}return true};
 let w=2.08;if(!fits(w)){w=Math.max(1.4,Math.min(2.08,d.w));if(!fits(w)){(MATS[F.n]=MATS[F.n]||[]).push({id:d.a+'↔'+d.b,p:d.p,ok:false});return false}}
 paintQ(x,z,dx,dz,w,.98,.0105,PAL.champ);paintQ(x,z,dx,dz,w-.08,.9,.0115,'#F4F1EA');logoFloor(H,x,z,ix,iz,Math.min(1.9,w-.18),false,.0125);
 (MATS[F.n]=MATS[F.n]||[]).push({id:d.a+'↔'+d.b,p:d.p,c:[x,z],w,ok:true});if(!OBJS['로고_바닥상감'])mark('로고_바닥상감',x,.02,z,ix,iz);return true}

// ---------- 로비 물건(로비 방마다): 대리석 바닥 · 큰 로비 = 정산기 2·주차 등록기 1·의자·층 안내 기둥 / 작은 로비 = 정산기 1 (카트 보관대 cartBay는 B1 식품 마트 전용 — 주차층엔 안 둠, 광수 12/11) ----------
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
 stamp(c[0],c[1],dx,dz,.33,.25);propRec(H,{k:'box',x:c[0],z:c[1],dx,dz,L:.68,W:.52,h:1.9});if(!OBJS['정산기'])mark('정산기',c[0],1.1,c[1],nx,nz)}
function regKiosk(H,s){const {A,PAL,obox,plate,cylA,mark,OBJS,LABELS,stamp}=H;const {x,z,dx,dz,nx,nz}=s;const c=[x+nx*.3,z+nz*.3];
 obox(c[0],c[1],dx,dz,.5,.4,0,.03,PAL.steel,{blk:false});obox(c[0],c[1],dx,dz,.14,.1,.03,1.0,PAL.charcoal,{blk:false});/* 받침판 + 기둥 */
 obox(c[0],c[1],dx,dz,.5,.12,1.0,.36,PAL.charcoal,{blk:false,top:'#3a3c40'});const sc=[c[0]+nx*.062,c[1]+nz*.062];plate(A.glow,sc[0],1.18,sc[1],nx,nz,.42,.28,.01,'#2B3440');
 LABELS.push({t:'차 번호 4자리',x:sc[0]+nx*.008,z:sc[1]+nz*.008,y:1.24,w:.3,kind:'wall',nx,nz,fg:PAL.ivory,small:1});plate(A.glow,sc[0]+nx*.004,1.11,sc[1]+nz*.004,nx,nz,.3,.06,.005,'#F4E6CF');
 obox(c[0]+nx*.02,c[1]+nz*.02,dx,dz,.5,.16,.92,.08,PAL.champ,{blk:false});/* 샴페인 받침 테 + 영수증 구멍 */plate(A.solid,c[0]+nx*.1,.96,c[1]+nz*.1,nx,nz,.12,.02,.01,'#111214');
 stamp(c[0],c[1],dx,dz,.25,.2);propRec(H,{k:'box',x:c[0],z:c[1],dx,dz,L:.52,W:.42,h:1.36});if(!OBJS['주차등록기'])mark('주차등록기',c[0],1.0,c[1],nx,nz)}
function bench(H,s){const {A,PAL,obox,box,mark,OBJS,stamp}=H;const {x,z,dx,dz,nx,nz}=s;const c=[x+nx*.3,z+nz*.3];
 (FURN[H.F.n]||(FURN[H.F.n]=[])).push({k:'bench',x:x+nx*.3,z:z+nz*.3,dx,dz,nx,nz,hl:.95,hw:.27,ix:H.regAt?H.regAt(x+nx*.3,z+nz*.3):-1});/* 의자 자리 기록(검사 64) */
 {const BL=(G.DEPT_FOOD&&G.DEPT_FOOD.PARTS&&G.DEPT_FOOD.PARTS.benchLegs)||(typeof require==='function'?(()=>{try{return require('./dept_food.js').PARTS.benchLegs}catch(e){return null}})():null);if(BL)BL(H,c[0],c[1],dx,dz,1.8,.4,.42,PAL.steel,{ins:.15});else for(const e of [-.75,.75])obox(c[0]+dx*e,c[1]+dz*e,dx,dz,.06,.42,0,.42,PAL.steel,{blk:false})}/* 다리 4 + 옆 가로대(광수 12/13 ① '다리 2개뿐' — 공용 benchLegs) */
 for(const e of [-.78,.78])obox(c[0]+dx*e-nx*.17,c[1]+dz*e-nz*.17,dx,dz,.04,.04,.44,.42,PAL.steel,{blk:false});/* 등받이 받침 기둥 2(등판이 뜨지 않게) */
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
// 에스프레소 기계(공용, 12/12 — B1 카페 80점 틀을 함수 하나로, RULES 4장 59): 스테인리스 몸통(뒤 큰 상자 + 앞 머리) · 위 컵 데우개 + 컵 4 · 그룹헤드 2 + 포터필터 손잡이 + 받친 컵 · 스팀봉 · 물받이 망 · 화면·금색 선 · 옆 그라인더 + 원두 통.
// s = {x,z: 기계 바닥 가운데(몸통 앞뒤 가운데), fx,fz: 앞(손님 쪽), y0: 카운터 윗면 높이, gs: 그라인더 쪽(1|-1, 기본 1)}
function espresso(H,s){const {A,obox,cyl,cylA,cone,face,mark}=H;const SSD='#9C9C97',SCR='#2B3440',CH='#2B2D30';const {x,z,fx,fz,y0}=s,gs=s.gs||1,ux=-fz*gs,uz=fx*gs;const yt=y0+.48;
 const W=(u,v,y)=>[x+ux*u+fx*v,y,z+uz*u+fz*v];const Q=(c,pts,n,ac)=>face(ac||A.solid,pts.map(([u,v,y])=>W(u,v,y)),n,c);const NF=[fx,0,fz],UP=[0,1,0];
 const B=(u0,u1,v0,v1,ya,h,c,o)=>{const p=W((u0+u1)/2,(v0+v1)/2,0);obox(p[0],p[2],ux,uz,u1-u0,v1-v0,ya,h,c,Object.assign({blk:false},o||{}))};
 const u0=-.35,u1=.35,vb=-.2,vf=.2;B(u0,u1,vb,vf-.12,y0,yt-y0,'#C8C8C4',{top:SSD});B(u0,u1,vf-.12,vf,y0+.24,yt-y0-.24,'#B9B9B4',{top:SSD});
 Q('#2B2D30',[[u0+.04,vb+.03,yt+.004],[u1-.04,vb+.03,yt+.004],[u1-.04,vf-.15,yt+.004],[u0+.04,vf-.15,yt+.004]],UP);for(let q=0;q<4;q++){const c=W(u0+.1+q*.15,vb+.15,0);cyl(c[0],c[2],.035,yt+.004,.07,q%2?'#F4F1EA':'#E9E4DA',{seg:5,blk:false})}
 Q('#3A3836',[[u0+.03,vf-.12,y0+.02],[u1-.03,vf-.12,y0+.02],[u1-.03,vf+.02,y0+.02],[u0+.03,vf+.02,y0+.02]],UP);Q(SSD,[[u0+.03,vf+.02,y0],[u1-.03,vf+.02,y0],[u1-.03,vf+.02,y0+.02],[u0+.03,vf+.02,y0+.02]],NF);
 for(const gu of [-.17,.17]){cylA(A.solid,W(gu,vf-.06,y0+.24),W(gu,vf-.06,y0+.17),.04,6,'#9C9C97',true);cylA(A.solid,W(gu,vf-.06,y0+.18),W(gu,vf+.12,y0+.18),.014,4,CH);const c=W(gu,vf-.06,0);cyl(c[0],c[2],.03,y0+.02,.07,'#F4F1EA',{seg:5,blk:false})}
 cylA(A.fine,W(u1-.05,vf-.06,y0+.3),W(u1+.02,vf+.04,y0+.06),.006,3,'#C8C8C4');
 Q(SCR,[[-.08,vf+.002,y0+.36],[.08,vf+.002,y0+.36],[.08,vf+.002,y0+.43],[-.08,vf+.002,y0+.43]],NF,A.glow);Q('#C9AE7C',[[u0,vf+.002,yt-.03],[u1,vf+.002,yt-.03],[u1,vf+.002,yt-.01],[u0,vf+.002,yt-.01]],NF);
 {const g=W(u1+.18,-.03,0);obox(g[0],g[2],ux,uz,.18,.22,y0,.36,CH,{blk:false,top:'#3A3C3F'});cone(A.glassA,[g[0],y0+.36,g[2]],[g[0],y0+.58,g[2]],.05,.09,6,'#6E4A3A',false)}
 if(s.mk!==false){const c=W(0,0,0);mark(s.mk||'커피기계',c[0],y0+.2,c[2],fx,fz)}}
// 서 있는 층 안내도 = 기준서 S14(0.9×1.6 차콜 + 샴페인 테 6 cm, 은은한 빛 면, 바닥 받침) — B1 식품관 EV 홀 층 안내판(dept_build S14)과 같은 모양을 공용으로(12/12 팀장 'B2 로비안내판을 B1 층안내판과 같은 공용 모양으로'). s = 벽 위 점 x,z · 벽 방향 dx,dz · 앞 nx,nz
function standBoard(H,s){const {A,PAL,F,FLOORC,obox,plate,mark,OBJS,LABELS,stamp}=H;const {x,z,dx,dz,nx,nz}=s;const at=d=>[x+nx*d,z+nz*d];
 {const b=at(.16);obox(b[0],b[1],dx,dz,.8,.3,0,.08,PAL.charcoal,{blk:false,top:'#3a3836'})}{const f=at(.1);obox(f[0],f[1],dx,dz,.94,.06,.08,1.66,PAL.champ,{blk:false})}
 {const g=at(.135);plate(A.glow,g[0],.92,g[1],nx,nz,.86,1.6,.01,'#3A3836')}{const g=at(.137);plate(A.solid,g[0],1.62,g[1],nx,nz,.7,.006,.004,PAL.champ);plate(A.solid,g[0],.34,g[1],nx,nz,.7,.006,.004,PAL.champ)}
 {const t=at(.15);LABELS.push({t:'층 안내',x:t[0],z:t[1],y:1.7,w:.5,kind:'wall',nx,nz,fg:PAL.ivory,bg:PAL.charcoal,small:1})}
 const FL=[['RF','옥상 정원'],['13F','문화홀'],['7F','식당가'],['1F','명품·화장품'],['B1','식품관'],[F.n,'주차장']];FL.forEach(([a,b2],q)=>{const y=1.48-q*.13;const cur=a===F.n;const g=at(.144);plate(A.glow,g[0],y,g[1],nx,nz,.6,.085,.008,cur?FLOORC[F.n]:'#3a3836');
  const t=at(.152);LABELS.push({t:a+'  '+b2+(cur?'  (지금)':''),x:t[0],z:t[1],y,w:.56,kind:'wall',nx,nz,fg:PAL.ivory,small:1})});
 {const c=at(.16);stamp(c[0],c[1],dx,dz,.47,.16);propRec(H,{k:'box',x:c[0],z:c[1],dx,dz,L:.94,W:.32,h:1.74});if(!OBJS['로비안내판'])mark('로비안내판',c[0],1.3,c[1],nx,nz)}}
function lobbyBoard(H,s){return standBoard(H,s)/* 12/12 팀장 결정: 지하 2~5층 로비 안내판 = S14 서 있는 안내도 하나로(옛 월넛 기둥형은 지움) */}
function logoHangSpots(H,lobs){return logoPick(H,lobs).map(({d})=>{const L=d._lobby;return{x:d.p[0]+L.ox*1.0,z:d.p[1]+L.oz*1.0,y:2.65,ox:L.ox,oz:L.oz,w:2.44,h:.64}})}/* 로고 매단판 자리(천장 줄조명 끊을 곳 미리 셈 — dept_build PROTECT) */
function logoPick(H,lobs){const {DOORS}=H;const out=[];
 const G={};for(const o of lobs){const g=o.n.replace(/-\d+$/,'');if(/큰 로비/.test(g))(G[g]||(G[g]=[])).push(o)}
 const cen=os=>{let x=0,z=0,n=0;for(const o of os){const b=bbox(o.r.p[0]);x+=(b[0]+b[2])/2;z+=(b[1]+b[3])/2;n++}return[x/n,z/n]};const gs=Object.keys(G);
 for(const g of gs){const ids=new Set(G[g].map(o=>o.id));const others=gs.filter(k=>k!==g).flatMap(k=>G[k]);const tc=others.length?cen(others):null,mc=cen(G[g]);
  let best=null;for(const d of DOORS){if(d.skip||!d._lobby||!ids.has(d._lobby.room))continue;const L=d._lobby;let sc=L.two?1:0;if(tc){const vx=tc[0]-mc[0],vz=tc[1]-mc[1],vl=Math.hypot(vx,vz)||1;sc+=2*(L.ox*vx+L.oz*vz)/vl-.01*Math.abs((d.p[0]-mc[0])*L.oz-(d.p[1]-mc[1])*L.ox)}if(!best||sc>best.sc)best={d,sc}}
  if(best)out.push({d:best.d,g,ids})}return out}
function logoSpots(H,lobs){const {A,PAL,F,DOORS,plate,cylA,paintQ,regAt,mark,OBJS}=H;const HC=F.h-.12;
 for(const {d,ids} of logoPick(H,lobs)){const L=d._lobby;
  // ① 매단 판(주차장 쪽, 입구 바깥 1.0 m, 아래 끝 2.35 m — 차로 높이 2.3 m 위)
  {const x=d.p[0]+L.ox*1.0,z=d.p[1]+L.oz*1.0,y=2.65;H.hangRec&&H.hangRec('로고매단판',x,y,z,L.ox,L.oz,2.44,.64);plate(A.solid,x,y,z,L.ox,L.oz,2.44,.64,.05,PAL.champ);plate(A.solid,x,y,z,L.ox,L.oz,2.4,.6,.07,PAL.charcoal);
   for(const s_ of [1,-1])logo(H,x+L.ox*.036*s_,y,z+L.oz*.036*s_,L.ox*s_,L.oz*s_,2.16,true);
   for(const v of [-1,1]){const hx=x+(-L.oz)*v*1.0,hz=z+L.ox*v*1.0;cylA(A.fine,[hx,y+.32,hz],[hx,HC,hz],.008,3,PAL.steel)}
   if(!OBJS['로고_매단판'])mark('로고_매단판',x,y,z,L.ox,L.oz)}
  /* ② 바닥 로고 매트 = 이제 문마다 doorMat(광수 12/13 11:03) */}}
// 쉬는 의자 수(층마다, 검사·보고용) · 가구 자리 기록(검사 63·64 — 광수 12/12 22:39 '벽에 걸침·길 한가운데 의자')
const SEATS={},FURN={},PROPS={};
function propRec(H,o){if(H&&H.F)(PROPS[H.F.n]||(PROPS[H.F.n]=[])).push(o)}
function fpOK(H,ix,cx,cz,dx,dz,hl,hw){const {regAt,at,blk}=H;const nx=-dz,nz=dx;for(const a of [-1,-.5,0,.5,1])for(const b of [-1,0,1]){const x=cx+dx*hl*a+nx*hw*b,z=cz+dz*hl*a+nz*hw*b;if(regAt(x,z)!==ix)return false;const q=at(x,z);if(q<0||blk[q])return false}return true}/* 가구 바닥 자리 전체가 그 방 안 + 아직 비어 있음(벽·문틀·다른 가구와 안 겹침) */
function furn(H,ix,k,cx,cz,dx,dz,hl,hw,ex){(FURN[H.F.n]||(FURN[H.F.n]=[])).push(Object.assign({k,ix,x:cx,z:cz,dx,dz,hl,hw},ex||{}))}
function seat(H,n){SEATS[H.F.n]=(SEATS[H.F.n]||0)+n}
function pot(H,x,z){const {A,PAL,cyl,cylA,face,cone,stamp,plant}=H;cyl(x,z,.23,0,.045,'#1C1E21',{seg:14,blk:false});cyl(x,z,.27,0.045,.46,'#2B2D30',{seg:14,blk:false,top:'#2B2D30'});cylA(A.solid,[x,.485,z],[x,.515,z],.278,14,PAL.champ);cylA(A.solid,[x,.515,z],[x,.56,z],.282,14,'#46423E',true);const P=[];for(let k=0;k<10;k++){const t=k/10*Math.PI*2;P.push([x+Math.cos(t)*.24,.565,z+Math.sin(t)*.24])}for(let k=1;k<9;k++)face(A.solid,[P[0],P[k],P[k+1]],[0,1,0],'#3E2F23');if(plant)plant(x,z,{y:.56,h:1.02,r:.38,n:26,leaf:.26,nc:4});else{cone(A.solid,[x,.56,z],[x,1.45,z],.42,.04,6,'#5A7A52');cone(A.solid,[x,1.1,z],[x,1.7,z],.28,.03,6,'#6B8A63')}stamp(x,z,1,0,.3,.3);propRec(H,{k:'pot',x,z,r:.30,h:1.45});if(!H.OBJS['로비화분'])H.mark('로비화분',x,.9,z,1,0)}
function ESCF(H){const out=[];for(const o of H.REG){if(o.t!=='core'||o.k!=='esc'||!o.q||!o.q.p)continue;const b=bbox(o.q.p[0]);const ax=(b[2]-b[0])<(b[3]-b[1]);if(ax){out.push([(b[0]+b[2])/2,b[1]],[(b[0]+b[2])/2,b[3]])}else{out.push([b[0],(b[1]+b[3])/2],[b[2],(b[1]+b[3])/2])}}return out}/* 에스컬레이터 양 끝(타는 곳·내리는 곳) */
function chair1(H,x,z,nx,nz){const {box,obox,stamp,PAL}=H;const ux=-nz,uz=nx;obox(x,z,ux,uz,.5,.5,.38,.08,'#5B4636',{blk:false,top:'#6a5241'});for(const e of [-.21,.21])obox(x+ux*e,z+uz*e,ux,uz,.04,.42,0,.38,PAL.steel,{blk:false,noTop:1});obox(x-nx*.23,z-nz*.23,ux,uz,.5,.05,.46,.42,'#5B4636',{blk:false});stamp(x,z,ux,uz,.27,.27)}/* 1인 의자(월넛 좌판·등판 + 판 다리 2) */
function lobby(H){SEATS[H.F.n]=0;const {A,REG,F,paintPoly,paintQ,fin,mark,OBJS,regAt,pool}=H;const area=pg=>{let s=0;for(const r of pg){let a=0;for(let k=0;k<r.length;k++){const p=r[k],q=r[(k+1)%r.length];a+=p[0]*q[1]-q[0]*p[1]}s+=Math.abs(a)/2}return s};
 const lobs=REG.filter(o=>o.t==='room'&&o.c==='lobby');
 for(const o of lobs){for(const pg of o.r.p){paintPoly(pg,.007,fin('#E8E3DA','바닥'));/* 밝은 대리석 */
   const b=bbox(pg);for(const ax of [0,1]){const a0=ax?b[1]:b[0],a1=ax?b[3]:b[2];for(let t=Math.ceil(a0/1.2)*1.2;t<a1;t+=1.2){let st=null;const c0=ax?b[0]:b[1],c1=ax?b[2]:b[3];for(let q=c0;q<=c1+.01;q+=.2){const on=q<=c1&&regAt(ax?q:t,ax?t:q)===o.ix;if(on&&st===null)st=q;if((!on||q>c1)&&st!==null){const L=q-st;if(L>.3){const m=(st+q-.2)/2;paintQ(ax?m:t,ax?t:m,ax?1:0,ax?0:1,L-.2,.015,.0075,'#D9D3C8')}st=null}}}}}
   if(!OBJS['로비바닥']){const b=bbox(o.r.p[0]);mark('로비바닥',(b[0]+b[2])/2,.2,(b[1]+b[3])/2,1,0)}}
 // 큰 로비(서·동 이름 묶음)마다: 가장 넓은 조각에 물건, 나머지 조각엔 정산기만 없음
 const groups={};for(const o of lobs){const g=o.n.replace(/-\d+$/,'');(groups[g]||(groups[g]=[])).push(o)}
 for(const g in groups){const big=/큰 로비/.test(g);const os=groups[g].slice().sort((p,q)=>area(q.r.p[0])-area(p.r.p[0]));
  const list=big?[['pay',.6,.7],['pay',.6,.7],['reg',.4,.6],['board',.35,1.0],['bench',.6,1.9],['bench',.6,1.9],['bench',.6,1.9]]:[['pay',.6,.7],['bench',.6,1.9]];/* 쉬는 의자 늘림(12/12 수용 인원 조사 '빠듯') — 벽 의자 큰 로비 3·작은 로비 1 *//* 쇼핑카트는 주차층에 두지 않음 — 백화점은 지하 식품 마트(B1) 안에만(광수 12/11). cartBay()는 B1 식품관용 */
  for(const [k,dep,wid] of list){let put=false;for(const o of os){const sp0=wallSpots(H,o,dep,wid);if(!sp0.length)continue;const mid=Math.floor(sp0.length/2);const sp=sp0.map((v,i)=>[Math.abs(i-mid),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);let s=null;for(const c of sp){if(k!=='bench'){s=c;break}const cx=c.x+c.nx*.3,cz=c.z+c.nz*.3;if((H.DOORS||[]).some(d=>!d.skip&&[-.95,0,.95].some(e=>Math.hypot(d.p[0]-cx-c.dx*e,d.p[1]-cz-c.dz*e)<(d.w||1.2)/2+1.9)))continue;/* 문 앞 1.9 m 비움 */if(fpOK(H,o.ix,cx,cz,c.dx,c.dz,.95,.27)){s=c;break}}if(!s)continue;
    ({pay:payStation,reg:regKiosk,board:lobbyBoard,bench:bench})[k](H,s);H.watt&&H.watt(k,s.x,s.z,s.dx,s.dz,wid/2);if(k==='bench'){seat(H,3)}put=true;break}}}
 /* 가운데 의자 섬(등 맞댄 벤치 2 = 6석 + 양 끝 화분): 로비마다 둘레 길 1.8 m·정산기 앞 줄·자동문 앞을 비운 넓은 바닥(maxRect, 섬 가장자리에서 1.8 m)에만 */
 for(const o of lobs){if(!H.maxRect)break;let n=0;for(let tries=0;tries<4;tries++){const Rr=H.maxRect(o.ix,2.6);if(!Rr)break;const [x0,z0,x1,z1]=Rr;const ax=(x1-x0)>=(z1-z0);const L=ax?x1-x0:z1-z0;if(L<0)break;
   const cx=(x0+x1)/2,cz=(z0+z1)/2;const dx=ax?1:0,dz=ax?0:1,nx=-dz,nz=dx;if(!fpOK(H,o.ix,cx,cz,dx,dz,1.75,.6))break;if((H.DOORS||[]).some(d=>!d.skip&&Math.hypot(d.p[0]-cx,d.p[1]-cz)<(d.w||1.2)/2+1.8+2.0))break;/* 섬 둘레 길 1.8 m가 문 앞과 겹치지 않게 */
   for(const sg of [1,-1])bench(H,{x:cx,z:cz,dx,dz,nx:nx*sg,nz:nz*sg});/* 등받이 = 가운데(서로 등), 앉는 면 = 바깥(12/12 광수 '등받이가 앉는 쪽') */seat(H,6);
   for(const e of [-1.4,1.4])pot(H,cx+dx*e,cz+dz*e);/* 화분은 벤치 끝 밖(앉는 자리 안 막음) */n++;if(!H.OBJS['의자섬'])mark('의자섬',cx,.5,cz,nx,nz)}}
 /* 엘리베이터 홀: 문 없는 벽(문 양옆 1.0 m 비움)에 1인 의자 최대 3 — 의자 앞 남는 폭 2.4 m 이상인 홀만(길 1.8 m 유지, 12/12 팀장) */
 for(const o of REG){if(o.t!=='core'||o.k!=='hall'||!o.q||!o.q.p||/화물/.test(o.n||'')||!/^(A|B|S)\./.test(o.id||''))continue;/* 닫힌 엘리베이터 홀(A·B·S)만 — W1·W2·E1·E2 홀은 에스컬레이터·통로와 이어진 길목(광수 12/12 22:46 '길목 구석 의자')이라 뺌 *//* W1 홀은 계단 부속실 문에서 오는 길이 의자 쪽 벽을 따라 지나감(검사 X) → 안 넣음 */const b=bbox(o.q.p[0]);const ds=(H.DOORS||[]).filter(d=>!d.skip&&(d.a===o.id||d.b===o.id));let put=0;
  const sides=[['n',b[1],0,1],['s',b[3],0,-1],['w',b[0],1,0],['e',b[2],-1,0]].map(([f,wl,nx,nz])=>{const al=f==='n'||f==='s';const L0=al?b[0]:b[1],L1=al?b[2]:b[3];const depth=al?b[3]-b[1]:b[2]-b[0];let segs=[[L0+.3,L1-.3]];
   for(const d of ds){const dist=Math.abs((al?d.p[1]:d.p[0])-wl);if(dist>.8)continue;const du=al?d.p[0]:d.p[1],hw=(d.w||1.2)/2+1.0;segs=segs.flatMap(([p,q])=>du+hw<=p||du-hw>=q?[[p,q]]:[[p,du-hw],[du+hw,q]].filter(([m,n])=>n-m>.6))}
   return {f,wl,nx,nz,al,depth,segs}}).filter(e=>e.depth-.6>=2.4&&e.segs.length).sort((p,q)=>Math.max(...q.segs.map(([a,c])=>c-a))-Math.max(...p.segs.map(([a,c])=>c-a)));
  for(const e of sides){for(const [p,q] of e.segs){for(let t=p+.35;t+.3<=q&&put<3;t+=.7){const x=e.al?t:e.wl+e.nx*.35,z=e.al?e.wl+e.nz*.35:t;if(H.regAt&&H.regAt(x,z)!==H.regAt(x+e.nx*1.5,z+e.nz*1.5))continue;if((H.DOORS||[]).some(d=>!d.skip&&Math.hypot(d.p[0]-x,d.p[1]-z)<(d.w||1.2)/2+2.2))continue;/* 어느 문이든 앞 2.2 m 비움 */{const bx=x-e.nx*.45,bz=z-e.nz*.45;const q=H.at(bx,bz);if(!(q<0||H.blk[q]))continue}/* 등 뒤가 실제 막힌 자리(벽)인 곳만 — 옆 방과 열린 경계는 X(12/13 S 홀 가운데 뜬 의자) *//* 등 뒤가 진짜 벽인 곳만(열린 경계 X) */if(ESCF(H).some(p=>Math.hypot(p[0]-x,p[1]-z)<5.0))continue;/* 에스컬레이터 타는 곳 앞 3 m 비움 */if(!fpOK(H,H.regAt(x,z),x,z,-e.nz,e.nx,.27,.27))continue;chair1(H,x,z,e.nx,e.nz);seat(H,1);furn(H,H.regAt(x,z),'chair',x,z,-e.nz,e.nx,.27,.27,{nx:e.nx,nz:e.nz});put++}if(put>=3)break}if(put>=3)break}
  if(put&&!OBJS['홀의자']){mark('홀의자',(b[0]+b[2])/2,.5,(b[1]+b[3])/2,0,1)}}
 logoSpots(H,lobs);
 // 2단계 얼룩 제거: 2.4 m 격자 흰 원형 도트 pool 제거 — 로비 따뜻한 빛은 dept_mat 대리석 + dept_light 넓은 부드러운 워시로 통합
}

// 로고 판(자리는 층마다 디자인 회의로 정함 — 아직 안 씀): 판 + 테 + 로고. dark=진한 바탕(차콜 판·아이보리 글자)
function logoPlate(H,x,y,z,nx,nz,w,dark){const h=w*.3;H.plate(H.A.solid,x,y,z,nx,nz,w,h,.03,dark?H.PAL.charcoal:'#F4F1EA');H.plate(H.A.solid,x-nx*.005,y,z-nz*.005,nx,nz,w+.04,h+.04,.02,H.PAL.champ);logo(H,x+nx*.016,y,z+nz*.016,nx,nz,w*.9,!!dark);if(!H.OBJS['로고'])H.mark('로고',x,y,z,nx,nz)}
// ---------- 후방 설비실(9차 B5 서쪽 줄: 집수정·배수 펌프실 · 스프링클러밸브실 · 청소 도구실 · 팬룸(급기) · 분전반실) ----------
// 방 안 걷는 네모(maxRect)에서 '문이 없는 가장 긴 벽'을 골라 그 벽에 붙여 놓음. u = 벽 따라, v = 벽에서 안쪽, 앞은 사람 1.2 m 이상 비움.
function sideFrame(H,o){const {DOORS,maxRect}=H;const R=maxRect(o.ix,.05);if(!R)return null;const [x0,z0,x1,z1]=R;
 const ds=DOORS.filter(d=>!d.skip&&(d.a===o.id||d.b===o.id));const sides=[['e',z1-z0],['w',z1-z0],['n',x1-x0],['s',x1-x0]].filter(([f])=>!ds.some(d=>f==='e'?Math.abs(d.p[0]-x1)<.6:f==='w'?Math.abs(d.p[0]-x0)<.6:f==='n'?Math.abs(d.p[1]-z0)<.6:Math.abs(d.p[1]-z1)<.6));
 let f,DU=[];if(sides.length){sides.sort((a,b)=>b[1]-a[1]);f=sides[0][0]}else{/* 네 면 모두 문(지나가는 방, 눈검사 #4 — 그래서 빈 방이었음): 가장 긴 면에 두되 그 면 문 앞(문 폭+0.6 m)은 비움 */f=(z1-z0)>=(x1-x0)?'e':'n';
  for(const d of ds){const on=f==='e'?Math.abs(d.p[0]-x1)<.6:Math.abs(d.p[1]-z0)<.6;if(!on)continue;const u=f==='e'?d.p[1]-z0:d.p[0]-x0;DU.push([u-d.w/2-.6,u+d.w/2+.6])}}
 const hitD=(u0,u1,v0)=>v0<1.4&&DU.some(([a,b])=>Math.max(u0,u1)>a&&Math.min(u0,u1)<b);
 const W3=(u,v,y)=>f==='e'?[x1-v,y,z0+u]:f==='w'?[x0+v,y,z1-u]:f==='n'?[x0+u,y,z0+v]:[x1-u,y,z1-v];
 const n=f==='e'?[-1,0]:f==='w'?[1,0]:f==='n'?[0,1]:[0,-1];const t=f==='e'?[0,1]:f==='w'?[0,-1]:f==='n'?[1,0]:[-1,0];
 const L=f==='e'||f==='w'?z1-z0:x1-x0,D=f==='e'||f==='w'?x1-x0:z1-z0;
 const P=(u0,u1,v0,v1,y0,h,c,op)=>{if(hitD(u0,u1,Math.min(v0,v1)))return;const a=W3(u0,v0,0),b=W3(u1,v1,0);H.box(Math.min(a[0],b[0]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),Math.max(a[2],b[2]),y0,h,c,Object.assign({blk:false},op||{}))};
 const BLK=(u0,u1,v0,v1)=>{if(hitD(u0,u1,Math.min(v0,v1)))return;const a=W3((u0+u1)/2,(v0+v1)/2,0);H.stamp(a[0],a[2],t[0],t[1],(u1-u0)/2,(v1-v0)/2)};
 const CY=(a,u0,v0,y0,u1,v1,y1,r,seg,c,caps)=>hitD(u0,u1,Math.min(v0,v1))?null:H.cylA(a,W3(u0,v0,y0),W3(u1,v1,y1),r,seg,c,caps);
 const PL=(a,u,v,y,w,h,c)=>{if(hitD(u-w/2,u+w/2,v))return;const p=W3(u,v,y);H.plate(a,p[0],y,p[2],n[0],n[1],w,h,.01,c)};
 const LB=(txt,u,v,y,w)=>{if(hitD(u-w/2,u+w/2,v))return;const p=W3(u,v+.012,y);H.LABELS.push({t:txt,x:p[0],z:p[2],y,w,kind:'wall',nx:n[0],nz:n[1],fg:'#2a3038',small:1})};
 const MK=(k,u,v,y)=>{const p=W3(u,v,y);if(!H.OBJS[k])H.mark(k,p[0],y,p[2],n[0],n[1])};
 return {R,f,W3,n,t,L,D,P,BLK,CY,PL,LB,MK}}
const RED='#B23A2E',PIPE='#8E8B84',CHR='#2B2D30';
function sumpRoom(H,o){const fr=sideFrame(H,o);if(!fr)return;const {A,PAL,face,paintQ}=H;const {W3,P,BLK,CY,PL,LB,MK,L}=fr;const HC=H.F.h-.15;
 // 집수정(바닥 구덩이 3.0 × 1.6): 짙은 구덩이 + 강철 격자 뚜껑(줄무늬) + 테두리 앵글 + 노랑 난간(벽 쪽 빼고 세 면)
 const ua=Math.max(.6,L/2-1.5),ub=ua+3.0,va=.15,vb=1.75;
 {const c=W3((ua+ub)/2,(va+vb)/2,0);const tq=fr.t;paintQ(c[0],c[2],tq[0],tq[1],ub-ua,vb-va,.009,'#1d1f22');for(let u=ua+.1;u<ub-.05;u+=.12){const q=W3(u,(va+vb)/2,0);paintQ(q[0],q[2],-tq[1]*0+fr.n[0],fr.n[1],vb-va-.1,.03,.011,'#8a8d91')}}
 P(ua-.05,ub+.05,va-.05,va,0,.03,PAL.steel);P(ua-.05,ub+.05,vb,vb+.05,0,.03,PAL.steel);P(ua-.05,ua,va,vb,0,.03,PAL.steel);P(ub,ub+.05,va,vb,0,.03,PAL.steel);
 const posts=[[ua-.1,vb+.1],[(ua+ub)/2,vb+.1],[ub+.1,vb+.1],[ua-.1,va],[ub+.1,va],[ua-.1,(va+vb)/2],[ub+.1,(va+vb)/2]];for(const [u,v] of posts)CY(A.solid,u,v,0,u,v,1.1,.025,6,PAL.yellow);
 for(const y of [.55,1.1]){CY(A.solid,ua-.1,vb+.1,y,ub+.1,vb+.1,y,.02,5,PAL.yellow);CY(A.solid,ua-.1,va,y,ua-.1,vb+.1,y,.02,5,PAL.yellow);CY(A.solid,ub+.1,va,y,ub+.1,vb+.1,y,.02,5,PAL.yellow)}
 BLK(ua-.15,ub+.15,0,vb+.15);
 // 수중 펌프 2대의 토출관: 구덩이에서 올라와 체크밸브·게이트밸브(핸들) → 모음관 → 벽 따라 천장으로
 for(const k of [0,1]){const u=ua+.8+k*1.4,v=.55;CY(A.solid,u,v,-.2,u,v,1.5,.055,8,PIPE);P(u-.1,u+.1,v-.08,v+.08,.55,.22,'#4a4e53');/* 체크밸브 몸 */CY(A.solid,u,v,.95,u,v,1.12,.085,8,RED);CY(A.fine,u,v,1.12,u,v,1.3,.012,4,PAL.steel);CY(A.fine,u-.12,v,1.3,u+.12,v,1.3,.014,4,RED);CY(A.fine,u,v-.12,1.3,u,v+.12,1.3,.014,4,RED);/* 게이트밸브 + 십자 핸들 */
  CY(A.fine,u+.2,v+.3,1.1,u+.2,v+.3,0,.006,3,CHR)}/* 수위 스위치 줄 */
 CY(A.solid,ua+.8,.55,1.5,ua+2.2,.55,1.5,.06,8,PIPE);CY(A.solid,ua+2.2,.55,1.5,ub+.6,.25,1.5,.06,8,PIPE);CY(A.solid,ub+.6,.25,1.5,ub+.6,.25,HC,.06,8,PIPE);
 for(const u of [ua+.4,ub+.6])P(u-.04,u+.04,0,.28,1.42,.16,PAL.steel);/* 관 받침 */
 // 배수 펌프 제어반(벽걸이): 몸통 · 문 선 · 표시등 3 · 선택 스위치 · 이름판
 const uc=ub+1.35<L-.4?ub+1.2:Math.max(.5,ua-1.0);P(uc-.4,uc+.4,0,.28,.55,1.25,'#d8d6d0',{top:'#cfccc5'});PL(A.solid,uc,.285,1.17,.76,1.2,'#e2e0da');PL(A.solid,uc,.29,1.62,.5,.1,'#F4F1EA');LB('배수 펌프 제어반',uc,.29,1.62,.46);
 ['#7FC79A','#E8C27A','#C9574A'].forEach((c,i)=>PL(A.glow,uc-.15+i*.15,.292,1.4,.06,.06,c));for(const k of [-1,1])CY(A.fine,uc+k*.12,.28,1.15,uc+k*.12,.33,1.15,.03,6,CHR,true);CY(A.solid,uc,.15,1.8,uc,.15,HC,.04,6,'#6E6F70');/* 전선관 */
 BLK(uc-.45,uc+.45,0,.35);{const c1=W3((ua+ub)/2,(va+vb)/2,0),c2=W3(uc,.16,0);propRec(H,{k:'box',x:c1[0],z:c1[2],dx:fr.t[0],dz:fr.t[1],L:ub-ua+.2,W:vb-va+.2,h:1.1});propRec(H,{k:'box',x:c2[0],z:c2[2],dx:fr.t[0],dz:fr.t[1],L:.84,W:.32,h:1.8})}MK('집수정',(ua+ub)/2,(va+vb)/2,.3);MK('배수펌프제어반',uc,.3,1.2)}
function valveRoom(H,o){const fr=sideFrame(H,o);if(!fr)return;const {A,PAL}=H;const {P,BLK,CY,PL,LB,MK,L}=fr;const HC=H.F.h-.15;
 const n=L>7?2:1;for(let k=0;k<n;k++){const u=L*(k+1)/(n+1),v=.45;
  CY(A.solid,u,v,0,u,v,HC,.075,10,RED);/* 주관(빨강) */CY(A.solid,u,v,.75,u,v,1.15,.14,12,RED,true);P(u-.18,u+.18,v-.05,v+.05,.82,.26,'#8f2c23');/* 알람밸브 몸 + 플랜지 */
  for(const y of [.72,1.18])CY(A.solid,u,v,y,u,v,y+.04,.17,12,'#8a8d91',true);
  CY(A.solid,u,v,.35,u,v,.55,.1,10,RED,true);CY(A.solid,u,v,.45,u,v+.25,.45,.015,4,PAL.steel);CY(A.solid,u,v+.25,.45,u,v+.27,.45,.13,10,'#3a3c40',true);/* 개폐 표시형 밸브 + 핸들 바퀴 */
  for(const [du,y] of [[-.16,1.3],[.16,.62]]){CY(A.fine,u+du*.6,v,y,u+du,v,y,.012,4,PAL.steel);CY(A.fine,u+du,v,y,u+du,v+.05,y,.045,10,'#F4F1EA',true)}/* 압력계 2 */
  CY(A.solid,u+.14,v,.95,u+.45,v,.95,.025,6,RED);CY(A.solid,u+.45,v,.95,u+.45,v,.05,.025,6,RED);P(u+.35,u+.55,v-.1,v+.1,0,.03,'#3a3c40');/* 배수관 → 바닥 배수구 */
  P(u-.33,u-.2,v-.06,v+.06,1.0,.16,'#d8d6d0');/* 압력 스위치 */PL(A.solid,u,.06,1.75,.42,.12,'#F4F1EA');LB('알람밸브 '+(k+1)+'호',u,.065,1.75,.38);
  BLK(u-.4,u+.6,0,.75)}
 MK('알람밸브',L/(n+1),.45,1.0)}
function janitorRoom(H,o){const fr=sideFrame(H,o);if(!fr)return;const {A,PAL}=H;const {P,BLK,CY,PL,MK,L}=fr;
 // 청소 싱크(바닥형 물통 + 수전) · 철제 선반(세제·두루마리) · 청소 카트 · 바닥 세척기
 let u=.5;{P(u,u+.9,0,.65,0,.35,'#E4E0D8',{top:'#BFC3C6'});P(u+.06,u+.84,.06,.59,.351,.004,'#8E949A');CY(A.solid,u+.45,.05,1.0,u+.45,.25,1.0,.02,6,PAL.steel);CY(A.solid,u+.45,.25,1.0,u+.45,.25,.85,.02,6,PAL.steel);for(const k of [-1,1])CY(A.fine,u+.45+k*.12,.06,1.1,u+.45+k*.12,.12,1.1,.03,6,'#3a3c40',true);PL(A.solid,u+.45,.02,1.6,.5,.4,'#BFC3C6');MK('청소싱크',u+.45,.3,.5);BLK(u,u+.9,0,.65)}
 u=1.7;{const w=1.2,d=.45;for(const [a,b] of [[u,0],[u+w,0],[u,d],[u+w,d]])P(a-.02,a+.02,b,b+.04,0,1.9,PAL.steel);for(const y of [.15,.6,1.05,1.5,1.88])P(u,u+w,0,d,y,.03,'#A6A6A2');
  const R=H.R;for(const y of [.18,.63,1.08,1.53])for(let x=u+.06;x<u+w-.1;x+=.16){if(R()<.25)continue;const h=.15+R()*.18,c=['#4E8C88','#F4F1EA','#8FA582','#6F8FA8','#BE9C4C'][Math.floor(R()*5)];P(x,x+.11,.1,.3,y+.03,h,c)}MK('청소선반',u+w/2,.25,1.0);BLK(u,u+w,0,d)}
 u=3.3;if(u+1.15<L-.3){const v0=.15,GR='#7d838a',GD='#3d4146',BK='#1d1f22';/* 청소 카트(눈검사 10차 76 — '파란 상자'): 회색 수지 몸 + 노란 비닐 봉투 칸 + 위 선반(세제 병) + 밀대 손잡이 · 노란 걸레 물통 + 짤순이 + 걸레 자루 · 뒤 큰 바퀴 2 + 앞 작은 바퀴 2 */
  P(u+.03,u+1.08,v0,v0+.5,.09,.05,GD);/* 바닥 판 */
  for(const v of [v0-.03,v0+.53])CY(A.solid,u+.92,v,.12,u+.92,v+(v<v0?.04:-.04)*-1,.12,.12,12,BK,true);/* 뒤 큰 바퀴 */
  for(const v of [v0+.07,v0+.43]){CY(A.solid,u+.12,v,.0,u+.12,v,.09,.012,4,PAL.steel);CY(A.solid,u+.12,v-.02,.045,u+.12,v+.02,.045,.045,8,BK,true)}/* 앞 작은 바퀴 */
  P(u+.58,u+1.05,v0+.02,v0+.48,.14,.62,'#D3AE3F');/* 노란 비닐 봉투(칸 안) */
  for(const [a,b] of [[u+.56,v0],[u+1.07,v0],[u+.56,v0+.5],[u+1.07,v0+.5]])CY(A.solid,a,b,.12,a,b,.92,.016,6,GR);/* 몸 기둥 */
  P(u+.55,u+1.08,v0,v0+.02,.12,.8,GR);P(u+.55,u+1.08,v0+.48,v0+.5,.12,.8,GR);/* 옆판(회색 수지) */
  P(u+.54,u+1.09,v0-.01,v0+.51,.9,.05,'#6c7279',{top:'#8a9096'});/* 위 선반 */
  [['#3E7CB1',.62,.1],['#5E9A6B',.7,.22],['#F4F1EA',.8,.36],['#C9574A',.95,.15]].forEach(([c,a,b])=>CY(A.solid,u+a,v0+b,.95,u+a,v0+b,1.13,.035,8,c,true));/* 세제 병 */
  for(const v of [v0+.06,v0+.44])CY(A.solid,u+1.08,v,.92,u+1.16,v,1.08,.016,6,PAL.steel);CY(A.solid,u+1.16,v0+.06,1.08,u+1.16,v0+.44,1.08,.02,8,BK);/* 밀대 손잡이(검정 고무) */
  P(u+.06,u+.48,v0+.06,v0+.44,.14,.3,PAL.yellow,{top:'#3a6c99'});/* 노란 걸레 물통(위 = 물) */P(u+.05,u+.49,v0+.05,v0+.45,.43,.03,'#c79a19');/* 물통 테 */
  P(u+.3,u+.47,v0+.1,v0+.4,.46,.16,'#6c7279');/* 짤순이 */CY(A.solid,u+.42,v0+.25,.62,u+.36,v0+.25,1.05,.014,5,PAL.steel);/* 짤순이 손잡이 */
  CY(A.solid,u+.18,v0+.25,.2,u+.08,v0+.3,1.5,.013,5,'#BFC3C6');P(u+.12,u+.26,v0+.15,v0+.35,.2,.18,'#E4E0D8');/* 걸레 자루 + 걸레 */
  MK('청소카트',u+.55,.4,.6);{const c_=fr.W3(u+.55,v0+.25,0);propRec(H,{k:'box',x:c_[0],z:c_[2],dx:fr.t[0],dz:fr.t[1],L:1.1,W:.54,h:1.0})}BLK(u,u+1.2,0,v0+.55)}
 u=4.75;if(u+.75<L-.3){const BL='#2f5e8a',BK='#1d1f22',GY='#3a3d42';/* 바닥 세척기(보행식, 12/12 눈검사 79 '상자 느낌' → 새로): 앞(벽 쪽) 둥근 솔 덮개 + 범퍼 테 · 짙은 회색 아래 틀 · 파란 탱크 몸(앞 둥근 코) · 회색 뚜껑(앞 둥글게 + 경첩 선) · 세제 뚜껑 · 뒤 큰 바퀴 2(허브) · 뒤 곡선 스퀴지(3 마디 고무 날 + 끝 바퀴) + 흡입 호스 · 배수 호스 · 뒤로 기운 손잡이 기둥 2 + 고리 봉 + 기운 조작판(화면·버튼 2) + 아래 운전 레버 */
  CY(A.solid,u+.3,.32,.02,u+.3,.32,.14,.29,16,'#26292d',true);CY(A.solid,u+.3,.32,.1,u+.3,.32,.14,.31,16,GY,true);for(const sg of [-1,1])CY(A.fine,u+.3+sg*.315,.30,.08,u+.3+sg*.315,.30,.125,.04,8,'#7D8288',true);/* 솔 덮개 + 범퍼 테 + 양옆 보호 범퍼 롤러 */
  P(u+.06,u+.54,.28,.86,.1,.12,GY);/* 아래 틀 */
  P(u+.04,u+.56,.34,.84,.22,.4,BL,{top:'#3a6c99'});CY(A.solid,u+.3,.34,.22,u+.3,.34,.62,.26,14,BL,true);P(u+.032,u+.042,.48,.70,.28,.24,'#DCE6EE');P(u+.558,u+.568,.48,.70,.28,.24,'#DCE6EE');/* 탱크 몸 + 앞 둥근 코 + 양옆 수위 게이지 창 */
  P(u+.06,u+.54,.36,.82,.62,.05,GY,{top:'#474b51'});CY(A.solid,u+.3,.36,.62,u+.3,.36,.67,.24,14,GY,true);P(u+.06,u+.54,.8,.815,.62,.055,'#2a2c2f');/* 회색 뚜껑(앞 둥글게) + 경첩 선 */
  CY(A.solid,u+.42,.6,.67,u+.42,.6,.71,.055,10,PAL.yellow,true);/* 세제 넣는 뚜껑 */
  for(const uu of [u+.01,u+.59]){const o=uu<u+.3?-1:1;CY(A.solid,uu,.7,.15,uu+o*.07,.7,.15,.15,14,BK,true);CY(A.solid,uu+o*.071,.7,.15,uu+o*.075,.7,.15,.07,10,'#9aa0a6',true)}/* 뒤 큰 바퀴 + 허브 */
  {const pts=[[u-.08,.9],[u+.12,.98],[u+.48,.98],[u+.68,.9]];for(let k=0;k<3;k++)CY(A.solid,pts[k][0],pts[k][1],.04,pts[k+1][0],pts[k+1][1],.04,.035,6,BK);CY(A.solid,u+.12,.97,.08,u+.48,.97,.08,.025,6,'#9aa0a6');for(const q of [pts[0],pts[3]])CY(A.solid,q[0],q[1],.03,q[0],q[1]+.001,.03,.03,8,'#4a4e53',true)}/* 곡선 스퀴지(고무 날 3 마디 + 틀) + 끝 바퀴 */
  CY(A.solid,u+.3,.96,.09,u+.36,.82,.5,.025,6,'#2a2c2f');CY(A.solid,u+.58,.78,.5,u+.6,.8,.15,.022,6,'#7d8288');/* 흡입 호스 · 배수 호스(옆에 걸림) */
  for(const uu of [u+.1,u+.5])CY(A.solid,uu,.8,.62,uu,1.04,1.0,.02,6,'#4a4e53');CY(A.solid,u+.08,1.06,1.03,u+.52,1.06,1.03,.022,8,BK);/* 손잡이 기둥 2 + 고리 봉 */
  {const a=[u+.14,.86,.78],b=[u+.46,.86,.78];P(u+.14,u+.46,.84,.97,.74,.13,'#2b2d30',{top:'#3a3c40'});PL(A.glow,u+.26,.971,.83,.09,.05,'#7FC79A');PL(A.solid,u+.38,.971,.83,.035,.035,PAL.yellow);PL(A.solid,u+.42,.971,.83,.035,.035,'#B23A2E')}/* 조작판(화면·버튼 2) */
  CY(A.solid,u+.12,1.0,.96,u+.48,1.0,.96,.012,6,'#9aa0a6');/* 운전 레버 */
  MK('바닥세척기',u+.3,.5,.5);{const c_=fr.W3(u+.3,.58,0);propRec(H,{k:'box',x:c_[0],z:c_[2],dx:fr.t[0],dz:fr.t[1],L:.62,W:.78,h:.95})}BLK(u-.1,u+.7,0,1.1)}}
function fanRoom(H,o){const fr=sideFrame(H,o);if(!fr)return;const {A,PAL}=H;const {P,BLK,CY,PL,LB,MK,L}=fr;const HC=H.F.h-.15;
 // 급기 팬(원심 팬): 받침 틀 + 방진 고무 4 · 달팽이 몸(가로 원통) · 위로 나가는 덕트(천장까지) · 모터 + 벨트 덮개 · 흡입구 · 제어반
 const u0=Math.max(.3,L/2-1.2),uc=u0+.9,vc=.75;P(u0,u0+2.2,.2,1.3,0,.12,'#4a4e53');for(const [a,b] of [[u0+.1,.3],[u0+2.0,.3],[u0+.1,1.1],[u0+2.0,1.1]])P(a,a+.12,b,b+.12,.12,.06,'#1d1f22');
 P(u0+.1,u0+2.1,.25,1.25,.18,.06,'#5E5953');CY(A.solid,uc-.35,vc,.95,uc+.35,vc,.95,.72,16,'#9FA19E',true);CY(A.solid,uc-.37,vc,.95,uc-.35,vc,.95,.74,16,'#7d8085',true);CY(A.solid,uc+.35,vc,.95,uc+.37,vc,.95,.74,16,'#7d8085',true);
 P(uc-.3,uc+.3,vc-.72,vc-.12,.95,.9,'#9FA19E');P(uc-.34,uc+.34,vc-.76,vc-.08,1.85,.06,'#7d8085');P(uc-.32,uc+.32,vc-.74,vc-.1,1.91,HC-1.91,PAL.ceil2||'#D6D3CC');/* 토출구 → 덕트(천장까지) */
 CY(A.solid,uc+.37,vc,.95,uc+.6,vc,.95,.38,14,'#8E8B84',true);/* 흡입 벨마우스 */CY(A.solid,uc+1.0,vc-.1,.42,uc+1.5,vc-.1,.42,.2,12,'#3f6e8f',true);P(uc+1.45,uc+1.55,vc-.25,vc+.05,.2,.44,'#3f6e8f');/* 모터 */P(uc+.55,uc+1.05,vc-.42,vc-.32,.3,.75,'#D9B23A');/* 벨트 덮개(노랑) */
 BLK(u0,u0+2.2,0,1.35);
 const up=u0+2.6<L-.5?u0+2.7:Math.max(.5,u0-.8);P(up-.3,up+.3,0,.25,.6,1.0,'#d8d6d0',{top:'#cfccc5'});PL(A.solid,up,.255,1.0,.56,.95,'#e2e0da');['#7FC79A','#E8C27A'].forEach((c,i)=>PL(A.glow,up-.08+i*.16,.258,1.42,.05,.05,c));PL(A.glow,up,.258,1.2,.2,.1,'#2B3440');PL(A.solid,up,.26,1.68,.5,.1,'#F4F1EA');LB('급기 팬 제어반',up,.26,1.68,.46);BLK(up-.35,up+.35,0,.3);
 MK('급기팬',uc,.75,1.0);MK('팬제어반',up,.3,1.1)}
function panelRoom(H,o){const fr=sideFrame(H,o);if(!fr)return;const {A,PAL}=H;const {P,BLK,CY,PL,LB,MK,L}=fr;const HC=H.F.h-.15;
 const names=['전등 분전반','동력 분전반','비상 분전반'];const w=.8,gap=.35,tot=names.length*w+(names.length-1)*gap;let u=Math.max(.3,(L-tot)/2);const u0=u;
 P(u0-.2,u0+tot+.2,.02,.42,2.6,.08,PAL.steel);for(const s of [0,.38])P(u0-.2,u0+tot+.2,.02+s,.06+s,2.6,.14,PAL.steel);/* 케이블 사다리(벽 위) */
 names.forEach((nm,i)=>{const um=u+w/2;P(u,u+w,0,.25,.5,1.5,nm==='비상 분전반'?'#d8cfc2':'#d8d6d0',{top:'#cfccc5'});PL(A.solid,um,.255,1.25,w-.06,1.44,'#e2e0da');PL(A.solid,um,.258,1.25,.012,1.4,'#9aa0a6');
  CY(A.fine,um+.28,.26,1.2,um+.28,.3,1.2,.02,6,CHR,true);PL(A.solid,um,.26,1.85,.62,.1,'#F4F1EA');LB(nm,um,.26,1.85,.58);PL(A.glow,um-.25,.26,1.65,.04,.04,'#7FC79A');
  for(const k of [-.2,0,.2])CY(A.solid,um+k,.12,2.0,um+k,.12,2.62,.025,6,'#6E6F70');u+=w+gap});
 BLK(u0-.05,u0+tot+.05,0,.3);P(u0-.2,u0+tot+.2,.3,1.3,.004,.004,'#2B2D30');/* 앞 고무 매트 */MK('분전반',u0+w/2,.3,1.2)}
function rooms(H){for(const o of H.REG){if(o.t!=='room')continue;const n=o.n.replace(/-\d+$/,'');
  if(/집수정/.test(n))sumpRoom(H,o);else if(/스프링클러밸브/.test(n))valveRoom(H,o);else if(/청소 도구/.test(n))janitorRoom(H,o);else if(/^팬룸/.test(n))fanRoom(H,o);else if(/분전반/.test(n))panelRoom(H,o)}}


// 진입금지(회의 2026-12-12 ⑥, 광수 OK 11:15): 한 방향 차로가 교차로로 나오는 쪽 입구마다 — 천장 매단 진입금지 표지(빨간 원 + 흰 가로 막대, 도형, 지름 0.6 m)
// + 바닥 '진입금지' 흰 글씨(차로 가운데). 그 교차로로 다른 줄 차가 들어오는 곳만(둘레 모서리처럼 내 줄 차만 오는 곳은 없음). 층 이름 안 봄.
function noEntry(H,segs){const {A,C,at,code,face,obox,hangRec,LABELS,F}=H;const XW=H.XW||[],inYard=H.inYard||(()=>false),ARW=H.ARROWS||[],BMP=H.BUMPS||[];const out=[];
 const U=sg=>{const dx=sg[1][0]-sg[0][0],dz=sg[1][1]-sg[0][1],L=Math.hypot(dx,dz);return [dx/L,dz/L,L]};
 const isL=(x,z)=>{const k=at(x,z);return k>=0&&(code[k]===C.LANE||code[k]===C.XWALK)};
 const xwR=(q,e)=>{const hx=Math.abs(q.ux)*q.L/2+Math.abs(q.uz)*(q.W/2+e),hz=Math.abs(q.uz)*q.L/2+Math.abs(q.ux)*(q.W/2+e);return [q.x-hx,q.z-hz,q.x+hx,q.z+hz]};
 const onXW=(x,z,m,e)=>XW.some(q=>{const r=xwR(q,e==null?1.3:e);return x>r[0]-m&&x<r[2]+m&&z>r[1]-m&&z<r[3]+m});
 const halfW=(x,z,nx,nz)=>{let a=0,b=0;while(a<7&&isL(x+nx*(a+.25),z+nz*(a+.25)))a+=.25;while(b<7&&isL(x-nx*(b+.25),z-nz*(b+.25)))b+=.25;return [a,b]};
 // 교차점: 직각 두 줄의 선이 만나는 곳(두 줄 모두 길이 범위 ±6 m 안)
 const pts=[];for(let i=0;i<segs.length;i++)for(let j=0;j<segs.length;j++){if(i===j)continue;const a=segs[i],b=segs[j];const ua=U(a),ub=U(b);if(Math.abs(ua[0]*ub[0]+ua[1]*ub[1])>.2)continue;
  // a 선 위에서 b 선과 만나는 점
  const X=Math.abs(ua[0])>.5?[b[0][0],a[0][1]]:[a[0][0],b[0][1]];const ta=(X[0]-a[0][0])*ua[0]+(X[1]-a[0][1])*ua[1],tb=(X[0]-b[0][0])*ub[0]+(X[1]-b[0][1])*ub[1];
  if(ta<-10||ta>ua[2]+10||tb<-10||tb>ub[2]+10)continue;/* 줄 끝은 차로 끝에서 4.5 m 안쪽 — 만나는 줄 가운데까지 약 9 m */let P=pts.find(q=>Math.hypot(q.X[0]-X[0],q.X[1]-X[1])<2);if(!P){P={X,legs:[]};pts.push(P)}
  for(const [k,t,u] of [[i,ta,ua],[j,tb,ub]])if(t>3&&!P.legs.some(l=>l.k===k))P.legs.push({k,u})}/* 들어오는 다리 = 그 줄이 교차점 앞에서 3 m 넘게 달려 옴 */
 for(const P of pts){if(P.legs.length<2)continue;/* 내 줄 차만 오는 곳(둘레 모서리) = 표지 없음 */if(inYard(P.X[0],P.X[1]))continue;/* 램프 입구 마당 = 차만, 둘레 램프 흐름 */
  for(const l of P.legs){const [ux,uz]=l.u;const nx=-uz,nz=ux;
   // 교차로 상자 끝: 교차점에서 거꾸로(내 줄 위쪽으로) 가며 옆이 트인(다른 차로) 구간을 지남
   let s0=0;for(let s=0;s<14;s+=.25){const x=P.X[0]-ux*s,z=P.X[1]-uz*s;const [a,b]=halfW(x,z,nx,nz);if(a+b<11){s0=s;break}}
   const cx=P.X[0]-ux*s0,cz=P.X[1]-uz*s0;const [ha,hb]=halfW(cx-ux*1.5,cz-uz*1.5,nx,nz);if(ha+hb<4)continue;const off=(ha-hb)/2;/* 차로 가운데 */
   const ENDS=[];for(const sg of segs)for(const e of sg)ENDS.push(e);/* 줄 끝마다 천장 구역판(S8)이 1.6 m 옆에 달림 — 앞뒤로 가리지 않게 4.4 m 밖 */let ss=s0+1.2;while(ss<s0+12&&(onXW(P.X[0]-ux*ss+nx*off,P.X[1]-uz*ss+nz*off,.6)||ENDS.some(e=>Math.hypot(e[0]-(P.X[0]-ux*ss+nx*off),e[1]-(P.X[1]-uz*ss+nz*off))<4.4)))ss+=.25;/* 건널목·정지선 밖 */
   let sx=P.X[0]-ux*ss+nx*off,sz=P.X[1]-uz*ss+nz*off;if(!isL(sx,sz)||inYard(sx,sz))continue;
   /* 지하2층 발렛 찾는 줄(직원 전용) 나가는 끝(광수 12/13 10:50 '발렛 진입금지 표지를 저기 앞에 두는 게 맞지 않냐'): 줄 안쪽 깊이 두지 않고 들머리(건널목 바로 뒤)로 — 매단 원판은 발렛 진입금지 표지(VNE, 건널목 바로 뒤 두 줄 가운데) 하나로 같이 쓰고, 바닥 글씨는 들머리에서 가장 가까운 자리 */
   const VNE=H.VNE;const inV=VNE&&VNE.noentry&&sx>VNE.x0-.5&&sx<VNE.x1+.5&&sz>VNE.z0-.5&&sz<VNE.z1+.5;
   // 바닥 글씨: 표지 뒤 2 m(건널목·화살표 비킴)
   const okT=t=>{const x=P.X[0]-ux*t+nx*off,z=P.X[1]-uz*t+nz*off;if(Math.abs(t-ss)<1.2)return false;for(const v of [-1.6,0,1.6])for(const d of [-.5,0,.5]){const px=x+nx*v+ux*d,pz=z+nz*v+uz*d;if(!isL(px,pz)||inYard(px,pz))return false;if(XW.some(q=>{const r=xwR(q,0);/* 건널목 줄무늬 밖으로 정지선(1 m)+2 m */return px>r[0]-4&&px<r[2]+4&&pz>r[1]-4&&pz<r[3]+4&&(Math.abs(q.ux)>.5?Math.abs(pz-q.z)<q.W/2+4&&Math.abs(px-q.x)<q.L/2+.5:Math.abs(px-q.x)<q.W/2+4&&Math.abs(pz-q.z)<q.L/2+.5)}))return false}return !ARW.some(a=>Math.abs((a[0]-x)*ux+(a[1]-z)*uz)<4&&Math.abs((a[0]-x)*nx+(a[1]-z)*nz)<2.5)&&!BMP.some(b=>Math.abs((b.x-x)*ux+(b.z-z)*uz)<4&&Math.abs((b.x-x)*nx+(b.z-z)*nz)<4)};/* 글씨에서 건널목·화살표·과속방지턱까지 4 m 이상(팀장 12/12) — 자리 없으면 그 차로는 천장 표지만 *//* 글씨는 차로를 가로질러(폭 약 3 m, 앞뒤 0.75 m) */let ts=null;if(inV){for(let t0=s0+1.2;t0<s0+20&&ts==null;t0+=.25)if(okT(t0))ts=t0;sx=VNE.noentry[0];sz=VNE.noentry[1]}else for(const t0 of [ss+2,ss+1.6,ss+2.5,ss+3,ss+3.5,ss+4,ss+5,ss+6,ss+7,ss+8,ss+9,ss+10,ss+11,ss+12,ss+13,ss+14,ss+15,ss+16,s0+1.2,s0+2])if(okT(t0)){ts=t0;break}
   const rec={x:+sx.toFixed(2),z:+sz.toFixed(2),ux,uz,leg:l.k,X:P.X.map(v=>+v.toFixed(2)),text:null};
   // 매단 표지(앞 = 교차로 쪽, 거꾸로 들어오려는 차가 봄): 원판 앞면 빨강·흰 막대, 뒷면 회색, 테 + 매단 봉 2
   const y=2.35,R_=.3,N=20,fx=ux,fz=uz;/* 앞면이 보는 쪽 = +u(교차로 쪽) */const hc=F.h-.12;if(!inV){hangRec('진입금지',sx,y,sz,fx,fz,.62,.62);
   const Q=(t,v,d)=>[sx+(-fz)*Math.cos(t)*v+fx*d,y+Math.sin(t)*v,sz+fx*Math.cos(t)*v+fz*d];
   for(let i=0;i<N;i++){const t0=i/N*Math.PI*2,t1=(i+1)/N*Math.PI*2;face(A.solid,[Q(0,0,.012),Q(t1,R_,.012),Q(t0,R_,.012)].reverse(),[fx,0,fz],'#C8102E');face(A.solid,[Q(0,0,-.012),Q(t0,R_+.015,-.012),Q(t1,R_+.015,-.012)].reverse(),[-fx,0,-fz],'#8E9196');
    face(A.solid,[Q(t0,R_,.012),Q(t1,R_,.012),Q(t1,R_+.015,.016),Q(t0,R_+.015,.016)].reverse(),[fx,0,fz],'#F2F0EA')}/* 흰 테 */
   {const bw=.21,bh=.055;const B=(u,v)=>[sx+(-fz)*u+fx*.016,y+v,sz+fx*u+fz*.016];face(A.solid,[B(-bw,-bh),B(bw,-bh),B(bw,bh),B(-bw,bh)].reverse(),[fx,0,fz],'#FFFFFF')}
   for(const v of [-.18,.18]){const x=sx+(-fz)*v,z=sz+fx*v;obox(x,z,1,0,.018,.018,y+R_-.05,hc-(y+R_-.05),'#9EA3A8',{blk:false})}}
   if(ts!=null){const tx=P.X[0]-ux*ts+nx*off,tz=P.X[1]-uz*ts+nz*off;const rx=uz,rz=-ux;/* 거꾸로 오는 차(−u로 감)의 오른쪽 */{H.paintQ(tx,tz,nx,nz,3.2,1.0,.0125,'#2B2D30');LABELS.push({t:'진입금지',x:tx,z:tz,y:.017,h:.7,adv:.68,kind:'paint',rot:Math.atan2(ux,uz),fg:'#F2F0EA',g:1})}/* 한 판에 '진입금지' 붙여 씀 — 글자 간격 일정(글자 하나씩 같은 간격, 광수 12/12 22:47 '그냥 붙이고 일정하게 띄어쓰기를 해. 위에 스프링쿨러가 가려도 ㄱㅊ') *//* 어두운 바탕 판 두 장(밝은 바닥에서 흰 글씨가 안 보임 — 광수 12/12 12:58 에스컬레이터 표시 방식) · 가운데 0.4 m 비움 = 차로 가운데 위 천장 줄 조명에 글자가 안 가림(팀장 12/12) */rec.text=[+tx.toFixed(2),+tz.toFixed(2)]}/* 거꾸로 들어오는 차(−u로 감)가 바로 읽게 */
   out.push(rec)}}
 return out}

// ================= 지하2층 서 큰 로비 2안(광수 12/12 19:18 '2안', 허락 docs/dept/승인/평면_2026-12-12_B2서로비_2안.md) =================
// 가운데 섬(안내 데스크 + 둘레 의자) · 팝업 매장 2(브랜드마다 다른 느낌) · 쉬는 의자 2곳 · 엘리베이터 앞 의자 · 현금인출기 · 광고판 · 큰 화분 · 유모차·휠체어 빌림.
// 의자 = 공용 bench(로비의자 81점) 그대로, 화분 = 공용 잎 H.plant, 새 물건(안내 데스크·현금인출기·광고판·팝업·유모차대)은 여기 공용 함수(다른 층 로비도 부를 수 있음).
function bigPot(H,x,z,tree){const {A,cyl,cylA,face,stamp,plant}=H;cyl(x,z,.36,0,.62,'#2B2D30',{seg:10,blk:false,top:'#2B2D30'});cylA(A.solid,[x,.62,z],[x,.66,z],.37,10,'#46423E');
 const P=[];for(let k=0;k<8;k++){const t=k/8*Math.PI*2;P.push([x+Math.cos(t)*.32,.665,z+Math.sin(t)*.32])}for(let k=1;k<7;k++)face(A.solid,[P[0],P[k],P[k+1]],[0,1,0],'#4A3A2C');
 if(plant)plant(x,z,tree?{y:.66,h:1.7,r:.6,n:22,leaf:.26,trunk:1,nb:3}:{y:.66,h:.8,r:.4,n:16,leaf:.24,nc:3});stamp(x,z,1,0,.4,.4);H.mark('큰화분',x,1,z,1,0)}
// 안내 데스크: ㄷ자 낮은 카운터(월넛 앞판 + 샴페인 금 띠 + 대리석 윗판) · 안 의자 · 모니터 · AN'S 작은 로고 판(앞, 진한 바탕)
function infoDesk(H,x,z,nx,nz){const {A,PAL,obox,plate,face,stamp,mark}=H;const ax=[-nz,nx];const W=(u,v)=>[x+ax[0]*u+nx*v,z+ax[1]*u+nz*v];
 const seg=(u0,u1,v0,v1)=>{const c=W((u0+u1)/2,(v0+v1)/2);obox(c[0],c[1],ax[0],ax[1],Math.abs(u1-u0),Math.abs(v1-v0),0,1.0,'#5B4636',{blk:false,top:'#E9E4DA'})};
 seg(-1.6,1.6,.45,.75);seg(-1.6,-1.3,-.6,.45);seg(1.3,1.6,-.6,.45);/* 앞 + 양옆 */
 {const c=W(0,.751);plate(A.solid,c[0],.55,c[1],nx,nz,3.1,.05,.012,'#C9AE7C')}/* 금 띠 */
 {const c=W(0,.6);obox(c[0],c[1],ax[0],ax[1],3.25,.4,1.0,.04,'#E9E4DA',{blk:false,top:'#F1EDE5'})}/* 대리석 윗판(앞으로 조금 나옴) */
 for(const u of [-.6,.6]){const c=W(u,0);obox(c[0],c[1],1,0,.45,.45,.45,.06,'#2B2A28',{blk:false});H.cylA(A.solid,[c[0],0,c[1]],[c[0],.45,c[1]],.025,4,PAL.steel);const m=W(u,.38);obox(m[0],m[1],ax[0],ax[1],.5,.04,1.04,.32,'#2B2D30',{blk:false})}/* 직원 의자 2 + 모니터 2 */
 if(logo){const c=W(0,.765);logo(H,c[0],.78,c[1],nx,nz,.9,true)}stamp(x,z,ax[0],ax[1],1.65,.8);mark('안내데스크',x,1,z,nx,nz)}
// 현금인출기(벽에 등, 앞 nx,nz): 은회 몸통 0.9×0.75×1.7 · 위 빛 머리판 · 화면(어두운 바탕) · 키패드 · 카드·현금 틈 · 위 지붕 판
function atm(H,x,z,nx,nz){const {A,obox,plate,face,stamp,mark}=H;const ax=[-nz,nx];const c=[x+nx*.38,z+nz*.38];
 obox(c[0],c[1],ax[0],ax[1],.9,.75,0,1.7,'#8E9196',{top:'#A6A9AD'});obox(c[0]+nx*.1,c[1]+nz*.1,ax[0],ax[1],.94,.6,1.7,.28,'#3A3D41',{blk:false,top:'#4A4D52'});
 const f=(d,y,w,h,col,acc)=>plate(acc||A.solid,c[0]+nx*(.376+d),y,c[1]+nz*(.376+d),nx,nz,w,h,.012,col);
 f(.04,1.84,.8,.16,'#FFF8EE',A.glow);/* 머리판(빛) */f(0,1.32,.42,.3,'#2B3440',A.glow);/* 화면 */f(0,1.05,.3,.18,'#C9CCCE');/* 키패드 */
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)f(.004,.99+i*.05,.06,.035,'#5A5E63');f(0,1.16,.12,.02,'#1d1f22');f(0,.86,.36,.04,'#1d1f22');/* 카드 틈·현금 틈 */
 {const q=[c[0]+nx*.5,c[1]+nz*.5];obox(q[0],q[1],ax[0],ax[1],.8,.25,.92,.04,'#A6A9AD',{blk:false,top:'#B7BBBF'})}/* 앞 선반 */
 stamp(c[0],c[1],ax[0],ax[1],.45,.38);mark('현금인출기',c[0],1,c[1],nx,nz)}
// 광고판(디지털 서 있는 판 0.75×0.12×2.0): 짙은 테 · 앞 빛 판(따뜻한 흰) 위 그림 칸(색 띠·병 모양) · 받침
function adPillar(H,x,z,nx,nz,seed){const {A,obox,plate,stamp,mark}=H;const ax=[-nz,nx];obox(x,z,ax[0],ax[1],.8,.14,.08,2.0,'#2B2A28',{top:'#2B2A28'});obox(x,z,ax[0],ax[1],.9,.4,0,.08,'#3A3836',{blk:false});
 const f=(u,y,w,h,col,acc)=>plate(acc||A.solid,x+ax[0]*u+nx*.072,y,z+ax[1]*u+nz*.072,nx,nz,w,h,.008,col);f(0,1.12,.68,1.7,'#FFF8EE',A.glow);
 const P=seed%2?['#B89B6A','#2B2A28','#8C6A5A']:['#7C8C6E','#2B2A28','#C9AE7C'];f(0,1.55,.6,.5,P[0]);f(-.12,1.0,.12,.5,P[1]);f(.12,.95,.18,.4,P[2]);f(0,.45,.5,.06,P[1]);/* 광고 그림(색 칸 — 글자 없음) */
 {const q=[x-nx*.072,z-nz*.072];plate(A.solid,q[0],1.12,q[1],-nx,-nz,.7,1.72,.008,'#3A3836')}stamp(x,z,ax[0],ax[1],.45,.2);mark('광고판',x,1,z,nx,nz)}
// 팝업 매장(6×5 m, 앞 = nx,nz 쪽 열림): 바닥 단 · 뒤·옆 낮은 벽(2.4 m, 브랜드 색) · 위 이름 띠(로고 도형) · 계산 카운터 · 진열대 2 · 낮은 평대 + 상품
// kind 'bake' = 오크 나무 + 민트(빵·커피) / 'beauty' = 흰 광택 + 로즈골드(화장품) — 같은 뼈대, 모양·색·재질 다름(RULES 4장 59 ②)
function popup(H,x,z,nx,nz,L,D,kind){const {A,obox,plate,face,stamp,mark,cyl}=H;const ax=[-nz,nx];const W=(u,v)=>[x+ax[0]*u+nx*v,z+ax[1]*u+nz*v];
 const K=kind==='beauty'?{floor:'#F1EDE5',wall:'#F4F1EA',trim:'#C9A08A',ctr:'#FFFFFF',acc:'#D9B8A8',goods:['#E8C3B5','#C9A08A','#2B2A28','#F4F1EA']}:{floor:'#C9A57A',wall:'#B08A5E',trim:'#7FA89A',ctr:'#8A6B50',acc:'#5E8A7C',goods:['#D2B48A','#B07A4A','#F4F1EA','#7FA89A']};
 {const c=W(0,0);obox(c[0],c[1],ax[0],ax[1],L,D,0,.06,K.floor,{blk:false,top:K.floor})}/* 바닥 단 */
 const wall=(u0,u1,v0,v1,h)=>{const c=W((u0+u1)/2,(v0+v1)/2);obox(c[0],c[1],ax[0],ax[1],Math.abs(u1-u0),Math.abs(v1-v0),.06,h,K.wall,{top:K.trim})};
 wall(-L/2,L/2,-D/2,-D/2+.12,2.4);/* 계산대 뒤 벽 하나만(광수 12/13 06:47 '팝업 이해 맞다' — 옆벽 없애고 다 트이게, 계산하는 사람 뒤만 가림) */
 {const ln=(u0,v0,u1,v1)=>{const a_=W(u0,v0),b_=W(u1,v1),dx=b_[0]-a_[0],dz=b_[1]-a_[1],l=Math.hypot(dx,dz);H.paintQ((a_[0]+b_[0])/2,(a_[1]+b_[1])/2,dx/l,dz/l,l,.05,.062,K.trim)};ln(-L/2+.03,-D/2+.12,-L/2+.03,D/2-.03);ln(L/2-.03,-D/2+.12,L/2-.03,D/2-.03);ln(-L/2+.03,D/2-.03,L/2-.03,D/2-.03)}/* 없앤 옆벽 자리 = 바닥 단 위 브랜드 색 경계선(옆·앞) */
 {const c=W(0,-D/2+.13);plate(A.solid,c[0],2.15,c[1],nx,nz,L*.6,.36,.02,K.trim);plate(A.solid,c[0]+nx*.012,2.15,c[1]+nz*.012,nx,nz,L*.18,.2,.01,K.ctr)}/* 브랜드 띠 + 로고 도형 */
 for(const u of [-L/2+.6,L/2-.6]){const c=W(u,-D/2+.45);obox(c[0],c[1],ax[0],ax[1],.9,.5,.06,1.8,K.wall,{blk:false,top:K.trim,noEnds:0});for(const y of [.6,1.1,1.6]){for(let i=0;i<3;i++){const q=W(u-.3+i*.3,-D/2+.62);obox(q[0],q[1],ax[0],ax[1],.18,.18,y,.16+((i+y*10)%3)*.04,K.goods[(i+Math.round(y*10))%K.goods.length],{blk:false})}}}/* 벽 진열장 2 + 상품 */
 {const c=W(1.2,-D/2+1.0);obox(c[0],c[1],ax[0],ax[1],1.4,.6,.06,.95,K.ctr,{top:'#E9E4DA'});const m=W(1.2,-D/2+1.32);plate(A.glow,m[0],1.16,m[1],nx,nz,.3,.2,.02,'#2B3440')}/* 계산 카운터(뒤 벽 앞 — 직원은 벽과 카운터 사이) + 손님 쪽 카드 단말 화면 */
 const front197=(u,v)=>W(u,v+.31);{const c=front197(-.6,.2);obox(c[0],c[1],ax[0],ax[1],1.8,.9,.06,.72,K.acc,{top:K.ctr});for(let i=0;i<6;i++){const q=front197(-1.3+i*.28,.2+((i%2)?.18:-.18));
   if(kind==='beauty')cyl(q[0],q[1],.045,.78,.16,K.goods[i%4],{seg:6,blk:false});else obox(q[0],q[1],ax[0],ax[1],.22,.16,.78,.1,K.goods[i%4],{blk:false})}}/* 가운데 평대 + 상품(화장품 병 / 빵 상자) */
 {const c=front197(1.3,.35);if(kind==='beauty'){cyl(c[0],c[1],.55,.06,.78,K.wall,{seg:10,blk:false,top:K.ctr});for(let i=0;i<8;i++){const t=i/8*Math.PI*2;cyl(c[0]+Math.cos(t)*.36,c[1]+Math.sin(t)*.36,.04,.84,.14,K.goods[i%4],{seg:5,blk:false})}}/* 둥근 진열대 + 화장품 병 */
   else{obox(c[0],c[1],ax[0],ax[1],1.2,.7,.06,.9,K.ctr,{blk:false,top:'#E9E4DA'});const g=front197(1.3,.35);obox(g[0],g[1],ax[0],ax[1],1.1,.6,.96,.32,'#F4F1EA',{blk:false,top:'#EEF3F2'});for(let i=0;i<8;i++){const q=front197(.85+(i%4)*.3,.2+((i/4)|0)*.3);obox(q[0],q[1],ax[0],ax[1],.18,.18,.97,.07,K.goods[i%2],{blk:false})}}}/* 빵 진열 유리장(위가 밝은 유리 판) + 빵 */
 for(let i=0;i<10;i++){const q=front197(-1.4+(i%5)*.36,.05+((i/5)|0)*.32);obox(q[0],q[1],ax[0],ax[1],.22,.2,.78,.06+(i%3)*.03,K.goods[(i+1)%4],{blk:false})}/* 평대 위 상품 더(위에서 보임) */
 {const c=W(-1.2,-D/2+.135);if(kind==='beauty'){plate(A.solid,c[0],1.45,c[1],nx,nz,1.1,1.3,.02,K.trim);plate(A.solid,c[0]+nx*.012,1.45,c[1]+nz*.012,nx,nz,.9,1.1,.01,'#E6EEF2')}else{plate(A.solid,c[0],1.45,c[1],nx,nz,1.2,.9,.02,'#8A6B50');plate(A.solid,c[0]+nx*.012,1.45,c[1]+nz*.012,nx,nz,1.05,.75,.01,'#2E3A33')}}/* 뒤 벽: 거울(화장품) / 칠판 메뉴판(베이커리, 글자 없음) */
 {const c=W(0,D/2-.2);const yT=(H.F&&H.F.h?H.F.h:4.5)-.2;for(const s2 of [-1,1]){const q=W(s2*1.4,D/2-.2);H.cylA(A.fine,[q[0],yT,q[1]],[q[0],2.95,q[1]],.006,3,'#3A3836')}obox(c[0],c[1],ax[0],ax[1],3.4,.08,2.55,.45,K.trim,{blk:false,top:K.trim});plate(A.solid,c[0]+nx*.045,2.78,c[1]+nz*.045,nx,nz,1.2,.24,.01,K.ctr);plate(A.solid,c[0]-nx*.045,2.78,c[1]-nz*.045,-nx,-nz,1.2,.24,.01,K.ctr)}/* 앞 매단 간판(브랜드 색 + 로고 도형, 양면) */
 for(let i=0;i<4;i++){const q=W(-2.3+i*.32,D/2-.16);if(kind==='beauty'){cyl(q[0],q[1],.12,.06,.9,K.goods[i%4],{seg:8,blk:false,top:K.trim})}else{obox(q[0],q[1],ax[0],ax[1],.28,.28,.06,.5+i*.08,K.goods[i%4],{blk:false,top:'#E9D2A8'})}}/* 앞 큰 상품 단(키 큰 병 모형 / 쌓은 빵 상자) */
 stamp(...W(0,-D/2+.06),ax[0],ax[1],L/2,.1);mark(kind==='beauty'?'팝업매장_화장품':'팝업매장_베이커리',x,1,z,nx,nz)}
// 유모차·휠체어 빌림대(벽 앞 2.6 m): 낮은 철 난간 + 유모차 2(바구니·손잡이·바퀴) + 휠체어 1 + 작은 안내 판(그림)
function strollerBay(H,x,z,nx,nz){const {A,obox,cylA,cyl,plate,stamp,mark,PAL}=H;const ax=[-nz,nx];const W=(u,v)=>[x+ax[0]*u+nx*v,z+ax[1]*u+nz*v];
 {const a=W(-1.3,.9),b=W(1.3,.9);cylA(A.solid,[a[0],.8,a[1]],[b[0],.8,b[1]],.02,4,PAL.steel);for(const u of [-1.3,1.3]){const p=W(u,.9),q=W(u,0);cylA(A.solid,[p[0],0,p[1]],[p[0],.8,p[1]],.02,4,PAL.steel);cylA(A.solid,[p[0],.8,p[1]],[q[0],.8,q[1]],.02,4,PAL.steel)}}
 for(const u of [-.8,.0]){const c=W(u,.45);obox(c[0],c[1],ax[0],ax[1],.45,.7,.35,.25,'#3E5A6E',{blk:false,top:'#4A6A80'});const h=W(u,.05);cylA(A.solid,[h[0],.5,h[1]],[h[0],1.0,h[1]],.015,4,'#2B2D30');for(const s of [-.18,.18]){const w=W(u+s,.75);cyl(w[0],w[1],.08,0,.04,'#2B2D30',{seg:6,blk:false})}}/* 유모차 2 */
 {const c=W(.85,.45);obox(c[0],c[1],ax[0],ax[1],.5,.45,.45,.06,'#2B2D30',{blk:false});const b=W(.85,.2);obox(b[0],b[1],ax[0],ax[1],.5,.04,.5,.4,'#2B2D30',{blk:false});for(const s of [-.27,.27]){const w=W(.85+s,.4);cylA(A.solid,[w[0],.28,w[1]-.0],[w[0],.32,w[1]],.28,10,'#5A5E63')}}/* 휠체어 */
 {const c=W(0,.02);plate(A.solid,c[0],1.5,c[1],nx,nz,.5,.35,.02,'#2B2A28');plate(A.solid,c[0]+nx*.012,1.5,c[1]+nz*.012,nx,nz,.3,.2,.01,'#F4F1EA')}stamp(...W(0,.45),ax[0],ax[1],1.35,.5);mark('유모차대',x,.6,z,nx,nz)}
// 소파 묶음(쉬는 곳): 3인 소파 2(마주 봄) + 1인 안락의자 2 + 가운데 낮은 탁자 + 스탠드 조명 — 좌석 8
function sofaSet(H,x,z,ax,az,col){const {A,obox,cyl,cylA,cone,stamp,mark}=H;const n=[-az,ax];const W=(u,v)=>[x+ax*u+n[0]*v,z+az*u+n[1]*v];const F=col||'#7C8C6E',FD='#6A7A5E';
 const sofa=(u,v,fx,fz,len)=>{const sx=-fz,sz=fx;const c=W(u,v);obox(c[0],c[1],sx,sz,len,.85,0,.42,F,{blk:false,top:'#8A9A7C'});obox(c[0]-fx*.34,c[1]-fz*.34,sx,sz,len,.18,.42,.42,FD,{blk:false});for(const s2 of [-1,1])obox(c[0]+sx*s2*(len/2-.09),c[1]+sz*s2*(len/2-.09),sx,sz,.18,.85,.42,.2,FD,{blk:false});
  for(let i=0;i<Math.round(len/.65);i++){const t=-len/2+.35+i*.65;obox(c[0]+sx*t+fx*.05,c[1]+sz*t+fz*.05,sx,sz,.6,.6,.42,.08,'#94A486',{blk:false})}};/* 몸통·등받이·팔걸이·방석 */
 sofa(0,-1.2,n[0],n[1],2.1);sofa(0,1.2,-n[0],-n[1],2.1);sofa(-1.55,0,ax,az,.9);sofa(1.55,0,-ax,-az,.9);
 {const c=W(0,0);obox(c[0],c[1],ax,az,1.1,.6,0,.38,'#5B4636',{blk:false,top:'#E9E4DA'});cyl(c[0]+ax*.25,c[1]+az*.25,.1,.38,.12,'#C9AE7C',{seg:6,blk:false})}/* 낮은 탁자 + 꽃병 */
 {const c=W(1.55,-1.15);cyl(c[0],c[1],.15,0,.03,'#2B2A28',{seg:6,blk:false});cylA(A.solid,[c[0],0,c[1]],[c[0],1.45,c[1]],.015,4,'#2B2A28');cone(A.glow,[c[0],1.35,c[1]],[c[0],1.62,c[1]],.22,.15,8,'#FFF6EA',false)}/* 스탠드 조명 */
 stamp(x,z,ax,az,1.95,1.65);mark('소파묶음',x,.5,z,n[0],n[1]);return 8}
// 매단 등(로비 펜던트): 줄 + 놋쇠 갓 + 아래 빛
function pendantL(H,x,z,yTop){const {A,cylA,cone,cyl}=H;cylA(A.fine,[x,yTop,z],[x,2.75,z],.006,3,'#3A3836');cone(A.solid,[x,2.48,z],[x,2.78,z],.32,.08,10,'#B89B6A',false);cyl(x,z,.26,2.46,.02,'#FFF6EA',{seg:10,blk:false,acc:A.glow});H.mark('로비펜던트',x,2.6,z,1,0)}
// 섬 아래 바닥 구역(대리석 판 + 짙은 돌 테 + 판 이음)
function stoneZone(H,cx,cz,L,D){H.paintQ(cx,cz,1,0,L+.6,D+.6,.009,'#46423E');H.paintQ(cx,cz,1,0,L,D,.010,'#E9E4DA');for(let u=-L/2+1.2;u<L/2-.1;u+=1.2)H.paintQ(cx+u,cz,0,1,D,.02,.011,'#CFC8BC');for(let v=-D/2+1.2;v<D/2-.1;v+=1.2)H.paintQ(cx,cz+v,1,0,L,.02,.011,'#CFC8BC');H.mark('로비바닥돌',cx,.01,cz,1,0)}
// 로비 전체 배치: 방 L(REG), 방 둘레 상자 x1·z1 기준(지하2층 B2-07 좌표에 맞춘 2안 그림 그대로). 돌려줌 = 좌석 수
function westLobby(H,L){const rings=L.r.p[0];let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const q of rings[0]){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}
 const IN=(x,z)=>H.pip(rings,x,z);const X=v=>x1-(294.6-v),Z=v=>z1-(-6-v);/* 그림 좌표(B2-07) → 이 방 */let seats=0;const B=(x,z,nx,nz)=>{if(!IN(X(x),Z(z)))return;bench(H,{x:X(x),z:Z(z),dx:-nz,dz:nx,nx,nz});seats+=3};
 // 가운데 섬: 안내 데스크(동쪽 = 주차장 문을 봄) + 둘레 의자(바깥을 봄, 서쪽 가운데는 직원 드나듦 자리) + 모서리 큰 화분 4
 const cx=286.2,cz=-26.6;stoneZone(H,X(cx),Z(cz),9.4,9.4);infoDesk(H,X(cx),Z(cz),1,0);{const yT=(H.F&&H.F.h?H.F.h:4.5)-.15;for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])pendantL(H,X(cx+a*2.2),Z(cz+b*2.2),yT)}
 for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]])for(const s of [-1,1]){if(nx===-1&&s===1)continue;const ux=-nz,uz=nx;const px=cx+nx*3.25+ux*s*1.15,pz=cz+nz*3.25+uz*s*1.15;B(px,pz,nx,nz);B(px,pz,-nx,-nz)}/* 둘레 의자 = 등 맞댄 한 쌍(바깥·데스크 쪽 둘 다 앉음 — 광수 12/12 22:42 '가운데는 앞뒤로 붙여') */
 for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])bigPot(H,X(cx+a*3.1),Z(cz+b*3.1),false);
 // 팝업 매장 2(앞 = 섬 쪽): 북 = 베이커리·커피(오크·민트) / 남 = 화장품(흰·로즈골드)
 popup(H,X(290.4),Z(-16.5),0,-1,6,5,'bake');popup(H,X(290.4),Z(-37.1),0,1,6,5,'beauty');
 // 쉬는 의자 2곳(등 맞댄 의자 2쌍) + 엘리베이터 W2 앞 기다리는 의자 3줄
 for(const zc of [-16.6,-37.2]){if(IN(X(282.9),Z(zc)))seats+=sofaSet(H,X(282.9),Z(zc),0,1)}/* 쉬는 곳 = 소파 묶음(팀장 12/12) */
 for(const [bx,bz] of [[284.2,-9.9]])for(const sg of [1,-1])B(bx,bz,0,sg);/* 등받이 서로 붙음(같은 중심) *//* 북쪽 남는 바닥 벤치 섬(등 맞댐) */
 for(const xx of [270.4,273.6])for(const sg of [1,-1])B(xx,-36.6,0,sg);/* W2 앞 = 등 맞댄 한 쌍(줄 의자·문 앞 의자 뺌, 12/12) */
 // 현금인출기·광고판(동쪽 벽, 주차장 문 피함), 큰 화분(나무) 4, 유모차·휠체어 빌림(북쪽 벽)
 atm(H,X(294.5),Z(-33.6),-1,0);adPillar(H,X(293.9),Z(-21.6),-1,0,1);adPillar(H,X(293.9),Z(-31.8),-1,0,2);
 for(const [x,z] of [[281.0,-13.8],[293.8,-19.4],[293.8,-35.6],[269.6,-33.4],[287.4,-41.0],[281.2,-9.0],[288.0,-9.0],[276.8,-40.8],[281.0,-40.6]])if(IN(X(x),Z(z)))bigPot(H,X(x),Z(z),true);
 strollerBay(H,X(291.1),Z(-6.15),0,-1);
 return seats}
const API={setDoor,leafInfo,doorKey,MATS,FURN,PROPS,ESCF,SEATS,westLobby,infoDesk,atm,adPillar,popup,strollerBay,bigPot,logoHangSpots,lightGaps,camDirs,espresso,standBoard,noEntry,rooms,is,stalls,ceiling,ceilNet,ceilDraw,escalators,door,autoDoor,lobby,begin,logo,logoFloor,finish,logoPlate,logoTex,logoCanvas,payStation,regKiosk,bench,cartBay,lobbyBoard,wallSpots,beam,sheet2};
G.DEPT_PARK=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
