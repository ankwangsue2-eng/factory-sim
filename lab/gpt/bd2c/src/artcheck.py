"""Capture the 30 installed artworks from the actual scene (no image compositing)."""
from pathlib import Path
import json,base64,argparse
from playwright.sync_api import sync_playwright
q=argparse.ArgumentParser()
q.add_argument('--browser',default='/tmp/chromium')
q.add_argument('--out',type=Path)
q.add_argument('--ids',default='')
args=q.parse_args();root=Path(__file__).resolve().parents[1];R=args.out or root/'report'
(R/'boards').mkdir(exist_ok=True,parents=True)
(R/'tests').mkdir(exist_ok=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=args.browser,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--ignore-gpu-blocklist'])
 p=b.new_page(viewport={'width':780,'height':372},device_scale_factor=1.25,is_mobile=True,has_touch=True,reduced_motion='reduce')
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.context.set_offline(True)
 p.goto((root/'index.html').as_uri()+'?still&board=B21',timeout=60000)
 p.wait_for_function('!!window.BD',timeout=90000)
 p.wait_for_timeout(550);log={}
 p.screenshot(path=R/'boards'/'menu.jpg',quality=93)
 p.add_style_tag(content='#brand,#meter,#rail,#tools,#note,nav,#boot,.mode,#boardNav{display:none!important}')
 for k in (args.ids.split(',')if args.ids else p.evaluate('Object.keys(plateData)')):
  isTall=k in ('A03','A04','A05','A06')
  p.set_viewport_size({'width':356,'height':620} if isTall else {'width':780,'height':372})
  p.evaluate('k=>BD.board(k)',k)
  p.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))")
  d=p.evaluate("({key:shopView.key,id:shopView.id,view:BD.view,art:BD.stats.art,pixels:[BD.gl.drawingBufferWidth,BD.gl.drawingBufferHeight],gl:BD.gl.getError(),triangles:BD.stats.triangles})")
  assert d['key']==k and not d['gl']and d['art']['count']==30 and d['art']['mips']
  p.screenshot(path=R/'boards'/(k+'.jpg'),quality=94,timeout=90000)
  log[k]=d;print(k,d['id'],d['triangles'],flush=True)
 (R/'tests'/'gallery.json').write_text(json.dumps(log,ensure_ascii=False,indent=1))
 assert not errors,errors
 b.close()
