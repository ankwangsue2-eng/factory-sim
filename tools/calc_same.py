#!/usr/bin/env python3
"""계산 줄이기(ANS_CALC46)를 켜고 끈 그림이 점 하나까지 같은지: python3 tools/calc_same.py <나올 폴더> <층|외부…>   (PORT, DPR=3)
시계를 멈추고 한 창에서 끔→켬→끔(→ 화면이 멈춘 뒤의 켬)을 같은 순간으로 그려 견줌. 다른 점 수가 0이어야 함(끔끼리 다른 점도 적음)."""
import sys,os,io,base64
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
SHOT='''async([on,q,n])=>{paused=true;globalThis.ANS_CALC46=on;if(q){finishInertia();armed=false;view=-2;setPose(q)}
 for(let i=0;i<n;i++){dirty=true;if(lower){B5.pose(readPose(),true);B5.render(b5Time)}else draw(0)}
 const s=lower?null:RoadPerf36.stats;return [R.domElement.toDataURL('image/png').split(',')[1],s?[s.drive?.in,s.drive?.out,s.park?.in,s.park?.out]:R.info.render.triangles]}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[1+1:]:
    p=b.new_page(viewport={'width':412,'height':915},device_scale_factor=float(os.environ.get('DPR','3')));p.set_default_timeout(600000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]));p.on('console',lambda m:er.append(m.text[:200]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
    if f!='외부':p.evaluate('async k=>!!(await enterFloor(k))',f)
    p.wait_for_timeout(9000);q0=p.evaluate('readPose()')
    P=[('처음',None)]+([('큰길',[307,1,60,.53,.7,150]),('주차장',[350,1,-15,.9,.8,110]),('위',[306,0,3,0,1.5,263])] if f=='외부' else [('가까이',[300,q0[1],-16,.6,.9,30])])
    for n,q in P:
      S=[]
      for on,k in ((False,2),(True,1),(True,40),(False,1)):
        d,s=p.evaluate(SHOT,[on,q if on is False and not S else None,k]);S.append((np.array(Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB')).astype(int),s))
      A=S[0][0];df=[int((np.abs(x[0]-A).max(2)>0).sum()) for x in S[1:]];print(f,n,'다른 점: 켬 처음',df[0],'켬 멈춘 뒤',df[1],'끔 다시',df[2],'세모',[x[1] for x in S],'밝기',round(A.mean()),er[:3],flush=True)
      Image.fromarray(S[2][0].astype('uint8')).save(f'{out}/같나_{f}_{n}.jpg',quality=85)
    p.close()
  b.close()
