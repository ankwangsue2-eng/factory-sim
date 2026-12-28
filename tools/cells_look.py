"""층 몇 칸만 ci_shoot 과 같은 자리·크기로: python3 tools/cells_look.py <나올 폴더> <칸번호,…> <층…>   (0 = 전체, 1~15 = 칸, 가로:세로[:폭[:높이각]] = 그 자리)"""
import sys,os,json
from playwright.sync_api import sync_playwright
out=sys.argv[1];cells=[int(x) if ':' not in x else x for x in sys.argv[2].split(',')];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE')
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
C=[(x,z) for z in (-40,-8,24) for x in (266,287,307,327,348)]
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[3:]:
    p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(600000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]));p.on('console',lambda m:er.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'GL Driver' not in m.text else None)
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.wait_for_timeout(2500);os.environ.get('MIN') and p.evaluate('m=>Day33.seek(m)',int(os.environ['MIN']));y=p.evaluate('()=>readPose()[1]')
    for n in cells:
      q=[307,y,-8,0,1.2,max(188,146/(390/844))] if n==0 else [*(lambda v:[v[0],y,v[1],0,v[3] if len(v)>3 else 1.0,v[2] if len(v)>2 else 46])([float(t) for t in n.split(':')])] if isinstance(n,str) else [C[n-1][0],y,C[n-1][1],0,1.0,46]
      p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',q);p.wait_for_timeout(2500);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(500);p.evaluate('async()=>{await window.GPU46?.calm?.()}');p.screenshot(path=f'{out}/{f}_칸{str(n).replace(":","_").zfill(2)}.jpg',type='jpeg',quality=78)
    print(f,'오류',er[:3],p.evaluate('()=>JSON.stringify({calls:R.info.render.calls,tri:B5.C?.staticBatch?.triangles})'),flush=True);p.close()
  b.close()
