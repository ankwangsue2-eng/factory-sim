// 여러 층 사람(계단·에스컬·EV 줄 서기) 자체 점검 + 녹화 — node tools/dept_ai_bldg_check.js [--floors B1,1F,2F,3F] [--n 100] [--min 10] [--seed 1] [--rec 파일.jsonl]
// 14차 안 1 단계 ⑥ 합격: 에스컬 역주행 0 · EV 정원 초과 0 · 층 넘을 때 사라짐 0 (+ 겹침·칸 밖·순간이동·15 s 멈춤(걷기만)·장부)
// 녹화(--rec)는 검사기(wt-ai14chk: node tools/dept_ai_check.js --ppl --rec 파일)와 같은 꼴: {"t","p":[[id,층,x,y,z,ph]]} 10 Hz + {"t","ledger"} 1 s.
const fs=require('fs'),path=require('path');global.window=global;
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);if(i<0)return null;const v=args[i+1];args.splice(i,2);return v};
const R=path.resolve(opt('--root')||path.join(__dirname,'..'));const FLS=(opt('--floors')||'B1,1F,2F,3F').split(','),NP=+(opt('--n')||100),MIN=+(opt('--min')||10),SEED=+(opt('--seed')||1),REC=opt('--rec');
const T=require(R+'/vendor/three.min.js');const DB=require(R+'/dept_build.js');try{require(R+'/dept_b1back.js')}catch(e){}
const PT=require(R+'/dept_ai_portal.js');const PE=require(R+'/dept_ai_people.js');global.DEPT_AI_PEOPLE=PE;global.DEPT_AI_PORTAL=PT;const BL=require(R+'/dept_ai_bldg.js');
const t0=Date.now();const fls={};for(const n of FLS){eval(fs.readFileSync(path.join(R,'dept',n+'.js'),'utf8'));const F=DEPT_FLOORS[n];fls[n]=PT.floor(DB.build(T,F,{navOnly:true}).nav,F)}
const E=PT.link(fls);const B=BL.create(fls,E,{floors:FLS,cap:NP,seed:SEED});console.log(`층 ${FLS.join(',')} 읽기 ${((Date.now()-t0)/1000).toFixed(1)} s · 포털 선 ${B.LK.length} · 입 ${B.MK.size}`);
B.seed0(Math.round(NP*.6));
const out=REC?fs.openSync(REC,'w'):null;const TK=.05;let ticks=0,ms=0,msMax=0;
const C={ov:0,wall:0,tele:0,stall:0,esc:0,ev:0,xfer:0,ledger:0},F1={};const bad=(k,t,w)=>{C[k]++;if(!F1[k])F1[k]=`${t.toFixed(1)} s ${w}`};
const prev=new Map(),anc=new Map(),gone=new Map();let maxHide=0;const evMax=new Map();
/* 끝: 정한 시간 뒤에도 층 넘는 중(계단 속·가는 EV)인 사람이 있으면 그 사람들이 다 나타날 때까지(최대 120 s) 더 돌림 — 녹화 끝에서 '안 나타남'으로 잘리지 않게 */
const inTransit=()=>{let n=0;B.visible(()=>n++);return B.ledger().inside-n};
let clearT=-1;const more=t=>{if(t<MIN*60)return true;if(t>MIN*60+120)return false;if(inTransit()>0){clearT=-1;return true}if(clearT<0)clearT=t;return t<clearT+1};/* 다 나타난 뒤 1 s 더(녹화 틀에 들어가게) */
for(let t=0;more(t);t+=TK){if(ticks%60===0&&B.ledger().inside<NP&&t<MIN*60)B.enter();
 if(process.env.PD){const tid=+process.env.PD;global.__PDBG=(i,A)=>t>+process.env.DT&&t<+process.env.DT+.3&&B.P.li[tid]===i&&B.ENG[B.P.f[tid]].A===A}
 const a=performance.now();B.step(TK);const d=performance.now()-a;ms+=d;if(ticks>40&&d>msMax)msMax=d;ticks++;
 const L=[];B.visible((g,f,x,y,z,ph)=>L.push([g,f,+x.toFixed(3),+y.toFixed(3),+z.toFixed(3),ph]));
 // 자체 검사
 if(process.env.DIAG&&Math.abs(t-(+process.env.DT||70))<.026){const g=+process.env.DIAG,P_=B.P;const c=P_.carObj&&P_.carObj[g];{const e_=B.ENG[P_.f[g]],li=P_.li[g];if(li>=0){const x=e_.A.x[li],z=e_.A.z[li];console.log('POS',x,z,'fOK',e_.fOK(x,z),'W',e_.fOK(x-.06,z),'N',e_.fOK(x,z-.06),'S',e_.fOK(x,z+.06),'E',e_.fOK(x+.06,z),'NW',e_.fOK(x-.05,z-.05),'free',e_.freeFor(li,x-.06,z),'yt',e_.A.yt[li],'bk',e_.A.bk[li],'block',e_.A.block[li])}}console.log('DIAG',g,'ph',P_.ph[g],'s',P_.s[g],'wait',P_.wait[g],'slot',P_.slot[g],'car',c&&c.id,c&&c.st,'at',c&&FLS[c.at],'ext',B.extFree(g,P_.f[g],P_.x[g],P_.z[g],.2499),'walk',B.ENG[P_.f[g]].freeWalk(P_.x[g],P_.z[g],.4999),'fOK',B.ENG[P_.f[g]].fOK(P_.x[g],P_.z[g]))}
 if(process.env.TID){const tid=+process.env.TID,[ta,tb]=(process.env.TT||'0,9999').split(',').map(Number);if(t>=ta&&t<=tb)for(const p of L)if(p[0]===tid){const P_=B.P,e_=B.ENG[P_.f[tid]],li=P_.li[tid];console.log('TR',t.toFixed(2),JSON.stringify(p),'ph',P_.ph[tid],'q',P_.q[tid],'qs',P_.qs?P_.qs[tid]:'-','li',li,'eg',li>=0?e_.A.gx[li].toFixed(2)+','+e_.A.gz[li].toFixed(2)+' arr'+e_.A.arrived[li]+' v'+e_.A.v[li].toFixed(2)+' md'+e_.A.md[li]+' bk'+e_.A.bk[li]:'', 'leg',P_.leg[tid],'/',P_.nleg[tid],'leave',P_.leave[tid]);if(Math.round(t*20)%40===0){for(const q of L){if(q[0]!==tid&&q[1]===p[1]&&Math.hypot(q[2]-p[2],q[4]-p[4])<2.5)console.log('   nb',JSON.stringify(q),'q',P_.q[q[0]],'qs',P_.qs?P_.qs[q[0]]:'-')}}}}
 const now=new Set();for(const p of L){now.add(p[0]);const fl=fls[p[1]];const k=fl.kAt(p[2],p[4]);const c_=k>=0?fl.code[k]:0;if(!(k>=0&&(fl.isP[k]||fl.dfill[k]||c_===2||c_===6||c_===7||c_===8)))bad('wall',t,`${p[0]} ${p[1]} ${p[2]},${p[4]} ${p[5]}`);
  const q=prev.get(p[0]);if(q){const jd=Math.hypot(p[2]-q[2],p[4]-q[4]);if(jd>2.5*TK+.02)bad("tele",t,`${p[0]} ${jd.toFixed(2)} m ${q[1]}→${p[1]} ${q[5]}→${p[5]} (${q[2]},${q[4]})→(${p[2]},${p[4]})`);
   if(p[5]==='ride'&&q[5]==='ride'){/* 에스컬 오르내림 부호는 엔진 stat.escRev로 */}
   const an=anc.get(p[0]);if(p[5]!=='walk'||!an||Math.hypot(p[2]-an[1],p[4]-an[2])>.5)anc.set(p[0],[t,p[2],p[4]]);else if(t-an[0]>=15){bad('stall',t,`${p[0]} ${p[1]} ${p[2]},${p[4]}`);anc.set(p[0],[t,p[2],p[4]])}}
  else{const gd=gone.get(p[0]);if(gd){const h=t-gd;if(h>maxHide)maxHide=h;gone.delete(p[0])}anc.set(p[0],[t,p[2],p[4]])}}
 for(const [id] of prev)if(!now.has(id)){if(B.P.alive[id])gone.set(id,t)}
 for(const [id,gt] of gone)if(t-gt>180){bad('xfer',t,`${id} 180 s 넘게 안 나타남`);gone.delete(id)}
 prev.clear();for(const p of L)prev.set(p[0],p);
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a_=L[i],b_=L[j];if(Math.abs(a_[3]-b_[3])>1)continue;const d=Math.hypot(a_[2]-b_[2],a_[4]-b_[4]);if(d<.5-1e-3)bad('ov',t,`${a_[0]}·${b_[0]} ${d.toFixed(3)} ${a_[1]} ${a_[5]}/${b_[5]} (${a_[2]},${a_[4]})`)}
 for(const c of B.CARS.values()){let n=0;for(const g of c.occ)if(g>=0)n++;if(n>c.cap)bad('ev',t,`${c.id} ${n}>${c.cap}`);evMax.set(c.id,Math.max(evMax.get(c.id)||0,n))}
 const G=B.ledger();if(G.in!==G.out+G.inside)bad('ledger',t,`${G.in}≠${G.out}+${G.inside}`);
 if(out&&ticks%2===0)fs.writeSync(out,JSON.stringify({t:+t.toFixed(2),p:L})+'\n');if(out&&ticks%20===0)fs.writeSync(out,JSON.stringify({t:+t.toFixed(2),ledger:G})+'\n')}
if(out)fs.closeSync(out);C.esc=B.stat.escRev;
const st=B.stat;console.log(`${MIN}분 · 들어옴 ${st.entered} 나감 ${st.left} 안 ${B.ledger().inside} · 계단 ${st.stairs} 에스컬 ${st.esc} EV ${st.ev}(운행 ${st.evTrips}, 카 최대 ${[...evMax].map(([k,v])=>k.replace(/^.*\./,'')+' '+v+'/'+B.CARS.get(k).cap).join(', ')}) · 줄 최대 ${st.queueMax} · 여정 ${st.plans}(실패 ${st.planFail}) · 도착 자리 기다림 ${st.spawnWait}(계단 ${st.wStair||0} 에스컬 ${st.wEsc||0} EV ${st.wEv||0} 에스컬끝 ${st.wEscEnd||0} EV끝 ${st.wEvEnd||0}) · 실패(자리 ${st.pfSnap||0} 길 ${st.pfNo||0} 예 ${st.pfEx||"-"}) · 가장 오래 안 보임 ${maxHide.toFixed(1)} s`);
console.log(`틱 평균 ${(ms/ticks).toFixed(3)} ms · 최대 ${msMax.toFixed(1)} ms`);
const names={ov:'겹침',wall:'칸 밖',tele:'순간이동',stall:'15 s 멈춤(걷기)',esc:'에스컬 역주행',ev:'EV 정원 초과',xfer:'층 넘을 때 사라짐',ledger:'장부'};let bads=0;
for(const k in C){console.log(`${C[k]?'X':'O'} ${names[k]} ${C[k]}${C[k]?' — 처음 '+F1[k]:''}`);if(C[k])bads++}
console.log(bads?'불합격':'합격');process.exit(bads?1:0);
