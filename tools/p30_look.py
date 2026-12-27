"""충전 칸 보통 차(P30): python3 tools/p30_look.py <나올 폴더> → B3~B5 충전 칸마다 선 차 이름, 273.47 칸을 가까이"""
import sys,os,io
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');ims=[];err=[]
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':360,'height':420},device_scale_factor=2);p.set_default_timeout(400000);p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.goto(f"http://127.0.0.1:{os.environ.get('PT','8977')}/a26/index.html?people=1&at=14:10",wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  for fl in (sys.argv[2].split(',') if len(sys.argv)>2 else ('B3','B4','B5')):
    p.evaluate('async k=>{await enterFloor(k)}',fl);p.wait_for_timeout(9000);y=p.evaluate('()=>readPose()[1]')
    L=p.evaluate("()=>{const c=[...B5.traffic.stage.cars.values()];return c.filter(c=>!c.live).map(c=>[Cars26.head.cars[c.type].key,+c.x.toFixed(2),+c.z.toFixed(2)])}")
    ev=[v for v in L if v[0]=='ev6'];zs=sorted({v[2] for v in ev});xs=[v[1] for v in ev];print(fl,'전기차',len(ev),ev[:12],flush=True)
    near=[v for v in L if abs(v[1]-273.466)<1.3 or any(abs(v[1]-e[1])<5.6 and abs(v[2]-e[2])<.8 for e in ev) and v[0]!='ev6'];print('  가까운 칸',near[:14],flush=True)
    z=ev[0][2] if ev else 40
    for v in near[:14]:
      if abs(v[1]-273.466)<.4:z=v[2]
    p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[273.47,y+.6,z,.6,.75,8]);p.wait_for_timeout(3000)
    for _ in range(3):ims.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=88))).convert('RGB').resize((360,420)));p.wait_for_timeout(2500)
  p.evaluate('async k=>{await enterFloor(k)}','B4');p.wait_for_timeout(9000);y=p.evaluate('()=>readPose()[1]');C=[]
  p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[271.6,y+.8,55.2,.6,.8,4.6])
  for i in range(12):p.wait_for_timeout(5000);C.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=88))).convert('RGB').resize((360,420)));print(p.evaluate('()=>JSON.stringify(MomB3B5?.report?.()||MomB3B5?.seen&&[...MomB3B5.seen]||Object.keys(window.MomB3B5||{}))')[:300],flush=True)
  N=Image.new('RGB',(1440,1260));[N.paste(m,(i%4*360,i//4*420)) for i,m in enumerate(C)];N.save(out+'/P30직원.jpg',quality=86)
  b.close()
M=Image.new('RGB',(1080,420*max(1,len(ims)//3)));[M.paste(m,(i%3*360,i//3*420)) for i,m in enumerate(ims)];M.save(out+'/P30.jpg',quality=86);print('오류',err[:5])
