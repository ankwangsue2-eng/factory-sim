"""깃허브 시험 컴퓨터에서 한 층을 열어 사진과 오류를 남김.
  python3 tools/ci_shoot.py <층|밖> <나올 폴더> [주소 뒤 ?people=1]
서버(python3 -m http.server 8977, lab/gpt 에서)가 떠 있어야 함. 층마다 전체 1장 + 가까이 15장(서→동 5칸 × 북→남 3줄, 북쪽이 위), 오류·메모리·층 여는 시간은 <층>.json"""
import sys,json,time,os
from playwright.sync_api import sync_playwright
fl,out=sys.argv[1:3];Q=sys.argv[3] if len(sys.argv)>3 else '?people=1';os.makedirs(out,exist_ok=True)
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
R={'층':fl,'오류':[],'경고':[],'사진':[]};P=lambda *a:print(*a,flush=True)
exe=os.environ.get('CHROME_EXE')
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--js-flags=--expose-gc','--enable-precise-memory-info'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
  p.on('pageerror',lambda e:R['오류'].append(str(e)[:300]))
  p.on('console',lambda m:R['오류' if m.type=='error' else '경고'].append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
  p.on('response',lambda r:R['오류'].append(f'{r.status} {r.url[-90:]}') if r.status>=400 else None)
  t=time.time()
  try:
    p.goto(f'http://127.0.0.1:8977/a26/index.html{Q}',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');R['처음 여는 초']=round(time.time()-t)
    p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    snap=lambda n:(p.screenshot(path=f'{out}/{fl}_{n}.jpg',type='jpeg',quality=78),R['사진'].append(n))
    go=lambda x,y,z,a,e,h,ms=2500:(p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[x,y,z,a,e,h]),p.wait_for_timeout(ms),p.evaluate('()=>{dirty=true}'),p.wait_for_timeout(500))
    if fl=='밖':
      p.wait_for_timeout(9000);snap('처음')
      for i in range(8):
        a=i*3.14159/4;go(290,30,0,a,.35,190,5000);snap(f'둘레{i+1}')
      for n,(x,z,h) in {'정문':(290,72,50),'길':(290,100,45),'정류장':(262,92,30),'옥상':(290,0,90)}.items():go(x,1 if n!='옥상' else 85,z,.3,.8,h,6000);snap(n)
    else:
      t=time.time();p.evaluate('async k=>{await enterFloor(k)}',fl)
      p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');R['층 여는 초']=round(time.time()-t)
      p.wait_for_timeout(2500);y=p.evaluate('()=>readPose()[1]')
      if fl=='B2':
        snap('발렛첫화면')
        for i in range(8):go(306.9,1,-45.9,-.42,.84,45,14000);snap(f'발렛{i+1}')
        for n,q in {'맡김':(305,1,-56,-.5,.7,18),'돌려줌':(306.5,1,-49,-.5,.7,18),'정산대':(309,1,-35.5,-.42,.8,18)}.items():
          for i in range(3):go(*q,9000);snap(f'발렛_{n}{i+1}')
      p.evaluate('()=>{try{for(let i=0;i<300;i++)Life20.advance(.1)}catch(e){}dirty=true}');p.wait_for_timeout(600)
      go(307,y,0,0,1.2,175);snap('전체')
      n=0
      for z in (-40,-8,24):
        for x in (266,287,307,327,348):n+=1;go(x,y,z,0,1.0,46,1600);snap(f'칸{n:02d}')
      # 동작 가까이: 하는 일마다 한 사람을 골라 0.45초 간격 여섯 장을 한 장으로 이어 붙임(팔·문·손이 이상하지 않은지 눈으로 보는 용)
      if p.evaluate("()=>!!(window.Life20?.roster?.length)"):
        from PIL import Image;import io
        for name,states in {'계산':['pay','xSale'],'포장':['bag','xSale'],'앉기':['sit'],'먹기':['eat'],'승강기':['gate'],'주문':['order','xMach'],'문':['xPass','xDoor','door']}.items():
          who=p.evaluate("([S,k])=>{for(let i=0;i<250;i++){const l=Life20.roster.filter(a=>S.includes(a.state)&&a.x!=null);if(l.length)return l[~~(l.length*k)].id;Life20.advance(.1)}return null}",[states,.5])
          if who is None:continue
          q=p.evaluate("k=>{const a=Life20.roster.find(a=>a.id===k);return [a.x,a.z]}",who);ims=[]
          for i in range(6):
            p.evaluate("a=>{finishInertia();armed=false;view=-2;setPose(a);Life20.advance(.3);dirty=true}",[q[0],y+.2,q[1]+.3,.35,.95,4.6]);p.wait_for_timeout(260)
            ims.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=85))).convert('RGB').resize((390,844)).crop((0,150,390,700)))
          S=Image.new('RGB',(1170,1100))
          for i,m in enumerate(ims):S.paste(m,(i%3*390,i//3*550))
          S.save(f'{out}/{fl}_동작_{name}.jpg',quality=84);R['사진'].append('동작_'+name)
      # 찍을 자리 표(회의 1 결정, 12/26): tools/shots/*.json = [{"층":"8F","x":301.2,"z":-12.4,"폭":3,"행동":"침대 누워 보기","시각":42.0,"각도":0.35}] → 0.4초 간격 6장을 한 장으로
      import glob
      want=[(os.path.basename(f)[:-5],q) for f in sorted(glob.glob('tools/shots/*.json')) for q in json.load(open(f)) if q.get('층')==fl]
      if want:
        from PIL import Image;import io
        # 시각 = 층에 들어간 순간부터 잰 게임 초. 앞 사진 때문에 시계가 지나가므로 쪽을 새로 열고, 겹쳐서 놓친 줄은 다시 열어 찍음(세 번까지)
        left=[(k,src,q) for k,(src,q) in enumerate(sorted(want[:160],key=lambda v:v[1].get('시각') or 0))]
        for 번 in range(3):
          if not left:break
          p.goto(f'http://127.0.0.1:8977/a26/index.html{Q}',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
          p.evaluate('async k=>{await enterFloor(k)}',fl);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}')
          late=[]
          for k,src,q in left:
            t0=float(q.get('시각') or 0);now=p.evaluate("()=>Life20.stats().time||0")
            if t0 and now>t0+.6 and 번<2:late.append((k,src,q));continue
            if t0:p.evaluate("t=>{for(let i=0;i<9000&&Life20.stats().time<t;i++)Life20.advance(.1)}",t0)
            ims=[]
            for i in range(6):
              p.evaluate("a=>{finishInertia();armed=false;view=-2;setPose(a);Life20.advance(.4);dirty=true}",[q['x'],y+.6,q['z'],q.get('각도',.35),.85,max(2,q.get('폭',3))*2.16]);p.wait_for_timeout(240)
              ims.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=85))).convert('RGB').resize((390,844)).crop((0,150,390,700)))
            S=Image.new('RGB',(1170,1100))
            for i,m in enumerate(ims):S.paste(m,(i%3*390,i//3*550))
            S.save(f"{out}/{fl}_표_{src}_{k:03d}.jpg",quality=84);R.setdefault('찍은 표',[]).append([k,src,q.get('행동')])
          left=late
      R['수']=p.evaluate("()=>{try{const s=Life20.stats();return {보임:s.visible,세모:s.triangles,그리기:s.calls}}catch(e){return null}}")
    R['메모리']=p.evaluate("()=>{gc?.();const i=R.info;return {MB:Math.round(performance.memory.usedJSHeapSize/1e6),geo:i.memory.geometries,tex:i.memory.textures,세모:i.render.triangles,속:(window.B5?.quality?.errors||[]).length}}")
  except Exception as e:R['오류'].append('멈춤: '+str(e)[:300])
  b.close()
json.dump(R,open(f'{out}/{fl}.json','w'),ensure_ascii=False,indent=1);P(json.dumps(R,ensure_ascii=False))
