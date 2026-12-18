import json, argparse
from playwright.sync_api import sync_playwright
from pathlib import Path
R=Path(__file__).resolve().parent.parent
arg=argparse.ArgumentParser()
arg.add_argument('--browser')
arg.add_argument('--out',type=Path,default=R.parent/'recheck_bd2')
args=arg.parse_args()
report=args.out
(report/'tests').mkdir(exist_ok=True,parents=True)
def browser(pw):return pw.chromium.launch(executable_path=args.browser,headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
def watch(pg):
 pg.on('pageerror',lambda e: print('ERROR',e,e.stack,flush=True))
 pg.on('console',lambda m:print(m.type,m.text[:550],flush=True) if m.type in ('error','warning') else None)
 pg.on('requestfailed',lambda r:print('FAIL',r.url[:100],r.failure,flush=True))

with sync_playwright() as pw:
 stats=[]
 for n in range(3):
  b=browser(pw);p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,device_scale_factor=1.25)
  p.context.set_offline(True);watch(p);p.add_init_script("""window.addEventListener('DOMContentLoaded',()=>{
   function checkReady(){
    if(!window.BD){setTimeout(checkReady,12);return;}
    const t=performance.now(),gl=BD.gl,c=new Uint8Array(4);
    gl.readPixels(193,611,1,1,gl.RGBA,gl.UNSIGNED_BYTE,c);
    window.captureLaunch={appReady:BD.stats.readyMs,beforeRead:Math.round(t),completedRead:Math.round(performance.now()),color:[...c],errors:gl.getError()};
   }checkReady()
  })""")
  p.goto((R/'index.html').as_uri(),wait_until='domcontentloaded',timeout=90000)
  p.wait_for_function('!!window.captureLaunch', timeout=60000);p.wait_for_timeout(400)
  a=p.evaluate('captureLaunch');stats.append(a);print(a,flush=True)
  if n==0:
   p.wait_for_timeout(5500)
   print('live',p.evaluate('[BD.clock,BD.frames,BD.gl.getError()]'))
  b.close()
 (report/'tests'/'launch.json').write_text(json.dumps(dict(runs=stats,method='Fresh Chromium process, offline, 390x844 DPR 1.25. One synchronous readPixels at (193,611) after the first submitted frame, time in ms from navigation.'),indent=1),encoding='utf-8')
