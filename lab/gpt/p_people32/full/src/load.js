window.prepared=Object.create(null)
let ticket=0
async function loadPerson(key){
 const q=++ticket
 const tag=document.createElement('script')
 tag.src='models/'+key+'.glb.js'
 try{
  await new Promise((a,b)=>{tag.onload=a;tag.onerror=()=>b(Error('모델 파일을 찾지 못했습니다. ZIP을 먼저 풀어 주세요.'));document.head.append(tag)})
  if(q!==ticket)return false
  const payload=window.prepared[key]
  delete window.prepared[key]
  const item=await buildModel(payload)
  if(q!==ticket){clearView(item.m);return false}
  setP(item);window.currentKey=key
  return true
 }finally{tag.remove();if(q!==ticket)delete window.prepared[key]}
}
async function exportPerson(){
 const key=window.currentKey
 if(!key)return
 const tag=document.createElement('script')
 tag.src='models/'+key+'.glb.js'
 tag.onload=()=>{
  const raw=atob(window.prepared[key])
  delete window.prepared[key]
  const bytes=new Uint8Array(raw.length)
  for(let i=0;i<bytes.length;++i)bytes[i]=raw.charCodeAt(i)
  const url=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'})),a=document.createElement('a')
  a.download=key+'.glb';a.href=url;a.click()
  setTimeout(()=>URL.revokeObjectURL(url),7000);tag.remove()
 }
 document.head.append(tag)
}

