// 성능 자(tools/dept_fps.js) — 2026-12-15 본계정(14차 AI 회의 결론 단계 0 "성능 재는 도구").
// 폰 크기 390×844 · CPU 4배 감속(크롬 CDP) · 60초 동안 재서 JSON으로 남김: 평균 FPS·1% 최저 FPS·그리기 수·삼각형·AI 엔진 틱 ms(DEPT_AI.perf).
//  그리기·삼각형은 WebGL draw 함수를 직접 세서(three.js 아닌 ChatGPT 판도 같은 자로 잼) 틀마다 모아 중간값·최댓값.
//  헤드리스 브라우저는 한 번에 1개(RULES 5장). 소프트웨어 GL(swiftshader)이라 숫자는 '같은 자로 전후 비교'용 — 폰 실측은 따로.
// 쓰는 법(저장소 맨 위에서):
//  node tools/dept_fps.js                              본판 index.html 공장 기본 화면
//  node tools/dept_fps.js --floor B5 --ai              본판 B5 층 보기 + ?ai=1(움직임 켬)
//  node tools/dept_fps.js --page lab/gpt/a13/index.html ChatGPT 판(첫 화면 그대로)
//  고를 것: --sec 60 · --rate 4(감속 배수, 1 = 감속 없음) · --out <파일.json>(기본 docs/dept/ai/fps/<이름>.json) · --label <이름> · --shot <사진.png>
//  --close: 층 보기에서 첫 전실 가까이(사진용, 기본 카메라와 달라 비교 금지)
//  --base <기준.json>: 기준과 비교해 그리기 +15 초과·FPS 90% 미만이면 끝 코드 1(회의 결론 기준).
'use strict';
const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..');
const A=process.argv.slice(2);const arg=(k,d)=>{const i=A.indexOf(k);if(i<0)return d;const v=A[i+1];A.splice(i,2);return v};const flag=k=>{const i=A.indexOf(k);if(i<0)return false;A.splice(i,1);return true};
const PAGE=arg('--page','index.html'),FLOOR=arg('--floor',null),SEC=+arg('--sec',60),RATE=+arg('--rate',4),BASE=arg('--base',null),SHOT=arg('--shot',null);const AIQ=flag('--ai'),CLOSE=flag('--close');
const LABEL=arg('--label',(PAGE==='index.html'?'본판':PAGE.replace(/^lab\/gpt\//,'').replace(/\/index\.html$/,'').replace(/[\/]/g,'_'))+(FLOOR?'_'+FLOOR:'_기본')+(AIQ?'_ai':'')+(CLOSE?'_가까이':''));
const OUT=arg('--out',path.join(ROOT,'docs/dept/ai/fps',LABEL+'.json'));
const IGNORE=[/GL Driver Message/,/GPU stall/,/pretendard/i,/jsdelivr/,/ERR_TUNNEL_CONNECTION_FAILED/,/Failed to load resource/];

// 본판은 시험 페이지로(three.js = vendor 사본, 막힌 웹폰트 뺌 — dept_gate_browser.make_page와 같음)
let TMP=null,url=PAGE;
if(PAGE==='index.html'){let s=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
 for(const a of ['https://cdn.jsdelivr.net/npm/three@0.147.0/build/','https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/','https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/loaders/','https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/utils/'])s=s.split(a).join('vendor/');
 s=s.replace(/<link[^>]*pretendard[^>]*>/g,'').replace("$('load').remove();","window.__R=R;window.__c=[cam,ctl];$('load').remove();");
 TMP='.fps_test.html';fs.writeFileSync(path.join(ROOT,TMP),s);url=TMP}

// 작은 정적 서버
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.glb':'model/gltf-binary','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.css':'text/css','.mp4':'video/mp4','.woff2':'font/woff2','.cjs':'text/javascript'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=path.join(ROOT,u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
 r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});

// 페이지에 먼저 넣는 자: WebGL draw 세기 + 틀마다 모으기
const INIT=`(()=>{const W=window;W.__fp={calls:0,tris:0};const cnt=(mode,n,inst)=>{W.__fp.calls++;if(mode===4)W.__fp.tris+=(n/3)*(inst||1);else if(mode===5||mode===6)W.__fp.tris+=Math.max(0,n-2)*(inst||1)};
 for(const P of [W.WebGLRenderingContext&&W.WebGLRenderingContext.prototype,W.WebGL2RenderingContext&&W.WebGL2RenderingContext.prototype]){if(!P)continue;
  const de=P.drawElements,da=P.drawArrays;P.drawElements=function(m,c,t,o){cnt(m,c,1);return de.call(this,m,c,t,o)};P.drawArrays=function(m,f,c){cnt(m,c,1);return da.call(this,m,f,c)};
  if(P.drawElementsInstanced){const f=P.drawElementsInstanced;P.drawElementsInstanced=function(m,c,t,o,n){cnt(m,c,n);return f.call(this,m,c,t,o,n)}}
  if(P.drawArraysInstanced){const f=P.drawArraysInstanced;P.drawArraysInstanced=function(m,a,c,n){cnt(m,c,n);return f.call(this,m,a,c,n)}}}
 W.__fpRec=null;W.__fpStart=()=>{const R={t:[],c:[],tr:[]};W.__fpRec=R;let last=-1;W.__fp.calls=0;W.__fp.tris=0;const f=ts=>{if(W.__fpRec!==R)return;if(last>=0){R.t.push(ts-last);R.c.push(W.__fp.calls);R.tr.push(W.__fp.tris)}last=ts;W.__fp.calls=0;W.__fp.tris=0;requestAnimationFrame(f)};requestAnimationFrame(f);
  try{W.DEPT_AI&&W.DEPT_AI.perfReset&&W.DEPT_AI.perfReset()}catch(e){}};
 W.__fpStop=()=>{const R=W.__fpRec;W.__fpRec=null;let ai=null;try{const p=W.DEPT_AI&&W.DEPT_AI.perf;if(p&&p[2])ai={avgMs:p[1]/p[2],maxMs:p[3],frames:p[2]}}catch(e){}return{t:R.t,c:R.c,tr:R.tr,ai}}})()`;

const med=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[Math.floor(b.length/2)]:0};
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const port=srv.address().port;let code=0;
 const {chromium}=require('playwright');const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 try{const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});await ctx.addInitScript(INIT);const pg=await ctx.newPage();const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));pg.on('console',m=>{if(m.type()==='error')errs.push('C:'+m.text())});
  const q=['sharedurl=off'];if(FLOOR)q.push('try='+FLOOR);if(AIQ)q.push('ai=1');const t0=Date.now();
  await pg.goto(`http://127.0.0.1:${port}/${url}?${q.join('&')}`,{timeout:180000});
  // 다 열릴 때까지(본판 = __R 생김, 그 밖 = 그림 틀이 돎) 기다림
  if(TMP){await pg.waitForFunction('()=>!!window.__R',null,{timeout:180000,polling:500});await pg.waitForTimeout(8000)}else await pg.waitForTimeout(30000);
  const loadS=(Date.now()-t0)/1000;
  if(FLOOR&&TMP){const k=await pg.evaluate(n=>DEPT.NAMES.indexOf(n),FLOOR);if(k<0)throw new Error('층 없음 '+FLOOR);
   await pg.evaluate(()=>{const [cam,ctl]=__c;ctl.target.set(300,0,-15);const o=new cam.position.constructor(46,50,48).setLength(83);cam.position.copy(ctl.target).add(o);cam.zoom=.7;cam.updateProjectionMatrix();ctl.update()});await pg.waitForTimeout(1200);
   await pg.evaluate(([n,k])=>{DEPT.READY.add(n);FLOORVIEW.sel=k},[FLOOR,k]);await pg.waitForFunction(n=>DEPT.cur===n,FLOOR,{timeout:120000,polling:500});await pg.waitForTimeout(8000);
   if(CLOSE){/* --close: 전실 가까이 위에서(움직임이 보이게 — 기본 카메라와 숫자 비교는 안 됨) */const c=await pg.evaluate(()=>{const e=DEPT_AI.cur&&DEPT_AI.cur.eng;const S=e&&(e.S||e.doors&&e.doors.S);const p=S&&S.pairs&&S.pairs[0];return p?[p.p0[0],DEPT_FLOORS[DEPT.cur].y,p.p0[1]]:null});
    if(c)await pg.evaluate(c=>{const [cam,ctl]=__c;ctl.target.set(c[0],c[1]+1,c[2]);const o=new cam.position.constructor(20,40,20).setLength(83);cam.position.copy(ctl.target).add(o);cam.zoom=2.2;cam.updateProjectionMatrix();ctl.update()},c);await pg.waitForTimeout(2000)}}
  const cdp=await ctx.newCDPSession(pg);if(RATE>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:RATE});
  await pg.evaluate('window.__fpStart()');await pg.waitForTimeout(SEC*1000);const R=await pg.evaluate('window.__fpStop()');
  if(RATE>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
  if(SHOT){fs.mkdirSync(path.dirname(SHOT),{recursive:true});await pg.screenshot({path:SHOT})}
  const ft=R.t,tot=ft.reduce((a,x)=>a+x,0),fps=ft.length*1000/(tot||1);const worst=[...ft].sort((a,b)=>b-a);const n1=Math.max(1,Math.floor(ft.length/100));const low1=1000/(worst.slice(0,n1).reduce((a,x)=>a+x,0)/n1||1);
  const half=Math.floor(ft.length/2),fA=half*1000/(ft.slice(0,half).reduce((a,x)=>a+x,0)||1),fB=(ft.length-half)*1000/(ft.slice(half).reduce((a,x)=>a+x,0)||1);
  const DC=[],TR=[];for(let k=0;k<R.c.length;k++)if(R.c[k]>0){DC.push(R.c[k]);TR.push(R.tr[k])}
  const bad=errs.filter(e=>!IGNORE.some(r=>r.test(e)));
  const out={label:LABEL,page:PAGE,floor:FLOOR,ai:AIQ,when:new Date().toISOString(),view:'390x844 dpr1',cpuRate:RATE,sec:SEC,gl:'swiftshader(소프트웨어)',loadS:+loadS.toFixed(1),
   frames:ft.length,fps:+fps.toFixed(2),low1:+low1.toFixed(2),fpsFirstHalf:+fA.toFixed(2),fpsSecondHalf:+fB.toFixed(2),
   draws:{med:med(DC),max:Math.max(0,...DC)},tris:{med:Math.round(med(TR)),max:Math.round(Math.max(0,...TR))},renderedFrames:DC.length,/* 그린 틀만(안 그린 틀 = 0 뺌 — 필요할 때만 그리는 판 대비) */
   engine:R.ai?{avgMs:+R.ai.avgMs.toFixed(3),maxMs:+R.ai.maxMs.toFixed(3),frames:R.ai.frames}:null,errors:bad.slice(0,20)};
  if(BASE){const B=JSON.parse(fs.readFileSync(BASE,'utf8'));out.vsBase={base:path.basename(BASE),dDraws:out.draws.med-B.draws.med,dTris:out.tris.med-B.tris.med,fpsRatio:+(out.fps/B.fps).toFixed(3)};
   if(out.vsBase.dDraws>15||out.vsBase.fpsRatio<.9)code=1}
  if(bad.length)code=1;
  fs.mkdirSync(path.dirname(OUT),{recursive:true});fs.writeFileSync(OUT,JSON.stringify(out,null,1)+'\n');
  console.log(`== 성능 자 ${LABEL}: FPS ${out.fps} (1% 최저 ${out.low1}, 앞/뒤 ${out.fpsFirstHalf}/${out.fpsSecondHalf}) · 그리기 ${out.draws.med}(최대 ${out.draws.max}) · 삼각형 ${out.tris.med}(최대 ${out.tris.max}) · 엔진 ${out.engine?out.engine.avgMs+' ms(최대 '+out.engine.maxMs+')':'-'} · 오류 ${bad.length} · 열림 ${out.loadS} s`);
  if(out.vsBase)console.log(`   기준 대비: 그리기 ${out.vsBase.dDraws>=0?'+':''}${out.vsBase.dDraws} · 삼각형 ${out.vsBase.dTris>=0?'+':''}${out.vsBase.dTris} · FPS ${Math.round(out.vsBase.fpsRatio*100)}%`);
  if(bad.length)console.log('   오류:',bad.slice(0,5).join(' | '));
  console.log('   썼음:',path.relative(ROOT,OUT))}
 catch(e){console.error('성능 자 실패:',e&&e.message||e);code=2}
 finally{await b.close();srv.close();if(TMP)try{fs.unlinkSync(path.join(ROOT,TMP))}catch(e){}}
 process.exit(code)})();
