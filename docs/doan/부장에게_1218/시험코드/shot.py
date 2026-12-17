import sys,base64,time
from playwright.sync_api import sync_playwright
url,tag=sys.argv[1],sys.argv[2]
P={'위':[309,0,-29,0,1.5,22],'비스듬':[309,0,-29,0,.95,20]}
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--disable-dev-shm-usage'])
  g=b.new_page(viewport={'width':800,'height':600});g.set_default_timeout(230000);t=time.time()
  g.on('crash',lambda *_:print('꺼짐'))
  g.goto(url+'/index.html?debug')
  print(tag,g.evaluate("async()=>{const ok=await window.ready;if(!ok)return false;paused=true;armed=false;view=-2;follow=null;const f=await enterFloor('1F');dirty=false;return !!f}"),round(time.time()-t),flush=True)
  for k,v in P.items():
    u=g.evaluate("async p=>{armed=false;view=-2;follow=null;paused=true;setPose(p);drawB5(0);await boot.frame();setPose(p);B5.shot(p,b5Time);dirty=false;return el.toDataURL('image/jpeg',.92)}",v)
    open(f'/home/claude/ws/계단칸_비교/{tag}_{k}.jpg','wb').write(base64.b64decode(u.split(',')[1]));print(k,round(time.time()-t),flush=True)
  b.close()
