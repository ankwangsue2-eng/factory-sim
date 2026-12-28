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
{const src=cutOut(read('packs/retail-upper.js')," const dz=f===12?-4.2:0\n",' if(d.media20){','11·12층 안 계단')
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
   const mine=boxes.filter(b=>abs(b.x-x)<.01),riser=mine.filter(b=>b.c==='챌'),step=mine.filter(b=>abs(b.t-.14)<.001),front=b=>s*(b.y-y)-b.d/2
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
  if(n)say('12층 아래 방',`11층 속 자료에 옛 계단 세모 ${n}개가 겹침 — tools/void26.py 의 STAIR 확인`)}}
for(const r of bad)console.log('X',r)
console.log(`계단 ${lines}줄 · 디딤 ${treads}개 · 밑판 없는 계단 ${bad.length}건`)
process.exit(bad.length?1:0)
