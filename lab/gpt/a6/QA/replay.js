// Run in the offline comparison document. Only a single renderer lives at a time.
let rendering=false
function captureLocal(kind,key){
 return new Promise((resolve,reject)=>{
  const frame=document.createElement('iframe')
  frame.setAttribute('aria-hidden','true');frame.tabIndex=-1
  frame.style.cssText='position:fixed;left:0;top:0;width:1280px;height:800px;transform-origin:0 0;transform:scale(.01);border:0;opacity:.01;pointer-events:none'
  let finished=false
  const end=(err,value)=>{
   if(finished)return
   finished=true;clearTimeout(timeout);window.removeEventListener('message',onmessage)
   frame.remove()
   if(err)reject(err);else resolve(value)
  }
  const timeout=setTimeout(()=>end(Error('준비 시간이 길어 보관 사진을 유지합니다.')),75000)
  function onmessage({source,data}){
   if(source!==frame.contentWindow||data?.kind!==kind||data.key!==key||!data.pic?.startsWith('data:image/jpeg;base64,'))return
   if(data.pic.length<8000)return end(Error('화면을 읽을 수 없어 보관 사진을 유지합니다.'))
   end(null,data.pic)
  }
  window.addEventListener('message',onmessage)
  frame.onerror=()=>end(Error('원본 파일을 열 수 없습니다. ZIP 전체를 풀고 다시 열어 주세요.'))
  frame.src=(kind==='model'?'index.html?debug&':'QA/Original.html?')+'shot='+encodeURIComponent(key)+'&record=1'
  document.body.append(frame)
 })
}
for(const section of document.querySelectorAll('article.pair')){
 const trigger=section.querySelector('button.rebuild'),note=section.querySelector('span.render-note')
 trigger.onclick=async()=>{
  if(rendering)return
  rendering=true
  const controls=document.querySelectorAll('.rebuild')
  controls.forEach(b=>b.disabled=true)
  const sources=[]
  try{
   for(const kind of ['original','model']){
    note.textContent=(kind==='original'?'게임 원본':'6차')+'을 그리는 중…'
    const pic=await captureLocal(kind,section.id)
    const im=new Image();im.src=pic;await im.decode()
    if(Math.abs(im.width/im.height-1.6)>.002)throw Error('카메라 비율이 달라 보관 사진을 유지합니다.')
    sources.push(pic)
   }
   section.querySelectorAll('a.photo').forEach((a,i)=>{a.href=sources[i];a.querySelector('img').src=sources[i]})
   section.dataset.fresh='1'
   note.textContent='두 화면을 지금 기기에서 다시 그렸습니다.'
  }catch(e){note.textContent=e.message}
  finally{controls.forEach(b=>b.disabled=false);rendering=false}
 }
}
