// 지하 1층 직원 화장실 4곳 채움(dept_b1wc.js) — 2026-12-13 본계정 dept:B1 만들기 직원.
// 광수 10:13 '화장실 식당 앞 최대한 변기 많이 넣디 왜 굳이 쳐비워놨어' · 10:15 '사람 많으니 많이, 한 번에 제대로' · 10:16 '깔끔하게'.
// 방 모양(평면)은 그대로, 안만 채움: 벽에 붙은 곧은 칸 줄(한 줄 안에서 칸 폭 같게, 끝 칸이 벽 끝까지), 통로 1.8 m 이상,
// 장애인 칸(동쪽 두 곳 — 미닫이문·손잡이·앞 1.5 m 돌 자리), 남자 소변기 줄, 세면대 줄·손 건조기. 칸 문은 안쪽으로 열림(통로와 안 겹침).
// 모양·색은 손님 화장실 공통 틀(dept_build wcFix, 80점)과 같은 재질(월넛 칸막이·흰 변기·대리석 세면대·샴페인 손잡이).
// 앞 홀(청소실)은 옛 함수(dept_b1staff staffWC) 그대로. 문이 서쪽 벽이 아닌 방은 옛 함수로 돌아감.
(function(G){'use strict';
const STAT={};
const _req=n=>{try{return typeof require==='function'?require(n):null}catch(e){return null}};
const IN=.1;/* 벽 두께 절반 */
// 배치표: 방 이름 → 줄 목록. 좌표는 방 네모(bbox) 기준 — side: n(z0 벽)·s(z1 벽)·w(x0 벽)·e(x1 벽), a·b = 그 벽을 따라 시작·끝(방 안쪽 좌표), D = 깊이
// k: stall(칸) · acc(장애인 칸) · uri(소변기) · sink(세면대) · dry(손 건조기, at = 벽 따라 자리)
// 세면대는 들어오는 문 바로 안쪽(입구 구역)에 따로 모음 — 세면대 양옆엔 변기 칸·소변기 없음(광수 10:33 '세면대 자리는 양옆에 변기가 없어야 깨끗', '세면대는 항상 입구 쪽').
// 칸 줄은 입구 구역(EZ) 너머에서 시작해 반대쪽 벽 끝까지.
const EZ=2.4;
const PLAN={
 '직원 화장실(여자, 동)':R=>{const [x0,z0,x1,z1]=R;return [
  {k:'sink',side:'w',a:z0+.1,b:z0+2.1,n:3},
  {k:'sink',side:'w',a:z1-1.9,b:z1,n:3},
  {k:'dry',side:'s',at:x0+1.5},
  {k:'acc',side:'n',a:x0+EZ,b:x0+EZ+2.0,D:1.8},
  {k:'stall',side:'n',a:x0+EZ+2.0,b:x1,D:1.6,n:5},
  {k:'stall',side:'s',a:x0+EZ,b:x1,D:1.6,n:7}]},
 '직원 화장실(남자, 동)':R=>{const [x0,z0,x1,z1]=R;return [
  {k:'sink',side:'w',a:z0+1.2,b:z0+1.2+2.1,n:3},
  {k:'dry',side:'n',at:x0+1.5},
  {k:'stall',side:'n',a:x0+EZ,b:x1,D:1.6,n:7},
  {k:'acc',side:'s',a:x0+EZ,b:x0+EZ+2.0,D:1.8},
  {k:'uri',side:'s',a:x0+EZ+2.0,b:x1,n:6,noL:1}]},
 '직원 화장실(여자, 서)':R=>{const [x0,z0,x1,z1]=R;return [
  {k:'sink',side:'n',a:x1-2.1,b:x1,n:3},
  {k:'dry',side:'e',at:z0+1.3},
  {k:'stall',side:'e',a:z1-3.3,b:z1,D:1.6,n:3}]},
 '직원 화장실(남자, 서)':R=>{const [x0,z0,x1,z1]=R;return [
  {k:'sink',side:'n',a:x1-2.1,b:x1,n:3},
  {k:'dry',side:'w',at:z0+2.15},
  {k:'stall',side:'e',a:z1-3.1,b:z1,D:1.6,n:3},
  {k:'uri',side:'w',a:z1-2.7,b:z1,n:3}]}};
// 소변기 한 자리(공용 — 다른 층도 DEPT_B1WC.urinalBay로): 요즘 백화점식 소변기 칸 = 소변기 사이 가림판 높이 1.4 m(바닥 0.3 ~ 1.7 m), 깊이 0.45 m(광수 10:52 107안 OK),
// 칸막이와 같은 월넛 판 + 벽 쪽 샴페인 고정쇠, 소변기 위 작은 선반(행안부 공중화장실 기준 '가림막과 선반'). 판 높이·깊이 근거: 칸막이 제조사 규격 48~84 in, 깊이 18~24 in.
// (x,z) = 벽 위 자리 가운데, (nx,nz) = 벽에서 방 안쪽, w = 자리 폭, o.L·o.R = 왼쪽·오른쪽 가림판 그림(이웃 자리와 같은 판 한 장)
function urinalBay(H,x,z,nx,nz,w,o){o=o||{};const {A,box,obox,cylA,plate,stamp,mark,OBJS,PAL}=H;const tx=-nz,tz=nx;const WN=(H.fin||(c=>c))(PAL.walnut,'칸막이');const P=(t,d)=>[x+tx*t+nx*d,z+tz*t+nz*d];
 const U=P(0,.18);box(U[0]-.17,U[1]-.17,U[0]+.17,U[1]+.17,.45,.6,'#F4F1EA',{blk:true});const I=P(0,.33);cylA(A.solid,[I[0],.55,I[1]],[I[0],.95,I[1]],.1,8,'#E6E2DA',true);
 const S=P(0,.02);cylA(A.solid,[S[0],1.05,S[1]],[S[0],1.2,S[1]],.02,6,PAL.champ);/* 물 내림 센서관 */
 {const q=P(0,.07);obox(q[0],q[1],tx,tz,.45,.14,1.32,.025,'#CFC8BC',{blk:false})}/* 선반(돌) */
 {const q=P(0,.006);plate(A.solid,q[0],1.15,q[1],nx,nz,w-.08,1.1,.006,'#D9D1C3')}/* 소변기 뒤 돌 벽판 */
 for(const [sg,on] of [[-1,o.L],[1,o.R]]){if(!on)continue;const t=sg*w/2;const c=P(t,.225);obox(c[0],c[1],nx,nz,.45,.025,.3,1.4,WN,{blk:false,top:WN});
  for(const y of [.55,1.45]){const b=P(t,.03);obox(b[0],b[1],nx,nz,.06,.05,y,.05,PAL.champ,{blk:false})}/* 벽 고정쇠 */
  {const e=P(t,.45);cylA(A.solid,[e[0],.3,e[1]],[e[0],1.7,e[1]],.014,5,PAL.champ)}}/* 앞 모서리 샴페인 띠 */
 const c=P(0,.225);stamp(c[0],c[1],tx,tz,w/2-.03,.225);if(!OBJS['소변기'])mark('소변기',U[0],.8,U[1],nx,nz)}
// 남자 화장실 배치 틀(공용 — 광수 10:38 스케치: 입구 옆 세면대 줄 · 한쪽 긴 벽 대변기 칸 줄 · 반대쪽 긴 벽에서 뻗은 소변기 줄(첫 줄 한쪽 + 등 맞댄 섬 + 맨 끝 벽 줄)).
// 문이 짧은 벽에 있고 폭이 칸 1.6 + 통로 1.8 + 소변기 줄 1.6 이상일 때만 — 아니면 null(배치표 PLAN 그대로). 다른 층도 DEPT_B1WC.genMen(R,door) → 줄 목록을 fill에 넘기면 됨.
// o: {EZ 입구 구역 깊이 2.4, gmin 소변기 줄 사이 1.5, acc 장애인 칸 true}
function genMen(R,d,o){o=o||{};const [x0,z0,x1,z1]=R;const EZ=o.EZ||2.4,GM=o.gmin||1.5,BW=.85,BD=.45,SP=.15;
 const dS=Math.abs(d.p[0]-x0)<.4?'w':Math.abs(d.p[0]-x1)<.4?'e':Math.abs(d.p[1]-z0)<.4?'n':Math.abs(d.p[1]-z1)<.4?'s':null;if(!dS)return null;
 const LX=dS==='w'||dS==='e';const Lu=LX?x1-x0:z1-z0,Wd=LX?z1-z0:x1-x0;if(Lu<Wd)return null;/* 문은 짧은 벽 */
 const uz=Wd-1.6-1.8;if(uz<1.6)return null;
 const lo=LX?z0:x0,hi=LX?z1:x1,dp=LX?d.p[1]:d.p[0],hw=(d.w||1.4)/2;const sLo=LX?'n':'w',sHi=LX?'s':'e';
 const stallLo=dp-lo>hi-dp;/* 문에서 먼 긴 벽 = 칸 줄 */const Ss=stallLo?sLo:sHi,Su=stallLo?sHi:sLo,Sf={w:'e',e:'w',n:'s',s:'n'}[dS];
 const dir=(dS==='w'||dS==='n')?1:-1,e0=LX?(dir>0?x0:x1):(dir>0?z0:z1),U=u=>e0+dir*u,AB=(u0,u1)=>[Math.min(U(u0),U(u1)),Math.max(U(u0),U(u1))];
 const wU=stallLo?hi:lo,inU=stallLo?-1:1,T=t=>wU+inU*t;const rows=[];
 /* 세면대: 문 옆, 칸 줄 쪽 벽 구간(문 +0.3 m 밖) · 손 건조기: 문 반대쪽(자리 없으면 칸 줄 벽 입구 구역) */
 {const a=stallLo?lo+.15:dp+hw+.3,b=stallLo?dp-hw-.3:hi-.15;const L=b-a,n=Math.min(4,Math.floor(L/.7));if(n>=1){/* 문 바로 옆에 붙임 */const A_=stallLo?b-n*.7:a,B_=stallLo?b:a+n*.7;rows.push({k:'sink',side:dS,a:A_,b:B_,n})}
  const a2=stallLo?dp+hw+.3:lo+.1,b2=stallLo?hi-.1:dp-hw-.3;if(b2-a2>=.5)rows.push({k:'dry',side:dS,at:(a2+b2)/2});else rows.push({k:'dry',side:Ss,at:U(EZ-.6)})}
 /* 칸 줄: 입구 구역 너머 ~ 맨 끝 벽, 장애인 칸은 맨 끝(앞 통로 1.8 = 돌 자리 1.5 넘음) */
 {let u0=EZ,u1=Lu;if(o.acc!==false){const [a,b]=AB(Lu-2.0,Lu);rows.push({k:'acc',side:Ss,a,b,D:1.8});u1=Lu-2.0}const n=Math.max(1,Math.round((u1-u0)/1.08));const [a,b]=AB(u0,u1);rows.push({k:'stall',side:Ss,a,b,D:1.6,n})}
 /* 소변기 줄: 첫 줄(한쪽, 먼 쪽을 봄) → 등 맞댄 섬 k개 → 맨 끝 벽 줄. 줄 사이 g ≥ gmin, 남는 길이는 고르게 */
 const len=Math.min(uz,2.6),nf=Math.max(1,Math.floor(len/BW)),rest=Lu-EZ-SP-BD-BD;let k=0;while(rest-(k+1)*(2*BD+SP)>=GM*(k+2))k++;const g=(rest-k*(2*BD+SP))/(k+1);
 const [ta,tb]=[Math.min(T(0),T(len)),Math.max(T(0),T(len))];
 let u=EZ;rows.push({k:'spine',side:Su,at:U(u+SP/2),len,faces:[dir],n:nf,inU,hS:2.1/* 입구 가림벽 겸함 — 문에서 소변기가 안 보임 */});u+=SP+BD;
 for(let i=0;i<k;i++){u+=g+BD;rows.push({k:'spine',side:Su,at:U(u+SP/2),len,faces:[-dir,dir],n:nf,inU});u+=SP+BD}
 rows.push({k:'uri',side:Sf,a:ta,b:tb,n:nf});return rows}
function fill(H,o,R0,ds){const PAL=H.PAL,A=H.A,{box,obox,cone,cylA,plate,stamp,mark,OBJS}=H;const fin=H.fin||((c)=>c);
 const R=[R0[0]+IN,R0[1]+IN,R0[2]-IN,R0[3]-IN];const rows=(API.MEN_SKETCH&&/남자/.test(o.n)&&ds[0]&&genMen(R,ds[0],API.MEN_OPT))||PLAN[o.n](R);const WN=fin(PAL.walnut,'칸막이');const st=STAT[o.id]={stall:0,acc:0,uri:0,sink:0,dry:0};
 // 벽 틀: side → 벽 좌표 w, 안쪽 방향 dir, 줄 방향 축(ax 'x' = 줄이 x를 따라감)
 const fr=side=>{const [x0,z0,x1,z1]=R;return side==='n'?{w:z0,dir:1,ax:'x'}:side==='s'?{w:z1,dir:-1,ax:'x'}:side==='w'?{w:x0,dir:1,ax:'z'}:{w:x1,dir:-1,ax:'z'}};
 for(const r of rows){const f=fr(r.side);const P=(u,d)=>f.ax==='x'?[u,f.w+f.dir*d]:[f.w+f.dir*d,u];const nrm=f.ax==='x'?[0,f.dir]:[f.dir,0],tan=f.ax==='x'?[1,0]:[0,1];
  const BX=(u0,u1,d0,d1,y0,h,c,op)=>{const p=P(u0,d0),q=P(u1,d1);box(Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1]),y0,h,c,op||{blk:false,top:c})};
  const toilet=(u,d0,ud,side)=>{/* 변기: 벽(d0)에 등 — ud = 앞 방향(1 = 안쪽) */const T=P(u,d0+.1),B=P(u,d0+.45);const sx=f.ax==='x'?.2:.09,sz=f.ax==='x'?.09:.2;
   box(T[0]-sx,T[1]-sz,T[0]+sx,T[1]+sz,.42,.32,'#F4F1EA',{blk:false});cone(A.solid,[B[0],0,B[1]],[B[0],.36,B[1]],.13,.19,7,'#F4F1EA',true);cylA(A.solid,[B[0],.36,B[1]],[B[0],.4,B[1]],.2,7,'#F7F5F0',true);cylA(A.solid,[B[0],.4,B[1]],[B[0],.405,B[1]],.13,6,'#D9D4CC',true);
   const L=P(u,d0+.24);obox(L[0],L[1],tan[0],tan[1],.4,.06,.4,.42,'#F7F5F0',{blk:false});box(T[0]-.03,T[1]-.03,T[0]+.03,T[1]+.03,.74,.03,PAL.champ,{blk:false})};
  if(r.k==='stall'){const n=r.n,w=(r.b-r.a)/n,D=r.D;
   for(let s=0;s<=n;s++){const u=r.a+s*w;if((s===0||s===n)&&false)continue;BX(u-.02,u+.02,0,D,.1,2.0,WN)}/* 칸막이(양 끝도 — 벽에 붙는 판) */
   for(let s=0;s<n;s++){const a=r.a+s*w,b=a+w,c=(a+b)/2;const pc=P(c,D/2);stamp(pc[0],pc[1],1,0,f.ax==='x'?w/2-.02:D/2,f.ax==='x'?D/2:w/2-.02);
    toilet(c,0);
    /* 앞판: 양쪽 기둥 0.06 + 문(안쪽으로 열림 — 셋 중 하나 열린 모습) */BX(a+.02,a+.08,D-.04,D,.1,2.0,WN);BX(b-.08,b-.02,D-.04,D,.1,2.0,WN);BX(a+.02,b-.02,D-.04,D,2.0,.1,WN);
    const open=s%3===2;/* 빈칸 표시등(문 손잡이 위 작은 창: 빨강 = 사용 중, 초록 = 비었음 — 열린 칸은 기둥에 초록) */const lamp=(u_,cl)=>{const q=P(u_,D+.008);plate(A.solid,q[0],1.2,q[1],nrm[0],nrm[1],.06,.03,.006,cl)};
    if(!open){BX(a+.09,b-.09,D-.035,D-.005,.1,1.9,WN);const hp=P(b-.18,D+.01);obox(hp[0],hp[1],1,0,.02,.02,1.0,.15,PAL.champ,{blk:false});lamp(b-.18,s%3===1?'#C0392B':'#3E9B5A')}
    else{lamp(b-.05,'#3E9B5A');/* 경첩 = 기둥 a 쪽, 안쪽으로 70° */const dw=w-.18,h0=P(a+.09,D-.02),ang=70*Math.PI/180;const ux=tan[0]*Math.cos(ang)-nrm[0]*Math.sin(ang),uz=tan[1]*Math.cos(ang)-nrm[1]*Math.sin(ang);obox(h0[0]+ux*dw/2,h0[1]+uz*dw/2,ux,uz,dw,.035,.1,1.9,WN,{blk:false,top:WN})}
    st.stall++;if(!OBJS['화장실']){const t=P(c,D*.4);mark('화장실',t[0],1,t[1],0,1)}}}
  else if(r.k==='acc'){const a=r.a,b=r.b,D=r.D,c=(a+b)/2;BX(a-.02,a+.02,0,D,.1,2.0,WN);BX(b-.02,b+.02,0,D,.1,2.0,WN);
   /* 미닫이문(앞면 b 쪽 반을 덮고 닫힘 — 통로로 열리지 않음) + 문 위 인방 + 장애인 그림판 */BX(a+.02,a+.25,D-.04,D,.1,2.0,WN);BX(a+.25,b-.02,D-.03,D-.005,.1,1.9,'#8A6F58');BX(a+.02,b-.02,D-.04,D,2.0,.1,WN);
   {const hp=P(a+.4,D+.01);obox(hp[0],hp[1],1,0,.03,.03,.8,.5,PAL.champ,{blk:false});const q=P(a+.4,D+.012);plate(A.solid,q[0],1.4,q[1],nrm[0],nrm[1],.06,.03,.006,'#3E9B5A')}
   {const sp=P(c+.45,D+.015);plate(A.solid,sp[0],1.55,sp[1],nrm[0],nrm[1],.3,.3,.02,'#2D5E9E');H.LABELS.push({t:'@wheel',x:sp[0]+nrm[0]*.03,z:sp[1]+nrm[1]*.03,y:1.55,h:.26,kind:'wall',nx:nrm[0],nz:nrm[1],fg:'#ffffff',g:0,small:1})}
   /* 안: 변기(옆벽 a 쪽 0.45 띄움) + 손잡이(L자 벽 + 접이식) + 작은 세면기 */const tu=a+.5;toilet(tu,0);
   {const g0=P(a+.04,.25),g1=P(a+.04,1.05);cylA(A.solid,[g0[0],.75,g0[1]],[g1[0],.75,g1[1]],.02,6,PAL.steel||'#C8C8C4');const g2=P(a+.04,.7);cylA(A.solid,[g2[0],.75,g2[1]],[g2[0],1.5,g2[1]],.02,6,PAL.steel||'#C8C8C4')}
   {const f0=P(tu+.38,.2),f1=P(tu+.38,.85);cylA(A.solid,[f0[0],.75,f0[1]],[f1[0],.75,f1[1]],.02,6,PAL.steel||'#C8C8C4')}
   {const sk=P(b-.35,.25);cone(A.solid,[sk[0],.72,sk[1]],[sk[0],.82,sk[1]],.1,.16,8,'#F4F1EA',true)}
   const pc=P(c,D/2);stamp(pc[0],pc[1],1,0,f.ax==='x'?(b-a)/2-.02:D/2,f.ax==='x'?D/2:(b-a)/2-.02);st.acc++;st.stall++;mark('장애인화장실',pc[0],1,pc[1],nrm[0],nrm[1])}
  else if(r.k==='uri'){const n=r.n,w=(r.b-r.a)/n;for(let s=0;s<n;s++){const c=r.a+(s+.5)*w;const W=P(c,0);urinalBay(H,W[0],W[1],nrm[0],nrm[1],w,{L:s>0||!r.noL,R:s===n-1});st.uri++}}
  else if(r.k==='spine'){/* 소변기 섬 벽(바닥~1.5 m 돌 + 월넛 머리) + 면마다 소변기 칸 */const ax=r.side==='n'||r.side==='s'?'x':'z';/* 섬은 긴 축(벽과 나란한 축)에 수직으로 뻗음 */
   const wl=r.side==='n'?R[1]:r.side==='s'?R[3]:r.side==='w'?R[0]:R[2],inn=r.side==='n'||r.side==='w'?1:-1,t0=wl,t1=wl+inn*r.len,c=r.at,SPh=.075;
   const B=(a0,a1,b0,b1,y,h,cl,op)=>ax==='x'?box(a0,Math.min(b0,b1),a1,Math.max(b0,b1),y,h,cl,op):box(Math.min(b0,b1),a0,Math.max(b0,b1),a1,y,h,cl,op);
   const hS=r.hS||1.5;B(c-SPh,c+SPh,t0,t1,0,hS,'#D9D1C3',{top:'#D9D1C3'});B(c-SPh-.01,c+SPh+.01,t0,t1,hS,.04,WN,{blk:false,top:WN});
   const w=r.len/r.n;for(const fd of r.faces){for(let s2=0;s2<r.n;s2++){const tc=t0+inn*(s2+.5)*w;const px=ax==='x'?c+fd*SPh:tc,pz=ax==='x'?tc:c+fd*SPh;const nx=ax==='x'?fd:0,nz=ax==='x'?0:fd;
     urinalBay(H,px,pz,nx,nz,w,{L:true,R:s2===r.n-1});st.uri++}}}
  else if(r.k==='sink'){const a=r.a,b=r.b,n=r.n;
   if(G.DEPT_FOOD?.mirrors12)G.DEPT_FOOD.mirrors12.push([...P((a+b)/2,.15),f.ax==='x'?1:0,f.ax==='x'?0:1,b-a,n]);BX(a,b,0,.55,.12,.68,WN);BX(a-.02,b+.02,0,.57,.8,.05,PAL.marble,{blk:false,top:PAL.marble});{const pc=P((a+b)/2,.28);stamp(pc[0],pc[1],1,0,f.ax==='x'?(b-a)/2:.28,f.ax==='x'?.28:(b-a)/2)}
   for(let s=0;s<n;s++){const c=a+(s+.5)*(b-a)/n;const q=P(c,.3);cone(A.solid,[q[0],.85,q[1]],[q[0],.97,q[1]],.12,.18,10,'#F4F1EA',true);cylA(A.solid,[q[0],.965,q[1]],[q[0],.975,q[1]],.14,10,'#D9D4CC',true);const fp=P(c,.07),fq=P(c,.16);cylA(A.solid,[fp[0],.85,fp[1]],[fp[0],1.03,fp[1]],.015,6,PAL.champ);cylA(A.solid,[fp[0],1.03,fp[1]],[fq[0],1.03,fq[1]],.012,6,PAL.champ);st.sink++}
   /* 거울(뒤 빛 테 + 판) */{const mc=P((a+b)/2,.012);plate(A.glow||A.solid,mc[0],1.49,mc[1],nrm[0],nrm[1],b-a-.1,.9,.006,PAL.warm||'#F2E3C4');const m2=P((a+b)/2,.03);plate(A.solid,m2[0],1.49,m2[1],nrm[0],nrm[1],b-a-.16,.84,.01,'#C9D3D6');if(!OBJS['거울'])mark('거울',m2[0],1.4,m2[1],nrm[0],nrm[1])}
   if(!OBJS['세면대']){const q=P((a+b)/2,.3);mark('세면대',q[0],.9,q[1],nrm[0],nrm[1])}}
  else if(r.k==='dry'){const q=P(r.at,.09);obox(q[0],q[1],tan[0],tan[1],.3,.18,1.0,.5,'#E8E6E1',{blk:false,top:'#DAD7D0'});const s2=P(r.at,.185);plate(A.solid,s2[0],1.08,s2[1],nrm[0],nrm[1],.2,.05,.004,'#3A3C40');st.dry++;if(!OBJS['손건조기'])mark('손건조기',q[0],1.2,q[1],nrm[0],nrm[1])}}
 return st}
function staffWC(H,k){const o=H.o;const old=()=>{const S=G.DEPT_B1STAFF||_req('./dept_b1staff.js');return S&&S.staffWC?S.staffWC(H,k):true};
 if(k!=='wcs'||!PLAN[o.n])return old();const PG=o.r&&o.r.p&&o.r.p[0];if(!PG)return true;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of PG[0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
 const ds=(H.DOORS||[]).filter(d=>(d.a===o.id||d.b===o.id)&&!d.skip);if(!ds.length||ds.some(d=>Math.abs(d.p[0]-x0)>.3))return old();/* 배치표는 문이 서쪽 벽일 때만 */
 H.paintPoly(PG,.012,'#CFC8BC');fill(H,o,[x0,z0,x1,z1],ds);
 const man=/남자/.test(o.n);for(const d of ds){/* 문 옆 남녀 그림판(옛 함수와 같은 30 cm) — 서쪽 벽 밖 */const p=d.p,nx=-1,nz=0;const off=(d.w||1.4)/2+.45;let sx=p[0],sz=p[1]+off;if(!H.pip(PG,sx+.3,sz))sz=p[1]-off;
  H.plate(H.A.solid,sx+nx*.012,1.55,sz,nx,nz,.3,.3,.02,'#2B2A28');H.LABELS.push({t:man?'@man':'@woman',x:sx+nx*.03,z:sz,y:1.55,h:.26,kind:'wall',nx,nz,fg:'#ffffff',g:0,small:1})}
 return true}
const API={STAT,PLAN,staffWC,urinalBay,genMen,MEN_SKETCH:true,MEN_OPT:null};G.DEPT_B1WC=API;if(typeof module!=='undefined')module.exports=API})(typeof window!=='undefined'?window:globalThis);
