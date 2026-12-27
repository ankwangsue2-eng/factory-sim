# 길 위 차(버스·택시·화물차 등)와 지하 2~5층 차를 확대 4~5구간으로: python3 tools/car_look_road.py <나올 폴더>
import sys,io,base64,json,time,os
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);PORT=os.environ.get('PORT','8977')
src=open(os.path.dirname(os.path.abspath(__file__))+'/car_look.py',encoding='utf8').read();SHOT=src.split('SHOT="""')[1].split('"""')[0]
LOW="""async q=>{paused=true;finishInertia();armed=false;view=-2;setPose(q);for(let i=0;i<2;i++){B5.pose(q);B5.render(b5Time)}
 const c=R.domElement;return await new Promise(r=>c.toBlob(b=>{const f=new FileReader();f.onload=()=>r([c.width,c.height,f.result.split(',')[1]]);f.readAsDataURL(b)},'image/png'))}"""
H=[17,42,85,210,560];C=230
with sync_playwright() as w:
  b=w.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'],**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}))
  p=b.new_page(viewport={'width':390,'height':770},device_scale_factor=2.77,has_touch=True,is_mobile=True);p.set_default_timeout(900000);err=[]
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
  p.goto(f'http://127.0.0.1:{PORT}/a26/index.html?people=1',wait_until='domcontentloaded',timeout=600000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(8000)
  def row(js,x,y,z,a,tag,wide,Hs):
    r=[]
    for az,el in ((.45,.8),(2.6,.55)):
      for h in Hs:
        for _ in range(2 if h<30 else 1):s=p.evaluate(js,[x,y,z,a+az,el,h]);p.wait_for_timeout(300)
        im=Image.open(io.BytesIO(base64.b64decode(s[2]))).convert('RGB');k=im.height/h*wide/2;cx,cy=im.width/2,im.height/2
        r.append(im.crop((round(cx-k),round(cy-k),round(cx+k),round(cy+k))).resize((C,C),Image.LANCZOS if k*2>C else Image.NEAREST))
    S=Image.new('RGB',(C*len(r),C));[S.paste(m,(j*C,0)) for j,m in enumerate(r)];ImageDraw.Draw(S).text((4,4),tag,fill=(255,255,0));return S
  R=[]
  keys=p.evaluate("()=>[...new Set(Street26.sim.cars.map(c=>c.key))]");print('길 차종',keys,flush=True)
  L=p.evaluate("()=>{const seen={},o=[];for(const c of Street26.sim.cars){const k=c.lights.taxi?'taxi:'+c.key:c.key;if(seen[k]||c.y<-.1||Math.abs(c.x-300)>75)continue;if(!/bus|truck|bike|van|amb|taxi|police|fire|post|sweep|tow|box/.test(k)&&Cars26.head.cars.some(q=>q.key===c.key))continue;seen[k]=1;o.push([k,c.x,c.y,c.z,c.yaw,c.length])}return o}");print(L,flush=True)
  for k,x,y,z,a,l in L[:9]:R.append(row(SHOT,x,y+1,z,a,'road '+k,max(6.4,l*1.25),H))
  for fl in ('B2','B3','B4','B5'):
    p.evaluate('async k=>{await enterFloor(k)}',fl);p.wait_for_timeout(6000);y=p.evaluate('()=>readPose()[1]')
    s=p.evaluate(LOW,[307,y,-8,0,1.2,188]);Image.open(io.BytesIO(base64.b64decode(s[2]))).convert('RGB').resize((540,1066)).save(f'{out}/층_{fl}.jpg')
    V=p.evaluate("()=>{const f=B5.traffic?.stage;return f?[...f.cars.values()].filter(c=>!c.live).slice(0,200).map(c=>[Cars26.head.cars[c.type].key,c.x,c.y,c.z,c.yaw]):[]}");print(fl,len(V),flush=True)
    G=[v for v in V if v[0] in('sorento','palisade','carnival','santafe')][:2] or V[:2]
    for k,x,yy,z,a in G:R.append(row(LOW,x,y+.8,z,a,fl+' '+k,6.4,[17,42,85,190]))
    if fl=='B2':
      for q in p.evaluate("()=>(B5.valet||[]).slice(0,8).map(c=>[c.name,...c.position,c.yaw])")[:8]:R.append(row(LOW,q[1],y+.7,q[3],q[4],'B2 valet '+str(q[0]).encode('ascii','ignore').decode(),6.4,[17,42,85,190]))
    W=max(r.width for r in R);S=Image.new('RGB',(W,C*len(R)));[S.paste(r,(0,i*C)) for i,r in enumerate(R)];S.save(f'{out}/길_지하.png')
  print('오류',len(err),err[:8]);b.close()
