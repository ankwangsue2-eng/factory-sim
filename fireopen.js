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
(function loop(){requestAnimationFrame(loop);try{step()}catch(e){}})();
})();
