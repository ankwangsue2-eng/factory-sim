// 주차 안내(dept_pguide.js) — 2026-12-12 본계정, 광수 23:34 허락(docs/dept/승인/평면_2026-12-12_전층매장벽_주차안내.md).
// 지하 2~5층 공용 매크로. dept_build.js(천장·마무리)가 부름 — 층 이름을 보지 않고 자료(F·칸 목록)만 봄.
//  ① 칸마다 유도등: 칸 앞(차로 쪽) 줄 레일에 바로 붙은 감지기 상자(합친 메시) + 아래 빛 다면체(InstancedMesh 1개, 칸마다 색) — 빈칸 초록·차 있음 빨강·장애인 빈칸 파랑.
//  ② 층마다 '그 층 남은 대수' 판 1개(층 이름 + 숫자, 다 차면 빨간 '만차'): 램프가 그 층에 닿는 끝(갈림길) 바로 앞, 1.6×0.8 m, 아래 끝 2.4 m.
//  ③ 천장 구역판 '빈자리 n'도 같은 자료(구역마다 빈칸 수).
// 자료(차가 아직 없음 — 가짜): 시간대 비율(10:30 개점 10% → 14~17시 85~95% → 20시 뒤 줄어듦)로 손님 칸 전체 중 찬 대수를 정하고 위층(B3)부터 채움.
//  칸마다 순서 = 로비(장애인 칸 자리 = 로비에서 가장 가까운 칸)에서 가까운 순 + 씨앗 고정 흔들림. 시계 = SIM.now()(시뮬 분). 차가 들어오면 occ()를 실제 칸 점유로 바꾸면 됨.
(function(G){'use strict';
const CAP={B3:351,B4:266,B5:266};/* 손님 직접 주차층 칸 수(floors.json parking.count, 12/12) — 지금 만드는 층은 실제 칸 수로 덮어씀 */
const ORDER=['B3','B4','B5'];/* 채우는 순서 = 위층부터 */
const CURVE=[[0,0],[600,0],[630,.10],[840,.85],[930,.95],[1020,.90],[1200,.70],[1290,.05],[1440,0]];/* 하루 중 분 → 손님 칸 찬 비율 */
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const rng=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
function frac(min){const m=((min%1440)+1440)%1440;for(let i=1;i<CURVE.length;i++){const [a,fa]=CURVE[i-1],[b,fb]=CURVE[i];if(m<=b)return fa+(fb-fa)*(m-a)/(b-a)}return 0}
function dayJit(day){return (rng(hash('pg'+day))()-.5)*.06}/* 날마다 ±3%(사람 일이라 조금씩 다름) */
const now=()=>G.SIM&&G.SIM.now?G.SIM.now():(14*60+30+1440);
// 층 n의 찬 칸 수(시각 t분, 그 층 칸 수 cap)
function filled(n,t,cap){const day=Math.floor(t/1440);const f=Math.max(0,Math.min(1,frac(t)+(frac(t)>0?dayJit(day):0)));
 if(n==='B2'){return Math.round(f*cap)}/* 발렛: 직원이 세움 — 같은 비율 */
 const caps=Object.assign({},CAP);caps[n]=cap;const tot=ORDER.reduce((s,k)=>s+caps[k],0);const want=f*tot;
 /* 위층부터(손님은 먼저 닿는 층에 세움) — 층마다 f^지수(B3 0.6·B4 1·B5 1.7): 한산할 땐 B3에 몰리고 붐비면 다 같이 참. 합이 전체 찬 대수와 같게 맞춤(넘친 층은 100%로 묶고 나머지에 나눔) */
 const P={B3:.6,B4:1,B5:1.7};let x=ORDER.map(k=>Math.pow(f,P[k]));for(let it=0;it<6;it++){const sum=ORDER.reduce((s,k,i)=>s+caps[k]*x[i],0);if(sum<=0)break;const fix=ORDER.reduce((s,k,i)=>s+(x[i]>=1?caps[k]:0),0),free=sum-fix;if(free<=0)break;const sc=(want-fix)/free;x=x.map(v=>v>=1?1:Math.min(1,v*sc))}
 return Math.round(Math.min(1,x[ORDER.indexOf(n)])*cap)}
// ---------- 층 만들기 동안 모으기 ----------
let S=null;
function begin(F){S={F,lights:[],signs:[],zones:[],stalls:null,mesh:null,tex:null,last:-1}}
function light(x,y,z,t,c){if(S)S.lights.push({x,y,z,t,c})}/* c = 그 칸 가운데(칸 찾는 열쇠) */
// 칸 목록(손님 칸만 — 발렛은 따로 셈), 로비 가까운 순 순위
function setStalls(list){if(!S)return;const dis=list.filter(q=>q.t==='장애인').map(q=>q.c);const R=rng(hash('pgs'+S.F.n));
 const pr=list.map((q,i)=>{let d=60;for(const c of dis)d=Math.min(d,Math.hypot(c[0]-q.c[0],c[1]-q.c[1]));let p=d+R()*22;if(q.t==='장애인'||q.t==='임산부')p+=55+R()*60;/* 표시 칸은 늦게 참 */return[p,i]});
 pr.sort((a,b)=>a[0]-b[0]);const rank=new Array(list.length);pr.forEach(([_,i],k)=>rank[i]=k);S.stalls=list.map((q,i)=>({c:q.c,t:q.t,zone:q.zone,rank:rank[i]}))}
function state(t){if(!S||!S.stalls)return null;t=t==null?now():t;const n=S.F.n,cap=S.stalls.length;const k=filled(n,t,cap);const zf={};for(const q of S.stalls){const occ=q.rank<k;if(!occ)zf[q.zone]=(zf[q.zone]||0)+1}return{n,cap,filled:k,free:cap-k,zones:zf,t}}
const occAt=c=>{if(!c)return null;let b=null,bd=.3;for(const q of S.stalls){const d=Math.hypot(q.c[0]-c[0],q.c[1]-c[1]);if(d<bd){bd=d;b=q}}return b};
// 판 자리 등록: 층 판(kind 'floor') / 구역 빈자리 판(kind 'zone', zone 이름) — x,y(가운데),z, 정면 nx,nz, 폭 w, 높이 h
function sign(o){if(S)S.signs.push(o)}
// ---------- 마무리: 메시 만들기 ----------
const GREEN='#3BFF7A',RED='#FF3B30',BLUE='#4D8DFF';
function finish(T,group){if(!S||!group)return;const st=S;
 // ① 유도등 빛: 납작한 8면체(삼각형 8) — 가로 반지름 0.18(감지기 상자 0.14보다 넓어 위에서도 색 테가 보임), 세로 0.06
 if(st.lights.length){const g=new T.BufferGeometry();const r=.18,h=.06;const V=[[r,0,0],[0,0,r],[-r,0,0],[0,0,-r],[0,h,0],[0,-h,0]];const I=[4,1,0,4,2,1,4,3,2,4,0,3,5,0,1,5,1,2,5,2,3,5,3,0];
  const p=[];for(const i of I)p.push(...V[i]);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
  const m=new T.MeshBasicMaterial({color:0xffffff,fog:false,toneMapped:false});const im=new T.InstancedMesh(g,m,st.lights.length);im.name='pguide_lights';im.frustumCulled=false;
  const M4=new T.Matrix4();st.lights.forEach((L,i)=>{M4.makeTranslation(L.x,L.y,L.z);im.setMatrixAt(i,M4);L.q=st.stalls?occAt(L.c):null;im.setColorAt(i,new T.Color(GREEN))});
  im.instanceMatrix.needsUpdate=true;st.mesh=im;group.add(im)}
 // ②③ 판 글씨: 판마다 칸 하나인 캔버스 한 장(그리기 1번) — 숫자가 바뀔 때만 다시 그림
 if(st.signs.length&&typeof document!=='undefined'){const CH=128,AWd=1024;/* 칸 = 판 모양대로(층 판 256×128 ≈ 2:1, 구역 빈자리 판 512×128 = 4:1), 한 줄 1024에 차례로 */let px=0,py=0;for(const sg of st.signs){const w=sg.kind==='zone'?512:256;if(px+w>AWd){px=0;py+=CH}sg.slot=[px,py,w,CH];px+=w}const rowsH=py+CH;const cv=document.createElement('canvas');cv.width=AWd;cv.height=rowsH;
  const tex=new T.CanvasTexture(cv);if(T.sRGBEncoding)tex.encoding=T.sRGBEncoding;tex.anisotropy=4;const pos=[],uv=[];
  st.signs.forEach((s,i)=>{const [sx,sy,sw]=s.slot;const u0=sx/AWd,u1=(sx+sw)/AWd,v1=1-sy/rowsH,v0=1-(sy+CH)/rowsH;const rx=s.nz,rz=-s.nx;const w=s.w/2,hh=s.h/2;const x=s.x+s.nx*.04,z=s.z+s.nz*.04;
   const P=(a,b)=>[x+rx*a*w,s.y+b*hh,z+rz*a*w];const Q=[[P(-1,-1),[u0,v0]],[P(1,-1),[u1,v0]],[P(1,1),[u1,v1]],[P(-1,-1),[u0,v0]],[P(1,1),[u1,v1]],[P(-1,1),[u0,v1]]];for(const [pp,uu] of Q){pos.push(...pp);uv.push(...uu)}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeBoundingSphere();
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}));m.name='pguide_signs';m.renderOrder=3;m.matrixAutoUpdate=false;m.updateMatrix();group.add(m);st.tex=tex;st.cv=cv;st.smesh=m}
 const tick=()=>{if(S!==st)return;const t=Math.floor(now());if(t===st.last)return;st.last=t;update(T,st,t)};
 for(const o of [st.mesh,st.smesh])if(o)o.onBeforeRender=tick;update(T,st,Math.floor(now()))}
function update(T,st,t){const s=(()=>{const keep=S;S=st;const r=state(t);S=keep;return r})();if(!s)return;const k=s.filled;
 if(st.mesh){const c=new T.Color();st.lights.forEach((L,i)=>{const q=L.q;const occ=q?q.rank<k:false;c.set(occ?RED:(L.t==='장애인'?BLUE:GREEN));st.mesh.setColorAt(i,c)});if(st.mesh.instanceColor)st.mesh.instanceColor.needsUpdate=true}
 if(st.cv){const g=st.cv.getContext('2d');for(const sg of st.signs){const [x,y,w,h]=sg.slot;g.fillStyle='#141516';g.fillRect(x,y,w,h);
   const fam='Pretendard,"Pretendard Variable","Apple SD Gothic Neo","Noto Sans KR",sans-serif';g.textBaseline='middle';
   if(sg.kind==='floor'){const free=s.free;g.fillStyle='#F4F0E8';g.font='700 60px '+fam;g.textAlign='left';g.fillText(s.n,x+18,y+h/2+(sg.valet?-10:3));if(sg.valet){g.font='600 22px '+fam;g.fillStyle='#C9AE7C';g.fillText('발렛',x+20,y+h/2+38)}
    g.textAlign='right';if(free<=0){g.fillStyle=RED;g.font='800 62px '+fam;g.fillText('만차',x+w-16,y+h/2+3)}else{g.fillStyle=GREEN;g.font='700 66px '+fam;g.fillText(String(free),x+w-16,y+h/2+4)}}
   else{const f=s.zones[sg.zone]||0;g.textAlign='center';if(f<=0){g.fillStyle=RED;g.font='700 78px '+fam;g.fillText('만차',x+w/2,y+h/2+3)}else{g.fillStyle=GREEN;g.font='600 74px '+fam;g.fillText('빈자리 '+f,x+w/2,y+h/2+3)}}}
  st.tex.needsUpdate=true}
 st.cur=s}
const API={begin,light,setStalls,sign,finish,state:t=>S&&S.stalls?state(t):null,filled,frac,CAP,_S:()=>S};
G.DEPT_PGUIDE=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
