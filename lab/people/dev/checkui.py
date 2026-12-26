"""Verify offline links, handset layouts, and release copies of the two control pages."""
from cam import *
from hashlib import sha256
from html.parser import HTMLParser
import re,hashlib
errors=[];requests=[];seen=[]
def req(r):
 if r.url.startswith(('http:','https:')):requests.append(r.url)
with sync_playwright()as pw:
 for width,height in [(360,780),(480,877),(1180,810)]:
  b=browser(pw);p=page(b,width,height,errors);p.on('request',req)
  p.goto(P('결과보고.html').resolve().as_uri())
  p.wait_for_selector('.test')
  p.screenshot(path='.work/sheet'+str(width)+'.png')
  p.click('nav a[href="#how"]')
  r=p.evaluate('()=>[document.body.scrollWidth<=innerWidth,document.querySelector("details").open,document.querySelectorAll(".test").length, document.querySelectorAll(".scroll tr").length, document.body.textContent.includes("@@")]')
  assert r[0] and r[1] and r[2]>=44 and r[3]==12 and not r[4],r
  seen.append([width]+r);b.close()
 for version,path in [(5,'측정_5차대조.html'),(6,'측정.html')]:
  b=browser(pw);p=page(b,390,844,errors);p.on('request',req)
  p.goto(P(path).resolve().as_uri());p.wait_for_selector('#startRun')
  p.screenshot(path='.work/control'+str(version)+'.png')
  assert '6분 30초' in p.locator('#intro').inner_text()
  assert p.locator('#intro li').count()==6
  p.click('#startRun');p.wait_for_selector('#stepInfo:visible')
  p.wait_for_function("document.getElementById('stepName').textContent.includes('1 / 6')")
  p.click('#stopRun');p.wait_for_selector('#resultTitle:visible')
  report=p.locator('#rawReport').input_value()
  assert 'People 0'+str(version) in report
  p.click('#resetRun');p.wait_for_selector('#startRun')
  p.click('#goDemo');p.wait_for_selector('#pause')
  p.click('#pause');p.click('[data-fl="1F"]')
  assert p.evaluate('PEOPLE.stats().guests+PEOPLE.stats().staff')==459
  b.close()
assert not errors and not requests,(errors,requests)
assert P('측정.html').read_bytes()==P('measure.html').read_bytes()
clips=json.loads(P('qa/paired.json').read_text())
html=P('blind.html').read_text()
films=re.findall('"clip":"([a-zA-Z0-9+/=]+)"',html)
assert len(films)==8,len(films)
assert all(sha256(base64.b64decode(v)).hexdigest()==m['sha256'] for m,v in zip(clips,films))
assert not re.search(r'v[56]\.jpg|[56]차|people[56]',html)
result=dict(report=seen,controls=[5,6],offline=True,errors=errors,clipsValidated=len(films))
P('qa/release.json').write_text(json.dumps(result,indent=1));print(result)
