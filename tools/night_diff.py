"""낮과 밤에 보이는 물건이 다른가: python3 tools/night_diff.py <층> x,z[,x,z…]   그 바닥 점 위를 지나는 눈길에 걸리는 것도 낮·밤·다시 낮에 적음"""
import sys,os
from playwright.sync_api import sync_playwright
f,p0=sys.argv[1],[float(v) for v in sys.argv[2].split(',')];exe=os.environ.get('CHROME_EXE')
JS='''q=>{const seen=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true},r=new THREE.Raycaster(),L=[],all={};S.updateMatrixWorld(true);cam.updateMatrixWorld(true)
 const roots=[S,D,window.B5?.C?.scene,window.B5?.C?.unit21?.scene,window.B5?.world].filter(Boolean),mesh=new Set();for(const g of roots)g.traverse(o=>{if(o.isMesh)mesh.add(o)})
 let n=0;for(const o of mesh){const v=seen(o)&&o.layers.mask&1;all[(o.name||'?')+'#'+o.parent?.name+'#'+(n++)]=v?[o.geometry?.drawRange?.start,Math.min(o.geometry?.drawRange?.count??0,1e9),o.material?.opacity,o.material?.clippingPlanes?.map(p=>[p.normal.toArray(),p.constant]).join(';')].join():''}
 for(let i=0;i<q.length;i+=2){const d=new THREE.Vector3();cam.getWorldDirection(d);const o=new THREE.Vector3(q[i],readPose()[1],q[i+1]).addScaledVector(d,-300);r.set(o,d);r.far=310;r.layers.enableAll();const H=[];for(const m of mesh)if(seen(m))try{for(const h of r.intersectObject(m,false))H.push([+h.distance.toFixed(2),m.name||'?',m.parent?.name||'',h.point.toArray().map(v=>+v.toFixed(2)).join(' '),h.faceIndex])}catch(e){}
  H.sort((a,b)=>b[0]-a[0]);L.push([q[i],q[i+1],H.slice(0,14)])}
 return {all,L}}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':760,'height':600});p.set_default_timeout(400000)
  p.goto('http://127.0.0.1:8977/a26/index.html',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(8000);y=p.evaluate('()=>readPose()[1]');R=[]
  for k,d in enumerate((0,2,0)):
    p.evaluate('d=>setDay(d)',d);p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[p0[0],y,p0[1],.45,.62,14]);p.wait_for_timeout(9000)
    os.makedirs('out',exist_ok=True);p.screenshot(path=f'out/{f}_{k}_{"낮밤"[d>0]}.jpg',type='jpeg',quality=85);R.append(p.evaluate(JS,p0));print('==','낮밤'[d>0]);[print(a,b,*h,sep='\n   ') for a,b,h in R[-1]['L']]
  a,c=R[0]['all'],R[1]['all'];print('== 낮→밤 달라진 것')
  for k in sorted(set(a)|set(c)):
    if a.get(k)!=c.get(k):print('  ',k,'|',a.get(k),'→',c.get(k))
  b.close()
