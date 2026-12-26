#!/usr/bin/env python3
"""매장·방을 하나씩 가까이(화면 폭 8 m) 모두 찍어 다섯 장씩 붙임 — 겹침·뜬 상품·벽 뚫음·빈 벽·끊긴 바닥 눈검사용 (광수 12/26 "전체 검토").
  python3 tools/shop_walk_look.py <나올 폴더> <층…>        --목록 = 찍지 않고 자리만 적음 · W=8(폭 m) · YAW=1 이면 반대쪽에서 봄
  look.txt 한 줄에 층 하나둘. 자리 이름은 나올 폴더의 <층>.txt (장 번호-칸 번호: 방 이름, 도면 x·y)"""
import sys,os,io,json,math
from shapely.geometry import Polygon,box
from shapely import affinity
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');L='--목록' in sys.argv;A=[a for a in sys.argv[1:] if a!='--목록'];out,FL=A[0],A[1:]
W=float(os.environ.get('W','8'));BACK=os.environ.get('YAW')=='1';PIT=.95;MID=(40,37)
def places(F):
    if F=='B1':Z=[(f'칸{i}',box(x,y,x+W*3,y+16)) for i,(x,y) in enumerate((x,y) for y in range(-12,84,16) for x in range(-8,88,int(W*3)))]
    else:
        s=open(f'{R}/lab/gpt/a26/packs/floor-{F}.js').readline();D=json.JSONDecoder().raw_decode(s[s.index('={')+1:])[0]
        Z=[(z[0]+'·'+z[1],Polygon(z[2][0]).buffer(0)) for z in D['zones'] if z[0]!='wall']
    o=[]
    for n,P in Z:
        if P.area<8:continue
        if F=='B1':u=0
        else:
            q=list(P.minimum_rotated_rectangle.exterior.coords);e=max(((q[i],q[i+1]) for i in range(2)),key=lambda t:math.dist(*t));u=math.atan2(-(e[1][0]-e[0][0]),e[1][1]-e[0][1]) # 앞쪽=(-sin,cos)
            if (P.centroid.x-MID[0])*-math.sin(u)+(P.centroid.y-MID[1])*math.cos(u)<0:u+=math.pi
        if BACK:u+=math.pi
        T=affinity.rotate(P,-u,origin=(0,0),use_radians=True);x0,y0,x1,y1=T.bounds;nx=max(1,math.ceil((x1-x0-.6)/W));ny=max(1,math.ceil((y1-y0-1)/18))
        for j in range(ny):
            for i in range(nx):
                c=box(x0+(x1-x0)*i/nx,y0+(y1-y0)*j/ny,x0+(x1-x0)*(i+1)/nx,y0+(y1-y0)*(j+1)/ny).intersection(T)
                if c.area<5:continue
                m=c.centroid;X=m.x*math.cos(u)-m.y*math.sin(u);Y=m.x*math.sin(u)+m.y*math.cos(u);o.append((n,X,Y,math.atan2(math.sin(u),math.cos(u))))
    return o
if L:
    for F in FL:
        P=places(F);print(F,len(P));[print('  ',n,round(x,1),round(y,1),round(a,2)) for n,x,y,a in P]
    sys.exit()
from PIL import Image
from playwright.sync_api import sync_playwright
os.makedirs(out,exist_ok=True);err=[];exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(400000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.goto(f'http://127.0.0.1:{port}/a26/index.html',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  for F in FL:
    p.evaluate('async k=>{await enterFloor(k)}',F);p.wait_for_timeout(2500);y=p.evaluate('()=>readPose()[1]');P=places(F);T=open(f'{out}/{F}.txt','w')
    for k in range(0,len(P),5):
      S=Image.new('RGB',(512*5,1108))
      for i,(n,X,Y,a) in enumerate(P[k:k+5]):
        p.evaluate("a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}",[260+X,y,18-Y,a,PIT,W*844/390]);p.wait_for_timeout(1500);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(400)
        S.paste(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=88))).convert('RGB').resize((512,1108),Image.LANCZOS),(512*i,0));T.write(f'{k//5+1}-{i+1} {n} x {X:.1f} y {Y:.1f} 방향 {a:.2f}\n')
      S.save(f'{out}/{F}_{k//5+1}.jpg',quality=84)
    T.close();print(F,len(P),'자리 찍음',flush=True)
  b.close()
print('화면 오류',err);sys.exit(1 if err else 0)
