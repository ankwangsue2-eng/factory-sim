// 지하 1층 건물 전체 직원 시설(dept_b1staff.js) — 2026-12-12 본계정 B1직원시설 직원(잠금 dept:B1직원시설). 광수 16:59 · 2안(docs/dept/승인/평면_2026-12-12_B1둘레_2안.md).
// 방 이름으로 종류를 정하고(kindOf), 방 네모 R=[x0,z0,x1,z1](벽 안쪽)과 문 목록만 받아 알아서 채움(room). 부르는 줄은 B1 반장이 dept_build/dept_food 쪽에 넣음.
// 종류: 탈의실(남·여) — 사물함 섬(등 맞댄 2줄)·사이 벤치·거울 화장대 / 휴게실 — 소파 묶음·탁자·자판기·벽 TV·정수기 / 직원 식당 — 4인 식탁 줄·배식대·식판 반납대·물 / 주방 — 화구·국솥·작업대·개수대·냉장고·후드·식기세척기
// 화장실은 dept_build.js 화장실 공통 틀(wcFix·wcEntry)이 방 종류 'wc'로 이미 채움 → 여기서는 안 함.
// 원칙: 문 앞 1.8 m·사람 길 1.8 m(RULES 1장) 비움, 3D 넣는 함수가 길찾기 막힘도 같이(stamp), 삼각형 아낌(이음·문 선은 얇은 판 한 장).
(function(G){'use strict';
const STAT={};function st(id,k,n){(STAT[id]||(STAT[id]={locker:0,lounge:0,canteen:0,shower:0}))[k]+=n}
function kindOf(n){n=n||'';if(/샤워/.test(n))return 'shower';if(/세면|세탁/.test(n))return 'wash';/* 탈의·휴게 2안(광수 12/13 10:57) — 샤워·세면 방 따로 */if(/탈의/.test(n))return 'locker';if(/휴게/.test(n))return 'lounge';if(/직원 ?식당/.test(n))return 'canteen';if(/주방|조리/.test(n))return 'kitchen';return null}

// ---------- 공통: 벽 따라 쓸 수 있는 구간(문 앞 빼고) ----------
function wallSegs(R,side,doors,len,gap){/* side: n(z0)·s(z1)·w(x0)·e(x1) → 문 앞 [du-w/2-gap, du+w/2+gap] 뺀 구간들(len 이상만) */
 const [x0,z0,x1,z1]=R;const ax=side==='n'||side==='s';const wl=side==='n'?z0:side==='s'?z1:side==='w'?x0:x1;let segs=[[ax?x0:z0,ax?x1:z1]];
 for(const d of doors){const q=d.p;const dist=Math.abs((ax?q[1]:q[0])-wl);if(dist>.9)continue;const du=ax?q[0]:q[1],hw=(d.w||1.2)/2+gap;segs=segs.flatMap(([a,b])=>du+hw<=a||du-hw>=b?[[a,b]]:[[a,du-hw],[du+hw,b]].filter(([p,r])=>r-p>.01))}
 return segs.filter(([a,b])=>b-a>=len)}
function nearDoor(doors,x,z,r){return doors.some(d=>Math.hypot(d.p[0]-x,d.p[1]-z)<r)}

// ---------- 사물함 줄(한 면): 몸통 상자 1 + 문 이음 세로 선 · 2단 가로 선 · 통풍 줄 · 손잡이 줄 = 얇은 판 ----------
// 시작점(ux,uz 방향으로 L m), 앞 nx,nz. 칸 0.45 m, 높이 1.8 m(2단), 깊이 0.5 m
function lockerBank(H,x,z,ux,uz,nx,nz,L,col,back){const {A,face,stamp}=H;const D=.5,Hh=1.9,cw=.45;const n=Math.max(1,Math.floor(L/cw)),Lr=n*cw;const cx=x+ux*Lr/2+nx*D/2,cz=z+uz*Lr/2+nz*D/2;
 /* 가벼운 판(12/12 예산): 몸통 = 윗면·앞면·양 끝면만(뒤는 벽·등 맞댄 줄이라 안 보임) · 문 이음은 세로 줄 · 2단 가로 줄 · 손잡이 줄 2 · 걸레받이 띠 */
 const W=(u,d,y)=>[x+ux*u+nx*d,y,z+uz*u+nz*d],Q=(a,b,c,e,n_,cl)=>face(A.solid,[a,b,c,e],n_,cl);const top='#CFCBC2',fc=col||'#DCD8CF';
 Q(W(0,0,Hh),W(Lr,0,Hh),W(Lr,D,Hh),W(0,D,Hh),[0,1,0],top);Q(W(0,D,0),W(Lr,D,0),W(Lr,D,Hh),W(0,D,Hh),[nx,0,nz],fc);
 for(const [u,sg] of [[0,-1],[Lr,1]])Q(W(u,0,0),W(u,D,0),W(u,D,Hh),W(u,0,Hh),[ux*sg,0,uz*sg],'#C9C5BC');if(back)Q(W(0,0,0),W(Lr,0,0),W(Lr,0,Hh),W(0,0,Hh),[-nx,0,-nz],fc);
 const F_=(u0,u1,y0,y1,cl)=>Q(W(u0,D+.004,y0),W(u1,D+.004,y0),W(u1,D+.004,y1),W(u0,D+.004,y1),[nx,0,nz],cl);
 F_(0,Lr,0,.1,'#5B5F64');F_(.01,Lr-.01,.99,1.01,'#9C988F');F_(.03,Lr-.03,1.32,1.38,'#55585D');F_(.03,Lr-.03,.44,.5,'#55585D');/* 걸레받이 · 2단 이음 · 손잡이 줄(위·아래) */
 for(let k=1;k<n;k++){const u=k*cw;F_(u-.006,u+.006,.1,Hh-.02,'#9C988F')}/* 문 이음(세로 줄) */
 stamp(cx,cz,ux,uz,Lr/2,D/2);if(H.o)st(H.o.id,'locker',n*2);return Lr}
// 벤치(사물함 사이, 등받이 없음): 월넛 좌판 + 스테인리스 다리 2
function lockerBench(H,x,z,ux,uz,L){const {obox,face,stamp,A,PAL}=H;const nx=-uz,nz=ux;obox(x,z,ux,uz,L,.36,.38,.06,'#6a5241',{blk:false,top:'#7a6050'});{const FD=G.DEPT_FOOD||(typeof require==='function'?(()=>{try{return require('./dept_food.js')}catch(e){return null}})():null);if(FD&&FD.PARTS.benchLegs)FD.PARTS.benchLegs(H,x,z,ux,uz,L,.36,.38,PAL.steel,{ins:.25});if(FD&&FD._footAdd)FD._footAdd(H,'벤치',[x,z],[ux,uz],L/2,.18)}stamp(x,z,ux,uz,L/2,.18)}/* 월넛 좌판 + 다리 4·옆 가로대(광수 12/13 ① — 공용 benchLegs) */
// 탈의실: 긴 축 따라 사물함 섬(등 맞댐 2줄, 섬 사이 2.4 m = 벤치 0.36 + 양쪽 1.0 m), 벽 쪽 한 줄씩 · 짧은 벽 하나 = 거울 화장대(파우더) · 문 앞 1.8 m 비움
function lockerRoom(H,o,R,doors){const {A,F,PAL,box,obox,face,cyl,mark,OBJS,LABELS,plate}=H;const [x0,z0,x1,z1]=R;const W=x1-x0,Ln=z1-z0,ax=W>=Ln;/* ax: 섬이 x 방향으로 길게 */
 const L0=ax?x0:z0,L1=ax?x1:z1,V0=ax?z0:x0,V1=ax?z1:x1;const P=(u,v)=>ax?[u,v]:[v,u];const UX=ax?[1,0]:[0,1],NV=ax?[0,1]:[1,0];
 const uA=L0+1.9,uB=L1-1.9;if(uB-uA<1.5)return;/* 섬 양 끝 1.9 m(걷는 길) */
 const women=/여/.test(o.n);const col=women?'#E2DCD6':'#D6D8D6';let banks=0,first=null;let LEFT=o.lockerM||90;/* 방마다 사물함 길이 상한(예산) */const LB=(px,pz,a,b,c,d,len,cl)=>{if(LEFT<1)return 0;len=Math.min(len,LEFT);LEFT-=len;return lockerBank(H,px,pz,a,b,c,d,len,cl)};
 // 벽 쪽 줄(긴 벽 두 면)
 for(const [side,v,sg] of [[ax?'n':'w',V0,1],[ax?'s':'e',V1,-1]]){for(const [a,b] of wallSegs(R,side,doors,1.0,1.0)){const s=Math.max(a,uA),e=Math.min(b,uB);if(e-s<.9)continue;const p=P(s,v);if(!LB(p[0],p[1],UX[0],UX[1],NV[0]*sg,NV[1]*sg,e-s,col))continue;banks++;if(!first)first=P((s+e)/2,v+sg*.5)}}
 // 가운데 섬: 벽 줄 앞 0.5 + 통로 2.4 → 섬(1.0) → 통로 2.4 … 마지막 통로도 2.4 이상
 let v=V0+.5+2.4;const isl=[];while(v+1.0+2.4+.5<=V1+.001){isl.push(v);v+=1.0+2.4}
 const slack=(V1-.5-2.4)-(isl.length?isl[isl.length-1]+1.0:V0+.5);/* 남는 폭은 통로에 고루 */const add=isl.length?slack/(isl.length+1):0;
 isl.forEach((vi,i)=>{const vv=vi+add*(i+1);let s=uA,e=uB;for(const d of doors){if(d.wallOnly)continue;const q=ax?d.p:[d.p[1],d.p[0]];if(q[1]>vv-2&&q[1]<vv+3){if(q[0]<(L0+L1)/2)s=Math.max(s,q[0]+2.0);else e=Math.min(e,q[0]-2.0)}}if(e-s<1.5)return;/* 문 앞이면 섬 줄임 */
  const q0=P(s,vv+.5);if(LEFT<2*(e-s)){const L2=LEFT/2;if(L2<3)return;const m=(s+e)/2;s=m-L2/2;e=m+L2/2}/* 상한에 걸리면 마지막 섬은 가운데로 짧게(양 끝 길은 더 넓어짐) */LB(q0[0],q0[1],UX[0],UX[1],-NV[0],-NV[1],e-s,col);LB(q0[0],q0[1],UX[0],UX[1],NV[0],NV[1],e-s,col);banks+=2;/* 섬 가운데 선에서 두 줄이 등 맞댐(앞 = 양쪽 통로) */})
 // 벤치: 통로마다 가운데(사물함 앞 1.0 m)
 const rows=[V0+.5,...isl.map((vi,i)=>vi+add*(i+1)+1.0)];const nexts=[...isl.map((vi,i)=>vi+add*(i+1)),V1-.5];
 let NB=999;/* 통로마다 벤치 2개 전부(광수 12/13 05:48 ⑧ "의자를 옆에 뒀으면 다 두던가") — 전엔 benchN 상한(4)으로 앞 2통로만 */rows.forEach((r0,i)=>{const r1=nexts[i];if(r1-r0<2.2||NB<=0)return;const vc=(r0+r1)/2;const segL=Math.min(3.0,(uB-uA)/2-.6);for(const um of [(uA*3+uB)/4,(uA+uB*3)/4]){const c=P(um,vc);if(nearDoor(doors,c[0],c[1],2.2)||NB<=0)continue;lockerBench(H,c[0],c[1],UX[0],UX[1],segL);NB--}});
 // 거울 화장대: 짧은 벽(문 없는 쪽) — 세로 긴 거울 3 + 아래 좁은 선반 + 의자 없음(서서)
 for(const side of ax?['w','e']:['n','s']){const sg=wallSegs(R,side,doors,2.6,1.2);if(!sg.length)continue;const [a,b]=sg.sort((p,q)=>(q[1]-q[0])-(p[1]-p[0]))[0];const m=(a+b)/2,wl=side==='w'?x0:side==='e'?x1:side==='n'?z0:z1,inn=side==='w'||side==='n'?1:-1;const along=side==='w'||side==='e';
  const at=(t,d)=>along?[wl+inn*d,t]:[t,wl+inn*d];const nn=along?[inn,0]:[0,inn];
  {const c=at(m,.2);obox(c[0],c[1],along?0:1,along?1:0,2.4,.4,.82,.05,'#E8E3DA',{blk:false});obox(c[0],c[1],along?0:1,along?1:0,2.4,.36,0,.82,'#C9BFB0',{blk:false});H.stamp(c[0],c[1],along?0:1,along?1:0,1.2,.2)}/* 화장대(아이보리 상판 + 하부장) */
  for(const k of [-.8,0,.8]){const c=at(m+k,.012);plate(A.solid,c[0],1.45,c[1],nn[0],nn[1],.66,1.0,.008,'#C9AE7C');const g=at(m+k,.018);plate(A.solid,g[0],1.45,g[1],nn[0],nn[1],.6,.94,.006,'#DCE5E8');const r=at(m+k,.022);plate(A.solid,r[0],1.62,r[1],nn[0],nn[1],.06,.5,.004,'#EEF3F4')}/* 거울 3(금색 테 + 빛 도는 면 + 반사 줄) */
  {const c=at(m-1.0,.25);cyl(c[0],c[1],.04,.87,.12,'#2B2D30',{seg:6,blk:false})}/* 드라이어 거치 */
  if(!OBJS['거울화장대']){const c=at(m,.3);mark('거울화장대',c[0],1.3,c[1],nn[0],nn[1])}break}
 for(const [px,pz] of [[x0+.5,z0+.5],[x1-.5,z1-.5]])if(!nearDoor(doors,px,pz,2.0))pot(H,px,pz);/* 구석 화분 */
 if(first&&!OBJS['사물함'])mark('사물함',first[0],1.2,first[1],0,0);
 {const c=P((uA+uB)/2,(V0+V1)/2);if(!OBJS['탈의실벤치'])mark('탈의실벤치',c[0],.5,c[1],0,1)}}

// ---------- 휴게실: 소파 묶음(3인 + 1인 2 + 탁자) · 자판기 줄 · 벽 TV · 정수기 · 작은 탁자 의자 ----------
function sofa(H,cx,cz,fx,fz,W,col,top){const {obox,stamp}=H;const D=.86,nx=-fz,nz=fx,at=(u,v)=>[cx+fx*u+nx*v,cz+fz*u+nz*v];/* 가벼운 소파(12/12 예산): 몸통+쿠션 한 상자 · 등판 · 팔걸이 2 = 상자 4 */
 {const p=at(.05,0);obox(p[0],p[1],fx,fz,D-.1,W-.3,.06,.36,top,{blk:false,noEnds:0})}{const p=at(-D/2+.1,0);obox(p[0],p[1],fx,fz,.2,W,.06,.66,col,{blk:false})}
 for(const sd of [-1,1]){const p=at(0,sd*(W/2-.08));obox(p[0],p[1],fx,fz,D,.16,.06,.5,col,{blk:false})}stamp(cx,cz,fx,fz,D/2,W/2)}
function vending(H,x,z,nx,nz,kind,index19){(globalThis.DEPT_FOOD.vending19??=[]).push([x,z,nx,nz,index19%3]);const {A,obox,face,stamp,plate}=H;/* 자판기(벽에 등, 앞 nx,nz): 1.0 × 0.8 × 1.85 — 몸통 · 유리 진열창(빛) + 상품 줄 · 선택 단추 줄 · 동전·카드 판 · 꺼내는 구멍 · 위 광고판 */
 const ux=-nz,uz=nx,W=1.0,D=.8,Hh=1.85,c=[x+nx*D/2,z+nz*D/2];const body=kind?'#B23A2E':'#2B3440';obox(c[0],c[1],ux,uz,W,D,0,Hh,body,{blk:false,top:'#3A3C40'});
 const f=[x+nx*(D+.004),z+nz*(D+.004)],Q=(u0,u1,y0,y1,col,ac)=>face(ac||A.solid,[[f[0]+ux*u0,y0,f[1]+uz*u0],[f[0]+ux*u1,y0,f[1]+uz*u1],[f[0]+ux*u1,y1,f[1]+uz*u1],[f[0]+ux*u0,y1,f[1]+uz*u0]],[nx,0,nz],col);
 Q(-.46,.18,.62,1.66,'#FFF8EE',A.glow);/* 진열창(빛) */const C=['#C9574A','#E8C27A','#5F8A6A','#3B6EA8','#F4F1EA','#8E5A4A'];
 for(let r=0;r<4;r++){const y=.72+r*.24;for(let k=0;k<3;k++){const u=-.42+k*.2;Q(u,u+.15,y,y+.14,C[(k+r*2)%6])}Q(-.45,.17,y-.04,y-.02,'#3A3C40')}/* 선반 4단 × 상품 묶음 3 + 단마다 가격 줄 */
 Q(.24,.44,1.2,1.5,'#3A3C40');Q(.28,.4,1.38,1.46,'#7FC79A',A.glow);Q(.28,.36,1.24,1.32,'#C9AE7C');/* 결제 판(화면·카드) */
 Q(-.4,.12,.18,.42,'#1F2124');/* 꺼내는 구멍 */Q(-.48,.48,1.72,1.82,kind?'#F4F1EA':'#FFE6C7',A.glow);/* 위 띠 */
 stamp(c[0],c[1],ux,uz,W/2,D/2)}
function wallTV(H,x,z,nx,nz,W){const {A,obox,plate}=H;const h=W*.5625;const c=[x+nx*.04,z+nz*.04];obox(c[0],c[1],-nz,nx,W+.04,.05,1.55-h/2-.02,h+.04,'#1F2124',{blk:false});plate(A.glow,x+nx*.068,1.55,z+nz*.068,nx,nz,W,h,.004,'#2B3440');plate(A.solid,x+nx*.07,1.62,z+nz*.07,nx,nz,W*.5,h*.3,.004,'#6F8FA8')}/* 벽걸이 TV(검은 테 + 켜진 화면) */
function purifier(H,x,z,nx,nz){const {obox,cylA,A,stamp,face}=H;const c=[x+nx*.2,z+nz*.2];obox(c[0],c[1],-nz,nx,.34,.4,0,1.15,'#E8E3DA',{blk:false,top:'#D8D4CC'});const f=[x+nx*.402,z+nz*.402];face(A.solid,[[f[0]+nz*.1,.8,f[1]-nx*.1],[f[0]-nz*.1,.8,f[1]+nx*.1],[f[0]-nz*.1,.98,f[1]+nx*.1],[f[0]+nz*.1,.98,f[1]-nx*.1]],[nx,0,nz],'#3A3C40');cylA(A.solid,[c[0],1.15,c[1]],[c[0],1.45,c[1]],.12,8,'#cfe3ea',true);stamp(c[0],c[1],-nz,nx,.17,.2)}/* 정수기(몸통·꼭지 칸·물통) */
function loungeRoom(H,o,R,doors){const {mark,OBJS,box,cyl,cylA,A,PAL,stamp}=H;const [x0,z0,x1,z1]=R;const W=x1-x0,Ln=z1-z0;const UPH='#5A6672',UPH2='#6E7A86';
 // 자판기: 긴 벽 하나(문 없는 쪽)에 3대 + 정수기
 let vend=null;for(const side of W>=Ln?['n','s']:['w','e']){const sg=wallSegs(R,side,doors,3.6,1.2);if(!sg.length)continue;const [a,b]=sg[0];const m=(a+b)/2,inn=side==='n'||side==='w'?1:-1,wl=side==='n'?z0:side==='s'?z1:side==='w'?x0:x1,along=side==='n'||side==='s';
  const nV=b-a>=7.8?5:3;for(let k=0;k<nV;k++){const t=m-(nV*1.05)/2+k*1.05;const p=along?[t+.5,wl]:[wl,t+.5];vending(H,p[0],p[1],along?0:inn,along?inn:0,k%2===1,k)}{const t=m+nV*.525+.4;const p=along?[t,wl]:[wl,t];purifier(H,p[0],p[1],along?0:inn,along?inn:0)}
  {const t=m-nV*.525-1.9;if(t-.8>a){const c=along?[t,wl+inn*.3]:[wl+inn*.3,t];H.obox(c[0],c[1],along?1:0,along?0:1,1.6,.6,0,.9,'#C9BFB0',{top:'#E8E3DA'});for(const d of [-.4,.4]){const q=along?[t+d,wl+inn*.32]:[wl+inn*.32,t+d];H.obox(q[0],q[1],along?1:0,along?0:1,.5,.38,.9,.3,'#2B2D30',{blk:false,top:'#3A3C40'});H.plate(A.glow,q[0]+(along?0:inn*.191),1.05,q[1]+(along?inn*.191:0),along?0:inn,along?inn:0,.3,.18,.004,'#2B3440')}if(!OBJS['전자레인지'])mark('전자레인지',c[0],1.0,c[1],along?0:inn,along?inn:0)}}/* 전자레인지 2 + 카운터 */vend={side,m,wl,inn,along};break}
 // 긴 벤치 묶음(12/12 직원 수 1,320명 — 휴게 150석): 벤치 2.4 m(4석) 2개가 낮은 긴 탁자를 사이에 두고 마주 봄. 묶음 2.4 × 2.0, 사이 1.2(앉은 사람 뒤)·1.8(주 통로)
 if(o.seats){const ax=W>=Ln,L0=ax?x0:z0,L1=ax?x1:z1,V0=ax?z0:x0,V1=ax?z1:x1,P=(u,v)=>ax?[u,v]:[v,u],UX=ax?[1,0]:[0,1];const vend2=vend&&((vend.along&&ax)||(!vend.along&&!ax));
  const va=V0+(vend2&&vend.inn>0?.8+1.8:1.2),vb=V1-(vend2&&vend.inn<0?.8+1.8:1.2);let seats=0,k=0;
  for(let v=va;v+2.0<=vb;v+=2.0+1.2)for(let u=L0+1.8;u+3.6<=L1-1.8;u+=3.6+1.2){const cu=u+1.8,cv=v+1.0;const c=P(cu,cv);if(nearDoor(doors,c[0],c[1],2.6))continue;
   for(const dv of [-.82,.82]){const q=P(cu,cv+dv);lockerBench(H,q[0],q[1],UX[0],UX[1],3.6)}{const t=P(cu,cv);const hx=ax?1.75:.25,hz=ax?.25:1.75;box(t[0]-hx,t[1]-hz,t[0]+hx,t[1]+hz,.0,.42,'#5B4636',{top:'#C9BFB0'})}seats+=12;if(!k++){const g=P(cu,cv);mark('휴게벤치',g[0],.5,g[1],0,1)}}
  /* 벽 따라 긴 벤치(탁자 없이, 앉은 사람 앞 1.2 m 비움) — 문 앞 빼고, 자판기 벽 빼고 */for(const side of ['n','s','w','e']){if(vend&&side===vend.side)continue;for(const [a,b] of wallSegs(R,side,doors,3.8,1.4)){for(let t=a+.2;t+3.6<=b-.2;t+=3.8){const al=side==='n'||side==='s',inn=side==='n'||side==='w'?1:-1,wl=side==='n'?z0:side==='s'?z1:side==='w'?x0:x1;const c=al?[t+1.8,wl+inn*.3]:[wl+inn*.3,t+1.8];if(nearDoor(doors,c[0],c[1],2.2))continue;lockerBench(H,c[0],c[1],al?1:0,al?0:1,3.6);seats+=6}}}
  st(o.id,'lounge',seats)}
 else{
 // 소파 묶음: 방 가운데 줄로(묶음 4.2 × 3.4, 사이 1.8)
 const ax=W>=Ln,L0=ax?x0:z0,L1=ax?x1:z1,V0=ax?z0:x0,V1=ax?z1:x1,P=(u,v)=>ax?[u,v]:[v,u];const vc=vend&&((vend.along&&ax)||(!vend.along&&!ax))?(vend.inn>0?(V0+1.8+V1)/2+.5:(V0+V1-1.8)/2-.5):(V0+V1)/2;
 let n=0;const vRows=[];{const va=vend&&((vend.along&&ax)||(!vend.along&&!ax))?(vend.inn>0?V0+.8+1.8:V0+1.2):V0+1.2,vb=vend&&((vend.along&&ax)||(!vend.along&&!ax))&&vend.inn<0?V1-.8-1.8:V1-1.2;for(let v=va+1.7;v+1.7<=vb;v+=3.4+1.8)vRows.push(v);if(!vRows.length)vRows.push(vc)}
 for(const vc of vRows)for(let u=L0+2.0;u+4.2<=L1-1.0&&n<(o.sofaN||6);u+=4.2+1.8){const cu=u+2.1;const c=P(cu,vc);if(nearDoor(doors,c[0],c[1],3.0))continue;
  const S=(du,dv,fu,fv,w)=>{const q=P(cu+du,vc+dv),f=ax?[fu,fv]:[fv,fu];sofa(H,q[0],q[1],f[0],f[1],w,UPH,UPH2)};S(0,-1.25,0,1,2.2);S(-1.6,.15,1,0,.86);S(1.6,.15,-1,0,.86);
  {const t=P(cu,vc+.15);box(t[0]-.55,t[1]-.3,t[0]+.55,t[1]+.3,.05,.35,'#3A2E25',{top:PAL.marble})}/* 낮은 탁자(한 상자) */
  {const g=P(cu,vc-.3);if(!n){mark('휴게소파',g[0],.5,g[1],0,1)}}n++;st(o.id,'lounge',5)}}
 /* 벽 소파 줄(2안 광수 12/13 '남는 자리 끝까지'): 자판기 맞은편 긴 벽에 3인 소파 + 앞 낮은 탁자, 문 앞·끝 벽(TV) 피함 — o.wallSofa 일 때만 */
 if(o.wallSofa){const ax=W>=Ln;const sd=vend?OPP[vend.side]:(ax?'s':'e');const fr=wallFr(R,sd);for(const [a,b] of wallSegs(R,sd,doors,2.6,1.2)){for(let t=Math.max(a,fr.a+1.0)+.1;t+2.3<=Math.min(b,fr.b-1.4);t+=2.6){const c=fr.at(t+1.15,.46);sofa(H,c[0],c[1],fr.n[0],fr.n[1],2.2,UPH,UPH2);const q=fr.at(t+1.15,1.32);H.box(q[0]-(fr.al?.5:.25),q[1]-(fr.al?.25:.5),q[0]+(fr.al?.5:.25),q[1]+(fr.al?.25:.5),.05,.33,'#3A2E25',{top:PAL.marble});st(o.id,'lounge',3)}}}
 // 벽 TV: 소파 줄 맞은편 긴 벽(소파가 보는 쪽)
 {const n=1,ax=W>=Ln,L0=ax?x0:z0;const side=o.wallSofa?(ax?'e':'s'):(ax?'s':'e');const sg=wallSegs(R,side,doors,1.8,1.0);if(sg.length&&o.wallSofa){const fr=wallFr(R,side);const [a,b]=sg.sort((p,q)=>(q[1]-q[0])-(p[1]-p[0]))[0];const p=fr.at((a+b)/2,0);wallTV(H,p[0],p[1],fr.n[0],fr.n[1],1.8);if(!OBJS['휴게TV'])mark('휴게TV',p[0]+fr.n[0]*.1,1.5,p[1]+fr.n[1]*.1,fr.n[0],fr.n[1])}
 else if(sg.length){const [a,b]=sg[0];const m=Math.min(b-1,Math.max(a+1,L0+2.0+2.1));const wl=ax?z1:x1;const p=ax?[m,wl]:[wl,m];wallTV(H,p[0],p[1],ax?0:-1,ax?-1:0,1.4);if(!OBJS['휴게TV'])mark('휴게TV',p[0]+(ax?0:-.1),1.5,p[1]+(ax?-.1:0),ax?0:-1,ax?-1:0)}}
 for(const [px,pz] of [[x0+.5,z0+.5],[x1-.5,z1-.5]])if(!nearDoor(doors,px,pz,2.0))pot(H,px,pz);/* 구석 화분 */
 if(vend&&!OBJS['자판기']){const t=vend.m-.5;const p=vend.along?[t,vend.wl+vend.inn*.8]:[vend.wl+vend.inn*.8,t];mark('자판기',p[0],1.1,p[1],vend.along?0:vend.inn,vend.along?vend.inn:0)}}

// ---------- 직원 식당: 4인 식탁 줄(1.2 × 0.75, 사이 1.4) · 배식대(주방 쪽 벽) · 식판 반납대 · 물 ----------
function table4(H,x,z,ax){const {box,stamp}=H;const L=1.2,Wd=.75;const hx=ax?L/2:Wd/2,hz=ax?Wd/2:L/2;/* 가벼운 4인 식탁(12/12 예산): 상판 · 기둥 다리 한 상자 · 의자 4 = 낮은 상자(좌판+몸) — 반복이 많아 상자 6개 */
 box(x-hx,z-hz,x+hx,z+hz,.7,.04,'#E8E3DA',{blk:false,top:'#EEEAE2'});box(x-.06,z-.06,x+.06,z+.06,0,.7,'#3A3C40',{blk:false,noTop:1});
 for(const s of [-1,1]){const ox=ax?0:s*(hx+.26),oz=ax?s*(hz+.26):0;for(const r of [-.3,.3]){const px=x+ox+(ax?r:0),pz=z+oz+(ax?0:r);box(px-.2,pz-.2,px+.2,pz+.2,0,.45,'#9C7A5A',{blk:false,top:'#B08B66'});/* 좌판(밝은 나무) */const bx=px+(ax?0:s*.19),bz=pz+(ax?s*.19:0);box(bx-(ax?.2:.03),bz-(ax?.03:.2),bx+(ax?.2:.03),bz+(ax?.03:.2),.45,.42,'#3A3836',{blk:false})}}/* 등받이(차콜) — 의자 4, 상자 2씩 */
 stamp(x,z,ax?1:0,ax?0:1,ax?.6:.8,ax?.8:.6)}
function serveLine(H,x,z,ux,uz,nx,nz,L,o){o=o||{};const {A,obox,face,plate,stamp,PAL}=H;/* 배식대: 스테인리스 몸통(0.75 깊이·0.9 높이) · 위 음식 통 줄(어두운 칸 + 김 판) · 유리 가림막(기울어짐) · 앞 식판 미끄럼 봉 · 위 조명 판 */
 const D=.75,c=[x+ux*L/2+nx*D/2,z+uz*L/2+nz*D/2];obox(c[0],c[1],ux,uz,L,D,0,.9,'#B9B9B4',{blk:false,top:'#C8C8C4'});
 const n=Math.max(2,Math.floor(L/.55));for(let k=0;k<n;k++){const u=.15+k*(L-.3)/n,w=(L-.3)/n-.06;if(o.station&&(u<1.02||u+w>L-1.02||Math.abs(u+w/2-L/2)<1.00))continue;const a=[x+ux*u+nx*.2,z+uz*u+nz*.2],b=[x+ux*(u+w)+nx*.55,z+uz*(u+w)+nz*.55];face(A.solid,[[a[0],.904,a[1]],[b[0]-nx*.35,.904,b[1]-nz*.35],[b[0],.904,b[1]],[a[0]+nx*.35,.904,a[1]+nz*.35]],[0,1,0],'#2B2D30');
  const col=['#C9574A','#E8C27A','#8E5A4A','#5F8A6A'][k%4];const a2=[a[0]+ux*.03+nx*.03,a[1]+uz*.03+nz*.03],b2=[b[0]-ux*.03-nx*.03,b[1]-uz*.03-nz*.03];face(A.solid,[[a2[0],.91,a2[1]],[b2[0]-nx*.29,.91,b2[1]-nz*.29],[b2[0],.91,b2[1]],[a2[0]+nx*.29,.91,a2[1]+nz*.29]],[0,1,0],col)}/* 음식 통 + 음식 */
 // 식판·수저와 정수기는 손으로 닿도록 열어 두고 음식통 앞에만 투명 가림막을 놓는다.
 for(const [a,b] of o.station?[[1.04,L/2-.96],[L/2+.96,L-1.04]]:[[0,L]]){
  const p=(t,h,d)=>[x+ux*t+nx*d,h,z+uz*t+nz*d];
  face(A.glassA,[p(a,1,.62),p(b,1,.62),p(b,1.38,.5),p(a,1.38,.5)],[nx*.8,.6,nz*.8],'#DCE8EC');
  for(const e of [a+.02,b-.02])H.cylA(A.solid,p(e,.90,.60),p(e,1.40,.52),.012,4,PAL.steel);
 }
 {const r0=[x+nx*(D+.12),z+nz*(D+.12)];H.cylA(A.solid,[r0[0],.82,r0[1]],[r0[0]+ux*L,.82,r0[1]+uz*L],.02,6,PAL.steel);for(const e of [.1,L-.1])H.cylA(A.solid,[x+ux*e+nx*D,.82,z+uz*e+nz*D],[x+ux*e+nx*(D+.12),.82,z+uz*e+nz*(D+.12)],.015,4,PAL.steel)}/* 식판 미끄럼 봉 */
 if(!o.noCart){const t=[x+ux*.3+nx*(D+.25),z+uz*.3+nz*(D+.25)];obox(t[0],t[1],ux,uz,.5,.4,0,.82,'#9C9C97',{blk:false});for(let k=0;k<6;k++)obox(t[0],t[1],ux,uz,.46,.36,.82+k*.025,.02,k%2?'#8E8A82':'#A9A59C',{blk:false})}/* 식판 쌓은 카트 */
 stamp(c[0],c[1],ux,uz,L/2,D/2)}
function canteenRoom(H,o,R,doors){const {mark,OBJS,box,obox,face,A,stamp,cylA,PAL}=H;const [x0,z0,x1,z1]=R;const W=x1-x0,Ln=z1-z0,ax=W>=Ln;
 // 배식대: 주방과 맞닿은 벽(방 이름이나 o.kitchenSide로 알면 그쪽, 모르면 문 적은 긴 벽)
 const sides=ax?['n','s']:['w','e'];let side=o.kitchenSide||sides.map(s=>[s,wallSegs(R,s,doors,4,1.4)]).sort((a,b)=>b[1].reduce((t,[p,q])=>t+q-p,0)-a[1].reduce((t,[p,q])=>t+q-p,0))[0][0];
 const along=side==='n'||side==='s',inn=side==='n'||side==='w'?1:-1,wl=side==='n'?z0:side==='s'?z1:side==='w'?x0:x1;const sg=wallSegs(R,side,doors,4,1.4);
 let sv=null;if(sg.length){const [a,b]=sg.sort((p,q)=>(q[1]-q[0])-(p[1]-p[0]))[0];const L=Math.min(b-a-1.0-2.8,10);if(L<3)return;const s=a+.5;/* 배식대 + 옆 반납대(1.2 띄움 + 1.4) 자리 */const p=along?[s,wl]:[wl,s];serveLine(H,p[0],p[1],along?1:0,along?0:1,along?0:inn,along?inn:0,L);sv={a:s,b:s+L};
  {const q=along?[s+L/2,wl+inn*.4]:[wl+inn*.4,s+L/2];mark('배식대',q[0],1.0,q[1],along?0:inn,along?inn:0)}
  {const q=along?[s+L/2,wl+inn*.03]:[wl+inn*.03,s+L/2];H.plate(A.solid,q[0],2.1,q[1],along?0:inn,along?inn:0,2.4,.6,.03,'#2B2A28');H.plate(A.glow,q[0]+(along?0:inn*.02),2.1,q[1]+(along?inn*.02:0),along?0:inn,along?inn:0,2.2,.5,.006,'#2B3440');for(let k=0;k<4;k++){const t=s+L/2-.9+k*.6;const g=along?[t,wl+inn*.056]:[wl+inn*.056,t];H.plate(A.solid,g[0],2.18,g[1],along?0:inn,along?inn:0,.42,.08,.004,'#F4F1EA');H.plate(A.solid,g[0],2.02,g[1],along?0:inn,along?inn:0,.3,.06,.004,'#C9AE7C')}}/* 오늘 메뉴판(벽, 4칸) */
  {const t=s-1.2;if(t-.7>a-.4){const c=along?[t,wl+inn*.35]:[wl+inn*.35,t];H.obox(c[0],c[1],along?1:0,along?0:1,1.2,.6,0,.9,'#B9B9B4',{top:'#C8C8C4'});for(let k=0;k<3;k++){const d=-.4+k*.4;const q=along?[t+d,wl+inn*.35]:[wl+inn*.35,t+d];H.cyl(q[0],q[1],.09,.9,.18,['#cfe3ea','#E8E3DA','#B9B9B4'][k],{seg:8,blk:false})}if(!OBJS['수저물'])mark('수저물',c[0],1.0,c[1],along?0:inn,along?inn:0)}}/* 물·수저·컵 자리 */
  /* 식판 반납대(배식대 옆, 벽에 등): 스테인리스 선반 3단 + 위 구멍 */{const t=s+L+1.2;if(t+1.4<=b){const c=along?[t+.7,wl+inn*.35]:[wl+inn*.35,t+.7];obox(c[0],c[1],along?1:0,along?0:1,1.4,.7,0,1.1,'#B9B9B4',{top:'#C8C8C4'});for(const y of [.35,.7])obox(c[0]+(along?0:inn*.36),c[1]+(along?inn*.36:0),along?1:0,along?0:1,1.3,.02,y,.03,'#8E8A82',{blk:false});mark('식판반납대',c[0],.8,c[1],along?0:inn,along?inn:0)}}}
 // 식탁: 배식대 앞 3.0 m 비우고, 나머지에 격자(식탁 1.2×0.75 + 의자 → 덩어리 1.6×1.9, 사이 통로 1.4·주 통로 1.8)
 const U0=(along?x0:z0)+1.2,U1=(along?x1:z1)-1.2,Vs=inn>0?wl+.75+3.0:wl-.75-3.0,Ve=inn>0?(along?z1:x1)-1.2:(along?z0:x0)+1.2;const dv=inn>0?1:-1;let cnt=0;
 if(o.seats){/* 긴 공용 식탁(4.8 × 0.8) + 양쪽 긴 벤치 = 16석, 줄 사이 1.4 m · 식탁 끝 사이 1.8 m(12/12 직원 230석) */let seats=0;
  for(let v=Vs+dv*1.01;dv>0?v<=Ve-1.01:v>=Ve+1.01;v+=dv*(2.02+1.2))/* 줄 사이 1.2 = 앉은 사람 뒤(RULES 1장) */for(let u=U0;u+6.0<=U1;u+=6.0+1.8){const cu=u+3.0;const c=along?[cu,v]:[v,cu];if(nearDoor(doors,c[0],c[1],3.0))continue;
   const hx=along?3.0:.4,hz=along?.4:3.0;box(c[0]-hx,c[1]-hz,c[0]+hx,c[1]+hz,.7,.04,'#E8E3DA',{blk:false,top:'#EEEAE2'});box(c[0]-(along?2.8:.05),c[1]-(along?.05:2.8),c[0]+(along?2.8:.05),c[1]+(along?.05:2.8),0,.7,'#3A3C40',{blk:false,noTop:1});H.stamp(c[0],c[1],along?1:0,along?0:1,3.0,.4);
   for(const s of [-1,1]){const q=along?[c[0],c[1]+s*.81]:[c[0]+s*.81,c[1]];lockerBench(H,q[0],q[1],along?1:0,along?0:1,5.8)}seats+=20;cnt++}
  st(o.id,'canteen',seats)}
 else for(let v=Vs+dv*.95;dv>0?v<=Ve-.95:v>=Ve+.95;v+=dv*(1.9+1.4)){for(let u=U0+.8;u<=U1-.8;u+=1.6+1.4){const c=along?[u,v]:[v,u];if(nearDoor(doors,c[0],c[1],2.4))continue;table4(H,c[0],c[1],along);cnt++;st(o.id,'canteen',4)}}
 if(cnt&&!OBJS['직원식탁']){const c=along?[U0+.8,Vs+dv*.95]:[Vs+dv*.95,U0+.8];mark('직원식탁',c[0],.8,c[1],0,1)}}

// ---------- 주방: 벽 따라 — 화구(가스 레인지 4구)·국솥 2·작업대·개수대·냉장고·식기세척기, 위 후드 · 가운데 섬 작업대 ----------
function kitchenRoom(H,o,R,doors){const {A,F,PAL,obox,box,cyl,cylA,face,plate,mark,OBJS,stamp}=H;const [x0,z0,x1,z1]=R;const W=x1-x0,Ln=z1-z0,ax=W>=Ln;const SS='#C8C8C4',SST='#D5D6D2';
 const side=o.serveSide?({n:'s',s:'n',w:'e',e:'w'})[o.serveSide]:(ax?'n':'w');/* 배식 창과 맞은편 긴 벽 = 화구 줄 */const along=side==='n'||side==='s',inn=side==='n'||side==='w'?1:-1,wl=side==='n'?z0:side==='s'?z1:side==='w'?x0:x1;
 const opp={n:'s',s:'n',w:'e',e:'w'};const walls=[side,opp[side]].flatMap(sd=>wallSegs(R,sd,doors,2.2,1.2).sort((p,q)=>(q[1]-q[0])-(p[1]-p[0])).map(g=>[sd,g]));if(!walls.length)return;let wi=0;let [sdC,[a,b]]=walls[0];let al=sdC==='n'||sdC==='s',ii=sdC==='n'||sdC==='w'?1:-1,ww=sdC==='n'?z0:sdC==='s'?z1:sdC==='w'?x0:x1;
 const W3=(u,d,y)=>al?[u,y,ww+ii*d]:[ww+ii*d,y,u];let ux=al?1:0,uz=al?0:1,nx=al?0:ii,nz=al?ii:0;
 const B=(u0,u1,d0,d1,y,h,c,o2)=>{const p=W3((u0+u1)/2,(d0+d1)/2,0);obox(p[0],p[2],ux,uz,u1-u0,d1-d0,y,h,c,o2||{blk:false})};
 let u=a+.2,end=b-.2;const put=(len,fn)=>{while(u+len>end){wi++;if(wi>=walls.length)return false;[sdC,[a,b]]=walls[wi];al=sdC==='n'||sdC==='s';ii=sdC==='n'||sdC==='w'?1:-1;ww=sdC==='n'?z0:sdC==='s'?z1:sdC==='w'?x0:x1;ux=al?1:0;uz=al?0:1;nx=al?0:ii;nz=al?ii:0;u=a+.2;end=b-.2}fn(u,u+len);u+=len+.05;return true};
 put(1.6,(s,e)=>{B(s,e,0,.8,0,.85,'#B9B9B4',{top:'#2B2D30'});for(let k=0;k<4;k++){const q=W3(s+.4+(k%2)*.8,.22+(k>1?.36:0),0);face(A.solid,[[q[0]-.16,.856,q[2]-.16],[q[0]+.16,.856,q[2]-.16],[q[0]+.16,.856,q[2]+.16],[q[0]-.16,.856,q[2]+.16]],[0,1,0],'#1F2124');face(A.solid,[[q[0]-.07,.86,q[2]-.07],[q[0]+.07,.86,q[2]-.07],[q[0]+.07,.86,q[2]+.07],[q[0]-.07,.86,q[2]+.07]],[0,1,0],'#5B5F64')}/* 화구 4(받침판 + 버너, 평판) */for(let k=0;k<4;k++){const q=W3(s+.25+k*.37,.805,.6);face(A.solid,[[q[0]-ux*.03,.55,q[2]-uz*.03],[q[0]+ux*.03,.55,q[2]+uz*.03],[q[0]+ux*.03,.65,q[2]+uz*.03],[q[0]-ux*.03,.65,q[2]-uz*.03]],[nx,0,nz],'#2B2D30')}{const m=W3((s+e)/2,.4,0);mark('화구',m[0],1.0,m[2],nx,nz)}});/* 가스 레인지 4구 + 손잡이 */
 for(let k=0;k<2;k++)put(1.0,(s,e)=>{const c=W3((s+e)/2,.45,0);cylA(A.solid,[c[0],0,c[2]],[c[0],.95,c[2]],.4,12,SS,true);cylA(A.solid,[c[0],.95,c[2]],[c[0],.99,c[2]],.42,12,'#9C9C97',true);const h=W3((s+e)/2,.9,.6);cylA(A.solid,[c[0]+nx*.38,.6,c[2]+nz*.38],[h[0],.6,h[2]],.02,4,'#2B2D30');if(!k)mark('국솥',c[0],1.0,c[2],nx,nz);stamp(c[0],c[2],ux,uz,.42,.42)});/* 국솥 2(둥근 통 + 테 + 기울이는 손잡이) */
 const hoodE=u,hoodA=Math.max(a+.1,u-4.7);B(hoodA,hoodE,0,1.1,F.h-1.1,.55,'#B9B9B4',{blk:false,top:SST});{const p=W3((hoodA+hoodE)/2,.55,0);cylA(A.solid,[p[0],F.h-.55,p[2]],[p[0],F.h,p[2]],.18,8,'#9C9C97')}/* 후드 + 배기 덕트 */
 put(1.8,(s,e)=>{B(s,e,0,.7,0,.85,'#B9B9B4',{top:SST});for(const y of [.2])B(s+.05,e-.05,.05,.65,y,.02,'#8E8A82');{const q=W3(s+.6,.35,0);box(q[0]-.25,q[2]-.2,q[0]+.25,q[2]+.2,.86,.06,'#6a5241',{blk:false})}stamp(...(()=>{const p=W3((s+e)/2,.35,0);return [p[0],p[2]]})(),ux,uz,(e-s)/2,.35)});/* 작업대(아래 선반) + 도마 */
 put(1.4,(s,e)=>{B(s,e,0,.7,0,.85,'#B9B9B4',{top:SST});for(const k of [0,1]){const q=W3(s+.35+k*.7,.35,0);face(A.solid,[[q[0]-.25,.851,q[2]-.25],[q[0]+.25,.851,q[2]-.25],[q[0]+.25,.851,q[2]+.25],[q[0]-.25,.851,q[2]+.25]],[0,1,0],'#7D8288')}{const q=W3(s+.7,.08,0);cylA(A.solid,[q[0],.85,q[2]],[q[0],1.15,q[2]],.015,5,PAL.steel);cylA(A.solid,[q[0],1.15,q[2]],[q[0]+nx*.2,1.15,q[2]+nz*.2],.015,5,PAL.steel)}{const m=W3((s+e)/2,.35,0);mark('개수대',m[0],1.0,m[2],nx,nz);stamp(m[0],m[2],ux,uz,(e-s)/2,.35)}});/* 개수대 2칸 + 수전 */
 put(1.2,(s,e)=>{B(s,e,0,.75,0,.85,'#B9B9B4',{top:SST});const q=W3((s+e)/2,.75,0);face(A.solid,[[q[0]-ux*.5,.2,q[2]-uz*.5],[q[0]+ux*.5,.2,q[2]+uz*.5],[q[0]+ux*.5,.8,q[2]+uz*.5],[q[0]-ux*.5,.8,q[2]-uz*.5]].map(p=>[p[0]+nx*.005,p[1],p[2]+nz*.005]),[nx,0,nz],'#9C9C97');{const m=W3((s+e)/2,.4,0);mark('식기세척기',m[0],.9,m[2],nx,nz);stamp(m[0],m[2],ux,uz,(e-s)/2,.38)}});/* 식기세척기(앞 문판) */
 for(let k=0;k<2;k++)put(1.3,(s,e)=>{B(s,e,0,.8,0,2.0,SS,{top:SST});const q=W3((s+e)/2,.805,0);for(const t of [-.32,.32]){face(A.solid,[[q[0]+ux*(t-.3),.15,q[2]+uz*(t-.3)],[q[0]+ux*(t+.3),.15,q[2]+uz*(t+.3)],[q[0]+ux*(t+.3),1.9,q[2]+uz*(t+.3)],[q[0]+ux*(t-.3),1.9,q[2]+uz*(t-.3)]].map(p=>[p[0]+nx*.003,p[1],p[2]+nz*.003]),[nx,0,nz],'#B9B9B4');cylA(A.solid,[q[0]+ux*(t>0?t-.24:t+.24)+nx*.03,.9,q[2]+uz*(t>0?t-.24:t+.24)+nz*.03],[q[0]+ux*(t>0?t-.24:t+.24)+nx*.03,1.4,q[2]+uz*(t>0?t-.24:t+.24)+nz*.03],.012,4,'#2B2D30')}{const m=W3((s+e)/2,.4,0);if(!k)mark('주방냉장고',m[0],1.3,m[2],nx,nz);stamp(m[0],m[2],ux,uz,(e-s)/2,.4)}});/* 업소용 냉장고 2(양문 + 손잡이) */
 put(1.0,(s,e)=>{B(s,e,0,.8,0,1.6,'#B9B9B4',{top:'#C8C8C4'});for(const y of [.5,1.05]){const q=W3((s+e)/2,.805,0);face(A.solid,[[q[0]-ux*.42,y,q[2]-uz*.42],[q[0]+ux*.42,y,q[2]+uz*.42],[q[0]+ux*.42,y+.45,q[2]+uz*.42],[q[0]-ux*.42,y+.45,q[2]-uz*.42]].map(p=>[p[0]+nx*.004,p[1],p[2]+nz*.004]),[nx,0,nz],'#2B2D30')}{const m=W3((s+e)/2,.4,0);mark('오븐',m[0],1.0,m[2],nx,nz);stamp(m[0],m[2],ux,uz,(e-s)/2,.4)}});/* 컨벡션 오븐 2단(검은 유리문) */
 put(1.0,(s,e)=>{B(s,e,0,.75,0,1.7,'#C8C8C4',{top:'#D5D6D2'});for(let k=0;k<4;k++){const q=W3((s+e)/2,.755,0);face(A.solid,[[q[0]-ux*.4,.2+k*.37,q[2]-uz*.4],[q[0]+ux*.4,.2+k*.37,q[2]+uz*.4],[q[0]+ux*.4,.2+k*.37+.02,q[2]+uz*.4],[q[0]-ux*.4,.2+k*.37+.02,q[2]-uz*.4]].map(p=>[p[0]+nx*.004,p[1],p[2]+nz*.004]),[nx,0,nz],'#8E8A82')}{const m=W3((s+e)/2,.4,0);mark('취반기',m[0],1.0,m[2],nx,nz);stamp(m[0],m[2],ux,uz,(e-s)/2,.38)}});/* 밥 찜기(4단 문 줄) */
 put(1.5,(s,e)=>{for(const y of [.15,.6,1.05,1.5])B(s,e,0,.5,y,.03,'#9C9C97');for(const t of [s+.03,e-.03])B(t-.02,t+.02,.02,.48,0,1.6,'#8E8A82');for(let k=0;k<5;k++){const q=W3(s+.2+k*.27,.25,0);H.cyl(q[0],q[2],.1,.63,.16,['#B9B9B4','#E8E3DA','#C9574A'][k%3],{seg:6,blk:false})}{const m=W3((s+e)/2,.25,0);stamp(m[0],m[2],ux,uz,(e-s)/2,.25);mark('주방선반',m[0],1.0,m[2],nx,nz)}});/* 스테인리스 선반 4단 + 통 */
 // 가운데 섬 작업대(첫 벽 앞 1.2 m 통로 뒤)
 wi=0;[sdC,[a,b]]=walls[0];al=sdC==='n'||sdC==='s';ii=sdC==='n'||sdC==='w'?1:-1;ww=sdC==='n'?z0:sdC==='s'?z1:sdC==='w'?x0:x1;ux=al?1:0;uz=al?0:1;nx=al?0:ii;nz=al?ii:0;end=b-.2;
 {const d0=.8+1.2,d1=d0+.9,U0=a+.6,U1=Math.min(end-.6,a+.6+4.0);if(U1-U0>1.5&&d1+1.2+.8+1.2<(al?Ln:W)){B(U0,U1,d0,d1,0,.88,'#B9B9B4',{top:SST});B(U0+.05,U1-.05,d0+.05,d1-.05,.18,.02,'#8E8A82');for(let k=0;k<3;k++){const q=W3(U0+.5+k*.9,(d0+d1)/2,0);cylA(A.solid,[q[0],.89,q[2]],[q[0],.99,q[2]],.15,8,k%2?'#9C9C97':'#C8C8C4',true)}const p=W3((U0+U1)/2,(d0+d1)/2,0);stamp(p[0],p[2],ux,uz,(U1-U0)/2,.45);if(!OBJS['주방작업대'])mark('주방작업대',p[0],1.0,p[2],0,1)}}}

// ---------- 10차 · B1-26 전용. 방 안 Z 38~42의 남동쪽 부속실을 바닥부터 비운다.
// 6인석 36개, 남북으로 긴 배식대 한 개. 위치 기록은 각 부품을 실제로 만들 때 채운다.
const r10={};
function canteenKitchen(H,o,doors){const PG=o.r&&o.r.p&&o.r.p[0];if(!PG||!H.pip)return false;const pip=(x,z)=>H.pip(PG,x,z);
 let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of PG[0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
 if(x1-x0<30||z1-z0<16)return false;const dW=doors.filter(d=>d.p[0]<(x0+x1)/2);if(!dW.length)return false;
 const {A,F,PAL,obox,box,cylA,face,plate,mark,OBJS,stamp}=H;const SS='#C8C8C4',SST='#D5D6D2',SSD='#9C9C97',BK='#2B2D30';
 const KX=x1-10.30,SX=KX-.75;/* 양여닫이 주방문 앞은 부속실 외면(350.4)에서 1.30 m 비운다. */
 const SA=25.45,SB=37.45,SM=(SA+SB)/2;
 Object.assign(r10,{counter:{x:[SX,KX],z:[SA,SB],length:SB-SA,front:[-1,0]},queues:[],trays:[],water:[],tables:[],chairs:[],cook:[],kitchenX:KX});
 // 원래 방의 북서쪽 사선과 새 부속실의 경계 안으로만 식당 바닥을 자른다.
 const dining=PG[0].map(([x,z])=>[Math.min(x,KX),z]);
 r10.dining=dining;
 H.paintPoly([dining],.016,'#D6CFC2',A.solid);
 const grout=(x,z,L,v)=>H.paintQ(x,z,v?0:1,v?1:0,L,.018,.018,'#C4BCAE',A.solid);
 for(let x=x0+1.2;x<KX-.1;x+=1.2){
  const zA=x<327.64?25.23-(x-x0)*.75:z0,zB=x>=343&&x<=350.2?38:z1;
  grout(x,(zA+zB)/2,zB-zA,true);
 }
 for(let z=z0+1.2;z<z1-.1;z+=1.2){
  const a=z<25.23?x0+(25.23-z)/.75:x0,b=z>38?343:KX;
  grout((a+b)/2,z,b-a,false);
  if(z>38)grout((350.2+KX)/2,z,KX-350.2,false)
 }
 zoneFloor(H,'kitchen',[KX,z0,x1,z1]);
 // 주방의 서쪽 경계를 등지는 12 m 상판. 두 줄이 각각 양끝의 식판·수저부터 가운데 정수기까지 이동한다.
 serveLine(H,KX,SA,0,1,-1,0,SB-SA,{noCart:1,station:true});
 mark('배식대',KX-.4,1.0,SM,-1,0);
 {const q=[KX-.03,SM];plate(A.solid,q[0]-.62,2.3,q[1],-1,0,3.2,.55,.03,'#2B2A28');plate(A.glow,q[0]-.65,2.3,q[1],-1,0,3.0,.45,.006,'#2B3440');for(const t of [-1,1])cylA(A.solid,[q[0]-.62,2.58,q[1]+t*1.4],[q[0]-.62,F.h,q[1]+t*1.4],.008,4,PAL.steel)}/* 매단 메뉴판(배식대 가운데 위, 줄 2개) */
 // 낮은 칸막이(흰 판 + 스테인리스 윗테) — 배식대 북쪽·남쪽 경계, 직원 문 자리만 빔
 const DA=z1-3.4,DB=DA+1.6;/* 직원 문(남쪽 끝, 피난계단 부속실 옆 직원 통로로 들어옴) */
 for(const [p0,p1] of [[z0,SA],[SB,DA],[DB,z1]]){if(p1-p0<.2)continue;const c=(p0+p1)/2;obox(KX,c,0,1,p1-p0,.1,0,1.06,'#E8E4DC',{top:SST});obox(KX,c,0,1,p1-p0,.16,1.06,.04,SS,{blk:false,top:SST})}
 {for(const t of [-1,1]){const zz=t<0?DA+.05:DB-.05,L=.74;obox(KX+.02,zz-t*L/2,0,1,L,.04,.3,.95,'#D5D6D2',{blk:false,top:SST});cylA(A.solid,[KX+.02,0,zz],[KX+.02,1.3,zz],.025,6,PAL.steel)}/* 반 높이 여닫이 두 짝(카페 문) + 경첩 기둥 */
  plate(A.solid,KX-.07,1.05,DA-.12,-1,0,.18,.12,.004,'#2B2A28');mark('주방문',KX,1.0,(DA+DB)/2,-1,0)}
 // 같은 상판 위에 놓인 식판과 수저통. 두 끝에서 순서가 대칭이다.
 const tray=(entry,dir)=>{
   const xc=KX-.34,zc=entry+dir*.35;
   for(let k=0;k<8;k++)box(xc-.21,zc-.24,xc+.21,zc+.24,.90+k*.023,.020,k%2?'#8E8A82':'#BEB7AB',{blk:false,top:SST});
   for(let i=0;i<3;i++){
    const u=xc+(i-1)*.133,v=entry+dir*.74;
    H.cyl(u,v,.054,.90,.14,['#9C9C97','#B9B9B4','#9C9C97'][i],{seg:6,blk:false,top:'#5B5F64'});
    cylA(A.solid,[u,1.04,v],[u,1.15,v],.034,5,'#D8D4CC')
   }
   const w=entry+dir*.923;
   box(xc-.215,w-.067,xc+.215,w+.067,.90,.08,'#6a5241',{blk:false,top:'#B7936F'});
   if(!OBJS['수저물'])mark('수저물',xc,1.0,zc,-1,0);
   r10.trays.push([xc,zc])
 };
 tray(SA,1);tray(SB,-1);
 // 남북 대기 띠와 식당 쪽 바닥. 공용 부품에 줄선을 연결하고 타일 위에 0.72 m 칸을 그린다.
 const FD=G.DEPT_FOOD||require('./dept_food.js'),bx=SX-1.49;
 for(const dir of [1,-1]){
   const head=SM-dir*1.05,tail=head-dir*4.32;
   const pts=Array.from({length:4},(_,i)=>[bx,head+(tail-head)*i/3]);
   FD.PARTS.queueLane(H,pts,[1,0],{w:1.49,open0:1});
   const center=bx+.77;
   const paint=(x,z,dx,dz,L,w,c)=>H.paintQ(x,z,dx,dz,L,w,.025,c,A.solid);
   for(const u of [-.53,.53])paint(center+u,(tail+head)/2,0,1,4.32,.033,'#FFFAEF');
   for(let j=0;j<=6;j++){
     const v=tail+dir*j*.72;
     paint(center,v,1,0,1.05,j?.031:.065,j?'#FFFAEF':'#A5814E')
   }
   for(const sign of [-1,1])paint(center+sign*.118,tail+dir*.34,-sign*.8,dir*.6,.30,.066,'#8C6132');
   r10.queues.push({entry:[center,tail],exit:[center,head],direction:[0,dir],cells:6,width:1.49})
 }
 // ② 식판 반납대(식당 출입문 바로 옆 북쪽 벽 — 먹고 나가는 길에 반납): 스테인리스 반납대 + 식판 꽂는 칸 + 잔반·수저 구멍, 뒤 벽 위 반납 안내판
 {const RA=327.95,RB=RA+2.0,c=[(RA+RB)/2,z0+.38];if(pip(RA,z0+.4)&&pip(RB,z0+.4)){obox(c[0],c[1],1,0,RB-RA,.72,0,.9,'#B9B9B4',{top:SST});
   face(A.solid,[[RA+.08,.12,c[1]+.361],[RB-.75,.12,c[1]+.361],[RB-.75,.8,c[1]+.361],[RA+.08,.8,c[1]+.361]],[0,0,1],'#3A3C40');for(let k=0;k<4;k++)box(RA+.1,c[1]-.3,RB-.77,c[1]+.33,.18+k*.16,.015,'#8E8A82',{blk:false});/* 식판 꽂는 칸(어두운 속 + 선반 4) */
   for(let k=0;k<3;k++){const xx=RB-.62+k*.25;H.cyl(xx,c[1],.1,.9,.006,'#1F2124',{seg:10,blk:false});}/* 잔반·수저·휴지 구멍 */
   box(RA,z0+.02,RB,z0+.06,.9,.5,'#C8C8C4',{blk:false});/* 뒤 물막이 판 */stamp(c[0],c[1],1,0,(RB-RA)/2,.36);mark('식판반납대',c[0],.8,c[1],0,1);r10.returns=c}}
 // 가운데에서 양쪽 모두 물을 받고 서쪽 식탁으로 빠진다.
 for(const s of [-1,1]){
   const x=KX-.27,z=SM+s*.35;
   obox(x,z,0,1,.42,.37,.90,.56,'#D9DAD5',{top:'#F0EEE7',blk:false});
   plate(A.solid,x-.186,1.15,z,-1,0,.29,.24,.004,'#35444C');
   H.cyl(x,z,.15,1.46,.26,'#bdd9e5',{seg:8,blk:false,top:'#DEE9ED'});
   H.cyl(x-.217,z,.032,1.17,.082,SS,{seg:4,blk:false});
   H.cyl(x,SM+s*.715,.115,.90,.18,'#EEEAE3',{seg:8,blk:false,top:'#D9D5CC'});
   if(s<0)mark('정수기',x,1.30,z,-1,0);
   r10.water.push([x,z])
 }
 // ④ R11. X로 긴 8인 식탁 28개. 4열 모두 같은 Z 시작점과 간격을 쓴다.
 // 상판 2.48×0.68 m, 의자를 넣은 깊이 1.14 m. 등 사이 1.2 m, 상판 끝 사이 1.52 m.
 for(let row=0;row<7;row++)for(let col=0;col<4;col++){
   const xc=328.50+col*4,zc=26.55+row*2.34;
   const id=r10.tables.length,wood='#795D47',base='#494642';
   const footprint=[xc-1.24,zc-.57,xc+1.24,zc+.57];
   for(const x of [xc-1.24,xc+1.24])for(const z of [zc-.57,zc+.57])
    if(!pip(x,z))throw Error('B1-26 식탁 경계 오류 '+id);
   obox(xc,zc,1,0,2.48,.68,.697,.048,'#AC9276',{blk:false,top:'#EEEAE2'});
   for(const s of [-1,1]){
     const x=xc+s*.62;
     obox(x,zc,1,0,.087,.22,0,.697,base,{blk:false,noTop:1});
     obox(x,zc,0,1,.825,.072,.334,.063,base,{blk:false});
   }
   for(const sign of [-1,1]){
     const z=zc+sign*.39;
     obox(xc,z,1,0,2.13,.065,.397,.032,base,{blk:false});
     for(const i of [-1.5,-.5,.5,1.5]){
       const x=xc+i*.62;
       obox(x,z,1,0,.444,.36,.429,.043,'#684D3B',{blk:false,top:'#93735A'});
       obox(x,zc+sign*.551,1,0,.444,.038,.472,.358,wood,{blk:false,top:'#AA876A'});
       r10.chairs.push({id,x,z,face:[0,-sign]})
     }
   }
   stamp(xc,zc,1,0,1.24,.57);
   r10.tables.push({id,row,col,x:xc,z:zc,footprint})
 }
 st(o.id,'canteen',r10.chairs.length);
 mark('직원식탁',r10.tables[0].x,.8,r10.tables[0].z,0,1);
 // ⑤ 주방 — 동쪽 벽 조리 줄(서쪽 보고): 회전 국솥 3 · 회전 볶음솥 2 · 튀김기 · 4구 레인지 · 콤비 오븐 · 연속 밥솥 2, 위 긴 후드
 const E=x1,cookA=z0+2.6;let z=cookA;const nx=-1;
 const put=(len,fn)=>{if(z+len>z1-3.2)return false;fn(z,z+len);r10.cook.push({name:fn.name,x:E-.55,z:z+len/2});z+=len+.08;return true};
 const kettle=(a,b)=>{const c=[E-.55,(a+b)/2];for(const s of [-1,1])obox(E-.55,c[1]+s*.5,1,0,.9,.08,0,1.05,SSD,{blk:false});/* 양옆 받침 기둥 판 */cylA(A.solid,[c[0],.45,c[1]],[c[0],1.0,c[1]],.42,12,SS,true);cylA(A.solid,[c[0],1.0,c[1]],[c[0],1.04,c[1]],.45,12,SSD,true);cylA(A.solid,[c[0],1.041,c[1]],[c[0],1.045,c[1]],.4,12,'#E8C27A',true);/* 솥 + 테 + 국 */
  cylA(A.solid,[c[0],.8,c[1]-.5],[c[0],.8,c[1]-.58],.16,10,BK,true);cylA(A.solid,[c[0],.8,c[1]-.58],[c[0]-.2,.8,c[1]-.58],.015,4,BK);/* 기울이는 손바퀴 */cylA(A.solid,[c[0]-.42,.62,c[1]],[c[0]-.5,.58,c[1]],.035,6,SSD);/* 붓는 입 */
  box(E-.95,c[1]-.45,E-.15,c[1]+.45,0,.12,'#7A7D80',{blk:false});stamp(c[0],c[1],1,0,.5,.5);if(!OBJS['국솥'])mark('국솥',c[0],1.1,c[1],nx,0)};
 const tiltPan=(a,b)=>{const c=[E-.5,(a+b)/2],L=b-a;for(const s of [-1,1])obox(E-.5,c[1]+s*(L/2-.06),1,0,.8,.1,0,.95,SSD,{blk:false});obox(c[0],c[1],0,1,L-.3,.8,.55,.32,SS,{blk:false,top:'#5B5F64'});face(A.solid,[[c[0]-.36,.875,c[1]-L/2+.2],[c[0]+.36,.875,c[1]-L/2+.2],[c[0]+.36,.875,c[1]+L/2-.2],[c[0]-.36,.875,c[1]+L/2-.2]],[0,1,0],'#8E5A4A');/* 넓은 팬 + 볶음 */
  obox(c[0]+.05,c[1],0,1,L-.3,.06,.88,.5,SST,{blk:false});/* 세운 뚜껑 */cylA(A.solid,[c[0],.75,c[1]+L/2-.02],[c[0],.75,c[1]+L/2+.06],.14,10,BK,true);stamp(c[0],c[1],1,0,.45,L/2);if(!OBJS['볶음솥'])mark('볶음솥',c[0],1.0,c[1],nx,0)};
 const fryer=(a,b)=>{const c=[E-.45,(a+b)/2];obox(c[0],c[1],0,1,b-a,.8,0,.9,SS,{top:'#3A3C40'});for(const s of [-.14,.14]){box(c[0]-.3,c[1]+s-.11,c[0]+.1,c[1]+s+.11,.905,.004,'#C9A85A',{blk:false});cylA(A.solid,[c[0]-.3,1.0,c[1]+s],[c[0]-.5,1.05,c[1]+s],.012,4,BK)}/* 기름 칸 2 + 바구니 손잡이 */face(A.solid,[[c[0]-.405,.15,c[1]-.25],[c[0]-.405,.15,c[1]+.25],[c[0]-.405,.6,c[1]+.25],[c[0]-.405,.6,c[1]-.25]],[-1,0,0],SSD);if(!OBJS['튀김기'])mark('튀김기',c[0],1.0,c[1],nx,0)};
 const range4=(a,b)=>{const c=[E-.45,(a+b)/2];obox(c[0],c[1],0,1,b-a,.8,0,.85,'#B9B9B4',{top:BK});for(let k=0;k<4;k++){const q=[c[0]-.2+(k>1?.36:0)-.0,c[1]-.4+(k%2)*.8];face(A.solid,[[q[0]-.16,.856,q[1]-.16],[q[0]+.16,.856,q[1]-.16],[q[0]+.16,.856,q[1]+.16],[q[0]-.16,.856,q[1]+.16]],[0,1,0],'#1F2124');cylA(A.solid,[q[0],.856,q[1]],[q[0],.87,q[1]],.08,8,'#5B5F64',true)}
  for(let k=0;k<4;k++)cylA(A.solid,[c[0]-.4,.6,c[1]-.5+k*.33],[c[0]-.44,.6,c[1]-.5+k*.33],.03,6,BK);if(!OBJS['화구'])mark('화구',c[0],1.0,c[1],nx,0)};
 const oven=(a,b)=>{const c=[E-.45,(a+b)/2];obox(c[0],c[1],0,1,b-a,.85,0,1.8,SS,{top:SST});face(A.solid,[[c[0]-.43,.4,c[1]-.38],[c[0]-.43,.4,c[1]+.2],[c[0]-.43,1.5,c[1]+.2],[c[0]-.43,1.5,c[1]-.38]],[-1,0,0],'#2B2D30');face(A.glow,[[c[0]-.432,1.2,c[1]+.26],[c[0]-.432,1.2,c[1]+.44],[c[0]-.432,1.5,c[1]+.44],[c[0]-.432,1.5,c[1]+.26]],[-1,0,0],'#2B3440');cylA(A.solid,[c[0]-.45,.6,c[1]+.18],[c[0]-.45,1.3,c[1]+.18],.015,4,SSD);if(!OBJS['오븐'])mark('오븐',c[0],1.0,c[1],nx,0)};
 const rice=(a,b)=>{const c=[E-.45,(a+b)/2];obox(c[0],c[1],0,1,b-a,.8,0,1.7,'#C8C8C4',{top:SST});for(let k=0;k<3;k++){face(A.solid,[[c[0]-.405,.25+k*.48,c[1]-.42],[c[0]-.405,.25+k*.48,c[1]+.42],[c[0]-.405,.62+k*.48,c[1]+.42],[c[0]-.405,.62+k*.48,c[1]-.42]],[-1,0,0],'#B9B9B4');cylA(A.solid,[c[0]-.41,.55+k*.48,c[1]-.25],[c[0]-.41,.55+k*.48,c[1]+.25],.012,4,BK)}/* 서랍 3단(밥판) */if(!OBJS['취반기'])mark('취반기',c[0],1.0,c[1],nx,0)};
 for(let k=0;k<3;k++)put(1.05,kettle);for(let k=0;k<2;k++)put(1.3,tiltPan);put(.6,fryer);put(1.6,range4);put(1.0,oven);for(let k=0;k<2;k++)put(1.0,rice);
 {const a=cookA-.1,b=z;box(E-1.2,a,E,b,F.h-1.15,.55,'#B9B9B4',{blk:false,top:SST});for(let t=a+1.5;t<b;t+=3.0)cylA(A.solid,[E-.6,F.h-.6,t],[E-.6,F.h,t],.2,8,SSD)}/* 긴 후드 + 배기 덕트 */
 // ⑥ 남쪽 벽: 냉장고 4 + 냉동고 1(2문, 서→동) + 선반
 {let x=KX+1.4;for(let k=0;k<5;k++){if(x+1.3>E-1.3)break;const c=[x+.65,z1-.42];obox(c[0],c[1],1,0,1.3,.8,0,2.0,k===4?'#D5DCE0':SS,{top:SST});for(const t of [-.32,.32]){face(A.solid,[[c[0]+t-.3,.15,c[1]-.405],[c[0]+t+.3,.15,c[1]-.405],[c[0]+t+.3,1.9,c[1]-.405],[c[0]+t-.3,1.9,c[1]-.405]],[0,0,-1],'#B9B9B4');cylA(A.solid,[c[0]+t*.25,.9,c[1]-.44],[c[0]+t*.25,1.4,c[1]-.44],.012,4,BK)}
   face(A.glow,[[c[0]-.1,1.92,c[1]-.407],[c[0]+.1,1.92,c[1]-.407],[c[0]+.1,1.97,c[1]-.407],[c[0]-.1,1.97,c[1]-.407]],[0,0,-1],k===4?'#FFF8EE':'#7FC79A');/* 온도창 */if(k===0)mark('주방냉장고',c[0],1.3,c[1],0,-1);x+=1.35}
  if(x+1.0<=E-.2){const c=[x+.6,z1-.3];for(const y of [.15,.6,1.05,1.5])obox(c[0],c[1],1,0,1.2,.5,y,.03,SSD,{blk:false});for(const t of [-.58,.58])obox(c[0]+t,c[1],1,0,.04,.48,0,1.6,'#8E8A82',{blk:false});stamp(c[0],c[1],1,0,.6,.25);mark('주방선반',c[0],1.0,c[1],0,-1)}}
 // ⑦ 북쪽 세척실: 애벌 싱크(반납 창구 뒤) → 줄형 식기세척기(터널·커튼·들어가고 나오는 판) → 식판 소독고 · 전처리 싱크 2
 {const zn=z0+.42;let x=KX+.1;const sink=(xa,two)=>{const c=[xa+.7,zn];obox(c[0],c[1],1,0,1.4,.7,0,.85,'#B9B9B4',{top:SST});for(const k of two?[-.35,.35]:[0]){face(A.solid,[[c[0]+k-.27,.851,c[1]-.25],[c[0]+k+.27,.851,c[1]-.25],[c[0]+k+.27,.851,c[1]+.22],[c[0]+k-.27,.851,c[1]+.22]],[0,1,0],'#7D8288')}cylA(A.solid,[c[0],.85,c[1]-.3],[c[0],1.2,c[1]-.3],.015,5,PAL.steel);cylA(A.solid,[c[0],1.2,c[1]-.3],[c[0],1.2,c[1]-.05],.015,5,PAL.steel);return c};
  const c0=sink(x,false);mark('애벌싱크',c0[0],1.0,c0[1],0,1);x+=1.45;
  {const L=3.2,c=[x+L/2,zn];obox(c[0],c[1],1,0,.8,.75,0,.88,'#B9B9B4',{top:SST});obox(c[0],c[1],1,0,1.6,.8,0,1.55,SS,{top:SST});face(A.solid,[[c[0]-.5,.95,c[1]+.405],[c[0]+.5,.95,c[1]+.405],[c[0]+.5,1.4,c[1]+.405],[c[0]-.5,1.4,c[1]+.405]],[0,0,1],'#9C9C97');face(A.glow,[[c[0]+.55,1.3,c[1]+.406],[c[0]+.72,1.3,c[1]+.406],[c[0]+.72,1.42,c[1]+.406],[c[0]+.55,1.42,c[1]+.406]],[0,0,1],'#7FC79A');
   for(const s of [-1,1]){obox(c[0]+s*1.2,c[1],1,0,.8,.75,0,.88,'#B9B9B4',{top:SST});face(A.solid,[[c[0]+s*.805,.9,c[1]-.3],[c[0]+s*.805,.9,c[1]+.3],[c[0]+s*.805,1.35,c[1]+.3],[c[0]+s*.805,1.35,c[1]-.3]],[s,0,0],'#6F7377')}/* 들어가는 판·나오는 판 + 커튼 */stamp(c[0],c[1],1,0,L/2,.4);mark('식기세척기',c[0],1.0,c[1],0,1);x+=L+.1}
  {const c=[x+.6,zn-.05];obox(c[0],c[1],1,0,1.2,.6,0,1.8,'#D5D6D2',{top:SST});for(const t of [-.29,.29])face(A.glassA,[[c[0]+t-.27,.3,c[1]+.302],[c[0]+t+.27,.3,c[1]+.302],[c[0]+t+.27,1.7,c[1]+.302],[c[0]+t-.27,1.7,c[1]+.302]],[0,0,1],'#9FB8C4');face(A.glow,[[c[0]-.5,1.72,c[1]+.303],[c[0]+.5,1.72,c[1]+.303],[c[0]+.5,1.76,c[1]+.303],[c[0]-.5,1.76,c[1]+.303]],[0,0,1],'#FFF8EE');mark('식판소독고',c[0],1.2,c[1],0,1);x+=1.3}
  for(let k=0;k<2&&x+1.45<=E-.2;k++){sink(x,true);if(!k)mark('개수대',x+.7,1.0,zn,0,1);x+=1.5}}
 // ⑧ 긴 평행 섬은 두 개 모두 뺀다. 대신 동서 방향 전처리 작업대 하나와 세로형 보온고.
 {
   const x=356.15,z=31.20;
   obox(x,z,1,0,3.05,1.25,.85,.055,'#949A9B',{top:'#DADCD8',blk:false});
   obox(x,z,1,0,2.81,1.03,.18,.045,SSD,{blk:false});
   for(const sx of [-1,1])for(const sz of [-1,1])obox(x+sx*1.36,z+sz*.47,1,0,.06,.06,0,.85,SSD,{blk:false,noTop:1});
   obox(x-.67,z,1,0,.90,.65,.905,.045,'#86674C',{blk:false,top:'#B79770'});
   H.cyl(x+.67,z,.32,.905,.18,SS,{seg:10,top:'#7F8688',blk:false});
   stamp(x,z,1,0,1.525,.625);
   mark('주방작업대',x,.96,z,0,-1);r10.prep=[x,z];
 }
 {
   const x=355.4,z=35.65;
   obox(x,z,1,0,1.50,.86,0,1.84,SS,{top:SST});
   for(const t of [-1,1]){
     plate(A.solid,x+t*.362, .86,z-.432,0,-1,.67,1.48,.008,'#8D9394');
     plate(A.solid,x+t*.362, .86,z-.441,0,-1,.62,1.43,.008,'#B6BDBF');
     obox(x+t*.125,z-.478,1,0,.04,.06,.70,.46,BK,{blk:false})
   }
   plate(A.solid,x,1.709,z-.432,0,-1,1.36,.124,.008,BK);
   plate(A.glow,x-.47,1.71,z-.439,0,-1,.23,.066,.005,'#E2B76A');
   mark('보온고',x,1.1,z,0,-1);r10.warmer=[x,z];
 }
 STAT[o.id].lines=r10.queues.length;STAT[o.id].counterCount=1;STAT[o.id].cook={kettle:3,tiltPan:2,fryer:1,range:1,oven:1,rice:2};return true}
// ---------- 직원 화장실·앞 홀(광수 12/13 06:22 ㉘·06:27 ㉙·06:36 '직원 인원에 맞춰서 충분하게', 승인 평면_2026-12-13_B1직원문·화장실·식당.md) ----------
// 칸·세면대·거울·소변기 = 손님 화장실 공통 틀(dept_build wcFix, 80점) 그대로 — 칸 수 상한(nS)·소변기 수(uri)만 줌. 문 밖 벽에 남녀 그림판(실제 크기).
const WCN={'직원 화장실(여자, 서)':{nS:3},'직원 화장실(남자, 서)':{nS:3,uri:1},'직원 화장실(여자, 동)':{nS:7},'직원 화장실(남자, 동)':{nS:5,uri:3}};
function staffWC(H,k){const o=H.o;const PG=o.r&&o.r.p&&o.r.p[0];if(!PG)return true;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of PG[0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
 const ds=(H.DOORS||[]).filter(d=>(d.a===o.id||d.b===o.id)&&!d.skip);
 if(k==='wcs_hall'){/* 앞 홀: 남쪽 벽(식당 쪽)에 청소 싱크(바닥형 스테인리스) + 도구함 — 문 세 곳 앞은 비움 */const {A,obox,box,cylA,mark,stamp,PAL}=H;const zw=z1-.05;
  const ok=(cx,hw)=>H.pip(PG,cx-hw-.3,zw-.6)&&H.pip(PG,cx+hw+.3,zw-.6)&&ds.every(d=>Math.hypot(Math.max(Math.abs(d.p[0]-cx)-hw,0),zw-d.p[1])>2.0);
  {const c=[x1-1.6,zw-.3];if(ok(c[0],.45)){obox(c[0],c[1],1,0,.9,.6,0,.45,'#B9B9B4',{top:'#C8C8C4'});box(c[0]-.38,c[1]-.22,c[0]+.38,c[1]+.22,.451,.004,'#7D8288',{blk:false});cylA(A.solid,[c[0],.6,zw-.04],[c[0],.95,zw-.04],.015,5,PAL.steel);cylA(A.solid,[c[0],.95,zw-.04],[c[0],.95,zw-.2],.015,5,PAL.steel);stamp(c[0],c[1],1,0,.45,.3);mark('청소싱크',c[0],.6,c[1],0,-1)}}
  {const c=[x1-2.75,zw-.45];if(ok(c[0],.45)){obox(c[0],c[1],1,0,.9,.5,0,1.9,'#C9C3B8',{top:'#BDB5A9'});for(const t of [-1,1])H.face(A.solid,[[c[0]+t*.01,.1,c[1]-.252],[c[0]+t*.43,.1,c[1]-.252],[c[0]+t*.43,1.8,c[1]-.252],[c[0]+t*.01,1.8,c[1]-.252]],[0,0,-1],'#B8B0A3');for(const t of [-.08,.08])cylA(A.solid,[c[0]+t,.9,c[1]-.27],[c[0]+t,1.15,c[1]-.27],.012,4,PAL.champ);stamp(c[0],c[1],1,0,.45,.25);mark('청소도구함',c[0],1.0,c[1],0,-1)}}
  return true}
 H.paintPoly(PG,.012,'#CFC8BC');/* 화장실 바닥 = 손님 화장실과 같은 그리지 돌(M2) */const S=WCN[o.n]||{};H.wcFix({id:o.id,n:o.n,q:{p:o.r.p},nS:S.nS,uri:S.uri},[x0,z0,x1,z1]);
 const man=/남자/.test(o.n);for(const d of ds){const other=d.a===o.id?d.b:d.a;const p=d.p;/* 문이 붙은 벽 = 방 경계 중 문과 가까운 면 → 밖 방향 */
  const dW=Math.abs(p[0]-x0),dE=Math.abs(p[0]-x1),dN=Math.abs(p[1]-z0),dS=Math.abs(p[1]-z1),m=Math.min(dW,dE,dN,dS);const [nx,nz]=m===dW?[-1,0]:m===dE?[1,0]:m===dN?[0,-1]:[0,1];
  const tx=-nz,tz=nx,off=(d.w||1.4)/2+.45;let sx=p[0]+tx*off,sz=p[1]+tz*off;if(!H.pip(PG,sx-nx*.3,sz-nz*.3)){sx=p[0]-tx*off;sz=p[1]-tz*off}
  H.plate(H.A.solid,sx+nx*.012,1.55,sz+nz*.012,nx,nz,.3,.3,.02,'#2B2A28');H.LABELS.push({t:man?'@man':'@woman',x:sx+nx*.03,z:sz+nz*.03,y:1.55,h:.26,kind:'wall',nx,nz,fg:'#ffffff',g:0,small:1})}/* 문 옆 남녀 그림판(30 cm) */
 (STAT[o.id]||(STAT[o.id]={}) ).wc=S.nS||0;return true}
// 합친 방(2안 B1-18 '탈의·휴게', B1-24 '건물 전체 — 탈의·휴게·샤워', B1-26 '식당·주방'): 긴 축으로 구역을 나눔(사이 1.8 m 길), 구역마다 상한(삼각형 예산 — 팀장 12/12 직원 시설 6,000 이하)
function plan(n){if(/식당/.test(n)&&/주방/.test(n))return [['canteen',.74,{seats:240}],['kitchen',.26,{}]];/* 직원 수 1,320명(12/12 조사): 식당 230석·휴게 150석·사물함 1,320칸 */
 if(/^직원 탈의실\(/.test(n))return [['locker',1,{lockerM:125}]];/* 2안: 남·여 탈의실 따로 방(사물함 길이 상한은 옛 합친 방과 같게) */
 if(/^직원 휴게실/.test(n))return [['lounge',1,{sofaN:999,wallSofa:1}]];/* 휴게실: 소파 묶음 남는 자리 끝까지(상한 없음) */
 if(/샤워/.test(n))return [['shower',1,{wash:/세면|세탁/.test(n)}]];
 if(/탈의/.test(n)&&/휴게/.test(n))return [['locker',.6,{lockerM:95,benchN:4}],['lounge',.4,{seats:60}]];
 const k=kindOf(n);return k?[[k,1,{}]]:null}
// ---------- 샤워실·세면실(2안, 광수 12/13 10:57): 탈의실 맨 안쪽 문 달린 벽 너머 ----------
// 벽 틀: side(n·s·w·e) 벽의 t(벽 따라)·d(안쪽 거리) → [x,z], u = 벽 따라 방향, n = 안쪽
function wallFr(R,side){const [x0,z0,x1,z1]=R;const al=side==='n'||side==='s',inn=side==='n'||side==='w'?1:-1,wl=side==='n'?z0:side==='s'?z1:side==='w'?x0:x1;
 return {side,al,a:al?x0:z0,b:al?x1:z1,at:(t,d)=>al?[t,wl+inn*d]:[wl+inn*d,t],u:al?[1,0]:[0,1],n:al?[0,inn]:[inn,0]}}
const OPP={n:'s',s:'n',w:'e',e:'w'};
function entryDoor(o,doors){/* 들어오는 문 = 맞은편 방 번호가 가장 작은 문(탈의실 B1-24·B1-38 → 샤워실 → 세면실 차례) */const num=d=>+(String(d.a===o.id?d.b:d.a).split('-')[1]||999);return doors.slice().sort((p,q)=>num(p)-num(q))[0]}
function doorSide(R,d){const [x0,z0,x1,z1]=R,q=d.p;return [['w',Math.abs(q[0]-x0)],['e',Math.abs(q[0]-x1)],['n',Math.abs(q[1]-z0)],['s',Math.abs(q[1]-z1)]].sort((a,b)=>a[1]-b[1])[0][0]}
// 샤워 한 칸(폭 1.2): 벽 쪽 샤워 1.3 m(타일 벽·샤워기·수전·배수구·바닥 타일) + 앞 옷 벗는 칸 1.0 m(접이 의자·옷걸이) + 맨 앞 문(칸막이 문짝·손잡이·사용 표시), 사이 = 샤워 커튼. 칸막이 2.1 m
const SH_W=1.2,SH_D=1.3,CH_D=1.0;
function showerUnit(H,fr,t,k){const {A,obox,face,cylA,plate}=H;const ux=fr.u[0],uz=fr.u[1],nx=fr.n[0],nz=fr.n[1];const P=(tt,d)=>fr.at(tt,d);const D=SH_D+CH_D,tm=t+SH_W/2;
 {const c=P(tm,SH_D/2);obox(c[0],c[1],ux,uz,SH_W-.04,SH_D,0,.03,'#AEB8BC',{blk:false,top:'#B6C0C4'})}/* 샤워 바닥(미끄럼 방지 타일, 3 cm 턱) */
 for(let y=.3;y<2.1;y+=.3)plate(A.solid,...(()=>{const c=P(tm,.012);return [c[0],y,c[1]]})(),nx,nz,SH_W-.06,.012,.004,'#B9C0C3');{const c=P(tm,.008);plate(A.solid,c[0],1.05,c[1],nx,nz,SH_W-.04,2.1,.006,'#E6ECEE')}/* 뒤 벽 타일 + 줄눈 */
 {const h0=P(tm,.06),h1=P(tm,.3);cylA(A.solid,[h0[0],2.0,h0[1]],[h1[0],2.0,h1[1]],.015,4,'#C8C8C4');cylA(A.solid,[h1[0],2.0,h1[1]],[h1[0],1.95,h1[1]],.08,8,'#B9B9B4',true);/* 샤워기 팔·머리 */
  const m0=P(tm,.02),m1=P(tm,.09);cylA(A.solid,[m0[0],1.1,m0[1]],[m1[0],1.1,m1[1]],.04,6,'#C8C8C4',true);cylA(A.solid,[m0[0],1.1,m0[1]],[m0[0],2.0,m0[1]],.013,4,'#C8C8C4');/* 수전 + 세운 관 */
  const s0=P(t+.25,.02),s1=P(t+.25,.12);cylA(A.solid,[s0[0],1.25,s0[1]],[s1[0],1.25,s1[1]],.05,4,'#E8E3DA',true)}/* 비누 선반 */
 {const d=P(tm,SH_D/2);face(A.solid,[[d[0]-.07,.034,d[1]-.07],[d[0]+.07,.034,d[1]-.07],[d[0]+.07,.034,d[1]+.07],[d[0]-.07,.034,d[1]+.07]],[0,1,0],'#6E7378')}/* 배수구 */
 {const c=P(tm,SH_D);plate(A.solid,c[0],1.08,c[1],nx,nz,SH_W-.16,1.7,.01,k%2?'#E8E4DA':'#D9E3E6');cylA(A.solid,[...(()=>{const a=P(t+.06,SH_D);return [a[0],1.96,a[1]]})()],[...(()=>{const a=P(t+SH_W-.06,SH_D);return [a[0],1.96,a[1]]})()],.012,4,'#C8C8C4')}/* 샤워 커튼 + 봉 */
 {const c=P(t+.12,SH_D+CH_D/2);obox(c[0],c[1],nx,nz,.5,.24,.45,.04,'#8A6A50',{blk:false});const h=P(t+SH_W-.08,SH_D+.3);for(const y of [1.55,1.7])cylA(A.solid,[h[0],y,h[1]],[h[0]-ux*.08,y,h[1]-uz*.08],.012,4,'#9C9C97')}/* 접이 의자 + 옷걸이 2 */
 {const f=SH_D+CH_D;for(const [a,b] of [[t+.02,t+.22],[t+SH_W-.22,t+SH_W-.02]]){const c=P((a+b)/2,f);obox(c[0],c[1],ux,uz,b-a,.04,.12,1.98,'#CBD2D4',{blk:false})}/* 문 양옆 기둥판 */
  const c=P(tm,f);obox(c[0],c[1],ux,uz,SH_W-.46,.035,.15,1.85,k%2?'#B9C6CB':'#C4CFD3',{blk:false});const g=P(tm,f+.03);plate(A.solid,g[0],2.04,g[1],nx,nz,SH_W-.04,.12,.02,'#9FAAB0');/* 문짝(바닥 15 cm 띄움) + 위 띠 */
  const hd=P(t+SH_W-.32,f+.035);cylA(A.solid,[hd[0],1.0,hd[1]],[hd[0]+nx*.05,1.0,hd[1]+nz*.05],.018,4,'#9C9C97');plate(A.solid,hd[0],1.1,hd[1],nx,nz,.05,.03,.006,k%3?'#5FA36A':'#C9574A')}}/* 손잡이 + 사용 표시(초록·빨강) */
function shPart(H,fr,t){const {obox}=H;const c=fr.at(t,(SH_D+CH_D)/2);obox(c[0],c[1],fr.n[0],fr.n[1],SH_D+CH_D,.04,0,2.1,'#D8DCDD',{blk:false,top:'#C9D0D2'})}/* 칸막이(벽에서 문 줄까지, 2.1 m) */
function sinkCounter(H,fr,t0,L,n){const {A,obox,cyl,cylA,plate}=H;const ux=fr.u[0],uz=fr.u[1],nx=fr.n[0],nz=fr.n[1];const c=fr.at(t0+L/2,.3);
 obox(c[0],c[1],ux,uz,L,.6,0,.82,'#C9BFB0',{top:'#E8E3DA'});for(let k=0;k<n;k++){const t=t0+L*(k+.5)/n;const q=fr.at(t,.32);cyl(q[0],q[1],.19,.83,.05,'#F4F1EA',{seg:10,blk:false});const f=fr.at(t,.06);cylA(A.solid,[f[0],.85,f[1]],[f[0],1.02,f[1]],.014,4,'#C8C8C4');const f2=fr.at(t,.16);cylA(A.solid,[f[0],1.02,f[1]],[f2[0],1.0,f2[1]],.012,4,'#C8C8C4')}/* 세면 볼 + 수전 */
 const m=fr.at(t0+L/2,.008);plate(A.solid,m[0],1.5,m[1],nx,nz,L-.1,.9,.01,'#C9AE7C');const g=fr.at(t0+L/2,.016);plate(A.solid,g[0],1.5,g[1],nx,nz,L-.16,.84,.006,'#DCE5E8');/* 거울(금색 테) */
 const dp=fr.at(t0+L+.25,.06);plate(A.solid,dp[0],1.3,dp[1],nx,nz,.26,.36,.06,'#E8E3DA')}/* 종이 타월함 */
function washerStack(H,fr,t){const {A,obox,cylA,plate}=H;const ux=fr.u[0],uz=fr.u[1],nx=fr.n[0],nz=fr.n[1];const c=fr.at(t+.3,.34);/* 드럼 세탁기(아래) + 건조기(위) 한 기둥 0.6 × 0.68 */
 for(const [y,cl] of [[0,'#F2F2F0'],[.86,'#E9EAE8']]){obox(c[0],c[1],ux,uz,.6,.68,y+.01,.84,cl,{blk:false,top:'#DCDDDA'});const f=fr.at(t+.3,.682);const fo=fr.at(t+.3,.7);cylA(A.solid,[f[0],y+.42,f[1]],[fo[0],y+.42,fo[1]],.2,12,'#3A3C40',true);const fi=fr.at(t+.3,.705);cylA(A.solid,[fo[0],y+.42,fo[1]],[fi[0],y+.42,fi[1]],.15,12,'#8FA2AC',true);
  const pn=fr.at(t+.3,.683);plate(A.solid,pn[0],y+.76,pn[1],nx,nz,.5,.1,.004,'#C8CACB');const lp=fr.at(t+.45,.686);plate(A.glow,lp[0],y+.76,lp[1],nx,nz,.1,.04,.004,'#7FC79A')}/* 둥근 문(검은 테 + 유리) · 조작판 · 표시등 */
 H.stamp(c[0],c[1],ux,uz,.3,.34)}
function showerRoom(H,o,R,doors){const {mark,OBJS,obox,stamp}=H;const dIn=entryDoor(o,doors);const sIn=dIn?doorSide(R,dIn):'w';
 /* 샤워 줄 벽 = 들어오는 문 맞은편 벽(가장 안쪽) */const side=OPP[sIn],fr=wallFr(R,side);const L=4*SH_W;let t0;
 t0=o.wash?fr.a+.25:(fr.a+fr.b)/2-L/2;
 for(let k=0;k<4;k++)showerUnit(H,fr,t0+k*SH_W,k);for(let k=0;k<=4;k++)shPart(H,fr,t0+k*SH_W);
 {const c=fr.at(t0+L/2,(SH_D+CH_D)/2);stamp(c[0],c[1],fr.u[0],fr.u[1],L/2+.03,(SH_D+CH_D)/2);if(!OBJS['샤워부스'])mark('샤워부스',c[0],1.3,c[1],fr.n[0],fr.n[1])}st(o.id,'shower',4);
 if(o.wash){/* 여자: 같은 방 — 샤워 줄 옆(같은 벽) 세탁기 3기둥 · 다른 끝 벽 = 세면대 */const tw=t0+L+1.6;for(let k=0;k<3&&tw+(k+1)*.66<=fr.b-.3;k++)washerStack(H,fr,tw+k*.66);if(!OBJS['세탁기']){const c=fr.at(tw+.3,.4);mark('세탁기',c[0],1.0,c[1],fr.n[0],fr.n[1])}
  const eSide=fr.al?'e':'s',fe=wallFr(R,eSide);const Ls=Math.min(3.2,fe.b-fe.a-1.6);if(Ls>1.5){sinkCounter(H,fe,(fe.a+fe.b)/2-Ls/2,Ls,3);if(!OBJS['세면대']){const c=fe.at((fe.a+fe.b)/2,.35);mark('세면대',c[0],1.0,c[1],fe.n[0],fe.n[1])}}}
 /* 샤워 뒤 앉아 쉬는 벤치(들어오는 문 쪽 벽, 문 앞 피함) */{const fb=wallFr(R,sIn);for(const [a,b] of wallSegs(R,sIn,doors,1.6,1.0)){const len=Math.min(2.4,b-a-.2);const c=fb.at(a+.1+len/2,.25);lockerBench(H,c[0],c[1],fb.u[0],fb.u[1],len);break}}}
function washRoom(H,o,R,doors){const {mark,OBJS}=H;const dIn=entryDoor(o,doors);const sIn=dIn?doorSide(R,dIn):'s';/* 세면대 = 들어오는 문 맞은편 벽, 세탁기 = 옆 벽 */
 const fs=wallFr(R,OPP[sIn]);const Ls=Math.min(3.6,fs.b-fs.a-1.0);sinkCounter(H,fs,(fs.a+fs.b)/2-Ls/2,Ls,4);if(!OBJS['세면대']){const c=fs.at((fs.a+fs.b)/2,.35);mark('세면대',c[0],1.0,c[1],fs.n[0],fs.n[1])}
 const sd=sIn==='n'||sIn==='s'?'e':'s';const fw=wallFr(R,sd);const segs=wallSegs(R,sd,doors,1.4,.6).map(([a,b])=>[Math.max(a,fw.a+.7),Math.min(b,fw.b-.7)]).filter(([a,b])=>b-a>=1.32);let n=0;
 for(const [a,b] of segs)for(let t=a;t+.62<=b&&n<3;t+=.66){washerStack(H,fw,t);n++}if(n&&!OBJS['세탁기']){const c=fw.at(segs[0][0]+.3,.4);mark('세탁기',c[0],1.0,c[1],fw.n[0],fw.n[1])}}
// 전실(문 안 가림벽, 광수 12/13 10:57 2안): 뒤 복도 문 안쪽 2.45 m에 천장까지 가림벽 — 닫힌 끝 = 가까운 방 벽(휴게실 벽), 열린 끝 = 문에서 2.4 m 더 간 곳. 문 열어도 안이 안 보임
const VEST_D=2.45;
function vestibule(H,o,R,doors){const d=doors.find(d=>d.a==='B1-13'||d.b==='B1-13');if(!d)return null;const side=doorSide(R,d),fr=wallFr(R,side);const t=fr.al?d.p[0]:d.p[1];
 const nearA=Math.abs(t-fr.a)<Math.abs(t-fr.b);const tc=nearA?fr.a:fr.b,to=nearA?t+d.w/2+2.4:t-d.w/2-2.4;const lo=Math.min(tc,to),hi=Math.max(tc,to);
 const c=fr.at((lo+hi)/2,VEST_D);H.obox(c[0],c[1],fr.u[0],fr.u[1],hi-lo,.12,0,2.7,'#E4E0D8',{top:'#D8D2C6'});/* 가림벽(화장실 벽 높이 2.7 m) */
 {const f=fr.at((lo+hi)/2,VEST_D+.062);H.plate(H.A.solid,f[0],.05,f[1],fr.n[0],fr.n[1],hi-lo,.1,.01,'#5B5F64')}/* 걸레받이 */
 if(!H.OBJS['전실가림벽'])H.mark('전실가림벽',c[0],1.6,c[1],fr.n[0],fr.n[1]);
 return {side,R2:side==='w'?[R[0]+VEST_D,R[1],R[2],R[3]]:side==='e'?[R[0],R[1],R[2]-VEST_D,R[3]]:side==='n'?[R[0],R[1]+VEST_D,R[2],R[3]]:[R[0],R[1],R[2],R[3]-VEST_D]}}
const FN={shower:showerRoom,wash:washRoom,locker:lockerRoom,lounge:loungeRoom,canteen:canteenRoom,kitchen:kitchenRoom};
function room(H,o,R,doors){if(!R)return false;H=Object.assign({},H,{o});STAT[o.id]={locker:0,lounge:0,canteen:0,shower:0};const pl=plan(o.n||'');if(!pl)return false;doors=(doors||[]).filter(d=>!d.skip);
 if(/식당/.test(o.n||'')&&/주방/.test(o.n||'')&&canteenKitchen(H,o,doors))return true;/* 12/13 직원 수에 맞춘 식당·주방(방 모양 그대로) */
 /* 방 모양이 꺾여 가장 큰 네모(R) 밖에 남는 땅(예 B1-24 북쪽 15×16 m)도 채움: 다각형 꼭짓점 중 R 밖으로 3 m 넘게 나간 쪽 → 그 꼭짓점 범위 네모(벽에서 0.5 m 안) = 사물함 구역 하나 더 */
 const bendFake=[];{const poly=o.r&&o.r.p&&o.r.p[0]&&o.r.p[0][0];if(poly&&/^직원 탈의실\(여자/.test(o.n||'')){const [x0,z0,x1,z1]=R;for(const [side,test,ax] of [['n',q=>q[1]<z0-3,1],['s',q=>q[1]>z1+3,1],['w',q=>q[0]<x0-3,0],['e',q=>q[0]>x1+3,0]]){const vs=poly.filter(test);if(vs.length<2)continue;
  const us=vs.map(q=>ax?q[0]:q[1]),ws=vs.map(q=>ax?q[1]:q[0]);const ua=Math.min(...us)+.5,ub=Math.max(...us)-.5,wa=side==='n'||side==='w'?Math.min(...ws)+.5:(ax?z1:x1)+.3,wb=side==='n'||side==='w'?(ax?z0:x0)-.3:Math.max(...ws)-.5;
  if(ub-ua<6||wb-wa<6)continue;const R2=ax?[ua,wa,ub,wb]:[wa,ua,wb,ub];/* 큰 네모 ↔ 꺾인 끝 사이 트인 경계: 양쪽 다 벽 사물함을 안 붙임(전엔 두 줄이 경계를 막아 꺾인 끝·샤워실 문이 갇혔음) */const mid=(ua+ub)/2,wl=side==='n'||side==='w'?wb:wa,wR=side==='n'?z0:side==='s'?z1:side==='w'?x0:x1,P2=v=>ax?[mid,v]:[v,mid];bendFake.push({p:P2(wR),w:ub-ua+1,wallOnly:1});zoneFloor(H,'locker',R2);lockerRoom(H,Object.assign({},o,{lockerM:50,benchN:2}),R2,doors.concat([{p:P2(wl),w:ub-ua+1,wallOnly:1}]))}}}let fakeD=[];if(/^직원 탈의실\(/.test(o.n||'')){const v=vestibule(H,o,R,doors);if(v){zoneFloor(H,'locker',R);R=v.R2;const fr=wallFr(R,v.side);fakeD=[{p:fr.at((fr.a+fr.b)/2,0),w:fr.b-fr.a+4,wallOnly:1}]}}/* 전실 띠(가림벽 안쪽 2.45 m)는 비우고, 가림벽 면에는 사물함·화장대 안 붙임 */
 const [x0,z0,x1,z1]=R;const ax=x1-x0>=z1-z0,L0=ax?x0:z0,L=(ax?x1-x0:z1-z0)-1.8*(pl.length-1);let u=L0;
 const rects=pl.map(([k,f,opt])=>{const a=u,b=u+L*f;u=b+1.8;return {k,opt,R:ax?[a,z0,b,z1]:[x0,a,x1,b],lo:a===L0,hi:Math.abs(b-(ax?x1:z1))<.01}});
 rects.forEach((r,i)=>{const o2=Object.assign({},o,r.opt);if(r.k==='canteen'&&rects[i+1])o2.kitchenSide=ax?'e':'s';if(r.k==='kitchen'&&rects[i-1])o2.serveSide=ax?'w':'n';
  if(r.k==='lounge'&&!r.opt.n)o2.n='직원 휴게실';if(!fakeD.length)zoneFloor(H,r.k==='shower'||r.k==='wash'?'wet':r.k,r.R);FN[r.k](H,o2,r.R,r.k==='locker'?doors.concat(fakeD,bendFake):doors)});
 /* 구역 사이 칸막이: 남·여 탈의실 사이 = 높은 벽(2.3 m) + 문 자리, 그 밖 = 낮은 칸막이(1.1 m) — 칸막이마다 양 끝·가운데 1.8 m 트임(길 끊지 않음) */
 for(let i=0;i+1<rects.length;i++){const a_=rects[i],b_=rects[i+1];const ga=a_.opt&&a_.opt.g,gb=b_.opt&&b_.opt.g;const hi=!!(ga&&gb&&ga!==gb);const e=ax?a_.R[2]:a_.R[3];const pos=[e+.05,e+1.75];
  for(const w of pos){const s0=ax?z0:x0,s1=ax?z1:x1;const gaps=hi?[[s0,s0+1.9]]:[[s0,s0+1.9],[(s0+s1)/2-.9,(s0+s1)/2+.9],[s1-1.9,s1]];let segs=[[s0,s1]];for(const [g0,g1] of gaps)segs=segs.flatMap(([p,q])=>g1<=p||g0>=q?[[p,q]]:[[p,g0],[g1,q]].filter(([m,n])=>n-m>.3));
   for(const [p,q] of segs){const h=hi?2.3:1.1,c=hi?'#E4E0D8':'#C9BFB0';if(ax)H.box(w-.05,p,w+.05,q,0,h,c,{top:'#D8D2C6'});else H.box(p,w-.05,q,w+.05,0,h,c,{top:'#D8D2C6'})}
   if(hi){const g=gaps[0];if(ax)H.box(w-.06,g[0],w+.06,g[1],2.1,.2,'#B8B2A6',{blk:false});else H.box(g[0],w-.06,g[1],w+.06,2.1,.2,'#B8B2A6',{blk:false})}}}/* 문 자리 위 인방 */
 return true}
// 구역 바닥 색 판(판 하나 = 삼각형 2): 탈의실 밝은 비닐 · 휴게 카펫 · 식당 타일 · 주방 회색 미끄럼 방지(+ 줄눈 몇 줄)
function zoneFloor(H,k,R){const {A,face}=H;const [x0,z0,x1,z1]=R;const c={locker:'#E2DED4',lounge:'#8E8274',canteen:'#D6CFC2',kitchen:'#8C8F92',wet:'#C9D0D2'}[k];if(!c)return;face(A.solid,[[x0,.016,z0],[x1,.016,z0],[x1,.016,z1],[x0,.016,z1]],[0,1,0],c);
 if(k==='canteen'||k==='kitchen'||k==='wet'){const st=k==='canteen'?1.2:.6,lc=k==='canteen'?'#C4BCAE':k==='wet'?'#AEB6B9':'#7A7D80';let n=0;for(let x=x0+st;x<x1-.1&&n<14;x+=st,n++)face(A.solid,[[x-.01,.018,z0],[x+.01,.018,z0],[x+.01,.018,z1],[x-.01,.018,z1]],[0,1,0],lc);for(let z=z0+st;z<z1-.1&&n<28;z+=st,n++)face(A.solid,[[x0,.018,z-.01],[x1,.018,z-.01],[x1,.018,z+.01],[x0,.018,z+.01]],[0,1,0],lc)}
 if(k==='lounge'){face(A.solid,[[x0+.3,.019,z0+.3],[x1-.3,.019,z0+.3],[x1-.3,.019,z0+.36],[x0+.3,.019,z0+.36]],[0,1,0],'#B89B6A');face(A.solid,[[x0+.3,.019,z1-.36],[x1-.3,.019,z1-.36],[x1-.3,.019,z1-.3],[x0+.3,.019,z1-.3]],[0,1,0],'#B89B6A')}}/* 카펫 가장자리 금색 줄 */
// 가벼운 화분(통 + 잎 원뿔 2): 삼각형 약 40
function pot(H,x,z){const {A,cyl,cone,stamp}=H;cyl(x,z,.25,0,.5,'#3A3C40',{seg:6,blk:false,top:'#4A3A2D'});cone(A.solid,[x,.5,z],[x,1.45,z],.45,.04,6,'#5A7A52');stamp(x,z,1,0,.3,.3)}/* 통 + 잎 원뿔 1(삼각형 약 30) */
// 검사: 남녀 서로 지나가는 길 0(광수 12/13 10:57 2안) — 직원 탈의실·샤워·세면(남자/여자)·휴게실 칸끼리만 이어 걸어서(복도·다른 방 안 거침) 한 덩어리에 두 종류가 섞이면 X
function genderCheck(nav){const {W,H,code,reg,REG}=nav,N=W*H;const walk=c=>c===2||c===5||c===6||c===7||c===8;const name='남녀 탈의·샤워 서로 지나가는 길 0(휴게실도 따로)';
 const lab=o=>{if(!o||o.t!=='room')return null;const n=o.n||'';if(/^직원 (탈의실|샤워|세면)/.test(n))return /\(남자/.test(n)?'남':/\(여자/.test(n)?'여':null;return /^직원 휴게실/.test(n)?'휴게':null};
 const L=REG.map(lab);if(!L.some(x=>x==='남'||x==='여'))return {name,ok:true,detail:'남녀 나눈 직원 방 없음'};
 const id=new Int32Array(N),q=new Int32Array(N);const bad=[];let n=0;const seen={};
 for(let k=0;k<N;k++){if(id[k]||!walk(code[k])||!L[reg[k]])continue;n++;const kinds=new Set();let h=0,t=0;q[t++]=k;id[k]=n;while(h<t){const c=q[h++];kinds.add(L[reg[c]]);const i=c%W,j=(c/W)|0;for(const [a,b2] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b2;if(ni<0||nj<0||ni>=W||nj>=H)continue;const nk=nj*W+ni;if(!id[nk]&&walk(code[nk])&&L[reg[nk]]){id[nk]=n;q[t++]=nk}}}
  for(const x of kinds)seen[x]=(seen[x]||0)+1;if(kinds.size>1)bad.push([...kinds].join('+')+' 이어짐 @'+(nav.x0+(k%W+.5)*nav.cs).toFixed(1)+','+(nav.z0+(((k/W)|0)+.5)*nav.cs).toFixed(1))}
 return {name,ok:!bad.length,detail:bad.length?bad.slice(0,6).join(' / '):'덩어리 '+n+'개 모두 한 종류(남 '+(seen['남']||0)+'·여 '+(seen['여']||0)+'·휴게 '+(seen['휴게']||0)+')'}}
const API={r10,STAT,kindOf,room,genderCheck,canteenKitchen,staffWC,lockerBank,lockerBench,sofa,vending,wallTV,purifier,table4,serveLine};
G.DEPT_B1STAFF=API;if(typeof module!=='undefined')module.exports=API})(typeof window!=='undefined'?window:globalThis);
