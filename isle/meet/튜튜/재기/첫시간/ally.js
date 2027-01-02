const s=require('/home/user/work/sim');const fix=process.argv[2]==='fix';const P=fix?require('./fix').patch:null;const I=s.load('/home/user/isle_24/isle',{patch:P?P.bind(null,null):null});const r=x=>x.toFixed(3);
const out={n:0,tradeGain:0,allyGain:0,same:0,after:{},afterT:{},msg:{},panel:{}};
for(const [seed,y] of [[11,-3500],[11,-500],[777,-2000],[643865,800]]){s.start(I,{seed,size:'small',player:0});s.run(I,{until:y});while(I.S.clock.mode==='gap'||I.S.clock.hold)s.run(I,{until:y+1e4,max:1});const save=I.World.save();const nb=I.S.nations[0].nb.filter(i=>I.S.nations[i].alive).slice(0,3);
 for(const x of nb){const at=(...st)=>{I.World.load(save);const S=I.S,R=I.People.rel(S,0,x);R.state='peace';delete R.tr;R.like=40;for(const q of st)I.People.api.setState(S,0,x,q);return S;};
  const inc=S=>I.World.income(S,0);const p=inc(at()),t=inc(at('trade')),a=inc(at('ally')),ta=inc(at('trade','ally'));out.n++;out.tradeGain+=t/p-1;out.allyGain+=a/p-1;if(Math.abs(a-t)<1e-9&&Math.abs(ta-t)<1e-9)out.same++;
  const brk=(...st)=>{const S=at(...st);const pn=I.Pacts.of(S,x);const k=JSON.stringify(pn.on.map(q=>q.t));out.panel[k]=(out.panel[k]||0)+1;const z=I.People.order('break',x);return [I.People.rel(S,0,x).state,z.msg];};
  const b1=brk('ally')[0],b2=brk('trade','ally')[0];out.after[b1]=(out.after[b1]||0)+1;out.afterT[b2]=(out.afterT[b2]||0)+1;const S=at('ally');const z=I.People.canOrder('trade',x),z2=I.People.order('trade',x);out.msg[JSON.stringify(z2)]=1;out.st=I.People.rel(S,0,x).state;}}
out.tradeGain/=out.n;out.allyGain/=out.n;console.log(process.argv[2],JSON.stringify(out,null,0));
