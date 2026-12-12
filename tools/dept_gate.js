// 층 완료 검사(floor_gate.py)가 쓰는 자료 뽑기 — node tools/dept_gate.js <층…>  → JSON 한 줄(층마다)
// dept_build.js로 층을 만들어 검사에 필요한 것만 꺼냄: 길 검사 결과·그리기/삼각형·글씨판 목록·글씨 아틀라스 채우기(dept.js와 같은 규칙)·
// 인스턴스(세운 차·사람) 수·반투명 재질·구역별 색·물건 자리(nav.objs).
const fs=require('fs'),path=require('path');global.window=global;
const ROOT=path.join(__dirname,'..');const T=require(path.join(ROOT,'vendor','three.min.js'));const DB=require(path.join(ROOT,'dept_build.js'));
// dept.js 아틀라스 규칙과 같게: 2048×2048, 줄 높이 128, 글자 하나(2자 이하·바탕 없음)·그림은 160 px, 나머지 512 px. 큰 글씨·작은 글씨 두 묶음이 한 아틀라스를 같이 씀
function atlas(labels){const AW=2048,AH=2048,SH=128,SW=512;let cx=0,cy=0,over=0,used=0;const cache=new Set();
 const expand=L=>L.g&&L.t[0]!=='@'?[...L.t].filter(c=>c!==' ').map(c=>({t:c,bg:L.bg,fg:L.fg,kind:L.kind})):[L];
 for(const grp of [labels.filter(L=>!L.small),labels.filter(L=>L.small)])for(const L0 of grp)for(const L of expand(L0)){
  const bg=L.bg?(L.kind==='sign'?L.bg+'e6':L.bg):(L.kind==='sign'?'rgba(20,24,28,.72)':null);const k=L.t+'|'+bg+'|'+(L.fg||'#fff');if(cache.has(k))continue;cache.add(k);
  const one=L.t[0]==='@'||([...L.t].length<=2&&!bg);const sw=one?160:SW;if(cx+sw>AW){cx=0;cy+=SH}if(cy+SH>AH){over++;continue}cx+=sw;used++}
 return{used,over}}
const out={};
for(const n of process.argv.slice(2)){const f=path.join(ROOT,'dept',n+'.js');if(!fs.existsSync(f)){out[n]={err:'자료 없음 dept/'+n+'.js'};continue}
 eval(fs.readFileSync(f,'utf8'));const F=window.DEPT_FLOORS[n];const r=DB.build(T,F,{});const c=DB.checkFloor(T,F);
 let inst=0,trans=[];r.group.traverse(o=>{if(o.isInstancedMesh&&!/^pguide_/.test(o.name||''))inst+=o.count;/* ④ = 세운 차·사람만 셈 — 주차 칸 유도등(pguide_lights, 칸마다 빛 1개 InstancedMesh)은 시설이라 뺌(13일 팀장: B3 '인스턴스 348' = 유도등이었음) */if(o.isMesh){const m=o.material;if(m.transparent&&m.opacity<1&&!/glass|유리/.test(m.name||''))trans.push((o.name||'-')+' opacity '+m.opacity)}});
 const labels=r.labels.filter(L=>!L.dbg);
 out[n]={check:{ok:c.ok,items:c.items.map(i=>({name:i.name,ok:i.ok,detail:i.detail}))},calls:r.stat.calls,tris:r.stat.tris,ms:r.stat.ms,
  labels:labels.map(L=>({t:L.t,kind:L.kind,small:!!L.small,g:!!L.g})),dbgLabels:r.labels.length-labels.length,atlas:atlas(labels),inst,trans,colors:r.stat.colors,finish:r.stat.finish,area:r.stat.area,floorColor:r.stat.floorColor,glow:r.stat.glow,kind:r.stat.kind,objs:r.nav.objs}}
process.stdout.write(JSON.stringify(out));
