/* AN'S memory39 · r147. Uploaded static attributes only. No precision conversion.
   32-bit word runs. High bit set = 15-bit length and 16-bit backward distance.
   A CPU read (including a WebGL restore) replaces the getter with the original
   typed array. No async gap, external storage or network request. */
;(function(G){
 'use strict'
 if(!G.ANS_MEMORY39)return
 function pack(src,dict){
  const words=new Uint32Array(src.buffer,src.byteOffset,src.byteLength/4),n=words.length
  const out=new Uint32Array(n+2),skip=0x80000000
  dict.fill(-1)
  let i=0,j=0,mark=0
  function literals(to){
   if(to>mark){out[j++]=to-mark;out.set(words.subarray(mark,to),j);j+=to-mark}
  }
  while(i+1<n){
   const a=words[i],b=words[i+1]
   const key=(Math.imul(a,0x9e3779b1)^Math.imul(b,0x85ebca77))>>>16
   const p=dict[key];dict[key]=i
   if(p<0||i-p>65535||words[p]!==a||words[p+1]!==b){i++;continue}
   let k=2
   while(k<32767&&i+k<n&&words[p+k]===words[i+k])k++
   literals(i)
   out[j++]=skip|(k<<16)|(i-p)
   mark=i+=k
  }
  literals(n)
  return j*5<n*4?out.slice(0,j):null
 }
 function unpack(p,C,bytes){
  const w=new Uint32Array(bytes/4)
  for(let i=0,j=0;i<p.length;){
   const t=p[i++]
   if(t>>>31){
    let k=j-(t&65535)
    const end=j+((t>>>16)&32767)
    while(j<end)w[j++]=w[k++]
   }else{
    const end=i+t
    while(i<end)w[j++]=p[i++]
   }
  }
  return new C(w.buffer)
 }
 // Keep closures separate from the array being released and the packer's scratch space.
 function hold(target,key,p,C,bytes,ref){
  function restore(value){
   Object.defineProperty(target,key,{value,enumerable:true,writable:true,configurable:true})
   return value
  }
  Object.defineProperty(target,key,{enumerable:true,configurable:true,
   get(){return restore(ref?.deref()||unpack(p,C,bytes))},set:restore})
 }
 function compact(roots){
  const seen=new WeakSet()
  const dict=new Int32Array(65536)
  let before=0,after=0,count=0
  function keep(a){
   if(a?.isInterleavedBufferAttribute)a=a.data
   if(!a||a.usage!==35044||a.isInstancedBufferAttribute||a.isInstancedInterleavedBuffer||seen.has(a))return
   if(Object.getOwnPropertyDescriptor(a,"array")?.get)return
   const v=a.array
   if(!v||v.byteLength<32768||v.byteLength%4||v.byteLength!==v.buffer.byteLength)return
   seen.add(a)
   const bytes=v.byteLength,p=pack(v,dict)
   if(!p)return
   hold(a,'array',p,v.constructor,bytes,typeof WeakRef==='function'?new WeakRef(v):null)
   count++;before+=bytes;after+=p.byteLength
  }
  for(const root of roots)root?.traverse(o=>{
   const g=o.geometry
   if(!g||o.isSkinnedMesh||o.isInstancedMesh||g.isInstancedBufferGeometry)return
   for(const a of Object.values(g.attributes))keep(a)
   keep(g.index)
  })
  return {count,before,after}
 }

 // Generated packs carry a single JSON assignment, not executable instructions.
 // Never rewrite hand-authored scripts or unfamiliar generator formats.
 const targets={'people-body':'STAFF6_DATA','people-herd':'HERD6','people-family':'STAFF6_FAMILY',
  'people-food':'FOODS6_DATA','people-props':'PROPS6_DATA'}
 function place(k){
  const m=/^people-(touch-)?(B[12]|[1-9]F|1[0-7]F)$/.exec(k)
  if(m)return [m[1]?'PEOPLE_TOUCH':'PEOPLE_FLOOR',m[2]]
 }
 function read(k,code){
  let dest=targets[k],slot,tag
  const at=place(k)
  if(at)[dest,slot]=at
  else if(/^people-near-\w+$/.test(k)){dest='STAFF6_NEAR';slot=k.slice(12)}
  if(!dest)return false
  const body=code.replace(/^\s*\/\*[^\n]*\*\/\s*/,'').trim()
  if(slot){
   tag='(window.'+dest+'||={})['+JSON.stringify(slot)+']='
   if(!body.startsWith(tag))tag=tag.replace(/"/g,"'")
  }else tag=(body.startsWith('window.')?'window.':'globalThis.')+dest+'='
  if(!body.startsWith(tag))return false
  try{
   const obj=JSON.parse(body.slice(tag.length).replace(/;$/,''))
   if(slot)(G[dest]??={})[slot]=obj
   else G[dest]=obj
   return true
  }catch{return false}
 }
 function image(s){
  const i=s.indexOf(','),base=s.slice(i+1)
  const a=Uint8Array.fromBase64?Uint8Array.fromBase64(base):bytes(base)
  return new Blob([a],{type:s.slice(5,s.indexOf(';'))})
 }
 function bytes(base){
  const s=atob(base),a=new Uint8Array(s.length)
  for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i)
  return a
 }
 function source(k,s){
  if(k==='window26'){
   const i=s.lastIndexOf('\nconst originals={'),j=s.indexOf('\n}\nreturn {fit,stats,stories}',i)
   if(i<0||j<i)return s
   try{
    const rows=JSON.parse(s.slice(i+17,j+2)),art=Object.create(null)
    for(const [key,url] of Object.entries(rows))art[key]=image(url)
    G.Memory39.prints=art
    return s.slice(0,i)+'\nconst originals=globalThis.Memory39.prints'+s.slice(j+2)
   }catch{return s}
  }
  if(k==='market'){
   const tag='\n const data={"walls":',i=s.indexOf(tag),j=s.indexOf('\nasync function unpackFood',i)
   if(i<0||j<i)return s
   try{
    G.Memory39.plan=JSON.parse(s.slice(i+13,j))
    return s.slice(0,i)+'\n const data=globalThis.Memory39.plan'+s.slice(j)
   }catch{return s}
  }
  return s
 }

 G.Memory39={compact,place,read,source,image,info:()=>({outside:G.Memory39.outside,food:G.Memory39.food})}
})(globalThis)
