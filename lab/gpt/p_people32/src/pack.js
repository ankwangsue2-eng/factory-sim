// Save an offline ZIP with standard, uncompressed UTF-8 filenames.
// Keep GLB images as blobs to avoid an extra expanded copy of every file.
function peopleArchive(){
 const te=new TextEncoder(),parts=[],rows=[],table=Uint32Array.from({length:256},(_,c)=>{for(let i=0;i<8;i++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0})
 let off=0
 const write=(u,i,n,val)=>{for(let j=0;j<n;j++)u[i+j]=(val>>>(8*j))&255}
 async function add(name,content){
   const file=content instanceof Blob?content:new Blob([content]),bytes=new Uint8Array(await file.arrayBuffer()),n=te.encode(name),h=new Uint8Array(30+n.length)
   let crc=0xffffffff;for(let x of bytes)crc=(crc>>>8)^table[(crc^x)&255];crc=(crc^0xffffffff)>>>0
   const now=new Date()
   write(h,0,4,0x04034b50);write(h,4,2,20);write(h,6,2,0x800);write(h,10,2,(now.getHours()<<11)+(now.getMinutes()<<5)+(now.getSeconds()>>1))
   write(h,12,2,((now.getFullYear()-1980)<<9)+((now.getMonth()+1)<<5)+now.getDate())
   write(h,14,4,crc);write(h,18,4,file.size);write(h,22,4,file.size);write(h,26,2,n.length);h.set(n,30)
   parts.push(h,file)
   const r=new Uint8Array(46+n.length);write(r,0,4,0x02014b50);write(r,4,2,20);r.set(h.slice(4,30),6);write(r,42,4,off);r.set(n,46)
   rows.push(r);off+=h.length+file.size
 }
 function finish(){
   const tail=new Uint8Array(22);write(tail,0,4,0x06054b50);write(tail,8,2,rows.length);write(tail,10,2,rows.length)
   write(tail,12,4,rows.reduce((a,b)=>a+b.length,0));write(tail,16,4,off)
   return new Blob([...parts,...rows,tail],{type:'application/zip'})
 }
 return {add,finish}
}
function jpeg32(c,q=.95){return new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(Error('사진 저장 메모리가 부족합니다.')),'image/jpeg',q))}
function download32(file,name){
 const a=document.createElement('a'),url=URL.createObjectURL(file)
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function tabulate32(rows){
 const columns=['eyes','brows','nose','mouth','contour','skin','hair']
 const cells=[['번호','원화 파일명','그림 안 순서','정면 대조','눈','눈썹','코','입','턱선','피부','머리','직무','참고','원화 식별값']]
 for(let item of rows){
  const {id,score,job,sheet}=item
  cells.push([id,sheet.name,(id-1)%4+1,score.score,...columns.map(k=>score.regions[k]),job,score.warnings.join(' · '),sheet.digest])
 }
 return '\uFEFF'+cells.map(row=>row.map(q=>'"'+String(q??'제외').replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n')
}
async function blobId32(blob){
 const data=await blob.arrayBuffer()
 if(window.crypto?.subtle)return [...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(v=>v.toString(16).padStart(2,'0')).join('')
 let v=2166136261,w=19;for(let b of new Uint8Array(data)){v=Math.imul(v^b,16777619);w=Math.imul(w^b,2246822519)}
 return [data.byteLength,v>>>0,w>>>0].join('-')
}
function dataURL32(blob){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(blob)})}

