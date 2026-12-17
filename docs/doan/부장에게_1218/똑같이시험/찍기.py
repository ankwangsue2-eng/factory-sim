# 한 브라우저, 작은 화면. 값 = index.html setPose([x,y,z,각도,내려보기,크기]) — 판을 바꿔 찍으려면 첫 인자만 바꿈
import sys,json,base64,time
from playwright.sync_api import sync_playwright
base,tag=sys.argv[1],sys.argv[2];only=sys.argv[3:]
P={'09_서쪽끝':[262,0,48,0,.95,20],'09_횡단보도_서쪽':[259.5,0,50.8,0,.95,9],'09_횡단보도_가운데2곳':[327,0,51,0,.95,14],
'09_동쪽_북쪽띠':[368.4,0,43,0,.95,20],'14_가운데줄':[300,0,4,0,.8,20],'14_아래줄':[300,0,12.5,0,.8,26],'14_전체_위에서':[300,0,3,0,1.5,46]}
if only:P={k:v for k,v in P.items() if k in only}
out='/home/claude/ws/시험B1_사진/'
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--disable-dev-shm-usage'])
  g=b.new_page(viewport={'width':800,'height':600});err=[]
  g.on('pageerror',lambda e:err.append(str(e)[:250]));g.on('console',lambda m:m.type=='error' and err.append(m.text[:200]));g.on('crash',lambda *_:print('꺼짐'))
  g.set_default_timeout(400000);t=time.time()
  g.goto(base+'/index.html?debug')
  print('연 것',g.evaluate("async()=>{const ok=await window.ready;if(!ok)return false;document.body.classList.add('recording');paused=true;armed=false;view=-2;follow=null;dirty=false;b5Time=9.91;const f=await enterFloor('B1');dirty=false;return [!!f,JSON.stringify(B5.quality).slice(0,900)]}"),round(time.time()-t))
  for k,v in P.items():
    u=g.evaluate("async p=>{b5Time=9.91;armed=false;view=-2;follow=null;paused=true;setPose(p);drawB5(0);await boot.frame();setPose(p);B5.shot(p,b5Time);dirty=false;const i=R.info.render;return [el.toDataURL('image/jpeg',.93),i.calls,i.triangles]}",v)
    open(f'{out}{tag}_{k}.jpg','wb').write(base64.b64decode(u[0].split(',')[1]));print(k,v,u[1:],round(time.time()-t),flush=True)
  print('오류',err);b.close()
