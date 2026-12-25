#!/usr/bin/env node
/* 위아래로 이어지는 것 검사(광수 12/25 "안이랑 바깥이랑 오차 없이"): node tools/vertical_check.js [-v] [--표]
   지하 5층~17층·옥상까지 계단·승강기·에스컬레이터·샤프트·기둥이 층마다 같은 자리에서 이어지는지 자료와 그리는 함수 그대로 잰다(브라우저 없음).
   목표 = 1 cm 넘는 어긋남 0. 도면을 바꿔야만 맞는 것은 아래 EXC 에 까닭과 함께 적고 '예외'로 센다 — 늘리지 말 것.
   다른 폴더: R=/tmp/wt_X node tools/vertical_check.js   · 끝값 1 = 예외에 없는 어긋남이 있음 */
const fs=require('fs'),vm=require('vm'),path=require('path')
const R=(process.env.R||path.join(__dirname,'..'))+'/lab/gpt/a26/',V=process.argv.includes('-v'),TABLE=process.argv.includes('--표')||V
const c={console,Math,performance};c.window=c.self=c.globalThis=c;vm.createContext(c)
vm.runInContext('var module,exports,define;'+fs.readFileSync(R+'B5/src/three.js','utf8'),c)
{let s=fs.readFileSync(R+'packs/plaza.js','utf8');s=s.slice(s.indexOf('\nfunction lifts18('));s=s.slice(0,s.indexOf('\nwindow.Show18='));vm.runInContext(s+'\n;window.lifts18=lifts18',c)}
const html=fs.readFileSync(R+'index.html','utf8'),at=html.indexOf(";(()=>{'use strict'\nconst LEVELS=")
vm.runInContext(html.slice(at,html.indexOf('})()',html.indexOf('window.Stair1910={',at))+4),c)
vm.runInContext('window.sectionFloors12=[];window.DEPT_FLOORS={}',c)
for(let f=1;f<=17;f++)vm.runInContext(fs.readFileSync(R+`packs/floor-${f}F.js`,'utf8').split('\n')[0],c)
for(const b of ['B2','B3','B4','B5'])vm.runInContext(fs.readFileSync(R+'packs/'+b+'.js','utf8').split('\n').find(l=>l.startsWith('(window.DEPT_FLOORS')),c)
const deck=JSON.parse(fs.readFileSync(R+'packs/market.js','utf8').split('\n').find(l=>l.startsWith('const deck={"key"')).slice(11).replace(/;.*$/,''))
const commons=fs.readFileSync(R+'packs/commons.js','utf8'),building=fs.readFileSync(R+'packs/building.js','utf8')
const S=c.Stair1910,lifts18=c.lifts18,floors=c.sectionFloors12,base=c.DEPT_FLOORS
// 지하 경사로는 화면과 똑같이 parking.js rampFit26(땅 쪽을 마당 높이에 맞춤)을 거친 자료로 잰다
{const src=fs.readFileSync(R+'packs/parking.js','utf8'),i=src.indexOf('window.rampFit26=function'),j=src.indexOf('\nwindow.rampFit26(window.DEPT_FLOORS)');if(i>0&&j>i){vm.runInContext(src.slice(i,j),c);c.rampFit26(base)}}
const LV=S.levels,H=S.heights,TOL=.01,cm=v=>(v*100).toFixed(1)+' cm'
const bbL=pts=>{const x=pts.map(p=>260+p[0]),z=pts.map(p=>18-p[1]);return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]}   // 층 자료(x 동, y 북) → 세계(X, Z)
const bbW=p=>{const q=p.flat(3),x=[],z=[];for(let i=0;i<q.length;i+=2){x.push(q[i]);z.push(q[i+1])}return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]}
const dif=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i]))),f2=a=>a.map(v=>+v.toFixed(3)).join(' ')
// 예외: [종류, 이름 정규식, 층 정규식, 까닭]. 여기 적힌 것만 '예외'로 세고 나머지는 불합격.
const EXC=[
 ['승강기','^[WE]1\\.고객 EV [12]$','B1→1F','지하(B5~B1) 칸이 위층보다 남북으로 1.7~2.6 m 어긋남 — 지하 로비 벽·문을 옮겨야 해서 광수 결정 전'],
 ['머리 위','^(S|SE)$','.*','남쪽 두 계단실은 길이 5.8 m라 4.5 m 층을 4번 꺾어 오름 → 같은 줄 위 계단 밑까지 2.01 m(첫 단 줄이 0.48 m 어긋난 지하 2층은 1.69 m). 2.1 m로 하려면 계단실을 1 m 늘리거나 첫 단 줄을 층마다 달리해야 함(광수 결정)'],
 ['머리 위','영화관|카페','.*','7단 4줄 계단(광수 12/25 00:51 모양 통일) — 같은 줄 위 계단 밑까지 2.01 m'],
 ['계단 끊김','^외곽S[EW]$','B1','지하 주차장 바깥 계단 2곳이 땅 위로 오르는데 마당에 나오는 출구가 없음(남동 = 주차 칸 줄, 남서 = 들어가는 차로 옆). 출구를 만들려면 마당 주차 칸을 바꿔야 해서 광수 결정'],
 ['기둥','^\\(328\\.50, (16|25)\\.70\\)$','^B[2-5]$','지하 주차장 칸 뒤 줄(X 328.5)에 선 기둥 2개는 위 건물 9 m 줄(X 327.9)에서 0.6 m — 위층 줄에 그대로 세우면 주차 칸 안으로 0.9 m 들어가 칸을 못 씀(광수 12/25 18:15 찻길 기둥 정리). 맞추려면 칸 줄을 0.6 m 옮겨야 해서 광수 결정'],
 ['첫 단 줄','^(S|SE)$','B2','지하 2층에서 위(2.37)·아래(1.895) 첫 단 줄 0.48 m — landing_check 예외와 같은 것'],
]
const rows=[],sum={}
function add(kind,name,level,what,gap){
 const ex=EXC.find(e=>e[0]===kind&&new RegExp(e[1]).test(name)&&new RegExp(e[2]).test(level))
 rows.push({kind,name,level,what,gap,ex:ex?ex[3]:''});const s=sum[kind]??={n:0,bad:0,ex:0};if(ex)s.ex++;else s.bad++
}
const seen=(kind,n=1)=>{(sum[kind]??={n:0,bad:0,ex:0}).n+=n}
const table={}   // 층 → 종류 → [본 수, 어긋난 수, 가장 큰 어긋남]
const cell=(level,kind,gap=0)=>{const t=(table[level]??={})[kind]??=[0,0,0];t[0]++;if(gap>TOL){t[1]++;t[2]=Math.max(t[2],gap)}}

// ── 1. 층 자료에서 위아래로 이어지는 칸(코어) 모으기: 세계 좌표 네모 ──
const CORE={}   // 종류|이름 → {층: 네모}
const norm=s=>s.replace(/S서/,'S').replace(/S동/,'SE').replace(/\s+/g,' ').trim()
const put=(k,name,level,box,n=4)=>{(CORE[k+'|'+norm(name)]??={})[level]={box,n}}
for(let f=1;f<=17;f++)for(const [k,id,n,pts] of floors[f-1].cores)if(/^(stair|ev|shaft|esc)$/.test(k))put(k,id+'.'+n,f+'F',bbL(pts),pts.length)
for(const [k,p,n] of deck.core)if(/^(stair|ev|shaft|esc)$/.test(k))put(k,'B1:'+n,'B1',bbL(p),p.length)
for(const b of ['B2','B3','B4','B5'])for(const g of base[b].cores)for(const q of g.parts)if(/^(stair|ev|shaft|esc)$/.test(q.k))put(q.k,g.id+'.'+q.n,b,bbW(q.p))

// ── 2. 승강기: 그리는 자료(lifts18.survey)의 칸이 서는 층마다 같은가, 층 도면의 칸과 같은가, 문이 칸 벽 위에 있는가 ──
const LIFT={}
for(const level of LV.slice(0,22))for(const s of lifts18.survey(level).shafts){
 (LIFT[s.id]??={})[level]=s
}
const coreOf=(id,level)=>{   // 승강기 이름 → 그 층 도면의 칸
 if(/^EV-/.test(id))return undefined
 const [g,n]=id.split('.'),F=level
 if(F==='16F'&&/화물/.test(n))return LIFT[id][F]?.bay||null   // 16층 도면은 둥근 벽까지 넓힌 '샤프트' 칸으로 적음
 if(/^\d/.test(F)){const hit=floors[parseInt(F)-1].cores.filter(q=>q[0]==='ev'&&q[1]===(g==='S'?(n.endsWith('2')?'SE':'S'):g)&&(q[2]===n||g==='S'&&q[2]==='고객 EV 1'));return hit.length===1?bbL(hit[0][3]):null}
 if(F==='B1')return null   // 지하 1층 도면은 두 칸을 한 네모로 적음 → 아래에서 덮는지만 봄
 const grp=g==='S'?(n.endsWith('2')?'S동':'S'):g,part=base[F].cores.find(q=>q.id===grp)?.parts.find(q=>q.k==='ev'&&(q.n===n||g==='S'&&q.n==='고객 EV 1'||/고객 EV$/.test(n)&&q.n==='고객 EV 1'))
 return part?bbW(part.p):null
}
for(const id of Object.keys(LIFT).sort()){
 const lv=LV.filter(l=>LIFT[id][l]);let prev=null
 for(const l of lv){
  const s=LIFT[id][l];seen('승강기');let worst=0
  if(prev){const g=dif(LIFT[id][prev].bay,s.bay);worst=g;if(g>TOL)add('승강기',id,prev+'→'+l,`칸이 ${f2(LIFT[id][prev].bay)} → ${f2(s.bay)}`,g)}
  const core=coreOf(id,l)
  const room=s.pad?[Math.min(s.bay[0],s.pad[0]),Math.min(s.bay[1],s.pad[1]),Math.max(s.bay[2],s.pad[2]),Math.max(s.bay[3],s.pad[3])]:s.bay   // 칸 + 메운 곳 = 도면의 방
  if(core){const g=dif(core,room);worst=Math.max(worst,g);if(g>TOL)add('승강기 도면',id,l,`그린 칸 ${f2(s.bay)} ≠ 도면 칸 ${f2(core)}`,g)}
  else if(core===undefined){}
  else if(l==='B1'){const all=deck.core.filter(q=>q[0]==='ev').map(q=>bbL(q[1])),[a,b,d,e]=s.bay;if(!all.some(q=>a>=q[0]-TOL&&b>=q[1]-TOL&&d<=q[2]+TOL&&e<=q[3]+TOL))add('승강기 도면',id,l,`그린 칸 ${f2(s.bay)} 이 지하 1층 도면 승강기 칸 안에 없음`,1)}
  else if(s.faces.length)add('승강기 도면',id,l,'서는 층인데 도면에 칸이 없음',1)
  for(const d of s.faces){const [a,b,e,f]=s.bay,g=Math.abs((d.nx?Math.min(Math.abs(d.x-a),Math.abs(d.x-e)):Math.min(Math.abs(d.z-b),Math.abs(d.z-f)))-(d.r||0)),out=d.nx?(d.z-d.w/2<b-TOL||d.z+d.w/2>f+TOL):(d.x-d.w/2<a-TOL||d.x+d.w/2>e+TOL)
   if(g>.13||out){add('승강기 문',id,l,`문 (${d.x}, ${d.z}) 폭 ${d.w} 가 칸 벽에서 ${cm(g)}${out?' · 칸 폭 밖으로 나감':''}`,Math.max(g,out?1:0));worst=Math.max(worst,g>.13?g:0)}}
  cell(l,'승강기',worst);prev=l
 }
 // 도면에는 칸이 있는데 승강기가 안 그려지는 층
 const [g,n]=id.split('.')
 if(!/^EV-/.test(id))for(let f=1;f<=17;f++)if(!LIFT[id][f+'F']&&!LIFT[id][(f-1)+'F']&&coreOf(id,f+'F')&&!/화물/.test(n))add('승강기 도면',id,f+'F','도면에 칸은 있는데 승강기가 이 층까지 안 옴(위 끝)',1)
}

// ── 2-1. 지하 층 자료의 '다니는 층'(vl.fl, 지하 5층~1층 범위)이 실제로 그리는 승강기 칸이 있는 층과 같은가(12/25 F1: 화물 2·3호가 자료엔 1층까지, 그림은 지하 2층까지였음) ──
for(const b of ['B2','B3','B4','B5'])for(const v of base[b].vl||[]){if(v.k!=='ev'||!LIFT[v.id])continue;seen('다니는 층')
 const want=['B5','B4','B3','B2','B1','1F'].filter(l=>LIFT[v.id][l]).join(' '),got=(v.fl||[]).join(' ')
 if(want!==got)add('다니는 층',v.id,b,`층 자료 ${got} · 그리는 칸 ${want}`,1)}
// ── 3. 계단: 층마다 그리는 계획(Stair1910.plan)을 만들어 위층·아래층이 같은 계단을 같은 자리에 그리는지, 단 높이 합, 머리 위 ──
const ST={}   // 이름 → {층: 계획}
const keep=(id,level,P,title)=>{(ST[title||norm(id)]??={})[level]=P}
for(let f=1;f<=17;f++)for(const P of S.retail(f+'F',floors[f-1].cores))keep(P.id,f+'F',P)
for(const [k,p,n] of deck.core)if(k==='stair'&&!/영화관/.test(n)){const id=n.replace('계단','').replace(/[ .]/g,''),b=bbL(p);keep(id,'B1',S.plan({level:'B1',id,box:b,north:/^S/.test(id)}))}
for(const b of ['B2','B3','B4','B5'])for(const [id,,k,,bb] of base[b].park.schedule1910||base[b].schedule1910||[])if(k==='stair'){const key=id.split('.')[0];keep(key,b,S.plan({level:b,id:key,box:bb,north:key==='S'||key==='S동',below:b!=='B5',above:true}))}
for(const id of ['A','B'])keep(id,'RF',S.roofPlan(id))
const pts=(P,q)=>{const out=[];for(let n=0;n<q.flights;n++){const d=n%2?-1:1,ax=d*P.launch*P.center,a=q.first+(d<0?q.run:0),b=q.first+(d>0?q.run:0),y=P.Y+q.from+n*q.mid
  out.push([...P.point(a,ax),y],[...P.point(b,ax),y+q.mid])}
 out.push([...P.point(q.near,0),0],[...P.point(q.end,0),0],[...P.point(q.endTop,0),0]);return out}
for(const id of Object.keys(ST).sort()){
 const lv=LV.filter(l=>ST[id][l])
 for(const l of lv){
  const P=ST[id][l],i=LV.indexOf(l),up=ST[id][LV[i+1]];seen('계단');let worst=0
  for(const q of [P.up,P.down])if(q){const g=Math.abs(q.dy*q.steps*q.flights-q.rise);if(g>.001)add('단 높이',id,q.fromLevel+'→'+q.toLevel,`단 높이 합 ${(q.dy*q.steps*q.flights).toFixed(3)} ≠ 층 높이 ${q.rise}`,g)
   if(q.dy>.1801||q.going<.2599)add('단 크기',id,q.fromLevel+'→'+q.toLevel,`단 높이 ${q.dy.toFixed(3)} · 디딤 ${q.going.toFixed(3)}`,1)}
  if(P.up&&P.down){const g=Math.abs(P.up.first-P.down.first);if(g>.004){add('첫 단 줄',id,l,`위·아래 첫 단 줄 ${g.toFixed(2)} m 어긋남`,g);worst=g}}
  if(P.up){
   if(!up||!up.down)add('계단 끊김',id,l,`위로 오르는 계단이 있는데 ${LV[i+1]}에 받는 계단이 없음`,1)
   else{const a=pts(P,P.up),b=pts(up,up.down);let g=a.length===b.length?0:9
    for(let k=0;k<Math.min(a.length,b.length)-3;k++)g=Math.max(g,Math.hypot(a[k][0]-b[k][0],a[k][1]-b[k][1]),Math.abs(a[k][2]-b[k][2]))
    let e=0;for(let k=a.length-3;k<a.length;k++)e=Math.max(e,Math.hypot(a[k][0]-b[k][0],a[k][1]-b[k][1]))
    if(e>TOL)add('계단참 끝',id,l+'→'+LV[i+1],`같은 계단참의 끝이 아래층에서 그릴 때와 위층에서 그릴 때 ${cm(e)} 다름`,e)
    if(g>TOL){add('계단 이음',id,l+'→'+LV[i+1],`아래층에서 그린 계단과 위층에서 그린 계단이 ${cm(g)} 어긋남(단 ${P.up.flights}×${P.up.steps} / ${up.down.flights}×${up.down.steps})`,g);worst=Math.max(worst,g)}}
  }
  if(P.down&&!(ST[id][LV[i-1]]?.up))add('계단 끊김',id,l,`아래로 내려가는 계단이 있는데 ${LV[i-1]}에 받는 계단이 없음`,1)
  // 바닥 구멍이 계단실 네모 안에 있는가
  for(const h of P.holes){const [a,b,d,e]=P.box,g=Math.max(a-h[0],b-h[1],h[2]-d,h[3]-e);if(g>TOL&&!(l==='B1'&&g<1.01))add('계단 구멍',id,l,`바닥 구멍이 계단실 밖으로 ${cm(g)}`,g)}
  // 도면 칸과 계단 네모
  const core=Object.entries(CORE).find(([k,v])=>k.startsWith('stair|')&&v[l]&&dif(v[l].box,P.box)<.11)
  if(!core&&l!=='RF'&&l!=='B1')add('계단 도면',id,l,`그린 계단실 ${f2(P.box)} 과 같은 도면 칸이 없음`,1)
  cell(l,'계단',worst)
 }
 // 머리 위: 한 계단실의 모든 층 계단을 세계 높이로 쌓아, 밟는 면마다 바로 위 물체 밑까지
 const solid=[]
 for(const l of lv){const P=ST[id][l]
  // 아래층 바닥을 대신 보여 주는 통짜 판(두께 0.155, 아래층 바닥 높이)은 실제 물체가 아니라 뺌
  S.draw(P,{box(x,z,y,w,d,h,col){if(col==='#DCD3C4'&&h>.02&&!(P.down&&Math.abs(y+h-P.down.from)<.002&&Math.abs(h-.155)<.002))solid.push([x-w/2,z-d/2,x+w/2,z+d/2,P.Y+y,P.Y+y+h,l])},rod(){},overhead:f=>f()})
  if(P.down)solid.push([...P.rect(.105,-(P.width+.045),P.down.first,P.width+.045),P.Y-.2,P.Y,l])   // 문 앞 바닥판
 }
 let low=9,where=''
 const P0=ST[id][lv[0]],[x0,z0,x1,z1]=P0.box.map((v,i)=>v+(i<2?.2:-.2))
 for(let x=x0;x<=x1;x+=.1)for(let z=z0;z<=z1;z+=.1){
  const col=solid.filter(b=>x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]).sort((a,b)=>a[5]-b[5])
  for(let k=0;k<col.length-1;k++){const g=col[k+1][4]-col[k][5];if(col[k][2]-col[k][0]<.2||col[k][3]-col[k][1]<.2)continue;if(g>.5&&g<low){low=g;where=`${col[k][6]} 높이 ${(col[k][5]).toFixed(2)} (${x.toFixed(1)}, ${z.toFixed(1)})`}}
 }
 seen('머리 위');if(low<2.1-.005)add('머리 위',id,lv[0]+'~'+lv[lv.length-1],`밟는 면에서 위 계단 밑까지 가장 낮은 곳 ${low.toFixed(3)} m (${where})`,2.1-low)
 if(V)console.log('계단',id,lv[0]+'~'+lv[lv.length-1],'머리 위 최소',low.toFixed(3))
}
// 영화관·중정 계단, 서쪽 카페 계단(4~7층): 같은 그리기 함수의 다른 치수
for(const [k,name,legs] of [['cinema','영화관·중정 계단',[[10,8],[4.5,4],[4.5,4],[4.5,4]]],['west','서쪽 카페 계단',[[4.5,4],[4.5,4],[4.5,4]]]]){
 let y=k==='cinema'?7:17,low=9;const solid=[]
 for(const [rise,flights] of legs){const P=S.shaft({...S.wells[k],down:{rise,flights}});y+=rise
  S.draw(P,{box(x,z,yy,w,d,h,col){if(col==='#DCD3C4'&&h>.02&&!(Math.abs(yy+h-P.down.from)<.002&&Math.abs(h-.155)<.002))solid.push([x-w/2,z-d/2,x+w/2,z+d/2,y+yy,y+yy+h])},rod(){},overhead:f=>f()})
  const q=P.down;seen('계단');if(Math.abs(q.dy*q.steps*q.flights-rise)>.001)add('단 높이',name,String(y),`합 ${(q.dy*q.steps*q.flights).toFixed(3)} ≠ ${rise}`,1)}
 const [x0,z0,x1,z1]=S.wells[k].box.map((v,i)=>v+(i<2?.2:-.2))
 for(let x=x0;x<=x1;x+=.1)for(let z=z0;z<=z1;z+=.1){const col=solid.filter(b=>x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]).sort((a,b)=>a[5]-b[5])
  for(let j=0;j<col.length-1;j++){const g=col[j+1][4]-col[j][5];if(col[j][2]-col[j][0]<.2||col[j][3]-col[j][1]<.2)continue;if(g>.5&&g<low)low=g}}
 seen('머리 위');if(low<2.1-.005)add('머리 위',name,'4F~7F',`밟는 면에서 위 계단 밑까지 가장 낮은 곳 ${low.toFixed(3)} m`,2.1-low)
}

// ── 4. 에스컬레이터: 한 대를 아래층·위층에서 따로 그리므로 두 끝이 같은 자리인가, 바닥 구멍·도면 칸 안인가, 끊기는 층 ──
{const lanes={}   // 줄|아래층 → 아래층에서 본 끝점, 위층에서 본 끝점
 for(const level of LV.slice(0,22)){const {index,heights,flights}=lifts18.survey(level),b0=heights[index]
  for(const w of flights){const {id,x,z,L,end}=w,down=index>0,up=index<end,start=1.65,finish=L-.05
   const core=Object.entries(CORE).find(([k,v])=>k.startsWith('esc|')&&v[level]&&Math.abs((v[level].box[0]+v[level].box[2])/2-x)<.5)?.[1][level].box
   const hole=[x-1.856,z-L+.05,x+1.856,z-1.65];seen('에스컬레이터');let worst=0
   if(!core){add('에스컬 도면',id,level,'에스컬레이터를 그리는데 도면에 칸이 없음',1);worst=1}
   else{const g=Math.max(core[0]-hole[0],core[1]-hole[1],hole[2]-core[2],hole[3]-core[3]);if(g>TOL){add('에스컬 구멍',id,level,`바닥 구멍 ${f2(hole)} 이 도면 칸 ${f2(core)} 밖으로 ${cm(g)}`,g);worst=g}}
   for(let lane=0;lane<2;lane++){const v=(lane?-.867:.867)*(id==='ESC-W'?1:-1)
    for(const asc of [true,false]){if(asc?!up:!down)continue
     const dir=(lane?1:-1)*(asc?1:-1),u=dir>0?start:finish,rise=asc?heights[index+1]-b0:b0-heights[index-1],run=rise*Math.sqrt(3),flat=(finish-start-run)/2
     if(flat<.8){add('에스컬 발판',id,level,`타는 발판 길이 ${flat.toFixed(2)} m(0.8 m 미만)`,1)}
     const P=q=>[x+v,z-(u+dir*q),0],lo=asc?b0:b0-rise
     const ends=asc?[[...P(flat).slice(0,2),lo],[...P(flat+run).slice(0,2),lo+rise]]:[[...P(flat+run).slice(0,2),lo],[...P(flat).slice(0,2),lo+rise]]
     const key=id+'|'+lane+'|'+(asc?level:LV[index-1]);(lanes[key]??={})[asc?'아래':'위']=ends
    }}
   cell(level,'에스컬레이터',worst)
  }
  // 도면에 에스컬 칸이 있는데 안 그리는 층
  for(const [k,v] of Object.entries(CORE))if(k.startsWith('esc|')&&v[level]&&!flights.length&&lifts18.survey(LV[LV.indexOf(level)-1]).flights.length===0)add('에스컬 도면',k.split('|')[1],level,`도면에 에스컬레이터 칸 ${f2(v[level].box)} 이 있는데 이 층엔 에스컬레이터가 없음`,1)
 }
 for(const [key,e] of Object.entries(lanes)){const [id,lane,l]=key.split('|')
  if(!e['아래']||!e['위']){add('에스컬 이음',id,l,`${lane}번 줄: 한쪽 층에서만 그림`,1);continue}
  const g=Math.max(...e['아래'].map((p,i)=>Math.hypot(p[0]-e['위'][i][0],p[1]-e['위'][i][1],p[2]-e['위'][i][2])))
  if(g>TOL)add('에스컬 이음',id,l,`${lane}번 줄: 아래층·위층에서 그린 끝이 ${cm(g)} 어긋남`,g)
 }
}

// ── 5. 샤프트·그 밖의 칸: 층 도면 칸이 서는 층마다 같은 네모인가, 중간에 끊긴 층이 없는가 ──
for(const [key,by] of Object.entries(CORE)){
 const [k,name]=key.split('|');if(/외곽|B1:/.test(name)||k==='ev')continue
 const lv=LV.filter(l=>by[l]);let prev=null
 for(const l of lv){seen('도면 칸');let g=0
  if(prev&&by[l].n===4&&by[prev].n===4){g=dif(by[prev].box,by[l].box);if(g>TOL&&!(k==='esc'&&l==='12F'))add('도면 칸',name,prev+'→'+l,`${k} 칸이 ${f2(by[prev].box)} → ${f2(by[l].box)}`,g)}
  if(prev&&LV.indexOf(l)-LV.indexOf(prev)>1&&!(prev==='B2'&&l==='1F'))add('도면 칸',name,prev+'→'+l,`${k} 칸이 사이 층(${LV.slice(LV.indexOf(prev)+1,LV.indexOf(l)).join('·')})에서 빠짐`,1)
  if(k==='shaft')cell(l,'샤프트',g);prev=l}
}

// ── 6. 기둥: 위층 독립 기둥(commons.js posts)과 지하 주차장 기둥이 같은 9 m 줄 위인가, 위층 기둥 밑에 받치는 것이 있는가 ──
{const posts=JSON.parse(commons.match(/const posts=(\{.*?\})\n/)[1]),off=(v,o)=>{const r=((v-o)%9+9)%9;return Math.min(r,9-r)}
 for(const [l,list] of Object.entries(posts))for(const [x,z] of list){seen('기둥');const g=Math.max(off(x,273.9),off(z,-10.3));cell(l,'기둥',g);if(g>TOL)add('기둥',`(${x}, ${z})`,l,`9 m 기둥 줄에서 ${cm(g)} 벗어남`,g)}
 /* 지하 주차장 기둥(광수 12/25 18:15 "찻길에 기둥 싹 다 정리"): 9 m 줄 그대로가 아니라 벽·칸 뒤 줄로 옮긴 원본 표(levels/1910/cols26.json) 자리 — 층마다 그 표와 같은 자리인가.
    위 건물 밑(X 264~336, Z -60~30)에 선 지하 기둥은 위층 9 m 줄(273.9, -10.3)과도 맞아야 함. 찻길·파란 길 위인지는 tools/basement_lane_check.py 가 봄 */
 const cols26=JSON.parse(fs.readFileSync(R+'levels/1910/cols26.json','utf8')).master
 for(const b of ['B2','B3','B4','B5'])for(const p of base[b].park.cols){const [a,e,d,f]=bbW([p]),x=(a+d)/2,z=(e+f)/2;seen('기둥')
  const m=cols26.filter(q=>!(b in q.omit)).reduce((g,q)=>Math.min(g,Math.max(Math.abs(q.x-x),Math.abs(q.z-z))),9);cell(b,'기둥',m);if(m>TOL)add('기둥',`(${x.toFixed(2)}, ${z.toFixed(2)})`,b,`기둥 원본 표(cols26.json) 자리에서 ${cm(m)} 벗어남`,m)
  const under=x>264&&x<336&&z>-60&&z<30,g=Math.max(off(x,273.9),off(z,-10.3));if(under&&g>TOL)add('기둥',`(${x.toFixed(2)}, ${z.toFixed(2)})`,b,`위 건물 밑인데 위층 9 m 기둥 줄에서 ${cm(g)} 벗어남`,g)}
 // 층 사이: 어떤 층에 선 기둥 자리가 다른 층에서는 계단·승강기·에스컬 칸 한가운데면 그 기둥은 이어질 수 없음
 const all=new Map();for(const [l,list] of Object.entries(posts))for(const [x,z] of list)all.set(x+','+z,[x,z])
 for(const [x,z] of all.values())for(const [key,by] of Object.entries(CORE))for(const [l,{box}] of Object.entries(by)){
  if(/^\d/.test(l)&&x>box[0]+.3&&x<box[2]-.3&&z>box[1]+.3&&z<box[3]-.3&&!key.startsWith('shaft'))add('기둥',`(${x}, ${z})`,l,`기둥 줄이 ${key.split('|')[1]} 칸 한가운데를 지남`,1)}
}

// ── 7. 옥상(밖 모형 building.js): 계단실 탑·계단 구멍이 17층 계단 A·B 바로 위인가 ──
{const m=building.match(/PH=\[\{x:([\d.]+),y:([\d.]+),door:1\},\{x:([\d.]+),y:([\d.]+),door:-1\}\]/)
 if(!m)add('옥상','계단실 탑','RF','building.js 에서 계단실 탑 자리(PH)를 못 읽음',1)
 else for(const [id,x,y] of [['A',+m[1],+m[2]],['B',+m[3],+m[4]]]){
  seen('옥상');const P=ST[id]['17F'],R=ST[id]['RF'],[a,b,d,e]=P.box,X=260+x,hole=R.holes[0]
  const g1=dif(R.box,P.box);if(g1>TOL)add('옥상','계단 '+id,'17F→RF',`옥상 계단 네모 ${f2(R.box)} ≠ 17층 계단실 ${f2(P.box)}`,g1)
  // 탑의 동서 벽(±2.94) 안에 계단 구멍 폭이 들어가는가
  const g2=Math.max((X-2.94)-hole[0],hole[2]-(X+2.94));if(g2>TOL)add('옥상','계단실 탑 '+id,'RF',`계단 구멍이 탑 벽 밖으로 ${cm(g2)}`,g2)
  cell('RF','계단',Math.max(g1,Math.max(0,g2)))
 }
}

// ── 8. 옥상 배기통(굴뚝)은 맨 위층 설비 샤프트 바로 위인가 ──
{const m=building.match(/const STACK=\{x:([\d.]+),y:([\d.]+)\}/);seen('옥상')
 if(!m)add('옥상','배기통','RF','building.js 에서 배기통 자리(STACK)를 못 읽음',1)
 else{const X=260+ +m[1],Z=18- +m[2],r=.38,hit=Object.entries(CORE).find(([k,v])=>k.startsWith('shaft|')&&v['17F']&&X-r>=v['17F'].box[0]&&X+r<=v['17F'].box[2]&&Z-r>=v['17F'].box[1]&&Z+r<=v['17F'].box[3])
  if(!hit)add('옥상','배기통','RF',`배기통 (${m[1]}, ${m[2]}) 밑 17층에 샤프트가 없음`,1)
  else{const by=hit[1],miss=LV.slice(5,22).filter(l=>!by[l]);if(miss.length)add('옥상','배기통','RF',`배기통 밑 샤프트 ${hit[0].split('|')[1]} 가 ${miss.join('·')}에서 끊김`,1)}
  cell('RF','샤프트',hit?0:1)}
}
// ── 9. 지하 환기·급기 샤프트는 땅 위에 나오는 곳(환기 탑)이 있는가: building.js VENT26 에 방 이름으로 적힌 탑, 샤프트에서 25 m 안(땅속 덕트) ──
{const vents=[...building.matchAll(/VENT26\.push\(\[([-\d.]+),([-\d.]+),([-\d.]+),([-\d.]+),'([^']+)'\]/g)].map(m=>({b:m.slice(1,5).map(Number),n:m[5]}))
 const lanes=[...building.slice(building.indexOf('const LANES=['),building.indexOf('const STALLS=[]')).matchAll(/R\((WX0|EX1|[-\d.]+),(WX0|EX1|[-\d.]+),([-\d.]+),([-\d.]+)\)|\[(WX0|EX1|[-\d.]+),(WX0|EX1|[-\d.]+),([-\d.]+),([-\d.]+),'[xz]'/g)].map(m=>(m[1]?m.slice(1,5):m.slice(5,9)).map(v=>v==='WX0'?237.4:v==='EX1'?379.2:+v))
 for(const r of base.B2.rooms)if(/환기 샤프트|급기 샤프트/.test(r.n)){seen('환기');const b=bbW(r.p),v=vents.find(q=>q.n===r.n)
  if(!v){add('환기',r.n,'B2→땅',`지하 샤프트 ${f2(b)} 가 땅 위로 나오는 환기 탑이 없음`,1);continue}
  const d=Math.hypot(Math.max(0,v.b[0]-b[2],b[0]-v.b[2]),Math.max(0,v.b[1]-b[3],b[1]-v.b[3]))
  if(d>25)add('환기',r.n,'B2→땅',`환기 탑이 샤프트에서 ${d.toFixed(1)} m(25 m 넘음)`,d)
  const on=lanes.find(q=>v.b[0]<q[1]&&v.b[2]>q[0]&&v.b[1]<q[3]&&v.b[3]>q[2]);if(on)add('환기',r.n,'땅',`환기 탑 ${f2(v.b)} 이 차로·주차 칸 ${f2(on)} 위`,1)
  if(V)console.log('환기 탑',r.n,'샤프트에서',d.toFixed(1),'m')}
}
// ── 9-2. 1~4층 환기 샤프트(C-PS)는 4층 마당 쪽에 환기 출구가 있는가(commons.js VENT_CPS26, 샤프트에서 2 m 안) ──
{const m=commons.match(/VENT_CPS26=\{x:([\d.]+),y:([\d.]+)/),c=CORE['shaft|C-PS.환기 샤프트']?.['4F']?.box;seen('환기')
 if(!m||!c)add('환기','C-PS','4F','환기 샤프트 C-PS 의 4층 마당 환기 출구(VENT_CPS26)가 없음',1)
 else{const X=260+ +m[1],Z=18- +m[2],d=Math.hypot(Math.max(0,c[0]-X,X-c[2]),Math.max(0,c[1]-Z,Z-c[3]));if(d>2)add('환기','C-PS','4F',`환기 출구가 샤프트에서 ${d.toFixed(1)} m`,d)}
}
// ── 10. 지하 주차장 경사로(땅 ↔ 지하 2층)와 마당의 트인 경사로: 땅과 만나는 곳·굴 입구 깊이·트인 구간 전체 높이가 같은가,
//        기울기 17 % 안, 꺾이는 곳 완화(2 m에 3 %p 안), 덮인 곳 천장 2.3 m(위 판 0.3 m), 지하 1층 바닥 밑 2.3 m ──
{const num=k=>{const m=building.match(new RegExp('const '+k+'=R\\(([-\\d.]+),([-\\d.]+),([-\\d.]+),([-\\d.]+)\\),'+k.replace('HOLE','D')+'=([\\d.]+)'));return m&&m.slice(1).map(Number)}
 const inB1=(X,Z)=>{const x=X-260,y=18-Z;return deck.ground.some(pg=>{const r=pg[0];let cc=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[e,g]=r[j];if((b>y)!==(g>y)&&x<(e-a)*(y-b)/(g-b)+a)cc=!cc}return cc})}
 for(const [id,key,ax,mouth,top] of [['IN','IN_HOLE',0,1,0],['OUT','RAMP_HOLE',1,2,3]]){   // mouth·top = 네모 [x0,x1,z0,z1] 중 굴 입구 쪽·땅 쪽 값의 자리
  const h=num(key),r=base.B2.park.rampList.find(q=>q.id===id);seen('경사로')
  if(!h||!r){add('경사로',id,'땅','마당 경사로 네모나 지하 경사로 자료를 못 읽음',1);continue}
  const g=r.way==='down'?r.pts:[...r.pts].reverse(),L=Math.abs(h[mouth]-h[top]);let s=0,worst=0,steep=0,bend=0,low=9,b1=9,prev=null
  const dg=Math.abs(g[0][ax]-h[top])+Math.abs(g[0][2]);if(dg>TOL)add('경사로',id,'땅',`땅과 만나는 곳: 지하 자료 ${ax?'Z':'X'} ${g[0][ax]} 높이 ${g[0][2]} · 마당 ${h[top]} 높이 0`,dg)
  for(let i=1;i<g.length;i++){const d=Math.hypot(g[i][0]-g[i-1][0],g[i][1]-g[i-1][1]);s+=d;const sl=(g[i-1][2]-g[i][2])/d;steep=Math.max(steep,sl)
   if(prev!==null&&d>.5)bend=Math.max(bend,Math.abs(sl-prev)*2/Math.max(2,d));prev=sl
   const along=Math.abs(g[i][ax]-h[top])
   if(s<=L+.01&&Math.abs(along-s)<.02)worst=Math.max(worst,Math.abs(-g[i][2]-h[4]*s/L))   // 트인 구간: 마당의 곧은 경사와 같은 높이
   else if(s>L)low=Math.min(low,-g[i][2]-.3)                                              // 덮인 곳: 땅(위 판 0.3 m) 밑 높이
   if(inB1(g[i][0],g[i][1]))b1=Math.min(b1,-5.3-g[i][2])}
  if(worst>TOL)add('경사로',id,'트인 구간',`마당의 트인 경사로와 높이가 ${cm(worst)} 다름`,worst)
  if(steep>.17)add('경사로',id,'기울기',`가장 가파른 곳 ${(steep*100).toFixed(1)} %(17 % 넘음)`,1)
  if(bend>.03)add('경사로',id,'완화',`꺾이는 곳에서 2 m에 기울기가 ${(bend*100).toFixed(1)} %p 바뀜(3 %p 넘음)`,1)
  if(low<2.3)add('경사로',id,'천장',`덮인 곳 천장 높이 ${low.toFixed(2)} m(2.3 m 미만)`,1)
  if(b1<2.3)add('경사로',id,'지하 1층 밑',`지하 1층 바닥판 밑 높이 ${b1.toFixed(2)} m(2.3 m 미만)`,1)
  if(V)console.log('경사로',id,'트인 구간 어긋남',cm(worst),'가장 가파름',(steep*100).toFixed(1)+'%','꺾임',(bend*100).toFixed(1)+'%p/2m','덮인 곳 천장',low.toFixed(2),'지하1 밑',b1>8?'-':b1.toFixed(2))
 }
}

// ── 11. 다리(8~11층 아치 다리, 9층 중정 다리): 두 날개 바닥판과 틈 없이 닿는가, 다리 끝을 벽이 막지 않는가 ──
{const seg=(a,b,c,d)=>{const o=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]));return o(a,b,c)!==o(a,b,d)&&o(c,d,a)!==o(c,d,b)}
 const dist=(p,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*u+(p[1]-a[1])*v)/(u*u+v*v||1)));return Math.hypot(p[0]-a[0]-t*u,p[1]-a[1]-t*v)}
 const rings=x=>Array.isArray(x[0])&&typeof x[0][0]==='number'?[x]:x.flatMap(rings)
 for(let f=1;f<=17;f++){const d=floors[f-1];if(!d.bridges?.length||!d.plate)continue
  d.bridges.forEach((br,i)=>{seen('다리');const plates=d.plate.map(rings)
   // 다리 꼭짓점이 각 날개 바닥판 테두리에 닿거나 판 안에 있는가
   const pip=(r,[x,y])=>{let c=false;for(let k=0,j=r.length-1;k<r.length;j=k++){const [a,b]=r[k],[e,g]=r[j];if((b>y)!==(g>y)&&x<(e-a)*(y-b)/(g-b)+a)c=!c}return c}
   let worst=0
   plates.forEach((rs,pi)=>{const g=Math.min(...br.map(p=>rs.some(r=>pip(r,p))?0:Math.min(...rs.flatMap(r=>r.map((q,k)=>dist(p,q,r[(k+1)%r.length]))))));worst=Math.max(worst,g)
    if(g>TOL)add('다리',`${i?'중정 다리':'아치 다리'}`,f+'F',`다리와 ${pi?'서':'동'}쪽 바닥판 사이 ${cm(g)} 틈`,g)})
   // 다리 끝(날개와 만나는 선)을 가로지르는 벽
   const xs=br.map(p=>p[0]),ys=br.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys)
   for(const X of i?[32.5,47.5]:[x0,x1]){const A=[X,y0+.3],B=[X,Math.min(y1,i?28.5:y1)-.3]
    for(const e of d.edges){const cx=e[0]-260,cy=18-e[1],ux=Math.cos(e[2])*e[3]/2,uy=-Math.sin(e[2])*e[3]/2
     if(seg(A,B,[cx-ux,cy-uy],[cx+ux,cy+uy])){add('다리',`${i?'중정 다리':'아치 다리'}`,f+'F',`다리 끝(x ${X})을 벽(${e[5]} ${e[6]??''}, 길이 ${e[3].toFixed(2)})이 가로막음`,1);worst=1}}}
   cell(f+'F','다리',worst)})}
}

// ── 결과 ──
const bad=rows.filter(r=>!r.ex),ex=rows.filter(r=>r.ex)
if(TABLE){
 const kinds=['계단','승강기','에스컬레이터','샤프트','기둥','다리']
 console.log('층    '+kinds.map(k=>k.padEnd(12)).join(''))
 for(const l of [...LV].reverse()){const t=table[l];if(!t)continue
  console.log(l.padEnd(6)+kinds.map(k=>{const q=t[k];return (q?(q[1]?`${q[0]}개 중 ${q[1]} ✗ ${(q[2]*100).toFixed(0)}cm`:`${q[0]}개 0`):'-').padEnd(12)}).join(''))}
 console.log('(칸 = 본 개수와 그 층에서 1 cm 넘게 어긋난 수·가장 큰 값. 위층·아래층 사이 어긋남은 위쪽 층 줄에 적음)\n')
}
for(const r of bad)console.log(`X [${r.kind}] ${r.name} · ${r.level}: ${r.what}`)
const groups={};for(const r of ex)(groups[r.kind+'|'+r.ex]??=[]).push(r)
for(const [k,list] of Object.entries(groups)){console.log(`예외 [${k.split('|')[0]}] ${list.length}건 — ${k.split('|')[1]}`);if(V||TABLE)for(const r of list)console.log(`    ${r.name} · ${r.level}: ${r.what}`)}
console.log(Object.entries(sum).filter(([k,s])=>s.n).map(([k,s])=>`${k} ${s.n}`).join(' · '))
console.log(`위아래 이음: 1 cm 넘는 어긋남 ${bad.length}건 · 예외 ${ex.length}건(까닭 ${Object.keys(groups).length}가지)`)
process.exit(bad.length?1:0)
