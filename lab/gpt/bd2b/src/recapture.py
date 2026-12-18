"""Recheck the shipped HTML offline with Playwright. Output goes to a sibling by default.
For target-device testing launch the 30-second average in the actual browser instead.
"""
from pathlib import Path
import io,os,time,sys,json,base64,argparse,gzip
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
ap=argparse.ArgumentParser()
ap.add_argument('mode',choices=['views','performance','movement','fallback','phone'])
ap.add_argument('--browser',help='Path to Chromium')
ap.add_argument('--out',type=Path,default=root.parent/'recheck_bd2b')
ap.add_argument('--views',default='C6,C5,C4,C2,C3,C7,C1,C8,C9,C10,C11,C12,C13,C14')
args=ap.parse_args();out=args.out;tests=out/'tests'
tests.mkdir(exist_ok=True,parents=True)
def write(name,v):
 (tests/(name+'.json')).write_text(json.dumps(v,indent=1,ensure_ascii=False),encoding='utf8')
def hsv(p):
 # Read the rendered canvas before browser composition. Omit transparent sky and blurred base shadow.
 src=p.evaluate('document.getElementById("world").toDataURL()')
 a=np.asarray(Image.open(io.BytesIO(base64.b64decode(src.split(",")[1]))))
 x=a[a[:,:,3]>250,:3].astype('float32');H=x.max(1)
 S=100*(1-x.min(1)/np.maximum(1,H))
 return {k:round(float(b),3)for k,b in dict(px=len(x),median=np.median(S),over25=(S>25).mean()*100,over70=(S>70).mean()*100,over75=(S>75).mean()*100,gray=(S<8).mean()*100).items()}
def show(n,m=0):
 p.evaluate('([n,m])=>{BD.setPause(true);BD.preset(n,true)}',[n,m])
 p.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))")
def snap(name):
 p.screenshot(path=out/(name+'.png'),timeout=95000)
def state():
 return p.evaluate('({stats:BD.stats,memory:BD.lodCounts,view:BD.view,clock:BD.clock,glError:BD.gl.getError(),renderPixels:[BD.gl.drawingBufferWidth,BD.gl.drawingBufferHeight]})')
def photos():
 p.add_style_tag(content='#brand,#meter,#rail,#tools,#note,nav,#boot,.mode{display:none!important}')
 log={};palette={}
 residents=p.evaluate('BD.residents');assert len(set(tuple(r[1:]) for r in residents))==len(residents)==40
 write('residents',residents)
 for name in args.views.split(','):
  j=int(name[1:]);m=0
  show(j,m);snap(name)
  if name in ['C1','C2','C3','C4','C5','C6','C7']:
   palette[name]=hsv(p);write('palette',palette)
  log[name]=state();write('cameras',log)
  assert not log[name]['glError']
  print(name,log[name]['stats']['triangles'],palette.get(name,''),flush=True)
def benchmark():
 log=[]
 for j in (6,1):
  show(j)
  p.evaluate('BD.setPause(false)');p.wait_for_timeout(3900);p.evaluate('BD.measure(30)')
  p.wait_for_function('!!BD.stats.test',timeout=100000)
  p.evaluate('BD.setPause(true)');log.append(state());write('phone_viewport',log)
  print('perf',j,log[-1],flush=True)
def motion():
 result=p.evaluate("""()=>{
 const a=BD.actors.filter(x=>x.walk),b=BD.traffic,z={steps:[],people:a.map(q=>q.nodes),cars:b.map(q=>q.nodes),fixed:BD.actors.filter(x=>!x.walk).map(q=>q.pos)};
 for(let k=0;k<=600;k++){
  z.steps.push([a.map(q=>[...q.pos.slice(0,2),q.dir]),b.map(q=>[...q.pos.slice(0,2),q.dir,q.v])]);
  if(k<600)BD.tick(2)
 }
 z.arrivals=a.map(x=>x.journeys);z.exits=b.map(x=>x.journeys);
 z.finals=a.map(q=>q.nodes);z.carfinal=b.map(q=>q.nodes);z.end=BD.clock;return z}""")
 (tests/'trajectory.json.gz').write_bytes(gzip.compress(json.dumps(result).encode(),mtime=0))
 print(result['arrivals'],result['exits'],result['end'])
def touch():
 log={'first':state()};snap('Phone')
 p.tap('#switch');p.tap('#places button:nth-child(2)');p.wait_for_timeout(550);log['market']=state()
 p.tap('nav button:nth-child(2)');p.wait_for_timeout(400);log['block']=state()
 p.tap('#plus');p.wait_for_timeout(440);log['zoom']=state()
 def point(x,y,n=1):return dict(x=x,y=y,id=n)
 send=p.context.new_cdp_session(p)
 def dispatch(t,a):send.send('Input.dispatchTouchEvent',dict(type='touch'+t,touchPoints=a))
 for pts,move in [([point(144,317)],[point(234,366)]),([point(126,402),point(256,446,2)],[point(71,391),point(310,447,2)])]:
  dispatch('Start',pts);dispatch('Move',move);dispatch('End',[]);p.wait_for_timeout(405)
  log['finger'+str(len(pts))]=state()
 p.tap('nav button:nth-child(5)');p.wait_for_timeout(450);log['eye']=state()
 p.set_viewport_size(dict(width=844,height=390));p.wait_for_timeout(500);snap('PhoneWide');log['wide']=state()
 p.tap('#help');p.tap('#proof');p.wait_for_timeout(550);log['cinema']=state()
 p.tap('nav button:nth-child(6)');p.wait_for_timeout(550)
 with p.expect_download(timeout=35000)as d:p.tap('#snap')
 log['save']=[d.value.suggested_filename,d.value.failure()]
 log['requests']=external;log['errors']=errors;write('input',log);print('touch',log['save'],errors,external)
def fallback():
 log=[]
 for j in range(1,15):
  if j>7:
   p.tap('#switch');p.tap('#places button:nth-child(%d)'%(j-7))
  else:p.tap('nav button:nth-child(%d)'%j)
  p.wait_for_function('document.querySelector("#fallback").complete')
  log.append(p.evaluate('()=>{const i=document.querySelector("#fallback");return [i.naturalWidth,i.naturalHeight]}'))
 write('fallback',dict(images=log,requests=external,errors=errors));print(log)
 assert all(min(z)>0 for z in log)
with sync_playwright()as pw:
 opts=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding']
 if args.mode=='fallback':opts.append('--disable-webgl')
 b=pw.chromium.launch(headless=True,executable_path=args.browser,args=opts)
 mobile=args.mode not in ('views','movement')
 w,h=(390,844)if mobile else (960,540)if args.mode=='movement'else(1920,1080)
 p=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1.25 if mobile else 1,is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
 errors=[];external=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:300])if m.type=='error' else None)
 p.on('request',lambda q:external.append(q.url[:174])if q.url.startswith('http')else None)
 p.context.set_offline(True)
 start=time.monotonic()
 p.goto((root/'index.html').as_uri()+'?still',wait_until='domcontentloaded',timeout=90000)
 p.wait_for_function('!!window.BD||document.body.classList.contains("static")',timeout=90000)
 if errors:raise RuntimeError(errors)
 print('Ready',b.version,round(time.monotonic()-start,3),flush=True)
 p.wait_for_timeout(490)
 {'views':photos,'movement':motion,'performance':benchmark,'fallback':fallback,'phone':touch}[args.mode]()
 b.close()
 if errors or external:raise RuntimeError([errors,external])
