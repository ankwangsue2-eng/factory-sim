;(()=>{
 if(!window.WebGL2RenderingContext)return
 const P=WebGL2RenderingContext.prototype,T=WebGL2RenderingContext,records=new Map(),ids=new WeakMap(),cv=new Set(),bound=new Map(),vbound=new WeakMap()
 let id=0,unit=T.TEXTURE0,vao={deref:()=>P},peak=0,total=0
 const tag=()=>{try{return document.body?.dataset?.floor||'OUT'}catch{return '?'}}
 function entry(b,kind,n,w,h,levels,fmt,label){
  if(!b||!Number.isFinite(n))return
  let i=ids.get(b)
  if(!i){i=++id;ids.set(b,i)}
  const old=records.get(i)
  if(old)total-=old.n
  if(!n){records.delete(i);return}
  total+=n;peak=Math.max(total,peak)
  records.set(i,{i,ref:new WeakRef(b),kind,n,w,h,levels,fmt,label,owner:tag()})
 }
 function hook(k,before){
  const f=P[k]
  if(f)P[k]=function(...a){const v=f.apply(this,a);before(...a);return v}
 }
 function tid(t){return unit*100000+(t>=34069&&t<=34074?34067:t)}
 function bpp(f){
  if([33321,33329,33330,6406,6409].includes(f))return 1
  if([33323,33325,33331,33332,33189,32854,32855,36194].includes(f))return 2
  if([33328,33339,33340,34842,36214,36232].includes(f))return 8
  if([34836,36208,36226].includes(f))return 16
  if(f===34837)return 12
  return 4
 }
 function tex(t,l,f,w,h){
  let a=1,b=0
  if(!w||!h)return
  for(let j=0;j<l;j++,a*=2)b+=Math.max(1,w/a|0)*Math.max(1,h/a|0)
  entry(bound.get(tid(t))?.deref(),[6402,33189,33190,35056,36012,36013].includes(f)?'depth':f===33340?'vertexTex':'image',b*bpp(f)*(t===34067?6:1),w,h,l,f)
 }
 hook('activeTexture',n=>unit=n)
 hook('bindTexture',(t,b)=>bound.set(tid(t),b?new WeakRef(b):null))
 hook('texStorage2D',tex)
 hook('texImage2D',(t,l,f,...a)=>{if(l===0)tex(t,1,f,a.length===3?a[2]?.width:a[0],a.length===3?a[2]?.height:a[1])})
 hook('generateMipmap',t=>{let r=records.get(ids.get(bound.get(tid(t))?.deref()));if(r&&r.levels===1)tex(t,1+Math.floor(Math.log2(Math.max(r.w,r.h))),r.fmt,r.w,r.h)})
 hook('bindVertexArray',a=>vao=new WeakRef(a||P))
 hook('bindBuffer',(k,b)=>k===34963?vbound.set(vao.deref()||P,b?new WeakRef(b):null):bound.set(k,b?new WeakRef(b):null))
 hook('bufferData',(k,b,h,off=0,len=0)=>entry(k===34963?vbound.get(vao.deref()||P)?.deref():bound.get(k)?.deref(),k===34963?'index':k===34962?'vertex':'other',typeof b==='number'?b:(len?len*b.BYTES_PER_ELEMENT:b?.byteLength-off*(b?.BYTES_PER_ELEMENT||1))))
 hook('bindRenderbuffer',(k,b)=>bound.set(k,b?new WeakRef(b):null))
 hook('renderbufferStorage',(k,f,w,h)=>entry(bound.get(k)?.deref(),'rb',w*h*bpp(f),w,h,1,f))
 hook('renderbufferStorageMultisample',(k,s,f,w,h)=>entry(bound.get(k)?.deref(),'rb',w*h*bpp(f)*Math.max(1,s),w,h,1,f))
 for(const k of ['Texture','Renderbuffer','Buffer'])hook('delete'+k,b=>entry(b,null,0))
 function data(){
  let list=[],dims=[]
  for(const [i,r] of records)if(!r.ref.deref()){total-=r.n;records.delete(i)}else{const {ref,...rest}=r;list.push(rest)}
  return {total,peak,list,dims}
 }
 window.MemTrace36={data,id:o=>ids.get(o),reset:()=>{data();peak=total},sum:()=>[Math.round(total/1e6),Math.round(peak/1e6)]}
})()
;(()=>{
 // Optional in-game diagnostic. No telemetry. Keep only the latest local table.
 const G=window,key='ANS_memory36_last',options=new URLSearchParams(location.search)
 const seq=options.get('memory36test')==='all'?['OUT',...Array.from({length:17},(_,i)=>i+1+'F'),'B1','B2','B3','B4','B5','OUT']:
   Array(3).fill(['2F','7F','16F','8F','B1','B3','OUT']).flat()
 const out={mode:options.get('memory36test'),enabled:options.get('memory36')!=='0',version:'ci/22 · 1d4deeed',
   since:new Date().toISOString(),seq,rows:[],error:null}
 const reference=new Map(),poses=new Map()
 let stop=false,panel,pre
 G.ANS36audit=out
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(out))}catch{}}
 const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
 function show(msg){pre.textContent=msg}
 function done(error){
  if(stop)return
  stop=true;reference.clear()
  if(error)out.error=String(error?.message||error).slice(0,200)
  out.finish=new Date().toISOString();save()
  if(out.rows.length===21&&out.mode==='3'){
   out.trend=out.rows.slice(0,7).map((r,j)=>{
    const three=[r,out.rows[j+7],out.rows[j+14]]
    return {key:r.key,gl:three.map(a=>a.glBytes),heap:three.map(a=>a.jsHeap),delta:three.slice(1).map(a=>a.delta)}
   });save()
  }
  const lines=['AN’S 36  '+out.rows.length+'/'+seq.length+(out.enabled?'  적용':'  기준'),'장면 열기초 JS MB GL MB 다른 픽셀']
  for(const r of out.rows){
   const pad=(v,w=5)=>String(v??'—').padStart(w)
   lines.push([r.key.padEnd(4),pad((r.openMs/1000).toFixed(1),4),pad(r.jsHeap?Math.round(r.jsHeap/1e6):null),pad(Math.round(r.glBytes/1e6)),pad(r.delta,8)].join(' '))
  }
  if(out.error)lines.push(out.error)
  lines.push('GL은 요청량 추산, JS와 별도입니다.','움직이는 물체도 픽셀 차이에 포함합니다.')
  show(lines.join('\n'))
  const btn=document.createElement('button')
  btn.textContent='전체 기록 복사';btn.style.cssText='padding:12px 20px;font-size:18px'
  btn.onclick=async()=>{
   const text=JSON.stringify(out)
   try{await navigator.clipboard.writeText(text);btn.textContent='복사됨'}
   catch{const a=document.createElement('textarea');panel.append(a);a.value=text;a.select();document.execCommand('copy')}
  }
  panel.prepend(btn)
 }
 function targets(gl,d){
  const trace=G.MemTrace36,ids=new Map()
  function name(t,label){
   if(!t)return
   const v=R.properties.get(t)
   for(const x of [t.texture,t.depthTexture])if(x){
    const i=trace.id(R.properties.get(x).__webglTexture)
    if(i)ids.set(i,label)
   }
   for(const b of [].concat(v.__webglDepthbuffer||[],v.__webglColorRenderbuffer||[],v.__webglDepthRenderbuffer||[])){
    const i=trace.id(b)
    if(i)ids.set(i,label)
   }
  }
  name(sun.shadow.map,'shadow')
  name(rt,'screen');name(output,'screen')
  const by={}
  for(const a of d.list){
   const k=ids.get(a.i)||a.kind
   by[k]=(by[k]||0)+a.n
   if(k!==a.kind)a.target=k
  }
  return by
 }
 const image=async(k,a)=>{
  if(seq.indexOf(k)===seq.lastIndexOf(k))return null
  if(!reference.has(k)){
   const b=new Blob([a])
   if(G.CompressionStream&&G.DecompressionStream)reference.set(k,{zip:await new Response(b.stream().pipeThrough(new CompressionStream('gzip'))).blob()})
   else reference.set(k,{raw:b})
   return null
  }
  const r=reference.get(k)
  const prev=new Uint32Array(await (r.raw?r.raw.arrayBuffer():new Response(r.zip.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()))
  const now=new Uint32Array(a.buffer)
  if(prev.length!==now.length)throw Error('촬영 크기가 달라졌습니다')
  let n=0
  for(let i=0;i<now.length;i++)if(now[i]!==prev[i])n++
  return n
 }
 async function start(){
  out.enabled=!!G.Memory36
  panel=document.createElement('section')
  panel.style.cssText='position:fixed;z-index:2147483647;inset:0;color:#fafbf7;background:#102f29;overflow:auto;padding:18px;touch-action:pan-y;box-sizing:border-box;pointer-events:auto'
  pre=document.createElement('pre');pre.style.cssText='font:bold clamp(11px,3.45vw,19px)/1.61 monospace;white-space:pre-wrap'
  document.body.append(panel);panel.append(pre);show('AN’S 36 · 바깥 준비 중')
  save()
  document.addEventListener('webglcontextlost',()=>done('그래픽 끊김'),true)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)done('화면 숨김으로 중지')})
  try{
   if(!await G.ready)throw Error('첫 장면 실패 '+G.R6Health?.phase)
   const gl=R.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
   out.size=[w,h];out.scale=R.getPixelRatio();out.firstMs=boot.stats.fullMs
   out.canvasEstimate=w*h*(4+(gl.getContextAttributes()?.depth?4:0))
   out.viewport=[innerWidth,innerHeight]
   out.firstReadyMs=Math.round(performance.now())
   for(const [j,k] of seq.entries()){
    if(stop)break
    if(j)await wait(180)
    if(stop)break
    show('AN’S 36 · '+(j+1)+'/'+seq.length+'   '+k)
    out.pending=k;save();G.MemTrace36.reset()
    const start=performance.now()
    if(k==='OUT'){if(lower)leaveB5();select(0)}
    else if(!(await enterFloor(k))||activeKey!==k)throw Error(k+' 진입 실패')
    if(G.People6?.off)throw Error(k+' 사람 엔진 중단')
    if(!poses.has(k))poses.set(k,readPose())
    setPose(poses.get(k));dirty=true
    if(lower)drawB5(0);else draw(0)
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
    const ms=performance.now()-start
    // Timed opening ends at the first completed draw. Compare the two
    // versions only once the same room's requested people are ready.
    const room=G.People6?.live
    if(room&&!room.on){
     let timer
     try{await Promise.race([Promise.all([room.api.ready,room.loaded]),new Promise(done=>{timer=setTimeout(done,24000)})])}
     finally{clearTimeout(timer)}
     if(!room.on||room!==G.People6?.live)throw Error(k+' 사람 준비 미완료')
    }
    const readyMs=Math.round(performance.now()-start)
    await wait(1100)
    if(stop)return
    if(gl.drawingBufferWidth!==w||gl.drawingBufferHeight!==h)throw Error('측정 중 화면 크기가 바뀌었습니다')
    setPose(poses.get(k));dirty=true
    if(lower)drawB5(0);else draw(0)
    if(G.People6?.off)throw Error(k+' 사람 엔진 중단')
    const jsHeap=performance.memory?.usedJSHeapSize||null
    const a=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a)
    if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR||!new Uint32Array(a.buffer).some((v,i,b)=>v!==b[0]))throw Error(k+' 픽셀 확인 실패')
    const d=G.MemTrace36.data(),by=targets(gl,d)
    const row={key:k,readyMs,glCount:d.list.length,people:G.Life20?.roster?.length??null,step:j+1,openMs:j===0&&k==='OUT'?out.firstReadyMs:Math.round(ms),jsHeap,glBytes:d.total,peak:d.peak,by,scene:poses.get(k),
     counts:{...R.info.memory},glTop:d.list.sort((a,b)=>b.n-a.n).slice(0,20),cache:G.Memory36?.info(),
     refBytes:Array.from(reference.values(),v=>(v.raw||v.zip).size).reduce((s,n)=>s+n,0),
     delta:await image(k,a)}
    out.rows.push(row);out.pending=null;save();await wait(550)
   }
   done()
  }catch(e){done(e)}
 }
 addEventListener('DOMContentLoaded',start,{once:true})
})()
