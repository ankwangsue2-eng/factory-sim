"""Real Chromium touch contacts for paired captures. Replay per-RAF pointer motion for timed runs."""
from pathlib import Path
import argparse,base64,json,time,io
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
q=argparse.ArgumentParser()
q.add_argument('--browser',default='/tmp/chromium')
q.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1])
q.add_argument('--out',type=Path)
q.add_argument('--n',type=int,default=180)
q.add_argument('--mode',default='all')
q.add_argument('--tag',default='C')
q.add_argument('--view',default='6')
q.add_argument('--long',action='store_true')
q.add_argument('--flags',default='')
q.add_argument('--metrics',action='store_true')
opt=q.parse_args()
base=opt.root.resolve()
dest=opt.out or Path(__file__).resolve().parents[1]/'report'
(dest/'pairs').mkdir(parents=True,exist_ok=True);(dest/'tests').mkdir(exist_ok=True)
def save(n,d): (dest/'tests'/(opt.tag+n+'.json')).write_text(json.dumps(d,indent=1,ensure_ascii=False))
flags=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding']+opt.flags.split()
def gesture(t,pts):
 cdp.send('Input.dispatchTouchEvent',dict(type='touch'+t,touchPoints=[dict(x=x,y=y,id=j+1) for j,(x,y) in enumerate(pts)]))
def settle():p.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))")
def capture(name):
 settle()
 snap=p.evaluate("""()=>{let c=document.querySelector('#world');return {png:c.toDataURL(),view:BD.view.slice(),clock:BD.clock,gl:BD.gl.getError(),stats:BD.stats,buffer:[c.width,c.height],pointers:fingers.size}}""")
 assert not snap['gl']
 data=base64.b64decode(snap.pop('png').split(',')[1])
 (dest/'pairs'/(name+'.png')).write_bytes(data)
 return snap,np.array(Image.open(io.BytesIO(data)).convert('RGBA'))
def match(a,b):
 delta=np.abs(a.astype('int16')-b)
 return dict(pixels=int((delta.max(-1)>0).sum()),of=int(delta.shape[0]*delta.shape[1]),max=int(delta.max()),mae=round(float(delta.mean()),4))
def pair(i,what):
 n=f'{opt.tag}{i}_{what}_'
 p.evaluate('n=>{BD.setPause(true);BD.preset(n,true)}',i);settle()
 pts=[[195,422]] if what!='pinch' else [[132,422],[258,422]]
 s0,f0=capture(n+'start')
 gesture('Start',pts)
 if what!='hold':
  for j in range(1,6):
   gesture('Move',[[195+12*j,422+2*j]]if what=='rotate'else [[132-6*j,422],[258+6*j,422]])
   settle()
 else:p.wait_for_timeout(510)
 start,A=capture(n+'touch');gesture('End',[]);p.wait_for_timeout(360);end,B=capture(n+'still')
 assert start['view']==end['view'] and start['clock']==end['clock'] and start['pointers']==len(pts) and end['pointers']==0
 assert (start['view']!=s0['view'])==(what!='hold')
 # Rebuild static color and depth at the same pose with no active pointer.
 p.evaluate('()=>BD.at(BD.view)');fresh,F=capture(n+'redraw')
 out=dict(scene=i,mode=what,pre=s0,touch=start,still=end,redraw=fresh,release=match(A,B),forced=match(A,F),startTouch=match(f0,A))
 print(n,out['release'],out['forced'],flush=True)
 return out
def bench(i,what):
 p.evaluate('n=>{BD.setPause(false);BD.preset(n,true)}',i)
 settle();p.wait_for_timeout(630)
 pts=[] if what=='still' else [[140,422]] if what=='rotate' else [[132,422],[258,422]]
 if pts:gesture('Start',pts);settle()
 result=p.evaluate("""async([n,mode])=>{
 const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve)),c=document.querySelector('#world'),ids=Array.from(fingers.keys()),inside=[],rows=[];
 const move=(i,x,y)=>c.dispatchEvent(new PointerEvent('pointermove',{pointerId:ids[i],pointerType:'touch',clientX:x,clientY:y,buttons:1,bubbles:true}))
 const go=j=>{let u=(1-Math.cos(j*Math.PI/42))/2
 if(mode=='rotate')move(0,140+122*u,422+13*u)
 if(mode=='pinch'){move(0,132-35*u,422);move(1,258+35*u,422)}}
 for(let j=-12;j<=0;j++){go(j);await tick()}
 let start=performance.now(),last=start,base=BD.frames,mem=BD.lodCounts,sv=BD.view.slice(),clock=BD.clock
 for(let j=1;j<=n;j++){go(j);await tick()
 let t=performance.now(),s=BD.stats;rows.push([t-last,s.moving+(mode=='still'?0:s.cache.base+s.cache.shadowCalls),s.liveTris+(mode=='still'?0:s.cache.faces+s.cache.shadowFaces),BD.view[3],BD.view[5],s.shadowBakes||0,s.lod.buildMs]);last=t}
 let dt=rows.map(s=>s[0]).sort((a,b)=>a-b),ms=last-start,r=v=>Math.round(v*10)/10
 return {n,mode,contacts:ids.length,rendered:BD.frames-base,ms:r(ms),fps:r(n*1000/ms),p50:r(dt[Math.ceil(.5*n)-1]),p95:r(dt[Math.ceil(.95*n)-1]),worst:r(dt[n-1]),maxCalls:Math.max(...rows.map(a=>a[1])),maxTris:Math.max(...rows.map(a=>a[2])),shadows:rows[n-1][5]-rows[0][5],clockDelta:BD.clock-clock,before:sv,after:BD.view.slice(),startMemory:mem,endMemory:BD.lodCounts,gl:BD.gl.getError(),last:BD.stats,columns:['dt ms','calls','triangles','azimuth','span','shadow passes','last selection ms'],rows}
 }""",[opt.n,what])
 result['scene']=i
 if pts:gesture('End',[])
 print(i,what,{k:v for k,v in result.items() if k not in ['last','rows','columns','before','after','startMemory','endMemory']},flush=True)
 assert not result['gl'] and result['contacts']==len(pts)and result['rendered']>=opt.n and result['clockDelta']>0
 return result
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=opt.browser,headless=True,args=flags)
 p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1.25,is_mobile=True,has_touch=True,reduced_motion='reduce')
 failures=[]
 p.on("pageerror",lambda e: failures.append(str(e)))
 p.on("console",lambda m:print(m.type,m.text[:300],flush=True) if m.type in ('error','warning') else None)
 p.on("request",lambda r: failures.append(r.url)if r.url.startswith('http')else None)
 p.context.set_offline(True)
 cdp=p.context.new_cdp_session(p);p.goto((base/'index.html').as_uri()+'?still',timeout=80000,wait_until='domcontentloaded')
 p.wait_for_function('!!window.BD || document.body.classList.contains("static")',timeout=90000)
 p.wait_for_timeout(550)
 assert p.evaluate('!!window.BD'), failures
 info=p.evaluate('({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,buffer:[BD.gl.drawingBufferWidth,BD.gl.drawingBufferHeight],gpu:BD.stats.gpu,initial:BD.stats})')
 print(info['gpu'],info['initial']['cache'],flush=True)
 if opt.metrics:
  print(p.evaluate("stageItems.map(m=>[m.name,m.geometry.index?.count/3,m.count,m.visible])"),flush=True)
 info['chromium']=b.version;log=dict(info=info,pairs=[],bench=[],errors=failures)
 for i in [int(x)for x in opt.view.split(',')]:
  if opt.mode in ('all','shots'):
   for what in ('hold','rotate','pinch'):
    log['pairs'].append(pair(i,what));save('_test',log)
  if opt.mode!='shots':
   for what in (('still','rotate','pinch')if opt.mode in ('all','bench')else opt.mode.split(',')):
    log['bench'].append(bench(i,what));save('_test',log)
 b.close()
 assert not failures,failures
