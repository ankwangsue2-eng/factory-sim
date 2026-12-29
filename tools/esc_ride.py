"""사람이 에스컬레이터를 타고 있는 모습: python3 tools/esc_ride.py <나올 폴더> <층…>  → 층마다 한 장(여섯 칸, 1.2초 간격 셋씩 두 번). 손잡이·유리를 몸이 뚫나 눈으로 봄. 밤=1 이면 밤"""
import sys,io,os
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');err=[]
FIND='''async()=>{const s=People6.live.sim;for(let i=0;i<240;i++){const L=s.roster.filter(a=>a.ride6&&a.ride6.port.type==='escalator'&&!(window.SEEN||(window.SEEN=[])).includes(a.ride6.port.id)).map(a=>{const r=a.ride6,p=r.pts.at(-1),q=r.pts[0];return {a,d:Math.min(Math.hypot(a.rx-p[0],a.ry-p[1]),Math.hypot(a.rx-q[0],a.ry-q[1])),r}}).filter(q=>q.d>1.2&&q.d<3.2)
 if(L.length){const {a,r}=L[0],flat=r.pts.map(p=>p[2]);SEEN.push(r.port.id);return {id:a.id,x:a.rx,z:a.ry,out:!!r.out,port:r.port.id,kind:r.port.type}}G6.go(.4);if(i%10==9)await new Promise(q=>setTimeout(q,0))}return null}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':640,'height':560});p.set_default_timeout(500000);p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.goto('http://127.0.0.1:8977/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  G6=next(l for l in open('tools/people_look.py',encoding='utf8') if 'window.G6={go(sec)' in l);G6=G6[G6.index("'''")+3:G6.rindex("'''")]
  for f in sys.argv[2:]:
    p.evaluate('async k=>{await enterFloor(k)}',f);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(1500)
    if os.environ.get('밤'):p.evaluate('()=>setDay(2)')
    y=p.evaluate('()=>readPose()[1]')
    if f==sys.argv[2]:p.evaluate(G6)
    p.evaluate('()=>{window.SEEN=[];G6.fast(20)}');W=Image.new('RGB',(1920,1120))
    for j in range(2):
      q=p.evaluate(FIND);print(f,q,flush=True)
      if not q:err.append(f+' 탄 사람 못 찾음');continue
      for i in range(3):
        if i:p.evaluate('()=>G6.go(1.2)')
        k=p.evaluate('k=>{const a=People6.live.sim.roster[k-1];return [a.rx,a.ry]}',q['id']);p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[k[0],y+.8,k[1],.45 if j else -.45,.55,4.6])
        p.wait_for_timeout(2500 if i else 6000);p.evaluate('async()=>{await window.GPU46?.calm?.(30000);dirty=true}');p.wait_for_timeout(900)
        W.paste(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB'),(640*i,560*j))
    W.save(f'{out}/{f}_탄사람.jpg',quality=88)
  b.close()
print('화면 오류',err[:6]);sys.exit(1 if err else 0)
