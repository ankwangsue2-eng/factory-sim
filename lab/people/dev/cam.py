from playwright.sync_api import sync_playwright
from pathlib import Path as P
import sys,os,json,base64,time
P(".work").mkdir(exist_ok=True)
if P("dev/fonts.conf").exists() and P("/usr/share/fonts/openai-sans").exists():os.environ["FONTCONFIG_FILE"]=str(P("dev/fonts.conf").absolute())
def browser(w):
 return w.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium' if P('/tmp/chromium').is_file() else '/usr/bin/chromium'),args=['--no-sandbox','--no-zygote','--single-process','--disable-features=UseDBus','--disable-site-isolation-trials','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-gpu-watchdog'])
def page(b,w=640,h=800,err=None):
 p=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=1);p.set_default_timeout(20000)
 def error(t):
  print(t[:1600],flush=True)
  if err!=None:err.append(t)
 p.on('pageerror',lambda e:error(str(e)));p.on('console',lambda m:error(m.text)if m.type=='error'else None)
 return p
def save(p,name):
 data=p.evaluate('()=>document.querySelector("canvas").toDataURL("image/png")')
 P(name).write_bytes(base64.b64decode(data.split(',')[1]))
