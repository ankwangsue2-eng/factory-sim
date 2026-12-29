"""낮↔밤을 바꾸거나 확대·축소할 때 물건이 잠깐 비거나 검게 보이는 장이 있나 (12/29)
  python3 tools/blank_flash_check.py <나올 폴더> [층…]      기본 7F 1F B1 OUT
시간을 멈춘 채 바꾸고, 화면에 나간 장을 모두 작게 떠서 견줌: 각 점은 '바꾸기 전' 이나 '다 된 뒤' 둘 중 하나와 같아야 함.
합격: 둘 다 아닌 점이 LIM(기본 0.3) % 넘는 장이 하나도 없음. 넘은 장은 전·그 장·뒤를 이어 붙여 남김.
환경: PT 포트(기본 8977) · Q 주소 덧붙임 · LAG 셰이더 하나가 걸리는 ms(기본 250, 0 이면 흉내 안 냄) · CHROME_EXE"""
import sys,os,io,json,base64,numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import re
E=os.environ.get;LIM=float(E('LIM','.3'));LAG=int(E('LAG','250'));out=sys.argv[1];os.makedirs(out,exist_ok=True);bad=[]
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'link_burst_check.py'),encoding='utf8').read();FAKE=src[src.index("JS=r'''")+7:src.index("'''%int")]%LAG
GRAB='''()=>{const c=R.domElement,W=130,H=Math.round(130*c.height/c.width),a=document.createElement('canvas');a.width=W;a.height=H;const g=a.getContext('2d',{willReadFrequently:true});window.FL=null
const s=GPU46.softly;GPU46.softly=go=>{const r=s(go);if(!go&&window.FL){g.clearRect(0,0,W,H);g.drawImage(c,0,0,W,H);FL.push([GPU46.muted?.()?1:0,a.toDataURL('image/png')])}return r}}'''
im=lambda u:np.asarray(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')).astype(int)
with sync_playwright() as w:
  b=w.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'],**({'executable_path':E('CHROME_EXE')} if E('CHROME_EXE') else {}))
  for f in sys.argv[2:] or ['7F','1F','B1','OUT']:
    p=b.new_page(viewport={'width':390,'height':760});p.set_default_timeout(300000);p.on('pageerror',lambda e:bad.append('오류 '+str(e)[:150]))
    if LAG:p.add_init_script(FAKE)
    p.goto(f"http://127.0.0.1:{E('PT','8977')}/a26/index.html?people=1&at=780&seed=7"+E('Q',''),wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
    if f!='OUT':p.evaluate('k=>enterFloor(k).then(()=>0)',f)
    p.evaluate('()=>GPU46.calm(90000)');p.wait_for_timeout(5000);p.evaluate('()=>{paused=true;if(window.Day33)Day33.paused=true}');p.evaluate(GRAB)
    for nm,js in (('밤으로','setDay(2)'),('낮으로','setDay(0)'),('확대','(q=>{q[5]*=.3;setPose(q)})(window.__p=readPose())'),('되돌림','setPose(__p)'),('넓게','(q=>{q[5]*=activeKey==="B1"?5:1.4;setPose(q)})(__p.slice())')):
      p.evaluate("()=>{finishInertia();armed=false;window.FL=[];dirty=true}");p.evaluate('()=>GPU46.calm(90000)');p.wait_for_timeout(800)
      p.evaluate("js=>{const last=FL.pop();window.FL=last?[last]:[];(0,eval)(js);dirty=true}",js)
      p.evaluate('()=>GPU46.calm(90000)');p.wait_for_timeout(2500);p.evaluate('()=>{dirty=true}');p.evaluate('()=>GPU46.calm(90000)');p.wait_for_timeout(500)
      L=[im(u) for m,u in p.evaluate('()=>FL.splice(0)') if not m]
      if len(L)<2:print(f,nm,'장 수',len(L),flush=True);bad.append(f'{f} {nm} 새 장이 안 나감');continue
      A,Z=L[0],L[-1];worst=(0,0)
      for i,x in enumerate(L[1:-1],1):
        d=(np.minimum(abs(x-A).max(2),abs(x-Z).max(2))>28).mean()*100
        if d>worst[0]:worst=(d,i)
      no=worst[0]>LIM;print(f,nm,'장 수',len(L),'둘 다 아닌 점 가장 많은 장 %.2f %% (%d번째)'%worst,'불합격' if no else '',flush=True)
      if no:bad.append(f'{f} {nm}');Image.fromarray(np.hstack([A,L[worst[1]],Z]).astype('uint8')).resize((1170,L[0].shape[0]*3)).save(f'{out}/{f}_{nm}.jpg',quality=88)
    p.close()
  b.close()
print('불합격 '+' / '.join(dict.fromkeys(bad)) if bad else '합격');sys.exit(bool(bad))
