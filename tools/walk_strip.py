#!/usr/bin/env python3
"""걷는 모습이 튀지 않나 이어 찍기: python3 tools/walk_strip.py <나올 폴더> <층>  (PORT, FPS=4,12, SPAN=0(전체),90, N=14)
시계를 손으로 1/FPS 초씩 넘기며 걷는 사람 셋을 따라가 자른 그림을 옆으로 이음. 위 줄 = 끔(전처럼), 아래 줄 = 켬. 사람 화면 자리가 한 장에 얼마나 옮겨 가는지(점)도 적음."""
import sys,os,io,base64
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
out,f=sys.argv[1:3];os.makedirs(out,exist_ok=True);E=os.environ.get;exe=E('CHROME_EXE');port=E('PORT','8977');N=int(E('N','14'))
SET='''async([on,h])=>{globalThis.ANS_CALC46=on;paused=true;if(h){const q=readPose();finishInertia();armed=false;view=-2;q[5]=h;q[0]=300;setPose(q)}dirty=true;for(let i=0;i<5;i++)drawB5(.05)
 window.see46=a=>{const c=window.cam,v=new THREE.Vector3(a.rx,.9+(PEOPLE_FLOOR[People6.live.key].ground||0),a.ry).project(cam);return [(v.x+1)/2*R.domElement.width,(1-v.y)/2*R.domElement.height]}
 const L=People6.live.control.latest.filter(a=>a.walk>.9&&a.goal&&!a.cart7&&Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry)>4).filter(a=>{const [x,y]=see46(a);return x>60&&y>90&&x<R.domElement.width-60&&y<R.domElement.height-90});window.pick46=L.slice(0,3).map(a=>a.id);return pick46.length}'''
STEP='''([dt])=>{drawB5(dt);const L=People6.live.sim.roster;return [R.domElement.toDataURL('image/png').split(',')[1],pick46.map(id=>{const a=L.find(a=>a.id===id);return see46(a)})]}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':360,'height':780},device_scale_factor=2.8,is_mobile=True,has_touch=True);p.set_default_timeout(600000);p.on('pageerror',lambda e:print('오류',str(e)[:200]))
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(9000)
  for h in [float(x) for x in E('SPAN','0,90').split(',')]:
    c=26 if not h else 44;z=6 if not h else 4
    for fps in [float(x) for x in E('FPS','4,12').split(',')]:
      S=Image.new('RGB',(N*(c*z+2),6*(c*z*3//2+4)),'red')
      for r,on in enumerate((False,True)):
        n=p.evaluate(SET,[on,h]);path=[[] for _ in range(n)]
        for k in range(N):
          d,at=p.evaluate(STEP,[1/fps]);I=Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB')
          for m,(x,y) in enumerate(at):
            path[m].append((x,y));H=c*3//4;q=I.crop((int(x-c/2),int(y-H),int(x-c/2)+c,int(y-H)+c*3//2)).resize((c*z,c*3//2*z),0);S.paste(q,(k*(c*z+2),(m*2+r)*(c*z*3//2+4)))
        print(f,'폭',h or '전체',fps,'장','켬' if on else '끔','한 장에 옮긴 점',[[round(((a[0]-b[0])**2+(a[1]-b[1])**2)**.5,1) for a,b in zip(q,q[1:])] for q in path],flush=True)
      S.save(f'{out}/걷기_{f}_{int(h) or "전체"}_{int(fps)}장.png')
  b.close()
