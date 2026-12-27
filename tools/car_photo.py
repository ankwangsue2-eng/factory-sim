"""광수 사진(12/27 p4372, 14:35, 건물 동쪽 주차 줄 회녹색 쏘렌토)과 같은 자리·각도: python3 tools/car_photo.py <나올 폴더>
같은_*.png = 사진과 같은 화면. 줄_*.png = 그 줄을 세 구간으로. DIAG=1 이면 검은 점이 어느 재질인지 색칠한 것도(가는 고무선 = 자홍, 어두운 장식 = 초록, 새까만 속 = 하늘, 유리 = 노랑)."""
import sys,os,io,json,base64
from PIL import Image
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);PORT=os.environ.get('PORT','8977');exe=os.environ.get('CHROME_EXE');TAG=os.environ.get('TAG','')
src=open(os.path.dirname(os.path.abspath(__file__))+'/car_look.py',encoding='utf8').read();SHOT=src.split('SHOT="""')[1].split('"""')[0]
PAINT="""k=>{const m=road26.stage.mat;m.userData.fs??=m.fragmentShader;const A={thin:'if(thin26>.5)o=vec3(5.,0.,5.);',cls:'if(thin26>.5)o=vec3(5.,0.,5.);else if(cls>1.5&&cls<2.5)o=vec3(0.,5.,0.);else if(cls>3.5&&cls<4.5)o=vec3(0.,5.,5.);else if(cls>.5&&cls<1.5)o=vec3(5.,5.,0.);'};
 m.fragmentShader=m.userData.fs.replace(' gl_FragColor=',(A[k]||'')+' gl_FragColor=');m.needsUpdate=true;dirty=true}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':390,'height':712},device_scale_factor=2.77,has_touch=True,is_mobile=True);p.set_default_timeout(900000);err=[]
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
  p.goto(f'http://127.0.0.1:{PORT}{os.environ.get("BASE","/a26")}/index.html{os.environ.get("Q","?people=1")}',wait_until='domcontentloaded',timeout=600000);p.evaluate('async()=>!!(await window.ready)')
  p.wait_for_function('()=>{try{return road26&&road26.stage.cars.size>20}catch(e){return false}}',timeout=600000);p.wait_for_timeout(9000)
  p.evaluate('()=>{paused=false;if(window.Day33)Day33.seek(875);dirty=true}');p.wait_for_timeout(9000)
  c=p.evaluate("()=>{const st=road26.stage,c=st.cars.get('y126');c.show=true;c.type=3;c.paint=2;st.write(c);if('revision38'in st)st.revision38++;return [c.x,c.y,c.z,c.yaw,c.live]}");print(c,flush=True)
  def shot(q,n):
    for _ in range(2):_,_,s=p.evaluate(SHOT,q)
    im=Image.open(io.BytesIO(base64.b64decode(s))).convert('RGB');im.save(f'{out}/{TAG}{n}.png');print(n,im.size,flush=True)
  x,y,z=c[:3]
  for n,h in (('같은_1',15.05),('같은_2',36),('같은_3',75)):
    k=h/15.05;shot([x-8.4*k,y+.8,z+1.28*k+.27*k,1.723,.63,h],n)
  for h in (24,42,85):shot([x,y+.8,z,1.8,.93,h],f'줄_{h}')
  if os.environ.get('DIAG'):
    for k in ('thin','cls'):
      p.evaluate(PAINT,k)
      for h in (24,42,85):shot([x,y+.8,z,1.8,.93,h],f'줄_{h}_{k}')
    p.evaluate(PAINT,'');p.evaluate('()=>{ANS_ROADPERF36=false}');shot([x,y+.8,z,1.8,.93,42],'줄_42_빼기끔')
  print('오류·경고',len(err),err[:6],flush=True);b.close()
