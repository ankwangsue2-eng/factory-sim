# 한 창에서 층을 열두 번 넘게 이어 옮겨도 그래픽이 안 끊기나: python3 tools/hop_many.py <나올 폴더> 7F 1F B1 … 
# 끊김(webglcontextlost)은 진짜 사건으로 셈(스스로 끊지 않음). 층마다 여는 초·그래픽 기억(MB, 가장 컸던 때)·자바스크립트 기억·새로고침 여부를 적고 사진을 남김. 끊김·안 열림·빈 화면·새로고침이 하나라도 있으면 끝값 1
# WAIT=ms 만큼만 보고 바로 다음 층(기본 3000). 사진 위에 층과 커밋 번호를 적음
import sys,os,io,time,subprocess
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
out=sys.argv[1];os.makedirs(out,exist_ok=True);W=int(os.environ.get('WAIT','3000'));rev=subprocess.run(['git','rev-parse','--short=9','HEAD'],capture_output=True,text=True).stdout.strip()
print('커밋',rev,'층',len(sys.argv)-2,flush=True);bad=0;nav=[0];err=[];top=0
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ['CHROME_EXE'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--hide-scrollbars','--enable-precise-memory-info'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);p.set_default_timeout(400000)
  p.add_init_script("window.__lost=0;window.__pk=0;addEventListener('webglcontextlost',()=>{__lost++},true);setInterval(()=>{try{__pk=Math.max(__pk,GPU46.total()/1e6)}catch(e){}},250)")
  p.on('pageerror',lambda e:err.append(str(e)[:160]));p.on('load',lambda *_:nav.__setitem__(0,nav[0]+1));p.on('crash',lambda *_:print('창이 죽음',flush=True))
  p.goto('http://127.0.0.1:'+os.environ.get('PT','8977')+'/a26/index.html?people=1&at=840&seed=7'+os.environ.get('Q',''),wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}');n0=nav[0]
  for i,f in enumerate(sys.argv[2:],1):
    t=time.time();p.evaluate('()=>{__pk=0}')
    try:
      ok=p.evaluate('async k=>{if(k==="OUT"){if(lower)leaveB5();return true}return !!(await enterFloor(k))}',f);sec=time.time()-t;p.wait_for_timeout(W)
      r=p.evaluate('()=>({lost:__lost,now:Math.round(GPU46.total()/1e6),pk:Math.round(__pk),js:Math.round(performance.memory.usedJSHeapSize/1e6),floor:lower?activeKey:"OUT",dead:R.getContext().isContextLost()})')
      im=Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB');g=im.resize((78,169)).convert('L').histogram();flat=max(g)/sum(g)
    except Exception as e:print(i,f,'실패',str(e)[:200],flush=True);bad+=1;break
    no=not ok or r['lost'] or r['dead'] or r['floor']!=f or nav[0]!=n0 or flat>.75;bad+=bool(no);top=max(top,r['pk'])
    ImageDraw.Draw(im).text((8,8),f'{i} {f} {rev}',fill='red');im.resize((390,844)).save(f'{out}/{i:02d}_{f}.jpg',quality=80)
    print('✗' if no else '○',i,f,'여는 초 %.1f'%sec,'그래픽 기억 MB',r['now'],'가장 큰 때',r['pk'],'JS MB',r['js'],'끊김',r['lost'],'새로고침',nav[0]-n0,'한 색 비율 %.2f'%flat,flush=True)
  b.close()
print('오류',list(dict.fromkeys(err))[:5]);print('끝' if not bad else f'나쁜 층 {bad}','· 그래픽 기억 가장 큰 때',top,'MB');sys.exit(bool(bad))
