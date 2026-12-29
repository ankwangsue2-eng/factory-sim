#!/usr/bin/env node
/* 층 하나 명령: node tools/people_floor.cjs <층> [손님 수] [--make] [--minutes 10] [--seeds 3]
   게임이 실제로 쓰는 층 자료(packs/*.js)에서 사람 자리를 규칙으로 뽑고(걷는 격자·문·의자·계산대와 줄·구경 자리·에스컬레이터·승강기),
   화면 없이 게임 시간 10분을 시작값 3개로 돌려 벽·물건 뚫기, 겹침, 30초 갇힘, 길 안 닿는 자리를 재서 합격/불합격을 낸다.
   --family 를 붙이면 가족 일곱(&family=1)도 같이 걷게 해 봄.
   손으로 적는 자리 0. 못 뽑은 자리는 목록으로만 나온다.  --make 를 붙이고 합격이면 packs/people-<층>.js 를 새로 쓴다. */
const fs=require('fs'),path=require('path'),os=require('os'),vm=require('vm'),crypto=require('crypto'),{execFileSync}=require('child_process')
const ROOT=path.join(__dirname,'..'),A26=path.join(ROOT,'lab/gpt/a26'),SRC=path.join(ROOT,'lab/people/src')
const offSeat=require('./people_offseat.cjs')
const {hypot,sin,cos,atan2,abs,min,max,PI,round,ceil,floor}=Math
const args=process.argv.slice(2),opt=k=>{const i=args.indexOf('--'+k);return i<0?null:args[i+1]},has=k=>args.includes('--'+k)
const UPPER=require('./people_upper.cjs')
const FACING=require('./people_facing.cjs')
const FL=args[0],GUESTS=+(args[1]&&!args[1].startsWith('--')?args[1]:(()=>{try{return JSON.parse(fs.readFileSync(path.join(ROOT,'lab/people/floors',FL+'.json'))).guests}catch(e){return UPPER.plans[FL]?.[0]||320}})())/* 안 적으면 지금 게임에 든 수 그대로 */,MIN=+(opt('minutes')||10),SEEDS=+(opt('seeds')||3)
if(!/^(B[12]|\d+F)$/.test(FL||'')){console.log('쓰기: node tools/people_floor.cjs <B1|1F…17F> [손님 수] [--make]');process.exit(2)}
const N=FL==='B2'?18:FL==='B1'?0:parseInt(FL),pack=N===18?'parking':N?'floor-'+FL:'market'
const read=f=>fs.readFileSync(path.join(A26,'packs',f+'.js'),'utf8')
const r3=v=>round(v*1000)/1000
// ───────────────────────── 1. 게임 자료 읽기
function json(s,i){let d=0,q=false,j=i;for(;;j++){const c=s[j];if(q){if(c==='\\')j++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{'||c==='[')d++;else if((c==='}'||c===']')&&!--d)break}return JSON.parse(s.slice(i,j+1))}
const text=read(pack),retail=N>=2&&N<=6,upper=!!UPPER.plans[FL],strict=upper||retail,laid=retail||N>=8&&N<=10/* 곡선 가구(shops26)를 놓는 층 */
// 실제 매장과 같은 순서로, 에스컬레이터 문 제거 → 집기 이동 → 곡선 가구 배치.
const layout={}
const cleared=N>=2&&N<=11/* 에스컬 둘레 옆문·셔터 기둥을 뺀 층(화면이 쓰는 ANSEsc26.open 그대로) */
if(laid||cleared)for(const file of ['escalator26','shops26'])new Function('window',read(file))(layout)
const fx=layout.Shops26?.data[FL]?.fx||[]
const shop26=F=>read('shops26').replace(/const DATA=.*/,m=>{const w={};new Function('window',read('shops26'))(w);return JSON.stringify(w.Shops26.data[F])})/* 다른 층 진열이 바뀌어도 이 층 표시는 그대로 */
const signature=crypto.createHash('sha1').update(text+(retail?shop26(FL)+read('escalator26')+read('commons'):(laid?shop26(FL):'')+(cleared?read('escalator26'):''))).digest('hex').slice(0,12)
// 게임이 층을 만들 때 쓰는 COURT26.fit 을 공통 묶음에서 그대로 꺼내 씀(베끼지 않음)
function court26(){
 const L=read('commons').split('\n'),i=L.findIndex(l=>l.startsWith('const PLAN = window.CINEMA_PLAN')),j=L.findIndex(l=>l.startsWith('const COURT26=')),e=L.findIndex((l,k)=>k>j&&l.startsWith('})()'))
 if(i<0||j<0||e<0)throw Error('commons.js 에서 COURT26 을 못 찾음')
 const h=fs.readFileSync(path.join(A26,'index.html'),'utf8'),w={JYP_DATA:json(h,h.indexOf('{',h.indexOf('window.JYP_DATA=')))}
 return new Function('window',L.slice(i,e+1).join('\n')+'\nreturn COURT26')(w).fit
}
function source(){ // 자리를 나중에 옮기는 줄까지 얹은 값
 if(!N){
  const o=json(text,text.indexOf('{"key":"B1"')),i=text.indexOf('function closeFronts26(D){'),lines=text.slice(i).split('\n'),e=lines.findIndex((l,k)=>k&&l==='}')
  const cut=k=>{const w=text.indexOf('const '+k+'=');if(w<0)return '';const e=text.indexOf('\n',w),l=text.slice(w,e);return (l.includes(']]')?l:text.slice(w,text.indexOf('\n]',w)+2))+'\n'},pre=['way41b','way42','drop42','apron42'].map(cut).join('');
  new Function('D','abs','hypot','min','max',pre+lines.slice(0,e+1).join('\n')+'\ncloseFronts26(D)')(o,abs,hypot,min,max)
  return {unit:o,objs:o.objs.map(v=>[v.id,v]),doors:o.doors,cores:o.core.map(([t,p,n])=>({t,n,p})),rooms:o.floor.map(([p,n])=>({n,p}))}
 }
 const o=json(text,text.indexOf('={',text.indexOf('window.sectionFloors12['))+1);let u,objs
 if(N===1){
  u=json(text,text.indexOf('const deck={')+11);const i=text.indexOf(" if(D.key==='1F'&&!D.eye1224"),j=text.indexOf(' const scene=new T.Group()',i)
  new Function('D','underground','with(Math){'+text.slice(i,j)+'\n}')(u,false);{const w={};new Function('window',read('shops26'))(w);w.Shops26.apply('1F',u.objs)}objs=u.objs.map((v,k)=>[v.id??k,v])
 }else{
  const w={sectionFloors12:[]};w.sectionFloors12[N-1]=o;u=o['unit'+N]||{items:[]}
  if(u.items&&N<8)court26()(N,{['unit'+N]:u}) // 중정 둘레 긴 의자·화분: 층을 만들 때 새 벽선으로 옮기는 것까지 그대로
  if(cleared)layout.ANSEsc26.open(u)
  if(u.items&&N<11){let code='const {abs,hypot}=Math;\n';const L=text.split('\n')
   for(let k=0;k<L.length;k++)if(/^ if\(!p\.(bench26|eye26|fit1224|gates26|line1225)\)\{/.test(L[k]))for(;;k++){code+=L[k]+'\n';if(L[k]===' }')break}
   const i=text.indexOf(' for(let i=p.items.length;i--;)if(/피팅 가림판');if(i>0)code+=text.slice(i,text.indexOf('\n',i))+'\n'
   new Function('p',code)(u)}
  if(laid)layout.Shops26.apply(FL,u.items,u.queues)
  objs=[...u.items||[]]
  for(const c of ['staff14','office26','vip17'])(o[c]?.objs||[]).forEach((q,i)=>objs.push([q.id??i,q]))
  if(N===16){
   u.deck=json(text,text.indexOf('({"walls":')+1)
   const fixed=new Set(u.deck.seats.map(v=>v.parent))
   for(const q of u.deck.furniture)if(!fixed.has(q.id)&&!['zone','exitsign'].includes(q.kind)){
     if(q.kind==='ledge')continue
     const obj={...q,h:q.size[2],room:q.area}
     if(q.center&&q.size&&!q.box)obj.basis=[...q.center,cos(q.heading),sin(q.heading),q.size[0],q.size[1]]
     objs.push([q.id,obj])
   }
  }
 }
 const doors=[...(u.doors||[]).filter(d=>d.a?.length),...(o.doors||[]).map(([x,z,a,w,typ,own])=>({x:x-260,y:18-z,a:[x-260-cos(a)*w/2,18-z-sin(a)*w/2],b:[x-260+cos(a)*w/2,18-z+sin(a)*w/2],w,typ,label:typ}))]
 const rings=(q,out=[])=>{if(Array.isArray(q)&&Array.isArray(q[0])&&typeof q[0][0]==='number')out.push(q);else if(Array.isArray(q))for(const v of q)rings(v,out);return out}
 return {unit:u,plan:o,objs,doors,cores:(o.cores||[]).map(q=>({t:q[0],n:q[1],p:rings(q)[0]})).filter(q=>q.p&&!/hall|vest|wc/.test(q.t)),
  rooms:[...(N===1?u.floor.map(([p,n])=>({n,p})):[]),...(o.zones||[]).map(z=>({n:z[1],p:z[2],t:z[0]}))],rings}
}
const S=N===18?UPPER.lobby(text):source()
// 벽·문·더한 시설(facility26·up·27)은 시설 검사가 쓰는 뽑기 도구를 그대로 씀
const cached=opt('fixture-dump'),tmp=cached||path.join(os.tmpdir(),'people_floor_'+process.pid+'.json')
if(!cached)execFileSync('node',[path.join(__dirname,'facility_dump.cjs'),A26,tmp],{stdio:'ignore'})
const D0=JSON.parse(fs.readFileSync(tmp))[FL];if(!cached)fs.unlinkSync(tmp)
// ───────────────────────── 2. 한 꼴로 맞추기 (게임 좌표 x=도면 x+260, z=18−도면 y, 방향 0=+z)
const FACE={N:[0,1],S:[0,-1],E:[1,0],W:[-1,0]}
const items=[],chairs=[],goodsKinds=/^(isle|fridge|island|low|wallc|case|rack2|demo|shelf|show|display|stock|pop|cabinet|table2|stand|gond|nest|hangr|wall|wcase|mq|mann|bed|sofa2)$/
const flat=new Set(['queue','drain','turn','arrow','acc','walk','xwalk','ramp','hang','shopsign','wcsign','exitsign','guide','board','pad','rug','mat','mark','clear','shutter','hood','grab'])
function put(id,o,src){
 if(!o||o.h===0||flat.has(o.kind)&&src!=='fac'||(o['높이']??o.z??0)>=1.85)return
 let {x,y,w,d}=o,poly=o.poly&&(typeof o.poly[0][0]==='number'?o.poly:o.poly[0]),b=o.box||(poly&&[min(...poly.map(v=>v[0])),min(...poly.map(v=>v[1])),max(...poly.map(v=>v[0])),max(...poly.map(v=>v[1]))])
 let f=null
 // VIP 도면은 원의 중심·반지름과 회전된 네 꼭짓점을 따로 보낸다.
 if(N===17&&o.shape==='circ'&&o.r>0){
   ;[x,y]=o.c;w=d=2*o.r;f=FACE[o.face]||[0,1]
 }else if(N===17&&o.shape==='poly'&&o.pts?.length===4){
   const [a,b,c]=o.pts
   x=(a[0]+c[0])/2;y=(a[1]+c[1])/2
   w=hypot(b[0]-a[0],b[1]-a[1]);d=hypot(c[0]-b[0],c[1]-b[1])
   f=o.back?[-o.back[0],-o.back[1]]:[(a[1]-b[1])/w,(b[0]-a[0])/w]
 }else if(o.basis){[x,y,,,w,d]=o.basis;f=[o.basis[2],o.basis[3]]}
 else if(Number.isFinite(o.a)&&Number.isFinite(o.x)&&w&&d)f=[sin(o.a),-cos(o.a)]
 else{
  f=o.fv||FACE[o.face]||null
  if(poly&&poly.length===4&&!(f&&abs(f[0]*f[1])<.01)){// 비스듬한 네모: 변 방향에서
   const e1=[poly[1][0]-poly[0][0],poly[1][1]-poly[0][1]],e2=[poly[2][0]-poly[1][0],poly[2][1]-poly[1][1]],l1=hypot(...e1),l2=hypot(...e2);x=(poly[0][0]+poly[2][0])/2;y=(poly[0][1]+poly[2][1])/2
   if(l1>.01&&l2>.01){const n2=[e2[0]/l2,e2[1]/l2],n1=[e1[0]/l1,e1[1]/l1];if(!f)f=l1>=l2?n2:n1;const k=abs(f[0]*n2[0]+f[1]*n2[1])>.7;f=k?n2.map(v=>v*(f[0]*n2[0]+f[1]*n2[1]<0?-1:1)):n1.map(v=>v*(f[0]*n1[0]+f[1]*n1[1]<0?-1:1));w=k?l1:l2;d=k?l2:l1}
  }else if(b){x=(b[0]+b[2])/2;y=(b[1]+b[3])/2;const W=b[2]-b[0],H=b[3]-b[1];f||=W>=H?[0,-1]:[-1,0];[w,d]=abs(f[0])>.7?[H,W]:[W,H]}
 }
 if(!Number.isFinite(x+y)||!w||!d)return
 const q={id,x:260+x,z:18-y,w,d,a:atan2(f[0],-f[1]),h:o.h??1,room:o.room||o.shop||'',label:o.label||o.what||'',kind:o.kind||'',goods:!!(o['상품']?.length||o.goods||goodsKinds.test(o.kind||'')),seat:o.seat||0,src}
 if(laid&&src==='plan')q.fx=o.shop26||0
 if(retail&&src==='plan'){
  q.goods=!o.staff&&/^(isle|shelf|stage|win|show|display|low|island|nest|hangr|gond)$/.test(q.kind)&&!(/직원 수납|보관함/.test(q.label))
 }
 ;(upper&&/^(stool|arm|seat)$/.test(q.kind)||q.kind==='chair'||/^(스툴|의자|직원 의자)/.test(q.label)&&q.w<.75?chairs:items).push(q)
}
for(const [id,o] of S.objs)put(id,o,'plan')
if(N===16)for(const s of S.unit.deck.seats){
 const o=S.unit.deck.furniture.find(o=>o.id===s.parent),[x,y,h]=s.at
 chairs.push({id:s.id,x:260+x,z:18-y,a:atan2(s.facing[0],-s.facing[1]),w:min(.49,o.size[0]),d:min(.56,o.size[1]),h,
 room:o.area,area:o.area,kind:o.kind,label:o.label,staff:s.staff,surface:s.surface,actual:h,src:'plan'})
}
// 8층 하늘 마당과 쉼터 두 곳(중정 카페 코어 지붕): 게임이 그린 모양에서 바닥·난간·턱·의자를 읽음
const sky=N===8?require('./people_sky.cjs')(A26):null
if(sky){if(sky.check.far>40)throw Error('쉼터 바닥 높이가 그린 모양과 다름 '+sky.check.far+'칸, '+sky.check.worst);sky.chairs.forEach((c,i)=>chairs.push({...c,id:'하늘'+i,room:'하늘 마당',kind:'chair',actual:c.h,src:'plan'}))}
// 침대 발치 쿠션과 나머지 본체를 분리한다. 발치 한 자리만 의자 점유 예외를 받는다.
if(upper)for(const q of items)if(/^bed1?$/.test(q.kind)){
 const d=.48,off=(q.d-d)/2
 chairs.push({...q,x:q.x+sin(q.a)*off,z:q.z+cos(q.a)*off,d})
 q.x-=sin(q.a)*d/2;q.z-=cos(q.a)*d/2;q.d-=d
}
const queues=S.objs.map(v=>v[1]).filter(o=>o.kind==='queue'&&(o.basis||o.box)).map(o=>{const b=o.box||[o.basis[0]-.5,o.basis[1]-1,o.basis[0]+.5,o.basis[1]+1];return {x0:260+b[0],z0:18-b[3],x1:260+b[2],z1:18-b[1]}})
for(const o of D0.items)if((o.src==='more'||o.src==='up'||o.src==='fac')&&(o.z?.[0]??0)<1.85)put('f'+items.length,{...o,kind:'fac',box:o.b,poly:null,x:undefined,y:undefined,basis:null,h:(o.z?.[1]??1)},'fac')
// 긴 의자·소파: 앉는 칸으로 나눔
const benches=items.filter(q=>!(N>=14&&/plant|table/.test(q.kind))&&(/bench|bank|sofa|banq/.test(q.kind)&&q.src==='plan'||/벤치|긴 의자|소파/.test(q.label)&&q.h<1.3&&q.src==='plan'))
for(const q of benches)items.splice(items.indexOf(q),1)
const passDoor=t=>/평소 열림|^open|^wc|auto|자동|slide|트인|손님 문|정문|입구/.test(t)&&!/card|카드|직원|평소 닫힘/.test(t)
const doors=[];for(const d of [...S.doors.map(d=>({x:(d.a[0]+d.b[0])/2,y:(d.a[1]+d.b[1])/2,tx:(d.b[0]-d.a[0]),ty:(d.b[1]-d.a[1]),w:d.w,name:(d.typ||'')+' '+(d.label||''),raw:d})),...(N===18?[]:D0.doors)]){
 const l=hypot(d.tx,d.ty)||1,q={x:260+d.x,z:18-d.y,tx:d.tx/l,tz:-d.ty/l,w:d.w,name:d.name.trim(),raw:d.raw||null}
 q.ev=/^(붙박이 문\()?ev/.test(q.name);q.pass=!q.ev&&(passDoor(q.name)||N===13&&/^double/.test(q.name)||(N===14||N===15)&&/^(card|staff)/.test(q.name)||N===17&&/^swing/.test(q.name));if(!doors.some(p=>hypot(p.x-q.x,p.z-q.z)<.12))doors.push(q)}
// 위층: 도면에 없거나 '늘 열린 입구'로만 적힌 자동 유리문·미닫이(화면에서 뽑은 lab/people/doors/게임문.json). 도면 문과 25 cm 안이면 그 문, 아니면 새 문
if(N>1){let L={};try{L=JSON.parse(fs.readFileSync(path.join(ROOT,'lab/people/doors/게임문.json')))}catch(e){}
 for(const g of L[FL]||[]){const x=260+g.x,z=18-g.y,o=doors.find(q=>!q.live&&hypot(q.x-x,q.z-z)<.25);if(g.card){if(o){o.live=g.id;o.card=g}continue}if(o){o.name='auto 자동 미닫이 '+g.id;o.live=g.id;o.pass=true}else{const a=g.a??0;doors.push({x,z,tx:cos(a),tz:-sin(a),w:g.w,name:'auto 자동 유리문 '+g.id,raw:null,live:g.id,pass:true,extra:true})}}}
// 4~17층: 화면에 닫힌 문짝이 서 있는 문(tools/people_leaf_table.cjs 가 화면에서 뽑음). n 짝 수 · h 경첩 쪽 · go 미는 쪽 · s 미닫이
const LEAF=(()=>{try{return JSON.parse(fs.readFileSync(path.join(ROOT,'lab/people/doors/문짝.json')))[FL]||{}}catch(e){return {}}})()
for(const d of doors){const e=LEAF[(d.x-260).toFixed(2)+','+(18-d.z).toFixed(2)];if(e&&!d.ev&&!d.live)d.leaf=e}
// 다리·하늘 마당 유리 자동문(packs/gates26.js 한 곳에서 정함): 열리는 폭만 지나다니고 양옆 고정 유리는 막음
const gates26=(()=>{const w={};new Function('window',read('gates26'))(w);return N>=2&&N<18?w.Gate26.of(N):[]})()
for(const g of gates26)doors.push({x:260+g.x,z:18-g.y,tx:cos(g.a),tz:-sin(g.a),w:g.clear,name:'유리 자동 미닫이문 '+g.clear+' · '+g.id,raw:null,ev:false,pass:true,gate26:true})
// 문 종류: slide 자동 미닫이 · swing 자동 여닫이(감지기로 열림) · card 직원 카드문 · fire 계단·샤프트 방화문(평소 닫힘) · exit 피난·반입 바깥문 · held 평소 열어 두는 방화문 · open 늘 트임 · ev 승강기
const doorKind=q=>{const n=q.name,e=q.leaf;return q.ev?'ev':N>=8&&N<18&&q.pass&&!e&&/^(slide|card)/.test(n)?'open'/* 문짝이 벽 속에 들어가 늘 열려 있는 것으로 그려짐 */:e&&(q.pass||!/card|카드/.test(n))?(e.s?'slide':'swing'):q.pass&&/평소 열림/.test(n)?'held':/자동 여닫이/.test(n)?'swing':/^auto|자동 ?미닫이|자동문|^slide/.test(n)?'slide':/^card|카드/.test(n)?'card':/^(fire|shaft|wicket)|방화문|점검문/.test(n)?'fire':/^out/.test(n)?'exit':q.pass?'open':'shut'}
const seg=(x,z,X,Z,t,kind)=>[kind,r3((x+X)/2),r3((z+Z)/2),r3(hypot(X-x,Z-z)),t,atan2(-(Z-z),X-x),2.4,'']
const solid=[]
// 12층 샘의 방(plan.spring43): 옛 허공 둘레는 벽이 아니라 유리 난간이고, 드나드는 틈 둘이 있음 → 도면의 가장자리 선은 빼고 난간을 막음
const deck43=S.plan?.spring43,rim43=(x,y)=>deck43&&(abs(x-17)<.03&&y>48.95&&y<60.55||abs(y-49)<.03&&x>7.95&&x<17.05||abs(y-60.5)<.03&&x>7.95&&x<13.45)
if(deck43)for(const [x,y,u,v] of deck43['난간'])solid.push(seg(260+x,18-y,260+u,18-v,.07,'solid'))
// 물길 계단 위 끝은 폭 1.15 m 로 막힌 주머니라, 내린 사람이 안쪽으로 비켜서면 내려갈 사람과 서로 막혀 굳었음(12/30 게임에서 3~7분 뒤 계단이 멈춤). 주머니는 계단 타는 사람만 지나는 길로 하고, 내리는 곳·기다리는 곳은 복도로 뺌
if(deck43)solid.push(seg(268,18-62.05,269.95,18-62.05,.07,'solid'))
if(N===16)for(const q of S.unit.deck.furniture)if(q.kind==='ledge'){
 const a=q.pts
 for(let i=1;i<a.length/2;i++){
  const mid=j=>a[j].map((x,k)=>(x+a[a.length-1-j][k])*.5)
  const [x,y]=mid(i-1),[X,Y]=mid(i)
  solid.push(seg(260+x,18-y,260+X,18-Y,.35,'solid'))
 }
}
if(upper)for(const b of S.unit.barriers||[])if(b.a&&b.b)solid.push(seg(260+b.a[0],18-b.a[1],260+b.b[0],18-b.b[1],.08,'solid'))
for(const [p,q] of D0.walls){
 if(rim43((p[0]+q[0])/2,(p[1]+q[1])/2)&&rim43(p[0],p[1]))continue
 // 16층 시설 도면은 개방 문턱까지 선분으로 내보낸다. 실제 입구 양 끝이 일치할 때만 생략.
 if(N>=14&&doors.some(d=>d.pass&&hypot((p[0]+q[0])/2+260-d.x,18-(p[1]+q[1])/2-d.z)<.02&&abs(hypot(p[0]-q[0],p[1]-q[1])-d.w)<.025))continue
 const x=260+p[0],z=18-p[1],X=260+q[0],Z=18-q[1];if(max(x,X)>255&&min(x,X)<345&&max(z,Z)>-66&&min(z,Z)<37)solid.push(seg(x,z,X,Z,.03,'wall'))}
if(strict){
 // 기둥과 바깥 유리, 실제 두께가 있는 벽. 얇은 선으로만 된 외곽은 횡단하지 않게 막는다.
 for(const o of S.unit.columns||[])if(o['몸통반지름'])solid.push(['solid',260+o.x,18-o.y,2*o['몸통반지름'],2*o['몸통반지름'],0,2.4,''])
 for(const [x,z,a,w,d] of S.plan.edges||[])if(d>0&&!rim43(x-260,18-z))solid.push(['wall',x,z,w,d,a,2.4,''])
 // 가구 하나에 상품 행이 여러 개일 수 있다. 본체는 한 번만 막는다.
 // shops26.body 의 호와 같은 안·바깥 반경을 써서 짧은 접선 직사각형으로 덮음.
 for(const q of fx){
  const {w,d,h,R,a}=q,x=260+q.x,z=18-q.y
  const add=(u,v,b,W,D)=>solid.push(['display',r3(x+cos(a)*u+sin(a)*v),r3(z-sin(a)*u+cos(a)*v),W,D,a+b,h,''])
  if(R){
   const sign=Math.sign(R),mid=R-d/2,outer=abs(mid)+d/2,theta=w/(R>0?R-d:-R),m=ceil(theta*outer/.48),e=theta/(2*m),sag=outer*(1-cos(e))
   for(let i=0;i<m;i++){const b=((i+.5)/m-.5)*theta;add(abs(mid)*sin(b),mid*(1-cos(b)), -sign*b,2*outer*sin(e)+.005,d+2*sag+.005)}
  }else if(/^(disc|podium|ring)/.test(q.k)){
   for(let j=0;j<8;j++){const t=PI*j/8;add(0,0,t,w,w*Math.tan(PI/16))}
  }else add(0,0,0,w,d)
 }
}
for(const g of gates26)for(const [l,w,go] of g.panels)if(!go){const at=l=>[260+g.x+cos(g.a)*l,18-g.y-sin(g.a)*l];solid.push(seg(...at(l),...at(l+w),.06,'wall'))}
for(const d of doors)if(!d.pass&&!(cleared&&/에스컬.*옆 방/.test(d.name)))solid.push(seg(d.x-d.tx*d.w/2,d.z-d.tz*d.w/2,d.x+d.tx*d.w/2,d.z+d.tz*d.w/2,.14,'door'))
const doorRow=(d,i)=>{const s=d.raw?.sv,a=d.raw?.a,b=d.raw?.b;let ux,uz,nx,nz;if(a){const L=hypot(b[0]-a[0],b[1]-a[1])||1;let px=(b[1]-a[1])/L,py=(a[0]-b[0])/L;if(s&&px*s[0]+py*s[1]<0){px=-px;py=-py}nx=px;nz=-py;ux=-py;uz=-px}else{ux=d.tx;uz=d.tz;nx=-uz;nz=ux}
 return {i,x:r3(d.x),z:r3(d.z),u:[r3(ux),r3(uz)],n:[r3(nx),r3(nz)],w:r3(d.w),kind:doorKind(d),pair:d.leaf?.n||(d.raw?.double||d.extra?2:1),...(d.live?{live:d.live}:{})}}
// 자동 여닫이는 열리면 문짝이 길 쪽으로 나와 섬: 그 자리를 비켜 걷게 얇게 막음
doors.forEach((d,i)=>{if(doorKind(d)!=='swing'&&!(N===16&&d.leaf&&!d.leaf.s&&doorKind(d)==='card'))return;const q=doorRow(d,i),l=(q.w-.084)/q.pair,free=d.leaf&&N<16;for(const e of free?[1,-1]:[1])for(const s of q.pair===2?[1,-1]:[d.leaf?.h||-1]){const x=q.x+q.u[0]*s*(q.w/2-.02),z=q.z+q.u[1]*s*(q.w/2-.02);solid.push(seg(x+q.n[0]*.1*e,z+q.n[1]*.1*e,x+q.n[0]*l*e,z+q.n[1]*l*e,.05,'solid'))}})
const cores=S.cores.map(c=>({t:c.t,n:c.n,p:c.p.map(([x,y])=>[260+x,18-y])}))
// 방화셔터가 둘러싼 에스컬레이터(영화관 가는 것 등)는 손님이 가로질러 걷지 않음: 둘레 전체를 막고 표시 앞에서만 탐
for(const q of S.unit.safety?.['셔터']||[]){const l=q.line,e=/에스컬/.test(q['이름']||'')&&l&&hypot(l[0][0]-l.at(-1)[0],l[0][1]-l.at(-1)[1])<.05;if(!e)continue
 const p=l.slice(0,-1).map(([x,y])=>[260+x,18-y]),m=[p.reduce((n,v)=>n+v[0],0)/p.length,p.reduce((n,v)=>n+v[1],0)/p.length];if(!cores.some(c=>c.t==='esc'&&pip(m,c.p)))cores.push({t:'esc',n:q['이름'],p})}
// 정문 둥근 안내대는 속이 빈 고리(북쪽이 트임) — 네모로 막으면 안에 직원이 못 섬
const ringed=q=>/컨시어지 둥근 안내대/.test(q.label||'')
for(const q of items)if(ringed(q)){const o=S.objs.find(v=>String(v[0])===String(q.id))?.[1],[cx,cy]=o.basis,R=o.basis[4]/2-.235,at=t=>[260+cx+R*sin(t),18-(cy-R*cos(t))];for(let i=0;i<16;i++){const a=(i/16*2-1)*.815*PI,b=((i+1)/16*2-1)*.815*PI;solid.push(seg(...at(a),...at(b),.47,'solid'))}}
// 8층부터: 도면 자료에는 있는데 화면에 안 그려진 물건(곡선 가구로 바꿔 옮긴 옛 자리, 문 위에 매단 간판)은 막지 않고 구경 자리로도 안 씀
const DRAWN=path.join(ROOT,'lab/people/drawn',FL+'.json'),IMG=opt('drawn')?require('./people_drawn.cjs').load(path.join(opt('drawn'),FL+'_자국.bin.gz')):null
let GONE=[];try{GONE=JSON.parse(fs.readFileSync(DRAWN)).gone||[]}catch(e){}
if(N>=8&&N<18&&IMG&&!has('add')){GONE=[];for(const q of items)if(q.src==='plan'&&require('./people_drawn.cjs').shown(IMG,q)<(/SIGN|간판|천장/.test(q.id+q.label)?.6:.02))GONE.push([String(q.id),r3(q.x),r3(q.z)]);if(GONE.length)console.log('  도면엔 있는데 안 그려진 물건 '+GONE.length+': '+GONE.slice(0,30).map(g=>{const q=items.find(q=>String(q.id)===g[0]&&r3(q.x)===g[1]);return g[0]+'·'+(q.label||q.kind).slice(0,14)+'@'+(q.x-260).toFixed(1)+','+(18-q.z).toFixed(1)}).join(' | '))}
if(!has('nodrawn'))for(const [id,x,z] of GONE){const i=items.findIndex(q=>String(q.id)===id&&r3(q.x)===x&&r3(q.z)===z);if(i>=0)items.splice(i,1)}
const rows=items.filter(q=>!q.fx&&!ringed(q)).map(q=>[/count|till|cash|desk/.test(q.kind)?'counter':q.goods?'display':'solid',r3(q.x),r3(q.z),r3(q.w),r3(q.d),q.a,q.h,q.room,q.id])
// 앉는 칸(의자 + 긴 의자 칸)
const seats0=[],shift41=new Map()
if(N===14){
 const line=text.split('const seatDX41=')[1]
 const dx=line?JSON.parse(line.split(';')[0]):{}
 chairs.forEach((c,i)=>{if(dx[c.id]&&c.kind==='chair'&&cos(c.a)<-.99)shift41.set(i,[dx[c.id],0])})
}
for(const c of chairs)seats0.push({...c,bench:false})
for(const b of benches){// 휘어진 긴 의자: 곧은 부분에만 앉음(곡선 부분은 물건으로만 막음)
 const o=S.objs.find(v=>v[0]===b.id)?.[1],k=o?.['무릎']
 if(k&&b.d>.9){let L=null;for(let i=1;i<k.length;i++){const l=hypot(k[i][0]-k[i-1][0],k[i][1]-k[i-1][1]);if(l>1&&(!L||l>L.l+.01)&&pip(k[i-1].map((v,j)=>(v+k[i][j])/2),o.poly))L={l,p:k[i-1],q:k[i]}}
  const e=o.poly;for(let i=0;i<e.length;i++){const p=e[i],q=e[(i+1)%e.length];solid.push(seg(260+p[0],18-p[1],260+q[0],18-q[1],.03,'solid'))}
  if(!L)continue;b.x=260+(L.p[0]+L.q[0])/2;b.z=18-(L.p[1]+L.q[1])/2;b.w=L.l;b.d=.45}
 if(b.kind==='cbench'&&o?.poly?.length>=4){ // 휜 의자: 그려진 두 옆선의 가운데를 따라 앉음
  // 두 옆선이 어느 점에서 시작하는지는 자료마다 다름: 양 끝 길이가 의자 깊이와 같아지게 돌려 맞춤
  const m=o.poly.length/2|0,p=Array.from({length:m},(_,r)=>[...o.poly.slice(r),...o.poly.slice(0,r)]).sort((a,b)=>end(a)-end(b))[0];function end(p){const e=min(b.w,b.d);return abs(hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])-e)+abs(hypot(p[m-1][0]-p[m][0],p[m-1][1]-p[m][1])-e)}
  const mid=Array.from({length:m},(_,i)=>{const u=p[i],v=p[p.length-1-i];return [260+(u[0]+v[0])/2,18-(u[1]+v[1])/2]}),c=[0];for(let i=1;i<m;i++)c.push(c[i-1]+hypot(mid[i][0]-mid[i-1][0],mid[i][1]-mid[i-1][1]))
  const len=c.at(-1),n=max(1,round(len/.62));for(let i=0;i<n;i++){const t=(i+.5)/n*len;let k=1;while(k<m-1&&c[k]<t)k++;const f=(t-c[k-1])/(c[k]-c[k-1]),u=mid[k-1],v=mid[k];let a=atan2(-(v[1]-u[1]),v[0]-u[0]);if(cos(a-b.a)<0)a+=PI
   seats0.push({...b,x:u[0]+f*(v[0]-u[0]),z:u[1]+f*(v[1]-u[1]),a,w:min(.44,len/n),pitch:len/n,bench:true})}
  continue}
 const n=max(1,round(b.w/.62))
 for(let i=0;i<n;i++){
  const u=(i+.5)/n*b.w-b.w/2
  if(N===8&&n>1){
   // The outermost centre must stay on the cushion, with 19 cm to the end.
   const pitch=min((b.w-.38)/(n-1),max(b.w/n,b.kind==='bench3' ? .68 : .60))
   const delta=(i-(n-1)/2)*pitch-u
   if(abs(delta)>.0001)shift41.set(seats0.length,[delta*cos(b.a),-delta*sin(b.a)])
  }
  seats0.push({...b,x:b.x+u*cos(b.a),z:b.z-u*sin(b.a),w:min(.44,b.w/n),pitch:b.w/n,bench:true})}}
// 의자가 보는 쪽·앉는 면 높이는 화면에 그려진 의자에서 읽은 값(tools/chair_face.cjs --쓰기). 도면에 방향이 안 적힌 의자는 전에는 모두 북쪽·서쪽으로 쳐서 몸이 의자와 90도 틀어졌음(광수 12/27 13층 교실)
{let L=[];try{L=JSON.parse(fs.readFileSync(path.join(ROOT,'lab/people/drawn/의자.json')))[FL]||[]}catch(e){}
 let turned=0,high=0;for(const [x,z,a,h,back] of L){const c=seats0.find(c=>hypot(c.x-x,c.z-z)<.06);if(!c)continue;if(a!=null&&abs(atan2(sin(a-c.a),cos(a-c.a)))>.03){const k=abs(sin(a-c.a))>.7;c.a=a;if(k)[c.w,c.d]=[c.d,c.w];turned++}if(h!=null){c.seen=h;high++}if(back)c.back=1}
 if(L.length)console.log('  그려진 의자에서 읽음: 방향 고친 것',turned,'· 높이',high)}
if(opt('seats'))fs.writeFileSync(opt('seats'),JSON.stringify(seats0))
// 의자 종류(seats9.js): 0 붙박이·소파·객석(앞에서 돌아 앉음) · 1 빼서 앉는 의자 · 2 등 없는 높은 의자 · 3 바퀴 의자. 옆에 손이 갈 등받이 높이
const seatKind=c=>c.bench||/^(arm|bed1?|sofa.?|bench.?|seat)$/.test(c.kind)||/소파|라운지|둥근 의자|벤치/.test(c.label||'')?0:c.kind==='stool'||/높은 의자|바 의자/.test(c.label||'')?2:c.w>=.59?3:1
const seatTop=c=>c.bench&&c.h<.56?c.h:c.kind==='stool'?(c.actual||(c.h<.9?c.h:.45)):c.h>.55&&c.h<.98?c.h:c.h<.4?.55:.85
const chairRows=seats0.map(c=>[r3(c.x),r3(c.z),c.a,c.room,r3(max(.34,c.w)),r3(max(.34,c.d)),seatKind(c),r3(seatTop(c)),c.bench?r3(c.pitch||c.w):/^(seat|bench|sofa)/.test(c.kind)?r3(max(.34,c.w)):0])
// 손님이 다니는 덩어리를 고를 기준점: 계산대 앞 · 승강기/에스컬레이터 앞
const front=(q,off,u=0)=>[q.x+sin(q.a)*off+cos(q.a)*u,q.z+cos(q.a)*off-sin(q.a)*u]
const isTill=q=>!/^(serve|ret)$/.test(q.kind)&&/count|till|cash/.test(q.kind)&&!/counterw/.test(q.kind)&&/계산|주문|배식|판매대|시음|안내|데스크|카운터/.test(q.label)||/^(계산대|주문·배식)/.test(q.label)
const tills=items.filter(q=>q.src==='plan'&&(retail?q.kind==='counter':isTill(q)&&!/진열/.test(q.label)))
const brand=id=>(S.unit.rooms?.[id]?.name||id).replace(/ *\(서쪽 칸\)$/,'')
const evs=doors.filter(d=>d.ev)
const limits=[262,-62,338,32.5]
// 땅 위 층은 건물 둘레선 안만 걸음. 둘레선에 난 열린 문(정문 등)은 걸어서 드나드는 곳이 됨
const FOLK=(()=>{try{const w={};new Function('window',read('people-body'))(w);const M=w.STAFF6_DATA.models;return Object.keys(M).filter(k=>M[k].sex&&!M[k].kid).map(k=>M[k].sex)}catch(e){return null}})()
// 동작 길이(초)만 흉내 냄. 진짜는 staff6.js 의 PLAY6
const PLAY={start:(w,n)=>({camera:6,wave:4,showClothes:9,tryShoes:13.2,taste:7,bow:3,giveBag:5,lowShelf:8,guide:6})[n]}
const JYP=(()=>{const s=fs.readFileSync(path.join(A26,'index.html'),'utf8'),i=s.indexOf('window.JYP_DATA=');return json(s,s.indexOf('{',i))})(),ringOf=r=>r.map(p=>[260+p[0],18-p[1]]),outer=upper&&N>=13?ringOf(S.plan.plate[0]):N?ringOf(JYP.outer):null
// 가운데 뚫린 중정: 1층(영화관)과 4층(마당)만 바닥이 있음
if(upper)UPPER.bounds(S,N,JYP,cores,ringOf)
if(sky){ // 중정 뚫린 곳에서 데크(x 22.5~57.5, y 52~62)와 쉼터(y 40~52)를 뺌. 중정 유리벽은 아치 다리 폭(x 32.5~47.5)만 트임
 for(let i=cores.length;i--;)if(cores[i].t==='court')cores.splice(i,1)
 const cut=(p,k,at,side)=>p.flatMap((a,i)=>{const b=p[(i+1)%p.length],u=(a[k]-at)*side>=0,v=(b[k]-at)*side>=0,t=(at-a[k])/(b[k]-a[k]);return [...(u?[a]:[]),...(u!==v?[[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]]:[])]}),C=JYP.inner,R=sky.data.roofs,box=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]],n=cut(C,1,39.9,1)
 for(const p of [cut(C,1,39.9,-1),cut(n,0,22.45,-1),cut(n,0,57.55,1),box(22.45,R[0][0]-.05,39.9,51.95),box(R[0][1]+.05,R[1][0]-.05,39.9,51.95),box(R[1][1]+.05,57.55,39.9,51.95)])cores.push({t:'court',p:ringOf(p)})
 C.forEach((a,i)=>{const b=C[(i+1)%C.length];if(max(a[1],b[1])<51)return;const cutX=[0,1,...[32.5,47.5].map(x=>(x-a[0])/(b[0]-a[0])).filter(t=>t>0&&t<1)].sort((p,q)=>p-q),on=t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
  for(let k=1;k<cutX.length;k++){const p=on(cutX[k-1]),q=on(cutX[k]),x=(p[0]+q[0])/2;if(x>32.5&&x<47.5&&p[1]>60)continue;solid.push(seg(260+p[0],18-p[1],260+q[0],18-q[1],.06,'wall'))}})
}
else if(N>1&&N!==4)cores.push({t:'court',n:'중정',p:ringOf(JYP.inner)})
// 9~12층은 계단처럼 남쪽이 짧아짐: 바닥판(plate)이 끝난 남쪽은 아래층 지붕이라 못 걸음(지붕 위에 사람이 서 있던 것, 12/26)
if(upper&&N>=8&&N<=12){const y0=min(...S.plan.plate.flat().map(q=>q[1]));cores.push({t:'cut',n:'지붕',p:ringOf([[-20,-60],[100,-60],[100,y0+.05],[-20,y0+.05]])})}
if(strict){
 const p=outer
 for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];solid.push(seg(...a,...b,.12,'wall'))}
}
// 4층 마당: 나무 화분·긴 의자·무대·카페 탁자와, 바닥보다 높은 잔디 언덕·비탈은 게임이 그린 모양 그대로 막음
const yard=N===4?require('./people_yard.cjs')(A26,(x,z)=>doors.some(d=>d.pass&&abs((x-d.x)*d.tx+(z-d.z)*d.tz)<d.w/2-.12&&abs((x-d.x)*-d.tz+(z-d.z)*d.tx)<.55)).map(([x,z,w,d,h])=>['solid',r3(x),r3(z),r3(w),r3(d),0,r3(h),'','yard']):[];solid.push(...yard)
if(sky)solid.push(...sky.solid.map(([x,z,w,d,h])=>['solid',r3(x),r3(z),r3(w),r3(d),0,r3(h),'','sky']))
const dn={limits,boundary:outer||[[262,-62],[338,-62],[338,32.5],[262,32.5]],items:[...solid,...rows],cores:cores.map(c=>c.p),chairs:chairRows,anchors:[...tills.map(q=>front(q,q.d/2+.4)),...evs.flatMap(d=>[1,-1].map(s=>[d.x+d.tz*s*.9,d.z-d.tx*s*.9]))]}
// ───────────────────────── 3. 엔진의 걷는 격자로 자리 고르기
const js=['body','attention','rig','shader','render','reach','touch','foodview','serve26','things','moving','hands','store6','push','machine','doors','foodhall','props6','nav','motion','seats9','family6','party','sim','people'].filter(n=>fs.existsSync(path.join(SRC,n+'.js'))).map(n=>fs.readFileSync(path.join(SRC,n+'.js'),'utf8').replace(/if\(typeof module!=='undefined'\)module\.exports=.*$/m,'')).join('\n')
const E=new Function(js+'\nreturn {inside,planner9,buildNav,simulation,rng32,dsq,strideFoot,createTouch,carry6,createStore6,createFoodhall,serve26}')()
// 화면에 그려졌는데 도면 자료에 없는 물건(시설·소품·표지 기둥…): people_drawn.py 로 뽑은 자국에서 찾아 적어 둔 것을 그대로 막음. --drawn <폴더> 를 주면 새로 찾아 적음. --add 를 같이 주면 적어 둔 것은 그대로 두고 그래도 빠진 것만 보탬
if(N===12)dn.halves=1 // 두 쪽 층: 빠진 물건 찾기보다 먼저(전에는 뒤에 있어 동쪽 절반은 한 번도 안 찾았음 → 동쪽 긴 의자를 뚫고 걸음)
const HAD=has('add')?JSON.parse(fs.readFileSync(DRAWN)):null;if(HAD)for(const g of HAD.list)for(const [x,z,w,d] of g.rects)dn.items.push(['solid',x,z,w,d,0,r3(g.y[1]/100),'','yard'])
if(IMG){const Q=require('./people_drawn.cjs'),img=IMG,got=Q.missing(img,dn,doors,E.buildNav(dn,FL))
 if(HAD)dn.items.length-=HAD.list.reduce((n,g)=>n+g.rects.length,0)
 fs.mkdirSync(path.dirname(DRAWN),{recursive:true});fs.writeFileSync(DRAWN,JSON.stringify({floor:FL,hash:signature,gone:GONE,list:(HAD?.list||[]).concat(got.map(({box,y,rects})=>({box,y,rects})))}).replace(/\},\{/g,'},\n{')+'\n')
 console.log('  그려졌는데 막힘에 없던 덩어리 '+got.length+'개(몸이 닿는 칸 '+got.reduce((n,g)=>n+g.touch,0)+'): '+got.slice(0,has('all')?999:12).map(g=>`${(g.box[0]-260).toFixed(1)},${(18-g.box[3]).toFixed(1)} ${(g.box[2]-g.box[0]).toFixed(2)}×${(g.box[3]-g.box[1]).toFixed(2)} 높이 ${g.y.join('~')}`).join(' | '))}
{let D=null;try{D=JSON.parse(fs.readFileSync(DRAWN))}catch(e){}if(D&&!has('nodrawn'))for(const g of D.list)for(const [x,z,w,d] of g.rects)dn.items.push(['solid',x,z,w,d,0,r3(g.y[1]/100),'','yard'])}
// 화장실·탈의실·샤워실·수유실: 2~17층 도면은 화장실에 방 이름이 없어(코어 칸) 전에는 못 찾고 그 안에 거닐 자리가 들어갔음(광수 12/27) → 시설 검사가 쓰는 방 이름표로 찾음
const privy=D0.rooms.filter(r=>/화장실|수유|샤워|탈의/.test(r.n)||r.t==='wc').map(r=>({n:r.n,sex:/수유/.test(r.n)&&!/여성/.test(r.n)?'N':/여자|여직원|여성|\(여/.test(r.n)?'F':/남자|남직원|남성|화장실\(남,|\(남\)/.test(r.n)?'M':'A',p:r.r.map(q=>q.map(([x,y])=>[r3(260+x),r3(18-y)]))}))
dn.privy=privy.flatMap(r=>r.p.map(p=>({sex:r.sex,p})))
const watch0=upper&&JSON.parse((/"watch":(\[\{.*?\}\])/.exec(text)||[,'[]'])[1])||[],plan47=k=>watch0.map(q=>q[k].map(([x,y])=>[r3(260+x),r3(18-y)])),watch=plan47('비움').map(p=>({sex:'S',p})),sight=plan47('시선');dn.privy.push(...watch) // 스크린 앞과 의자 줄 사이(미디어아트관, 층 자료 unit11.watch): 앉으러 가고 나오는 사람만
const t0=Date.now(),nav=E.buildNav(dn,FL)
// 서성이고 모여 서는 자리는 섞어 뽑음. 층마다 몇 번째로 섞은 것이 덜 뭉치나 골라 적음(tools/people_mix.sh 로 견줌, --mix 로 바꿔 봄)
const MIX={'5F':12},mix=+(opt('mix')??MIX[FL]??0)
const rnd=E.rng32(7000+N+mix*131),miss=[]
const ok=(p,r=.27)=>nav.free(p[0],p[1],r),reach=(p,ch=-1)=>nav.nearest(p[0],p[1],1.25,ch)>=0&&(ch>=0||ok(p))
const P=p=>[r3(p[0]),r3(p[1]),round(arc(p[2])*1e5)/1e5,p[3]??-1]
function arc(x){return atan2(sin(x),cos(x))}
const taken=[],clearOf=(p,r)=>taken.every(q=>hypot(q[0]-p[0],q[1]-p[1])>=r),take=p=>{taken.push(p);return p}
// 3-1 계산대: 직원 자리 = 뒤쪽 30 cm, 손님 줄 = 앞쪽 30 cm 에서 시작해 79 cm 간격(막히면 옆으로 꺾음, 바닥에 줄 자리가 그려져 있으면 그 안)
function line(first,a,want){
 const L=[[...first,a+PI]];let dir=[sin(a),cos(a)]
 while(L.length<want){
  const p=L.at(-1);let next=null
  for(const [c,s] of [[1,0],[.707,.707],[.707,-.707],[0,1],[0,-1]]){
   const v=[dir[0]*c-dir[1]*s,dir[1]*c+dir[0]*s],q=[p[0]+v[0]*.79,p[1]+v[1]*.79]
   if(ok(q,.27)&&nav.line(p[0],p[1],q[0],q[1],.262)&&clearOf(q,.62)&&L.slice(0,-1).every(o=>hypot(o[0]-q[0],o[1]-q[1])>.76)&&nav.nearest(q[0],q[1],1.25)>=0){next=[...q,atan2(p[0]-q[0],p[1]-q[1])];dir=v;break}
  }
  if(!next)break;L.push(next)
 }
 return L
}
const counters=[],anyTable=items.some(q=>q.kind.startsWith('table'))
const lanes={};for(const q of tills)(lanes[q.room]||=[]).push(q)
const stool=q=>{const p=front(q,-q.d/2-.24);let best=-1,bd=.45;seats0.forEach((c,i)=>{const e=hypot(c.x-p[0],c.z-p[1]);if(!c.bench&&e<bd&&cos(c.a-q.a)>.7){bd=e;best=i}});return best}
const behind=(q,u)=>{for(const o of [.308,.34,.375,.41])for(const v of [0,.08,-.08,.16,-.16,.25,-.25]){const p=front(q,-q.d/2-o,u+v);if(nav.free(...p,.254))return p}return front(q,-q.d/2-.308,u)}
let foodN=0
const tillSeat=new Set(),pick6=require('./people_tills_pick.cjs'),TILLS=(()=>{try{return JSON.parse(fs.readFileSync(path.join(ROOT,'lab/people/tills.json')))[FL]||{}}catch(e){return {}}})()
for(const [room,list] of Object.entries(lanes)){
 const same=list.filter(q=>/^계산대 \d/.test(q.label)),open=same.length>3?new Set(Array.from({length:max(2,round(same.length*.65))},(_,i,n=max(2,round(same.length*.65)))=>same[floor((i+.5)/n*same.length)])):null
 for(const q of list){
  if(retail&&counters.filter(c=>brand(c.room)===brand(room)).length>=2)continue
  if(open&&same.includes(q)&&!open.has(q))continue // 계산대가 줄지어 있으면 셋 중 둘에만 직원을 두고(17대 → 11대), 여닫기는 store6.js 가 줄 길이를 보고 정함
  if(/대여 데스크|시음/.test(q.label)&&list.length>1)continue
  const food=/주문|배식/.test(q.label)&&seats0.some(c=>!c.bench&&hypot(c.x-q.x,c.z-q.z)<45),n0=miss.length
  const u=food?min(.62,max(.36,q.w*.155)):0,off=q.d/2+.308,st=stool(q)
  // 건네는 자리: 계산대 위 모니터·단말·견본을 피한 옆자리(tills.json = 화면에서 잰 높이). 두 사람이 다 설 수 있는 자리만
  const till=TILLS[q.id],back=v=>[.308,.34,.375].map(o=>front(q,-q.d/2-o,v)).find(p=>nav.free(...p,.254)),k6=till&&pick6(till,u,food,v=>ok(front(q,off,v),.268)&&nav.nearest(...front(q,off,v),1.25)>=0,v=>!!back(v))
  if(k6&&st>=0)tillSeat.add(st)
  const customer=front(q,off,k6?k6[0][0]:food?-u:0),staff=k6?[...back(k6[0][1]),q.a,-1]:st>=0?[seats0[st].x-sin(q.a)*.05,seats0[st].z-cos(q.a)*.05,q.a,st]:[...behind(q,food?-u:0),q.a,-1]
  if(!ok(customer,.268)||nav.nearest(customer[0],customer[1],1.25)<0){miss.push(['계산대 앞에 손님이 못 섬',q]);continue}
  if(staff[3]<0&&!nav.free(staff[0],staff[1],.252)){miss.push(['계산대 뒤에 직원이 못 섬',q]);continue}
  const c={id:String(q.id),title:q.room.replace(/\(.*/,''),room:q.room,food,counter:[r3(q.x),r3(q.z),r3(q.w),r3(q.d),q.a],top:k6?pick6.top(till,k6[0]):till?till.h:q.h,...(k6&&!food?{bagU:pick6.bag(till,k6[0])}:{}),...(open&&same.includes(q)?{lane:+q.label.match(/\d+/)[0]}:{}),sequence:food?['order','pay','bell','pickup','eat','giveBack']:['pay','bag'],wait:[]}
  if(food){
   const pick=front(q,off,k6?k6[1][0]:u),chef=k6?back(k6[1][1]):behind(q,u)
   if(!reach(pick)){miss.push(['받는 자리가 막힘',q]);continue}
   if(!nav.free(...chef,.252)){miss.push(['조리 직원 자리가 막힘',q]);continue}
   c.pickup=P([...pick,q.a+PI]);c.chef=P([...chef,q.a]);take(pick)
  }
  const zone=!retail&&queues.find(r=>customer[0]>r.x0-1.2&&customer[0]<r.x1+1.2&&hypot(max(r.x0-customer[0],0,customer[0]-r.x1),max(r.z0-customer[1],0,customer[1]-r.z1))<3.2&&!food)
  let L
  if(zone&&!food){ // 바닥에 그린 줄 자리
   const vert=zone.z1-zone.z0>zone.x1-zone.x0,cx=(zone.x0+zone.x1)/2,cz=(zone.z0+zone.z1)/2,far=vert?(abs(zone.z0-customer[1])>abs(zone.z1-customer[1])?-1:1):(abs(zone.x0-customer[0])>abs(zone.x1-customer[0])?-1:1),len=vert?zone.z1-zone.z0:zone.x1-zone.x0
   L=[[...customer,q.a+PI]];let prev=customer
   for(let t=.3;t<len+.4&&L.length<5;t+=.79){const p=vert?[cx,cz-far*len/2+far*t]:[cx-far*len/2+far*t,cz];if(!ok(p,.265)||nav.nearest(...p,1.25)<0||hypot(p[0]-prev[0],p[1]-prev[1])<.7)continue;L.push([...p,atan2(prev[0]-p[0],prev[1]-p[1])]);prev=p}
   if(L.length<2)L=null
  }
  L||=line(customer,q.a,food?5:/판매대/.test(q.label)?3:4)
  L.forEach(take);if(staff[3]<0)take(staff)
  c.queue=L.map(P);c.staff=P(staff)
  if(c.queue.length<2)miss.push(['줄 설 자리가 1칸뿐',q])
  // 앉아서 주문하는 식당 = 위층 구역 이름이 '식당 n' 인 방. 카페·푸드홀은 받아 와서 먹음
  if(food&&N>1){const z=S.rooms.find(z=>/식당 ?\d/.test(z.n)&&!/주방/.test(z.n)&&S.rings(z.p).some(R=>pip([q.x-260,18-q.z],R)));if(z){c.table=1;c.sequence=['pay']}}
  if(food){c.serverWanted=c.table||foodN++%3===0;c.q0=q}
  counters.push(c)
 }
}
// 3-2 빈자리 점: 격자에서 넓게 빈 칸을 섞어 씀
const cells=Array.from({length:nav.N},(_,i)=>i);for(let i=cells.length-1;i>0;i--){const j=floor(rnd()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]}
const wcs=S.rooms.filter(r=>/화장실|수유|샤워|탈의/.test(r.n)),rings=(q,out=[])=>{if(Array.isArray(q)&&Array.isArray(q[0])&&typeof q[0][0]==='number')out.push(q);else if(Array.isArray(q))for(const v of q)rings(v,out);return out},wcRings=[...wcs.flatMap(r=>rings(r.p)).map(r=>r.map(([x,y])=>[260+x,18-y])),...dn.privy.map(r=>r.p)],sexAt=p=>dn.privy.filter(r=>pip(p,r.p)).map(r=>r.sex).sort((a,b)=>'ANMF'.indexOf(b)-'ANMF'.indexOf(a)).map(x=>x==='N'?'F':x)[0]
const wide=cells.filter(i=>nav.free(nav.X[i],nav.Y[i],.62)&&!wcRings.some(r=>pip([nav.X[i],nav.Y[i]],r)))
for(const c of counters)if(c.food){
 const q=c.q0,near=cells.filter(i=>!nav.privy[i]&&nav.free(nav.X[i],nav.Y[i],.36)&&hypot(nav.X[i]-c.pickup[0],nav.Y[i]-c.pickup[1])<6.5&&(nav.X[i]-q.x)*sin(q.a)+(nav.Y[i]-q.z)*cos(q.a)>1.9).sort((a,b)=>hypot(nav.X[a]-c.pickup[0],nav.Y[a]-c.pickup[1])-hypot(nav.X[b]-c.pickup[0],nav.Y[b]-c.pickup[1]))
 for(const i of near){const p=[nav.X[i],nav.Y[i]];if(c.wait.length>=4)break;if(clearOf(p,.83)){take(p);c.wait.push(P([...p,atan2(q.x-p[0],q.z-p[1])]))}}
 if(!c.wait.length)miss.push(['음식 기다릴 자리가 없음',q])
 // 긴 의자 바로 앞 1.2 m 에는 직원이 안 서 있음(앉았던 손님이 못 일어나고 갇힘, 7층)
 const away=i=>seats0.every(s=>hypot(nav.X[i]-s.x,nav.Y[i]-s.z)>=(s.bench?1.2:.9))
 if(c.serverWanted){const h=near.find(i=>away(i)&&clearOf([nav.X[i],nav.Y[i]],.9));if(h!==undefined){const p=take([nav.X[h],nav.Y[h]]);c.home=P([...p,q.a])}
  if(c.table&&c.home){const g=near.find(i=>away(i)&&clearOf([nav.X[i],nav.Y[i]],.9));if(g!==undefined)c.home2=P([...take([nav.X[g],nav.Y[g]]),q.a])}}
 c.server=!!c.home;delete c.serverWanted;delete c.q0
}
for(let i=counters.length;i--;)if(counters[i].food&&!counters[i].wait.length)counters.splice(i,1)
// 3-3 의자: 식탁(상판)이 앞 70 cm 안에 있으면 먹는 자리, 긴 의자는 쉬는 자리
const desks=[],seats=[],rests=[],tables=items.filter(q=>/table|bar|desk/.test(q.kind)||/식탁|탁자|테이블/.test(q.label))
const gap=(q,x,z)=>{const a=x-q.x,b=z-q.z;return hypot(max(0,abs(cos(q.a)*a-sin(q.a)*b)-q.w/2),max(0,abs(sin(q.a)*a+cos(q.a)*b)-q.d/2))}
let staffSeat=0,cut=0;const seatRoom=[]
seats0.forEach((c,i)=>{
 // 상판이 바짝 붙은 의자는 몇 cm 뒤로 앉음(실제로도 의자를 살짝 뺌)
 let p;for(const k of [.058,.068,.078,.09,.1]){p=[c.x-sin(c.a)*k,c.z-cos(c.a)*k];if(c.bench||nav.nearest(p[0],p[1],1.25,i,.18)>=0)break}
 if(c.staff||N!==14&&N!==15&&/직원/.test(c.label)||tillSeat.has(i)||retail&&counters.some(v=>v.staff[3]===i)){staffSeat++;return}
 if(nav.nearest(p[0],p[1],1.25,i,.18)<0){cut++;if(has('log')&&nav.nearest(p[0],p[1],1.25,i,.02)>=0)console.log('못 앉음',c.id,c.label,c.room,(c.x-260).toFixed(2),(18-c.z).toFixed(2),'몸',[.26,.215,.18,.15,.1,.05].find(r=>nav.free(...p,r,i)));return}
 // 등 뒤 벽에 몸이 닿으면 앞으로 조금 나와 앉음
 const settle=p=>{for(let o=0;o<=.18;o+=.02){const q=[p[0]+sin(c.a)*o,p[1]+cos(c.a)*o,...p.slice(2)];if(nav.free(q[0],q[1],.18,i))return q}cut++;return null}
 const eat=()=>tables.some(q=>gap(q,c.x+sin(c.a)*.45,c.z+cos(c.a)*.45)<.14)
 if(c.bench&&!eat()){const o=max(-.02,c.d/2-.245),q=settle([c.x+sin(c.a)*o,c.z+cos(c.a)*o,c.a,i])/* 깊은 의자는 앞 모서리에 걸터앉음(가운데 앉으면 다리가 의자 속에 묻힘) */;if(q)rests.push(P(q));return}
 const t=!retail&&!sexAt([c.x,c.z])&&tables.some(q=>gap(q,c.x+sin(c.a)*.45,c.z+cos(c.a)*.45)<.12)
 const q=settle([...p,c.a,i]);if(q){(t?seats:rests).push(P(q));if(t)seatRoom.push(c.room)}
})
if(N===14||N===16)UPPER.dining({N,nav,items,seats0,rests,seats,counters,P,cells,clearOf,take,line})
else if(N===1){ // 1층에는 밥 먹는 자리가 없음(광수 12/26): 명품·화장품 상담 의자는 상담, 쇼룸·영화관 의자는 쉬는 자리, 영화관 매점은 음료를 받아 들고 감
 const used=new Set()
 seats.forEach((q,i)=>{if(used.has(i)||/쇼룸|영화관/.test(seatRoom[i]))return
  const j=seats.findIndex((v,k)=>k!==i&&!used.has(k)&&seatRoom[k]===seatRoom[i]&&hypot(v[0]-q[0],v[1]-q[1])<1.7);let best=null
  for(const [a,b] of j<0?[[q,null]]:[[q,seats[j]],[seats[j],q]]){const f=b?atan2(b[0]-a[0],b[1]-a[1]):a[2];for(let k=0;k<nav.N;k++){const x=nav.X[k],z=nav.Y[k],d=hypot(x-a[0],z-a[1]);if(d<.95||d>2.3)continue;const w=abs(atan2(sin(atan2(x-a[0],z-a[1])-f),cos(atan2(x-a[0],z-a[1])-f)));if(w>.95||!nav.free(x,z,.27)||!clearOf([x,z],.7))continue;const e=w*1.3+abs(d-1.45)*.6;if(!best||e<best.e)best={e,a,p:[x,z,atan2(a[0]-x,a[1]-z)]}}}
  used.add(i);if(j>=0)used.add(j)
  if(!best){rests.push(q);if(has('log'))console.log('상담 직원 설 곳 없음',seatRoom[i],q.slice(0,2));return}
  take([best.p[0],best.p[1]]);desks.push({id:'상담'+desks.length,room:seatRoom[i],seat:P(best.a),staff:P([...best.p,-1]),times:{consult:[18,30,50]}})})
 seats.forEach((q,i)=>{if(!used.has(i))rests.push(q)});seats.length=0
 for(const c of counters)if(c.food){c.takeout=true;c.sequence=['order','pay','bell','pickup']}
}
else if(N)for(const c of counters)if(c.food){const l=[];seatRoom.forEach((r,i)=>{if(r===c.room)l.push(i)});if(l.length)c.tables=l;else if(c.table){delete c.table;c.sequence=['order','pay','bell','pickup','eat','giveBack']}}
// 3-4 구경 자리: 물건 놓인 가구의 앞(섬은 네 면)에 1 m 간격, 몸은 가구를 봄
const look=[],shows=items.filter(q=>q.goods&&q.src==='plan'&&!tills.includes(q))
let noFace=0
for(const q of shows){
 let n=0
 const around=/isle|island|table|nest|pop/.test(q.kind)||retail&&/stage/.test(q.kind)?[0,PI,PI/2,-PI/2]:[0]
 for(const da of around){const wide=abs(sin(da))<.5?q.w:q.d,dep=abs(sin(da))<.5?q.d:q.w,a=q.a+da,m=max(1,floor(wide/1.05))
  for(let i=0;i<m;i++){const u=((i+.5)/m-.5)*wide,off=dep/2+.44,p=[q.x+sin(a)*off+cos(a)*u,q.z+cos(a)*off-sin(a)*u]
   if(!reach(p)||!clearOf(p,.72)||look.some(o=>hypot(o[0]-p[0],o[1]-p[1])<.8))continue
   look.push([...P([...p,a+PI]),q.room]);n++}}
 if(!n&&!look.some(o=>hypot(o[0]-q.x,o[1]-q.z)<max(q.w,q.d)/2+1.4)){noFace++;miss.push(['구경할 앞자리가 없음',q])}
}
// 3-4b 매장에 나와 선 직원(지하 1층 시식 · 1층 판매)과 그 앞 손님 자리(0.805 m 마주 봄), 순찰·청소
const hosts=[],patrol=[]
// 서 있는 직원이 막다른 곳의 유일한 나들목을 막지 않나: 직원 둘레 0.54 m 칸을 빼고도 1.6 m 안의 칸이 3 m 안에서 서로 이어져야 함(멀리 돌아야 하면 손님이 앞에서 맴돎)
const leaves=(x,z)=>{const near=[],cut=new Set(),D=i=>hypot(nav.X[i]-x,nav.Y[i]-z);for(let i=0;i<nav.N;i++){const d=D(i);if(d<.54)cut.add(i);else if(d<1.6)near.push(i)}
 if(!near.length)return false;const far=near.reduce((a,b)=>D(b)>D(a)?b:a),seen=new Set([far]),q=[far];while(q.length){const u=q.pop();for(let e=u*8;e<u*8+nav.deg[u];e++){const v=nav.links[e];if(!cut.has(v)&&!seen.has(v)&&D(v)<3){seen.add(v);q.push(v)}}}
 return near.filter(i=>!seen.has(i)).length<=2}
if(N<2&&look.length){const kind=N?'sell':'taste',by={};for(const l of look)(by[l[4]]||=[]).push(l)
 for(const r of Object.keys(by).filter(r=>counters.some(c=>!c.food&&c.room===r)).sort((a,b)=>by[b].length-by[a].length).slice(0,6))for(const i of wide){const x=nav.X[i],z=nav.Y[i];if(!clearOf([x,z],1.05)||hosts.some(h=>hypot(h.q[0]-x,h.q[1]-z)<7))continue
  const l=by[r].find(l=>{const d=hypot(l[0]-x,l[1]-z);return d>1.1&&d<2.6});if(!l)continue;if(!leaves(x,z))continue
  let ok2=null;for(let k=0;k<8&&!ok2;k++){const a=k*PI/4,g=[x+sin(a)*.805,z+cos(a)*.805];if(clearOf(g,.95)&&nav.free(...g,.42)&&nav.nearest(...g,1.25)>=0&&nav.line(x,z,...g,.262))ok2=[a,g]}
  if(!ok2)continue;take([x,z]);take(ok2[1]);hosts.push({kind,q:P([x,z,ok2[0]]),to:P([...ok2[1],ok2[0]+PI]),room:r});break}}
// 정문 둥근 안내대(1층): 의자 둘 앞에 안내 직원 둘이 서서 지나는 손님에게 길을 알려 줌
{const D=S.objs.map(([,v])=>v).find(v=>/컨시어지 둥근 안내대/.test(v.label||''))
 if(D){const [cx,cy]=D.basis,R=D.basis[4]/2,x=260+cx,z=18-cy;for(const s of [-1,1]){const q=[x+s*.29,z+.22],g=[x+s*.34,z+R+.43];const f=nav.free(...q,.20);if(has('log'))console.log('안내대',q.map(r3),f,g.map(r3),nav.free(...g,.27));if(!ok(g,.268)||nav.nearest(...g,1.25)<0){miss.push(['안내대 앞에 손님이 못 섬',{id:D.id,label:D.label,x,z}]);continue}
  take(q);take(g);hosts.push({kind:'info',q:P([...q,atan2(g[0]-q[0],g[1]-q[1])]),to:P([...g,atan2(q[0]-g[0],q[1]-g[1])]),room:D.room})}}}
let mf26=null;const food26=()=>{if(!mf26){const c={};vm.createContext(c);vm.runInContext(read('market-food'),c);mf26=c.MarketFood26.data}return mf26}
// 3-4c 정육·수산 진열대 뒤 직원(담아서 건네줌)과 그 앞 손님 자리: 진열대 둘에 한 명
if(!N){const L=S.objs.map(([,v])=>v).filter(v=>v.serve26&&v.basis),by={};for(const v of L)(by[v.food26]||=[]).push(v)
 for(const [k,l] of Object.entries(by))l.sort((a,b)=>a.basis[0]-b.basis[0]||a.basis[1]-b.basis[1]).forEach((v,i)=>{if(l.length>2?i%2:0)return
  const [x,y,fx,fy,,d]=v.basis,q={x:260+x,z:18-y,a:atan2(fx,-fy)},out=o=>[q.x+sin(q.a)*o,q.z+cos(q.a)*o];let st=null,to=null
  for(const o of [.29,.32,.36,.40])if(!st&&nav.free(...out(-d/2-o),.252))st=out(-d/2-o)
  for(const o of [.34,.38,.42,.46])if(!to&&ok(out(d/2+o),.268)&&nav.nearest(...out(d/2+o),1.25)>=0)to=out(d/2+o)
  if(!st||!to){miss.push(['건네주는 직원이 못 섬',{id:v.id,label:v.label,x:q.x,z:q.z}]);return}
  take(st);take(to);// 이 직원이 뒤에서 손 닿는 칸: [칸 번호, 옆, 높이(밑), 앞뒤, 폭·높이·깊이, 이름 열쇠]
  const pool=(food26()?.units[k]?.slots||[]).map((s,i)=>[i,...s]).filter(s=>abs(s[1])<.52&&s[3]<(k==='butcher'?-.1:.0)&&s[11]).map(s=>[s[0],s[1],s[2],s[3],s[8],s[9],s[10],s[6],s[7]])
  hosts.push({kind:'serve',q:P([...st,q.a]),to:P([...to,q.a+PI]),room:v.room,unit:v.id,ware:k,at:[r3(q.x),r3(q.z),q.a],pool})})}
// 같은 상호의 옆칸은 계산 직원을 공유 집계. 계산대가 하나인 매장에는 매대 순회 직원 1명 추가.
const widths={}
if(retail)for(const room of new Set(counters.map(c=>c.room))){
 const doors=S.plan.doors.filter(v=>v[4]==='open'&&v[5]===room)
 // 문틀의 명목 폭이 같은 경우도 있다. 진입선 앞뒤 1 m 이내에서 사람이 지나갈 수 있는 폭을 잰다.
 const width=doors.reduce((sum,[x,z,a,w])=>{
  let clear=0,n=ceil(w/.05)
  for(let i=0;i<n;i++){const u=w*((i+.5)/n-.5)
   if(nav.line(x+cos(a)*u-sin(a),z-sin(a)*u-cos(a),x+cos(a)*u+sin(a),z-sin(a)*u+cos(a),.25))clear+=w/n}
  return sum+min(w,clear+.5)
 },0)
 widths[room]=r3(width||1)
 const c=counters.find(c=>c.room===room)
 if(counters.filter(v=>brand(v.room)===brand(room)).length!==1)continue
 const [x,z,w,d,a]=c.counter
 const near=cells.filter(i=>{if(nav.privy[i])return false;const dx=nav.X[i]-x,dz=nav.Y[i]-z
  return hypot(dx,dz)<3.25&&dx*sin(a)+dz*cos(a)>.65&&abs(dx*cos(a)-dz*sin(a))<w/2+.55&&nav.free(nav.X[i],nav.Y[i],.39)&&clearOf([nav.X[i],nav.Y[i]],.8)})
 near.sort((i,j)=>hypot(nav.X[i]-x,nav.Y[i]-z)-hypot(nav.X[j]-x,nav.Y[j]-z))
 if(near.length&&look.some(l=>l[4]===room)){
  // 안내 직원이 서 있기만 해도 안쪽이 막히는 외길 어귀에는 안 세움(2층 48번 계산대: 뒤쪽 구경 자리 손님이 40초 못 나옴)
  const walls=i=>{const shut=k=>hypot(nav.X[k]-nav.X[i],nav.Y[k]-nav.Y[i])<.537,seen=new Uint8Array(nav.N),q=[];let s=0,off=0;for(let k=0;k<nav.N;k++)if(shut(k)){seen[k]=1;off++}while(seen[s])s++;q.push(s);seen[s]=1;for(let h=0;h<q.length;h++)for(let e=q[h]*8;e<q[h]*8+nav.deg[q[h]];e++){const v=nav.links[e];if(!seen[v]){seen[v]=1;q.push(v)}}const lost=nav.N-off-q.length;return min(lost,q.length)>3}
  const i=near.find(i=>!walls(i))??near[0];if(i!==near[0])console.log('  안내 직원 자리 옮김',room,nav.X[near[0]].toFixed(2)+','+nav.Y[near[0]].toFixed(2),'→',nav.X[i].toFixed(2)+','+nav.Y[i].toFixed(2),walls(i)?'(그래도 막힘)':'');c.home=P([...take([nav.X[i],nav.Y[i]]),a]);c.server=true;c.patrol=true
 }
}
// 새 진열(shops26.js 의 staff): 순회 직원은 입구 맞이 자리에서, 시착실 앞·줄 끝 직원은 붙박이로
if(retail)for(const [sx,sy,yaw,kind,room] of layout.Shops26?.data[FL]?.staff||[]){
 const c=counters.find(c=>c.room===room),x=260+sx,z=18-sy;let at=null
 for(const r of [0,.2,.4,.6,.9])for(let k=0;k<(r?8:1)&&!at;k++){const p=[x+sin(k*PI/4)*r,z+cos(k*PI/4)*r];if(nav.free(...p,.42)&&nav.nearest(...p,1.25)>=0&&clearOf(p,.6)&&leaves(...p))at=p}
 if(!at){miss.push(['점원 자리가 막힘('+kind+')',{id:room,label:kind,x,z}]);continue}
 if(kind==='맞이'){if(c?.server)c.home=P([...take(at),yaw]);continue}
 let to=null;for(let k=0;k<8&&!to;k++){const a=yaw+(k&1?-1:1)*ceil(k/2)*PI/4,g=[at[0]+sin(a)*.805,at[1]+cos(a)*.805];if(clearOf(g,.7)&&nav.free(...g,.3)&&nav.nearest(...g,1.25)>=0)to=[a,g]}
 if(!to){miss.push(['점원 앞에 손님이 못 섬('+kind+')',{id:room,label:kind,x,z}]);continue}
 take(at);take(to[1]);hosts.push({kind:'sell',q:P([...at,to[0]]),to:P([...to[1],to[0]+PI]),room})}
// 매장 입구: 지나는 사람 수를 셀 자리. 거닐다 서거나 이야기할 자리는 입구 2.6 m 밖
const gates=N&&S.plan?(S.plan.doors||[]).filter(v=>v[4]==='open'&&v[3]>=1.2&&nav.nearest(v[0],v[1],1.6)>=0).map(([x,z,a,w])=>[r3(x),r3(z),round(a*1e4)/1e4,r3(w)]):[],offGate=(p,r=2.6)=>gates.every(g=>hypot(g[0]-p[0],g[1]-p[1])>=r)
// 3-5 거닐다 설 자리 · 이야기 자리
if(deck43)for(const [x,y] of deck43['휠체어']){const p=[260+x,18-y];if(!nav.free(...p,.51)||nav.nearest(...p,1.25)<0)miss.push(['휠체어 자리가 좁음',{id:'휠체어',x:p[0],z:p[1],label:'',room:''}]);take(p)}
const walk=[],pairs=[]
for(const i of wide){if(walk.length>=70)break;const p=[nav.X[i],nav.Y[i]];if(offGate(p)&&clearOf(p,1.2)&&walk.every(o=>hypot(o[0]-p[0],o[1]-p[1])>3.2))walk.push(P([...p,rnd()*2*PI]))}
for(const i of wide){if(pairs.length>=10)break;const p=[nav.X[i],nav.Y[i]],a=rnd()*2*PI,q=[p[0]+sin(a)*1.02,p[1]+cos(a)*1.02]
 if(!offGate(p)||wcRings.some(r=>pip(q,r))||!clearOf(p,1.3)||!clearOf(q,1.3)||!nav.free(...q,.5)||nav.nearest(...q,1.25)<0||pairs.some(o=>hypot(o[0][0]-p[0],o[0][1]-p[1])<7))continue
 pairs.push([P([...p,a]),P([...q,a+PI])])}
if(look.length||N===6)for(const [i,k] of ['보안','미화','보안','미화'].entries()){const w=walk[floor((i+.5)*walk.length/4)];if(w)patrol.push({kind:k,q:w})}
// 3-6 퇴식구: 앞뒤 두 면
const returns=[]
// 앞(뚫린 쪽)이 먼저. 앞에 붙은 얇은 이름판(그려진 것 5 cm)에 걸려 못 서면 조금씩 물러서 서 봄. 뒤쪽은 앞에 한 자리도 없을 때만
// (12/27 광수 20:49 "음식 허공에 두네": 지하 1층 앞자리가 2 cm 모자라 빠지고 막힌 뒤쪽만 남아, 식판이 손님 등 뒤 허공에 놓였음)
for(const q of items.filter(q=>/퇴식|반납대/.test(q.label)&&!/주문대/.test(q.label))){let got=0;for(const s of [1,-1]){if(got)break;for(const k of [-1,1])for(const e of [.35,.38,.42,.47]){const p=[q.x+sin(q.a)*s*(q.d/2+e)+cos(q.a)*k*q.w*.277,q.z+cos(q.a)*s*(q.d/2+e)-sin(q.a)*k*q.w*.277];if(reach(p)){returns.push(P([...p,s>0?q.a+PI:q.a]));got++;break}}}if(q.label&&!got)miss.push(['반납할 앞자리가 없음',q])}
// 3-7 드나드는 곳: 승강기 문 앞(손님 쪽), 에스컬레이터는 게임이 바닥에 그리는 초록 화살표·진입 금지 자리
const portals=[]
function pip([x,z],r){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c}
// 승강기 문 자리·칸 이름, 에스컬레이터 줄·표시는 게임이 그릴 때 쓰는 함수(plaza.js lifts18)에서 그대로 받음
// 영화관 에스컬레이터(지하 1층·1층)는 commons.js 가 따로 만듦 → 그 자료(줄 rows)만 떼어 같은 함수에 넣음
const CINEMA=N>1?'[]':(()=>{const s=read('commons'),i=s.indexOf('function escalator20(zone){'),src=s.slice(i,s.indexOf('const pair=lifts18.runs(',i)),zone=N?'main':'gate'
 return `(()=>{const audit={escalators:[]},layer=()=>{},tally=()=>{};let R;${src.replace('function escalator20(zone){','{const zone='+JSON.stringify(zone)+';')};R=rows}const f=lifts18.runs(THREE,'${FL}',R,{k:.8824}).stats.floor;return f.map(m=>({...m,x:m.x+260,z:m.z+18,run:R.find(r=>m.id.startsWith(r.id+'.')),low:m.id.endsWith('아래')}))})()`})()
const LIFT=(()=>{/* 승강기·에스컬 */const three=fs.readFileSync(path.join(A26,'B5/src/three.js'),'utf8'),plaza=read('plaza'),env={console,Math,Map,Set,performance};env.window=env.globalThis=env.self=env;vm.createContext(env)
 vm.runInContext('var module,exports,define;'+three,env);vm.runInContext(read('glass26'),env);vm.runInContext(plaza.slice(plaza.indexOf('function lifts18('),plaza.indexOf('window.Show18=(()=>{')),env)
 return JSON.parse(vm.runInContext(`(()=>{const L=lifts18(THREE,'${FL}',new THREE.Group());return JSON.stringify({marks:[...L.way1910.floor,...(${CINEMA})],shafts:L.shafts,lanes:L.lanes.map(({treads,...o})=>o)})})()`,env))})()
const rp=p=>p.map(r3)
for(const h of LIFT.shafts)for(const f of h.faces){
 if(N===14||N===15?!/직원/.test(h.id):/직원|화물|비상/.test(h.id))continue
 const at=(o,u)=>[f.x+f.nx*o+f.nz*u,f.z+f.nz*o-f.nx*u],a=atan2(f.nx,f.nz)
 let side=null;for(const u of [.78,-.78,.68,-.68])for(const o of [.85,1,1.15])if(!side&&reach(at(o,u))&&nav.line(...at(o,u),...at(max(o,.9)+.35,0),.25)&&clearOf(at(o,u),.6))side=at(o,u)
 let mid=null;for(const o of [1.3,1.5,1.7])if(!mid&&reach(at(o,0)))mid=at(o,0)
 if(!side||!mid){if(reach(at(1,0))||reach(at(1.6,0)))miss.push(['승강기 앞이 좁음',{id:h.id,x:f.x,z:f.z,label:h.id,room:''}]);continue}
 take(side);take(mid)
 portals.push({id:h.id,type:'elevator',out:P([...side,atan2(f.x-side[0],f.z-side[1])]),path:[[...rp(side),0],[...rp(at(.35,0)),0],[...rp(at(-1.05,-.3)),0]]})
 portals.push({id:h.id,type:'elevator',pair:1,into:P([...mid,a]),path:[[...rp(at(-1.05,.3)),0],[...rp(at(.1,0)),0],[...rp(mid),0]]})
}
for(const m of LIFT.marks){
 const esc=cores.filter(c=>c.t==='esc').find(c=>pip([m.x,m.z],c.p)),info={id:m.id,x:m.x,z:m.z,label:m.id,room:''};if(m.y>.6)continue;/* 다른 높이 끝은 이 층 사람이 안 씀 */if(!esc&&!m.run){miss.push(['에스컬레이터 표시가 구역 밖',info]);continue}
 const q=m.id.split('.'),lane=m.run?{flat:m.low?m.run.flat:m.run.far,show:m.run.show??m.run.rise}:LIFT.lanes.find(l=>l.id===q[0]&&l.lane===+q[1]&&l.ascending===(q[2]==='U'))
 let k=0;while(k<4&&(esc&&pip([m.x+m.nx*k,m.z+m.nz*k],esc.p)||!reach([m.x+m.nx*k,m.z+m.nz*k])))k+=.05
 if(k>=4||!lane){miss.push(['에스컬레이터 앞이 막힘',info]);continue}
 const p=[m.x+m.nx*k,m.z+m.nz*k],a=atan2(m.nx,m.nz),s=(m.run?m.low:q[2]==='U')?1:-1,h=s>0?min(lane.show,3.3):min(lane.show,2.6),on=(d,y)=>[r3(m.x-m.nx*(d-lane.flat/2)),r3(m.z-m.nz*(d-lane.flat/2)),r3(y)]
 const pts=[[...rp(p),0],on(.05,.03),on(lane.flat-.35,.03),on(lane.flat,.03),on(lane.flat+h*Math.sqrt(3),.03+s*h)]
 take(p)
 if(m.enter)portals.push({id:m.id,type:'escalator',out:P([...p,a+PI]),path:pts,still:2})
 else portals.push({id:m.id,type:'escalator',into:P([...p,a]),path:pts.slice().reverse(),stillIn:2})
}
// 미디어아트관 안 계단(물길): 11층 스크린 옆 바닥 ↔ 12층 매표대 옆 복도. 오르는 사람은 동쪽(오른쪽), 내려오는 사람은 서쪽 손잡이 쪽. stair = 디딤 자리(발을 단마다 놓음, sim.js tread9)
if(N===11||N===12){const b=N===12?-4.2:0,Z=y=>r3(18-y),st={base:b,run:[[Z(53.06),0],[Z(57.53),2.1]],n:12,go:.27,rise:.175,top:.023,end:[Z(60.5),4.2]},up=(x,f)=>{const L=[[f,0],[52.86,0],[56.02,2.123],[57.36,2.123],[60.47,4.215],[N===12?62.4:60.9,4.2]].map(([y,h])=>[260+x,Z(y),r3(b+h)]);if(N===12)L.push([260+(x>9?9.72:x),Z(x>9?62.75:62.65),0]);return L}
 const foot=52.45,A=up(9.14,foot),B=up(8.50,foot).reverse(),low=x=>[260+x,Z(foot)],high=x=>x>9?[269.72,Z(62.75)]:[260+x,Z(62.65)],at=N===11?low:high
 for(const x of [9.14,8.50])if(!reach(at(x)))miss.push(['안 계단 앞이 막힘',{id:'계단',x:at(x)[0],z:at(x)[1],label:'안 계단',room:''}]);else take(at(x))
 portals.push(N===11?{id:'물길 계단.U',type:'escalator',stair:st,pace:.54,out:P([...low(9.14),PI]),path:A}:{id:'물길 계단.U',type:'escalator',stair:st,pace:.54,into:P([...high(9.14),PI]),path:A})
 portals.push(N===11?{id:'물길 계단.D',type:'escalator',stair:st,pace:.54,into:P([...low(8.50),0]),path:B}:{id:'물길 계단.D',type:'escalator',stair:st,pace:.54,out:P([...high(8.50),0]),path:B,line:[[8.5,62.65,0],[8.5,63.4,0],[8.5,64.15,0],[8.6,64.85,.6],[9.35,64.85,-PI/2],[10.1,64.85,-PI/2],[10.85,64.85,-PI/2],[11.6,64.85,-PI/2]].map(([x,y,a])=>P([260+x,Z(y),a]))})}
// 바깥 문: 문 안쪽 1.4 m 에서 문을 지나 바깥 3 m 까지 걸어 나감·들어옴
if(outer)for(const d of doors)if(d.pass&&d.w>=1.2)for(const s of [1,-1]){const n=[d.tz*s,-d.tx*s],on=o=>[d.x+n[0]*o,d.z+n[1]*o];if(!pip(on(.9),outer)||pip(on(-1.6),outer))continue
 const q=.25*min(d.w,2.4),at=(o,u)=>[d.x+n[0]*o+d.tx*u,d.z+n[1]*o+d.tz*u],a=atan2(n[0],n[1]);let k=1;while(k<3&&!(reach(at(k,q))&&reach(at(k,-q))))k+=.1;if(k>=3)continue
 portals.push({id:'문 '+r3(d.x-260)+','+r3(18-d.z),type:'escalator',door:1,out:P([...at(k,q),a+PI]),path:[[...rp(at(k,q)),0],[...rp(at(0,q)),0],[...rp(at(-3,q)),0]]},{id:'문들 '+r3(d.x-260)+','+r3(18-d.z),type:'escalator',door:1,into:P([...at(k,-q),a]),path:[[...rp(at(-3,-q)),0],[...rp(at(0,-q)),0],[...rp(at(k,-q)),0]]})}
// 3-9 문: 사람이 다가오면 열리는 자동문과, 직원이 카드를 대고 드나드는 문(서는 자리·안쪽 자리까지 곧은 길이 비었을 때만)
const allDoors=doors.map((d,i)=>({...doorRow(d,i),name:d.name,frm:d.raw?.frm||'',to:d.raw?.to||''})),ways=[]
for(const q of allDoors){const E=doors[q.i].leaf;if(N>1&&!q.live&&!E&&!doors[q.i].gate26)continue;if(q.kind==='slide'||q.kind==='swing'||q.kind==='held'){const {name,frm,to,...o}=q
  if(E){for(const k of ['h','go','half'])if(E[k])o[k]=E[k];if(q.kind==='swing'){if(N<16)o.free=1/* 다가온 사람 반대쪽으로 열림 */;if(/^card|카드/.test(name)){const rd=[1,-1].map(k=>k*(q.w/2+.16)).filter(t=>[1,-1].every(s=>nav.free(q.x+q.u[0]*t+q.n[0]*s*.17,q.z+q.u[1]*t+q.n[1]*s*.17,.03)));o.badge=1;o.rd=r3(rd[0]??q.w/2+.16)}}}
  ways.push(o);continue}
 const C=doors[q.i].card;if(q.kind!=='card'||!doors[q.i].raw&&!C||/^shaft/.test(q.name))continue
 if(C){q.u=[r3(cos(C.a)),r3(-sin(C.a))];q.n=C.n;q.pair=1}
 const lw=(q.w-.084)/q.pair;if(lw<.7||q.pair===2&&lw<.75)continue
 const at=(u,o)=>[q.x+q.u[0]*u+q.n[0]*o,q.z+q.u[1]*u+q.n[1]*o];let got=null
 for(const s of [1,-1])for(const leaf of q.pair===2?[1,-1]:[C?Math.sign(C.hu):E?.h||-1])if(!got){// s = 손님 길이 있는 쪽(+1 이면 문이 그쪽으로 열림). leaf = 여는 문짝(경첩이 +u 쪽이면 1)
  const mid=q.pair===2?leaf*(q.w/2-.042-lw/2):0,hu=C?C.hu:leaf*(q.w/2-.042),stand=E?.s?at(0,s*.6):s>0?at(hu-leaf*(lw+.34),.52):at(mid-leaf*.12,-.62)
  const far=[1.35,1.6,1.9,2.2,1.15].map(o=>at(mid,-s*o)).find(p=>nav.free(p[0],p[1],.3)),near2=at(mid,s*1.25)
  if(!far||!nav.free(...stand,.27)||nav.nearest(...stand,1.25)<0||!nav.free(...near2,.27)||nav.nearest(...near2,1.25)<0)continue
  // 카드 대는 곳: 문틀 옆 벽. 막이·선반에 가리지 않고 선 자리에서 손이 닿는 쪽
  const rd=[1,-1].map(k=>k*(q.w/2+.16)).filter(t=>nav.free(...at(t,s*.17),.04)&&nav.free(...at(t,s*.3),.06)&&hypot(...at(t,s*.12).map((v,i)=>v-stand[i]))<.95).sort((a,b)=>hypot(...at(a,0).map((v,i)=>v-stand[i]))-hypot(...at(b,0).map((v,i)=>v-stand[i])))[0]
  if(rd==null)continue
  let ok=true;for(let o=.42;o<1.36;o+=.08)for(const k of [1,-1])if(o<hypot(far[0]-at(mid,0)[0],far[1]-at(mid,0)[1])&&!nav.free(...at(mid,o*k),.24))ok=false
  if(s>0)for(let t=0;t<=1;t+=.1)if(!nav.free(stand[0]+(near2[0]-stand[0])*t,stand[1]+(near2[1]-stand[1])*t,.25))ok=false
  // 안에서 나올 때 서는 자리(안쪽이 당기는 쪽이면 문짝이 도는 자리 밖)
  const inn=E?.s?at(0,-s*.6):s>0?at(mid-leaf*.12,-.62):at(hu-leaf*(lw+.34),.52);if(!nav.free(...inn,.25))ok=false
  if(s<0)for(let t=0;t<=1;t+=.1)if(!nav.free(inn[0]+(at(mid,1.25)[0]-inn[0])*t,inn[1]+(at(mid,1.25)[1]-inn[1])*t,.24))ok=false
  if(ok)got={s,leaf,lw:r3(lw),mid:r3(mid),rd:r3(rd),stand:rp(stand),near:rp(near2),far:rp(far),inn:rp(inn)}}
 if(got){const {name,frm,to,...o}=q;ways.push({...o,...got,...(C?{hu:C.hu,rh:r3(C.w-.10),hy:1.03}:{}),...(E?.half?{half:1}:{}),...(E?.s?{slide:1,go:E.go}:{})})}}
fs.mkdirSync(path.join(ROOT,'lab/people/doors'),{recursive:true});fs.writeFileSync(path.join(ROOT,'lab/people/doors',FL+'.json'),JSON.stringify(allDoors).replace(/\},\{/g,'},\n{')+'\n')
if(!portals.some(p=>p.out)||!portals.some(p=>p.into))miss.push(['드나드는 곳이 없음',{id:'',x:0,z:0,label:'',room:''}])
// ───────────────────────── 4. 검사
// Move both references after sampling the aisle. Re-sampling every patrol and
// conversation because one chair moved would move unrelated people on the floor.
for(const [i,[dx,dz]] of shift41){
 const move=q=>{q[0]=r3(q[0]+dx);q[1]=r3(q[1]+dz)}
 move(chairRows[i])
 for(const q of [...rests,...seats])if(q[3]===i)move(q)
}
const scenes=upper&&UPPER.places({FL,N,S,wide,items,nav,seats0,rests,seats,look,clearOf,take,P,reach,patrol,walk,counters,doors})
// 14F: reserve the east side of the rail for the timed kitchen line.
// Watchers and the hand-off wait west of it. The opening stays clear.
if(N===14){
 const c=counters.find(v=>v.id==='28-직원 식당')
 if(c?.queue.length===3){
  const [x,z]=c.counter
  for(const q of look)if(q[4]===c.room&&q[0]>x-1.35&&q[0]<x&&Math.abs(q[1]-z)<3)q[0]=r3(x-1.955)
  c.queue[0][0]=r3(x-.785)
  c.queue[1][0]=r3(x-2.055)
  c.queue[2][0]=r3(x-2.875)
  for(const q of c.queue)q[1]=r3(z-3.02)
  c.home[1]=r3(z-3.79)
  c.pickup[0]=r3(x-1.945)
  c.pickup[1]=r3(z-1.44)
  // Keep the two-person stop outside the line leading out to the tables.
  for(const [a,b] of pairs)if(a[0]>x-3.85&&a[0]<x-3&&a[1]>z&&a[1]<z+4){
   a[0]=r3(x-2.89)
   a[2]=atan2(b[0]-a[0],b[1]-a[1]);b[2]=atan2(a[0]-b[0],a[1]-b[1])
  }
 }
}
const used=new Set([...look.map(l=>l[4]),...counters.map(c=>c.room)]),roomNo=[...used],rn=r=>roomNo.indexOf(r)
const near6=p=>p[0]>limits[0]-2&&p[0]<limits[2]+2&&p[1]>limits[1]-2&&p[1]<limits[3]+2
const near=q=>q[1]>limits[0]-2&&q[1]<limits[2]+2&&q[2]>limits[1]-2&&q[2]<limits[3]+2
// 손님 덩어리에서 1.6 m 안쪽 물건만 실어 보냄(뒷방 물건은 뺌)
const inReach=q=>{const r=hypot(q[3],q[4])/2+1.6,c=cos(q[5]),s=sin(q[5]);for(let x=q[1]-r;x<=q[1]+r;x+=.28)for(let z=q[2]-r;z<=q[2]+r;z+=.28){const i=nav.ids[nav.grid(x,z)];if(!(i>=0))continue;const a=nav.X[i]-q[1],b=nav.Y[i]-q[2];if(hypot(max(0,abs(c*a-s*b)-q[3]/2),max(0,abs(s*a+c*b)-q[4]/2))<1.3)return true}return false}
const staffAt=counters.flatMap(c=>[c.staff,c.chef].filter(Boolean)),keep=q=>near(q)&&(inReach(q)||staffAt.some(p=>hypot(p[0]-q[1],p[1]-q[2])<1.6+hypot(q[3],q[4])/2))
const outItems=dn.items.filter(q=>strict&&q[8]!=='yard'?near(q):keep(q)).map(q=>[q[0],q[1],q[2],r3(q[3]),r3(q[4]),round(q[5]*1e4)/1e4,r3(q[6]),q[7]&&used.has(q[7])?rn(q[7]):-1])
// 3-8 사람이 다루는 것(카트·바구니·기계·보관함…): 자리만 넘기고 쓰는 법은 store6.js
const GEAR=[['cart',/카트 보관|카트 돌려/],['basket',/장바구니 탑/],['pram',/유모차 보관/],['kiosk',/^주문 기계/],['water',/정수/],['locker',/^물품 보관함/],['bin',/분리수거함/],['lockpay',/보관함 여는/]]
const gear=N?[]:[...items,...S.objs.filter(v=>v[1].kind==='recy').map(([id,o])=>({id,x:260+o.basis[0],z:18-o.basis[1],w:o.basis[4],d:o.basis[5],a:atan2(o.basis[2],-o.basis[3]),h:o.h,label:'분리수거함',room:o.room}))].flatMap(q=>{const k=GEAR.find(([,r])=>r.test(q.label));if(!k||k[0]==='bin'&&q.kind)return [];if(q.x>400)q={...q,x:q.x-260,z:q.z-18};/* 덧댄 시설 파일은 게임 좌표를 그대로 씀 */return [{kind:k[0],id:q.id,label:q.label,x:r3(q.x),z:r3(q.z),w:r3(q.w),d:r3(q.d),a:round(q.a*1e4)/1e4,h:r3(q.h)}]})
// 의자마다 앉고 일어나는 길(seats9.js). 1 = 의자를 빼고 앉을 길이 없는 자리
const sit9={},sitMiss=[],eating=new Set(seats.map(q=>q[3]))
// 긴 의자 옆자리 간격이 반올림으로 0.4998 m 가 되면 둘이 앉아 있는 내내 '겹침'으로 셈(7층 208건). 0.504 m 로 1~2 mm 벌림
for(let k=0;k<3;k++)for(const L of [rests,seats])for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const p=L[i],q=L[j],d=hypot(p[0]-q[0],p[1]-q[1]);if(d<.49||d>=.5035)continue;const e=(.504-d)/2/d,u=(p[0]-q[0])*e,v=(p[1]-q[1])*e;p[0]=round((p[0]+u)*1e3)/1e3;p[1]=round((p[1]+v)*1e3)/1e3;q[0]=round((q[0]-u)*1e3)/1e3;q[1]=round((q[1]-v)*1e3)/1e3}
{const Q=[...seats,...rests,...desks.map(d=>d.seat)].filter(q=>q[3]>=0),find=E.planner9(nav,chairRows,Q,[...counters.flatMap(o=>[o.staff,o.chef,o.home,o.home2]),...desks.map(o=>o.staff),...hosts.map(o=>o.q)].filter(Boolean));let n=0,k=0,turned=0
 for(const q of Q){let row=chairRows[q[3]],p=find(q[3],q,row[6]);const c=seats0[q[3]]
  // 앞이 창·탁자에 바짝 붙은 등받이 없는 벤치: 반대쪽으로 돌아앉음(앞으로는 다리가 들어갈 틈이 없음)
  if(!p&&!c.back&&!eating.has(q[3])&&(c.bench||c.kind==='bench')&&(c.h<.56||N===14&&/벤치/.test(c.label))){const back=[...row],u=[q[0]-row[0],q[1]-row[1]];row[2]=arc(row[2]+PI);const v=[r3(row[0]-u[0]),r3(row[1]-u[1]),round(arc(q[2]+PI)*1e5)/1e5,q[3]];p=nav.free(v[0],v[1],.18,q[3])&&find(q[3],v,0);if(p){q[0]=v[0];q[1]=v[1];q[2]=v[2];turned++}else chairRows[q[3]]=back}
  if(p)chairRows[q[3]][6]=p.k;sit9[q[3]]=p||1;if(p)n++,k+=!!p.k;else{const c=seats0[q[3]];sitMiss.push([['붙박이','의자','높은 의자','바퀴 의자'][seatKind(c)],c.label||c.kind,(c.x-260).toFixed(1)+','+(18-c.z).toFixed(1)].join(' '))}}
 // 계산 줄·음식 기다리는 자리가 의자를 빼고 드나드는 길 0.5 m 안이면, 줄이 있는 동안 그 의자 사람이 의자를 빼다 만 채 갇힘(16층 계산대 옆 식탁 31초) → 그 칸부터 줄을 줄이고(두 칸은 남김) 기다림 자리는 뺌
 {const zone=Q.flatMap(q=>{const p=sit9[q[3]];if(!p||p===1||!eating.has(q[3]))return [];const c=chairRows[q[3]],k=cos(c[2]),z=sin(c[2]),L=[];for(const l of [p.pre,p.go,p.chair?p.chair.slice(0,2):[]])for(let i=0;i+1<l.length;i+=2)L.push([c[0]+k*l[i]+z*l[i+1],c[1]-z*l[i]+k*l[i+1]]);return L}),hit=q=>zone.some(v=>hypot(v[0]-q[0],v[1]-q[1])<.5);let cut=0,away=0
  for(const c of counters){const i=c.queue.findIndex((q,i)=>i>1&&hit(q));if(i>1){cut+=c.queue.length-i;c.queue.length=i}const w=c.wait.filter(q=>!hit(q));if(w.length>1||w.length===c.wait.length){away+=c.wait.length-w.length;c.wait=w}}
  if(cut+away)console.log('  의자 드나드는 길에 걸려 줄인 줄 '+cut+'칸 · 기다림 '+away+'자리')}
 // 옆으로 옮겨야 일어나는데 옆자리와 붙은 쉼 자리: 옆 사람이 일어날 때까지 못 나와 50초 갇힘(4층 신발 의자, 앞에 벽장) → 안 씀
 let hemmed=0;for(const q of rests){const p=sit9[q[3]];if(!p||p===1||!p.slide)continue;const x=q[0]+cos(q[2])*p.slide,z=q[1]-sin(q[2])*p.slide;if(Q.some(o=>o!==q&&hypot(o[0]-x,o[1]-z)<.4998)){sit9[q[3]]=1;hemmed++}}if(hemmed)console.log('  옆 사람에 막히는 쉼 자리 '+hemmed+'곳은 안 씀')
 console.log(`  앉는 길: ${n}/${Q.length} (빼서 앉는 의자 ${k}, 옆으로 옮겨 앉음 ${Object.values(sit9).filter(p=>p.slide).length}, 돌아앉은 벤치 ${turned}, 옆자리가 비어야 지나는 자리 ${Object.values(sit9).filter(p=>p.soft).length})${sitMiss.length?' · 길 없음 '+sitMiss.length+': '+sitMiss.slice(0,has('all')?999:5).join(' | '):''}`)}
const data={v:1,floor:FL,guests:GUESTS,hash:signature,ground:N===0?.022:N===1?.036:S.plan.h,
 D:{limits,...(dn.halves?{halves:1}:{}),boundary:dn.boundary,items:outItems,cores:dn.cores.map(p=>p.map(v=>v.map(r3))),chairs:chairRows.map(c=>[c[0],c[1],round(c[2]*1e4)/1e4,-1,c[4],c[5],c[6],c[7],...(c[8]?[c[8]]:[])]),privy:dn.privy.filter(r=>r.p.some(near6)),anchors:dn.anchors.map(p=>p.map(r3))},
 rooms:roomNo,
 F:{auto:1,sit9,...(upper?{}:(o=>Object.keys(o).length?{seatH:o}:{})(Object.fromEntries(seats0.flatMap((c,i)=>c.seen&&abs(c.seen-.451)>.015?[[i,c.seen]]:[])))),...(sky?{rise:sky.rise,outing:rests.flatMap((q,i)=>q[3]>=0&&seats0[q[3]].room==='하늘 마당'?[i]:[])}:{}),only:Object.fromEntries(Object.entries({look,rests}).map(([k,l])=>[k,Object.fromEntries(l.map((q,i)=>[i,k==='rests'&&sit9[q[3]]===1?'A'/* 물건을 안 뚫고는 앉을 수 없는 자리는 안 씀 */:sexAt(q)]).filter(v=>v[1]&&!(k==='rests'&&v[1]==='S'/* 스크린 보는 의자는 누구나 */)).map(v=>[v[0],v[1]==='A'?'X':v[1]]))])),...(scenes?{upper:scenes}:{}),...(retail?{retail:true}:{}),...(strict?{entrance:roomNo.map(id=>widths[id]||1)}:{}),roomNames:roomNo,counters:counters.map(c=>({...c,room:rn(c.room)})),seats,rests,desks:desks.map(d=>({...d,room:rn(d.room)})),look:look.map(l=>[...l.slice(0,4),rn(l[4])]),pairs,walk,...(N===11||N===12?{film:{want:N===11?14:11,near:N===11?0:6,stand:look.flatMap((l,i)=>rn(l[4])===rn('샘의 방')&&deck43&&N===12?[i]:[])},linger:rests.filter(q=>q[3]>=0&&/미디어아트관|샘의 방/.test(seats0[q[3]].room)).map(q=>q[3])}:{}),...(deck43?{wheels:deck43['휠체어'].map(([x,y,u,v])=>P([260+x,18-y,atan2(u,-v)]))}:{}),portals,returns,...(gates.length?{gates}:{}),...(gear.length||retail?{gear}:{}),...(hosts.length?{hosts:hosts.map(h=>({...h,room:rn(h.room)}))}:{}),patrol,...(ways.length?{doors:ways}:{})}}
data.P={minutesPerSecond:.8,open:630,last:1170,close:1200,schedule:'continuous',returnCapacity:6,
 times:{...JSON.parse(fs.readFileSync(path.join(ROOT,'lab/people/data/places.json'))).times,eat:[120,200,300],sit:[8,16,32],chat:[6,12,22],ride:[4,5,6]}}
console.log(`[${FL}] 걷는 칸 ${nav.N} (${Date.now()-t0} ms) · 계산대 ${counters.length}곳(밥집 ${counters.filter(c=>c.food).length}) · 먹는 의자 ${seats.length} · 쉬는 자리 ${rests.length} · 구경 자리 ${look.length}/${shows.length}가구 · 드나드는 곳 ${portals.length} · 퇴식 ${returns.length} · 거닐기 ${walk.length} · 이야기 ${pairs.length}`)
{const n={};for(const d of allDoors)n[d.kind]=(n[d.kind]||0)+1;console.log('  문 '+Object.entries(n).map(v=>v.join(' ')).join(' · ')+' | 움직이는 문 '+ways.length+'(직원 카드문 '+ways.filter(w=>w.kind==='card').length+')')}
console.log(`  손님이 못 가는 의자 ${cut} (직원 방) · 직원 의자 ${staffSeat} · 닫힌 문 ${doors.filter(d=>!d.pass&&!d.ev).length} · 열린 문 ${doors.filter(d=>d.pass).length}`)
if(miss.length){console.log(`  자동으로 못 뽑은 자리 ${miss.length}:`);const g={};for(const [w,q] of miss)(g[w]||=[]).push(`${q.id}·${(q.label||'').slice(0,16)}@${(q.x-260).toFixed(1)},${(18-q.z).toFixed(1)}`);for(const k in g)console.log('   - '+k+' '+g[k].length+': '+g[k].slice(0,has('all')?999:8).join(' | ')+(g[k].length>8&&!has('all')?' …':''))}
if(opt('cells'))fs.writeFileSync(opt('cells'),JSON.stringify({X:[...nav.X],Y:[...nav.Y],items:dn.items,chairs:chairRows,data}))
fs.mkdirSync(path.join(ROOT,'lab/people/floors'),{recursive:true})
const out=path.join(ROOT,'lab/people/floors',FL+'.json')
const write=(file,body)=>{const temp=file+'.'+process.pid+'.tmp';fs.writeFileSync(temp,body);fs.renameSync(temp,file)}
write(out,JSON.stringify(data))
// 게임 10분 × 시작값
let bad=0,tc=null,F17=null,D17k=null;const all=[],TD=(()=>{try{const w={};new Function('window',read('people-touch-'+FL))(w);return w.PEOPLE_TOUCH[FL]}catch(e){return null}})()
if(has('make')&&(MIN<=0||SEEDS<=+(opt('from')||0)||retail&&!TD))throw Error('검사 시간·시작값 또는 people-touch-'+FL+' 자료가 없습니다')
for(let k=+(opt("from")||0);k<SEEDS;k++){
 // 게임이 8~10층에 넣는 놀이 자리(moments17)까지 얹어서 시험(12/27: 이걸 빼고 시험해서 게임에서만 사람이 꺼졌음)
 // 게임(game.js open)처럼 자리표를 시작값마다 새로 베껴 씀: 엔진이 자리마다 임자를 적어 두어, 같은 자료를 이어 쓰면 두 번째 판부터 거닐 자리가 모두 '찬 것'이 되어 순찰 직원이 의자 앞에 3분 내내 서 있었음(16층 57초 갇힘)
 F17=F17||data.F;D17k=D17k||data.D;data.F=structuredClone(F17);data.D=structuredClone(D17k)
 if(/^(8|9|10)F$/.test(FL)){globalThis.window=globalThis;let D17=null;const q=read('moments17-'+FL).replace('\nD.prepare=prepare','\nD.prepare=prepare;globalThis.D17=D');vm.runInThisContext(q);globalThis.D17.prepare(data.F)}
 const rules=require('./page_rules.cjs').load()/* 화면과 같은 규칙(시작값마다 새로) */
 const store=TD&&data.F.gear?E.createStore6(data.F,{ground:data.ground,floor:FL}):null,s=E.simulation({[FL]:data.D},{...data.P,floors:{[FL]:data.F}},GUESTS,121921+k*977,has('log')?2:true,null,FOLK,TD?{family:has('family'),touch:tc=E.createTouch(JSON.parse(JSON.stringify(TD)),{onMove:(...v)=>store?.X.moved(...v)}),carry:(a,bag)=>E.carry6(a,strict?{floor:FL,bag,ground:data.ground,female:(FOLK||[])[a.face6]==='F'}:{floor:FL,bag}),ext:store?E.serve26(store,{ground:data.ground}):undefined,play:PLAY,food:data.F.gear&&!data.F.retail?E.createFoodhall({[FL]:data.D},{...data.P,floors:{[FL]:data.F}},{ground:data.ground,female:a=>(FOLK||[])[a.face6]==='F'}):null}:{family:has('family'),play:PLAY}),f=s.frames[FL],T0=Date.now(),v={n:0,cut:0,states:{}},unreach=new Set()
 rules.live(s,FL)
 for(const [n,list] of Object.entries({계산줄:f.shops.flatMap(o=>[...o.queue,...o.wait,o.pickup]),의자:data.F.seats,쉼:data.F.rests,구경:data.F.look,나감:data.F.portals.map(p=>p.out)}))for(const q of list)if(q&&!q.off6&&f.nav.nearest(q[0],q[1],1.25,q[3],q[3]>=0?.18:0)<0)unreach.add(n+' '+q.slice(0,2))
 const film9={sit:[],see:[]};let mx=0,err=null,satMid=0;const crowd=Array(10).fill(0),crowd3=Array(15).fill(0);const knees=new Map(),face=FACING.tracker(),wrong={},rounds={},judge=opt('against')?(Q=>Q.judge(Q.load(path.join(opt('against'),FL+'_자국.bin.gz')),dn,doors))(require('./people_drawn.cjs')):null,sunk={n:0,all:0,at:{}};const real={n:0,body:0,tray:0,squat:0,twin:[0,0,0],near:[0,0,0],worst:9};const sat0=f.open.filter(v=>v.owner).length,front={in:0,bad:0}
 try{for(let i=0;i<MIN*60*20;i++){rules.tick(1/20);s.advance(1/20,FL,true);if(process.env.DOORDBG&&s.ways)for(const a of s.active)if(a.lock?.log&&!a.dbg7){a.dbg7=1;let q=null,bd=9;for(const w of s.ways.all){const d=hypot(w.x-a.x,w.z-a.y);if(d<bd){bd=d;q=w}}{const H=[];for(let k=0;k<6;k++)H.push(+s.ways.hold(a));const o=a.f.nav.near(a.x+(a.wx||0)*.3,a.y+(a.wz||0)*.3,a,.5);console.log('   hold×6',H.join(''),'blocked',a.blocked,'frozen',a.frozen,'goal',a.goal&&a.goal.slice(0,2).map(v=>+v.toFixed(2)),'via',a.via&&a.via.slice?.(0,2),'앞사람',o&&[o.id,o.role,o.state,o.ghost,+o.x.toFixed(2),+o.y.toFixed(2)],'free앞',a.f.nav.free(a.x+(a.wx||0)*.15,a.y+(a.wz||0)*.15,.265),'xy',+a.x.toFixed(2),+a.y.toFixed(2))}console.log('  문 갇힘',a.id,a.state,'wait9w',a.wait9w?.i,'pre9',a.pre9,'leaf9',a.leaf9,'wx',a.wx,a.wz,'wait9',a.wait9,'|',q&&JSON.stringify({i:q.i,kind:q.kind,free:q.free,h:q.h,N:+((a.x-q.x)*q.n[0]+(a.y-q.z)*q.n[1]).toFixed(2),T:+((a.x-q.x)*q.u[0]+(a.y-q.z)*q.u[1]).toFixed(2),v:+q.v.toFixed(2),goal:q.goal,dir:q.dir,claim:q.claim&&[q.claim.a.id,q.claim.sg,+(s.clock-q.claim.t).toFixed(1)],opener:q.opener&&[q.opener.a.id,+(s.clock-q.opener.t).toFixed(1),q.opener.on],ok7:q.ok7,block7:q.block7,hit7:q.hit7,jam:q.jam,rev7:q.rev7?.id,wait7:q.wait7}))}if(tc){tc.advance(s.clock);if(store||strict)for(const [id,q] of tc.acts)s.roster[id-1].reach6=q.sample(s.clock,{});if(strict?s.clock-(v.lastFill||0)>4:i%200===0){v.lastFill=s.clock;for(const q of tc.needs(s.clock,45))tc.fill(q)}}mx=max(mx,f.total);if(i%10===0&&i>200)for(const g of f.gates){let n=0,n3=0;for(const a of s.active)if(a.f===f&&a.role==='guest'&&!/^(look|sit|pay|line|bag|order|eat|menu)$/.test(a.state)){const d=hypot(a.rx-g.x,a.ry-g.z);if(d<2)n++;if(d<3.5)n3++}crowd[min(n,9)]++;crowd3[min(n3,14)]++}if(i===floor(MIN*600))satMid=f.open.filter(v=>v.owner&&v.owner.state==='eat').length
  if(f.family6)for(const g of f.family6.groups){const a=g.lead,q=g.t6||(g.t6={go:0,n:0,hand:0,cut:0});q.n++;q.go+=hypot(a.x-a.px,a.y-a.py)/2.5;if(g.plan.hand&&hypot(g.kids[0].rx-a.rx,g.kids[0].ry-a.ry)<.8)q.hand++
   if(a.pram6)for(const u of [.55,.82,1.12])if(!f.nav.free(a.rx+sin(a.pram6.ry)*u,a.ry+cos(a.pram6.ry)*u,.2)){q.cut++;break}} // 그려지는 유모차가 벽·매대에 닿나
  if(strict&&has('log')&&i%600===0)console.log('시뮬레이션',i/20,'초, 경과',(Date.now()-T0)/1000)
  for(const a of s.active)if(a.f===f){const w=a.kid6||a.wc33&&/[AN]/.test(f.nav.privyAt(a.rx,a.ry))?'':f.nav.privyAt(a.rx,a.ry);if(w&&w!=='N'&&w!=='S'){const x=s.sexOf(a);if(w!=='A'&&x!==w||w==='A'&&a.role==='guest'&&!a.goal&&a.state!=='sit'&&!(a.state==='look'&&a.slot)/* 가족 화장실 안 놀이 자리에 일부러 온 사람은 괜찮음 */){if(process.env.WHO&&!wrong[0])console.log('누구',a.id,a.role,s.clock.toFixed(1),String(a.goal),a.rx.toFixed(2),a.ry.toFixed(2),a.x.toFixed(2),a.y.toFixed(2),f.nav.privyAt(a.goal?.[0],a.goal?.[1]),a.yielding,!!a.via,a.blocked.toFixed(1));const k=(x||a.role)+'→'+w+' '+a.state+(has('log')?'@'+(a.rx-260).toFixed(0)+','+(18-a.ry).toFixed(0):'');if(rules.on&&a.role==='patrol')rounds[k]=(rounds[k]||0)+1/* 화장실 점검표를 쓰러 도는 직원(audit38B 06-calendar). 따로 적기만 함 */;else wrong[k]=(wrong[k]||0)+1}}}
  // 스크린을 가리는 사람: 앉을 자리가 갈 곳이 아닌데 스크린 앞·의자 줄 사이로 들어왔거나, 앉았다 일어난 뒤 25초 넘게 머문 사람
  if(f.film&&(film9.i=(film9.i||0)+1)%100===0){film9.sit.push(s.active.filter(a=>a.f===f&&a.slot?.film&&a.state==='sit').length);film9.see.push(s.active.filter(a=>a.f===f&&a.slot?.film&&a.state==='look').length)}
  if(watch.length)for(const a of s.active)if(a.f===f){const in47=(x,z)=>sight.some(p=>E.inside(p,x,z)),at=in47(a.rx,a.ry)&&[[.15,0],[-.15,0],[0,.15],[0,-.15]].every(q=>in47(a.rx+q[0],a.ry+q[1])||!f.nav.free(a.rx+q[0],a.ry+q[1],.01));if(!at){if(a.watch47&&(a.gone47=(a.gone47||0)+.05)>5)a.watch47=null;continue}a.gone47=0/* 자리에서 막 나온 사람이 5초 안에 비켜 서며 끝을 다시 디디는 것은 '나오는 중' */;/* 가장자리를 반 칸(15 cm) 안으로 스친 걸음은 안 셈 */
   const w=a.watch47||=(front.in++,{ok:a.role==='guest'&&(a.state==='sit'||a.state==='toBench'&&!!a.goal&&f.nav.privyAt(a.goal[0],a.goal[1])==='S'),t:0,hit:0});w.t=/^(sit|toBench)$/.test(a.state)?0:w.t+.05
   if((!w.ok||w.t>25)&&!w.hit){w.hit=1;front.bad++;if(front.bad<6)console.log('     스크린 가림',a.id,a.role,a.state,s.clock.toFixed(0)+'초',(a.rx-260).toFixed(1),(18-a.ry).toFixed(1),'갈 곳',a.goal?.slice(0,2).map((v,k)=>k?(18-v).toFixed(1):(v-260).toFixed(1)).join(',')||'-',w.ok?'머묾':'')}}
  if(judge&&i%4===0)for(const a of s.active)if(a.f===f&&/^(guest|employee|patrol|server)$/.test(a.role)/* 둥근 안내대·주방 안에 서 있는 직원은 뺌(사진으로 확인) */&&!(a.sit4>.02)&&!(a.chair>=0)&&!a.door7){sunk.all++;if(judge(a.rx,a.ry)>2){sunk.n++;const k=(a.rx-260).toFixed(0)+','+(18-a.ry).toFixed(0);sunk.at[k]=(sunk.at[k]||0)+1}}
  if(process.env.TRACE){const [id,t0,t1]=process.env.TRACE.split(',').map(Number),a=s.active.find(a=>a.id===id);if(a&&s.clock>=t0&&s.clock<=t1)console.log('따라가기',s.clock.toFixed(2),a.state,'몸',a.rx.toFixed(3),a.ry.toFixed(3),a.ra.toFixed(2),'계산',a.x.toFixed(3),a.y.toFixed(3),a.a.toFixed(2),'갈 곳',a.goal?.slice(0,3).map(v=>v.toFixed(2)).join(' ')||'-','속도',a.speed.toFixed(2),'막힘',a.blocked.toFixed(1)+'/'+a.frozen.toFixed(1),'비킴',a.yielding|0,'돌길',a.via?a.via.length:'-',(k=>k>=0?'칸 '+[f.nav.X[k],f.nav.Y[k]].map(v=>v.toFixed(2))+' 남은 '+(a.field?.[k]??'-'):'칸 없음')(f.nav.ids[f.nav.grid(a.x,a.y)]>=0?f.nav.ids[f.nav.grid(a.x,a.y)]:f.nav.nearest(a.x,a.y,1.25)))}
  for(const a of s.active)if(a.f===f&&!a.slide7)face.feed(a.id,s.clock,a.rx,a.ry,a.ra,FACING.kindOf(a),!(a.sit4>.1))
  // x 순서로 폭을 좁혀 각 쌍을 한 번만 비교한다. 모든 20 Hz 표본에서 40 cm 겹침과 벽 검사.
  const people=strict?s.active.filter(a=>a.f===f).sort((a,b)=>a.rx-b.rx):s.active
  if(strict||i%10===0)for(let ai=0;ai<people.length;ai++){const a=people[ai];if(a.f!==f)continue;v.n++;const ch=a.chair>=0?a.chair:a.pull4?a.pull4.index:-1;
   real.n++;const T6=a.tray&&a.sit4<.3,tx=a.rx+sin(a.ra)*.40,tz=a.ry+cos(a.ra)*.40;if(offSeat(a,f,s)){real.squat++;if(real.squat<(process.env.SQ||4))console.log('의자 밖에서 앉음',a.id,a.state,a.chair,a.sit4.toFixed(2),a.rx.toFixed(2),a.ry.toFixed(2),a.seat9?.list[a.seat9.n]||'')}
   for(let bi=strict?ai+1:0;bi<people.length;bi++){const b=people[bi];if(b===a||b.f!==f)continue
    if(strict&&b.rx-a.rx>(i%10?1.3:6))break
    if(strict&&abs(a.ry-b.ry)>(i%10?1.3:6))continue
    const d=hypot(a.rx-b.rx,a.ry-b.ry);if((!strict||i%10===0)&&d<6&&a.role==='guest'&&b.role==='guest'&&(strict||b.id>a.id))for(const [k,R] of [1.5,3,6].entries())if(d<R){real.near[k]++;if(a.face6===b.face6&&a.face6!=null)real.twin[k]++}
    if(d<1&&(strict||b.id>a.id))for(const [p,q] of [[a,b],[b,a]])if(p.sit4>.97&&!p.goal&&!(p.chair<0)&&!(p.fam6&&p.fam6===q.fam6)&&[[-.08,.43],[.08,.43],[-.08,.33],[.08,.33]].some(([u,v])=>hypot(p.rx+cos(p.ra)*u+sin(p.ra)*v-q.rx,p.ry-sin(p.ra)*u+cos(p.ra)*v-q.ry)<.17)){const k=p.id+'·'+q.id;if(!knees.has(k)){knees.set(k,[s.clock.toFixed(1),p.state,'의자 '+p.chair,q.role,q.state,q.goal?'걷는 중':'섬',q.chair,q.exitChair,'앞 '+((q.rx-p.rx)*sin(p.ra)+(q.ry-p.ry)*cos(p.ra)).toFixed(2),(q.rx-260).toFixed(1)+','+(18-q.ry).toFixed(1)].join(' '))}}
    if(d<1.2){if(strict||b.id>a.id){real.worst=min(real.worst,d);if(d<.40){real.body++;if(has('log')&&real.body<9)console.log('몸 겹침',s.clock.toFixed(2),a.id,a.role,a.state,b.id,b.role,b.state,d.toFixed(3),'계산 거리',hypot(a.x-b.x,a.y-b.y).toFixed(3),'밀림',hypot(a.rx-a.x,a.ry-a.y).toFixed(2),hypot(b.rx-b.x,b.ry-b.y).toFixed(2),a.chair,b.chair,a.exitChair,b.exitChair)}}if(T6&&b.sit4<.3&&hypot(tx-b.rx,tz-b.ry)<.27){real.tray++;if(has('log'))console.log('쟁반',a.state,a.goal?1:0,b.state,b.goal?1:0,d.toFixed(2),(arc(a.ra-a.a)).toFixed(2))}}}
   if(!a.slide7&&!f.nav.free(a.rx,a.ry,f.nav.tight(a.rx,a.ry,ch)?.165:.19,ch,!!a.slide9/* 앉은 채 같은 긴 의자 위에서 옮길 때 */)){if(has('log')&&v.cut<5)console.log('화면 충돌',s.clock,a.id,a.state,[a.rx,a.ry,a.x,a.y,a.px,a.py,ch,a.prevChair])
    v.cut++;v.states[a.state]=(v.states[a.state]||0)+1}}}}catch(e){err=e.stack.split('\n').slice(0,4).join(' ')}
 if(f.film){const by=l=>Array.from({length:Math.ceil(l.length/12)},(_,i)=>{const q=l.slice(i*12,i*12+12);return Math.min(...q)+'~'+Math.max(...q)}).join(' ');console.log(`     영상·샘 앞에 앉은 사람(1분마다 가장 적게~많게) ${by(film9.sit)} · 서서 보는 사람 ${by(film9.see)}`)}
 if(watch.length)console.log(`     스크린 앞·의자 줄 사이: 들어온 사람 ${front.in}, 앉으러 가지 않는데 지나거나 선 사람 ${front.bad}`)
 const r=s.report(),no=front.bad+Object.values(wrong).reduce((a,b)=>a+b,0)+r.wall+r.swept+r.touch+r.jump+r.invalid+unreach.size+(err?1:0)+real.squat/* 의자 밖에서 앉은 자세 */+(strict?v.cut+real.body+(tc?.audit()||0):v.cut>v.n*.0005?1:0)+(process.env.KNEE==='0'?0:knees.size)/* 앉은 사람 무릎·발에 남의 몸이 닿음(몸 검사 body_check 와 같은 0.17 m) */+(face.n>3&&face.n/Math.max(1,face.report().걸은분)>.03?1:0)/* 옆걸음: 걸은 33분에 한 건보다 많으면 */+(judge&&sunk.n>sunk.all*.0005?1:0)/* 그려진 물건에 파묻힘 */;if(no)bad++
 console.log(`  시작값 ${k+1}: ${no?'불합격':'합격'} | 몸통이 벽·물건 뚫음 ${r.wall} · 겹침 ${r.touch+r.swept} · 순간이동 ${r.jump} · 30초 갇힘 ${r.invalid} · 길 안 닿는 자리 ${unreach.size}${f.nav.strays?' · 길 밖에서 되돌아 나온 걸음 '+f.nav.strays:''} | 그리는 몸이 파고듦 ${v.cut}/${v.n}${v.cut?JSON.stringify(v.states):''} | 가장 오래 막힘 ${r.peakWait.toFixed(1)}s · 다시 정함 ${JSON.stringify(r.replans)}`)
 console.log(`     진짜 겹침(그리는 몸으로 잼, ${real.n}번 중): 몸통끼리 0.40 m 안 ${real.body} (가장 가까움 ${real.worst.toFixed(2)} m) · 쟁반이 남의 몸에 닿음 ${real.tray} · 앉은 다리에 몸이 닿음 ${knees.size} · 의자에 오기 전 앉음 ${real.squat} · 이웃 둘이 같은 얼굴일 비율 1.5·3·6 m 안 ${real.near.map((n,k)=>(100*real.twin[k]/max(1,n)).toFixed(1)).join('·')}%`);console.log(`     앉아 먹는 사람 처음 ${sat0} 가운데 ${satMid} 끝 ${f.open.filter(v=>v.owner&&v.owner.state==='eat').length} / 의자 ${f.open.length}`);const mv=Object.entries(r.events).filter(e=>e[0].startsWith('동작 '));if(mv.length)console.log('     동작 '+mv.map(e=>e[0].slice(3)+' '+e[1]).join(' · '));console.log(`     직원 ${s.roles} + 손님 ${GUESTS} (층에 가장 많이 ${mx}명) · 식사 끝 ${r.done} · 계산 ${r.events.pay||0} · 구경 ${r.events.look||0} · 물건 만짐 ${['back','bag','feel'].map(k=>({back:'보고 놓음',bag:'담음',feel:'만지기'})[k]+' '+(r.events['만짐 '+k]||0)).join(', ')}${tc?' 주인 어긋남 '+tc.audit():''} · 나감 ${Object.values(r.transfer).reduce((a,b)=>a+b,0)} · 계산 시간 ${Date.now()-T0} ms${err?' · 오류 '+err:''}`)
if(judge)console.log(`     그려진 물건에 파묻힘(화면 자국으로 잼) ${sunk.n}/${sunk.all} ${(100*sunk.n/Math.max(1,sunk.all)).toFixed(3)}% `+Object.entries(sunk.at).sort((a,b)=>b[1]-a[1]).slice(0,8).map(v=>v.join('×')).join(' '));if(Object.keys(rounds).length)console.log('     화장실 점검 도는 직원(세지 않음) '+JSON.stringify(rounds));if(Object.keys(wrong).length)console.log('     !! 남녀 자리 어긋남 '+JSON.stringify(wrong));console.log('     옆걸음 '+JSON.stringify(face.report(has('log')?12:3)));if(f.sealed6)console.log('     직원 뒤라 못 나오는 칸 '+f.sealed6[0]+' · 뺀 자리 '+f.sealed6[1]);for(const [k,v] of [...knees].slice(0,8))console.log('     다리에 닿음 '+k+' '+v);for(const q of r.stuck)console.log('     갇힘 '+JSON.stringify(q))
 if(strict){
  const row={floor:FL,seed:121921+k*977,seconds:MIN*60,guests:scenes?.staffOnly?0:GUESTS,staff:s.roles+(scenes?.staffOnly?GUESTS:0),done:r.done,peak:mx,cells:f.nav.N,wall:r.wall,swept:r.swept,touch:r.touch,invalid:r.invalid,jump:r.jump,unreachable:unreach.size,rendered:v.n,cut:v.cut,overlap:real.body,tray:real.tray,earlySit:real.squat,closest:real.worst,wait:r.peakWait,events:r.events,transfer:r.transfer,ownership:tc?.audit(),error:err,pass:!no}
  console.log('CHECK '+JSON.stringify(row))
 }
 if(f.gates.length){const t=crowd.reduce((a,b)=>a+b,0)||1;console.log(`     입구 ${f.gates.length}곳 2 m 안 사람 수(물건 보는 사람 빼고): 6명부터 ${(100*crowd.slice(6).reduce((a,b)=>a+b,0)/t).toFixed(2)}% · 5명 ${(100*crowd[5]/t).toFixed(2)}% · 가장 많이 ${crowd.findLastIndex(n=>n)}명 · 3.5 m 안 가장 많이 ${crowd3.findLastIndex(n=>n)}명, 8명부터 ${(100*crowd3.slice(8).reduce((a,b)=>a+b,0)/t).toFixed(2)}% · 비켜 기다림 ${r.events['입구에서 비켜 기다림']||0}`)}
 if(f.family6)console.log('     가족 '+f.family6.groups.map(g=>g.plan.lead+(g.plan.pram?'+유모차':g.plan.belt?'+아기띠':'')+' 아이 '+g.kids.length+' 걸은 길 '+g.t6.go.toFixed(0)+' m'+(g.plan.hand?' 손잡음 '+(100*g.t6.hand/g.t6.n).toFixed(0)+'%':'')+(g.lead.pram6?' 유모차가 물건에 닿음 '+(100*g.t6.cut/g.t6.n).toFixed(2)+'%':'')).join(' · ')+' · 가장 멀리 떨어짐 '+(f.family6.stat.far||0).toFixed(1)+' m, 3 m 넘게 떨어진 시간 '+(f.family6.stat.apart||0).toFixed(1)+'초 · 어른이 기다림 '+f.family6.stat.wait+' · 다시 정함 '+f.family6.stat.again+' · 유모차 제자리 돌림 '+f.family6.stat.pivot)
 if(unreach.size)console.log('     '+[...unreach].slice(0,6).join(' | '))
}
// 게임에 든 묶음(packs/people-층.js)이 이 자료와 같은가. --ci 면 다를 때 불합격
if(F17){data.F=F17;data.D=D17k}
if(!has('make')){let old=null;try{const w={};new Function('window',read('people-'+FL))(w);old=w.PEOPLE_FLOOR[FL]}catch(e){}const k=old&&['D','F','P','rooms'].filter(k=>JSON.stringify(old[k])!==JSON.stringify(JSON.parse(JSON.stringify(data))[k]));if(!old||k.length){console.log('  !! 게임에 든 people-'+FL+'.js 가 지금 자료와 다름: '+(k||['없음']).join(', ')+' → --make 로 다시');if(has('ci'))bad++}}
console.log(!SEEDS?'추출만 (검사 전)':bad?`불합격 (${FL})`:`합격 (${FL})`,'·',path.relative(ROOT,out),(fs.statSync(out).size/1024).toFixed(0)+' KB')
if(has('make')&&!bad&&MIN>0&&SEEDS>0){const f=path.join(A26,'packs/people-'+FL+'.js');write(f,`/* 사람 자리 자료 — tools/people_floor.cjs 가 만듦(손으로 고치지 않음). 원본 ${pack}.js 지문 ${data.hash} */\n(window.PEOPLE_FLOOR||={})["${FL}"]=${JSON.stringify(data)};\n`);console.log('썼음',path.relative(ROOT,f))}
process.exit(bad?1:0)
