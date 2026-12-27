"""층에서 사람 맨몸이 어느 묶음에서 세모를 쓰나: DPR=3 python3 tools/body_bins.py <층…>"""
import sys,os
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog'])
  for f in sys.argv[1:]:
    p=b.new_page(viewport={'width':390,'height':760},device_scale_factor=float(os.environ.get('DPR','3')));p.set_default_timeout(280000);p.goto('http://127.0.0.1:8977/a26/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(3000);p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(9000)
    r=p.evaluate('''()=>{const B=Shared37.batch,v=B.wardrobe34.view,s=B.perf34.stats;return {벌:s.body45,옷벌:s.levels45,몸:s.body,옷:s.costume,점:s.vertices,쪽:s.pages,보임:s.visible,묶음:v.list45().slice(0,40)}}''')
    print(f,{k:v for k,v in r.items() if k!='묶음'},flush=True)
    for x in r['묶음']:print('   ',x,round(x[1]*x[2]),flush=True)
    p.close()
