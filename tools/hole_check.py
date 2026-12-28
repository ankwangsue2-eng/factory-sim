"""층 구멍 아래가 막혔나(민 판 하나로 덮였나)를 화면 색으로 잼: python3 tools/hole_check.py <나올 폴더> [층…]
 구멍 = 8층 하늘 마당 둥근 구멍(8~12층 보기에서 다) + 그 층 자료의 통 공간(voids) + 에스컬 두 곳. 바로 위에서 찍어 구멍 안의 '가장 넓은 한 색(±5)' 몫을 셈.
 85 % 넘으면 막힘 의심, 까만 색(밝기 45 아래)이 50 % 넘어도 불합격. 낮·저녁·밤 셋 다(DAYS=0,1,2). 끝값 1 = 불합격 있음. 찍은 것도 폴더에 남김(눈으로 볼 것)"""
import sys,os,io,numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
out=sys.argv[1];F=sys.argv[2:] or [f'{i}F' for i in range(1,13)];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');bad=[];DAY=[int(v) for v in os.environ.get('DAYS','0,1,2').split(',')];DN=['낮','저녁','밤']
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in F:
    p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav,button{display:none!important}')
    p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.wait_for_timeout(6000);y=p.evaluate('()=>readPose()[1]');n=int(f[:-1])
    H=[(v[0],[v[1],v[2],v[3],v[4]]) for v in p.evaluate("""n=>(window.sectionFloors12?.[n-1]?.voids||[]).map(([l],i)=>{const x=l.map(q=>q[0]),y=l.map(q=>q[1]);return ['통공간'+(i+1),(Math.min(...x)+Math.max(...x))/2+260,18-(Math.min(...y)+Math.max(...y))/2,Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y)]})""",n)]
    if 8<=n<=12:H.append(('둥근구멍',[300,-51.65,10,10]))
    if n<=11:H+=[('에스컬서',[277,-20.5,3,9]),('에스컬동',[323,-20.5,3,9])]
    for d in DAY:
     p.evaluate('d=>setDay(d)',d);p.wait_for_timeout(2500)
     for nm,(x,z,W,D) in H:
       h=max(12,D*1.6,W*1.6*844/390);p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[x,y,z,0,1.55,h]);p.wait_for_timeout(2500);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(500)
       p.evaluate('async()=>{await window.GPU46?.calm?.()}');im=Image.open(io.BytesIO(p.screenshot())).convert('RGB');k=im.height/h;c=im.crop((int(390-W*.4*k),int(844-D*.4*k),int(390+W*.4*k),int(844+D*.4*k)));c.save(f'{out}/구멍_{f}_{nm}_{DN[d]}.jpg',quality=80)
       a=np.asarray(c).reshape(-1,3).astype(int);q=a//10;u,ix,ct=np.unique(q,axis=0,return_inverse=True,return_counts=True);m=np.median(a[ix.ravel()==ct.argmax()],0);same=100*(abs(a-m).max(1)<=5).mean();dark=100*(a@[.299,.587,.114]<45).mean()
       no=same>85 or dark>50;bad+=[f+' '+nm+' '+DN[d]] if no else [];print(f,nm,DN[d],'한 색 몫 %',round(same),'그 색',m.astype(int).tolist(),'까만 몫 %',round(dark),'불합격' if no else '',flush=True)
    p.close()
  b.close()
print('불합격',bad);sys.exit(bool(bad))
