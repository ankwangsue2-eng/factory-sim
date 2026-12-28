"""문을 여닫는 순간을 연속으로 찍음: python3 tools/people_door_shot.py <나올 폴더> <층> "<이름>:<문 이름이나 card>:<꺾음>:<높이각>:<화면 높이>:<a|b|c>,..." [포트 8977]
  a = 자동문이 막 열릴 때부터 0.3초마다 6장 · d = 같은 때부터 0.5초마다 9장 · e = 0.5초마다 5장(열림→지나감) 뒤 사람이 다 지나가면 닫히는 4장 · b = 직원이 카드문 앞에 섰을 때부터 0.6초마다 9장 · c = 카드문이 다 열린 때부터 0.6초마다 9장. 크롬은 CHROME_EXE, 문 이름은 lab/people/floors/<층>.json 의 F.doors[].live(없으면 번호)"""
import sys,time,os,io,json,math
from PIL import Image
from playwright.sync_api import sync_playwright
out,fl,jobs=sys.argv[1:4];port=sys.argv[4] if len(sys.argv)>4 else '8977';os.makedirs(out,exist_ok=True);bad=[]
DO=json.load(open(os.path.join(os.path.dirname(__file__),'../lab/people/floors/'+fl+'.json')))['F']['doors']
C={'a':'q.goal&&q.v>0&&q.v<.2','d':'q.goal&&q.v>0&&q.v<.2','e':'q.goal&&q.v>0&&q.v<.2','b':"q.user&&q.user.state==='xWay'&&q.user.hands7&&q.user.slide7!==true",'c':"q.user&&q.th.some(v=>v>1.5)&&q.user.state==='xWay'"}
P=lambda *a:print(*a,flush=True)
JS='''()=>{window.E7=()=>People6.live;paused=true;window.step7=dt=>{for(let t=0;t<dt-1e-6;t+=.05)Life20.advance(Math.min(.05,dt-t))};
window.look7=(x,z,a,e,h)=>{const q=readPose();q[0]=x;q[2]=z;q[3]=a;q[4]=e;q[5]=h;finishInertia();armed=false;view=-2;setPose(q);dirty=true};
window.way7=(i,c)=>{const W=E7().sim.ways,q=W.all.find(q=>q.i===i);window.Q7=q;window.U7=null;const F=new Function('q','W','S','return '+c);for(let t=0;t<16000;t++){if(F(q,W,E7().sim))return [q.x,q.z,q.n,E7().sim.clock];Life20.advance(.05)}return null}}'''
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':480,'height':480},device_scale_factor=1.5);p.set_default_timeout(300000)
  p.on('pageerror',lambda e:P('!! JS',str(e)[:300]));p.on('console',lambda m:P('!!',m.type,m.text[:400]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'Canvas2D' not in m.text else None)
  t=time.time();p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
  p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}');p.evaluate("async f=>{await enterFloor(f)}",fl)
  p.evaluate('async()=>{for(let i=0;i<1800&&!People6?.live?.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(2500);P(fl,'열림',round(time.time()-t),'초');p.evaluate(JS);p.evaluate('()=>step7(3)')
  P('문짝 부품',p.evaluate('()=>{const w=E7().sim.ways;return [!!w,!!w?.view,w?.all.length]}'))
  no=p.evaluate("()=>{const w=E7().sim.ways;return w.all.filter(q=>q.kind!=='held'&&!(w.view?.shows(q)>=0)).map(q=>q.i+' '+q.kind+' '+(q.live||''))}");P('화면에 못 이은 문',no);bad+=no
  for j in jobs.split(','):
    n,i,off,el,h,c=j.split(':');i=next(q['i'] for q in DO if i in(q['kind'],q.get('live'),str(q['i'])))
    LIVE=os.environ.get('LIVE')  # LIVE=1: 멈추지 않고 게임이 저절로 도는 그대로(폰과 같은 길) 기다렸다가 0.7초마다 찍음. 멈춰 놓고 한 걸음씩 돌리는 길과 그림이 다를 수 있어서(15층)
    if LIVE:
      x0=next(q for q in DO if q['i']==i);p.evaluate('a=>{paused=false;look7(...a)}',[x0['x'],x0['z'],math.atan2(x0['n'][0],x0['n'][1])+float(off),float(el),float(h)])
      r=p.evaluate('''async([i,c])=>{const W=E7().sim.ways,q=W.all.find(q=>q.i===i);window.Q7=q;window.U7=null;const F=new Function('q','W','S','return '+c);for(let t=0;t<2400;t++){if(F(q,W,E7().sim))return [q.x,q.z,q.n,E7().sim.clock];dirty=true;await new Promise(r=>setTimeout(r,50))}return null}''',[i,C[c]])
    else:r=p.evaluate('a=>way7(...a)',[i,C[c]])
    P(n,r)
    if not r:bad.append(n);continue
    x,z,N,_=r;p.evaluate('a=>look7(...a)',[x,z,math.atan2(N[0],N[1])+float(off),float(el),float(h)]);m=6 if c=='a' else 9;dt7=.3 if c=='a' else .5 if c in 'de' else .6;S=Image.new('RGB',(1500,500*(m//3)))
    seen=0
    for k in range(m):
      if LIVE:p.wait_for_timeout(450)
      else:p.evaluate('()=>{dirty=true}');p.wait_for_timeout(500);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(250)
      S.paste(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB').resize((500,500)),(k%3*500,k//3*500))
      P('  ',k,p.evaluate('()=>{const q=Q7,w=E7().sim.ways;const a=window.U7??=q.user;return [a&&[((a.rx-q.x)*q.u[0]+(a.ry-q.z)*q.u[1]).toFixed(2),((a.rx-q.x)*q.n[0]+(a.ry-q.z)*q.n[1]).toFixed(2),a.state],q.v.toFixed(2),q.th.map(v=>+v.toFixed(2)),E7().sim.clock.toFixed(1)]}'))
      seen=max(seen,p.evaluate('()=>E7().sim.ways.view?.shows(Q7)??-1'))
      # 그 장에 문짝 그림이 실제로 어디 있나(엔진 값 말고): 뗀 조각 가운데 '상자'들이 지금 그림 자리표에서 열린 자리/닫힌 자리 어느 쪽인지
      P('     그림',p.evaluate('''()=>{const V=E7().sim.ways.view,o=V?.list?.find(o=>o.q===Q7);if(!o)return 'list 에 없음';const r=o.r;if(!r)return {v:o.v,how:o.d?'게임문 '+o.d.id+' open '+o.d.open:'다른 방식'};let open=0,shut=0,lost=0,vert=0;const eq=(A,i,B)=>Math.abs(A[i+12]-B[12])<2e-4&&Math.abs(A[i+13]-B[13])<2e-4&&Math.abs(A[i+14]-B[14])<2e-4;const names={};for(const p of r.parts){if(p.ids||p.whole){vert++;continue}const m=p.bank.mesh,A=m.instanceMatrix.array;names[m.name+' '+m.count+(m.visible?'':' 안보임')+(m.parent?'':' 장면밖')]=1;let f=0;for(let i=0;i<m.count;i++){if(eq(A,i*16,p.now)&&p.now!==p.C){f=1;break}if(eq(A,i*16,p.C)){f=2;break}}f===1?open++:f===2?shut++:lost++}return {v:+(+o.v).toFixed(2),th:r.th&&r.th.map(v=>+v.toFixed(2)),상자_열린자리:open,상자_닫힌자리:shut,상자_없음:lost,꼭짓점조각:vert,묶음:Object.keys(names)}}'''))
      if LIVE:continue
      if c=='e' and k>=4:
        # 닫힘까지: 다섯 장 뒤에는 문 가까이(1.1 m) 그려진 몸이 없어질 때까지 흘려보내고(길어야 25초), 뒤에 오는 사람 때문에 다시 열리지 않게 감지만 꺼 둔 채 닫히는 것을 찍음(사람이 문턱에 오면 엔진이 스스로 다시 엶)
        if k==4:p.evaluate('''()=>{const q=Q7,S=E7().sim,near=()=>S.active.some(a=>a.f===q.f&&Math.abs((a.rx-q.x)*q.n[0]+(a.ry-q.z)*q.n[1])<1.1&&Math.abs((a.rx-q.x)*q.u[0]+(a.ry-q.z)*q.u[1])<q.w/2+.4);for(let t=0;t<500&&near();t++)Life20.advance(.05);window.shut7=()=>{if(!near()){q.seen=-99;q.goal=0;q.goalT=0}}}''')
        p.evaluate('''d=>{for(let t=0;t<d-1e-6;t+=.05){shut7();Life20.advance(.05)}}''',.45)
      else:p.evaluate('d=>step7(d)',dt7)
    S.save(f'{out}/{fl}_문_{n}'+('_저절로' if LIVE else '')+'.jpg',quality=86)
    if LIVE:p.evaluate('()=>{paused=true}')
    if seen<1:bad.append(n+' 화면에서 안 열림')
  b.close()
P('잘못',bad);sys.exit(1 if bad else 0)
