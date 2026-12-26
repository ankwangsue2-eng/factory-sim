"""바깥 길 사람·차 연속 사진(깃허브용): python3 tools/people_street.py <나올 폴더> <장면…>   장면: 인도 · 건널목 · 오토바이 · 오토바이섬 · 차종(버스·택시·트럭·승용차 가까이)
시계를 멈춰 두고 1/30초씩 직접 돌려 0.4초 간격 6장을 한 장으로. 서버(8977, lab/gpt)가 떠 있어야 함"""
import sys,os,io,time
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1];os.makedirs(out,exist_ok=True);want=sys.argv[2:];exe=os.environ.get('CHROME_EXE');err=[];t=time.time()
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':600},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(400000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' and 'ERR_' not in m.text and '404' not in m.text else None)
  p.goto('http://127.0.0.1:8977/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}');p.wait_for_timeout(4000)
  p.evaluate('''()=>{const s=Street26.sim,go=s.step.bind(s);s.step=()=>{};window.G7={go(sec){for(let i=0,n=Math.round(sec*30);i<n;i++){go(1/30);drawActors()}dirty=true}}}''')
  def pose(a,wait=600):p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',a);p.wait_for_timeout(wait)
  def shot(box=None):
    im=Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=92))).convert('RGB');return im.crop(box) if box else im
  def six(name,at,follow=None,step=.4):
    ims=[]
    for i in range(6):
      if i:p.evaluate('s=>G7.go(s)',step)
      a=follow() if follow else at
      if not i:pose(a,2500);pose(a,1200)
      pose(a,500);ims.append(shot((0,250,780,950)).resize((390,350),Image.LANCZOS))
    M=Image.new('RGB',(1170,700));[M.paste(m,(i%3*390,i//3*350)) for i,m in enumerate(ims)];M.save(f'{out}/{name}.jpg',quality=90);print(name,round(time.time()-t),flush=True)
  car=lambda i:p.evaluate('i=>{const c=Street26.sim.cars.find(c=>c.id===i);return c&&[c.x,c.y,c.z,c.yaw,c.speed]}',i)
  def find(js,limit=90):
    for _ in range(limit*2):
      r=p.evaluate('q=>{const c=Street26.sim.cars.find(new Function("c","return "+q));return c?c.id:null}',js)
      if r is not None:return r
      p.evaluate('()=>G7.go(.5)')
  if '인도' in want:
    pose([252,.2,104,3.55,.72,22],3000);p.evaluate('()=>G7.go(3)');shot().save(f'{out}/인도_넓게.jpg',quality=92);six('인도',[250,.8,106,3.55,.72,9])
    for _ in range(140):
      if p.evaluate('()=>[...Street26.people.living].some(p=>p.moving&&/pavement/.test(p.kind)&&p.z>100&&p.x>200&&p.x<410)'):break
      p.evaluate('()=>G7.go(1)')
    i=p.evaluate('()=>{const L=[...Street26.people.living].filter(p=>p.moving&&/pavement/.test(p.kind)&&p.z>100&&p.x>200&&p.x<410);return L[0]?.id}')
    q=lambda:(lambda z:[z[0],.9,z[1],3.55 if z[1]>90 else .4,.72,5])(p.evaluate('i=>{const o=[...Street26.people.living].find(p=>p.id===i);return [o.x,o.z]}',i))
    if i:six('인도_따라가기',None,q);six('인도_위에서',None,lambda:q()[:4]+[1.25,5])
  if '건널목' in want:
    for _ in range(140):
      if p.evaluate('()=>Street26.sim.walkers.length>3'):break
      p.evaluate('()=>G7.go(.5)')
    six('건널목',[300,.6,90,2.7,.8,24],step=.7)
  for n,js in (('오토바이','c.key==="bike"&&c.speed>5&&c.x>200&&c.x<410'),('오토바이섬','c.key==="bike"&&c.speed<.05&&c.x>200&&c.x<410')):
    if n in want:
      i=find(js,240);print(n,i)
      if i:
        c=car(i)
        if n=='오토바이섬':p.evaluate('()=>G7.go(1.2)')
        six(n,None,lambda:(lambda c:[c[0],1,c[2],c[3]+(.9 if n=='오토바이' else -.9),.55,3.6])(car(i) or c),step=.3)
  if '배달' in want: # 선 뒤 0.8초마다 16장: 내림 → 뚜껑 → 꺼냄 → 닫음 → 건넴 → 탐
    p.evaluate('()=>G7.go(20)');i=find('c.key==="bike"&&c.dwell>0&&c.dwell<.5',400);print('배달',i);c=i and car(i)
    for n,d,h,z in (('배달',2.35,.6,4.2),('배달_뒤',.75,.75,4.2)):
      if n=='배달_뒤':i=find('c.key==="bike"&&c.dwell>0&&c.dwell<.5',400);c=i and car(i)
      if not c:continue
      ims=[]
      for k in range(16):
        if k:p.evaluate('()=>G7.go(.8)')
        if not k:pose([c[0]+.4,.9,c[2]-.7,d,h,z],2500);pose([c[0]+.4,.9,c[2]-.7,d,h,z],1200)
        pose([c[0]+.4,.9,c[2]-.7,d,h,z],400);ims.append(shot((0,250,780,950)).resize((390,350),Image.LANCZOS))
      M=Image.new('RGB',(390*4,1400));[M.paste(m,(j%4*390,j//4*350)) for j,m in enumerate(ims)];M.save(f'{out}/{n}.jpg',quality=90)
      p.evaluate('()=>G7.go(5)');print(n,p.evaluate('()=>JSON.stringify(Street26.sim.cars.filter(c=>c.key==="bike").map(c=>[c.id,c.speed,c.trunk]))'))
  if '차종' in want:
    ims=[]
    for k in ['bus','taxi','parcel','wing','reefer','ambulance','avante','palisade','ray']:
      i=find(f'c.key==="{k}"&&c.x>205&&c.x<405&&c.z>74',120);c=i and car(i);print(k,i)
      if not c:continue
      for d in (.75,2.6):
        s=3.4 if k not in('bus','wing') else 6
        import math
        f=1.0 if k not in('bus','wing','parcel','reefer','ambulance') else 2.6
        pose([c[0]+math.sin(c[3])*(f-.8),1.2 if s<6 else 2,c[2]+math.cos(c[3])*(f-.8),c[3]+d,.45,s],1500);pose([c[0]+math.sin(c[3])*f,1.2 if s<6 else 2,c[2]+math.cos(c[3])*f,c[3]+d,.45,s],1200);ims.append(shot((0,250,780,950)).resize((390,350),Image.LANCZOS))
    if ims:
      M=Image.new('RGB',(390*4,350*((len(ims)+3)//4)));[M.paste(m,(i%4*390,i//4*350)) for i,m in enumerate(ims)];M.save(f'{out}/차종.jpg',quality=90)
  print(p.evaluate('()=>JSON.stringify(Street26.stats)'));b.close()
print('오류',err[:8],round(time.time()-t));sys.exit(1 if err else 0)
