#!/usr/bin/env node
/* 지하 1층 마트 식품 설비 자리: node tools/market_food_layout.cjs [market.js]   — packs/market.js 의 자리표(deck.objs)와 진열표(plan)를 고침. 두 번 돌려도 같음.
   자리 바꿈(도면 m, 북쪽 벽 y=62): 동쪽 빈 벽 = 유리문 냉동고 5 + 옮긴 냉장벽 5 + 유리문 주류·음료 냉장 2, 서쪽 벽 가운데 = 정육 3(직원 자리 0.9),
   가운데 동쪽 줄 북쪽 = 평대 냉동고 6, 물비늘 벽쪽 얼음대 4 = 얼음 수산대, 서쪽 들어오는 길 옆 = 꽃대 2, 동쪽 유리벽 앞 = 생활용품 4. 계산대·줄·문·소화기는 그대로. */
const fs=require('fs'),path=require('path'),f=process.argv[2]||path.join(__dirname,'../lab/gpt/a26/packs/market.js');let t=fs.readFileSync(f,'utf8')
function cut(i){let d=0,q=false,j=i;for(;;j++){const c=t[j];if(q){if(c==='\\')j++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{'||c==='[')d++;else if((c==='}'||c===']')&&!--d)break}return [i,j+1]}
const D0=cut(t.indexOf('const deck={"key":"B1"')+11),D=JSON.parse(t.slice(...D0)),P0=cut(t.indexOf('const plan=[["M001"')+11),plan=JSON.parse(t.slice(...P0))
const SIGN=[[3454,41.5],[3455,21.8]] // 진열대 뒤에 가려 있던 벽 유도등 둘을 빈 벽으로(카드문 39.1~40.9 와 냉동고 41.85 사이, 소화전과 냉장벽 사이). 이 자리를 tools/exit_sign_make.py 가 읽음
const r=v=>+v.toFixed(3),obj=new Map(D.objs.map(v=>[v.id,v])),rows=new Map(plan.map(p=>[p[1],p])),room='푸른장 마켓(신선·식료품)'
if(D.objs.some(v=>v.food26)){let n=0;for(const [k,x] of SIGN){const v=obj.get(k);if(v.basis[0]!==x){place(v,x,v.basis[1]);n++}}if(n){t=t.slice(0,D0[0])+JSON.stringify(D)+t.slice(D0[1]);fs.writeFileSync(f,t)}console.log('이미 고쳐져 있음 · 유도등 옮김 '+n);process.exit(0)}
function place(v,x,y,fx=v.basis[2],fy=v.basis[3],w=v.basis[4],d=v.basis[5]){v.basis=[r(x),r(y),fx,fy,w,d];v.fv=[fx,fy];const X=fx?d/2:w/2,Y=fx?w/2:d/2;v.box=[r(x-X),r(y-Y),r(x+X),r(y+Y)];const [a,b,c,e]=v.box;v.poly=[[a,e],[c,e],[c,b],[a,b]];const p=rows.get(v.id);if(p){p[5][0]=r(x);p[5][1]=r(y)}}
const drop=ids=>{for(const i of ids){obj.delete(i);rows.delete(i)}};let id=Math.max(...D.objs.map(v=>v.id));const made=[]
function add(unit,label,x,y,fx,fy,w,d,h,names,o={}){const v={room,label,kind:o.kind||'fridge',h,col:'#C9D6DC',상품:names.map(n=>({이름:n,모양:'',갈래:o.cls||'식품',놓기:'',색:'#B8C4C8',무늬색:'#F1EEE6',개수:6})),진열번호:'B1-식품-'+unit+'-'+(made.length+1),id:++id,food26:unit,...o.more};delete v.cls;obj.set(id,v);place(v,x,y,fx,fy,w,d);made.push(v);return v}
// 1. 정육 앞 넓은 길: 북쪽 끝 냉장 섬 넷을 비움(정육은 정육 코너로, 돈가스·치킨너깃은 냉동고로)
drop([140,141,160,161,79])
// 2. 동쪽 냉장 섬 줄: 북쪽 석 줄 = 평대 냉동고. 치즈·요구르트·알·묵·찌개는 아래로 한 칸씩, 언 것 다섯은 냉동고로
drop([191,195,196,197,198,199]);{const keep=[...Array(10)].map((_,i)=>180+i).concat(190,192,193,194),ys=[54.3,53.1,49.9,48.7,47.5,46.3,45.1];keep.forEach((k,i)=>{const e=i%2;place(obj.get(k),e?43.275:42.525,ys[i>>1],e?1:-1,0)})}
for(const [i,y] of [57.9,56.7,55.5].entries())for(const e of [0,1])add('chest','평대 냉동고 0.75×1.2',e?43.275:42.525,y,0,-1,.75,1.2,.9,['만두','볶음밥','감자튀김','아이스크림 통','아이스크림 막대','아이스크림 콘'],{cls:'냉동',more:{open:e?[1,0]:[-1,0]}})
// 3. 동쪽 벽: 냉동고 5 → 옮긴 냉장벽 5 → 주류·음료 냉장 2. 벽 아래 유도등(x 48.40, 57.25) 앞은 0.5 m 비움
for(let k=0;k<5;k++)add('freezer','유리문 냉동고 1.25×1.0',42.475+1.25*k,61.32,0,-1,1.25,1,2,['피자','만두','볶음밥','새우','오징어','감자튀김','채소','망고','베리','아이스크림'],{cls:'냉동'})
;[70,69,68,67,66].forEach((k,i)=>place(obj.get(k),49.275+1.25*i,61.37))
for(let k=0;k<2;k++)add('coolerGlass','유리문 주류·음료 냉장 1.25×0.8',[56.345,58.125][k],61.42,0,-1,1.25,.8,2,['맥주 캔','맥주 병','소주','막걸리','콜라','사이다'],{cls:'주류·음료'})
// 4. 정육: 서쪽 벽 가운데, 직원은 뒤 0.9 m
for(let k=0;k<3;k++)add('butcher','정육 대면 진열대 1.8×1.0',34.44+1.8*k,60.55,0,-1,1.8,1,1.25,['등심','안심','삼겹살','목살','닭가슴살','덩어리 고기'],{kind:'case',cls:'정육',more:{serve26:1}})
{const g={room,label:'직원 여닫이 막이(낮음)',kind:'gate',h:1,col:'#5B4636',id:++id};obj.set(id,g);place(g,33.14,60.55,0,-1,.78,.7)}
{const g={room,label:'정육 옆 막이',kind:'part',h:1.25,col:'#5B4636',id:++id};obj.set(id,g);place(g,38.965,61.5,1,0,.88,.05)}
// 5. 수산: 벽쪽 얼음대 넷은 새 얼음 수산대로
for(const k of [2714,2715,2716,2717]){const v=obj.get(k);v.food26='seaIce';v.serve26=1;v.label='얼음 수산대 1.8×1.0'}
// 6. 꽃: 서쪽 들어오는 길 옆 유리벽 앞
for(const y of [47.9,46.2])add('flowers','계단 꽃대 1.6×0.8',20.36,y,1,0,1.6,.8,1.2,['장미','튤립','안개꽃','꽃다발','작은 화분'],{kind:'stand',cls:'꽃'})
// 7. 생활용품: 동쪽 유리벽 앞 빈 자리(장바구니 탑 남쪽), 앞 통로 2.5
for(const [i,y] of [47.7,46.5,45.3,44.1].entries())add(i%2?'houseB':'houseA','생활용품 진열대 1.2×0.6',59.65,y,-1,0,1.2,.6,1.6,i%2?['손잡이 세제 통','고무장갑','수세미','비닐 랩']:['휴지 여섯 롤','키친타월 두 롤'],{kind:'isle',cls:'생활용품'})
// 8. 벽 유도등
for(const [k,x] of SIGN)place(obj.get(k),x,obj.get(k).basis[1])
D.objs=[...obj.values()];const np=plan.filter(p=>rows.has(p[1]))
const put=[[D0,JSON.stringify(D)],[P0,JSON.stringify(np)]].sort((a,b)=>b[0][0]-a[0][0]);for(const [[a,b],s] of put)t=t.slice(0,a)+s+t.slice(b)
fs.writeFileSync(f,t);console.log(`자리 ${D.objs.length} · 진열 ${np.length} · 새 설비 ${made.length}개(+얼음대 4) 번호 ${made[0].id}~${id}`)
