#!/usr/bin/env node
// drive.mjs 로 drive.bin 을 새로 뽑은 뒤 한 번 돌림(두 번 돌려도 같음)
//  1) 넣고 빼는 길 가운데 옆·맞은편 칸에 세운 차와 20 cm 안으로 붙는 길을 지움  2) 지하 3층 나가는 줄 합류 구간을 실제로 겹치는 데만으로 줄임  3) 코 맞댄 칸의 긴 차 사이도 22 cm
//  node tools/cars26/way_gap.cjs [--보기]
const fs=require('fs'),zlib=require('zlib'),F='packs/cars26/drive.bin',MIN=.22
const d=JSON.parse(zlib.gunzipSync(fs.readFileSync(F)));for(const [n,a,b]of [
 ['합류',"idxAt(P,P.S[P.marks.ramp]+(f.fi===1?10:0)),idxAt(P,P.S[P.marks.ramp]+len+GAP+.5)","idxAt(P,P.S[P.marks.ramp]+(f.fi===1?15:0)),idxAt(P,P.S[P.marks.ramp]+(f.fi===1?28:len+GAP+.5))"],
 ['코 맞댄 칸',"max(.12,st.d-k.l-.12):st.gapF ","max(.12,st.d-k.l-.12):min(st.gapF,max(.01,st.d-k.l-.11)) "],
 ['대는 빠르기',"ramp:8/3.6,park:3/3.6,","ramp:8/3.6,park:3.5/3.6,valet:4.4/3.6,"],
 ['기사가 대는 빠르기',"// 발렛 직원이 모는 길: 칸에서 칸으로(지하 2층 안에서만)","// 발렛 직원이 모는 길: 칸에서 칸으로(지하 2층 안에서만). 기사는 손에 익어 시속 4.4 km"],
 // 여정(Cars26.trips)이 정해 준 봉투 수·승강기로 돌아오게. 안 정해 주면 예전 그대로
 ['돌아올 때 봉투1',"  const bagged=random()<.8\n","  const bagged=car.give?car.give.some(Boolean):random()<.8\n"],
 ['돌아올 때 봉투2',"e=evs[floor(random()*min(2,evs.length))]||f.ev[0]","e=f.ev.find(q=>q.n===car.evBack)||evs[floor(random()*min(2,evs.length))]||f.ev[0]"],
 ['돌아올 때 봉투3',"p.bag=i===0&&bagged||random()<.25&&bagged;const todo","p.bag=car.give?(i===0&&bagged||!!car.give[i]):i===0&&bagged||random()<.25&&bagged;const todo"],
 ['돌아올 때 봉투4',"e=evs[floor(random()*min(2,evs.length))],bagged=random()<.8","e=f.ev.find(q=>q.n===car.evBack)||evs[floor(random()*min(2,evs.length))],bagged=car.give?car.give.some(Boolean):random()<.8"],
 ['돌아올 때 봉투5',"s.by=p;p.bag=i===0&&bagged||random()<.25&&bagged","s.by=p;p.bag=car.give?(i===0&&bagged||!!car.give[i]):i===0&&bagged||random()<.25&&bagged"],
 ['정산 줄',"if(free.length<need||m.q.length>5)return false","if(free.length<need||m.q.length>2)return false"],   // 기계 앞 줄이 뒤 의자에 닿지 않게
 ['붙은 갈림길',"const l=Z.at(-1);if(l&&z.a<=l.b+1)","const l=Z.at(-1);if(l&&l.why==='갈림길'&&z.why==='갈림길'&&z.a<=l.b+1&&z.a>l.a+20&&P.S[l.b]-P.S[z.a]<(P.JOIN??1.7))l.b=z.a-2;if(l&&z.a<=l.b+1)"]])   // 두 갈림길이 살짝(1.7 m) 겹친다고 35 m를 통째로 잡지 않게 · 긴 차 둘이 코를 맞댄 칸: 11 cm 씩 남게
 if(d.src.includes(a))d.src=d.src.replace(a,()=>b);else if(!d.src.includes(b))throw Error(n+' 줄을 못 찾음')
{const i=d.src.indexOf(' function pathMove('),j=d.src.indexOf('P.list=best.list',i);if(i<0||j<0)throw Error('pathMove 를 못 찾음');d.src=d.src.slice(0,i)+d.src.slice(i,j).replaceAll('v:SPEED.park','v:SPEED.valet')+d.src.slice(j)}
const PK=new Function(d.src+'\nreturn PARKING')(),RAD=Math.PI/180
const box=(x,z,yaw,k)=>{const s=Math.sin(yaw),c=Math.cos(yaw),m=k.l/2-k.ro;return{x:x+s*m,z:z+c*m,s,c,l:k.l/2,w:k.w/2}}
const pts=a=>[-1,1].flatMap(u=>[-1,1].map(v=>[a.x+a.s*a.l*u+a.c*a.w*v,a.z+a.c*a.l*u-a.s*a.w*v]))
const hit=(p,x,z)=>{const dx=x-p.x,dz=z-p.z;return Math.hypot(Math.max(0,Math.abs(dx*p.s+dz*p.c)-p.l),Math.max(0,Math.abs(dx*p.c-dz*p.s)-p.w))}
const gap=(a,b)=>{let m=9;for(const [x,z]of a.p)m=Math.min(m,hit(b,x,z));for(const [x,z]of b.p)m=Math.min(m,hit(a,x,z));return m}
const G=new Map();let all=0,cut=0
for(const key of PK.FLOORS){const f=d.data.floors[key],S=f.stalls.map(s=>({...s,gapF:.12,bay:s.t==='승차'}))
 // 칸마다 설 수 있는 가장 큰 차(앞으로·뒤로)
 // (길이 없는 큰 차도 처음부터 세워 둔 차로는 있을 수 있어서, 경차·승하차 칸 말고는 가장 큰 차로 봄)
 const still=S.map(s=>{const K=s.t==='경차'?0:s.bay?Math.max(...s.way.map(w=>w[0])):5;return [0,1].map(m=>{const b=box(...PK.stallPose(s,K,m,s.lat),PK.KINDS[K]);b.p=pts(b);return b})})
 let n=0,t=0
 S.forEach((s,i)=>{const near=S.map((o,j)=>j).filter(j=>j!==i&&Math.hypot(S[j].x-s.x,S[j].z-s.z)<15)
  f.stalls[i].way=s.way.filter(w=>{t++;const k=PK.KINDS[w[0]],c=PK.manoeuvre(s,w[0],w[1],{t:w[3]*RAD,a:w[4],r:w[5],lat:s.lat},f.lines[w[2]]);if(!c){n++;return false}
   let g=9;for(let q=0;q<c.n;q++){const b=box(c.X[q],c.Z[q],c.H[q]+(c.back?Math.PI:0),k);b.p=pts(b);for(const j of near)for(const o of still[j])if(Math.abs(o.x-b.x)<6&&Math.abs(o.z-b.z)<6)g=Math.min(g,gap(b,o))}
   G.set(w,g);if(g<MIN)n++;return g>=MIN})
  // 다 지워지는 칸은 가장 넉넉한 길만 남김
  if(s.way.length&&!f.stalls[i].way.length){const g=Math.max(...s.way.map(w=>G.get(w)??9));console.log('  좁은 칸',key,s.id,s.t||'','가장 넉넉한 틈',g.toFixed(3));f.stalls[i].way=s.way.filter(w=>(G.get(w)??9)>=g-.01)}})
 all+=t;cut+=n;console.log(key,'길',t,'지움',n)}
if(!process.argv.includes('--보기')){const z=zlib.gzipSync(JSON.stringify(d),{level:9});fs.writeFileSync(F,z);console.log('지움',cut,'/',all,'· drive.bin',(z.length/1024).toFixed(0)+' KB')}
