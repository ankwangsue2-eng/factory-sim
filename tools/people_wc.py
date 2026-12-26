"""화장실 표시등 시험(깃허브용): python3 tools/people_wc.py <나올 폴더> <층…>  사람을 켜고 층을 열어 90초 돌린 뒤
칸마다 표시등 = 그 칸을 쓰는 사람 인지 세고, 한 칸에 사람을 넣었다 빼며 초록→빨강→초록 사진을 찍음"""
import sys,os
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);err=[];bad=0
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':600},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(400000);p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:200]) if '[사람]' in m.text else None)
  p.goto('http://127.0.0.1:8977/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  for f in sys.argv[2:]:
    p.evaluate('async k=>{await enterFloor(k)}',f);p.evaluate('async()=>{for(let i=0;i<1200&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(1500)
    r=p.evaluate('''()=>{const n={칸:0,빨강:0,사람없는빨강:0,사람있는초록:0,화장실사람:{}};const s=People6.live.sim,fr=s.frames[People6.live.key];for(let i=0;i<900;i++){Life20.advance(.1);if(i%10)continue;for(const q of Occupied26.list()){const who=Occupied26.who(q);if(q.on&&!who)n.사람없는빨강++;if(!q.on&&who)n.사람있는초록++;if(q.on)n.빨강++}
      for(const a of s.active)if(a.f===fr){const g=fr.nav.privyAt(a.rx,a.ry);if(g){const k=(s.sexOf(a)||a.role)+'→'+g;n.화장실사람[k]=(n.화장실사람[k]||0)+1}}}n.칸=Occupied26.list().length;return n}''');print(f,r,flush=True);bad+=r['사람있는초록']+r['사람없는빨강']
    L=p.evaluate("()=>Occupied26.list().filter(s=>s.sex==='M').map(s=>({id:s.id,r:s.rect}))")
    if not L:continue
    s=max(L,key=lambda q:q['r'][0]);r=s['r'];y=p.evaluate('()=>readPose()[1]');x,z=260+(r[0]+r[2])/2,18-(r[1]+r[3])/2
    def shot(n):p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[x-1,y+.6,z,.55,.85,9]);p.wait_for_timeout(2500);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(500);p.screenshot(path=f'{out}/{f}_{n}.jpg',type='jpeg',quality=88)
    shot('1빈칸');p.evaluate("i=>{Occupied26.enter(i,{id:1});Life20.advance(.3)}",s['id']);p.wait_for_timeout(400);shot('2사람있음');p.evaluate("i=>{Occupied26.leave(i);Life20.advance(.3)}",s['id']);p.wait_for_timeout(400);shot('3나옴')
  b.close()
print('오류',err[:6]);sys.exit(1 if err or bad else 0)
