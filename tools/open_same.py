#!/usr/bin/env python3
"""여는 일을 고친 앞·뒤 그림이 같은지: BASE=<앞 커밋> python3 tools/open_same.py <이름> 밖 1F 2F …
앞 판(BASE 의 index.html·packs 가운데 바뀐 것만 갈아 끼운 바로가기 폴더)과 지금 판을 같은 때(at=780)·같은 씨(seed=7)로 열어 때를 멈추고
층마다 온 모습·가운데 가까이·비스듬히·서쪽 매장 네 장을 찍어 다른 점 비율(8/255 넘게 다름)과 가장 큰 차이를 적음. 다르면 나란히 붙인 그림을 out/same_<이름>/ 에 남김.
환경: PORT CHROME_EXE SIZE=390x700 WEATHER=맑음|비|눈 MEN=1(사람도 그림: 걷는 사람은 때에 따라 다를 수 있음) TWO=1(지금 판끼리: 원래 얼마나 흔들리나)"""
import io,json,os,subprocess,sys
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
name=sys.argv[1];floors=sys.argv[2:];E=os.environ.get;out=f'out/same_{name}';os.makedirs(out,exist_ok=True)
W,H=map(int,E('SIZE','390x700').split('x'));PRE='/tmp/open_pre';A='lab/gpt/a26'
if E('TWO')!='1':
  base=E('BASE');subprocess.run(f'git cat-file -e {base}^{{tree}} 2>/dev/null || git fetch -q --depth 1 --filter=blob:none origin {base}',shell=True,check=True);subprocess.run(['rm','-rf',PRE]);os.makedirs(PRE);subprocess.run(['cp','-rs',os.path.abspath('lab/gpt')+'/.',PRE],check=True)
  for f in subprocess.check_output(['git','diff','--name-only',base,'--',A],text=True).split():
    q=PRE+'/'+f[len('lab/gpt/'):];os.path.lexists(q) and os.remove(q);r=subprocess.run(['git','show',f'{base}:{f}'],capture_output=True)
    if r.returncode==0:open(q,'wb').write(r.stdout)
if name=='--pre':sys.exit(0)  # 앞 판 폴더(/tmp/open_pre)만
P=int(E('PORT','8993'));S=[subprocess.Popen(['node','tools/pages_like.cjs',d,str(P+i)],stdout=subprocess.DEVNULL) for i,d in enumerate(['lab/gpt' if E('TWO')=='1' else PRE,'lab/gpt'])]
res={}
try:
 with sync_playwright() as w:
  for i in (0,1):
    b=w.chromium.launch(executable_path=E('CHROME_EXE') or None,args=['--no-sandbox','--disable-dev-shm-usage','--ignore-gpu-blocklist','--ignore-certificate-errors','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-watchdog','--hide-scrollbars'])
    p=b.new_context(viewport={'width':W,'height':H},ignore_https_errors=True,has_touch=True).new_page();p.set_default_timeout(200000);p.on('pageerror',lambda e:print('오류',i,str(e)[:300],flush=True))
    p.add_init_script(f"globalThis.ANS_WEATHER='{E('WEATHER','맑음')}';"+"(()=>{const P=WebGL2RenderingContext.prototype,ge=P.getExtension;P.getExtension=function(k){return k==='KHR_parallel_shader_compile'?{COMPLETION_STATUS_KHR:37297}:ge.call(this,k)};const g=P.getProgramParameter;P.getProgramParameter=function(p,k){return k===37297?true:g.call(this,p,k)}})()")
    p.goto(f'https://127.0.0.1:{P+i}/a26/index.html?people=1&at=780&seed=7{E("Q","")}',wait_until='commit');p.wait_for_function('()=>window.ready&&window.boot');p.evaluate('async()=>!!(await window.ready)')
    p.add_style_tag(content='.ui,.fv,output,nav,#progress18{display:none!important}');p.evaluate('()=>{if(window.Day33)Day33.paused=true}')
    for f in floors:
      if f!='밖':p.evaluate('async k=>!!(await enterFloor(k))',f)
      p.evaluate("()=>{paused=true;const c=window.People6?.live?.control;if(c&&%s)c.hide=true;finishInertia()}"%('false' if E('MEN')=='1' else 'true'));p.wait_for_timeout(1500);h=p.evaluate('()=>readPose()')
      for nm,q in (('온',h),('가까이',h[:5]+[h[5]*.3]),('비스듬',h[:3]+[h[3]+.6,h[4],h[5]*.5]),('매장',[h[0]-30]+h[1:5]+[h[5]*.22])):
        p.evaluate('a=>{paused=true;armed=false;view=-2;b5Time=9.91;setPose(a);dirty=true}',q);p.evaluate('async()=>{await GPU46.calm(20000);b5Time=9.91;dirty=true;await boot.frame();await boot.frame();await boot.frame()}')
        res.setdefault((f,nm),[]).append(Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB'))
      print('찍음',i,f,flush=True)
    b.close()
finally:
  for s in S:s.kill()
for (f,nm),(a,b) in res.items():
  d=ImageChops.difference(a,b).convert('L');hist=d.histogram();bad=sum(hist[9:])/(W*H)*100
  print(f'{f} {nm}: 다른 점 {bad:.3f}% 가장 큰 차이 {d.getextrema()[1]}',flush=True)
  if bad>0:
    c=Image.new('RGB',(W*3,H));c.paste(a,(0,0));c.paste(b,(W,0));c.paste(d.point(lambda v:255 if v>8 else 0).convert('RGB'),(2*W,0));c.save(f'{out}/{f}_{nm}.jpg',quality=88)
