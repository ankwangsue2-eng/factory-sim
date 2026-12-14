// 지하 1층 북쪽 후방 방 3D(2안, 광수 12/12 16:59 '지하 1층에 전부 다 일 시켜') — 검수장 · 냉장·냉동실 · 상온 창고 · 온라인 주문 포장실
// 방 벽·문은 dept_build가 평면 자료로 그림. 이 파일은 방 안 물건만(공용 함수 — 다른 층 후방 방도 그대로 부를 수 있음, RULES 4장 59 ①).
// 부르는 법(B1 반장이 dept_build/dept_food 쪽에 한 줄): DEPT_B1STORE.rooms(H, [{k:'검수장'|'냉장'|'냉동'|'상온'|'포장', r:[x0,z0,x1,z1], doors:[[x,z],…]}, …])
//   H = dept_build의 HX() 도구 묶음. 문 자리는 안 넣으면 H.DOORS에서 방 둘레에 붙은 문을 찾음(id 주면 그 방 문만).
// 물건 하나하나 = 실제 크기·실제 부품(지게차 수준 80점 목표), 삼각형은 아낌(B1 한도 8만): 바닥 쪽·벽 쪽 숨는 면은 안 그림(noEnds·noTop 등).
// 글자는 안 씀(표지 검사 ③ — 실제 표지 종류만): 온도창 숫자·라벨은 빛 칸·색 도형.
(function(G){
const C={ss:'#C9CCCE',ssD:'#9EA3A7',ssL:'#E2E4E5',chrome:'#B7BBBF',blk:'#2B2D30',dark:'#3A3D41',wood:'#9b7b55',box:'#b98b55',box2:'#c9a06a',white:'#EEEEEA',yel:'#C9A85A',safety:'#D9B23A',
 crate:['#3E7CB1','#4F8A5B','#C9A85A','#8E8B84'],basket:['#B23A2E','#3E7CB1','#4F8A5B'],silver:'#C4C7C9',glowG:'#7FC79A',glowR:'#C9574A',glowB:'#8EC3FF',panel:'#E7E7E3',rubber:'#3a3c40'};
// ---------- 틀: o = 뒤 왼쪽 모서리, a = 길이 방향, n = 앞(사람 서는 쪽) ----------
/* 가구 바닥 기록(겹침 검사 — 광수 12/13 ⑩ 핸드 파레트 위 수레 겹침): dept_food FOOT에 같이 */
const footB=(H,n,c,u,hl,hw)=>{const FD=G.DEPT_FOOD||(typeof require==='function'?(()=>{try{return require('./dept_food.js')}catch(e){return null}})():null);if(FD&&FD._footAdd)FD._footAdd(H,n,[c[0],c[1]],[u[0],u[1]],hl,hw)};
function frame(H,o,a,n){const W=(u,v)=>[o[0]+a[0]*u+n[0]*v,o[1]+a[1]*u+n[1]*v];
 const B=(u0,u1,v0,v1,y0,h,c,opt)=>{const p=W((u0+u1)/2,(v0+v1)/2);H.obox(p[0],p[1],a[0],a[1],Math.abs(u1-u0),Math.abs(v1-v0),y0,h,c,Object.assign({blk:false},opt||{}))};
 const F=(acc,u0,u1,v,y0,y1,c,back)=>{const p=W(u0,v),q=W(u1,v);const nr=back?[-n[0],0,-n[1]]:[n[0],0,n[1]];const pts=[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]];H.face(acc,back?pts.reverse():pts,nr,c)};/* 앞(또는 뒤)을 보는 판 한 장 */
 const T=(acc,u0,u1,v0,v1,y,c)=>{const a_=W(u0,v0),b_=W(u1,v0),c_=W(u1,v1),d_=W(u0,v1);H.face(acc,[[a_[0],y,a_[1]],[b_[0],y,b_[1]],[c_[0],y,c_[1]],[d_[0],y,d_[1]]],[0,1,0],c)};/* 위를 보는 판 */
 const L=(u,v,y0,y1,r,c,seg)=>{const p=W(u,v);H.cylA(H.A.solid,[p[0],y0,p[1]],[p[0],y1,p[1]],r,seg||4,c)};
 const stamp=(u0,u1,v0,v1,nm)=>{const p=W((u0+u1)/2,(v0+v1)/2);H.stamp(p[0],p[1],a[0],a[1],Math.abs(u1-u0)/2,Math.abs(v1-v0)/2);footB(H,nm||'창고물건',p,a,Math.abs(u1-u0)/2,Math.abs(v1-v0)/2)};
 return {W,B,F,T,L,stamp,o,a,n}}
const rng=seed=>{let s=(seed>>>0)||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)};
// 빛 숫자 칸(글자 대신): 7획 숫자 모양 막대 — 온도창·저울 표시창
function digits(H,fr,u0,v,y,h,val,col){const w=h*.55,t=h*.14;const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg','-':'g'};let u=u0;
 for(const ch of String(val)){const s=SEG[ch]||'';const bar=(a,b,y0,y1)=>fr.F(H.A.glow,u+a,u+b,v,y+y0,y+y1,col);
  if(s.includes('a'))bar(t,w-t,h-t,h);if(s.includes('g'))bar(t,w-t,h/2-t/2,h/2+t/2);if(s.includes('d'))bar(t,w-t,0,t);
  if(s.includes('f'))bar(0,t,h/2,h-t*.5);if(s.includes('b'))bar(w-t,w,h/2,h-t*.5);if(s.includes('e'))bar(0,t,t*.5,h/2);if(s.includes('c'))bar(w-t,w,t*.5,h/2);u+=w+t*1.2}}

// ================= 검수장 물건 =================
// 검수대: 스테인리스 작업대(1.8×0.8, 높이 0.85) · 아래 선반 · 다리 4(조절 발) · 탁상 저울(판 + 표시창) · 탐침 온도계 · 검수 서류판
function inspectTable(H,x,z,ax,az){const n=[-az,ax],L=1.8,D=.8;const fr=frame(H,[x-ax*L/2-n[0]*D/2,z-az*L/2-n[1]*D/2],[ax,az],n);const {B,F,T,L:Lg}=fr;
 B(0,L,0,D,.82,.035,C.ss,{top:C.ssL});F(H.A.solid,0,L,D+.002,.78,.82,C.ssD);/* 윗판 + 앞 테(접은 판) */
 B(.06,L-.06,.06,D-.06,.22,.025,C.ssD,{top:C.ss,noEnds:1});/* 아래 선반 */
 for(const [u,v] of [[.05,.05],[L-.05,.05],[.05,D-.05],[L-.05,D-.05]])Lg(u,v,0,.82,.02,C.ss,3)/* 다리 + 조절 발 */
 F(H.A.solid,0,L,.06,.85,1.17,C.ss);T(H.A.solid,0,L,0,.06,1.17,C.ssL);/* 뒤 턱(물 막이) */
 // 탁상 저울: 받침 + 스테인리스 판 + 기둥 + 표시창(빛 숫자)
 B(.15,.55,.25,.6,.855,.07,C.panel,{top:C.ssL});T(H.A.solid,.3,.4,.6,.65,1.15,C.dark);F(H.A.solid,.3,.4,.65,.855,1.12,C.dark);T(H.A.solid,.22,.48,.62,.68,1.26,C.dark);/* 탁상 저울: 몸통(위 스테인리스 판) + 기둥 + 머리 */
 F(H.A.solid,.24,.46,.681,1.14,1.24,'#1d2a22');digits(H,fr,.26,.684,1.16,.06,'125',C.glowG);
 // 탐침 온도계(손잡이 + 가는 탐침) + 서류판(집게)
 {const p=fr.W(1.0,.45),q=fr.W(1.25,.38);H.cylA(H.A.solid,[p[0],.87,p[1]],[q[0],.87,q[1]],.012,4,'#F2B25A');const r=fr.W(1.45,.33);H.cylA(H.A.fine,[q[0],.87,q[1]],[r[0],.865,r[1]],.003,3,C.ss)}
 B(1.25,1.6,.45,.72,.855,.008,'#8A6B50',{top:'#F4F1EA'});B(1.38,1.47,.66,.71,.863,.015,C.chrome);
 fr.stamp(0,L,0,D,'검수대');H.mark('검수대',x,.9,z,n[0],n[1])}
// 바닥 저울(1.2×1.2 판, 높이 8 cm, 경사 턱 양쪽) + 표시 기둥(1.0 m) + 표시창 + 바닥 노란 테
function floorScale(H,x,z,ax,az){const n=[-az,ax],S=1.2;const fr=frame(H,[x-ax*S/2-n[0]*S/2,z-az*S/2-n[1]*S/2],[ax,az],n);const {B,F,T}=fr;
 B(0,S,0,S,0,.08,'#7E8388',{top:'#8E9398'});/* 줄무늬 철판 */for(let i=1;i<6;i++)T(H.A.fine,i*S/6-.015,i*S/6+.015,.05,S-.05,.083,'#9EA3A8');
 for(const v of [-.35,S]){const a=fr.W(0,v),b=fr.W(S,v),c=fr.W(S,v+.35),d=fr.W(0,v+.35);const lo=v<0?[a,b]:[c,d],hi=v<0?[d,c]:[a,b];
  H.face(H.A.solid,[[lo[0][0],0,lo[0][1]],[lo[1][0],0,lo[1][1]],[hi[1][0],.08,hi[1][1]],[hi[0][0],.08,hi[0][1]]].map((p,i)=>p),[0,1,0],'#6E7378')}/* 양쪽 경사 턱(대차가 올라감) */
 for(const [u0,u1,v0,v1] of [[-.15,S+.15,-.5,-.42],[-.15,S+.15,S+.42,S+.5],[-.15,-.07,-.5,S+.5],[S+.07,S+.15,-.5,S+.5]])fr.T(H.A.paint,u0,u1,v0,v1,.012,C.safety);/* 노란 테 */
 const pu=S+.35,pv=S/2;fr.L(pu,pv,0,1.0,.03,C.dark,6);B(pu-.04,pu+.04,pv-.2,pv+.2,.02,.02,C.dark);/* 기둥 + 발판 */
 B(pu-.08,pu+.08,pv-.16,pv+.16,1.0,.22,C.panel,{top:C.panel});F(H.A.solid,pu-.081,pu-.081,0,0,0,C.panel);
 {const fr2=frame(H,fr.W(pu-.081,pv+.13),[n[0],n[1]].map(v=>-v),[-ax,-az]);fr2.F(H.A.solid,0,.26,0,1.04,1.18,'#1d2a22');digits(H,fr2,.03,.003,1.06,.08,'480',C.glowG)}
 fr.stamp(0,S,0,S,'바닥저울');H.mark('바닥저울',x,.1,z,n[0],n[1])}
// 평대차(대차, 0.9×0.6 판·바퀴 4·손잡이) — 대차 대기 칸에 세움
function dolly(H,x,z,ax,az,load,seed){const n=[-az,ax],L=.9,D=.6;const fr=frame(H,[x-ax*L/2-n[0]*D/2,z-az*L/2-n[1]*D/2],[ax,az],n);const {B,F,L:Lg}=fr;fr.stamp(0,L,0,D,'대차');
 B(0,L,0,D,.13,.04,'#2F5F8A',{top:'#3A6E9C'});for(const u of [.03,L-.15])F(H.A.solid,u,u+.12,D-.04,0,.12,C.rubber);/* 판 + 앞 바퀴 2(앞면) */
 Lg(L-.04,.06,.17,1.0,.014,C.chrome,3);Lg(L-.04,D-.06,.17,1.0,.014,C.chrome,3);{const p=fr.W(L-.04,.06),q=fr.W(L-.04,D-.06);H.cylA(H.A.solid,[p[0],1.0,p[1]],[q[0],1.0,q[1]],.014,3,C.chrome)}
 if(load){const R=rng(seed||7);const h=.3+R()*.35;B(.06,L-.12,.05,D-.05,.17,h,R()<.5?C.box:C.box2,{top:'#D2B48A'});fr.F(H.A.fine,.06,L-.12,D-.049,.17+h*.5,.17+h*.5+.012,'#8A6B50')}}
// 대차 대기 칸: 바닥 노란 칸(1.0×0.75 m 칸 n개, 점선 테) + 칸마다 대차(짐 반쯤)
function cartWait(H,x,z,ax,az,nb,seed){const n=[-az,ax],W_=1.0,D=1.5;const fr=frame(H,[x,z],[ax,az],n);const R=rng(seed||11);
 for(let i=0;i<=nb;i++)fr.T(H.A.paint,i*W_-.04,i*W_+.04,0,D,.012,C.safety);fr.T(H.A.paint,0,nb*W_,-.04,.04,.012,C.safety);fr.T(H.A.paint,0,nb*W_,D-.04,D+.04,.012,C.safety);
 for(let i=0;i<nb;i++){if(R()<.35)continue;const p=fr.W(i*W_+.5,D/2);dolly(H,p[0],p[1],n[0],n[1],R()<.7,(seed||11)+i)}/* 대차는 긴 쪽이 칸 깊이 방향 */
 H.mark('대차대기칸',x,.05,z,n[0],n[1])}
// 벽 온도·습도계(검수장·창고): 흰 판 0.3×0.2 + 빛 숫자 2줄 + 감지 구멍
function wallThermo(H,x,z,nx,nz,val){const fr=frame(H,[x+nz*.15,z-nx*.15],[-nz,nx],[nx,nz]);fr.B(0,.3,0,.03,1.45,.2,C.white,{top:C.white});
 fr.F(H.A.solid,.03,.27,.031,1.49,1.62,'#1d2a22');digits(H,fr,.05,.034,1.51,.09,val||'12',C.glowG);fr.F(H.A.fine,.2,.26,.034,1.46,1.48,'#8E8B84');
 H.watt&&H.watt('온도계',x,z,-nz,nx,.15);H.mark('온도계',x,1.5,z,nx,nz)}

// ================= 냉장·냉동실 물건 =================
// 철망 선반(스테인리스 와이어, 4단, 길이 L·깊이 0.6, 높이 1.9) + 단마다 플라스틱 상자(색 4가지, 일부 빈 곳)
function wireShelf(H,x,z,ax,az,L,seed,cold){const n=[-az,ax],D=.6;const fr=frame(H,[x-ax*L/2-n[0]*D/2,z-az*L/2-n[1]*D/2],[ax,az],n);const {F,T,L:Lg}=fr;const R=rng(seed||3);
 for(const u of [.02,L-.02])for(const v of [.02,D-.02])Lg(u,v,0,1.9,.013,C.chrome,3);/* 끝 기둥 4(가운데 기둥은 앞면 판) */if(L>1.5)F(H.A.fine,L/2-.012,L/2+.012,D,0,1.9,C.chrome);
 for(const y of [.15,.65,1.15,1.65]){T(H.A.solid,0,L,0,D,y,'#AEB3B8');F(H.A.fine,0,L,D,y-.03,y,C.ssD);/* 철망 단(위에서 보이는 판) + 앞 테 */
  let u=.03;while(u<L-.45){const w=.4+R()*.15;if(R()>.2){const h=.2+R()*.12,c=cold?['#3E7CB1','#4F8A5B','#EEEEEA','#C9A85A'][(R()*4)|0]:C.crate[(R()*4)|0];T(H.A.solid,u,u+w-.03,.04,D-.06,y+h,shadeT(c));F(H.A.solid,u,u+w-.03,D-.06,y+.005,y+h,c);
    if(cold&&R()<.4)F(H.A.fine,u+.04,u+w-.07,D-.058,y+.04,y+h-.04,'#F4F1EA')}u+=w}}/* 상자 = 윗면 + 앞면(숨는 면 안 그림) */
 fr.stamp(0,L,0,D,'철망선반');H.mark(cold?'냉장선반':'철망선반',x,1,z,n[0],n[1])}
const shadeT=c=>{const v=parseInt(c.slice(1),16);const f=x=>Math.min(255,Math.round(x*1.12));return '#'+[f(v>>16),f((v>>8)&255),f(v&255)].map(q=>q.toString(16).padStart(2,'0')).join('')};
// 냉각기(벽걸이 유닛 쿨러, 1.6×0.45×0.5, 천장 밑): 흰 몸통 + 앞 팬 2(검은 테·날개) + 아래 물받이 + 배관 2
function unitCooler(H,x,z,ax,az,yTop){const n=[-az,ax],L=1.6,D=.5,h=.45,y0=yTop-h-.05;const fr=frame(H,[x-ax*L/2,z-az*L/2],[ax,az],n);const {B,F}=fr;
 B(0,L,0,D,y0,h,C.white,{top:C.white});B(.05,L-.05,.05,D,y0-.06,.06,C.ssD,{noTop:1});/* 몸통 + 물받이 */
 for(const uc of [L*.3,L*.7]){const p=fr.W(uc,D+.005);for(let i=0;i<10;i++){const t0=i/10*Math.PI*2,t1=(i+1)/10*Math.PI*2,r=.17,yc=y0+h/2;const P=(t,rr)=>[p[0]+ax*Math.cos(t)*rr,yc+Math.sin(t)*rr,p[1]+az*Math.cos(t)*rr];
   H.face(H.A.solid,[[p[0],yc,p[1]],P(t0,r),P(t1,r)],[n[0],0,n[1]],i%2?C.blk:'#4A4D52')}const q=fr.W(uc,D+.008);H.cyl(q[0],q[1],.035,y0+h/2-.035,.07,C.dark,{seg:6,blk:false})}/* 팬(날개 띠·가운데 축) */
 for(const u of [.1,.22]){const p=fr.W(u,.05);H.cylA(H.A.solid,[p[0],y0,p[1]],[p[0],y0-.5,p[1]],.018,4,u<.2?'#C08A50':C.white)}/* 냉매관(구리)·물빠짐 관 */
 H.mark('냉각기',x,y0,z,n[0],n[1])}
// 비닐 커튼(문 안쪽, 불투명 연청 띠 20 cm·겹침 — 반투명 덩어리 금지 ⑭라 불투명) + 위 레일
function stripCurtain(H,x,z,ax,az,w,hh){const n=[-az,ax];const fr=frame(H,[x-ax*w/2,z-az*w/2],[ax,az],n);fr.B(-.05,w+.05,-.03,.03,hh,.06,C.ss);
 const k=Math.max(3,Math.round(w/.18));for(let i=0;i<k;i++){const u0=i*w/k+.01,u1=(i+1)*w/k-.01;const sh=(i%3===1)?.06:0;fr.F(H.A.solid,u0,u1,.02+sh,.1,hh,i%2?'#B9C8CF':'#AEBEC6');fr.F(H.A.solid,u0,u1,.02+sh,.1,hh,i%2?'#B9C8CF':'#AEBEC6',true)}
 H.mark('비닐커튼',x,1,z,n[0],n[1])}
// 문 옆 온도 표시창(밖 벽): 판 + 빛 숫자 + 경보등
function tempWindow(H,x,z,nx,nz,val,col){const fr=frame(H,[x+nz*.17,z-nx*.17],[-nz,nx],[nx,nz]);fr.B(0,.34,0,.03,1.5,.22,'#D8D6D0',{top:'#D8D6D0'});
 fr.F(H.A.solid,.03,.31,.031,1.54,1.68,'#1d2124');digits(H,fr,.05,.034,1.56,.1,val,col);{const p=fr.W(.17,.05);H.cyl(p[0],p[1],.035,1.76,.06,col===C.glowR?'#C9574A':C.glowG,{seg:6,blk:false,acc:H.A.glow})}
 H.watt&&H.watt('온도창',x,z,-nz,nx,.17);H.mark('온도창',x,1.6,z,nx,nz)}

// ================= 상온 창고 물건 =================
// 팔레트 짐(1.2×1.0 나무 팔레트 + 상자 덩이 + 감은 비닐 띠(불투명))
function pallet(H,x,z,ax,az,h,seed){const n=[-az,ax],L=1.2,D=1.0;const fr=frame(H,[x-ax*L/2-n[0]*D/2,z-az*L/2-n[1]*D/2],[ax,az],n);const {B,F,T}=fr;const R=rng(seed||5);
 B(0,L,0,D,.1,.04,C.wood,{top:'#AE8C64'});for(const u of [.05,L/2,L-.05])B(u-.05,u+.05,0,D,0,.1,'#8a6b48',{noTop:1});/* 윗판 + 받침 3 */
 if(h>0){const c=R()<.5?C.box:C.box2;B(.03,L-.03,.03,D-.03,.14,h,c,{top:'#D2B48A'});for(let y=.14+.3;y<.14+h-.05;y+=.3)F(H.A.fine,.03,L-.03,D-.029,y,y+.012,'#8A6B50');/* 상자 줄 */
  F(H.A.fine,.03,L-.03,D-.027,.14+h*.35,.14+h*.6,'#DCDCD8')}/* 감은 비닐 띠 */
 fr.stamp(0,L,0,D,'팔레트짐');H.mark('팔레트짐',x,.5,z,n[0],n[1])}
// 수동 지게차(핸드 팔레트 트럭): 포크 2(1.15 m) + 몸통(유압) + 손잡이 + 바퀴
function palletJack(H,x,z,ax,az){const n=[-az,ax];const fr=frame(H,[x-ax*.3,z-az*.3],[ax,az],n);const {B}=fr;/* x,z = 몸 가운데(손잡이 −0.55 ~ 포크 끝 1.15의 가운데) — 옛 판은 x가 포크 뿌리라 포크가 옆 물건으로 1.15 m 뻗어 겹쳤음(광수 12/13 ⑩) */fr.stamp(-.6,1.15,-.3,.3,'핸드팔레트');
 for(const v of [-.27,.11])B(0,1.15,v,v+.16,.04,.05,'#C33A2E',{top:'#D04A3C'});B(-.25,0,-.3,.3,.04,.1,'#C33A2E');B(-.3,-.15,-.12,.12,.12,.35,'#B0322A',{top:'#C33A2E'});
 {const p=fr.W(-.22,0),q=fr.W(-.55,0);H.cylA(H.A.solid,[p[0],.45,p[1]],[q[0],1.15,q[1]],.02,4,C.dark);const a=fr.W(-.55,-.15),b=fr.W(-.55,.15);H.cylA(H.A.solid,[a[0],1.15,a[1]],[b[0],1.15,b[1]],.02,4,C.blk)}
 {const p=fr.W(-.22,0);H.cyl(p[0],p[1],.08,0,.08,C.rubber,{seg:6,blk:false})}H.mark('핸드팔레트',x,.3,z,ax,az)}

// ================= 온라인 주문 포장실 물건 =================
// 포장대(1.8×0.9, 높이 0.9, 원목 윗판) + 위 선반 틀(1.6 m) + 테이프 커터 · 라벨 프린터 · 모니터 · 보냉재 상자 · 저울
function packTable(H,x,z,ax,az,seed){const n=[-az,ax],L=1.8,D=.9;const fr=frame(H,[x-ax*L/2-n[0]*D/2,z-az*L/2-n[1]*D/2],[ax,az],n);const {B,F,T,L:Lg}=fr;const R=rng(seed||9);
 B(0,L,0,D,.86,.04,'#B08A5E',{top:'#C9A57A'});B(.05,L-.05,.05,D-.05,.2,.02,C.ssD,{top:C.ss,noEnds:1});
 for(const [u,v] of [[.04,.04],[L-.04,.04],[.04,D-.04],[L-.04,D-.04]])Lg(u,v,0,.86,.022,C.dark,3);for(const u of [.04,L-.04])Lg(u,.04,.9,1.65,.018,C.chrome,3);
 T(H.A.solid,0,L,0,.32,1.645,C.ssL);F(H.A.solid,0,L,.32,1.62,1.645,C.chrome);T(H.A.solid,0,L,0,.3,1.24,C.ssL);F(H.A.solid,0,L,.3,1.22,1.24,C.chrome);/* 위 선반 2단(뒤쪽 0.3 m) */
 // 위 선반 물건: 상자 접힌 묶음·테이프 롤·보냉팩
 for(let u=.08;u<L-.3;u+=.38){const c=R()<.5?C.box2:'#D8D2C4';const h=.08+R()*.08;T(H.A.solid,u,u+.32,.03,.27,1.245+h,shadeT(c));F(H.A.solid,u,u+.32,.27,1.245,1.245+h,c)}/* 접은 상자 묶음 */
 for(let u=.15;u<L-.2;u+=.45)T(H.A.solid,u-.05,u+.05,.1,.2,1.67,'#C9B98A');/* 테이프 롤(위에서) */
 // 라벨 프린터(검은 상자 + 앞 라벨 나오는 틈 + 흰 라벨) · 모니터(받침·화면 빛) · 테이프 커터 · 열린 상자(보냉백 담는 중)
 B(1.35,1.65,.35,.6,.9,.16,C.blk,{top:'#3A3D41'});F(H.A.solid,1.4,1.6,.601,.94,1.0,'#F4F1EA');{const p=fr.W(1.5,.62);H.plate(H.A.glow,p[0],1.02,p[1],n[0],n[1],.03,.015,.005,C.glowG)}
 T(H.A.solid,.12,.24,.42,.52,.905,C.dark);F(H.A.solid,.03,.33,.4,1.08,1.3,C.blk,true);F(H.A.glow,.05,.31,.441,1.1,1.28,'#FFF8EE');{const p=fr.W(.18,.42);H.cylA(H.A.solid,[p[0],.9,p[1]],[p[0],1.08,p[1]],.02,3,C.dark)}/* 모니터: 받침 + 기둥 + 화면(앞 빛·뒤 검정) */
 B(.6,.72,.5,.62,.9,.07,'#B23A2E',{top:'#C33A2E'});T(H.A.solid,.62,.7,.52,.6,.975,'#C9B98A');
 B(.85,1.25,.35,.75,.9,.22,C.box,{noTop:1});T(H.A.solid,.87,1.23,.37,.73,1.02,C.silver);/* 열린 상자 + 안에 은색 보냉백 */
 fr.stamp(0,L,0,D,'포장대');H.mark('포장대',x,.9,z,n[0],n[1])}
// 장바구니 선반(철망 4단, 길이 L) + 바구니(빨·파·초 플라스틱, 손잡이) 줄
function basketShelf(H,x,z,ax,az,L,seed){const n=[-az,ax],D=.5;const fr=frame(H,[x-ax*L/2-n[0]*D/2,z-az*L/2-n[1]*D/2],[ax,az],n);const {F,T,L:Lg}=fr;const R=rng(seed||13);
 for(const u of [.02,L-.02])for(const v of [.02,D-.02])Lg(u,v,0,1.8,.013,C.chrome,3);
 for(const y of [.12,.55,.98,1.41]){T(H.A.solid,0,L,0,D,y,'#AEB3B8');F(H.A.fine,0,L,D,y-.03,y,C.ssD);
  for(let u=.04;u<L-.4;u+=.46){if(R()<.15)continue;const c=C.basket[(R()*3)|0];F(H.A.solid,u,u+.42,D-.06,y+.005,y+.24,c);T(H.A.solid,u,u+.42,.06,D-.06,y+.03,shadeT(c));/* 바구니 앞면 + 안 바닥(위에서 보임) */
   F(H.A.fine,u+.06,u+.36,D-.058,y+.17,y+.2,'#F4F1EA')}}/* 주문 번호 띠(흰) */
 fr.stamp(0,L,0,D,'장바구니선반');H.mark('장바구니선반',x,1,z,n[0],n[1])}
// 보냉백 선반(낮은 2단, 은색 보냉백 접어 쌓음 + 펼친 것 몇 개) — 냉장 주문 담기용
function coolerBags(H,x,z,ax,az,L,seed){const n=[-az,ax],D=.55;const fr=frame(H,[x-ax*L/2-n[0]*D/2,z-az*L/2-n[1]*D/2],[ax,az],n);const {F,T,L:Lg}=fr;const R=rng(seed||17);
 for(const u of [.03,L-.03])for(const v of [.03,D-.03])Lg(u,v,0,1.0,.015,C.chrome,3);for(const y of [.1,.55])T(H.A.solid,0,L,0,D,y,'#AEB3B8');
 for(const y of [.1,.55]){let u=.05;while(u<L-.4){const st=R()<.6;const h=st?.12+R()*.15:.32;T(H.A.solid,u,u+.38,.06,D-.06,y+h,st?'#D6D9DB':'#AEB2B5');F(H.A.solid,u,u+.38,D-.06,y+.005,y+h,C.silver);if(!st)F(H.A.fine,u+.04,u+.34,D-.058,y+h-.08,y+h-.03,'#3E7CB1');u+=.42}}/* 접은 묶음 / 펼친 보냉백(파란 손잡이 띠) */
 T(H.A.solid,.05,L-.05,.06,D-.06,1.0+.14,'#E8EEF2');F(H.A.solid,.05,L-.05,D-.06,1.0,1.14,'#DDE6EC');/* 위: 아이스팩 상자 */
 fr.stamp(0,L,0,D,'보냉백선반');H.mark('보냉백선반',x,.6,z,n[0],n[1])}
// 픽업 대기 선반(칸막이 선반 4단 × 칸 n, 칸마다 색 표 + 담긴 봉투) — 문 쪽을 봄
function pickupShelf(H,x,z,ax,az,L,seed){const n=[-az,ax],D=.5,Hh=1.8;const fr=frame(H,[x-ax*L/2-n[0]*D/2,z-az*L/2-n[1]*D/2],[ax,az],n);const {B,F,T}=fr;const R=rng(seed||19);
 const nc=Math.max(2,Math.round(L/.5)),cw=L/nc;F(H.A.solid,0,L,.02,0,Hh,'#E7E2D8');T(H.A.solid,0,L,0,D,Hh,'#DAD5CA');/* 뒤판 + 위 판 */
 for(let i=0;i<=nc;i++)F(H.A.solid,i*cw-.012,i*cw+.012,D,0,Hh,'#D2CCC0');for(const y of [.45,.9,1.35])F(H.A.solid,0,L,D,y-.02,y,'#D2CCC0');/* 칸막이·단 앞 테 */
 B(-.012,.012,0,D,0,Hh,'#E7E2D8',{noTop:1});B(L-.012,L+.012,0,D,0,Hh,'#E7E2D8',{noTop:1});/* 양 끝 옆판 */
 const TAG=['#B23A2E','#3E7CB1','#4F8A5B','#C9A85A'];for(let r=0;r<4;r++)for(let i=0;i<nc;i++){const y=r*.45+.02;F(H.A.fine,i*cw+.06,i*cw+.16,D+.002,y+.37,y+.42,TAG[(i+r)%4]);/* 칸 색 표(번호 대신) */
  if(R()<.55){const c=R()<.5?'#E9E2D2':'#C9B38A';F(H.A.solid,i*cw+.06,i*cw+cw-.06,D-.1,y+.002,y+.25,c)}}/* 담긴 쇼핑백(앞면) */
 fr.stamp(0,L,0,D,'픽업선반');H.mark('픽업선반',x,1,z,n[0],n[1])}


// ================= 작업자 물건·포장 자재(광수 19:33 '디테일 최대') =================
// 접이식 발판 사다리(3단, 알루미늄): 다리 4 + 디딤판 3 + 위 손잡이
function stepLadder(H,x,z,ax,az){const n=[-az,ax];const fr=frame(H,[x-ax*.25,z-az*.25],[ax,az],n);for(const u of [0,.5]){fr.L(u,0,0,1.2,.015,C.chrome,3);fr.L(u,.55,0,1.0,.015,C.chrome,3)}
 for(let i=0;i<3;i++){const v=.12+i*.14,y=.35+i*.3;fr.T(H.A.solid,0,.5,v-.06,v+.06,y,'#9EA3A8')}fr.T(H.A.solid,0,.5,-.05,.25,1.2,'#5A5E63');fr.stamp(0,.5,-.05,.6,'발판사다리');H.mark('발판사다리',x,.6,z,n[0],n[1])}
// 랩 감는 기계 대신 손 랩(스트레치 필름 롤 3 + 받침대)
function wrapStand(H,x,z){const {cyl,cylA,A}=H;cyl(x,z,.25,0,.05,C.dark,{seg:6,blk:false});cylA(A.solid,[x,.05,z],[x,1.1,z],.02,4,C.chrome);for(let i=0;i<3;i++){const y=.2+i*.32;cyl(x,z,.09,y,.25,'#DCE3E6',{seg:8,blk:false,top:'#9EA3A8'})}H.stamp(x,z,1,0,.25,.25);footB(H,'랩롤대',[x,z],[1,0],.25,.25);H.mark('랩롤대',x,.6,z,1,0)}
// 접은 상자 묶음(팔레트 위, 끈 2) · 뽁뽁이 롤(서 있는 큰 롤)
function boxBundle(H,x,z,ax,az,h,seed){const n=[-az,ax],L=1.2,D=1.0;const fr=frame(H,[x-ax*L/2-n[0]*D/2,z-az*L/2-n[1]*D/2],[ax,az],n);fr.B(0,L,0,D,0,.12,C.wood,{top:'#AE8C64'});
 const R=rng(seed||23);let y=.12;for(let i=0;i<3;i++){const hh=h/3;fr.B(.02+R()*.04,L-.04,.03,D-.03-R()*.05,y,hh-.01,i%2?C.box:C.box2,{top:'#D2B48A'});y+=hh}for(const u of [.3,.9])fr.T(H.A.fine,u-.02,u+.02,.02,D-.02,y+.003,'#2B2D30');fr.stamp(0,L,0,D,'접은상자묶음');H.mark('접은상자묶음',x,.5,z,n[0],n[1])}
function bubbleRoll(H,x,z){H.cyl(x,z,.32,0,1.2,'#E6EEF2',{seg:10,blk:false,top:'#CFDCE3'});H.cyl(x,z,.06,1.2,.01,'#8E8B84',{seg:6,blk:false});H.stamp(x,z,1,0,.35,.35);footB(H,'뽁뽁이롤',[x,z],[1,0],.32,.32);H.mark('뽁뽁이롤',x,.6,z,1,0)}
// 작업 카트(2단 플라스틱 손수레: 위 판에 상자·서류판, 아래 판에 테이프 상자)
function workCart(H,x,z,ax,az,seed){const n=[-az,ax],L=.9,D=.5;const fr=frame(H,[x-ax*L/2-n[0]*D/2,z-az*L/2-n[1]*D/2],[ax,az],n);const R=rng(seed||29);
 for(const y of [.25,.85])fr.B(0,L,0,D,y,.04,'#4A4D52',{top:'#5A5E63'});for(const [u,v] of [[.04,.04],[L-.04,.04],[.04,D-.04],[L-.04,D-.04]])fr.L(u,v,.05,.85,.015,C.dark,3);fr.L(L-.02,D/2,.85,1.0,.015,C.dark,3);
 fr.B(.08,.48,.06,.44,.89,.22,R()<.5?C.box:C.box2,{top:'#D2B48A'});fr.B(.55,.8,.1,.36,.89,.01,'#F4F1EA');fr.B(.1,.6,.08,.42,.29,.14,'#B23A2E',{top:'#C33A2E'});
 for(const [u,v] of [[.08,.08],[L-.08,D-.08]]){const p=fr.W(u,v);H.cyl(p[0],p[1],.05,0,.05,C.rubber,{seg:6,blk:false})}fr.stamp(0,L,0,D,'작업카트');H.mark('작업카트',x,.6,z,n[0],n[1])}
// ================= 방 배치 =================
// 방 모양(poly = [바깥 고리, 구멍…], 시뮬 X,Z)이 있으면 그 모양으로: 벽 = 축에 나란한 변(1.5 m 넘는 것), 비스듬한 변(매장 둘레 쪽)은 벽 물건 안 둠.
// 벽마다 문 자리(±1.5 m)는 비움. 가운데 물건은 네 모서리가 방 안 + 벽에서 0.8 m 안쪽일 때만.
function mkIn(H,it){const PG=it.poly||[[[it.r[0],it.r[1]],[it.r[2],it.r[1]],[it.r[2],it.r[3]],[it.r[0],it.r[3]]]];const pip=(x,z)=>{let o=false;for(const ring of PG)for(let a=0,b=ring.length-1;a<ring.length;b=a++){const [xi,zi]=ring[a],[xj,zj]=ring[b];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)o=!o}return o};
 return {PG,pip,inR:(c,ax,L,D,m)=>{const n=[-ax[1],ax[0]],e=m||0;for(const su of [-1,1])for(const sv of [-1,1]){const x=c[0]+ax[0]*su*(L/2+e)+n[0]*sv*(D/2+e),z=c[1]+ax[1]*su*(L/2+e)+n[1]*sv*(D/2+e);if(!pip(x,z))return false}return pip(c[0],c[1])}}}
function walls(it,doors,IN,inset){const e=inset||.12;const W=[];const ring=IN.PG[0];
 for(let k=0;k<ring.length;k++){const p=ring[k],q=ring[(k+1)%ring.length];const dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz);if(len<1.5)continue;if(Math.abs(dx)>.02&&Math.abs(dz)>.02)continue;
  const a=[dx/len,dz/len];let n=[-a[1],a[0]];const mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2;if(!IN.pip(mx+n[0]*.3,mz+n[1]*.3))n=[-n[0],-n[1]];
  const w={o:[p[0]+a[0]*e+n[0]*e,p[1]+a[1]*e+n[1]*e],a,n,len:len-2*e,ax:Math.abs(a[0])>.5?'x':'z',line:Math.abs(a[0])>.5?p[1]:p[0]};w.free=[[0,w.len]];
  for(const d of doors){const t=(d[0]-w.o[0])*a[0]+(d[1]-w.o[1])*a[1],off=Math.abs((d[0]-p[0])*n[0]+(d[1]-p[1])*n[1]);if(off>.6)continue;const cut=[t-1.6,t+1.6];w.free=w.free.flatMap(([u,v])=>cut[1]<=u||cut[0]>=v?[[u,v]]:[[u,cut[0]],[cut[1],v]].filter(q_=>q_[1]-q_[0]>.3))}
  // 벽 앞 0.7 m가 다른 벽에 막히는 끝(오목 모서리)은 깎음
  w.free=w.free.map(([u,v])=>{while(v-u>.5&&!IN.pip(...at(w,u+.05,.7)))u+=.1;while(v-u>.5&&!IN.pip(...at(w,v-.05,.7)))v-=.1;return [u,v]}).filter(q_=>q_[1]-q_[0]>.8);W.push(w)}
 return W}
const at=(w,t,v)=>[w.o[0]+w.a[0]*t+w.n[0]*v,w.o[1]+w.a[1]*t+w.n[1]*v];
function nearDoor(doors,x,z,m){return doors.some(d=>Math.hypot(d[0]-x,d[1]-z)<m)}
function doorsOf(H,it){if(it.doors)return it.doors;const [x0,z0,x1,z1]=it.r;return (H.DOORS||[]).filter(d=>!d.skip&&(!it.id||d.a===it.id||d.b===it.id)&&d.p[0]>x0-.3&&d.p[0]<x1+.3&&d.p[1]>z0-.3&&d.p[1]<z1+.3).map(d=>d.p)}
// 문의 바깥 방향(방 밖): 문에서 네 방향 0.6 m 중 방 밖인 쪽
function outN(IN,d){for(const n of [[0,1],[0,-1],[1,0],[-1,0]])if(!IN.pip(d[0]+n[0]*.6,d[1]+n[1]*.6)&&IN.pip(d[0]-n[0]*.6,d[1]-n[1]*.6))return n;return [0,1]}
// 벽 따라 긴 물건(선반 등)을 길이 maxL 이하 조각으로. cap = 놓을 수 최대(삼각형 예산 — 후방 5방 합쳐 3,500, 팀장 12/12)
function alongWalls(W,fn,maxL,D,skip,cap){let k=0;const ws=[...W].sort((p,q)=>q.len-p.len);for(const w of ws){if(skip&&skip(w))continue;for(const [a,b] of w.free){let u=a;const n=Math.max(1,Math.ceil((b-a)/maxL));const L=(b-a)/n;for(let i=0;i<n;i++){const c=at(w,u+L/2,D/2);if(L>.8&&(!cap||k<cap)){fn(w,c,L);k++}u+=L}}}}
// 방 가운데 줄: 긴 축(ax) 따라 step 간격, 방 안·벽에서 m 안쪽·문에서 dm 밖인 자리만
function centerSpots(IN,it,ax,off,step,L,D,m,ds,dm,cap){const [x0,z0,x1,z1]=it.r;const cx=(x0+x1)/2,cz=(z0+z1)/2,Lm=ax[0]?x1-x0:z1-z0;const out=[];
 const ts=[];for(let t=0;t<=Lm/2;t+=step){ts.push(t);if(t)ts.push(-t)}for(const t of ts){if(out.length>=cap)break;const c=ax[0]?[cx+t,cz+off]:[cx+off,cz+t];if(!IN.inR(c,ax,L,D,m))continue;if(nearDoor(ds,c[0],c[1],dm))continue;out.push(c)}return out}/* 방 가운데부터 */
// 랙 줄(상온 창고·냉장 창고 공용): 긴 쪽 따라 등 맞댄 2열(깊이 2.2) + 통로 3.0 m(핸드 팔레트 트럭) — 문 앞 4 m 비움, 칸마다 방 안일 때만, 공용 팔레트랙(82점, dept_food rack — 그림 판이라 줄 하나 약 30 삼각형) 그대로
function rackRows(H,it,ds,IN,keep,pal,ss){const [x0,z0,x1,z1]=it.r;const lx=x1-x0>=z1-z0;const FD=G.DEPT_FOOD||(typeof require==='function'?(()=>{try{return require('./dept_food.js')}catch(e){return null}})():null);if(!FD||!FD.rack)return 0;
 const D=2.2,A=3.0,B=2.7;const v0=lx?z0+.3:x0+.3,v1=lx?z1-.3:x1-.3,u0=(lx?x0:z0)+.4,u1=(lx?x1:z1)-.4;let nr=0;const R=rng(Math.round(x0*7+z0*3));
 for(let v=v0+A;v+D<=v1-.3;v+=D+A){let us=null,run=0;const fl=()=>{if(run){const ue=us+run*B;FD.rack(H,lx,us,ue,v,D,{ss:typeof ss==='function'?ss(lx?(us+ue)/2:v+D/2,lx?v+D/2:(us+ue)/2):ss});nr++;
    {/* 칸마다 위치 라벨(흰 판, 가로보 앞 양쪽 — 글자 대신 검은 막대 바코드) */for(let u=us+.5;u<ue;u+=B)for(const [w,sg] of [[v-.02,-1],[v+D+.02,1]])for(const y of [1.26,2.46]){const P=(uu,yy)=>lx?[uu,yy,w]:[w,yy,uu];const pts=[P(u,y),P(u+.32,y),P(u+.32,y+.08),P(u,y+.08)];const nr=lx?[0,0,sg]:[sg,0,0];H.face(H.A.fine,(lx?sg>0:sg<0)?pts:pts.reverse(),nr,'#F4F1EA');const pb=[P(u+.04,y+.02),P(u+.16,y+.02),P(u+.16,y+.06),P(u+.04,y+.06)];H.face(H.A.fine,(lx?sg>0:sg<0)?pb:pb.reverse(),nr,'#2B2D30')}}
    if(pal){/* 랙 맨 위 상자 색(위에서 냉장 상자로 읽히게 — 팀장 12/12): 칸마다 상자 윗면 2줄 */for(let u=us+.15;u<ue-.5;u+=.62){for(const [va,vb] of [[v+.12,v+D/2-.06],[v+D/2+.06,v+D-.12]]){if(R()<.15)continue;const pp=typeof pal==='function'?pal(lx?u:(va+vb)/2,lx?(va+vb)/2:u):pal;const c=pp[(R()*pp.length)|0],y=3.47+R()*.06;const P=(uu,vv)=>lx?[uu,y,vv]:[vv,y,uu];H.face(H.A.solid,[P(u,va),P(u+.55,va),P(u+.55,vb),P(u,vb)],[0,1,0],c)}}}}run=0;us=null};
  for(let u=u0;u+B<=u1;u+=B){const c=lx?[u+B/2,v+D/2]:[v+D/2,u+B/2];const ok=IN.inR(c,lx?[1,0]:[0,1],B,D,.6)&&!nearDoor(ds,c[0],c[1],4.2)&&!(keep&&keep(c));if(ok){if(us===null)us=u;run++}else fl()}fl()}return nr}
// 남는 자리 찾기: 벽 따라 off m 안쪽 점들 중 반지름 r 안이 방 안·막힘 아님·문에서 dm 밖인 곳(이미 놓은 물건은 격자에 막힘으로 찍혀 있음)
/* 이미 놓인 가구(FOOT 기록)와 겹치는 자리 빼기(광수 12/13 ⑩): 후보 = 가운데 c, 반 크기 r 네모 — 다른 종류 물건끼리도 서로 봄(옛 판은 같은 종류끼리만 띄워 수레가 핸드 파레트 포크 위에 놓였음) */
function clash(c,r){const FD=G.DEPT_FOOD||(typeof require==='function'?(()=>{try{return require('./dept_food.js')}catch(e){return null}})():null);if(!FD||!FD._foot)return false;const L=FD._foot().F;for(const f of L){const dx=c[0]-f.c[0],dz=c[1]-f.c[1];const eu=Math.abs(f.u[0])+Math.abs(f.u[1]);const a=Math.abs(dx*f.u[0]+dz*f.u[1]),b=Math.abs(-dx*f.u[1]+dz*f.u[0]);if(a<f.hl+r*eu+.15&&b<f.hw+r*eu+.15&&Math.abs(dx)<f.hl+f.hw+r+.15&&Math.abs(dz)<f.hl+f.hw+r+.15)return true}return false}
function freeSpots(H,W,IN,ds,off,r,dm,cap){const out=[];const free=(x,z)=>{for(const [dx,dz] of [[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,-r*.7],[r*.7,-r*.7],[-r*.7,r*.7]]){const px=x+dx,pz=z+dz;if(!IN.pip(px,pz))return false;const k=H.at(px,pz);if(k<0||H.code[k]===H.C.BLK)return false}return true};
 for(const w of [...W].sort((p,q)=>q.len-p.len))for(let t=r+.3;t<w.len-r-.3&&out.length<cap;t+=r*2+.4){const c=at(w,t,off);if(nearDoor(ds,c[0],c[1],dm))continue;if(out.some(q=>Math.hypot(q[0]-c[0],q[1]-c[1])<r*2+.6))continue;if(free(c[0],c[1])&&!clash(c,r))out.push([c[0],c[1],w.a[0],w.a[1]])}return out}
function scatter(H,W,IN,ds,list){/* list = [[함수, 개수, 반지름, 벽에서]] */for(const [fn,n,r,off] of list){const sp=freeSpots(H,W,IN,ds,off,r,3,n);sp.forEach((c,i)=>fn(c,i))}}
const RM={
 '검수장':(H,it,ds,IN)=>{const [x0,z0,x1,z1]=it.r;const W=walls(it,ds,IN);const lx=x1-x0>=z1-z0;const ax=lx?[1,0]:[0,1];const FD=G.DEPT_FOOD||(typeof require==='function'?(()=>{try{return require('./dept_food.js')}catch(e){return null}})():null);
  // 가운데 2줄: 검수대 줄(문 쪽) + 바닥 저울·팔레트 박스 더미 줄 — 문 앞 3 m 비움, 줄 사이 2.4 m(대차 길)
  const Wm=lx?z1-z0:x1-x0;const o1=-Wm*.12,o2=Wm*.16;
  const sp=centerSpots(IN,it,ax,o1,2.6,2.2,1.4,.6,ds,3,4);sp.forEach(c=>inspectTable(H,c[0],c[1],ax[0],ax[1]));
  const sp2=centerSpots(IN,it,ax,o2,2.0,1.6,1.6,.6,ds,3,5);const R=rng(Math.round(x0+z0));sp2.forEach((c,i)=>i===0?floorScale(H,c[0],c[1],ax[0],ax[1]):pallet(H,c[0],c[1],ax[0],ax[1],.5+R()*1.0,i+3));/* 바닥 저울 + 들어온 팔레트 박스 더미 */
  // 가장 긴 벽 = 대차 대기 칸, 다음 벽 = 롤테이너 대기 줄(공용 롤테이너), 그다음 = 철망 선반
  const ws=[...W].sort((p,q)=>q.len-p.len);const w0=ws[0];let done=false;for(const [a,b] of w0.free){const nb=Math.floor((b-a-.2)/1.0);if(nb>=2&&!done){const p=at(w0,a+.1,.15);cartWait(H,p[0],p[1],w0.a[0],w0.a[1],Math.min(nb,8),Math.round(a*7));done=true}}
  const w1=ws[1];if(w1&&FD&&FD.rolltainer&&w1.ax==='x'){let k=0;for(const [a,b] of w1.free)for(let t=a+.5;t+.9<b&&k<10;t+=.95,k++){const c=at(w1,t+.42,w1.n[1]>0?.05:.69);FD.rolltainer(H,c[0],c[1],k%4);H.stamp(c[0],c[1]+.32,1,0,.45,.35)}}/* 롤테이너 대기(벽 따라 한 줄) */
  else alongWalls(ws.slice(1,2),(w,c,L)=>wireShelf(H,c[0],c[1],w.a[0],w.a[1],Math.min(L,2.4)-.05,Math.round(c[0]*3+c[1]),false),2.4,.6,null,3);
  alongWalls(ws.slice(2,3),(w,c,L)=>wireShelf(H,c[0],c[1],w.a[0],w.a[1],Math.min(L,2.4)-.05,Math.round(c[0]*3+c[1]),false),2.4,.6,null,3);
  scatter(H,W,IN,ds,[[(c,i)=>workCart(H,c[0],c[1],c[2],c[3],i+31),3,.6,1.6],[(c)=>stepLadder(H,c[0],c[1],c[2],c[3]),1,.45,.6],[(c)=>wrapStand(H,c[0],c[1]),1,.35,.6],[(c,i)=>boxBundle(H,c[0],c[1],c[2],c[3],.9,i+41),2,.85,1.0]]);/* 작업자 물건 */
  if(ds[0]){const n=outN(IN,ds[0]),d=ds[0];const t=[-n[1],n[0]];wallThermo(H,d[0]+t[0]*1.8-n[0]*.12,d[1]+t[1]*1.8-n[1]*.12,-n[0],-n[1],'14')}},
 '냉장':(H,it,ds,IN)=>coldFit(H,it,ds,IN,false),
 '냉동':(H,it,ds,IN)=>coldFit(H,it,ds,IN,true),
 '상온':(H,it,ds,IN)=>{const [x0,z0]=it.r;rackRows(H,it,ds,IN,null,['#b98b55','#c9a06a','#DAD5CA','#A58A62','#E7E7E3','#8A6B50']);
  const R=rng(Math.round(x0*3+z0));let k=0;for(const d of ds){const n=outN(IN,d),t=[-n[1],n[0]];for(const s of [-1,1]){const p=[d[0]-n[0]*2.4+t[0]*s*2.6,d[1]-n[1]*2.4+t[1]*s*2.6];if(!IN.inR(p,t,1.3,1.1,.3))continue;pallet(H,p[0],p[1],t[0],t[1],.6+R()*.8,k++)}
   for(const s2 of [1,-1]){const q=[d[0]-n[0]*1.8+t[0]*s2*4.6,d[1]-n[1]*1.8+t[1]*s2*4.6];if(IN.inR(q,[-n[0],-n[1]],1.6,.7,.2)){palletJack(H,q[0],q[1],-n[0],-n[1]);break}}
   const th=[d[0]+t[0]*1.8-n[0]*.12,d[1]+t[1]*1.8-n[1]*.12];if(IN.pip(th[0]-n[0]*.3,th[1]-n[1]*.3))wallThermo(H,th[0],th[1],-n[0],-n[1],'18')}
  {const W=walls(it,ds,IN);scatter(H,W,IN,ds,[[(c)=>stepLadder(H,c[0],c[1],c[2],c[3]),2,.45,.6],[(c)=>wrapStand(H,c[0],c[1]),2,.35,.6],[(c,i)=>workCart(H,c[0],c[1],c[2],c[3],i+51),2,.6,1.2],[(c,i)=>pallet(H,c[0],c[1],c[2],c[3],.5+((i*37)%10)/10,i+61),4,.85,1.0]])}},
 '포장':(H,it,ds,IN)=>{const [x0,z0,x1,z1]=it.r;const W=walls(it,ds,IN);const lx=x1-x0>=z1-z0;const ax=lx?[1,0]:[0,1];
  // 가운데: 포장대 2줄(마주 보게, 사이 1.5 m) 줄마다 최대 6(합쳐 12) + 그 옆 픽업 대기 선반 줄(등 맞댄 섬) — 문 앞 3 m 비움
  const Wm=lx?z1-z0:x1-x0;let k=0;for(const o of [-Wm*.18,-Wm*.18+2.4]){const sp=centerSpots(IN,it,ax,o,2.3,2.0,1.0,.8,ds,3,8);const s_=o<-Wm*.18+1?-1:1;for(const c of sp)packTable(H,c[0],c[1],ax[0]*s_,ax[1]*s_,k++)}
  {const o=Wm*.2;const sp=centerSpots(IN,it,ax,o,3.1,3.0,1.0,.6,ds,3,4);for(const c of sp){for(const s_ of [-1,1]){const n=[-ax[1],ax[0]];pickupShelf(H,c[0]+n[0]*s_*.25,c[1]+n[1]*s_*.25,ax[0]*s_,ax[1]*s_,3.0,Math.round(c[0]+c[1]+s_))}}}/* 픽업 대기 선반 섬(등 맞댐) */
  // 벽: 가장 긴 벽 = 카트(대차) 대기 칸, 문에 가까운 벽 = 픽업, 나머지 = 장바구니·보냉백
  const ws=[...W].sort((p,q)=>q.len-p.len);const w0=ws[0];if(w0){let done=false;for(const [a,b] of w0.free){const nb=Math.floor((b-a-.2)/1.0);if(nb>=3&&!done){const p=at(w0,a+.1,.15);cartWait(H,p[0],p[1],w0.a[0],w0.a[1],Math.min(nb,8),Math.round(a*5));done=true}}}
  const segs=[];alongWalls(ws.slice(1),(w,c,L)=>segs.push({w,c,L}),2.4,.6);const dd=q=>ds.length?Math.min(...ds.map(d=>Math.hypot(d[0]-q.c[0],d[1]-q.c[1]))):0;segs.sort((p,q)=>dd(p)-dd(q));
  segs.slice(0,7).forEach((q,i)=>{const {w,c,L}=q;if(i===0)pickupShelf(H,c[0],c[1],w.a[0],w.a[1],Math.min(L-.5,3)/* 끝 0.25 m 비움 — 비스듬한 모서리에서 선반 끝이 옆 벽에 묻히던 것(12/13) */,Math.round(c[0]+c[1]));else if(i%3===2)coolerBags(H,c[0],c[1],w.a[0],w.a[1],Math.min(L,2.0),Math.round(c[0]+c[1]*3));else basketShelf(H,c[0],c[1],w.a[0],w.a[1],Math.min(L,2.4),Math.round(c[0]*5+c[1]))});
  scatter(H,W,IN,ds,[[(c,i)=>boxBundle(H,c[0],c[1],c[2],c[3],.7+(i%3)*.25,i+71),4,.85,1.0],[(c)=>bubbleRoll(H,c[0],c[1]),3,.4,.6],[(c,i)=>workCart(H,c[0],c[1],c[2],c[3],i+81),3,.6,1.4],[(c)=>wrapStand(H,c[0],c[1]),1,.35,.6]])},/* 포장 자재·작업 카트 */
};
// 단열 칸막이(조립식 패널 벽 0.12 m, 높이 3 m) + 미닫이 냉동 문(스테인리스 문틀·문짝 옆으로 밀림) + 문 안 냉기 커튼 + 문 옆 온도창
function coldPartition(H,p0,p1,gapAt,gapW,frzSide){const dx=p1[0]-p0[0],dz=p1[1]-p0[1],L=Math.hypot(dx,dz),a=[dx/L,dz/L],n=[-a[1],a[0]];const hh=3.0,T_=.12;
 const seg=(u0,u1)=>{if(u1-u0<.2)return;const c=[p0[0]+a[0]*(u0+u1)/2,p0[1]+a[1]*(u0+u1)/2];H.obox(c[0],c[1],a[0],a[1],u1-u0,T_,0,hh,'#E7E7E3',{top:'#DAD5CA'});for(let u=u0+1.2;u<u1-.1;u+=1.2)for(const s of [-1,1]){const q=[p0[0]+a[0]*u+n[0]*s*(T_/2+.003),p0[1]+a[1]*u+n[1]*s*(T_/2+.003)];H.face(H.A.fine,[[q[0]-a[0]*.012,.02,q[1]-a[1]*.012],[q[0]+a[0]*.012,.02,q[1]+a[1]*.012],[q[0]+a[0]*.012,hh-.02,q[1]+a[1]*.012],[q[0]-a[0]*.012,hh-.02,q[1]-a[1]*.012]].map((v,i,arr)=>s>0?v:arr[3-i]),[n[0]*s,0,n[1]*s],'#BDB9B0')}};/* 판 이음 줄 */
 const g0=gapAt-gapW/2,g1=gapAt+gapW/2;seg(0,g0);seg(g1,L);
 const gc=[p0[0]+a[0]*gapAt,p0[1]+a[1]*gapAt];H.obox(gc[0],gc[1],a[0],a[1],gapW+.12,T_+.04,2.35,hh-2.35,'#A6A6A2',{top:'#DAD5CA',blk:false});/* 문 위 인방(스테인리스) */
 {const s=frzSide;const c=[gc[0]+a[0]*(gapW*.75)+n[0]*s*(T_/2+.05),gc[1]+a[1]*(gapW*.75)+n[1]*s*(T_/2+.05)];H.obox(c[0],c[1],a[0],a[1],gapW*.95,.06,0,2.3,'#A6A6A2',{blk:false,top:'#C8C8C4'})}/* 옆으로 민 미닫이 문짝(냉동 쪽 면) */
 stripCurtain(H,gc[0],gc[1],a[0],a[1],gapW-.1,2.3);
 const tw=[gc[0]-a[0]*(gapW/2+.5)-n[0]*frzSide*(T_/2),gc[1]-a[1]*(gapW/2+.5)-n[1]*frzSide*(T_/2)];tempWindow(H,tw[0],tw[1],-n[0]*frzSide,-n[1]*frzSide,'-20',C.glowR);/* 냉장 쪽에서 보는 냉동 온도창 */
 H.mark('냉동칸막이',gc[0],1.5,gc[1],n[0],n[1])}
/* 냉장·냉동실 단열 패널 벽(광수 12/13 ⑩): 방 안쪽 벽마다 흰 단열 패널(1.0 m마다 세로 이음 줄) + 아래 스테인리스 걸레받이 + 위 천장 이음 몰딩 — 벽 안 물건 자리(문 앞 빈 곳 포함) 그대로 */
function coldPanels(H,W,hh){for(const w of W){const t0=-.1,t1=w.len+.1,v=-.07;const nr=[w.n[0],0,w.n[1]];const fq=(a,b,y0,y1,c,dv,acc)=>{const p=at(w,a,v+(dv||0)),q=at(w,b,v+(dv||0));const pts=[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]];const cr=(q[0]-p[0])*w.n[1]-(q[1]-p[1])*w.n[0];H.face(acc||H.A.solid,cr<0?pts:pts.reverse(),nr,c)};
 for(const [a,b] of w.free.length?[[t0,t1]]:[]){/* 문 자리(±1.6)는 문 틀이 있어 빼고 나머지 */const cuts=[];let last=t0;for(const [u,vv] of w.free){if(u>last+.01)cuts.push([last,u,1]);cuts.push([u,vv,0]);last=vv}if(last<t1-.01)cuts.push([last,t1,1]);
  for(const [u,vv,door] of cuts){if(door){/* 문 둘레: 문 위만 패널 */fq(u,vv,2.3,hh,'#EEF1F2');continue}fq(u,vv,.16,hh,'#EEF1F2');fq(u,vv,0,.16,'#B9BDC1',.006);fq(u,vv,hh-.1,hh,'#DDE1E3',.006);for(let t=Math.ceil(u)+.0;t<vv-.05;t+=1.0)fq(t-.012,t+.012,.16,hh-.1,'#C5CBCF',.004,H.A.fine)}}}
 if(W.length)H.mark('단열패널',...(()=>{const w=W[0],c=at(w,w.len/2,.2);return[c[0],1.6,c[1],w.n[0],w.n[1]]})())}
function coldFit(H,it,ds,IN,frz){const [x0,z0,x1,z1]=it.r;const W=walls(it,ds,IN);const lx=x1-x0>=z1-z0;
 // 넓은 냉장실(긴 쪽 20 m 넘음)은 반 나눔: 문에서 먼 쪽 = 냉동 칸(칸막이·미닫이 문·-20 온도창), 문 쪽 = 냉장 칸(팀장 12/12)
 const Lm=lx?x1-x0:z1-z0;let keep=null,split=null;const PALC=['#3E7CB1','#4F8A5B','#EEEEEA','#2F5F8A','#6E9E7A'],PALF=['#EEEEEA','#DDE6EC','#BFD3E0','#F4F1EA'];
 if(!frz&&Lm>20){const dc=ds.length?(lx?ds[0][0]:ds[0][1]):(lx?x0:z0);const mid=(lx?(x0+x1):(z0+z1))/2,cut=dc<mid?mid+2:mid-2;const fs=dc<mid?1:-1;/* 냉동 쪽 = +축(1) 또는 -축 */
  // 칸막이 끝: 바깥 벽(방 안 첫 점)부터 반대 끝(방 안 마지막 점)까지
  const P=(t)=>lx?[cut,t]:[t,cut];let ta=lx?z0:x0,tb=lx?z1:x1;while(ta<tb&&!IN.pip(...P(ta+.05)))ta+=.1;while(tb>ta&&!IN.pip(...P(tb-.05)))tb-=.1;
  const pa=P(ta),pb=P(tb),Lp=tb-ta;coldPartition(H,pa,pb,Lp-2.2,2.4,lx?-fs:fs);split={cut,fs,lx,door:P(ta+Lp-2.2)};
  keep=c=>Math.abs((lx?c[0]:c[1])-cut)<2.4||Math.hypot(c[0]-split.door[0],c[1]-split.door[1])<4.5}
 rackRows(H,it,ds,IN,keep,(x,z)=>frz||(split&&((split.lx?x:z)-split.cut)*split.fs>0)?PALF:PALC,true);/* 스테인리스 랙(광수 12/13 ⑩) */
 coldPanels(H,W,(H.F&&H.F.h?Math.min(H.F.h,4.2):3.6)-.2);/* 공용 팔레트랙 줄 + 윗면 상자 색: 냉동 쪽 흰·연청, 냉장 쪽 파랑·초록(위에서 읽히게) */
 alongWalls(W,(w,c,L)=>{if(!nearDoor(ds,c[0],c[1],16))return;wireShelf(H,c[0],c[1],w.a[0],w.a[1],Math.min(L,2.4)-.05,Math.round(c[0]*3+c[1]*7),true)},2.4,.6,null,6);/* 문 가까운 벽 = 철망 선반 */
 scatter(H,W,IN,ds,[[(c,i)=>workCart(H,c[0],c[1],c[2],c[3],i+91),2,.6,1.4],[(c)=>palletJack(H,c[0],c[1],c[2],c[3]),2,.95,1.2],[(c)=>stepLadder(H,c[0],c[1],c[2],c[3]),1,.45,.6]]);
 const HC=(H.F&&H.F.h?Math.min(H.F.h,4.2):3.6)-.4;
 for(const d of ds){const n=outN(IN,d),t=[-n[1],n[0]];stripCurtain(H,d[0]-n[0]*.25,d[1]-n[1]*.25,t[0],t[1],2.2,2.25);tempWindow(H,d[0]+t[0]*1.6+n[0]*.12,d[1]+t[1]*1.6+n[1]*.12,n[0],n[1],frz?'-20':'3',frz?C.glowR:C.glowG)}
 {const ws=[...W].filter(w=>w.len>3).sort((p,q)=>q.len-p.len);for(const w of ws.slice(0,split?2:1)){for(const f of (split?[.25,.75]:[.5])){const c=at(w,w.len*f,.3);unitCooler(H,c[0],c[1],w.a[0],w.a[1],HC)}}}}
// 목록대로 방마다 물건. 돌려줌: [{k, doors}] — 모르는 종류는 건너뜀
function rooms(H,list){const out=[];for(const it of list||[]){const f=RM[it.k];if(!f){out.push({k:it.k,skip:'모르는 종류'});continue}if(!it.r&&it.poly){let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of it.poly[0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}it.r=[x0,z0,x1,z1]}
 const ds=doorsOf(H,it);const IN=mkIn(H,it);f(H,it,ds,IN);out.push({k:it.k,doors:ds.length})}return out}
const API={rooms,inspectTable,floorScale,dolly,cartWait,wallThermo,wireShelf,unitCooler,stripCurtain,tempWindow,pallet,palletJack,packTable,basketShelf,coolerBags,pickupShelf,KINDS:Object.keys(RM)};
if(typeof module!=='undefined'&&module.exports)module.exports=API;G.DEPT_B1STORE=API;
})(typeof window!=='undefined'?window:globalThis);
