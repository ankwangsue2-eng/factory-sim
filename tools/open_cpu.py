#!/usr/bin/env python3
"""여는 동안 화면 일꾼이 '정말 일한' 시간: python3 tools/open_cpu.py <이름> [층 …]   (12/30)
벽시계는 옆에서 다른 일이 돌면 늘어나고 코어 둘인 이 컴퓨터에서는 딴 줄기(Worker) 덕도 안 보임 → 화면 일꾼이 CPU 를 쓴 시간만 따로 잼(줄어든 만큼이 코어 많은 진짜 컴퓨터에서 줄어드는 것).
층마다: 벽시계 ms · 화면 일꾼 CPU ms(그 가운데 스크립트) · 딴 줄기가 한 ms. 환경: PORT CHROME_EXE SIZE=1000x800 TOUCH=1(폰 갈래) Q=&... REST=3000 REST1=20000 HC=8(코어 수를 속여 딴 줄기 둘 갈래를 봄)"""
import json,os,sys
from playwright.sync_api import sync_playwright
E=os.environ.get;name=sys.argv[1];floors=sys.argv[2:];W,H=map(int,E('SIZE','1000x800').split('x'));src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'open_time.py')).read()
os.environ['GPU']='fake';ns={'__name__':'x'};exec(src.split("GET='''")[0].replace('name=sys.argv[1];floors=sys.argv[2:]','name="x";floors=[]'),ns);R={}
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=E('CHROME_EXE') or None,args=['--no-sandbox','--ignore-gpu-blocklist','--disable-dev-shm-usage','--ignore-certificate-errors','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-watchdog'])
  x=b.new_context(viewport={'width':W,'height':H},ignore_https_errors=True,has_touch=E('TOUCH')=='1');p=x.new_page();p.set_default_timeout(150000);p.on('pageerror',lambda e:print('오류',str(e)[:300],flush=True))
  p.add_init_script(ns['HOOK']+";globalThis.ANS_WEATHER='맑음'"+(f";Object.defineProperty(navigator,'hardwareConcurrency',{{value:{E('HC')}}})" if E('HC') else ''));p.add_init_script(ns['FAKE']);c=x.new_cdp_session(p);c.send('Performance.enable',{'timeDomain':'threadTicks'})
  M=lambda:{m['name']:m['value']*1000 for m in c.send('Performance.getMetrics')['metrics'] if m['name'] in('TaskDuration','ScriptDuration')}
  gl="()=>{let s=0;for(const k in OT.gl)s+=OT.gl[k];return [s,window.Crew48?.stats.ms||0]}"
  def row(k,wall,a,z,g,h):
    r=R[k]={'벽':round(wall),'일':round(z['TaskDuration']-a['TaskDuration']),'글':round(z['ScriptDuration']-a['ScriptDuration']),'그래픽':round(h[0]-g[0]),'딴줄기':round(h[1]-g[1])};print(k,r,flush=True)
  p.goto(f"https://127.0.0.1:{E('PORT','8993')}/a26/index.html?people=1{E('Q','&gpu47=1')}",wait_until='commit');p.wait_for_function('()=>window.ready&&window.boot');p.evaluate('async()=>!!(await window.ready)')
  row('바깥',p.evaluate('()=>boot.stats.fullMs'),{'TaskDuration':0,'ScriptDuration':0},M(),[0,0],p.evaluate(gl))
  for i,f in enumerate(floors):
    p.wait_for_timeout(int(E('REST','3000')) if i else int(E('REST1','20000')));a=M();g=p.evaluate(gl);t=p.evaluate('async k=>{const t=performance.now();const q=await enterFloor(k);return q?performance.now()-t:-1}',f);row(f,t,a,M(),g,p.evaluate(gl))
  b.close()
json.dump(R,open(f'out/cpu_{name}.json','w'),ensure_ascii=False)
