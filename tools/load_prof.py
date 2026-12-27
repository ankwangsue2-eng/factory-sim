"""python3 prof.py <out.json> <층> : 층 하나의 포함 시간(함수별), 파일별 받기, 무거운 내장 함수의 부른 곳"""
import sys,os,json
from playwright.sync_api import sync_playwright
out=sys.argv[1];f=sys.argv[2];exe=os.environ.get('CHROME_EXE')
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':200,'height':300});p.set_default_timeout(400000);c=p.context.new_cdp_session(p)
  p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(5000)
  p.evaluate('''()=>{const W=R6Health.watch.bind(R6Health);window.__m=[];R6Health.watch=s=>{__m.push([s,performance.now()]);return W(s)};performance.clearResourceTimings();window.__tx=[];const G=WebGL2RenderingContext.prototype;for(const n of ['texSubImage2D','texImage2D','texStorage2D','texSubImage3D','texStorage3D','linkProgram','generateMipmap']){const o=G[n];G[n]=function(...a){const t=performance.now();const r=o.apply(this,a);__tx.push([n,n=='linkProgram'?0:(n.includes('Storage')?a[3]+'x'+a[4]:(a.length>=9?a[4]+'x'+a[5]:(a[a.length-1]?.width+'x'+a[a.length-1]?.height))),+(performance.now()-t).toFixed(1)]);return r}}}''')
  c.send('Profiler.enable');c.send('Profiler.setSamplingInterval',{'interval':500});c.send('Profiler.start')
  r=p.evaluate('''async k=>{const t=performance.now();await enterFloor(k);const e=performance.now(),R=performance.getEntriesByType('resource');return {total:(e-t)/1000,marks:__m.map(([s,x])=>[s,+((x-t)/1000).toFixed(2)]).filter(m=>!/자료/.test(m[0])),tx:__tx,res:R.map(x=>[x.name.split('/').pop().split('?')[0],Math.round(x.decodedBodySize/1024),+((x.startTime-t)/1000).toFixed(2),+((x.responseEnd-t)/1000).toFixed(2),x.transferSize,x.initiatorType])}}''',f)
  P=c.send('Profiler.stop')['profile'];b.close()
N={n['id']:n for n in P['nodes']};par={}
for n in P['nodes']:
  for ch in n.get('children',[]):par[ch]=n['id']
def key(i):
  q=N[i]['callFrame'];return q['functionName']+' '+q['url'].split('/')[-1].split('?')[0]+':'+str(q['lineNumber']+1)
inc={};selfT={};nat={}
for i,d in zip(P['samples'],P['timeDeltas']):
  d/=1e6;k=key(i);selfT[k]=selfT.get(k,0)+d
  seen=set();j=i;first=None
  while j is not None:
    kk=key(j)
    if kk not in seen:seen.add(kk);inc[kk]=inc.get(kk,0)+d
    if first is None and N[j]['callFrame']['url'] and not kk.endswith('index.html:127'):first=kk
    j=par.get(j)
  if not N[i]['callFrame']['url']:
    a=k.split(' ')[0]+' <- '+str(first);nat[a]=nat.get(a,0)+d
r['self']=sorted(selfT.items(),key=lambda x:-x[1])[:40];r['inc']=sorted(inc.items(),key=lambda x:-x[1])[:120];r['native']=sorted(nat.items(),key=lambda x:-x[1])[:50]
lt={}
tot=sum(P['timeDeltas'])/1e6;ns=len(P['samples'])
for n in P['nodes']:
  u=n['callFrame']['url'].split('/')[-1].split('?')[0]
  if not any(k in u for k in ('floor-','retail','mannequin','shops26','hummio','garden6','kitchen')):continue
  for pt in n.get('positionTicks',[]):
    k=u+':'+str(pt['line']);lt[k]=lt.get(k,0)+pt['ticks']*tot/ns
r['lines']=sorted(lt.items(),key=lambda x:-x[1])[:150]
json.dump(r,open(out,'w'),ensure_ascii=False,indent=0)
print(f,r['total'],r['marks'])
