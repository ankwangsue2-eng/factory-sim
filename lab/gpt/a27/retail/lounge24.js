// a24 창가 라운지 B안(라운지배치 회의 결론 2026-12-20, 광수 07:19 B안). 층 자료 data.lounge24 = [[종류,x0,y0,x1,y1,'W'|'E'],...]
// 종류: C 라운지의자 · S 바의자 · T 탁자 · WT 휠체어용 탁자 · K 콘솔겸바(앞 0.80 / 뒤 1.05) · B 뱅킷 · W 휠체어 자리 · P 화분 · R 러그 · DT 식탁 · DC 식탁의자 · SC 조각 받침대
// 모든 의자는 유리 쪽(−y)을 봄. 재질 = 결론 8장 재질표(층마다 다른 옷, 같은 의자 복붙 금지). 뼈대 = 본판 B2 발렛 라운지 80점 안락의자·VIP소파·스탠드테이블(dept_build.js valetLounge) 그대로 옮김.
// 원본 = lab/gpt/a24/retail/lounge24.js, 팩 = packs/lounge24.js(같은 파일). 자료 = src/layout20/a24_lounge24.py.
window.Lounge24=function(C,{data:d,f,h,box,cyl,occupied}){
 const R=C.lounge24Report={level:f,items:0,seats:0,wheel:0,byKind:{},tri0:0}
 const L=d.lounge24||[];if(!L.length)return R
 const M6='#A88B5E',M8='#2B2D30',RUG='#E2DACB'
 // 층별 옷(결론 8장). 16층 동쪽 = 같은 자리 다른 옷(토프 가죽·먹 남색 벨벳)
 const S={
  10:{wood:'#C9B496',grain:'#B39C7C',cush:'#EDE6D8',top:'#D9C7A7',acc:'#4F6A5A',rug:'#4F6A5A',stool:'#4F6A5A',pot:'#CFC8BC',leaf:'#7C8A62',big:'#5F7A5C'},
  11:{wood:'#D9CBB4',cush:'#E6DCCB',pipe:'#6A3440',base:'#D9C7A7',top:'#E8E3DA',rug:'#6A3440',pot:'#46423E',big:'#5F7A5C'},
  13:{wood:'#5B4636',grain:'#4A3A2D',cush:'#2E3B55',edge:'#3E4D6B',top:'#E8E3DA',acc:M6,rug:'#2E3B55',stool:'#2E3B55',pot:'#EDE8DF',leaf:'#5F7A5C',big:'#4F6A4A'},
  14:{cush:'#9A948A',stripe:'#8A847A',base:'#D2C2A6',top:'#D2C2A6',leg:'#6B6762'},
  15:{cush:'#A49D92',base:'#D2C2A6',top:'#D2C2A6',leg:M8},
  16:{wood:'#5B4636',groove:'#3F3026',top:'#3A3633',vein:'#8A8279',cush:'#24304A',edge:'#33425F',leather:'#2B2A28',stool:'#2B2A28'}
 }
 const base=S[f]||S[10]
 // 13층 이상은 층 자료 finish 표로 거칠기·금속(결론 8장 R/M). 10·11층은 공용 표 그대로(다른 층 색을 건드리지 않음).
 if(d.finish){const fin={'a88b5e':[.35,.9,.6,2],'2b2d30':[.7,0,.2,0],'e2dacb':[.95,0,.15,4],'5b4636':[.55,0,.35,1],'4a3a2d':[.55,0,.35,1],'3f3026':[.55,0,.35,1],'2e3b55':[.9,0,.19,4],'3e4d6b':[.9,0,.19,4],'24304a':[.9,0,.19,4],'33425f':[.9,0,.19,4],'1f2638':[.9,0,.19,4],
   'e8e3da':[.25,0,.5,3],'3a3633':[.2,0,.6,3],'8a8279':[.2,0,.6,3],'2b2a28':[.5,0,.3,0],'6e655c':[.5,0,.3,0],'9a948a':[.55,0,.25,0],'8a847a':[.55,0,.25,0],'d2c2a6':[.55,0,.3,1],'6b6762':[.6,.3,.3,0],'a49d92':[.95,0,.15,4],'ede8df':[.85,0,.2,3],'5f7a5c':[.9,0,.1,0],'4f6a4a':[.9,0,.1,0]}
  for(const k in fin)if(!d.finish[k])d.finish[k]=fin[k]}
 // 삼각형 세기(폰 속도 기준 층당 2만 이하): 상자 12, 원기둥 4n, 공 2n·(0.6n−1)
 let FY=null   // L2 12/20: 마주 보는 의자(CF·DCF) = 같은 모양을 y축으로 뒤집어 그림(앞 = +y)
 const fy=y=>FY==null?y:2*FY-y
 const B=(x,y,z,w,dd,t,c,a=0)=>{R.tri0+=12;return box(x,fy(y),z,w,dd,t,c,FY==null?a:-a)}          // 바닥 기준 높이 z
 const Y=(x,y,z,r,t,c,n=10,r2=r)=>{R.tri0+=4*n;return cyl(x,fy(y),z,r,t,c,n,r2)}
 const bar=(x,y,z,u,v,w,r,c,n=6)=>{R.tri0+=4*n;return C.bar(x,fy(y),h+z,u,fy(v),h+w,r,c,n)}
 const ball=(x,y,z,rx,ry,rz,c,n=7)=>{R.tri0+=2*n*(Math.max(4,Math.round(n*.6))-1);return C.sphere(x,fy(y),h+z,rx,ry,rz,c,n)}
 const lamp=C.glow('#FFE6C7',1)
 const solid=(x0,y0,x1,y1)=>{C.obstacle&&C.obstacle((x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0);occupied&&occupied.push([(x0+x1)/2,(y0+y1)/2,Math.hypot(x1-x0,y1-y0)/2])}   // 사람 길·뒤에 놓는 화분이 가구를 피함
 // 작은 잎 덤불(공용 화분 잎 모양: 겹친 둥근 잎 뭉치)
 function leaves(x,y,z,r,H,c,n=4){for(let i=0;i<n;i++){const t=i/n*6.283+.4,q=r*.45;ball(x+Math.cos(t)*q,y+Math.sin(t)*q,z+H*(.35+.25*(i%2)),r*.62,r*.62,H*.42,c,6)}ball(x,y,z+H*.7,r*.6,r*.6,H*.38,c,6)}
 function plantBox(x,y,z,w,dd,st){B(x,y,z,w,dd,.16,st.pot||'#CFC8BC');B(x,y,z+.16,w-.03,dd-.03,.012,'#4A3A2C');for(let u=-w/2+.12;u<w/2-.05;u+=.24)leaves(x+u,y,z+.17,.11,.2,st.leaf||'#5F7A5C',3)}
 // ── 라운지 의자: 80점 안락의자 뼈대(다리 4·몸통·앉는 쿠션 + 앞 둥근 테·등판 + 둥근 말이·등쿠션·팔걸이 2 + 둥근 윗면) ──
 function armchair(cx,cy,W,D,st,club){
  const y0=cy-D/2,y1=cy+D/2   // 앞 = y0(유리 쪽)
  if(club){                   // 16층 대기 살롱: 둥근 등 클럽 의자(월넛 받침 + 벨벳 둥근 등)
   B(cx,cy,0,W-.06,D-.06,.1,st.wood);B(cx,cy,.1,W,D,.2,st.cush)
   B(cx,cy-.05,.3,W-.24,D-.22,.12,st.edge);bar(cx-W/2+.14,y0+.12,.38,cx+W/2-.14,y0+.12,.38,.055,st.edge,6)
   const r=W/2-.05;for(let i=0;i<7;i++){const t=Math.PI*(i/6),a=t-Math.PI/2,px=cx+Math.cos(t)*r*.92,py=cy+.06+Math.sin(t)*r*.62
    B(px,py,.3,.16,.13,.42-.06*Math.abs(i-3)/3,st.cush,a)}
   bar(cx-r*.92,cy+.06,.7,cx,cy+.06+r*.62,.74,.06,st.cush,6);bar(cx,cy+.06+r*.62,.74,cx+r*.92,cy+.06,.7,.06,st.cush,6)
   return
  }
  const leg=st.wood,body=f===10?st.cush:st.cush,frame=st.wood
  for(const u of [-W/2+.06,W/2-.06])for(const v of [y0+.06,y1-.06])B(cx+u,v,0,.045,.045,.13,leg)
  B(cx,cy+.02,.13,W-.02,D-.08,.15,f===10?frame:body)                                   // 몸통(10층 오크 틀 / 13층 벨벳 몸통)
  bar(cx-W/2+.04,y0+.08,.2,cx+W/2-.04,y0+.08,.2,.07,f===10?frame:body,6)               // 앞 모서리 둥글게
  B(cx,cy+.02,.28,W-.3,D-.3,.1,body);bar(cx-W/2+.16,y0+.17,.34,cx+W/2-.16,y0+.17,.34,.05,body,6)   // 앉는 쿠션 + 앞 둥근 테
  B(cx,y1-.09,.13,W,.16,.56,frame);bar(cx-W/2+.03,y1-.09,.69,cx+W/2-.03,y1-.09,.69,.085,frame,6)  // 등판 + 둥근 말이
  B(cx,y1-.24,.36,W-.34,.12,.3,body);bar(cx-W/2+.19,y1-.24,.66,cx+W/2-.19,y1-.24,.66,.06,body,6)  // 등쿠션 + 둥근 위
  for(const s of [-1,1]){const u=cx+s*(W/2-.08);B(u,cy,.13,.14,D-.12,.33,f===10?frame:body);bar(u,y0+.08,.47,u,y1-.18,.47,.075,f===10?frame:body,6)}
  if(f===13)bar(cx-W/2+.05,y0+.13,.29,cx+W/2-.05,y0+.13,.29,.012,st.edge,4)           // 13층 벨벳 가장자리 줄
 }
 // ── 둥근 탁자(80점 스탠드테이블 뼈대: 받침 원판·기둥·상판) / 네모 탁자 ──
 function table(x0,y0,x1,y1,H,st,wheel){
  const cx=(x0+x1)/2,cy=(y0+y1)/2,w=x1-x0,dd=y1-y0,round=Math.abs(w-dd)<.06
  const leg=st.leg||M6,top=st.top
  Y(cx,cy,0,Math.min(w,dd)*.32,.025,leg,12);Y(cx,cy,.025,.028,H-.055,leg,8)
  if(round){Y(cx,cy,H-.03,w/2,.03,top,f===16?18:16);Y(cx,cy,H-.034,w/2-.012,.006,M6,16)}
  else{B(cx,cy,H-.03,w,dd,.03,top);B(cx,cy,H-.06,w*.6,dd*.5,.03,leg)
   if(st.vein){B(cx-w*.12,cy+.02,H+.0005,w*.55,.008,.001,st.vein,.18);B(cx+w*.18,cy-.08,H+.0005,w*.35,.006,.001,st.vein,-.12)}}
  if(f===16){Y(cx+w*.22,cy,H,.045,.012,M6,8);Y(cx+w*.22,cy,H+.012,.012,.17,M6,6);ball(cx+w*.22,cy,H+.22,.065,.065,.055,lamp,8)}   // 무선 탁상등
  if(f===10&&round){B(cx-.06,cy+.04,H,.16,.11,.025,'#4F6A5A');B(cx-.06,cy+.04,H+.025,.15,.1,.02,'#EDE6D8')}   // 책 두 권
  if(f===13&&round){Y(cx+.08,cy,H,.035,.09,'#EDE8DF',8)}
  if(wheel){B(cx,cy+dd/2-.03,H-.08,w*.8,.02,.05,M6)}   // 휠체어용: 높은 상판 아래 무릎 공간(가로대 하나만)
 }
 // ── 콘솔겸바: 앞단(0.80, 의자 쪽) + 뒤 바 상판(1.05, 바 의자 쪽), 막힌 몸통·걸레받이·발판판·끝판 ──
 function consoleBar(x0,y0,x1,y1,st,side){
  const w=x1-x0,cx=(x0+x1)/2,dd=y1-y0,fd=dd*.42,bd=dd-fd
  const body=st.wood,top=f===10?st.wood:st.top
  B(cx,y0+fd/2,.1,w-.02,fd-.05,.68,body);B(cx,y0+fd/2,0,w-.06,fd-.1,.1,M6)            // 앞단 몸통 + 걸레받이(들어감)
  B(cx,y0+fd/2,.78,w,fd,.025,body)                                                       // 앞단 윗판
  B(cx,y1-bd/2,.1,w-.02,bd-.04,.91,body);B(cx,y1-bd/2,0,w-.06,bd-.1,.1,M6)              // 뒤 몸통
  B(cx,y1-bd/2+.02,1.01,w,bd+.04,.035,top)                                              // 바 상판
  if(f===10)B(cx,y1+.035,1.01,w,.012,.035,st.acc)                                       // 앞끝 초록 띠
  if(f===13)B(cx,y1+.035,1.035,w,.012,.01,M6)                                            // 금 줄
  bar(x0+.08,y1+.1,.22,x1-.08,y1+.1,.22,.016,M6,6)                                      // 발판 봉
  for(let u=x0+.4;u<x1-.2;u+=1.2){B(u,y1+.05,.2,.03,.1,.03,M6)}
  if(f===16)for(let u=x0+.06;u<x1-.03;u+=.04)B(u,y0+.005,.12,.012,.012,.64,st.groove)  // 세로 홈(앞면)
  else for(let u=x0+.05;u<x1-.03;u+=.6)B(u,y0+.004,.1,.006,.008,.68,st.grain||body)      // 결 맞춤 판 이음
  // 끝판(폭 0.30·높이 1.05) — 16층은 레스토랑 벽에 묻는 쪽 끝판 없음
  const ends=f===16?[side==='W'?x0:x1]:[x0,x1]
  for(const x of ends)B(x+(x===x0?.02:-.02),cy0(y0,y1),0,.04,dd+.02,1.05,body)
  // 앞단 위: 10층 책 선반 + 돌 화분 상자, 13층 강좌 카드 꽂이 + 화분, 16층 화분 하나
  if(f===10){const books=['#4F6A5A','#8A957E','#D9C7A7','#6A3440','#C9B496','#4F6A5A'];
   for(let u=x0+.25,i=0;u<x1-.9;u+=1.35,i++){for(let j=0;j<9;j++)B(u+j*.045,y0+fd/2,.805,.035,.17,.16+.04*((i+j)%3),books[(i+j)%6]);plantBox(u+.85,y0+fd/2,.805,.55,.18,st)}}
  else if(f===13){for(let u=x0+.4,i=0;u<x1-.6;u+=1.3,i++){B(u,y0+fd/2,.805,.22,.08,.015,M6);B(u,y0+fd/2,.82,.18,.01,.13,'#EDE8DF',.08);plantBox(u+.7,y0+fd/2,.805,.5,.18,st)}}
  else plantBox(cx-.5,y0+fd/2,.805,.5,.16,{pot:'#3A3633',leaf:'#5F7A5C'})
  solid(x0,y0,x1,y1)
 }
 const cy0=(a,b)=>(a+b)/2
 // ── 바 의자(바닥 고정 회전형): 10 둥근 초록 · 13 낮은 등 남색 · 16 등 고리 차콜 ──
 function stool(cx,cy,st){
  Y(cx,cy,0,.19,.02,M6,12);Y(cx,cy,.02,.028,.7,M6,8)
  for(let i=0;i<8;i++){const a=i/8*6.283,b=(i+1)/8*6.283,r=.17;bar(cx+Math.cos(a)*r,cy+Math.sin(a)*r,.3,cx+Math.cos(b)*r,cy+Math.sin(b)*r,.3,.009,M6,4)}  // 발걸이 링
  for(let i=0;i<4;i++){const a=i/4*6.283+.78;bar(cx,cy,.3,cx+Math.cos(a)*.17,cy+Math.sin(a)*.17,.3,.008,M6,4)}
  Y(cx,cy,.71,.2,.05,st.stool,14,.19);Y(cx,cy,.76,.19,.012,st.stool,14,.17)
  if(f===13){for(let i=0;i<5;i++){const t=Math.PI*(.15+.7*i/4),px=cx+Math.cos(t)*.17,py=cy+Math.sin(t)*.17;B(px,py,.77,.08,.04,.16,st.stool,t-Math.PI/2)}}
  if(f===16){bar(cx-.16,cy+.06,.76,cx-.16,cy+.1,1.02,.012,M6,5);bar(cx+.16,cy+.06,.76,cx+.16,cy+.1,1.02,.012,M6,5)
   for(let i=0;i<6;i++){const a=Math.PI*i/6,b=Math.PI*(i+1)/6;bar(cx-Math.cos(a)*.16,cy+.1+Math.sin(a)*.05,1.02,cx-Math.cos(b)*.16,cy+.1+Math.sin(b)*.05,1.02,.012,M6,5)}}
 }
 // ── 뱅킷(80점 VIP소파 뼈대: 받침·좌판·자리 이음·등판·팔걸이·등쿠션), 진짜 벽에 등 ──
 function banquette(x0,y0,x1,y1,st){
  const w=x1-x0,cx=(x0+x1)/2,dd=y1-y0,n=Math.floor(w/.7+1e-6)
  B(cx,cy0(y0,y1),0,w-.04,dd-.06,.12,st.base)                                           // 받침(11 트래버틴·14/15 애쉬)
  B(cx,y0+(dd-.16)/2,.12,w-.06,dd-.16,.33,st.cush)                                     // 좌판
  bar(x0+.04,y0+.05,.42,x1-.04,y0+.05,.42,.05,st.cush,6)                               // 앞 둥근 테
  if(f===11)bar(x0+.03,y0+.005,.43,x1-.03,y0+.005,.43,.012,st.pipe,4)                 // 와인 파이핑
  for(let k=1;k<n;k++)B(x0+k*w/n,y0+(dd-.16)/2,.45,.012,dd-.2,.005,f===11?st.pipe:'#7E786F')
  B(cx,y1-.08,.12,w,.16,.84,st.cush)                                                    // 등판
  B(cx,y1-.08,.96,w+.02,.18,.04,f===11?st.wood:st.base)                                // 등 위 캡(11 라임워시 오크·14/15 애쉬)
  if(f===11)for(let z=.55;z<.93;z+=.15)B(cx,y1-.165,z,w-.04,.008,.012,'#D6CBB8')      // 가로 누빔 줄
  if(f===14)for(let u=x0+.06;u<x1-.02;u+=.12)B(u,y1-.165,.48,.012,.008,.44,st.stripe)  // 세로 줄
  for(const s of [-1,1]){const u=s<0?x0+.06:x1-.06;B(u,cy0(y0,y1),.12,.12,dd-.04,.42,st.cush);bar(u,y0+.04,.56,u,y1-.12,.56,.06,st.cush,6)}
  if(f===14)for(const u of [x0+.02,x1-.02])B(u,y0+.3,.3,.012,.09,.12,M8)               // 팔 끝 콘센트 판
  solid(x0,y0,x1,y1)
 }
 function diningChair(cx,cy,W,D,st,side){   // 16층 식탁 의자: 차콜(동쪽 토프) 가죽 둥근 등 의자 — 감싸는 등·누빔 좌판·샴페인 금속 가는 다리(결론 8장)
  const col=f===16&&side==='E'?'#6E655C':st.leather,dk=f===16&&side==='E'?'#5A524A':'#1E1D1C'
  for(const u of [-W/2+.05,W/2-.05])for(const v of [-D/2+.05,D/2-.06])bar(cx+u*.8,cy+v*.8,.43,cx+u,cy+v,0,.012,M6,3)
  B(cx,cy,.4,W-.04,D-.06,.04,dk);B(cx,cy-.01,.44,W-.02,D-.08,.065,col)                  // 좌판 받침 + 쿠션
  bar(cx-W/2+.04,cy-D/2+.05,.47,cx+W/2-.04,cy-D/2+.05,.47,.034,col,4)                   // 앞 둥근 테
  const r=W/2-.01;for(let i=0;i<5;i++){const t=Math.PI*(i/4),px=cx+Math.cos(t)*r*.95,py=cy+D/2-.1+Math.sin(t)*.1   // 감싸는 등(반원)
   B(px,py,.47,.12,.05,.34-.08*Math.abs(i-2)/2,col,t-Math.PI/2)}
  bar(cx-r*.95,cy+D/2-.1,.8,cx,cy+D/2,.83,.028,col,4);bar(cx,cy+D/2,.83,cx+r*.95,cy+D/2-.1,.8,.028,col,4)
  B(cx,cy+D/2-.05,.62,W*.5,.01,.012,M6)                                                    // 등 뒤 금속 줄
 }
 function plant(x0,y0,x1,y1,big,st){
  const cx=(x0+x1)/2,cy=(y0+y1)/2,r=Math.min(x1-x0,y1-y0)/2
  if(big){Y(cx,cy,0,r*.92,.52,st.pot||'#CFC8BC',14,r*.82);Y(cx,cy,.52,r*.8,.02,'#4A3A2C',12)
   bar(cx,cy,.5,cx+.02,cy-.01,1.35,.03,'#6B5440',5);bar(cx+.01,cy,1.0,cx-.1,cy+.04,1.3,.016,'#6B5440',4)   // 좁은 무화과(잎이 화분 폭 밖으로 안 나감 — 13층 중정 쪽 벽). 잎 색은 공용 표의 무광 잎 색(거칠기 1 — 10·11층에서 하늘 반사로 회색 되던 것 막음)
   const q=r*.95;for(const [i,[u,v,z,s]] of [[0,0,1.42,.26],[-.1,.05,1.18,.22],[.1,-.05,1.05,.22],[.03,.09,.88,.2],[-.06,-.08,1.58,.18],[.08,.07,1.3,.18]].entries()){const rr=Math.min(s,q-Math.hypot(u,v));ball(cx+u,cy+v,z,rr,rr*.95,s*.85,i%2?'#5A7840':'#4E6B3A',7)}
   if(f===10){const u=cx+r+.13   // 반려견 물그릇(나무 받침 위)·목줄 고리(화분에 다리 둘로 붙음)
    B(u,cy,0,.32,.36,.045,'#8A6A4C');Y(u,cy,.045,.1,.06,'#EDE8DF',12,.125);Y(u,cy,.1,.1,.007,'#4F93A8',12)
    bar(cx+r*.93,cy-.08,.44,cx+r*.93,cy+.08,.44,.012,M6,5);for(const v of [-.07,.07])bar(cx+r*.78,cy+v,.44,cx+r*.93,cy+v,.44,.009,M6,4)}
  }else{Y(cx,cy,0,r*.75,.34,st.pot||'#CFC8BC',12,r*.68);bar(cx,cy,.34,cx,cy,.7,.018,'#6B5440',4);leaves(cx,cy,.6,r*.7,.55,st.leaf||'#7C8A62',5)}
 }
 function rug(x0,y0,x1,y1,st){
  const cx=(x0+x1)/2,cy=(y0+y1)/2,w=x1-x0,dd=y1-y0,t=.04   // L2: 테 얇게(0.08→0.04) — 두꺼운 짙은 테가 바닥 구덩이처럼 보였음
  B(cx,cy,.002,w,dd,.008,st.rug);B(cx,cy,.004,w-2*t,dd-2*t,.008,RUG)
  if(f===13){B(cx,cy,.0045,w-2*t-.04,dd-2*t-.04,.008,'#B89B6A');B(cx,cy,.005,w-2*t-.08,dd-2*t-.08,.008,RUG)}
 }
 function wheelSpot(x0,y0,x1,y1){        // 휠체어 자리: 바닥 금속 줄눈 테 + 작은 표시 원판
  const cx=(x0+x1)/2,cy=(y0+y1)/2,w=x1-x0,dd=y1-y0
  for(const [x,y,ww,d2] of [[cx,y0+.01,w,.02],[cx,y1-.01,w,.02],[x0+.01,cy,.02,dd],[x1-.01,cy,.02,dd]])B(x,y,.001,ww,d2,.004,M6)
  Y(cx,y1-.25,.001,.12,.004,'#3E6FA8',16);Y(cx,y1-.25,.003,.07,.004,'#F4F1EA',12)
  // L2: 휠체어 자리 바닥 그림(파란 네모 + 흰 휠체어) — 옆 낮은 탁자가 혼자 놓인 탁자로 보이지 않게
  { const W2=.5,qx=cx,qy=(y0+y1)/2,w8='#F4F1EA',z=.016
   B(qx,qy,.008,W2,W2,.004,'#2F5F9E')
   Y(qx-.04,qy-.17,z,.04,.004,w8,10)
   bar(qx-.04,qy-.11,z,qx-.04,qy+.02,z,.018,w8,4);bar(qx-.04,qy-.06,z,qx+.07,qy-.06,z,.016,w8,4)
   bar(qx-.04,qy+.02,z,qx+.08,qy+.02,z,.016,w8,4);bar(qx+.08,qy+.02,z,qx+.13,qy+.14,z,.016,w8,4)
   for(let k=0;k<10;k++){const a=-.5+k*.42,b=a+.42;bar(qx-.03+Math.cos(a)*.12,qy+.07+Math.sin(a)*.12,z,qx-.03+Math.cos(b)*.12,qy+.07+Math.sin(b)*.12,z,.012,w8,4)} }   // L2: 휠체어 자리 바닥 그림(옆 낮은 탁자가 혼자 놓인 탁자로 보이지 않게)
 }
 function pedestal(x0,y0,x1,y1){          // 11층 조각 받침대 + 작은 추상 조각(실제 작품 아님)
  const cx=(x0+x1)/2,cy=(y0+y1)/2,w=x1-x0
  B(cx,cy,0,w,w,.06,M6);B(cx,cy,.06,w-.02,w-.02,.94,'#EDE8DF');B(cx,cy,1.0,w,w,.02,'#EDE8DF')
  ball(cx,cy,1.18,.12,.08,.17,'#6A3440',10);bar(cx-.1,cy,1.04,cx+.08,cy,1.36,.025,M6,6);ball(cx+.08,cy,1.38,.05,.05,.05,M6,8)
  solid(x0,y0,x1,y1)
 }
 // 11층 화장실 앞벽 마감(뱅킷 등 뒤): 월넛 세로 루버 + 작은 액자 3점(색면, 실제 작품 아님)
 function louvre(x0,x1,y){for(let u=x0+.03;u<x1;u+=.09)B(u,y-.0125,1.0,.035,.025,1.45,'#5B4636');
  const pal=[['#C9B496','#6A3440'],['#8A957E','#EDE6D8'],['#2E3B55','#D9C7A7']]
  for(let i=0;i<3;i++){const u=x0+(x1-x0)*(i+.5)/3;B(u,y-.035,1.3,.5,.02,.62,M6);B(u,y-.047,1.33,.44,.006,.56,pal[i][0]);B(u-.05,y-.052,1.43,.18,.006,.3,pal[i][1])}}
 // ── 벽 소화기(공용 wallCabinets18 함 모양, 소화기만): 벽 앞에 붙임, 앞 = (sin a, −cos a) ──
 function extinguisher(x,y,a,half){
  const at=(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),y+u*Math.sin(a)-v*Math.cos(a)],b=(u,v,z,W,D,H,c)=>B(...at(u,v),z,W,D,H,c,a)
  const v0=half+.002,w=.45
  b(0,v0+.05,.37,w,.1,.86,'#9AA0A2');b(0,v0+.103,.382,w-.024,.006,.836,'#7F2521');b(0,v0+.108,.394,w-.043,.009,.812,'#B72D27')
  b(.5*w-.068,v0+.118,.75,.031,.01,.11,'#3A3D40');b(0,v0+.012,1.25,.396,.024,.16,'#9AA0A2');b(0,v0+.026,1.258,.38,.006,.144,'#B72D27')
  for(const [z,ww,hh] of [[.86,.268,.113],[1.33,.374,.13]])C.text('소화기',...at(0,v0+(z>1?.031:.115)),h+z-hh/2+.02,ww,hh,a,'#FFF8EB','#B72D27')
  C.obstacle&&C.obstacle(...at(0,v0+.05),.5,.5)
 }
 for(const [k,x0,y0,x1,y1,side,xa,xh,xw,xy] of L){
  if(k==='X'){extinguisher(xw,xy,xa,xh);R.ext=(R.ext||0)+1;continue}
  const st=f===16&&side==='E'?{...base,cush:'#1F2638',edge:'#2A3350',leather:'#6E655C',stool:'#6E655C'}:base
  const cx=(x0+x1)/2,cy=(y0+y1)/2,w=x1-x0,dd=y1-y0
  R.items++;R.byKind[k]=(R.byKind[k]||0)+1
  if(k==='C'){armchair(cx,cy,w,dd,st,f===16);R.seats++}
  else if(k==='CF'){FY=cy;armchair(cx,cy,w,dd,st,f===16);FY=null;R.seats++}      // 마주 보는 라운지의자(앞 = +y, 탁자 쪽)
  else if(k==='S'){stool(cx,cy,st);R.seats++}
  else if(k==='T')table(x0,y0,x1,y1,f===14||f===15?.64:.5,st)   // L2: 14·15층 뱅킷 앞 탁자 0.74→0.64(도안팀 '높은 바 탁자처럼 보임', 뱅킷 좌판 0.45에 맞춘 카페 높이)
  else if(k==='WT')table(x0,y0,x1,y1,.75,st,true)
  else if(k==='K')consoleBar(x0,y0,x1,y1,st,side)
  else if(k==='B'){banquette(x0,y0,x1,y1,st);R.seats+=Math.floor(w/.7+1e-6)
   if(f===11&&y1<33)louvre(x0,x1,y1-.005)}
  else if(k==='DT'){table(x0,y0,x1,y1,.75,st)}
  else if(k==='DC'){diningChair(cx,cy,w,dd,st,side);R.seats++}
  else if(k==='DCF'){FY=cy;diningChair(cx,cy,w,dd,st,side);FY=null;R.seats++}   // 마주 보는 식탁 의자
  else if(k==='W'){wheelSpot(x0,y0,x1,y1);R.wheel++}
  else if(k==='P')plant(x0,y0,x1,y1,w>.56,st)
  else if(k==='R')rug(x0,y0,x1,y1,st)
  else if(k==='SC')pedestal(x0,y0,x1,y1)
  if(['C','CF','S','T','WT','DT','DC','DCF','P','BN'].includes(k))solid(x0,y0,x1,y1)
 }
 return R
}
