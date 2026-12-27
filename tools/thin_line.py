#!/usr/bin/env python3
"""주차장·큰길 흰 줄 깜박임(ThinLine46) 켜고 끄고 돌려 보기: python3 tools/thin_line.py <나올 폴더> [배율 1|3]
같은 화면을 0.3도씩 5장 돌려 찍어 둘레(±3점)에 없던 색이 두 번 넘게 튄 점을 셈. 땅 줄 근처만이 아니라 화면 전체. 첫 줄 = 끔, 둘째 줄 = 켬 사진. 끝에 가까이(30·60 m) 켬/끔 다른 점 %."""
import sys,os,json,base64,numpy as np,cv2
from playwright.sync_api import sync_playwright
out=sys.argv[1];dsf=float(sys.argv[2]) if len(sys.argv)>2 else 1;os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');PORT=os.environ.get('PORT','8977');K=5;STEP=.3*np.pi/180;r=int(3*dsf)
SHOT="""async([q,on])=>{paused=true;finishInertia();armed=false;view=-2;ThinLine46.on.value=on;setPose(q);for(let i=0;i<2;i++){dirty=true;draw(0)}
 const c=R.domElement;return await new Promise(r=>c.toBlob(b=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)},'image/png'))}"""
el=np.ones((2*r+1,2*r+1),np.uint8)
ONLY=os.environ.get('ONLY')
P=[(290,20,0,i*np.pi/4,.4,170) for i in range(8)]+[(262,20,50,.3,.75,50),(350,1,0,1.57,.4,120),(330,1,40,.8,.9,250),(300,1,95,.3,.35,150)]
if ONLY:P=[P[int(k)] for k in ONLY.split(',')]
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':390,'height':780},device_scale_factor=dsf,has_touch=True,is_mobile=True);p.set_default_timeout(600000);err=[]
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:400]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
  p.goto(f'http://127.0.0.1:{PORT}/a26/index.html',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(3000)
  print('줄 자료',p.evaluate("()=>['yard.paint','road/paint'].map(n=>{const o=S.getObjectByName(n);return [n,o.geometry.attributes.position.count,o.userData.thin46]})"),'화면',p.evaluate('()=>[R.domElement.width,R.domElement.height,R.getPixelRatio()]'),flush=True)
  shot=lambda q,on:cv2.imdecode(np.frombuffer(base64.b64decode(p.evaluate(SHOT,[[float(v) for v in q],on])),np.uint8),1)
  T=[0,0]
  for k,q in enumerate(P):
    im=[];L=[]
    for on in (0,1):
      F=[shot((*q[:3],q[3]+i*STEP,*q[4:]),on) for i in range(K)];n=np.zeros(F[0].shape[:2],np.uint8)
      for a,c in zip(F,F[1:]):
        d=np.maximum(cv2.subtract(c,cv2.dilate(a,el)),cv2.subtract(cv2.erode(a,el),c)).max(2);n+=(d>22).astype(np.uint8)
      h=int((n>=2).sum());L.append(h);T[on]+=h;im.append(F[2]);v=F[2].copy();v[cv2.dilate((n>=2).astype(np.uint8),np.ones((5,5),np.uint8))>0]=(0,0,255);im.append(v)
    cv2.imwrite(f'{out}/{k:02d}.png',np.vstack([np.hstack(im[:2]),np.hstack(im[2:])]))
    print(k,[round(float(v),2) for v in q],'튄 점 끔',L[0],'켬',L[1],'밝기 평균 끔/켬',round(float(im[0].mean()),3),round(float(im[2].mean()),3),flush=True)
  print('모두 끔',T[0],'켬',T[1],flush=True)
  for h in (12,30,60):
    a,c=(shot((355,.3,-10,.6,.8,h),on) for on in (0,1));d=cv2.absdiff(a,c).max(2);cv2.imwrite(f'{out}/가까이{h}.png',np.hstack([a,c]));print('가까이',h,'다른 점 %',round(100*float((d>24).mean()),3),'가장 큰 차이',int(d.max()),flush=True)
  print('오류·경고',len(err),err[:5],flush=True);b.close()
