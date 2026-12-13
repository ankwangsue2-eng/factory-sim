// 실행: node QA/mutations.cjs
// 배포본의 입력·생성기·인쇄 모듈·검사기를 그대로 불러와 메모리에서만 한 번에 하나씩 바꾼다.
// Canvas는 글자 평면의 정점을 만들기 위한 대역이다. 픽셀과 폰트 검증은 실제 브라우저에서 한다.
'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const src=path.resolve(__dirname,'../src');
const load=name=>fs.readFileSync(path.join(src,name),'utf8');
const T=require('../src/three.js');
const MARKS=require('../src/spec/B5_floor_marks.json');
const PRINT=require('../src/spec/B5_signs_objects.json');
const SPEC=require('../src/spec/B5_walls_doors.json');
global.window=global;
require('../src/game/B5.js');
require('../src/game/dept_park.js');
require('../src/game/dept_pguide.js');
const build=require('../src/game/dept_build.js').build;
const game=build(T,DEPT_FLOORS.B5,{walls:true});
const ctx=new Proxy({measureText:()=>({width:20})},{get:(obj,k)=>obj[k]||(()=>{})});
const scope={T,THREE:T,SPEC,PRINT,S:new T.Scene(),D:new T.Scene(),boot:{mobile:true,stats:{}},
  canvas:(width,height)=>{ctx.canvas={width,height};return ctx},
  document:{createElement:()=>({getContext:()=>ctx})}};
const ink=vm.runInNewContext(load('signs.js')+'\nb5Print',scope);
const audit=vm.runInThisContext(load('marks.js')+'\nauditMarks');
const mesh=ink.build(game.labels), run=()=>audit(game,MARKS,PRINT,mesh);
const baseline=run(), results=[];
assert.equal(baseline.errors.length,0,JSON.stringify(baseline.errors));
function trial(test,changes,pattern) {
  const old=changes.map(([obj,k])=>obj[k]);
  try{
    changes.forEach(([obj,k,value])=>{obj[k]=value});
    const {errors}=run();
    const cause=errors.find(s=>pattern.test(s));
    assert.ok(cause,test+' 검사기가 예상한 불일치를 찾지 못함. '+JSON.stringify(errors));
    results.push({test,detected:true,cause});
  }finally{changes.forEach(([obj,k],i)=>{obj[k]=old[i]})}
}
const p=game.group.children.find(o=>o.renderOrder===1).geometry.attributes.position.array;
// 첫 횡단보도의 첫 줄만 중심은 고정하고 90도 회전한다. 원본 nav와 JSON은 건드리지 않는다.
const q=MARKS.zebras[0],n=Math.max(2,Math.floor(q.L/.9)),u=-q.L/2+.5*q.L/n;
const x=q.x+q.ux*u,z=q.z+q.uz*u,rot=[];
for(let i=0;i<p.length;i+=3) {
  const dx=p[i]-x, dz=p[i+2]-z;
  if(Math.abs(p[i+1]-.014)<.00001 && Math.abs(Math.abs(dx)-.225)<.0001 &&
     Math.abs(Math.abs(dz)-q.W/2)<.0001) rot.push([p,i,x-dz],[p,i+2,z+dx]);
}
assert.equal(rot.length,12);
trial('횡단보도 한 줄을 90도 회전',rot,/횡단보도 0 \/ 0/);
trial('화살표선 방향 변경',[[game.nav.arrowL[0],5,1]],/arrowLines\[0\]/);
trial('전기차 한 칸을 일반 칸으로 변경',[[game.nav.stalls[0],'t','']],/주차칸 W-01/);
const first=game.labels.find(q=>q.kind==='paint');
trial('명세 외 문구로 교체',[[first,'t','보행주의']],/paint\[0\]/);
const entries=mesh.userData.entries.filter(e=>e.kind==='paint');
const a=entries[0], b=entries.find(e=>e.t==='W-02'),pos=mesh.geometry.attributes.position.array;
assert.equal(a.count,b.count);
const shifted=Array.from({length:a.count*3},(_,j)=>[pos,a.first*3+j,pos[b.first*3+j]]);
trial('번호 한 개를 옆 칸 번호와 포개기',shifted,/표시 겹침/);
const bump=game.group.children.find(o=>o.name==='fine'&&o.geometry.attributes.position.array.some((v,i)=>i%3===1&&Math.abs(v-.05)<.00001&&o.geometry.attributes.normal.array[i]>.999));
const upper=bump.geometry.attributes.position.array;
const idx=upper.findIndex((v,i)=>i%3===1&&Math.abs(v-.05)<.00001&&bump.geometry.attributes.normal.array[i]>.999);
trial('방지턱 상단 정점 3cm 올리기',[[upper,idx,.08]],/방지턱/);
const suspended=game.nav.hangs.find(h=>h.n==='진입금지');
trial('진입금지 원판 위치 변경',[[suspended,'x',suspended.x+1]],/원판/);
const restored=run();
assert.equal(restored.errors.length,0,JSON.stringify(restored.errors));
console.log(JSON.stringify({baselineErrors:baseline.errors.length,tests:results.length,results,
  restoredErrors:restored.errors.length},null,2));
