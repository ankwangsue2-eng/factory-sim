from cam import *
v=5 if '5'in sys.argv else 6
short='quick' in sys.argv
P('.work').mkdir(exist_ok=True)
mode='?measure=1&quick=1&fast' if short else '?measure=1'
def target():
 if v==6:return P('dev/qa.html' if short else 'measure.html')
 # Mirror only the test harness into an ephemeral copy. The fifth edition itself
 # (including simulation, shaders, LOD, viewer and layout) stays byte-for-byte.
 h=P('qa/reference/5.html').read_text()
 i=h.index('function installBench(');j=h.index('function runDemo(',i)
 h=h[:i]+P('src/bench.js').read_text().replace('People 06','People 05').replace('사람 6차','사람 5차')+'\n'+h[j:]
 if short:h=h.replace('runDemo(THREE,engine,false)','window.qa=runDemo(THREE,engine,true)')
 p=P('.work/m5.html');p.write_text(h);return p
with sync_playwright() as w:
 b=browser(w);err=[];p=page(b,480,877,err);p.set_default_timeout(550000)
 p.goto(target().resolve().as_uri()+mode)
 p.wait_for_selector('#startRun');p.screenshot(path='.work/startperf.png')
 p.click('#startRun')
 p.wait_for_selector('#resultTitle:visible');print(p.locator('#resultTitle').text_content(),flush=True)
 p.screenshot(path=f'.work/endperf-{v}.png')
 raw=p.locator('#rawReport').input_value()
 print(raw[:480],err,flush=True)
 a=json.loads(raw[raw.index('{'):]);a['console']=err
 P('qa/'+('quick' if short else 'bench-cloud')+'-'+str(v)+'.json').write_text(json.dumps(a,ensure_ascii=False,indent=2))
 p.click('#copyText');print(p.locator('#copyText').text_content(),flush=True)
 assert not err and len(a['rows'])==6 and not a['reason']
 assert all(r['actors']==459 and r['ticks']>=7 and r['simTimeEnd']>r['simTimeStart'] for r in a['rows'][-1]['scenes'])
 b.close()
