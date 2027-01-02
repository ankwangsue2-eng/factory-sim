// node h.js <23|24> <small|big> <씨앗> <고침,고침…|0> → 한 판에서 시대·무기·카드 재기. 한 줄 JSON
const s=require('../sim');const [,,ver,size,seed,fix='0']=process.argv,FX=require('./fix.js'),src=`/home/user/isle_${ver}/isle`;
const cnt={};const once=(f,c,a,b)=>{const n=c.split(a).length-1;if(n!==1)throw new Error(f+' 자리 '+n+': '+a.slice(0,80));return c.replace(a,()=>b);};
const Q={drawQ:0,nullQ:0,again:0};globalThis.__q=Q;const used=new Set();
const I=s.load(src,{patch(f,c){
  if(f==='events.js'){ c=once(f,c,"if (g) push(S, n, g.c, g.d);","if (quiet) { __q.drawQ++; if (!g) { __q.nullQ++; (__q.nullE = __q.nullE || {})[n.era] = ((__q.nullE || {})[n.era] || 0) + 1; } } if (g) push(S, n, g.c, g.d);");
    c=once(f,c,"? null : draw(S, n, R, true);","? null : (__q.again++, draw(S, n, R, true));"); }
  for(const k of fix.split(','))if(FX[k])for(const [g,a,b] of FX[k])if(g===f){if(a===null)c=b;else c=once(f,c,a,b);used.add(k+g+(a||'').slice(0,40));}
  return c;}});
for(const k of fix.split(','))if(k!=='0'){if(!FX[k])throw new Error('고침 없음 '+k);for(const [g,a] of FX[k])if(!used.has(k+g+(a||'').slice(0,40)))throw new Error('안 바뀜 '+k+g);}
if(I.loadErrs.length)throw new Error(I.loadErrs.join('/'));
let errs=0;const ce=console.error;let fe='';console.error=(...a)=>{errs++;if(!fe)fe=a.map(x=>x&&x.stack||x).join(' ').slice(0,300);};
const t0=Date.now();s.start(I,{seed:+seed,size,player:0});let S=I.S;
const mk=()=>({sec:0,st:0,max:0,need:0,short:0,full:0,dry:0,hard:0,n30:0,s30:0,iv:0,ivs:0,ask:0});
const E=Array.from({length:7},mk),open=[],fill={},gift=[];let gaps=0,gapY=0,stops=0,ready=0,ownDead=null,lastF=null,bat={men:0,arm:0,n:0,win:0},iv=0,ivMax=0,offMax=0,prevGap=false,cur=null,sold=0,card={},small=0,big=0,uids=new Set(),pend=[],liveY=0,built=0,stopWhy={};const GS={};
I.on('era-open',o=>{if(o.nation===S.player)open.push({no:o.no,y:Math.round(S.year),auto:o.auto,gap:S.clock.mode==='gap'?1:0,since:S.clock.mode==='gap'?Math.round(S.year-S.clock.from):null,wait:fill[o.no]!=null?Math.round(S.year-fill[o.no]):0,tot:S.clock.mode==='gap'?Math.round(S.clock.total*S.clock.dt):null});else (GS[o.no]=GS[o.no]||[]).push(Math.round(S.year));});
I.on('era-ready',()=>ready++);I.on('era-gap-start',o=>{gaps++;gapY+=o.years;cur=S.year;});
I.on('era-gap-end',()=>{for(const o of open)if(o.gap&&o.show==null)o.show=Math.round(S.year-o.y);if(S.clock.recap&&/자원을 다/.test(String(S.clock.recap[0])))stops++;});
I.on('battle',q=>{const n=S.player;if(q.small||(q.att!==n&&q.def!==n)||!q.sortie)return;const l=q.sortie.men[q.att===n?'att':'def']||[];bat.n++;bat.men+=l.length;bat.arm+=l.filter(c=>c.arm).length;});
I.on('battle-done',d=>{const q=d.req,n=S.player;if(!q||q.small||(q.att!==n&&q.def!==n))return;const w=d.res&&d.res.winner;if(w===n||w===(q.att===n?'att':'def'))bat.win++;});
const ch0=I.Events.choose;I.Events.choose=function(){const k=I.S.pending[0];if(k&&!uids.has(k.uid)&&k.kind!=='will'&&k.kind!=='legacy'){uids.add(k.uid);card[k.id]=(card[k.id]||0)+1;I.EV_QUIET&&I.EV_QUIET.has&&I.EV_QUIET.has(k.id)?small++:big++;}return ch0.apply(this,arguments);};
const closeIv=e=>{if(iv>0){e.iv++;e.ivs+=iv;if(iv>30){e.n30++;e.s30+=iv;}if(iv>ivMax)ivMax=iv;}iv=0;};let lastBuy=-1e9;
const END=+process.env.END||2030;
s.run(I,{until:END,hook(S){const n=S.nations[S.player];if(!n.alive){if(ownDead==null)ownDead=Math.round(S.year);return;}
  const e=E[n.era];if(n.eo&&n.eo.p&&n.eo.p.length&&fill[n.eo.s]==null&&n.eo.p.every(v=>v>=.9999))fill[n.eo.s]=S.year;
  const gap=S.clock.mode==='gap'||S.clock.hold;if(gap){closeIv(e);prevGap=true;return;}
  const sec=I.seasonSec(S);liveY+=.25;e.sec+=sec;iv+=sec;const E0=I.Events.st(S);if(E0.dry)e.dry+=sec;
  const of=Math.max(0,...(I.People.offers(S)||[]).map(o=>+o.id||0));const asked=S.pending.length||S.battles.length||of>offMax;offMax=Math.max(offMax,of);if(asked){if(iv>30){e.d30=(e.d30||0)+(E0.dry?1:0);e.a30=(e.a30||0)+1;}else{e.dS=(e.dS||0)+(E0.dry?1:0);e.aS=(e.aS||0)+1;}closeIv(e);e.ask++;}
  const inc=I.World.income(S,n.id);if(n.gold>3*inc)e.full+=sec;
  const A=n.arms||{},w=I.Sortie.wantN(S),st=['melee','guard','range'].reduce((a,k)=>a+Math.floor(A[k]||0),0),nd=w.melee+w.guard+w.range;if((I.Sortie.forges(S,n.id)||[]).length){e.ar=(e.ar||0)+sec;e.st+=st*sec;e.max=Math.max(e.max,st);e.need+=nd*sec;if(!I.Sortie.buyers(S).length)e.nob=(e.nob||0)+sec;e.fn=(e.fn||0)+I.Sortie.forges(S,n.id).length*sec;if(['melee','guard','range'].some(k=>Math.floor(A[k]||0)<w[k]))e.short+=sec;}
  if(S.pending.length||S.battles.length||n.camp)return;
  const q=I.EraOpen.info(S);if(q&&q.can)I.EraOpen.open(S);
  if(S.year<lastBuy+1)return;lastBuy=S.year;
  const FM=+process.env.FMAX||999,c=S.cities.filter(c=>c.nation===n.id&&!c.ruined&&(c.forge||c.forgeUp)).length<FM&&S.cities.find(c=>c.nation===n.id&&!c.ruined&&!c.forge&&!c.forgeUp);if(c&&I.Sortie.buildForge(S,c.id).ok)built++;
  for(let k=0;k<3&&n.gold>3*inc;k++){const q=I.Buy.list(S,3)[0];if(!q)break;const r=I.Buy.buy(S,q.k);if(!r||!r.ok||S.pending.length||S.battles.length)break;}
}});
S=I.S;const n=S.nations[S.player];const R=v=>typeof v==='number'?+v.toFixed(1):v;
console.log(JSON.stringify({ver,size,seed:+seed,fix,ownDead,end:Math.round(S.year),sec:Math.round(E.reduce((a,e)=>a+e.sec,0)),liveY:Math.round(liveY),gaps,stops,ready,open,others:Object.fromEntries(Object.entries(GS).map(([k,l])=>[k,Math.round(l.reduce((a,b)=>a+b,0)/l.length)])),firstO:Object.fromEntries(Object.entries(GS).map(([k,l])=>[k,Math.min(...l)])),lastO:Object.fromEntries(Object.entries(GS).map(([k,l])=>[k,Math.max(...l)])),bat,sold:Math.round(n.armOut||0),built,towns:I.World.cities(S,S.player).length,land:+(n.land/S.geo.land*100).toFixed(1),E:E.map(e=>Object.fromEntries(Object.entries(e).map(([k,v])=>[k,R(v)]))),ivMax:R(ivMax),Q,kinds:Object.keys(card).length,small,big,rep:Object.values(card).reduce((a,v)=>a+v-1,0),errs,fe,t:Math.round((Date.now()-t0)/1000)}));
