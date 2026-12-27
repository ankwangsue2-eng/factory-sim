#!/usr/bin/env python3
"""옷장34(사람 몸·옷) 세모가 어디로 가나: python3 tools/crowd_tri.py <층…>  (PORT, W H D = 화면, SPAN=폭들)  몸/옷 세모, 고른 벌, 무거운 묶음 차례"""
import sys,os
from playwright.sync_api import sync_playwright
exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');E=os.environ.get
JS='''async h=>{paused=true;if(h){const q=readPose();finishInertia();armed=false;view=-2;q[5]=h;setPose(q)}dirty=true;const b=Shared37.batch,seen={},was=b.update;b.update=function(...a){const q=was.apply(this,a),s=b.perf34.stats;seen[b.stream37]=[a[0].length,s?.visible,Math.round(s?.body),Math.round(s?.costume),s?.body45,(s?.levels45||[]).join('/')];return q};for(let i=0;i<3;i++){B5.pose(readPose(),true);B5.render(b5Time)}delete b.update;if(b.update!==was)b.update=was
 const m=b.perf34,s=m.stats,v=b.wardrobe34.view,L=v.list45().slice(0,14).map(a=>a.map(x=>typeof x==='number'?Math.round(x):x).join(' × ')+' = '+Math.round(a[1]*a[2]))
 const c=R.getDrawingBufferSize(new THREE.Vector2());return {줄마다_사람_보임_몸_옷_몸벌_옷벌:seen,폭:Math.round(readPose()[5]),캔버스:[c.x,c.y],보임:s.visible,몸:s.body,옷:Math.round(s.costume),옷벌:s.levels45,몸벌:s.body45,소품:People6.live.api.stats().triangles,무거운몸:L}}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[1:]:
    p=b.new_page(viewport={'width':int(E('W','360')),'height':int(E('H','780'))},device_scale_factor=float(E('D','2.8')),is_mobile=True,has_touch=True);p.set_default_timeout(600000);p.on('pageerror',lambda e:print('오류',str(e)[:200]))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7'+E('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(8000)
    for h in [0]+[float(x) for x in E('SPAN','100,60').split(',')]:print(f,p.evaluate(JS,h),flush=True)
    p.close()
  b.close()
