"""쇼윈도 원본 그림을 화면 크기에 맞춰 올린 뒤에도 같은가: BASE=<전 커밋> python3 tools/print_look.py <나올 폴더>  — 전 판(a26pre)·지금 판을 바깥에서 멀리→가까이 차례로 열어 창 앞 짝 사진(왼쪽 전, 오른쪽 후)"""
import sys,os,io,subprocess
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
here=os.path.dirname(os.path.abspath(__file__));out=sys.argv[1];os.makedirs(out,exist_ok=True);port=os.environ.get('PORT','8977');pic={}
subprocess.run([sys.executable,here+'/same_view.py','x','--pre'],check=True,stdout=subprocess.DEVNULL)
JS='''async()=>{const own=R.renderBufferDirect,S=new Set();R.renderBufferDirect=function(c,s,g,m,o,r){for(let q=o;q;q=q.parent)if(/진열품 W26 · [0-9]/.test(q.name))S.add(q);return own.call(this,c,s,g,m,o,r)}
 for(let i=0;i<4;i++){dirty=true;await boot.frame()}R.renderBufferDirect=own;return [...S].map(o=>{const e=o.matrixWorld.elements;return [o.name,e[12],e[13],e[14],Math.atan2(e[8],e[10])]}).sort((a,b)=>a[0]<b[0]?-1:1)}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--hide-scrollbars'])
  for d in ('a26pre','a26'):
    p=b.new_page(viewport={'width':390,'height':760},device_scale_factor=3);p.set_default_timeout(280000);p.on('pageerror',lambda e:print('오류',str(e)[:300],flush=True))
    p.goto(f'http://127.0.0.1:{port}/{d}/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(9000);p.evaluate('()=>{if(window.Day33)Day33.paused=true}')
    L=p.evaluate(JS);print(d,len(L),'창',flush=True);p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    for n in L[::max(1,len(L)//3)][:3]:
      for span in (40,12,4.5):
        p.evaluate('a=>{finishInertia();armed=false;view=-2;paused=true;b5Time=9.91;setPose(a);dirty=true}',[n[1],n[2]+1.4,n[3],n[4],.28,span]);p.wait_for_timeout(6000);p.evaluate('async()=>{for(let i=0;i<3;i++){dirty=true;await boot.frame()}}');p.wait_for_timeout(500)
        pic.setdefault(n[0].split('W26 · ')[1].replace(' ','')+f'_{span}',[]).append(Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB'))
    p.close()
  b.close()
for n,(a,c) in pic.items():
  W,H=a.size;q=ImageChops.difference(a,c).convert('L');print(n,'눈에 띄게 다른 점',round(100*sum(1 for v in q.tobytes() if v>24)/(W*H),2),'%',flush=True);m=Image.new('RGB',(W*2,H));m.paste(a,(0,0));m.paste(c,(W,0));m.save(f'{out}/창_{n}.jpg',quality=90)
