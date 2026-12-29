"""앉은 사람 수와 폐점 흐름(깃허브용): python3 tools/spring_day.py <폴더> <이름> <주소뒤> <층> <여는 분> <건너뛸 분|-> <돌릴 분(가게 시계)> — 가게 시계(승강기도 이 시계를 따름)와 사람 시간을 화면과 같은 빠르기로 함께 돌리며 5분마다 손님·직원·방 안에 앉은/선 사람을 적고, 마지막에 사진"""
import sys,os,json
from playwright.sync_api import sync_playwright
out,name,Q,F,at,seek,mins=sys.argv[1:8];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');err=[]
STEP="""m=>{const D=Day33,to=D.now+m;let n=0;while(D.now<to&&n++<60000){D.advance(.05);Life20.advance(.05)}
 const s=People6.live?.sim;if(!s)return {시각:D.hh(D.minute),사람:'없음'};const A=s.active.filter(a=>a.f||a.ride6),g=A.filter(a=>a.role==='guest'),room=a=>a.rx>268&&a.rx<277&&a.ry>-42.5&&a.ry<-31&&a.f,c=l=>l.reduce((m,a)=>(m[a.state]=(m[a.state]||0)+1,m),{});
 return {시각:D.hh(D.minute),걸음:n,손님:g.length,그중가족:g.filter(a=>a.fam6||a.party29).length,직원:A.length-g.length,방안앉음:g.filter(a=>room(a)&&a.state==='sit').length,방안섬:g.filter(a=>room(a)&&a.state!=='sit').length,손님상태:c(g),나가는문:g.reduce((m,a)=>{const k=a.slot?.path?a.slot.id:a.ride6?'탐 '+a.ride6.port.id:0;if(k)m[k]=(m[k]||0)+1;return m},{})}}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':520},device_scale_factor=2);p.set_default_timeout(900000);p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1'+Q,wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  p.evaluate('m=>Day33.seek(m)',int(at));p.evaluate('async k=>{await enterFloor(k)}',F);p.wait_for_timeout(3000);p.evaluate('async()=>{for(let i=0;i<1200&&!People6.live?.on;i++)await new Promise(r=>setTimeout(r,100))}')
  def shot(t):
    y=[12.8,57.0,1.5,.18,.93,14.6] if F=='11F' else [12.75,55.3,4.3,.18,.92,13.2]
    p.evaluate('async q=>{finishInertia();armed=false;view=-2;setPose([260+q[0],JYP_DATA.levels[10]+q[2],18-q[1],...q.slice(3)]);for(let i=0;i<6;i++){dirty=true;await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,300)))}}',y);p.wait_for_timeout(1500);p.screenshot(path=f'{out}/{name}_{F}_{t}.jpg',type='jpeg',quality=90)
  print(name,F,Q,json.dumps(p.evaluate(STEP,.1),ensure_ascii=False),flush=True);shot('처음')
  if seek!='-':p.evaluate('m=>Audit36.seek(m,true)',int(seek));p.wait_for_timeout(3000);p.evaluate('async()=>{for(let i=0;i<1200&&!People6.live?.on;i++)await new Promise(r=>setTimeout(r,100))}');print('건너뜀(화면 시계와 같은 길)',seek,flush=True)
  for i in range(int(mins)//5):
    print(name,F,json.dumps(p.evaluate(STEP,5),ensure_ascii=False),flush=True)
    if i==int(mins)//10-1:shot('중간')
    if i%4==3:print('  방 안',json.dumps(p.evaluate("()=>{const s=People6.live?.sim;if(!s)return 0;const f=s.frames[People6.live.key];return {문:f.gates.map(g=>[+(g.x-260).toFixed(0),+(18-g.z).toFixed(0),g.n,g.wait]),누구:s.active.filter(a=>a.f&&a.role==='guest'&&a.rx>268&&a.rx<277.6&&a.ry>-42.5&&a.ry<-31&&a.state!=='sit').map(a=>[a.id,a.state,+(a.x-260).toFixed(1),+(18-a.y).toFixed(1),a.goal?'→'+(a.goal[0]-260).toFixed(1)+','+(18-a.goal[1]).toFixed(1):'',a.wait9?'문앞':'','막'+(a.blocked||0).toFixed(1),a.party29?'일행':a.fam6?'가족':''].join(' '))}}"),ensure_ascii=False)[:3500],flush=True)
  print('남은 손님',json.dumps(p.evaluate("()=>{const s=People6.live?.sim;if(!s)return 0;const f=s.frames[People6.live.key];return {문:f.moves.filter(q=>q.out).map(q=>[q.id,q.owner?.id??null,q.load||0,q.rider?.id??null]),누구:s.active.filter(a=>(a.f||a.ride6)&&a.role==='guest').slice(0,30).map(a=>({id:a.id,s:a.state,끌:a.wheel36?1:0,가족:a.fam6?1:0,화:a.wc33?a.wc33.leg:0,자리:[+(a.x-260).toFixed(1),+(18-a.y).toFixed(1)],몸:a.tile38?[+(a.tile38.x-260).toFixed(1),+(18-a.tile38.z).toFixed(1)]:0,q:a.ride6?[+a.ride6.q.toFixed(2),+a.ride6.l.at(-1).toFixed(2),!!a.ride6.done]:0,슬:a.slot?.id||0,집:a.home36??null,차안:a.noCar36?1:0,손:[!!a.hand7,!!a.cart7,!!a.basket7,!!a.pair,!!a.hands7,!!a.host6,!!a.s].map(Number).join('')}))}}"),ensure_ascii=False)[:7000])
  print('휠체어',json.dumps(p.evaluate("()=>{const s=People6.live?.sim;if(!s)return 0;const f=s.frames[People6.live.key],A=globalThis.Audit36;return s.active.filter(a=>a.wheel36&&a.f).map(a=>({id:a.id,s:a.state,ticket:!!a.ticket36,errand:a.errand36||0,home38:!!f.p.home38,leave:A?.leave(f),drill:!!A?.drill,part:!!f.nav.part,문:f.moves.filter(q=>q.out).map(q=>[q.id,!!q.reserve38,q.owner?.id??null,q.load||0,f.nav.part?f.nav.same(a.x,a.y,q.out):1]),fam:!!a.fam6,party:!!a.party29,wc:!!a.wc33,ride:!!a.ride6,role:a.role,due:a.due===Infinity?'무한':1,home:a.home36,play:a.play6?.T??null}))}"),ensure_ascii=False)[:2500])
  shot('끝');b.close()
print('화면 오류',err)
