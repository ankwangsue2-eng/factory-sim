"""한 장면을 시간 차례로 가까이(깃허브용): python3 tools/spot_look.py <나올 폴더> <이름> <층|OUT> '<장면 json>' [주소뒤 ?people=1]
장면: {"post":66,"길이":10.4,"u":[..]} 지하1층 붙박이 직원 | {"밖":"bike","t":[선 뒤 초..]} | {"밖":"late","t":[달린 초..]} | {"js":"참이 될 식","t":[뒤 초..]}
공통: "자리":[x,z],"눈":높이,"각","높","폭","보기":[[각,높,폭],..](여러 각도 = 줄 하나씩)"""
import sys,json,time,os,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
out,name,fl,q=sys.argv[1:5];q=json.loads(q);Q=sys.argv[5] if len(sys.argv)>5 else '?people=1';os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');err=[];t0=time.time()
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':360,'height':420},device_scale_factor=2);p.set_default_timeout(400000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' or '[사람]' in m.text else None)
  p.goto(f"http://127.0.0.1:{os.environ.get('PT','8977')}/a26/index.html{Q}",wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  y=0
  if fl!='OUT':
    p.evaluate('async k=>{await enterFloor(k)}',fl);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(1500);y=p.evaluate('()=>readPose()[1]')
    p.evaluate("""()=>{const L=Life20,go=L.advance.bind(L);L.advance=()=>{};window.G6={go(s){const e=People6.live,buf=new Float32Array(400);for(let i=0,m=Math.round(s*30);i<m;i++){go(1/30);for(const a of e.control.latest)try{e.batch.solve(a,e.sim.clock,buf,0,null)}catch(x){}}},fast(s){for(let i=0;i<s*10;i++)go(.1)},
     step(){const e=People6.live,L=[...e.sim.active].filter(a=>a.f&&a.f.key===e.key&&a.rx!=null);G6.fast(.1);e.batch.update(L,L.length,e.sim.clock,0)}}}""")
  else:
    p.wait_for_timeout(9000);p.evaluate("""()=>{const s=Street26.sim,f=Street26.people,st=s.tick.bind(s),up=f.update.bind(f);window.OA=null;f.update=(...a)=>{OA=a;return up(...a)};s.tick=()=>{};if(window.Day33)Day33.speed=0
     window.O6=(sec,dt=1/30)=>{for(let i=0,n=Math.round(sec/dt);i<n;i++){st(dt);if(OA)up(dt,{intersectsSphere:()=>true},...OA.slice(2))}}}""")
  V=q.get('보기') or [[q.get('각',.35),q.get('높',.95),q.get('폭',3.4)]];pos=q['자리'];eye=q.get('눈',.8)
  def cam(v,at):p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[at[0],y+eye,at[1],*v])
  cam(V[0],pos);p.wait_for_timeout(2500);T=q.get('t') or [];track=None
  if 'post' in q:
    ok=p.evaluate("""k=>{for(let i=0;i<6000;i++){G6.step();if((Moments17.current.report().now||[]).some(v=>v.rank===k))return i}return -1}""",q['post']);print('시작',ok,p.evaluate("()=>JSON.stringify(Moments17.current.report().now)"),flush=True);T=[u*q['길이'] for u in q.get('u',[.08,.2,.3,.42,.5,.6,.7,.85])]
  elif q.get('밖')=='bike':
    ok=p.evaluate("""g=>{for(let i=0;i<9000;i++){O6(.1,.05);const c=Street26.sim.cars.find(c=>c.job==='bike'&&c.dwell>0&&c.dwell<.6&&(!g||c.goalBLD));if(c){window.SB=c;return [i,c.x,c.z,c.yaw,c.goalBLD]}}return null}""",q.get('받기',True));print('오토바이',ok,flush=True);p.evaluate('()=>{window.T0=SB.dwell}')
  elif q.get('밖')=='late':p.evaluate('m=>Day33.seek(m)',q['분'])
  elif 'js' in q:print('찾음',p.evaluate("""f=>{const g=new Function('return '+f);for(let i=0;i<6000;i++){(window.G6?G6.step:()=>O6(.1,.05))();if(g())return i}return -1}""",q['js']),flush=True)
  if '분들' in q: # 시각을 하나씩 정해 봄. "사람"= 시간표 사람 q 를 고르는 식(없으면 자리 고정)
    T=q['분들'];p.evaluate('()=>{Day33.speed=0}') if q.get('찾기') else None;p.evaluate("()=>{Day33.speed=0;window.DQ=[];const B=MomBLD}")
    if q.get('찾기'):T=p.evaluate('f=>(new Function("return "+f))()',q['찾기']);print('시각',T,flush=True)
  rows=[[] for _ in V];now=0
  for i,t in enumerate(T):
    d=t-now;now=t
    if '분들' in q:
      p.evaluate('m=>{Day33.seek(m);dirty=true}',t);p.wait_for_timeout(700);r=p.evaluate("""f=>{const N=Day33.night36.frame(Day33.minute),k=document.body.dataset.floor,L=(N[k]||[]).map(q=>({...q}));MomBLD.crew(k,Day33.minute,L,Day33);const g=new Function('q','return '+f);const h=L.filter(g);return h.length?[h.reduce((a,q)=>a+q.x,0)/h.length,h.reduce((a,q)=>a+q.z,0)/h.length,h.length,h[0].uBLD,h[0].walk,h[0].yaw]:null}""",q.get('사람','q.sceneBLD'));print(t,r,flush=True)
      if r:pos=r[:2]
    elif q.get('밖')=='late':
      p.evaluate('([m,d])=>{const n=Math.round(d*30);for(let i=n;i>=0;i--){Day33.seek(m-i/30*.3);O6(1/30)}}',[q['분']+t*.3,max(0,min(d,1.5))]);a=p.evaluate("()=>{const a=Street26.people.lates.find(Boolean);return a&&[a.x,a.y]}") or pos;pos=a
    elif fl=='OUT':
      p.evaluate('d=>O6(d)',max(0,d));
      if q.get('밖')=='bike':
        r=p.evaluate("()=>{const a=Street26.people.drivers.get(SB.id);return [SB.dwell,a&&a.x,a&&a.y,a&&a.a,a&&a.hasBag,SB.trunk]}");print(r,flush=True)
        if q.get('따라') and r[1]:pos=[r[1],r[2]]
    else:p.evaluate('d=>{for(let i=0;i<Math.round(d*10);i++){G6.go(.1);const e=People6.live;e.batch.update(e.control.latest,e.control.latest.length,e.sim.clock,0)}}',max(0,d))
    if q.get('따라식'):
      r=p.evaluate('f=>(new Function("return "+f))()',q['따라식']);print(round(t,2),r,flush=True)
      if r:pos=r[:2]
    for j,v in enumerate(V):
      cam(v,pos);p.wait_for_timeout(900 if not i else 450);m=Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB').resize((360,420),Image.LANCZOS);ImageDraw.Draw(m).text((5,5),f'{t:.1f}',fill='red');rows[j].append(m)
  for j,R in enumerate(rows):
    c=4;M=Image.new('RGB',(360*c,420*((len(R)+c-1)//c)));[M.paste(m,(i%c*360,i//c*420)) for i,m in enumerate(R)];M.save(f'{out}/{name}_{j}.jpg',quality=86)
  if fl=='OUT':print('그리기',p.evaluate('()=>JSON.stringify(R.info.render)'))
  b.close()
print('오류',list(dict.fromkeys(err))[:6],'걸림',round(time.time()-t0),flush=True)
