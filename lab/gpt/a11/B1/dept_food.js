// 식품관 매장 안(dept_food.js) — 2026-12-11 Duet2(dept:B1). 지하 1층 식품관 매장·푸드홀·마켓 진열대·쇼케이스·계산대.
// dept_build.js가 층을 만들 때 방마다 부름(F.kind==='식품관'인 층의 food·fnb 방, 손질실). 3D와 길찾기 막힘을 같은 자리로(stamp).
// 배치는 격자 크기(CS)와 상관없이 평면 다각형으로 정함(0.2 m 자기 격자) — 3D(0.25)·검사(0.1) 격자가 같은 자리에 같은 물건.
// 손님 통로 1.9 m(검사 기준 1.8 m보다 0.1 넉넉) · 직원 통로 1.3 m. 문 앞은 비움.
// H = dept_build.js가 넘기는 도구 묶음(obox·box·cylA·plate·face·stamp·mark·LABELS·SPOTS·pip·DOORS·F·A·PAL …).
(function(G){'use strict';
const S=.2;/* 자기 격자 0.2 m */
const OAK='#A88B6A',WH='#EEEBE5',IV='#F4F1EA',CH='#2B2D30',SS='#C8C8C4',SSD='#9C9C97',GLS='#BCC6C4',LIT='#FFF8EE',WARM='#FFE6C7',DK='#3A3836',SCR='#2B3440',LAMP='#F4E6CF';
const FRUIT=['#B5452F','#D98A3A','#D9B84A','#6E8F3E','#8A9A3A','#7A3A4A','#C9A04A','#4F7A3A'];
const GOODS=['#C9574A','#E4D6B8','#6F8FA8','#D9B84A','#4E8C88','#B89B6A','#E9E4DA','#8A6E55','#5E8A6A','#D98A3A','#9C7E5C','#F4F1EA'];
const COLD=['#F4F1EA','#E4D6B8','#D9B84A','#6F8FA8','#E9E4DA','#C9A04A','#4E8C88','#F2EAD8'];
const BREAD=['#B07A45','#C99A5E','#8E5A32','#D8B07A','#A86A3A'];
const MEAT=['#9E3B32','#B8574A','#A8463A','#C9806A','#8E3A30'];
const FISH=['#C9CCCA','#D98A6A','#B9BDBB','#E4D6C8','#9AA3A6'];
const CAKE=['#F4F1EA','#E9D9C2','#B07A45','#D9B84A','#C9806A','#6E4A3A'];
const DELI=['#C9A04A','#8A9A3A','#B8574A','#D9C9A0','#6E5A3A','#B5452F'];
const JAR=['#7A3A2A','#C9A04A','#5E4A2A','#B5452F','#D9C9A0','#4F5A3A'];
const WINE=['#2F4A35','#5A1E28','#3A2A1E','#4A5A3A','#6A1E2A','#2A3A2A'];

// ---------- 9단계(12/12 팀장 ①): 상품 줄 그림 한 장(텍스처) — 선반 칸마다 상품을 하나하나 다각형으로 만들지 않고, 병·상자·봉지·캔 줄을 그린 띠를 면 한 장에 붙임 ----------
// 그림은 캔버스 없이 숫자로 그림(DataTexture) → 브라우저·node 사진기(soft.js)가 같은 그림. 512×2048, 띠 16개(띠 하나 128 px = 선반 한 칸 높이), 가로 512 px = 선반 1.2 m(되풀이).
// 띠: 0 상자 1 병·캔 2 봉지 과자 3 우유·요구르트 4 냉동 상자 5 반찬 팩 6 병조림 7 컷과일 컵 8 생선·고기 팩 9 와인 10 위에서 본 상품 윗면 11 위에서 본 과일
const TXW=512,TXH=2048,TXB=128,TXM=1.2;let TQ=null,TXD=null,TXON=true;
const hx=h=>{const n=parseInt(h.slice(1),16);return[n>>16,(n>>8)&255,n&255]};
function txData(){if(TXD)return TXD;const d=new Uint8Array(TXW*TXH*4);const R=rng(20261212);
 const put=(x,y,c,k)=>{if(x<0||y<0||x>=TXW||y>=TXH)return;const i=(y*TXW+x)*4;d[i]=Math.min(255,c[0]*k)|0;d[i+1]=Math.min(255,c[1]*k)|0;d[i+2]=Math.min(255,c[2]*k)|0;d[i+3]=255};
 const rect=(x0,y0,w,h,c,sh)=>{for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const fx=(x-x0+.5)/w,fy=(y-y0+.5)/h;const k=sh==='cyl'?.72+.5*Math.sin(Math.PI*Math.min(1,fx*1.15))-.1*(1-fy):sh==='flat'?1:.86+.14*fy-(fx>.9?.12:0)+(fx<.08?.08:0);put(x,y,c,k)}};
 const BG=[44,40,37];
 const item=(kind,x,yb,w,h,c,H)=>{
    if(kind==='top'){rect(x,yb,w-2,H,c,'flat');for(let q=0;q<3;q++)rect(x+2,yb+(q*H/3|0)+2,w-6,(H/3|0)-4,c,'box')}/* 위에서 본 상품: 앞뒤 3줄 */
    else if(kind==='gtop'){const r=10;for(let q=0;q<6;q++){const cx=x+11+((q%2)?5:0),cy=yb+((q+.5)*H/6|0);for(let yy=-r;yy<=r;yy++)for(let xx=-r;xx<=r;xx++){const d2=xx*xx+yy*yy;if(d2<=r*r){const k=.62+.5*(1-(xx+yy+2*r)/(4*r))+(d2<9&&xx<0&&yy>0?.0:0)-(d2>r*r*.75?.12:0);put(cx+xx,cy+yy,c,k*(.92+R()*.04))}}}}/* 회색 과일 알(꼭짓점 색으로 물들임) */
    else if(kind==='ftop'){for(let q=0;q<6;q++){const cx=x+10,cy=yb+((q+.5)*H/6|0),r=9;for(let yy=-r;yy<=r;yy++)for(let xx=-r;xx<=r;xx++)if(xx*xx+yy*yy<=r*r)put(cx+xx,cy+yy,c,.75+.35*(1-(xx+yy+2*r)/(4*r)))}}/* 위에서 본 과일 알 */
    else if(kind==='bot'||kind==='wine'){const bh=h*.62|0,sh=h*.13|0;rect(x,yb,w,bh,c,'cyl');rect(x+3,yb+bh,w-6,sh,c,'cyl');rect(x+(w/2|0)-4,yb+bh+sh,8,h-bh-sh,kind==='wine'?[30,30,30]:c,'cyl');rect(x+2,yb+(bh*.25|0),w-4,bh*.35|0,kind==='wine'?[226,214,190]:[236,232,222],'cyl')}/* 몸통·어깨·목·상표 */
    else if(kind==='jar'){rect(x,yb,w,h-6,c,'cyl');rect(x+2,yb+h-6,w-4,6,[196,170,90],'cyl');rect(x+2,yb+(h*.25|0),w-4,h*.35|0,[236,230,214],'cyl')}
    else if(kind==='cup'){rect(x,yb,w,h,c,'cyl');rect(x,yb+h-4,w,4,[240,240,236],'flat')}
    else if(kind==='tray'){rect(x,yb,w,h,[40,40,38],'flat');rect(x+3,yb+3,w-6,h-5,c,'box');rect(x+3,yb+h-3,w-6,3,[232,236,236],'flat')}/* 검은 받침 + 음식 + 투명 뚜껑 빛 */
    else if(kind==='milk'){const t=h>H*.6;rect(x,yb,w,h-(t?8:0),[240,238,232],'box');rect(x,yb+(h*.2|0),w,h*.35|0,c,'box');if(t)for(let q=0;q<8;q++)rect(x+(w/2|0)-q*(w/16)|0,yb+h-8+q,Math.max(1,(2*q*(w/16))|0),1,[236,234,228],'flat')}/* 우유 팩(지붕) */
    else{rect(x,yb,w,h,c,kind==='frz'?'box':'box');if(kind==='bag')for(let q=0;q<w;q+=6)rect(x+q,yb+h-4,3,4,[c[0]*.7,c[1]*.7,c[2]*.7],'flat');if(w>18&&R()<.85){const lc=R()<.5?[240,236,226]:[c[0]*.55,c[1]*.55,c[2]*.55];rect(x+4,yb+(h*(.3+R()*.3)|0),w-8,Math.max(5,h*.18|0),lc,'flat')}}};
 // 띠 하나: 상품을 왼쪽부터 끝까지 빈틈없이(오른쪽 끝도 꽉 → 되풀이 이음매 없음). 낮은 상품은 2~3단 쌓기
 const SZ={box:[36,40,.78,.2],bot:[22,8,.82,.15],bag:[50,26,.74,.2],milk:[26,10,.86,.1],frz:[48,26,.42,.08],tray:[66,18,.27,.06],jar:[30,8,.42,.1],cup:[34,6,.4,.06],wine:[26,0,.92,.04],top:[36,40,1,0],ftop:[20,0,1,0],gtop:[22,0,1,0]};
 const band=(b,pal,kind)=>{const y0=b*TXB;for(let y=y0;y<y0+TXB;y++)for(let x=0;x<TXW;x++)put(x,y,BG,.8+.4*(y-y0)/TXB);/* 선반 안 그늘(위로 갈수록 밝음) */
  const yb=y0+5,H=TXB-9,[w0,wr,hf,hr]=SZ[kind];const fl=kind==='top'||kind==='ftop'||kind==='gtop';let x=1;
  while(x<TXW-1){const c=hx(pal[(R()*pal.length)|0]);const n=1+((R()*4)|0);let w=(w0+R()*wr)|0;const h=Math.min(H,H*(hf+R()*hr))|0;const st=Math.max(1,Math.floor((H+3)/(h+3)));
   for(let k=0;k<n&&x<TXW-1;k++){let ww=w;const rest=TXW-1-x-ww-(fl?0:2);if(rest<w0*.6)ww=TXW-1-x-(fl?0:1);if(ww<6)break;for(let j=0;j<st;j++)item(kind,x,yb+j*(h+3),ww,h,c,H);x+=ww+(fl?0:2)}}};
 band(0,GOODS,'box');band(1,GOODS,'bot');band(2,GOODS,'bag');band(3,COLD,'milk');band(4,COLD,'frz');band(5,DELI,'tray');band(6,JAR,'jar');band(7,FRUIT,'cup');band(8,FISH.concat(MEAT),'tray');band(9,WINE,'wine');band(10,GOODS.concat(COLD),'top');band(11,FRUIT,'ftop');band(12,BREAD,'box');band(13,['#E4E2DC','#ECEAE4','#DEDCD6'],'gtop');
 /* 띠 14: 계산대 번호등 숫자 0~7(칸 64 px, 밝은 판 + 차콜 7획 숫자 — 면에 붙으면 가로로 늘어나니 좁게 그림) */
 {const y0=14*TXB,SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc'};for(let y=y0;y<y0+TXB;y++)for(let x=0;x<TXW;x++)put(x,y,[255,248,238],1);
  for(let k=0;k<8;k++){const cx=k*64+32,w=26,t=8,yb=y0+14,h=100,hm=yb+h/2|0;const sg={a:[cx-w/2,yb+h-t,w,t],d:[cx-w/2,yb,w,t],g:[cx-w/2,hm-t/2|0,w,t],f:[cx-w/2,hm,t,h/2|0],b:[cx+w/2-t,hm,t,h/2|0],e:[cx-w/2,yb,t,h/2|0],c:[cx+w/2-t,yb,t,h/2|0]};
   for(const q of SEG[k])rect(sg[q][0]|0,sg[q][1]|0,sg[q][2]|0,sg[q][3]|0,[43,45,48],'flat');rect(k*64,y0,2,TXB,[180,176,168],'flat')}}
 /* 띠 15: 창고 팔레트 랙 앞면(칸 128 px = 2.7 m 한 칸, 4칸이 다 다름, 높이 3.5 m) — 기둥·주황 가로보 2단·팔레트·짐(상자·흰 랩)을 그림 한 장으로(12/12, 삼각형 아낌) */
 {const y0=15*TXB,R2=rng(150512),UPc=[93,100,107],BMc=[224,123,31],PL=[150,118,80],BX=[[185,139,85],[201,160,106],[165,138,98],[176,128,74]],WR=[[226,226,222],[214,216,214],[236,234,228]];const py=m=>Math.round(m*TXB/3.5);
  for(let y=y0;y<y0+TXB;y++)for(let x=0;x<TXW;x++)put(x,y,[40,38,36],.85+.3*(y-y0)/TXB);
  const load=(x,yb,w,hpx)=>{rect(x,yb,w,4,PL,'flat');for(let q=0;q<w;q+=w/3|0)rect(x+q,yb,3,4,[110,86,58],'flat');const yl=yb+4;
   if(R2()<.45){const c=WR[(R2()*WR.length)|0];rect(x+1,yl,w-2,hpx,c,'box');for(let q=4;q<hpx;q+=7)rect(x+2,yl+q,w-4,1,[c[0]*.88,c[1]*.88,c[2]*.88],'flat')}/* 흰 랩 */
   else{const c=BX[(R2()*BX.length)|0];const bw=Math.max(9,(w-2)/(2+((R2()*2)|0))|0),bh=Math.max(7,hpx/(2+((R2()*2)|0))|0);for(let yy=yl;yy+bh<=yl+hpx+1;yy+=bh)for(let xx=x+1;xx+bw<=x+w;xx+=bw){rect(xx,yy,bw-1,bh-1,c,'box');if(R2()<.4)rect(xx+2,yy+(bh/2|0),Math.min(8,bw-4),2,[240,236,226],'flat')}}};
  for(let b=0;b<4;b++){const x0=b*128;rect(x0+4,y0+1,120,py(.12),PL,'flat');
   for(const [yl,ht] of [[.03,1.0],[1.32,.98],[2.52,.85]]){for(const [a,w] of [[6,57],[65,57]]){if(yl>2&&R2()<.25)continue;const h=py(ht*(.72+R2()*.28));load(x0+a,y0+py(yl)+(yl<.1?py(.12)-4:0),w,h-4)}}
   for(const yb of [1.2,2.4]){rect(x0,y0+py(yb),128,py(.12),BMc,'flat');rect(x0+50,y0+py(yb)+1,14,3,[244,242,236],'flat')}/* 가로보 + 위치표 */
   for(const xu of [x0,x0+124]){rect(xu,y0,4,TXB,UPc,'flat');for(let q=3;q<TXB;q+=5)put(xu+1,y0+q,[50,54,58],1)}}}
 return TXD=d}
const BANDOF=pal=>pal===COLD?3:pal===DELI?5:pal===JAR?6:pal===FRUIT?7:pal===FISH||pal===MEAT?8:pal===WINE?9:pal===BREAD?12:0;
// 상품 줄 면 한 장: 선반 앞(vf, y0→y1) — s=+1 앞(NF)/-1 뒤(NB)
function texF(fr,u0,u1,vf,y0,y1,band,s,seed,tint){if(!TXON)return;const nr=s>0?fr.NF:fr.NB;texQ(fr,[[u0,vf,y0],[u1,vf,y0],[u1,vf,y1],[u0,vf,y1]],nr,band,u1-u0,seed,tint)}
// 윗면(위에서 보임): va→vb 깊이
function texT(fr,u0,u1,va,vb,y,band,seed){if(!TXON)return;texQ(fr,[[u0,va,y],[u1,va,y],[u1,vb,y],[u0,vb,y]],[0,1,0],band,u1-u0,seed,1)}
function texQ(fr,pts,nr,band,len,seed,tint,M){if(!TQ)return;const W=pts.map(p=>fr.W3(...p));const v0=(band*TXB+4)/TXH,v1=(band*TXB+TXB-4)/TXH,uo=((seed*.6180339)%1+1)%1,ul=len/(M||TXM);const UV=[[uo,v0],[uo+ul,v0],[uo+ul,v1],[uo,v1]];
 const e1=[W[1][0]-W[0][0],W[1][1]-W[0][1],W[1][2]-W[0][2]],e2=[W[2][0]-W[0][0],W[2][1]-W[0][1],W[2][2]-W[0][2]];const cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];const ord=cr[0]*nr[0]+cr[1]*nr[1]+cr[2]*nr[2]>=0?[0,1,2,0,2,3]:[0,2,1,0,3,2];/* 감는 방향 = 법선 쪽 */
 const tc=Array.isArray(tint)?tint:[tint||1,tint||1,tint||1];/* 다른 면과 같은 지하 어둡기(dept_build DK 0.8) */for(const i of ord){TQ.p.push(...W[i]);TQ.n.push(...nr);TQ.uv.push(...UV[i]);TQ.c.push(.8*tc[0],.8*tc[1],.8*tc[2])}}
const s2l=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);const linC=h=>hx(h).map(v=>s2l(v/255)/.8);/* 회색 띠(약 .8) × 이 색 = 원래 색 */
// 기운 판 위 과일 알 그림(회색 알 × 과일 색): 앞 va(ya) → 뒤 vb(yb), 알 하나 ≈ 11 cm
function texBed(fr,u0,u1,va,vb,ya,yb,col,seed){if(!TXON||!TQ)return false;const p=[[u0,va,ya],[u1,va,ya],[u1,vb,yb],[u0,vb,yb]];texQ(fr,p,upN(fr,p),13,u1-u0,seed,linC(col),2.8);return true}
// 낮은 다각형 공(6×4 공의 위 반쪽 = 6조각×2띠 = 삼각형 18): 바닥 y, 반지름 r
function ball(fr,acc,u,v,y,r,c){const N=5,/* 12/12 본계정: 6→5각(공 하나 18→15삼각형, 마켓 청과 약 1.3천 아낌) */a0=(u*37+v*11)%1;const ring=(lat,rr)=>{const o=[];for(let i=0;i<N;i++){const t=(i/N+a0)*Math.PI*2;o.push([u+Math.cos(t)*rr*Math.cos(lat),v+Math.sin(t)*rr*Math.cos(lat),y+r+rr*Math.sin(lat)])}return o};
 const E=ring(0,r),M=ring(.85,r),T=[u,v,y+2*r*.96];const cU=shade(c,1.08),cD=shade(c,.86);for(let i=0;i<N;i++){const j=(i+1)%N;const q=[E[i],E[j],M[j],M[i]];const n=upN(fr,[E[i],E[j],M[j]]);fr.Q(acc,q,n,i%2?cD:c);const t=[M[i],M[j],T];fr.Q(acc,t,upN(fr,t),cU)}}

function texQuv(fr,pts,nr,u0,u1,v0,v1){if(!TQ)return;const W=pts.map(p=>fr.W3(...p));const UV=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];const e1=[W[1][0]-W[0][0],W[1][1]-W[0][1],W[1][2]-W[0][2]],e2=[W[2][0]-W[0][0],W[2][1]-W[0][1],W[2][2]-W[0][2]];const cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];const ord=cr[0]*nr[0]+cr[1]*nr[1]+cr[2]*nr[2]>=0?[0,1,2,0,2,3]:[0,2,1,0,3,2];for(const i of ord){TQ.p.push(...W[i]);TQ.n.push(...nr);TQ.uv.push(...UV[i]);TQ.c.push(1,1,1)}}
// 번호등 숫자 한 면(지역 u 가운데 uc, 면 v, 높이 y0~y1, 숫자 d)
function digit(fr,uc,v,y0,y1,hw,d,s){const u0=(d*64+6)/TXW,u1=(d*64+58)/TXW,v0=(14*TXB+6)/TXH,v1=(14*TXB+TXB-6)/TXH;const a=s>0?uc-hw:uc+hw,b=s>0?uc+hw:uc-hw;/* 뒤쪽 면은 거울로 안 보이게 좌우 뒤집음 */texQuv(fr,[[a,v,y0],[b,v,y0],[b,v,y1],[a,v,y1]],s>0?fr.NF:fr.NB,u0,u1,v0,v1)}
let CKN={};
let PLAZA_SETS={};/* 좌석 광장 서 배치 → 동은 거울(12/13) */
let FOOT=[],FOOTH=null,SIT=[],CARTN=0,BASKN=0,REACH=[],ZXW=[];/* 13일 ㉑(광수 '저울이 떠 있음'): 받침(카운터) 위에 놓는 작은 물건 — 받침 길이 밖으로 나가면 공중에 뜸 → selfCheck X */
function sit(H,n,u0,u1,s0,s1){SIT.push({room:H&&H.o?H.o.id:'?',n,ok:u0>=s0-.01&&u1<=s1+.01,u0,u1,s0,s1})}/* 12/12 B1b(광수 13:28 '벽을 뚫고 있는 게 있네'): 가구 바닥 사각형 기록 → selfCheck가 벽·문틀과 겹침 검사 */
const foot=(H,n,c,u,hl,hw)=>{FOOTH=H;FOOT.push({n,room:H.o&&H.o.id,c,u,hl,hw})};
/* 광수 12/13 마트 입출구 표시: 작은 글자 스티커(캔버스 그림 한 장 512×256 — 칸 'in' 입구 문짝 판 320×192, 칸 'out' 출구 금지 스티커 192×256). 브라우저에서만 그림(node 검사는 자리만) */
let SQ=null;const SQC={in:[0,0,320,192],out:[320,0,192,256]};
function stk(H,cell,c,r,n,w,h){if(!SQ)return;const [x0,y0,cw,ch]=SQC[cell];const u0=x0/512,u1=(x0+cw)/512,v1=1-y0/256,v0=1-(y0+ch)/256;
 const P=(a,b)=>[c[0]+r[0]*a*w/2,c[1]+b*h/2,c[2]+r[1]*a*w/2];const q=[[P(-1,-1),[u0,v0]],[P(1,-1),[u1,v0]],[P(1,1),[u1,v1]],[P(-1,-1),[u0,v0]],[P(1,1),[u1,v1]],[P(-1,1),[u0,v1]]];for(const [p,uv] of q){SQ.p.push(...p);SQ.uv.push(...uv);SQ.n.push(n[0],0,n[1])}SQ.k++}
function stkMat(T){if(T.__foodStkM)return T.__foodStkM;let map=null;if(typeof document!=='undefined'){const cv=document.createElement('canvas');cv.width=512;cv.height=256;const g=cv.getContext('2d');g.textAlign='center';g.textBaseline='middle';
  /* 입구 판: 흰 바탕·회색 테 + 초록 작은 세모(도형) + '들어가는 곳' */g.fillStyle='#F4F1EA';g.fillRect(0,0,320,192);g.strokeStyle='#9C9A94';g.lineWidth=6;g.strokeRect(5,5,310,182);g.fillStyle='#2E8B4A';g.beginPath();g.moveTo(160,22);g.lineTo(196,72);g.lineTo(124,72);g.closePath();g.fill();g.fillStyle='#2B2A28';g.font="700 46px 'Noto Sans KR','Malgun Gothic',sans-serif";g.fillText('들어가는 곳',160,128);
  /* 출구 스티커: 흰 바탕 + 빨간 금지 동그라미(가로 막대) + '출구' + 작은 '들어오지 마세요' */g.fillStyle='#FFFFFF';g.fillRect(320,0,192,256);g.strokeStyle='#D9D6D0';g.lineWidth=4;g.strokeRect(322,2,188,252);g.strokeStyle='#C8322A';g.lineWidth=14;g.beginPath();g.arc(416,84,56,0,Math.PI*2);g.stroke();g.fillStyle='#C8322A';g.fillRect(380,76,72,16);
  g.fillStyle='#2B2A28';g.font="700 44px 'Noto Sans KR','Malgun Gothic',sans-serif";g.fillText('출구',416,180);g.font="500 21px 'Noto Sans KR','Malgun Gothic',sans-serif";g.fillText('들어오지 마세요',416,226);
  map=new T.CanvasTexture(cv);if(T.sRGBEncoding)map.encoding=T.sRGBEncoding;map.anisotropy=4}
 return T.__foodStkM=new T.MeshLambertMaterial({map,color:map?0xffffff:0xF4F1EA,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,fog:false,name:'food_sticker'})}
function finishS(T,group){if(!SQ||!SQ.p.length){SQ=null;return}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(SQ.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(SQ.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(SQ.uv,2));g.computeBoundingSphere();
 const m=new T.Mesh(g,stkMat(T));m.name='food_sticker';m.matrixAutoUpdate=false;m.updateMatrix();group.add(m);SQ=null}
function begin(on){SQ={p:[],n:[],uv:[],k:0};PLAZA_SETS={};TQ=on===false?null:{p:[],n:[],uv:[],c:[]};WQ=on===false?null:{p:[],n:[],uv:[],c:[]};CKN={};FOOT=[];FOOTH=null;SIT=[];CARTN=0;BASKN=0;REACH=[];QLANES=[];ZXW=[];STAFFLN=[]}
function texMat(T){if(T.__foodTexM)return T.__foodTexM;const tx=new T.DataTexture(txData(),TXW,TXH,T.RGBAFormat);tx.wrapS=T.RepeatWrapping;tx.wrapT=T.ClampToEdgeWrapping;tx.magFilter=T.LinearFilter;tx.minFilter=T.LinearMipmapLinearFilter;tx.generateMipmaps=true;tx.anisotropy=4;if(T.sRGBEncoding)tx.encoding=T.sRGBEncoding;tx.needsUpdate=true;
 return T.__foodTexM=new T.MeshLambertMaterial({map:tx,vertexColors:true,fog:false,name:'food_goods'})}
function finish(T,group){finishS(T,group);finishW(T,group);if(!TQ||!TQ.p.length){TQ=null;return}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(TQ.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(TQ.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(TQ.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(TQ.c,3));g.computeBoundingSphere();
 const m=new T.Mesh(g,texMat(T));m.name='food_goods';m.matrixAutoUpdate=false;m.updateMatrix();group.add(m);TQ=null}

// ---------- 12/12 본계정 B1b 단계 2: 뚫린 그림 판(철망·바퀴·비닐 커튼) — 128×128 그림 한 장, 투명한 곳은 안 그림(alphaTest), 앞뒤 다 보임 → 판 한 장(삼각형 2)으로 철망 한 면·바퀴 하나 ----------
// 칸: 철망 x0~63(위아래 전체: 테두리 + 10 cm 살) / 바퀴 x64~127 y0~63(밑판·포크·검은 바퀴·회색 축) / 비닐 커튼 x64~127 y64~127(세로 띠 + 틈)
const WW=256,WWH=128;let WQ=null,WXD=null;
function wireData(){if(WXD)return WXD;const d=new Uint8Array(WW*WWH*4);const put=(x,y,c)=>{const i=(y*WW+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255};
 const GV=[176,182,188],GVD=[128,134,140],WT=[255,255,255],WS=[214,214,214];
 for(let y=0;y<WWH;y++)for(let x=0;x<64;x++){const fr=x<4||x>59||y<4||y>123;const g=(x%8)<1||(y%8)<1;if(fr)put(x,y,x<2||y<2?GVD:GV);else if(g)put(x,y,GV)}/* 철망 */
 for(let y=0;y<64;y++)for(let x=64;x<128;x++){const u=x-96,v=y;if(v>=56&&Math.abs(u)<=22)put(x,y,[70,74,80]);/* 밑판 */else if(v>=40&&v<56&&(Math.abs(u)>=8&&Math.abs(u)<=13))put(x,y,[90,96,102]);/* 포크 */
  const dx=u,dy=v-24,r2=dx*dx+dy*dy;if(r2<=22*22){put(x,y,r2<=5*5?[150,156,160]:r2<=9*9?[96,100,104]:r2>=19*19?[24,25,27]:[36,37,40])}}/* 바퀴(축·휠·고무) */
 for(let y=64;y<128;y++)for(let x=64;x<128;x++){const k=(x-64)%8;if(k===7)continue;if(y<64+((x*7)%3))continue;const b=k<2?16:0;put(x,y,[196+b,212+b,218+b])}/* 커튼 띠(아래 끝 들쭉날쭉) */
 for(let y=0;y<WWH;y++)for(let x=128;x<192;x++){const u=x-128;const side=u<6||u>57,top=y>=104,mid=y>=96&&y<100,sl=y<96&&y>=8&&[18,30,42].some(q=>u>=q&&u<q+4),bot=y<8;if(side||top||sl||bot||mid)put(x,y,(side&&(u===0||u===63))||y===127?WS:WT)}/* 의자 등받이: 옆 기둥·위 가로대(두툼)·세로 살 3·아래 가로대 */
 for(let y=0;y<WWH;y++)for(let x=192;x<256;x++){const u=x-192;const leg=u<7||u>56,str=y>=30&&y<34,apr=y>=116;if(leg||str||apr)put(x,y,(u===0||u===63)?WS:WT)}/* 의자 다리 옆판: 다리 2·가로대·위 테 */
 return WXD=d}
// 뚫린 그림 판 한 장: 세계 좌표 네 점 p(왼아래·오른아래·오른위·왼위), 법선 nr, 그림 칸 uv 사각
function wq(pts,nr,u0,u1,v0,v1,tint){if(!WQ)return;const UV=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];const t=Array.isArray(tint)?tint:[tint||.8,tint||.8,tint||.8];for(const i of [0,1,2,0,2,3]){WQ.p.push(...pts[i]);WQ.n.push(...nr);WQ.uv.push(...UV[i]);WQ.c.push(...t)}}
const wtint=h=>hx(h).map(v=>s2l(v/255)*.8);/* 흰 그림 × 이 색 = 다른 면(colD, 어둡기 0.8)과 같은 색 */
const WMESH=[0,.25,0,1],WWWHEEL=[.25,.5,0,.5],WCURT=[.25,.5,.5,1],WBACK=[.5,.75,0,1],WLEG=[.75,1,0,1];
// 바퀴 하나 = 엇갈린 판 두 장(어느 쪽에서 봐도 바퀴): 바닥 가운데 (x,z), 높이 h
function caster(x,z,h){const r=h/2;for(const [ax,az] of [[1,0],[0,1]])wq([[x-ax*r,0,z-az*r],[x+ax*r,0,z+az*r],[x+ax*r,h,z+az*r],[x-ax*r,h,z-az*r]],[az,0,-ax],...WWWHEEL)}
function wireMat(T){if(T.__foodWireM)return T.__foodWireM;const tx=new T.DataTexture(wireData(),WW,WWH,T.RGBAFormat);tx.magFilter=T.NearestFilter;tx.minFilter=T.LinearFilter;tx.generateMipmaps=false;if(T.sRGBEncoding)tx.encoding=T.sRGBEncoding;tx.needsUpdate=true;
 return T.__foodWireM=new T.MeshLambertMaterial({map:tx,vertexColors:true,alphaTest:.5,side:T.DoubleSide,fog:false,name:'food_wire'})}
function finishW(T,group){if(!WQ||!WQ.p.length){WQ=null;return}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(WQ.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(WQ.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(WQ.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(WQ.c,3));g.computeBoundingSphere();
 const m=new T.Mesh(g,wireMat(T));m.name='food_wire';m.matrixAutoUpdate=false;m.updateMatrix();group.add(m);WQ=null}

// 방 이름 → 무엇을 놓을지
function kindOf(n){
 if(/둘레 창고/.test(n))return 'ring';
 if(/^수유실/.test(n))return 'nurse';if(/^여자 화장실\(추가/.test(n))return 'wcx';/* 수용인원 시설(광수 12/12 19:16) */
 if(/^보충 창고/.test(n))return 'stock';if(/^직원 화장실 앞/.test(n))return 'wcs_hall';if(/^직원 화장실\(/.test(n))return 'wcs';/* 직원 화장실(광수 12/13 ㉙, dept_b1staff staffWC) */if(/^막음/.test(n))return 'block';if(/^직원 탈의|^직원 시설|^직원 식당|^직원 휴게|^직원 샤워|^직원 세면/.test(n))return 'back_staff';/* 탈의·휴게 2안(광수 12/13 10:57) */if(/^사무·보안/.test(n))return 'back_office';if(/^검수장/.test(n))return 'back_check';if(/^냉장·냉동실/.test(n))return 'back_cold';if(/^상온 창고/.test(n))return 'back_dry';if(/^쓰레기·분리수거/.test(n))return 'back_waste';if(/^온라인 주문/.test(n))return 'back_pack';/* 둘레 2안(광수 12/12 16:35) */
 if(/손질실|반찬 조리실/.test(n))return 'prep';
 if(/^정육/.test(n))return 'meat';if(/^수산/.test(n))return 'fish';
 if(/포장 판매/.test(n))return 'pack';/* 평면 바꿈 ③(광수 12/11 20:59): 옛 동쪽 손질실 → 포장 판매(건강식품·전통식품 2) — 대면 없이 다단 냉장·선반 */
 if(/베이커리 2·커피/.test(n))return 'cafe';if(/베이커리/.test(n))return 'bakery';
 if(/디저트/.test(n))return 'dessert';if(/와인|주류/.test(n))return 'wine';if(/전통식품/.test(n))return 'trad';
 if(/반찬|델리/.test(n))return 'deli';if(/푸드홀 좌석|^좌석 광장/.test(n))return 'seat';if(/^푸드홀 주방/.test(n))return 'kitchen';/* 리모델링 1안(12/12) */if(/푸드홀 음식/.test(n))return 'stalls';
 if(/마켓\(신선\)/.test(n))return 'fresh';if(/마켓\(가공/.test(n))return 'grocery';if(/과일|채소/.test(n))return 'produce';
 return null}
const SIGN={meat:'정육',fish:'수산',bakery:'베이커리',cafe:'베이커리 · 커피',dessert:'디저트',wine:'와인 · 주류',trad:'전통식품',deli:'반찬 · 델리',fresh:'신선식품',grocery:'가공식품',produce:'과일 · 채소',pack:'전통식품'};

function room(H){const {o,F}=H;const k=kindOf(o.n||'');if(!k)return false;
 const M=mask(H);if(!M)return true;
 const staff=k==='prep';const AIS=staff?1.3:1.9;const P={M,AIS,items:[]};
 const plan=PLAN[k];if(!plan)return true;
 // 1) 벽 따라(가장 긴 자리부터 차례로 종류를 줌)
 const runs=plan.wall.length?wallRuns(H,M,[],AIS):[];
 const used=[];let wi=0;
 for(const r of runs){const spec=plan.wall[Math.min(wi,plan.wall.length-1)];const rr=fitRun(M,r,spec.D,AIS,P);if(!rr)continue;
  for(const seg of split(rr,spec.max||99,spec.gap||0)){place(M,P,seg,spec.D,AIS);draw(H,spec.t,seg,spec,k)}used.push(spec.t);wi++;if(wi>=plan.wall.length&&!plan.repeat)break}
 // 2) 가운데 섬
 if(plan.island)islands(H,M,P,plan.island,k);
 // 3) 간판(S15) — 첫 벽 물건 위
 if(SIGN[k]&&P.items.length){const it=P.items[0];sign(H,it,SIGN[k])}
 return true}

// ---------- 자기 격자: 0 = 남의 땅, 1 = 걷는 곳(이 방·복도), 2 = 이 방 안(물건 놓을 수 있음) ----------
function mask(H,fast){const {o,F,pip}=H;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const pg of o.r.p)for(const p of pg[0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
 x0-=3;z0-=3;x1+=3;z1+=3;const W=Math.ceil((x1-x0)/S),Hh=Math.ceil((z1-z0)/S);if(W*Hh>400000)return null;
 const bb=pg=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of pg[0]){a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])}return[a,b,c,d]};
 const mine=o.r.p.map(pg=>[pg,bb(pg)]),corr=(F.corr.p||[]).map(pg=>[pg,bb(pg)]),cores=[];for(const c of F.cores)for(const q of c.parts)for(const pg of q.p)cores.push([pg,bb(pg)]);
 const others=[];for(const r of F.rooms)if(r.id!==o.r.id)for(const pg of r.p)others.push([pg,bb(pg)]);
 const inL=(L,x,z)=>L.some(([pg,b])=>x>=b[0]&&x<=b[2]&&z>=b[1]&&z<=b[3]&&pip(pg,x,z));
 const m=new Uint8Array(W*Hh);
 for(let j=0;j<Hh;j++)for(let i=0;i<W;i++){const x=x0+(i+.5)*S,z=z0+(j+.5)*S;if(inL(cores,x,z))continue;if(inL(mine,x,z)){m[j*W+i]=2;continue}if(!fast&&inL(others,x,z))continue;/* fast(푸드홀): 남의 방 검사 뺌 — 둘레 창고 큰 다각형이 느려서, 차이는 경계 1~2칸 */if(inL(corr,x,z))m[j*W+i]=1}
 // 벽 두께·칸막이 몫: 경계에서 한 칸 깎음(2 → 몸체 못 놓음, 1 → 통로로 안 셈)
 const er=new Uint8Array(m);for(let j=0;j<Hh;j++)for(let i=0;i<W;i++){const k=j*W+i;if(!m[k])continue;let edge=false,edgeR=false;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const ii=i+a,jj=j+b;const v=ii<0||jj<0||ii>=W||jj>=Hh?0:m[jj*W+ii];if(!v)edge=true;if(v!==2)edgeR=true}
  if(edge)er[k]=0;else if(m[k]===2&&edgeR)er[k]=2}
 // 문 앞(이 방 문): 몸체 금지 반지름 = 문 폭/2 + 1.2
 const DZ=new Uint8Array(W*Hh);const ds=(H.DOORS||[]).filter(d=>(d.a===o.id||d.b===o.id));
 for(const d of ds){const r=(d.w||1.8)/2+1.2;const ci=Math.floor((d.p[0]-x0)/S),cj=Math.floor((d.p[1]-z0)/S),rr=Math.ceil(r/S)+1;for(let j=cj-rr;j<=cj+rr;j++)for(let i=ci-rr;i<=ci+rr;i++){if(i<0||j<0||i>=W||j>=Hh)continue;const x=x0+(i+.5)*S,z=z0+(j+.5)*S;if(Math.hypot(x-d.p[0],z-d.p[1])<=r)DZ[j*W+i]=1}}
 return{x0,z0,W,H:Hh,m:er,DZ,OB:new Uint8Array(W*Hh),OA:new Uint8Array(W*Hh),ds}}
const ij=(M,x,z)=>[Math.floor((x-M.x0)/S),Math.floor((z-M.z0)/S)];
// 사각형 [x0,z0,x1,z1] 안 칸마다 fn(k) — 하나라도 false면 false
function every(M,r,fn){const [i0,j0]=ij(M,r[0]+1e-6,r[1]+1e-6),[i1,j1]=ij(M,r[2]-1e-6,r[3]-1e-6);if(i0<0||j0<0||i1>=M.W||j1>=M.H)return false;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(!fn(j*M.W+i))return false;return true}
function fill(M,r,arr){const [i0,j0]=ij(M,r[0]+1e-6,r[1]+1e-6),[i1,j1]=ij(M,r[2]-1e-6,r[3]-1e-6);for(let j=Math.max(0,j0);j<=Math.min(M.H-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(M.W-1,i1);i++)arr[j*M.W+i]=1}
const bodyOK=(M,r)=>every(M,r,k=>M.m[k]===2&&!M.DZ[k]&&!M.OB[k]&&!M.OA[k]);
const aisleOK=(M,r)=>every(M,r,k=>M.m[k]>=1&&!M.OB[k]);
// 물건 앞 통로 사각형(몸체 r, 앞 방향 n, 깊이 a)
function front(r,n,a){const [x0,z0,x1,z1]=r;if(n[0]>0)return[x1,z0,x1+a,z1];if(n[0]<0)return[x0-a,z0,x0,z1];if(n[1]>0)return[x0,z1,x1,z1+a];return[x0,z0-a,x1,z0]}
function place(M,P,seg,D,AIS){fill(M,seg.r,M.OB);fill(M,front(seg.r,seg.n,AIS),M.OA);P.items.push(seg)}

// ---------- 벽 따라 자리 찾기: 방 다각형의 곧은 변(축 방향, 2 m 넘음)마다 안쪽으로 ----------
function wallRuns(H,M,Ds,AIS){const {o,pip}=H;const out=[];
 for(const pg of o.r.p){const r=pg[0];for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<2.2)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  if(Math.abs(dx)<.999&&Math.abs(dz)<.999)continue;/* 곧은 축 방향 변만 */
  let n=[-dz,dx];const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(!pip(pg,mx+n[0]*.4,mz+n[1]*.4))n=[dz,-dx];
  n=[Math.round(n[0]),Math.round(n[1])];
  /* 트인 매장(자료 op — 리모델링 12/12): 바깥이 복도·다른 트인 매장인 변은 벽이 없음 → 벽 진열대(높은 등판) 안 붙임. 벽이 남은 변(뒤쪽 시설·코어)만 */
  if(o.r&&o.r.op&&H.regAt&&H.REG){let op_=0,m_=0;for(let t=.1;t<.95;t+=.1){const px=a[0]+(b[0]-a[0])*t-n[0]*.5,pz=a[1]+(b[1]-a[1])*t-n[1]*.5;const ri=H.regAt(px,pz);m_++;if(ri>=0&&H.REG[ri]&&H.REG[ri].open)op_++}if(op_*2>=m_)continue}
  out.push({a,b,L,n,ax:Math.abs(dx)>.5?'x':'z'})}}
 out.sort((p,q)=>q.L-p.L);return out}
// 변 하나에서 깊이 D 몸체 + 앞 통로 AIS 가 들어가는 가장 긴 구간
function fitRun(M,w,D,AIS,P){const inset=.25;const u0=w.ax==='x'?Math.min(w.a[0],w.b[0]):Math.min(w.a[1],w.b[1]),u1=w.ax==='x'?Math.max(w.a[0],w.b[0]):Math.max(w.a[1],w.b[1]);const c=w.ax==='x'?w.a[1]:w.a[0];
 const rectAt=(ua,ub,d0,d1)=>{const s=w.ax==='x'?w.n[1]:w.n[0];const v0=c+s*d0,v1=c+s*d1;const lo=Math.min(v0,v1),hi=Math.max(v0,v1);return w.ax==='x'?[ua,lo,ub,hi]:[lo,ua,hi,ub]};
 const st=.2;let best=null,cur=null;
 for(let u=u0+.2;u+st<=u1-.2+1e-6;u+=st){const ok=bodyOK(M,rectAt(u,u+st,inset,inset+D))&&aisleOK(M,rectAt(u,u+st,inset+D,inset+D+AIS));
  if(ok){if(!cur)cur=[u,u+st];else cur[1]=u+st}else{if(cur&&(!best||cur[1]-cur[0]>best[1]-best[0]))best=cur;cur=null}}
 if(cur&&(!best||cur[1]-cur[0]>best[1]-best[0]))best=cur;if(!best||best[1]-best[0]<1.6)return null;
 const ua=best[0]+.1,ub=best[1]-.1;return{r:rectAt(ua,ub,inset,inset+D),n:w.n,ax:w.ax,L:ub-ua,D}}
// 긴 자리를 max m 마다 나눔(사이 gap)
function split(rr,max,gap){if(rr.L<=max)return[rr];const n=Math.ceil((rr.L+gap)/(max+gap));const L=(rr.L-(n-1)*gap)/n;const out=[];for(let i=0;i<n;i++){const a=i*(L+gap);const r=rr.r.slice();if(rr.ax==='x'){r[0]=rr.r[0]+a;r[2]=r[0]+L}else{r[1]=rr.r[1]+a;r[3]=r[1]+L}out.push({r,n:rr.n,ax:rr.ax,L,D:rr.D})}return out}

// ---------- 가운데 섬: 긴 쪽 방향으로 줄지어(양쪽 통로 AIS) ----------
function islands(H,M,P,sp,k){const {o}=H;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const pg of o.r.p)for(const p of pg[0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
 const ax=sp.ax||((x1-x0)>=(z1-z0)?'x':'z');const A=P.AIS;let n=0;const lim=sp.n||40;
 const R=(u,v,L,D)=>ax==='x'?[u,v,u+L,v+D]:[v,u,v+D,u+L];
 const U0=ax==='x'?x0:z0,U1=ax==='x'?x1:z1,V0=ax==='x'?z0:x0,V1=ax==='x'?z1:x1;
 for(let v=V0+.2;v+sp.D<=V1&&n<lim;){let row=0;
  for(let u=U0+.2;u+sp.Lmin<=U1&&n<lim;){let put=null;
   for(let L=sp.L;L>=sp.Lmin-1e-6;L-=.5){const r=R(u,v,L,sp.D);const g=[r[0]-A,r[1]-A,r[2]+A,r[3]+A];if(bodyOK(M,r)&&aisleOK(M,g)){put=[r,L];break}}
   if(put){const [r,L]=put;const g=[r[0]-A,r[1]-A,r[2]+A,r[3]+A];fill(M,r,M.OB);fill(M,g,M.OA);/* 섬 둘레 통로도 비움 */
    const seg={r,ax,L,D:sp.D,n:ax==='x'?[0,1]:[1,0],island:1};P.items.push(seg);draw(H,sp.t,seg,sp,k);n++;row++;u+=L+A}else u+=.2}
  v+=row?sp.D+A:.2}}

// ---------- 그리기 틀: 몸체 사각형 + 앞 방향 → 지역 좌표(u 길이, v 뒤→앞, y) ----------
function frame(H,seg){const [x0,z0,x1,z1]=seg.r;const n=seg.n;let o,ux,uz,L,D;
 if(seg.rot)return frameR(H,seg);
 if(n[1]!==0){L=x1-x0;D=z1-z0;ux=1;uz=0;o=n[1]>0?[x0,z0]:[x1,z1];if(n[1]<0){ux=-1}}else{L=z1-z0;D=x1-x0;ux=0;uz=1;o=n[0]>0?[x0,z1]:[x1,z0];uz=n[0]>0?-1:1}
 /* v 방향 = n, u 방향 = (ux,uz) */const W3=(u,v,y)=>[o[0]+ux*u+n[0]*v,y,o[1]+uz*u+n[1]*v];
 const P=(u0,u1,v0,v1,y0,h,c,op)=>{const a=W3((u0+u1)/2,(v0+v1)/2,0);H.obox(a[0],a[2],ux,uz,Math.abs(u1-u0),Math.abs(v1-v0),y0,h,c,Object.assign({blk:false},op||{}))};
 const Q=(acc,pts,nr,c)=>H.face(acc,pts.map(p=>W3(p[0],p[1],p[2])),nr,c);/* 지역 좌표 면 */
 const NF=[n[0],0,n[1]],NB=[-n[0],0,-n[1]],NU=[0,1,0],NR=[ux,0,uz];
 // 앞을 보는 세운 면(u0..u1, y0..y1, v에서)
 const FV=(acc,u0,u1,v,y0,y1,c)=>Q(acc,[[u0,v,y0],[u1,v,y0],[u1,v,y1],[u0,v,y1]],NF,c);
 const BV=(acc,u0,u1,v,y0,y1,c)=>Q(acc,[[u0,v,y0],[u1,v,y0],[u1,v,y1],[u0,v,y1]],NB,c);
 const TOP=(acc,u0,u1,v0,v1,y,c)=>Q(acc,[[u0,v0,y],[u1,v0,y],[u1,v1,y],[u0,v1,y]],NU,c);
 const stampAll=()=>{const c=[(x0+x1)/2,(z0+z1)/2];H.stamp(c[0],c[1],1,0,(x1-x0)/2,(z1-z0)/2)};const stampL=(u0,u1,v0,v1)=>{const a=W3((u0+u1)/2,(v0+v1)/2,0);H.stamp(a[0],a[2],ux,uz,Math.abs(u1-u0)/2,Math.abs(v1-v0)/2)};
 return{L,D,W3,P,Q,FV,BV,TOP,NF,NB,NU,NR,ux,uz,n,stampAll,stampL,c:[(x0+x1)/2,(z0+z1)/2]}}
// 돌린 틀(배치표 각도 그대로 — 둥근 벽 현 조각 등): seg.c 가운데, seg.n 손님 쪽, u = (n.z, −n.x)
function frameR(H,seg){const n=seg.n,L=seg.L,D=seg.D,ux=n[1],uz=-n[0];const o=[seg.c[0]-ux*L/2-n[0]*D/2,seg.c[1]-uz*L/2-n[1]*D/2];
 const W3=(u,v,y)=>[o[0]+ux*u+n[0]*v,y,o[1]+uz*u+n[1]*v];
 const P=(u0,u1,v0,v1,y0,h,c,op)=>{const a=W3((u0+u1)/2,(v0+v1)/2,0);H.obox(a[0],a[2],ux,uz,Math.abs(u1-u0),Math.abs(v1-v0),y0,h,c,Object.assign({blk:false},op||{}))};
 const Q=(acc,pts,nr,c)=>H.face(acc,pts.map(p=>W3(p[0],p[1],p[2])),nr,c);
 const NF=[n[0],0,n[1]],NB=[-n[0],0,-n[1]],NU=[0,1,0],NR=[ux,0,uz];
 const FV=(acc,u0,u1,v,y0,y1,c)=>Q(acc,[[u0,v,y0],[u1,v,y0],[u1,v,y1],[u0,v,y1]],NF,c);
 const BV=(acc,u0,u1,v,y0,y1,c)=>Q(acc,[[u0,v,y0],[u1,v,y0],[u1,v,y1],[u0,v,y1]],NB,c);
 const TOP=(acc,u0,u1,v0,v1,y,c)=>Q(acc,[[u0,v0,y],[u1,v0,y],[u1,v1,y],[u0,v1,y]],NU,c);
 const stampL=(u0,u1,v0,v1)=>{const a=W3((u0+u1)/2,(v0+v1)/2,0);H.stamp(a[0],a[2],ux,uz,Math.abs(u1-u0)/2,Math.abs(v1-v0)/2)};const stampAll=()=>stampL(0,L,0,D);
 return{L,D,W3,P,Q,FV,BV,TOP,NF,NB,NU,NR,ux,uz,n,stampAll,stampL,c:seg.c.slice()}}
// 물건 줄(색 조각): u0..u1 를 w 마다 나눠 앞면에 색 조각
function goods(fr,acc,u0,u1,v,y0,y1,w,pal,seed,back){let i=seed|0;for(let u=u0;u<u1-.02;u+=w){const ue=Math.min(u1,u+w-.025);(back?fr.BV:fr.FV)(acc,u,ue,v,y0,y1-(i%3)*.025,pal[i%pal.length]);i++}}

// ---------- 5단계(12/11 팀장 눈검사): 물건 모양 부품 — 색 판 대신 상품 상자·병·과일·빵·생선 덩이 (낮은 다각형, 삼각형 아낌) ----------
const LBL=['#F4F1EA','#E9E4DA','#F2EAD8','#DAD5CA'];const TAGW='#F6F3EC',TAGR='#C9574A',RAIL='#D8D6D0',WICK='#9A7448',WICKD='#6E5234',ICE='#EEF2F2',TRAY='#2E2C2A';
const shade=(h,k)=>{const n=parseInt(h.slice(1),16);const f=c=>Math.max(0,Math.min(255,Math.round(c*k)));return'#'+[f(n>>16),f((n>>8)&255),f(n&255)].map(x=>x.toString(16).padStart(2,'0')).join('')};
// 세 점 면의 바깥(위쪽) 법선 — 지역 좌표 점을 월드로 바꿔 계산
function upN(fr,pts){const a=fr.W3(...pts[0]),b=fr.W3(...pts[1]),t=fr.W3(...pts[2]);const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[t[0]-a[0],t[1]-a[1],t[2]-a[2]];let n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];if(n[1]<0)n=n.map(x=>-x);const l=Math.hypot(...n)||1;return n.map(x=>x/l)}
// 상품 묶음 줄: 앞면(vf)·윗면(vf→vb)·상표 띠. s=+1 앞(NF) / -1 뒤(NB). 묶음 폭·높이를 섞어 "다른 상품들"로 보이게
function stock(fr,acc,u0,u1,vf,vb,y0,hm,pal,seed,s,o){o=o||{};const R=rng(seed*7919+13);const nf=s>0?fr.NF:fr.NB,Q=fr.Q,d=.003*s;let u=u0;
 while(u<u1-.05){const w=Math.min(u1-u,(o.w||.11)+R()*(o.wr||.2));if(w<.05)break;const ue=u+w;const c=pal[(R()*pal.length)|0];const h=hm*((o.hmin||.55)+R()*(o.hr||.43));const top=y0+h;
  Q(acc,[[u,vf,y0],[ue,vf,y0],[ue,vf,top],[u,vf,top]],nf,c);if(o.top||h<hm*.86)Q(acc,[[u,vf,top],[ue,vf,top],[ue,vb,top],[u,vb,top]],fr.NU,shade(c,1.1));/* 위 선반에 거의 닿는 상품은 윗면 안 보임 → 뺌 */
  if(w>.13&&R()<(o.lp==null?.5:o.lp)){const yb=y0+h*(.3+R()*.3),bh=Math.min(.06,h*.25);Q(acc,[[u+.012,vf+d,yb],[ue-.012,vf+d,yb],[ue-.012,vf+d,yb+bh],[u+.012,vf+d,yb+bh]],nf,LBL[(R()*4)|0])}
  u=ue+(o.gap||.014)}}
// 병 줄(옆 모습: 몸통·어깨·목·상표)
function bottles(fr,acc,u0,u1,v,y0,h,pal,seed,s,o){o=o||{};const R=rng(seed*31+7);const nf=s>0?fr.NF:fr.NB,Q=fr.Q,d=.003*s;const bw=o.bw||.075;let k=0,c=pal[0];
 for(let u=u0;u+bw<=u1+1e-6;u+=bw+.01){if(k%(o.run||4)===0)c=pal[(R()*pal.length)|0];k++;const a=u,b=u+bw,m=(a+b)/2,hw=bw/2,bh=h*.6,sh=h*.8;
  Q(acc,[[a,v,y0],[b,v,y0],[b,v,y0+bh],[a,v,y0+bh]],nf,c);Q(acc,[[a,v,y0+bh],[b,v,y0+bh],[m+hw*.36,v,y0+sh],[m-hw*.36,v,y0+sh]],nf,shade(c,1.2));
  Q(acc,[[m-hw*.3,v,y0+sh],[m+hw*.3,v,y0+sh],[m+hw*.3,v,y0+h],[m-hw*.3,v,y0+h]],nf,o.cap||shade(c,.75));
  if(!o.noLbl)Q(acc,[[a+.008,v+d,y0+bh*.25],[b-.008,v+d,y0+bh*.25],[b-.008,v+d,y0+bh*.72],[a+.008,v+d,y0+bh*.72]],nf,LBL[(R()*4)|0])}}
// 선반 단 + 앞 가격 레일 + 가격표(약 0.4 m마다, 가끔 빨간 할인표)
function shelfLv(fr,acc,u0,u1,v0,v1,y,s,c,seed){fr.P(u0,u1,Math.min(v0,v1),Math.max(v0,v1),y,.022,c||WH,{noEnds:1});const vf=s>0?Math.max(v0,v1):Math.min(v0,v1),nf=s>0?fr.NF:fr.NB,d=.004*s;
 fr.Q(acc,[[u0,vf+d,y-.035],[u1,vf+d,y-.035],[u1,vf+d,y+.022],[u0,vf+d,y+.022]],nf,RAIL);const R=rng(seed|1);
 for(let u=u0+.08;u<u1-.08;u+=.8+R()*.3)fr.Q(acc,[[u,vf+2*d,y-.03],[u+.065,vf+2*d,y-.03],[u+.065,vf+2*d,y+.015],[u,vf+2*d,y+.015]],nf,R()<.18?TAGR:TAGW)}
// 낮은 다각형 덩이(사과·오렌지·빵 한 알): 바닥 네 점 + 꼭지 = 4면
function lump(fr,acc,u,v,y,ru,rv,h,c){const T=[u,v,y+h];const B=[[u-ru,v,y],[u,v-rv,y],[u+ru,v,y],[u,v+rv,y]];for(let i=0;i<4;i++){const p=[B[i],B[(i+1)%4],T];fr.Q(acc,p,upN(fr,p),i%2?shade(c,.86):c)}}
// 기운 판 위 덩이(과일 상자): 앞 va(ya) → 뒤 vb(yb)
function lumpBed(fr,acc,u0,u1,va,vb,ya,yb,r,c,seed,mr){const R=rng(seed);const nu=Math.max(2,Math.floor((u1-u0)/(2*r))),dv=Math.abs(vb-va),nv=Math.max(1,Math.min(mr||2,Math.floor(dv/(2*r*1.05))));/* 앞 줄 몇 개만 덩이, 뒤는 바닥 면(같은 색 그늘)이 받침 — 삼각형 아낌 */
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const t=(j+.5)*(2*r*1.05)/dv;const v=va+(vb-va)*t,y=ya+(yb-ya)*t;const u=u0+(i+.5+((j%2)?.25:-.25)*.5)*(u1-u0)/nu;const rr=r*(.85+R()*.25);lump(fr,acc,u,v,y-.01,rr,rr,rr*1.25,R()<.3?shade(c,1.12):c)}}
// 기운 상자 위 과일 더미: 상자 네 변 가운데를 바닥으로, 가운데를 h 만큼 볼록하게(4면)
function heap(fr,acc,u0,u1,va,vb,ya,yb,h,c){const um=(u0+u1)/2,vm=(va+vb)/2,ym=(ya+yb)/2,sv=Math.sign(vb-va),e=.02;const T=[um,vm,ym+h];
 const B=[[u0+e,vm,ym],[um,va+sv*e,ya+.01],[u1-e,vm,ym],[um,vb-sv*e,yb]];for(let i=0;i<4;i++){const p=[B[i],B[(i+1)%4],T];fr.Q(acc,p,upN(fr,p),i%2?shade(c,.88):shade(c,1.06))}}
// 텐트 덩이(바게트·식빵·생선·고기 덩이): 길이 축 = u (ax 참이면 v), 등선 높이 h
function tent(fr,acc,a0,a1,b,y,w,h,c,ax){const L=(p,q,yy)=>ax?[b+q,p,yy]:[p,b+q,yy];const e=Math.min(.03,(a1-a0)*.2);
 const S1=[L(a0,-w,y),L(a1,-w,y),L(a1-e,0,y+h),L(a0+e,0,y+h)],S2=[L(a1,w,y),L(a0,w,y),L(a0+e,0,y+h),L(a1-e,0,y+h)];
 fr.Q(acc,S1,upN(fr,S1),c);fr.Q(acc,S2,upN(fr,S2),shade(c,.84));for(const [x,sg] of [[a0,1],[a1,-1]]){const t=[L(x,-w,y),L(x,w,y),L(x+sg*e,0,y+h)];fr.Q(acc,t,upN(fr,t),shade(c,.72))}}
// 바구니(등나무색 테 + 어두운 바닥) — 위가 열린 낮은 상자
function basket(fr,acc,u0,u1,v0,v1,y,h,c){fr.P(u0,u1,v0,v1,y,h,c||WICK,{noTop:1,top:WICKD});fr.Q(acc,[[u0+.01,v0+.01,y+.012],[u1-.01,v0+.01,y+.012],[u1-.01,v1-.01,y+.012],[u0+.01,v1-.01,y+.012]],fr.NU,WICKD)}
// 가격표 꽂이(막대 + 작은 판, 손님 쪽을 봄)
function pick(fr,u,v,y,s){const p=fr.W3(u,v,0),nf=s>0?fr.NF:fr.NB;fr.H.cylA(fr.H.A.fine,[p[0],y,p[2]],[p[0],y+.16,p[2]],.004,3,SSD);fr.Q(fr.H.A.solid,[[u-.05,v+.004*s,y+.12],[u+.05,v+.004*s,y+.12],[u+.05,v+.004*s,y+.19],[u-.05,v+.004*s,y+.19]],nf,TAGW);fr.Q(fr.H.A.solid,[[u-.05,v+.005*s,y+.17],[u+.05,v+.005*s,y+.17],[u+.05,v+.005*s,y+.19],[u-.05,v+.005*s,y+.19]],nf,TAGR)}

const sd0i=seg=>((seg.L*13+seg.r[0]*7+seg.r[1]*3)|0);
function draw(H,t,seg,spec,k){const fr=frame(H,seg);fr.H=H;const sd=(seg.L*13+seg.r[0]*7+seg.r[1]*3)|0;if(!/^(case|cafe|stall|hang)$/.test(t))fr.stampAll();const A=H.A;const {L,D,P,FV,TOP,Q}=fr;const c=fr.W3(L/2,D/2,0);
 switch(t){
 case 'cooler':{// 오픈 냉장 진열대(다단): 차콜 옆판·흰 안판·위 덮개(빛 줄·앞 띠)·기운 선반 4단(가격 레일)·아래 바구니 칸·발판·공기 흡입 그릴
  const pal=spec.pal||COLD,fruit=pal===FRUIT;P(.06,L-.06,0,.1,0,2.05,WH,{noEnds:1});for(const u of [0,L-.06])P(u,u+.06,0,D,0,2.05,CH,{top:CH});
  P(.06,L-.06,0,D-.12,1.9,.18,CH,{top:CH,noEnds:1});FV(A.glow,.08,L-.08,D-.12+.003,1.92,1.96,LIT);FV(A.solid,.08,L-.08,D-.12+.003,1.98,2.06,OAK);/* 위 덮개: 빛 줄 + 오크 앞 띠 */
  Q(A.glow,[[.08,.1,1.895],[L-.08,.1,1.895],[L-.08,D-.14,1.895],[.08,D-.14,1.895]],[0,-1,0],LIT);
  P(.06,L-.06,0,D,0,.36,CH,{top:WH,noEnds:1});FV(A.solid,.06,L-.06,D+.003,.04,.12,'#1E2022');FV(A.solid,.1,L-.1,D+.004,.2,.32,'#3E4042');/* 발판·흡입 그릴 */
  const lv=[.52,.88,1.24,1.58];lv.forEach((y,q)=>{const dd=D-.22-q*.07;shelfLv(fr,A.solid,.06,L-.06,.1,dd,y,1,WH,sd+q);
   if(fruit){const cc=FRUIT[(sd+q*3)%FRUIT.length];if(!texBed(fr,.1,L-.1,dd-.03,.18,y+.05,y+.08,cc,sd+q)){Q(A.solid,[[.1,dd-.03,y+.03],[L-.1,dd-.03,y+.03],[L-.1,.18,y+.06],[.1,.18,y+.06]],fr.NU,shade(cc,.75));lumpBed(fr,A.solid,.1,L-.1,dd-.04,.18,y+.03,y+.06,.06,cc,sd+q,1)}}/* 12/12 ②: 과일 알 그림 판(덩이 대신) */
   else texF(fr,.1,L-.1,dd-.05,y+.022,y+.31,q===2&&(sd%2===0)?1:pal===COLD&&q===3?4:BANDOF(pal),1,sd+q*5)});/* 12/12 ①: 상품 줄 그림 한 장 */
  /* 아래 칸: 낮은 바구니 칸 + 물건 */const nb=Math.max(2,Math.round((L-.12)/.6));for(let i=0;i<nb;i++){const a=.08+i*(L-.16)/nb,b=a+(L-.16)/nb-.03;basket(fr,A.solid,a,b,.14,D-.08,.36,.1,SS);
   if(fruit){const cc=FRUIT[(sd+i)%FRUIT.length];if(!texBed(fr,a+.02,b-.02,D-.14,.2,.42,.45,cc,sd*3+i))lumpBed(fr,A.solid,a+.02,b-.02,D-.14,.2,.4,.43,.06,cc,sd*3+i,1)}else{const cc=pal[(sd*5+i)%pal.length];fr.TOP(A.solid,a+.02,b-.02,.2,D-.12,.48,cc);fr.FV(A.solid,a+.02,b-.02,D-.12,.38,.48,shade(cc,.9))}}/* 바구니 칸 물건 = 위·앞 두 면(삼각형 아낌 — ⑥) */
  H.mark('냉장진열대',c[0],1.1,c[2],fr.n[0],fr.n[1]);break}
 case 'shelf':{// 벽 선반(한쪽): 뒤판(흰)·옆판(오크)·선반 5단·물건
  const h=spec.h||1.8;P(.04,L-.04,0,.06,0,h,WH,{noEnds:1});for(const u of [0,L-.04])P(u,u+.04,0,D,0,h,OAK);P(.04,L-.04,.06,D,0,.12,OAK,{noEnds:1});/* 12/12 B1b: 옆판에 가려 안 보이는 끝면 뺌 */
  const n=spec.lv||5;for(let q=0;q<n;q++){const y=.12+q*(h-.3)/n;P(.04,L-.04,.06,D,y,.02,WH,{noEnds:1});if(spec.pal===BREAD){const nu=Math.max(2,Math.floor((L-.12)/.36));for(let i=0;i<nu;i++){const cc=BREAD[(i+q*2+(seg.L*3|0))%BREAD.length];const uc=.06+(i+.5)*(L-.12)/nu,hl=.12+((i*7+q*3)%3)*.02;tent(fr,A.solid,uc-hl,uc+hl,D*.55,y+.02,.11,.09+((i+q)%2)*.02,cc,false)}}else texF(fr,.06,L-.06,D-.06,y+.02,y+(h-.3)/n-.03,spec.pal&&spec.pal!==GOODS?BANDOF(spec.pal):[0,1,2][q%3],1,q*5+(seg.L*3|0))}/* 9단계: 빵 선반은 색 판 대신 빵 덩이(등선 있는 텐트 모양) */
  H.mark(spec.mk||'벽선반',c[0],1,c[2],fr.n[0],fr.n[1]);break}
 case 'gondola':{// 양면 곤돌라: 받침·가운데 판·양쪽 선반 4단·끝 판(오크)
  const h=1.45,m=D/2,sd0=sd;P(.05,L-.05,.05,D-.05,0,.12,DK,{top:WH,noEnds:1});P(.05,L-.05,m-.03,m+.03,0,h,WH,{top:OAK,noEnds:1});for(const u of [0,L-.05])P(u,u+.05,.02,D-.02,0,h,OAK,{top:OAK});
  for(let q=0;q<4;q++){const y=.12+q*.32;for(const sd of [0,1]){const v0=sd?m+.03:.05,v1=sd?D-.05:m-.03;P(.05,L-.05,v0,v1,y,.02,WH,{noEnds:1});const vf=sd?D-.08:.08,bd=spec.pal&&spec.pal!==GOODS?BANDOF(spec.pal):[0,1,2][(q+sd+sd0)%3],sq=q*4+sd*7+(seg.L*5|0)+sd0;texF(fr,.07,L-.07,vf,y+.02,y+(q===3?.25:.3),bd,sd?1:-1,sq);if(q===3)texT(fr,.07,L-.07,vf,sd?m+.04:m-.04,y+.25,10,sq)}}/* 맨 위 단은 윗면 있는 상품 묶음 → 위에서 봐도 꽉 참 */
  H.mark('양면진열대',c[0],.8,c[2],fr.n[0],fr.n[1]);break}
 case 'produce':{// 과일·채소 섬: 오크 받침 + 기운 상자 줄(양쪽으로 기울어짐)
  P(0,L,0,D,0,.55,OAK,{top:OAK});const m=D/2;const nb=Math.max(2,Math.round(L/.6));const bw=L/nb;
  for(let i=0;i<nb;i++){const u0=i*bw+.03,u1=(i+1)*bw-.03;for(const sd of [0,1]){const va=sd?D-.04:.04,vb=m;const ya=.62,yb=.86;const col=FRUIT[(i*2+sd+(seg.L*3|0))%FRUIT.length];
    const big=(i+sd)%3===0,r=big?.085:.065,nb2=2;fr.Q(A.solid,[[u0,va,.55],[u1,va,.55],[u1,va,ya+.04],[u0,va,ya+.04]],sd?fr.NF:fr.NB,'#8A6B50');
    if(texBed(fr,u0,u1,va,vb,ya,yb,col,i*2+sd)){const sv=Math.sign(vb-va);for(let q=0;q<nb2;q++){const u=u0+(q+.5)*(u1-u0)/nb2,t=(r+.035)/Math.abs(vb-va);ball(fr,A.solid,u,va+sv*(r+.035),ya+(yb-ya)*t-r*.35,r,q%2?shade(col,.94):col)}}
    else{fr.Q(A.solid,[[u0,va,ya],[u1,va,ya],[u1,vb,yb],[u0,vb,yb]],[0,1,0],shade(col,.78));heap(fr,A.solid,u0,u1,va,vb,ya,yb,.065,col)}}}/* 12/12 ②: 상자 = 과일 알 그림 판 + 앞 줄 둥근 공 — 12/12 본계정: 상자 앞 공 3→2개(조금 크게, 삼각형 약 2.2천 아낌) */
  for(const sd of [0,1])pick(fr,L/2,sd?D-.02:.02,.6,sd?1:-1);/* 12/12 ④ 가격·원산지 POP 판 */
  P(0,L,m-.02,m+.02,.86,.05,OAK);H.mark('과일진열대',c[0],.7,c[2],1,0);break}
 case 'table_bread':{// 빵 진열 탁자: 오크 탁자·나무 바구니·빵
  P(0,L,0,D,0,.78,OAK,{top:'#B89878'});const nb=Math.max(2,Math.round(L/.55));const bw=L/nb;
  for(let i=0;i<nb;i++)for(const vv of [D*.28,D*.72]){const u=i*bw+bw/2;P(u-bw/2+.05,u+bw/2-.05,vv-.18,vv+.18,.78,.07,'#8A6B50');const bc=BREAD[(i+(vv>D/2?2:0))%BREAD.length];for(const dv of [-.065,.065])tent(fr,A.solid,u-bw/2+.1,u+bw/2-.1,vv+dv,.85,.055,.075,dv>0?shade(bc,1.08):bc,false)}/* 9단계: 상자 → 빵 덩이(등선 있는 텐트 모양) 둘 */
  H.mark('빵진열대',c[0],.8,c[2],1,0);break}
 case 'case':{// 손님 쪽 유리 쇼케이스 + 뒤 직원 통로 + 뒤 작업대(벽 쪽). D ≈ 2.9 (뒤 0.7 · 통로 1.0 · 쇼케이스 1.1)
  const b=.7,w=1.0,pal=spec.pal||MEAT;P(0,L,0,b,0,.9,WH,{top:SS});FV(A.solid,.05,L-.05,b+.002,.1,.8,'#DDD8CF');/* 아래 문 칸 가는 줄은 폰 거리에서 안 보여 뺌(12/12 B1b 삼각형 아낌) */
  P(0,L,0,.03,1.0,.9,WH,{noEnds:1});/* 뒤 벽 타일(0.6 cm 줄눈 줄은 폰 거리에서 안 보여 뺌) */
  {const mw=Math.min(L-.6,3.2),u=L/2;P(u-mw/2,u+mw/2,.03,.07,1.95,.55,CH,{noEnds:1});FV(A.glow,u-mw/2+.05,u+mw/2-.05,.072,2.0,2.45,SCR);const ni=Math.max(2,Math.floor(mw/.8));for(let q=0;q<ni;q++){const a=u-mw/2+.12+q*(mw-.2)/ni;FV(A.solid,a,a+.22,.078,2.18,2.38,pal[(q+sd)%pal.length]);FV(A.glow,a+.26,a+(mw-.2)/ni-.1,.075,2.3,2.33,LAMP);FV(A.glow,a+.26,a+(mw-.2)/ni-.2,.075,2.22,2.25,LAMP)}}/* 메뉴판: 음식 사진 칸 + 글줄 */
  {const nk=Math.max(1,Math.floor((L+.4)/1.4)),u00=(L-(nk*.8+(nk-1)*.6))/2;for(let q=0;q<nk;q++){const u=u00+q*1.4;if(spec.ice&&nk>=2&&q===nk-1){/* 수산 포장 자리(팀장 12/13 ⑯ '저울·포장·도마'): 스티로폼 접시 묶음 + 랩 감는 받침(스테인리스 받침·가로 롤·톱날 날) — 작업대 위에 붙임 */sit(H,'접시',u,u+.35,0,L);sit(H,'랩받침',u+.42,u+.8,0,L);P(u,u+.35,.14,.46,.9,.14,'#EDEDE8',{top:'#F7F7F4'});for(const y of [.94,.98,1.02])FV(A.fine,u,u+.35,.462,y,y+.006,'#C9C9C4');P(u+.42,u+.8,.16,.44,.9,.05,SSD,{top:'#B9B9B4'});{const a=fr.W3(u+.45,.3,1.0),b2=fr.W3(u+.77,.3,1.0);H.cylA(A.solid,a,b2,.055,8,'#DCE3E6')}P(u+.42,u+.8,.43,.45,.95,.08,SSD);continue}sit(H,'도마',u,u+.4,0,L);sit(H,'저울',u+.55,u+.8,0,L);P(u,u+.4,.12,.5,.9,.03,'#F4F1EA',{noEnds:1});P(u+.55,u+.8,.18,.42,.9,.2,SSD,{top:'#B9B9B4'});FV(A.glow,u+.6,u+.75,.42+.002,1.0,1.06,SCR)}}/* 도마·저울(화면) — 13일 ㉑: 카운터(0..L) 안에만 가운데 맞춰 놓음(전엔 1.4 m 간격이 끝을 넘어 저울이 통로 위에 떴음) */
  const v0=b+w,v1=D;const g=L>=2.6?1.0:.8,Ls=L-g;fr.stampL(0,L,0,b);fr.stampL(0,Ls,v0,v1);
  /* 몸통: 스테인리스 앞판(가로 띠)·차콜 발판·오크 옆 */P(0,Ls,v0,v1,0,.84,SS,{top:WH});FV(A.solid,0,Ls,v1+.002,0,.1,CH);FV(A.solid,0,Ls,v1+.003,.55,.62,OAK);FV(A.fine,0,Ls,v1+.003,.3,.31,SSD);/* 쇼케이스 끝 → 뒤 작업대까지 길게 서 있던 오크 판(2.2 m·0.9 m) 뺌 — 광수 12/13 10:2x ③ '진열장 뒤·옆 나무판 아직도 있어' */
  /* 진열 바닥: 얼음판(수산) 또는 어두운 진열판 */const dk=spec.ice?ICE:'#E9E6E0';Q(A.solid,[[.03,v0+.06,.88],[Ls-.03,v0+.06,.88],[Ls-.03,v1-.1,.86],[.03,v1-.1,.86]],[0,1,0],dk);
  if(spec.ice){const R=rng(sd);for(let u=.1;u<Ls-.1;u+=.16)lump(fr,A.solid,u+R()*.05,v1-.18,.86,.07,.05,.025,'#F7FAFA')}
  const nt=Math.max(2,Math.round(Ls/.36));const tw=Ls/nt;
  for(let i=0;i<nt;i++){const u0=i*tw+.03,u1=(i+1)*tw-.03,uc=(u0+u1)/2,col=pal[(i+sd)%pal.length];
   if(spec.ice){for(let j=0;j<2;j++)for(let r=0;r<2;r++){const uu=u0+(j+.5)*(u1-u0)/2,fa=v0+.12+r*.36+(j%2)*.05,fb=fa+.3,fc=r?shade(col,.92):col;tent(fr,A.solid,fa+.06,fb,uu,.88,.035,.04,fc,true);Q(A.solid,[[uu,fa+.07,.885],[uu-.035,fa,.884],[uu+.035,fa,.884]],[0,1,0],shade(col,.62));Q(A.solid,[[uu-.012,fb-.05,.905],[uu+.012,fb-.05,.905],[uu+.012,fb-.03,.905],[uu-.012,fb-.03,.905]],[0,1,0],'#1E1F21')}}/* 생선 2줄(몸통·꼬리·눈) */
   else{Q(A.solid,[[u0,v0+.1,.885],[u1,v0+.1,.885],[u1,v1-.14,.875],[u0,v1-.14,.875]],[0,1,0],TRAY);/* 검은 쟁반 */
    if(pal===MEAT){for(let j=0;j<3;j++){const vv=v0+.18+j*(v1-v0-.4)/2;fr.P(u0+.03,u1-.03,vv-.07,vv+.07,.885,.035+(j%2)*.015,col,{top:shade(col,1.12),noEnds:1})}}/* 고기 덩이 */
    else if(pal===DELI||pal===FISH){for(let j=0;j<2;j++){const va=v0+.12+j*.36,vb=va+.32,cc=pal[(i*2+j+sd)%pal.length];fr.P(u0,u1,va,vb,.885,.07,'#E9E9E6',{noTop:1});Q(A.solid,[[u0+.012,va+.012,.94],[u1-.012,va+.012,.94],[u1-.012,vb-.012,.94],[u0+.012,vb-.012,.94]],fr.NU,cc);lump(fr,A.solid,uc,(va+vb)/2,.94,(u1-u0)*.3,.1,.03,shade(cc,1.12))}}/* 반찬 통(흰 테 + 반찬 면 + 소복한 덩이) */
    else{for(let j=0;j<2;j++){const vv=v0+.27+j*.38,cc=pal[(i*2+j+sd)%pal.length];if((i+j)%3!==2){const p=fr.W3(uc,vv,0);H.cyl(p[0],p[2],Math.min(.12,(u1-u0)*.42),.885,.09,cc,{seg:6,blk:false});{const rr=Math.min(.07,(u1-u0)*.25);fr.Q(A.solid,[[uc-rr,vv-rr,.977],[uc+rr,vv-rr,.977],[uc+rr,vv+rr,.977],[uc-rr,vv+rr,.977]],fr.NU,j?'#F4F1EA':'#C9574A')}}/* 둥근 케이크(위 장식) */
      else for(let q=0;q<3;q++)lump(fr,A.solid,u0+(q+.5)*(u1-u0)/3,vv,.885,.055,.07,.04,BREAD[(q+i+sd)%BREAD.length])}}}/* 작은 빵 */
   Q(A.solid,[[uc-.05,v1-.11,.88],[uc+.05,v1-.11,.88],[uc+.05,v1-.11,.93],[uc-.05,v1-.11,.93]],fr.NF,i%5===2?TAGR:TAGW)}/* 가격표 */
  /* 유리: 세운 앞 유리 + 기운 위 유리 + 스테인리스 윗판 + 안 빛 줄 */Q(A.glassA,[[0,v1-.04,.84],[Ls,v1-.04,.84],[Ls,v1-.04,1.02],[0,v1-.04,1.02]],fr.NF,GLS);
  Q(A.glassA,[[0,v1-.04,1.02],[Ls,v1-.04,1.02],[Ls,v1-.34,1.3],[0,v1-.34,1.3]],[fr.n[0]*.7,.7,fr.n[1]*.7],GLS);H.cylA(A.fine,fr.W3(0,v1-.04,1.02),fr.W3(Ls,v1-.04,1.02),.008,4,SS);
  P(0,Ls,v0,v0+.26,1.28,.04,SS,{top:SS});fr.Q(A.glow,[[.05,v0+.02,1.275],[Ls-.05,v0+.02,1.275],[Ls-.05,v0+.24,1.275],[.05,v0+.24,1.275]],[0,-1,0],LIT);Q(A.glassA,[[0,v0+.26,1.31],[Ls,v0+.26,1.31],[Ls,v1-.34,1.31],[0,v1-.34,1.31]],fr.NU,GLS);H.cylA(A.fine,fr.W3(0,v1-.34,1.31),fr.W3(Ls,v1-.34,1.31),.01,4,SS);/* 뒤 좁은 윗판(빛 줄) + 앞은 윗유리 */
  for(const u of [0,Ls-.04])P(u,u+.04,v0,v1,.84,.48,SS);Q(A.glassA,[[0,v0,.88],[Ls,v0,.88],[Ls,v0,1.28],[0,v0,1.28]],fr.NB,GLS);/* 옆 판·뒤 미닫이 유리 */
  /* 쇼케이스 위 조명 막대(매단 줄) */{const p0=fr.W3(.2,v1-.25,2.4),p1=fr.W3(Ls-.2,v1-.25,2.4);P(.2,Ls-.2,v1-.3,v1-.2,2.4,.05,CH,{noEnds:1});Q(A.glow,[[.25,v1-.3,2.398],[Ls-.25,v1-.3,2.398],[Ls-.25,v1-.2,2.398],[.25,v1-.2,2.398]],[0,-1,0],WARM);for(const p of [p0,p1])H.cylA(A.fine,[p[0],2.45,p[2]],[p[0],2.95,p[2]],.004,3,'#6A6A66')}
  if(H.SPOTS)H.SPOTS.push({n:(H.o.n||'')+' 직원',p:[fr.W3(Ls/2,b+w/2,0)[0],fr.W3(Ls/2,b+w/2,0)[2]]});
  H.mark('냉장쇼케이스',fr.W3(L/2,v0+.5,0)[0],1,fr.W3(L/2,v0+.5,0)[2],fr.n[0],fr.n[1]);break}
 case 'wine':{// 와인 장: 오크 틀·병 칸(병 끝 색 줄)
  const h=2.1;P(0,L,0,D,0,.1,OAK,{noEnds:1});P(0,L,0,.05,0,h,'#8A6B50',{noEnds:1});const nc=Math.max(1,Math.round(L/1.0));const cw=L/nc;
  for(let i=0;i<=nc;i++){const u=Math.min(L-.05,i*cw);P(u,u+.05,0,D,0,h,OAK,{top:OAK})}
  for(let q=0;q<9;q++){const y=.2+q*.2;TOP(A.fine,.05,L-.05,.05,D,y,OAK);FV(A.fine,.05,L-.05,D,y-.015,y,shade(OAK,.85));texF(fr,.06,L-.06,D-.04,y,y+.18,9,1,q*3+sd)}/* 9단계: 선반 판 = 윗면+앞면(삼각형 아낌) */
  P(0,L,0,D,h,.06,OAK,{top:OAK});H.mark('와인진열장',c[0],1.1,c[2],fr.n[0],fr.n[1]);break}
 case 'wine_island':{// 와인 탁자(낮은 섬): 상자 위 병 세움
  P(0,L,0,D,0,.75,OAK,{top:'#B89878'});const nb=Math.max(3,Math.round(L/.26));for(let i=0;i<nb;i++)for(const vv of [D*.3,D*.7]){const u=(i+.5)*L/nb;const p=fr.W3(u,vv,0);H.obox(p[0],p[2],.7071,.7071,.05,.05,.75,.3,WINE[(i*2+(vv>D/2?1:0))%WINE.length],{blk:false})}
  break}
 case 'stall':{// 푸드홀 음식 가게: 뒤 주방 줄(스테인리스 느낌)·후드·직원 통로·앞 계산대(오크)·메뉴판
  const b=.8,w=1.2;P(0,L,0,b,0,.9,'#DDD8CF',{top:SS});for(let u=.3;u<L-.6;u+=1.1){P(u,u+.6,.1,.65,.9,.06,DK);for(const q of [.2,.45])H.cyl(fr.W3(u+q,.37,0)[0],fr.W3(u+q,.37,0)[2],.11,.96,.12,SSD,{seg:8,blk:false})}
  P(.1,L-.1,0,b+.1,2.15,.45,SS,{top:'#B9B9B4'});P(0,L,0,.03,.9,1.7,WH);/* 후드·뒤 타일 */
  const v0=b+w,Lc=L-1.0;fr.stampL(0,L,0,b);fr.stampL(0,Lc,v0,D);P(0,Lc,v0,D,0,1.0,OAK,{top:'#E9E4DA'});FV(A.solid,0,Lc,D+.002,0,.1,CH);P(.2,Lc-.2,v0,v0+.35,1.0,.25,WH,{top:SS});/* 계산대(한쪽 끝 1 m 비움)·내놓는 선반 */
  {const mw=Math.min(L-.4,3.4),u=L/2;P(u-mw/2,u+mw/2,v0-.05,v0,2.25,.7,CH);fr.FV(A.glow,u-mw/2+.05,u+mw/2-.05,v0+.002,2.3,2.9,SCR);for(let q=0;q<4;q++)fr.FV(A.glow,u-mw/2+.25,u-.1,v0+.004,2.78-q*.14,2.8-q*.14,LAMP);for(let q=0;q<4;q++)fr.FV(A.glow,u+.1,u+mw/2-.25,v0+.004,2.78-q*.14,2.8-q*.14,LAMP)}
  // 앞에 음식 모형(몇 접시)
  for(let u=.5;u<Lc-.4;u+=.7){const p=fr.W3(u,v0+.18,0);H.cyl(p[0],p[2],.12,1.25,.03,WH,{seg:6,blk:false});H.cyl(p[0],p[2],.08,1.28,.04,DELI[(u*10|0)%DELI.length],{seg:5,blk:false})}
  if(spec.nm)signAt(H,fr,L/2,v0+.2,2.0,spec.nm);
  if(H.SPOTS)H.SPOTS.push({n:(H.o.n||'')+' 직원 '+(spec.nm||''),p:[fr.W3(L/2,b+w/2,0)[0],fr.W3(L/2,b+w/2,0)[2]]});
  H.mark('푸드홀가게',c[0],1,c[2],fr.n[0],fr.n[1]);break}
 case 'tables':{// 4인 식탁 묶음(의자 포함, 몸체 = 의자까지)
  const nset=Math.max(1,Math.floor(L/1.9+1e-6)),nrow=Math.max(1,Math.floor(D/1.85+1e-6));const sw=L/nset,sh=D/nrow;for(let ii=0;ii<nset*nrow;ii++){const i=ii%nset,jr=Math.floor(ii/nset);const u=(i+.5)*sw,v=(jr+.5)*sh;const p=fr.W3(u,v,0);
   H.cyl(p[0],p[2],.06,0,.72,CH,{seg:4,blk:false});H.obox(p[0],p[2],fr.ux,fr.uz,.04+.76,.8,.72,.04,'#B89878',{blk:false,top:'#C9AE8E'});/* 받침판 뺌(삼각형) */
   for(const [du,dv,f] of [[0,-.62,1],[0,.62,-1],[-.62,0,2],[.62,0,-2]]){const q=fr.W3(u+du,v+dv,0);const ax=Math.abs(f)===1;const nx=ax?fr.n[0]*f:fr.ux*(f>0?1:-1),nz=ax?fr.n[1]*f:fr.uz*(f>0?1:-1);
    H.obox(q[0],q[2],-nz,nx,.42,.42,.44,.05,OAK,{blk:false,top:'#B89878',noEnds:1});const bk=[q[0]-nx*.19,q[2]-nz*.19];H.obox(bk[0],bk[1],-nz,nx,.42,.04,.49,.4,OAK,{blk:false,noEnds:1})}}
  H.mark('푸드홀좌석',c[0],.7,c[2],1,0);break}
 case 'chest':{// 평형 오픈 냉장(섬): 흰 몸통·차콜 발판·스테인리스 테·안쪽 팩 줄(위에서 보임)
  P(0,L,0,D,0,.84,WH,{top:SS});FV(A.solid,.05,L-.05,D+.003,.02,.12,CH);fr.BV(A.solid,.05,L-.05,-.003,.02,.12,CH);
  const pal=spec.pal||COLD,nu=Math.max(3,Math.round((L-.2)/.28)),du=(L-.2)/nu;if(TQ)texT(fr,.1,L-.1,.12,D-.12,.86,pal===FRUIT?11:10,sd);else for(let i=0;i<nu;i++)for(let j=0;j<3;j++){const u0=.1+i*du+.02,v0=.12+j*(D-.24)/3+.02;fr.TOP(A.solid,u0,u0+du-.04,v0,v0+(D-.24)/3-.04,.86,pal[(i*3+j+sd)%pal.length])}
  P(0,L,D/2-.015,D/2+.015,.84,.08,SS);H.mark('평형냉장',c[0],.9,c[2],fr.n[0],fr.n[1]);break}
 case 'freezer':{// 유리문 냉동(다단): 차콜 몸통·위 빛 간판·유리문(0.75 m마다 틀·손잡이)·안 선반 4단 물건
  P(.06,L-.06,0,.12,0,2.0,WH,{noEnds:1});for(const u of [0,L-.06])P(u,u+.06,0,D,0,2.0,CH,{top:CH});P(.06,L-.06,0,D,0,.2,CH,{top:WH,noEnds:1});P(.06,L-.06,0,D,1.82,.18,CH,{top:CH,noEnds:1});FV(A.glow,.1,L-.1,D+.003,1.86,1.94,LIT);
  for(let q=0;q<4;q++){const y=.24+q*.4;P(.06,L-.06,.12,D-.1,y,.02,WH,{noEnds:1});texF(fr,.08,L-.08,D-.2,y+.02,y+.36,spec.pal&&spec.pal!==COLD?BANDOF(spec.pal):4,1,q*5+sd)}
  const nd=Math.max(1,Math.round((L-.12)/.75)),dw=(L-.12)/nd;Q(A.glassA,[[.06,D-.04,.2],[L-.06,D-.04,.2],[L-.06,D-.04,1.82],[.06,D-.04,1.82]],fr.NF,GLS);
  for(let i=0;i<=nd;i++){const u=.06+i*dw;P(u-.02,u+.02,D-.06,D-.02,.2,1.62,CH)}for(let i=0;i<nd;i++){const u=.06+(i+.85)*dw;P(u-.015,u+.015,D-.02,D+.03,.75,.6,SS)}
  H.mark('냉동진열대',c[0],1.1,c[2],fr.n[0],fr.n[1]);break}
 case 'corral':{// 쇼핑카트 보관대(겹쳐 세운 카트 + 낮은 난간)
  for(const v of [.04,D-.04])P(0,L,v-.025,v+.025,.75,.05,SS);for(const u of [0,L])for(const v of [.04,D-.04])P(u-.025,u+.025,v-.025,v+.025,0,.8,SSD);
  cartNest(H,fr,L,D,40);CARTN+=Math.max(1,Math.min(40,Math.floor((L-.75)/.28)+1));
  H.mark('카트보관대',c[0],.6,c[2],fr.n[0],fr.n[1]);break}
 case 'baskets':{// 13일 ㉓ 장바구니 탑 2개(바퀴 달린 받침 위 겹쳐 쌓은 손바구니 8개씩 — 위로 갈수록 넓어지는 통·테 줄·맨 위 손잡이 2)
  const NB_=8,BC='#6F8A76',RIM='#C9AE7C',IN='#3E4F44';for(const [ua,ub] of [[.03,.46],[.49,.92]]){const va=.04,vb=D-.04;
   P(ua,ub,va,vb,.06,.04,'#2B2D30',{top:'#3A3D41'});for(const [uu,vv] of [[ua+.05,va+.05],[ub-.05,va+.05],[ua+.05,vb-.05],[ub-.05,vb-.05]]){const q=fr.W3(uu,vv,0);caster(q[0],q[2],.07)}
   const y0=.1,dy=.045,y1=y0+.22+(NB_-1)*dy,e=.035;/* 아래 좁고 위 넓은 통 4면 */
   const B=[[ua+e,va+e],[ub-e,va+e],[ub-e,vb-e],[ua+e,vb-e]],T=[[ua,va],[ub,va],[ub,vb],[ua,vb]],NN=[fr.NB,fr.NR,fr.NF,[-fr.NR[0],0,-fr.NR[2]]];
   for(let i=0;i<4;i++){const j=(i+1)%4;Q(A.solid,[[...B[i],y0],[...B[j],y0],[...T[j],y1],[...T[i],y1]],NN[i],BC);
    for(let k=0;k<NB_;k++){const yy=y0+.22+k*dy,t=(yy-y0)/(y1-y0),pt=a=>[B[a][0]+(T[a][0]-B[a][0])*t,B[a][1]+(T[a][1]-B[a][1])*t],o=.006;const a=pt(i),b=pt(j);const nx=NN[i];
     const off=q=>{const w=fr.W3(q[0],q[1],0);return[w[0]+nx[0]*o,w[2]+nx[2]*o]};const wa=off(a),wb=off(b);H.face(A.solid,[[wa[0],yy-.012,wa[1]],[wb[0],yy-.012,wb[1]],[wb[0],yy+.006,wb[1]],[wa[0],yy+.006,wa[1]]],nx,k===NB_-1?RIM:'#8FA894')}}/* 바구니마다 테(맨 위 금색) */
   TOP(A.solid,ua+.02,ub-.02,va+.02,vb-.02,y1-.03,IN);/* 맨 위 바구니 속 */
   for(const v of [va+.02,vb-.02])H.cylA(A.fine,fr.W3(ua+.08,v,y1+.005),fr.W3(ub-.08,v,y1+.005),.012,3,'#2B2D30')}/* 접힌 손잡이 */
  BASKN+=2*NB_;H.mark('장바구니탑',c[0],.6,c[2],fr.n[0],fr.n[1]);break}
 case 'checkout':{// 계산대: 몸통(흰)·이음띠(차콜)·화면·카드 단말·장바구니 받침
  P(0,L,0,D,0,.88,WH,{top:'#E9E4DA'});FV(A.solid,0,L,D+.002,0,.1,CH);fr.TOP(A.solid,.1,L*.55,.15,D-.15,.885,DK);
  const s=fr.W3(L*.75,D*.35,0);H.obox(s[0],s[2],fr.ux,fr.uz,.34,.04,1.05,.26,CH,{blk:false});H.cyl(s[0],s[2],.02,.88,.17,CH,{seg:4,blk:false});
  {const q=fr.W3(L*.75,D*.35+.025,0);H.plate(A.glow,q[0],1.18,q[2],fr.n[0],fr.n[1],.3,.2,.004,SCR)}
  const kq=fr.W3(L*.9,D-.15,0);H.obox(kq[0],kq[2],fr.ux,fr.uz,.12,.18,.88,.06,CH,{blk:false});
  for(const v of [.13,D-.13])FV(A.solid,.08,L*.57,v,.885,.92,SSD);fr.TOP(A.solid,L*.57,L*.7,.2,D-.2,.888,SCR);/* 컨베이어 양옆 스테인리스 턱 + 스캐너 유리 */
  {const pp=fr.W3(.06,.06,0);H.cyl(pp[0],pp[2],.025,.88,1.2,SSD,{seg:4,blk:false});H.obox(pp[0],pp[2],fr.ux,fr.uz,.22,.22,2.08,.2,CH,{blk:false,top:CH});const lq=fr.W3(.06,.06-.112,0);H.plate(A.glow,lq[0],2.18,lq[2],-fr.n[0],-fr.n[1],.16,.12,.004,LIT);const no=(CKN[H.o.id]=(CKN[H.o.id]||0)+1)%8;digit(fr,.06,.06-.117,2.125,2.235,.075,no,-1);digit(fr,.06,.06+.115,2.125,2.235,.075,no,1)}/* 계산대 번호등 기둥: 앞뒤에 번호(1~6) */
  {const g0=D+.02,g1=D+.34;P(L-.42,L-.02,g0,g1,0,1.15,WH,{top:OAK});for(const y of [.35,.7])texF(fr,L-.4,L-.04,g1+.003,y,y+.24,2,1,y*10+sd)}/* 줄 서는 쪽 작은 진열대(껌·사탕) */
  H.obox(fr.W3(L+.25,D/2,0)[0],fr.W3(L+.25,D/2,0)[2],fr.ux,fr.uz,.04,.04,0,1.0,SSD,{blk:false});
  if(H.SPOTS)H.SPOTS.push({n:'계산대',p:[fr.W3(L*.75,-.5,0)[0],fr.W3(L*.75,-.5,0)[2]]});
  H.mark('계산대',c[0],1,c[2],fr.n[0],fr.n[1]);break}
 case 'cafe':{// 카페 계산대 + 커피 기계(뒤 작업대 위) + 빵 유리장
  spec.pal=CAKE;draw(H,'case',seg,Object.assign({},spec,{pal:BREAD}),k);const f2=fr;const p=f2.W3(L*.3,.35,0);/* 12/12 B1b 단계 4: 에스프레소 기계(스테인리스 몸통·위 컵 데우개·그룹헤드 2·포터필터 손잡이·스팀봉·물받이 망·온도 화면) + 옆 그라인더(원두 통) */
  {const PKx=G.DEPT_PARK||(typeof require==='function'?require('./dept_park.js'):null);const o0=f2.W3(L*.3,.35,0),ov=f2.W3(L*.3,1.35,0),ou=f2.W3(L*.3+1,.35,0);const fx=ov[0]-o0[0],fz=ov[2]-o0[2],gs=((ou[0]-o0[0])*(-fz)+(ou[2]-o0[2])*fx)>=0?1:-1;
   PKx.espresso(H,{x:o0[0],z:o0[2],fx,fz,y0:.9,gs,mk:false})}/* 에스프레소 기계 = 공용 함수 dept_park.js espresso(12/12 B2와 같은 틀 — 모양 그대로) */
  H.mark('커피기계',p[0],1.1,p[2],f2.n[0],f2.n[1]);return}
 case 'prep':{const W3=fr.W3;// 손질실 작업대(12/12 B1b 단계 2): 스테인리스 윗판(앞·옆 면만 — 뒤는 벽) + 개수대(움푹한 통·수전) + 다리 4·아래 선반 + 뒤 턱 + 도마 + 칼꽂이 + 벽 선반(통 2)
  const yt=.9,sk=L>=2.2,s0=L-.85,s1=L-.2,w0=.15,w1=D-.15,SB='#8F928F';
  if(sk){TOP(A.solid,0,s0,0,D,yt,SS);TOP(A.solid,s1,L,0,D,yt,SS);TOP(A.solid,s0,s1,0,w0,yt,SS);TOP(A.solid,s0,s1,w1,D,yt,SS);/* 윗판(가운데 개수대 구멍) */
   TOP(A.solid,s0,s1,w0,w1,yt-.22,SB);FV(A.solid,s0,s1,w0,yt-.22,yt,SSD);Q(A.solid,[[s0,w1,yt-.22],[s1,w1,yt-.22],[s1,w1,yt],[s0,w1,yt]],fr.NB,SSD);Q(A.solid,[[s0,w0,yt-.22],[s0,w1,yt-.22],[s0,w1,yt],[s0,w0,yt]],fr.NR,SSD);Q(A.solid,[[s1,w0,yt-.22],[s1,w1,yt-.22],[s1,w1,yt],[s1,w0,yt]],[-fr.NR[0],0,-fr.NR[2]],SSD);/* 개수대 통 안쪽 */
   FV(A.solid,s0-.02,s1+.02,D,yt-.24,yt-.04,SS);/* 통 아래 앞면 */const q0=W3((s0+s1)/2,.06,yt),q1=W3((s0+s1)/2,.06,yt+.32),q2=W3((s0+s1)/2,.3,yt+.32);H.cylA(A.solid,q0,q1,.024,5,'#D8D8D4');H.cylA(A.solid,q1,q2,.02,5,'#D8D8D4');H.cylA(A.fine,q0,[q0[0],q0[1]+.12,q0[2]],.04,5,'#9C9C97')}/* 수전(굵게)·받침 */
  else TOP(A.solid,0,L,0,D,yt,SS);
  FV(A.solid,0,L,D,yt-.04,yt,SSD);Q(A.solid,[[0,0,yt-.04],[0,D,yt-.04],[0,D,yt],[0,0,yt]],[-fr.NR[0],0,-fr.NR[2]],SSD);Q(A.solid,[[L,0,yt-.04],[L,D,yt-.04],[L,D,yt],[L,0,yt]],fr.NR,SSD);/* 윗판 두께(앞·옆) */
  for(const u of [.05,L-.05])for(const v of [.06,D-.05])H.cylA(A.solid,W3(u,v,0),W3(u,v,yt-.04),.018,4,SSD);/* 다리 4 */
  TOP(A.solid,.05,L-.05,.06,D-.05,.18,SS);FV(A.solid,.05,L-.05,D-.05,.13,.18,'#7A7A76');P(.15,.55,.15,D-.15,.18,.22,'#EEEBE5',{top:'#F4F1EA'});P(.65,.95,.2,D-.2,.18,.14,'#6F8FA8',{top:'#7F9FB8'});/* 아래 선반(짙은 앞 턱) + 흰 통·파란 바구니 */
  FV(A.solid,0,L,.02,yt,yt+.12,SS);TOP(A.solid,0,L,0,.02,yt+.12,SSD);/* 뒤 턱 */
  {const b0=sk?.35:.25,b1=b0+.5;TOP(A.solid,b0,b1,.2,.55,yt+.022,'#F1EFEA');FV(A.solid,b0,b1,.55,yt,yt+.022,'#DEDBD4')}/* 흰 도마 */
  {const k0=sk?.4:.3;FV(A.solid,k0,k0+.45,.004,1.2,1.25,CH);for(let q=0;q<4;q++){const u=k0+.06+q*.1;FV(A.solid,u,u+.025,.008,1.02,1.22,q%2?SS:'#D8D8D4');FV(A.solid,u-.005,u+.03,.009,1.22,1.32,q%3?CH:'#6b4a2e')}}/* 칼꽂이(자석 띠 + 칼날·손잡이) */
  if(sk){TOP(A.solid,0,L,0,.32,1.62,SS);FV(A.solid,0,L,.32,1.59,1.62,SSD);for(const [u,c] of [[.3,'#EEEBE5'],[.9,'#6F8FA8']])P(u,u+.42,.04,.3,1.62,.24,c,{noEnds:0})}/* 벽 선반 + 통 2 */
  H.mark('손질작업대',c[0],.9,c[2],fr.n[0],fr.n[1]);break}
 case 'bin':{// 12/12 ④ 평대(청과 섬 사이 낮은 상자 더미): 오크 받침 + 상자 2칸(가운데로 기운 과일 알 그림 판) + 앞 턱 + 앞 공
  P(0,L,0,D,0,.5,OAK,{top:OAK});const sd0=sd,nb=Math.max(1,Math.round(L/1.4)),bw=L/nb,m=D/2;for(let i=0;i<nb;i++){const u0=i*bw+.04,u1=(i+1)*bw-.04;for(const sd of [0,1]){const va=sd?D-.03:.03,col=FRUIT[(i*3+sd*5+sd0)%FRUIT.length];
   fr.Q(A.solid,[[u0,va,.5],[u1,va,.5],[u1,va,.6],[u0,va,.6]],sd?fr.NF:fr.NB,'#8A6B50');if(texBed(fr,u0,u1,va,m,.56,.66,col,i*5+sd+sd0)){const r=.05;for(let q=0;q<2;q++)ball(fr,A.solid,u0+(q+.5)*(u1-u0)/2,va+(sd?-1:1)*(r+.03),.56,r,col)}}}
  H.mark('평대',c[0],.6,c[2],1,0);break}
 case 'tasting':{// 12/12 ④ 시식대(대면 쇼케이스 끝 옆, 0.6×0.6): 흰 치마 탁자·오크 윗판·쟁반·시식 컵·작은 안내 판
  P(.04,L-.04,.04,D-.04,0,.84,WH,{top:OAK});fr.TOP(A.solid,.1,L-.1,.12,D-.2,.842,TRAY);for(let i=0;i<3;i++)for(let j=0;j<2;j++){const u=.17+i*(L-.34)/2,v=.2+j*.14;const q=fr.W3(u,v,0);H.cyl(q[0],q[2],.025,.845,.04,j?'#F4F1EA':'#E9E4DA',{seg:4,blk:false})}
  FV(A.solid,.04,L-.04,D-.04+.002,0,.1,'#C9AE7C');FV(A.solid,.04,L-.04,D-.04+.002,.74,.84,'#B89B6A');/* 천 덮개 아래 단·위 띠(12/12 B1b 단계 4) */for(const u of [.14,L/2,L-.14]){const q=fr.W3(u,D-.19,0);H.cyl(q[0],q[2],.075,.845,.014,'#C9AE7C',{seg:7,blk:false,top:'#F4F1EA'});H.cyl(q[0],q[2],.03,.859,.025,u===L/2?'#C9806A':'#D9B84A',{seg:5,blk:false})}{const q=fr.W3(L-.08,.3,0);H.cyl(q[0],q[2],.025,.845,.08,OAK,{seg:5,blk:false,top:'#E9E4DA'});for(const d of [-.008,.008])H.cylA(A.fine,[q[0]+d,.92,q[2]],[q[0]+d,.98,q[2]],.002,3,'#E9DDC0')}
  for(const u of [.12,.3,L-.3,L-.12])FV(A.solid,u-.012,u+.012,D-.04+.003,.1,.74,'#E3DDD2');Q(A.solid,[[.04,D-.04,.84],[L-.04,D-.04,.84],[L-.02,D+.03,.62],[.02,D+.03,.62]],upN(fr,[[.04,D-.04,.84],[L-.04,D-.04,.84],[L-.02,D+.03,.62]]),'#F4F0E8');/* 천 덮개: 앞으로 늘어진 천 + 세로 주름 *//* 작은 접시 2·이쑤시개 통 */
  {const q=fr.W3(L/2,.1,0);H.obox(q[0],q[2],fr.ux,fr.uz,.22,.02,.845,.2,CH,{blk:false});fr.Q(A.solid,[[L/2-.1,.111,.87],[L/2+.1,.111,.87],[L/2+.1,.111,1.03],[L/2-.1,.111,1.03]],fr.NF,'#C9574A');fr.Q(A.solid,[[L/2-.08,.112,.9],[L/2+.08,.112,.9],[L/2+.08,.112,.96],[L/2-.08,.112,.96]],fr.NF,IV)}/* POP 판(빨간 띠 + 글줄) */
  pick(fr,L/2,D-.1,.84,1);H.mark('시식대',c[0],.9,c[2],fr.n[0],fr.n[1]);break}
 case 'hang':{// 12/12 ④ 통로 위 매단 안내판(POP): 차콜 판·색 띠·밝은 글줄(글자 대신 줄)·매단 줄 둘 — 바닥 안 막음
  const y=2.45,h=.32,col=spec.col||'#6E8F3E';P(0,L,D/2-.015,D/2+.015,y,h,CH,{top:CH,noEnds:1});for(const [vv,nf] of [[D/2+.016,fr.NF],[D/2-.016,fr.NB]]){fr.Q(A.solid,[[.03,vv,y+h-.09],[L-.03,vv,y+h-.09],[L-.03,vv,y+h-.03],[.03,vv,y+h-.03]],nf,col);for(const [a,b] of [[.12,.17],[.21,.24]])fr.Q(A.solid,[[.15,vv,y+a],[L*(b>.2?.55:.8),vv,y+a],[L*(b>.2?.55:.8),vv,y+b],[.15,vv,y+b]],nf,IV)}
  for(const u of [.1,L-.1]){const q=fr.W3(u,D/2,0);H.cylA(A.fine,[q[0],y+h,q[2]],[q[0],2.95,q[2]],.004,3,'#6A6A66')}break}
 case 'impulse':{// 12/12 본계정: 계산대 줄 사이 낮은 양면 진열대(껌·사탕·음료·건전지) — 줄 선(바닥 칠) 사이 0.76 m 띠에, 줄 서는 곳 폭은 그대로
  const h=1.3,m=D/2;P(0,L,.02,D-.02,0,.1,CH,{top:WH,noEnds:1});P(0,L,m-.02,m+.02,0,h,WH,{top:OAK,noEnds:1});for(const u of [0,L-.04])P(u,u+.04,0,D,0,h,OAK,{top:OAK});/* 받침·가운데 판·양 끝 오크 */
  for(let q=0;q<3;q++){const y=.14+q*.38;for(const sd of [0,1]){const v0=sd?m+.02:.02,v1=sd?D-.02:m-.02;fr.TOP(A.solid,.04,L-.04,v0,v1,y,WH);texF(fr,.05,L-.05,sd?D-.03:.03,y+.01,y+.33,[2,1,0][(q+sd)%3],sd?1:-1,q*7+sd*3+sd0i(seg))}}
  fr.TOP(A.solid,.04,L-.04,.02,D-.02,h-.12,WH);texT(fr,.05,L-.05,.03,D-.03,h-.11,10,sd0i(seg));/* 맨 위 = 위에서 보이는 상품 */for(const sd of [0,1]){const vv=sd?D-.015:.015,nf=sd?fr.NF:fr.NB;fr.Q(A.solid,[[.06,vv,1.12],[L-.06,vv,1.12],[L-.06,vv,1.15],[.06,vv,1.15]],nf,'#A6A6A2');const np=Math.max(3,Math.floor(L/.18));for(let i=0;i<np;i++){const u=.1+i*(L-.2)/(np-1)-.04;fr.Q(A.solid,[[u,vv+(sd?.004:-.004),.97],[u+.08,vv+(sd?.004:-.004),.97],[u+.08,vv+(sd?.004:-.004),1.11],[u,vv+(sd?.004:-.004),1.11]],nf,['#C9574A','#D9B84A','#6F8FA8','#5E8A6A'][(i+sd)%4])}for(let q=0;q<3;q++){const y=.14+q*.38;fr.Q(A.solid,[[.04,vv+(sd?.002:-.002),y-.03],[L-.04,vv+(sd?.002:-.002),y-.03],[L-.04,vv+(sd?.002:-.002),y],[.04,vv+(sd?.002:-.002),y]],nf,TAGW)}}/* 걸이 봉 + 걸린 껌·사탕 봉지 + 단 앞 가격표 띠 */
  H.mark('계산대옆진열대',c[0],.8,c[2],fr.n[0],fr.n[1]);break}
 case 'gift':{// 12/12 본계정: 선물 세트 단(과일·한우 선물 상자, 3단 오크 계단) — 마켓 북서 빈 자리
  const st=[[D-.02,.5],[D-.26,.78],[D-.5,1.02]];st.forEach(([v,y],q)=>{P(.02,L-.02,0,v,0,y,OAK,{top:'#B89878',noEnds:1});fr.FV(A.solid,.02,L-.02,v+.001,y-.04,y,'#8A6B50');const nb=Math.max(2,Math.floor((L-.1)/.34));for(let i=0;i<nb;i++){const u=.06+i*(L-.12)/nb,w=(L-.12)/nb-.04;P(u,u+w,v-.2,v-.04,y,.12,['#8A2E2A','#F4F1EA','#5B4636','#C9A04A'][(i+q)%4],{top:['#A8473C','#E9E4DA','#6E5440','#D9B84A'][(i+q)%4]});fr.TOP(A.solid,u+w*.45,u+w*.55,v-.2,v-.04,y+.121,'#C9AE7C')}});/* 계단(뒤가 높음) + 단 앞 끝 띠 + 상자·리본 띠 */
  for(const u of [0,L-.04])P(u,u+.04,0,D,0,1.02,'#8A6B50',{top:'#8A6B50'});pick(fr,L/2,D-.02,.5,1);H.mark('선물세트단',c[0],.8,c[2],fr.n[0],fr.n[1]);break}
 case 'island_low':{// 낮은 진열 탁자(전통식품·디저트, 12/12 B1b 단계 4): 오크 2단 계단(아래 단 양옆 + 위 단) · 단 끝 짙은 띠 · 가격표 · 디저트면 유리 돔 케이크
  const pal=spec.pal||JAR,ck=pal===CAKE,y1=.55,y2=.77,va=D*.28,vb=D*.72;P(0,L,0,D,0,y1,OAK,{top:'#B89878'});P(.06,L-.06,va,vb,y1,y2-y1,OAK,{top:'#B89878'});
  for(const [v,nf] of [[D+.002,fr.NF],[-.002,fr.NB]])fr.Q(A.solid,[[0,v,y1-.04],[L,v,y1-.04],[L,v,y1],[0,v,y1]],nf,'#8A6B50');
  const nb=Math.max(3,Math.round(L/.36));for(let i=0;i<nb;i++){const u=(i+.5)*L/nb;for(const [vv,s_] of [[D*.14,-1],[D*.86,1]]){const p=fr.W3(u,vv,0),cc=pal[(i+(s_>0?3:0))%pal.length];
    if(ck){H.cyl(p[0],p[2],.075,y1,.06,cc,{seg:6,blk:false,top:shade(cc,1.1)})}else{const hh=.1+(i%3)*.03;H.obox(p[0],p[2],fr.ux,fr.uz,.2,.14,y1,hh,cc,{blk:false,top:shade(cc,1.1)});const fv=vv+s_*.0705;fr.Q(A.solid,[[u-.1,fv,y1+hh*.35],[u+.1,fv,y1+hh*.35],[u+.1,fv,y1+hh*.62],[u-.1,fv,y1+hh*.62]],s_>0?fr.NF:fr.NB,LBL[i%4])}/* 상자 앞 상표 띠 */
    const tv=s_>0?D+.004:-.004;fr.Q(A.fine,[[u-.04,tv,y1-.035],[u+.04,tv,y1-.035],[u+.04,tv,y1-.005],[u-.04,tv,y1-.005]],s_>0?fr.NF:fr.NB,TAGW)}}/* 아래 단 상품 + 단 앞 가격표 */
  const n2=Math.max(2,Math.round(L/.55));for(let i=0;i<n2;i++){const u=(i+.5)*L/n2,p=fr.W3(u,D/2,0),cc=pal[(i*2+1)%pal.length];
   if(ck){H.cyl(p[0],p[2],.012,y2,.012,SS,{seg:5,blk:false});H.cyl(p[0],p[2],.11,y2+.012,.09,cc,{seg:8,blk:false,top:shade(cc,1.12)});H.cone(A.glassA,[p[0],y2+.012,p[2]],[p[0],y2+.2,p[2]],.13,.03,8,'#DDE6E6',false)}/* 받침·케이크·유리 돔 */
   else if(i===0||i===n2-1){H.cyl(p[0],p[2],.13,y2,.02,'#C8C8C4',{seg:8,blk:false,top:'#F4F1EA'});H.cyl(p[0],p[2],.1,y2+.02,.08,CAKE[(i+2)%CAKE.length],{seg:8,blk:false,top:shade(CAKE[(i+2)%CAKE.length],1.12)});H.cone(A.glassA,[p[0],y2+.02,p[2]],[p[0],y2+.22,p[2]],.125,.03,8,'#DDE6E6',false)}/* 양 끝 = 유리 돔 케이크 */
   else H.obox(p[0],p[2],fr.ux,fr.uz,.24,.16,y2,.14+(i%2)*.04,cc,{blk:false,top:shade(cc,1.1)})}
  H.mark('낮은진열대',c[0],.8,c[2],1,0);break}
 }}

// 매단 간판(S15): 1.2×0.25 m, 오크 판 + 아이보리 글자(양면), 매단 봉 2
function signAt(H,fr,u,v,y,t){const p=fr.W3(u,v,y);const w=Math.min(1.6,.5+t.replace(/ /g,'').length*.22);H.obox(p[0],p[2],fr.ux,fr.uz,w,.05,y-.13,.26,'#8A6B50',{blk:false,top:'#8A6B50'});
 for(const s of [-1,1]){const q=fr.W3(u+s*(w/2-.08),v,0);H.cylA(H.A.fine,[q[0],y+.13,q[2]],[q[0],y+1.2,q[2]],.008,3,'#A6A6A2')}
 for(const sd of [1,-1])H.LABELS.push({t,x:p[0]+fr.n[0]*.03*sd,z:p[2]+fr.n[1]*.03*sd,y,w:w-.12,kind:'wall',nx:fr.n[0]*sd,nz:fr.n[1]*sd,fg:IV,small:1});H.mark('매장간판',p[0],y,p[2],fr.n[0],fr.n[1])}
function sign(H,it,t){const fr=frame(H,it);signAt(H,fr,fr.L/2,it.island?fr.D/2:fr.D-.3,2.55,t)}

// ---------- 방 종류별 계획: wall = 벽 따라 차례(긴 자리부터), island = 가운데 섬 ----------
const PLAN={
 meat:{wall:[{t:'case',D:2.9,pal:MEAT,max:9},{t:'cooler',D:.95,pal:MEAT}]},
 fish:{wall:[{t:'case',D:2.9,pal:FISH,ice:1,max:9},{t:'cooler',D:.95,pal:FISH}]},
 deli:{wall:[{t:'case',D:2.9,pal:DELI,max:9},{t:'cooler',D:.95,pal:DELI}]},
 dessert:{wall:[{t:'case',D:2.9,pal:CAKE,max:8},{t:'shelf',D:.5,pal:CAKE,mk:'디저트선반'}],island:{t:'island_low',L:2.4,Lmin:1.6,D:1.0,pal:CAKE,n:4}},
 bakery:{wall:[{t:'case',D:2.9,pal:BREAD,max:8},{t:'shelf',D:.55,pal:BREAD,w:.3,lv:4,mk:'빵선반'}],island:{t:'table_bread',L:2.4,Lmin:1.6,D:1.1,n:6}},
 cafe:{wall:[{t:'cafe',D:2.9,max:8},{t:'shelf',D:.55,pal:BREAD,w:.3,lv:4,mk:'빵선반'}],island:{t:'table_bread',L:2.0,Lmin:1.6,D:1.0,n:3}},
 wine:{wall:[{t:'wine',D:.45},{t:'wine',D:.45},{t:'wine',D:.45}],island:{t:'wine_island',L:2.4,Lmin:1.6,D:1.0,n:4},repeat:1},
 pack:{wall:[{t:'cooler',D:.95,pal:DELI,max:8},{t:'shelf',D:.5,pal:JAR,mk:'전통식품선반'}],island:{t:'island_low',L:2.4,Lmin:1.6,D:1.0,pal:JAR,n:2}},
 trad:{wall:[{t:'case',D:2.9,pal:DELI,max:8},{t:'shelf',D:.5,pal:JAR,mk:'전통식품선반'}],island:{t:'island_low',L:2.4,Lmin:1.6,D:1.0,pal:JAR,n:3}},
 fresh:{wall:[{t:'cooler',D:.95,pal:COLD,max:8,gap:0},{t:'cooler',D:.95,pal:FRUIT,max:8},{t:'cooler',D:.95,pal:COLD,max:8}],island:{t:'produce',L:3.0,Lmin:1.8,D:1.4,n:12},repeat:1},
 grocery:{wall:[{t:'shelf',D:.6,max:8,mk:'벽선반'},{t:'cooler',D:.95,pal:COLD,max:8},{t:'shelf',D:.6,max:8}],island:{t:'gondola',L:5.0,Lmin:2.4,D:1.2,n:12},repeat:1,checkout:1},
 seat:{wall:[],island:{t:'tables',L:3.8,Lmin:1.9,D:3.7,n:40}},
 stalls:{wall:[{t:'stall',D:3.2,max:5.5,gap:.4}],island:{t:'tables',L:3.8,Lmin:1.9,D:3.7,n:16},repeat:1},
 prep:{wall:[{t:'prep',D:.8},{t:'prep',D:.8}],repeat:1},
};
// 푸드홀 가게 이름(S15) — 차례로
const STALLS=['한식','분식','일식','중식','양식','아시안','면 요리'];
const _draw=draw;draw=function(H,t,seg,spec,k){if(t==='stall'){H._st=(H._st||0);spec=Object.assign({},spec,{nm:STALLS[H._st%STALLS.length]});H._st++}return _draw(H,t,seg,spec,k)};
// ---------- 단계 5(12/12 B1b): 빈 가게 채우기 — 가게마다 다른 물건(디저트1 케이크 원탁·비스트로 / 디저트2 유리 진열탑·비스트로 / 베이커리2 스탠딩 테이블 / 베이커리1 공용 긴 탁자·빵 랙 / 와인 오크통·시음 카운터) ----------
const MARB='#E8E3DA',BRASS='#B89B6A';
function stoolHi(H,x,z,h,c,noRing){if(H.o)foot(H,'높은의자',[x,z],[1,0],.17,.17);H.cyl(x,z,.17,h-.05,.05,c,{seg:6,blk:false,top:shade(c,1.12)});H.cylA(H.A.solid,[x,0,z],[x,h-.05,z],.025,4,LEG);H.cone(H.A.fine,[x,h*.36,z],[x,h*.36+.014,z],.15,.15,5,BRASS,false);{const B=[];for(let i=0;i<5;i++){const t=i/5*Math.PI*2;B.push([x+Math.cos(t)*.17,.012,z+Math.sin(t)*.17])}for(let i=1;i<4;i++)H.face(H.A.solid,[B[0],B[i+1],B[i]],[0,1,0],'#3A3836')}}/* 발걸이 고리(황동) + 바닥 둥근 받침(5각 판) — 눈검사 12/12 *//* 높은 의자: 둥근 방석·기둥·발 고리(황동) */
function rtable(H,x,z,r,h,top,edge){H.cyl(x,z,r,h-.03,.03,edge,{seg:8,blk:false,top});H.cylA(H.A.solid,[x,0,z],[x,h-.03,z],.035,4,LEG);H.cyl(x,z,.2,0,.02,LEG,{seg:6,blk:false})}/* 둥근 탁자: 대리석 윗판(테)·기둥·바닥 원판 */
const _draw5=draw;draw=function(H,t,seg,spec,k){{const fr0=frame(H,seg);foot(H,t,fr0.W3(fr0.L/2,fr0.D/2,0).filter((_,i)=>i!==1),[fr0.ux,fr0.uz],fr0.L/2,fr0.D/2)}if(!/^(cakeTower|bistro|vitrine|standBar|breadRack|commTable|barrel|wineBar|wallBar|highTable)$/.test(t))return _draw5(H,t,seg,spec,k);
 const fr=frame(H,seg);fr.H=H;fr.stampAll();const A=H.A;const {L,D,P,FV,Q}=fr;const c=fr.W3(L/2,D/2,0),x=c[0],z=c[2];const sd=sd0i(seg);
 switch(t){
 case 'highTable':{// 높은 공용 탁자(광수 기본 각도에서 보이게 — 벽 붙은 바 대신 방 가운데, 팀장 12/12): 오크 윗판 0.6×L·높이 1.05·받침 기둥 2·황동 발 받침 봉 + 양쪽 높은 의자 0.6 m마다
  const vm=D/2;P(0,L,vm-.3,vm+.3,1.01,.04,'#8A6B50',{top:OAK});for(const u of [.35,L-.35]){P(u-.05,u+.05,vm-.05,vm+.05,0,1.01,'#3A3836',{noEnds:0,noTop:1});P(u-.04,u+.04,vm-.25,vm+.25,0,.03,'#3A3836')}
  {const a=fr.W3(.35,vm,.25),b=fr.W3(L-.35,vm,.25);H.cylA(A.fine,a,b,.014,4,BRASS)}
  {const ns=Math.max(1,Math.floor(L/.6+1e-6));for(const sg of [-1,1])for(let i=0;i<ns;i++){const p=fr.W3((i+.5)*L/ns,vm+sg*.58,0);stoolHi(H,p[0],p[2],.76,CHC[(i+sd+(sg>0?1:0))%CHC.length],1)}}
  for(const v of [vm-.24,vm+.24])P(.2,L-.2,v-.01,v+.01,.9,.11,'#6E5440',{noEnds:1,noTop:1});/* 윗판 아래 앞치마 판 */P(0,L,vm-.3,vm+.3,1.045,.008,'#C9AE8E',{noEnds:1,noTop:1});/* 윗판 밝은 모서리 띠 */
  {const q=fr.W3(L*.3,vm,0);H.cyl(q[0],q[2],.045,1.05,.09,'#F4F1EA',{seg:6,blk:false,top:'#6E4A3A'});const q2=fr.W3(L*.62,vm-.08,0);H.obox(q2[0],q2[2],fr.ux,fr.uz,.2,.14,1.05,.02,'#F4F1EA',{blk:false,noEnds:1});tent(fr,A.solid,L*.62-.07,L*.62+.07,vm-.08,1.07,.04,.045,'#B07A45',false);const q3=fr.W3(L/2,vm+.05,0);H.obox(q3[0],q3[2],fr.ux,fr.uz,.1,.06,1.05,.09,'#C8C8C4',{blk:false,noEnds:1,top:'#F4F1EA'})}/* 잔·빵 접시·냅킨 통 */H.mark('높은공용탁자',x,1.05,z,fr.n[0],fr.n[1]);break}
 case 'wallBar':{// 벽 쪽 바 좌석(광수 13:28 '앉을 수 있는 공간 최대'): 벽에 붙은 오크 선반(깊이 0.4·높이 1.05)·차콜 까치발·황동 발 받침 봉 + 높은 의자(0.6 m마다)
  P(0,L,0,.4,1.01,.04,'#8A6B50',{top:OAK});for(let u=.25;u<L-.1;u+=1.2)P(u-.02,u+.02,.03,.37,.72,.29,'#3A3836',{noEnds:1});{const a=fr.W3(.1,.3,.24),b=fr.W3(L-.1,.3,.24);H.cylA(A.fine,a,b,.012,4,BRASS)}
  {const ns=Math.max(1,Math.floor(L/.6+1e-6));for(let i=0;i<ns;i++){const p=fr.W3((i+.5)*L/ns,.68,0);stoolHi(H,p[0],p[2],.76,CHC[(i+sd)%CHC.length],1)}}
  FV(A.solid,0,L,.012,.85,1.2,'#B89878');FV(A.solid,0,L,.4+.002,1.0,1.05,'#6E5440');/* 벽 쪽 오크 등판(0.85~1.2)·선반 앞 짙은 띠 */
  {const ns=Math.max(1,Math.floor(L/.6+1e-6));for(let i=0;i<ns;i+=2){const p=fr.W3((i+.5)*L/ns,.22,0);H.cyl(p[0],p[2],.04,1.05,.08,'#F4F1EA',{seg:5,blk:false,top:'#6E4A3A'})}}/* 잔 */
  H.mark('벽쪽바좌석',x,1.0,z,fr.n[0],fr.n[1]);break}
 case 'bistro':{// 2인 비스트로(둥근 대리석 탁자 + 의자 2, 의자는 서로 마주 봄)
  rtable(H,x,z,.32,.74,MARB,'#C8C2B6');const cc=CHC[sd%CHC.length];for(const s of [-1,1])chair(H,x+fr.ux*s*.55,z+fr.uz*s*.55,-fr.ux*s,-fr.uz*s,cc);
  {const q=fr.W3(L/2+.08,D/2,0);H.cyl(q[0],q[2],.05,.74,.07,'#F4F1EA',{seg:6,blk:false,top:'#6E4A3A'})}/* 컵 하나 */
  H.mark('비스트로탁자',x,.75,z,fr.n[0],fr.n[1]);break}
 case 'cakeTower':{// 케이크 원탁: 오크 둥근 받침대 + 흰 대리석 윗판 + 3단 케이크 스탠드(가운데 황동 봉) + 맨 위 유리 돔 + 아래 단 조각 케이크
  H.cyl(x,z,.34,0,.06,'#5B4636',{seg:10,blk:false,top:'#6E5440'});H.cone(A.solid,[x,.06,z],[x,.76,z],.22,.14,8,'#5B4636',false);H.cyl(x,z,.55,.76,.05,'#C8C2B6',{seg:12,blk:false,top:MARB});H.cone(A.fine,[x,.758,z],[x,.762,z],.555,.555,12,BRASS,false);/* 월넛 받침·기둥 + 흰 대리석 둥근 윗판(황동 테) */
  H.cylA(A.fine,[x,.81,z],[x,1.42,z],.012,4,BRASS);
  const T=[[.3,.83],[.22,1.05],[.14,1.25]];for(let i=0;i<3;i++){const [r,y]=T[i];H.cyl(x,z,r,y,.012,'#F4F1EA',{seg:6,blk:false});const n=[5,4,0][i];for(let j=0;j<n;j++){const a=j/n*Math.PI*2+i,rr=r*.66,p=[x+Math.cos(a)*rr,z+Math.sin(a)*rr];const cc=CAKE[(j+i*2+sd)%CAKE.length];H.obox(p[0],p[1],-Math.sin(a),Math.cos(a),.08,.08,y+.012,.055,cc,{blk:false,noEnds:1,top:shade(cc,1.12)})}}
  H.cyl(x,z,.1,1.262,.09,'#F4F1EA',{seg:8,blk:false,top:'#C9806A'});H.cone(A.glassA,[x,1.262,z],[x,1.45,z],.13,.04,8,'#DDE6E6',false);/* 맨 위 홀 케이크 + 유리 돔 */
  for(let j=0;j<6;j++){const a=j/6*Math.PI*2+.3;const p=[x+Math.cos(a)*.4,z+Math.sin(a)*.4];H.obox(p[0],p[1],-Math.sin(a),Math.cos(a),.07,.09,.81,.06,CAKE[(j+sd)%CAKE.length],{blk:false,noEnds:1,top:shade(CAKE[(j+sd)%CAKE.length],1.1)})}/* 둘레 조각 케이크 */
  {const p=fr.W3(L/2,D/2+.53,0);fr.Q(A.solid,[[L/2-.1,D/2+.505,.7],[L/2+.1,D/2+.505,.7],[L/2+.1,D/2+.505,.77],[L/2-.1,D/2+.505,.77]],fr.NF,TAGW)}/* 가격표 */
  H.mark('케이크원탁',x,1.0,z,fr.n[0],fr.n[1]);break}
 case 'vitrine':{// 유리 진열탑(둥근): 오크 받침·유리 원통·선반 2단(케이크)·차콜 뚜껑(아래 빛 줄)
  H.cyl(x,z,.36,0,.55,OAK,{seg:8,blk:false,top:'#B89878'});
  H.cone(A.glassA,[x,.55,z],[x,1.75,z],.34,.34,8,'#DDE6E6',false);
  for(const y of [.85,1.25]){H.cyl(x,z,.3,y,.012,'#F4F1EA',{seg:8,blk:false});for(let j=0;j<3;j++){const a=j/3*Math.PI*2+y*3,cc=CAKE[(j+(y>1?3:0)+sd)%CAKE.length];H.obox(x+Math.cos(a)*.15,z+Math.sin(a)*.15,-Math.sin(a),Math.cos(a),.11,.11,y+.012,.07,cc,{blk:false,noEnds:1,top:shade(cc,1.12)})}}
  H.cyl(x,z,.37,1.75,.05,BRASS,{seg:8,blk:false,top:'#C9AE7C'});for(let j=0;j<4;j++){const a=j/4*Math.PI*2+.4;H.cylA(A.fine,[x+Math.cos(a)*.345,.55,z+Math.sin(a)*.345],[x+Math.cos(a)*.345,1.75,z+Math.sin(a)*.345],.014,4,BRASS)}for(const y of [.55,1.7])H.cone(A.fine,[x,y,z],[x,y+.05,z],.35,.35,8,BRASS,false);/* 황동 기둥 굵게 + 유리 위·아래 황동 테 *//* 샴페인 금속 얇은 뚜껑 + 유리 모서리 황동 기둥 4 */H.face(A.glow,[[x-.12,1.748,z-.12],[x+.12,1.748,z-.12],[x+.12,1.748,z+.12],[x-.12,1.748,z+.12]],[0,-1,0],LIT);
  H.mark('유리진열탑',x,1.1,z,fr.n[0],fr.n[1]);break}
 case 'standBar':{// 스탠딩 테이블(높이 1.05) + 높은 의자 2
  rtable(H,x,z,.36,1.05,MARB,'#C8C2B6');for(const s of [-1,1]){const q=fr.W3(L/2+s*.62,D/2,0);stoolHi(H,q[0],q[2],.76,'#5B4636')}
  {const q=fr.W3(L/2-.1,D/2+.05,0);H.cyl(q[0],q[2],.045,1.05,.09,'#F4F1EA',{seg:6,blk:false,top:'#6E4A3A'});const q2=fr.W3(L/2+.14,D/2-.06,0);H.obox(q2[0],q2[2],fr.ux,fr.uz,.16,.12,1.05,.035,'#C99A5E',{blk:false,top:'#D8B07A'})}/* 커피잔·빵 접시 */
  H.cone(A.fine,[x,1.018,z],[x,1.024,z],.362,.362,8,BRASS,false);H.cone(A.solid,[x,0,z],[x,.06,z],.24,.2,8,'#3A3836',false);/* 윗판 황동 테·바닥 받침 테 */
  H.mark('스탠딩테이블',x,1.05,z,fr.n[0],fr.n[1]);break}
 case 'breadRack':{// 빵 랙(바퀴 달린 철제 단): 기둥 4·쟁반 5단·쟁반마다 빵 덩이·바퀴
  const u0=.04,u1=L-.04,v0=.04,v1=D-.04;for(const [u,v] of [[u0,v0],[u1,v0],[u0,v1],[u1,v1]]){const p=fr.W3(u,v,0);H.cylA(A.fine,[p[0],.08,p[2]],[p[0],1.75,p[2]],.012,4,SS);caster(p[0],p[2],.08)}
  for(let i=0;i<5;i++){const y=.3+i*.32;P(u0,u1,v0,v1,y,.025,'#9C9C97',{noEnds:1,top:'#C8C8C4'});const nb=2;for(let j=0;j<nb;j++){const a=u0+.06+j*(u1-u0-.12)/nb;tent(fr,A.solid,a+.03,a+(u1-u0-.12)/nb-.03,D/2,y+.025,.1,.07,BREAD[(i+j+sd)%BREAD.length],false)}}
  P(u0,u1,v0,v1,1.75,.02,SS,{noEnds:1});H.mark('빵랙',x,1.0,z,fr.n[0],fr.n[1]);break}
 case 'commTable':{// 공용 긴 탁자(오크 2.4×0.9, 받침 다리 2) + 의자 6 + 빵 바구니
  const LL=L,tw=.9,vm=D/2;P(0,LL,vm-tw/2,vm+tw/2,.71,.05,'#8A6B50',{top:OAK});for(const u of [.3,LL-.3])P(u-.04,u+.04,vm-.35,vm+.35,0,.71,'#5B4636',{top:'#5B4636'});P(.3,LL-.3,vm-.03,vm+.03,.18,.06,'#5B4636',{noEnds:1});
  const cc=CHC[(sd+1)%CHC.length];for(const s of [-1,1])for(const u of [.45,LL/2,LL-.45]){const p=fr.W3(u,vm+s*(tw/2+.22),0);chair(H,p[0],p[2],-fr.n[0]*s,-fr.n[1]*s,cc)}
  basket(fr,A.solid,LL/2-.22,LL/2+.22,vm-.15,vm+.15,.76,.08);for(let j=0;j<3;j++)tent(fr,A.solid,LL/2-.18+j*.12,LL/2-.08+j*.12,vm,.8,.05,.06,BREAD[(j+sd)%BREAD.length],false);
  H.mark('공용긴탁자',x,.75,z,fr.n[0],fr.n[1]);break}
 case 'barrel':{// 와인 오크통 탁자: 통(배 불룩 — 위·아래 좁게) + 쇠 테 2 + 윗면 병 3·잔 2
  H.cone(A.solid,[x,0,z],[x,.48,z],.27,.31,8,'#7A5236',false);H.cone(A.solid,[x,.48,z],[x,.95,z],.31,.27,8,'#7A5236',false);H.cyl(x,z,.27,.95,.005,'#8A6040',{seg:8,blk:false,top:'#9A7048'});
  for(const [y,r] of [[.12,.285],[.8,.29]])H.cone(A.fine,[x,y,z],[x,y+.04,z],r,r,8,'#3A3836',false);
  const BT=['#3E2A2A','#2F3A2A','#5A2A2A'];for(let j=0;j<3;j++){const a=j/3*Math.PI*2+sd;const bx=x+Math.cos(a)*.13,bz=z+Math.sin(a)*.13;H.cylA(A.solid,[bx,.955,bz],[bx,1.2,bz],.037,5,BT[j]);H.cylA(A.fine,[bx,1.2,bz],[bx,1.3,bz],.013,4,BT[j])}
  H.mark('와인오크통',x,.95,z,fr.n[0],fr.n[1]);break}
 case 'wineBar':{// 시음 카운터: 벽 쪽 오크 카운터(대리석 윗판·짙은 앞판 홈 줄) + 높은 의자 + 잔·병·디캔터
  const vb=.05,vf=.5;P(0,L,vb,vf,0,1.02,'#5B4636',{top:MARB});P(0,L,vf-.02,vf+.03,1.0,.04,'#C8C2B6',{noEnds:1,top:MARB});
  for(let u=.15;u<L-.1;u+=.15)FV(A.solid,u,u+.02,vf+.002,.12,.96,'#4A3A2C');FV(A.solid,0,L,vf+.003,0,.1,CH);/* 앞판 세로 홈·걸레받이 */
  const ns=Math.max(2,Math.floor(L/.62));for(let i=0;i<ns;i++){const u=(i+.5)*L/ns;const p=fr.W3(u,vf+.42,0);stoolHi(H,p[0],p[2],.74,'#3A3836');
   const g=fr.W3(u,vf-.12,0);H.cylA(A.fine,[g[0],1.04,g[2]],[g[0],1.1,g[2]],.004,3,'#DDE6E6');H.cone(A.glassA,[g[0],1.1,g[2]],[g[0],1.17,g[2]],.02,.035,6,'#DDE6E6',false)}
  {const p=fr.W3(L*.5,.2,0);H.cylA(A.solid,[p[0],1.04,p[2]],[p[0],1.3,p[2]],.037,5,'#3E2A2A');H.cylA(A.fine,[p[0],1.3,p[2]],[p[0],1.4,p[2]],.013,4,'#3E2A2A');const q=fr.W3(L*.8,.22,0);H.cone(A.glassA,[q[0],1.04,q[2]],[q[0],1.2,q[2]],.09,.025,6,'#DDE6E6',false)}/* 병·디캔터 */
  {const BT=['#3E2A2A','#2F3A2A','#5A2A2A','#6E2A30'];for(let j=0;j<4;j++){const p=fr.W3(L*.12+j*.09,.16,0);H.cylA(A.solid,[p[0],1.04,p[2]],[p[0],1.27,p[2]],.034,5,BT[j]);H.cylA(A.fine,[p[0],1.27,p[2]],[p[0],1.36,p[2]],.012,4,BT[j])}const ib=fr.W3(L*.92,.22,0);H.cone(A.solid,[ib[0],1.04,ib[2]],[ib[0],1.22,ib[2]],.08,.1,8,'#C8C8C4',false)}/* 시음 병 4·얼음 통 */
  P(.04,L-.04,.08,.12,1.02,.02,'#B89B6A',{noEnds:1});/* 윗판 뒤 황동 띠 */
  H.mark('시음카운터',x,1.0,z,fr.n[0],fr.n[1]);break}
 }};

// 마켓(가공) 계산대: 문이 가장 많은 변 쪽 안에 한 줄(계산대 1.6×0.7, 사이 1.2)
function checkouts(H,M,P){const {o}=H;const ds=M.ds;if(!ds.length)return;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const pg of o.r.p)for(const p of pg[0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
 const cnt={n:0,s:0,e:0,w:0};for(const d of ds){const dd={n:Math.abs(d.p[1]-z0),s:Math.abs(d.p[1]-z1),w:Math.abs(d.p[0]-x0),e:Math.abs(d.p[0]-x1)};const m=Object.entries(dd).sort((a,b)=>a[1]-b[1])[0][0];cnt[m]++}
 const side=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0];const ax=side==='n'||side==='s'?'x':'z';const L=1.6,D=.7,gap=1.2;
 // 변에서 3.4 m 안쪽에 줄
 const off=3.4;const v=side==='n'?z0+off:side==='s'?z1-off-D:side==='w'?x0+off:x1-off-D;const U0=ax==='x'?x0:z0,U1=ax==='x'?x1:z1;
 const nrm=side==='n'?[0,-1]:side==='s'?[0,1]:side==='w'?[-1,0]:[1,0];/* 손님(나가는 쪽)을 봄 */let n=0;
 for(let u=U0+2;u+L<=U1-2&&n<6;u+=.2){const r=ax==='x'?[u,v,u+L,v+D]:[v,u,v+D,u+L];if(!bodyOK(M,r))continue;const g=ax==='x'?[u-gap,v-1.0,u+L+gap,v+D+1.0]:[v-1.0,u-gap,v+D+1.0,u+L+gap];if(!aisleOK(M,g))continue;
  fill(M,r,M.OB);fill(M,g,M.OA);const seg={r,ax,L,D,n:[-nrm[0],-nrm[1]]};P.items.push(seg);draw(H,'checkout',seg,{},'grocery');n++;u+=L+gap-.2}
 if(n){const it=P.items[P.items.length-1];const fr=frame(H,it);signAt(H,fr,fr.L/2,fr.D/2,2.55,'계산대')}}

// ---------- 배치표대로 놓기(docs/dept/조사/B1_식품관_배치.md 2-2 — 승인 평면 바꿈 ①~④ 반영: 02 손질실·12 포장 판매는 서로 거울, 정육 대면 1은 비상구 앞 비움, 카트 보관대 2) ----------
// 칸 id → [물건, 가운데 x, z, 길이, 깊이, 긴 쪽 각도°(+x에서 +z 쪽), 손님 보는 쪽, 색 묶음]
const TAB={"B1-02":[["prep",268.35,-48.55,2.4,0.8,90,"서","GOODS"],["prep",268.35,-50.85,1.8,0.8,90,"서","GOODS"]],"B1-03":[["case",269.5,-35.65,5.3,2.9,270,"동","FISH"]],"B1-05":[["case",267.32,-4.3,3.66,2.9,0,"남","BREAD"],["shelf",264.9,-1.71,1.8,0.55,85,"동","BREAD"],["shelf",265.34,0.88,2.4,0.55,76,"동","BREAD"],["shelf",265.98,3.4,2.4,0.55,76,"동","BREAD"],["shelf",267.12,7.02,2.4,0.55,66,"북동","BREAD"],["shelf",268.17,9.4,2.4,0.55,66,"북동","BREAD"],["shelf",269.5,11.8,2.4,0.55,55,"북동","BREAD"],["shelf",271.0,13.93,2.4,0.55,55,"북동","BREAD"],["shelf",272.49,16.06,2.4,0.55,55,"북동","BREAD"],["table_bread",269.12,-0.33,2.4,1.1,0,"사방","BREAD"],["table_bread",269.72,2.67,2.4,1.1,0,"사방","BREAD"],["table_bread",271.22,5.67,2.4,1.1,0,"사방","BREAD"],["table_bread",272.72,8.67,2.4,1.1,0,"사방","BREAD"]],"B1-06":[["case",275.65,17.99,2.44,2.9,44,"북동","CAKE"],["case",277.56,19.82,2.44,2.9,44,"북동","CAKE"],["case",279.79,21.66,2.44,2.9,34,"북동","CAKE"],["shelf",286.25,25.05,2.4,0.6,90,"서","CAKE"],["shelf",286.25,23.05,1.2,0.6,90,"서","CAKE"]],"B1-07":[["case",296.97,27.9,2.44,2.9,0,"북","CAKE"],["case",299.61,27.9,2.44,2.9,0,"북","CAKE"],["case",301.94,27.9,1.83,2.9,0,"북","CAKE"],["island_low",299.51,22.16,2.4,1.0,0,"사방","GOODS"]],"B1-08":[["case",307.19,27.43,2.44,2.9,169,"북","BREAD"],["case",311.24,26.3,3.66,2.9,159,"북","BREAD"],["case",316.11,24.16,3.66,2.9,151,"북서","BREAD"],["case",320.46,21.32,3.66,2.9,139,"북서","BREAD"],["shelf",314.06,26.48,1.2,0.55,159,"북","BREAD"],["shelf",323.62,20.1,2.4,0.55,139,"북서","BREAD"],["shelf",325.34,18.58,1.8,0.55,139,"북서","BREAD"]],"B1-09":[["wine",327.24,16.64,2.0,0.45,127,"북서","GOODS"],["wine",328.57,14.89,2.0,0.45,127,"북서","GOODS"],["wine",330.42,12.16,2.0,0.45,118,"북서","GOODS"],["wine",331.45,10.22,2.0,0.45,118,"북서","GOODS"],["wine",332.85,7.26,2.0,0.45,110,"서","GOODS"],["wine",333.6,5.19,2.0,0.45,110,"서","GOODS"],["wine",334.48,2.1,2.0,0.45,97,"서","GOODS"],["wine",334.76,-0.08,2.0,0.45,97,"서","GOODS"],["wine",335.05,-2.26,2.0,0.45,97,"서","GOODS"],["wine",335.33,-4.45,2.0,0.45,97,"서","GOODS"],["wine",326.15,-5.53,1.0,0.45,0,"남","JAR"],["wine",331.85,-5.53,2.0,0.45,0,"남","JAR"],["wine",333.55,-5.53,1.0,0.45,0,"남","JAR"],["wine_island",328.66,-2.78,2.4,1.0,0,"사방","GOODS"],["wine_island",328.36,0.12,2.4,1.0,0,"사방","GOODS"],["wine_island",327.76,3.02,2.4,1.0,0,"사방","GOODS"],["wine_island",326.86,5.92,2.4,1.0,0,"사방","GOODS"],["wine_island",325.36,8.82,2.4,1.0,0,"사방","GOODS"],["wine_island",325.66,11.72,2.4,1.0,0,"사방","GOODS"]],"B1-11":[["case",330.3,-34.37,2.44,2.9,90,"서","JAR"],["case",330.3,-36.7,1.83,2.9,90,"서","JAR"],["shelf",326.6,-40.49,2.4,0.6,174,"남","JAR"]],"B1-12":[["cooler",331.7,-47.4,2.5,0.9,90,"동","DELI"],["cooler",331.7,-50.1,2.5,0.9,90,"동","DELI"]],"B1-14":[["tables",283.1,-9.6,3.8,1.85,0,"사방","GOODS"],["tables",294.5,-9.6,3.8,1.85,0,"사방","GOODS"],["tables",283.1,-5.85,3.8,1.85,0,"사방","GOODS"],["tables",288.8,-5.85,3.8,1.85,0,"사방","GOODS"],["tables",294.5,-5.85,3.8,1.85,0,"사방","GOODS"],["tables",283.1,-2.1,3.8,1.85,0,"사방","GOODS"],["tables",288.8,-2.1,3.8,1.85,0,"사방","GOODS"],["tables",294.5,-2.1,3.8,1.85,0,"사방","GOODS"],["tables",288.8,1.65,3.8,1.85,0,"사방","GOODS"],["tables",294.5,1.65,3.8,1.85,0,"사방","GOODS"],["tables",288.8,5.4,3.8,1.85,0,"사방","GOODS"],["tables",294.5,5.4,3.8,1.85,0,"사방","GOODS"],["tables",294.5,9.15,3.8,1.85,0,"사방","GOODS"]],"B1-15":[["stall",305.8,-10.15,3.4,3.2,0,"남","GOODS"],["stall",309.6,-10.15,3.4,3.2,0,"남","GOODS"],["stall",318.15,-8.0,3.8,3.2,90,"서","GOODS"],["stall",318.15,-3.8,3.8,3.2,90,"서","GOODS"],["stall",303.85,-7.9,4.0,3.2,90,"동","GOODS"],["stall",303.85,-3.5,4.0,3.2,90,"동","GOODS"],["tables",309.32,-5.65,3.8,1.85,0,"사방","GOODS"],["tables",309.32,-1.9,3.8,1.85,0,"사방","GOODS"],["tables",306.02,1.85,3.8,1.85,0,"사방","GOODS"],["tables",311.72,1.85,3.8,1.85,0,"사방","GOODS"],["tables",306.02,5.6,3.8,1.85,0,"사방","GOODS"],["tables",305.42,9.35,3.8,1.85,0,"사방","GOODS"],["tables",316.47,2.75,1.9,1.85,0,"사방","GOODS"]],"B1-16":[["cooler",280.7,-38.7,1.88,0.9,90,"동","COLD"],["cooler",297.3,-38.0,2.5,0.9,90,"서","FRUIT"],["chest",284.71,-36.9,2.4,0.85,0,"사방","MEAT"],["chest",288.97,-36.9,2.4,0.85,0,"사방","MEAT"],["chest",293.23,-36.9,2.4,0.85,0,"사방","MEAT"],["case",288.0,-40.95,2.44,2.9,174,"남","MEAT"],["case",293.15,-41.78,3.66,2.9,174,"남","MEAT"],["cooler",280.7,-19.4,2.5,0.9,90,"동","COLD"],["cooler",280.7,-22.1,2.5,0.9,90,"동","COLD"],["cooler",280.7,-24.8,2.5,0.9,90,"동","COLD"],["cooler",280.7,-27.19,1.88,0.9,90,"동","COLD"],["cooler",280.7,-33.77,2.5,0.9,90,"동","COLD"],["cooler",280.7,-36.47,2.5,0.9,90,"동","COLD"],["cooler",297.3,-19.4,2.5,0.9,90,"서","FRUIT"],["cooler",297.3,-22.1,2.5,0.9,90,"서","FRUIT"],["cooler",297.3,-24.8,2.5,0.9,90,"서","FRUIT"],["cooler",297.3,-26.88,1.25,0.9,90,"서","FRUIT"],["cooler",297.3,-33.35,2.5,0.9,90,"서","FRUIT"],["cooler",297.3,-35.74,1.88,0.9,90,"서","FRUIT"],["corral",287.5,-16.55,3.0,0.95,0,"북","GOODS"],["produce",284.01,-20.6,3.0,1.4,90,"사방","FRUIT"],["produce",285.41,-20.6,3.0,1.4,90,"사방","FRUIT"],["produce",288.97,-20.6,3.0,1.4,90,"사방","FRUIT"],["produce",292.53,-20.6,3.0,1.4,90,"사방","FRUIT"],["produce",293.93,-20.6,3.0,1.4,90,"사방","FRUIT"],["produce",284.01,-25.4,3.0,1.4,90,"사방","FRUIT"],["produce",285.41,-25.4,3.0,1.4,90,"사방","FRUIT"],["produce",288.97,-25.4,3.0,1.4,90,"사방","FRUIT"],["produce",292.53,-25.4,3.0,1.4,90,"사방","FRUIT"],["produce",293.93,-25.4,3.0,1.4,90,"사방","FRUIT"],["produce",284.01,-29.35,2.6,1.2,90,"사방","FRUIT"],["produce",285.41,-29.35,2.6,1.2,90,"사방","FRUIT"],["produce",288.97,-29.35,2.6,1.2,90,"사방","FRUIT"],["produce",292.53,-29.35,2.6,1.2,90,"사방","FRUIT"],["produce",293.93,-29.35,2.6,1.2,90,"사방","FRUIT"],["chest",284.11,-33.05,2.5,1.2,90,"사방","MEAT"],["chest",285.31,-33.05,2.5,1.2,90,"사방","MEAT"],["chest",288.97,-33.05,2.5,1.2,90,"사방","MEAT"],["chest",292.63,-33.05,2.5,1.2,90,"사방","MEAT"],["chest",293.83,-33.05,2.5,1.2,90,"사방","MEAT"],["cooler",296.4,-43.39,2.4,0.9,-3,"남","COLD"],["bin",284.71,-27.475,2.8,0.85,0,"사방","FRUIT"],["bin",288.97,-27.475,1.4,0.85,0,"사방","FRUIT"],["bin",293.23,-27.475,2.8,0.85,0,"사방","FRUIT"],["bin",284.71,-31.225,2.8,0.85,0,"사방","FRUIT"],["bin",288.97,-31.225,1.4,0.85,0,"사방","FRUIT"],["bin",293.23,-31.225,2.8,0.85,0,"사방","FRUIT"],["tasting",285.6,-39.9,0.6,0.6,0,"북","GOODS"],["hang",282.23,-25.4,1.2,0.1,0,"북","FRUIT"],["hang",287.19,-25.4,1.2,0.1,0,"북","FRUIT"],["hang",290.75,-25.4,1.2,0.1,0,"북","FRUIT"],["hang",295.74,-25.4,1.2,0.1,0,"북","FRUIT"],["chest",286.84,-36.9,1.6,0.85,0,"사방","MEAT"],["chest",291.1,-36.9,1.6,0.85,0,"사방","MEAT"],["shelf",292.9,-16.38,7.0,0.6,0,"북","GOODS"],["gift",283.1,-39.6,1.3,0.75,0,"남","GOODS"]],"B1-17":[["cooler",302.7,-36.0,2.5,0.9,90,"동","DELI"],["cooler",302.7,-38.15,1.25,0.9,90,"동","DELI"],["freezer",319.25,-38.15,1.25,1.0,90,"서","COLD"],["checkout",304.6,-20.25,1.6,0.7,0,"북","GOODS"],["checkout",307.2,-20.25,1.6,0.7,0,"북","GOODS"],["checkout",309.8,-20.25,1.6,0.7,0,"북","GOODS"],["checkout",312.4,-20.25,1.6,0.7,0,"북","GOODS"],["checkout",315.0,-20.25,1.6,0.7,0,"북","GOODS"],["checkout",317.6,-20.25,1.6,0.7,0,"북","GOODS"],["freezer",319.25,-18.77,1.25,1.0,90,"서","COLD"],["freezer",319.25,-22.05,2.5,1.0,90,"서","COLD"],["freezer",319.25,-24.75,2.5,1.0,90,"서","COLD"],["freezer",319.25,-26.82,1.25,1.0,90,"서","COLD"],["freezer",319.25,-33.5,2.5,1.0,90,"서","COLD"],["freezer",319.25,-36.2,2.5,1.0,90,"서","COLD"],["cooler",302.7,-25.0,2.5,0.9,90,"동","DELI"],["cooler",302.7,-27.08,1.25,0.9,90,"동","DELI"],["cooler",302.7,-33.35,2.5,0.9,90,"동","DELI"],["cooler",302.7,-40.25,2.5,0.9,90,"동","DELI"],["shelf",305.28,-43.11,2.4,0.6,6,"남","JAR"],["shelf",307.56,-42.88,1.8,0.6,6,"남","JAR"],["gondola",305.91,-28.7,5.4,1.2,90,"사방","GOODS"],["gondola",305.91,-36.725,5.85,1.2,90,"사방","GOODS"],["gondola",309.27,-28.7,5.4,1.2,90,"사방","GOODS"],["gondola",309.27,-36.725,5.85,1.2,90,"사방","GOODS"],["gondola",312.63,-28.7,5.4,1.2,90,"사방","GOODS"],["gondola",312.63,-36.725,5.85,1.2,90,"사방","GOODS"],["gondola",315.99,-28.7,5.4,1.2,90,"사방","GOODS"],["gondola",315.99,-36.725,5.85,1.2,90,"사방","GOODS"],["corral",311.0,-16.55,3.0,0.95,0,"북","GOODS"],["endcap",305.91,-25.77,1.2,0.45,0,"남","GOODS"],["endcap",305.91,-39.88,1.2,0.45,0,"북","GOODS"],["endcap",309.27,-25.77,1.2,0.45,0,"남","GOODS"],["endcap",309.27,-39.88,1.2,0.45,0,"북","GOODS"],["endcap",312.63,-25.77,1.2,0.45,0,"남","GOODS"],["endcap",312.63,-39.88,1.2,0.45,0,"북","GOODS"],["endcap",315.99,-25.77,1.2,0.45,0,"남","GOODS"],["endcap",315.99,-39.88,1.2,0.45,0,"북","GOODS"],["shelf",310.15,-43.0,2.4,0.6,6,"남","GOODS"],["shelf",312.75,-42.7,2.4,0.6,8,"남","GOODS"],["hang",304.23,-28.7,1.2,0.1,0,"북","GOODS"],["hang",307.59,-28.7,1.2,0.1,0,"북","GOODS"],["hang",310.95,-28.7,1.2,0.1,0,"북","GOODS"],["hang",314.31,-28.7,1.2,0.1,0,"북","GOODS"],["hang",317.67,-28.7,1.2,0.1,0,"북","GOODS"],["hang",304.23,-36.5,1.2,0.1,0,"북","COLD"],["hang",307.59,-36.5,1.2,0.1,0,"북","COLD"],["hang",310.95,-36.5,1.2,0.1,0,"북","COLD"],["hang",314.31,-36.5,1.2,0.1,0,"북","COLD"],["hang",317.67,-36.5,1.2,0.1,0,"북","COLD"],["freezer",319.25,-31.0,2.5,1.0,90,"서","COLD"],["freezer",319.25,-28.6,2.3,1.0,90,"서","COLD"],["impulse",305.9,-22.0,2.0,0.38,90,"사방","GOODS"],["impulse",308.5,-22.0,2.0,0.38,90,"사방","GOODS"],["impulse",311.1,-22.0,2.0,0.38,90,"사방","GOODS"],["impulse",313.7,-22.0,2.0,0.38,90,"사방","GOODS"],["impulse",316.3,-22.0,2.0,0.38,90,"사방","GOODS"]]};
const PALS={MEAT,FISH,CAKE,BREAD,JAR,DELI,FRUIT,COLD,GOODS};
/* 단계 5(12/12 B1b): 빈 가게 채우기 — 눈검사 빈 곳(디저트1 41.6·디저트2 20.2·베이커리2 20.1·베이커리1 97.6·와인 83.3 ㎡), 문 앞·통로 1.8 m는 비움 */
for(const [id,rows] of Object.entries({
 'B1-05':[]/* 가게 앞 혼자 선 높은 탁자 2 뺌 — 가게 앞 식탁 한 줄(ringSeats)로(광수 12/13 ③④) */,
 'B1-06':[['wallBar',278.63,13.96,5.0,.95,138.7,'남동','CAKE']]/* 길 가운데 혼자 선 케이크 원탁·의자 1개 탁자 뺌(광수 12/13 ④ '이건 뭐고') */,
 'B1-07':[['wallBar',296.47,22.97,3.6,.95,98,'동','CAKE']]/* 가게 앞 혼자 선 원통 케이크 진열대 2 뺌(팀장 12/13 — 광수 ④ '이건 뭐고' 같은 종류) */,
 'B1-08':[]/* 에스컬 앞 혼자 선 높은 탁자 뺌(광수 12/13 00:23 '중간중간에 테이블이 왜 있고') */,
 'B1-09':[['wineBar',328.75,-5.47,1.4,.95,0,'북','GOODS']]/* 시음 카운터 = 남쪽 벽에 붙여 곧게(광수 12/13 ⑬ '비스듬한 카운터') · 혼자 선 오크통 2 뺌 */}))if(TAB[id])TAB[id].push(...rows);
/* EV·계단 사이 구석(디저트 1 서쪽 좁은 칸 x 284.2~286.8) 벽 진열 2개 뺌 — 앞 가게(푸드홀 끝 칸)와 함께 손님이 설 자리 없음(광수 12/13 10:26 ②) */TAB['B1-06']=TAB['B1-06'].filter(r=>!(r[0]==='shelf'&&r[1]>284&&r[1]<287&&r[2]>22&&r[2]<26.5));
/* 와인·주류 규칙 배치(광수 12/13 ⑬ '규칙적으로 해라'): 가게 곡선(가운데 300,−6 — 벽 진열장 반지름 35.3과 같은 원) 따라 — 진열 섬 = 반지름 31 m 한 줄(같은 간격·곡선 방향), 시음 2인 탁자 = 복도 쪽 반지름 28 m 한 띠(같은 간격, 반지름 방향). 진열 섬 ↔ 벽 진열장 3.3 m·진열 섬 ↔ 시음 띠 1.75 m 길 */
{const C=[299.97,-5.97],P=(r,a)=>[C[0]+r*Math.cos(a*Math.PI/180),C[1]+r*Math.sin(a*Math.PI/180)];const T9=TAB['B1-09'].filter(r=>r[0]!=='wine_island');
 for(let i=0;i<5;i++){const a=7+i*7.6,p=P(31.0,a);T9.push(['wine_island',+p[0].toFixed(2),+p[1].toFixed(2),2.4,1.0,+(a+90).toFixed(1),'사방','GOODS'])}
 for(let i=0;i<8;i++){const a=9.5+i*4.1,p=P(28.0,a);T9.push(['bistro',+p[0].toFixed(2),+p[1].toFixed(2),1.5,.7,+a.toFixed(1),'사방','GOODS'])}
 TAB['B1-09']=T9}
/* 13일 ㉓ 마켓 카트·장바구니 자리(광수 06:09 '백화점 인원수에 맞게 카트를 늘려') — 출입구가 바뀌면 이 표만 고침. 수 근거 docs/dept/조사/B1_카트수.md.
   마켓 3안(광수 06:34): 입구(x 280.4~283.3) 안쪽 = 꺼내는 곳(바구니 탑 2 + 카트 26대), 계산 뒤 출구 사이 = 돌려놓는 곳(바구니 탑 4 + 카트 12·8대). 북쪽 유리 난간(z -16.3) 안으로 0.2 m 띄움 */
/* 광수 12/13 10:07 ④ '바구니 더미가 카트 빼는 길을 막음': 카트는 빨간 손잡이 끝(줄의 서쪽 끝)에서 뺌 → 바구니 탑은 반대(동쪽) 끝·옆 구석으로, 카트 빼는 쪽 1.5 m 비움(검사 cartFrontCheck) */
const CART_ST={'B1-16':[['corral',287.4,-16.98,7.8,.95,0,'북','GOODS'],['baskets',291.85,-16.8,.95,.5,0,'북','GOODS']],
 'B1-17':[['corral',310.575,-16.98,3.85,.95,0,'북','GOODS'],['corral',318.555,-16.98,2.75,.95,0,'북','GOODS'],['baskets',319.5,-18.05,.95,.5,90,'서','GOODS'],['baskets',319.5,-19.1,.95,.5,90,'서','GOODS']]};
// 10차. B1-12에는 직원 조리 설비만 두고 판매용 냉장 진열대는 B1-17의 북쪽 난간에 붙인다.
// 기존 손질실과 같은 작업대·수전. 동쪽 좁은 구간(직원 출입 통로)을 비운다.
TAB['B1-12']=[['prep',327.00,-44.00,2.24,.78,0,'남','GOODS']];
function deliPrep(H){
 // 북쪽 직원문에 딸린 좁은 재료칸의 서벽에 닫힌 수납장.
 const supply=segAt(325.29,-55.83,1.70,.52,90,'동'),s=frame(H,supply)
 foot(H,'재료수납장',supply.c,[s.ux,s.uz],s.L/2,s.D/2)
 s.stampAll()
 s.P(0,s.L,0,s.D,0,1.90,SS,{top:SSD})
 s.FV(H.A.solid,.84,.86,.521,.03,1.9,SSD)
 s.FV(H.A.solid,0,s.L,.521,.04,.14,SSD)
 for(const x of [.75,.95])s.FV(H.A.solid,x-.016,x+.016,.524,.90,1.27,CH)
 const seg=segAt(334.02,-48.00,1.68,.78,0,'북'),fr=frame(H,seg)
 foot(H,'조리대',seg.c,[fr.ux,fr.uz],fr.L/2,fr.D/2)
 fr.stampAll()
 fr.P(0,fr.L,0,fr.D,0,.88,SS,{top:CH})
 fr.FV(H.A.solid,.04,fr.L-.04,fr.D+.002,.04,.12,SSD)
 fr.FV(H.A.solid,.83,.85,fr.D+.002,.12,.86,SSD)
 for(const u of [.43,1.25]){
  fr.TOP(H.A.solid,u-.32,u+.32,.10,.68,.883,'#1F2124')
  const p=fr.W3(u,.385,0)
  H.cyl(p[0],p[2],.227,.884,.215,SSD,{seg:8,blk:false,top:SS})
  fr.P(u-.076,u+.076,.36,.41,1.099,.035,CH)
  fr.FV(H.A.solid,u-.22,u+.22,fr.D+.003,.73,.78,SSD)
 }
}
// 원래의 2.5 m 다단 진열장 두 칸과 매장 간판. 뒤쪽은 기존 마켓 난간, 앞쪽은 B EV 홀.
// 7.5°는 꺾인 난간의 이 구간과 나란하며 우측 비상문 1.8 m 밖에서 끝난다.
const NORTH_DELI={x:311.62,z:-43.91,angle:7.5,width:2.5,depth:.9,pitch:2.55}
function deliAtMarket(H){
 const {x,z,angle,width,depth,pitch}=NORTH_DELI
 const a=angle*Math.PI/180
 for(const i of [-1,1]){
  const cx=x+i*pitch*.5*Math.cos(a),cz=z+i*pitch*.5*Math.sin(a)
  const seg=segAt(cx,cz,width,depth,angle,'북'),[nx,nz]=seg.n
  draw(H,'cooler',seg,{pal:DELI},'deli')
  REACH.push({room:H.o.id,n:'cooler',x:cx+nx*(depth/2+.3),z:cz+nz*(depth/2+.3),nx,nz})
  if(i<0)sign(H,seg,SIGN.deli)
 }
}
/* 마켓 3안: 북쪽 낮은 선반은 카트 자리만큼 줄이고 난간 안으로, 계산 뒤(나가는 띠)에 있던 냉동고 1칸은 뺌(계산 안 한 물건을 집을 수 있음) */
if(TAB['B1-16'])TAB['B1-16']=TAB['B1-16'].map(r=>r[0]==='shelf'&&r[2]===-16.38?['shelf',294.5,-16.8,3.8,.6,0,'북','GOODS']:r);
if(TAB['B1-17'])TAB['B1-17']=TAB['B1-17'].filter(r=>!(r[0]==='freezer'&&r[2]===-18.77));
for(const [id,rows] of Object.entries(CART_ST))if(TAB[id])TAB[id]=TAB[id].filter(r=>!/^(corral|baskets)$/.test(r[0])).concat(rows);
if(TAB['B1-07'])TAB['B1-07']=TAB['B1-07'].filter(r=>r[0]!=='island_low');/* 디저트 2 가운데 혼자 선 낮은 진열 탁자 뺌(팀장 12/13, 광수 ④) — 진열은 벽 쪽 진열장 줄로 */
const FACE={북:[0,-1],남:[0,1],동:[1,0],서:[-1,0],북동:[.7071,-.7071],북서:[-.7071,-.7071],남동:[.7071,.7071],남서:[-.7071,.7071]};
function segAt(x,z,L,D,ang,face){const a=ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);let n=[-sa,ca];const f=FACE[face];if(f&&n[0]*f[0]+n[1]*f[1]<0)n=[sa,-ca];n=n.map(v=>Math.abs(v)<1e-9?0:+v.toFixed(6));
 const hx=Math.abs(ca)*L/2+Math.abs(sa)*D/2,hz=Math.abs(sa)*L/2+Math.abs(ca)*D/2;return{r:[x-hx,z-hz,x+hx,z+hz],L,D,n,c:[x,z],rot:1,island:!f}}
const LOWB={cooler:'chest',freezer:'chest',shelf:'island_low'};
/* 직원 뒷문(가게 ↔ 둘레 고리 B1-13) 앞 비움 상자: 문 폭+0.6 × 방 안쪽 1.5 m (가게 그리는 함수가 이 안에 물건을 안 놓음 — 검사 69) */
function backDoorBoxes(H){const o=H.o;if(!o||!H.DOORS)return[];const out=[];for(const d of H.DOORS){if(d.skip)continue;const other=d.a===o.id?d.b:d.b===o.id?d.a:null;if(other!=='B1-13')continue;
  let n=null;for(const c of [[1,0],[-1,0],[0,1],[0,-1]]){if(H.regAt(d.p[0]+c[0]*.6,d.p[1]+c[1]*.6)===o.ix&&H.regAt(d.p[0]-c[0]*.6,d.p[1]-c[1]*.6)!==o.ix){n=c;break}}
  if(!n){/* 비스듬한 벽: 8방향 */for(let a=0;a<16&&!n;a++){const c=[Math.cos(a*Math.PI/8),Math.sin(a*Math.PI/8)];if(H.regAt(d.p[0]+c[0]*.6,d.p[1]+c[1]*.6)===o.ix&&H.regAt(d.p[0]-c[0]*.6,d.p[1]-c[1]*.6)!==o.ix)n=c}}
  if(!n)continue;const hw=(d.w||1.8)/2+.3,t=[-n[1],n[0]];const pts=[];for(const u of [-hw,hw])for(const v of [0,1.5])pts.push([d.p[0]+t[0]*u+n[0]*v,d.p[1]+t[1]*u+n[1]*v]);
  out.push([Math.min(...pts.map(q=>q[0])),Math.min(...pts.map(q=>q[1])),Math.max(...pts.map(q=>q[0])),Math.max(...pts.map(q=>q[1]))])}return out}
function placed(H,k){const rows=TAB[H.o.id];const items=[];let co=null,cafe=0;const BD=backDoorBoxes(H);
 for(let [t,x,z,L,D,ang,face,pk] of rows){if(BD.length){const sg_=segAt(x,z,L,D,ang,face);if(BD.some(b=>sg_.r[0]<b[2]&&sg_.r[2]>b[0]&&sg_.r[1]<b[3]&&sg_.r[3]>b[1]))continue}/* 직원 뒷문(둘레 고리) 앞 비움 — 광수 12/13 06:27 '매장을 들어 볼 곳이 많아야' */if(H.regAt&&H.o&&H.o.ix!==undefined&&H.regAt(x,z)!==H.o.ix&&!(H.o.id==='B1-06'&&/^(wallBar|cakeTower|bistro)$/.test(t))){(G.__offroom||(G.__offroom=[])).push(H.o.id+' '+t+'('+x+','+z+')');continue}/* 가운데가 제 방 밖인 물건은 안 놓음(광수 12/13 ② 연결고리 — 리모델링 전 디저트1 진열장 3개가 푸드홀 가게 칸 속에 겹쳐 있었음). B1-06 길 쪽 3개는 ④(광수 고르는 중)라 그대로 */const seg=segAt(x,z,L,D,ang,face);if(H.o.r&&H.o.r.op&&!seg.island&&LOWB[t]){const bx=x-seg.n[0]*(D/2+.5),bz=z-seg.n[1]*(D/2+.5);const ri=H.regAt(bx,bz);if(ri>=0&&H.REG[ri]&&H.REG[ri].open)t=LOWB[t]}if(H.o.r&&H.o.r.op&&!seg.island&&(t==='wine'||t==='wallBar')){/* 등 뒤가 트인(벽 없는) 벽 진열장·벽 바 = 혼자 선 나무 판(광수 12/13 00:23 ⑥) → 안 놓음 */let op_=0;for(const q of [-.4,0,.4]){const bx=x-seg.n[0]*(D/2+.5)+seg.n[1]*q*L,bz=z-seg.n[1]*(D/2+.5)-seg.n[0]*q*L;const ri=H.regAt(bx,bz);if(ri===0||(ri>=0&&H.REG[ri]&&H.REG[ri].open))op_++}if(op_>=2)continue}/* 트인 매장 가장자리 줄(리모델링 12/12): 등 뒤에 벽이 없는(복도·트인 매장·같은 방 안) 높은 진열대 → 낮은 것(손님이 멀리까지 봄) */const spec={pal:PALS[pk]||GOODS,ice:pk==='FISH'?1:0};
  if(t==='shelf'){if(pk==='BREAD'){spec.w=.3;spec.lv=4;spec.mk='빵선반'}else if(k==='dessert')spec.mk='디저트선반';else if(pk==='JAR'||k==='trad')spec.mk='전통식품선반'}
  if(t==='endcap'){spec.h=1.4;spec.lv=4;spec.mk='끝진열대'}
  if(t==='hang')spec.col={FRUIT:'#6E8F3E',GOODS:'#C9A04A',COLD:'#5B7FA6'}[pk]||'#6E8F3E';
  if(H.o.r&&H.o.r.op&&!seg.island&&!/^(checkout|corral|baskets|hang|tasting)$/.test(t))REACH.push({room:H.o.id,n:t,x:seg.c[0]+seg.n[0]*(D/2+.3),z:seg.c[1]+seg.n[1]*(D/2+.3),nx:seg.n[0],nz:seg.n[1]});const tt=t==='endcap'?'shelf':t==='case'&&k==='cafe'&&!cafe++?'cafe':t;draw(H,tt,seg,spec,k);items.push(seg);if(t==='checkout')co=seg}
 const it=items.find(s=>!s.island&&!/^(checkout|corral|baskets)$/.test(rows[items.indexOf(s)][0]))||items[0];if(SIGN[k]&&it)sign(H,it,SIGN[k]);
 if(co){const fr=frame(H,co);signAt(H,fr,fr.L/2,fr.D/2,2.55,'계산대');queue(H,rows)}
 if(/^(dessert|cafe|wine|bakery)$/.test(k))fillBistro(H,{dessert:9,cafe:0,wine:0/* 와인은 시음 띠 줄로(⑬) */,bakery:24}[k],/^(cafe|dessert)$/.test(k)?1.85:1.2);
 return true}
// 계산대 앞 줄 서는 곳(통로와 따로 3.0 m): 계산대마다 양옆 바닥 줄
function queue(H,rows){if(!H.paintQ)return;for(const r of rows){if(r[0]!=='checkout')continue;const [,x,z,L,D]=r;const z0=z-D/2-3.0,zm=z0+1.5;for(const s of [-1,1])H.paintQ(x+s*(L/2+.12),zm,0,1,3.0,.05,.0105,'#8E8B84')}}
// ---------- 단계 6(12/12 B1b): 푸드홀 동 큰 네모 맨바닥 채움 — 큰 길(x 312.48~) 쪽 낮은 화분 칸막이 2(사이 2.4 m 드나드는 곳)·끝 큰 화분 2·식탁 위 매단 등 2. 식탁 배치(hall) 뒤에 빈 자리에만(식탁 자리 그대로) ----------
const GRN=['#5E7F4A','#6E8F3E','#4F6E3E','#7A9A52'];
function planterBox(H,x,z0,z1,face){const L=z1-z0,seg=segAt(x,(z0+z1)/2,L,.4,90,face||'서'),fr=frame(H,seg);fr.H=H;fr.stampAll();const {P,FV,Q}=fr,A=H.A;
 P(0,L,0,.4,0,.62,OAK,{top:'#6E5440'});FV(A.solid,0,L,.4+.002,0,.08,CH);fr.BV(A.solid,0,L,-.002,0,.08,CH);/* 오크 화분 상자(높이 0.62) + 걸레받이 */
 fr.TOP(A.solid,.03,L-.03,.03,.37,.625,'#4A3A2C');const n=Math.round(L/.36);for(let i=0;i<n;i++){const p=fr.W3((i+.5)*L/n,.2+((i%2)?.04:-.04),0);H.plant(p[0],p[2],{y:.625,h:.5,r:.42,n:8,leaf:.24,nc:1,c:GRN})}/* 흙 + 공통 잎 덤불(dept_build plant, 12/12 공용 물건 직원 B) */
 /* 화분 바(광수 13:28 좌석 최대): 화분 위 오크 카운터(높이 1.05, 식탁 쪽으로 0.2 m 나옴)·기둥 2 + 식탁 쪽 높은 의자 0.6 m마다 */
 P(.02,L-.02,.12,.6,1.01,.04,'#8A6B50',{top:OAK});for(const u of [.15,L-.15])P(u-.025,u+.025,.22,.27,.62,.39,'#3A3836',{noEnds:1});fr.stampL(0,L,.4,1.25);
 {const ns=Math.floor(L/.6+1e-6);for(let i=0;i<ns;i++){const p=fr.W3((i+.5)*L/ns,.98,0);stoolHi(H,p[0],p[2],.76,CHC[i%CHC.length],1)}}foot(H,'화분바',[fr.c[0],fr.c[1]],[fr.ux,fr.uz],L/2,.2);
 H.mark('화분칸막이',fr.c[0],.8,fr.c[1],1,0)}
function bigPlant(H,x,z){H.cone(H.A.solid,[x,0,z],[x,.55,z],.2,.26,8,'#CFC8BC',false);H.cyl(x,z,.25,.5,.05,'#46423E',{seg:8,blk:false,top:'#4A3A2C'});H.stamp(x,z,1,0,.28,.28);
 H.plant(x,z,{y:.55,h:1.3,r:.6,n:22,leaf:.31,trunk:1,tw:.04,nb:3,c:GRN})
 foot(H,'큰화분',[x,z],[1,0],.26,.26);H.mark('큰화분',x,1.0,z,1,0)}
function pendant(H,x,z){H.cylA(H.A.fine,[x,2.4,z],[x,3.2,z],.005,3,'#3A3836');H.cyl(x,z,.05,2.36,.05,'#B89B6A',{seg:6,blk:false});H.cone(H.A.solid,[x,2.18,z],[x,2.27,z],.26,.2,10,'#2B2D30',false);H.cone(H.A.solid,[x,2.27,z],[x,2.36,z],.2,.06,10,'#2B2D30',false);H.cone(H.A.fine,[x,2.175,z],[x,2.185,z],.262,.262,10,'#B89B6A',false);H.face(H.A.glow,[[x-.17,2.182,z-.17],[x+.17,2.182,z-.17],[x+.17,2.182,z+.17],[x-.17,2.182,z+.17]],[0,-1,0],'#FFE6C7');H.mark('매단등',x,2.2,z,1,0)}/* 차콜 돔 갓(안쪽 빛)·황동 테·황동 뚜껑·매단 줄 */
function hallDecor(H){const E=H.o.id==='B1-15';if(!E&&H.o.id!=='B1-14')return;const X=v=>E?v:+(600-v).toFixed(3),f=E?'서':'동';/* 서(B1-14)는 동의 거울(축 x=300, 12/13 좌우 대칭) */planterBox(H,X(312.15),-8.4,-5.8,f);planterBox(H,X(312.15),-3.4,-1.0,f);bigPlant(H,X(312.15),-.55);bigPlant(H,X(312.15),-8.85);pendant(H,X(308.88),-7.65);pendant(H,X(308.88),-4.55)}/* 매단 등 = 식탁 바로 위(줄 맞춘 자리) */
const _room=room;
/* 트인 매장 바닥 경계·매단 간판(리모델링 1안 (다), 광수 12/12 21:54 '바닥 라인'): 구역마다 바닥 색을 살짝 다르게 + 복도·옆 구역과 닿는 변에 짙은 금속 줄눈 0.08 m + 복도 쪽 가장 긴 변 위에 매단 구역 간판 */
const ZONEC={fresh:'#DCD3C0',grocery:'#DCD3C0',seat:'#D8CBB6',kitchen:'#D3CEC6',dessert:'#E6DAD4',cafe:'#DCCFB9',bakery:'#DCCFB9',wine:'#D2C3B3',fish:'#D5DADA',deli:'#DAD6CB',pack:'#DAD6CB'};
const ZONET={fresh:'신선식품',grocery:'가공식품',seat:'푸드홀 좌석',kitchen:'푸드홀',dessert:'디저트',cafe:'베이커리 · 커피',wine:'와인 · 주류',fish:'수산',deli:'반찬 · 델리'};
function zoneDeco(H,k){const {o}=H;if(!H.paintPoly||!ZONEC[k])return;for(const pg of o.r.p)H.paintPoly(pg,.0095,ZONEC[k]);
 let best=null;for(const pg of o.r.p)for(const r of pg.slice(0,1))for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;let n=[-dz,dx];const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(H.regAt(mx+n[0]*.4,mz+n[1]*.4)!==o.ix)n=[dz,-dx];
  const ri=H.regAt(mx-n[0]*.4,mz-n[1]*.4);if(!(ri>=0&&ri!==o.ix&&H.REG[ri]&&H.REG[ri].open))continue;if(H.REG[ri].t==='room'&&kindOf(H.REG[ri].n||'')===k)continue;/* 같은 구역(광장 서·동, 마켓 둘) 사이는 줄눈 없음 */
  H.paintQ(mx+n[0]*.04,mz+n[1]*.04,dx,dz,L,.08,.0115,'#7D6B52');/* 경계 줄눈(짙은 황동) */
  if(H.REG[ri].t==='corr'&&L>=3&&(!best||L>best.L))best={mx,mz,dx,dz,n,L}}
 if(best&&ZONET[k]){const t=ZONET[k],w=Math.min(3.2,1.0+t.replace(/ /g,'').length*.3),y=2.75,h=.42;const c=[best.mx+best.n[0]*.6,best.mz+best.n[1]*.6];const nx=-best.n[0],nz=-best.n[1];/* 복도 쪽을 봄 */
  H.obox(c[0],c[1],best.dx,best.dz,w,.06,y-h/2,h,'#2B2A28',{blk:false,top:'#2B2A28'});H.obox(c[0],c[1],best.dx,best.dz,w+.04,.07,y-h/2-.03,.03,'#B89B6A',{blk:false});/* 차콜 판 + 아래 금색 선(디자인 기준서 2판) */
  for(const sd of [-1,1]){const q=[c[0]+best.dx*sd*(w/2-.15),c[1]+best.dz*sd*(w/2-.15)];H.cylA(H.A.fine,[q[0],y+h/2,q[1]],[q[0],y+h/2+.9,q[1]],.008,3,'#A6A6A2')}
  for(const sd of [1,-1])H.LABELS.push({t,x:c[0]+nx*.035*sd,z:c[1]+nz*.035*sd,y,w:w-.2,kind:'wall',nx:nx*sd,nz:nz*sd,fg:'#F4F0E8'});
  if(H.hangRec)H.hangRec('구역간판 '+t,c[0],y,c[1],nx,nz,w,h);H.mark('구역간판',c[0],y,c[1],nx,nz)}}
/* 보충 창고(동, B1-10 — 광수 12/13 06:22 ㉘ '문 열어도 아무것도 없는 쓸데없는 공간'): 벽 따라 공용 팔레트 랙(외줄 1.1 m) + 문 옆 롤테이너 — 문 앞 2.5 m·통로 1.2 m 비움 */
function stockRoom(H){const {o}=H;const PG=o.r.p[0];const ds=(H.DOORS||[]).filter(d=>d.a===o.id||d.b===o.id).map(d=>d.p);const D=RING.DD,B=RING.BAY;
 const okR=(r)=>{for(const [x,z] of [[r[0]+.05,r[1]+.05],[r[2]-.05,r[1]+.05],[r[0]+.05,r[3]-.05],[r[2]-.05,r[3]-.05]])if(!H.pip(PG,x,z))return false;for(const p of ds){const cx=Math.max(r[0],Math.min(p[0],r[2])),cz=Math.max(r[1],Math.min(p[1],r[3]));if(Math.hypot(cx-p[0],cz-p[1])<2.5)return false}return true};
 let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of PG[0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}let n=0;
 /* 세로 줄(z 방향): 서쪽 벽부터 — 벽에 붙고 남는 통로 1.2 m 넘을 때만 */
 /* 세로 벽(방 모양의 z 방향 변)마다 붙여 한 줄씩 — 줄끼리 통로 1.2 m 이상(팀장 12/13 '랙 한 줄뿐이라 비어 보임') */const ROWS=[];const far=r=>ROWS.every(q=>r[0]>=q[2]+1.2||r[2]<=q[0]-1.2||r[1]>=q[3]+1.2||r[3]<=q[1]-1.2);
 const XS=[];{const P=PG[0];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if(Math.abs(a[0]-b[0])<.01&&Math.abs(a[1]-b[1])>2.5)XS.push(a[0])}}
 /* 걸어서 닿음(광수 12/13 10:31 ⑤ '가운데서 다 막으면 뒤에는 못 들어가겠지? 생각 좀 하자'): 랙을 놓은 뒤 방 안 사람 설 자리(0.9 m 네모)가 모두 문에서 이어져야 함 — 가운데 줄이 방을 가로질러 뒤칸을 가두면 그 랙은 짧게(틈 0.9 m 이상) */
 const reachOK=(rows)=>{const cs=.1,nx=Math.ceil((x1-x0)/cs),nz=Math.ceil((z1-z0)/cs),free=new Uint8Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+(i+.5)*cs,z=z0+(j+.5)*cs;if(!H.pip(PG,x,z))continue;if(rows.some(q=>x>q[0]-.05&&x<q[2]+.05&&z>q[1]-.05&&z<q[3]+.05))continue;free[j*nx+i]=1}
  const sq=9,per=new Uint8Array(nx*nz);for(let j=0;j+sq<=nz;j++)for(let i=0;i+sq<=nx;i++){let ok=1;for(let b=0;b<sq&&ok;b++)for(let a=0;a<sq&&ok;a++)if(!free[(j+b)*nx+i+a])ok=0;if(ok)for(let b=0;b<sq;b++)for(let a=0;a<sq;a++)per[(j+b)*nx+i+a]=1}
  const seen=new Uint8Array(nx*nz),q=[];for(const p of ds){let bk=-1,bd=1.6;for(let k=0;k<nx*nz;k++){if(!per[k])continue;const d=Math.hypot(x0+(k%nx+.5)*cs-p[0],z0+(((k/nx)|0)+.5)*cs-p[1]);if(d<bd){bd=d;bk=k}}if(bk>=0&&!seen[bk]){seen[bk]=1;q.push(bk)}}
  if(!q.length)return true;while(q.length){const c=q.pop(),i=c%nx,j=(c/nx)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=nx||jj>=nz)continue;const k=jj*nx+ii;if(per[k]&&!seen[k]){seen[k]=1;q.push(k)}}}
  for(let k=0;k<nx*nz;k++)if(per[k]&&!seen[k])return false;return true};
 for(const xv of [...new Set(XS.flatMap(e=>[e+.1,e-.1-D]))].sort((p,q)=>p-q)){let best=null;for(let a=z0+.1;a<z1;a+=.1)for(let k=4;k>=1;k--){const r=[xv,a,xv+D,a+k*B];if(r[3]>z1-.1)continue;if(okR(r)&&far(r)&&(!best||k>best[1])&&reachOK(ROWS.concat([r])))best=[a,k]}if(best){rack(H,false,best[0],best[0]+best[1]*B,xv,D);ROWS.push([xv,best[0],xv+D,best[0]+best[1]*B]);n+=best[1]}}
 /* 가로 줄(x 방향): 문 반대쪽 짧은 벽 */for(const zv of [z0+.1,z1-.1-D]){let best=null;for(let a=x0+.1;a<x1;a+=.1)for(let k=2;k>=1;k--){const r=[a,zv,a+k*B,zv+D];if(r[2]>x1-.1)continue;if(okR(r)&&far(r)&&(!best||k>best[1])&&reachOK(ROWS.concat([r])))best=[a,k]}if(best){rack(H,true,best[0],best[0]+best[1]*B,zv,D);ROWS.push([best[0],zv,best[0]+best[1]*B,zv+D]);n+=best[1];break}}
 if(typeof G!=='undefined')G.__stockRows=ROWS.map(r=>r.map(v=>+v.toFixed(2)));for(const p of ds){let put=0;for(const s of [1,-1])for(let t=1.6;t<3.4&&put<2;t+=.9){const cx=p[0]-(p[0]>(x0+x1)/2?1.2:-1.2),cz=p[1]+s*t;if(!H.pip(PG,cx-.5,cz-.1)||!H.pip(PG,cx+.5,cz+.75))continue;rolltainer(H,cx,cz,put+1);H.stamp(cx,cz+.32,1,0,.42,.32);put++}}
 return true}
/* 13일 마켓 3안(광수 06:34 '3안으로 하고 보안 경보 이런 걸 강화해' — 허락 docs/dept/승인/평면_2026-12-13_B1마켓_3안.md, 그림 mark/71_마켓_3안.png)
   신선(B1-16)+가공(B1-17) = 한 매장. 둘레 4면 유리 난간 1.1 m(윗날 안쪽 기울임 = 넘김 방지), 신선 쪽 입구(한 방향 문 — 들어가기만), 계산대 뒤 출구 2곳(도난 경보 게이트),
   비상문 4곳(지금 문 자리 — 평소 닫힘·밀면 열림 + 경보함), 입구·출구 쪽 계산대 우회 막는 난간, CCTV 돔·볼록거울·보안 데스크, 방화구획 셔터 줄(x 302 — 복도 셔터 줄과 이어짐).
   자료 = 아래 MK3 한 곳(문 자리 바뀌면 이것만). 막힘은 obox가 길찾기 격자에 찍음(난간·게이트 기둥), 문(입구·비상문)은 지나갈 수 있음 */
const MK3={ENTR:[280.4,283.3],EXIT:[[304.0,307.0],[312.6,315.6]],Z:-16.3,
 EMER:[[280.0,-30.15,1.8],[284.26,-42.62,1.8],[300.0,-44.0,3.6],[315.74,-42.63,1.8]],
 IN_RAIL:[[[303,-16.3],[303,-20.25],[303.8,-20.25]],[[318.4,-20.25],[320,-20.25]]],
 GUARD:[303.48,-17.4],CCTV:[[281.2,-17.6],[303.6,-21.2],[319.3,-21.2],[300,-30],[282,-41],[318,-41],[311,-17.6]],MIRROR:[[281.0,-41.6,.7071,-.7071],[319.0,-41.4,-.7071,-.7071]],SHUT:[302,-44,27.7]};
function mkt3Loop(H){const g=id=>{const o=H.ROOM&&H.ROOM.get(id);return o&&o.r&&o.r.p&&o.r.p[0]&&o.r.p[0][0]};const a=g('B1-16'),b=g('B1-17');if(!a||!b)return null;
 const L=[];const add=p=>{const q=L[L.length-1];if(!q||Math.hypot(q[0]-p[0],q[1]-p[1])>1e-6)L.push([p[0],p[1]])};
 /* 신선: (280,-16.3)→남→(300,-44) · 가공: (300,-44)→(303.7,-43.92)…→(320,-16.3) · 북 변 (320,-16.3)→(280,-16.3) — 가운데 x 300 경계는 뺌 */
 const ia=a.findIndex(p=>Math.abs(p[0]-280)<.01&&Math.abs(p[1]+16.3)<.01),ea=a.findIndex(p=>Math.abs(p[0]-300)<.01&&Math.abs(p[1]+44)<.01);if(ia<0||ea<0)return null;for(let i=ia;i!==ea;i=(i+1)%a.length)add(a[i]);add(a[ea]);
 const ib=b.findIndex(p=>Math.abs(p[0]-300)<.01&&Math.abs(p[1]+44)<.01),eb=b.findIndex(p=>Math.abs(p[0]-320)<.01&&Math.abs(p[1]+16.3)<.01);if(ib<0||eb<0)return null;for(let i=ib;i!==eb;i=(i+1)%b.length)add(b[i]);add(b[eb]);add(L[0]);return L}
function mkt3(H){const LP=mkt3Loop(H);if(!LP)return;const {A,obox,face,cylA,cone,mark,PAL}=H;const V=(x,y,z)=>[x,y,z];const ST=PAL.steel,GL=PAL.glass,DKC='#2B2D30';
 const cum=[0];for(let i=1;i<LP.length;i++)cum.push(cum[i-1]+Math.hypot(LP[i][0]-LP[i-1][0],LP[i][1]-LP[i-1][1]));const TOT=cum[cum.length-1];
 const near=(x,z)=>{let bs=0,bd=1e9;for(let i=1;i<LP.length;i++){const p=LP[i-1],q=LP[i],dx=q[0]-p[0],dz=q[1]-p[1],l2=dx*dx+dz*dz;let t=((x-p[0])*dx+(z-p[1])*dz)/l2;t=Math.max(0,Math.min(1,t));const d=Math.hypot(p[0]+dx*t-x,p[1]+dz*t-z);if(d<bd){bd=d;bs=cum[i-1]+t*Math.sqrt(l2)}}return bs};
 const at=s=>{for(let i=1;i<LP.length;i++)if(s<=cum[i]+1e-9){const t=(s-cum[i-1])/((cum[i]-cum[i-1])||1),p=LP[i-1],q=LP[i];return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]}return LP[LP.length-1]};
 const OP=[];const opn=(x,z,w,k)=>{const s=near(x,z);OP.push({s0:s-w/2,s1:s+w/2,k,x,z,w})};
 opn((MK3.ENTR[0]+MK3.ENTR[1])/2,MK3.Z,MK3.ENTR[1]-MK3.ENTR[0],'in');for(const e of MK3.EXIT)opn((e[0]+e[1])/2,MK3.Z,e[1]-e[0],'out');for(const e of MK3.EMER)opn(e[0],e[1],e[2],'emer');OP.sort((p,q)=>p.s0-q.s0);
 /* 난간 한 토막(직선 p→q, 바깥으로 0.07 m 밀어 안쪽 면이 매장 경계에 맞음) */
 const RL=[];const rail=(p,q,out)=>{const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);if(l<.15)return;const ux=dx/l,uz=dz/l;let nx=-uz,nz=ux;/* 바깥쪽 = 매장 가운데(300,-30) 반대 */const mx0=(p[0]+q[0])/2,mz0=(p[1]+q[1])/2;if(out!==false&&((300-mx0)*nx+(-30-mz0)*nz)>0){nx=-nx;nz=-nz}const o=out===false?0:.07,mx=mx0+nx*o,mz=mz0+nz*o;
  obox(mx,mz,ux,uz,l,.12,0,.1,ST,{top:ST});const hl=l/2-.02;const Q=(u,y,v)=>V(mx+ux*u+nx*v,y,mz+uz*u+nz*v);for(const sg of [1,-1])face(A.glassA,[Q(-hl,.1,sg*.012),Q(hl,.1,sg*.012),Q(hl,1.05,sg*.012),Q(-hl,1.05,sg*.012)],[nx*sg,0,nz*sg],GL);
  obox(mx,mz,ux,uz,l,.07,1.05,.05,ST,{blk:false,top:ST});
  if(out!==false){/* 윗날 안쪽 기울임(넘김 방지): 손잡이 위에서 매장 안쪽으로 25° 기운 유리 날 0.18 m + 끝 검은 감지 줄 */const ix=-nx,iz=-nz,t=.18,yy=1.1+t*Math.cos(25*Math.PI/180),dd=t*Math.sin(25*Math.PI/180);for(const sg of [1,-1])face(A.glassA,[Q(-hl,1.1,0),Q(hl,1.1,0),V(mx+ux*hl+ix*dd,yy,mz+uz*hl+iz*dd),V(mx-ux*hl+ix*dd,yy,mz-uz*hl+iz*dd)],[nx*sg*.9,.42,nz*sg*.9].map(v=>v),GL);
   obox(mx+ix*dd,mz+iz*dd,ux,uz,l,.03,yy-.015,.03,ST,{blk:false,top:ST})}
  const np=Math.max(1,Math.round(l/1.5));for(let k=0;k<=np;k++){const u=-hl+k*(2*hl)/np;obox(mx+ux*u,mz+uz*u,ux,uz,.04,.05,.1,.95,ST,{blk:false,noTop:1})}RL.push([mx,mz,ux,uz,l])};
 /* 둘레: 열린 곳(문) 빼고 난간 — 꺾이는 꼭짓점마다 토막 */
 const runs=[];let s=0;for(const o of OP){if(o.s0>s)runs.push([s,o.s0]);s=Math.max(s,o.s1)}if(s<TOT)runs.push([s,TOT]);
 for(const [s0,s1] of runs){let a=s0;for(let i=1;i<LP.length;i++){if(cum[i]<=a+1e-9)continue;const b=Math.min(s1,cum[i]);if(b>a)rail(at(a),at(b));a=b;if(a>=s1-1e-9)break}}
 for(const ln of MK3.IN_RAIL)for(let i=1;i<ln.length;i++)rail(ln[i-1],ln[i],false);/* 계산대 우회 막음(입구 쪽 ↔ 계산 뒤 띠) */
 if(RL.length)mark('마켓유리난간',RL[0][0],.6,RL[0][1],-RL[0][3],RL[0][2]);
 /* 문들 */
 for(const o of OP){const p=at(o.s0),q=at(o.s1),dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l;let nx=-uz,nz=ux;const cx=(p[0]+q[0])/2,cz=(p[1]+q[1])/2;if(((300-cx)*nx+(-30-cz)*nz)<0){nx=-nx;nz=-nz}/* n = 매장 안쪽 */
  const post=(u,h,c)=>obox(cx+ux*u,cz+uz*u,ux,uz,.08,.08,0,h,c||ST,{top:c||ST});
  if(o.k==='in'){/* 입구 한 방향 문(들어가기만): 기둥 3 + 안쪽으로만 열리는 팔 2(초록 손잡이 끝) + 바닥 초록 화살표 */const hw=l/2;post(-hw+.04,1.0);post(0,1.0);post(hw-.04,1.0);
   for(const [u0,u1] of [[-hw+.1,-.06],[.06,hw-.1]]){const um=(u0+u1)/2,ln=u1-u0;obox(cx+ux*um+nx*.05,cz+uz*um+nz*.05,ux,uz,ln,.04,.86,.05,ST,{blk:false,top:ST});obox(cx+ux*um+nx*.05,cz+uz*um+nz*.05,ux,uz,ln,.03,.5,.04,ST,{blk:false,top:ST});obox(cx+ux*(u1-.06)+nx*.05,cz+uz*(u1-.06)+nz*.05,ux,uz,.12,.05,.84,.09,'#2E9D4A',{blk:false,top:'#2E9D4A'})}
   /* 광수 12/13 10:07 ①②: 큰 초록 바닥 화살표·기둥 옆 초록 판 없앰 → 문짝(팔) 가운데에 작은 흰 판 '들어가는 곳'(22×14 cm, 복도 쪽 면) */
   for(const [u0,u1] of [[-hw+.1,-.06],[.06,hw-.1]]){const um=(u0+u1)/2,bx=cx+ux*um+nx*.05,bz=cz+uz*um+nz*.05;obox(bx,bz,ux,uz,.22,.01,.61,.14,'#F4F1EA',{blk:false,top:'#F4F1EA'});stk(H,'in',[bx-nx*.0065,.68,bz-nz*.0065],[-nz,nx],[-nx,-nz],.2,.12);mark('입구들어가는곳표시',bx,.68,bz,-nx,-nz)}
   mark('입구게이트',cx,.6,cz,nx,nz)}
  else if(o.k==='out'){/* 계산 뒤 출구: 도난 경보 게이트(투명 판 기둥 3 — 지나가는 줄 2) + 위 작은 경보등 */const hw=l/2;for(const u of [-hw+.12,0,hw-.12]){const px=cx+ux*u+nx*.35,pz=cz+uz*u+nz*.35;
    obox(px,pz,nx,nz,.42,.11,0,.09,'#5A5D61',{top:'#6A6D71'});const hl_=.19,Q=(a,y,b)=>V(px+nx*a+ux*b,y,pz+nz*a+uz*b);for(const sg of [1,-1])face(A.glassA,[Q(-hl_,.09,sg*.015),Q(hl_,.09,sg*.015),Q(hl_,1.45,sg*.015),Q(-hl_,1.45,sg*.015)],[ux*sg,0,uz*sg],'#C9D6DA');
    for(const v of [-hl_,hl_])obox(px+nx*v,pz+nz*v,nx,nz,.07,.07,.09,1.4,'#E9E9E6',{blk:false,top:'#E9E9E6'});for(const yb of [.09,.7])obox(px,pz,nx,nz,.4,.06,yb,.06,'#E9E9E6',{blk:false,top:'#E9E9E6'});obox(px,pz,nx,nz,.44,.06,1.45,.06,'#E9E9E6',{blk:false,top:'#C9AE7C'});obox(px,pz,nx,nz,.2,.065,1.25,.025,'#C9574A',{blk:false,top:'#C9574A'})}
   /* 광수 12/13 10:16 ③ B안: 바닥 초록 화살표 없앰 → 게이트 기둥 바깥쪽(복도 쪽) 끝 기둥 면에 흰 스티커 12×16 cm(빨간 금지 동그라미 + '출구 / 들어오지 마세요') */
   for(const u of [-hw+.12,0,hw-.12]){const e=.35-.19-.035,bx=cx+ux*u+nx*e,bz=cz+uz*u+nz*e;obox(bx-nx*.002,bz-nz*.002,ux,uz,.13,.004,.96,.18,'#FFFFFF',{blk:false,top:'#FFFFFF'});stk(H,'out',[bx-nx*.0045,1.05,bz-nz*.0045],[-nz,nx],[-nx,-nz],.12,.16);mark('출구금지스티커',bx,1.05,bz,-nx,-nz)}
   mark('도난경보게이트',cx+nx*.35,.8,cz+nz*.35,-nx,-nz)}
  else{/* 비상문(평소 닫힘): 허리 높이 문짝(강재 틀 + 유리) + 빨간 밀대 + 기둥 위 초록 비상구 표시 + 옆 기둥 빨간 경보함 — 막힘 없음(피난 길) */const hw=l/2;post(-hw+.05,1.15,DKC);post(hw-.05,1.15,DKC);const nl=l>2.5?2:1,lw=(l-.2)/nl;
   for(let k=0;k<nl;k++){const u0=-hw+.1+k*lw,um=u0+lw/2;obox(cx+ux*um,cz+uz*um,ux,uz,lw-.04,.05,.08,.06,DKC,{blk:false,top:DKC});obox(cx+ux*um,cz+uz*um,ux,uz,lw-.04,.05,1.04,.06,DKC,{blk:false,top:DKC});for(const e of [u0+.04,u0+lw-.04])obox(cx+ux*e,cz+uz*e,ux,uz,.05,.05,.08,1.0,DKC,{blk:false,top:DKC});
    const Q=(u,y,v)=>V(cx+ux*u+nx*v,y,cz+uz*u+nz*v);for(const sg of [1,-1])face(A.glassA,[Q(u0+.07,.14,sg*.01),Q(u0+lw-.07,.14,sg*.01),Q(u0+lw-.07,1.04,sg*.01),Q(u0+.07,1.04,sg*.01)],[nx*sg,0,nz*sg],GL);
    obox(cx+ux*um+nx*.07,cz+uz*um+nz*.07,ux,uz,lw*.7,.04,.86,.07,'#C8322A',{blk:false,top:'#C8322A'});for(const e of [um-lw*.33,um+lw*.33])obox(cx+ux*e+nx*.045,cz+uz*e+nz*.045,ux,uz,.03,.05,.89,.03,DKC,{blk:false})}
   {const u=-hw+.05;const px=cx+ux*u,pz=cz+uz*u;obox(px,pz,ux,uz,.34,.05,1.17,.17,'#F4F1EA',{blk:false,top:'#F4F1EA'});for(const sg of [1,-1])face(A.glow,[V(px-ux*.15+nx*.03*sg,1.19,pz-uz*.15+nz*.03*sg),V(px+ux*.15+nx*.03*sg,1.19,pz+uz*.15+nz*.03*sg),V(px+ux*.15+nx*.03*sg,1.32,pz+uz*.15+nz*.03*sg),V(px-ux*.15+nx*.03*sg,1.32,pz-uz*.15+nz*.03*sg)],[nx*sg,0,nz*sg],'#1E9E55');mark('비상구표시',px,1.25,pz,nx,nz)}
   {const u=hw-.05;const px=cx+ux*u+nx*.06,pz=cz+uz*u+nz*.06;obox(px,pz,ux,uz,.12,.06,.95,.18,'#C8322A',{blk:false,top:'#B02A22'});cylA(A.solid,[px+nx*.03,1.17,pz+nz*.03],[px+nx*.03,1.23,pz+nz*.03],.035,8,'#FF4A3A',true);mark('비상문경보함',px,1.05,pz,nx,nz)}
   mark('비상문',cx,.6,cz,nx,nz)}}
 /* 보안 데스크(사람 없음): 출구 옆 서서 보는 작은 데스크 + 모니터 2 + 무전기 받침 */
 {const [x,z]=MK3.GUARD;obox(x,z,0,1,.9,.6,0,1.05,'#5B4636',{top:'#2B2D30'});obox(x+.05,z,0,1,.92,.5,0,.08,DKC,{blk:false});for(const dz of [-.2,.2]){obox(x-.05,z+dz,1,0,.03,.36,1.05,.24,'#1E2226',{blk:false,top:'#1E2226'});face(A.solid,[V(x-.035,1.08,z+dz-.16),V(x-.035,1.08,z+dz+.16),V(x-.035,1.27,z+dz+.16),V(x-.035,1.27,z+dz-.16)],[1,0,0],'#3A5A78')}obox(x+.18,z+.32,0,1,.05,.07,1.05,.12,'#3A3836',{blk:false});mark('보안데스크',x,1,z,1,0)}
 /* CCTV 돔(천장 매달림 — 짧은 봉 + 흰 몸통 + 검은 반구) */
 for(const [x,z] of MK3.CCTV){cylA(A.fine,[x,3.4,z],[x,2.86,z],.018,6,'#E9E9E6');cylA(A.solid,[x,2.86,z],[x,2.8,z],.085,10,'#F2F2F0',true);cone(A.solid,[x,2.8,z],[x,2.71,z],.08,.035,10,'#2A2D31',true);}mark('CCTV',MK3.CCTV[0][0],2.75,MK3.CCTV[0][1],0,1);
 /* 볼록거울(사각지대 모서리 — 천장에서 매단 둥근 거울, 노란 테두리) */
 for(const [x,z,nx,nz] of MK3.MIRROR){cylA(A.fine,[x,3.4,z],[x,2.55,z],.015,6,'#9C9C97');const c=[x+nx*.04,2.3,z+nz*.04];cylA(A.solid,[c[0]-nx*.02,c[1],c[2]-nz*.02],[c[0],c[1],c[2]],.31,14,'#E2B33A',true);cone(A.solid,[c[0],c[1],c[2]],[c[0]+nx*.07,c[1],c[2]+nz*.07],.28,.12,14,'#CFD6DA',true);cylA(A.fine,[x,2.55,z],[c[0],c[1]+.2,c[2]],.015,6,'#9C9C97');mark('볼록거울',c[0],c[1],c[2],nx,nz)}
 /* 방화구획 셔터 줄(마켓 안 — 바닥에 묻힌 받침 줄, 셔터 상자는 천장 속) */
 const FX=G.DEPT_B1FIRE||(typeof require==='function'?(()=>{try{return require('./dept_b1fire.js')}catch(e){return null}})():null);if(FX&&FX.shutter&&FX.ON!==false)FX.shutter(H,MK3.SHUT[0],MK3.SHUT[1],MK3.SHUT[2],'z',{cust:1});
 MK3.out={rails:RL.length,open:OP.map(o=>({k:o.k,w:+(o.s1-o.s0).toFixed(2)}))}}
function room2(H){const k=kindOf(H.o.n||'');if(k==='stock')return stockRoom(H);if(k==='wcs'||k==='wcs_hall'){const W=G.DEPT_B1WC||_req('./dept_b1wc.js');if(W&&W.staffWC)return W.staffWC(H,k);/* 12/13 10:13 광수 '변기 많이' — 칸 줄 꽉(dept_b1wc) */const S=G.DEPT_B1STAFF||_req('./dept_b1staff.js');return S&&S.staffWC?S.staffWC(H,k):true}if(H.o.r&&H.o.r.op)zoneDeco(H,k);if(k==='kitchen')return kitchenRoom(H);if(k==='ring')return ring(H);if(k==='block')return true;if(k==='nurse')return nurseRoom(H);if(k==='wcx')return wcRoom(H);if(k&&k.startsWith('back_'))return backRoom(H,k);if(k==='seat'||k==='stalls'){const r_=hall(H,k);hallDecor(H);return r_}if(k&&TAB[H.o.id]){const r_=placed(H,k);if(H.o.id==='B1-17'&&H.F&&H.F.n==='B1'){mkt3(H);deliAtMarket(H)}if(H.o.id==='B1-12')deliPrep(H);return r_}if(k!=='grocery')return _room(H);
 // 가공: 계산대 먼저 → 벽 → 섬
 const M=mask(H);if(!M)return true;const P={M,AIS:1.9,items:[]};checkouts(H,M,P);const plan=PLAN.grocery;
 const runs=wallRuns(H,M,[],1.9);let wi=0;for(const r of runs){const spec=plan.wall[Math.min(wi,plan.wall.length-1)];const rr=fitRun(M,r,spec.D,1.9,P);if(!rr)continue;for(const seg of split(rr,spec.max||99,spec.gap||0)){place(M,P,seg,spec.D,1.9);draw(H,spec.t,seg,spec,k)}wi++}
 islands(H,M,P,plan.island,k);if(P.items.length>1)sign(H,P.items[P.items.length-1],SIGN.grocery);return true}

// ---------- 둘레 창고(B1-13, 직원만): 둘레 길 3.6 m는 비우고 — 검품 창고 뒤 냉장·냉동실, 동쪽 바깥벽 쓰레기·분리수거, 서쪽 화물 EV 옆 대차 자리, 나머지 팔레트 랙(통로 3.0 m) ----------
// 램프 띠: 지하 2층 나선 램프(IN·OUT, 폭 10.9 m)가 이 층 높이를 지나가는 남쪽(z < -79.4)·서쪽(x < 254.5) 띠는 막고 벽만 세움(램프 3D는 dept:램프 몫).
const RING={rampZ:-79.4,rampX:254.5,WALK:1.8/* 뒤통로 1안: 직원 보행 띠 1.2 → 1.8 m(RULES 1장 3명 나란히) */,CART:3.0,PER:3.0,AIS:3.0,BAY:2.7,DD:1.1,WT:.2,maxBay:420};
/* 둘레 창고 동선(③, 2026-12-12 Duet2 — 팀장 80% 목록): 건물 벽 따라 보행 띠 1.2 m(초록) + 순환 대차 통로 3.0 m(한 방향 화살표) — 화물 EV 2·검품장 문이 모두 이 고리에 붙음.
   화물 EV → 고리 → 검품장(B1-01) → 바로 앞 냉장·냉동실 → 랙 줄(고리에 직각, 통로 3.0 m) → 흙막이 벽 앞 둘레 통로 3.0 m로 다시 이어짐(막다른 통로 없음).
   문 앞(7 m)·소화전 앞은 비움. 기둥은 랙 등(뒤붙임 사이), 보는 기둥 줄 따라 흙막이 벽까지, 줄 조명은 랙 통로 위. 삼각형 아끼려고 랙 짐은 통로 쪽 면만(맨 위 칸만 윗면). */
const simp=(P,tol)=>{const p=P.slice();let ch=true;while(ch&&p.length>8){ch=false;for(let i=0;i<p.length&&p.length>8;i++){const a=p[(i-1+p.length)%p.length],b=p[i],c=p[(i+1)%p.length];const dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz)||1;if(Math.abs((b[0]-a[0])*dz-(b[1]-a[1])*dx)/l<tol){p.splice(i,1);ch=true;i--}}}return p};
const pArea=p=>{let A=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];A+=a[0]*b[1]-b[0]*a[1]}return A/2};
const untangle=P=>{/* 띄운 고리가 꺾인 홈(직원 EV 문 길 등)에서 스스로 꼬여 생긴 작은 고리(흰 삼각형)를 잘라냄 — 광수 12/13 ⑦ */let p=P.slice(),go=true,g=0;const X=(a,b,c,d)=>{const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],den=r[0]*s[1]-r[1]*s[0];if(Math.abs(den)<1e-9)return null;const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/den,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den;return t>1e-6&&t<1-1e-6&&u>1e-6&&u<1-1e-6?[a[0]+r[0]*t,a[1]+r[1]*t]:null};
 while(go&&g++<200&&p.length>4){go=false;const n=p.length;for(let i=0;i<n&&!go;i++)for(let k=2;k<=Math.min(14,n-2)&&!go;k++){const j=(i+k)%n,q=X(p[i],p[(i+1)%n],p[j],p[(j+1)%n]);if(!q)continue;const keep=[];for(let m=0;m<n-k;m++)keep.push(p[(j+1+m)%n]);keep.push(q);p=keep;go=true}}return p};
const offP0=(p,d)=>{const s=pArea(p)>0?1:-1;const N=i=>{const a=p[i],b=p[(i+1)%p.length];const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[s*dz/l,-s*dx/l]};
 return p.map((q,i)=>{const n0=N((i-1+p.length)%p.length),n1=N(i);let mx=n0[0]+n1[0],mz=n0[1]+n1[1];const ml=Math.hypot(mx,mz)||1;mx/=ml;mz/=ml;const k=d/Math.max(.35,mx*n0[0]+mz*n0[1]);return[q[0]+mx*k,q[1]+mz*k]})};
const mergeShort=(P,m)=>{/* 0.7 m보다 짧은 변(문 길 홈의 잔 계단)은 두 끝을 가운데 한 점으로 — 띄운 선이 톱니처럼 꺾이지 않게 */let p=P.slice(),ch=true;while(ch&&p.length>6){ch=false;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(Math.hypot(b[0]-a[0],b[1]-a[1])<m){p.splice(i,1,[(a[0]+b[0])/2,(a[1]+b[1])/2]);p.splice((i+1)%(p.length),1);ch=true;break}}}return p};
const offP=(p,d)=>untangle(offP0(mergeShort(p,.7),d));
// ---------- 둘레 2안 방(광수 12/12 16:35, 승인 docs/dept/승인/평면_2026-12-12_B1둘레_2안.md): 방 안 물건 — 문 앞 2.5 m 비움, 방 밖으로 안 나감 ----------
const BACK_OWN={back_waste:1,back_office:1/* 사무·보안(검수) 방 가구 켬(광수 12/13 05:49 ⑨ '왜 아무도 없냐' — 사람 말고 가구로) */};/* 12/12 17:0x 팀장 나눔: 검수장·냉장냉동·상온·온라인 포장 = 매크로A 직원, 직원 시설·식당 = B2 직원(각자 새 파일 dept_b1*.js) — 그 파일이 생기면 여기서 한 줄로 부름. 그전엔 빈 방(벽·문만) */
const BACK_EXT=[];/* 다른 직원 파일이 DEPT_FOOD.backExt.push(fn(H,k) → true면 그림)로 붙음 */
const B1EXT_ON={back_check:1,back_cold:1,back_dry:1,back_pack:1,back_staff:1/* 직원 시설·식당 3D(dept_b1staff.js) — 12/12 팀장 허락(한도 9만 뒤), 배정 6,000 안 */};/* 둘레 2안 방 3D(직원 파일) 켜는 표 — 그 직원이 삼각형 8만 안에서 검사 통과하면 켬 */
const _req=n=>{try{return typeof require==='function'?require(n):null}catch(e){return null}};
function backRoom(H,k){for(const f of BACK_EXT)if(f(H,k))return true;
 if(B1EXT_ON[k]){const o=H.o,ds=(H.DOORS||[]).filter(d=>d.a===o.id||d.b===o.id);let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of o.r.p[0][0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
  if(k==='back_staff'){const S=G.DEPT_B1STAFF||_req('./dept_b1staff.js');if(S&&S.kindOf&&S.kindOf(o.n||'')){S.room(H,o,(H.maxRect&&o.ix&&H.maxRect(o.ix,.05))||[x0,z0,x1,z1],ds);return true}}/* 직원 시설·식당(B2 직원 파일) */
  const SK={back_check:'검수장',back_cold:'냉장',back_dry:'상온',back_pack:'포장'}[k];if(SK){const S=G.DEPT_B1STORE||_req('./dept_b1store.js');if(S&&S.rooms){S.rooms(H,[{k:SK,r:[x0,z0,x1,z1],doors:ds.map(d=>d.p),poly:o.r.p[0]}]);return true}}/* 검수장·냉장냉동·상온·포장(매크로A 직원 파일) */}
 if(!BACK_OWN[k])return true;const {o}=H;const PG=o.r.p[0];let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of PG[0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
 const ds=(H.DOORS||[]).filter(d=>d.a===o.id||d.b===o.id).map(d=>d.p);const placed=[];
 const ok=(r,pad)=>{pad=pad||.2;for(const [x,z] of [[r[0]-pad,r[1]-pad],[r[2]+pad,r[1]-pad],[r[0]-pad,r[3]+pad],[r[2]+pad,r[3]+pad],[(r[0]+r[2])/2,(r[1]+r[3])/2]])if(!H.pip(PG,x,z))return false;
  for(const p of ds){const cx=Math.max(r[0],Math.min(p[0],r[2])),cz=Math.max(r[1],Math.min(p[1],r[3]));if(Math.hypot(cx-p[0],cz-p[1])<2.6)return false}
  for(const q of placed)if(r[0]<q[2]+1.2&&r[2]>q[0]-1.2&&r[1]<q[3]+1.2&&r[3]>q[1]-1.2)return false;return true};
 const take=r=>{placed.push(r);return r};
 if(k==='back_cold'){let n=0;for(let x=x0+.8;x+8<=x1-.8&&n<3;x+=.25){const r=[x,z0+.35,x+8,z0+.35+6.5];if(!ok(r,.1))continue;coldRoom(H,take(r),n===0?'냉동실':'냉장실');n++;x+=8.8}
  return true}
 if(k==='back_waste'){const r=[x0+.6,z0+.4,x0+.6+10.5,z0+.4+3.3];if(ok(r,.1))wasteLite(H,take(r));return true}
 if(k==='back_dry'){let nb=0;const D=RING.DD*2,A=RING.AIS,B=RING.BAY;for(let v=z0+.4;v+D<=z1-3.2;v+=D+A){let us=null,run=0;const fl=()=>{if(run){const r=[us,v,us+run*B,v+D];take(r);rack(H,true,us,us+run*B,v,D)}run=0;us=null};
   for(let u=x0+.5;u+B<=x1-.5;u+=B){const r=[u,v,u+B,v+D];if(nb<60&&ok(r,.05)){if(us===null)us=u;run++;nb++}else fl()}fl()}
  return true}
 if(k==='back_check'){/* 검수장: 팔레트 놓는 칸(바닥 선) + 팔레트 짐 + 검수대(스테인리스 작업대) 2 + 저울 */
  {const r=[x0+1,z0+.8,x0+1+9,z0+.8+5.4];if(ok(r,.1)){take(r);for(const [u,v,L,W] of [[(r[0]+r[2])/2,r[1],9,.1],[(r[0]+r[2])/2,r[3],9,.1]])H.paintQ(u,v,1,0,L,W,.013,'#C9A85A');for(const x of [r[0],r[2]])H.paintQ(x,(r[1]+r[3])/2,0,1,5.4,.1,.013,'#C9A85A');
   const R=rng(91);for(let i=0;i<6;i++){if(R()<.25)continue;const px=r[0]+.3+i*1.45,pz=r[1]+.4+(R()*2|0)*2.5;H.box(px,pz,px+1.2,pz+1.0,0,.14,'#9b7b55',{blk:false});H.box(px+.05,pz+.05,px+1.15,pz+.95,.14,.5+R()*.8,['#b98b55','#DAD5CA','#E7E7E3'][(R()*3)|0],{blk:false})}}}
  for(let i=0;i<2;i++){const cx=x0+12.5+i*3.4,cz=z0+3.2;const r=[cx-1.2,cz-.4,cx+1.2,cz+.4];if(!ok(r,.6))continue;take(r);draw(H,'prep',{r,L:2.4,D:.8,n:[0,1],c:[cx,cz],rot:1,island:0},{},'prep')}
  return true}
 if(k==='back_office'){/* 사무·보안(검수) — 광수 12/13 ⑨: 검수 사무 책상 4(등 맞댄 2쌍, 모니터·키보드·사무 의자) · 보안 관제대(CCTV 모니터 벽 2×3 + 콘솔 + 의자) · 서류장 줄 · 검수대(탁상 저울) · 복합기. 문 앞 2.6 m 비움(ok), 방 밖으로 안 나감 */
  const DK='#E8E3DA',DKE='#8E8A82',SCR='#1E2226',GL='#FFF8EE'/* 화면 빛 = 허용 빛(따뜻한 흰) */;
  const ochair=(x,z,fx,fz)=>{const ux=-fz,uz=fx;H.cylA(H.A.solid,[x,.06,z],[x,.42,z],.03,5,'#55585D');H.obox(x,z,ux,uz,.6,.07,.03,.03,'#2B2D30',{blk:false});H.obox(x,z,fx,fz,.6,.07,.03,.03,'#2B2D30',{blk:false});/* 가스 기둥 + 다리 십자(바퀴 자리) */
   H.obox(x,z,ux,uz,.48,.46,.42,.08,'#3A3E44',{blk:false,top:'#4A4F56'});const b=[x-fx*.24,z-fz*.24];H.obox(b[0],b[1],ux,uz,.44,.07,.55,.55,'#3A3E44',{blk:false,top:'#4A4F56'});H.cylA(H.A.solid,[x-fx*.2,.48,z-fz*.2],[x-fx*.24,.58,z-fz*.24],.02,4,'#55585D');
   for(const s_ of [-1,1]){const a=[x+ux*.26*s_,z+uz*.26*s_];H.obox(a[0],a[1],fx,fz,.3,.05,.62,.04,'#2B2D30',{blk:false});H.cylA(H.A.solid,[a[0],.47,a[1]],[a[0],.62,a[1]],.015,4,'#55585D')}/* 팔걸이 */
   H.stamp(x,z,1,0,.3,.3);if(H.o)foot(H,'사무의자',[x,z],[ux,uz],.3,.3)};
  const monitor=(x,z,fx,fz,w)=>{const ux=-fz,uz=fx;H.obox(x,z,ux,uz,.22,.18,.75,.015,'#2B2D30',{blk:false});H.cylA(H.A.solid,[x,.76,z],[x,1.0,z],.02,4,'#2B2D30');H.obox(x+fx*.02,z+fz*.02,ux,uz,w,.03,.95,.34,SCR,{blk:false});
   const c=[x+fx*.037,z+fz*.037];H.face(H.A.glow,[[c[0]-ux*(w/2-.02),.97,c[1]-uz*(w/2-.02)],[c[0]+ux*(w/2-.02),.97,c[1]+uz*(w/2-.02)],[c[0]+ux*(w/2-.02),1.27,c[1]+uz*(w/2-.02)],[c[0]-ux*(w/2-.02),1.27,c[1]-uz*(w/2-.02)]],[fx,0,fz],GL)};/* 화면 빛 */
  const desk=(cx,cz,fx,fz)=>{/* 사무 책상 1.4×0.7(높이 0.72): 윗판 + 옆 판 다리 2 + 앞 가림판 + 서랍장 + 모니터·키보드 — fx,fz = 앉은 사람이 보는 쪽 */const ux=-fz,uz=fx;H.obox(cx,cz,ux,uz,1.4,.7,.70,.03,DKE,{blk:false,top:DK});
   for(const s_ of [-1,1]){const a=[cx+ux*.67*s_,cz+uz*.67*s_];H.obox(a[0],a[1],ux,uz,.04,.66,0,.7,'#B8B4AA',{blk:false,noTop:1})}{const b=[cx+fx*.3,cz+fz*.3];H.obox(b[0],b[1],ux,uz,1.3,.02,.3,.38,'#B8B4AA',{blk:false,noTop:1})}/* 다리 판·가림판 */
   {const d=[cx+ux*.45,cz+uz*.45];H.obox(d[0],d[1],ux,uz,.4,.55,0,.62,'#C9C5BC',{blk:false,top:'#D6D2C9'});for(const y of [.2,.4])H.obox(d[0]-fx*.278,d[1]-fz*.278,ux,uz,.36,.005,y,.01,'#8E8A82',{blk:false,noTop:1})}/* 서랍장 + 서랍 줄 */
   monitor(cx+fx*.18,cz+fz*.18,-fx,-fz,.56);{const k=[cx-fx*.08,cz-fz*.08];H.obox(k[0],k[1],ux,uz,.44,.14,.73,.02,'#2B2D30',{blk:false,top:'#3A3E44'})}{const m=[cx-fx*.08+ux*.32,cz-fz*.08+uz*.32];H.obox(m[0],m[1],ux,uz,.06,.1,.73,.02,'#2B2D30',{blk:false})}/* 키보드·마우스 */
   {const p=[cx-fx*.1-ux*.45,cz-fz*.1-uz*.45];H.obox(p[0],p[1],ux,uz,.3,.22,.73,.03,'#F4F1EA',{blk:false})}/* 서류 묶음 */
   ochair(cx-fx*.75,cz-fz*.75,fx,fz);H.stamp(cx,cz,ux,uz,.72,.37)};
  /* ① 검수 사무 책상 4: 방 남쪽 가운데, 2개씩 등 맞대 앉음(가림판끼리 붙음) — 줄 사이 1.8 m 길 */
  {const cx=(x0+x1)/2-.8,cz=z0+5.2;const r=[cx-1.45,cz-1.6,cx+1.45,cz+1.6];if(ok(r,.2)){take(r);let first=1;for(const s_ of [-1,1])for(const sz of [-1,1]){desk(cx+s_*.71,cz+sz*.36,0,-sz);if(first){H.mark('사무책상',cx,1.0,cz+1.1,0,1);first=0}}}}
  /* ② 보안 관제대: 동쪽 벽 — 벽에 CCTV 모니터 2단×3 + 아래 콘솔(2.4×0.8) + 의자 2 */
  {const wx=x1-.25,cz=z0+5.0;const r=[wx-1.9,cz-1.3,wx,cz+1.3];if(ok(r,.05)){take(r);H.box(wx-.8,cz-1.2,wx,cz+1.2,0,.74,'#C9C5BC',{top:'#4A4F56'});H.box(wx-.78,cz-1.15,wx-.76,cz+1.15,.1,.55,'#B8B4AA',{blk:false});
    for(let iy=0;iy<2;iy++)for(let iz=-1;iz<=1;iz++){const zc=cz+iz*.78,yc=1.3+iy*.5;H.box(wx-.06,zc-.37,wx,zc+.37,yc-.22,.44,SCR,{blk:false});H.face(H.A.glow,[[wx-.065,yc-.19,zc+.34],[wx-.065,yc-.19,zc-.34],[wx-.065,yc+.19,zc-.34],[wx-.065,yc+.19,zc+.34]],[-1,0,0],(iy+iz)%2?'#2B3440':'#F4F1EA')}/* 모니터 6(화면 빛 — 사람 없음, 화면만) */
    for(const dz of [-.55,.55]){const kz=cz+dz;H.box(wx-.45,kz-.22,wx-.31,kz+.22,.74,.02,'#2B2D30',{blk:false});ochair(wx-1.25,kz,1,0)}
    H.box(wx-.6,cz-.12,wx-.46,cz+.12,.74,.04,'#2B2D30',{blk:false});H.cylA(H.A.solid,[wx-.53,.78,cz],[wx-.53,.92,cz],.008,3,'#2B2D30');/* 무전기 충전대 + 안테나 */
    H.stamp(wx-.4,cz,1,0,.4,1.2);H.mark('보안관제대',wx-.6,1.4,cz,-1,0)}}
  /* ③ 서류장 줄: 서쪽 벽 남쪽(0.9×0.45×1.8 철제 서류장 4, 서랍 4단 손잡이) */
  {const wx=x0+.25,za=z0+.6;const r=[wx,za,wx+.47,za+3.7];if(ok(r,.05)){take(r);for(let i=0;i<4;i++){const z_=za+.05+i*.9;H.box(wx,z_,wx+.45,z_+.88,0,1.8,'#B8BAB8',{top:'#9C9C97'});for(let k=1;k<4;k++)H.face(H.A.solid,[[wx+.453,k*.45,z_+.03],[wx+.453,k*.45,z_+.85],[wx+.453,k*.45+.01,z_+.85],[wx+.453,k*.45+.01,z_+.03]],[1,0,0],'#7A7C7E');for(let k=0;k<4;k++)H.face(H.A.solid,[[wx+.455,k*.45+.3,z_+.34],[wx+.455,k*.45+.3,z_+.54],[wx+.455,k*.45+.33,z_+.54],[wx+.455,k*.45+.33,z_+.34]],[1,0,0],'#55585D')}H.stamp(wx+.23,za+1.85,1,0,.23,1.85);H.mark('서류장',wx+.6,1.0,za+1.85,1,0)}}
  /* ④ 검수대(탁상 저울·온도계·서류판 — 검수장과 같은 공용 물건) + 복합기: 서쪽 벽 북쪽(문 옆 2.6 m 밖) */
  {const S=G.DEPT_B1STORE||_req('./dept_b1store.js');const wx=x0+.25;for(let zc=z0+6.0;zc<=z1-3;zc+=.25){const r=[wx,zc-.9,wx+.82,zc+.9];if(!ok(r,.05))continue;take(r);if(S&&S.inspectTable)S.inspectTable(H,wx+.4,zc,0,-1);break}}
  {for(let xc=x1-.8;xc>=x0+1.5;xc-=.25){const r=[xc-.35,z0+.25,xc+.35,z0+.9];if(!ok(r,.05))continue;take(r);H.box(r[0],r[1],r[2],r[1]+.6,0,.95,'#E4E2DC',{top:'#3A3E44'});H.box(r[0]+.05,r[1]+.05,r[2]-.05,r[1]+.45,.95,.12,'#D6D4CE',{blk:false,top:'#5A5E64'});H.face(H.A.solid,[[r[0]+.06,.4,r[1]+.604],[r[2]-.06,.4,r[1]+.604],[r[2]-.06,.42,r[1]+.604],[r[0]+.06,.42,r[1]+.604]],[0,0,1],'#8E8A82');H.stamp(xc,r[1]+.3,1,0,.35,.3);H.mark('복합기',xc,1.0,r[1]+.3,0,1);break}}
  return true}
 if(k==='back_pack'){/* 온라인 주문 담기·포장: 포장대(오크 윗판·상자·테이프) 줄 + 대차(롤테이너) */let n=0;for(let z=z0+1.2;z+.9<=z1-1.2&&n<8;z+=2.6)for(let x=x0+1.2;x+2.4<=x1-1.2&&n<8;x+=4.2){const r=[x,z,x+2.4,z+.9];if(!ok(r,.4))continue;take(r);
   H.box(r[0],r[1],r[2],r[3],.86,.05,'#8A6B50',{top:'#A88B6A',blk:false});for(const [a,b] of [[r[0]+.08,r[1]+.08],[r[2]-.08,r[1]+.08],[r[0]+.08,r[3]-.08],[r[2]-.08,r[3]-.08]])H.cylA(H.A.solid,[a,0,b],[a,.86,b],.025,4,'#3A3836');H.stamp((r[0]+r[2])/2,(r[1]+r[3])/2,1,0,1.25,.5);
   const R=rng(n*13+5);for(let i=0;i<3;i++){const bx=r[0]+.25+i*.75,w=.35+R()*.25;H.box(bx,r[1]+.2,bx+w,r[1]+.2+w*.8,.91,.15+R()*.2,'#C9A06A',{blk:false,top:'#D8B07A'})}n++}
  for(let i=0;i<4;i++){const cx=x1-2-i*1.1,cz=z0+.6;if(ok([cx-.42,cz,cx+.42,cz+.64],.05)){take([cx-.42,cz,cx+.42,cz+.64]);rolltainer(H,cx,cz,i%2?1:2);H.stamp(cx,cz+.32,1,0,.42,.32)}}
  return true}
 if(k==='back_staff'){/* 직원 탈의·휴게: 사물함 줄(벽 쪽, 문짝 줄·이름표) + 긴 의자 + 휴게 식탁(4인) — 건물 전체 시설은 사물함 줄 더 많이 */const big=/건물 전체/.test(o.n||'');let nr=0;
  for(let z=z0+.5;z+.5<=z1-2&&nr<(big?8:3);z+=3.4){const L=Math.min(10,x1-x0-3),x=x0+1.2,r=[x,z,x+L,z+.5];if(!ok(r,.1))continue;take([r[0],r[1],r[2],r[3]+1.1]);H.box(r[0],r[1],r[2],r[3],0,1.9,'#B8BAB8',{top:'#9C9C97'});
   for(let u=r[0]+.6;u<r[2]-.05;u+=.6)H.face(H.A.fine,[[u,0,r[3]+.003],[u+.012,0,r[3]+.003],[u+.012,1.9,r[3]+.003],[u,1.9,r[3]+.003]],[0,0,1],'#7A7C7E');H.face(H.A.fine,[[r[0],.95,r[3]+.004],[r[2],.95,r[3]+.004],[r[2],.96,r[3]+.004],[r[0],.96,r[3]+.004]],[0,0,1],'#7A7C7E');
   H.box(r[0]+.4,r[3]+.55,r[2]-.4,r[3]+.85,.42,.05,'#A88B6A',{top:'#B89878'});nr++}/* 사물함 + 앞 긴 의자 */
  let nt=0;for(let z=z0+2;z<z1-1.5&&nt<(big?6:3);z+=2.8)for(let x=x1-2.2;x>x0+2&&nt<(big?6:3);x-=3.2){const r=[x-.95,z-1.0,x+.95,z+1.0];if(!ok(r,.3))continue;take(r);tset(H,x,z,'x',4,nt);nt++}
  return true}
 return true}
function ring(H){const {o}=H;const pg=o.r.p[0];const out=pg[0],hole=pg[1]||[];
 let X0=1e9,Z0=1e9,X1=-1e9,Z1=-1e9;for(const p of out){X0=Math.min(X0,p[0]);X1=Math.max(X1,p[0]);Z0=Math.min(Z0,p[1]);Z1=Math.max(Z1,p[1])}
 const RZ=RING.rampZ,RX=RING.rampX,WT=RING.WT,LOOP=RING.WALK+RING.CART,PER=RING.PER,XW=X1-WT,ZW=Z1-WT;/* XW·ZW = 흙막이 벽 안쪽 면 */
 const segD=(x,z)=>{let m=1e9;for(let k=0;k<hole.length;k++){const a=hole[k],b=hole[(k+1)%hole.length];const dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1;let t=((x-a[0])*dx+(z-a[1])*dz)/l2;t=Math.max(0,Math.min(1,t));m=Math.min(m,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz))}return m};
 const inHole=(x,z)=>hole.length&&H.pip([hole],x,z);
 const placed=[];
 const rectOK=(r,pad,clr)=>{const ok=(x,z)=>x>RX+.3&&z>RZ+.3&&x<XW-.05&&z<ZW-.05&&!inHole(x,z)&&segD(x,z)>=clr;
   for(let x=r[0];x<=r[2]+1e-6;x+=Math.max(.5,(r[2]-r[0])/Math.ceil((r[2]-r[0])/1)))for(const z of [r[1],r[3]])if(!ok(x,z))return false;
   for(let z=r[1];z<=r[3]+1e-6;z+=Math.max(.5,(r[3]-r[1])/Math.ceil((r[3]-r[1])/1)))for(const x of [r[0],r[2]])if(!ok(x,z))return false;
   for(const q of placed)if(r[0]<q[2]+pad&&r[2]>q[0]-pad&&r[1]<q[3]+pad&&r[3]>q[1]-pad)return false;return true};
 const take=r=>{placed.push(r);return r};
 // 1) 둘레 2안(광수 12/12 16:35): 램프 띠·남는 땅은 평면에서 '막음' 방(벽으로 막힘) — 여기서는 안 그림
 // 1b) 대차 자리 — 서쪽 화물 EV 문 남쪽, 서쪽 램프 벽에 붙여(이 10 m는 둘레 통로 대신 바로 옆 고리로 지나감)
 for(let z=-37.5;z<-8;z+=.5){const r=[RX+.35,z,RX+4.35,z+10];if(rectOK(r,.3,LOOP)){cartBay(H,take(r));break}}
 // 2) 흙막이 벽·둘레 통로 = 둘레 2안에서 '막음' 방 쪽 — 안 그림
 // 3) 고리(보행 띠·대차 통로) — 바닥 칠·선·화살표
 const h0=simp(hole,.12);const RZB=[];/* 이 고리에 그린 건널목(점선 끊기용) */
 {H.paintPoly([offP(h0,RING.WALK),h0],.011,'#7F9C7C');/* 보행 띠(초록) */
  /* 흰 가운데 선·노란 테 선 = 건널목 다 그린 뒤 4b)에서(건널목 위 끊음) */
  const c=offP(h0,RING.WALK+RING.CART/2);let acc=4;const rev=pArea(h0)>0;/* 한 방향(위에서 볼 때 반시계 — 건물을 왼쪽에 두고 돎) */
  for(let i=0;i<c.length;i++){const a=c[rev?(c.length-i)%c.length:i],b=c[rev?(c.length-i-1+c.length)%c.length:(i+1)%c.length];const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<1e-6)continue;
   const DZ=(H.DOORS||[]).filter(d=>d.a===o.id||d.b===o.id).map(d=>d.p);/* 건널목·정지선 자리(문 둘레 3.4 m)엔 대차 화살표 안 그림 */
   let s=acc;while(s<l){const ax_=a[0]+dx*s/l,az_=a[1]+dz*s/l;if(l>=2.6&&s>1.1&&s<l-1.1&&!DZ.some(q=>Math.hypot(q[0]-ax_,q[1]-az_)<3.4))(G.DEPT_B1BACK&&G.DEPT_B1BACK.cartArrow?G.DEPT_B1BACK.cartArrow(H,a[0]+dx*s/l,a[1]+dz*s/l,dx/l,dz/l):H.arrow(a[0]+dx*s/l,a[1]+dz*s/l,dx/l,dz/l,.015,1))/* 대차 길 = 작은 노랑 화살표(dept_b1back.js, 팀장 12/12 허락) */;s+=10}acc=s-l}}
 // 4) 문 앞(화물 EV·검품장): 보행 띠 건너는 줄무늬 + 7 m 비움
 /* 4) 건널목(12/12 광수 21:47 '횡단보도면 문이랑 마주보고'): 고리 바깥 방(후방 방·직원 시설) 문에서 대차 통로 3 m를 곧게 건너 매장 쪽 보행 띠까지 — 공용 zebra(줄무늬 = 대차 가는 방향과 나란, 문 가운데). 매장 쪽(안쪽) 문은 바로 보행 띠라 건널 곳 없음 → 안 그림(옛 코드는 줄무늬를 문 쪽으로 세워 보행 띠 위에 그렸음) */
 for(const d of (H.DOORS||[]).filter(d=>d.a===o.id||d.b===o.id)){const p=d.p;let n=null;for(const q of [[1,0],[-1,0],[0,1],[0,-1]])if(!inHole(p[0]+q[0]*.8,p[1]+q[1]*.8)&&inHole(p[0]-q[0]*.8,p[1]-q[1]*.8))n=q;
  if(!n){/* 바깥 쪽 문: 매장(구멍) 쪽 방향 찾기 */let best=null;for(const q of [[1,0],[-1,0],[0,1],[0,-1]]){for(let t=1;t<=6;t+=.25)if(inHole(p[0]+q[0]*t,p[1]+q[1]*t)){if(!best||t<best[1])best=[q,t];break}}
   if(best&&best[1]<=LOOP+.6&&H.zebra){let [q,tt]=best;{/* 13일 ㉖(광수 06:19 '딱 문 앞으로 오게'): 건너편(매장 쪽)에 문(화물·직원 EV 등)이 있으면 건널목을 두 문을 곧게 잇는 방향으로 — 축 방향으로만 그어 건너편 문과 0.7 m 어긋났음 */const ins=(H.DOORS||[]).filter(e=>e!==d&&(e.a===o.id||e.b===o.id)).map(e=>{const vx=e.p[0]-p[0],vz=e.p[1]-p[1],al=vx*q[0]+vz*q[1],la=-vx*q[1]+vz*q[0];return{e,al,la,l:Math.hypot(vx,vz)}}).filter(r=>r.al>tt-RING.WALK-.6&&r.al<tt+1.2&&Math.abs(r.la)<1.6).sort((a,b)=>Math.abs(a.la)-Math.abs(b.la));
     if(ins.length&&Math.abs(ins[0].la)>.03){const r=ins[0],u=[(r.e.p[0]-p[0])/r.l,(r.e.p[1]-p[1])/r.l],c=u[0]*q[0]+u[1]*q[1];if(c>.85){tt=tt/c;q=u}}}
    {/* 검사(13일 ㉖, 검사 64 확장): 건널목 줄 위 건너편 문은 가로 어긋남 0.1 m 안 */for(const e of (H.DOORS||[])){if(e===d||!(e.a===o.id||e.b===o.id))continue;const vx=e.p[0]-p[0],vz=e.p[1]-p[1],al=vx*q[0]+vz*q[1],la=-vx*q[1]+vz*q[0];if(al>tt-RING.WALK-.6&&al<tt+1.2&&Math.abs(la)<1.6)ZXW.push({from:d.a+'|'+d.b,to:e.a+'|'+e.b,off:+Math.abs(la).toFixed(2),chk:1})}}
    const st=.15,en=tt-RING.WALK,sp=tt-st;/* 12/12 22:3x 광수 '그린거야 만거야': 고리(대차길+보행 띠) 끝에서 끝까지 · 문 폭 전체 · 흰 줄무늬 폭 0.45 간격 0.45(5개 이상) · 양쪽 정지선 */if(en-st>1.2){const n=Math.floor((sp+.45)/.9+1e-6),L=n*.9,m=st+sp/2,W=Math.max(2.1,(d.w||1.8)+.3);/* 줄무늬마다 가로 길이 = 고리 안쪽만(clip) — 벽이 비스듬하면 끝 줄 한쪽 귀퉁이가 벽 밑·문 밑으로 0.5 m 삐져나와 흰 삼각으로 보였음(광수 12/13 10:2x ④, B1-08 뒷문). 줄 수·폭·간격은 그대로 */const sZ=[-q[1],q[0]],rr=H.regAt(p[0]+q[0]*m,p[1]+q[1]*m);const okP=(t,la)=>H.regAt(p[0]+q[0]*t+sZ[0]*la,p[1]+q[1]*t+sZ[1]*la)===rr;const clip=u=>{const t=m+u;const ok=la=>okP(t-.27,la)&&okP(t+.27,la)&&okP(t,la);let a=0,b=0;for(let la=0;la<=W/2+1e-6;la+=.05){if(!ok(la))break;b=la}for(let la=0;la>=-W/2-1e-6;la-=.05){if(!ok(la))break;a=la}if(b<W/2-1e-6)b-=.15;if(a>-W/2+1e-6)a+=.15;return[a,b]};H.zebra({x:p[0]+q[0]*m,z:p[1]+q[1]*m,ux:q[0],uz:q[1],L:L+1e-6,W,col:'#F6F5F0',clip},[p[0],p[1]]);RZB.push({x:p[0]+q[0]*m,z:p[1]+q[1]*m,ux:q[0],uz:q[1],L:Math.max(L,en-st)+.4,W:W+1.6});const s_=[-q[1],q[0]],cl=en-st,cm=st+cl/2;for(const sg of [-1,1]){const o=sg*(W/2+.75);H.paintQ(p[0]+q[0]*cm+s_[0]*o,p[1]+q[1]*cm+s_[1]*o,q[0],q[1],cl,.3,.0145,'#F6F5F0')}}}continue}
  const t=[-n[1],n[0]];
  const a=[p[0]-t[0]*1.8,p[1]-t[1]*1.8],b=[p[0]+t[0]*1.8+n[0]*7,p[1]+t[1]*1.8+n[1]*7];take([Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])])}
 // 4b) 고리 선(흰 가운데 선·노란 테 선) — 실제 도로처럼 건널목·정지선 위에서는 끊음(13일 팀장, 공용 onZebra 재사용). 전엔 고리 한 바퀴 띠(paintPoly)라 줄무늬 위를 지나갔음
 for(const [pts,w,col] of [[offP(h0,RING.WALK),.12,'#F2F0EA'],[offP(h0,LOOP-.06),.12,'#C9A85A']]){for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.01)continue;const ux=dx/l,uz=dz/l;
   const on=t=>!!(H.onZebra&&H.onZebra(a[0]+ux*t,a[1]+uz*t,.9));let s0=null;const n_=Math.max(1,Math.ceil(l/.1));for(let k=0;k<=n_;k++){const t=k*l/n_,cut=k===n_||on(t);if(!cut&&s0===null)s0=t;if(cut&&s0!==null){const t1=k===n_&&!on(t)?t:t-l/n_;const e0=s0===0?-w/2:0,e1=k===n_&&!on(t)?w/2:0;const m=(s0+e0+t1+e1)/2,L_=t1+e1-(s0+e0);if(L_>.02)H.paintQ(a[0]+ux*m,a[1]+uz*m,ux,uz,L_,w,.013,col);s0=null}}}}
 // 5) 쓰레기 길(뒤통로 1안): 쓰레기실 문 → 고리 건너 → E2 화물 EV 뒷문 — 갈색 점선 + 작은 화살표(바닥 칠)
 {const dw=(H.DOORS||[]).find(d=>(d.a===o.id||d.b===o.id)&&/B1-23/.test(d.a+d.b)),de=(H.DOORS||[]).find(d=>(d.a===o.id||d.b===o.id)&&/E2\.화물/.test(d.a+d.b));
  if(dw&&de){const a=dw.p,b=de.p,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);const inZ=(x,z)=>RZB.some(r=>{const vx=x-r.x,vz=z-r.z;return Math.abs(vx*r.ux+vz*r.uz)<=r.L/2&&Math.abs(-vx*r.uz+vz*r.ux)<=r.W/2})/* 13일 ㉖ 덧(팀장): 건널목(+정지선) 위에서는 갈색 점선을 끊음 — 건널목이 두 문을 곧게 이어 점선과 겹쳤음 */;for(let t=.3;t<l-.3;t+=.7)if(!inZ(a[0]+dx*(t+.2)/l,a[1]+dz*(t+.2)/l))H.paintQ(a[0]+dx*(t+.2)/l,a[1]+dz*(t+.2)/l,dx/l,dz/l,.4,.14,.0145,'#8A6B50');H.mark('쓰레기길',(a[0]+b[0])/2,.1,(a[1]+b[1])/2,dx/l,dz/l)}}
 // 6) 냉장·냉동·검수·상온·쓰레기·직원 시설은 둘레 2안 방(B1-18~25)에서 그림(backRoom)
 return true}
// 쓰레기실(가볍게, 12/12 본계정 B1b): 쓰레기 압축기(컨테이너·유압 실린더·투입구·조작 단추) · 종이 압축기(문·창) · 종이 덩이 4(깔판·눌린 줄·끈) · 분리수거 통 6(바퀴·뚜껑·그림판) · 배수구 · 호스 릴
function wasteLite(H,r){const fr=frame(H,{r,n:[0,1]});const {L,W3,P,FV,TOP,Q,NF,NU}=fr;const A=H.A;fr.stampAll();const G1='#4E6B66',G2='#3f5a55',BK='#2a2d31',YL='#c9a227';
 P(.2,4.2,.1,1.9,0,.1,'#3b4046',{noEnds:1});P(.3,3.4,.15,1.85,.1,1.5,G1,{top:'#5b7873'});for(let k=1;k<6;k++)FV(A.fine,.3+k*.5,.34+k*.5,1.853,.1,1.6,G2);/* 컨테이너 + 세로 보강 줄 */
 P(3.4,4.1,.25,1.75,.1,1.2,'#5d646b');P(3.5,4.4,.3,1.7,1.3,.6,'#7d8a88',{top:'#8a9694'});FV(A.glow,3.68,3.76,1.703,1.45,1.51,'#7FC79A');FV(A.glow,3.82,3.9,1.703,1.45,1.51,'#C9574A');FV(A.solid,3.62,4.28,1.703,1.62,1.7,BK);/* 유압 함 + 조작 단추·이름 띠 */
 for(const v of [.5,1.5]){H.cylA(A.solid,W3(.9,v,1.62),W3(2.9,v,1.62),.07,6,YL);H.cylA(A.fine,W3(1.6,v,1.62),W3(2.9,v,1.62),.04,4,'#C8C8C4')}/* 유압 실린더 2 */
 P(.3,1.1,.15,1.85,1.6,.35,'#5b7873',{top:G2});/* 위 투입구 */
 {const p=W3(2,1.0,0);H.mark('쓰레기압축기',p[0],1,p[2],0,1)}
 P(5.0,6.6,.1,1.3,0,2.4,'#6f7a78',{top:'#7d8886'});FV(A.solid,5.1,6.5,1.303,.35,1.65,'#5c6664');FV(A.solid,5.1,6.5,1.303,1.75,2.25,'#8a8f95');FV(A.fine,6.3,6.38,1.306,.9,1.2,BK);/* 종이 압축기 문·위 창·손잡이 */
 P(6.95,9.45,.12,1.08,0,.12,'#9b7b55',{top:'#a88660'});for(let k=0;k<4;k++){const u0=7.0+(k%2)*1.25,y0=.12+(k>>1)*.95,c=['#B89B6A','#A58A62','#C2A77A','#9C8A70'][k];P(u0,u0+1.15,.15,1.05,y0,.92,c,{top:'#c4a878'});
  for(const y of [.2,.42,.64])FV(A.fine,u0,u0+1.15,1.053,y0+y,y0+y+.025,'#9c8058');for(const s_ of [.3,.8])FV(A.fine,u0+s_,u0+s_+.04,1.056,y0,y0+.92,'#3b3f44')}/* 깔판 + 덩이(눌린 줄 3·끈 2) */
 {const p=W3(7.6,.6,0);H.mark('종이덩이',p[0],.9,p[2],0,1)}
 const bc=['#6F8FA8','#4E8C88','#8A6E55','#9b978f'];const v=2.55;for(let k=0,uu=.4;k<10&&uu+.65<L-.4;uu+=.95,k++){const c=bc[k%4];P(uu,uu+.6,v,v+.7,.06,.95,c,{top:shade(c,.9)});P(uu-.02,uu+.62,v-.02,v+.72,1.01,.05,shade(c,.8),{top:c});
  for(const a of [.1,.5])H.cylA(A.fine,W3(uu+a-.035,v+.6,.07),W3(uu+a+.035,v+.6,.07),.06,6,BK,true);/* 앞 바퀴 2 */
  FV(A.solid,uu+.12,uu+.48,v+.703,.34,.66,'#F4F1EA');const g=(a,y)=>[uu+.3+a,v+.706,y],kk=k%4;
  if(kk===0)Q(A.solid,[g(-.08,.42),g(.08,.42),g(0,.58)],NF,c);else if(kk===1){Q(A.solid,[g(-.035,.41),g(.035,.41),g(.035,.54),g(-.035,.54)],NF,c);Q(A.solid,[g(-.015,.54),g(.015,.54),g(.015,.6),g(-.015,.6)],NF,c)}else if(kk===2)Q(A.solid,[g(-.09,.43),g(.09,.43),g(.09,.57),g(-.09,.57)],NF,c);else Q(A.solid,[g(-.06,.41),g(.06,.41),g(.07,.56),g(-.07,.56)],NF,c)}/* 통마다 그림판(플라스틱 세모·병·종이·일반) */
 {const p=W3(.7,v+.35,0);H.mark('분리수거통',p[0],.6,p[2],0,1)}
 {const p=W3(L/2,2.2,0);H.paintQ(p[0],p[2],1,0,1.2,.3,.016,'#5d646b');for(let s_=-.5;s_<=.5;s_+=.2)H.paintQ(p[0]+s_,p[2],0,1,.28,.03,.02,BK)}/* 배수구 */
 {H.cylA(A.solid,W3(L-.6,.02,1.3),W3(L-.6,.22,1.3),.25,10,'#a82a22',true);H.cylA(A.fine,W3(L-.6,.22,1.3),W3(L-.6,.23,1.3),.12,6,BK,true)}}/* 호스 릴 */
// 겹쳐 꽂힌 쇼핑카트 줄(공용): 틀 fr(frame/frameR)의 u 0..L 방향으로 꽂음, 폭 D — 카트 수 = 길이에 맞춰 3~6
function cartNest(H,fr,L,D,mx){const A=H.A;
  /* 12/12 B1b 단계 3: 겹쳐 꽂힌 쇼핑카트 — 바구니 철망(뚫린 그림 판: 양옆·앞·뒤 + 아래 받침 망)·옆 틀(다리·가로대 그림 판)·손잡이 막대(빨간 손잡이 끝 카트)·바퀴 4 */
  const nc=mx?Math.max(1,Math.min(mx,Math.floor((L-.75)/.28)+1)):Math.max(3,Math.min(6,Math.floor((L-.7)/.28)));/* mx: 13일 ㉓ 마켓 입구 보관대는 길이만큼 꽉(옛 3~6 상한 없음) */const ms=[0,.25,0,.3];for(let i=0;i<nc;i++){const u=.15+i*.28,ua=u,ub=u+.55,va=.14,vb=D-.14,y0=.44,y1=.8;
   for(const [v,s_] of [[va,-1],[vb,1]]){const p=[[ua+.04,v,y0],[ub,v,y0],[ub,v,y1+.04],[ua,v,y1]].map(q=>fr.W3(...q));wq(p,s_>0?fr.NF:fr.NB,...ms)}
   for(const uu of [ua,ub]){const p=[[uu,va,y0],[uu,vb,y0],[uu,vb,uu===ub?y1+.04:y1],[uu,va,uu===ub?y1+.04:y1]].map(q=>fr.W3(...q));wq(p,fr.NR,...ms)}
   {const p=[[ua+.06,va,.16],[ub-.04,va,.16],[ub-.04,vb,.16],[ua+.06,vb,.16]].map(q=>fr.W3(...q));wq(p,[0,1,0],0,.25,0,.15)}/* 아래 받침 망 */
   for(const v of [va+.02,vb-.02]){H.cylA(A.fine,fr.W3(ub-.08,v,.1),fr.W3(ub-.01,v,y0),.012,3,'#9C9C97');H.cylA(A.fine,fr.W3(ua+.08,v,.1),fr.W3(ub-.08,v,.1),.012,3,'#9C9C97')}/* 옆 틀: 아래 레일 + 뒤 세움대 */
   for(const [uu,v] of [[ua+.1,va+.04],[ua+.1,vb-.04],[ub-.06,va+.04],[ub-.06,vb-.04]]){const q=fr.W3(uu,v,0);caster(q[0],q[2],.1)}
   H.cylA(A.solid,fr.W3(ub+.03,va-.01,y1+.12),fr.W3(ub+.03,vb+.01,y1+.12),.016,4,i===nc-1?'#C9574A':'#2B2D30')}/* 손잡이 */
}
// 공용 부품(12/12 B1b, 광수 11:34 '80점 넘은 물건은 공용 함수 하나로 모든 층'): DEPT_FOOD.PARTS로 다른 층에서도 부름 — 뚫린 그림 판(WQ)은 모든 층에서 begin/finish 됨
// 롤테이너 하나(모든 층 공용 — dept_build 대차실도 FD.rolltainer): 가운데 x cx, 앞 끝 z(0.84×0.64, x 방향 긴 쪽), cargo 0 빈 것 / 1 상자 / 2 흰 랩 짐
function rolltainer(H,cx,z,cargo){const A=H.A;foot(H,'롤테이너',[cx,z+.32],[1,0],.42,.32);const a=[cx-.42,z,cx+.42,z+.64],y0=.17,y1=1.7;H.box(a[0],a[1],a[2],a[3],.12,.05,'#4a4e53',{blk:false});
  for(const [x,zz] of [[a[0]+.08,a[1]+.08],[a[2]-.08,a[1]+.08],[a[0]+.08,a[3]-.08],[a[2]-.08,a[3]-.08]])caster(x,zz,.13);
  const S4=[[[a[0],a[1]],[a[2],a[1]],[0,0,-1]],[[a[2],a[3]],[a[0],a[3]],[0,0,1]],[[a[0],a[3]],[a[0],a[1]],[-1,0,0]],[[a[2],a[1]],[a[2],a[3]],[1,0,0]]];
  for(const [p,q,nr] of S4)wq([[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]],nr,...WMESH);/* 철망 네 면 */
  if(cargo===1)H.box(a[0]+.06,a[1]+.06,a[2]-.06,a[3]-.06,.17,.62,'#B89B6A',{blk:false,top:'#c4a878'});
  else if(cargo===2){H.box(a[0]+.06,a[1]+.06,a[2]-.06,a[3]-.06,.17,1.15,'#E4E4E0',{blk:false,top:'#ECECE8'});}/* 흰 랩 감은 짐 */}
// 평대차 하나(모든 층 공용 — FD.flatCart): 판 xa..xb × za..zb, 밀대는 zb 쪽
function flatCart(H,xa,xb,za,zb){const A=H.A;foot(H,'평대차',[(Math.min(xa,xb)+Math.max(xa,xb))/2,(Math.min(za,zb)+Math.max(za,zb))/2],[1,0],Math.abs(xb-xa)/2,Math.abs(zb-za)/2);H.box(xa,za,xb,zb,.13,.05,'#2b2d30',{blk:false,top:'#80858c'});/* 판(윗면 회색 미끄럼막이, 둘레 검은 고무 테) */
  for(const [x,z] of [[xa+.09,za+.09],[xb-.09,za+.09],[xa+.09,zb-.09],[xb-.09,zb-.09]])caster(x,z,.13);
  const zh=zb-.04,BL='#3E6FA8';for(const x of [xa+.05,xb-.05])H.cylA(A.solid,[x,.18,zh],[x,.98,zh],.014,4,BL);H.cylA(A.solid,[xa+.05,.98,zh],[xb-.05,.98,zh],.016,4,'#2b2d30');H.cylA(A.solid,[xa+.05,.55,zh],[xb-.05,.55,zh],.012,4,BL)}/* 밀대: 기둥 2 + 손잡이(검은 고무) + 가운데 살 */
// 대차 자리: 바닥 노란 칸 + 롤테이너(밑판·바퀴 4·철망 네 면 — 철망·바퀴는 뚫린 그림 판, 12/12 B1b 단계 2) + 평대차 2(고무 테 판·바퀴 4·파란 밀대)
function cartBay(H,r){const [x0,z0,x1,z1]=r;const L=z1-z0,W=x1-x0,Y='#C9A85A';const A=H.A;
 for(const x of [x0+.05,x1-.05])H.paintQ(x,(z0+z1)/2,0,1,L,.1,.013,Y);for(const z of [z0+.05,z1-.05])H.paintQ((x0+x1)/2,z,1,0,W,.1,.013,Y);H.stamp((x0+x1)/2,(z0+z1)/2,1,0,W/2,L/2);
 let k=0;for(let z=z0+.4;z+.64<z1-3.2&&k<4;z+=.8,k++)rolltainer(H,x0+.75,z,[1,0,2,0][k]);
 for(let z=z0+.4,j=0;j<2;z+=.8,j++)rolltainer(H,x0+1.75,z,j?0:1);
 H.mark('롤테이너',x0+.75,.9,z0+.75,1,0);
 flatCart(H,x0+.4,x0+1.1,z1-2.9,z1-1.7);flatCart(H,x0+1.45,x0+2.15,z1-2.9,z1-1.7);H.mark('평대차',x0+.75,.5,z1-2.3,1,0)}
// 팔레트 랙 한 줄(뒤붙임, 삼각형 아낌): 끝 틀만 상자, 안쪽 틀은 통로 쪽 기둥 면 · 가로보(주황) 2단 통로 쪽 면 · 짐(상자·흰 랩)은 통로 쪽 면, 맨 위 칸만 윗면, 바닥 단 팔레트 띠
function rack(H,ax,u0,u1,v,D,o){const n=Math.round((u1-u0)/RING.BAY),B=RING.BAY;const UP='#5d646b',BM='#e07b1f';
 if(o&&o.ss&&TQ){/* 냉장·냉동실 = 스테인리스 랙(광수 12/13 ⑩ '냉장·냉동실답게'): 그림 판 앞에 스테인리스 가로보 2·기둥 덧판(주황 가로보·짙은 기둥을 덮음) */const P=(u,w,y)=>ax?[u,y,w]:[w,y,u];for(const [w,nr,s] of [[v-.012,ax?[0,0,-1]:[-1,0,0],0],[v+D+.012,ax?[0,0,1]:[1,0,0],1]]){const fq=(a,b,y0,y1,c)=>{const pts=[P(a,w,y0),P(b,w,y0),P(b,w,y1),P(a,w,y1)];H.face(H.A.solid,(ax?s:!s)?pts:pts.reverse(),nr,c)};for(const yb of [1.19,2.39])fq(u0,u1,yb,yb+.14,'#CDD1D4');for(let k=0;k<=n;k++){const u=u0+B*k;fq(u-.055,u+.055,0,3.5,'#AEB3B7')}}}
 const P=(u,w,y)=>ax?[u,y,w]:[w,y,u];const nA=ax?[0,0,-1]:[-1,0,0],nB=ax?[0,0,1]:[1,0,0],nU0=ax?[-1,0,0]:[0,0,-1],nU1=ax?[1,0,0]:[0,0,1];const F_=(c,pts,nr)=>H.face(H.A.solid,pts,nr,c);
 H.stamp(ax?(u0+u1)/2:v+D/2,ax?v+D/2:(u0+u1)/2,1,0,ax?(u1-u0)/2:D/2,ax?D/2:(u1-u0)/2);
 if(TQ){/* 12/12: 앞면(기둥·가로보·팔레트·짐) = 그림 한 장(띠 15), 위 = 상자 윗면 그림 한 장, 끝 틀만 면 — 한 줄 약 100 → 30 삼각형 */
  const ID={W3:(x,y,z)=>[x,y,z]},vb0=(15*TXB+1)/TXH,vb1=(15*TXB+TXB-1)/TXH,k0=((Math.round(u0*3+v*7)%4)+4)%4*.25,ul=n/4;
  for(const [w,nr,s] of [[v-.005,nA,0],[v+D+.005,nB,1]]){const a=s?u1:u0,b=s?u0:u1;texQuv(ID,[P(a,w,0),P(b,w,0),P(b,w,3.5),P(a,w,3.5)],nr,k0+s*.5,k0+s*.5+ul,vb0,vb1)}
  {const R=rng(Math.round(u0*7+v*13)),GO=['#b98b55','#c9a06a','#DAD5CA','#A58A62','#E7E7E3'];for(const s of [0,1]){const um=u0+B*Math.max(1,Math.round(n*(.35+R()*.3)));for(const [a,b] of [[u0+.12,um-.12],[um+.12,u1-.12]]){if(b-a<.5)continue;const y=3.05+R()*.35,wa=s?v+D/2+.05:v+.06,wb=s?v+D-.06:v+D/2-.05;F_(GO[(R()*GO.length)|0],[P(a,wa,y),P(b,wa,y),P(b,wb,y),P(a,wb,y)],[0,1,0])}}}/* 위에서 본 짐 윗면(덩이 넷) */
  for(const k of [0,n]){const u=u0+B*k,ue=k?u+.05:u-.05,nr=k?nU1:nU0;for(const w of [v,v+D-.09])F_(UP,[P(ue,w,0),P(ue,w+.09,0),P(ue,w+.09,3.5),P(ue,w,3.5)],nr);
   for(const [y0,y1,f] of [[.3,1.5,0],[1.5,2.7,1]]){const wa=f?v+D-.09:v+.09,wb=f?v+.09:v+D-.09;F_(UP,[P(ue,wa,y0),P(ue,wa,y0+.06),P(ue,wb,y1+.06),P(ue,wb,y1)],nr)}}
  if(!H._rk){H._rk=1;H.mark('팔레트랙',ax?(u0+u1)/2:v+D/2,1.2,ax?v+D/2:(u0+u1)/2,ax?0:1,ax?1:0)}return}
 for(let k=0;k<=n;k++){const u=u0+B*k;for(const [w,nr] of [[v,nA],[v+D,nB]])F_(UP,[P(u-.05,w,0),P(u+.05,w,0),P(u+.05,w,3.5),P(u-.05,w,3.5)],nr);/* 기둥 앞면(통로 쪽) */
  if(k===0||k===n){const ue=k?u+.05:u-.05,nr=k?nU1:nU0;for(const w of [v,v+D-.09])F_(UP,[P(ue,w,0),P(ue,w+.09,0),P(ue,w+.09,3.5),P(ue,w,3.5)],nr);/* 끝 틀: 기둥 옆면 + 가새(사선 2·가로 1) */
   for(const [y0,y1,f] of [[.3,1.5,0],[1.5,2.7,1]]){const wa=f?v+D-.09:v+.09,wb=f?v+.09:v+D-.09;F_(UP,[P(ue,wa,y0),P(ue,wa,y0+.06),P(ue,wb,y1+.06),P(ue,wb,y1)],nr)}F_(UP,[P(ue,v+.09,3.3),P(ue,v+D-.09,3.3),P(ue,v+D-.09,3.36),P(ue,v+.09,3.36)],nr)}}
 for(const y of [1.2,2.4])for(const [w,nr] of [[v-.01,nA],[v+D+.01,nB]])F_(BM,[P(u0,w,y),P(u1,w,y),P(u1,w,y+.12),P(u0,w,y+.12)],nr);
 const R=rng(Math.round(u0*7+v*13));const GO=['#b98b55','#c9a06a','#DAD5CA','#A58A62','#E7E7E3'];
 for(const s of [0,1]){const wf=s?v+D-.06:v+.06,wb=s?v+D/2+.05:v+D/2-.05,nr=s?nB:nA,wp=s?v+D-.04:v+.04;
  F_('#9b7b55',[P(u0+.1,wp,.02),P(u1-.1,wp,.02),P(u1-.1,wp,.14),P(u0+.1,wp,.14)],nr);/* 바닥 단 팔레트 띠(줄 하나) */
  F_(GO[(R()*GO.length)|0],[P(u0+.12,wf,.15),P(u1-.12,wf,.15),P(u1-.12,wf,2.3),P(u0+.12,wf,2.3)],nr);/* 아래 두 단 짐 = 줄 하나에 면 하나(가로보가 앞에 걸려 두 단으로 보임) */
  const um=u0+B*Math.max(1,Math.round(n*(.35+R()*.3)));for(const [a,b] of [[u0+.12,um-.12],[um+.12,u1-.12]]){if(b-a<.5)continue;const h=.6+R()*.45,c=GO[(R()*GO.length)|0],y=2.52;
    F_(c,[P(a,wf,y),P(b,wf,y),P(b,wf,y+h),P(a,wf,y+h)],nr);F_(shadeR(c),[P(a,wf,y+h),P(b,wf,y+h),P(b,wb,y+h),P(a,wb,y+h)],[0,1,0])}}/* 맨 위 단: 덩이 둘(앞면 + 윗면) — 9단계: 랙 짐 삼각형 줄여 마켓 진열에 씀 */
 if(!H._rk){H._rk=1;H.mark('팔레트랙',ax?(u0+u1)/2:v+D/2,1.2,ax?v+D/2:(u0+u1)/2,ax?0:1,ax?1:0)}}
const shadeR=c=>{const n=parseInt(c.slice(1),16);const f=x=>Math.min(255,Math.round(x*1.06));return '#'+[f(n>>16),f((n>>8)&255),f(n&255)].map(v=>v.toString(16).padStart(2,'0')).join('')};
const rng=seed=>{let s=(seed>>>0)||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)};
// 냉장·냉동실(조립식 단열 패널 방): 흰 패널 상자 + 판 이음 줄 + 미닫이 스테인리스 문(고무 띠·발판 철판·긴 손잡이) + 문 위 경광등 + 문 옆 온도 표시창 + 위 실외기(12/12 B1b 단계 2)
// 냉동실은 문을 옆으로 열어 둠 → 안쪽 어둠 + 비닐 커튼(뚫린 그림 판)
function coldRoom(H,r,nm){const [x0,z0,x1,z1]=r;const P='#E7E7E3',ST='#A6A6A2',BK='#2B2D30';const h=3.0,A=H.A;const open=nm==='냉동실';
 const fz=(a,xa,xb,ya,yb,zz,c)=>H.face(a,[[xa,ya,zz],[xb,ya,zz],[xb,yb,zz],[xa,yb,zz]],[0,0,1],c);
 H.box(x0,z0,x1,z1,0,h,P,{top:'#DAD5CA'});for(let x=x0+1.2;x<x1-.1;x+=1.2)fz(A.fine,x-.012,x+.012,.02,h-.02,z1+.004,'#BDB9B0');fz(A.fine,x0,x1,.02,.14,z1+.003,'#9C9C97');/* 판 이음 줄 + 아래 걸레받이 철판 */
 const dc=(x0+x1)/2;fz(A.solid,dc-.86,dc+.86,2.3,2.38,z1+.005,ST);for(const x of [dc-.86,dc+.8])fz(A.solid,x,x+.06,0,2.3,z1+.005,ST);/* 문틀(스테인리스) */
 if(open){fz(A.solid,dc-.8,dc+.8,0,2.3,z1+.006,'#27303A');wq([[dc-.78,0,z1+.03],[dc+.78,0,z1+.03],[dc+.78,2.28,z1+.03],[dc-.78,2.28,z1+.03]],[0,0,1],...WCURT,.85);/* 안쪽 어둠 + 비닐 커튼 */
  H.box(dc+.8,z1+.07,dc+2.4,z1+.13,0,2.3,ST,{blk:false});fz(A.solid,dc+.8,dc+2.4,.02,.3,z1+.132,'#C8C8C4')}/* 옆으로 민 문 + 발판 철판 */
 else{H.box(dc-.8,z1,dc+.8,z1+.06,0,2.3,ST,{blk:false});const zf=z1+.062;fz(A.fine,dc-.8,dc+.8,2.26,2.3,zf,BK);for(const x of [dc-.8,dc+.76])fz(A.fine,x,x+.04,0,2.3,zf,BK);/* 고무 띠 */fz(A.solid,dc-.78,dc+.78,.02,.32,zf,'#C8C8C4');/* 발판 철판 */
  H.box(dc+.55,z1+.06,dc+.6,z1+.12,.9,.7,BK,{blk:false});for(const y of [.35,1.15,1.95])fz(A.solid,dc-.8,dc-.62,y,y+.16,zf+.002,'#6A6E72');fz(A.solid,dc+.42,dc+.66,1.12,1.22,zf+.003,'#8A8E92');fz(A.solid,dc+.46,dc+.62,1.14,1.2,zf+.005,BK)}/* 긴 손잡이 + 큰 경첩 3 + 걸쇠 판 */
 const tx=open?dc-1.25:dc+1.2;H.plate(A.solid,tx,1.6,z1+.03,0,1,.26,.16,.01,'#D8D6D0');H.plate(A.glow,tx,1.6,z1+.04,0,1,.18,.08,.01,open?'#C9574A':'#7FC79A');/* 온도 표시창(판 + 빛 숫자 칸) */
 H.cyl(dc,z1+.12,.07,2.42,.03,BK,{seg:6,blk:false});H.cyl(dc,z1+.12,.055,2.45,.1,'#FFF2A8',{seg:6,blk:false,acc:A.glow});/* 문 위 경광등 */
 for(const x of [x0+1.5,x1-2.5]){H.box(x,z0+1,x+1.2,z0+2.2,h,.7,'#B8BAB8',{blk:false,top:'#9C9C97'});H.cyl(x+.6,z0+1.6,.4,h+.71,.02,BK,{seg:6,blk:false})}
 H.mark(nm==='냉동실'?'냉동실':'냉장실',dc,1.2,z1+.1,0,1)}

// ---------- 푸드홀 주방 7곳(B1-05, 리모델링 1안 12/12 — 광수 22:13 승인): 둘레 고리 쪽 벽(뒤)을 따라 가게 7칸, 앞 카운터 = 좌석 광장 쪽, 칸 사이 가벽 2.4 m ----------
function kitchenRoom(H){const {o}=H;const pg=o.r.p[0][0];const N=pg.length;const back=[];
 for(let i=0;i<N;i++){const a=pg[i],b=pg[(i+1)%N];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05){back.push(0);continue}const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;let n=[-dz,dx];const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(H.regAt(mx+n[0]*.4,mz+n[1]*.4)!==o.ix)n=[dz,-dx];
  const ri=H.regAt(mx-n[0]*.5,mz-n[1]*.5);back.push(ri>=0&&H.REG[ri]&&H.REG[ri].id==='B1-13'?1:0)}
 /* 가장 긴 뒤쪽(둘레 고리) 이어진 변 사슬 */let best=null;for(let s0=0;s0<N;s0++){if(!back[s0]||back[(s0-1+N)%N])continue;const ch=[];let i=s0;while(back[i]&&ch.length<N){ch.push(i);i=(i+1)%N}const L=ch.reduce((t,k)=>t+Math.hypot(pg[(k+1)%N][0]-pg[k][0],pg[(k+1)%N][1]-pg[k][1]),0);if(!best||L>best.L)best={ch,L}}
 if(!best)return true;const P=[pg[best.ch[0]]].concat(best.ch.map(k=>pg[(k+1)%N]));const cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
 const at_=s=>{let i=1;while(i<P.length-1&&cum[i]<s)i++;const t=(s-cum[i-1])/((cum[i]-cum[i-1])||1);return[P[i-1][0]+(P[i][0]-P[i-1][0])*t,P[i-1][1]+(P[i][1]-P[i-1][1])*t]};
 const n=7,GW=.12,E=.15/* 양 끝 = 코어 벽에 붙임(구석 빈칸 없게) */,D=3.2,INS=.3;
 /* 직원 뒷문(둘레 고리 → 주방 줄, 광수 12/13 06:27 '매장을 들어 볼 곳이 많아야'): 뒤 사슬 위 문 자리에 폭 SW 직원 통로 칸(가게 없음) — 양옆 가벽, 앞은 낮은 카운터 + 여닫는 판 */
 let sd=null;const SW=2.2;{const dd=(H.DOORS||[]).find(d=>!d.skip&&((d.a===o.id&&d.b==='B1-13')||(d.b===o.id&&d.a==='B1-13')));if(dd){let bs=null;for(let s_=0;s_<=best.L;s_+=.05){const q=at_(s_),dq=Math.hypot(q[0]-dd.p[0],q[1]-dd.p[1]);if(!bs||dq<bs[1])bs=[s_,dq]}if(bs&&bs[1]<.6&&bs[0]>E+3&&bs[0]<best.L-E-3)sd=bs[0]}}
 let kL=n,w1,w2;if(sd!==null){kL=Math.max(1,Math.min(n-1,Math.round(n*(sd-E)/(best.L-2*E))));w1=(sd-SW/2-E-(kL+1)*GW)/kL;w2=(best.L-E-sd-SW/2-(n-kL+1)*GW)/(n-kL);if(Math.min(w1,w2)<2.6)sd=null}
 if(sd===null){kL=n;w1=w2=(best.L-2*E-(n+1)*GW)/n;if(w1<2.6)return true}
 const WI=i=>i<kL?w1:w2,S0=i=>i<kL?E+GW+i*(w1+GW):sd+SW/2+GW+(i-kL)*(w2+GW);/* 가게 i 시작·폭(통로 칸 = sd 가운데 폭 SW) */const w=w1;

 const inw=(p,q)=>{const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1;let nn=[-dz/l,dx/l];const m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(H.regAt(m[0]+nn[0]*1.5,m[1]+nn[1]*1.5)!==o.ix)nn=[-nn[0],-nn[1]];return{u:[dx/l,dz/l],n:nn,l}};
 const WALLC='#E4DFD6';
 if(sd!==null){const a0=sd-SW/2,a1=sd+SW/2;const p=at_(a0),q=at_(a1);const f=inw(p,q);const sag=.12;const cF=[(p[0]+q[0])/2+f.n[0]*(INS+sag+D-.35),(p[1]+q[1])/2+f.n[1]*(INS+sag+D-.35)];
  H.obox(cF[0],cF[1],f.u[0],f.u[1],SW-.9,.6,0,.95,'#5B4636',{top:'#E8E3DA'});/* 앞 낮은 카운터(통로 칸 앞을 막음) */const cL=[cF[0]+f.u[0]*((SW-.9)/2+.42),cF[1]+f.u[1]*((SW-.9)/2+.42)];H.obox(cL[0],cL[1],f.u[0],f.u[1],.8,.05,.05,.9,'#6a5241',{blk:false,top:'#7a6250'});/* 여닫는 판(직원만) */H.stamp(cF[0],cF[1],f.u[0],f.u[1],(SW-.9)/2,.3);
  H.paintQ&&H.paintQ((p[0]+q[0])/2+f.n[0]*(INS+1.2),(p[1]+q[1])/2+f.n[1]*(INS+1.2),f.u[0],f.u[1],SW-.3,.05,.011,'#C9A85A');if(!H.OBJS['주방직원통로'])H.mark('주방직원통로',cF[0],.9,cF[1],-f.n[0],-f.n[1])}
 const PS=[];for(let i=0;i<=kL;i++)PS.push(E+GW/2+i*(w1+GW));if(kL<n)for(let j=0;j<=n-kL;j++)PS.push(sd+SW/2+GW/2+j*(w2+GW));/* 가벽 자리(통로 칸 양옆 포함) */
 const _frontBad=i=>{const s0=S0(i),s1=s0+WI(i);const p=at_(s0),q=at_(s1);const f=inw(p,q);const c=[(p[0]+q[0])/2+f.n[0]*(INS+.12+D/2),(p[1]+q[1])/2+f.n[1]*(INS+.12+D/2)];for(let a=-.4;a<=.401;a+=.1)for(let d=.2;d<=1.5;d+=.26){const x=c[0]+f.u[0]*a*WI(i)+f.n[0]*(D/2+d),z=c[1]+f.u[1]*a*WI(i)+f.n[1]*(D/2+d);const ri=H.regAt(x,z);if(ri<0||!H.REG[ri]||(H.REG[ri].t==='core'&&!H.REG[ri].open))return 1}return 0};const NOST=[];for(let i=0;i<n;i++)NOST.push(_frontBad(i));
 for(let ii=0;ii<PS.length;ii++){const i=Math.min(ii,n);if((ii===0&&NOST[0])||(ii===PS.length-1&&NOST[n-1]))continue;/* 없앤 끝 가게 쪽 코어 옆 가벽도 뺌 *//* 가벽: 칸 사이·양 끝(뒤 벽에서 앞 카운터까지, 높이 2.4) */const s_=PS[ii];const p=at_(s_);const k_=Math.min(i,n-1),f0=inw(at_(S0(k_)),at_(S0(k_)+WI(k_))),q=at_(Math.min(best.L,s_+.5)),f1=inw(p,q);const f={u:f1.u,n:(f1.n[0]*f0.n[0]+f1.n[1]*f0.n[1]<0)?[-f1.n[0],-f1.n[1]]:f1.n,l:f1.l};/* 끝 가벽 방향은 옆 가게 칸 방향으로 맞춤(코어 옆에서 뒤집히던 것) */const PD=2.0;/* 가벽 = 뒤 벽 ~ 직원 통로 끝(앞 카운터 앞 모서리는 비움 — 안쪽으로 굽은 줄이라 앞이 좁아짐) */const c=[p[0]+f.n[0]*(INS+PD)/2,p[1]+f.n[1]*(INS+PD)/2];H.obox(c[0],c[1],f.n[0],f.n[1],PD+INS,GW,0,2.4,WALLC,{top:'#CFC9BE'});foot(H,'가벽',c,f.n,(PD+INS)/2,GW/2)}
 for(let i=0;i<n;i++){const s0=S0(i),s1=s0+WI(i);const p=at_(s0),q=at_(s1);const f=inw(p,q);const sag=.12;const c=[(p[0]+q[0])/2+f.n[0]*(INS+sag+D/2),(p[1]+q[1])/2+f.n[1]*(INS+sag+D/2)];
  if(NOST[i])continue;/* 가게 앞 손님 서는 자리(카운터 앞 1.5 m)가 코어(EV·계단) 벽에 막히면 그 가게는 안 둠 — 자리 비움(광수 12/13 10:26 ② 'EV 옆 구석 가게 어케 이용하라는 거지? 안 되면 없애') */
  const hx=Math.abs(f.u[0])*WI(i)/2+Math.abs(f.n[0])*D/2,hz=Math.abs(f.u[1])*WI(i)/2+Math.abs(f.n[1])*D/2;const seg={r:[c[0]-hx,c[1]-hz,c[0]+hx,c[1]+hz],L:f.l-.5,D,n:[+f.n[0].toFixed(6),+f.n[1].toFixed(6)],c,rot:1,island:0};draw(H,'stall',seg,{pal:GOODS},'stalls');/* 가게 뒤 벽 ~ 주방 줄 사이 틈(0.3~0.4 m) = 막음(사람 못 들어감) */{const bc=[(p[0]+q[0])/2+f.n[0]*(INS+sag)/2,(p[1]+q[1])/2+f.n[1]*(INS+sag)/2];H.stamp(bc[0],bc[1],f.u[0],f.u[1],WI(i)/2,(INS+sag)/2+.1)}}/* 가게 뒤 벽 ~ 주방 줄 사이 틈 = 막음 */
 return true}
// ---------- 푸드홀 좌석(B1-14·B1-15) — 2026-12-12 본계정 이어받기(배치표 4인 묶음 13개 → 실제 푸드코트 밀도) ----------
// 큰 길(1.8 m, 문↔문)은 HALL.paths로 먼저 비우고, 남은 블록을 4인(1.2×0.75)·2인(0.7×0.7) 식탁으로 채움: 식탁 끝 사이 1.2 m, 줄 사이(의자 등 사이) 1.3 m(RULES 1장 식탁 사이 1.2 m 이상).
// 의자 = 앉는 판 + 등받이 + 다리 4(가는 판) 24삼각형, 식탁 = 윗판 + 기둥 + 받침 — 삼각형 아끼려고 숨는 면(바닥 쪽)은 안 그림.
// 바닥 구분: 식탁 구역 = 밝은 대리석(M3) + 짙은 돌(M4) 0.08 m 테, 큰 길 = 테라조 그대로. (매단 등은 위에서 식탁을 가려 뺌)
const HALL={
 'B1-14':{paths:[[285.72,-12,287.52,10.2],[280,0,298,1.8],[298.5,-12,300,12]]/* 광장 가운데 남북 큰 길 3.0 m(양쪽 방 1.5씩) · 옆 남북 길 1.8 m(동과 거울, 12/13) */,ax:'z',
  grid:{strips:[[280,285.72],[287.52,298.5]],blocks:[[-11.7,0],[1.8,14]]},
  fix:[['tray',292.6,-11.25,5.6,0.8,0,'남'],['water',283.75,-11.35,3.0,0.6,0,'남']]},
 /* 동 = 서의 거울(축 x=300, 광수 12/13 10:11 좌우 대칭): 길·반납대·물·화분 바 모두 거울 자리 — 식탁은 서 배치를 거울로(hall grid.mirrorOf) */
 'B1-15':{paths:[[312.48,-12,314.28,10.2],[302,0,320,1.8],[300,-12,301.5,12]],ax:'z',
  grid:{mirrorOf:'B1-14',axis:300},
  fix:[['tray',307.4,-11.25,5.6,0.8,0,'남'],['water',316.25,-11.35,3.0,0.6,0,'남']]}};/* 리모델링 1안(12/12): 가게 6곳은 남서 둘레 푸드홀 주방 7곳(kitchenRoom)으로 옮김 — 여기는 좌석 광장 */
const CHC=['#5B4636','#6E5440','#8A6B50'],TOPC='#B89878',TOPE='#6E5440',LEG='#3A3836';/* 위에서 봐도 바닥과 구분되게 진한 나무(월넛·짙은 오크) */
const CHAIR_LEGS=[[-.18,.17],[.18,.17],[-.18,-.17],[.18,-.17]];
function chair(H,x,z,fx,fz,c){/* fx,fz = 앉은 사람이 보는 쪽(식탁 쪽) */const ux=-fz,uz=fx,A=H.A;if(H.o)foot(H,'의자',[x,z],[ux,uz],.21,.21);const P=(u,v,y)=>[x+ux*u+fx*v,y,z+uz*u+fz*v];
 H.obox(x,z,ux,uz,.42,.42,.43,.05,c,{blk:false,top:shade(c,1.12)});/* 앉는 판(두께 5 cm 테) */
 /* 12/12 B1b 단계 3: 등받이 = 뚫린 그림 판 한 장(옆 기둥·두툼한 위 가로대·세로 살 3·아래 가로대), 다리 = 네 옆면 그림 판(다리 2·가로대·위 테) — 앞뒤 다 보이는 판이라 다리 4개가 어느 쪽에서도 보임(광수 12/12 09:30, 검사 selfCheck). 상자·세모 기둥(40) → 20 삼각형 */
 wq([P(-.21,-.19,.45),P(.21,-.19,.45),P(.21,-.19,.88),P(-.21,-.19,.88)],[fx,0,fz],...WBACK,wtint(c));
 const lt=wtint(LEG),a=.2,b=.19;for(const [p,q] of [[[-a,.17],[a,.17]],[[a,-.17],[-a,-.17]],[[-.18,-b],[-.18,b]],[[.18,b],[.18,-b]]]){const n0=q[0]-p[0],n1=q[1]-p[1],L=Math.hypot(n0,n1);const nu=n1/L,nv=-n0/L;wq([P(p[0],p[1],0),P(q[0],q[1],0),P(q[0],q[1],.43),P(p[0],p[1],.43)],[ux*nu+fx*nv,0,uz*nu+fz*nv],...WLEG,lt)}}
function table(H,x,z,dx,dz,L,W){const A=H.A;H.obox(x,z,dx,dz,L,W,.70,.045,'#4A3A2C',{blk:false,top:TOPC});H.cylA(A.solid,[x,0,z],[x,.70,z],.045,4,LEG);/* 윗판(짙은 테)·기둥(뚜껑 없음 — 윗판에 가림) */
 H.obox(x,z,dx,dz,.62,.1,0,.05,LEG,{blk:false,noEnds:1});H.obox(x,z,-dz,dx,.62,.1,0,.05,LEG,{blk:false,noEnds:1});/* 받침 십자 다리(넓게) — 윗판 짙은 테 = 윗판 옆면 색(따로 띠 안 그림, 삼각형 아낌) */{const o2=-L*.3,cx_=x+dx*o2,cz_=z+dz*o2,nx_=-dz,nz_=dx;for(const s_ of [1,-1]){const b=[cx_+nx_*.025*s_,cz_+nz_*.025*s_];H.face(A.solid,[[b[0]-dx*.05,.74,b[1]-dz*.05],[b[0]+dx*.05,.74,b[1]+dz*.05],[cx_+dx*.05,.83,cz_+dz*.05],[cx_-dx*.05,.83,cz_-dz*.05]],[nx_*s_,.3,nz_*s_],'#F4F1EA')}}/* 번호 세움판 *//* 받침 십자 다리(12/12 B1b 단계 3) */
 const o=L*.3;H.obox(x+dx*o,z+dz*o,dx,dz,.1,.05,.74,.1,'#C8C8C4',{blk:false,noEnds:1,top:'#F4F1EA'})}/* 냅킨 통(스테인리스 + 위 흰 냅킨) */
/* 식탁 한 벌: 가운데(x,z), 긴 쪽 ax, 2인/4인. 몸체(의자까지) 막힘 찍음 */
function tset(H,x,z,ax,n,seed){const dx=ax==='x'?1:0,dz=ax==='x'?0:1;const L=n===6?1.8:n===4?1.2:.7,W=n===6?.8:n===4?.75:.7;table(H,x,z,dx,dz,L,W);const c=CHC[seed%CHC.length];
 const nx=-dz,nz=dx;const us=n===6?[-.6,0,.6]:n===4?[-.3,.3]:[0];/* 6인 = 1.8 m 식탁 + 양쪽 의자 3씩(리모델링 좌석 광장, 광수 12/12 22:13) */for(const u of us)for(const s of [-1,1])chair(H,x+dx*u+nx*s*(W/2+.2),z+dz*u+nz*s*(W/2+.2),-nx*s,-nz*s,c);
 if(H.o)foot(H,'식탁',[x,z],[dx,dz],L/2,W/2);H.stamp(x,z,dx,dz,L/2+.05,W/2+.62)}
/* 벤치 다리 틀(광수 12/13 05:42 ① '다리가 2개뿐·뒤가 뜸' — 모든 층 벤치 공용): 양 끝마다 앞·뒤 네모 다리 2 + 옆 가로대 → 어느 쪽에서 봐도 다리 4개. noBack = 뒤 다리는 등받이 기둥이 대신(벽 벤치) */
function benchLegs(H,x,z,dx,dz,L,D,h,col,o){o=o||{};const nx=-dz,nz=dx;const e=L/2-(o.ins||.12),f=D/2-.045;
 for(const s of [-1,1]){const ex=x+dx*s*e,ez=z+dz*s*e;for(const t of [-1,1]){if(o.noBack&&t<0)continue;H.obox(ex+nx*t*f,ez+nz*t*f,dx,dz,.045,.045,0,h,col,{blk:false,noTop:1})}
  H.obox(ex,ez,dx,dz,.035,2*f,.1,.035,col,{blk:false,noEnds:1})}}
/* 벽 벤치(광수 12/13 ①): 등을 벽에 붙임(벽 면 0.02 m 앞) — 월넛 좌판 살 4 · 뒤 기둥 2(바닥~등받이 위, 벽에 닿음) · 등받이 살 2 · 앞 다리 2 + 옆 가로대. c = 좌판 가운데, n = 앉은 사람이 보는 쪽 */
function wallBench(H,x,z,dx,dz,nx,nz,L,col){col=col||'#5B4636';const D=.46,top='#6A5241';
 for(let i=0;i<4;i++){const o=-D/2+.06+i*(D-.12)/3;H.obox(x+nx*o,z+nz*o,dx,dz,L,.095,.42,.04,col,{blk:false,top})}/* 좌판 살 */
 const e=L/2-.12,bv=-D/2+.03;for(const s of [-1,1]){const ex=x+dx*s*e,ez=z+dz*s*e;H.obox(ex+nx*bv,ez+nz*bv,dx,dz,.05,.05,0,.88,LEG,{blk:false})}/* 뒤 기둥(바닥~등받이) */
 for(const y of [.56,.74])H.obox(x+nx*(bv+.035),z+nz*(bv+.035),dx,dz,L,.03,y,.12,col,{blk:false,top})/* 등받이 살 2 */;
 benchLegs(H,x,z,dx,dz,L,D,.42,LEG,{noBack:1});H.obox(x+nx*bv,z+nz*bv,dx,dz,2*e,.03,.1,.035,LEG,{blk:false,noEnds:1});/* 뒤 가로대 */
 if(H.o!==undefined){foot(H,'벽벤치',[x,z],[dx,dz],L/2,D/2)}H.stamp(x,z,dx,dz,L/2,D/2)}
/* 긴 공용 식탁 + 벤치 한 벌(12/12 수용인원): 오크 윗판(짙은 테)·받침 다리 2(넓은 발)·양쪽 벤치(오크 판·다리 2). 좌석 0.6 m마다 — 좌석당 삼각형 약 5(4인 식탁의 1/6) */
function benchSet(H,x,z,ax,L,seed){const dx=ax==='x'?1:0,dz=ax==='x'?0:1,nx=-dz,nz=dx,A=H.A;const TW=.8,c=CHC[seed%CHC.length];
 H.obox(x,z,dx,dz,L,TW,.70,.045,'#4A3A2C',{blk:false,top:TOPC});for(const s of [-1,1]){const p=[x+dx*s*(L/2-.4),z+dz*s*(L/2-.4)];H.obox(p[0],p[1],dx,dz,.08,TW-.12,0,.70,LEG,{blk:false,noTop:1});H.obox(p[0],p[1],dx,dz,.1,TW-.04,0,.04,LEG,{blk:false,noEnds:1})}
 for(const s of [-1,1]){const b=[x+nx*s*(TW/2+.3),z+nz*s*(TW/2+.3)];H.obox(b[0],b[1],dx,dz,L-.1,.34,.42,.05,shade(c,.9),{blk:false,top:c});benchLegs(H,b[0],b[1],dx,dz,L-.1,.34,.42,LEG,{ins:.3});if(H.o)for(let u=-L/2+.3;u<L/2-.05;u+=.6)foot(H,'의자',[b[0]+dx*u,b[1]+dz*u],[dx,dz],.2,.17)}
 {const q=[x-dx*L*.3,z-dz*L*.3];H.obox(q[0],q[1],dx,dz,.1,.05,.745,.1,'#C8C8C4',{blk:false,noEnds:1,top:'#F4F1EA'})}/* 냅킨 통 */if(H.o)foot(H,'긴식탁',[x,z],[dx,dz],L/2,TW/2);
 H.stamp(x,z,dx,dz,L/2+.05,TW/2+.55)}
/* 손님 복도 벤치 섬(12/12 수용인원, 광수 18:55·19:16): 가운데 낮은 화분 상자 + 양쪽 벤치(3.0 m, 한쪽 5석) — 섬 양옆 1.9 m 길 비움, 문·승강기·에스컬레이터 3 m 안 안 둠, 섬끼리 7 m 띄움 */
function benchIsland(H,x,z,dx,dz){const nx=-dz,nz=dx,L=3.0;H.obox(x,z,dx,dz,L,.42,0,.48,'#8A6B50',{blk:false,top:'#4A3A2C'});
 const fr={W3:(u,v,y)=>[x+dx*u+nx*v,y,z+dz*u+nz*v],Q:(a,p,n,c)=>H.face(a,p.map(q=>[x+dx*q[0]+nx*q[1],q[2],z+dz*q[0]+nz*q[1]]),n,c)};for(let i=0;i<6;i++){const u=-L/2+.25+i*(L-.5)/5;lump(fr,H.A.solid,u,(i%2?.05:-.05),.48,.2,.16,.3+(i%3)*.08,GRN[i%GRN.length])}
 for(const s of [-1,1]){const b=[x+nx*s*.45,z+nz*s*.45];H.obox(b[0],b[1],dx,dz,L,.42,.42,.05,'#A88B6A',{blk:false,top:'#B89878'});benchLegs(H,b[0],b[1],dx,dz,L,.42,.42,LEG,{ins:.3});if(H.o!==undefined)for(let u=-L/2+.3;u<L/2-.05;u+=.6)foot(H,'의자',[b[0]+dx*u,b[1]+dz*u],[dx,dz],.2,.17)}
 H.stamp(x,z,dx,dz,L/2+.05,.7);H.mark('벤치섬',x,.5,z,nx,nz)}
/* ③④ 푸드홀 가게 앞 빈 띠(광수 12/13 06:12 '의자 안(60번), 복도 라인 한 줄은 빼고 한 줄만'): 가게 줄 곡선(가운데 300,−6)과 같은 원 반지름 26.7 m에 4인 식탁 한 줄 — 가게 앞 3 m 길·광장 쪽 복도 그대로, 식탁 사이 1.2 m. 가게 칸 FOOT·다른 가구와 1.3 m 띄움 */
// R11. X=260+x, Z=18-y. 기존 가게·간판·코어는 보존하고 홀에 닿는 가구만 비운다.
const gateB1={x0:260+23,x1:260+60,z0:18-14,z1:18-3.5};
function gateOverlap(x,z,rx,rz){
 return x+rx>gateB1.x0&&x-rx<gateB1.x1&&z+rz>gateB1.z0&&z-rz<gateB1.z1
}
function ringSeats(H){const at=H.at,code=H.code;if(!at||!code||!(H.F&&H.F.kind==='식품관'))return 0;const REG=H.REG||[];const kix=REG.findIndex(o=>o&&/푸드홀 주방/.test(o.n||''));if(kix<0)return 0;
 const okC=(x,z)=>{const k=at(x,z);return k>=0&&code[k]===2&&(H.reg?H.reg[k]:H.regAt(x,z))===0||k>=0&&code[k]===2&&H.regAt(x,z)===kix};
 const boxOK=(x,z,ux,uz,hl,hw)=>{for(let u=-hl;u<=hl+1e-6;u+=.25)for(let v=-hw;v<=hw+1e-6;v+=.25)if(!okC(x+ux*u-uz*v,z+uz*u+ux*v))return false;return true};
 const hit=(x,z,rad)=>FOOT.some(f=>Math.hypot(f.c[0]-x,f.c[1]-z)<rad+Math.max(f.hl,f.hw));
 const C=[299.97,-5.97],rr=26.7;let n=0,last=-1e9,sd=0;const got=[];
 for(let a=95;a<=185;a+=.25){const ar=a*Math.PI/180,arc=ar*rr;if(arc-last<2.6)continue;const x=C[0]+rr*Math.cos(ar),z=C[1]+rr*Math.sin(ar),ux=-Math.sin(ar),uz=Math.cos(ar);if(!boxOK(x,z,ux,uz,.9,1.13))continue;if(hit(x,z,1.3))continue;got.push([x,z,ux,uz]);last=arc}
 // 서쪽 원호의 끝 식탁 1벌은 줄의 접선과 4인 구성을 유지한 채 반지름을 1.3m 늘린다.
 for(const t of got){
  const [x,z,ux,uz]=t;
  if(!gateOverlap(x,z,Math.abs(ux)*.65+Math.abs(uz),Math.abs(uz)*.65+Math.abs(ux)))continue;
  const xx=x+uz*1.3,zz=z-ux*1.3;
  if(!boxOK(xx,zz,ux,uz,.75,.92))throw Error('B1 게이트 서쪽 식탁 자리');
  t[0]=xx;t[1]=zz;
 }
 for(const [x,z,ux,uz] of got){const nx=-uz,nz=ux;table(H,x,z,ux,uz,1.2,.75);const c=CHC[(sd++)%CHC.length];for(const u of [-.3,.3])for(const s_ of [-1,1])chair(H,x+ux*u+nx*s_*.575,z+uz*u+nz*s_*.575,-nx*s_,-nz*s_,c);foot(H,'식탁',[x,z],[ux,uz],.6,.375);H.stamp(x,z,ux,uz,.65,1.0);n++}
 if(got.length)H.mark('가게앞식탁',got[0][0],.7,got[0][1],-got[0][3],got[0][2]);H.RINGSEATS=n*4;if(typeof G!=='undefined')G.__ringSeats=n*4;return n*4}
/* 가게 앞 줄서기(광수 12/13 06:47 '줄서기 1안으로 모든 백화점에 공통적으로', RULES 4장 '가게 앞 줄서기') — 공용(모든 층):
   pts = 띠가 지나는 점들(계산대에서 1.2 m 앞, 첫 점 = 닫힌 끝(계산대·주문 쪽), 끝 점 = 줄 입구), bk = 띠에서 계산대 쪽 단위 방향(점마다 [x,z]) 또는 한 개.
   기둥 = 무거운 둥근 받침(검정, 고무 테) + 크롬 기둥 0.97 m + 샴페인 금색 머리(띠 감는 통) · 띠 = 차콜 5 cm(0.9 m 높이, 처지지 않게 팽팽) · 닫힌 끝은 띠로 계산대 앞까지 막음
   입구 = 기둥 위 작은 안내판(글자 없음 — 실제 크기 0.3×0.24) + 바닥 금색 선. 띠·기둥은 길찾기 격자에 막힘, 줄 안(폭 약 0.9 m)은 걷는 칸 그대로 → 입구로만 들어감 */
let QLANES=[];
function queueLane(H,pts,bk,o){o=o||{};const W=o.w||1.2,SS='#C9CCCE',GD='#B89B6A',CH='#2B2A28',BK='#26262A';const n=pts.length;if(n<2)return null;const B=i=>Array.isArray(bk[0])?bk[Math.min(i,bk.length-1)]:bk;
 const post=(x,z,sign)=>{H.cyl(x,z,.17,0,.03,BK,{seg:10,blk:false,top:'#3E3E44'});H.cylA(H.A.solid,[x,.03,z],[x,.92,z],.026,6,SS);H.cyl(x,z,.042,.92,.07,GD,{seg:8,blk:false,top:SS});H.stamp(x,z,1,0,.17,.17);
  if(sign){const b=B(n-1),ux=-b[1],uz=b[0];H.cylA(H.A.solid,[x,.99,z],[x,1.12,z],.012,4,SS);H.obox(x,z,ux,uz,.3,.025,1.12,.24,CH,{blk:false});for(const s of [-1,1])H.plate(H.A.solid,x+b[0]*s*.014,1.24,z+b[1]*s*.014,b[0]*s,b[1]*s,.26,.2,.004,'#F4F0E8')}};
 const belt=(p,q)=>{const dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz);if(L<.05)return;const ux=dx/L,uz=dz/L,c=[(p[0]+q[0])/2,(p[1]+q[1])/2];H.obox(c[0],c[1],ux,uz,L-.08,.012,.86,.05,CH,{blk:false,top:'#3A3A40'});H.stamp(c[0],c[1],ux,uz,L/2,.06);foot(H,'줄띠',c,[ux,uz],L/2,.05)};
 for(let i=0;i<n;i++)post(pts[i][0],pts[i][1],i===n-1);for(let i=0;i<n-1;i++)belt(pts[i],pts[i+1]);
 if(!o.open0){const b=B(0),p=pts[0],q=[p[0]+b[0]*(W-.12),p[1]+b[1]*(W-.12)];post(q[0],q[1]);belt(p,q)}/* 닫힌 끝: 계산대 앞까지(o.open0 = 첫 끝도 열림 — 받고 나가는 배식대 줄, 12/13) */
 {const b=B(n-1),p=pts[n-1],q=[p[0]+b[0]*(W-.1),p[1]+b[1]*(W-.1)],c=[(p[0]+q[0])/2,(p[1]+q[1])/2];H.paintQ(c[0],c[1],b[0],b[1],W-.1,.08,.007,GD)}/* 입구 바닥 금색 선 */
 let L=0;for(let i=1;i<n;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);const q={pts:pts.map(p=>p.slice()),bk:pts.map((_,i)=>B(i).slice()),w:W,L,room:o.room||(H.o&&H.o.id)||'',ppl:Math.floor(L/.55)};QLANES.push(q);
 const m=pts[n>>1];H.mark('줄서기',m[0],.9,m[1],-B(n>>1)[0],-B(n>>1)[1])/* 사진은 손님 쪽에서 */;return q}
/* 지하1층 식품관 줄 자리: 푸드홀 가게 7곳(stall) + 디저트 2(B1-07)·베이커리 2·커피(B1-08) 진열장 앞 — 가게들이 둥근 줄(가운데 C) 위라 띠도 같은 원을 따라 감. 계산대 앞면 반지름은 FOOT(가게 칸·진열장)에서 셈, 줄 길이 6 m 이하(약 8명) */
const inFoot=(x,z)=>FOOT.some(f=>f.n!=='줄띠'&&Math.abs((x-f.c[0])*f.u[0]+(z-f.c[1])*f.u[1])<f.hl&&Math.abs(-(x-f.c[0])*f.u[1]+(z-f.c[1])*f.u[0])<f.hw);
function shopQueues(H){if(!(H.F&&H.F.kind==='식품관'))return 0;const C=[299.97,-5.97],D2R=Math.PI/180;const pol=c=>[Math.hypot(c[0]-C[0],c[1]-C[1]),Math.atan2(c[1]-C[1],c[0]-C[0])/D2R];
 const arc=(r,a0,a1)=>{const L=Math.abs(a1-a0)*D2R*r,k=Math.max(1,Math.round(L/1.2)),ps=[],bs=[];for(let i=0;i<=k;i++){const a=(a0+(a1-a0)*i/k)*D2R;ps.push([C[0]+r*Math.cos(a),C[1]+r*Math.sin(a)]);bs.push([Math.cos(a),Math.sin(a)])}return[ps,bs]};
 const lane=(rf,a0,a1,room)=>{const rl=rf-1.2;const kp=(x,z)=>{const k=H.at(x,z);if(k<0||H.code[k]!==2)return false;const k2=H.at(C[0]+(x-C[0])*(rf-.15)/rl,C[1]+(z-C[1])*(rf-.15)/rl);if(!(k2>=0&&H.code[k2]===2))return false;/* 띠 바깥 사람 길 1.8 m(에스컬레이터 난간·벽·가구 없음) */const b=[(x-C[0])/rl,(z-C[1])/rl];for(let d=.45;d<=1.95;d+=.25){const qx=x-b[0]*d,qz=z-b[1]*d,kk=H.at(qx,qz);if(kk<0||H.code[kk]!==2||inFoot(qx,qz))return false}return true};const da=.3/rl/D2R*Math.sign(a1-a0);
  for(let t=0;t<40;t++){const [ps,bs]=arc(rl,a0,a1);const ok=ps.map(p=>kp(p[0],p[1]));if(ok.every(v=>v)){queueLane(H,ps,bs,{w:1.2,room});return 1}/* 옆 가게 진열대·벽에 닿는 끝은 줄여 맞춤(1.8 m 밑이면 안 둠) */if(!ok[0])a0+=da;if(!ok[ok.length-1])a1-=da;if(!ok[0]&&!ok[ok.length-1]&&ok.slice(1,-1).some(v=>!v))break;if(Math.abs(a1-a0)*D2R*rl<1.8)break}
  return 0};let n=0;
 const ST=FOOT.filter(f=>f.n==='stall');for(const f of ST){const [r,a]=pol(f.c);const rf=r-f.hw,h=(f.hl-.37)/(rf-1.2)/D2R,h1=(f.hl-.37-.5)/(rf-1.2)/D2R;n+=lane(rf,a+h,a-h1,f.room)}/* 입구 쪽 끝은 0.5 m 더 짧게 — 옆 가게 줄 닫힌 끝 띠와 사이가 0.6 m라 줄 입구·가게 안 직원 통로까지 갇혔음(광수 12/13 ⑤ 갇힌 바닥 검사가 찾음) → 사이 1.1 m *//* 가게 칸 앞(가벽 두께·끝 여유 빼고) */
 for(const [room,from] of [['B1-07',1],['B1-08',1]]){const cs=FOOT.filter(f=>f.room===room&&f.n==='case');if(!cs.length)continue;let rf=1e9,amin=1e9,amax=-1e9;for(const f of cs){const [r,a]=pol(f.c);rf=Math.min(rf,r-f.hw);const h=f.hl/r/D2R;amin=Math.min(amin,a-h);amax=Math.max(amax,a+h)}
  const ml=6.0/(rf-1.2)/D2R,a0=amax-.4/(rf-1.2)/D2R,a1=Math.max(amin+.4/(rf-1.2)/D2R,a0-ml);n+=lane(rf,a0,a1,room)}/* 큰 각(계산대·커피 바) 쪽이 닫힌 끝 */
 ringSeats2(H);staffLanes(H,[['B1-03','B1-02']]);return n}
/* 디저트·베이커리 앞 4인 식탁 한 줄(팀장 12/13 — 광수 ③④ '의자를 두려면 다 두던가' → 가게 앞 식탁 한 줄과 같은 원): 방 물건·줄을 다 놓은 뒤라 진열대·줄·에스컬레이터를 FOOT·격자로 피함.
   반지름 26.6 m(띠 바깥 사람 길 3.5 m), 각 40~95°, 식탁 사이 1.2 m, 에스컬레이터 끝 3.2 m 안 안 둠 */
function ringSeats2(H){const at=H.at,code=H.code;if(!at||!code||!(H.F&&H.F.kind==='식품관'))return 0;const REG=H.REG||[];const ok=new Set([0]);REG.forEach((o,i)=>{if(o&&/^B1-0[678]$/.test(o.id||''))ok.add(i)});/* 디저트 1(B1-06 트인 매장 앞 띠)도 — 12/13 광수 10:11 서쪽 끝 빈자리 */
 const okC=(x,z)=>{const k=at(x,z);return k>=0&&code[k]===2&&ok.has(H.reg?H.reg[k]:H.regAt(x,z))};
 const boxOK=(x,z,ux,uz,hl,hw)=>{for(let u=-hl;u<=hl+1e-6;u+=.25)for(let v=-hw;v<=hw+1e-6;v+=.25)if(!okC(x+ux*u-uz*v,z+uz*u+ux*v))return false;return true};
 const ESC=(H.R&&H.R.nav&&H.R.nav.escRail)||[];const hit=(x,z)=>FOOT.some(f=>Math.hypot(f.c[0]-x,f.c[1]-z)<1.3+Math.max(f.hl,f.hw))||QLANES.some(q=>q.pts.some(p=>Math.hypot(p[0]-x,p[1]-z)<3.4));
 const EI=new Set();REG.forEach((o,i)=>{if(o&&o.k==='esc')EI.add(i)});const escEnd=(x,z)=>{for(let dx=-3.4;dx<=3.4;dx+=.25)for(let dz=-3.4;dz<=3.4;dz+=.25){if(dx*dx+dz*dz>3.4*3.4)continue;const k=at(x+dx,z+dz);if(k>=0&&EI.has(H.reg?H.reg[k]:H.regAt(x+dx,z+dz)))return true}return false};/* 에스컬레이터 3.4 m 안 안 둠(타고 내리는 곳) */
 const C=[299.97,-5.97],rr=26.6;let n=0,last=-1e9,sd=0;const got=[];
 /* 줄 끝 벽 쪽 사람 길 1.8 m(광수 12/13 10:11 — S 코어 벽 옆 빈자리): 식탁 끝(긴 쪽)에서 1.8 m 안에 벽·막힌 칸이 있으면 안 둠. 식탁 사이는 1.2 m(RULES 1장 최소 — 옛 판 2.6 간격 = 1.4 m라 서쪽 끝 하나가 1 cm 모자랐음) */
 const endGap=(x,z,ux,uz)=>{for(const sg of [-1,1])for(const v of [-.9,0,.9])for(let u=.6;u<=.6+1.8+1e-6;u+=.2){const k=at(x+ux*u*sg-uz*v,z+uz*u*sg+ux*v);if(k<0||code[k]!==2)return false}return true};
 for(let a=40;a<=100;a+=.25){const ar=a*Math.PI/180,arc=ar*rr;if(arc-last<2.4)continue;const x=C[0]+rr*Math.cos(ar),z=C[1]+rr*Math.sin(ar),ux=-Math.sin(ar),uz=Math.cos(ar);if(!boxOK(x,z,ux,uz,.9,1.13))continue;if(hit(x,z)||escEnd(x,z)||!endGap(x,z,ux,uz))continue;got.push([x,z,ux,uz]);last=arc}
 for(const [x,z,ux,uz] of got){const nx=-uz,nz=ux;table(H,x,z,ux,uz,1.2,.75);const c=CHC[(sd++)%CHC.length];for(const u of [-.3,.3])for(const s_ of [-1,1])chair(H,x+ux*u+nx*s_*.575,z+uz*u+nz*s_*.575,-nx*s_,-nz*s_,c);foot(H,'식탁',[x,z],[ux,uz],.6,.375);H.stamp(x,z,ux,uz,.65,1.0);n++}
 H.RINGSEATS2=n*4;if(typeof G!=='undefined')G.__ringSeats2=n*4;return n*4}
/* 대면 매대 뒤 직원 통로 → 손질실 문(광수 12/13 ⑯ '손질은 어디서 하고' · 직원 4 손질실↔수산 문): 매대 뒤 통로(작업 카운터 0.7 m 앞, 폭 1.0 m) 끝에서 손질실 문까지 바닥에 직원 길(회색 테 두 줄, 폭 1.0 m)을 그리고
   길 위·문 앞에 물건이 없는지 검사. 공용 — pairs = [[매대 방, 손질실 방]] (매대 = FOOT 'case', 문 = 두 방 사이 문) */
let STAFFLN=[];
function staffLanes(H,pairs){if(!H.DOORS)return 0;let n=0;for(const [ra,rb] of pairs){const cs=FOOT.filter(f=>f.room===ra&&f.n==='case');const d=H.DOORS.find(d=>!d.skip&&((d.a===ra&&d.b===rb)||(d.a===rb&&d.b===ra)));if(!cs.length||!d)continue;
  const walk=(x,z)=>{const k=H.at(x,z);return k>=0&&H.code[k]===2};const dp=d.p;let dn=null;for(const v of [[1,0],[-1,0],[0,1],[0,-1]]){const q=[dp[0]+v[0]*.6,dp[1]+v[1]*.6];const ri=H.regAt(q[0],q[1]);if(ri>=0&&H.REG[ri]&&H.REG[ri].id===ra&&walk(q[0],q[1])){dn=v;break}}if(!dn)continue;/* 문에서 매대 방 쪽 */
  let best=null;for(const f of cs){const pn=[-f.u[1],f.u[0]];for(const sg of [1,-1]){const nn=[pn[0]*sg,pn[1]*sg];/* nn = 손님 쪽 */if(walk(f.c[0]-nn[0]*(f.hw+.4),f.c[1]-nn[1]*(f.hw+.4)))continue;/* 뒤가 벽(막힘)인 쪽이 뒤 */const off=-f.hw+1.2;/* 통로 가운데(뒤에서 0.7+0.5) */for(const su of [1,-1]){const e=[f.c[0]+nn[0]*off+f.u[0]*su*(f.hl+.1),f.c[1]+nn[1]*off+f.u[1]*su*(f.hl+.1)];const dd=Math.hypot(e[0]-dp[0],e[1]-dp[1]);if(!best||dd<best.dd)best={e,dd,u:[f.u[0]*su,f.u[1]*su]}}}}
  if(!best)continue;const D1=[dp[0]+dn[0]*.75,dp[1]+dn[1]*.75];/* 문 앞 */const e=best.e;
  /* ㄱ자: 통로 끝 → 통로 방향으로 문 앞 줄까지 → 옆으로 문 앞 → 문 */const along=best.u;const t=(D1[0]-e[0])*along[0]+(D1[1]-e[1])*along[1];const K=[e[0]+along[0]*t,e[1]+along[1]*t];const pts=[e,K,D1,[dp[0]+dn[0]*.05,dp[1]+dn[1]*.05]].filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>.05);
  for(let i=0;i<pts.length-1;i++){const p=pts[i],q=pts[i+1],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<.05)continue;const ux=(q[0]-p[0])/L,uz=(q[1]-p[1])/L,c=[(p[0]+q[0])/2,(p[1]+q[1])/2];for(const s_ of [-1,1])H.paintQ(c[0]-uz*s_*.5,c[1]+ux*s_*.5,ux,uz,L+(i<pts.length-2?1.0:0),.08,.0105,'#5E5B57')}/* 길 양쪽 짙은 회색 테(폭 1.0 m) */
  STAFFLN.push({ra,rb,pts:pts.map(p=>[+p[0].toFixed(2),+p[1].toFixed(2)]),door:dp});H.mark('직원길',K[0],.1,K[1],-along[0],-along[1]);n++}return n}
function staffLaneCheck(){const H=FOOTH;if(!STAFFLN.length)return{ok:true,name:'대면 매대 뒤 직원 길 → 손질실 문(정보)',detail:'없음'};const bad=[];const walk=(x,z)=>{const k=H.at(x,z);return k>=0&&H.code[k]===2};
 const inF=(x,z)=>FOOT.some(f=>!/줄띠/.test(f.n)&&Math.abs((x-f.c[0])*f.u[0]+(z-f.c[1])*f.u[1])<f.hl&&Math.abs(-(x-f.c[0])*f.u[1]+(z-f.c[1])*f.u[0])<f.hw);let Lt=0;
 for(const l of STAFFLN)for(let i=0;i<l.pts.length-2;i++){/* 마지막 토막(문 앞→문)은 문 검사가 봄 */const p=l.pts[i],q=l.pts[i+1],L=Math.hypot(q[0]-p[0],q[1]-p[1]);Lt+=L;const ux=(q[0]-p[0])/L,uz=(q[1]-p[1])/L;for(let t=0;t<=L;t+=.25)for(const w of [-.25,0,.25])/* 격자는 물건 둘레를 0.125 m 더 막고 칸(0.25 m)에 맞춰 실제 1.0 m가 0.5~0.75 m로 보임 */{const x=p[0]+ux*t-uz*w,z=p[1]+uz*t+ux*w;if(!walk(x,z)||inF(x,z)){bad.push(l.ra+'→'+l.rb+' ('+x.toFixed(1)+','+z.toFixed(1)+') 막힘');t=L+1;break}}}
 return{ok:!bad.length,name:'대면 매대 뒤 직원 통로가 손질실 문까지 끊김 없음(폭 1.0 m, 광수 12/13 ⑯)',detail:'직원 길 '+STAFFLN.length+'개 '+Lt.toFixed(1)+' m '+STAFFLN.map(l=>JSON.stringify(l.pts)).join(' ')+(bad.length?' · X '+bad.slice(0,6).join(' / '):'')}}
/* 줄서기 검사(RULES 4장 '가게 앞 줄서기'): 줄마다 ① 줄 안(띠~계산대) 걷는 칸 ② 띠 바깥 사람 길 1.8 m 이상 비어 있음(가구·막힘 없음 — 3.5 m까지 잰 값 보고) ③ 줄 길이 6.5 m 이하 */
function queueCheck(){const H=FOOTH;if(!QLANES.length)return{ok:true,name:'가게 앞 줄서기(정보)',detail:'줄 없음'};const bad=[],ws=[];
 const walk=(x,z)=>{const k=H.at(x,z);return k>=0&&H.code[k]===2};const inF=(x,z)=>FOOT.some(f=>f.n!=='줄띠'&&Math.abs((x-f.c[0])*f.u[0]+(z-f.c[1])*f.u[1])<f.hl&&Math.abs(-(x-f.c[0])*f.u[1]+(z-f.c[1])*f.u[0])<f.hw);
 for(const q of QLANES){let wmin=9;for(let i=0;i<q.pts.length-1;i++){const p=[(q.pts[i][0]+q.pts[i+1][0])/2,(q.pts[i][1]+q.pts[i+1][1])/2],b=[(q.bk[i][0]+q.bk[i+1][0])/2,(q.bk[i][1]+q.bk[i+1][1])/2];let d=.45;while(d<3.5&&walk(p[0]-b[0]*d,p[1]-b[1]*d)&&!inF(p[0]-b[0]*d,p[1]-b[1]*d))d+=.1;wmin=Math.min(wmin,d-.1);
   for(const t of [.4,.6,.85])if(!walk(p[0]+b[0]*t,p[1]+b[1]*t)){bad.push(q.room+' 줄 안 막힘');break}}
  ws.push(wmin.toFixed(1));if(wmin<1.8)bad.push(q.room+' 바깥 길 '+wmin.toFixed(1)+' m');if(q.L>6.5)bad.push(q.room+' 줄 '+q.L.toFixed(1)+' m')}
 return{ok:!bad.length,name:'가게 앞 줄서기: 줄 안 걷는 칸 · 띠 바깥 사람 길 1.8 m 이상 · 줄 6.5 m 이하(광수 12/13 06:47 1안)',detail:'줄 '+QLANES.length+'개(약 '+QLANES.reduce((t,q)=>t+q.ppl,0)+'명) · 바깥 길(m, 3.5까지 잼) '+ws.join(' ')+(bad.length?' · X '+bad.join(' / '):'')}}
function corrSeats(H){const at=H.at,code=H.code;if(!at||!code)return 0;ringSeats(H);const isHall=r=>{const o=H.REG&&H.REG[r];return !!o&&o.t==='core'&&o.k==='hall'};const walk=(x,z)=>{const k=at(x,z);if(k<0||code[k]!==2)return false;const r=H.regAt(x,z);return r===0||isHall(r)};/* 손님 복도 + 승강기·에스컬레이터 홀(12/12 광수 '엘리베이터 앞 쉬는 곳') */
 const pts=[...(H.DOORS||[]).filter(d=>!d.skip).map(d=>d.p),...(H.LINKS||[]).filter(l=>l.k==='ev'||l.k==='esc'||l.k==='stair').map(l=>l.door||l.p)];
 const pts2=(H.LINKS||[]).filter(l=>l.k==='esc').map(l=>l.p);
 const box_=(x,z,dx,dz,hl,hw,f)=>{for(let u=-hl;u<=hl+1e-6;u+=.25)for(let v=-hw;v<=hw+1e-6;v+=.25)if(!f(x+dx*u-dz*v,z+dz*u+dx*v))return false;return true};
 let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const pg of H.F.plate)for(const p of pg[0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
 const got=[];for(let z=z0;z<z1;z+=.5)for(let x=x0;x<x1;x+=.5)for(const [dx,dz] of [[1,0],[0,1]]){if(!walk(x,z))continue;if(pts.some(p=>Math.hypot(p[0]-x,p[1]-z)<5.5))continue;if(pts2.some(p=>Math.hypot(p[0]-x,p[1]-z)<9))continue;if(got.some(g=>Math.hypot(g[0]-x,g[1]-z)<7))continue;
   if(!box_(x,z,dx,dz,1.6,.7,walk))continue;/* 섬 몸 */if(!box_(x,z,dx,dz,1.6+1.0,.7+1.95,walk))continue;/* 양옆 1.9 m 길 */got.push([x,z,dx,dz]);if(got.length>=12)break}
 if(H.F&&H.F.kind==='식품관')got.length=0;/* 길 가운데 벤치 섬 = 손님 길 위 가구(광수 12/13 00:23·00:25 '길 가운데 저렇게') — 식품관에선 안 놓음(벽에 기댄 벤치만) */for(const [x,z,dx,dz] of got)benchIsland(H,x,z,dx,dz);
 /* 벽에 기댄 벤치(복도 폭이 섬을 못 놓을 때): 등 뒤 0.3 m가 벽, 앞 2.4 m가 걷는 복도(앉은 다리 0.5 + 길 1.8 남김) — 2.4 m(4석), 4 m 띄움, 문·승강기·계단 3 m 밖 */
 /* 에스컬 타고 내리는 끝(짧은 변) 3.5 m 안엔 벤치 안 둠(광수 12/13 — 에스컬 끝을 등진 벤치, RULES 4장 에스컬 앞 3 m) */const EE=[];for(const c of (H.F.cores||[]))for(const q of c.parts){if(q.k!=='esc')continue;const r=q.p[0][0];const es=r.map((p,i)=>{const b=r[(i+1)%r.length];return[Math.hypot(b[0]-p[0],b[1]-p[1]),(p[0]+b[0])/2,(p[1]+b[1])/2]}).sort((a,b)=>a[0]-b[0]);for(const e of es.slice(0,2))EE.push([e[1],e[2]])}
 const wb=[];for(let z=z0;z<z1;z+=.5)for(let x=x0;x<x1;x+=.5)for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){const dx=-nz,dz=nx;/* 벤치 길이 방향 */
   const cx=x,cz=z;if(!walk(cx,cz))continue;if(pts.some(p=>Math.hypot(p[0]-cx,p[1]-cz)<2.6))continue;if(EE.some(p=>Math.hypot(p[0]-cx,p[1]-cz)<3.5))continue;if(wb.some(g=>Math.hypot(g[0]-cx,g[1]-cz)<3.2)||got.some(g=>Math.hypot(g[0]-cx,g[1]-cz)<4))continue;
   const bx=cx-nx*.3,bz=cz-nz*.3;let back=true;for(let u=-1.2;u<=1.2;u+=.4){const k=at(bx+dx*u-nx*.3,bz+dz*u-nz*.3);if(k<0||code[k]===2){back=false;break}}if(!back)continue;/* 등 뒤 = 벽 */
   if(!box_(cx+nx*.05,cz+nz*.05,dx,dz,1.25,.25,walk))continue;if(!box_(cx+nx*1.45,cz+nz*1.45,dx,dz,1.25,1.15,walk))continue;/* 몸 + 앞 2.3 m */
   wb.push([cx,cz,dx,dz,nx,nz]);if(wb.length>=40)break}
 /* 복도 벤치 = 원래 모양·원래 자리(광수 12/13 10:19 '벽에 붙이라는 말은 안 했다, 기존 의자 모양도 바꿨다, 다리가 여전히 2개') — 옛 좌판·등판 그대로, 다리만 진짜 4개(양 끝 앞·뒤 따로, 0.05 m 네모) + 뒤 다리는 등판 위까지(등판 받침) + 아래 옆 가로대 */
 const WB=[];for(const [cx,cz,dx,dz,nx,nz] of wb){H.obox(cx,cz,dx,dz,2.4,.42,.42,.05,'#A88B6A',{blk:false,top:'#B89878'});H.obox(cx-nx*.19,cz-nz*.19,dx,dz,2.4,.05,.47,.38,'#8A6B50',{blk:false,noEnds:1});
  for(const s_ of [-1,1]){const ex=cx+dx*s_*1.05,ez=cz+dz*s_*1.05;H.obox(ex+nx*.16,ez+nz*.16,dx,dz,.05,.05,0,.42,LEG,{blk:false,noTop:1});H.obox(ex-nx*.19,ez-nz*.19,dx,dz,.05,.05,0,.85,LEG,{blk:false});H.obox(ex-nx*.015,ez-nz*.015,dx,dz,.035,.35,.1,.035,LEG,{blk:false,noEnds:1})}
  if(H.o!==undefined)for(let u=-.9;u<=.91;u+=.6)foot(H,'의자',[cx+dx*u,cz+dz*u],[dx,dz],.2,.17);H.stamp(cx,cz,dx,dz,1.25,.25);WB.push([cx,cz,dx,dz])}
 if(wb.length){const w=wb[0];H.mark('복도벤치',w[0],.5,w[1],w[4],w[5])}
 /* 복도 천장 줄 조명(12/12 광수 19:33 '조명·천장 디테일'): 손님 복도 가운데(양옆 1.2 m 걷는 칸)마다 6 m 간격 — 매단 줄 2 + 차콜 몸통 + 아래 빛 띠, 바닥 안 막음 */
 {const ls=[];for(let z=z0;z<z1;z+=1)for(let x=x0;x<x1;x+=1){if(!walk(x,z)||H.regAt(x,z)!==0)continue;if(ls.some(g=>Math.hypot(g[0]-x,g[1]-z)<6))continue;if(WB.some(b=>Math.abs((x-b[0])*b[2]+(z-b[1])*b[3])<1.2+1.4&&Math.abs(-(x-b[0])*b[3]+(z-b[1])*b[2])<1.6))continue;if(FOOT.some(f=>Math.hypot(f.c[0]-x,f.c[1]-z)<Math.max(f.hl,f.hw)+1.6))continue;/* 식탁·진열대 위도 같음(가게 앞 식탁 줄 ③) *//* 줄 조명이 벤치 바로 위에 오면 폰 각도에서 벤치에 꽂힌 막대처럼 보임(광수 12/13 ①) */for(const [dx,dz] of [[1,0],[0,1]]){if(box_(x,z,dx,dz,1.2,1.3,walk)){ls.push([x,z,dx,dz]);break}}if(ls.length>=40)break}
  for(const [x,z,dx,dz] of ls){
   if(gateOverlap(x,z,.9*Math.abs(dx)+.06*Math.abs(dz),.9*Math.abs(dz)+.06*Math.abs(dx)))continue;
   const nx=-dz,nz=dx,y=2.75;H.obox(x,z,dx,dz,1.8,.12,y,.06,'#2B2D30',{blk:false,noEnds:1});H.face(H.A.glow,[[x-dx*.85-nx*.05,y-.002,z-dz*.85-nz*.05],[x+dx*.85-nx*.05,y-.002,z+dz*.85-nz*.05],[x+dx*.85+nx*.05,y-.002,z+dz*.85+nz*.05],[x-dx*.85+nx*.05,y-.002,z-dz*.85+nz*.05]],[0,-1,0],'#FFF8EE');for(const t of [-.7,.7])H.cylA(H.A.fine,[x+dx*t,y+.06,z+dz*t],[x+dx*t,3.4,z+dz*t],.004,3,'#3A3836')}
  if(ls.length)H.mark('복도줄조명',ls[0][0],2.7,ls[0][1],0,1)}
 return got.length*10+wb.length*4}
/* 수유실·유모차 대여(12/12 수용인원): 입구 옆 유모차 대여 카운터 + 유모차 4 · 수유 칸 2(커튼·1인 소파) · 기저귀 교환대 2 · 싱크(정수기) · 가족 소파 · 바닥 부드러운 매트 — 문 앞 1.8 m 비움 */
function nurseRoom(H){const {o}=H;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of o.r.p[0][0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}{const mr=o.id==='B1-11'?[326.25,-40.75,331.50,-36.50]:H.maxRect&&o.ix!==undefined&&H.maxRect(o.ix,.05);/* 9차 화장실 가구 범위 고정. 옆 조리실 문을 막아도 세면대·의자는 같은 자리에 둔다. */if(mr){[x0,z0,x1,z1]=mr}}
 /* 정해 둔 배치(문 = 서쪽 벽 가운데): 북쪽 벽 동편 수유 칸 2 · 동쪽 벽 기저귀 교환대 2 · 남쪽 벽 싱크·정수기·가족 소파 · 서쪽 벽(문 북쪽) 유모차 대여 카운터 · 북쪽 벽 서편 유모차 3 줄 · 입구 바닥 표지 — 가운데는 비움 */
 const ds=(H.DOORS||[]).filter(d=>d.a===o.id||d.b===o.id).map(d=>d.p);const dp=ds[0]||[x0,(z0+z1)/2];const B=(a,b,c,d,y,h,col,top)=>H.box(a,b,c,d,y,h,col,{blk:false,top:top||col});const st=(a,b,c,d)=>H.stamp((a+c)/2,(b+d)/2,1,0,(c-a)/2,(d-b)/2);
 H.paintQ((x0+x1)/2,(z0+z1)/2,1,0,x1-x0-.2,z1-z0-.2,.006,'#EFE6D6');H.paintQ(dp[0]+.9,dp[1],1,0,1.2,1.4,.0075,'#BFD3DE');{const q=[dp[0]+.9,dp[1]];H.paintQ(q[0],q[1],1,0,.5,.12,.009,'#F4F1EA');H.paintQ(q[0],q[1],0,1,.5,.12,.009,'#F4F1EA')}/* 따뜻한 바닥 + 입구 하늘색 표지(십자 아기 표시) */
 for(let i=0;i<2;i++){const a=x1-.1-(i+1)*1.7,c=a+1.6,b=z0+.05,d=z0+1.85;B(a,b,a+.05,d,0,1.9,'#E8E3DA');B(c-.05,b,c,d,0,1.9,'#E8E3DA');B(a,b,c,b+.05,0,1.9,'#E8E3DA');B(a+.05,d-.04,c-.05,d,.12,1.7,['#C9AE8E','#B5C9B0'][i]);/* 칸막이 3면 + 커튼 */
  B(a+.35,b+.3,c-.35,b+1.0,0,.42,'#B89878','#C9AE8E');B(a+.35,b+.1,c-.35,b+.3,.42,.45,'#A88B6A');B(a+.25,b+.3,a+.35,b+1.0,.42,.2,'#A88B6A');B(c-.35,b+.3,c-.25,b+1.0,.42,.2,'#A88B6A');/* 1인 소파(팔걸이) */st(a,b,c,d)}
 for(let i=0;i<2;i++){const b=z0+2.15+i*1.15,d=b+1.0,a=x1-.75,c=x1-.05;B(a,b,c,d,0,.85,'#F4F1EA','#DCD7CE');B(a+.06,b+.06,c-.06,d-.06,.85,.07,'#9FC3D6','#B5D4E3');B(c-.04,b+.3,c,b+.7,1.2,.25,'#E9E4DA');st(a,b,c,d)}/* 기저귀 교환대 2 + 쿠션 + 벽 휴지함 */
 {const a=x0+2.4,c=a+1.4,b=z1-.62,d=z1-.05;B(a,b,c,d,0,.86,'#F4F1EA','#C8C8C4');B(a+.35,b+.12,a+.85,d-.1,.8,.06,'#9C9C97');H.cylA(H.A.fine,[a+.6,.86,d-.08],[a+.6,1.1,d-.08],.015,4,'#C8C8C4');B(c-.38,b+.05,c-.05,d-.05,.86,.48,'#E9E4DA','#6F8FA8');st(a,b,c,d)}/* 싱크·수전 + 정수기 */
 {const a=x1-3.0,c=a+2.1,b=z1-.9,d=z1-.05;if(a>x0+3.9){B(a,b,c,d,0,.42,'#8A9A7A','#9AAA8A');B(a,d-.22,c,d,.42,.45,'#7A8A6A');for(const u of [a,c-.12])B(u,b,u+.12,d,.42,.2,'#7A8A6A');st(a,b,c,d)}}/* 가족 소파 */
 {const a=x0+.05,c=x0+.65,b=z0+.15,d=Math.min(dp[1]-1.0,z0+1.6);B(a,b,c,d,0,1.0,OAK,'#E8E3DA');B(a+.1,b+.1,c-.1,b+.4,1.0,.3,'#2B2D30');st(a,b,c,d)}/* 유모차 대여 카운터 + 대여 화면 */
 for(let i=0;i<3;i++){const a=x0+.85+i*.7,c=a+.6,b=z0+.1,d=b+.9;if(c>x1-3.5)break;for(const [xa,za] of [[a+.08,b+.1],[c-.08,b+.1],[a+.08,d-.1],[c-.08,d-.1]])H.cyl(xa,za,.08,0,.03,'#2B2D30',{seg:6,blk:false});B(a+.05,b+.15,c-.05,d-.25,.35,.3,['#6F8FA8','#C9806A','#8A9A7A'][i]);H.cone(H.A.solid,[(a+c)/2,.65,b+.3],[(a+c)/2,.95,b+.3],.28,.05,6,'#4A4C50',false);H.cylA(H.A.fine,[a+.05,1.0,d-.05],[c-.05,1.0,d-.05],.015,4,'#2B2D30');st(a,b,c,d)}/* 유모차 줄 세움 */
 H.mark('수유실',(x0+x1)/2,1,(z0+z1)/2,0,1);return true}
/* 여자 화장실(추가, 12/12 수용인원): 칸(월넛 칸막이·문·변기) 줄 + 반대 벽 세면대 줄(거울) + 파우더 의자 — 칸 1.0 m, 칸 앞 1.5 m 비움 */
function wcRoom(H){const {o}=H;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of o.r.p[0][0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}{const mr=o.id==='B1-11'?[326.25,-40.75,331.50,-36.50]:H.maxRect&&o.ix!==undefined&&H.maxRect(o.ix,.05);/* 9차 화장실 가구 범위 고정. 옆 조리실 문을 막아도 세면대·의자는 같은 자리에 둔다. */if(mr){[x0,z0,x1,z1]=mr}}
 const ds=(H.DOORS||[]).filter(d=>d.a===o.id||d.b===o.id).map(d=>d.p);const dp=ds[0]||[x0,z0];const WN='#5B4636';let n=0;
 /* 칸 줄 = 문에서 가장 먼 벽(문 반대쪽), 세면대 = 문 쪽 벽 옆 */const dW=Math.abs(dp[0]-x0),dE=Math.abs(x1-dp[0]),dN=Math.abs(dp[1]-z0),dS=Math.abs(z1-dp[1]);const far=[['W',dW],['E',dE],['N',dN],['S',dS]].sort((a,b)=>b[1]-a[1])[0][0];
 const alongZ=far==='W'||far==='E';const u0=(alongZ?z0:x0)+.15,u1=(alongZ?z1:x1)-.15;const vw=far==='W'?x0:far==='E'?x1:far==='N'?z0:z1,sg=far==='W'||far==='N'?1:-1;
 const P=(u,v)=>alongZ?[vw+sg*v,u]:[u,vw+sg*v];
 for(let u=u0;u+1.0<=u1;u+=1.0){const a=P(u,.05),b=P(u+1.0,1.5);const xa=Math.min(a[0],b[0]),xb=Math.max(a[0],b[0]),za=Math.min(a[1],b[1]),zb=Math.max(a[1],b[1]);
  const p0=P(u,.05),p1=P(u,1.5);H.box(Math.min(p0[0],p1[0])-.02,Math.min(p0[1],p1[1])-.02,Math.max(p0[0],p1[0])+.02,Math.max(p0[1],p1[1])+.02,.1,2.0,WN,{blk:false,top:WN});/* 옆 칸막이 */
  const f0=P(u+.08,1.5),f1=P(u+.92,1.5);H.box(Math.min(f0[0],f1[0])-.02,Math.min(f0[1],f1[1])-.02,Math.max(f0[0],f1[0])+.02,Math.max(f0[1],f1[1])+.02,.1,1.95,'#8A6B50',{blk:false,top:'#A88B6A'});/* 문(밝은 월넛) */
  const t=P(u+.5,.4),tk=P(u+.5,.12);H.cyl(t[0],t[1],.2,0,.42,'#F4F1EA',{seg:8,blk:false,top:'#FFFFFF'});H.box(tk[0]-.22,tk[1]-.1,tk[0]+.22,tk[1]+.1,.3,.45,'#F4F1EA',{blk:false,top:'#E9E4DA'});const hd=P(u+.85,1.52);H.box(hd[0]-.03,hd[1]-.03,hd[0]+.03,hd[1]+.03,.95,.12,'#B89B6A',{blk:false});/* 변기(둥근 몸통 + 물통) + 문 손잡이 */
  H.stamp((xa+xb)/2,(za+zb)/2,1,0,(xb-xa)/2-.02,(zb-za)/2-.02);n++}
 {const p0=P(u0+n*1.0,.05),p1=P(u0+n*1.0,1.5);H.box(Math.min(p0[0],p1[0])-.02,Math.min(p0[1],p1[1])-.02,Math.max(p0[0],p1[0])+.02,Math.max(p0[1],p1[1])+.02,.1,2.0,WN,{blk:false})}
 if(H.WCSTAT)H.WCSTAT[o.id]={n:o.n,sex:/남자/.test(o.n)?'m':'f',guest:true,stall:n,uri:0,sink:3};/* 칸 수 기록 — dept_build 검사 법 제7조(층 전체 여 칸 ≥ 남 칸+소변기, 12/13) */
 /* 세면대 줄(3 볼)·거울·핸드드라이어·파우더 의자 2: 칸 줄과 직각인 벽(문에서 먼 쪽) 가운데 */{const B=(a,b,c,d,y,h,col,top)=>H.box(a,b,c,d,y,h,col,{blk:false,top:top||col});
  const cand=alongZ?[['N',z0],['S',z1]]:[['W',x0],['E',x1]];const pick=cand.sort((a,b)=>{const da=alongZ?Math.abs(dp[1]-a[1]):Math.abs(dp[0]-a[1]),db=alongZ?Math.abs(dp[1]-b[1]):Math.abs(dp[0]-b[1]);return db-da})[0];
  const sgw=pick[0]==='N'||pick[0]==='W'?1:-1,w0=pick[1];const mid=alongZ?(x0+x1)/2-(far==='W'?-.6:.6):(z0+z1)/2;const Lc=2.4;
  const R_=(u0,u1,v0,v1)=>alongZ?[Math.min(u0,u1),w0+sgw*Math.min(v0,v1),Math.max(u0,u1),w0+sgw*Math.max(v0,v1)]:[w0+sgw*Math.min(v0,v1),Math.min(u0,u1),w0+sgw*Math.max(v0,v1),Math.max(u0,u1)];
  const fix=r=>[Math.min(r[0],r[2]),Math.min(r[1],r[3]),Math.max(r[0],r[2]),Math.max(r[1],r[3])];
  let r=fix(R_(mid-Lc/2,mid+Lc/2,.05,.6));B(r[0],r[1],r[2],r[3],0,.82,'#5B4636','#E8E3DA');H.stamp((r[0]+r[2])/2,(r[1]+r[3])/2,1,0,(r[2]-r[0])/2,(r[3]-r[1])/2);
  for(let k=0;k<3;k++){const u=mid-Lc/2+.4+k*.8;const q=fix(R_(u-.2,u+.2,.15,.45));B(q[0],q[1],q[2],q[3],.8,.04,'#FFFFFF');const t=fix(R_(u-.02,u+.02,.07,.12));B(t[0],t[1],t[2],t[3],.82,.2,'#B89B6A')}/* 흰 볼 3 + 샴페인 수전 */
  r=fix(R_(mid-Lc/2+.1,mid+Lc/2-.1,.02,.04));B(r[0],r[1],r[2],r[3],1.05,.85,'#BCC6C4');/* 거울 */
  r=fix(R_(mid+Lc/2+.35,mid+Lc/2+.65,.02,.2));B(r[0],r[1],r[2],r[3],1.0,.35,'#C8C8C4','#A6A6A2');/* 핸드드라이어 */
  for(const du of [-.5,.5]){const c=alongZ?[mid+du,w0+sgw*1.25]:[w0+sgw*1.25,mid+du];H.cyl(c[0],c[1],.18,.42,.06,'#C9AE8E',{seg:8,blk:false});H.cylA(H.A.solid,[c[0],0,c[1]],[c[0],.42,c[1]],.025,4,'#B89B6A')}/* 파우더 의자 2 */}
 H.LABELS.push({t:'@woman',x:dp[0],z:dp[1]-1.2,y:1.6,w:.2,kind:'wall',nx:-1,nz:0,fg:'#ffffff',g:0,small:1});H.mark('여자화장실추가',(x0+x1)/2,1,(z0+z1)/2,0,1);H.WCX=n;return true}
/* 가게 안 빈 바닥에 2인 비스트로 더(12/12 수용인원, 광수 19:33 '디저트·카페 좌석 최대'): 몸 1.5×0.7 + 둘레 1.2 m 걷는 칸·방 안·문 2.4 m 밖일 때만 */
function fillBistro(H,max,mg){mg=mg||1.2;const {o}=H;const at=H.at,code=H.code;if(!at||!code)return;const DS=(H.DOORS||[]).filter(d=>d.a===o.id||d.b===o.id),ds=DS.map(d=>d.p);
 const inW=(x,z)=>{const k=at(x,z);return k>=0&&code[k]===2&&H.regAt(x,z)===o.ix};
 /* 12/12 빈 바닥 채우기(광수 21:56): 문에서 방 안쪽 곧은 통로 2.0 m(6 m) + 복도 아닌 문(홀·옆 가게·에스컬레이터)에서 가장 가까운 복도 문까지 지나가는 길 2.0 m 비움 — 사람 길 1.8 지킴 */
 const DC=[];for(const p of ds)for(const n of [[1,0],[-1,0],[0,1],[0,-1]])if(inW(p[0]+n[0]*.8,p[1]+n[1]*.8)){DC.push([p,n]);break}
 const SG=[];const cor=DS.filter(d=>/corridor/.test(d.a+'|'+d.b));for(const d of DS){if(/corridor/.test(d.a+'|'+d.b)||!cor.length)continue;let b=null,bd=1e9;for(const c of cor){const l=Math.hypot(c.p[0]-d.p[0],c.p[1]-d.p[1]);if(l<bd){bd=l;b=c}}SG.push([d.p,b.p])}
 const clear=(x,z)=>DC.some(([p,n])=>{const t=(x-p[0])*n[0]+(z-p[1])*n[1],l=Math.abs(-(x-p[0])*n[1]+(z-p[1])*n[0]);return t>-1&&t<6&&l<1.0+(n[0]?.35:.75)})||SG.some(([a,b])=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;for(let t=0;t<=L;t+=.25){const px=a[0]+(b[0]-a[0])*t/L,pz=a[1]+(b[1]-a[1])*t/L;if(Math.abs(px-x)<1.75&&Math.abs(pz-z)<1.35)return true}return false});let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of o.r.p[0][0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
 const got=[];for(let z=z0+1;z<z1-1&&got.length<max;z+=.5)for(let x=x0+1;x<x1-1&&got.length<max;x+=.5){if(ds.some(p=>Math.hypot(p[0]-x,p[1]-z)<2.6))continue;if(clear(x,z)||FOOT.some(f=>{if(f.room!==o.id)return false;const dx=x-f.c[0],dz=z-f.c[1];const ex=Math.abs(f.u[0])*.75+Math.abs(f.u[1])*.35,ez=Math.abs(f.u[1])*.75+Math.abs(f.u[0])*.35;return Math.abs(dx*f.u[0]+dz*f.u[1])<f.hl+ex+.3&&Math.abs(-dx*f.u[1]+dz*f.u[0])<f.hw+ez+.3}))continue;/* 진열 탁자·가구와 0.3 m 띄움(겹침 0 — 옛 판은 진열 탁자 위에 겹친 식탁 있었음) */if(got.some(g=>Math.abs(g[0]-x)<2.9&&Math.abs(g[1]-z)<2.1))continue;let ok=true;for(let u=-(.75+mg);u<=.75+mg&&ok;u+=.25)for(let v=-(.35+mg);v<=.35+mg;v+=.25)if(!inW(x+u,z+v)){ok=false;break}if(ok)got.push([x,z])}
 for(const [x,z] of got){const seg={r:[x-.75,z-.35,x+.75,z+.35],L:1.5,D:.7,n:[0,1],c:[x,z],rot:1,island:1};draw(H,'bistro',seg,{},'dessert')}}
function hall(H,k){const {o}=H;const cf=HALL[o.id]||{paths:[],fix:[]};const M=mask(H,true);if(!M)return true;
 for(const p of cf.paths)fill(M,p,M.OA);
 for(const f of cf.fix)fixture(H,M,...f);
 if(o.id==='B1-15'||o.id==='B1-14'){const E=o.id==='B1-15',X=v=>E?v:600-v;for(const [z0,z1] of [[-8.4,-5.8],[-3.4,-1.0]]){const a=X(312.15-.2-.85-.6),b=X(312.15+.2+.6);fill(M,[Math.min(a,b),z0-.6,Math.max(a,b),z1+.6],M.OB)}for(const z of [-.55,-8.85])fill(M,[X(312.15)-.9,z-.9,X(312.15)+.9,z+.9],M.OB)}/* 화분 바(높은 의자 포함)·큰 화분 자리를 식탁보다 먼저 비움(광수 12/13 ② — 2인 탁자 의자가 화분 바 끝에 박혔음) */
 const ax='x',AX=1.2,AZ=1.2,MG=.45;/* 긴 식탁은 동서로 길게(줄 = 남북으로 3.1 m마다) */const FD4=[1.2,1.85],FD2=[.7,1.84],FDL=[4.2,1.9],FDM=[3.0,1.9],FDS=[2.4,1.9],FD6=[1.8,1.9];const PLAZA=!!(o.r&&o.r.op);/* 좌석 광장(트인 매장, 광수 12/12 22:13 '교회 의자처럼 길쭉하게 말고 2·4·6명 골고루'): 긴 벤치 식탁 없이 6·4·2인 식탁 돌아가며 *//* 12/12 수용인원(광수 19:16 '1에서 4 오케이'): 긴 공용 식탁 + 벤치(4.2 m = 14석, 3.0 m = 10석) 먼저 — 식탁 끝 사이·줄 사이 1.2 m(RULES 1장 최소) */let seats=0,n4=0,n2=0,sd=0;const sets=[];const TB=new Uint8Array(M.W*M.H);
 /* 몸체(의자까지)는 방 안·큰 길·문 앞·다른 몸체 둘레(식탁 사이 1.3 m) 밖, 몸체 + MG는 벽 밖이 아님(벽과 의자 사이 비켜 감) — 누적 합 표로 한 번에 셈(빠르게) */
 const W=M.W,Hh=M.H,SB=new Int32Array((W+1)*(Hh+1)),SG=new Int32Array((W+1)*(Hh+1));
 const sat=()=>{for(let j=0;j<Hh;j++){let rb=0,rg=0;for(let i=0;i<W;i++){const q=j*W+i;rb+=(M.m[q]!==2||TB[q]||M.OB[q]||M.OA[q]||M.DZ[q])?1:0;rg+=(M.m[q]<1||M.OB[q])?1:0;SB[(j+1)*(W+1)+i+1]=SB[j*(W+1)+i+1]+rb;SG[(j+1)*(W+1)+i+1]=SG[j*(W+1)+i+1]+rg}}};
 const cnt=(S_,r)=>{const [i0,j0]=ij(M,r[0]+1e-6,r[1]+1e-6),[i1,j1]=ij(M,r[2]-1e-6,r[3]-1e-6);if(i0<0||j0<0||i1>=W||j1>=Hh)return 1;const a=(j1+1)*(W+1),b=j0*(W+1);return S_[a+i1+1]-S_[a+i0]-S_[b+i1+1]+S_[b+i0]};
 const ok=(x,z,fd)=>{const hx=(ax==='x'?fd[0]:fd[1])/2,hz=(ax==='x'?fd[1]:fd[0])/2;const r=[x-hx,z-hz,x+hx,z+hz];return !cnt(SB,r)&&!cnt(SG,[r[0]-MG,r[1]-MG,r[2]+MG,r[3]+MG])?r:null};sat();
 let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const pg of o.r.p)for(const p of pg[0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
 // 줄마다: 줄 높이(z)를 1 m 안에서, 시작 자리(x)를 2.4 m 안에서 바꿔 보며 자리 수가 가장 많은 것을 고름(4인 먼저, 안 되면 2인) → 다음 줄은 의자 등 사이 AZ 띄움
 const rowTry=(z,off)=>{const got=[];const tb=[];const free=r=>!tb.some(t=>r[0]<t[2]&&r[2]>t[0]&&r[1]<t[3]&&r[3]>t[1]);
  for(let x=x0+MG+.35+off;x<x1;x+=.1){let r=null,n=0;const OPT6=[FD6,6,FD6[0]/2],OPT4=[FD4,4,.25+(ax==='x'?FD4[0]:FD4[1])/2-.6],OPT2=[FD2,2,0];const LIST=PLAZA?[[OPT6,OPT4,OPT2],[OPT4,OPT2],[OPT2],[OPT4,OPT2],[OPT6,OPT4,OPT2],[OPT2]][(((got.length+Math.round(z))%6)+6)%6]/* 줄마다 6·4·2·4·6·2 차례(자리 수 욕심에 6인만 남지 않게) */:[[FDL,14,(ax==='x'?FDL[0]:FDL[1])/2],[FDM,10,(ax==='x'?FDM[0]:FDM[1])/2],[FDS,8,(ax==='x'?FDS[0]:FDS[1])/2],OPT4,OPT2];for(const [fd,nn,dx] of LIST){const q=ok(x+dx,z,fd);if(q&&free(q)){r=q;n=nn;break}}if(!r)continue;got.push([r,n]);tb.push([r[0]-AX+.01,r[1],r[2]+AX-.01,r[3]]);x=r[2]+AX-.1}return got};
 const seatsOf=g=>g.reduce((t,q)=>t+q[1],0);
 const OB0=M.OB.slice(),TB0=TB.slice();
 const runAll=(st)=>{const out=[];for(let z=z0+MG+.93+st;z<z1;z+=.1){let best=null,bz=z;for(let dz=0;dz<=1.0001;dz+=.25)for(let off=0;off<2.4;off+=.6){const g=rowTry(z+dz,off);if(g.length&&(!best||seatsOf(g)>seatsOf(best)))best=g,bz=z+dz}
  if(!best){z+=.9;continue}/* 이 1 m 안엔 한 줄도 안 됨 → 건너뜀 */for(const [r,n] of best){out.push([(r[0]+r[2])/2,(r[1]+r[3])/2,n]);fill(M,r,M.OB);fill(M,[r[0]-AX+.01,r[1]-AZ+.01,r[2]+AX-.01,r[3]+AZ-.01],TB)}sat();z=bz+(ax==='x'?1.9:1.2)+AZ-.1}return out};
 /* 좌석 광장 좌우 대칭·줄 맞춤(광수 12/13 10:11 '들쭉날쭉' → 가운데 남북 축 x=300 기준 대칭): 서(B1-14)는 줄(행) 높이를 블록(북 z<0 · 남 z>1.8)마다 한 번, 식탁 차례(6·4·2 섞음)를 큰 길 사이 띠마다 한 번 정해
    모든 줄에 같은 자리(같은 종류끼리 세로로 줄 맞춤) — 둥근 끝에서 안 들어가는 칸만 같은 가운데에 작은 식탁. 동(B1-15)은 서를 축으로 거울에 비춰 그대로 놓음(통로·문·화분 바·반납대도 거울). 식탁 사이 1.2 m·줄 사이 1.2 m·벽 0.45 m 그대로 */
 const GR=cf.grid;const okR=r=>!cnt(SB,r)&&!cnt(SG,[r[0]-MG,r[1]-MG,r[2]+MG,r[3]+MG]);const FDN={6:FD6,4:FD4,2:FD2};
 if(PLAZA&&GR&&GR.mirrorOf){const src=PLAZA_SETS[GR.mirrorOf]||[];let miss=0;for(const [x,z,n] of src){const xm=+(2*GR.axis-x).toFixed(3),fd=FDN[n],r=[xm-fd[0]/2,z-fd[1]/2,xm+fd[0]/2,z+fd[1]/2];if(!okR([r[0]+.02,r[1]+.02,r[2]-.02,r[3]-.02])){miss++;continue}sets.push([xm,z,n,'x']);fill(M,r,M.OB)}if(typeof G!=='undefined')G.__plazaMiss=Object.assign(G.__plazaMiss||{},{[o.id]:miss})}
 else if(PLAZA&&GR){const PZ=3.1,GAP=AX,VW=3,RW=8;/* 같은 종류 많이 겹치면 감점 — 6·4 번갈아(2·4·6 골고루, 광수 12/12 22:13) *//* 줄 간격 = 식탁 깊이(의자 포함 1.9) + 1.2 */
  const pats=[];const gen=(W,cur,w)=>{if(cur.length){const ty=new Set(cur);if(ty.size>1||cur.length===1)pats.push([cur.slice(),w])}for(const n of [6,4,2]){const nw=w+(cur.length?GAP:0)+FDN[n][0];if(nw<=W)gen(W,cur.concat(n),nw)}};
  const cellAt=(cx,z,n)=>{for(const m of [6,4,2]){if(m>n)continue;const fd=FDN[m],r=[cx-fd[0]/2,z-fd[1]/2,cx+fd[0]/2,z+fd[1]/2];if(okR(r))return m}return 0};
  const rowsOf=(b,zo)=>{const zs=[];for(let z=b[0]+.95+zo;z+.95<=b[1]+1e-6;z+=PZ)zs.push(+z.toFixed(3));return zs};
  const ZO=[];for(let t=0;t<PZ-1e-6;t+=.2)ZO.push(+t.toFixed(2));
  const best=[];/* 띠마다 [차례, 시작, 블록별 zo별 자리 수] */
  for(const st of GR.strips){pats.length=0;gen(st[1]-st[0],[],0);const cand=[];for(const [pt,w] of pats)for(let xo=0;xo<=st[1]-st[0]-w+1e-6;xo+=.1){const cx=[];let a=st[0]+xo;for(const n of pt){cx.push(+(a+FDN[n][0]/2).toFixed(3));a+=FDN[n][0]+GAP}
    const sc=GR.blocks.map(b=>ZO.map(zo=>{let t=0;for(const z of rowsOf(b,zo))pt.forEach((n,i)=>{t+=cellAt(cx[i],z,n)});return t}));cand.push({pt,cx,sc,var:new Set(pt).size,rep:Math.max(...[6,4,2].map(n=>pt.filter(q=>q===n).length))})}best.push(cand)}
  let top=null;const zoI=GR.blocks.map(()=>0);const rec=(bi)=>{if(bi<GR.blocks.length){for(let i=0;i<ZO.length;i++){zoI[bi]=i;rec(bi+1)}return}let tot=0;const pick=[];for(const cand of best){let bb=null,bs=-1;for(const c of cand){const v=c.sc.reduce((t,a,k)=>t+a[zoI[k]],0)+c.var*VW-c.rep*RW;if(v>bs){bs=v;bb=c}}tot+=bs;pick.push(bb)}if(!top||tot>top.tot)top={tot,pick,zo:zoI.slice()}};rec(0);
  const log=[];top.pick.forEach((c,si)=>{log.push(c.pt.join('·'));GR.blocks.forEach((b,bi)=>{for(const z of rowsOf(b,ZO[top.zo[bi]]))c.pt.forEach((n,i)=>{const m=cellAt(c.cx[i],z,n);if(!m)return;const fd=FDN[m],r=[c.cx[i]-fd[0]/2,z-fd[1]/2,c.cx[i]+fd[0]/2,z+fd[1]/2];sets.push([c.cx[i],z,m,'x']);fill(M,r,M.OB)})})});sat();/* 간격은 차례·줄 간격이 이미 지킴(둘레 띠 TB를 또 찍으면 0.2 m 격자 반올림으로 옆 줄이 막혔음) */
  PLAZA_SETS[o.id]=sets.map(q=>q.slice());if(typeof G!=='undefined')G.__plazaGrid=Object.assign(G.__plazaGrid||{},{[o.id]:{pat:log,zo:top.zo.map(i=>ZO[i])}})}
 else{
 /* 12/12 수용인원: 첫 줄 자리를 0~3.0 m 바꿔 가며 방 전체 좌석이 가장 많은 것을 고름(줄마다 욕심내면 아래쪽이 비었음) */let bestS=null,bestN=-1;for(let st=0;st<=3.0001;st+=.5){M.OB.set(OB0);TB.set(TB0);sat();const r_=runAll(st);const n_=r_.reduce((t,q)=>t+q[2],0);if(n_>bestN){bestN=n_;bestS=st}}
 M.OB.set(OB0);TB.set(TB0);sat();for(const q of runAll(bestS))sets.push(q);
 /* 빈칸 채우기(광수 12/13 ⑪ '탁자 하나 더 둬도 되는 곳이 많음 — 해 보고 넣어'): 줄 배치 뒤 남은 자리를 0.25 m 격자로 훑어 4인 → 2인 식탁을 더 놓음. 같은 ok()(방 안·큰 길·문 앞·다른 식탁 둘레 1.2 m·벽 0.45 m) 그대로 — 통로 1.2 m·피난 길 유지 */
 if(PLAZA){let add=0;for(let z=z0+.5;z<z1-.5;z+=.25)for(let x=x0+.5;x<x1-.5;x+=.25){for(const [fd,nn,ax2] of [[FD4,4,'x'],[[FD4[1],FD4[0]],4,'z'],[FD2,2,'x'],[[FD2[1],FD2[0]],2,'z']]){const hx=fd[0]/2,hz=fd[1]/2;/* 가로·세로 둘 다 해 봄(남은 틈이 세로로 길 때 의자가 동서로 앉는 식탁) */const r0=[x-hx,z-hz,x+hx,z+hz];const r=!cnt(SB,r0)&&!cnt(SG,[r0[0]-.05,r0[1]-.05,r0[2]+.05,r0[3]+.05])?r0:null;/* 가장자리는 광장 바닥 끝까지(밖은 넓은 복도 — 앉은 사람 뒤 비켜 감 충분) */if(!r)continue;sets.push([(r[0]+r[2])/2,(r[1]+r[3])/2,nn,ax2]);fill(M,r,M.OB);fill(M,[r[0]-AX+.01,r[1]-AZ+.01,r[2]+AX-.01,r[3]+AZ-.01],TB);sat();add++;break}}if(typeof G!=='undefined')G.__plazaFill=Object.assign(G.__plazaFill||{},{[o.id]:add})}
 }
 /* 12/12 수용인원: 가장자리 벽 바 좌석 — 식탁 놓은 뒤 남는 벽에 — 방 네모 테두리 안쪽 0.95 m(선반 0.4 + 높은 의자), 2.4 m(의자 4)씩, 앞 1.2 m 비움 */
 const bars=[];if(!PLAZA){const chunk=2.4,dp=.95;const tryR=(r,face)=>{if(cnt(SB,r)||cnt(SG,[r[0]-.05,r[1]-.05,r[2]+.05,r[3]+.05])&&false)return false;const fr_=face==='E'?[r[0]-1.2,r[1],r[0],r[3]]:face==='W'?[r[2],r[1],r[2]+1.2,r[3]]:face==='N'?[r[0],r[3],r[2],r[3]+1.2]:[r[0],r[1]-1.2,r[2],r[1]];if(cnt(SB,fr_))return false;bars.push([r,face]);fill(M,r,M.OB);fill(M,fr_,TB);sat();return true};
  const edgeIn=(x,z)=>!cnt(SG,[x-.05,z-.05,x+.05,z+.05]);
  for(let z=z0+.3;z+chunk<=z1;z+=.2){/* 동·서 벽 */for(const [face,xa] of [['E',x1-dp-.12],['W',x0+.12]]){let xx=xa;for(let k=0;k<40&&!edgeIn(face==='E'?xx+dp+.08:xx-.08,z+chunk/2);k++)xx+=face==='E'?-.25:.25;const r=[xx,z,xx+dp,z+chunk];if(tryR(r,face==='E'?'E':'W'))z+=chunk}}
  for(let x=x0+.3;x+chunk<=x1;x+=.2){const r=[x,z0+.12,x+chunk,z0+.12+dp];if(tryR(r,'N'))x+=chunk}}

 // 식탁 구역 바닥(M3 + M4 테 0.08 m): 가까운 식탁끼리 묶은 네모 — 합친 네모가 방 안·문 앞 밖일 때만 합침
 const HL={14:2.1,10:1.5,8:1.2,6:.9,4:.6,2:.35};const bx=sets.map(([x,z,n,axq])=>{const a_=axq||ax;const hx=(a_==='x'?HL[n]:.95)+.35,hz=(a_==='x'?.95:HL[n])+.35;return[x-hx,z-hz,x+hx,z+hz]});
 const cl=bx.map(b=>b.slice());let ch=true;const near=(p,q,d)=>p[0]-d<q[2]&&q[0]-d<p[2]&&p[1]-d<q[3]&&q[1]-d<p[3];
 while(ch){ch=false;for(let i=0;i<cl.length;i++)for(let j=i+1;j<cl.length;j++)if(near(cl[i],cl[j],1.4)){const a=cl[i],b=cl[j];const u=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])];if(!every(M,u,q=>M.m[q]===2&&!M.DZ[q]))continue;/* 합친 네모가 방 밖·문 앞으로 나가면 안 합침 */cl[i]=u;cl.splice(j,1);ch=true;j--}}
 if(!(o.r&&o.r.op))/* 트인 구역(광장·가게)은 구역 바닥색이 덮어 네모가 안 보이고 둥근 경계 밖 모서리만 ㄱ자로 남았음(광수 12/13 ⑫) — 안 그림 */for(const [xa,za,xb,zb] of cl){H.paintQ((xa+xb)/2,(za+zb)/2,1,0,xb-xa,zb-za,.006,'#E8E3DA');for(const [qx,qz,L,Wd] of [[(xa+xb)/2,za,xb-xa+.08,.08],[(xa+xb)/2,zb,xb-xa+.08,.08],[xa,(za+zb)/2,.08,zb-za],[xb,(za+zb)/2,.08,zb-za]])H.paintQ(qx,qz,1,0,L,Wd,.008,'#46423E')}
 for(const [r,face] of bars){const L_=face==='N'?r[2]-r[0]:r[3]-r[1];const seg={r,L:L_,D:.95,n:face==='E'?[-1,0]:face==='W'?[1,0]:[0,1],c:[(r[0]+r[2])/2,(r[1]+r[3])/2],rot:1,island:0};draw(H,'wallBar',seg,{},'seat');seats+=Math.floor(L_/.6+1e-6)}
 // 동서 거울 배치와 다른 가구의 색 순번은 보존한다. 게이트 안쪽 묶음은 모델과 점유칸 둘 다 생성하지 않는다.
 for(const [x,z,n,axq] of sets){
  if(PLAZA&&(o.id==='B1-14'||o.id==='B1-15')&&gateOverlap(x,z,(axq||ax)==='x'?HL[n]:.95,(axq||ax)==='x'?.95:HL[n])){sd++;continue}
  if(n>=8){const L_=n===14?4.2:n===10?3.0:2.4;const nl=n===14?3:2;for(let i=0;i<nl;i++){const u=-L_/2+(i+.5)*L_/nl;pendant(H,x+(ax==='x'?u:0),z+(ax==='x'?0:u))}}/* 긴 식탁 위 매단 등(12/12 광수 19:33 '조명·천장 디테일') */if(n>=8)benchSet(H,x,z,ax,n===14?4.2:n===10?3.0:2.4,sd++);else tset(H,x,z,axq||ax,n,sd++);seats+=n;n===4?n4++:n===2?n2++:0}
 if(sets.length){const s=sets[Math.floor(sets.length/2)];H.mark('푸드홀좌석',s[0],.7,s[1],1,0);H.mark('푸드홀의자',s[0],.5,s[1]+.6,0,1)}
 H.HALLSEATS=(H.HALLSEATS||0)+seats;if(typeof G!=='undefined')G.__hallSeats=Object.assign(G.__hallSeats||{},{[o.id]:{seats,n4,n2}});
 return true}
/* 푸드홀 가게(2026-12-12 본계정): v 0 = 뒤 벽, D = 손님 쪽. 뒤 조리 줄(스테인리스·가게마다 다른 기구)·후드·뒤 선반 / 직원 통로(주방 타일) / 앞 카운터(오크 앞판·돌 윗판·계산기·진동벨·내주는 선반 빛)·위 메뉴판(빛 칸 3)·옆 칸막이(흰 타일·오크 끝)·간판 / 앞 주문 키오스크 */
function stall2(H,seg,nm){const fr=frame(H,seg);fr.H=H;const {L,D,P,FV,Q,W3}=fr;const A=H.A;const b=.75,w=1.0,v0=b+w,v1=Math.min(D,v0+.75);
 H.paintQ(...(()=>{const c=W3(L/2,v0/2,0);return[c[0],c[2],fr.ux,fr.uz,L-.2,v0]})(),.007,'#5E5953');/* 주방 바닥(짙은 타일) */
 for(const u of [0,L-.08]){P(u,u+.08,0,v1+.05,0,2.4,WH,{top:'#6A645C'});P(u,u+.08,v1+.05,v1+.1,0,2.4,OAK,{top:OAK})}/* 옆 칸막이(흰 타일) + 앞 끝 오크 */
 P(.08,L-.08,0,.04,.9,1.5,WH,{noEnds:1});/* 뒤 타일 */
 // 뒤 조리 줄: 스테인리스 몸통(아래 냉장 문) + 윗판
 P(.08,L-.08,.04,b,0,.9,SS,{top:'#D9D9D4',noEnds:1});FV(A.solid,.08,L-.08,b+.002,0,.1,CH);const nd=Math.max(2,Math.round((L-.16)/.6));for(let i=0;i<nd;i++){const a=.1+i*(L-.2)/nd,e=a+(L-.2)/nd-.04;FV(A.metal,e-.05,e-.03,b+.004,.45,.75,SSD);FV(A.fine,a,e,b+.003,.12,.82,'#B9B9B4')}
 const kind=(STALLS.indexOf(nm)+6)%6;const lane=(u0,u1)=>[u0,u1];let u=.25;
 const burner=(u)=>{P(u,u+.6,.1,.65,.9,.05,DK);for(const q of [.15,.45]){const p=W3(u+q,.37,0);H.cyl(p[0],p[2],.13,.95,.14,SSD,{seg:8,blk:false,top:'#5E5953'})}return u+.7};/* 가스 화구 2 + 솥 */
 const fryer=(u)=>{P(u,u+.45,.1,.65,.9,.06,SSD);for(const q of [.12,.32]){P(u+q-.08,u+q+.08,.18,.5,.96,.01,'#C9A04A',{noEnds:1});P(u+q-.015,u+q+.015,.5,.62,.98,.03,CH)}return u+.55};/* 튀김기(기름 2칸·바구니 손잡이) */
 const griddle=(u)=>{P(u,u+.7,.1,.65,.9,.04,'#3A3C3F',{top:'#2E2F31'});P(u,u+.7,.6,.65,.94,.05,SSD);return u+.8};/* 철판 */
 const pot=(u)=>{const p=W3(u+.22,.38,0);H.cyl(p[0],p[2],.2,.9,.38,SS,{seg:8,blk:false,top:'#8A8D8F'});return u+.5};/* 국솥 */
 const rice=(u)=>{const p=W3(u+.17,.35,0);H.cyl(p[0],p[2],.16,.9,.28,IV,{seg:6,blk:false,top:'#E9E6E0'});return u+.42};/* 밥솥 */
 const sushi=(u)=>{P(u,u+.9,.1,.6,.9,.08,'#E9E4DA',{top:'#D9C9A0'});for(let q=0;q<4;q++)P(u+.08+q*.2,u+.22+q*.2,.25,.45,.98,.03,['#C9574A','#F4F1EA','#D98A3A','#6E8F3E'][q]);return u+1.0};/* 도마·밥통·재료 칸 */
 const wok=(u)=>{P(u,u+.7,.1,.65,.9,.05,DK);const p=W3(u+.35,.37,0);H.cyl(p[0],p[2],.24,.95,.08,'#2E2F31',{seg:8,blk:false});P(u+.33,u+.37,.55,.75,1.0,.03,CH);return u+.8};/* 웍 화구 */
 const oven=(u)=>{P(u,u+.7,.08,.7,.9,.5,SSD,{top:SS});FV(A.solid,u+.05,u+.65,.702,1.0,1.3,'#1E1F21');FV(A.metal,u+.1,u+.6,.704,1.32,1.34,SS);return u+.8};/* 오븐 */
 const SETS=[[burner,rice,pot,burner],[griddle,fryer,pot,griddle],[sushi,rice,sushi],[wok,wok,fryer,rice],[oven,griddle,fryer,pot],[wok,pot,rice,burner]];
 for(const f of SETS[kind]){if(u+.9>L-.1)break;u=f(u)}
 // 후드(스테인리스 상자 + 기름 거름망 줄 + 위 덕트)
 P(.1,L-.1,0,b+.15,2.05,.5,SS,{top:'#B9B9B4',noEnds:1});FV(A.solid,.12,L-.12,b+.152,2.07,2.12,'#6A6A66');{const p=W3(L/2,.3,0);H.cyl(p[0],p[2],.18,2.55,.7,SSD,{seg:6,blk:false,top:'#8A8D8F'})}
 P(.15,L-.15,.04,.34,1.62,.03,SS,{noEnds:1});for(let q=0;q<5;q++){const uu=.3+q*(L-.6)/5;const p=W3(uu,.2,0);H.cyl(p[0],p[2],.08,1.65,.14,['#F4F1EA','#C9A04A','#B5452F','#E9E4DA','#8A6E55'][(q+kind)%5],{seg:5,blk:false})}/* 뒤 선반 + 그릇·양념통 */
 // 앞 카운터: 오크 앞판·돌 윗판·발판 / 한쪽 끝 0.87 m는 직원 드나드는 틈
 const Lc=L-.95;fr.stampL(0,L,0,b);fr.stampL(0,Lc,v0,v1);fr.stampL(0,.08,0,v1+.1);fr.stampL(L-.08,L,0,v1+.1);P(.08,Lc,v0,v1,0,1.0,OAK,{top:'#E3DED4'});FV(A.solid,.08,Lc,v1+.002,0,.1,CH);for(let uu=.5;uu<Lc-.2;uu+=.6)FV(A.fine,uu,uu+.01,v1+.003,.12,.96,'#8A6B50');
 P(.2,Lc-.15,v0,v0+.3,1.0,.32,WH,{top:SS});fr.Q(A.glow,[[.25,v0+.02,1.31],[Lc-.2,v0+.02,1.31],[Lc-.2,v0+.28,1.31],[.25,v0+.28,1.31]],[0,-1,0],WARM);/* 내주는 선반(위 보온등 빛) */
 for(let uu=.4;uu<Lc-.4;uu+=.55){const p=W3(uu,v0+.15,0);H.cyl(p[0],p[2],.1,1.0,.025,IV,{seg:6,blk:false});H.cyl(p[0],p[2],.065,1.025,.035,DELI[((uu*10|0)+kind)%DELI.length],{seg:5,blk:false})}/* 나온 음식(그릇) */
 {const uu=Lc-.35;P(uu-.15,uu+.15,v1-.35,v1-.1,1.0,.06,CH);const t=W3(uu,v1-.3,0);fr.Q(A.glow,[[uu-.11,v1-.32,1.07],[uu+.11,v1-.32,1.07],[uu+.11,v1-.32,1.2],[uu-.11,v1-.32,1.2]],fr.NF,SCR);P(uu-.12,uu+.12,v1-.34,v1-.31,1.06,.15,CH,{noEnds:1})}/* 계산기(화면) */
 {const uu=.45;P(uu-.15,uu+.15,v1-.3,v1-.08,1.0,.12,'#3A3C3F');for(let q=0;q<3;q++)P(uu-.12,uu+.12,v1-.28,v1-.1,1.12+q*.03,.025,q%2?'#2B2D30':'#C9AE7C',{noEnds:1})}/* 진동벨 쌓임 */
 // 메뉴판(카운터 위 매단 차콜 판 + 빛 칸 3 + 음식 사진 칸)
 {const mw=Math.min(L-.5,3.0),uc=L/2,v=v0-.05;P(uc-mw/2,uc+mw/2,v-.04,v,2.15,.6,CH,{top:CH});const ni=3;for(let q=0;q<ni;q++){const a=uc-mw/2+.08+q*(mw-.16)/ni,e=a+(mw-.16)/ni-.06;FV(A.glow,a,e,v+.002,2.2,2.7,SCR);FV(A.solid,a+.05,a+(e-a)*.45,v+.004,2.45,2.65,DELI[(q+kind*2)%DELI.length]);for(let r=0;r<3;r++)FV(A.glow,a+(e-a)*.5,e-.05,v+.004,2.6-r*.12,2.62-r*.12,LAMP)}}
 if(nm)signAt(H,fr,L/2,v1+.02,2.95,nm);
 // 앞 주문 키오스크(줄 서는 곳 한쪽 끝): 받침·몸통·기운 화면
 {const v=v1+1.6,vf=v+.07+.002,KP=fr.P,KQ=(c,u0,u1,y0,y1,dv,a)=>fr.Q(a||A.solid,[[u0,vf+dv,y0],[u1,vf+dv,y0],[u1,vf+dv,y1],[u0,vf+dv,y1]],fr.NF,c);/* 주문 키오스크(12/12 B1b 단계 4): 바닥 받침·기둥·머리(화면 테·메뉴 칸 화면·카드 꽂이·영수증 구멍) */
  KP(.12,.58,v-.17,v+.17,0,.04,CH,{top:'#3A3C3F',blk:true});KP(.27,.43,v-.06,v+.06,.04,.8,'#3A3C3F',{noTop:1});KP(.1,.6,v-.07,v+.07,.84,.78,CH,{top:'#3A3C3F'});
  KQ(SCR,.13,.57,.98,1.54,0,A.glow);KQ(LAMP,.15,.55,1.44,1.52,.001,A.glow);for(let i=0;i<2;i++)for(let j=0;j<2;j++){const u=.16+i*.2,y=1.04+j*.19;KQ(['#C9806A','#D9B84A','#8A9A3A','#B5452F'][i+j*2],u,u+.18,y,y+.17,.001)}/* 화면: 위 띠 + 메뉴 칸 4 */
  KP(.38,.56,vf-.002,vf+.06,.86,.12,'#2B2D30',{top:'#4A4C50'});fr.Q(A.solid,[[.4,vf+.062,.9],[.54,vf+.062,.9],[.54,vf+.062,.96],[.4,vf+.062,.96]],fr.NF,'#111214');KQ('#7FC79A',.5,.53,.9,.93,.064,A.glow);KQ('#F4F1EA',.15,.35,.895,.915,.001);KQ('#111214',.16,.34,.9,.91,.002);for(const [a,b,c_,d_] of [[.11,.59,1.545,1.565],[.11,.59,.955,.975],[.11,.13,.955,1.565],[.57,.59,.955,1.565]])KQ('#B89B6A',a,b,c_,d_,.002);KQ('#C9AE7C',.1,.6,1.6,1.62,0)}/* 카드 꽂이·불빛·영수증 구멍·위 금색 선 */
 H.paintQ(...(()=>{const c=W3(L/2,v1+1.2,0);return[c[0],c[2],fr.ux,fr.uz,L-.1,2.3]})(),.006,'#DCD6CB');/* 주문·받는 줄 바닥(한 단 짙은 돌) */
 if(H.SPOTS)H.SPOTS.push({n:(H.o.n||'')+' 직원 '+(nm||''),p:[W3(L/2,b+w/2,0)[0],W3(L/2,b+w/2,0)[2]]});
 H.mark('푸드홀가게',W3(L/2,v1,0)[0],1,W3(L/2,v1,0)[2],fr.n[0],fr.n[1]);if(kind===1)H.mark('주문키오스크',W3(.35,v1+1.6,0)[0],1,W3(.35,v1+1.6,0)[2],fr.n[0],fr.n[1])}

/* 벽에 붙는 공용 설비: 퇴식구(트레이 반납대)·셀프 물 코너 — 가운데(x,z)·길이 L·깊이 D·보는 쪽 */
function fixture(H,M,t,x,z,L,D,ang,face,nm){const seg=segAt(x,z,L,D,ang,face);fill(M,[seg.r[0]-.2,seg.r[1]-.2,seg.r[2]+.2,seg.r[3]+.2],M.OB);fill(M,front(seg.r,seg.n,t==='stall'?2.4:1.6),M.OA);if(t==='stall'){stall2(H,seg,nm);return}const fr=frame(H,seg);fr.H=H;fr.stampAll();const {L:l,D:d,P,FV,Q}=fr;const A=H.A;
 if(t==='tray'){/* 퇴식구: 오크 앞판 + 스테인리스 윗판 + 트레이 넣는 칸 3(어두운 구멍) + 위 쌓인 식판·컵 바구니 + 옆 식판 카트 + 잔반통 */
  const lc=l-.75;P(0,lc,0,d,0,.92,OAK,{top:SS});FV(A.solid,0,lc,d+.002,0,.1,CH);const ns=3;for(let i=0;i<ns;i++){const a=.15+i*(lc-.3)/ns,b=a+(lc-.3)/ns-.12;FV(A.solid,a,b,d+.003,.62,.86,'#1E1F21');FV(A.metal,a,b,d+.004,.6,.62,SS)}
  P(0,lc,0,.06,.92,1.1,WH);for(let i=0;i<3;i++){const u=.4+i*.9;for(let q=0;q<4;q++)P(u,u+.45,.15,.5,.93+q*.02,.018,q%2?'#3A3C3F':'#2B2D30',{noEnds:1})}/* 뒤 타일판 + 쌓인 식판 */
  P(.15,lc-.15,.05,.12,1.55,.35,CH);FV(A.glow,.25,lc-.25,.122,1.62,1.82,LAMP);/* 위 안내 빛 판(글자 없이) */
  {const u0=lc+.08;P(u0,u0+.6,.05,.55,0,.06,SSD);for(const y of [.35,.7,1.05])P(u0,u0+.6,.05,.55,y,.025,SS,{noEnds:1});for(const uu of [u0,u0+.57])for(const vv of [.05,.52])P(uu,uu+.03,vv,vv+.03,0,1.1,SSD,{noTop:1});for(const y of [.38,.73,1.08])for(let q=0;q<3;q++)P(u0+.04,u0+.56,.08,.52,y+q*.025,.02,q%2?'#3A3C3F':'#2B2D30',{noEnds:1})}/* 식판 카트 */
  H.mark('퇴식구',fr.W3(l/2,d,0)[0],1,fr.W3(l/2,d,0)[2],fr.n[0],fr.n[1])}
 else if(t==='water'){/* 셀프 물 코너: 오크 장 + 정수기 2 + 컵 칸 + 수저통·냅킨 */
  P(0,l,0,d,0,.88,OAK,{top:SS});FV(A.solid,0,l,d+.002,0,.1,CH);for(let u=.5;u<l-.3;u+=.75)FV(A.fine,u,u+.01,d+.003,.12,.84,'#8A6B50');
  for(const u of [.35,1.1]){P(u,u+.38,.08,.46,.88,.55,IV,{top:'#E9E6E0'});FV(A.solid,u+.06,u+.32,.462,1.2,1.36,'#2B2D30');FV(A.glow,u+.12,u+.16,.464,1.3,1.33,LAMP);P(u+.08,u+.3,.3,.54,.9,.03,SSD,{top:'#3A3836'});for(let q=0;q<4;q++)fr.TOP(A.fine,u+.1,u+.28,.33+q*.055,.345+q*.055,.932,'#C8C8C4');/* 물받이(검은 바탕 + 망 살) */
   for(const [tu,bc] of [[u+.13,'#4E7FB8'],[u+.25,'#C9574A']]){H.cylA(A.fine,fr.W3(tu,.46,1.14),fr.W3(tu,.53,1.14),.012,3,'#C8C8C4');H.cylA(A.fine,fr.W3(tu,.53,1.145),fr.W3(tu,.53,1.07),.01,3,'#C8C8C4');FV(A.solid,tu-.02,tu+.02,.463,1.17,1.19,bc)}}/* 정수기(아이보리 몸통·검은 손잡이 판·불)·꼭지 2(냉 파랑·온 빨강 단추) */
  P(1.75,2.25,.1,.45,.88,.28,WH,{top:'#D6D3CD'});for(let q=0;q<4;q++){const u=1.8+q*.11;const p=fr.W3(u,.28,0);H.cyl(p[0],p[2],.035,1.16,.09,'#F4F1EA',{seg:5,blk:false})}/* 컵 칸 */
  for(const u of [2.45,2.7]){const p=fr.W3(u,.3,0);H.cyl(p[0],p[2],.07,.88,.16,SS,{seg:6,blk:false,top:'#8A8D8F'})}P(2.85,l-.05,.12,.45,.88,.1,IV)/* 수저통·냅킨 */
  H.mark('물코너',fr.W3(l/2,d,0)[0],1,fr.W3(l/2,d,0)[2],fr.n[0],fr.n[1])}}

/* 재발 검사(node tools/dept_check.js가 식품관 층에서 부름): 의자 하나를 가짜 도구로 그려 8방향에서 다리 판이 4개 다 보이는지 */
/* 카트 줄 앞 비움(광수 12/13 ④): 카트 보관대마다 빼는 쪽(빨간 손잡이 끝 = 줄 +u 끝) 1.5 m × 보관대 폭 안에 다른 가구(FOOT)·마트 게이트 기둥이 없어야 함 */
function cartFrontCheck(){const bad=[],rows=[];const inF=(f,x,z)=>Math.abs((x-f.c[0])*f.u[0]+(z-f.c[1])*f.u[1])<f.hl&&Math.abs(-(x-f.c[0])*f.u[1]+(z-f.c[1])*f.u[0])<f.hw;
 const posts=[];{const hw=(MK3.ENTR[1]-MK3.ENTR[0])/2,cx=(MK3.ENTR[0]+MK3.ENTR[1])/2;for(const u of [-hw+.04,0,hw-.04])posts.push([cx+u,MK3.Z,.06])}for(const e of MK3.EXIT){const hw=(e[1]-e[0])/2,cx=(e[0]+e[1])/2;for(const u of [-hw+.12,0,hw-.12])for(const v of [.14,.35,.56])posts.push([cx+u,MK3.Z-v,.06])}
 for(const f of FOOT.filter(f=>f.n==='corral')){const ux=f.u[0],uz=f.u[1],vx=-uz,vz=ux;let hit=null;
  for(let a=.02;a<=1.5&&!hit;a+=.06)for(let b=-f.hw+.05;b<=f.hw-.05&&!hit;b+=.06){const x=f.c[0]+ux*(f.hl+a)+vx*b,z=f.c[1]+uz*(f.hl+a)+vz*b;const o=FOOT.find(g=>g!==f&&inF(g,x,z));if(o)hit=o.n+'('+o.c[0].toFixed(1)+','+o.c[1].toFixed(1)+')';else if(posts.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]))hit='게이트기둥'}
  rows.push({room:f.room,end:[+(f.c[0]+ux*f.hl).toFixed(2),+(f.c[1]+uz*f.hl).toFixed(2)],hit});if(hit)bad.push(f.room+' 카트 끝('+(f.c[0]+ux*f.hl).toFixed(1)+') 앞 '+hit)}
 return{ok:!bad.length,n:rows.length,bad,rows}}
function selfCheck(){/* 12/12 B1b: 다리 = 앞뒤 다 보이는 그림 판(food_wire 재질 DoubleSide) — 다리 자리 4곳마다 서로 꺾인 판 2장이 닿고, 8방향 어디서 봐도 판이 옆으로 누워(칼날) 안 보이는 다리 없음 */
 const keep=WQ;const out=[];const legs0=[[-.18,.17],[.18,.17],[-.18,-.17],[.18,-.17]];
 for(const [fx,fz] of [[0,1],[1,0],[.7071,.7071],[-.6,.8]]){WQ={p:[],n:[],uv:[],c:[]};chair({A:{solid:{}},obox(){},face(){}},0,0,fx,fz,'#5B4636');const cards=[];
  for(let k=0;k<WQ.uv.length/12;k++){const u=WQ.uv[k*12];if(u<.74)continue;const pp=WQ.p.slice(k*18,k*18+18),n=WQ.n.slice(k*18,k*18+3);cards.push({a:[pp[0],pp[2]],b:[pp[3],pp[5]],n})}
  const ux=-fz,uz=fx;let legs=0,minVis=9;const L=legs0.map(([u,v])=>{const lx=ux*u+fx*v,lz=uz*u+fz*v;return cards.filter(c=>Math.hypot(c.a[0]-lx,c.a[1]-lz)<.05||Math.hypot(c.b[0]-lx,c.b[1]-lz)<.05)});
  for(const cs of L)if(cs.length>=2&&Math.abs(cs[0].n[0]*cs[1].n[0]+cs[0].n[2]*cs[1].n[2])<.5)legs++;
  for(let a=0;a<8;a++){const vx=Math.cos(a*Math.PI/4),vz=Math.sin(a*Math.PI/4);let vis=0;for(const cs of L)if(cs.some(c=>Math.abs(c.n[0]*vx+c.n[2]*vz)>.05))vis++;minVis=Math.min(minVis,vis)}
  out.push({legs,minVis})}
 WQ=keep;
 const ok=out.every(o=>o.legs===4&&o.minVis===4);const cf=cartFrontCheck();const w=wallHit();const cs=chairCount();const fl=SIT.filter(t=>!t.ok);const rc=reachCheck();const zx=ZXW.filter(z=>z.off>.1);
 return{ok:ok&&w.ok&&cs.ok&&!fl.length&&rc.ok&&!zx.length&&cf.ok,zebra:ZXW,reach:rc,cartFront:cf,name:'마켓 카트 줄 빼는 쪽 1.5 m 비움(광수 12/13 ④) · 직원 고리 건널목이 건너편 문 정면(광수 12/13 ㉖, 0.1 m 안) · 손님 진열대 앞까지 복도에서 걸어서 감(광수 12/13 ㉗) · 식품관 물건 재발 검사: 의자 다리 4개 8방향 보임 · 가구 바닥이 벽·문틀을 안 뚫음(3 cm 넘게 겹치면 X) · 식탁마다 의자 끝까지(광수 12/12 21:55) · 카운터 위 저울·도마가 받침 밖으로 떠 있지 않음(광수 12/13 ㉑)',chairs:cs,detail:'건널목 건너편 문 '+ZXW.length+'곳 중 어긋남 '+zx.length+(zx.length?': '+zx.map(z=>z.from+'→'+z.to+' '+z.off+'m').join(' / '):'')+' · '+out.map(o=>'다리 '+o.legs+'·최소 보임 '+o.minVis).join(' / ')+' · 가구 '+FOOT.length+'개 중 벽 뚫음 '+w.bad.length+(w.bad.length?': '+w.bad.slice(0,12).join(' / '):'')+' · 식탁 '+cs.n+'개 중 의자 모자람 '+cs.bad.length+(cs.bad.length?': '+cs.bad.slice(0,10).join(' / '):'')+' · 손님 진열대 '+rc.n+'개 중 못 닿음 '+rc.bad.length+(rc.bad.length?': '+rc.bad.slice(0,10).join(' / '):'')+' · 마켓 카트 '+CARTN+'대·바구니 '+BASKN+'개 · 카트 줄 '+cf.n+'개 중 빼는 쪽 막힘 '+cf.bad.length+(cf.bad.length?': '+cf.bad.join(' / '):'')+' · 받침 위 물건 '+SIT.length+'개 중 뜸 '+fl.length+(fl.length?': '+fl.slice(0,8).map(t=>t.room+' '+t.n+' '+t.u0.toFixed(2)+'~'+t.u1.toFixed(2)+'/받침 '+t.s1.toFixed(2)).join(' / '):'')}}
/* 13일 ㉗ 손님이 닿을 수 없는 진열대 검사: 손님 매장(트인 방) 진열대 앞 1.2 m 안 첫 걷는 칸에서 손님이 걷는 칸(사람 길·연결·보행 띠·건널목)만 따라 복도까지 갈 수 있어야 함(직원 길·막힘 X) */
const REACH_MAX=99;function reachCheck(){const H=FOOTH;if(!H||!H.at||!H.code||!H.REG)return{ok:true,bad:[],n:0};const WS=H.WSEG||[];const inWall=(x,z)=>WS.some(w=>{const dx=x-w[0],dz=z-w[1];return Math.abs(dx*w[2]+dz*w[3])<=w[4]/2+.02&&Math.abs(-dx*w[3]+dz*w[2])<=w[5]/2+.02});const OK=new Set([2,6,7,8]),cs=.25;const bad=[];
 for(const f of REACH){const seen=new Set();let q=[],found=false,steps=0;for(let d=0;d<=1.2;d+=.1){const x=f.x+f.nx*d,z=f.z+f.nz*d;if(inWall(x,z))break;const k=H.at(x,z);if(k>=0&&OK.has(H.code[k])&&!H.blk[k]){q=[[x,z]];break}}/* 앞이 벽이면(벽을 보고 선 진열대) 못 닿음 *//* 앞 1.2 m 안 첫 걷는 칸에서 시작(손님이 서는 자리) */
  let lay=0;while(q.length&&!found&&steps<60000){lay++;const nq=[];for(const [x,z] of q){const k=H.at(x,z);if(k<0||seen.has(k))continue;seen.add(k);steps++;if(!OK.has(H.code[k])||H.blk[k])continue;const r=H.reg[k];if(r>=0&&H.REG[r]&&H.REG[r].t==='corr'){found=true;break}nq.push([x+cs,z],[x-cs,z],[x,z+cs],[x,z-cs])}q=nq}
  f.dist=found?lay*cs:-1;if(!found||f.dist>REACH_MAX)bad.push(f.room+' '+f.n+'('+f.x.toFixed(1)+','+f.z.toFixed(1)+')'+(found?' 복도에서 '+f.dist.toFixed(1)+' m':' 못 감'))}
 return{ok:!bad.length,bad,n:REACH.length,dist:REACH.map(f=>[f.room,f.n,+f.x.toFixed(1),+f.z.toFixed(1),f.dist])}}
/* 가구끼리 겹침(광수 12/13 ② 광장 탁자·의자가 화분 바에 박힘 · ⑩ 핸드 파레트 포크 위 수레 — '연결고리 다 찾아'): FOOT(식탁·의자·벤치·진열대·대차·핸드파레트·수레·사다리 …) 둘씩 바닥 사각형 겹침 깊이(분리축) 5 cm 넘으면 X.
   같은 물건 한 벌(가게 칸·가게 사이 가벽, 바 + 제 높은 의자, 식탁 + 제 의자)은 서로 붙어 있는 게 맞으니 뺌. 모든 층(dept_check가 층마다 부름) */
const OVL_PAIR=(a,b)=>{const k=[a.n,b.n].sort().join('|');if(Math.hypot(a.c[0]-b.c[0],a.c[1]-b.c[1])<.05&&a.n!==b.n)return true;/* 한 물건이 두 이름으로 기록(cafe = case 위에 커피 바) */if(/의자/.test(k)&&/(bistro|highTable|wallBar|commTable|긴식탁)/.test(k)){const t=/의자/.test(a.n)?b:a,c=/의자/.test(a.n)?a:b;const dx=c.c[0]-t.c[0],dz=c.c[1]-t.c[1];if(Math.abs(dx*t.u[0]+dz*t.u[1])<=t.hl+.05&&Math.abs(-dx*t.u[1]+dz*t.u[0])<=t.hw+.6)return true}/* 제 의자(식탁 바닥 기록이 의자까지 품음) */
 return /^(줄띠\|줄띠|stall\|가벽|가벽\|가벽|높은의자\|높은의자|의자\|의자)$/.test(k)||(/높은의자/.test(k)&&/(화분바|wallBar|highTable|standBar|wineBar|tasting)/.test(k))};
function overlapCheck(extra){const L=FOOT.concat(extra||[]);const proj=(o,ax)=>{const c=o.c[0]*ax[0]+o.c[1]*ax[1],e=Math.abs(o.u[0]*ax[0]+o.u[1]*ax[1])*o.hl+Math.abs(-o.u[1]*ax[0]+o.u[0]*ax[1])*o.hw;return[c-e,c+e]};
 const pen=(a,b)=>{let m=1e9;for(const o of [a,b])for(const ax of [o.u,[-o.u[1],o.u[0]]]){const p=proj(a,ax),q=proj(b,ax);m=Math.min(m,Math.min(p[1],q[1])-Math.max(p[0],q[0]));if(m<=0)return m}return m};
 const bad=[];for(let i=0;i<L.length;i++){const a=L[i];for(let j=i+1;j<L.length;j++){const b=L[j];const rr=a.hl+a.hw+b.hl+b.hw;if(Math.abs(a.c[0]-b.c[0])>rr||Math.abs(a.c[1]-b.c[1])>rr)continue;if(OVL_PAIR(a,b))continue;
   /* 의자 한 쌍이 등 맞댐(같은 자리 ±)인 것은 의자|의자로 이미 뺌 */const d=pen(a,b);if(d>.05)bad.push((a.room||'')+' '+a.n+'('+a.c[0].toFixed(1)+','+a.c[1].toFixed(1)+')↔'+(b.room||'')+' '+b.n+'('+b.c[0].toFixed(1)+','+b.c[1].toFixed(1)+') '+(d*100|0)+'cm')}}
 return{ok:!bad.length,name:'가구끼리 겹침 0(식탁·의자·벤치·진열대·대차·핸드파레트·수레 — 광수 12/13 ②⑩, 5 cm 넘으면 X)',detail:'가구 '+L.length+'개 중 겹침 '+bad.length+(bad.length?': '+bad.slice(0,(typeof process!=='undefined'&&process.env.OVL_ALL)?999:14).join(' / '):''),bad}}
/* 손님 길 위 혼자 선 진열 탁자(광수 12/13 ④ '길 가운데 케이크 탁자 이건 뭐고'): 진열·높은 탁자 종류(cakeTower·vitrine·highTable·island_low·tasting·barrel)의 가운데가 복도(손님 길, 방 번호 0)면 X — 가게 안에만 둠 */
function aloneCheck(){const H=FOOTH;if(!H||!H.regAt)return{ok:true,name:'혼자 선 진열 탁자 0',detail:'기록 없음'};const bad=[];const ISL=/^(cakeTower|vitrine|highTable|island_low|tasting|barrel|bistro)$/,DISP=/^(cakeTower|vitrine|island_low|barrel|highTable|tasting)$/;
 const gap=(a,b)=>{const ea=Math.abs(a.u[0])*a.hl+Math.abs(a.u[1])*a.hw,fa=Math.abs(a.u[1])*a.hl+Math.abs(a.u[0])*a.hw,eb=Math.abs(b.u[0])*b.hl+Math.abs(b.u[1])*b.hw,fb=Math.abs(b.u[1])*b.hl+Math.abs(b.u[0])*b.hw;return Math.max(Math.abs(a.c[0]-b.c[0])-ea-eb,Math.abs(a.c[1]-b.c[1])-fa-fb)};
 for(const f of FOOT){if(!ISL.test(f.n))continue;if(H.regAt(f.c[0],f.c[1])===0){bad.push((f.room||'')+' '+f.n+'('+f.c[0].toFixed(1)+','+f.c[1].toFixed(1)+') 길 위');continue}
  if(!DISP.test(f.n))continue;/* 가게 안 혼자 선 진열 탁자·원통 진열대(팀장 12/13 — 광수 ④ '의자를 두려면 다 두던가'): 다른 진열대·벽 진열장과 1 m 넘게 떨어지고 같은 종류 줄(4 m 안 2개 더)도 아니면 X */
  const near=FOOT.some(g=>g!==f&&!/의자|줄띠|식탁/.test(g.n)&&gap(f,g)<=1.0);const row=FOOT.filter(g=>g!==f&&g.n===f.n&&Math.hypot(g.c[0]-f.c[0],g.c[1]-f.c[1])<4).length>=2;if(!near&&!row)bad.push((f.room||'')+' '+f.n+'('+f.c[0].toFixed(1)+','+f.c[1].toFixed(1)+') 혼자 섬')}
 return{ok:!bad.length,name:'혼자 선 진열 탁자 0 — 손님 길 위 · 가게 안 혼자 선 원통 진열대·낮은 진열 탁자(광수 12/13 ④, 팀장 12/13)',detail:'진열 탁자 중 X '+bad.length+(bad.length?': '+bad.join(' / '):'')}}
/* 식탁마다 의자 수(광수 12/12 21:55 '테이블인데 밑에 의자가 없고'): 손님 식탁 종류별 최소 의자 수 — 둥근 2인 2 · 높은 식탁 4 · 벽 바 3 · 서서 먹는 바 0. 의자 = 식탁 가장자리에서 0.8 m 안 */
const NEED={bistro:2,highTable:4,wallBar:3};
function chairCount(){const T=FOOT.filter(f=>NEED[f.n]),C=FOOT.filter(f=>/의자/.test(f.n));const bad=[];for(const t of T){const r=Math.max(t.hl,t.hw)+.8;let k=0;for(const c of C){const dx=c.c[0]-t.c[0],dz=c.c[1]-t.c[1];const a=Math.abs(dx*t.u[0]+dz*t.u[1]),b=Math.abs(-dx*t.u[1]+dz*t.u[0]);if(a<=t.hl+.8&&b<=t.hw+.8)k++}if(k<NEED[t.n])bad.push(t.room+' '+t.n+'('+t.c[0].toFixed(1)+','+t.c[1].toFixed(1)+') 의자 '+k+'/'+NEED[t.n])}return{ok:!bad.length,n:T.length,bad}}
/* 가구(바닥 사각형, 방향 있음)와 벽 토막·문설주의 겹침 깊이(분리축) — 3 cm 넘으면 뚫음 */
function wallHit(){const H=FOOTH;if(!H)return{ok:true,bad:[]};const R=[];for(const w of (H.WSEG||[]))R.push({c:[w[0],w[1]],u:[w[2],w[3]],hl:w[4]/2,hw:w[5]/2,n:'벽'});
 for(const d of (H.DOORS||[])){if(d.skip||!d.dir)continue;const [dx,dz]=d.dir;for(const s_ of [-1,1])R.push({c:[d.p[0]+dx*(d.w/2+.04)*s_,d.p[1]+dz*(d.w/2+.04)*s_],u:[dx,dz],hl:.04,hw:.15,n:'문설주'})}
 const proj=(o,ax)=>{const c=o.c[0]*ax[0]+o.c[1]*ax[1],e=Math.abs(o.u[0]*ax[0]+o.u[1]*ax[1])*o.hl+Math.abs(-o.u[1]*ax[0]+o.u[0]*ax[1])*o.hw;return[c-e,c+e]};
 const pen=(a,b)=>{let m=1e9;for(const o of [a,b])for(const ax of [o.u,[-o.u[1],o.u[0]]]){const p=proj(a,ax),q=proj(b,ax);m=Math.min(m,Math.min(p[1],q[1])-Math.max(p[0],q[0]));if(m<=0)return m}return m};
 const bad=[];for(const f of FOOT){for(const r of R){if(Math.abs(f.c[0]-r.c[0])>f.hl+f.hw+r.hl+r.hw||Math.abs(f.c[1]-r.c[1])>f.hl+f.hw+r.hl+r.hw)continue;const d=pen(f,r);if(d>.03){bad.push(f.room+' '+f.n+'('+f.c[0].toFixed(1)+','+f.c[1].toFixed(1)+')↔'+r.n+' '+(d*100|0)+'cm');break}}}
 return{ok:!bad.length,bad}}

const PARTS={queueLane,benchLegs,wallBench,chair,table,tset,rolltainer,flatCart,cartBay,cartNest,coldRoom,caster,wasteLite,frame,draw};/* draw(H,'prep'·'corral'·'tasting'·'island_low'·'cafe'…,seg{r,n},spec) = 진열대·작업대 종류별 *//* 12/12 B1b(광수 11:34): 80점 넘은 물건 = 공용 함수 — 다른 층은 DEPT_FOOD.PARTS.chair(H,…)처럼 부름(H = dept_build 도구 묶음) */
const API={MK3,NORTH_DELI,_foot:()=>({H:FOOTH,F:FOOT,Q:QLANES}),_footAdd:(H,n,c,u,hl,hw)=>foot(H,n,c,u,hl,hw),overlapCheck:(...a)=>overlapCheck(...a),aloneCheck:()=>aloneCheck(),queueCheck:()=>queueCheck(),staffLaneCheck:()=>staffLaneCheck(),shopQueues,backExt:BACK_EXT,corrSeats,selfCheck,room:room2,kindOf,begin,finish,txData,TXW,TXH,PARTS,rolltainer,flatCart,rack};/* 롤테이너·평대차는 모든 층 공용(B2 대차실도 이것 — RULES 4장 59, 12/12 공용 물건 직원 B) */
if(typeof module!=='undefined'&&module.exports)module.exports=API;else G.DEPT_FOOD=API;
})(typeof window!=='undefined'?window:globalThis);
