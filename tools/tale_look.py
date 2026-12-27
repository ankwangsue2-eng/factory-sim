"""건물 장면(tales41) 보기: python3 tools/tale_look.py <나올 폴더> '<json 목록>'
 [{"이름":"G16","층":"3F","id":16,"n":0,"t":[초..],"보기":[[각,높,폭],..],"따라":[사람번호..] 또는 "자리":[x,z],"눈":.9,"js":"볼 식"},..]  t=장면 시작부터 초"""
import sys,json,time,os,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
out=sys.argv[1];Q=json.loads(sys.argv[2]);os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');err=[];t0=time.time();cur=None
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':360,'height':420},device_scale_factor=2);p.set_default_timeout(400000)
  p.on('pageerror',lambda e:err.append(str(e)[:400]));p.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' or '[사람]' in m.text else None)
  p.goto(f"http://127.0.0.1:{os.environ.get('PT','8977')}/a26/index.html?people=1&at=13:00",wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  for q in Q:
   try:
    fl=q['층'];name=q['이름']
    if fl!=cur:
      p.evaluate('async k=>{await enterFloor(k)}',fl);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(1500);y=p.evaluate('()=>readPose()[1]');p.evaluate("()=>{Day33.speed=0}");cur=fl
    R=p.evaluate("([id,k])=>{const T=MomBLD.tales41;return [...T.cabs(Day33).rows,...T.fixed].filter(r=>r.id===id&&r.k===k).map(r=>[r.t,r.from,r.to])}",[q['id'],fl]);print(name,fl,'장면표',R,flush=True)
    if q.get('js'):print(p.evaluate('f=>JSON.stringify((new Function("return "+f))())',q['js']),flush=True)
    if not R:continue
    base=R[q.get('n',0)][0];V=q.get('보기') or [[.9,.75,5]];pos=q.get('자리') or [313,-52.9];rows=[[] for _ in V]
    for i,t in enumerate(q['t']):
      p.evaluate('async m=>{Day33.seek(m);for(let i=0;i<200&&Math.abs((MomBLD.at41??0)-m)>.05;i++){dirty=true;await new Promise(r=>setTimeout(r,50))}}',base+t*.3);p.wait_for_timeout(200)
      L=p.evaluate('()=>MomBLD.now41.map(v=>v.slice())')
      if q.get('따라'):
        F=[v for v in L if v[1] in q['따라']]
        if F:pos=[sum(v[3] for v in F)/len(F),sum(v[4] for v in F)/len(F)]
      print(t,len(L),[v[1:] for v in L if not q.get('따라') or v[1] in q['따라']][:6],flush=True)
      for j,v in enumerate(V):
        p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[pos[0],y+q.get('눈',.9),pos[1],*v]);p.wait_for_timeout(700 if i else 1800);m=Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB').resize((360,420),Image.LANCZOS);ImageDraw.Draw(m).text((5,5),f'{t:.1f}',fill='red');rows[j].append(m)
    for j,r in enumerate(rows):
      c=4;M=Image.new('RGB',(360*c,420*((len(r)+c-1)//c)));[M.paste(m,(i%c*360,i//c*420)) for i,m in enumerate(r)];M.save(f'{out}/{name}_{j}.jpg',quality=86)
   except Exception as e:print('실패',q.get('이름'),str(e)[:500],flush=True)
  b.close()
print('오류',list(dict.fromkeys(err))[:8],'걸림',round(time.time()-t0),flush=True)
