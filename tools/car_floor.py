"""층 안·지하에서 보이는 차에 줄인 벌(fine45) 켜고 끔: python3 tools/car_floor.py <나올 폴더> <층…>
층마다 들어간 자리·멀리(1.6배)·가까이(.45배)에서 때를 멈추고 끔→켬을 찍음. 차 묶음(cars26·yard39)의 세모 전→후, 눈에 띄게 달라진 점(24/255) %, 사진(왼쪽 끔·가운데 켬·오른쪽 다른 점)."""
import sys,os,io
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');PORT=os.environ.get('PORT','8977');err=[]
TRI="""async on=>{Fine45.on=on;for(const o of [globalThis.road26?.stage,globalThis.B5?.traffic?.stage])if(o&&'revision38'in o)o.revision38++;
 const o=R.renderBufferDirect,I=R.info,S={};for(let i=0;i<2;i++){dirty=true;await boot.frame()}
 R.renderBufferDirect=function(c,s,g,m,ob){const a=I.render.triangles;o.apply(this,arguments);let q=ob,n='';while(q&&!n){n=q.name||'';q=q.parent}if(/cars26|yard39|street26/.test(n))S[n]=(S[n]||0)+I.render.triangles-a};
 dirty=true;await boot.frame();R.renderBufferDirect=o;return S}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=3,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
  p.goto(f'http://127.0.0.1:{PORT}/a26/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded',timeout=600000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(6000)
  p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  for f in sys.argv[2:]:
    p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(9000);home=p.evaluate('()=>readPose()')
    for n,k in (('들어간자리',1),('멀리',1.6),('가까이',.45)):
      p.evaluate('q=>{finishInertia();armed=false;setPose(q);dirty=true}',[*home[:5],home[5]*k]);p.wait_for_timeout(1500);p.evaluate('()=>{if(window.Day33)Day33.paused=true;paused=true}')
      r=[];T=[]
      for on in (False,True):T.append(p.evaluate(TRI,on));r.append(Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB'))
      d=ImageChops.difference(*r).convert('L').point(lambda v:255 if v>24 else 0);W,H=r[0].size;m=Image.new('RGB',(W*3,H))
      for i,v in enumerate((*r,d.convert('RGB'))):m.paste(v,(W*i,0))
      m.save(f'{out}/{f}_{n}.jpg',quality=88);print(f,n,'폭',round(home[5]*k,1),'끔',T[0],'켬',T[1],'다른 점 %',round(100*d.histogram()[255]/(W*H),3),flush=True)
    p.evaluate('()=>{if(window.Day33)Day33.paused=false;paused=false}')
  print('오류·경고',len(err),err[:6],flush=True);b.close()
