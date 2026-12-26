#!/usr/bin/env node
/* 손 닿는 자리 뽑기: node tools/people_touch.cjs <B1|1F|3F|10F> [--out 폴더] [--per 2]
   게임이 그리는 물건(packs/*.js 를 화면 없이 그대로 돌린 진짜 꼭짓점)에서 물건 하나하나의 가운데·크기를 재고,
   통로에 서서 손끝이 닿는 자리만 남긴다(서는 자리 = 엔진의 걷는 격자, 팔 = lab/people/src/reach.js).
   검사표: 손끝 오차, 몸·벽·매대 겹침, 팔이 선반·다른 물건을 뚫음. 손으로 적는 자리 0. */
const fs=require('fs'),path=require('path'),os=require('os'),vm=require('vm'),{execFileSync}=require('child_process')
const ROOT=path.join(__dirname,'..'),A26=path.join(ROOT,'lab/gpt/a26'),SRC=path.join(ROOT,'lab/people/src')
const {reachKit,gripOf}=require(path.join(SRC,'reach.js')),K=reachKit(),{abs,min,max,sin,cos,hypot,PI,round,floor,atan2}=Math
const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf('--'+k);return i<0?d:args[i+1]},FL=args[0],PER=+opt('per',1),EACH=+opt('each',6)
if(require.main===module&&!/^(B1|1F|3F|10F)$/.test(FL||'')){console.log('쓰기: node tools/people_touch.cjs <B1|1F|3F|10F> [--out 폴더]');process.exit(2)}
const OUT=opt('out','/home/claude/k6/r26/H'),read=f=>fs.readFileSync(path.join(A26,'packs',f+'.js'),'utf8'),r3=v=>round(v*1000)/1000
const T0=Date.now()
// ───────────── 1. 화면 없는 브라우저 흉내
function sandbox(){
 const px=()=>new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:50}):k==='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(4*w*h).fill(200)}):/^create.*Gradient$/.test(String(k))?()=>({addColorStop(){}}):k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,true)})
 const e={console,Math,Map,Set,performance,setTimeout,clearTimeout,queueMicrotask,location:{protocol:'http:',search:''},innerWidth:390,innerHeight:844,devicePixelRatio:2}
 e.window=e.globalThis=e.self=e;e.sectionFloors12=[]
 const deep26=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='then'?undefined:deep26(),apply:()=>deep26()});for(const k of ['cinemaAssets18','R19Art'])e[k]=deep26() // 그림 창고: 자리 계산에는 안 쓰임
 e.fetch=async u=>{const b=fs.readFileSync(path.join(A26,String(u).split('?')[0]));return {ok:true,json:async()=>JSON.parse(b),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}}
 const el=()=>{const c=px();return {getContext:()=>c,width:0,height:0,style:{},addEventListener(){},removeEventListener(){}}};e.document={createElement:el,createElementNS:el,fonts:{load:async()=>{}},addEventListener(){}}
 e.Image=class{constructor(){this.width=this.naturalWidth=640;this.height=this.naturalHeight=180}set src(v){this.s=v;setTimeout(()=>this.onload?.(),0)}get src(){return this.s}async decode(){}}
 e.R={domElement:{addEventListener(){},removeEventListener(){},height:1688,width:780},capabilities:{getMaxAnisotropy:()=>4}}
 vm.createContext(e);vm.runInContext('var module,exports,define;'+fs.readFileSync(path.join(A26,'B5/src/three.js'),'utf8'),e)
 const pz=read('plaza');vm.runInContext(pz.slice(pz.indexOf('function lifts18('),pz.indexOf('window.Show18=(()=>{')),e)
 vm.runInContext(fs.readFileSync(path.join(A26,'src/stair1910.js'),'utf8'),e);(e.Stair1910||={}).rails=()=>{}
 return e
}
function patch(s,list){for(const [a,b] of list){const n=s.split(a).length-1;if(n!==1)throw Error('게임 코드가 바뀜('+n+'군데): '+a.slice(0,70));s=s.replace(a,()=>b)}return s}
// ───────────── 2. 층마다 물건 읽기 → {id,label,room,kind,x,z,a,w,d,h,open,staff,items:[{name,form,P:[x,y,z…]}],box:[막는 상자],tri:[막는 세모]}  (좌표 = 게임 m)
const RAW="raw26:{start,done,address,products,detail,run:f=>{const q=[];globalThis.MARK26=(k,n)=>{const c=out[3]?.V.length||0;if(k===1)q.push({s:c,e:c,n,on:1});else if(q.length&&q.at(-1).on){q.at(-1).e=c;if(k===2)q.at(-1).on=0}};try{f()}finally{globalThis.MARK26=null}return {q,parts:done().parts}}},"
const HOOK=['  if(idx){for(let k of idx)p.I.push(n+k)}else p.I.push(n,n+1,n+2,n,n+2,n+3)','  if(idx){for(let k of idx)p.I.push(n+k)}else p.I.push(n,n+1,n+2,n,n+2,n+3)\n  if(ch===3)globalThis.MARK26?.(0)']
const pts=(V,s,e)=>{const P=[];for(let i=s;i<e;i+=9)P.push(260+V[i],V[i+1],18+V[i+2]);return P}
function solids(parts){// 집기 자체의 세모(유리는 따로 표시, 그림자는 뺌)
 const tri=[];for(const p of parts)if(p)for(let i=0;i<p.I.length;i+=3){const v=[0,1,2].map(k=>p.I[i+k]*9),m=p.V[v[0]+8];if(m===-1)continue
  tri.push({g:m===-2,p:v.map(k=>[260+p.V[k],p.V[k+1],18+p.V[k+2]])})}
 return tri
}
const planBox=v=>{const [x,y,X,Y,w,d]=v.basis;return {x:260+x,z:18-y,a:atan2(X,-Y),w,d}}
async function market(){
 const e=sandbox(),s=patch(read('market'),[
  HOOK,['const api={market26,','const api={'+RAW+'market26,'],
  ['     const idx=i+k*n*m+l*n,ri=','     ITEM26={row:l,layer:k};const idx=i+k*n*m+l*n,ri='],
  ['    const generic=(x,dep,cy,D,L,tilt)=>{\n     put(fine,2,x,dep,cy,D,D,L,c,5,sc,0,tilt,o);\n     row.exposed++\n    };','    const generic=(x,dep,cy,D,L,tilt)=>{\n     ITEM26={row:0,layer:0,lie:tilt};put(fine,2,x,dep,cy,D,D,L,c,5,sc,0,tilt,o);\n     ITEM26=null;row.exposed++\n    };'],
  ['   for(const a of [fine,extras,deco,deck])pack(a);row.far=row.skin=null;\n   row.near=heightCost(row)\n  }\n  function heightCost','   ITEM26=null;for(const a of [fine,extras,deco,deck])pack(a);row.far=row.skin=null;\n   row.near=heightCost(row)\n  }\n  function heightCost'],
  ['   const v=out.parts[g]??=[],seed=product?.key??rack.key;','   const v=out.parts[g]??=[],seed=product?.key??rack.key;PUT26.push([rack,out,g,ITEM26,v.length]);'],
  ['  const blank=[0,0,0,0];','  const blank=[0,0,0,0],PUT26=globalThis.PUT26=[];let ITEM26=null;'],
  ['    const v=a.parts[j];if(!v)continue;\n    const n=v.length/28,','    const v=a.parts[j];if(!v)continue;(a.src26??=[])[j]=v;\n    const n=v.length/28,'],
  ['  return {panels,ids,racks,','  return {geos26:geos,panels,ids,racks,'],
  ["      let y=Y+(mult===1?0:(.5-row/(mult-1))*d*(fruit?.515:front?.318:.361))","      globalThis.MARK26?.(1,v);let y=Y+(mult===1?0:(.5-row/(mult-1))*d*(fruit?.515:front?.318:.361))"],
 ])
 vm.runInContext(s,e,{filename:'market'})
 const parent=new e.THREE.Group(),pit=new e.THREE.Mesh(new e.THREE.PlaneGeometry());pit.name='dept_pit'
 const U=await e.ANSMarket21(e.THREE,parent,null),M=U.market26,D=U.data,F=[]
 // 진열대 339개: 낱개마다 그리는 행(28칸) → 셰이더와 같은 식으로 진짜 꼭짓점
 const shape=M.geos26.map(g=>g.attributes.position.array),byRack=new Map()
 for(const [r,o,g,it,at] of e.PUT26){if(!byRack.has(r))byRack.set(r,{items:new Map(),rest:[]});const q=byRack.get(r),v=o.src26?.[g];if(!v)continue
  const w=v.slice(at,at+28),tag=floor(w[15]+.01);if(tag===18)continue
  if(it){if(!q.items.has(it))q.items.set(it,[]);q.items.get(it).push([g,w])}else if(o!==r.distant&&!r.zones.some(z=>z.far===o||z.skin===o))q.rest.push([g,w,tag])}
 function verts(g,w,P){const S=shape[g],[x,y,z,off]=w,W=w[4],H=w[5],L=w[6],neck=w[7],s=w[8],c=w[9],sp=w[10],cp=w[11],bottle=g===2||g===17||g===18,spin=!!M.geos26[g].attributes.lap
  for(let i=0;i<S.length;i+=3)for(const m of spin?[1,-1]:[1]){let a=S[i]*m,b=S[i+1],d=S[i+2]*m;if(bottle){const u=b+.5;if(u>.655){a*=neck;d*=neck}if(u>.37&&u<.86)b+=off}
   a*=W;b*=H;d*=L;const Y=cp*b-sp*d,Z=sp*b+cp*d;P.push(260+x+c*a+s*Z,y+Y,18+z-s*a+c*Z)}return P}
 const obj=new Map(D.objs.map(v=>[v.id,v]))
 for(const r of M.racks){const q=byRack.get(r),v=obj.get(r.num);if(!q||!v)continue
  const f={id:r.num,label:v.label,room:v.room,kind:r.mode,x:260+r.cx,z:18+r.cz,a:r.a,w:r.W,d:r.D,h:r.H,open:r.open||/낮은 진열대|와인 섬/.test(r.mode),staff:r.mode==='팝업 판매대',items:[],box:[],tri:[]}
  for(const [it,L] of q.items){const main=L[0],P=[];for(const [g,w] of L)verts(g,w,P);f.items.push({P,parts:L.length,row:it.row,at:[main[1][0],main[1][1],main[1][2]],key:main[1][27]})}
  // 물건 이름: 행의 그림 자리(uv)로 찾음
  const uv=new Map(r.skus.map(o=>[o.uv.map(v=>v.toFixed(5)).join(),o]));let k=0;for(const [,L] of q.items){const o=uv.get(L[0][1].slice(20,24).map(v=>v.toFixed(5)).join())||L.map(l=>uv.get(l[1].slice(20,24).map(v=>v.toFixed(5)).join())).find(Boolean),i=f.items[k++];i.name=o?.name||'';i.form=(o?.form||'')+' '+(o?.wine?'와인':o?.cls||'')}
  for(const [g,w,tag] of q.rest)f.box.push({c:[260+w[0],w[1],18+w[2]],s:[w[4],w[5],w[6]],a:atan2(w[8],w[9]),p:atan2(w[10],w[11]),g:tag===16})
  F.push(f)}
 for(const v of D.objs)if(v['상품']&&!M.ids.has(v.id))F.push(unitFixture(U,v))
 return F
}
function unitFixture(U,v,run){
 const R=U.raw26,f={id:v.id,label:v.label,room:v.room,kind:v.kind,...planBox(v),h:v.h,open:/^(island|isle|low|table|nest)$/.test(v.kind),staff:/^(count|demo|case)$/.test(v.kind)&&!/팝업존|진열대/.test(v.label),items:[],box:[],tri:[]}
 R.start(3,3);const {q,parts}=R.run(run||(()=>R.products(v))),V=parts[3]?.V
 for(const m of q)if(m.e>m.s)f.items.push({P:pts(V,m.s,m.e),parts:(m.e-m.s)/9,name:m.n?.['이름']||m.n?.name||'',form:(m.n?.['갈래']||m.n?.kind||'')+' '+(m.n?.['모양']||m.n?.style||'')})
 try{R.start(1,3);f.tri=solids(R.run(()=>R.detail(v)).parts)}catch(e){f.miss=e.message}
 return f
}
async function first(){// 1층: 화장품·주얼리 매대(shops23: 낱개마다 조각) + 나머지
 const e=sandbox(),s=patch(read('floor-1F'),[HOOK,['async function fitOut(T,D,','globalThis.FIT26=fitOut;async function fitOut(T,D,'],['const deck={','const deck=globalThis.DECK26={'],
  ['const api={shelves23:shops23,','const api={lot26:(v,b,r)=>{address(v);drawLot23(b,r,3)},'+RAW+'shelves23:shops23,'],
  ["   const first=out[3]?.V.length||0\n   sculpt23(b,r,p,l)","   const first=out[3]?.V.length||0;globalThis.MARK26?.(1,r)\n   sculpt23(b,r,p,l)"],
  ["   // END_ARTICLE","   globalThis.MARK26?.(2)\n   // END_ARTICLE"],
  ["     let W=min(unit*(.9+r*.34),sub*.783/col)*(narrow?.72:1),B=","     globalThis.MARK26?.(1,v);let W=min(unit*(.9+r*.34),sub*.783/col)*(narrow?.72:1),B="]])
 vm.runInContext(s,e,{filename:'floor-1F'})
 const U=await e.FIT26(e.THREE,e.DECK26,new e.THREE.Group(),{},{}),F=[]
 for(const v of U.data.objs){if(!v['상품'])continue;const b=U.shelves23.get(v.id)
  F.push(b?unitFixture(U,v,()=>{for(const r of b.lots)if(r.g!=='장식'&&r.g!=='연'&&r.g!=='장면'&&r.g!=='한')U.lot26(v,b,r)}):unitFixture(U,v))}
 return F
}
async function third(){throw Error('3층은 아직')}
async function tenth(){throw Error('10층은 아직')}
// ───────────── 3. 사람 층 자료(걷는 격자): 다른 사람이 쓰는 floors/*.json 은 안 건드리고, 없으면 임시 폴더에서 뽑음
function people(){
 let f=path.join(ROOT,'lab/people/floors',FL+'.json')
 if(!fs.existsSync(f)){
  const t=fs.mkdtempSync(path.join(os.tmpdir(),'touch_'));fs.mkdirSync(path.join(t,'tools'));fs.mkdirSync(path.join(t,'lab/people/floors'),{recursive:true});fs.mkdirSync(path.join(t,'lab/gpt'),{recursive:true})
  for(const n of fs.readdirSync(path.join(ROOT,'tools')))if(!/^people_/.test(n))fs.symlinkSync(path.join(ROOT,'tools',n),path.join(t,'tools',n));fs.copyFileSync(path.join(ROOT,'tools/people_floor.cjs'),path.join(t,'tools/people_floor.cjs'))
  fs.symlinkSync(A26,path.join(t,'lab/gpt/a26'));fs.symlinkSync(SRC,path.join(t,'lab/people/src'));fs.symlinkSync(path.join(ROOT,'lab/people/data'),path.join(t,'lab/people/data'))
  try{execFileSync('node',['--preserve-symlinks',path.join(t,'tools/people_floor.cjs'),FL,'4','--minutes','0.02','--seeds','1'],{stdio:'pipe'})}catch(e){if(!fs.existsSync(path.join(t,'lab/people/floors',FL+'.json')))throw Error('층 자리 자료 실패: '+(e.stderr||e.message).toString().slice(0,400))}
  f=path.join(t,'lab/people/floors',FL+'.json')
 }
 const d=JSON.parse(fs.readFileSync(f)),js=['body','attention','rig','shader','render','nav','motion','sim','people'].map(n=>fs.readFileSync(path.join(SRC,n+'.js'),'utf8')).join('\n')
 return {d,nav:new Function(js+'\nreturn buildNav')()(d.D,FL)}
}
// ───────────── 4. 물건 종류
function sort(n,form,room=''){const t=n+' '+form,food=FL==='B1'
 if(!food&&/화장품|팝업/.test(room)&&!/가방|파우치|백$|스카프|책/.test(n))return '화장품'
 return /와인|병$|병 |유리병|오일|식초|간장|주스|생수|탄산|텀블러/.test(t)&&!/상자|병따개/.test(n)?'병':/캔/.test(t)?'캔':/향수|립스틱|크림|세럼|토너|쿠션|마스카라|파우더|로션|에센스/.test(n)&&!food?'화장품':
  /구두|운동화|신발|부츠|로퍼|샌들|힐|펌프스|슬리퍼|스니커즈/.test(n)?'신발':/가방|백$|백 |토트|클러치|지갑|배낭|버킷|파우치|케이스/.test(n)&&!food?'가방':/셔츠|재킷|코트|원피스|니트|블라우스|스커트|바지|드레스|카디건|스카프|가운|숄|타이|장갑|모자/.test(n)&&!food?'옷':
  /책|소설|에세이|잡지|노트|수첩/.test(n)&&!food?'책':/반지|목걸이|귀걸이|팔찌|시계|브로치|펜던트|커프스|벨트|선글라스/.test(n)&&!food?'장신구':/단지|항아리|꿀/.test(t)?'단지':!food?'기타':
  /봉|걸이|자루|망 /.test(form)?'봉지':/접|판|덩|상 /.test(form)?'팩':/낱|큰낱|단|잎|긴|송|채소/.test(form)?'과일·채소':/통|컵|그 /.test(form)?'통':/갑|상자|팩|묶/.test(t)?'상자':'기타'}
module.exports={sandbox,patch,sort,read}
// ───────────── 5. 서는 자리 찾기와 검사
const CLASS=['쪼그림','숙임','편함','높이 뻗음'],klass=y=>y<.55?0:y<.85?1:y<1.45?2:y<=1.85?3:-1
const STEP=[[.5,.42,.58],[.48,.4,.56,.33],[.47,.4,.54,.33],[.42,.36,.48,.31]]
function segBox(p,q,lo,hi){let a=0,b=1;for(let k=0;k<3;k++){const d=q[k]-p[k];if(abs(d)<1e-9){if(p[k]<lo[k]||p[k]>hi[k])return false;continue}let s=(lo[k]-p[k])/d,e=(hi[k]-p[k])/d;if(s>e)[s,e]=[e,s];a=max(a,s);b=min(b,e);if(a>b)return false}return true}
function segTri(p,q,[a,b,c]){const d=K.sub(q,p),e=K.sub(b,a),f=K.sub(c,a),h=[d[1]*f[2]-d[2]*f[1],d[2]*f[0]-d[0]*f[2],d[0]*f[1]-d[1]*f[0]],D=e[0]*h[0]+e[1]*h[1]+e[2]*h[2];if(abs(D)<1e-12)return false
 const s=K.sub(p,a),u=(s[0]*h[0]+s[1]*h[1]+s[2]*h[2])/D;if(u<0||u>1)return false;const g=[s[1]*e[2]-s[2]*e[1],s[2]*e[0]-s[0]*e[2],s[0]*e[1]-s[1]*e[0]],v=(d[0]*g[0]+d[1]*g[1]+d[2]*g[2])/D;if(v<0||u+v>1)return false;const t=(f[0]*g[0]+f[1]*g[1]+f[2]*g[2])/D;return t>=0&&t<=1}
function measure(f){// 물건을 가구 틀(u 오른쪽·y 위·v 앞)로 옮겨 가운데와 크기를 잼
 const c=cos(f.a),s=sin(f.a);f.L=p=>{const x=p[0]-f.x,z=p[2]-f.z;return [c*x-s*z,p[1],s*x+c*z]};f.W=p=>[f.x+c*p[0]+s*p[2],p[1],f.z-s*p[0]+c*p[2]]
 for(const i of f.items){let lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];for(let k=0;k<i.P.length;k+=3){const q=f.L([i.P[k],i.P[k+1],i.P[k+2]]);for(let n=0;n<3;n++){lo[n]=min(lo[n],q[n]);hi[n]=max(hi[n],q[n])}}
  i.lo=lo;i.hi=hi;i.c=lo.map((v,n)=>(v+hi[n])/2);i.s=lo.map((v,n)=>hi[n]-v);delete i.P}
 f.items=f.items.filter(i=>i.s.every(v=>v>.004&&v<1.6))
 for(const b of f.box){const C=f.L(b.c),t=b.a-f.a,p=b.p,W=b.s[0],H=b.s[1],D=b.s[2],h=abs(cos(p))*H+abs(sin(p))*D,d=abs(sin(p))*H+abs(cos(p))*D,w=abs(cos(t))*W+abs(sin(t))*d,e=abs(sin(t))*W+abs(cos(t))*d;b.lo=[C[0]-w/2,C[1]-h/2,C[2]-e/2];b.hi=[C[0]+w/2,C[1]+h/2,C[2]+e/2]}
 for(const t of f.tri)t.q=t.p.map(f.L)
}
// 선 p→q(가구 틀)가 무엇에 막히나: 0 안 막힘, 1 유리만, 2 막힘
function block(f,p,q,skip,shrink=.008){let g=0
 for(const b of f.box)if(segBox(p,q,b.lo.map(v=>v+.002),b.hi.map(v=>v-.002))){if(!b.g)return 2;g=1}
 for(const t of f.tri)if(segTri(p,q,t.q)){if(!t.g)return 2;g=1}
 for(const i of f.items)if(i!==skip&&segBox(p,q,i.lo.map(v=>v+shrink),i.hi.map(v=>v-shrink)))return 2
 return g}
function spots(F,{d,nav}){
 const G=d.ground||0,out=[],why={},no=(k,f)=>{(why[k]||=new Map()).set(f.id,(why[k].get(f.id)||0)+1)},busy=d.F.counters.flatMap(c=>[...(c.queue||[]),c.pickup,c.staff].filter(Boolean))
 let tried=0
 for(const f of F){measure(f);f.n=0;if(f.staff){no('직원이 건네는 자리',f);continue}if(!f.items.length){no('낱개 물건이 없음',f);continue}
  const tall=max(...f.items.map(i=>i.hi[1])),used=new Map()
  for(const da of f.open?[0,PI,PI/2,-PI/2]:[0]){
   const side=abs(sin(da))>.5,half=side?f.w/2:f.d/2,len=side?f.d:f.w,ct=round(cos(da)),st=round(sin(da)) // 앞 방향 = (st,ct)
   const uv=p=>[ct*p[0]-st*p[2],p[1],st*p[0]+ct*p[2]],iv=p=>[ct*p[0]+st*p[2],p[1],ct*p[2]-st*p[0]]
   const L=f.items.map(i=>{const c=uv(i.c);return {i,u:c[0],y:i.c[1]-G,v:c[2],w:side?i.s[2]:i.s[0],d:side?i.s[0]:i.s[2],h:i.s[1]}}).filter(q=>half-q.v<.56).sort((a,b)=>(b.v+b.d/2)-(a.v+a.d/2))
   for(const q of L){
    const y=q.y,k=klass(y);if(k<0){no('너무 높음',f);continue}
    const key=[da,floor((q.u+len/2)/.5),k].join(),n=used.get(key)||{ok:0,tr:0,names:new Set()};used.set(key,n)
    if(n.ok>=PER||n.tr>=7||n.names.has(q.i.name)&&n.ok&&n.tr<5)continue
    n.tr++;tried++
    // 물건에서 통로까지 곧게 꺼낼 길
    const exit=half+.04,hw=min(.03,q.w*.3),hh=min(.03,q.h*.3);let g=0
    for(const [a,b] of [[0,0],[hw,0],[-hw,0],[0,hh],[0,-hh]])g=max(g,block(f,iv([q.u+a,q.i.c[1]+b,q.v+q.d/2+.004]),iv([q.u+a,q.i.c[1]+b,exit]),q.i))
    if(g){no(g===1?'유리에 막힘':'다른 물건·선반에 가림',f);continue}
    let best=null
    for(const off of STEP[k]){for(const xl of [-.13,-.04,-.24,.12,.22,-.34]){
     const ra=f.a+da+PI,at=iv([q.u+xl,0,half+off]),S=f.W(at) // 사람 왼쪽(+x) = 가구 틀의 −u
     // 가구를 볼 때 사람 기준 x: 물건 = 서는 자리에서 xl 만큼
     if(!nav.free(S[0],S[2],.27)||nav.nearest(S[0],S[2],1.25,-1)<0)continue
     if(busy.some(b=>hypot(b[0]-S[0],b[1]-S[2])<.62))continue
     const c=f.W(q.i.c),loc=K.toLocal([c[0],c[1]-G,c[2]],S[0],S[2],ra),hand=loc[0]>.07?1:-1,grip=gripOf([q.w,q.h,q.d],hand),tip=K.add(loc,grip.off)
     const r=K.solve({tip,hand,front:off,top:(f.open?tall:max(f.h,tall))-G})
     if(!r.ok)continue
     const w=p=>f.L((p=>[p[0],p[1]+G,p[2]])(K.toWorld(p,S[0],S[2],ra))),tp=w(r.tip),wr=w(r.wrist),el=w(r.elbow)
     if(block(f,K.mix(wr,tp,.86),wr,q.i,.012)===2||block(f,wr,el,q.i,.012)===2){best||='arm';continue}
     const p=K.pose(r,r.side,r.tip,r.dir),err=K.len(K.sub(p.tip,tip))
     const score=r.cost+abs(xl+.13)*.8+max(0,half-q.v+q.d/2-.3)*3;if(!best?.r||score<best.score)best={r,S,ra,hand,grip,err,off,score,c,out:half-q.v+q.d/2}
     break
    }if(best?.r&&best.score<.55)break}
    if(!best?.r){no(best==='arm'?'팔이 선반에 걸림':'설 자리·팔 길이 모자람',f);continue}
    n.ok++;n.names.add(q.i.name);f.n++
    out.push({f,i:q.i,k,...best,w:q.w,h:q.h,d:q.d,y,yaw:f.a+da})
   }
  }}
 return {out,why,tried}
}
// ───────────── 6. 실행
async function main(){
 const F=await ({B1:market,'1F':first,'3F':third,'10F':tenth}[FL])(),P=people(),t1=Date.now(),{out,why,tried}=spots(F,P)
 const names=[...new Set(out.map(o=>o.i.name))],sorts=[...new Set(out.map(o=>sort(o.i.name,o.i.form,o.f.room)))],rooms=[...new Set(out.map(o=>o.f.room))]
 const total=F.reduce((n,f)=>n+f.items.length,0),hit=F.filter(f=>f.n),pick=F.filter(f=>!f.staff)
 // 검사: 다른 계산으로 다시 잼
 const chk={손끝:0,겹침:0,길:0,범위:0};for(const o of out){chk.손끝=max(chk.손끝,o.err);if(!P.nav.free(o.S[0],o.S[2],.27)||P.d.D.items.some(q=>q[0]!=='wall'&&q[0]!=='door'&&near(q,o.S)<.2))chk.겹침++;if(P.nav.nearest(o.S[0],o.S[2],1.25,-1)<0)chk.길++;if(o.r.far>.5281||o.r.bend>.961||o.r.knee>2.361)chk.범위++}
 const by=(g,l)=>{const m={};for(const o of l)m[g(o)]=(m[g(o)]||0)+1;return Object.entries(m).sort((a,b)=>b[1]-a[1]).map(v=>v.join(' ')).join(' · ')}
 const rows=[`[${FL}] 물건 낱개 ${total}개(가구 ${F.length}) → 손 닿는 자리 ${out.length}곳, 가구 ${hit.length}/${pick.length} (직원이 건네는 가구 ${F.length-pick.length} 뺌)`,
  `  높이: ${by(o=>CLASS[o.k],out)}`,`  종류: ${by(o=>sort(o.i.name,o.i.form,o.f.room),out)}`,`  손: 오른손 ${out.filter(o=>o.hand<0).length} 왼손 ${out.filter(o=>o.hand>0).length} · 두 손 ${out.filter(o=>o.grip.two).length}`,
  `  검사: 손끝 오차 최대 ${(chk.손끝*1000).toFixed(3)} mm · 벽·매대 겹침 ${chk.겹침} · 길 안 닿음 ${chk.길} · 관절 한계 넘음 ${chk.범위} · 몸 굽힘 최대 ${(max(...out.map(o=>o.r.pitch))*57.3).toFixed(0)}도 · 무릎 ${(max(...out.map(o=>o.r.knee))*57.3).toFixed(0)}도`,
  `  시도 ${tried} · 뺀 까닭: ${Object.entries(why).map(([k,m])=>k+' '+[...m.values()].reduce((a,b)=>a+b,0)).join(' · ')}`,`  물건 읽기 ${t1-T0} ms · 자리 찾기 ${Date.now()-t1} ms`]
 const bare=pick.filter(f=>!f.n);const pickWhy=f=>Object.entries(why).map(([k,m])=>[k,m.get(f.id)||0]).sort((a,b)=>b[1]-a[1])[0][0];if(bare.length)rows.push('  자리 0인 가구 '+bare.length+': '+by(f=>f.label.replace(/ [\d.]+×.*/,'')+'('+pickWhy(f)+')',bare).slice(0,900))
 console.log(rows.join('\n'))
 const cut=F.flatMap(f=>{const g=[2,1,3,0].map(k=>out.filter(o=>o.f===f&&o.k===k&&o.out<.38).sort((a,b)=>a.score-b.score)),l=[];while(l.length<EACH&&g.some(q=>q.length))for(const q of g)if(q.length&&l.length<EACH)l.push(q.shift());return l})
 const data={v:1,floor:FL,ground:P.d.ground||0,rooms,names,sorts,
  // [서는 x,z, 보는 방향, 물건 x,y,z, 폭·높이·깊이, 물건 방향, 높이종류 0~3, 종류, 이름, 가게, 가구 id, 손(1 왼 -1 오른), 꺼내는 거리, 앞면까지, 윗면 높이]
  spots:cut.map(o=>[r3(o.S[0]),r3(o.S[2]),r3(atan2(sin(o.ra),cos(o.ra))),...o.c.map(r3),r3(o.w),r3(o.h),r3(o.d),r3(atan2(sin(o.yaw),cos(o.yaw))),o.k,sorts.indexOf(sort(o.i.name,o.i.form,o.f.room)),names.indexOf(o.i.name),rooms.indexOf(o.f.room),o.f.id,o.hand,r3(o.out),r3(o.off),r3(o.f.open?max(...o.f.items.map(i=>i.hi[1])):o.f.h)])}
 fs.mkdirSync(OUT,{recursive:true});const file=path.join(OUT,'touch-'+FL+'.json');fs.writeFileSync(file,JSON.stringify(data));console.log('  게임에 넣을 것 '+cut.length+'곳(가구마다 '+EACH+'개까지) → '+file+' '+(fs.statSync(file).size/1024).toFixed(0)+' KB')
 if(opt('dump'))fs.writeFileSync(opt('dump'),JSON.stringify({F:F.map(f=>({id:f.id,x:f.x,z:f.z,a:f.a,w:f.w,d:f.d,h:f.h,label:f.label,n:f.n,open:f.open,items:f.items.map(i=>[i.name,i.c.map(r3),i.s.map(r3)])})),spots:cut.map(o=>({f:o.f.id,S:o.S,ra:o.ra,k:o.k,c:o.c,s:[o.w,o.h,o.d],n:o.i.name,parts:o.i.parts,off:o.off,j:['socket','elbow','wrist','tip'].map(k=>o.r[k]),hip:K.hipAt(o.r),knee:K.kneeAt(o.r).p,head:K.head(o.r),pose:[o.r.drop,o.r.pitch,o.r.yaw]}))}))
 const bad=chk.손끝>.01||chk.겹침||chk.길||chk.범위;console.log(bad?'불합격':'합격');process.exitCode=bad?1:0
}
const near=(q,S)=>{const a=S[0]-q[1],b=S[2]-q[2],c=cos(q[5]),s=sin(q[5]);return hypot(max(0,abs(c*a-s*b)-q[3]/2),max(0,abs(s*a+c*b)-q[4]/2))}
if(require.main===module)main().catch(e=>{console.error(e.stack.slice(0,900));process.exit(1)})
