// 골격을 실제로 풀어 재는 시험(브라우저 없음)
const fs=require('fs');process.chdir('/tmp/p6x/lab/gpt/people6')
const patch=process.argv[2]==='fix'
let src={};for(const n of ['body','attention','rig','shader','render','nav','motion','sim','people','room'])src[n]=fs.readFileSync('src/'+n+'.js','utf8')
function rep(f,a,b){if(!src[f].includes(a))throw Error('없음 '+a);src[f]=src[f].replace(a,()=>b)}
if(patch){
 rep('render','if(!small||!a.goal)c.face=face',`if(!small||!a.goal){c.face=face
  if(!a.goal&&a.chair<0&&!a.target&&['line','waitPair','rest','ready','bell','idle','view','chat','passWait','rackWait'].includes(a.state)){
   const u=sense6(a,Math.round(a.since*8),900),s=sense6(a,0,901)<.5?-1:1;c.face=face+s*(a.state==='chat'?.27+.40*u:.18+.34*u)}}`)
 rep('render','h/.61)','h/.85)')
 rep('rig','const pole=v(s*.74,-.65,-.69)','const pole=eat?v(s*.30,-1,-.12):v(s*.74,-.65,-.69)')
}
const js=Object.values(src).join('\n')
const L=new Function(js+'\nreturn {simulation,createRig,ROW,arc}')()
const D=JSON.parse(fs.readFileSync('data/layoutPeople.json')),P=JSON.parse(fs.readFileSync('data/places.json'))
const s=L.simulation(D,P,420),solve=L.createRig(),m=new Float32Array(L.ROW),st=new Float32Array(20)
s.advance(20,'B1',false)
const F=s.frames.B1,ids=s.active.filter(a=>a.f===F).map(a=>a.id).filter((_,i)=>i%2===0).slice(0,120),T=new Map(ids.map(i=>[i,[]]))
const yaw=j=>Math.atan2(m[j*12+2],m[j*12+10]),deg=180/Math.PI
let W={n:0,p:0,f:0},C={n:0,p:0,off:[]},E={n:0,hi:0,max:-9},drop=0,looks=0,flip=0,walkT=0
const last=new Map(),dt=1/30
for(let k=0;k<30*120;k++){
 s.advance(dt,'B1',true)
 for(const id of ids){const a=s.roster[id-1];if(a.f!==F){last.delete(id);continue}
  solve(a,s.clock,m,0,st);const py=yaw(0),hy=yaw(2),prop=((st[18]&31)>>1)&7,l=last.get(id)
  if(k%5===0){const ax=v=>{const d=Math.abs(v*deg)%90;return Math.min(d,90-d)<3}
   if(!a.goal&&a.walk<.02&&['line','bell','waitPair','at_order','at_pay','at_pickup','rackWait'].includes(a.state)){W.n++;W.p+=ax(py);W.f+=ax(a.foot[0].angle)}
   if(a.state==='chat'&&a.walk<.02){C.n++;C.off.push(Math.abs(L.arc(py-a.a))*deg)}
   if(a.state==='eat'&&a.mouth6?.lift>.8&&a.sit4>.95){E.n++;const sh=m[23*12+7],el=m[13*12+7];const d=(el-sh)*100;E.max=Math.max(E.max,d);if(d>-3)E.hi++}}
  if(l&&l.mode===22&&a.pose!==22){looks++;drop++}
  T.get(id).push([s.clock,a.walk,a.ra,hy,a.goal?1:0]);last.set(id,{mode:a.pose})}}
// 출발 시간, 꺾기 머리 먼저
const start=[],lead=[];let ndir=0
for(const q of T.values()){for(let i=1;i<q.length;i++){
  if(q[i-1][1]<=.9&&q[i][1]>.9){let j=i-1;while(j>0&&q[j][1]>.1)j--;if(q[j][1]<=.1)start.push(q[i][0]-q[j][0])}}
 // 회전: 1.2초 사이 40도 넘게, 걷는 중
 for(let i=45;i<q.length-60;i++){if(!(q[i-30][1]>.9&&q[i+36][1]>.9))continue
  const d=L.arc(q[i+36][2]-q[i][2]);if(Math.abs(d)<.7)continue
  if(Math.abs(L.arc(q[i][2]-q[i-20][2]))>.12){continue}
  const base=q[i][2],bh=q[i][3],sg=Math.sign(d);let tb=null,th=null
  for(let k=-24;k<36;k++){if(tb==null&&sg*L.arc(q[i+k][2]-base)>.15&&k>=0)tb=k;if(th==null&&k>=-24&&sg*L.arc(q[i+k][3]-base)>.15&&[1,2,3,4].every(z=>sg*L.arc(q[i+k+z][3]-base)>.12))th=k}
  let to=null;for(let k=-24;k<36;k++)if(to==null&&-sg*L.arc(q[i+k][3]-base)>.15&&[1,2,3,4].every(z=>-sg*L.arc(q[i+k+z][3]-base)>.12))to=k;globalThis.O=(globalThis.O||0)+(to!=null&&tb!=null&&tb-to>=9);/* A: 회전 절반 */const hf=d/2;let b2=null,h2=null;for(let k=-24;k<36;k++){if(b2==null&&sg*L.arc(q[i+k][2]-base-hf)>0)b2=k;if(h2==null&&sg*L.arc(q[i+k][3]-base-hf)>0)h2=k}if(b2!=null&&h2!=null)(globalThis.H??=[]).push((b2-h2)/30);if(tb!=null&&th!=null)lead.push((tb-th)/30);i+=45}
}
const med=v=>v.sort((a,b)=>a-b)[v.length>>1]
console.log(patch?'고침':'6차',{대기_골반_동서남북:(100*W.p/W.n).toFixed(1),대기_발:(100*W.f/W.n).toFixed(1),대기표본:W.n,대화_몸각도_중앙:med(C.off)?.toFixed(1),대화표본:C.n,식사_팔꿈치_어깨보다_최고cm:E.max.toFixed(1),팔꿈치가_어깨3cm안:(100*E.hi/E.n).toFixed(1),식사표본:E.n,출발_중앙:med(start)?.toFixed(2),출발표본:start.length,꺾기_머리먼저_중앙:med(lead)?.toFixed(2),꺾기_03이상:(100*lead.filter(v=>v>=.3).length/lead.length).toFixed(0),꺾기표본:lead.length,물건_뚝사라짐:drop})
console.log('반대쪽 먼저',O,'회전절반 방법 중앙',med(H),'0.3이상%',100*H.filter(v=>v>=.3).length/H.length,H.length)
