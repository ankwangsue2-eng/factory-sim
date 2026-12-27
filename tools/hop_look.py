# 한 창에서 층을 이어 옮기며 켬/끔 그림이 같은지: OFF='&gpu46=0' python3 tools/hop_look.py <나올 폴더> OUT 7F 1F 5F B1 OUT   (왼쪽 끔, 가운데 켬, 오른쪽 다른 점 8배). 층마다 전체·중간·확대
import sys,os,io,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');OFF=os.environ.get('OFF','&gpu46=0');ON=os.environ.get('ON','')
pic={};bad=0
with sync_playwright() as w:
  for side,q in (('끔',OFF),('켬',ON)):
    b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--hide-scrollbars'])
    p=b.new_page(viewport={'width':390,'height':760},device_scale_factor=float(os.environ.get('DPR','2')));p.set_default_timeout(400000)
    p.on('pageerror',lambda e:print('E',side,str(e)[:300],flush=True));p.on('console',lambda m:print('C',side,m.text[:200],flush=True) if m.type=='error' or 'GL_INVALID' in m.text else None)
    p.goto(f"http://127.0.0.1:{os.environ.get('PT','8977')}/a26/index.html?people=1&at=780&seed=7"+q,wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.evaluate('()=>{Day33.paused=true;paused=true}');p.add_style_tag(content='.ui,.fv,output,nav,#clock38{display:none!important}');p.wait_for_timeout(5000)
    for i,f in enumerate(sys.argv[2:]):
      t=time.time();p.evaluate('async k=>{if(k==="OUT"){if(lower)leaveB5()}else await enterFloor(k)}',f);sec=time.time()-t;p.wait_for_timeout(9000);home=p.evaluate('()=>readPose()')
      for nm,k in (('전체',1),('중간',.4),('확대',.1),('다시전체',1)):
        p.evaluate('a=>{finishInertia();armed=false;view=-2;paused=true;b5Time=9.91;setPose(a);dirty=true}',home[:5]+[home[5]*k]);p.wait_for_timeout(2500)
        p.evaluate('async()=>{for(let i=0;i<4;i++){b5Time=9.91;dirty=true;await boot.frame()}}');p.wait_for_timeout(1200)
        for z in range(40):
          if not p.evaluate('()=>!!(window.GPU46?.busy||window.GPU46?.waiting||window.Mesh45?.waiting)'):break
          p.wait_for_timeout(500);p.evaluate('()=>{dirty=true}')
        p.wait_for_timeout(500);im=Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB');key=(i,f,nm)
        if side=='끔':pic[key]=im;continue
        A=pic.pop(key);D=ImageChops.difference(A,im).convert('L');W,H=A.size;v=round(100*sum(1 for x in D.tobytes() if x>24)/(W*H),3);bad+=v>.3
        m=Image.new('RGB',(W*3,H));m.paste(A,(0,0));m.paste(im,(W,0));m.paste(D.point(lambda x:min(255,x*8)).convert('RGB'),(W*2,0));m.save(f'{out}/{i}_{f}_{nm}.jpg',quality=85)
        print(f'{i} {f} {nm} 다른 점 {v} %','여는 초 %.1f'%sec,p.evaluate('()=>window.GPU46?JSON.stringify({now:Math.round(GPU46.total()/1e6),...GPU46.stats}):""')[:400],flush=True)
    b.close()
print('끝' if not bad else f'다른 그림 {bad}');sys.exit(bool(bad))
