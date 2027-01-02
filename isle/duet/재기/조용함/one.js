// node one.js <지도> <나라 수|0=그 지도 기본> <씨앗> <now|old> [idle] → 한 판을 2030년까지. 한 줄 JSON
// now = 지금 land.js(66·69줄 고친 것), old = 그 두 줄만 고치기 전으로 되돌린 것
const s=require('./sim'),[,,size,ns,seed,ver,idle]=process.argv,src=process.env.SRC||require('path').join(__dirname,'../../..'),END=+process.env.END||2030;
const one=(c,a,b)=>{const n=c.split(a).length-1;if(n!==1)throw new Error('자리 '+n+': '+a);return c.replace(a,()=>b);};
const I=s.load(src,{patch(f,c){
 if(f==='land.js'&&ver==='old'){c=one(c,"nat(S, t.nation).army * (spread(S, t.nation).find(q => q.c === t) || { w: 0 }).w; };","nat(S, t.nation).army / Math.max(1, towns(S, t.nation).length); };");c=one(c,"l.slice(0, S.wide ? 12 : 5)","l.slice(0, 5)");}
 if(f==='land.js'&&(ver==='cap'||ver==='plan')){c=one(c,"D = o.def / W * (1 + (W - 1) * (1 - brk)) / 1.1 * RULE.home * wx;","D = o.def / W * Math.min(2.4, (1 + (W - 1) * (1 - brk)) / 1.1 * RULE.home * wx);");}
 if(f==='land.js'&&ver==='plan'){c=one(c,"d: '말이 못 들어와요' }","d: '말이 못 들어와요', up: { e: 4, x: 1.38 } }");c=one(c,"d: '성벽이 높을수록 좋아요' }","d: '성벽이 높을수록 좋아요', up: { e: 6, x: 1.45 } }");c=one(c,"d: '멀리서 먼저 쏴요' }","d: '멀리서 먼저 쏴요', up: { e: 5, x: 1.42 } }");c=one(c,"a: 'bfo_pot', e: 1","a: 'bfo_pot', e: 2");
  c=one(c,"const wayX = (S, c, k) => { const w = WAY[k]; return","const wayX = (S, c, k) => { let w = WAY[k]; if (w && w.up && nat(S, c.nation).era >= w.up.e) w = Object.assign({}, w, { per: 0 }, w.up); return");}
 if(f==='world.js'&&+ns)c=one(c,"NS = zn ? zn.start : 5;","NS = "+(+ns)+";");return c;}});
if(I.loadErrs.length)throw new Error(I.loadErrs.join('/'));
let er=0,fe='';console.error=(...a)=>{er++;fe=fe||a.map(x=>x&&x.stack||x).join(' ').slice(0,300);};
const t0=Date.now();s.start(I,{seed:+seed,size,player:0});let S=I.S;I.Land.pilot=idle!=='idle';const n0=S.nations.length;
const MU={};const o={take:0,mine:0,got:0,fight:0},W=[],ab=I.People.applyBattle;
I.People.applyBattle=function(q,r,S_){const S=I.S;if(q.small||q.city==null)return ab.apply(this,arguments);const c=S.cities.find(c=>c.id===q.city),w=c&&c.nation;o.fight++;if(c){const k=I.Land.wayOf(S,c),x=I.Land.ways(S,c).find(z=>z.k===k).x,t=1.6*(1.1+(c.wall||0)*.13)/1.1*x,e=S.nations[w].era,m=MU[e]=MU[e]||[0,0,0,0,{}];m[0]++;m[1]+=t;if(t>2.4)m[2]++;m[3]=Math.max(m[3],+t.toFixed(3));m[4][k]=(m[4][k]||0)+1;}if(q.att===0||q.def===0)busy=1;const x=ab.apply(this,arguments);if(c&&w===q.def&&c.nation===q.att){o.take++;if(q.def===0)o.mine++;if(q.att===0)o.got++;}return x;};
let busy=0,dead=null,cards=0;let fw=null,f0=null,fs_=null,sc=0;I.on('war',w=>{if(f0==null)f0=Math.round(lv);if(fw==null&&(w.a===0||w.b===0)){fw=Math.round(lv);fs_=Math.round(sc);}});I.on('war',w=>W.push([Math.round(w.y0),w.a===0?1:w.b===0?2:0,w.main?1:0]));
// 할 일 없는 해: 살아 보는 세월(live)에서 카드도, 우리 전쟁도, 우리 싸움도 없이 흐른 가장 긴 해. 건너뛴 세월에서는 끊음
let qv=0,qm=0,qmAt=0,ls=S.year,lv=0,wq=S.year,wm=0,wmAt=0,pw=S.year,pm=0,pmAt=0;const B=[0,0,0];// B: 시기마다 가장 긴 것(~0, ~1780, 그 뒤)
const ch=I.Events.choose;I.Events.choose=function(){cards++;busy=1;return ch.apply(this,arguments);};
s.run(I,{until:END,hook(S){const n=S.nations[0];if(!n.alive){if(dead==null)dead=Math.round(S.year);S.over=S.over||{kind:'x'};return;}
 const live=S.clock.mode==='live'&&!S.clock.hold,dt=S.year-ls;ls=S.year;const ws=I.People.wars(S),our=ws.some(w=>w.a===0||w.b===0);
 if(live){lv+=dt;sc+=dt*4*I.seasonSec(S);if(busy||our||S.pending.length||S.battles.length)qv=0;else{qv+=dt;const k=S.year<0?0:S.year<1780?1:2;if(qv>B[k])B[k]=qv;if(qv>qm){qm=qv;qmAt=S.year;}}}else qv=0;busy=0;
 if(ws.length)wq=S.year;else if(S.year-wq>wm){wm=S.year-wq;wmAt=S.year;}
 if(our)pw=S.year;else if(S.year-pw>pm){pm=S.year-pw;pmAt=S.year;}
 if(S.clock.mode!=='gap'&&!S.pending.length&&!S.battles.length&&!n.camp){const q=I.EraOpen.info(S);if(q&&q.can)I.EraOpen.open(S);}}});
S=I.S;const A=S.nations.filter(n=>n.alive),tl=S.cities.filter(c=>!c.ruined),r1=x=>+x.toFixed(2);
console.log(JSON.stringify({size,ns:n0,seed:+seed,ver,idle:idle==='idle'?1:0,dead,end:Math.round(S.year),y0:I.START,live:Math.round(lv),...o,wars:W.length,onus:W.filter(w=>w[1]===2).length,byus:W.filter(w=>w[1]===1).length,quiet:r1(qm),qAt:Math.round(qmAt),qB:B.map(r1),noWar:Math.round(pm),noWarAt:Math.round(pmAt),worldNoWar:Math.round(wm),cards,fw,fs:fs_,f0,secs:Math.round(sc),alive:A.length,of:S.nations.length,top:r1(Math.max(...A.map(n=>tl.filter(c=>c.nation===n.id).length))/Math.max(1,tl.length)),towns:tl.length,my:tl.filter(c=>c.nation===0).length,MU,isles:new Set(tl.map(c=>c.isle)).size,W,er,fe,t:Math.round((Date.now()-t0)/1000)}));
