// 값 표시와 진짜로 빠지는 값 맞대기. arg: patch이름 size seeds
const s=require('/home/user/work/sim');const P=process.argv[2]==='fix'?require('./fix').patch:null;const I=s.load('/home/user/isle_24/isle',{patch:P?P.bind(null,['world.js','sortie.js']):null});if(I.loadErrs.length)console.log('errs',I.loadErrs);
const W=()=>I.World,rd=Math.round;const T={};
function rec(name,du,dv,g0,f0,S){const n=S.nations[0],g=rd(g0)-rd(n.gold),f=rd(f0)-rd(n.food);const unit=g0-n.gold>1e-9?'돈':f0-n.food>1e-9?'식량':'없음',v=unit==='돈'?g:f,ex=unit==='돈'?g0-n.gold:f0-n.food;const t=T[name]=T[name]||{n:0,unit:0,off:0,exs:[]};t.n++;if(ex<1e-9&&dv===0){return;}if(unit!==du)t.unit++,t.exs.unshift(`${rd(S.year)} 표시 ${du} ${dv} 실제 ${unit} ${ex.toFixed(2)}`);else if(v!==dv){if(Math.abs(v-dv)!==1)console.log('1 넘게',name,v,dv);t.off++;t.exs.push(`${rd(S.year)} 표시 ${dv} 위칸 ${v} (속 ${ex.toFixed(2)})`);}}
function checkpoint(){const save=W().save();const near=()=>I.S.nations[0].nb.filter(i=>I.S.nations[i].alive);
 const go=(name,f)=>{W().load(save);const S=I.S,n=S.nations[0];let q;try{q=f(S,n);}catch(e){console.log(name,e.message);return;}if(!q)return;const g=n.gold,fo=n.food;let r;try{r=q.act();}catch(e){console.log(name,e.message);return;}if(r&&r.ok===false)return;rec(name,q.u||'돈',rd(q.v),g,fo,S);};
 const towns=S=>S.cities.filter(c=>c.nation===0&&!c.ruined);
 go('무기 집 짓기',(S)=>{for(const c of towns(S)){const q=I.Sortie.forgeInfo(S,c.id);if(q.ok)return{u:q.unit,v:q.cost,act:()=>I.Sortie.buildForge(S,c.id)};}});
 go('큰 공사',(S)=>{const w=I.Works.info(S);if(w&&w.ok&&w.can[0])return{u:w.unit,v:w.cost,act:()=>I.Works.start(S,w.can[0].e,w.can[0].i)};});
 go('성벽(마을 창)',(S,n)=>{const c=towns(S).find(c=>W().wallInfo(c.id).ok);if(c){const w=W().wallInfo(c.id);return{u:P?w.unit:'돈',v:w.cost,act:()=>W().order('wall',c.id)};}});
 go('성벽(국경 모두)',S=>{const w=W().wallPlan();if(w.ok)return{u:P?w.unit:'돈',v:w.cost,act:()=>W().order('wallBorder')};});
 for(const k of['festival','relief'])go(k==='festival'?'잔치':'곡식 나누기',S=>{const o=W().cultureList().find(o=>o.k===k);if(o&&o.ok)return{u:o.unit,v:o.cost,act:()=>W().order(k)};});
 go('건물',S=>{const o=W().cultureList().find(o=>o.type==='city'&&o.ok&&o.can.length);if(o)return{u:o.unit,v:o.cost,act:()=>W().order('build',{city:o.can[0],kind:o.k})};});
 go('새 마을',S=>{const o=W().foundInfo();if(o&&o.ok)return{u:o.unit,v:o.cost,act:()=>W().order('found')};});
 go('수도 옮기기',S=>{for(const c of towns(S)){const o=I.Manage.capital.info(c.id);if(o.ok)return{u:o.unit,v:o.cost,act:()=>I.Manage.capital.order(c.id)};}});
 go('부대 뽑기',S=>{const o=I.Units.info(S);if(!o)return;const c=o.cards.find(c=>c.ok);if(c)return{u:c.unit,v:c.cost,act:()=>I.Units.order(S,c.k)};});
 go('장수 부르기',S=>{const o=I.Units.heroInfo(S);if(!o)return;const c=o.cards.find(c=>c.ok);if(c)return{u:c.unit,v:c.cost,act:()=>I.Units.hire(S,c.k)};});
 go('캐는 곳',S=>{for(const c of towns(S)){const o=I.Mines.info(S,c.id);const q=o&&o.opts.find(q=>q.ok);if(q){const z=P?I.Mines.bill(S.nations[0],q.cost):{unit:'돈',cost:q.cost};return{u:z.unit,v:z.cost,act:()=>I.Mines.build(S,c.id,q.k)};}}});
 go('정찰',S=>{for(const x of near()){const z=I.People.scoutPlan(x);if(z&&z.ok)return{v:z.cost,act:()=>I.People.order('spy',x)};}});
 go('사절(선물)',S=>{for(const x of near()){const z=I.People.giftPlan([x]);if(z.ok)return{u:z.unit,v:z.cost,act:()=>I.People.giftAll([x])};}});
 go('모르는 나라에 사람',S=>{const u=S.nations.find(m=>m.alive&&m.id&&I.People.canGo(S,m.id).ok);if(u){const z=I.People.canGo(S,u.id);return{u:z.unit,v:z.cost,act:()=>I.People.go(S,u.id)};}});
 go('배 보내기',S=>{const c=I.Outside.can(S,null,1);if(c.ok)return{u:c.unit,v:c.cost,act:()=>I.Outside.send(null,1)};});
 go('말 기르기',S=>{const c=I.People.canBreed();if(c.ok)return{u:'식량',v:c.cost,act:()=>I.People.breed()};});
 go('바닷가 지키기',S=>{const i=I.Seasky.info(S);if(i&&i.can)return{v:i.cost,act:()=>I.Seasky.place(S,0)};});
 go('마지막 큰일 보태기',S=>{const q=I.Quest.info(S),p=q&&q.work&&q.work.push;if(p&&p.ok)return{v:p.cost,act:()=>I.Quest.push(S)};});
 W().load(save);}
for(const seed of (process.argv[4]||'11,643865,777').split(',').map(Number)){s.start(I,{seed,size:process.argv[3]||'small',player:0});I.World.order('settle');let next=-3999,c=0;
 s.run(I,{until:2030,hook(S){if(S.year>=next&&S.clock.mode!=='gap'&&!S.clock.hold&&S.nations[0].alive&&!S.battles.length){checkpoint();c++;next=I.S.year+(I.S.year<-3960?4:60);}}});console.log('씨앗',seed,'들여다본 때',c,'끝',rd(I.S.year),I.S.nations[0].alive);}
for(const k in T){const t=T[k];console.log(`${k}: ${t.n}번, 단위 다름 ${t.unit}, 수 다름 ${t.off}`+(t.exs.length?'  보기: '+t.exs.slice(0,1).concat(t.exs.slice(-2)).join(' / '):''));}
