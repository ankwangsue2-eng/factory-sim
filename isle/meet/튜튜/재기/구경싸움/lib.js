// 싸움 재기 공통. 게임 파일은 읽기만 함.
const sim=require('/home/user/work/sim'),fs=require('fs');
const SRC22=process.env.SRC22||'/home/user/isle_src/isle',SRC19='/home/user/isle_19/isle';
// pats: [[파일, 옛 글, 새 글]] 메모리에서만 바꿈. 옛 글이 정확히 한 번 없으면 멈춤
function patcher(pats){ const done=new Set(); const f=(file,code)=>{ (pats||[]).forEach((p,i)=>{ if(p[0]!==file)return; const n=code.split(p[1]).length-1; if(n!==1)throw new Error(`바꿀 글이 ${n}번 있음: ${file} ${p[1].slice(0,60)}`); code=code.replace(p[1],()=>p[2]); done.add(i); }); return code; }; f.check=()=>{ if(done.size!==(pats||[]).length)throw new Error('안 쓰인 고침이 있음'); }; return f; }
function load(src,pats){ const p=patcher(pats); const I=sim.load(src,{patch:p}); p.check(); if(I.loadErrs.length)console.error('errs',I.loadErrs); return I; }
// 화면이 정말 부르는 것: ui.js battle() → People.preview(q) (S를 안 넘김)
const shown=(I,q)=>{ const c=I.People.preview(q).chance; return q.att===I.S.player?c:1-c; };
const raw=(I,q)=>{ const c=I.People.preview(q,I.S).chance; return q.att===I.S.player?c:1-c; };
// battleview.js run()+askBoss()의 자동 길을 그대로 옮김(그림 기다림만 뺌)
function watch(I,q,side,seed,o={}){ const BT=I.Battle,B=BT.create(q,I.S,{playerSide:side,seed}); return go(BT,B,side,o); }
function go(BT,B,me,o={}){ let g=0,asked=0,quit=0; while(!B.over){ if(g++>3000)throw new Error('안 끝남');
  if(o.fastAt!=null&&B.turn>=o.fastAt){ BT.autoRun(B); break; } // [끝내기] 단추
  if(B.ask){ asked++; if(BT.fightOn(B)){BT.stand(B);continue;} quit=1; BT.flee(B,B.ask); break; }
  const n=BT.aiNext(B,B.side,o.brain?o.brain(B.side===me,B):B.side===me?'easy':B.rv===3?null:'hard');
  if(!n){BT.endSide(B);continue;} const u=BT.unit(B,n.uid),ev=BT.act(B,n.uid,n); if(!ev.length&&u.alive)u.acted=true; }
  return {win:B.over.winner===me,how:B.over.how,turns:B.over.turns,rv:B.rv,asked,quit,B}; }
// 병사 비만 맞춘 사본: 저쪽 병사는 그대로, 우리 = 비 × 저쪽
function scaled(q,side,r,o={}){ const z=JSON.parse(JSON.stringify(q)),foe=side==='att'?'defTroops':'attTroops',us=side==='att'?'attTroops':'defTroops'; z[foe]=Math.max(200,z[foe]); z[us]=Math.round(z[foe]*r); if(o.noSortie){ delete z.sortie; if(!o.keepMods)delete z.mods; } return z; }
const E7=['원시','고대','중세','화약','산업','대전','현대'],RS=[.5,.8,1,1.5,2];
module.exports={SRC22,SRC19,load,shown,raw,watch,go,scaled,E7,RS,patcher};
