#!/usr/bin/env node
// 차 겹침 검사: 화면에 나가는 자리 그대로(packs/cars26.js 의 일꾼) 실제 차 크기로 다시 잼
//  node tools/cars26/check.cjs [분=30] [시작값=1226] [층=B3]
const fs=require('fs'),zlib=require('zlib'),{performance}=require('perf_hooks')
const un=f=>zlib.gunzipSync(fs.readFileSync('packs/cars26/'+f)),b=un('base.bin'),head=JSON.parse(b.subarray(4,4+b.readUInt32LE(0))),drive=JSON.parse(un('drive.bin'))
const code=fs.readFileSync('packs/cars26.js','utf8'),brain=code.slice(code.indexOf('function brain(){'),code.indexOf('let worker=null'))
const [,,MIN='30',SEED='11',FL='B3']=process.argv,fi=['B2','B3','B4','B5'].indexOf(FL),out=[]
let h;{const g=globalThis;g.postMessage=m=>out.push(m);new Function(brain+';brain()')();h=g.onmessage}
const cat=c=>{const t=[[],[],[],[]];c.paints.forEach((p,k)=>{const h=parseInt(p[2].slice(1),16),q=[h>>16,h>>8&255,h&255],v=Math.max(...q),d=v-Math.min(...q);t[d>24&&!(v>225&&d<34)?3:v>218?0:v<92?2:1].push(k)});return t}   // cars26.js 의 색 갈래와 같게(같은 시작값이면 화면과 같은 하루)
const tb=new Function(code.slice(code.indexOf('const KIND='),code.indexOf('let head=null'))+';return {KIND,SHARE}')()
h({data:{init:{...tb,src:drive.src,data:drive.data,seed:+SEED,fi,fill:.6,rate:+(process.env.RATE||330),warm:330,sync:1,warmMs:1e9,types:head.cars.map(c=>({key:c.key,size:c.size,rz:c.rz,radius:c.radius,cat:cat(c)}))}}})
const F=drive.data.floors[FL],NF=20
const box=(x,z,a,l,w)=>({x,z,s:Math.sin(a),c:Math.cos(a),l,w})
function sat(a,b){let m=1e9;for(const [p,q]of [[a,b],[b,a]]){const dx=q.x-p.x,dz=q.z-p.z,cs=Math.abs(p.s*q.s+p.c*q.c),sn=Math.abs(p.s*q.c-p.c*q.s);m=Math.min(m,p.l+q.l*cs+q.w*sn-Math.abs(dx*p.s+dz*p.c),p.w+q.l*sn+q.w*cs-Math.abs(dx*p.c-dz*p.s));if(m<=0)return m}return m}
// 두 차 사이 실제 거리(겹치면 0). sat 은 처음 갈라지는 쪽에서 멈추므로 틈을 재는 데 쓰면 안 됨(예전 '2 mm'가 그 탓)
const pts=a=>[-1,1].flatMap(u=>[-1,1].map(v=>[a.x+a.s*a.l*u+a.c*a.w*v,a.z+a.c*a.l*u-a.s*a.w*v]))
function dist(a,b){if(sat(a,b)>0)return 0;let m=1e9;for(const [p,q]of [[a,b],[b,a]])for(const [x,z]of pts(q)){const dx=x-p.x,dz=z-p.z;m=Math.min(m,Math.hypot(Math.max(0,Math.abs(dx*p.s+dz*p.c)-p.l),Math.max(0,Math.abs(dx*p.c-dz*p.s)-p.w)))}return m}
const inP=(p,x,z)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const u=p[i],v=p[j];if((u[1]>z)!==(v[1]>z)&&x<(v[0]-u[0])*(z-u[1])/(v[1]-u[1])+u[0])r=!r}return r}
// 막힌 것: 방·코어·섬 + 기둥 + 전기차 충전기와 보호 기둥 둘
const solid=F.solid.map(p=>({p,x0:Math.min(...p.map(a=>a[0])),x1:Math.max(...p.map(a=>a[0])),z0:Math.min(...p.map(a=>a[1])),z1:Math.max(...p.map(a=>a[1]))}))
const posts=F.cols.map(o=>['기둥',box((o[0]+o[2])/2,(o[1]+o[3])/2,0,(o[3]-o[1])/2,(o[2]-o[0])/2)])
for(const s of F.stalls)if(s.t==='전기차'){const X=q=>[s.x-s.fx*(s.d/2-q),s.z-s.fz*(s.d/2-q)],a=Math.atan2(s.fx,s.fz),[x,z]=X(.2);posts.push(['충전기',box(x,z,a,.14,.2)]);for(const g of [-.5,.5]){const [u,v]=X(.42);posts.push(['충전기 보호 기둥',box(u+s.sx*g,v+s.sz*g,a,.055,.055)])}}
const bad={차끼리:new Map(),벽:new Map(),기둥충전기:new Map(),칸밖:new Map()},note=(k,id,t)=>{if(!bad[k].has(id))bad[k].set(id,t)}
let who='',minGap=9,max=0,moved=new Set(),seen=0,types=new Set(),jump=0;const gos=[],folk=[],ramp=[],prev=new Map()
function test(m){const L=[],now=new Set();for(let i=0;i<m.cars.length;i+=NF)now.add(m.cars[i]);for(const k of prev.keys())if(!now.has(k))prev.delete(k);for(let i=0;i<m.cars.length;i+=NF){const A=m.cars.subarray(i,i+NF),c=head.cars[A[1]];L.push({id:A[0],key:c.key,name:c.name,y:A[4],busy:A[16],v:A[18],st:F.stalls[A[17]],...box(A[3],A[5],A[6],c.size[2]/2,c.size[0]/2)});types.add(c.key)
   const p=prev.get(A[0]);if(p&&Math.hypot(p[0]-A[3],p[1]-A[5])>2.9*.25+.05)jump++;prev.set(A[0],[A[3],A[5]])}
 max=Math.max(max,L.length);{const g=L.filter(c=>c.busy&&Math.abs(c.v)>.05&&Math.abs(c.y)<.05).length;gos.push(g);folk.push(m.people.length/13);ramp.push(L.filter(c=>c.busy&&Math.abs(c.v)>.05).length)}const flat=L.filter(c=>Math.abs(c.y)<.05),t=m.time.toFixed(0)+'초 '
 for(let i=0;i<L.length;i++){const a=L[i];if(a.busy&&a.v)moved.add(a.id)
  for(let j=i+1;j<L.length;j++){const q=L[j];if(seen&&!a.busy&&!q.busy)continue;if(Math.abs(a.y-q.y)>1.8||Math.abs(a.x-q.x)>6||Math.abs(a.z-q.z)>6)continue;const d=sat(a,q),e=dist(a,q);if((a.busy&&a.v||q.busy&&q.v)&&e<minGap){minGap=e;who=a.name+' '+a.st.id+(a.busy?'(움직임)':'')+' / '+q.name+' '+q.st.id+(q.busy?'(움직임)':'')};if(d>0)note('차끼리',a.id+'/'+q.id,`${t}${a.name}·${q.name} ${d.toFixed(2)} m ${a.st.id}/${q.st.id}`)}}
 for(const a of flat){if(seen&&!a.busy)continue
  const P=[];for(const u of [-1,-.5,0,.5,1])for(const v of [-1,0,1])P.push([a.x+a.s*a.l*u+a.c*a.w*v,a.z+a.c*a.l*u-a.s*a.w*v])
  for(const o of solid)if(a.x+3>o.x0&&a.x-3<o.x1&&a.z+3>o.z0&&a.z-3<o.z1&&P.some(q=>inP(o.p,...q))){note('벽',a.id,t+a.name+' '+a.st.id+` (${a.x.toFixed(1)},${a.z.toFixed(1)})`);break}
  for(const [n,o]of posts)if(Math.abs(a.x-o.x)<5&&Math.abs(a.z-o.z)<5){const d=sat(a,o);if(d>.004)note('기둥충전기',a.id,t+a.name+' '+n+' '+a.st.id+' '+d.toFixed(3))}
  if(!a.busy){const s=a.st,q=P.map(([x,z])=>[Math.abs((x-s.x)*s.fx+(z-s.z)*s.fz)-s.d/2,Math.abs((x-s.x)*s.sx+(z-s.z)*s.sz)-s.w/2]),e=Math.max(...q.flat());if(e>.02)note('칸밖',a.id,a.name+' '+s.id+' '+e.toFixed(2)+' m')}}
 seen=1}
const first=out.find(m=>m.cars);test(first);console.log('처음',first.cars.length/NF,'대 / 칸',F.stalls.length,'· 채움',(first.occ.reduce((a,b)=>a+b,0)/F.stalls.length*100).toFixed(0)+'%');out.length=0
const T=performance.now();let slow=0;for(let i=0;i<MIN*240;i++){const a=performance.now();h({data:{step:.25}});slow=Math.max(slow,performance.now()-a);test(out.pop())}
out.length=0;h({data:{stat:1}});const st=out.pop().say;console.log('차가 길에서 가장 오래 기다림',st.maxWait.toFixed(0)+'초','· 30초 넘은 것',JSON.stringify(st.waits),'· 사람이 막힌 시간',st.longPed.toFixed(0)+'초 · 들어옴',st.in,'· 나감',st.out)
for(const k in bad)console.log(k,bad[k].size,[...bad[k].values()].slice(0,8).join(' | '))
const gos0=gos.slice(0,240),folk0=folk.slice(0,240);gos.sort((a,b)=>a-b);console.log('한 번에 움직이는 차(층 바닥): 보통',gos[gos.length>>1],'· 많을 때',gos[Math.floor(gos.length*.95)],'· 평균',(gos.reduce((a,b)=>a+b,0)/gos.length).toFixed(1));const av=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1),q=(a,f)=>a.sort((x,y)=>x-y)[Math.floor(a.length*f)];console.log('들어간 첫 1분: 움직이는 차',av(gos0),'사람',av(folk0));console.log('램프까지 평균',av(ramp),'· 적을 때(5%)',q(gos,.05),'· 걷는 사람 평균',av(folk),'적을 때',q(folk,.05),'많을 때',q(folk,.95))
console.log('움직인 차',moved.size,'· 가장 많이',max,'대 · 가장 가까운 틈',minGap.toFixed(3),'m('+who+') · 순간이동',jump,'· 차종',types.size,'· 계산',((performance.now()-T)/(MIN*60)).toFixed(1),'ms/초 · 가장 긴 한 걸음',slow.toFixed(0),'ms')
process.exit(Object.values(bad).some(m=>m.size)||jump?1:0)
