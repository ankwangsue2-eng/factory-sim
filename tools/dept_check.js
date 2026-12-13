// 백화점 층 검사 — node tools/dept_check.js [층 이름…] (없으면 완성된 층 전부)
// dept_build.js로 3D·길찾기 격자를 만들고 DEPT_BUILD.check로 검사. 하나라도 떨어지면 끝 코드 1(패치 금지).
// --ppm 폴더 : 칸 종류 그림(PPM)을 씀(눈으로 볼 때 — python으로 png 바꿈).
const fs=require('fs'),path=require('path');global.window=global;
const T=require(path.join(__dirname,'..','vendor','three.min.js'));const DB=require(path.join(__dirname,'..','dept_build.js'));try{require(path.join(__dirname,'..','dept_b1back.js'))}catch(e){}
const args=process.argv.slice(2);let ppm=null;const pi=args.indexOf('--ppm');if(pi>=0){ppm=args[pi+1];args.splice(pi,2)}
const READY=['B5'];const names=args.length?args:READY;let fail=0;
const PAL=[[255,255,255],[40,40,40],[250,236,170],[120,128,124],[170,190,225],[205,165,120],[230,60,50],[90,170,110],[250,250,250]];
for(const n of names){eval(fs.readFileSync(path.join(__dirname,'..','dept',n+'.js'),'utf8'));const F=DEPT_FLOORS[n];
 const r=DB.build(T,F,{});const c=DB.checkFloor(T,F);
 if(F.kind==='식품관'){const FD=require(path.join(__dirname,'..','dept_food.js'));if(FD.selfCheck){const k=FD.selfCheck();c.items.push(k);if(!k.ok)c.ok=false}}/* 식품관 물건 재발 검사(의자 다리 4개 — 광수 12/12) */
 {const FD=require(path.join(__dirname,'..','dept_food.js'));if(FD.overlapCheck){const P=global.DEPT_PARK||require(path.join(__dirname,'..','dept_park.js'));const ex=((P.FURN&&P.FURN[n])||[]).filter(f=>f.hl&&f.hw).map(f=>({n:f.k,room:'',c:[f.x,f.z],u:(f.dx===undefined?[1,0]:[f.dx,f.dz]),hl:f.hl,hw:f.hw}));const k=FD.overlapCheck(ex);c.items.push(k);if(!k.ok)c.ok=false}}{const FD=require(path.join(__dirname,'..','dept_food.js'));if(FD.aloneCheck){const k=FD.aloneCheck();c.items.push(k);if(!k.ok)c.ok=false}if(FD.queueCheck){const k=FD.queueCheck();c.items.push(k);if(!k.ok)c.ok=false}if(FD.staffLaneCheck){const k=FD.staffLaneCheck();c.items.push(k);if(!k.ok)c.ok=false}}/* 가게 앞 줄서기(RULES 4장, 광수 12/13 06:47) *//* 길 위 혼자 선 진열 탁자(광수 12/13 ④) *//* 가구끼리 겹침(광수 12/13 ②⑩) — 모든 층 */
 {/* 광수 12/13 10:2x ④: 건널목 흰 줄무늬가 벽 너머·문 밑(다른 막힌 방)으로 삐져나오면 X — 모든 층 */const z=r.nav.zebraBad||[];c.items.push({name:'건널목 줄무늬 벽·문 밑 삐져나옴 0(광수 12/13 ④)',ok:!z.length,detail:z.length?z.slice(0,4).map(q=>`(${q.x},${q.z}) ${q.from}→${q.at}`).join(' / '):'0'});if(z.length)c.ok=false}
 {/* 광수 12/13 10:31 ⑤: 가구 때문에 문·통로에서 못 가는 바닥(0.5 m 네모 이상) 0 — 모든 층. KNOWN = 이 검사 만들 때 이미 있던 남의 층 자리(팀장 확인 대기, 고치면 지움) */const KNOWN=new Set(['B2-24','1F-02','1F-13']);const t=r.nav.trap||[];const bad=t.filter(q=>!KNOWN.has(q.room.split(' ')[0])),old=t.filter(q=>KNOWN.has(q.room.split(' ')[0]));c.items.push({name:'가구 뒤 갇힌 바닥 0(광수 12/13 ⑤)',ok:!bad.length,detail:(bad.length?bad.map(q=>`${q.room} (${q.x},${q.z}) ${q.a}㎡`).join(' / '):'0')+(old.length?' · 남은 것(팀장 확인): '+old.map(q=>`${q.room} ${q.a}㎡`).join(' / '):'')});if(bad.length)c.ok=false}
 {const S=require(path.join(__dirname,'..','dept_b1staff.js'));if(S.genderCheck&&c.fine){const k=S.genderCheck(c.fine);c.items.push(k);if(!k.ok)c.ok=false}}/* 남녀 탈의·샤워 서로 지나가는 길 0(광수 12/13 10:57) — 모든 층 */
 {let im=null;r.group.traverse(o=>{if(o.name==='pguide_lights')im=o});if(im&&im.instanceColor){let red=0,blue=0,green=0;for(let i=0;i<im.count;i++){const R_=im.instanceColor.getX(i),G_=im.instanceColor.getY(i),B_=im.instanceColor.getZ(i);if(R_>.5&&G_<.3)red++;else if(B_>.8&&R_<.5)blue++;else green++}const PG=global.DEPT_PGUIDE;const st=PG&&PG.state?PG.state():null;const occ=st?st.filled:0;const ok=red===occ;c.items.push({ok,name:'칸 유도등 = 실제 세운 차만 빨강(광수 12/13 11:04)',detail:`초록 ${green}·파랑 ${blue}·빨강 ${red} / 세운 차 ${occ}`});if(!ok)c.ok=false}}/* 차 없는 칸이 빨가면 X */
 {/* 경차 글씨 = 경차 크기 칸에만(광수 12/13 11:07): 글씨마다 들어 있는 칸이 일반형(2.5×5.0)보다 작고 경형(2.0×3.6) 이상, 경차 칸마다 글씨 1 */const rects=[];for(const q of (r.nav.stalls||[])){const sd=[-q.f[1],q.f[0]];rects.push({c:q.c,f:q.f,sd,d:q.depth,w:q.wid,t:q.t,num:q.num})}
  const B1B=global.DEPT_B1BACK;if(B1B&&B1B.spStalls&&(F.rooms||[]).some(o=>/^직원 주차장/.test(o.n||'')))for(const q of B1B.spStalls(F)){if(q.dead)continue;rects.push({c:[(q.x0+q.x1)/2,(q.z0+q.z1)/2],f:[0,1],sd:[1,0],d:q.z1-q.z0,w:q.x1-q.x0,t:q.t,num:'직원'})}
  const L=(r.labels||[]).filter(l=>l.t==='경차');const bad=[];let hit=0;
  for(const l of L){const q=rects.find(q=>{const dx=l.x-q.c[0],dz=l.z-q.c[1];return Math.abs(dx*q.f[0]+dz*q.f[1])<=q.d/2+.01&&Math.abs(dx*q.sd[0]+dz*q.sd[1])<=q.w/2+.01});if(!q){bad.push(`칸 밖 글씨 (${l.x.toFixed(1)},${l.z.toFixed(1)})`);continue}const kc=q.w>=2.0&&q.d>=3.6&&(q.w<2.5-1e-3||q.d<5.0-1e-3);if(!kc)bad.push(`${q.num} ${q.w.toFixed(2)}×${q.d.toFixed(2)} 일반 크기에 경차 글씨`);else hit++}
  const nk=rects.filter(q=>q.t==='경차').length;if(nk!==L.length)bad.push(`경차 칸 ${nk} ≠ 글씨 ${L.length}`);
  if(rects.length){const ok=!bad.length;c.items.push({ok,name:'경차 글씨 = 경차 크기 칸에만(일반형 2.5×5.0 미만·경형 2.0×3.6 이상)',detail:ok?`경차 칸 ${nk}`:bad.slice(0,6).join(' / ')});if(!ok)c.ok=false}}
 {const P_=global.DEPT_PARK;const M=P_&&P_.MATS&&P_.MATS[n];if(M&&M.length){const bad=M.filter(m=>!m.ok);c.items.push({ok:!bad.length,name:'주차장→로비·EV 홀 손님 자동문마다 안쪽 로고 매트(광수 12/13 11:03)',detail:bad.length?'못 놓음 '+bad.map(m=>m.id).join(', '):`문 ${M.length}개 모두`});if(bad.length)c.ok=false}}
 {const B1B=global.DEPT_B1BACK;if(B1B&&B1B.spCheck&&(F.rooms||[]).some(o=>/^직원 주차장/.test(o.n||''))){const k=B1B.spCheck(F);c.items.push(k);if(!k.ok)c.ok=false}}/* 지하1층 직원 주차 보행 띠 1안(광수 12/13 11:43) */
 console.log(`== ${n} ${F.l}: ${c.ok?'통과':'실패'}  (만들기 ${r.stat.ms} ms, 그리기 ${r.stat.calls}, 삼각형 ${r.stat.tris}, 벽 ${r.stat.walls})`);
 for(const it of c.items)console.log(`  ${it.ok?'O':'X'} ${it.name}: ${it.detail}`);console.log('  넓이(㎡):',JSON.stringify(c.area));
 const sk=r.nav.doors.filter(d=>d.skip);if(sk.length)console.log('  안 뚫은 문:',sk.map(d=>d.a+'↔'+d.b+'('+d.skip+')').join(' / '));
 if(c.fine.dead.length)console.log('  못 들어가는 조각(막힘 처리):',c.fine.dead.join(', '));
 if(!c.ok)fail++;
 if(ppm){const {W,H,code}=r.nav;/* 그림은 시뮬 격자(0.25 m) */const b=Buffer.alloc(W*H*3);for(let k=0;k<W*H;k++){const p=PAL[code[k]]||[255,0,255];b[k*3]=p[0];b[k*3+1]=p[1];b[k*3+2]=p[2]}fs.writeFileSync(path.join(ppm,n+'.ppm'),Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`),b]))}}
process.exit(fail?1:0);
