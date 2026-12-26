"""지하 주차장 사람 옆걸음과 차 안의 사람(깃허브용): python3 tools/people_garage.py <나올 폴더> <층…>  층마다 게임 시간 90초를 1/30초씩 돌려 재고, 달리는 차 셋을 가까이 찍음"""
import sys,os,re,json
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);err=[];bad=0;src=open('tools/people_facing.cjs').read();T=src[src.index('function tracker'):src.index('// 무엇을 하며 걷나')]
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':600},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(500000);p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.goto('http://127.0.0.1:8977/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  for f in sys.argv[2:]:
    p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(9000);p.evaluate('()=>{setPose([306,1,-30,.4,1.2,150]);dirty=true}');p.wait_for_timeout(1500)
    r=p.evaluate('''async T=>{const {hypot,atan2,sin,cos,PI,abs}=Math;const tracker=new Function('hypot','atan2','sin','cos','PI','abs',T+';return tracker')(hypot,atan2,sin,cos,PI,abs),F=B5.traffic,go=F.step.bind(F),k=tracker();let t=1e4,cars=0,empty=0,inn=0;F.step=()=>{};window.G8={go:async s=>{for(let i=0;i<s*30;i++){t+=1/30;go(t,true);if(i%4==0)await new Promise(r=>setTimeout(r,1));
       for(const a of F.crowd.list.values())k.feed(a.id,t,a.rx,a.ry,a.ra,'지하 '+['걷기','내리기','타기','계산','짐'][Math.max(0,a.mode26)]+(a.crew?' 직원':''),a.mode26===0);
       if(i%15===0)for(const c of F.stage.cars.values())if(c.live&&c.v>.3){cars++;if(!(c.in26&17))empty++}}},F};await G8.go(90);return {...k.report(5),달리는차:cars,모는사람없음:empty}}''',T)
    print(f,json.dumps(r,ensure_ascii=False),flush=True);bad+=r['건']+r['모는사람없음']
    for i in range(3):
      c=p.evaluate('i=>{const L=[...G8.F.stage.cars.values()].filter(c=>c.live&&c.v>.5);const c=L[i%Math.max(1,L.length)];return c?[c.x,c.y,c.z,c.yaw]:null}',i)
      if not c:p.evaluate('()=>G8.go(5)');continue
      p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[c[0],c[1]+.8,c[2],c[3]+[.7,-.7,.25][i],.42,4.2]);p.wait_for_timeout(2500);p.evaluate('()=>{dirty=true}');p.evaluate('()=>G8.go(.04)');p.wait_for_timeout(600);p.screenshot(path=f'{out}/{f}_차{i}.jpg',type='jpeg',quality=88);p.evaluate('()=>G8.go(3)')
  b.close()
print('오류',err[:6]);sys.exit(1 if err or bad else 0)
