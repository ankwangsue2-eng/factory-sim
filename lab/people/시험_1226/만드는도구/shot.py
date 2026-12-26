import sys,json,time
from playwright.sync_api import sync_playwright
T='/home/claude/k6/r26/T';sel=set(sys.argv[1].split(','));f=[x for x in __import__('os').listdir(T) if x.endswith('시험.html')][0]
P=lambda *a:print(*a,flush=True)
CNT="""()=>{const i=renderer.info;const r=[];for(let k=0;k<30;k++){render(1/30);r.push(jsMs)}r.sort((a,b)=>a-b);const t=performance.now();for(let k=0;k<300;k++){camera();submit()}const sub=(performance.now()-t)/300;const t2=performance.now();for(let k=0;k<300;k++)step(1/60);const st=(performance.now()-t2)/300;
 return {'단계':cur,'단계별사람':lodC.join('/'),'보임':drawn,'그리기':i.render.calls,'세모':i.render.triangles,'JS중앙ms':+r[15].toFixed(2),'인스턴스채우기ms':+sub.toFixed(3),'흐름계산ms':+st.toFixed(3),'GPU_MB':+(bytes/1e6).toFixed(1),geo:i.memory.geometries,tex:i.memory.textures,'불러오기ms':Math.round(stat.loadMs),'셰이더':i.programs.length}}"""
with sync_playwright() as w:
  b=w.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);p.set_default_timeout(120000)
  p.on('pageerror',lambda e:P('!! JS',str(e)[:600]));p.on('console',lambda m:P('콘솔',m.type,m.text[:700]) if m.type in('error','warning') and 'ReadPixels' not in m.text else None)
  p.goto('file://'+T+'/'+f+'?shot');P('ready',p.evaluate('async()=>await ready'))
  p.add_style_tag(content='#ui,#st{display:none}')
  def go(js,name,w=390,h=844):
    p.set_viewport_size({'width':w,'height':h});p.evaluate('()=>resize()')
    p.evaluate('js=>{eval(js);render(0)}',js);p.screenshot(path=f'{T}/shots/{name}.jpg',type='jpeg',quality=88)
  if 'wide' in sel:
    p.evaluate('()=>{for(let i=0;i<240;i++)step(1/30)}')
    go("only=-1;force=-1;follow=-1;Object.assign(view,{x:0,z:0,span:40,yaw:.7,pitch:.62,y:.8})",'w40');P('40m',p.evaluate(CNT))
    go("Object.assign(view,{x:1,z:0,span:12})",'w12');P('12m',p.evaluate(CNT))
    go("follow=ps.find(p=>p.mode==='walk'&&p.id==='brand').i;view.span=3;step(0)",'w3');P('3m',p.evaluate(CNT))
    p.evaluate("()=>{follow=-1;view.x=view.z=0;view.span=40}")
    for l in range(4): P('60명 모두 단계',l,p.evaluate("l=>{force=l;render(0);const i=renderer.info.render;return [i.calls,i.triangles]}",l))
    for l in (1,2,3): go("force=%d;Object.assign(view,{x:1,z:0,span:12})"%l,f'w12_L{l}')
    p.evaluate("()=>{force=-1}")
    P('사는 상태',p.evaluate("()=>{const o={};for(const p of ps)o[p.mode+'/'+p.clip]=(o[p.mode+'/'+p.clip]||0)+1;return o}"))
  # 한 명씩: 정지 자세
  one="""follow=-1;only=0;force=%d;{const p=ps[0];p.id='%s';p.mode='x';p.clip='%s';p.k=1;p.x=0;p.z=30;p.yaw=0;p.fade=1;p.t=%s;p.dist=%s;p.fu=0}blob.visible=true;Object.assign(view,{x:%s,z:30,y:%s,span:%s,yaw:%s,pitch:%s})"""
  def person(name,id,clip,t=0,dist=0,yaw=.5,span=1.9,y=.86,lod=0,pitch=.12,x=0,w=390,h=844):
    go(one%(lod,id,clip,t,dist,x,y,span,yaw,pitch),name,w,h)
  if 'one' in sel:
    for id in ['brand','desk','security','cleaner']:
      for nm,yaw in [('앞',.35),('뒤',3.5)]: person(f'{id}_{nm}',id,'walk',0,.12,yaw,1.2,y=.92,w=390,h=640)
      for l in (1,2,3): person(f'{id}_L{l}',id,'walk',0,.12,.35,1.2,y=.92,lod=l,w=390,h=640)
      person(f'{id}_idle',id,'idle',1,0,.35,1.2,y=.92,w=390,h=640)
      person(f'{id}_work',id,'work',1.45,.2,.7,1.4 if id!='cleaner' else 2.3,w=390,h=640)
  if 'walk4' in sel:
    for id in ['brand','desk','security','cleaner']:
      for k in range(4): person(f'walk_{id}_{k}',id,'walk',0,f"(SETS['{id}'][0].L.stride*{k/4+.05})",1.2,1.25,w=390,h=640)
  if 'sit' in sel:
    p.evaluate("()=>{const m=scene.children.find(o=>o.isInstancedMesh&&o!==blob);m.setMatrixAt(0,new T.Matrix4().makeTranslation(0,0,30-.02));m.instanceMatrix.needsUpdate=true}")
    for id in ['brand','desk','security']:
      for k,t in enumerate([0,.35,.65]): person(f'sit_{id}_{k}',id,'sitdown',t,0,.9,1.5,w=390,h=640)
      for nm,yaw in [('앞',.5),('옆',1.57),('뒤',3.7)]: person(f'sit_{id}_{nm}',id,'sit',1,0,yaw,1.5,w=390,h=640)
  if 'full' in sel:
    p.evaluate("()=>{scene.children.find(o=>o.isInstancedMesh&&o!==blob).visible=false}")
    for id in ['brand','desk','security','cleaner']:
      for nm,yaw in [('앞',.4),('뒤',3.6)]: person(f'w3m_{id}_{nm}',id,'walk',0,.12,yaw,3,y=.9,w=1050,h=700)
    for id in ['brand','desk','security','cleaner']:
      person(f'cu_{id}_상체',id,'work' if id!='security' else 'idle',1.45,.1,.6,.62,y=1.32 if id!='security' else 1.45,w=390,h=640)
      person(f'cu_{id}_손',id,'idle',1,0,.3,.5,y=.92 if id!='security' else 1.0,w=390,h=640)
  if 'long' in sel:
    P('오래 돌림(20분치)',p.evaluate('''()=>{const s={};let near=0,n=0,bad=0;follow=-1;only=-1;force=-1;for(let k=0;k<36000;k++){step(1/30);if(k%300===0){n++;for(const a of ps){if(!isFinite(a.x+a.z+a.yaw+a.fa+a.fb))bad++;s[a.mode]=(s[a.mode]||0)+1;for(const b of ps)if(b.i>a.i&&Math.hypot(a.x-b.x,a.z-b.z)<.4)near++}}}return {'상태합':s,'비정상값':bad,'겹친쌍/순간':+(near/n).toFixed(2)}}'''))
  if 'orig' in sel:
    p.evaluate("()=>{scene.children.find(o=>o.isInstancedMesh&&o!==blob).visible=false}")
    for id in ['brand','desk','security','cleaner']: person(f'우리_{id}',id,'idle',0,0,0,1.0,y=.86,pitch=.013,w=450,h=900)
    person('우리_desk업무','desk','work',4.65*.3,0,.32,1.0,y=.86,pitch=.013,w=450,h=900)
    p.close();o=b.new_page(viewport={'width':1000,'height':1060},device_scale_factor=2);o.set_default_timeout(120000)
    for id,act in [('brand','idle'),('desk','idle'),('security','idle'),('cleaner','idle'),('desk','work')]:
      o.goto(f'http://127.0.0.1:8977/index.html?job={id}&act={act}&lod=0');o.wait_for_function('()=>window.stats&&!document.getElementById("loading").offsetParent');o.evaluate("()=>{view.playing=false;view.time=view.active?spanSec()*.3:0;view.spin=false;repaint()}");o.wait_for_timeout(300)
      o.add_style_tag(content='#tools,#cams,#caption,#hint,#renderTag{display:none!important}')
      P('원본',id,act,o.evaluate('()=>[stats.calls,stats.tri]'));o.locator('#space').screenshot(path=f"{T}/shots/원본_{id}{'업무' if act=='work' else ''}.jpg",type='jpeg',quality=90)
  b.close()
