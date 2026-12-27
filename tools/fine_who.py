#!/usr/bin/env python3
"""반 점 규칙(Mesh45)이 고른 물건 가운데 어느 것이 그림을 바꾸는지: python3 tools/fine_who.py <나올 폴더> <층:각도…>  (각도 = 전체·넓게·보통, 사람 숨김·시계 멈춤, DPR=2)
온 모양 그림과 견주어 이름 하나씩만 줄였을 때 뭉쳐 달라진 곳의 수·점 수·큰 것 자리, 그리고 그 자리 그림(왼쪽 온 모양, 오른쪽 줄인 것)"""
import sys,os,io,re,json
import numpy as np
from scipy import ndimage as nd
from playwright.sync_api import sync_playwright
from PIL import Image
sys.path.insert(0,os.path.dirname(__file__));src=open(os.path.join(os.path.dirname(__file__),'fine_look.py'),encoding='utf8').read()
LV={'B1':0,**{f'{i+1}F':h for i,h in enumerate([0,6,12,17,21.5,26,30.5,34.7,38.9,43.1,47.3,51.5,55.7,59.9,64.1,68.3,72.5])}}
V={'전체':(0,None),'넓게':(.5,70),'보통':(.6,34)};SHOT=re.search(r"SHOT='''(.*?)'''",src,re.S)[1].replace('Fine45.on=on;','Fine45.on=on;')
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');res={}
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--hide-scrollbars'])
  for fv in sys.argv[2:]:
    f,n=fv.split(':');a,h=V[n]
    p=b.new_page(viewport={'width':390,'height':760},device_scale_factor=2);p.set_default_timeout(400000)
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    p.evaluate('()=>{if(window.Day33)Day33.paused=true}');p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(6000);p.evaluate('()=>{const L=window.People6?.live;if(L?.control)L.control.hide=true}')
    q=None if h is None else [300,LV[f]+1,-16 if h>20 else -45,a,.95,h]
    def shot(js):
      p.evaluate(js);i=p.evaluate(SHOT,[True,q]);return np.array(Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB')).astype(float),i['tri']
    p.evaluate('()=>{window.names45=new Set();Mesh45.skip={test(n){names45.add(n);return false}}}');shot('()=>0')
    names=p.evaluate('()=>{const L=[],m=(sc)=>0;return [...names45]}')
    # 실제로 바뀌는 이름만: 한 장 그리는 동안 stats.list 를 모음
    p.evaluate('()=>{window.got45={};const st=Mesh45.stats;let L=st.list;Object.defineProperty(st,"list",{get:()=>L,set(v){L=new Proxy(v,{set(o,k,x){o[k]=x;got45[k]=x;return true}})},configurable:true})}');shot('()=>0')
    got={k:v for k,v in p.evaluate('()=>JSON.parse(JSON.stringify(got45))').items() if v[1]<v[0]}
    base,t0=shot('()=>{Mesh45.skip=/^/}');again,_=shot('()=>{Mesh45.skip=/^/}');still=(np.abs(base-again)>0).any(2)
    def show(k,im,t):   # 3×3 평균 빛깔이 18 넘게 달라진 이웃 점이 6개 넘게 이어진 곳(tools/fine_blobs.py 와 같은 기준)
      d=np.abs(nd.uniform_filter(im,(3,3,0))-nd.uniform_filter(base,(3,3,0))).max(2);d[still]=0;l,c=nd.label(d>18,np.ones((3,3)));z=np.bincount(l.ravel())[1:] if c else np.zeros(0,int);top=[i for i in np.argsort(-z)[:6] if z[i]>=6]
      at=[[int(z[i])]+[int(v.mean()) for v in np.where(l==i+1)][::-1] for i in top]
      r=dict(뭉친곳=int((z>=6).sum()),점=int(z[z>=6].sum()) if c else 0,큰것_점_x_y=at,세모=[round(x) for x in got.get(k,[0,0])]);res[fv+' '+k]=r;print('  ',k,r,flush=True)
      if at:
        W=Image.new('RGB',(len(at)*488,240),'red')
        for i,(_,x,y) in enumerate(at):
          x0=min(max(0,x-30),base.shape[1]-60);y0=min(max(0,y-30),base.shape[0]-60)
          for j,A in enumerate((base,im)):W.paste(Image.fromarray(A[y0:y0+60,x0:x0+60].astype('uint8')).resize((240,240),0),(i*488+j*240,0))
        W.save(f"{out}/누가_{fv.replace(':','')}_{re.sub(r'[^0-9A-Za-z가-힣]+','_',k)[:40]}.png")
    print(fv,'온 모양 세모',t0,'늘 움직임',int(still.sum()),flush=True);im,t=shot('()=>{Mesh45.skip=null}');show('(모두)',im,t)
    for k in sorted(got,key=lambda k:got[k][1]-got[k][0]):
      im,t=shot('()=>{const k=%s;Mesh45.skip={test:n=>n!==k}}'%json.dumps(k));show(k,im,t)
    p.close()
  b.close()
json.dump(res,open(f"{out}/누가_{'_'.join(sys.argv[2:]).replace(':','')}.json",'w'),ensure_ascii=False,indent=1)
