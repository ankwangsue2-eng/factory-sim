"""화면에서 층마다 실제 문을 뽑음: python3 tools/people_live_doors.py <포트(lab/gpt 를 여는 서버)> <나올 json> [2F,3F,…]"""
import sys,json,os
from playwright.sync_api import sync_playwright
port,out=sys.argv[1:3];F=(sys.argv[3] if len(sys.argv)>3 else '2F,3F,4F,5F,6F,7F').split(',');R={}
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE','/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':360,'height':360});p.set_default_timeout(300000)
  p.goto(f'http://127.0.0.1:{port}/a26/index.html',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
  for f in F:
    p.evaluate("async f=>{await enterFloor(f)}",f);p.wait_for_timeout(1500)
    R[f]=p.evaluate('''f=>{const n=parseInt(f),C=B5.C,d=q=>({id:q.id,x:+q.x.toFixed(3),y:+q.y.toFixed(3),h:q.h,w:q.w,kind:q.kind,role:q.role,portal:!!q.portal195,a:q.leaves?.[0]?.parts?.[0]?.m?.rotation?+q.leaves[0].parts[0].m.rotation.y.toFixed(4):null});return {h:sectionFloors12[n-1].h,doors:C.doors.map(d),wc:(C.autoWC193||[]).map(d),cards:[...(C['unit'+n]?.leaves?.values?.()||[])].filter(r=>!r.slider).map(r=>({id:r.id,x:r.X,y:r.Y,a:r.angle,w:r.width,leaf:r.objects.map(o=>[+o.px.toFixed(4),+o.pz.toFixed(4),+o.turn.toFixed(4)])}))}}''',f);print(f,len(R[f]['doors']),flush=True)
  b.close()
json.dump(R,open(out,'w'),ensure_ascii=False)
