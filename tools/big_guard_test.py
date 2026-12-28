"""큰 물건 막는 장치 시험: python3 tools/big_guard_test.py [층]  — 손님 손에 크기를 안 준 1 m 판·4배 봉투를 일부러 쥐여 주고, 표(CPU)·셰이더(GPU) 두 겹이 모두 막는지 사진과 숫자로 봄. 보통 물건은 그대로 나와야 함"""
import sys,os,io,json
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
f=sys.argv[1] if len(sys.argv)>1 else '1F';os.makedirs('out',exist_ok=True)
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(600000);er=[];log=[];p.on('pageerror',lambda e:er.append(str(e)[:200]));p.on('console',lambda m:log.append(m.text[:400]) if '큰 물건' in m.text or 'shader' in m.text.lower() else None)
  p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.wait_for_timeout(4000)
  print('보통 때 막힌 것',p.evaluate('()=>[Big6.n,JSON.stringify(Big6.list)]'))
  p.evaluate("""()=>{paused=true;const L=People6.live,n=L.sim.frames[L.key].nav;const a=window.ACT=[...L.sim.active].find(a=>a.role==='guest'&&!a.ride6&&!a.wc33&&!(a.sit4>.1)&&n.free(a.rx,a.ry,.6));finishInertia();armed=false;view=-2;setPose([a.rx,readPose()[1],a.ry,0,1.0,9]);dirty=true;window.HOLD=a.carry6}""")
  def shot(n):
    p.evaluate('()=>{dirty=true}');p.wait_for_timeout(1500);im=Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB');im.save(f'out/막기_{n}.jpg',quality=85);return np.asarray(im).astype(int)
  base=shot('0보통')
  p.evaluate("()=>{const h={how:'hand',side:-1,floor:0,turn:0};ACT.carry6=[{...h,kind:'M07_slab'},{...h,side:1,kind:'A01_paper_large'}]}");one=shot('1큰판_막음')
  r=p.evaluate("()=>{const m=[];People6.live.scene.traverse(o=>{if(o.material?.uniforms?.slab)m.push(o)});window.SL=m;return [m.length,m[0]?.material.uniforms.slab.value.toArray(),Big6.n]}");print('판 조각 번호',r)
  # 표 막기를 지나친 때(표와 차례가 어긋남)를 흉내: 쇼핑백 줄에 판 조각을 직접 꽂음
  js="k=>{const o=SL.find(m=>m.visible),A=o.geometry.attributes.aI,u=o.material.uniforms;window.KP??=u.slab.value.clone();const own=o.onBeforeRender;const row=ACT.carry6.find(q=>q.kind==='A01_paper_large')?.slot;const at=[];for(let i=0;i<o.geometry.instanceCount;i++)if(A.array[i*2+1]===row)at.push(i);if(at.length){A.array[at[0]*2]=KP.x;A.updateRange.count=-1;A.needsUpdate=true}if(k)u.slab.value.copy(KP);else u.slab.value.set(-1,-1);window.requestAnimationFrame;return [row,at.length]}"
  p.evaluate("()=>{const L=Life20.paint;window.OWNP=L}")
  for k,n in ((0,'2어긋남_옛날'),(1,'3어긋남_막음')):
    p.evaluate("([k,f])=>{const g=eval('('+f+')'),r=R.render;R.render=function(s,c){if(s===People6.live.scene)window.RES=g(k);return r.call(this,s,c)};window.UNDO=()=>R.render=r}",[k,js]);im=shot(n);p.evaluate('()=>UNDO()');print(n,'꽂은 줄',p.evaluate('()=>RES'),'새하얀 점 늘어남',int((im.min(2)>236).sum()-(base.min(2)>236).sum()))
  print('막힌 것',p.evaluate('()=>[Big6.n,JSON.stringify(Big6.list)]'),'콘솔',log[:6],'오류',er[:3]);b.close()
