// 25종 원본의 같은 정점과 부위 번호를 유지한다. 정차·주행은 같은 표를 공유한다.
window.SameCars33=(()=>{
 'use strict'
 const T=THREE,W=2048,N=96,box=new T.Sphere(new T.Vector3(),4.8)
 let ready,atlas,lists,largest
 async function read(key){
  const file='cars26/near-'+key+'.bin'
  const r=await fetch('packs/'+file+'?v='+(globalThis.packV26?.(file)||5))
  if(!r.ok)throw Error(file+' '+r.status)
  const data=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const n=new DataView(data).getUint32(0,true)
  const {near,nearN}=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,n)))
  return {near,nearN,b:new Uint8Array(data,n+4)}
 }
 async function build(){
  await Cars26.load()
  const all=[],keys=Cars26.head.cars
  let next=0
  async function run(){while(next<keys.length){const i=next++;all[i]=await read(keys[i].key)}}
  await Promise.all(Array.from({length:4},run))
  let count=0
  for(const q of all)for(const [,n] of q.nearN)count+=Math.ceil(n/N)
  if(count>65535)throw Error('차 조각 번호 초과')
  const rows=Math.ceil(count*N/W),out=new Uint32Array(rows*W*2)
  let id=0
  lists=all.map(({near,nearN,b})=>{
   let at=0
   const a=[]
   for(let k=0;k<near.length;k++){
    const [n,m]=nearN[k],v=new Uint8Array(n*8),words=new Uint32Array(v.buffer)
    for(let j=0;j<8;j++){
     let sum=0
     for(let i=j;i<v.length;i+=8)v[i]=sum=(sum+b[at++])&255
    }
    let p=0,d=id*N*2
    for(let i=0;i<m;i++){
     const z=b[at+i]|(b[at+i+m]<<8)
     p+=(z>>>1)^-(z&1)
     if(p<0||p>=n)throw Error('차 정점 번호 오류')
     out[d++]=words[p*2];out[d++]=words[p*2+1]
    }
    at+=2*m
    for(let j=0;j<m;j+=N)a.push(id++,near[k])
   }
   if(at!==b.length)throw Error('차 자료 길이 오류')
   return new Uint16Array(a)
  })
  largest=Math.max(...lists.map(a=>a.length/2))
  atlas=new T.DataTexture(out,W,rows,T.RGIntegerFormat,T.UnsignedIntType)
  atlas.internalFormat='RG32UI';atlas.minFilter=atlas.magFilter=T.NearestFilter
  atlas.generateMipmaps=false;atlas.unpackAlignment=4;atlas.needsUpdate=true
 }
 function load(){return ready??=build().catch(e=>{ready=null;throw e})}
 function reserve(q,cap){
  q.cap=Math.max(cap,1)
  q.bit=new T.InstancedBufferAttribute(new Uint16Array(q.cap*4),4,false).setUsage(T.DynamicDrawUsage)
  q.m.geometry.setAttribute('bit',q.bit)
 }
 function install(st,moving=0){
  if(!atlas)throw Error('정밀 차량 준비 전')
  // 전용 슬롯 1을 사용해, 앞바퀴를 복제하는 도로용 셰이더 분기를 통과하지 않는다.
  st.mat.uniforms.m1={value:atlas}
  const fixed=moving?Math.ceil((st.home38||[...st.cars.values()]).reduce((s,c)=>s+lists[c.type].length/2,0)*(st.home38?1.15:1)):512*largest
  reserve(st.still,fixed)
  if(st.live!==st.still)reserve(st.live,moving||512*largest)
 }
 function flush(q){
  q.m.geometry.instanceCount=q.n;q.s.geometry.instanceCount=q.k
  q.m.visible=q.s.visible=q.n>0
  if(!q.n)return
  q.bit.updateRange.count=q.n*4;q.bit.needsUpdate=true
  q.idx.updateRange.count=q.k;q.idx.needsUpdate=true
 }
 function select(st,fr,only){
  const {still,live,stats}=st,road=!!st.stream
  const qs=road?[still]:live===still||only==='live'?[live]:[still,live]
  for(const q of qs)q.n=q.k=q.tri=0
  for(const c of st.cars.values()){
   const q=c.live?live:still
   if(!qs.includes(q)||!c.show)continue
   box.center.set(c.x,c.y+1,c.z)
   if(fr&&!fr.intersectsSphere(box))continue
   const a=lists[c.type]
   if(q.n+a.length/2>q.cap)throw Error('정차 조각 용량 초과')
   for(let i=0;i<a.length;i+=2)q.bit.setXYZW(q.n++,a[i],c.slot,a[i+1],1)
   q.idx.setX(q.k++,c.slot)
  }
  for(const q of qs){q.tri=q.n*32+2*q.k;flush(q)}
  const more=!road&&live!==still
  stats.cars=still.k+(more?live.k:0);stats.tri=still.tri+(more?live.tri:0)
  stats.draws=(still.n?2:0)+(more&&live.n?2:0);stats.level=0
  return stats
 }
 return {load,install,select,get atlas39(){return atlas},get lists(){return lists},get largest(){return largest}}
})()
