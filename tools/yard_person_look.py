#!/usr/bin/env python3
"""가운데 마당 사람이 위층 보기에서 제자리에 그려지나: 층마다 그 사람(기본 490 = 4층 정원사)의 자료 자리를 화면 한가운데에 놓고 찍음(빨간 십자 = 자료 자리).
  python3 tools/yard_person_look.py <나올 폴더> <사람 번호> <층…>   사람이 십자에서 벗어나 있으면 그리는 자리가 어긋난 것"""
import sys,os,io,json
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
out=sys.argv[1];who=int(sys.argv[2]);os.makedirs(out,exist_ok=True)
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[3:]:
    p=b.new_page(viewport={'width':600,'height':600},user_agent=UA);p.set_default_timeout(600000)
    try:
      p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
      p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.wait_for_timeout(5000)
      r=p.evaluate('''k=>{const c=Life20.center6,L=c?.poses||[],o=L.find(o=>o.id===k),low=L.filter(o=>o.h<20);return {n:L.length,low:low.length,time:c?.time,o:o&&{x:o.x,y:o.y,h:o.h,k:o.k,item:o.item,level:o.level},eg:low.slice(0,6).map(o=>[o.id,+o.x.toFixed(1),+o.y.toFixed(1),o.h,o.k])}}''',who)
      print(f,json.dumps(r,ensure_ascii=False),flush=True)
      if r['o']:
        o=r['o']
        for tag,size in [('가까이',9),('넓게',26)]:
          p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[260+o['x'],o['h'],18-o['y'],0,1.0,size]);p.wait_for_timeout(1500)
          q=p.evaluate('k=>{const o=Life20.center6.poses.find(o=>o.id===k);return o&&[o.x,o.y,o.h]}',who)
          p.evaluate('a=>{setPose(a);dirty=true}',[260+q[0],q[2],18-q[1],0,1.0,size]);p.wait_for_timeout(700)
          im=Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB');d=ImageDraw.Draw(im);d.line((300,270,300,330),fill=(255,0,0),width=2);d.line((270,300,330,300),fill=(255,0,0),width=2);im.save(f'{out}/{f}_{who}_{tag}.jpg',quality=88)
    except Exception as e:print(f,'실패',str(e)[:300],flush=True)
    p.close()
  b.close()
