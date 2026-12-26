from cam import *
import csv,hashlib
errors=[];network=[];checks=[]
def req(r):
 if r.url.startswith(('http:','https:')):network.append(r.url)
with sync_playwright() as pw:
 b=browser(pw);p=page(b,390,844,errors)
 p.set_default_timeout(60000);p.on('request',req)
 p.goto(P('blind.html').resolve().as_uri());p.wait_for_function('video.readyState>=2')
 p.screenshot(path='.work/blind-390.png',full_page=True)
 for k in range(8):
  if k:p.locator('#scenes button').nth(k).click()
  else:p.click('#play')
  p.wait_for_function("video.readyState>=2 && !video.paused && video.currentTime>.11")
  p.click('#slow')
  p.wait_for_function("video.playbackRate===.25")
  r=p.evaluate("()=>[page,video.videoWidth,video.videoHeight,Math.round(video.duration*30),video.playbackRate,document.body.scrollWidth<=innerWidth,video.error?.message]")
  p.click('#stepnext');p.wait_for_function('video.paused && !video.seeking')
  t=p.evaluate('video.currentTime')
  p.click('#stepnext');p.wait_for_function('video.paused && !video.seeking')
  r.append(round((p.evaluate('video.currentTime')-t)*30,2))
  p.click('#normal');p.click('#pictures')
  seen=0
  for i in range(4):
   p.locator('#stills button').nth(i).click()
   p.wait_for_function("['pa','pb'].every(k=>el(k).complete && el(k).naturalWidth===400 && el(k).naturalHeight===600)")
   seen+=2
  r.append(seen)
  p.click('[data-see=B]');p.click('[data-see=""]')
  p.click('[data-vote=A]');p.click('#movie')
  assert r[0]==k and r[1:3]==[800,600] and r[5] and not r[6] and abs(r[7]-1)<.03,r
  checks.append(r)
 p.click('#total');text=p.locator('#export').input_value()
 assert 'AAAAAAAA' in text
 p.click('#copy');p.click('#back')
 p.set_viewport_size({'width':1200,'height':820}); p.click('#pictures')
 p.screenshot(path='.work/blind-1200.png',full_page=True)
 p.goto(P('정답표.html').resolve().as_uri())
 with open('qa/정답표.csv',encoding='utf-8-sig')as file: key=''.join(r['6차'] for r in csv.DictReader(file))
 wrong=key.translate(str.maketrans('AB','BA'))
 for value,test in [(key,True),(wrong,False),('========',False),(key[:6]+'==',True),(wrong[0]+key[1:],False)]:
  p.fill('#entry',text.replace('AAAAAAAA',value))
  assert ('기준 통과'in p.locator('#score').inner_text())==test
 b.close()
 assert not errors and not network,(errors,network)
 report=dict(sync=checks,frames=sum(c[3] for c in checks),images=sum(c[-1]for c in checks),keyTests=5,console=errors,http=network)
 P('qa/playback.json').write_text(json.dumps(report,indent=1))
 print(report)
