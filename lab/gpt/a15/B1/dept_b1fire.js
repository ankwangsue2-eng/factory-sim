// 지하 1층 방화구획(dept_b1fire.js) — 2026-12-12 본계정 공용 물건 직원 B, 잠금 dept:B1방화(팀장 · 광수 16:59 "지하 1층에 전부 다 일 시켜").
// 방화 셔터·방화문 = 공용 부품(다른 층도 shutter(H,…)를 그대로 부르면 됨). 지하 1층 구획선 자료는 아래 B1_SHUT(광수 OK 뒤 켬, docs/dept/승인/).
// 근거: 바닥 면적 1,000 ㎡(스프링클러 있으면 3,000 ㎡)마다 방화구획 · 출입구 60분+·60분 방화문 · 방화셔터 — 건축물방화구조규칙 14조 해설(2차 자료).
//       법 원문(law.go.kr)은 화면이 안 열려 못 봄 [법 원문 미확인] — /home/claude/ws/research/b1back/보고.md 1장.
(function(G){
'use strict';
// 방화 셔터 하나: 줄 가운데 시작점(x,z)에서 축(ax 'x'|'z') 쪽으로 길이 ln. 열린(말려 올라간) 모습:
//  천장 바로 밑 셔터 상자(천장 마감색)(차콜 강판, 앞 점검 뚜껑 줄) · 양 끝 세로 가이드 레일(ㄷ자 강재, 바닥까지) · 바닥 셔터 내려오는 자리 = 노랑 바탕 + 검정 빗금(물건 금지) · 한쪽 레일 옆 연동 제어함(회색 + 빨간 표시등)
function shutter(H,x,z,ln,ax,o){o=o||{};const {A,obox,face,paintQ,cylA,stamp,mark,OBJS,LABELS,PAL}=H;const V=(a,y,b)=>[a,y,b];
 const ux=ax==='x'?1:0,uz=ax==='x'?0:1,nx=-uz,nz=ux,cx=x+ux*ln/2,cz=z+uz*ln/2;const WH=o.wallH||1.2;/* 층 보기는 벽을 1.2 m에서 자름 — 셔터 상자(천장 속)는 천장과 같이 안 보임(팀장 12/12 '골대'), 레일도 잘린 벽 높이까지만 */
 const ST='#8E9196';
 for(const e of (o.cust?[]:[0,1])){/* 손님 길은 세운 레일 없음(트인 매장이라 줄 끝에 벽이 없어 레일이 혼자 섬 — 셔터 상자·레일은 천장 속) */const px=x+ux*(e?ln:0),pz=z+uz*(e?ln:0),sg=e?1:-1;
  obox(px+ux*sg*.05,pz+uz*sg*.05,ux,uz,.1,.16,0,WH,ST,{blk:false,top:'#6A645C'});face(A.solid,[V(px-nx*.081,.02,pz-nz*.081),V(px+nx*.081,.02,pz+nz*.081),V(px+nx*.081,WH,pz+nz*.081),V(px-nx*.081,WH,pz-nz*.081)],[-ux*sg,0,-uz*sg],'#2B2D30');/* 가이드 레일(강재, 잘린 윗면 = 벽 단면 색) + 셔터 쪽 검은 홈 */
  stamp(px+ux*sg*.05,pz+uz*sg*.05,ux,uz,.06,.09);
  if(e===0){for(const sd of [-1,1]){const q=[px+ux*sg*.05+nx*sd*.082,pz+uz*sg*.05+nz*sd*.082];face(A.solid,[V(q[0]-ux*.05,.86,q[1]-uz*.05),V(q[0]+ux*.05,.86,q[1]+uz*.05),V(q[0]+ux*.05,1.0,q[1]+uz*.05),V(q[0]-ux*.05,1.0,q[1]-uz*.05)],[nx*sd,0,nz*sd],'#F4F1EA');LABELS.push({t:'방화셔터',x:q[0]+nx*sd*.004,z:q[1]+nz*sd*.004,y:.93,h:.03,kind:'wall',nx:nx*sd,nz:nz*sd,fg:PAL.red,small:1,g:1})}}}/* 한쪽 레일 양면 작은 '방화셔터' 표지(방화문 표지와 같은 틀) */
 if(o.cust){/* 손님 길(광수 12/13 00:23 '복도에 방지턱이 있고'): 노랑 빗금 띠 대신 바닥에 묻힌 가는 스테인리스 셔터 받침 줄 + 양옆 짙은 줄눈만(높이 0, 방지턱처럼 안 보임) */
  // Stop the inlaid strips at the circular sill. The surveyed shutter axis
  // is unchanged and no metal crosses the open shaft.
  function inlay(off,w,h,c){
   const X=cx+nx*off,Z=cz+nz*off
   let spans=[[-ln/2,ln/2]]
   for(const [u,v]of G.GATE14?.world()||[]){
    const d=Math.max(0,Math.abs((u-X)*nx+(v-Z)*nz)-w/2),r=G.GATE14.r+.007
    if(d>=r)continue
    const t=(u-X)*ux+(v-Z)*uz,l=Math.sqrt(r*r-d*d)
    spans=spans.flatMap(([a,b])=>[[a,Math.min(t-l,b)],[Math.max(a,t+l),b]]).filter(([a,b])=>b-a>.01)
   }
   for(const [a,b] of spans)paintQ(X+(a+b)*ux/2,Z+(a+b)*uz/2,ux,uz,b-a,w,h,c)
  }
  inlay(0,.06,.012,'#B9B6B0');for(const sd of [-1,1])inlay(sd*.045,.012,.0122,'#5A5650')
 }else{/* 직원 길: 노랑 바탕 0.5 m 띠 + 검정 빗금(0.6 m마다) */paintQ(cx,cz,ux,uz,ln,.5,.012,'#D9B23A');const n=Math.max(2,Math.floor(ln/.6));for(let i=0;i<n;i++){const u=-ln/2+(i+.5)*ln/n;const P=(a,b)=>V(cx+ux*(u+a)+nx*b,.015,cz+uz*(u+a)+nz*b);face(A.paint,[P(-.16,-.25),P(-.04,-.25),P(.16,.25),P(.04,.25)],[0,1,0],'#2B2D30')}}
 if(!OBJS['방화셔터'])mark('방화셔터',cx,.6,cz,nx,nz)}
// 지하 1층 구획선(구획안 그림 /home/claude/ws/macB_shots/B1_방화구획안.png) — [x,z,길이,축]. 광수 OK 12/12 17:44 '하고'(9곳) → ON
const B1_SHUT=[[302,-47.6,3.6,'z',1],[302,-16,4,'z',1],[305,13.9,5.3,'z',1],[270.5,-14,9.5,'x',1],[254.6,-14,9.4,'x'],[320,-14,9.5,'x',1],[336,-14,4.8,'x'],[308,-64.1,4.1,'z'],[305,29.6,5.2,'z']];/* 5번째 1 = 손님 길(바닥 띠 없이 묻힌 줄만, 광수 12/13 00:23) *//* 2안 평면(3e675fd)에 맞춤: 북쪽 둘레 길 x 308(검품 창고 동쪽 벽 줄), 남쪽 바깥 둘레 길 x 305(디저트 2·베이커리 2 사이 벽 줄), 서쪽 둘레 길은 대차 자리 포함 9.4 m */
const API={ON:true,B1_SHUT,shutter,
 draw(H){if(!API.ON||H.F.n!=='B1')return;for(const s of B1_SHUT)shutter(H,s[0],s[1],s[2],s[3],{cust:!!s[4]})}};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else G.DEPT_B1FIRE=API;
})(typeof window!=='undefined'?window:globalThis);
