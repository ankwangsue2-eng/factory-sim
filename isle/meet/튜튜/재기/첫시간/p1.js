const s=require('/home/user/work/sim');const I=s.load('/home/user/isle_24/isle');console.log('errs',I.loadErrs);
const r1=x=>Math.round(x*100)/100;
for(const size of ['small','big'])for(const seed of [11,643865,777]){const S=s.start(I,{seed,size,player:0});const n=S.nations[0];
 I.World.order('settle');const yrs=[-3995,-3950,-3900,-3800,-3600,-3300];let k=0;
 s.run(I,{until:-3290,hook(S){if(k<yrs.length&&S.year>=yrs[k]){k++;const c=S.cities.find(c=>c.nation===0&&!c.ruined);if(!c)return;const inc=I.World.income(S,0),q=I.Sortie.forgeInfo(S,c.id),p=I.World.price(.6);
  const w=I.Works.info(S);let act='';if(q.ok){const g=n.gold,f=n.food;const o=JSON.stringify(c.forgeUp);I.Sortie.buildForge(S,c.id);act=`돈 −${r1(g-n.gold)} 식량 −${r1(f-n.food)}`;n.gold=g;n.food=f;delete c.forgeUp;}
  const g=n.gold,f=n.food,wr=I.Works.start(S,0,1);const wa=wr.ok?`돈 −${r1(g-n.gold)} 식량 −${r1(f-n.food)}`:wr.msg;n.gold=g;n.food=f;if(wr.ok)S.cities[n.capital].drm.pop();
  console.log(size,seed,Math.round(S.year),'era',n.era,'벌이',r1(inc),'금고',r1(g),'식량',r1(f),'식구',r1(n.pop),'| 대장간 표시 돈',q.cost,'price()',p.unit,p.cost,'실제',act||q.why,'| 큰공사 표시',w&&w.unit,w&&w.cost,'실제',wa);}}});}
