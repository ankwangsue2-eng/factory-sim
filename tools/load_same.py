#!/usr/bin/env python3
"""따로 연 두 판(끔·켬)을 같은 시계로 걷게 하고 그림과 뼈대를 견줌: python3 tools/load_same.py <나올 폴더> <층|외부…>  (PORT, FLAG=ANS_SHAPE46 끌 이름, DT=.3)
느린 화면(한 장 0.3초)으로 전체 보기 8장 → 가까이(폭 26 m) 8장. 위 줄 끔·아래 줄 켬 사진과 다른 점 수를 냄."""
import sys,os,io,base64
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);E=os.environ.get;port=E('PORT','8977');FLAG=E('FLAG','ANS_SHAPE46');DT=float(E('DT','.3'))
STEP='''([dt,cap])=>{if(!window.now46){window.now46=performance.now();const D=Date.now()-now46;performance.now=()=>now46;Date.now=()=>Math.round(D+now46)}now46+=dt*1000;(lower?drawB5:draw)(dt);const L=window.People6?.live;let h=0,n=0;if(L?.batch){const l=L.control.latest;n=l.length;const u=new Uint32Array(L.batch.matrices.buffer,L.batch.matrices.byteOffset,n*288);for(let k=0;k<u.length;k++)h=(Math.imul(h,31)+u[k])|0}return [n,h,cap?R.domElement.toDataURL('image/png').split(',')[1]:null]}'''
NEAR='''h=>{const q=readPose(),l=window.People6?.live?.control?.latest?.filter(a=>a.walk>.5);if(l?.length){let b=l[0],m=-1;for(const a of l){const n=l.filter(c=>Math.hypot(c.rx-a.rx,c.ry-a.ry)<8).length;if(n>m){m=n;b=a}}q[0]=b.rx;q[2]=b.ry}finishInertia();armed=false;view=-2;q[5]=h;setPose(q);dirty=true}'''
SKIP=int(E('SKIP','1'));SHOTS=int(E('SHOTS','8'))
def run(b,f,off,extra=0):
  p=b.new_page(viewport={'width':360,'height':780},device_scale_factor=2);p.set_default_timeout(600000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
  p.add_init_script("{let s=7;Math.random=()=>{s=(s+0x6d2b79f5)|0;let n=Math.imul(s^s>>>15,1|s);n^=n+Math.imul(n^n>>>7,61|n);return((n^n>>>14)>>>0)/4294967296}}")
  if E('INIT'):p.add_init_script(E('INIT'))
  if off:p.add_init_script(f'globalThis.{FLAG}=false')
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7'+E('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.evaluate('async k=>{const r=k==="외부"||await enterFloor(k);paused=true;return !!r}',f);p.wait_for_timeout(15000)
  p.evaluate('async()=>{for(let i=0;i<160&&(window.FloorPerf37?.stats?.pending||window.Mesh45?.waiting);i++)await new Promise(r=>setTimeout(r,250))}')
  if extra:p.evaluate('n=>{for(let i=0;i<n;i++){dirty=true;(lower?drawB5:draw)(0)}}',extra)
  S=[]
  for near in (0,1):
    if near:p.evaluate(NEAR,26 if f!='외부' else 60)
    for i in range(4+SHOTS*SKIP):
      n,h,d=p.evaluate(STEP,[DT,i>=4 and (i-3)%SKIP==0]);p.wait_for_timeout(150 if SKIP==1 else 20)
      if d:S.append((n,h,Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB')))
  p.close();return S,er
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':E('CHROME_EXE')} if E('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    A,e1=run(b,f,True);B,e2=run(b,f,False)
    # 작게 보이는 사람은 두 장에 한 번씩 번갈아 다시 풂. 열리는 동안 그린 장 수가 홀짝 하나 어긋나면 같은 판이라도 자세가 달라지므로, 한 장 더 그리고 다시 견줌
    if sum(x[1]==y[1] for x,y in zip(A,B))<len(A)/2:
      B2,e3=run(b,f,False,1)
      if sum(x[1]==y[1] for x,y in zip(A,B2))>=sum(x[1]==y[1] for x,y in zip(A,B)):print(f,'한 장 어긋남 맞춤');B,e2=B2,e3
    A2,_=run(b,f,True) if E('TWICE') else (A,0)
    D=lambda P,Q:[int((np.abs(np.asarray(x[2]).astype(int)-np.asarray(y[2])).max(2)>8).sum()) for x,y in zip(P,Q)]
    print(f,'사람',[a[0] for a in A],'뼈대 같음',[int(x[1]==y[1]) for x,y in zip(A,B)],'끔끼리',[int(x[1]==y[1]) for x,y in zip(A,A2)],'다른 점 끔/켬',D(A,B),'끔/끔',D(A,A2) if E('TWICE') else '-',e1[:2],e2[:2],flush=True)
    # 가장 많이 다른 자리 여덟 곳을 크게(위 끔·아래 켬)
    for k,nm in ((1,'전체'),(SHOTS+1,'가까이')):
      d=(np.abs(np.asarray(A[k][2]).astype(int)-np.asarray(B[k][2])).max(2)>8).astype(int);c=56;H0,W0=d.shape;d=d[:H0//c*c,:W0//c*c].reshape(H0//c,c,W0//c,c).sum((1,3));M=Image.new('RGB',(8*286,2*286),'red')
      for i,q in enumerate(np.argsort(-d.ravel())[:8]):
        y,x=divmod(int(q),W0//c)
        for r,L in enumerate((A,B)):M.paste(L[k][2].crop((x*c,y*c,x*c+c,y*c+c)).resize((280,280),0),(i*286,r*286))
        print('   ',nm,'자리',x*c,y*c,'다른 점',int(d.ravel()[q]),end='')
      print();M.save(f'{out}/다른곳_{f}_{nm}.png')
    for k,nm in ((0,'전체'),(SHOTS,'가까이')):
      W,H=A[0][2].size;s=.45 if k==0 else .6;w0,h0=int(W*s),int(H*s);M=Image.new('RGB',(4*(w0+3),2*(h0+3)),'red')
      for r,L in enumerate((A,B)):
        for i in range(4):M.paste(L[k+i*(SHOTS-1)//3][2].resize((w0,h0)),(i*(w0+3),r*(h0+3)))
      M.save(f'{out}/끔켬_{f}_{nm}.jpg',quality=88)
  b.close()
