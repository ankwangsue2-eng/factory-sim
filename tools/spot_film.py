"""한 자리를 느린 화면 그대로 이어 찍어 한 줄로 붙임: python3 tools/spot_film.py <나올 폴더> <층> <x> <z> [장=8] [한 장 초=.3] [미리 보낼 초=20]
환경 YAW=.6 TILT=.95 H=5(보이는 높이 m) EVERY=1(몇 장마다 찍나) WHEN=자바스크립트 조건(a, X, Z 를 씀) FOLLOW=1(찾은 사람을 따라가며 찍음)"""
import sys,os,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
A=sys.argv[1:];out,F=A[:2];x,z=float(A[2]),float(A[3]);n=int(A[4]) if len(A)>4 else 8;dt=float(A[5]) if len(A)>5 else .3;pre=float(A[6]) if len(A)>6 else 20;E=os.environ
os.makedirs(out,exist_ok=True);exe=E.get('CHROME_EXE');port=E.get('PORT','8977');yaw,tilt,H,ev=(float(E.get(k,d)) for k,d in (('YAW','.6'),('TILT','.95'),('H','5'),('EVERY','1')))
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import same_page;same_page.check(port);VER=same_page.ver();print('판',VER,flush=True)
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':300,'height':400},device_scale_factor=1.25);p.set_default_timeout(900000)
  p.add_init_script('{const s=window.setTimeout;window.setTimeout=(f,ms,...a)=>s(f,ms>=8000?ms*12:ms,...a)}')
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  p.evaluate('async k=>{for(let i=0;i<8;i++)try{await enterFloor(k);return}catch(e){if(i>6)throw e;await new Promise(r=>setTimeout(r,2500))}}',F);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(2000)
  y=p.evaluate('''()=>{const L=Life20,D=window.Day33,go=L.advance.bind(L),day=D?.advance?.bind(D);L.advance=()=>{};if(D)D.advance=()=>{};const B=People6.live.batch,u=B.update;B.update=function(o,...r){window.O9=o.slice();return u.call(this,o,...r)};window.S9={go:d=>{day?.(d);go(d)},paint:()=>new Promise(r=>{dirty=true;requestAnimationFrame(()=>requestAnimationFrame(r))})};return readPose()[1]}''')
  look=lambda X,Z:p.evaluate("q=>{finishInertia();armed=false;view=-2;setPose(q);dirty=true}",[X,y+.6,Z,yaw,tilt,H])
  look(x,z);p.wait_for_timeout(500);p.evaluate('async([s,d])=>{for(let t=0;t<s;t+=d){S9.go(d);if(t%1.5<d)await S9.paint()}}',[pre,dt])
  if E.get('WHEN'):
    r=p.evaluate('''async([w,d,X,Z])=>{const f=new Function('a','X','Z','return '+w);for(let i=0;i<400;i++){S9.go(d);await S9.paint();const a=(window.O9||[]).find(a=>f(a,X,Z));if(a)return [i,a.id,a.state,a.rx,a.ry]}return null}''',[E['WHEN'],dt,x,z]);print('찾음',r,flush=True)
    if r and E.get('FOLLOW'):who=r[1];look(r[3],r[4])
    else:who=None
  S=[]
  if not E.get('WHEN'):who=None
  for k in range(n):
    p.evaluate('async([d,e])=>{for(let i=0;i<e;i++){S9.go(d);await S9.paint()}}',[dt,int(ev)])
    if who is not None:
      q=p.evaluate('i=>{const a=(window.O9||[]).find(a=>a.id===i);return a&&[a.rx,a.ry]}',who)
      if q:look(*q);p.evaluate('()=>S9.paint()')
    p.wait_for_timeout(250);S.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB'))
  W=Image.new('RGB',(S[0].width*n,S[0].height+16),'white')
  for i,m in enumerate(S):W.paste(m,(m.width*i,0))
  ImageDraw.Draw(W).text((4,S[0].height+2),f'{VER} {F} x{x} z{z} dt{dt}',fill='black');W.save(f'{out}/{E.get("NAME","film")}_{F}.jpg',quality=86);b.close()
