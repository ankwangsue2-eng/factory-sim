import fieldtest as f
from fieldtest import *
areas=[('W1','①1 서쪽 사선 가운데',21,149,37),('K','①2 · ④3 남동쪽',173,18,66),('J','①3 남단',106,11,23),('F','①4 북쪽 띠',52,212,54),('E','①5 북동 갈림길',224,194,28),('M','③1 시장 뒤',126,131,69),('N','③2 · ④1 북서쪽',16,205,77),('S','③3 · ④2 남쪽',80,16,63),('W','③4 · ④4 서쪽 어귀',20,166,44),('NWgate','④5 북서 건물 옆',28,213,41)]
if __name__=='__main__':
 with sync_playwright()as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/chromium'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--ignore-gpu-blocklist'])
  f.b=b;f.errors=[];out=R/'lanes';out.mkdir(exist_ok=True)
  for k,folder in [('old',root.parent/'bd5d'),('new',root)]:
   f.root=folder;p=f.p=f.newPage('gallery');p.set_viewport_size({'width':1152,'height':648})
   p.add_style_tag(content='#brand,#meter,#rail,#tools,#note,nav,#boot,.mode,#boardNav{display:none!important}')
   for key,n,x,y,w in areas:
    p.evaluate('v=>{BD.preset(2,true);BD.at(v)}',[x,y,0,0,76,w]);wait()
    assert not state()['gl']
    im=Image.open(io.BytesIO(p.screenshot(timeout=120000)));im.save(out/(k+key+'.webp'),quality=92)
    print(key,state()['view'],flush=True)
   p.close()
  b.close();assert not f.errors
