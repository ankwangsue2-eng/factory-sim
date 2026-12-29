#!/usr/bin/env python3
"""구경하는 동안 그래픽에서 되읽는 일이 0번인지: python3 tools/readback_check.py [층 …] (기본 OUT 1F 2F 3F 4F 7F B1 12F)  (12/29)
구경 중 되읽기(getImageData·영상/캔버스 createImageBitmap·readPixels·finish·copyTex·toDataURL …)는 그래픽이 밀린 일을 다 끝낼 때까지 기다리게 해 그림을 끊음.
낮(780)·저녁(1120) 두 때에 층마다 멀리·가까이·돌려 보며 20초(영상이 두 번쯤 바뀜) 셈. 층을 여는 동안의 것은 세기만 하고 합격에는 안 넣음."""
import os,sys
from playwright.sync_api import sync_playwright
exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');floors=sys.argv[1:] or ['OUT','1F','2F','3F','4F','7F','B1','12F']
HOOK=r'''(()=>{window.RB={};Error.stackTraceLimit=12;const add=n=>{const k=n+' '+new Error().stack.split('\n').slice(3,6).map(l=>l.trim().replace(/^at /,'').replace(/http\S*a26\//,'').replace(/\?[^:)]*/,'')).join(' < ');RB[k]=(RB[k]||0)+1}
const on=(P,n,name=()=>n)=>{const o=P?.[n];if(o)P[n]=function(...a){const m=name(a);if(m)add(m);return o.apply(this,a)}}
for(const C of [window.CanvasRenderingContext2D,window.OffscreenCanvasRenderingContext2D])on(C?.prototype,'getImageData',a=>'getImageData '+a[2]+'x'+a[3])
on(window,'createImageBitmap',([s])=>s instanceof Blob||s instanceof ImageData||s instanceof HTMLImageElement?'':'createImageBitmap '+s?.constructor?.name)/* 파일 풀기는 되읽기가 아님 */
for(const G of [window.WebGL2RenderingContext,window.WebGLRenderingContext])for(const n of ['readPixels','getBufferSubData','finish','copyTexImage2D','copyTexSubImage2D'])on(G?.prototype,n)
for(const n of ['toDataURL','toBlob'])on(HTMLCanvasElement.prototype,n);on(window.OffscreenCanvas?.prototype,'convertToBlob')})()'''
LOOK='''async()=>{const at=readPose(),c=[];for(const [z,a] of [[1,0],[.45,.6],[.25,1.4],[1,2.4],[.45,3.6]]){const q=at.slice();q[3]+=a;q[5]*=z;finishInertia();armed=false;setPose(q);dirty=true;await new Promise(r=>setTimeout(r,4000));c.push(((typeof B5==='undefined'?0:B5.C)?.screens||[]).filter(s=>s.visible).map(s=>s.name+':'+s.mode+':'+(s.loaded||s.q?.file)).join(','))}setPose(at);return [...new Set(c)].filter(Boolean)}'''
bad=0
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--autoplay-policy=no-user-gesture-required'])
  for at in os.environ.get('AT','780,1120').split(','):
    p=b.new_page(viewport={'width':206,'height':457});p.set_default_timeout(400000);p.on('pageerror',lambda e:print('오류',str(e)[:200]));p.on('console',lambda m:'빛 색 표' in m.text and print('   ',m.text));p.add_init_script(HOOK)
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&seed=7&at={at}{os.environ.get("Q","")}',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
    for f in floors:
      p.evaluate("()=>{RB={}}")
      if f!='OUT':p.evaluate('k=>enterFloor(k).then(()=>0)',f)
      p.evaluate('()=>window.GPU46?GPU46.calm(60000).then(()=>0):0');p.wait_for_timeout(1500);op=p.evaluate("()=>{const r=RB;RB={};return r}")
      seen=p.evaluate(LOOK);r=p.evaluate('()=>RB');n=sum(r.values());bad+=n
      print(at,f,'여는 동안',sum(op.values()),'· 구경 20초',n,'합격' if not n else '불합격','· 본 화면',' | '.join(seen)[:300])
      for k,v in sorted(r.items(),key=lambda a:-a[1])[:8]:print('    ',v,k[:260])
      sys.stdout.flush()
    p.close()
  b.close()
print('합격: 구경 중 되읽기 0' if not bad else f'불합격: 구경 중 되읽기 {bad}');sys.exit(bool(bad))
