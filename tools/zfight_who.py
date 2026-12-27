#!/usr/bin/env python3
"""비치는 점의 주인 찾기(층 안): python3 tools/zfight_who.py <나올 폴더> <층> x,y,z,돌림,높이각,크기 왼,위,오,아래(점, 780x1400 화면)
그 네모에서 규칙을 켠 것과 끈 것이 다른 점을 고르고, 물건을 하나씩 숨겨 그 점들이 바뀌는 물건 이름을 적음."""
import base64,io,json,os,re,sys
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
out,fl,q,box=sys.argv[1:5];os.makedirs(out,exist_ok=True);q=[float(v) for v in q.split(',')];X0,Y0,X1,Y1=map(int,box.split(','))
SHOT="""q=>{paused=true;finishInertia();armed=false;view=-2;setPose(q);for(let i=0;i<2;i++){B5.pose(q);B5.render(b5Time)}return R.domElement.toDataURL('image/png')}"""
def off(r):x=r.fetch();r.fulfill(response=x,body=x.text().replace('gl.shaderSource=(sh,src)=>{','gl.shaderSource=(sh,src)=>{return source(sh,src);').replace('const u=scene&&o.isMesh&&!m.polygonOffset?','const u=0?'))
def im(p):return np.asarray(Image.open(io.BytesIO(base64.b64decode(p.evaluate(SHOT,q).split(',')[1]))).convert('RGB')).astype(int)[Y0:Y1,X0:X1]
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  def page(o):
    p=b.new_page(viewport={'width':390,'height':700},device_scale_factor=2,is_mobile=True,has_touch=True);p.set_default_timeout(400000)
    if o:p.route(re.compile(r'index\.html'),off)
    p.goto('http://127.0.0.1:%s/a26/index.html'%os.environ.get('PORT','8977'),wait_until='domcontentloaded');p.evaluate('async()=>{await window.ready;paused=true}');p.evaluate("async k=>{await enterFloor(k);await new Promise(r=>setTimeout(r,2500));paused=true}",fl);return p
  p=page(1);A=im(p);p.close();p=page(0);B=im(p);m=np.abs(A-B).max(2)>40;print('다른 점',int(m.sum()),flush=True)
  # 그 순간 그린 물건을 렌더 함수에서 모으고, 이름마다 하나씩 건너뜀
  p.evaluate("()=>{const d=R.renderBufferDirect;window.W9={skip:null,seen:new Set()};R.renderBufferDirect=function(c,s,g,m,o,r){if(s){const k=o.name+'|'+(o.parent?.name||'')+'|'+m.type;W9.seen.add(k);if(k===W9.skip)return}return d.call(this,c,s,g,m,o,r)}}")
  C=im(p);print('다시 찍은 차이',int((np.abs(C-B).max(2)>8).sum()));L=[]
  for k in p.evaluate('()=>[...W9.seen]'):
    p.evaluate('k=>{W9.skip=k}',k);D=im(p);n=int((np.abs(D-B).max(2)>12)[m].sum()) if m.any() else 0
    if n:L.append((n,k,D[m].mean(0).round().tolist()))
  for t in sorted(L,reverse=True)[:12]:print(*t,flush=True)
  print('켬 색',B[m].mean(0).round().tolist(),'끔 색',A[m].mean(0).round().tolist());b.close()
