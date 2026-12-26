#!/usr/bin/env node
// 차 사이 실제 틈과 길에서 선 시간·까닭: V=1 node tools/cars26/wait_gap.cjs [분=20] [시작값=11] [층=B2] (칸 안에서 시동 걸고 기다린 것은 뺌)
const fs=require('fs'),zlib=require('zlib'),{performance}=require('perf_hooks')
const un=f=>zlib.gunzipSync(fs.readFileSync('packs/cars26/'+f)),b=un('base.bin'),head=JSON.parse(b.subarray(4,4+b.readUInt32LE(0))),drive=JSON.parse(un('drive.bin'))
const code=fs.readFileSync(process.env.CJ||'packs/cars26.js','utf8'),brain=code.slice(code.indexOf('function brain(){'),code.indexOf('let worker=null'))
const [,,MIN='30',SEED='11',FL='B3']=process.argv,fi=['B2','B3','B4','B5'].indexOf(FL),out=[]
let h;{const g=globalThis;g.postMessage=m=>out.push(m);new Function(brain.replace("onmessage=({data:m})=>{","globalThis.SS=()=>S;onmessage=({data:m})=>{")+';brain()')();h=g.onmessage}
const cat=c=>{const t=[[],[],[],[]];c.paints.forEach((p,k)=>{const h=parseInt(p[2].slice(1),16),q=[h>>16,h>>8&255,h&255],v=Math.max(...q),d=v-Math.min(...q);t[d>24&&!(v>225&&d<34)?3:v>218?0:v<92?2:1].push(k)});return t}   // cars26.js 의 색 갈래와 같게(같은 시작값이면 화면과 같은 하루)
const tb=new Function(code.slice(code.indexOf('const KIND='),code.indexOf('let head=null'))+';return {KIND,SHARE}')()
h({data:{init:{...tb,src:drive.src,data:drive.data,seed:+SEED,fi,fill:.6,rate:+(process.env.RATE||330),warm:330,sync:1,warmMs:1e9,types:head.cars.map(c=>({key:c.key,size:c.size,rz:c.rz,radius:c.radius,cat:cat(c)}))}}})
const F=drive.data.floors[FL],NF=20
const box=(x,z,a,l,w)=>({x,z,s:Math.sin(a),c:Math.cos(a),l,w})
function sat(a,b){let m=1e9;for(const [p,q]of [[a,b],[b,a]]){const dx=q.x-p.x,dz=q.z-p.z,cs=Math.abs(p.s*q.s+p.c*q.c),sn=Math.abs(p.s*q.c-p.c*q.s);m=Math.min(m,p.l+q.l*cs+q.w*sn-Math.abs(dx*p.s+dz*p.c),p.w+q.l*sn+q.w*cs-Math.abs(dx*p.c-dz*p.s));if(m<=0)return m}return m}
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
  for(let j=i+1;j<L.length;j++){const q=L[j];if(seen&&!a.busy&&!q.busy)continue;if(Math.abs(a.y-q.y)>1.8||Math.abs(a.x-q.x)>6||Math.abs(a.z-q.z)>6)continue;const d=sat(a,q);if(-d<minGap){minGap=-d;who=a.name+' '+a.st.id+(a.busy?'(움직임)':'')+' / '+q.name+' '+q.st.id+(q.busy?'(움직임)':'')};if(d>0)note('차끼리',a.id+'/'+q.id,`${t}${a.name}·${q.name} ${d.toFixed(2)} m ${a.st.id}/${q.st.id}`)}}
 for(const a of flat){if(seen&&!a.busy)continue
  const P=[];for(const u of [-1,-.5,0,.5,1])for(const v of [-1,0,1])P.push([a.x+a.s*a.l*u+a.c*a.w*v,a.z+a.c*a.l*u-a.s*a.w*v])
  for(const o of solid)if(a.x+3>o.x0&&a.x-3<o.x1&&a.z+3>o.z0&&a.z-3<o.z1&&P.some(q=>inP(o.p,...q))){note('벽',a.id,t+a.name+' '+a.st.id+` (${a.x.toFixed(1)},${a.z.toFixed(1)})`);break}
  for(const [n,o]of posts)if(Math.abs(a.x-o.x)<5&&Math.abs(a.z-o.z)<5){const d=sat(a,o);if(d>.004)note('기둥충전기',a.id,t+a.name+' '+n+' '+a.st.id+' '+d.toFixed(3))}
  if(!a.busy){const s=a.st,q=P.map(([x,z])=>[Math.abs((x-s.x)*s.fx+(z-s.z)*s.fz)-s.d/2,Math.abs((x-s.x)*s.sx+(z-s.z)*s.sz)-s.w/2]),e=Math.max(...q.flat());if(e>.02)note('칸밖',a.id,a.name+' '+s.id+' '+e.toFixed(2)+' m')}}
 seen=1}



const see=(x,z,y=0)=>{const u=(x-306.9)*.913+(z+45.9)*.408,v=((x-306.9)*-.408+(z+45.9)*.913)*.745-y*.667;return Math.abs(u)<10.2&&v>-19.5&&v<18.5}
function look(){const S=SS(),n={맡김:0,들어오는중:0,기사가몲:0,돌려줌:0,나감:0,움직임:0,손님:0,손님층:0,기사:0,기사밖:0};
 for(const c of S._.cars){if(!c.valet&&c.state!=='in'&&c.state!=='out')continue;if(Math.abs(c.y-S.floors[0].y)>.1||!see(c.x,c.z))continue;const s=c.state,m=c.v>.05;if(m)n.움직임++;if(!c.valet)continue;if(s==='in')n.들어오는중++;else if(s==='settle'||s==='unload'||s==='bay')n.맡김++;else if(s==='move')n.기사가몲++;else if(s==='ready'||s==='start')n.돌려줌++;else if(s==='out')n.나감++}
 for(const p of S._.peds)if(p.f===S.floors[0]&&!p.inside){const staff=p.role!=='손님',v=see(p.x,p.z,.9);if(staff){if(v){n.기사++;if(p.z<-38.5)n.기사밖++}}else{n.손님층++;if(v)n.손님++}}
 return n}
const WRONG=new Map();function way(){const S=SS();for(const c of S._.cars){if(!c.path||!['in','out','move'].includes(c.state)||!(c.gear>0)||c.v<.7)continue;const f=S.floors.find(f=>Math.abs(f.y-c.y)<.05);if(!f||c.stall.f!==f)continue;const P=c.path;if(c.i<(P.marks.floor??P.marks.lane??0)||c.i>(P.marks.man??P.marks.ramp??1e9))continue;const hx=Math.sin(c.yaw),hz=Math.cos(c.yaw);for(const l of f.lines){const d=hx*l.ux+hz*l.uz,a=(c.x-l.x)*l.ux+(c.z-l.z)*l.uz,q=Math.abs((c.x-l.x)*l.uz-(c.z-l.z)*l.ux);if(d<-.9&&a>0&&a<l.L&&q<1.4){WRONG.set(c.id,c.state+' '+c.x.toFixed(0)+','+c.z.toFixed(0));break}}}}
const row=n=>Object.entries(n).map(([k,v])=>k+v).join(' ')
if(process.env.VIA)h({data:{fi:0}})

// 가까운 틈: 차 쌍마다 가장 가까웠던 거리(실제 차 크기) + 길에서 선 까닭
const ROOT={},S=SS(),G=new Map(),W=new Map();
function pts(a){const r=[];for(const u of [-1,1])for(const v of [-1,1])r.push([a.x+a.s*a.l*u+a.c*a.w*v,a.z+a.c*a.l*u-a.s*a.w*v]);return r}
function dist(a,b){if(sat(a,b)>0)return 0;let m=9;for(const [p,q]of [[a,b],[b,a]])for(const [x,z]of pts(q)){const dx=x-p.x,dz=z-p.z;m=Math.min(m,Math.hypot(Math.max(0,Math.abs(dx*p.s+dz*p.c)-p.l),Math.max(0,Math.abs(dx*p.c-dz*p.s)-p.w)))}return m}
const N=+MIN*240;for(let i=0;i<N;i++){h({data:{step:.25}});const m=out.pop();out.length=0;const L=[];for(let k=0;k<m.cars.length;k+=NF){const A=m.cars.subarray(k,k+NF),c=head.cars[A[1]];if(Math.abs(A[4])<.05||Math.abs(A[4]-F.y)<.05)L.push({id:A[0],n:c.name,busy:A[16],v:A[18],st:F.stalls[A[17]]?.id,...box(A[3],A[5],A[6],c.size[2]/2,c.size[0]/2)})}
 for(const a of L)if(a.busy&&Math.abs(a.v)>.03)for(const b of L)if(a!==b&&Math.abs(a.x-b.x)<7&&Math.abs(a.z-b.z)<7){const d=dist(a,b),k=Math.min(a.id,b.id)+'/'+Math.max(a.id,b.id);if(d<.6&&(!G.has(k)||G.get(k)[0]>d))G.set(k,[d,`${a.n} ${a.st} ↔ ${b.n} ${b.st}${b.busy?'(움)':''} x${a.x.toFixed(1)} z${a.z.toFixed(1)} v${a.v.toFixed(1)}`])}
 for(const c of S._.cars){if(!c.path||!['in','out','move'].includes(c.state))continue;const o=W.get(c.id)??{cur:0,max:0,t:''};if(c.v<.05&&!(c.hold>.31)&&!(c.s<.5&&c.state!=='in')){o.cur+=.25;const y=c.by>0&&S._.slots[c.by];o.by??={};const k=c.soft&&c.hold>0?'칸기다림':(c.why||'-')+(y?`:${y.state}-${y.stall.id}${y.v<.05?'(섬)':''}`:'');o.by[k]=(o.by[k]||0)+.25;if(o.cur===10){let r=c,n=0;const seen=new Set();while(r.by>0&&['car','wait'].includes(r.why)&&S._.slots[r.by]&&!seen.has(r)&&n++<20){seen.add(r);const q=S._.slots[r.by];if(q.v>.05&&q.state!==r.state&&n>0){r=q;break}r=q}const zz=r.path?.zones?.[r.path.zi],k=`${r.valet?'발렛':r.stall.f.key} ${r.state} v${r.v>.05?'감':'섬'} ${seen.has(r)?'서로 물림':r.soft&&r.hold>0?'칸기다림':r.v<.05?r.why:''} ${zz?.why||''} (${Math.round(r.x/12)*12},${Math.round(r.z/12)*12},${r.y.toFixed(0)})`;ROOT[k]=(ROOT[k]||0)+1}
  if(!S.floors.some(f=>Math.abs(f.y-c.y)<.05))o.ramp=Math.max(o.ramp||0,o.cur);if(o.cur>o.max){o.max=o.cur;o.t=`${S.time.toFixed(0)}초 ${c.valet?'발렛':c.stall.f.key} ${c.state} ${c.stall.id} (${c.x.toFixed(0)},${c.z.toFixed(0)},${c.y.toFixed(1)}) ${JSON.stringify(o.by)}`}}else if(c.v>=.05){o.cur=0;o.by={}}W.set(c.id,o)}}
const g=[...G.values()].sort((a,b)=>a[0]-b[0]);console.log(SEED,'틈 20cm 미만 쌍',g.filter(q=>q[0]<.2).length,'/',g.length);if(process.env.V)for(const q of g.slice(0,14))console.log('  ',q[0].toFixed(3),q[1]);
const w=[...W.values()].sort((a,b)=>b.max-a.max);console.log('가장 오래 섬',w.slice(0,5).map(o=>o.max.toFixed(0)).join(' '),'· 30초 넘음',w.filter(o=>o.max>30).length,'/',w.length,'· 20초 넘게 선 시간 합',w.reduce((s,o)=>s+Math.max(0,o.max-20),0).toFixed(0),'· 램프에서',Math.max(0,...w.map(o=>o.ramp||0)).toFixed(0));if(process.env.V)for(const o of w.slice(0,9))console.log('  ',o.max.toFixed(0),o.t);if(process.env.V)console.log(Object.entries(ROOT).sort((a,b)=>b[1]-a[1]).slice(0,16).map(([k,v])=>'  맨앞 '+v+' '+k).join('\n'));process.exit()