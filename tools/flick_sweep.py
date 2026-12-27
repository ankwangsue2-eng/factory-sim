#!/usr/bin/env python3
"""번쩍임 돌려 보기(광수 12/27 "각도에 따라 번쩍번쩍, 전부 다 찾아"): python3 tools/flick_sweep.py <나올 폴더> <층|밖 …>
층마다 여러 자리에서 화면을 0.3도씩 5장 돌려 찍고, 가까운 둘레(±3점)에도 없던 색이 거듭 튀는 자리를 번쩍임으로 셈. 사람·차는 멈춤.
멈춘 사진으로는 안 보이는 깊이 싸움을 잡는 검사. 나오는 것: <층>_번쩍.jpg(자리 표시), <층>_번쩍.json(자리·점수)."""
import sys,os,io,json,re,time
import numpy as np,cv2
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');PORT=os.environ.get('PORT','8977');K=5;DEG=float(os.environ.get('DEG','.3'));STEP=DEG*np.pi/180;TINY=DEG<.05 # DEG=.003 처럼 아주 조금(백분의 일 점) 돌리면 가장자리는 그대로고 깊이 싸움만 뒤바뀜 = 진짜 번쩍임만 셈
SHOT="""async q=>{paused=true;finishInertia();armed=false;view=-2;setPose(q);
 if(typeof lower!=='undefined'&&lower){for(let i=0;i<2;i++){B5.pose(q);B5.render(b5Time)}}else{dirty=true;draw(0)}
 const c=R.domElement;return await new Promise(r=>c.toBlob(async b=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)},'image/jpeg',.93))}"""
import base64
el=np.ones((7,7),np.uint8);bad=0
OFF=os.environ.get('SKIP26') # 1 이면 겹침 규칙을 끄고 돌림(규칙 때문에 튀는 자리인지 가림)
def page(r):
  x=r.fetch();t=x.text().replace('onUpload(t){return this.onUploadCallback=t,this}','onUpload(t){return this}')
  if OFF:t=t.replace('gl.shaderSource=(sh,src)=>{','gl.shaderSource=(sh,src)=>{return source(sh,src);').replace('const u=scene&&o.isMesh&&!m.polygonOffset?','const u=0?')
  r.fulfill(response=x,body=t)
# 튀는 자리 가운데에 있는 물건 이름(앞에서 둘)
WHO="""([q,L])=>{if(typeof S==='undefined'||typeof cam==='undefined')return [];const T=THREE,r=new T.Raycaster(),W=innerWidth,H=innerHeight;if(lower)B5.pose(q);cam.updateMatrixWorld();const roots=[S,lower&&(B5.C?.scene?.parent||B5.C?.scene)].filter(Boolean),vis=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
 return L.map(([x,y])=>{try{r.setFromCamera(new T.Vector2(x/W*2-1,1-y/H*2),cam);const h=r.intersectObjects(roots,true).filter(h=>h.object.isMesh&&vis(h.object)).sort((a,b)=>a.distance-b.distance);return h.slice(0,2).map(v=>v.object.name+' '+((v.distance-h[0].distance)*1e3).toFixed(1)+'mm '+v.point.toArray().map(e=>e.toFixed(1)).join())}catch(e){return [String(e).slice(0,60)]}})}"""
def sweep(p,q):
  F=[]
  for k in range(K):
    a=list(q);a[3]+=k*STEP;F.append(cv2.imdecode(np.frombuffer(base64.b64decode(p.evaluate(SHOT,a)),np.uint8),1))
  n=np.zeros(F[0].shape[:2],np.uint8)
  for a,b in zip(F,F[1:]):
    hi,lo=(a,a) if TINY else (cv2.dilate(a,el),cv2.erode(a,el));d=np.maximum(cv2.subtract(b,hi),cv2.subtract(lo,b)).max(2)
    n+=(d>22).astype(np.uint8)
  m=((n>=2)*255).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8));c,_,S,_=cv2.connectedComponentsWithStats(m)
  B=[]
  for i in range(1,c):
    x,y,w,h,area=map(int,S[i]);hit=int((n[y:y+h,x:x+w]>=2).sum())
    if hit>=14:B.append([x,y,w,h,hit])
  return F[K//2],sorted(B,key=lambda b:-b[4])[:12]
with sync_playwright() as w:
  for fl in sys.argv[2:]:
    b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
    p=b.new_page(viewport={'width':390,'height':780},device_scale_factor=1,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
    p.route(re.compile(r'index\.html'),page)
    p.goto(f'http://127.0.0.1:{PORT}/a26/index.html{os.environ.get("Q","")}',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
    if fl=='밖':P=[(290,20,0,i*np.pi/4,.4,170) for i in range(8)]+[(290+x,20,z,.3,.75,50) for x in(-28,0,28) for z in(-30,10,50)]
    else:
      p.evaluate('async k=>{await enterFloor(k)}',fl);p.wait_for_timeout(5000);y=p.evaluate('()=>readPose()[1]')
      X=(272,291,310,328);Z=(-54,-26,4,32)
      P=[(x,y,z,.35 if (i+j)%2 else 2.4,.8,34) for i,x in enumerate(X) for j,z in enumerate(Z)]
    R=[];T=[];t=time.time()
    for k,q in enumerate(P):
      try:im,B=sweep(p,q)
      except Exception as e:print(fl,k,str(e)[:160],flush=True);continue
      if B:
        for x,y0,w0,h0,n in B:cv2.rectangle(im,(x-8,y0-8),(x+w0+8,y0+h0+8),(0,0,255),3)
        cv2.putText(im,str(k),(20,60),0,2,(0,0,255),4);T.append((sum(z[4] for z in B),cv2.resize(im,(im.shape[1]//2,im.shape[0]//2))))
      who=p.evaluate(WHO,[list(q),[[b[0]+b[2]/2,b[1]+b[3]/2] for b in B]]) if B and os.environ.get('WHO') else []
      R.append({'칸':k,'자세':[round(float(v),3) for v in q],'번쩍':B,'물건':who})
    N=sum(len(r['번쩍']) for r in R);bad+=N
    json.dump(R,open(f'{out}/{fl}_번쩍.json','w'),ensure_ascii=False)
    if T:
      T=[i for _,i in sorted(T,key=lambda t:-t[0])[:12]];w0=max(i.shape[1] for i in T);h0=max(i.shape[0] for i in T);n=min(4,len(T));S=np.zeros((h0*((len(T)+n-1)//n),w0*n,3),np.uint8)
      for i,im in enumerate(T):S[h0*(i//n):h0*(i//n)+im.shape[0],w0*(i%n):w0*(i%n)+im.shape[1]]=im
      cv2.imwrite(f'{out}/{fl}_번쩍.jpg',S,[1,82])
    print(fl,'자리',len(R),'번쩍',N,round(time.time()-t),'초',flush=True);b.close()
sys.exit(1 if bad and os.environ.get('CI_FAIL') else 0)
