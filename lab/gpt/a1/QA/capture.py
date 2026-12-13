from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,time
folder=Path(sys.argv[1]);folder.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 page=b.new_page(viewport={'width':1280,'height':800})
 page.on('console',lambda m: print(m.type,m.text[:400]))
 page.on('pageerror',lambda m:print('ERROR',m))
 page.goto(Path('index.html').resolve().as_uri())
 print(page.evaluate('()=>{paused=true;return [T.REVISION,stalls.length,cols.length,walls.length,parked.length]}'))
 for i in range(6):
  print("perf",i,page.evaluate("""async i=>{
   select(i);draw(.13);let gl=R.getContext(),buf=new Uint8Array(4),sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
   sync();let a=performance.now()
   for(let j=0;j<8;j++){draw(.13+j/30);sync()}
   fps=+(8000/(performance.now()-a)).toFixed(1)
   return [fps,R.info.render.triangles,R.info.render.calls,labels.length]
  }""",i))
  print(i,page.evaluate('i=>{select(i);draw(.13);return [meter.textContent,R.getContext().getError()]}',i))
  page.wait_for_timeout(240)
  page.screenshot(path=str(folder/f'{i}.jpg'),quality=95)
 print(page.evaluate(Path("QA/audit.js").read_text()))
 b.close()
