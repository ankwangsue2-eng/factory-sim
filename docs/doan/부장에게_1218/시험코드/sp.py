import base64,time,re
from playwright.sync_api import sync_playwright
V={'위':[308.5,0,-31,0,1.55,24],'비스듬':[306.5,1,-30.5,-.35,.95,11],'전체':[300,0,-13.5,0,1.55,62]}
A="""for(const [l,r] of [[43.9,50.384],[51.716,52]])stripWall(47.60,l,47.60,r)"""
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--disable-dev-shm-usage'])
  g=b.new_page(viewport={'width':1000,'height':800});g.set_default_timeout(100000);t0=time.time()
  g.on('pageerror',lambda e:print('ERR',str(e)[:200],flush=True))
  def h(r):
    x=r.fetch();t=x.text()
    for a,c in ((A,"for(const [l,r] of [[49.6,52]])stripWall(47.60,l,47.60,r)"),("portal('C-ST',47.6,51.05,1.2","portal('C-ST',47.6,49.1,1.0"),
      ("wall(47.6,43.9,50.35,43.9,0,3.5,coal)","wall(47.6,48.5,50.35,48.5,0,3.5,coal)"),("wall(50.35,43.9,50.35,48.49,0,3.5,coal)",""),
      ("obstacle(48.975,47.05,2.75,6.30)","obstacle(48.975,50.25,2.75,3.5)"),
      ("cinemaStair1910(C,'main')","{const _c=Object.create(C);_c.box=_c.bar=_c.text=()=>{};try{cinemaStair1910(_c,'main')}catch(e){console.log('st',e.message)};C.stair1910=_c.stair1910}")):
      if a in t:t=t.replace(a,c);print('ok',a[:30],flush=True)
    r.fulfill(response=x,body=t)
  g.route(re.compile(r'packs/commons\.js'),h)
  g.on('console',lambda m:print('C',m.text[:150],flush=True) if 'st ' in m.text[:4] or m.type=='error' else 0)
  g.goto('http://127.0.0.1:8792/lab/gpt/a19/index.html?debug')
  print(g.evaluate("async()=>{const ok=await window.ready;if(!ok)return false;paused=true;armed=false;view=-2;follow=null;const f=await enterFloor('1F');dirty=false;return !!f}"),round(time.time()-t0),flush=True)
  g.evaluate(open('/tmp/sp.js').read());print(g.evaluate("__sp(false)"),flush=True)
  for k,v in V.items():
    u=g.evaluate("async p=>{armed=false;view=-2;follow=null;paused=true;setPose(p);drawB5(0);await boot.frame();setPose(p);B5.shot(p,b5Time);dirty=false;return el.toDataURL('image/jpeg',.92)}",v)
    open(f'/home/claude/ws/계단칸_비교/돌음_{k}.jpg','wb').write(base64.b64decode(u.split(',')[1]));print(k,round(time.time()-t0),flush=True)
  b.close()
