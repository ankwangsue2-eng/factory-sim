#!/usr/bin/env python3
"""작게 보이는 사람의 관절을 다시 풀지 않고 옮겨 쓴 동안 화면에서 얼마나 어긋났나: python3 tools/pose_gap.py <층|외부…>  (PORT·FPS=30·H=폭 m)
다시 푸는 순간의 (옮겨 쓴 관절 ↔ 새로 푼 관절) 거리를 화면 점(CSS)으로. 끔 = 전부터 있던 한 틀 거르기만."""
import sys,os
from playwright.sync_api import sync_playwright
exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');FPS=float(os.environ.get('FPS','30'))
RUN='''async([on,fps,h])=>{globalThis.ANS_CALC46=on;paused=true;if(h){const q=readPose();finishInertia();armed=false;view=-2;q[5]=h;setPose(q);dirty=true}
 const E=[[],[]],G=WebGL2RenderingContext.prototype,old={};for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear','blitFramebuffer']){old[n]=G[n];G[n]=function(){}}
 {const e=R.getContext().getExtension('WEBGL_multi_draw');if(e)for(const n of ['multiDrawArraysWEBGL','multiDrawElementsWEBGL','multiDrawArraysInstancedWEBGL','multiDrawElementsInstancedWEBGL'])e[n]=function(){}}
 let solve=0;globalThis.Calc46=(a,m,out,at,t)=>{solve++;if(!m.t||t-m.t>.26||t<=m.t)return;const x=on?a.rx-m.x:0,y=on?(a.lift6||0)-m.y:0,z=on?a.ry-m.z:0;let e=0;for(const j of [1,2,4,5,7,8,10,11,13,14]){const k=j*12;e=Math.max(e,Math.hypot(m.o[k+3]+x-out[at+k+3],m.o[k+7]+y-out[at+k+7],m.o[k+11]+z-out[at+k+11]))}E[a.walk>.05?0:1].push(e*a.screenHeight/1.72)}
 let n=0;const T=1/fps,L=()=>People6.live;for(let i=0;i<90;i++){if(!lower){draw(T)}else{b5Time+=T;Life20.advance(T);B5.pose(readPose());B5.render(b5Time)}if(i===20){solve=0;E[0].length=E[1].length=0}if(i>=20)n+=lower?L().control.latest.length:0;if(i%5===0)await new Promise(r=>setTimeout(r,0))}
 globalThis.Calc46=null;for(const k in old)G[k]=old[k];const q=(v,p)=>v.length?+v.sort((a,b)=>a-b)[Math.min(v.length-1,Math.floor(v.length*p))].toFixed(2):null
 return {푼수:solve,그린사람:n,걷는:[E[0].length,q(E[0],.5),q(E[0],.95),q(E[0],.995)],선:[E[1].length,q(E[1],.5),q(E[1],.95),q(E[1],.995)],폭:Math.round(readPose()[5])}}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[1:]:
    p=b.new_page(viewport={'width':412,'height':915},device_scale_factor=1);p.set_default_timeout(600000);p.on('pageerror',lambda e:print('오류',str(e)[:200]))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
    if f!='외부':p.evaluate('async k=>!!(await enterFloor(k))',f)
    p.wait_for_timeout(9000)
    for h in (0,70):
      for fps in (4,15,60):
        for on in (False,True):print(f,'켬' if on else '끔',fps,'장',p.evaluate(RUN,[on,fps,h]),flush=True)
    p.close()
  b.close()
