"""층 뜨는 시간: python3 tools/load_time.py <나올 폴더> <층…>   바깥을 다 연 뒤 층마다 새로 들어가 (받기·코드·조립·첫 그림) 초와, 오래 걸린 함수 25개(CPU 기록)를 적음. 컴퓨터(그래픽카드 없음) 값이라 폰 초와 다름 — 전·후 견주기용"""
import sys,os,json,time
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');res={}
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':200,'height':300});p.set_default_timeout(400000);c=p.context.new_cdp_session(p)
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/'+os.environ.get('DIR','a26')+'/index.html?people=1'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(5000)
    p.evaluate('''()=>{const W=R6Health.watch.bind(R6Health);window.__m=[];R6Health.watch=s=>{__m.push([s,performance.now()]);return W(s)};performance.clearResourceTimings()}''')
    c.send('Profiler.enable');c.send('Profiler.setSamplingInterval',{'interval':1000});c.send('Profiler.start')
    r=p.evaluate('''async k=>{const t=performance.now();await enterFloor(k);const e=performance.now(),RS=performance.getEntriesByType('resource');return {total:(e-t)/1000,marks:__m.map(([s,x])=>[s,+((x-t)/1000).toFixed(2)]),pre:window.Prelink26?.stats,par:boot.stats.parallel,progs:R.info.programs.length,preview:window.state?.b5Startup,files:RS.length,kb:Math.round(RS.reduce((s,x)=>s+x.encodedBodySize,0)/1024),big:RS.map(x=>[x.name.split('/').pop().split('?')[0],Math.round(x.decodedBodySize/1024)]).sort((a,b)=>b[1]-a[1]).slice(0,8)}}''',f)
    P=c.send('Profiler.stop')['profile'];N={n['id']:n for n in P['nodes']};self={}
    for i,d in zip(P['samples'],P['timeDeltas']):
      q=N[i]['callFrame'];k=q['functionName']+' '+q['url'].split('/')[-1].split('?')[0]+':'+str(q['lineNumber']+1);self[k]=self.get(k,0)+d/1e6
    r['top']=[[k,round(v,2)] for k,v in sorted(self.items(),key=lambda x:-x[1])[:25]];res[f]=r;print(f,round(r['total'],1),r['marks'],r['kb'],'KB',flush=True);p.close()
  b.close()
json.dump(res,open(f"{out}/뜨는시간_{os.environ.get('TAG','')}{'_'.join(sys.argv[2:])}.json",'w'),ensure_ascii=False,indent=1)
