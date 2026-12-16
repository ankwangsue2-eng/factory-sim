// a19 B1/dept_food.js 563~627줄(배치표 TAB + 고침)만 떼어 돌려 방별 집기 수를 셈. 읽기만.
const fs=require('fs');const L=fs.readFileSync(__dirname+'/../../a19/B1/dept_food.js','utf8').split('\n');
const src=L.slice(562,627).join('\n');
const MEAT=0,FISH=0,CAKE=0,BREAD=0,JAR=0,DELI=0,FRUIT=0,COLD=0,GOODS=0;
let TAB;eval(src.replace('const TAB=','TAB=')+';globalThis.__T=TAB');
const out={};for(const [k,v] of Object.entries(globalThis.__T)){const c={};for(const r of v)c[r[0]]=(c[r[0]]||0)+1;out[k]={n:v.length,c}}
console.log(JSON.stringify(out,null,0));
// 바닥 점유율(집기 L×D 합 / 방 넓이)과 길이 합(0.9 m 단위로 나눈 '단위 진열대' 환산)
const AREA={'B1-03':101.6,'B1-05':332.3,'B1-06':42.6,'B1-07':90.1,'B1-08':166.4,'B1-09':235.2,'B1-14':427.6,'B1-15':427.5,'B1-16':536.8,'B1-17':536.7};
for(const [k,A] of Object.entries(AREA)){const v=globalThis.__T[k]||[];let s=0,l=0;for(const r of v){s+=r[3]*r[4];if(!/tables|bistro|stall|corral|baskets|hang/.test(r[0]))l+=r[3]}
 console.log(k,'넓이',A,'줄',v.length,'개/㎡',(v.length/A).toFixed(3),'점유율',(s/A).toFixed(2),'진열 길이합',l.toFixed(1),'m → 0.9m 단위',Math.round(l/.9),'→ 단위/㎡',(l/.9/A).toFixed(3))}
