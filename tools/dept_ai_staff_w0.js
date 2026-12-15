// 직원 W0: 매장 수 세기 + 근무 자리 표(tools/dept_ai_staff_w0.js) — 2026-12-15 본계정(dept:ai, 16차 회의 안 A 'W0 자리 표').
// node tools/dept_ai_staff_w0.js [--json 출력.json] [--png 폴더]
//  판매 매장 = B1 식품(food) 방 + 1F~10F 매장(shop) 방(창고·설비 이름 뺌). 매장마다 판매 직원 자리 1개 = 방 안 걷는 칸(손님·직원 칸, 몸 들어감) 중 그 방 문에서 가장 먼 곳.
//  검사: ① 매장마다 자리 ≥ 1 ② 갇힌 자리 0(자리에서 그 층 직원·화물 EV 입까지 걸어서 감) ③ 자리 → 1F 직원 출입구(1F-02 바깥 문) 도달 100 %(같은 화물·직원 EV가 두 층에 다 섬)
//        ④ 1F ↔ 14F 화물 EV가 같은 승강로(같은 EV 번호가 두 층에 다 섬) ⑤ 방재실(1F-02·B2-25) 자리 있음
const fs=require('fs'),path=require('path');global.window=global;
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);if(i<0)return null;const v=args[i+1];args.splice(i,2);return v};
const R=path.resolve(opt('--root')||path.join(__dirname,'..'));const OUTJ=opt('--json'),PNG=opt('--png');
const T=require(R+'/vendor/three.min.js');const DB=require(R+'/dept_build.js');try{require(R+'/dept_b1back.js')}catch(e){}const PT=require(R+'/dept_ai_portal.js');
const FL=['B2','B1','1F','2F','3F','4F','5F','6F','7F','8F','9F','10F','11F','12F','13F','14F','15F','16F','17F'];
const fls={},FD={};for(const n of FL){eval(fs.readFileSync(path.join(R,'dept',n+'.js'),'utf8'));FD[n]=DEPT_FLOORS[n];fls[n]=PT.floor(DB.build(T,FD[n],{navOnly:true}).nav,FD[n])}
const SALES=n=>n==='B1'?['food']:(['1F','2F','3F','4F','5F','6F','7F','8F','9F','10F'].includes(n)?['shop']:[]);
const SKIP=/창고|설비|막음|쓰레기/;
// 층마다: 걷는 칸(손님·직원) 몸 들어감(3×3) + 덩어리
function walkOf(fl){const N=fl.W*fl.H,W=fl.W;const raw=new Uint8Array(N);for(let k=0;k<N;k++)raw[k]=(fl.cust[k]||fl.staff[k]||fl.dfill[k])&&!fl.isP[k]?1:0;/* 문 자리(dfill)도 — 카드 문·트인 경계 */
 const fit=new Uint8Array(N);for(let j=1;j<fl.H-1;j++)for(let i=1;i<W-1;i++){const k=j*W+i;if(!raw[k])continue;let ok=1;for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=1;a++)if(!raw[k+b*W+a]){ok=0;break}fit[k]=ok}
 const id=new Int32Array(N).fill(-1);let nc=0;const st=new Int32Array(N);for(let k=0;k<N;k++){if(!fit[k]||id[k]>=0)continue;let t=0;st[t++]=k;id[k]=nc;while(t){const q=st[--t];const i=q%W,j=(q/W)|0;for(const n of [i>0?q-1:-1,i<W-1?q+1:-1,j>0?q-W:-1,j<fl.H-1?q+W:-1])if(n>=0&&fit[n]&&id[n]<0){id[n]=nc;st[t++]=n}}nc++}
 return{fit,id}}
const WK={};for(const n of FL)WK[n]=walkOf(fls[n]);
const snapC=(n,x,z,R_)=>{const fl=fls[n],w=WK[n];let b=-1,bd=1e9;const i0=Math.floor((x-fl.x0)/fl.cs),j0=Math.floor((z-fl.z0)/fl.cs),r=Math.ceil((R_||1.5)/fl.cs);for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const i=i0+di,j=j0+dj;if(i<0||j<0||i>=fl.W||j>=fl.H)continue;const k=j*fl.W+i;if(!w.fit[k])continue;const d=Math.hypot(fl.cx(k)-x,fl.cz(k)-z);if(d<bd){bd=d;b=k}}return b};
// 직원·화물 EV 입(층마다): EV 번호 → 입 덩어리
const EVM={};for(const n of FL){EVM[n]=[];for(const m of fls[n].mouths){if(m.k!=='ev'||!m.ok)continue;if(!/화물|직원|비상/.test(m.id))continue;const k=snapC(n,m.x,m.z,1.5);if(k<0)continue;EVM[n].push({id:m.id,comp:WK[n].id[k],x:m.x,z:m.z})}}
const stopsOf=id=>FL.filter(n=>EVM[n].some(e=>e.id===id));
// 1F 직원 출입구(1F-02 바깥 문) 덩어리
const f1=fls['1F'];let entC=-1,entP=null;for(const d of f1.navDoors){if(d.skip)continue;if(!((d.a==='1F-02'&&d.b==='outside')||(d.b==='1F-02'&&d.a==='outside')))continue;const ax=d.dir||[1,0];for(const s of [1,-1]){const k=snapC('1F',d.p[0]-ax[1]*s*1.0,d.p[1]+ax[0]*s*1.0,1.0);if(k>=0){const r=f1.reg[k],o=r>=0?f1.REG[r]:null;if(o&&o.id==='1F-02'){entC=WK['1F'].id[k];entP=[f1.cx(k),f1.cz(k)]}}}}
const entEV=EVM['1F'].filter(e=>e.comp===entC).map(e=>e.id);
// 매장·자리
const posts=[],bad=[];let nShop=0;
for(const n of FL){const fl=fls[n],w=WK[n];const cats=SALES(n);if(!cats.length)continue;
 for(let r=0;r<fl.REG.length;r++){const o=fl.REG[r];if(o.t!=='room'||!cats.includes(o.c)||SKIP.test(o.n||''))continue;nShop++;
  const doors=fl.navDoors.filter(d=>!d.skip&&(d.a===o.id||d.b===o.id));const dd=(x,z)=>{let m=1e9;for(const d of doors)m=Math.min(m,Math.hypot(d.p[0]-x,d.p[1]-z));return m};
  let best=-1,bv=-1;const cnt={};for(let k=0;k<fl.W*fl.H;k++){if(fl.reg[k]!==r||!w.fit[k])continue;cnt[w.id[k]]=(cnt[w.id[k]]||0)+1}
  const big=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];/* 방 안 가장 큰 덩어리(작은 조각 자리 안 씀) */
  for(let k=0;k<fl.W*fl.H;k+=1){if(fl.reg[k]!==r||!w.fit[k]||String(w.id[k])!==big)continue;const v=Math.min(dd(fl.cx(k),fl.cz(k)),6);if(v>bv){bv=v;best=k}}
  if(best<0){bad.push(`${n} ${o.n}: 자리 없음(몸 들어가는 칸 없음)`);continue}
  const c=w.id[best];const evs=EVM[n].filter(e=>e.comp===c).map(e=>e.id);const toEnt=n==='1F'?c===entC:evs.some(id=>entEV.includes(id));
  posts.push({f:n,room:o.n,id:o.id,c:o.c,x:+fl.cx(best).toFixed(2),z:+fl.cz(best).toFixed(2),evs,toEnt,area:+(Object.values(cnt).reduce((a,b)=>a+b,0)*fl.cs*fl.cs).toFixed(0)});
  if(n!=='1F'&&!evs.length)bad.push(`${n} ${o.n}: 갇힌 자리(직원·화물 EV 입까지 못 감)`);if(!toEnt)bad.push(`${n} ${o.n}: 1F 직원 출입구까지 못 감`)}}
// 방재실
const fire=[];for(const [n,id] of [['1F','1F-02'],['B2','B2-25']]){const fl=fls[n],w=WK[n];let k0=-1;for(let k=0;k<fl.W*fl.H;k++){const r=fl.reg[k];if(r>=0&&fl.REG[r].id===id&&w.fit[k]){k0=k;break}}fire.push({f:n,id,ok:k0>=0,x:k0>=0?+fl.cx(k0).toFixed(1):null,z:k0>=0?+fl.cz(k0).toFixed(1):null})}
// 화물 EV 1F ↔ 14F
const frt=[...new Set(EVM['1F'].filter(e=>/화물/.test(e.id)).map(e=>e.id))].map(id=>({id,stops:stopsOf(id)}));const f14=frt.filter(e=>e.stops.includes('14F'));
const byF={};for(const p of posts)byF[p.f]=(byF[p.f]||0)+1;
const RM={};for(const n of FL){RM[n]=fls[n].REG.filter(o=>o.t==="room"&&/직원 식당|탈의|휴게|방재|관제|청소|검수|사무|기계|전기|발전|펌프/.test(o.n||"")).map(o=>{let sx=0,sz=0,c=0;for(let k=0;k<fls[n].W*fls[n].H;k+=3){const r=fls[n].reg[k];if(r>=0&&fls[n].REG[r].id===o.id&&WK[n].fit[k]){sx+=fls[n].cx(k);sz+=fls[n].cz(k);c++}}return{id:o.id,n:o.n,x:c?+(sx/c).toFixed(1):null,z:c?+(sz/c).toFixed(1):null,area:+(c*3*fls[n].cs*fls[n].cs).toFixed(0)}})}
const res={shops:nShop,posts:posts.length,byFloor:byF,bad,entrance:{comp:entC,p:entP,ev:entEV},freight:frt,fire,postsList:posts,evm:EVM,rooms:RM};
console.log(`== W0 매장·근무 자리: 판매 매장 ${nShop}곳(B1 식품 + 1F~10F 매장) · 자리 ${posts.length} · 층별 ${Object.entries(byF).map(([k,v])=>k+' '+v).join(' · ')}`);
console.log(`  1F 직원 출입구(1F-02) 안쪽 ${entP?entP.map(v=>v.toFixed(1)).join(','):'못 찾음'} — 걸어서 닿는 EV: ${entEV.join(', ')||'없음'}`);
console.log(`  화물 EV(1F에 서는 것): ${frt.map(e=>e.id+' '+e.stops[0]+'~'+e.stops[e.stops.length-1]+'('+e.stops.length+'층)').join(' · ')}`);
console.log(`  방재실: ${fire.map(f=>f.f+' '+f.id+(f.ok?' O':' X')).join(' · ')}`);
const items=[['매장마다 자리 ≥ 1',posts.length===nShop],['갇힌 자리 0',!bad.some(b=>/갇힌/.test(b))],['자리 → 1F 직원 출입구 100 %',posts.every(p=>p.toEnt)],['1F ↔ 14F 같은 화물 EV',f14.length>0],['방재실 자리',fire.every(f=>f.ok)]];
for(const [n,ok] of items)console.log(`${ok?'O':'X'} ${n}`);if(bad.length)console.log('  문제:\n'+bad.map(s=>'    '+s).join('\n'));
if(OUTJ)fs.writeFileSync(OUTJ,JSON.stringify(res));
if(PNG){/* 층마다 그림 자료(파이썬이 그림) */const G={};for(const n of [...new Set(posts.map(p=>p.f)),'14F']){const fl=fls[n];let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let k=0;k<fl.W*fl.H;k++)if(WK[n].fit[k]){const x=fl.cx(k),z=fl.cz(k);a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,z);d=Math.max(d,z)}
  const g=[];for(let z=c;z<=d;z+=.5){const r=[];for(let x=a;x<=b;x+=.5){const k=fl.kAt(x,z);r.push(k<0?0:fl.cust[k]?1:fl.staff[k]?2:0)}g.push(r)}G[n]={ext:[a,b,c,d],g,ev:EVM[n]}}
 fs.writeFileSync(path.join(PNG,'w0_geo.json'),JSON.stringify({G,posts,entP}))}
process.exit(items.every(i=>i[1])?0:1);
