#!/usr/bin/env node
/* 손 닿는 자리 뽑기: node tools/people_touch.cjs <all|B1|1F|2F|3F|4F|5F|6F|10F> [--out 폴더] [--per 2]
   게임이 그리는 물건(packs/*.js 를 화면 없이 그대로 돌린 진짜 꼭짓점)에서 물건 하나하나의 가운데·크기를 재고,
   통로에 서서 손끝이 닿는 자리만 남긴다(서는 자리 = 엔진의 걷는 격자, 팔 = lab/people/src/reach.js).
   검사표: 손끝 오차, 몸·벽·매대 겹침, 팔이 선반·다른 물건을 뚫음. 손으로 적는 자리 0. */
const fs=require('fs'),path=require('path'),os=require('os'),vm=require('vm'),{execFileSync}=require('child_process')
const ROOT=path.join(__dirname,'..'),A26=path.join(ROOT,'lab/gpt/a26'),SRC=path.join(ROOT,'lab/people/src')
const {reachKit,gripOf}=require(path.join(SRC,'reach.js')),K=reachKit(),{abs,min,max,sin,cos,hypot,PI,round,floor,atan2}=Math
const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf('--'+k);return i<0?d:args[i+1]},FL=args[0],PER=+opt('per',1),EACH=+opt('each',6)
if(require.main===module&&!/^(all|B1|1F|2F|3F|4F|5F|6F|10F)$/.test(FL||'')){console.log('쓰기: node tools/people_touch.cjs <all|B1|1F|2F|3F|4F|5F|6F|10F> [--out 폴더]');process.exit(2)}
const OUT=opt('out','/home/claude/k6/r26/H'),read=f=>fs.readFileSync(path.join(A26,'packs',f+'.js'),'utf8'),r3=v=>round(v*1000)/1000
const shop26=F=>read('shops26').replace(/const DATA=.*/,m=>{const w={};new Function('window',read('shops26'))(w);return JSON.stringify(w.Shops26.data[F])})/* 다른 층 진열이 바뀌어도 이 층 표시는 그대로 */
const T0=Date.now()
// ───────────── 1. 화면 없는 브라우저 흉내
function sandbox(){
 const px=()=>new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:50}):k==='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(4*w*h).fill(200)}):/^create.*Gradient$/.test(String(k))?()=>({addColorStop(){}}):k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,true)})
 const e={console,Math,Map,Set,performance,setTimeout,clearTimeout,queueMicrotask,location:{protocol:'http:',search:''},innerWidth:390,innerHeight:844,devicePixelRatio:2}
 e.window=e.globalThis=e.self=e;e.sectionFloors12=[]
 const deep26=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='then'?undefined:deep26(),apply:()=>deep26()});for(const k of ['cinemaAssets18','R19Art'])e[k]=deep26() // 그림 창고: 자리 계산에는 안 쓰임
 e.fetch=async u=>{const b=fs.readFileSync(path.join(A26,String(u).split('?')[0]));return {ok:true,json:async()=>JSON.parse(b),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}}
 const el=()=>{const c=px();return {getContext:()=>c,width:0,height:0,style:{},addEventListener(){},removeEventListener(){},remove(){}}};e.document={head:{append(){},appendChild(){},querySelector(){return null}},body:{append(){}},querySelector(){return null},createElement:el,createElementNS:el,fonts:{load:async()=>{}},addEventListener(){}}
 e.Image=class{constructor(){this.width=this.naturalWidth=640;this.height=this.naturalHeight=180}set src(v){this.s=v;setTimeout(()=>this.onload?.(),0)}get src(){return this.s}async decode(){}}
 e.R={domElement:{addEventListener(){},removeEventListener(){},height:1688,width:780},capabilities:{getMaxAnisotropy:()=>4}}
 e.URLSearchParams=URLSearchParams;vm.createContext(e);vm.runInContext('var module,exports,define;'+fs.readFileSync(path.join(A26,'B5/src/three.js'),'utf8'),e)
 const pz=read('plaza');vm.runInContext(read('glass26'),e);vm.runInContext(pz.slice(pz.indexOf('function lifts18('),pz.indexOf('window.Show18=(()=>{')),e)
 vm.runInContext(fs.readFileSync(path.join(A26,'src/stair1910.js'),'utf8'),e);(e.Stair1910||={}).rails=()=>{}
 return e
}
function patch(s,list){for(const [a,b] of list){const n=s.split(a).length-1;if(n!==1)throw Error('게임 코드가 바뀜('+n+'군데): '+a.slice(0,70));s=s.replace(a,()=>b)}return s}
// ───────────── 2. 층마다 물건 읽기 → {id,label,room,kind,x,z,a,w,d,h,open,staff,items:[{name,form,P:[x,y,z…]}],box:[막는 상자],tri:[막는 세모]}  (좌표 = 게임 m)
const RAW="raw26:{start,done,address,products,detail,run:f=>{const q=[];globalThis.MARK26=(k,n)=>{const c=out[3]?.V.length||0;if(k===1)q.push({s:c,e:c,n,on:1});else if(q.length&&q.at(-1).on){q.at(-1).e=c;if(k===2)q.at(-1).on=0}};try{f()}finally{globalThis.MARK26=null}return {q,parts:done().parts}},boxes:f=>{const l=globalThis.BOX26=[];try{f()}finally{globalThis.BOX26=null}return l}},"
const HOOK=['  if(idx){for(let k of idx)p.I.push(n+k)}else p.I.push(n,n+1,n+2,n,n+2,n+3)','  if(idx){for(let k of idx)p.I.push(n+k)}else p.I.push(n,n+1,n+2,n,n+2,n+3)\n  if(ch===3)globalThis.MARK26?.(0)']
const BOX=[' function box(x,y,z,w,d,h,c,m=0,noTop=false){',' function box(x,y,z,w,d,h,c,m=0,noTop=false){globalThis.BOX26?.push([x,z,y,w,h,d]);']
const pts=(V,s,e)=>{const P=[];for(let i=s;i<e;i+=9)P.push(260+V[i],V[i+1],18+V[i+2]);return P}
function solids(parts){// 집기 자체의 세모(유리는 따로 표시, 그림자는 뺌)
 const tri=[];for(const p of parts)if(p)for(let i=0;i<p.I.length;i+=3){const v=[0,1,2].map(k=>p.I[i+k]*9),m=p.V[v[0]+8];if(m===-1)continue
  tri.push({g:m===-2,p:v.map(k=>[260+p.V[k],p.V[k+1],18+p.V[k+2]])})}
 return tri
}
const planBox=v=>{const [x,y,X,Y,w,d]=v.basis;return {x:260+x,z:18-y,a:atan2(X,-Y),w,d}}
async function market(){
 const e=sandbox(),s=patch(read('market'),[
  HOOK,BOX,['market26,food26,foods26,menus26b,',RAW+'market26,food26,foods26,menus26b,'],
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
 for(const v of D.objs)if(v.food26)F.push(food26(v));else if(v['상품']&&!M.ids.has(v.id))F.push(unitFixture(U,v))
 return F
}
// 마트 식품 설비(packs/market-food.js): 칸마다 상품 하나, 몸통 세모는 묶음에서 풀어 씀. 여닫는 문·뚜껑은 앞을 막은 유리로 보고 문 줄을 따로 만듦
let mf=null
function food26(v){
 if(!mf){const c={};vm.createContext(c);vm.runInContext(read('market-food'),c);const D=mf=c.MarketFood26.data,u=require('zlib').inflateSync(Buffer.from(D.bin,'base64')),{nv,ni}=D,p=[0,1,2].map(k=>{const o=k*2*nv,A=new Int16Array(nv);let n=0;for(let i=0;i<nv;i++){n=n+(u[o+i]|u[o+nv+i]<<8)&65535;A[i]=n}return A}),I=new Uint32Array(ni),o=(5*2+6)*nv;let n=0;for(let i=0;i<ni;i++){const z=u[o+i]|u[o+i+ni]<<8|u[o+i+2*ni]<<16;n+=(z>>>1)^-(z&1);I[i]=n}
  D.tris=id=>D.items[id].l[0].flatMap(([s,m,g])=>Array.from({length:m},(_,t)=>({g:!!g,p:[0,1,2].map(j=>p.map(A=>A[I[(s+t)*3+j]]/32767*D.range))})))}
 const D=mf,U=D.units[v.food26],G=.022,f={id:v.id,label:v.label,room:v.room,kind:v.kind,...planBox(v),w:U.w,d:U.d,h:U.h,open:false,staff:!!v.serve26,items:[],box:[],tri:[],food:U},c=cos(f.a),s=sin(f.a),W=([x,y,z])=>[f.x+c*x+s*z,y+G,f.z-s*x+c*z]
 f.tri=D.tris('u_'+v.food26).map(t=>({g:t.g,p:t.p.map(W)}))
 U.slots.forEach((q,i)=>{const [x,y,z,yaw,,key,k,w,h,d]=q,P=[],cy=cos(yaw),sy=sin(yaw);for(const a of [-.5,.5])for(const b of [0,1])for(const e of [-.5,.5]){const X=a*w,Z=e*d;P.push(...W([x+X*cy+Z*sy,y+b*h,z-X*sy+Z*cy]))}
  f.items.push({P,parts:1,name:D.items['p_'+key+'_0'].n||key,form:'',slot:i,yaw})})
 for(const q of U.doors)if(q.type==='hinge')f.box.push({c:W([q.pivot[0]/2,U.h/2,U.d/2-.02]),s:[U.w/2-.03,U.h-.3,.02],a:f.a,p:0,g:true})
 // 평대 냉동고: 깊은 통이라 옆에서 뚜껑을 밀고 위에서 꺼냄. 뚜껑 [앞 +1/뒤 -1, 손잡이 높이, 손잡이 앞뒤, 밀려 가는 거리]
 if(U.doors[0]?.type==='slide'){f.open=f.deep=true;f.lids=U.doors.map(q=>{const s=q.pivot[2]>0?1:-1;return [s,q.pivot[1]+.017+G,q.pivot[2]+s*.224,q.range[0]||q.range[1]]})}
 if(U.doors[0]?.type==='hinge'){f.hx=abs(U.doors[0].pivot[0]);f.hz=U.doors[0].pivot[2];f.floor=G;f.bars=U.doors.map(q=>[q.pivot[0]+(q.pivot[0]<0?1:-1)*.534,q.pivot[1]+.55,q.pivot[2]+.064,.02,.485,.012])}
 return f
}
function unitFixture(U,v,run){
 const R=U.raw26,f={id:v.id,label:v.label,room:v.room,kind:v.kind,...planBox(v),h:v.h,open:/^(island|isle|low|table|nest)$/.test(v.kind),staff:/^(count|demo|case)$/.test(v.kind)&&!/팝업존|진열대/.test(v.label),items:[],box:[],tri:[]}
 R.start(3,3);const {q,parts}=R.run(run||(()=>R.products(v))),V=parts[3]?.V
 for(const m of q)if(m.e>m.s)f.items.push({P:pts(V,m.s,m.e),parts:(m.e-m.s)/9,name:m.n?.['이름']||m.n?.name||'',form:(m.n?.['갈래']||m.n?.kind||'')+' '+(m.n?.['모양']||m.n?.style||'')})
 try{R.start(1,3);f.tri=solids(R.run(()=>R.detail(v)).parts)
  // 유리문 손잡이: 앞면에 선 가는 세로 막대. 문짝은 손잡이가 있는 쪽 바깥 모서리에 경첩
  R.start(1,3);const bars=R.boxes(()=>R.detail(v)).filter(b=>b[3]<=.045&&b[5]<=.07&&b[4]>=.15&&b[4]<=.8&&abs(b[2]-f.d/2)<.06&&b[1]>.5&&b[1]+b[4]<1.7)
  if(f.tri.some(t=>t.g)){f.bars=bars;f.floor=FL==='B1'?.022:.036}}catch(e){f.miss=e.message}
 return f
}
async function first(){// 1층: 화장품·주얼리 매대(shops23: 낱개마다 조각) + 나머지
 const e=sandbox(),s=patch(read('floor-1F'),[HOOK,BOX,['async function fitOut(T,D,','globalThis.FIT26=fitOut;async function fitOut(T,D,'],['const deck={','const deck=globalThis.DECK26={'],
  ['const api={shelves23:shops23,','const api={lot26:(v,b,r)=>{if(v.shop26){r.s26??=window.Shops26.at("1F",v.id,b.lots.indexOf(r))||0;if(!r.s26)return;const [X,Y,A,dz,cu,cv]=r.s26,c=cos(A),s=sin(A);frame(X-c*cu-s*cv,Y-s*cu+c*cv,s,-c,baseH+dz)}else address(v);drawLot23(b,r,3)},'+RAW+'shelves23:shops23,'],
  ["   const first=out[3]?.V.length||0\n   sculpt23(b,r,p,l)","   const first=out[3]?.V.length||0;globalThis.MARK26?.(1,r)\n   sculpt23(b,r,p,l)"],
  ["   // END_ARTICLE","   globalThis.MARK26?.(2)\n   // END_ARTICLE"],
  ["     let W=min(unit*(.9+r*.34),sub*.783/col)*(narrow?.72:1),B=","     globalThis.MARK26?.(1,v);let W=min(unit*(.9+r*.34),sub*.783/col)*(narrow?.72:1),B="]])
 vm.runInContext(read('shops26'),e);vm.runInContext(s,e,{filename:'floor-1F'})
 const U=await e.FIT26(e.THREE,e.DECK26,new e.THREE.Group(),{},{}),F=[]
 for(const v of U.data.objs){if(!v['상품'])continue;const b=U.shelves23.get(v.id)
  F.push(b?unitFixture(U,v,()=>{for(const r of b.lots)if(r.g!=='장식'&&r.g!=='연'&&r.g!=='장면'&&r.g!=='한')U.lot26(v,b,r)}):unitFixture(U,v))}
 return F
}
async function third(){// 2·3층: 상품이 미리 구운 꼭짓점 묶음(칸마다 한 상품 여러 개) → 이어진 세모끼리 모아 낱개로 나눔
 const e=sandbox(),n=parseInt(FL)
 for(const k of ['shops26','escalator26'])vm.runInContext(read(k),e)
 const s=patch(read('floor-'+FL),[[' function build(C,{data,h,f}){',' globalThis.BUILD26=build;function build(C,{data,h,f}){'],['const U=C.unit'+n+'={root,','const U=C.unit'+n+'={solid26:()=>solid,sets26:()=>sets,stock26:()=>stock2,root,'],
  ['const source=ix.slice(),out=', 'U.merch26={xyz,ix,groups};const source=ix.slice(),out='],
  ['familyBays();shell();recess8();finishRooms();skin26=false;lifeSafety();','skin26=false;'],
  ["details();baseZ=0;entryLeaves();baseZ=0;finalize();log.shop26=win.Shops26?.body(T,root,'"+FL+"');projectedLOD();forms26?.finish()",""]])
 for(const k of ['Response','Blob','DecompressionStream'])e[k]=globalThis[k]
 vm.runInContext(s,e,{filename:'floor-'+FL})
 const T=e.THREE,D=e.sectionFloors12[n-1],nil=()=>{},C={scene:new T.Scene(),groups:[],text:()=>null,lifts18:{},fashion19:{update:nil,dispose:nil},media20:null,autoWC193:[]}
 e.BUILD26(C,{data:D,h:D.h,f:n});await C.retailReady20;const U=C['unit'+n],{xyz,ix,groups}=U.merch26,st=U.stock26(),F=new Map()
 const cased=q=>{const x=q.shop26&&e.Shops26.data[FL].fx[q.shop26-1];return x&&/^(case2|discGlass)$/.test(x.k)?x:null}
 for(const [i,q] of D['unit'+n].items)if(st[i])F.set(+i,{id:+i,label:q.label||'',room:q.room||q.shop||'',kind:st[i].kind,x:260+q.x,z:18-q.y,a:atan2(sin(q.a),cos(q.a)),w:q.w,d:q.d,h:q.h,open:/table|island|nest|low|pop/.test(q.kind)||/테이블|섬/.test(q.label),staff:q.kind==='win'||!!cased(q),cased:cased(q),/* 유리 진열장 속은 손님이 못 집음(직원이 꺼내 줌). 곡선 매대 몸통은 이 층 묶음 밖에서 그려 유리가 안 잡히던 것(12/29) */items:[],box:[],tri:[]})
 const lots=new Map();for(const g of groups){if(!lots.has(g.row))lots.set(g.row,new Set());lots.get(g.row).add(g.num)}
 for(const g of groups){const f=F.get(g.row);if(!f)continue
  // 구운 자료에는 칸 번호만 있음: 칸 수 = 상품 수일 때만 이름을 붙이고, 아니면 그 가구에 가장 많은 종류만 적음(이름은 비움)
  const sku=st[g.row].sku,same=lots.get(g.row).size===sku.length&&max(...lots.get(g.row))===sku.length-1,most={};for(const q of sku)most[q[2]]=(most[q[2]]||0)+q[3];const k=same?sku[g.num]:['','',Object.entries(most).sort((a,b)=>b[1]-a[1])[0][0],99],up=new Map(),root=v=>{while(up.get(v)!==v){up.set(v,up.get(up.get(v)));v=up.get(v)}return v}
  for(let n=g.off;n<g.off+g.len;n+=3){const t=[ix[n]+g.v,ix[n+1]+g.v,ix[n+2]+g.v];for(const v of t)if(!up.has(v))up.set(v,v);up.set(root(t[1]),root(t[0]));up.set(root(t[2]),root(t[0]))}
  const c=cos(f.a),q=sin(f.a),L=new Map();for(const v of up.keys()){const r=root(v);if(!L.has(r))L.set(r,{V:[],lo:[9,9,9],hi:[-9,-9,-9]});const o=L.get(r);o.V.push(v);const x=260+xyz[v*3]-f.x,z=18+xyz[v*3+2]-f.z,P=[c*x-q*z,xyz[v*3+1],q*x+c*z];for(let n=0;n<3;n++){o.lo[n]=min(o.lo[n],P[n]);o.hi[n]=max(o.hi[n],P[n])}}
  // 위에서 보아 반 넘게 포개지는 조각은 같은 물건
  let G=[...L.values()].sort((a,b)=>vol(b)-vol(a)),out=[];for(const p of G){const o=out.find(o=>[0,2].every(n=>min(o.hi[n],p.hi[n])-max(o.lo[n],p.lo[n])>=.5*min(o.hi[n]-o.lo[n],p.hi[n]-p.lo[n])-1e-4)&&p.lo[1]<o.hi[1]+.03&&p.hi[1]>o.lo[1]-.03);if(o){o.V.push(...p.V);for(let n=0;n<3;n++){o.lo[n]=min(o.lo[n],p.lo[n]);o.hi[n]=max(o.hi[n],p.hi[n])}}else out.push(p)}
  const tallest=max(...out.map(o=>o.hi[1]-o.lo[1])),rail=/한벌/.test(k[2])||g.rail&&tallest>.38,form=rail?'옷':/^(긴옷|짧은옷|바지)$/.test(k[2])?'':k[2]
  for(const o of rail?[{V:out.flatMap(o=>o.V)}]:out){const P=[];for(const v of o.V)P.push(260+xyz[v*3],xyz[v*3+1],18+xyz[v*3+2]);f.items.push({P,mesh:{verts:o.V,g,ix},parts:o.V.length,name:k[1]||'',form,soft:rail||o.hi&&max(o.hi[0]-o.lo[0],o.hi[1]-o.lo[1],o.hi[2]-o.lo[2])>.52?1:0})}
 }
 for(const b of U.solid26()){const f=F.get(b.row);if(!f)continue;const m=b.m.elements,s=[0,4,8].map(k=>hypot(m[k],m[k+1],m[k+2]));f.box.push({c:[260+m[12],m[13],18+m[14]],s,a:atan2(-m[2],m[0]),p:0,g:false})}
 const S=U.sets26();for(const [k,o] of Object.entries(S))if(k!=='goods')for(const p of o.parts){const f=F.get(p.row);if(f)for(let n=p.start;n<p.start+p.len;n+=3)f.tri.push({g:k==='glass',p:[0,1,2].map(j=>{const v=o.idx[n+j]*3;return [260+o.pos[v],o.pos[v+1],18+o.pos[v+2]]})})}
 // 층 모형의 수직 원점은 층 바닥. 손 닿는 자료는 건물 높이로 기록.
 for(const f of F.values()){
  for(const o of f.items)for(let i=1;i<o.P.length;i+=3)o.P[i]+=D.h
  for(const b of f.box)b.c[1]+=D.h
  for(const t of f.tri)for(const p of t.p)p[1]+=D.h
  f.h+=D.h
 }
 return [...F.values()]
}
const vol=o=>(o.hi[0]-o.lo[0]+.01)*(o.hi[1]-o.lo[1]+.01)*(o.hi[2]-o.lo[2]+.01)
// 4~6층. 각 층 모형 생성기에서 실제 상품이 끝나는 순간만 기록한다.
// 서는 위치는 이 꼭짓점에서 spots()가 찾는다. 별도로 입력하는 위치는 없다.
async function retail(){
 const e=sandbox(),n=parseInt(FL),F=new Map()
 for(const file of ['shops26','escalator26'])vm.runInContext(read(file),e)
 const hooks=[[' function build(C,{data,h,f}){',' globalThis.BUILD26=build;function build(C,{data,h,f}){']]
 if(n===4)hooks.push(
  ['const variants=new Map(),steps26=U.steps26;', 'const variants=new Map(),steps26=[0];'],
  [' familyBays();shell();recess8();finishRooms();skin26=false;lifeSafety();',' return;'],
  ['   const v=out.parts[g]??=[],seed=product?.key??rack.key;', '   const v=out.parts[g]??=[],seed=product?.key??rack.key;globalThis.trace4?.(out,g,v.length);'],
  ['    parts.push(item);',`    parts.push(item);
    const trace={s,bar,rows:[]};(z.trace??=[]).push(trace)
    globalThis.trace4=(out,g,i)=>{if(out===z.fine||out===z.extras)trace.rows.push([out===z.fine?0:1,g,i])}`],
  ['   // Far models keep','   globalThis.trace4=null;\n   // Far models keep'],
  ['   r.skus=new Map','   r.number=f.도면번호;r.skus=new Map'],
  ['  return {ids,racks,catalog,render,stats,dispose,meshes:', '  return {geos,ids,racks,catalog,render,stats,dispose,meshes:'])
 if(n===5)hooks.push([' const what=new Map(p.items);',' globalThis.trace5={bay5,rows5,pages5};return;const what=new Map(p.items);'])
 if(n===6)hooks.push(
  [' shell();recess8();finishRooms();skin26=false;hardware();lifeSafety();',` for(const [j,q] of p.items)if(stock26.has(j)){index=j;group=q.kind;hidden=false;detail=0;band=0;orient(q);stock26.rack(j,q)}
   stock26.trace();return;`],
  ['  return {has:id=>byId.has(id),rack,draw,dispose(){','  return {trace(){for(const o of lots)if(!o.edition&&!/^ /.test(o.key))make(o,0)},has:id=>byId.has(id),rack,draw,dispose(){'],
  ['    for(let p of parts)sculpt(o,p,level)','    for(let p of parts){const first=V.length;sculpt(o,p,level);globalThis.trace6(o,V,first)}'])
 vm.runInContext(patch(read('floor-'+FL),hooks),e,{filename:'floor-'+FL})
 const T=e.THREE,D=e.sectionFloors12[n-1],p=D['unit'+n],nil=()=>{},C={scene:new T.Scene(),groups:[],text:()=>null,lifts18:{},fashion19:{update:nil,dispose:nil},media20:null,autoWC193:[]}
 let map
 function fixture(id){
  if(!F.has(id)){
   map||=new Map(p.items)
   const q=map.get(id)
   if(!q)throw Error('매대 번호 없음 '+id)
   F.set(id,{id,label:q.label,room:q.room,kind:q.kind,x:260+q.x,z:18-q.y,a:q.a||0,w:q.w,d:q.d,h:D.h+q.h,open:/isle|stage|island/.test(q.kind),staff:q.kind==='win'||/마네킹|유리장/.test(q.label),items:[],box:[],tri:[]})
  }
  return F.get(id)
 }
 function add(f,P,name,form,soft,extra){
  if(P.length<12)return
  let lo=Infinity,hi=-Infinity
  for(let i=1;i<P.length;i+=3){lo=min(lo,P[i]);hi=max(hi,P[i])}
  f.items.push({P,name,form,soft:+!!(soft||hi-lo>.53),...extra})
 }
 e.trace6=(o,V,i)=>{
  const P=[]
  for(;i<V.length;i+=9)P.push(260+V[i],D.h+V[i+1],18+V[i+2])
  add(fixture(o.e.i),P,o.name,o.kind,o.rn!==-1)
 }
 e.BUILD26(C,{data:D,h:D.h,f:n});await C.retailReady20
 if(n===4){
  const store=C.unit4.stock4
  for(let ri=0;ri<store.racks.length;ri++){
   const r=store.racks[ri],f=fixture(r.number)
   for(const [zi,z] of r.zones.entries())for(const b of z.trace||[]){
    const P=[]
    if(!b.rows.length||b.s.tag==='연')continue
    for(const [detail,g,start] of b.rows){
     const a=(detail?z.extras:z.fine)[0].parts[g],src=store.geos[g].attributes.position
     if(a[start+15]===18)continue
     const [x,y,z0,bias,W,H,L,flare,s,c,sp,cp]=a.subarray(start,start+12)
     for(let j=0;j<src.count;j++){
      const u=src.getX(j)*W,v=src.getY(j)*H,w=src.getZ(j)*L,t=sp*v+cp*w
      P.push(260+x+c*u+s*t,D.h+y+cp*v-sp*w,18+z0-s*u+c*t)
     }
    }
    add(f,P,b.s.이름,b.s.form,b.bar||b.s.tag==='한',{rows4:[ri,zi,b.rows]})
   }
  }
 }else if(n===5){
  const {rows5,pages5,bay5}=e.trace5,rows=rows5(),pages=pages5(),objects=new Map(p.items)
  e.Shops26.twin(FL,rows,0,1)
  for(const r of rows){
   const id=r[0],q=objects.get(id),f=fixture(id),src=bay5(r,q,p.rooms[q.room],2,pages,null,0),sku=new Map(r[5].map(x=>[x[0],x]))
   let num=0
   for(const [k,start,end] of src.ranges){
    if(k==='@frame')continue
    const m=q.shop26?e.Shops26.local(FL,id,q,num++):[1,0,0,0,0]
    if(!m||!sku.has(k))continue
    const [c,s,dx,dz,dy]=m,ca=cos(q.a),sa=sin(q.a),a=src.geo,P=[]
    for(let j=start;j<end;j+=9){
     const u=a[j]*c+a[j+2]*s+dx,v=a[j+2]*c-a[j]*s+dz
     P.push(260+q.x+ca*u+sa*v,D.h+a[j+1]+dy,18-q.y+ca*v-sa*u)
    }
    const [,name,form,kind]=sku.get(k)
    if(kind!=='연')add(f,P,name,form,/봉|네팔/.test(r[2])||kind==='한')
   }
  }
 }
 return [...F.values()]
}
async function tenth(){// 10층: 문구(ARTBOX, 낱개 = 조각 여러 개의 자리 행렬)와 책·악기·취미 네 묶음(cut10 이 낱개마다 세모를 줌)
 const e=sandbox(),s=patch(read('floor-10F'),[['\n recess10();\n','\n globalThis.T26={displayShop,ranges10,cut10,p};return;\n'],[' link.builds.set(10,build);',' globalThis.BUILD26=build;link.builds.set(10,build);'],['  const records=[],catalog=[],','  const records=globalThis.REC26=[],catalog=[],']])
 vm.runInContext(s,e,{filename:'floor-10F'})
 const T=e.THREE,D=e.sectionFloors12[9],F=[];e.BUILD26({scene:new T.Scene(),groups:[],text:()=>null},{data:D,h:D.h,f:10});const {displayShop,ranges10,cut10,p}=e.T26,at=new Map(p.items);displayShop()
 for(const r of e.REC26){const q=at.get(r.i),f={id:r.i,label:'문구 '+(q.label||''),room:q.room||'문구',kind:'문구',x:260+r.cx,z:18+r.cz,a:atan2(r.nx,r.nz),w:r.width,d:r.depth,h:r.height,open:r.dual||r.flat,staff:false,items:[],box:[],tri:[]};let now=null
  for(const c of r.parts){const m=c.mat;if(c.main)f.items.push(now={P:[],parts:0,name:c.sku,form:c.sku});else if(!c.sku)now=null
   if(now&&c.sku){now.parts++;for(let k=0;k<8;k++){const u=k&1?.5:-.5,v=k&2?.5:-.5,w=k&4?.5:-.5;now.P.push(260+m[12]+m[0]*u+m[4]*v+m[8]*w,m[13]+m[1]*u+m[5]*v+m[9]*w,18+m[14]+m[2]*u+m[6]*v+m[10]*w)}continue}
   const S=[0,4,8].map(k=>hypot(m[k],m[k+1],m[k+2]));if(max(...S)>.02&&S.sort((a,b)=>b-a)[1]>.01&&c.k!==-1)f.box.push({c:[260+m[12],m[13],18+m[14]],s:[0,4,8].map(k=>hypot(m[k],m[k+1],m[k+2])),a:atan2(-m[2],m[0]),p:0,g:c.type===4})}
  F.push(f)}
 for(const r of ranges10){const q=at.get(r[0]);if(q?.box){r[3]=(q.box[0]+q.box[2])/2;r[4]=(q.box[1]+q.box[3])/2}const [id,code,fam,x,y,a,w,d,H]=r,ca=cos(a),sa=sin(a),sku=new Map(r[12].map(m=>[m[0],m]))
  const f={id,label:'취미 '+(q?.label||fam),room:q?.room||'서점·취미',kind:fam,x:260+x,z:18-y,a,w,d,h:H,open:fam==='위'||r[11].some(c=>c[4])||/isle|flat/.test(q?.kind||''),staff:false,items:[],box:[],tri:[]}
  cut10(r,(v,tag)=>{const P=[];for(let j=0;j<v.length;j+=9)P.push(260+x+v[j]*ca+v[j+2]*sa,v[j+1],18-y+v[j+2]*ca-v[j]*sa);const m=sku.get(tag)
   if(m)f.items.push({P,parts:v.length/9,name:m[1],form:m[2]+' '+(/책|악보|표지|잡지/.test(m[2])?'책':''),soft:m[2]==='책줄'?1:0})
   else for(let j=0;j<P.length;j+=9)f.tri.push({g:false,p:[0,3,6].map(k=>P.slice(j+k,j+k+3))})})
  F.push(f)}
 return F
}
// ───────────── 3. 사람 층 자료(걷는 격자): 다른 사람이 쓰는 floors/*.json 은 안 건드리고, 없으면 임시 폴더에서 뽑음
function people(){
 let f=path.join(ROOT,'lab/people/floors',FL+'.json')
 const pack=FL==='B1'?'market':'floor-'+FL,now=require('crypto').createHash('sha1').update(read(pack)+(/^[2-6]F$/.test(FL)?shop26(FL)+read('escalator26')+read('commons'):'')).digest('hex').slice(0,12)
 if(!fs.existsSync(f)||JSON.parse(fs.readFileSync(f)).hash!==now){// 층 배치가 바뀌었으면 걷는 격자도 새로
  const t=fs.mkdtempSync(path.join(os.tmpdir(),'touch_'));fs.mkdirSync(path.join(t,'tools'));fs.mkdirSync(path.join(t,'lab/people/floors'),{recursive:true});fs.mkdirSync(path.join(t,'lab/gpt'),{recursive:true})
  for(const n of fs.readdirSync(path.join(ROOT,'tools')))if(!/^people_floor/.test(n))fs.symlinkSync(path.join(ROOT,'tools',n),path.join(t,'tools',n));fs.copyFileSync(path.join(ROOT,'tools/people_floor.cjs'),path.join(t,'tools/people_floor.cjs'))
  fs.symlinkSync(A26,path.join(t,'lab/gpt/a26'));fs.symlinkSync(SRC,path.join(t,'lab/people/src'));fs.symlinkSync(path.join(ROOT,'lab/people/data'),path.join(t,'lab/people/data'))
  try{execFileSync('node',['--preserve-symlinks',path.join(t,'tools/people_floor.cjs'),FL,'4','--minutes','0.02','--seeds','1'],{stdio:'pipe'})}catch(e){if(!fs.existsSync(path.join(t,'lab/people/floors',FL+'.json')))throw Error('층 자리 자료 실패: '+(e.stderr||e.message).toString().slice(0,400))}
  f=path.join(t,'lab/people/floors',FL+'.json')
 }
 const d=JSON.parse(fs.readFileSync(f)),js=['body','attention','rig','shader','render','nav','motion','sim','people'].map(n=>fs.readFileSync(path.join(SRC,n+'.js'),'utf8')).join('\n')
 return {d,nav:new Function(js+'\nreturn buildNav')()(d.D,FL)}
}
// ───────────── 4. 물건 종류
function sort(n,form,room=''){const t=n+' '+form,food=FL==='B1'
 if(FL==='10F')return /책/.test(form)?'책':/^[A-Z]\d\d-/.test(n)?'문구':'취미'
 if(FL==='3F'){const f=form.trim();if(/신발/.test(f))return '신발';if(/가방/.test(f))return '가방';if(/옷|바지|한벌|치마/.test(f))return '옷';if(/모자/.test(f))return '모자'}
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
 let tried=0;const doors=[]
 for(const f of F){measure(f);f.n=0;if(f.bars?.length)f.doors=f.bars.map(b=>handle(f,b)).filter(Boolean);if(f.lids)f.lidAt={1:lidStand(f,1),[-1]:lidStand(f,-1)}
  if(f.cased&&f.items.length)handed(f)
  if(f.staff){no('직원이 건네는 자리',f);continue}if(!f.items.length){no('낱개 물건이 없음',f);continue}
  const tall=f.deep?f.h+G:max(...f.items.map(i=>i.hi[1])),used=new Map()
  for(const da of f.open?[0,PI,PI/2,-PI/2]:[0]){
   const side=abs(sin(da))>.5,half=side?f.w/2:f.d/2,len=side?f.d:f.w,ct=round(cos(da)),st=round(sin(da)) // 앞 방향 = (st,ct)
   const uv=p=>[ct*p[0]-st*p[2],p[1],st*p[0]+ct*p[2]],iv=p=>[ct*p[0]+st*p[2],p[1],ct*p[2]-st*p[0]]
   const L=f.items.map(i=>{const c=uv(i.c);return {i,u:c[0],y:i.c[1]-G,v:c[2],w:side?i.s[2]:i.s[0],d:side?i.s[0]:i.s[2],h:i.s[1]}}).filter(q=>half-q.v<.56).sort((a,b)=>f.deep?b.y-a.y||b.v-a.v:(b.v+b.d/2)-(a.v+a.d/2))
   for(const q of L){
    const y=q.y,k=klass(y);if(k<0){no('너무 높음',f);continue}
    const key=[da,floor((q.u+len/2)/.5),k].join(),n=used.get(key)||{ok:0,tr:0,names:new Set()};used.set(key,n)
    if(n.ok>=PER||n.tr>=7||n.names.has(q.i.name)&&n.ok&&n.tr<5)continue
    n.tr++;tried++
    // 물건에서 통로까지 곧게 꺼낼 길
    let lid=null;if(f.deep){// 위로 곧게 꺼낼 길과 그쪽 뚜껑
     lid=side&&f.lidAt[da>0?1:-1].find(d=>d.side*q.i.c[2]>0&&d.side*(d.side>0?q.i.lo[2]:q.i.hi[2])>.045);if(!lid){no('뚜껑에 가림',f);continue}
     const c=q.i.c,y0=q.i.hi[1]+.004;if([[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>block(f,[c[0]+a*q.i.s[0]*.3,y0,c[2]+b*q.i.s[2]*.3],[c[0]+a*q.i.s[0]*.3,tall+.04,c[2]+b*q.i.s[2]*.3],q.i)===2)){no('위에 물건이 얹힘',f);continue}}
    const up=lid?tall+.05-q.i.lo[1]:0,exit=half+.04,hw=min(.03,q.w*.3),hh=min(.03,q.h*.3);let g=0
    if(!lid)for(const [a,b] of [[0,0],[hw,0],[-hw,0],[0,hh],[0,-hh]])g=max(g,block(f,iv([q.u+a,q.i.c[1]+b,q.v+q.d/2+.004]),iv([q.u+a,q.i.c[1]+b,exit]),q.i))
    const leaf=lid||(g===1&&f.doors?.length?(f.doors.find(q2=>q2.side===(q.u<0?-1:1))||f.doors[0]):null)
    if(g&&!leaf){no(g===1?'유리에 막힘':'다른 물건·선반에 가림',f);continue}
    if(!q.i.soft&&f.items.some(o=>o!==q.i&&o.lo[1]>q.i.c[1]&&o.lo[1]<q.i.hi[1]+.015&&[0,2].every(n=>min(o.hi[n],q.i.hi[n])-max(o.lo[n],q.i.lo[n])>.35*min(o.s[n],q.i.s[n])))){no('위에 물건이 얹힘',f);continue}
    let best=null
    for(const off of lid?[lid.off]:STEP[k]){for(const xl of lid?[0]:[-.13,-.04,-.24,.12,.22,-.34]){
     const ra=f.a+da+PI,at=lid?f.L(lid.S):iv([q.u+xl,0,half+off]),S=f.W(at) // 사람 왼쪽(+x) = 가구 틀의 −u
     // 가구를 볼 때 사람 기준 x: 물건 = 서는 자리에서 xl 만큼
     if(!nav.free(S[0],S[2],.27)||nav.nearest(S[0],S[2],1.25,-1)<0)continue
     if(busy.some(b=>hypot(b[0]-S[0],b[1]-S[2])<.62))continue
     if(leaf&&!lid&&abs(at[0]-leaf.hinge)<.31)continue // 활짝 연 문짝(가구 앞으로 곧게 섬)과 안 부딪힘
     const c=f.W(q.i.c),loc=K.toLocal([c[0],c[1]-G,c[2]],S[0],S[2],ra),hand=loc[0]>.07?1:-1,grip=q.i.soft?{off:[0,min(0,1.2-y)*(q.h>.5?.5:0),-q.d/2+.03],kind:'만짐',two:false}:gripOf([q.w,q.h,q.d],hand,up),tip=K.add(loc,grip.off)
     const top=(f.open?tall:max(f.h,tall))-G,want=lid?[0,-.80,.60]:null,r=K.solve({tip,hand,front:off,top,want})
     if(!r.ok||lid&&[.9,1.07].some(H=>!K.solve({tip:tip.map((v,n)=>(v+(n===1?up:0))/H),hand,front:off/H,top:top/H,want}).ok))continue
     const w=p=>f.L((p=>[p[0],p[1]+G,p[2]])(K.toWorld(p,S[0],S[2],ra))),tp=w(r.tip),wr=w(r.wrist),el=w(r.elbow)
     if(block(f,K.mix(wr,tp,.86),wr,q.i,.012)===2||block(f,wr,el,q.i,.012)===2){best||='arm';continue}
     const p=K.pose(r,r.side,r.tip,r.dir),err=K.len(K.sub(p.tip,tip))
     const score=r.cost+abs(xl+.13)*.8+max(0,half-q.v+q.d/2-.3)*3;if(!best?.r||score<best.score)best={r,S,ra,hand,grip,err,off,score,c,out:lid?.1:half-q.v+q.d/2,up}
     break
    }if(best?.r&&best.score<.55)break}
    if(!best?.r){no(best==='arm'?'팔이 선반에 걸림':'설 자리·팔 길이 모자람',f);continue}
    n.ok++;n.names.add(q.i.name);f.n++
    out.push({f,i:q.i,k,...best,door:leaf?leaf.n:-1,w:q.w,h:q.h,d:q.d,y,yaw:f.a+da})
   }
  }}
 for(const room of new Set(out.filter(o=>o.handed).map(o=>o.f.room))){const keep=[];for(const o of out.filter(o=>o.handed&&o.f.room===room).sort((a,b)=>a.score-b.score))if(keep.length<8&&keep.every(q=>hypot(q.S[0]-o.S[0],q.S[2]-o.S[2])>2.6))keep.push(o);else{o.f.n--;o.drop=true}} // 매장마다 여덟 곳이면 넉넉함(자료가 커지지 않게)
 for(let i=out.length;i--;)if(out[i].drop)out.splice(i,1)
 return {out,why,tried,doors}
 // 유리 진열장: 직원이 꺼낸 것을 장 위에서 건네받는 자리. 물건 자리 = 유리 윗면 바로 위, 손님 쪽 끝에서 17 cm. 팔은 유리를 안 지남(집기마다 한 곳)
 function handed(f){
  const x=f.cased,R=x.R||0,disc=/^disc/.test(x.k),ca=cos(x.a),sa=sin(x.a),top=f.h,b=x.d/2
  // 매대 안쪽 (u 가로, v 손님 쪽) → 게임 자리와 바깥 방향 (휜 모양은 shops26_clear.py frame 과 같은 식)
  const P=(u,v,s)=>{let X=u,Z=v,t=0;if(R>0){t=u/(R-x.d);const r=R-v-b;X=r*sin(t);Z=R-b-r*cos(t)}return {x:260+x.x+X*ca+Z*sa,z:18-(x.y+X*sa-Z*ca),a:x.a-t+(s<0?PI:0)}}
  const place=i=>{const c=f.W(i.c),X=c[0]-260-x.x,Y=18-c[2]-x.y,U=X*ca+Y*sa,V=X*sa-Y*ca;if(R<=0)return [U,V];return [atan2(U,R-b-V)*(R-x.d),R-b-hypot(U,R-b-V)]}
  let best=null
  for(const i of f.items){if(i.soft)continue
   const [u,v]=place(i),dirs=disc?[...Array(8)].map((_,n)=>n*PI/4):v<0?[-1,1]:[1,-1]
   for(const [m,s] of dirs.entries()){
    const at=disc?null:P(u,s*(b-.17),s),o=disc?{x:260+x.x+sin(s)*(b-.17),z:18-x.y+cos(s)*(b-.17),a:s}:at,c=[o.x,top+i.s[1]/2+.012,o.z],y=c[1]-G,k=klass(y);if(k<0)continue
    for(const off of STEP[k])for(const xl of [-.13,-.04,-.24,.12]){
     const g=disc?{x:260+x.x+sin(s)*(b+off)+cos(s)*xl,z:18-x.y+cos(s)*(b+off)-sin(s)*xl,a:s}:P(u+xl,s*(b+off),s),S=[g.x,0,g.z],ra=g.a+PI
     if(!nav.free(S[0],S[2],.27)||nav.nearest(S[0],S[2],1.25,-1)<0||busy.some(q=>hypot(q[0]-S[0],q[1]-S[2])<.62))continue
     const loc=K.toLocal([c[0],y,c[2]],S[0],S[2],ra),hand=loc[0]>.07?1:-1,grip=gripOf([i.s[0],i.s[1],i.s[2]],hand,0),tip=K.add(loc,grip.off),r=K.solve({tip,hand,front:off,top:top-G,want:null});if(!r.ok)continue
     const p=K.pose(r,r.side,r.tip,r.dir),err=K.len(K.sub(p.tip,tip)),score=r.cost+abs(xl+.13)*.8+(m?.6:0);if(!best||score<best.score)best={f,i,k,r,S,ra,hand,grip,err,off,score,c,out:.1,up:0,door:-1,w:i.s[0],h:i.s[1],d:i.s[2],y,yaw:f.a,handed:true}
    }}}
  if(best){f.n++;out.push(best)}
 }
 // 뚜껑 손잡이: 통 옆(sx = 가구 틀의 ±u)에 서서 손잡이를 쥐고 앞뒤로 밂. 닫힌 자리와 6할 민 자리에 다 손이 닿아야 함
 function lidStand(f,sx){return f.lids.map(([side,y,z,go])=>{const ra=f.a+sx*PI/2+PI,p0=[sx*.085,y,z],c=f.W(p0),c2=f.W([p0[0],y,z+go*.6])
  for(const off of [.40,.44,.36,.48])for(const v of [.26,.20,.32,.14,.38]){const S=f.W([sx*(f.w/2+off),0,side*v]);if(!nav.free(S[0],S[2],.27)||nav.nearest(S[0],S[2],1.25,-1)<0)continue
   for(const hand of [1,-1]){let r=null;if([c,c2].every(q=>[.9,1,1.07].every(H=>{const t=K.toLocal([q[0],q[1]-G,q[2]],S[0],S[2],ra,H),w=K.unit([0,-.72,.69]);r=K.solve({tip:K.add(t,w,.05/H),want:w,hand,front:off/H,top:f.h/H});return r.ok}))){const m=f.W([0,0,go]),d={n:doors.length,side,f,S,ra,hand,c,h:c,R:0,r,off,slide:[m[0]-f.x,0,m[2]-f.z].map(r3)};doors.push(d);return d}}}
  no('뚜껑 앞에 못 섬',f);return null}).filter(Boolean)}
 function handle(f,b){// 손잡이를 당길 때 서는 곳: 여는 문짝이 쓸고 가는 둥근 자리 밖(반대쪽 문짝 앞)
  const side=b[0]<0?-1:1,hinge=side*(f.hx||f.w/2),R=abs(hinge-b[0]);if(R<.2)return null // 모서리 기둥은 손잡이가 아님
  const c=f.W([b[0],b[1]+b[4]/2+(f.floor||0),b[2]+b[5]/2])
  for(const off of [.44,.5,.38,.56])for(const xl of [.2,.26,.32,.38]){const u=b[0]-side*xl,S=f.W([u,0,f.d/2+off]);if(!nav.free(S[0],S[2],.27)||nav.nearest(S[0],S[2],1.25,-1)<0||hypot(u-hinge,off)<R+.06+.25)continue
   const ra=f.a+PI,hand=side>0?1:-1,tip=K.toLocal([c[0],c[1]-G,c[2]],S[0],S[2],ra),r=K.solve({tip,hand,front:off,top:9});if(!r.ok)continue
   const h=f.W([hinge,0,f.hz??f.d/2]),d={n:doors.length,side,hinge,f,S,ra,hand,c,h,R,r};doors.push(d);return d}
  no('손잡이 앞에 못 섬',f);return null}
}
// ───────────── 6. 실행
async function main(){
 const F=await ({B1:market,'1F':first,'2F':third,'3F':third,'4F':retail,'5F':retail,'6F':retail,'10F':tenth}[FL])(),P=people(),t1=Date.now(),{out,why,tried,doors}=spots(F,P)
 const names=[...new Set(out.map(o=>o.i.name))],sorts=[...new Set(out.map(o=>sort(o.i.name,o.i.form,o.f.room)))],rooms=[...new Set(out.map(o=>o.f.room))]
 const total=F.reduce((n,f)=>n+f.items.length,0),hit=F.filter(f=>f.n),pick=F.filter(f=>!f.staff)
 // 검사: 다른 계산으로 다시 잼
 const chk={손끝:0,겹침:0,길:0,범위:0};for(const o of out){chk.손끝=max(chk.손끝,o.err);if(!P.nav.free(o.S[0],o.S[2],.27)||P.d.D.items.some(q=>q[0]!=='wall'&&q[0]!=='door'&&near(q,o.S)<.2))chk.겹침++;if(P.nav.nearest(o.S[0],o.S[2],1.25,-1)<0)chk.길++;if(o.r.far>.5281||o.r.bend>.961||o.r.knee>2.361)chk.범위++}
 const by=(g,l)=>{const m={};for(const o of l)m[g(o)]=(m[g(o)]||0)+1;return Object.entries(m).sort((a,b)=>b[1]-a[1]).map(v=>v.join(' ')).join(' · ')}
 const rows=[`[${FL}] 물건 낱개 ${total}개(가구 ${F.length}) → 손 닿는 자리 ${out.length}곳, 가구 ${hit.length}/${pick.length} (직원이 건네는 가구 ${F.length-pick.length} 뺌)`,
  `  높이: ${by(o=>CLASS[o.k],out)}`,`  종류: ${by(o=>sort(o.i.name,o.i.form,o.f.room),out)}`,`  손: 오른손 ${out.filter(o=>o.hand<0).length} 왼손 ${out.filter(o=>o.hand>0).length} · 두 손 ${out.filter(o=>o.grip.two).length}`,
  `  검사: 손끝 오차 최대 ${(chk.손끝*1000).toFixed(3)} mm · 벽·매대 겹침 ${chk.겹침} · 길 안 닿음 ${chk.길} · 관절 한계 넘음 ${chk.범위} · 몸 굽힘 최대 ${(max(...out.map(o=>o.r.pitch))*57.3).toFixed(0)}도 · 무릎 ${(max(...out.map(o=>o.r.knee))*57.3).toFixed(0)}도`,
  `  유리문 손잡이: ${doors.length}곳(가구 ${new Set(doors.map(q=>q.f.id)).size}) · 문을 열어야 닿는 자리 ${out.filter(o=>o.door>=0).length}`,
  `  들 수 있는 것 ${out.filter(o=>!o.i.soft).length} · 만져 보기만 ${out.filter(o=>o.i.soft).length}`,
  `  시도 ${tried} · 뺀 까닭: ${Object.entries(why).map(([k,m])=>k+' '+[...m.values()].reduce((a,b)=>a+b,0)).join(' · ')}`,`  물건 읽기 ${t1-T0} ms · 자리 찾기 ${Date.now()-t1} ms`]
 const bare=pick.filter(f=>!f.n);const pickWhy=f=>Object.entries(why).map(([k,m])=>[k,m.get(f.id)||0]).sort((a,b)=>b[1]-a[1])[0][0];if(bare.length)rows.push('  자리 0인 가구 '+bare.length+': '+by(f=>f.label.replace(/ [\d.]+×.*/,'')+'('+pickWhy(f)+')',bare).slice(0,900))
 console.log(rows.join('\n'))
 const cut=F.flatMap(f=>{const g=[2,1,3,0].map(k=>out.filter(o=>o.f===f&&o.k===k&&(o.i.soft||o.out<.38)).sort((a,b)=>a.score-b.score)),l=[];while(l.length<EACH&&g.some(q=>q.length))for(const q of g)if(q.length&&l.length<EACH)l.push(q.shift());return l})
 // 2·3층은 카메라에 따라 달라지는 그리기 목록 대신 상품 원본의 세모 번호를 보존한다.
 // 꼭짓점의 차이만 저장. 동일 상품을 여러 방향에서 집을 때도 자료는 한 벌.
 const shapes=[],seen=new Map(),ref=cut.map(({i})=>{
  if(i.soft||!i.mesh)return -1
  if(seen.has(i))return seen.get(i)
  const {verts,g,ix}=i.mesh,own=new Set(verts),bytes=[]
  let prev=0
  for(let k=g.off;k<g.off+g.len;k+=3)if(own.has(ix[k]+g.v)){
   for(let j=k;j<k+3;j++){
    const v=ix[j]+g.v
    if(!own.has(v))throw Error('분리 안 된 세모')
    const d=v-prev;prev=v;let code=(d<<1)^(d>>31)
    while(code>=128){bytes.push(128|(code&127));code>>>=7}
    bytes.push(code)
   }
  }
  if(!bytes.length)throw Error('빈 낱개')
  const id=shapes.push(Buffer.from(bytes).toString('base64'))-1;seen.set(i,id);return id
 })
 const data={v:1,floor:FL,...(shapes.length?{shapes,ref}:{}),...(FL==='4F'?{rows4:cut.map(o=>o.i.soft?null:o.i.rows4)}:{}),ground:P.d.ground||0,rooms,names,sorts,
  // [서는 x,z, 보는 방향, 물건 x,y,z, 폭·높이·깊이, 물건 방향, 높이종류 0~3, 종류, 이름, 가게, 가구 id, 손(1 왼 -1 오른), 꺼내는 거리, 앞면까지, 윗면 높이, 유리문 번호(-1 없음), 들 수 있나(0 = 걸린 옷처럼 만져 보기만)]
  spots:cut.map(o=>[r3(o.S[0]),r3(o.S[2]),r3(atan2(sin(o.ra),cos(o.ra))),...o.c.map(r3),r3(o.w),r3(o.h),r3(o.d),r3(atan2(sin(o.yaw),cos(o.yaw))),o.k,sorts.indexOf(sort(o.i.name,o.i.form,o.f.room)),names.indexOf(o.i.name),rooms.indexOf(o.f.room),o.f.id,o.hand,r3(o.out),r3(o.off),r3(o.f.deep?o.f.h+.022:o.f.open?max(...o.f.items.map(i=>i.hi[1])):o.f.h),o.door,o.i.soft?0:1,...(o.up?[r3(o.up)]:[])]),
  // 유리문: [가구 id, 손잡이 x,y,z, 당길 때 서는 x,z,방향, 손, 경첩 x,z, 문짝 폭, 여는 방향(+1 경첩이 오른쪽 -1 왼쪽, 가구를 볼 때 반대)]
  ...(cut.some(o=>o.handed)?{handed:cut.flatMap((o,i)=>o.handed?[i]:[])}:{}), // 직원이 건네는 자리 번호
  doors:doors.map(q=>[q.f.id,...q.c.map(r3),r3(q.S[0]),r3(q.S[2]),r3(atan2(sin(q.ra),cos(q.ra))),q.hand,r3(q.h[0]),r3(q.h[2]),r3(q.R),q.side,...(q.f.food?[1]:[]),...(q.slide?[q.slide]:[])])}
 fs.mkdirSync(OUT,{recursive:true});const file=path.join(OUT,'touch-'+FL+'.json');fs.writeFileSync(file,JSON.stringify(data));console.log('  게임에 넣을 것 '+cut.length+'곳(가구마다 '+EACH+'개까지) → '+file+' '+(fs.statSync(file).size/1024).toFixed(0)+' KB')
 if(opt('dump'))fs.writeFileSync(opt('dump'),JSON.stringify({F:F.map(f=>({id:f.id,x:f.x,z:f.z,a:f.a,w:f.w,d:f.d,h:f.h,label:f.label,n:f.n,open:f.open,items:f.items.map(i=>[i.name,i.c.map(r3),i.s.map(r3)])})),spots:cut.map(o=>({f:o.f.id,S:o.S,ra:o.ra,k:o.k,c:o.c,s:[o.w,o.h,o.d],n:o.i.name,parts:o.i.parts,off:o.off,j:['socket','elbow','wrist','tip'].map(k=>o.r[k]),hip:K.hipAt(o.r),knee:K.kneeAt(o.r).p,head:K.head(o.r),pose:[o.r.drop,o.r.pitch,o.r.yaw]}))}))
 const bad=chk.손끝>.01||chk.겹침||chk.길||chk.범위;console.log(bad?'불합격':'합격');process.exitCode=bad?1:0
}
const near=(q,S)=>{const a=S[0]-q[1],b=S[2]-q[2],c=cos(q[5]),s=sin(q[5]);return hypot(max(0,abs(c*a-s*b)-q[3]/2),max(0,abs(s*a+c*b)-q[4]/2))}
if(require.main===module&&args[0]==='all'){let bad=0;for(const f of ['B1','1F','2F','3F','4F','5F','6F','10F']){try{execFileSync('node',[__filename,f,...args.slice(1)],{stdio:'inherit'})}catch{bad++}}process.exit(bad?1:0)}
else if(require.main===module)main().catch(e=>{console.error(e.stack.slice(0,900));process.exit(1)})
