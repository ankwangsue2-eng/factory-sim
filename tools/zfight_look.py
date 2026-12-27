#!/usr/bin/env python3
"""번쩍임 고침 눈 확인: python3 tools/zfight_look.py <나올 폴더> <층|벽 …> — 층마다 네 자리 사진과, 셰이더 오류·콘솔 오류를 적음. '벽' = 바깥벽 네 쪽 × (겨울 낮·맑음/비·34판 빛·저녁·밤).
층@x,y,z,돌림,높이각,크기[;…] 처럼 쓰면 그 자리들을 가까이 찍음. SKIP26=1 이면 겹침 규칙(RULE26)을 끄고 찍음(전 사진용)."""
import base64,json,os,re,sys
from playwright.sync_api import sync_playwright
from io import BytesIO
from PIL import Image
out=sys.argv[1];os.makedirs(out,exist_ok=True);H={'1F':0,'2F':6,'3F':12,'4F':17,'5F':21.5,'6F':26,'7F':30.5,'8F':34.7,'9F':38.9,'10F':43.1,'11F':47.3,'12F':51.5,'13F':55.7,'14F':59.9,'15F':64.1,'16F':68.3,'17F':72.5}
OFF=os.environ.get('SKIP26')
SHOT="""q=>{paused=true;finishInertia();armed=false;view=-2;setPose(q);if(lower){for(let i=0;i<2;i++){B5.pose(q);B5.render(b5Time)}}else{dirty=true;draw(0);draw(0)}return R.domElement.toDataURL('image/png')}"""
def off(r):x=r.fetch();r.fulfill(response=x,body=x.text().replace('gl.shaderSource=(sh,src)=>{','gl.shaderSource=(sh,src)=>{return source(sh,src);').replace('const u=scene&&o.isMesh&&!m.polygonOffset?','const u=0?'))
def save(p,n,q):Image.open(BytesIO(base64.b64decode(p.evaluate(SHOT,q).split(',')[1]))).convert('RGB').save(f'{out}/{n}.jpg',quality=90)
with sync_playwright() as w:
  for f in sys.argv[2:]:
    f,_,NEAR=f.partition('@')
    b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
    p=b.new_page(viewport={'width':390,'height':700},device_scale_factor=2,is_mobile=True,has_touch=True);p.set_default_timeout(400000);bad=[]
    p.on('pageerror',lambda e:bad.append('E '+str(e)[:200]));p.on('console',lambda m:bad.append('C '+m.text[:400]) if m.type=='error' and 'ERR_' not in m.text and 'Failed to load' not in m.text else None)
    if OFF:p.route(re.compile(r'index\.html'),off)
    p.goto('http://127.0.0.1:%s/a26/index.html'%os.environ.get('PORT','8977'),wait_until='domcontentloaded');p.evaluate('async()=>{await window.ready;paused=true}')
    if f=='벽':
      B="()=>{const L=h=>new THREE.Color(h).convertSRGBToLinear();sun.color.copy(L(0xfff5e8));sun.intensity=1.03;ambient.color.copy(L(0xdce8ff));ambient.groundColor.copy(L(0x9a99aa));ambient.intensity=.56;sun.position.set(.86,1.5,.6).setLength(264).add(sun.target.position);R.shadowMap.needsUpdate=true;SHADE26.value=0}"
      p.evaluate("()=>ANSSeason34.atMinute(875)")
      for t,js in(('맑음_그늘전','()=>{if(window.Season40)Season40.overcast.value=0;ANSSeason34.light(0);SHADE26.value=0}'),('맑음','()=>{ANSSeason34.light(0);SHADE26.value=1}'),('흐림','()=>{if(window.Season40)Season40.overcast.value=1;ANSSeason34.light(0)}'),('34판빛',B),('저녁','()=>{SHADE26.value=1;if(window.Season40)Season40.overcast.value=0;setDay(1)}'),('밤','()=>setDay(2)')):
        p.evaluate(js);p.wait_for_timeout(400);p.evaluate(js) if t=='34판빛' else None
        for n,q in(('남서',[300,30,-20,-.6,.72,120]),('북동',[300,30,-20,2.6,.72,120]),('북서',[300,30,-20,-2.3,.72,120])):save(p,f'벽_{t}_{n}',q)
        print(t,p.evaluate("()=>[sun.intensity,sun.color.getHexString(),+sun.position.y.toFixed(0),ambient.intensity,ambient.color.getHexString(),ANS_SEASON,day]"),flush=True)
    else:
      if f!='밖':p.evaluate("async k=>{await enterFloor(k);await new Promise(r=>setTimeout(r,2500));paused=true}",f)
      h=H.get(f,0)
      for i,q in enumerate([[float(v) for v in t.split(',')] for t in NEAR.split(';')] if NEAR else [[300,h,-8,.4,.9,36],[300,h,-50,.4,.9,36],[272,h,-20,-.6,.8,24],[328,h,-30,2.4,.8,24]]):save(p,f"{f}_{'가까이' if NEAR else ''}{i}",q)
    print(f,'오류',len(bad),json.dumps(bad[:4],ensure_ascii=False),flush=True);b.close()
