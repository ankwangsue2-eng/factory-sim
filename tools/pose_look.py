"""한 자리를 정한 눈길로 찍기: python3 tools/pose_look.py <폴더> '{"12F":{"계단위":[268.8,1,-42.4,0,0.7,12]}}'   층 '밖' = 바깥 보기, MIN=시각(분), ADV=그 뒤 사람 시간 초   [x, 층 바닥에서 높이, z, 방향, 내려보는 각, 세로 m]"""
import sys,os,json
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE')
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f,S in json.loads(sys.argv[2]).items():
    p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');f!='밖' and p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.wait_for_timeout(5000);y=0 if f=='밖' else p.evaluate('()=>readPose()[1]')
    os.environ.get('MIN') and p.evaluate('m=>Day33.seek(m)',int(os.environ['MIN']))
    if os.environ.get('ADV'):p.evaluate('n=>{for(let i=0;i<n;i++)Life20.advance(.1)}',int(float(os.environ['ADV'])*10));p.wait_for_timeout(1500) # 사람 시간을 ADV 초 앞으로
    for n,(x,h,z,a,e,s) in S.items():
      p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[x,y+h,z,a,e,s]);p.wait_for_timeout(3000);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(500);p.screenshot(path=f'{out}/{f}_{n}.jpg',type='jpeg',quality=85);print(f,n,flush=True)
    p.close()
  b.close()
