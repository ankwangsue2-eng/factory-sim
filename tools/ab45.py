import sys,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
import io
out={}
with sync_playwright() as w:
  import os;os.makedirs('out',exist_ok=True)
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  for q in ('','&fine45=0'):
    p=b.new_page(viewport={'width':412,'height':800},device_scale_factor=2);p.set_default_timeout(250000);p.on('pageerror',lambda e:print('E',str(e)[:300]))
    p.goto('http://127.0.0.1:8977/a26/index.html?people=1&debug'+q,wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
    t=time.time();p.evaluate('async k=>{await enterFloor(k)}','5F');print(q or '켬',round(time.time()-t,1),'초');p.wait_for_timeout(6000)
    p.evaluate("()=>{try{Life20.pause?.()}catch(e){}window.__stop=1;const r=window.requestAnimationFrame;}")
    out[q]=p.screenshot(type='png');s=p.evaluate("()=>document.body.innerText.match(/[^\\n]*△[^\\n]*/)?.[0]");print(q or '켬',s);open('out/ab45_'+('off' if q else 'on')+'.png','wb').write(out[q]);p.close()
  b.close()
