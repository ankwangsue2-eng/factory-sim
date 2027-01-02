// node t.js <지도> <씨앗> <손님> [고침]  손님: rand 아무렇게나 보냄(확률·병사 수 재기) | base 알맞게 70% | one 한 명씩 | all 모두 가기 | hit 한 번에 안 되면 나눠 치기 | idle
const s=require('../sim'),[,,size,seed,bot,fix='0']=process.argv,FX=require('./fix.js'),END=+process.env.END||2030;
const one=(f,c,a,b)=>{const n=c.split(a).length-1;if(n!==1)throw new Error(f+' 자리 '+n+': '+a.slice(0,90));return c.replace(a,()=>b);};
const I=s.load('/home/user/isle_26/isle',{patch(f,c){for(const k of fix.split(','))if(FX[k])for(const[g,a,b]of FX[k])if(g===f)c=one(f,c,a,b);return c;}});
if(I.loadErrs.length)throw new Error(I.loadErrs.join('/'));let er=0,fe='';console.error=(...a)=>{er++;fe=fe||a.map(x=>x&&x.stack||x).join(' ').slice(0,300);};
s.start(I,{seed:+seed,size,player:0});let S=I.S;const L=I.Land,P=I.People,rg=I.rng(+seed*7+3);
// ── 병사 수 맞나: 나라마다 마을 합 + 길 위 - 군사
const gap=(S,n)=>{const t=S.cities.filter(c=>c.nation===n.id&&!c.ruined);return t.reduce((a,c)=>a+(c.mo===n.id?c.men||0:0),0)+S.armies.reduce((a,x)=>a+(x.lw&&x.nation===n.id?x.troops:0),0)-n.army;};
const G={n:0,bad:0,max:0,ex:[]},big=(S,w)=>{for(const n of S.nations)if(n.alive&&n.army>5){const d=gap(S,n);G.n++;if(Math.abs(d)>Math.max(2,n.army*.02)){G.bad++;if(G.ex.length<6)G.ex.push([w,Math.round(S.year),n.id,Math.round(n.army),Math.round(d),S.armies.filter(a=>a.nation===n.id).length,S.clock.mode]);if(Math.abs(d)/n.army>G.max)G.max=+(Math.abs(d)/n.army).toFixed(2);}}};
// ── 말한 확률과 진짜: 떠날 때 p, 닿을 때 p, 이겼나 (시대마다 10%씩)
const sent=new Map(),H=[];const gone={gap:0,gapMen:0,sent:0};
const s0=L.send;const bins={};
I.on('land',e=>{if(e.k!=='fight'||!e.a)return;const t=sent.get(e.a.id);if(t&&e.me==='att')H.push([t.era,+t.p.toFixed(3),+e.o.p.toFixed(3),e.win?1:0,e.took?1:0,Math.round(t.go),e.def,+(e.r.lossA||0).toFixed(3),+(e.r.lossD||0).toFixed(3)]);});
const st={dead:null,got:0,lost:0,wars:0,food:0,tr:{}};let own0=0;
const towns=i=>S.cities.filter(c=>c.nation===i&&!c.ruined),d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function go(list,to){const q=L.plan(S,0,list,to),v=(bot==='rand'||bot==='mix')?L.view(S,list,to):null,r=L.send(S,0,list,to);if(r.ok){if(q.sea){const n=S.nations[0];st.sea=(st.sea||0)+1;if(!((n.techs||[]).includes('sail')||n.era>2))st.raft=(st.raft||0)+1;if(!list.some(z=>{const c=S.cities.find(c=>c.id===z.id);return S.cities.some(p=>p.nation===0&&!p.ruined&&p.port&&p.isle===c.isle);}))st.noport=(st.noport||0)+1;}if(v&&!v.seen){const V=st.V=st.V||{n:0,lo:0,hi:0};V.n++;if(q.p<v.lo-.05)V.lo++;if(q.p>v.hi+.05)V.hi++;}sent.set(r.a.id,{era:S.nations[0].era,p:q.p,go:q.go});gone.sent++;}return r;}
function play(S){const n=S.nations[0],W=P.wars(S).filter(w=>w.a===0||w.b===0),A=towns(0);if(!A.length)return;
 if(bot==='idle')return;
 if(!W.length){if(S.year>=(play.w||-1e9)){play.w=S.year+2;const l=S.nations.filter(m=>m.alive&&m.id&&P.canOrder(S,'war',m.id).ok).map(m=>({m,d:Math.min(...towns(m.id).flatMap(c=>A.map(a=>d(a,c))))})).sort((a,b)=>a.d-b.d)[0];if(l){const r=P.order(S,'war',l.m.id);if(r.ok)st.wars++;}}return;}
 const en=W.map(w=>w.a===0?w.b:w.a),T=en.flatMap(i=>towns(i)).map(c=>({c,d:Math.min(...A.map(a=>d(a,c)))})).sort((a,b)=>a.d-b.d).slice(0,4).map(q=>q.c);if(!T.length)return;
 const on=S.armies.filter(a=>a.lw&&a.nation===0&&a.state==='march').length;
 if(bot==='rand'){if(on>3)return;const t=T[rg.int(T.length)],k=1+rg.int(8),l=A.slice().sort((a,b)=>d(a,t)-d(b,t)).slice(0,k).map(c=>({id:c.id,n:Math.round(L.men(S,c)*(rg()<.5?.9:.05+rg()*.95))})).filter(r=>r.n>0);if(l.length)go(l,t.id);if(rg()<.1){const a=S.armies.find(a=>a.lw&&a.nation===0&&a.state==='march');if(a){L.recall(S,a.id);st.tr.recall=(st.tr.recall||0)+1;}}if(rg()<.1&&A.length>1){const a=A[rg.int(A.length)],b=A[rg.int(A.length)];if(a!==b)L.send(S,0,[{id:a.id,n:Math.round(L.men(S,a)*rg())}],b.id);}return;}
 if(bot==='base'||bot==='all'||bot==='split'){if(on)return;for(const t of T){const keep=bot==='all'?0:.2,ids=L.auto(S,t.id,keep),l=ids.map(id=>({id,n:Math.round(L.men(S,S.cities.find(c=>c.id===id))*(1-keep))}));if(!l.length)continue;const q=L.plan(S,0,l,t.id);if(q.p>=.6){if(bot==='split'){let k=0;for(let i=0;i<5;i++)if(go(l.map(r=>({id:r.id,n:Math.floor(r.n/5)})).filter(r=>r.n>0),t.id).ok)k++;if(k)break;}else if(go(l,t.id).ok)break;}}return;}
 if(bot==='mix'){if(on>1)return;const t=T[rg.int(T.length)],want=rg()*.95,l=[];for(const c of A.slice().sort((a,b)=>d(a,t)-d(b,t)).slice(0,10)){const n=Math.round(L.men(S,c)*(.4+rg()*.4));if(n<3||!L.way(S,c,t))continue;l.push({id:c.id,n});if(L.plan(S,0,l,t.id).p>=want)break;}if(l.length)go(l,t.id);return;}
 if(bot==='one'){for(const t of T.slice(0,2)){const a=A.slice().sort((x,y)=>d(x,t)-d(y,t)).find(c=>L.men(S,c)>=1&&L.way(S,c,t));if(!a)continue;for(let i=0;i<8;i++)if(!go([{id:a.id,n:1}],t.id).ok)break;}return;}
}
const I0=S.nations.length;let t4=0,prevMen=null,lastMode='live';const own={};let tk=null;
const ab=P.applyBattle;P.applyBattle=function(q,r){const c=q.city!=null&&S.cities.find(c=>c.id===q.city),w=c&&c.nation,x=ab.apply(this,arguments);if(c&&!q.small&&c.nation!==w){if(c.nation===0){st.got++;if(q.lw)st.gotL=(st.gotL||0)+1;}if(w===0)st.lost++;}return x;};
I.addSys({name:'chk0',order:30.49,tick(S){if(S.clock.mode!=='live')return;big(S,'앞');}});I.addSys({name:'chk1',order:30.51,tick(S){if(S.clock.mode!=='live')return;G2(S);}});
const g2={n:0,bad:0,ex:[]};function G2(S){for(const n of S.nations)if(n.alive&&n.army>5){const v=gap(S,n);g2.n++;if(Math.abs(v)>Math.max(2,n.army*.02)){g2.bad++;if(g2.ex.length<6)g2.ex.push([Math.round(S.year),n.id,Math.round(n.army),Math.round(v),S.armies.filter(a=>a.nation===n.id).map(a=>Math.round(a.troops)).join('+')]);}}}
const t0=Date.now();
s.run(I,{until:END,before(S){if(S.clock.mode==='live'&&S.armies.some(a=>a.lw&&a.nation===0))tk=S.armies.filter(a=>a.lw&&a.nation===0).reduce((a,x)=>a+x.troops,0);else tk=null;},hook(SS){S=SS;const n=S.nations[0];if(S.year>=(st.y1||-3000)&&!st.at){st.at=[];}for(const y of[-3000,-2000,-1000,0,1000,1900])if(S.year>=y&&(st.at=st.at||[]).length<=[-3000,-2000,-1000,0,1000,1900].indexOf(y))st.at.push(towns(0).length);if(!n.alive){if(st.dead==null)st.dead=Math.round(S.year);S.over=S.over||{kind:'x'};return;}
 if(tk&&S.clock.mode!=='live'){gone.gap++;gone.gapMen+=tk;}
 if(S.clock.mode==='live'&&!S.pending.length&&!S.battles.length&&!n.camp){const q=I.EraOpen.info(S);if(q&&q.can)I.EraOpen.open(S);play(S);}}});
S=I.S;const al=S.cities.filter(c=>!c.ruined);
console.log(JSON.stringify({size,seed:+seed,bot,fix,end:Math.round(S.year),...st,my:towns(0).length,of:al.length,gone,G,g2,H:bot==='mix'||bot==='one'||process.env.H?H:H.length,er,fe,t:Math.round((Date.now()-t0)/1000)}));
