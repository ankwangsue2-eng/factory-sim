"""문 닫을 때 손님이 다 나가나: python3 tools/home_check.py <층…>  19:49 부터 150초(20:34)까지 20초마다 남은 손님 수. 끝에 가족 말고 남으면 불합격"""
import os
import sys,json
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
  exe=os.environ.get('CHROME_EXE');b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':200,'height':300});p.set_default_timeout(280000)
  p.on('pageerror',lambda e:print('E',str(e)[:400],flush=True));p.on('console',lambda m:print('C',m.text[:400],flush=True) if m.type=='error' else None)
  p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1&at=19:49',wait_until='domcontentloaded',timeout=300000)
  p.evaluate('async()=>!!(await window.ready)')
  for f in sys.argv[1:]:
    print(f,p.evaluate("""async f=>{await enterFloor(f);await new Promise(r=>setTimeout(r,3000));Day33.seek(1189);Audit36.seek(1189,true);await new Promise(r=>setTimeout(r,6000));
     window.requestAnimationFrame=()=>0;const L=People6.live,S=L.sim,out=[];let t=0
     const n=()=>{const A=[...S.active].filter(a=>a.f),g=A.filter(a=>a.role==='guest'),c={};for(const a of g)c[a.state]=(c[a.state]||0)+1;return [Day33.state().text,g.length,A.length-g.length,JSON.stringify(Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,4)),'|',JSON.stringify(g.filter(a=>a.state==='gate').reduce((o,a)=>{const d=Math.hypot(a.x-a.goal[0],a.y-a.goal[1]),k=a.slot.id.replace('고객 EV','')+(a.slot.rider?'*':'');(o[k]=o[k]||[]).push(+d.toFixed(1));return o},{})),'오류','','탐',JSON.stringify(Object.fromEntries(Object.entries(S.stats.events).filter(e=>/depart/.test(e[0]))))].join(' ')}
     const T0=performance.now();out.push(n());while(t<LIM&&performance.now()-T0<200000){for(let i=0;i<8;i++){const d=1/30;Day33.advance(d);(B5.C.lifts18||B5.lifts18)?.tick?.((window.b5Time||0)+500+t,true);L.api.advance(d);t+=d;for(const h of (B5?.C?.hooks||[]))try{h(d)}catch{}}if(Math.floor(t/20)!==Math.floor((t-8/30)/20))out.push(Math.round(t)+'s '+n())}
     return out.join('\\n')}""".replace('LIM',os.environ.get('LIM','150')),f),flush=True)
