// 다른 동 작업자 명단(staff2.js) — index.html 본체보다 먼저 불러옴(사람 모형을 만들 때 같이 만들어야 성격·보호구·머리 모양·저장 등 다른 모듈이 처음부터 알아봄)
// 2동 2-a(stage2a.js): 라인 공정 10자리(브래킷 3·4라인 ①②③, 시트레일 ①②③④) + 지게차 3·4호기 운전원 2명. 일하는 뇌는 stage2a.js의 ROLE_BRAIN_X.
(function(){
const NAMES_M=['권태윤','남궁현','석진우','유병철','하승민','차동규','백민호','표재성','윤기석'],NAMES_F=['곽민지','손예린','양지혜','도수연'];
const STAFF=[];for(let i=0;i<10;i++)STAFF.push(['2동 조립',i,i%3===1?'F':'M']);STAFF.push(['2동 지게차',0,'M']);STAFF.push(['2동 지게차',1,'M']);/* 4호기 운전원(광수 OK 2026-12-10) */
/* 2-b1(2026-12-10): 2동 반장 1·예비(교대) 2·품질 검수원 2·자재 출하 사무 1 — 이름 직접 */
const NAMED=[['2동 반장',0,'M','조성훈'],['2동 예비',0,'M','문경호'],['2동 예비',1,'F','신혜진'],['2동 검수',0,'F','고은비'],['2동 검수',1,'M','나재욱'],['2동 물류',0,'F','송다인']];
window.STAFF2=STAFF;
(window.W_EXTRA=window.W_EXTRA||[]).push(function(addW,WK){let m=0,f=0;for(const [role,idx,sex] of STAFF){const w=addW(role,idx,sex==='F'?'worker_f':'worker_m',WK('#545d69'));w.name=sex==='F'?NAMES_F[f++%NAMES_F.length]:NAMES_M[m++%NAMES_M.length];w.sex=sex;w.site2=true}
 for(const [role,idx,sex,nm] of NAMED){const w=addW(role,idx,sex==='F'?'worker_f':'worker_m',WK(role==='2동 반장'?'#2f3a4a':'#545d69',role==='2동 반장'?'#1e88e5':'#f5f5f5'));w.name=nm;w.sex=sex;w.site2=true}});
})();
