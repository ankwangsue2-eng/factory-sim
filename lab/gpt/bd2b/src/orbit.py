"""Measure continuous drag separately from static-camera animation. Runs offline."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,argparse
p=argparse.ArgumentParser()
p.add_argument('--browser')
args=p.parse_args()
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=args.browser,headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
 page=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1.25,is_mobile=True,has_touch=True,reduced_motion='reduce')
 page.context.set_offline(True)
 errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
 page.goto((root/'index.html').as_uri(),timeout=60000)
 page.wait_for_function("!!window.BD",timeout=90000)
 page.wait_for_timeout(1700)
 page.mouse.move(117,510);page.mouse.down()
 result=page.evaluate("""async()=>{
 const next=()=>new Promise(r=>requestAnimationFrame(r)),steps=120
 let node=document.getElementById('world'),x=117,calls=[],tris=[],samples=[],m0=BD.lodCounts,before=BD.view.slice();
 const move=x=>node.dispatchEvent(new PointerEvent('pointermove',{buttons:1,pointerId:1,clientX:x,clientY:510}))
 move(120);await next();await next()
 let t=performance.now(),start=t;
 for(let j=0;j<steps;j++){
  move(120+5*(j%64<32?1+j%64:63-j%64));await next();
  let e=performance.now();calls.push(BD.stats.coldCalls);tris.push(BD.stats.coldTriangles);samples.push(e-t);t=e;
 }
 let last=t-start;samples.sort((a,b)=>a-b)
 return {frames:steps,samplesMs:samples,seconds:last/1000,fps:Math.round(steps*1e4/last)/10,p95:samples[Math.ceil(.95*steps)-1],maxCalls:Math.max(...calls),maxTriangles:Math.max(...tris),before,after:BD.view.slice(),beforeMemory:m0,afterMemory:BD.lodCounts,gl:BD.gl.getError()}
 }""")
 page.mouse.up();page.wait_for_timeout(460)
 result['errors']=errors
 print({k:v for k,v in result.items()if k!='samplesMs'})
 (root/'report/tests/orbit.json').write_text(json.dumps(result,indent=2))
 assert not errors and abs(result['after'][3]-result['before'][3])>7 and not result['gl']
 b.close()
