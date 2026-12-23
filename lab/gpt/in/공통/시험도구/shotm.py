"""python3 shot.py <old|new> jobs.json [sim=Z] [쿼리] — 순서 기다림. new=합친 작업 폴더, old=같은 폴더에서 바뀐 파일만 옛것"""
import sys,json,time,functools,http.server,threading,os,subprocess
from playwright.sync_api import sync_playwright
PLAN=[a.split(':') for a in sys.argv[1].split(',')];W=PLAN[0][0];sim='Z';q=''
R='/home/claude/ws/wt_b1/lab/gpt';OUT='/tmp/s45/shots/'
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(s,*a):pass
 def translate_path(s,p):
  r=super().translate_path(p)
  if W!='new':
   k=r.split('/a26/',1)[-1]
   if os.path.isfile('/tmp/s45/'+W+'/'+k):return '/tmp/s45/'+W+'/'+k
  return r
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=srv.serve_forever,daemon=True).start()
def busy():return subprocess.run("ps -eo args | grep -c '[c]hrome-linux64/chrome --'",shell=True,capture_output=True,text=True).stdout.strip()!='0'
k=0;t0=time.time()
while k<2:k=0 if busy() else k+1;time.sleep(.12)
print('기다림',round(time.time()-t0),'초',flush=True)
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
P=lambda *a:print(*a,flush=True)
CNT="async()=>{const g=WebGL2RenderingContext.prototype,o={};let c=0,t=0;const F=[];for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){o[k]=g[k];g[k]=function(m,...a){c++;const e=k.startsWith('drawE'),n=e?a[0]:a[1],s=k.endsWith('Instanced')?a[a.length-1]:1;if(m===4)t+=n/3*s;return o[k].call(this,m,...a)}}try{for(let i=0;i<4;i++){c=t=0;const q=readPose();q[3]+=1e-4*(i+1);setPose(q);dirty=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));F.push([c,Math.round(t)])}}finally{Object.assign(g,o)};return F.sort((a,b)=>b[1]-a[1])[0]}"
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--js-flags=--expose-gc','--enable-precise-memory-info'])
 for W,JF in PLAN:
  jobs=json.load(open(JF));P('=== ',W)
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True,color_scheme='dark' if sim!='Z' else 'light');p.set_default_timeout(300000)
  p.add_init_script(f"window.__sim='{sim}';"+open('/tmp/mg/sim.js').read())
  p.on('pageerror',lambda e:P('!! JS',str(e)[:400]));p.on('console',lambda m:P('!! 콘솔',m.type,m.text[:300]) if m.type=='error' else None);p.on('response',lambda r:P('!! ',r.status,r.url) if r.status>=400 else None)
  p.goto(f'http://127.0.0.1:{srv.server_port}/a26/index.html'+q,wait_until='domcontentloaded',timeout=180000);P('준비',p.evaluate('async()=>!!(await window.ready)'))
  p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}');cur=None
  for j in jobs:
   try:
    f=j.get('floor');t=time.time()
    if f!=cur or j.get('re'):
     if f:p.evaluate('async k=>{await enterFloor(k)}',f)
     elif cur:p.evaluate('()=>leaveB5()')
     p.wait_for_timeout(1500);cur=f
     P(f or '나감','들어감',round(time.time()-t),'초',p.evaluate("()=>{gc?.();const i=R.info,h=performance.memory;return {geo:i.memory.geometries,tex:i.memory.textures,prog:i.programs.length,heapMB:Math.round(h.usedJSHeapSize/1e6),errors:window.B5?.quality?.errors||[]}}"))
    if 'pose' in j:p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',j['pose'])
    if 'js' in j:P(j['name'],'→',json.dumps(p.evaluate(j['js']),ensure_ascii=False)[:3000]) if not j.get('save') else open(j['save'],'w').write(json.dumps(p.evaluate(j['js'])))
    if j.get('noshot'):continue
    p.wait_for_timeout(j.get('wait',2500));p.evaluate('()=>{dirty=true}');p.wait_for_timeout(700);P(' ',j['name'],p.evaluate(CNT))
    p.screenshot(path=f"{OUT}{W}{'' if sim=='Z' else '_'+sim}_{j['name']}.png",timeout=300000)
   except Exception as e:
    P('!! 실패',j['name'],str(e)[:300])
    if 'crashed' in str(e):sys.exit(3)
  p.close()
 b.close()
