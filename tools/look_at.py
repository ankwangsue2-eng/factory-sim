"""한 층에서 고른 사람을 가까이 찍기: python3 tools/look_at.py <층> <모자|휠체어|JS 조건(a=>…)> [장수=6] [보는 쪽 라디안, r1.2 = 사람 앞에서 1.2] [너비 m=2.2]
화면 고리를 멈추고 1/30초씩 진짜 순서로 돌림(scene_sheet.py 와 같은 방식). 한 줄 = 한 사람, 0.6초 간격 네 칸. out/보기_<층>_<이름>.jpg"""
import sys,json,time,os,io,base64
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
fl,what=sys.argv[1:3];n=int(sys.argv[3]) if len(sys.argv)>3 else 6;ang=sys.argv[4] if len(sys.argv)>4 else '';wide=float(sys.argv[5]) if len(sys.argv)>5 else 2.2;os.makedirs('out',exist_ok=True);exe=os.environ.get('CHROME_EXE');t0=time.time()
cond={'모자':"a=>/care|guard|valet|chef|ship/.test(a.look34?.세트?.job||'')||/Hat|cap|hat|bucket|beanie/.test(a.look34?.소품?.id||'')||a.look34?.소품?.형==='모자'",'휠체어':'a=>a.wheel36'}.get(what,what)
JS=r"""([cond,wide,ang,n,GAP,WAIT])=>{window.requestAnimationFrame=()=>0;const e=People6.live,s=e.sim,orig=e.paint;let cam=null,extra=[];e.paint=function(r,c,...x){cam=c;extra=x;return orig.call(this,r,c,...x)};finishInertia();armed=false;view=-2;dirty=true;drawB5(0)
 const ok=eval(cond),wait=WAIT&&eval(WAIT),floorY=readPose()[1];const fake=new Proxy(R,{get:(o,k)=>k==='render'?()=>{}:k==='domElement'?{clientHeight:1200,height:1200}:k==='autoClear'?false:k==='info'?{autoReset:true,render:o.info.render,memory:o.info.memory}:typeof o[k]==='function'?o[k].bind(o):o[k],set:()=>true})
 function lens(x,z,h){const c=cam.clone();c.left=-h/2;c.right=h/2;c.top=h/2;c.bottom=-h/2;c.zoom=1;c.near=.1;c.far=900;c.position.set(x,floorY+300,z+1);c.up.set(0,1,0);c.lookAt(x,floorY,z);c.updateProjectionMatrix();c.updateMatrixWorld(true);return c}
 const G=window.LK={seen:new Set,step:(dt,x,z,h)=>{Day33?.advance?.(dt);Life20.advance(dt);orig.call(e,fake,lens(x,z,h),...extra)}}
 for(let i=0;i<240;i++)G.step(1/15,300,-14,150)
 const list=()=>[...s.active].filter(a=>a.f&&a.f.key===e.key&&a.rx!=null&&ok(a));G.count=()=>list().length
 G.next=()=>{const kinds=a=>(a.look34?.소품?.id||'')+a.body6;const L=list().filter(a=>!G.seen.has(a.id));L.sort((a,b)=>(G.k?.has(kinds(a))?1:0)-(G.k?.has(kinds(b))?1:0));const a=L[0];if(!a)return null;G.seen.add(a.id);(G.k||=new Set).add(kinds(a));const out=[]
  for(let u=0;u<4;u++){for(let i=0;i<GAP&&a.f;i++)G.step(1/30,a.rx,a.ry,12);for(let i=0;i<1800&&a.f&&wait&&!wait(a);i++)G.step(1/30,a.rx,a.ry,12);if(!a.f)break;const w=ang===''?a.ra+.6:ang[0]==='r'?a.ra+(+ang.slice(1)):+ang;e.control.locked=[...e.control.latest];setPose([a.rx,floorY+.1,a.ry,w,.95,wide]);view=-2;drawB5(0);drawB5(0)
   const c=R.domElement,k=document.createElement('canvas'),m=Math.min(c.width,c.height);k.width=k.height=460;const t=k.getContext('2d');t.imageSmoothingQuality='high';t.drawImage(c,(c.width-m)/2,(c.height-m)/2,m,m,0,0,460,460);out.push(k.toDataURL('image/jpeg',.92));e.control.locked=null}
  return {out,id:a.id,role:a.role,state:a.state,body:a.body6,hat:a.look34?.소품?.id||'',hair:a.look34?.머리?.원형||'',face:a.look34?.얼굴||'',job:a.look34?.세트?.job||'',carry:(a.carry6||[]).map(q=>q.kind+'/'+q.how),bag:a.look34?.가방?.id||'',x:a.rx,z:a.ry}}
 return list().length}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':480,'height':480},device_scale_factor=1.5);p.set_default_timeout(400000);err=[]
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' or '[사람]' in m.text or '옷본' in m.text else None)
  p.goto(f"http://127.0.0.1:{os.environ.get('PT','8977')}/a26/index.html?people=1"+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.evaluate('async k=>{await enterFloor(k)}',fl);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(1500)
  print('맞는 사람',p.evaluate(JS,[cond,wide,ang,n,int(os.environ.get('GAP','18')),os.environ.get('WAIT','')]),'열림',round(time.time()-t0),flush=True);rows=[]
  while len(rows)<n:
    r=p.evaluate('()=>LK.next()')
    if not r:break
    p.wait_for_timeout(300)
    ims=[Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB') for u in r.pop('out')];M=Image.new('RGB',(1840,478),'white');[M.paste(m,(i*460,18)) for i,m in enumerate(ims)];ImageDraw.Draw(M).text((4,3),json.dumps(r),fill='black');rows.append(M);print(round(time.time()-t0),r,flush=True)
  b.close()
if rows:
  M=Image.new('RGB',(1840,478*len(rows)));[M.paste(r,(0,478*i)) for i,r in enumerate(rows)];M.save(f"out/보기_{fl}_{what if len(what)<8 else os.environ.get('NAME','조건')}.jpg",quality=88)
print('오류',list(dict.fromkeys(err))[:5])
