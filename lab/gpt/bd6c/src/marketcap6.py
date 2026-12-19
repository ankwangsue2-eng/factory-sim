from pathlib import Path
import sys
sys.path.insert(0,str(Path.cwd()))
sys.argv=['fieldtest.py','gallery','9']
import fieldtest as f
from fieldtest import *
with sync_playwright()as pw:
 b=f.b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/chromium'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--ignore-gpu-blocklist'])
 f.errors=[];p=f.p=f.newPage('gallery')
 f.photos()
 p.evaluate('()=>{BD.tick(57);BD.moment(6)}');wait();f.save('Scene7');g=json.load(open(tests/'games.json'));g['7'].update(calls=state()['stats']['calls'],errors=state()['gl']);record('games',g)
 p.close()
 p=f.p=f.newPage('lenses')
 p.add_style_tag(content='#brand,#meter,#rail,#tools,#note,nav,#boot,.mode,#boardNav{display:none!important}')
 p.evaluate('BD.preset(9,true)');wait()
 d=state();v=json.load(open(tests/'lenses.json'));v['9']={'view':d['view'],'gl':d['gl'],'calls':d['stats']['calls'],'cut':d['stats']['lod']['cut'],'drawn':d['stats']['drawn']};record('lenses',v)
 Image.open(io.BytesIO(p.screenshot(timeout=85000))).save(R/'Visit9.webp',quality=91)
 assert not f.errors;print(v['9'],flush=True);b.close()
