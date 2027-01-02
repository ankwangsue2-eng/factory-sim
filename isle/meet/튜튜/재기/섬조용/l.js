// node l.js <지도> <씨앗> <고침,…|0|old> → 나라끼리 전쟁 재기(내 나라도 컴퓨터가 몲). 한 줄 JSON
const s=require('../sim'),[,,size,seed,fix='0']=process.argv,FX=require('./fix.js'),src=process.env.SRC||'/home/user/isle_26/isle',END=+process.env.END||2030;
const L=globalThis.__L={live:{},gap:{}};globalThis.__why=(S,k)=>{const o=S.clock.mode==='live'&&!S.clock.hold?L.live:L.gap;o[k]=(o[k]||0)+1;};
const on=fix.split(','),used=new Set();
const one=(f,c,a,b)=>{const n=c.split(a).length-1;if(n!==1)throw new Error(f+' 자리 '+n+': '+a.slice(0,90));return c.replace(a,()=>b);};
const SEE=[["if (calm(S, a, b) > S.year) return null; const A = towns(S, a), l = []; if (!A.length) return null;","if (calm(S, a, b) > S.year) { __why(S, '쉼'); return null; } const A = towns(S, a), l = []; if (!A.length) return null; let w_ = { far: 0, sea: 0, p: 0, over: 0, po: 0 };"],
["const g = gather(S, a, z.c); if (g.go < 5) continue;","const g = gather(S, a, z.c), ov_ = !A.some(m => m.isle === z.c.isle); if (ov_) w_.over++; if (g.go < 5) { if (ov_) w_.sea++; else w_.far++; continue; }"],
["if (p > v) { v = p; best = { c: z.c, g, p,","if (ov_) w_.po = Math.max(w_.po, p); w_.p = Math.max(w_.p, p); if (p > v) { v = p; best = { c: z.c, g, p,"],
["far(x, z.c) - far(y, z.c))[0] }; } } return best; }","far(x, z.c) - far(y, z.c))[0] }; } } const all_ = w_.over && w_.over === Math.min(5, l.length); __why(S, (all_ ? '바다:' : '땅:') + (best ? '간다' : w_.p ? '질 것 같음' : w_.sea ? '배 없음' : '병사 적음')); if (!best && w_.p) { const k_ = (all_ ? '바다p' : '땅p') + Math.floor(w_.p * 10); __why(S, k_); } return best; }"],
["if (!l.length) { w.stall = (w.stall || 0) + .5; return; } let o = plan","if (!l.length) { __why(S, '길 없음'); w.stall = (w.stall || 0) + .5; return; } let o = plan"],
[".filter(r => r.n > 0); if (!l.length) return; }",".filter(r => r.n > 0); __why(S, '식량에 줄임'); if (!l.length) { __why(S, '식량 없음'); return; } }"],
["< RULE.go * .9) { w.stall","< RULE.go * .9) { __why(S, '줄이니 질 것'); w.stall"],
["if (!me && w.taken >= ({ 원한: 3, 견제: 3 }[w.k] || 2)) return;","if (!me && w.taken >= ({ 원한: 3, 견제: 3 }[w.k] || 2)) { __why(S, '다 얻음'); return; }"]];
const I=s.load(src,{patch(f,c){if(f==='land.js')for(const[a,b]of SEE)c=one(f,c,a,b);for(const k of on)if(FX[k])for(const[g,a,b]of FX[k])if(g===f){c=one(f,c,a,b);used.add(k+a);}if(f==='land.js'&&on.includes('old'))c='globalThis.ISLE.LAND=false;'+c;return c;}});
for(const k of on)if(k!=='0'&&k!=='old'&&k!=='idle'){if(!FX[k])throw new Error('없음 '+k);for(const[,a]of FX[k])if(!used.has(k+a))throw new Error('안 바뀜 '+k);}
if(I.loadErrs.length)throw new Error(I.loadErrs.join('/'));
let er=0,fe='';console.error=(...a)=>{er++;fe=fe||a.map(x=>x&&x.stack||x).join(' ').slice(0,300);};
const t0=Date.now();s.start(I,{seed:+seed,size,player:0});let S=I.S;if(I.Land)I.Land.pilot=!on.includes('idle');S.nations.forEach(n=>n._a=1);
// 마을 주인이 바뀌는 것을 셈
const o={take:0,takeG:0,sea:0,far:0,mine:0,got:0,by:{},fight:0,win:0,p:0};const T0=I.World.takeCity;let inB=0;
const ab=I.People.applyBattle;I.People.applyBattle=function(q,r,S_){const S=I.S;if(q.small||q.city==null)return ab.apply(this,arguments);const c=S.cities.find(c=>c.id===q.city),w=c&&c.nation,had=new Set(S.cities.filter(c=>c.nation===q.att&&!c.ruined).map(c=>c.isle)),pr=q.lwp;o.fight++;if(r.winner===q.att||r.winner==='att')o.win++;if(pr!=null)o.p+=pr;const x=ab.apply(this,arguments);if(c&&w===q.def&&c.nation===q.att){o.take++;if(S.clock.mode!=='live')o.takeG++;if(!had.has(c.isle))o.sea++;const cap=S.cities.find(z=>z.id===S.nations[q.att].capital);if(cap&&cap.isle!==c.isle)o.far++;if(q.def===S.player)o.mine++;if(q.att===S.player)o.got++;const e=S.nations[q.att].era;o.by[e]=(o.by[e]||0)+1;}return x;};
let wars=0,wy=0,seen=new Set(),dead=null,min=99;
I.on('war',()=>wars++);let hun=0,gl=0,ll=0,ys=0;
s.run(I,{until:END,hook(S){const n=S.nations[0];ys++;if(!n.alive){if(dead==null)dead=Math.round(S.year);S.over=S.over||{kind:'x'};return;}
 if(S.clock.mode==='live')ll+=.25;
 if(S.clock.mode!=='gap'&&!S.pending.length&&!S.battles.length&&!n.camp){const q=I.EraOpen.info(S);if(q&&q.can)I.EraOpen.open(S);}}});
S=I.S;const A=S.nations.filter(n=>n.alive),tl=S.cities.filter(c=>!c.ruined),top=Math.max(...A.map(n=>tl.filter(c=>c.nation===n.id).length));
console.log(JSON.stringify({size,seed:+seed,fix,dead,end:Math.round(S.year),y0:I.START,live:Math.round(ll),...o,p:+(o.p/Math.max(1,o.fight)).toFixed(2),wars,alive:A.length,of:S.nations.length,top:+(top/tl.length).toFixed(2),towns:tl.length,my:tl.filter(c=>c.nation===0).length,isles:new Set(tl.map(c=>c.isle)).size,why:L,er,fe,t:Math.round((Date.now()-t0)/1000)}));
