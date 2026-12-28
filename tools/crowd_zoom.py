"""사람이 가장 많은 자리를 바로 확대할 때 한 장에 몰리는 일을 잼 (12/28 도안팀: 7층 22명 자리에서 확대 1초 뒤 끊김 4/4)
  PT=8977 DPR=3 python3 tools/crowd_zoom.py 7F 1F …     R=4.8(반경 m) · Q=주소 덧붙임 · SEC=8(보는 초) · HEADED=1 CHROME_EXE=… 진짜 그래픽카드
장마다: 걸린 ms, 그리기 수, 세모(만), 꼭짓점 셈(만), 올린 버퍼·부분 버퍼(길이 0 은 통째로 셈)·그림 MB, 새로 만든 셰이더, 처음 쓴 셰이더. 큰 장 6개와 무엇이 많이 올렸/그렸나"""
import sys,os,json
from playwright.sync_api import sync_playwright
E=os.environ.get
JS='''(()=>{const P=WebGL2RenderingContext.prototype,Z=()=>({draw:0,tri:0,buf:0,sub:0,tex:0,link:0,first:0,by:{}}),M=window.CZ={on:false,rows:[],who:[],gl:[],now:null},seen=new WeakSet();let c=Z(),cur=null
const nm=()=>{const o=M.now;if(!o)return '(준비)';const n=[];for(let q=o;q&&n.length<2;q=q.parent)if(q.name)n.push(q.name.slice(0,26));return n.join('<')||o.type},add=(k,v)=>{const n=k&&!M.now&&v>3e5&&M.on?'(준비) '+(new Error).stack.split('\\n').slice(3,9).map(x=>(x.match(/([\\w.-]+\\.js|index\\.html)[^:]*:(\\d+)/)||[]).slice(1).join(':')).filter(x=>x&&!/^index.html:16\\d$/.test(x)).slice(0,3).join('<'):nm(),q=c.by[n]??=[0,0];q[k]+=v}
const w=(n,f)=>{const o=P[n];P[n]=function(...a){const r=o.apply(this,a);try{f(a)}catch(e){}return r}},sz=s=>(s?.videoWidth||s?.width||0)*(s?.videoHeight||s?.height||0)*4
const tri=(n,i=1)=>{c.draw++;c.tri+=n*i/3;add(0,n*i/3);if(cur&&!seen.has(cur)){seen.add(cur);c.first++;const t=M.now;if(M.on)M.who.push(nm()+' / '+(t?.material?.name||t?.material?.type||''))}}
w('bufferData',a=>{const n=typeof a[1]==='number'?a[1]:a[1]?.byteLength||0;c.buf+=n;add(1,n)});w('bufferSubData',a=>{const n=a[4]?a[4]*(a[2].BYTES_PER_ELEMENT||1):a[2]?.byteLength||0;c.sub+=n;add(1,n)})
w('texImage2D',a=>{const n=a.length>8?(a[8]?a[8].byteLength||0:0):sz(a[5]);c.tex+=n;add(1,n)});w('texSubImage2D',a=>{const n=a.length>7?Math.min(a[8]?.byteLength||1e12,a[4]*a[5]*16):sz(a[6]);c.tex+=n;add(1,n)});w('linkProgram',()=>{c.link++});const U=P.useProgram;P.useProgram=function(p){cur=p;return U.call(this,p)}
w('drawElements',a=>tri(a[1]));w('drawArrays',a=>tri(a[2]));w('drawElementsInstanced',a=>tri(a[1],a[4]));w('drawArraysInstanced',a=>tri(a[2],a[3]))
const G=P.getExtension;P.getExtension=function(n){const x=G.call(this,n);if(x&&n==='WEBGL_multi_draw'&&!x.cz){x.cz=1;const a=x.multiDrawElementsInstancedWEBGL,b=x.multiDrawElementsWEBGL;x.multiDrawElementsInstancedWEBGL=function(...v){const r=a.apply(x,v);{let n=0;for(let i=0;i<v[8];i++)n+=v[1][v[2]+i]*v[6][v[7]+i];tri(n)}return r};x.multiDrawElementsWEBGL=function(...v){const r=b.apply(x,v);{let n=0;for(let i=0;i<v[6];i++)n+=v[1][v[2]+i];tri(n)}return r}}return x}
let last=performance.now();const beat=()=>{const n=performance.now();if(M.on){M.rows.push({ms:Math.round(n-last),t:Math.round(n-M.t0),...c})}c=Z();last=n;requestAnimationFrame(beat)};requestAnimationFrame(beat)
for(const k of ['webglcontextlost','webglcontextrestored'])document.addEventListener(k,()=>M.gl.push([k.slice(12),Math.round(performance.now()-(M.t0||0))]),true)})()'''
head=E('HEADED')=='1';bad=0
with sync_playwright() as w:
  exe=E('CHROME_EXE');b=w.chromium.launch(headless=not head,args=[] if head else ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'],**({'executable_path':exe} if exe else {}))
  for f in sys.argv[1:] or ['7F']:
    p=b.new_page(viewport={'width':412,'height':915},device_scale_factor=float(E('DPR','3')));p.set_default_timeout(400000);p.on('pageerror',lambda e:print('오류',str(e)[:200],flush=True));p.add_init_script(JS)
    p.goto(f"http://127.0.0.1:{E('PT','8977')}/{E('D','a26')}/index.html?people=1"+E('Q',''),wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
    p.evaluate('()=>{const d=R.renderBufferDirect;R.renderBufferDirect=function(c,s,g,m,o,q){CZ.now=o;try{return d.call(this,c,s,g,m,o,q)}finally{CZ.now=null}}}')
    p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(6000)
    n=p.evaluate('''([r,k])=>{const s=People6.live.sim,L=s.active.filter(a=>a.f===s.frames[k]).map(a=>[a.rx,a.ry]);let b=[0,0,0];for(const [x,z] of L){const n=L.filter(q=>Math.hypot(q[0]-x,q[1]-z)<r).length;if(n>b[0])b=[n,x,z]}
      const q=readPose();finishInertia();armed=false;q[0]=b[1];q[2]=b[2];q[5]=r*2;CZ.rows=[];CZ.who=[];CZ.t0=performance.now();CZ.on=true;setPose(q);dirty=true;return [L.length,...b.map(v=>+v.toFixed(1))]}''',[float(E('R','4.8')),f])
    p.wait_for_timeout(int(float(E('SEC','8'))*1000));r=p.evaluate('()=>{CZ.on=false;return {rows:CZ.rows,who:CZ.who,gl:CZ.gl,문:{문:GPU46.stats.gate,첫그리기:GPU46.stats.first},lost:R6Health.lost||R6Health.stopped}}')
    R=r['rows'];print(f"== {f} 사람 {n[0]}명, 반경 {E('R','4.8')} m 안 {n[1]}명 · 장 {len(R)} · 끊김 {r['gl'] or '없음'} · 문 {json.dumps(r['문'],ensure_ascii=False)}");bad|=bool(r['gl'])
    print('  처음 쓴 셰이더',len(r['who']),r['who'][:14])
    for key,name in (('ms','오래 걸린 장'),('up','많이 올린 장'),('tri','세모 많은 장')):
      print('  '+name)
      for x in sorted(R,key=lambda x:-(x['buf']+x['sub']+x['tex'] if key=='up' else x[key]))[:4]:
        top=sorted(x['by'].items(),key=lambda v:-v[1][0 if key=='tri' else 1])[:6];print(f"    {x['t']:6} ms째 {x['ms']} ms · 그리기 {x['draw']} · 세모 {x['tri']/1e4:.0f}만 · 버퍼 {x['buf']/1e6:.1f}+{x['sub']/1e6:.1f} MB · 그림 {x['tex']/1e6:.1f} MB · 셰이더 {x['link']}/{x['first']} | "+', '.join(f"{k} {v[0]/1e4:.0f}만 {v[1]/1e6:.1f}MB" for k,v in top))
    sys.stdout.flush();p.close()
  b.close()
sys.exit(bad)
