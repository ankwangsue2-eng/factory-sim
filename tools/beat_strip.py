#!/usr/bin/env python3
"""두세 박자(rest26.js: 넓게 볼 때 사람 셈·올리기를 한 장씩 돌아가며)가 걸음을 뚝뚝 끊어 보이게 하나: python3 tools/beat_strip.py <나올 폴더> <층…>  (PORT, W·H·DPR, PC=1, MUL=넓이 배수들 1,.6, N=48)
같은 씨앗·같은 시계로 박자 끔과 켬을 따로 열어 1/60초씩 N장. 장마다 실제로 카드에 올라간 관절(몸 가운데와 손·발)이 화면에서 몇 점(기기 점) 옮겨 갔는지 셈 + 잇단 여덟 장을 크게 오려 위 끔·아래 켬."""
import sys,os,io,base64,json
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);E=os.environ.get;port=E('PORT','8977');N=int(E('N','48'));MUL=[float(x) for x in E('MUL','1,.6').split(',')]
# 그린 줄은 batch.matrices 가 아니라 그릴 때의 표: 층 사람이 올라간 뒤(R.render 직전) 를 잡음
SET=r'''()=>{paused=true;const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f===tick?0:raf(f);const L=People6.live,r=R.render;window.CAT=null
 R.render=function(s,c){if(s===L.scene&&window.CAT){const b=L.batch,l=L.control.latest,m=b.matrices,o=CAT;for(let i=0;i<l.length;i++)o.set(l[i].id,Float32Array.from([0,1,11,14,17,20,5,6,8].flatMap(j=>[m[i*288+j*12+3],m[i*288+j*12+7],m[i*288+j*12+11]])))}return r.apply(this,arguments)}}'''
RUN=r'''async([on,mul,n,shots])=>{globalThis.ANS_BEAT47=on;const q=readPose();finishInertia();armed=false;view=-2;window.Q0??=q.slice();const p=Q0.slice();p[5]*=mul;setPose(p);dirty=true;paused=false
 let t=window.TT??performance.now();const one=()=>{last=t;t+=1000/60;tick(t)};for(let i=0;i<40;i++){one();await new Promise(r=>setTimeout(r,4))}
 for(let i=0,k=0;i<900&&k<12;i++){window.CAT=new Map();one();k=CAT.size&&!GPU46.busy?k+1:0;await new Promise(r=>setTimeout(r,CAT.size?2:60))}
 const F=[],P=[];for(let i=0;i<n;i++){window.CAT=new Map();one();const e=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).elements,W=el.width/2,H=el.height/2,o={};for(const [id,m] of CAT){const v=[];for(let j=0;j<m.length;j+=3)v.push(+((e[0]*m[j]+e[4]*m[j+1]+e[8]*m[j+2])*W).toFixed(3),+((e[1]*m[j]+e[5]*m[j+1]+e[9]*m[j+2])*H).toFixed(3));o[id]=v}
  F.push(o);if(i<shots)P.push(el.toDataURL('image/png').split(',')[1])}
 window.TT=t;window.CAT=null;paused=true;return [F,P,Lag47.beat.k,p[5],el.height/p[5]]}'''
with sync_playwright() as w:
  for f in sys.argv[2:]:
    R={}
    for on in (False,True):
      b=w.chromium.launch(**({'executable_path':E('CHROME_EXE')} if E('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
      c=b.new_context(viewport={'width':int(E('W','412')),'height':int(E('H','915'))},device_scale_factor=float(E('DPR','2')),**({} if E('PC') else dict(is_mobile=True,has_touch=True)));p=c.new_page();p.set_default_timeout(900000)
      p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&carfine=1&at=780&seed=7',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
      p.evaluate('async k=>{for(let i=0;i<8;i++)try{await enterFloor(k);return}catch(e){if(i>6)throw e;await new Promise(r=>setTimeout(r,2500))}}',f);p.wait_for_timeout(12000);p.evaluate(SET)
      for m in MUL:R[m,on]=p.evaluate(RUN,[on,m,N,8])
      b.close()
    for m in MUL:
      row=[]
      for on in (False,True):
        F,P,k,h,px=R[m,on];body=[];limb=[]
        for a,z in zip(F,F[1:]):
          for i in z:
            if i in a:
              d=np.abs(np.array(z[i])-np.array(a[i])).reshape(-1,2);l=np.hypot(d[:,0],d[:,1]);body.append(l[0]);limb.append(l[1:].max())
        mv=[x for x in body if x>.02] or [0];lm=[x for x in limb if x>.02] or [0];q=lambda a,p:round(float(np.percentile(a,p)),2)
        print(f'{f} 폭 {h:.0f} m(1 m = {px:.1f} 점) {"켬" if on else "끔"} 박자 {k}: 한 장에 몸 {q(mv,50)}·늦은5% {q(mv,95)}·가장 {max(mv):.2f} 점 / 손발 {q(lm,50)}·{q(lm,95)}·{max(lm):.2f} 점 · 사람 {len(F[-1])}',flush=True)
        ims=[np.array(Image.open(io.BytesIO(base64.b64decode(x))).convert('RGB')) for x in P];row.append(ims)
      # 끔 여덟 장에서 가장 많이 움직인 칸
      A=row[0];d=np.abs(A[7].astype(int)-A[0]).max(2);H,W=d.shape;k=48;g=np.add.reduceat(np.add.reduceat((d>40).astype(int),np.arange(0,H,k),0),np.arange(0,W,k),1);y,x=divmod(int(g.argmax()),g.shape[1]);y=min(y*k,H-72);x=min(x*k,W-72)
      Image.fromarray(np.vstack([np.hstack([i[y:y+72,x:x+72] for i in r]) for r in row])).resize((8*288,2*288),0).save(f'{out}/걸음_{f}_{int(m*100)}.png')
