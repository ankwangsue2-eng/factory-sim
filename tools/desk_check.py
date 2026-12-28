"""15층 책상 의자에 앉아 일하는 직원 수를 진짜 화면에서: python3 tools/desk_check.py [초=60]   합격: 늘 6명 넘게"""
import sys,os,json
from playwright.sync_api import sync_playwright
sec=float(sys.argv[1]) if len(sys.argv)>1 else 60
J="()=>{const L=People6.live,f=L.sim.frames[L.key],C=PEOPLE_FLOOR[L.key].D.chairs,A=[...L.sim.active].filter(a=>a.f===f),S=A.filter(a=>a.sit4>.5);return [A.length,S.length,S.filter(a=>{const c=C[a.chair];return c&&!c[8]&&c[4]>=.58&&c[4]<=.66}).length]}"
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  er=[];p=b.new_page(viewport={'width':390,'height':640});p.set_default_timeout(600000);p.on('pageerror',lambda e:er.append(str(e)[:200]));p.on('console',lambda m:er.append(m.text[:400]) if '껐습니다' in m.text else None)
  p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.evaluate('k=>enterFloor(k).then(()=>0)','15F');p.evaluate('async()=>{for(let i=0;i<900&&!window.People6?.live?.on;i++)await new Promise(r=>setTimeout(r,100))}')
  R=[]
  for i in range(int(sec/10)+1):R.append(p.evaluate(J));p.evaluate('()=>{for(let i=0;i<40;i++)Life20.advance(.25)}')
  ok=min(r[2] for r in R)>=6 and not er;print('합격' if ok else '불합격','15F [모두, 앉은, 책상]',R,'오류',er[:2]);b.close();sys.exit(0 if ok else 1)
