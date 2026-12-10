// 불 나면 공장 전체 문 열림(fireopen.js) — 2026-12-10 광수 승인
// "불이야!"(발견) 또는 비상벨(경보) 순간부터 불이 꺼질 때까지:
//  - 작업 중지(G.stop) → 가드레일 비상문(response.js GTS)·지게차 구역 칸(index.html flowTick) 열림, 지게차는 trigger 때부터 그 자리 정지(fire.js fkHold)
//  - 출입동·복지관·정문 옆 방 등 모든 여닫이문(facilities.js·welfare.js DOORS)·출입카드 문 열린 채 고정(FIREOPEN.on을 문 코드가 봄)
//  - 출입 구역 표(access.js: 주방·탈의실·화장실·경비 전용실 등) 잠시 풀림 — 대피는 아무 문이나 지나감
//  - 정문 차단기는 site.js crisis()로 이미 올라가 있음(불·사고 때)
//  - 걷는 길: 지게차 구역 벌점(COSTP)을 끔(index.html walk0) → 대피·초기 진화하는 사람이 지게차 길을 가로질러 가장 가까운 비상구·소화기로 곧장
//  - 방화문·방화셔터: 지금 공장 모형에는 없음(출입구·입출고장 셔터는 밤 잠금용 셔터라 낮엔 열려 있음) — 생기면 '닫히되 사람은 밀고 지나감(쪽문)'을 여기 붙일 것
(function(){
'use strict';
const S=window.SIM;if(!S||!S.G)return;const G=S.G;
const FO=window.FIREOPEN={on:false,since:null,count:0};
function step(){const F=S.FIRE&&S.FIRE.state;const want=!!(G.fire&&F&&F.active&&(F.found||F.alarm));
 if(want&&!FO.on){FO.on=true;FO.since=G.simT;FO.count++;G.stop=true;
  try{S.log('화재 — 작업 중지, 모든 출입문·출입카드 문·차단기·가드레일 비상문 자동 개방, 지게차 그 자리 정지(대피·초기 진화는 지게차 길 가로질러 곧장)','bad')}catch(e){}}
 else if(!want&&FO.on&&!G.fire){FO.on=false;FO.since=null;try{S.log('화재 종료 — 출입문 자동 개방 해제(평소대로 다가가면 열림·출입카드)','flow')}catch(e){}}}
// 불을 맡은 사람(발견·신고·소화기·소화전 — fire.js take()로 exempt+override): 경보 전이라도 지게차 구역을 관계자처럼 곧장 지나감(관계자 격자 + 벌점 없음)
const AUTH=new Set();
function crew(){const F=S.FIRE&&S.FIRE.state;if(F&&F.active){for(const w of S.W){if(w.exempt&&w.override&&w.root.visible&&!AUTH.has(w)&&!(window.REACT&&REACT.RX&&REACT.RX.has(w))){/* reaction.js(라) 반응 중인 구경꾼은 관계자 길 안 줌 */AUTH.add(w);w._foAuth={a:w._auth};w._auth=true;w.replan=true}}}
 else if(AUTH.size){for(const w of AUTH){if(w._foAuth){w._auth=w._foAuth.a;w._foAuth=null}}AUTH.clear()}}
(function loop(){requestAnimationFrame(loop);try{step();crew()}catch(e){}})();
// 걸어서 가는 거리 지도(한 점에서 모든 칸까지, 8방향) — 소화기 고를 때 직선 대신 실제 걸음으로(가드레일 돌아가는 길까지 셈)
const NG=()=>window.NAVG||{GW:168,GX0:-42,GZ0:-27,CS:.5};/* 격자 크기는 index.html window.NAVG에서 읽음(2동 등으로 넓어짐) */
function field(g,x,z){const {GW,GX0,GZ0,CS}=NG();const GH=g.length/GW|0;const D=new Float32Array(g.length).fill(1e9);let i0=Math.round((x-GX0)/CS),j0=Math.round((z-GZ0)/CS);
 let k0=-1;for(let r=0;r<10&&k0<0;r++)for(let a=-r;a<=r&&k0<0;a++)for(const [di,dj] of [[a,-r],[a,r],[-r,a],[r,a]]){const i=i0+di,j=j0+dj;if(i<0||j<0||i>=GW||j>=GH)continue;if(!g[j*GW+i]){k0=j*GW+i;break}}
 if(k0<0)return D;D[k0]=0;const B=[[k0]];const NB=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
 for(let b=0;b<B.length;b++){const L=B[b];if(!L)continue;for(let q=0;q<L.length;q++){const k=L[q];const d=D[k];if(Math.floor(d*2)!==b)continue;const i=k%GW,j=k/GW|0;
  for(const [di,dj,c] of NB){const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=GW||nj>=GH)continue;const nk=nj*GW+ni;if(g[nk])continue;if(di&&dj&&(g[j*GW+ni]||g[nj*GW+i]))continue;const nd=d+c*CS;if(nd<D[nk]){D[nk]=nd;const nb=Math.floor(nd*2);(B[nb]||(B[nb]=[])).push(nk)}}}}
 return D}
function at(D,v){const {GW,GX0,GZ0,CS}=NG();const i=Math.round((v.x-GX0)/CS),j=Math.round((v.z-GZ0)/CS);let best=1e9;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const k=(j+b)*GW+i+a;if(D[k]<best)best=D[k]}return best}
// 소화기 고르기: (사람→소화기 걸음) + 0.7×(소화기→불 걸음). fire.js pickExt가 부름
FO.pickExt=function(w,EXT,base){const g=(S.gridFor?S.gridFor(w):S.gridP);if(!g)return null;const Dw=field(g,w.root.position.x,w.root.position.z),Df=field(g,base.x,base.z);
 let b=null,bd=1e9;for(const e of EXT){if(e.taken||e.used||!e.body||e.body.parent!==e.g)continue;const df=e.stand.distanceTo(base);if(df<1.6)continue;const d=at(Dw,e.stand)+at(Df,e.stand)*.7;if(d<bd){bd=d;b=e}}FO.lastPick={w:w.name,d:+bd.toFixed(1)};return b};
})();
