#!/usr/bin/env node
// 계단판 검사(광수 12/28 19:25 "계단 밑에 공고리가 없네", 장부 42): node tools/stair_plate_check.js [a26 폴더]
// 화면에 그리는 조각 그대로 재서, 디딤판이 밑판 없이 떠 있거나 단끼리 틈이 난 계단을 찾는다.
// ① 11·12층 안 계단: 줄마다 콘크리트 계단판(직각 두께 15~18 cm)·12층 바닥 끝 보·이어진 계단참, 챌판이 콘크리트와 같은 면이 아닐 것
// ② 영화관 네모 돌음계단 ③ 1→2층 서쪽·동쪽 6단 ④ 모든 계단실(직원·피난·지하·옥상·중정·서쪽 카페) ⑤ 8층 둥근 계단: 단끼리 이어짐(겹침 1 cm 이상)
const fs=require('fs'),path=require('path'),root=path.resolve(process.argv[2]||path.join(__dirname,'../lab/gpt/a26'))
const read=f=>fs.readFileSync(root+'/'+f,'utf8'),bad=[],say=(n,t)=>bad.push(n+' | '+t);let lines=0,treads=0
const cutOut=(s,a,b,n)=>{const i=s.indexOf(a),j=i<0?-1:s.indexOf(b,i);if(j<0){say(n,'그리는 곳을 못 찾음 — 검사를 새 코드에 맞출 것');return ''}return s.slice(i,j)}
// 단끼리 이어짐: 오르는 차례의 상자 [밑, 위]
const joined=(n,list)=>{lines++;treads+=list.length;if(list.length<2)return say(n,'단을 못 찾음');let gap=0
 for(let i=1;i<list.length;i++)if(list[i-1][1]-list[i][0]<.01)gap++
 if(gap)say(n,`밑판 없이 떨어진 단 ${gap}곳`)}
// ① 미술관
{const src=cutOut(read('packs/retail-upper.js')," const dz=f===12?-4.2:0\n",' if(d.media20','11·12층 안 계단')
 for(const f of src?[11,12]:[]){
  const dz=f===12?-4.2:0,boxes=[],plates=[]
  const T={BufferGeometry:class{constructor(){this.a={}}setAttribute(k,v){this.a[k]=v}setIndex(i){this.i=i}},Float32BufferAttribute:class{constructor(a){this.array=a}},Mesh:class{constructor(g){this.geometry=g;this.userData={}}}}
  const box=(x,y,z,w,d,t,c)=>{const o={x,y,z:z-dz,w,d,t,c,userData:{}};boxes.push(o);return o},any=()=>({userData:{}})
  const C={add:o=>{plates.push(o.geometry);return o},mtl:c=>c,bar:any}
  const {cos,sin,atan2,min,max,hypot,abs,PI}=Math
  new Function('f','h','C','T','box','cyl','Q','walnut','ash','brass','cos','sin','atan2','min','max','hypot','abs','PI',src)(f,0,C,T,box,any,{stairs:0},'챌','나','황',cos,sin,atan2,min,max,hypot,abs,PI)
  const runs=[['서 아래',8.8,53.06,1,0],['서 위',8.8,57.53,1,2.1],['동 아래',66.7,51.4,1,0],['동 위',68.3,54.37,-1,2.1]]
  for(const [n,x,y,s,r]of runs){
   const name=`${f}층 안 계단(${n})`;lines++
   // 그 줄 가운데의 밑면 높이: 판의 세모를 위에서 아래로 뚫어 가장 낮은 면
   const under=t=>{let z=Infinity;const X=x+.31,Y=y+s*t
    for(const g of plates){const p=g.a.position.array,I=g.i
     for(let i=0;i<I.length;i+=3){const [a,b,c]=[0,1,2].map(k=>[p[3*I[i+k]],-p[3*I[i+k]+2],p[3*I[i+k]+1]-dz]),D=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(abs(D)<1e-9)continue
      const u=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/D,v=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/D;if(u>-1e-6&&v>-1e-6&&u+v<1+1e-6)z=min(z,u*a[2]+v*b[2]+(1-u-v)*c[2])}}
    return z}
   let none=0,thin=0
   for(let j=r?0:2;j<11;j++){treads++;const t=(j+.5)*.27,z=under(t),d=(r+t*.175/.27-z)*cos(atan2(.175,.27));if(!isFinite(z))none++;else if(d<.149||d>.181)thin++}
   if(none)say(name,`계단판 없는 단 ${none}곳`);if(thin)say(name,`계단판 두께가 15~18 cm가 아닌 단 ${thin}곳`)
   const mine=boxes.filter(b=>abs(b.x-x)<.01),here=b=>s*(b.y-y)>-.05&&s*(b.y-y)<3.02,riser=mine.filter(b=>b.c==='챌'&&here(b)),step=mine.filter(b=>abs(b.t-.14)<.001&&here(b)),front=b=>s*(b.y-y)-b.d/2
   if(riser.length!==12||step.length!==11)say(name,`앞판 ${riser.length}/12 · 콘크리트 단 ${step.length}/11 — 못 찾은 것이 있으면 아래 '같은 면' 검사가 헛돎`)
   if(riser.some(a=>step.some(b=>abs(front(a)-front(b))<.003&&abs(a.z+a.t-b.z-b.t)<.01)))say(name,'챌판과 콘크리트가 같은 면(번쩍임)')
   if(r&&!mine.some(b=>b.z<3.7&&b.z+b.t>3.84&&b.z+b.t<4.03&&s*(b.y-y)>2.7))say(name,'12층 바닥 끝 보가 없음')
   const land=boxes.find(b=>b.t>.15&&b.t<.25&&abs(b.x-x)<b.w/2&&abs(b.z+b.t-2.1)<.01);if(!land)say(name,'계단참 콘크리트 판이 없음')
   else if(abs(land.z-under(r?.001:2.97+.2))>.12)say(name,'계단판과 계단참 밑면이 안 이어짐')
  }}}
// ② 영화관
{const s=read('packs/commons.js'),src=cutOut(s,'function cinemaStair1910(','\n}\n','영화관 돌음계단'),b=[]
 if(src){const C={layer(){},groups:{m:{children:[]}},cine199:{},text(){},bar(){},box:(x,y,z,w,d,t)=>{if(t>.1)b.push([z,z+t])}};new Function('C',src+"\n}\ncinemaStair1910(C,'m')")(C);joined('영화관 돌음계단',b)}
 // ③ 1→2층 6단
 const br=cutOut(s,'function bridges11(','\n}\n','1→2층 6단');if(br){const P=[],plan={egress:[[0,20,10,12],[60,80,10,12]],upper:7,second:6}
  new Function('C','PLAN',br+'\n}\nbridges11(C)')({box:(x,y,z,w,d,t,c)=>{if(c==='#BDA889')P.push([x,z,z+t])},bar(){}},plan)
  for(const e of [0,1])joined('1→2층 6단 '+(e?'동':'서'),P.filter(q=>q[0]>45==!!e).map(q=>q.slice(1)).sort((a,b)=>a[1]-b[1]))}
 // ⑤ 8층 둥근 계단: 단 높이보다 옆판이 1 cm 이상 깊을 것
 const m=s.match(/return \[a,a-step,\(i-27\)\*(\.\d+)\]/),k=s.match(/band\(2\.89,4\.21,h-(\.\d+),'frame'\)/);if(!m||!k)say('8층 둥근 계단','그리는 곳을 못 찾음');else{lines++;treads+=28;if(k[1]-m[1]<.01)say('8층 둥근 계단','단 밑판이 다음 단에 안 닿음')}}
// ④ 계단실
{global.window=global;global.sectionFloors12=[];const html=read('index.html'),at=html.indexOf(";(()=>{'use strict'\nconst LEVELS=");(0,eval)(html.slice(at,html.indexOf('})()',html.indexOf('window.Stair1910={',at))+4))
 const S=window.Stair1910,B=pts=>{const x=pts.map(p=>260+p[0]),z=pts.map(p=>18-p[1]);return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]},all=[]
 for(let f=1;f<=17;f++){(0,eval)(read(`packs/floor-${f}F.js`).split('\n')[0]);const c=sectionFloors12[f-1].cores;all.push(...S.retail(f+'F',Array.isArray(c)?c:sectionFloors12[c].cores))}
 const D=JSON.parse(read('packs/market.js').split('\n').find(l=>l.startsWith('const deck={"key"')).slice(11).replace(/;.*$/,''))
 for(const [k,p,n]of D.core)if(k==='stair'&&!/영화관/.test(n))all.push(S.plan({level:'B1',id:n.replace('계단','').replace(/[ .]/g,''),box:B(p),north:/^S/.test(n)}))
 for(const b of ['B2','B3','B4','B5'])for(const m of read(`packs/${b}.js`).matchAll(/\["([^"]+)",(?:"[^"]*"|[^,]*),"stair",(?:"[^"]*"|[^,]*),(\[[^\]]*\])/g)){const id=m[1].split('.')[0];all.push(S.plan({level:b,id,box:JSON.parse(m[2]),north:id==='S'||id==='S동',below:b!=='B5'}))}
 for(const id of ['A','B'])all.push(S.roofPlan(id))
 for(const k in S.wells||{})all.push(Object.assign(S.shaft({...S.wells[k],down:{rise:4.5,flights:4,from:'아래',to:'위'}}),{title:k}))
 for(const P of all){const q=P.down;if(!q)continue;const b=[];S.draw(P,{box(x,z,y,w,d,t,c){if(c==='#DCD3C4')b.push([y,y+t])},rod(){},overhead(){}})
  const steps=[];for(let i=1;i<=q.steps*q.flights;i++){const top=q.from+i*q.dy,hit=b.filter(v=>Math.abs(v[1]-top)<.012);if(hit.length){const lo=Math.min(...hit.map(v=>v[0]));steps.push([Math.min(lo,...b.filter(v=>Math.abs(v[1]-lo)<.005).map(v=>v[0])),top])/* 줄 끝 단 = 계단참 + 그 밑에 붙은 세로판 */}else say(`${P.title||P.id} ${q.fromLevel}→${q.toLevel}`,`${i}번째 단이 없음`)}
  joined(`${P.title||P.id} ${q.fromLevel}→${q.toLevel}`,steps)}}
// ⑥ 12층에서 내려다볼 때: 미리 뽑아 둔 11층 속에 계단이 또 있으면 두 벌이 겹쳐 번쩍이고 계단판이 가려짐
{const b=require('zlib').gunzipSync(fs.readFileSync(root+'/packs/inside-11F-open.bin')),V=b.readUInt32LE(4),F=b.readUInt32LE(8),m=read('index.html').match(/const STAIR42=(\[\[.*?\]\])/)
 if(!m)say('12층 아래 방','진짜 계단을 남기는 자리표(STAIR42)가 없음')
 else{const A=JSON.parse(m[1]),I=12+(V*6+3&~3)+(V*3+3&~3);let n=0
  for(let i=0;i<F;i++){const p=[0,1,2].map(k=>{const j=12+6*b.readUInt32LE(I+12*i+4*k);return [b.readInt16LE(j)/300,-b.readInt16LE(j+4)/300,b.readInt16LE(j+2)/300]})
   if(A.some(v=>p.every(q=>q[0]>v[0]&&q[0]<v[2]&&q[1]>v[1]&&q[1]<v[3])&&p.some(q=>q[2]>.05)&&p.some(q=>q[0]>8.1)))n++}
  let v=0;for(let i=0;i<F;i++){const p=[0,1,2].map(k=>{const j=12+6*b.readUInt32LE(I+12*i+4*k);return [b.readInt16LE(j)/300,-b.readInt16LE(j+4)/300,b.readInt16LE(j+2)/300]})
   if(p.every(q=>q[0]>8&&q[0]<17&&q[1]>49&&q[1]<60.5&&q[2]>.03&&q[2]<.05))v+=Math.abs((p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0]))/2}
  if(v>2)say('12층 아래 방',`11층 속 자료에 미디어아트관 바닥 영상 ${v.toFixed(0)} m² 가 구워져 진짜 영상을 가림 — tools/void26_dump.py 는 ?media43=0 으로 뽑을 것`)
  if(n)say('12층 아래 방',`11층 속 자료에 옛 계단 세모 ${n}개가 겹침 — tools/void26.py 의 STAIR 확인`)}}
// ⑦ 미디어아트관 안 계단 밑 창고 벽과 영상(광수 12/29 06:00): 바닥에서 계단판까지 빈틈 없이 막히고, 그 옆벽·계단 위 서쪽 벽·북쪽 벽까지 영상이 이어지며, 디딤판·문·유도등·경보기는 안 가릴 것
{const K=.175/.27,W=.16/Math.cos(Math.atan2(.175,.27)),run=y=>y<56.03?(y-53.06)*K:y<57.53?2.1:2.1+(y-57.53)*K,soffit=y=>Math.max(0,Math.min(y<57.53?2.1-W:9,y<57.53?(y-53.06)*K-W:2.1+(y-57.53)*K-W))
 const inside=(P,a,b)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>b)!==(P[j][1]>b)&&a<(P[j][0]-P[i][0])*(b-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c}
 const up=cutOut(read('packs/retail-upper.js'),"  const rect43=",' C.readyUpper20=','미디어아트관 영상').replace(/\}\s*$/,'')
 for(const f of [11,12]){const n=f+'층 미디어아트관',text=read(`packs/floor-${f}F.js`),d=text.split('\n')[0],u=JSON.parse(d.slice(d.indexOf('{'),d.lastIndexOf('}')+1))['unit'+f],q=(f===12?u.below:u.items).find(v=>v[0]===241)?.[1];lines++
  if(!q){say(n,'계단 밑 막음(241)이 없음');continue}
  const src=cutOut(text,' function stairPlinth(n,q,origin){','\n function rails(',n),F=[];if(!src||!up)continue
  new Function('V','addFace','bronze','min','f',src+'\nreturn stairPlinth')((x,y,z)=>[x,y,z],(k,p)=>F.push(p),'',Math.min,f)(241,q,0)
  const side=F.filter(p=>p.every(v=>Math.abs(v[0]-q.box[2])<1e-6)&&p.some(v=>v[2]===0)).map(p=>p.map(v=>[v[1],v[2]]))
  const S=[],T={Color:class{convertSRGBToLinear(){return this}}},ctx={f,h:0,dz:0,RISE:.175,GO:.27,WAIST:W,top43:f===11?3.72:7.6,S43:18.63,night:'밤',film:'영상',water:'바닥',brass:'',half:0,min:Math.min,max:Math.max,Q:{},T,box(){},C:{text(){}},sheet:(P,H,at,uv,m,s)=>S.push({P,H,at,uv,m,s})}
  new Function(...Object.keys(ctx),up)(...Object.values(ctx))
  const film=s=>S.filter(v=>v.m==='영상'&&v.s===s),on=(L,a,b)=>L.some(v=>inside(v.P,a,b)&&!v.H.some(h=>inside(h,a,b)))
  const own=S.filter(v=>v.m==='영상'&&Math.abs(v.at(57,1)[0]-9.543)<.003&&Math.abs(v.at(58,1)[0]-9.543)<.003),back=film('W'),north=film('N'),east=film('E');let gap=0,bare=0,over=0,west=0
  for(let y=53.6;y<60.36;y+=.05){for(let z=.05;z<soffit(y)+.01;z+=.05)if(!side.some(p=>inside(p,y,z)))gap++
   for(let z=.12;z<Math.min(soffit(y)-.08,3.55);z+=.05)if(!on(own,y,z)&&!(z<2.09&&(Math.abs(y-58.78)<.03||Math.abs(y-59.58)<.03||Math.abs(z-2.05)<.03)))bare++
   if(on(own,y,soffit(y)+.03)||side.some(p=>inside(p,y,run(y)+.18)))over++
   if(run(y)<ctx.top43-.2&&!on(back,y,run(y)+.01))west++}
  if(gap)say(n,`계단 밑 벽이 빈 자리 ${gap}곳`);if(bare)say(n,`계단 옆벽에 영상이 없는 자리 ${bare}곳`);if(over)say(n,`영상·벽이 계단판·디딤판을 가린 자리 ${over}곳`);if(west)say(n,`계단 위 서쪽 벽의 맨벽 ${west}곳`)
  for(const z of [.2,1,2,3])if(!on(north,9.6,z))say(n,`북쪽 벽 계단 옆이 맨벽(높이 ${z})`)
  for(let x=9.6;x<16.85;x+=.1)for(let z=.1;z<3.5;z+=.1)if(!on(north,x,z)){say(n,`북쪽 벽 영상이 빈 자리(${x.toFixed(1)}, 높이 ${z.toFixed(1)}) — 북쪽 문은 12/29 없앰`);x=99;break}
  for(let y=53.6;y<56.4;y+=.1)if(on(east,-y,1.5)){say(n,'드나드는 문을 영상이 가림');break}
  if(on(east,-52.9,2.3))say(n,'시각경보기를 영상이 가림')
  if(f===12&&(on(east,-55,4.5)||on(east,-50,5)||on(north,10.5,5)||on(north,13,5)))say(n,'벽이 없는(난간뿐인) 12층 높이에 영상이 떠 있음') // 12/29: 동쪽 전부와 북쪽 x 13.5 서쪽
  if(!own.length||!north.length||!east.length||Math.abs(own[0].uv(60.39,1)[0]-north[0].uv(9.545,1)[0])>.002||Math.abs(north[0].uv(16.9,1)[0]-east[0].uv(-60.39,1)[0])>.002)say(n,'벽 모서리에서 그림이 안 이어짐')
  const fl=S.find(v=>v.m==='바닥');for(const [x,y]of [[9.56,57],[9.56,60.3],[8.8,53],[16.85,55],[12,49.15]])if(!fl||!inside(fl.P,x,y))say(n,`바닥 영상이 벽까지 안 닿음(${x}, ${y})`)
  if(!ctx.Q.store42)say(n,'창고 문이 없음')
 }}
// ⑧ 미디어아트관 문 하나·모두 남쪽(광수 12/29 09:49·10:30, 장부 47): 북쪽 문 없음, 매표 유리 칸 없음, 의자는 모두 남쪽을 보고 그림(Seat43)과 자료가 같은 자리, 스크린 앞 바닥과 문 앞이 비어 있음
{const n='미디어아트관',R='미디어아트관',src=read('packs/retail-upper.js'),w={};new Function('window',src.slice(src.indexOf('window.Seat43='),src.indexOf('window.Upper20=')))(w);const S=w.Seat43,want=S.seats(S.plan)
 for(const f of [11,12]){const text=read(`packs/floor-${f}F.js`),d=text.split('\n')[0],o=JSON.parse(d.slice(d.indexOf('{'),d.lastIndexOf('}')+1)),u=o['unit'+f],rows=(f===12?u.below:u.items).filter(q=>q[1].room===R&&/^(bench|chair|sofa|stool)$/.test(q[1].kind)&&!q[1].staff).map(q=>q[1])
  if(rows.some(q=>!q.basis||Math.abs(q.basis[2])>1e-6||q.basis[3]!==-1))say(f+'층 '+n,'남쪽 스크린을 안 보는 의자가 있음')
  if(rows.length!==want.length||want.some(([x,y])=>!rows.some(q=>q.basis&&Math.hypot(q.basis[0]-x,q.basis[1]-y)<.005)))say(f+'층 '+n,`의자 자료 ${rows.length}자리가 그리는 자리 ${want.length}와 다름`)
  if(rows.some(q=>q.box[1]<52.5))say(f+'층 '+n,'스크린 앞 빈 바닥(y 52.5 남쪽)에 의자가 있음')
  if(rows.some(q=>q.box[2]>15.3&&q.box[3]>53.8&&q.box[1]<56.2)||S.plan.wheels.some(([x,y])=>x+.45>15.3&&y+.7>53.8))say(f+'층 '+n,'동쪽 문 앞 1.6 m 를 의자·휠체어 자리가 막음')
  if(f===12)continue
  // 스크린 앞·의자 줄 사이 비움 자리: 모든 앉는 자리·휠체어 자리·스크린 앞을 덮고, 사람 자료에도 들어 있어야(그 안은 앉으러 가는 사람만 — people_floor.cjs 가 10분씩 셈)
  const Z=u.watch?.find(q=>q['방']===R)?.['비움'],inZ=(P,a,b)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>b)!==(P[j][1]>b)&&a<(P[j][0]-P[i][0])*(b-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c}
  if(!Z||[...want.flatMap(([x,y])=>[[x,y-.045]/* 앉는 점 */,[x,y-.6]]),...S.plan.wheels,[9,50],[12.5,50],[16.5,52]].some(q=>!inZ(Z,...q))||inZ(Z,16.5,55)||inZ(Z,13,57.5))say(n,'스크린 앞·의자 줄 사이 비움 자리(unit11.watch)가 의자와 안 맞음')
  if(!/"sex":"S"/.test(read('packs/people-11F.js')))say(n,'사람 자료에 비움 자리가 없음 — node tools/people_floor.cjs 11F --make')
  const to=u.openings.filter(q=>q.to===R);if(to.length!==1||to[0].x!==17||to[0].w!==2.4)say(n,'문은 동쪽 2.4 m 하나여야 함')
  if(o.doors.some(q=>Math.abs(q[1]+42.5)<.05&&q[0]>268&&q[0]<277))say(n,'북쪽 벽에 문 자료가 남음')
  for(let x=8.2;x<16.95;x+=.1)if(!o.edges.some(e=>Math.abs(e[1]+42.5)<.05&&Math.abs(Math.sin(e[2]))<.01&&Math.abs(e[0]-260-x)<=e[3]/2+.01)){say(n,`북쪽 벽이 뚫린 자리(x ${x.toFixed(1)})`);break}
  if([...u.barriers,...u.gates].some(q=>q['방']===R)||/\[15\.6,58,16\.94,58\]|\[15\.6,57\.55,1,/.test(text))say(n,'매표 유리 칸이 남음')}}
// ⑨ 서쪽 안 계단 꾸미기(Stair43, 장부 48): 단마다 윗면 높이가 그대로이고(사람 발), 끝선이 디딤보다 밝고, 앞이 막혔고, 손잡이가 벽·유리에서 4.5 cm 이상, 동쪽 계단은 그대로
{const T=(()=>{const m={exports:{}};new Function('module','exports','define',fs.readFileSync(path.join(__dirname,'../vendor/three.min.js'),'utf8'))(m,m.exports);return m.exports})(),s=read('packs/retail-upper.js'),from=s.indexOf('window.Craft43='),to=s.indexOf('window.Upper20=');let ran=0
 if(from<0||to<from)say('계단 꾸미기','Craft43·Stair43 을 못 찾음')
 else for(const f of [11,12]){const n=`${f}층 계단 꾸미기`,w={},made=[];ran++
  new Function('window','globalThis',s.slice(from,to))(w,{location:{search:''}})
  const C={add:o=>(made.push(o),o)},mesh=(C,T,name,pos,idx)=>{const o={name,pos,idx,userData:{}};made.push(o);return o}
  w.Stair43.draw(C,T,f,0,{},mesh);const g=made.find(o=>o.name==='미디어아트관 안 계단 43')?.geometry
  if(!g){say(n,'그려진 것이 없음');continue}
  const P=g.attributes.position.array,Q=g.attributes.normal.array,O=g.attributes.tone43.array,I=g.index.array,tri=[];for(let i=0;i<I.length;i+=3)tri.push([I[i],I[i+1],I[i+2]].map(q=>[P[3*q],-P[3*q+2],P[3*q+1],Q[3*q+1],Q[3*q+2],(O[4*q]+O[4*q+1]+O[4*q+2])/3,O[4*q+3]]))
  const hit=(u,v,A,B,D,keep)=>{let best=null;for(const t of tri){if(!keep(t))continue;const [a,b,c]=t,d=(b[B]-c[B])*(a[A]-c[A])+(c[A]-b[A])*(a[B]-c[B]);if(Math.abs(d)<1e-10)continue;const p=((b[B]-c[B])*(u-c[A])+(c[A]-b[A])*(v-c[B]))/d,q=((c[B]-a[B])*(u-c[A])+(a[A]-c[A])*(v-c[B]))/d;if(p<-1e-6||q<-1e-6||p+q>1+1e-6)continue;const z=p*a[D]+q*b[D]+(1-p-q)*c[D];if(!best||(D===2?z>best[0]:z<best[0]))best=[z,a[5]]}return best}
  let high=0,edge=0,hole=0;for(const [Y,r]of [[53.06,0],[57.53,2.1]])for(let j=0;j<12;j++){const y=Y+j*.27,z=r+(j+1)*.175,end=r&&j===11&&f===12?.045:0
   const lip=hit(8.6,y-end+.004,0,1,2,t=>t[0][3]>.99&&t[0][2]<z+.08&&t[0][2]>z-.03);if(!lip||Math.abs(lip[0]-z-.023)>.006)edge++
   if(j<11)for(const x of [8.25,8.8,9.4]){const top=hit(x,y+.16,0,1,2,t=>t[0][3]>.99&&t[0][2]<z+.08&&t[0][2]>z-.03);if(!top||Math.abs(top[0]-z-.023)>.004)high++;else if(lip&&lip[1]<top[1]*1.25)edge++}
   for(const x of [8.2,8.8,9.5]){const v=hit(x,z-.08,0,2,1,t=>t[0][4]>.99&&Math.abs(t[0][1]-y+end)<.02);if(!v||v[0]-y+end>-.003)hole++}}
  if(high)say(n,`디딤 윗면이 단 높이 + .023 과 다른 자리 ${high}곳(발이 묻히거나 뜸)`);if(edge)say(n,`단 끝선이 없거나 디딤보다 또렷하지 않은 곳 ${edge}곳`);if(hole)say(n,`앞판이 없거나 콘크리트와 같은 면인 곳 ${hole}곳`)
  const rail=tri.flat().filter(v=>Math.abs(v[6]-3.55)<1e-3&&v[2]-w.Stair43.line(v[1])>.85&&v[2]-w.Stair43.line(v[1])<1),W=rail.filter(v=>v[0]<8.8).map(v=>v[0]),E=rail.filter(v=>v[0]>8.8).map(v=>v[0])
  if(!W.length||!E.length||Math.min(...W)<8.155||Math.max(...E)>9.505)say(n,'손잡이가 없거나 벽(8.11)·유리(9.55)에서 4.5 cm 안')
  if(made.filter(o=>/물길/.test(o.name)).length!==2)say(n,'물길 면이 없음')}
 lines+=ran}
// ⑩ 샘의 방(미디어아트관 위층, 광수 12/30 00:08, 장부 49): 그림(spring43.js)과 층 자료·사람 자료가 같은 자리, 난간·유리 높이, 드나드는 틈, 두 층 스프링클러가 새 바닥 위아래를 다 덮음(헤드에서 2.3 m)
{const n='샘의 방',w={},{hypot}=Math,ok=(c,t)=>{if(!c)say(n,t)};new Function('window','globalThis',read('packs/spring43.js'))(w,{location:{search:''}});const S=w.Spring43,plan=f=>{const d=read(`packs/floor-${f}F.js`).split('\n')[0];return JSON.parse(d.slice(d.indexOf('{'),d.lastIndexOf('}')+1))},P11=plan(11),P12=plan(12),D=P12.spring43,L=P12.unit12.items.map(q=>q[1]).filter(q=>q.room===n);lines++
 const seat=S.seats().map(a=>[S.WELL[0]+S.SEAT.r*Math.cos(a),S.WELL[1]+S.SEAT.r*Math.sin(a)]),rows=L.filter(q=>q.kind==='bench')
 ok(rows.length===seat.length&&seat.every(([x,y])=>rows.some(q=>hypot(q.basis[0]-x,q.basis[1]-y)<.01)),`의자 자료 ${rows.length}자리가 그리는 자리 ${seat.length}와 다름`)
 ok(D&&D['틈']['북'].join()===S.GAPS.N.join()&&D['틈']['동'].join()===S.GAPS.E.join(),'드나드는 틈이 그림과 자료에서 다름')
 for(const g of [S.GAPS.N,S.GAPS.E])ok(g[1]-g[0]>=1.8-1e-6,'드나드는 틈이 1.8 m 보다 좁음')
 const src=read('packs/spring43.js');ok(/brink=\(L,\{closed=false,H=1\.24/.test(src)&&/closed:true,H:2\.2,grip:\.92/.test(src),'난간 1.2 m·둥근 구멍 유리 2.2 m·손잡이 .92 가 아님')
 const pip=(R,x,y)=>{let c=false;for(let i=0,j=R.length-1;i<R.length;j=i++)if((R[i][1]>y)!==(R[j][1]>y)&&x<(R[j][0]-R[i][0])*(y-R[i][1])/(R[j][1]-R[i][1])+R[i][0])c=!c;return c},hole=(x,y)=>D['구멍'].some(R=>pip(R,x,y))
 for(const [f,P,z]of [[11,P11,S.UNDER],[12,P12,3.2]]){const u=P['unit'+f],at=k=>u.fire[k].filter((q,i)=>Math.abs(u.heights[k][i]-z)<.01&&q[0]>8&&q[0]<17&&q[1]>49&&q[1]<60.5),H=at('S');let far=0,top=0
  for(let x=8.15;x<17;x+=.1)for(let y=49.1;y<60.5;y+=.1){if(f===11&&hole(x,y))continue;const d=Math.min(...H.map(q=>hypot(q[0]-x,q[1]-y)));top=Math.max(top,d);if(d>2.3)far++}
  ok(!far,`${f}층 천장(${z}) 스프링클러에서 2.3 m 넘게 떨어진 바닥 ${far}칸(가장 멀리 ${top.toFixed(2)} m)`);ok(f===12||!H.concat(at('D'),at('비상조명')).some(q=>hole(...q)),'11층 천장 헤드·감지기·등이 뚫린 자리에 있음');ok(at('D').length>=4&&at('비상조명').length>=4,`${f}층 감지기·비상조명이 모자람`)
  ok(!u.fire.S.some((q,i)=>u.heights.S[i]>7&&q[0]>8&&q[0]<17&&q[1]>49&&q[1]<60.5),`${f}층에 옛 7.4 m 천장 헤드가 남음`)}
 const w2={PEOPLE_FLOOR:{}};for(const f of [11,12])new Function('window',read(`packs/people-${f}F.js`))(w2);const F=k=>w2.PEOPLE_FLOOR[k].F,mine=q=>q[0]>268&&q[0]<277&&q[1]>-42.5&&q[1]<-31
 ok(F('12F').rests.filter(mine).length===seat.length,`사람 자료의 샘 둘레 자리 ${F('12F').rests.filter(mine).length} — node tools/people_floor.cjs 12F --make`);ok(F('12F').wheels?.length===1&&F('12F').look.filter(mine).length>=8,'휠체어 자리나 물고기·장식장 보는 자리가 사람 자료에 없음')
 for(const k of ['11F','12F'])ok(['U','D'].every(d=>F(k).portals.some(p=>p.id==='물길 계단.'+d&&p.stair)),k+' 사람 자료에 물길 계단 오르내리는 길이 없음')}
for(const r of bad)console.log('X',r)
console.log(`계단 ${lines}줄 · 디딤 ${treads}개 · 밑판 없는 계단 ${bad.length}건`)
process.exit(bad.length?1:0)
