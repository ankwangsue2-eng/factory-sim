// 복지관 디테일 부품(wfprops.js) — 2026-12-10 C_patch8(광수 '새 건물 3D 80% 이상, 지게차 모형 수준'). welfare.js 앞에 불러옴.
// 쓰는 법: const P=WFPROPS({THREE,K,MAT,M,std,FY,B,C,RB,PL,GR}); P.range2(g) … — g는 물건 자리 묶음(GR), 앞면 = 묶음의 +z.
// 모든 부품은 welfare.js의 층·재질별 합치기(mergeLayer)로 한 덩어리가 되므로 그리기 횟수는 늘지 않음(같은 재질 = 같은 덩어리).
//  → 같은 물건을 여러 개 놓아도 그리기 1번(인스턴싱과 같은 효과). 늘어나는 건 삼각형뿐이라 원기둥은 6~16각으로 낮게.
//  빛나는 재질(표시등)·유리만 따로 그려지므로 공용 재질(LEDG·LEDR·LEDB·UV·GL) 몇 개만 씀.
window.WFPROPS=function(c){'use strict';const {THREE,MAT,std,FY,B,C,GR}=c;const PI=Math.PI;
const SS=MAT.stainless,SSD=std('#9aa2a9',.3,.8),SSB=std('#e3e7ea',.2,.85),BLK=std('#1c1f22',.55),KNB=std('#202224',.35),GAS=std('#e2b62c',.5),RED=std('#c62828',.5),
 IRON=std('#2a2b2d',.7,.4),GL=MAT.glass,WHT=std('#f4f4f1',.5),PLW=std('#eef0f1',.45),PLG=std('#8a949b',.5),
 WOOD=std('#c9a173',.55),WOODD=std('#8a5e3c',.55),RUB=std('#2a2c2e',.9),
 LEDG=std('#ffffff',.3,0,{emissive:'#33ff88',emissiveIntensity:.9}),LEDR=std('#ffffff',.3,0,{emissive:'#ff3d3d',emissiveIntensity:.9}),LEDB=std('#ffffff',.3,0,{emissive:'#4fc3f7',emissiveIntensity:.8}),
 UV=std('#ffffff',.3,0,{emissive:'#b388ff',emissiveIntensity:.8}),
 FOOD={rice:std('#f4f1e8',.9),soup:std('#b5542c',.45),kim:std('#c0392b',.8),grn:std('#5d8a3a',.85),meat:std('#7b3a1e',.8),egg:std('#f2c94c',.8),frt:std('#f39c12',.7),tofu:std('#efe6cf',.8)},
 TRAY=std('#3f8f6a',.55),TRAYB=std('#d9c9a3',.55),BOWL=std('#f2efe6',.35);
const TOR=new Map();function torus(r,t,m,x,y,z,p,rx,ry){const k=r+'_'+t;let gg=TOR.get(k);if(!gg){gg=new THREE.TorusGeometry(r,t,6,16);TOR.set(k,gg)}const o=new THREE.Mesh(gg,m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,0);p.add(o);return o}
const leg=(g,x,z,h,m)=>{C(.022,.022,h,m||SS,x,FY+h/2,z,g,6);C(.03,.024,.03,BLK,x,FY+.015,z,g,6)};
const legs4=(g,w,d,h,m,ins)=>{ins=ins==null?.05:ins;for(const a of [-1,1])for(const b of [-1,1])leg(g,a*(w/2-ins),b*(d/2-ins),h,m)};
const knob=(g,x,y,z)=>{C(.028,.028,.035,KNB,x,y,z,g,8).rotation.x=PI/2;B(.008,.03,.006,WHT,x,y+.01,z+.019,g)};
const hbar=(g,w,x,y,z)=>{C(.011,.011,w,SSB,x,y,z+.035,g,6).rotation.z=PI/2;for(const s of [-1,1])B(.02,.02,.04,SSB,x+s*(w/2-.02),y,z+.018,g)};
const vbar=(g,h,x,y,z)=>{C(.011,.011,h,SSB,x,y,z+.035,g,6);for(const s of [-1,1])B(.02,.02,.04,SSB,x,y+s*(h/2-.02),z+.018,g)};
const caster=(g,x,z)=>{B(.05,.03,.05,SSD,x,FY+.085,z,g);C(.035,.035,.025,RUB,x,FY+.035,z,g,8).rotation.z=PI/2};
const P={SS,SSD,SSB,BLK,GAS,RED,WHT,WOOD,WOODD,LEDG,LEDR,LEDB,GL,FOOD,TRAY,TRAYB,BOWL,legs4,knob,hbar,vbar,torus};
// 기준점(C_patch9, 공통 틀): 솥·통·개수대 같은 '안에 무언가 담기는' 기계는 입구 가운데·안쪽 크기를 g.userData.anc에 적어 둠(묶음 g 기준, 높이는 FY 기준).
//  → 내용물(국 표면·건더기·주걱·밥 서랍·물줄기·반찬)은 kitchen.js가 이 점에 붙여 놓음(기계 모양·자리가 바뀌어도 내용물이 자동으로 따라감). 새 기계도 anc만 적으면 됨.
//  모양: round {c:[x,y,z],r} · rect {c,w(x),d(z)} — y = 안쪽 내용물 윗면 높이
const anc=(g,k,v)=>{(g.userData.anc||(g.userData.anc={}))[k]=v};P.anc=anc;
// 가스 화구 2구(레인지): 무쇠 삼발이·버너 링·손잡이 4·문 2·뒤 가림판·가스관(노랑)·차단 레버·국냄비
P.range2=(g,w,d)=>{w=w||1.2;d=d||.9;legs4(g,w,d,.16);B(w,.56,d-.05,SS,0,FY+.44,-.02,g);B(w,.04,d,SSD,0,FY+.74,0,g);B(w-.1,.015,d-.12,BLK,0,FY+.765,0,g);
 for(const bx of [-w/4,w/4]){C(.13,.13,.02,IRON,bx,FY+.775,0,g,12);C(.06,.06,.03,BLK,bx,FY+.785,0,g,10);for(const k of [-1,1]){B(.46,.022,.025,IRON,bx,FY+.8,k*.12,g);B(.025,.022,.46,IRON,bx+k*.12,FY+.8,0,g)}}
 B(w,.32,.04,SS,0,FY+.92,-d/2+.02,g);B(w,.03,.2,SS,0,FY+1.07,-d/2+.1,g);
 for(const x of [-w/4-.1,-w/4+.1,w/4-.1,w/4+.1])knob(g,x,FY+.66,d/2-.04);B(.03,.03,.01,LEDR,w/2-.07,FY+.66,d/2-.04,g);
 B(.008,.4,.006,BLK,0,FY+.37,d/2-.042,g);for(const s of [-1,1])hbar(g,w*.28,s*w/4,FY+.52,d/2-.045);
 C(.2,.18,.24,SS,-w/4,FY+.93,0,g,14);C(.21,.21,.02,SSD,-w/4,FY+1.05,0,g,14);C(.19,.19,.005,FOOD.soup,-w/4,FY+1.03,0,g,14);for(const s of [-1,1])B(.07,.02,.03,SSD,-w/4+s*.23,FY+1.0,0,g);
 C(.17,.12,.07,SSD,w/4,FY+.86,0,g,14);B(.3,.015,.025,WOODD,w/4+.3,FY+.88,0,g);anc(g,'pot',{shape:'round',c:[-w/4,FY+1.035,0],r:.19,rim:FY+1.06});anc(g,'pan',{shape:'round',c:[w/4,FY+.895,0],r:.15,rim:FY+.895});
 C(.018,.018,.9,GAS,w/2-.08,FY+1.2,-d/2+.06,g,6);B(.12,.02,.02,RED,w/2-.03,FY+1.0,-d/2+.06,g)};
// 국솥(기울임 솥): 양쪽 받침·솥·테두리·국·뒤로 열린 뚜껑·기울임 손바퀴·물 꼭지·가스관·조작함·앞 배수 덮개
P.soupKettle=(g,food)=>{for(const s of [-1,1])B(.1,.8,.5,SS,s*.42,FY+.4,-.05,g);for(const s of [-1,1])C(.07,.07,.06,SSD,s*.36,FY+.68,-.05,g,10).rotation.z=PI/2;
 C(.36,.28,.5,SS,0,FY+.56,-.05,g,16);C(.28,.16,.12,SS,0,FY+.25,-.05,g,16);torus(.365,.022,SSB,0,FY+.83,-.05,g,PI/2);C(.345,.345,.012,food||FOOD.soup,0,FY+.814,-.05,g,16);B(.12,.03,.1,SS,0,FY+.8,.33,g);anc(g,'well',{shape:'round',c:[0,FY+.82,-.05],r:.34,rim:FY+.852});/* 테두리는 고리(전엔 꽉 찬 원판이라 국을 덮음) — 국 표면은 몸통 윗면(.81) 위 */
 const lg=GR(0,-.42,0,g,FY+.84);lg.rotation.x=-1.6;/* 뚜껑은 뒤로 거의 세워 열림(전 -1.2는 솥 위로 기울어 국을 가림) */C(.38,.38,.025,SSD,0,0,.38,lg,16);C(.03,.03,.06,KNB,0,.04,.38,lg,8);
 torus(.12,.014,SSB,.36,FY+.55,.26,g);B(.012,.23,.012,SSB,.36,FY+.55,.26,g);B(.23,.012,.012,SSB,.36,FY+.55,.26,g);C(.015,.015,.1,KNB,.46,FY+.55,.3,g,6).rotation.x=PI/2;
 B(.1,.18,.1,SSD,-.38,FY+.62,.25,g);knob(g,-.38,FY+.65,.3);B(.025,.025,.01,LEDR,-.38,FY+.58,.305,g);
 C(.015,.015,.75,SSB,.44,FY+1.17,-.42,g,6);C(.012,.012,.44,SSB,.22,FY+1.54,-.42,g,6).rotation.z=PI/2;C(.012,.012,.1,SSB,.0,FY+1.49,-.42,g,6);C(.03,.03,.04,RED,.44,FY+1.3,-.4,g,8);
 C(.018,.018,.5,GAS,-.3,FY+.25,-.44,g,6);B(.8,.012,.15,SSD,0,FY+.006,.47,g);for(let k=-3;k<=3;k++)B(.012,.014,.12,BLK,k*.1,FY+.008,.47,g)};
// 회전솥(볶음 솥): 네모 솥·양쪽 받침·열린 뚜껑·손바퀴·물 꼭지
P.tiltPan=(g)=>{for(const s of [-1,1])B(.1,.75,.55,SS,s*.45,FY+.375,-.05,g);B(.75,.3,.6,SS,0,FY+.72,-.05,g);B(.69,.012,.54,BLK,0,FY+.873,-.05,g);B(.66,.006,.5,FOOD.meat,0,FY+.882,-.05,g);anc(g,'well',{shape:'rect',c:[0,FY+.885,-.05],w:.66,d:.5,rim:FY+.895});/* 음식은 검은 안쪽 판(.879) 위 */
 B(.78,.03,.03,SSB,0,FY+.88,.26,g);B(.15,.03,.1,SS,0,FY+.86,.3,g);const lg=GR(0,-.36,0,g,FY+.88);lg.rotation.x=-1.6;B(.76,.025,.6,SSD,0,0,.3,lg);hbar(lg,.3,0,0,.6);
 torus(.12,.013,SSB,.45,FY+.5,.25,g);B(.012,.23,.012,SSB,.45,FY+.5,.25,g);B(.23,.012,.012,SSB,.45,FY+.5,.25,g);B(.12,.18,.1,SSD,-.45,FY+.6,.26,g);knob(g,-.45,FY+.63,.31);
 C(.015,.015,.75,SSB,-.46,FY+1.17,-.38,g,6);C(.012,.012,.4,SSB,-.27,FY+1.54,-.38,g,6).rotation.z=PI/2;C(.018,.018,.5,GAS,.3,FY+.25,-.42,g,6)};
// 취반기(가스 밥솥 3단): 서랍 3·손잡이·보는 창·점화 단추·표시등·위 배기통
P.riceCooker=(g,w,d,h)=>{w=w||.8;d=d||.9;h=h||1.3;legs4(g,w,d,.1);B(w,h-.1,d,SS,0,FY+.1+(h-.1)/2,0,g);B(w+.02,.03,d+.02,SSD,0,FY+h,0,g);
 for(let k=0;k<3;k++){const y0=FY+.16+k*.37;B(w-.06,.33,.02,SSD,0,y0+.165,d/2+.01,g);hbar(g,w*.55,0,y0+.28,d/2+.02);B(.2,.08,.005,BLK,-.18,y0+.12,d/2+.022,g);knob(g,.25,y0+.11,d/2+.02);B(.022,.022,.008,k===1?LEDG:LEDR,.12,y0+.11,d/2+.024,g)}
 C(.05,.05,.28,SSD,-.2,FY+h+.14,-.25,g,8);C(.08,.08,.03,SSD,-.2,FY+h+.29,-.25,g,8);anc(g,'drawer',{shape:'rect',c:[0,FY+.16+2*.37+.06,d/2-.32],w:w-.14,d:.58,out:.5});C(.018,.018,.9,GAS,w/2-.06,FY+.5,-d/2+.05,g,6)};
// 스팀 컨벡션 오븐: 받침(트레이 선반)·유리문·손잡이·조작판(화면)·배기
P.combiOven=(g,w,d)=>{w=w||.53;d=d||.8;legs4(g,w,d,.6,SS,.03);for(let k=0;k<3;k++)B(w-.06,.012,d-.06,SSD,0,FY+.2+k*.13,0,g);for(let k=0;k<2;k++)B(.4,.02,.3,SSD,0,FY+.34+k*.13,.1,g);
 B(w,.86,d,SS,0,FY+1.03,0,g);B(w*.7,.66,.015,BLK,-w*.13,FY+1.03,d/2+.004,g);B(w*.6,.54,.012,GL,-w*.13,FY+1.03,d/2+.014,g);B(w*.55,.012,.3,SSD,-w*.13,FY+.95,d/2-.18,g);
 vbar(g,.4,w*.24,FY+1.03,d/2+.005);B(.1,.7,.02,BLK,w*.38,FY+1.03,d/2+.01,g);B(.07,.05,.005,LEDB,w*.38,FY+1.27,d/2+.022,g);knob(g,w*.38,FY+1.1,d/2+.02);knob(g,w*.38,FY+.95,d/2+.02);
 C(.035,.035,.12,SSD,-w*.25,FY+1.52,-d/4,g,8)};
// 업소용 냉장고(문 n개): 문·세로 손잡이·고무 패킹 줄·위 환기 그릴·온도 표시·발판·바퀴
P.reachIn=(g,w,d,h,n,tag)=>{n=n||2;for(const a of [-1,1])for(const b of [-1,1])caster(g,a*(w/2-.07),b*(d/2-.07));B(w,h-.12,d,SS,0,FY+.12+(h-.12)/2,0,g);B(w,.16,.012,BLK,0,FY+h-.1,d/2+.006,g);
 for(let k=0;k<6;k++)B(w-.1,.008,.006,SSD,0,FY+h-.16+k*.022,d/2+.013,g);B(.1,.04,.005,tag==='frz'?LEDB:LEDG,w/2-.12,FY+h-.1,d/2+.016,g);
 const dw=w/n;for(let i=0;i<n;i++){const cx=-w/2+dw*(i+.5);B(dw-.02,h-.34,.02,SSB,cx,FY+.17+(h-.34)/2,d/2+.01,g);B(dw-.05,.006,.004,RUB,cx,FY+.19,d/2+.022,g);vbar(g,.5,cx+(i%2?-1:1)*(dw/2-.07),FY+1.15,d/2+.02)}
 B(w-.02,.06,.01,BLK,0,FY+.14,d/2+.005,g)};
// 워크인 냉장·냉동실 앞면: 단열 패널 줄눈·문(큰 걸쇠 손잡이·경첩)·온도 표시·문 밑 보호판
P.walkIn=(g,w,h,d,frz)=>{B(w,h,d,PLW,0,FY+h/2,0,g);for(let x=-w/2+.6;x<w/2;x+=.6)B(.006,h,.004,PLG,x,FY+h/2,d/2+.002,g);B(w,.04,d+.01,SSD,0,FY+h,0,g);
 const dw=Math.min(.9,w-.2);B(dw,1.9,.06,SSB,0,FY+.95,d/2+.03,g);B(dw-.04,.25,.065,SSD,0,FY+.14,d/2+.032,g);for(const y of [.35,1.6])B(.05,.14,.06,SSD,-dw/2-.01,FY+y,d/2+.04,g);
 B(.06,.3,.07,SSD,dw/2-.1,FY+1.05,d/2+.07,g);B(.22,.05,.05,SSB,dw/2-.2,FY+1.1,d/2+.11,g);B(.2,.1,.02,BLK,0,FY+1.75,d/2+.07,g);B(.14,.05,.005,frz?LEDB:LEDG,0,FY+1.75,d/2+.081,g)};
// 도어형 식기세척기: 몸통·내린 후드(손잡이)·위 모터 상자·조작판·다리·배수관
P.dishwasher=(g,w,d)=>{w=w||.8;d=d||.7;legs4(g,w,d,.2,SS,.04);B(w,.62,d,SS,0,FY+.51,0,g);B(w-.02,.6,d-.02,SSB,0,FY+1.12,0,g);hbar(g,w*.75,0,FY+.92,d/2-.01);
 for(const x of [-w/2+.01,w/2-.01])B(.02,.62,.04,SSD,x,FY+1.12,d/2-.03,g);B(w*.7,.16,d*.6,SS,0,FY+1.5,-.05,g);B(.3,.1,.012,BLK,0,FY+1.5,d*.25+.01,g);B(.05,.03,.005,LEDG,-.08,FY+1.51,d*.25+.018,g);
 knob(g,.07,FY+1.5,d*.25+.012);C(.03,.03,.25,PLG,w/2-.1,FY+.12,-d/2+.08,g,6);anc(g,'top',{shape:'rect',c:[0,FY+1.58,-.05],w:w*.7,d:d*.6})};
// 애벌 싱크(앞 +z): 개수대·스프링 고압 분사기·뒤 가림판·밑 선반
P.preRinse=(g,w,d)=>{legs4(g,w,d,.82,SSB);B(w,.04,d,SSB,0,FY+.88,0,g);B(w-.16,.006,d-.16,BLK,0,FY+.902,0,g);B(w,.3,.03,SS,0,FY+1.05,-d/2+.015,g);B(w-.1,.02,d-.1,SS,0,FY+.2,0,g);
 C(.016,.016,1.0,SSB,0,FY+1.4,-d/2+.06,g,6);C(.04,.04,.3,SSD,0,FY+1.75,-d/2+.12,g,8);C(.012,.012,.25,SSB,.1,FY+1.9,-d/2+.12,g,6).rotation.z=PI/2;C(.012,.012,.5,SSD,.2,FY+1.6,-d/2+.12,g,6);C(.03,.022,.12,SSD,.2,FY+1.3,-d/2+.12,g,8);
 B(.4,.15,.4,PLG,-w/4,FY+.98,0,g)};
// 식기 소독 보관고: 유리문 2·안쪽 선반(국그릇·밥그릇·식판)·자외선 등·온도 표시·바퀴
P.sterilizer=(g,w,d,h)=>{w=w||1.15;d=d||.65;h=h||1.75;for(const a of [-1,1])for(const b of [-1,1])caster(g,a*(w/2-.07),b*(d/2-.07));B(w,h-.12,d,SS,0,FY+.12+(h-.12)/2,0,g);
 B(w-.08,h-.42,.01,BLK,0,FY+.86,d/2+.002,g);for(let k=0;k<4;k++){const y=FY+.24+k*.33;B(w-.1,.012,.06,SSD,0,y,d/2-.02,g);
  for(let i=0;i<5;i++){const x=-w/2+.13+i*((w-.26)/4);if(k<2)for(let s=0;s<3;s++)C(.075,.05,.045,BOWL,x,y+.03+s*.045,d/2-.05,g,10);else for(let s=0;s<4;s++)B(.16,.018,.08,s%2?TRAY:TRAYB,x,y+.02+s*.025,d/2-.05,g)}}
 for(const s of [-1,1]){B(w/2-.04,h-.44,.012,GL,s*w/4,FY+.86,d/2+.02,g);B(.025,h-.44,.025,SSB,s*(w/2-.02),FY+.86,d/2+.02,g);vbar(g,.4,s*.06,FY+.95,d/2+.01)}
 B(w-.1,.02,.01,UV,0,FY+h-.33,d/2+.006,g);B(w,.16,.02,SSD,0,FY+h-.12,d/2+.005,g);B(.12,.05,.005,LEDR,-w/4,FY+h-.12,d/2+.018,g);knob(g,w/4,FY+h-.12,d/2+.015)};
// 보온고(문 2단·2열): 손잡이·온도계·바퀴·환기 구멍
P.warmCab=(g,w,d,h)=>{for(const a of [-1,1])for(const b of [-1,1])caster(g,a*(w/2-.07),b*(d/2-.07));B(w,h-.12,d,SS,0,FY+.12+(h-.12)/2,0,g);
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){const cx=-w/4+i*w/2,cy=FY+.18+j*.62+.3;B(w/2-.04,.58,.015,SSB,cx,cy,d/2+.008,g);hbar(g,.3,cx,cy+.2,d/2+.01)}
 B(.12,.06,.006,LEDR,0,FY+h-.08,d/2+.004,g);for(let k=0;k<5;k++)B(.2,.008,.004,BLK,-w/4+.0,FY+h-.06,d/2+.003-k*0,g)};
// 배식대(손님 쪽 -z): 몸통 줄눈·윗판·반찬통 7(밥·국·고기·계란·김치·나물·과일)·국자·김 가림 유리(기둥)·주방 쪽 문
P.servingLine=(g,L,d,opt)=>{opt=opt||{};B(L-.04,.08,d-.12,BLK,0,FY+.04,0,g);B(L,.78,d,SS,0,FY+.47,0,g);for(let x=-L/2+.62;x<L/2;x+=.62)B(.006,.7,.006,SSD,x,FY+.47,-d/2-.003,g);
 B(L+.04,.04,d+.06,SSB,0,FY+.88,0,g);const F=[FOOD.rice,FOOD.soup,FOOD.meat,FOOD.egg,FOOD.kim,FOOD.grn,FOOD.frt];
 /* opt.bins: 반찬통 가운데(묶음 x) 목록 — 주면 통만 만들고 음식은 kitchen.js가 통 기준점(anc 'bins')에 놓음(반찬 양이 줄고 채워지는 게 보임) */
 const xs=opt.bins||[...Array(7)].map((_,i)=>-L/2+.35+i*(L-.7)/6);const bins=[];
 xs.forEach((x,i)=>{B(.5,.022,.34,SSD,x,FY+.905,.04,g);for(const s of [-1,1])B(.006,.06,.34,SSD,x+s*.25,FY+.93,.04,g);bins.push({shape:'rect',c:[x,FY+.916,.04],w:.46,d:.3});
  if(!opt.bins){B(.46,.012,.3,F[i],x,FY+.91,.04,g);if(i===1){C(.008,.008,.35,SSB,x+.1,FY+1.04,.1,g,6).rotation.x=.5;C(.05,.04,.03,SSB,x+.1,FY+.93,.0,g,8)}if(i===0){B(.08,.01,.12,WHT,x+.12,FY+.93,.1,g)}}});anc(g,'bins',bins);
 for(let x=-L/2+.05;x<=L/2;x+=(L-.1)/4)C(.012,.012,.55,SSB,x,FY+1.17,-d/2+.1,g,6);const gl=B(L,.012,.34,GL,0,FY+1.4,-d/2+.2,g);gl.rotation.x=.35;B(L,.02,.2,SSB,0,FY+1.45,-d/2+.12,g);
 for(let x=-L/2+.4;x<L/2;x+=.9){B(.8,.5,.006,SSD,x+.05,FY+.45,d/2+.004,g);hbar(g,.2,x+.05,FY+.62,d/2)}};
// 퇴식구 선반: 롤러 줄·반납된 식판(그릇)·컵 바구니
P.returnShelf=(g,w,d)=>{legs4(g,w,d,.82,SSB);B(w,.03,d,SS,0,FY+.83,0,g);for(let x=-w/2+.06;x<w/2;x+=.1)C(.022,.022,d-.04,SSB,x,FY+.865,0,g,6).rotation.x=PI/2;
 for(const x of [-w/4,w/4-.1]){B(.36,.02,.28,TRAY,x,FY+.9,0,g);C(.06,.045,.05,BOWL,x-.08,FY+.935,.03,g,10);C(.055,.04,.045,BOWL,x+.08,FY+.935,-.03,g,10)}B(.36,.1,.36,PLG,w/2-.22,FY+.93,0,g);B(w-.1,.02,d-.1,SS,0,FY+.25,0,g)};
// 작업대: 윗판·밑 선반·다리·도마·그릇·칼(옵션: 앞 가림판)
P.workTable=(g,w,d,items)=>{legs4(g,w,d,.84,SSB,.04);B(w,.04,d,SSB,0,FY+.86,0,g);B(w-.08,.02,d-.08,SS,0,FY+.22,0,g);B(w,.04,.02,SS,0,FY+.86,-d/2,g);
 if(items){for(let x=-w/2+.4;x<w/2-.3;x+=1.0){B(.45,.025,.3,x>0?WHT:std('#3f8f6a',.6),x,FY+.893,0,g);B(.2,.01,.03,SSB,x+.12,FY+.91,.06,g);B(.08,.012,.03,BLK,x+.27,FY+.91,.06,g);C(.13,.08,.08,SSB,x+.4,FY+.92,-.1,g,12);C(.11,.11,.005,FOOD.grn,x+.4,FY+.958,-.1,g,12)}
  B(.5,.05,.35,PLG,0,FY+.27,0,g)}};
// 싱크(2조, 앞 +z): 개수대 2·수전 2·뒤 가림판
P.sink2=(g,w,d)=>{legs4(g,w,d,.84,SSB,.04);B(w,.04,d,SSB,0,FY+.88,0,g);for(const s of [-1,1]){B(w/2-.14,.006,d-.14,BLK,s*w/4,FY+.902,.02,g);C(.015,.015,.28,SSB,s*w/4,FY+1.04,-d/2+.06,g,6);C(.012,.012,.18,SSB,s*w/4,FY+1.17,-d/2+.14,g,6).rotation.x=PI/2;knob(g,s*w/4+.08,FY+.98,-d/2+.06)}
 B(w,.3,.03,SS,0,FY+1.05,-d/2+.015,g);B(w-.08,.02,d-.08,SS,0,FY+.22,0,g);anc(g,'basins',[-1,1].map(s=>({shape:'rect',c:[s*w/4,FY+.905,.02],w:w/2-.14,d:d-.14,tap:[s*w/4,FY+1.17,-d/2+.23]})))};
// ---------- 사물함·샤워·가구 ----------
// 사물함 문 n칸×tiers단 앞에 붙는 3D: 손잡이·이름표·문 사이 틈(세로)·위 비스듬한 덮개. Lw 전체 폭, d 깊이(앞 = +z)
P.lockerFront=(g,n,tiers,d,body)=>{const Lw=n*.36,hh=1.8/tiers;for(let i=0;i<n;i++){const x=-Lw/2+.18+i*.36;if(i)B(.006,1.8,.006,BLK,x-.18,FY+.95,d/2+.003,g);
  for(let j=0;j<tiers;j++){const yt=FY+.05+hh*(j+1);B(.02,.09,.022,SSD,x+.12,yt-hh*.55,d/2+.011,g);B(.1,.032,.006,WHT,x-.03,yt-.1,d/2+.003,g)}}
 const t=B(Lw,.015,d*1.07,body,0,FY+1.96,0,g);t.rotation.x=.35};
// 샤워 칸 안 소품(칸 한가운데 기준, 뒷벽 쪽 -z): 수전 손잡이·비누 선반·수건 걸이·배수구
P.showerBits=(g)=>{C(.035,.035,.05,SSB,0,FY+1.1,-.47,g,10).rotation.x=PI/2;B(.08,.02,.02,SSB,0,FY+1.1,-.43,g);B(.3,.02,.1,WHT,-.2,FY+1.25,-.46,g);C(.012,.012,.1,SSB,.25,FY+1.55,-.45,g,6).rotation.x=PI/2;C(.06,.06,.006,SSD,0,FY+.035,0,g,10)};
// 의자(앞 +z): 앉는 판·등받이·다리 4·등받이 기둥
P.chair=(g,mat,legM)=>{const m=legM||SSD;B(.42,.04,.42,mat,0,FY+.45,0,g);B(.42,.32,.03,mat,0,FY+.74,-.2,g);for(const a of [-1,1]){for(const b of [-1,1])C(.012,.012,.44,m,a*.18,FY+.22,b*.18,g,5);C(.011,.011,.32,m,a*.18,FY+.6,-.2,g,5)}};
// 팔걸이 의자(앞 +z, 천)
P.armChair=(g,mat,w)=>{w=w||.7;B(w,.18,.62,mat,0,FY+.3,0,g);B(w-.2,.1,.55,mat,0,FY+.42,.02,g);B(w,.45,.16,mat,0,FY+.6,-.24,g);for(const s of [-1,1])B(.1,.25,.6,mat,s*(w/2-.05),FY+.5,0,g);for(const a of [-1,1])for(const b of [-1,1])C(.02,.015,.12,WOODD,a*(w/2-.06),FY+.06,b*.24,g,6)};
// 책장(앞 +z): 칸·책(색 여러 가지)
const BOOK=['#c62828','#1565c0','#2e7d32','#f9a825','#6a1b9a','#37474f','#ef6c00'].map(c=>std(c,.7));
P.shelf=(g,w,h,d,rows)=>{B(w,.02,d,WOOD,0,FY+h,0,g);B(w,h,.02,WOOD,0,FY+h/2,-d/2,g);for(const s of [-1,1])B(.02,h,d,WOOD,s*w/2,FY+h/2,0,g);
 for(let r=0;r<rows;r++){const y=FY+.03+r*h/rows;B(w,.02,d,WOOD,0,y,0,g);let x=-w/2+.04,k=r*3;while(x<w/2-.1){const bw=.03+((k*7)%5)*.008,bh=h/rows*(.6+((k*3)%4)*.08);B(bw,bh,d*.8,BOOK[k%BOOK.length],x+bw/2,y+.01+bh/2,.01,g);x+=bw+.004;k++;if(k%11===0)x+=.12}}};
// 화분(큰 잎)
const LEAF=std('#3f7d3a',.8,0,{flatShading:true}),POT=std('#8a6a55',.8);
P.plant=(g,s)=>{s=s||1;C(.15*s,.11*s,.3*s,POT,0,FY+.15*s,0,g,10);C(.13*s,.13*s,.01,std('#4a3426',.9),0,FY+.29*s,0,g,10);for(let k=0;k<6;k++){const a=k/6*PI*2;const l=B(.12*s,.02,.42*s,LEAF,Math.cos(a)*.12*s,FY+(.5+(k%3)*.08)*s,Math.sin(a)*.12*s,g);l.rotation.y=-a+PI/2;l.rotation.x=-.6}C(.012,.012,.3*s,WOODD,0,FY+.42*s,0,g,5)};
// 병원 침대(머리 -x 쪽, 길이 x): 바퀴·틀·머리·발판·옆 난간·매트·베개·이불
P.bed=(g,Lx,w)=>{Lx=Lx||1.95;w=w||.9;for(const a of [-1,1])for(const b of [-1,1])caster(g,a*(Lx/2-.1),b*(w/2-.08));B(Lx,.08,w,SSD,0,FY+.3,0,g);B(Lx-.1,.04,w-.08,SSB,0,FY+.36,0,g);
 B(.04,.55,w,WHT,-Lx/2+.02,FY+.62,0,g);B(.04,.35,w,WHT,Lx/2-.02,FY+.52,0,g);for(const s of [-1,1]){B(.7,.03,.03,SSB,-.3,FY+.72,s*(w/2+.01),g);for(const x of [-.6,0])B(.025,.3,.025,SSB,x,FY+.58,s*(w/2+.01),g)}
 B(Lx-.1,.14,w-.06,std('#eef3f6',.9),0,FY+.45,0,g);B(.4,.1,.55,WHT,-Lx/2+.3,FY+.57,0,g);B(Lx*.55,.05,w-.02,std('#8fb6d6',.95),Lx*.18,FY+.545,0,g)};
// 약품장(앞 +z): 위 유리문·약 상자·아래 문·적십자
P.medCab=(g,w,h,d)=>{B(w,h,d,WHT,0,FY+h/2,0,g);B(w-.06,h*.45,.005,std('#dfe7ea',.5),0,FY+h*.72,d/2+.002,g);for(let r=0;r<3;r++)for(let i=0;i<5;i++)B(.12,.1,.12,[WHT,std('#e57373',.6),std('#64b5f6',.6),std('#fff59d',.6)][(r+i)%4],-w/2+.12+i*(w-.2)/4,FY+h*.55+r*.15,d/2-.08,g);
 for(const s of [-1,1]){B(w/2-.04,h*.45,.01,GL,s*w/4,FY+h*.72,d/2+.01,g);B(w/2-.04,h*.42,.015,WHT,s*w/4,FY+h*.25,d/2+.008,g);vbar(g,.15,s*.05,FY+h*.38,d/2)}B(.12,.035,.005,RED,0,FY+h*.97,d/2+.003,g);B(.035,.12,.005,RED,0,FY+h*.97,d/2+.003,g)};
// 책상(앞 +z, 사람은 +z 쪽에 앉음): 나무 윗판·옆 다리판·가림판·서랍
P.desk=(g,w,d,mon)=>{B(w,.03,d,WOOD,0,FY+.74,0,g);B(w,.02,d,WOODD,0,FY+.715,0,g);for(const s of [-1,1])B(.03,.7,d-.04,PLG,s*(w/2-.03),FY+.36,0,g);B(w-.08,.35,.02,PLG,0,FY+.5,-d/2+.03,g);
 B(.4,.5,d-.1,WHT,w/2-.24,FY+.27,0,g);for(let k=0;k<3;k++)B(.08,.015,.01,SSD,w/2-.24,FY+.1+k*.16,d/2-.04,g);
 if(mon){B(.5,.3,.02,BLK,0,FY+1.0,-d/2+.12,g);B(.46,.26,.005,LEDB,0,FY+1.0,-d/2+.132,g);B(.04,.15,.04,BLK,0,FY+.82,-d/2+.1,g);B(.45,.015,.15,PLG,0,FY+.765,.05,g)}};
// 소파(앞 +z): 등·팔걸이·쿠션 3·다리
P.sofa=(g,w,mat)=>{B(w,.22,.75,mat,0,FY+.25,0,g);for(let i=0;i<3;i++)B(w/3-.03,.12,.6,mat,-w/3+i*w/3,FY+.42,.05,g);B(w,.45,.18,mat,0,FY+.55,-.29,g);for(const s of [-1,1])B(.14,.28,.75,mat,s*(w/2-.07),FY+.46,0,g);
 for(const a of [-1,1])for(const b of [-1,1])C(.02,.015,.12,WOODD,a*(w/2-.08),FY+.06,b*.3,g,6);B(.35,.3,.1,std('#f3e5f5',.9),-w/3,FY+.62,-.17,g).rotation.x=-.2};
P.rug=(g,w,d,mat)=>{B(w,.008,d,mat,0,FY+.008,0,g)};
P.lamp=(g)=>{C(.12,.14,.03,BLK,0,FY+.015,0,g,10);C(.012,.012,1.45,SSD,0,FY+.75,0,g,6);C(.12,.2,.25,std('#fff3e0',.8),0,FY+1.5,0,g,12)};
return P};
