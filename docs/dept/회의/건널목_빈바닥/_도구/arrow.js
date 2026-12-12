// 조사용: 화살표 간격·교차로 위·서로 겹침
const fs=require('fs'),path=require('path');global.window=global;
const REPO=process.argv[2],n=process.argv[3];
const T=require(path.join(REPO,'vendor','three.min.js'));const DB=require(path.join(REPO,'dept_build.js'));
eval(fs.readFileSync(path.join(REPO,'dept',n+'.js'),'utf8'));const F=DEPT_FLOORS[n];
const r=DB.build(T,F,{});const nav=r.nav;const A=nav.arrowL;
const by={};for(const a of A){const k=a[2]+','+a[3];(by[k]=by[k]||[]).push(a)}
const ow=F.park.oneway;let rows=[];let irr=0;
for(const s of ow){const k=s[0][0]+','+s[0][1];const g=(by[k]||[]);const L=Math.hypot(s[1][0]-s[0][0],s[1][1]-s[0][1]);const u=g.map(a=>(a[0]-s[0][0])*a[4]+(a[1]-s[0][1])*a[5]).sort((p,q)=>p-q);const gaps=u.slice(1).map((v,i)=>v-u[i]);const off=[...new Set(g.map(a=>a[6]))];
 const bad=gaps.filter(v=>Math.abs(v-10)>1).length;irr+=bad;rows.push(`  (${s[0]})→(${s[1]}) 길이 ${L.toFixed(0)} m · 화살표 ${g.length} · 간격 ${gaps.map(v=>v.toFixed(1)).join('/')} · 옆 위치 ${off.join('/')}`)}
let ov=[];for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(Math.hypot(a[0]-b[0],a[1]-b[1])<3&&Math.abs(a[4]*b[4]+a[5]*b[5])<.5)ov.push(`(${a[0].toFixed(1)},${a[1].toFixed(1)})↔(${b[0].toFixed(1)},${b[1].toFixed(1)}) ${Math.hypot(a[0]-b[0],a[1]-b[1]).toFixed(1)} m`)}
console.log(`${n}: 화살표 ${A.length}개, 10 m 간격에서 1 m 넘게 벗어난 칸 ${irr}곳, 서로 다른 방향 화살표가 3 m 안에 붙은 곳 ${ov.length} ${ov.join(' ')}`);console.log(rows.join('\n'));
