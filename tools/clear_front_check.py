#!/usr/bin/env python3
"""타고 내리는 앞·문 앞이 비어 있는지 모든 층(지하 1층~17층)을 자료로 잽니다(광수 12/24 16:00 "안 가로막게").
쓰는 법: python3 tools/clear_front_check.py [a26 폴더] [층 ...] [--all]
  기준: 에스컬레이터 타고 내리는 앞 3 m(영화관 지하 줄은 양옆 1 m, 3·4관 줄 1층 끝은 양옆 2 m도), 승강기 문 앞 2.2 m, 계단·화장실·매장 문 앞 1.5 m(3 m 넘게 활짝 트인 가게 앞은 문으로 안 봄).
  O/X는 옮길 수 있는 작은 물건(의자·화분·탁자·쓰레기통·안내판)만. 매장 진열장·계산대 같은 붙박이는 --all 일 때 목록만 보여 줌.
  벽에 가려 다른 방에 있는 물건, 바닥 표시(높이 0), 매단 표지, 벽에 붙은 소화기·손잡이는 세지 않음.
  매장 입구(지하 1층~10층, 폭 1.2~3 m): 문 안쪽 2 m 안에 마네킹 받침·매대가 있어도 똑바로 들어가는 빈 길이 1.5 m 이상이어야 함(12/25). 넘으면 X, 끝 코드 1.
자료: packs/floor-NF.js 첫 줄(층 자료), floor-1F.js·market.js 의 deck, 승강기·에스컬 자리는 src/lift18.js 의 survey.
좌표는 도면 x,y (화면 x=260+x, z=18-y). 끝 코드 = 걸린 작은 물건이 있으면 1."""
import subprocess, sys, os, json
args = [a for a in sys.argv[1:] if a != '--all']
here = os.path.dirname(os.path.abspath(__file__))
root = args.pop(0) if args and os.path.isdir(args[0]) else os.path.join(here, '../lab/gpt/a26')
JS = r'''
const fs=require('fs'),[root,all,...only]=process.argv.slice(1),read=f=>fs.readFileSync(root+'/'+f,'utf8')
const src=read('src/lift18.js'),lifts18=Function('globalThis','T',src+';return lifts18')(globalThis,{})
const window={sectionFloors12:[]};new Function('window',read('packs/shops26.js'))(window)   // 곡선 매장 배치(12/26)
const NAMES=['B1',...Array.from({length:17},(_,i)=>i+1+'F')]
function deck(s){const i=s.indexOf('const deck={')+11;let n=0,q=false,j=i;for(;;j++){const c=s[j];if(q){if(c==='\\')j++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{')n++;else if(c==='}'&&!--n)break}return JSON.parse(s.slice(i,j+1))}
// 광수가 정한 도면이라 그대로 두는 것(까닭)
const OK={'17F#108':'프라이빗 룸 B 안 소파 — 미닫이문, 방이 3.2 m라 물릴 곳 없음'}
// 매장 입구 안쪽 검사에서 그대로 두는 것
const OKIN={'2F#114':'VIP 상담실 입구 가림벽 — 안이 바로 안 보이게 일부러 세운 벽','7F#368':'벽 붙박이 의자 앞 2인 탁자 — 모서리만 문에서 1.89 m, 옆 휠체어 탁자와의 틈 때문에 더 못 물림','7F#369':'위 탁자의 의자'}
const EPS=.06
const boxPoly=b=>[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]]
function shape(o){
 if(o.poly&&Array.isArray(o.poly[0])&&o.poly.length>2)return Array.isArray(o.poly[0][0])?o.poly[0]:o.poly
 if(o.box)return boxPoly(o.box)
 if(Number.isFinite(o.x)&&Number.isFinite(o.y)&&(o.w||o.d)){const a=o.a||0,w=(o.w||.4)/2,d=(o.d||.4)/2,c=Math.cos(a),s=Math.sin(a);return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[o.x+u*c-v*s,o.y+u*s+v*c])}
}
function clip(P,Q){ // 볼록 겹친 부분
 let out=P;const area=Q.reduce((s,a,i)=>{const b=Q[(i+1)%Q.length];return s+a[0]*b[1]-b[0]*a[1]},0),sg=Math.sign(area)
 for(let i=0;i<Q.length&&out.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],side=p=>sg*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])),nx=[]
  out.forEach((p,j)=>{const q=out[(j+1)%out.length],s=side(p),t=side(q);if(s>=0)nx.push(p);if(s*t<0){const k=s/(s-t);nx.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k])}});out=nx}
 return out
}
const cross=(a,b,c,d)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<-1e-9&&o(c,d,a)*o(c,d,b)<-1e-9}
const SMALL=/의자|소파|벤치|화분|탁자|테이블|쓰레기|수거|안내판|세움|스탠드|포스터 세움|유모차|키오스크|무인/,SK=/^(chair|bench\d?|cbench|bank|sofa\d?|plant|table(_r)?|ltable|recy|bin|kiosk|lounge|pram|stroller\d?|seat)$/
const SKIP=/^(sign|hang|hangsign|wcsign|shopsign|ext|fire|grab|panic|exitsign|guide|turn|park|queue|shutter|wicket|gate|sgate|swing|fframe|gpart|part|screen|hood|escv|stair|stairbox|curtain|rail|post|win|window|mat|mesh|meshdoor|toilet|stall|urinal|sink|basin|ramp|steps|seatc|cctv|R|X)$/
function level(k){
 const s=lifts18.survey(k),f=k==='B1'?0:parseInt(k),objs=[],doors=[],walls=[],parts=[]
 const put=(o,id)=>{const p=shape(o);if(!p)return;const h=o.h??1,lift=o['높이']??o.z??0;if(/^(part|gpart)$/.test(o.kind||'')&&h>=.5)parts.push({id,p,kind:o.kind,name:o.label||'칸막이'});if(h<.05||lift>1.9||SKIP.test(o.kind||''))return;objs.push({id,p,kind:o.kind||'',name:o.label||o.what||o.kind||'',room:o.room||''})}
 if(f<2){
  let D
  if(f===1){const t=read('packs/floor-1F.js');D=deck(t);const i=t.indexOf(" if(D.key==='1F'&&!D.eye1224"),j=t.indexOf(' const scene=new T.Group()',i);if(i>0)new Function('D','underground','with(Math){'+t.slice(i,j)+'\n}')(D,false);window.Shops26.apply('1F',D.objs)}
  else D=deck(read('packs/market.js'))
  D.objs.forEach((o,i)=>put(o,o.id??i))
  for(const w of [...D.walls,...D.glass]){const P=Array.isArray(w)?(Array.isArray(w[0]?.[0])?w[0]:w):w.poly||(w.a?[w.a,w.b]:0);if(P&&P.length>1&&Array.isArray(P[0]))P.forEach((a,i)=>walls.push([a,P[(i+1)%P.length]]))}
  for(const d of D.doors){if(!d.a||!d.b||d.typ==='ev')continue;const L=Math.hypot(d.b[0]-d.a[0],d.b[1]-d.a[1])||1;doors.push({x:d.x,y:d.y,w:L,n:[-(d.b[1]-d.a[1])/L,(d.b[0]-d.a[0])/L],name:d.label||d.typ,typ:d.typ})}
 }else{
  if(!window.sectionFloors12[f-1])new Function('window',read('packs/floor-'+k+'.js').split('\n')[0])(window)
  const d=window.sectionFloors12[f-1]
  if(!d.line26){d.line26=1;const t=read('packs/floor-'+k+'.js'),i=t.indexOf('for(const [i,x,y,a,w,d,h,poly]of ');if(i>0){const st=t.indexOf('[[',i+33);let n=0,j=st;for(;;j++){if(t[j]==='[')n++;else if(t[j]===']'&&!--n)break}const at=new Map(d['unit'+f].items);for(const [i,x,y,a,w,D,h,poly]of JSON.parse(t.slice(st,j+1))){const q=at.get(i);if(q)Object.assign(q,{x,y,a,w,d:D,h,poly})}}} // 벽 진열장 '한 줄' 표: 화면이 쓰는 자리
  if(!d.shops26){d.shops26=1;if(Array.isArray(d['unit'+f]?.items))window.Shops26.apply(k,d['unit'+f].items)}
  for(const key of ['unit'+f,'staff14','office26','vip17']){const U=d[key];if(!U)continue;for(const list of [U.items,U.objs])if(Array.isArray(list))list.forEach((v,i)=>Array.isArray(v)?put(v[1],v[0]):put(v,v.id??i))}
  if(f===16){const t=read('packs/floor-16F.js'),i=t.lastIndexOf('})({"walls":');if(i>0){let tail=t.slice(i+3),n=0,q=false,j=0;for(;;j++){const c=tail[j];if(q){if(c==='\\')j++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{')n++;else if(c==='}'&&!--n)break}const P=JSON.parse(tail.slice(0,j+1));for(const w of P.walls)if(w.a&&w.b)walls.push([w.a,w.b]);for(const v of Object.values(P))if(Array.isArray(v))v.forEach((o,i)=>o&&typeof o==='object'&&o.kind&&!/wall|glass/.test(o.kind)&&put(o,o.id??i))}}
  for(const [t,a,b,c,e]of d.lounge24||[]){if(/^(R|X|W)$/.test(t))continue;objs.push({id:'창가',p:boxPoly([a,b,c,e]),kind:'lounge',name:'창가 라운지 '+({C:'의자',S:'바의자',T:'탁자',WT:'탁자',K:'콘솔 바',B:'긴 의자',P:'화분',DT:'식탁',DC:'식탁의자'}[t]||t),room:'창가'})}
  for(const [x,z,a,L]of d.edges){const c=Math.cos(a)*L/2,e=-Math.sin(a)*L/2,X=x-260,Y=18-z;walls.push([[X-c,Y+e],[X+c,Y-e]])}
  for(const key of ['staff14','office26','vip17'])for(const w of d[key]?.walls||[])if(w.a&&w.b)walls.push([w.a,w.b])
  for(const [x,z,a,w,typ]of d.doors)if(typ!=='ev')doors.push({x:x-260,y:18-z,w,n:[Math.sin(a),-Math.cos(a)],name:({wc:'화장실·계단 문',fire:'방화문',stair:'계단 문'}[typ]||'문 '+typ),typ})
  // 층 자료의 문 이름을 가까운 것끼리 이어 줌
  const named=(d['unit'+f]?.doors||d['unit'+f]?.openings||d.staff14?.doors||[]).filter(q=>q.label)
  for(const q of doors){const m=named.find(v=>Math.hypot(v.x-q.x,v.y-q.y)<.35);if(m)q.name=m.label}
 }
 const gates=[]
 for(const e of s.flights)for(const [z,n]of [[-14.65,1],[-27.95,-1]])gates.push({kind:'에스컬',name:e.id+(n>0?' 남쪽 끝':' 북쪽 끝'),x:e.x-260,y:18-z,w:3.7,n:[0,-n],depth:3,sides:1})
 if(k==='1F')gates.push({kind:'에스컬',name:'영화관 지하로 내려가는 줄 타는 끝',x:42.2,y:9.6,w:5.1,n:[1,0],depth:3,back:2.4,sides:1},{kind:'에스컬',name:'영화관 지하에서 올라오는 줄 내리는 끝',x:29,y:9.6,w:5.1,n:[-1,0],depth:3,back:2.4,sides:1},{kind:'에스컬',name:'3·4관 줄 1층 끝(앞 3 m·양옆 2 m)',x:49.465,y:25.21,w:7.1,n:[0,1],depth:3,sides:1})
 if(k==='B1')gates.push({kind:'에스컬',name:'영화관 줄 동쪽 끝',x:42.54,y:9.6,w:5.1,n:[1,0],depth:3,back:2.4,sides:1},{kind:'에스컬',name:'영화관 줄 서쪽 끝',x:28.6,y:9.6,w:5.1,n:[-1,0],depth:3,back:2.4,sides:1})
 for(const q of s.shafts)for(const g of q.faces)gates.push({kind:'승강기',name:q.id,x:g.x-260,y:18-g.z,w:g.w,n:[g.nx,-g.nz],depth:2.2,sides:1})
 for(const q of doors)if(q.w<=3)gates.push({kind:'문',...q,depth:1.5,sides:2})
 const hits=[]
 for(const g of gates)for(const sgn of g.sides===2?[1,-1]:[1]){
  const n=[g.n[0]*sgn,g.n[1]*sgn],t=[-n[1],n[0]],h=g.w/2-EPS,at=(u,v)=>[g.x+t[0]*u+n[0]*v,g.y+t[1]*u+n[1]*v],R=[at(-h,.02-(g.back||0)),at(h,.02-(g.back||0)),at(h,g.depth-EPS),at(-h,g.depth-EPS)]
  for(const o of objs){
   const C=clip(o.p,R);if(C.length<3)continue
   let far=1e9;for(const p of C)far=Math.min(far,(p[0]-g.x)*n[0]+(p[1]-g.y)*n[1])
   const c=C.reduce((a,p)=>[a[0]+p[0]/C.length,a[1]+p[1]/C.length],[0,0]),u=(c[0]-g.x)*t[0]+(c[1]-g.y)*t[1],eye=at(Math.max(-h,Math.min(h,u)),.16)
   if(walls.some(([a,b])=>cross(eye,c,a,b)))continue
   const staff=g.kind==='문'&&(g.typ==='card'||g.typ==='staff'||/직원|창고|카드/.test(g.name)) // 직원 문은 기준(계단·화장실·매장) 밖 — 목록만
   const small=!staff&&!OK[k+'#'+o.id]&&(SK.test(o.kind)&&!/계산/.test(o.name)||SMALL.test(o.name)&&!/진열|장식장|계산|붙박이|수레/.test(o.name)||o.kind==='bank')
   hits.push({level:k,gate:g.kind,name:g.name,at:[+g.x.toFixed(2),+g.y.toFixed(2)],dir:n.map(v=>+v.toFixed(2)),need:g.depth,left:+far.toFixed(2),small,id:o.id,kind:o.kind,obj:o.name,room:o.room,c:[+(o.p.reduce((s,p)=>s+p[0],0)/o.p.length).toFixed(2),+(o.p.reduce((s,p)=>s+p[1],0)/o.p.length).toFixed(2)]})
  }
 }
 // 매장 입구(12/25 ChatGPT 검토): 문 바로 안쪽 2 m를 마네킹 받침·매대가 막지 않는지. 문 폭 안에서 똑바로 들어가는 빈 길의 폭을 잼
 const shops=[]
 if(k==='B1'||f>=1&&f<=10){
  const D=f<2?null:window.sectionFloors12[f-1],zone=f<2?null:(own=>{const i=(D.zoneIDs||[]).indexOf(own);return i<0?null:D.zones[i][2]})
  const pip=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
  const list=f<2?doors.filter(q=>/shop|open|wide|store|매장|입구/.test((q.typ||'')+q.name)&&!/화장실|비상|계단|창고|직원|방화/.test(q.name)&&q.w<=3):D.doors.filter(q=>/^(open|slide)$/.test(q[4])&&q[5]!=='core'&&q[3]>=1.2).map(([x,z,a,w,typ,own])=>({x:x-260,y:18-z,w,n:[Math.sin(a),-Math.cos(a)],name:own,own,typ}))
  for(const g of list)for(const sgn of [1,-1]){
   const n=[g.n[0]*sgn,g.n[1]*sgn],t=[-n[1],n[0]],h=g.w/2,at=(u,v)=>[g.x+t[0]*u+n[0]*v,g.y+t[1]*u+n[1]*v],P=zone&&zone(g.own),c=at(0,.7)
   if(P&&!(pip(...c,P[0])&&!P.slice(1).some(q=>pip(...c,q))))continue
   const R=[at(-h,.1),at(h,.1),at(h,2),at(-h,2)],cuts=[],what=[]
   for(const o of [...objs,...parts]){const C=clip(o.p,R);if(C.length<3||/주문·배식|감지 기둥/.test(o.name)||OKIN[k+'#'+o.id])continue   // 손님이 밖에서 주문하는 먹거리 칸은 입구가 아님
    const m=C.reduce((a,p)=>[a[0]+p[0]/C.length,a[1]+p[1]/C.length],[0,0]),um=Math.max(-h+.1,Math.min(h-.1,(m[0]-g.x)*t[0]+(m[1]-g.y)*t[1]))
    if(walls.some(([a,b])=>cross(at(um,.16),m,a,b)))continue
    const us=C.map(p=>(p[0]-g.x)*t[0]+(p[1]-g.y)*t[1]),lo=Math.min(...us),hi=Math.max(...us);if(hi-lo<.02)continue
    cuts.push([lo,hi]);what.push(`#${o.id} ${o.kind} ${o.name}`)}
   cuts.sort((a,b)=>a[0]-b[0]);let free=0,e=-h;for(const [a,b]of cuts){free=Math.max(free,a-e);e=Math.max(e,b)}free=Math.max(free,h-e)
   shops.push({name:g.name,at:[+g.x.toFixed(2),+g.y.toFixed(2)],n:n.map(v=>+v.toFixed(2)),w:+g.w.toFixed(2),free:+free.toFixed(2),need:Math.min(1.5,g.w-.05),what,side:!P})
  }
 }
 return {level:k,gates:gates.length,objs:objs.length,hits,shops}
}
console.log(JSON.stringify(NAMES.filter(k=>!only.length||only.includes(k)).map(level)))
'''
show_all = '--all' in sys.argv
p = subprocess.run(['node', '-e', JS, root, '1' if show_all else '0', *args], capture_output=True, text=True)
if p.returncode:
    sys.exit(p.stderr[-2000:])
bad = 0
for r in json.loads(p.stdout):
    small = [h for h in r['hits'] if h['small']]
    big = [h for h in r['hits'] if not h['small']]
    bad += len(small)
    print(f"{'X' if small else 'O'} {r['level']}: 본 자리 {r['gates']}곳, 물건 {r['objs']}개 — 작은 물건 {len(small)}, 붙박이·진열장 {len(big)}")
    for h in small + (big if show_all else []):
        print(f"   {'X' if h['small'] else '·'} [{h['gate']}] {h['name']} {h['at']} → {h['dir']} 앞 {h['left']} m(기준 {h['need']}) : #{h['id']} {h['kind']} {h['obj']} / {h['room']} {h['c']}")
narrow = 0
for r in json.loads(p.stdout):
    if not r['shops']: continue
    x = [q for q in r['shops'] if q['free'] < q['need'] - .005]
    narrow += len(x)
    print(f"{'X' if x else 'O'} {r['level']} 매장 입구 {len(r['shops'])}곳(안쪽 2 m, 똑바로 들어가는 길 1.5 m): 막힘 {len(x)}")
    for q in x: print(f"   X {q['name']} {q['at']} → {q['n']} 문 폭 {q['w']} 빈 길 {q['free']} m : {', '.join(q['what'])}")
print(f'입구 막힘 {narrow}곳')
sys.exit(1 if bad or narrow else 0)
