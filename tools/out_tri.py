import sys,os,json
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':206,'height':457});p.set_default_timeout(250000)
  p.goto('http://127.0.0.1:8977/a26/index.html?people=1&debug'+os.environ.get('Q',''),wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(4000)
  r=p.evaluate('''()=>{const P=THREE.WebGLRenderer.prototype,I=R.info,o=R.renderBufferDirect,S={};let on=false;
   R.renderBufferDirect=function(c,s,g,m,ob,gr){const a=I.render.triangles,n=I.render.calls;o.apply(this,arguments);const d=I.render.triangles-a;let q=ob,N=[];while(q&&N.length<3){if(q.name)N.unshift(q.name);q=q.parent}const k=N.join(' > ')+' ['+(m.name||m.type)+(ob.isInstancedMesh?' ×'+ob.count:'')+']';(S[k]||=[0,0]);S[k][0]+=d;S[k][1]++};
   dirty=true;return new Promise(z=>setTimeout(()=>{const f=S;R.renderBufferDirect=o;z(Object.entries(f).map(([k,v])=>[Math.round(v[0]/1),v[1],k]).sort((a,b)=>b[0]-a[0]).slice(0,22))},2500))}''')
  for x in r:print(x)
  print(p.evaluate("()=>document.body.innerText.match(/[^\\n]*△[^\\n]*/)?.[0]"))
  b.close()
