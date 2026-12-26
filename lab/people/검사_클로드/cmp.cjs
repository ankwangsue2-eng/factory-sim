const fs=require('fs');process.chdir('/tmp/p6x/lab/gpt/people6')
const js=['body','attention','rig','shader','render','nav','motion','sim','people','room'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')
const L=new Function(js+'\nreturn {buildNav,simulation,inside,U}')()
const D=JSON.parse(fs.readFileSync('data/layoutPeople.json')),P=JSON.parse(fs.readFileSync('data/places.json'))
const deck=JSON.parse(fs.readFileSync('/tmp/deck.json'))
const mk=fs.readFileSync('/tmp/fz_r87/lab/gpt/a26/packs/market.js','utf8').split('\n')
const a=mk.findIndex(l=>l.startsWith('function closeFronts26')),b=mk.findIndex((l,i)=>i>a&&l.startsWith('}'))
new Function('D',mk.slice(a,b+1).join('\n')+'\ncloseFronts26(D)')(deck)
const gx=x=>x+260,gz=y=>18-y
const skip=new Set('queue walk xwalk arrow acc turn drain hang board shopsign wcsign exitsign guide sign ramp grab'.split(' '))
const n={...D.B1,items:[],chairs:[],cores:[]}
for(const w of deck.walls)for(const ring of w[0]&&typeof w[0][0][0]==='number'?w:w.flat())for(let i=0;i<ring.length;i++){
 const p=ring[i],q=ring[(i+1)%ring.length],l=Math.hypot(p[0]-q[0],p[1]-q[1]);if(l<.02)continue
 const x=gx(p[0]),z=gz(p[1]),X=gx(q[0]),Z=gz(q[1]);n.items.push(['wall',(x+X)/2,(z+Z)/2,l,.03,Math.atan2(z-Z,X-x),2.4,'w'])}
let chairs=0
for(const o of deck.objs){if(skip.has(o.kind))continue
 const [x,y,u,v,w,d]=o.basis;const ang=Math.atan2(u,-v);
 if(o.kind==='chair'){chairs++;n.chairs.push([gx(x),gz(y),ang,o.id]);continue}
 n.items.push([o.kind,gx(x),gz(y),w,d,ang,o.h,o.id])}
for(const g of deck.glass)for(const s of [g[0]]){const [p,q]=s;n.items.push(['glass',gx((p[0]+q[0])/2),gz((p[1]+q[1])/2),Math.hypot(p[0]-q[0],p[1]-q[1]),.05,Math.atan2(gz(p[1])-gz(q[1]),gx(q[0])-gx(p[0])),2.4,'g'])}
for(const c of deck.core)if(c[1]&&c[1].length>2)n.cores.push(c[1].map(p=>[gx(p[0]),gz(p[1])]))
const mode=process.argv[2]||'south';if(mode==='all')n.limits=[262,-62,338,30]
const old=L.buildNav(D.B1,'B1'),t=Date.now(),nw=L.buildNav(n,'B1');console.log('build ms',Date.now()-t)
let both=0,oo=0,nn=0;const [x0,z0,x1,z1]=D.B1.limits
for(let i=0;i<old.mask.length;i++){const x=261+(i%282)*.28,z=-63+Math.floor(i/282)*.28;if(z<z0)continue;const a=old.mask[i],b=nw.mask[i];if(a&&b)both++;else if(a)oo++;else if(b)nn++}
console.log({oldN:old.N,newN:nw.N,both,oldOnly:oo,newOnly:nn,regions:nw.regions})
const p=P.floors.B1,test=(name,arr)=>{let f=0,ch=[];for(const q of arr){if(!q)continue;const ok=nw.free(q[0],q[1],.25)&&nw.nearest(q[0],q[1],1.25)>=0;if(!ok){f++;if(ch.length<4)ch.push(q.slice(0,2))}}console.log(name,arr.length,'blocked',f,JSON.stringify(ch))}
test('walk',p.walk);test('pairs',p.pairs.flat());test('portal',p.portals.flatMap(o=>[o.out,o.into]));test('returns',p.returns)
for(const c of p.counters){test('counter '+c.title,[c.staff,c.chef,c.home,c.pickup,...c.queue,...c.wait].filter(Boolean))}
// chairs match
const nc=n.chairs.filter(c=>c[1]>-16.2&&c[0]>262&&c[0]<338&&c[1]<30);const di=D.B1.chairs.map(c=>Math.min(...nc.map(q=>Math.hypot(q[0]-c[0],q[1]-c[1])))).sort((a,b)=>a-b)
console.log('chairs old',D.B1.chairs.length,'new same area',nc.length,'nearest dist median/90/max',di[di.length>>1],di[Math.floor(di.length*.9)],di.at(-1),'>0.2m',di.filter(v=>v>.2).length)
const ot=D.B1.items.filter(i=>i[0]==='table'),nt=n.items.filter(i=>i[0]==='table');const dt=ot.map(c=>[Math.min(...nt.map(q=>Math.hypot(q[1]-c[1],q[2]-c[2]))),c]).sort((a,b)=>a[0]-b[0]);console.log('tables',ot.length,dt[dt.length>>1][0],dt.filter(v=>v[0]>.2).length,dt.slice(-4).map(v=>[v[0].toFixed(2),v[1][1],v[1][2]]))
for(const s of D.B1.items.filter(i=>i[0]==='service')){const q=n.items.filter(i=>['count','counterw','case'].includes(i[0])).map(q=>[Math.hypot(q[1]-s[1],q[2]-s[2]),q]).sort((a,b)=>a[0]-b[0])[0];console.log('service',s[7],s.slice(1,5),'->',q[0].toFixed(2),q[1].slice(0,5))}
for(const k of ['station','kiosk','escv'])console.log(k,n.items.filter(i=>i[0]===k).map(i=>i.slice(1,5).map(v=>+v.toFixed(2))),D.B1.items.filter(i=>({station:['return','water'],kiosk:['kiosk'],escv:['escal']})[k].includes(i[0])).map(i=>i.slice(1,5)))
// path walls test: old-route on new
if(process.argv[3]){fs.writeFileSync('/tmp/cmp6/new.json',JSON.stringify(n))}
const byk={};for(let i=0;i<old.mask.length;i++){if(!old.mask[i]||nw.mask[i])continue;const x=261+(i%282)*.28,z=-63+Math.floor(i/282)*.28;let k='none';for(const o of nw.objects){const A=x-o.x,B=z-o.y,l=Math.abs(o.c*A-o.s*B)-o.u,t=Math.abs(o.s*A+o.c*B)-o.v;if(l<.28&&t<.28){k=o.type;break}}byk[k]=(byk[k]||0)+1}
console.log('oldOnly by',byk)
