"""낮·저녁·밤에 새까만 큰 면이 있나: python3 tools/dark_day.py <나올 폴더> <층…>   (사진 = cells_look 과 같은 15칸, CELLS=1,2,… 로 줄임)
 낮: dark_scan 과 같은 셈에서 원래 까만 자리(tools/dark_base.json: 영화관·쇼룸·아스팔트처럼 눈으로 보고 둔 것)를 뺀 새 까만 면.
 저녁·밤: 낮에는 밝은데(75 위) 밤에 까매진(40 아래) 실내 덩어리. 바깥 땅·길은 원래 어두워지니 건물 테두리 안만. 넓이 2500점 이상이면 불합격(끝값 1), 그 칸 사진만 남김."""
import sys,os,io,json,numpy as np
from PIL import Image
from scipy import ndimage as N
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from dark_scan import blobs,known
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');C=[(x,z) for z in (-40,-8,24) for x in (266,287,307,327,348)];bad=[]
S=[int(v) for v in os.environ.get('CELLS',','.join(map(str,range(1,16)))).split(',')]
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav,button{display:none!important}')
    p.evaluate('k=>enterFloor(k)',f);p.wait_for_timeout(5000);y=p.evaluate('()=>readPose()[1]');n0=len(bad)
    # 건물 테두리(도면 점)를 그 층 바닥 높이로 비춘 안쪽만
    ring=p.evaluate('()=>JYP_DATA.outer.map(q=>[q[0]+260,18-q[1]])') if f.endswith('F') else None
    I={}
    for d in (0,1,2):
      p.evaluate('d=>setDay(d)',d);p.wait_for_timeout(2500)
      for n in S:
        p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[C[n-1][0],y,C[n-1][1],0,1.0,46]);p.wait_for_timeout(1800);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(400);I[d,n]=Image.open(io.BytesIO(p.screenshot())).convert('RGB')
    for n in S:
      a0=np.asarray(I[0,n]).astype(float);Y0=a0@[.299,.587,.114];R=[]
      for nm,z,box,col in blobs(a0):
        if nm=='까만' and not known(f,n,box,col):R.append(('낮',z,box,col))
      m=np.ones(Y0.shape,bool)
      if ring:
        from PIL import ImageDraw
        k=1688/46;q=[(390+(X-C[n-1][0])*k,844+(Z-C[n-1][1])*k*.8415) for X,Z in ring];im=Image.new('1',(780,1688));ImageDraw.Draw(im).polygon(q,fill=1);m=np.asarray(im)
      for d in (1,2):
        a=np.asarray(I[d,n]).astype(float);Y=a@[.299,.587,.114];L,c=N.label(N.binary_opening((Y<40)&(Y0>75)&m,iterations=3))
        for i,s in enumerate(N.find_objects(L)):
          z=int((L[s]==i+1).sum())
          if z>=2500:R.append((('','저녁','밤')[d],z,(s[1].start,s[1].stop,s[0].start,s[0].stop),[int(v) for v in np.median(a[s][L[s]==i+1],0)]))
      for t,z,box,col in R:print(f'{f} 칸{n:02d} {t} 까만 면 {box} 넓이 {z} 색 {col}',flush=True);bad.append(f'{f} 칸{n:02d} {t}')
      for t in {r[0] for r in R}:I[('낮','저녁','밤').index(t),n].save(f'{out}/까만_{f}_칸{n:02d}_{t}.jpg',quality=80)
    if os.environ.get('KEEP'):[I[d,n].save(f'{out}/{f}_칸{n:02d}_{("낮","저녁","밤")[d]}.jpg',quality=72) for d,n in I if d]
    print(f,'새 까만 면',len(bad)-n0,flush=True);p.close()
  b.close()
print('불합격',bad);sys.exit(bool(bad))
