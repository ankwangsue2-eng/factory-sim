# 지하 1층 직원 차 낮·밤 사진과 세모·그리기 명령: python3 tools/staff_cars_look.py out
import sys,os
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True)
V=[('전체',[307,1,-8,0,1.2,316]),('줄',[300,1,50,0,1.0,46]),('비스듬히',[322,1,51,.6,.6,30]),('가까이',[306,1,45,.4,.75,12])]
JS='''async q=>{finishInertia();armed=false;view=-2;setPose(q);dirty=true;for(let i=0;i<40;i++)await boot.frame();
const P=StaffCars27.live,own=R.renderBufferDirect;let calls=0,tri=0,car=0,carT=0;R.renderBufferDirect=function(c,s,g,m,o,r){const a=R.info.render.triangles,b=R.info.render.calls;own.call(this,c,s,g,m,o,r);const t=R.info.render.triangles-a,k=R.info.render.calls-b;if(t>=0){tri+=t;calls+=k;if(/cars26/.test(m.name||'')||/cars26/.test(o.name||'')){car+=k;carT+=t}}};
P?.stage.dirty();setPose(q);dirty=true;const t0=performance.now();drawB5(9.9);const ms=performance.now()-t0;R.renderBufferDirect=own;
return {차:P?.count,그리기:calls,세모:tri,차그리기:car,차세모:carT,ms:Math.round(ms)}}'''
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ['CHROME_EXE'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--hide-scrollbars'])
  for tag,q in (('켬',''),('끔','&staffcars=0')):
    p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);p.set_default_timeout(400000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]));p.on('console',lambda m:er.append(m.text[:200]) if '직원 차' in m.text or 'cars26' in m.text else None)
    p.goto('http://127.0.0.1:'+os.environ.get('PT','8977')+'/a26/index.html?people=1'+q,wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    p.evaluate('async k=>!!(await enterFloor(k))','B1');p.wait_for_timeout(5000)
    for m in ((840,1390) if tag=='켬' else (840,)):
      p.evaluate('m=>Day33.seek(m)',m);p.wait_for_timeout(3000)
      for n,v in V:
        r=p.evaluate(JS,v);p.wait_for_timeout(1200);p.screenshot(path=f'{out}/직원차_{tag}_{m}_{n}.jpg',type='jpeg',quality=82);print(tag,m,n,r,flush=True)
    print('오류',er[:4],flush=True);p.close()
  b.close()
