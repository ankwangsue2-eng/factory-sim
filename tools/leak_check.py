"""층을 돌아다닐 때 지나간 층이 지워지나: python3 tools/leak_check.py [층…]   지나간 층이 둘 넘게 남으면 불합격"""
import sys,os,json
from playwright.sync_api import sync_playwright
exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');bad=0
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--enable-precise-memory-info','--js-flags=--expose-gc'])
  p=b.new_page(viewport={'width':200,'height':300});p.set_default_timeout(280000)
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.evaluate("()=>{window.WR={}}")
  for i,k in enumerate(sys.argv[1:] or ('B1','2F','3F','4F','7F','8F','B1','2F')):
    p.evaluate('async k=>{await enterFloor(k)}',k);p.wait_for_timeout(4000)
    mb,left=p.evaluate("async()=>{for(let i=0;i<4;i++){gc();await new Promise(r=>setTimeout(r,250))}return [Math.round(performance.memory.usedJSHeapSize/1e6),Object.keys(WR).filter(k=>WR[k][0]?.deref()||WR[k][1]?.deref())]}")
    print(k,mb,'MB · 남은 지난 층',left,flush=True);bad|=len(left)>2
    p.evaluate("k=>{WR[k]=[People6.live?.sim&&new WeakRef(People6.live.sim),window.B5?.C&&new WeakRef(B5.C)]}",f'{i}{k}')
  b.close()
print('불합격' if bad else '합격');sys.exit(bad)
