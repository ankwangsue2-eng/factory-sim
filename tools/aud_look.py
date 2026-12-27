# 영화관 앉은 손님이 든 팝콘 통: fine45 끔(위)·켬(아래), 화면 폭 70·110·171 m: python3 tools/aud_look.py out/이름 a26
import io,sys
from playwright.sync_api import sync_playwright
from PIL import Image
import os
out,D=sys.argv[1:3];SP=[70,110,171]
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ['CHROME_EXE'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--hide-scrollbars'])
  p=b.new_page(viewport={'width':390,'height':760},device_scale_factor=2);p.set_default_timeout(280000)
  p.goto(f'http://127.0.0.1:8977/{D}/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.evaluate('()=>{Day33.paused=true}');p.add_style_tag(content='.ui,.fv,output,nav,#clock38{display:none!important}')
  p.evaluate('async k=>!!(await enterFloor(k))','1F');p.wait_for_timeout(4000);W=Image.new('RGB',(3*400,800))
  for i,s in enumerate(SP):
    for j,on in enumerate((False,True)):
      p.evaluate('([on,s])=>{Fine45.on=on;paused=true;b5Time=9.91;finishInertia();armed=false;view=-2;setPose([300,1,-16,.5,.95,s]);dirty=true}',[on,s]);p.wait_for_timeout(400);p.evaluate('async()=>{for(let i=0;i<6;i++){b5Time=9.91;B5.pose(readPose(),true);dirty=true;await boot.frame()}}');p.wait_for_timeout(1500);p.evaluate('async()=>{for(let i=0;i<2;i++){b5Time=9.91;B5.pose(readPose(),true);dirty=true;await boot.frame()}}');p.wait_for_timeout(500)
      im=Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB');im.save(f'{out}_{s}_{on}.png');k=int(55*70/s);X=int(390+42*70/s);Y=int(760-370*70/s);W.paste(im.crop((X-k,Y-k,X+k,Y+k)).resize((400,400),0),(i*400,j*400))
  W.save(out+'.png');print('ok');b.close()
