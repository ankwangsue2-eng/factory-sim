"""Optional evidence generation. Use an installed Playwright Chromium and Pillow.
Outputs beside the package by default. Desktop evidence must not be reported as phone hardware.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import json, gzip, argparse
root=Path(__file__).resolve().parent.parent
parser=argparse.ArgumentParser()
parser.add_argument('--browser',help='path to Chromium')
parser.add_argument('--out',type=Path,default=root.parent/'bd1_recheck')
parser.add_argument('--mode',choices=['views','performance','movement'],default='views')
args=parser.parse_args()
out=args.out
out.mkdir(parents=True,exist_ok=True)
def get(browser,w,h,touch=False):
    pg=browser.new_page(viewport=dict(width=w,height=h),device_scale_factor=1.25 if touch else 1,is_mobile=touch,has_touch=touch)
    pg.context.set_offline(True)
    pg.goto((root/'index.html').as_uri()+'?still',wait_until='domcontentloaded',timeout=90000)
    pg.wait_for_function('!!window.BD',timeout=90000)
    pg.wait_for_timeout(500)
    return pg
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,executable_path=args.browser,args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage'])
    if args.mode=='views':
        pg=get(browser,1920,1080)
        pg.add_style_tag(content='#brand,#meter,#rail,#tools,#note,nav,#boot{display:none!important}')
        for k in range(3):
            pg.evaluate('k=>BD.plate(k)',k)
            for i in range(1,7):
                pg.evaluate('i=>BD.preset(i,true)',i)
                pg.wait_for_timeout(300)
                f=out/(f'C{i}.png' if not k else f'sky{k}{i}.png')
                pg.screenshot(path=f,timeout=90000)
                im=Image.open(f).convert('RGB')
                im.thumbnail((1360,765),Image.Resampling.LANCZOS)
                im.save(out/f'C{k}{i}.webp',quality=89 if not k else 79,method=5)
    elif args.mode=='performance':
        pg=get(browser,390,844,True)
        results=[]
        for i in [1,6]:
            pg.evaluate('i=>{BD.setPause(false);BD.preset(i,true)}',i)
            pg.wait_for_timeout(3800)
            pg.evaluate('BD.measure(30)')
            pg.wait_for_function('BD.stats.test!==null',timeout=92000)
            pg.evaluate('BD.setPause(true)')
            results.append(pg.evaluate('({stats:BD.stats,clock:BD.clock,err:BD.gl.getError()})'))
        (out/'phone_viewport.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
    else:
        pg=get(browser,960,540)
        state=pg.evaluate("""()=>{
        const a=BD.actors.filter(x=>x.walk),b=BD.traffic,z={steps:[],people:a.map(q=>q.nodes),cars:b.map(q=>q.nodes),fixed:BD.actors.filter(x=>!x.walk).map(q=>q.pos)};
        for(let k=0;k<=600;k++){
          z.steps.push([a.map(q=>[...q.pos.slice(0,2),q.dir]),b.map(q=>[...q.pos.slice(0,2),q.dir,q.v])]);
          if(k<600)BD.tick(2)
        }
        z.arrivals=a.map(x=>x.journeys);z.exits=b.map(x=>x.journeys);
        z.finals=a.map(q=>q.nodes);z.carfinal=b.map(q=>q.nodes);z.end=BD.clock;return z}""")
        (out/'trajectory.json.gz').write_bytes(gzip.compress(json.dumps(state).encode(),mtime=0))
    browser.close()
