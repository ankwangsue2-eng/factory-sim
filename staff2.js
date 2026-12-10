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
// 2-b2(2026-12-10): 사무직 5명 — 2단계 68명(상시 50명 넘음 → 보건관리자 법정 선임, 산안법 시행령 별표5) + 생산관리·구매·자재·영업·인사·총무(STAGE2.md 2-2)
// 사무동 책상(site.js OSEAT.desk) · 보건관리자는 복지관 3층 보건실 책상. 사무직 하루는 site.js officeWork가 역할별로 맡음. index.html이 사무직(OFF) 만든 바로 뒤에 OFF_EXTRA를 부름.
window.OFF_STAFF2=[['생산관리','suit',{Black:'#34404f',Shirt:'#eef2f6',Details:'#2e5d8a'},'정민재',7*60+30,'M'],
 ['구매·자재','worker_f',{Shirt:'#cfd8dc',Pants:'#37474f',Vest:'#90a4ae',Hair:'#2b1d16'},'한소영',7*60+33,'F'],
 ['영업','suit',{Black:'#263238',Shirt:'#ffffff',Details:'#8e2430'},'강민석',7*60+36,'M'],
 ['인사·총무','worker_f',{Shirt:'#e1bee7',Pants:'#3e2a47',Vest:'#ce93d8',Hair:'#3e2723'},'이수정',7*60+39,'F'],
 ['보건관리자','worker_f',{Shirt:'#33415c',Pants:'#2b3445',Vest:'#1b8a2e',Hat:'#ffffff',Hair:'#2b1d16'},'배지현',7*60+20,'F']];
(window.OFF_EXTRA=window.OFF_EXTRA||[]).push(function(o){const {makePerson,V,SK,OFF,extras,officeDay}=o;window.OFF_STAFF2.forEach(([role,tpl,col,name,arrive,sex],k)=>{const p=makePerson(tpl,Object.assign({Skin:SK[(k+1)%SK.length],Hair:'#222'},col));
 const w=Object.assign(p,{role,name,sex,car:V(-17+k*1.5,0,34),arrive,absent:0,dead:false,state:'home',off2:true});w.brain=officeDay(w);OFF.push(w);extras.push(w)})});
