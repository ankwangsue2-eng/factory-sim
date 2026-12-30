#!/usr/bin/env python3
"""층을 옮길 때마다 메모리가 비워지나: python3 tools/heap_floors.py <이름> <몇 번> [층 …]   (12/31)
층을 차례로 돌며, 옮길 때마다 가비지 정리(CDP HeapProfiler.collectGarbage) 뒤의 메모리(MB)를 적음. 그리기는 비우고(빠르게) 셰이더는 바로 된 것으로 흉내.
환경: PORT(8993) CHROME_EXE PHONE=1 OUTSIDE=1(사이에 밖으로) SNAP=n(n 번째 뒤 힙 사진을 /tmp/heap_<이름>.heapsnapshot 으로) Q=&... REST=1500"""
import json,os,sys
from playwright.sync_api import sync_playwright
E=os.environ.get;name=sys.argv[1];N=int(sys.argv[2]);F=sys.argv[3:] or ['1F','2F','4F','6F','B1'];PH=E('PHONE')=='1'
FAKE=r'''(()=>{const P=WebGL2RenderingContext.prototype,ge=P.getExtension,g=P.getProgramParameter;P.getExtension=function(k){return k==='KHR_parallel_shader_compile'?{COMPLETION_STATUS_KHR:37297}:ge.call(this,k)};P.getProgramParameter=function(p,k){return k===37297?true:g.call(this,p,k)}
for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','generateMipmap','texSubImage2D','texSubImage3D','bufferData','bufferSubData','texStorage2D','texStorage3D','renderbufferStorage','renderbufferStorageMultisample'])P[n]=function(){}})();globalThis.ANS_WEATHER='맑음';'''
# 층마다 이름표를 달아 힙 사진에서 찾게 함(tools/heap_path.py)
TAG='''([i,f])=>{const put=(o,k)=>{if(o&&typeof o==='object'&&Object.isExtensible(o)&&!o.__tag)o.__tag=Function('return new (class Tag_'+i+'_'+f+'_'+k+'{})')()};put(window.B5,'B5');put(B5?.C,'C');put(B5?.C?.scene,'scene');put(window.Life20?.live,'live')}'''
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=E('CHROME_EXE') or None,args=['--no-sandbox','--ignore-gpu-blocklist','--disable-dev-shm-usage','--ignore-certificate-errors','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-watchdog','--js-flags=--max-old-space-size=6000'])
  x=b.new_context(viewport={'width':412,'height':915} if PH else {'width':660,'height':400},ignore_https_errors=True,has_touch=PH,is_mobile=PH,**({'user_agent':'Mozilla/5.0 (Linux; Android 15; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'} if PH else {}))
  p=x.new_page();p.set_default_timeout(200000);p.on('pageerror',lambda e:print('오류',str(e)[:200]));p.add_init_script(FAKE);p.on('crash',lambda _:print('탭 꺼짐',flush=True));c=x.new_cdp_session(p)
  p.goto(f"https://127.0.0.1:{E('PORT','8993')}/a26/index.html?people=1{E('Q','')}",wait_until='commit');p.wait_for_function('()=>window.ready&&window.boot');print('밖',p.evaluate('async()=>!!(await window.ready)'))
  def heap():
    for _ in range(2):c.send('HeapProfiler.collectGarbage')
    q=c.send('Runtime.getHeapUsage');return [round(q['usedSize']/1e6),round(q.get('backingStorageSize',0)/1e6)]
  p.wait_for_timeout(4000);rows=[['밖',*heap()]];print(rows[0],flush=True)
  for i in range(N):
    f=F[i%len(F)];ok=p.evaluate('async k=>Promise.race([enterFloor(k).then(q=>!!q),new Promise(r=>setTimeout(()=>r("못 엶 "+R6Health.stage+" "+boot.stats.stages.at(-1)+" "+GPU46.busy),60000))])',f);p.wait_for_timeout(int(E('REST','1500')))
    p.evaluate(TAG,[i+1,f])
    if E('OUTSIDE')=='1':p.evaluate('()=>leaveB5()');p.wait_for_timeout(1500)
    p.evaluate("()=>{try{console.clear()}catch{}}");rows.append([f,*heap()]);print(i+1,ok,rows[-1],flush=True)
    if int(E('SNAP','0'))==i+1:
      print('사진',flush=True)
      with open(f'/tmp/heap_{name}.heapsnapshot','w') as o:
        c.on('HeapProfiler.addHeapSnapshotChunk',lambda e:o.write(e['chunk']));c.send('HeapProfiler.takeHeapSnapshot',{'reportProgress':False});p.wait_for_timeout(500)
  b.close()
json.dump(rows,open(f'out/heap_{name}.json','w'))
