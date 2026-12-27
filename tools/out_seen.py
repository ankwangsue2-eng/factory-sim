#!/usr/bin/env python3
"""층 안에서 보이는 바깥 주차장 줄·차: python3 tools/out_seen.py <나올 폴더> <thin|car> <층…>
층마다 넓게(전체)·비스듬히 창밖이 보이는 자리에서 켬/끔을 같은 순간에 찍어 견줌. 끔을 두 번 찍어 흔들림도 잼. 사진 = 왼쪽 끔, 가운데 켬, 오른쪽 다른 점(24/255)."""
import sys,os,io,base64
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
out,what=sys.argv[1:3];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');PORT=os.environ.get('PORT','8977');err=[]
SHOT="""async([q,on,what])=>{paused=true;finishInertia();armed=false;view=-2;if(what==='car')globalThis.CarFine=on;else ThinLine46.on.value=on?1:0;
 const go=q=>{setPose(q);if(typeof lower!=='undefined'&&lower){B5.pose(q);B5.render(b5Time)}else{dirty=true;draw(0)}};go([q[0]+4,q[1],q[2]+4,q[3],q[4],q[5]*1.2]);go(q);go(q);
 const c=R.domElement;return await new Promise(r=>c.toBlob(b=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)},'image/png'))}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':412,'height':915},device_scale_factor=3,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'GL Driver' not in m.text else None)
  p.goto(f'http://127.0.0.1:{PORT}/a26/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded',timeout=600000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(9000)
  for f in sys.argv[3:]:
    if f!='밖':p.evaluate('async k=>{await enterFloor(k)}',f)
    p.wait_for_timeout(9000);y=p.evaluate('()=>readPose()[1]')
    for n,q in (('전체',[307,y,-8,.4,.9,230]),('남서',[307,y,20,5.6,.75,170]),('동쪽끝',[345,y,0,1.2,.7,70]),('창밖',[330,y,25,.6,.35,60])):
      I=[Image.open(io.BytesIO(base64.b64decode(p.evaluate(SHOT,[q,o,what])))).convert('RGB') for o in (False,False,True)]
      D=lambda a,c:ImageChops.difference(a,c).convert('L').point(lambda v:255 if v>24 else 0);pc=lambda d:round(100*d.histogram()[255]/(d.width*d.height),3);d=D(I[0],I[2])
      m=Image.new('RGB',(d.width*3,d.height));[m.paste(v,(d.width*i,0)) for i,v in enumerate((I[0],I[2],d.convert('RGB')))];m.save(f'{out}/{f}_{n}.png')
      print(f,n,'다른 점 %',pc(d),'흔들림 %',pc(D(I[0],I[1])),flush=True)
    p.evaluate('()=>{paused=false}')
  print('오류·경고',len(err),err[:6],flush=True);b.close()
