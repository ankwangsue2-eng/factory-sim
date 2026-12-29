"""같은 걸음으로 화면을 N장 밀어 "큰 물건 막음"(손에 든 것이 늘어남)이 몇 번 나는지: python3 tools/big_count.py <층> <주소 덧말|""> <한 장 초> <장 수>"""
import sys
from playwright.sync_api import sync_playwright
f,q,dt,N=sys.argv[1],sys.argv[2],float(sys.argv[3]),int(sys.argv[4])
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=__import__('os').environ.get('CHROME_EXE'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  p=b.new_page(viewport={'width':200,'height':260},device_scale_factor=1);p.set_default_timeout(500000);p.on('pageerror',lambda e:print('PE',str(e)[:300],flush=True))
  p.goto('http://127.0.0.1:8977/a26/index.html?people=1&carfine=1&seed=7&at=780'+q,wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(5000)
  print(f,q or '켬',dt,p.evaluate('''async([dt,N])=>{const H={},B=Big6,l=B.log;let F=0,beats=0;B.log=(n,s,a,x)=>{(H[n]??=[]).push([F,+(+s[0]).toFixed(2)]);return l(n,s,a,x)}
   const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=g=>g===tick?0:raf(g);await new Promise(r=>raf(()=>raf(r)));paused=true;const c0=People6.live.sim.clock,S={}
   for(F=0;F<N;F++){Life20.advance(dt);Day33.advance?.(dt);dirty=true;B5.pose(readPose(),true);B5.render(b5Time);for(const m of Moments17.current?.report?.().now||[])if(/_both/.test(m.prop)||/bench|cross/.test(m.style))S[m.actor+' '+m.style+' '+m.prop]=(S[m.actor+' '+m.style+' '+m.prop]||0)+1;if(F%8===7)await new Promise(r=>setTimeout(r,0))}
   const o={};for(const k in H)o[k]=[H[k].length,H[k].slice(0,4)];return JSON.stringify({흐른초:+(People6.live.sim.clock-c0).toFixed(1),쉼켬:beats,걸림:o,장면:S,멈춤:R6Health.stopped})}''',[dt,N]),flush=True);b.close()
