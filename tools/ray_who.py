# 그 자리를 그리는 물건 찾기(위에서 아래로, 여섯 수면 [x,y,z,방향], 세 수면 그 점을 화면 보는 쪽에서 쏨 = 무엇이 앞을 가리나): python3 tools/ray_who.py '{"B1":[[336.7,-28]]}' ['()=>더 볼 값']
import sys,json
from playwright.sync_api import sync_playwright
JS='''(P)=>{const out=[];const ray=new THREE.Raycaster();const roots=new Set;const own=R.renderBufferDirect;const ms=new Set;let eye=null;R.renderBufferDirect=function(c,s,g,m,o,r){if(o.isMesh&&!R.getRenderTarget())eye=c;if(o.isMesh&&o.visible)ms.add(o);return own.call(this,c,s,g,m,o,r)};
B5.pose(readPose());B5.resize();dirty=true;B5.render(b5Time);R.renderBufferDirect=own;const L=[...ms].filter(o=>!o.geometry.isInstancedBufferGeometry&&!o.isSkinnedMesh);
for(const q0 of P){const [x,z]=q0;if(q0.length===6)ray.set(new THREE.Vector3(...q0.slice(0,3)),new THREE.Vector3(...q0.slice(3)).normalize());else if(q0.length===3){const v=eye.getWorldDirection(new THREE.Vector3);ray.set(new THREE.Vector3(...q0).addScaledVector(v,-40),v)}else ray.set(new THREE.Vector3(x,60,z),new THREE.Vector3(0,-1,0));const h=[];for(const o of L){try{const n=o.geometry;const c=[];o.raycast(ray,c);for(const q of c)h.push(q)}catch(e){}}h.sort((a,b)=>a.distance-b.distance);
out.push([JSON.stringify(q0),'',...h.slice(0,7).map(q=>{const o=q.object,m=[].concat(o.material)[0],g=o.geometry,col=g.attributes.color;let c='';if(col&&q.face)c=[col.getX(q.face.a),col.getY(q.face.a),col.getZ(q.face.a)].map(v=>+v.toFixed(3)).join();let ic='';if(o.instanceColor&&q.instanceId!=null){const k=new THREE.Color;o.getColorAt(q.instanceId,k);ic=k.getHexString()}return [q.point.toArray().map(v=>+v.toFixed(3)).join(),(o.parent?.parent?.name||'')+'>'+(o.parent?.name||'')+'>'+o.name+'#'+g.type+(o.userData?Object.keys(o.userData).join('/'):''),m.type,m.color?.getHexString?.(),c,ic,q.instanceId??'',q.uv?[+q.uv.x.toFixed(3),+q.uv.y.toFixed(3)].join():'',m.map?m.map.image?.width+'x'+m.map.image?.height:''].join(' | ')})])}return out}'''
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=__import__('os').environ['CHROME_EXE'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1);p.set_default_timeout(280000)
  p.goto('http://127.0.0.1:'+__import__('os').environ.get('PT','8977')+'/a26/index.html',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
  spec=json.loads(sys.argv[1])
  for f,P in spec.items():
    p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(2500)
    for r in p.evaluate(JS,P):print(f,r[0],r[1]);[print('    ',x) for x in r[2:]]
    if len(sys.argv)>2:print(json.dumps(p.evaluate(sys.argv[2]),ensure_ascii=False)[:6000])
    sys.stdout.flush()
  b.close()
