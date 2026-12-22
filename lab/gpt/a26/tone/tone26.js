/* 폰 색 지킴이 (2026-12-22)
   까닭: 폰 브라우저의 강제 어두운 모드가 2D 캔버스에 칠한 밝은 색(fillRect·그라디언트)을 어둡게 바꿔, 그 캔버스를 입힌 돌벽·보도가 회갈색이 됨.
   하는 일: 캔버스에 '무엇을 그렸는지'(명령과 숫자)로 지문을 만들고, 같은 지문의 미리 구운 그림이 tone/ 에 있으면 그래픽카드로 올릴 때
            캔버스 대신 그 그림 파일을 바로 올림(캔버스를 안 거침). 캔버스 자체와 다른 코드는 그대로.
            그리는 코드가 바뀌면 지문이 달라져 옛 그림이 잘못 붙지 않음(그때는 다시 굽기: tools/tone_bake.py).
   켜짐: 안드로이드이거나, 시험 칠이 다르게 읽힐 때. 주소에 ?tone=0 끔 · ?tone=1 켬 · ?tone=show 상태 글 보기. */
;(()=>{
'use strict'
const THREE=window.THREE,LIST=window.TONE26_LIST||{},opt=new URLSearchParams(location.search).get('tone')
const base=new URL('tone/',document.baseURI).href
function probe(){
 try{
  const c=document.createElement('canvas');c.width=4;c.height=1
  const g=c.getContext('2d',{willReadFrequently:true})
  g.fillStyle='#E4DACB';g.fillRect(0,0,1,1);g.fillStyle='#FFFFFF';g.fillRect(1,0,1,1)
  const r=g.createLinearGradient(2,0,4,0);r.addColorStop(0,'#E4DACB');r.addColorStop(1,'#E4DACB');g.fillStyle=r;g.fillRect(2,0,2,1)
  const p=g.getImageData(0,0,4,1).data,w=[228,218,203,255,255,255,228,218,203]
  return {read:[...p.slice(0,3),...p.slice(4,7),...p.slice(8,11)],bad:w.some((v,i)=>Math.abs(p[i+(i/3|0)]-v)>3)}
 }catch(e){return {read:[],bad:false}}
}
const seen=probe(),android=/Android/i.test(navigator.userAgent)
const on=opt!=='0'&&/^https?:$/.test(location.protocol)&&(seen.bad||android||opt==='1'||opt==='bake'||opt==='show')
const A=window.TONE26={on,probe:seen,android,used:new Set(),missed:new Map(),errors:[],onUpload:window.__toneBake||null}
if(!on||!THREE||!window.CanvasRenderingContext2D)return

// ---------- 지문 ----------
const P=CanvasRenderingContext2D.prototype,num=new Float64Array(1),bits=new Int32Array(num.buffer)
const fresh=()=>({a:0x811c9dc5|0,b:0x1b873593,n:0,text:false,odd:false})
const put=(s,v)=>{s.a=Math.imul(s.a^v,0x01000193);s.b=Math.imul((s.b<<13|s.b>>>19)^v,0x5bd1e995)+0x6b43a9b5|0;s.n++}
const words=new Map()
function word(t){let h=words.get(t);if(h===undefined){h=7;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),0x01000193);if(words.size>20000)words.clear();words.set(t,h)}return h}
function fold(s,v){
 switch(typeof v){
  case'number':num[0]=Math.round(v*64);put(s,bits[0]^Math.imul(bits[1],31));return
  case'string':put(s,word(v));return
  case'boolean':put(s,v?3:5);return
  case'object':case'function':
   if(!v){put(s,9);return}
   if(v._tn){put(s,v._tn.a);put(s,v._tn.b);s.text||=v._tn.text;s.odd||=v._tn.odd;return}
   if(v instanceof HTMLCanvasElement){put(s,v.width*8192+v.height);return}
   if(v instanceof HTMLImageElement){put(s,v.naturalWidth*8192+v.naturalHeight);const u=v.currentSrc||v.src;put(s,u.startsWith('data:')?word(u.length+u.slice(-160)):u.startsWith('blob:')?1:word(u.split('?')[0].split('/').pop()));return}
   if(v instanceof ImageData){const d=new Uint32Array(v.data.buffer);put(s,v.width*8192+v.height);for(let i=0;i<d.length;i++)put(s,d[i]|0);return}
   if(Array.isArray(v)){for(const q of v)fold(s,q);return}
   if(v instanceof DOMMatrix){for(const k of ['a','b','c','d','e','f'])fold(s,v[k]);return}
   s.odd=true;return
  default:put(s,11)
 }
}
const of=g=>g._tn||(g._tn=g.canvas._tn||(g.canvas._tn=fresh()))
for(const k of ['fillRect','clearRect','strokeRect','beginPath','closePath','moveTo','lineTo','bezierCurveTo','quadraticCurveTo','arc','arcTo','ellipse','rect','roundRect','fill','stroke','clip','save','restore','translate','rotate','scale','transform','setTransform','resetTransform','setLineDash','drawImage','putImageData','reset']){
 const f=P[k];if(!f)continue
 const id=word(k);P[k]=function(...a){const s=of(this);put(s,id);for(let i=0;i<a.length;i++)fold(s,a[i]);return f.apply(this,a)}
}
for(const k of ['fillText','strokeText']){const f=P[k];P[k]=function(t,...a){const s=of(this);put(s,word(k));put(s,word(String(t)));s.text=true;return f.call(this,t,...a)}}
for(const k of ['fillStyle','strokeStyle','globalAlpha','lineWidth','lineCap','lineJoin','miterLimit','globalCompositeOperation','shadowBlur','shadowColor','shadowOffsetX','shadowOffsetY','filter','font','textAlign','textBaseline','lineDashOffset','imageSmoothingEnabled','imageSmoothingQuality','letterSpacing']){
 const d=Object.getOwnPropertyDescriptor(P,k);if(!d?.set)continue
 const id=word(k);Object.defineProperty(P,k,{...d,set(v){const s=of(this);put(s,id);fold(s,v);d.set.call(this,v)}})
}
for(const k of ['createLinearGradient','createRadialGradient','createConicGradient','createPattern']){
 const f=P[k];if(!f)continue
 P[k]=function(...a){const r=f.apply(this,a);if(r){const s=r._tn=fresh();put(s,word(k));for(const v of a)fold(s,v)}return r}
}
{const f=CanvasGradient.prototype.addColorStop;CanvasGradient.prototype.addColorStop=function(o,c){if(this._tn){fold(this._tn,o);fold(this._tn,c)}return f.call(this,o,c)}}
for(const k of ['width','height']){// 크기를 다시 정하면 캔버스가 비므로 지문도 처음부터
 const d=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,k)
 Object.defineProperty(HTMLCanvasElement.prototype,k,{...d,set(v){d.set.call(this,v);if(this._tn)Object.assign(this._tn,fresh())}})
}
const hex=v=>(v>>>0).toString(16).padStart(8,'0')
const print=c=>{const s=c._tn;return s&&s.n?hex(s.a)+hex(s.b)+'-'+c.width+'x'+c.height:''}
A.print=print

// ---------- 구운 그림 ----------
// Keep the street and the active image set. Remember previous keys, not decoded bitmaps.
const pics=new Map(),owners=new WeakMap(),history=new Map()
let floor='street',pending=new Set()
function pic(key,standby=false){
 let q=pics.get(key)
 if(!q){
  let finish
  q={img:new Image(),ok:false,wait:new Set(),street:!!LIST[key].out,ready:new Promise(r=>{finish=r})}
  pics.set(key,q)
  const done=ok=>{
   if(q.finished)return
   q.finished=true;clearTimeout(timer)
   q.img.onload=q.img.onerror=null
   if(pics.get(key)===q){
    q.ok=ok
    if(ok){
     for(const ref of q.wait.values()){
      const c=ref.deref()
      if(c&&print(c)===key)for(const r of owners.get(c)||[]){const t=r.deref();if(t)t.needsUpdate=true}
     }
     if(q.wait.size)try{dirty=true}catch{}
    }else{
     if(A.errors.length<64)A.errors.push(key)
     pics.delete(key)
    }
   }
   q.wait.clear();finish()
  }
  const timer=setTimeout(()=>done(false),5000)
  q.img.onload=async()=>{try{await q.img.decode()}catch{}done(true)}
  q.img.onerror=()=>done(false)
  q.img.src=base+LIST[key].f
 }
 if(standby)return q
 if(floor==='street')q.street=true
 if(!q.street){
  if(!history.has(floor))history.set(floor,new Set())
  history.get(floor).add(key)
 }
 if(!q.ok)pending.add(q.ready)
 return q
}
if(opt!=='bake'){
 A.begin=key=>{
  const keys=history.get(key)
  const position=x=>x==='street'?-99:x[0]==='B'?1-parseInt(x.slice(1)):parseInt(x)
  const near=new Set()
  for(const [level,ids]of history)if(Math.abs(position(level)-position(key))===1)for(const id of ids)near.add(id)
  floor=key;pending=new Set()
  let spare=24*1048576
  for(const [id,q] of pics){
   if(q.street||keys?.has(id))continue
   const size=weight(id)
   if(near.has(id)&&size<=spare){spare-=size;continue}
   q.wait.clear();pics.delete(id)
  }
  // On return start the exact same WebP requests in parallel with the build.
  if(keys)for(const id of keys)pic(id)
 }
 const weight=id=>{const m=/-(\d+)x(\d+)$/.exec(id);return m?4*Number(m[1])*Number(m[2]):Infinity}
 A.prefetch=levels=>{
  let spare=24*1048576
  for(const [id,q] of pics)if(!q.street&&!history.get(floor)?.has(id))spare-=weight(id)
  for(const level of levels)for(const id of history.get(level)||[]){
   if(pics.has(id))continue
   const size=weight(id)
   if(size<=spare){pic(id,true);spare-=size}
  }
 }
 A.prime=canvas=>{
  if(!(canvas instanceof HTMLCanvasElement))return
  const key=print(canvas)
  if(LIST[key])pic(key)
 }
 A.ready=async()=>{
  await Promise.resolve()
  const jobs=Array.from(pending)
  if(!jobs.length)return
  await Promise.all(jobs)
  for(const p of jobs)pending.delete(p)
 }
 A.cache=()=>({count:pics.size,bytes:Array.from(pics.values()).reduce((s,q)=>s+q.img.naturalWidth*q.img.naturalHeight*4,0)})
}
if(opt!=='bake')for(const k in LIST)if(LIST[k].out)pic(k)// 바깥 것은 미리
const Base=THREE.CanvasTexture
function own(t){
 const c=t.image;if(!(c instanceof HTMLCanvasElement))return
 let s=owners.get(c);if(!s)owners.set(c,s=new Set());s.add(new WeakRef(t))
 if(opt!=='bake')queueMicrotask(()=>{const k=print(c);if(LIST[k])pic(k)})
}
THREE.CanvasTexture=class CanvasTexture extends Base{
 constructor(...a){super(...a);own(this)}
 clone(){const t=super.clone();own(t);return t}
}
for(const G of [window.WebGL2RenderingContext,window.WebGLRenderingContext])if(G)for(const k of ['texImage2D','texSubImage2D']){
 const f=G.prototype[k]
 G.prototype[k]=function(...a){
  const i=a.length-1,c=a[i]
  if(c instanceof HTMLCanvasElement){
   const key=print(c)
   if(A.onUpload)A.onUpload(c,key)
   else if(LIST[key]){const q=pic(key);if(q.ok){a[i]=q.img;A.used.add(key)}else q.wait.add(new WeakRef(c))}
   else if(key&&(A.missed.size<512||A.missed.has(key)))A.missed.set(key,(A.missed.get(key)||0)+1)
  }
  return f.apply(this,a)
 }
}
if(opt==='show')addEventListener('DOMContentLoaded',()=>{
 const o=document.createElement('div');o.style.cssText='position:fixed;left:8px;bottom:120px;z-index:9999;background:#111;color:#fff;padding:8px;font:12px monospace;white-space:pre;pointer-events:none'
 document.body.append(o);setInterval(()=>{o.textContent='색 지킴이 켜짐\n시험 칠 '+(seen.bad?'바뀜(어두운 모드)':'그대로')+'\n'+seen.read.join(' ')+'\n바꿔 끼운 그림 '+A.used.size+' · 못 바꾼 그림 '+A.missed.size+' · 오류 '+A.errors.length},1000)
})
})()
