"""샘의 방·미디어아트관에 사람이 드나드나(깃허브용): python3 tools/spring_count.py <폴더> <주소뒤> <층…> — 게임 그대로 사람 시간을 10분 돌리며 1분마다 방 안 사람·앉은 사람·계단 탄 사람(누계)·드나든 문을 적음. 셰이더 이름표도(여는 시간)"""
import sys,os,json
from playwright.sync_api import sync_playwright
out,Q=sys.argv[1:3];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');err=[]
RUN="""n=>{const e=People6.live,S=window.SC||=({ride:{},seen:new Set});for(let i=0;i<n;i++){Life20.advance(1/20);for(const a of e.sim.roster||[]){const r=a.ride6;if(r&&!S.seen.has(a.id+r.port.id+(r.out?'o':'i'))){S.seen.add(a.id+r.port.id+(r.out?'o':'i'));const k=r.port.id+(r.out?' 나감':' 들어옴');S.ride[k]=(S.ride[k]||0)+1}else if(!r)for(const k of [...S.seen])if(k.startsWith(a.id+'물')||k.startsWith(a.id+'E')||k.startsWith(a.id+'A')||k.startsWith(a.id+'W')||k.startsWith(a.id+'B'))S.seen.delete(k)}}
 const L=e.sim.active.filter(a=>a.f&&a.rx>268&&a.rx<277&&a.ry>-42.5&&a.ry<-31);return {층손님:e.sim.active.filter(a=>a.f&&a.role==='guest').length,방안:L.length,앉음:L.filter(a=>a.sit4>.9).length,탄:S.ride}}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':300,'height':400});p.set_default_timeout(600000);p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1'+Q,wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  for f in sys.argv[3:]:
    p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(5000);p.evaluate('async()=>{for(let i=0;i<1200&&!People6.live?.on;i++)await new Promise(r=>setTimeout(r,100))}');p.evaluate('()=>{Day33.seek(800);window.SC=null}');p.wait_for_timeout(3000)
    print(f,Q,'셰이더',p.evaluate("()=>{const m={};for(const q of R.info.programs){const k=(q.cacheKey.match(/샘의 방[^,]*|미디어아트관[^,]*|계단 물길[^,]*/)||[])[0]||(/spin\\(|at43|tone43/.test(q.cacheKey)?'at43·tone43':'그밖');m[k]=(m[k]||0)+1}return JSON.stringify([R.info.programs.length,m])}"),flush=True)
    for m in range(10):
      print(f,Q,m+1,'분',json.dumps(p.evaluate(RUN,1200),ensure_ascii=False),flush=True)
  b.close()
print('화면 오류',err)
