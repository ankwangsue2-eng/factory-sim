"""에스컬레이터 두 줄을 층마다 위에서 비스듬히·바로 위에서 찍어 한 장으로(밑으로 아래층이 보이나): python3 tools/esc_look.py <층…>   out/에스컬_<층>.jpg  (한 칸 = 서쪽 비스듬·서쪽 위·동쪽 비스듬·동쪽 위)"""
import sys,os,io,time
from playwright.sync_api import sync_playwright
from PIL import Image
os.makedirs('out',exist_ok=True);exe=os.environ.get('CHROME_EXE');err=[]
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':300,'height':420},device_scale_factor=2);p.set_default_timeout(400000);p.on('pageerror',lambda e:err.append(str(e)[:200]))
  p.goto(f"http://127.0.0.1:{os.environ.get('PT','8977')}/a26/index.html?people=1&carfine=1{os.environ.get('Q','')}",wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  for f in sys.argv[1:]:
    t=time.time();p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(9000);y=p.evaluate('()=>readPose()[1]');ims=[]
    for x in (277,323):
      for v in ([.35,.95,24],[0,1.5,24]):
        p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[x,y,-20.5]+v);p.wait_for_timeout(6000);ims.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=88))).convert('RGB'))
    M=Image.new('RGB',(2400,840));[M.paste(m,(i*600,0)) for i,m in enumerate(ims)];M.save(f'out/에스컬_{f}.jpg',quality=85);print(f,round(time.time()-t),'초',err[-2:],flush=True)
  b.close()
