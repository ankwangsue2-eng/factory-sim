"""python3 shot.py <old|new> jobs.json  : jobs=[{name,floor,pose?,js?,day?,wait?,inside?}] 층이 같으면 이어서. 결과 out/<which>_<name>.png + log"""
import sys,json,time,functools,http.server,threading,os
from playwright.sync_api import sync_playwright
root={'p2':'/tmp/mg/p2/lab/gpt','o9':'/tmp/mg/o9/lab/gpt','old':'/tmp/mg/old/lab/gpt','new':'/home/claude/ws/wt_rel/lab/gpt'}[sys.argv[1]]
jobs=json.load(open(sys.argv[2]));q=sys.argv[3] if len(sys.argv)>3 else ''
OUT='/tmp/mg/shots/';os.makedirs(OUT,exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=root));threading.Thread(target=srv.serve_forever,daemon=True).start()
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
log=open(OUT+sys.argv[1]+'_log.txt','a')
def P(*a):
 s=' '.join(map(str,a));print(s,flush=True);log.write(s+'\n');log.flush()
P('#####',sys.argv,time.strftime('%H:%M:%S'))
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
 p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True)
 p.set_default_timeout(300000)
 p.on('pageerror',lambda e:P('!! JS',str(e)[:400]))
 p.on('console',lambda m:P('!! 콘솔',m.type,m.text[:300]) if m.type=='error' else None)
 p.on('response',lambda r:P('!! ',r.status,r.url) if r.status>=400 else None)
 t=time.time();p.goto(f'http://127.0.0.1:{srv.server_port}/a26/index.html'+q,wait_until='domcontentloaded',timeout=180000)
 P('ready',p.evaluate('async()=>!!(await window.ready)'),round(time.time()-t))
 cur=None
 for j in jobs:
  try:
   f=j.get('floor');t=time.time()
   if 'day' in j:p.evaluate('d=>setDay(d)',j['day'])
   if f!=cur or j.get('re'):
    if f:
     r=p.evaluate('''async k=>{await enterFloor(k);return window.B5?.level}''',f);p.wait_for_timeout(1500)
     s=p.evaluate('''()=>{dirty=true;const i=R.info,a=i.autoReset;const q=B5.quality||{};return {level:B5.level,frame:q.frame||null,calls:i.render.calls,tri:i.render.triangles,geo:i.memory.geometries,tex:i.memory.textures,errors:q.errors||[]}}''')
     P(f,'들어감',round(time.time()-t),'초',json.dumps(s,ensure_ascii=False)[:700])
    elif cur:p.evaluate('()=>leaveB5()');p.wait_for_timeout(1500)
    cur=f
   if 'inside' in j:p.evaluate('v=>B5.setInside(v)',j['inside'])
   if 'pose' in j:p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',j['pose'])
   if 'js' in j:P(j['name'],'js→',json.dumps(p.evaluate(j['js']),ensure_ascii=False)[:14000])
   p.evaluate('()=>{dirty=true}');p.wait_for_timeout(j.get('wait',2500))
   m=p.evaluate('''()=>{const g=WebGL2RenderingContext.prototype,o={};let c=0,t=0;for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){o[k]=g[k];g[k]=function(m,...a){c++;const e=k.startsWith('drawE'),n=e?a[0]:a[1],s=k.endsWith('Instanced')?a[a.length-1]:1;if(m===4)t+=n/3*s;return o[k].call(this,m,...a)}}
    const ms=performance.now();try{if(window.B5){B5.pose(readPose());B5.render(b5Time)}else draw()}finally{Object.assign(g,o)};return [c,Math.round(t),Math.round(performance.now()-ms)+'ms']}''')
   P('  그리기',j['name'],m)
   if not j.get('noshot'):p.screenshot(path=OUT+sys.argv[1]+'_'+j['name']+'.png',timeout=300000)
   P(j['name'],round(time.time()-t),'초')
  except Exception as e:P('!! 실패',j,str(e)[:300])
 b.close()
