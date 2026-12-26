"""지하 차·사람 동작을 그 순간에 찾아가 찍음: 정산기 화면 짚기 · 기둥 번호 보기 · 열쇠(깜빡이) · 유도 손짓
  (cd lab/gpt && python3 -m http.server 8977 &) ; CHROME_EXE=... python3 lab/gpt/a26/tools/cars26/look.py <나올 폴더> [층=B3] [포트=8977]
동작마다 6장을 한 장으로: <층>_차_<동작>.jpg. 하나라도 못 찾거나 화면 오류가 있으면 끝값 1"""
import sys,os,io,math
from PIL import Image
from playwright.sync_api import sync_playwright
out=sys.argv[1];fl=sys.argv[2] if len(sys.argv)>2 else 'B3';port=sys.argv[3] if len(sys.argv)>3 else '8977';os.makedirs(out,exist_ok=True)
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
want={8:'화면짚기',9:'기둥보기',2:'열쇠깜빡이',3:'유도손짓'};err=[];exe=os.environ.get('CHROME_EXE')
FIND="""w=>{const T=B5.traffic;for(const a of T.crowd.list.values()){if(!w.includes(a.act26))continue;const c=T.stage.cars.get(a.car26);if(a.act26===2&&(a.v26>.05||!c))continue;return [a.act26,a.x,a.y,a.a,c?c.x:0,c?c.z:0]}return null}"""
LOOK="a=>{const q=readPose();[q[0],q[2],q[3],q[4],q[5]]=a;q[1]=1;finishInertia();armed=false;view=-2;setPose(q);dirty=true}"
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(400000);p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  p.evaluate('async f=>{await enterFloor(f)}',fl);p.wait_for_timeout(2500)
  for k in range(1200):
    p.evaluate('async()=>{await B5.traffic.skip(.5)}');g=p.evaluate(FIND,list(want))
    if not g:continue
    n=want.pop(g[0]);x,z,yaw,cx,cz=g[1:]
    if g[0]==2:d=math.hypot(cx-x,cz-z);pose=[(x+cx)/2,(z+cz)/2,math.atan2(cx-x,cz-z)+.35,.8,max(17,d*2)]
    else:pose=[x,z,yaw+(2.2 if g[0]==8 else .6),.55,11 if g[0]==9 else 7]
    p.evaluate(LOOK,pose);S=Image.new('RGB',(1170,1688))
    for i in range(6):p.wait_for_timeout(240);S.paste(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=88))).convert('RGB').resize((390,844)),(i%3*390,i//3*844))
    S.save(f'{out}/{fl}_차_{n}.jpg',quality=85);print(n,'미리 돌린 뒤',k*.5,'초',[round(v,1) for v in g],flush=True)
    if not want:break
  print('못 찾음',list(want.values()),'오류',err);b.close()
sys.exit(1 if want or err else 0)
