// 화면 없이 섬 문명 돌리기. const ISLE=require('./sim').load(srcDir, patchFn?)
const fs=require('fs'),path=require('path'),vm=require('vm');
function load(src,opt={}){
  const g=globalThis; if(!g.window){g.window=g;}
  const errs=[]; const html=fs.readFileSync(path.join(src,'index.html'),'utf8');
  const list=[...html.matchAll(/src="js\/([a-z_0-9]+\.js)"/gi)].map(m=>m[1]);
  const skip=/(_ui|^ui|^map|battleview|art_|taps|townsee|res_sign|relview|^qol|tip_lines|wild|under|saves|civui|nums|known_meet|walls|folk|clouds|traders|card_art)\.?/;
  const only=opt.only; 
  for(const f of list){ const b=f.replace('.js',''); if(skip.test(b)&&!(opt.also||[]).includes(b))continue;
    let code=fs.readFileSync(path.join(src,'js',f),'utf8'); if(opt.patch)code=opt.patch(f,code)||code;
    try{vm.runInThisContext(code,{filename:f});}catch(e){errs.push(f+': '+e.message);} }
  g.ISLE.loadErrs=errs; return g.ISLE; }
// 화면의 quick()과 같은 길: 카드는 차례로 고르고 싸움은 결과만 보기. hook(S) 매 걸음
function auto1(ISLE,on){ const S=ISLE.S; let g=0;
  while(S.pending&&S.pending.length&&g++<20){const c=S.pending[0];try{ISLE.Events.choose(Math.abs((c.uid|0)+S.tick)%c.opts.length,null,true);}catch(e){on&&on('card',e);} if(S.pending[0]===c)S.pending.shift();}
  while(S.battles&&S.battles.length&&g++<60){const q=S.battles[0];const r=ISLE.People.autoResolve(q);ISLE.People.applyBattle(q,r);if(S.battles[0]===q)S.battles.shift();}
}
function start(ISLE,{seed,size,player=0}){ ISLE.Events.setSeen&&ISLE.Events.setSeen([]); if(ISLE.Big)ISLE.Big.next=size==='small'?null:size; ISLE.World.create(seed,-1); ISLE.S.month=3; if(player>=0)ISLE.World.setPlayer(player); return ISLE.S; }
function run(ISLE,{until=2030,hook,before,max=60000}){ let i=0; while(!ISLE.S.over&&ISLE.S.year<until&&i++<max){ auto1(ISLE); before&&before(ISLE.S); if(!ISLE.World.step()){ if(!(ISLE.S.pending.length||ISLE.S.battles.length))break; } hook&&hook(ISLE.S);} return i; }
module.exports={load,start,run,auto1};
