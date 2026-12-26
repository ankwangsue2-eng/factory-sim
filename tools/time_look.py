"""시각마다 사진: python3 tools/time_look.py <나올 폴더> <층|바깥…>   09:00·15:00·19:58·20:20·23:00 다섯 장을 한 장으로, 시계 단추 열어 둠, 손님·직원 수와 오류를 글로"""
import sys,os,io,json,time
from PIL import Image
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);err=[];exe=os.environ.get('CHROME_EXE');T0=time.time();TIMES=[int(x) for x in os.environ.get('TIMES','540,900,1202,1212,1380').split(',')]
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1.5,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(500000)
    p.on('pageerror',lambda e:err.append(f+' '+str(e)[:300]));p.on('console',lambda m:err.append(f+' '+m.text[:300]) if m.type=='error' else None)
    p.goto('http://127.0.0.1:'+os.environ.get("PORT","8977")+'/a26/index.html?people=1'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);print(f,'열림',p.evaluate('async()=>!!(await window.ready)'),round(time.time()-T0),flush=True)
    if f!='바깥':p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(4000);print(f,'층 들어감',round(time.time()-T0),flush=True)
    try:p.click('#clock38 .now',timeout=20000)
    except Exception as e:err.append(f+' 시계 단추 '+str(e)[:200])
    I=[]
    for m in TIMES:
      p.evaluate('async m=>{const b=document.querySelector("#clock38 input");if(b){b.value=m;b.dispatchEvent(new Event("input"))}else Day33.seek(m);dirty=true}',m);p.wait_for_timeout(int(os.environ.get('WAIT','12'))*1000)
      print(f,p.evaluate("()=>JSON.stringify([Day33.state().text,Day33.state().phase,document.querySelector('#clock38 .who')?.textContent,(L=>[L.length,L.filter(a=>a.role==='guest').length,L.filter(a=>/gate|liftWait/.test(a.state)).length])([...(window.People6?.live?.sim?.active||[])].filter(a=>a.f))])"),round(time.time()-T0),flush=True)
      I.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=88))).convert('RGB'))
    S=Image.new('RGB',(sum(i.width for i in I),I[0].height));x=0
    for i in I:S.paste(i,(x,0));x+=i.width
    S.save(f'{out}/시각_{f}.jpg',quality=85);p.close()
  b.close()
open(f"{out}/오류_{'_'.join(sys.argv[2:])}.json",'w').write(json.dumps(err[:30],ensure_ascii=False,indent=1));print('오류',len(err),err[:4])
