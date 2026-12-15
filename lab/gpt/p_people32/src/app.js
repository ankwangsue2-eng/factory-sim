(()=>{
 const get=id=>document.getElementById(id),all=q=>Array.from(document.querySelectorAll(q))
 const template='<!doctype html>\n'+document.documentElement.outerHTML
 const embedded=JSON.parse(get('sources').textContent)
 const message=(s,bad=false)=>{get('status').textContent=s;get('status').classList.toggle('bad',bad)}
 const labels={left:'왼눈',right:'오른눈',templeL:'왼쪽 관자',templeR:'오른쪽 관자',nose:'코끝',mouth:'입술',chin:'턱끝',top:'정수리',hairline:'이마선',part:'가르마'}
 const regions={eyes:'눈',brows:'눈썹',nose:'코',mouth:'입',contour:'볼·턱선',skin:'피부',hair:'머리'}
 const cn=get('view'),art=get('art'),ctx=art.getContext('2d')
 const order=[2,26,4,28],files=new Map(),list=[]
 const titles=['01_Front32.jpg','02_Side32.jpg','03_Pairs.jpg']
 const keys=['front','side','pairs']
 const base='lab/gpt/p_people32/'
 const v=viewport32(cn)
 let chosen=null,active=null,batch=null,mode='face',angle=0,editing=false,working=false,perf=null
 const failures=[]
 const toggle=(work)=>{working=work;get('progress').hidden=!work;get('progress').value=0
  for(const el of all('button,select,input'))el.disabled=work
 }
 async function guarded(fn){
  if(working)return
  try{toggle(true);await fn()}
  catch(e){failures.push(e.message);message(e.message,true);console.error(e)}
  finally{toggle(false)}
 }
 for(const [id,job] of Object.entries(jobs32))get('job').add(new Option(job,id))
 for(const [k,name] of Object.entries(labels))get('pt').add(new Option(name,k))
 function sheets(){
  get('sheets').replaceChildren()
  TAG32.forEach((tag,k)=>{
   const li=document.createElement('div');li.className='sheet'
   li.innerHTML='<span>'+id32(4*k+1)+' – '+id32(4*k+4)+'</span><code>'+(files.get(k)?.name||tag)+'</code><b>'+(files.has(k)?'준비됨':'')+'</b>'
   get('sheets').append(li)
  })
 }
 sheets()
 function steer(){
  if(mode==='group')return
  const rec=chosen,m=rec.land,[x,y]=m.left,[u,w]=m.right
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#fff';ctx.fillRect(0,0,640,768)
  const k=64*768/rec.span/Math.hypot(u-x,w-y)
  ctx.translate(320,rec.anchor[1]*2);ctx.scale(k,k);ctx.rotate(-Math.atan2(w-y,u-x));ctx.translate(-(x+u)/2,-(y+w)/2)
  ctx.drawImage(rec.crop,0,0)
  const xf=ctx.getTransform();rec.toImg=xf.inverse()
  ctx.setTransform(1,0,0,1,0,0)
  if(editing)for(const key of [...Object.keys(labels).filter(a=>a!==get('pt').value),get('pt').value]){
   const p=xf.transformPoint(new DOMPoint(...rec.land[key]))
   ctx.beginPath();ctx.arc(p.x,p.y,key===get('pt').value?10:7,0,tau)
   ctx.fillStyle=key===get('pt').value?'#b23b52':'#157e76';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='white';ctx.stroke()
  }
 }
 function info(){
  const r=chosen
  get('numRaw').textContent=id32(r.id)+' / 32'
  get('num').textContent=r.score.score??'—';get('job').value=r.job
  get('meters').replaceChildren()
  for(const [k,txt] of Object.entries(regions)){
   const n=r.score.regions[k],el=document.createElement('div')
   el.className='meter';el.innerHTML='<span>'+txt+'</span><div><i style="width:'+(n||0)+'%"></i></div><b>'+(n??'—')+'</b>'
   get('meters').append(el)
  }
  const valid=list.filter(r=>r.score.score!=null)
  const avg=valid.length?(valid.reduce((n,r)=>n+r.score.score,0)/valid.length).toFixed(1):'—'
  const review=list.filter(a=>a.score.warnings.length).map(a=>id32(a.id))
  get('check').textContent='정면 평균 '+avg+'점 · '+valid.length+'명 채점'+(review.length?' · 기준점 확인 권장 '+review.join(', '):'')
  get('title').textContent='직원 '+id32(r.id)+'   /   '+jobs32[r.job]
  message((order.includes(r.id)?'두 쌍 비교 대상입니다. ':'')+(r.score.warnings[0]||'얼굴을 돌려 사선과 옆모습을 확인하세요.'))
  for(const b of all('#rail button'))b.setAttribute('aria-pressed',+b.dataset.id===r.id)
 }
 function capture(r){
  const m=makeFull32(r)
  try{v.expose(r,m)}finally{release32(m)}
 }
 function draw(){
  const groupMode=mode==='group'
  if(!groupMode&&!active)return
  if(groupMode&&!batch)return
  const w=min(1550,max(360,Math.round(cn.clientWidth*min(2,devicePixelRatio||1))))
  v.size(w,Math.round(w*(groupMode?1/1.15:1.2)))
  v.draw(groupMode?batch:active,angle*PI/180,mode,0)
  get('angle').textContent=Math.round(angle)+'°'
 }
 function changeMode(which){
  mode=which
  const g=mode==='group'
  get('app').classList.toggle('group',g)
  get('one').setAttribute('aria-pressed',!g);get('many').setAttribute('aria-pressed',g)
  get('modelLabel').textContent=g?'원거리 · 32명 한 화면':'3D 모형'
  get('body').setAttribute('aria-pressed',mode==='body')
  get('body').textContent=mode==='body'?'얼굴':'전신'
  if(g)get('title').textContent='32명 · 원거리 모형'
 }
 function enter(r,keep=false){
  if(!keep)angle=0
  if(active)release32(active)
  chosen=r;active=makeFull32(r)
  changeMode(keep&&mode==='body'?'body':'face')
  info();steer();draw()
 }
 function rail(){
  get('rail').replaceChildren()
  for(const r of list){
   const e=document.createElement('button'),i=new Image()
   e.dataset.id=r.id;e.classList.toggle('special',order.includes(r.id))
   i.alt=r.id+'번';i.src=r.preview||r.front.toDataURL('image/jpeg',.91)
   const label=document.createElement('span');label.textContent=id32(r.id)
   e.append(i,label);e.onclick=()=>enter(r);get('rail').append(e)
  }
 }
 function memoryLine(){
  const spec=batch.userData
  return '원거리 정지 32명 · '+spec.triangles.toLocaleString('ko-KR')+' 삼각형 · '+spec.drawCalls+'회 그리기 · 정점과 인덱스, 텍스처 '+((spec.geometryBytes+spec.textureBytes)/1048576).toFixed(2)+' MiB'
 }
 async function ensureBatch(){
  if(!batch){
   message('원거리 모형을 하나로 묶는 중입니다.')
   batch=await group32(list,i=>get('progress').value=i)
   if(batch.userData.people!==32)throw Error('32명 묶음 검사 실패')
   get('performance').textContent=memoryLine()
  }
 }
 async function crowd(){
  await ensureBatch();changeMode('group')
  if(active){release32(active);active=null}
  angle=0;draw()
  message('원거리 정지 자세입니다. 썸네일을 누르면 개별 얼굴로 돌아갑니다.')
 }
 async function benchmark(){
  await crowd()
  const count=100,times=[]
  message('32명 정지 모형을 회전하며 화면 속도를 측정합니다.')
  for(let i=0;i<=count+10;i++){
   await pause32()
   angle=4*sin(i*.074)
   draw()
   if(i>=10)times.push(performance.now())
   get('progress').value=i/(count+10)*32
  }
  const fps=1000*count/(times.at(-1)-times[0])
  perf={fps:+fps.toFixed(1),count,width:cn.width,height:cn.height,triangles:v.web.info.render.triangles,calls:v.web.info.render.calls,scene:'32 static people, camera turn, no building'}
  angle=0;draw()
  message(perf.width+' × '+perf.height+' · 현재 기기에서 '+perf.fps+' FPS')
  get('performance').textContent=memoryLine()+' · 현재 화면 '+perf.fps+' FPS'
 }
 function singleJob(id){
   return [1,3,5,7,10,12,13,15,17,19,22,24,25,27,30,32].includes(id)?'brand':'office'
 }
 async function processSheets(newFiles,settings={}){
  const token=new Map()
  for(const f of newFiles){
    const idx=sheetNum32(f.name)
    if(idx<0)throw Error('목록에 없는 파일입니다. '+f.name+' · 01~08 이름도 사용할 수 있습니다.')
    if(token.has(idx))throw Error('같은 순번의 원화가 두 장입니다. '+(idx+1)+'번째를 확인하세요.')
    token.set(idx,f)
  }
  if(list.length===32||newFiles.length===8)files.clear()
  for(const [k,f] of token)files.set(k,f)
  sheets()
  if(files.size!==8){
    message('원화 '+files.size+' / 8장 · 나머지 파일을 열어 주세요.')
    get('gate').hidden=false;get('app').hidden=true;get('modes').hidden=get('save').hidden=true
    return
  }
  const loaded=[]
  const seen=new Set()
  for(let i=0;i<8;i++){
    const f=files.get(i),digest=await blobId32(f)
    if(seen.has(digest))throw Error((i+1)+'번째 원화와 동일한 파일이 이미 있습니다.')
    seen.add(digest)
    const img=await source32(f)
    if(img.naturalWidth!==2720||img.naturalHeight!==1530)throw Error(f.name+' · 2720 × 1530 원본을 사용해 주세요.')
    loaded.push({name:f.name,digest,blob:f,img})
  }
  if(active)release32(active);if(batch)release32(batch)
  active=null;batch=null;perf=null;chosen=null;list.length=0
  get('gate').hidden=false;get('app').hidden=true;get('modes').hidden=get('save').hidden=true
  for(let i=0;i<8;i++){
    const sheet=loaded[i]
    for(let slot=0;slot<4;slot++){
     const id=i*4+slot+1
     message('원화에서 '+id+'번째 얼굴과 재단판 몸을 만들고 있습니다.')
     await pause32()
     const rec={id,sheet,job:singleJob(id),...normalizeArt32(sheet.img,slot,id)}
     rec.before=structuredClone(rec.land)
     const saved=settings[id]
     if(saved&&saved.sourceDigest===sheet.digest&&saved.id===id&&saved.indexInSheet===slot+1){
      if(saved.landmarks)rec.land=structuredClone(saved.landmarks)
      if(jobs32[saved.job])rec.job=saved.job
      if(saved.preview&&saved.anchor&&saved.parts){
       Object.assign(rec,{preview:saved.preview,anchor:saved.anchor,span:64*384/saved.anchor[2],hints:saved.shape,near:saved.near,
          score:{score:saved.frontal,warnings:saved.warnings,regions:saved.parts}})
      }
     }
     try{if(!rec.preview)capture(rec)}catch(err){throw Error(id+'번 · '+err.message)}
     list.push(rec)
     get('progress').value=id
    }
    delete sheet.img
  }
  if(!list[0].preview)await ensureBatch()
  else get('performance').textContent='32명 함께를 누르면 원거리 모형을 묶습니다.'
  get('gate').hidden=true;get('app').hidden=get('modes').hidden=get('save').hidden=false
  rail();enter(list[0])
 }
 function update(r){
  const prev=r.land
  try{capture(r);delete r.preview;rail();enter(r,true);release32(batch);batch=null;perf=null;get('performance').textContent='32명 함께를 누르면 변경한 모형을 다시 묶습니다.'}
  catch(e){r.land=r.lastGood||r.before;steer();message(e.message,true);return}
  r.lastGood=structuredClone(prev)
 }
 function fileHandler(e){
  const fs=Array.from(e.target.files);e.target.value=''
  if(fs.length)guarded(()=>processSheets(fs))
 }
 get('picker').onchange=get('pick8').onchange=fileHandler
 document.ondragover=e=>{e.preventDefault();document.body.classList.add('drag')}
 document.ondragleave=()=>document.body.classList.remove('drag')
 document.ondrop=e=>{e.preventDefault();document.body.classList.remove('drag');const fs=Array.from(e.dataTransfer.files);if(fs.length)guarded(()=>processSheets(fs))}
 get('one').onclick=()=>enter(chosen)
 get('many').onclick=()=>guarded(crowd)
 get('perf').onclick=()=>guarded(benchmark)
 get('body').onclick=()=>{changeMode(mode==='body'?'face':'body');draw()}
 get('job').onchange=e=>{chosen.job=e.target.value;update(chosen)}
 all('[data-a]').forEach(e=>e.onclick=()=>{angle=+e.dataset.a;draw()})
 get('edit').onclick=()=>{
  editing=!editing
  get('app').classList.toggle('edit',editing);get('undo').hidden=get('pt').hidden=!editing
  get('edit').textContent=editing?'조정 끝내기':'기준점 조정'
  steer();draw()
 }
 get('undo').onclick=()=>{chosen.land=structuredClone(chosen.before);update(chosen)}
 get('pt').onchange=steer
 let drag=null
 cn.onpointerdown=e=>{if(working)return;drag=[e.clientX,angle];cn.setPointerCapture(e.pointerId)}
 cn.onpointermove=e=>{if(!drag)return;const lim=mode==='group'?25:180;angle=max(-lim,min(lim,drag[1]+(e.clientX-drag[0])*210/cn.clientWidth));draw()}
 cn.onlostpointercapture=()=>drag=null
 let move=null
 function artxy(e){
  const b=art.getBoundingClientRect()
  return chosen.toImg.transformPoint(new DOMPoint((e.clientX-b.x)/b.width*640,(e.clientY-b.y)/b.height*768))
 }
 art.onpointerdown=e=>{
  if(!editing||working)return
  art.setPointerCapture(e.pointerId)
  const pt=artxy(e),r=chosen
  const nearest=Object.keys(labels).map(n=>[n,Math.hypot(r.land[n][0]-pt.x,r.land[n][1]-pt.y)]).sort((a,b)=>a[1]-b[1])[0]
  if(nearest[1]<14*Math.abs(r.toImg.a))get('pt').value=nearest[0]
  move=get('pt').value;r.lastGood=structuredClone(r.land)
  art.onpointermove(e)
 }
 art.onpointermove=e=>{if(!move)return
  const q=artxy(e)
  chosen.land[move]=[max(0,min(chosen.crop.width-1,q.x)),max(0,min(chosen.crop.height-1,q.y))]
  steer()
 }
 art.onlostpointercapture=()=>{if(move){move=null;update(chosen)}}
 window.addEventListener('resize',()=>{if(!working&&chosen)draw()})
 async function photo(kind){
  for(const r of list)if(!r.front){
   message('정면과 옆면 촬영 · '+r.id+' / 32')
   capture(r);await pause32()
  }
  draw()
  const c=buildPlate32(list,kind)
  const result=await jpeg32(c,.96);c.width=c.height=1
  return result
 }
 async function populated(){
   const source=[]
   for(let n=0;n<8;n++){
     const f=files.get(n)
     source.push({name:f.name,data:await dataURL32(f)})
   }
   const payload=JSON.stringify({source,settings:Object.fromEntries(list.map(r=>[r.id,recordMeta32(r)]))}).replace(/</g,'\\u003c')
   const start='<script id="sources" type="application/json">',i=template.indexOf(start)+start.length,j=template.indexOf('</scr'+'ipt>',i)
   return template.slice(0,i)+payload+template.slice(j)
 }
 async function packAll(){
  await ensureBatch()
  const z=peopleArchive()
  message('비교 사진과 결과 페이지를 저장하고 있습니다.')
  for(let k=0;k<3;k++){await z.add(base+titles[k],await photo(keys[k]));await pause32()}
  await z.add(base+'04_Scores.csv',tabulate32(list))
  await z.add(base+'05_Performance.json',JSON.stringify({batch:batch.userData,measurement:perf},null,2))
  await z.add(base+'portraits.json',JSON.stringify(list.map(recordMeta32),null,2))
  await z.add(base+'index.html',await populated())
  for(let r of list){
    message('3D 얼굴 저장 중 · '+r.id+' / 32')
    await z.add(base+'models/'+id32(r.id)+'.glb',await glb32(r));get('progress').value=r.id;await pause32()
  }
  await z.add(base+'README.txt','index.html을 열면 원화에서 한 명씩 3D 얼굴과 몸을 만듭니다.\r\n'+memoryLine()+'\r\nGLB는 머리 단독, +Y 위, +Z 정면, 미터 단위입니다. 기준점과 원본 그림은 index.html에 들어 있습니다. \r\n점수는 눈 간격을 맞춰 계산한 정면 비교값입니다. 뒤통수와 깊이는 추정값입니다. 유니폼은 비교를 위해 처음에는 재단판 사무복과 브랜드 판매복으로 표시합니다. 각 인물 옷은 직무 목록에서 변경할 수 있습니다.')
  download32(z.finish(),'ANs_People32.zip')
  message('32명 GLB와 비교판, 점수표, 원화가 들어간 실행 페이지를 저장했습니다.')
 }
 get('save').onclick=()=>guarded(packAll)
 get('model').onclick=()=>guarded(async()=>download32(await glb32(chosen),id32(chosen.id)+'.glb'))
 get('table').onclick=()=>download32(new Blob([tabulate32(list)],{type:'text/csv;charset=utf-8'}),'04_Scores.csv')
 all('[data-kind]').forEach(e=>e.onclick=()=>guarded(async()=>download32(await photo(e.dataset.kind),titles[keys.indexOf(e.dataset.kind)])))
 if(embedded.source?.length===8)guarded(async()=>{
   const ff=embedded.source.map(s=>{const raw=atob(s.data.split(',')[1]),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return new File([bytes],s.name,{type:s.data.split(';')[0].slice(5)})})
   await processSheets(ff,embedded.settings)
 })
})()

