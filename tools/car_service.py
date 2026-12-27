"""바깥에서 타고 내리는 중인 차(문 여닫는 차)가 세워 둔 차와 같은 모습인지: python3 tools/car_service.py <나올 폴더>"""
import sys,os,io,base64
from PIL import Image
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);PORT=os.environ.get('PORT','8977');exe=os.environ.get('CHROME_EXE')
src=open(os.path.dirname(os.path.abspath(__file__))+'/car_look.py',encoding='utf8').read();SHOT=src.split('SHOT="""')[1].split('"""')[0]
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':390,'height':770},device_scale_factor=2.77,has_touch=True,is_mobile=True);p.set_default_timeout(900000);err=[]
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
  p.goto(f'http://127.0.0.1:{PORT}{os.environ.get("BASE","/a26")}/index.html?people=1&cars38=1',wait_until='domcontentloaded',timeout=600000);p.evaluate('async()=>!!(await window.ready)')
  p.wait_for_function('()=>{try{return road26&&road26.stage.cars.size>20}catch(e){return false}}',timeout=600000);p.wait_for_timeout(15000)
  # 멈춘 뒤 타고 내리는 차 목록
  L=p.evaluate("""()=>{paused=true;return [...road26.stage.cars.values()].filter(c=>c.service39).map(c=>[c.id,Cars26.head.cars[c.type].key,c.x,c.y,c.z,c.yaw,Math.max(...c.doors),c.trunk])}""")
  print('타고 내리는 차',len(L),[(q[0],q[1],round(q[6],2),round(q[7],2)) for q in L],flush=True);R=[]
  for q in sorted(L,key=lambda q:-q[6]-q[7])[:4]:
    row=[]
    for h in (17,42,85):
      for _ in range(2):_,_,s=p.evaluate(SHOT,[q[2],q[3]+.8,q[4],q[5]+.35,.85,h])
      im=Image.open(io.BytesIO(base64.b64decode(s))).convert('RGB');k=im.height/h*4.5;x,y=im.width/2,im.height/2;row.append(im.crop((int(x-k),int(y-k),int(x+k),int(y+k))).resize((600,600),0))
    S=Image.new('RGB',(1800,600));[S.paste(m,(600*i,0)) for i,m in enumerate(row)];R.append(S)
  if R:
    S=Image.new('RGB',(1800,600*len(R)));[S.paste(m,(0,600*i)) for i,m in enumerate(R)];S.save(f'{out}/승하차.png')
  print('오류·경고',len(err),err[:6],flush=True);b.close()
