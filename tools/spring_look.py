"""샘의 방(미디어아트관 11·12층) 보기(깃허브용): python3 tools/spring_look.py <폴더> <이름> <주소뒤> <층,층> <분,분…> [자세 이름,…]
사람은 층 시늉 그대로(사진용으로 세우지 않음). FAST=초 면 그만큼 사람 시간을 먼저 돌림. 끝에 그리기·세모·오류를 적음"""
import sys,os,io,json
from playwright.sync_api import sync_playwright
out,name,Q,floors,mins=sys.argv[1:6];only=sys.argv[6].split(',') if len(sys.argv)>6 else None;os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');err=[]
POSE={'11F':{'집':[12.8,57.0,1.5,.18,.93,14.6],'비스듬':[12.6,57.0,2.4,.72,.72,15],'계단':[10.2,55.4,1.8,.75,.62,8.6],'눈높이':[12.6,55.5,2.0,.35,.06,8.5]},
 '12F':{'위층':[12.75,55.3,4.3,.18,.92,13.2],'비스듬':[12.7,55.4,4.8,.45,.72,13.6],'샘':[12.9,52.2,4.9,.25,.72,7.2],'유리':[13.1,57.0,5.0,.3,.66,7.4],'계단':[9.8,57.4,4.0,.75,.62,8.6],'뒤':[12.7,55.4,4.8,3.4,.72,13.6]}}
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':520},device_scale_factor=2,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' and 'ERR_' not in m.text and '404' not in m.text else None)
  p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1'+Q,wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  for f in floors.split(','):
    p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(5000);p.evaluate('async()=>{for(let i=0;i<1200&&!People6.live?.on;i++)await new Promise(r=>setTimeout(r,100))}')
    if os.environ.get('LID'):p.evaluate('()=>{B5.toggleLid?.();dirty=true}');p.wait_for_timeout(2500)
    for m in mins.split(','):
      p.evaluate('m=>Day33.seek(m)',int(m));p.wait_for_timeout(5000)
      if os.environ.get('FAST'):p.evaluate('n=>{for(let i=0;i<n*10;i++)Life20.advance(.1)}',int(os.environ['FAST']));p.wait_for_timeout(1500)
      for n,(x,y,z,a,e,s) in POSE[f].items():
        if only and n not in only:continue
        p.evaluate('async q=>{finishInertia();armed=false;view=-2;setPose([260+q[0],JYP_DATA.levels[10]+q[2],18-q[1],...q.slice(3)]);for(let i=0;i<6;i++){dirty=true;await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,300)))}}',[x,y,z,a,e,s]);p.wait_for_timeout(2000)
        Image=p.screenshot(type='jpeg',quality=90);open(f'{out}/{name}_{f}_{m}_{n}.jpg','wb').write(Image)
      print(name,f,m,p.evaluate("()=>JSON.stringify([window.Spring43?.report||null,B5.quality.errors,People6.live?.sim?.active.filter(a=>a.f&&a.role==='guest').length,Day33.state()])")[:900],flush=True)
  b.close()
print('화면 오류',err);sys.exit(1 if err else 0)
