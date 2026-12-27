# 화면의 그 점을 '진짜 그린' 물건 찾기(쏘기로 안 잡히는 것까지: 하나씩 빼고 그려 색이 바뀌나 봄): python3 tools/pixel_who.py '{"2F":[[291.76,1.8,5.16]]}' [폭=46]
import sys,os,json
from playwright.sync_api import sync_playwright
JS='''async([P,w])=>{finishInertia();armed=false;view=-2;paused=true;const out=[];
const own=R.renderBufferDirect;let skip=null,seen=null,eye=null;R.renderBufferDirect=function(c,s,g,m,o,r){if(o.isMesh&&Math.abs((c.right||0)-(c.left||0))>5)eye=c;if(seen)seen.add(o);if(o===skip)return;return own.call(this,c,s,g,m,o,r)};
const paint=()=>{B5.pose(readPose());B5.resize();dirty=true;drawB5(9.91)};const gl=R.getContext(),px=new Uint8Array(4*9);
const read=q=>{const v=new THREE.Vector3(...q).project(eye),x=Math.round((v.x+1)/2*gl.drawingBufferWidth),y=Math.round((v.y+1)/2*gl.drawingBufferHeight);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(x-1,y-1,3,3,gl.RGBA,gl.UNSIGNED_BYTE,px);return Array.from(px)};
for(const q of P){setPose([q[0],readPose()[1],q[2],0,1.0,w]);seen=new Set;paint();const L=[...seen];seen=null;const a=read(q),r=[JSON.stringify(q)+' 색 '+a.slice(16,19)+' 물건 '+L.length];
for(const o of L){skip=o;paint();const b=read(q);let d=0;for(let i=0;i<36;i++)d=Math.max(d,Math.abs(a[i]-b[i]));if(d>6){let k=[];for(let p=o;p;p=p.parent)k.push(p.name||p.type);r.push(d+' → '+b.slice(16,19)+' | '+k.join(' < ')+' | '+[].concat(o.material)[0].type+' | '+Object.keys(o.geometry.attributes)+' | '+(o.geometry.attributes.position?.count||'')+' | '+JSON.stringify(o.userData).slice(0,200))}}
skip=null;paint();out.push(r)}R.renderBufferDirect=own;paint();return out}'''
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ['CHROME_EXE'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1);p.set_default_timeout(500000)
  p.goto('http://127.0.0.1:'+os.environ.get('PT','8977')+'/a26/index.html'+os.environ.get('Q',''),wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
  for f,P in json.loads(sys.argv[1]).items():
    p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(int(os.environ.get('WAIT','4000')));p.evaluate('q=>{finishInertia();armed=false;view=-2;setPose([q[0],readPose()[1],q[2],0,1.0,46]);dirty=true}',P[0]);p.wait_for_timeout(2500);os.makedirs('out',exist_ok=True);p.screenshot(path=f'out/{f}_전.jpg',type='jpeg')
    for r in p.evaluate(JS,[P,float(sys.argv[2]) if len(sys.argv)>2 else 46]):print(f,*r,sep='\n   ',flush=True)
    p.screenshot(path=f'out/{f}_뒤.jpg',type='jpeg')
  b.close()
