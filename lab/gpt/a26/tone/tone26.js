/* 폰 색 지킴이 (2026-12-23 고침 2)
   까닭: 폰 브라우저의 강제 어두운 모드가 ① 2D 캔버스에 칠한 밝은 색을 바꾸고 ② <img> 그림을 통째로 0.7배쯤 눌러서, 그 그림을 입힌 벽·바닥·선반이 가라앉음.
   하는 일: 시작할 때 작은 그림을 여러 길로 그래픽카드에 올려 되읽어 어느 길이 어두워지는지 잼(단색 · 돌 사진 · 실제로 쓰는 큰 그림).
     - 안 어두워지면: 고리를 모두 풀고 아무 일도 안 함.
     - 어두워지면: 안전한 길(비트맵 → 따로 풀어 낸 숫자 → 캔버스 되읽기)로 같은 텍스처에 다시 올림. 길이 다 어두우면 잰 비율을 거꾸로 곱한 숫자로 올림.
     - 캔버스는 지문이 같은 구운 그림(tone/, tools/tone_bake.py)이 있으면 그것을, 없으면 되읽은 숫자를 같은 안전한 길로 올림.
   주소: ?tone=0 끔 · ?tone=1 억지로 켬 · ?tone=show 잰 값과 고른 길을 크게 보기 · ?tone=bake 굽기용 */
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
const night=()=>{try{return matchMedia('(prefers-color-scheme: dark)').matches}catch{return false}}
const on=opt!=='0'&&/^https?:$/.test(location.protocol)&&(seen.bad||android||night()||opt==='1'||opt==='bake'||opt==='show')
const A=window.TONE26={on,probe:seen,android,used:new Set(),missed:new Map(),errors:[],onUpload:window.__toneBake||null}
if(!on||!THREE||!window.CanvasRenderingContext2D)return
// 아직 모름(재는 중) → 'dark'(지킴) 또는 'light'(손 뗌)
let mode=opt==='bake'?'bake':'wait'
const undo=[],keep=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);undo.push(()=>Object.defineProperty(o,k,d))}

const P0=CanvasRenderingContext2D.prototype
// ---------- 쌍둥이 캔버스 ----------
// 화면용 캔버스의 칠은 폰이 바꾸지만 숨은 캔버스(OffscreenCanvas)는 안 바꾸는 폰에서, 같은 명령을 숨은 캔버스에도 그려 두고 그것을 올림(글자까지 맞음).
// 어두운 모드일 때만 만들고, 모두 합쳐 2800만 점까지만(넘으면 구운 그림 길로 감).
// 다 그려서 올린 큰 것은 10초쯤 안 바뀌면 놓아 기억 공간을 돌려줌(올린 텍스처는 그대로). 크기를 새로 정해 다시 그리면 다시 만듦.
let twinOn=opt!=='bake'&&!!window.OffscreenCanvas&&(night()||seen.bad||opt==='1'||!!window.__toneTwin),twinSize=0
const twins=new Set(),TWIN_MAX=28000000
function twin(g){
 if(!twinOn)return null
 if(g._tw!==undefined)return g._tw
 const c=g.canvas,n=c.width*c.height
 if(c._tw===null)return g._tw=null
 if(twinSize+n>TWIN_MAX||c.isConnected)return g._tw=c._tw=null
 twinSize+=n;g._tw=c._tw=new OffscreenCanvas(c.width,c.height).getContext('2d',{willReadFrequently:true});g._tw.size=n
 twins.add(new WeakRef(c));gone.register(c,g._tw);return g._tw
}
const gone=new FinalizationRegistry(t=>{twinSize-=t.size;t.size=0;t.canvas.width=t.canvas.height=1})
function resizeTwin(c){const t=c._tw;if(!t){if(c._gone){c._gone=false;c._tw=undefined;const g=c.getContext('2d');if(g)g._tw=undefined}return}twinSize+=c.width*c.height-t.size;t.size=c.width*c.height;t.canvas.width=c.width;t.canvas.height=c.height}
const other=v=>v&&typeof v==='object'?v instanceof HTMLCanvasElement?v._tw?.canvas||v:v._tw||v:v
function letTwin(c){const t=c._tw;twinSize-=t.size;t.size=0;t.canvas.width=t.canvas.height=1;c._tw=null;const g=c.getContext('2d');if(g)g._tw=null}
const sweep=twinOn?setInterval(()=>{for(const r of twins){const c=r.deref(),t=c?._tw;if(!t){twins.delete(r);continue}const n=c._tn?.n;if(c._up&&t.size>=262144&&t.seen===n){letTwin(c);c._gone=true;twins.delete(r)}t.seen=n}},5000):0
function dropTwins(){clearInterval(sweep);twinOn=false;for(const r of twins){const c=r.deref(),t=c?._tw;if(!t)continue;letTwin(c)}twins.clear();twinSize=0}
// 읽어서 고친 뒤 되쓰는 그림(잡티 더하기 등)은 바뀐 색이 아니라 원래 색을 읽게 함
{const f=P0.getImageData;keep(P0,'getImageData');P0.getImageData=function(...a){const t=twinOn&&this._tw;return t?t.getImageData(...a):f.apply(this,a)}}

// ---------- 지문 ----------
const P=CanvasRenderingContext2D.prototype,num=new Float64Array(1),bits=new Int32Array(num.buffer)
const fresh=()=>({a:0x811c9dc5|0,b:0x1b873593,n:0,text:false,odd:false,pic:false,paint:false})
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
   if(v._tn){put(s,v._tn.a);put(s,v._tn.b);s.text||=v._tn.text;s.odd||=v._tn.odd;s.pic||=v._tn.pic;s.paint||=v._tn.paint;return}
   if(v instanceof HTMLCanvasElement){put(s,v.width*8192+v.height);return}
   if(v instanceof HTMLImageElement){s.pic=true;put(s,v.naturalWidth*8192+v.naturalHeight);const u=v.currentSrc||v.src;put(s,u.startsWith('data:')?word(u.length+u.slice(-160)):u.startsWith('blob:')?1:word(u.split('?')[0].split('/').pop()));return}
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
 const id=word(k),ink=/^(fill|stroke)/.test(k);keep(P,k);P[k]=function(...a){const s=of(this),t=twin(this);if(t)try{t[k](...a.map(other))}catch{}put(s,id);if(ink)s.paint=true;for(let i=0;i<a.length;i++)fold(s,a[i]);return f.apply(this,a)}
}
for(const k of ['fillText','strokeText']){const f=P[k];keep(P,k);P[k]=function(t,...a){const s=of(this),w=twin(this);if(w)w[k](t,...a);s.paint=true;put(s,word(k));put(s,word(String(t)));s.text=true;return f.call(this,t,...a)}}
for(const k of ['fillStyle','strokeStyle','globalAlpha','lineWidth','lineCap','lineJoin','miterLimit','globalCompositeOperation','shadowBlur','shadowColor','shadowOffsetX','shadowOffsetY','filter','font','textAlign','textBaseline','lineDashOffset','imageSmoothingEnabled','imageSmoothingQuality','letterSpacing']){
 const d=Object.getOwnPropertyDescriptor(P,k);if(!d?.set)continue
 const id=word(k);keep(P,k);Object.defineProperty(P,k,{...d,set(v){const s=of(this),t=twin(this);if(t)t[k]=other(v);put(s,id);fold(s,v);d.set.call(this,v)}})
}
for(const k of ['createLinearGradient','createRadialGradient','createConicGradient','createPattern']){
 const f=P[k];if(!f)continue
 keep(P,k);P[k]=function(...a){const r=f.apply(this,a);if(r){const t=twin(this);if(t)try{r._tw=t[k](...a.map(other))}catch{}const s=r._tn=fresh();put(s,word(k));for(const v of a)fold(s,v)}return r}
}
{const f=CanvasGradient.prototype.addColorStop;keep(CanvasGradient.prototype,'addColorStop');CanvasGradient.prototype.addColorStop=function(o,c){if(this._tw)this._tw.addColorStop(o,c);if(this._tn){fold(this._tn,o);fold(this._tn,c)}return f.call(this,o,c)}}
for(const k of ['width','height']){// 크기를 다시 정하면 캔버스가 비므로 지문도 처음부터
 const d=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,k)
 keep(HTMLCanvasElement.prototype,k);Object.defineProperty(HTMLCanvasElement.prototype,k,{...d,set(v){d.set.call(this,v);if(this._tn)Object.assign(this._tn,fresh());resizeTwin(this)}})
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
   if(mode==='light')return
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
   if(mode==='light')return
  let spare=24*1048576
  for(const [id,q] of pics)if(!q.street&&!history.get(floor)?.has(id))spare-=weight(id)
  for(const level of levels)for(const id of history.get(level)||[]){
   if(pics.has(id))continue
   const size=weight(id)
   if(size<=spare){pic(id,true);spare-=size}
  }
 }
 A.prime=canvas=>{
   if(mode==='light')return
  if(!(canvas instanceof HTMLCanvasElement))return
  const key=print(canvas)
  if(LIST[key]&&wantsPic(canvas))pic(key)
 }
 A.ready=async()=>{
  await measured
  if(mode!=='dark')return
  const jobs=Array.from(pending)
  if(!jobs.length)return
  await Promise.race([Promise.all(jobs),new Promise(r=>setTimeout(r,4000))])// 늦으면 먼저 보여 주고 뒤에서 마저 바꿈
  for(const p of jobs)pending.delete(p)
 }
 A.cache=()=>({count:pics.size,bytes:Array.from(pics.values()).reduce((s,q)=>s+q.img.naturalWidth*q.img.naturalHeight*4,0)})
}
if(opt!=='bake')for(const k in LIST)if(LIST[k].out)pic(k)// 바깥 것은 미리
const Base=THREE.CanvasTexture
function own(t){
 const c=t.image;if(!(c instanceof HTMLCanvasElement))return
 let s=owners.get(c);if(!s)owners.set(c,s=new Set());s.add(new WeakRef(t))
 if(opt!=='bake'&&mode!=='light')queueMicrotask(()=>{if(mode==='light'||!wantsPic(c))return;const k=print(c);if(LIST[k])pic(k)})
}
THREE.CanvasTexture=class CanvasTexture extends Base{
 constructor(...a){super(...a);own(this)}
 clone(){const t=super.clone();own(t);return t}
}
// ---------- 길 재기 ----------
const FLAT='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAAaUlEQVR4Xu3RAQkAIQAEQbV/je9iCMPIp1iEmQR37Dz7Gy9bL4//OVBToKZATYGaAjUFagrUFKgpUFOgpkBNgZoCNQVqCtQUqClQU6CmQE2BmgI1BWoK1BSoKVBToKZATYGaAjUFagrULoVLAsnaJd9WAAAAAElFTkSuQmCC',STONE='data:image/webp;base64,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'
const WANT={flat:[220,200,165],stone:[226,221,214]}
const raw={}// 고리를 걸기 전의 원래 올리기
for(const [n,G] of [['WebGL2RenderingContext',window.WebGL2RenderingContext],['WebGLRenderingContext',window.WebGLRenderingContext]])if(G)raw[n]={image:G.prototype.texImage2D,sub:G.prototype.texSubImage2D}
const rawOf=gl=>window.WebGL2RenderingContext&&gl instanceof WebGL2RenderingContext?raw.WebGL2RenderingContext:raw.WebGLRenderingContext
const paper=(w,h)=>{const c=document.createElement('canvas');c._tw=null;c.width=w;c.height=h;return c}
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('그림'));i.src=src})
const blobOf=async src=>{const r=await fetch(src,{cache:'force-cache'});if(!r.ok)throw Error('받기 '+r.status);return r.blob()}
const makeBitmap=(blob,flip,pm)=>createImageBitmap(blob,{imageOrientation:flip?'flipY':'none',premultiplyAlpha:pm?'premultiply':'none',colorSpaceConversion:'none'})
async function numbers(blob){// 화면을 안 거치고 파일을 바로 숫자로
 const d=new ImageDecoder({data:await blob.arrayBuffer(),type:blob.type,premultiplyAlpha:'none',colorSpaceConversion:'none'})
 let f
 try{f=(await d.decode()).image;const o={format:'RGBA'},data=new Uint8Array(f.allocationSize(o));await f.copyTo(data,o);return {data,w:f.visibleRect.width,h:f.visibleRect.height}}
 finally{f?.close();d.close()}
}
function readBack(img,w,h){const c=paper(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,w,h);const p=g.getImageData(0,0,w,h).data;c.width=c.height=1;return new Uint8Array(p.buffer)}
const mean=(p,n=p.length/4)=>{const s=[0,0,0];for(let i=0;i<n*4;i+=4){s[0]+=p[i];s[1]+=p[i+1];s[2]+=p[i+2]}return s.map(v=>v/n)}
const M=A.measure={rows:{},big:null,ms:0,error:''}
const NAMES={img:'그림 바로',bmp:'비트맵',dec:'따로 푼 숫자',read:'캔버스 되읽기(그림)',pic:'캔버스에 그림',paint:'캔버스 칠',twin:'숨은 캔버스',back:'캔버스 되읽기(칠)'}
async function measure(){
 const at=performance.now(),c=paper(8,8),gl=c.getContext('webgl',{antialias:false,depth:false});if(!gl)throw Error('WebGL 없음')
 const fb=gl.createFramebuffer(),up=(img,w,h,data)=>{
  const t=gl.createTexture();gl.bindTexture(3553,t);gl.pixelStorei(37443,0)
  if(data)raw.WebGLRenderingContext.image.call(gl,3553,0,6408,w,h,0,6408,5121,data);else raw.WebGLRenderingContext.image.call(gl,3553,0,6408,6408,5121,img)
  gl.bindFramebuffer(36160,fb);gl.framebufferTexture2D(36160,36064,3553,t,0)
  const W=Math.min(w,256),H=Math.min(h,256),p=new Uint8Array(W*H*4);gl.readPixels((w-W)>>1,(h-H)>>1,W,H,6408,5121,p);gl.deleteTexture(t);return mean(p)
 }
 const row=async(route,kind,fn)=>{const r=M.rows[route]??={ok:true,got:{}};try{const v=await fn();r.got[kind]=v;if(!v.every((x,i)=>Math.abs(x-WANT[kind][i])<=6))r.ok=false}catch(e){r.got[kind]=null;r.ok=false;r.error=String(e.message||e).slice(0,40)}}
 for(const [kind,src] of [['flat',FLAT],['stone',STONE]]){
  const img=await load(src),w=img.naturalWidth,h=img.naturalHeight,blob=await blobOf(src).catch(()=>null)
  await row('img',kind,()=>up(img,w,h))
  await row('bmp',kind,async()=>{const b=await makeBitmap(blob,false,false),v=up(b,w,h);b.close();return v})
  await row('dec',kind,async()=>{const n=await numbers(blob);return up(null,n.w,n.h,n.data)})
  await row('read',kind,()=>up(null,w,h,readBack(img,w,h)))
  if(window.OffscreenCanvas)await row('twin',kind,()=>{const q=new OffscreenCanvas(w,h),g=q.getContext('2d',{willReadFrequently:true});if(kind==='flat'){g.fillStyle='rgb('+WANT.flat+')';g.fillRect(0,0,w,h);const l=g.createLinearGradient(0,0,w,0);l.addColorStop(0,g.fillStyle);l.addColorStop(1,g.fillStyle);g.fillStyle=l;g.fillRect(0,0,w,h/2)}else g.drawImage(img,0,0);return up(q,w,h)})
  for(const often of [true,false])await row('pic',kind,()=>{const q=paper(w,h);q.getContext('2d',{willReadFrequently:often}).drawImage(img,0,0);return up(q,w,h)})
 }
 for(const often of [true,false]){// 앱이 쓰는 두 가지 캔버스 모두
  const q=paper(64,64),g=q.getContext('2d',{willReadFrequently:often});g.fillStyle='rgb('+WANT.flat+')';g.fillRect(0,0,64,64)
  await row('paint','flat',()=>up(q,64,64));await row('back','flat',()=>up(null,64,64,new Uint8Array(g.getImageData(0,0,64,64).data.buffer)))
 }
 // 작은 그림만 봐주는 폰이 있을 수 있어, 실제로 쓰는 큰 그림도 한 장 견줌
 try{
  const key=Object.keys(LIST).find(k=>LIST[k].out&&/-(1024x1024|2048x512|768x768)$/.test(k))
  if(key){const img=await load(base+LIST[key].f),w=img.naturalWidth,h=img.naturalHeight,blob=await blobOf(img.src),direct=up(img,w,h)
   let truth;try{const n=await numbers(blob);truth=up(null,n.w,n.h,n.data)}catch{const b=await makeBitmap(blob,false,false);truth=up(b,w,h);b.close()}
   M.big={size:w+'x'+h,direct,truth};if(direct.some((v,i)=>Math.abs(v-truth[i])>6))M.rows.img.ok=false
   if(M.rows.bmp.ok){const b=await makeBitmap(blob,false,false),v=up(b,w,h);b.close();if(v.some((x,i)=>Math.abs(x-truth[i])>6))M.rows.bmp.ok=false}}
 }catch(e){M.error=String(e.message||e)}
 gl.getExtension('WEBGL_lose_context')?.loseContext()
 M.ms=Math.round(performance.now()-at)
}
// 되돌리기 표: 되읽기 길이 눌린 비율(돌 사진 먼저, 없으면 단색)
let table=null
function restoreTable(){
 const got=M.rows.read?.got,kind=got?.stone?'stone':'flat';if(!got?.[kind])return null
 const k=got[kind].map((v,i)=>Math.max(.2,Math.min(1.5,v/WANT[kind][i])));M.ratio=k.map(v=>+v.toFixed(3))
 return k.map(r=>Uint8ClampedArray.from({length:256},(_,i)=>Math.round(i/r)))
}
function lift(p){if(!table)return p;const [r,g,b]=table;for(let i=0;i<p.length;i+=4){p[i]=r[p[i]];p[i+1]=g[p[i+1]];p[i+2]=b[p[i+2]]}return p}
let route='img',canvasRoute='그대로'
// 이 캔버스는 어두워지는 길로 그려졌나
function needs(c){
 if(mode==='wait')return true
 const s=c._tn;if(!s)return !(M.rows.paint?.ok&&M.rows.pic?.ok)
 return s.paint&&!M.rows.paint?.ok||s.pic&&!M.rows.pic?.ok
}

const near=kind=>M.rows.twin?.got[kind]?.every((v,i)=>Math.abs(v-WANT[kind][i])<=6)
const viaTwin=c=>{const t=c._tw,s=c._tn;if(!t||mode!=='dark'||!near('flat')||s?.pic&&!near('stone'))return null;return t.canvas}
const wantsPic=c=>needs(c)&&!viaTwin(c)

// ---------- 같은 텍스처에 다시 올리기 ----------
let early=[];const owner=new WeakMap(),jobs=new Map(),queue=[];let busy=false,stamp=0
A.fixed=0;A.twins=0;A.failed=[];A.skipped=0
function record(gl,k,a){
 const src=a[a.length-1],sub=k==='texSubImage2D'
 if(a.length!==(sub?7:6)||a[0]!==3553)return null
 const tex=gl.getParameter(32873);if(!tex)return null
 const r={gl,tex:new WeakRef(tex),level:a[1],x:sub?a[2]:0,y:sub?a[3]:0,fmt:a[a.length-3],type:a[a.length-2],flip:!!gl.getParameter(37440),pm:!!gl.getParameter(37441),id:++stamp}
 if(src instanceof HTMLImageElement){r.w=src.naturalWidth;r.h=src.naturalHeight;r.src=src.currentSrc||src.src;r.img=src}
 else{r.w=src.width;r.h=src.height;r.canvas=src}
 let m=owner.get(tex);if(!m)owner.set(tex,m={});m[r.level+'/'+r.x+'/'+r.y]=r.id
 return r
}
const alive=r=>{const t=r.tex.deref();return t&&!r.gl.isContextLost()&&r.gl.isTexture(t)&&owner.get(t)?.[r.level+'/'+r.x+'/'+r.y]===r.id?t:null}
const W2=gl=>window.WebGL2RenderingContext&&gl instanceof WebGL2RenderingContext
// three.js 가 기억하는 상태를 그대로 돌려놓음
function within(r,tex,ownFlags,fn){
 const {gl}=r,was=gl.getParameter(32873),names=[37440,37441,37443,3317,...(W2(gl)?[3314,3315,3316]:[])],old=names.map(n=>gl.getParameter(n)),pbo=W2(gl)?gl.getParameter(35055):null
 if(was!==tex)gl.bindTexture(3553,tex);if(pbo)gl.bindBuffer(35052,null)
 gl.pixelStorei(37440,ownFlags&&r.flip);gl.pixelStorei(37441,ownFlags&&r.pm);gl.pixelStorei(37443,0);gl.pixelStorei(3317,4)
 if(W2(gl))for(const n of [3314,3315,3316])gl.pixelStorei(n,0)
 try{fn(rawOf(gl).sub)}finally{names.forEach((n,i)=>gl.pixelStorei(n,old[i]));if(pbo)gl.bindBuffer(35052,pbo);if(was!==tex)gl.bindTexture(3553,was)}
}
const mip=(r,tex)=>{if(r.level)return;const {gl}=r,was=gl.getParameter(32873);if(was!==tex)gl.bindTexture(3553,tex);const f=gl.getTexParameter(3553,10241);if(f>=9984&&f<=9987)gl.generateMipmap(3553);if(was!==tex)gl.bindTexture(3553,was)}
const rest=()=>new Promise(r=>setTimeout(r,12))
// 숫자는 256줄씩 나눠 올려 멈칫거림을 줄임. 뒤집기는 조각마다 되므로 놓을 줄을 거꾸로 셈
async function pour(r,tex,data,slow){
 for(let y=0;y<r.h;y+=256){
  const n=Math.min(256,r.h-y);if(slow&&!alive(r))return false
  within(r,tex,true,f=>f.call(r.gl,3553,r.level,r.x,r.y+(r.flip?r.h-y-n:y),r.w,n,r.fmt,r.type,data.subarray(y*r.w*4,(y+n)*r.w*4)))
  if(slow&&y+n<r.h)await rest()
 }
 return true
}
const plain=r=>r.fmt===6408&&r.type===5121
async function fixImage(list,src){
 const r=list.find(alive);if(!r)return
 let way=route,b=null,n=null
 const blob=way==='lift'||way==='read'?null:await blobOf(src).catch(()=>null);if(!blob&&way!=='lift')way='read'
 if(way==='bmp'){b=await makeBitmap(blob,r.flip,r.pm);if(b.width!==r.w||b.height!==r.h)throw Error('크기 다름')}
 else if(way==='dec'){n=await numbers(blob);if(n.w!==r.w||n.h!==r.h)throw Error('크기 다름');n=n.data}
 else{n=readBack(r.img||await load(src),r.w,r.h);if(!M.rows.read?.ok)lift(n)}
 for(const q of list){const tex=alive(q);if(!tex)continue
  if(b)within(q,tex,false,f=>f.call(q.gl,3553,q.level,q.x,q.y,q.fmt,q.type,b))
  else if(!plain(q)){A.skipped++;continue}
  else if(!await pour(q,tex,n,true))continue
  mip(q,tex);A.fixed++
 }
 b?.close()
}
function later(key,r,run){
 let j=jobs.get(key);if(j){j.list.push(r);return}
 let done;j={list:[r],run,ready:new Promise(q=>{done=q}),done:()=>done()};jobs.set(key,j);queue.push([key,j]);pending.add(j.ready);pump()
}
async function pump(){
 if(busy)return;busy=true
 while(queue.length){
  const [key,j]=queue.shift();jobs.delete(key)
  try{await j.run(j.list)}catch(e){if(A.failed.length<40)A.failed.push(key.slice(0,60)+' '+(e.message||e))}
  for(const r of j.list)r.img=null
  j.done();pending.delete(j.ready);try{dirty=true}catch{}
  await rest()
 }
 busy=false
}
function fix(r){
 if(r.img){if(route!=='img')later(r.src+'|'+r.flip+r.pm,r,l=>fixImage(l,r.src));return}
 const c=r.canvas;if(!c)return
 const n=r.w*r.h,tex=r.tex.deref();if(!tex||!n)return
 const dup=viaTwin(c)
 if(dup&&dup.width===r.w&&dup.height===r.h){within(r,tex,true,f=>f.call(r.gl,3553,r.level,r.x,r.y,r.fmt,r.type,dup));mip(r,tex);A.fixed++;A.twins++;c._up=true;return}
 if(!plain(r)){A.skipped++;return}
 const take=()=>{const g=c.getContext('2d');if(!g||c.width!==r.w||c.height!==r.h)return null;return new Uint8Array(g.getImageData(0,0,r.w,r.h).data.buffer)}
 const s=c._tn,pure=(!s||!s.paint||M.rows.back?.ok)&&(!s||!s.pic||M.rows.read?.ok)
 if(!pure&&!(s&&s.pic&&!s.paint&&table)){const k=print(c);if(k&&(A.missed.size<512||A.missed.has(k)))A.missed.set(k,(A.missed.get(k)||0)+1);return}
 const go=async(l,slow)=>{const p=take();if(!p)return;if(!pure)lift(p);for(const q of l){const t=alive(q);if(!t)continue;if(await pour(q,t,p,slow)){if(slow)mip(q,t);A.fixed++}}}
 if(n<=262144)go([r],false);else later('캔버스 '+r.id,r,l=>go(l,true))
}
const hooked=[]
for(const n in raw){const G=window[n].prototype
 for(const k of ['texImage2D','texSubImage2D']){
  const f=G[k];keep(G,k);hooked.push(k)
  G[k]=function(...a){
   const i=a.length-1,c=a[i]
   if(mode==='light'||!c||c.BYTES_PER_ELEMENT)return f.apply(this,a)
   let key=''
   const isCanvas=c instanceof HTMLCanvasElement
   if(isCanvas){
    key=print(c)
    if(A.onUpload){A.onUpload(c,key);return f.apply(this,a)}
    const dup=mode==='dark'&&needs(c)?viaTwin(c):null
    if(dup){a[i]=dup;A.fixed++;A.twins++;c._up=true;const r=record(this,k,[...a.slice(0,i),c]);return f.apply(this,a)}
    if(LIST[key]&&needs(c)){const q=pic(key);if(q.ok){a[i]=q.img;A.used.add(key)}else q.wait.add(new WeakRef(c))}
   }else if(!(c instanceof HTMLImageElement))return f.apply(this,a)
   if(mode==='bake')return f.apply(this,a)
   // 그림 바로 길도 어두운 폰이면 그대로 올린 뒤 같은 자리에 안전한 길로 덮음
   const r=isCanvas&&a[i]===c&&mode==='dark'&&!needs(c)?null:record(this,k,a),out=f.apply(this,a)
   if(r){if(mode==='dark')fix(r);else{if(isCanvas)r.origin=c;early.push(r)}}
   return out
  }
 }
}
function letGo(){// 멀쩡한 폰: 걸어 둔 것을 모두 풀고 받은 그림도 놓음
 mode='light';for(const u of undo.reverse())u();undo.length=0;early=[];dropTwins()
 for(const q of pics.values())q.wait.clear();pics.clear();history.clear();pending.clear()
}
const measured=A.measured=mode==='bake'?Promise.resolve():(async()=>{
 try{await Promise.race([measure(),new Promise((_,no)=>setTimeout(()=>no(Error('재기 늦음')),6000))])}catch(e){M.error=String(e.message||e)}
 const m=M.rows
 if(opt==='1'){for(const k of ['img','paint','pic'])if(m[k])m[k].ok=false;M.forced=true}
 if(!m.img||!m.paint||m.img.ok&&m.paint.ok&&m.pic.ok){A.route=route='img';A.dark=false;letGo();return}
 table=m.read?.ok&&m.back?.ok?null:restoreTable()
 route=m.img.ok?'img':m.bmp?.ok?'bmp':m.dec?.ok?'dec':m.read?.ok?'read':table?'lift':'img'
 canvasRoute=m.paint.ok&&m.pic.ok?'그대로':(twinOn&&near('flat')?'숨은 캔버스, 안 되면 ':'')+'구운 그림'+(m.back?.ok||m.read?.ok?' + 되읽은 숫자':'')
 A.route=route;A.dark=true;mode='dark'
 if(!near('flat'))dropTwins()
 const list=early;early=[]
 for(const r of list){
  const c=r.origin
  if(c&&!needs(c))continue
  if(c&&viaTwin(c)){r.canvas=c;r.img=null;r.w=c.width;r.h=c.height}
  // 재는 동안 구운 그림이 캔버스를 대신했으면 r.img 가 있음 → 그림 길로 고침
  if(alive(r))fix(r)
 }
})()
if(opt==='show'){
 const go=()=>{
  const o=document.createElement('div');o.style.cssText='position:fixed;left:0;right:0;top:0;z-index:99999;background:rgba(16,32,28,.9);color:#fff;padding:8px 10px;font:600 13px/1.4 system-ui,sans-serif;white-space:pre-wrap;pointer-events:none'
  document.body.append(o)
  const say=v=>v?v.map(Math.round).join(','):'안 됨'
  const tick=()=>{
   const L=[mode==='wait'?'색 지킴이: 재는 중':A.dark?'색 지킴이: 어두워지는 폰 → 켜짐':'색 지킴이: 멀쩡한 폰 → 꺼짐','원래 값  단색 '+WANT.flat+'  돌 '+WANT.stone]
   for(const k in NAMES){const r=M.rows[k];if(r)L.push((r.ok?'O ':'X ')+NAMES[k]+'  '+say(r.got.flat)+(k==='paint'||k==='back'?'':'  '+say(r.got.stone))+(r.error?'  '+r.error:''))}
   if(M.big)L.push('큰 그림 '+M.big.size+'  바로 '+say(M.big.direct)+'  원래 '+say(M.big.truth))
   L.push('고른 길: 그림 = '+({img:'그대로',lift:'비율 되돌리기 '+(M.ratio||''),bmp:NAMES.bmp,dec:NAMES.dec,read:'캔버스 되읽기'}[route])+' · 캔버스 = '+canvasRoute)
   L.push('고친 그림 '+A.fixed+' · 기다림 '+(queue.length+(busy?1:0))+' · 구운 것 '+A.used.size+' · 못 고침 '+A.missed.size+' · 오류 '+(A.failed.length+A.errors.length)+' · 재기 '+M.ms+'ms'+(M.error?' · '+M.error:''))
   L.push('어두운 모드 '+(night()?'예':'아니오')+' · '+navigator.userAgent.replace(/^.*?\) /,''))
   o.textContent=L.join('\n')
  };tick();setInterval(tick,700)
 }
 document.body?go():addEventListener('DOMContentLoaded',go)
}
})()
