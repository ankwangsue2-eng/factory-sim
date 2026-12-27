#!/usr/bin/env python3
"""화면을 처음부터 다시 그리게 하는 것(dirty·붙박이 다시 고르기)이 매 장 왜 켜지나: python3 tools/dirty_who.py <층…>"""
import sys,os
from playwright.sync_api import sync_playwright
exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
JS='''async()=>{const N={},add=(k)=>N[k]=(N[k]||0)+1,G=WebGL2RenderingContext.prototype,old={};for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear','blitFramebuffer']){old[n]=G[n];G[n]=function(){}}
 const e=R.getContext().getExtension('WEBGL_multi_draw');if(e)for(const n of ['multiDrawArraysWEBGL','multiDrawElementsWEBGL','multiDrawArraysInstancedWEBGL','multiDrawElementsInstancedWEBGL'])e[n]=function(){}
 const wrap=(o,n,l)=>{const f=o?.[n];if(typeof f!=='function')return;o[n]=function(...a){const d=dirty,r=f.apply(this,a);if(!d&&dirty)add('dirty ← '+l);if(r===true)add('참 ← '+l);return r}}
 wrap(window,'floorStep','floorStep');wrap(window.Day33,'advance','Day33.advance');wrap(window.Identity36?.current,'frame','Identity36.frame');wrap(window.CourtRain38,'tick','CourtRain.tick');wrap(window.CourtRain38,'invalidate','CourtRain.invalidate');wrap(window.Cart34,'stage','Cart34.stage');wrap(window.Season40,'changed','Season40.changed');wrap(window.ANSSeason34,'floor','Season34.floor');wrap(window.ANSsign197,'apply','sign197.apply');wrap(window.Life20,'advance','Life20.advance');wrap(window.Life20,'paint','Life20.paint');wrap(window.Unit21,'view','Unit21.view');wrap(B5.C,'staffView','staffView');wrap(B5.C,'guestView','guestView')
 for(const k of ['pose','resize','render']){const f=B5[k];if(f)B5[k]=function(...a){if(k!=='render')add(k+(a[1]?'(새로)':'')+' ← '+new Error().stack.split('\\n').slice(2,5).map(s=>s.trim().replace(/^at /,'').replace(/https?:.*\\//,'').replace(/\\?v=\\w+/,'')).join(' < '));else add('장');const d=dirty,r=f.apply(this,a);if(k==='render'&&!d&&dirty)add('dirty ← 그리는 중');return r}}
 const f=B5.C?.refresh;if(f)B5.C.refresh=function(...a){add('붙박이 다시 고르기');return f.apply(this,a)}
 await new Promise(r=>setTimeout(r,20000));for(const k in old)G[k]=old[k];return Object.entries(N).sort((a,b)=>b[1]-a[1]).slice(0,30)}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[1:]:
    p=b.new_page(viewport={'width':360,'height':780},device_scale_factor=1);p.set_default_timeout(600000);p.on('pageerror',lambda e:print('오류',str(e)[:200]))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(15000)
    print(f);[print('  ',x) for x in p.evaluate(JS)];sys.stdout.flush();p.close()
  b.close()
