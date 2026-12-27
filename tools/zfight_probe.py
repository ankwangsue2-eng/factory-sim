#!/usr/bin/env python3
"""겹침 규칙(RULE26) 때문에 비치는 점의 주인 찾기: python3 tools/zfight_probe.py <나올 폴더> x,y,z,돌림,높이각,크기 … (바깥 화면)
규칙을 켠 사진과 끈 사진이 다른 점마다 눈길을 쏴 앞에서부터 6 mm 안에 있는 면의 이름·칠·깊이를 적음."""
import base64,collections,io,json,os,re,sys
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True)
SHOT="q=>{paused=true;finishInertia();armed=false;view=-2;setPose(q);dirty=true;draw(0);draw(0);return R.domElement.toDataURL('image/png')}"
RAY="""L=>{const T=THREE,r=new T.Raycaster(),W=R.domElement.width,H=R.domElement.height;cam.updateMatrixWorld();return L.map(([x,y])=>{r.setFromCamera(new T.Vector2((x+.5)/W*2-1,1-(y+.5)/H*2),cam);
 const vis=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true},h=r.intersectObjects([S],true).filter(h=>vis(h.object)&&h.object.isMesh);if(!h.length)return [];const d=h[0].distance
 return h.filter(v=>v.distance<d+.006).slice(0,8).map(v=>{const o=v.object,c=o.geometry.attributes.color,k=c&&v.face?[c.getX(v.face.a),c.getY(v.face.a),c.getZ(v.face.a)].map(e=>+e.toFixed(3)):null;return [o.name,+((v.distance-d)*1e3).toFixed(2),RULE26.rank(o.name||''),k,v.face?v.face.normal.toArray().map(e=>+e.toFixed(2)):0,v.point.toArray().map(e=>+e.toFixed(3))]})})}"""
def page(b,off):
  p=b.new_page(viewport={'width':390,'height':700},device_scale_factor=2,is_mobile=True,has_touch=True);p.set_default_timeout(400000)
  def f(r):
    x=r.fetch();t=x.text().replace('onUpload(t){return this.onUploadCallback=t,this}','onUpload(t){return this}')
    if off:t=t.replace('gl.shaderSource=(sh,src)=>{','gl.shaderSource=(sh,src)=>{return source(sh,src);').replace('const u=scene&&o.isMesh&&!m.polygonOffset?','const u=0?')
    r.fulfill(response=x,body=t)
  p.route(re.compile(r'index\.html'),f);p.goto('http://127.0.0.1:%s/a26/index.html'%os.environ.get('PORT','8977'),wait_until='domcontentloaded');p.evaluate('async()=>{await window.ready;paused=true}');return p
def im(p,q):return Image.open(io.BytesIO(base64.b64decode(p.evaluate(SHOT,q).split(',')[1]))).convert('RGB')
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  Q=[[float(v) for v in a.split(',')] for a in sys.argv[2:]];p=page(b,True);A=[np.asarray(im(p,q)).astype(int) for q in Q];p.close();p=page(b,False)
  for i,q in enumerate(Q):
    I=im(p,q);I.save(f'{out}/{i}.png');d=np.abs(np.asarray(I).astype(int)-A[i]).max(2)>40;Y,X=np.nonzero(d);n=len(X);s=np.linspace(0,n-1,min(n,30)).astype(int) if n else []
    print('자리',i,'다른 점',n,flush=True);G=collections.Counter()
    for (x,y),h in zip([(int(X[k]),int(Y[k])) for k in s],p.evaluate(RAY,[[int(X[k]),int(Y[k])] for k in s])):
      G[' / '.join(f'{v[0]} 차례{v[2]} 칠{v[3]} {v[1]}mm 면{v[4]}' for v in h)]+=1
      if len(G)<4:print('  ',x,y,json.dumps(h,ensure_ascii=False)[:700])
    for k,c in G.most_common(8):print('  ×',c,k[:600],flush=True)
  b.close()
