"""(same_view.py 에 각도 3개를 더한 것 — 처음 각도 · 왼쪽으로 돌려 가까이 · 오른쪽으로 돌려 낮게) 고치기 전·후 그림이 점까지 같은가: BASE=<전 커밋> python3 tools/same_view3.py <나올 폴더> <층…>
전 판(BASE 의 a26)을 a26pre 로 만들어 전·전·후 세 번 찍음(사람 숨김·시계 13:00 멈춤·움직임 멈춤). 전끼리도 다른 점(늘 움직이는 것)은 빼고, 후가 전과 다른 점 수를 적음. 사람 수·세모 수·그리기 수도 견줌. 다른 점 0 이면 합격"""
import sys,os,json,subprocess,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
out=sys.argv[1];'--pre' in sys.argv or os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');base=os.environ['BASE'];res={};bad=0
if not os.path.isdir('lab/gpt/a26pre'):
  subprocess.run(['git','fetch','-q','--depth','1','origin',base],check=False)
  subprocess.run(['cp','-r','lab/gpt/a26','lab/gpt/a26pre'],check=True)
  for f in subprocess.run(['git','diff','--name-status',base,'HEAD','--','lab/gpt/a26'],capture_output=True,text=True,check=True).stdout.split('\n'):
    if not f.strip():continue
    st,path=f.split('\t')[0],f.split('\t')[-1];dst=path.replace('lab/gpt/a26/','lab/gpt/a26pre/',1)
    if st=='A':os.remove(dst)
    else:open(dst,'wb').write(subprocess.run(['git','show',base+':'+path],capture_output=True,check=True).stdout)
    print('전 판으로 되돌린 파일',st,path,flush=True)
if '--pre' in sys.argv:sys.exit(0)  # 전 판 폴더(a26pre)만 만들고 끝
def shot(b,folder,f):
  p=b.new_page(viewport={'width':390,'height':760});p.set_default_timeout(400000);errs=[];p.on('pageerror',lambda e:errs.append(str(e)[:160]))
  p.goto(f'http://127.0.0.1:{port}/{folder}/index.html?people=1&at=780&seed=7'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(3000)
  p.evaluate('()=>{if(window.Day33)Day33.paused=true}')
  ok=p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(9000)
  info=p.evaluate('''async()=>{const L=window.People6?.live,n=L?.sim?.roster?.length??null,act=L?.sim?.active?.length??null;if(L?.control)L.control.hide=true
   paused=true;b5Time=9.91;dirty=true;await boot.frame();await boot.frame();b5Time=9.91;dirty=true;await boot.frame();await boot.frame()
   const q=state.b5||{};return {people:n,active:act,tri:(q.base?.triangles||0)+(q.moving?.triangles||0),calls:(q.base?.calls||0)+(q.moving?.calls||0),geo:R.info.memory.geometries,tex:R.info.memory.textures,pre:window.Prelink26?.stats,early:Loader18.early?.().done.length,prog:R.info.programs.length,err:B5?.quality?.errors||null}}''')
  ims=[Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB')]
  for da,ds,de in ((2.1,.45,0),(-2.1,.7,-.12)):
    p.evaluate("([da,ds,de])=>{const q=readPose();finishInertia();armed=false;view=-2;setPose([q[0],q[1],q[2],q[3]+da,q[4]+de,q[5]*ds]);b5Time=9.91;dirty=true}",[da,ds,de]);p.wait_for_timeout(5000)
    p.evaluate('async()=>{b5Time=9.91;dirty=true;await boot.frame();await boot.frame();b5Time=9.91;dirty=true;await boot.frame();await boot.frame()}')
    ims.append(Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB'))
  im=Image.new('RGB',(390*3,760))
  for i,x in enumerate(ims):im.paste(x,(390*i,0))
  p.close();info['ok']=ok;info['pageerr']=errs;return im,info
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--hide-scrollbars'])
  for f in sys.argv[2:]:
    a1,i1=shot(b,'a26pre',f);a2,i2=shot(b,'a26pre',f);n,i3=shot(b,'a26',f)
    cnt=lambda x,y:sum(1 for v in ImageChops.difference(x,y).convert('L').point(lambda v:255 if v>0 else 0).getdata() if v)
    noise=ImageChops.difference(a1,a2).convert('L').point(lambda v:255 if v>0 else 0);d=ImageChops.difference(a1,n).convert('L').point(lambda v:255 if v>0 else 0)
    only=ImageChops.subtract(d,noise);k=sum(1 for v in only.getdata() if v)
    keys=('people','tri','calls','geo','tex','err','ok');same={q:i1[q]==i3[q] for q in keys}
    r={'전끼리 다른 점':cnt(a1,a2),'전·후 다른 점':cnt(a1,n),'움직이는 것 빼고 다른 점':k,'전':i1,'전2':i2,'후':i3,'숫자 같음':same};res[f]=r
    fail=k>0 or not all(same[q] for q in ('people','tri','err','ok'))or bool(i3['pageerr']);bad|=fail
    print(f,'불합격' if fail else '합격',{q:r[q] for q in list(r)[:3]},'후',i3,flush=True)
    w3=Image.new('RGB',(390*3,760*3));w3.paste(a1,(0,0));w3.paste(n,(0,760));w3.paste(Image.merge('RGB',(only,only,only)),(0,1520));w3.save(f'{out}/같은그림_{f}.jpg',quality=80)
  b.close()
json.dump(res,open(f"{out}/같은그림_{'_'.join(sys.argv[2:])}.json",'w'),ensure_ascii=False,indent=1);print('불합격' if bad else '합격');sys.exit(1 if bad else 0)
