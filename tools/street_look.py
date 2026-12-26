"""거리 사람 연속 사진(깃허브용): python3 tools/street_look.py <나올 폴더> [주소 뒤 ?people=1]
횡단보도 옆 인도와 길 끝을 5초 간격 6장씩. 갑자기 생기거나 사라지는 사람이 없는지 봄. 서버(8977)가 떠 있어야 함"""
import sys,os,io,time
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1];Q=sys.argv[2] if len(sys.argv)>2 else '?people=1';os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');err=[];t=time.time()
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':600},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(400000);p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.goto(f'http://127.0.0.1:8977/a26/index.html{Q}',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}');p.wait_for_timeout(9000)
  for name,x,z,h in [('건너편동쪽',379,104,34),('건너편서쪽',228,104,34),('동쪽끝',397,90,60)]:
    p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[x,1,z,0,.85,h]);p.wait_for_timeout(6000);ims=[]
    for i in range(6):
      p.evaluate('()=>{dirty=true}');p.wait_for_timeout(400);ims.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=85))).convert('RGB').resize((390,600)));p.wait_for_timeout(4600)
    M=Image.new('RGB',(1170,1200));[M.paste(m,(i%3*390,i//3*600)) for i,m in enumerate(ims)];M.save(f'{out}/밖_17{name}.jpg',quality=84);print(name,round(time.time()-t),flush=True)
  b.close()
print('오류',err[:6])
