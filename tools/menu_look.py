#!/usr/bin/env python3
"""차림표 음식 그림 눈 확인: python3 tools/menu_look.py <나올 폴더> <층> … — 차림표 42 판마다 정면 사진, 읽은 그림 파일, 판·세모·재질 수를 적음. 층@x,y,z,돌림,높이각,크기 면 그 자리도 찍음. PITCH=1.1 이면 위에서 내려다봄(벽에 가린 판)."""
import base64,io,json,os,sys
from PIL import Image
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True)
SHOT="q=>{paused=true;finishInertia();armed=false;view=-2;setPose(q);if(lower){for(let i=0;i<2;i++){B5.pose(q);B5.render(b5Time)}}else{dirty=true;draw(0);draw(0)}return R.domElement.toDataURL('image/png')}"
FIND="""()=>{const L=[],V=THREE.Vector3;let n=0,mats=new Set();const root=B5.C?.scene?.parent||B5.C?.scene||B5.scene;root.traverse(o=>{if(o.name!=='차림표 42')return;n++;mats.add(o.material.uuid);o.updateWorldMatrix(true,false);const p=o.geometry.attributes.position;
 for(let i=0;i<p.count;i+=4){const q=[0,1,2,3].map(j=>new V().fromBufferAttribute(p,i+j).applyMatrix4(o.matrixWorld)),c=q[0].clone().add(q[2]).multiplyScalar(.5),N=q[1].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).normalize();L.push([c.x,c.y,c.z,Math.atan2(N.x,N.z),PITCH,Math.max(q[0].distanceTo(q[3])*1.5,q[0].distanceTo(q[1])*2.1)])}});return {mesh:n,mats:mats.size,L}}""".replace('PITCH',os.environ.get('PITCH','.35'))
with sync_playwright() as w:
  for a in sys.argv[2:]:
    f,_,near=a.partition('@');b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
    p=b.new_page(viewport={'width':390,'height':700},device_scale_factor=2,is_mobile=True,has_touch=True);p.set_default_timeout(400000);bad=[];got=[]
    p.on('pageerror',lambda e:bad.append(str(e)[:200]));p.on('console',lambda m:bad.append(m.text[:300]) if m.type=='error' and 'ERR_' not in m.text and 'Failed to load' not in m.text else None);p.on('request',lambda r:got.append(r.url.split('/')[-1]) if 'art/menu' in r.url else None)
    p.goto('http://127.0.0.1:%s/a26/index.html'%os.environ.get('PORT','8977'),wait_until='domcontentloaded');p.evaluate('async()=>{await window.ready;paused=true}');before=list(got)
    p.evaluate("async k=>{await enterFloor(k);await new Promise(r=>setTimeout(r,9000));paused=true}",f)
    r=p.evaluate(FIND);print(f,'오류',len(bad),bad[:3],'층 열기 전 읽음',before,'읽은 그림',got,'묶음',r['mesh'],'재질',r['mats'],'판',len(r['L']),'세모',2*len(r['L']),flush=True)
    Q=r['L']+[[float(v) for v in t.split(',')] for t in near.split(';') if t]
    for i,q in enumerate(Q[:24]):Image.open(io.BytesIO(base64.b64decode(p.evaluate(SHOT,q).split(',')[1]))).convert('RGB').crop((0,300,780,1100)).save(f'{out}/{f}_{i}.jpg',quality=90)
    b.close()
