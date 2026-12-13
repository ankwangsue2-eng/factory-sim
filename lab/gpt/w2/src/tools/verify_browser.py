"""Run on a machine with Three.js r147 available (vendor/three.min.js or CDN).
Captures all six views and a mobile-shaped viewport. This does NOT certify actual phone FPS.
Usage: python tools/verify_browser.py [--headless] [--browser /path/to/chromium]
Requires: pip install playwright; python -m playwright install chromium
"""
import argparse, base64, json, threading, functools, time
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--headless',action='store_true');parser.add_argument('--browser');parser.add_argument('--timeout',type=int,default=25000);parser.add_argument('--software',action='store_true');args=parser.parse_args()
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/index.html'
report={'kind':'desktop browser test, not actual mobile FPS','url':url,'screenshots':[],'errors':[],'boot':'not_started'}
try:
 with sync_playwright() as pw:
  kw={'headless':args.headless,'args':['--disable-dev-shm-usage']}
  if args.browser:kw['executable_path']=args.browser
  if args.software:kw['args']+=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
  browser=pw.chromium.launch(**kw)
  page=browser.new_page(viewport={'width':1200,'height':750},device_scale_factor=1)
  page.on('pageerror',lambda e:report['errors'].append(str(e)));page.on('console',lambda m:report['errors'].append(m.text) if m.type=='error' else None)
  page.goto(url,wait_until='domcontentloaded',timeout=args.timeout)
  page.wait_for_function('window.__westTest || window.__westBootError',timeout=args.timeout)
  report['boot']=page.evaluate('window.__westBootError || "ready"');report['status']=page.locator('#status').inner_text()
  if report['boot']=='ready':
   out=root/'screenshots';out.mkdir(exist_ok=True);page.evaluate('window.__westTest.pause()')
   for name,t in [('home',5),('lobby',30),('esc',30),('inside',42),('person',30),('whole',5)]:
    res=page.evaluate('''([name,t])=>{let v=window.__westTest;v.view(name);v.time(t);return {state:v.info(),frame:name==='person'?v.personFrame():null,png:v.screenshot()}}''',[name,t]);png=res.pop('png');fn=f'{name}_{t}.png';(out/fn).write_bytes(base64.b64decode(png.split(',')[1]));report['screenshots'].append({'file':fn,**res});print('captured',fn,flush=True)
   page.evaluate('window.__westTest.resume()');page.wait_for_timeout(3000);report['desktop_runtime']=page.evaluate('window.__westTest.info()')
   page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(1500);report['mobile_viewport_only']=page.evaluate('window.__westTest.info()');page.screenshot(path=str(out/'mobile_viewport_only.png'))
  browser.close()
except Exception as e:report['runner_error']=str(e)
finally:
 server.shutdown();(root/'browser_test.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in report.items() if k not in ['screenshots','desktop_runtime','mobile_viewport_only']},ensure_ascii=False,indent=2))
