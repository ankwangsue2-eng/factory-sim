"""Same camera motion in both unmodified HTML files, bypass both pointer handlers."""
from pathlib import Path
import json,argparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--browser',default='/tmp/chromium');args=p.parse_args()
root=Path(__file__).resolve().parents[1]
save=root/'report/tests/full.json'
res={}
with sync_playwright()as w:
 for name,path in [('bd2b',root.parent/'bd2b'),('bd2c',root)]:
  b=w.chromium.launch(headless=True,executable_path=args.browser,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1.25,is_mobile=True,has_touch=True,reduced_motion='reduce')
  p.context.set_offline(True)
  p.goto((path/'index.html').as_uri()+'?still&view=6',timeout=90000)
  p.wait_for_function('!!window.BD',timeout=90000)
  res[name]=[]
  for k in ('rotate','pinch'):
   data=p.evaluate("""async mode=>{
    BD.preset(6,true);BD.setPause(false)
    let pose=BD.view.slice(),frame=()=>new Promise(r=>requestAnimationFrame(r))
    function move(i){
     let q=pose.slice(),t=.5-.5*Math.cos(i*Math.PI/21);
     if(mode==='rotate'){q[3]+=39.04*t;q[4]+=3.12*t}else q[5]/=(1+5/9*t);
     BD.at(q)
    }
    for(let i=-5;i<=0;i++){move(i);await frame()}
    let a=performance.now(),last=a,dt=[],faces=[],contacts=fingers.size,begin=BD.frames
    for(let i=1;i<=42;i++){
     move(i);await frame();let now=performance.now();dt.push(now-last);last=now;faces.push(BD.stats.cache.faces)
    }
    return {gpu:BD.stats.gpu,mode,pose,contacts,dt,faces,frames:BD.frames-begin,fps:+(42000/(last-a)).toFixed(1),gl:BD.gl.getError()}
   }""",k)
   assert data['gl']==data['contacts']==0 and data['frames']>=42
   print(name,k,data['fps'],max(data['faces']),flush=True)
   res[name].append(data)
   save.write_text(json.dumps(res,indent=1))
  b.close()
