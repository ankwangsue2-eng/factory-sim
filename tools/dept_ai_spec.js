// AI 움직임 0단계: 23개 층 FloorSpec 자동 추출 + 빠진 자료 점검표 — node tools/dept_ai_spec.js [--md 파일] [층…]
// dept_build.js로 층마다 길찾기 자료(nav)를 만들고 dept_ai_core.spec()으로 뽑은 뒤 audit()로 빠진 것을 셈. 층 이름으로 나누는 줄 없음(주차층 여부도 자료 F.park로만).
const fs=require('fs'),path=require('path');global.window=global;const R=path.join(__dirname,'..');
const T=require(R+'/vendor/three.min.js');const DB=require(R+'/dept_build.js');const AI=require(R+'/dept_ai_core.js');try{require(R+'/dept_b1back.js')}catch(e){}
const args=process.argv.slice(2);let md=null;const mi=args.indexOf('--md');if(mi>=0){md=args[mi+1];args.splice(mi,2)}
const ALL=['B5','B4','B3','B2','B1','1F','2F','3F','4F','5F','6F','7F','8F','9F','10F','11F','12F','13F','14F','15F','16F','17F','RF'];const names=args.length?args:ALL;
const rows=[];for(const n of names){const f=path.join(R,'dept',n+'.js');if(!fs.existsSync(f)){rows.push({n,err:'층 자료 파일 없음'});continue}
 try{eval(fs.readFileSync(f,'utf8'));const F=DEPT_FLOORS[n];const t0=Date.now();const r=DB.build(T,F,{});const S=AI.spec(r.nav,F);const miss=AI.audit(S);
  // 문짝 연결: 전실 문 쌍마다 dept_park 문짝 열쇠(같은 'x,z')가 나오나(?ai=1로 다시 만들어 봄 — 주차층·문 있는 층만)
  let leafOk='-';if(S.pairs.length){global.DEPT_AI.on=true;try{DB.build(T,F,{});const li=global.DEPT_PARK.leafInfo();const have=new Set(li?li.doors:[]);const bad=S.pairs.filter(p=>!have.has(p.side[0])||!have.has(p.side[1]));leafOk=bad.length?'X '+bad.map(p=>p.id).join(' '):'O'}finally{global.DEPT_AI.on=false}if(leafOk!=='O')miss.push('전실 문짝 연결')}
  const E=S.pairs.length?AI.create(S,{seed:1}):null;const usable=E?E.P.filter(p=>p.ok).length:0;if(E&&usable<S.pairs.length)miss.push('전실 앞 걷는 길('+E.P.filter(p=>!p.ok).map(p=>p.q.id+' '+p.why).join(', ')+')');
  rows.push({n,kind:F.kind||'',park:S.park,y:S.y,grid:`${S.grid.W}×${S.grid.H}`,nodes:S.nodes.length,doors:S.doors.length,lobby:S.lobbyDoors,pairs:S.pairs.length,usable,stalls:S.stalls.length,oneway:S.oneway.length,xw:S.xw.length,ramps:S.ramps.x.length+S.ramps.list.length,leafOk,miss,ms:Date.now()-t0})}
 catch(e){rows.push({n,err:String(e&&e.message||e).slice(0,120)})}}
const H='| 층 | 종류 | 주차층 | 보행 격자 | 길 마디 | 문 | 로비 자동문 | 이중문 전실(쓸 수 있음) | 문짝 연결 | 칸 | 일방통행 | 횡단보도 | 램프 | 빠진 자료 |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|';
const L=rows.map(r=>r.err?`| ${r.n} | | | | | | | | | | | | | **만들기 실패**: ${r.err} |`:`| ${r.n} | ${r.kind} | ${r.park?'O':''} | ${r.grid} | ${r.nodes} | ${r.doors} | ${r.lobby} | ${r.pairs}(${r.usable}) | ${r.leafOk} | ${r.stalls} | ${r.oneway} | ${r.xw} | ${r.ramps} | ${r.miss.length?r.miss.join(' · '):'없음'} |`);
const out=`${H}\n${L.join('\n')}`;console.log(out);
const nOk=rows.filter(r=>!r.err&&!r.miss.length).length;console.log(`\n빠진 자료 없는 층 ${nOk} / ${rows.length}`);
if(md){fs.mkdirSync(path.dirname(md),{recursive:true});fs.writeFileSync(md,`# AI 움직임 FloorSpec 점검표 (자동 — node tools/dept_ai_spec.js --md 이 파일)\n\n만든 때: ${new Date().toISOString().slice(0,16)} · 빠진 자료 없는 층 ${nOk} / ${rows.length}\n\n- 이중문 전실 = dept_park autoDoor 2겹(바람막이 2.4 m) 문 쌍. (쓸 수 있음) = 엔진이 문 앞 줄·나가는 길(곧게 또는 ㄱ자)을 격자에서 찾은 곳.\n- 문짝 연결 = ?ai=1로 다시 만들었을 때 전실 두 문의 움직이는 문짝 열쇠가 다 나옴(O).\n- 주차층 아닌 층은 차 자료(칸·일방통행·횡단보도·램프)를 안 봄. 길 마디(nav.nodes)는 3단계(사람 100명 길찾기)에 씀.\n\n${out}\n`);console.log('썼음:',md)}
