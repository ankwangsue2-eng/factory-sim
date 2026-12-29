"""2층 보석·시계 매장에서 손님이 유리장 위로 건네받는 순간(반지·시계 끼워 보기)을 기다려 찍음(깃허브용): python3 tools/case_people.py <나올 폴더>
또 두 매장에서 손이 유리장 속(장 네모 안이면서 유리 윗면보다 낮음)에 들어간 때를 셈. 있으면 끝값 1"""
import sys,os,io
from PIL import Image
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);err=[]
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
RUN="""([sec,want])=>{const s=People6.live.sim,G=6,fx=Shops26.data['2F'].fx.filter(f=>/^주얼리/.test(f.s)&&/^(case2|discGlass)$/.test(f.k));const S=window.CASE29??={bad:[],seen:{},n:0}
 const jewel=(x,z)=>(x>262&&x<279||x>321&&x<338)&&z>-7&&z<13
 for(let i=0;i<sec*15;i++){Life20.advance(1/15);S.n++
  for(const a of s.active){if(a.role!=='guest')continue;const C=S.count??={};if(a.o35?.u&&!a.o35.friend){const k='입어 보기 '+a.o35.u.kind;(C[k]??=new Set()).add(a.o35.u)}if(a.v36?.task==='체험')(C['체험 '+a.v36.u?.shop?.r?.[1]]??=new Set()).add(a.id)
   if(!jewel(a.rx??a.x,a.ry??a.y))continue;(C['보석 매장 손님']??=new Set()).add(a.id);if(a.reach6?.tip&&a.reach6.k>.6)(C['보석 매장에서 손 뻗음']??=new Set()).add(a.id)
   const h=a.reach6;if(h?.tip&&h.k>.6){const x=a.rx??a.x,z=a.ry??a.y,H=a.stature||1,c=Math.cos(a.ra),q=Math.sin(a.ra),t=h.tip,X=x+(c*t[0]+q*t[2])*H,Y=t[1]*H,Z=z+(c*t[2]-q*t[0])*H
    for(const f of fx){const dx=X-260-f.x,dy=18-Z-f.y,u=dx*Math.cos(f.a)+dy*Math.sin(f.a),v=dx*Math.sin(f.a)-dy*Math.cos(f.a),lo=f.L[0][2],inn=/^disc/.test(f.k)?Math.hypot(dx,dy)<f.w/2-.03:Math.abs(u)<f.w/2-.05&&Math.abs(v)<f.d/2-.1
     if(inn&&Y<f.h-.03&&Y>lo-.1){const k=a.id+f.x;if(!S.seen[k]){S.seen[k]=1;S.bad.push([a.id,+X.toFixed(2),+Y.toFixed(2),+Z.toFixed(2),f.h,a.o35?.pose||a.v36?.task||a.state,a.moment17?1:0])}}}}
   if(want&&(want==='손'&&a.reach6?.tip&&a.reach6.k>.8&&!S.shot?.[a.id]||a.o35&&!a.o35.friend&&a.o35.u?.phase===want||a.v36&&a.v36.task===want))return {id:a.id,x:a.rx??a.x,z:a.ry??a.y,a:a.ra,일:a.o35?.u?.phase||a.v36?.task||a.state,shot:(S.shot??={})[a.id]=1}}}
 return null}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(400000);p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.goto('http://127.0.0.1:8977/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.evaluate('async k=>{await enterFloor(k)}','2F')
  p.evaluate('async()=>{for(let i=0;i<900&&!(window.People6?.live?.on);i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(5000);p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  y=p.evaluate('()=>readPose()[1]');I=[]
  for want in ('손','손','손'):
    r=None
    for _ in range(30):
      r=p.evaluate(RUN,[20,want])
      if r:break
    print(want,r,flush=True)
    if not r:continue
    p.evaluate(RUN,[.2,None]);r2=p.evaluate("id=>{const a=[...People6.live.sim.active].find(a=>a.id===id);return a&&{x:a.rx??a.x,z:a.ry??a.y,a:a.ra}}",r['id']) or r
    for da in (.9,-.9):
      p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[r2['x'],y,r2['z'],r2['a']+da,.5,4.2]);p.wait_for_timeout(1500);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(400);I.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=88))).convert('RGB').resize((470,1017)))
  p.evaluate(RUN,[60,None]);R=p.evaluate('()=>({...CASE29,count:Object.fromEntries(Object.entries(CASE29.count).map(([k,v])=>[k,v.size]))})');b.close()
if I:
  W=Image.new('RGB',(470*len(I),1017));[W.paste(m,(470*i,0)) for i,m in enumerate(I)];W.save(out+'/2F_유리장_사람.jpg',quality=86)
print('셈',R['count']);print('본 장면',round(R['n']/15),'초 · 손이 유리장 속',len(R['bad']),'건',R['bad'][:12]);print('화면 오류',err[:5]);sys.exit(1 if err or R['bad'] else 0)
