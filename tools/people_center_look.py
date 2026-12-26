#!/usr/bin/env python3
# 영화관·가운데 마당 사람 가까이 찍기: python3 tools/people_center_look.py out 1F 4F …   (서버 http://127.0.0.1:8977/a26/, CHROME_EXE)
import sys,os,time
from playwright.sync_api import sync_playwright
out,floors=sys.argv[1],sys.argv[2:]
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
FIND="""([k,u,fl])=>{for(let i=0;i<1500;i++){const o=Life20.center6.poses.find(o=>(o.k==k||o.r.role==k)&&!u.includes(o.id)&&(parseInt(fl)>3||(fl=='1F'?o.h<3:o.h>3))&&(k!='walk'||o.y>4));if(o)return [260+o.x,o.h,18-o.y,o.id,o.yaw,o.k];Life20.advance(.1)}return null}"""
bad=0
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(400000)
  def err(s):
    global bad;bad+=1;print('오류',s[:300])
  p.on('pageerror',lambda e:err(str(e)));p.on('console',lambda m:err(m.text) if m.type=='error' else None)
  p.goto('http://127.0.0.1:8977/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  for fl in floors:
    t=time.time();p.evaluate('async k=>{await enterFloor(k)}',fl);p.evaluate('async()=>{for(let i=0;i<900&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(1500);y=p.evaluate('()=>readPose()[1]');used=[]
    kinds={'1F':['order','ticket','sip','wash','seller'],'2F':['watch','scan','walk'],'3F':['watch','walk'],'4F':['sip','photo','wave','water','walk','ride'],'5F':['sip','lean','photo','ride'],'6F':['sip','receive','lean','ride'],'7F':['sip','lean','receive','ride'],'8F':['walk','photo','lean','water','sip']}[fl]
    for n,k in enumerate(kinds):
      a=p.evaluate(FIND,[k,used,fl])
      if not a:print(fl,k,'없음');continue
      used.append(a[3]);p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[a[0],a[1]+.9 if fl in('2F','3F') else y,a[2],a[4]+.7,.85,6.5]);p.wait_for_timeout(1500);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(500);p.screenshot(path=f'{out}/마당_{fl}_{n+1}_{k}.jpg',type='jpeg',quality=80)
    print(fl,round(time.time()-t),'초',p.evaluate('()=>JSON.stringify({마당:Life20.center6.poses.length,매장:People6.live?.sim.active.length,때:Math.round(Life20.center6.time),넘김:Life20.center6.transfers,꺼짐:People6.off})'),flush=True)
  p.goto('http://127.0.0.1:8977/a26/index.html',wait_until='domcontentloaded',timeout=300000);got=[];p.on('request',lambda r:got.append(r.url));p.evaluate('async()=>!!(await window.ready)');p.evaluate('async k=>{await enterFloor(k)}',floors[0])
  x=[u.split('/')[-1] for u in got if any(k in u for k in('cinema6','garden6','people6'))];print('?people 없이 받은 사람 파일',x or '없음');bad+=len(x);b.close()
print('불합격' if bad else '합격');sys.exit(bad>0)
