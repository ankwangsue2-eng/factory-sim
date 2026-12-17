import base64,sys
from playwright.sync_api import sync_playwright
js=open('/tmp/esc4.js').read()
V={4:{'a':[297,2,6.5,0,.62,20],'b':[296,1.5,7.5,-.45,.9,17]}}
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--disable-dev-shm-usage'])
  g=b.new_page(viewport={'width':1100,'height':800});g.set_default_timeout(200000);g.on('pageerror',lambda e:print('E',str(e)[:200]))
  import re
  def h(r):
    x=r.fetch();t=x.text();n=len(re.findall(r"escalatorPair\(['\"]main['\"], ?0\)",t))
    if n: print('뺌',r.request.url[-40:],n,flush=True);t=re.sub(r"escalatorPair\(['\"]main['\"], ?0\)","void 0",t)
    r.fulfill(response=x,body=t)
  g.route(re.compile(r'(packs/(commons|theatres|plaza)\.js|index\.html)'),h)
  g.goto('http://127.0.0.1:8792/lab/gpt/a19/index.html?debug')
  print(g.evaluate("async()=>{const ok=await window.ready;paused=true;armed=false;view=-2;follow=null;const f=await enterFloor('1F');dirty=false;return !!f}"),flush=True)
  print(g.evaluate("""()=>{const r=[];for(const n of ['T','W','S','scene','world','B5','C','cin','floorScene'])try{const v=eval(n);r.push(n+':'+(v&&(v.type||typeof v)))}catch(e){r.push(n+' x')};r.push(Object.keys(B5).slice(0,40).join(','));return r}"""),flush=True)
  if len(sys.argv)>1:
    g.evaluate("s=>{(0,eval)(s)}",js+"\nwindow.C0=()=>"+sys.argv[1]+";")
    for pl,vs in V.items():
      print(g.evaluate("p=>{try{return __esc4()}catch(e){return e.stack}}",pl))
      for k,v in vs.items():
        u=g.evaluate("async p=>{armed=false;view=-2;follow=null;paused=true;setPose(p);drawB5(0);await boot.frame();setPose(p);B5.shot(p,b5Time);dirty=false;return el.toDataURL('image/jpeg',.92)}",v)
        open(f'/home/claude/ws/계단칸_비교/에스컬{pl}{k}.jpg','wb').write(base64.b64decode(u.split(',')[1]));print(pl,k,flush=True)
  b.close()
