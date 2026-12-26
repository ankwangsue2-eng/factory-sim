#!/usr/bin/env node
/* 혼자 선 문·에스컬 화살표 검사 (광수 12/25 00:34)
   쓰기: node tools/lone_door_check.js [폴더=lab/gpt/a26] [--all]
   ① 문마다 문틀 양옆 0.3 m 안에 벽·유리벽·기둥이 있는지(도면 자료). 양옆 다 없음 = X 혼자 선 문, 한쪽만 = △ 애매
   ② 에스컬레이터 초록 화살표·빨간 진입 금지가 입구 쇠 발판 안에 다 들어가는지(실제 만들기 코드 lifts18 을 돌려서 봄)
   도면은 화면과 똑같이 escalator26.js 의 open() 을 거친 뒤에 봄. X 가 하나라도 있으면 끝값 1. */
const fs=require('fs'),vm=require('vm'),path=require('path')
const all=process.argv.includes('--all'),root=path.resolve(process.argv.slice(2).find(a=>!a.startsWith('--'))||path.join(__dirname,'../lab/gpt/a26'))
const read=f=>fs.readFileSync(path.join(root,'packs',f),'utf8')
// 글 속 자료 한 덩어리({…})만 떼어 읽기
function data(s,at){
 let i=s.indexOf('{',at),d=0,q=false,j=i
 for(;j<s.length;j++){const c=s[j];if(q){if(c==='\\')j++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{')d++;else if(c==='}'&&!--d)break}
 return JSON.parse(s.slice(i,j+1))
}
const box={window:{},console};box.globalThis=box.window;vm.createContext(box);vm.runInContext(read('escalator26.js'),box)
const open=box.window.ANSEsc26?.open||(()=>{})
const {hypot,cos,sin,abs,max,min}=Math
const rings=(q,out=[])=>{ // [x,y] 줄이 나올 때까지 풀기
 if(Array.isArray(q)&&Array.isArray(q[0])&&typeof q[0][0]==='number')out.push(q);else if(Array.isArray(q))for(const v of q)rings(v,out);return out}
const seg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)}
function walls(o,u){
 const S=[],ring=(r,shut=true)=>{for(let i=1;i<r.length;i++)S.push([r[i-1],r[i]]);if(shut&&r.length>2)S.push([r[r.length-1],r[0]])}
 for(const [x,z,a,l] of o?.edges||[]){const X=x-260,Y=18-z,c=cos(a)*l/2,s=sin(a)*l/2;S.push([[X-c,Y-s],[X+c,Y+s]])}
 for(const q of o?.solids||[])for(const r of rings(q))ring(r)
 for(const q of u?.walls||[])if(q.a){if(!q.post)S.push([q.a,q.b])}else for(const r of rings(q))if(max(...[0,1].map(k=>max(...r.map(v=>v[k]))-min(...r.map(v=>v[k]))))>.4)ring(r) // 따로 선 작은 기둥(0.4 m 아래)은 벽으로 안 침
 for(const q of u?.glass||[])for(const r of rings(q))ring(r,false)
 for(const w of [o?.office26?.walls,o?.vip17?.walls,o?.staff14?.walls,o?.deck?.walls])for(const q of w||[])S.push(q.a?[q.a,q.b]:[[q[0],q[1]],[q[2],q[3]]])
 for(const q of u?.pipes||[])if(q.a)S.push([q.a,q.b])
 for(const [,q] of u?.items||[])if(['part','fill','wall','gpart'].includes(q.kind)&&q.poly||q.kind==='gpart'){const b=q.box;ring(q.poly||[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]])}
 return S
}
function doors(o,u){
 const L=[],put=(x,y,tx,ty,w,name)=>L.push({x,y,tx,ty,w,name})
 for(const [x,z,a,w,k,own] of o?.doors||[])if(!(o.deck&&own!=='core')&&!['ev','open','wc'].includes(k))put(x-260,18-z,cos(a),sin(a),w,'붙박이 문('+k+')')
 // 16층은 바·레스토랑 자료(deck)의 문을 실제로 그림
 for(const q of [...u?.doors||[],...u?.openings||[],...(o?.deck?.walls||[]).filter(q=>q.kind==='door')]){
  if(!q.label||/^(ev|open|wc|bridge)$/.test(q.typ||''))continue
  const [a,b]=q.a?.length?[q.a,q.b]:q.o==='v'?[[q.x,q.y-q.w/2],[q.x,q.y+q.w/2]]:[[q.x-q.w/2,q.y],[q.x+q.w/2,q.y]],w=hypot(b[0]-a[0],b[1]-a[1])||1
  put((a[0]+b[0])/2,(a[1]+b[1])/2,(b[0]-a[0])/w,(b[1]-a[1])/w,w,q.label)
 }
 for(const [,q] of u?.items||[])if(q.kind==='wicket')put(q.x,q.y,cos(q.a),sin(q.a),q.w,q.label)
 return L
}
let bad=0;const vague=[]
console.log('층     문   혼자(X)  한쪽만(△)')
const floors=[]
{const s=read('market.js');floors.push(['B1',null,data(s,s.indexOf('{"key":"B1"'))])}
for(let f=1;f<18;f++){const s=read('floor-'+f+'F.js'),o=data(s,s.indexOf('={',s.indexOf('window.sectionFloors12['))+1)
 if(f===16)o.deck=data(s,s.indexOf('({"walls":'))
 floors.push([f+'F',o,f===1?data(s,s.indexOf('const deck={')):o['unit'+f]||o])}
for(const [n,o,u] of floors){
 open(u);const S=walls(o,u),X=[],V=[],L=doors(o,u)
 for(const d of L){
  const side=[-1,1].map(s=>[.05,.12,.2,.3].some(e=>{const p=[d.x+s*d.tx*(d.w/2+e),d.y+s*d.ty*(d.w/2+e)];return S.some(([a,b])=>seg(p,a,b)<.13)}))
  const t=`${d.name.slice(0,46)} (${d.x.toFixed(2)}, ${d.y.toFixed(2)})`
  // 다리 끝 옆문: 방화 기둥 하나 옆이 뚫린 다리 길이고 다른 쪽은 다리 끝 모서리 → 애매(광수 확인 전까지 그대로 둠)
  if(!side[0]&&!side[1])(/다리 .*옆 방화문/.test(d.name)?V:X).push(t);else if(!side[0]||!side[1])V.push(t)
 }
 bad+=X.length;console.log(n.padEnd(5),String(L.length).padStart(4),String(X.length).padStart(7),String(V.length).padStart(9))
 for(const t of X)console.log('   X '+t);if(all)for(const t of V)console.log('   △ '+t)
}
// ── 에스컬 표시
const three=fs.readFileSync(path.join(root,'B5/src/three.js'),'utf8'),plaza=read('plaza.js')
const env={console,Math,Map,Set,performance};env.window=env.globalThis=env.self=env;vm.createContext(env)
vm.runInContext('var module,exports,define;'+three,env)
vm.runInContext(read('glass26.js'),env)
const cut=(a,b)=>plaza.slice(plaza.indexOf(a),plaza.indexOf(b)),pads=[]
env.__pad=(q0,s,len,rows)=>pads.push(rows)
vm.runInContext(cut('function lifts18(','window.Show18=(()=>{'),env)
// 발판 자리 = 쇠판 색(0x6b6d6b) 상자. lane 에 들어가는 step 을 가로채 모음
vm.runInContext(`{const own=lifts18.lane;lifts18.lane=function(step,o){return own((...a)=>{const r=step(...a);if(a[5]===0x6b6d6b)__pads.push(r);return r},o)};globalThis.__pads=[]}`,env)
const run=(name,code)=>{
 const r=vm.runInContext(`(()=>{__pads.length=0;const st=(${code}).way1910;return JSON.stringify({floor:st.floor,pads:__pads.map(p=>({x:p.x,z:p.z,w:p.w,d:p.d,a:p.a}))})})()`,env),{floor,pads}=JSON.parse(r)
 let off=0;for(const q of floor){
  const R=.127;const ok=pads.some(p=>{const c=cos(p.a),s=sin(p.a),dx=q.x-p.x,dz=q.z-p.z,u=dx*c-dz*s,v=dx*s+dz*c;return abs(u)+R<=p.w/2&&abs(v)+R<=p.d/2&&abs(v)<.02})
  if(!ok){off++;if(all)console.log('   X '+q.id+' '+(q.enter?'초록 화살표':'진입 금지')+' ('+(q.x-260).toFixed(2)+', '+(18-q.z).toFixed(2)+')')}
 }
 bad+=off;arrows+=floor.length;console.log(name.padEnd(12),String(floor.length).padStart(4),String(off).padStart(12))
}
let arrows=0
console.log('\n에스컬       표시   발판 밖(X)')
for(const n of ['B5','B4','B3','B2','B1',...Array.from({length:17},(_,i)=>i+1+'F')])run(n,`lifts18(THREE,'${n}',new THREE.Group())`)
{const s=read('commons.js'),i=s.indexOf('function escalator20(zone){'),src=s.slice(i,s.indexOf('const pair=lifts18.runs(',i))
 for(const [zone,name] of [['gate','영화관 지하1'],['main','영화관 1층']])
  run(name,`(()=>{const audit={escalators:[]},layer=()=>{},tally=()=>{};let R;${src.replace('function escalator20(zone){','{const zone='+JSON.stringify(zone)+';')};R=rows}
   return {way1910:lifts18.runs(THREE,'${zone==='gate'?'B1':'1F'}',R,{k:.8824}).stats}})()`)}
console.log(`\n합계: 표시 ${arrows}개, X ${bad}건`)
process.exit(bad?1:0)
