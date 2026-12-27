"""고친 자리 사진: python3 tools/float_look.py <나올 폴더> '[["6F",[x,y,z,돌림,기울기,폭],"이름"],…]'  (서버 FLOAT_URL, 사람 켬)"""
import sys,json,os,time
from playwright.sync_api import sync_playwright
out,L=sys.argv[1],json.loads(sys.argv[2]);os.makedirs(out,exist_ok=True);er=[];T=time.time();exe=os.environ.get('CHROME_EXE')
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':360,'height':658},device_scale_factor=2);p.set_default_timeout(400000);p.on('pageerror',lambda e:er.append(str(e)[:200]));p.on('console',lambda m:m.type=='error' and er.append(m.text[:200]))
  p.goto(os.environ.get('FLOAT_URL','http://127.0.0.1:8985')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}');cur=None
  for f,q,n in L:
    if f!=cur:p.evaluate('async k=>{await enterFloor(k)}',f);p.evaluate('async()=>{for(let i=0;i<600&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(2500);cur=f
    p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',q);p.wait_for_timeout(2300);p.evaluate('a=>{setPose(a);dirty=true}',q);p.wait_for_timeout(600);p.screenshot(path=f'{out}/{n}.jpg',quality=85,type='jpeg');print(n,round(time.time()-T),'초',flush=True)
  print('오류',er[:5]);b.close()
if any('Error' in e for e in er):sys.exit('불합격: 화면 오류 — 층이 안 열렸을 수 있음')   # 12/27: 2·3층이 안 열렸는데 사진 도구가 조용히 넘어감
