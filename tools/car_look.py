"""차 보기(광수 12/27 '깨져서 보이고 확대 구간별로 일정하지 않음'): python3 tools/car_look.py <나올 폴더> <몫> <몫 수> [주소 뒤]
바깥 주차장의 한 칸에 25종을 차례로 세워 확대 5구간(눈금 2·5·10·30·100 m쯤) × 각도 2개로 찍고, 차 둘레 6.4 m 를 같은 크기로 잘라 나란히 붙임.
SAME=1 이면 광수 사진과 같은 쏘렌토 한 장만. PORT, CHROME_EXE 환경값. BASE 는 주소 가운데(기본 /a26)."""
import sys,os,io,json,time,base64,math
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
out,part,parts=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);Q=sys.argv[4] if len(sys.argv)>4 else '?people=1&cars38=1';os.makedirs(out,exist_ok=True)
TAG=os.environ.get('TAG','');PORT=os.environ.get('PORT','8977');exe=os.environ.get('CHROME_EXE');H=[17,42,85,210,560];W,HH,D=390,770,2.77
SHOT="""async q=>{paused=true;finishInertia();armed=false;view=-2;setPose(q);for(let i=0;i<2;i++){dirty=true;draw(0)}
 const c=R.domElement;return await new Promise(r=>c.toBlob(b=>{const f=new FileReader();f.onload=()=>r([c.width,c.height,f.result.split(',')[1]]);f.readAsDataURL(b)},'image/png'))}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':W,'height':HH},device_scale_factor=D,has_touch=True,is_mobile=True);p.set_default_timeout(900000);err=[]
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
  t=time.time();p.goto(f'http://127.0.0.1:{PORT}{os.environ.get("BASE","/a26")}/index.html{Q}',wait_until='domcontentloaded',timeout=600000);p.evaluate('async()=>!!(await window.ready)');print('연 시간',round(time.time()-t),flush=True)
  p.evaluate('()=>{const f=document.createElement("style");f.textContent=".ui,.fv,output,nav{display:none!important}";document.head.append(f)}')
  p.wait_for_function('()=>{try{return road26&&road26.stage.cars.size>20}catch(e){return false}}',timeout=600000);p.wait_for_timeout(15000)
  L=p.evaluate("()=>[...road26.stage.cars.values()].filter(c=>!c.live).map(c=>[c.id,Cars26.head.cars[c.type].key,c.paint,+c.x.toFixed(1),+c.z.toFixed(1),+c.yaw.toFixed(2)])")
  json.dump(L,open(f'{out}/{TAG}주차{part}.json','w'));print(len(L),'대',flush=True)
  def shot(q):
    cw,ch,s=p.evaluate(SHOT,q);return Image.open(io.BytesIO(base64.b64decode(s))).convert('RGB')
  # 광수 사진: 건물 벽을 등지고 코를 내민 회녹색 쏘렌토. 벽 쪽 줄에서 고름
  SID=os.environ.get('CAR') or (next((c[0] for c in L if c[1]=='sorento' and abs(c[5])<.1),None) or next(c[0] for c in L if abs(c[5])<.1))
  SET="""([id,type,paint])=>{const st=road26.stage,c=st.cars.get(id);c.type=type;c.paint=paint;c.show=true;st.write(c);if('revision38'in st)st.revision38++;
   for(const o of st.cars.values())if(!o.live&&o!==c)o.show=Math.hypot(o.x-c.x,o.z-c.z)>9;dirty=true;return [c.x,c.y,c.z,c.yaw]}"""
  if os.environ.get('SAME'):
    x,y,z,a=p.evaluate(SET,[SID,int(os.environ.get('TYPE','3')),int(os.environ.get('PAINT','0'))])
    for n,h in enumerate(H):shot([x-.2,y+.8,z-(4.6 if n==0 else 0),a+.23,float(os.environ.get('EL','.93')),h]).save(f'{out}/{TAG}같은자리{n}.png')
  N=p.evaluate('()=>Cars26.head.cars.length');cell=230;rows=[]
  for i in range(part,N,parts):
    key,np=p.evaluate('i=>[Cars26.head.cars[i].key,Cars26.head.cars[i].paints.length]',i)
    x,y,z,a=p.evaluate(SET,[SID,i,0]);row=[]
    for az,el in ((.45,.93),(2.6,.55)):
      for h in H:
        for _ in range(1 if h>30 else 2):im=shot([x,y+.8,z,a+az,el,h]);p.wait_for_timeout(0 if h>30 else 700)
        k=im.height/h*3.2;cx,cy=im.width/2,im.height/2;row.append(im.crop((round(cx-k),round(cy-k),round(cx+k),round(cy+k))).resize((cell,cell),Image.LANCZOS if k*2>cell else Image.NEAREST))
    S=Image.new('RGB',(cell*len(row),cell));[S.paste(m,(j*cell,0)) for j,m in enumerate(row)];ImageDraw.Draw(S).text((4,4),f'{i} {key}',fill=(255,255,0));S.save(f'{out}/{TAG}차{i:02d}.png');print(i,key,round(time.time()-t),flush=True)
  json.dump(err[:40],open(f'{out}/{TAG}오류{part}.json','w'),ensure_ascii=False);print('오류·경고',len(err),err[:6],flush=True);b.close()
