import base64,time,re,sys
from playwright.sync_api import sync_playwright
V={'비스듬':[281,1,6,-0.95,.75,24],'위':[286,0,2,0,1.5,24],'안쪽':[284,0.5,5.5,.25,.85,12]}
R=[("""portal('EX1912',20.24,12.6,1.2,'E','fire',3,black)""",""),("cut(20.24,12.6,3,1.35,.06,2,coal,PI/2)",""),
("for(const [y,x,side] of [[11.932,20.435,-1],[13.37,20.04,1]]){","for(const [y,x,side] of []){"),
("if(i===0&&y>11.932&&v<13.37){","if(false){"),("if(i===0&&y>11.9&&y<13.3)continue",""),
("for(let i=-1;i<=1;i++){\n  const y=endY+i*.06","for(let i=-1;i<=-2;i++){\n  const y=endY+i*.06"),
("wall(22.5,endY,22.5,13,0,3.5,coal,.14)",""),("box((trimX+22.5)*.5,endY+.094,.035,22.5-trimX,.009,.086,fin)",""),
("const extension=[[20,south17],[20,14],[20.04,13.37],[20.24,13.37],\n  [20.24,11.932],[20.435,11.932],[endX,endY],[22.5,endY],[22.5,south17]]","const extension=[[20,south17],[20,14],[22.5,14],[22.5,south17]]")]
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--disable-dev-shm-usage'])
  g=b.new_page(viewport={'width':1200,'height':900});g.set_default_timeout(100000);t0=time.time()
  g.on('pageerror',lambda e:print('ERR',str(e)[:200],flush=True))
  def h(r):
    x=r.fetch();t=x.text()
    for a,c in R:
      n=t.count(a);print(n,a[:40].replace('\n','/'),flush=True);t=t.replace(a,c)
    r.fulfill(response=x,body=t)
  g.route(re.compile(r'packs/commons\.js'),h)
  g.goto('http://127.0.0.1:8792/lab/gpt/a19/index.html?debug')
  print(g.evaluate("async()=>{const ok=await window.ready;if(!ok)return false;paused=true;armed=false;view=-2;follow=null;const f=await enterFloor('1F');dirty=false;return !!f}"),round(time.time()-t0),flush=True)
  for k,v in V.items():
    u=g.evaluate("async p=>{armed=false;view=-2;follow=null;paused=true;setPose(p);drawB5(0);await boot.frame();setPose(p);B5.shot(p,b5Time);dirty=false;return el.toDataURL('image/jpeg',.92)}",v)
    open(f'/home/claude/ws/계단칸_비교/문없앰_{k}.jpg','wb').write(base64.b64decode(u.split(',')[1]));print(k,round(time.time()-t0),flush=True)
  b.close()
