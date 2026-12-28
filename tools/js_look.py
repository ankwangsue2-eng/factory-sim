"""한 층을 열고 자바스크립트 값 하나를 찍음: python3 tools/js_look.py <층> '<()=>값>' [먼저 돌릴 초=20]"""
import sys,os,json
from playwright.sync_api import sync_playwright
f,js=sys.argv[1:3];sec=float(sys.argv[3]) if len(sys.argv)>3 else 20
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':640});p.set_default_timeout(600000);p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.evaluate('async()=>{for(let i=0;i<900&&!window.People6?.live?.on;i++)await new Promise(r=>setTimeout(r,100))}')
  print('0초',json.dumps(p.evaluate(js),ensure_ascii=False)[:3000],flush=True);p.evaluate('s=>{for(let t=0;t<s;t+=.25)Life20.advance(.25)}',sec);print(sec,'초',json.dumps(p.evaluate(js),ensure_ascii=False)[:3000]);b.close()
