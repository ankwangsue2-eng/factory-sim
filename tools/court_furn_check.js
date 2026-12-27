#!/usr/bin/env node
// 중정 둘레 가구 검사 ②: tools/court_dump.py 가 진짜 화면에서 뽑은 덩어리(이어진 세모)로
//  중정 선(유리·창살·난간·벽·턱)과 가구(의자·탁자·화분·쓰레기통·안내판·파라솔·난간 달린 데크 …)가 겹치는 곳을 층마다 셈.
//  ① 뚫음 = 가구 바닥 모양이 선의 실제 조각(창살·유리 테·벽 조각·턱)과 1.2 cm 넘게 겹침(높이도 겹칠 때만)
//  ② 넘어감 = 유리·벽이 있는 자리에서 가구가 선 안팎 양쪽으로 4.5 cm 넘게 나감
//  ③ 좌우(x=40) 짝이 없는 겹침은 따로 표시
// 쓰기: node tools/court_furn_check.js <뽑은 폴더> [-v] [층…]      끝값 = 겹침 수(0이면 0)
// 12시 모서리 = 북쪽(y 55 위)에서 아치(x 32.5~47.5) 밖. 아치·문·다리처럼 선이 열린 곳을 지나는 것은 세지 않음(선 조각이 없으므로)
const fs=require('fs'),path=require('path'),dir=process.argv[2],V=process.argv.includes('-v'),only=process.argv.slice(3).filter(a=>/^\d+$/.test(a)).map(Number)
// 선 자체·건물 껍데기(가구가 아님)
const ARCH=/^R11 |^(lin|vc|inn|out|rim|wood|glass|cw\d*)$|^court rail|바닥·빛|유도등|Courtyard\.lights|^S-OUT|· 마감 ·|stone-cut|^아치 ·|shell$|glazing|^EV ·|^ESC ·|· finish$|^A25 · (glass|B|C)$|hinges$|디테일 1224|· fire$|· signs |옆 간판|금속 글자|^R19 /
// 선에 일부러 붙이거나 걸친 것(문·난간 끝·벽걸이)은 이름으로 뺌 — 뺀 까닭을 옆에 적을 것
const ALLOW=[/^A25 · /] // 16층 전망 레스토랑(a25): 곡선 바·돌 받침이 처음부터 휜 선을 따라 한 덩어리로 지어짐(바 윗판이 받침 위에 얹힘)
// 가구가 아닌 구조물이 선에 맞닿는 곳은 tools/court_furn_allow.json 에 [층, 이름, x, y, 까닭] 으로 적어 두고 따로 셈(0.6 m 안 같은 이름)
const KNOWN=(()=>{try{return JSON.parse(fs.readFileSync(path.join(__dirname,'court_furn_allow.json'),'utf8'))}catch(e){return []}})(),MAKE=process.argv.includes('--allow')
const TH=.045,DEPTH=.012
const poly=H=>{const P=[];for(let i=0;i<H.length;i+=2)P.push([H[i],H[i+1]]);return P}
const axes=P=>{const A=[];if(P.length===1)return A;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],u=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(u,v);if(l<1e-6)continue;A.push([-v/l,u/l]);if(P.length===2){A.push([u/l,v/l]);break}}return A}
// 두 볼록 모양이 겹친 깊이(안 겹치면 음수)
function sat(P,Q){let best=1e9;for(const [x,y] of [...axes(P),...axes(Q)]){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of P){const t=p[0]*x+p[1]*y;a=Math.min(a,t);b=Math.max(b,t)}for(const p of Q){const t=p[0]*x+p[1]*y;c=Math.min(c,t);d=Math.max(d,t)}best=Math.min(best,Math.min(b,d)-Math.max(a,c));if(best<0)return best}return best}
const clock=(x,y)=>{if(y>55&&(x<32.5||x>47.5))return x<40?'12시 왼쪽':'12시 오른쪽';let h=Math.round(Math.atan2(x-40,y-33)/Math.PI*6);if(h<=0)h+=12;return h+'시'}
let total=0,structure=0;const table=[],made=[]
// 1층은 중정이 아니라 로비(옛 벽선·매장 진열)라 이 선으로 재면 안 됨 → 2층부터
for(let f=2;f<=17;f++){
 if(only.length&&!only.includes(f))continue
 const file=path.join(dir,f+'F.json');if(!fs.existsSync(file)){console.log(`? ${f}층 뽑은 자료 없음`);total++;continue}
 const D=JSON.parse(fs.readFileSync(file,'utf8')),A=[],F=[]
 for(const p of D.part){const [m,k,n,lo,hi,d0,d1,e0,e1,...H]=p,nm=D.mesh[m][0],P=poly(H);if(!P.length)continue
  const xs=P.map(q=>q[0]),ys=P.map(q=>q[1]),box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],o={nm,k,lo,hi,d0,d1,P,box,cx:(box[0]+box[2])/2,cy:(box[1]+box[3])/2}
  if(ARCH.test(nm)){if(d1-d0<=.5&&d0>-.5&&d1<.6&&hi-lo>.03&&Math.hypot(box[2]-box[0],box[3]-box[1])<4)A.push(o)}
  else if(hi>.04&&box[2]-box[0]<7&&box[3]-box[1]<7&&d0<.7&&d1>-.7&&!ALLOW.some(r=>r.test(nm)))F.push(o)}
 const hits=[]
 for(const o of F){let deep=0,why=''
  const nearA=A.filter(a=>a.box[0]<o.box[2]+.1&&a.box[2]>o.box[0]-.1&&a.box[1]<o.box[3]+.1&&a.box[3]>o.box[1]-.1&&Math.min(a.hi,o.hi)-Math.max(a.lo,o.lo)>.02)
  for(const a of nearA){const d=sat(o.P,a.P);if(d>DEPTH&&d>deep){deep=d;why='뚫음 '+a.nm.slice(0,14)}}
  const open=f<14&&o.cy>55&&o.box[0]>32.5-.02&&o.box[2]<47.5+.02 // 북쪽 아치(13층까지 트임)
  if(o.d0<-TH&&o.d1>TH&&!open&&(nearA.length||A.some(a=>Math.hypot(a.cx-o.cx,a.cy-o.cy)<2.3&&Math.min(a.hi,o.hi)-Math.max(a.lo,o.lo)>.02))){const d=Math.min(-o.d0,o.d1);if(d>deep){deep=d;why='넘어감'}}
  if(deep)hits.push({...o,deep,why})}
 // 가까운 덩어리끼리 한 물건으로(같은 이름, 0.9 m 안)
 const G=[];for(const h of hits.sort((a,b)=>b.deep-a.deep)){const g=G.find(g=>g.nm===h.nm&&Math.hypot(g.cx-h.cx,g.cy-h.cy)<.9);if(g){g.n++;g.box=[Math.min(g.box[0],h.box[0]),Math.min(g.box[1],h.box[1]),Math.max(g.box[2],h.box[2]),Math.max(g.box[3],h.box[3])]}else G.push({...h,n:1})}
 for(const g of G)g.pair=G.some(o=>o!==g&&o.nm===g.nm&&Math.abs(80-o.cx-g.cx)<.25&&Math.abs(o.cy-g.cy)<.25)||Math.abs(g.cx-40)<.3
 const known=G.filter(g=>KNOWN.some(k=>k[0]===f&&g.nm.startsWith(k[1])&&Math.hypot(k[2]-g.cx,k[3]-g.cy)<.6));if(MAKE)for(const g of G)if(!known.includes(g))made.push([f,g.nm.slice(0,40),+g.cx.toFixed(2),+g.cy.toFixed(2),(/cabinetry|finish|실내/.test(g.nm)?'매장·실 안 칸막이·간판이 벽에 붙음':/38 B/.test(g.nm)?'문턱을 지나는 납작한 깔개':/노을 언덕|테라스 카페|반송|쉼터/.test(g.nm)?'마당·카페 구조물(벽·문틀·인방·기둥·아치 옆)':'구조물')+' — 가구 아님으로 넘김(12/27, 하나하나 눈으로 보지는 못함) · '+g.why+' '+(g.deep*100).toFixed(0)+' cm · 높이 '+g.lo.toFixed(2)+'~'+g.hi.toFixed(2)])
 for(const g of known)G.splice(G.indexOf(g),1);structure+=known.length
 const c12=G.filter(g=>/^12시/.test(clock(g.cx,g.cy))).length
 table.push([f,G.length,c12,G.filter(g=>!g.pair).length]);total+=G.length
 console.log(`${G.length?'X':'O'} ${f}층 · 선 조각 ${A.length} · 둘레 가구 덩어리 ${F.length} · 겹친 물건 ${G.length}(12시 모서리 ${c12}, 한쪽만 ${G.filter(g=>!g.pair).length})`)
 for(const g of V?G:G.slice(0,12))console.log(`   ${clock(g.cx,g.cy).padEnd(8)} ${g.nm.slice(0,26).padEnd(26)} (${g.cx.toFixed(2)}, ${g.cy.toFixed(2)}) 높이 ${g.lo.toFixed(2)}~${g.hi.toFixed(2)} · ${g.why} ${(g.deep*100).toFixed(1)} cm · 덩어리 ${g.n}${g.pair?'':' · 짝 없음'}`)
 if(!V&&G.length>12)console.log(`   … ${G.length-12}개 더(-v)`)
}
console.log('층 | 겹친 물건 | 12시 모서리 | 한쪽만');for(const r of table)console.log(r.join(' | '))
if(MAKE){fs.writeFileSync(path.join(__dirname,'court_furn_allow.json'),'[\n'+[...KNOWN,...made].map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');console.log('구조물 목록에 더함',made.length)}
console.log(`겹침 ${total}건 · 구조물이 선에 맞닿은 곳(가구 아님, 목록에 적힌 것) ${structure}곳`);process.exitCode=total?1:0
