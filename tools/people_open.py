"""층마다 게임에서 열어 사람이 나오나(깃허브용): python3 tools/people_open.py <나올 폴더> <층…>  사람 수·그린 수·오류, 위에서 찍은 사진 한 장씩"""
import sys,os
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);err=[];bad=0
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':390,'height':600},device_scale_factor=1,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(300000);p.on('pageerror',lambda e:err.append(f+' '+str(e)[:300]));p.on('console',lambda m:print('  말',m.text[:700]) if '사람' in m.text else None)
    p.goto('http://127.0.0.1:8977/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
    p.evaluate('async k=>{await enterFloor(k)}',f);p.evaluate('async()=>{for(let i=0;i<900&&!(window.People6?.live?.on);i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(5000)
    r=p.evaluate('()=>{const L=People6.live,s=L?.sim,A=s?[...s.active].filter(a=>a.f?.key===L.key):[];const n=A.length;for(let i=0;i<300;i++)Life20.advance(1/30);return {켜짐:!!L?.on,사람:n,손님:A.filter(a=>a.role==="guest").length,"10초뒤":s?[...s.active].filter(a=>a.f?.key===L.key).length:0,걷는중:A.filter(a=>Math.hypot(a.x-a.px,a.y-a.py)>.02).length}}')
    ok=r['켜짐'] and (r['손님']>0 or f in('14F','15F')) and r['걷는중']>0;bad+=not ok;print('합격' if ok else '불합격',f,r,flush=True);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(800);p.screenshot(path=f'{out}/{f}.jpg',type='jpeg',quality=80);p.close()
  b.close()
print('오류',err[:6]);sys.exit(1 if err or bad else 0)
