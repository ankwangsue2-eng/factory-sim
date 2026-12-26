"""유리·중정 눈검사 사진: 층마다 네 자리를 한 장으로 붙임. 직원용 컴퓨터(tools/look.sh)에서 돌림.
  python3 tools/glass_look.py <나올 폴더> <층…>     층 대신 바깥 = 낮·밤 여섯 자리
  자리를 직접: 9F@318,-16,-.75,.5,18@…  (x, z, 방향, 내려보는 각, 넓이) · OPEN=1 이면 자동 유리문을 연 채로 찍음
화면 오류가 있으면 끝값 1"""
import sys,os,io
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);err=[];exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');OPEN=os.environ.get('OPEN')=='1'
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
IN=[[300,-14,0,.85,46],[316,-22,-.75,.6,20],[273,-6,.4,.85,20],[300,-54,0,.7,34]]
OUT=[[300,40,-10,0,.75,60,0],[315,38,0,-.7,.5,22,0],[300,3,30,0,.35,18,0],[300,3,30,0,.35,18,2],[300,45,70,.5,.3,110,0],[300,12,-22,0,.6,34,0]]
SET="a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}"
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(400000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:200]) if m.type=='error' and 'ERR_' not in m.text and '404' not in m.text else None)
  p.goto(f'http://127.0.0.1:{port}/a26/index.html',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  def shoot(pose,wait):p.evaluate(SET,pose);p.wait_for_timeout(wait);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(500);return Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=88))).convert('RGB')
  for a in sys.argv[2:]:
    f,*own=a.split('@');I=[]
    if f=='바깥':
      for q in OUT:p.evaluate('d=>setDay(d)',q[6]);I.append(shoot(q[:6],4500))
      p.evaluate('()=>setDay(0)')
    else:
      p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(2500);y=p.evaluate('()=>readPose()[1]')
      if OPEN:print(f,'문',p.evaluate("()=>{const L=(window.Gate26?.handles||[]);for(const h of L)h.setOpen(1);window.Gate26&&(Gate26.hold=1);dirty=true;return L.map(h=>h.id)}"),flush=True)
      for q in [list(map(float,s.split(','))) for s in own] or IN:I.append(shoot([q[0],y,*q[1:]],2200))
    W=Image.new('RGB',(470*len(I),1017))
    for i,m in enumerate(I):W.paste(m.resize((470,1017),Image.LANCZOS),(470*i,0))
    W.save(f'{out}/{f}{"_열림" if OPEN else ""}.jpg',quality=86);print(f,'찍음',flush=True)
  b.close()
print('화면 오류',err);sys.exit(1 if err else 0)
