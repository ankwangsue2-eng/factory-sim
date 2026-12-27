import sys,os,time
from playwright.sync_api import sync_playwright
out='out';os.makedirs(out,exist_ok=True);err=[]
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':390,'height':600});p.set_default_timeout(200000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]+' '+str(getattr(e,'stack',''))[:300]));p.on('console',lambda m:err.append('C '+m.text[:300]) if m.type in('error','warning') and 'GL' not in m.text else None)
  t=time.time();p.goto('http://127.0.0.1:'+__import__('os').environ.get('PT','8977')+'/a26/index.html?people=1'+__import__('os').environ.get('Q',''),wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');print('바깥',round(time.time()-t,1),err,flush=True);err.clear()
  for f in sys.argv[1:]:
    t=time.time()
    try:p.evaluate('async k=>{await enterFloor(k)}',f)
    except Exception as e:err.append('E '+str(e)[:200])
    d=round(time.time()-t,1);p.wait_for_timeout(9000)
    r=p.evaluate('()=>({s:document.body.innerText.match(/[0-9,]+ △[^\\n]*/)?.[0],heap:Math.round(performance.memory?.usedJSHeapSize/1e6),fail:document.body.innerText.match(/열지 못했[^\\n]*/)?.[0]})')
    p.screenshot(path=f'{out}/{f}.jpg',type='jpeg',quality=75);print(f,d,'초',r,'오류',len(err),list(dict.fromkeys(err))[:4],flush=True);err.clear()
  b.close()
