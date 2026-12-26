import sys,json,base64,time,zlib,numpy as np,pickle
from playwright.sync_api import sync_playwright
T='/home/claude/k6/r26/T';out={}
with sync_playwright() as w:
  b=w.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':780,'height':1000});p.set_default_timeout(180000)
  p.on('pageerror',lambda e:print('!! JS',str(e)[:400],flush=True));p.on('console',lambda m:print('콘솔',m.text[:300],flush=True) if m.type in('error','warning') else None)
  p.goto('file://'+T+'/bake.html?studio');
  for id in (sys.argv[1].split(',') if len(sys.argv)>1 else ['brand','desk','security','cleaner']):
    t=time.time();r=p.evaluate('id=>bakeRole(id)',id)
    print(id,round(time.time()-t,1),'초 그림판 배율',round(r['k'],2),r['maps'],flush=True)
    for l,m in enumerate(r['meta']):
      m['buf']={k:base64.b64decode(p.evaluate('([l,k])=>getBuf(l,k)',[l,k])) for k in ['P','C','MT','N','UV','I','VAT','BM']}
      print('  ',l,{k:v for k,v in m.items() if k not in('buf','clips')},{k:len(v)//1024 for k,v in m['buf'].items()},flush=True)
    out[id]=r;pickle.dump(out,open(T+'/bake.pkl','wb'))
  b.close()
