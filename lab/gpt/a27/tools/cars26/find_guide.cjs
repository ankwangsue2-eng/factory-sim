#!/usr/bin/env node
// 내 차 찾기(화면 짚기·기둥 보기·열쇠)와 유도 직원 손짓을 셈: V=1 node tools/cars26/find_guide.cjs [분=20] [시작값=11] B3
const fs=require('fs'),zlib=require('zlib'),{performance}=require('perf_hooks')
const un=f=>zlib.gunzipSync(fs.readFileSync('packs/cars26/'+f)),b=un('base.bin'),head=JSON.parse(b.subarray(4,4+b.readUInt32LE(0))),drive=JSON.parse(un('drive.bin'))
const code=fs.readFileSync('packs/cars26.js','utf8'),brain=code.slice(code.indexOf('function brain(){'),code.indexOf('let worker=null'))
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




// 내 차 찾기 순서(화면 짚기 → 기둥 보기 → 열쇠)와 유도 직원 손짓을 셈
if(process.env.FI)h({data:{fi:+process.env.FI}})
const S=SS(),C={},W={},D=[];let n=0;for(let i=0;i<+MIN*240;i++){h({data:{step:.25}});out.length=0;n++
 for(const c of S._.cars){if(c.valet||c.state!=='return'&&c.state!=='start'&&c.state!=='out')continue;const p=c.people[0],o=C[c.id]??={lost:0,ask:0,pillar:0,beep:0,done:0,t0:S.time};if(c.state==='return'){o.lost=+!!c.lost;o.ask=+!!c.ask;o.pillar=+!!c.pillar;if(c.beep&&!o.beep){o.beep=1;D.push(Math.hypot(p.x-c.x,p.z-c.z))}if(p.act===8&&!o.at8&&process.env.V)console.log('짚기',c.stall.f.key,c.stall.id,p.x.toFixed(1),p.z.toFixed(1),'초',S.time.toFixed(0),o.at8=1);if(p.act===9&&!o.at9&&process.env.V)console.log('기둥',c.stall.f.key,c.stall.id,p.x.toFixed(1),p.z.toFixed(1),'초',S.time.toFixed(0),o.at9=1)}else o.done=1}
 for(const p of S._.peds)if(p.role==='유도 직원'&&p.f){const w=W[p.id]??={k:p.f.key,x:p.hx.toFixed(1),z:p.hz.toFixed(1),n:0,pass:0,off:0};if(p.act===3){w.n++;if(!w.on)w.pass++}w.on=p.act===3;w.off=Math.max(w.off,Math.hypot(p.x-p.hx,p.z-p.hz))}}
const L=Object.values(C).filter(o=>o.done&&(o.beep||o.lost||o.ask)),all=Object.values(C).filter(o=>o.done),l=all.filter(o=>o.lost);console.log('차로 돌아온 손님',all.length,'· 열쇠 누름',all.filter(o=>o.beep).length,'· 찾는 손님',l.length,'(화면 짚기',l.filter(o=>o.ask).length,'기둥 보기',l.filter(o=>o.pillar).length,'열쇠',l.filter(o=>o.beep).length+')','누른 거리',D.length?(D.reduce((a,b)=>a+b)/D.length).toFixed(1)+' m':'')
{const o={};for(const f of S.floors)if(f.fi)o[f.key]='정산기 '+f.pay.length+' 기다리는 자리 '+f.spots.length;console.log(JSON.stringify(o),'사람이 가장 오래 막힘',S.stats.longPed.toFixed(0)+'초')}
for(const w of Object.values(W))console.log('유도',w.k,w.x,w.z,'손짓',(w.n/n*100).toFixed(0)+'%','차',w.pass,'대 · 밀려난 거리',w.off.toFixed(1));process.exit()