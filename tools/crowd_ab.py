#!/usr/bin/env python3
"""시간표 사람(층 안에 겹쳐 그리는 사람)의 반 점 벌 켬/끔: python3 tools/crowd_ab.py <나올 폴더> <층…>  (PORT, W H D, SPAN=폭들)
시계를 멈추고 끔→켬→끔. 세모 수, 다른 점 %, 눈에 띄게(24 넘게) 다른 점 %, 그리고 사람마다 크게 자른 그림(위 끔, 아래 켬) 24명."""
import sys,os,io,base64
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);E=os.environ.get;exe=E('CHROME_EXE');port=E('PORT','8977')
JS='''async([on,h])=>{const C=ANS_Crowd34;C.real??=C.around;C.around=on?C.real:(b,c,d)=>d();paused=true;if(window.Day33)Day33.paused=true;if(h&&Math.abs(readPose()[5]-h)>.01){const q=readPose();finishInertia();armed=false;view=-2;q[5]=h;setPose(q)}
 const b=Shared37.batch,seen=[],was=b.update;b.update=function(...a){const q=was.apply(this,a),s=b.perf34.stats;if(b.stream37==='DAY')seen.push([s.visible,Math.round(s.body),Math.round(s.costume),s.body45,(s.levels45||[]).join('/')]);return q}
 let png;for(let i=0;i<4;i++){dirty=true;drawB5(0);if(i===3)png=R.domElement.toDataURL('image/png').split(',')[1]}b.update=was
 const v=new THREE.Vector3(),cam=B5.camera||window.cam,L=(window.Day33?.picking||[]).map(a=>a.a||a);return [png,seen.at(-1),state.b5.base.triangles+state.b5.moving.triangles]}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':int(E('W','360')),'height':int(E('H','780'))},device_scale_factor=float(E('D','2.8')),is_mobile=True,has_touch=True);p.set_default_timeout(600000);p.on('pageerror',lambda e:print('오류',str(e)[:200]))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7'+E('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(9000)
    for h in [0]+[float(x) for x in E('SPAN','110,60').split(',')]:
      S=[]
      for on in (False,False,True,False):
        d,s,t=p.evaluate(JS,[on,h]);S.append((np.array(Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB')).astype(int),s,t))
      S=S[1:];A,B,C=[x[0] for x in S];noise=np.abs(A-C).max(2)>0;d=np.abs(A-B).max(2);d[noise]=0
      print(f,h or '전체','시간표 사람 [보임,몸,옷,몸벌,옷벌] 끔',S[0][1],'켬',S[1][1],'장면 세모',S[0][2],'→',S[1][2],'다른 점 %',round(100*(d>0).mean(),3),'눈에 띄게 %',round(100*(d>24).mean(),4),'늘 움직임 %',round(100*noise.mean(),3),flush=True)
      # 달라진 곳이 많은 칸부터 24칸
      z=44;hh,ww=d.shape;g=d[:hh//z*z,:ww//z*z].reshape(hh//z,z,ww//z,z).sum((1,3));top=np.argsort(-g.ravel())[:24];k=5;W=Image.new('RGB',(12*(z*k+4),2*(2*z*k+10)),'red')
      for i,q in enumerate(top):
        y,x=divmod(int(q),g.shape[1]);r,c=divmod(i,12)
        for j,I in enumerate((A,B)):W.paste(Image.fromarray(I[y*z:y*z+z,x*z:x*z+z].astype('uint8')).resize((z*k,z*k),0),(c*(z*k+4),r*(2*z*k+10)+j*z*k))
      W.save(f'{out}/사람_{f}_{int(h) or "전체"}.png');Image.fromarray(B.astype('uint8')).save(f'{out}/켬_{f}_{int(h) or "전체"}.jpg',quality=85)
    p.close()
  b.close()
