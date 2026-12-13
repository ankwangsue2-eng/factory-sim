// 클로드 B5 — 장면 짓기(평면 자료 → 바닥·벽·기둥·유리·에스컬레이터·차·가구).
// 빛과 그림자는 짓는 순간 바닥·벽 색에 구워 넣음(실시간 그림자는 사람·차만).
(function(){
'use strict';
const K=window.B5K;
const S={};
// 보여 줄 범위(평면 좌표): 서 로비 + 앞 주차 구역
S.X0=262.1;S.Z0=-51;S.W=40;S.D=42;S.CX=S.X0+S.W/2;S.CZ=S.Z0+S.D/2;
S.H=4.5;S.CUT=3.6;   // 층 높이, 위에서 볼 때 벽 자르는 높이
const PARK=1,LOBBY=2,STAFF=3,SOLID=4;
const KIND={ev:1,stair:2,vest:3,wc:4,mech:5,shaft:6,store:7};
S.ZONE={PARK,LOBBY,STAFF,SOLID};

// 색(화면 값 그대로 — 톤매핑 없음)
const C={
  aisle:K.hex('#868d87'),stall:K.hex('#9c9f9a'),walk:K.hex('#6f9580'),white:K.hex('#e9ebe6'),yellow:K.hex('#d6b04a'),blue:K.hex('#3f6fae'),
  stone:K.hex('#d8c9b0'),border:K.hex('#8f7a66'),grout:K.hex('#bba98f'),staff:K.hex('#a4a29b'),
  poche:K.hex('#5b5650'),cap:K.hex('#a8a197'),cut:K.hex('#4a4744')
};

S.build=function(THREE,F,opt){
  opt=opt||{};const t0=(typeof performance!=='undefined'?performance:Date).now();
  const root=new THREE.Group(),hi=new THREE.Group();root.add(hi);
  const toW=(x,z)=>[x-S.CX,z-S.CZ];S.toW=toW;
  // ── 1. 격자 ──
  const g=K.Grid(S.X0,S.Z0,S.W,S.D,.1);S.grid=g;
  for(const r of F.rooms){const ring=r.p[0][0];const c=r.c;
    if(c==='lobby')g.fill(ring,LOBBY);else if(c==='staff')g.fill(ring,STAFF);else if(c==='parking')g.fill(ring,PARK);
    else if(r.n==='화물EV 홀')g.fill(ring,STAFF);else g.fill(ring,SOLID,KIND[c]||KIND.mech)}
  for(const co of F.cores)for(const p of co.parts){const ring=p.p[0][0];
    if(p.k==='hall'||p.k==='esc')g.fill(ring,LOBBY);else g.fill(ring,SOLID,KIND[p.k]||KIND.mech)}
  const inR=(x,z)=>x>S.X0-1&&x<S.X0+S.W+1&&z>S.Z0-1&&z<S.Z0+S.D+1;
  const cols=F.park.cols.filter(c=>c.some(p=>inR(p[0],p[1]))).map(c=>{const b=K.bbox(c);return [(b[0]+b[2])/2,(b[1]+b[3])/2,b[2]-b[0],b[3]-b[1]]});
  // 기둥 중복 제거
  const colU=[];for(const c of cols)if(!colU.some(d=>Math.abs(d[0]-c[0])<.05&&Math.abs(d[1]-c[1])<.05))colU.push(c);S.cols=colU;
  const inC=(x,z)=>x>S.X0+.3&&x<S.X0+S.W-.3&&z>S.Z0+.3&&z<S.Z0+S.D-.3;
  const stalls=F.park.stalls.filter(s=>{const b=K.bbox(s.p[0]);return inC((b[0]+b[2])/2,(b[1]+b[3])/2)}).map(s=>{const b=K.bbox(s.p[0]);return {b,t:s.t,cx:(b[0]+b[2])/2,cz:(b[1]+b[3])/2,w:b[2]-b[0],d:b[3]-b[1]}});
  S.stalls=stalls;
  const doors=F.doors.filter(d=>inR(d.p[0],d.p[1]));

  // ── 2. 세워 둔 차(굽기 전에 정해야 차 밑 그림자를 바닥에 구움) ──
  const rnd=K.rng(51);const parked=[];
  stalls.forEach((s,i)=>{if(s.cz>S.Z0+S.D-1.2)return;const keep=s.t==='장애인'?rnd()<.45:rnd()<.72;if(!keep)return;
    const along=s.w>s.d?'x':'z';// 칸의 긴 쪽
    const nose=s.cx<289.3?-1:1;// 기둥 줄 쪽으로 머리
    parked.push({x:s.cx+(along==='x'?nose*.15:0),z:s.cz,yaw:along==='x'?Math.PI/2*(nose>0?1:-1):0,len:s.t==='경차'?3.6:4.6,w:s.t==='경차'?1.6:1.86,col:i})});
  S.parked=parked;

  // ── 3. 가림(AO) 거리장 ──
  const occ=new Uint8Array(g.nx*g.nz);
  for(let j=0;j<g.nz;j++)for(let i=0;i<g.nx;i++){const k=j*g.nx+i,z=g.z[k];if(z===SOLID){occ[k]=1;continue}
    // 직원 통로 벽(얇은 벽) 둘레
    const r=g.at(i+1,j),l=g.at(i-1,j),u=g.at(i,j+1),d=g.at(i,j-1);
    for(const n of [r,l,u,d])if(n&&n!==z&&n!==SOLID&&(n===STAFF||z===STAFF))occ[k]=1}
  for(const c of colU){const i0=Math.floor((c[0]-c[2]/2-S.X0)/.1),i1=Math.floor((c[0]+c[2]/2-S.X0)/.1),j0=Math.floor((c[1]-c[3]/2-S.Z0)/.1),j1=Math.floor((c[1]+c[3]/2-S.Z0)/.1);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(i>=0&&j>=0&&i<g.nx&&j<g.nz)occ[j*g.nx+i]=1}
  const dist=K.distField(g.nx,g.nz,.1,k=>occ[k]===1);
  const ao=new Float32Array(g.nx*g.nz);
  for(let k=0;k<ao.length;k++){const d=dist[k];ao[k]=1-.42*Math.exp(-d/.42)-.10*Math.exp(-d/1.6)}
  // 차 밑 어둠
  for(const p of parked){const L=p.len/2+.35,Wd=p.w/2+.3;const ca=Math.cos(p.yaw),sa=Math.sin(p.yaw);
    const i0=Math.floor((p.x-3-S.X0)/.1),i1=Math.ceil((p.x+3-S.X0)/.1),j0=Math.floor((p.z-3-S.Z0)/.1),j1=Math.ceil((p.z+3-S.Z0)/.1);
    for(let j=Math.max(0,j0);j<=Math.min(g.nz-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(g.nx-1,i1);i++){const dx=g.cx(i)-p.x,dz=g.cz(j)-p.z;
      const u=dx*ca-dz*sa,v=dx*sa+dz*ca;// u 옆, v 앞뒤
      const ex=Math.max(Math.abs(u)-(Wd-.55),0)/.55,ez=Math.max(Math.abs(v)-(L-.55),0)/.55;const e=Math.min(1,Math.hypot(ex,ez));
      ao[j*g.nx+i]*=1-.62*(1-K.smooth(0,1,e))}}
  S.ao=ao;
  const dist2=K.distField(g.nx,g.nz,.1,k=>g.z[k]!==SOLID);

  // ── 4. 빛 굽기(0.25m 점) ──
  const LS=.25,LX=Math.round(S.W/LS)+1,LZ=Math.round(S.D/LS)+1;const Lg=new Float32Array(LX*LZ*3);
  const cool=[.95,.98,1.0],warm=[1.0,.85,.66],lights=[];
  const xMax=S.X0+S.W;
  // 주차장 줄조명: 통로 위 밝게, 주차 칸 머리 쪽 약하게 → 기둥 줄(289.3)은 어둡게
  for(const [x,I] of [[280.4,2.5],[298.4,2.5],[285.3,.95],[293.3,.95]])lights.push({t:'lz',x,z0:-47.2,z1:-2,h:4.25,I,c:cool,zones:{1:1,2:.32}});
  lights.push({t:'lx',z:-43.1,x0:277.2,x1:306,h:4.25,I:2.3,c:cool,zones:{1:1,2:.32}});
  lights.push({t:'lx',z:-49.4,x0:293,x1:306,h:4.25,I:1.1,c:cool,zones:{1:1}});
  lights.push({t:'lz',x:263.1,z0:-60,z1:0,h:3.0,I:.9,c:[.95,.97,1],zones:{3:1}});
  // 로비 다운라이트 2m 격자(로비 칸 안쪽만)
  const isLob=(x,z)=>g.zoneAt(x,z)===LOBBY;
  for(let x=S.X0+1;x<xMax;x+=2.0)for(let z=S.Z0+1;z<S.Z0+S.D;z+=2.0){
    if(isLob(x,z)&&isLob(x+.6,z)&&isLob(x-.6,z)&&isLob(x,z+.6)&&isLob(x,z-.6))lights.push({t:'p',x,z,h:4.3,I:1.55,c:warm,zones:{2:1,1:.75},glassOnly:true})}
  for(let j=0;j<LZ;j++)for(let i=0;i<LX;i++){const px=S.X0+i*LS,pz=S.Z0+j*LS;let zn=g.zoneAt(Math.min(px,xMax-.05),Math.min(pz,S.Z0+S.D-.05));
    const o=(j*LX+i)*3;let r=0,gg=0,b=0;
    const amb=zn===LOBBY?[.25,.21,.17]:zn===STAFF?[.17,.17,.17]:[.13,.15,.155];
    r+=amb[0];gg+=amb[1];b+=amb[2];
    for(const L of lights){let f=L.zones[zn];if(!f)continue;
      if(L.glassOnly&&zn===PARK&&!(px>276.9&&px<288&&pz>-47.8&&pz<-8))continue;
      if(zn===LOBBY&&L.t!=='p'&&px<271)continue;
      let E;if(L.t==='lz')E=K.lineE(Math.abs(px-L.x),L.h,L.z0-pz,L.z1-pz);else if(L.t==='lx')E=K.lineE(Math.abs(pz-L.z),L.h,L.x0-px,L.x1-px);else{const r2=(px-L.x)**2+(pz-L.z)**2;const c2=L.h*L.h/(r2+L.h*L.h);E=K.pointE(r2,L.h)*c2*c2*c2*2.1}
      E*=L.I*f;r+=E*L.c[0];gg+=E*L.c[1];b+=E*L.c[2]}
    // 로비 벽 쪽 은은한 빛(코브)
    if(zn===LOBBY){const d=dist[Math.min(g.nz-1,Math.floor((pz-S.Z0)/.1))*g.nx+Math.min(g.nx-1,Math.floor((px-S.X0)/.1))];const w=.18*Math.exp(-d/.9);r+=w;gg+=w*.85;b+=w*.62}
    Lg[o]=r;Lg[o+1]=gg;Lg[o+2]=b}
  const lightAt=(x,z)=>{const u=(x-S.X0)/LS,v=(z-S.Z0)/LS;return [K.sample(Lg,LX,LZ,u,v,0,3),K.sample(Lg,LX,LZ,u,v,1,3),K.sample(Lg,LX,LZ,u,v,2,3)]};
  const aoAt=(x,z)=>K.sample(ao,g.nx,g.nz,(x-S.X0)/.1-.5,(z-S.Z0)/.1-.5);
  S.lightAt=lightAt;S.aoAt=aoAt;S.zoneAt=(x,z)=>g.zoneAt(x,z);
  const tone=v=>v<.82?v:.82+.18*(1-Math.exp(-(v-.82)/.18));

  // ── 5. 바닥 그림(색) ──
  const TW=2048,TH=2048,SX=TW/S.W,SZ=TH/S.D;
  const cv=K.canvas(TW,TH),cx=cv.getContext('2d');
  const P=(x,z)=>[(x-S.X0)*SX,(z-S.Z0)*SZ];
  const rgb=c=>`rgb(${c[0]*255|0},${c[1]*255|0},${c[2]*255|0})`;
  const poly=(ring,col)=>{cx.fillStyle=rgb(col);cx.beginPath();ring.forEach((p,i)=>{const q=P(p[0],p[1]);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1])});cx.closePath();cx.fill()};
  const rect=(x0,z0,x1,z1,col)=>{const a=P(x0,z0),b=P(x1,z1);cx.fillStyle=rgb(col);cx.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1])};
  // 바탕: 셀 단위 구역 색
  const id=cx.createImageData(g.nx,g.nz);
  for(let k=0;k<g.nx*g.nz;k++){const z=g.z[k];const c=z===LOBBY?C.stone:z===STAFF?C.staff:z===SOLID?C.cut:C.aisle;id.data[k*4]=c[0]*255;id.data[k*4+1]=c[1]*255;id.data[k*4+2]=c[2]*255;id.data[k*4+3]=255}
  const small=K.canvas(g.nx,g.nz);small.getContext('2d').putImageData(id,0,0);cx.imageSmoothingEnabled=false;cx.drawImage(small,0,0,TW,TH);cx.imageSmoothingEnabled=true;
  // 로비 돌 타일(0.6m) + 테두리
  for(let x=S.X0;x<xMax;x+=.6)for(let z=S.Z0;z<S.Z0+S.D;z+=.6){if(g.zoneAt(x+.3,z+.3)!==LOBBY)continue;const n=((Math.floor(x/.6)*7+Math.floor(z/.6)*13)%5)/5;
    rect(x+.012,z+.012,x+.588,z+.588,K.mix(C.stone,K.hex('#e2d6c2'),n*.6));}
  cx.globalAlpha=1;
  // 로비 바닥 무늬: 입구 안쪽 둥근 무늬, 문→W2 홀 길 띠(어두운 돌)
  {const q=P(273.0,-36.5);for(const [r,c] of [[2.1,'#8f7a66'],[1.95,'#e4d8c4'],[1.35,'#a8917a'],[1.2,'#ddd0ba'],[.45,'#8f7a66']]){cx.fillStyle=c;cx.beginPath();cx.ellipse(q[0],q[1],r*SX,r*SZ,0,0,Math.PI*2);cx.fill()}
   cx.strokeStyle='#8f7a66';cx.lineWidth=.06*SX;for(let k=0;k<8;k++){const a=k*Math.PI/4;cx.beginPath();cx.moveTo(q[0]+Math.cos(a)*.5*SX,q[1]+Math.sin(a)*.5*SZ);cx.lineTo(q[0]+Math.cos(a)*1.2*SX,q[1]+Math.sin(a)*1.2*SZ);cx.stroke()}
   for(const [x0,z0,x1,z1] of [[274.4,-31,274.55,-34.3],[271.45,-31,271.6,-34.3],[271.45,-38.7,271.6,-44.6],[274.4,-38.7,274.55,-44.6]])rect(x0,z0,x1,z1,C.border)}
  // 로비 가장자리 띠(테두리 돌)
  for(let j=0;j<g.nz;j+=1)for(let i=0;i<g.nx;i+=1){const k=j*g.nx+i;if(g.z[k]!==LOBBY)continue;const d=dist[k];if(d>.18&&d<.42){const a=P(g.cx(i)-.05,g.cz(j)-.05);cx.fillStyle=rgb(C.border);cx.fillRect(a[0],a[1],SX*.1+1,SZ*.1+1)}}
  // 주차 칸: 회색 바탕 + 흰 줄(장애인은 파란 줄)
  for(const s of stalls){const b=s.b;rect(b[0],b[1],b[2],b[3],C.stall)}
  const line=(x0,z0,x1,z1,w,col)=>{const a=P(x0,z0),b=P(x1,z1);cx.strokeStyle=rgb(col);cx.lineWidth=w*SX;cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke()};
  for(const s of stalls){const b=s.b,col=s.t==='장애인'?C.blue:C.white,lw=.12;
    // 세 변(통로 쪽은 열림)
    const openW=s.cx<289.3,openE=!openW;if(s.w<s.d){line(b[0],b[1],b[0],b[3],lw,col);line(b[2],b[1],b[2],b[3],lw,col);line(b[0],s.cz<-47?b[3]:b[1],b[2],s.cz<-47?b[3]:b[1],lw,col);continue}
    line(b[0],b[1],b[2],b[1],lw,col);line(b[0],b[3],b[2],b[3],lw,col);line(openW?b[2]:b[0],b[1],openW?b[2]:b[0],b[3],lw,col);
    if(s.t==='장애인'){// 휠체어 표시
      const mx=s.cx+(openW?-.6:.6),mz=s.cz;cx.fillStyle=rgb(C.blue);const a=P(mx-.75,mz-.75);cx.fillRect(a[0],a[1],1.5*SX,1.5*SZ);
      cx.strokeStyle=rgb(C.white);cx.lineWidth=.09*SX;const q=P(mx,mz);cx.beginPath();cx.arc(q[0]+.08*SX,q[1]+.12*SZ,.34*SX,0,Math.PI*2);cx.stroke();
      cx.fillStyle=rgb(C.white);cx.beginPath();cx.arc(q[0]-.12*SX,q[1]-.5*SZ,.1*SX,0,Math.PI*2);cx.fill();cx.fillRect(q[0]-.17*SX,q[1]-.36*SZ,.1*SX,.42*SZ);cx.fillRect(q[0]-.17*SX,q[1]+.02*SZ,.5*SX,.09*SZ)}
    // 칸 번호
    cx.save();const tp=P(s.cx+(openW?1.9:-1.9),s.cz);cx.translate(tp[0],tp[1]);cx.rotate(openW?Math.PI/2:-Math.PI/2);cx.fillStyle=rgb(s.t==='장애인'?C.blue:C.white);cx.font=`bold ${Math.round(.42*SX)}px sans-serif`;cx.textAlign='center';cx.textBaseline='middle';
    cx.fillText((s.cx<289.3?'A':'B')+String(Math.round((s.cz+60)/2.83)).padStart(2,'0'),0,0);cx.restore()}
  // 경차 글자
  for(const s of stalls)if(s.t==='경차'){cx.save();const tp=P(s.cx,s.cz+.6);cx.translate(tp[0],tp[1]);cx.fillStyle=rgb(K.hex('#3b8a5a'));cx.font=`bold ${Math.round(.7*SX)}px sans-serif`;cx.textAlign='center';cx.fillText('경차',0,0);cx.restore()}
  // 보행자 길(유리 앞 녹색 띠) + 건널목
  const glassX=276.9;
  rect(glassX,-47.6,glassX+1.3,-9,C.walk);line(glassX+1.3,-47.6,glassX+1.3,-9,.1,C.white);
  for(let x=glassX+1.6;x<284;x+=.9)rect(x,-38.0,x+.5,-35.0,C.white);
  for(let x=278.4;x<283.2;x+=.9)rect(x,-46.9,x+.5,-45.0,C.white);
  // 한 방향 화살표
  const arrow=(x,z,dir)=>{cx.save();const q=P(x,z);cx.translate(q[0],q[1]);cx.rotate(dir);cx.fillStyle=rgb(C.white);cx.beginPath();
    const s=SX;cx.moveTo(0,1.6*s);cx.lineTo(.75*s,.4*s);cx.lineTo(.26*s,.4*s);cx.lineTo(.26*s,-1.6*s);cx.lineTo(-.26*s,-1.6*s);cx.lineTo(-.26*s,.4*s);cx.lineTo(-.75*s,.4*s);cx.closePath();cx.fill();cx.restore()};
  for(let z=-31;z<-10;z+=10)arrow(280.4,z,0);
  arrow(298.4,-26,0);arrow(298.4,-14,0);
  arrow(289,-43.1,Math.PI/2);arrow(300,-43.1,Math.PI/2);
  // 통로 가장자리 노란 선
  line(284,-38.9,301,-38.9,.1,C.yellow);
  // 큰 층 글자
  cx.save();let q=P(298.4,-33.5);cx.translate(q[0],q[1]);cx.rotate(Math.PI);cx.fillStyle='rgba(235,238,232,.92)';cx.font=`bold ${Math.round(2.6*SX)}px sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText('B5',0,0);cx.restore();
  // 직원 통로 노란 띠
  line(263.35,-51,263.35,-9,.08,C.yellow);
  // 오래 쓴 주차장 흔적: 칸 가운데 기름 얼룩, 통로 타이어 자국
  {const r2=K.rng(33);for(const s2 of stalls){for(let k=0;k<2;k++){const q=P(s2.cx+(r2()-.5)*.8,s2.cz+(r2()-.5)*1.2);const rr=(.25+r2()*.35)*SX;const gr=cx.createRadialGradient(q[0],q[1],0,q[0],q[1],rr);gr.addColorStop(0,'rgba(40,42,40,.22)');gr.addColorStop(1,'rgba(40,42,40,0)');cx.fillStyle=gr;cx.fillRect(q[0]-rr,q[1]-rr,rr*2,rr*2)}}
   cx.lineCap='round';for(let k=0;k<26;k++){const x=279.2+r2()*2.6,z0=-44+r2()*30;cx.strokeStyle=`rgba(45,48,46,${.04+r2()*.05})`;cx.lineWidth=(.18+r2()*.1)*SX;const a=P(x,z0),b=P(x+(r2()-.5)*.6,z0+4+r2()*8);cx.beginPath();cx.moveTo(a[0],a[1]);cx.quadraticCurveTo(a[0]+(r2()-.5)*20,(a[1]+b[1])/2,b[0],b[1]);cx.stroke()}
   // 배수 홈(유리 앞 보행 띠 옆)
   for(let z=-47;z<-9.5;z+=.25)rect(284.1,z,284.35,z+.12,K.hex('#4c524f'))}
  // ── 6. 바닥 합성: 색 × 빛 × 가림 + 줄조명 반사 ──
  const img=cx.getImageData(0,0,TW,TH).data;const out=new Uint8Array(TW*TH*4);
  const rn=K.rng(7);
  const stripsX=[280.4,298.4];
  for(let y=0;y<TH;y++){const pz=S.Z0+(y+.5)/SZ;const v=(pz-S.Z0)/LS,va=(pz-S.Z0)/.1-.5;
    for(let x=0;x<TW;x++){const px=S.X0+(x+.5)/SX;const u=(px-S.X0)/LS;const o=(y*TW+x)*4;
      const a=K.sample(ao,g.nx,g.nz,(px-S.X0)/.1-.5,va);
      const lr=K.sample(Lg,LX,LZ,u,v,0,3),lg=K.sample(Lg,LX,LZ,u,v,1,3),lb=K.sample(Lg,LX,LZ,u,v,2,3);
      let n=1+(rn()-.5)*.05;// 콘크리트 결
      let sp=0;const zn=g.zoneAt(px,pz);
      if(zn===PARK){for(const sx of stripsX)sp+=.13*Math.exp(-(((px-sx)/.55)**2));if(Math.abs(pz+43.1)<2)sp+=.11*Math.exp(-(((pz+43.1)/.55)**2))}
      else if(zn===LOBBY)sp=.035;
      out[o]=255*K.clamp(tone(img[o]/255*lr*a*n+sp*a),0,1);out[o+1]=255*K.clamp(tone(img[o+1]/255*lg*a*n+sp*a),0,1);out[o+2]=255*K.clamp(tone(img[o+2]/255*lb*a*n+sp*a*1.04),0,1);out[o+3]=255}}
  const ftex=new THREE.DataTexture(out,TW,TH,THREE.RGBAFormat);ftex.needsUpdate=true;ftex.magFilter=THREE.LinearFilter;ftex.minFilter=THREE.LinearMipmapLinearFilter;ftex.generateMipmaps=true;ftex.anisotropy=8;
  {const geo=new THREE.BufferGeometry();const[a0,b0]=toW(S.X0,S.Z0),[a1,b1]=toW(xMax,S.Z0+S.D);
    geo.setAttribute('position',new THREE.Float32BufferAttribute([a0,0,b0,a1,0,b0,a1,0,b1,a0,0,b1],3));geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));geo.setIndex([0,2,1,0,3,2]);
    const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:ftex}));m.name='floor';root.add(m);S.floorTex=ftex}
  // 받침 판(디오라마 자른 면)
  {const[a0,b0]=toW(S.X0,S.Z0);const slab=new THREE.Mesh(new THREE.BoxGeometry(S.W,.6,S.D),new THREE.MeshBasicMaterial({color:new THREE.Color(...C.cut)}));slab.position.set(a0+S.W/2,-.302,b0+S.D/2);root.add(slab)}

  // ── 7. 벽: 격자 경계 → 같은 종류끼리 이어 붙인 면 ──
  const WL={pos:[],col:[]},WH={pos:[],col:[]};
  const quad=(T,a,b,c,d,ca,cb,cc,cd)=>{T.pos.push(...a,...b,...c,...a,...c,...d);T.col.push(...ca,...cb,...cc,...ca,...cc,...cd)};
  const FIN={
    1:[[0,.12,K.hex('#55605a')],[.12,1.0,K.hex('#718a7e')],[1.0,1.1,K.hex('#c9a63f')],[1.1,9,K.hex('#c9cbc5')]],
    2:[[0,.1,K.hex('#5b4a3c')],[.1,2.85,K.hex('#dacbb3')],[2.85,2.95,K.hex('#9a7b5c')],[2.95,9,K.hex('#e7ded0')]],
    3:[[0,.15,K.hex('#7b776f')],[.15,9,K.hex('#bdbab2')]]};
  const wallL=(zn,y,L)=>{const h=y/S.H;let f;if(zn===LOBBY)f=(.86+.26*h*h)*(.74+.26*K.smooth(0,.5,y));else f=(.8+.34*h)*(.7+.3*K.smooth(0,.6,y));return K.scale(L,f)};
  // 면 하나: (x0,z0)-(x1,z1), 바깥 법선 n, 걷는 구역 zn 의 마감
  function face(x0,z0,x1,z1,nx,nz,zn,y0,y1){const len=Math.hypot(x1-x0,z1-z0),ns=Math.max(1,Math.ceil(len/1.0));
    const bands=zn?FIN[zn]:[[0,9,C.cut]];
    for(const T of [[WL,y0,Math.min(y1,S.CUT)],[WH,Math.max(y0,S.CUT),y1]]){const tg=T[0],ya=T[1],yb=T[2];if(yb<=ya)continue;
      for(const bd of bands){const a=Math.max(ya,bd[0]),b=Math.min(yb,bd[1]);if(b<=a)continue;
        for(let s=0;s<ns;s++){const t0=s/ns,t1=(s+1)/ns;const xa=x0+(x1-x0)*t0,za=z0+(z1-z0)*t0,xb=x0+(x1-x0)*t1,zb=z0+(z1-z0)*t1;
          const La=zn?lightAt(xa+nx*.3,za+nz*.3):[.62,.62,.62],Lb=zn?lightAt(xb+nx*.3,zb+nz*.3):[.62,.62,.62];
          const col=(L,y)=>K.mul(bd[2],zn?wallL(zn,y,L):L);
          const[wa,wza]=toW(xa,za),[wb,wzb]=toW(xb,zb);
          quad(tg,[wa,a,wza],[wa,b,wza],[wb,b,wzb],[wb,a,wzb],col(La,a),col(La,b),col(Lb,b),col(Lb,a))}}}}
  // 자른 윗면
  function top(x0,z0,x1,z1,y,T,col){const[a,b]=toW(x0,z0),[c,d]=toW(x1,z1);quad(T,[a,y,b],[a,y,d],[c,y,d],[c,y,b],col,col,col,col)}
  const glassRuns=[],thinRuns=[];
  const isWalk=z=>z===PARK||z===LOBBY||z===STAFF;
  // 세로 경계(x 일정)
  for(let i=0;i<=g.nx;i++){let run=null;const x=S.X0+i*.1;
    const flush=()=>{if(!run)return;const[a,b,j0,j1]=run;const z0=S.Z0+j0*.1,z1=S.Z0+j1*.1;emit(x,z0,x,z1,a,b,'v');run=null};
    for(let j=0;j<=g.nz;j++){const a=j<g.nz?g.at(i-1,j):-1,b=j<g.nz?g.at(i,j):-1;
      if(run&&run[0]===a&&run[1]===b&&j<g.nz){run[3]=j+1;continue}flush();if(j<g.nz&&a!==b)run=[a,b,j,j+1]}}
  for(let j=0;j<=g.nz;j++){let run=null;const z=S.Z0+j*.1;
    const flush=()=>{if(!run)return;const[a,b,i0,i1]=run;emit(S.X0+i0*.1,z,S.X0+i1*.1,z,a,b,'h');run=null};
    for(let i=0;i<=g.nx;i++){const a=i<g.nx?g.at(i,j-1):-1,b=i<g.nx?g.at(i,j):-1;
      if(run&&run[0]===a&&run[1]===b&&i<g.nx){run[3]=i+1;continue}flush();if(i<g.nx&&a!==b)run=[a,b,i,i+1]}}
  // a: 음(-) 쪽 칸, b: 양(+) 쪽 칸
  function emit(x0,z0,x1,z1,a,b,o){
    const nP=o==='v'?[1,0]:[0,1];
    if(a===SOLID&&isWalk(b))face(x0,z0,x1,z1,nP[0],nP[1],b,0,S.H);
    else if(b===SOLID&&isWalk(a))face(x1,z1,x0,z0,-nP[0],-nP[1],a,0,S.H);
    else if(a===SOLID&&b===0)face(x0,z0,x1,z1,nP[0],nP[1],0,0,S.CUT);
    else if(b===SOLID&&a===0)face(x1,z1,x0,z0,-nP[0],-nP[1],0,0,S.CUT);
    else if(isWalk(a)&&isWalk(b)){if((a===PARK&&b===LOBBY)||(a===LOBBY&&b===PARK))glassRuns.push([x0,z0,x1,z1,o]);else thinRuns.push([x0,z0,x1,z1,o,a,b])}}
  // 막힌 방 윗면: 가장자리 0.25m 진하게, 안쪽 밝은 회색(행 단위로 이어 붙임)
  const capK=k=>g.z[k]!==SOLID?0:dist2[k]<.25?1:2;
  for(let j=0;j<g.nz;j++){let i=0;while(i<g.nx){const c=capK(j*g.nx+i);if(!c){i++;continue}let e=i;while(e<g.nx&&capK(j*g.nx+e)===c)e++;
    top(S.X0+i*.1,S.Z0+j*.1,S.X0+e*.1,S.Z0+(j+1)*.1,S.CUT,WL,c===1?C.poche:C.cap);i=e}}
  // 문 자리 찾기
  const doorAt=(x0,z0,x1,z1,o)=>doors.filter(d=>o==='v'?Math.abs(d.p[0]-x0)<.12&&d.p[1]>Math.min(z0,z1)-d.w/2&&d.p[1]<Math.max(z0,z1)+d.w/2:Math.abs(d.p[1]-z0)<.12&&d.p[0]>Math.min(x0,x1)-d.w/2&&d.p[0]<Math.max(x0,x1)+d.w/2);
  // 얇은 벽(직원 통로 둘레): 양쪽 면 + 자른 윗면
  const T2=.09;
  for(const r of thinRuns){const[x0,z0,x1,z1,o,a,b]=r;const n=o==='v'?[1,0]:[0,1];
    face(x0+n[0]*T2,z0+n[1]*T2,x1+n[0]*T2,z1+n[1]*T2,n[0],n[1],b,0,S.H);face(x1-n[0]*T2,z1-n[1]*T2,x0-n[0]*T2,z0-n[1]*T2,-n[0],-n[1],a,0,S.H);
    top(Math.min(x0,x1)-(o==='v'?T2:0),Math.min(z0,z1)-(o==='h'?T2:0),Math.max(x0,x1)+(o==='v'?T2:0),Math.max(z0,z1)+(o==='h'?T2:0),S.CUT,WL,C.poche)}
  const mkMesh=(T,name)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(T.pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(T.col,3));
    const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true}));m.name=name;return m};

  // ── 8. 상자 소품(남산처럼 상자마다 색, 빛은 그 자리 값 곱함) ──
  const BX=K.Boxes(),BXH=K.Boxes(),BR=K.Boxes();// BR: 둥근 상자
  const lit=(col,x,z,k)=>{const L=lightAt(x,z);const a=aoAt(x,z);return K.scale(K.mul(col,L),(k||1)*(.55+.45*a))};
  const box=(T,px,y,pz,sx,sy,sz,col,ry,k)=>{const[wx,wz]=toW(px,pz);T.add(wx,y,wz,sx,sy,sz,lit(col,px,pz,k),ry)};
  // 기둥: 굽은 면 + 모서리 보호대 + 번호판
  colU.forEach((c,ci)=>{const[x,z,w,d]=c;const hw=w/2,hd=d/2;
    face(x+hw,z-hd,x+hw,z+hd,1,0,1,0,S.H);face(x-hw,z+hd,x-hw,z-hd,-1,0,1,0,S.H);face(x+hw,z+hd,x-hw,z+hd,0,1,1,0,S.H);face(x-hw,z-hd,x+hw,z-hd,0,-1,1,0,S.H);
    top(x-hw,z-hd,x+hw,z+hd,S.CUT,WL,C.poche);
    for(const sx of [-1,1])for(const sz of [-1,1])for(let k=0;k<5;k++)box(BX,x+sx*(hw+.012),.1+k*.2+.1,z+sz*(hd+.012),.06,.2,.06,k%2?K.hex('#2b2b2a'):K.hex('#e2b93b'));
    for(const sz of [-1,1]){box(BX,x,1.85,z+sz*(hd+.015),.44,.3,.02,K.hex('#2f6b4f'));box(BX,x,1.85,z+sz*(hd+.03),.3,.14,.01,K.hex('#eef0ea'),0,1.2)}});
  // 바퀴 멈춤턱
  for(const s of stalls){if(s.w>s.d){const bx=s.cx<289.3?s.b[0]+.85:s.b[2]-.85;for(const dz of [-.55,.55])box(BX,bx,.07,s.cz+dz,.16,.14,.62,K.hex('#c9c6bd'))}
    else{const bz=s.b[3]-.85;for(const dx of [-.5,.5])box(BX,s.cx+dx,.07,bz,.56,.14,.16,K.hex('#c9c6bd'))}}
  // 문짝(코어 쪽은 막힌 면 위, 직원 문은 양쪽)
  for(const d of doors){const[x,z]=d.p;const v=g.zoneAt(x-.15,z)!==g.zoneAt(x+.15,z);
    const za=v?g.zoneAt(x-.15,z):g.zoneAt(x,z-.15),zb=v?g.zoneAt(x+.15,z):g.zoneAt(x,z+.15);
    if(za===zb||za===PARK&&zb===LOBBY||za===LOBBY&&zb===PARK)continue;
    const sides=[];if(za===SOLID&&isWalk(zb))sides.push(1);else if(zb===SOLID&&isWalk(za))sides.push(-1);else if(isWalk(za)&&isWalk(zb))sides.push(1,-1);
    const kd=a=>{const n=d.a+' '+d.b;return /EV/.test(n)?'ev':/화장실/.test(n)?'wc':/계단|부속실/.test(n)?'st':'sf'};const k=kd();
    for(const s of sides){const off=(isWalk(za)&&isWalk(zb))?T2+.02:.025;const px=v?x+s*off:x,pz=v?z:z+s*off;const w=Math.min(d.w,k==='ev'?1.2:1.0);
      const sx=v?.04:w,sz=v?w:.04;
      if(k==='ev'){box(BX,px,1.15,pz,v?.05:w+.3,2.3,v?w+.3:.05,K.hex('#7c7f7c'));box(BX,v?px+s*.01:px,1.08,v?pz:pz+s*.01,sx,2.1,sz,K.hex('#b8bcba'),0,1.1);box(BX,v?px+s*.02:px,1.08,v?pz:pz+s*.02,v?.01:.02,2.1,v?.02:.01,K.hex('#6b6e6c'))}
      else if(k==='wc'){box(BX,px,1.1,pz,v?.05:d.w,2.2,v?d.w:.05,K.hex('#3a3632'))}
      else box(BX,px,1.05,pz,sx,2.1,sz,k==='st'?K.hex('#6e7d74'):K.hex('#8d8a82'))}}
  // 유리 앞면(로비↔주차): 멀리언, 가로대, 유리
  const GL={pos:[],col:[]};
  for(const r of glassRuns){const[x0,z0,x1,z1,o]=r;const L=Math.hypot(x1-x0,z1-z0);const dd=doorAt(x0,z0,x1,z1,o);
    const n=Math.max(1,Math.round(L/1.5));
    for(let s=0;s<=n;s++){const t=s/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;if(dd.some(d=>Math.hypot(d.p[0]-x,d.p[1]-z)<d.w/2-.05))continue;
      box(BX,x,S.CUT/2,z,o==='v'?.07:.05,S.CUT,o==='v'?.05:.07,K.hex('#8a7a66'));box(BXH,x,(S.CUT+S.H)/2,z,.07,S.H-S.CUT,.07,K.hex('#8a7a66'))}
    // 가로대 3줄(문 위는 위쪽만)
    for(const y of [.05,S.CUT-.04]){const segs=[[0,L]];for(const d of dd){const c=o==='v'?d.p[1]-Math.min(z0,z1):d.p[0]-Math.min(x0,x1);if(y<2.6)segs.splice(0,1,...segs.flatMap(sg=>[[sg[0],Math.min(sg[1],c-d.w/2)],[Math.max(sg[0],c+d.w/2),sg[1]]]).filter(sg=>sg[1]-sg[0]>.05))}
      for(const sg of segs){const m=(sg[0]+sg[1])/2,len=sg[1]-sg[0];const x=o==='v'?x0:Math.min(x0,x1)+m,z=o==='v'?Math.min(z0,z1)+m:z0;box(BX,x,y,z,o==='v'?.09:len,.09,o==='v'?len:.09,K.hex('#7a6b58'))}}
    // 유리판
    const segs=[[0,L]];for(const d of dd){const c=o==='v'?d.p[1]-Math.min(z0,z1):d.p[0]-Math.min(x0,x1);segs.splice(0,segs.length,...segs.flatMap(sg=>[[sg[0],Math.min(sg[1],c-d.w/2)],[Math.max(sg[0],c+d.w/2),sg[1]]]).filter(sg=>sg[1]-sg[0]>.05))}
    for(const sg of segs){const pa=o==='v'?[x0,Math.min(z0,z1)+sg[0]]:[Math.min(x0,x1)+sg[0],z0],pb=o==='v'?[x0,Math.min(z0,z1)+sg[1]]:[Math.min(x0,x1)+sg[1],z0];
      const[a,b]=toW(...pa),[c,d2]=toW(...pb);const gc=K.hex('#c9dcdc');quad(GL,[a,.1,b],[c,.1,d2],[c,S.CUT-.05,d2],[a,S.CUT-.05,b],gc,gc,gc,gc)}
    // 문 위 유리(2.7~CUT)
    for(const d of dd){const[a,b]=toW(d.p[0],d.p[1]-d.w/2),[c,e]=toW(d.p[0],d.p[1]+d.w/2);const gc=K.hex('#a9c3c6');quad(GL,[a,2.75,b],[c,2.75,e],[c,S.CUT-.05,e],[a,S.CUT-.05,b],gc,gc,gc,gc);
      // 문 앞 매트(안쪽)·볼라드(바깥)
      box(BX,d.p[0]-1.0,.012,d.p[1],1.6,.02,d.w-.2,K.hex('#4b4038'));
      for(const dz of [-d.w/2-.45,d.w/2+.45])box(BR,d.p[0]+.55,.45,d.p[1]+dz,.16,.9,.16,K.hex('#d9b23f'))}
    // 높은 부분(roof 볼 때): 유리 위 돌 띠
    face(x0,z0,x1,z1,o==='v'?1:0,o==='v'?0:1,PARK,S.CUT,S.H)}
  // 로비 가구: 화분(남산식 잎 덩어리)·긴 의자·안내판
  const leaves=[];
  const planter=(x,z,w,d)=>{box(BR,x,.28,z,w,.56,d,K.hex('#6a6258'));box(BX,x,.57,z,w-.12,.03,d-.12,K.hex('#4b3a2c'));
    const n=Math.round(w*d*7)+3;for(let i=0;i<n;i++){const lx=x+(rnd()-.5)*(w-.3),lz=z+(rnd()-.5)*(d-.3),s=.32+rnd()*.32;leaves.push([lx,.62+s*.5+rnd()*.5,lz,s,rnd()])}};
  const bench=(x,z,len,rot)=>{const vx=rot?0:1,vz=rot?1:0;box(BR,x,.42,z,rot?.5:len,.08,rot?len:.5,K.hex('#9a6a43'));for(const t of [-.4,.4])box(BX,x+vx*t*len,.2,z+vz*t*len,rot?.42:.06,.4,rot?.06:.42,K.hex('#2f2f2e'))};
  planter(270.2,-38.0,1.4,3.0);bench(271.25,-38.0,2.4,true);bench(269.15,-38.0,2.4,true);
  planter(267.4,-26.6,1.2,1.2);planter(267.4,-15.6,1.2,1.2);
  bench(265.0,-24.0,2.0,true);bench(265.0,-20.6,2.0,true);bench(265.0,-17.4,1.6,true);
  planter(275.7,-24.0,.9,.9);planter(275.7,-17.0,.9,.9);
  planter(266.0,-45.6,1.2,1.0);
  // 로비 벽 나무 살(서쪽 벽)·그림판
  for(let z=-43.6;z<-31.4;z+=.16)box(BX,268.06,1.45,z,.05,2.7,.07,K.hex('#9a6a43'),0,1.05);
  for(const z of [-24.5,-19.0])box(BX,264.16,1.7,z,.03,1.1,1.6,K.hex('#c8b79a'),0,1.15);
  for(const z of [-24.5,-19.0])box(BX,264.18,1.7,z,.02,.9,1.4,K.hex('#6f8a8c'),0,1.1);
  // 주차장 벽 따라 배관(회색 관 두 줄)·전기함
  for(const y of [3.15,3.35])box(BX,285.6,y,-47.52,12.8,.1,.1,K.hex('#9da3a0'));
  box(BX,282.6,1.5,-47.5,.5,.7,.16,K.hex('#c9cbc5'));
  // 보행 띠 가장자리 노란 말뚝, 과속 방지턱, 모퉁이 볼록 거울
  for(let z=-46.5;z<-9.5;z+=2.4){if(Math.abs(z+36.5)<2.4||Math.abs(z+45.9)<1.8)continue;box(BR,278.35,.45,z,.13,.9,.13,K.hex('#d9b23f'));box(BX,278.35,.78,z,.135,.08,.135,K.hex('#2b2b2a'))}
  for(let x=277.3;x<283.8;x+=.5)box(BX,x+.25,.04,-27.5,.5,.08,.35,Math.round((x-277.3)/.5)%2?K.hex('#2b2b2a'):K.hex('#d9b23f'));
  box(BX,283.7,2.4,-40.2,.06,1.6,.06,K.hex('#9da3a0'));box(BR,283.7,3.2,-40.2,.55,.55,.12,K.hex('#e08a2e'));box(BR,283.7,3.2,-40.14,.42,.42,.04,K.hex('#c7d3d6'),0,1.3);
  // 안내판(층 안내, 매장 아님)
  box(BX,274.2,1.0,-32.4,.7,2.0,.12,K.hex('#2e2a26'));box(BX,274.2,1.25,-32.33,.6,1.3,.02,K.hex('#efe7d8'),0,1.25);
  // 소화전함(주차 쪽 벽)
  box(BX,280.6,1.1,-47.54,.7,.9,.12,K.hex('#b8362d'));
  // 잎 덩어리
  if(leaves.length){const geo=new THREE.IcosahedronGeometry(.5,1);const m=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial(),leaves.length);const o=new THREE.Object3D(),c=new THREE.Color();
    leaves.forEach((l,i)=>{const[wx,wz]=toW(l[0],l[2]);o.position.set(wx,l[1],wz);o.rotation.set(l[4]*3,l[4]*7,0);o.scale.set(l[3],l[3]*.8,l[3]);o.updateMatrix();m.setMatrixAt(i,o.matrix);
      const base=K.mix(K.hex('#4f7a3f'),K.hex('#8fae5a'),l[4]);const L=lit(base,l[0],l[2],1.05);c.setRGB(...L);m.setColorAt(i,c)});m.castShadow=true;root.add(m)}

  // ── 9. 에스컬레이터 두 대(엇갈림): 1호 W2 쪽에서 올라감, 2호 위에서 W1 쪽으로 내려옴 ──
  const ES={pos:[],col:[]},EG={pos:[],col:[]};
  S.esc=[];
  const escDef=[{x:271.35,zb:-27.6,dir:1},{x:273.65,zb:-13.4,dir:-1}];
  for(const e of escDef){const z0=e.zb,zL=e.zb+e.dir*1.2,zT=zL+e.dir*7.8,zE=zT+e.dir*1.0;
    const yAt=z=>{const t=(z-zL)*e.dir;return t<=0?0:t>=7.8?S.H:t/7.8*S.H};
    S.esc.push({x:e.x,z0,zL,zT,zE,dir:e.dir,yAt});
    const pts=[];for(let k=0;k<=24;k++){const z=z0+(zE-z0)*k/24;pts.push([z,yAt(z)])}
    for(const sx of [-.62,.62]){const x=e.x+sx;
      for(let k=0;k<pts.length-1;k++){const[za,ya]=pts[k],[zb,yb]=pts[k+1];const[wa,wza]=toW(x,za),[wb,wzb]=toW(x,zb);
        const Lc=lit(K.hex('#5d6260'),x,za);const Lt=lit(K.hex('#8d918f'),x,za);
        quad(ES,[wa,ya-.5,wza],[wb,yb-.5,wzb],[wb,yb+.12,wzb],[wa,ya+.12,wza],Lc,Lc,Lt,Lt);
        const gc=K.hex('#b9cfd2');quad(EG,[wa,ya+.12,wza],[wb,yb+.12,wzb],[wb,yb+.95,wzb],[wa,ya+.95,wza],gc,gc,gc,gc);
        // 손잡이(검은 띠)
        const hc=[.08,.08,.08];quad(ES,[wa,ya+.95,wza],[wb,yb+.95,wzb],[wb,yb+1.02,wzb],[wa,ya+1.02,wza],hc,hc,hc,hc)}}
    // 계단(층마다 작은 상자)
    for(let z=zL;(z-zT)*e.dir<0;z+=e.dir*.4){box(BX,e.x,yAt(z+e.dir*.2)-.1,z+e.dir*.2,1.0,.2,.4,K.hex('#6f7372'));box(BX,e.x,yAt(z+e.dir*.2)+.005,z+e.dir*.02,1.0,.01,.04,K.hex('#d4b23e'))}
    box(BX,e.x,.02,z0+e.dir*.6,1.1,.04,1.2,K.hex('#8a8d8b'));
    // 아래 트러스 밑판
    for(let k=0;k<pts.length-1;k++){const[za,ya]=pts[k],[zb,yb]=pts[k+1];const[a,b]=toW(e.x-.62,za),[c,d]=toW(e.x+.62,zb);const col=lit(K.hex('#4c504e'),e.x,za,.8);quad(ES,[a,ya-.5,b],[c,ya-.5,b],[c,yb-.5,d],[a,yb-.5,d],col,col,col,col)}}

  // ── 10. 천장·줄조명(안에서 볼 때만) ──
  {const TC=1024,cc=K.canvas(TC,TC),c2=cc.getContext('2d');const sx=TC/S.W,sz=TC/S.D;const im=c2.createImageData(TC,TC);
    for(let y=0;y<TC;y++)for(let x=0;x<TC;x++){const px=S.X0+(x+.5)/sx,pz=S.Z0+(y+.5)/sz;const zn=g.zoneAt(px,pz);const L=lightAt(px,pz);
      const base=zn===LOBBY?K.hex('#efe8dc'):zn===STAFF?K.hex('#c9c7c1'):K.hex('#7a7e7c');const f=zn===LOBBY?.55+.35*L[0]:.32+.42*L[1];const o=(y*TC+x)*4;
      im.data[o]=255*K.clamp(base[0]*f*(zn===LOBBY?1.05:.95),0,1);im.data[o+1]=255*K.clamp(base[1]*f,0,1);im.data[o+2]=255*K.clamp(base[2]*f*(zn===LOBBY?.92:1.02),0,1);im.data[o+3]=255}
    c2.putImageData(im,0,0);
    for(const L of lights)if(L.t==='p'){const q=[(L.x-S.X0)*sx,(L.z-S.Z0)*sz];const gr=c2.createRadialGradient(q[0],q[1],0,q[0],q[1],7);gr.addColorStop(0,'rgba(255,250,235,1)');gr.addColorStop(.5,'rgba(255,240,210,.9)');gr.addColorStop(1,'rgba(255,230,200,0)');c2.fillStyle=gr;c2.fillRect(q[0]-8,q[1]-8,16,16)}
    const d=c2.getImageData(0,0,TC,TC).data;const ct=new THREE.DataTexture(new Uint8Array(d),TC,TC,THREE.RGBAFormat);ct.needsUpdate=true;ct.magFilter=THREE.LinearFilter;ct.minFilter=THREE.LinearMipmapLinearFilter;ct.generateMipmaps=true;
    const geo=new THREE.BufferGeometry();const[a0,b0]=toW(S.X0,S.Z0),[a1,b1]=toW(xMax,S.Z0+S.D);
    geo.setAttribute('position',new THREE.Float32BufferAttribute([a0,S.H,b0,a1,S.H,b0,a1,S.H,b1,a0,S.H,b1],3));geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));geo.setIndex([0,1,2,0,2,3]);
    hi.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:ct})))}
  const LED=K.Boxes();
  for(const L of lights){if(L.t==='lz'&&L.zones[1]){for(let z=Math.max(L.z0,S.Z0);z<Math.min(L.z1,S.Z0+S.D)-1;z+=1.5){if(g.zoneAt(L.x,z+.6)!==PARK)continue;const[wx,wz]=toW(L.x,z+.6);LED.add(wx,L.h,wz,.09,.04,1.2,[1,1,1])}}
    if(L.t==='lx'){for(let x=Math.max(L.x0,S.X0);x<Math.min(L.x1,xMax)-1;x+=1.5){if(g.zoneAt(x+.6,L.z)!==PARK)continue;const[wx,wz]=toW(x+.6,L.z);LED.add(wx,L.h,wz,1.2,.04,.09,[1,1,1])}}}
  // 스프링클러 배관·보(주차장 천장)
  for(let z=-48;z<-9;z+=8.4){box(BXH,290,4.2,z,24,.6,.45,K.hex('#a9acaa'),0,1.1)}
  for(let x=278;x<302;x+=3.2){box(BXH,x,4.33,-30,.06,.06,40,K.hex('#b33a2f'),0,.9)}
  // 걸린 안내판(초록 비상구·EV 방향)
  for(const [x,z,ry] of [[280.4,-36.5,0],[280.4,-20,0],[289,-43.1,Math.PI/2]]){box(BXH,x,3.0,z,ry?.08:1.3,.3,ry?1.3:.08,K.hex('#2f7d4e'),ry,1.6)}

  // ── 11. 묶어서 장면에 ──
  const wl=mkMesh(WL,'wallsLow');root.add(wl);const wh=mkMesh(WH,'wallsHigh');hi.add(wh);
  const gm=(()=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(GL.pos.concat(EG.pos),3));geo.setAttribute('color',new THREE.Float32BufferAttribute(GL.col.concat(EG.col),3));
    return new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide}))})();gm.renderOrder=2;root.add(gm);
  const em=(()=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(ES.pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(ES.col,3));
    return new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}))})();root.add(em);
  const lam=new THREE.MeshLambertMaterial();
  const b1=BX.build(THREE,lam);if(b1){b1.castShadow=true;root.add(b1)}
  const b2=BR.build(THREE,lam,K.roundBox(THREE,.18,3));if(b2){b2.castShadow=true;root.add(b2)}
  const b3=BXH.build(THREE,lam);if(b3)hi.add(b3);
  const b4=LED.build(THREE,new THREE.MeshBasicMaterial({color:0xf3fbff}));if(b4)hi.add(b4);
  S.lights=lights;S.root=root;S.hi=hi;S.buildMs=Math.round((typeof performance!=='undefined'?performance:Date).now()-t0);
  return S};

// 캔버스(브라우저/시험 둘 다)
K.canvas=(w,h)=>{const c=(typeof document!=='undefined'&&document.createElement)?document.createElement('canvas'):null;c.width=w;c.height=h;return c};
window.B5S=S;
})();
