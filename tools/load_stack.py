"""층 뜨는 시간을 '누가 불렀나'까지: python3 tools/load_stack.py <나올 폴더> <층…>   load_time.py 와 같은 재기 + 브라우저 안 함수(getImageData·texSubImage2D 등)를 부른 우리 코드 줄(위로 4칸)별 초, 함수별 '안에서 쓴 전체' 초. 깃허브 컴퓨터 값 — 전·후 견주기용"""
import sys,os,json
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');res={}
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':200,'height':300});p.set_default_timeout(400000);c=p.context.new_cdp_session(p)
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/'+os.environ.get('DIR','a26')+'/index.html?people=1'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(5000)
    p.evaluate('''()=>{const W=R6Health.watch.bind(R6Health);window.__m=[];R6Health.watch=s=>{__m.push([s,performance.now()]);return W(s)};performance.clearResourceTimings()}''')
    c.send('Profiler.enable');c.send('Profiler.setSamplingInterval',{'interval':500});c.send('Profiler.start')
    r=p.evaluate('''async k=>{const t=performance.now();await enterFloor(k);const e=performance.now(),R=performance.getEntriesByType('resource');return {total:(e-t)/1000,marks:__m.map(([s,x])=>[s,+((x-t)/1000).toFixed(2)]),files:R.length,kb:Math.round(R.reduce((s,x)=>s+x.encodedBodySize,0)/1024),res:R.map(x=>[x.name.split('/').pop().split('?')[0],Math.round(x.decodedBodySize/1024),Math.round(x.startTime-t),Math.round(x.responseEnd-t)]).sort((a,b)=>a[2]-b[2])}}''',f)
    P=c.send('Profiler.stop')['profile'];N={n['id']:n for n in P['nodes']};par={}
    for n in P['nodes']:
      for ch in n.get('children',[]):par[ch]=n['id']
    nm=lambda i:(lambda q:q['functionName']+' '+q['url'].split('/')[-1].split('?')[0]+':'+str(q['lineNumber']+1))(N[i]['callFrame'])
    self={};stack={};incl={}
    for i,d in zip(P['samples'],P['timeDeltas']):
      d/=1e6;k=nm(i);self[k]=self.get(k,0)+d;ch=[];j=i
      while j in N and len(ch)<60:ch.append(nm(j));j=par.get(j)
      for x in set(ch):incl[x]=incl.get(x,0)+d
      s=' < '.join(ch[:5]);stack[s]=stack.get(s,0)+d
    top=lambda m,n:[[k,round(v,2)] for k,v in sorted(m.items(),key=lambda x:-x[1])[:n]]
    line={};dt=(sum(P['timeDeltas'])/1e6)/max(1,len(P['samples']))
    for n in P['nodes']:
      u=n['callFrame']['url'].split('/')[-1].split('?')[0]
      if u in os.environ.get('LINES','parking.js,market.js,cars26.js,sameCars33.js,B2.js').split(','):
        for t in n.get('positionTicks',[]):k=u+':'+str(t['line']);line[k]=line.get(k,0)+t['ticks']*dt
    r['line']=top(line,60)
    r['top']=top(self,25);r['stack']=top(stack,70);r['incl']=top(incl,90);res[f]=r;print(f,round(r['total'],1),r['marks'],r['kb'],'KB',flush=True);p.close()
  b.close()
json.dump(res,open(f"{out}/누가_{'_'.join(sys.argv[2:])}.json",'w'),ensure_ascii=False,indent=1)
