"""지하 1층 바닥 재질 29 값 재기: 같은 컴퓨터에서 번갈아 재질 끔(전)·켬(후)으로 열어 여는 시간·한 장 그리는 시간·돌알 그림 만드는 시간을 견줌.
  python3 tools/floor_cost.py [되풀이 3]      그림 칩이 없는 컴퓨터라 한 장 값은 폰보다 훨씬 부풀려진 '비율'로만 볼 것"""
import sys,os,statistics as st
from playwright.sync_api import sync_playwright
n=int((sys.argv[1:] or ['3'])[0]);exe=os.environ.get('CHROME_EXE');src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../lab/gpt/a26/packs/market.js'),encoding='utf8').read()
a='const chips29=(()=>{';b='t.anisotropy=8;return t';c='FLOOR29.find('
for q in (a,b,c):assert src.count(q)==1,q
new=src.replace(a,a+'const t0=performance.now();').replace(b,'t.anisotropy=8;window.__chips=performance.now()-t0;return t');old=new.replace(c,'[].find(')
R={'전':[],'후':[]}
with sync_playwright() as w:
  for i in range(n):
    for k,body in (('전',old),('후',new)) if i%2==0 else (('후',new),('전',old)):
      br=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
      p=br.new_page(viewport={'width':390,'height':844},device_scale_factor=2);p.set_default_timeout(600000)
      p.route('**/packs/market.js*',(lambda b:lambda r:r.fulfill(status=200,content_type='text/javascript; charset=utf-8',body=b))(body))
      p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(2000)
      t=p.evaluate("async()=>{const t=performance.now();await enterFloor('B1');return performance.now()-t}");p.evaluate('async()=>{await window.GPU46?.calm?.()}');p.wait_for_timeout(4000)
      y=p.evaluate('()=>readPose()[1]');F=[]
      for x,z in ((300,-29),(300,2)):
        p.evaluate("a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}",[x,y,z,.4,.75,24]);p.wait_for_timeout(4000)
        F.append(p.evaluate("""async()=>{const c=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0],g=c.getContext('webgl2')||c.getContext('webgl'),q=new Uint8Array(4),L=[];
          for(let i=0;i<9;i++){await new Promise(r=>requestAnimationFrame(r));g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,q);const t=performance.now();dirty=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,q);L.push(performance.now()-t)}return L.sort((a,b)=>a-b)[4]}"""))
      s=p.evaluate("()=>document.getElementById('status')?.textContent");R[k].append((t,*F));print(k,'열기 %.0f ms · 한 장 마트 %.0f · 푸드홀 %.0f ms · 돌알 그림 %.1f ms'%(t,*F,p.evaluate('()=>window.__chips||0')),s,flush=True);br.close()
for k,v in R.items():print(k,'가운데값 열기 %.0f · 마트 %.0f · 푸드홀 %.0f ms'%tuple(st.median(x[i] for x in v) for i in range(3)))
