// B2 발렛 검사(tools/dept_ai_valet_check.js) — 2026-12-15 본계정(dept:ai, 14차 회의 단계 표 9번).
// node tools/dept_ai_valet_check.js [--seeds 20] [--from 1] [--min 60] [--rec 폴더]
// 엔진(dept_ai_valet.js) 깃발을 믿지 않고 어댑터 7메서드(차 setPose·setDrive, 사람 setPose)로 받은 값 + 장부 사건(EVT)만으로 따로 셈:
//  ⓐ 차-차 닿음 0(실제 차 치수 상자) ⓑ 차 벽·기둥 닿음 0(층 높이 차만, 차 격자 drive 0 칸) ⓒ 칸 겹침 0(선 차 둘이 한 발렛 칸에) ⓓ 같은 차 두 번 부름 0(받아 준 부름 = 표마다 1번)
//  ⓔ 기사 2명 초과 0(기사가 모는 차 동시 ≤ 2, 기사 번호 0·1만) ⓕ 후진 주차 100 %(주차 끝나기 전 마지막 움직임이 뒤로) ⓖ 차 순간이동·속도 넘음 0(차로 2.8 m/s·후진 0.9 m/s)
//  ⓗ 차 생김/사라짐 = 램프 맵 끝에서만 ⓘ 사람 겹침·사람-차 닿음·걷는 곳 밖·순간이동 0 ⓙ 사람 생김/사라짐 = 차 문 옆(선 차)·EV 홀 문(포털)·처음 대기실만
//  ⓚ 끝: 8대 다 나감(장부 끝 8), 남은 사람 = 기사 2명(대기실)
const fs=require('fs'),path=require('path');global.window=global;
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);if(i<0)return null;const v=args[i+1];args.splice(i,2);return v};
const R=path.resolve(opt('--root')||path.join(__dirname,'..'));const NS=+(opt('--seeds')||20),FROM=+(opt('--from')||1),MIN=+(opt('--min')||60),REC=opt('--rec');
const T=require(R+'/vendor/three.min.js');const DB=require(R+'/dept_build.js');const V=require(R+'/dept_ai_valet.js');
eval(fs.readFileSync(path.join(R,'dept','B2.js'),'utf8'));const F=DEPT_FLOORS.B2;const nav=DB.build(T,F,{navOnly:true}).nav;
const {W,H,cs,x0,z0}=nav;const dAt=(x,z)=>{const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);return(i<0||j<0||i>=W||j>=H)?0:nav.drive[j*W+i]};
const walkOK=(x,z)=>{const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);if(i<0||j<0||i>=W||j>=H)return false;const k=j*W+i,c=nav.code[k];return c===2||c===5||c===6||c===7||c===8||nav.drive[k]>0||(nav.doors||[]).some(d=>Math.hypot(d.p[0]-x,d.p[1]-z)<d.w/2+.6)};
const STALLS=V.VALET_STALLS.map(i=>{const p=F.park.stalls[i].p[0];const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);return{i,b:[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]}});
const rIN=F.park.rampList.find(r=>r.id==='IN'),rOUT=F.park.rampList.find(r=>r.id==='OUT');const IN0=rIN.pts[0],OUT1=rOUT.pts[rOUT.pts.length-1];
const EVH=[320,-9.5];
function obb(ax,az,aa,al,aw,bx,bz,ba,bl,bw){const ca=Math.cos(aa),sa=Math.sin(aa),cb=Math.cos(ba),sb=Math.sin(ba),dx=bx-ax,dz=bz-az;for(let k=0;k<4;k++){const ux=k===0?ca:k===1?-sa:k===2?cb:-sb,uz=k===0?sa:k===1?ca:k===2?sb:cb;const ra=al*Math.abs(ca*ux+sa*uz)+aw*Math.abs(-sa*ux+ca*uz),rb=bl*Math.abs(cb*ux+sb*uz)+bw*Math.abs(-sb*ux+cb*uz);if(Math.abs(dx*ux+dz*uz)>ra+rb)return false}return true}
function recorder(cap){const X=new Float32Array(cap),Y=new Float32Array(cap),Z=new Float32Array(cap),A=new Float32Array(cap),S=new Float32Array(cap),ST=new Float32Array(cap),on=new Uint8Array(cap),seen=new Uint8Array(cap);
 return{X,Y,Z,A,S,ST,on,attach(){},setDoor(){},setPose(id,x,y,z,yaw){X[id]=x;Y[id]=y;Z[id]=z;A[id]=Math.atan2(Math.cos(yaw),Math.sin(yaw));/* yaw(+z = 0, atan2(dx,dz)) → 진행 방향각 */seen[id]=1},setWalk(){},setDrive(id,v,st){S[id]=v;ST[id]=st},flush(){for(let i=0;i<cap;i++){on[i]=seen[i];seen[i]=0}},dispose(){}}}
const NAMES={cc:'ⓐ 차-차 닿음',wall:'ⓑ 차 벽·기둥 닿음',stall:'ⓒ 칸 겹침(한 칸 두 대)',dup:'ⓓ 같은 차 두 번 부름(받아 줌)',drv:'ⓔ 기사 2명 초과',rev:'ⓕ 후진 주차 아님',ctele:'ⓖ 차 순간이동·속도 넘음',cspawn:'ⓗ 차 생김/사라짐(램프 맵 끝 아님)',pov:'ⓘ 사람 겹침',pcar:'ⓘ 사람-차 닿음',pwall:'ⓘ 사람 걷는 곳 밖',ptele:'ⓘ 사람 순간이동',pspawn:'ⓙ 사람 생김/사라짐(차 문·EV 홀·대기실 아님)',end:'ⓚ 끝(8대 다 나감·기사 2명만 남음)'};
const TOT={};for(const k in NAMES)TOT[k]=0;const F1={};let rows=[];const t0=Date.now();
for(let seed=FROM;seed<FROM+NS;seed++){const E=V.create(F,nav,{seed});const ca=recorder(E.CAP),pa=recorder(E.NP);const C={};for(const k in NAMES)C[k]=0;const bad=(k,t,w)=>{C[k]++;if(!F1[k])F1[k]=`시드 ${seed} · ${t.toFixed(1)} s · ${w}`};
 const out=REC?fs.openSync(path.join(REC,`valet_s${seed}.jsonl`),'w'):null;
 const pc=new Uint8Array(E.CAP),pp=new Uint8Array(E.NP),cx=new Float32Array(E.CAP),cz=new Float32Array(E.CAP),cy=new Float32Array(E.CAP),px=new Float32Array(E.NP),pz=new Float32Array(E.NP);const lastSign=new Float32Array(E.CAP);
 let ev0=0;const drvCar=[-1,-1];let drvMax=0,summons={},parks=0,revs=0,ticks=0,ms=0,msMax=0;const TK=.05;let t=0;
 for(;t<MIN*60&&(t<60||E.busy());){const a=process.hrtime.bigint();E.tick(TK);const d=Number(process.hrtime.bigint()-a)/1e6;ms+=d;if(d>msMax&&ticks>20)msMax=d;ticks++;t+=TK;E.flush(ca,pa);
  // 사건(장부)
  for(;ev0<E.EVT.length;ev0++){const [et,ty,a1,a2]=E.EVT[ev0];
   if(ty==='summon'){summons[a1]=(summons[a1]||0)+1;if(summons[a1]>1)bad('dup',t,`차 ${a1} 부름 ${summons[a1]}번 받아 줌`)}
   if(ty==='pplIn'&&a1<2){drvCar[a1]=a2}if(ty==='pplOut'&&a1<2){drvCar[a1]=-1}
   if(ty==='pplIn'&&a1>=2&&a1<E.NP&&false){}
   if(ty==='parked'){parks++;if(lastSign[a1]<0)revs++;else bad('rev',t,`차 ${a1} 칸 ${a2}에 앞으로 들어감`)}}
  {const n=(drvCar[0]>=0)+(drvCar[1]>=0);if(n>drvMax)drvMax=n;if(n>2)bad('drv',t,`${n}대`)}
  // 차
  for(let c=0;c<E.CAP;c++){if(!ca.on[c])continue;if(Math.abs(ca.S[c])>.01)lastSign[c]=Math.sign(ca.S[c]);const dm=E.dimOf(c);
   if(!pc[c]){if(Math.hypot(ca.X[c]-IN0[0]-0,ca.Z[c]-IN0[1])>6)bad('cspawn',t,`차 ${c} (${ca.X[c].toFixed(1)},${ca.Z[c].toFixed(1)})에서 생김`)}
   else{const jd=Math.hypot(ca.X[c]-cx[c],ca.Z[c]-cz[c],ca.Y[c]-cy[c]);if(jd>3.0*TK+.02)bad('ctele',t,`차 ${c} ${jd.toFixed(2)} m/틱`)}
   if(ca.S[c]>2.8+.05||ca.S[c]<-.9-.05)bad('ctele',t,`차 ${c} 속도 ${ca.S[c].toFixed(2)}`);
   if(ca.Y[c]<.5){const co=Math.cos(ca.A[c]),si=Math.sin(ca.A[c]);let hit=false;for(let u=-dm.L/2;u<=dm.L/2+1e-6&&!hit;u+=.25)for(let v=-dm.W/2;v<=dm.W/2+1e-6;v+=.25)if(dAt(ca.X[c]+co*u-si*v,ca.Z[c]+si*u+co*v)===0){hit=true;break}if(hit)bad('wall',t,`차 ${c} (${ca.X[c].toFixed(2)},${ca.Z[c].toFixed(2)})`)}
   for(let e=c+1;e<E.CAP;e++){if(!ca.on[e]||Math.abs(ca.Y[c]-ca.Y[e])>1.5)continue;const de=E.dimOf(e);if(obb(ca.X[c],ca.Z[c],ca.A[c],dm.L/2,dm.W/2,ca.X[e],ca.Z[e],ca.A[e],de.L/2,de.W/2))bad('cc',t,`차 ${c}·${e} (${ca.X[c].toFixed(1)},${ca.Z[c].toFixed(1)})`)}
   cx[c]=ca.X[c];cz[c]=ca.Z[c];cy[c]=ca.Y[c]}
  for(let c=0;c<E.CAP;c++){if(pc[c]&&!ca.on[c]&&Math.hypot(cx[c]-OUT1[0],cz[c]-OUT1[1])>6)bad('cspawn',t,`차 ${c} (${cx[c].toFixed(1)},${cz[c].toFixed(1)})에서 사라짐`);pc[c]=ca.on[c]}
  // 칸 겹침: 선 차 가운데가 칸 안
  for(const s of STALLS){let n=0;for(let c=0;c<E.CAP;c++){if(!ca.on[c]||Math.abs(ca.S[c])>.01||ca.Y[c]>.5)continue;if(ca.X[c]>s.b[0]&&ca.X[c]<s.b[1]&&ca.Z[c]>s.b[2]&&ca.Z[c]<s.b[3])n++}if(n>1)bad('stall',t,`칸 ${s.i} ${n}대`)}
  // 사람
  for(let p=0;p<E.NP;p++){if(!pa.on[p])continue;const x=pa.X[p],z=pa.Z[p];
   if(!walkOK(x,z))bad('pwall',t,`사람 ${p} (${x.toFixed(2)},${z.toFixed(2)})`);
   if(pp[p]){const jd=Math.hypot(x-px[p],z-pz[p]);if(jd>2.5*TK+.02)bad('ptele',t,`사람 ${p} ${jd.toFixed(2)} m/틱`)}
   else if(t>TK*1.5){/* 나타남: 차 문 옆(선 차 1.6 m 안) · EV 홀 문 2 m 안 */let ok=Math.hypot(x-EVH[0],z-EVH[1])<2;for(let c=0;c<E.CAP&&!ok;c++){if(!ca.on[c]||Math.abs(ca.S[c])>.01)continue;const dm=E.dimOf(c),co=Math.cos(ca.A[c]),si=Math.sin(ca.A[c]),rx=x-ca.X[c],rz=z-ca.Z[c];if(Math.abs(rx*co+rz*si)<dm.L/2&&Math.abs(-rx*si+rz*co)<dm.W/2+1.0)ok=true}if(!ok)bad('pspawn',t,`사람 ${p} (${x.toFixed(2)},${z.toFixed(2)})에서 생김`)}
   for(let q=p+1;q<E.NP;q++){if(!pa.on[q])continue;const d=Math.hypot(x-pa.X[q],z-pa.Z[q]);if(d<.5-.002)bad('pov',t,`사람 ${p}·${q} ${d.toFixed(3)} m`)}
   for(let c=0;c<E.CAP;c++){if(!ca.on[c]||ca.Y[c]>.5)continue;const dm=E.dimOf(c),co=Math.cos(ca.A[c]),si=Math.sin(ca.A[c]),rx=x-ca.X[c],rz=z-ca.Z[c];const r=Math.hypot(Math.max(0,Math.abs(rx*co+rz*si)-dm.L/2),Math.max(0,Math.abs(-rx*si+rz*co)-dm.W/2));if(r<.25-.01)bad('pcar',t,`사람 ${p}·차 ${c} ${r.toFixed(3)} m`)}
   px[p]=x;pz[p]=z}
  for(let p=0;p<E.NP;p++){if(pp[p]&&!pa.on[p]){let ok=Math.hypot(px[p]-EVH[0],pz[p]-EVH[1])<2;for(let c=0;c<E.CAP&&!ok;c++){if(!ca.on[c]||Math.abs(ca.S[c])>.01)continue;const dm=E.dimOf(c),co=Math.cos(ca.A[c]),si=Math.sin(ca.A[c]),rx=px[p]-ca.X[c],rz=pz[p]-ca.Z[c];if(Math.abs(rx*co+rz*si)<dm.L/2&&Math.abs(-rx*si+rz*co)<dm.W/2+1.0)ok=true}if(!ok)bad('pspawn',t,`사람 ${p} (${px[p].toFixed(2)},${pz[p].toFixed(2)})에서 사라짐`)}pp[p]=pa.on[p]}
  if(out&&ticks%2===0){const cars=[],ppl=[];for(let c=0;c<E.CAP;c++)if(ca.on[c])cars.push([c,+ca.X[c].toFixed(3),+ca.Y[c].toFixed(3),+ca.Z[c].toFixed(3),+Math.atan2(Math.cos(ca.A[c]),Math.sin(ca.A[c])).toFixed(3),+ca.S[c].toFixed(2),+ca.ST[c].toFixed(3),E.C.st[c]]);for(let p=0;p<E.NP;p++)if(pa.on[p])ppl.push([100+p,'B2',+pa.X[p].toFixed(3),0,+pa.Z[p].toFixed(3),pa.S?'walk':'walk']);fs.writeSync(out,JSON.stringify({t:+t.toFixed(2),car:cars,p:ppl})+'\n');if(ticks%20===0)fs.writeSync(out,JSON.stringify({t:+t.toFixed(2),valet:E.LEDGER.map(L=>L?[L.tk,L.car,L.stall,L.st]:null)})+'\n')}}
 if(out)fs.closeSync(out);
 const done=E.LEDGER.filter(L=>L&&L.st===8).length;let onP=0;for(let p=0;p<E.NP;p++)if(pa.on[p])onP++;if(done!==E.CAP||onP!==2||pa.on[0]+pa.on[1]!==2)bad('end',t,`나간 차 ${done}/${E.CAP} · 남은 사람 ${onP}`);
 for(const k in C)TOT[k]+=C[k];
 rows.push(`시드 ${seed}: ${t.toFixed(0)} s · 들어옴 ${E.stat.arrive} 주차 ${E.stat.parked}(후진 ${revs}/${parks}) 부름 ${E.stat.summon}(두 번 누름 거절 ${E.stat.dupRefused}) 나감 ${E.stat.left} · 기사 동시 최대 ${drvMax} · 차 가장 오래 막힘 ${E.stat.carBlockMax.toFixed(1)} s · 사람 가장 오래 막힘 ${E.stat.pplBlockMax.toFixed(1)} s · 틱 평균 ${(ms/ticks).toFixed(3)} ms 최대 ${msMax.toFixed(1)} ms · X ${Object.keys(C).filter(k=>C[k]).join(',')||'없음'}`)}
let X=0;console.log(`== B2 발렛 검사 (시드 ${FROM}~${FROM+NS-1}, ${((Date.now()-t0)/1000).toFixed(1)} s)`);for(const r of rows)console.log('  '+r);
for(const k in NAMES){console.log(`${TOT[k]?'X':'O'} ${NAMES[k]} ${TOT[k]}${TOT[k]?' — 처음 '+F1[k]:''}`);if(TOT[k])X++}
console.log(X?'불합격':'합격');process.exit(X?1:0);
