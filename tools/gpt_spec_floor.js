// ChatGPT 판 명세 — 층 벽·문(<층>_walls_doors.json)·바닥 표시(<층>_floor_marks.json, 표시 있는 층만) 뽑기: node tools/gpt_spec_floor.js 1F 2F …
// 게임 본판(dept_build.js)이 실제로 그리는 것 그대로(본판 = 도면 명세 원본). 글씨·표지·물건은 tools/gpt_spec_signs.js.
const fs=require('fs'),path=require('path');global.window=global;const R=path.join(__dirname,'..');
const T=require(R+'/vendor/three.min.js');for(const f of ['dept_park.js','dept_food.js','dept_1f.js'])try{require(R+'/'+f)}catch(e){}
const DB=require(R+'/dept_build.js');const OUT=process.env.SPEC_OUT||path.join(R,'lab','gpt','spec');
const KO={auto:'유리 자동문(양쪽으로 미끄러져 열림)',open:'문 없는 트인 입구',staff:'직원 출입문(여닫이, 카드 리더)',fire:'방화문(철문 여닫이, 닫힌 모습, 비상구 표지)',wc:'화장실 입구(밀어 여는 문 / 장애인·다목적=미닫이)',ev:'엘리베이터 문(두 짝 옆으로 열림, 호출 버튼·층 표시)'};
const WNOTE=n=>`게임 본체(dept_build.js)가 실제로 그리는 ${n} 벽·문을 그대로 뽑은 것. 좌표 단위 m, x·z 평면, 높이 y. 벽: 가운데(cx,cz)·방향(dx,dz)·길이·두께·높이. 문: 자리(x,z)·폭·방향(dir=벽 따라가는 방향)·양쪽 방 이름·종류. 수정 금지, 이대로 3D로. 벽 높이 보기 = 우리 게임 원래 방식(floorview.js FLOORVIEW.walls, 광수 12/14 11:24 "원래 우리 백화점에 있던 방식"): 층 보기에서 가까이 볼 땐 심즈처럼 카메라 쪽(앞쪽 45° 방위 묶음) 벽만 1.2 m로 낮추고 뒤쪽 벽은 제 높이(height_m가 1.2인 벽도 실제 층고까지), 방위가 바뀌면 0.2초에 걸쳐 바뀜, 멀리(층 전체 윤곽 줌) 보면 모두 1.2 m로 낮춤. 늘 1.2 m로 자른 모습은 틀림.`;
const r3=v=>Math.round(v*1000)/1000;
function one(n){eval(fs.readFileSync(path.join(R,'dept',n+'.js'),'utf8'));const F=DEPT_FLOORS[n];const r=DB.build(T,F,{});const nv=r.nav;
 const rn={};for(const rm of F.rooms||[])rn[rm.id]=rm.n||rm.name||rm.id;const nm=id=>String(rn[id]||id).replace(/^[A-Z0-9]+\./,'');
 const doors=nv.doorhw.map(h=>{const at=nv.doors.filter(q=>Math.abs(q.p[0]-h.p[0])<.05&&Math.abs(q.p[1]-h.p[1])<.05);const sc=q=>(q.a===h.a&&q.b===h.b?4:q.a===h.b&&q.b===h.a?2:0)+(q.skip?0:1)+(q.dir?1:0);const d=at.sort((u,v)=>sc(v)-sc(u))[0]||{};
  return {x:r3(h.p[0]),z:r3(h.p[1]),width_m:d.w!=null?d.w:null,dir:d.dir||null,between:[nm(h.a),nm(h.b)],type:h.type,type_ko:KO[h.type]||h.type}});
 const walls=nv.wseg.map(s=>({cx:r3(s[0]),cz:r3(s[1]),dx:r3(s[2]),dz:r3(s[3]),length_m:r3(s[4]),thick_m:r3(s[5]),height_m:r3(s[10])}));
 const dc={},wc={};doors.forEach(d=>dc[d.type]=(dc[d.type]||0)+1);walls.forEach(w=>{const k=w.thick_m+'m/h'+w.height_m;wc[k]=(wc[k]||0)+1});
 const W={floor:n,note:WNOTE(n),door_type_count:dc,wall_type_count:wc,doors,walls};
 fs.writeFileSync(path.join(OUT,n+'_walls_doors.json'),JSON.stringify(W));
 const m={arrows:(nv.arrows||[]).length,arrowLines:(nv.arrowL||[]).length,zebras:(nv.zebras||[]).length,noEntry:(nv.noEntry||[]).length,bumps:(nv.bumps||[]).length,stalls:(nv.stalls||[]).length};
 let marks=null;if(Object.values(m).some(v=>v)){marks={floor:n,note:`게임 본체(dept_build.js)가 실제로 그리는 ${n} 바닥 표시·주차칸을 그대로 뽑은 것. 좌표 m(x,z). 이 목록에 없는 바닥 글씨·표시는 만들지 말 것.`,counts:m,arrowLines:nv.arrowL,arrows:nv.arrows,zebras:nv.zebras,noEntry:nv.noEntry,speedBumps:nv.bumps,stalls:nv.stalls};fs.writeFileSync(path.join(OUT,n+'_floor_marks.json'),JSON.stringify(marks))}
 console.log(n,'문',doors.length,JSON.stringify(dc),'벽',walls.length,'바닥표시',marks?JSON.stringify(m):'없음');return W}
const names=process.argv.slice(2);if(!names.length){console.log('node tools/gpt_spec_floor.js <층…>');process.exit(1)}
for(const n of names)one(n);
