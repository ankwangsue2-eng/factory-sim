import sys,time
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
  import os;os.makedirs('out',exist_ok=True)
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':300,'height':500});p.set_default_timeout(250000);p.on('pageerror',lambda e:print('E',str(e)[:300],flush=True));p.on('console',lambda m:print('C',m.text[:500],flush=True) if "program not valid" not in m.text else None if ('사람' in m.text or 'program' in m.text) else None)
  p.goto('http://127.0.0.1:8977/a26/index.html?people=1',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
  for f in sys.argv[1:]:
    p.evaluate('async k=>{await enterFloor(k)}',f)
    print(f,p.evaluate("()=>{const W=ANS_WARDROBE,n={};for(const v of ['여','남','아이','아기'])for(const k of ['윗옷','신발','가방'])n[v+k]=W.find({칸:k,누구:v}).length;return JSON.stringify([W.size,W.season(),n])}"),flush=True)
    for i in range(5):
      p.wait_for_timeout(3000);p.evaluate("()=>{for(let i=0;i<900;i++)Life20.advance(1/30)}")
    print(f,p.evaluate("()=>{const L=People6.live;return JSON.stringify({on:L?.on,n:L?.sim?[...L.sim.active].filter(a=>a.f?.key===L.key).length:0})}"),flush=True);p.screenshot(path=f'out/two_{f}.jpg',type='jpeg')
  b.close()
