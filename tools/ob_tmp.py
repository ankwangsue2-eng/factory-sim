import sys,os
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  for f in sys.argv[1:]:
    p=b.new_page(viewport={'width':760,'height':600});p.set_default_timeout(300000)
    p.on('console',lambda m:print('  C',m.type,m.text[:700],flush=True) if m.type in('error','warning') and 'GPU stall' not in m.text else None);p.on('pageerror',lambda e:print('  E',str(e)[:300],(e.stack or '')[:900],flush=True))
    p.goto('http://127.0.0.1:8977/a26/index.html',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
    p.evaluate("()=>{const o=Error.captureStackTrace;const S=R6Health.show||0;window.addEventListener('unhandledrejection',e=>console.error('UR',e.reason?.stack))}")
    try:p.evaluate("async k=>{try{await enterFloor(k)}catch(e){console.error('잡음',e.stack)}}",f)
    except Exception as e:print('  X',str(e)[:200])
    p.wait_for_timeout(25000)
    try:print(f,p.evaluate("()=>(document.body.innerText.match(/.*열지 못했습니다[^]{0,120}/)||['열림'])[0]"),flush=True);p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[277,1,-14.5,-.45,.5,7]);p.wait_for_timeout(5000);os.makedirs('out',exist_ok=True);p.screenshot(path=f'out/{f}.jpg',type='jpeg',quality=85)
    except Exception as e:print('  Y',str(e)[:200])
    p.close()
  b.close()
