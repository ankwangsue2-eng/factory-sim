/* AN'S · shade47 — 셰이더 미리 만들어 두기(12/29, "3초 안에 다 열리게").
   까닭: 층을 열 때마다 셰이더 70~100개를 그때 만들고, 다 되기를 기다리고, 처음 그리며 또 기다렸음(여는 시간의 셋 중 하나).
   어떤 셰이더가 쓰이는지는 미리 알 수 있으므로 글을 구워 두고(packs/shade47.json, 굽기 tools/shade_bake.py → shade_pack.cjs)
   바깥 것은 자료를 받는 동안, 층 것은 바깥을 보며 쉬는 틈에 조금씩 만들어 한 번 그려 본 뒤 맡아 둠. three 가 같은 글을 만들려 하면 그것을 그대로 내줌.
   글이 한 글자라도 다르면 예전처럼 새로 만듦 → 그림은 늘 같고, 구운 것이 낡으면 느려지기만 함.
   한꺼번에 내지 않는 규칙(link46)은 그대로 지킴: 쉬는 틈에는 한 번에 둘까지, 그림을 올리는 동안은 안 냄. 끄기 &gpu47=0(gpu46.js 의 빠른 길까지) 또는 &shade47=0 */
;(function(G){
'use strict'
const stats={on:false,made:0,drawn:0,hit:0,miss:0,back:0,left:0,ms:0,misses:[]}
const S=G.Shade47={stats,ready:()=>false,focus(){},opened(){},near(){},start(){},go(){},step(){}}
const L=G.Link46
if(G.SHADE&&G.GPU26){G.GPU26.take=(c,v,f,b)=>{G.SHADE.next=[v,f,b||''];return null};return}/* 굽는 중(tools/shade_bake.py) */
if(/[?&]gpu47=0(&|$)/.test(location.search)||/[?&]shade47=0(&|$)/.test(location.search)||!L?.cold||!G.GPU26)return
stats.on=true
const pool=new Map()/* three 가 만든 글(고치기 전) → 맡아 둔 프로그램들 */
let keys=new WeakMap(),done=new WeakSet()/* 한 번 그려 본 것 */
const phone=/Android|iPad|iPhone|Mobi/i.test(navigator.userAgent),CAP=phone?360:900
// 화면을 띄우는 동안에도 다음 층 것을 이어 만들까: 코어가 넉넉한 컴퓨터만(폰·약한 기계는 바깥이 뜬 뒤 쉬는 틈에만)
const roomy=!phone&&L.roomy
let near=['1F']/* 곧 갈 만한 층(index.html nearKeys26). 폰은 맨 앞 한 층만 */
let gl=null,data=null,text=[],plan=[],started=null,floor=null,ready=false,moved=0,warm=[],timer=0,last=null
// 글(하나에 최대 87 KB) 대신 글의 지문(두 가지 셈 + 길이)만 쥠: 셰이더 수백 개의 글이 20~50 MB 를 차지했음(12/31)
function mark(s){let a=0x811c9dc5,b=5381;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)+c|0}return (a>>>0).toString(36)+'.'+(b>>>0).toString(36)+'.'+s.length}
const id=(v,f,b)=>mark(v)+'/'+mark(f)+'/'+b
const glsl=i=>text[i]??=data.S[i].map(k=>data.L[k]).join('\n')
function make(q){
 const v=glsl(q.v),f=glsl(q.f),p=gl.createProgram()
 if(text.length>400||plan.length<1)text=[]
 const a=gl.createShader(35633),b=gl.createShader(35632)
 gl.shaderSource(a,v);gl.compileShader(a);gl.shaderSource(b,f);gl.compileShader(b);gl.attachShader(p,a);gl.attachShader(p,b)
 if(q.b)gl.bindAttribLocation(p,0,q.b)
 L.cold=true;try{gl.linkProgram(p)}finally{L.cold=1}
 gl.deleteShader(a);gl.deleteShader(b)
 const k=id(v,f,q.b);keys.set(p,k);const list=pool.get(k);if(list)list.push(p);else pool.set(k,[p])
 if(q.a)forms.set(p,q.a)
 warm.push(p);stats.made++
}
// 처음 그리는 순간 그래픽 장치가 한 번 더 다듬는 일을 미리 시킴: 넓이 없는 세모 하나를 작은 칸에
const unit={35678:0,35680:1,36289:2,35679:3,35682:4,36293:4,36292:5,36298:6,36299:7,36300:8,36303:8,36306:9,36307:10,36308:11,36311:12}
let box=null
const forms=new WeakMap()/* 진짜로 그릴 때 켜지는 점 자료의 꼴(소수가 아닌 것만) */
function touch(p){
 done.add(p)
 if(!gl.getProgramParameter(p,35714))return
 const was=[gl.getParameter(35725),gl.getParameter(34229),gl.getParameter(36006)]
 if(!box){
  box={f:gl.createFramebuffer(),v:gl.createVertexArray()}
  const c=gl.createRenderbuffer(),d=gl.createRenderbuffer(),old=gl.getParameter(36007)
  gl.bindRenderbuffer(36161,c);gl.renderbufferStorage(36161,32856,4,4);gl.bindRenderbuffer(36161,d);gl.renderbufferStorage(36161,35056,4,4);gl.bindRenderbuffer(36161,old)
  gl.bindFramebuffer(36160,box.f);gl.framebufferRenderbuffer(36160,36064,36161,c);gl.framebufferRenderbuffer(36160,33306,36161,d)
 }
 gl.useProgram(p)
 for(let i=0,n=gl.getProgramParameter(p,35718);i<n;i++){const u=gl.getActiveUniform(p,i),k=unit[u.type];if(k!==undefined){const at=gl.getUniformLocation(p,u.name);if(at)gl.uniform1iv(at,new Int32Array(u.size).fill(k+16)/* three 가 안 쓰는 빈 칸: 다른 꼴 그림이 걸린 칸이면 그 그리기가 안 됨 */)}}
 gl.bindFramebuffer(36160,box.f);gl.bindVertexArray(box.v)
 // 점 자료가 정수 꼴이면 윈도우(D3D11)는 점 셰이더를 그 꼴로 다시 만듦 → 여기서도 같은 꼴로 그려 둠. 꼴이 안 맞으면 그 그리기는 아예 안 됨
 const on=[],old=gl.getParameter(34964)
 for(const [name,size,type,norm,whole] of forms.get(p)||[]){
  const l=gl.getAttribLocation(p,name);if(l<0)continue
  if(!box.b){box.b=gl.createBuffer();gl.bindBuffer(34962,box.b);gl.bufferData(34962,64,35044)}
  gl.bindBuffer(34962,box.b);gl.enableVertexAttribArray(l);on.push(l)
  if(whole)gl.vertexAttribIPointer(l,size,type,0,0);else gl.vertexAttribPointer(l,size,type,!!norm,0,0)
 }
 gl.drawArrays(4,0,3)
 for(const l of on)gl.disableVertexAttribArray(l);if(on.length)gl.bindBuffer(34962,old)
 gl.bindVertexArray(was[1]);gl.bindFramebuffer(36160,was[2]);gl.useProgram(was[0]);gl.flush();stats.drawn++
}
// three 안쪽(index.html WebGLProgram)이 만들기 전에 물음
G.GPU26.take=(c,v,f,b)=>{
 if(c!==gl||!data)return null
 const k=id(v,f,b||'');let list=pool.get(k)
 if(!list?.length&&typeof programs26==='object'&&programs26.lend(p=>keys.get(p)===k)){list=pool.get(k);if(list?.length)stats.lent=(stats.lent||0)+1}
 if(!list?.length){stats.miss++;if(stats.misses.length<400)stats.misses.push((pool.has(k)?'벌 모자람 ':plan.some(q=>q.n===v.length+f.length)?'아직 ':'없는 글 ')+(G.SHADEFULL?v+'\0'+f+'\0'+(b||''):/#define SHADER_NAME .*/.exec(v)?.[0]+' '+(v.length+f.length+2+(b||'').length)));last=k;drop(v,f,b||'');return null}
 const p=list.pop();stats.hit++;L.want(p,true);return p
}
G.GPU26.born=p=>{if(last){keys.set(p,last);last=null}}/* 그때 만든 것도 다 쓰고 나면 맡아 둠 */
G.GPU26.give=p=>{// 층을 떠나며 버리는 것은 다시 맡아 둠
 const k=keys.get(p);if(!k||!gl||gl.isContextLost()||L.waits(p))return false
 let n=0;for(const v of pool.values())n+=v.length
 if(n>=CAP)return false
 const list=pool.get(k);if(list)list.push(p);else pool.set(k,[p]);stats.back++;return true
}
S.ready=p=>done.has(p)
S.focus=key=>{floor=key;L.wide(width=12);if(started){if(timer&&timer!==1){clearTimeout(timer);timer=0}kick()}}/* 쉬는 틈을 기다리던 중이면 바로 시작 */
S.opened=()=>{floor=null;L.wide(width=4)}
// 아직 안 만든 것을 three 가 먼저 만들면 차례에서 뺌(두 벌 안 만들게)
function drop(v,f,b){const i=plan.findIndex(q=>q.b===b&&q.n===v.length+f.length&&glsl(q.v)===v&&glsl(q.f)===f);if(i>=0)plan.splice(i,1)}
// 여는 중인 층 것 → 바깥 것 → 곧 갈 만한 층 것(가까운 차례) → 여러 층이 함께 쓰는 것부터(폰은 안 함)
function pick(){
 const of=k=>{let b=-1;for(let i=0;i<plan.length;i++)if((b<0||plan[i].n>plan[b].n)&&plan[i].at.includes(k))b=i;return b}/* 긴 글(만드는 데 오래 걸림)부터 */
 if(floor)return of(floor)
 if(!ready&&plan[0]?.at.includes('바깥'))return stats.made<12?0:of('바깥')/* 첫 미리보기 그림에 쓸 것 몇 개 뒤로는 긴 것부터 */
 if(!ready&&!roomy)return -1
 for(const k of near){const i=of(k);if(i>=0)return i}
 return ready&&!phone&&plan.length?0:-1
}
function next(){const i=pick();return i<0?null:plan.splice(i,1)[0]}
const calm=()=>performance.now()-moved>700&&!document.hidden
// 바깥을 가만히 볼 때 한꺼번에 몇 개까지 만들까(넉넉한 컴퓨터만): 화면이 매끄러우면 12개까지 늘리고, 한 장이 33 ms 를 넘으면 반으로
let width=12,beat=0
function pace(){const t=performance.now(),g=t-beat;beat=t;if(g>250)return;width=g>33?Math.max(3,width>>1):g<24?Math.min(12,width+1):width;L.wide(width);stats.width=width}
function step(){
 timer=0
 if(!gl||gl.isContextLost()){return}
 const busy=!!(floor||!ready)
 if(!busy&&(!calm()||G.GPU46?.busy)){L.wide(width=4);kick(400);return}
 // 다 된 것 하나를 그려 봄(여는 중에는 진짜 그리기가 곧 하므로 바깥 준비 때와 쉴 때만)
 for(let k=0;k<(busy&&!roomy?1:2);k++){
  const i=warm.findIndex(p=>!L.waits(p)&&L.made(p));if(i<0)break
  const p=warm.splice(i,1)[0];if(pool.get(keys.get(p))?.includes(p)&&!done.has(p))touch(p)}
 if(roomy&&ready&&!floor)pace()
 const wide=roomy?ready||floor?width:12:busy?4:3,many=wide>>1
 for(let k=0;k<many&&plan.length&&(busy||!L.busy)&&L.room(wide);k++){const q=next();if(!q)break;make(q)}
 stats.left=plan.length
 if(warm.length||(busy?plan.length:pick()>=0))kick(busy||roomy?0:30)/* 폰은 가까운 층 것이 끝나면 쉼. 층이 바뀌면 near 가 다시 깨움 */
}
function kick(ms=0){if(timer||!started)return;if(ms)timer=setTimeout(()=>{timer=1;(G.requestIdleCallback||setTimeout)(step,{timeout:200})},ms);else{timer=1;requestAnimationFrame(step)}}
S.step=()=>{if(started&&(floor||!ready)&&plan.length&&L.room(4)){const q=next();if(q)make(q)}}
S.start=c=>{
 gl=c;if(!c.getExtension('KHR_parallel_shader_compile'))return
 for(const n of ['pointerdown','pointermove','wheel','touchmove'])addEventListener(n,e=>{if(n!=='pointermove'||e.buttons)moved=performance.now()},{passive:true,capture:true})
 c.canvas.addEventListener('webglcontextlost',()=>{pool.clear();keys=new WeakMap();done=new WeakSet();last=null/* 옛 그래픽의 것을 다시 맡으면 그 물건이 안 그려짐 */;warm=[];box=null;plan=[]/* 되살아난 뒤에는 예전처럼 쓸 것만 */})
 started=S.file.then(d=>{
  if(!d)return
  L.wide(width);data=d;plan=d.P.map(q=>({v:q[0],f:q[1],b:q[2]||'',n:q[4],a:q[5],at:q[3].map(i=>d.K[i])}))
  kick()
 }).catch(e=>console.warn('[shade47]',e))
}
S.near=keys=>{near=phone?keys.slice(0,1):keys;if(ready)kick(400)}
S.go=()=>{ready=true;moved=performance.now();kick(1500)}/* 바깥이 다 떴음 */
S.file=fetch('packs/shade47.json?v='+(G.PACKV?.['shade47.json']||'')).then(r=>r.ok?r.json():null).catch(()=>null)
})(globalThis)
