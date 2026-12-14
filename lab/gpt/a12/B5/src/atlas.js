// Single immutable logo sheet. Each row is 1024x256 with its original margins.
// Both the texture and the reference come directly from this decoded PNG.
const B5Atlas=(()=>{
 const url='data:image/png;base64,__ANS_PNG__'
 const debug=(()=>{
   if(new URLSearchParams(location.search).has('debug'))return true
   if(location.href!=='about:srcdoc'||parent===window)return false
   try{if(new URL(document.baseURI).searchParams.has('debug'))return true}catch{}
   try{return new URLSearchParams(parent.location.search).has('debug')||window.frameElement?.dataset.debug==='1'}catch{return false}
 })()
 let image=null,failure=''
 const ready=new Promise(resolve=>{
   const png=new Image()
   png.onload=()=>{
    if(png.naturalWidth===1024&&png.naturalHeight===512)image=png
    else failure='로고 PNG 크기 불일치'
    resolve()
   }
   png.onerror=()=>{failure='내장 로고 PNG 해독 실패';resolve()}
   png.src=url
 })
 function draw(){
   const c=document.createElement('canvas')
   c.width=1024;c.height=512
   const g=c.getContext('2d',{willReadFrequently:true})
   if(image)g.drawImage(image,0,0)
   return c
 }
 function compare(canvas,errors){
   if(failure)errors.push(failure)
   const bytes=c=>c.getContext('2d').getImageData(0,0,1024,512).data
   const a=bytes(draw()),b=bytes(canvas)
   let diff=0,upper=0,lower=0
   for(let j=0;j<a.length;j+=4){
     if(a[j]!==b[j]||a[j+1]!==b[j+1]||a[j+2]!==b[j+2]||a[j+3]!==b[j+3])diff++
     if(b[j+3]!==0){if(j<b.length/2)upper++;else lower++}
   }
   if(!upper||!lower)errors.push('로고 PNG 한 행 이상이 비어 있음')
   if(diff)errors.push('내장 로고와 다른 픽셀 수 '+diff)
   return {width:1024,height:512,source:'src/ans.png',pngSha256:'__ANS_SHA__',inkPixels:[upper,lower],differentPixels:diff}
 }
 function status(errors){
   const visible=debug&&errors.length>0,badge=document.getElementById('fault')
   document.body.classList.toggle('failed',visible)
   badge.hidden=!visible
   badge.textContent=visible?'명세 검사 실패 · '+errors[0]:''
 }
 function check(errors){
   if(failure)errors.push(failure)
   return {width:1024,height:512,source:'src/ans.png',pngSha256:'__ANS_SHA__',pixelTest:'debug-only'}
 }
 return Object.freeze({ready,draw,compare,check,status,debug})
})()
