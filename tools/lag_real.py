#!/usr/bin/env python3
"""진짜 화면 고리로 손처럼 휠·끌기를 해 보고 오류가 없는지: python3 tools/lag_real.py <나올 폴더> <층|외부…>  (PORT) 마지막 화면도 남김"""
import sys,os
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);E=os.environ.get;port=E('PORT','8977')
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':E('CHROME_EXE')} if E('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':480,'height':640},device_scale_factor=1);p.set_default_timeout(600000);er=[]
  p.on('pageerror',lambda e:er.append(str(e)[:300]));p.on('console',lambda m:er.append(m.type+' '+m.text[:300]) if m.type in('error','warning') and 'GL Driver' not in m.text and 'GPU stall' not in m.text else None)
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&carfine=1&seed=7&at=780'+E('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  for f in sys.argv[2:]:
    ok=p.evaluate('async k=>{if(k==="외부"){leaveB5();return !lower}for(let i=0;i<8;i++){try{return !!(await enterFloor(k))}catch(e){await new Promise(r=>setTimeout(r,2500))}}}',f);p.wait_for_timeout(9000)
    info=lambda:p.evaluate('()=>[GPU46.shots,Hold47.shown,Lag47.beat.k,+readPose()[5].toFixed(1),+readPose()[3].toFixed(2),window.People6?.live?.control?.latest?.length||0,R6Health.stopped,GPU46.stats.gates||0]')
    a=info();p.screenshot(path=f'{out}/진짜_{f}_0.jpg',type='jpeg',quality=80);p.mouse.move(240,330)
    for _ in range(14):p.mouse.wheel(0,-240);p.wait_for_timeout(260)
    p.wait_for_timeout(5000);c=info();p.screenshot(path=f'{out}/진짜_{f}_1.jpg',type='jpeg',quality=80)
    p.mouse.down(button='right');[(p.mouse.move(240+i*9,330),p.wait_for_timeout(200)) for i in range(16)];p.mouse.up(button='right')
    for _ in range(14):p.mouse.wheel(0,240);p.wait_for_timeout(260)
    p.wait_for_timeout(7000);d=info();p.screenshot(path=f'{out}/진짜_{f}_2.jpg',type='jpeg',quality=80)
    print(f,ok,'[그린 장, 옮긴 장, 박자, 폭, 각도, 사람, 멈춤, 문]',a,c,d,'오류',er[:6],flush=True);er.clear()
  b.close()
