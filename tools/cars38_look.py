"""차 사진(깃허브용): [Q='&cars38=0'] python3 tools/cars38_look.py <나올 폴더> <이름@층|밖@x,z,방향,각,넓이@분[+기다릴 초]>…
분 = 그 시각으로 건너뜀(0 이면 안 건너뛰고 그대로 흘림). f숫자 를 뒤에 붙이면 밖을 그 초만큼 빨리 흘린 뒤 찍음(예 1200+5f90). 세모·그리기 수, 차 수, 차끼리 겹침, 화면 오류를 글로 남김"""
import sys,os,json
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);err=[];exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
STAT="""()=>{const y=window.Yard38?.live?.core,s=window.Street26?.sim,b=window.B5?.traffic;let hit=0;if(y){const A=[...y.parked.values(),...y.moving].map(c=>y.body(c,-.03));for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++)if(y.touch(A[i],A[j]))hit++}
return JSON.stringify({시각:Day33.state().text,글:[...document.querySelectorAll('output')].map(o=>o.textContent).filter(t=>/△|calls/.test(t)).join(' '),옥외:y?[y.parked.size,'움직임',y.moving.length,'나감',y.stats.out,'들어옴',y.stats.in]:null,겹침:hit,큰길:s?.cars.length,거리사람:window.Street26?.stats.people,지하:b?.count,지하사람:b?.people?.length/13})}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':600},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(400000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if (m.type=='error' or '[cars26]' in m.text) and 'ERR_' not in m.text and '404' not in m.text else None)
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.add_style_tag(content='.ui,.fv,nav,#clock38 .panel{display:none!important}output{opacity:0}');at='밖'
  for a in sys.argv[2:]:
    n,f,q,m=a.split('@');x,z,ang,e,h=map(float,q.split(','));m,_,s=m.partition('+');s,_,fast=s.partition('f')
    if f!=at:p.evaluate('async k=>{await enterFloor(k)}',f);at=f;p.wait_for_timeout(2500)
    if m!='0':p.evaluate('m=>{Day33.seek(m)}',int(m))
    y=p.evaluate('()=>readPose()[1]') if at!='밖' else 1
    p.evaluate("a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}",[x,y,z,ang,e,h]);p.wait_for_timeout(int(float(s or 9)*1000))
    for _ in range(int(fast or 0)//5):
      p.evaluate('()=>{const y=Yard38.live.core,s=Street26.sim;for(let i=0;i<50;i++){Day33.advance(.1);s.step(.12);y.minute=Day33.minute;y.tick(.12)}dirty=true}');p.wait_for_timeout(60)
    if fast:p.wait_for_timeout(5000)
    p.screenshot(path=f'{out}/{n}.jpg',type='jpeg',quality=88);print(n,p.evaluate(STAT),flush=True)
  b.close()
print('화면 오류',len(err),err[:8]);sys.exit(1 if err else 0)
