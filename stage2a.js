// 마스터플랜 2단계 — 2동 2-a: 라인(브래킷 3·4라인, 시트레일 라인)·지게차 3호기·트럭(2동 도크)·생산·돈 (stage2a.js, 2026-12-10)
// 근거: THROUGHPUT.md 10절(공정 시간·하루 능력), FINANCE_RULES.md(설비 P7·지게차 P8), STAGE2.md 5절(배치).
// 배치(2동 안, x 54~114 · z -26~40):
// - 라인 3개는 동서로 길게, 오른쪽(동쪽) 끝이 지게차 구역(x 95.2~114). 라인마다 컨베이어 두 줄:
//   위(북) 줄 = 들어가는 줄(동→서, ①② 공정), 서쪽 끝 이재기(x 75)에서 아래(남) 줄로 넘어감, 아래 줄 = 나가는 줄(서→동, ③④ 공정).
//   동쪽 끝: 위 줄 머리 = 부품 팔레트 자리(팔레트 리프터·토트 밀어내기), 아래 줄 꼬리 = 완제품 자리(층별 자동 적재기).
//   두 자리 모두 지게차 구역 쪽 가드레일 틈에 있어 지게차만 넣고 뺌. 사람은 x 93.2 보호망 안으로 못 들어감.
// - 작업자는 컨베이어 바깥쪽(위 줄은 북쪽, 아래 줄은 남쪽)에 서서 일함 → 라인 사이 통로 4 m+, 지게차 길과 안 만남.
// - 지게차 3호기(전동 2.5톤)는 구역 안에서만: 라인 머리·꼬리 팔레트, 랙(x 101~102.2, 2단), 빈 팔레트·빈 랙 더미, 도크 4 앞 트럭 옆면 상하차.
// - 트럭(용차, 마이티 5톤 카고 옆면 상하차)은 하루 4번, 한 번에 한 대만 마당에: 큰길 동쪽 → 트럭 전용문 → 도크 4 앞 평행 주차 → 북쪽으로 나가 계근대 → 동쪽 길 → 트럭 전용문 → 큰길.
// - 단위: 컨베이어 위 1개 = 브래킷 토트 50EA(완제품 1박스) / 레일 지그 20쌍. 팔레트 = 브래킷 12박스(600EA) / 레일 회수용 랙 8지그(160쌍).
(function(){
const S=window.SIM,FAC=window.FAC,STG=window.STAGE2;if(!S||!FAC||!FAC.kit||!STG||!STG.built)return;
const K=FAC.kit,THREE=S.THREE,PI=Math.PI,scene=S.scene,V=S.V,G=S.G;const M=K.M,FY=K.FY,BX=K.BX,B=K.B,C=K.C;
const n0=K.ROOT.children.length,ob0=(FAC.obstacles||[]).length;
const std=(c,r=.7,m=0,o={})=>K.std(c,r,m,o);/* facilities 재질 캐시(같은 재질 → 합치기 때 한 번에 그림) */
const LOG=(t,c)=>{try{S.log(t,c||'flow')}catch(e){}};
const PH=()=>{try{return S.PH()}catch(e){return ''}};
const working=()=>PH()==='작업'&&!G.stop&&!G.fire&&!G.closedToday;
const hm=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const S2=STG.A={};// 2-a 상태(밖에서 보기·시험용)
// ================= 1) 공정 시간 (THROUGHPUT.md 10절) =================
// 시뮬 1초 = 작업 30초. 토트 1개 작업 시간 = 1EA(또는 1쌍) 정미시간 × 개수 ÷ 30
const SIMS=30;
const KIND={
 B:{name:'브래킷',unit:50,uName:'박스',palN:12,partN:24,price:2400,mat:.68,cons:35,
  st:[['①','보강판 조립',10.5,'A',89],['②','볼트·리벳 체결',10.5,'A',83],['③','검사·포장',9.2,'B',86]]},
 R:{name:'시트레일',unit:20,uName:'지그',palN:8,partN:20,price:30000,mat:.62,cons:180,
  st:[['①','레일 끼움(볼 리테이너)',20,'A',89],['②','잠금 장치·리벳',19,'A',82.5],['③','미끄럼·잠금 검사',16,'B',80],['④','포장(회수용 랙)',8,'B',88.5]]}};
const LINES=[{id:'B3',kind:'B',c:-13,name:'브래킷 3라인'},{id:'B4',kind:'B',c:-4,name:'브래킷 4라인'},{id:'R1',kind:'R',c:6,name:'시트레일 라인'}];
const HEAD=92.6,TURN=75,LA=HEAD-TURN,LT=1.8,LEND=LA+LT+(HEAD-TURN),GAP=1.0,BELT=.45,BY=.86;// BY = 컨베이어 윗면 높이
const ZX0=95.2,ZX1=114,ZZ0=-19,ZZ1=28;// 지게차 구역
const posAt=(L,s)=>{if(s<=LA)return [HEAD-s,L.c-.9];if(s<=LA+LT)return [TURN,L.c-.9+1.8*(s-LA)/LT];return [TURN+(s-LA-LT),L.c+.9]};
const sOfX=(leg,x)=>leg==='A'?HEAD-x:LA+LT+(x-TURN);
// 작업자 자리: 위 줄(A)은 북쪽(z c-1.85, 남쪽 보고), 아래 줄(B)은 남쪽(z c+1.85, 북쪽 보고)
const STN=[];// 전체 공정(작업자 idx 순서)
LINES.forEach(L=>{const k=KIND[L.kind];L.K=k;L.units=[];L.st=k.st.map(([no,title,ct,leg,x],i)=>{const st={L,i,no,title,ct,leg,x,s:sOfX(leg,x),T:ct*k.unit/SIMS,name:`${L.name} ${no} ${title}`,
  spot:V(x,0,leg==='A'?L.c-1.85:L.c+1.85),face:leg==='A'?0:PI,opAt:-9,busyT:0,doneN:0};STN.push(st);return st});
 L.made=0;L.mDay={};L.stopWhy=null;L.starveT=0;L.blockT=0;L.runT=0});
S2.LINES=LINES;S2.STN=STN;S2.KIND=KIND;
// ================= 2) 정적 3D: 컨베이어·공정 장비·보호망·가드레일·랙 =================
const R=K.ROOT;
const steelB=std('#5b6b7a',.45,.55),beltM=std('#2a2d30',.9),rollM=std('#b9c1c8',.3,.75),yel=std('#f2c230',.6),grn=std('#2e7d32',.6),orgM=std('#e66a1f',.55),blueM=std('#1e5aa8',.55),
 mesh=std('#9aa4ad',.5,.5,{transparent:true,opacity:.55}),glass=std('#cfe6f2',.05,.1,{transparent:true,opacity:.3,depthWrite:false}),darkM=std('#2b3036',.55),redM=std('#c62828',.5);
const OBL=[];const ob=(x0,z0,x1,z1)=>{K.ob(Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1))};
// 바닥: 라인 구역 회색 띠·작업자 자리 노란 발판·라인 사이 녹색 통로
LINES.forEach(L=>{const c=L.c;
 // 컨베이어 두 줄 + 이재기
 [['A',c-.9],['B',c+.9]].forEach(([leg,z])=>{BX(TURN-.4,BY-.06,z-.35,HEAD+.6,BY,z+.35,beltM);BX(TURN-.4,BY-.16,z-.42,HEAD+.6,BY-.06,z-.35,steelB);BX(TURN-.4,BY-.16,z+.35,HEAD+.6,BY-.06,z+.42,steelB);
  for(let x=TURN;x<=HEAD+.5;x+=2.2){B(.07,BY-.16,.07,steelB,x,(BY-.16)/2,z-.36,R);B(.07,BY-.16,.07,steelB,x,(BY-.16)/2,z+.36,R)}
  BX(TURN-.4,.12,z-.4,HEAD+.6,.16,z+.4,steelB)});
 BX(TURN-.55,BY-.1,c-1.3,TURN+.4,BY-.02,c+1.3,rollM);for(let z=c-1.2;z<=c+1.21;z+=.2)C(.03,.03,.9,rollM,TURN-.08,BY-.03,z,R,8).rotation.z=PI/2;
 B(.08,BY-.1,.08,steelB,TURN-.5,(BY-.1)/2,c-1.25,R);B(.08,BY-.1,.08,steelB,TURN-.5,(BY-.1)/2,c+1.25,R);
 ob(TURN-.6,c-1.3,HEAD+.6,c+1.3);
 // 작업자 자리 바닥(노란 테두리 발판) + 공정 장비
 L.st.forEach(st=>{const zs=st.spot.z;BX(st.x-.7,FY,zs-.45,st.x+.7,FY+.025,zs+.45,std('#33373b',.95));BX(st.x-.72,FY+.025,zs-.47,st.x+.72,FY+.03,zs-.43,yel);BX(st.x-.72,FY+.025,zs+.43,st.x+.72,FY+.03,zs+.47,yel);
  const zc=st.leg==='A'?c-.9:c+.9,far=st.leg==='A'?zc+.55:zc-.55;// 장비는 컨베이어 너머(작업자 반대쪽)
  stationGear(L.kind,st,zc,far)});
 // 라인 머리·꼬리: 보호망(x 93.2) + 팔레트 리프터·적재기
 BX(93.15,0,c-2.4,93.25,1.8,c+2.4,mesh);B(.08,1.85,.08,yel,93.2,.93,c-2.4,R);B(.08,1.85,.08,yel,93.2,.93,c+2.4,R);B(.08,1.85,.08,yel,93.2,.93,c,R);BX(93.1,1.8,c-2.4,93.3,1.86,c+2.4,yel);
 ob(93.0,c-2.45,95.2,c+2.45);
 BX(93.6,FY-.01,c-1.55,95.0,FY+.005,c-.25,steelB);[[93.65,c-1.5],[94.95,c-1.5],[93.65,c-.3],[94.95,c-.3]].forEach(([x,z])=>B(.08,1.6,.08,orgM,x,.8,z,R));BX(93.6,1.55,c-1.55,95.0,1.62,c-.25,orgM);// 머리: 팔레트 리프터 기둥
 BX(93.6,FY-.01,c+.25,95.0,FY+.005,c+1.55,steelB);[[93.65,c+.3],[94.95,c+.3],[93.65,c+1.5],[94.95,c+1.5]].forEach(([x,z])=>B(.08,2.1,.08,blueM,x,1.05,z,R));BX(93.6,2.05,c+.25,95.0,2.12,c+1.55,blueM);// 꼬리: 층별 자동 적재기
 // 라인 이름판(머리 위) + 안돈 등 기둥
 K.signBoard(K.plateSign(L.name,L.kind==='B'?'#1d3557':'#4a148c'),2.2,.4,(TURN+HEAD)/2,3.3,c,PI/2,true);
 B(.06,2.4,.06,darkM,HEAD+.3,1.2,c-1.6,R);[['#43a047',2.55],['#fbc02d',2.4],['#e53935',2.25]].forEach(([col,y])=>C(.07,.07,.13,std(col,.4,0,{emissive:col,emissiveIntensity:.25}),HEAD+.3,y,c-1.6,R,10));
 // 라인 사이 녹색 통로선(작업자 자리 바깥 1.2 m 띠 밖)
});
function stationGear(kind,st,zc,far){const x=st.x;
 // 공통: 컨베이어 위 문형 프레임 + 조명
 B(.08,2.1,.08,steelB,x-.75,1.05,far,R);B(.08,2.1,.08,steelB,x+.75,1.05,far,R);BX(x-.8,2.1,far-.05,x+.8,2.18,far+.05,steelB);BX(x-.8,2.1,zc-.05,x+.8,2.16,far+.05,steelB);
 B(1.0,.05,.16,std('#f5f5f5',.3,0,{emissive:'#ffffff',emissiveIntensity:.35}),x,2.08,(zc+far)/2,R);
 const k=kind+st.i;
 if(k==='B0'||k==='B1'){// C형 리벳기(진동 볼 피더) + 빠른 클램프 지그
  B(.5,1.3,.4,std('#1e5aa8',.5,.3),x,.65,far+.15*Math.sign(far-zc),R);B(.42,.12,.5,std('#1e5aa8',.5,.3),x,1.32,(far+zc)/2+.05*Math.sign(far-zc),R);C(.06,.06,.25,M.chrome,x,1.17,zc+.08*Math.sign(far-zc),R,8);
  C(.22,.16,.2,M.steel,x+.45,1.25,far,R,14);B(.5,.06,.4,std('#43a047',.5),x-.15,BY+.06,zc,R);// 볼 피더·지그판
  if(k==='B1'){const g=new THREE.Group();g.position.set(x+.3,2.05,zc);R.add(g);C(.05,.05,.25,M.dark,0,-.12,0,g,8);C(.006,.006,.7,M.black,0,-.6,0,g,4);B(.08,.22,.08,M.orange,0,-1.05,0,g)}}// 너트러너 + 밸런서
 else if(k==='B2'){B(.7,.04,.5,M.white,x,1.1,far,R);B(.24,.26,.06,std('#37474f',.5),x-.2,1.25,far,R);B(.55,.42,.45,std('#c9a06a',.8),x+.3,1.33,far,R);// 게이지·상자 접기대
  B(.12,.06,.12,M.dark,x-.25,BY+.04,zc,R)}
 else if(k==='R0'){BX(x-.4,.0,far-.25,x+.4,1.6,far+.25,std('#455a64',.5,.4));B(.3,.35,.3,M.steel,x,1.25,(far+zc)/2,R);C(.05,.05,.4,M.chrome,x,1.0,zc+.1*Math.sign(far-zc),R,8)}// 볼 리테이너 압입기
 else if(k==='R1'){B(.5,1.3,.4,std('#6a1b9a',.5,.3),x,.65,far+.1*Math.sign(far-zc),R);B(.4,.12,.5,std('#6a1b9a',.5,.3),x,1.32,(far+zc)/2,R);C(.06,.06,.25,M.chrome,x,1.17,zc,R,8)}// 잠금 레버 리벳기
 else if(k==='R2'){BX(x-.7,0,far-.45,x+.7,1.9,far+.45,glass);BX(x-.72,1.9,far-.47,x+.72,1.96,far+.47,std('#455a64',.5,.4));B(.5,.4,.12,std('#263238',.4),x,1.4,far,R);B(.3,.2,.02,std('#4fc3f7',.3,0,{emissive:'#4fc3f7',emissiveIntensity:.5}),x,1.45,far-.07*Math.sign(far-zc),R)}// 미끄럼 힘·잠금 검사기
 else if(k==='R3'){B(.8,.04,.5,M.white,x,1.05,far,R);B(.3,.3,.3,M.dark,x+.25,1.22,far,R)}}// 포장대·라벨 프린터
// 지게차 구역: 노란 가드레일(x 95.2, z -19·28) — 라인 머리·꼬리 팔레트 자리와 운전원 문은 틈
const rail=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0);if(L<.05)return;const n=Math.max(1,Math.ceil(L/1.5));for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n;B(.1,1.1,.1,yel,x,.55,z,R)}
 const ry=Math.atan2(x1-x0,z1-z0);[.45,1.05].forEach(h=>{const m=B(.06,.12,L,yel,(x0+x1)/2,h,(z0+z1)/2,R);m.rotation.y=ry});B(.04,.15,L,yel,(x0+x1)/2,.08,(z0+z1)/2,R).rotation.y=ry;ob(x0-.08,z0-.08,x1+.08,z1+.08)};
{const gaps=[[-18.0,-17.0],...LINES.map(L=>[L.c-1.85,L.c+1.85])].sort((a,b)=>a[0]-b[0]);let z=ZZ0;for(const [a,b] of gaps){rail(ZX0,z,ZX0,a);z=b}rail(ZX0,z,ZX0,ZZ1);
 rail(ZX0,ZZ0,103.5,ZZ0);rail(104.5,ZZ0,106,ZZ0);rail(ZX0,ZZ1,ZX1-.2,ZZ1);
 {const g4=new THREE.Group();g4.position.set(103.5,0,ZZ0);scene.add(g4);B(1.0,1.0,.05,mesh,.5,.6,0,g4);B(1.0,.06,.06,yel,.5,1.1,0,g4);B(1.0,.06,.06,yel,.5,.12,0,g4);S2.drvGate4=g4;
  K.signBoard(K.plateSign('지게차 4호기 운전원 출입문 · 관계자 외 출입 금지','#b71c1c'),2.0,.3,101.6,1.55,ZZ0-.08,PI,true)}
 // 운전원 문(여닫이, 평소 닫힘) + 표지
 const dg=new THREE.Group();dg.position.set(ZX0,0,-18.0);scene.add(dg);B(.05,1.0,1.0,mesh,0,.6,.5,dg);B(.06,.06,1.0,yel,0,1.1,.5,dg);B(.06,.06,1.0,yel,0,.12,.5,dg);S2.drvGate=dg;
 K.signBoard(K.plateSign('지게차 3호기 운전원 출입문 · 관계자 외 출입 금지','#b71c1c'),2.0,.3,ZX0-.06,1.55,-19.6+.1,-PI/2,true)}
// 구역 바닥: 노란 빗금 테두리 + 표지
BX(ZX0+.15,FY,ZZ0+.15,ZX1-.15,FY+.006,ZZ0+.35,yel);BX(ZX0+.15,FY,ZZ1-.35,ZX1-.15,FY+.006,ZZ1-.15,yel);BX(ZX0+.15,FY,ZZ0+.15,ZX0+.35,FY+.006,ZZ1-.15,yel);
K.signBoard(K.plateSign('지게차 작업 구역 · 보행자 출입 금지','#b71c1c'),2.6,.4,ZX0-.07,2.4,-8.5,-PI/2,true);
// 랙(2단, 앞뒤로 빼는 선반식): x 101~102.2, z -12~3 · 7~20(가운데 4 m 가로 통로)
const RACKX0=101.0,RACKX1=102.2,RACKXC=101.6,RACK_H=[FY,1.55];/* 아래 단은 2동 바닥(FY) 위 */
const RSEG=[[-12,3],[7,20]];const RACK=[];
RSEG.forEach(([a,b])=>{const n=Math.floor((b-a)/1.4);for(let k=0;k<n;k++){const z=a+.7+k*1.4;RACK_H.forEach((h,lv)=>RACK.push({p:V(RACKXC,0,z),h,lv,pal:null,id:'R'+RACK.length}))}
 for(let k=0;k<=n;k++){const z=a+k*1.4;[RACKX0,RACKX1].forEach(x=>B(.09,3.0,.09,std('#1e5aa8',.5,.4),x,1.5,z,R))}
 [1.45,2.95].forEach(h=>[RACKX0,RACKX1].forEach(x=>BX(x-.05,h-.07,a,x+.05,h+.07,a+n*1.4,orgM)));
 ob(RACKX0-.1,a-.05,RACKX1+.1,a+n*1.4+.05)});
S2.RACK=RACK;
// 빈 팔레트 더미(EP)·빈 랙 더미(ER): 구역 남쪽 끝
// 충전기(지게차 3호기 주차 자리 옆, 북쪽 가드레일 안)
const FK3P=V(98.3,0,-16.4);BX(96.0,0,-18.9,96.7,1.3,-18.5,std('#eceff1',.4));B(.3,.2,.02,std('#43a047',.4,0,{emissive:'#43a047',emissiveIntensity:.5}),96.35,1.05,-18.49,R);
BX(FK3P.x-.8,FY,FK3P.z-1.7,FK3P.x+.8,FY+.006,FK3P.z-1.62,M.line);BX(FK3P.x-.8,FY,FK3P.z+1.62,FK3P.x+.8,FY+.006,FK3P.z+1.7,M.line);
K.signBoard(K.plateSign('지게차 3호기 주차·충전','#2b4e7e'),1.3,.26,97.0,2.1,-18.85,0,true);
{const P4=V(104.6,0,-16.5);BX(105.2,0,-18.9,105.9,1.3,-18.5,std('#eceff1',.4));B(.3,.2,.02,std('#43a047',.4,0,{emissive:'#43a047',emissiveIntensity:.5}),105.55,1.05,-18.49,R);
 BX(P4.x-.8,FY,P4.z-1.7,P4.x+.8,FY+.006,P4.z-1.62,M.line);BX(P4.x-.8,FY,P4.z+1.62,P4.x+.8,FY+.006,P4.z+1.7,M.line);K.signBoard(K.plateSign('지게차 4호기 주차·충전','#2b4e7e'),1.3,.26,106.6,2.1,-18.85,0,true)}
// 도크 4 앞 상하차 표시(마당)
const DOCK=4,TRX=121;// 트럭은 도크 4 앞에 건물과 나란히(북쪽 보고) 세움, 지게차가 옆면으로 싣고 내림
BX(115.0,.065,DOCK-4.6,117.6,.075,DOCK-4.45,yel);BX(115.0,.065,DOCK+4.45,117.6,.075,DOCK+4.6,yel);K.signBoard(K.plateSign('상하차 중 지게차 통행','#f2c230','#111'),1.4,.3,116.3,2.3,DOCK+4.7,PI,true);
// ---------- 2-1) 라인 세부(1공장 2라인 수준, 2026-12-10 부장 요청): 바닥 칠·통로선·지브/밸런서·작업등·플로우 랙·부품 상자·비상정지·표지·조명·환기 ----------
{const epoxy=std('#8d9aa3',.85),walkG=std('#2e7d32',.7),wl=std('#f4f4ee',.8),binB=std('#1e5aa8',.6),binR=std('#c62828',.6),binY=std('#e2b62c',.6),led=std('#ffffff',.3,0,{emissive:'#fffbe6',emissiveIntensity:.6}),duct=std('#b9c1c8',.35,.7),
  stopM=std('#d32f2f',.4,0,{emissive:'#b71c1c',emissiveIntensity:.2}),cordM=std('#f2c230',.5),screen=std('#4fc3f7',.3,0,{emissive:'#4fc3f7',emissiveIntensity:.45}),blk=std('#263238',.45);
 // 라인 바닥(에폭시)·노란 테두리·라인 사이 녹색 보행 통로(가운데 1.8 m)
 LINES.forEach(L=>{const c=L.c;BX(TURN-1.2,FY,c-2.45,93.0,FY+.006,c+2.45,epoxy);[[c-2.5],[c+2.5]].forEach(([z])=>BX(TURN-1.2,FY+.006,z-.05,93.0,FY+.01,z+.05,yel))});
 [[-10.6,-6.4],[-1.6,3.6]].forEach(([a,b])=>{const m=(a+b)/2;BX(57,FY,m-.9,93,FY+.005,m+.9,walkG);BX(57,FY+.005,m-.95,93,FY+.008,m-.88,wl);BX(57,FY+.005,m+.88,93,FY+.008,m+.95,wl);
  for(let x=60;x<92;x+=8){const ar=new THREE.Mesh(new THREE.ConeGeometry(.25,.5,3),wl);ar.rotation.set(-PI/2,0,-PI/2);ar.position.set(x,FY+.01,m);R.add(ar)}});
 BX(57,FY,-19.0,93,FY+.005,-17.2,walkG);// 북쪽 통로(지게차 운전원 문까지)
 // 공정마다: 지브 크레인(기둥 + 팔 + 밸런서) · 작업등 · 플로우 랙(부품 상자 3단) · 비상정지 버튼 · 공정 번호판
 STN.forEach(st=>{const L=st.L,c=L.c,zs=st.spot.z,out=st.leg==='A'?-1:1,x=st.x;
  // 지브: 작업자 뒤 기둥(z 바깥쪽 1.3 m), 팔이 컨베이어 위로
  const jz=zs+out*.9;C(.07,.08,3.2,M.yellow,x-.9,1.6,jz,R,10);BX(x-.9,3.05,Math.min(jz,c+(st.leg==='A'?-.9:.9)),x-.82,3.15,Math.max(jz,c+(st.leg==='A'?-.9:.9)),M.yellow);
  C(.06,.06,.18,M.dark,x-.86,2.85,c+(st.leg==='A'?-.9:.9),R,10);C(.005,.005,.9,M.black,x-.86,2.35,c+(st.leg==='A'?-.9:.9),R,4);
  ob(x-1.02,jz-.12,x-.78,jz+.12);
  // 플로우 랙(부품 상자 3단, 작업자 옆)
  const fx=x+1.05;BX(fx-.32,FY,zs-.32,fx+.32,FY+.04,zs+.32,M.steel);[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].forEach(([a,b])=>B(.035,1.5,.035,M.steel,fx+a,.75,zs+b,R));
  [.5,.9,1.3].forEach((h,k)=>{const sh=B(.62,.03,.62,M.alu,fx,h,zs,R);sh.rotation.x=-out*.12;[[-.15],[.15]].forEach(([a])=>B(.26,.16,.34,[binB,binY,binR][k],fx+a,h+.1,zs,R))});
  ob(fx-.36,zs-.36,fx+.36,zs+.36);
  // 작업등(작업자 머리 위 갓등)
  B(.5,.04,.2,led,x,2.4,zs-out*.15,R);B(.02,.3,.02,M.dark,x,2.57,zs-out*.15,R);
  // 비상정지(버섯 버튼 + 노란 상자) — 컨베이어 옆 작업자 손 닿는 곳
  const ez=c+(st.leg==='A'?-1.33:1.33);B(.14,.14,.1,cordM,x+.55,BY-.02,ez,R);C(.04,.05,.05,stopM,x+.55,BY+.08,ez,R,10);
  // 공정 번호판(작업자 쪽 프레임에) + 작업 표준서 판
  K.signBoard(K.plateSign(`${st.no} ${st.title}`,L.kind==='B'?'#1d3557':'#4a148c'),1.1,.24,x,2.3,c+(st.leg==='A'?-.6:.6),st.leg==='A'?PI:0,false);
  B(.42,.3,.02,M.white,x+.45,1.45,c+(st.leg==='A'?-.58:.58),R);B(.36,.04,.022,blk,x+.45,1.55,c+(st.leg==='A'?-.58:.58),R)});
 // 라인마다: 비상정지 당김줄(컨베이어 양옆 노란 줄) · 라인 HMI(머리 쪽) · 끼임 주의 표지 · 고속 문 대신 안전 표지
 LINES.forEach(L=>{const c=L.c;[c-1.33,c+1.33].forEach(z=>BX(TURN,BY+.18,z-.008,HEAD,BY+.2,z+.008,cordM));
  B(.08,1.6,.08,M.dark,HEAD-.6,.8,c-2.3,R);B(.5,.4,.08,blk,HEAD-.6,1.65,c-2.3,R);B(.4,.28,.02,screen,HEAD-.6,1.66,c-2.25,R);
  K.signBoard(K.plateSign('끼임 주의 · 운전 중 손 넣지 마시오','#f2c230','#111'),1.3,.3,TURN-.3,1.5,c,-PI/2,true);
  K.signBoard(K.plateSign('보안경·귀마개·안전화 착용','#1565c0'),1.3,.3,(TURN+HEAD)/2,1.2,c+(L.kind==='B'?-2.45:-2.45),PI,true)});
 // 시트레일 전용: 레일 압입 지그 보호 덮개·하중 표시등, 검사기 옆 불량품 빨간 상자(잠금)
 {const L=LINES[2],c=L.c;BX(87.9,1.65,c-1.3,90.1,1.7,c-.5,M.frost);B(.3,.3,.3,binR,79.0,.15,c+2.2,R);K.signBoard(K.plateSign('불량품 격리함(잠금)','#c62828'),.9,.2,79.0,.55,c+2.36,0,true)}
 // 천장: LED 고천장등(6 m 높이, 라인 위 줄줄이) · 환기 덕트(2동 길게) · 벽 환기팬
 for(let x=77;x<=91;x+=7)for(const L of LINES){C(.26,.32,.14,led,x,5.4,L.c,R,12);C(.012,.012,2.2,M.dark,x,6.5,L.c,R,4)}/* 라인 위 고천장등 */
 BX(56,7.0,-24.6,112,7.6,-24.0,duct);for(let x=60;x<=108;x+=8)B(.5,.2,.5,M.grey,x,6.85,-23.4,R);/* 환기 덕트: 북쪽 벽을 따라(시야 가리지 않게) */
 [-14,4,22].forEach(z=>{C(.55,.55,.25,M.grey,54.2,5.5,z,R,16).rotation.z=PI/2});
 // 빈 바닥: 다음 라인 자리(3단계 계획) 점선 표시 + 안내판
 {const z0=12.5,z1=26.0,x0=66,x1=93;for(let x=x0;x<x1;x+=1.2){BX(x,FY,z0-.05,x+.6,FY+.006,z0+.05,wl);BX(x,FY,z1-.05,x+.6,FY+.006,z1+.05,wl)}for(let z=z0;z<z1;z+=1.2){BX(x0-.05,FY,z,x0+.05,FY+.006,z+.6,wl);BX(x1-.05,FY,z,x1+.05,FY+.006,z+.6,wl)}
  floorText('다음 라인 자리 · 3단계 프레임 조립(예정)',(x0+x1)/2,(z0+z1)/2)}
}
function floorText(t,x,z){const tt=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=128;const g=c.getContext('2d');g.font='900 72px sans-serif';g.fillStyle='rgba(255,255,255,.85)';g.textAlign='center';g.textBaseline='middle';g.fillText(t,512,66);const k=new THREE.CanvasTexture(c);k.encoding=THREE.sRGBEncoding;return k})();
 const m=new THREE.Mesh(new THREE.PlaneGeometry(16,2),new THREE.MeshBasicMaterial({map:tt,transparent:true,depthWrite:false}));m.rotation.set(-PI/2,0,0);m.position.set(x,FY+.02,z);scene.add(m)}
// ================= 3) 합치기(움직이지 않는 것) =================
{const OG=new THREE.Group();const mine=K.ROOT.children.slice(n0);mine.forEach(o=>OG.add(o));const out=K.mergeStatic(OG);out.name='stage2a';S2.group=out}
// 사람 격자에 찍기(stage2.js와 같은 방식 — facilities 한 번 찍기 뒤에 실행)
const MYOB=(FAC.obstacles||[]).slice(ob0);S2.obstacles=MYOB;
// 지게차 구역 전체(사람 못 들어감 — 운전원은 문에서 몇 걸음만 직선으로)
MYOB.push([ZX0,ZZ0,ZX1,ZZ1]);FAC.obstacles.push([ZX0,ZZ0,ZX1,ZZ1]);
{const NV=window.NAVG,INF=.35;const setRect=(g,r)=>{const GW=NV.GW,GH=g.length/GW|0,CS=NV.CS;const i0=Math.max(0,Math.ceil((r[0]-INF-NV.GX0)/CS-1e-6)),i1=Math.min(GW-1,Math.floor((r[2]+INF-NV.GX0)/CS+1e-6)),j0=Math.max(0,Math.ceil((r[1]-INF-NV.GZ0)/CS-1e-6)),j1=Math.min(GH-1,Math.floor((r[3]+INF-NV.GZ0)/CS+1e-6));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=NV.GX0+i*CS,z=NV.GZ0+j*CS;if(x>r[0]-INF&&x<r[2]+INF&&z>r[1]-INF&&z<r[3]+INF)g[j*GW+i]=1}};
 const ok=()=>{const g=S.gridP;if(!g)return false;const c=S.cell(84,-13);return !!g[c[1]*NV.GW+c[0]]};
 setInterval(()=>{if(FAC.navReady&&S.gridP&&!ok()){MYOB.forEach(r=>setRect(S.gridP,r));S2.navOK=true}},1000)}
// ================= 4) 움직이는 것: 팔레트·토트 =================
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t};
const cartonT=tex(128,128,(g,W,H)=>{g.fillStyle='#c9a06a';g.fillRect(0,0,W,H);g.strokeStyle='#8d6e45';g.lineWidth=3;for(let i=0;i<=2;i++){g.beginPath();g.moveTo(i*W/2,0);g.lineTo(i*W/2,H);g.stroke();g.beginPath();g.moveTo(0,i*H/2);g.lineTo(W,i*H/2);g.stroke()}g.fillStyle='#fff';g.fillRect(12,14,40,14);g.fillRect(76,78,40,14)});
const toteT=tex(128,128,(g,W,H)=>{g.fillStyle='#2f6db0';g.fillRect(0,0,W,H);g.strokeStyle='#1d4a80';g.lineWidth=4;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(0,i*H/4);g.lineTo(W,i*H/4);g.stroke()}for(let i=0;i<=2;i++){g.beginPath();g.moveTo(i*W/2,0);g.lineTo(i*W/2,H);g.stroke()}});
const railT=tex(128,128,(g,W,H)=>{g.fillStyle='#8f9aa3';g.fillRect(0,0,W,H);for(let i=0;i<16;i++){g.fillStyle=i%2?'#c5ccd2':'#6d7880';g.fillRect(0,i*8,W,5)}});
const MAT={wood:std('#b98d5f',.75),carton:new THREE.MeshStandardMaterial({map:cartonT,roughness:.85}),tote:new THREE.MeshStandardMaterial({map:toteT,roughness:.6}),
 rail:new THREE.MeshStandardMaterial({map:railT,roughness:.4,metalness:.6}),rack:std('#455a64',.5,.5),toteU:std('#2f6db0',.55),part:std('#8a96a0',.35,.7),jig:std('#37474f',.5,.4),railU:std('#b0bcc5',.3,.8)};
const GEO={pal:new THREE.BoxGeometry(1.1,.14,1.1),blk:new THREE.BoxGeometry(1.0,1,1.0),rackF:(()=>{const gs=[];const add=(w,h,d,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);gs.push(g)};
  [[-.52,-.52],[.52,-.52],[-.52,.52],[.52,.52]].forEach(([x,z])=>add(.06,1.0,.06,x,.5,z));[0.04,.98].forEach(y=>{add(1.1,.05,.05,0,y,-.52);add(1.1,.05,.05,0,y,.52);add(.05,.05,1.1,-.52,y,0);add(.05,.05,1.1,.52,y,0)});
  return THREE.BufferGeometryUtils?THREE.BufferGeometryUtils.mergeBufferGeometries(gs):gs[0]})(),
 tote:new THREE.BoxGeometry(.6,.3,.42),part:new THREE.BoxGeometry(.3,.06,.22),jig:new THREE.BoxGeometry(.9,.08,.5),railU:new THREE.BoxGeometry(.85,.06,.08)};
// 팔레트 kind: PB 브래킷 부품(n=남은 토트) · PR 레일 부품 · FB 브래킷 완제품(n=박스) · FR 레일 완제품 랙(n=지그) · EP 빈 팔레트 · ER 빈 회수용 랙
const CAP={PB:24,PR:20,FB:12,FR:8,EP:1,ER:1};
function mkPal(kind,n){const g=new THREE.Group();const p={g,kind,n:n==null?CAP[kind]:n};
 if(kind==='FR'||kind==='ER'){const f=new THREE.Mesh(GEO.rackF,MAT.rack);f.castShadow=true;g.add(f)}else{const b=new THREE.Mesh(GEO.pal,MAT.wood);b.position.y=.07;b.castShadow=true;g.add(b)}
 if(kind!=='EP'&&kind!=='ER'){const m=new THREE.Mesh(GEO.blk,kind==='PB'?MAT.tote:kind==='FB'?MAT.carton:MAT.rail);m.castShadow=true;p.blk=m;g.add(m)}
 palLook(p);scene.add(g);return p}
function palLook(p){if(p.kind==='ER'&&!p.blk)p.kind='ER';if(!p.blk)return;const f=Math.max(0,Math.min(1,p.n/CAP[p.kind]));const H={PB:1.2,PR:.7,FB:1.25,FR:.8}[p.kind]||1;const h=Math.max(.001,H*f);
 p.blk.visible=f>0;p.blk.scale.set(1,h,1);p.blk.position.y=(p.kind==='FR'?.08:.14)+h/2}
function setKind(p,kind,n){// 같은 팔레트를 다른 kind로(부품을 다 쓴 팔레트 → 빈 팔레트, 빈 팔레트 → 완제품 팔레트 등)
 scene.remove(p.g);const q=mkPal(kind,n);q.g.position.copy(p.g.position);q.g.rotation.copy(p.g.rotation);if(p.g.parent&&p.g.parent!==scene){p.g.parent.add(q.g)}Object.assign(p,{g:q.g,kind:q.kind,n:q.n,blk:q.blk});return p}
// 라인 머리(부품)·꼬리(완제품) 자리
LINES.forEach(L=>{L.headT=V(94.3,0,L.c-.9);L.tailT=V(94.3,0,L.c+.9);L.head=null;L.tail=null});
const BAY_D=V(-1,0,0);// 지게차는 동쪽에서 서쪽을 보고 넣고 뺌
// ================= 5) 라인 움직임(컨베이어 토트) =================
function unitMesh(L){const g=new THREE.Group();if(L.kind==='B'){const t=new THREE.Mesh(GEO.tote,MAT.toteU);t.position.y=.15;g.add(t)}else{const j=new THREE.Mesh(GEO.jig,MAT.jig);j.position.y=.04;g.add(j);[-.12,.12].forEach(z=>{const r=new THREE.Mesh(GEO.railU,MAT.railU);r.position.set(0,.11,z);g.add(r)})}scene.add(g);return g}
function unitStage(L,u){// 공정 하나 끝날 때 모양 바꿈(작게)
 if(L.kind==='B'){if(u.stage===1&&!u.g.userData.p){const p=new THREE.Mesh(GEO.part,MAT.part);p.position.y=.33;u.g.add(p);u.g.userData.p=p}if(u.stage>=L.st.length){u.g.children[0].material=MAT.carton;u.g.children[0].scale.set(.9,1.5,1.2)}}
 else{if(u.stage===2)u.g.children.slice(1).forEach(r=>r.material=MAT.part)}}
function placeUnit(L,u){const [x,z]=posAt(L,u.s);u.g.position.set(x,BY,z);u.g.rotation.y=u.s>LA&&u.s<LA+LT?0:PI/2}
function lineTick(L,dt){const k=L.K,run=working()&&!L.down;/* L.down = 고장 정지(maintenance.js 2동 라인 — LOTO 중) */
 // 머리: 부품 팔레트에서 토트 1개씩 밀어냄(앞자리 비었을 때)
 if(run&&L.head&&L.head.n>0&&(L.head.kind==='PB'||L.head.kind==='PR')&&!L.units.some(u=>u.s<GAP+.05)){L.head.n--;palLook(L.head);const u={s:0,stage:0,wk:0,g:unitMesh(L)};L.units.push(u);placeUnit(L,u)}
 // 앞에서부터 움직임
 L.units.sort((a,b)=>b.s-a.s);let ahead=null;let moving=false;
 for(const u of L.units){let lim=LEND;if(ahead)lim=Math.min(lim,ahead.s-GAP);
  const st=L.st.find(t=>t.i===u.stage);if(st&&u.s<=st.s+1e-6)lim=Math.min(lim,st.s);
  if(run&&u.s<lim){u.s=Math.min(lim,u.s+BELT*dt);moving=true;placeUnit(L,u)}
  ahead=u}
 // 꼬리: 다 된 것 → 완제품 팔레트(층별 자동 적재기)
 const last=L.units[0];if(last&&last.s>=LEND-1e-6&&last.stage>=L.st.length){const t=L.tail;const want=L.kind==='B'?'FB':'FR';
  if(t&&(t.kind===want||t.kind===(L.kind==='B'?'EP':'ER'))&&run){if(t.kind!==want)setKind(t,want,0);if(t.n<CAP[want]){t.n++;if(t.n>=CAP[want]){t.qc='wait';t.qcT=G.t}palLook(t);scene.remove(last.g);L.units.shift();L.made++;made(L)}else L.blockT+=dt}else if(run)L.blockT+=dt}
 if(run){L.runT+=dt;if(!L.units.length&&!(L.head&&L.head.n>0))L.starveT+=dt}}
// 공정 작업(작업자가 자리에 있을 때만 진행) — 작업자 뇌가 부름
function stationWork(st,w,dt){const L=st.L;if(L.down)return false;const u=L.units.find(u=>u.stage===st.i&&Math.abs(u.s-st.s)<1e-3);if(!u)return false;st.opAt=G.simT;
 u.wk+=dt;st.busyT+=dt;if(u.wk>=st.T){u.wk=0;u.stage++;st.doneN++;unitStage(L,u)}return true}
// ================= 6) 생산·돈 집계 =================
const FIN=STG.fin={rev:0,mat:0,cons:0,frt:0,elec:0};S2.days={};
const dayRec=()=>S2.days[G.day]||(S2.days[G.day]={B:0,R:0,shipB:0,shipR:0,trucks:0,inPal:0});
function made(L){const k=L.K,ea=k.unit;FIN.mat+=ea*k.price*k.mat;FIN.cons+=ea*k.cons;const d=dayRec();if(L.kind==='B')d.B++;else d.R++;L.mDay[G.day]=(L.mDay[G.day]||0)+1}
function shipped(p){const k=p.kind==='FB'?KIND.B:KIND.R;const ea=p.n*k.unit;FIN.rev+=ea*k.price;const d=dayRec();if(p.kind==='FB')d.shipB+=p.n;else d.shipR+=p.n}
// 전력: 라인 3개(컨베이어·리벳기·검사기·적재기) 가동 중 약 42kW + 지게차 충전 6kW, 작업 아닐 때 조명·환기 8kW
setInterval(()=>{},60000);
let lastT=null;function elecTick(){const t=G.t;if(lastT==null||t<lastT||t-lastT>120){lastT=t;return}const dm=t-lastT;lastT=t;const kw=working()?48:8;FIN.elec+=kw*dm/60*165}
// ================= 7) 지게차 3·4호기 =================
// 일 나누기(광수 OK 2026-12-10 — 4호기 추가): 랙(앞뒤로 빼는 선반)을 사이에 두고
//  3호기 = 랙 서쪽 통로(x 97~99.3) — 라인 머리·꼬리 ↔ 랙 / 4호기 = 랙 동쪽(x 103.5~112) + 도크 4 마당 — 트럭 ↔ 랙.
//  두 대가 다니는 곳이 겹치지 않음(랙이 주고받는 자리). 랙 칸은 고를 때 예약해서 두 대가 같은 칸을 동시에 쓰지 않음.
const box=S.box,cyl=S.cyl,METAL=S.METAL;
function mkFkModel(no){const fk=new THREE.Group();scene.add(fk);
 box(1.5,.9,2.4,0,0,.75,-.2,fk,METAL('#f2b705'));box(1.5,.8,.7,0,0,1.5,-1.1,fk,METAL('#333'));box(1.2,.2,1,'#222',0,1.25,-.1,fk);
 [[-.65,-.9],[.65,-.9],[-.65,.75],[.65,.75]].forEach(([x,z])=>box(.08,1.6,.08,'#222',x,2.05,z,fk));box(1.4,.08,1.8,'#222',0,2.85,-.1,fk);
 const mast=new THREE.Group();mast.position.set(0,0,1.3);fk.add(mast);box(.12,3,.12,'#333',-.45,1.6,0,mast);box(.12,3,.12,'#333',.45,1.6,0,mast);
 const car=new THREE.Group();mast.add(car);box(1.2,.5,.1,'#333',0,.5,.1,car);box(.12,.06,1.3,'#444',-.35,.15,.75,car);box(.12,.06,1.3,'#444',.35,.15,.75,car);
 [[-.7,-.9],[.7,-.9],[-.7,.7],[.7,.7]].forEach(([x,z])=>{const c=cyl(.35,.3,'#111',x,.35,z,fk);c.rotation.z=PI/2});
 const bk=new THREE.Mesh(new THREE.SphereGeometry(.15,10,8),new THREE.MeshStandardMaterial({color:'#ff8f00',emissive:'#ff6f00'}));bk.position.set(0,3,-.6);fk.add(bk);
 {const g=new THREE.Group();fk.add(g);S.label(no+'호기',.62,.24,'#1a1a1a','#ffd600',0,1.42,-1.36,PI,g);S.label(no+'호기 전동',.62,.24,'#1a1a1a','#ffd600',.79,1.0,-.75,PI/2,g);S.label(no+'호기 전동',.62,.24,'#1a1a1a','#ffd600',-.79,1.0,-.75,-PI/2,g)}
 fk.name='fk'+no;(function sw(){const MA=S.MACH;if(MA&&MA.tpl&&MA.tpl.forklift&&MA.swapForklift){try{MA.swapForklift(MA.tpl.forklift,fk)}catch(e){console.warn('fk model',e)}}else setTimeout(sw,500)})();
 return {fk,car,bk}}
// 격자(0.5 m, 차 가운데가 다닐 수 있는 칸만 0)
const FG={X0:94,Z0:-20,CS:.5,W:56,H:98};
const truckHere=()=>!!(TRK&&TRK.state==='docked');
{const INFL=1.25,INFR=1.6;const obs=[[RACKX0-.1,-12.05,RACKX1+.1,3.05],[RACKX0-.1,6.95,RACKX1+.1,20.05],[95.9,-19.1,96.8,-18.4],[105.2,-19.1,105.9,-18.4]];
 for(let z=-26+6;z<40;z+=6)if(!STG.docks.some(d=>Math.abs(d.z-z)<2))obs.push([113.5,z-.16,114.2,z+.16]);
 const inR=(r,x,z,m=0)=>x>r[0]-m&&x<r[2]+m&&z>r[1]-m&&z<r[3]+m;
 FG.g3=new Uint8Array(FG.W*FG.H);FG.g4=new Uint8Array(FG.W*FG.H);FG.g4T=new Uint8Array(FG.W*FG.H);
 for(let j=0;j<FG.H;j++)for(let i=0;i<FG.W;i++){const x=FG.X0+i*FG.CS,z=FG.Z0+j*FG.CS,k=j*FG.W+i;const clear=!obs.some((r,q)=>inR(r,x,z,q<2?INFR:INFL));
  const w3=x>=97.0&&x<=99.3&&z>=-17.3&&z<=26.3&&clear;FG.g3[k]=w3?0:1;
  const w4=x>=103.5&&x<=112.2&&z>=-17.3&&z<=26.3&&clear;FG.g4[k]=w4?0:1;
  const door=(x>=112.0&&x<=115.6&&Math.abs(z-DOCK)<=.75),yard=(x>=115.4&&x<=117.6&&Math.abs(z-DOCK)<=4.4);FG.g4T[k]=(w4||door||yard)?0:1}}
const fgCell=(x,z)=>[Math.round((x-FG.X0)/FG.CS),Math.round((z-FG.Z0)/FG.CS)];
function fgFreeG(g,x,z){const [i,j]=fgCell(x,z);if(i<0||j<0||i>=FG.W||j>=FG.H)return false;return !g[j*FG.W+i]}
function fgPlanG(g,from,to){const W=FG.W,H=FG.H;const near=(x,z)=>{let [i,j]=fgCell(x,z);for(let r=0;r<6;r++)for(let a=-r;a<=r;a++)for(const [di,dj] of [[a,-r],[a,r],[-r,a],[r,a]]){const ii=i+di,jj=j+dj;if(ii>=0&&jj>=0&&ii<W&&jj<H&&!g[jj*W+ii])return [ii,jj]}return null};
 const s=near(from.x,from.z),e=near(to.x,to.z);if(!s||!e)return null;if(Math.hypot(FG.X0+e[0]*FG.CS-to.x,FG.Z0+e[1]*FG.CS-to.z)>1.2)return null;
 const N=W*H,D=new Float32Array(N).fill(1e9),P=new Int32Array(N).fill(-1),done=new Uint8Array(N);const k0=s[1]*W+s[0],k1=e[1]*W+e[0];D[k0]=0;const open=[k0];
 const hh=k=>Math.hypot(k%W-e[0],(k/W|0)-e[1]);
 while(open.length){let bi=0;for(let q=1;q<open.length;q++)if(D[open[q]]+hh(open[q])<D[open[bi]]+hh(open[bi]))bi=q;const k=open[bi];open[bi]=open[open.length-1];open.pop();if(done[k])continue;done[k]=1;if(k===k1)break;
  const i=k%W,j=k/W|0;for(const [di,dj,c] of [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]]){const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=W||nj>=H)continue;const nk=nj*W+ni;if(g[nk]||done[nk])continue;if(di&&dj&&(g[j*W+ni]||g[nj*W+i]))continue;const nd=D[k]+c;if(nd<D[nk]){D[nk]=nd;P[nk]=k;open.push(nk)}}}
 if(!done[k1])return null;const pts=[];for(let k=k1;k!==-1&&k!==k0;k=P[k])pts.push(V(FG.X0+(k%W)*FG.CS,0,FG.Z0+(k/W|0)*FG.CS));pts.reverse();if(pts.length)pts[pts.length-1]=V(to.x,0,to.z);else pts.push(V(to.x,0,to.z));return pts}
const FKS=[];// 2동 지게차 목록(사람 앞 확인·겹침 확인에 같이 씀)
function pedAhead2(me,pose,dir){for(const o of S.W){if(!o.root.visible||o.root.position.y>2)continue;if(FKS.some(f=>f.F.driver===o&&f.F.driverIn))continue;const q=o.root.position;if(!(q.x>ZX0-.5&&q.x<ZX1+6&&q.z>ZZ0-.5&&q.z<ZZ1+.5))continue;const rx=q.x-pose.x,rz=q.z-pose.z;const fwd=rx*dir.x+rz*dir.z,lat=Math.abs(rx*dir.z-rz*dir.x);if(fwd>0&&fwd<3.4&&lat<1.15)return o}return null}
function mkUnit(no,park,parkYaw,gridFn,door,seatSide){const m=mkFkModel(no);m.fk.position.copy(park);m.fk.rotation.y=parkYaw;
 const F={load:null,lift:0,stopFor:null,ignorePeds:false,driverIn:false,driver:null,parked:true,no,task:'',jobs:{},useTruck:false};
 const U=ForkliftUnit({obj:m.fk,carriage:m.car,F,G,V,scene,now:()=>S.now(),log:(t,c)=>LOG(t.replace(/^지게차/,'2동 지게차 '+no+'호기'),c),fork:2.05,plan:(a,b)=>fgPlanG(gridFn(),a,b),freeAt:(x,z)=>fgFreeG(gridFn(),x,z),pedAhead:(p,d)=>pedAhead2(no,p,d),vEmpty:3.6,vLoad:3.0});
 const X={no,fk:m.fk,car:m.car,bk:m.bk,F,U,park,parkYaw,door,seatSide,seat:null};FKS.push(X);return X}
const FK4P=V(104.6,0,-16.5);
const K3=mkUnit(3,FK3P,PI,()=>FG.g3,V(94.5,0,-17.5),V(97.2,0,-17.2));
const K4=mkUnit(4,FK4P,0,()=>truckHere()?FG.g4T:FG.g4,V(103.8,0,-19.6),V(103.35,0,-17.6));
const F3=K3.F,U3=K3.U,fk3=K3.fk,F4=K4.F,U4=K4.U,fk4=K4.fk;
S.fk3=fk3;S.F3=F3;S.fk4=fk4;S.F4=F4;Object.assign(S2,{fk3,F3,U3,fk4,F4,U4,FKS});
function* sleep(t){let a=0;while(a<t){a+=G.dt;yield}}
// 랙: 3호기는 서쪽 면(+x로 넣음), 4호기는 동쪽 면(-x로 넣음). 칸 예약(r.res)
const RD={3:V(1,0,0),4:V(-1,0,0)};
const freeSlot=r=>!r.pal&&!r.res,hasSlot=(r,k)=>r.pal&&r.pal.kind===k&&!r.res&&!(S2.qcOn&&r.pal.qc==='wait');/* 검수 대기(입고 검수·출하 검사 전)는 못 씀 — stage2b.js 검수원 */
const rackFree=(z=4)=>RACK.filter(freeSlot).sort((a,b)=>a.lv-b.lv||Math.abs(a.p.z-z)-Math.abs(b.p.z-z))[0];
const rackFind=(kind,z=4)=>RACK.filter(r=>hasSlot(r,kind)).sort((a,b)=>a.lv-b.lv||Math.abs(a.p.z-z)-Math.abs(b.p.z-z))[0];
const rackCnt=kind=>RACK.filter(r=>r.pal&&r.pal.kind===kind).length;
function* putTo(K,T,dir,h){const p=K.F.load;yield* K.U.pick(T,dir,h,null);return p}
function* toRack(K,z,r){r=r||rackFree(z);if(!r)return false;r.res=K.no;try{const p=yield* putTo(K,r.p,RD[K.no],r.h);if(p&&!K.F.load){r.pal=p;p.g.position.y=r.h}}finally{r.res=null}return true}
function* fromRack(K,r){r.res=K.no;try{yield* K.U.pick(r.p,RD[K.no],r.h,()=>{const q=r.pal;r.pal=null;return q})}finally{r.res=null}return K.F.load}
function* toBay(K,L,which){const T=which==='head'?L.headT:L.tailT;const p=yield* putTo(K,T,BAY_D,FY);if(p&&!K.F.load){p.g.position.y=FY;L[which]=p}}
function* fromBay(K,L,which){const T=which==='head'?L.headT:L.tailT;yield* K.U.pick(T,BAY_D,FY,()=>{const q=L[which];L[which]=null;return q});return K.F.load}
// 트럭 짐칸 자리(월드 좌표)
const bedT=b=>TRK.g.localToWorld(V(0,0,b.lz)).setY(0);
const TRUCK_D=V(1,0,0),BEDH=1.25;
const bedFree=()=>truckHere()&&TRK.mode==='load'&&TRK.bed.some(b=>!b.pal&&!b.res);
function* toTruck(K){const b=TRK.bed.find(b=>!b.pal&&!b.res);if(!b)return false;b.res=1;try{const p=yield* putTo(K,bedT(b),TRUCK_D,BEDH);if(p&&!K.F.load){b.pal=p;TRK.g.attach(p.g)}}finally{b.res=null}return true}
function* fromTruck(K,b){b.res=1;try{yield* K.U.pick(bedT(b),TRUCK_D,BEDH,()=>{const q=b.pal;b.pal=null;if(q)scene.attach(q.g);return q})}finally{b.res=null}return K.F.load}
const isFG=k=>k==='FB'||k==='FR',isEmpty=k=>k==='EP'||k==='ER';
// 라인마다 '언제부터 기다렸나' 기록 → 오래 기다린 라인부터
function waitSince(L,key,cond){if(cond){if(L[key]==null)L[key]=G.simT}else L[key]=null;return L[key]}
// 3호기: 라인 머리·꼬리 ↔ 랙
function lineJob(K){const C=[];
 for(const L of LINES){const t=L.tail,want=L.kind==='B'?'FB':'FR';const full=!!(t&&t.kind===want&&t.n>=CAP[want]);const ts=waitSince(L,'_wTail',full);
  if(full&&rackFree(L.c))C.push([ts,L.name+' 완제품 빼기',()=>(function*(){yield* fromBay(K,L,'tail');yield* toRack(K,L.c)})()]);
  const ns=waitSince(L,'_wNoTail',!t);
  if(!t){if(L.kind==='B'&&L.head&&L.head.n<=0)C.push([ns-1,L.name+' 다 쓴 부품 팔레트를 완제품 자리로',()=>(function*(){yield* fromBay(K,L,'head');if(K.F.load){setKind(K.F.load,'EP',1);yield* toBay(K,L,'tail')}})()]);
   else{const k=L.kind==='B'?'EP':'ER';const r=rackFind(k,L.c);if(r)C.push([ns,L.name+' 빈 '+(k==='EP'?'팔레트':'회수용 랙')+' 넣기',()=>(function*(){yield* fromRack(K,r);yield* toBay(K,L,'tail')})()])}}
  const h=L.head;const hs=waitSince(L,'_wHead',!h||h.n<=0);
  if(h&&h.n<=0&&L.tail&&rackFree(L.c))C.push([hs,L.name+' 다 쓴 부품 팔레트 빼기',()=>(function*(){yield* fromBay(K,L,'head');if(K.F.load){setKind(K.F.load,'EP',1);yield* toRack(K,L.c)}})()]);
  if(!h){const k=L.kind==='B'?'PB':'PR';const r=rackFind(k,L.c);if(r)C.push([hs,L.name+' 부품 넣기',()=>(function*(){yield* fromRack(K,r);yield* toBay(K,L,'head')})()])}}
 if(!C.length)return null;C.sort((a,b)=>a[0]-b[0]);return [C[0][1],C[0][2]()]}
// 4호기: 트럭 ↔ 랙(동쪽 면)
function truckJob(K){const T=truckHere()?TRK:null;if(!T)return null;
 if(T.mode==='unload'){const b=T.bed.find(b=>b.pal&&!b.res);if(b)return ['트럭 내리기(입고)',(function*(){yield* fromTruck(K,b);if(K.F.load){const p=K.F.load;if(p.kind==='PB'||p.kind==='PR'){p.qc='wait';p.qcT=G.t}yield* toRack(K,4)}})()];
  if(!T.bed.some(b=>b.pal)){T.mode='load';LOG('2동 트럭 — 다 내림(입고 끝), 완제품·빈 팔레트 싣기 시작')}else return null}
 if(T.mode==='load'&&bedFree()){const r=rackFind('FR')||rackFind('FB')||(rackCnt('EP')>3?rackFind('EP'):null);if(r)return ['트럭 싣기(출고)',(function*(){yield* fromRack(K,r);yield* toTruck(K)})()]}
 return null}
function* putBack(K){const p=K.F.load;if(!p)return;if(K.no===4&&bedFree()&&(isFG(p.kind)||isEmpty(p.kind))&&(yield* toTruck(K)))return;yield* toRack(K)}
function* fkWork(K,jobFn){const F=K.F,U=K.U;while(true){
  if(!F.driverIn){yield;continue}
  if(F.goHome){if(Math.hypot(U.pose.x-K.park.x,U.pose.z-K.park.z)>.3){try{yield* U.go(K.park,{yaw:K.parkYaw})}catch(e){if(!(e&&e.fk))throw e;yield* sleep(2)}}F.parked=true;F.task='park';yield;continue}
  const j=F.load?['들고 있던 짐 내려놓기',putBack(K)]:jobFn(K);
  if(!j){F.task='idle';F.idleT=(F.idleT||0)+1;if(F.idleT>8&&U.pose.x>113.8){try{yield* U.go(K.park,{yaw:K.parkYaw})}catch(e){if(!(e&&e.fk))throw e}}yield* sleep(1.0);continue}F.idleT=0;
  F.parked=false;F.task=j[0];F.useTruck=/트럭/.test(j[0])||K.no===4&&!!F.load;F.jobs[j[0]]=(F.jobs[j[0]]||0)+1;
  try{yield* j[1]}catch(e){if(!(e&&e.fk))throw e;LOG(`2동 지게차 ${K.no}호기 — ${j[0]} 중 길 막힘(${e.message}), 잠시 뒤 다시`,'flow');U.abort=false;yield* sleep(3)}
  if(U.abort){U.abort=false}F.useTruck=false;
  yield}}
// 4호기는 트럭이 없을 땐 쉬다가(주차 자리), 트럭이 오면 상하차
const FKG3=fkWork(K3,lineJob),FKG4=fkWork(K4,truckJob);
// ================= 8) 트럭(2동 용차 — 마이티 5톤 카고, 옆면 상하차) =================
let TRK=null;S2.truck=()=>TRK;
const TR_TIMES=[8*60+20,10*60+30,13*60+20,14*60+35];// 하루 최대 4번(15:20 뒤 접안 없음 — 1공장 규칙과 같음). 가져올 것도 실을 것도 없으면 그 편은 안 부름
const TRS={day:-1,i:0,n:0};
function mkTruck(){const g=new THREE.Group();g.name='stage2_truck';scene.add(g);g.visible=false;let m=null;try{m=S.VEH&&S.VEH.make&&S.VEH.make('mighty',{color:'#2e7d32'})}catch(e){m=null}
 if(m)g.add(m);else{box(2.4,.4,7,0,0,1.0,-.8,g,METAL('#37474f'));box(2.4,2.4,2.2,0,0,1.9,3.8,g,METAL('#2e7d32'))}
 [[-1.21,-PI/2],[1.21,PI/2]].forEach(([x,r])=>S.label('2동 출하 · 용차',1.9,.36,'#ffffff','#2e7d32',x,2.35,3.8,r,g));
 return {g,bed:[2.1,.95,-.2,-1.35,-2.5,-3.65].map(lz=>({lz,pal:null})),state:'away',mode:'',route:null,d:0,v:0}}
// 길: 직선·원호 점열(뒤에서 보면 차 가운데가 따라감, 차는 접선 방향)
function route(pts0){const P=[];const add=(x,z)=>{const l=P[P.length-1];if(!l||Math.hypot(l[0]-x,l[1]-z)>.05)P.push([x,z])};
 for(const s of pts0){if(s[0]==='L')add(s[1],s[2]);else{const [_,cx,cz,r,a0,a1]=s;const n=Math.max(6,Math.ceil(Math.abs(a1-a0)*r/.4));for(let k=0;k<=n;k++){const a=a0+(a1-a0)*k/n;add(cx+r*Math.cos(a),cz+r*Math.sin(a))}}}
 const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return {P,D,L:D[D.length-1]}}
function rAt(r,d){d=Math.max(0,Math.min(r.L,d));let i=1;while(i<r.D.length-1&&r.D[i]<d)i++;const a=r.P[i-1],b=r.P[i],t=(d-r.D[i-1])/Math.max(1e-6,r.D[i]-r.D[i-1]);return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])}}
const TZ=DOCK-.775;// 짐칸 가운데가 도크 4 문 앞에 오게
const R_IN=route([['L',172,49.6],['L',149,49.6],['A',149,43.6,6,PI/2,PI],['L',143,TZ+14],['A',137,TZ+14,6,0,-PI/2],['L',127,TZ+8],['A',127,TZ+2,6,PI/2,PI],['L',121,TZ]]);
const R_OUT=route([['L',121,TZ],['L',121,-26],['A',130.6,-26,9.6,PI,PI*1.5],['L',138,-35.6],['A',138,-30.6,5,-PI/2,0],['L',143,47.4],['A',149,47.4,6,PI,PI/2],['L',176,53.4]]);
// 다른 차(큰길) 확인
function vehicles(){const L=[];const add=o=>{if(o&&o.isObject3D&&o!==(TRK&&TRK.g))L.push(o)};[S.bus,S.truck,S.amb,S.pol,S.insp].forEach(add);(S.MOVERS||[]).forEach(add);
 if(window.COMMUTE&&COMMUTE.cars)COMMUTE.cars.forEach(c=>add(c.g));if(S.VEH&&S.VEH.rigs)for(const r of S.VEH.rigs){let o=r.s;while(o&&o.parent&&o.parent!==scene)o=o.parent;if(o&&o.parent===scene)add(o)}
 if(S.FIRE&&S.FIRE.truck)add(S.FIRE.truck);return L}
const visUp=o=>{for(;o;o=o.parent){if(!o.visible)return false;if(o===scene)return true}return false};
function vehIn(x0,z0,x1,z1){for(const o of vehicles()){if(!visUp(o))continue;const p=o.position;if(p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1)return o}return null}
function vehAhead(pose,dist){const fx=Math.sin(pose.yaw),fz=Math.cos(pose.yaw);for(const o of vehicles()){if(!visUp(o))continue;const rx=o.position.x-pose.x,rz=o.position.z-pose.z;const f=rx*fx+rz*fz,l=Math.abs(rx*fz-rz*fx);if(f>0&&f<dist&&l<2.2)return o}return null}
function* drive(r,vmax,onRoad){let d=0;TRK.route=r;while(d<r.L-1e-3){if(G.stop&&!onRoad){yield;continue}const pose=rAt(r,d);
  const blk=vehAhead(pose,onRoad?12:9);let vt=blk?0:Math.min(vmax,Math.sqrt(2*1.6*Math.max(.05,r.L-d))+.3);TRK.v=TRK.v<vt?Math.min(vt,TRK.v+1.4*G.dt):Math.max(vt,TRK.v-3*G.dt);
  d=Math.min(r.L,d+TRK.v*G.dt);const q=rAt(r,d);TRK.g.position.set(q.x,0,q.z);TRK.g.rotation.y=q.yaw;yield}TRK.v=0}
function needIn(){// 이번 트럭이 가져올 것: 부품(랙·라인 머리 합이 목표보다 적으면) + 빈 회수용 랙(레일 완제품용)
 const cnt=k=>rackCnt(k)+LINES.filter(L=>L.head&&L.head.kind===k&&L.head.n>0).length;
 const out=[];let pb=Math.max(0,4-cnt('PB')),pr=Math.max(0,3-cnt('PR')),er=Math.max(0,3-rackCnt('ER'));
 while(out.length<6&&(pb||pr||er)){if(pr){out.push('PR');pr--}if(out.length<6&&pb){out.push('PB');pb--}if(out.length<6&&er){out.push('ER');er--}}return out}
function* truckTrip(){const items=needIn();TRK.bed.forEach(b=>{b.pal=null});items.forEach((k,i)=>{const p=mkPal(k);const b=TRK.bed[i];b.pal=p;TRK.g.add(p.g);p.g.position.set(0,BEDH,b.lz);p.g.rotation.set(0,0,0)});
 TRK.g.position.set(172,0,49.6);TRK.g.rotation.y=-PI/2;
 // 큰길 차로가 비면 나타남
 while(vehIn(150,47.5,180,51.8)){yield}
 TRK.g.visible=true;TRK.state='in';dayRec().trucks++;dayRec().inPal+=items.length;
 LOG(`2동 트럭(용차) 도착 — 트럭 전용문으로 들어옴(부품·빈 랙 ${items.length}팔레트)`,'flow');
 yield* drive(R_IN,6,true);TRK.state='docked';TRK.mode='check';TRK.t0=G.t;LOG(`2동 트럭 — 도크 4 앞에 세움. 입고 확인: 거래명세서·수량·품번 라벨·성적서(협력사 검사 성적서) 대조 후 상하차`);
 {const t1=G.t+6;while(G.t<t1&&PH()==='작업')yield}TRK.mode='unload';
 // 다 내리고, 실을 것을 싣거나(최대 6), 싣을 게 없으면 15분 기다림. 15:40 넘으면 출발
 while(true){if(TRK.mode==='load'){const full=TRK.bed.every(b=>b.pal);const fg=RACK.some(r=>r.pal&&isFG(r.pal.kind))||LINES.some(L=>L.tail&&L.tail.n>=CAP[L.tail.kind]);const late=G.t>=15*60+40||G.t-TRK.t0>150;const waited=G.t-TRK.t0>40;/* 실을 게 없으면 40분, 길어도 2시간 반 뒤 출발(15:40 넘기지 않음) */
   if((full||(!fg&&waited)||late)&&!F4.load&&!onYard()&&!F4.useTruck)break}
  if(PH()!=='작업'&&PH()!=='점심'&&!F4.load&&!onYard()&&!F4.useTruck&&(TRK.mode==='load'||!F4.driverIn))break;
  yield}
 const fgN=TRK.bed.filter(b=>b.pal&&(b.pal.kind==='FB'||b.pal.kind==='FR'));TRK.state='out';TRK.mode='';
 LOG(`2동 트럭 출발 — 완제품 ${fgN.length}팔레트(브래킷 ${fgN.filter(b=>b.pal.kind==='FB').length} · 레일 랙 ${fgN.filter(b=>b.pal.kind==='FR').length}) 싣고 계근대 지나 나감`,'flow');
 for(const b of fgN)shipped(b.pal);FIN.frt+=350000;
 yield* drive(rAtSlice(R_OUT,0,R_OUT.D[R_OUT.P.findIndex(p=>p[1]>=47.3&&p[0]>=142.9)]||R_OUT.L*.8),6,false);
 while(vehIn(135,47.5,178,56)){yield}
 yield* drive(R_OUT,7,true,TRK.d);
 TRK.g.visible=false;TRK.state='away';TRK.bed.forEach(b=>{if(b.pal){TRK.g.remove(b.pal.g);b.pal=null}})}
function rAtSlice(r,a,b){return {P:r.P,D:r.D,L:b}}
const onYard=()=>U4.pose.x>113.8;
// drive()가 시작 거리부터 가게(나머지 길)
const _drive=drive;drive=function*(r,vmax,onRoad,d0){if(d0==null&&r.L===R_OUT.L&&TRK.dOut){d0=TRK.dOut}let d=d0||0;TRK.route=r;while(d<r.L-1e-3){if(G.stop&&!onRoad){yield;continue}const pose=rAt(r,d);
  const blk=vehAhead(pose,onRoad?12:9);let vt=blk?0:Math.min(vmax,Math.sqrt(2*1.6*Math.max(.05,r.L-d))+.3);TRK.v=TRK.v<vt?Math.min(vt,TRK.v+1.4*G.dt):Math.max(vt,TRK.v-3*G.dt);
  d=Math.min(r.L,d+TRK.v*G.dt);TRK.dOut=d;const q=rAt(r,d);TRK.g.position.set(q.x,0,q.z);TRK.g.rotation.y=q.yaw;yield}TRK.v=0};
function* truckBrain(){while(true){
  if(!TRK){if(S.VEH&&S.VEH.ready)TRK=mkTruck();else{yield;continue}}
  if(TRS.day!==G.day){TRS.day=G.day;TRS.i=TR_TIMES.findIndex(t=>t>G.t);if(TRS.i<0)TRS.i=TR_TIMES.length}
  if(TRS.i<TR_TIMES.length&&G.t>=TR_TIMES[TRS.i]&&PH()==='작업'){TRS.i++;const fgN=rackCnt('FB')+rackCnt('FR')+LINES.filter(L=>L.tail&&L.tail.n>=CAP[L.tail.kind]).length;if(!needIn().length&&fgN<2){LOG(`2동 용차 ${hm(TR_TIMES[TRS.i-1])}편 — 가져올 부품·실을 완제품이 없어 안 부름`);continue}TRK.dOut=0;yield* truckTrip();TRK.dOut=0;continue}
  yield}}
const TRG=truckBrain();
// ================= 9) 작업자(라인 10명 + 지게차 3호기 운전원 1명) =================
// 작업자 명단·만들기는 staff2.js(본체보다 먼저 불러옴 — 사람 모형 만들 때 같이)
function* holdStop(w){while(G.stop||G.fire){S.play(w,'Idle');yield}}
// 결원 겸임: 오늘 안 나온 사람(결근·다침·휴가) 자리는 같은 라인에서 가장 가까운 사람이 같이 봄(같은 줄 먼저, 그다음 가벼운 공정)
const opOf=t=>S.W.find(o=>o.site2&&o.role==='2동 조립'&&o.idx===STN.indexOf(t));
const drvOf=i=>S.W.find(o=>o.role==='2동 지게차'&&o.idx===i);
const drvAbsent=(i=0)=>{const d=drvOf(i);return !d||d.dead||d.absent>0};
const anyDrvAbsent=()=>drvAbsent(0)||drvAbsent(1);
const SUB_IDX=9;// 대신 운전(지게차 면허): 시트레일 ④ 포장 담당 — 그 자리는 ③이 겸임(3호기 운전원이 없으면 3호기, 아니면 4호기)
const present=t=>{const o=opOf(t);return !!o&&!o.dead&&!(o.absent>0)&&!(STN.indexOf(t)===SUB_IDX&&anyDrvAbsent())};
function coverOf(t){const c=t.L.st.filter(q=>q!==t&&present(q));c.sort((a,b)=>(a.leg===t.leg?0:1)-(b.leg===t.leg?0:1)||Math.abs(a.x-t.x)-Math.abs(b.x-t.x));return c[0]||null}
const waiting=t=>t.L.units.some(u=>u.stage===t.i&&Math.abs(u.s-t.s)<1e-3);
function* brainLine(w){const own=STN[w.idx];if(!own){while(!w.wantBreak)yield;return}
 if(w.idx===SUB_IDX&&anyDrvAbsent()){const K=drvAbsent(0)?K3:K4;if(w._subLog!==G.day){w._subLog=G.day;LOG(`2동 지게차 ${K.no}호기 운전원 결원 — ${w.name}(시트레일 ④, 지게차 면허)이 대신 운전, ④는 ③이 겸임`)}yield* driveK(w,K);return}
 let st=own,a=0,idle=true,noted=-1;
 while(true){yield* holdStop(w);if(w.wantBreak)return;
  const mine=[own,...own.L.st.filter(t=>t!==own&&!present(t)&&!t.relief&&coverOf(t)===own)];
  if(mine.length>1&&noted!==G.day){noted=G.day;LOG(`${own.L.name} — ${mine.slice(1).map(t=>t.no).join('·')} 공정 결원, ${w.name}(${own.no})이 같이 봄(겸임)`)}
  // 지금 자리에 일이 없으면 기다리는 토트가 있는 다른 맡은 자리로(뒤 공정 먼저)
  if(!waiting(st)){const nx=mine.filter(waiting).sort((a,b)=>b.i-a.i)[0];if(nx&&nx!==st)st=nx;else if(!mine.includes(st))st=own}
  if(w.root.position.distanceTo(st.spot)>.7){yield* S.walk(w,st.spot.clone());S.face(w,st.face);continue}
  if(working()&&stationWork(st,w,G.dt)){if(idle){idle=false;a=0}if((a+=G.dt)>1.6){a=0;S.replay(w,'PickUp')}}else if(!idle){idle=true;S.play(w,'Idle')}
  yield}}
// 지게차 운전원: 운전원 출입문 밖(94.5,-17.5)까지 걸어와 문 열고 몇 걸음 들어가 탐 → 일 → 점심·퇴근엔 세우고 내림
function* straightWalk(w,to){const p=w.root.position;S.play(w,'Walk');while(true){const dx=to.x-p.x,dz=to.z-p.z,L=Math.hypot(dx,dz);if(L<.05)break;const st=Math.min(L,1.2*G.dt);p.x+=dx/L*st;p.z+=dz/L*st;w.root.rotation.y=Math.atan2(dx,dz);yield}S.play(w,'Idle')}
// 지게차 운전원: 자기 운전원 출입문 밖까지 걸어와 문 열고 몇 걸음 들어가 탐 → 일 → 점심·퇴근엔 주차 자리에 세우고 충전기 꽂고 내림
function* driveK(w,K){const F=K.F,gate=K.no===3?S2.drvGate:S2.drvGate4,open=K.no===3?-PI/2:PI/2;F.driver=w;
 yield* S.walk(w,K.door.clone());S.face(w,K.no===3?PI/2:0);
 if(!F.driverIn){gate.rotation.y=open;yield* straightWalk(w,K.seatSide);gate.rotation.y=0;w.root.visible=false;F.driverIn=true;F.goHome=false;if(K.seat)K.seat.root.visible=true;LOG(`2동 지게차 ${K.no}호기 운전원 ${w.name} 탑승 — 운전 전 점검`)}
 while((PH()==='작업'&&!w.wantBreak)||(K.no===4&&PH()==='퇴근'&&truckHere()&&G.t<17*60)){yield}/* 4호기: 트럭이 아직 서 있으면 다 보낼 때까지(17시까지) 남아서 상하차 */
 F.goHome=true;while(!(F.parked&&!F.load&&Math.hypot(K.U.pose.x-K.park.x,K.U.pose.z-K.park.z)<.4)){yield}
 F.driverIn=false;if(K.seat)K.seat.root.visible=false;w.root.position.set(K.seatSide.x,.15,K.seatSide.z);w.root.visible=true;LOG(`2동 지게차 ${K.no}호기 — 주차·충전기 꽂고 운전원 ${w.name} 내림`);
 gate.rotation.y=open;yield* straightWalk(w,K.door);gate.rotation.y=0;F.goHome=false}
function* brainDriver(w){yield* driveK(w,w.idx===1?K4:K3)}
// 2동 작업자 TBM: 2동 안 TBM 구역(x 57.5~65.5, z 6~12, stage2.js) — 반원으로 섬(가운데 앞 61.5, 7)
const TBMC=V(61.5,0,7.2);let tbmLog=-1;
window.TBM_C=w=>w.site2?TBMC:null;
window.TBM_AT=w=>{if(!w.site2)return null;if(PH()!=='출근'&&PH()!=='TBM'){/* TBM이 이미 끝났으면 바로 자기 자리로 */const st=w.role==='2동 조립'?STN[w.idx]:null;const p=st?st.spot.clone():(w.idx===1?K4:K3).door.clone();return {p,c:p.clone().add(V(0,0,st&&st.leg==='B'?-1:1))}}const k=S.W.filter(o=>o.site2).indexOf(w),n=S.W.filter(o=>o.site2).length;const a=PI*(.15+.7*k/Math.max(1,n-1));
 if(tbmLog!==G.day){tbmLog=G.day;LOG('[TBM] 2동 조(브래킷 3·4라인·시트레일·지게차 3호기) — 2동 TBM 구역에서 오늘 작업·위험 요인 확인(지게차 구역 출입 금지, 끼임·리벳 소음 보호구)')}
 return {p:V(TBMC.x+Math.cos(a)*3.0,0,TBMC.z+Math.sin(a)*3.0+.6),c:TBMC}};
Object.assign(S2,{opOf,present,stationWork,waiting,working,straightWalk});
window.ROLE_BRAIN_X=Object.assign(window.ROLE_BRAIN_X||{},{'2동 조립':brainLine,'2동 지게차':brainDriver});
// 운전석에 앉은 모습(1·2호기와 같은 방식)
(function mkSeat(){if(!S.TPL||!S.TPL.worker_m){setTimeout(mkSeat,500);return}for(const K of FKS){try{const st=S.makePerson('worker_m',{Shirt:'#25304a',Pants:'#232c40',Vest:'#e06a1c',Hat:'#f5f5f5',Skin:'#d9a37a',Hair:'#2b1d14'});K.fk.add(st.root);st.root.position.set(0,.55,-.35);st.root.scale.setScalar(1);st.root.rotation.y=0;st.root.visible=false;S.replay(st,'SitDown');S.extras.push(Object.assign(st,{role:'2동 지게차 좌석',fixed:true,brain:(function*(){while(true)yield})()}));K.seat=st}catch(e){console.warn('fk seat',e)}}})();
// ================= 10) 처음 상태(첫날 아침: 랙에 부품, 라인 머리·꼬리 채움) =================
function initStock(){LINES.forEach(L=>{const k=L.kind==='B'?'PB':'PR';const h=mkPal(k);h.g.position.set(L.headT.x,FY,L.headT.z);L.head=h;const t=mkPal(L.kind==='B'?'EP':'ER',1);t.g.position.set(L.tailT.x,FY,L.tailT.z);L.tail=t});
 const put=k=>{const r=rackFree();if(!r)return;const p=mkPal(k);p.g.position.set(r.p.x,r.h,r.p.z);r.pal=p};
 for(let i=0;i<3;i++)put('PB');for(let i=0;i<2;i++)put('PR');for(let i=0;i<3;i++)put('ER');for(let i=0;i<2;i++)put('EP')}
initStock();
// ================= 11) 매 틱 =================
let ready=false;
(window.MACH_X=window.MACH_X||[]).push(()=>{const dt=G.dt;if(!dt&&!G.skip)return;
 for(const L of LINES)lineTick(L,dt);
 for(const K of FKS)K.U.supervise(!!K.F.driverIn&&!K.F.parked&&K.F.task!=='idle'&&K.F.task!=='park');FKG3.next();FKG4.next();TRG.next();elecTick();
 // 지게차 3호기 경광등: 움직일 때 깜빡
 for(const K of FKS)K.bk.material.emissive.set(K.F.driverIn&&(G.simT*3|0)%2?'#ff6f00':'#000')});
// ================= 12) 저장(재고·누계) =================
function sget(){const pk=p=>p?[p.kind,p.n,p.qc||null]:null;return {v:1,lines:LINES.map(L=>({made:L.made,mDay:L.mDay,head:pk(L.head),tail:pk(L.tail)})),rack:RACK.map(r=>pk(r.pal)),fin:Object.assign({},FIN),days:S2.days,trs:{day:TRS.day,i:TRS.i}}}
function sset(o){if(!o||o.v!==1)return;try{
 const mk=(a,x,y,z)=>{if(!a)return null;const p=mkPal(a[0],a[1]);if(a[2])p.qc=a[2];p.g.position.set(x,y,z);return p};
 LINES.forEach((L,i)=>{const s=o.lines[i];if(!s)return;L.made=s.made||0;L.mDay=s.mDay||{};[['head',L.headT],['tail',L.tailT]].forEach(([w,T])=>{if(L[w])scene.remove(L[w].g);L[w]=mk(s[w],T.x,FY,T.z)});L.units.forEach(u=>scene.remove(u.g));L.units=[]});
 RACK.forEach((r,i)=>{if(r.pal)scene.remove(r.pal.g);r.pal=mk(o.rack[i],r.p.x,r.h,r.p.z)});
 Object.assign(FIN,o.fin||{});S2.days=o.days||{};if(o.trs&&o.trs.day===G.day){TRS.day=o.trs.day;TRS.i=o.trs.i}
}catch(e){console.warn('stage2a load',e)}}
(function reg(){if(!window.SAVE||!SAVE.register){setTimeout(reg,600);return}SAVE.register('stage2a',sget,sset)})();
STG.lines=true;STG.fk4=true;
})();
