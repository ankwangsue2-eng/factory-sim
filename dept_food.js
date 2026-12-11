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

// 방 이름 → 무엇을 놓을지
function kindOf(n){
 if(/둘레 창고/.test(n))return 'ring';
 if(/손질실/.test(n))return 'prep';
 if(/^정육/.test(n))return 'meat';if(/^수산/.test(n))return 'fish';
 if(/포장 판매/.test(n))return 'pack';/* 평면 바꿈 ③(광수 12/11 20:59): 옛 동쪽 손질실 → 포장 판매(건강식품·전통식품 2) — 대면 없이 다단 냉장·선반 */
 if(/베이커리 2·커피/.test(n))return 'cafe';if(/베이커리/.test(n))return 'bakery';
 if(/디저트/.test(n))return 'dessert';if(/와인|주류/.test(n))return 'wine';if(/전통식품/.test(n))return 'trad';
 if(/반찬|델리/.test(n))return 'deli';if(/푸드홀 좌석/.test(n))return 'seat';if(/푸드홀 음식/.test(n))return 'stalls';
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
function mask(H){const {o,F,pip}=H;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const pg of o.r.p)for(const p of pg[0]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
 x0-=3;z0-=3;x1+=3;z1+=3;const W=Math.ceil((x1-x0)/S),Hh=Math.ceil((z1-z0)/S);if(W*Hh>400000)return null;
 const bb=pg=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of pg[0]){a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])}return[a,b,c,d]};
 const mine=o.r.p.map(pg=>[pg,bb(pg)]),corr=(F.corr.p||[]).map(pg=>[pg,bb(pg)]),cores=[];for(const c of F.cores)for(const q of c.parts)for(const pg of q.p)cores.push([pg,bb(pg)]);
 const others=[];for(const r of F.rooms)if(r.id!==o.r.id)for(const pg of r.p)others.push([pg,bb(pg)]);
 const inL=(L,x,z)=>L.some(([pg,b])=>x>=b[0]&&x<=b[2]&&z>=b[1]&&z<=b[3]&&pip(pg,x,z));
 const m=new Uint8Array(W*Hh);
 for(let j=0;j<Hh;j++)for(let i=0;i<W;i++){const x=x0+(i+.5)*S,z=z0+(j+.5)*S;if(inL(cores,x,z))continue;if(inL(mine,x,z)){m[j*W+i]=2;continue}if(inL(others,x,z))continue;if(inL(corr,x,z))m[j*W+i]=1}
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
  n=[Math.round(n[0]),Math.round(n[1])];out.push({a,b,L,n,ax:Math.abs(dx)>.5?'x':'z'})}}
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
  if(w>.13&&R()<.85){const yb=y0+h*(.3+R()*.3),bh=Math.min(.06,h*.25);Q(acc,[[u+.012,vf+d,yb],[ue-.012,vf+d,yb],[ue-.012,vf+d,yb+bh],[u+.012,vf+d,yb+bh]],nf,LBL[(R()*4)|0])}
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
 for(let u=u0+.08;u<u1-.08;u+=.42+R()*.2)fr.Q(acc,[[u,vf+2*d,y-.03],[u+.065,vf+2*d,y-.03],[u+.065,vf+2*d,y+.015],[u,vf+2*d,y+.015]],nf,R()<.18?TAGR:TAGW)}
// 낮은 다각형 덩이(사과·오렌지·빵 한 알): 바닥 네 점 + 꼭지 = 4면
function lump(fr,acc,u,v,y,ru,rv,h,c){const T=[u,v,y+h];const B=[[u-ru,v,y],[u,v-rv,y],[u+ru,v,y],[u,v+rv,y]];for(let i=0;i<4;i++){const p=[B[i],B[(i+1)%4],T];fr.Q(acc,p,upN(fr,p),i%2?shade(c,.86):c)}}
// 기운 판 위 덩이(과일 상자): 앞 va(ya) → 뒤 vb(yb)
function lumpBed(fr,acc,u0,u1,va,vb,ya,yb,r,c,seed,mr){const R=rng(seed);const nu=Math.max(2,Math.floor((u1-u0)/(2*r))),dv=Math.abs(vb-va),nv=Math.max(1,Math.min(mr||2,Math.floor(dv/(2*r*1.05))));/* 앞 줄 몇 개만 덩이, 뒤는 바닥 면(같은 색 그늘)이 받침 — 삼각형 아낌 */
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const t=(j+.5)*(2*r*1.05)/dv;const v=va+(vb-va)*t,y=ya+(yb-ya)*t;const u=u0+(i+.5+((j%2)?.25:-.25)*.5)*(u1-u0)/nu;const rr=r*(.85+R()*.25);lump(fr,acc,u,v,y-.01,rr,rr,rr*1.25,R()<.3?shade(c,1.12):c)}}
// 텐트 덩이(바게트·식빵·생선·고기 덩이): 길이 축 = u (ax 참이면 v), 등선 높이 h
function tent(fr,acc,a0,a1,b,y,w,h,c,ax){const L=(p,q,yy)=>ax?[b+q,p,yy]:[p,b+q,yy];const e=Math.min(.03,(a1-a0)*.2);
 const S1=[L(a0,-w,y),L(a1,-w,y),L(a1-e,0,y+h),L(a0+e,0,y+h)],S2=[L(a1,w,y),L(a0,w,y),L(a0+e,0,y+h),L(a1-e,0,y+h)];
 fr.Q(acc,S1,upN(fr,S1),c);fr.Q(acc,S2,upN(fr,S2),shade(c,.84));for(const [x,sg] of [[a0,1],[a1,-1]]){const t=[L(x,-w,y),L(x,w,y),L(x+sg*e,0,y+h)];fr.Q(acc,t,upN(fr,t),shade(c,.72))}}
// 바구니(등나무색 테 + 어두운 바닥) — 위가 열린 낮은 상자
function basket(fr,acc,u0,u1,v0,v1,y,h,c){fr.P(u0,u1,v0,v1,y,h,c||WICK,{noTop:1,top:WICKD});fr.Q(acc,[[u0+.01,v0+.01,y+.012],[u1-.01,v0+.01,y+.012],[u1-.01,v1-.01,y+.012],[u0+.01,v1-.01,y+.012]],fr.NU,WICKD)}
// 가격표 꽂이(막대 + 작은 판, 손님 쪽을 봄)
function pick(fr,u,v,y,s){const p=fr.W3(u,v,0),nf=s>0?fr.NF:fr.NB;fr.H.cylA(fr.H.A.fine,[p[0],y,p[2]],[p[0],y+.16,p[2]],.004,3,SSD);fr.Q(fr.H.A.solid,[[u-.05,v+.004*s,y+.12],[u+.05,v+.004*s,y+.12],[u+.05,v+.004*s,y+.19],[u-.05,v+.004*s,y+.19]],nf,TAGW);fr.Q(fr.H.A.solid,[[u-.05,v+.005*s,y+.17],[u+.05,v+.005*s,y+.17],[u+.05,v+.005*s,y+.19],[u-.05,v+.005*s,y+.19]],nf,TAGR)}

function draw(H,t,seg,spec,k){const fr=frame(H,seg);fr.H=H;const sd=(seg.L*13+seg.r[0]*7+seg.r[1]*3)|0;if(!/^(case|cafe|stall)$/.test(t))fr.stampAll();const A=H.A;const {L,D,P,FV,TOP,Q}=fr;const c=fr.W3(L/2,D/2,0);
 switch(t){
 case 'cooler':{// 오픈 냉장 진열대(다단): 차콜 옆판·흰 안판·위 덮개(빛 줄·앞 띠)·기운 선반 4단(가격 레일)·아래 바구니 칸·발판·공기 흡입 그릴
  const pal=spec.pal||COLD,fruit=pal===FRUIT;P(0,L,0,.1,0,2.05,WH);for(const u of [0,L-.06])P(u,u+.06,0,D,0,2.05,CH,{top:CH});
  P(.06,L-.06,0,D-.12,1.9,.18,CH,{top:CH});FV(A.glow,.08,L-.08,D-.12+.003,1.92,1.96,LIT);FV(A.solid,.08,L-.08,D-.12+.003,1.98,2.06,OAK);/* 위 덮개: 빛 줄 + 오크 앞 띠 */
  Q(A.glow,[[.08,.1,1.895],[L-.08,.1,1.895],[L-.08,D-.14,1.895],[.08,D-.14,1.895]],[0,-1,0],LIT);
  P(.06,L-.06,0,D,0,.36,CH,{top:WH});FV(A.solid,.06,L-.06,D+.003,.04,.12,'#1E2022');FV(A.solid,.1,L-.1,D+.004,.2,.32,'#3E4042');/* 발판·흡입 그릴 */
  const lv=[.52,.88,1.24,1.58];lv.forEach((y,q)=>{const dd=D-.22-q*.07;shelfLv(fr,A.solid,.06,L-.06,.1,dd,y,1,WH,sd+q);
   if(fruit){const cc=FRUIT[(sd+q*3)%FRUIT.length];Q(A.solid,[[.1,dd-.03,y+.03],[L-.1,dd-.03,y+.03],[L-.1,.18,y+.06],[.1,.18,y+.06]],fr.NU,shade(cc,.75));lumpBed(fr,A.solid,.1,L-.1,dd-.04,.18,y+.03,y+.06,.06,cc,sd+q,1)}
   else if(q===2&&(sd%2===0))bottles(fr,A.solid,.1,L-.1,dd-.05,y+.022,.26,pal,sd+q,1,{run:5});
   else stock(fr,A.solid,.1,L-.1,dd-.05,.14,y+.022,.27,pal,sd+q*5,1,{w:.13,wr:.2})});
  /* 아래 칸: 낮은 바구니 칸 + 물건 */const nb=Math.max(2,Math.round((L-.12)/.6));for(let i=0;i<nb;i++){const a=.08+i*(L-.16)/nb,b=a+(L-.16)/nb-.03;basket(fr,A.solid,a,b,.14,D-.08,.36,.1,SS);
   if(fruit)lumpBed(fr,A.solid,a+.02,b-.02,D-.14,.2,.4,.43,.06,FRUIT[(sd+i)%FRUIT.length],sd*3+i,1);else stock(fr,A.solid,a+.02,b-.02,D-.12,.2,.38,.12,pal,sd*5+i,1,{w:.08,wr:.08,hmin:.8,hr:.2})}
  H.mark('냉장진열대',c[0],1.1,c[2],fr.n[0],fr.n[1]);break}
 case 'shelf':{// 벽 선반(한쪽): 뒤판(흰)·옆판(오크)·선반 5단·물건
  const h=spec.h||1.8;P(0,L,0,.06,0,h,WH);for(const u of [0,L-.04])P(u,u+.04,0,D,0,h,OAK);P(.04,L-.04,0,D,0,.12,OAK);
  const n=spec.lv||5;for(let q=0;q<n;q++){const y=.12+q*(h-.3)/n;P(.04,L-.04,.06,D,y,.02,WH);goods(fr,A.solid,.06,L-.06,D-.06,y+.02,y+(h-.3)/n-.06,spec.w||.22,spec.pal||GOODS,q*5+(seg.L*3|0))}
  H.mark(spec.mk||'벽선반',c[0],1,c[2],fr.n[0],fr.n[1]);break}
 case 'gondola':{// 양면 곤돌라: 받침·가운데 판·양쪽 선반 4단·끝 판(오크)
  const h=1.45,m=D/2;P(0,L,.05,D-.05,0,.12,DK,{top:WH});P(0,L,m-.03,m+.03,0,h,WH,{top:OAK});for(const u of [0,L-.05])P(u,u+.05,.02,D-.02,0,h,OAK,{top:OAK});
  for(let q=0;q<4;q++){const y=.12+q*.32;for(const sd of [0,1]){const v0=sd?m+.03:.05,v1=sd?D-.05:m-.03;P(.05,L-.05,v0,v1,y,.02,WH);goods(fr,A.solid,.07,L-.07,sd?D-.08:.08,y+.02,y+.27,.24,spec.pal||GOODS,q*4+sd*7+(seg.L*5|0),!sd)}}
  H.mark('양면진열대',c[0],.8,c[2],fr.n[0],fr.n[1]);break}
 case 'produce':{// 과일·채소 섬: 오크 받침 + 기운 상자 줄(양쪽으로 기울어짐)
  P(0,L,0,D,0,.55,OAK,{top:OAK});const m=D/2;const nb=Math.max(2,Math.round(L/.6));const bw=L/nb;
  for(let i=0;i<nb;i++){const u0=i*bw+.03,u1=(i+1)*bw-.03;for(const sd of [0,1]){const va=sd?D-.04:.04,vb=m;const ya=.62,yb=.86;const col=FRUIT[(i*2+sd+(seg.L*3|0))%FRUIT.length];
    fr.Q(A.solid,[[u0,va,ya],[u1,va,ya],[u1,vb,yb],[u0,vb,yb]],[0,1,0],col);fr.Q(A.solid,[[u0,va,.55],[u1,va,.55],[u1,va,ya],[u0,va,ya]],sd?fr.NF:fr.NB,'#8A6B50')}}
  P(0,L,m-.02,m+.02,.86,.05,OAK);H.mark('과일진열대',c[0],.7,c[2],1,0);break}
 case 'table_bread':{// 빵 진열 탁자: 오크 탁자·나무 바구니·빵
  P(0,L,0,D,0,.78,OAK,{top:'#B89878'});const nb=Math.max(2,Math.round(L/.55));const bw=L/nb;
  for(let i=0;i<nb;i++)for(const vv of [D*.28,D*.72]){const u=i*bw+bw/2;P(u-bw/2+.05,u+bw/2-.05,vv-.18,vv+.18,.78,.07,'#8A6B50');for(let q=0;q<2;q++)P(u-bw/2+.1+q*(bw-.2)/2,u-bw/2+.08+(q+1)*(bw-.2)/2,vv-.12,vv+.12,.85,.07,BREAD[(i+q+(vv>D/2?2:0))%BREAD.length])}
  H.mark('빵진열대',c[0],.8,c[2],1,0);break}
 case 'case':{// 손님 쪽 유리 쇼케이스 + 뒤 직원 통로 + 뒤 작업대(벽 쪽). D ≈ 2.9 (뒤 0.7 · 통로 1.0 · 쇼케이스 1.1)
  const b=.7,w=1.0,pal=spec.pal||MEAT;P(0,L,0,b,0,.9,WH,{top:SS});FV(A.solid,.05,L-.05,b+.002,.1,.8,'#DDD8CF');for(let u=.6;u<L-.3;u+=.6)FV(A.fine,u,u+.012,b+.003,.12,.78,'#A6A6A2');/* 아래 문 칸 */
  P(0,L,0,.03,1.0,.9,WH);for(let y=1.15;y<1.9;y+=.15)FV(A.fine,0,L,.032,y,y+.006,'#D6D3CD');/* 뒤 벽 타일 줄눈 */
  {const mw=Math.min(L-.6,3.2),u=L/2;P(u-mw/2,u+mw/2,.03,.07,1.95,.55,CH);FV(A.glow,u-mw/2+.05,u+mw/2-.05,.072,2.0,2.45,SCR);const ni=Math.max(2,Math.floor(mw/.8));for(let q=0;q<ni;q++){const a=u-mw/2+.12+q*(mw-.2)/ni;FV(A.solid,a,a+.22,.078,2.18,2.38,pal[(q+sd)%pal.length]);FV(A.glow,a+.26,a+(mw-.2)/ni-.1,.075,2.3,2.33,LAMP);FV(A.glow,a+.26,a+(mw-.2)/ni-.2,.075,2.22,2.25,LAMP)}}/* 메뉴판: 음식 사진 칸 + 글줄 */
  for(let u=.5;u<L-.5;u+=1.4){P(u,u+.4,.12,.5,.9,.03,'#F4F1EA');P(u+.55,u+.8,.18,.42,.9,.2,SSD,{top:'#B9B9B4'});FV(A.glow,u+.6,u+.75,.42+.002,1.0,1.06,SCR)}/* 도마·저울(화면) */
  const v0=b+w,v1=D;const g=L>=2.6?1.0:.8,Ls=L-g;fr.stampL(0,L,0,b);fr.stampL(0,Ls,v0,v1);
  /* 몸통: 스테인리스 앞판(가로 띠)·차콜 발판·오크 옆 */P(0,Ls,v0,v1,0,.84,SS,{top:WH});FV(A.solid,0,Ls,v1+.002,0,.1,CH);FV(A.solid,0,Ls,v1+.003,.55,.62,OAK);FV(A.fine,0,Ls,v1+.003,.3,.31,SSD);{const e=Ls;P(e,e+.04,b,v1,0,.9,OAK)}
  /* 진열 바닥: 얼음판(수산) 또는 어두운 진열판 */const dk=spec.ice?ICE:'#E9E6E0';Q(A.solid,[[.03,v0+.06,.88],[Ls-.03,v0+.06,.88],[Ls-.03,v1-.1,.86],[.03,v1-.1,.86]],[0,1,0],dk);
  if(spec.ice){const R=rng(sd);for(let u=.1;u<Ls-.1;u+=.16)lump(fr,A.solid,u+R()*.05,v1-.18,.86,.07,.05,.025,'#F7FAFA')}
  const nt=Math.max(2,Math.round(Ls/.36));const tw=Ls/nt;
  for(let i=0;i<nt;i++){const u0=i*tw+.03,u1=(i+1)*tw-.03,uc=(u0+u1)/2,col=pal[(i+sd)%pal.length];
   if(spec.ice){for(let j=0;j<2;j++)for(let r=0;r<2;r++){const uu=u0+(j+.5)*(u1-u0)/2,fa=v0+.12+r*.36+(j%2)*.05,fb=fa+.3,fc=r?shade(col,.92):col;tent(fr,A.solid,fa+.06,fb,uu,.88,.035,.04,fc,true);Q(A.solid,[[uu,fa+.07,.885],[uu-.035,fa,.884],[uu+.035,fa,.884]],[0,1,0],shade(col,.62));Q(A.solid,[[uu-.012,fb-.05,.905],[uu+.012,fb-.05,.905],[uu+.012,fb-.03,.905],[uu-.012,fb-.03,.905]],[0,1,0],'#1E1F21')}}/* 생선 2줄(몸통·꼬리·눈) */
   else{Q(A.solid,[[u0,v0+.1,.885],[u1,v0+.1,.885],[u1,v1-.14,.875],[u0,v1-.14,.875]],[0,1,0],TRAY);/* 검은 쟁반 */
    if(pal===MEAT){for(let j=0;j<3;j++){const vv=v0+.18+j*(v1-v0-.4)/2;fr.P(u0+.03,u1-.03,vv-.07,vv+.07,.885,.035+(j%2)*.015,col,{top:shade(col,1.12),noEnds:1})}}/* 고기 덩이 */
    else if(pal===DELI||pal===FISH){for(let j=0;j<2;j++){const va=v0+.12+j*.36,vb=va+.32,cc=pal[(i*2+j+sd)%pal.length];fr.P(u0,u1,va,vb,.885,.07,'#E9E9E6',{noTop:1});Q(A.solid,[[u0+.012,va+.012,.94],[u1-.012,va+.012,.94],[u1-.012,vb-.012,.94],[u0+.012,vb-.012,.94]],fr.NU,cc);lump(fr,A.solid,uc,(va+vb)/2,.94,(u1-u0)*.3,.1,.03,shade(cc,1.12))}}/* 반찬 통(흰 테 + 반찬 면 + 소복한 덩이) */
    else{for(let j=0;j<2;j++){const vv=v0+.27+j*.38,cc=pal[(i*2+j+sd)%pal.length];if((i+j)%3!==2){const p=fr.W3(uc,vv,0);H.cyl(p[0],p[2],Math.min(.12,(u1-u0)*.42),.885,.09,cc,{seg:8,blk:false});H.cyl(p[0],p[2],Math.min(.1,(u1-u0)*.35),.975,.012,j?'#F4F1EA':'#C9574A',{seg:8,blk:false})}/* 둥근 케이크(위 장식) */
      else for(let q=0;q<3;q++)lump(fr,A.solid,u0+(q+.5)*(u1-u0)/3,vv,.885,.055,.07,.04,BREAD[(q+i+sd)%BREAD.length])}}}/* 작은 빵 */
   Q(A.solid,[[uc-.05,v1-.11,.88],[uc+.05,v1-.11,.88],[uc+.05,v1-.11,.93],[uc-.05,v1-.11,.93]],fr.NF,i%5===2?TAGR:TAGW)}/* 가격표 */
  /* 유리: 세운 앞 유리 + 기운 위 유리 + 스테인리스 윗판 + 안 빛 줄 */Q(A.glassA,[[0,v1-.04,.84],[Ls,v1-.04,.84],[Ls,v1-.04,1.02],[0,v1-.04,1.02]],fr.NF,GLS);
  Q(A.glassA,[[0,v1-.04,1.02],[Ls,v1-.04,1.02],[Ls,v1-.34,1.3],[0,v1-.34,1.3]],[fr.n[0]*.7,.7,fr.n[1]*.7],GLS);H.cylA(A.fine,fr.W3(0,v1-.04,1.02),fr.W3(Ls,v1-.04,1.02),.008,4,SS);
  P(0,Ls,v0,v0+.26,1.28,.04,SS,{top:SS});fr.Q(A.glow,[[.05,v0+.02,1.275],[Ls-.05,v0+.02,1.275],[Ls-.05,v0+.24,1.275],[.05,v0+.24,1.275]],[0,-1,0],LIT);Q(A.glassA,[[0,v0+.26,1.31],[Ls,v0+.26,1.31],[Ls,v1-.34,1.31],[0,v1-.34,1.31]],fr.NU,GLS);H.cylA(A.fine,fr.W3(0,v1-.34,1.31),fr.W3(Ls,v1-.34,1.31),.01,4,SS);/* 뒤 좁은 윗판(빛 줄) + 앞은 윗유리 */
  for(const u of [0,Ls-.04])P(u,u+.04,v0,v1,.84,.48,SS);Q(A.glassA,[[0,v0,.88],[Ls,v0,.88],[Ls,v0,1.28],[0,v0,1.28]],fr.NB,GLS);/* 옆 판·뒤 미닫이 유리 */
  /* 쇼케이스 위 조명 막대(매단 줄) */{const p0=fr.W3(.2,v1-.25,2.4),p1=fr.W3(Ls-.2,v1-.25,2.4);P(.2,Ls-.2,v1-.3,v1-.2,2.4,.05,CH);Q(A.glow,[[.25,v1-.3,2.398],[Ls-.25,v1-.3,2.398],[Ls-.25,v1-.2,2.398],[.25,v1-.2,2.398]],[0,-1,0],WARM);for(const p of [p0,p1])H.cylA(A.fine,[p[0],2.45,p[2]],[p[0],2.95,p[2]],.004,3,'#6A6A66')}
  if(H.SPOTS)H.SPOTS.push({n:(H.o.n||'')+' 직원',p:[fr.W3(Ls/2,b+w/2,0)[0],fr.W3(Ls/2,b+w/2,0)[2]]});
  H.mark('냉장쇼케이스',fr.W3(L/2,v0+.5,0)[0],1,fr.W3(L/2,v0+.5,0)[2],fr.n[0],fr.n[1]);break}
 case 'wine':{// 와인 장: 오크 틀·병 칸(병 끝 색 줄)
  const h=2.1;P(0,L,0,D,0,.1,OAK);P(0,L,0,.05,0,h,'#8A6B50');const nc=Math.max(1,Math.round(L/1.0));const cw=L/nc;
  for(let i=0;i<=nc;i++){const u=Math.min(L-.05,i*cw);P(u,u+.05,0,D,0,h,OAK,{top:OAK})}
  for(let q=0;q<9;q++){const y=.2+q*.2;P(0,L,0,D,y-.015,.015,OAK,{acc:A.fine});goods(fr,A.solid,.06,L-.06,D-.04,y,y+.13,.11,WINE,q*3)}
  P(0,L,0,D,h,.06,OAK,{top:OAK});H.mark('와인진열장',c[0],1.1,c[2],fr.n[0],fr.n[1]);break}
 case 'wine_island':{// 와인 탁자(낮은 섬): 상자 위 병 세움
  P(0,L,0,D,0,.75,OAK,{top:'#B89878'});const nb=Math.max(3,Math.round(L/.18));for(let i=0;i<nb;i++)for(const vv of [D*.3,D*.7]){const u=(i+.5)*L/nb;const p=fr.W3(u,vv,0);H.cyl(p[0],p[2],.035,.75,.3,WINE[(i*2+(vv>D/2?1:0))%WINE.length],{seg:5,blk:false})}
  break}
 case 'stall':{// 푸드홀 음식 가게: 뒤 주방 줄(스테인리스 느낌)·후드·직원 통로·앞 계산대(오크)·메뉴판
  const b=.8,w=1.2;P(0,L,0,b,0,.9,'#DDD8CF',{top:SS});for(let u=.3;u<L-.6;u+=1.1){P(u,u+.6,.1,.65,.9,.06,DK);for(const q of [.2,.45])H.cyl(fr.W3(u+q,.37,0)[0],fr.W3(u+q,.37,0)[2],.11,.96,.12,SSD,{seg:8,blk:false})}
  P(.1,L-.1,0,b+.1,2.15,.45,SS,{top:'#B9B9B4'});P(0,L,0,.03,.9,1.7,WH);/* 후드·뒤 타일 */
  const v0=b+w,Lc=L-1.0;fr.stampL(0,L,0,b);fr.stampL(0,Lc,v0,D);P(0,Lc,v0,D,0,1.0,OAK,{top:'#E9E4DA'});FV(A.solid,0,Lc,D+.002,0,.1,CH);P(.2,Lc-.2,v0,v0+.35,1.0,.25,WH,{top:SS});/* 계산대(한쪽 끝 1 m 비움)·내놓는 선반 */
  {const mw=Math.min(L-.4,3.4),u=L/2;P(u-mw/2,u+mw/2,v0-.05,v0,2.25,.7,CH);fr.FV(A.glow,u-mw/2+.05,u+mw/2-.05,v0+.002,2.3,2.9,SCR);for(let q=0;q<4;q++)fr.FV(A.glow,u-mw/2+.25,u-.1,v0+.004,2.78-q*.14,2.8-q*.14,LAMP);for(let q=0;q<4;q++)fr.FV(A.glow,u+.1,u+mw/2-.25,v0+.004,2.78-q*.14,2.8-q*.14,LAMP)}
  // 앞에 음식 모형(몇 접시)
  for(let u=.5;u<Lc-.4;u+=.7){const p=fr.W3(u,v0+.18,0);H.cyl(p[0],p[2],.12,1.25,.03,WH,{seg:8,blk:false});H.cyl(p[0],p[2],.08,1.28,.04,DELI[(u*10|0)%DELI.length],{seg:6,blk:false})}
  if(spec.nm)signAt(H,fr,L/2,v0+.2,2.0,spec.nm);
  if(H.SPOTS)H.SPOTS.push({n:(H.o.n||'')+' 직원 '+(spec.nm||''),p:[fr.W3(L/2,b+w/2,0)[0],fr.W3(L/2,b+w/2,0)[2]]});
  H.mark('푸드홀가게',c[0],1,c[2],fr.n[0],fr.n[1]);break}
 case 'tables':{// 4인 식탁 묶음(의자 포함, 몸체 = 의자까지)
  const nset=Math.max(1,Math.floor(L/1.9+1e-6)),nrow=Math.max(1,Math.floor(D/1.85+1e-6));const sw=L/nset,sh=D/nrow;for(let ii=0;ii<nset*nrow;ii++){const i=ii%nset,jr=Math.floor(ii/nset);const u=(i+.5)*sw,v=(jr+.5)*sh;const p=fr.W3(u,v,0);
   H.cyl(p[0],p[2],.06,0,.72,CH,{seg:6,blk:false});H.obox(p[0],p[2],fr.ux,fr.uz,.04+.76,.8,.72,.04,'#B89878',{blk:false,top:'#C9AE8E'});H.obox(p[0],p[2],fr.ux,fr.uz,.5,.5,0,.03,CH,{blk:false});
   for(const [du,dv,f] of [[0,-.62,1],[0,.62,-1],[-.62,0,2],[.62,0,-2]]){const q=fr.W3(u+du,v+dv,0);const ax=Math.abs(f)===1;const nx=ax?fr.n[0]*f:fr.ux*(f>0?1:-1),nz=ax?fr.n[1]*f:fr.uz*(f>0?1:-1);
    H.obox(q[0],q[2],-nz,nx,.42,.42,.44,.05,OAK,{blk:false,top:'#B89878'});const bk=[q[0]-nx*.19,q[2]-nz*.19];H.obox(bk[0],bk[1],-nz,nx,.42,.04,.49,.4,OAK,{blk:false});H.cyl(q[0],q[2],.025,0,.44,CH,{seg:4,blk:false})}}
  H.mark('푸드홀좌석',c[0],.7,c[2],1,0);break}
 case 'checkout':{// 계산대: 몸통(흰)·이음띠(차콜)·화면·카드 단말·장바구니 받침
  P(0,L,0,D,0,.88,WH,{top:'#E9E4DA'});FV(A.solid,0,L,D+.002,0,.1,CH);fr.TOP(A.solid,.1,L*.55,.15,D-.15,.885,DK);
  const s=fr.W3(L*.75,D*.35,0);H.obox(s[0],s[2],fr.ux,fr.uz,.34,.04,1.05,.26,CH,{blk:false});H.cyl(s[0],s[2],.02,.88,.17,CH,{seg:4,blk:false});
  {const q=fr.W3(L*.75,D*.35+.025,0);H.plate(A.glow,q[0],1.18,q[2],fr.n[0],fr.n[1],.3,.2,.004,SCR)}
  const kq=fr.W3(L*.9,D-.15,0);H.obox(kq[0],kq[2],fr.ux,fr.uz,.12,.18,.88,.06,CH,{blk:false});
  H.obox(fr.W3(L+.25,D/2,0)[0],fr.W3(L+.25,D/2,0)[2],fr.ux,fr.uz,.04,.04,0,1.0,SSD,{blk:false});
  if(H.SPOTS)H.SPOTS.push({n:'계산대',p:[fr.W3(L*.75,-.5,0)[0],fr.W3(L*.75,-.5,0)[2]]});
  H.mark('계산대',c[0],1,c[2],fr.n[0],fr.n[1]);break}
 case 'cafe':{// 카페 계산대 + 커피 기계(뒤 작업대 위) + 빵 유리장
  spec.pal=CAKE;draw(H,'case',seg,Object.assign({},spec,{pal:BREAD}),k);const f2=fr;const p=f2.W3(L*.3,.35,0);H.obox(p[0],p[2],f2.ux,f2.uz,.7,.5,.9,.45,'#B9B9B4',{blk:false,top:SSD});H.obox(p[0],p[2],f2.ux,f2.uz,.5,.1,1.15,.12,CH,{blk:false});
  H.mark('커피기계',p[0],1.1,p[2],f2.n[0],f2.n[1]);return}
 case 'prep':{// 손질실 작업대(스테인리스 느낌)·개수대
  P(0,L,0,D,0,.88,'#DDD8CF',{top:SS});for(let u=.3;u<L-.6;u+=1.6){fr.TOP(A.solid,u,u+.7,.1,D-.1,.885,SSD)}P(0,L,0,.03,.88,.6,WH);H.mark('손질작업대',c[0],.9,c[2],fr.n[0],fr.n[1]);break}
 case 'island_low':{// 낮은 진열 탁자(전통식품·디저트): 오크 + 물건 줄 2
  P(0,L,0,D,0,.72,OAK,{top:'#B89878'});const pal=spec.pal||JAR;const nb=Math.max(3,Math.round(L/.3));for(let i=0;i<nb;i++)for(const vv of [D*.3,D*.7]){const u=(i+.5)*L/nb;const p=fr.W3(u,vv,0);H.obox(p[0],p[2],fr.ux,fr.uz,.2,.18,.72,.16+(i%3)*.04,pal[(i+(vv>D/2?3:0))%pal.length],{blk:false})}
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
const STALLS=['한식','분식','일식','중식','양식','아시안'];
const _draw=draw;draw=function(H,t,seg,spec,k){if(t==='stall'){H._st=(H._st||0);spec=Object.assign({},spec,{nm:STALLS[H._st%STALLS.length]});H._st++}return _draw(H,t,seg,spec,k)};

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
const _room=room;
function room2(H){const k=kindOf(H.o.n||'');if(k==='ring')return ring(H);if(k!=='grocery')return _room(H);
 // 가공: 계산대 먼저 → 벽 → 섬
 const M=mask(H);if(!M)return true;const P={M,AIS:1.9,items:[]};checkouts(H,M,P);const plan=PLAN.grocery;
 const runs=wallRuns(H,M,[],1.9);let wi=0;for(const r of runs){const spec=plan.wall[Math.min(wi,plan.wall.length-1)];const rr=fitRun(M,r,spec.D,1.9,P);if(!rr)continue;for(const seg of split(rr,spec.max||99,spec.gap||0)){place(M,P,seg,spec.D,1.9);draw(H,spec.t,seg,spec,k)}wi++}
 islands(H,M,P,plan.island,k);if(P.items.length>1)sign(H,P.items[P.items.length-1],SIGN.grocery);return true}

// ---------- 둘레 창고(B1-13, 직원만): 둘레 길 3.6 m는 비우고 — 검품 창고 뒤 냉장·냉동실, 동쪽 바깥벽 쓰레기·분리수거, 서쪽 화물 EV 옆 대차 자리, 나머지 팔레트 랙(통로 3.0 m) ----------
// 램프 띠: 지하 2층 나선 램프(IN·OUT, 폭 10.9 m)가 이 층 높이를 지나가는 남쪽(z < -79.4)·서쪽(x < 254.5) 띠는 막고 벽만 세움(램프 3D는 dept:램프 몫).
const RING={rampZ:-79.4,rampX:254.5,CLR:3.6,AIS:3.0,BAY:2.7,DD:1.1,maxBay:230};
function ring(H){const {o}=H;const pg=o.r.p[0];const out=pg[0],hole=pg[1]||[];
 let X0=1e9,Z0=1e9,X1=-1e9,Z1=-1e9;for(const p of out){X0=Math.min(X0,p[0]);X1=Math.max(X1,p[0]);Z0=Math.min(Z0,p[1]);Z1=Math.max(Z1,p[1])}
 const RZ=RING.rampZ,RX=RING.rampX;
 const segD=(x,z)=>{let m=1e9;for(let k=0;k<hole.length;k++){const a=hole[k],b=hole[(k+1)%hole.length];const dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1;let t=((x-a[0])*dx+(z-a[1])*dz)/l2;t=Math.max(0,Math.min(1,t));m=Math.min(m,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz))}return m};
 const inHole=(x,z)=>hole.length&&H.pip([hole],x,z);
 const placed=[];const ptOK=(x,z)=>x>RX+.3&&z>RZ+.3&&x<X1-.3&&z<Z1-.3&&!inHole(x,z)&&segD(x,z)>=RING.CLR;
 const rectOK=(r,pad)=>{for(let x=r[0];x<=r[2]+1e-6;x+=Math.max(.5,(r[2]-r[0])/Math.ceil((r[2]-r[0])/1)))for(const z of [r[1],r[3]])if(!ptOK(x,z))return false;
   for(let z=r[1];z<=r[3]+1e-6;z+=Math.max(.5,(r[3]-r[1])/Math.ceil((r[3]-r[1])/1)))for(const x of [r[0],r[2]])if(!ptOK(x,z))return false;
   for(const q of placed)if(r[0]<q[2]+pad&&r[2]>q[0]-pad&&r[1]<q[3]+pad&&r[3]>q[1]-pad)return false;return true};
 const take=r=>{placed.push(r);return r};
 // 1) 램프 띠 막음 + 띠 앞 벽(콘크리트, 잘린 벽 높이)
 {const W=.25,c='#D7D5D0',top='#6A645C';H.stamp((X0+X1)/2,(Z0+RZ)/2,1,0,(X1-X0)/2,(RZ-Z0)/2);H.stamp((X0+RX)/2,(RZ+Z1)/2,1,0,(RX-X0)/2,(Z1-RZ)/2);
  H.obox((RX+X1)/2,RZ-W/2,1,0,X1-RX,W,0,1.2,H.fin('#E7E7E3','벽(후방)'),{top});H.obox(RX-W/2,(RZ+Z1)/2,0,1,Z1-RZ+W,W,0,1.2,H.fin('#E7E7E3','벽(후방)'),{top});
  for(let x=RX+6;x<X1-3;x+=12)H.obox(x,RZ-W-.01,1,0,4,.02,.15,.15,'#2B2D30',{blk:false});}
 // 2) 냉장·냉동실 — 검품 창고(B1-01) 뒷문 남쪽
 const dIn=(H.DOORS||[]).find(d=>(d.a===o.id||d.b===o.id)&&/B1-01/.test(d.a+d.b));const cx=dIn?dIn.p[0]:300;
 const cold=[];for(const [dx,nm] of [[-15,'냉동실'],[-6,'냉장실'],[6,'냉장실'],[15,'냉장실']]){const r=[cx+dx-4,RZ+.6,cx+dx+4,RZ+.6+6.5];if(rectOK(r,1.2)){take(r);cold.push([r,nm])}}
 for(const [r,nm] of cold)coldRoom(H,r,nm);
 // 3) 쓰레기·분리수거 — 동쪽 바깥벽(손질실·화물 EV 동쪽에서 대차로)
 if(H.wasteRoom){for(let z=-64;z<-30;z+=1){const r=[X1-3.3,z,X1-.3,z+10.5];if(rectOK(r,1.2)){take(r);H.wasteRoom(r);break}}}
 // 4) 대차 자리 — 서쪽 화물 EV 옆 띠
 if(H.cartRoom){for(let z=-52;z<-20;z+=1){const r=[RX+.4,z,RX+.4+4.4,z+10];if(rectOK(r,1.2)){take(r);H.cartRoom(r);break}}}
 // 5) 팔레트 랙(뒤붙임 2.2 m, 통로 3.0 m)
 let nb=0;const A=RING.AIS,D=RING.DD*2,B=RING.BAY;
 const sweep=(ax,u0,u1,v0,v1,lim)=>{for(let v=v0;v+D<=v1&&nb<lim;v+=D+A){let run=0,us=null;
   for(let u=u0;u+B<=u1+1e-6&&nb<lim;u+=B){const r=ax?[u,v,u+B,v+D]:[v,u,v+D,u+B];const ok=rectOK(r,A-.01);
    if(ok&&run<5){if(us===null)us=u;run++;nb++}
    else{if(run){rack(H,ax,us,us+run*B,v,D,take(ax?[us,v,us+run*B,v+D]:[v,us,v+D,us+run*B]))}run=0;us=null;if(ok){u+=A-B+.0001}}}
   if(run){rack(H,ax,us,us+run*B,v,D,take(ax?[us,v,us+run*B,v+D]:[v,us,v+D,us+run*B]))}}};
 const M=RING.maxBay;sweep(true,RX+.6,X1-.6,RZ+.6,-60,M*.25);sweep(false,RZ+.6,Z1-.6,336+RING.CLR,X1-.4,M*.5);sweep(false,RZ+.6,Z1-.6,RX+.5,264-RING.CLR,M*.6);sweep(true,RX+.6,X1-.6,30,Z1-.4,M);
 return true}
// 팔레트 랙 한 줄(뒤붙임): 기둥(진회)·가로보(주황) 3단, 팔레트 + 짐(상자·흰 랩)
function rack(H,ax,u0,u1,v,D,r){const B=(a0,a1,b0,b1,y,h,c,op)=>ax?H.box(a0,b0,a1,b1,y,h,c,op):H.box(b0,a0,b1,a1,y,h,c,op);const n=Math.round((u1-u0)/RING.BAY);const UP='#5d646b',BM='#e07b1f';
 H.stamp((r[0]+r[2])/2,(r[1]+r[3])/2,1,0,(r[2]-r[0])/2,(r[3]-r[1])/2);
 for(let k=0;k<=n;k++){const u=u0+(u1-u0)*k/n;B(u-.05,u+.05,v,v+D,0,3.5,UP,{blk:false})}
 for(const y of [1.2,2.4])for(const vv of [v,v+D-.08])B(u0,u1,vv,vv+.08,y,.12,BM,{blk:false});
 const R=rng(Math.round(u0*7+v*13));const GO=['#b98b55','#c9a06a','#DAD5CA','#A58A62','#E7E7E3'];
 for(const [y,lv] of [[0,0],[1.32,1],[2.52,2]])for(const s of [0,1]){const v0=v+(s?D/2+.05:.05),v1=v0+D/2-.1;for(let k=0;k<n;){const m=Math.min(n-k,1+((R()*3)|0));if(R()>(lv?.2:.1)){const a=u0+k*RING.BAY+.15,b=u0+(k+m)*RING.BAY-.15;
   const h=.6+R()*.4;B(a+.05,b-.05,v0+.04,v1-.04,y+.02,h,GO[(R()*GO.length)|0],{blk:false});if(lv===0)B(a,b,v0,v1,y+.02,.13,'#9b7b55',{blk:false,noTop:1})}k+=m}}/* 짐 덩이(1~3칸씩 — 삼각형 아낌), 바닥 단만 팔레트 보임 */
 H._nb=(H._nb||0)+n;if(!H._rk){H._rk=1;const c=[(r[0]+r[2])/2,(r[1]+r[3])/2];H.mark('팔레트랙',c[0],1.2,c[1],ax?0:1,ax?1:0)}}
const rng=seed=>{let s=(seed>>>0)||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)};
// 냉장·냉동실(조립식 단열 패널 방): 흰 패널 상자 + 스테인리스 문(북쪽 = 둘레 길 쪽) + 위 실외기 + 문 옆 온도 표시
function coldRoom(H,r,nm){const [x0,z0,x1,z1]=r;const P='#E7E7E3',ST='#A6A6A2';const h=3.0;
 H.box(x0,z0,x1,z1,0,h,P,{top:'#DAD5CA'});for(let x=x0+1.2;x<x1-.1;x+=1.2)H.box(x-.01,z1,x+.01,z1+.012,.05,h-.1,'#CFCBC2',{blk:false,noTop:1});
 const dc=(x0+x1)/2;H.box(dc-.8,z1,dc+.8,z1+.06,0,2.3,ST,{blk:false});H.box(dc-.04,z1+.06,dc+.04,z1+.1,1.0,.25,'#2B2D30',{blk:false});
 H.plate(H.A.glow,dc+1.2,1.6,z1+.03,0,1,.22,.12,.01,'#2B3440');
 for(const x of [x0+1.5,x1-2.5]){H.box(x,z0+1,x+1.2,z0+2.2,h,.7,'#B8BAB8',{blk:false,top:'#9C9C97'});H.cyl(x+.6,z0+1.6,.4,h+.71,.02,'#2B2D30',{seg:8,blk:false})}
 H.mark(nm==='냉동실'?'냉동실':'냉장실',dc,1.2,z1+.1,0,1)}

const API={room:room2,kindOf};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else G.DEPT_FOOD=API;
})(typeof window!=='undefined'?window:globalThis);
