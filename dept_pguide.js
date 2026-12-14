// 주차 안내(dept_pguide.js) — 2026-12-12 본계정, 광수 23:34 허락(docs/dept/승인/평면_2026-12-12_전층매장벽_주차안내.md).
// 지하 2~5층 공용 매크로. dept_build.js(천장·마무리)가 부름 — 층 이름을 보지 않고 자료(F·칸 목록)만 봄.
//  ① 칸마다 유도등: 칸 앞(차로 쪽) 줄 레일에 바로 붙은 감지기 상자(합친 메시) + 아래 빛 다면체(InstancedMesh 1개, 칸마다 색) — 빈칸 초록·차 있음 빨강·장애인 빈칸 파랑.
//  ② 층마다 '그 층 남은 대수' 판 1개(층 이름 + 숫자, 다 차면 빨간 '만차'): 램프가 그 층에 닿는 끝(갈림길) 바로 앞, 1.6×0.8 m, 아래 끝 2.4 m.
//  ③ 천장 구역판 '빈자리 n'도 같은 자료(구역마다 빈칸 수).
// 자료 = 실제로 세워진 차만(광수 2026-12-13 11:04 '차가 없으면 다 초록이어야지 빨강이 있는 이유가 뭐고'): 옛 가짜 점유(시간대 곡선으로 칸을 빨갛게 칠함)는 지웠음.
//  칸에 차를 세우는 쪽(차 엔진 dept_ai_core)이 DEPT_PGUIDE.park([x,z],true/false[,층])를 부르면 저장소(DEPT_AI.LOT)에 적히고 그 칸만 빨강·숫자 줄어듦. 지금은 지하에 세운 차가 없으니 빈칸 초록·장애인 빈칸 파랑, 남은 대수 = 칸 수.
// 12/14 소장님계정(AI 움직임 2단계, 광수 11:21·11:25): 칸 점유는 여기 안 둠 — 층별 저장소 DEPT_AI.LOT(dept_ai_core.js) 하나만 읽고 씀. 보는 층을 다시 만들어도(층 재진입) 차 있는 칸이 그대로.
(function(G){'use strict';
const LOTm=()=>{const A=G.DEPT_AI||(typeof require==='function'?(()=>{try{return require('./dept_ai_core.js')}catch(e){return null}})():null);return A&&A.LOT};
const now=()=>G.SIM&&G.SIM.now?G.SIM.now():0;
// ---------- 층 만들기 동안 모으기 ----------
let S=null;
function begin(F){S={F,lights:[],signs:[],zones:[],stalls:null,mesh:null,tex:null,dirty:false}}
function light(x,y,z,t,c){if(S)S.lights.push({x,y,z,t,c})}/* c = 그 칸 가운데(칸 찾는 열쇠) */
// 칸 목록(손님 칸만 — 발렛층은 발렛 칸). occ = 실제 차가 서 있음(처음엔 모두 빈칸)
function setStalls(list){if(!S)return;S.stalls=list.map(q=>({i:q.i,c:q.c,t:q.t,zone:q.zone}))}
const occOf=(st,q)=>{const L=LOTm();return!!(L&&q&&L.isOcc(st.F.n,q.i))};/* 차 있음 = 저장소 값(칸 번호 i = F.park.stalls 순서) */
function state(t){if(!S||!S.stalls)return null;const n=S.F.n,cap=S.stalls.length;let k=0;const zf={};for(const q of S.stalls){zf[q.zone]=zf[q.zone]||0;if(occOf(S,q))k++;else zf[q.zone]++}return{n,cap,filled:k,free:cap-k,zones:zf,t:t==null?now():t}}
// 실제 차 세움/뺌: c = 칸 가운데 [x,z](0.3 m 안 가장 가까운 칸). 바뀌면 다음 그림 때 색·숫자 다시 그림
// n = 층 이름(안 주면 보는 층). 보는 층이 아니어도 저장소에 적힘 → 그 층에 다시 오면 그대로 보임
function park(c,on,n){const L=LOTm();if(!L)return false;n=n||(S&&S.F.n);if(!n)return false;const k=L.park(n,c,on);if(k<0)return false;if(S&&S.F.n===n)S.dirty=true;return true}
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
 const tick=()=>{if(S!==st)return;const L=LOTm(),v=L?L.ver:0;if(!st.dirty&&v===st.ver)return;st.dirty=false;st.ver=v;update(T,st,Math.floor(now()))};
 for(const o of [st.mesh,st.smesh])if(o)o.onBeforeRender=tick;update(T,st,Math.floor(now()))}
const colorOf=(st,L)=>occOf(st,L.q)?RED:(L.t==='장애인'?BLUE:GREEN);/* 유도등 색 하나의 규칙(그림·검사 같이 씀) */
function update(T,st,t){const s=(()=>{const keep=S;S=st;const r=state(t);S=keep;return r})();if(!s)return;const k=s.filled;
 if(st.mesh){const c=new T.Color();st.lights.forEach((L,i)=>{const q=L.q;c.set(colorOf(st,L));st.mesh.setColorAt(i,c)});if(st.mesh.instanceColor)st.mesh.instanceColor.needsUpdate=true}
 if(st.cv){const g=st.cv.getContext('2d');for(const sg of st.signs){const [x,y,w,h]=sg.slot;g.fillStyle='#141516';g.fillRect(x,y,w,h);
   const fam='Pretendard,"Pretendard Variable","Apple SD Gothic Neo","Noto Sans KR",sans-serif';g.textBaseline='middle';
   if(sg.kind==='floor'){const free=s.free;g.fillStyle='#F4F0E8';g.font='700 60px '+fam;g.textAlign='left';g.fillText(s.n,x+18,y+h/2+(sg.valet?-10:3));if(sg.valet){g.font='600 22px '+fam;g.fillStyle='#C9AE7C';g.fillText('발렛',x+20,y+h/2+38)}
    g.textAlign='right';if(free<=0){g.fillStyle=RED;g.font='800 62px '+fam;g.fillText('만차',x+w-16,y+h/2+3)}else{g.fillStyle=GREEN;g.font='700 66px '+fam;g.fillText(String(free),x+w-16,y+h/2+4)}}
   else{const f=s.zones[sg.zone]||0;g.textAlign='center';if(f<=0){g.fillStyle=RED;g.font='700 78px '+fam;g.fillText('만차',x+w/2,y+h/2+3)}else{g.fillStyle=GREEN;g.font='600 74px '+fam;g.fillText('빈자리 '+f,x+w/2,y+h/2+3)}}}
  st.tex.needsUpdate=true}
 st.cur=s}
// 검사용: 지금 보는 층의 유도등마다 [칸 가운데 x, z, 색] · 그린 판 값(st.cur = 마지막으로 그린 남은 대수·구역 수)
function lights(){if(!S)return[];return S.lights.map(L=>{if(L.q===undefined)L.q=S.stalls?occAt(L.c):null;return{c:L.q?L.q.c:L.c,i:L.q?L.q.i:-1,color:colorOf(S,L)}})}
const API={begin,light,setStalls,sign,finish,park,lights,colors:{GREEN,RED,BLUE},state:t=>S&&S.stalls?state(t):null,drawn:()=>S&&S.cur||null,signs:()=>S?S.signs.map(g=>({kind:g.kind,zone:g.zone||null})):[],_S:()=>S};
G.DEPT_PGUIDE=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
