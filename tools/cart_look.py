"""짐수레가 지나가는 때로 가서 사람이 뚫고 지나가나: python3 tools/cart_look.py <층,…> [초=45]
화면이 그리는 수레(앞·뒤 두 점)와 미는 직원에서, 서 있거나 걷는 사람까지의 거리를 0.31초마다 잼. 0.42 m 아래면 뚫은 것. out/수레_층_n.jpg"""
import sys,os,json
from playwright.sync_api import sync_playwright
fl=sys.argv[1].split(',');sec=float(sys.argv[2]) if len(sys.argv)>2 else 45;os.makedirs('out',exist_ok=True)
GO=r'''([n,cam])=>{const L=People6.live,f=L.sim.frames[L.key],S=supply33.cart34;let hit=0,seen=0,min=9,w=[],at=null;for(let i=0;i<n;i++){S9.go(.3);const p=S.frame(L.key);if(!p||!Number.isFinite(p.x+p.z))continue;seen++;at=[p.x,p.z];const s=Math.sin(p.yaw),c=Math.cos(p.yaw),Q=[[p.x+s*.2,p.z+c*.2],[p.x-s*.2,p.z-c*.2],[p.wx,p.wz]];
 for(const a of L.sim.active)if(a.f===f&&!a.ride6&&!a.wc33&&Number.isFinite(a.rx))Q.forEach((q,k)=>{const d=Math.hypot(a.rx-q[0],a.ry-q[1]);if(d<min)min=d;if(d<.42){hit++;if(w.length<6)w.push([+d.toFixed(2),k<2?'수레':'직원',a.id,a.role,a.state,+(L.sim.clock).toFixed(1)])}})}
 if(at&&cam){finishInertia();armed=false;view=-2;setPose([at[0],readPose()[1],at[1],.35,.8,7]);dirty=true}return {hit,seen,min,w,at}}'''
SET=r'''()=>{const L=Life20,D=window.Day33,go=L.advance.bind(L),day=D?.advance?.bind(D);L.advance=()=>{};if(D)D.advance=()=>{};window.S9={go:dt=>{day?.(dt);go(dt)}}}'''
bad=0
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in fl:
    er=[];p=b.new_page(viewport={'width':390,'height':640},device_scale_factor=1.5);p.set_default_timeout(600000);p.on('pageerror',lambda e:er.append(str(e)[:200]))
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.evaluate('async()=>{for(let i=0;i<900&&!window.People6?.live?.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(2500);p.evaluate(SET);p.evaluate('()=>{for(let i=0;i<20;i++)S9.go(.3)}')
    t=p.evaluate('()=>{const S=supply33.cart34,r=S.rows.filter(r=>r.level===People6.live.key&&r.home>supply33.now).sort((a,b)=>a.beg-b.beg)[0];if(!r)return null;if(r.beg-.2>supply33.now)supply33.sync(r.beg-.2);return [supply33.now,r.beg,r.home]}')
    if not t:print('못 잼',f,'남은 수레 시간표 없음',p.evaluate('()=>JSON.stringify([supply33.now,supply33.cart34.rows.map(r=>[r.level,r.beg|0,r.home|0])])'),flush=True);p.close();bad+=1;continue
    R=[]
    for i in range(int(sec/4.5)):
      R.append(p.evaluate(GO,[15,i in(1,3,5)]))
      if i in(1,3,5) and R[-1]['at']:p.wait_for_timeout(1500);p.screenshot(path=f'out/수레_{f}_{i}.jpg',type='jpeg',quality=85)
    h=sum(r['hit'] for r in R);s=sum(r['seen'] for r in R);ok=h==0 and s>0;bad+=not ok;print('합격' if ok else '불합격',f,'수레 보인 장',s,'뚫은 수',h,'가장 가까움',round(min(r['min'] for r in R),2),json.dumps(sum([r['w'] for r in R],[])[:6],ensure_ascii=False),'시간표',t,'오류',er[:2],flush=True);p.close()
  b.close()
sys.exit(1 if bad else 0)
