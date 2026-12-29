"""올린 주소를 실제 인터넷으로 열어 확인: python3 tools/live_check.py <a27> <나올 폴더> <층,층> — look/ 가지에서 돌림
 받은 파일이 이 판(lab/gpt/a26)과 한 글자도 안 다른지 + 층마다 사진·오류. 하나라도 다르거나 오류면 끝값 1"""
import sys,os,hashlib,json
from playwright.sync_api import sync_playwright
to,out,fl=sys.argv[1:4];os.makedirs(out,exist_ok=True);U=f'https://ankwangsue2-eng.github.io/factory-sim/lab/gpt/{to}/';err=[];same=0;diff=[]
P=lambda *a:print(*a,flush=True)
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
  p.on('pageerror',lambda e:err.append(str(e)[:200]));seen=set()
  def got(r):
    if r.status>=400:err.append(f'{r.status} {r.url}')
    elif r.url.startswith(U):seen.add(r.url)
  p.on('response',got)
  p.goto(U+'?people=1',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(8000);p.screenshot(path=f'{out}/밖.jpg',type='jpeg',quality=80);P('밖 열림')
  for f in fl.split(','):
    p.evaluate('async k=>{await enterFloor(k)}',f)
    p.evaluate('async()=>{for(let i=0;i<1200&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(4000)
    y=p.evaluate('()=>readPose()[1]')
    if f=='11F':p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[275,y,-45,.5,.8,40]);p.wait_for_timeout(4000)
    p.screenshot(path=f'{out}/{f}.jpg',type='jpeg',quality=80);P(f,'열림 사람',p.evaluate('()=>window.People6?.live?.on??null'))
  ctx=p.context.request
  for u in sorted(seen):
    n=u[len(U):].split('?')[0] or 'index.html';q='lab/gpt/a26/'+__import__('urllib.parse').parse.unquote(n)
    if not os.path.exists(q):diff.append(n+' 없음');continue
    if ctx.get(u).body()==open(q,'rb').read():same+=1
    else:diff.append(n)
P(f'받은 파일 {same}개 똑같음 · 다름 {diff[:8]} · 오류 {err[:8]}');P('합격' if not diff and not err else '불합격');sys.exit(bool(diff or err))
