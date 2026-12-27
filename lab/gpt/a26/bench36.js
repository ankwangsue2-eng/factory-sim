/* AN’S phone bench 36 · controller in the foreground, a single same-origin game below.
   Progress and summary stay in this browser. No upload, analytics or service worker. */
;(()=>{
'use strict'
const ver='37.0',base='ci/25 · 01333061',page='bench36.html'
const q=new URLSearchParams(location.search),key='ans37.0.01333061.'+location.pathname
const out=(what,error)=>parent.postMessage({channel:'ans36',what,error:String(error)},location.origin)
// Only the private child document is instrumented. The real index and all packs
// continue to be served at the same URLs. No file in the game is patched.
async function child(){
 try{
  const r=await fetch('index.html',{cache:'no-cache'})
  if(!r.ok)throw Error('index.html '+r.status)
  let source=await r.text()
  const swap=(from,to)=>{
   if(!source.includes(from)||source.indexOf(from)!==source.lastIndexOf(from))throw Error('ci/25 연결 위치 확인 '+from.slice(0,38))
   source=source.replace(from,()=>to)
  }
  swap('<script>// AN\'S shared startup.', '<script src="bench36-engine.js?v='+ver+'"></script><script>// AN\'S shared startup.')
  swap('await Street26.init(D)','await Bench36.road();await Street26.init(D)')
  swap('globalThis.Life20.onFloor(key);await globalThis.Life20.settle?.()',
    'globalThis.Life20.onFloor(key);await globalThis.Life20.settle?.();await Bench36.original(key)')
  // Keep the real draw functions and prewarm passes, driving the loop from our sampler.
  swap('requestAnimationFrame(tick)\nconst firstPass=firstView()', 'const firstPass=firstView()')
  document.open()
  document.write(source)
  document.close()
 }catch(e){out('stop',e?.message||e)}
}
if(GChild()){child();return}
function GChild(){return self!==parent&&q.has('runtime36')&&frameElement?.hasAttribute('data-ans36')}
const stages=[
 ['OUT','base'],['OUT','wall'],['OUT','shadow'],['1F','base'],['1F','scale'],
 ['2F','base'],['4F','base'],['4F','crowd'],['B1','base'],['B3','base'],['B3','vertex'],['B3','batch']
].map(([scene,kind],i)=>({scene,kind,num:i+1}))
const floors={OUT:'바깥', '1F':'1층','2F':'2층','4F':'4층',B1:'지하 1층',B3:'지하 3층'}
const tests={vertex:'정점 압축',batch:'차 묶음',wall:'가림 제외',crowd:'세모 제외',shadow:'그림자',scale:'배율'}
const $=id=>document.getElementById(id)
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms))
const elapsed=()=>Math.max(0,performance.now()-started)+prior
const n1=v=>Number.isFinite(v)?+(v.toFixed(1)):null
const string=(v,d=1)=>Number.isFinite(v)?v.toFixed(d):'—'
const sum=(v)=>v.reduce((a,b)=>a+b,0)
function stats(series){
 const a=series.intervals.filter(x=>Number.isFinite(x)&&x>0).sort((x,y)=>x-y)
 const n=a.length,i=Math.floor(n/2),med=n?(n%2?a[i]:(a[i]+a[i-1])/2):null
 return {n,median:n1(med),p95:n1(a[Math.ceil(.95*n)-1]),worst:n1(a[n-1]),
  stalls:a.filter(x=>x>=100).length,ms:n1(sum(a)),jsMB:n1(series.memory?.heap?series.memory.heap/1e6:NaN)}
}
function countOK(v){
 return !!v&&(v.scene!=='4F'||v.people?.drawn===203&&v.wardrobe===203)&&(v.scene!=='B3'||v.vehicles?.drawn===139&&v.vehicles.level===0)
}
function compare(baseS,alt,kind){
 const a=baseS.stats,b=alt.stats
 const validPopulation=s=>s.minDrawn===undefined||s.minDrawn===s.maxDrawn&&s.minDrawn===(s.proof.scene==='4F'?203:139)
 const fail=reason=>({valid:false,fast:false,reason})
 if(!a.median||!b.median||Math.min(a.n,b.n)<20)return fail('표본 부족')
 if(!countOK(baseS.proof)||!countOK(alt.proof)||!validPopulation(baseS)||!validPopulation(alt))return fail('수량 다름')
 if(baseS.proof.people?.drawn!==alt.proof.people?.drawn||baseS.proof.vehicles?.drawn!==alt.proof.vehicles?.drawn)return fail('수량 다름')
 if(!['scale','shadow'].includes(kind)&&alt.changedPixels!==0)return fail(alt.changedPixels>0?'그림 차이':'비교 누락')
 if(kind==='shadow'&&alt.changedPixels===0)return fail('변화 없음')
 if(kind==='wall'&&!alt.excluded)return fail('가림 없음')
 const gain=Math.round(100*(b.median/a.median-1))
 const tails=b.p95<=a.p95*1.05+0.3
 const stable=alt.blocks.length===2&&baseS.blocks.length===2&&alt.blocks.every((v,i)=>{
  const mid=(s,x)=>stats({intervals:s.intervals.slice(x.offset,x.offset+x.n)}).median
  return mid(alt,v)<=mid(baseS,baseS.blocks[i])*1.03+.25
 })
 const clear=gain<=-8&&tails&&stable&&b.stalls/b.n<=a.stalls/a.n+.02
 return {valid:true,fast:clear,delta:gain,tail:Math.round(100*(b.p95/a.p95-1)),stable}
}
function decorate(r){
 for(const s of r.samples)s.stats=stats(s)
 for(const s of r.samples.slice(1))s.test=compare(r.samples[0],s,r.kind)
 return r
}
const expected={people6:'7842dbba','people-4F':'e1cf71c1',cars26:'8ff9a421',parking:'1124df39',commons:'335863f5'}
function buildDiff(info){
 return !!info?.build&&Object.entries(expected).some(([k,v])=>info.build[k]!==v)
}
const navigation=performance.getEntriesByType('navigation')[0]?.type
let local=null,tab=null
for(const id of ['sessionStorage','localStorage'])try{
 const a=window[id];a.setItem(key+'.probe','1');a.removeItem(key+'.probe')
 if(id==='localStorage')local=a;else tab=a
}catch{}
function read(a,k=key){try{return JSON.parse(a?.getItem(k)||'null')}catch{return null}}
function load(){
 const latest=[read(tab),read(local)].filter(x=>x?.ver===ver&&x?.base===base&&x.rows?.length<=12&&x.updated>Date.now()-1800000).sort((a,b)=>b.updated-a.updated)[0]
 if(latest&&(!latest.done||navigation==='reload'))return latest
 return {ver,base,id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),start:Date.now(),rows:[],faults:[],devices:[],attempt:0,active:0,done:false}
}
const data=load(),limit=120000
let prior=data.active||0,started=performance.now()
let saved=true,frame=null,pending=null,opening=null,connects=0,broken=false,watchdog=null
let suspended=false,lock=null,finalText='',runners=0,ended=false
function persist(){
 data.active=Math.round(elapsed());data.updated=Date.now()
 let ok=false
 const body=JSON.stringify(data)
 for(const a of [local,tab])if(a)try{a.setItem(key,body);ok=true}catch{}
 saved=ok
}
function checkpoint(row){
 data.rows.push(row);data.inflight=null;data.attempt=0
 persist()
}
function fault(what,text,step=data.rows.length+1){
 data.faults.push({step,what,at:Date.now(),msg:String(text||what).slice(0,220)})
}
function stopFrame(){
 const prev=frame
 frame=null;opening=null;pending=null
 if(prev){
  try{prev.contentWindow.Bench36?.release()}catch{}
  prev.remove()
 }
}
function fail(reason){
 const error=new Error(reason)
 pending?.(error)
}
function listen(ev){
 const m=ev.data
 if(!frame||ev.source!==frame.contentWindow||ev.origin!==location.origin||m?.channel!=='ans36')return
 if(m.what==='ready'&&opening){
  data.devices.push(m.info);const ok=opening;opening=null;ok()
 }else if(m.what==='lost'||m.what==='stop'){
  broken=true;fail(m.what==='lost'?'그래픽 연결 끊김':m.error||'게임 열기 실패')
 }
}
addEventListener('message',listen)
function connect(){
 broken=false
 const t=++connects
 return new Promise(ok=>{
  opening=ok;frame=document.createElement('iframe')
  frame.title='성능 측정 중인 백화점';frame.tabIndex=-1
  frame.setAttribute('aria-hidden','true');frame.setAttribute('data-ans36','')
  // A fresh suffix isolates R6Health's per-opening interruption key.
  frame.src=page+'?people=1&family=1&kids=1&runtime36='+data.id+'-'+t+'-'+Date.now().toString(36)
  document.body.prepend(frame)
 })
}
async function guard(work,ms){
 let timer
 try{return await Promise.race([new Promise((_,no)=>{
   pending=no;timer=setTimeout(()=>{broken=true;no(Error('장면 응답 시간 초과'))},ms)
  }),work()])}
 finally{clearTimeout(timer);pending=null}
}
async function wake(){
 if(!lock&&!document.hidden&&!ended)try{
  const l=await navigator.wakeLock?.request('screen')
  if(!l)return
  if(ended||document.hidden)await l.release()
  else{lock=l;l.onrelease=()=>{if(lock===l)lock=null}}
 }catch{}
}
function freeze(){
 if(ended||suspended)return
 suspended=true;clearTimeout(watchdog)
 fault('pause','화면 숨김 또는 페이지 이동')
 data.inflight=null;persist();prior=data.active
 fail('화면 숨김');stopFrame()
 lock?.release().catch(()=>{});lock=null
}
function resume(){
 if(ended||!suspended||document.hidden)return
 started=performance.now();suspended=false
 run()
}
document.addEventListener('visibilitychange',()=>document.hidden?freeze():resume())
addEventListener('pagehide',freeze)
addEventListener('pageshow',resume)
function showStep(n){$('run').textContent='재는 중 '+n+'/12'}
function finish(why){
 if(ended)return
 ended=true;clearTimeout(watchdog)
 fail('마침');stopFrame();lock?.release().catch(()=>{});lock=null
 if(!data.done){
  if(why)fault('end',why)
  while(data.rows.length<stages.length)data.rows.push({...stages[data.rows.length],error:why||'미측정'})
  data.inflight=null;data.done=true;data.finish=Date.now();persist()
  try{local?.setItem(key+'.last',JSON.stringify(data))}catch{}
 }
 display()
}
function skip(job,msg){
 checkpoint({...job,error:String(msg).slice(0,190)})
}
async function run(){
 if(ended||suspended)return
 const mark=++runners
 const active=()=>mark===runners&&!suspended&&!ended
 if(data.done)return finish()
 if(location.protocol==='file:')return finish('게임과 같은 웹 주소에서 열어 주세요')
 if(data.inflight){
  const job=stages[data.rows.length]
  fault('reload','새로고침 또는 탭 종료 뒤 복구')
  data.attempt++;data.inflight=null
  if(data.attempt>=2&&job)skip(job,'반복 중단')
 }
 wake()
 clearTimeout(watchdog)
 watchdog=setTimeout(()=>{if(active())finish('2분 경과')},Math.max(1,limit-elapsed()))
 while(active()&&data.rows.length<stages.length){
  const job=stages[data.rows.length],left=limit-elapsed()
  if(left<1000)return finish('2분 경과')
  showStep(job.num)
  if(job.kind!=='base'&&data.rows.some(r=>r.scene===job.scene&&r.kind==='base'&&r.error)){
   skip(job,'기준 장면 실패');continue
  }
  if(!frame&&connects>=4)return finish('반복 연결 중단')
  const interrupted=data.attempt>0
  data.inflight=job.num;persist()
  try{
   if(broken)stopFrame()
   if(!frame)await guard(connect,Math.min(56000,left+100))
   if(!active())return
   const remain=limit-elapsed(),stagesLeft=13-job.num
   const fast=remain/stagesLeft<5800
   const opts={live:fast?680:1300,pair:fast?340:550,breath:fast?110:200}
   const row=await guard(()=>frame.contentWindow.Bench36.run(job,opts),job.kind==='base'?29500:23500)
   if(!active())return
   const item=JSON.parse(JSON.stringify(row))
   if(!item.samples?.length||item.kind!==job.kind||item.scene!==job.scene)throw Error('측정 기록 누락')
   if(item.kind==='base'&&!item.open)throw Error('처음 열기 기록 없음')
   checkpoint({...job,...decorate(item),retried:interrupted})
  }catch(err){
   if(!active())return
   const msg=String(err?.message||err)
   const gpu=/그래픽 연결|WebGL|context lost/i.test(msg)
   const cut=gpu||broken||/화면 크기|프레임|접근|Detached|closed|NetworkError/i.test(msg)
   fault(gpu?'gpu':'error',msg)
   if(!data.devices.length&&/index.html 404|ci.25 연결 위치|Three.js 판|WebGL 2 필요/.test(msg))return finish(msg)
   if(cut||job.kind==='base')stopFrame()
   if(cut&&data.attempt<1&&limit-elapsed()>14000){
    data.attempt++;data.inflight=null;persist()
    await sleep(1400);continue
   }
   skip(job,msg)
  }
  if(!active())return
  if(data.rows.length===12)break
  const last=data.rows.at(-1)
  const slow=last?.samples?.some(s=>s.stats.median>60)
  const pause=slow?1570:job.kind==='base'?870:1060
  await sleep(pause)
 }
 if(active())finish()
}
function resultLine(){
 const items=[],skipped=[]
 let clean=true
 const toggles={vertex:'정점 압축 해제',batch:'차 개별',wall:'가림',crowd:'세모 제외',shadow:'그림자 끔'}
 for(const r of data.rows){
  if(r.error||r.retried||r.samples.some(s=>!countOK(s.proof)||s.stats.n<20))clean=false
  if(r.error||r.kind==='base'||r.retried||data.faults.some(f=>f.step===r.num&&f.what!=='pause'))continue
  const opts=r.samples.filter(s=>s.test?.fast).sort((x,y)=>x.stats.median-y.stats.median||x.stats.p95-y.stats.p95||y.value-x.value)
  if(!opts.length)continue
  const win=opts[0]
  if(r.kind==='vertex'&&win.proof.garage.textureBytes>r.samples[0].proof.garage.textureBytes){
   skipped.push('정점 해제는 자료량 증가');continue
  }
  if(r.kind==='shadow'&&win.value)toggles.shadow='그림자 켬'
  items.push({kind:r.kind,gain:win.test.delta,label:r.kind==='scale'?'배율 '+win.value:toggles[r.kind]})
 }
 const unstable=data.faults.some(f=>f.what==='gpu'||f.what==='reload')
 items.sort((a,b)=>a.gain-b.gain)
 const pick=data.devices.some(buildDiff)?'기준판 다름 · 판 확인':unstable?'기본 유지 · 중단 확인':items.length?items.slice(0,3).map(x=>x.label).join(' + '):clean?'기본 유지':'기본 유지 · 자료 부족'
 return {pick,clean,skipped,unstable,items}
}
const signed=x=>(x>0?'+':x<0?'−':'')+Math.abs(x)+'%'
const fms=x=>Number.isFinite(x)?String(x<99.95?+x.toFixed(1):Math.round(x)):'—'
function cell(tr,text,cls=''){
 const td=document.createElement('td');td.textContent=text
 if(cls)td.className=cls;tr.appendChild(td)
 return td
}
function drawRow(id){
 const tr=document.createElement('tr');$(id).tBodies[0].appendChild(tr);return tr
}
function display(){
 const info=data.devices.at(-1),done=data.rows.filter(x=>!x.error).length
 const lines=['AN’S 휴대전화 성능표 36.1',base,'장면 | 보통 ms | p95 ms | 열기 초 | JS MB | 100ms 이상 횟수 | 표본']
 const count=data.faults.filter(x=>x.what==='gpu').length
 const re=data.faults.filter(x=>x.what==='reload'||x.what==='pause').length
 const result=resultLine(),short=data.rows.some(r=>r.samples?.some(s=>s.stats.n<20))
 const memoryOK=data.rows.some(r=>r.kind==='base'&&r.samples?.[0]?.stats?.jsMB>0)
 const hasBuffer=data.rows.some(r=>r.kind==='base'&&r.samples?.[0]?.memory?.glBuffer>0)
 const useBuffer=!memoryOK&&hasBuffer
 if(useBuffer)$('unit').textContent='한 장 ms · 열기 초 · GL 버퍼 MB'
 const showInfo=info?info.pixels.join('×')+' · 기본 '+info.dpr+'배':'그래픽 정보 없음'
 $('meta').textContent=showInfo+' · '+done+'/12 완료 · '+Math.round(data.active/1000)+'초'
 for(const id of ['base','ab'])$(id).tBodies[0].replaceChildren()
 let missing=false,wrong=false
 for(const r of data.rows.filter(x=>x.kind==='base')){
  const tr=drawRow('base'),s=r.samples?.[0],v=s?.proof,m=s?.stats
  const label=floors[r.scene],n=v?.vehicles?.drawn??(r.scene==='4F'?v?.people?.drawn:null)
  const first=cell(tr,label)
  if(n!=null){
   const tail=document.createElement('span');tail.textContent=String(n)
   tail.className=countOK(v)?'ok':'bad';first.append(tail)
   if(!countOK(v)||s.minDrawn!==s.maxDrawn){wrong=true;tail.className='bad'}
  }
  if(!s){
   const msg=cell(tr,'미측정','bad');msg.colSpan=5;lines.push(label+' | '+r.error);continue
  }
  const heap=useBuffer&&s.memory?.glBuffer>0?Math.round(s.memory.glBuffer/1e6):Number.isFinite(m.jsMB)?Math.round(m.jsMB):'—'
  if(heap==='—')missing=true
  cell(tr,fms(m.median))
  cell(tr,m.n<20?'부족':fms(m.p95),m.n<20?'bad':'')
  cell(tr,string(r.open/1000,r.open>=99950?0:1))
  cell(tr,heap)
  const gpu=data.faults.some(f=>f.step===r.num&&f.what==='gpu')
  cell(tr,gpu?'복구':m.stalls?m.stalls+'회':'0',gpu||m.stalls?'bad':'mute')
  lines.push([label+(n?' '+n:''),m.median,m.n>=20?m.p95:'표본 부족',string(r.open/1000,3),heap,m.stalls,m.n].join(' | '))
 }
 const pair=s=>s?Math.round(s.stats.median)+'/'+(s.stats.n>=20?Math.round(s.stats.p95):'—'):'—'
 if(useBuffer)lines[2]=lines[2].replace('JS MB','GL 버퍼 요청 MB')
 lines.push('시험 | 장면 | 기준 보통/p95 ms | 변경 보통/p95 ms | 시간 차이')
 for(const kind of Object.keys(tests)){
  const r=data.rows.find(x=>x.kind===kind)
  if(!r)continue
  const a=r.samples?.[0]
  for(const opt of kind==='scale'?[1,1.5,2]:[null]){
   const tr=drawRow('ab'),s=opt===null?r.samples?.[1]:r.samples?.find(v=>v.value===opt)
   const name=kind==='scale'?'배율 '+opt+'배':tests[kind]+' '+(kind==='vertex'||kind==='batch'||kind==='shadow'&&a?.value!==false?'끔':'켬')
   cell(tr,name)
   const c=s?.test,baseline=s&&s===a
   const label=!s?'미측정':baseline?'기본':c?.valid?signed(c.delta):c?.reason||'보류'
   cell(tr,pair(a));cell(tr,pair(s))
   cell(tr,label,c?.fast?'ok':baseline?'mute':!s||label==='그림 차이'||c?.delta>7?'bad':'mute')
   lines.push([name,floors[r.scene],pair(a),pair(s),label].join(' | '))
  }
 }
 const p=document.createElement('b');p.textContent='빠른 조합 추천'
 $('pick').replaceChildren(p,document.createTextNode(result.pick))
 const timeUp=data.faults.some(f=>f.what==='end'&&f.msg.includes('2분'))
 const remark=data.rows.every(r=>r.error)?data.rows[0]?.error:
  [timeUp?'2분 종료':'',wrong?'빨간 수량은 확인 필요':'',short?'20장 미만은 p95 보류':'',missing?'JS 미지원은 — 표시':'',
   '끊김은 100ms 이상', '−가 빠름', '조합은 개별 시험 기준'].filter(Boolean).join(' · ')
 $('detail').textContent=String(remark||'').slice(0,105)
 $('status').textContent='그래픽 끊김 '+count+'회 · 재개 '+re+'회'+(!saved?' · 기기 저장 안 됨':'')
 $('time').textContent=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(data.finish))+(data.devices.some(buildDiff)?' · 판 확인':' · ci/25')
 lines.push('빠른 조합 추천 '+result.pick,...result.skipped,$('status').textContent,$('time').textContent)
 for(const f of data.faults)lines.push('중단 '+f.step+' '+f.msg)
 lines.push('상세 기록 JSON',JSON.stringify({...data,recommendation:result}))
 finalText=lines.join('\n')
 $('copy').onclick=copy
 $('run').hidden=true;$('sheet').hidden=false;document.body.className='done'
 fit()
}
function fit(){
 const s=$('sheet')
 if(s.hidden)return
 s.style.zoom=''
 const p=$('pick')
 p.style.fontSize=''
 for(let n=94;n>=75&&p.scrollWidth>p.clientWidth+1;n-=2)p.style.fontSize=n+'%'
 if(innerHeight>=innerWidth&&s.scrollHeight>innerHeight-1)
  s.style.zoom=String(Math.max(.80,Math.min(1,(innerHeight-3)/s.scrollHeight)))
}
addEventListener('resize',fit)
async function copy(){
 const b=$('copy'),t=$('manual')
 try{
  await navigator.clipboard.writeText(finalText)
 }catch{
  t.hidden=false;t.value=finalText;t.focus();t.select();t.setSelectionRange(0,t.value.length)
  try{if(!document.execCommand('copy'))throw Error()}catch{
   b.textContent='전체 선택됨';$('status').textContent='선택한 결과를 길게 눌러 복사하세요';return
  }
  t.hidden=true
 }
 b.textContent='복사됨';setTimeout(()=>{b.textContent='복사'},2300)
}
if(data.done)finish()
else if(document.hidden)freeze()
else run().catch(e=>finish('측정 오류 '+String(e?.message||e).slice(0,80)))
})()
