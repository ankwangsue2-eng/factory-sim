/* AN'S · gpu46 — 그래픽카드 기억을 한도 안에 두기(12/27).
   1) 장면을 바꿀 때(층 열기·바깥으로 나가기·끊겼다 되살리기) 먼저 '무엇을 그릴지'만 세어 보고(그리지 않음),
      안 쓰는 것을 내린 다음, 쓸 것을 여러 장에 나누어 올림 → 한 장에 수백 MB 를 올리다 몇 초 멈추던 것과 두 층치가 겹치던 것을 없앰.
   2) 평소에는 한도를 넘을 때만 오래 안 그린 것부터 내림. 다시 보이면 three 가 원본에서 다시 올림(원본을 지운 것은 건드리지 않음).
   그리는 물건·차례·칠은 그대로라 그림은 같음. 끄기 &gpu46=0. three r147 안쪽에 붙인 고리는 index.html 의 GPU26 참고 */
;(function(G){
'use strict'
const on=new URLSearchParams(location.search).get('gpu46')!=='0'&&!!G.WeakRef&&!!G.GPU26
const N=G.GPU26||{geo:new Set(),tex:new Set(),t:0,ep:0}
const LIMIT=380e6,STEP=20e6,SLICE=9
const stats={on,passes:0,uploaded:0,frames:0,freed:0,sweeps:0,longest:0,last:null}
const BYTES={6408:4,6407:4,1023:4,1022:4,1028:1,1030:2,1029:1,1031:2}
let token=0,busy=null,looked=0
const own=a=>a?.isInterleavedBufferAttribute?a.data:a
const attrSize=a=>R.attributes26.get(a)?.size||0
function texSize(t){
 const i=t.image;if(!i?.width)return 0
 const w=t.type===1015?4:t.type===1016?2:1
 return i.width*i.height*(i.depth||1)*(BYTES[t.format]||4)*w*(t.generateMipmaps&&t.minFilter!==1003&&t.minFilter!==1006?4/3:1)*(t.isCubeTexture?6:1)
}
// 원본이 남아 있어 다시 올릴 수 있나. 읽으면 풀리는 자료(getter)는 읽지 않고 있다고 봄
function kept(a){
 a=own(a);if(!a||a.isGLBufferAttribute)return false
 const d=Object.getOwnPropertyDescriptor(a,'array')
 return !!d&&(!!d.get||!!d.value?.length||!a.count)
}
const lone=o=>(o._listeners?.dispose?.length||0)<=1/* 우리 말고 '버릴 때' 를 기다리는 곳이 있으면 안 건드림 */
function can(g){/* 'dispose' 를 알리지 않고 그래픽카드 것만 내리므로 듣는 곳(비 자국·가림 계산)이 있어도 됨 */
 if(g.index&&!kept(g.index))return false
 for(const k in g.attributes)if(!kept(g.attributes[k]))return false
 for(const k in g.morphAttributes)if(g.morphAttributes[k]?.length)return false
 return true
}
const canTex=t=>!t.isRenderTargetTexture&&!t.isVideoTexture&&!t.isDepthTexture&&!t.isFramebufferTexture&&!t.onUpdate&&t.version>0&&lone(t)&&(t.isCubeTexture||t.image?.width>0&&t.image.complete!==false)
function* live(set){for(const r of set){const o=r.deref();if(o)yield o;else set.delete(r)}}
function maps(m,fn){
 if(!m)return
 for(const k in m){const t=m[k];if(t?.isTexture)fn(t)}
 for(const k in m.uniforms||{}){const v=m.uniforms[k]?.value;if(v?.isTexture)fn(v);else if(Array.isArray(v)&&v[0]?.isTexture)v.forEach(fn)}
}
// 한 번 그리는 셈만 함: 올리기·그리기·지우기를 잠깐 비워 두고 무엇이 필요한지만 적음
function look(run){
 const at=R.attributes26,up=at.update,draw=R.renderBufferDirect,clear=R.clear,shadow=R.shadowMap.needsUpdate
 const need={attr:new Map(),tex:new Set(),geo:new Set()}
 const note=(a,type)=>{a=own(a);if(a&&!need.attr.has(a))need.attr.set(a,type)}
 at.update=note;R.clear=()=>{}
 R.renderBufferDirect=(cam,scene,g,m)=>{need.geo.add(g);if(g.index)note(g.index,34963);maps(m,t=>need.tex.add(t));if(scene?.environment?.isTexture)need.tex.add(scene.environment)}
 try{run()}finally{at.update=up;R.renderBufferDirect=draw;R.clear=clear;R.shadowMap.needsUpdate=shadow;R.setRenderTarget(null)}
 for(const g of need.geo)for(const k in g.attributes)note(g.attributes[k],34962)
 return need
}
function dropGeo(g,keep){
 let n=0
 R.states26.releaseStatesOfGeometry(g)
 for(const a of [g.index,...Object.values(g.attributes)]){if(!a||keep.has(own(a)))continue;const s=attrSize(a);if(s){n+=s;R.attributes26.remove(a)}}
 return n
}
function dropTex(t){const n=texSize(t);R.textures26.free26(t);return n}
function trim(need){
 let n=0
 const seen=new Set()
 for(const g of live(N.geo)){if(seen.has(g)||need.geo.has(g))continue;seen.add(g);if(can(g))n+=dropGeo(g,need.attr)}
 seen.clear()
 for(const t of live(N.tex)){if(seen.has(t)||need.tex.has(t))continue;seen.add(t);if(R.properties.get(t).__webglTexture&&canTex(t))n+=dropTex(t)}
 stats.freed+=n;looked=N.t
 return n
}
const lost=()=>R.getContext().isContextLost()
async function send(need,my){
 const list=[]
 for(const [a,type] of need.attr){const q=R.attributes26.get(a);if((!q||q.version<a.version)&&!a.isGLBufferAttribute)list.push([0,a,type])}
 for(const t of need.tex){
  if(t.isRenderTargetTexture||t.isVideoTexture||t.isDepthTexture||!t.version)continue
  G.Memory36?.share(t)
  if(R.properties.get(t).__version===t.version||!t.isCubeTexture&&(!t.image?.width||t.image.complete===false))continue
  list.push([1,t])
 }
 let start=performance.now(),sum=0,total=0
 for(let i=0;i<list.length;i++){
  const [tex,o,type]=list[i]
  // 큰 사진은 그리는 일과 따로 미리 풀어 둠(올리는 순간 푸느라 멈추던 것)
  if(tex&&o.image instanceof HTMLImageElement&&o.image.width*o.image.height>250000&&o.image.decode){try{await o.image.decode()}catch{};if(my!==token||lost())return total}
  R.states26.reset()/* 다른 물건의 묶음(VAO)에 차례표가 끼어들지 않게 */
  const n=tex?texSize(o):0
  if(tex)R.initTexture(o);else R.attributes26.update(o,type)
  const size=tex?n:attrSize(o);sum+=size;total+=size
  const ms=performance.now()-start
  if(ms>SLICE||sum>STEP){
   stats.longest=Math.max(stats.longest,ms);stats.frames++
   R.getContext().flush();G.R6Health?.pulse?.();await boot.frame()
   if(my!==token||lost())return total
   start=performance.now();sum=0
  }
 }
 stats.uploaded+=total
 return total
}
// run = 바로 뒤에 할 진짜 그리기와 같은 함수. again = 세느라 써 버린 '한 번만' 표시를 되돌리는 함수(되살린 뒤와 같은 길)
async function prepare(run,again){
 if(!on||lost())return
 const my=++token,t=performance.now()
 let done
 const p=busy=new Promise(ok=>{done=ok})
 try{
  const need=look(run);again?.()
  const seen=performance.now()-t,freed=trim(need),sent=await send(need,my)
  stats.passes++;stats.last={look:Math.round(seen),ms:Math.round(performance.now()-t),freed:Math.round(freed/1e6),sent:Math.round(sent/1e6)}
 }catch(e){console.warn('[gpu46] 한 번에 올림',e)}
 finally{if(busy===p)busy=null;done()}
}
// 다른 일이 끼어들면 나누어 올리기를 그만둠(남은 것은 그릴 때 올라감)
function cancel(){token++;busy=null}
function total(){
 let n=0
 const seen=new Set()
 for(const g of live(N.geo))for(const a of [g.index,...Object.values(g.attributes)]){const q=own(a);if(q&&!seen.has(q)){seen.add(q);n+=attrSize(q)}}
 for(const t of live(N.tex))if(!seen.has(t)){seen.add(t);if(R.properties.get(t).__webglTexture)n+=texSize(t)}
 return n
}
// 때는 '화면을 새로 그린 장' 에서만 흐름: 가만히 있을 때는 안 움직이는 것을 저장해 둔 그림으로 보여 주므로, 안 그렸다고 노는 것이 아님
let last=0
function stamp(now){N.t+=Math.min(100,Math.max(1,now-last));last=now}
// 한도를 넘었을 때만: 화면이 움직인 1.5초(적어도 15장) 동안 안 그린 것을 오래된 것부터
const IDLE=1500
function sweep(){
 const now=N.t
 if(!on||busy||now-looked<2000)return
 looked=now
 let n=total();stats.now=Math.round(n/1e6)
 if(n<=LIMIT)return
 stats.sweeps++
 const keep=new Set(),old=[],seen=new Set()
 for(const g of live(N.geo)){
  if(seen.has(g))continue;seen.add(g)
  if(now-(g.at26||0)<IDLE){if(g.index)keep.add(g.index);for(const k in g.attributes)keep.add(own(g.attributes[k]))}else old.push([g.at26||0,g])
 }
 for(const t of live(N.tex))if(!seen.has(t)){seen.add(t);if(now-(t.at26||0)>=IDLE&&R.properties.get(t).__webglTexture)old.push([t.at26||0,t])}
 old.sort((a,b)=>a[0]-b[0])
 for(const [,o] of old){
  if(n<=LIMIT*.9)break
  const s=o.isTexture?canTex(o)?dropTex(o):0:can(o)?dropGeo(o,keep):0
  n-=s;stats.freed+=s
 }
 stats.now=Math.round(n/1e6)
}
G.GPU46={on,stats,prepare,cancel,sweep,stamp,total,look,get busy(){return busy}}
})(globalThis)
