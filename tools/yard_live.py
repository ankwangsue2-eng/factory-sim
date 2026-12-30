"""마당 손님이 진짜 게임에서 매장 사람에 막혀 서 버리나: python3 tools/yard_live.py <층…> [--초=600] [--시작=121921,7,1226 시작값들]
 people_center_check.cjs 는 화면 없이 도는 시험이라 화장실 줄·매장 들르기처럼 게임에서만 켜지는 손님이 없음 → 게임을 열어 Life20 을 0.1초씩 돌리며 셈(12/30: 8층 복도에서 15명이 5분 넘게 서 있던 것을 못 잡았음)
 갇힘 = 걸어갈 일이 있는데 30초 동안 0.55 m 안. 겹침 = 매장 사람과 0.40 m 안(그린 자리). 하나라도 있으면 끝값 1. 환경: CHROME_EXE PORT(8977)"""
import sys,os
from playwright.sync_api import sync_playwright
opt=dict(a[2:].split('=') for a in sys.argv[1:] if a.startswith('--'));F=[a for a in sys.argv[1:] if not a.startswith('--')];SEC=int(opt.get('초',600));SEEDS=[int(v) for v in opt.get('시작','121921').split(',')];exe=os.environ.get('CHROME_EXE');bad=0
JS='''async([from,to])=>{const c=Life20.center6,s=People6.live.sim,key=People6.live.key,h=PEOPLE_FLOOR[key].ground,W=window.__yard||={held:new Map(),stuck:[],hit:[],n:0,most:0,longest:0}
 for(let i=from*10;i<to*10;i++){Life20.advance(.1);const T=i/10,L=c.poses.filter(o=>Math.abs(o.h-h)<1.2);W.most=Math.max(W.most,L.length);const now=new Set()
  for(const o of L){now.add(o.id);const x=260+o.x,z=18-o.y,q=W.held.get(o.id),near=r=>[...s.active].filter(a=>a.f?.key===key&&Math.hypot(a.rx-x,a.ry-z)<r)
   if(o.k!=='walk'&&o.k!=='stepoff'||!q||Math.hypot(q.x-x,q.z-z)>.55)W.held.set(o.id,{x,z,t:T});else{W.longest=Math.max(W.longest,T-q.t);if(T-q.t>30&&!q.said){q.said=1;W.stuck.push([T,o.id,o.k,x.toFixed(2),z.toFixed(2),'늦음 '+(o.r.lag||0).toFixed(0),o.r.halt?'매장 사람 앞':o.r.yield42?'양보':'','둘레 '+near(1.2).map(a=>[a.id,a.role,a.state,a.rx.toFixed(2),a.ry.toFixed(2)].join(' ')).join(' | '),L.filter(b=>b!==o&&Math.hypot(b.x-o.x,b.y-o.y)<1.2).map(b=>b.id+' '+(260+b.x).toFixed(2)+' '+(18-b.y).toFixed(2)).join(' | ')].join(' '))}}
   if(o.k!=='ride')for(const a of near(.4)){W.n++;if(W.hit.length<6)W.hit.push([T,o.id,o.k,a.id,a.state,x.toFixed(2),z.toFixed(2),Math.hypot(a.rx-x,a.ry-z).toFixed(2)].join(' '))}}
  for(const k of W.held.keys())if(!now.has(k))W.held.delete(k)}
 return W}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in F:
   for n in range(len(SEEDS)):
    p=b.new_page(viewport={'width':240,'height':240});p.set_default_timeout(400000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
    try:
      p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1&seed='+str(SEEDS[n]),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.evaluate('k=>enterFloor(k).then(()=>0)',f)
      p.evaluate('async()=>{for(let i=0;i<900&&!(People6.live?.on&&Life20.center6?.poses?.length);i++)await new Promise(r=>setTimeout(r,100))}')
      for t in range(0,SEC,20):r=p.evaluate(JS,[t,t+20])
      no=bool(r['stuck'] or r['n'] or er);bad+=no;print(f,SEEDS[n],'불합격' if no else '합격','마당 사람 가장 많이',r['most'],'· 30초 갇힘',len(r['stuck']),'· 가장 오래 선 초',round(r['longest'],1),'· 겹침',r['n'],'· 오류',er[:2],flush=True)
      for q in r['stuck'][:8]:print('   갇힘',q[:400])
      for q in r['hit']:print('   겹침',q)
    except Exception as e:print(f,'실패',str(e)[:300],er[:2],flush=True);bad+=1
    p.close()
  b.close()
sys.exit(1 if bad else 0)
