// Classic scripts also work from a local, unzipped file.
const Loader18=(()=>{
 const memo=new Map(), record=[], loaded=new Set()
 const hud=document.createElement('div')
 hud.id='progress18'
 hud.style.cssText='position:fixed;pointer-events:none;z-index:990;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);padding:9px 15px 10px;box-shadow:0 4px 24px #11233322;border-radius:10px;background:#202937eb;color:white;min-width:174px;font:500 12px/1.6 Pretendard,system-ui;letter-spacing:-.02em'
 const name=document.createElement('div'),meter=document.createElement('progress')
 meter.style.cssText='height:5px;width:100%;accent-color:#dec599;display:block;margin-top:4px'
 hud.setAttribute('role','status');meter.setAttribute('aria-label','자료 준비 진행률');hud.append(name,meter);hud.hidden=true;document.body.appendChild(hud)
 function load(k){
  if(memo.has(k))return memo.get(k)
  const t=performance.now()
  const promise=new Promise((res,rej)=>{
   const node=document.createElement('script')
   node.async=true;node.src='packs/'+k+'.js'
   node.onload=()=>{node.remove();loaded.add(k);record.push({id:k,ms:Math.round(performance.now()-t)});res()}
   node.onerror=()=>{memo.delete(k);node.remove();rej(Error(k+' · 자료를 불러올 수 없습니다. 압축을 모두 풀었는지 확인해 주세요.'))}
   document.head.append(node)
  })
  memo.set(k,promise);return promise
 }
 async function run(label,keys){
  const rest=keys.filter(k=>!loaded.has(k))
  if(!rest.length)return
  hud.hidden=false;meter.max=rest.length+1;meter.value=1;name.textContent=label+' 준비 중'
  try{
   // Fetch small related packs concurrently, preserve order of dependent scripts.
   const ahead=new Map()
   function stage(k){
    if(!k||ahead.has(k))return
    let link=document.createElement('link');link.rel='preload';link.as='script';link.href='packs/'+k+'.js'
    ahead.set(k,link);document.head.append(link)
   }
   for(let [i,k] of rest.entries()){
    stage(rest[i+1]);if(!R6Health.safe)stage(rest[i+2])
    const detail=label+' 자료 '+(rest.indexOf(k)+1)+'/'+rest.length+' · '+k
    R6Health.watch(detail,30000);meter.value=rest.indexOf(k)+1
    name.textContent=detail;await load(k);ahead.get(k)?.remove();meter.value++;await boot.frame()
   }
  }
  finally{hud.hidden=true}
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
