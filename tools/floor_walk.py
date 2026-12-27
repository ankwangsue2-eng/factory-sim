#!/usr/bin/env python3
"""층을 옮겨 다니며 다 열리는지(뒤에 여는 층이 앞 층 치우기에서 멈추는 고장을 잡음, 12/27 8층→5층)
  FLOAT_URL=http://127.0.0.1:8977 python3 tools/floor_walk.py 8F 5F 4F , 9F 3F     쉼표 = 창을 새로 염. 하나라도 안 열리면 끝값 1"""
import sys,os
from playwright.sync_api import sync_playwright
U=os.environ.get('FLOAT_URL','http://127.0.0.1:8985');exe=os.environ.get('CHROME_EXE');bad=0
with sync_playwright() as w:
  for seq in ' '.join(sys.argv[1:]).split(','):
    b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
    p=b.new_page(viewport={'width':320,'height':300});p.set_default_timeout(300000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]));p.on('console',lambda m:m.type=='error' and er.append(m.text[:200]))
    try:
      p.goto(U+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');was='바깥'
      for f in seq.split():
        r=p.evaluate('''async k=>{let e='';try{await enterFloor(k)}catch(x){e=String(x).slice(0,160)}await new Promise(r=>setTimeout(r,3000));const t=document.body.innerText;return [e,t.match(/[^\\n]*열지 못했습니다[^]{0,160}/)?.[0]||'',t.match(/층 고르기\\n([^\\n]+)/)?.[1]||'']}''',f)
        ok=not r[0] and not r[1] and not er;bad+=not ok;print(was,'→',f,'열림' if ok else '안 됨','보이는 층:',r[2],r[0],r[1].replace('\n',' '),er[:3],flush=True);er.clear();was=f
    except Exception as e:bad+=1;print(seq,'멈춤',str(e)[:200],flush=True)
    b.close()
sys.exit(1 if bad else 0)
