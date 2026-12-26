from cam import *
import re,hashlib
def capture():
 err=[];out=[];requests=[]
 with sync_playwright()as pw:
  for width,height in [(390,844),(480,877),(1024,690)]:
   b=browser(pw);p=page(b,width,height,err)
   p.on('request',lambda r:requests.append(r.url) if r.url.startswith(('http:','https:')) else None)
   p.goto(P('index.html').resolve().as_uri());p.wait_for_function('window.PEOPLE && PEOPLE.stats().body>0')
   p.click('#pause')
   for k,view in [('B1','queue'),('B1','seat'),('B1','shop'),('B1','lift'),('1F','shop'),('1F','seat'),('1F','queue'),('1F','all'),('B1','all')]:
    p.click('[data-fl="'+k+'"]');p.click('[data-view="'+view+'"]')
    p.wait_for_timeout(170)
    x=p.evaluate('''()=>{let s=PEOPLE.stats();return [s.floor,s.body,s.staff,s.guests,s.triangles,s.calls,s.totalTriangles,s.totalCalls,document.body.scrollWidth<=innerWidth,document.getElementById("stage").getContext("webgl2").getError()]}''')
    assert x[0]==k and x[2]+x[3]==459 and x[4]<=40000 and x[5]<=3 and not x[9] and x[8],x
    out.append([width,k,view]+x[1:])
    if width==390 and (k,view)in [('B1','queue'),('B1','seat'),('1F','shop'),('1F','seat')]:p.screenshot(path=f'.work/screen-{k}-{view}.png')
   for btn in ['#foot','#close','#pause','#rate','#pan','#minus','#plus']:p.click(btn)
   p.click('#measureNow');p.wait_for_selector('#startRun');p.click('#goDemo');p.wait_for_selector('#pause');b.close()
  tests=0
 assert not err and not requests,(err,requests)
 P('qa/browser.json').write_text(json.dumps(dict(headers=['width','floor','scene','visible','staff','guests','peopleTri','passes','screenTri','totalPasses','fit','webgl'],tests=out,console=err,network=requests),indent=1))
 print(len(out),len(err),tests)
if __name__=='__main__':capture()
