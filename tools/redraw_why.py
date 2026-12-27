#!/usr/bin/env python3
"""층에서 '다시 그려라' 신호를 누가 보내는지 세기: python3 tools/redraw_why.py <층…>   (저장 그림 Still46 이 얼마나 버티는지도)"""
import sys,json,re
from playwright.sync_api import sync_playwright
import os
port=os.environ.get('PORT','8977');exe=os.environ.get('CHROME_EXE')
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[1:]:
    c=b.new_context(viewport={'width':195,'height':380},device_scale_factor=1,is_mobile=True,has_touch=True,user_agent='Mozilla/5.0 (Linux; Android 15; SM-S906N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
    # 신호를 켜는 줄마다 이름을 붙여 셈(받는 글만 고침, 파일은 그대로)
    def mark(route):
      r=route.fetch();n=route.request.url.split('/')[-1].split('?')[0] or 'index.html';L=r.text().split('\n')
      L=[re.sub(r'(?<![\w.$])(?:let |var |const )?(dirty|waiting|changed)=true(?![\w=])',lambda m:m.group(0) if m.group(0).startswith(('let','var','const')) else f"{m.group(1)}=(globalThis.DW&&DW('{m.group(1)} {n}:{i+1}'),true)",l) if len(l)<20000 else l for i,l in enumerate(L)]
      if n[:4] in('yard','road','cars'):L=[re.sub(r'(?<![\w])((?:\w+\.)*)dirty\(\)(?!\{)',lambda m:f"(globalThis.DW&&DW('dirty() {n}:{i+1}'),{m.group(1)}dirty())",l) for i,l in enumerate(L)]
      route.fulfill(response=r,body='\n'.join(L))
    for k in ['**/a26/index.html*']+['**/packs/'+n+'.js*' for n in ('commons','market','plaza','streetFoot','crowdperf34','gpu46','roadperf36','roadperf37','yard38','yard39','cars26','facility26')]+['**/packs/floor-*F.js*']:c.route(k,mark)   # same35 가 줄째 견주는 묶음은 dirty 줄이 겹치지 않는 것만
    p=c.new_page();p.set_default_timeout(560000);p.on('pageerror',lambda e:print('오류',str(e)[:300],flush=True))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.evaluate('async k=>!!(await enterFloor(k))',f);print(f,'열림',flush=True)
    p.evaluate('''()=>{window.WHY={};const add=k=>WHY[k]=(WHY[k]||0)+1;const near=new Set();window.DW=k=>{add(k);if(/^dirty/.test(k))near.add(k+' '+new Error().stack.split('\\n').slice(3,6).map(s=>s.trim().replace(/https?:\\S*\\//,'').slice(0,60)).join(' < '))}
      for(const n of ['pose','resize']){const o=B5[n];B5[n]=function(){add(n+' '+(new Error().stack.split('\\n').slice(2,5).map(s=>s.trim().replace(/https?:\\S*\\//,'')).join(' < ')));return o.apply(this,arguments)}}
      const d=drawB5;drawB5=function(x){add('장');if(dirty){add('dirty');/* 이름이 같은 딴 변수도 섞이므로 후보만: 장이 깨어난 때 바로 앞에 불린 줄들 */for(const k of near)add('깨운 후보 '+k)}near.clear();return d(x)}
      const S=window.ANSSeason34;if(S){const q=S.floor;S.floor=function(){const r=q.apply(this,arguments);if(r)add('철 floor');return r}}
      const R0=window.CourtRain38;if(R0?.invalidate){const q=R0.invalidate;R0.invalidate=function(){const r=q.apply(this,arguments);if(r)add('비');return r}}
      const s40=window.Season40;if(s40){const q=s40.changed;s40.changed=function(){const r=q.apply(this,arguments);if(r)add('철40');return r}}
      const sg=window.ANSsign197;if(sg){const q=sg.apply;sg.apply=function(){const r=q.apply(this,arguments);if(r)add('간판197');return r}}
      const ct=window.Cart34;if(ct){const q=ct.stage;ct.stage=function(){const r=q.apply(this,arguments);if(r)add('수레34');return r}}
      window.__r=()=>typeof road26!=='undefined'&&road26?.stage?.revision38}''')
    for k in range(4):
      p.wait_for_timeout(15000);print(json.dumps(p.evaluate("()=>[WHY,{...Still46.stats},__r(),Mesh45.waiting,FloorPerf37.stats?.pending]"),ensure_ascii=False)[:2500],flush=True);p.evaluate('()=>{for(const k in WHY)delete WHY[k]}')
    c.close()
