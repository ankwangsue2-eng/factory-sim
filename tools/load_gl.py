"""층 뜨는 시간 깊이 보기: python3 tools/load_gl.py <나올 폴더> <층…>   그래픽 명령(셰이더 잇기·그림 올리기)·화면 기다림·사람 준비가 몇 번, 몇 초, 누가 불렀는지 적음. Q='&a=1' 로 주소 덧붙임, FROM=층 이면 그 층을 먼저 연 뒤 옮겨 감(층→층)"""
import sys,os,json
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');res={};frm=os.environ.get('FROM')
HOOK='''()=>{const S=window.__gl={},cut=l=>l.trim().replace(/^at /,'').replace(/\\(?https?:\\/\\/[^/]+\\/a26\\//,'(').replace(/\\?[vt]=[^:]+/,'')
 const wrap=(P,n,min)=>{const f=P[n];if(!f)return;P[n]=function(...a){const t=performance.now(),r=f.apply(this,a),d=performance.now()-t,s=(S[n]??={n:0,ms:0,by:{}});s.n++;s.ms+=d
  if(d>=min){const st=new Error().stack.split('\\n').slice(2).map(cut).filter(l=>!/index\\.html[^:]*:127:|__gl|<anonymous>:/.test(l)).slice(0,n==='linkProgram'?5:3).join(' < '),b=(s.by[st]??=[0,0]);b[0]++;b[1]+=d}return r}}
 for(const n of ['getProgramInfoLog','linkProgram','compileShader','getProgramParameter','getUniformLocation','getActiveUniform','getShaderInfoLog','texSubImage2D','texImage2D','texStorage2D','bufferData','bufferSubData','readPixels','generateMipmap','finish','getError','drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])wrap(WebGL2RenderingContext.prototype,n,n==='linkProgram'?0:3)
 for(const n of ['getImageData','drawImage','fillText','measureText','putImageData'])wrap(CanvasRenderingContext2D.prototype,n,3)
 wrap(HTMLCanvasElement.prototype,'toDataURL',0);wrap(HTMLCanvasElement.prototype,'toBlob',0)
 const W=window.__wait={};const aw=(o,n,label)=>{const f=o?.[n];if(!f)return;o[n]=function(...a){const t=performance.now(),r=f.apply(this,a),e=()=>{const s=(W[label]??=[0,0]);s[0]++;s[1]+=performance.now()-t};if(r?.then)r.then(e,e);else e();return r}}
 aw(boot,'frame','화면 기다림');aw(Life20,'settle','사람 몸 기다림');aw(Life20,'onFloor','사람 만들기');aw(window.Restroom33,'load','화장실 자료');aw(window.R19Art,'open','매장 그림');aw(window.TONE26,'ready','색 맞춤');aw(Loader18,'run','묶음 열기');aw(Loader18,'load','묶음 하나');aw(Loader18,'stage','그림 올리기');aw(boot,'compile','셰이더 미리');aw(boot,'warm','미리 올리기');aw(document.fonts,'load','글꼴')
 for(const n of ['createCinema','createFoodHall','createParking']){const f=window[n];if(f)window[n]=function(...a){const t=performance.now(),b=f.apply(this,a),s=(W[n]??=[0,0]);s[0]++;s[1]+=performance.now()-t;aw(b,'init','층 init');return b}}
 const R6=R6Health.watch.bind(R6Health);window.__m=[];R6Health.watch=(s,...x)=>{__m.push([s,performance.now()]);return R6(s,...x)};performance.clearResourceTimings()
 window.__lt=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())__lt.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({entryTypes:['longtask']})}catch{}
}'''
RUN='''async k=>{const t=performance.now(),p0=(window.__R||{}).n;await enterFloor(k);const e=performance.now(),RS=performance.getEntriesByType('resource')
 const top=o=>Object.fromEntries(Object.entries(o).map(([n,s])=>[n,{n:s.n,s:+(s.ms/1000).toFixed(2),by:Object.entries(s.by).sort((a,b)=>b[1][1]-a[1][1]).slice(0,7).map(([k,v])=>[v[0],+(v[1]/1000).toFixed(2),k])}]).filter(([n,s])=>s.s>=.02||n==='linkProgram').sort((a,b)=>b[1].s-a[1].s))
 return {total:+((e-t)/1000).toFixed(2),marks:__m.filter(([s])=>!/자료 \\d/.test(s)).map(([s,x])=>[s,+((x-t)/1000).toFixed(2)]),wait:Object.fromEntries(Object.entries(__wait).map(([k,v])=>[k,[v[0],+(v[1]/1000).toFixed(2)]])),gl:top(__gl),packs:Loader18.record.filter(r=>r.ms>40).map(r=>[r.id,r.ms]),long:__lt.filter(([s,d])=>s>=t&&d>120).map(([s,d])=>[+((s-t)/1000).toFixed(2),d]),files:RS.length,kb:Math.round(RS.reduce((s,x)=>s+x.encodedBodySize,0)/1024),net:RS.filter(x=>x.duration>60).map(x=>[x.name.split('/').slice(-2).join('/').split('?')[0],Math.round(x.startTime-t),Math.round(x.duration)]).slice(0,40),mem:window.ANSMemory?.info?.().shaders,progs:R.info.programs.length,prog:window.__progDump?R.info.programs.map(p=>{const g=R.getContext(),sh=g.getAttachedShaders(p.program)||[],h=x=>{let v=0;for(let i=0;i<x.length;i++)v=(v*31+x.charCodeAt(i))|0;return (v>>>0).toString(36)};return {n:p.name,used:p.usedTimes,src:sh.map(q=>{const t=g.getShaderSource(q)||'';return h(t)+':'+t.length}),key:p.cacheKey.split(',').map(x=>x.length>60?'#'+h(x)+':'+x.length+':'+x.slice(0,50).replace(/\s+/g,' '):x).join(',')}}):undefined}}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':200,'height':300});p.set_default_timeout(400000);errs=[];p.on('pageerror',lambda e:errs.append(str(e)[:200]))
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/'+os.environ.get('DIR','a26')+'/index.html?people=1'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(int(os.environ.get('REST','5000')))
    if frm:p.evaluate('async k=>{await enterFloor(k)}',frm);p.wait_for_timeout(3000)
    p.evaluate(HOOK);p.evaluate('v=>{window.__progDump=v;window.__p0=R.info.programs.length}',bool(os.environ.get('PROG')));r=p.evaluate(RUN,f);r['err']=errs;res[f]=r;print(f,r['total'],r['marks'],r['wait'],flush=True);p.close()
  b.close()
json.dump(res,open(f"{out}/깊이_{(frm+'→') if frm else ''}{'_'.join(sys.argv[2:])}{os.environ.get('TAG','')}.json",'w'),ensure_ascii=False,indent=1)
