"""지하층 보기에서 건물 밖(걷어 낸 땅 위)에 거리 사람이 그려지는지 전·후 사진: python3 tools/b1out_shot.py [층…]
전 = body.dataset.floor 를 잠깐 지워 옛 동작(거리 사람 다 그림)으로, 후 = 그대로."""
import sys,os,json
from playwright.sync_api import sync_playwright
exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
SPOTS={'서':[256,1,0,0,1.0,34],'동':[338,1,-10,0,1.0,34],'남':[304,1,34,0,1.0,34],'전체':[300,1,-10,.4,.8,98]}
ENTER="async k=>{await enterFloor(k);Day33.seek(874);await new Promise(r=>setTimeout(r,6000));return document.body.dataset.floor}"
POSE="async p=>{try{setPose(p)}catch(e){};try{B5.pose?.(readPose())}catch(e){};try{B5.resize?.()}catch(e){};await new Promise(r=>setTimeout(r,2500))}"
COUNT="""()=>{const L=[...(Street26?.people?.living||[])],pit=p=>p.x>240.5&&p.x<376.8&&p.z>-93.9&&p.z<73
 return {floor:document.body.dataset.floor||null,living:L.length,inPit:L.filter(pit).length,spots:L.filter(pit).slice(0,40).map(p=>[+p.x.toFixed(1),+p.z.toFixed(1),p.kind])}}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':390,'height':844});p.set_default_timeout(280000)
  logs=[];p.on('console',lambda m:logs.append(m.text) if m.type=='error' else None);p.on('pageerror',lambda e:logs.append('PAGE '+str(e)))
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  for k in sys.argv[1:] or ['B1']:
    print(k,'들어감',p.evaluate(ENTER,k),flush=True)
    for name,pose in SPOTS.items():
      p.evaluate(POSE,pose)
      if k.startswith('B'):
        p.evaluate("()=>{window.__fl=document.body.dataset.floor;delete document.body.dataset.floor}");p.wait_for_timeout(1500)
        p.screenshot(path=f'out/{k}_{name}_전.jpg',type='jpeg',quality=85)
        p.evaluate("()=>{document.body.dataset.floor=window.__fl}");p.wait_for_timeout(1500)
      p.screenshot(path=f'out/{k}_{name}_후.jpg',type='jpeg',quality=85)
    print(k,json.dumps(p.evaluate(COUNT),ensure_ascii=False),flush=True)
  print('오류',logs[:8]);b.close()
