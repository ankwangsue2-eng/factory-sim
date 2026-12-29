"""넓은 단색 바닥 찾기 + 바닥 전·후 사진. 화면을 바로 위에서 찍어 0.5 m 칸마다 무늬가 있나(색 흔들림)를 재고, 무늬 없는 칸이 이어진 곳을 넓이 순으로 적음.
  python3 tools/floor_flat.py <나올 폴더> <층…>          층마다 민바닥_<층>.jpg(번호·테두리) + 민바닥_<층>.json. 가구 윗면·벽 윗면도 걸리므로 사진으로 가려 볼 것
  python3 tools/floor_flat.py <나올 폴더> 자리 <층@이름,x,z,방향,내려보는 각,넓이(,낮0·밤2)@…>   같은 자리를 PC 화면(1170×940)으로 찍음
환경: MIN=가장 작은 넓이 m²(기본 12) TOL=무늬 없음으로 보는 흔들림(기본 .9)"""
import sys,os,io,json,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as N
from playwright.sync_api import sync_playwright
out=sys.argv[1];A=sys.argv[2:];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');MIN=float(os.environ.get('MIN','12'));TOL=float(os.environ.get('TOL','.9'));err=[]
SET="a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}"
S=40   # 한 장 넓이 m
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  def page(W,H,d,f=''):
    p=b.new_page(viewport={'width':W,'height':H},device_scale_factor=d);p.set_default_timeout(600000);p.on('pageerror',lambda e:err.append((str(e)+' '+(e.stack or ''))[:500]))
    p.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' and 'ERR_' not in m.text and '404' not in m.text else None)
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html'+('?people=1' if f in ('B2','B3','B4','B5') else ''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}');return p
  def shot(p,pose,t=1800):
    p.evaluate(SET,pose);p.wait_for_timeout(t);p.evaluate('async()=>{await window.GPU46?.calm?.();dirty=true}');p.wait_for_timeout(500);return Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB')
  if A[0]=='자리':
    for a in A[1:]:
      f,*L=a.split('@');p=page(1170,940,1,f);p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(3000);print(f,'처음 자리',p.evaluate('()=>readPose()'),flush=True);y=p.evaluate('()=>readPose()[1]');day=0
      for s in L:
        n,*v=s.split(',');v=list(map(float,v));d=int(v[5]) if len(v)>5 else 0
        if d!=day:p.evaluate('d=>setDay(d)',d);p.wait_for_timeout(4000);day=d
        shot(p,[v[0],y,v[1],*v[2:5]]).save(f'{out}/{f}_{n}.jpg',quality=88);print(f,n,p.evaluate("()=>document.getElementById('status')?.textContent"),flush=True)
      p.close()
  else:
    for f in A:
      p=page(1000,1000,2,f);p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(3000);y=p.evaluate('()=>readPose()[1]')
      X0,X1,Z0,Z1=(254,374,-84,36) if f[0]=='B' else (260,340,-62,34)   # 찍는 네모(게임 m)
      nx,nz=int(np.ceil((X1-X0)/S)),int(np.ceil((Z1-Z0)/S));k=2000//S;W=Image.new('RGB',(nx*S*k,nz*S*k))
      for i in range(nx):
        for j in range(nz):W.paste(shot(p,[X0+S*(i+.5),y,Z0+S*(j+.5),0,1.5707,S],1500).resize((S*k,S*k)),(i*S*k,j*S*k))
      p.close();I=np.asarray(W).astype(np.float32);q=k//2;h,l=I.shape[0]//q,I.shape[1]//q
      B=I[:h*q,:l*q].reshape(h,q,l,q,3).transpose(0,2,1,3,4).reshape(h,l,q*q,3);m=B.mean(2);sd=B.std(2).max(2);flat=(sd<TOL)&(m.max(2)>38)
      # 이웃 칸과 색이 같을 때만 이음
      lab=np.zeros((h,l),int);n=0;R=[]
      key=np.round(m/7).astype(int);key=key[...,0]*10000+key[...,1]*100+key[...,2]
      for v in np.unique(key[flat]):
        a,c=N.label(flat&(key==v))
        for t in range(1,c+1):
          M=a==t;s=M.sum()/4
          if s>=MIN:R.append((s,M))
      R.sort(key=lambda r:-r[0]);V=W.resize((W.width//2,W.height//2),Image.LANCZOS);D=ImageDraw.Draw(V);J=[]
      for n,(s,M) in enumerate(R[:60],1):
        e=M&~N.binary_erosion(M)
        for r,c in zip(*np.nonzero(e)):D.rectangle([c*q/2,r*q/2,(c+1)*q/2-1,(r+1)*q/2-1],outline=(255,0,90))
        ys,xs=np.nonzero(M);t=np.argmin((ys-ys.mean())**2+(xs-xs.mean())**2);D.text((xs[t]*q/2,ys[t]*q/2),str(n),fill=(255,0,0),stroke_width=2,stroke_fill='white',font_size=26)
        J.append({'번호':n,'넓이':round(float(s),1),'x':round(X0+(xs[t]+.5)/2,1),'z':round(Z0+(ys[t]+.5)/2,1),'색':'#%02x%02x%02x'%tuple(int(v) for v in m[M].mean(0))})
      V.save(f'{out}/민바닥_{f}.jpg',quality=80);json.dump(J,open(f'{out}/민바닥_{f}.json','w'),ensure_ascii=False);print(f,'민바닥 칸',int(flat.sum()/4),'m²',' '.join(f"{j['번호']}:{j['넓이']}({j['x']},{j['z']}){j['색']}" for j in J[:25]),flush=True)
  b.close()
print('화면 오류',err[:5]);sys.exit(1 if err else 0)
