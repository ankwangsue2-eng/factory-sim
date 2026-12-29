/* AN'S · cut46 — 한 번에 50만 점 넘는 큰 덩어리를 30만 점쯤씩 끊어 그림(12/29, 시험 중 · 기본 꺼짐).
   &cut46=1 끊어 그리고, 화면 밖 토막은 안 그림   &cut46=2 거기에 60만 점마다 그래픽카드로 끊어 보냄(flush)
   모양·점 수·그리는 차례·자료는 그대로. 꼭짓점을 다시 올리지 않고 차례표에서 그릴 범위만 나눔 → 그림은 점 하나까지 같음.
   화면 밖 빼기는 꼭짓점 자리를 그대로 쓰는 셰이더, 풀려 있는 자료, 세 장 내리 안 바뀐 차례표에만 함(아니면 끊기만).
   여러 벌을 한꺼번에 찍는 것(인스턴스)은 불투명할 때만 한 벌의 세모를 나누어 찍음 */
;(function(G){
'use strict'
const mode=+(/[?&]cut46=([12])(&|$)/.exec(location.search)?.[1]||0)
if(!mode)return
const BIG=5e5,PART=3e5,P=WebGL2RenderingContext.prototype
const stats={mode,cut:0,parts:0,hidden:0,flush:0,most:0,left:{},nobox:{}}
const mine=c=>api.on&&c===G.R6Health?.gl/* api.on = 검사가 같은 화면에서 켬/끔을 견줄 때만 끔 */
const api=G.Cut46={mode,stats,on:true}
let plan=null,cur=null,since=0
const after=(gl,n)=>{stats.parts++;if(n>stats.most)stats.most=n;if(mode===2&&(since+=n)>=6e5){since=0;stats.flush++;gl.flush()}}
const step=k=>k===4?3:k===1?2:k===0?1:0/* 세모·선·점만 */
const de=P.drawElements,da=P.drawArrays,di=P.drawElementsInstanced,dai=P.drawArraysInstanced
const width=t=>t===5125?4:t===5123?2:1
const spans=(at,n)=>{const L=[];for(let i=0;i<n;){let k=Math.min(PART,n-i);if(n-i-k<PART/5)k=n-i;L.push([at+i,k]);i+=k}return L}
P.drawElements=function(k,n,t,at){
 if(!(n>BIG)||!step(k)||!mine(this))return de.call(this,k,n,t,at)
 const w=width(t),s=at/w,L=plan&&plan.start===s&&plan.count===n?plan.list:spans(s,n)
 stats.cut++;for(const [a,c] of L){de.call(this,k,c,t,a*w);after(this,c)}
}
P.drawArrays=function(k,at,n){
 if(!(n>BIG)||!step(k)||!mine(this))return da.call(this,k,at,n)
 stats.cut++;for(const [a,c] of spans(at,n)){da.call(this,k,a,c);after(this,c)}
}
function many(gl,k,n,copies,one){
 const s=step(k),glass=cur?.[1]?.transparent
 if(glass||!s){const o=cur?.[0]?.name||'?';stats.left[o]=n*copies;return false}
 const parts=Math.min(Math.ceil(n*copies/PART),Math.floor(n/s)),size=Math.ceil(n/s/parts)*s
 stats.cut++;for(let i=0;i<n;i+=size){const c=Math.min(size,n-i);one(i,c);after(gl,c*copies)}
 return true
}
P.drawElementsInstanced=function(k,n,t,at,copies){
 if(!(n*copies>BIG)||!mine(this)||!many(this,k,n,copies,(i,c)=>di.call(this,k,c,t,at+i*width(t),copies)))di.call(this,k,n,t,at,copies)
}
P.drawArraysInstanced=function(k,at,n,copies){
 if(!(n*copies>BIG)||!mine(this)||!many(this,k,n,copies,(i,c)=>dai.call(this,k,at+i,c,copies)))dai.call(this,k,at,n,copies)
}
// ---- 토막마다 둘레 상자
const own=a=>a?.isInterleavedBufferAttribute?a.data:a,open=a=>{const d=Object.getOwnPropertyDescriptor(own(a),'array');return !!d&&!d.get}
const plain=new WeakMap(),boxes=new WeakMap()
function straight(p){// 꼭짓점 자리를 그대로 쓰는 셰이더인가(깊이만 살짝 옮기는 것은 됨)
 if(!p?.vertexShader)return false
 let ok=plain.get(p);if(ok!==undefined)return ok
 const s=(R.getContext().getShaderSource(p.vertexShader)||'').replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,'').replace(/\s+/g,'')
 const set=[...s.matchAll(/gl_Position(\.\w+)?[-+*]?=([^;]*);/g)]
 ok=set.length>0&&set.every(([,part,v])=>part==='.z'||v==='projectionMatrix*modelViewMatrix*vec4(pos,1.)'&&/pos=position\+cell26\.x\*from26\+cell26\.y\*to26;/.test(s)||/^projectionMatrix\*modelViewMatrix\*vec4\(position,1\.0?\)$/.test(v)||v==='vec4(2.,2.,2.,1.)')&&/attributevec3position;|invec3position;/.test(s.replace(/#defineattributein/g,''))
 plain.set(p,ok);return ok
}
function measure(g,start,count){
 const p=g.attributes.position,ix=g.index,a=own(p),A=a.array,S=p.isInterleavedBufferAttribute?a.stride:3,O=p.isInterleavedBufferAttribute?p.offset:0,I=ix.array
 if(!(A instanceof Float32Array)||p.itemSize!==3)return null
 return spans(start,count).map(([at,n])=>{
  let x0=Infinity,y0=x0,z0=x0,x1=-x0,y1=x1,z1=x1
  for(let i=at,e=at+n;i<e;i++){const v=I[i]*S+O,x=A[v],y=A[v+1],z=A[v+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
  return [at,n,x0,y0,z0,x1,y1,z1]
 })
}
function look(cam,g,m,o){
 const ix=g.index;if(!ix||o.isInstancedMesh||o.isSkinnedMesh||g.isInstancedBufferGeometry||!g.attributes.position)return null
 const D=g.drawRange,start=D.start,count=Math.min(ix.count-start,D.count)
 if(!(count>BIG)||m.wireframe||!open(ix)||!open(g.attributes.position))return null
 if(!straight(R.properties.get(m).currentProgram)){if(R.properties.get(m).currentProgram)stats.nobox[o.name||'?']=count;return null}
 const key=ix.version+'/'+own(g.attributes.position).version+'/'+start+'/'+count
 let q=boxes.get(ix);if(!q)boxes.set(ix,q={})
 if(q.key!==key){q.key=key;q.seen=0;q.list=null}
 if(!q.list){if(++q.seen<3)return null;q.list=measure(g,start,count)||[];stats.boxes=(stats.boxes||0)+1}
 if(!q.list.length)return null
 // 상품 덩어리는 꼭짓점을 조금 당겨 모양을 맞추는 값(cell26)이 있음: 그만큼 상자를 넉넉히
 const u=m.uniforms?.cell26?.value,pad=u?224*(Math.abs(u.x)+Math.abs(u.y)):0
 M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(o.matrixWorld);const e=M.elements,list=[]
 for(const [at,n,x0,y0,z0,x1,y1,z1] of q.list){
  let l=0,r=0,b=0,t=0
  for(let i=0;i<8;i++){const x=i&1?x1+pad:x0-pad,y=i&2?y1+pad:y0-pad,z=i&4?z1+pad:z0-pad,w=e[3]*x+e[7]*y+e[11]*z+e[15],X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],k=w*1.01;if(X<-k)l++;if(X>k)r++;if(Y<-k)b++;if(Y>k)t++}
  if(l===8||r===8||b===8||t===8)stats.hidden++;else list.push([at,n])
 }
 return {start,count,list}
}
let M=null
function install(r){
 M=new G.THREE.Matrix4();const raw=r.renderBufferDirect
 r.renderBufferDirect=function(c,s,g,m,o,q){
  if(r.__ask||!api.on)return raw.call(this,c,s,g,m,o,q)
  const a=cur,b=plan;cur=[o,m];plan=q?null:look(c,g,m,o)
  try{return raw.call(this,c,s,g,m,o,q)}finally{cur=a;plan=b}
 }
}
api.install=install
})(globalThis)
