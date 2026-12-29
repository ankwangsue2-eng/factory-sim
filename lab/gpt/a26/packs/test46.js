/* AN'S · test46 — 끊김 까닭 가르기용 시험 스위치(12/29). 주소에 &t46= 가 있을 때만 읽음. 보통 화면에는 아무 일도 안 함.
   쉼표로 이어 쓸 수 있음(&t46=slow,big):
   slow    그래픽 명령 하나가 50 ms 넘게 붙잡으면 무엇이었는지 GPU46.stats.slow 에 적음(그리기는 그대로)
   finish  slow 와 같고, 진짜로 그리는 동안 명령마다 그래픽카드가 끝낼 때까지 기다려 '누가' 오래 걸렸는지 정확히 가름(느려짐)
   big     이미 올라간 자료를 4 MB 넘게 통째로 다시 올리는 것을 안 함(물건 몇 개가 옛 모습일 수 있음)
   bigcut  위의 것을 256 KB 씩 끊어 올림(그림 같음)
   late    늦게 되는 셰이더를 3초 뒤 억지로 그리지 않고 1분까지 기다림(그 물건만 늦게 나옴. 실제 스위치는 gpu46.js 의 LATE)
   flush   진짜로 그릴 때 물건 8개마다 그래픽카드에 끊어 보냄(그림 같음) */
;(function(G){
'use strict'
const on=new Set((new URLSearchParams(location.search).get('t46')||'').split(','))
const P=WebGL2RenderingContext.prototype,sub=P.bufferSubData,finish=on.has('finish'),slow=finish||on.has('slow')
const count={big:0,bigMB:0,flush:0},rows=[]
let cur=null,attr=null,inside=false
const real=()=>G.GPU46&&!G.GPU46.busy
const label=()=>{
 const o=cur?.[0],n=[]
 for(let q=o;q&&n.length<3;q=q.parent)if(q.name)n.push(q.name)
 if(o)return n.join(' < ')+' / '+(cur[1].name||cur[1].type)
 if(!attr)return ''
 let hit=''
 const look=r=>r?.traverse?.(q=>{const g=q.geometry;if(hit||!g)return;for(const [k,a] of [['차례',g.index],...Object.entries(g.attributes),['자리표',q.instanceMatrix],['색표',q.instanceColor]])if(a&&(a===attr||a.data===attr)){hit=(q.name||q.parent?.name||'?')+' / '+k;break}})
 try{look(B5?.C?.scene);if(!hit)look(S)}catch{}
 return hit||'(주인 모름)'
}
function bytes(n,a){
 if(n==='bufferSubData')return a[4]?a[4]*a[2].BYTES_PER_ELEMENT:a[2]?.byteLength||0
 if(n==='bufferData')return typeof a[1]==='number'?a[1]:a[1]?.byteLength||0
 return 0
}
const again=new WeakMap()/* 몇 번째 올리나 */
if(on.has('big')||on.has('bigcut'))P.bufferSubData=function(t,at,v,from=0,n=0){
 const L=n||v.length-from,B=L*v.BYTES_PER_ELEMENT
 if(!(B>4e6)||!real())return n||from?sub.call(this,t,at,v,from,n):sub.call(this,t,at,v)
 count.big++;count.bigMB=+(count.bigMB+B/1e6).toFixed(1)
 if(on.has('big'))return
 const step=262144/v.BYTES_PER_ELEMENT
 for(let i=0;i<L;i+=step){sub.call(this,t,at+i*v.BYTES_PER_ELEMENT,v,from+i,Math.min(step,L-i));this.flush()}
}
if(slow)for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear','blitFramebuffer','bufferData','bufferSubData','texImage2D','texSubImage2D','texStorage2D','generateMipmap','getProgramParameter','getActiveUniform','getUniformLocation','linkProgram','useProgram','uniformMatrix4fv','bindFramebuffer','flush','checkFramebufferStatus','getParameter']){
 const o=P[n],heavy=/^draw|^buffer|^tex|Mipmap|^clear|^blit/.test(n)
 P[n]=function(...a){
  if(inside)return o.apply(this,a)
  const t=performance.now(),r=o.apply(this,a)
  if(finish&&heavy&&real()){inside=true;this.finish();inside=false}
  const ms=performance.now()-t
  if(ms>=50&&rows.length<80)rows.push({t:Math.round(t),층:typeof activeKey==='undefined'?'':lower?activeKey:'OUT',일:n,ms:Math.round(ms),MB:+(bytes(n,a)/1e6).toFixed(1),점:/^draw/.test(n)?(/Elements/.test(n)?a[1]:a[2])*(/Instanced/.test(n)?a[n==='drawElementsInstanced'?4:3]:1):0,누구:label().slice(0,120),나눔:!real()})
  return r
 }
}
let at=null,drew=0
function dress(){// 되살아나면 three 가 장부를 새로 만들므로 장마다 확인
 requestAnimationFrame(dress)
 let r;try{r=R}catch{return}
 if(!G.GPU46)return
 G.GPU46.stats.t46=count;if(slow)G.GPU46.stats.slow=rows
 if(at!==r.attributes26){at=r.attributes26;const u=at.update;at.update=function(a,t){attr=a?.isInterleavedBufferAttribute?a.data:a;try{return u.call(at,a,t)}finally{attr=null}}}
 if(!r.t46){
  r.t46=true;const d=r.renderBufferDirect
  r.renderBufferDirect=function(c,s,g,m,o,q){
   const w=cur;cur=[o,m]
   try{return d.call(this,c,s,g,m,o,q)}finally{cur=w;if(on.has('flush')&&real()&&++drew%8===0){count.flush++;r.getContext().flush()}}
  }
 }
}
requestAnimationFrame(dress)
})(globalThis)
