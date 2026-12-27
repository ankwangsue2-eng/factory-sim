"""사람 동작 가까이 찍기(깃허브용): python3 tools/people_look.py <나올 폴더> <장면.json> <층> [이름에 든 글자] [주소뒤 ?people=1]
장면: {"층","이름","고름"(사람 a·엔진 s 를 보는 식),"폭","각","높","따라":0 이면 카메라 고정,"자리":[x,z]} → 0.4초 간격 6장을 한 장으로.
사이사이는 1/30초로 나눠 관절을 풀어 손·짐이 실제처럼 이어짐. 서버(8977, lab/gpt)가 떠 있어야 함"""
import sys,json,time,os,io
from playwright.sync_api import sync_playwright
from PIL import Image
out,sc,fl=sys.argv[1:4];pick=sys.argv[4] if len(sys.argv)>4 else '';Q=sys.argv[5] if len(sys.argv)>5 else '?people=1';os.makedirs(out,exist_ok=True)
S=[q for q in json.load(open(sc)) if q['층']==fl and pick in q['이름']];port='8977';exe=os.environ.get('CHROME_EXE')
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36';err=[];t=time.time()
if 1:
 with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(400000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' or '[사람]' in m.text else None)
  p.goto(f'http://127.0.0.1:{port}/a26/index.html{Q}',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  p.evaluate('async k=>{await enterFloor(k)}',fl);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}')
  p.wait_for_timeout(1500);print('열림',round(time.time()-t),flush=True);y=p.evaluate('()=>readPose()[1]')
  p.evaluate('''()=>{const L=Life20,go=L.advance.bind(L);L.advance=()=>{};window.G6={go(sec){const e=People6.live,buf=new Float32Array(400);for(let i=0,n=Math.round(sec*30);i<n;i++){go(1/30);for(const a of e.control.latest)try{e.batch.solve(a,e.sim.clock,buf,0,null)}catch(x){}}},fast(sec){for(let i=0;i<sec*10;i++)go(.1)}}}''')
  p.evaluate('()=>G6.fast(20)')
  for q in S:
   who=None
   if '자리' in q:pos=q['자리'];p.evaluate('q=>{const s=People6.live.sim;(new Function("s",q||""))(s)}',q.get('준비'))
   else:
    who=p.evaluate('''([f,d])=>{const s=People6.live.sim,g=new Function('a','s','return '+f),h=d&&new Function('a','s',d);for(let i=0;i<2400;i++){const l=s.active.filter(a=>a.f&&a.rx!=null&&g(a,s));if(l.length){const a=l[0];h&&h(a,s);return a.id}G6.fast(.1)}return null}''',[q['고름'],q.get('준비')])
    if who is None:err.append(q['이름']+' 못 찾음 '+p.evaluate('()=>{const n={};for(const a of People6.live.sim.active){const k=a.role+" "+a.state;n[k]=(n[k]||0)+1}return JSON.stringify(n)}')[:700]);continue
   ims=[];pose=None
   if who:print(q['이름'],p.evaluate('k=>{const a=People6.live.sim.roster[k-1],j=a.chair>=0?a.chair:a.exitChair;return JSON.stringify({id:a.id,state:a.state,x:+(a.rx-260).toFixed(2),y:+(18-a.ry).toFixed(2),chair:j,c:a.f.src.chairs[j],play:a.play6?.name||null})}',who),flush=True)
   for i in range(6):
    if who and (pose is None or q.get('따라',1)):pos=p.evaluate('k=>{const a=People6.live.sim.roster[k-1];return [a.rx,a.ry]}',who)
    pose=[pos[0],y+q.get('눈',.6),pos[1],q.get('각',.35),q.get('높',.95),q.get('폭',4.2)]
    if i==0:p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',pose);p.wait_for_timeout(2600)
    else:p.evaluate('g=>G6.go(g)',q.get('간격',.4));
    if who and q.get('따라',1):pos=p.evaluate('k=>{const a=People6.live.sim.roster[k-1];return [a.rx,a.ry]}',who);pose[0],pose[2]=pos
    p.evaluate('a=>{setPose(a);dirty=true}',pose);p.wait_for_timeout(500)
    ims.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB').resize((390,844),Image.LANCZOS).crop((0,150,390,700)))
   M=Image.new('RGB',(1170,1100))
   for i,m in enumerate(ims):M.paste(m,(i%3*390,i//3*550))
   n=f"{out}/{fl}_{q['이름']}.jpg";M.save(n,quality=88);print(n,round(time.time()-t),flush=True)
  b.close()
open(f'{out}/{fl}_{pick}.txt','w').write(json.dumps({'오류':err[:20],'걸림':round(time.time()-t)},ensure_ascii=False))
print('오류',err[:8],'걸림',round(time.time()-t),flush=True)
