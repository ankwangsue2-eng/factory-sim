"""Offline, Android-shaped Chromium. Local route responses test deployed slot revalidation with no network."""
from pathlib import Path
import json,argparse
from playwright.sync_api import sync_playwright
q=argparse.ArgumentParser()
q.add_argument('--browser',default='/tmp/chromium')
q.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1])
q.add_argument('--out',type=Path)
opt=q.parse_args();root=opt.root.resolve()
enabled=['B03','B04','B06','B09','B13']
def readart(t):
 return json.loads(t.split('const suppliedArt=/*plates*/',1)[1].split('/*endplates*/',1)[0])
with sync_playwright() as w:
 b=w.chromium.launch(headless=True,executable_path=opt.browser,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--ignore-gpu-blocklist'])
 p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1.25,is_mobile=True,has_touch=True,reduced_motion='reduce')
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 log={'errors':errors}
 p.context.set_offline(True)
 p.goto((root/'art/replace.html').as_uri());p.set_input_files('#base',root/'index.html')
 # Use a duplicate of the existing B04 data for the B03 slot in a transient test only.
 fixture={'name':'B03_test.jpg','mimeType':'image/jpeg','buffer':(root/'art/B04.jpg').read_bytes()}
 p.set_input_files('#art',fixture)
 with p.expect_download(timeout=10000) as task:p.tap('button')
 data=readart(Path(task.value.path()).read_text());before=readart((root/'index.html').read_text())
 assert data['B03']==before['B04'] and [k for k in before if data[k]!=before[k]]==['B03']
 log['fileOnly']=True
 p.goto((root/'index.html').as_uri()+'?still',timeout=75000);p.wait_for_function('!!window.BD',timeout=90000)
 p.tap('#switch');p.tap('button.extra');p.wait_for_timeout(350)
 assert p.evaluate("shopView.key")=='B21'
 p.tap('#next');assert p.evaluate('shopView.key')=='B22'
 p.tap('#prev');p.tap('#pick');p.select_option('#boardList','B03')
 p.wait_for_timeout(400)
 def tile(key):
  return p.evaluate("""key=>{let {x,y,w,h}=photoUV[key];let copy=document.createElement('canvas');copy.width=w;copy.height=h;copy.getContext('2d').drawImage(imagesT01.sheet,x,y,w,h,0,0,w,h);return copy.toDataURL()}""",key)
 assert p.evaluate("shopView.key")=='B03'
 old=tile('B03');other=tile('B04')
 assert old!=other
 log['nav']=p.evaluate('[shopView.key,shopView.id,BD.stats.art]')
 p.tap('nav button:nth-child(6)');p.tap('#help');p.tap('#front');p.wait_for_timeout(400);assert p.evaluate('restoreFront')
 p.tap('#help');p.tap('#front');p.wait_for_timeout(400);assert p.evaluate('!restoreFront')
 p.tap('#help');p.tap('#auto')
 p.wait_for_function('!!walkTest')
 p.evaluate('walkTest.ms=850')
 p.wait_for_function('!!BD.stats.onDevice&&document.querySelector("#panel").open',timeout=60000)
 log['testDialogShortRun']=p.evaluate('BD.stats.onDevice');assert len(log['testDialogShortRun']['rows'])==3
 p.tap('#close');assert p.evaluate('!BD.gl.getError()')
 host='http://bd.test/'
 calls=[]
 def handler(route):
  url=route.request.url
  name=url.removeprefix(host).split('?')[0]
  if not url.startswith(host) or name not in ['index.html']+['art/'+k+'.jpg' for k in enabled]:
   route.abort();return
  calls.append(name)
  route.fulfill(path=root/('art/B04.jpg' if name=='art/B03.jpg' else name),content_type='image/jpeg' if name.startswith('art/')else 'text/html; charset=utf-8')
 p.route('**/*',handler)
 p.goto(host+'index.html?still&board=B03',timeout=70000)
 p.wait_for_function('!!window.BD',timeout=90000)
 slots=p.evaluate('BD.stats.art.webSlots');log['fetched']=sorted(calls);log['slots']=slots
 assert slots==enabled and tile('B03')==other and tile('B04')==other and p.evaluate("shopView.key==='B03'&&!BD.gl.getError()")
 log['substitution']=True
 assert not errors
 (opt.out or root/'report/tests/runtime.json').write_text(json.dumps(log,indent=1,ensure_ascii=False))
 print(log);b.close()
