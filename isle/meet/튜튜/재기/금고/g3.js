// 금고 재기. node g.js <src> <size> <seed> <놀이: 안삼|셋삼> <큰건물 0|1> <고침>
const s=require('../sim');const [,,src,size,seed,play='안삼',big='0',fix='0']=process.argv;let F={};try{F=require('./gfix.js')}catch(e){}
const once=(c,a,b)=>{const n=c.split(a).length-1;if(n!==1)throw new Error('자리 '+n+': '+a.slice(0,80));return c.replace(a,()=>b);};
const I=s.load(src,{patch:(f,c)=>F[fix]?F[fix](f,c,once):c});
const E=Array.from({length:7},()=>({sec:0,full:0,cap:0,low:0,n:0,cnt:[0,0,0,0],after:0,bought:0,spent:0,lost:0,big:0,debt:0,work:0,made:0,made35:0,none:0,have:0,inc:0,y:0}));
const MUL=[[.8,.7,.9,.6,.8],[1.1,1,.9,1,1.2],[1.3,1.2,1.3,1.1,1.2],[1.5,1.6,1.3,1.4,1.5],[1.8,1.7,1.6,1.5,1.4],[2,2.1,1.8,1.9,1.7],[2.3,2.4,2.8,2.5,2.6]],made=new Set();let P=null,wS=0,wN=0,endY={};const wk=play==='공사'||play==='새것'||play==='새것만',nw=play==='새것'||play==='새것만';let ownDead=null;let errs=0,lastBuy=-1e9,g0=null,I0=null,buyK={},bigSpent=0,allInc=0;
s.start(I,{seed:+seed,size,player:0});
let mend=0,autoP=0;if(I.on)I.on('works',o=>{if(o.mend)mend++;else if(o.auto)autoP++;});
s.run(I,{before(S){const n=S.nations[S.player];if(!n.alive||n.camp||S.clock.mode==='gap'||S.clock.hold)return;},hook(S){const n=S.nations[S.player];if(!n.alive){if(ownDead==null)ownDead=Math.round(S.year);return;}
  const inc=I.World.income(S,n.id),e=E[n.era];
  if(S.clock.mode==='gap'||S.clock.hold||n.camp)return;
  const sec=I.seasonSec(S);e.sec+=sec;e.y+=.25;allInc+=inc*.125;e.inc+=inc*.125;if(n.gold<0)e.debt+=sec;if(n.gold<.15*inc)e.low+=sec;const full=n.gold>3*inc;if(full){e.full+=sec;e.lost+=(n.gold-3*inc)*(1-Math.pow(.88,.25))/inc;}if(n.gold>5.5*inc)e.cap+=sec;
  if(wk&&!S.pending.length&&!S.battles.length){const W=I.Works,now=W.now(S);
   if(now){if(!now.q._s){now.q._s=1;} if(n.gold>2*inc){const g=n.gold,r=W.pay(S);if(r.ok){wS+=(g-n.gold)/inc;e.work+=(g-n.gold)/inc;if(r.done){e.made++;wN++;}}}}
   else if(P){if(S.year>=P.y+2&&n.gold>2*inc){n.gold-=P.m/4*inc;e.work+=P.m/4;P.y=S.year;if(++P.p>=4){made.add(P.k);e.made35++;P=null;}}}
   else if(n.gold>2*inc){const t=[];play!=='새것만'&&W.LIST.forEach((l,a)=>{if(a<=n.era)l.forEach((q,i)=>{if(q&&!S.cities.some(c=>c.nation===n.id&&!c.ruined&&(c.drm||[]).some(d=>d.e===a&&d.i===i)))t.push([a,0,i]);});});
    if(nw)for(let a=0;a<=n.era;a++)for(let i=0;i<5;i++)if(!made.has(a+'_'+i))t.push([a,1,i]);
    t.sort((p,q)=>q[0]-p[0]||q[1]-p[1]||p[2]-q[2]);const z=t[0];if(!z){e.none+=.25;}else if(z[1]){P={k:z[0]+'_'+z[2],m:MUL[z[0]][z[2]],p:1,y:S.year};n.gold-=P.m/4*inc;e.work+=P.m/4;}else{const g=n.gold,r=W.start(S,z[0],z[2]);if(r.ok)e.work+=(g-n.gold)/inc;else errs++;}}}
  const mn=S.cities.reduce((a,c)=>a+(c.nation===n.id?(c.drm||[]).filter(d=>d.p>=4).length:0),0);e.have=Math.max(e.have||0,mn);
  if(!full||n.era<0)return; if(S.year<lastBuy+1)return; lastBuy=S.year; // 한 해에 한 번 돈 판을 봄
  let l=[];try{l=I.Buy.all(S).filter(q=>q.ok&&(n.era<1||q.unit==='돈'));}catch(x){errs++;}
  e.n++;e.cnt[Math.min(3,l.length)]++;const b=n.gold;
  if(play!=='안삼'){for(let k=0;k<3;k++){if(S.pending.length||S.battles.length)break;const q=I.Buy.list(S,3)[0];if(!q)break;const r=I.Buy.buy(S,q.k);if(!r||!r.ok)break;e.bought++;buyK[q.k]=(buyK[q.k]||0)+1;}}
  e.spent+=(b-n.gold)/inc;if(n.gold>3*I.World.income(S,n.id))e.after++;
 }});
const S=I.S;console.log(JSON.stringify({size,seed:+seed,play,big:undefined,fix,end:Math.round(S.year),ownDead,errs,buyK,mend,autoP,made:made.size,E:E.map(e=>Object.fromEntries(Object.entries(e).map(([k,v])=>[k,typeof v==='number'?+v.toFixed(1):v]))),towns:I.World.cities(S,S.player).length}));
