// 지하 1층 방화구획(dept_b1fire.js) — 2026-12-12 본계정 공용 물건 직원 B, 잠금 dept:B1방화(팀장 · 광수 16:59 "지하 1층에 전부 다 일 시켜").
// 방화 셔터·방화문 = 공용 부품(다른 층도 shutter(H,…)를 그대로 부르면 됨). 지하 1층 구획선 자료는 아래 B1_SHUT(광수 OK 뒤 켬, docs/dept/승인/).
// 근거: 바닥 면적 1,000 ㎡(스프링클러 있으면 3,000 ㎡)마다 방화구획 · 출입구 60분+·60분 방화문 · 방화셔터 — 건축물방화구조규칙 14조 해설(2차 자료).
//       법 원문(law.go.kr)은 화면이 안 열려 못 봄 [법 원문 미확인] — /home/claude/ws/research/b1back/보고.md 1장.
(function(G){
'use strict';
// 방화 셔터 하나: 줄 가운데 시작점(x,z)에서 축(ax 'x'|'z') 쪽으로 길이 ln. 열린(말려 올라간) 모습:
//  천장 바로 밑 셔터 상자(천장 마감색)(차콜 강판, 앞 점검 뚜껑 줄) · 양 끝 세로 가이드 레일(ㄷ자 강재, 바닥까지) · 바닥 셔터 내려오는 자리 = 노랑 바탕 + 검정 빗금(물건 금지) · 한쪽 레일 옆 연동 제어함(회색 + 빨간 표시등)
function shutter(H,x,z,ln,ax,o){o=o||{};const {A,obox,face,paintQ,cylA,stamp,mark,OBJS,watt}=H;const V=(a,y,b)=>[a,y,b];
 const ux=ax==='x'?1:0,uz=ax==='x'?0:1,nx=-uz,nz=ux,cx=x+ux*ln/2,cz=z+uz*ln/2;const yb=o.yb||Math.max(3.0,(H.F.h||4)-.62),hb=.36;/* 상자 = 천장 바로 밑(층 높이 − 0.26 m가 윗면, 광수·팀장 12/12 '골대처럼 보임') */
 const CH='#3A3836',ST='#8E9196';
 obox(cx,cz,ux,uz,ln+.24,.36,yb,hb,'#CFCBC4',{blk:false,top:'#BDB9B1'});face(A.solid,[V(cx-ux*ln/2-nx*.04,yb-.002,cz-uz*ln/2-nz*.04),V(cx+ux*ln/2-nx*.04,yb-.002,cz+uz*ln/2-nz*.04),V(cx+ux*ln/2+nx*.04,yb-.002,cz+uz*ln/2+nz*.04),V(cx-ux*ln/2+nx*.04,yb-.002,cz-uz*ln/2+nz*.04)],[0,-1,0],CH);/* 셔터 상자(천장 마감색 — 천장 속 상자가 보 밑으로 내려온 모습) + 밑면 셔터 나오는 검은 틈 */
 for(const e of [0,1]){const px=x+ux*(e?ln:0),pz=z+uz*(e?ln:0),sg=e?1:-1;
  obox(px+ux*sg*.05,pz+uz*sg*.05,ux,uz,.1,.16,0,yb,ST,{blk:false,noTop:1});face(A.solid,[V(px-nx*.081,.02,pz-nz*.081),V(px+nx*.081,.02,pz+nz*.081),V(px+nx*.081,yb,pz+nz*.081),V(px-nx*.081,yb,pz-nz*.081)],[-ux*sg,0,-uz*sg],'#2B2D30');/* 가이드 레일(강재 + 셔터 쪽 검은 홈 면) */
  stamp(px+ux*sg*.05,pz+uz*sg*.05,ux,uz,.06,.09)}
 {/* 바닥: 노랑 바탕 0.5 m 띠 + 검정 빗금(0.6 m마다) */paintQ(cx,cz,ux,uz,ln,.5,.012,'#D9B23A');const n=Math.max(2,Math.floor(ln/.6));for(let i=0;i<n;i++){const u=-ln/2+(i+.5)*ln/n;const P=(a,b)=>V(cx+ux*(u+a)+nx*b,.015,cz+uz*(u+a)+nz*b);face(A.paint,[P(-.16,-.25),P(-.04,-.25),P(.16,.25),P(.04,.25)],[0,1,0],'#2B2D30')}}
 if(!o.noCtl&&ln>5){const px=x-ux*.32,pz=z-uz*.32;obox(px,pz,ux,uz,.06,.26,1.35,.34,'#C9CCCA',{blk:false});face(A.glow,[V(px+nx*.131-ux*.02,1.6,pz+nz*.131-uz*.02),V(px+nx*.131+ux*.02,1.6,pz+nz*.131+uz*.02),V(px+nx*.131+ux*.02,1.64,pz+nz*.131+uz*.02),V(px+nx*.131-ux*.02,1.64,pz+nz*.131-uz*.02)],[nx,0,nz],'#C9574A');/* 연동 제어함 + 빨간 표시등(넓은 셔터만 — 삼각형 아낌) */}
 if(!OBJS['방화셔터'])mark('방화셔터',cx,yb,cz,nx,nz)}
// 지하 1층 구획선(구획안 그림 /home/claude/ws/macB_shots/B1_방화구획안.png) — [x,z,길이,축]. 광수 OK 12/12 17:44 '하고'(9곳) → ON
const B1_SHUT=[[302,-47.6,3.6,'z'],[302,-16,4,'z'],[305,13.9,5.3,'z'],[270.5,-14,9.5,'x'],[254.6,-14,9.4,'x'],[320,-14,9.5,'x'],[336,-14,4.8,'x'],[308,-64.1,4.1,'z'],[305,29.6,5.2,'z']];/* 2안 평면(3e675fd)에 맞춤: 북쪽 둘레 길 x 308(검품 창고 동쪽 벽 줄), 남쪽 바깥 둘레 길 x 305(디저트 2·베이커리 2 사이 벽 줄), 서쪽 둘레 길은 대차 자리 포함 9.4 m */
const API={ON:true,B1_SHUT,shutter,
 draw(H){if(!API.ON||H.F.n!=='B1')return;for(const s of B1_SHUT)shutter(H,s[0],s[1],s[2],s[3])}};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else G.DEPT_B1FIRE=API;
})(typeof window!=='undefined'?window:globalThis);
