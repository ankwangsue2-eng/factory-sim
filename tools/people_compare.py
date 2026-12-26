"""광수님 사진과 같은 각도로 전·후(깃허브용): python3 tools/people_compare.py <나올 폴더> <찾기|화장실|인도>
전 = 지금 폰에 나가 있는 main(따로 받아 8978 로 띄움), 후 = 이 가지(8977). 같은 자리·같은 각도로 찍어 나란히 붙임"""
import sys,os,io,time,math,subprocess
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFont
out=sys.argv[1];want=sys.argv[2];os.makedirs(out,exist_ok=True);err=[]
subprocess.run('mkdir -p /tmp/prev && git fetch -q --depth 1 origin main && git archive FETCH_HEAD lab/gpt/a26 | tar x -C /tmp/prev',shell=True,check=True)
SV=subprocess.Popen(['python3','-m','http.server','8978'],cwd='/tmp/prev/lab/gpt',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
font=next((f for f in ['/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc','/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'] if os.path.exists(f)),None)
STREET='''()=>{const s=Street26.sim,go=s.step.bind(s);s.step=()=>{};window.G7={go(sec){for(let i=0,n=Math.round(sec*30);i<n;i++){go(1/30);drawActors()}dirty=true}}}'''
def run(b,port,tag):
  p=b.new_page(viewport={'width':390,'height':713},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(400000);p.on('pageerror',lambda e:err.append(tag+str(e)[:300]))
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  def shot(a,wide,wait=1500):# wide = 화면 가로에 담기는 m
    p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',a[:5]+[20]);p.wait_for_timeout(500);a=a[:5]+[20*wide*p.evaluate('()=>cam.projectionMatrix.elements[0]')/2]
    p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',a);p.wait_for_timeout(wait);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(400)
    return Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=93))).convert('RGB')
  R={}
  if want in('찾기','인도'):
    p.evaluate(STREET);p.evaluate('()=>G7.go(20)')
    for x in ([292,231,363] if want=='찾기' else [int(sys.argv[3])]):
      R[f'인도_{x}']=[shot([x-6.9,.8,70.8,.6,.72,20],13.5,2500)]
      if want=='인도':
        q=None
        for _ in range(200):
          q=p.evaluate('x=>[...Street26.people.living].filter(p=>p.moving&&/pavement/.test(p.kind)&&Math.abs(p.x-(x-3))<3.5&&p.z>71&&p.z<75.5).length',x)
          if q>=1:break
          p.evaluate('()=>G7.go(.5)')
        R[f'인도_{x}']=[shot([x-6.9,.8,70.8,.6,.72,20],13.5) if not i else (p.evaluate('()=>G7.go(.4)'),shot([x-6.9,.8,70.8,.6,.72,20],13.5))[1] for i in range(3)]
  if want in('찾기','화장실'):
    p.evaluate('async k=>{await enterFloor(k)}','17F');p.evaluate('async()=>{for(let i=0;i<1200&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(9000)
    y=p.evaluate('()=>readPose()[1]')
    for yaw,pit in ([(4.15,.95),(4.0,.8)] if want=='찾기' else [(4.15,.95)]):
      n=f'화장실_{yaw}';R[n]=[]
      # 남자 화장실에 여자가 들어온 때가 있으면 그때, 없으면 60초 뒤
      if want=='화장실':
        R['화장실_센수']=p.evaluate('''()=>{const s=People6.live.sim,c={};for(let i=0;i<5400;i++){Life20.advance(1/30);if(i%6)continue;for(const a of s.active)if(a.f?.key==='17F'&&a.rx>327.6&&a.rx<331&&a.ry>-55.85&&a.ry<-47.6&&a.role==='guest'){const g=(People6.live.faces||[])[a.face6]||a.face6;c[g]=(c[g]||0)+1;}}return c}''')
      R[n].append(shot([330.2,y+.9,-53.1,yaw,pit,5],5.4,2500))
  if want=='걷기':# 인도를 걷는 한 사람을 따라가며 0.4초마다: 같은 각도
    p.evaluate(STREET);i=None
    for _ in range(400):
      i=p.evaluate("()=>[...Street26.people.living].find(p=>p.moving&&/pavement/.test(p.kind)&&p.x>225&&p.x<395&&!(p.delay>0))?.id")
      if i:break
      p.evaluate('()=>G7.go(.5)')
    p.evaluate('()=>G7.go(1.5)');ims=[]
    for k in range(4):
      if k:p.evaluate('()=>G7.go(.4)')
      q=p.evaluate('i=>{const o=[...Street26.people.living].find(p=>p.id===i);return o&&[o.x,o.z]}',i)
      if q:ims.append(shot([q[0],.9,q[1],.6 if q[1]<90 else 3.74,.72,5],2.8,2000 if not k else 900).crop((130,300,650,1130)))
    W=Image.new('RGB',(520*len(ims),830));[W.paste(m,(520*j,0)) for j,m in enumerate(ims)];W.save(f'{out}/걷기_{"전" if port==8978 else "후"}.jpg',quality=90)
  if want in('카트','일행'):# 지하 1층 카트 미는 손님 / 층의 일행 하나를 0.5초마다 따라가며
    fl='B1' if want=='카트' else (sys.argv[3] if len(sys.argv)>3 else '7F');p.evaluate('async k=>{await enterFloor(k)}',fl);p.evaluate('async()=>{for(let i=0;i<1200&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(9000)
    p.evaluate("()=>{const go=Life20.advance.bind(Life20);Life20.advance=()=>{};window.G8=s=>{for(let i=0,n=Math.round(s*30);i<n;i++)go(1/30);dirty=true}}");y=p.evaluate('()=>readPose()[1]');i=None
    for _ in range(300):
      i=p.evaluate("k=>[...People6.live.sim.active].find(a=>a.f&&(k?a.cart7&&a.goal&&Math.hypot(a.x-a.px,a.y-a.py)>.05:a.party29?.lead===a&&a.party29.list.length>2&&Math.hypot(a.x-a.px,a.y-a.py)>.05))?.id",want=='카트')
      if i:break
      p.evaluate('()=>G8(1)')
    ims=[]
    for k in range(8 if i else 0):
      if k:p.evaluate('()=>G8(.6)')
      q=p.evaluate('i=>{const a=People6.live.sim.roster[i-1];return a&&[a.rx,a.ry]}',i)
      if q:ims.append(shot([q[0],y+.8,q[1],.6,.85,5],4.2,2000 if not k else 700).crop((60,250,720,1180)).resize((440,620)))
    if ims:
      W=Image.new('RGB',(440*4,1240));[W.paste(m,(440*(j%4),620*(j//4))) for j,m in enumerate(ims)];W.save(f'{out}/{want}_{"전" if port==8978 else "후"}.jpg',quality=90)
    print(tag,want,i)
  p.close();return R
import atexit;atexit.register(SV.kill)
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  A=run(b,8978,'전 ');B=run(b,8977,'후 ') if want!='찾기' else {};b.close()
for k in A:
  if isinstance(A[k],dict):print(k,'전',A[k],'후',B.get(k));continue
  for i,a in enumerate(A[k]):
    c=(B.get(k) or [None]*9)[i];W=Image.new('RGB',(780*(2 if c else 1)+(20 if c else 0),1426),'white');W.paste(a,(0,0))
    if c:W.paste(c,(800,0))
    d=ImageDraw.Draw(W);f=ImageFont.truetype(font,54) if font else None
    for x,t in ((20,'고치기 전'),(820,'고친 뒤'))[:2 if c else 1]:d.rectangle([x-8,14,x+240,92],fill='white');d.text((x,18),t,fill='#C0392B' if x<100 else '#1E8449',font=f)
    W.save(f'{out}/{k}_{i}.jpg',quality=90)
print('오류',err[:6]);SV.kill()
