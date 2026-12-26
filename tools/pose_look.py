"""아무 자리나 찍기(깃허브용): python3 tools/pose_look.py <나올 폴더> <이름@층@x,y,z,방향,내려보는 각,넓이[,낮0 해질녘1 밤2]> …
층 = 밖 또는 8F 처럼. 밖의 y 는 게임 높이, 층 보기에서 y 에 0 을 주면 그 층 바닥 높이. WHO=1 이면 사람을 켬. 화면 오류가 있으면 끝값 1"""
import sys,os
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);err=[];exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');who=os.environ.get('WHO')=='1'
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':600},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(400000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:200]) if m.type=='error' and 'ERR_' not in m.text and '404' not in m.text else None)
  p.goto(f'http://127.0.0.1:{port}/a26/index.html'+('?people=1' if who else ''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}');at='밖';day=0
  for a in sys.argv[2:]:
    n,f,q=a.split('@');q=list(map(float,q.split(',')));d=int(q[6]) if len(q)>6 else 0
    if f!=at:
      p.evaluate('async k=>{await enterFloor(k)}',f);at=f
      if who:p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}')
      p.wait_for_timeout(2500);base=p.evaluate('()=>readPose()[1]')
    if d!=day:p.evaluate('d=>setDay(d)',d);day=d;p.wait_for_timeout(1500)
    if at!='밖' and not q[1]:q[1]=base
    p.evaluate("a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}",q[:6]);p.wait_for_timeout(4500);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(700)
    p.screenshot(path=f'{out}/{n}.jpg',type='jpeg',quality=90);print(n,p.evaluate("()=>[...document.querySelectorAll('output')].map(o=>o.textContent).filter(t=>/△|calls/.test(t)).join(' ')"),flush=True)
  b.close()
print('화면 오류',err);sys.exit(1 if err else 0)
