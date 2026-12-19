"""Offline Playwright tests. Use a real handset for GPU performance."""
from playwright.sync_api import sync_playwright
import json,gzip,io,base64,os,sys,time
from pathlib import Path
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parents[1];R=root/'report';tests=R/'tests'
mode=sys.argv[1];ids=sys.argv[2:]
def record(f,data):
 (tests/(f+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=1))
def save(name):
 p.screenshot(path=R/(name+'.png'),timeout=98000)
def state():
 return p.evaluate('({stats:BD.stats,view:BD.view,gl:BD.gl.getError(),sizes:[BD.gl.drawingBufferWidth,BD.gl.drawingBufferHeight],clock:BD.clock})')
def wait():
 p.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))")
def photos():
 p.add_style_tag(content='#brand,#meter,#rail,#tools,#note,nav,#boot,.mode,#boardNav{display:none!important}')
 log=json.loads((tests/'cameras.json').read_text()) if (tests/'cameras.json').exists() else {};res=p.evaluate('BD.residents');record('residents',res)
 assert len(set(tuple(r[1:]) for r in res))==len(res)
 for j in (list(map(int,ids))if ids else [6,8,5,10,2,7,11,4,3,12,13,14,1,9]):
  p.evaluate('n=>BD.preset(n,true)',j);wait()
  if j==8:
   save("Apron");log['Apron']=state()
   p.evaluate('()=>BD.ticketView()');wait();save('Booth');log['Booth']=state()
   p.evaluate('()=>{BD.preset(8,true);let v=BD.view.slice();v.splice(0,5,...BD.C[7].slice(0,5));BD.at(v)}');wait()
  k=f'C{j}';save(k);log[k]=state()
  if j in [1,2,5,6,10]:
   src=p.evaluate('document.getElementById("world").toDataURL()')
   a=np.asarray(Image.open(io.BytesIO(base64.b64decode(src.split(",")[1]))));a=a[a[:,:,3]>250,:3].astype('float32')
   log[k]['saturation']=round(float(np.median(100*(1-a.min(1)/np.maximum(1,a.max(1))))),3)
  print(k,log[k]['stats']['triangles'],log[k]['stats']['calls'],log[k].get('saturation'),flush=True);record('cameras',log)
  assert not log[k]['gl']
def motion():
 result=p.evaluate("""span=>{let rows=[],events=[],traffic=BD.traffic,A=BD.actors;for(let i=0;i<=span*10;i++){
 let pack=q=>q.map(v=>Math.round(v*10000)/10000)
 rows.push([A.map(a=>pack([...a.pos.slice(0,2),a.dir,a.riding?2:a.busStep?1:0,a.walk?1:0])),traffic.map(v=>pack([...v.pos.slice(0,2),v.dir,v.v]))])
 if(i%100===0)events.push([i/10,{...BD.eventCount}])
 if(i!==span*10)BD.tick(2)
 }return {rows,events,journeys:A.map(a=>a.journeys||0),cars:traffic.map(b=>[b.kind,b.journeys,b.v]),activities:A.map(b=>b.task||'')}}""",int(ids[0])if ids else 120)
 print(len(result['rows']),result['events'][-1],result['cars'],result['journeys'])
 (tests/'trajectory.json.gz').write_bytes(gzip.compress(json.dumps(result.pop('rows'),separators=(',',':')).encode(),compresslevel=4))
 record('movement',result)
def phone():
 results=[]
 for v in (list(map(float,ids))if ids else [1.25,2]):
  if v>2:continue
  p.evaluate('v=>{let e=document.querySelector("#ratio"); e.value=String(v);e.onchange()}',v)
  for mode0 in ['lane','busy']:
   p.evaluate('m=>BD.suite(2000,m)',mode0);p.wait_for_function('document.querySelector("#panel").open',timeout=90000)
   a=state();result=a['stats']['onDevice'];results.append(dict(scene=mode0,gpu=a['stats']['gpu'],**result));print(mode0,result['dpr'],result['rows'],flush=True)
   p.evaluate('document.querySelector("#panel").close()')
   record('simulation',results)
 print('GL',state()['gl'])
def newPage(mode):
 mobile=mode=='phone';w,h=(384,702)if mobile else (800,450)if mode=='motion'else(1920,1080)
 page=b.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if mobile else 1,is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
 page.on('pageerror',lambda e:print('ERROR',e.stack,flush=True)or errors.append(str(e)))
 page.on('console',lambda m:errors.append(m.text[:212]) if m.type=='error' else None)
 page.on('request',lambda q:errors.append(q.url[:170])if q.url.startswith('http')else None);page.context.set_offline(True)
 page.goto((root/'index.html').as_uri()+'?still',timeout=90000);page.wait_for_function('!!window.BD||document.body.classList.contains("static")',timeout=110000)
 print('start',root.name,b.version,errors,flush=True)
 if errors:raise RuntimeError(errors)
 page.wait_for_timeout(510);return page
if __name__=='__main__':
 with sync_playwright()as pw:
  b=pw.chromium.launch(executable_path=os.environ.get("CHROME","/tmp/chromium"),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
  errors=[];p=newPage(mode);globals()[mode]();b.close()
  if errors:raise RuntimeError(errors)
