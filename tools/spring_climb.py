"""물길 계단을 오르내리는 사람 보기(깃허브용): python3 tools/spring_climb.py <폴더> — 11·12층에서 계단을 타는 사람이 나올 때까지 사람 시간을 돌린 뒤, .5초마다 여덟 장(한 장으로 붙임)과 두 발이 단 윗면에서 뜬 높이(m)"""
import sys,os,io
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');err=[]
FIND="""([n,up])=>{const e=People6.live;for(let i=0;i<n;i++){Life20.advance(1/20);const a=[...e.sim.active,...(e.sim.roster||[])].find(a=>a.ride6?.port?.stair&&a.ride6.q>1.2&&a.ride6.q<3.2&&a.ride6.port.id.endsWith(up));if(a){window.CL=a;return [i,a.id,a.ride6.port.id]}}return null}"""
FOOT="""()=>{const a=CL,s=a.ride6?.port.stair;if(!s||!a.foot)return null;const h=z=>{if(z<=s.end[0])return s.end[1];for(let i=s.run.length;i--;){const [z0,b]=s.run[i];if(z<=z0)return b+s.top+s.rise*Math.min(s.n,Math.floor((z0-z)/s.go+1e-6)+1)}return 0};return {높이:+(a.lift6-s.base).toFixed(2),발:a.foot.map(f=>[f.on?'딛음':'들음',+(a.lift6-s.base+f.h*a.stature-h(f.y)).toFixed(3)])}}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':520},device_scale_factor=2);p.set_default_timeout(600000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav,button{display:none!important}')
  for f,ups in (('11F','UD'),('12F','UD')):
    p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(5000);p.evaluate('async()=>{for(let i=0;i<1200&&!People6.live?.on;i++)await new Promise(r=>setTimeout(r,100))}');p.evaluate('()=>Day33.seek(875)');p.wait_for_timeout(4000)
    p.evaluate('()=>{window.ADV=Life20.advance;}')
    for up in ups:
      got=None
      for _ in range(12):
        got=p.evaluate(FIND,[1200,up])
        if got:break
      print(f,up,'찾음',got,flush=True)
      if not got:continue
      p.evaluate('()=>{window.RUN=Life20.advance.bind(Life20);Life20.advance=()=>{}}');I=[]
      for k in range(8):
        p.evaluate("""async([s,h])=>{for(let i=0;i<15;i++)RUN(1/30);finishInertia();armed=false;view=-2;const a=CL;setPose([a.rx+.3,JYP_DATA.levels[10]+(a.ride6?a.lift6-(a.ride6.port.stair?.base||0):4.2)+.9,a.ry,1.15,.42,3.6]);for(let i=0;i<3;i++){dirty=true;await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,150)))}}""",[0,0]);p.wait_for_timeout(700)
        I.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB').resize((390,520)));print(f,up,k,p.evaluate(FOOT),flush=True)
      if up=='U':
        p.evaluate("""async()=>{setPose([269.8,JYP_DATA.levels[10]+2,-37.4,.75,.62,8.6]);for(let i=0;i<4;i++){dirty=true;await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,200)))}}""");p.wait_for_timeout(800);p.screenshot(path=f'{out}/계단멀리_{f}.jpg',type='jpeg',quality=90)
      p.evaluate('()=>{Life20.advance=RUN}')
      W=Image.new('RGB',(1560,1040))
      for i,m in enumerate(I):W.paste(m,(390*(i%4),520*(i//4)))
      W.save(f'{out}/계단_{f}_{up}.jpg',quality=88)
  b.close()
print('화면 오류',err);sys.exit(1 if err else 0)
