"""앉은 자리 하나를 옆에서 낮게 이어 찍기(앞뒤 견주기용): python3 tools/knee_shot.py <나올 폴더> <층> <x> <z> [번=6] [도는 각=1.1]"""
import sys,os
from playwright.sync_api import sync_playwright
out,F=sys.argv[1:3];x,z=map(float,sys.argv[3:5]);n=int(sys.argv[5]) if len(sys.argv)>5 else 6;turn=float(sys.argv[6]) if len(sys.argv)>6 else 1.1
os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':420,'height':420},device_scale_factor=1.5);p.set_default_timeout(900000)
  p.add_init_script('{const s=window.setTimeout;window.setTimeout=(f,ms,...a)=>s(f,ms>=8000?ms*12:ms,...a)}')
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  p.evaluate('async k=>{for(let i=0;i<8;i++)try{await enterFloor(k);return}catch(e){if(i>6)throw e;await new Promise(r=>setTimeout(r,2500))}}',F);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(2500)
  p.evaluate('''()=>{const L=Life20,D=window.Day33,go=L.advance.bind(L),day=D?.advance?.bind(D);L.advance=()=>{};if(D)D.advance=()=>{};window.S9={go:d=>{day?.(d);go(d)}}}''');y=p.evaluate('()=>readPose()[1]')
  a=p.evaluate("([x,z])=>{const e=People6.live;for(let i=0;i<20;i++)S9.go(.2);const c=e.sim.frames[e.key].src.chairs.reduce((m,c)=>Math.hypot(c[0]-x,c[1]-z)<Math.hypot(m[0]-x,m[1]-z)?c:m);return c[2]}",[x,z])
  p.evaluate("q=>{finishInertia();armed=false;view=-2;setPose(q);dirty=true}",[x,y+.6,z,a+turn,.3,3])
  for k in range(n):
    p.evaluate('async()=>{for(let i=0;i<8;i++){S9.go(.2);dirty=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}}');p.wait_for_timeout(500);p.screenshot(path=f'{out}/{F}_{k}.jpg',type='jpeg',quality=88)
    print(F,k,p.evaluate("([x,z])=>[...People6.live.sim.active].filter(a=>Math.hypot(a.rx-x,a.ry-z)<.6).map(a=>[a.id,a.state,+(a.sit4||0).toFixed(2),(window.Moments17?.current?.report?.().now||[]).filter(v=>v.actor===a.id).map(v=>v.rank+':'+v.style).join()])",[x,z]),flush=True)
  b.close()
