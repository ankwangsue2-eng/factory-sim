// 합침·반란 세기. node m.js <src> <size> <seed> <고침이름> [until] → 한 줄 JSON
const s=require('../sim');let st={y:-4000,h:null,k:0,long:0,lf:0,lt:0,sum:0};const [,,src,size,seed,fix='0',until='2030']=process.argv;
const ev=[];globalThis.__ev=(k,S,o)=>ev.push(Object.assign({k,y:Math.round(S.year),gap:S.clock.mode==='gap'?1:0},o));
const FIX=require('./fix.js');
const once=(c,a,b)=>{const n=c.split(a).length-1;if(n!==1)throw new Error('자리 '+n+': '+a.slice(0,80));return c.replace(a,()=>b);};
const I=s.load(src,{patch(f,c){ if(f==='world.js'){
  const A="log(S, { t: `${why}. ${J(title(n), '은', '는')} 싸움 없이 ${m.name}의 한 고을이 되었다.`";
  c=once(c,A,"__ev('merge',S,{a:n.id,to:m.id,towns:l.length,way:(o===tp&&/^사방이/.test(why))?'top':n.vassalOf>=0?'vassal':'small',war:war(S,n.id)?1:0,top:tp===m.id?1:0,share:+(m.land/S.geo.land).toFixed(2),over:+(m.over||0).toFixed(2)});"+A);
  const B="const why = o.why || '먼 도읍의 명령에 지친 사람들이 등을 돌렸다';";
  c=once(c,B,"__ev(old?'revive':'split',S,{a:n.id,from,towns:cs.length,how:o.how||'revolt',over:+(f.over||0).toFixed(2),top:S.flags.top===from?1:0,share:+(f.land/S.geo.land).toFixed(2),happy:Math.round(f.happy),unity:Math.round(f.unity),since:0});"+B);
  c=once(c,"for (const c of go) { takeCity(S, c.id, home.id, 'defect'); }","__ev('home',S,{from:n.id,to:home.id,towns:go.length,top:S.flags.top===n.id?1:0});for (const c of go) { takeCity(S, c.id, home.id, 'defect'); }");
  c=once(c,"for (const c of grp) { c.loyal += 22; c.pop *= .96; }","__ev('put',S,{from:n.id,towns:grp.length,top:S.flags.top===n.id?1:0});for (const c of grp) { c.loyal += 22; c.pop *= .96; }");
  c=once(c,"for (const c of set || [q]) takeCity(S, c.id, o, 'defect');","__ev('over',S,{from:n.id,to:o,towns:(set||[q]).length,top:S.flags.top===n.id?1:0});for (const c of set || [q]) takeCity(S, c.id, o, 'defect');");
 }
 return FIX[fix]?FIX[fix](f,c,once):c; }});
if(I.loadErrs.length)console.error(I.loadErrs);
const t=Date.now();let S=s.start(I,{seed:+seed,size,player:0});
let yr=0,topW=0,hi=0,lo=0,own=0,ownN=0,aliveW=0,dead=0,ownDead=null,cyc=0,up=false,warN=0,sh=[],ny=S.year,top1=new Map();let wars0=0,big1=0,last1=-1,ch=0,o66=0;
s.run(I,{until:+until,hook(S){{let h=0,k=0;for(const c of S.cities)if(!c.ruined){k++;h=(h+Math.imul(c.id+1,2654435761)*(c.nation+7))|0;}if(k!==st.k){st.k=k;st.h=h;}else if(h!==st.h){st.h=h;st.y=S.year;}const g=S.year-st.y;if(g>st.long){st.long=g;st.lf=Math.round(st.y);st.lt=Math.round(S.year);}if(g>200)st.sum+=S.year-ny;if(S.year>-3000){const b=Math.max(st.y,-3000),q=S.year-b;if(q>(st.L||0)){st.L=q;st.Lf=Math.round(b);st.Lt=Math.round(S.year);}st.Y=(st.Y||0)+S.year-ny;if(q>200)st.S=(st.S||0)+S.year-ny;if(q>200&&q-(S.year-ny)<=200)st.N=(st.N||0)+1;if(q>500&&q-(S.year-ny)<=500)st.N5=(st.N5||0)+1;}}const al=S.nations.filter(n=>n.alive);let a=null;for(const n of al)if(!a||n.land>a.land)a=n;const v=a?a.land/S.geo.land:0;const dt=S.year-ny;ny=S.year;yr+=dt;topW+=v*dt;aliveW+=al.length*dt;if(v>=.52)hi+=dt;if(v>=.8)o66+=dt;if(a&&a.id!==last1){last1=a.id;ch++;}
  if(v>=.6)up=true;if(up&&v<.45){cyc++;up=false;}
  const m=S.nations[S.player];if(m&&!m.alive&&ownDead==null)ownDead=Math.round(S.year);if(m&&m.alive){own+=m.land/S.geo.land*dt;ownN+=dt;}
  if(S.year>=-3500+sh.length*250)sh.push(Math.round(v*100)); }});
S=I.S;const n=k=>ev.filter(e=>e.k===k).length,ms=ev.filter(e=>e.k==='merge');
const back=[];for(const e of ms){const r=ev.find(q=>q.k==='revive'&&q.a===e.a&&q.y>=e.y);if(r)back.push(r.y-e.y);}
const byN={};ms.forEach(e=>byN[e.a]=(byN[e.a]||0)+1);
const cty=S.log.filter(e=>e.k==='전쟁'||e.k==='war').length;
console.log(JSON.stringify({size,seed:+seed,fix,sec:Math.round((Date.now()-t)/1000),end:Math.round(S.year),over:S.over&&S.over.kind,ownDead,merge:ms.length,mergeTowns:ms.reduce((a,e)=>a+e.towns,0),way:['top','vassal','small'].map(w=>ms.filter(e=>e.way===w).length),mwar:ms.filter(e=>e.war).length,revive:n('revive'),split:n('split'),home:n('home'),put:n('put'),overTo:n('over'),revTowns:ev.filter(e=>['revive','split','home','over'].includes(e.k)).reduce((a,e)=>a+e.towns,0),revTop:ev.filter(e=>['revive','split','home','over','put'].includes(e.k)&&e.top).length,revAll:ev.filter(e=>['revive','split','home','over','put'].includes(e.k)).length,topAvg:+(topW/yr*100).toFixed(1),hiPct:+(hi/yr*100).toFixed(1),hi80:+(o66/yr*100).toFixed(1),cyc,topCh:ch,aliveAvg:+(aliveW/yr).toFixed(2),ownAvg:+(own/Math.max(1,yr)*100).toFixed(1),nat:S.nations.length,still:{long:Math.round(st.long),from:st.lf,to:st.lt,pct:+(st.sum/Math.max(1,yr)*100).toFixed(1),late:{long:Math.round(st.L||0),from:st.Lf,to:st.Lt,pct:+((st.S||0)/Math.max(1,st.Y||1)*100).toFixed(1),n200:st.N||0,n500:st.N5||0}},maxSame:Math.max(0,...Object.values(byN)),dead:S.nations.filter(n=>!n.alive).length,fallN:S.flags.fallN||0,warN:S.log.filter(e=>e.k==='war').length,backMed:back.sort((a,b)=>a-b)[back.length>>1]??null,backN:back.length,sh,ev:process.env.EV?ev:undefined}));
