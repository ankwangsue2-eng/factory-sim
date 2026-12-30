/* AN'S · link46 — 셰이더를 한 장에 몰아 내지 않게 하는 단 하나의 문(12/29 도안팀 24·25번).
   까닭: 층을 여는 한 장에 셰이더 70여 개를 한꺼번에 내고, 그 사이 전광판 그림(한 장 3 MB)까지 올리면 윈도우(D3D11) 그래픽이 꺼졌다 켜짐.
   three·미리 걸기·세어 보기·되살리기 어디서 만들든 그래픽 명령(compileShader·linkProgram) 자리에서 줄을 세워
   한 장에 2개씩, 아직 만드는 중인 것이 4개를 넘지 않게 냄. 줄에 있는 셰이더가 당장 필요하면(값을 묻거나 쓰면) 그것만 바로 냄.
   만드는 동안 이미 떠 있는 큰 움직이는 그림(전광판·영상 등 1 MB 넘는 것, 모든 층)은 0.5초에 하나씩만 새로 올림: 멈추지 않고 느리게 바뀜.
   그리는 물건·칠은 그대로. 다 됐는지 물을 길이 없는 기기에서는 예전 그대로 바로 냄. 끄기 &link46=0 */
;(function(G){
'use strict'
const on=!/[?&]link46=0(&|$)/.test(location.search),P=globalThis.WebGL2RenderingContext?.prototype
const roomy=(navigator.hardwareConcurrency||0)>=8&&!/Android|iPad|iPhone|Mobi/i.test(navigator.userAgent)
let PER=2,MOST=4
const GAP=500,DONE=37297
const stats={on,sent:0,forced:0,most:0,mostWait:0,held:0}
const L=G.Link46={stats,busy:false,want(){},rest:async()=>{},go(){},sent:()=>1,later:()=>false,waits:()=>false,made:()=>true,room:()=>false,wide(){},roomy:false}
if(!on||!P)return
const raw={compile:P.compileShader,link:P.linkProgram,param:P.getProgramParameter,attach:P.attachShader,delS:P.deleteShader,delP:P.deleteProgram}
let queue=[],flying=[],spare=[]/* 미리 만드는 것(shade47): 쓸 것이 없을 때만 냄 */,frame=0,gl=null,slow=null,asked=false,shut=0,shown=0,kept=false
const wait=new Map()/* 줄 선 셰이더 → 점·칠 셰이더 */,parts=new WeakMap(),raws=new WeakSet()/* 아직 안 낸 점·칠 */,gone=new WeakSet(),at=new WeakMap(),early=new WeakSet()
function mine(c){// 이 화면의 그래픽에서만(다른 작은 화면은 그대로)
 if(c===gl)return slow
 if(c!==G.R6Health?.gl)return false
 gl=c;slow=!!c.getExtension('KHR_parallel_shader_compile')
 c.canvas.addEventListener('webglcontextlost',()=>{queue=[];flying=[];spare=[];wait.clear();frame=0;L.busy=false})
 return slow
}
function send(c,p){
 const s=wait.get(p);if(!s)return
 wait.delete(p);const i=queue.indexOf(p),j=i<0?spare.indexOf(p):-1;if(i>=0)queue.splice(i,1);else if(j>=0)spare.splice(j,1)
 for(const x of s)if(raws.has(x)){raws.delete(x);raw.compile.call(c,x)}
 raw.link.call(c,p)
 for(const x of s)if(gone.has(x))raw.delS.call(c,x)
 at.set(p,performance.now());flying.push(p);if(j>=0)early.add(p);stats.sent++
}
const now=(c,p)=>{if(wait.has(p)){stats.forced++;send(c,p)}}
function pump(){
 asked=false
 if(!gl||gl.isContextLost())return
 flying=flying.filter(p=>raw.param.call(gl,p,DONE)===false)
 let n=0
 const room=!shut?MOST:roomy?4:0
 /* 지금 쓸 것은 미리 만드는 것이 여럿 돌고 있어도 바로 냄(넉넉한 컴퓨터만) */while(queue.length&&n<PER&&(roomy?flying.filter(p=>!early.has(p)).length:flying.length)<room){send(gl,queue[0]);n++}
 while(!queue.length&&spare.length&&n<PER&&flying.length<room){send(gl,spare[0]);n++}
 if(n)gl.flush()
 stats.most=Math.max(stats.most,n)
 L.busy=queue.length>0||flying.some(p=>!early.has(p))/* 미리 만드는 것은 안 셈 */
 if(L.busy||flying.length||spare.length)tick();else if(kept){kept=false;L.idle?.()}
}
function tick(){if(!asked){asked=true;requestAnimationFrame(pump)}}
P.compileShader=function(s){if(mine(this))raws.add(s);else raw.compile.call(this,s)}
P.attachShader=function(p,s){if(mine(this)){const q=parts.get(p);if(q)q.push(s);else parts.set(p,[s])}raw.attach.call(this,p,s)}
P.linkProgram=function(p){
 if(!mine(this))return raw.link.call(this,p)
 wait.set(p,parts.get(p)||[]);if(L.cold===true){spare.push(p);return tick()}
 queue.push(p);stats.mostWait=Math.max(stats.mostWait,queue.length);L.busy=true;tick()
}
P.deleteShader=function(s){if(s&&raws.has(s))gone.add(s);else raw.delS.call(this,s)}
P.deleteProgram=function(p){
 if(wait.has(p)){for(const s of wait.get(p)){raws.delete(s);if(gone.has(s))raw.delS.call(this,s)}wait.delete(p);const i=queue.indexOf(p),j=spare.indexOf(p);if(i>=0)queue.splice(i,1);if(j>=0)spare.splice(j,1)}
 raw.delP.call(this,p)
}
P.getProgramParameter=function(p,n){if(n===DONE){if(wait.has(p))return false}else if(wait.size)now(this,p);return raw.param.call(this,p,n)}
for(const n of ['useProgram','getProgramInfoLog','getActiveUniform','getActiveAttrib','getUniformLocation','getAttribLocation','getUniformBlockIndex','getActiveUniformBlockParameter','getActiveUniformBlockName','getUniformIndices','uniformBlockBinding','validateProgram']){
 const o=P[n];if(o)P[n]=function(p,...a){if(wait.size&&p)now(this,p);return o.call(this,p,...a)}
}
for(const n of ['getShaderParameter','getShaderInfoLog']){const o=P[n];P[n]=function(s,...a){if(raws.has(s)){raws.delete(s);raw.compile.call(this,s)}return o.call(this,s,...a)}}
// 넉넉한 컴퓨터는 기다리지 않고 올리는 동안에도 4개까지는 이어서 냄(전에는 만들던 큰 셰이더가 끝나기를 층마다·바깥마다 1.3~2.3초 기다렸음).
// 큰 그림을 한꺼번에 올리는 동안(gpu46 send)은 새 셰이더를 안 냄: 만들던 것이 끝나기를 기다렸다(8초까지) 올리고, 다 올린 뒤 이어서 냄
L.rest=async ok=>{shut++;if(roomy)return;const t=performance.now();while(flying.length&&performance.now()-t<8000&&ok())await boot.frame()}
L.go=()=>{shut=Math.max(0,shut-1);if(queue.length)tick()}
// 지금 화면에 필요한 것을 줄 앞으로
L.want=(p,use)=>{
 const j=spare.indexOf(p);if(j>=0){spare.splice(j,1);if(use)queue.push(p);else queue.unshift(p);L.busy=true;tick();return}
 if(early.delete(p)&&flying.includes(p))L.busy=true
 const i=queue.indexOf(p);if(i>0&&!use){queue.splice(i,1);queue.unshift(p)}
}
// 동시에 몇 개까지 만들까: 코어가 넉넉한 컴퓨터에서만 12개까지(12/30, 진짜 카드에서 끊김 없음 확인). 폰은 늘 한 장 2개·동시 4개
L.wide=n=>{if(!roomy)return;MOST=Math.max(4,Math.min(12,n));PER=MOST>>1;if(gl&&(queue.length||spare.length))tick()}
L.roomy=roomy
L.cold=1/* true 로 두고 linkProgram 하면 '미리 만드는 것' 줄에 섬 */
L.waits=p=>wait.has(p)
L.made=p=>raw.param.call(gl,p,DONE)!==false
L.room=n=>!shut&&!queue.length&&spare.length+flying.length<n
L.sent=p=>wait.has(p)?0:at.get(p)||1/* 언제 냈나. 0 = 아직 줄 */
const film=i=>i instanceof HTMLCanvasElement||i instanceof HTMLVideoElement||G.ImageBitmap&&i instanceof ImageBitmap||G.OffscreenCanvas&&i instanceof OffscreenCanvas
// three 가 그림을 새로 올리기 직전에 물음. true = 이번에는 떠 있는 옛 그림을 그대로 씀
L.later=(t,q)=>{
 if(!L.busy||!q.__webglTexture||!q.__version)return false
 const i=t.image;if(!film(i)||(i.videoWidth||i.width)*(i.videoHeight||i.height)*4<1e6)return false
 const n=performance.now()
 if(n-shown>GAP){shown=n;return false}
 stats.held++;kept=true
 return true
}
})(globalThis)
