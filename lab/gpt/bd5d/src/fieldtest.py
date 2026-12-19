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
 }return {rows,events,counters:{...BD.actLog},dest:A.map(a=>a.trail||[]),journeys:A.map(a=>a.journeys||0),cars:traffic.map(b=>[b.kind,b.journeys,b.v]),activities:A.map(b=>b.task||'')}}""",int(ids[0])if ids else 120)
 print(result["counters"],flush=True);print(len(result['rows']),result['events'][-1],result['cars'],result['journeys'])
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
 mobile=mode in ['phone','pilot','touch','lenscontrols'];w,h=(1216,684)if mode=='lenses'else(1344,756)if mode=='lineup'else(384,702)if mobile else (800,450)if mode=='motion'else(1920,1080)
 page=b.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if mobile else 1,is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
 page.on('pageerror',lambda e:print('ERROR',e.stack,flush=True)or errors.append(str(e)))
 page.on('console',lambda m:errors.append(m.text[:212]) if m.type=='error' else None)
 page.on('request',lambda q:errors.append(q.url[:170])if q.url.startswith('http')else None);page.context.set_offline(True)
 page.goto((root/'index.html').as_uri()+('?still&pilot'if mode=='pilot'else'?still&fixed'if mode in ['gallery','photos','playLane'] else'?still'),timeout=90000);page.wait_for_function('!!window.BD||document.body.classList.contains("static")',timeout=110000)
 print('start',root.name,b.version,errors,flush=True)
 if errors:raise RuntimeError(errors)
 page.wait_for_timeout(510);return page
def pilot():
 print(state()['stats']['bodies'])
 d=state()['stats']
 data={'bodies':d['bodies'],'people':d['people'],'gpu':d['gpu'],'rows':[]}
 assert d['people']==5
 for i in range(2):
  p.evaluate('v=>{BD.preset(6,true);BD.at([28.15,119.33,.85,0,6,v])}',4.9+i*12)
  wait();p.evaluate('BD.setPause(false)')
  q=p.evaluate("""()=>new Promise(resolve=>{let a=[],t=performance.now();function run(u){a.push(u-t);t=u;if(a.length>=25)resolve(a.slice(3));else requestAnimationFrame(run)}requestAnimationFrame(run)})""")
  p.evaluate('BD.setPause(true)');a=state();data['rows'].append({'scope':['near','street'][i],'fps':round(1000/np.mean(q),2),'p95':round(np.percentile(q,95),2),'calls':a['stats']['calls'],'tris':a['stats']['triangles'],'animated':a['stats']['liveTris'],'gl':a['gl']})
  record('pilot',data);print(data['rows'][-1])
 (R/'Pilot.webp').write_bytes(base64.b64decode(p.evaluate('BD.castView([0,12,21,31,34])').split(',')[1]))
def lineup():
 p.evaluate('window.requestAnimationFrame=()=>0')
 actors=p.evaluate('BD.actors.map(a=>a.index).sort((a,b)=>a-b)')
 assert actors==list(range(38))
 log=[]
 for j in range(8):
  ids=actors[j*5:j*5+5];fn='Group'+str(j)
  for a,typ in [(0,''),(-1.23,'Side'),(-2.3562,'Quarter'),(-3.14159,'Rear')]:
   (R/(fn+typ+'.webp')).write_bytes(base64.b64decode(p.evaluate('([q,r])=>BD.castView(q,r)',[ids,a]).split(',')[1]))
  print(fn,ids,state()['gl'])
  log.append(ids)
 record('cast',{'groups':log,'bodies':state()['stats']['bodies']})
def actions():
 result={}
 p.evaluate("""()=>{document.querySelector('#help').click();document.querySelector('#album').click();document.querySelector('#other').click();document.querySelector('#turnHead').click()}""");wait()
 result['album']=p.evaluate('document.querySelector("#castList").options.length')
 p.evaluate('document.querySelector("#locate").click()');wait()
 result['locate']=state()['view']
 p.evaluate('BD.preset(10,true)');p.add_style_tag(content='#brand,#meter,#rail,#tools,#note,nav,#boot,.mode,#boardNav{display:none!important}')
 for side in [1,0]:
  ride=p.evaluate("""s=>{let b=BD.traffic.find(a=>a.stop?.n===s);for(let i=0;i<200&&b.stop.wait<2.93;i++)BD.tick(1);BD.stopView(s);return b.stop.wait}""",side)
  wait();k='bus'+str(side);save(k);result[k]=p.evaluate('s=>BD.actors.filter(a=>a.busStep?.bus.stop.n===s).map(a=>[a.id,a.task])',side);print(k,ride,result[k],flush=True)
 result.update({'gl':state()['gl'],'events':p.evaluate('BD.eventCount')})
 record('actions',result);print(result);assert result['album']==38 and not result['gl']
def scenes():
 log={}
 p.add_style_tag(content='#brand,#meter,#rail,#tools,#note,nav,#boot,.mode,#boardNav{display:none!important}')
 span=[8,28,38,87,47,51,57,101]
 prev=0
 for x in sorted(span):
  i=span.index(x)
  p.evaluate('([i,x])=>{BD.tick(x);BD.moment(i)}',[i,x-prev]);prev=x;wait();a=state();save('Scene'+str(i+1))
  log[str(i+1)]=dict(when=x*.05,view=a['view'],errors=a['gl'],calls=a['stats']['calls'],counts=p.evaluate('BD.actLog'))
  record('games',log);print(i+1,a['stats']['calls'],a['gl'])
def touch():
 result={}
 p.locator('#episode').tap();wait()
 result['buttons']=p.locator('#sceneList button').count()
 result['fits']=p.evaluate("""()=>{const q=document.querySelector('#sceneList').getBoundingClientRect();return [q.x,q.y,q.right,q.bottom,q.right<=innerWidth&&q.bottom<=innerHeight]}""")
 p.locator('#sceneList button').nth(0).tap();wait()
 result['start']=state()['sizes'];save('Touch')
 p.locator('#nextScene').tap();wait();result['second']=p.locator('#episode').inner_text()
 p.locator('#episode').tap();p.locator('#sceneList button').nth(5).tap();wait()
 save('TouchTheatre')
 p.evaluate('BD.preset(6,true)');wait()
 tab=p.context.new_cdp_session(p)
 def send(k,points):
  tab.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[dict(x=x,y=y,id=i,radiusX=3,radiusY=3,force=.68)for i,(x,y) in enumerate(points)]})
 sizes=[];poses=[]
 for steps in [[[(128,258)],[(188,258)],[(213,245)]],[[(119,357),(274,328)],[(99,366),(294,318)],[(77,377),(320,300)]]]:
  poses.append([state()['view']])
  for n,coords in enumerate(steps):send('touchStart' if n==0 else 'touchMove',coords);wait();sizes.append(state()['sizes'])
  poses[-1].append(state()['view']);send('touchEnd',[]);wait();sizes.append(state()['sizes'])
 result.update({'buffers':sizes,'controls':poses,'paper':p.evaluate('BD.paperUses'),'art':state()['stats']['art'],'gl':state()['gl']})
 record('touch',result);print(result,flush=True)
 assert result['buttons']==8 and result['fits'][-1] and len(set(tuple(x)for x in sizes))==1 and not result['gl']
def signs():
 p.add_style_tag(content='#brand,#meter,#rail,#tools,#note,nav,#boot,.mode,#boardNav{display:none!important}')
 for key in ['B03','B04','B06','B09','B13']:
  p.evaluate('k=>BD.board(k)',key);wait()
  path=R/('Shop'+key+'.webp')
  im=Image.open(io.BytesIO(p.screenshot(timeout=90000)));im.thumbnail((1280,720),Image.Resampling.LANCZOS);im.save(path,quality=89)
  print(key,state()['gl'],flush=True)
 record('signs',dict(placements=p.evaluate('BD.paperUses'),gl=state()['gl'],art=state()['stats']['art']))

def playLane():
 global ids
 ids=[6];photos()
 for j,l in enumerate([8,20]):
  p.evaluate('([n,t])=>{BD.tick(t);BD.moment(n)}',[j,l]);wait()
  p.screenshot(path='/tmp/newLane'+str(j+1)+'.png',timeout=90000)
def lenses():
 p.add_style_tag(content='#brand,#meter,#rail,#tools,#note,nav,#boot,.mode,#boardNav{display:none!important}')
 out={}
 for j in ([int(z) for z in ids]if ids else [6,8,10,9,5,1,4,2,3,7,11,12,13,14]):
  p.evaluate('n=>BD.preset(n,true)',j);wait()
  view=state()
  shot=Image.open(io.BytesIO(p.screenshot(timeout=90000)));shot.save(R/('Visit'+str(j)+'.webp'),quality=91)
  out[str(j)]={'view':view['view'],'gl':view['gl'],'calls':view['stats']['calls'],'cut':view['stats']['lod']['cut'],'drawn':view['stats']['drawn']}
  print(j,out[str(j)],flush=True);record('lenses',out)

def gallery():
 photos();signs();scenes()

def lenscontrols():
 p.set_default_timeout(95000)
 def screen(name):
  photo=Image.open(io.BytesIO(p.screenshot()));photo.save(R/(name+'.webp'),quality=90)
 def tap(el):p.locator('#'+el).tap();wait()
 log={}
 wait();screen('Opening')
 tap('help');tap('album');p.locator('#castList').select_option('2');tap('follow')
 p.evaluate('BD.setPause(true)');wait()
 log.update(follow=p.evaluate("BD.tracking"),before=state()['view'],count=p.locator("#castList option").count())
 p.evaluate("()=>{BD.tick(32);BD.trackFrame(.25)}");wait();log.update(after=state()['view'])
 screen('Follow');print(log,flush=True)
 p.locator('canvas#world').tap(position={'x':140,'y':350});wait()
 log['released']=p.evaluate('BD.tracking')==None
 tap('help');tap('framing')
 log['hidden']=p.evaluate("document.body.classList.contains('photo') && ['#tools','nav','#brand'].every(s=>getComputedStyle(document.querySelector(s)).display=='none')")
 with p.expect_download(timeout=90000)as dl:
  p.locator('#photoSave').click()
 im=Image.open(dl.value.path())
 log['pixels']=list(im.size);log['png']=im.format;log['sigma']=round(float(np.asarray(im.convert('L')).std()),2)
 tap('photoClose')
 log['restored']=p.evaluate("!document.body.classList.contains('photo') && getComputedStyle(document.querySelector('#tools')).display!='none'")
 log['gl']=state()['gl'];record('control',log);print(log,flush=True)

if __name__=='__main__':
 with sync_playwright()as pw:
  b=pw.chromium.launch(executable_path=os.environ.get("CHROME","/tmp/chromium"),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
  errors=[];p=newPage(mode);globals()[mode]();b.close()
  if errors:raise RuntimeError(errors)
