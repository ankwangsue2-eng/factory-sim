const fs=require('fs');process.chdir('/tmp/p6x/lab/gpt/people6')
const js=['body','attention','rig','shader','render','nav','motion','sim','people','room'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')
const L=new Function(js+'\nreturn {buildNav,simulation,STEP}')()
const D=JSON.parse(fs.readFileSync('data/layoutPeople.json')),P=JSON.parse(fs.readFileSync('data/places.json'))
const n=JSON.parse(fs.readFileSync('/tmp/cmp6/new.json'));const old=D.B1
const cnt=+process.argv[2],secs=+process.argv[3],useNew=process.argv[4]!=='old'
if(useNew){
 n.items=n.items.filter(i=>i[0]!=='gate') // 직원 막이문은 직원이 여는 것으로 봄
 const p=P.floors.B1
 n.chairs=n.chairs.filter(c=>c[1]>-16.2&&c[1]<30&&c[0]>262&&c[0]<338)
 const nav=L.buildNav({...n},'B1')
 let lost=0;p.seats=p.seats.filter(s=>{const o=old.chairs[s[3]];let b=-1,bd=.1;n.chairs.forEach((c,i)=>{const d=Math.hypot(c[0]-o[0],c[1]-o[1]);if(d<bd){bd=d;b=i}});if(b<0){lost++;return false}s[3]=b;if(nav.nearest(s[0],s[1],1.25,b)<0){lost++;return false}return true})
 const ok=q=>nav.free(q[0],q[1],.25)&&nav.nearest(q[0],q[1],1.25)>=0
 const w0=p.walk.length;p.walk=p.walk.filter(ok);p.pairs=p.pairs.filter(q=>q.every(ok))
 console.log('seats lost',lost,'walk',w0,p.walk.length,'pairs',p.pairs.length,'N',nav.N)
 for(const c of p.counters){for(const k of ['staff','chef','home','pickup'])if(c[k]&&!ok(c[k])){console.log('bad',c.title,k,c[k])}
   for(const k of ['queue','wait'])c[k]=c[k].filter(q=>ok(q)||console.log('drop',c.title,k,q.slice(0,2)))}
 D.B1=n;n.shops=old.shops
}
const t=Date.now();const s=L.simulation(D,P,cnt,+process.argv[5],true);console.log('init ms',Date.now()-t,'B1',s.frames.B1.total)
const nav=s.frames.B1.nav;let vis=0,vbad=0,vdeep=0
const ex={}
for(let i=0;i<secs*30;i++){globalThis.mx=Math.max(globalThis.mx||0,s.frames.B1.total);s.advance(1/30,'B1',true);if(i%15===0)for(const a of s.active)if(a.f===s.frames.B1){vis++;const ch=a.chair>=0?a.chair:a.pull4?a.pull4.index:-1;if(!nav.free(a.rx,a.ry,.20,ch)){vbad++;ex[a.state]=(ex[a.state]||0)+1}if(!nav.free(a.rx,a.ry,.05,ch))vdeep++}}
const r=s.report();console.log({sec:secs,ms:Date.now()-t,done:r.done,wall:r.wall,swept:r.swept,touch:r.touch,jump:r.jump,lock30s:r.invalid,replans:r.replans,peakWait:r.peakWait,vis,vbad20:vbad,vbad05:vdeep,ex})
console.log('MAX',mx)
