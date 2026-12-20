// Preserve table dimensions and count. Seats have separate frames and a
// walnut back; the two wood bench supports carry five individual slats.
function outdoorSet(box){
  const metal='#60584e',wood='#a37148',sage='#879778';
  const parts=[box(1,.06,1,0,.74,0,'#f2efe8'),box(.12,.72,.12,0,.36,0,metal),
    box(.51,.045,.51,0,.025,0,metal),box(.992,.016,.992,0,.707,0,wood)];
  for(let i=0;i<4;i++){
    const chair=[box(.42,.07,.42,0,.42,.95,sage),box(.42,.18,.045,0,.719,1.135,wood)];
    for(const k of [-1,1]){
      chair.push(box(.032,.66,.035,k*.18,.33,1.123,metal));
      chair.push(box(.032,.4,.035,k*.18,.20,.777,metal))
    }
    for(const g of chair)parts.push(g.rotateY(i*Math.PI/2))
  }
  return mergeSimple(parts)
}
function outdoorBench(box){
  const planks=[];
  for(let i=0;i<5;i++)planks.push(box(.078,.063,1.80,(i-2)*.092,.455,0,i%2?'#ac8152':'#b58b5f'));
  for(const z of [.75,-.75]){
    planks.push(box(.4,.42,.10,0,.21,z,'#62615f'));
    planks.push(box(.435,.031,.134,0,.405,z,'#424549'))
  }
  return mergeSimple(planks)
}
function finishRoof(vc){
  // Physical fittings stay in the existing opaque vertex-colour batch.
  for(const [x,y] of D.lamps){
    rcyl(vc,x,y,.135,.154,.19,10,'#363b39');
    rcyl(vc,x,y,.33,.106,.035,10,'#c6ab78');
    rbox(vc,x+.35,y,6.042,.93,.32,.064,'#373b3d')
  }
  for(const p of D.prisms)if(p.m==='tbwall'){
    const pts=p.o;
    for(let j=0;j<pts.length;j++){
      const a=pts[j],b=pts[(j+1)%pts.length],x=(a[0]+b[0])*.5,y=(a[1]+b[1])*.5;
      if(Math.abs(a[1]-b[1])>.12||b[0]-a[0]<6)continue;
      const len=b[0]-a[0]-.08,z=p.z0+(p.z1-p.z0)*.834;
      rbox(vc,x,y-.24,z,len,.62,.085,'#7e9270','#899f7d');
      rbox(vc,x,y-.54,z-.128,len,.039,.15,'#7e9270','#92a780')
    }
  }
  const fan=(x,y,h,r)=>{
    for(let i=0;i<6;i++){
      const a=i*Math.PI/6,c=Math.cos(a)*r,d=Math.sin(a)*r;
      rbeam(vc,x+c,-y+d,x-c,-y-d,h,h+.016,.021,'#80888e')
    }
    rring(vc,x,y,h+.022,r*.94,r,24,'#969fa4');
    rring(vc,x,y,h+.022,r*.63,r*.656,24,'#677179')
  };
  for(const dy of [-2,2])fan(CT.x,CT.y+dy,RZ+CT.h+.312,1.49);
  for(const dx of [-2,0,2])for(const dy of [-2.2,2.2]){
    const x=AH.x+dx,y=AH.y+dy,h=RZ+AH.h+.134;
    fan(x,y,h,.58);rcyl(vc,x,y,h,.114,.072,10,'#4b535a','#7e8992')
  }
  drain24(vc)
}
// E24 · 빗물 배수(docs/dept/배수설계/중정_배수설계.md, 광수 12/19 19:52 "외형 최대한 안 해치고 유려하게"):
// 지붕 = 곡면 윗면에 묻힌 가로 홈통 G1~G5(등고선 위, 두 팔) + 남쪽 상자홈통 G0 + 어깨 안쪽 숨은 물막이 턱 10 cm + 옥상 루프드레인 4.
// 중정 = 홈 배수구 4줄(TW·TE·TN·TS) + 바닥배수구 2 + 넘침 배수구 4(턱 5 cm). (카페 차양 빗물 체인은 카페가 commons 쪽이라 빠짐)
// 모두 윗면에 2~3 cm 얹는 얇은 판 — 바깥 실루엣(둥근 어깨 선) 그대로.
function drain24(vc){
  const band=poly=>{const n=nrm2(poly.map(p=>[p[0],p[1]]));return n.map(v=>[-v[0],-v[1]])};
  const up=h=>window.ANS17.up(h);
  const lift=H=>Math.max(0,Math.min((ROOF_TOP-H)/2,(H-LV[16])*.2));
  const C=hex=>LC(hex);
  const quad=(A,B,Cc,Dd,col)=>{/* 위로 향하는 네모(감기 자동) */
    const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=Dd[0]-A[0],vy=Dd[1]-A[1],vz=Dd[2]-A[2];
    let n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];const l=Math.hypot(...n);if(!(l>1e-6))return;n=n.map(v=>v/l);
    let P=[A,B,Cc,A,Cc,Dd];if(n[1]<0){P=[A,Cc,B,A,Dd,Cc];n=n.map(v=>-v)}
    const c=C(col);for(const p of P){vc.p.push(p[0],p[1],p[2]);vc.n.push(...n);vc.c.push(c.r,c.g,c.b)}};
  const wallq=(A,B,h0,h1,nx,nz,col)=>{/* 세운 네모 */
    const c=C(col),P=[[A[0],h0,A[2]],[B[0],h0,B[2]],[B[0],h1,B[2]],[A[0],h0,A[2]],[B[0],h1,B[2]],[A[0],h1,A[2]]];
    for(const p of P){vc.p.push(...p);vc.n.push(nx,0,nz);vc.c.push(c.r,c.g,c.b)}};
  const W=(x,y,h)=>[x,h,-y];
  const st={gutters:0,curb_m:0,g0_m:0,drains:0,trench_m:0,overflow:0,chains:0};
  // 1) 가로 홈통: 고리 바깥선·안쪽선이 같은 높이(hc)를 지나는 점 → 띠 윗면을 가로지르는 30 cm 홈(앞턱·튐막이 금속 테)
  const cross=(poly,hc)=>{const r=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if((a[2]-hc)*(b[2]-hc)<0||(a[2]===hc&&b[2]!==hc)){const t=(hc-a[2])/(b[2]-a[2]);r.push({i,t,x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,tx:b[0]-a[0],ty:b[1]-a[1],th:b[2]-a[2]})}}return r};
  const bO=band(D.outer),bI=band(D.inner);
  const onTop=(c,bb,R)=>{const n0=bb[c.i],n1=bb[(c.i+1)%bb.length],nx=n0[0]+(n1[0]-n0[0])*c.t,ny=n0[1]+(n1[1]-n0[1])*c.t,l=Math.hypot(nx,ny)||1,L=Math.hypot(c.tx,c.ty)||1;
    return {x:c.x+nx/l*R,y:c.y+ny/l*R,ux:c.tx/L,uy:c.ty/L,sl:c.th/L}};
  for(const hc of [38.9,47.3,55.7,64.1,72.5]){
    const co=cross(D.outer,hc),ci=cross(D.inner,hc);
    for(const side of [-1,1]){
      const o=co.filter(c=>Math.sign(c.x-40)===side)[0],i=ci.filter(c=>Math.sign(c.x-40)===side)[0];if(!o||!i)continue;
      const O=onTop(o,bO,RR+.05),I=onTop(i,bI,1.05),Z=up(hc)+lift(up(hc))+.022;
      const at=(p,s)=>W(p.x+p.ux*s,p.y+p.uy*s,Z+p.sl*s);
      /* J24(광수 19:52 "외형 안 해치고 유려하게"): 금속 테·격자 대신 지붕과 같은 색 입술 + 가운데 6 cm 그림자 틈만 — 멀리서는 지붕 곡면에 묻힘 */
      quad(at(O,-.11),at(I,-.11),at(I,.11),at(O,.11),'#DDD4C3');quad([...at(O,-.03)].map((v,q)=>q===1?v+.003:v),[...at(I,-.03)].map((v,q)=>q===1?v+.003:v),[...at(I,.03)].map((v,q)=>q===1?v+.003:v),[...at(O,.03)].map((v,q)=>q===1?v+.003:v),'#5A544B');
      const L=Math.hypot(I.x-O.x,I.y-O.y);if(!(L>1&&L<30))continue;st.gutter_m=(st.gutter_m||0)+L;
      st.gutters++}}
  // 2) 숨은 물막이 턱(높이 10 cm, 둥근 어깨 꼭대기 바로 안쪽) + 남쪽 상자홈통 G0(바깥 어깨 안쪽 30 cm 홈, h < 38.9)
  const deckH=ROOF_TOP-ROOF_FT;
  for(const [poly,bb,R] of [[D.outer,bO,RR],[D.inner,bI,1.0]]){
    const n=poly.length;
    for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n];const ha=up(a[2]),hb=up(b[2]);if(ha+lift(ha)>=deckH||hb+lift(hb)>=deckH)continue;
      const A=[a[0]+bb[i][0]*(R+.04),a[1]+bb[i][1]*(R+.04)],B=[b[0]+bb[(i+1)%n][0]*(R+.04),b[1]+bb[(i+1)%n][1]*(R+.04)];
      const za=ha+lift(ha),zb=hb+lift(hb),L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<.01)continue;
      const nx=bb[i][0],ny=bb[i][1];
      /* 턱: 얇은 세운 판 두 면 + 윗면 */
      const A3=W(A[0],A[1],za),B3=W(B[0],B[1],zb),A4=W(A[0]+nx*.06,A[1]+ny*.06,za),B4=W(B[0]+nx*.06,B[1]+ny*.06,zb);
      const c=C('#D6CCBA'),pts=[[A4,B4,za,zb]];
      for(const [P,Q] of [[A4,B4]]){const P0=[P[0],za,P[2]],Q0=[Q[0],zb,Q[2]],P1=[P[0],za+.1,P[2]],Q1=[Q[0],zb+.1,Q[2]];for(const p of [P0,Q0,Q1,P0,Q1,P1]){vc.p.push(...p);vc.n.push(nx,0,-ny);vc.c.push(c.r,c.g,c.b)}}
      quad([A3[0],za+.1,A3[2]],[B3[0],zb+.1,B3[2]],[B4[0],zb+.1,B4[2]],[A4[0],za+.1,A4[2]],'#DDD4C3');
      st.curb_m+=L;
      if(poly===D.outer&&Math.max(a[2],b[2])<38.9){/* G0 */const g=(p,d)=>W(p[0]+nx*d,p[1]+ny*d,0);
        const a0=g(A,.21),b0=g(B,.21),a1=g(A,.27),b1=g(B,.27);quad([a0[0],za+.02,a0[2]],[b0[0],zb+.02,b0[2]],[b1[0],zb+.02,b1[2]],[a1[0],za+.02,a1[2]],'#5A544B');st.g0_m+=L}}}/* J24: 상자홈통도 6 cm 그림자 틈만(지붕 색 안에 묻힘) */
  // 3) 옥상 데크 루프드레인 D1~D4
  for(const [x,y] of [[14.5,69.5],[31,75.5],[49,75.5],[65.5,69.5]]){rring(vc,x,y,RZ+.012,.11,.17,16,'#8E9498');rring(vc,x,y,RZ+.014,0,.11,16,'#2F3336');st.drains++}
  // 4) 중정(+17.0) 홈 배수구·바닥배수구·넘침 배수구
  const F=17.008;
  const trench=(x0,y0,x1,y1)=>{const L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L,vx=-uy,vy=ux;
    for(const [w,col,dz] of [[.115,'#A9ADAF',0],[.075,'#2F3336',.002]]){const P=(s,t)=>W(x0+ux*s+vx*t,y0+uy*s+vy*t,F+dz);quad(P(0,-w),P(L,-w),P(L,w),P(0,w),col)}
    for(let s=.05;s<L;s+=.05){const P=(t)=>W(x0+ux*s+vx*t,y0+uy*s+vy*t,F+.004);const a=P(-.075),b=P(.075);quad([a[0]-ux*.008,a[1],a[2]+uy*.008],[a[0]+ux*.008,a[1],a[2]-uy*.008],[b[0]+ux*.008,b[1],b[2]-uy*.008],[b[0]-ux*.008,b[1],b[2]+uy*.008],'#8E9498')}
    st.trench_m+=L};
  trench(20.6,12,20.6,37.1);trench(20.6,37.6,20.6,59);trench(59.4,14,59.4,37.1);trench(59.4,37.6,59.4,59);trench(22.5,37.1,57.5,37.1);trench(24.5,13.0,55.5,13.0);
  for(const [x,y] of [[24.0,9.0],[55.5,8.8]]){rbox(vc,x,y,F-.002,.36,.36,.004,'#A9ADAF');rbox(vc,x,y,F,.3,.3,.004,'#2F3336');for(let k=-2;k<=2;k++)rbox(vc,x+k*.055,y,F+.002,.012,.28,.003,'#8E9498');st.drains++}
  for(const [x,y] of [[21.6,25],[21.6,50],[58.4,25],[58.4,50]]){rcyl(vc,x,y,F-.002,.2,.052,18,'#A9ADAF','#B7BCBF');rring(vc,x,y,F+.051,0,.15,18,'#2F3336');rring(vc,x,y,F+.052,.07,.085,18,'#8E9498');st.overflow++}
  const wq2=(A,B,h0,h1,nx,nz,col)=>{wallq(A,B,h0,h1,nx,nz,col);wallq(B,A,h0,h1,nx,nz,col)};/* 감기 방향 상관없이 바깥에서 보이게 */
  // 5) J24 · 빗물 수직관 겉모습: 수직관 12 중 중정 벽 속 8개(RL-W1~4·E1~4)는 벽 밑에 스테인리스 점검구(0.25×0.35 m)만 보임 — 관은 벽 속 PS
  const wallX=(y,side)=>{let best=null;const P=D.inner;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]-y)*(b[1]-y)>0||a[1]===b[1])continue;const x=a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);if(Math.sign(x-40)===side)best=x}return best};
  for(const side of [-1,1])for(const y of [21,28,41,58]){const x=wallX(y,side);if(x==null)continue;const nx=-side,xx=x+nx*.012;
    wq2(W(xx,y-.125,0),W(xx,y+.125,0),F+.22,F+.57,nx,0,'#B9BEC1');const x2=x+nx*.016;wq2(W(x2,y-.105,0),W(x2,y+.105,0),F+.24,F+.55,nx,0,'#A5AAAD');
    for(const dz of [.27,.52])for(const dy of [-.08,.08])rcyl(vc,x2+nx*.002,y+dy,F+dz-.008,.009,.016,6,'#7E868B');st.cleanout=(st.cleanout||0)+1}
  // 6) J24 · 넘침 토출구(OF1~4 따로 관 → 1층 바깥벽, 물이 나오면 '막혔다' 신호): 바깥벽 서·동 y 33.5·56(문·쇼윈도 사이 빈 돌벽, 화면으로 확인), 높이 0.45 m 스테인리스 토구 + 밑 빗물받이 격자
  for(const [x0,nx] of [[4,-1],[76,1]])for(const y of [33.5,56]){const px=x0+nx*.06;rbox(vc,px+nx*.06,y,.37,.12,.16,.16,'#A9AEB1','#B7BCBF');
    wq2(W(x0+nx*.005,y-.16,0),W(x0+nx*.005,y+.16,0),.29,.61,nx,0,'#B9BEC1');wq2(W(px+nx*.121,y-.05,0),W(px+nx*.121,y+.05,0),.4,.5,nx,0,'#2E2C2A');
    rbox(vc,x0+nx*.3,y,.0,.5,.4,.012,'#8E9498','#5A5F63');st.overflow_out=(st.overflow_out||0)+1}
  window.drain24QA=st;
}
