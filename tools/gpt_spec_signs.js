// ChatGPT 판 명세 — 층 글씨·표지·물건(<층>_signs_objects.json) 다시 뽑기: node tools/gpt_spec_signs.js B4 B2 …
// 게임 본판(dept_build.js) 그대로 만들어서 뽑음(본판 = 도면 명세 원본). 있던 파일의 floor·note·logo·restroomEntries는 그대로 두고 나머지를 새로 씀.
// exitDir = 주차층 출구 방향 표지 전부(ChatGPT 판 levels/exit_rows.json 줄 꼴: x,z,fx,fz,arrow,w,h,y + why).
const fs=require('fs'),path=require('path');global.window=global;const R=path.join(__dirname,'..');
const T=require(R+'/vendor/three.min.js');for(const f of ['dept_park.js','dept_food.js','dept_1f.js'])try{require(R+'/'+f)}catch(e){}
const DB=require(R+'/dept_build.js');const OUT=path.join(R,'lab','gpt','spec');
const names=process.argv.slice(2);if(!names.length){console.log('node tools/gpt_spec_signs.js <층…>');process.exit(1)}
for(const n of names){eval(fs.readFileSync(path.join(R,'dept',n+'.js'),'utf8'));const F=DEPT_FLOORS[n];const r=DB.build(T,F,{});const nv=r.nav;
 const f=path.join(OUT,n+'_signs_objects.json');const old=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{};
 const exitDir=(nv.exitDir||[]).map(e=>({x:e.x,z:e.z,fx:+(e.nx+0).toFixed(4),fz:+(e.nz+0).toFixed(4),arrow:e.dir==='오른쪽'?'right':'left',w:2.7,h:.9,y:2.2,why:e.why}));
 const labels=r.labels;const kinds={};for(const l of labels)kinds[l.kind]=(kinds[l.kind]||0)+1;
 const o={floor:n,note:old.note||'',counts:{labels:labels.length,labelKinds:kinds,hangs:nv.hangs.length,wallAttach:nv.watt.length,objs:Object.keys(nv.objs).length,protect:(nv.protect||[]).length,exitDir:exitDir.length},
  logo:old.logo,labels,hangs:nv.hangs,wallAttach:nv.watt,objs:nv.objs,protect:nv.protect||[],restroomEntries:old.restroomEntries,exitDir,
  exitDirNote:'출구 방향 표지(승인 표지_2026-12-14_출구방향.md): 판 2.7×0.9 m, 가운데 높이 2.2 m, (fx,fz) = 판이 보는 쪽(차로 쪽), arrow = 그 판 앞에서 볼 때 화살표. 자리 = 앞이 트인 벽만 — 벽 뒤가 손님 방(로비·라운지)인 칸막이 벽과 차로에서 판까지 사이에 다른 벽이 있는 자리는 뺌(광수 12/14 13:11).'};
 fs.writeFileSync(f,JSON.stringify(o));console.log(n,JSON.stringify(o.counts))}
