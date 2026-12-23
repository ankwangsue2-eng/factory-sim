// Classic scripts also work from a local, unzipped file.
const Loader18=(()=>{
 const memo=new Map(), record=[], loaded=new Set(), texts=new Map()
 const hud=document.createElement('div')
 hud.id='progress18'
 hud.style.cssText='position:fixed;pointer-events:none;z-index:990;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);padding:9px 15px 10px;box-shadow:0 4px 24px #11233322;border-radius:10px;background:#202937eb;color:white;min-width:174px;font:500 12px/1.6 Pretendard,system-ui;letter-spacing:-.02em'
 const name=document.createElement('div'),meter=document.createElement('progress')
 meter.style.cssText='height:5px;width:100%;accent-color:#dec599;display:block;margin-top:4px'
 hud.setAttribute('role','status');meter.setAttribute('aria-label','자료 준비 진행률');hud.append(name,meter);hud.hidden=true;document.body.appendChild(hud)
 const fail=k=>Error(k+' · 자료를 불러올 수 없습니다. 압축을 모두 풀었는지 확인해 주세요.')
 // Over http(s) a pack is downloaded with fetch, so the watchdog sees every
 // arriving chunk: a slow phone connection is progress, not a hang. Only one
 // pack downloads at a time, so the pack on screen never shares bandwidth
 // with megabytes of later packs. A local file:// copy keeps classic tags.
 const streamed=/^https?:$/.test(location.protocol)&&typeof fetch==='function'
 let watching=null
 function download(k){
  if(texts.has(k))return texts.get(k)
  const job={got:0,size:0}
  job.done=(async()=>{
   const res=await fetch('packs/'+k+'.js?v='+(['floor-16F','commons','plaza','theatres','people','retail-fashion','parking','l5-engine'].includes(k)?'25i5':['commons','people','retail-fashion','retail-upper','parking','market'].includes(k)?'22b':'21e'))
   if(!res.ok)throw fail(k)
   const enc=res.headers.get('content-encoding'),len=+res.headers.get('content-length')
   job.size=!enc||enc==='identity'?len||0:0
   if(!res.body?.getReader)return res.text()
   const reader=res.body.getReader(),parts=[]
   for(;;){
    const {done,value}=await reader.read()
    if(done)break
    parts.push(value);job.got+=value.length
    globalThis.R6Health?.pulse?.()
    if(watching===job)watching.show?.()
   }
   return new TextDecoder().decode(await new Blob(parts).arrayBuffer())
  })()
  job.done.catch(()=>{texts.delete(k)})
  texts.set(k,job);return job
 }
 function execute(k,code){
  const node=document.createElement('script')
  node.text=code+'\n//# sourceURL=packs/'+k+'.js'
  document.head.append(node);node.remove()
 }
 function load(k){
  if(memo.has(k))return memo.get(k)
  const t=performance.now()
  const promise=streamed?(async()=>{
   let code
   try{code=await download(k).done}catch(e){throw fail(k)}
   execute(k,code);texts.delete(k);loaded.add(k);record.push({id:k,ms:Math.round(performance.now()-t)})
  })():new Promise((res,rej)=>{
   const node=document.createElement('script')
   node.async=true;node.src='packs/'+k+'.js?v='+(['floor-16F','commons','plaza','theatres','people','retail-fashion','parking','l5-engine'].includes(k)?'25i5':['commons','people','retail-fashion','retail-upper','parking','market'].includes(k)?'22b':'21e')
   node.onload=()=>{node.remove();loaded.add(k);record.push({id:k,ms:Math.round(performance.now()-t)});res()}
   node.onerror=()=>{node.remove();rej(fail(k))}
   document.head.append(node)
  })
  promise.catch(()=>{memo.delete(k)})
  memo.set(k,promise);return promise
 }
 async function run(label,keys){
  const rest=keys.filter(k=>!loaded.has(k))
  if(!rest.length)return
  hud.hidden=false;meter.max=rest.length;meter.value=0;name.textContent=label+' 준비 중'
  try{
   for(let [i,k] of rest.entries()){
    const detail=label+' 자료 '+(i+1)+'/'+rest.length+' · '+k
    R6Health.watch(detail,30000);meter.max=rest.length;meter.value=i
    name.textContent=detail
    if(streamed&&!memo.has(k)){
     const job=download(k)
     job.show=()=>{
      const mb=(job.got/1048576).toFixed(1)
      name.textContent=detail+' · '+(job.size?mb+'/'+(job.size/1048576).toFixed(1):mb)+'MB'
      if(job.size)meter.value=i+Math.min(.99,job.got/job.size)
     }
     watching=job
     try{await job.done}catch(e){}
     watching=null
     // Start the next pack only now: it downloads while this one is parsed
     // and while the next frame is drawn.
     if(rest[i+1]&&!R6Health.stopped)download(rest[i+1])
    }
    await load(k);meter.value=i+1
    await (label==='1F'?Detail26.turn1():boot.frame())
   }
  }
  finally{hud.hidden=true;watching=null}
 }
 function upload(i,n){
  if(R6Health.stopped)return
  hud.hidden=false;meter.max=n;meter.value=i
  name.textContent=R6Health.phase+' · '+Math.floor(100*i/n)+'%'
 }
 function progress(label){
  hud.hidden=false;name.textContent=label
  meter.removeAttribute('value')
 }
 return {load,run,record,loaded,upload,progress}
})()
window.Loader18=Loader18
