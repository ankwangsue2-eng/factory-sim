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
 for i in range(7):
  print("perf",i,page.evaluate("""async i=>{
   select(i);draw(.13);let gl=R.getContext(),buf=new Uint8Array(4),sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
   sync();let a=performance.now()
   for(let j=0;j<16;j++){draw(.13+j/30);sync()}
   fps=+(16000/(performance.now()-a)).toFixed(1)
   return [fps,R.info.render.triangles,R.info.render.calls,labels.length]
  }""",i))
  print(i,page.evaluate('i=>{select(i);draw(.13);return [meter.textContent,R.getContext().getError()]}',i))
  page.wait_for_timeout(240)
  page.screenshot(path=str(folder/f'{i}.jpg'),quality=95)
 import json
 a=page.evaluate(Path("QA/verify.js").read_text())
 (folder/"report.json").write_text(json.dumps(a,ensure_ascii=False,indent=2))
 assert not (a["issues"] or a["collisions"] or a["knees"] or a["feet"])
 print(a["issues"],a["collisions"],a["knees"],a["feet"])
 a=page.evaluate(Path("QA/clearance.js").read_text())
 (folder/"clearance.json").write_text(json.dumps(a,ensure_ascii=False,indent=2))
 print(a["hits"],a["bad"],a["hinges"])

 assert not (a['hits'] or a['bad'] or a['hinges'])
 assert all(q['max']==1 and q['min']==0 and q['near']>0 for q in a['auto'].values())
 print(page.evaluate('()=>{testDoors=false;doorStep=1;ceiling=true;select(0);draw(.13);return [meter.textContent,R.getContext().getError()]}'))
 page.screenshot(path=str(folder/'services.jpg'),quality=94)
 print(page.evaluate('()=>{ceiling=false;testDoors=true;select(5);doorStep=1;draw(.13);return [meter.textContent,R.getContext().getError()]}'))
 page.screenshot(path=str(folder/'open.jpg'),quality=94)
 print(page.evaluate('()=>{testDoors=false;select(6);pitch=1.5707;angle=0;size=167;draw(.13);return [meter.textContent,R.getContext().getError()]}'))
 page.screenshot(path=str(folder/'top.jpg'),quality=94)
 b.close()
