// 80% 시범 자동 검사(tools/p80_check.js) — 2026-12-15 본계정 검사 직원(16차 회의 '첫 시범' 합격 기준 3·4번 + 같은 자리 전후 사진).
// 바탕 = 광수가 보는 ChatGPT 판 lab/gpt/a15(고치지 않음), 시범 = lab/gpt/p80. 둘을 같은 브라우저·같은 화면(390×844)·같은 자리로 재서 비교.
//
// 쓰는 법(저장소 맨 위에서):  node tools/p80_check.js [--out /home/claude/ws/mark/p80/<이름>] [--sec 8] [--rate 4] [--no-fps]
//   --page lab/gpt/p80/index.html(기본) · --base lab/gpt/a15/index.html(기본). 헤드리스 브라우저는 한 번에 1개만 띄움(RULES 5장).
// 결과: <out>/결과.json · 결과.md · 전후_<자리>.jpg(왼 a15 / 오른 p80, 빨간 동그라미) · 첫화면_전후.jpg. 끝 코드 0 = 모두 O, 1 = X 있음, 2 = 도구 고장.
//
// 시범 페이지가 내놓을 약속(없으면 아래 '대신' 방법):
//  window.P80.spots = [{id, floor:'B1'|'1F', pose:[x,y,z,방위,내려다봄,화면세로m](a15 setPose 형식), box:[x0,y0,z0,x1,y1,z1]}]
//  window.P80.items(spotId) → [{role:'product'|'shelf'|'fixture', box:[x0,y0,z0,x1,y1,z1], color:'#rrggbb'}]  (가까운 LOD, 상품마다 한 줄)
//  대신: 층 장면(enterFloor 때 만든 THREE.Scene 중 가장 큰 것)에서 userData.p80={spot,role[,lod]} 붙은 Mesh/InstancedMesh(lod 0 또는 없음)를 인스턴스마다 상자로 읽음.
//
// 판정(하나라도 X면 불합격):
//  ① 종이 한 장 0: 상품 상자 가장 얇은 변 < 1 cm
//  ② 빈 칸 ≤ 15%: 선반(판)마다 상품 줄에서 '상품 하나 + 틈' 간격(중간값)보다 큰 빈자리를 칸 수로 셈 → 빈 칸 / 전체 칸
//  ③ 뜸 0: 상품 밑면이 선반 윗면·바닥·다른 상품 윗면 어디에도 5 mm 안으로 안 닿음(상자 겹침 발자국 기준)
//     관통 0: 상품끼리, 상품↔선반이 세 방향 모두 5 mm 넘게 겹침(받침 = 선반·진열장 윗면 모두)
//  ④ 같은 색 4개 연속 0: 같은 선반·같은 줄(깊이 3 cm 안)에서 옆으로 이어진 상품 몸통 색이 4개 연속 같음(CIE76 ΔE < 5)
//  ⑤ 그 층 그리기 수 증가 ≤ +20(자리 가까이·층 기본 화면, 매 틀 강제로 다시 그림) · 삼각형 = 층 전체(보이는 메시 합)·늘어난 양·가까이 화면 틀 삼각형(12만 이하)
//     FPS(390×844 dpr1, CPU 4배 감속, 자리에서 천천히 돌기, 틀 하나 그리기+GPU 끝 시간의 하위 5%를 FPS로, 자리마다 돌아가며(첫 바퀴는 데우기) 2번씩 가장 좋은 값, 페이지는 하나씩) p80 ≥ a15의 90% · 첫 화면(층 들어가기 전) 그리기 같고 삼각형 ±0.1%, 그림 차이 ≤ a15끼리 차이+0.3%(차·사람 움직임)
//  숫자는 소프트웨어 GL(swiftshader) — '같은 자로 전후 비교'용, 폰 실측 아님.
'use strict';
const fs=require('fs'),path=require('path'),http=require('http');
const A0=process.argv.indexOf('--root');const ROOT=A0>0?path.resolve(process.argv.splice(A0,2)[1]):path.join(__dirname,'..'); // --root <저장소>: 다른 작업 폴더(만들기 직원 것)를 읽기만
const A=process.argv.slice(2);const arg=(k,d)=>{const i=A.indexOf(k);if(i<0)return d;const v=A[i+1];A.splice(i,2);return v};const flag=k=>{const i=A.indexOf(k);if(i<0)return false;A.splice(i,1);return true};
const PAGE=arg('--page','lab/gpt/p80/index.html'),BASE=arg('--base','lab/gpt/a15/index.html');
const stamp=new Date(Date.now()+9*3600e3).toISOString().slice(5,16).replace(/[-T:]/g,'');
const OUT=path.resolve(arg('--out','/home/claude/ws/mark/p80/'+stamp));
const SEC=+arg('--sec',8),RATE=+arg('--rate',4),NOFPS=flag('--no-fps');
const VIEW={width:390,height:844},DSF=1;
const IGNORE=[/GL Driver Message/,/GPU stall/,/Failed to load resource/,/ERR_/,/favicon/];
// P80.spots가 없을 때 쓰는 자리(검사 직원이 a15에서 찾음 — 1F 화장품은 시범 페이지가 알려 줘야 함)
const FALLBACK=[{id:'wine',floor:'B1',pose:[330,1,4,.9,.6,12],box:[319,-1,-6,336,3,18]},{id:'rack',floor:'B1',pose:[333,1,-22,0,.9,14],box:[329.5,-1,-28,336,4,-14.3]}];
const TITLE={wine:'B1 와인·주류 벽',wineIsland:'B1 와인 섬 진열대',cosme:'1F 화장품 벽',rack:'창고 팔레트 랙 1줄'};

const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.cjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary','.bin':'application/octet-stream','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.css':'text/css','.woff2':'font/woff2','.gz':'application/gzip','.ktx2':'image/ktx2'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=path.join(ROOT,u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
 r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Content-Length':fs.statSync(f).size});fs.createReadStream(f).pipe(r)});

// WebGL draw 세기(dept_fps.js와 같은 자)
const INIT=`(()=>{const W=window;W.__fp={calls:0,tris:0};const cnt=(m,n,k)=>{W.__fp.calls++;k=k||1;if(m===4)W.__fp.tris+=(n/3)*k;else if(m===5||m===6)W.__fp.tris+=Math.max(0,n-2)*k};
 for(const P of [W.WebGLRenderingContext&&W.WebGLRenderingContext.prototype,W.WebGL2RenderingContext&&W.WebGL2RenderingContext.prototype]){if(!P)continue;
  const de=P.drawElements,da=P.drawArrays;P.drawElements=function(m,c,t,o){cnt(m,c,1);return de.call(this,m,c,t,o)};P.drawArrays=function(m,f,c){cnt(m,c,1);return da.call(this,m,f,c)};
  if(P.drawElementsInstanced){const f=P.drawElementsInstanced;P.drawElementsInstanced=function(m,c,t,o,n){cnt(m,c,n);return f.call(this,m,c,t,o,n)}}
  if(P.drawArraysInstanced){const f=P.drawArraysInstanced;P.drawArraysInstanced=function(m,a,c,n){cnt(m,c,n);return f.call(this,m,a,c,n)}}}
 W.__frames=async(n,step)=>{const C=[],T=[],D=[];let last=-1,P0=null;try{P0=readPose()}catch(e){}for(let i=0;i<n;i++){if(step)step(i);else if(P0){const q=P0.slice();q[3]+=(i%2?1e-4:-1e-4);setPose(q)}try{dirty=true}catch(e){}W.__fp.calls=0;W.__fp.tris=0;const ts=await new Promise(r=>requestAnimationFrame(r));
   await new Promise(r=>setTimeout(r,0));if(last>=0)D.push(ts-last);last=ts;C.push(W.__fp.calls);T.push(W.__fp.tris)}return {C,T,D}};
 W.__scenes=[];W.__patchScene=()=>{const T=W.THREE;if(!T||T.Scene.__p80)return;const O=T.Scene;const N=class extends O{constructor(...a){super(...a);W.__scenes.push(this)}};N.__p80=1;T.Scene=N};
 W.__mainScene=()=>{let best=null,bt=-1;for(const S of W.__scenes){let t=0;S.traverse(o=>{if(o.isMesh&&o.geometry){const g=o.geometry;t+=(g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0))*(o.isInstancedMesh?o.count:1)}});if(t>bt){bt=t;best=S}}return best};
 W.__sceneTris=()=>{const S=W.__mainScene();if(!S)return null;let t=0,m=0,inst=0;const vis=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
  S.traverse(o=>{if(!o.isMesh||!o.geometry||!vis(o))return;const g=o.geometry,n=g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0);const k=o.isInstancedMesh?o.count:1;t+=n/3*k;m++;if(o.isInstancedMesh)inst++});return {tris:Math.round(t),meshes:m,instanced:inst}};
})()`;

const med=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[Math.floor(b.length/2)]:0};
const r1=x=>Math.round(x*10)/10;

async function openPage(ctx,rel,errs,tag){
 // 같은 기계에 다른 직원 브라우저가 많으면 커널이 페이지를 죽임(12/15 12:28) → 쓸 수 있는 메모리 3 GB 될 때까지 기다림(최대 15분)
 for(let i=0;i<90;i++){const m=/MemAvailable:\s+(\d+)/.exec(fs.readFileSync('/proc/meminfo','utf8'));if(!m||+m[1]>3e6)break;if(i%6===0)console.log('  메모리 기다림',tag,Math.round(+m[1]/1e3),'MB');await new Promise(r=>setTimeout(r,10000))}
 const pg=await ctx.newPage();let bytes=0;
 pg.on('pageerror',e=>errs.push(tag+' '+String(e).slice(0,300)));pg.on('console',m=>{if(m.type()==='error'&&!IGNORE.some(r=>r.test(m.text())))errs.push(tag+' C:'+m.text().slice(0,300))});
 pg.on('response',async r=>{try{const h=await r.headerValue('content-length');bytes+=+h||0}catch(e){}});
 const t0=Date.now();await pg.goto(`http://127.0.0.1:${PORT}/${rel}`,{timeout:300000,waitUntil:'domcontentloaded'});
 const ok=await pg.evaluate(async()=>{for(let i=0;i<600&&!window.ready;i++)await new Promise(r=>setTimeout(r,100));return !!(window.ready&&await window.ready)}).catch(e=>{errs.push(tag+' ready: '+e.message);return false});
 const readyMs=Date.now()-t0,bytesAtReady=bytes;
 const fp=await pg.evaluate(()=>{try{return boot.stats.firstPaintMs}catch(e){return null}});
 return {pg,ok,readyMs,bytesAtReady,firstPaintMs:fp,bytes:()=>bytes};
}
async function canvasShot(pg,file){ // 단추·글자판은 잠깐 숨기고 3D 그림만
 await pg.evaluate(()=>{const cv=document.querySelector('canvas');window.__hid=[];for(const e of document.querySelectorAll('body *'))if(e!==cv&&!e.contains(cv)&&getComputedStyle(e).visibility!=='hidden'){e.style.visibility='hidden';__hid.push(e)}});
 await pg.waitForTimeout(150);const c=pg.locator('canvas').first();await c.screenshot({path:file});
 await pg.evaluate(()=>{for(const e of window.__hid||[])e.style.visibility='';window.__hid=[]});return file}
async function freeze(pg){await pg.evaluate(()=>{try{paused=true}catch(e){}try{follow=null}catch(e){}});await pg.waitForTimeout(800)}

async function firstScreen(P,label){
 await freeze(P.pg);const f=await P.pg.evaluate(()=>__frames(20));
 const shot=await canvasShot(P.pg,path.join(OUT,`_첫화면_${label}.png`));
 return {draws:med(f.C),tris:Math.round(med(f.T)),shot};
}

async function floorData(P,floor,spots,label,cdp){
 const pg=P.pg,res={floor};
 const ok=await pg.evaluate(async k=>{__patchScene();__scenes.length=0;const c=await enterFloor(k);return !!c},floor).catch(e=>{res.err=e.message;return false});
 if(!ok){res.err=res.err||'층 못 엶';return res}
 await pg.waitForTimeout(2500);await freeze(pg);
 let f=await pg.evaluate(()=>__frames(20));res.home={draws:med(f.C),tris:Math.round(med(f.T))};
 res.scene=await pg.evaluate(()=>__sceneTris());
 res.spots={};
 for(const s of spots){const o={};
  await pg.evaluate(p=>{setPose(p)},s.pose);await pg.waitForTimeout(1500);
  f=await pg.evaluate(()=>__frames(20));o.draws=med(f.C);o.tris=Math.round(med(f.T));
  o.sceneHere=await pg.evaluate(()=>__sceneTris());  // LOD가 이 자리 기준으로 바뀐 뒤 보이는 메시 합
  o.shot=await canvasShot(pg,path.join(OUT,`_${s.id}_${label}.png`));
  // 동그라미: 자리 pose의 가운데(화면 가운데) · 크기 = 상자 가로 / 화면 세로 m (세로 화면 비율로 맞춤)
  {const b=s.box,h=s.pose[5],asp=VIEW.height/VIEW.width;const w=b?Math.max(b[3]-b[0],b[5]-b[2]):h*.5;o.circle=[.5,.5,Math.min(.48,Math.max(.12,w/h*asp/2)),Math.min(.45,Math.max(.08,w/h/2))]}
  res.spots[s.id]=o}
 return res;
}

// FPS 한 번: 그 층·그 자리에서 천천히 돌며 매 틀 다시 그림(CPU 감속)
async function fpsRound(pg,cdp,floor,pose,sec){
 // 바쁜 기계(다른 직원 브라우저)에서도 흔들리지 않게: 틀 하나를 직접 그리고 1점 읽어 GPU까지 끝날 때까지 잰 ms의 하위 5% 값 → FPS로 바꿈
 await pg.evaluate(async k=>{let cur=null;try{cur=activeKey}catch(e){}if(cur!==k)await enterFloor(k)},floor).catch(()=>{});
 if(RATE>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:RATE});
 const ms=await pg.evaluate(([p,sec])=>{const gl=R.getContext(),px=new Uint8Array(4),M=[];const t0=performance.now();let i=0;
   while(performance.now()-t0<sec*1000&&M.length<120){const q=p.slice();q[3]=p[3]+.15*Math.sin(i++/30);setPose(q);try{B5.pose(readPose())}catch(e){}
    const a=performance.now();B5.render(window.b5Time||0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);M.push(performance.now()-a)}
   setPose(p);M.sort((x,y)=>x-y);return M[Math.floor(M.length*.05)]},[pose,sec]);
 if(RATE>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
 console.log('  FPS 회차',floor,r1(1000/ms),'('+ms.toFixed(0)+' ms)');return r1(1000/ms);
}
async function readItems(pg,spot){
 return pg.evaluate(id=>{
  if(window.P80&&typeof P80.items==='function'){try{const it=P80.items(id);if(it&&it.length)return {how:'P80.items',items:it}}catch(e){return {how:'P80.items 오류 '+e.message,items:[]}}}
  const S=__mainScene(),T=window.THREE;if(!S||!T)return {how:'장면 없음',items:[]};
  const out=[],m4=new T.Matrix4(),bb=new T.Box3(),c=new T.Color();
  S.updateMatrixWorld(true);
  S.traverse(o=>{const u=o.userData&&o.userData.p80;if(!o.isMesh||!u||u.spot!==id||(u.lod!=null&&u.lod!==0))return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
   const n=o.isInstancedMesh?o.count:1;for(let i=0;i<n;i++){if(o.isInstancedMesh){o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld)}else m4.copy(o.matrixWorld);
    bb.copy(g.boundingBox).applyMatrix4(m4);if(o.isInstancedMesh&&o.instanceColor)o.getColorAt(i,c);else c.copy((Array.isArray(o.material)?o.material[0]:o.material).color||new T.Color(1,1,1));
    out.push({role:u.role||'product',box:[bb.min.x,bb.min.y,bb.min.z,bb.max.x,bb.max.y,bb.max.z],color:'#'+c.getHexString()})}});
  return {how:out.length?'userData.p80':'태그 없음',items:out}},spot);
}

// ---- 상자 계산 ----
const hex2lab=h=>{let [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v>.04045?((v+.055)/1.055)**2.4:v/12.92);
 let x=(r*.4124+g*.3576+b*.1805)/.95047,y=r*.2126+g*.7152+b*.0722,z=(r*.0193+g*.1192+b*.9505)/1.08883;const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;x=f(x);y=f(y);z=f(z);return [116*y-16,500*(x-y),200*(y-z)]};
const dE=(a,b)=>{const p=hex2lab(a),q=hex2lab(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};
const ov=(a,b,k)=>Math.min(a[k+3],b[k+3])-Math.max(a[k],b[k]);
function geomCheck(items){
 const P=items.filter(i=>i.role==='product'),S=items.filter(i=>i.role==='shelf'),F=items.filter(i=>i.role==='fixture');const r={products:P.length,shelves:S.length};
 const dims=b=>[b[3]-b[0],b[4]-b[1],b[5]-b[2]];
 r.paper=P.filter(p=>Math.min(...dims(p.box))<.01).length;
 // 그물(0.5 m 칸)로 이웃만 견줌
 const cell=.5,G=new Map(),key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
 const all=P.map((p,i)=>({t:'p',i,b:p.box})).concat(S.map((s,i)=>({t:'s',i,b:s.box}))).concat(F.map((f,i)=>({t:'f',i,b:f.box})));
 for(const e of all)for(let x=Math.floor(e.b[0]/cell);x<=Math.floor(e.b[3]/cell);x++)for(let z=Math.floor(e.b[2]/cell);z<=Math.floor(e.b[5]/cell);z++){const k=x+','+z;if(!G.has(k))G.set(k,[]);G.get(k).push(e)}
 const near=b=>{const s=new Set();for(let x=Math.floor(b[0]/cell);x<=Math.floor(b[3]/cell);x++)for(let z=Math.floor(b[2]/cell);z<=Math.floor(b[5]/cell);z++)for(const e of G.get(x+','+z)||[])s.add(e);return [...s]};
 let pierce=0,float=0;const pierceEx=[],floatEx=[];
 const floorY=Math.min(...all.map(e=>e.b[1]));
 P.forEach((p,i)=>{const b=p.box;let rest=Math.abs(b[1]-floorY)<.005;
  for(const e of near(b)){if(e.t==='p'&&e.i===i)continue;const o=[ov(b,e.b,0),ov(b,e.b,1),ov(b,e.b,2)];
   if(e.t==='p'&&e.i<i)continue; // 상품끼리 한 번만
   if(e.t==='f')continue; // 진열장 몸통 상자는 상품을 감쌀 수 있어 관통은 판(shelf)·상품끼리만
   if(o[0]>.005&&o[1]>.005&&o[2]>.005){pierce++;if(pierceEx.length<8)pierceEx.push({a:i,b:(e.t==='s'?'선반 ':'상품 ')+e.i,mm:o.map(v=>Math.round(v*1000))})}}
  if(!rest)for(const e of near(b)){if(e.t==='p'&&e.i===i)continue;if(ov(b,e.b,0)>.002&&ov(b,e.b,2)>.002&&Math.abs(b[1]-e.b[4])<=.005){rest=true;break}}
  if(!rest){float++;if(floatEx.length<8)floatEx.push({i,y:+b[1].toFixed(3),at:[+((b[0]+b[3])/2).toFixed(2),+((b[2]+b[5])/2).toFixed(2)]})}});
 // 상품↔상품은 위에서 한 번, 상품↔선반은 상품 쪽에서 셈
 r.pierce=pierce;r.pierceEx=pierceEx;r.float=float;r.floatEx=floatEx;
 // 선반마다 줄 · 빈 칸 · 같은 색
 let slots=0,empty=0,run4=0;const runEx=[];
 S.forEach((s,si)=>{const b=s.box,ax=(b[3]-b[0])>=(b[5]-b[2])?0:2,dp=2-ax,len=b[ax+3]-b[ax];
  const on=P.filter(p=>Math.abs(p.box[1]-b[4])<=.005&&ov(p.box,b,0)>0&&ov(p.box,b,2)>0);if(!on.length){slots+=1;empty+=1;return}
  const w=med(on.map(p=>p.box[ax+3]-p.box[ax]));
  // 앞줄 = 깊이 방향 3 cm로 묶은 줄들
  const rows=[];for(const p of on.sort((x,y)=>x.box[dp]-y.box[dp])){const c=(p.box[dp]+p.box[dp+3])/2;let R=rows.find(q=>Math.abs(q.c-c)<.03);if(!R){R={c,ps:[]};rows.push(R)}R.ps.push(p)}
  // 빈 칸: 판 전체 길이를 덮는 상품 발자국 합(모든 줄 겹쳐서) 기준
  const iv=on.map(p=>[p.box[ax],p.box[ax+3]]).sort((x,y)=>x[0]-y[0]);const ctr=iv.map(v=>(v[0]+v[1])/2).sort((x,y)=>x-y);const gaps=[];for(let k=1;k<ctr.length;k++)gaps.push(ctr[k]-ctr[k-1]);
  const pitch=Math.max(w,med(gaps.filter(g=>g>w*.5))||w);
  let cur=b[ax],e=0;for(const v of iv){if(v[0]-cur>pitch)e+=Math.floor((v[0]-cur)/pitch);cur=Math.max(cur,v[1])}if(b[ax+3]-cur>pitch)e+=Math.floor((b[ax+3]-cur)/pitch);
  slots+=Math.max(1,Math.round(len/pitch));empty+=e;
  for(const R of rows){const ps=R.ps.sort((x,y)=>x.box[ax]-y.box[ax]);let n=1;for(let k=1;k<ps.length;k++){const adj=ps[k].box[ax]-ps[k-1].box[ax+3]<pitch;if(adj&&dE(ps[k].color,ps[k-1].color)<5){n++;if(n===4){run4++;if(runEx.length<8)runEx.push({shelf:si,color:ps[k].color,at:+((ps[k].box[0]+ps[k].box[3])/2).toFixed(2)})}}else n=1}}});
 r.slots=slots;r.empty=empty;r.emptyPct=slots?r1(empty/slots*100):0;r.run4=run4;r.runEx=runEx;
 return r;
}

// ---- 사진 붙이기(브라우저 캔버스) ----
async function compose(pg,left,right,file,title,circL,circR){
 const d=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64');
 const url=await pg.evaluate(async([a,b,t,cl,cr])=>{const ld=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s});const A=await ld(a),B=await ld(b);
  const H=40,c=document.createElement('canvas');c.width=A.width+B.width+12;c.height=Math.max(A.height,B.height)+H;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
  x.drawImage(A,0,H);x.drawImage(B,A.width+12,H);x.fillStyle='#222';x.font='bold 22px sans-serif';x.fillText('전: a15  '+t,8,28);x.fillText('후: p80',A.width+20,28);
  const ring=(ox,im,q)=>{q=q||[.5,.5,.32,.22];x.strokeStyle='#e00';x.lineWidth=5;x.beginPath();x.ellipse(ox+q[0]*im.width,H+q[1]*im.height,Math.max(20,q[2]*im.width),Math.max(20,q[3]*im.height),0,0,7);x.stroke()};
  ring(0,A,cl);ring(A.width+12,B,cr);return c.toDataURL('image/jpeg',.88)},[d(left),d(right),title,circL,circR]);
 fs.writeFileSync(file,Buffer.from(url.split(',')[1],'base64'));return file}
async function pixDiff(pg,a,b){const d=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64');
 return pg.evaluate(async([a,b])=>{const ld=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s});const A=await ld(a),B=await ld(b);if(A.width!==B.width||A.height!==B.height)return {size:false,pct:100};
  const g=im=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);return x.getImageData(0,0,c.width,c.height).data};const p=g(A),q=g(B);let n=0;
  for(let i=0;i<p.length;i+=4)if(Math.abs(p[i]-q[i])+Math.abs(p[i+1]-q[i+1])+Math.abs(p[i+2]-q[i+2])>24)n++;return {size:true,pct:Math.round(n/(p.length/4)*10000)/100}},[d(a),d(b)])}

let PORT=0;
if(process.argv.includes('--recheck')){ // 브라우저 없이 저장된 상자_*.json만 다시 계산: node tools/p80_check.js --recheck --out <폴더>
 for(const f of fs.readdirSync(OUT).filter(f=>/^상자_.*\.json$/.test(f))){const g=geomCheck(JSON.parse(fs.readFileSync(path.join(OUT,f),'utf8')));
  console.log(f,`종이 ${g.paper} · 빈 칸 ${g.emptyPct}% (${g.empty}/${g.slots}) · 뜸 ${g.float} · 관통 ${g.pierce} · 같은 색 4연속 ${g.run4}`,JSON.stringify({p:g.pierceEx.slice(0,3),f:g.floatEx.slice(0,3)}))}
 process.exit(0)}
if(process.argv.includes('--selftest')){ // 상자 계산 스스로 시험: 일부러 넣은 잘못을 다 잡는지
 const sh={role:'shelf',box:[0,.88,0,2,.9,.4]},it=[sh],C=['#5a1e2a','#2d3b25','#c8b48a','#1d2633','#7a5230'];let x=.01;
 for(let k=0;k<14;k++){if(k===6)x+=.55;it.push({role:'product',box:[x,.9,.15,x+.08,1.2,.23],color:k>=9&&k<=12?'#336699':C[k%5]});x+=.1}
 it.push({role:'product',box:[.02,.9,.3,.1,1.2,.305],color:'#aaaaaa'});            // 종이 한 장(5 mm)
 it.push({role:'product',box:[1.8,.95,.3,1.88,1.2,.38],color:'#bbbbbb'});          // 뜸(5 cm)
 it.push({role:'product',box:[.05,.9,.16,.13,1.2,.24],color:'#cccccc'});           // 관통(첫 병과 겹침)
 const g=geomCheck(it);console.log(JSON.stringify(g));
 const ok=g.paper===1&&g.float===1&&g.pierce>=1&&g.run4===1&&g.empty>=4;console.log(ok?'스스로 시험 통과':'스스로 시험 실패');process.exit(ok?0:1)}
(async()=>{fs.mkdirSync(OUT,{recursive:true});
 // 헤드리스 브라우저는 한 번에 1개(RULES 5장): 다른 브라우저 창이 2개 이상이거나 남은 메모리 3.5 GB 밑이면 기다림(최대 30분) — 같이 돌면 메모리 부족으로 페이지가 죽음
 for(let i=0;i<180;i++){let n=0;try{n=require('child_process').execSync("pgrep -fc 'chrom.*--type=renderer' || true").toString().trim()|0}catch(e){}const m=/MemAvailable:\s+(\d+)/.exec(fs.readFileSync('/proc/meminfo','utf8'));const av=m?+m[1]/1e3:9e3;if(n<=1&&av>3500)break;if(i%6===0)console.log('  다른 브라우저 기다림',n,'· 남은 메모리',Math.round(av),'MB');await new Promise(r=>setTimeout(r,10000))}
await new Promise(r=>srv.listen(0,'127.0.0.1',r));PORT=srv.address().port;let code=0;const errs=[];const R={load:require('os').loadavg()[0].toFixed(1),when:new Date(Date.now()+9*3600e3).toISOString().slice(0,16)+' KST',page:PAGE,base:BASE,view:'390x844 dsf'+DSF,cpuRate:RATE,gl:'swiftshader(소프트웨어) — 전후 비교용, 폰 실측 아님'};
 if(!fs.existsSync(path.join(ROOT,PAGE))){console.log('시범 페이지 없음:',PAGE);process.exit(2)}
 const {chromium}=require('playwright');const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
 try{const ctx=await br.newContext({viewport:VIEW,deviceScaleFactor:DSF,isMobile:true,hasTouch:true});await ctx.addInitScript(INIT);
  // 1) 시범 페이지에서 자리 목록·상품 상자 먼저
  let P=await openPage(ctx,PAGE,errs,'p80');R.p80Load={ok:P.ok,readyMs:P.readyMs,firstPaintMs:P.firstPaintMs,mbAtReady:r1(P.bytesAtReady/1e6)};
  if(!P.ok)throw new Error('p80 준비 안 됨(window.ready)');
  // 자리는 층을 열 때 생김 → 비었으면 B1·1F를 한 번씩 열어 채움
  const fsP=await firstScreen(P,'p80'); // 층 열기 전에 먼저 찍음(12/15 12:59 검사기 잘못 고침 — 자리 채우려 층을 먼저 열어 첫 화면이 바뀐 것처럼 보였음)
  let spots=await P.pg.evaluate(async()=>{if(window.P80&&P80.spots&&!P80.spots.length){__patchScene();for(const k of ['B1','1F']){try{await enterFloor(k)}catch(e){}}}return window.P80&&P80.spots&&P80.spots.length?JSON.parse(JSON.stringify(P80.spots)):null});R.spotsFrom=spots?'P80.spots':'검사기 대신 자리(1F 화장품 없음)';spots=spots||FALLBACK;
  const floors=[...new Set(spots.map(s=>s.floor))];
  const cdpP=await ctx.newCDPSession(P.pg);const dataP={};R.geom={};
  for(const fl of floors){dataP[fl]=await floorData(P,fl,spots.filter(s=>s.floor===fl),'p80',cdpP);
   for(const s of spots.filter(s=>s.floor===fl&&!s.of)){const it=await readItems(P.pg,s.id);fs.writeFileSync(path.join(OUT,`상자_${s.id}.json`),JSON.stringify(it.items));R.geom[s.id]={how:it.how,...geomCheck(it.items)}}}
  R.p80Load.mbTotal=r1(P.bytes()/1e6);
  // FPS는 페이지 하나씩(두 개를 같이 열면 메모리 부족으로 터짐 — 12/15 12:08 확인). 자리마다 3번씩 돌아가며 재고 가장 좋은 값
  const fpsAll=async(pg,cdp,data)=>{if(NOFPS)return;const F={};const ord=[...spots].sort((x,y)=>x.floor<y.floor?-1:x.floor>y.floor?1:0); // 층 바꾸기 줄이려고 층끼리 묶음
   const to=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
   for(const s of ord)for(let k=0;k<3;k++){const v=await to(fpsRound(pg,cdp,s.floor,s.pose,k?SEC:SEC/2),120000);if(v==null){console.log('  FPS 회차 시간 초과',s.id);await cdp.send('Emulation.setCPUThrottlingRate',{rate:1}).catch(()=>{})}(F[s.id]=F[s.id]||[]).push(v==null?0:v)}
   for(const s of spots){const o=data[s.floor]&&data[s.floor].spots&&data[s.floor].spots[s.id];if(o){o.fpsRounds=F[s.id].slice(1).concat([]);o.fps=Math.max(...o.fpsRounds)}}};
  await fpsAll(P.pg,cdpP,dataP);await P.pg.close();
  // 2) 바탕 a15 두 번(첫 화면 흔들림 = 바탕끼리 차이)
  let Q=await openPage(ctx,BASE,errs,'a15');R.a15Load={ok:Q.ok,readyMs:Q.readyMs,firstPaintMs:Q.firstPaintMs,mbAtReady:r1(Q.bytesAtReady/1e6)};
  const fsA=await firstScreen(Q,'a15');const cdpQ=await ctx.newCDPSession(Q.pg);const dataA={};
  for(const fl of floors)dataA[fl]=await floorData(Q,fl,spots.filter(s=>s.floor===fl),'a15',cdpQ);
  await fpsAll(Q.pg,cdpQ,dataA);
  await Q.pg.close();
  Q=await openPage(ctx,BASE,errs,'a15b');const fsA2=await firstScreen(Q,'a15b');await Q.pg.close();
  // 3) 사진·판정
  const tool=await ctx.newPage();
  const noise=await pixDiff(tool,fsA.shot,fsA2.shot),dif=await pixDiff(tool,fsA.shot,fsP.shot);
  R.first={a15:{draws:fsA.draws,tris:fsA.tris},p80:{draws:fsP.draws,tris:fsP.tris},pixDiffPct:dif.pct,noisePct:noise.pct};
  // 흔들림 허용: 삼각형 ±0.1%(움직이는 차·사람), 그림 차이 ≤ a15끼리 차이 + 0.3%
  R.first.ok=fsA.draws===fsP.draws&&Math.abs(fsA.tris-fsP.tris)<=fsA.tris*.001&&dif.pct<=noise.pct+.3;
  await compose(tool,fsA.shot,fsP.shot,path.join(OUT,'첫화면_전후.jpg'),'첫 화면(층 들어가기 전)',[.5,.5,.45,.4],[.5,.5,.45,.4]);
  R.floors={};R.spots={};
  for(const fl of floors){const a=dataA[fl],p=dataP[fl];R.floors[fl]={a15:{home:a.home,scene:a.scene,err:a.err},p80:{home:p.home,scene:p.scene,err:p.err}};
   if(a.home&&p.home){R.floors[fl].dDrawsHome=p.home.draws-a.home.draws;R.floors[fl].dTrisScene=(p.scene&&a.scene)?p.scene.tris-a.scene.tris:null}}
  for(const s of spots){const a=dataA[s.floor].spots&&dataA[s.floor].spots[s.id],p=dataP[s.floor].spots&&dataP[s.floor].spots[s.id];if(!a||!p){R.spots[s.id]={err:'못 잼'};continue}
   const o={title:TITLE[s.id]||s.id,pose:s.pose,a15:{draws:a.draws,tris:a.tris,fps:a.fps,fpsRounds:a.fpsRounds,scene:a.sceneHere&&a.sceneHere.tris},p80:{draws:p.draws,tris:p.tris,fps:p.fps,fpsRounds:p.fpsRounds,scene:p.sceneHere&&p.sceneHere.tris}};
   o.dDraws=p.draws-a.draws;o.dTris=p.tris-a.tris;o.dScene=(p.sceneHere&&a.sceneHere)?p.sceneHere.tris-a.sceneHere.tris:null;o.fpsRatio=(a.fps&&p.fps)?+(p.fps/a.fps).toFixed(3):null;
   o.photo=await compose(tool,a.shot,p.shot,path.join(OUT,`전후_${s.id}.jpg`),o.title,a.circle,p.circle);R.spots[s.id]=o}
  await tool.close();
  // 판정 표
  const J=[];const add=(n,ok,v)=>{J.push({n,ok,v});if(!ok)code=1};
  for(const id of ['wine','cosme','rack'])add(`${TITLE[id]}: 자리 있음`,spots.some(s=>s.id===id),spots.some(s=>s.id===id)?'O':'P80.spots에 없음');
  for(const s of spots.filter(s=>!s.of)){const g=R.geom[s.id]||{};const t=TITLE[s.id]||s.id;
   if(!g.products){add(`${t}: 상품 상자 읽기`,false,`상품 0개(${g.how}) — P80.items 또는 userData.p80 필요`);continue}
   add(`${t}: 종이 한 장 0`,g.paper===0,`${g.paper}/${g.products}`);add(`${t}: 빈 칸 ≤15%`,g.emptyPct<=15,`${g.emptyPct}% (${g.empty}/${g.slots}칸, 선반 ${g.shelves})`);
   add(`${t}: 뜸 0`,g.float===0,String(g.float));add(`${t}: 관통 0`,g.pierce===0,String(g.pierce));add(`${t}: 같은 색 4개 연속 0`,g.run4===0,String(g.run4))}
  for(const s of spots){const o=R.spots[s.id];const t=TITLE[s.id]||s.id;if(o.err){add(`${t}: 속도 재기`,false,o.err);continue}
   add(`${t}: 그리기 증가 ≤ +20`,o.dDraws<=20,`${o.a15.draws} → ${o.p80.draws} (${o.dDraws>=0?'+':''}${o.dDraws})`);
   add(`${t}: 가까이 화면 삼각형 ≤ 12만`,o.p80.tris<=120000,`${o.p80.tris} (늘어난 양 ${o.dTris>=0?'+':''}${o.dTris})`);
   if(!NOFPS){const mr=med(o.p80.fpsRounds||[0])/(med(o.a15.fpsRounds||[1])||1);o.fpsRatioMed=+mr.toFixed(3);
    // 기계가 바쁘면(다른 직원 일) 같은 페이지끼리도 ±30% 흔들림 → 가장 좋은 값과 가운데 값이 둘 다 90% 밑일 때만 X
    add(`${t}: FPS ≥ a15의 90%`,o.fpsRatio!=null&&(o.fpsRatio>=.9||mr>=.9),`${o.a15.fps} → ${o.p80.fps} (가장 좋은 값 ${o.fpsRatio!=null?Math.round(o.fpsRatio*100):'-'}%, 가운데 ${Math.round(mr*100)}%, 회차 a15 ${o.a15.fpsRounds} / p80 ${o.p80.fpsRounds}, 기계 부하 ${R.load})`)}}
  for(const fl of floors){const f=R.floors[fl];if(f.dDrawsHome==null){add(`${fl} 층 기본 화면`,false,'못 잼');continue}add(`${fl} 층 기본 화면 그리기 증가 ≤ +20`,f.dDrawsHome<=20,`${f.a15.home.draws} → ${f.p80.home.draws}`)}
  add('첫 화면(층 밖) 변화 0',R.first.ok,`그리기 ${R.first.a15.draws}→${R.first.p80.draws} · 삼각형 ${R.first.a15.tris}→${R.first.p80.tris} · 그림 차이 ${R.first.pixDiffPct}% (a15끼리 ${R.first.noisePct}%)`);
  const bad=errs.filter(e=>!IGNORE.some(r=>r.test(e)));add('콘솔·페이지 오류 0',bad.length===0,bad.length?bad.slice(0,3).join(' | '):'0');
  R.judge=J;R.errors=bad.slice(0,20);R.pass=code===0;
  fs.writeFileSync(path.join(OUT,'결과.json'),JSON.stringify(R,null,1)+'\n');
  const md=[`# p80 시범 자동 검사 ${R.when}`,`- 시범 ${PAGE} / 바탕 ${BASE} · ${R.view} · CPU ${RATE}배 감속 · ${R.gl}`,`- 자리: ${R.spotsFrom}`,
   `- 첫 화면 준비: a15 ${r1(R.a15Load.readyMs/1000)} s(${R.a15Load.mbAtReady} MB) → p80 ${r1(R.p80Load.readyMs/1000)} s(${R.p80Load.mbAtReady} MB, 다 받음 ${R.p80Load.mbTotal} MB)`,
   ...floors.map(fl=>{const f=R.floors[fl];return `- ${fl} 층 전체 삼각형(보이는 메시 합, 층 기본 화면): a15 ${f.a15.scene&&f.a15.scene.tris} → p80 ${f.p80.scene&&f.p80.scene.tris} (늘어난 양 ${f.dTrisScene})`}),
   ...spots.map(s=>{const o=R.spots[s.id];return o.err?`- ${s.id}: ${o.err}`:`- ${o.title} 자리: 층 전체(이 자리 LOD) ${o.a15.scene} → ${o.p80.scene} (늘어난 양 ${o.dScene}) · 화면 틀 삼각형 ${o.a15.tris} → ${o.p80.tris} · 사진 ${path.basename(o.photo)}`}),
   '','| 판정 | O/X | 값 |','|---|---|---|',...J.map(j=>`| ${j.n} | ${j.ok?'O':'X'} | ${j.v} |`),'',`**${R.pass?'모두 O':'X 있음'}**`];
  fs.writeFileSync(path.join(OUT,'결과.md'),md.join('\n')+'\n');console.log(md.join('\n'));console.log('썼음:',OUT)}
 catch(e){console.error('검사 도구 실패:',e&&e.stack||e);code=2;try{fs.writeFileSync(path.join(OUT,'결과.json'),JSON.stringify({...R,fatal:String(e&&e.message||e),errors:errs.slice(0,20)},null,1))}catch(x){}}
 finally{await br.close().catch(()=>{});srv.close()}
 // 페이지가 메모리 부족으로 죽었으면(다른 직원 브라우저와 겹침) 1분 쉬고 처음부터 다시(최대 4번)
 const tries=+(process.env.P80_TRY||1);
 if(code===2&&tries<4&&/crashed|Target closed|closed/i.test(String((()=>{try{return JSON.parse(fs.readFileSync(path.join(OUT,'결과.json'),'utf8')).fatal}catch(e){return ''}})()))){
  console.log(`  페이지 죽음 → 60초 뒤 다시(${tries+1}/4)`);await new Promise(r=>setTimeout(r,60000));
  const r=require('child_process').spawnSync(process.execPath,process.argv.slice(1),{stdio:'inherit',env:{...process.env,P80_TRY:String(tries+1)}});process.exit(r.status)}
 process.exit(code)})();
